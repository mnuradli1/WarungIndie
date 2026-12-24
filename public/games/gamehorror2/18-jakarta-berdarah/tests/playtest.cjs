// Offline regression test. Install playwright-core outside the game folder. Requires Chrome.
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const assert = require("node:assert/strict");
const url = pathToFileURL(resolve(__dirname, "../portable/Jakarta-Berdarah.html")).href;
const profiles = [
  [1366, 768],
  [390, 844],
  [844, 390],
  [1024, 768],
  [768, 1024],
];
async function campaign(p, convoy) {
  return p.evaluate((convoy) => {
    // Advance simulation time directly. Movement, collisions, damage and objectives use the actual game.
    for (let i = 0; i < 11 && reel; i++) filmFrame(1);
    if (state !== "play") throw Error("intro " + state);
    const stages = [],
      seen = new Set();
    let scares = 0;
    play = () => {};
    for (let f = 0; f < 24000 && state === "play"; f++) {
      if (stages.at(-1) !== g.stage) stages.push(g.stage);
      const before = g.shock;

      let [x, z] = pathCells.at(-2) || [points[g.stage].x, points[g.stage].z];
      let dist = delta(x, z),
        angle = Math.atan2(x - g.x, z - g.z);
      let target = enemies
        .filter((e) => !e.dead)
        .sort((a, b) => delta(a.x, a.z) - delta(b.x, b.z))
        .find((e) => {
          let d = delta(e.x, e.z);
          return d < 28 && wallDist(g.x, g.z, (e.x - g.x) / d, (e.z - g.z) / d, d) >= d - 0.1;
        });
      if (target) {
        let w = target.type >= 3 ? 4 : delta(target.x, target.z) < 4 && g.ammo[1] > 0 ? 1 : 0;
        if (g.slot !== w && !g.fire && !g.reload && g.ammo[w] > 0) swap(w);
        g.yaw = Math.atan2(g.x - target.x, g.z - target.z);
        g.pitch = Math.atan2(1.702 * target.model.scale.x - 1.56, delta(target.x, target.z));
      }
      shooting = !!target;
      joy.x = dist < 0.56 ? 0 : Math.sin(angle - g.yaw);
      joy.y = dist < 0.56 ? 0 : Math.cos(angle - g.yaw);
      if (g.hp < 49 && g.med) heal();
      if (g.boss?.warning > 0.04 && g.boss?.warning < 0.2) dash();
      keys.add("ShiftLeft");
      step(0.024);
      if (modal === "studio") decide(convoy);
      if (g.shock && !before) scares++;
      const beat = g.shock
        ? "scare" + g.stage
        : g.boss
          ? "boss" + g.stage
          : g.zone
            ? "zone" + g.stage
            : null;
      if (beat && !seen.has(beat) && state === "play") {
        render();
        seen.add(beat);
        if (g.shock && !apparition.anchor.toArray().every(Number.isFinite))
          throw Error("invalid camera");
      }
    }
    for (let i = 0; i < 11 && reel; i++) filmFrame(1);
    return {
      stages,
      kills: g.kills,
      seconds: Math.round(g.time),
      scares,
      convoy: g.convoy,
      ending: $("panel").querySelector("h2")?.textContent,
    };
  }, convoy);
}
async function bench(p) {
  return p.evaluate(async () => {
    await startGame();
    state = "bench";
    resetWorld();
    g.radio = g.message = g.yaw = 0;
    for (const a of loot) a.model.visible = delta(a.x, a.z) < 45;
    renderer.info.autoReset = false;
    function stats() {
      renderer.info.reset();
      render();
      const { calls, triangles } = renderer.info.render;
      return { calls, triangles };
    }
    const empty = stats();
    for (let i = 0; i < 18; i++) {
      let e = enemy(((i % 6) - 2.5) * 1.5, 134 - 10 * Math.floor(i / 6), i % 3);
      e.phase = 2;
    }
    const horde = stats();
    for (let e of enemies) e.z = 138;
    const close = stats();
    renderer.info.autoReset = true;
    return { empty, horde, close };
  });
}
async function main() {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    for (let [width, height] of profiles) {
      const isMobile = width !== 1366;
      const p = await browser.newPage({ viewport: { width, height }, isMobile, hasTouch: isMobile });
      const errors = [];
      p.on("pageerror", (err) => errors.push(err.message));
      await p.context().setOffline(true);
      await p.addInitScript(() => {
        let seed = 444;
        Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      });
      await p.goto(url);
      await p.click("#start");
      await p.waitForSelector("#film", { state: "visible" });
      const convoy = !process.argv.includes("--solo");
      const result = await campaign(p, convoy);
      console.log(width, height, result);
      assert.deepEqual(
        result.stages,
        Array.from({ length: 11 }, (_, i) => i),
      );
      assert.equal(result.convoy, convoy);
      assert.equal(result.ending, "Lolos dari Jakarta");
      assert.ok(result.scares > 0);
      console.log(width, await bench(p));
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
