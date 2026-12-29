"use client";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { format, addDays, addMinutes, isFuture } from "date-fns";
import { Screen } from "@/components/shared/Screen";
import { Results } from "@/components/shared/Results";
import { Button } from "@/components/ui/button";
import { useMembership, useManage, usePayment } from "../hooks/useSubscription";
import {
  ArrowLeft,
  Crown,
  Heart,
  MessageCircle,
  ReceiptText,
  SlidersHorizontal,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { dailyLikes } from "@/lib/constants";
import { BillingHistory, PaymentList } from "../components/BillingHistory";
import { Plans, planMascots } from "../components/Plans";
import { Checkout } from "../components/Checkout";
import type { History } from "../types";
const titles = {
  membership: "Subscription",
  checkout: "Checkout",
  history: "Billing history",
  paying: "Checking payment",
  "payment-success": "Payment status",
  "payment-failed": "Checkout incomplete",
};
const benefits = {
  Free: [
    { icon: Heart, title: dailyLikes + " likes", detail: "Every 24 hours" },
    { icon: Users, title: "Matches", detail: "Mutual likes" },
    { icon: MessageCircle, title: "Free chat", detail: "With matches" },
  ],
  Plus: [
    { icon: Heart, title: "Unlimited likes", detail: "No daily limit" },
    {
      icon: SlidersHorizontal,
      title: "Filter by goal",
      detail: "Dating preferences",
    },
    { icon: Users, title: "Verified profiles", detail: "Filter by status" },
  ],
  Pro: [
    { icon: Sparkles, title: "Plus benefits", detail: "All included" },
    { icon: Heart, title: "Incoming likes", detail: "See who likes you" },
    { icon: Zap, title: "Weekly boost", detail: "30 minutes" },
  ],
};

function Membership({ data: d }: { data: History }) {
  const manage = useManage(),
    [confirm, set] = useState(false);
  const next = d.boostedAt && addDays(d.boostedAt, 7);
  return (
    <>
      <section className="@container overflow-hidden rounded-3xl border bg-card bg-[radial-gradient(ellipse_22rem_16rem_at_6rem_0%,color-mix(in_srgb,var(--color-accent-foreground)_18%,transparent),transparent)]">
        <div className="grid items-center gap-4 p-5 @3xl:grid-cols-[38%_1fr] @3xl:gap-0 @3xl:p-7">
          <div className="flex items-center gap-4 @4xl:gap-6">
            <img
              src={`/assets/mascots/${planMascots[d.plan]}.webp`}
              alt=""
              className="size-20 object-contain @md:size-24 @4xl:size-32"
            />
            <div>
              <span className="flex items-center gap-2 text-sm font-semibold text-accent-foreground">
                <Crown className="size-4" aria-hidden />
                Current plan
              </span>
              <h2 className="mt-2 text-2xl @md:text-3xl @4xl:text-4xl">
                VYBE {d.plan}
              </h2>
            </div>
          </div>
          <ul className="grid gap-4 border-t pt-5 @sm:grid-cols-3 @3xl:gap-0 @3xl:border-t-0 @3xl:border-l @3xl:pt-0 @3xl:pl-4">
            {benefits[d.plan].map(({ icon: Icon, title, detail }) => (
              <li
                key={title}
                className="flex items-center gap-3 @sm:flex-col @sm:gap-2 @sm:text-center"
              >
                <Icon
                  aria-hidden
                  className="size-5 text-accent-foreground @sm:size-6"
                />
                <div className="flex flex-1 flex-wrap items-baseline justify-between gap-x-2 @sm:block">
                  <strong className="text-sm @4xl:text-base">{title}</strong>
                  <span className="block text-xs text-muted-foreground @sm:mt-1 @4xl:text-sm">
                    {detail}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
        {((d.active && d.expires) || d.plan === "Pro") && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4 @3xl:px-8">
            {d.active && d.expires && (
              <p className="text-sm">
                Active until {format(d.expires, "d MMM yyyy, h:mm a")}. No
                automatic renewal.
              </p>
            )}
            {d.plan === "Pro" && (
              <Button
                variant="outline"
                disabled={manage.isPending || (!!next && isFuture(next))}
                onClick={() => manage.mutate({ action: "boost" })}
              >
                <Zap aria-hidden />
                {next && isFuture(next)
                  ? isFuture(addMinutes(d.boostedAt!, 30))
                    ? "Boost active"
                    : "Next boost " + format(next, "PP")
                  : "Boost for 30 minutes"}
              </Button>
            )}
          </div>
        )}
      </section>
      <Plans data={d} />
      {d.active && d.payments.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl tracking-tight">Recent payments</h2>
          <PaymentList payments={d.payments.slice(0, 3)} />
        </section>
      )}
      {d.active && (
        <div
          id="manage-membership"
          className={
            confirm ? "panel flex flex-wrap gap-3" : "justify-self-start"
          }
        >
          {confirm ? (
            <>
              <p className="w-full" role="alert">
                Switching to Free ends your prepaid access immediately. This
                cannot be undone.
              </p>
              <Button
                disabled={manage.isPending}
                variant="destructive"
                onClick={() =>
                  manage.mutate(
                    { action: "cancel" },
                    { onSuccess: () => set(false) },
                  )
                }
              >
                Switch to Free now
              </Button>
              <Button
                disabled={manage.isPending}
                variant="outline"
                onClick={() => set(false)}
              >
                Keep membership
              </Button>
            </>
          ) : (
            <Button
              variant="ghost"
              className="text-muted-foreground"
              onClick={() => set(true)}
            >
              Cancel membership
            </Button>
          )}
        </div>
      )}
    </>
  );
}
function PaymentStatus({ failed }: { failed: boolean }) {
  const order = useSearchParams().get("order") || "",
    { row, query } = usePayment(order);
  return (
    <Results query={query} layout="billing">
      {() => (
        <div className="panel stack">
          <h2>
            {row?.paidAt
              ? "Payment received"
              : row?.failedAt
                ? "Payment failed"
                : failed
                  ? "Checkout did not complete"
                  : row
                    ? "Awaiting confirmation"
                    : "No payment selected"}
          </h2>
          <p>
            {row?.paidAt
              ? "VYBE " + row.plan + " · ₹" + row.amount / 100
              : row && !row.failedAt
                ? "Check billing history before paying again. Access begins only after capture."
                : "No new membership has been confirmed."}
          </p>
          <Link href="/subscription/history">Billing history →</Link>
          <Button asChild>
            <Link href={row?.paidAt ? "/subscription" : "/subscription#plans"}>
              {row?.paidAt ? "View subscription" : "Compare plans"}
            </Link>
          </Button>
        </div>
      )}
    </Results>
  );
}
export function Billing({ screen }: { screen: keyof typeof titles }) {
  const [page, setPage] = useState(0);
  if (screen === "history" || screen === "membership" || screen === "checkout")
    return (
      <section className="grid w-full grid-cols-1 gap-6">
        <header className="flex flex-wrap items-center gap-3">
          {screen !== "membership" && (
            <Button
              asChild
              variant="outline"
              size="icon"
              className="size-11 rounded-full"
            >
              <Link href="/subscription" aria-label="Back to subscription">
                <ArrowLeft />
              </Link>
            </Button>
          )}
          <h1 className="mr-auto text-3xl sm:text-5xl">{titles[screen]}</h1>

          {screen === "membership" && (
            <Button asChild variant="outline">
              <Link href="/subscription/history">
                <ReceiptText aria-hidden />
                Billing history
              </Link>
            </Button>
          )}
        </header>
        {screen === "checkout" ? (
          <Checkout />
        ) : (
          <Summary screen={screen} page={page} setPage={setPage} />
        )}
      </section>
    );
  return (
    <Screen
      title={titles[screen]}
      mascot={
        screen === "paying"
          ? "tock"
          : screen === "payment-success"
            ? "bloom"
            : screen === "payment-failed"
              ? "quiz"
              : "onyx"
      }
    >
      <PaymentStatus failed={screen === "payment-failed"} />
      <Link href="/subscription">Subscription →</Link>
    </Screen>
  );
}
function Summary({
  screen,
  page,
  setPage,
}: {
  screen: string;
  page: number;
  setPage: (v: number) => void;
}) {
  const query = useMembership(page);
  return (
    <Results
      query={query}
      layout={screen === "history" ? "notices" : "membership"}
    >
      {(d) =>
        screen === "history" ? (
          <BillingHistory payments={d.payments} page={page} setPage={setPage} />
        ) : (
          <Membership data={d} />
        )
      }
    </Results>
  );
}
export default function Subscription() {
  return <Billing screen="membership" />;
}
