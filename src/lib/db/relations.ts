import { relations } from "drizzle-orm";
import {
  users,
  profiles,
  matches,
  messages,
  preferences,
  subscriptions,
  userInterests,
} from "./tables";
export const userRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles, { fields: [users.id], references: [profiles.userId] }),
  preferences: one(preferences, {
    fields: [users.id],
    references: [preferences.userId],
  }),
  subscription: one(subscriptions, {
    fields: [users.id],
    references: [subscriptions.userId],
  }),
  interests: many(userInterests),
}));
export const interestRelations = relations(userInterests, ({ one }) => ({
  user: one(users, { fields: [userInterests.userId], references: [users.id] }),
}));
export const conversations = relations(matches, ({ many }) => ({
  messages: many(messages),
}));
export const messageRelations = relations(messages, ({ one }) => ({
  match: one(matches, { fields: [messages.matchId], references: [matches.id] }),
}));
