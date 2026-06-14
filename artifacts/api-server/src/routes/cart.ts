import { Router } from "express";
import { db, cartItemsTable, productsTable, categoriesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

function formatProduct(p: typeof productsTable.$inferSelect, category?: typeof categoriesTable.$inferSelect | null) {
  return {
    id: p.id, name: p.name, slug: p.slug, description: p.description,
    price: parseFloat(p.price),
    comparePrice: p.comparePrice ? parseFloat(p.comparePrice) : null,
    stock: p.stock, sku: p.sku, images: p.images || [],
    categoryId: p.categoryId,
    category: category ? { ...category, productCount: 0 } : null,
    featured: p.featured, status: p.status, createdAt: p.createdAt,
  };
}

async function buildCart(userId: number) {
  const rows = await db
    .select({ item: cartItemsTable, product: productsTable, category: categoriesTable })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(cartItemsTable.userId, userId));

  const items = rows.map((r) => ({
    id: r.item.id,
    productId: r.item.productId,
    quantity: r.item.quantity,
    product: r.product ? formatProduct(r.product, r.category) : null,
  }));

  const subtotal = items.reduce((sum, item) => sum + (item.product ? item.product.price * item.quantity : 0), 0);
  return { items, subtotal, total: subtotal, itemCount: items.reduce((sum, item) => sum + item.quantity, 0) };
}

// GET /cart
router.get("/cart", requireAuth, async (req: AuthRequest, res) => {
  try {
    res.json(await buildCart(req.user!.id));
  } catch (err) {
    logger.error({ err }, "getCart error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /cart
router.delete("/cart", requireAuth, async (req: AuthRequest, res) => {
  try {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, req.user!.id));
    res.json({ message: "Cart cleared" });
  } catch (err) {
    logger.error({ err }, "clearCart error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /cart/items
router.post("/cart/items", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { productId, quantity = 1 } = req.body as { productId: number; quantity?: number };
    if (!productId) {
      res.status(400).json({ error: "productId is required" });
      return;
    }
    const products = await db.select().from(productsTable).where(eq(productsTable.id, productId)).limit(1);
    if (!products[0]) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    const existing = await db
      .select()
      .from(cartItemsTable)
      .where(and(eq(cartItemsTable.userId, req.user!.id), eq(cartItemsTable.productId, productId)))
      .limit(1);
    if (existing[0]) {
      await db.update(cartItemsTable).set({ quantity: existing[0].quantity + quantity }).where(eq(cartItemsTable.id, existing[0].id));
    } else {
      await db.insert(cartItemsTable).values({ userId: req.user!.id, productId, quantity });
    }
    res.status(201).json(await buildCart(req.user!.id));
  } catch (err) {
    logger.error({ err }, "addCartItem error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /cart/items/:id
router.patch("/cart/items/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id as string);
    const { quantity } = req.body as { quantity: number };
    if (quantity === 0) {
      await db.delete(cartItemsTable).where(and(eq(cartItemsTable.id, id), eq(cartItemsTable.userId, req.user!.id)));
    } else {
      await db.update(cartItemsTable).set({ quantity }).where(and(eq(cartItemsTable.id, id), eq(cartItemsTable.userId, req.user!.id)));
    }
    res.json(await buildCart(req.user!.id));
  } catch (err) {
    logger.error({ err }, "updateCartItem error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /cart/items/:id
router.delete("/cart/items/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id as string);
    await db.delete(cartItemsTable).where(and(eq(cartItemsTable.id, id), eq(cartItemsTable.userId, req.user!.id)));
    res.json(await buildCart(req.user!.id));
  } catch (err) {
    logger.error({ err }, "removeCartItem error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
