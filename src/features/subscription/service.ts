import { limitedBody, readJson } from "@/lib/requestBody";
import Razorpay from "razorpay";
import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq, desc, isNull, sql } from "drizzle-orm";
import { price } from "@/lib/constants";
import { db } from "@/lib/db";
import { payments as p, subscriptions as s } from "@/lib/db/tables";
import { ApiError, offset, params } from "@/lib/http";
import { receipt, event, management, purchase } from "./schemas/payment";
import { signal } from "../notifications/service";
function gateway() {
  const { RAZORPAY_KEY_ID: key_id, RAZORPAY_KEY_SECRET: key_secret } =
    process.env;
  if (!key_id || !key_secret)
    throw new ApiError(
      "Payments are unavailable until Razorpay is configured.",
      503,
    );
  return new Razorpay({ key_id, key_secret });
}
export async function history(id: string, r: Request) {
  const [sub] = await db.select().from(s).where(eq(s.userId, id));
  const active = !!sub && sub.expires > new Date();
  const order = params(r).order;
  return {
    active,
    plan: active ? sub.plan : "Free",
    boostedAt: sub?.boostedAt ?? null,
    expires: sub?.expires ?? null,
    payments: await db
      .select()
      .from(p)
      .where(and(eq(p.userId, id), order ? eq(p.id, order) : undefined))
      .orderBy(desc(p.createdAt))
      .limit(20)
      .offset(offset(r)),
  };
}
export async function checkout(id: string, r: Request) {
  const client = gateway();
  const data = purchase.parse(await readJson(r));
  const amount = price(data.plan, data.months);
  const [current] = await db.select().from(s).where(eq(s.userId, id));
  if (current && current.expires > new Date() && current.plan !== data.plan)
    throw new ApiError(
      "Change plans after your current term ends or switch to Free first.",
      409,
    );
  const order = await client.orders.create({
    amount,
    currency: "INR",
    receipt: crypto.randomUUID(),
  });
  await db.insert(p).values({ userId: id, id: order.id, amount, ...data });
  return {
    key: process.env.RAZORPAY_KEY_ID,
    order_id: order.id,
    amount,
    currency: "INR",
  };
}
function verifySignature(data: string, signature: string, secret?: string) {
  if (
    !secret ||
    !/^[0-9a-f]{64}$/.test(signature) ||
    !timingSafeEqual(
      createHmac("sha256", secret).update(data).digest(),
      Buffer.from(signature, "hex"),
    )
  )
    throw new ApiError("Invalid payment signature", 403);
}
async function capture(order: string, payment: string, owner?: string) {
  const [local] = await db
    .select()
    .from(p)
    .where(and(eq(p.id, order), owner ? eq(p.userId, owner) : undefined));
  if (!local) throw new ApiError("Unknown order", 404);
  if (local.paidAt) {
    if (local.receipt !== payment)
      throw new ApiError("Order already settled", 409);
    return true;
  }
  const details = await gateway().payments.fetch(payment);
  if (
    details.order_id !== order ||
    details.status !== "captured" ||
    Number(details.amount) !== local.amount ||
    details.currency !== "INR"
  )
    throw new ApiError("Payment not captured", 409);
  return db.transaction(async (tx) => {
    const [row] = await tx
      .update(p)
      .set({ receipt: payment, paidAt: new Date(), failedAt: null })
      .where(
        and(
          eq(p.id, order),
          eq(p.amount, local.amount),
          owner ? eq(p.userId, owner) : undefined,
          isNull(p.paidAt),
        ),
      )
      .returning();
    if (row) {
      const term = sql`make_interval(months=>${row.months}::int)`;
      await tx
        .insert(s)
        .values({
          userId: row.userId,
          plan: row.plan,
          expires: sql`now()+${term}`,
        })
        .onConflictDoUpdate({
          target: s.userId,
          set: {
            plan: row.plan,
            cancelledAt: null,
            expires: sql`greatest(now(),subscriptions.expires)+${term}`,
          },
        });
      await signal(
        tx,
        row.userId,
        "VYBE " + row.plan + " activated",
        "/subscription",
      );
    }
    return true;
  });
}
export async function verify(id: string, r: Request) {
  const {
    razorpay_order_id: o,
    razorpay_payment_id: p,
    razorpay_signature: s,
  } = receipt.parse(await readJson(r));
  verifySignature(o + "|" + p, s, process.env.RAZORPAY_KEY_SECRET);
  return capture(o, p, id);
}
export async function webhook(r: Request) {
  const text = await limitedBody(r, 1024 * 1024).text();
  verifySignature(
    text,
    r.headers.get("x-razorpay-signature") || "",
    process.env.RAZORPAY_WEBHOOK_SECRET,
  );
  const e = event.parse(JSON.parse(text)),
    entity = e.payload.payment?.entity;
  if (e.event === "payment.failed" && entity)
    await db
      .update(p)
      .set({ failedAt: new Date() })
      .where(and(eq(p.id, entity.order_id), isNull(p.paidAt)));
  if (e.event === "payment.captured" && entity)
    return capture(entity.order_id, entity.id);
  return true;
}
export async function manage(id: string, r: Request) {
  const { action } = management.parse(await readJson(r));
  return db.transaction(async (tx) => {
    const [sub] = await tx
      .select()
      .from(s)
      .where(eq(s.userId, id))
      .for("update");
    if (!sub || sub.expires <= new Date())
      throw new ApiError("No active membership", 409);
    if (action === "boost") {
      if (sub.plan !== "Pro") throw new ApiError("Boost requires Pro", 403);
      if (sub.boostedAt && Date.now() - sub.boostedAt.getTime() < 604800000)
        throw new ApiError("Boost available once every seven days", 409);
      await tx.update(s).set({ boostedAt: new Date() }).where(eq(s.userId, id));
    } else {
      await tx
        .update(s)
        .set({ expires: new Date(), cancelledAt: new Date() })
        .where(eq(s.userId, id));
      await signal(tx, id, "Switched to Free", "/subscription");
    }
    return true;
  });
}
