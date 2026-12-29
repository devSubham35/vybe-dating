import { z } from "zod";
import type { Mode } from "../types";
export const email = z.email("Enter a valid email address.").max(254);
export const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(128, "Use up to 128 characters.");
export const credentials = z.object({ email, password });
export const signup = credentials.extend({
  name: z
    .string()
    .trim()
    .min(2, "Enter at least 2 characters.")
    .max(50, "Use up to 50 characters."),
});
export const otp = z.string().regex(/^\d{6}$/, "Enter the six-digit code.");
export function authForm(mode: Mode) {
  const registration = mode === "register";
  const reset = mode === "reset-password";
  const requiresCode = mode === "verify" || mode === "recovery";
  return z
    .object({
      email,
      name: registration ? signup.shape.name : z.string(),
      password:
        registration || mode === "login" || mode === "reset-password"
          ? password
          : z.string(),
      confirmPassword: reset
        ? z.string().min(1, "Confirm your new password.")
        : z.string().optional(),
      otp: requiresCode ? otp : z.string(),
      consent: registration
        ? z
            .boolean()
            .refine(Boolean, "Confirm you’re 18 or older and accept the terms.")
        : z.boolean(),
    })
    .refine(
      (v) => !reset || !v.confirmPassword || v.password === v.confirmPassword,
      {
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      },
    );
}
