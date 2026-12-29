export const API_ENDPOINTS = {
  AUTH: { BASE: "/api/auth", ME: "/api/me" },
  ONBOARDING: { DRAFT: "/api/onboarding", SAVE: "/api/profiles" },
  PROFILE: {
    SELF: "/api/profiles",
    VERIFY: "/api/profiles/verify",
    UPLOAD: "/api/media",
  },
  DISCOVER: { LIST: "/api/discover" },
  EXPLORE: { LIST: "/api/explore" },
  LIKES: { LIST: "/api/likes", DECIDE: "/api/likes" },
  MATCHES: { LIST: "/api/matches", UNMATCH: "/api/matches" },
  MESSAGES: {
    STARTER: "/api/messages/starter",
    CHAT: "/api/messages",
    STREAM: "/api/messages/stream",
    TYPING: "/api/messages/typing",
  },
  NOTIFICATIONS: { LIST: "/api/notifications", READ: "/api/notifications" },
  SETTINGS: {
    SELF: "/api/settings",
    BLOCK: "/api/blocks",
    REPORT: "/api/reports",
  },
  SUBSCRIPTION: {
    HISTORY: "/api/subscriptions",
    CHECKOUT: "/api/subscriptions/checkout",
    VERIFY: "/api/subscriptions/verify",
  },
  ADMIN: { DASHBOARD: "/api/admin" },
  CONTACT: "/api/contact",
} as const;
