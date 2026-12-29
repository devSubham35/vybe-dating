import { Auth } from "@/features/auth/pages/Auth";
import { planLink, type PlanSearch } from "@/features/subscription/planLink";
import { identity } from "@/lib/auth/server";
import { redirect } from "next/navigation";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<PlanSearch>;
}) {
  const selected = planLink(await searchParams);
  if (selected && (await identity())) redirect(selected.checkout);
  return <Auth mode="login" selectedPlan={selected?.label} />;
}
