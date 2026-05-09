import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { api } from "../lib/api";
import { CourseCard } from "../components/course-card";
import { ArrowRight, Star, Users, BookOpen, Trophy, Zap, Play, ChevronRight, CheckCircle } from "lucide-react";

export default function HomePage() {
  const [, navigate] = useLocation();

  const { data: featuredData, isLoading: loadingCourses } = useQuery({
    queryKey: ["featured-courses"],
    queryFn: async () => {
      const res = await api.courses.featured.$get();
      return res.json();
    },
  });

  const { data: catData, isLoading: loadingCats } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.categories.$get();
      return res.json();
    },
  });

  const { data: creatorsData, isLoading: loadingCreators } = useQuery({
    queryKey: ["creators"],
    queryFn: async () => {
      const res = await (api.users as any).creators.$get();
      return res.json();
    },
  });

  const courses = featuredData?.courses ?? [];
  const categories = catData?.categories ?? [];
  const creators = creatorsData?.creators ?? [];

  return (
    <div style={{ background: "var(--bg-primary)" }}>
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-20 pb-24">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] opacity-20" style={{ background: "radial-gradient(ellipse at center, #7C3AED 0%, transparent 70%)" }} />
        </div>
        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-8" style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)", color: "var(--accent-violet)" }}>
            <Zap size={14} />
            The premium marketplace for solopreneurs
          </div>
          <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6 text-white" style={{ fontFamily: "Poppins" }}>
            Learn from those<br />
            <span style={{ color: "var(--accent-violet)" }}>who've done it</span>
          </h1>
          <p className="text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Courses and coaching from real solopreneurs who built successful businesses — not professors who read about it.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => navigate("/courses")} className="btn-primary px-8 py-4 text-base flex items-center gap-2 justify-center">
              Explore Courses <ArrowRight size={18} />
            </button>
            <button onClick={() => navigate("/sign-up")} className="btn-ghost px-8 py-4 text-base flex items-center gap-2 justify-center">
              <Play size={16} fill="currentColor" /> Start Teaching
            </button>
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-6">
            {["No fluff, just results", "30-day money back", "Lifetime access", "Mobile + desktop"].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
                <CheckCircle size={14} style={{ color: "var(--success)" }} />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="px-4 py-16 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-white" style={{ fontFamily: "Poppins" }}>Browse Categories</h2>
          <Link to="/courses">
            <button className="flex items-center gap-1 text-sm" style={{ color: "var(--accent-violet)" }}>
              View all <ChevronRight size={14} />
            </button>
          </Link>
        </div>
        {loadingCats ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
            {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-20 rounded-lg" />)}
          </div>
        ) : categories.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>No categories yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
            {categories.slice(0, 8).map((cat: any) => (
              <Link key={cat.id} to={`/courses?category=${cat.id}`}>
                <div className="p-4 rounded-lg text-center cursor-pointer transition-all hover:-translate-y-1 hover:border-violet-500 flex flex-col items-center gap-2" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                  <span className="text-2xl">
                    {cat.icon === "briefcase" ? "💼" : cat.icon === "code" ? "💻" : cat.icon === "palette" ? "🎨" : cat.icon === "megaphone" ? "📣" : cat.icon === "dollar-sign" ? "💰" : cat.icon === "brain" ? "🧠" : cat.icon === "heart" ? "❤️" : cat.icon === "pen" ? "✍️" : "📚"}
                  </span>
                  <p className="text-xs font-medium" style={{ color: "var(--text-secondary)", fontFamily: "Poppins" }}>{cat.name}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Courses */}
      <section className="px-4 py-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white" style={{ fontFamily: "Poppins" }}>Featured Courses</h2>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Handpicked by our editorial team</p>
          </div>
          <Link to="/courses">
            <button className="flex items-center gap-1 text-sm" style={{ color: "var(--accent-violet)" }}>
              View all <ChevronRight size={14} />
            </button>
          </Link>
        </div>
        {loadingCourses ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="skeleton aspect-video" />
                <div className="p-4 flex flex-col gap-3">
                  <div className="skeleton h-4 rounded w-3/4" />
                  <div className="skeleton h-3 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-16 rounded-xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <BookOpen size={32} className="mx-auto mb-3" style={{ color: "var(--text-muted)" }} />
            <p className="font-semibold text-white mb-2">No featured courses yet</p>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>Check back soon</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {courses.slice(0, 6).map((course: any) => (
              <CourseCard key={course.id} {...course} />
            ))}
          </div>
        )}
      </section>

      {/* Top Creators */}
      {(loadingCreators || creators.length > 0) && (
        <section className="px-4 py-16 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-white" style={{ fontFamily: "Poppins" }}>Top Creators</h2>
          </div>
          {loadingCreators ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[...Array(4)].map((_, i) => <div key={i} className="skeleton rounded-xl h-48" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {creators.slice(0, 4).map((creator: any) => (
                <Link key={creator.id} to={`/creators/${creator.id}`}>
                  <div className="card p-6 text-center cursor-pointer">
                    <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center text-xl font-bold" style={{ background: "var(--accent-violet)" }}>
                      {creator.name?.[0] ?? "?"}
                    </div>
                    <p className="font-semibold text-white mb-1" style={{ fontFamily: "Poppins" }}>{creator.name}</p>
                    <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>{creator.headline || "Creator"}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* CTA Banner */}
      <section className="px-4 py-16 max-w-7xl mx-auto">
        <div className="rounded-xl p-12 text-center relative overflow-hidden" style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(245,158,11,0.1) 100%)", border: "1px solid rgba(124,58,237,0.3)" }}>
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.3) 0%, transparent 70%)" }} />
          <div className="relative">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4" style={{ fontFamily: "Poppins" }}>
              Ready to share your expertise?
            </h2>
            <p className="text-lg mb-8 max-w-xl mx-auto" style={{ color: "var(--text-secondary)" }}>
              Join hundreds of solopreneurs already building income through knowledge.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button onClick={() => navigate("/sign-up")} className="btn-primary px-8 py-4 text-base">
                Start for Free
              </button>
              <button onClick={() => navigate("/courses")} className="btn-ghost px-8 py-4 text-base">
                Browse Courses
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
