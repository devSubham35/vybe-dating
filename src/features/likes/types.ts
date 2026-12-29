import type { Person } from "@/features/profile/types";
import type { decision } from "./schemas/decision";
import type { z } from "zod";
export type Likes = { locked: boolean; count: number; people: Person[] };
export type Decision = z.infer<typeof decision>;
