import { api } from "./api";
import type { Offer, OfferInput, OfferPage } from "../types/offer";
export const offersApi = {
  list: async (
    params: { search?: string; page?: number; limit?: number } = {},
  ) =>
    (
      await api.get<{ success: boolean; data: OfferPage }>("/offers", {
        params,
      })
    ).data.data,
  create: async (data: OfferInput) =>
    (await api.post<{ success: boolean; data: Offer }>("/offers", data)).data
      .data,
  update: async (id: string, data: Partial<OfferInput>) =>
    (await api.put<{ success: boolean; data: Offer }>(`/offers/${id}`, data))
      .data.data,
  deactivate: async (id: string) =>
    (await api.delete<{ success: boolean; data: Offer }>(`/offers/${id}`)).data
      .data,
};
