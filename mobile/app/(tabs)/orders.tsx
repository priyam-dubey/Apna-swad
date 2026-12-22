import { useEffect } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { Skeleton } from "@/components/Skeleton";
import { EmptyState, ErrorState } from "@/components/States";
import { StatusBadge, paymentTone } from "@/components/StatusBadge";
import { useOrderStore } from "@/store/orderStore";
import { colors, font, radius, shadow } from "@/theme";
import { formatDate, formatPrice } from "@/utils/format";

export default function OrdersScreen() {
  const { orders, loading, error, load } = useOrderStore();

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Screen>
      <Text style={styles.title}>My <Text style={{ color: colors.primary }}>Orders</Text></Text>
      {error && orders.length === 0 ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => o._id}
          contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 12, flexGrow: 1 }}
          refreshing={loading}
          onRefresh={() => void load()}
          ListEmptyComponent={
            loading ? (
              <View style={{ gap: 12 }}>{[0, 1, 2].map((i) => <Skeleton key={i} height={110} rounded={radius.lg} />)}</View>
            ) : (
              <EmptyState icon="bag-handle-outline" title="No orders yet" message="Go explore our menu!" actionLabel="Browse the menu" onAction={() => router.navigate("/(tabs)")} />
            )
          }
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => router.push({ pathname: "/orders/[id]", params: { id: item._id } })} accessibilityRole="button">
              <View style={styles.cardTop}>
                <Text style={styles.date}>{formatDate(item.date)}</Text>
                <Text style={styles.amount}>{formatPrice(item.amount)}</Text>
              </View>
              <Text style={styles.items} numberOfLines={2}>{item.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}</Text>
              <View style={styles.badges}>
                <StatusBadge label={item.status} />
                <StatusBadge label={item.payment ? "Paid" : "Payment pending"} tone={paymentTone(item.payment)} />
                <View style={{ flex: 1 }} />
                <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
              </View>
            </Pressable>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: font.sizes.xxl, fontWeight: "800", color: colors.text, padding: 16 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 14, gap: 8, ...shadow.card },
  cardTop: { flexDirection: "row", justifyContent: "space-between" },
  date: { color: colors.textMuted, fontSize: font.sizes.sm },
  amount: { fontWeight: "800", color: colors.text, fontSize: font.sizes.lg },
  items: { color: colors.text, fontSize: font.sizes.md },
  badges: { flexDirection: "row", alignItems: "center", gap: 8 },
});
