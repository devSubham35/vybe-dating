"use client";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { format, addDays, addMinutes, isFuture } from "date-fns";
import { Screen } from "@/components/shared/Screen";
import { Results, Pager } from "@/components/shared/Results";
import { Button } from "@/components/ui/button";
import { useMembership, useManage, usePayment } from "../hooks/useSubscription";
import { Plans } from "../components/Plans";
import { Checkout } from "../components/Checkout";
import type { History } from "../types";
const titles = {
  plans: "Choose your plan",
  membership: "Membership",
  checkout: "Checkout",
  history: "Billing history",
  paying: "Checking payment",
  "payment-success": "Payment status",
  "payment-failed": "Checkout incomplete",
};
function Membership({ data: d }: { data: History }) {
  const manage = useManage(),
    [confirm, set] = useState(false);
  const next = d.boostedAt && addDays(d.boostedAt, 7);
  return (
    <div className="panel stack max-w-xl">
      <h2>VYBE {d.plan}</h2>
      <p>
        {d.active && d.expires
          ? "Active until " + format(d.expires, "PPp")
          : "Discover people, match and chat for free."}
      </p>
      {d.plan === "Pro" && (
        <Button
          disabled={manage.isPending || (!!next && isFuture(next))}
          onClick={() => manage.mutate({ action: "boost" })}
        >
          {next && isFuture(next)
            ? isFuture(addMinutes(d.boostedAt!, 30))
              ? "Boost active"
              : "Next boost " + format(next, "PP")
            : "Boost for 30 minutes"}
        </Button>
      )}
      <Button asChild>
        <Link href="/subscription/plans">Compare plans</Link>
      </Button>
      <Link className="menu-link" href="/subscription/history">
        Billing history →
      </Link>
      {d.active &&
        (confirm ? (
          <>
            <p>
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
            <Button variant="outline" onClick={() => set(false)}>
              Keep membership
            </Button>
          </>
        ) : (
          <Button variant="ghost" onClick={() => set(true)}>
            Cancel membership
          </Button>
        ))}
    </div>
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
            <Link href={row?.paidAt ? "/subscription" : "/subscription/plans"}>
              {row?.paidAt ? "View membership" : "Compare plans"}
            </Link>
          </Button>
        </div>
      )}
    </Results>
  );
}
export function Billing({ screen }: { screen: keyof typeof titles }) {
  const [page, setPage] = useState(0);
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
      {screen === "checkout" ? (
        <Checkout />
      ) : screen === "paying" || screen.startsWith("payment-") ? (
        <PaymentStatus failed={screen === "payment-failed"} />
      ) : (
        <Summary screen={screen} page={page} setPage={setPage} />
      )}
      {screen !== "membership" && (
        <Link href="/subscription">Membership →</Link>
      )}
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
      layout={
        screen === "plans"
          ? "plans"
          : screen === "history"
            ? "notices"
            : "billing"
      }
    >
      {(d) =>
        screen === "plans" ? (
          <Plans data={d} />
        ) : screen === "history" ? (
          <>
            {!d.payments.length && <p>No charges yet.</p>}
            {d.payments.map((p) => (
              <Link
                className="menu-link"
                href={"/subscription/paying?order=" + encodeURIComponent(p.id)}
                key={p.id}
              >
                <span>
                  {p.plan} · {p.months === 1 ? "Monthly" : "Annual"}
                  <br />
                  <small>
                    {format(p.createdAt, "PP")} ·{" "}
                    {p.paidAt ? "Paid" : p.failedAt ? "Failed" : "Pending"}
                  </small>
                </span>
                ₹{p.amount / 100}
              </Link>
            ))}
            <Pager {...{ page, setPage, count: d.payments.length }} />
          </>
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
