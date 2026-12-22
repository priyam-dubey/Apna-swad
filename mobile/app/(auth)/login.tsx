import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SafeAreaView } from "react-native-safe-area-context";
import { Brand } from "@/components/Brand";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { isApiConfigured } from "@/constants/config";
import { errorMessage } from "@/services/api";
import { useAuthStore } from "@/store/authStore";
import { colors, font } from "@/theme";
import { loginSchema, type LoginForm } from "@/utils/validation";

export default function LoginScreen() {
  const signIn = useAuthStore((s) => s.signIn);
  const [serverError, setServerError] = useState<string | null>(null);
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setServerError(null);
    try {
      await signIn(email, password);
    } catch (e) {
      setServerError(errorMessage(e));
    }
  });

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Brand size={26} />
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to continue ordering</Text>

          {!isApiConfigured() ? (
            <Text style={styles.banner}>EXPO_PUBLIC_API_URL is not set. See mobile/README.md.</Text>
          ) : null}
          {serverError ? <Text style={styles.banner}>{serverError}</Text> : null}

          <View style={{ marginTop: 20 }}>
            <Controller control={control} name="email" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Email" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.email?.message}
                keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder="you@example.com" editable={!isSubmitting} />
            )} />
            <Controller control={control} name="password" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Password" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.password?.message}
                secure autoComplete="password" placeholder="••••••••" editable={!isSubmitting} onSubmitEditing={() => void onSubmit()} />
            )} />
            <Button title="Sign In" onPress={() => void onSubmit()} loading={isSubmitting} />
          </View>

          <Text style={styles.switch}>
            New here? <Link href="/(auth)/register" style={styles.link}>Create an account</Link>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 24, paddingTop: 48, flexGrow: 1 },
  title: { fontSize: font.sizes.xxl, fontWeight: "800", color: colors.text, marginTop: 36 },
  subtitle: { fontSize: font.sizes.md, color: colors.textMuted, marginTop: 4 },
  banner: { backgroundColor: colors.dangerSoft, color: colors.danger, padding: 12, borderRadius: 10, marginTop: 16, overflow: "hidden" },
  switch: { textAlign: "center", marginTop: 24, color: colors.textMuted, fontSize: font.sizes.md },
  link: { color: colors.primary, fontWeight: "700" },
});
