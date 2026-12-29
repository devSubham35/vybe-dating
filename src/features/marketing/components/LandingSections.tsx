"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Coffee,
  Music,
  MapPin,
  Plus,
  EyeOff,
  ShieldCheck,
  MessageCircleHeart,
  Copy,
  Shuffle,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { dailyLikes, price } from "@/lib/constants";
import { Logo } from "@/components/shared/Screen";
import s from "./LandingSections.module.css";

function Mascot({ name }: { name: string }) {
  return (
    <img
      loading="lazy"
      width="304"
      height="304"
      alt=""
      src={"/assets/mascots/" + name + ".webp"}
    />
  );
}

const prompts = [
  {
    interest: "Music",
    Icon: Music,
    lines: [
      "What song would you play on a midnight drive?",
      "Which album would you love to hear for the first time again?",
      "Which artist would you travel to see live?",
    ],
  },
  {
    interest: "Coffee",
    Icon: Coffee,
    lines: [
      "What’s your go-to order at a new café?",
      "Where’s the best spot for a rainy day coffee?",
      "What pastry would you pair with your morning coffee?",
    ],
  },
  {
    interest: "Travel",
    Icon: MapPin,
    lines: [
      "If we had a free Sunday, where would you take me?",
      "What’s one place in your city that feels like home?",
      "Where did you have the best meal of your life?",
    ],
  },
];

