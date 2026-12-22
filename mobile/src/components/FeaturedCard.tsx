import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { colors, font, radius, shadow } from "@/theme";
import { formatPrice, imageUrl } from "@/utils/format";
import type { Food } from "@/types";

export function FeaturedCard({ food }: { food: Food }) {
  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push({ pathname: "/food/[id]", params: { id: food._id } })}
      accessibilityRole="button"
      accessibilityLabel={`${food.name}, ${formatPrice(food.price)}`}
    >
      <Image source={{ uri: imageUrl(food.image) }} style={styles.image} contentFit="cover" transition={200} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{food.name}</Text>
        <Text style={styles.price}>{formatPrice(food.price)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { width: 160, backgroundColor: colors.surface, borderRadius: radius.lg, overflow: "hidden", ...shadow.card },
  image: { width: "100%", height: 110, backgroundColor: colors.border },
  info: { padding: 10 },
  name: { fontSize: font.sizes.md, fontWeight: "700", color: colors.text },
  price: { fontSize: font.sizes.sm, color: colors.primary, fontWeight: "700", marginTop: 2 },
});
