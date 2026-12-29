import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { dailyLikes, price } from "@/lib/constants";
import type { History } from "../types";

export const planMascots = { Free: "hop", Plus: "nova", Pro: "onyx" };

const features = {
  Free: [
    dailyLikes + " likes every 24 hours",
    "Match and chat",
    "Search by city and interest",
  ],
  Plus: [
    "Everything in Free",
    "Unlimited likes",
    "Goal and verification filters",
  ],
  Pro: ["Everything in Plus", "See who likes you", "Weekly 30-minute boost"],
};
export function Plans({ data }: { data: History }) {
  const [months, set] = useState<1 | 12>(1);
  useEffect(() => {
    if (window.location.hash === "#plans")
      document.getElementById("plans")?.scrollIntoView();
  }, []);
  return (
    <section
      id="plans"
      className="@container grid scroll-mt-40 gap-5 lg:scroll-mt-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl tracking-tight">
            {data.active ? "Compare plans" : "Choose your plan"}
          </h2>
          <p className="mt-1.5 text-sm">
            Pay once per term. No automatic renewals.
          </p>
        </div>
        <div
          role="group"
          aria-label="Billing period"
          className="flex rounded-full border bg-card p-1 [&_button]:!rounded-full [&_button]:!min-h-10 [&_button]:text-xs sm:[&_button]:text-sm max-[380px]:[&_button]:px-2"
        >
          {([1, 12] as const).map((m) => (
            <Button
              key={m}
              aria-pressed={months === m}
              variant={months === m ? "default" : "ghost"}
              onClick={() => set(m)}
            >
              {m === 1 ? (
                "Monthly"
              ) : (
                <>
                  Annual{" "}
                  <span className="rounded-full bg-accent-foreground/10 px-2 py-1 text-xs text-accent-foreground in-aria-pressed:bg-black/10 in-aria-pressed:text-black">
                    2 months free
                  </span>
                </>
              )}
            </Button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 @min-[660px]:grid-cols-3">
        {(["Free", "Plus", "Pro"] as const).map((plan) => (
          <article
            key={plan}
            className={
              "panel stack gap-5 bg-radial-[at_90%_0%] to-transparent to-60% @min-[660px]:p-4 @min-[880px]:p-6 " +
              (plan === data.plan
                ? "border-accent-foreground/60 from-accent-foreground/15"
                : plan === "Plus"
                  ? "from-violet-400/15"
                  : "from-foreground/5")
            }
          >
            <div className="@container flex items-center justify-between gap-1">
              <div className="stack shrink-0 gap-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-xl tracking-tight">{plan}</h3>
                  {data.plan === plan && (
                    <span className="rounded-full bg-accent-foreground/10 px-2 py-1 text-[11px] font-semibold text-accent-foreground">
                      Current
                    </span>
                  )}
                </div>
                <strong className="text-3xl leading-none tracking-tight @min-[255px]:text-4xl">
                  ₹
                  {plan === "Free"
                    ? 0
                    : (price(plan, months) / 100).toLocaleString("en-IN")}
                  <span className="ml-1 text-xs font-medium tracking-normal text-muted-foreground">
                    {months === 1 ? "/mo" : "/yr"}
                  </span>
                </strong>
              </div>
              <img
                src={`/assets/mascots/${planMascots[plan]}.webp`}
                alt=""
                className="h-24 w-28 min-w-0 object-contain object-right @max-[220px]:h-20"
              />
            </div>
            <ul className="flex-1 space-y-3 border-t pt-5 text-sm">
              {features[plan].map((feature) => (
                <li className="flex items-start gap-2" key={feature}>
                  <Check
                    className="size-5 shrink-0 rounded-full bg-accent-foreground/10 p-1 text-accent-foreground"
                    strokeWidth={3}
                  />
                  {feature}
                </li>
              ))}
            </ul>
            {!data.active &&
              (plan === "Free" ? (
                <Button disabled variant="outline">
                  Current plan
                </Button>
              ) : (
                <Button
                  asChild
                  variant={plan === "Pro" ? "default" : "outline"}
                >
                  <Link
                    href={
                      "/subscription/checkout?plan=" +
                      plan +
                      "&months=" +
                      months
                    }
                  >
                    Choose {plan}
                    <ArrowRight aria-hidden />
                  </Link>
                </Button>
              ))}
          </article>
        ))}
      </div>
    </section>
  );
}