function Openers({ paused }: { paused: boolean }) {
  const [choice, choose] = useState(0);
  const [index, setIndex] = useState(0);
  const [notice, setNotice] = useState("");
  const prompt = prompts[choice].lines[index];
  useEffect(() => {
    setNotice("");
  }, [prompt]);
  return (
    <section id="features" className={s.split}>
      <div data-reveal="copy">
        <span className={s.label}>
          <MessageCircleHeart size={18} /> Conversation starters
        </span>
        <h2>
          What comes
          <br /> after <em>“hey”?</em>
        </h2>
        <p>
          Pick a shared interest and try an opening line. When you match, you
          can ask for an icebreaker right in chat.
        </p>
        <div className={s.choices} role="group" aria-label="Try an interest">
          {prompts.map(({ interest, Icon }, i) => (
            <motion.button
              whileTap={paused ? undefined : { scale: 0.94 }}
              key={interest}
              aria-pressed={choice === i}
              onClick={() => {
                choose(i);
                setIndex(0);
              }}
            >
              <Icon size={16} />
              {interest}
            </motion.button>
          ))}
        </div>
        <Link href="/features">
          Explore features <ArrowUpRight size={18} />
        </Link>
      </div>
      <div className={s.preview} data-reveal="art">
        <div className={s.speech} aria-live="polite">
          <AnimatePresence initial={false}>
            <motion.span
              key={prompt}
              className="block"
              initial={paused ? false : { y: 8, opacity: 0.2, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {prompt}
            </motion.span>
          </AnimatePresence>
        </div>
        <Mascot name="hop" />
        <div className={s.tools}>
          <button
            onClick={() =>
              setIndex((i) => (i + 1) % prompts[choice].lines.length)
            }
          >
            <Shuffle size={16} />
            Another line
          </button>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(prompt);
                setNotice("Copied!");
              } catch {
                setNotice("Select the text to copy");
              }
            }}
          >
            <Copy size={16} />
            <span aria-live="polite">{notice || "Copy"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

const safety = [
  [
    EyeOff,
    "Choose what’s visible",
    "Hide your online status and distance, or turn off read receipts.",
  ],
  [
    MessageCircleHeart,
    "Take a break",
    "Pause discovery and keep talking to your existing matches.",
  ],
  [
    ShieldCheck,
    "Set boundaries",
    "Unmatch, block a profile, or report a concern for review.",
  ],
] as const;
function Safety() {
  return (
    <section id="safety" className={s.split}>
      <div className={s.shield} data-reveal="art">
        <svg aria-hidden="true" viewBox="0 0 400 380">
          <path
            d="M200 20Q275 67 352 75 Q356 285 200 357 Q44 285 48 75 Q125 67 200 20Z"
            fill="#ffffff54"
            stroke="#fff"
            strokeWidth="3"
          />
        </svg>
        <Mascot name="scout" />
        <Mascot name="moss" />
      </div>
      <div data-reveal="copy">
        <span className={s.label}>
          <ShieldCheck size={18} /> Privacy & safety
        </span>
        <h2>
          You set <em>the pace.</em>
        </h2>
        {safety.map(([Icon, heading, text]) => (
          <div className={s.rule} key={heading}>
            <Icon size={21} />
            <div>
              <h3>{heading}</h3>
              <p>{text}</p>
            </div>
          </div>
        ))}
        <Link href="/policy">
          Read our privacy policy <ArrowUpRight size={18} />
        </Link>
      </div>
    </section>
  );
}

const tiers = [
  {
    name: "Free",
    mascot: "hop",
    features: [
      dailyLikes + " likes every 24 hours",
      "Discover and explore profiles",
      "Match and chat",
    ],
  },
  {
    name: "Plus",
    mascot: "nova",
    features: [
      "Everything in Free",
      "Unlimited likes",
      "Filter by dating goal and verification",
    ],
  },
  {
    name: "Pro",
    mascot: "onyx",
    features: [
      "Everything in Plus",
      "See who likes you",
      "One 30-minute boost every week",
    ],
  },
] as const;
function Membership({ paused }: { paused: boolean }) {
  const [term, setTerm] = useState<1 | 12>(1);
  return (
    <section id="plans" className={s.plans}>
      <div className={s.row} data-reveal="copy">
        <h2>
          Find your <em>plan.</em>
        </h2>
        <div className={s.toggle} role="group" aria-label="Billing period">
          <button aria-pressed={term === 1} onClick={() => setTerm(1)}>
            Monthly
          </button>
          <button aria-pressed={term === 12} onClick={() => setTerm(12)}>
            Annual · 2 months free
          </button>
        </div>
      </div>
      <div className={s.tiers}>
        {tiers.map(({ name, features, mascot }, i) => (
          <article key={name} data-reveal="card" data-order={i}>
            <div className={s.planHeader}>
              <div>
                <h3>{name}</h3>
                <div aria-live="polite">
                  <AnimatePresence initial={false}>
                    <motion.div
                      className={s.cost}
                      key={term}
                      initial={
                        paused
                          ? false
                          : { y: term === 12 ? 10 : -10, opacity: 0.3 }
                      }
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.24 }}
                    >
                      ₹
                      {name === "Free"
                        ? 0
                        : (price(name, term) / 100).toLocaleString("en-IN")}
                      <span> / {term === 1 ? "month" : "year"}</span>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
              <Mascot name={mascot} />
            </div>
            <ul>
              {features.map((f) => (
                <li key={f}>
                  <Check size={17} />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href={
                name === "Free"
                  ? "/register"
                  : "/login?plan=" + name + "&months=" + term
              }
            >
              {name === "Free" ? "Join free" : "Choose " + name}
              <ArrowRight size={17} />
            </Link>
          </article>
        ))}
      </div>
      <p>
        Sign in to purchase a plan. Pay once per term, with no automatic
        renewal.
      </p>
    </section>
  );
}
const questions = [
  [
    "Who can join VYBE?",
    "You must be at least 18. Your birthday is used to check your age. Other members see your age, never your full birthday.",
  ],
  [
    "Can I match and chat for free?",
    "Yes. Free members can send " +
      dailyLikes +
      " likes every 24 hours. Once you both like each other, you can chat and share photos.",
  ],
  [
    "How does discovery work?",
    "Choose your age range, distance and dating preferences during setup. Explore lets you search by interests, name or city. You can change your preferences later in Settings.",
  ],
  [
    "Can I hide my profile for a while?",
    "Yes. Open Privacy and safety in Settings and turn on Pause discovery. Your existing conversations stay open until you unmatch or block someone.",
  ],
  [
    "How do I report someone?",
    "Open the options menu on their profile or in chat, choose Report and tell us what happened. You can also block them to end contact.",
  ],
  [
    "What happens when my plan expires?",
    "Your account returns to Free. Your profile, matches and chats stay with you. You can buy another term whenever you like.",
  ],
];
const groups = [
  [
    "Discover",
    ["About", "/about"],
    ["How it works", "/how"],
    ["Features", "/features"],
    ["Meet the crew", "/crew"],
  ],
  [
    "Membership",
    ["Compare plans", "#plans"],
    ["VYBE Pro", "/pricing"],
    ["Log in", "/login"],
    ["Sign up", "/register"],
  ],
  [
    "Support",
    ["Safety", "#safety"],
    ["Contact", "/contact"],
    ["Privacy policy", "/policy"],
    ["Terms", "/terms"],
  ],
] as const;
export function LandingSections({ paused }: { paused: boolean }) {
  return (
    <div className={s.content}>
      <Openers paused={paused} />
      <Safety />
      <Membership paused={paused} />
      <section id="faq" className={s.faq}>
        <div data-reveal="copy">
          <h2>
            Good to <em>know.</em>
          </h2>
          <Link href="/contact">
            Ask us a question <ArrowUpRight size={18} />
          </Link>
          <Mascot name="quiz" />
        </div>
        <div data-reveal="copy">
          {questions.map(([q, a]) => (
            <details key={q} name="vybe-faq">
              <summary>
                {q}
                <Plus size={22} />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <section className={s.join} data-reveal="art">
        <Mascot name="tock" />
        <div>
          <h2>
            Ready to meet
            <br />
            your people?
          </h2>
          <Link href="/register">
            Get started free <ArrowRight size={19} />
          </Link>
        </div>
        <Mascot name="bloom" />
      </section>
      <footer>
        <div className={s.footerGrid} data-reveal="copy">
          <div>
            <Logo />
            <p>Less swiping. More connecting.</p>
          </div>
          {groups.map(([title, ...links]) => (
            <div key={title}>
              <h3>{title}</h3>
              {links.map(([label, path]) => (
                <Link key={path} href={path}>
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className={s.row} data-reveal="copy">
          <span>© {new Date().getFullYear()} VYBE · 18+ only</span>
          <a href="#top">
            Back to top <ArrowUp size={16} />
          </a>
        </div>
      </footer>
    </div>
  );
}
