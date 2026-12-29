import { z } from "zod";
export const receipt = z.object({
  razorpay_order_id: z.string().max(100),
  razorpay_payment_id: z.string().max(100),
  razorpay_signature: z.string().length(64),
});
export const event = z.object({
  event: z.string(),
  payload: z.object({
    payment: z
      .object({ entity: z.object({ id: z.string(), order_id: z.string() }) })
      .optional(),
  }),
});
export const purchase = z.strictObject({
  plan: z.enum(["Plus", "Pro"]),
  months: z.union([z.literal(1), z.literal(12)]),
});
export const management = z.strictObject({
  action: z.enum(["boost", "cancel"]),
});
