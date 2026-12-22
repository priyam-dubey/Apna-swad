import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { Button } from "@/components/Button";
import { Screen } from "@/components/Screen";
import { getApiUrl } from "@/constants/config";
import { useAuthStore } from "@/store/authStore";
import { useOrderStore } from "@/store/orderStore";
import { colors, font, radius } from "@/theme";

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const orderCount = useOrderStore((s) => s.orders.length);
  const displayName = user?.name ?? user?.email.split("@")[0] ?? "Guest";

  const confirmLogout = () =>
    Alert.alert("Log out?", "You will need to sign in again to order.", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: () => void signOut() },
    ]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <View style={styles.hero}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase()}</Text></View>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        <View style={styles.card}>
          <Row icon="mail-outline" label="Email" value={user?.email ?? "-"} />
          <Row icon="shield-checkmark-outline" label="Account type" value={user?.role === "admin" ? "Administrator" : "Customer"} />
          <Row icon="receipt-outline" label="Orders loaded" value={String(orderCount)} />
          <Row icon="server-outline" label="Server" value={getApiUrl() || "Not configured"} />
          <Row icon="information-circle-outline" label="App version" value={Constants.expoConfig?.version ?? "1.0.0"} />
        </View>

        <Text style={styles.note}>
          Profile editing is not available: the Apna Swad backend has no profile-update endpoint.
        </Text>
        <Button title="Log out" variant="danger" onPress={confirmLogout} />
      </ScrollView>
    </Screen>
  );
}

function Row({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", paddingVertical: 16 },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontSize: 36, fontWeight: "800" },
  name: { fontSize: font.sizes.xl, fontWeight: "800", color: colors.text, marginTop: 12 },
  email: { color: colors.textMuted, marginTop: 2 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 16 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  rowLabel: { color: colors.textMuted, fontSize: font.sizes.md },
  rowValue: { flex: 1, textAlign: "right", color: colors.text, fontWeight: "600", fontSize: font.sizes.md },
  note: { color: colors.textFaint, fontSize: font.sizes.sm, textAlign: "center" },
});
