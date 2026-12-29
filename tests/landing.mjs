import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
const origin = process.env.LANDING_URL || "http://localhost:3000";
const errors = [];
try {
  const p = await browser.newPage({
    baseURL: origin,
    reducedMotion: "reduce",
    permissions: ["clipboard-read", "clipboard-write"],
  });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("/");
  await p.waitForLoadState("networkidle");
  const button = (name) => p.getByRole("button", { name, exact: true });
  for (const width of [1440, 1024, 768, 390, 360]) {
    await p.setViewportSize({ width, height: 900 });
    for (const theme of ["dark", "light"]) {
      await p.evaluate((t) => (document.documentElement.className = t), theme);
      await p.evaluate(async () => {
        await Promise.all(
          [...document.images].map((img) => {
            img.loading = "eager";
            return img.decode();
          }),
        );
      });
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
      if (process.env.LANDING_CAPTURE) {
        fs.mkdirSync("output/playwright", { recursive: true });
        await p.screenshot({
          path: "output/playwright/full-" + width + "-" + theme + ".jpg",
          fullPage: true,
          quality: 90,
        });
      }
    }
    console.log(width, "both themes OK");
  }
  for (const id of ["steps", "features", "plans", "safety", "faq", "top"])
    assert.equal(await p.locator("#" + id).count(), 1);
  for (const name of ["Coffee", "Travel", "Music"]) {
    await button(name).click();
    const line = p.locator("#features [aria-live=polite]").first();
    const old = await line.innerText();
    await button("Another line").click();
    assert.notEqual(await line.innerText(), old);
    await button("Copy").click();
    await button("Copied!").waitFor({ timeout: 3000 });
    assert.equal(
      await p.evaluate(() => navigator.clipboard.readText()),
      await line.innerText(),
    );
  }
  await button("Annual · 2 months free").click();
  assert.ok((await p.locator("#plans").innerText()).includes("₹4,990"));
  assert.equal(
    await p.getByRole("link", { name: "Choose Pro" }).getAttribute("href"),
    "/login?plan=Pro&months=12",
  );
  await p.getByRole("link", { name: "Choose Pro" }).click();
  await p
    .getByText("Sign in to review VYBE Pro · Annual at checkout.")
    .waitFor({ timeout: 8000 });
  await p.goto("/home");
  await p.waitForLoadState("networkidle");
  await button("Monthly").click();
  assert.ok((await p.locator("#plans").innerText()).includes("₹299"));
  for (const item of await p.locator("summary").all()) {
    await item.click();
    assert.equal(await p.locator("details[open]").count(), 1);
  }
  await p.getByRole("link", { name: "Back to top" }).click();
  await p.waitForURL("**/home#top", { timeout: 3000 });
  await p.getByRole("link", { name: "Get started free" }).click();
  await p.waitForURL("**/register");
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.goto("/home");
  await button("Open navigation").click();
  await p.getByRole("navigation", { name: "Main" }).waitFor();
  await button("Close navigation").click();
  await button("Next slide").click();
  assert.equal(await button("Pause animations").count(), 0);
  assert.equal(await button("Show slide 2").getAttribute("aria-pressed"), "true");
  const hero = p.locator('[aria-roledescription="carousel"]');
  const heroHeight = await hero.evaluate((el) => el.offsetHeight);
  await p.locator('[aria-label="Show slide 3"][aria-pressed="true"]').waitFor({
    timeout: 7000,
  });
  assert.equal(await hero.evaluate((el) => el.offsetHeight), heroHeight);
  await button("Next slide").click();
  assert.equal(await button("Show slide 1").getAttribute("aria-pressed"), "true");
  await p.waitForFunction(() => !!document.querySelector("[data-float]").style.transform);
  await p.locator("#plans").evaluate((el) => el.scrollIntoView());
  await p.waitForTimeout(200);
  assert.equal(await p.locator("#plans article").first().evaluate(el => getComputedStyle(el).transform), "none");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.waitForFunction(
    () =>
      !document.querySelector("[data-float]").style.transform &&
      !document.querySelector("#plans article").style.transform,
    null,
    { timeout: 2000 },
  );
  assert.equal(await button("Pause animations").isVisible(), false);
  await hero.scrollIntoViewIfNeeded();
  await button("Previous slide").click();
  assert.equal(await button("Show slide 3").getAttribute("aria-pressed"), "true");
  assert.equal(await hero.locator("[aria-atomic]").getAttribute("aria-live"), "polite");
  console.log(
    "Mobile menu, carousel, static sections and reduced motion OK",
  );
  assert.deepEqual(errors, []);
  console.log(
    "Interest prompts, copy, billing periods, FAQ, navigation and signup OK",
  );
} finally {
  await browser.close();
}
