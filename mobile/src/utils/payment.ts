export interface PaymentRedirect {
  success: boolean;
  orderId: string;
}

/**
 * The backend builds Stripe's success/cancel URLs as
 *   `${FRONTEND_URL}/verify?success=true|false&orderId=<id>`.
 * The payment WebView watches navigation and, when it sees that path, hands the
 * result to the app instead of loading the website. Returns null for any other URL.
 */
export const parsePaymentRedirect = (url: string): PaymentRedirect | null => {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (!/\/verify\/?$/.test(parsed.pathname)) return null;
  const success = parsed.searchParams.get("success");
  const orderId = parsed.searchParams.get("orderId");
  if (!orderId || (success !== "true" && success !== "false")) return null;
  return { success: success === "true", orderId };
};
