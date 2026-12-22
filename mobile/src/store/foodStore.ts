import { create } from "zustand";
import { errorMessage } from "@/services/api";
import { fetchFoods } from "@/services/foodService";
import type { Food } from "@/types";

interface FoodState {
  foods: Food[];
  loading: boolean;
  error: string | null;
  loaded: boolean;
  load: () => Promise<void>;
  reset: () => void;
}

export const useFoodStore = create<FoodState>((set, get) => ({
  foods: [],
  loading: false,
  error: null,
  loaded: false,
  load: async () => {
    if (get().loading) return;
    set({ loading: true, error: null });
    try {
      set({ foods: await fetchFoods(), loaded: true });
    } catch (e) {
      set({ error: errorMessage(e) });
    } finally {
      set({ loading: false });
    }
  },
  reset: () => set({ foods: [], loading: false, error: null, loaded: false }),
}));
