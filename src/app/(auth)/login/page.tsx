import { Auth } from "@/features/auth/pages/Auth";
import { planLink, type PlanSearch } from "@/features/subscription/planLink";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<PlanSearch>;
}) {
  const selected = planLink(await searchParams);
  return <Auth mode="login" selectedPlan={selected} />;
}
