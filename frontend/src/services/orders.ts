import { api } from "./api";
import type {
  Order,
  OrderOverview,
  OrderPage,
  OrderStatus,
  PaymentMethod,
} from "../types/order";
export interface CreateOrder {
  customerName: string;
  customerMobile: string;
  customerEmail?: string;
  items: { productId: string; quantity: number }[];
  offerId?: string;
  paymentMethod: PaymentMethod;
}
export const ordersApi = {
  create: async (data: CreateOrder) =>
    (await api.post<{ success: boolean; data: Order }>("/orders", data)).data
      .data,
  list: async (
    params: {
      search?: string;
      status?: OrderStatus;
      page?: number;
      limit?: number;
    } = {},
  ) =>
    (
      await api.get<{ success: boolean; data: OrderPage }>("/orders", {
        params,
      })
    ).data.data,
  overview: async (startDate: string, endDate: string) =>
    (
      await api.get<{ success: boolean; data: OrderOverview }>(
        "/orders/overview",
        { params: { startDate, endDate } },
      )
    ).data.data,
  get: async (id: string) =>
    (await api.get<{ success: boolean; data: Order }>(`/orders/${id}`)).data
      .data,
  updateStatus: async (id: string, status: OrderStatus) =>
    (
      await api.patch<{ success: boolean; data: Order }>(
        `/orders/${id}/status`,
        { status },
      )
    ).data.data,
};
