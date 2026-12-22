import { StyleSheet, Text, View } from "react-native";
import { colors, font, radius } from "@/theme";
import type { OrderStatus } from "@/types";

const statusStyle: Record<OrderStatus, { bg: string; fg: string }> = {
  "Food Processing": { bg: colors.warningSoft, fg: colors.warning },
  "Out for delivery": { bg: colors.infoSoft, fg: colors.info },
  Delivered: { bg: colors.successSoft, fg: colors.success },
};

export function StatusBadge({ label, tone }: { label: string; tone?: { bg: string; fg: string } }) {
  const t = tone ?? statusStyle[label as OrderStatus] ?? { bg: colors.border, fg: colors.textMuted };
  return (
    <View style={[styles.badge, { backgroundColor: t.bg }]}>
      <Text style={[styles.text, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

export const paymentTone = (paid: boolean) =>
  paid ? { bg: colors.successSoft, fg: colors.success } : { bg: colors.dangerSoft, fg: colors.danger };

const styles = StyleSheet.create({
  badge: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  text: { fontSize: font.sizes.xs, fontWeight: "700" },
});
