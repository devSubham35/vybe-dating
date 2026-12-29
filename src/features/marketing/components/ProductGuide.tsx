import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Coffee,
  HeartHandshake,
  EyeOff,
  Pause,
  MapPin,
  Music,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const steps = [
  [
    "Create your profile",
    "Add a few photos, pick three interests and describe your ideal Sunday.",
  ],
  [
    "Find someone nearby",
    "Swipe right to like a profile or left to pass. If you both like each other, it’s a match.",
  ],
  [
    "Say hello",
    "Chat opens when you match. Try asking about a shared interest to get things going.",
  ],
];

function Walkthrough() {
  return (
    <ol className="grid md:grid-cols-3">
      {steps.map(([heading, text], index) => (
        <li
          key={heading}
          className="relative grid grid-cols-[auto_1fr] gap-4 pb-7 last:pb-0 md:block md:pb-0 md:pr-7 md:last:pr-0"
        >
          {index < steps.length - 1 && (
            <span className="absolute top-12 bottom-2 left-5 border-l border-dashed border-muted-foreground/50 md:top-5 md:right-2 md:bottom-auto md:left-12 md:border-t md:border-l-0" />
          )}
          <span
            aria-hidden
            className="grid size-10 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
          >
            0{index + 1}
          </span>
          <div className="stack gap-2 pt-1.5 md:pt-5">
            <h2>{heading}</h2>
            <p className="max-w-sm leading-relaxed">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

const features = [
  {
    heading: "Discover",
    text: "Browse one profile at a time by distance, recent activity or shared interests.",
    preview: (
      <div className="flex items-center gap-3">
        <img
          src="/assets/mascots/hop.webp"
          alt=""
          className="size-16 object-contain"
        />
        <div>
          <strong className="text-base">Hop, 26</strong>
          <span className="mt-1 flex items-center gap-1 text-muted-foreground">
            <MapPin size={14} /> 3 km away
          </span>
        </div>
      </div>
    ),
  },
  {
    heading: "Explore",
    text: "Search by name, city or interest. Plus and Pro also let you filter by goals and verification.",
    preview: (
      <div className="grid gap-2">
        <span className="flex items-center gap-2">
          <Search size={16} /> Bengaluru
        </span>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1.5 text-primary">
            <Coffee size={14} /> Coffee
          </span>
          <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1.5 text-primary">
            <Music size={14} /> Music
          </span>
        </div>
      </div>
    ),
  },
  {
    heading: "Messages",
    text: "Chat with your matches, share photos and choose whether to send read receipts.",
    preview: (
      <div className="grid gap-2">
        <span className="justify-self-start rounded-2xl rounded-bl-sm bg-accent px-3 py-1.5">
          Coffee on Sunday?
        </span>
        <span className="justify-self-end rounded-2xl rounded-br-sm bg-primary px-3 py-1.5 text-primary-foreground">
          Yes! Around 11?
        </span>
      </div>
    ),
  },
];

function FeatureList() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {features.map(({ heading, text, preview }) => (
        <article key={heading} className="panel stack gap-3 md:p-4 lg:px-6 lg:py-[min(1.5rem,var(--page-space))]">
          <div
            aria-hidden
            className="mb-2 grid min-h-28 items-center rounded-2xl bg-background px-4 py-3 text-sm font-medium"
          >
            {preview}
          </div>
          <h2>{heading}</h2>
          <p className="leading-relaxed">{text}</p>
        </article>
      ))}
    </div>
  );
}

const principles = [
  {
    Icon: EyeOff,
    heading: "Your privacy",
    text: "Your profile shows your age. Your birthday stays private.",
  },
  {
    Icon: HeartHandshake,
    heading: "A mutual yes",
    text: "You can start chatting once you both like each other.",
  },
  {
    Icon: Pause,
    heading: "Your own pace",
    text: "Pause discovery whenever you like and keep chatting with your matches.",
  },
];

function Principles() {
  return (
    <section
      aria-label="Our principles"
      className="panel grid divide-y px-6 py-1 md:grid-cols-3 md:divide-x md:divide-y-0 md:px-0 md:py-7"
    >
      {principles.map(({ Icon, heading, text }) => (
        <article
          key={heading}
          className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 py-5 md:block md:px-6 md:py-0 lg:px-8"
        >
          <span className="row-span-2 grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary md:mb-5">
            <Icon aria-hidden size={22} />
          </span>
          <h2 className="text-xl md:mb-2 lg:text-2xl">{heading}</h2>
          <p className="leading-relaxed">{text}</p>
        </article>
      ))}
    </section>
  );
}

const guides = {
  About: {
    headline: "Find your kind",
    highlight: "of different.",
    description:
      "VYBE helps you meet people who share your interests, whether that’s a favourite band or a Sunday hike.",
    mascot: "pip",
    href: "/how",
    action: "How it works",
    Details: Principles,
  },
  "How it works": {
    headline: "From a like",
    highlight: "to a hello.",
    description: "Three steps to your first conversation on VYBE.",
    mascot: "duo",
    href: "/features",
    action: "See features",
    Details: Walkthrough,
  },
  Features: {
    headline: "A better way",
    highlight: "to meet.",
    description:
      "Find people nearby who share your interests, from live music to Sunday coffee.",
    mascot: "roam",
    href: "/pricing",
    action: "Compare plans",
    Details: FeatureList,
  },
};

export function ProductGuide({ title }: { title: keyof typeof guides }) {
  const { headline, highlight, description, mascot, href, action, Details } =
    guides[title];
  return (
    <>
      <section className="grid grid-cols-[1fr_auto] items-start md:grid-rows-[auto_auto_1fr] gap-y-5 lg:gap-y-[min(1.25rem,var(--page-space))] md:grid-cols-[1.2fr_1fr] md:gap-x-8">
        <span className="eyebrow col-span-2 text-primary md:col-span-1">
          {title === "About" ? "About VYBE" : title}
        </span>
        <h1
          className={
            title === "About"
              ? "text-[clamp(1.7rem,8vw,5rem)] leading-[1.16] md:text-[clamp(2.5rem,min(5.5vw,8svh),4.75rem)]"
              : "text-[clamp(1.9rem,6.9vw,5rem)] leading-none md:text-[clamp(3rem,min(5.5vw,8svh),5rem)]"
          }
        >
          {headline}
          <br />
          <span className="text-primary">{highlight}</span>
        </h1>
        <div className="stack col-span-2 gap-5 self-start md:col-span-1">
          <p className="max-w-md text-lg text-pretty">{description}</p>
          <div className="row gap-x-5">
            <Button asChild>
              <Link href="/register">
                Join for free <ArrowUpRight />
              </Link>
            </Button>
            <Link
              href={href}
              className="flex items-center gap-2 py-3 text-sm font-semibold"
            >
              {action} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <div className="col-start-2 row-start-2 grid self-center place-items-center bg-radial from-primary/10 to-transparent to-70% md:row-span-3 md:row-start-1">
          <img
            alt=""
            src={`/assets/mascots/${mascot}.webp`}
            className="mascot size-[31vw] object-contain md:size-[clamp(12rem,min(33vw,38svh),23rem)]"
          />
        </div>
      </section>
      <Details />
    </>
  );
}
