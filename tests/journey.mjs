import assert from "node:assert/strict";
export async function onboard(page, account, api) {
  page.setDefaultTimeout(16000);
  const button = (name) => page.getByRole("button", { name, exact: true });
  async function next(step) {
    await button("Continue").click();
    await page.waitForURL("**/onboarding/" + step);
    console.log("Onboarding", step);
  }
  await page.goto("/onboarding");
  await page.fill("input[name=name]", account.name);
  await button("Select your date of birth").click();
  await button("Birth year").click();
  await page.getByRole("option", { name: "1997", exact: true }).click();
  await page
    .locator("[role=gridcell] button:not([disabled]),td button:not([disabled])")
    .nth(12)
    .click();
  await next("gender");
  await page.getByRole("radio", { name: "Woman", exact: true }).check();
  await next("preferences");
  await page.getByRole("checkbox", { name: "Woman", exact: true }).check();
  await next("upload");
  await page.setInputFiles(
    "input[type=file]",
    "public/assets/mascots/nori.webp",
  );
  await button("Cover").waitFor();
  await next("bio");
  await page.fill("textarea[name=bio]", "Temporary VYBE browser check");
  await next("interests");
  for (const name of ["Art", "Books", "Music"]) await button(name).click();
  await next("profession");
  await page.fill("input[name=profession]", "Tester");
  await next("location");
  await page.locator("#profile-city").click();
  await page.getByPlaceholder("Search cities").fill("Pune");
  await page
    .getByRole("option", { name: /^Pune\b.*Maharashtra/ })
    .first()
    .click();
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
