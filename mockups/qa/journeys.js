async (page) => {
  const passed = [],
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(2800);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const navigate = async (s) => {
    await page.evaluate((s) => go(s), s);
    await at(s);
  };
  const at = async (s) => {
    await page.waitForFunction(
      (s) => document.title === "VYBE • " + s.replaceAll("-", " "),
      s,
    );
  };
  const click = async (a) =>
    page
      .locator('[data-a="' + a + '"]:visible')
      .first()
      .click();
  const fill = (n, v) =>
    page
      .locator('[name="' + n + '"]:visible')
      .first()
      .fill(v);
  const submit = async (s) => {
    await page
      .locator("form:visible button:not([type=button])")
      .first()
      .click();
    if (s) await at(s);
  };
  const check = async (expr) => {
    if (!(await page.evaluate(expr))) throw Error(expr);
  };
  const swipe = async (dx) => {
    await page.evaluate((dx) => {
      const el = document.querySelector("article.cover");
      for (const [name, x] of [
        ["touchstart", 175],
        ["touchend", 175 + dx],
      ]) {
        const t = new Touch({
          identifier: 1,
          target: el,
          clientX: x,
          clientY: 300,
        });
        el.dispatchEvent(
          new TouchEvent(name, {
            bubbles: true,
            touches: name === "touchstart" ? [t] : [],
            changedTouches: [t],
          }),
        );
      }
    }, dx);
    await page.waitForTimeout(90);
  };
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await page.evaluate(() => {
      light = false;
      setTheme();
    });
    await navigate("welcome");
    await click("signup");
    await fill("email", "preview@example.com");
    await fill("pass", "only-demo");
    await page.check("[name=terms]");
    await submit("verify");
    await fill("otp", "000000");
    await submit();
    await check("!!document.querySelector('.formerr').textContent");
    await click("resend");
    await fill("otp", await page.innerText(".hint strong"));
    await submit("basics");
    await fill("name", "Isha");
    await fill("birthday", "2015-06-18");
    await submit();
    await check("!!document.querySelector('.formerr').textContent");
    await fill("birthday", "2000-06-18");
    await submit("gender");
    await submit("preferences");
    await submit("upload");
    await page.setInputFiles("#photoPicker", "assets/3303946.jpg");
    await page.waitForSelector(".photos .img");
    await click("sample");
    await click("earlier:1");
    await check("photodraft[0]===34");
    await submit("bio");
    await fill("bio", "A camera and a train ticket");
    await fill("prompt", "Hiking");
    await submit("interests");
    for (let t of ["Travel", "Music", "Gaming"])
      await page.check('[value="' + t + '"]');
    await submit("profession");
    await fill("job", "Designer");
    await submit("location");
    await fill("city", "Kolkata");
    await submit("range");
    await submit("ready");
    await click("discover");
    await at("discover");
    passed.push("registration OTP age and setup");
    await click("filters");
    await check("modal.open&&modal.classList.contains('sheetModal')");
    await fill("low", "55");
    await submit();
    await check("!!modal.querySelector('.formerr').textContent");
    await fill("low", "18");
    await submit();
    await click("view:0");
    await check("modal.open");
    await click("close");
    await swipe(115);
    await at("match");
    await click("chat:0");
    await at("chat");
    await fill("text", "Hi!");
    await submit();
    await page.waitForSelector("#typing");
    await page.waitForFunction(() =>
      document.querySelector(".history").textContent.includes("Read"),
    );
    await page.setInputFiles("#chatPhoto", "assets/3303946.jpg");
    await page.waitForSelector(".history img");
    await click("safety:0");
    await click("unmatch:0");
    await click("confirm-unmatch:0");
    await at("matches");
    await check("!matches.includes(0)");
    passed.push("filters swipe match chat attachment unmatch");
    await click("messages");
    await at("messages");
    await click("chat:1");
    await click("safety:1");
    await click("report");
    await submit("reported");
    await click("block:1");
    await click("confirm-block:1");
    await at("blocked");
    await click("unblock:1");
    await check("blocked.length===0");
    passed.push("report block unblock");
    await navigate("plans");
    await page.selectOption("[name=period]", "Annual");
    await submit("checkout");
    await page.selectOption("[name=method]", { index: 1 });
    await submit("payment-failed");
    await click("checkout");
    await submit("paying");
    await at("payment-success");
    await click("membership");
    await at("membership");
    await click("history");
    await check("bills.length===2&&receipt===4990");
    await navigate("membership");
    await click("cancelplan");
    await click("free");
    await check("plan==='Free'");
    passed.push("billing failure retry receipt cancellation");
    await navigate("profile");
    await click("edit");
    await fill("job", "Painter");
    await submit("saved");
    await check("me.job==='Painter'");
    await navigate("settings");
    await click("privacy");
    await page.check("[name=toggle-pause]");
    await submit("settings");
    await click("alerts");
    await page.uncheck("[name=toggle-likes]");
    await submit("settings");
    await check("privacy.pause&&!alerts.likes");
    await click("logout");
    await click("signout");
    await at("welcome");
    await click("login");
    await click("forgot");
    await submit("recovery");
    await fill("otp", await page.innerText(".hint strong"));
    await submit("reset");
    await fill("pass", "example-login");
    await fill("confirm", "example-login");
    await submit("password-saved");
    await click("login");
    await fill("pass", "example-login");
    await submit("discover");
    passed.push("profile preferences logout recovery login");
    await swipe(-110);
    await check("passed.includes(0)");
    await click("explore");
    await at("explore");
    await page.fill("#query", "nobody");
    await page.waitForSelector("#results .status");
    await click("clearfilter");
    await click("interest:Music");
    await check("filt.tag==='Music'");
    await click("likes");
    await at("likes");
    await page.waitForSelector(".locked");
    await page.locator(".tile .primary").first().click();
    await at("match");
    passed.push("swipe pass search interest like back");
    await page.setViewportSize({ width: 768, height: 1024 });
    await navigate("discover");
    await click("side");
    await check("!!document.querySelector('.expanded')");
    await click("side");
    await click("theme");
    await page.reload();
    await check("light");
    await click("notifications");
    await click("close");
    await click("theme");
    await page.setViewportSize({ width: 1440, height: 1024 });
    await click("menu");
    await page.locator("dialog [data-a=settings]").click();
    await click("security");
    await click("delete");
    await fill("confirm", "DELETE");
    await submit("deleted");
    passed.push(
      "tablet sidebar persisted theme notifications desktop account deletion",
    );
  } catch (e) {
    errors.push([page.url(), e.message.slice(0, 380)]);
  }
  return { passed, errors };
}
