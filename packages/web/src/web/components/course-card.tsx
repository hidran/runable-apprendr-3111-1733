import { Link } from "wouter";
import { Star, Users, Clock, BookOpen } from "lucide-react";

interface CourseCardProps {
  id: number;
  title: string;
  slug: string;
  shortDescription?: string | null;
  thumbnail?: string | null;
  price: number;
  originalPrice?: number | null;
  level: string;
  totalStudents: number;
  averageRating: number;
  totalReviews: number;
  totalDuration?: number;
  totalLessons?: number;
  creatorName?: string | null;
  creatorImage?: string | null;
  categoryName?: string | null;
}

export function CourseCard(props: CourseCardProps) {
  const { title, slug, shortDescription, thumbnail, price, originalPrice, level, totalStudents, averageRating, totalReviews, totalDuration, totalLessons, creatorName, creatorImage } = props;

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const levelColor: Record<string, string> = {
    beginner: "#10B981",
    intermediate: "#F59E0B",
    advanced: "#EF4444",
  };

  return (
    <Link to={`/courses/${slug}`}>
      <div className="card cursor-pointer overflow-hidden h-full flex flex-col">
        {/* Thumbnail */}
        <div className="relative aspect-video bg-black overflow-hidden" style={{ background: "var(--bg-elevated)" }}>
          {thumbnail ? (
            <img src={thumbnail} alt={title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <BookOpen size={32} style={{ color: "var(--text-muted)" }} />
            </div>
          )}
          <div className="absolute top-2 left-2">
            <span className="text-xs px-2 py-1 rounded font-medium capitalize" style={{ background: levelColor[level] + "30", color: levelColor[level] }}>
              {level}
            </span>
          </div>
        </div>

        <div className="p-4 flex flex-col flex-1">
          <h3 className="font-semibold text-sm leading-snug mb-1 line-clamp-2" style={{ color: "var(--text-primary)", fontFamily: "Poppins" }}>{title}</h3>
          {shortDescription && (
            <p className="text-xs leading-relaxed mb-3 line-clamp-2" style={{ color: "var(--text-muted)" }}>{shortDescription}</p>
          )}

          {/* Creator */}
          {creatorName && (
            <div className="flex items-center gap-2 mb-3">
              <div className="w-5 h-5 rounded-full overflow-hidden flex items-center justify-center text-xs font-bold" style={{ background: "var(--accent-violet)" }}>
                {creatorImage ? <img src={creatorImage} alt={creatorName} className="w-full h-full object-cover" /> : creatorName[0]}
              </div>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>{creatorName}</span>
            </div>
          )}

          {/* Rating */}
          <div className="flex items-center gap-1 mb-2">
            <Star size={12} fill="#F59E0B" color="#F59E0B" />
            <span className="text-xs font-semibold" style={{ color: "#F59E0B" }}>{averageRating.toFixed(1)}</span>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>({totalReviews.toLocaleString()})</span>
            <span className="text-xs ml-1" style={{ color: "var(--text-muted)" }}>· {totalStudents.toLocaleString()} students</span>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-3 mb-3">
            {totalLessons ? (
              <div className="flex items-center gap-1">
                <BookOpen size={11} style={{ color: "var(--text-muted)" }} />
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>{totalLessons} lessons</span>
              </div>
            ) : null}
            {totalDuration ? (
              <div className="flex items-center gap-1">
                <Clock size={11} style={{ color: "var(--text-muted)" }} />
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>{formatDuration(totalDuration)}</span>
              </div>
            ) : null}
          </div>

          <div className="flex-1" />

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-base" style={{ color: price === 0 ? "var(--success)" : "var(--text-primary)", fontFamily: "Poppins" }}>
              {price === 0 ? "Free" : `$${price.toFixed(2)}`}
            </span>
            {originalPrice && originalPrice > price && (
              <span className="text-xs line-through" style={{ color: "var(--text-muted)" }}>${originalPrice.toFixed(2)}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
