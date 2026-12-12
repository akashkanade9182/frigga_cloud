import { api } from "./api";
import type { Product, ProductInput, ProductList } from "../types/catalog";
export interface ProductFilters {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
  isAvailable?: boolean;
}
export const productsApi = {
  list: async (filters: ProductFilters = {}) => {
    const params = {
      ...filters,
      isAvailable:
        filters.isAvailable === undefined
          ? undefined
          : String(filters.isAvailable),
    };
    return (
      await api.get<{ success: boolean; data: ProductList }>("/products", {
        params,
      })
    ).data.data;
  },
  create: async (data: ProductInput) =>
    (await api.post<{ success: boolean; data: Product }>("/products", data))
      .data.data,
  update: async (id: string, data: Partial<ProductInput>) =>
    (
      await api.put<{ success: boolean; data: Product }>(
        `/products/${id}`,
        data,
      )
    ).data.data,
  remove: async (id: string) =>
    (await api.delete<{ success: boolean; data: Product }>(`/products/${id}`))
      .data.data,
};
