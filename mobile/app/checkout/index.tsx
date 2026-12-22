import { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { EmptyState } from "@/components/States";
import { errorMessage } from "@/services/api";
import { startCheckout } from "@/services/paymentService";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { useCheckoutStore } from "@/store/checkoutStore";
import { useFoodStore } from "@/store/foodStore";
import { colors, font, radius } from "@/theme";
import { cartLines, deliveryFeeFor, formatPrice, subtotalOf, totalOf } from "@/utils/format";
import { addressSchema, type AddressForm } from "@/utils/validation";

type FieldName = keyof AddressForm;

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const cart = useCartStore((s) => s.items);
  const foods = useFoodStore((s) => s.foods);
  const [serverError, setServerError] = useState<string | null>(null);

  const lines = useMemo(() => cartLines(cart, foods), [cart, foods]);
  const subtotal = subtotalOf(lines);
  const delivery = deliveryFeeFor(subtotal);
  const total = totalOf(subtotal);

  const [firstName = "", ...rest] = (user?.name ?? "").split(" ");
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      firstName, lastName: rest.join(" "), email: user?.email ?? "",
      street: "", city: "", state: "", zipcode: "", country: "India", phone: "",
    },
  });

  const onSubmit = handleSubmit(async (address) => {
    setServerError(null);
    if (lines.length === 0) return;
    try {
      // Same payload the web app sends: full food documents + quantity, amount = subtotal + delivery.
      const sessionUrl = await startCheckout({ items: lines, amount: total, address });
      useCheckoutStore.getState().begin(lines);
      useCartStore.getState().clearLocal(); // backend has already emptied the server cart
      router.replace({ pathname: "/checkout/payment", params: { url: sessionUrl } });
    } catch (e) {
      setServerError(errorMessage(e));
    }
  });

  if (lines.length === 0) {
    return (
      <View style={styles.root}>
        <EmptyState icon="cart-outline" title="Your cart is empty" actionLabel="Back to cart" onAction={() => router.replace("/(tabs)/cart")} />
      </View>
    );
  }

  const field = (name: FieldName, label: string, extra: object = {}) => (
    <Controller key={name} control={control} name={name} render={({ field: { onChange, onBlur, value } }) => (
      <Input label={label} value={value} onChangeText={onChange} onBlur={onBlur} error={errors[name]?.message} editable={!isSubmitting} {...extra} />
    )} />
  );

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
        <Text style={styles.section}>Delivery information</Text>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>{field("firstName", "First name", { autoCapitalize: "words" })}</View>
          <View style={{ flex: 1 }}>{field("lastName", "Last name", { autoCapitalize: "words" })}</View>
        </View>
        {field("email", "Email", { keyboardType: "email-address", autoCapitalize: "none" })}
        {field("phone", "Phone number", { keyboardType: "phone-pad", placeholder: "+91 98765 43210" })}
        {field("street", "Street address", { autoCapitalize: "words" })}
        <View style={styles.row}>
          <View style={{ flex: 1 }}>{field("city", "City", { autoCapitalize: "words" })}</View>
          <View style={{ flex: 1 }}>{field("state", "State", { autoCapitalize: "words" })}</View>
        </View>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>{field("zipcode", "ZIP / PIN code", { keyboardType: "number-pad" })}</View>
          <View style={{ flex: 1 }}>{field("country", "Country", { autoCapitalize: "words" })}</View>
        </View>

        <Text style={styles.section}>Order summary</Text>
        <View style={styles.card}>
          {lines.map((l) => (
            <View key={l._id} style={styles.sumRow}>
              <Text style={styles.sumItem} numberOfLines={1}>{l.name} × {l.quantity}</Text>
              <Text style={styles.sumValue}>{formatPrice(l.price * l.quantity)}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.sumRow}><Text style={styles.sumLabel}>Subtotal</Text><Text style={styles.sumValue}>{formatPrice(subtotal)}</Text></View>
          <View style={styles.sumRow}><Text style={styles.sumLabel}>Delivery fee</Text><Text style={styles.sumValue}>{formatPrice(delivery)}</Text></View>
          <View style={styles.divider} />
          <View style={styles.sumRow}><Text style={styles.total}>Total</Text><Text style={[styles.total, { color: colors.primary }]}>{formatPrice(total)}</Text></View>
        </View>

        <Text style={styles.section}>Payment method</Text>
        <View style={[styles.card, styles.method]}>
          <Ionicons name="card-outline" size={24} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.methodTitle}>Card, UPI & more via Stripe</Text>
            <Text style={styles.methodSub}>You will pay on Stripe&apos;s secure page. Card details never touch this app.</Text>
          </View>
          <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
        </View>

        {serverError ? <Text style={styles.error}>{serverError}</Text> : null}
        <Button title={`Pay ${formatPrice(total)}`} onPress={() => void onSubmit()} loading={isSubmitting} style={{ marginTop: 16 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 16 },
  section: { fontSize: font.sizes.lg, fontWeight: "800", color: colors.text, marginTop: 8, marginBottom: 12 },
  row: { flexDirection: "row", gap: 12 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
  sumRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, gap: 12 },
  sumItem: { flex: 1, color: colors.text, fontSize: font.sizes.md },
  sumLabel: { color: colors.textMuted, fontSize: font.sizes.md },
  sumValue: { color: colors.text, fontSize: font.sizes.md },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 8 },
  total: { fontSize: font.sizes.lg, fontWeight: "800", color: colors.text },
  method: { flexDirection: "row", alignItems: "center", gap: 12, borderColor: colors.primary },
  methodTitle: { fontWeight: "700", color: colors.text, fontSize: font.sizes.md },
  methodSub: { color: colors.textMuted, fontSize: font.sizes.sm, marginTop: 2 },
  error: { backgroundColor: colors.dangerSoft, color: colors.danger, padding: 12, borderRadius: 10, marginTop: 12, overflow: "hidden" },
});
