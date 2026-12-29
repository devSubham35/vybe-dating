export const genders = ["Woman", "Man", "Non-binary"] as const;
export const interests = [
  "Art",
  "Books",
  "Coffee",
  "Cooking",
  "Cycling",
  "Dance",
  "Dogs",
  "Fitness",
  "Gaming",
  "Hiking",
  "Movies",
  "Music",
  "Photography",
  "Running",
  "Travel",
  "Yoga",
] as const;
export const goals = ["Long-term", "Casual dating", "New friends"] as const;
export const monthly = { Plus: 29900, Pro: 49900 } as const;
export const price = (plan: keyof typeof monthly, months: number) =>
  monthly[plan] * (months === 12 ? 10 : 1);
export const dailyLikes = 20;
