import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Modal, ScrollView, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import { theme } from "../lib/theme";
import { SafeAreaView } from "react-native-safe-area-context";

const MOCK_COACHES = [
  { id: 1, name: "Sarah Chen", title: "Business Strategy", rating: 4.9, reviewCount: 124, price: 150, expertise: ["Strategy", "Growth"], sessionDuration: 60 },
  { id: 2, name: "Marcus R.", title: "Engineering Coach", rating: 4.8, reviewCount: 89, price: 120, expertise: ["React", "Node.js"], sessionDuration: 60 },
  { id: 3, name: "Priya P.", title: "Product Manager", rating: 5.0, reviewCount: 67, price: 180, expertise: ["Product", "UX"], sessionDuration: 45 },
  { id: 4, name: "James T.", title: "Marketing Expert", rating: 4.7, reviewCount: 201, price: 100, expertise: ["Brand", "SEO"], sessionDuration: 60 },
];

function BookingModal({ coach, onClose }: { coach: any; onClose: () => void }) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [topic, setTopic] = useState("");
  const [done, setDone] = useState(false);

  const book = async () => {
    if (!session) { onClose(); router.push("/sign-in"); return; }
    setDone(true);
  };

  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bgPrimary }}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Book Session</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={{ color: theme.colors.accentViolet, fontWeight: "600" }}>Cancel</Text>
          </TouchableOpacity>
        </View>
        <ScrollView style={{ padding: theme.spacing.lg }}>
          {done ? (
            <View style={{ alignItems: "center", paddingTop: 40 }}>
              <Text style={{ fontSize: 48, marginBottom: 16 }}>🎉</Text>
              <Text style={[styles.coachName, { marginBottom: 8 }]}>Session Booked!</Text>
              <Text style={styles.subtitle}>You'll receive a confirmation email shortly.</Text>
              <TouchableOpacity style={[styles.btnPrimary, { marginTop: 24 }]} onPress={onClose}>
                <Text style={styles.btnPrimaryText}>Done</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.coachRow}>
                <View style={styles.coachAvatar}>
                  <Text style={styles.coachAvatarText}>{coach.name.charAt(0)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.coachName}>{coach.name}</Text>
                  <Text style={styles.coachTitle}>{coach.title}</Text>
                </View>
                <Text style={styles.coachPrice}>${coach.price}</Text>
              </View>
              <Text style={styles.label}>What would you like to focus on?</Text>
              <TextInput
                style={styles.textarea}
                value={topic}
                onChangeText={setTopic}
                placeholder="Describe your goals..."
                placeholderTextColor={theme.colors.textMuted}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              <TouchableOpacity style={styles.btnPrimary} onPress={book}>
                <Text style={styles.btnPrimaryText}>Confirm Booking — ${coach.price}</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

export default function CoachingScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<any>(null);

  const { data: coaches } = useQuery({
    queryKey: ["mobile-coaches"],
    queryFn: async () => {
      try {
        const res = await (api as any).coaching.$get();
        if (res.ok) return (await res.json()).coaches;
      } catch {}
      return MOCK_COACHES;
    },
  });

  const list = coaches || MOCK_COACHES;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>1-on-1 Coaching</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={list}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.heroSection}>
            <Text style={styles.heroText}>Work directly with experts for personalized mentorship.</Text>
            <View style={styles.statsRow}>
              {[["40+", "Coaches"], ["2,800+", "Sessions"], ["4.9★", "Rating"]].map(([v, l]) => (
                <View key={l} style={styles.statItem}>
                  <Text style={styles.statValue}>{v}</Text>
                  <Text style={styles.statLabel}>{l}</Text>
                </View>
              ))}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.coachAvatar}>
                <Text style={styles.coachAvatarText}>{item.name.charAt(0)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.coachName}>{item.name}</Text>
                <Text style={styles.coachTitle}>{item.title}</Text>
                <Text style={styles.ratingText}>⭐ {item.rating} ({item.reviewCount} reviews) · {item.sessionDuration} min</Text>
              </View>
              <Text style={styles.coachPrice}>${item.price}</Text>
            </View>
            <View style={styles.tags}>
              {item.expertise?.map((tag: string) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
            <TouchableOpacity style={styles.bookBtn} onPress={() => setSelected(item)}>
              <Text style={styles.bookBtnText}>Book Session</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {selected && <BookingModal coach={selected} onClose={() => setSelected(null)} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.bgPrimary },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: theme.spacing.md },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  backText: { color: theme.colors.accentViolet, fontSize: 20, fontWeight: "700" },
  title: { color: theme.colors.textPrimary, fontSize: theme.fontSize.md, fontWeight: "700" },
  heroSection: { paddingBottom: theme.spacing.md },
  heroText: { color: theme.colors.textSecondary, fontSize: theme.fontSize.base, lineHeight: 22, marginBottom: theme.spacing.md },
  statsRow: { flexDirection: "row", backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.lg, padding: theme.spacing.md, borderWidth: 1, borderColor: theme.colors.border },
  statItem: { flex: 1, alignItems: "center" },
  statValue: { color: theme.colors.accentViolet, fontWeight: "800", fontSize: theme.fontSize.lg },
  statLabel: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs, marginTop: 2 },
  list: { padding: theme.spacing.md, gap: theme.spacing.md },
  card: { backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.lg, padding: theme.spacing.md, borderWidth: 1, borderColor: theme.colors.border },
  cardTop: { flexDirection: "row", gap: theme.spacing.sm, alignItems: "flex-start", marginBottom: theme.spacing.sm },
  coachAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.colors.accentViolet, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  coachAvatarText: { color: "#fff", fontWeight: "700", fontSize: theme.fontSize.lg },
  coachName: { color: theme.colors.textPrimary, fontWeight: "700", fontSize: theme.fontSize.base },
  coachTitle: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs, marginBottom: 2 },
  ratingText: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs },
  coachPrice: { color: theme.colors.accentViolet, fontWeight: "800", fontSize: theme.fontSize.lg },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: theme.spacing.sm },
  tag: { paddingVertical: 3, paddingHorizontal: 10, backgroundColor: theme.colors.bgTertiary, borderRadius: theme.radius.full },
  tagText: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs },
  bookBtn: { backgroundColor: theme.colors.accentViolet, padding: 12, borderRadius: theme.radius.full, alignItems: "center" },
  bookBtnText: { color: "#fff", fontWeight: "700", fontSize: theme.fontSize.sm },
  // Modal styles
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: theme.spacing.md, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  modalTitle: { color: theme.colors.textPrimary, fontWeight: "700", fontSize: theme.fontSize.md },
  coachRow: { flexDirection: "row", gap: theme.spacing.sm, alignItems: "center", marginBottom: theme.spacing.lg, padding: theme.spacing.md, backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.lg },
  subtitle: { color: theme.colors.textMuted, fontSize: theme.fontSize.base, textAlign: "center" },
  label: { color: theme.colors.textSecondary, fontWeight: "600", fontSize: theme.fontSize.sm, marginBottom: theme.spacing.sm },
  textarea: { backgroundColor: theme.colors.bgSecondary, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.md, padding: theme.spacing.md, color: theme.colors.textPrimary, fontSize: theme.fontSize.base, height: 100, marginBottom: theme.spacing.lg },
  btnPrimary: { backgroundColor: theme.colors.accentViolet, padding: theme.spacing.md, borderRadius: theme.radius.full, alignItems: "center" },
  btnPrimaryText: { color: "#fff", fontWeight: "700", fontSize: theme.fontSize.base },
});
