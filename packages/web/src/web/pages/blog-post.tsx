import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Clock, User, ArrowLeft, ArrowRight, BookOpen } from "lucide-react";

function formatDate(str: string) {
  return new Date(str).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function renderContent(content: string) {
  const lines = content.split("\n");
  const elements: JSX.Element[] = [];

  lines.forEach((line, i) => {
    if (line.startsWith("## ")) {
      elements.push(<h2 key={i} style={{ fontSize: "1.4rem", fontWeight: 700, marginTop: "2rem", marginBottom: "0.75rem" }}>{line.slice(3)}</h2>);
    } else if (line.startsWith("# ")) {
      elements.push(<h1 key={i} style={{ fontSize: "1.8rem", fontWeight: 700, marginBottom: "1rem" }}>{line.slice(2)}</h1>);
    } else if (line === "---") {
      elements.push(<hr key={i} style={{ border: "none", borderTop: "1px solid var(--border)", margin: "2rem 0" }} />);
    } else if (line.trim() === "") {
      elements.push(<div key={i} style={{ height: "0.75rem" }} />);
    } else {
      elements.push(<p key={i} style={{ lineHeight: 1.85, color: "var(--text-secondary)", fontSize: "1rem" }}>{line}</p>);
    }
  });

  return elements;
}

export default function BlogPostPage() {
  const [, params] = useRoute("/blog/:slug");
  const slug = params?.slug || "";

  const { data, isLoading, isError } = useQuery({
    queryKey: ["blog-post", slug],
    queryFn: async () => {
      const res = await (api as any).blog[":slug"].$get({ param: { slug } });
      if (!res.ok) throw new Error("Not found");
      return res.json();
    },
    retry: false,
  });

  if (isLoading) {
    return (
      <div style={{ background: "var(--bg-primary)", minHeight: "100vh", padding: "2rem 1rem" }}>
        <div className="max-w-3xl mx-auto">
          <div className="skeleton h-8 w-32 rounded mb-8" />
          <div className="skeleton h-10 w-3/4 rounded mb-4" />
          <div className="skeleton h-4 w-1/2 rounded mb-12" />
          <div className="flex flex-col gap-3">
            {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-4 rounded" style={{ width: `${60 + Math.random() * 40}%` }} />)}
          </div>
        </div>
      </div>
    );
  }

  if (isError || !data?.post) {
    return (
      <div style={{ background: "var(--bg-primary)", minHeight: "100vh", padding: "2rem 1rem" }}>
        <div className="max-w-3xl mx-auto">
          <Link to="/blog">
            <button className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "2rem" }}>
              <ArrowLeft size={16} /> All Articles
            </button>
          </Link>
          <div className="text-center py-20">
            <p className="text-lg font-semibold text-white mb-2">Post not found</p>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>This article doesn't exist or has been removed.</p>
            <Link to="/blog">
              <button className="btn-primary">Back to Blog</button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const p = data.post;

  return (
    <div style={{ background: "var(--bg-primary)", minHeight: "100vh", padding: "2rem 1rem" }}>
      <div className="max-w-3xl mx-auto">
        {/* Back */}
        <Link to="/blog">
          <button className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "2rem" }}>
            <ArrowLeft size={16} /> All Articles
          </button>
        </Link>

        {/* Category */}
        {p.category && (
          <div style={{ marginBottom: "1.25rem" }}>
            <span style={{ padding: "0.25rem 0.75rem", borderRadius: 99, background: "rgba(124,58,237,0.15)", color: "var(--accent-violet)", fontSize: "0.8rem", fontWeight: 600 }}>{p.category}</span>
          </div>
        )}

        {/* Title */}
        <h1 style={{ fontSize: "2.2rem", fontWeight: 800, lineHeight: 1.25, marginBottom: "1.5rem", fontFamily: "var(--font-heading)" }}>{p.title}</h1>

        {/* Meta */}
        <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", marginBottom: "3rem", paddingBottom: "1.5rem", borderBottom: "1px solid var(--border)" }}>
          <div style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--accent-violet)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700 }}>
            {p.author?.charAt(0) ?? "A"}
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{p.author}</div>
            {p.authorTitle && <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{p.authorTitle}</div>}
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: "1.25rem", color: "var(--text-muted)", fontSize: "0.82rem" }}>
            {p.readTime && <span style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}><Clock size={13} /> {p.readTime} min read</span>}
            <span>{formatDate(p.createdAt)}</span>
          </div>
        </div>

        {/* Content */}
        <article style={{ marginBottom: "3rem" }}>
          {renderContent(p.content || p.excerpt || "")}
        </article>

        {/* CTA */}
        <div className="card" style={{ padding: "2rem", textAlign: "center", marginBottom: "2rem" }}>
          <h3 style={{ fontWeight: 700, marginBottom: "0.75rem" }}>Want to develop these skills?</h3>
          <p className="text-muted" style={{ marginBottom: "1.25rem" }}>Browse our courses and start learning from industry experts today.</p>
          <Link to="/courses">
            <button className="btn-primary" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              <BookOpen size={16} /> Explore Courses <ArrowRight size={16} />
            </button>
          </Link>
        </div>

        {/* Navigation */}
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <Link to="/blog">
            <button className="btn-outline" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <ArrowLeft size={16} /> Back to Blog
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
