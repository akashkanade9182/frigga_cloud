export type OrderStatus =
  "CONFIRMED" | "PREPARING" | "READY" | "DELIVERED" | "COMPLETED" | "CANCELLED";
export type PaymentMethod = "CASH" | "ONLINE";
export interface OrderItem {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}
export interface Order {
  _id: string;
  tokenNumber: string;
  trackingToken: string;
  customerName: string;
  customerMobile: string;
  customerEmail?: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  appliedOfferId?: string;
  appliedOfferName?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: "PAID";
  status: OrderStatus;
  createdAt: string;
}
export interface OrderPage {
  items: Order[];
  pagination: { page: number; limit: number; total: number; pages: number };
}
export interface OrderOverview {
  stats: {
    totalOrders: number;
    todaySales: number;
    pendingOrders: number;
    completedOrders: number;
  };
  paymentTotals: Partial<Record<PaymentMethod, number>>;
  popularProducts: { productId: string; name: string; quantity: number }[];
  recentOrders: Order[];
}
