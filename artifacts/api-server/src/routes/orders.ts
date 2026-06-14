import { Router } from "express";
import { db, ordersTable, orderItemsTable, cartItemsTable, productsTable } from "@workspace/db";
import { eq, desc, count, and, SQL } from "drizzle-orm";
import { requireAuth, requireAdmin, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

async function getOrderWithItems(orderId: number) {
  const orders = await db.select().from(ordersTable).where(eq(ordersTable.id, orderId)).limit(1);
  if (!orders[0]) return null;
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, orderId));
  return {
    ...orders[0],
    totalAmount: parseFloat(orders[0].totalAmount),
    items: items.map((i) => ({ ...i, price: parseFloat(i.price) })),
  };
}

// GET /orders
router.get("/orders", requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || "1")));
    const limitN = Math.min(100, parseInt(String(req.query.limit || "20")));
    const statusVal = req.query.status ? String(req.query.status) : undefined;
    const offset = (page - 1) * limitN;

    const conditions: SQL[] = [];
    if (req.user!.role !== "admin") {
      conditions.push(eq(ordersTable.userId, req.user!.id));
    }
    if (statusVal) {
      conditions.push(eq(ordersTable.status, statusVal as "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled"));
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const [{ total }] = await db.select({ total: count() }).from(ordersTable).where(where);
    const orderRows = await db.select().from(ordersTable).where(where).orderBy(desc(ordersTable.createdAt)).limit(limitN).offset(offset);

    const ordersWithItems = await Promise.all(
      orderRows.map(async (order) => {
        const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
        return { ...order, totalAmount: parseFloat(order.totalAmount), items: items.map((i) => ({ ...i, price: parseFloat(i.price) })) };
      })
    );

    res.json({ orders: ordersWithItems, total: Number(total), page, totalPages: Math.ceil(Number(total) / limitN) });
  } catch (err) {
    logger.error({ err }, "listOrders error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /orders
router.post("/orders", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { shippingName, shippingEmail, shippingPhone, shippingAddress, shippingCity, notes } = req.body as {
      shippingName: string; shippingEmail: string; shippingPhone: string;
      shippingAddress: string; shippingCity: string; notes?: string;
    };
    if (!shippingName || !shippingEmail || !shippingPhone || !shippingAddress || !shippingCity) {
      res.status(400).json({ error: "All shipping fields are required" });
      return;
    }

    const cartRows = await db
      .select({ item: cartItemsTable, product: productsTable })
      .from(cartItemsTable)
      .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
      .where(eq(cartItemsTable.userId, req.user!.id));

    if (cartRows.length === 0) {
      res.status(400).json({ error: "Cart is empty" });
      return;
    }

    const totalAmount = cartRows.reduce(
      (sum, r) => sum + (r.product ? parseFloat(r.product.price) * r.item.quantity : 0),
      0
    );

    const [order] = await db.insert(ordersTable).values({
      userId: req.user!.id,
      status: "pending",
      totalAmount: String(totalAmount),
      shippingName, shippingEmail, shippingPhone, shippingAddress, shippingCity,
      notes: notes || null,
    }).returning();

    await Promise.all(
      cartRows
        .filter((r) => r.product !== null)
        .map((r) =>
          db.insert(orderItemsTable).values({
            orderId: order.id,
            productId: r.product!.id,
            productName: r.product!.name,
            productImage: r.product!.images?.[0] || null,
            quantity: r.item.quantity,
            price: r.product!.price,
          })
        )
    );

    await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, req.user!.id));

    const fullOrder = await getOrderWithItems(order.id);
    res.status(201).json(fullOrder);
  } catch (err) {
    logger.error({ err }, "createOrder error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /orders/:id
router.get("/orders/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id as string);
    const order = await getOrderWithItems(id);
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    if (req.user!.role !== "admin" && order.userId !== req.user!.id) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    res.json(order);
  } catch (err) {
    logger.error({ err }, "getOrder error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /orders/:id/status
router.patch("/orders/:id/status", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id as string);
    const { status } = req.body as { status: string };
    if (!status) {
      res.status(400).json({ error: "status is required" });
      return;
    }
    const [order] = await db
      .update(ordersTable)
      .set({ status: status as "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" })
      .where(eq(ordersTable.id, id))
      .returning();
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    const full = await getOrderWithItems(order.id);
    res.json(full);
  } catch (err) {
    logger.error({ err }, "updateOrderStatus error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
