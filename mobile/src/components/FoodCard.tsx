import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { colors, font, radius, shadow } from "@/theme";
import { formatPrice, imageUrl } from "@/utils/format";
import type { Food } from "@/types";
import { QuantityStepper } from "./QuantityStepper";

interface Props {
  food: Food;
  quantity: number;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
}

function FoodCardBase({ food, quantity, onAdd, onRemove }: Props) {
  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push({ pathname: "/food/[id]", params: { id: food._id } })}
      accessibilityRole="button"
      accessibilityLabel={`${food.name}, ${formatPrice(food.price)}`}
    >
      <Image source={{ uri: imageUrl(food.image) }} style={styles.image} contentFit="cover" transition={200} />
      <View style={styles.body}>
        <Text style={styles.category}>{food.category}</Text>
        <Text style={styles.name} numberOfLines={1}>{food.name}</Text>
        <Text style={styles.desc} numberOfLines={2}>{food.description}</Text>
        <View style={styles.footer}>
          <Text style={styles.price}>{formatPrice(food.price)}</Text>
          {quantity > 0 ? (
            <QuantityStepper size="sm" quantity={quantity} onIncrement={() => onAdd(food._id)} onDecrement={() => onRemove(food._id)} />
          ) : (
            <Pressable style={styles.addBtn} onPress={() => onAdd(food._id)} accessibilityLabel={`Add ${food.name} to cart`} hitSlop={6}>
              <Ionicons name="add" size={22} color="#fff" />
            </Pressable>
          )}
        </View>
      </View>
    </Pressable>
  );
}

export const FoodCard = memo(FoodCardBase);

const styles = StyleSheet.create({
  card: { flexDirection: "row", backgroundColor: colors.surface, borderRadius: radius.lg, padding: 10, gap: 12, ...shadow.card },
  image: { width: 100, height: 100, borderRadius: radius.md, backgroundColor: colors.border },
  body: { flex: 1, justifyContent: "space-between" },
  category: { fontSize: font.sizes.xs, color: colors.primary, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  name: { fontSize: font.sizes.lg, fontWeight: "700", color: colors.text },
  desc: { fontSize: font.sizes.sm, color: colors.textMuted },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 4 },
  price: { fontSize: font.sizes.lg, fontWeight: "800", color: colors.text },
  addBtn: { width: 34, height: 34, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
});
