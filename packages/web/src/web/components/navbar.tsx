import { Link, useLocation } from "wouter";
import { authClient } from "../lib/auth";
import { useState } from "react";
import { BookOpen, Menu, X, Search, Bell, ChevronDown, User, LogOut, LayoutDashboard, Settings, Zap } from "lucide-react";

export function Navbar() {
  const { data: session } = authClient.useSession();
  const [, navigate] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const user = session?.user as any;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/courses?search=${encodeURIComponent(searchQuery)}`);
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    navigate("/");
  };

  return (
    <nav style={{ background: "var(--bg-secondary)", borderBottom: "1px solid var(--border)" }} className="sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--accent-violet)" }}>
              <Zap size={16} color="white" fill="white" />
            </div>
            <span className="font-bold text-xl" style={{ fontFamily: "Poppins, sans-serif", color: "white" }}>
              Aprendr
            </span>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses, creators..."
                className="input pl-9 h-9 text-sm"
              />
            </div>
          </form>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/courses" className="text-sm font-medium transition-colors hover:text-violet-400" style={{ color: "var(--text-secondary)", fontFamily: "Inter, sans-serif" }}>
              Courses
            </Link>
            <Link to="/coaching" className="text-sm font-medium transition-colors hover:text-violet-400" style={{ color: "var(--text-secondary)", fontFamily: "Inter, sans-serif" }}>
              Coaching
            </Link>
            <Link to="/community" className="text-sm font-medium transition-colors hover:text-violet-400" style={{ color: "var(--text-secondary)", fontFamily: "Inter, sans-serif" }}>
              Community
            </Link>
            <Link to="/blog" className="text-sm font-medium transition-colors hover:text-violet-400" style={{ color: "var(--text-secondary)", fontFamily: "Inter, sans-serif" }}>
              Blog
            </Link>
          </div>

          <div className="flex-1 md:flex-none" />

          {/* Auth */}
          {session ? (
            <div className="flex items-center gap-3">
              <button className="hidden md:flex w-8 h-8 items-center justify-center rounded-lg transition-colors hover:bg-white/5" style={{ color: "var(--text-secondary)" }}>
                <Bell size={18} />
              </button>
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1 rounded-lg transition-colors hover:bg-white/5"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center text-sm font-bold" style={{ background: "var(--accent-violet)" }}>
                    {user?.image ? <img src={user.image} alt={user.name} className="w-full h-full object-cover" /> : user?.name?.[0]?.toUpperCase()}
                  </div>
                  <ChevronDown size={14} style={{ color: "var(--text-secondary)" }} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-12 w-56 rounded-lg overflow-hidden shadow-xl z-50" style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)" }}>
                    <div className="p-3 border-b" style={{ borderColor: "var(--border)" }}>
                      <p className="text-sm font-semibold text-white">{user?.name}</p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{user?.email}</p>
                      <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full capitalize" style={{ background: "rgba(124,58,237,0.2)", color: "var(--accent-violet)" }}>{user?.role}</span>
                    </div>
                    <div className="p-1">
                      {user?.role === "creator" || user?.role === "admin" ? (
                        <Link to="/creator/dashboard" onClick={() => setUserMenuOpen(false)}>
                          <div className="flex items-center gap-3 px-3 py-2 rounded-md text-sm cursor-pointer transition-colors hover:bg-white/5" style={{ color: "var(--text-secondary)" }}>
                            <LayoutDashboard size={14} />
                            Creator Dashboard
                          </div>
                        </Link>
                      ) : null}
                      {user?.role === "admin" ? (
                        <Link to="/admin" onClick={() => setUserMenuOpen(false)}>
                          <div className="flex items-center gap-3 px-3 py-2 rounded-md text-sm cursor-pointer transition-colors hover:bg-white/5" style={{ color: "var(--text-secondary)" }}>
                            <Settings size={14} />
                            Admin Panel
                          </div>
                        </Link>
                      ) : null}
                      <Link to="/dashboard" onClick={() => setUserMenuOpen(false)}>
                        <div className="flex items-center gap-3 px-3 py-2 rounded-md text-sm cursor-pointer transition-colors hover:bg-white/5" style={{ color: "var(--text-secondary)" }}>
                          <BookOpen size={14} />
                          My Learning
                        </div>
                      </Link>
                      <Link to="/profile" onClick={() => setUserMenuOpen(false)}>
                        <div className="flex items-center gap-3 px-3 py-2 rounded-md text-sm cursor-pointer transition-colors hover:bg-white/5" style={{ color: "var(--text-secondary)" }}>
                          <User size={14} />
                          Profile
                        </div>
                      </Link>
                      <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm cursor-pointer transition-colors hover:bg-white/5" style={{ color: "var(--error)" }}>
                        <LogOut size={14} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/sign-in">
                <button className="btn-ghost text-sm px-4 py-2">Sign In</button>
              </Link>
              <Link to="/sign-up">
                <button className="btn-primary text-sm px-4 py-2">Get Started</button>
              </Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2" style={{ color: "var(--text-secondary)" }}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 flex flex-col gap-2">
            <form onSubmit={handleSearch} className="relative mb-2">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search..." className="input pl-9 h-9 text-sm" />
            </form>
            <Link to="/courses" onClick={() => setMenuOpen(false)}><div className="py-2 px-1 text-sm" style={{ color: "var(--text-secondary)" }}>Courses</div></Link>
            <Link to="/coaching" onClick={() => setMenuOpen(false)}><div className="py-2 px-1 text-sm" style={{ color: "var(--text-secondary)" }}>Coaching</div></Link>
            <Link to="/community" onClick={() => setMenuOpen(false)}><div className="py-2 px-1 text-sm" style={{ color: "var(--text-secondary)" }}>Community</div></Link>
            <Link to="/blog" onClick={() => setMenuOpen(false)}><div className="py-2 px-1 text-sm" style={{ color: "var(--text-secondary)" }}>Blog</div></Link>
          </div>
        )}
      </div>
    </nav>
  );
}
