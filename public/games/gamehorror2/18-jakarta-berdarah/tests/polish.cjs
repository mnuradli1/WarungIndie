// Offline input and rendering regressions. The test supplies a standard controller,
// discrete button presses and fixed combat states. There is no targeting driver.
const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const path = require("node:path"),
  fs = require("node:fs"),
  crypto = require("node:crypto");
const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
for (const [, file, v] of html.matchAll(/(?:href|src)="([^"?]+\.(?:js|css))(?:\?v=([a-f0-9]+))?"/g))
  assert.equal(
    v,
    crypto
      .createHash("sha256")
      .update(fs.readFileSync(path.join(root, file)))
      .digest("hex")
      .slice(0, 12),
    file,
  );
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    for (const mobile of [false, true]) {
      const p = await b.newPage({
        viewport: mobile ? { width: 812, height: 375 } : { width: 990, height: 560 },
        isMobile: mobile,
        hasTouch: mobile,
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text().slice(0, 240));
      });
      await p.context().setOffline(true);
      await p.goto(
        require("node:url").pathToFileURL(
          path.join(root, mobile ? "portable/Jakarta-Berdarah-Ringan.html" : "index.html"),
        ).href,
      );
      await p.click("#start");
      await p.click("#briefStart");
      await p.click("#skip");
      await p.waitForFunction(() => state === "play" && sounds.steps && audioCtx.state === "running");
      const tests = await p.evaluate(() => {
        const results = [];
        const ok = (name, test) => {
          if (!test) throw Error(name);
          results.push(name);
        };
        opt.assist = false;
        for (const e of enemies.splice(0)) retire(e);
        Object.assign(g, {
          coldOpen: false,
          x: 0,
          z: 142,
          y: 0,
          pitch: 0,
          yaw: 0,
          slot: 0,
          fire: 0,
          shock: 0,
          safe: 0,
          stamina: 100,
        });
        const pad = {
          connected: true,
          mapping: "standard",
          buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
          axes: [0, 0, 0, 0],
        };
        Object.defineProperty(navigator, "getGamepads", { value: () => (pad.connected ? [pad] : []) });
        const button = (i, held) => {
          pad.buttons[i].pressed = held;
          samplePad();
        };
        const tap = (i) => {
          button(i, true);
          button(i, false);
        };
        pad.axes = [0.05, -1, 0.66, 0.2];
        button(6, true);
        player(0.02);
        ok("move and aim", g.z < 142 && g.yaw < 0 && g.pitch < 0 && g.zoom > 0 && controller.x === 0);
        pad.axes = [0, 0, 0, 0];
        button(6, false);
        const start = g.ammo[0];
        button(7, true);
        player(0.016);
        button(7, false);
        ok("trigger", g.ammo[0] === start - 1);
        tap(2);
        g.reload = g.loadDuration * 0.43;
        combatCue();
        ok("quick load prompt", !$("timing").hidden && $("reload").classList.contains("ready"));
        tap(2);
        ok("quick load", g.reloadAttempt === 1);
        const ammo = g.ammo[0] + g.reserve[0];
        for (let i = 0; i < 11; i++) player(0.02);
        ok("transfer once", !g.reload && g.ammo[0] === start && g.ammo[0] + g.reserve[0] === ammo);
        g.ammo[0]--;
        reload();
        reload();
        g.reload = g.loadDuration * 0.44;
        reload();
        ok("no retry on miss", g.reloadAttempt === -1);
        swap(1);
        ok("cancel on swap", !g.reload && g.ammo[0] === start - 1);
        swap(0);
        Object.assign(g, { x: 0, z: 142, pitch: 0, yaw: 0, safe: 0, stamina: 100, air: false, dash: 0 });
        const e = enemy(0, 140.84);
        e.attackAngle = 0;
        e.windup = 0.22;
        ok("early dodge", !perfectEvade());
        e.windup = 0.09;
        tap(4);
        ok(
          "last instant dodge",
          !e.windup && e.stagger > 0 && g.counterEnd > elapsed && g.stamina === 76,
        );
        const runner = enemy(0.4, 136, 1);
        ok(
          "counter tied to attacker",
          counterHit(runner, 100) === 100 && counterHit(e, 100) === 185 && counterHit(e, 100) === 100,
        );
        ok("runner splits", Math.abs(flankAngle(runner, 0, 6)) > 0.4);
        g.room = true;
        ok("indoor path", flankAngle(runner, 0, 6) === 0);
        g.room = false;
        if (liveThreats.size) hushThreats();
        g.stepSoundAt = 0;
        e.phase = 0.73;
        e.stride = PI - 0.02 - e.phase;
        gait(e, 0.02, 0.05);
        ok(
          "stride cue",
          Array.from(liveThreats).some((v) => v.actor === e),
        );
        ok(
          "three reflection taps",
          reflections.length === 3 && reflections.every((t) => t.feedback.gain.value < 0.5),
        );
        render();
        ok(
          "default graphics",
          mobile ? !optics : !!optics && renderer.shadowMap.enabled && e.model.children[0].castShadow,
        );
        opt.quality = 2;
        resize();
        render();
        ok(
          "high",
          optics && optics.w === renderer.domElement.width && renderer.getRenderTarget() === null,
        );
        opt.quality = 0;
        resize();
        render();
        ok("low", !optics && !renderer.shadowMap.enabled && !e.model.children[0].castShadow);
        tap(9);
        ok("pause", state === "paused");
        tap(0);
        ok("resume", state === "play");
        button(7, true);
        pad.connected = false;
        samplePad();
        ok("unplug", state === "paused" && !controller.fire && !controller.aim);
        return results;
      });
      console.log(mobile ? "Lite" : "Desktop", tests.length);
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
