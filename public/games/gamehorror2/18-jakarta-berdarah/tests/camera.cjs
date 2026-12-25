const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    for (const [width, height, filename] of [
      [393, 738, "index.html"],
      [844, 390, "portable/Jakarta-Berdarah-Ringan.html"],
      [768, 1024, "portable/Jakarta-Berdarah.html"],
    ]) {
      const p = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.context().setOffline(true);
      await p.goto(pathToFileURL(path.resolve(__dirname, "..", filename)).href);
      await p.tap("#start");
      await p.tap("#briefStart");
      await p.tap("#skip");
      await p.waitForFunction(() => state === "play" && g.time > 0);
      const yaw = await p.evaluate(() => g.yaw);
      await p.touchscreen.tap(width * 0.64, height * 0.42);
      await p.touchscreen.tap(width * 0.8, height * 0.54);
      assert.equal(await p.evaluate(() => g.yaw), yaw, "Two separate taps must not turn the camera");
      const checks = await p.evaluate(() => {
        const results = [];
        function check(test, label) {
          if (!test) throw Error(label);
          results.push(label);
        }
        const canvas = renderer.domElement;
        const pt = (event, id, x, y, target = canvas) =>
          target.dispatchEvent(
            new PointerEvent("pointer" + event, {
              pointerId: id,
              pointerType: "touch",
              clientX: x,
              clientY: y,
              bubbles: true,
              cancelable: true,
            }),
          );
        const stick = $("stick").getBoundingClientRect(),
          fire = $("fire").getBoundingClientRect();
        const x = fire.x + fire.width / 2,
          y = fire.y + fire.height / 2;
        const original = g.yaw,
          ammo = g.ammo[g.slot];
        const right = Math.round(innerWidth * 0.7);
        pt("down", 1, stick.x + stick.width / 2, stick.y + 8);
        pt("down", 2, x, y, $("fire"));
        check(shooting && joy.y < 0 && g.ammo[g.slot] < ammo, "walking and firing");
        for (const type of ["up", "cancel"]) {
          pt("down", 3, right, 130);
          pt(type, 3, right, 130);
          pt("down", 4, right + 45, 191);
          check(g.yaw === original, "no turn on " + type);
          pt("up", 4, right + 45, 191);
        }
        pt("down", 5, right, 140);
        pt("move", 2, x - 40, y);
        check(g.yaw === original, "no competing fire drag");
        pt("move", 5, right + 30, 140);
        const rate = opt.sens * 0.000021 * 2.1 * (1 - g.zoom * 0.47);
        check(Math.abs(g.yaw - original + rate * 30) < 1e-6, "right swipe");
        pt("up", 5, right + 30, 140);
        pt("move", 2, x - 45, y);
        check(Math.abs(g.yaw - original + rate * 25) < 1e-6, "fire drag resumes without a jump");
        pt("down", 6, x, y, $("fire"));
        pt("up", 6, x, y, $("fire"));
        check(shooting, "extra finger cannot cancel held fire");
        pt("cancel", 2, x - 45, y);
        pt("up", 1, stick.x, stick.y);
        check(!shooting && !joy.x && !joy.y && !pointers.size, "clean release");
        return results;
      });
      const before = await p.evaluate(() => g.yaw);
      await p.keyboard.press("x");
      assert(Math.abs((await p.evaluate(() => g.yaw)) - before - Math.PI) < 1e-7, "Keyboard quick turn");
      assert.deepEqual(errors, []);
      console.log(width, height, checks.length, "pointer checks, real taps and X passed");
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
