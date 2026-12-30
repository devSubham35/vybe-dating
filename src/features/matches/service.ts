import { readJson } from "@/lib/requestBody";
import { and, eq, desc, isNull, or, sql } from "drizzle-orm";
import { db, type Transaction } from "@/lib/db";
import { matches as m, messages, profiles } from "@/lib/db/tables";
import { ApiError, offset, params } from "@/lib/http";
import { match } from "./schemas/match";
import { people } from "../discover/service";
import { signal } from "../notifications/service";
export async function list(id: string, r: Request) {
  const key = params(r).matchId;
  const selected = key ? match.parse({ matchId: key }).matchId : undefined;
  const inbox = params(r).inbox === "1";
  const search = inbox && params(r).q?.trim().slice(0, 80);
  const latest = db
    .select({
      messageId: messages.id,
      body: messages.body,
      sender: messages.sender,
      readAt: messages.readAt,
      sentAt: messages.createdAt,
    })
    .from(messages)
    .where(eq(messages.matchId, m.id))
    .orderBy(desc(messages.createdAt), desc(messages.id))
    .limit(1)
    .as("latest");
  const rows = await db
    .select({
      match: m,
      latest: {
        messageId: latest.messageId,
        body: latest.body,
        sender: latest.sender,
        readAt: latest.readAt,
        sentAt: latest.sentAt,
      },
    })
    .from(m)
    .leftJoinLateral(latest, sql`${inbox}`)
    .where(
      and(
        or(eq(m.a, id), eq(m.b, id)),
        isNull(m.ended),
        selected ? eq(m.id, selected) : undefined,
        search
          ? sql`exists (select 1 from ${profiles}
              where ${profiles.userId} = case when ${m.a} = ${id} then ${m.b} else ${m.a} end
              and strpos(lower(${profiles.name}), lower(${search})) > 0)`
          : undefined,
      ),
    )
    .orderBy(desc(sql`coalesce(${latest.sentAt}, ${m.createdAt})`), desc(m.id))
    .limit(20)
    .offset(offset(r))
    .prepare("matches")
    .execute();
  const members = await people(
    id,
    rows.map(({ match: v }) => (v.a === id ? v.b : v.a)),
  );
  return rows.flatMap(({ match: v, latest }) => {
    const person = members.find((p) => p.id === v.a || p.id === v.b);
    const preview = latest && {
      text: latest.body || "Photo",
      sentAt: latest.sentAt,
      unreadId:
        latest.sender !== id && !latest.readAt ? latest.messageId : null,
    };
    return person
      ? [{ person, matchId: v.id, date: v.createdAt, preview }]
      : [];
  });
}
export function accessibleMatch(id: string, mid: string) {
  return and(
    eq(m.id, mid),
    isNull(m.ended),
    or(eq(m.a, id), eq(m.b, id)),
    sql`not exists(select 1 from users where banned and id in (matches.a,matches.b))`,
  );
}
export async function access(tx: Transaction, id: string, mid: string) {
  const [row] = await tx
    .select()
    .from(m)
    .where(accessibleMatch(id, mid))
    .for("update");
  if (!row) throw new ApiError("Conversation unavailable", 403);
  return { row, peer: id === row.a ? row.b : row.a };
}
export async function end(id: string, r: Request) {
  const { matchId } = match.parse(await readJson(r));
  return db.transaction(async (tx) => {
    const { peer } = await access(tx, id, matchId);
    await tx.update(m).set({ ended: new Date() }).where(eq(m.id, matchId));
    await signal(tx, peer);
    return true;
  });
}
