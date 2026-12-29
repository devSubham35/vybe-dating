import { purchase } from "./schemas/payment";
export type PlanSearch = Record<string, string | string[] | undefined>;
export function planLink(params: PlanSearch) {
  const selected = purchase.safeParse({
    plan: params.plan,
    months: params.months === "12" ? 12 : params.months === "1" ? 1 : undefined,
  });
  if (!selected.success) return null;
  const { plan, months } = selected.data;
  const query = "?plan=" + plan + "&months=" + months;
  return {
    query,
    checkout: "/subscription/checkout" + query,
    label: "VYBE " + plan + " · " + (months === 12 ? "Annual" : "Monthly"),
  };
}
export function loginPlan() {
  if (location.pathname !== "/login") return null;
  return planLink(Object.fromEntries(new URLSearchParams(location.search)));
}
