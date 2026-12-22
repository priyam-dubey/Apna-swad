import type { ReactNode } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/theme";

/** Safe-area wrapper. `edges` excludes the bottom when a tab bar / footer already handles it. */
export function Screen({ children, style, bottom = false }: { children: ReactNode; style?: ViewStyle; bottom?: boolean }) {
  return (
    <SafeAreaView style={[styles.root, style]} edges={bottom ? ["top", "bottom"] : ["top"]}>
      <View style={styles.flex}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
});
