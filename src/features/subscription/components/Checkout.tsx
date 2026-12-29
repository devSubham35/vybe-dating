import {
  BadgeCheck,
  CircleHelp,
  Crown,
  Heart,
  SlidersHorizontal,
  Users,
  Zap,
  LockKeyhole,
  HeartPlus,
  ReceiptText,
} from "lucide-react";
import { Tabs } from "radix-ui";
import Script from "next/script";
import { Question } from "@/components/shared/Question";
import { useState, useTransition } from "react";
import { useViewer } from "@/providers/auth-provider";
import { demoViewer } from "@/lib/demo/mode";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useCheckout } from "../hooks/useSubscription";
import { purchase } from "../schemas/payment";
import { price } from "@/lib/constants";
import { planMascots } from "./Plans";

export function Checkout() {
  const router = useRouter();
  const [changingSelection, startTransition] = useTransition();
  const demo = useViewer().id === demoViewer.id;
  const params = useSearchParams(),
    { pay, busy } = useCheckout();
  const parsed = purchase.safeParse({
    plan: params.get("plan") ?? "Pro",
    months: Number(params.get("months") ?? 1),
  });
  if (!parsed.success)
    return (
      <div className="panel stack items-start">
        <h2>Plan unavailable</h2>
        <p>Choose a plan and billing period to continue.</p>
        <Button asChild>
          <Link href="/subscription#plans">Compare plans</Link>
        </Button>
      </div>
    );
  const { plan, months } = parsed.data;
  const updateSelection = (tier: typeof plan, term: typeof months) => {
    startTransition(() =>
      router.replace(`/subscription/checkout?plan=${tier}&months=${term}`, {
        scroll: false,
      }),
    );
  };
  const annual = months === 12;
  const monthlyPrice = price(plan, 1) / 100;
  const annualPrice = price(plan, 12) / 100;
  const total = annual ? annualPrice : monthlyPrice;
  const savings = monthlyPrice * 12 - annualPrice;
  const benefits = {
    Plus: [
      {
        icon: Heart,
        title: "Unlimited likes",
        detail: "Like profiles without a daily limit.",
      },
      {
        icon: SlidersHorizontal,
        title: "Relationship goals",
        detail: "Find people looking for the same kind of connection.",
      },
      {
        icon: BadgeCheck,
        title: "Verified profiles",
        detail: "Choose to see only verified profiles.",
      },
    ],
    Pro: [
      {
        icon: Users,
        title: "See who likes you",
        detail: "View incoming likes before you match.",
      },
      {
        icon: Zap,
        title: "Weekly boost",
        detail: "Get 30 minutes of priority in Discover each week.",
      },
    ],
  };
  return (
    <>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.1fr]">
        {!demo && <Script src="https://checkout.razorpay.com/v1/checkout.js" />}
        <Tabs.Root
          value={plan}
          onValueChange={(tier) => {
            if (tier === "Plus" || tier === "Pro")
              updateSelection(tier, months);
          }}
          className="relative isolate overflow-hidden rounded-3xl border bg-card bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--color-accent-foreground)_16%,transparent),transparent_75%)] p-5 sm:p-8"
        >
          <Tabs.List
            aria-label="Membership plan"
            className="relative grid grid-cols-2 gap-1 rounded-2xl border bg-background/80 p-1"
          >
            <span
              aria-hidden
              data-plan={plan}
              className="pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-6px)] rounded-xl bg-primary data-[plan=Pro]:translate-x-[calc(100%+4px)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
            />
            {(["Plus", "Pro"] as const).map((tier) => {
              const Icon = tier === "Plus" ? HeartPlus : Crown;
              return (
                <Tabs.Trigger
                  key={tier}
                  value={tier}
                  disabled={busy || changingSelection}
                  className="relative flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-wait data-[state=active]:text-primary-foreground"
                >
                  <Icon aria-hidden className="size-4" />Y {tier}
                </Tabs.Trigger>
              );
            })}
          </Tabs.List>
          {/* Share one grid cell so the taller panel reserves space at every width. */}
          <div className="grid">
            {(["Plus", "Pro"] as const).map((tier) => (
              <Tabs.Content
                key={tier}
                value={tier}
                forceMount
                className="col-start-1 row-start-1 flex flex-col data-[state=inactive]:invisible data-[state=inactive]:opacity-0 motion-safe:transition-opacity motion-safe:duration-200"
              >
                <div className="flex items-center justify-between gap-3 py-2">
                  <div>
                    <span className="text-sm text-muted-foreground">
                      Selected plan
                    </span>
                    <h2 className="mt-1 text-3xl sm:text-4xl">Y {tier}</h2>
                  </div>
                  <img
                    src={`/assets/mascots/${planMascots[tier]}.webp`}
                    alt=""
                    className="size-28 max-w-[45%] object-contain sm:size-36"
                  />
                </div>
                {tier === "Pro" && (
                  <>
                    <div className="rounded-2xl border border-accent-foreground/30 bg-accent-foreground/10 p-4">
                      <h3 className="flex items-center gap-2 text-base font-semibold tracking-normal text-accent-foreground">
                        <HeartPlus aria-hidden className="size-5 shrink-0" />
                        All Y Plus benefits included
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-foreground">
                        Send unlimited likes and filter by relationship goal or
                        verified status.
                      </p>
                    </div>
                    <h3 className="mt-5 mb-3 text-base font-semibold tracking-normal">
                      Only with Y Pro
                    </h3>
                  </>
                )}
                <ul
                  className={
                    tier === "Pro"
                      ? "grid gap-5"
                      : "grid flex-1 content-evenly gap-5 border-t pt-4"
                  }
                >
                  {benefits[tier].map(({ icon: Icon, title, detail }) => (
                    <li key={title} className="flex items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-foreground/10 text-accent-foreground">
                        <Icon aria-hidden className="size-5" />
                      </span>
                      <div>
                        <h3 className="text-base font-semibold tracking-normal">
                          {title}
                        </h3>
                        <p className="mt-1 text-sm leading-5">{detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Tabs.Content>
            ))}
          </div>
        </Tabs.Root>
        <section className="flex min-w-0 flex-col gap-6 rounded-3xl border bg-card p-5 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl tracking-tight">
            <ReceiptText
              aria-hidden
              className="size-5 text-accent-foreground"
            />
            Order summary
          </h2>
          <fieldset
            disabled={busy || changingSelection}
            className="grid min-w-0 gap-3"
          >
            <legend className="sr-only">Billing period</legend>
            {([1, 12] as const).map((term) => (
              <label
                key={term}
                className="flex cursor-pointer items-center gap-3 rounded-2xl border bg-secondary/30 p-3 hover:border-muted-foreground has-checked:border-accent-foreground has-checked:bg-accent-foreground/10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-disabled:cursor-wait motion-safe:transition-colors sm:p-4"
              >
                <input
                  type="radio"
                  name="billing-period"
                  className="sr-only peer"
                  value={term}
                  checked={months === term}
                  onChange={() => updateSelection(plan, term)}
                />
                <span
                  aria-hidden
                  className="size-4 shrink-0 rounded-full border border-muted-foreground bg-clip-content p-0.5 peer-checked:border-accent-foreground peer-checked:bg-accent-foreground"
                />
                <span className="grid flex-1 gap-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
                    {term === 1 ? "Monthly" : "Annual"}
                    {term === 12 && (
                      <span className="rounded-full bg-accent-foreground/10 px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                        Save ₹{savings}
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground sm:text-sm">
                    {term === 1
                      ? "1 month of access"
                      : "12 months for the price of 10"}
                  </span>
                </span>
                <span className="text-lg font-bold tabular-nums sm:text-xl">
                  ₹
                  {(term === 1 ? monthlyPrice : annualPrice).toLocaleString(
                    "en-IN",
                  )}
                </span>
              </label>
            ))}
          </fieldset>
          <div
            className="mt-auto grid gap-3 text-sm tabular-nums"
            aria-live="polite"
            aria-atomic="true"
          >
            <div className="flex justify-between gap-2">
              <span>
                Y {plan} · {months} {annual ? "months" : "month"}
              </span>
              <span>₹{(monthlyPrice * months).toLocaleString("en-IN")}</span>
            </div>
            {annual ? (
              <div className="flex justify-between text-accent-foreground">
                <span>Annual savings</span>
                <span>−₹{savings}</span>
              </div>
            ) : (
              <div className="flex justify-between text-muted-foreground">
                <span>Billing</span>
                <span>One-time payment</span>
              </div>
            )}
            <div className="mt-2 flex items-center justify-between gap-2 border-t pt-5 text-lg font-semibold">
              Total today
              <strong className="text-3xl tracking-tight">
                ₹{total.toLocaleString("en-IN")}
              </strong>
            </div>
          </div>
          <div>
            <Button
              className="h-13 w-full text-base"
              disabled={busy || changingSelection}
              onClick={() => pay(parsed.data)}
            >
              <LockKeyhole aria-hidden />
              {busy
                ? "Opening checkout…"
                : demo
                  ? "Simulate payment"
                  : "Pay with Razorpay"}
            </Button>
            <p className="mt-3 text-center text-xs">
              Access starts after payment. No automatic renewal.
            </p>
          </div>
        </section>
      </div>
      <section className="rounded-3xl border bg-card px-5 pt-5 pb-2 sm:px-8 sm:pt-6">
        <h2 className="mb-2 flex items-center gap-2.5 text-xl tracking-tight">
          <CircleHelp aria-hidden className="size-5 text-accent-foreground" />
          Billing questions
        </h2>
        <Question
          question="When does my membership start?"
          action={{
            href: "/subscription/history",
            label: "View billing history",
          }}
        >
          Your membership starts as soon as your payment is confirmed.
        </Question>
        <Question question="Will I be charged again?">
          No. You pay once for {annual ? "12 months" : "one month"} of access.
          Your plan will not renew automatically.
        </Question>
        <Question
          question="What if my payment is pending?"
          action={{
            href: "/subscription/history",
            label: "View billing history",
          }}
        >
          Check your payment status in Billing history before trying again to
          avoid paying twice.
        </Question>
      </section>
    </>
  );
}
