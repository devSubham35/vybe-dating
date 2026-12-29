import type { Profile } from "@/features/profile/types";
import type { Step } from "./schemas/steps";
export type Draft = { data: Partial<Profile>; urls: string[] };
export type Edit = "edit" | "photos" | "edit-interests" | "prefs";
export type SetupProps = {
  initial: Draft;
  step: Step | Edit;
  editing: boolean;
  embedded?: boolean;
  onClose?: () => void;
};
