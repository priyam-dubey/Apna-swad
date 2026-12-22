import { api } from "./api";
import { placeOrder } from "./orderService";
import type { ApiEnvelope, PlaceOrderRequest } from "@/types";

/**
 * Creates the (unpaid) order and returns the Stripe Checkout URL to open in the payment WebView.
 * The app never handles card data: Stripe's hosted page does.
 */
export const startCheckout = (req: PlaceOrderRequest): Promise<string> => placeOrder(req);

/**
 * POST /api/order/verify. Resolves true only when the backend confirms the payment.
 * `success: false` makes the backend delete the unpaid order.
 */
export const verifyPayment = async (orderId: string, success: boolean): Promise<boolean> => {
  const { data } = await api.post<ApiEnvelope>("/api/order/verify", {
    orderId,
    success: success ? "true" : "false",
  });
  return data.success === true;
};
