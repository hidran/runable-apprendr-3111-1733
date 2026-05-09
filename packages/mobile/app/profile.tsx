import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Alert } from "react-native";
import { useRouter } from "expo-router";
import { authClient } from "../lib/auth";
import { theme } from "../lib/theme";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user as any;

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) { setName(user.name || ""); setBio(user.bio || ""); }
  }, [user]);

  const handleSignOut = async () => {
    await authClient.signOut();
    router.replace("/");
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (!session) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.authGate}>
          <Text style={styles.authTitle}>Sign in to manage your profile</Text>
          <TouchableOpacity style={styles.btnPrimary} onPress={() => router.push("/sign-in")}>
            <Text style={styles.btnPrimaryText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0) || "U"}</Text>
          </View>
          <View>
            <Text style={styles.userName}>{user?.name}</Text>
            <Text style={styles.userRole}>{user?.role || "student"} · {user?.email}</Text>
          </View>
        </View>

        {/* Form */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Edit Profile</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor={theme.colors.textMuted} />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput style={[styles.input, { opacity: 0.6 }]} value={user?.email || ""} editable={false} />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Bio</Text>
            <TextInput
              style={[styles.input, { height: 80 }]}
              value={bio}
              onChangeText={setBio}
              placeholder="Tell us about yourself..."
              placeholderTextColor={theme.colors.textMuted}
              multiline
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity style={styles.btnPrimary} onPress={handleSave}>
            <Text style={styles.btnPrimaryText}>{saved ? "✓ Saved!" : "Save Changes"}</Text>
          </TouchableOpacity>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          {[
            { label: "Notification Preferences", icon: "🔔", action: () => {} },
            { label: "Privacy & Security", icon: "🔒", action: () => {} },
            { label: "Help & Support", icon: "❓", action: () => {} },
          ].map(({ label, icon, action }) => (
            <TouchableOpacity key={label} style={styles.settingRow} onPress={action}>
              <Text style={styles.settingIcon}>{icon}</Text>
              <Text style={styles.settingLabel}>{label}</Text>
              <Text style={styles.settingArrow}>→</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sign out */}
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={() => {
            Alert.alert("Sign Out", "Are you sure?", [
              { text: "Cancel", style: "cancel" },
              { text: "Sign Out", style: "destructive", onPress: handleSignOut },
            ]);
          }}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.bgPrimary },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: theme.spacing.md },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  backText: { color: theme.colors.accentViolet, fontSize: 20, fontWeight: "700" },
  title: { color: theme.colors.textPrimary, fontSize: theme.fontSize.md, fontWeight: "700" },
  content: { padding: theme.spacing.md },
  avatarSection: { flexDirection: "row", gap: theme.spacing.md, alignItems: "center", padding: theme.spacing.md, backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.lg, marginBottom: theme.spacing.lg, borderWidth: 1, borderColor: theme.colors.border },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: theme.colors.accentViolet, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontWeight: "800", fontSize: theme.fontSize.xl },
  userName: { color: theme.colors.textPrimary, fontWeight: "700", fontSize: theme.fontSize.md },
  userRole: { color: theme.colors.textMuted, fontSize: theme.fontSize.xs, textTransform: "capitalize", marginTop: 2 },
  section: { marginBottom: theme.spacing.lg },
  sectionTitle: { color: theme.colors.textPrimary, fontWeight: "700", fontSize: theme.fontSize.md, marginBottom: theme.spacing.md },
  inputGroup: { marginBottom: theme.spacing.md },
  label: { color: theme.colors.textSecondary, fontWeight: "600", fontSize: theme.fontSize.sm, marginBottom: 6 },
  input: { backgroundColor: theme.colors.bgSecondary, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.md, padding: theme.spacing.md, color: theme.colors.textPrimary, fontSize: theme.fontSize.base },
  btnPrimary: { backgroundColor: theme.colors.accentViolet, padding: theme.spacing.md, borderRadius: theme.radius.full, alignItems: "center" },
  btnPrimaryText: { color: "#fff", fontWeight: "700", fontSize: theme.fontSize.base },
  settingRow: { flexDirection: "row", alignItems: "center", gap: theme.spacing.md, padding: theme.spacing.md, backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.md, marginBottom: theme.spacing.sm, borderWidth: 1, borderColor: theme.colors.border },
  settingIcon: { fontSize: 18 },
  settingLabel: { flex: 1, color: theme.colors.textSecondary, fontWeight: "600", fontSize: theme.fontSize.sm },
  settingArrow: { color: theme.colors.textMuted, fontSize: theme.fontSize.md },
  signOutBtn: { padding: theme.spacing.md, borderRadius: theme.radius.full, alignItems: "center", borderWidth: 1, borderColor: "#EF444430" },
  signOutText: { color: "#EF4444", fontWeight: "700", fontSize: theme.fontSize.base },
  authGate: { flex: 1, alignItems: "center", justifyContent: "center", padding: theme.spacing.xl, gap: theme.spacing.md },
  authTitle: { color: theme.colors.textPrimary, fontSize: theme.fontSize.lg, fontWeight: "700", textAlign: "center" },
});
