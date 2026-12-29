import {
  pgTable,
  uuid,
  timestamp,
  text,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { users } from "./users";
export const preferences = pgTable("preferences", {
  userId: uuid()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" })
    .primaryKey(),
  genders: text().array().notNull(),
  minAge: integer().notNull(),
  maxAge: integer().notNull(),
  km: integer().notNull(),
  preferredInterest: text().default("Any").notNull(),
  visible: boolean().default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
