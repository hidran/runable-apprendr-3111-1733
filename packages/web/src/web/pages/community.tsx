import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import { MessageSquare, ThumbsUp, Plus, ArrowLeft, Search, Pin, Clock, User } from "lucide-react";

function timeAgo(dateStr: string | Date) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor(diff / 60000);
  if (days > 1) return `${days} days ago`;
  if (days === 1) return "Yesterday";
  if (hours > 0) return `${hours}h ago`;
  if (mins > 0) return `${mins}m ago`;
  return "Just now";
}

function PostDetail({ postId, onBack }: { postId: number; onBack: () => void }) {
  const { data: session } = authClient.useSession();
  const [reply, setReply] = useState("");
  const qc = useQueryClient();

  const { data: postData, isLoading: loadingPost } = useQuery({
    queryKey: ["community-post", postId],
    queryFn: async () => {
      const res = await (api as any).community.posts[":id"].$get({ param: { id: String(postId) } });
      return res.json();
    },
  });

  const { data: repliesData, isLoading: loadingReplies } = useQuery({
    queryKey: ["community-replies", postId],
    queryFn: async () => {
      const res = await (api as any).community.posts[":id"].replies.$get({ param: { id: String(postId) } });
      return res.json();
    },
  });

  const submitReply = useMutation({
    mutationFn: async (content: string) => {
      const res = await (api as any).community.posts[":id"].replies.$post({ param: { id: String(postId) }, json: { content } });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["community-replies", postId] });
      qc.invalidateQueries({ queryKey: ["community-posts"] });
      setReply("");
    },
  });

  const post = postData?.post;
  const replies: any[] = repliesData?.replies ?? [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;
    submitReply.mutate(reply);
  };

  if (loadingPost) {
    return (
      <div>
        <button onClick={onBack} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
          <ArrowLeft size={16} /> Back to forum
        </button>
        <div className="flex flex-col gap-4">
          <div className="skeleton h-32 rounded-xl" />
          <div className="skeleton h-24 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div>
        <button onClick={onBack} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
          <ArrowLeft size={16} /> Back to forum
        </button>
        <p style={{ color: "var(--text-muted)" }}>Post not found.</p>
      </div>
    );
  }

  return (
    <div>
      <button onClick={onBack} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
        <ArrowLeft size={16} /> Back to forum
      </button>

      <div className="card" style={{ padding: "2rem", marginBottom: "1.5rem" }}>
        {post.isPinned && (
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", padding: "0.25rem 0.75rem", background: "rgba(245,158,11,0.1)", borderRadius: 99, color: "var(--accent-gold)", fontSize: "0.8rem", fontWeight: 600, marginBottom: "1rem" }}>
            <Pin size={12} /> Pinned
          </div>
        )}
        <h1 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "1rem", lineHeight: 1.4 }}>{post.title}</h1>
        {post.content && (
          <p style={{ color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: "1rem" }}>{post.content}</p>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--accent-violet)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "0.9rem" }}>
            {(post.authorName || "?").charAt(0)}
          </div>
          <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>{post.authorName || "Anonymous"}</span>
          <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>{timeAgo(post.createdAt)}</span>
          <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "0.4rem", color: "var(--text-muted)", fontSize: "0.85rem" }}>
            <ThumbsUp size={14} /> {post.upvotes ?? 0}
          </span>
        </div>
      </div>

      <div style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ fontWeight: 600, marginBottom: "1rem" }}>{replies.length} {replies.length === 1 ? "Reply" : "Replies"}</h3>
        {loadingReplies ? (
          <div className="flex flex-col gap-3">
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}
          </div>
        ) : replies.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>No replies yet. Be the first!</p>
        ) : replies.map((r: any) => (
          <div key={r.id} className="card" style={{ padding: "1.25rem", marginBottom: "0.75rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.75rem" }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--bg-tertiary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.85rem" }}>
                {(r.authorName || "?").charAt(0)}
              </div>
              <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{r.authorName || "Anonymous"}</span>
              <span style={{ color: "var(--text-muted)", fontSize: "0.78rem", marginLeft: "auto" }}>{timeAgo(r.createdAt)}</span>
            </div>
            <p style={{ fontSize: "0.9rem", lineHeight: 1.7, color: "var(--text-secondary)" }}>{r.content}</p>
            <button className="btn-ghost" style={{ marginTop: "0.75rem", display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.3rem 0.6rem", fontSize: "0.8rem" }}>
              <ThumbsUp size={13} /> {r.upvotes ?? 0}
            </button>
          </div>
        ))}
      </div>

      {session ? (
        <div className="card" style={{ padding: "1.5rem" }}>
          <h4 style={{ fontWeight: 600, marginBottom: "1rem" }}>Add your reply</h4>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <textarea
              className="input"
              rows={4}
              placeholder="Share your thoughts..."
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              style={{ resize: "vertical" }}
            />
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button type="submit" className="btn-primary" disabled={submitReply.isPending || !reply.trim()}>
                {submitReply.isPending ? "Posting..." : "Post Reply"}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="card" style={{ padding: "1.5rem", textAlign: "center" }}>
          <p className="text-muted">Sign in to join the discussion.</p>
        </div>
      )}
    </div>
  );
}

