import { readJson } from "@/lib/requestBody";
import { createNeonClient } from "@neon/sdk";
import { db } from "@/lib/db";
import {
  users,
  profiles,
  blocks as b,
  reports,
  likes,
  matches,
  media,
  preferences,
  limits,
} from "@/lib/db/tables";
import { eq, and, or, like } from "drizzle-orm";
import { alerts, report } from "./schemas/settings";
import { pair } from "../likes/service";
import { target } from "../likes/schemas/decision";
import { signal } from "../notifications/service";
import { ApiError } from "@/lib/http";
import type { Viewer } from "@/features/auth/types";
import { auth } from "@/lib/auth/server";
import { remove } from "@/lib/storage";
import { password } from "../auth/schemas/auth";
export async function settings(id: string) {
  const [[user], blocked] = await Promise.all([
    db
      .select({
        alerts: users.alerts,
        phone: users.phone,
        contactEmail: users.contactEmail,
        showOnline: users.showOnline,
        showDistance: users.showDistance,
        receipts: users.receipts,
        matchAlerts: users.matchAlerts,
        messageAlerts: users.messageAlerts,
        likeAlerts: users.likeAlerts,
        news: users.news,
        visible: preferences.visible,
      })
      .from(users)
      .leftJoin(preferences, eq(preferences.userId, users.id))
      .where(eq(users.id, id))
      .prepare("settings")
      .execute(),
    db
      .select({ name: profiles.name, target: b.target })
      .from(b)
      .innerJoin(profiles, eq(profiles.userId, b.target))
      .where(eq(b.sender, id))
      .prepare("blocked_profiles")
      .execute(),
  ]);
  return { ...user, blocked };
}
export async function update(id: string, r: Request) {
  const { visible, ...patch } = alerts.parse(await readJson(r));
  await db.transaction(async (tx) => {
    if (Object.keys(patch).length)
      await tx.update(users).set(patch).where(eq(users.id, id));
    if (visible !== undefined) {
      const rows = await tx
        .update(preferences)
        .set({ visible })
        .where(eq(preferences.userId, id))
        .returning();
      if (!rows.length)
        throw new ApiError("Finish setting up your profile first", 409);
    }
  });
  return true;
}
export async function block(id: string, r: Request) {
  const { target: peer } = target.parse(await readJson(r));
  return db.transaction(async (tx) => {
    const keys = await pair(tx, id, peer);
    await tx
      .insert(b)
      .values({ sender: id, target: peer })
      .onConflictDoNothing();
    await tx
      .update(matches)
      .set({ ended: new Date() })
      .where(and(eq(matches.a, keys.a), eq(matches.b, keys.b)));
    await tx
      .delete(likes)
      .where(
        or(
          and(eq(likes.sender, id), eq(likes.target, peer)),
          and(eq(likes.sender, peer), eq(likes.target, id)),
        ),
      );
    await signal(tx, peer);
    return true;
  });
}
export async function unblock(id: string, r: Request) {
  const { target: peer } = target.parse(await readJson(r));
  await db.delete(b).where(and(eq(b.sender, id), eq(b.target, peer)));
  return true;
}
export async function flag(id: string, r: Request) {
  const data = report.parse(await readJson(r));
  if (id === data.target) throw new ApiError("Invalid report");
  await db
    .insert(reports)
    .values({ ...data, sender: id })
    .onConflictDoUpdate({
      target: [reports.sender, reports.target],
      set: { reason: data.reason, closed: false },
    });
  return true;
}
export async function erase(id: string, r: Request, user: Viewer) {
  const secret = password.parse((await readJson(r))?.password);
  const images = await db.select().from(media).where(eq(media.userId, id));
  const login = await auth.signIn.email({
    email: user.email,
    password: secret,
  });
  if (login.error || login.data?.user.id !== id)
    throw new ApiError("Check your password", 403);
  const neon = createNeonClient({
    apiKey: process.env.VYBE_NEON_API_KEY!,
    requestTimeoutMs: 15000,
  });
  const { error } = await neon.auth.users.delete({
    projectId: process.env.VYBE_NEON_PROJECT_ID!,
    branchId: process.env.NEON_BRANCH_ID!,
    authUserId: id,
  });
  if (error) throw new ApiError("Account deletion unavailable", 503);
  await Promise.all(images.map((v) => remove(v.key)));
  await db.delete(limits).where(like(limits.key, id + "/%"));
  await auth.signOut();
  return true;
}
