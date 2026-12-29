import Link from "next/link";
import { format } from "date-fns";
import { ChevronRight, Check, X, Clock3, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pager } from "@/components/shared/Results";
import { planMascots } from "./Plans";
import type { History } from "../types";

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
});

const statuses = {
  Paid: {
    icon: Check,
    color: "bg-accent-foreground/10 text-accent-foreground",
  },
  Failed: {
    icon: X,
    color:
      "bg-foreground/[0.06] text-foreground [&_svg]:text-destructive dark:[&_svg]:text-rose-400",
  },
  Pending: {
    icon: Clock3,
    color: "bg-foreground/[0.06] text-muted-foreground",
  },
};

function PaymentBadge({ payment }: { payment: History["payments"][number] }) {
  const status = payment.paidAt
    ? "Paid"
    : payment.failedAt
      ? "Failed"
      : "Pending";
  const { icon: Icon, color } = statuses[status];
  return (
    <span
      className={
        "inline-flex h-7 w-fit items-center gap-1.5 rounded-full px-3 text-xs font-semibold " +
        color
      }
    >
      <Icon aria-hidden className="size-3.5" strokeWidth={2.25} />
      {status}
    </span>
  );
}

export function PaymentList({ payments }: Pick<History, "payments">) {
  return (
    <div className="@container overflow-hidden rounded-2xl border bg-card">
      <div
        aria-hidden
        className="hidden grid-cols-[1.4fr_1fr_1fr_1fr_1fr_1rem] gap-3 border-b bg-foreground/[0.035] px-5 py-3 text-xs font-medium text-muted-foreground @min-[640px]:grid"
      >
        <span>Plan</span>
        <span>Billing period</span>
        <span>Order date</span>
        <span>Status</span>
        <span className="text-right">Amount</span>
      </div>
      <ul className="divide-y">
        {payments.map((payment) => (
          <li key={payment.id}>
            <Link
              className="grid grid-cols-[1fr_auto_1rem] items-center gap-2 px-3 py-3 transition-colors hover:bg-foreground/5 hover:opacity-100 focus-visible:outline-offset-[-3px] @min-[640px]:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_1rem] @min-[640px]:gap-3 @min-[640px]:px-5"
              href={
                "/subscription/paying?order=" + encodeURIComponent(payment.id)
              }
            >
              <div className="flex items-center gap-2.5">
                <img
                  className="hidden size-10 object-contain @min-[360px]:block"
                  alt=""
                  src={"/assets/mascots/" + planMascots[payment.plan] + ".webp"}
                />
                <div>
                  <strong className="text-sm font-semibold">
                    VYBE {payment.plan}
                  </strong>
                  <p className="mt-1 text-xs @min-[640px]:hidden">
                    {payment.months === 1 ? "Monthly" : "Annual"} ·{" "}
                    {format(payment.createdAt, "d MMM yyyy")}
                  </p>
                </div>
              </div>
              <span className="hidden text-sm text-muted-foreground @min-[640px]:block">
                {payment.months === 1 ? "Monthly" : "Annual"}
              </span>
              <time
                dateTime={payment.createdAt}
                className="hidden text-sm text-muted-foreground @min-[640px]:block"
              >
                {format(payment.createdAt, "d MMM yyyy")}
              </time>
              <div className="flex flex-col-reverse items-end gap-1 @min-[640px]:contents">
                <PaymentBadge payment={payment} />
                <strong className="text-right text-sm tabular-nums">
                  {rupees.format(payment.amount / 100)}
                </strong>
              </div>
              <ChevronRight
                aria-hidden
                className="size-4 text-muted-foreground"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BillingHistory({
  payments,
  page,
  setPage,
}: Pick<History, "payments"> & {
  page: number;
  setPage: (page: number) => void;
}) {
  return (
    <>
      {payments.length ? (
        <PaymentList payments={payments} />
      ) : (
        <section className="flex flex-col items-center rounded-3xl border bg-card px-5 py-14 text-center sm:py-20">
          <div className="mb-5 rounded-2xl bg-accent-foreground/10 p-4 text-accent-foreground">
            <ReceiptText className="size-8" aria-hidden />
          </div>
          <h2 className="text-2xl">
            {page ? "No older payments" : "No charges yet"}
          </h2>
          {!page && (
            <>
              <p className="mt-2 max-w-xs text-sm leading-relaxed">
                Your membership payments and their status will appear here.
              </p>
              <Button asChild className="mt-6" variant="outline">
                <Link href="/subscription#plans">Compare plans</Link>
              </Button>
            </>
          )}
        </section>
      )}
      <Pager page={page} setPage={setPage} count={payments.length} />
    </>
  );
}
