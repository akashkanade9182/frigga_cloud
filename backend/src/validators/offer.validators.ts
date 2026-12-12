import { z } from "zod";

const offerFields = {
  name: z.string().trim().min(1, "Offer name is required"),
  description: z.string().trim().optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.coerce.number().finite().gt(0),
  minimumOrderAmount: z.coerce.number().finite().min(0).optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  isActive: z.boolean().optional(),
};
export const offerInput = z
  .object(offerFields)
  .strict()
  .superRefine((v, ctx) => {
    if (v.discountType === "PERCENTAGE" && v.discountValue > 100)
      ctx.addIssue({
        code: "custom",
        path: ["discountValue"],
        message: "Percentage discount cannot exceed 100",
      });
    if (v.endDate <= v.startDate)
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date must be after start date",
      });
  });
export const offerUpdate = z
  .object({
    ...offerFields,
    name: offerFields.name.optional(),
    discountType: offerFields.discountType.optional(),
    discountValue: offerFields.discountValue.optional(),
    startDate: offerFields.startDate.optional(),
    endDate: offerFields.endDate.optional(),
  })
  .strict()
  .superRefine((v, ctx) => {
    if (
      v.discountType === "PERCENTAGE" &&
      v.discountValue !== undefined &&
      v.discountValue > 100
    )
      ctx.addIssue({
        code: "custom",
        path: ["discountValue"],
        message: "Percentage discount cannot exceed 100",
      });
    if (v.startDate && v.endDate && v.endDate <= v.startDate)
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date must be after start date",
      });
  });
export const offerQuery = z.object({
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});
