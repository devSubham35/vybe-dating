import { planLink, type PlanSearch } from "@/features/subscription/planLink";
import { redirect } from "next/navigation";
import { identity } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/tables";
import { eq } from "drizzle-orm";
export default async function OAuthReturn({
  searchParams,
}: {
  searchParams: Promise<PlanSearch>;
}) {
  const user = await identity();
  const selected = planLink(await searchParams);
  if (!user) redirect("/login" + (selected?.query ?? ""));
  if (selected) redirect(selected.checkout);
  const [profile] = await db
    .select({ id: profiles.userId })
    .from(profiles)
    .where(eq(profiles.userId, user.id));
  redirect(profile ? "/discover" : "/onboarding");
}
