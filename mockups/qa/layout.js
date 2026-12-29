async (page) => {
  await page.reload();
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = [],
    stats = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const w of [1440, 1280, 768, 390, 360]) {
    await page.setViewportSize({ width: w, height: w > 780 ? 1024 : 844 });
    const result = await page.evaluate(async () => {
      await document.fonts.ready;
      const issues = [],
        actions = new Set();
      for (let mode of [false, true]) {
        light = mode;
        for (const route of routes) {
          history.replaceState({}, "", "#" + route);
          try {
            render();
            if (screen !== route || !app.textContent.trim())
              issues.push([route, "missing"]);
            if (document.documentElement.scrollWidth > innerWidth + 1)
              issues.push([
                route,
                "overflow",
                document.documentElement.scrollWidth,
              ]);
            for (const el of app.querySelectorAll(
              'button,input:not([type="file"]),label,h1,h2,select,textarea',
            )) {
              if (!el.offsetWidth || el.closest(".genres")) continue;
              let b = el.getBoundingClientRect();
              if (
                b.right > innerWidth + 1 ||
                b.left < -1 ||
                (el.tagName === "BUTTON" && el.scrollWidth > el.clientWidth + 4)
              )
                issues.push([
                  route,
                  el.dataset.a || el.tagName,
                  Math.round(b.right),
                  el.scrollWidth - el.clientWidth,
                ]);
              if (el.dataset.a) actions.add(el.dataset.a.split(":")[0]);
            }
          } catch (e) {
            issues.push([route, e.message]);
          }
        }
      }
      clearTimeout(timer);
      return {
        count: routes.length * 2,
        issues: [...new Set(issues.map(JSON.stringify))],
        actions: [...actions].filter((a) => !routes.includes(a)),
      };
    });
    stats.push([w, result.count, result.issues.slice(0, 15)]);
    if (w === 1440) stats.push(result.actions);
  }
  return { stats, errors };
}
