import { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, TextInput, Modal, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { authClient } from "../lib/auth";
import { theme } from "../lib/theme";
import { SafeAreaView } from "react-native-safe-area-context";

const MOCK_POSTS = [
  { id: 1, title: "How did you land your first client?", author: "Alex K.", replyCount: 23, likeCount: 45, isPinned: true, createdAt: "2024-01-15" },
  { id: 2, title: "Week 3 check-in — who's still going strong?", author: "Maria L.", replyCount: 67, likeCount: 102, isPinned: false, createdAt: "2024-01-14" },
  { id: 3, title: "Question about Section 4 — Market Analysis", author: "David W.", replyCount: 8, likeCount: 12, isPinned: false, createdAt: "2024-01-13" },
  { id: 4, title: "Looking for study partner for the React course", author: "Emma P.", replyCount: 15, likeCount: 28, isPinned: false, createdAt: "2024-01-12" },
  { id: 5, title: "Sharing my portfolio after Design course!", author: "Chen Y.", replyCount: 31, likeCount: 78, isPinned: false, createdAt: "2024-01-11" },
];

const MOCK_REPLIES = [
  { id: 1, author: "Sam R.", content: "Focus on your portfolio — show real results from course projects.", likeCount: 18 },
  { id: 2, author: "Jordan M.", content: "Cold outreach on LinkedIn worked for me.", likeCount: 12 },
];

function PostModal({ post, onClose }: { post: any; onClose: () => void }) {
  const { data: session } = authClient.useSession();
  const router = useRouter();
  const [reply, setReply] = useState("");
  const [replies, setReplies] = useState(post.id === 1 ? MOCK_REPLIES : []);

  const submitReply = () => {
    if (!session) { onClose(); router.push("/sign-in"); return; }
    if (!reply.trim()) return;
    const user = session.user as any;
    setReplies(prev => [...prev, { id: Date.now(), author: user.name || "You", content: reply, likeCount: 0 }]);
    setReply("");
  };

  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bgPrimary }}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle} numberOfLines={1}>{post.title}</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={{ color: theme.colors.accentViolet, fontWeight: "600" }}>Close</Text>
          </TouchableOpacity>
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: theme.spacing.md, gap: theme.spacing.md }}>
          {replies.map((r: any) => (
            <View key={r.id} style={styles.replyCard}>
              <View style={styles.replyHeader}>
                <View style={styles.replyAvatar}>
                  <Text style={styles.replyAvatarText}>{r.author.charAt(0)}</Text>
                </View>
                <Text style={styles.replyAuthor}>{r.author}</Text>
              </View>
              <Text style={styles.replyContent}>{r.content}</Text>
              <Text style={styles.replyLikes}>👍 {r.likeCount}</Text>
            </View>
          ))}
          {replies.length === 0 && (
            <Text style={styles.empty}>No replies yet. Be the first!</Text>
          )}
        </ScrollView>
        <View style={styles.replyInputRow}>
          <TextInput
            style={styles.replyInput}
            value={reply}
            onChangeText={setReply}
            placeholder="Write a reply..."
            placeholderTextColor={theme.colors.textMuted}
            multiline
          />
          <TouchableOpacity style={styles.sendBtn} onPress={submitReply}>
            <Text style={styles.sendBtnText}>Post</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

