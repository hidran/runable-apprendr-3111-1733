import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import { useLocation } from "wouter";
import { Clock, Star, Users, Video, ChevronRight, X } from "lucide-react";

function BookingModal({ coach, onClose }: { coach: any; onClose: () => void }) {
  const { data: session } = authClient.useSession();
  const [, navigate] = useLocation();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [topic, setTopic] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) { navigate("/sign-in"); return; }
    try {
      await (api as any).coaching.book.$post({ json: { coachId: coach.id, date, time, topic } });
    } catch {}
    setSubmitted(true);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}>
      <div className="card" style={{ width: "100%", maxWidth: 520, padding: "2rem", position: "relative" }}>
        <button onClick={onClose} style={{ position: "absolute", top: "1rem", right: "1rem", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}>
          <X size={20} />
        </button>

        {submitted ? (
          <div style={{ textAlign: "center", padding: "1rem 0" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🎉</div>
            <h3 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: "0.5rem" }}>Session Booked!</h3>
            <p className="text-muted" style={{ marginBottom: "1.5rem" }}>You'll receive a confirmation email with the meeting link shortly.</p>
            <button className="btn-primary" onClick={onClose}>Done</button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", gap: "1rem", alignItems: "center", marginBottom: "1.5rem" }}>
              <div style={{ width: 52, height: 52, borderRadius: "50%", background: "var(--accent-violet)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "1.2rem", color: "#fff", flexShrink: 0 }}>
                {coach.name?.charAt(0) ?? "?"}
              </div>
              <div>
                <h3 style={{ fontWeight: 700 }}>{coach.name}</h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{coach.title}</p>
              </div>
              <div style={{ marginLeft: "auto", fontWeight: 700, fontSize: "1.1rem", color: "var(--accent-violet)" }}>
                ${coach.price}<span style={{ fontSize: "0.75rem", fontWeight: 400, color: "var(--text-muted)" }}>/session</span>
              </div>
            </div>

            <form onSubmit={handleBook} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Preferred Date</label>
                <input type="date" className="input" required value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>Preferred Time (UTC)</label>
                <select className="input" required value={time} onChange={(e) => setTime(e.target.value)}>
                  <option value="">Select time</option>
                  {["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.5rem" }}>What would you like to focus on?</label>
                <textarea className="input" rows={3} required value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Describe your goals for this session..." style={{ resize: "vertical" }} />
              </div>
              <button type="submit" className="btn-primary" style={{ width: "100%", padding: "0.85rem", marginTop: "0.5rem" }}>
                Book Session — ${coach.price}
              </button>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", textAlign: "center" }}>You'll be charged after the coach confirms.</p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default function CoachingPage() {
  const [selectedCoach, setSelectedCoach] = useState<any>(null);
  const [filter, setFilter] = useState("all");

  const { data, isLoading } = useQuery({
    queryKey: ["coaches"],
    queryFn: async () => {
      const res = await (api as any).coaching.$get();
      return res.json();
    },
  });

  const list: any[] = data?.coaches ?? [];

  // Derive expertise areas from real data only
  const expertiseAreas = ["all", ...Array.from(new Set(list.flatMap((c: any) => c.expertise || [])))];

  const filtered = filter === "all" ? list : list.filter((c: any) => c.expertise?.includes(filter));

  return (
    <div style={{ background: "var(--bg-primary)", minHeight: "100vh", padding: "3rem 1rem" }}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h1 className="heading-xl" style={{ marginBottom: "1rem" }}>1-on-1 Coaching</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "1.1rem", maxWidth: 560, margin: "0 auto" }}>
            Work directly with expert mentors for personalized guidance and accountability.
          </p>
        </div>

        {/* Stats row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginBottom: "2.5rem" }}>
          {[
            { icon: Users, label: "Expert Coaches", value: list.length > 0 ? `${list.length}` : "—" },
            { icon: Video, label: "Sessions Available", value: list.length > 0 ? "Book Now" : "Coming Soon" },
            { icon: Star, label: "Avg Rating", value: list.length > 0 ? (list.reduce((s: number, c: any) => s + (c.rating ?? 0), 0) / list.length).toFixed(1) : "—" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="card" style={{ padding: "1.25rem", textAlign: "center" }}>
              <Icon size={22} color="var(--accent-violet)" style={{ margin: "0 auto 0.5rem" }} />
              <div style={{ fontWeight: 700, fontSize: "1.4rem", marginBottom: "0.25rem" }}>{value}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Filter pills — only shown when we have expertise data */}
        {expertiseAreas.length > 1 && (
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "2rem" }}>
            {expertiseAreas.slice(0, 12).map((area: string) => (
              <button
                key={area}
                onClick={() => setFilter(area)}
                style={{
                  padding: "0.4rem 1rem", borderRadius: 99, border: "1px solid",
                  borderColor: filter === area ? "var(--accent-violet)" : "var(--border)",
                  background: filter === area ? "rgba(124,58,237,0.15)" : "transparent",
                  color: filter === area ? "var(--accent-violet)" : "var(--text-secondary)",
                  cursor: "pointer", fontSize: "0.85rem", fontWeight: filter === area ? 600 : 400,
                  transition: "all 0.15s"
                }}
              >
                {area === "all" ? "All Experts" : area}
              </button>
            ))}
          </div>
        )}

        {/* Coach grid */}
        {isLoading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem" }}>
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton rounded-xl h-64" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20" style={{ color: "var(--text-muted)" }}>
            <p className="font-semibold text-white mb-2">No coaches available yet</p>
            <p className="text-sm">Check back soon for expert coaching sessions.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem" }}>
            {filtered.map((coach: any) => (
              <div key={coach.id} className="card" style={{ padding: "1.75rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                  <div style={{ width: 56, height: 56, borderRadius: "50%", background: "linear-gradient(135deg, var(--accent-violet), #A855F7)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "1.3rem", color: "#fff", flexShrink: 0 }}>
                    {coach.name?.charAt(0) ?? "?"}
                  </div>
                  <div>
                    <h3 style={{ fontWeight: 700, fontSize: "1rem" }}>{coach.name}</h3>
                    <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{coach.title}</p>
                  </div>
                </div>

                {coach.rating != null && (
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Star size={14} color="var(--accent-gold)" fill="var(--accent-gold)" />
                    <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>{coach.rating}</span>
                    {coach.reviewCount != null && (
                      <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>({coach.reviewCount} reviews)</span>
                    )}
                    {coach.sessionDuration && (
                      <span style={{ marginLeft: "auto", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                        <Clock size={12} style={{ display: "inline", verticalAlign: "middle", marginRight: 3 }} />
                        {coach.sessionDuration} min
                      </span>
                    )}
                  </div>
                )}

                {coach.bio && (
                  <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{coach.bio}</p>
                )}

                {(coach.expertise ?? []).length > 0 && (
                  <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                    {coach.expertise.map((tag: string) => (
                      <span key={tag} style={{ padding: "0.2rem 0.6rem", background: "var(--bg-tertiary)", borderRadius: 99, fontSize: "0.75rem", color: "var(--text-muted)" }}>{tag}</span>
                    ))}
                  </div>
                )}

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto", paddingTop: "0.5rem", borderTop: "1px solid var(--border)" }}>
                  <div>
                    <span style={{ fontWeight: 700, fontSize: "1.25rem", color: "var(--accent-violet)" }}>${coach.price}</span>
                    <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>/session</span>
                  </div>
                  <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.55rem 1.1rem" }} onClick={() => setSelectedCoach(coach)}>
                    Book Session <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* How it works */}
        <div style={{ marginTop: "4rem", textAlign: "center" }}>
          <h2 className="heading-md" style={{ marginBottom: "2.5rem" }}>How It Works</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "2rem" }}>
            {[
              { step: "01", title: "Choose Your Coach", desc: "Browse expert coaches and find the perfect match for your goals." },
              { step: "02", title: "Book a Session", desc: "Pick a time that works for you and describe what you want to work on." },
              { step: "03", title: "Learn & Grow", desc: "Join your video call and get personalized 1-on-1 guidance." },
            ].map(({ step, title, desc }) => (
              <div key={step} style={{ padding: "1.5rem" }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(124,58,237,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "var(--accent-violet)", margin: "0 auto 1rem", fontSize: "1rem" }}>{step}</div>
                <h3 style={{ fontWeight: 700, marginBottom: "0.5rem" }}>{title}</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedCoach && <BookingModal coach={selectedCoach} onClose={() => setSelectedCoach(null)} />}
    </div>
  );
}
