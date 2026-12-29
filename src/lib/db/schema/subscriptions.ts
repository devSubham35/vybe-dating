import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";
import { users } from "./users";
export const subscriptions = pgTable("subscriptions", {
  userId: uuid()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" })
    .primaryKey(),
  plan: text({ enum: ["Plus", "Pro"] })
    .notNull()
    .default("Pro"),
  boostedAt: timestamp({ withTimezone: true }),
  cancelledAt: timestamp({ withTimezone: true }),
  expires: timestamp({ withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
