import { z } from "zod";
export const createOrderInput = z
  .object({
    customerName: z.string().trim().min(1),
    customerMobile: z.string().trim().min(1),
    customerEmail: z.string().trim().email().optional(),
    items: z
      .array(
        z.object({
          productId: z.string().regex(/^[\da-f]{24}$/i),
          quantity: z.coerce.number().int().positive(),
        }),
      )
      .min(1),
    offerId: z
      .string()
      .regex(/^[\da-f]{24}$/i)
      .optional(),
    paymentMethod: z.enum(["CASH", "ONLINE"]),
  })
  .strict();
export const orderQuery = z.object({
  search: z.string().optional(),
  status: z
    .enum([
      "CONFIRMED",
      "PREPARING",
      "READY",
      "DELIVERED",
      "COMPLETED",
      "CANCELLED",
    ])
    .optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});
export const orderOverviewQuery = z
  .object({ startDate: z.coerce.date(), endDate: z.coerce.date() })
  .refine((value) => value.endDate > value.startDate, {
    path: ["endDate"],
    message: "End date must be after start date",
  });
export const statusInput = z
  .object({
    status: z.enum([
      "CONFIRMED",
      "PREPARING",
      "READY",
      "DELIVERED",
      "COMPLETED",
      "CANCELLED",
    ]),
  })
  .strict();
