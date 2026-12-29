import {
  pgTable,
  uuid,
  timestamp,
  text,
  boolean,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./users";
export const notifications = pgTable(
  "notifications",
  {
    id: uuid().defaultRandom().primaryKey(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text().notNull(),
    href: text().notNull(),
    seen: boolean().default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index().on(t.userId, t.createdAt)],
);
