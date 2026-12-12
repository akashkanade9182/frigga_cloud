import type { Server } from "socket.io";
import webpush from "web-push";
import { env } from "../config/env";
import Order from "../models/Order";
import PushSubscription from "../models/PushSubscription";
import { ApiError } from "../utils/ApiError";

let vapidConfigured = false;
function configurePush() {
  if (!vapidConfigured && env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY) {
    webpush.setVapidDetails(
      env.VAPID_SUBJECT,
      env.VAPID_PUBLIC_KEY,
      env.VAPID_PRIVATE_KEY,
    );
    vapidConfigured = true;
  }
}
export async function saveSubscription(
  trackingToken: string,
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } },
) {
  const order = await Order.findOne({ trackingToken });
  if (!order) throw new ApiError(404, "Order tracking link not found");
  await PushSubscription.updateOne(
    { order: order._id, endpoint: subscription.endpoint },
    { $set: { keys: subscription.keys } },
    { upsert: true },
  );
  return { subscribed: true };
}
export async function removeSubscription(
  trackingToken: string,
  endpoint: string,
) {
  const order = await Order.findOne({ trackingToken });
  if (!order) throw new ApiError(404, "Order tracking link not found");
  await PushSubscription.deleteOne({ order: order._id, endpoint });
  return { removed: true };
}
export async function getTrackingOrder(trackingToken: string) {
  const order = await Order.findOne({ trackingToken }).select(
    "-_id tokenNumber items.productName items.quantity status createdAt updatedAt",
  );
  if (!order) throw new ApiError(404, "Order tracking link not found");
  return order;
}
const notificationText = (status: string, token: string) => ({
  title:
    status === "CONFIRMED"
      ? "Order confirmed"
      : status === "PREPARING"
        ? "Your order is being prepared"
        : "Your order is ready",
  message:
    status === "CONFIRMED"
      ? `Order ${token} has been confirmed.`
      : status === "PREPARING"
        ? `The kitchen has started preparing order ${token}.`
        : `Order ${token} is ready for collection.`,
});
export async function notifyCustomer(
  io: Server | undefined,
  order: {
    _id: unknown;
    trackingToken: string;
    tokenNumber: string;
    status: string;
  },
) {
  if (!["CONFIRMED", "PREPARING", "READY"].includes(order.status)) return;
  const text = notificationText(order.status, order.tokenNumber);
  const payload = {
    event: `ORDER_${order.status}`,
    tokenNumber: order.tokenNumber,
    title: text.title,
    message: text.message,
    status: order.status,
    timestamp: new Date().toISOString(),
    trackingToken: order.trackingToken,
  };
  io?.to(`tracking:${order.trackingToken}`).emit(
    "customer:notification",
    payload,
  );
  configurePush();
  if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) return;
  try {
    const subscriptions = await PushSubscription.find({
      order: order._id,
    } as any);
    await Promise.allSettled(
      subscriptions.map(async (saved) => {
        try {
          if (!saved.keys) return;
          await webpush.sendNotification(
            { endpoint: saved.endpoint, keys: saved.keys },
            JSON.stringify(payload),
          );
        } catch (error) {
          const statusCode = (error as { statusCode?: number }).statusCode;
          if (statusCode === 404 || statusCode === 410)
            await PushSubscription.deleteOne({ _id: saved.id });
          else console.error("Push notification delivery failed", error);
        }
      }),
    );
  } catch (error) {
    console.error("Could not load customer push subscriptions", error);
  }
}
