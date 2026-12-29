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
  assert.deepEqual(errors, []);
  console.log(
    "Interest prompts, copy, billing periods, FAQ, navigation and signup OK",
  );
} finally {
  await browser.close();
}
