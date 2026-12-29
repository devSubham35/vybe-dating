import Link from "next/link";
import {
  ArrowUpRight,
  CreditCard,
  FileText,
  HeartHandshake,
  LockKeyhole,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";
import { legal } from "@/lib/legal";

const icons = {
  Privacy: [UserRound, LockKeyhole, SlidersHorizontal],
  Terms: [UserRound, HeartHandshake, CreditCard],
};

export function LegalPage({ title }: { title: keyof typeof legal }) {
  const [headline, highlight, description, mascot, sections] = legal[title];
  return (
    <article className="stack gap-7 lg:gap-[min(1.25rem,var(--page-space))]">
      <div className="grid grid-cols-[1fr_auto] items-center gap-y-5 sm:gap-x-4">
        <nav
          aria-label="Legal documents"
          className="col-span-2 flex w-fit self-start rounded-full border bg-card p-1 sm:col-span-1"
        >
          {([["Privacy", "/policy", ShieldCheck], ["Terms", "/terms", FileText]] as const).map(
            ([label, href, Icon]) => (
              <Link
                key={label}
                href={href}
                aria-current={title === label ? "page" : undefined}
                className="flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary"
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            ),
          )}
        </nav>
        <h1 className="text-[clamp(2rem,5vw,4.5rem)] leading-none text-balance">
          {headline} <span className="text-primary">{highlight}</span>
        </h1>
        <p className="col-span-2 self-start text-lg sm:col-span-1">
          {description}
        </p>
        <img
          src={`/assets/mascots/${mascot}.webp`}
          alt=""
          className="mascot col-start-2 row-start-2 size-[24vw] object-contain sm:row-span-3 sm:row-start-1 sm:size-44 lg:size-[clamp(10rem,26svh,14rem)]"
        />
      </div>
      <div className="grid gap-7 border-y py-7 lg:grid-cols-3 lg:gap-9 lg:py-[min(2rem,var(--page-space))]">
        {sections.map(([heading, body], index) => {
          const Icon = icons[title][index];
          return (
            <section key={heading} className="stack">
              <h2 className="flex items-center gap-3 text-xl tracking-tight lg:flex-col lg:items-start">
                <Icon className="size-7 shrink-0 text-primary" strokeWidth={1.7} aria-hidden />
                {heading}
              </h2>
              <ul className="grid list-disc gap-2.5 pl-4 leading-6 text-muted-foreground marker:text-primary">
                {body.split(/(?<=\.)\s+/).map((point) => (
                  <li key={point} className="pl-1 text-pretty">{point}</li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <div className="row justify-between">
        <span className="font-semibold">
          {title === "Privacy" ? "Questions about your data?" : "Questions about these terms?"}
        </span>
        <Link href="/contact" className="flex items-center gap-2 py-2 font-semibold text-primary">
          Contact us <ArrowUpRight className="size-4" aria-hidden />
        </Link>
      </div>
    </article>
  );
}

