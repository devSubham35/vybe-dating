import type { receipt, purchase, management } from "./schemas/payment";
import type { z } from "zod";
export type Purchase = z.infer<typeof purchase>;
export type Management = z.infer<typeof management>;
export type Receipt = z.infer<typeof receipt>;
export type Order = {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
};
export type History = {
  active: boolean;
  plan: "Free" | "Plus" | "Pro";
  expires: string | null;
  boostedAt: string | null;
  payments: (Purchase & {
    id: string;
    createdAt: string;
    amount: number;
    paidAt: string | null;
    failedAt: string | null;
  })[];
};
declare global {
  interface Window {
    Razorpay?: new (
      options: Order & {
        name: string;
        handler: (v: Receipt) => void;
        modal: { ondismiss: () => void };
      },
    ) => {
      open: () => void;
      on: (event: "payment.failed", callback: () => void) => void;
    };
  }
}