export default function CommunityPage() {
  const { data: session } = authClient.useSession();
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const [activePostId, setActivePostId] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState("");

  const { data: categoriesData } = useQuery({
    queryKey: ["community-categories"],
    queryFn: async () => {
      const res = await (api as any).community.categories.$get();
      return res.json();
    },
  });

  const { data: postsData, isLoading: loadingPosts } = useQuery({
    queryKey: ["community-posts", activeCategory],
    queryFn: async () => {
      const res = await (api as any).community.posts.$get({
        query: activeCategory !== "all" ? { category: activeCategory } : {},
      });
      return res.json();
    },
  });

  const createPost = useMutation({
    mutationFn: async (title: string) => {
      const res = await (api as any).community.posts.$post({
        json: { title, categorySlug: activeCategory === "all" ? "general" : activeCategory },
      });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["community-posts"] });
      setNewPostTitle("");
      setNewPostOpen(false);
    },
  });

  const categories: any[] = categoriesData?.categories ?? [];
  const rawPosts: any[] = postsData?.posts ?? [];

  const filtered = rawPosts
    .filter((p) => !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      if (sortBy === "popular") return (b.upvotes ?? 0) - (a.upvotes ?? 0);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) { navigate("/sign-in"); return; }
    if (!newPostTitle.trim()) return;
    createPost.mutate(newPostTitle);
  };

  if (activePostId !== null) {
    return (
      <div style={{ background: "var(--bg-primary)", minHeight: "100vh", padding: "2rem 1rem" }}>
        <div className="max-w-3xl mx-auto">
          <PostDetail postId={activePostId} onBack={() => setActivePostId(null)} />
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "var(--bg-primary)", minHeight: "100vh", padding: "2rem 1rem" }}>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 className="heading-lg" style={{ marginBottom: "0.25rem" }}>Community</h1>
            <p className="text-muted">Connect, share, and learn together.</p>
          </div>
          <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }} onClick={() => setNewPostOpen(true)}>
            <Plus size={16} /> New Post
          </button>
        </div>

        {/* New post form */}
        {newPostOpen && (
          <div className="card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
            <h3 style={{ fontWeight: 600, marginBottom: "1rem" }}>Create a Post</h3>
            <form onSubmit={handleCreatePost} style={{ display: "flex", gap: "0.75rem" }}>
              <input className="input" style={{ flex: 1 }} placeholder="What's on your mind?" value={newPostTitle} onChange={(e) => setNewPostTitle(e.target.value)} />
              <button type="submit" className="btn-primary" disabled={createPost.isPending || !newPostTitle.trim()}>
                {createPost.isPending ? "Posting..." : "Post"}
              </button>
              <button type="button" className="btn-outline" onClick={() => setNewPostOpen(false)}>Cancel</button>
            </form>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: "1.5rem", alignItems: "start" }}>
          {/* Sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <button
              onClick={() => setActiveCategory("all")}
              style={{
                padding: "0.7rem 1rem", borderRadius: 8, border: "none", cursor: "pointer",
                background: activeCategory === "all" ? "rgba(124,58,237,0.12)" : "transparent",
                color: activeCategory === "all" ? "var(--accent-violet)" : "var(--text-secondary)",
                textAlign: "left", display: "flex", alignItems: "center", gap: "0.6rem",
                fontWeight: activeCategory === "all" ? 600 : 400, transition: "all 0.15s"
              }}
            >
              <span>🌐</span>
              <span style={{ flex: 1, fontSize: "0.88rem" }}>All Posts</span>
              <span style={{ fontSize: "0.75rem", opacity: 0.7 }}>{rawPosts.length}</span>
            </button>
            {categories.map((cat: any) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.slug)}
                style={{
                  padding: "0.7rem 1rem", borderRadius: 8, border: "none", cursor: "pointer",
                  background: activeCategory === cat.slug ? "rgba(124,58,237,0.12)" : "transparent",
                  color: activeCategory === cat.slug ? "var(--accent-violet)" : "var(--text-secondary)",
                  textAlign: "left", display: "flex", alignItems: "center", gap: "0.6rem",
                  fontWeight: activeCategory === cat.slug ? 600 : 400, transition: "all 0.15s"
                }}
              >
                <span>💬</span>
                <span style={{ flex: 1, fontSize: "0.88rem" }}>{cat.name}</span>
              </button>
            ))}
          </div>

          {/* Main content */}
          <div>
            {/* Search + sort */}
            <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div style={{ flex: 1, position: "relative" }}>
                <Search size={16} style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                <input className="input" style={{ paddingLeft: "2.25rem" }} placeholder="Search discussions..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              </div>
              <select className="input" style={{ width: 140 }} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="recent">Recent</option>
                <option value="popular">Most Liked</option>
              </select>
            </div>

            {/* Posts list */}
            {loadingPosts ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
                No posts yet. Be the first to start a discussion!
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {filtered.map((post: any) => (
                  <div
                    key={post.id}
                    className="card"
                    style={{ padding: "1.25rem", cursor: "pointer", transition: "transform 0.15s" }}
                    onClick={() => setActivePostId(post.id)}
                  >
                    <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem" }}>
                          {post.isPinned && <Pin size={13} color="var(--accent-gold)" />}
                          <h3 style={{ fontWeight: 600, fontSize: "0.95rem", lineHeight: 1.4 }}>{post.title}</h3>
                        </div>
                        <div style={{ display: "flex", gap: "1rem", color: "var(--text-muted)", fontSize: "0.8rem", flexWrap: "wrap" }}>
                          <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                            <User size={12} /> {post.authorName || "Anonymous"}
                          </span>
                          <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                            <Clock size={12} /> {timeAgo(post.createdAt)}
                          </span>
                          <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                            <MessageSquare size={12} /> {post.replyCount ?? 0} replies
                          </span>
                          <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                            <ThumbsUp size={12} /> {post.upvotes ?? 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
