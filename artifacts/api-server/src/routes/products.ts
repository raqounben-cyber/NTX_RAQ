import { Router } from "express";
import { db, productsTable, categoriesTable } from "@workspace/db";
import { eq, ilike, and, gte, lte, desc, asc, count, SQL } from "drizzle-orm";
import { requireAuth, requireAdmin, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

function formatProduct(p: typeof productsTable.$inferSelect, category?: typeof categoriesTable.$inferSelect | null) {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: parseFloat(p.price),
    comparePrice: p.comparePrice ? parseFloat(p.comparePrice) : null,
    stock: p.stock,
    sku: p.sku,
    images: p.images || [],
    categoryId: p.categoryId,
    category: category ? { ...category, productCount: 0 } : null,
    featured: p.featured,
    status: p.status,
    createdAt: p.createdAt,
  };
}

// GET /products/featured — must be BEFORE /products/:id
router.get("/products/featured", async (req, res) => {
  try {
    const limit = parseInt(String(req.query.limit || "8"));
    const products = await db
      .select({ product: productsTable, category: categoriesTable })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(and(eq(productsTable.featured, true), eq(productsTable.status, "active")))
      .limit(limit)
      .orderBy(desc(productsTable.createdAt));
    res.json(products.map((r) => formatProduct(r.product, r.category)));
  } catch (err) {
    logger.error({ err }, "getFeaturedProducts error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /products
router.get("/products", async (req, res) => {
  try {
    const search = req.query.search ? String(req.query.search) : undefined;
    const categoryId = req.query.categoryId ? parseInt(String(req.query.categoryId)) : undefined;
    const minPrice = req.query.minPrice ? String(req.query.minPrice) : undefined;
    const maxPrice = req.query.maxPrice ? String(req.query.maxPrice) : undefined;
    const featured = req.query.featured === "true" ? true : undefined;
    const status = req.query.status ? String(req.query.status) : undefined;
    const page = Math.max(1, parseInt(String(req.query.page || "1")));
    const limitN = Math.min(100, parseInt(String(req.query.limit || "12")));
    const sortBy = String(req.query.sortBy || "createdAt");
    const sortOrder = String(req.query.sortOrder || "desc");
    const offset = (page - 1) * limitN;

    const conditions: SQL[] = [];
    if (search) conditions.push(ilike(productsTable.name, `%${search}%`));
    if (categoryId) conditions.push(eq(productsTable.categoryId, categoryId));
    if (minPrice) conditions.push(gte(productsTable.price, minPrice));
    if (maxPrice) conditions.push(lte(productsTable.price, maxPrice));
    if (featured) conditions.push(eq(productsTable.featured, true));
    if (status) conditions.push(eq(productsTable.status, status as "active" | "inactive" | "draft"));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ total }] = await db.select({ total: count() }).from(productsTable).where(where);

    let orderCol: Parameters<typeof desc>[0] = productsTable.createdAt;
    if (sortBy === "price") orderCol = productsTable.price;
    if (sortBy === "name") orderCol = productsTable.name;
    const orderDir = sortOrder === "asc" ? asc(orderCol) : desc(orderCol);

    const products = await db
      .select({ product: productsTable, category: categoriesTable })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(where)
      .orderBy(orderDir)
      .limit(limitN)
      .offset(offset);

    res.json({
      products: products.map((r) => formatProduct(r.product, r.category)),
      total: Number(total),
      page,
      totalPages: Math.ceil(Number(total) / limitN),
    });
  } catch (err) {
    logger.error({ err }, "listProducts error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /products
router.post("/products", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { name, slug, description, price, comparePrice, stock, sku, images, categoryId, featured, status } = req.body as {
      name: string; slug: string; description?: string; price: number; comparePrice?: number;
      stock: number; sku?: string; images?: string[]; categoryId?: number; featured?: boolean; status?: string;
    };
    if (!name || !slug || price == null || stock == null) {
      res.status(400).json({ error: "name, slug, price, stock are required" });
      return;
    }
    const [p] = await db.insert(productsTable).values({
      name, slug, description, price: String(price),
      comparePrice: comparePrice ? String(comparePrice) : null,
      stock, sku, images: images || [],
      categoryId: categoryId || null,
      featured: featured || false,
      status: (status as "active" | "inactive" | "draft") || "active",
    }).returning();
    const cats = categoryId ? await db.select().from(categoriesTable).where(eq(categoriesTable.id, categoryId)).limit(1) : [];
    res.status(201).json(formatProduct(p, cats[0]));
  } catch (err) {
    logger.error({ err }, "createProduct error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /products/:id
router.get("/products/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const rows = await db
      .select({ product: productsTable, category: categoriesTable })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(productsTable.id, id))
      .limit(1);
    if (!rows[0]) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json(formatProduct(rows[0].product, rows[0].category));
  } catch (err) {
    logger.error({ err }, "getProduct error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /products/:id
router.patch("/products/:id", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id as string);
    const { name, slug, description, price, comparePrice, stock, sku, images, categoryId, featured, status } = req.body;
    const update: Record<string, unknown> = {};
    if (name !== undefined) update.name = name;
    if (slug !== undefined) update.slug = slug;
    if (description !== undefined) update.description = description;
    if (price !== undefined) update.price = String(price);
    if (comparePrice !== undefined) update.comparePrice = comparePrice ? String(comparePrice) : null;
    if (stock !== undefined) update.stock = stock;
    if (sku !== undefined) update.sku = sku;
    if (images !== undefined) update.images = images;
    if (categoryId !== undefined) update.categoryId = categoryId;
    if (featured !== undefined) update.featured = featured;
    if (status !== undefined) update.status = status;
    const [p] = await db.update(productsTable).set(update as Partial<typeof productsTable.$inferInsert>).where(eq(productsTable.id, id)).returning();
    if (!p) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    const cats = p.categoryId ? await db.select().from(categoriesTable).where(eq(categoriesTable.id, p.categoryId)).limit(1) : [];
    res.json(formatProduct(p, cats[0]));
  } catch (err) {
    logger.error({ err }, "updateProduct error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /products/:id
router.delete("/products/:id", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id as string);
    const [p] = await db.delete(productsTable).where(eq(productsTable.id, id)).returning();
    if (!p) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    logger.error({ err }, "deleteProduct error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
