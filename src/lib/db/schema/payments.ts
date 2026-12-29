import {
  pgTable,
  uuid,
  timestamp,
  text,
  integer,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./users";
export const payments = pgTable(
  "payments",
  {
    id: text().primaryKey(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    plan: text({ enum: ["Plus", "Pro"] })
      .notNull()
      .default("Pro"),
    months: integer().notNull().default(1),
    failedAt: timestamp({ withTimezone: true }),
    amount: integer().notNull(),
    receipt: text().unique(),
    paidAt: timestamp({ withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index().on(t.userId, t.createdAt)],
);
