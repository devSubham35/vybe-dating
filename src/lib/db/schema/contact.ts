import { pgTable, uuid, timestamp, text } from "drizzle-orm/pg-core";
export const contact = pgTable("contact", {
  id: uuid().defaultRandom().primaryKey(),
  email: text().notNull(),
  body: text().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
