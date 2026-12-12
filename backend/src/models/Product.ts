import { Schema, model } from "mongoose";

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    imageUrl: { type: String, trim: true },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true },
);

productSchema.index({ name: "text" });
export default model("Product", productSchema);
