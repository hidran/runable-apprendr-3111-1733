import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import { ShieldCheck, Tag, CreditCard, Lock, ArrowLeft } from "lucide-react";

export default function CheckoutPage() {
  const { data: session } = authClient.useSession();
  const [, params] = useRoute("/checkout/:id");
  const [, navigate] = useLocation();
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  const courseId = params?.id ? parseInt(params.id) : 0;

  const { data: courseData, isLoading } = useQuery({
    queryKey: ["course-checkout", courseId],
    queryFn: async () => {
      const res = await (api as any).courses[":id"].$get({ param: { id: String(courseId) } });
      if (!res.ok) throw new Error("Not found");
      return res.json();
    },
    enabled: courseId > 0,
    retry: false,
  });

  const c = courseData?.course;
  const basePrice = c?.price ?? 0;
  const discountAmount = appliedCoupon ? Math.floor(basePrice * (appliedCoupon.discount / 100)) : 0;
  const finalPrice = basePrice - discountAmount;

  const applyCoupon = async () => {
    setCouponError("");
    try {
      const res = await (api as any).coupons.validate.$post({ json: { code: coupon, courseId } });
      if (res.ok) {
        const data = await res.json();
        setAppliedCoupon({ code: coupon, discount: data.discount });
      } else {
        setCouponError("Invalid or expired coupon.");
      }
    } catch {
      setCouponError("Invalid or expired coupon.");
    }
  };

  const handlePay = async () => {
    if (!session) { navigate("/sign-in"); return; }
    setProcessing(true);
    try {
      const res = await (api as any).enrollments.$post({ json: { courseId, couponCode: appliedCoupon?.code } });
      if (res.ok) {
        setSuccess(true);
      } else {
        setProcessing(false);
      }
    } catch {
      setProcessing(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
        <div className="card text-center" style={{ maxWidth: 480, width: "100%", padding: "3rem 2rem" }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(124,58,237,0.15)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem" }}>
            <ShieldCheck size={36} color="var(--accent-violet)" />
          </div>
          <h2 className="heading-lg" style={{ marginBottom: "0.75rem" }}>You're enrolled!</h2>
          <p className="text-muted" style={{ marginBottom: "2rem" }}>Access your course anytime from your dashboard.</p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
            <button className="btn-primary" onClick={() => navigate(`/courses/${courseId}/learn`)}>Start Learning</button>
            <button className="btn-outline" onClick={() => navigate("/dashboard")}>Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen" style={{ background: "var(--bg-primary)", padding: "2rem 1rem" }}>
        <div className="max-w-5xl mx-auto">
          <div className="skeleton h-8 w-20 rounded mb-8" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: "2rem" }}>
            <div className="flex flex-col gap-4">
              <div className="skeleton h-32 rounded-xl" />
              <div className="skeleton h-24 rounded-xl" />
            </div>
            <div className="skeleton h-72 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!c) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
        <div className="text-center">
          <h2 className="font-bold text-white mb-2">Course not found</h2>
          <button className="btn-primary" onClick={() => navigate("/courses")}>Browse Courses</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-primary)", padding: "2rem 1rem" }}>
      <div className="max-w-5xl mx-auto">
        <button onClick={() => navigate(-1 as any)} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
          <ArrowLeft size={16} /> Back
        </button>

        <h1 className="heading-lg" style={{ marginBottom: "2rem" }}>Checkout</h1>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: "2rem", alignItems: "start" }}>
          {/* Left */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {/* Course summary */}
            <div className="card" style={{ padding: "1.5rem", display: "flex", gap: "1.25rem" }}>
              <div style={{ width: 100, height: 68, background: "var(--bg-tertiary)", borderRadius: 8, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontSize: "1.75rem" }}>🎓</span>
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontWeight: 600, marginBottom: "0.35rem" }}>{c.title}</h3>
                <p className="text-muted" style={{ fontSize: "0.85rem" }}>by {c.creatorName || "Expert Instructor"}</p>
                {c.averageRating > 0 && (
                  <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    <span>⭐ {c.averageRating}</span>
                    {c.totalStudents > 0 && <span>{c.totalStudents.toLocaleString()} students</span>}
                  </div>
                )}
              </div>
              <div style={{ fontWeight: 700, fontSize: "1.2rem", color: "var(--accent-violet)", whiteSpace: "nowrap" }}>
                {basePrice === 0 ? "Free" : `$${basePrice}`}
              </div>
            </div>

            {/* Coupon */}
            <div className="card" style={{ padding: "1.5rem" }}>
              <h3 style={{ fontWeight: 600, marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Tag size={18} color="var(--accent-gold)" /> Coupon Code
              </h3>
              {appliedCoupon ? (
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "0.75rem 1rem", background: "rgba(16,185,129,0.1)", borderRadius: 8, border: "1px solid rgba(16,185,129,0.3)" }}>
                  <span style={{ color: "#10B981", fontWeight: 600 }}>✓ {appliedCoupon.code} — {appliedCoupon.discount}% off applied!</span>
                  <button className="btn-ghost" style={{ marginLeft: "auto", padding: "0.2rem 0.5rem", fontSize: "0.8rem" }} onClick={() => setAppliedCoupon(null)}>Remove</button>
                </div>
              ) : (
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <input
                    className="input"
                    placeholder="Enter coupon code"
                    value={coupon}
                    onChange={(e) => { setCoupon(e.target.value); setCouponError(""); }}
                    style={{ flex: 1 }}
                  />
                  <button className="btn-outline" onClick={applyCoupon} style={{ whiteSpace: "nowrap" }}>Apply</button>
                </div>
              )}
              {couponError && <p style={{ color: "#EF4444", fontSize: "0.85rem", marginTop: "0.5rem" }}>{couponError}</p>}
            </div>

            {/* Inclusions */}
            <div className="card" style={{ padding: "1.5rem" }}>
              <h3 style={{ fontWeight: 600, marginBottom: "1rem" }}>What's included</h3>
              {["Full lifetime access", "Certificate of completion", "Download resources", "Mobile & desktop access", "30-day money-back guarantee"].map((item) => (
                <div key={item} style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.4rem 0", fontSize: "0.9rem" }}>
                  <span style={{ color: "#10B981", fontWeight: 700 }}>✓</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: payment */}
          <div className="card" style={{ padding: "1.75rem", position: "sticky", top: "5rem" }}>
            <h3 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "1.5rem" }}>Order Summary</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="text-muted">Course price</span>
                <span>{basePrice === 0 ? "Free" : `$${basePrice}`}</span>
              </div>
              {appliedCoupon && (
                <div style={{ display: "flex", justifyContent: "space-between", color: "#10B981" }}>
                  <span>Discount ({appliedCoupon.discount}%)</span>
                  <span>-${discountAmount}</span>
                </div>
              )}
              <div style={{ height: 1, background: "var(--border)", margin: "0.25rem 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "1.2rem" }}>
                <span>Total</span>
                <span style={{ color: "var(--accent-violet)" }}>{finalPrice === 0 ? "Free" : `$${finalPrice}`}</span>
              </div>
            </div>

            <button
              className="btn-primary"
              style={{ width: "100%", padding: "0.9rem", fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}
              onClick={handlePay}
              disabled={processing}
            >
              {processing ? "Processing..." : (
                <><CreditCard size={18} /> {finalPrice === 0 ? "Enroll Free" : `Pay $${finalPrice}`}</>
              )}
            </button>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", marginTop: "1rem", color: "var(--text-muted)", fontSize: "0.8rem" }}>
              <Lock size={14} /> Secure 256-bit SSL encryption
            </div>
            <p style={{ textAlign: "center", fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "1rem" }}>
              30-day money-back guarantee. No questions asked.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
