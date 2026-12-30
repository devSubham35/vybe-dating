import type { Viewer } from "@/features/auth/types";
import { identity } from "./auth/server";
import { db } from "./db";
import { limits } from "./db/tables";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { ApiError } from "./requestBody";
export { ApiError } from "./requestBody";
const headers = { "Cache-Control": "private, no-store" };
export async function limit(key: string, max = 60) {
  const [row] = await db
    .insert(limits)
    .values({ key })
    .onConflictDoUpdate({
      target: limits.key,
      set: {
        hits: sql`case when limits.created_at < now()-interval '1 minute' then 1 else limits.hits+1 end`,
        createdAt: sql`case when limits.created_at < now()-interval '1 minute' then now() else limits.created_at end`,
      },
    })
    .returning({ hits: limits.hits })
    .prepare("rate_limit")
    .execute();
  if (row.hits > max)
    throw new ApiError("Please slow down and try again in a minute.", 429);
}
export function route<T>(handler: (r: Request) => Promise<T>, status = 200) {
  return async (r: Request) => {
    try {
      if (r.method !== "GET" && r.headers.get("origin") !== process.env.APP_URL)
        throw new ApiError("Invalid origin", 403);
      return Response.json({ data: await handler(r) }, { status, headers });
    } catch (e) {
      const [error, code] =
        e instanceof ApiError
          ? [e.message, e.status]
          : e instanceof z.ZodError
            ? [e.issues[0].message, 422]
            : e instanceof SyntaxError
              ? ["Invalid JSON", 400]
              : ["Could not complete this request.", 500];
      if (code === 500)
        console.error(
          new URL(r.url).pathname,
          e instanceof Error ? e.name : "failure",
          e instanceof Error && e.cause instanceof Error ? e.cause.name : "",
        );
      return Response.json({ error }, { status: code, headers });
    }
  };
}
export function api<T>(
  handler: (id: string, r: Request, user: Viewer) => Promise<T>,
  options: {
    freshSession?: boolean;
    admin?: boolean;
    max?: number;
    status?: number;
  } = {},
) {
  return route(async (r) => {
    const user = await identity(
      r.method !== "GET" ||
        options.admin === true ||
        options.freshSession === true,
    );
    if (!user) throw new ApiError("Sign in first", 401);
    if (user.banned || (options.admin && (!user.admin || !user.emailVerified)))
      throw new ApiError("Access denied", 403);
    if (r.method !== "GET")
      await limit(
        user.id + new URL(r.url).pathname + "/" + r.method,
        options.max,
      );
    return handler(user.id, r, user);
  }, options.status);
}
export const pagination = z.object({
  page: z.coerce.number().int().min(0).max(1000).default(0),
});
export const params = (r: Request) =>
  Object.fromEntries(new URL(r.url).searchParams);
export const offset = (r: Request) => pagination.parse(params(r)).page * 20;
