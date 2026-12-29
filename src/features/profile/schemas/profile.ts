import { z } from "zod";
import { differenceInYears, parseISO } from "date-fns";
import { genders, goals, interests, maxInterests } from "@/lib/constants";
export const textLimits = { bio: 500, prompt: 250 } as const;
export const photo = z.string().regex(/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.webp$/);
export const birthday = z.iso
  .date({ error: "Choose your birthday." })
  .refine((d) => {
    const age = differenceInYears(new Date(), parseISO(d));
    return age >= 18 && age <= 100;
  }, "Age must be between 18 and 100");
const short = z
  .string()
  .trim()
  .min(2, "Enter at least 2 characters.")
  .max(60, "Use up to 60 characters.");
const age = z
  .number({ error: "Enter an age." })
  .int("Enter a whole age.")
  .min(18, "Minimum is 18.")
  .max(100, "Maximum is 100.");
export const profile = z
  .object({
    name: short,
    dob: birthday,
    gender: z.enum(genders, { error: "Select your gender." }),
    city: short,
    profession: short,
    goal: z.enum(goals).optional(),
    preferredInterest: z.enum(["Any", ...interests]).optional(),
    prompt: z
      .string()
      .trim()
      .max(textLimits.prompt, `Use up to ${textLimits.prompt} characters.`)
      .optional(),
    bio: z
      .string()
      .trim()
      .min(10, "Write at least 10 characters.")
      .max(textLimits.bio, `Use up to ${textLimits.bio} characters.`),
    lat: z
      .number({ error: "Choose a city from the list." })
      .min(-90)
      .max(90),
    lng: z
      .number({ error: "Choose a city from the list." })
      .min(-180)
      .max(180),
    photos: z.array(photo).min(1, "Add at least one photo.").max(6),
    interests: z
      .array(z.enum(interests))
      .min(3, "Choose at least three interests")
      .max(maxInterests, `Choose up to ${maxInterests} interests.`),
    genders: z
      .array(z.enum(genders))
      .min(1, "Choose at least one gender.")
      .max(3),
    visible: z.boolean(),
    minAge: age,
    maxAge: age,
    km: z
      .number({ error: "Enter a radius." })
      .int("Enter a whole number.")
      .min(1, "Minimum is 1 km.")
      .max(20000, "Maximum is 20,000 km."),
  })
  .refine((v) => v.minAge <= v.maxAge, {
    path: ["maxAge"],
    message: "Maximum age must be at least the minimum age.",
  })
  .refine(
    (v) =>
      [v.photos, v.interests, v.genders].every(
        (list) => new Set<string>(list).size === list.length,
      ),
    "Remove duplicate choices",
  );
