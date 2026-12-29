import { readJson } from "@/lib/requestBody";
import { eq, and, isNull, desc } from "drizzle-orm";
import { createRealtime, rawSql } from "@neon/realtime/server";
import { functionBaseUrl } from "@neon/env";
import { z } from "zod";
import { params, offset, ApiError } from "@/lib/http";
import { db } from "@/lib/db";
import { matches as m, messages as msg, users } from "@/lib/db/tables";
import { owned, sign } from "@/lib/storage";
import { access } from "../matches/service";
import { signal } from "../notifications/service";
import { match } from "../matches/schemas/match";
import { message } from "./schemas/message";
export async function stream(id: string) {
  const realtime = createRealtime({
    secret: process.env.NEON_REALTIME_SECRET!,
    db: new URL(process.env.DATABASE_URL!).pathname.slice(1),
  });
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
  return db.transaction(async (tx) => {
    const { peer, row } = await access(tx, id, matchId);
    await tx
      .update(m)
      .set(id === row.a ? { typingA: new Date() } : { typingB: new Date() })
      .where(eq(m.id, matchId));
    await signal(tx, peer);
    return true;
  });
}
export async function history(id: string, r: Request) {
  const { matchId } = match.parse(params(r));
  const { rows, time } = await db.transaction(async (tx) => {
    const { row } = await access(tx, id, matchId);
    const rows = await tx
      .select()
      .from(msg)
      .where(eq(msg.matchId, matchId))
      .orderBy(desc(msg.createdAt), desc(msg.id))
      .limit(20)
      .offset(offset(r));
    return { rows, time: row.a === id ? row.typingB : row.typingA };
  });
  return {
    typingAt: time,
    messages: await Promise.all(
      rows.reverse().map(async (v) => ({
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
