import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and, gte, sql } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

export const analytics = new Hono()
  .use("*", authMiddleware)

  .get("/creator", requireAuth, async (c) => {
    const user = c.get("user") as any;

    const courses = await db
      .select()
      .from(schema.courses)
      .where(eq(schema.courses.creatorId, user.id));

    const courseIds = courses.map((c) => c.id);
    if (courseIds.length === 0) {
      return c.json({ revenue: 0, totalStudents: 0, totalCourses: 0, avgRating: 0, recentPayments: [], topCourses: [] }, 200);
    }

    const totalStudents = courses.reduce((sum, c) => sum + c.totalStudents, 0);
    const avgRating = courses.length > 0
      ? courses.reduce((sum, c) => sum + c.averageRating, 0) / courses.length
      : 0;

    const recentPayments = await db
      .select({
        id: schema.payments.id,
        amount: schema.payments.amount,
        createdAt: schema.payments.createdAt,
        courseTitle: schema.courses.title,
        studentName: schema.users.name,
      })
      .from(schema.payments)
      .leftJoin(schema.courses, eq(schema.payments.courseId, schema.courses.id))
      .leftJoin(schema.users, eq(schema.payments.userId, schema.users.id))
      .where(eq(schema.payments.status, "completed"))
      .limit(10);

    const revenue = recentPayments.reduce((sum, p) => sum + (p.amount ?? 0), 0);

    const topCourses = courses
      .sort((a, b) => b.totalStudents - a.totalStudents)
      .slice(0, 5)
      .map((c) => ({
        id: c.id,
        title: c.title,
        totalStudents: c.totalStudents,
        averageRating: c.averageRating,
        price: c.price,
      }));

    return c.json({ revenue, totalStudents, totalCourses: courses.length, avgRating, recentPayments, topCourses }, 200);
  })

  .get("/admin", requireAuth, async (c) => {
    const user = c.get("user") as any;
    if (user.role !== "admin") return c.json({ message: "Forbidden" }, 403);

    const totalUsers = await db.select().from(schema.users);
    const totalCourses = await db.select().from(schema.courses);
    const totalPayments = await db
      .select()
      .from(schema.payments)
      .where(eq(schema.payments.status, "completed"));

    const revenue = totalPayments.reduce((sum, p) => sum + p.amount, 0);

    return c.json({
      totalUsers: totalUsers.length,
      totalCourses: totalCourses.length,
      totalRevenue: revenue,
      totalTransactions: totalPayments.length,
    }, 200);
  });
