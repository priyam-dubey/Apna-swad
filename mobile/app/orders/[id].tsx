import { useEffect } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { EmptyState } from "@/components/States";
import { StatusBadge, paymentTone } from "@/components/StatusBadge";
import { useOrderStore } from "@/store/orderStore";
import { colors, font, radius } from "@/theme";
import { formatDate, formatPrice, imageUrl } from "@/utils/format";
import type { OrderStatus } from "@/types";

const STEPS: OrderStatus[] = ["Food Processing", "Out for delivery", "Delivered"];

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders, loading, load } = useOrderStore();
  const order = orders.find((o) => o._id === id);

  useEffect(() => {
    if (orders.length === 0) void load();
  }, [orders.length, load]);

  if (!order) {
    return (
      <View style={styles.root}>
        <EmptyState icon="receipt-outline" title="Order not found" actionLabel="Back to orders" onAction={() => router.replace("/(tabs)/orders")} />
      </View>
    );
  }

  const stepIndex = STEPS.indexOf(order.status);
  const subtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const a = order.address;

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: 16, gap: 16 }} refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} colors={[colors.primary]} />}>
      <View style={styles.card}>
        <Text style={styles.label}>Order</Text>
        <Text style={styles.id}>#{order._id.slice(-8).toUpperCase()}</Text>
        <Text style={styles.muted}>{formatDate(order.date)}</Text>
        <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
          <StatusBadge label={order.status} />
          <StatusBadge label={order.payment ? "Paid" : "Payment pending"} tone={paymentTone(order.payment)} />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Tracking</Text>
        {STEPS.map((s, i) => (
          <View key={s} style={styles.step}>
            <View style={[styles.dot, i <= stepIndex && styles.dotDone]} />
            <Text style={[styles.stepText, i <= stepIndex && { color: colors.text, fontWeight: "700" }]}>{s}</Text>
          </View>
        ))}
        <Text style={styles.muted}>Pull down to refresh the status.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Items</Text>
        {order.items.map((i) => (
          <View key={i._id} style={styles.item}>
            <Image source={{ uri: imageUrl(i.image) }} style={styles.thumb} contentFit="cover" />
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName} numberOfLines={1}>{i.name}</Text>
              <Text style={styles.muted}>{formatPrice(i.price)} × {i.quantity}</Text>
            </View>
            <Text style={styles.itemName}>{formatPrice(i.price * i.quantity)}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        <View style={styles.sum}><Text style={styles.muted}>Subtotal</Text><Text>{formatPrice(subtotal)}</Text></View>
        <View style={styles.sum}><Text style={styles.muted}>Delivery fee</Text><Text>{formatPrice(order.amount - subtotal)}</Text></View>
        <View style={styles.sum}><Text style={styles.heading}>Total</Text><Text style={[styles.heading, { color: colors.primary }]}>{formatPrice(order.amount)}</Text></View>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Delivery address</Text>
        <Text style={styles.addr}>{a.firstName} {a.lastName}</Text>
        <Text style={styles.addr}>{a.street}</Text>
        <Text style={styles.addr}>{a.city}, {a.state} {a.zipcode}</Text>
        <Text style={styles.addr}>{a.country}</Text>
        <Text style={styles.addr}>{a.phone}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, borderWidth: 1, borderColor: colors.border, gap: 4 },
  label: { fontSize: font.sizes.xs, color: colors.textMuted, textTransform: "uppercase", fontWeight: "700", letterSpacing: 0.6 },
  id: { fontSize: font.sizes.xl, fontWeight: "800", color: colors.text },
  muted: { color: colors.textMuted, fontSize: font.sizes.sm },
  heading: { fontSize: font.sizes.lg, fontWeight: "800", color: colors.text, marginBottom: 4 },
  step: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: colors.border },
  dotDone: { backgroundColor: colors.primary },
  stepText: { color: colors.textFaint, fontSize: font.sizes.md },
  item: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
  thumb: { width: 48, height: 48, borderRadius: 10, backgroundColor: colors.border },
  itemName: { fontWeight: "700", color: colors.text, fontSize: font.sizes.md },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 8 },
  sum: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  addr: { color: colors.text, fontSize: font.sizes.md },
});
