import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

export const lessons = new Hono()
  .use("*", authMiddleware)

  // Get sections + lessons for a course
  .get("/course/:courseId", async (c) => {
    const courseId = parseInt(c.req.param("courseId"));
    const user = c.get("user") as any;

    // Check if enrolled or owner
    let hasAccess = false;
    if (user) {
      const [enrollment] = await db
        .select()
        .from(schema.enrollments)
        .where(and(eq(schema.enrollments.userId, user.id), eq(schema.enrollments.courseId, courseId)));
      const [course] = await db.select().from(schema.courses).where(eq(schema.courses.id, courseId));
      hasAccess = !!enrollment || course?.creatorId === user.id || user.role === "admin";
    }

    const sectionsData = await db
      .select()
      .from(schema.sections)
      .where(eq(schema.sections.courseId, courseId))
      .orderBy(schema.sections.order);

    const lessonsData = await db
      .select()
      .from(schema.lessons)
      .where(eq(schema.lessons.courseId, courseId))
      .orderBy(schema.lessons.order);

    // If no access, hide non-free lessons content
    const filteredLessons = lessonsData.map((l) => ({
      ...l,
      videoUrl: hasAccess || l.isFree ? l.videoUrl : null,
      content: hasAccess || l.isFree ? l.content : null,
    }));

    return c.json({ sections: sectionsData, lessons: filteredLessons, hasAccess }, 200);
  })

  .post("/sections", requireAuth, async (c) => {
    const body = await c.req.json();
    const [section] = await db.insert(schema.sections).values(body).returning();
    return c.json({ section }, 201);
  })

  .post("/", requireAuth, async (c) => {
    const body = await c.req.json();
    const [lesson] = await db.insert(schema.lessons).values(body).returning();
    // Update total lessons count
    const allLessons = await db.select().from(schema.lessons).where(eq(schema.lessons.courseId, body.courseId));
    const totalDuration = allLessons.reduce((sum, l) => sum + l.duration, 0);
    await db
      .update(schema.courses)
      .set({ totalLessons: allLessons.length, totalDuration })
      .where(eq(schema.courses.id, body.courseId));
    return c.json({ lesson }, 201);
  })

  .put("/:id", requireAuth, async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [lesson] = await db.update(schema.lessons).set(body).where(eq(schema.lessons.id, id)).returning();
    return c.json({ lesson }, 200);
  })

  .delete("/:id", requireAuth, async (c) => {
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.lessons).where(eq(schema.lessons.id, id));
    return c.json({ success: true }, 200);
  });
