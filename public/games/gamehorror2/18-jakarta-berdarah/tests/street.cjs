const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

// Touch controls in a same-origin iframe, with an actual Web Audio interruption.
// Accept a deployed URL, a local portal index or the game source.
const input = process.argv[2] || path.resolve(__dirname, "../index.html");
const src = /^https?:/.test(input) ? new URL(input) : pathToFileURL(path.resolve(input));
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 393, height: 738 },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => { if(m.type()==="error")console.error(m.text().slice(0,500)); });
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const wrapper =
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<iframe style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="autoplay; fullscreen" src="' +
      src.href +
      '"></iframe>';
    if (src.protocol === "file:") {
      await p.context().setOffline(true);
      await p.goto(pathToFileURL(path.resolve(__dirname, "../README.md")).href);
      await p.setContent(wrapper);
    } else {
      await p.route(src.origin + "/", (route) =>
        route.fulfill({ contentType: "text/html", body: wrapper }),
      );
      await p.goto(src.origin + "/", { timeout: 60000 });
    }
    const f = p.frames()[1];
    console.log(f.url(), await f.innerText(".version"));
    await f.tap("#start");
    await f.tap("#briefStart");
    try {
      await f.waitForFunction(() => talking?.id === "film-01" && !!talking.source);
    } catch (err) {
      console.error(errors, await f.evaluate(() => ({
        state,modal,shot:typeof reel !== "undefined" && reel?.shot,
        active:talking?.id,audio:audioCtx?.state,hidden:document.hidden,
        screen:$("panel").innerText.slice(-160),
      })));
      throw err;
    }
    await f.evaluate(() => audioCtx.suspend());
    await f.waitForFunction(() => reel?.shot === 1, null, { timeout: 12000 });
    await f.waitForFunction(() => reel?.shot === 2);
    await f.waitForFunction(() => state === "play" && g.time > 0.12 && !$("hud").hidden);
    console.log("Advanced past Monas with audio suspended");
    await f.tap("#jump");
    await f.waitForFunction(() => audioCtx.state === "running");
    await f.evaluate(() => {
      home();
    });
    await f.tap("#start");
    await f.tap("#briefStart");
    await f.waitForFunction(() => !!talking?.source);
    await f.evaluate(() => {
      talking.source.onended = null;
    });
    await f.waitForFunction(() => reel?.shot === 1);
    await f.tap("#skip");
    await f.waitForFunction(() => state === "play" && g.time > 0.1 && $("film").hidden);
    console.log("Missing ended event and touch Skip passed");
    console.log(
      await f.evaluate(() => {
        const check = (ok, label) => {
          if (!ok) throw Error(label);
        };
        opt.sound = false;
        mix();
        for (let i = 0; i < 2400; i++) step(0.025);
        check(state === "play" && g.hp === 100 && enemies.length <= 1, "Unprovoked attack at spawn");
        const count = enemies.length;
        const e = enemy(g.x, g.z - 7, 1);
        const initial = e.z;
        for (let i = 0; i < 40; i++) step(0.025);
        const travel = e.z - initial;
        check(travel > 1 && travel < 2.5 && !e.burst, "Runner pace " + travel);
        e.z = g.z - 1.2;
        e.atk = 0;
        ai(0.025);
        check(e.windup >= 0.48, "No warning");
        g.z += 3;
        for (let i = 0; i < 26; i++) ai(0.025);
        check(g.hp === 100, "Hit after retreat");
        check(e.windup === 0, "Attack did not end");
        keys.add("KeyS");
        for (let i = 0; i < 225; i++) step(0.025);
        keys.delete("KeyS");
        check(g.z - e.z > 15, "Failed to retreat " + [g.z, e.z]);
        for (let i = 0; i < 20; i++) step(0.025);
        const stopped = e.z;
        for (let i = 0; i < 40; i++) ai(0.025);
        check(e.z === stopped && !e.trail, "Still chasing " + [stopped, e.z, e.trail, g.z]);
        return { safeSeconds: 60, count, runnerMeters: travel };
      }),
    );
    await f.evaluate(() => home());
    await f.tap("#modes");
    await f.tap('[data-trial="roam"]');
    await f.waitForFunction(() => modal === "arcade");
    assert.deepEqual(
      await f.evaluate(() => {
        resumeGame();
        g.streetZ -= 100;
        for (let n = 0; n < 2400; n++) step(0.025);
        return [g.runMode, g.hp, enemies.length, state];
      }),
      ["roam", 100, 0, "play"],
    );
    assert.deepEqual(errors, []);
    console.log("Free Roam available on a fresh profile, quiet for 60 simulated seconds");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
