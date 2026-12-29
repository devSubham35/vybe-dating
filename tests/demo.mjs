import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL: "http://localhost:3000" });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/api/**", (r) => {
    errors.push(r.request().url());
    return r.abort();
  });
  await page.goto("/login");
  await page.getByText("Try with sample data").click();
  await page.waitForURL("**/discover");
  await page.getByText("Mira, 27", { exact: true }).first().waitFor();
  assert.equal((await page.request.get("/api/me")).status(), 403);
  await page.getByRole("button", { name: "Like", exact: true }).click();
  await page.waitForURL("**/matches/*");
  await page.getByRole("link", { name: "Send a message" }).click();
  await page
    .getByPlaceholder("Write a message")
    .fill("What are you sketching today?");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page
    .locator("article")
    .getByText(/What are you sketching/)
    .waitFor();
  await page.goto("/messages");
  await page.getByText("What are you sketching today?").waitFor();
  await page.goto("/notifications");
  const dots = page.locator("main").getByText("●", { exact: true });
  await dots.first().waitFor();
  await page.getByText("Mark all read").click();
  await dots.first().waitFor({ state: "detached" });
  await page.goto("/settings/delete");
  await page.getByText("Clear sample data", { exact: true }).waitFor();
  await page.goto("/onboarding/basics");
  const button = (name) => page.getByRole("button", { name, exact: true });
  await button("14 August 1998").click();
  await button("Birth year").click();
  const year = page.getByLabel("Search year");
  await year.fill("2000");
  await year.press("Enter");
  await button("Birth month").click();
  await page.getByRole("option", { name: "February", exact: true }).click();
  await page.getByRole("button", { name: /February 29/ }).click();
  await button("29 February 2000").click();
  await button("Birth year").click();
  await page.keyboard.press("Escape");
  await page.getByRole("grid").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("grid").waitFor({ state: "hidden" });
  await page.goto("/onboarding/gender");
  const gender = (name) => page.getByRole("radio", { name, exact: true });
  await gender("Woman").check();
  await page.keyboard.press("ArrowDown");
  assert.ok(await gender("Man").isChecked());
  assert.equal(await page.getByRole("radio", { checked: true }).count(), 1);
  await button("Continue").click();
  await page.waitForURL("**/onboarding/preferences");
  // Demo mutations write to session storage even when the payload is identical.
  await page.evaluate(() => {
    const setItem = Storage.prototype.setItem;
    window.demoWrites = 0;
    Storage.prototype.setItem = function (key, value) {
      if (this === sessionStorage) window.demoWrites++;
      return setItem.call(this, key, value);
    };
  });
  await page.getByRole("link", { name: /Back/ }).click();
  await page.waitForURL("**/onboarding/gender");
  assert.ok(await gender("Man").isChecked());
  await button("Continue").click();
  await page.waitForURL("**/onboarding/preferences");
  assert.equal(await page.evaluate(() => window.demoWrites), 0);
  const interested = (name) =>
    page.getByRole("checkbox", { name, exact: true });
  await interested("Man").uncheck();
  await page.getByRole("radio", { name: "New friends" }).check();
  await button("Continue").click();
  await page.waitForURL("**/onboarding/upload");
  assert.equal(await page.evaluate(() => window.demoWrites), 1);
  const picker = page.locator('input[type="file"]');
  const photos = [3303946, 3362871, 3538368, 3615929, 3863502, 3963046].map(
    (id) => "public/assets/" + id + ".jpg",
  );
  await page.getByText("3 / 6", { exact: true }).waitFor();
  assert.ok(await picker.evaluate((input) => input.multiple));
  await picker.setInputFiles(photos.slice(0, 4));
  await page.getByText(/Skipped 1 extra/).waitFor();
  assert.equal(await page.locator("form img").count(), 6);
  assert.ok(await picker.isDisabled());
  for (let i = 0; i < 6; i++) await button("Remove photo 1").click();
  const jpeg = (name, buffer) => ({ name, mimeType: "image/jpeg", buffer });
  await picker.setInputFiles([
    jpeg("first.jpg", readFileSync(photos[0])),
    jpeg("broken.jpg", Buffer.from("invalid")),
    jpeg("last.jpg", readFileSync(photos[1])),
  ]);
  await page.getByText(/Could not upload broken.jpg/).waitFor();
  assert.equal(await page.locator("form img").count(), 2);
  await button("Remove photo 1").click();
  await button("Remove photo 1").click();
  await picker.setInputFiles(photos);
  await page.getByText("6 / 6", { exact: true }).waitFor();
  const uploaded = await page
    .locator("form img")
    .evaluateAll((images) => images.map((image) => image.src));
  assert.equal(new Set(uploaded).size, 6);
  await button("Continue").click();
  await page.waitForURL("**/onboarding/bio");
  const bio = page.getByLabel("About me", { exact: true });
  const initialHeight = await bio.evaluate((el) => el.clientHeight);
  await bio.fill("Weekend hikes\n".repeat(30));
  assert.equal(await bio.evaluate((el) => el.clientHeight), initialHeight);
  assert.ok(
    await bio.evaluate((el) => {
      el.scrollTop = el.scrollHeight;
      return el.scrollTop > 0 && getComputedStyle(el).resize === "none";
    }),
  );
  for (const [label, limit] of [
    ["About me", "500"],
    ["My ideal Sunday", "250"],
  ]) {
    const input = page.getByLabel(label, { exact: true });
    await input.fill("");
    await page.getByText(`0 / ${limit}`, { exact: true }).waitFor();
    await input.fill("a".repeat(Number(limit) + 1));
    await page.getByText(`${limit} / ${limit}`, { exact: true }).waitFor();
    assert.equal((await input.inputValue()).length, Number(limit));
    await button(`Tips for ${label}`).focus();
    const tip = page.getByRole("tooltip");
    await tip.waitFor();
    assert.ok((await tip.innerText()).includes(limit));
    await page.keyboard.press("Escape");
    await tip.waitFor({ state: "hidden" });
  }
  await page.goto("/onboarding/interests");
  const tiles = page.locator("form section button[aria-pressed]");
  const picked = page.locator("form section button[aria-pressed=true]");
  await tiles.first().waitFor();
  while (await picked.count()) await picked.first().click();
  assert.ok(await button("Continue").isDisabled());
  const search = page.getByRole("searchbox", { name: "Search interests" });
  await search.fill("trivia");
  await button("Trivia nights").click();
  await search.clear();
  for (let i = 0; i < 11; i++) await tiles.nth(i).click();
  assert.ok(await tiles.nth(11).isDisabled());
  await button("My picks").click();
  assert.equal(await tiles.count(), 12);
  await button("Coffee").click();
  await button("My picks").click();
  await tiles.nth(11).click();
  await button("Continue").click();
  await page.waitForURL("**/onboarding/profession");
  await page.goto("/onboarding/interests");
  await picked.first().waitFor();
  assert.equal(await picked.count(), 12);
  assert.equal(
    await button("Trivia nights").getAttribute("aria-pressed"),
    "true",
  );
  await page.goto("/profile/photos");
  await page.getByText("6 / 6", { exact: true }).waitFor();
  assert.deepEqual(
    await page
      .locator("form img")
      .evaluateAll((images) => images.map((image) => image.src)),
    uploaded,
  );
  const saveChanges = button("Save changes");
  async function checkReversibleEdit(toggle) {
    assert.ok(await saveChanges.isDisabled(), page.url());
    await toggle.click();
    assert.ok(await saveChanges.isEnabled(), page.url());
    await toggle.click();
    assert.ok(await saveChanges.isDisabled(), page.url());
  }
  await checkReversibleEdit(button("Make photo 2 the cover"));
  await button("Remove photo 1").click();
  assert.ok(await saveChanges.isEnabled());
  await button("Cancel").click();
  await page.waitForURL("**/settings");
  await page.goto("/profile");
  await button("Show photo 6").waitFor();
  await page.goto("/onboarding/preferences");
  assert.ok(await interested("Woman").isChecked());
  assert.ok(await interested("Non-binary").isChecked());
  assert.ok(!(await interested("Man").isChecked()));
  assert.ok(await page.getByRole("radio", { name: "New friends" }).isChecked());
  await page.goto("/onboarding/gender");
  assert.ok(await gender("Man").isChecked());
  await gender("Non-binary").check();
  await page.goto("/onboarding/location");
  const city = page.locator("#profile-city");
  await city.click();
  const options = page.getByRole("option");
  await options.first().waitFor();
  await page.locator("[cmdk-list]").evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await options.nth(40).waitFor();
  await page.getByPlaceholder("Search cities").fill("Springfield");
  await page.getByText(/No cities found/).waitFor();
  await page.getByPlaceholder("Search cities").fill("Bilaspur");
  await page
    .getByRole("option", { name: /Bilaspur.*Himachal Pradesh/ })
    .waitFor();
  await page.getByRole("option", { name: /Bilaspur.*Chhattisgarh/ }).waitFor();
  await page.getByPlaceholder("Search cities").fill("Bengaluru");
  await page
    .getByRole("option", { name: /Bengaluru.*Karnataka/ })
    .first()
    .click();
  assert.match(await city.innerText(), /Bengaluru/);
  await button("Continue").click();
  await page.waitForURL("**/onboarding/range");
  await page.goto("/onboarding/location");
  assert.match(await city.innerText(), /Bengaluru/);
  await page.goto("/profile");
  await page.getByRole("heading", { name: "Preferences" }).waitFor();
  assert.equal(await page.locator("#advanced-filters").count(), 0);
  assert.equal(
    await page.locator('header a[href="#advanced-filters"]').count(),
    0,
  );
  assert.equal(await page.locator('header a[href="#preferences"]').count(), 0);
  const prefs = page.getByRole("region", { name: "Preferences", exact: true });
  const radius = prefs.getByLabel("Distance", { exact: true });
  const savedRadius = await radius.inputValue();
  assert.ok(await saveChanges.isDisabled());
  await radius.fill("73");
  await button("Cancel").click();
  assert.equal(await radius.inputValue(), savedRadius);
  const interest = prefs.getByRole("combobox", {
    name: "Interest",
    exact: true,
  });
  await interest.click();
  await page.getByRole("option", { name: "Hiking", exact: true }).click();
  assert.ok(await saveChanges.isEnabled());
  await radius.fill("73");
  await saveChanges.click();
  await page.getByText("Saved", { exact: true }).first().waitFor();
  await page.reload();
  assert.equal(await radius.inputValue(), "73");
  assert.ok(await saveChanges.isDisabled());
  assert.equal(await interest.innerText(), "Hiking");
  assert.equal(await button("Reset filters").count(), 0);
  assert.equal(await button("Apply filters").count(), 0);
  await page.goto("/explore");
  await button("Filters").click();
  await button("Apply filters").waitFor();
  await button("Reset filters").waitFor();
  const searchInterest = page.getByRole("combobox", {
    name: "Interest",
    exact: true,
  });
  assert.equal(await searchInterest.innerText(), "Hiking");
  await searchInterest.click();
  await page.getByRole("option", { name: "Any", exact: true }).click();
  await button("Apply filters").click();
  await page.waitForURL("**/explore?interest=Any");
  await page.goto("/filters");
  await page.waitForURL("**/profile#preferences");
  const gallery = page.getByRole("region", { name: "Profile photos" });
  await button("Show photo 2").click();
  assert.equal(
    await gallery.locator("img").first().getAttribute("src"),
    await button("Show photo 2").locator("img").getAttribute("src"),
  );
  assert.equal(
    await button("Show photo 2").getAttribute("aria-pressed"),
    "true",
  );
  await button("Edit interests").click();
  const interestsDialog = page.getByRole("dialog", { name: "Your interests" });
  await interestsDialog.waitFor();
  assert.equal(new URL(page.url()).pathname, "/profile");
  const cooking = interestsDialog.getByRole("button", {
    name: "Cooking",
    exact: true,
  });
  const saveInterests = interestsDialog.getByRole("button", {
    name: "Save changes",
  });
  assert.ok(await saveInterests.isDisabled());
  await cooking.click();
  assert.ok(await saveInterests.isEnabled());
  await cooking.click();
  assert.ok(await saveInterests.isDisabled());
  await interestsDialog.getByRole("button", { name: "Cancel" }).click();
  await interestsDialog.waitFor({ state: "hidden" });
  await page.goto("/settings/prefs");
  await page.waitForURL("**/profile#preferences");
  await checkReversibleEdit(interested("Man"));
  await page.goto("/settings/privacy");
  await page.waitForURL("**/settings/security#privacy");
  await checkReversibleEdit(page.getByRole("switch", { name: "Pause discovery" }));
  for (const section of ["security", "alerts"]) {
    await page.goto("/settings/" + section);
    await checkReversibleEdit(page.getByRole("switch").first());
  }
  for (const [path, name] of [
    ["profile/edit", "bio"],
  ]) {
    await page.goto("/" + path);
    const input = page.locator(`[name="${name}"]`);
    const original = await input.inputValue();
    assert.ok(await saveChanges.isDisabled());
    await input.fill("1234567890");
    assert.ok(await saveChanges.isEnabled());
    await input.fill(original);
    assert.ok(await saveChanges.isDisabled());
    if (path === "profile/edit") {
      await input.fill("Discard this profile edit");
      await button("Cancel").click();
      await page.waitForURL("**/profile");
      await page.getByRole("link", { name: "Edit profile" }).click();
      assert.equal(await input.inputValue(), original);
    }
  }
  const setVerification = (status) =>
    page.evaluate((status) => {
      const state = JSON.parse(sessionStorage.getItem("vybe-demo-v1"));
      state.self.verification = status;
      sessionStorage.setItem("vybe-demo-v1", JSON.stringify(state));
    }, status);
  await setVerification("none");
  await page.goto("/profile");
  await page
    .getByLabel("Submit private selfie")
    .setInputFiles("public/assets/4479615.jpg");
  const selfie = page.getByAltText("Your submitted verification selfie");
  await page.getByText("In review", { exact: true }).waitFor();
  const preview = await selfie.getAttribute("src");
  assert.ok(preview.startsWith("data:image/"));
  await page.reload();
  assert.equal(await selfie.getAttribute("src"), preview);
  assert.ok(
    !(
      await gallery
        .locator("img")
        .evaluateAll((images) => images.map((img) => img.src))
    ).includes(preview),
  );
  await setVerification("verified");
  await page.reload();
  await page.getByText("Verified", { exact: true }).waitFor();
  assert.equal(await selfie.count(), 0);
  await page.goto("/subscription/checkout?plan=Plus&months=1");
  await page.getByText("Simulate payment").click();
  await page.waitForURL("**/subscription/payment-success?order=*");
  await page.getByRole("link", { name: "Reset", exact: true }).click();
  await page.waitForURL("**/discover");
  await page.getByText("Mira, 27", { exact: true }).first().waitFor();
  await page.getByText("Exit demo").click();
  await page.waitForURL("http://localhost:3000/");
  assert.ok(
    !(await page.context().cookies()).some((c) => c.name === "vybe-demo"),
  );
  assert.deepEqual(errors, []);
  console.log(
    "Demo isolation, matching, messages, checkout, reset and exit passed",
  );
} finally {
  await browser.close();
}
