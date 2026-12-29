import {
  pgTable,
  uuid,
  timestamp,
  text,
  primaryKey,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./users";
export const likes = pgTable(
  "likes",
  {
    sender: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    target: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: text({ enum: ["like", "pass", "super"] }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.sender, t.target] }),
    index().on(t.target, t.createdAt),
  ],
);
