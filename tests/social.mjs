import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL: "http://localhost:3000" });
  await page.route("https://accounts.google.com/**", (r) => r.abort());
  await page.goto("/login", { waitUntil: "networkidle" });
  const redirect = page.waitForRequest("https://accounts.google.com/**", {
    timeout: 12000,
  });
  const result = page.waitForResponse(
    (r) => r.url().includes("sign-in/social"),
    { timeout: 10000 },
  );
  await page.getByText("Continue with Google").click();
  const response = await result;
  console.log("Social sign-in HTTP", response.status());
  assert.equal(response.status(), 200);
  assert.equal(new URL((await redirect).url()).hostname, "accounts.google.com");
  console.log(
    "Google authorization redirect verified. Browser stopped before consent.",
  );
} finally {
  await browser.close();
}
