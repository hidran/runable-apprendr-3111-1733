import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import { DollarSign, Users, BookOpen, Star, Plus, Edit, Eye, BarChart } from "lucide-react";

export default function CreatorDashboard() {
  const [, navigate] = useLocation();
  const { data: session } = authClient.useSession();
  const [activeTab, setActiveTab] = useState("overview");

  const { data: analyticsData, isLoading: loadingAnalytics } = useQuery({
    queryKey: ["creator-analytics"],
    queryFn: async () => {
      const res = await api.analytics.creator.$get();
      return res.json();
    },
    enabled: !!session,
  });

  const { data: coursesData, isLoading: loadingCourses } = useQuery({
    queryKey: ["creator-courses"],
    queryFn: async () => {
      const res = await (api.courses as any).creator.mine.$get();
      return res.json();
    },
    enabled: !!session,
  });

  const analytics = analyticsData ?? { revenue: 0, totalStudents: 0, totalCourses: 0, avgRating: 0, recentPayments: [], topCourses: [] };
  const courses: any[] = coursesData?.courses ?? [];

  return (
    <div className="min-h-screen px-4 py-10 max-w-7xl mx-auto" style={{ background: "var(--bg-primary)" }}>
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white" style={{ fontFamily: "Poppins" }}>Creator Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Manage your courses, coaching, and revenue</p>
        </div>
        <button onClick={() => navigate("/creator/courses/new")} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Course
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-8 p-1 rounded-lg w-fit" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        {["overview", "courses", "analytics", "coupons"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-4 py-2 rounded-md text-sm font-medium capitalize transition-all"
            style={{
              background: activeTab === tab ? "var(--accent-violet)" : "transparent",
              color: activeTab === tab ? "white" : "var(--text-muted)",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {loadingAnalytics ? (
              [...Array(4)].map((_, i) => <div key={i} className="skeleton rounded-xl h-28" />)
            ) : (
              [
                { label: "Total Revenue", value: `$${(analytics.revenue ?? 0).toLocaleString()}`, icon: DollarSign, color: "var(--success)" },
                { label: "Total Students", value: (analytics.totalStudents ?? 0).toLocaleString(), icon: Users, color: "var(--accent-violet)" },
                { label: "Active Courses", value: analytics.totalCourses ?? 0, icon: BookOpen, color: "#0EA5E9" },
                { label: "Avg Rating", value: (analytics.avgRating ?? 0).toFixed(1), icon: Star, color: "#F59E0B" },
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
              ))
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Courses */}
            <div className="rounded-xl p-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <h3 className="text-lg font-bold text-white mb-4" style={{ fontFamily: "Poppins" }}>Top Courses</h3>
              {(analytics.topCourses?.length ?? 0) === 0 ? (
                <p className="text-sm text-center py-6" style={{ color: "var(--text-muted)" }}>No course data yet</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {analytics.topCourses.map((c: any, i: number) => (
                    <div key={c.id} className="flex items-center gap-3">
                      <span className="text-sm font-bold w-6" style={{ color: "var(--text-muted)" }}>#{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{c.title}</p>
                        <p className="text-xs" style={{ color: "var(--text-muted)" }}>{c.totalStudents} students · ⭐ {c.averageRating}</p>
                      </div>
                      <span className="text-sm font-bold" style={{ color: "var(--success)" }}>${c.price}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Sales */}
            <div className="rounded-xl p-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <h3 className="text-lg font-bold text-white mb-4" style={{ fontFamily: "Poppins" }}>Recent Sales</h3>
              {(analytics.recentPayments?.length ?? 0) === 0 ? (
                <p className="text-sm text-center py-6" style={{ color: "var(--text-muted)" }}>No sales yet</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {analytics.recentPayments.map((p: any) => (
                    <div key={p.id} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-white">{p.studentName}</p>
                        <p className="text-xs" style={{ color: "var(--text-muted)" }}>{p.courseTitle}</p>
                      </div>
                      <span className="text-sm font-bold" style={{ color: "var(--success)" }}>+${p.amount}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {activeTab === "courses" && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white" style={{ fontFamily: "Poppins" }}>Your Courses</h2>
            <button onClick={() => navigate("/creator/courses/new")} className="btn-primary flex items-center gap-2 text-sm">
              <Plus size={14} /> New Course
            </button>
          </div>
          {loadingCourses ? (
            <div className="flex flex-col gap-3">
              {[...Array(3)].map((_, i) => <div key={i} className="skeleton rounded-xl h-24" />)}
            </div>
          ) : courses.length === 0 ? (
            <div className="text-center py-16 rounded-xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <BookOpen size={32} className="mx-auto mb-3" style={{ color: "var(--text-muted)" }} />
              <p className="font-semibold text-white mb-2">No courses yet</p>
              <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>Create your first course to start earning</p>
              <button onClick={() => navigate("/creator/courses/new")} className="btn-primary px-6 py-2">Create Course</button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {courses.map((course: any) => (
                <div key={course.id} className="rounded-xl p-5 flex items-center gap-5" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                  <div className="w-16 h-16 rounded-lg flex items-center justify-center shrink-0" style={{ background: "var(--bg-elevated)" }}>
                    <BookOpen size={20} style={{ color: "var(--text-muted)" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-white" style={{ fontFamily: "Poppins" }}>{course.title}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${course.status === "published" ? "text-green-400" : "text-yellow-400"}`}
                        style={{ background: course.status === "published" ? "rgba(16,185,129,0.1)" : "rgba(245,158,11,0.1)" }}>
                        {course.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs" style={{ color: "var(--text-muted)" }}>
                      <span>{course.totalStudents ?? 0} students</span>
                      {course.averageRating > 0 && <span>⭐ {course.averageRating}</span>}
                      <span>${course.price}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link to={`/courses/${course.slug}`}>
                      <button className="btn-ghost text-xs px-3 py-2 flex items-center gap-1"><Eye size={12} /> View</button>
                    </Link>
                    <Link to={`/creator/courses/${course.id}/edit`}>
                      <button className="btn-primary text-xs px-3 py-2 flex items-center gap-1"><Edit size={12} /> Edit</button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "analytics" && (
        <div className="rounded-xl p-8 text-center" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          <BarChart size={40} className="mx-auto mb-4" style={{ color: "var(--text-muted)" }} />
          <p className="font-semibold text-white mb-2">Detailed Analytics</p>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Revenue charts, student growth, and engagement metrics coming soon.</p>
        </div>
      )}

      {activeTab === "coupons" && <CouponsTab />}
    </div>
  );
}

function CouponsTab() {
  const [code, setCode] = useState("");
  const [type, setType] = useState("percentage");
  const [value, setValue] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ["coupons"],
    queryFn: async () => {
      const res = await api.coupons.$get();
      return res.json();
    },
  });

  const createCoupon = useMutation({
    mutationFn: async () => {
      const res = await api.coupons.$post({ json: { code, type, value: parseFloat(value), maxUses: maxUses ? parseInt(maxUses) : null } });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["coupons"] });
      setCode("");
      setValue("");
      setMaxUses("");
    },
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-xl p-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        <h3 className="text-lg font-bold text-white mb-4" style={{ fontFamily: "Poppins" }}>Create Coupon</h3>
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm mb-1" style={{ color: "var(--text-secondary)" }}>Code</label>
            <input className="input uppercase" placeholder="SAVE20" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1" style={{ color: "var(--text-secondary)" }}>Type</label>
              <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed</option>
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1" style={{ color: "var(--text-secondary)" }}>Value {type === "percentage" ? "(%)" : "($)"}</label>
              <input className="input" type="number" placeholder={type === "percentage" ? "20" : "10"} value={value} onChange={(e) => setValue(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-sm mb-1" style={{ color: "var(--text-secondary)" }}>Max Uses (optional)</label>
            <input className="input" type="number" placeholder="100" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} />
          </div>
          <button className="btn-primary w-full" onClick={() => createCoupon.mutate()} disabled={createCoupon.isPending || !code || !value}>
            {createCoupon.isPending ? "Creating..." : "Create Coupon"}
          </button>
        </div>
      </div>

      <div className="rounded-xl p-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        <h3 className="text-lg font-bold text-white mb-4" style={{ fontFamily: "Poppins" }}>Active Coupons</h3>
        {(data?.coupons?.length ?? 0) === 0 ? (
          <p className="text-sm text-center py-8" style={{ color: "var(--text-muted)" }}>No coupons yet</p>
        ) : (
          <div className="flex flex-col gap-3">
            {data!.coupons.map((c: any) => (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-lg" style={{ background: "var(--bg-elevated)" }}>
                <div>
                  <span className="text-sm font-bold font-mono text-white">{c.code}</span>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                    {c.type === "percentage" ? `${c.value}% off` : `$${c.value} off`} · Used {c.usedCount}/{c.maxUses ?? "∞"}
                  </p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${c.isActive ? "text-green-400" : "text-red-400"}`}
                  style={{ background: c.isActive ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)" }}>
                  {c.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
