import type { profile } from "./schemas/profile";
import type { z } from "zod";
export type Profile = z.infer<typeof profile>;
export type Self = Profile & {
  urls: string[];
  verification: string;
  selfieUrl?: string | null;
};
export type Photo = { key: string; url: string };
export type Person = {
  id: string;
  name: string;
  age: number;
  bio: string;
  city: string;
  profession: string;
  interests: string[];
  images: string[];
  verified: boolean;
  distance?: number;
  kind?: string;
  online: boolean;
  goal: string;
  prompt: string;
};
