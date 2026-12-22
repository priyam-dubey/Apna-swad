import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SafeAreaView } from "react-native-safe-area-context";
import { Brand } from "@/components/Brand";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { errorMessage } from "@/services/api";
import { useAuthStore } from "@/store/authStore";
import { colors, font } from "@/theme";
import { registerSchema, type RegisterForm } from "@/utils/validation";

export default function RegisterScreen() {
  const signUp = useAuthStore((s) => s.signUp);
  const [serverError, setServerError] = useState<string | null>(null);
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    setServerError(null);
    try {
      await signUp(name, email, password);
    } catch (e) {
      setServerError(errorMessage(e));
    }
  });

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Brand size={26} />
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Join us for great food</Text>
          {serverError ? <Text style={styles.banner}>{serverError}</Text> : null}

          <View style={{ marginTop: 20 }}>
            <Controller control={control} name="name" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Full name" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.name?.message}
                autoCapitalize="words" autoComplete="name" placeholder="Your name" editable={!isSubmitting} />
            )} />
            <Controller control={control} name="email" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Email" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.email?.message}
                keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder="you@example.com" editable={!isSubmitting} />
            )} />
            <Controller control={control} name="password" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Password" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.password?.message}
                secure autoComplete="new-password" placeholder="At least 8 characters" editable={!isSubmitting} />
            )} />
            <Controller control={control} name="confirmPassword" render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Confirm password" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.confirmPassword?.message}
                secure autoComplete="new-password" placeholder="Repeat password" editable={!isSubmitting} onSubmitEditing={() => void onSubmit()} />
            )} />
            <Button title="Create Account" onPress={() => void onSubmit()} loading={isSubmitting} />
          </View>

          <Text style={styles.switch}>
            Already have an account? <Link href="/(auth)/login" style={styles.link}>Sign in</Link>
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
