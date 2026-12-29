import assert from "node:assert/strict";
import { chromium } from "playwright";
export async function checkViewport(page, path, errors) {
  for (const theme of ["dark", "light"]) {
    await page.evaluate((t) => (document.documentElement.className = t), theme);
    for (const width of [360, 390, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const [actual, body] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.body.innerText,
      ]);
      if (
        actual > width ||
        body.includes("Could not complete this request") ||
        body.includes("Application error")
      )
        errors.push([path, theme, width, actual]);
    }
  }
}
export async function layouts(page, paths) {
  const errors = [];
  page.on("pageerror", (error) =>
    errors.push([page.url(), error.message.slice(0, 90)]),
  );
  for (const path of paths) {
    const r = await page.goto("/" + path, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(300);
    if (r.status() !== 200 || new URL(page.url()).pathname !== "/" + path)
      errors.push([path, r.status()]);
    await page
      .waitForFunction(
        () =>
          document.body.innerText.length > 15 &&
          (!document.querySelector(".waiting") ||
            location.pathname.endsWith("/loading")),
        {},
        { timeout: 20000 },
      )
      .catch(() => errors.push([path, "timeout"]));
    await checkViewport(page, path, errors);
    if (["about", "how", "features", "pricing", "contact", "policy", "terms"].includes(path)) {
      await page.evaluate(() => document.fonts.ready);
      for (const [width, height] of [[1366, 768], [1920, 945]]) {
        await page.setViewportSize({ width, height });
        const footer = await page.locator("main footer").boundingBox();
        if (!footer || Math.abs(footer.y + footer.height - height) > 1)
          errors.push([path, width, "footer alignment", footer]);
      }
    }
  }
  console.log(
    "Layout checks",
    paths.length,
    "screens, both themes at 360,390,768,1280,1440px",
    errors,
  );
  assert.deepEqual(errors, []);
}
if (import.meta.main) {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ baseURL: "http://localhost:3000" });
    await layouts(
      page,
      "home about features how crew pricing contact terms policy login register forgot-password verify password-saved deleted states states/no-matches states/no-messages states/empty states/loading states/saved states/error states/404".split(
        " ",
      ),
    );
    await page.goto("/login");
    await page.waitForLoadState("networkidle");
    await page.getByLabel("Switch theme").filter({ visible: true }).click();
    await page.reload();
    assert.equal(await page.locator("html").getAttribute("class"), "light");
    assert.equal((await page.goto("/missing-screen")).status(), 404);
    console.log("Theme persisted across reload and 404 OK");
  } finally {
    await browser.close();
  }
}
