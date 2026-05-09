import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

export const reviews = new Hono()
  .use("*", authMiddleware)

  .get("/:courseId", async (c) => {
    const courseId = parseInt(c.req.param("courseId"));
    const data = await db
      .select({
        id: schema.reviews.id,
        rating: schema.reviews.rating,
        comment: schema.reviews.comment,
        creatorReply: schema.reviews.creatorReply,
        createdAt: schema.reviews.createdAt,
        userName: schema.users.name,
        userImage: schema.users.image,
      })
      .from(schema.reviews)
      .leftJoin(schema.users, eq(schema.reviews.userId, schema.users.id))
      .where(eq(schema.reviews.courseId, courseId));
    return c.json({ reviews: data }, 200);
  })

  .post("/", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const body = await c.req.json();

    const [existing] = await db
      .select()
      .from(schema.reviews)
      .where(and(eq(schema.reviews.userId, user.id), eq(schema.reviews.courseId, body.courseId)));

    if (existing) return c.json({ message: "Already reviewed" }, 400);

    const [review] = await db
      .insert(schema.reviews)
      .values({ ...body, userId: user.id })
      .returning();

    // Update course rating
    const allReviews = await db
      .select()
      .from(schema.reviews)
      .where(eq(schema.reviews.courseId, body.courseId));

    const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await db
      .update(schema.courses)
      .set({ averageRating: avg, totalReviews: allReviews.length })
      .where(eq(schema.courses.id, body.courseId));

    return c.json({ review }, 201);
  })

  .delete("/:id", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const id = parseInt(c.req.param("id"));
    await db
      .delete(schema.reviews)
      .where(and(eq(schema.reviews.id, id), eq(schema.reviews.userId, user.id)));
    return c.json({ success: true }, 200);
  });
