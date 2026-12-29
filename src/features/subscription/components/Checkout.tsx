import Script from "next/script";
import { useViewer } from "@/providers/auth-provider";
import { demoViewer } from "@/lib/demo/mode";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useCheckout } from "../hooks/useSubscription";
import { purchase } from "../schemas/payment";
import { price } from "@/lib/constants";
export function Checkout() {
  const demo = useViewer().id === demoViewer.id;
  const params = useSearchParams(),
    { pay, busy } = useCheckout();
  const parsed = purchase.safeParse({
    plan: params.get("plan") ?? "Pro",
    months: Number(params.get("months") ?? 1),
  });
  if (!parsed.success)
    return <Link href="/subscription/plans">Select a valid plan</Link>;
  const { plan, months } = parsed.data;
  return (
    <div className="panel stack max-w-lg">
      {!demo && <Script src="https://checkout.razorpay.com/v1/checkout.js" />}
      <h2>VYBE {plan}</h2>
      <p>
        {months === 12 ? "Annual" : "Monthly"} access · no automatic renewal
      </p>
      <div className="row justify-between">
        Total today <strong>₹{price(plan, months) / 100}</strong>
      </div>
      <Button disabled={busy} onClick={() => pay(parsed.data)}>
        {demo
          ? "Simulate payment"
          : busy
            ? "Opening checkout…"
            : "Pay with Razorpay"}
      </Button>
      <Link href="/subscription/plans">Change plan</Link>
    </div>
  );
}
