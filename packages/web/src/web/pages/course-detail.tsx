import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import { Star, Users, Clock, BookOpen, CheckCircle, Play, Lock, Globe, Award, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

export default function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const { data: session } = authClient.useSession();
  const [expandedSections, setExpandedSections] = useState<number[]>([0]);
  const [couponCode, setCouponCode] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["course", slug],
    queryFn: async () => {
      const res = await (api.courses as any)[":slug"].$get({ param: { slug } });
      if (!res.ok) throw new Error("Not found");
      return res.json();
    },
    retry: false,
  });

  const course = data?.course;

  const toggleSection = (idx: number) => {
    setExpandedSections((prev) => prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]);
  };

  const requirements = (() => { try { return JSON.parse(course?.requirements || "[]"); } catch { return course?.requirements ?? []; } })();
  const outcomes = (() => { try { return JSON.parse(course?.outcomes || "[]"); } catch { return course?.outcomes ?? []; } })();

  const formatDuration = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const lessonsBySection = (sectionId: number) => course?.lessons?.filter((l: any) => l.sectionId === sectionId) ?? [];

  if (isLoading) {
    return (
      <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="skeleton h-8 w-3/4 rounded mb-4" />
          <div className="skeleton h-4 w-1/2 rounded mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="skeleton aspect-video rounded-xl mb-8" />
              <div className="flex flex-col gap-3">
                {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-4 rounded" />)}
              </div>
            </div>
            <div className="skeleton h-96 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !course) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
        <div className="text-center">
          <h2 className="text-xl font-bold text-white mb-2">Course not found</h2>
          <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>This course doesn't exist or has been removed.</p>
          <button className="btn-primary" onClick={() => navigate("/courses")}>Browse Courses</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "var(--bg-primary)" }} className="min-h-screen">
      {/* Course Header */}
      <div style={{ background: "var(--bg-secondary)", borderBottom: "1px solid var(--border)" }} className="px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2">
              {course.categoryName && (
                <span className="text-xs px-3 py-1 rounded-full mb-4 inline-block" style={{ background: "rgba(124,58,237,0.2)", color: "var(--accent-violet)" }}>
                  {course.categoryName}
                </span>
              )}
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 leading-tight" style={{ fontFamily: "Poppins" }}>{course.title}</h1>
              <p className="text-base mb-6 leading-relaxed" style={{ color: "var(--text-secondary)" }}>{course.shortDescription || course.description?.slice(0, 200)}</p>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-4 mb-6 text-sm" style={{ color: "var(--text-muted)" }}>
                {course.averageRating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star size={14} fill="#F59E0B" color="#F59E0B" />
                    <span style={{ color: "#F59E0B" }} className="font-semibold">{course.averageRating?.toFixed(1)}</span>
                    <span>({course.totalReviews?.toLocaleString()} reviews)</span>
                  </div>
                )}
                {course.totalStudents > 0 && <div className="flex items-center gap-1"><Users size={14} />{course.totalStudents?.toLocaleString()} students</div>}
                {course.totalDuration > 0 && <div className="flex items-center gap-1"><Clock size={14} />{formatDuration(course.totalDuration)}</div>}
                {course.totalLessons > 0 && <div className="flex items-center gap-1"><BookOpen size={14} />{course.totalLessons} lessons</div>}
                {course.language && <div className="flex items-center gap-1"><Globe size={14} />{course.language}</div>}
              </div>

              {/* Creator */}
              {course.creatorName && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold" style={{ background: "var(--accent-violet)" }}>
                    {course.creatorName[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{course.creatorName}</p>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>{course.creatorHeadline}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Buy Card */}
            <div className="rounded-xl overflow-hidden" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <div className="aspect-video bg-black flex items-center justify-center relative" style={{ background: "var(--bg-elevated)" }}>
                <button className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "rgba(124,58,237,0.9)" }}>
                  <Play size={24} color="white" fill="white" />
                </button>
                <div className="absolute bottom-3 right-3 text-xs px-2 py-1 rounded" style={{ background: "rgba(0,0,0,0.7)", color: "white" }}>Preview</div>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl font-bold text-white" style={{ fontFamily: "Poppins" }}>
                    {course.price === 0 ? "Free" : `$${course.price}`}
                  </span>
                  {course.originalPrice && course.originalPrice > course.price && (
                    <>
                      <span className="text-lg line-through" style={{ color: "var(--text-muted)" }}>${course.originalPrice}</span>
                      <span className="text-sm px-2 py-1 rounded" style={{ background: "rgba(239,68,68,0.2)", color: "#EF4444" }}>
                        {Math.round((1 - course.price / course.originalPrice) * 100)}% OFF
                      </span>
                    </>
                  )}
                </div>

                <button
                  className="btn-primary w-full py-3 text-base mb-3"
                  onClick={() => session ? navigate(`/checkout/${course.id}`) : navigate("/sign-in")}
                >
                  {course.price === 0 ? "Enroll for Free" : "Buy Now"}
                </button>
                <button className="btn-ghost w-full py-3 text-sm mb-4">Add to Wishlist</button>

                {/* Coupon */}
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    className="input text-sm h-9 uppercase"
                    placeholder="Coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  />
                  <button className="btn-ghost text-xs px-3 h-9 shrink-0">Apply</button>
                </div>

                <div className="flex flex-col gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
                  <div className="flex items-center gap-2"><CheckCircle size={14} style={{ color: "var(--success)" }} />Lifetime access</div>
                  <div className="flex items-center gap-2"><CheckCircle size={14} style={{ color: "var(--success)" }} />Mobile & desktop</div>
                  {course.certificate && <div className="flex items-center gap-2"><Award size={14} style={{ color: "#F59E0B" }} />Certificate of completion</div>}
                  <div className="flex items-center gap-2"><CheckCircle size={14} style={{ color: "var(--success)" }} />30-day money back</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Course Content */}
      <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 flex flex-col gap-10">
          {/* What you'll learn */}
          {outcomes.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: "Poppins" }}>What you'll learn</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {outcomes.map((o: string, i: number) => (
                  <div key={i} className="flex items-start gap-3 text-sm" style={{ color: "var(--text-secondary)" }}>
                    <CheckCircle size={14} className="mt-0.5 shrink-0" style={{ color: "var(--success)" }} />
                    {o}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Requirements */}
          {requirements.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: "Poppins" }}>Requirements</h2>
              <ul className="flex flex-col gap-2">
                {requirements.map((r: string, i: number) => (
                  <li key={i} className="flex items-start gap-3 text-sm" style={{ color: "var(--text-secondary)" }}>
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "var(--accent-violet)" }} />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Curriculum */}
          {(course.sections?.length ?? 0) > 0 && (
            <div>
              <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: "Poppins" }}>Course Curriculum</h2>
              {course.totalLessons > 0 && (
                <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>{course.totalLessons} lessons · {formatDuration(course.totalDuration)} total</p>
              )}
              <div className="flex flex-col gap-2">
                {course.sections.map((section: any, idx: number) => {
                  const sectionLessons = lessonsBySection(section.id);
                  const isExpanded = expandedSections.includes(idx);
                  return (
                    <div key={section.id} className="rounded-lg overflow-hidden" style={{ border: "1px solid var(--border)" }}>
                      <button
                        onClick={() => toggleSection(idx)}
                        className="w-full flex items-center justify-between px-4 py-3 text-left transition-colors hover:bg-white/5"
                        style={{ background: "var(--bg-card)" }}
                      >
                        <div className="flex items-center gap-3">
                          {isExpanded ? <ChevronUp size={16} style={{ color: "var(--text-muted)" }} /> : <ChevronDown size={16} style={{ color: "var(--text-muted)" }} />}
                          <span className="text-sm font-semibold text-white">{section.title}</span>
                        </div>
                        <span className="text-xs" style={{ color: "var(--text-muted)" }}>{sectionLessons.length} lessons</span>
                      </button>
                      {isExpanded && sectionLessons.length > 0 && (
                        <div style={{ background: "var(--bg-secondary)", borderTop: "1px solid var(--border)" }}>
                          {sectionLessons.map((lesson: any) => (
                            <div key={lesson.id} className="flex items-center gap-3 px-4 py-3 text-sm" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
                              {lesson.isFree ? (
                                <Play size={14} style={{ color: "var(--accent-violet)" }} />
                              ) : (
                                <Lock size={14} style={{ color: "var(--text-muted)" }} />
                              )}
                              <span style={{ color: lesson.isFree ? "var(--text-secondary)" : "var(--text-muted)" }}>{lesson.title}</span>
                              {lesson.isFree && <span className="text-xs px-2 py-0.5 rounded-full ml-auto" style={{ background: "rgba(124,58,237,0.2)", color: "var(--accent-violet)" }}>Preview</span>}
                              {lesson.duration > 0 && <span className="text-xs ml-auto" style={{ color: "var(--text-muted)" }}>{formatDuration(lesson.duration)}</span>}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Description */}
          {course.description && (
            <div>
              <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: "Poppins" }}>About this course</h2>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{course.description}</p>
            </div>
          )}

          {/* Creator */}
          {course.creatorName && (
            <div>
              <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: "Poppins" }}>Your Instructor</h2>
              <div className="flex items-start gap-4 p-6 rounded-xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
                <div className="w-16 h-16 rounded-full shrink-0 flex items-center justify-center text-xl font-bold" style={{ background: "var(--accent-violet)" }}>
                  {course.creatorName[0]}
                </div>
                <div>
                  <p className="font-bold text-white mb-1" style={{ fontFamily: "Poppins" }}>{course.creatorName}</p>
                  <p className="text-sm mb-3" style={{ color: "var(--accent-violet)" }}>{course.creatorHeadline}</p>
                  {course.creatorBio && <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{course.creatorBio}</p>}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="hidden lg:block" />
      </div>
    </div>
  );
}
