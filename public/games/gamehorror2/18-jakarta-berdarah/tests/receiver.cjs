const { chromium } = require("playwright-core"),
  path = require("path"),
  assert = require("node:assert/strict"),
  fs = require("fs");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    for (const [width, height, edition] of [
      [1280, 760, "index.html"],
      [390, 844, "portable/Jakarta-Berdarah-Ringan.html"],
      [844, 390, "portable/Jakarta-Berdarah.html"],
      [320, 568, "index.html"],
      [768, 1024, "index.html"],
      [667, 375, "index.html"],
    ]) {
      const mobile = width < 1000;
      const p = await b.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.context().setOffline(true);
      await p.goto(require("url").pathToFileURL(path.resolve(__dirname, "..", edition)).href);
      await p.evaluate(() => document.fonts.ready);
      const shot = async (name) => {
        if (process.argv[2]) {
          fs.mkdirSync(process.argv[2], { recursive: true });
          await p.screenshot({ path: path.join(process.argv[2], name + width + ".jpg"), quality: 93 });
        }
      };
      await shot("menu");
      await p.click("#listen");
      await p.waitForFunction(() => talking?.id === "film-02" && !!talking?.source);
      assert.equal(await p.getAttribute("#listen", "aria-pressed"), "true");
      await shot("tuned");
      await p.click("#listen");
      assert(await p.isHidden("#intercept"));
      await p.click("#dialRight");
      await p.waitForFunction(() => talking?.id === "relay-03" && !!talking.source);
      await p.click("#dialRight");
      await p.waitForFunction(() => talking?.id === "studio" && !!talking.source);
      await p.click("#dialLeft");
      assert.equal(await p.textContent("#station"), "98.0 FM");
      await p.click("#settings");
      assert(await p.isHidden("#intercept"));
      await shot("settings");
      await p.getByText("Hide road arrows", { exact: false }).click();
      assert(await p.evaluate(() => opt.unobtrusive));
      await p.click("#close");
      await p.click("#start");
      await shot("plan");
      await p.click("#flipPlan");
      assert(await p.isVisible(".fieldPage"));
      await shot("notes");
      await p.click("#flipPlan");
      assert(await p.isVisible("#plan"));
      await p.click("#close");
      const coverage = await p.evaluate(() => {
        const failures = [];
        for (let j = 0; j < 11; j++) {
          checkpoint = { stage: j, version: 2, field: {}, convoy: j === 9 };
          home();
          briefing("continue");
          $("flipPlan").click();
          if (
            !document.querySelector(".fieldPage strong").textContent ||
            $("panel").parentElement.scrollWidth > $("panel").parentElement.clientWidth + 1 ||
            document.querySelector(".fieldPage").scrollHeight > document.querySelector(".fieldPage").clientHeight + 1
          )
            failures.push(j);
          back();
        }
        const boxes = [...document.querySelectorAll("#home button:not([hidden])")].map((x) => [
          x.id,
          x.getBoundingClientRect(),
        ]);
        for (const [name, a] of boxes) {
          if (a.y < 0 || a.bottom > innerHeight + 1 || a.x < 0 || a.right > innerWidth + 1)
            failures.push(name);
          for (const [other, b] of boxes)
            if (
              name !== other &&
              Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y) > 4 &&
              Math.min(a.right, b.right) - Math.max(a.x, b.x) > 4
            )
              failures.push(name + " overlaps " + other);
        }
        return failures;
      });
      await shot("save");
      console.log(width, "layout", coverage, "errors", errors);
      if (coverage.length || errors.length) process.exitCode = 1;
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
