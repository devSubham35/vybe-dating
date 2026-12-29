import { pgTable, timestamp, text } from "drizzle-orm/pg-core";
export const interests = pgTable("interests", {
  name: text().primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
