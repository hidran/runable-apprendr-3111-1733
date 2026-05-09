import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, desc } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";

export const community = new Hono()
  .use("*", authMiddleware)

  .get("/categories", async (c) => {
    const data = await db.select().from(schema.forumCategories).orderBy(schema.forumCategories.order);
    return c.json({ categories: data }, 200);
  })

  .get("/posts", async (c) => {
    const { category } = c.req.query();
    const data = await db
      .select({
        id: schema.forumPosts.id,
        title: schema.forumPosts.title,
        content: schema.forumPosts.content,
        isPinned: schema.forumPosts.isPinned,
        views: schema.forumPosts.views,
        replyCount: schema.forumPosts.replyCount,
        upvotes: schema.forumPosts.upvotes,
        createdAt: schema.forumPosts.createdAt,
        categoryId: schema.forumPosts.categoryId,
        authorName: schema.users.name,
        authorImage: schema.users.image,
        authorRole: schema.users.role,
      })
      .from(schema.forumPosts)
      .leftJoin(schema.users, eq(schema.forumPosts.authorId, schema.users.id))
      .orderBy(desc(schema.forumPosts.isPinned), desc(schema.forumPosts.createdAt));
    return c.json({ posts: data }, 200);
  })

  .get("/posts/:id", async (c) => {
    const id = parseInt(c.req.param("id"));
    const [post] = await db
      .select({
        id: schema.forumPosts.id,
        title: schema.forumPosts.title,
        content: schema.forumPosts.content,
        isPinned: schema.forumPosts.isPinned,
        isLocked: schema.forumPosts.isLocked,
        views: schema.forumPosts.views,
        replyCount: schema.forumPosts.replyCount,
        upvotes: schema.forumPosts.upvotes,
        createdAt: schema.forumPosts.createdAt,
        authorName: schema.users.name,
        authorImage: schema.users.image,
        authorId: schema.forumPosts.authorId,
      })
      .from(schema.forumPosts)
      .leftJoin(schema.users, eq(schema.forumPosts.authorId, schema.users.id))
      .where(eq(schema.forumPosts.id, id));

    if (!post) return c.json({ message: "Not found" }, 404);
    await db.update(schema.forumPosts).set({ views: post.views + 1 }).where(eq(schema.forumPosts.id, id));

    const replies = await db
      .select({
        id: schema.forumReplies.id,
        content: schema.forumReplies.content,
        upvotes: schema.forumReplies.upvotes,
        isAccepted: schema.forumReplies.isAccepted,
        createdAt: schema.forumReplies.createdAt,
        authorName: schema.users.name,
        authorImage: schema.users.image,
        authorRole: schema.users.role,
      })
      .from(schema.forumReplies)
      .leftJoin(schema.users, eq(schema.forumReplies.authorId, schema.users.id))
      .where(eq(schema.forumReplies.postId, id));

    return c.json({ post, replies }, 200);
  })

  .post("/posts", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const body = await c.req.json();
    const [post] = await db
      .insert(schema.forumPosts)
      .values({ ...body, authorId: user.id })
      .returning();
    return c.json({ post }, 201);
  })

  .post("/posts/:id/replies", requireAuth, async (c) => {
    const user = c.get("user") as any;
    const postId = parseInt(c.req.param("id"));
    const body = await c.req.json();

    const [reply] = await db
      .insert(schema.forumReplies)
      .values({ ...body, postId, authorId: user.id })
      .returning();

    const [post] = await db.select().from(schema.forumPosts).where(eq(schema.forumPosts.id, postId));
    await db.update(schema.forumPosts).set({ replyCount: post.replyCount + 1 }).where(eq(schema.forumPosts.id, postId));

    return c.json({ reply }, 201);
  });
