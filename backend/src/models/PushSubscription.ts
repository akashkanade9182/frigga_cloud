import { Schema, model, Types } from "mongoose";
interface IPushSubscription {
  order: Types.ObjectId;
  endpoint: string;
  keys: { p256dh: string; auth: string };
  createdAt?: Date;
  updatedAt?: Date;
}
const pushSubscriptionSchema = new Schema(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    endpoint: { type: String, required: true },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true },
    },
  },
  { timestamps: true },
);
pushSubscriptionSchema.index({ order: 1, endpoint: 1 }, { unique: true });
export default model<IPushSubscription>(
  "PushSubscription",
  pushSubscriptionSchema,
);
