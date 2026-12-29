import { pgTable, timestamp, text, integer } from "drizzle-orm/pg-core";
export const limits = pgTable("limits", {
  key: text().primaryKey(),
  hits: integer().default(1).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
