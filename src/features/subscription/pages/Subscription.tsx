"use client";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { format, addDays, addMinutes, isFuture } from "date-fns";
import { ArrowRight, BadgeCheck, CircleAlert, Clock3 } from "lucide-react";
import { Results } from "@/components/shared/Results";
import { Button } from "@/components/ui/button";
import { useMembership, useManage, usePayment } from "../hooks/useSubscription";
import {
  ArrowLeft,
  CirclePlus,
  Crown,
  Heart,
  MessageCircle,
  ReceiptText,
  SlidersHorizontal,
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
    { icon: CirclePlus, title: "Plus benefits", detail: "All included" },
    { icon: Heart, title: "Incoming likes", detail: "See who likes you" },
    { icon: Zap, title: "Weekly boost", detail: "30 minutes" },
  ],
};

function Membership({ data: d }: { data: History }) {
  const manage = useManage();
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
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl tracking-tight">Recent payments</h2>
            <Link
              href="/subscription/history"
              className="flex items-center gap-1.5 py-2 text-sm font-semibold text-accent-foreground"
            >
              View all <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <PaymentList payments={d.payments.slice(0, 3)} />
        </section>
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
        <section className="mx-auto mt-6 grid w-full max-w-lg justify-items-center gap-5 rounded-3xl border bg-card p-5 text-center sm:mt-12 sm:p-9">
          <div className="relative">
            <img
              src={
                "/assets/mascots/" +
                (row?.paidAt
                  ? "bloom"
                  : row?.failedAt || failed
                    ? "quiz"
                    : "tock") +
                ".webp"
              }
              className="size-28"
              alt=""
            />
            <span className="absolute bottom-0 right-0 rounded-full bg-card p-1">
              {row?.paidAt ? (
                <BadgeCheck className="size-8 text-accent-foreground" />
              ) : row?.failedAt || failed ? (
                <CircleAlert className="size-8 text-rose-400" />
              ) : (
                <Clock3 className="size-8 text-muted-foreground" />
              )}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl" role="status">
            {row?.paidAt
              ? "Payment received"
              : row?.failedAt
                ? "Payment failed"
                : failed
                  ? "Checkout did not complete"
                  : row
                    ? "Awaiting confirmation"
                    : "No payment selected"}
          </h1>
          {row && (
            <dl className="grid w-full gap-3 rounded-2xl border bg-background/50 p-4 text-left text-sm">
              {[
                ["Plan", "VYBE " + row.plan],
                ["Billing period", row.months === 12 ? "Annual" : "Monthly"],
                [
                  row.paidAt ? "Paid on" : "Order date",
                  format(row.paidAt || row.createdAt, "d MMM yyyy, h:mm a"),
                ],
                [
                  row.paidAt ? "Amount paid" : "Order amount",
                  "₹" + (row.amount / 100).toLocaleString("en-IN"),
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-3 last:border-t last:pt-3"
                >
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {!row?.paidAt && (
            <p className="text-sm">
              {row && !row.failedAt
                ? "Check billing history before paying again. Access begins only after capture."
                : "No new membership has been confirmed."}
            </p>
          )}
          <Button asChild className="w-full">
            <Link href={row?.paidAt ? "/subscription" : "/subscription#plans"}>
              {row?.paidAt ? "View subscription" : "Compare plans"}
              <ArrowRight />
            </Link>
          </Button>
          <Link
            className="flex items-center gap-2 text-sm font-medium hover:underline"
            href="/subscription/history"
          >
            <ReceiptText size={16} />
            Billing history
          </Link>
        </section>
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
  return <PaymentStatus failed={screen === "payment-failed"} />;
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
