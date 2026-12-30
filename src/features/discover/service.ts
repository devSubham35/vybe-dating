import { and, desc, eq, sql, ilike, or, ne, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { profiles as p, users, preferences as pref } from "@/lib/db/tables";
import { sign } from "@/lib/storage";
import { params, ApiError } from "@/lib/http";
import { filter } from "./schemas/filter";
import { differenceInYears, parseISO } from "date-fns";
const tags = sql<
  string[]
>`array(select interest from user_interests where "userId"=${p.userId})`;
const fields = {
  id: p.userId,
  name: p.name,
  goal: p.goal,
  prompt: p.prompt,
  online: sql<boolean>`${users.showOnline} and ${users.activeAt} > now()-interval '5 minutes'`,
  age: sql<number>`extract(year from age(${p.dob}))::int`,
  profession: p.profession,
  city: p.city,
  bio: p.bio,
  interests: tags,
  verified: sql<boolean>`${p.verification}='verified'`,
  photos: p.photos,
};
async function display<T extends { photos: string[] }>({ photos, ...info }: T) {
  return { ...info, images: await Promise.all(photos.map(sign)) };
}
export const allowed = (id: string) =>
  and(
    ne(p.userId, id),
    eq(users.banned, false),
    sql`not exists(select 1 from blocks where (sender=${id} and target=${p.userId}) or (target=${id} and sender=${p.userId}))`,
  );
export async function people(id: string, ids: string[]) {
  if (!ids.length) return [];
  const rows = await db
    .select(fields)
    .from(p)
    .innerJoin(users, eq(users.id, p.userId))
    .where(and(allowed(id), inArray(p.userId, ids)))
    .prepare("people")
    .execute();
  return Promise.all(rows.map(display));
}
export async function discover(id: string, r: Request) {
  const f = filter.parse(params(r));
  const me = await db.query.users
    .findFirst({
      where: eq(users.id, id),
      columns: { id: true },
      with: {
        profile: { columns: { lat: true, lng: true, gender: true, dob: true } },
        preferences: true,
        subscription: { columns: { expires: true } },
      },
    })
    .prepare("discover_viewer")
    .execute();
  if (!me?.profile || !me.preferences) return null;
  if (!me.preferences.visible) return [];
  if (f.min && f.max && f.min > f.max)
    throw new ApiError("Check the age range", 422);
  if (
    (f.goal || f.verified) &&
    (!me.subscription || me.subscription.expires <= new Date())
  )
    throw new ApiError("Advanced filters require Plus or Pro", 403);
  const a = me.profile,
    b = me.preferences;
  const interest = f.interest ?? b.preferredInterest;
  const distance = sql<number>`6371*acos(least(1,greatest(-1,sin(radians(${a.lat}::float))*sin(radians(${p.lat}))+cos(radians(${a.lat}::float))*cos(radians(${p.lat}))*cos(radians(${a.lng}::float-${p.lng})))))`;
  const score = sql`(select count(*) from user_interests i join user_interests j using(interest) where i."userId"=${id} and j."userId"=${p.userId})`;
  const term = "%" + f.q + "%";
  const rows = await db
    .select({ ...fields, distance, showDistance: users.showDistance })
    .from(p)
    .innerJoin(users, eq(users.id, p.userId))
    .innerJoin(pref, eq(pref.userId, p.userId))
    .where(
      and(
        allowed(id),
        eq(pref.visible, true),
        inArray(p.gender, b.genders),
        sql`${a.gender}=any(${pref.genders}) and ${differenceInYears(new Date(), parseISO(a.dob))} between ${pref.minAge} and ${pref.maxAge} and ${fields.age} between ${f.min ?? b.minAge} and ${f.max ?? b.maxAge} and ${distance}<=least(${f.km ?? b.km},${pref.km})`,
        sql`not exists(select 1 from likes where sender=${id} and target=${p.userId}) and not exists(select 1 from matches where (a=${id} and b=${p.userId}) or (b=${id} and a=${p.userId}))`,
        f.gender ? eq(p.gender, f.gender) : undefined,
        f.online ? fields.online : undefined,
        f.goal ? eq(p.goal, f.goal) : undefined,
        f.verified ? eq(p.verification, "verified") : undefined,
        interest !== "Any" ? sql`${interest}=any(${tags})` : undefined,
        f.q
          ? or(
              ilike(p.name, term),
              ilike(p.city, term),
              sql`exists(select 1 from user_interests where "userId"=${p.userId} and interest ilike ${term})`,
            )
          : undefined,
      ),
    )
    .orderBy(
      desc(
        sql`exists(select 1 from subscriptions s where s."userId"=${p.userId} and s.plan='Pro' and s.expires>now() and s."boostedAt">now()-interval '30 minutes')`,
      ),
      f.sort === "Nearby"
        ? distance
        : f.sort === "Recently active"
          ? desc(
              sql`case when ${users.showOnline} then ${users.activeAt} else to_timestamp(0) end`,
            )
          : desc(score),
      p.userId,
    )
    .limit(20)
    .offset(f.page * 20)
    .prepare("discover_candidates")
    .execute();
  return Promise.all(
    rows.map(({ showDistance, ...row }) =>
      display({
        ...row,
        distance: showDistance
          ? Math.max(5, Math.ceil(row.distance / 5) * 5)
          : undefined,
      }),
    ),
  );
}
