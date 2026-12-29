import { readJson } from "@/lib/requestBody";
import { db } from "@/lib/db";
import { drafts } from "@/lib/db/tables";
import { eq, sql } from "drizzle-orm";
import { fields, stepSchema } from "./schemas/steps";
import { owned, sign } from "@/lib/storage";
import { z } from "zod";
export async function draft(id: string) {
  const [row] = await db.select().from(drafts).where(eq(drafts.userId, id));
  return {
    data: row?.data ?? {},
    urls: await Promise.all((row?.data.photos ?? []).map(sign)),
  };
}
export async function advance(id: string, r: Request) {
  const { step, data } = z
    .object({ step: stepSchema, data: z.unknown() })
    .parse(await readJson(r));
  const patch = fields[step].parse(data);
  if ("photos" in patch) await owned(id, patch.photos);
  await db
    .insert(drafts)
    .values({ userId: id, data: patch })
    .onConflictDoUpdate({
      target: drafts.userId,
      set: { data: sql`drafts.data || excluded.data`, updatedAt: new Date() },
    });
  return true;
}
