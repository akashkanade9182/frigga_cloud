import { z } from "zod";

const optionalText = z.string().trim().optional();
export const categoryInput = z
  .object({ name: z.string().trim().min(1), description: optionalText })
  .strict();
export const categoryUpdate = z
  .object({
    name: z.string().trim().min(1).optional(),
    description: optionalText,
  })
  .strict()
  .refine((v) => Object.keys(v).length > 0);
export const productInput = z
  .object({
    name: z.string().trim().min(1),
    description: optionalText,
    price: z.coerce.number().finite().min(0),
    category: z.string().min(1),
    imageUrl: optionalText,
    isAvailable: z.boolean().optional(),
  })
  .strict();
export const productUpdate = productInput
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0);
export const objectIdParam = z.object({
  id: z.string().regex(/^[\da-f]{24}$/i, "Invalid MongoDB ObjectId"),
});
export const productQuery = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  isAvailable: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});
