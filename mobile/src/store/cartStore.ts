import { create } from "zustand";
import * as cartService from "@/services/cartService";
import type { CartMap, OrderItem } from "@/types";

/**
 * The server cart (user.cartData) is the source of truth and survives app restarts and re-installs.
 * The backend implements add/remove as read-modify-write, so concurrent requests lose updates.
 * We therefore (1) update the UI optimistically and (2) send requests strictly one at a time.
 * On any failure the cart is re-read from the server instead of guessing a rollback.
 */
interface CartState {
  items: CartMap;
  loading: boolean;
  error: string | null;
  load: () => Promise<void>;
  add: (id: string) => void;
  remove: (id: string) => void;
  /** Re-create a cart on the server (used after a cancelled payment, since placeOrder empties it). */
  restore: (lines: OrderItem[]) => Promise<void>;
  clearLocal: () => void;
}

let queue: Promise<unknown> = Promise.resolve();
const enqueue = <T,>(job: () => Promise<T>): Promise<T> => {
  const run = queue.then(job, job);
  queue = run.catch(() => undefined);
  return run;
};

export const useCartStore = create<CartState>((set, get) => {
  const resync = async () => {
    try {
      set({ items: await cartService.getCart() }); // keep any error message so the user sees why it was reverted
    } catch {
      /* keep optimistic state; next load() will correct it */
    }
  };

  const mutate = (id: string, delta: 1 | -1) => {
    const current = get().items[id] ?? 0;
    if (delta === -1 && current <= 0) return;
    const next = { ...get().items };
    if (current + delta <= 0) delete next[id];
    else next[id] = current + delta;
    set({ items: next });

    void enqueue(async () => {
      try {
        if (delta === 1) await cartService.addToCart(id);
        else await cartService.removeFromCart(id);
      } catch (e) {
        set({ error: e instanceof Error ? e.message : "Cart update failed." });
        await resync();
      }
    });
  };

  return {
    items: {},
    loading: false,
    error: null,
    load: async () => {
      set({ loading: true, error: null });
      try {
        await queue;
        set({ items: await cartService.getCart() });
      } catch (e) {
        set({ error: e instanceof Error ? e.message : "Could not load your cart." });
      } finally {
        set({ loading: false });
      }
    },
    add: (id) => mutate(id, 1),
    remove: (id) => mutate(id, -1),
    restore: (lines) =>
      enqueue(async () => {
        for (const line of lines) {
          for (let i = 0; i < line.quantity; i++) await cartService.addToCart(line._id);
        }
        await resync();
      }),
    clearLocal: () => set({ items: {}, error: null }),
  };
});