export default function CommunityScreen() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [posts, setPosts] = useState(MOCK_POSTS);
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [showNewPost, setShowNewPost] = useState(false);

  const createPost = () => {
    if (!session) { router.push("/sign-in"); return; }
    if (!newPostTitle.trim()) return;
    const user = session.user as any;
    setPosts(prev => [{
      id: Date.now(), title: newPostTitle, author: user.name || "You",
      replyCount: 0, likeCount: 0, isPinned: false, createdAt: new Date().toISOString().split("T")[0]
    }, ...prev]);
    setNewPostTitle("");
    setShowNewPost(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Community</Text>
        <TouchableOpacity onPress={() => setShowNewPost(!showNewPost)}>
          <Text style={{ color: theme.colors.accentViolet, fontWeight: "700", fontSize: 22 }}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={posts}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          showNewPost ? (
            <View style={styles.newPostCard}>
              <TextInput
                style={styles.newPostInput}
                value={newPostTitle}
                onChangeText={setNewPostTitle}
                placeholder="What's on your mind?"
                placeholderTextColor={theme.colors.textMuted}
                multiline
              />
              <View style={styles.newPostActions}>
                <TouchableOpacity style={styles.btnPrimary} onPress={createPost}>
                  <Text style={styles.btnPrimaryText}>Post</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btnOutline} onPress={() => setShowNewPost(false)}>
                  <Text style={styles.btnOutlineText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.postCard} onPress={() => setSelectedPost(item)}>
            {item.isPinned && (
              <Text style={styles.pinnedBadge}>📌 Pinned</Text>
            )}
            <Text style={styles.postTitle}>{item.title}</Text>
            <View style={styles.postMeta}>
              <Text style={styles.postAuthor}>by {item.author}</Text>
              <View style={styles.metaRight}>
                <Text style={styles.metaStat}>💬 {item.replyCount}</Text>
                <Text style={styles.metaStat}>👍 {item.likeCount}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />

      {selectedPost && <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.bgPrimary },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: theme.spacing.md },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  backText: { color: theme.colors.accentViolet, fontSize: 20, fontWeight: "700" },
  title: { color: theme.colors.textPrimary, fontSize: theme.fontSize.md, fontWeight: "700" },
  list: { padding: theme.spacing.md, gap: theme.spacing.sm },
  newPostCard: { backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.lg, padding: theme.spacing.md, marginBottom: theme.spacing.sm, borderWidth: 1, borderColor: theme.colors.border },
  newPostInput: { color: theme.colors.textPrimary, fontSize: theme.fontSize.base, minHeight: 60, marginBottom: theme.spacing.sm },
  newPostActions: { flexDirection: "row", gap: theme.spacing.sm },
  btnPrimary: { flex: 1, backgroundColor: theme.colors.accentViolet, padding: 10, borderRadius: theme.radius.full, alignItems: "center" },
  btnPrimaryText: { color: "#fff", fontWeight: "700", fontSize: theme.fontSize.sm },
  btnOutline: { flex: 1, borderWidth: 1, borderColor: theme.colors.border, padding: 10, borderRadius: theme.radius.full, alignItems: "center" },
  btnOutlineText: { color: theme.colors.textSecondary, fontWeight: "600", fontSize: theme.fontSize.sm },
  postCard: { backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.lg, padding: theme.spacing.md, borderWidth: 1, borderColor: theme.colors.border },
  pinnedBadge: { color: theme.colors.accentGold, fontSize: theme.fontSize.xs, fontWeight: "700", marginBottom: 6 },
  postTitle: { color: theme.colors.textPrimary, fontWeight: "700", fontSize: theme.fontSize.sm, lineHeight: 20, marginBottom: theme.spacing.sm },
  postMeta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  postAuthor: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs },
  metaRight: { flexDirection: "row", gap: theme.spacing.sm },
  metaStat: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs },
  // Modal
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: theme.spacing.md, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  modalTitle: { color: theme.colors.textPrimary, fontWeight: "700", fontSize: theme.fontSize.base, flex: 1, marginRight: theme.spacing.md },
  replyCard: { backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.lg, padding: theme.spacing.md, borderWidth: 1, borderColor: theme.colors.border },
  replyHeader: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm, marginBottom: theme.spacing.sm },
  replyAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: theme.colors.bgTertiary, alignItems: "center", justifyContent: "center" },
  replyAvatarText: { color: theme.colors.textPrimary, fontWeight: "700", fontSize: theme.fontSize.xs },
  replyAuthor: { color: theme.colors.textPrimary, fontWeight: "600", fontSize: theme.fontSize.sm },
  replyContent: { color: theme.colors.textSecondary, fontSize: theme.fontSize.sm, lineHeight: 20 },
  replyLikes: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs, marginTop: 6 },
  empty: { textAlign: "center", color: theme.colors.textMuted, fontSize: theme.fontSize.base, paddingTop: 30 },
  replyInputRow: { flexDirection: "row", gap: theme.spacing.sm, padding: theme.spacing.md, borderTopWidth: 1, borderTopColor: theme.colors.border },
  replyInput: { flex: 1, backgroundColor: theme.colors.bgSecondary, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.md, padding: theme.spacing.sm, color: theme.colors.textPrimary, fontSize: theme.fontSize.sm },
  sendBtn: { backgroundColor: theme.colors.accentViolet, paddingHorizontal: 16, borderRadius: theme.radius.md, alignItems: "center", justifyContent: "center" },
  sendBtnText: { color: "#fff", fontWeight: "700", fontSize: theme.fontSize.sm },
});
