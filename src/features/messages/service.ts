import { readJson } from "@/lib/requestBody";
import { eq, and, isNull, desc, sql } from "drizzle-orm";
import { createRealtime, rawSql } from "@neon/realtime/server";
import { functionBaseUrl } from "@neon/env";
import { z } from "zod";
import { params, offset, ApiError } from "@/lib/http";
import { db } from "@/lib/db";
import { matches as m, messages as msg, users } from "@/lib/db/tables";
import { owned, sign } from "@/lib/storage";
import { access, accessibleMatch } from "../matches/service";
import { signal } from "../notifications/service";
import { match } from "../matches/schemas/match";
import { message } from "./schemas/message";
export async function stream(id: string, r: Request) {
  const realtime = createRealtime({
    secret: process.env.NEON_REALTIME_SECRET!,
    db: new URL(process.env.DATABASE_URL!).pathname.slice(1),
  });
  if (params(r).matchId) {
    const { matchId } = match.parse(params(r));
    // Scope typing updates to the open conversation, including subsequent bans.
    return {
      query: await realtime.seal({
        query: rawSql<{ typing: Date | null }>(
          `SELECT CASE WHEN m.a=$1 THEN m."typingB" ELSE m."typingA" END AS typing
        FROM matches m JOIN users a ON a.id=m.a JOIN users b ON b.id=m.b
        WHERE m.id=$2 AND (m.a=$1 OR m.b=$1) AND m.ended IS NULL AND NOT a.banned AND NOT b.banned`,
          [id, matchId],
        ),
      }),
    };
  }
  return {
    url: process.env.NEON_REALTIME_URL,
    query: await realtime.seal({
      query: rawSql<{ revision: number }>(
        "SELECT revision FROM users WHERE id=$1 AND banned=false",
        [id],
      ),
    }),
  };
}
export async function starter() {
  const response = await fetch(functionBaseUrl("icebreaker"), {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new ApiError("Starters unavailable", 503);
  return z.object({ prompt: z.string().max(250) }).parse(await response.json());
}
export async function send(id: string, r: Request) {
  const data = message.parse(await readJson(r));
  if (data.image) await owned(id, [data.image]);
  return db.transaction(async (tx) => {
    const { peer } = await access(tx, id, data.matchId);
    const sent = await tx
      .insert(msg)
      .values({ ...data, sender: id })
      .onConflictDoNothing()
      .returning();
    if (sent.length) await signal(tx, peer, "New message");
    return true;
  });
}
export async function typing(id: string, r: Request) {
  const { matchId } = match.parse(await readJson(r));
  const [updated] = await db
    .update(m)
    .set({
      typingA: sql`case when ${m.a}=${id} then now() else ${m.typingA} end`,
      typingB: sql`case when ${m.b}=${id} then now() else ${m.typingB} end`,
    })
    .where(accessibleMatch(id, matchId))
    .returning({ id: m.id })
    .prepare("typing")
    .execute();
  if (!updated) throw new ApiError("Conversation unavailable", 403);
  return true;
}
export async function history(id: string, r: Request) {
  const { matchId } = match.parse(params(r));
  // Authorize and read in one snapshot. Writers still lock the match.
  const page = db
    .select()
    .from(msg)
    .where(eq(msg.matchId, m.id))
    .orderBy(desc(msg.createdAt), desc(msg.id))
    .limit(20)
    .offset(offset(r))
    .as("page");
  const rows = await db
    .select({
      typingAt:
        sql<Date | null>`case when ${m.a}=${id} then ${m.typingB} else ${m.typingA} end`.mapWith(
          m.typingA,
        ),
      message: {
        id: page.id,
        matchId: page.matchId,
        sender: page.sender,
        body: page.body,
        image: page.image,
        readAt: page.readAt,
        createdAt: page.createdAt,
      },
    })
    .from(m)
    .leftJoinLateral(page, sql`true`)
    .where(accessibleMatch(id, matchId))
    .orderBy(page.createdAt, page.id)
    .prepare("conversation_history")
    .execute();
  if (!rows.length) throw new ApiError("Conversation unavailable", 403);
  return {
    typingAt: rows[0].typingAt,
    messages: await Promise.all(
      rows
        .flatMap(({ message }) => (message ? [message] : []))
        .map(async (v) => ({
          ...v,
          image: v.image ? await sign(v.image) : null,
        })),
    ),
  };
}
export async function read(id: string, r: Request) {
  const { matchId } = match.parse(await readJson(r));
  return db.transaction(async (tx) => {
    const { peer } = await access(tx, id, matchId);
    const [reader] = await tx
      .select({ receipts: users.receipts })
      .from(users)
      .where(eq(users.id, id));
    if (!reader.receipts) return false;
    const rows = await tx
      .update(msg)
      .set({ readAt: new Date() })
      .where(
        and(eq(msg.matchId, matchId), eq(msg.sender, peer), isNull(msg.readAt)),
      )
      .returning({ id: msg.id });
    if (rows.length) await signal(tx, peer);
    return true;
  });
}
