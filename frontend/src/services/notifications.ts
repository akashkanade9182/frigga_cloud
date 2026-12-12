import { api } from "./api";
export interface PushSubscriptionPayload {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}
export interface TrackingOrder {
  tokenNumber: string;
  items: { productName: string; quantity: number }[];
  status:
    | "CONFIRMED"
    | "PREPARING"
    | "READY"
    | "DELIVERED"
    | "COMPLETED"
    | "CANCELLED";
  createdAt: string;
  updatedAt: string;
}
export interface CustomerNotification {
  event: string;
  tokenNumber: string;
  title: string;
  message: string;
  status: TrackingOrder["status"];
  timestamp: string;
  trackingToken: string;
}
export const notificationsApi = {
  track: async (token: string) =>
    (
      await api.get<{ success: boolean; data: TrackingOrder }>(
        `/notifications/orders/${token}`,
      )
    ).data.data,
  subscribe: async (
    trackingToken: string,
    subscription: PushSubscriptionPayload,
  ) =>
    (
      await api.post("/notifications/subscribe", {
        trackingToken,
        subscription,
      })
    ).data,
  unsubscribe: async (trackingToken: string, endpoint: string) =>
    (
      await api.delete("/notifications/subscribe", {
        data: { trackingToken, endpoint },
      })
    ).data,
};
