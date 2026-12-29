import {
  pgTable,
  uuid,
  timestamp,
  text,
  boolean,
  primaryKey,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./users";
export const reports = pgTable(
  "reports",
  {
    sender: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    target: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reason: text().notNull(),
    closed: boolean().default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.sender, t.target] }),
    index().on(t.target, t.createdAt),
  ],
);
