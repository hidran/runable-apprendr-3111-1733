import { Link } from "wouter";
import { Zap, Twitter, Linkedin, Youtube, Instagram } from "lucide-react";

export function Footer() {
  return (
    <footer style={{ background: "var(--bg-secondary)", borderTop: "1px solid var(--border)" }} className="mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--accent-violet)" }}>
                <Zap size={16} color="white" fill="white" />
              </div>
              <span className="font-bold text-xl text-white" style={{ fontFamily: "Poppins" }}>Aprendr</span>
            </Link>
            <p className="text-sm leading-relaxed mb-6" style={{ color: "var(--text-muted)" }}>
              The premium marketplace for solopreneurs to share their expertise through courses and coaching.
            </p>
            <div className="flex gap-3">
              {[Twitter, Linkedin, Youtube, Instagram].map((Icon, i) => (
                <button key={i} className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors hover:bg-white/10" style={{ background: "var(--bg-card)", color: "var(--text-muted)" }}>
                  <Icon size={16} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-white mb-4" style={{ fontFamily: "Poppins" }}>Learn</p>
            <div className="flex flex-col gap-2">
              {["All Courses", "Categories", "Free Courses", "Certifications", "Coaching"].map((item) => (
                <Link key={item} to="/courses"><span className="text-sm cursor-pointer hover:text-violet-400 transition-colors" style={{ color: "var(--text-muted)" }}>{item}</span></Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-white mb-4" style={{ fontFamily: "Poppins" }}>Teach</p>
            <div className="flex flex-col gap-2">
              {["Become a Creator", "Creator Dashboard", "Pricing", "Resources", "Support"].map((item) => (
                <span key={item} className="text-sm cursor-pointer hover:text-violet-400 transition-colors" style={{ color: "var(--text-muted)" }}>{item}</span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-white mb-4" style={{ fontFamily: "Poppins" }}>Company</p>
            <div className="flex flex-col gap-2">
              {["About", "Blog", "Community", "Careers", "Privacy", "Terms"].map((item) => (
                <span key={item} className="text-sm cursor-pointer hover:text-violet-400 transition-colors" style={{ color: "var(--text-muted)" }}>{item}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 flex flex-col md:flex-row items-center justify-between gap-4" style={{ borderTop: "1px solid var(--border)" }}>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>© 2025 Aprendr. All rights reserved.</p>
          <div className="flex items-center gap-1 text-xs" style={{ color: "var(--text-muted)" }}>
            <span>Built for solopreneurs who teach</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
