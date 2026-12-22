import { useEffect } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { colors } from "@/theme";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { useFoodStore } from "@/store/foodStore";
import { useOrderStore } from "@/store/orderStore";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const status = useAuthStore((s) => s.status);
  const hydrate = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  // Hide the native splash once we know whether a saved session exists.
  useEffect(() => {
    if (status !== "loading") void SplashScreen.hideAsync();
  }, [status]);

  // Load data after sign-in; wipe per-user state on sign-out so the next user never sees it.
  useEffect(() => {
    if (status === "authenticated") {
      void useFoodStore.getState().load();
      void useCartStore.getState().load();
    } else if (status === "guest") {
      useCartStore.getState().clearLocal();
      useOrderStore.getState().reset();
      useFoodStore.getState().reset();
    }
  }, [status]);

  if (status === "loading") return null;

  const authed = status === "authenticated";
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Protected guard={!authed}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={authed}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="food/[id]" options={{ headerShown: true, title: "", headerTransparent: true, headerTintColor: colors.text }} />
          <Stack.Screen name="checkout/index" options={{ headerShown: true, title: "Checkout", headerTintColor: colors.text, headerStyle: { backgroundColor: colors.background } }} />
          <Stack.Screen name="checkout/payment" options={{ headerShown: true, title: "Secure payment", headerTintColor: colors.text }} />
          <Stack.Screen name="orders/[id]" options={{ headerShown: true, title: "Order details", headerTintColor: colors.text, headerStyle: { backgroundColor: colors.background } }} />
        </Stack.Protected>
      </Stack>
    </SafeAreaProvider>
  );
}
