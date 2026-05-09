import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { api } from "../lib/api";
import { Clock, User, ArrowRight } from "lucide-react";

// UI-only filter labels — not mock data
const CATEGORIES = ["All", "Business", "Technology", "Design", "Marketing", "Insights", "Success Stories"];

function formatDate(str: string) {
  return new Date(str).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const categoryColors: Record<string, string> = {
  Business: "#7C3AED", Technology: "#0EA5E9", Design: "#EC4899",
  Marketing: "#F59E0B", Insights: "#10B981", "Success Stories": "#EF4444"
};

function categoryEmoji(cat: string) {
  if (cat === "Business") return "💼";
  if (cat === "Technology") return "💻";
  if (cat === "Design") return "🎨";
  if (cat === "Marketing") return "📣";
  if (cat === "Success Stories") return "🏆";
  return "💡";
}

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState("All");

  const { data, isLoading } = useQuery({
    queryKey: ["blog-posts"],
    queryFn: async () => {
      const res = await (api as any).blog.$get();
      return res.json();
    },
  });

  const list: any[] = data?.posts ?? [];
  const featured = list.find((p: any) => p.featured || p.isFeatured) ?? list[0];
  const rest = list.filter((p: any) => p.id !== featured?.id);
  const filtered = activeCategory === "All" ? rest : rest.filter((p: any) => p.category === activeCategory);

  return (
    <div style={{ background: "var(--bg-primary)", minHeight: "100vh", padding: "3rem 1rem" }}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h1 className="heading-xl" style={{ marginBottom: "1rem" }}>The Aprendr Blog</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "1.1rem" }}>Insights, tutorials, and stories from our creator community.</p>
        </div>

        {isLoading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.5rem" }}>
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton rounded-xl h-64" />)}
          </div>
        ) : list.length === 0 ? (
          <div className="text-center py-20" style={{ color: "var(--text-muted)" }}>
            <p className="font-semibold text-white mb-2">No posts yet</p>
            <p className="text-sm">Check back soon for articles and insights.</p>
          </div>
        ) : (
          <>
            {/* Featured post */}
            {featured && (
              <Link to={`/blog/${featured.slug || featured.id}`}>
                <div className="card" style={{ padding: 0, overflow: "hidden", marginBottom: "3rem", cursor: "pointer", display: "grid", gridTemplateColumns: "1fr 1fr" }}>
                  <div style={{ background: `linear-gradient(135deg, ${categoryColors[featured.category] || "#7C3AED"}33, var(--bg-tertiary))`, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 280, fontSize: "4rem" }}>
                    {categoryEmoji(featured.category)}
                  </div>
                  <div style={{ padding: "2.5rem" }}>
                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginBottom: "1rem" }}>
                      <span style={{ padding: "0.2rem 0.7rem", borderRadius: 99, background: `${categoryColors[featured.category] || "#7C3AED"}20`, color: categoryColors[featured.category] || "#7C3AED", fontSize: "0.78rem", fontWeight: 600 }}>{featured.category}</span>
                      <span style={{ padding: "0.2rem 0.7rem", borderRadius: 99, background: "rgba(245,158,11,0.15)", color: "var(--accent-gold)", fontSize: "0.78rem", fontWeight: 600 }}>Featured</span>
                    </div>
                    <h2 style={{ fontSize: "1.5rem", fontWeight: 700, lineHeight: 1.35, marginBottom: "1rem" }}>{featured.title}</h2>
                    <p style={{ color: "var(--text-muted)", lineHeight: 1.7, marginBottom: "1.5rem", fontSize: "0.95rem" }}>{featured.excerpt}</p>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem", color: "var(--text-muted)", fontSize: "0.82rem" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}><User size={13} /> {featured.author}</span>
                      {featured.readTime && <span style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}><Clock size={13} /> {featured.readTime} min read</span>}
                      <span>{formatDate(featured.createdAt)}</span>
                      <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "0.35rem", color: "var(--accent-violet)", fontWeight: 600 }}>
                        Read more <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            )}

            {/* Category filter */}
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "2rem" }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  style={{
                    padding: "0.4rem 1rem", borderRadius: 99, border: "1px solid",
                    borderColor: activeCategory === cat ? "var(--accent-violet)" : "var(--border)",
                    background: activeCategory === cat ? "rgba(124,58,237,0.15)" : "transparent",
                    color: activeCategory === cat ? "var(--accent-violet)" : "var(--text-secondary)",
                    cursor: "pointer", fontSize: "0.85rem", fontWeight: activeCategory === cat ? 600 : 400,
                    transition: "all 0.15s"
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Post grid */}
            {filtered.length === 0 ? (
              <div className="text-center py-12" style={{ color: "var(--text-muted)" }}>No posts in this category.</div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.5rem" }}>
                {filtered.map((post: any) => (
                  <Link key={post.id} to={`/blog/${post.slug || post.id}`}>
                    <div className="card" style={{ overflow: "hidden", cursor: "pointer", display: "flex", flexDirection: "column", height: "100%" }}>
                      <div style={{ background: `linear-gradient(135deg, ${categoryColors[post.category] || "#7C3AED"}22, var(--bg-tertiary))`, height: 160, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem" }}>
                        {categoryEmoji(post.category)}
                      </div>
                      <div style={{ padding: "1.25rem", flex: 1, display: "flex", flexDirection: "column" }}>
                        <span style={{ padding: "0.2rem 0.6rem", borderRadius: 99, background: `${categoryColors[post.category] || "#7C3AED"}18`, color: categoryColors[post.category] || "#7C3AED", fontSize: "0.75rem", fontWeight: 600, alignSelf: "flex-start", marginBottom: "0.75rem" }}>{post.category}</span>
                        <h3 style={{ fontWeight: 700, fontSize: "1rem", lineHeight: 1.4, marginBottom: "0.6rem" }}>{post.title}</h3>
                        <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", lineHeight: 1.65, flex: 1, marginBottom: "1rem" }}>{post.excerpt}</p>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "var(--text-muted)", fontSize: "0.78rem", borderTop: "1px solid var(--border)", paddingTop: "0.75rem" }}>
                          <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}><User size={12} /> {post.author}</span>
                          {post.readTime && <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}><Clock size={12} /> {post.readTime} min</span>}
                          <span style={{ marginLeft: "auto" }}>{formatDate(post.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
