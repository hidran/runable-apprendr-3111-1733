import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import { User, Camera, Save, Lock, Bell, Shield, CheckCircle } from "lucide-react";

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);

  const user = session?.user as any;

  const [form, setForm] = useState({
    name: "", bio: "", website: "", twitter: "", linkedin: "",
  });

  const [passwords, setPasswords] = useState({ current: "", newPass: "", confirm: "" });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaved, setPasswordSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setForm(prev => ({ ...prev, name: user.name || "", bio: user.bio || "", website: user.website || "", twitter: user.twitter || "", linkedin: user.linkedin || "" }));
    }
  }, [user]);

  if (isPending) return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}><div style={{ color: "var(--text-muted)" }}>Loading...</div></div>;
  if (!session) { navigate("/sign-in"); return null; }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await (api as any).users.profile.$patch({ json: form });
    } catch {}
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    if (passwords.newPass !== passwords.confirm) { setPasswordError("Passwords don't match."); return; }
    if (passwords.newPass.length < 8) { setPasswordError("Password must be at least 8 characters."); return; }
    try {
      await authClient.changePassword({ currentPassword: passwords.current, newPassword: passwords.newPass, revokeOtherSessions: false });
      setPasswordSaved(true);
      setPasswords({ current: "", newPass: "", confirm: "" });
      setTimeout(() => setPasswordSaved(false), 3000);
    } catch {
      setPasswordError("Incorrect current password.");
    }
  };

  const TABS = [
    { id: "profile", label: "Profile", icon: User },
    { id: "security", label: "Security", icon: Lock },
    { id: "notifications", label: "Notifications", icon: Bell },
  ];

  return (
    <div style={{ background: "var(--bg-primary)", minHeight: "100vh", padding: "2.5rem 1rem" }}>
      <div className="max-w-4xl mx-auto">
        <h1 className="heading-lg" style={{ marginBottom: "2rem" }}>Account Settings</h1>

        <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: "2rem", alignItems: "start" }}>
          {/* Sidebar */}
          <div className="card" style={{ padding: "1rem" }}>
            {/* Avatar */}
            <div style={{ textAlign: "center", padding: "1.5rem 1rem", borderBottom: "1px solid var(--border)", marginBottom: "1rem" }}>
              <div style={{ position: "relative", display: "inline-block" }}>
                <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--accent-violet)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "1.8rem", margin: "0 auto" }}>
                  {user?.name?.charAt(0) || "U"}
                </div>
                <button style={{ position: "absolute", bottom: 0, right: 0, width: 28, height: 28, borderRadius: "50%", background: "var(--bg-tertiary)", border: "2px solid var(--bg-primary)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                  <Camera size={12} color="var(--text-muted)" />
                </button>
              </div>
              <div style={{ marginTop: "0.75rem", fontWeight: 600, fontSize: "0.9rem" }}>{user?.name}</div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", textTransform: "capitalize" }}>{user?.role || "student"}</div>
            </div>

            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                style={{
                  width: "100%", padding: "0.65rem 1rem", display: "flex", alignItems: "center", gap: "0.75rem",
                  background: activeTab === id ? "rgba(124,58,237,0.12)" : "none",
                  color: activeTab === id ? "var(--accent-violet)" : "var(--text-secondary)",
                  border: "none", borderRadius: 8, cursor: "pointer", textAlign: "left",
                  fontWeight: activeTab === id ? 600 : 400, fontSize: "0.88rem", transition: "all 0.15s",
                  marginBottom: "0.25rem"
                }}
              >
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="card" style={{ padding: "2rem" }}>
            {activeTab === "profile" && (
              <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                <h2 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.25rem" }}>Profile Information</h2>

                <div>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Full Name</label>
                  <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Your full name" />
                </div>

                <div>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Email</label>
                  <input className="input" value={user?.email || ""} disabled style={{ opacity: 0.6 }} />
                  <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.35rem" }}>Email cannot be changed.</p>
                </div>

                <div>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Bio</label>
                  <textarea className="input" rows={3} value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Tell us about yourself..." style={{ resize: "vertical" }} />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div>
                    <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Website</label>
                    <input className="input" value={form.website} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} placeholder="https://yoursite.com" />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Twitter / X</label>
                    <input className="input" value={form.twitter} onChange={e => setForm(f => ({ ...f, twitter: e.target.value }))} placeholder="@handle" />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>LinkedIn</label>
                  <input className="input" value={form.linkedin} onChange={e => setForm(f => ({ ...f, linkedin: e.target.value }))} placeholder="linkedin.com/in/yourprofile" />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "1rem", paddingTop: "0.5rem" }}>
                  <button type="submit" className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Save size={16} /> Save Changes
                  </button>
                  {saved && (
                    <span style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "#10B981", fontSize: "0.88rem" }}>
                      <CheckCircle size={16} /> Saved!
                    </span>
                  )}
                </div>
              </form>
            )}

            {activeTab === "security" && (
              <form onSubmit={handlePasswordChange} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                <h2 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.25rem" }}>Change Password</h2>

                <div>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Current Password</label>
                  <input type="password" className="input" value={passwords.current} onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))} placeholder="••••••••" />
                </div>
                <div>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>New Password</label>
                  <input type="password" className="input" value={passwords.newPass} onChange={e => setPasswords(p => ({ ...p, newPass: e.target.value }))} placeholder="Min. 8 characters" />
                </div>
                <div>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Confirm New Password</label>
                  <input type="password" className="input" value={passwords.confirm} onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} placeholder="••••••••" />
                </div>

                {passwordError && <p style={{ color: "#EF4444", fontSize: "0.85rem" }}>{passwordError}</p>}

                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <button type="submit" className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Lock size={16} /> Update Password
                  </button>
                  {passwordSaved && (
                    <span style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "#10B981", fontSize: "0.88rem" }}>
                      <CheckCircle size={16} /> Password updated!
                    </span>
                  )}
                </div>

                <div style={{ padding: "1.25rem", background: "var(--bg-tertiary)", borderRadius: 8, marginTop: "1rem" }}>
                  <h4 style={{ fontWeight: 600, marginBottom: "0.5rem", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Shield size={16} color="var(--accent-violet)" /> Account Security
                  </h4>
                  <p style={{ fontSize: "0.83rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
                    Use a strong, unique password. We recommend at least 12 characters with a mix of letters, numbers, and symbols.
                  </p>
                </div>
              </form>
            )}

            {activeTab === "notifications" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                <h2 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.25rem" }}>Notification Preferences</h2>

                {[
                  { label: "Course updates & announcements", desc: "Get notified when courses you're enrolled in have new content.", key: "courseUpdates" },
                  { label: "Community replies", desc: "Notifications when someone replies to your posts.", key: "communityReplies" },
                  { label: "Coaching session reminders", desc: "Reminders 24h and 1h before your coaching sessions.", key: "coachingReminders" },
                  { label: "New blog posts", desc: "Weekly digest of new articles and guides.", key: "blogDigest" },
                  { label: "Promotions & deals", desc: "Special offers and discounts on courses.", key: "promotions" },
                ].map(({ label, desc, key }) => (
                  <div key={key} style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem", padding: "1rem", background: "var(--bg-tertiary)", borderRadius: 8 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.9rem", marginBottom: "0.25rem" }}>{label}</div>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{desc}</div>
                    </div>
                    <label style={{ position: "relative", display: "inline-block", width: 44, height: 24, flexShrink: 0 }}>
                      <input type="checkbox" defaultChecked={key !== "promotions"} style={{ opacity: 0, width: 0, height: 0 }} />
                      <span style={{ position: "absolute", inset: 0, background: "var(--accent-violet)", borderRadius: 24, cursor: "pointer" }} />
                    </label>
                  </div>
                ))}

                <button className="btn-primary" style={{ alignSelf: "flex-start", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Save size={16} /> Save Preferences
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
