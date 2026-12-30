import { checkViewport } from "./layout.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    baseURL: "http://localhost:3000",
    viewport: { width: 390, height: 850 },
  });
  page.setDefaultTimeout(5000);
  const errors = [],
    writes = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.nativeErrors = 0;
    document.addEventListener("invalid", () => window.nativeErrors++, true);
  });
  await page.route("**/api/**", async (route) => {
    const req = route.request();
    if (req.method() === "GET") return route.continue();
    writes.push(new URL(req.url()).pathname);
    await route.fulfill({ json: { data: true } });
  });
  const open = async (path) => {
    await page.goto("/" + path, { waitUntil: "networkidle" });
    assert.equal(
      await page.locator("form").evaluate((f) => f.noValidate),
      true,
    );
    assert.equal(
      await page
        .locator("form [required], form [pattern], form [minlength]")
        .count(),
      0,
    );
  };
  const fill = (name, value) =>
    page.locator('[name="' + name + '"]').fill(value);
  const submit = () =>
    page.locator("form button:not([type=button])").first().click();
  async function checkPending(action, fail = false) {
    const gate = Promise.withResolvers();
    await page.route(
      "**/api/**",
      async (route) => {
        await gate.promise;
        if (fail)
          await route.fulfill({ status: 503, json: { error: "Please retry" } });
        else await route.fallback();
      },
      { times: 1 },
    );
    try {
      await action();
      await page.locator("form[aria-busy=true]").waitFor();
      const fields = page.locator("form :is(input, textarea, select, button)");
      assert.ok((await fields.count()) > 1);
      assert.ok(
        await fields.evaluateAll((nodes) =>
          nodes.every((node) => node.matches(":disabled")),
        ),
      );
    } finally {
      gate.resolve();
    }
    if (fail)
      await page
        .locator("form:not([aria-busy=true]) textarea:enabled")
        .waitFor();
  }
  const expectErrors = async (n) => {
    await page.waitForFunction(
      (n) => document.querySelectorAll("form [role=alert]").length === n,
      n,
    );
    assert.equal(await page.evaluate(() => window.nativeErrors), 0);
    assert.equal(await page.locator("form [aria-invalid=true]").count(), n);
    assert.deepEqual(writes, []);
  };
  for (const [path, count] of Object.entries({
    login: 2,
    register: 4,
    "forgot-password": 1,
    verify: 1,
    contact: 2,
  })) {
    await open(path);
    if (path === "register" || path === "login") {
      await page
        .locator('img[src="/assets/login_mascot.png"]')
        .evaluate((img) => img.decode());
    }
    if (["login", "register"].includes(path)) {
      const password = page.locator("input[name=password]");
      assert.equal(await password.getAttribute("type"), "password");
      await fill("password", "abc");
      await page.getByRole("button", { name: "Show password" }).click();
      assert.equal(await password.getAttribute("type"), "text");
      await page.getByRole("button", { name: "Hide password" }).click();
      assert.equal(await password.getAttribute("type"), "password");
      assert.equal(await password.inputValue(), "abc");
    }
    await fill("email", "bad-address");
    await submit();
    await expectErrors(count);
    assert.ok(
      await page
        .locator("input[name=email]")
        .evaluate(
          (el) =>
            !!document.getElementById(el.getAttribute("aria-describedby")),
        ),
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth === innerWidth,
      ),
    );
    console.log(path, "inline validation OK");
  }
  await fill("email", "test@example.com");
  await fill("body", "  hello team  ");
  await checkPending(submit, true);
  assert.equal(await page.inputValue("textarea"), "  hello team  ");
  console.log(
    "Contact fields locked during submission and restored after failure",
  );
  await submit();
  await page
    .getByText("Thanks. Your message is in our support inbox.", { exact: true })
    .waitFor();
  assert.deepEqual(writes.splice(0), ["/api/contact"]);
  await open("register");
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expectErrors(1);
  assert.equal(
    await page.locator("input[name=consent]").getAttribute("aria-invalid"),
    "true",
  );
  await page.clock.install();
  await open("verify");
  assert.equal(await page.locator("input[name=otp]").count(), 0);
  const send = page.getByRole("button", { name: "Send code", exact: true });
  const resend = page.getByRole("button", { name: "Resend code" });
  assert.equal(await resend.count(), 0);
  await send.click();
  await expectErrors(1);
  await fill("email", "example@example.com");
  await send.click();
  await page.getByRole("timer").waitFor();
  await page.getByRole("button", { name: "Verify email" }).waitFor();
  assert.equal(await resend.count(), 0);
  await page.clock.fastForward(60000);
  await page.reload({ waitUntil: "networkidle" });
  await page.getByText(/Resend code in (01:00|00:5[0-9])/).waitFor();
  await page.clock.fastForward(61000);
  await resend.click();
  await page.getByRole("timer").waitFor();
  assert.equal(await send.count(), 0);
  assert.equal(writes.length, 2);
  writes.length = 0;
  await submit();
  await expectErrors(1);
  await fill("email", "another@example.com");
  await send.waitFor();
  await open("forgot-password");
  await fill("email", "old@example.com");
  await submit();
  await page.getByRole("link", { name: "Change email" }).click();
  await page.waitForURL("**/forgot-password");
  await page.waitForFunction(
    () =>
      document.querySelector("input[name=email]")?.value === "old@example.com",
  );
  assert.equal(await page.locator("form input").count(), 1);
  await page.keyboard.type("x");
  assert.equal(await page.inputValue("input[name=email]"), "old@example.comx");
  await fill("email", "example@example.com");
  await submit();
  await page.waitForURL("**/recovery");
  const digits = page.locator("form input");
  await page.getByLabel("Digit 1 of 6").waitFor();
  assert.equal(await digits.count(), 6);
  await checkViewport(page, "recovery", errors);
  await page.setViewportSize({ width: 390, height: 850 });
  await page
    .locator("p")
    .getByText("example@example.com", { exact: true })
    .waitFor();
  const timer = page.getByRole("timer");
  await timer.waitFor();
  assert.equal(await resend.count(), 0);
  await page.clock.fastForward(60000);
  await page.reload({ waitUntil: "networkidle" });
  await page.getByText(/Resend code in (01:00|00:5[0-9])/).waitFor();
  assert.equal(await resend.count(), 0);
  writes.length = 0;
  await submit();
  await page.locator("form [role=alert]").waitFor();
  assert.deepEqual(writes, []);
  await digits.first().focus();
  await page.keyboard.type("01", { delay: 30 });
  assert.equal(
    await digits
      .nth(2)
      .evaluate((el) => getComputedStyle(el.parentElement, "::after").width),
    "2px",
  );
  assert.equal(
    await digits
      .first()
      .evaluate((el) => getComputedStyle(el.parentElement, "::after").content),
    "none",
  );
  await page.keyboard.press("Backspace");
  assert.equal(await digits.nth(1).inputValue(), "");
  await page.keyboard.type("12345");
  assert.equal(await digits.last().inputValue(), "5");
  await page.clock.fastForward(61000);
  await checkPending(() => resend.click());
  await timer.waitFor();
  assert.equal(await resend.count(), 0);
  assert.equal(await digits.first().inputValue(), "");
  await digits.first().evaluate((el) => {
    const data = new DataTransfer();
    data.setData("text/plain", "012 345");
    el.dispatchEvent(
      new ClipboardEvent("paste", {
        clipboardData: data,
        bubbles: true,
        cancelable: true,
      }),
    );
  });
  const verification = page.waitForRequest((req) => req.method() === "POST");
  await checkPending(submit);
  assert.equal((await verification).postDataJSON().otp, "012345");
  await page.waitForURL("**/reset-password");
  await page.locator("[name=confirmPassword]").waitFor();
  assert.equal(await page.locator("form input").count(), 2);
  await checkViewport(page, "reset-password", errors);
  await page.setViewportSize({ width: 390, height: 850 });
  writes.length = 0;
  await submit();
  await expectErrors(2);
  await fill("password", "sample12345");
  await fill("confirmPassword", "sample12346");
  await submit();
  await page.getByText("Passwords do not match.").waitFor();
  await expectErrors(1);
  await fill("confirmPassword", "sample12345");
  const resetRequest = page.waitForRequest((req) => req.method() === "POST");
  await checkPending(submit);
  assert.deepEqual((await resetRequest).postDataJSON(), {
    email: "example@example.com",
    otp: "012345",
    password: "sample12345",
  });
  await page.waitForURL("**/password-saved");
  console.log(
    "Three-step password reset, OTP editing, resend, paste and matching passwords OK",
  );
  await page.addInitScript(() => {
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new DOMException("Storage blocked", "SecurityError");
      },
    });
  });
  await page.goto("/recovery");
  await page.waitForURL("**/forgot-password");
  await fill("email", "example@example.com");
  await submit();
  await page.waitForURL("**/recovery");
  await timer.waitFor();
  await page
    .locator("p")
    .getByText("example@example.com", { exact: true })
    .waitFor();
  await digits.first().click();
  await page.keyboard.type("012345");
  await submit();
  await page.waitForURL("**/reset-password");
  await fill("password", "sample12345");
  await fill("confirmPassword", "sample12345");
  await submit();
  await page.waitForURL("**/password-saved");
  console.log("Recovery with blocked session storage OK");
  assert.deepEqual(errors, []);
  console.log(
    "Corrected contact submission, Google consent and resend validation OK",
  );
} finally {
  await browser.close();
}
