import { readJson } from "@/lib/requestBody";
import { and, eq, ne, desc, sql, gt } from "drizzle-orm";
import { db, type Transaction } from "@/lib/db";
import {
  profiles,
  preferences,
  likes as l,
  matches as m,
  subscriptions,
  users,
} from "@/lib/db/tables";
import { ApiError, offset, params } from "@/lib/http";
import { dailyLikes } from "@/lib/constants";
import { decision } from "./schemas/decision";
import { signal } from "../notifications/service";
import { people, allowed } from "../discover/service";
export async function pair(tx: Transaction, id: string, target: string) {
  if (id === target) throw new ApiError("Select another member");
  const [a, b] = [id, target].sort();
  await tx.execute(
    sql`select pg_advisory_xact_lock(hashtextextended(${a + b},0))`,
  );
  return { a, b };
}
export async function decide(id: string, r: Request) {
  const { target, kind } = decision.parse(await readJson(r));
  return db.transaction(async (tx) => {
    const { a, b } = await pair(tx, id, target);
    const [eligible] = await tx
      .select()
      .from(profiles)
      .innerJoin(users, eq(users.id, profiles.userId))
      .innerJoin(preferences, eq(preferences.userId, users.id))
      .where(
        and(
          allowed(id),
          eq(users.id, target),
          eq(preferences.visible, true),
          sql`exists(select 1 from preferences me where me."userId"=${id} and me.visible) and not exists(select 1 from matches where a=${a} and b=${b})`,
        ),
      );
    if (!eligible) throw new ApiError("Profile unavailable", 404);
    if (kind !== "pass") {
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtextextended(${id},1))`,
      );
      const [paid] = await tx
        .select()
        .from(subscriptions)
        .where(
          and(
            eq(subscriptions.userId, id),
            gt(subscriptions.expires, new Date()),
          ),
        );
      if (!paid) {
        const [count] = await tx
          .select({ n: sql<number>`count(*)::int` })
          .from(l)
          .where(
            and(
              eq(l.sender, id),
              ne(l.kind, "pass"),
              sql`${l.createdAt} > now()-interval '24 hours'`,
            ),
          );
        if (count.n >= dailyLikes)
          throw new ApiError(
            "Daily likes used. Try later or upgrade for unlimited likes.",
            429,
          );
      }
    }
    const rows = await tx
      .insert(l)
      .values({ sender: id, target, kind })
      .onConflictDoNothing()
      .returning();
    if (!rows.length || kind === "pass") return { matched: false };
    const [back] = await tx
      .select()
      .from(l)
      .where(and(eq(l.sender, target), eq(l.target, id), ne(l.kind, "pass")));
    if (back) {
      const [created] = await tx.insert(m).values({ a, b }).returning();
      for (const uid of [a, b])
        await signal(tx, uid, "It’s a match!", "/matches/" + created.id);
      return { matched: true, matchId: created.id };
    } else
      await signal(
        tx,
        target,
        kind === "super" ? "Someone super liked you" : "You have a new like",
        "/likes",
      );
    return { matched: !!back };
  });
}
export async function list(id: string, r: Request) {
  const sent = params(r).view === "sent";
  const peer = sent ? l.target : l.sender;
  const page = db
    .select({
      id: sql<string>`${peer}`.as("peer_id"),
      kind: l.kind,
      createdAt: l.createdAt,
    })
    .from(l)
    .innerJoin(preferences, eq(preferences.userId, peer))
    .where(
      and(
        eq(sent ? l.sender : l.target, id),
        ne(l.kind, "pass"),
        eq(preferences.visible, true),
        sent
          ? sql`not exists(select 1 from matches where ended is not null and ((a=likes.sender and b=likes.target) or (a=likes.target and b=likes.sender)))`
          : sql`not exists(select 1 from likes x where x.sender=likes.target and x.target=likes.sender)`,
      ),
    )
    .orderBy(desc(l.createdAt))
    .limit(20)
    .offset(offset(r))
    .as("page");
  // Preserve entitlement even when the page is empty.
  const result = await db
    .select({
      pro: sql<boolean>`viewer.pro`,
      id: page.id,
      kind: page.kind,
    })
    .from(
      sql`(select ${sent}::boolean or exists(
    select 1 from subscriptions where "userId"=${id} and plan='Pro' and expires>now()
  ) as pro) viewer`,
    )
    .leftJoin(page, sql`true`)
    .orderBy(desc(page.createdAt))
    .prepare("likes_page")
    .execute();
  const rows = result.filter((row) => row.id != null);
  if (!result[0].pro) return { locked: true, count: rows.length, people: [] };
  const members = await people(
    id,
    rows.map((i) => i.id),
  );
  return {
    locked: false,
    count: rows.length,
    people: members.map((v) => ({
      ...v,
      kind: rows.find((row) => row.id === v.id)?.kind,
    })),
  };
}
export async function review(id: string) {
  await db.delete(l).where(and(eq(l.sender, id), eq(l.kind, "pass")));
  return true;
}
