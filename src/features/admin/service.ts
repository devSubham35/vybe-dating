import { readJson } from "@/lib/requestBody";
import { db } from "@/lib/db";
import {
  profiles,
  users,
  reports,
  subscriptions,
  payments,
  contact,
  matches,
} from "@/lib/db/tables";
import { eq, desc, and, gt } from "drizzle-orm";
import { offset, ApiError } from "@/lib/http";
import { action } from "./schemas/admin";
import { sign } from "@/lib/storage";
export async function dashboard(_: string, r: Request) {
  const start = offset(r);
  const [members, flags, orders, inbox, total, pairs, pro] = await Promise.all([
    db
      .select({
        id: users.id,
        banned: users.banned,
        name: profiles.name,
        proof: profiles.proof,
        verification: profiles.verification,
        photos: profiles.photos,
        plan: subscriptions.plan,
        expires: subscriptions.expires,
      })
      .from(users)
      .leftJoin(profiles, eq(users.id, profiles.userId))
      .leftJoin(subscriptions, eq(users.id, subscriptions.userId))
      .orderBy(desc(users.createdAt))
      .limit(20)
      .offset(start),
    db
      .select()
      .from(reports)
      .where(eq(reports.closed, false))
      .orderBy(desc(reports.createdAt))
      .limit(20)
      .offset(start),
    db
      .select()
      .from(payments)
      .orderBy(desc(payments.createdAt))
      .limit(20)
      .offset(start),
    db
      .select()
      .from(contact)
      .orderBy(desc(contact.createdAt))
      .limit(20)
      .offset(start),
    db.$count(users),
    db.$count(matches),
    db.$count(subscriptions, gt(subscriptions.expires, new Date())),
  ]);
  return {
    members: await Promise.all(
      members.map(async ({ photos, proof, ...v }) => ({
        ...v,
        photo: photos?.length ? await sign(photos[0]) : null,
        proof: proof && v.verification === "pending" ? await sign(proof) : null,
      })),
    ),
    flags,
    orders,
    inbox,
    total,
    pairs,
    pro,
  };
}
export async function moderate(admin: string, r: Request) {
  const { id, op, sender } = action.parse(await readJson(r));
  if (admin === id) throw new ApiError("Cannot moderate your own account");
  if (op === "Resolve" && sender)
    await db
      .update(reports)
      .set({ closed: true })
      .where(and(eq(reports.target, id), eq(reports.sender, sender)));
  else if (op === "Suspend" || op === "Restore")
    await db
      .update(users)
      .set({ banned: op === "Suspend" })
      .where(eq(users.id, id));
  else if (op === "Expire membership")
    await db
      .update(subscriptions)
      .set({ expires: new Date() })
      .where(eq(subscriptions.userId, id));
  else if (op === "Verify" || op === "Reject")
    await db
      .update(profiles)
      .set({
        verification: op === "Verify" ? "verified" : "rejected",
        proof: null,
      })
      .where(
        and(eq(profiles.userId, id), eq(profiles.verification, "pending")),
      );
  else throw new ApiError("Missing report sender");
  return true;
}
