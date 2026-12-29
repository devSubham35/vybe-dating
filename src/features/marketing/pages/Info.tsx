import { Logo } from "@/components/shared/Screen";
import { Theme } from "@/components/shared/Theme";
import { Contact } from "../components/Contact";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { dailyLikes, monthly } from "@/lib/constants";
const links = {
  Home: "home",
  About: "about",
  "How it works": "how",
  Features: "features",
  Pricing: "pricing",
  Contact: "contact",
  Crew: "crew",
  Privacy: "policy",
  Terms: "terms",
};
const steps = [
  [
    "Tell your story",
    "Share a few photos, three interests and your ideal Sunday.",
  ],
  [
    "Discover your people",
    "Find someone nearby. Swipe right to like or left to pass.",
  ],
  [
    "Start a conversation",
    "When you both like each other, chat opens. Try a conversation starter together.",
  ],
];
const content = {
  About: [
    "Find your kind",
    "of different.",
    "Start with a shared obsession, a favourite place or a plan for Sunday.",
    "3538368",
    [
      ["People first", "Show your age without sharing your birthday."],
      ["A mutual yes", "You both get to decide when a conversation begins."],
      [
        "Space to breathe",
        "Pause discovery and stay connected with existing matches.",
      ],
    ],
  ],
  "How it works": [
    "From a like",
    "to a hello.",
    "A few small steps from a new profile to your first coffee.",
    "3963046",
    steps,
  ],
  Features: [
    "A better way",
    "to meet.",
    "Discover one profile at a time, or search for an interest you share.",
    "4204960",
    [
      ["Discover", "Find people by distance, activity or shared interests."],
      [
        "Explore",
        "Search by name, city and interests. Plus and Pro add goals and verification filters.",
      ],
      [
        "Messages",
        "Chat, share photos and choose whether you send read receipts.",
      ],
    ],
  ],
  Pricing: [
    "Make the",
    "first move.",
    "Choose a month or a year. Annual access costs ten monthly payments.",
    "4479615",
    [
      ["Free", dailyLikes + " likes per 24 hours, matching and chat."],
      [
        "Plus · ₹" + monthly.Plus / 100 + " / month",
        "Unlimited likes and advanced filters.",
      ],
      [
        "Pro · ₹" + monthly.Pro / 100 + " / month",
        "All Plus features, incoming likes and a weekly 30-minute boost.",
      ],
    ],
  ],
  Contact: [
    "We’re",
    "listening.",
    "Your message goes to the VYBE support inbox. Never include passwords or payment details.",
    "3863502",
    [],
  ],
  Privacy: [
    "Privacy",
    "policy.",
    "How VYBE uses the information you share.",
    "3615929",
    [
      [
        "Account and profile",
        "Neon Auth manages your sign-in. Your profile stores your birthday, preferences, location and photos. Members see your age, city and approximate distance if enabled.",
      ],
      [
        "Conversations and safety",
        "Messages are available to matches. Reports and verification selfies are available for moderation. Blocking ends the match. Previously issued photo links may remain usable for 15 minutes.",
      ],
      [
        "Your choices",
        "Pause discovery, hide distance or delete your account in Settings. Razorpay processes purchases. Use Contact for questions about data or removal.",
      ],
    ],
  ],
  Terms: [
    "Terms and",
    "conditions.",
    "VYBE is for adults aged 18 and older.",
    "4397974",
    [
      [
        "Your account",
        "Provide accurate information and use photos you have permission to share. Keep your login private.",
      ],
      [
        "Respect boundaries",
        "No harassment, impersonation, scams or non-consensual content. We may suspend accounts after review. Report concerns from the profile menu.",
      ],
      [
        "Purchases",
        "Paid access starts on verified capture. You choose when to renew. Switching to Free early ends paid benefits. Direct billing questions to Contact.",
      ],
    ],
  ],
} as const;
const crew = {
  pip: "welcome",
  mello: "login",
  nova: "register",
  nori: "onboarding",
  hop: "discover",
  roam: "explore",
  hug: "likes",
  duo: "matches",
  echo: "messages",
  scout: "states/no-matches",
  moss: "states/no-messages",
  onyx: "pricing",
  chime: "notifications",
  bloom: "states/saved",
  quiz: "states/error",
  tock: "states/loading",
};
export function Info({ title }: { title: keyof typeof content | "Crew" }) {
  const [headline, highlight, description, photo, items] =
    content[title === "Crew" ? "About" : title];
  return (
    <main className="max-w-7xl mx-auto px-[5vw] py-6 stack gap-12">
      <header className="row justify-between">
        <Logo />
        <div className="hidden md:flex gap-6">
          {Object.entries(links)
            .slice(1, 6)
            .map(([label, url]) => (
              <Link key={url} href={"/" + url}>
                {label}
              </Link>
            ))}
        </div>
        <div className="row">
          <Theme />
          <Button asChild variant="outline">
            <Link href="/login">Log in</Link>
          </Button>
        </div>
      </header>
      {title === "Crew" ? (
        <section className="stack">
          <h1>Meet the crew.</h1>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(crew).map(([key, path]) => (
              <Link
                className="panel capitalize text-center hover:-translate-y-1 transition-transform"
                key={key}
                href={"/" + path}
              >
                <img
                  alt=""
                  className="mx-auto w-40"
                  src={"/assets/mascots/" + key + ".webp"}
                />
                {key}
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <>
          <section className="grid md:grid-cols-2 gap-8 items-center">
            <div className="stack items-start gap-6">
              {title === "Pricing" ? (
                <img
                  className="w-28 mascot"
                  src="/assets/mascots/onyx.webp"
                  alt=""
                />
              ) : (
                <span className="eyebrow">{title}</span>
              )}
              <h1 className="text-[clamp(2.7rem,5.6vw,5.5rem)] leading-[.99]">
                {headline}
                <br />
                <span className="text-primary">{highlight}</span>
              </h1>
              <p className="text-lg max-w-md">{description}</p>
              {title === "Contact" ? (
                <Contact />
              ) : (
                <div className="row">
                  <Button asChild>
                    <Link
                      href={
                        title === "Pricing"
                          ? "/subscription/plans"
                          : "/register"
                      }
                    >
                      {title === "Pricing"
                        ? "Compare plans"
                        : "Find your people"}
                      <ArrowUpRight />
                    </Link>
                  </Button>
                  <Link href="/contact">Contact us</Link>
                </div>
              )}
            </div>
            <img
              src={"/assets/" + photo + ".jpg"}
              alt=""
              className="grayscale rounded-[2rem] w-full object-cover h-[42svh] md:h-[62svh]"
            />
          </section>
          <div className="grid md:grid-cols-3 gap-4">
            {items.map(([label, description], i) => (
              <article className="panel stack" key={label}>
                <span className="eyebrow">0{i + 1}</span>
                <h2>{label}</h2>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </>
      )}
      <footer className="row border-t py-6 gap-5 text-sm">
        {Object.entries(links).map(([label, url]) => (
          <Link key={url} href={"/" + url}>
            {label}
          </Link>
        ))}
        <Link href="/welcome">Welcome</Link>
      </footer>
    </main>
  );
}
