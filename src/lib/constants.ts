export const genders = ["Woman", "Man", "Non-binary"] as const;
export const maxInterests = 12;
export const interestGroups = {
  "Food & drink": [
    "Coffee",
    "Cooking",
    "Baking",
    "Street food",
    "Café hopping",
    "Trying sushi",
    "Brunch",
    "Food festivals",
  ],
  "Music & entertainment": [
    "Music",
    "Movies",
    "Gaming",
    "Dance",
    "Live concerts",
    "Karaoke",
    "Stand-up comedy",
    "Board games",
  ],
  "Sports & wellness": [
    "Fitness",
    "Running",
    "Yoga",
    "Cycling",
    "Swimming",
    "Football",
    "Badminton",
    "Meditation",
  ],
  "Travel & outdoors": [
    "Travel",
    "Hiking",
    "Road trips",
    "Camping",
    "Stargazing",
    "Beach walks",
    "Backpacking",
    "Scuba diving",
  ],
  "Arts & culture": [
    "Art",
    "Books",
    "Photography",
    "Pottery",
    "Sketching",
    "Poetry",
    "Museums",
    "Film festivals",
  ],
  "Home & community": [
    "Dogs",
    "Cats",
    "Gardening",
    "Animal rescue",
    "Volunteering",
    "DIY projects",
    "Thrift shopping",
    "Dinner parties",
  ],
  "Tech & learning": [
    "Coding",
    "Robotics",
    "Astronomy",
    "Podcasts",
    "History",
    "Learning languages",
    "Chess",
    "Trivia nights",
  ],
} as const;
export const interests = Object.values(interestGroups).flat().sort();
export const goals = ["Long-term", "Casual dating", "New friends"] as const;
export const monthly = { Plus: 29900, Pro: 49900 } as const;
export const price = (plan: keyof typeof monthly, months: number) =>
  monthly[plan] * (months === 12 ? 10 : 1);
export const dailyLikes = 20;
