import { redirect } from "next/navigation";
import { dashboardViewer } from "@/lib/demo/viewer";
import type { planLink } from "@/features/subscription/planLink";
import type { Mode } from "./types";

export async function requireGuest(
  page: Extract<Mode, "login" | "register" | "verify"> | "deleted" | "landing",
  plan?: ReturnType<typeof planLink>,
) {
  const viewer = await dashboardViewer();
  if (!viewer) return;

  if (page === "login" && plan) redirect(plan.checkout);
  if (page === "verify" && !viewer.emailVerified) redirect("/settings/verify");
  redirect("/discover");
}
