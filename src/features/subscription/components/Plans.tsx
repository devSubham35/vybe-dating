import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { dailyLikes, price } from "@/lib/constants";
import type { History } from "../types";

export const planMascots = { Free: "hop", Plus: "nova", Pro: "onyx" };

export function Plans({ data }: { data: History }) {
  const [months, set] = useState<1 | 12>(1);
  useEffect(() => {
    if (window.location.hash === "#plans")
      document.getElementById("plans")?.scrollIntoView();
  }, []);
  return (
    <section id="plans" className="grid scroll-mt-40 gap-5 lg:scroll-mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2>Choose your plan</h2>
        <div className="flex gap-2 max-[360px]:[&_button]:px-2">
          {([1, 12] as const).map((m) => (
            <Button
              key={m}
              aria-pressed={months === m}
              variant={months === m ? "default" : "outline"}
              onClick={() => set(m)}
            >
              {m === 1 ? "Monthly" : "Annual · 2 months free"}
            </Button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {(["Free", "Plus", "Pro"] as const).map((plan) => (
          <article
            key={plan}
            className={
              "panel stack " + (plan === "Pro" ? "border-primary" : "")
            }
          >
            <div className="@container flex items-center justify-between gap-2">
              <div className="stack shrink-0">
                <h3 className="text-xl">{plan}</h3>
                <strong className="text-3xl @max-[220px]:text-2xl">
                  ₹{plan === "Free" ? 0 : price(plan, months) / 100}
                  <span className="ml-1 text-sm font-medium text-muted-foreground">
                    {months === 1 ? "/month" : "/year"}
                  </span>
                </strong>
              </div>
              <img
                src={`/assets/mascots/${planMascots[plan]}.webp`}
                alt=""
                className="h-20 w-24 min-w-0 object-contain object-right @max-[220px]:w-14"
              />
            </div>
            <p className="flex-1">
              {plan === "Free"
                ? dailyLikes + " likes every 24 hours, matches and chat."
                : plan === "Plus"
                  ? "Unlimited likes and advanced filters."
                  : "All Plus features, incoming likes and a weekly boost."}
            </p>
            {plan === "Free" && !data.active ? (
              <Button disabled variant="outline">
                Current plan
              </Button>
            ) : (
              <Button asChild variant={plan === "Pro" ? "default" : "outline"}>
                <Link
                  href={
                    plan === "Free"
                      ? "#manage-membership"
                      : "/subscription/checkout?plan=" +
                        plan +
                        "&months=" +
                        months
                  }
                >
                  {data.plan === plan
                    ? "Extend plan"
                    : plan === "Free"
                      ? "Manage access"
                      : "Choose " + plan}
                </Link>
              </Button>
            )}
          </article>
        ))}
      </div>
      <p>One payment per term. No automatic renewals.</p>
    </section>
  );
}
