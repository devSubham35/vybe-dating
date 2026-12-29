import { pgTable, uuid, timestamp, text, index } from "drizzle-orm/pg-core";
import { users } from "./users";
export const media = pgTable(
  "media",
  {
    key: text().primaryKey(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index().on(t.userId)],
);
