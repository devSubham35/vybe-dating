import { goals, interests, genders } from "@/lib/constants";
import { z } from "zod";
const age = z.coerce
  .number<string>()
  .int("Enter a whole age.")
  .min(18, "Use age 18 or older.")
  .max(100, "Use age 100 or younger.");
const radius = z.coerce
  .number<string>()
  .min(1, "Enter at least 1 km.")
  .max(20000, "Use up to 20,000 km.");
export const searchForm = z.object({
  q: z.string().trim().max(60, "Search with up to 60 characters."),
});
export const limits = {
  min: age.optional(),
  max: age.optional(),
  km: radius.optional(),
};
const optionalNumber = z
  .string()
  .trim()
  .regex(/^\d*$/, "Enter a whole number.")
  .transform((value) => (value === "" ? undefined : value));
export const filterForm = z
  .object({
    min: optionalNumber.pipe(limits.min),
    max: optionalNumber.pipe(limits.max),
    km: optionalNumber.pipe(limits.km),
    gender: z.enum(["Everyone", ...genders]),
    interest: z.enum(["Any", ...interests]),
    goal: z.enum(["Any", ...goals]),
    online: z.boolean(),
    verified: z.boolean(),
  })
  .refine((v) => v.min === undefined || v.max === undefined || v.min <= v.max, {
    path: ["max"],
    message: "Maximum age must be at least the minimum age.",
  });
