import { Logo } from "@/components/shared/Screen";
import { Theme } from "@/components/shared/Theme";
import { Contact } from "../components/Contact";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Pricing } from "../components/Pricing";
import { LegalPage } from "../components/LegalPage";
import { ProductGuide } from "../components/ProductGuide";
const links = {
  Home: "home",
  About: "about",
  "How it works": "how",
  Features: "features",
  Pricing: "pricing",
  Contact: "contact",
  Privacy: "policy",
  Terms: "terms",
};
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
export function Info({
  title,
}: {
  title: Exclude<keyof typeof links, "Home"> | "Crew";
}) {
  return (
    <main className="info-page mx-auto min-h-dvh max-w-7xl px-[5vw] pt-6 stack gap-8 lg:gap-(--page-space) lg:pt-[min(1.5rem,var(--page-space))]">
      <header className="row justify-between mb-7">
        <Logo />
        <nav className="hidden md:flex gap-1">
          {Object.entries(links)
            .slice(1, 6)
            .map(([label, url]) => (
              <Link
                key={url}
                href={"/" + url}
                aria-current={title === label ? "page" : undefined}
                className="px-2.5 py-1.5 decoration-2 underline-offset-8 hover:underline aria-[current=page]:text-primary aria-[current=page]:underline lg:px-3"
              >
                {label}
              </Link>
            ))}
        </nav>
        <div className="row">
          <Theme />
          <Button asChild variant="outline">
            <Link href="/login">Log in</Link>
          </Button>
        </div>
      </header>
      {title === "Pricing" ? (
        <Pricing />
      ) : title === "About" ||
        title === "How it works" ||
        title === "Features" ? (
        <ProductGuide title={title} />
      ) : title === "Privacy" || title === "Terms" ? (
        <LegalPage title={title} />
      ) : title === "Crew" ? (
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
        <section className="grid items-start gap-6 md:grid-cols-[.9fr_1.1fr] md:gap-10 lg:gap-16">
          <div className="grid grid-cols-[1fr_auto] grid-rows-[1rem_auto] items-start gap-y-5 lg:gap-y-[min(1.25rem,var(--page-space))] md:grid-cols-1">
            <span className="eyebrow text-primary">Contact VYBE</span>
            <h1 className="text-[clamp(2.25rem,9vw,4rem)] leading-none md:text-[min(6vw,8svh,4.75rem)]">
              We’re
              <br />
              <span className="text-primary">listening.</span>
            </h1>
            <p className="col-span-full max-w-sm text-pretty md:text-lg">
              Need help with your account or have an idea for VYBE? Send our
              support team a message.
            </p>
            <img
              src="/assets/mascots/echo.webp"
              alt=""
              className="mascot self-center col-start-2 row-start-1 row-span-2 size-[30vw] object-contain md:col-start-1 md:row-auto md:size-[min(24vw,32svh,18rem)] md:justify-self-center"
            />
          </div>
          <Contact />
        </section>
      )}
      <footer className="row mt-auto border-t py-5 lg:py-[min(1.25rem,var(--page-space))] gap-5 text-sm">
        {Object.entries(links).map(([label, url]) => (
          <Link key={url} href={"/" + url}>
            {label}
          </Link>
        ))}
      </footer>
    </main>
  );
}
