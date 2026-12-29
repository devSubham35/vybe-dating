import {
  pgTable,
  uuid,
  timestamp,
  text,
  primaryKey,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import { interests } from "./interests";
export const userInterests = pgTable(
  "user_interests",
  {
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    interest: text()
      .notNull()
      .references(() => interests.name),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.interest] }),
    index().on(t.interest),
  ],
);
