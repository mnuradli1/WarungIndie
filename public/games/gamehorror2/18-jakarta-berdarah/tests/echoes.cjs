// Interaction fixtures for both physical receivers and survivor support.
const { chromium } = require("playwright-core"),
  path = require("node:path"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  const out = process.argv[2];
  if (out) fs.mkdirSync(out, { recursive: true });
  try {
    for (const [width, height, mobile] of [
      [1100, 660, false],
      [390, 844, true],
      [812, 375, true],
    ]) {
      const p = await browser.newPage({
        viewport: { width, height },
        isMobile: mobile,
        hasTouch: mobile,
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.context().setOffline(true);
      await p.goto(
        require("node:url").pathToFileURL(
          path.resolve(
            __dirname,
            mobile ? "../portable/Jakarta-Berdarah-Ringan.html" : "../portable/Jakarta-Berdarah.html",
          ),
        ).href,
      );
      await p.click("#start");
      await p.click("#briefStart");
      await p.click("#skip");
      const snap = async (name) => {
        if (out) await p.screenshot({ path: path.join(out, name + width + ".jpg"), quality: 92 });
      };
      const action = async () => (mobile ? p.locator("#inspect").tap() : p.keyboard.press("g"));
      const button = (label) =>
        p.getByRole("button", { name: label, exact: true }).click({ timeout: 5000 });
      await p.evaluate(() => {
        if (!g.coldOpen || enemies.length) throw Error("cold open");
        stopDialogue();
        g.radio = 0;
        g.z = 80;
        g.coldOpen = false;
        g.whispered = g.ambush = true;
        g.zone = true;
        g.progress = 5.6;
        g.spawn = 100;
        director.quiet = 100;
        g.safe = 40;
        objective(0.01);
        g.x = g.relay.x;
        g.z = g.relay.z;
        render();
      });
      await action();
      await p.waitForSelector("#incoming", { timeout: 4000 });
      await snap("lesson");
      for (let i = 0; i < 3; i++) await button("Knock on the pipe");
      await p.evaluate((mobile) => {
        if (!g.field.answer || !g.restored || state !== "play") throw Error("knock lesson");
        stopDialogue();
        g.broadcasts = [];
        delete g.savedRadio;
        g.radio = 0;
        g.stage = 2;
        g.field.channel = 1;
        g.x = 114.6;
        g.z = 1.52;
        g.yaw = 0;
        updateObjective();
        g.whispered = g.ambush = true;
        if (mobile) opt.sound = false;
        mix();
        render();
      }, mobile);
      await action();
      await button("Go to receiver B");
      await p.evaluate(() => {
        g.x = 125.4;
        render();
      });
      await action();
      await p.waitForTimeout(920);
      assert.equal(await p.locator(".pulses i.live").count(), 2);
      await snap("compare");
      await button("Monitor A");
      await p.waitForTimeout(1470);
      assert.equal(await p.locator(".pulses i.live").count(), 3);
      await button("Trust A");
      await p.evaluate(() => {
        if (!g.field.deceived || g.stage !== 2 || !enemies.some((e) => e.terror === "peniru"))
          throw Error("incorrect channel");
        if (receiverHere() !== -1 || !g.interference) throw Error("Interference");
        g.z = 15;
        frequencyTick();
        if (g.interference) throw Error("retreat");
        g.safe = 30;
        g.x = 125.4;
        g.z = 1.5;
        render();
      });
      await action();
      await snap("retry");
      await button("Trust B");
      await p.evaluate(async () => {
        if (!g.field.traced || g.stage !== 3 || modal !== "briefing") throw Error("retry");
        if (!checkpoint.field.traced || !checkpoint.field.deceived) throw Error("checkpoint");
        resumeGame();
        stopDialogue();
        opt.sound = true;
        mix();
        g.radio = 0;
        g.broadcasts = [];
        const e = terrorSpawn("peniru", g.x - 4, g.z);
        g.field.saved.fill(true);
        borrowedCall(e, 4);
        const id = talking.id;
        await clipFor(id);
        if (!talking?.pan || !talking.source || talking.actor !== e) throw Error("spatial voice");
        const sign = talking.pan.pan.value;
        g.yaw += Math.PI;
        radioTick();
        if (sign * terrorPan(e) >= 0 || !Number.isFinite(borrowedJaw(e, 1))) throw Error("moving voice");
        strike(e, 12, false);
        if (e.call || talking?.actor === e) throw Error("interrupt");
        g.stage = 1;
        updateObjective();
        g.x = 84;
        g.z = 60;
        g.yaw = 0;
        campAssist();
        if (!g.field.shutterHelp || !gates.some((a) => a.open && a.b.x === 100 && a.b.z === 60))
          throw Error("Iwan gate");
        g.x = 120;
        g.z = 0;
        g.hp = 30;
        g.knocks = 0;
        g.yaw = 0;
        g.decoy = 0;
        enemy(121, 0);
        enemy(119, 0);
        frequencyTick();
        if (!g.decoy || !(g.field.rescueUsed & 2)) throw Error("Iwan lure");
        g.stage = 5;
        updateObjective();
        g.x = 20;
        g.z = -220;
        g.ambush = g.whispered = true;
        g.zone = true;
        g.archiveJam = 1;
        objective(0.2);
        if (g.progress !== 0) throw Error("archive feedback");
        g.archiveJam = 0;
        objective(0.2);
        if (g.progress <= 0) throw Error("archive transfer");
        g.hp = 0;
        keepAlive();
        if (g.hp !== 35 || !(g.field.rescueUsed & 4)) throw Error("trauma");
        g.hp = 0;
        keepAlive();
        if (g.hp) throw Error("reused trauma");
        g.hp = 100;
        g.stage = 2;
        g.field.channel = 0;
        g.field.heard = 3;
        g.field.deceived = false;
        g.field.traced = false;
        g.x = 114.6;
        g.z = 1.5;
        updateObjective();
        showNeighbors(elapsed);
        if (!neighbors[0].rig.root.visible || Math.abs(neighbors[0].rig.root.position.x - 114.6) > 0.01)
          throw Error("Dini at the station");
        listenAt(0);
        tune(0);
        if (!g.field.traced || g.field.deceived || g.stage !== 3) throw Error("clean signal");
        resumeGame();
        g.stage = 7;
        g.x = -80;
        g.z = -80;
        updateObjective();
        objective(0.01);
        if (!g.relay) throw Error("split");
        fixRelay(1);
        objective(0.01);
        if (g.stage !== 8) throw Error("mast");
      });
      assert.deepEqual(errors, []);
      console.log("OK", width);
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
