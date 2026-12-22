import { api, ApiError } from "./api";
import type { AuthResponse, UserRole } from "@/types";

const unwrap = (data: AuthResponse): { token: string; role: UserRole } => {
  if (!data.success || !data.token) {
    throw new ApiError(data.message ?? "Authentication failed.");
  }
  return { token: data.token, role: data.role ?? "user" };
};

export const login = async (email: string, password: string) => {
  const { data } = await api.post<AuthResponse>("/api/user/login", { email, password });
  return unwrap(data);
};

export const register = async (name: string, email: string, password: string) => {
  const { data } = await api.post<AuthResponse>("/api/user/register", { name, email, password });
  return unwrap(data);
};
