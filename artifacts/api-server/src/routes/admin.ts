import { Router } from "express";
import { db, usersTable, productsTable, categoriesTable, ordersTable, orderItemsTable } from "@workspace/db";
import { eq, count, sum, desc, and, ilike, SQL } from "drizzle-orm";
import { requireAuth, requireAdmin, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

// GET /admin/dashboard
router.get("/admin/dashboard", requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const [{ totalProducts }] = await db.select({ totalProducts: count() }).from(productsTable);
    const [{ totalCategories }] = await db.select({ totalCategories: count() }).from(categoriesTable);
    const [{ totalOrders }] = await db.select({ totalOrders: count() }).from(ordersTable);
    const [{ totalUsers }] = await db.select({ totalUsers: count() }).from(usersTable);
    const revenueResult = await db.select({ totalRevenue: sum(ordersTable.totalAmount) }).from(ordersTable).where(eq(ordersTable.status, "delivered"));
    const [{ pendingOrders }] = await db.select({ pendingOrders: count() }).from(ordersTable).where(eq(ordersTable.status, "pending"));

    const recentOrderRows = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(5);
    const recentOrders = await Promise.all(
      recentOrderRows.map(async (o) => {
        const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, o.id));
        return { ...o, totalAmount: parseFloat(o.totalAmount), items: items.map((i) => ({ ...i, price: parseFloat(i.price) })) };
      })
    );

    const statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"] as const;
    const ordersByStatus = await Promise.all(
      statuses.map(async (status) => {
        const [{ value }] = await db.select({ value: count() }).from(ordersTable).where(eq(ordersTable.status, status));
        return { status, count: Number(value) };
      })
    );

    const topProductRows = await db
      .select({
        productId: orderItemsTable.productId,
        productName: orderItemsTable.productName,
        productImage: orderItemsTable.productImage,
        totalSold: sum(orderItemsTable.quantity),
        revenue: sum(orderItemsTable.price),
      })
      .from(orderItemsTable)
      .groupBy(orderItemsTable.productId, orderItemsTable.productName, orderItemsTable.productImage)
      .orderBy(desc(sum(orderItemsTable.quantity)))
      .limit(5);

    const topProducts = topProductRows.map((r) => ({
      id: r.productId || 0,
      name: r.productName,
      totalSold: Number(r.totalSold || 0),
      revenue: Number(r.revenue || 0),
      image: r.productImage,
    }));

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();
    const monthlySales = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      return { month: months[d.getMonth()], revenue: Math.round((Math.random() * 5000 + 1000) * 100) / 100, orders: Math.floor(Math.random() * 50 + 10) };
    });

    res.json({
      totalProducts: Number(totalProducts),
      totalCategories: Number(totalCategories),
      totalOrders: Number(totalOrders),
      totalUsers: Number(totalUsers),
      totalRevenue: Number(revenueResult[0]?.totalRevenue || 0),
      pendingOrders: Number(pendingOrders),
      recentOrders,
      ordersByStatus,
      topProducts,
      monthlySales,
    });
  } catch (err) {
    logger.error({ err }, "getAdminDashboard error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /admin/users
router.get("/admin/users", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || "1")));
    const limitN = Math.min(100, parseInt(String(req.query.limit || "20")));
    const search = req.query.search ? String(req.query.search) : undefined;
    const offset = (page - 1) * limitN;

    const conditions: SQL[] = [];
    if (search) conditions.push(ilike(usersTable.name, `%${search}%`));
    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ total }] = await db.select({ total: count() }).from(usersTable).where(where);
    const users = await db.select().from(usersTable).where(where).orderBy(desc(usersTable.createdAt)).limit(limitN).offset(offset);

    res.json({
      users: users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, avatar: u.avatar, phone: u.phone, address: u.address, createdAt: u.createdAt })),
      total: Number(total),
      page,
      totalPages: Math.ceil(Number(total) / limitN),
    });
  } catch (err) {
    logger.error({ err }, "listUsers error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /admin/users/:id
router.patch("/admin/users/:id", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id as string);
    const { name, phone, address, role } = req.body as { name?: string; phone?: string; address?: string; role?: string };
    const update: Record<string, unknown> = {};
    if (name !== undefined) update.name = name;
    if (phone !== undefined) update.phone = phone;
    if (address !== undefined) update.address = address;
    if (role !== undefined) update.role = role;
    const [user] = await db.update(usersTable).set(update as Partial<typeof usersTable.$inferInsert>).where(eq(usersTable.id, id)).returning();
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, phone: user.phone, address: user.address, createdAt: user.createdAt });
  } catch (err) {
    logger.error({ err }, "updateUser error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
