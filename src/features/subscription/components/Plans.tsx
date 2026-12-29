import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { dailyLikes, price } from "@/lib/constants";
import type { History } from "../types";
export function Plans({ data }: { data: History }) {
  const [months, set] = useState<1 | 12>(1);
  return (
    <>
      <div className="row">
        {([1, 12] as const).map((m) => (
          <Button
            key={m}
            variant={months === m ? "default" : "outline"}
            onClick={() => set(m)}
          >
            {m === 1 ? "Monthly" : "Annual · 2 months free"}
          </Button>
        ))}
      </div>
      <div className="gridcards">
        {(["Free", "Plus", "Pro"] as const).map((plan) => (
          <article
            key={plan}
            className={
              "panel stack " + (plan === "Pro" ? "border-primary" : "")
            }
          >
            <h2>{plan}</h2>
            <strong className="text-3xl">
              ₹{plan === "Free" ? 0 : price(plan, months) / 100}
            </strong>
            <p className="flex-1">
              {plan === "Free"
                ? dailyLikes + " likes every 24 hours, matches and chat."
                : plan === "Plus"
                  ? "Unlimited likes and advanced filters."
                  : "All Plus features, incoming likes and a weekly boost."}
            </p>
            <Button asChild variant={plan === "Pro" ? "default" : "outline"}>
              <Link
                href={
                  plan === "Free"
                    ? "/subscription"
                    : "/subscription/checkout?plan=" +
                      plan +
                      "&months=" +
                      months
                }
              >
                {data.plan === plan
                  ? plan === "Free"
                    ? "Current plan"
                    : "Extend plan"
                  : plan === "Free"
                    ? "Manage access"
                    : "Choose " + plan}
              </Link>
            </Button>
          </article>
        ))}
      </div>
      <p>One payment per term. No automatic renewals.</p>
    </>
  );
}
