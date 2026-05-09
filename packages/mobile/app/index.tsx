import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Image, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import { theme } from "../lib/theme";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const MOCK_CATEGORIES = [
  { id: 1, name: "Business", icon: "💼", color: "#7C3AED" },
  { id: 2, name: "Technology", icon: "💻", color: "#0EA5E9" },
  { id: 3, name: "Design", icon: "🎨", color: "#EC4899" },
  { id: 4, name: "Marketing", icon: "📣", color: "#F59E0B" },
];

const MOCK_FEATURED = [
  { id: 1, title: "Master Business Strategy", instructor: "Sarah Chen", price: 79, rating: 4.8, studentsCount: 1247, icon: "💼" },
  { id: 2, title: "React Advanced Patterns", instructor: "Marcus R.", price: 99, rating: 4.9, studentsCount: 834, icon: "⚛️" },
  { id: 3, title: "Design Systems Pro", instructor: "Emma S.", price: 89, rating: 4.7, studentsCount: 612, icon: "🎨" },
];

export default function HomeScreen() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user as any;

  const { data: categories } = useQuery({
    queryKey: ["home-categories"],
    queryFn: async () => {
      try {
        const res = await (api as any).categories.$get();
        if (res.ok) return (await res.json()).categories;
      } catch {}
      return MOCK_CATEGORIES;
    },
  });

  const { data: featured } = useQuery({
    queryKey: ["home-featured"],
    queryFn: async () => {
      try {
        const res = await (api as any).courses.$get({ query: { featured: "true", limit: "6" } });
        if (res.ok) return (await res.json()).courses;
      } catch {}
      return MOCK_FEATURED;
    },
  });

  const cats = categories || MOCK_CATEGORIES;
  const courses = featured || MOCK_FEATURED;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {user ? `Hey, ${user.name?.split(" ")[0]} 👋` : "Welcome to"}
            </Text>
            <Text style={styles.brand}>Aprendr</Text>
          </View>
          <TouchableOpacity onPress={() => router.push(session ? "/profile" : "/sign-in")} style={styles.avatarBtn}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.name?.charAt(0) || "A"}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Learn from{"\n"}the best experts</Text>
          <Text style={styles.heroSub}>Courses, coaching & community in one place.</Text>
          <View style={styles.heroButtons}>
            <TouchableOpacity style={styles.btnPrimary} onPress={() => router.push("/courses")}>
              <Text style={styles.btnPrimaryText}>Browse Courses</Text>
            </TouchableOpacity>
            {!session && (
              <TouchableOpacity style={styles.btnOutline} onPress={() => router.push("/sign-up")}>
                <Text style={styles.btnOutlineText}>Sign Up Free</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[["12K+", "Students"], ["340+", "Creators"], ["4.9", "Rating"]].map(([val, label]) => (
            <View key={label} style={styles.statItem}>
              <Text style={styles.statValue}>{val}</Text>
              <Text style={styles.statLabel}>{label}</Text>
            </View>
          ))}
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <TouchableOpacity onPress={() => router.push("/courses")}>
              <Text style={styles.seeAll}>See all →</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
            {cats.map((cat: any) => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryChip, { borderColor: cat.color + "40" }]}
                onPress={() => router.push(`/courses?category=${cat.slug || cat.name.toLowerCase()}`)}
              >
                <Text style={styles.categoryIcon}>{cat.icon}</Text>
                <Text style={[styles.categoryName, { color: cat.color }]}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Featured Courses */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Courses</Text>
            <TouchableOpacity onPress={() => router.push("/courses")}>
              <Text style={styles.seeAll}>See all →</Text>
            </TouchableOpacity>
          </View>

          {courses.map((course: any) => (
            <TouchableOpacity
              key={course.id}
              style={styles.courseCard}
              onPress={() => router.push(`/courses/${course.id}`)}
            >
              <View style={[styles.courseThumb, { backgroundColor: "#7C3AED20" }]}>
                <Text style={{ fontSize: 32 }}>{course.icon || "🎓"}</Text>
              </View>
              <View style={styles.courseInfo}>
                <Text style={styles.courseTitle} numberOfLines={2}>{course.title}</Text>
                <Text style={styles.courseInstructor}>{course.instructor}</Text>
                <View style={styles.courseMeta}>
                  <Text style={styles.courseRating}>⭐ {course.rating}</Text>
                  <Text style={styles.courseMid}>{(course.studentsCount || 0).toLocaleString()} students</Text>
                </View>
                <Text style={styles.coursePrice}>${course.price}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Nav shortcuts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Explore More</Text>
          <View style={styles.shortcutGrid}>
            {[
              { label: "Coaching", icon: "🎯", path: "/coaching" },
              { label: "Community", icon: "💬", path: "/community" },
              { label: "Blog", icon: "📝", path: "/blog" },
              { label: "Dashboard", icon: "📊", path: "/dashboard" },
            ].map(({ label, icon, path }) => (
              <TouchableOpacity key={label} style={styles.shortcutCard} onPress={() => router.push(path as any)}>
                <Text style={styles.shortcutIcon}>{icon}</Text>
                <Text style={styles.shortcutLabel}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.bgPrimary },
  scroll: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: theme.spacing.md, paddingTop: theme.spacing.sm },
  greeting: { color: theme.colors.textMuted, fontSize: theme.fontSize.sm },
  brand: { color: theme.colors.textPrimary, fontSize: theme.fontSize.xl, fontWeight: "800" },
  avatarBtn: {},
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.colors.accentViolet, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontWeight: "700", fontSize: theme.fontSize.md },
  hero: { padding: theme.spacing.md, paddingTop: theme.spacing.lg, paddingBottom: theme.spacing.xl },
  heroTitle: { color: theme.colors.textPrimary, fontSize: 30, fontWeight: "800", lineHeight: 38, marginBottom: theme.spacing.sm },
  heroSub: { color: theme.colors.textSecondary, fontSize: theme.fontSize.base, lineHeight: 22, marginBottom: theme.spacing.lg },
  heroButtons: { flexDirection: "row", gap: theme.spacing.sm },
  btnPrimary: { backgroundColor: theme.colors.accentViolet, paddingVertical: 12, paddingHorizontal: 20, borderRadius: theme.radius.full },
  btnPrimaryText: { color: "#fff", fontWeight: "700", fontSize: theme.fontSize.sm },
  btnOutline: { borderWidth: 1, borderColor: theme.colors.border, paddingVertical: 12, paddingHorizontal: 20, borderRadius: theme.radius.full },
  btnOutlineText: { color: theme.colors.textSecondary, fontWeight: "600", fontSize: theme.fontSize.sm },
  statsRow: { flexDirection: "row", justifyContent: "space-around", backgroundColor: theme.colors.bgSecondary, padding: theme.spacing.md, marginHorizontal: theme.spacing.md, borderRadius: theme.radius.lg, marginBottom: theme.spacing.lg, borderWidth: 1, borderColor: theme.colors.border },
  statItem: { alignItems: "center" },
  statValue: { color: theme.colors.accentViolet, fontWeight: "800", fontSize: theme.fontSize.lg },
  statLabel: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs, marginTop: 2 },
  section: { padding: theme.spacing.md, paddingBottom: theme.spacing.sm },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: theme.spacing.md },
  sectionTitle: { color: theme.colors.textPrimary, fontSize: theme.fontSize.md, fontWeight: "700" },
  seeAll: { color: theme.colors.accentViolet, fontSize: theme.fontSize.sm, fontWeight: "600" },
  categoryScroll: { gap: theme.spacing.sm, paddingRight: theme.spacing.md },
  categoryChip: { flexDirection: "row", alignItems: "center", gap: theme.spacing.xs, paddingVertical: 8, paddingHorizontal: 14, backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.full, borderWidth: 1 },
  categoryIcon: { fontSize: 16 },
  categoryName: { fontWeight: "600", fontSize: theme.fontSize.sm },
  courseCard: { flexDirection: "row", gap: theme.spacing.md, backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.lg, padding: theme.spacing.md, marginBottom: theme.spacing.sm, borderWidth: 1, borderColor: theme.colors.border },
  courseThumb: { width: 80, height: 60, borderRadius: theme.radius.md, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  courseInfo: { flex: 1 },
  courseTitle: { color: theme.colors.textPrimary, fontWeight: "700", fontSize: theme.fontSize.sm, lineHeight: 18, marginBottom: 4 },
  courseInstructor: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs, marginBottom: 6 },
  courseMeta: { flexDirection: "row", gap: theme.spacing.sm, marginBottom: 4 },
  courseRating: { color: theme.colors.textSecondary, fontSize: theme.fontSize.xs },
  courseMid: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs },
  coursePrice: { color: theme.colors.accentViolet, fontWeight: "800", fontSize: theme.fontSize.base },
  shortcutGrid: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm },
  shortcutCard: { width: (width - theme.spacing.md * 2 - theme.spacing.sm) / 2, backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.lg, padding: theme.spacing.md, alignItems: "center", borderWidth: 1, borderColor: theme.colors.border },
  shortcutIcon: { fontSize: 28, marginBottom: theme.spacing.xs },
  shortcutLabel: { color: theme.colors.textSecondary, fontWeight: "600", fontSize: theme.fontSize.sm },
});
