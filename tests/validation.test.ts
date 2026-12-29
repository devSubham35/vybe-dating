import { test } from "node:test";
import { interests } from "../src/lib/constants";
import assert from "node:assert/strict";
import { format, subYears, addDays } from "date-fns";
import { profile, birthday } from "../src/features/profile/schemas/profile";
import { message } from "../src/features/messages/schemas/message";
import { decision } from "../src/features/likes/schemas/decision";
import { credentials } from "../src/features/auth/schemas/auth";
test("age boundary and calendar validity", () => {
  const cutoff = subYears(new Date(), 18);
  assert.ok(birthday.safeParse(format(cutoff, "yyyy-MM-dd")).success);
  for (const d of [
    "2020-02-31",
    format(addDays(cutoff, 1), "yyyy-MM-dd"),
    "1800-01-01",
  ])
    assert.ok(!birthday.safeParse(d).success);
});
test("invalid requests fail validation", () => {
  for (const v of [
    profile.safeParse({}),
    message.safeParse({
      matchId: crypto.randomUUID(),
      id: crypto.randomUUID(),
      body: " ",
    }),
    decision.safeParse({ kind: "match", target: "123" }),
    credentials.safeParse({ email: "x", password: "123" }),
  ])
    assert.equal(v.success, false);
});

import { fields } from "../src/features/onboarding/schemas/steps";
import { alerts } from "../src/features/settings/schemas/settings";
import { purchase } from "../src/features/subscription/schemas/payment";
import { price } from "../src/lib/constants";
test("Sunday prompt accepts 250 characters and rejects 251", () => {
  const bio = "Weekend hikes";
  const prompt = "a".repeat(250);
  assert.ok(fields.bio.safeParse({ bio, prompt }).success);
  assert.ok(!fields.bio.safeParse({ bio, prompt: prompt + "b" }).success);
});

test("interests allow twelve distinct picks and reject a thirteenth", () => {
  assert.equal(new Set(interests).size, interests.length);
  const valid = (count: number) =>
    fields.interests.safeParse({ interests: interests.slice(0, count) }).success;
  assert.ok(valid(12));
  assert.ok(!valid(13));
});

test("draft fields and preferences", () => {
  assert.equal(
    fields.interests.safeParse({ interests: ["Books", "Art"] }).success,
    false,
  );
  assert.equal(
    fields.range.safeParse({ minAge: 27, maxAge: 18, km: 50, visible: true })
      .success,
    false,
  );
  assert.equal(
    alerts.safeParse({ receipts: false, showDistance: false }).success,
    true,
  );
  assert.equal(alerts.safeParse({ banned: false }).success, false);
});
test("server plan prices and allowed terms", () => {
  assert.equal(price("Pro", 12), 499000);
  assert.equal(price("Plus", 1), 29900);
  assert.equal(
    purchase.safeParse({ plan: "Pro", months: 1, amount: 10 }).success,
    false,
  );
  assert.equal(purchase.safeParse({ plan: "Plus", months: 10 }).success, false);
});

import { planLink } from "../src/features/subscription/planLink";
test("only valid membership terms can continue to internal checkout", () => {
  assert.equal(
    planLink({ plan: "Pro", months: "12", next: "https://example.org" })
      ?.checkout,
    "/subscription/checkout?plan=Pro&months=12",
  );
  assert.equal(
    planLink({ plan: "Plus", months: "1" })?.query,
    "?plan=Plus&months=1",
  );
  assert.equal(planLink({ plan: "Free", months: "1" }), null);
  assert.equal(planLink({ plan: "Pro", months: "12&extra=1" }), null);
  assert.equal(planLink({ plan: "Plus", months: ["12", "1"] }), null);
});
