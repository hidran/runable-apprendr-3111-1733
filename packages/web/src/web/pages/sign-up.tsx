import { useState } from "react";
import { Link, useLocation } from "wouter";
import { authClient } from "../lib/auth";
import { Zap, Eye, EyeOff, ArrowRight, BookOpen, Lightbulb } from "lucide-react";

export default function SignUpPage() {
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"student" | "creator">("student");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await authClient.signUp.email({ name, email, password });
      if (res.error) {
        setError(res.error.message || "Sign up failed");
      } else {
        navigate("/dashboard");
      }
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16" style={{ background: "var(--bg-primary)" }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "var(--accent-violet)" }}>
              <Zap size={20} color="white" fill="white" />
            </div>
            <span className="font-bold text-2xl text-white" style={{ fontFamily: "Poppins" }}>Aprendr</span>
          </Link>
          <h1 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: "Poppins" }}>Create your account</h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Join 12,000+ solopreneurs today</p>
        </div>

        <div className="rounded-xl p-8" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          {/* Role Selector */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {([
              { value: "student", label: "I want to learn", icon: BookOpen },
              { value: "creator", label: "I want to teach", icon: Lightbulb },
            ] as const).map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setRole(value)}
                className="p-4 rounded-lg text-center transition-all flex flex-col items-center gap-2"
                style={{
                  background: role === value ? "rgba(124,58,237,0.15)" : "var(--bg-elevated)",
                  border: `1px solid ${role === value ? "var(--accent-violet)" : "var(--border)"}`,
                  color: role === value ? "var(--accent-violet)" : "var(--text-secondary)",
                }}
              >
                <Icon size={20} />
                <span className="text-sm font-medium">{label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Full Name</label>
              <input type="text" className="input" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Email</label>
              <input type="email" className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--text-secondary)" }}>Password</label>
              <div className="relative">
                <input type={showPw ? "text" : "password"} className="input pr-10" placeholder="8+ characters" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg px-4 py-3 text-sm" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#EF4444" }}>
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full py-3 mt-1 flex items-center justify-center gap-2" disabled={loading}>
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <>Create Account <ArrowRight size={16} /></>}
            </button>

            <p className="text-xs text-center" style={{ color: "var(--text-muted)" }}>
              By signing up you agree to our{" "}
              <span className="cursor-pointer" style={{ color: "var(--accent-violet)" }}>Terms</span> and{" "}
              <span className="cursor-pointer" style={{ color: "var(--accent-violet)" }}>Privacy Policy</span>
            </p>
          </form>

          <div className="mt-6 pt-6 text-center" style={{ borderTop: "1px solid var(--border)" }}>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Already have an account?{" "}
              <Link to="/sign-in"><span className="font-medium cursor-pointer" style={{ color: "var(--accent-violet)" }}>Sign in</span></Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
