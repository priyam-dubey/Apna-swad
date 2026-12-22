import { api, ApiError } from "./api";
import type { ApiEnvelope, CartMap, CartResponse } from "@/types";

const assertOk = (data: ApiEnvelope, fallback: string) => {
  if (!data.success) throw new ApiError(data.message ?? fallback);
};

/** POST /api/cart/get -> the server-side cart of the token's user. */
export const getCart = async (): Promise<CartMap> => {
  const { data } = await api.post<CartResponse>("/api/cart/get", {});
  assertOk(data, "Could not load your cart.");
  return data.cartData ?? {};
};

/** Backend increments by exactly 1 per call. */
export const addToCart = async (itemId: string): Promise<void> => {
  const { data } = await api.post<ApiEnvelope>("/api/cart/add", { itemId });
  assertOk(data, "Could not add the item.");
};

/** Backend decrements by exactly 1 per call and drops the key at 0. */
export const removeFromCart = async (itemId: string): Promise<void> => {
  const { data } = await api.post<ApiEnvelope>("/api/cart/remove", { itemId });
  assertOk(data, "Could not remove the item.");
};
