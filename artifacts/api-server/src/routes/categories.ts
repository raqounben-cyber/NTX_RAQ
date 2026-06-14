import { Router } from "express";
import { db, categoriesTable, productsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { requireAuth, requireAdmin, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

// GET /categories
router.get("/categories", async (_req, res) => {
  try {
    const cats = await db.select().from(categoriesTable).orderBy(categoriesTable.name);
    const withCounts = await Promise.all(
      cats.map(async (cat) => {
        const [{ value }] = await db.select({ value: count() }).from(productsTable).where(eq(productsTable.categoryId, cat.id));
        return { ...cat, productCount: Number(value) };
      })
    );
    res.json(withCounts);
  } catch (err) {
    logger.error({ err }, "listCategories error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /categories
router.post("/categories", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { name, slug, description, imageUrl } = req.body as { name: string; slug: string; description?: string; imageUrl?: string };
    if (!name || !slug) {
      res.status(400).json({ error: "Name and slug are required" });
      return;
    }
    const [cat] = await db.insert(categoriesTable).values({ name, slug, description, imageUrl }).returning();
    res.status(201).json({ ...cat, productCount: 0 });
  } catch (err) {
    logger.error({ err }, "createCategory error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /categories/:id
router.get("/categories/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id as string);
    const cats = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id)).limit(1);
    if (!cats[0]) {
      res.status(404).json({ error: "Category not found" });
      return;
    }
    const [{ value }] = await db.select({ value: count() }).from(productsTable).where(eq(productsTable.categoryId, id));
    res.json({ ...cats[0], productCount: Number(value) });
  } catch (err) {
    logger.error({ err }, "getCategory error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /categories/:id
router.patch("/categories/:id", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id as string);
    const { name, slug, description, imageUrl } = req.body as { name?: string; slug?: string; description?: string; imageUrl?: string };
    const [cat] = await db.update(categoriesTable).set({ name, slug, description, imageUrl }).where(eq(categoriesTable.id, id)).returning();
    if (!cat) {
      res.status(404).json({ error: "Category not found" });
      return;
    }
    const [{ value }] = await db.select({ value: count() }).from(productsTable).where(eq(productsTable.categoryId, id));
    res.json({ ...cat, productCount: Number(value) });
  } catch (err) {
    logger.error({ err }, "updateCategory error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /categories/:id
router.delete("/categories/:id", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id as string);
    const [cat] = await db.delete(categoriesTable).where(eq(categoriesTable.id, id)).returning();
    if (!cat) {
      res.status(404).json({ error: "Category not found" });
      return;
    }
    res.json({ message: "Category deleted successfully" });
  } catch (err) {
    logger.error({ err }, "deleteCategory error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
