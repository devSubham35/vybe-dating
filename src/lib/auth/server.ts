import { createNeonAuth } from "@neon/auth/next/server";
import { cache } from "react";
import { db } from "@/lib/db";
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET!, sessionDataTtl: 15 },
});
// The common path only reads the ban flag. Recheck the timestamp on conflict
// so simultaneous requests cannot all refresh the same activity window.
export async function accountStatus(id: string) {
  const [account] = await db.$client<{ banned: boolean }[]>`
    with current_user_status as (
      select banned, "activeAt" from users where id = ${id}
    ), refreshed as (
      insert into users (id)
      select ${id}::uuid where not exists (
        select 1 from current_user_status where "activeAt" > now() - interval '1 minute'
      )
      on conflict (id) do update set "activeAt" = now()
      where users."activeAt" <= now() - interval '1 minute'
      returning banned
    )
    select banned from refreshed
    union all select banned from current_user_status
    limit 1
  `;
  if (account) return account;
  // A competing first request may have created the row after our snapshot.
  const [created] = await db.$client<
    { banned: boolean }[]
  >`select banned from users where id = ${id}`;
  return created;
}
export const identity = cache(async (fresh = false) => {
  const { data } = await auth.getSession(
    fresh ? { query: { disableCookieCache: "true" } } : undefined,
  );
  if (!data?.user) return null;
  const { id, email, emailVerified } = data.user;
  const account = await accountStatus(id);
  if (!account) return null;
  return {
    id,
    email,
    emailVerified,
    admin: !!process.env.ADMIN_IDS?.split(",").includes(id),
    banned: account.banned,
  };
});
