import { email } from "../schemas/auth";
import { createContext, type RefObject } from "react";
export type Recovery = { email: string; otp: string };
export const RecoveryContext = createContext<RefObject<Recovery | null>>({
  current: null,
});

// Keep the OTP in RecoveryContext only. The address and timer can survive a
// refresh when the browser allows storage, or stay in memory for this page.
type PendingReset = { email: string; resendAt: number };
let fallback: PendingReset | null = null;

export function savePendingReset(pending: PendingReset | null) {
  fallback = pending;
  try {
    if (pending) {
      sessionStorage.setItem("recoveryEmail", pending.email);
      sessionStorage.setItem("recoveryResendAt", String(pending.resendAt));
    } else {
      sessionStorage.removeItem("recoveryEmail");
      sessionStorage.removeItem("recoveryResendAt");
    }
    fallback = null;
  } catch {
    // Storage may be disabled or full.
  }
}

export function pendingReset(): PendingReset | null {
  if (fallback) return fallback;
  try {
    const address = sessionStorage.getItem("recoveryEmail");
    if (!email.safeParse(address).success || !address) return null;
    const deadline = Number(sessionStorage.getItem("recoveryResendAt"));
    return {
      email: address,
      resendAt: Number.isFinite(deadline) ? deadline : 0,
    };
  } catch {
    return null;
  }
}
