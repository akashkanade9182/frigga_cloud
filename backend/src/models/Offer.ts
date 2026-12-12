import { Schema, model } from "mongoose";

const offerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    discountType: {
      type: String,
      enum: ["PERCENTAGE", "FIXED"],
      required: true,
    },
    discountValue: { type: Number, required: true, min: 0 },
    minimumOrderAmount: { type: Number, default: 0, min: 0 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

offerSchema.pre("validate", function () {
  if (this.discountValue <= 0)
    this.invalidate("discountValue", "Discount value must be greater than 0");
  if (this.discountType === "PERCENTAGE" && this.discountValue > 100)
    this.invalidate("discountValue", "Percentage discount cannot exceed 100");
  if (this.minimumOrderAmount < 0)
    this.invalidate(
      "minimumOrderAmount",
      "Minimum order amount cannot be negative",
    );
  if (this.startDate && this.endDate && this.endDate <= this.startDate)
    this.invalidate("endDate", "End date must be after start date");
});

export default model("Offer", offerSchema);
