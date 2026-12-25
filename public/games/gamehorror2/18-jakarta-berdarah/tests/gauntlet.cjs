// Offline fixed-camera visual comparisons. No gameplay driver or aiming.
const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  path = require("node:path"),
  fs = require("node:fs");
const out = path.resolve(process.argv[2] || "tests/frames");
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    for (const [width, height, isMobile] of [
      [1100, 660, false],
      [812, 375, true],
    ]) {
      const p = await b.newPage({ viewport: { width, height }, isMobile, hasTouch: isMobile });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text().slice(0, 300));
      });
      await p.context().setOffline(true);
      await p.goto(require("node:url").pathToFileURL(path.resolve(__dirname, "../index.html")).href);
      await p.click("#start");
      await p.click("#briefStart");
      await p.click("#skip");
      await p.evaluate(() => {
        state = "bench";
        opt.calm = true;
        renderer.info.autoReset = false;
        for (const e of enemies.splice(0)) retire(e);
        g.message = g.shock = 0;
        g.radio = 0;
        g.blackout = 0;
        g.time = 2;
      });
      const stats = {};
      for (const [name, x, z, yaw, pitch] of [
        ["intro", 0, 142, 0, 0],
        ["van", 0, 138, 1.1, -0.08],
        ["cross", 0, 119, -1.43, 0.11],
        ["infected", 0, 133, 0, -0.05],
        ["station", 120, 10, 0, 0],
        ["clinic", 100, 67, 0, -0.08],
      ]) {
        stats[name] = await p.evaluate(
          ([name, x, z, yaw, pitch]) => {
            Object.assign(g, { x, z, yaw, pitch, coldOpen: name === "intro" });
            elapsed = 2.7;
            if (name === "station") {
              for (const e of enemies.splice(0)) retire(e);
              g.stage = 2;
              updateObjective();
            }
            if (name === "infected") {
              const e = enemy(0, 130.2);
              e.phase = 0.7;
              e.yaw = 0;
              e.walk = 0.6;
            }
            if (name === "clinic") {
              g.stage = 1;
              updateObjective();
            }
            plotRoute();
            renderer.info.reset();
            render();
            const { calls, triangles } = renderer.info.render;
            return { calls, triangles };
          },
          [name, x, z, yaw, pitch],
        );
        await p.screenshot({ path: path.join(out, name + width + ".jpg"), quality: 90 });
      }
      console.log(width, JSON.stringify(stats));
      fs.writeFileSync(path.join(out, width + ".json"), JSON.stringify(stats, null, 2));
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
