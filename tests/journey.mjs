import assert from "node:assert/strict";
export async function onboard(page, account, api) {
  page.setDefaultTimeout(16000);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const choose = async (label, values) => {
    await page.getByRole("combobox", { name: label }).click();
    for (const name of values)
      await page.getByRole("option", { name, exact: true }).click();
    if (await page.locator("[cmdk-list]").isVisible())
      await page.keyboard.press("Escape");
  };
  async function next(step) {
    await button("Continue").click();
    await page.waitForURL("**/onboarding/" + step);
    console.log("Onboarding", step);
  }
  await page.goto("/onboarding");
  await page.fill("input[name=name]", account.name);
  await button("Choose date · 18+").click();
  await choose("Birth year", ["1997"]);
  await page
    .locator("[role=gridcell] button:not([disabled]),td button:not([disabled])")
    .nth(12)
    .click();
  await next("gender");
  await choose("Choose gender", ["Woman"]);
  await next("preferences");
  await choose("Choose genders", ["Woman"]);
  await next("upload");
  await page.setInputFiles(
    "input[type=file]",
    "public/assets/mascots/nori.webp",
  );
  await button("Cover").waitFor();
  await next("bio");
  await page.fill("textarea[name=bio]", "Temporary VYBE browser check");
  await next("interests");
  await choose("Choose three to ten interests", ["Art", "Books", "Music"]);
  await next("profession");
  await page.fill("input[name=profession]", "Tester");
  await next("location");
  await page.fill("input[name=city]", "Vybe QA");
  await button("Use my location").click();
  await button("Update location").waitFor();
  await next("range");
  await page.getByLabel("Visible in discovery").click();
  await button("Finish profile").click();
  await page.waitForURL("**/onboarding/ready");
  const self = await api(page, "profiles");
  assert.equal(self.visible, false);
  assert.equal(self.name, account.name);
  assert.equal(self.interests.length, 3);
  assert.ok(self.dob.startsWith("1997"));
  assert.deepEqual((await api(page, "onboarding")).data, {});
  account.photo = self.photos[0];
  console.log("Nine-step browser onboarding passed");
  return self;
}
