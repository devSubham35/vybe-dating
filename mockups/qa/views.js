async (page) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  for (let [w, k] of [
    [1440, "discover"],
    [390, "discover"],
    [360, "likes"],
    [390, "welcome"],
    [1280, "chat"],
    [768, "discover"],
    [390, "match"],
    [1440, "home"],
    [1280, "crew"],
    [390, "interests"],
    [360, "login"],
    [390, "profile"],
    [390, "explore"],
    [390, "matches"],
  ]) {
    await page.setViewportSize({ width: w, height: w > 800 ? 1024 : 844 });
    await page.evaluate((k) => {
      light = false;
      history.replaceState({}, "", "#" + k);
      render();
    }, k);
    await page.waitForTimeout(150);
    await page.screenshot({ path: "qa/" + k + w + ".png" });
  }
}
