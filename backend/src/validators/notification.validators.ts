import { z } from "zod";
export const subscriptionInput = z
  .object({
    trackingToken: z.string().regex(/^[\da-f]{64}$/i),
    subscription: z
      .object({
        endpoint: z.string().url(),
        keys: z
          .object({ p256dh: z.string().min(1), auth: z.string().min(1) })
          .strict(),
      })
      .strict(),
  })
  .strict();
export const unsubscribeInput = z
  .object({
    trackingToken: z.string().regex(/^[\da-f]{64}$/i),
    endpoint: z.string().url(),
  })
  .strict();
export const trackingParam = z.object({
  trackingToken: z.string().regex(/^[\da-f]{64}$/i),
});
