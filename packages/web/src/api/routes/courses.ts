import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, desc, like, and, sql } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

export const courses = new Hono()
  .use("*", authMiddleware)

  // List courses (public)
  .get("/", async (c) => {
    const { search, category, level, page = "1", limit = "12" } = c.req.query();
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let conditions = [eq(schema.courses.status, "published")];
    if (category) conditions.push(eq(schema.courses.categoryId, parseInt(category)));
    if (level) conditions.push(eq(schema.courses.level, level));
    if (search) conditions.push(like(schema.courses.title, `%${search}%`));

    const data = await db
      .select({
        id: schema.courses.id,
        title: schema.courses.title,
        slug: schema.courses.slug,
        shortDescription: schema.courses.shortDescription,
        thumbnail: schema.courses.thumbnail,
        price: schema.courses.price,
        originalPrice: schema.courses.originalPrice,
        level: schema.courses.level,
        totalStudents: schema.courses.totalStudents,
        averageRating: schema.courses.averageRating,
        totalReviews: schema.courses.totalReviews,
        totalLessons: schema.courses.totalLessons,
        totalDuration: schema.courses.totalDuration,
        creatorId: schema.courses.creatorId,
        isFeatured: schema.courses.isFeatured,
        creatorName: schema.users.name,
        creatorImage: schema.users.image,
        categoryName: schema.categories.name,
      })
      .from(schema.courses)
      .leftJoin(schema.users, eq(schema.courses.creatorId, schema.users.id))
      .leftJoin(schema.categories, eq(schema.courses.categoryId, schema.categories.id))
      .where(and(...conditions))
      .orderBy(desc(schema.courses.totalStudents))
      .limit(parseInt(limit))
      .offset(offset);

    return c.json({ courses: data }, 200);
  })

  // Featured courses
  .get("/featured", async (c) => {
    const data = await db
      .select({
        id: schema.courses.id,
        title: schema.courses.title,
        slug: schema.courses.slug,
        shortDescription: schema.courses.shortDescription,
        thumbnail: schema.courses.thumbnail,
        price: schema.courses.price,
        originalPrice: schema.courses.originalPrice,
        level: schema.courses.level,
        totalStudents: schema.courses.totalStudents,
        averageRating: schema.courses.averageRating,
        totalReviews: schema.courses.totalReviews,
        creatorName: schema.users.name,
        creatorImage: schema.users.image,
      })
      .from(schema.courses)
      .leftJoin(schema.users, eq(schema.courses.creatorId, schema.users.id))
      .where(and(eq(schema.courses.status, "published"), eq(schema.courses.isFeatured, true)))
      .orderBy(desc(schema.courses.totalStudents))
      .limit(8);

    return c.json({ courses: data }, 200);
  })

  // Get course by slug (public)
  .get("/:slug", async (c) => {
    const slug = c.req.param("slug");
    const [course] = await db
      .select({
        id: schema.courses.id,
        title: schema.courses.title,
        slug: schema.courses.slug,
        description: schema.courses.description,
        shortDescription: schema.courses.shortDescription,
        thumbnail: schema.courses.thumbnail,
        previewVideo: schema.courses.previewVideo,
        price: schema.courses.price,
        originalPrice: schema.courses.originalPrice,
        level: schema.courses.level,
        language: schema.courses.language,
        totalStudents: schema.courses.totalStudents,
        averageRating: schema.courses.averageRating,
        totalReviews: schema.courses.totalReviews,
        totalLessons: schema.courses.totalLessons,
        totalDuration: schema.courses.totalDuration,
        requirements: schema.courses.requirements,
        outcomes: schema.courses.outcomes,
        targetAudience: schema.courses.targetAudience,
        certificate: schema.courses.certificate,
        status: schema.courses.status,
        creatorId: schema.courses.creatorId,
        creatorName: schema.users.name,
        creatorImage: schema.users.image,
        creatorBio: schema.users.bio,
        creatorHeadline: schema.users.headline,
        categoryId: schema.courses.categoryId,
        categoryName: schema.categories.name,
      })
      .from(schema.courses)
      .leftJoin(schema.users, eq(schema.courses.creatorId, schema.users.id))
      .leftJoin(schema.categories, eq(schema.courses.categoryId, schema.categories.id))
      .where(eq(schema.courses.slug, slug));

    if (!course) return c.json({ message: "Course not found" }, 404);

    const sectionsData = await db
      .select()
      .from(schema.sections)
      .where(eq(schema.sections.courseId, course.id))
      .orderBy(schema.sections.order);

    const lessonsData = await db
      .select()
      .from(schema.lessons)
      .where(eq(schema.lessons.courseId, course.id))
      .orderBy(schema.lessons.order);

    return c.json({ course: { ...course, sections: sectionsData, lessons: lessonsData } }, 200);
  })

  // Create course (creator only)
  .post("/", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const body = await c.req.json();

    const slug = body.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") + "-" + Date.now();

    const [course] = await db
      .insert(schema.courses)
      .values({ ...body, slug, creatorId: user.id })
      .returning();

    return c.json({ course }, 201);
  })

  // Update course
  .put("/:id", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();

    const [existing] = await db.select().from(schema.courses).where(eq(schema.courses.id, id));
    if (!existing) return c.json({ message: "Not found" }, 404);
    if (existing.creatorId !== user.id && user.role !== "admin")
      return c.json({ message: "Forbidden" }, 403);

    const [course] = await db
      .update(schema.courses)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(schema.courses.id, id))
      .returning();

    return c.json({ course }, 200);
  })

  // Delete course
  .delete("/:id", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const id = parseInt(c.req.param("id"));

    const [existing] = await db.select().from(schema.courses).where(eq(schema.courses.id, id));
    if (!existing) return c.json({ message: "Not found" }, 404);
    if (existing.creatorId !== user.id && user.role !== "admin")
      return c.json({ message: "Forbidden" }, 403);

    await db.delete(schema.courses).where(eq(schema.courses.id, id));
    return c.json({ success: true }, 200);
  })

  // Creator's own courses
  .get("/creator/mine", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const data = await db
      .select()
      .from(schema.courses)
      .where(eq(schema.courses.creatorId, user.id))
      .orderBy(desc(schema.courses.createdAt));
    return c.json({ courses: data }, 200);
  });
