/**
 * @jest-environment node
 *
 * End-to-end test of the app's REAL service + store code against a running Apna Swad backend.
 * Skipped unless INTEGRATION_API_URL is set:
 *   INTEGRATION_API_URL=http://localhost:4000 npm test -- integration
 * The backend needs at least one food item. Stripe must be a test double (or test keys) that returns
 * a session whose `url` is the success_url; the redirect is then parsed exactly as the WebView does.
 */
import { api, ApiError } from "@/services/api";
import * as authService from "@/services/authService";
import { fetchFoods } from "@/services/foodService";
import { getCart } from "@/services/cartService";
import { fetchMyOrders } from "@/services/orderService";
import { startCheckout, verifyPayment } from "@/services/paymentService";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { cartLines, subtotalOf, totalOf } from "@/utils/format";
import { parsePaymentRedirect } from "@/utils/payment";
import type { Address } from "@/types";

jest.mock("expo-secure-store", () => {
  const mem = new Map<string, string>();
  return {
    setItemAsync: async (k: string, v: string) => void mem.set(k, v),
    getItemAsync: async (k: string) => mem.get(k) ?? null,
    deleteItemAsync: async (k: string) => void mem.delete(k),
  };
});

const URL_ = process.env.INTEGRATION_API_URL;
const d = URL_ ? describe : describe.skip;
const address: Address = { firstName: "Test", lastName: "User", email: "t@example.com", street: "1 Test Road", city: "Patna", state: "Bihar", zipcode: "800001", country: "India", phone: "+91 9876543210" };
const email = `mobile_${Date.now()}@example.com`;
const settle = () => new Promise((r) => setTimeout(r, 300));

d("mobile app against the real backend", () => {
  beforeAll(() => { process.env.EXPO_PUBLIC_API_URL = URL_; });

  it("registers, rejects duplicates, logs in, rejects a wrong password", async () => {
    await useAuthStore.getState().signUp("Mobile Tester", email, "password123");
    expect(useAuthStore.getState().status).toBe("authenticated");
    await expect(authService.register("Again", email, "password123")).rejects.toThrow(/already exists/i);
    await useAuthStore.getState().signOut();
    expect(useAuthStore.getState().token).toBeNull();
    await expect(authService.login(email, "wrongpass1")).rejects.toThrow(/invalid credentials/i);
    await useAuthStore.getState().signIn(email, "password123");
    expect(useAuthStore.getState().user).toMatchObject({ email, role: "user" });
  });

  it("loads the menu with the real response shape", async () => {
    const foods = await fetchFoods();
    expect(foods.length).toBeGreaterThan(0);
    expect(foods[0]).toEqual(expect.objectContaining({ _id: expect.any(String), name: expect.any(String), price: expect.any(Number), image: expect.any(String), category: expect.any(String) }));
    const img = await api.get(`/images/${encodeURIComponent(foods[0].image)}`, { responseType: "arraybuffer" });
    expect(img.status).toBe(200);
  });

  it("keeps the server cart exact under rapid taps (queued requests)", async () => {
    const [food] = await fetchFoods();
    useCartStore.setState({ items: {} });
    for (let i = 0; i < 12; i++) useCartStore.getState().add(food._id);
    await settle(); await settle();
    expect((await getCart())[food._id]).toBe(12); // un-queued, the backend lost ~half of these
    for (let i = 0; i < 2; i++) useCartStore.getState().remove(food._id);
    await settle();
    expect((await getCart())[food._id]).toBe(10);
    for (let i = 0; i < 10; i++) useCartStore.getState().remove(food._id);
    await settle(); await settle();
    expect(await getCart()).toEqual({});
  });

  it("checks out: amount, items, payment confirmation, cart emptied, order visible", async () => {
    const foods = await fetchFoods();
    const [a, b] = foods;
    useCartStore.setState({ items: {} });
    const s = useCartStore.getState();
    s.add(a._id); s.add(a._id); s.add(b._id);
    await settle(); await settle();
    const cart = await getCart();
    const lines = cartLines(cart, foods);
    const total = totalOf(subtotalOf(lines));
    expect(total).toBe(a.price * 2 + b.price + 2);

    const sessionUrl = await startCheckout({ items: lines, amount: total, address });
    expect(await getCart()).toEqual({}); // backend empties the cart on place

    const redirect = parsePaymentRedirect(sessionUrl);
    expect(redirect).toMatchObject({ success: true });
    expect(await verifyPayment(redirect!.orderId, true)).toBe(true);

    const orders = await fetchMyOrders();
    const order = orders.find((o) => o._id === redirect!.orderId)!;
    expect(order).toMatchObject({ amount: total, payment: true, status: "Food Processing" });
    expect(order.items.map((i) => [i._id, i.quantity]).sort()).toEqual([[a._id, 2], [b._id, 1]].sort());
    expect(order.address.phone).toBe(address.phone);
  });

  it("cancelled payment deletes the order and restore() rebuilds the cart", async () => {
    const foods = await fetchFoods();
    const [a] = foods;
    useCartStore.setState({ items: {} });
    useCartStore.getState().add(a._id); useCartStore.getState().add(a._id);
    await settle(); await settle();
    const lines = cartLines(await getCart(), foods);
    const before = (await fetchMyOrders()).length;

    const sessionUrl = await startCheckout({ items: lines, amount: totalOf(subtotalOf(lines)), address });
    const orderId = parsePaymentRedirect(sessionUrl)!.orderId;
    const cancelRedirect = parsePaymentRedirect(sessionUrl.replace("success=true", "success=false"))!; // what Stripe's cancel_url produces
    expect(await verifyPayment(cancelRedirect.orderId, false)).toBe(false);
    expect((await fetchMyOrders()).some((o) => o._id === orderId)).toBe(false);
    expect((await fetchMyOrders()).length).toBe(before);

    await useCartStore.getState().restore(lines);
    expect(await getCart()).toEqual({ [a._id]: 2 });
  });

  it("returns 401 + signs out on a bad token", async () => {
    useAuthStore.setState({ token: "not.a.jwt" });
    const err = await fetchMyOrders().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).status).toBe(401);
    await settle();
    expect(useAuthStore.getState().status).toBe("guest");
  });

  it("reports an unreachable server as a network error", async () => {
    const prev = process.env.EXPO_PUBLIC_API_URL;
    process.env.EXPO_PUBLIC_API_URL = "http://127.0.0.1:1";
    const err = await api.get("/api/food/list").catch((e: unknown) => e);
    process.env.EXPO_PUBLIC_API_URL = prev;
    expect((err as ApiError).isNetwork).toBe(true);
  });
});
