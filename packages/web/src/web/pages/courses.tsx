import { useQuery } from "@tanstack/react-query";
import { useSearch } from "wouter";
import { useState } from "react";
import { api } from "../lib/api";
import { CourseCard } from "../components/course-card";
import { Search, Filter, ChevronDown } from "lucide-react";

const LEVELS = ["All Levels", "Beginner", "Intermediate", "Advanced"];
const SORT_OPTIONS = ["Most Popular", "Highest Rated", "Newest", "Price: Low to High", "Price: High to Low"];

export default function CoursesPage() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const initialSearch = params.get("search") || "";

  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedLevel, setSelectedLevel] = useState("All Levels");
  const [sortBy, setSortBy] = useState("Most Popular");
  const [showFilters, setShowFilters] = useState(false);
  const [priceFilter, setPriceFilter] = useState("all");

  const { data: catData } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.categories.$get();
      return res.json();
    },
  });

  const { data, isLoading } = useQuery({
    queryKey: ["courses", search, selectedLevel],
    queryFn: async () => {
      const res = await api.courses.$get({
        query: {
          search: search || undefined,
          level: selectedLevel !== "All Levels" ? selectedLevel.toLowerCase() : undefined,
        },
      } as any);
      return res.json();
    },
  });

  const categories = catData?.categories ?? [];
  const rawCourses: any[] = data?.courses ?? [];

  let filtered = rawCourses.filter((c: any) => {
    if (selectedCategory !== "all" && String(c.categoryId) !== selectedCategory && c.categoryName !== selectedCategory) return false;
    if (selectedLevel !== "All Levels" && c.level !== selectedLevel.toLowerCase()) return false;
    if (priceFilter === "free" && c.price !== 0) return false;
    if (priceFilter === "paid" && c.price === 0) return false;
    if (search && !c.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  // Client-side sort
  if (sortBy === "Highest Rated") filtered = [...filtered].sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0));
  else if (sortBy === "Price: Low to High") filtered = [...filtered].sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
  else if (sortBy === "Price: High to Low") filtered = [...filtered].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  else if (sortBy === "Most Popular") filtered = [...filtered].sort((a, b) => (b.totalStudents ?? 0) - (a.totalStudents ?? 0));

  return (
    <div style={{ background: "var(--bg-primary)" }} className="min-h-screen">
      {/* Header */}
      <div style={{ background: "var(--bg-secondary)", borderBottom: "1px solid var(--border)" }} className="px-4 py-10">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: "Poppins" }}>All Courses</h1>
          <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>{filtered.length} course{filtered.length !== 1 ? "s" : ""} available</p>
          <div className="relative max-w-xl">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
            <input
              type="text"
              className="input pl-9 h-11"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Category pills from API */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          <button
            onClick={() => setSelectedCategory("all")}
            className="shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all"
            style={{
              background: selectedCategory === "all" ? "var(--accent-violet)" : "var(--bg-card)",
              color: selectedCategory === "all" ? "white" : "var(--text-secondary)",
              border: `1px solid ${selectedCategory === "all" ? "var(--accent-violet)" : "var(--border)"}`,
            }}
          >
            All
          </button>
          {categories.map((cat: any) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(String(cat.id))}
              className="shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all"
              style={{
                background: selectedCategory === String(cat.id) ? "var(--accent-violet)" : "var(--bg-card)",
                color: selectedCategory === String(cat.id) ? "white" : "var(--text-secondary)",
                border: `1px solid ${selectedCategory === String(cat.id) ? "var(--accent-violet)" : "var(--border)"}`,
              }}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Filters row */}
        <div className="flex items-center gap-3 mb-8 flex-wrap">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
          >
            <Filter size={14} /> Filters <ChevronDown size={14} />
          </button>

          {[
            { label: "All Prices", value: "all" },
            { label: "Free", value: "free" },
            { label: "Paid", value: "paid" },
          ].map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setPriceFilter(value)}
              className="px-4 py-2 rounded-lg text-sm transition-all"
              style={{
                background: priceFilter === value ? "rgba(124,58,237,0.15)" : "var(--bg-card)",
                color: priceFilter === value ? "var(--accent-violet)" : "var(--text-secondary)",
                border: `1px solid ${priceFilter === value ? "var(--accent-violet)" : "var(--border)"}`,
              }}
            >
              {label}
            </button>
          ))}

          <div className="flex-1" />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input w-auto px-3 py-2 text-sm h-9"
          >
            {SORT_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>

        {showFilters && (
          <div className="rounded-xl p-6 mb-6 flex gap-8 flex-wrap" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <div>
              <p className="text-sm font-semibold text-white mb-3">Level</p>
              <div className="flex flex-col gap-2">
                {LEVELS.map((level) => (
                  <label key={level} className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-secondary)" }}>
                    <input
                      type="radio"
                      name="level"
                      checked={selectedLevel === level}
                      onChange={() => setSelectedLevel(level)}
                      className="accent-violet-500"
                    />
                    {level}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Course Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="skeleton aspect-video" />
                <div className="p-4 flex flex-col gap-3">
                  <div className="skeleton h-4 rounded w-3/4" />
                  <div className="skeleton h-3 rounded w-1/2" />
                  <div className="skeleton h-3 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-lg font-semibold text-white mb-2">No courses found</p>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((course: any) => (
              <CourseCard key={course.id} {...course} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
