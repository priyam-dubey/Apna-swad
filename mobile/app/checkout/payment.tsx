import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams, usePreventRemove } from "expo-router";
import { WebView, type WebViewNavigation } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/Button";
import { errorMessage } from "@/services/api";
import { verifyPayment } from "@/services/paymentService";
import { useCartStore } from "@/store/cartStore";
import { useCheckoutStore } from "@/store/checkoutStore";
import { useOrderStore } from "@/store/orderStore";
import { colors, font } from "@/theme";
import { parsePaymentRedirect, type PaymentRedirect } from "@/utils/payment";

type Phase = "paying" | "verifying" | "paid" | "cancelled" | "error";

export default function PaymentScreen() {
  const { url } = useLocalSearchParams<{ url: string }>();
  const [phase, setPhase] = useState<Phase>("paying");
  const [message, setMessage] = useState("");
  const [pageLoading, setPageLoading] = useState(true);
  const redirect = useRef<PaymentRedirect | null>(null);
  const settled = useRef(false); // true once Stripe has redirected us (paid or cancelled)

  const restoreCart = useCallback(async () => {
    const lines = useCheckoutStore.getState().lines;
    useCheckoutStore.getState().end();
    try {
      if (lines.length > 0) await useCartStore.getState().restore(lines);
    } catch {
      /* cart can be rebuilt manually; nothing more to do */
    }
  }, []);

  const runVerification = useCallback(async (r: PaymentRedirect) => {
    setPhase("verifying");
    try {
      const confirmed = await verifyPayment(r.orderId, r.success);
      if (r.success && confirmed) {
        useCheckoutStore.getState().end();
        void useCartStore.getState().load();
        void useOrderStore.getState().load();
        setPhase("paid");
      } else if (!r.success) {
        // Backend deleted the unpaid order. Give the user their cart back.
        await restoreCart();
        setPhase("cancelled");
      } else {
        setMessage("We could not confirm your payment. If you were charged, contact support with your order time.");
        setPhase("error");
      }
    } catch (e) {
      setMessage(errorMessage(e));
      setPhase("error");
    }
  }, [restoreCart]);

  const onRedirect = useCallback((target: string): boolean => {
    const r = parsePaymentRedirect(target);
    if (!r) return false;
    if (!settled.current) {
      settled.current = true;
      redirect.current = r;
      void runVerification(r);
    }
    return true;
  }, [runVerification]);

  // Confirm before abandoning an unfinished payment; restore the cart if the user leaves.
  const disableRef = useRef<() => void>(() => {});
  const disablePrevention = usePreventRemove(phase === "paying", ({ repeat }) => {
    Alert.alert("Leave payment?", "Your order will not be completed.", [
      { text: "Keep paying", style: "cancel" },
      {
        text: "Leave",
        style: "destructive",
        onPress: () => {
          settled.current = true;
          void restoreCart();
          disableRef.current();
          repeat();
        },
      },
    ]);
  });

  useEffect(() => {
    disableRef.current = disablePrevention;
  }, [disablePrevention]);

  const handleNavChange = (nav: WebViewNavigation): void => {
    onRedirect(nav.url);
  };

  if (!url) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Payment link missing</Text>
        <Button title="Back to cart" onPress={() => router.replace("/(tabs)/cart")} style={styles.btn} />
      </View>
    );
  }

  if (phase === "paying") {
    return (
      <View style={{ flex: 1 }}>
        <WebView
          source={{ uri: url }}
          onShouldStartLoadWithRequest={(req) => !onRedirect(req.url)}
          onNavigationStateChange={handleNavChange}
          onLoadEnd={() => setPageLoading(false)}
          startInLoadingState
          javaScriptEnabled
          domStorageEnabled
          setSupportMultipleWindows={false}
        />
        {pageLoading ? <ActivityIndicator style={styles.spinner} color={colors.primary} /> : null}
      </View>
    );
  }

  if (phase === "verifying") {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.title}>Confirming your payment…</Text>
        <Text style={styles.sub}>Please don&apos;t close the app.</Text>
      </View>
    );
  }

  if (phase === "paid") {
    return (
      <View style={styles.center}>
        <Ionicons name="checkmark-circle" size={84} color={colors.success} />
        <Text style={styles.title}>Order placed!</Text>
        <Text style={styles.sub}>Payment confirmed. The restaurant is preparing your food.</Text>
        <Button title="View my orders" onPress={() => router.replace("/(tabs)/orders")} style={styles.btn} />
      </View>
    );
  }

  if (phase === "cancelled") {
    return (
      <View style={styles.center}>
        <Ionicons name="close-circle" size={84} color={colors.danger} />
        <Text style={styles.title}>Payment cancelled</Text>
        <Text style={styles.sub}>You were not charged. Your items are back in your cart.</Text>
        <Button title="Back to cart" onPress={() => router.replace("/(tabs)/cart")} style={styles.btn} />
      </View>
    );
  }

  return (
    <View style={styles.center}>
      <Ionicons name="alert-circle" size={84} color={colors.warning} />
      <Text style={styles.title}>Could not confirm payment</Text>
      <Text style={styles.sub}>{message}</Text>
      <Button title="Try again" onPress={() => redirect.current && void runVerification(redirect.current)} style={styles.btn} />
      <Button title="Check my orders" variant="outline" onPress={() => router.replace("/(tabs)/orders")} style={styles.btn} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, backgroundColor: colors.background, gap: 8 },
  title: { fontSize: font.sizes.xl, fontWeight: "800", color: colors.text, textAlign: "center", marginTop: 12 },
  sub: { fontSize: font.sizes.md, color: colors.textMuted, textAlign: "center" },
  btn: { alignSelf: "stretch", marginTop: 12 },
  spinner: { position: "absolute", top: "45%", alignSelf: "center" },
});
