import { Hono } from "hono";
import { eq, and } from "drizzle-orm";
import { db } from "@loop/db";
import { items } from "@loop/db/schema";
import { requireAuth } from "@/middleware/auth";
import type { Variables } from "@/types";

/**
 * Sample CRUD routes for the "item" entity.
 *
 * All routes require authentication via the requireAuth middleware.
 * Replace "items" with your own domain entity as needed.
 *
 * Mounted at /api by index.ts, so the full paths are:
 *   GET    /api/items
 *   POST   /api/items
 *   DELETE /api/items/:id
 */
export const sampleRoutes = new Hono<{ Variables: Variables }>()

  /**
   * GET /api/items
   * Returns all items owned by the current user.
   */
  .get("/items", requireAuth, async (c) => {
    const user = c.get("user");

    const result = await db
      .select()
      .from(items)
      .where(eq(items.userId, user.id));

    return c.json(result);
  })

  /**
   * POST /api/items
   * Creates a new item for the current user.
   * Body: { name: string, description?: string }
   */
  .post("/items", requireAuth, async (c) => {
    const user = c.get("user");
    const { name, description = "" } = await c.req.json();

    if (!name || typeof name !== "string") {
      return c.json({ error: "name is required" }, 400);
    }

    const [created] = await db
      .insert(items)
      .values({ userId: user.id, name, description })
      .returning();

    return c.json(created, 201);
  })

  /**
   * DELETE /api/items/:id
   * Deletes an item. Only the owner can delete their own items.
   */
  .delete("/items/:id", requireAuth, async (c) => {
    const user = c.get("user");
    const id = c.req.param("id");

    const deleted = await db
      .delete(items)
      .where(and(eq(items.id, id), eq(items.userId, user.id)))
      .returning();

    if (!deleted.length) {
      return c.json({ error: "Item not found" }, 404);
    }

    return c.json({ ok: true });
  });
