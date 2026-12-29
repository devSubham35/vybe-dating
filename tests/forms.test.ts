import test from "node:test";
import assert from "node:assert/strict";
import { authForm } from "../src/features/auth/schemas/auth";
import {
  filterForm,
  searchForm,
} from "../src/features/discover/schemas/controls";
import { composer } from "../src/features/messages/schemas/message";
import { uploadForm } from "../src/features/profile/schemas/upload";
import {
  deleteForm,
  reportForm,
  alerts,
} from "../src/features/settings/schemas/settings";
import { contactForm } from "../src/features/marketing/schemas/contact";

test("registration requires consent, recovery requires a code and reset requires matching passwords", () => {
  const values = {
    email: "user@example.com",
    name: "Sam",
    password: "test-login",
    otp: "",
    consent: false,
  };
  assert.ok(authForm("login").safeParse(values).success);
  assert.ok(!authForm("register").safeParse(values).success);
  assert.ok(
    authForm("register").safeParse({ ...values, consent: true }).success,
  );
  assert.ok(!authForm("verify").safeParse(values).success);
  assert.ok(authForm("verify").safeParse({ ...values, otp: "012345" }).success);
  assert.ok(!authForm("verify").safeParse({ ...values, otp: "12x" }).success);
  assert.ok(!authForm("recovery").safeParse(values).success);
  assert.ok(!authForm("reset-password").safeParse(values).success);
  const reset = authForm("reset-password");
  assert.ok(
    !reset.safeParse({ ...values, confirmPassword: "different" }).success,
  );
  assert.ok(
    reset.safeParse({ ...values, confirmPassword: values.password }).success,
  );
  assert.ok(
    authForm("recovery").safeParse({ ...values, otp: "012345" }).success,
  );
});
test("optional filters allow blank defaults and reject malformed or reversed ranges", () => {
  const defaults = {
    interest: "Any",
    gender: "Everyone",
    goal: "Any",
    online: false,
    verified: false,
    min: "",
    max: "",
    km: "",
  };
  assert.equal(filterForm.parse(defaults).min, undefined);
  assert.equal(filterForm.parse({ ...defaults, min: "18", km: "1" }).min, 18);
  for (const patch of [
    { max: "101" },
    { min: "17" },
    { min: "-" },
    { min: "32", max: "30" },
    { km: "0" },
    { km: "1.1" },
    { km: "20001" },
  ]) {
    assert.ok(!filterForm.safeParse({ ...defaults, ...patch }).success);
  }
  assert.equal(searchForm.parse({ q: "  coffee " }).q, "coffee");
  assert.ok(!searchForm.safeParse({ q: "a".repeat(61) }).success);
});
test("support and report text are validated before formatting", () => {
  const target = crypto.randomUUID();
  assert.ok(
    !contactForm.safeParse({ email: "user@example.com", body: "     " })
      .success,
  );
  assert.deepEqual(
    reportForm.parse({ target, reason: "Fake profile", details: "  test  " }),
    { target, reason: "Fake profile · test" },
  );
  assert.ok(
    !reportForm.safeParse({
      target,
      reason: "Fake profile",
      details: "a".repeat(401),
    }).success,
  );
});
test("settings accept cleared optional fields and require exact deletion confirmation", () => {
  assert.ok(alerts.safeParse({ phone: "", contactEmail: "" }).success);
  assert.ok(
    !alerts.safeParse({ phone: "abc", contactEmail: "invalid" }).success,
  );
  assert.ok(
    !deleteForm.safeParse({ confirmation: "delete", password: "test-password" })
      .success,
  );
  assert.ok(
    !deleteForm.safeParse({ confirmation: "DELETE", password: "short" })
      .success,
  );
  assert.ok(
    deleteForm.safeParse({ confirmation: "DELETE", password: "test-password" })
      .success,
  );
});
test("chat accepts an attachment alone and validates text and selected files", () => {
  assert.ok(!composer.safeParse({ body: "  " }).success);
  assert.ok(!composer.safeParse({ body: "a".repeat(2001) }).success);
  assert.ok(
    composer.safeParse({
      body: "",
      image: crypto.randomUUID() + "/" + crypto.randomUUID() + ".webp",
    }).success,
  );
  for (const file of [
    new File([], "empty.jpg", { type: "image/jpeg" }),
    new File(["x"], "unknown.txt", { type: "text/plain" }),
    new File([new Uint8Array(6000001)], "big.jpg", { type: "image/jpeg" }),
  ])
    assert.ok(!uploadForm.safeParse({ file }).success);
});
