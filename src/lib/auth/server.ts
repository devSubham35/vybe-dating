import { createNeonAuth } from "@neon/auth/next/server";
import { cache } from "react";
import { db } from "@/lib/db";
import { users } from "@/lib/db/tables";
import { sql } from "drizzle-orm";
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET!, sessionDataTtl: 1 },
});
export const identity = cache(async () => {
  const { data } = await auth.getSession();
  if (!data?.user) return null;
  const { id, email, emailVerified } = data.user;
  const [account] = await db
    .insert(users)
    .values({ id })
    .onConflictDoUpdate({ target: users.id, set: { activeAt: sql`now()` } })
    .returning({ banned: users.banned });
  return {
    id,
    email,
    emailVerified,
    admin: !!process.env.ADMIN_IDS?.split(",").includes(id),
    banned: account.banned,
  };
});
