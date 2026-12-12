import { randomInt } from "crypto";
import mongoose from "mongoose";
import Order from "../models/Order";
import Product from "../models/Product";
import Offer from "../models/Offer";
import { ApiError } from "../utils/ApiError";
type CreateData = {
  customerName: string;
  customerMobile: string;
  customerEmail?: string;
  items: { productId: string; quantity: number }[];
  offerId?: string;
  paymentMethod: "CASH" | "ONLINE";
};
export async function createOrder(input: CreateData) {
  const ids = [...new Set(input.items.map((i) => i.productId))],
    products = await Product.find({ _id: { $in: ids } });
  if (products.length !== ids.length)
    throw new ApiError(404, "One or more products were not found");
  const byId = new Map(products.map((p) => [String(p._id), p]));
  const items = input.items.map((i) => {
    const p = byId.get(i.productId)!;
    if (!p.isAvailable)
      throw new ApiError(400, `Product ${p.name} is unavailable`);
    const quantity = i.quantity,
      unitPrice = Number(p.price);
    return {
      productId: p._id,
      productName: p.name,
      unitPrice,
      quantity,
      subtotal: Math.round(unitPrice * quantity * 100) / 100,
    };
  });
  const subtotal =
    Math.round(items.reduce((sum, i) => sum + i.subtotal, 0) * 100) / 100;
  let discountAmount = 0,
    appliedOfferId: mongoose.Types.ObjectId | undefined,
    appliedOfferName: string | undefined;
  if (input.offerId) {
    const offer = await Offer.findById(input.offerId);
    const now = new Date();
    if (
      !offer ||
      !offer.isActive ||
      offer.startDate > now ||
      offer.endDate < now
    )
      throw new ApiError(
        400,
        "Offer is not active or outside its validity period",
      );
    if (subtotal < offer.minimumOrderAmount)
      throw new ApiError(
        400,
        `Order subtotal does not meet the offer minimum of ${offer.minimumOrderAmount}`,
      );
    discountAmount =
      offer.discountType === "PERCENTAGE"
        ? (subtotal * offer.discountValue) / 100
        : offer.discountValue;
    discountAmount = Math.min(subtotal, Math.round(discountAmount * 100) / 100);
    appliedOfferId = offer._id;
    appliedOfferName = offer.name;
  }
  const totalAmount = Math.max(
    0,
    Math.round((subtotal - discountAmount) * 100) / 100,
  );
  for (let attempt = 0; attempt < 5; attempt++) {
    const tokenNumber = `${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${randomInt(1000, 10000)}`;
    try {
      return await Order.create({
        customerName: input.customerName,
        customerMobile: input.customerMobile,
        customerEmail: input.customerEmail,
        tokenNumber,
        items,
        subtotal,
        discountAmount,
        totalAmount,
        appliedOfferId,
        appliedOfferName,
        paymentMethod: input.paymentMethod,
        paymentStatus: "PAID",
        status: "CONFIRMED",
      });
    } catch (e) {
      if ((e as { code?: number }).code !== 11000) throw e;
    }
  }
  throw new ApiError(
    503,
    "Could not generate a unique order token; please retry",
  );
}
export async function listOrders(q: {
  search?: string;
  status?: string;
  page: number;
  limit: number;
}) {
  const filter: Record<string, unknown> = {};
  if (q.status) filter.status = q.status;
  if (q.search)
    filter.$or = [
      { tokenNumber: { $regex: q.search, $options: "i" } },
      { customerName: { $regex: q.search, $options: "i" } },
      { customerMobile: { $regex: q.search, $options: "i" } },
    ];
  const [items, total] = await Promise.all([
    Order.find(filter)
      .select("-trackingToken")
      .sort({ createdAt: -1 })
      .skip((q.page - 1) * q.limit)
      .limit(q.limit),
    Order.countDocuments(filter),
  ]);
  return {
    items,
    pagination: {
      page: q.page,
      limit: q.limit,
      total,
      pages: Math.ceil(total / q.limit),
    },
  };
}
export async function getOrderOverview(startDate: Date, endDate: Date) {
  const dayFilter = { createdAt: { $gte: startDate, $lt: endDate } };
  const [dayStats, paymentTotals, popularProducts, recentOrders] =
    await Promise.all([
      Order.aggregate([
        { $match: dayFilter },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            todaySales: {
              $sum: {
                $cond: [{ $ne: ["$status", "CANCELLED"] }, "$totalAmount", 0],
              },
            },
            pendingOrders: {
              $sum: {
                $cond: [{ $in: ["$status", ["CONFIRMED", "PREPARING"]] }, 1, 0],
              },
            },
            completedOrders: {
              $sum: {
                $cond: [{ $in: ["$status", ["COMPLETED", "DELIVERED"]] }, 1, 0],
              },
            },
          },
        },
      ]),
      Order.aggregate([
        { $match: { ...dayFilter, status: { $ne: "CANCELLED" } } },
        { $group: { _id: "$paymentMethod", amount: { $sum: "$totalAmount" } } },
      ]),
      Order.aggregate([
        { $match: { ...dayFilter, status: { $ne: "CANCELLED" } } },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.productId",
            name: { $first: "$items.productName" },
            quantity: { $sum: "$items.quantity" },
          },
        },
        { $sort: { quantity: -1 } },
        { $limit: 5 },
      ]),
      Order.find().select("-trackingToken").sort({ createdAt: -1 }).limit(6),
    ]);
  const stats = dayStats[0] ?? {
    totalOrders: 0,
    todaySales: 0,
    pendingOrders: 0,
    completedOrders: 0,
  };
  return {
    stats: {
      totalOrders: stats.totalOrders,
      todaySales: stats.todaySales,
      pendingOrders: stats.pendingOrders,
      completedOrders: stats.completedOrders,
    },
    paymentTotals: Object.fromEntries(
      paymentTotals.map((p: { _id: string; amount: number }) => [
        p._id,
        p.amount,
      ]),
    ),
    popularProducts: popularProducts.map(
      (p: { _id: unknown; name: string; quantity: number }) => ({
        productId: String(p._id),
        name: p.name,
        quantity: p.quantity,
      }),
    ),
    recentOrders,
  };
}
export async function getOrder(id: string) {
  const order = await Order.findById(id).select("-trackingToken");
  if (!order) throw new ApiError(404, "Order not found");
  return order;
}
const allowed: Record<string, string[]> = {
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["DELIVERED", "COMPLETED"],
  DELIVERED: [],
  COMPLETED: [],
  CANCELLED: [],
};
export async function updateOrderStatus(id: string, status: string) {
  const order = await Order.findById(id);
  if (!order) throw new ApiError(404, "Order not found");
  if (!allowed[order.status].includes(status))
    throw new ApiError(
      400,
      `Cannot change order status from ${order.status} to ${status}`,
    );
  order.status = status as typeof order.status;
  await order.save();
  return order;
}
