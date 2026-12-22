import { useMemo, useState } from "react";
import { FlatList, StyleSheet, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CategoryChips } from "@/components/CategoryChips";
import { FoodCard } from "@/components/FoodCard";
import { Screen } from "@/components/Screen";
import { SkeletonList } from "@/components/Skeleton";
import { EmptyState, ErrorState } from "@/components/States";
import { CATEGORIES } from "@/constants/config";
import { useCartStore } from "@/store/cartStore";
import { useFoodStore } from "@/store/foodStore";
import { colors, font } from "@/theme";

export default function ExploreScreen() {
  const { foods, loading, error, loaded, load } = useFoodStore();
  const cart = useCartStore((s) => s.items);
  const add = useCartStore((s) => s.add);
  const remove = useCartStore((s) => s.remove);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return foods.filter(
      (f) =>
        (!category || f.category === category) &&
        (!q || f.name.toLowerCase().includes(q) || f.description.toLowerCase().includes(q) || f.category.toLowerCase().includes(q)),
    );
  }, [foods, query, category]);

  return (
    <Screen>
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={colors.textFaint} />
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder="Search dishes…"
          placeholderTextColor={colors.textFaint}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Search dishes"
        />
        {query ? <Ionicons name="close-circle" size={18} color={colors.textFaint} onPress={() => setQuery("")} /> : null}
      </View>
      <CategoryChips categories={CATEGORIES} selected={category} onSelect={setCategory} />

      {error && !loaded ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : (
        <FlatList
          style={{ marginTop: 12 }}
          data={loaded ? results : []}
          keyExtractor={(f) => f._id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, gap: 12 }}
          refreshing={loading && loaded}
          onRefresh={() => void load()}
          renderItem={({ item }) => <FoodCard food={item} quantity={cart[item._id] ?? 0} onAdd={add} onRemove={remove} />}
          ListEmptyComponent={
            loading || !loaded ? <SkeletonList /> : (
              <EmptyState icon="search-outline" title="No matches" message="Try a different word or clear the category filter." />
            )
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchWrap: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.surface, margin: 16, paddingHorizontal: 14, height: 48, borderRadius: 14, borderWidth: 1, borderColor: colors.border },
  input: { flex: 1, fontSize: font.sizes.md, color: colors.text },
});
