import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import { CheckCircle, Circle, Play, ChevronDown, ChevronRight, ArrowLeft, BookOpen, Clock, Award } from "lucide-react";

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function calcProgress(sections: any[], completedIds: Set<number>) {
  const all = sections.flatMap((s) => s.lessons ?? []);
  const done = all.filter((l) => completedIds.has(l.id)).length;
  return all.length > 0 ? Math.round((done / all.length) * 100) : 0;
}

export default function CoursePlayerPage() {
  const [, params] = useRoute("/courses/:id/learn");
  const [, navigate] = useLocation();
  const courseId = params?.id ? parseInt(params.id) : 0;

  const { data: courseData, isLoading } = useQuery({
    queryKey: ["course-player", courseId],
    queryFn: async () => {
      const res = await (api as any).courses[":id"].$get({ param: { id: String(courseId) } });
      if (!res.ok) throw new Error("Not found");
      return res.json();
    },
    enabled: courseId > 0,
    retry: false,
  });

  const course = courseData?.course;
  const allLessons: any[] = course?.sections?.flatMap((s: any) => s.lessons ?? []) ?? [];

  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set([0]));
  const [completedIds, setCompletedIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (allLessons.length > 0 && !activeLesson) {
      setActiveLesson(allLessons[0]);
    }
    // Pre-mark completed lessons from API data
    const completed = new Set(allLessons.filter((l) => l.completed).map((l) => l.id));
    if (completed.size > 0) setCompletedIds(completed);
  }, [courseData]);

  const markComplete = async (lessonId: number) => {
    setCompletedIds((prev) => new Set([...prev, lessonId]));
    try {
      await (api as any).progress.$post({ json: { lessonId, courseId } });
    } catch {}
  };

  const toggleSection = (idx: number) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });
  };

  const progress = calcProgress(course?.sections ?? [], completedIds);

  const nextLesson = () => {
    const idx = allLessons.findIndex((l) => l.id === activeLesson?.id);
    if (idx >= 0 && idx < allLessons.length - 1) {
      if (activeLesson) markComplete(activeLesson.id);
      setActiveLesson(allLessons[idx + 1]);
    }
  };

  if (isLoading) {
    return (
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-primary)" }}>
        <div className="skeleton w-full h-full" style={{ maxWidth: "100vw" }} />
      </div>
    );
  }

  if (!course) {
    return (
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: "1rem", background: "var(--bg-primary)" }}>
        <h2 className="font-bold text-white">Course not found</h2>
        <button className="btn-primary" onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
      </div>
    );
  }

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: "var(--bg-primary)" }}>
      {/* Top bar */}
      <div style={{ background: "var(--bg-secondary)", borderBottom: "1px solid var(--border)", padding: "0 1.5rem", height: 56, display: "flex", alignItems: "center", gap: "1rem", flexShrink: 0 }}>
        <button onClick={() => navigate(`/courses/${courseId}`)} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.4rem 0.75rem" }}>
          <ArrowLeft size={16} /> Back to course
        </button>
        <span style={{ fontWeight: 600, fontSize: "0.95rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>{course.title}</span>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexShrink: 0 }}>
          <div style={{ width: 160, height: 6, background: "var(--bg-tertiary)", borderRadius: 99, overflow: "hidden" }}>
            <div style={{ width: `${progress}%`, height: "100%", background: "var(--accent-violet)", borderRadius: 99, transition: "width 0.3s" }} />
          </div>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{progress}% complete</span>
        </div>
      </div>

      {/* Main layout */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Video area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "auto" }}>
          <div style={{ background: "#000", aspectRatio: "16/9", maxHeight: 500, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {activeLesson?.videoUrl ? (
              <video src={activeLesson.videoUrl} controls style={{ width: "100%", height: "100%" }} />
            ) : (
              <div style={{ textAlign: "center", color: "rgba(255,255,255,0.5)" }}>
                {activeLesson?.type === "article" ? <BookOpen size={48} /> : activeLesson?.type === "quiz" ? <Award size={48} /> : <Play size={48} />}
                <p style={{ marginTop: "1rem", fontSize: "0.9rem" }}>
                  {activeLesson?.type === "video" ? "Video preview not available" : activeLesson?.type === "article" ? "Article lesson" : "Quiz"}
                </p>
              </div>
            )}
          </div>

          <div style={{ padding: "1.5rem 2rem", flex: 1 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1.5rem", gap: "1rem" }}>
              <div>
                <h1 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "0.5rem" }}>{activeLesson?.title || "Select a lesson"}</h1>
                <div style={{ display: "flex", gap: "1rem", color: "var(--text-muted)", fontSize: "0.85rem" }}>
                  {activeLesson?.duration > 0 && (
                    <span style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                      <Clock size={14} /> {formatDuration(activeLesson.duration)}
                    </span>
                  )}
                  {activeLesson?.type && <span style={{ textTransform: "capitalize" }}>{activeLesson.type}</span>}
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.75rem", flexShrink: 0 }}>
                {activeLesson && !completedIds.has(activeLesson.id) && (
                  <button className="btn-outline" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }} onClick={() => markComplete(activeLesson.id)}>
                    <CheckCircle size={16} /> Mark Complete
                  </button>
                )}
                {activeLesson && completedIds.has(activeLesson.id) && (
                  <span style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#10B981", fontSize: "0.9rem" }}>
                    <CheckCircle size={16} /> Completed
                  </span>
                )}
                <button className="btn-primary" onClick={nextLesson} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {activeLesson?.type === "article" && (
              <div style={{ background: "var(--bg-secondary)", borderRadius: 8, padding: "1.5rem", lineHeight: 1.8 }}>
                <p className="text-muted">This lesson contains a detailed article. Read through the material and mark it complete when done.</p>
              </div>
            )}

            {activeLesson?.type === "quiz" && (
              <div style={{ background: "var(--bg-secondary)", borderRadius: 8, padding: "1.5rem" }}>
                <h3 style={{ marginBottom: "1rem" }}>Quiz time!</h3>
                <p className="text-muted">Test your knowledge with questions about the material covered in this section.</p>
                <button className="btn-primary" style={{ marginTop: "1rem" }}>Start Quiz</button>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ width: 340, borderLeft: "1px solid var(--border)", background: "var(--bg-secondary)", overflow: "auto", flexShrink: 0 }}>
          <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
            <h3 style={{ fontWeight: 600 }}>Course Content</h3>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
              {allLessons.length} lessons
            </p>
          </div>

          {(course.sections ?? []).map((section: any, idx: number) => (
            <div key={section.id} style={{ borderBottom: "1px solid var(--border)" }}>
              <button
                onClick={() => toggleSection(idx)}
                style={{ width: "100%", padding: "0.9rem 1.25rem", display: "flex", alignItems: "center", gap: "0.75rem", background: "none", border: "none", cursor: "pointer", color: "var(--text-primary)", textAlign: "left" }}
              >
                {expandedSections.has(idx) ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{section.title}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{section.lessons?.length ?? 0} lessons</div>
                </div>
              </button>

              {expandedSections.has(idx) && (section.lessons ?? []).map((lesson: any) => {
                const done = completedIds.has(lesson.id);
                const active = activeLesson?.id === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    onClick={() => setActiveLesson(lesson)}
                    style={{
                      width: "100%", padding: "0.7rem 1.25rem 0.7rem 2.5rem",
                      display: "flex", alignItems: "center", gap: "0.75rem",
                      background: active ? "rgba(124,58,237,0.12)" : "none",
                      border: "none", cursor: "pointer", color: "var(--text-primary)",
                      textAlign: "left", borderLeft: active ? "2px solid var(--accent-violet)" : "2px solid transparent",
                      transition: "background 0.15s"
                    }}
                  >
                    {done ? <CheckCircle size={16} color="#10B981" /> : <Circle size={16} color="var(--text-muted)" />}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "0.85rem", fontWeight: active ? 600 : 400 }}>{lesson.title}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{lesson.type} · {formatDuration(lesson.duration)}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
