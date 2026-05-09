import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { theme } from "../lib/theme";
import { SafeAreaView } from "react-native-safe-area-context";

const MOCK_COURSES = [
  { id: 1, title: "Master Business Strategy", instructor: "Sarah Chen", price: 79, rating: 4.8, studentsCount: 1247, icon: "💼", category: "Business" },
  { id: 2, title: "React Advanced Patterns", instructor: "Marcus R.", price: 99, rating: 4.9, studentsCount: 834, icon: "⚛️", category: "Technology" },
  { id: 3, title: "Design Systems Pro", instructor: "Emma S.", price: 89, rating: 4.7, studentsCount: 612, icon: "🎨", category: "Design" },
  { id: 4, title: "Digital Marketing Mastery", instructor: "James T.", price: 69, rating: 4.6, studentsCount: 923, icon: "📣", category: "Marketing" },
  { id: 5, title: "Financial Freedom Blueprint", instructor: "Priya P.", price: 129, rating: 4.8, studentsCount: 412, icon: "💰", category: "Finance" },
  { id: 6, title: "Mindset for Success", instructor: "Alex M.", price: 59, rating: 4.9, studentsCount: 1580, icon: "🧠", category: "Mindset" },
];

const CATEGORIES = ["All", "Business", "Technology", "Design", "Marketing", "Finance", "Mindset"];

export default function CoursesScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const { data: courses, isLoading } = useQuery({
    queryKey: ["mobile-courses", search, activeCategory],
    queryFn: async () => {
      try {
        const res = await (api as any).courses.$get({ query: { search, category: activeCategory === "All" ? undefined : activeCategory } });
        if (res.ok) return (await res.json()).courses;
      } catch {}
      return MOCK_COURSES;
    },
  });

  const list = (courses || MOCK_COURSES).filter((c: any) => {
    const matchSearch = !search || c.title.toLowerCase().includes(search.toLowerCase()) || c.instructor?.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === "All" || c.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>All Courses</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search courses..."
          placeholderTextColor={theme.colors.textMuted}
          autoCorrect={false}
        />
      </View>

      {/* Category filter */}
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={CATEGORIES}
        keyExtractor={item => item}
        contentContainerStyle={styles.catScroll}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.catChip, activeCategory === item && styles.catChipActive]}
            onPress={() => setActiveCategory(item)}
          >
            <Text style={[styles.catText, activeCategory === item && styles.catTextActive]}>{item}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Course list */}
      {isLoading ? (
        <View style={styles.loader}>
          <ActivityIndicator color={theme.colors.accentViolet} />
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => router.push(`/courses/${item.id}` as any)}>
              <View style={[styles.thumb, { backgroundColor: theme.colors.accentViolet + "20" }]}>
                <Text style={{ fontSize: 30 }}>{item.icon || "🎓"}</Text>
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.cardInstructor}>{item.instructor}</Text>
                <View style={styles.cardMeta}>
                  <Text style={styles.cardRating}>⭐ {item.rating}</Text>
                  <Text style={styles.cardStudents}>{(item.studentsCount || 0).toLocaleString()}</Text>
                </View>
                <Text style={styles.cardPrice}>${item.price}</Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No courses found</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.bgPrimary },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: theme.spacing.md },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  backText: { color: theme.colors.accentViolet, fontSize: 20, fontWeight: "700" },
  title: { color: theme.colors.textPrimary, fontSize: theme.fontSize.md, fontWeight: "700" },
  searchRow: { paddingHorizontal: theme.spacing.md, marginBottom: theme.spacing.sm },
  searchInput: { backgroundColor: theme.colors.bgSecondary, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.md, padding: theme.spacing.md, color: theme.colors.textPrimary, fontSize: theme.fontSize.base },
  catScroll: { paddingHorizontal: theme.spacing.md, paddingBottom: theme.spacing.md, gap: theme.spacing.sm },
  catChip: { paddingVertical: 7, paddingHorizontal: 14, borderRadius: theme.radius.full, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: "transparent" },
  catChipActive: { backgroundColor: theme.colors.accentViolet + "20", borderColor: theme.colors.accentViolet },
  catText: { color: theme.colors.textMuted, fontWeight: "600", fontSize: theme.fontSize.sm },
  catTextActive: { color: theme.colors.accentViolet },
  loader: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 60 },
  list: { padding: theme.spacing.md, gap: theme.spacing.sm },
  card: { flexDirection: "row", gap: theme.spacing.md, backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.lg, padding: theme.spacing.md, borderWidth: 1, borderColor: theme.colors.border },
  thumb: { width: 72, height: 54, borderRadius: theme.radius.md, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  cardInfo: { flex: 1 },
  cardTitle: { color: theme.colors.textPrimary, fontWeight: "700", fontSize: theme.fontSize.sm, lineHeight: 18, marginBottom: 3 },
  cardInstructor: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs, marginBottom: 5 },
  cardMeta: { flexDirection: "row", gap: theme.spacing.sm, marginBottom: 3 },
  cardRating: { color: theme.colors.textSecondary, fontSize: theme.fontSize.xs },
  cardStudents: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs },
  cardPrice: { color: theme.colors.accentViolet, fontWeight: "800", fontSize: theme.fontSize.base },
  empty: { padding: 40, alignItems: "center" },
  emptyText: { color: theme.colors.textMuted, fontSize: theme.fontSize.base },
});
