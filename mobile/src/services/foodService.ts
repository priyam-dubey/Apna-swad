import { api, ApiError } from "./api";
import type { Food, FoodListResponse } from "@/types";

export const fetchFoods = async (): Promise<Food[]> => {
  const { data } = await api.get<FoodListResponse>("/api/food/list");
  if (!data.success || !data.data) throw new ApiError(data.message ?? "Could not load the menu.");
  return data.data;
};
