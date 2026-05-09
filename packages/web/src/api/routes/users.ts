import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, desc } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

export const users = new Hono()
  .use("*", authMiddleware)

  .get("/profile", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const [profile] = await db.select().from(schema.users).where(eq(schema.users.id, user.id));
    return c.json({ user: profile }, 200);
  })

  .put("/profile", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const body = await c.req.json();
    const [updated] = await db
      .update(schema.users)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(schema.users.id, user.id))
      .returning();
    return c.json({ user: updated }, 200);
  })

  .get("/creators", async (c) => {
    const creators = await db
      .select({
        id: schema.users.id,
        name: schema.users.name,
        image: schema.users.image,
        bio: schema.users.bio,
        headline: schema.users.headline,
        website: schema.users.website,
      })
      .from(schema.users)
      .where(eq(schema.users.role, "creator"));
    return c.json({ creators }, 200);
  })

  .get("/creators/:id", async (c) => {
    const id = c.req.param("id");
    const [creator] = await db
      .select({
        id: schema.users.id,
        name: schema.users.name,
        image: schema.users.image,
        bio: schema.users.bio,
        headline: schema.users.headline,
        website: schema.users.website,
      })
      .from(schema.users)
      .where(eq(schema.users.id, id));

    if (!creator) return c.json({ message: "Not found" }, 404);

    const creatorCourses = await db
      .select()
      .from(schema.courses)
      .where(eq(schema.courses.creatorId, id));

    return c.json({ creator, courses: creatorCourses }, 200);
  })

  // Admin: list all users
  .get("/admin/all", requireAuth, async (c) => {
    const user = c.get("user") as any;
    if (user.role !== "admin") return c.json({ message: "Forbidden" }, 403);
    const allUsers = await db.select().from(schema.users).orderBy(desc(schema.users.createdAt));
    return c.json({ users: allUsers }, 200);
  })

  // Admin: update role
  .put("/admin/:id/role", requireAuth, async (c) => {
    const user = c.get("user") as any;
    if (user.role !== "admin") return c.json({ message: "Forbidden" }, 403);
    const id = c.req.param("id");
    const { role } = await c.req.json();
    const [updated] = await db
      .update(schema.users)
      .set({ role })
      .where(eq(schema.users.id, id))
      .returning();
    return c.json({ user: updated }, 200);
  });
