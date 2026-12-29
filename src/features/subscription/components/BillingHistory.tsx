import Link from "next/link";
import { format } from "date-fns";
import { ChevronRight, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pager } from "@/components/shared/Results";
import type { History } from "../types";

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
});

export function PaymentList({ payments }: Pick<History, "payments">) {
  return (
    <ul className="divide-y overflow-hidden rounded-3xl border bg-card">
      {payments.map((payment) => (
        <li key={payment.id}>
          <Link
            className="flex items-center gap-3 px-4 py-5 transition-colors hover:bg-secondary focus-visible:outline-offset-[-3px] sm:gap-5 sm:px-6"
            href={
              "/subscription/paying?order=" + encodeURIComponent(payment.id)
            }
          >
            <ReceiptText
              aria-hidden
              className="hidden size-5 text-muted-foreground sm:block"
            />
            <div className="flex-1">
              <strong className="text-sm sm:text-base">
                VYBE {payment.plan}
              </strong>
              <p className="mt-1 text-xs sm:text-sm">
                {payment.months === 1 ? "Monthly" : "Annual"} ·{" "}
                {format(payment.createdAt, "d MMM yyyy")}
              </p>
            </div>
            <div className="flex flex-col-reverse items-end gap-1.5 sm:flex-row sm:items-center sm:gap-6">
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  payment.paidAt
                    ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                    : payment.failedAt
                      ? "bg-red-500/10 text-red-800 dark:text-red-300"
                      : "bg-amber-500/10 text-amber-800 dark:text-amber-300"
                }`}
              >
                {payment.paidAt
                  ? "Paid"
                  : payment.failedAt
                    ? "Failed"
                    : "Pending"}
              </span>
              <strong className="text-right tabular-nums sm:min-w-24">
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
