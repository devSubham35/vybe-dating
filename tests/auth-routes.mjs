import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL: "http://localhost:3000" });
  page.setDefaultTimeout(10000);
  for (const path of ["/register", "/verify", "/forgot-password", "/login"]) {
    await page.goto(path);
    await page.locator("form").waitFor();
    assert.equal(new URL(page.url()).pathname, path);
  }
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await page.waitForURL("**/forgot-password");
  await page.getByRole("button", { name: "Send reset code" }).waitFor();
  await page.getByRole("link", { name: "Back to login" }).click();
  await page.getByText("Try with sample data").click();
  await page.waitForURL("**/discover");
  await page.goto("/forgot-password");
  await page.getByRole("button", { name: "Send reset code" }).waitFor();
  assert.equal(new URL(page.url()).pathname, "/forgot-password");
  for (const [path, destination] of [
    ["/", "/discover"],
    ["/home", "/discover"],
    ["/login", "/discover"],
    ["/register", "/discover"],
    ["/verify", "/discover"],
    ["/deleted", "/discover"],
    ["/login?plan=Pro&months=12", "/subscription/checkout?plan=Pro&months=12"],
    ["/login?plan=invalid&months=12", "/discover"],
  ]) {
    await page.goto(path);
    await page.waitForURL("http://localhost:3000" + destination);
  }
  await page.getByText("Exit demo").click();
  await page.waitForURL("http://localhost:3000/");
  await page.getByRole("link", { name: "Find your connection" }).first().waitFor();
  await page.goto("/home");
  await page.goto("/demo");
  await page.waitForURL("**/discover");
  await page.goBack();
  await page.waitForURL("**/discover");
  await page.getByText("Exit demo").click();
  await page.waitForURL("http://localhost:3000/");
  await page.goto("/discover");
  await page.waitForURL("**/login");
  await page.locator("form").waitFor();
  console.log("Guest, signed-in and signed-out redirects passed");
} finally {
  await browser.close();
}
