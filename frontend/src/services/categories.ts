import { api } from "./api";
import type { Category, CategoryInput } from "../types/catalog";
export const categoriesApi = {
  list: async () =>
    (await api.get<{ success: boolean; data: Category[] }>("/categories")).data
      .data,
  create: async (data: CategoryInput) =>
    (await api.post<{ success: boolean; data: Category }>("/categories", data))
      .data.data,
  update: async (id: string, data: Partial<CategoryInput>) =>
    (
      await api.put<{ success: boolean; data: Category }>(
        `/categories/${id}`,
        data,
      )
    ).data.data,
  remove: async (id: string) =>
    (
      await api.delete<{ success: boolean; data: Category }>(
        `/categories/${id}`,
      )
    ).data.data,
};
