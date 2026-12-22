/** Flat delivery fee in rupees. Matches backend placeOrder (2 * 100 paise) and the web Cart/PlaceOrder pages. */
export const DELIVERY_FEE = 2;

export const CURRENCY_SYMBOL = "₹";

/** Categories offered by the web ExploreMenu / admin Add page. */
export const CATEGORIES = [
  "Salad",
  "Rolls",
  "Deserts",
  "Sandwich",
  "Cake",
  "Pure Veg",
  "Pasta",
  "Noodles",
] as const;

/** Resolved lazily so tests can set the env var; trailing slashes are stripped. */
export const getApiUrl = (): string =>
  (process.env.EXPO_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");

export const isApiConfigured = (): boolean => getApiUrl().length > 0;
