import { db, type Transaction } from "@/lib/db";
import { notifications, users } from "@/lib/db/tables";
import { eq, sql, desc } from "drizzle-orm";
import { offset } from "@/lib/http";
export async function signal(
  tx: Transaction,
  id: string,
  body?: string,
  href = "/messages",
) {
  const [user] = await tx
    .update(users)
    .set({ revision: sql`revision+1` })
    .where(eq(users.id, id))
    .returning();
  const enabled = href.startsWith("/matches")
    ? user.matchAlerts
    : href.startsWith("/messages")
      ? user.messageAlerts
      : href === "/likes"
        ? user.likeAlerts
        : href === "/news"
          ? user.news
          : true;
  if (body && user.alerts && enabled)
    await tx.insert(notifications).values({ userId: id, body, href });
}
export const list = (id: string, r: Request) =>
  db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, id))
    .orderBy(desc(notifications.createdAt))
    .limit(20)
    .offset(offset(r))
    .prepare("notifications")
    .execute();
export async function read(id: string) {
  await db
    .update(notifications)
    .set({ seen: true })
    .where(eq(notifications.userId, id));
  return true;
}
