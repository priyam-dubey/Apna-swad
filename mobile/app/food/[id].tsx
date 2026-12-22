import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/Button";
import { QuantityStepper } from "@/components/QuantityStepper";
import { EmptyState } from "@/components/States";
import { useCartStore } from "@/store/cartStore";
import { useFoodStore } from "@/store/foodStore";
import { colors, font, radius } from "@/theme";
import { formatPrice, imageUrl } from "@/utils/format";

export default function FoodDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const food = useFoodStore((s) => s.foods.find((f) => f._id === id));
  const inCart = useCartStore((s) => (id ? s.items[id] ?? 0 : 0));
  const add = useCartStore((s) => s.add);
  const [qty, setQty] = useState(1);
  const total = useMemo(() => (food ? food.price * qty : 0), [food, qty]);

  if (!food) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 56 }]}>
        <EmptyState title="Dish not found" message="It may have been removed from the menu." actionLabel="Back to menu" onAction={() => router.back()} />
      </View>
    );
  }

  const addToCart = () => {
    for (let i = 0; i < qty; i++) add(food._id);
    setQty(1);
    router.back();
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <Image source={{ uri: imageUrl(food.image) }} style={styles.image} contentFit="cover" transition={200} />
        <View style={styles.body}>
          <Text style={styles.category}>{food.category}</Text>
          <Text style={styles.name}>{food.name}</Text>
          <Text style={styles.price}>{formatPrice(food.price)}</Text>
          <Text style={styles.sectionTitle}>About this dish</Text>
          <Text style={styles.desc}>{food.description}</Text>
          {inCart > 0 ? <Text style={styles.inCart}>{inCart} already in your cart</Text> : null}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <QuantityStepper quantity={qty} onIncrement={() => setQty((q) => Math.min(q + 1, 20))} onDecrement={() => setQty((q) => Math.max(q - 1, 1))} />
        <Button title={`Add to cart · ${formatPrice(total)}`} onPress={addToCart} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  image: { width: "100%", height: 300, backgroundColor: colors.border },
  body: { padding: 20, marginTop: -24, backgroundColor: colors.background, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  category: { color: colors.primary, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.6, fontSize: font.sizes.sm },
  name: { fontSize: font.sizes.xxl, fontWeight: "800", color: colors.text, marginTop: 4 },
  price: { fontSize: font.sizes.xl, fontWeight: "800", color: colors.primary, marginTop: 6 },
  sectionTitle: { fontSize: font.sizes.lg, fontWeight: "700", color: colors.text, marginTop: 20 },
  desc: { fontSize: font.sizes.md, color: colors.textMuted, lineHeight: 22, marginTop: 6 },
  inCart: { marginTop: 16, color: colors.success, fontWeight: "600" },
  footer: { position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16, paddingTop: 12, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
});
