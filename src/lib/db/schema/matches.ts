import {
  pgTable,
  uuid,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./users";
export const matches = pgTable(
  "matches",
  {
    id: uuid().defaultRandom().primaryKey(),
    a: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    b: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    ended: timestamp({ withTimezone: true }),
    typingA: timestamp({ withTimezone: true }),
    typingB: timestamp({ withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [uniqueIndex().on(t.a, t.b), index().on(t.b)],
);
