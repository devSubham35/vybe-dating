import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL: "http://localhost:3000" });
  page.setDefaultTimeout(8000);
  const address = "signup@example.com";
  const requests = [];
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    if (request.method() === "POST") {
      requests.push(request.postDataJSON());
    }
    await route.fulfill({
      json: request.method() === "GET" ? null : { success: true },
    });
  });
  await page.goto("/register", { waitUntil: "networkidle" });
  const email = page.locator('input[name="email"]');
  await page.locator('input[name="name"]').fill("Test");
  await email.fill(address);
  await page.locator('input[name="password"]').fill("sample12345");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL("**/verify");
  async function checkEmail() {
    await page.waitForFunction(
      (value) => document.querySelector('input[name="email"]')?.value === value,
      address,
    );
    assert.ok(await email.isDisabled());
  }
  await checkEmail();
  await page.reload({ waitUntil: "networkidle" });
  await checkEmail();
  await page.getByRole("button", { name: "Send code" }).click();
  await page.getByRole("timer").waitFor();
  await checkEmail();
  await page.locator('input[name="otp"]').fill("012345");
  await page.route("**/onboarding", (route) => route.fulfill({ body: "OK" }));
  await page.getByRole("button", { name: "Verify email" }).click();
  await page.waitForURL("**/onboarding");
  assert.deepEqual(
    requests.map((data) => data.email),
    [address, address, address],
  );
  assert.equal(requests[2].otp, "012345");
  console.log("Signup, reload, send and verify retained the registered email.");
} finally {
  await browser.close();
}
