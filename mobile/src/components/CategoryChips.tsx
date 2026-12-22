import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { colors, font, radius } from "@/theme";

interface Props {
  categories: readonly string[];
  selected: string | null;
  onSelect: (c: string | null) => void;
}

/** Tapping the active category again clears the filter (same behaviour as the web ExploreMenu). */
export function CategoryChips({ categories, selected, onSelect }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {categories.map((c) => {
        const active = c === selected;
        return (
          <Pressable
            key={c}
            onPress={() => onSelect(active ? null : c)}
            style={[styles.chip, active && styles.chipActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.text, active && styles.textActive]}>{c}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  text: { fontSize: font.sizes.sm, fontWeight: "600", color: colors.text },
  textActive: { color: "#fff" },
});
