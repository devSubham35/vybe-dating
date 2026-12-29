async (page) => {
  await page.goto("http://127.0.0.1:4371/release/VYBE.html#crew");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 1024 });
  await page.waitForSelector(".gallery");
  const index = await page.evaluate(async () => {
    light = false;
    render();
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (i) => i.decode()));
    return routes;
  });
  await page.screenshot({ path: "release/VYBE-Crew.png", fullPage: true });
  const out = [],
    issues = [];
  for (let width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1024 : 844 });
    for (let k of index) {
      const result = await page.evaluate(async (k) => {
        history.replaceState({}, "", "#" + k);
        sent = k === "sent" ? [8, 9] : [];
        blocked = k === "blocked" ? [7] : [];
        plan = ["history", "membership", "payment-success"].includes(k)
          ? "Pro"
          : "Free";
        receipt = plan === "Pro" ? 499 : null;
        bills =
          plan === "Pro"
            ? [
                {
                  item: "VYBE Pro · Monthly",
                  date: "Today",
                  total: 499,
                  status: "Paid",
                },
              ]
            : [];
        render();
        clearTimeout(timer);
        scrollTo(0, 0);
        await Promise.all(Array.from(document.images, (i) => i.decode()));
        const icons = Array.from(
          document.querySelectorAll(".mascot"),
          (el) => el.dataset.character,
        );
        const collisions = [
          ...document.querySelectorAll("button,input,select,textarea,h1"),
        ].some((el) => {
          let b = el.getBoundingClientRect();
          return Array.from(document.querySelectorAll(".mascot")).some((im) => {
            if (el.contains(im)) return false;
            const a = im.getBoundingClientRect();
            return (
              Math.min(a.right, b.right) > Math.max(a.left, b.left) + 1 &&
              Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) + 1
            );
          });
        });
        return { icons, collisions };
      }, k);
      if (result.collisions) issues.push([k, width]);
      if (width === 1440) out.push([k, ...result.icons]);
      await page.screenshot({
        path: "qa/captures/" + width + "-" + k + ".jpg",
        type: "jpeg",
        quality: 83,
      });
    }
  }
  return { out, issues };
}
