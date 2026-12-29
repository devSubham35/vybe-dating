import { z } from "zod";
import { maxInterests } from "@/lib/constants";
import { profile } from "@/features/profile/schemas/profile";
const s = profile.shape;
export const fields = {
  basics: z.object({ name: s.name, dob: s.dob }),
  gender: z.object({ gender: s.gender }),
  preferences: z.object({ genders: s.genders, goal: s.goal.unwrap() }),
  upload: z.object({ photos: s.photos }),
  bio: z.object({ bio: s.bio, prompt: s.prompt }),
  interests: z.object({ interests: s.interests }),
  profession: z.object({ profession: s.profession }),
  location: z.object({ city: s.city, lat: s.lat, lng: s.lng }),
  range: z
    .object({
      minAge: s.minAge,
      maxAge: s.maxAge,
      km: s.km,
      preferredInterest: s.preferredInterest,
      visible: s.visible,
    })
    .refine((x) => x.maxAge >= x.minAge, {
      path: ["maxAge"],
      message: "Maximum age must be at least the minimum age.",
    }),
};
export type Step = keyof typeof fields;
export const steps = Object.keys(fields) as Step[];
export const stepSchema = z.enum(steps);
export const titles: Record<Step, [string, string]> = {
  basics: ["Start with you.", "Only your age appears on your profile."],
  gender: [
    "How do you identify?",
    "Choose the gender that feels right for you.",
  ],
  preferences: [
    "Who’s your type?",
    "You can always change your preferences later.",
  ],
  upload: [
    "Show your smile.",
    "Choose up to six photos. Your first photo is your cover.",
  ],
  bio: ["Make it personal.", "Give someone a reason to say hello."],
  interests: [
    "What’s your vibe?",
    `Choose 3 to ${maxInterests} things you enjoy.`,
  ],
  profession: ["What do you do?", "Share a little about your day-to-day life."],
  location: [
    "Where are you based?",
    "Choose a city in India to find people nearby.",
  ],
  range: ["Set your range.", "Choose your preferred ages and distance."],
};
