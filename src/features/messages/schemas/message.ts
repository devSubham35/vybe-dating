import { match } from "@/features/matches/schemas/match";
import { photo } from "@/features/profile/schemas/profile";
import { z } from "zod";
export const composer = z
  .object({
    body: z.string().trim().max(2000, "Use up to 2,000 characters."),
    image: photo.optional(),
  })
  .refine((v) => v.body || v.image, {
    path: ["body"],
    message: "Write something or attach a photo.",
  });
export const message = composer.safeExtend({ ...match.shape, id: z.uuid() });
