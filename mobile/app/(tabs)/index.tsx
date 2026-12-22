import { useCallback, useMemo, useState } from "react";
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Brand } from "@/components/Brand";
import { CategoryChips } from "@/components/CategoryChips";
import { FeaturedCard } from "@/components/FeaturedCard";
import { FoodCard } from "@/components/FoodCard";
import { Screen } from "@/components/Screen";
import { SkeletonList } from "@/components/Skeleton";
import { EmptyState, ErrorState } from "@/components/States";
import { CATEGORIES } from "@/constants/config";
import { useCartStore } from "@/store/cartStore";
import { useFoodStore } from "@/store/foodStore";
import { colors, font } from "@/theme";

export default function HomeScreen() {
  const { foods, loading, error, loaded, load } = useFoodStore();
  const cart = useCartStore((s) => s.items);
  const add = useCartStore((s) => s.add);
  const remove = useCartStore((s) => s.remove);
  const [category, setCategory] = useState<string | null>(null);

  // Mongo ObjectIds begin with a creation timestamp, so the latest dishes sort last by _id.
  const featured = useMemo(() => [...foods].sort((a, b) => (a._id < b._id ? 1 : -1)).slice(0, 8), [foods]);
  const visible = useMemo(() => (category ? foods.filter((f) => f.category === category) : foods), [foods, category]);
  const onRefresh = useCallback(() => void load(), [load]);

  const header = (
    <View>
      <View style={styles.top}>
        <Brand />
      </View>
      <Pressable style={styles.search} onPress={() => router.push("/(tabs)/explore")} accessibilityRole="search" accessibilityLabel="Search dishes">
        <Ionicons name="search" size={18} color={colors.textFaint} />
        <Text style={styles.searchText}>Search for dishes, categories…</Text>
      </Pressable>

      <Text style={styles.heading}>What are you <Text style={{ color: colors.primary }}>craving</Text> today?</Text>
      <CategoryChips categories={CATEGORIES} selected={category} onSelect={setCategory} />

      {featured.length > 0 && !category ? (
        <View style={{ marginTop: 20 }}>
          <Text style={styles.section}>Featured · newest on the menu</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12, paddingVertical: 4 }}>
            {featured.map((f) => <FeaturedCard key={f._id} food={f} />)}
          </ScrollView>
        </View>
      ) : null}

      <Text style={[styles.section, { marginTop: 20 }]}>
        {category ? `${category} dishes` : "All dishes"} {loaded ? `(${visible.length})` : ""}
      </Text>
    </View>
  );

  return (
    <Screen>
      {error && !loaded ? (
        <ErrorState message={error} onRetry={onRefresh} />
      ) : (
        <FlatList
          data={loaded ? visible : []}
          keyExtractor={(f) => f._id}
          ListHeaderComponent={header}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          refreshControl={<RefreshControl refreshing={loading && loaded} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />}
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: 16 }}>
              <FoodCard food={item} quantity={cart[item._id] ?? 0} onAdd={add} onRemove={remove} />
            </View>
          )}
          ListEmptyComponent={
            loading || !loaded ? (
              <View style={{ paddingHorizontal: 16 }}><SkeletonList /></View>
            ) : (
              <EmptyState title="No dishes found" message={category ? "Nothing in this category yet." : "The menu is empty right now."} actionLabel={category ? "Show all dishes" : undefined} onAction={() => setCategory(null)} />
            )
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: 24 },
  top: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  search: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.surface, marginHorizontal: 16, paddingHorizontal: 14, height: 48, borderRadius: 14, borderWidth: 1, borderColor: colors.border },
  searchText: { color: colors.textFaint, fontSize: font.sizes.md },
  heading: { fontSize: font.sizes.xl, fontWeight: "800", color: colors.text, paddingHorizontal: 16, marginTop: 20, marginBottom: 12 },
  section: { fontSize: font.sizes.lg, fontWeight: "800", color: colors.text, paddingHorizontal: 16, marginBottom: 10 },
});
