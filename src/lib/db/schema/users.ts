import {
  pgTable,
  uuid,
  timestamp,
  boolean,
  integer,
  text,
} from "drizzle-orm/pg-core";
export const users = pgTable("users", {
  id: uuid().primaryKey(),
  banned: boolean().default(false).notNull(),
  activeAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  alerts: boolean().default(true).notNull(),
  phone: text().notNull().default(""),
  contactEmail: text().notNull().default(""),
  showOnline: boolean().notNull().default(true),
  showDistance: boolean().notNull().default(true),
  receipts: boolean().notNull().default(true),
  matchAlerts: boolean().notNull().default(true),
  messageAlerts: boolean().notNull().default(true),
  likeAlerts: boolean().notNull().default(true),
  news: boolean().notNull().default(false),
  revision: integer().default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
