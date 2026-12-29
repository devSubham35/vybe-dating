import {
  pgTable,
  uuid,
  timestamp,
  text,
  date,
  doublePrecision,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./users";
export const profiles = pgTable(
  "profiles",
  {
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" })
      .primaryKey(),
    name: text().notNull(),
    dob: date().notNull(),
    gender: text().notNull(),
    city: text().notNull(),
    lat: doublePrecision().notNull(),
    lng: doublePrecision().notNull(),
    goal: text().notNull().default("Long-term"),
    prompt: text().notNull().default(""),
    bio: text().notNull(),
    profession: text().notNull(),
    photos: text().array().notNull(),
    verification: text({ enum: ["none", "pending", "verified", "rejected"] })
      .default("none")
      .notNull(),
    proof: text(),
    updatedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index().on(t.gender, t.dob), index().on(t.city)],
);
