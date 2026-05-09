import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import { theme } from "../lib/theme";
import { SafeAreaView } from "react-native-safe-area-context";

const MOCK_ENROLLMENTS = [
  { id: 1, courseId: 1, title: "Master Business Strategy", instructor: "Sarah Chen", progress: 65, icon: "💼" },
  { id: 2, courseId: 2, title: "React Advanced Patterns", instructor: "Marcus R.", progress: 30, icon: "⚛️" },
  { id: 3, courseId: 3, title: "Design Systems Pro", instructor: "Emma S.", progress: 90, icon: "🎨" },
];

export default function DashboardScreen() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user as any;

  const { data: enrollments, isLoading } = useQuery({
    queryKey: ["mobile-dashboard"],
    queryFn: async () => {
      try {
        const res = await (api as any).dashboard.$get();
        if (res.ok) return (await res.json()).enrollments;
      } catch {}
      return MOCK_ENROLLMENTS;
    },
    enabled: !!session,
  });

  if (!session && !isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.authGate}>
          <Text style={styles.authTitle}>Sign in to view your dashboard</Text>
          <TouchableOpacity style={styles.btnPrimary} onPress={() => router.push("/sign-in")}>
            <Text style={styles.btnPrimaryText}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnOutline} onPress={() => router.push("/sign-up")}>
            <Text style={styles.btnOutlineText}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const list = enrollments || MOCK_ENROLLMENTS;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>My Learning</Text>
            <Text style={styles.name}>{user?.name || "Student"}</Text>
          </View>
          <TouchableOpacity onPress={() => router.push("/profile")} style={styles.avatarBtn}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.name?.charAt(0) || "U"}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{list.length}</Text>
            <Text style={styles.statLabel}>Courses</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{list.filter((e: any) => e.progress >= 100).length}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{Math.round(list.reduce((a: number, e: any) => a + (e.progress || 0), 0) / Math.max(list.length, 1))}%</Text>
            <Text style={styles.statLabel}>Avg Progress</Text>
          </View>
        </View>

        {/* Continue learning */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Continue Learning</Text>

          {isLoading ? (
            <ActivityIndicator color={theme.colors.accentViolet} style={{ marginTop: 20 }} />
          ) : list.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No courses enrolled yet.</Text>
              <TouchableOpacity style={[styles.btnPrimary, { marginTop: 12 }]} onPress={() => router.push("/courses")}>
                <Text style={styles.btnPrimaryText}>Browse Courses</Text>
              </TouchableOpacity>
            </View>
          ) : list.map((enrollment: any) => (
            <TouchableOpacity
              key={enrollment.id}
              style={styles.courseCard}
              onPress={() => router.push(`/courses/${enrollment.courseId}` as any)}
            >
              <View style={[styles.thumb, { backgroundColor: theme.colors.accentViolet + "20" }]}>
                <Text style={{ fontSize: 26 }}>{enrollment.icon || "🎓"}</Text>
              </View>
              <View style={styles.courseInfo}>
                <Text style={styles.courseTitle} numberOfLines={2}>{enrollment.title}</Text>
                <Text style={styles.courseInstructor}>{enrollment.instructor}</Text>
                {/* Progress bar */}
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${enrollment.progress}%` as any }]} />
                </View>
                <Text style={styles.progressText}>{enrollment.progress}% complete</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actions}>
            {[
              { label: "Browse Courses", icon: "📚", path: "/courses" },
              { label: "Coaching", icon: "🎯", path: "/coaching" },
              { label: "Community", icon: "💬", path: "/community" },
              { label: "Profile", icon: "👤", path: "/profile" },
            ].map(({ label, icon, path }) => (
              <TouchableOpacity key={label} style={styles.actionBtn} onPress={() => router.push(path as any)}>
                <Text style={styles.actionIcon}>{icon}</Text>
                <Text style={styles.actionLabel}>{label}</Text>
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
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: theme.spacing.md },
  greeting: { color: theme.colors.textMuted, fontSize: theme.fontSize.sm },
  name: { color: theme.colors.textPrimary, fontSize: theme.fontSize.lg, fontWeight: "800" },
  avatarBtn: {},
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.colors.accentViolet, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontWeight: "700", fontSize: theme.fontSize.md },
  statsRow: { flexDirection: "row", gap: theme.spacing.sm, padding: theme.spacing.md },
  statCard: { flex: 1, backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.lg, padding: theme.spacing.md, alignItems: "center", borderWidth: 1, borderColor: theme.colors.border },
  statValue: { color: theme.colors.accentViolet, fontSize: theme.fontSize.xl, fontWeight: "800" },
  statLabel: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs, marginTop: 2 },
  section: { padding: theme.spacing.md, paddingBottom: theme.spacing.sm },
  sectionTitle: { color: theme.colors.textPrimary, fontSize: theme.fontSize.md, fontWeight: "700", marginBottom: theme.spacing.md },
  courseCard: { flexDirection: "row", gap: theme.spacing.md, backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.lg, padding: theme.spacing.md, marginBottom: theme.spacing.sm, borderWidth: 1, borderColor: theme.colors.border },
  thumb: { width: 64, height: 50, borderRadius: theme.radius.md, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  courseInfo: { flex: 1 },
  courseTitle: { color: theme.colors.textPrimary, fontWeight: "700", fontSize: theme.fontSize.sm, lineHeight: 18, marginBottom: 3 },
  courseInstructor: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs, marginBottom: 8 },
  progressBar: { height: 4, backgroundColor: theme.colors.bgTertiary, borderRadius: 99, marginBottom: 4, overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: theme.colors.accentViolet, borderRadius: 99 },
  progressText: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs },
  empty: { padding: 24, alignItems: "center" },
  emptyText: { color: theme.colors.textMuted, fontSize: theme.fontSize.base },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm },
  actionBtn: { flex: 1, minWidth: "45%", backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.lg, padding: theme.spacing.md, alignItems: "center", borderWidth: 1, borderColor: theme.colors.border },
  actionIcon: { fontSize: 24, marginBottom: theme.spacing.xs },
  actionLabel: { color: theme.colors.textSecondary, fontWeight: "600", fontSize: theme.fontSize.sm },
  authGate: { flex: 1, alignItems: "center", justifyContent: "center", padding: theme.spacing.xl, gap: theme.spacing.md },
  authTitle: { color: theme.colors.textPrimary, fontSize: theme.fontSize.lg, fontWeight: "700", textAlign: "center", marginBottom: theme.spacing.sm },
  btnPrimary: { backgroundColor: theme.colors.accentViolet, paddingVertical: 14, paddingHorizontal: 32, borderRadius: theme.radius.full, width: "100%", alignItems: "center" },
  btnPrimaryText: { color: "#fff", fontWeight: "700", fontSize: theme.fontSize.base },
  btnOutline: { borderWidth: 1, borderColor: theme.colors.border, paddingVertical: 14, paddingHorizontal: 32, borderRadius: theme.radius.full, width: "100%", alignItems: "center" },
  btnOutlineText: { color: theme.colors.textSecondary, fontWeight: "600", fontSize: theme.fontSize.base },
});
