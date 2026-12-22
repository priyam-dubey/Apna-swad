import { create } from "zustand";
import type { OrderItem } from "@/types";

/**
 * Items of the checkout currently in flight. The backend empties the server cart the moment the
 * order is created, so we keep the lines here to rebuild the cart if the payment is cancelled.
 */
interface CheckoutState {
  lines: OrderItem[];
  begin: (lines: OrderItem[]) => void;
  end: () => void;
}

export const useCheckoutStore = create<CheckoutState>((set) => ({
  lines: [],
  begin: (lines) => set({ lines }),
  end: () => set({ lines: [] }),
}));
