import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

export const enrollments = new Hono()
  .use("*", authMiddleware)

  // My enrollments
  .get("/my", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const data = await db
      .select({
        id: schema.enrollments.id,
        progress: schema.enrollments.progress,
        completedAt: schema.enrollments.completedAt,
        certificateUrl: schema.enrollments.certificateUrl,
        createdAt: schema.enrollments.createdAt,
        courseId: schema.courses.id,
        courseTitle: schema.courses.title,
        courseSlug: schema.courses.slug,
        courseThumbnail: schema.courses.thumbnail,
        courseLevel: schema.courses.level,
        totalLessons: schema.courses.totalLessons,
        creatorName: schema.users.name,
      })
      .from(schema.enrollments)
      .leftJoin(schema.courses, eq(schema.enrollments.courseId, schema.courses.id))
      .leftJoin(schema.users, eq(schema.courses.creatorId, schema.users.id))
      .where(eq(schema.enrollments.userId, user.id));

    return c.json({ enrollments: data }, 200);
  })

  // Check enrollment
  .get("/check/:courseId", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const courseId = parseInt(c.req.param("courseId"));
    const [enrollment] = await db
      .select()
      .from(schema.enrollments)
      .where(and(eq(schema.enrollments.userId, user.id), eq(schema.enrollments.courseId, courseId)));
    return c.json({ enrolled: !!enrollment, enrollment: enrollment ?? null }, 200);
  })

  // Enroll (free course)
  .post("/", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const { courseId } = await c.req.json();

    const [existing] = await db
      .select()
      .from(schema.enrollments)
      .where(and(eq(schema.enrollments.userId, user.id), eq(schema.enrollments.courseId, courseId)));

    if (existing) return c.json({ message: "Already enrolled" }, 400);

    const [course] = await db.select().from(schema.courses).where(eq(schema.courses.id, courseId));
    if (!course) return c.json({ message: "Course not found" }, 404);
    if (course.price > 0) return c.json({ message: "This course requires payment" }, 400);

    const [enrollment] = await db
      .insert(schema.enrollments)
      .values({ userId: user.id, courseId })
      .returning();

    await db
      .update(schema.courses)
      .set({ totalStudents: course.totalStudents + 1 })
      .where(eq(schema.courses.id, courseId));

    return c.json({ enrollment }, 201);
  })

  // Update lesson progress
  .post("/progress", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const { lessonId, courseId, completed, watchedSeconds } = await c.req.json();

    const [existing] = await db
      .select()
      .from(schema.lessonProgress)
      .where(and(eq(schema.lessonProgress.userId, user.id), eq(schema.lessonProgress.lessonId, lessonId)));

    if (existing) {
      await db
        .update(schema.lessonProgress)
        .set({ completed, watchedSeconds, completedAt: completed ? new Date() : null })
        .where(and(eq(schema.lessonProgress.userId, user.id), eq(schema.lessonProgress.lessonId, lessonId)));
    } else {
      await db.insert(schema.lessonProgress).values({
        userId: user.id,
        lessonId,
        courseId,
        completed,
        watchedSeconds,
        completedAt: completed ? new Date() : null,
      });
    }

    // Recalculate progress
    const totalLessons = await db
      .select()
      .from(schema.lessons)
      .where(eq(schema.lessons.courseId, courseId));

    const completedLessons = await db
      .select()
      .from(schema.lessonProgress)
      .where(and(eq(schema.lessonProgress.userId, user.id), eq(schema.lessonProgress.courseId, courseId), eq(schema.lessonProgress.completed, true)));

    const progress = totalLessons.length > 0 ? (completedLessons.length / totalLessons.length) * 100 : 0;

    await db
      .update(schema.enrollments)
      .set({ progress, completedAt: progress === 100 ? new Date() : null })
      .where(and(eq(schema.enrollments.userId, user.id), eq(schema.enrollments.courseId, courseId)));

    return c.json({ progress }, 200);
  });
