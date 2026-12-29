import { pgTable, uuid, jsonb, timestamp } from "drizzle-orm/pg-core";
import { users } from "./users";
import type { Profile } from "@/features/profile/types";
export const drafts = pgTable("drafts", {
  userId: uuid()
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  data: jsonb().$type<Partial<Profile>>().notNull(),
  updatedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
});
