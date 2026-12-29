import { z } from "zod";
import { target } from "@/features/likes/schemas/decision";
import { email, password } from "@/features/auth/schemas/auth";
export const alerts = z
  .strictObject({
    alerts: z.boolean(),
    phone: z
      .string()
      .refine(
        (v) => v === "" || /^[+0-9 ]{7,17}$/.test(v),
        "Use 7–17 characters with only digits, spaces or +.",
      ),
    contactEmail: z
      .string()
      .refine(
        (v) => v === "" || email.safeParse(v).success,
        "Enter a valid email address.",
      ),
    showOnline: z.boolean(),
    showDistance: z.boolean(),
    receipts: z.boolean(),
    matchAlerts: z.boolean(),
    messageAlerts: z.boolean(),
    likeAlerts: z.boolean(),
    news: z.boolean(),
    visible: z.boolean(),
  })
  .partial()
  .refine((x) => Object.keys(x).length > 0);
export const report = target.extend({
  reason: z.string().trim().min(4).max(500),
});
export const reasons = [
  "Fake profile",
  "Spam or scams",
  "Inappropriate behaviour",
  "Something else",
] as const;
export const reportForm = z
  .object({
    target: target.shape.target,
    reason: z.enum(reasons),
    details: z.string().trim().max(400, "Use up to 400 characters."),
  })
  .transform(({ target, reason, details }) => ({
    target,
    reason: details ? reason + " · " + details : reason,
  }))
  .pipe(report);
export const deleteForm = z.object({
  confirmation: z.literal("DELETE", { error: "Type DELETE to confirm." }),
  password,
});
