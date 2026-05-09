import { Redirect } from "wouter";
import { authClient } from "../lib/auth";

export function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: string }) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) return <Redirect to="/sign-in" />;
  if (role && (session.user as any).role !== role && (session.user as any).role !== "admin") {
    return <Redirect to="/" />;
  }

  return <>{children}</>;
}
