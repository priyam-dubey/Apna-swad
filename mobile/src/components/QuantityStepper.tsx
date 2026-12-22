import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius } from "@/theme";

interface Props {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  size?: "sm" | "md";
}

export function QuantityStepper({ quantity, onIncrement, onDecrement, size = "md" }: Props) {
  const dim = size === "sm" ? 30 : 38;
  return (
    <View style={styles.row}>
      <Pressable
        onPress={onDecrement}
        accessibilityLabel="Decrease quantity"
        style={[styles.btn, { width: dim, height: dim }]}
        hitSlop={6}
      >
        <Ionicons name="remove" size={18} color={colors.primary} />
      </Pressable>
      <Text style={[styles.qty, { minWidth: dim }]}>{quantity}</Text>
      <Pressable
        onPress={onIncrement}
        accessibilityLabel="Increase quantity"
        style={[styles.btn, styles.btnFilled, { width: dim, height: dim }]}
        hitSlop={6}
      >
        <Ionicons name="add" size={18} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  btn: { borderRadius: radius.pill, borderWidth: 1.5, borderColor: colors.primary, alignItems: "center", justifyContent: "center" },
  btnFilled: { backgroundColor: colors.primary },
  qty: { textAlign: "center", fontWeight: "700", fontSize: 16, color: colors.text },
});
