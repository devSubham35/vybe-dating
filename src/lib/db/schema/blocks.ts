import {
  pgTable,
  uuid,
  timestamp,
  primaryKey,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./users";
export const blocks = pgTable(
  "blocks",
  {
    sender: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    target: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.sender, t.target] }),
    index().on(t.target, t.createdAt),
  ],
);
