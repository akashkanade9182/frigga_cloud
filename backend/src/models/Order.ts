import { Schema, model } from "mongoose";
import { randomBytes } from "crypto";
const itemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);
const orderSchema = new Schema(
  {
    customerName: { type: String, required: true, trim: true },
    customerMobile: { type: String, required: true, trim: true },
    customerEmail: { type: String, trim: true, lowercase: true },
    tokenNumber: { type: String, required: true, unique: true },
    trackingToken: {
      type: String,
      required: true,
      unique: true,
      sparse: true,
      default: () => randomBytes(32).toString("hex"),
    },
    items: { type: [itemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, required: true, min: 0, default: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    appliedOfferId: { type: Schema.Types.ObjectId, ref: "Offer" },
    appliedOfferName: { type: String },
    paymentMethod: { type: String, enum: ["CASH", "ONLINE"], required: true },
    paymentStatus: { type: String, enum: ["PAID"], default: "PAID" },
    status: {
      type: String,
      enum: [
        "CONFIRMED",
        "PREPARING",
        "READY",
        "DELIVERED",
        "COMPLETED",
        "CANCELLED",
      ],
      default: "CONFIRMED",
    },
  },
  { timestamps: true },
);
orderSchema.index({ createdAt: -1 });
export default model("Order", orderSchema);
