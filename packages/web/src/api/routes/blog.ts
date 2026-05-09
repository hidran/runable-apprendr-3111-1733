import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, desc, like } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

export const blog = new Hono()
  .use("*", authMiddleware)

  .get("/", async (c) => {
    const { search } = c.req.query();
    let query = db
      .select({
        id: schema.blogPosts.id,
        title: schema.blogPosts.title,
        slug: schema.blogPosts.slug,
        excerpt: schema.blogPosts.excerpt,
        coverImage: schema.blogPosts.coverImage,
        tags: schema.blogPosts.tags,
        views: schema.blogPosts.views,
        publishedAt: schema.blogPosts.publishedAt,
        authorName: schema.users.name,
        authorImage: schema.users.image,
      })
      .from(schema.blogPosts)
      .leftJoin(schema.users, eq(schema.blogPosts.authorId, schema.users.id))
      .where(eq(schema.blogPosts.status, "published"))
      .orderBy(desc(schema.blogPosts.publishedAt));

    const posts = await query;
    return c.json({ posts }, 200);
  })

  .get("/:slug", async (c) => {
    const slug = c.req.param("slug");
    const [post] = await db
      .select({
        id: schema.blogPosts.id,
        title: schema.blogPosts.title,
        slug: schema.blogPosts.slug,
        excerpt: schema.blogPosts.excerpt,
        content: schema.blogPosts.content,
        coverImage: schema.blogPosts.coverImage,
        tags: schema.blogPosts.tags,
        views: schema.blogPosts.views,
        publishedAt: schema.blogPosts.publishedAt,
        authorId: schema.blogPosts.authorId,
        authorName: schema.users.name,
        authorImage: schema.users.image,
        authorBio: schema.users.bio,
      })
      .from(schema.blogPosts)
      .leftJoin(schema.users, eq(schema.blogPosts.authorId, schema.users.id))
      .where(eq(schema.blogPosts.slug, slug));

    if (!post) return c.json({ message: "Not found" }, 404);

    await db.update(schema.blogPosts).set({ views: post.views + 1 }).where(eq(schema.blogPosts.slug, slug));

    return c.json({ post }, 200);
  })

  .post("/", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const body = await c.req.json();
    const slug = body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
    const [post] = await db
      .insert(schema.blogPosts)
      .values({ ...body, slug, authorId: user.id, publishedAt: body.status === "published" ? new Date() : null })
      .returning();
    return c.json({ post }, 201);
  })

  .put("/:id", requireAuth, async (c) => {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const [post] = await db
      .update(schema.blogPosts)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(schema.blogPosts.id, id))
      .returning();
    return c.json({ post }, 200);
  });
