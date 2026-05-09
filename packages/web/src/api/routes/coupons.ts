import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

export const coupons = new Hono()
  .use("*", authMiddleware)

  .get("/", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const data = await db
      .select()
      .from(schema.coupons)
      .where(eq(schema.coupons.creatorId, user.id));
    return c.json({ coupons: data }, 200);
  })

  .post("/validate", async (c) => {
    const { code, courseId } = await c.req.json();
    const [coupon] = await db
      .select()
      .from(schema.coupons)
      .where(and(eq(schema.coupons.code, code.toUpperCase()), eq(schema.coupons.isActive, true)));

    if (!coupon) return c.json({ valid: false, message: "Invalid coupon" }, 200);
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date())
      return c.json({ valid: false, message: "Coupon expired" }, 200);
    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses)
      return c.json({ valid: false, message: "Coupon limit reached" }, 200);
    if (coupon.courseId && coupon.courseId !== parseInt(courseId))
      return c.json({ valid: false, message: "Coupon not valid for this course" }, 200);

    return c.json({ valid: true, coupon }, 200);
  })

  .post("/", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const body = await c.req.json();
    const [coupon] = await db
      .insert(schema.coupons)
      .values({ ...body, code: body.code.toUpperCase(), creatorId: user.id })
      .returning();
    return c.json({ coupon }, 201);
  })

  .delete("/:id", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const id = parseInt(c.req.param("id"));
    await db.delete(schema.coupons).where(and(eq(schema.coupons.id, id), eq(schema.coupons.creatorId, user.id)));
    return c.json({ success: true }, 200);
  });
