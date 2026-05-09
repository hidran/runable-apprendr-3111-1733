import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./auth";
import { authMiddleware } from "./middleware/auth";
import { courses } from "./routes/courses";
import { enrollments } from "./routes/enrollments";
import { reviews } from "./routes/reviews";
import { coaching } from "./routes/coaching";
import { categories } from "./routes/categories";
import { blog } from "./routes/blog";
import { community } from "./routes/community";
import { users } from "./routes/users";
import { coupons } from "./routes/coupons";
import { lessons } from "./routes/lessons";
import { analytics } from "./routes/analytics";
import { db } from "./database";
import * as schema from "./database/schema";

const app = new Hono()
  .use(cors({ origin: (origin) => origin ?? "*", credentials: true }))
  .on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))
  .basePath("api")
  .use("*", authMiddleware)
  .get("/ping", (c) => c.json({ message: `Pong! ${Date.now()}` }, 200))
  .get("/health", (c) => c.json({ status: "ok" }, 200))
  .route("/courses", courses)
  .route("/enrollments", enrollments)
  .route("/reviews", reviews)
  .route("/coaching", coaching)
  .route("/categories", categories)
  .route("/blog", blog)
  .route("/community", community)
  .route("/users", users)
  .route("/coupons", coupons)
  .route("/lessons", lessons)
  .route("/analytics", analytics)
  // Seed endpoint for dev
  .post("/seed", async (c) => {
    // Seed categories
    const cats = [
      { name: "Business", slug: "business", icon: "briefcase", color: "#7C3AED" },
      { name: "Technology", slug: "technology", icon: "code", color: "#0EA5E9" },
      { name: "Design", slug: "design", icon: "palette", color: "#EC4899" },
      { name: "Marketing", slug: "marketing", icon: "megaphone", color: "#F59E0B" },
      { name: "Finance", slug: "finance", icon: "dollar-sign", color: "#10B981" },
      { name: "Mindset", slug: "mindset", icon: "brain", color: "#8B5CF6" },
      { name: "Health", slug: "health", icon: "heart", color: "#EF4444" },
      { name: "Writing", slug: "writing", icon: "pen", color: "#6366F1" },
    ];

    for (const cat of cats) {
      try {
        await db.insert(schema.categories).values(cat).onConflictDoNothing();
      } catch {}
    }

    // Seed forum categories
    const forumCats = [
      { name: "General Discussion", slug: "general", description: "Talk about anything", icon: "message-circle", order: 0 },
      { name: "Course Q&A", slug: "course-qa", description: "Questions about courses", icon: "help-circle", order: 1 },
      { name: "Success Stories", slug: "success", description: "Share your wins", icon: "trophy", order: 2 },
      { name: "Resources", slug: "resources", description: "Helpful tools & links", icon: "bookmark", order: 3 },
    ];

    for (const fc of forumCats) {
      try {
        await db.insert(schema.forumCategories).values(fc).onConflictDoNothing();
      } catch {}
    }

    return c.json({ success: true, message: "Seeded successfully" }, 200);
  });

export type AppType = typeof app;
export default app;
