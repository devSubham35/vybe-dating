import { readJson } from "@/lib/requestBody";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  profiles as p,
  drafts,
  preferences as pref,
  userInterests as ui,
  interests,
} from "@/lib/db/tables";
import { owned, sign } from "@/lib/storage";
import { profile, photo } from "./schemas/profile";
import { ApiError } from "@/lib/http";
export async function self(id: string) {
  const user = await db.query.users
    .findFirst({
      where: (u, { eq }) => eq(u.id, id),
      columns: { id: true },
      with: { profile: true, preferences: true, interests: true },
    })
    .prepare("own_profile")
    .execute();
  if (!user?.profile) return null;
  const data = profile.parse({
    ...user.profile,
    ...user.preferences,
    interests: user.interests.map((i) => i.interest),
  });
  return {
    ...data,
    verification: user.profile.verification,
    selfieUrl:
      user.profile.verification === "pending" && user.profile.proof
        ? await sign(user.profile.proof)
        : null,
    urls: await Promise.all(data.photos.map(sign)),
  };
}
export async function save(id: string, r: Request) {
  const {
    interests: tags,
    genders,
    minAge,
    maxAge,
    km,
    preferredInterest,
    visible,
    ...info
  } = profile.parse(await readJson(r));
  await owned(id, info.photos);
  const settings = { genders, minAge, maxAge, km, visible, preferredInterest };
  await db.transaction(async (tx) => {
    await tx
      .insert(p)
      .values({ ...info, userId: id })
      .onConflictDoUpdate({
        target: p.userId,
        set: {
          ...info,
          updatedAt: new Date(),
          verification: sql`case when profiles.photos=excluded.photos and profiles.name=excluded.name then profiles.verification else 'none' end`,
        },
        setWhere: eq(p.dob, info.dob),
      })
      .returning()
      .then((rows) => {
        if (!rows.length) throw new ApiError("Birthday cannot be changed");
      });
    await tx
      .insert(pref)
      .values({ userId: id, ...settings })
      .onConflictDoUpdate({ target: pref.userId, set: settings });
    await tx
      .insert(interests)
      .values(tags.sort().map((name) => ({ name })))
      .onConflictDoNothing();
    await tx.delete(drafts).where(eq(drafts.userId, id));
    await tx.delete(ui).where(eq(ui.userId, id));
    await tx
      .insert(ui)
      .values(tags.map((interest) => ({ userId: id, interest })));
  });
  return true;
}
export async function verify(id: string, r: Request) {
  const proof = photo.parse((await readJson(r))?.proof);
  await owned(id, [proof]);
  const rows = await db
    .update(p)
    .set({ proof, verification: "pending" })
    .where(and(eq(p.userId, id), sql`not (${proof} = any(${p.photos}))`))
    .returning();
  if (!rows.length) throw new ApiError("Upload a separate selfie");
  return true;
}
