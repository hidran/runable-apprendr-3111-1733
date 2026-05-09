import { View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { theme } from "../lib/theme";
import { SafeAreaView } from "react-native-safe-area-context";

const MOCK_POSTS = [
  { id: 1, title: "10 Skills Every Entrepreneur Needs in 2024", author: "Sarah Chen", category: "Business", readTime: 6, createdAt: "2024-01-15", slug: "10-skills-entrepreneurs-2024", icon: "💼" },
  { id: 2, title: "How to Build a Personal Brand That Converts", author: "Marcus R.", category: "Marketing", readTime: 8, createdAt: "2024-01-12", slug: "personal-brand-that-converts", icon: "📣" },
  { id: 3, title: "The Real ROI of Online Learning", author: "Aprendr Team", category: "Insights", readTime: 5, createdAt: "2024-01-10", slug: "roi-online-learning-data", icon: "💡" },
  { id: 4, title: "Why Most Developer Portfolios Fail", author: "James T.", category: "Technology", readTime: 7, createdAt: "2024-01-08", slug: "developer-portfolio-mistakes", icon: "💻" },
  { id: 5, title: "From Side Project to $10K MRR", author: "Priya P.", category: "Success Stories", readTime: 10, createdAt: "2024-01-05", slug: "side-project-10k-mrr", icon: "🏆" },
];

function formatDate(str: string) {
  return new Date(str).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const CATEGORY_COLORS: Record<string, string> = {
  Business: "#7C3AED", Technology: "#0EA5E9", Design: "#EC4899",
  Marketing: "#F59E0B", Insights: "#10B981", "Success Stories": "#EF4444"
};

export default function BlogScreen() {
  const router = useRouter();

  const { data: posts, isLoading } = useQuery({
    queryKey: ["mobile-blog"],
    queryFn: async () => {
      try {
        const res = await (api as any).blog.$get();
        if (res.ok) return (await res.json()).posts;
      } catch {}
      return MOCK_POSTS;
    },
  });

  const list = posts || MOCK_POSTS;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Blog</Text>
        <View style={{ width: 40 }} />
      </View>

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
          renderItem={({ item }) => {
            const color = CATEGORY_COLORS[item.category] || theme.colors.accentViolet;
            return (
              <TouchableOpacity
                style={styles.card}
                onPress={() => router.push(`/blog/${item.slug || item.id}` as any)}
              >
                <View style={[styles.cardThumb, { backgroundColor: color + "20" }]}>
                  <Text style={{ fontSize: 28 }}>{item.icon || "📝"}</Text>
                </View>
                <View style={styles.cardContent}>
                  <View style={styles.cardHeader}>
                    <Text style={[styles.categoryBadge, { color }]}>{item.category}</Text>
                    <Text style={styles.readTime}>{item.readTime} min read</Text>
                  </View>
                  <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                  <View style={styles.cardMeta}>
                    <Text style={styles.metaText}>{item.author}</Text>
                    <Text style={styles.metaText}>·</Text>
                    <Text style={styles.metaText}>{formatDate(item.createdAt)}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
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
  loader: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: theme.spacing.md, gap: theme.spacing.md },
  card: { backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.lg, overflow: "hidden", borderWidth: 1, borderColor: theme.colors.border },
  cardThumb: { height: 100, alignItems: "center", justifyContent: "center" },
  cardContent: { padding: theme.spacing.md },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  categoryBadge: { fontWeight: "700", fontSize: theme.fontSize.xs },
  readTime: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs },
  cardTitle: { color: theme.colors.textPrimary, fontWeight: "700", fontSize: theme.fontSize.base, lineHeight: 22, marginBottom: 8 },
  cardMeta: { flexDirection: "row", gap: 6 },
  metaText: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs },
});
