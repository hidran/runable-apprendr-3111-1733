import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import { Users, BookOpen, DollarSign, TrendingUp, Shield, Search, AlertTriangle } from "lucide-react";

const ROLE_COLORS: Record<string, string> = {
  student: "rgba(14,165,233,0.15)",
  creator: "rgba(124,58,237,0.15)",
  admin: "rgba(239,68,68,0.15)",
};
const ROLE_TEXT: Record<string, string> = {
  student: "#0EA5E9", creator: "var(--accent-violet)", admin: "#EF4444"
};

export default function AdminPage() {
  const { data: session, isPending } = authClient.useSession();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("overview");
  const [search, setSearch] = useState("");
  const [localUsers, setLocalUsers] = useState<any[]>([]);

  const user = session?.user as any;

  if (!isPending && (!session || user?.role !== "admin")) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", flexDirection: "column", gap: "1rem" }}>
        <AlertTriangle size={40} color="#EF4444" />
        <h2 style={{ fontWeight: 700 }}>Access Denied</h2>
        <p className="text-muted">Admin access required.</p>
        <button className="btn-primary" onClick={() => navigate("/")}>Go Home</button>
      </div>
    );
  }

  const { data: usersData, isLoading: loadingUsers } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const res = await (api.users as any).admin.all.$get();
      return res.json();
    },
    enabled: !!session && user?.role === "admin",
  });

  const { data: coursesData, isLoading: loadingCourses } = useQuery({
    queryKey: ["admin-courses"],
    queryFn: async () => {
      const res = await api.courses.$get({} as any);
      return res.json();
    },
    enabled: !!session && user?.role === "admin",
  });

  useEffect(() => {
    if (usersData?.users) setLocalUsers(usersData.users);
  }, [usersData]);

  const allUsers = localUsers;
  const allCourses: any[] = coursesData?.courses ?? [];

  // Computed stats from real data
  const totalUsers = allUsers.length;
  const totalCourses = allCourses.length;
  const creatorCount = allUsers.filter((u: any) => u.role === "creator").length;
  const publishedCourses = allCourses.filter((c: any) => c.status === "published").length;

  const changeRole = async (userId: string, newRole: string) => {
    setLocalUsers((prev) => prev.map((u) => u.id === userId ? { ...u, role: newRole } : u));
    try {
      await (api.users as any).admin[":id"].role.$put({ param: { id: userId }, json: { role: newRole } });
    } catch {}
  };

  const filteredUsers = allUsers.filter((u: any) =>
    !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const TABS = ["overview", "users", "courses"];

  return (
    <div style={{ background: "var(--bg-primary)", minHeight: "100vh", padding: "2rem 1rem" }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "2rem" }}>
          <Shield size={24} color="var(--accent-violet)" />
          <h1 className="heading-lg" style={{ margin: 0 }}>Admin Panel</h1>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "0.25rem", marginBottom: "2rem", background: "var(--bg-secondary)", borderRadius: 8, padding: "0.25rem", width: "fit-content" }}>
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: "0.5rem 1.25rem", borderRadius: 6, border: "none", cursor: "pointer",
                background: activeTab === tab ? "var(--bg-tertiary)" : "transparent",
                color: activeTab === tab ? "var(--text-primary)" : "var(--text-muted)",
                fontWeight: activeTab === tab ? 600 : 400, fontSize: "0.88rem",
                textTransform: "capitalize", transition: "all 0.15s"
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === "overview" && (
          <>
            {loadingUsers || loadingCourses ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
                {[...Array(4)].map((_, i) => <div key={i} className="skeleton rounded-xl h-28" />)}
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
                {[
                  { label: "Total Users", value: totalUsers.toLocaleString(), icon: Users, color: "#7C3AED" },
                  { label: "Total Courses", value: totalCourses, icon: BookOpen, color: "#0EA5E9" },
                  { label: "Creators", value: creatorCount, icon: TrendingUp, color: "#F59E0B" },
                  { label: "Published Courses", value: publishedCourses, icon: DollarSign, color: "#10B981" },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="card" style={{ padding: "1.5rem" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                      <span style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</span>
                      <div style={{ width: 36, height: 36, borderRadius: 8, background: `${color}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Icon size={18} color={color} />
                      </div>
                    </div>
                    <div style={{ fontSize: "1.8rem", fontWeight: 800 }}>{value}</div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
              <div className="card" style={{ padding: "1.5rem" }}>
                <h3 style={{ fontWeight: 600, marginBottom: "1rem" }}>Platform Summary</h3>
                {[
                  { label: "Total Users", value: totalUsers },
                  { label: "Creators", value: creatorCount },
                  { label: "Students", value: allUsers.filter((u: any) => u.role === "student").length },
                  { label: "Published Courses", value: publishedCourses },
                  { label: "Draft Courses", value: allCourses.filter((c: any) => c.status === "draft").length },
                ].map(({ label, value }) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "0.65rem 0", borderBottom: "1px solid var(--border)" }}>
                    <span style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>{label}</span>
                    <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>{value}</span>
                  </div>
                ))}
              </div>

              <div className="card" style={{ padding: "1.5rem" }}>
                <h3 style={{ fontWeight: 600, marginBottom: "1rem" }}>Recent Users</h3>
                {loadingUsers ? (
                  <div className="flex flex-col gap-2">
                    {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-8 rounded" />)}
                  </div>
                ) : allUsers.slice(0, 5).map((u: any) => (
                  <div key={u.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.65rem 0", borderBottom: "1px solid var(--border)" }}>
                    <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{u.name}</span>
                    <span style={{ padding: "0.15rem 0.5rem", borderRadius: 99, background: ROLE_COLORS[u.role] || "var(--bg-tertiary)", color: ROLE_TEXT[u.role] || "var(--text-muted)", fontSize: "0.72rem", fontWeight: 600, textTransform: "capitalize" }}>{u.role}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Users */}
        {activeTab === "users" && (
          <>
            <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div style={{ position: "relative", flex: 1 }}>
                <Search size={16} style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                <input className="input" style={{ paddingLeft: "2.25rem" }} placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>

            {loadingUsers ? (
              <div className="flex flex-col gap-2">
                {[...Array(6)].map((_, i) => <div key={i} className="skeleton rounded-xl h-16" />)}
              </div>
            ) : (
              <div className="card" style={{ overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--border)" }}>
                      {["Name", "Email", "Role", "Joined", "Actions"].map((h) => (
                        <th key={h} style={{ padding: "0.85rem 1.25rem", textAlign: "left", fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u: any) => (
                      <tr key={u.id} style={{ borderBottom: "1px solid var(--border)" }}>
                        <td style={{ padding: "1rem 1.25rem", fontWeight: 600, fontSize: "0.88rem" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--bg-tertiary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.85rem" }}>
                              {u.name?.charAt(0) ?? "?"}
                            </div>
                            {u.name}
                          </div>
                        </td>
                        <td style={{ padding: "1rem 1.25rem", fontSize: "0.85rem", color: "var(--text-muted)" }}>{u.email}</td>
                        <td style={{ padding: "1rem 1.25rem" }}>
                          <span style={{ padding: "0.2rem 0.6rem", borderRadius: 99, background: ROLE_COLORS[u.role] || "var(--bg-tertiary)", color: ROLE_TEXT[u.role] || "var(--text-muted)", fontSize: "0.75rem", fontWeight: 600, textTransform: "capitalize" }}>
                            {u.role}
                          </span>
                        </td>
                        <td style={{ padding: "1rem 1.25rem", fontSize: "0.82rem", color: "var(--text-muted)" }}>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}</td>
                        <td style={{ padding: "1rem 1.25rem" }}>
                          <select
                            value={u.role}
                            onChange={(e) => changeRole(u.id, e.target.value)}
                            style={{ background: "var(--bg-tertiary)", border: "1px solid var(--border)", borderRadius: 6, padding: "0.3rem 0.5rem", fontSize: "0.8rem", color: "var(--text-primary)", cursor: "pointer" }}
                          >
                            <option value="student">Student</option>
                            <option value="creator">Creator</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* Courses */}
        {activeTab === "courses" && (
          loadingCourses ? (
            <div className="flex flex-col gap-2">
              {[...Array(4)].map((_, i) => <div key={i} className="skeleton rounded-xl h-16" />)}
            </div>
          ) : allCourses.length === 0 ? (
            <div className="text-center py-16" style={{ color: "var(--text-muted)" }}>No courses found.</div>
          ) : (
            <div className="card" style={{ overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border)" }}>
                    {["Course", "Creator", "Status", "Students", "Price", "Created"].map((h) => (
                      <th key={h} style={{ padding: "0.85rem 1.25rem", textAlign: "left", fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {allCourses.map((c: any) => (
                    <tr key={c.id} style={{ borderBottom: "1px solid var(--border)" }}>
                      <td style={{ padding: "1rem 1.25rem", fontWeight: 600, fontSize: "0.88rem" }}>{c.title}</td>
                      <td style={{ padding: "1rem 1.25rem", fontSize: "0.85rem", color: "var(--text-muted)" }}>{c.creatorName ?? "—"}</td>
                      <td style={{ padding: "1rem 1.25rem" }}>
                        <span style={{
                          padding: "0.2rem 0.6rem", borderRadius: 99, fontSize: "0.75rem", fontWeight: 600, textTransform: "capitalize",
                          background: c.status === "published" ? "rgba(16,185,129,0.15)" : "rgba(245,158,11,0.15)",
                          color: c.status === "published" ? "#10B981" : "#F59E0B"
                        }}>
                          {c.status ?? "draft"}
                        </span>
                      </td>
                      <td style={{ padding: "1rem 1.25rem", fontSize: "0.85rem" }}>{(c.totalStudents ?? 0).toLocaleString()}</td>
                      <td style={{ padding: "1rem 1.25rem", fontSize: "0.85rem", color: "#10B981", fontWeight: 600 }}>${c.price ?? 0}</td>
                      <td style={{ padding: "1rem 1.25rem", fontSize: "0.82rem", color: "var(--text-muted)" }}>{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
    </div>
  );
}
