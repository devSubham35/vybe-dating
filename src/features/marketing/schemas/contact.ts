import { email } from "@/features/auth/schemas/auth";
import { z } from "zod";
export const contactForm = z.object({
  topic: z
    .enum(["Account", "Membership", "Feedback", "Safety"])
    .default("Account"),
  email,
  body: z
    .string()
    .trim()
    .min(5, "Write at least 5 characters.")
    .max(1500, "Use up to 1,500 characters."),
});
