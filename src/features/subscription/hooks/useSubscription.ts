import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { useAction, useData } from "@/hooks/useApi";
import { API_ENDPOINTS as E } from "@/api/endpoints";
import { toast } from "sonner";
import { inDemo } from "@/lib/demo/mode";
import type { Order, History, Receipt, Purchase, Management } from "../types";
const s = E.SUBSCRIPTION,
  keys = [s.HISTORY, E.LIKES.LIST, E.DISCOVER.LIST, E.EXPLORE.LIST];
export const useMembership = (page = 0, order = "") =>
  useData<History>(
    s.HISTORY,
    "?page=" + page + "&order=" + encodeURIComponent(order),
  );
export function useManage() {
  return useAction<Management>(s.HISTORY, "PATCH", keys);
}
export function useCheckout() {
  const router = useRouter();
  const checkout = useAction<Purchase, Order>(s.CHECKOUT, "POST", [s.HISTORY]);
  const verify = useAction<Receipt>(s.VERIFY, "POST", keys);
  function pay(data: Purchase) {
    checkout.mutate(data, {
      onError: () => router.push("/subscription/payment-failed"),
      onSuccess: (order) => {
        const Checkout = window.Razorpay;
        const query = "?order=" + encodeURIComponent(order.order_id);
        const route = (state: string) =>
          router.replace("/subscription/" + state + query);
        if (inDemo) return route("payment-success");
        if (!Checkout) {
          toast.error("Razorpay failed to load");
          route("payment-failed");
          return;
        }
        let returned = false;
        const modal = new Checkout({
          ...order,
          name: "VYBE " + data.plan,
          modal: {
            ondismiss: () => {
              if (!returned) route("payment-failed");
            },
          },
          handler: (receipt) => {
            returned = true;
            route("paying");
            verify.mutate(receipt);
          },
        });
        modal.on("payment.failed", () =>
          toast.error("Payment attempt failed. Retry or close checkout."),
        );
        modal.open();
      },
    });
  }
  return { pay, busy: checkout.isPending || verify.isPending };
}
export function usePayment(order: string) {
  const query = useMembership(0, order);
  const path = usePathname();
  const row = order
    ? query.data?.payments.find((v) => v.id === order)
    : undefined;
  const router = useRouter();
  const refetch = query.refetch;
  useEffect(() => {
    if (!row) return;
    if (row.paidAt || row.failedAt) {
      if (!path.endsWith(row.paidAt ? "payment-success" : "payment-failed"))
        router.replace(
          "/subscription/" +
            (row.paidAt ? "payment-success" : "payment-failed") +
            "?order=" +
            encodeURIComponent(order),
        );
      return;
    }
    let count = 0;
    const timer = setInterval(() => {
      if (++count > 12) clearInterval(timer);
      else void refetch();
    }, 2500);
    return () => clearInterval(timer);
  }, [order, row, router, refetch, path]);
  return { query, row };
}
