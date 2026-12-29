async (page) => {
  const requests = [],
    errors = [];
  page.on("request", (r) => {
    if (r.url().startsWith("http")) requests.push(r.url());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(
    "file:///home/subhambetal/Projects/backend/vybe/release/VYBE.html#crew",
  );
  await page.setViewportSize({ width: 360, height: 800 });
  const result = await page.evaluate(async () => {
    let checked = 0;
    for (const button of document.querySelectorAll(".gallery button")) {
      const key = button.dataset.a;
      history.replaceState({}, "", "#" + key);
      render();
      clearTimeout(timer);
      await Promise.all([...document.images].map((i) => i.decode()));
      if (
        document.images.length &&
        [...document.images].some((i) => i.naturalWidth !== 304)
      )
        throw Error(key);
      checked++;
    }
    return checked;
  });
  await page.goto(
    "file:///home/subhambetal/Projects/backend/vybe/release/Review.html",
  );
  const count = await page.locator("section").count();
  return { result, count, requests, errors };
}
