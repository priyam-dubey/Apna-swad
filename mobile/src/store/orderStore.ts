import { create } from "zustand";
import { errorMessage } from "@/services/api";
import { fetchMyOrders } from "@/services/orderService";
import type { Order } from "@/types";

interface OrderState {
  orders: Order[];
  loading: boolean;
  error: string | null;
  load: () => Promise<void>;
  reset: () => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  loading: false,
  error: null,
  load: async () => {
    if (get().loading) return;
    set({ loading: true, error: null });
    try {
      set({ orders: await fetchMyOrders() });
    } catch (e) {
      set({ error: errorMessage(e) });
    } finally {
      set({ loading: false });
    }
  },
  reset: () => set({ orders: [], loading: false, error: null }),
}));
