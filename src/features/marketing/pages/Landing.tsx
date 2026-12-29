"use client";
import { useState } from "react";
import { useRecheckSessionOnRestore } from "@/features/auth/hooks/useRecheckSessionOnRestore";
import { motion } from "framer-motion";
import { useLandingMotion } from "../components/useLandingMotion";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  ArrowUpRight,
  Crown,
  Menu,
  X,
} from "lucide-react";
import { useHeroCarousel } from "../components/useHeroCarousel";
import { LandingSections } from "../components/LandingSections";
import { Logo } from "@/components/shared/Screen";
import { Theme } from "@/components/shared/Theme";
import s from "./Landing.module.css";

const slides = [
  [
    "Dating should",
    "feel different.",
    "Meet people who share your energy, your interests, and your idea of a good time.",
    "Duo high-fiving with Nova and Hug nearby",
  ],
  [
    "Start with",
    "a spark.",
    "Share the things you love and find someone who gets just as excited about them.",
    "Pip waving with Bloom and Nori",
  ],
  [
    "A simple hello",
    "goes far.",
    "When you both like each other, turn a shared interest into your first conversation.",
    "Echo with Mello and Chime",
  ],
];
const cast = [
  ["duo", "nova", "hug"],
  ["pip", "bloom", "nori"],
  ["echo", "mello", "chime"],
];
const steps = [
  {
    mascot: "nori",
    title: "Tell your story",
    text: "Choose your photos, add a short bio, and pick the interests that make you, you.",
  },
  {
    mascot: "roam",
    title: "Discover your people",
    text: "Explore nearby profiles and like someone who catches your eye.",
  },
  {
    mascot: "echo",
    title: "Start a conversation",
    text: "When the feeling’s mutual, chat opens. Try an icebreaker or send your own hello.",
  },
];
export default function Landing() {
  useRecheckSessionOnRestore();
  const { page, disabled } = useLandingMotion();
  const [menu, setMenu] = useState(false);
  const { root, active, setActive, auto, interactions } = useHeroCarousel(
    slides.length,
    disabled || menu,
  );
  return (
    <main
      ref={page}
      id="top"
      className={s.page}
      onKeyDown={(e) => {
        if (e.key === "Escape") setMenu(false);
      }}
    >
      <header className={s.header}>
        <div className={s.wrap} data-reveal="header">
          <Logo />
          <motion.nav
            initial={false}
            animate={
              menu && !disabled
                ? { clipPath: ["inset(0 0 100%)", "inset(0 0 0%)"] }
                : { clipPath: "none" }
            }
            transition={{
              duration: menu && !disabled ? 0.23 : 0,
              ease: "easeOut",
            }}
            aria-label="Main"
            id="landing-nav"
            className={menu ? s.expanded : ""}
            onClick={() => setMenu(false)}
          >
            <Link href="/about">About</Link>
            <a href="#steps">How it works</a>
            <a href="#features">Features</a>
            <a href="#safety">Safety</a>
            <a href="#plans">
              <Crown size={17} /> VYBE Pro
            </a>
          </motion.nav>
          <div className={s.actions}>
            <Theme />
            <Link href="/login">Log in</Link>
            <Link className={s.cta} href="/register">
              Get started
            </Link>
            <button
              type="button"
              aria-label={menu ? "Close navigation" : "Open navigation"}
              className={s.menu}
              aria-controls="landing-nav"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <motion.span
                key={String(menu)}
                initial={disabled ? false : { rotate: -60, scale: 0.75 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ duration: 0.2 }}
              >
                {menu ? <X /> : <Menu />}
              </motion.span>
            </button>
          </div>
        </div>
      </header>
      <section
        ref={root}
        {...interactions}
        className={s.hero}
        aria-label="Meet VYBE"
        aria-roledescription="carousel"
      >
        <div className={s.image} role="img" aria-label={slides[active][3]}>
          <div className={s.orbit} data-orbit="">
            <div className={s.ring} />
            <div className={s.ring} />
            {[s.lead, s.star, s.friend].map((position, i) => (
              <div key={position} data-character="" className={position}>
                <div data-float="" className={s.slideStack}>
                  {cast.map((group, slide) => (
                    <img
                      key={group[i]}
                      data-slide={slide}
                      aria-hidden={active !== slide}
                      alt=""
                      width={304}
                      height={304}
                      fetchPriority={
                        slide !== 0 ? "low" : i === 0 ? "high" : "auto"
                      }
                      src={"/assets/mascots/" + group[i] + ".webp"}
                    />
                  ))}
                </div>
              </div>
            ))}
            <svg
              viewBox="0 0 600 500"
              className={s.sparkles}
              aria-hidden="true"
            >
              {[
                [65, 275, 1.1],
                [500, 135, 0.9],
                [170, 54, 0.6],
                [534, 326, 0.7],
                [210, 440, 0.65],
                [34, 332, 0.4],
                [552, 233, 0.45],
              ].map(([x, y, k], i) => (
                <g key={i} transform={`translate(${x},${y}) scale(${k})`}>
                  <path
                    data-star=""
                    d="M0 -21 Q2 -2 17 0 Q2 2 0 21 Q-2 2 -17 0 Q-2 -2 0 -21Z"
                    fill={i % 2 ? "#c0aaff" : "currentColor"}
                  />
                </g>
              ))}
              <path
                data-doodle=""
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                d="M103 361l-28 12m41 5-22 24m40-15-7 24"
              />
            </svg>
            <svg
              data-doodle=""
              className={s.heart}
              aria-hidden="true"
              viewBox="0 0 150 135"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M52 119C47 93 11 67 16 36C21 6 52 22 62 60C83 17 130 26 111 57C95 83 68 91 51 122M58 110Q69 99 83 91" />
              <path d="M103 18L111 5M123 28L140 17M130 44L145 43" />
            </svg>
          </div>
        </div>
        <div className={s.wrap}>
          <div className={s.copy}>
            <div
              className={s.slideStack}
              aria-live={auto ? "off" : "polite"}
              aria-atomic="true"
            >
              {slides.map(([title, accent, description], slide) => (
                <div
                  key={title}
                  data-slide={slide}
                  aria-hidden={active !== slide}
                >
                  <h1>
                    <span>{title}</span>
                    <br />
                    <span>
                      {accent}
                      <svg
                        viewBox="0 0 400 28"
                        aria-hidden="true"
                        preserveAspectRatio="none"
                      >
                        <path
                          d="M2 24Q138 -8 395 8C398 9 396 12 390 12Q173 6 6 28Z"
                          fill="currentColor"
                        />
                      </svg>
                    </span>
                  </h1>
                  <p>{description}</p>
                </div>
              ))}
            </div>
            <div data-enter="" className={s.links}>
              <Link href="/register" className={s.cta}>
                Find your connection <ArrowRight size={21} />
              </Link>
              <a href="#steps">
                How it works <ArrowDown size={17} />
              </a>
            </div>
          </div>
          <div className={s.controls}>
            <button
              aria-label="Previous slide"
              onClick={() =>
                setActive((active + slides.length - 1) % slides.length)
              }
            >
              <ArrowLeft size={19} />
            </button>
            <div className={s.dots}>
              {slides.map(([title], i) => (
                <button
                  key={title}
                  aria-label={"Show slide " + (i + 1)}
                  aria-pressed={active === i}
                  onClick={() => setActive(i)}
                >
                  <i />
                </button>
              ))}
            </div>
            <button
              aria-label="Next slide"
              onClick={() => setActive((active + 1) % slides.length)}
            >
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      </section>
      <section className={s.wrap} id="steps">
        <div className={s.heading} data-reveal="copy">
          <h2>How it works</h2>
          <img src="/assets/mascots/pip.webp" alt="" width="76" height="76" />
          <Link href="/how">
            Learn more <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className={s.cards}>
          {steps.map(({ mascot, title, text }, i) => (
            <article key={title} data-reveal="card" data-order={i}>
              <div>
                <img
                  src={"/assets/mascots/" + mascot + ".webp"}
                  alt=""
                  width="94"
                  height="94"
                />
                <span>0{i + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <LandingSections paused={disabled} />
    </main>
  );
}
