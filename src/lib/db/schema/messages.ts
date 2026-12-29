import { pgTable, uuid, timestamp, text, index } from "drizzle-orm/pg-core";
import { users } from "./users";
import { matches } from "./matches";
export const messages = pgTable(
  "messages",
  {
    id: uuid().primaryKey(),
    matchId: uuid()
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    sender: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text().notNull(),
    image: text(),
    readAt: timestamp({ withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index().on(t.matchId, t.createdAt)],
);
