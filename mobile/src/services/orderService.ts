import { api, ApiError } from "./api";
import type {
  Order,
  OrdersResponse,
  PlaceOrderRequest,
  PlaceOrderResponse,
} from "@/types";

/** POST /api/order/userorders -> the signed-in user's orders, newest first. */
export const fetchMyOrders = async (): Promise<Order[]> => {
  const { data } = await api.post<OrdersResponse>("/api/order/userorders", {});
  if (!data.success || !data.data) throw new ApiError(data.message ?? "Could not load your orders.");
  return data.data;
};

/**
 * POST /api/order/place -> creates an unpaid order and a Stripe Checkout session.
 * NOTE: the backend also clears the server-side cart at this point.
 */
export const placeOrder = async (req: PlaceOrderRequest): Promise<string> => {
  const { data } = await api.post<PlaceOrderResponse>("/api/order/place", req);
  if (!data.success || !data.session_url) {
    throw new ApiError(data.message ?? "Could not start the payment. Please try again.");
  }
  return data.session_url;
};
