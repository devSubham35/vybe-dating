import type { Person, Self } from "@/features/profile/types";
import type { Chat } from "@/features/messages/types";
import type { Notice } from "@/features/notifications/types";
import type { History } from "@/features/subscription/types";
import type { Settings } from "@/features/settings/types";
import { demoViewer } from "./mode";
import { goals } from "@/lib/constants";

export const ago = (minutes: number) =>
  new Date(Date.now() - minutes * 60000).toISOString();
const photo = (id: number) => "/assets/" + id + ".jpg";
const uuid = (n: number) =>
  demoViewer.id.slice(0, -4) + String(n).padStart(4, "0");
const coffee = photo(4397974),
  trail = photo(4300689);
const entries: [
  string,
  number,
  string,
  string,
  number,
  string,
  string,
  string,
][] = [
  [
    "Mira",
    27,
    "Woman",
    "Illustrator",
    3303946,
    "Art Books Coffee",
    "I draw tiny portraits of strangers on the metro. Currently looking for the best cinnamon roll in town.",
    "A sketchbook, a quiet café and a second coffee.",
  ],
  [
    "Zara",
    26,
    "Woman",
    "Music producer",
    3362871,
    "Music Dance Travel",
    "I collect vinyl and make playlists for long drives. Tell me the last song you played twice.",
    "A record hunt and a rooftop gig.",
  ],
  [
    "Dev",
    29,
    "Man",
    "Architect",
    3615929,
    "Cycling Photography Hiking",
    "Weekend cyclist, weekday architect. Always up for a sunrise ride followed by a big breakfast.",
    "An easy ride around the lake.",
  ],
  [
    "Nisha",
    25,
    "Woman",
    "Book editor",
    3538368,
    "Books Movies Cooking",
    "I edit novels and host a very competitive monthly movie quiz. My specialty is the soundtrack round.",
    "Making fresh pasta for friends.",
  ],
  [
    "Kabir",
    31,
    "Man",
    "Product designer",
    3863502,
    "Gaming Dogs Coffee",
    "Board game host and proud foster parent to two dogs. I make a surprisingly good cold brew.",
    "A slow walk with the dogs and a game of Catan.",
  ],
  [
    "Leah",
    28,
    "Woman",
    "Ceramic artist",
    3963046,
    "Art Yoga Movies Music",
    "Clay on my sleeves and a camera in my bag. I teach pottery on Saturdays.",
    "A matinee and a long chat about the ending.",
  ],
  [
    "Noah",
    30,
    "Man",
    "Running coach",
    4049299,
    "Running Fitness Music",
    "Training for a half marathon. My favourite part of a race is the breakfast afterwards.",
    "An early run followed by masala dosa.",
  ],
  [
    "Tara",
    27,
    "Woman",
    "Travel photographer",
    4204960,
    "Photography Travel Hiking",
    "Happiest on a mountain trail. I have a map full of pins and a weakness for roadside chai.",
    "Finding a new trail before the crowds.",
  ],
];
export function seed() {
  const people = entries.map(
    ([name, age, gender, profession, image, tags, bio, prompt], i) =>
      ({
        id: uuid(i + 1),
        name,
        age,
        gender,
        profession,
        city: "Bengaluru",
        bio,
        prompt,
        interests: tags.split(" "),
        images: [photo(image), i % 2 ? trail : coffee],
        goal: goals[i % 3],
        verified: i % 3 !== 2,
        online: i % 2 === 0,
        distance: [3, 6, 12, 5, 9, 4, 14, 18][i],
      }) satisfies Person & { gender: string },
  );
  const keys = [uuid(101), uuid(102), uuid(103)].map(
    (id) => demoViewer.id + "/" + id + ".webp",
  );
  const media: Record<string, string> = Object.fromEntries(
    keys.map((key, i) => [key, [photo(4479615), coffee, trail][i]]),
  );
  const self: Self = {
    name: "Alex",
    dob: "1998-08-14",
    gender: "Non-binary",
    genders: ["Woman", "Man", "Non-binary"],
    city: "Bengaluru",
    lat: 12.97,
    lng: 77.59,
    profession: "UX researcher",
    goal: "Long-term",
    bio: "I spend my weekends trying new cafés, photographing old neighbourhoods and getting lost in bookshops.",
    prompt: "A walk through Cubbon Park and breakfast at a new café.",
    photos: keys,
    urls: Object.values(media),
    interests: ["Books", "Coffee", "Music", "Photography", "Hiking"],
    minAge: 23,
    maxAge: 35,
    km: 35,
    visible: true,
    verification: "verified",
  };
  const settings: Settings = {
    alerts: true,
    phone: "",
    contactEmail: demoViewer.email,
    showOnline: true,
    showDistance: true,
    receipts: true,
    matchAlerts: true,
    messageAlerts: true,
    likeAlerts: true,
    news: false,
    visible: true,
    blocked: [{ name: "Sam", target: uuid(88) }],
  };
  const threads = [1, 2, 3].map((index, i) => {
    const person = people[index];
    const messages: Chat["messages"] = [];
    function add(
      minutes: number,
      body: string,
      mine = false,
      image: string | null = null,
    ) {
      messages.push({
        id: crypto.randomUUID(),
        sender: mine ? demoViewer.id : person.id,
        body,
        image,
        createdAt: ago(minutes),
        readAt: minutes > 10 ? ago(minutes - 1) : null,
      });
    }
    if (!i) {
      add(65, "Your profile says you collect playlists. What's on repeat?");
      add(52, "A lot of jazz lately. Any live shows coming up?", true);
      add(7, "There's a rooftop set in Indiranagar on Saturday. Want to go?");
    } else if (i === 1) {
      add(300, "Where was that sunrise photo taken?", true);
      add(
        255,
        "Near the lake! This was the view on the way back.",
        false,
        trail,
      );
      add(240, "That light is incredible. I'd love to try that route.", true);
    } else {
      add(
        1470,
        "I need a teammate for movie trivia. How good are you at soundtracks?",
      );
      add(1465, "Pretty good if it's a film from the 2000s!", true);
      add(1440, "Perfect. I'll save you a seat.");
    }
    return {
      matchId: uuid(200 + i),
      person,
      date: ago(3000 + i * 800),
      messages,
    };
  });
  const notifications: Notice[] = [
    {
      id: uuid(501),
      body: "Zara sent you a message",
      href: "/messages/" + threads[0].matchId,
      createdAt: ago(7),
      seen: false,
    },
    {
      id: uuid(502),
      body: "Mira sent you a Super Like",
      href: "/likes",
      createdAt: ago(38),
      seen: false,
    },
    {
      id: uuid(503),
      body: "You matched with Dev",
      href: "/matches/" + threads[1].matchId,
      createdAt: ago(3800),
      seen: true,
    },
    {
      id: uuid(504),
      body: "Your Pro membership is active",
      href: "/subscription",
      createdAt: ago(10080),
      seen: true,
    },
  ];
  const history: History = {
    plan: "Pro",
    active: true,
    expires: ago(-23 * 1440),
    boostedAt: null,
    payments: [7, 8, 38].map((days, i) => ({
      id: "order_demo" + i,
      plan: i === 2 ? "Plus" : "Pro",
      months: 1,
      amount: i === 2 ? 29900 : 49900,
      createdAt: ago(days * 1440),
      paidAt: i === 1 ? null : ago(days * 1440 - 1),
      failedAt: i === 1 ? ago(days * 1440 - 1) : null,
    })),
  };
  return {
    people,
    self,
    selfieKey: "",
    media,
    settings,
    threads,
    notifications,
    history,
    incoming: [people[0].id, people[4].id],
    sent: [people[6].id],
    passed: [] as string[],
    flags: [
      {
        sender: people[2].id,
        target: people[5].id,
        reason: "Possible duplicate profile",
      },
    ],
    members: people.map((p, i) => ({
      id: p.id,
      name: p.name,
      photo: p.images[0],
      proof: i === 2 ? p.images[0] : null,
      verification: p.verified ? "verified" : i === 2 ? "pending" : "none",
      plan: i % 2 ? "Free" : "Plus",
      expires: i % 2 ? null : ago(-14400),
      banned: false,
    })),
    inbox: [
      {
        id: uuid(91),
        email: "casey@example.com",
        body: "Can I change my discovery radius while travelling?",
      },
    ],
  };
}
