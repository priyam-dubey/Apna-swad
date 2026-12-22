import * as SecureStore from "expo-secure-store";
import type { SessionUser } from "@/types";

const TOKEN_KEY = "apna_swad_token";
const USER_KEY = "apna_swad_user";

export const saveSession = async (token: string, user: SessionUser): Promise<void> => {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
};

export const loadSession = async (): Promise<{ token: string; user: SessionUser } | null> => {
  try {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    const raw = await SecureStore.getItemAsync(USER_KEY);
    if (!token || !raw) return null;
    return { token, user: JSON.parse(raw) as SessionUser };
  } catch {
    return null;
  }
};

export const clearSession = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => {});
  await SecureStore.deleteItemAsync(USER_KEY).catch(() => {});
};
