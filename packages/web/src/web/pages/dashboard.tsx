import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import { BookOpen, Clock, Award, TrendingUp, Play, ChevronRight } from "lucide-react";

export default function DashboardPage() {
  const { data: session } = authClient.useSession();
  const user = session?.user as any;

  const { data, isLoading } = useQuery({
    queryKey: ["my-enrollments"],
    queryFn: async () => {
      const res = await api.enrollments.my.$get();
      return res.json();
    },
    enabled: !!session,
  });

  const enrollments: any[] = data?.enrollments ?? [];
  const completedCount = enrollments.filter((e) => e.progress === 100).length;
  const inProgress = enrollments.filter((e) => e.progress < 100 && e.progress > 0);

  return (
    <div className="min-h-screen px-4 py-10 max-w-7xl mx-auto" style={{ background: "var(--bg-primary)" }}>
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: "Poppins" }}>
          My Learning
        </h1>
        <p style={{ color: "var(--text-muted)" }}>Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""} 👋</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: "Enrolled", value: enrollments.length, icon: BookOpen, color: "var(--accent-violet)" },
          { label: "In Progress", value: inProgress.length, icon: TrendingUp, color: "#F59E0B" },
          { label: "Completed", value: completedCount, icon: Award, color: "var(--success)" },
          { label: "Hours Learned", value: "—", icon: Clock, color: "#0EA5E9" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl p-5" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>{label}</p>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}20` }}>
                <Icon size={16} style={{ color }} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white" style={{ fontFamily: "Poppins" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Continue Learning */}
      {inProgress.length > 0 && (
        <div className="mb-10">
          <h2 className="text-xl font-bold text-white mb-5" style={{ fontFamily: "Poppins" }}>Continue Learning</h2>
          <div className="flex flex-col gap-4">
            {inProgress.map((e: any) => (
              <Link key={e.id} to={`/learn/${e.courseSlug || e.courseId}`}>
                <div className="rounded-xl p-5 flex items-center gap-5 cursor-pointer transition-all hover:border-violet-500" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                  <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 flex items-center justify-center" style={{ background: "var(--bg-elevated)" }}>
                    {e.courseThumbnail ? <img src={e.courseThumbnail} alt={e.courseTitle} className="w-full h-full object-cover" /> : <BookOpen size={24} style={{ color: "var(--text-muted)" }} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white truncate mb-1" style={{ fontFamily: "Poppins" }}>{e.courseTitle}</p>
                    <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>by {e.creatorName}</p>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
                        <div className="h-full rounded-full transition-all" style={{ width: `${e.progress}%`, background: "var(--accent-violet)" }} />
                      </div>
                      <span className="text-xs shrink-0" style={{ color: "var(--text-muted)" }}>{Math.round(e.progress)}%</span>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--accent-violet)" }}>
                    <Play size={16} color="white" fill="white" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* All Courses */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white" style={{ fontFamily: "Poppins" }}>All My Courses</h2>
          <Link to="/courses"><button className="flex items-center gap-1 text-sm" style={{ color: "var(--accent-violet)" }}>Browse more <ChevronRight size={14} /></button></Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton rounded-xl h-36" />)}
          </div>
        ) : enrollments.length === 0 ? (
          <div className="text-center py-16 rounded-xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <BookOpen size={32} className="mx-auto mb-3" style={{ color: "var(--text-muted)" }} />
            <p className="font-semibold text-white mb-2">No courses yet</p>
            <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>Start learning from the best solopreneurs</p>
            <Link to="/courses"><button className="btn-primary px-6 py-2">Browse Courses</button></Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {enrollments.map((e: any) => (
              <Link key={e.id} to={`/learn/${e.courseSlug || e.courseId}`}>
                <div className="card p-4 cursor-pointer h-full">
                  <div className="w-full aspect-video rounded-lg overflow-hidden mb-3 flex items-center justify-center" style={{ background: "var(--bg-elevated)" }}>
                    {e.courseThumbnail ? <img src={e.courseThumbnail} alt={e.courseTitle} className="w-full h-full object-cover" /> : <BookOpen size={28} style={{ color: "var(--text-muted)" }} />}
                  </div>
                  <p className="font-semibold text-sm text-white mb-1 line-clamp-2" style={{ fontFamily: "Poppins" }}>{e.courseTitle}</p>
                  <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>{e.creatorName}</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
                      <div className="h-full rounded-full" style={{ width: `${e.progress}%`, background: e.progress === 100 ? "var(--success)" : "var(--accent-violet)" }} />
                    </div>
                    <span className="text-xs" style={{ color: e.progress === 100 ? "var(--success)" : "var(--text-muted)" }}>
                      {e.progress === 100 ? "Done ✓" : `${Math.round(e.progress)}%`}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
