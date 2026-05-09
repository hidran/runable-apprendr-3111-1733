import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

export const categories = new Hono()
  .use("*", authMiddleware)

  .get("/", async (c) => {
    const data = await db.select().from(schema.categories);
    return c.json({ categories: data }, 200);
  })

  .post("/", requireAuth, async (c) => {
    const user = c.get("user") as any;
    if (user.role !== "admin") return c.json({ message: "Forbidden" }, 403);
    const body = await c.req.json();
    const [category] = await db.insert(schema.categories).values(body).returning();
    return c.json({ category }, 201);
  });
