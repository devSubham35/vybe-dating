import type { Person } from "@/features/profile/types";
export type Match = {
  matchId: string;
  person: Person;
  date: string;
  preview?: { text: string; sentAt: string; unreadId: string | null } | null;
};
