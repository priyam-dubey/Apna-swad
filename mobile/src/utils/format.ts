import { CURRENCY_SYMBOL, DELIVERY_FEE, getApiUrl } from "@/constants/config";
import type { CartMap, Food, OrderItem } from "@/types";

export const formatPrice = (value: number): string =>
  `${CURRENCY_SYMBOL}${Number.isInteger(value) ? value : value.toFixed(2)}`;

export const imageUrl = (image: string): string =>
  `${getApiUrl()}/images/${encodeURIComponent(image)}`;

export const formatDate = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

/** Foods in the cart with quantity > 0 and a matching food document. Unknown ids (deleted dishes) are dropped. */
export const cartLines = (cart: CartMap, foods: Food[]): OrderItem[] =>
  foods.filter((f) => (cart[f._id] ?? 0) > 0).map((f) => ({ ...f, quantity: cart[f._id] }));

export const subtotalOf = (lines: OrderItem[]): number =>
  lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

/** Same rule as the web app: no delivery fee on an empty cart. */
export const deliveryFeeFor = (subtotal: number): number => (subtotal > 0 ? DELIVERY_FEE : 0);

export const totalOf = (subtotal: number): number => subtotal + deliveryFeeFor(subtotal);

export const itemCount = (cart: CartMap): number =>
  Object.values(cart).reduce((n, q) => n + (q > 0 ? q : 0), 0);
