import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import { Plus, Trash2, ChevronDown, ChevronRight, Save, ArrowLeft, GripVertical, Video, FileText, HelpCircle, Eye, Globe } from "lucide-react";

const LESSON_ICONS: Record<string, any> = {
  video: Video, article: FileText, quiz: HelpCircle
};

let nextId = 1000;
const genId = () => ++nextId;

export default function CourseBuilderPage() {
  const [, params] = useRoute("/creator/courses/:id/build");
  const [, navigate] = useLocation();
  const courseId = params?.id ? parseInt(params.id) : 0;

  const { data: courseData, isLoading } = useQuery({
    queryKey: ["course-builder", courseId],
    queryFn: async () => {
      const res = await (api as any).courses[":id"].$get({ param: { id: String(courseId) } });
      if (!res.ok) throw new Error("Not found");
      return res.json();
    },
    enabled: courseId > 0,
    retry: false,
  });

  const [course, setCourse] = useState<any>(null);
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set([0]));
  const [editingLesson, setEditingLesson] = useState<any>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (courseData?.course && !course) {
      setCourse(courseData.course);
    }
  }, [courseData]);

  const c = course ?? courseData?.course;

  if (isLoading) {
    return (
      <div style={{ background: "var(--bg-primary)", minHeight: "100vh", padding: "2rem" }}>
        <div className="skeleton h-12 rounded mb-4" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: "1rem" }}>
          <div className="skeleton h-96 rounded-xl" />
          <div className="skeleton h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!c) {
    return (
      <div style={{ background: "var(--bg-primary)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: "1rem" }}>
        <h2 className="font-bold text-white">Course not found</h2>
        <button className="btn-primary" onClick={() => navigate("/creator")}>Back to Dashboard</button>
      </div>
    );
  }

  const updateCourseField = (field: string, value: any) => {
    setCourse((prev: any) => ({ ...(prev ?? c), [field]: value }));
  };

  const addSection = () => {
    const newSection = { id: genId(), title: "New Section", order: c.sections?.length ?? 0, lessons: [] };
    setCourse((prev: any) => ({ ...(prev ?? c), sections: [...((prev ?? c).sections ?? []), newSection] }));
    setExpandedSections((prev) => new Set([...prev, (c.sections?.length ?? 0)]));
  };

  const updateSection = (sectionId: number, field: string, value: any) => {
    setCourse((prev: any) => ({
      ...(prev ?? c),
      sections: (prev ?? c).sections.map((s: any) => s.id === sectionId ? { ...s, [field]: value } : s)
    }));
  };

  const deleteSection = (sectionId: number) => {
    setCourse((prev: any) => ({
      ...(prev ?? c),
      sections: (prev ?? c).sections.filter((s: any) => s.id !== sectionId)
    }));
  };

  const addLesson = (sectionId: number) => {
    const newLesson = { id: genId(), title: "New Lesson", type: "video", duration: 0, order: 0 };
    setCourse((prev: any) => ({
      ...(prev ?? c),
      sections: (prev ?? c).sections.map((s: any) =>
        s.id === sectionId ? { ...s, lessons: [...(s.lessons ?? []), { ...newLesson, order: (s.lessons ?? []).length }] } : s
      )
    }));
    setEditingLesson({ ...newLesson, sectionId });
  };

  const updateLesson = (sectionId: number, lessonId: number, updates: any) => {
    setCourse((prev: any) => ({
      ...(prev ?? c),
      sections: (prev ?? c).sections.map((s: any) =>
        s.id === sectionId ? { ...s, lessons: s.lessons.map((l: any) => l.id === lessonId ? { ...l, ...updates } : l) } : s
      )
    }));
  };

  const deleteLesson = (sectionId: number, lessonId: number) => {
    setCourse((prev: any) => ({
      ...(prev ?? c),
      sections: (prev ?? c).sections.map((s: any) =>
        s.id === sectionId ? { ...s, lessons: s.lessons.filter((l: any) => l.id !== lessonId) } : s
      )
    }));
    if (editingLesson?.id === lessonId) setEditingLesson(null);
  };

  const handleSave = async () => {
    try {
      await (api as any).courses[":id"].$patch({ param: { id: String(courseId) }, json: c });
    } catch {}
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handlePublish = async () => {
    updateCourseField("status", "published");
    await handleSave();
  };

  const totalLessons = c.sections?.reduce((a: number, s: any) => a + (s.lessons?.length ?? 0), 0) ?? 0;
  const totalDuration = c.sections?.reduce((a: number, s: any) => a + (s.lessons?.reduce((b: number, l: any) => b + (l.duration ?? 0), 0) ?? 0), 0) ?? 0;

  return (
    <div style={{ background: "var(--bg-primary)", minHeight: "100vh" }}>
      {/* Top bar */}
      <div style={{ background: "var(--bg-secondary)", borderBottom: "1px solid var(--border)", padding: "0 1.5rem", height: 56, display: "flex", alignItems: "center", gap: "1rem", position: "sticky", top: 0, zIndex: 50 }}>
        <button onClick={() => navigate("/creator")} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <ArrowLeft size={16} /> Dashboard
        </button>
        <span style={{ fontWeight: 600, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.title}</span>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button className="btn-outline" style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.4rem 0.9rem", fontSize: "0.85rem" }} onClick={() => navigate(`/courses/${courseId}`)}>
            <Eye size={14} /> Preview
          </button>
          <button className="btn-outline" style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.4rem 0.9rem", fontSize: "0.85rem" }} onClick={handleSave}>
            <Save size={14} /> {saved ? "Saved!" : "Save"}
          </button>
          <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.4rem 0.9rem", fontSize: "0.85rem" }} onClick={handlePublish}>
            <Globe size={14} /> {c.status === "published" ? "Published" : "Publish"}
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 0, minHeight: "calc(100vh - 56px)" }}>
        {/* Left: curriculum */}
        <div style={{ padding: "2rem", borderRight: "1px solid var(--border)", overflow: "auto" }}>
          {/* Course info */}
          <div className="card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
            <h3 style={{ fontWeight: 600, marginBottom: "1rem" }}>Course Details</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label style={{ fontSize: "0.83rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Title</label>
                <input className="input" value={c.title ?? ""} onChange={(e) => updateCourseField("title", e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: "0.83rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Description</label>
                <textarea className="input" rows={3} value={c.description ?? ""} onChange={(e) => updateCourseField("description", e.target.value)} style={{ resize: "vertical" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ fontSize: "0.83rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Price ($)</label>
                  <input type="number" className="input" value={c.price ?? 0} min="0" onChange={(e) => updateCourseField("price", parseFloat(e.target.value) || 0)} />
                </div>
                <div>
                  <label style={{ fontSize: "0.83rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Status</label>
                  <select className="input" value={c.status ?? "draft"} onChange={(e) => updateCourseField("status", e.target.value)}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Sections */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
            <h3 style={{ fontWeight: 600 }}>Curriculum</h3>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              {c.sections?.length ?? 0} sections · {totalLessons} lessons · {Math.round(totalDuration / 60)} min
            </div>
          </div>

          {(c.sections ?? []).map((section: any, idx: number) => (
            <div key={section.id} className="card" style={{ marginBottom: "0.75rem", overflow: "hidden" }}>
              <div
                style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.85rem 1rem", cursor: "pointer" }}
                onClick={() => setExpandedSections((prev) => { const next = new Set(prev); next.has(idx) ? next.delete(idx) : next.add(idx); return next; })}
              >
                <GripVertical size={14} color="var(--text-muted)" />
                {expandedSections.has(idx) ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <input
                  className="input"
                  value={section.title ?? ""}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => updateSection(section.id, "title", e.target.value)}
                  style={{ flex: 1, background: "transparent", border: "none", padding: "0.15rem 0", fontWeight: 600, fontSize: "0.9rem", cursor: "text", outline: "none" }}
                />
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", whiteSpace: "nowrap" }}>{section.lessons?.length ?? 0} lessons</span>
                <button className="btn-ghost" style={{ padding: "0.2rem 0.4rem", color: "#EF4444" }} onClick={(e) => { e.stopPropagation(); deleteSection(section.id); }}>
                  <Trash2 size={14} />
                </button>
              </div>

              {expandedSections.has(idx) && (
                <div style={{ borderTop: "1px solid var(--border)" }}>
                  {(section.lessons ?? []).map((lesson: any) => {
                    const LessonIcon = LESSON_ICONS[lesson.type] || Video;
                    const isEditing = editingLesson?.id === lesson.id;
                    return (
                      <div
                        key={lesson.id}
                        style={{ padding: "0.65rem 1rem 0.65rem 2.5rem", display: "flex", alignItems: "center", gap: "0.75rem", borderBottom: "1px solid var(--border)", background: isEditing ? "rgba(124,58,237,0.05)" : undefined, cursor: "pointer" }}
                        onClick={() => setEditingLesson(isEditing ? null : { ...lesson, sectionId: section.id })}
                      >
                        <GripVertical size={12} color="var(--text-muted)" />
                        <LessonIcon size={15} color="var(--text-muted)" />
                        <span style={{ flex: 1, fontSize: "0.85rem" }}>{lesson.title}</span>
                        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "capitalize" }}>{lesson.type}</span>
                        <button className="btn-ghost" style={{ padding: "0.15rem 0.35rem", color: "#EF4444", opacity: 0.7 }} onClick={(e) => { e.stopPropagation(); deleteLesson(section.id, lesson.id); }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    );
                  })}
                  <button className="btn-ghost" style={{ width: "100%", padding: "0.65rem 1rem 0.65rem 2.5rem", textAlign: "left", display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", color: "var(--accent-violet)" }} onClick={() => addLesson(section.id)}>
                    <Plus size={14} /> Add Lesson
                  </button>
                </div>
              )}
            </div>
          ))}

          <button className="btn-outline" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", padding: "0.75rem" }} onClick={addSection}>
            <Plus size={16} /> Add Section
          </button>
        </div>

        {/* Right: lesson editor */}
        <div style={{ padding: "2rem", background: "var(--bg-secondary)", overflow: "auto" }}>
          {editingLesson ? (
            <>
              <h3 style={{ fontWeight: 600, marginBottom: "1.5rem" }}>Edit Lesson</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
                <div>
                  <label style={{ fontSize: "0.83rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Lesson Title</label>
                  <input className="input" value={editingLesson.title ?? ""} onChange={(e) => {
                    setEditingLesson((prev: any) => ({ ...prev, title: e.target.value }));
                    updateLesson(editingLesson.sectionId, editingLesson.id, { title: e.target.value });
                  }} />
                </div>
                <div>
                  <label style={{ fontSize: "0.83rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Lesson Type</label>
                  <select className="input" value={editingLesson.type ?? "video"} onChange={(e) => {
                    setEditingLesson((prev: any) => ({ ...prev, type: e.target.value }));
                    updateLesson(editingLesson.sectionId, editingLesson.id, { type: e.target.value });
                  }}>
                    <option value="video">Video</option>
                    <option value="article">Article</option>
                    <option value="quiz">Quiz</option>
                  </select>
                </div>

                {editingLesson.type === "video" && (
                  <div>
                    <label style={{ fontSize: "0.83rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Video URL</label>
                    <input className="input" placeholder="https://..." value={editingLesson.videoUrl ?? ""} onChange={(e) => {
                      setEditingLesson((prev: any) => ({ ...prev, videoUrl: e.target.value }));
                      updateLesson(editingLesson.sectionId, editingLesson.id, { videoUrl: e.target.value });
                    }} />
                    <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.35rem" }}>YouTube, Vimeo, or direct MP4 URL</p>
                  </div>
                )}

                <div>
                  <label style={{ fontSize: "0.83rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Duration (seconds)</label>
                  <input type="number" className="input" min="0" value={editingLesson.duration ?? 0} onChange={(e) => {
                    const val = parseInt(e.target.value) || 0;
                    setEditingLesson((prev: any) => ({ ...prev, duration: val }));
                    updateLesson(editingLesson.sectionId, editingLesson.id, { duration: val });
                  }} />
                </div>

                {editingLesson.type === "article" && (
                  <div>
                    <label style={{ fontSize: "0.83rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Article Content</label>
                    <textarea className="input" rows={8} placeholder="Write your article content here..." value={editingLesson.content ?? ""} onChange={(e) => {
                      setEditingLesson((prev: any) => ({ ...prev, content: e.target.value }));
                      updateLesson(editingLesson.sectionId, editingLesson.id, { content: e.target.value });
                    }} style={{ resize: "vertical" }} />
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--text-muted)", textAlign: "center", padding: "3rem 1rem" }}>
              <FileText size={40} style={{ marginBottom: "1rem", opacity: 0.4 }} />
              <p style={{ fontWeight: 600, marginBottom: "0.5rem" }}>Select a lesson to edit</p>
              <p style={{ fontSize: "0.85rem" }}>Click any lesson in the curriculum to edit its details.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
