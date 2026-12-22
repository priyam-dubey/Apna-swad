import { create } from "zustand";
import * as authService from "@/services/authService";
import { registerAuthHandlers } from "@/services/api";
import { clearSession, loadSession, saveSession } from "@/services/secureStorage";
import { buildSessionUser } from "@/services/userService";
import type { SessionUser } from "@/types";

type Status = "loading" | "authenticated" | "guest";

interface AuthState {
  status: Status;
  token: string | null;
  user: SessionUser | null;
  hydrate: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: "loading",
  token: null,
  user: null,

  hydrate: async () => {
    const session = await loadSession();
    if (session) set({ status: "authenticated", token: session.token, user: session.user });
    else set({ status: "guest", token: null, user: null });
  },

  signIn: async (email, password) => {
    const { token, role } = await authService.login(email, password);
    // The backend does not return the name on login, so keep any name we saved for this email.
    const previous = await loadSession();
    const known = previous?.user.email === email.trim().toLowerCase() ? previous.user.name : undefined;
    const user = buildSessionUser(email, role, known);
    await saveSession(token, user);
    set({ status: "authenticated", token, user });
  },

  signUp: async (name, email, password) => {
    const { token, role } = await authService.register(name, email, password);
    const user = buildSessionUser(email, role, name);
    await saveSession(token, user);
    set({ status: "authenticated", token, user });
  },

  signOut: async () => {
    await clearSession();
    set({ status: "guest", token: null, user: null });
  },
}));

registerAuthHandlers({
  getToken: () => useAuthStore.getState().token,
  onUnauthorized: () => {
    if (useAuthStore.getState().status === "authenticated") void useAuthStore.getState().signOut();
  },
});

export const isAuthenticated = (): boolean => useAuthStore.getState().status === "authenticated";
