import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/theme";

export function Brand({ size = 22, light = false }: { size?: number; light?: boolean }) {
  return (
    <View style={styles.row}>
      <View style={[styles.logo, { width: size * 1.7, height: size * 1.7, borderRadius: size * 0.5 }]}>
        <Text style={{ fontSize: size }}>🍛</Text>
      </View>
      <Text style={[styles.name, { fontSize: size, color: light ? "#fff" : colors.text }]}>
        Apna <Text style={{ color: light ? "#fff" : colors.primary }}>Swad</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" },
  name: { fontWeight: "800", letterSpacing: -0.5 },
});
