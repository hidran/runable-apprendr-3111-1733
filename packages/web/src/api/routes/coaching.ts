import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, desc } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

export const coaching = new Hono()
  .use("*", authMiddleware)

  .get("/services", async (c) => {
    const data = await db
      .select({
        id: schema.coachingServices.id,
        title: schema.coachingServices.title,
        description: schema.coachingServices.description,
        duration: schema.coachingServices.duration,
        price: schema.coachingServices.price,
        currency: schema.coachingServices.currency,
        availableDays: schema.coachingServices.availableDays,
        availableHours: schema.coachingServices.availableHours,
        creatorId: schema.coachingServices.creatorId,
        creatorName: schema.users.name,
        creatorImage: schema.users.image,
        creatorHeadline: schema.users.headline,
      })
      .from(schema.coachingServices)
      .leftJoin(schema.users, eq(schema.coachingServices.creatorId, schema.users.id))
      .where(eq(schema.coachingServices.isActive, true));
    return c.json({ services: data }, 200);
  })

  .get("/services/:creatorId", async (c) => {
    const creatorId = c.req.param("creatorId");
    const data = await db
      .select()
      .from(schema.coachingServices)
      .where(eq(schema.coachingServices.creatorId, creatorId));
    return c.json({ services: data }, 200);
  })

  .post("/services", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const body = await c.req.json();
    const [service] = await db
      .insert(schema.coachingServices)
      .values({ ...body, creatorId: user.id })
      .returning();
    return c.json({ service }, 201);
  })

  .put("/services/:id", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [service] = await db
      .update(schema.coachingServices)
      .set(body)
      .where(eq(schema.coachingServices.id, id))
      .returning();
    return c.json({ service }, 200);
  })

  // Sessions
  .get("/sessions/my", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const data = await db
      .select({
        id: schema.coachingSessions.id,
        scheduledAt: schema.coachingSessions.scheduledAt,
        status: schema.coachingSessions.status,
        meetingUrl: schema.coachingSessions.meetingUrl,
        notes: schema.coachingSessions.notes,
        serviceTitle: schema.coachingServices.title,
        serviceDuration: schema.coachingServices.duration,
        creatorName: schema.users.name,
        creatorImage: schema.users.image,
      })
      .from(schema.coachingSessions)
      .leftJoin(schema.coachingServices, eq(schema.coachingSessions.serviceId, schema.coachingServices.id))
      .leftJoin(schema.users, eq(schema.coachingSessions.creatorId, schema.users.id))
      .where(eq(schema.coachingSessions.studentId, user.id))
      .orderBy(desc(schema.coachingSessions.scheduledAt));
    return c.json({ sessions: data }, 200);
  })

  .get("/sessions/creator", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const data = await db
      .select({
        id: schema.coachingSessions.id,
        scheduledAt: schema.coachingSessions.scheduledAt,
        status: schema.coachingSessions.status,
        meetingUrl: schema.coachingSessions.meetingUrl,
        notes: schema.coachingSessions.notes,
        serviceTitle: schema.coachingServices.title,
        studentName: schema.users.name,
        studentImage: schema.users.image,
      })
      .from(schema.coachingSessions)
      .leftJoin(schema.coachingServices, eq(schema.coachingSessions.serviceId, schema.coachingServices.id))
      .leftJoin(schema.users, eq(schema.coachingSessions.studentId, schema.users.id))
      .where(eq(schema.coachingSessions.creatorId, user.id))
      .orderBy(desc(schema.coachingSessions.scheduledAt));
    return c.json({ sessions: data }, 200);
  })

  .post("/sessions", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const body = await c.req.json();

    const [service] = await db
      .select()
      .from(schema.coachingServices)
      .where(eq(schema.coachingServices.id, body.serviceId));

    if (!service) return c.json({ message: "Service not found" }, 404);

    const [session] = await db
      .insert(schema.coachingSessions)
      .values({
        ...body,
        studentId: user.id,
        creatorId: service.creatorId,
        meetingUrl: service.meetingLink,
      })
      .returning();

    return c.json({ session }, 201);
  })

  .put("/sessions/:id/status", requireAuth, async (c) => {
    const id = parseInt(c.req.param("id"));
    const { status } = await c.req.json();
    const [session] = await db
      .update(schema.coachingSessions)
      .set({ status })
      .where(eq(schema.coachingSessions.id, id))
      .returning();
    return c.json({ session }, 200);
  });
