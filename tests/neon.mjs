import { onboard } from "./journey.mjs";
const journey = process.env.VYBE_JOURNEY === "1";
import { layouts } from "./layout.mjs";
import { chromium } from "playwright";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
if (process.env.VYBE_LIVE_TEST !== "1")
  throw Error("Run against an isolated Neon test branch with VYBE_LIVE_TEST=1");
const browser = await chromium.launch({ channel: "chrome" });
const baseURL = "http://localhost:3000";
const active = new Map();
const accounts = Array.from({ length: 2 }, (_, i) => ({
  email: "vybetest-" + randomUUID() + "@example.com",
  password: randomUUID(),
  name: "VybeTest" + i,
}));

async function login(account) {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  page.on("pageerror", (e) =>
    console.log("pageerror", e.message.slice(0, 140)),
  );
  page.on("response", async (r) => {
    if (r.status() >= 400 && r.url().includes("/api/"))
      console.log(
        "HTTP",
        new URL(r.url()).pathname,
        r.status(),
        (await r.text().catch(() => "")).slice(0, 160),
      );
  });
  await page.goto(account.id ? "/login" : "/register");
  await page.waitForLoadState("networkidle");
  if (!account.id) await page.fill("input[name=name]", account.name);
  await page.fill("input[name=email]", account.email);
  await page.fill("input[name=password]", account.password);
  if (!account.id) await page.locator("input[type=checkbox]").check();
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL(account.id ? "**/discover" : "**/verify", {
    timeout: 18000,
  });
  const result = await page.request.get("/api/me");
  if (!result.ok()) throw Error("me " + result.status());
  account.id = (await result.json()).data.id;
  active.set(account, page);
  console.log("Neon Auth: session OK");
  await page.goto("/discover");
  await page.waitForSelector("[data-realtime=live]", { timeout: 15000 });
  return page;
}
import assert from "node:assert/strict";
async function api(page, url, method = "GET", data, code = 200) {
  const r = await page.request.fetch("/api/" + url, {
    method,
    headers: { Origin: baseURL },
    ...(data?.multipart ? data : { data }),
  });
  const json = await r.json();
  assert.equal(r.status(), code, url + " " + r.status() + " " + json.error);
  return json.data;
}
async function setup(page, acct) {
  console.log(
    "Realtime",
    await page.locator("[data-realtime]").getAttribute("data-realtime"),
  );
  await api(page, "admin", "GET", undefined, 403);
  await api(page, "profiles", "PUT", { dob: "2018-01-01" }, 422);
  const upload = await api(
    page,
    "media",
    "POST",
    {
      multipart: {
        file: {
          name: "test.webp",
          mimeType: "image/webp",
          buffer: fs.readFileSync("public/assets/mascots/pip.webp"),
        },
      },
    },
    201,
  );
  assert.ok((await page.request.get(upload.url)).ok());
  console.log("Object Storage: private PUT and signed GET OK");
  acct.photo = upload.key;
  const body = {
    name: acct.name,
    photos: [upload.key],
    bio: "Temporary check for VYBE",
    profession: "Tester",
    dob: "1997-11-01",
    city: "Vybe QA",
    goal: "New friends",
    prompt: "Sunday brunch",
    lat: 18.52,
    lng: 73.85,
    gender: "Woman",
    genders: ["Woman"],
    minAge: 18,
    maxAge: 80,
    km: 100,
    visible: false,
    interests: ["Music", "Art", "Books"],
  };
  for (const step of [
    "basics",
    "gender",
    "preferences",
    "upload",
    "bio",
    "interests",
    "profession",
    "location",
  ]) {
    await api(page, "onboarding", "PATCH", { step, data: body });
  }
  const draft = await api(page, "onboarding");
  assert.equal(draft.data.name, body.name);
  assert.equal(draft.urls.length, 1);
  assert.equal(await api(page, "profiles"), null);
  await page.goto("/onboarding/range");
  await page.getByLabel("Visible in discovery").click();
  await page.getByRole("button", { name: "Finish profile" }).click();
  await page.waitForURL("**/onboarding/ready", { timeout: 15000 });
  assert.deepEqual((await api(page, "onboarding")).data, {});
  console.log("Private drafts, onboarding completion and cleanup OK");
  assert.equal((await api(page, "profiles")).city, body.city);
  await api(page, "profiles", "PUT", { ...body, dob: "2018-01-01" }, 422);
  assert.ok((await api(page, "messages/starter")).prompt);
  console.log(
    "Postgres: profile save/read and 18+ validation OK; Functions: opener OK",
  );
  return body;
}
try {
  const firstSession = await login(accounts[0]);
  await firstSession.goto("/settings/logout");
  await firstSession.getByRole("button", { name: "Log out" }).click();
  await firstSession.waitForURL(baseURL + "/");
  assert.equal((await firstSession.request.get("/api/me")).status(), 401);
  const a = await login(accounts[0]),
    b = await login(accounts[1]);
  const first = journey
      ? await onboard(a, accounts[0], api)
      : await setup(a, accounts[0]),
    second = await setup(b, accounts[1]);
  await api(
    a,
    "profiles",
    "PUT",
    { ...first, photos: [accounts[1].photo] },
    403,
  );
  await api(a, "profiles", "PUT", { ...first, visible: true });
  await api(b, "profiles", "PUT", { ...second, visible: true });
  assert.ok((await api(a, "discover")).some((p) => p.id === accounts[1].id));
  assert.equal((await api(a, "explore?q=VybeTest")).length, 1);
  await api(b, "settings", "PATCH", {
    showDistance: false,
    showOnline: false,
    receipts: false,
    matchAlerts: false,
  });
  assert.equal((await api(a, "discover?online=yes&gender=Woman")).length, 0);
  await api(a, "likes", "POST", { target: accounts[1].id, kind: "pass" });
  assert.equal((await api(a, "discover")).length, 0);
  await api(a, "likes", "DELETE");
  assert.equal((await api(a, "discover?gender=Woman")).length, 1);
  await api(b, "settings", "PATCH", { visible: false });
  assert.equal((await api(a, "discover")).length, 0);
  await api(b, "settings", "PATCH", { visible: true });
  console.log(
    "Revisiting passes, online and gender filters, paused discovery OK",
  );
  const hidden = (await api(a, "explore?interest=Music"))[0];
  assert.equal(hidden.online, false);
  assert.equal(hidden.distance, undefined);
  await api(a, "discover?goal=New%20friends", "GET", undefined, 403);
  await api(a, "subscriptions", "PATCH", { action: "boost" }, 409);
  assert.equal((await api(a, "likes")).locked, true);
  await api(b, "settings", "PATCH", { receipts: true });
  console.log("Privacy, advanced filter and membership enforcement OK");
  if (process.env.VYBE_NO_PAYMENTS === "1") {
    await api(
      a,
      "subscriptions/checkout",
      "POST",
      { plan: "Pro", months: 1 },
      503,
    );
    assert.equal((await api(a, "subscriptions")).active, false);
    console.log("Missing Razorpay credentials safely prevented activation");
  }
  if (journey) {
    await api(b, "likes", "POST", { target: accounts[0].id, kind: "super" });
    await a.goto("/discover");
    await a.getByRole("button", { name: "Like", exact: true }).click();
    await a.waitForURL("**/matches/*");
    await a.getByText("It’s a match!").waitFor();
    console.log("Browser match celebration OK");
  } else {
    const [one, two] = await Promise.all([
      api(a, "likes", "POST", { target: accounts[1].id, kind: "like" }),
      api(b, "likes", "POST", { target: accounts[0].id, kind: "super" }),
    ]);
    console.log("Concurrent match", one, two);
  }
  const matches = await api(a, "matches");
  assert.equal(matches.length, 1);
  const matchId = matches[0].matchId;
  assert.equal((await api(a, "matches?inbox=1"))[0].preview, null);
  await a.goto("/explore?q=Coffee");
  await a.getByRole("button", { name: "Music", exact: true }).click();
  await a.waitForURL((url) => url.searchParams.get("interest") === "Music");
  assert.equal(new URL(a.url()).searchParams.get("q"), "Coffee");
  await a.getByRole("button", { name: "Clear search and filters" }).click();
  await a.waitForURL((url) => !url.search);
  await a.goto("/messages/" + matchId);
  await a.waitForSelector("[data-realtime=live]", { timeout: 12000 });
  await a.waitForSelector('input[placeholder="Write a message"]');
  await a.getByRole("button", { name: /View profile/ }).click();
  await a.getByRole("dialog").waitFor();
  await a.keyboard.press("Escape");
  await api(b, "messages/typing", "POST", { matchId });
  await a.getByText("Typing…").waitFor({ timeout: 6500 });
  const msg = {
    matchId,
    id: randomUUID(),
    body: "Realtime from the second browser",
    image: accounts[1].photo,
  };
  await api(b, "messages", "POST", msg);
  await a
    .locator("article")
    .filter({ hasText: msg.body })
    .waitFor({ timeout: 10000 });
  await api(b, "messages", "POST", msg);
  await a.waitForTimeout(2500);
  const history = await api(b, "messages?matchId=" + matchId);
  assert.equal(history.messages.length, 1);
  assert.ok(history.messages[0].readAt);
  assert.deepEqual((await api(a, "matches?inbox=1"))[0].preview, {
    text: msg.body,
    unreadId: null,
  });
  console.log(
    "Realtime: live WebSocket, typing, cross-session message, attachment, deduplication and read receipt OK",
  );
  await api(a, "reports", "POST", {
    target: accounts[1].id,
    reason: "Temporary QA report",
  });
  if (process.env.VYBE_SCREENS === "1") {
    const paths = [
      "onboarding/basics",
      "onboarding/gender",
      "onboarding/preferences",
      "onboarding/upload",
      "onboarding/bio",
      "onboarding/interests",
      "onboarding/profession",
      "onboarding/location",
      "onboarding/range",
      "onboarding/ready",
      "discover",
      "explore",
      "filters",
      "likes",
      "likes/sent",
      "matches",
      "matches/" + matchId,
      "messages",
      "messages/" + matchId,
      "profile",
      "profile/edit",
      "profile/photos",
      "profile/edit-interests",
      "settings",
      "settings/account",
      "settings/prefs",
      "settings/privacy",
      "settings/alerts",
      "settings/security",
      "settings/blocked",
      "report/" + accounts[1].id,
      "reported/" + accounts[1].id,
      "settings/help",
      "settings/logout",
      "settings/delete",
      "subscription/plans",
      "subscription/checkout",
      "subscription/paying",
      "subscription/payment-success",
      "subscription/payment-failed",
      "subscription",
      "subscription/history",
      "notifications",
      "settings/saved",
    ];
    const checks = await Promise.allSettled(
      [0, 1, 2].map(async (n) => {
        const tab = await a.context().newPage();
        try {
          await layouts(
            tab,
            paths.filter((_, i) => i % 3 === n),
          );
        } finally {
          await tab.close();
        }
      }),
    );
    for (const result of checks)
      if (result.status === "rejected") throw result.reason;
  }
  await api(a, "matches", "DELETE", { matchId });
  await api(b, "messages", "POST", { ...msg, id: randomUUID() }, 403);
  await api(b, "messages?matchId=" + matchId, "GET", undefined, 403);

  await api(a, "blocks", "POST", { target: accounts[1].id });
  assert.equal((await api(a, "settings")).blocked.length, 1);
  await api(a, "blocks", "DELETE", { target: accounts[1].id });
  console.log("Report, blocking, unblocking and unmatch restrictions OK");
} finally {
  let failures = 0;
  for (const [account, page] of active) {
    try {
      await page.goto("about:blank");
      await api(page, "settings", "DELETE", { password: account.password });
    } catch (error) {
      console.error(
        "Cleanup needed for test identity",
        account.id,
        error.message,
      );
      failures++;
    }
  }
  await browser.close();
  assert.equal(failures, 0, "Test account cleanup failed");
  console.log("Test identities deleted");
}
