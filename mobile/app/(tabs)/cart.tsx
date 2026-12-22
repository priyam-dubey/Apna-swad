import { useMemo } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/Button";
import { QuantityStepper } from "@/components/QuantityStepper";
import { Screen } from "@/components/Screen";
import { EmptyState } from "@/components/States";
import { useCartStore } from "@/store/cartStore";
import { useFoodStore } from "@/store/foodStore";
import { colors, font, radius, shadow } from "@/theme";
import { cartLines, deliveryFeeFor, formatPrice, imageUrl, subtotalOf, totalOf } from "@/utils/format";

export default function CartScreen() {
  const cart = useCartStore((s) => s.items);
  const loading = useCartStore((s) => s.loading);
  const error = useCartStore((s) => s.error);
  const load = useCartStore((s) => s.load);
  const add = useCartStore((s) => s.add);
  const remove = useCartStore((s) => s.remove);
  const foods = useFoodStore((s) => s.foods);

  const lines = useMemo(() => cartLines(cart, foods), [cart, foods]);
  const subtotal = subtotalOf(lines);

  return (
    <Screen>
      <Text style={styles.title}>Your <Text style={{ color: colors.primary }}>Cart</Text></Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={lines}
        keyExtractor={(l) => l._id}
        contentContainerStyle={[styles.list, lines.length === 0 && { flexGrow: 1 }]}
        refreshing={loading}
        onRefresh={() => void load()}
        ListEmptyComponent={
          <EmptyState icon="cart-outline" title="Your cart is empty" message="Add some delicious food to get started." actionLabel="Browse the menu" onAction={() => router.navigate("/(tabs)")} />
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Image source={{ uri: imageUrl(item.image) }} style={styles.image} contentFit="cover" />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.unit}>{formatPrice(item.price)} each</Text>
              <View style={styles.rowBottom}>
                <QuantityStepper size="sm" quantity={item.quantity} onIncrement={() => add(item._id)} onDecrement={() => remove(item._id)} />
                <Text style={styles.lineTotal}>{formatPrice(item.price * item.quantity)}</Text>
              </View>
            </View>
            <Pressable onPress={() => { for (let i = 0; i < item.quantity; i++) remove(item._id); }} hitSlop={10} accessibilityLabel={`Remove ${item.name}`}>
              <Ionicons name="trash-outline" size={20} color={colors.danger} />
            </Pressable>
          </View>
        )}
      />

      {lines.length > 0 ? (
        <View style={styles.summary}>
          <SummaryRow label="Subtotal" value={formatPrice(subtotal)} />
          <SummaryRow label="Delivery fee" value={formatPrice(deliveryFeeFor(subtotal))} />
          <View style={styles.divider} />
          <SummaryRow label="Total" value={formatPrice(totalOf(subtotal))} bold />
          <Button title="Proceed to Checkout" onPress={() => router.push("/checkout")} style={{ marginTop: 12 }} />
        </View>
      ) : null}
    </Screen>
  );
}

function SummaryRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.sumRow}>
      <Text style={[styles.sumLabel, bold && styles.sumBold]}>{label}</Text>
      <Text style={[styles.sumValue, bold && [styles.sumBold, { color: colors.primary }]]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: font.sizes.xxl, fontWeight: "800", color: colors.text, padding: 16 },
  error: { backgroundColor: colors.dangerSoft, color: colors.danger, marginHorizontal: 16, marginBottom: 8, padding: 10, borderRadius: 10, overflow: "hidden" },
  list: { paddingHorizontal: 16, paddingBottom: 16, gap: 12 },
  row: { flexDirection: "row", gap: 12, backgroundColor: colors.surface, borderRadius: radius.lg, padding: 10, alignItems: "center", ...shadow.card },
  image: { width: 72, height: 72, borderRadius: radius.md, backgroundColor: colors.border },
  name: { fontSize: font.sizes.md, fontWeight: "700", color: colors.text },
  unit: { fontSize: font.sizes.sm, color: colors.textMuted },
  rowBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  lineTotal: { fontWeight: "800", color: colors.text, fontSize: font.sizes.md },
  summary: { backgroundColor: colors.surface, padding: 16, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, ...shadow.card },
  sumRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 5 },
  sumLabel: { color: colors.textMuted, fontSize: font.sizes.md },
  sumValue: { color: colors.text, fontSize: font.sizes.md },
  sumBold: { fontWeight: "800", fontSize: font.sizes.lg, color: colors.text },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 6 },
});
