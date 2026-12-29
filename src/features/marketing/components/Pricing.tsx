"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { planMascots } from "@/features/subscription/components/Plans";
import { dailyLikes, price } from "@/lib/constants";

const benefits = {
  Free: [
    `${dailyLikes} likes every 24 hours`,
    "Match and chat",
    "Search by city and interests",
  ],
  Plus: [
    "Everything in Free",
    "Unlimited likes",
    "Filter by goals and verification",
  ],
  Pro: [
    "Everything in Plus",
    "See who likes you",
    "One 30-minute boost each week",
  ],
};

const rupees = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN");

export function Pricing() {
  const [months, setMonths] = useState<1 | 12>(1);
  const annual = months === 12;

  return (
    <section className="stack gap-8 lg:gap-[min(2rem,var(--page-space))]">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="stack gap-5 lg:gap-[min(1.25rem,var(--page-space))]">
          <span className="eyebrow">Pricing</span>
          <h1 className="text-[clamp(2.6rem,5.6vw,5rem)]">
            Pick your <span className="text-primary">plan.</span>
          </h1>
          <p className="text-lg">Start free. Upgrade whenever you like.</p>
        </div>
        <div
          role="group"
          aria-label="Billing period"
          className="inline-flex rounded-full border bg-card p-1 text-sm font-semibold"
        >
          {([1, 12] as const).map((term) => (
            <button
              key={term}
              aria-pressed={months === term}
              onClick={() => setMonths(term)}
              className="rounded-full px-3 py-3 transition-colors hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground sm:px-5"
            >
              {term === 1 ? "Monthly" : "Annual · 2 months free"}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {(["Free", "Plus", "Pro"] as const).map((plan) => {
          const total = plan === "Free" ? 0 : price(plan, months);
          return (
            <article
              key={plan}
              className={`panel stack @container gap-6 lg:gap-[clamp(1rem,var(--page-space),1.5rem)] lg:px-7 lg:py-[min(1.75rem,var(--page-space))] ${
                plan === "Pro"
                  ? "border-primary bg-linear-to-bl from-primary/15 to-transparent to-60%"
                  : ""
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <div className="stack gap-3">
                  <h2>{plan}</h2>
                  <div aria-live="polite">
                    <strong className="text-3xl tracking-tight @[270px]:text-4xl">
                      {rupees(total)}
                    </strong>
                    <span className="block text-sm text-muted-foreground @[220px]:ml-1 @[220px]:inline">
                      /{annual ? "year" : "month"}
                    </span>
                  </div>
                </div>
                <img
                  className="mascot h-28 w-[35%] object-contain"
                  src={`/assets/mascots/${planMascots[plan]}.webp`}
                  alt=""
                />
              </div>
              {annual && (
                <p className="text-sm font-semibold text-primary">
                  {plan === "Free"
                    ? "No payment required"
                    : `Save ${rupees(price(plan, 1) * 12 - total)} a year`}
                </p>
              )}
              <ul className="stack flex-1 gap-3 border-t pt-6 text-sm">
                {benefits[plan].map((item) => (
                  <li className="flex gap-2" key={item}>
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button asChild variant={plan === "Pro" ? "default" : "outline"}>
                <Link
                  href={
                    plan === "Free"
                      ? "/register"
                      : `/subscription/checkout?plan=${plan}&months=${months}`
                  }
                >
                  {plan === "Free" ? "Start free" : "Choose " + plan}
                  <ArrowUpRight />
                </Link>
              </Button>
            </article>
          );
        })}
      </div>
      <p className="text-center text-sm">
        One payment per term. No automatic renewals.{" "}
        <Link className="underline underline-offset-4" href="/contact">
          Contact us
        </Link>
      </p>
    </section>
  );
}
