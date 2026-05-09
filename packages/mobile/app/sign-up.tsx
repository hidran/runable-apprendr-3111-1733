import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { authClient } from "../lib/auth";
import { theme } from "../lib/theme";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SignUpScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"student" | "creator">("student");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    setError("");
    if (!name || !email || !password) { setError("Please fill in all fields."); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    setLoading(true);
    try {
      const res = await authClient.signUp.email({ email, password, name, callbackURL: "/" });
      if (res.error) { setError(res.error.message || "Failed to create account"); setLoading(false); return; }
      router.replace("/");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.brand}>Aprendr</Text>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>Start learning today — it's free</Text>
          </View>

          <View style={styles.form}>
            {/* Role toggle */}
            <View style={styles.roleToggle}>
              {(["student", "creator"] as const).map(r => (
                <TouchableOpacity
                  key={r}
                  style={[styles.roleBtn, role === r && styles.roleBtnActive]}
                  onPress={() => setRole(r)}
                >
                  <Text style={[styles.roleBtnText, role === r && styles.roleBtnTextActive]}>
                    {r === "student" ? "👨‍🎓 Student" : "🎓 Creator"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Alex Johnson" placeholderTextColor={theme.colors.textMuted} autoCapitalize="words" />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor={theme.colors.textMuted} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="Min. 8 characters" placeholderTextColor={theme.colors.textMuted} secureTextEntry />
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <TouchableOpacity style={[styles.btnPrimary, loading && { opacity: 0.6 }]} onPress={handleSignUp} disabled={loading}>
              <Text style={styles.btnPrimaryText}>{loading ? "Creating account..." : "Create Account"}</Text>
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>Already have an account?</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity style={styles.btnOutline} onPress={() => router.push("/sign-in")}>
              <Text style={styles.btnOutlineText}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.bgPrimary },
  container: { padding: theme.spacing.lg, paddingBottom: theme.spacing.xxl },
  backBtn: { marginBottom: theme.spacing.lg },
  backText: { color: theme.colors.accentViolet, fontWeight: "600", fontSize: theme.fontSize.sm },
  header: { marginBottom: theme.spacing.xl },
  brand: { color: theme.colors.accentViolet, fontSize: theme.fontSize.xl, fontWeight: "800", marginBottom: theme.spacing.md },
  title: { color: theme.colors.textPrimary, fontSize: 28, fontWeight: "800", marginBottom: theme.spacing.xs },
  subtitle: { color: theme.colors.textMuted, fontSize: theme.fontSize.base },
  form: { gap: theme.spacing.md },
  roleToggle: { flexDirection: "row", backgroundColor: theme.colors.bgSecondary, borderRadius: theme.radius.md, padding: 4, borderWidth: 1, borderColor: theme.colors.border },
  roleBtn: { flex: 1, padding: theme.spacing.sm, borderRadius: theme.radius.sm - 2, alignItems: "center" },
  roleBtnActive: { backgroundColor: theme.colors.accentViolet },
  roleBtnText: { color: theme.colors.textMuted, fontWeight: "600", fontSize: theme.fontSize.sm },
  roleBtnTextActive: { color: "#fff" },
  inputGroup: { gap: 6 },
  label: { color: theme.colors.textSecondary, fontWeight: "600", fontSize: theme.fontSize.sm },
  input: { backgroundColor: theme.colors.bgSecondary, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.md, padding: theme.spacing.md, color: theme.colors.textPrimary, fontSize: theme.fontSize.base },
  error: { color: theme.colors.error, fontSize: theme.fontSize.sm, textAlign: "center" },
  btnPrimary: { backgroundColor: theme.colors.accentViolet, padding: theme.spacing.md, borderRadius: theme.radius.full, alignItems: "center", marginTop: theme.spacing.sm },
  btnPrimaryText: { color: "#fff", fontWeight: "700", fontSize: theme.fontSize.base },
  divider: { flexDirection: "row", alignItems: "center", gap: theme.spacing.sm, marginVertical: theme.spacing.sm },
  dividerLine: { flex: 1, height: 1, backgroundColor: theme.colors.border },
  dividerText: { color: theme.colors.textMuted, fontSize: theme.fontSize.sm },
  btnOutline: { borderWidth: 1, borderColor: theme.colors.border, padding: theme.spacing.md, borderRadius: theme.radius.full, alignItems: "center" },
  btnOutlineText: { color: theme.colors.textSecondary, fontWeight: "600", fontSize: theme.fontSize.base },
});
