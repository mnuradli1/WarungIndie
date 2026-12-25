// Static scenarios and input smoke tests only. No campaign driver or aiming.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const url = require("node:url").pathToFileURL(
  require("node:path").join(__dirname, "../portable/Jakarta-Berdarah.html"),
).href;
async function check(browser, width, height, isMobile) {
  const p = await browser.newPage({ viewport: { width, height }, isMobile, hasTouch: isMobile });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.context().setOffline(true);
  await p.goto(url);
  await p.click("#start");
  assert.match(await p.innerText(".storySheet"), /Bundaran HI/i);
  await p.click("#briefStart");
  await p.click("#skip");
  if (isMobile) await p.locator("#jump").tap();
  else await p.keyboard.press("c");
  const result = await p.evaluate(() => {
    state = "bench";
    const jump = g.air && g.stamina < 100;
    const valid =
      buildings.every((b) => flow[cell(b.x, b.z)] < 1e6 && !collides(b.closet.x, b.closet.z, 0.36)) &&
      roofLots.every(
        ({ ladder: l }) => !collides(l.x, l.z, 0.36) && !collides(l.x + 2.25, l.z, 0.36, deckHeight),
      ) &&
      [0, 7].every((i) =>
        [-5.45, 5.45].every((x) => !collides(points[i].x + x, points[i].z - 1.1, 0.44)),
      );
    const btn = ["jump", "dash", "fire", "melee", "heal", "swap", "reload", "ammo"].map((id) =>
      $(id).getBoundingClientRect(),
    );
    const separated = btn.every((b, i) =>
      btn
        .slice(i + 1)
        .every(
          (c) =>
            Math.min(c.right, b.right) - Math.max(c.left, b.left) <= 2 ||
            Math.min(c.bottom, b.bottom) - Math.max(c.top, b.top) <= 2,
        ),
    );
    resetWorld();
    g.air = false;
    g.y = g.vy = g.landing = 0;
    for (const a of loot) a.model.visible = delta(a.x, a.z) < 45 && !a.model.position.y;
    renderer.info.autoReset = false;
    for (let i = 0; i < 18; i++) enemy(((i % 6) - 2.5) * 1.5, 138, i % 3).phase = 2;
    renderer.info.reset();
    render();
    const { calls, triangles } = renderer.info.render;
    renderer.info.autoReset = true;
    const busyStreets =
      warungs.length === 52 &&
      motorbikes.length === 59 &&
      curbSets.every(({ position: v }) => collides(v.x, v.z, 0.2)) &&
      curbSets.some((o) => !o.visible) &&
      curbSets.some((o) => o.visible) &&
      printCells.length < printRows * 4 &&
      printCells.every((geo) => geo.attributes.uv.array.every((n) => n >= 0 && n <= 1)) &&
      printCells.length === 16 + Object.keys(signage).length + 16;
    const initialTime = g.time,
      initialStage = g.stage;
    g.time = 60;
    updateLED({ blackout: 2 });
    const blackout = streetClock.key.includes("02.18NO SIGNAL");
    g.stage = 9;
    updateLED({ blackout: 0 });
    const broadcast = blackout && streetClock.key.includes("EVAC  •  MONAS");
    g.stage = initialStage;
    g.time = initialTime;
    updateLED(g);
    const quiet = opt.calm;
    opt.calm = false;
    unsetStreetMotion();
    wake(0, 138, 0, 0.4);
    scatter(0, 142, 27);
    urbanWildlife(elapsed + 0.65, g);
    const reacts =
      flocks.some((b) => b.start !== null) &&
      flocks.some((b) => b.start === null) &&
      wingMesh.count > 0 &&
      footWakes.some((q) => q.time === elapsed);
    unsetStreetMotion();
    const resetMotion = flocks.every((b) => b.start === null) && footWakes.every((q) => q.time < 0);
    const pos = camera.position.clone();
    camera.position.set(-20, 1.6, 186);
    weather(elapsed, { x: -20, y: 0, z: 186, blackout: 0 });
    rainDetail(elapsed);

    const interior = !rainMesh.visible && !puddleRings.count && fanRotor.count > 0;
    const fanStart = fanAngle;
    spinFans(elapsed + 0.2, 1);
    const fanStopped = fanStart === fanAngle;
    opt.calm = quiet;
    camera.position.copy(pos);
    weather(elapsed, g);
    const streetWeather =
      rainMesh.visible &&
      puddleRings.count > 0 &&
      flagCloth.count > 0 &&
      [flagCloth, puddleRings, fanRotor, roadGlow, trafficLights, warmth, wingMesh].every(
        (m) => m.count <= m.instanceMatrix.count && m.instanceMatrix.array.every(Number.isFinite),
      );
    const debrisClear =
      remains.length === 17 &&
      remains.every((body) => {
        for (let offset = -0.7; offset < 1.1; offset += 0.12) {
          const v = body.localToWorld(new V(0, 0, offset));
          if (collides(v.x, v.z, 0.145, v.y)) return false;
        }
        return true;
      });
    const localBodies = remains.filter((o) => o.visible).length;
    const cityArtLoaded =
      sky.material.map.image.width >= 1024 &&
      cards.length === 21 &&
      cards.every((geo) => geo.attributes.uv.array.every((n) => n >= 0 && n <= 1)) &&
      localBodies > 0 &&
      localBodies < remains.length &&
      collides(-4.67, 135.39, 0.1) &&
      !collides(0, 135.39, 0.36);
    const originalCalm = opt.calm;
    opt.calm = true;
    weather(2.85, g);
    const calmSky = !forkLight.visible;
    opt.calm = originalCalm;
    const batchesFit = [fireSmoke, fireGlints].every(
      (batch) => batch.count <= batch.instanceMatrix.count,
    );
    resetWorld();
    g.stage = 7;
    g.x = points[7].x;
    g.z = points[7].z;
    g.y = 0;
    g.air = false;
    g.vy = 0;
    updateObjective();
    field();
    tripRelay(points[7]);
    fixRelay(0);
    let bad = g.relay.lock > 0;
    relayTick(1.5);
    fixRelay(1);
    let solved = g.restored && !g.relay && !relays.some((m) => m.visible);
    resetWorld();
    g.x = 15.2;
    g.z = 142;
    g.y = 0;
    enemy(15.2, 140.5);
    hideInside(roomAt(g.x, g.z));
    const spotted = !!g.hiding?.witness;
    if (g.hiding) hidingTick(1.55);
    let caught = !g.hiding && g.shock;
    g.shock = 0;
    resetWorld();
    g.hideLock = 0;
    g.noise = 0;
    hideInside(roomAt(g.x, g.z));
    if (g.hiding) hidingTick(8.3);
    let timeout = g.stamina === 0 && !g.hiding;
    return {
      buildings: buildings.length,
      roofs: roofLots.length,
      bridges: skyWalks.length,
      calls,
      triangles,
      checks: {
        busyStreets,
        broadcast,
        reacts,
        resetMotion,
        interior,
        fanStopped,
        streetWeather,
        debrisClear,
        cityArtLoaded,
        calmSky,
        batchesFit,
        manual: !opt.assist,
        jump,
        separated,
        valid,
        bad,
        solved,
        spotted,
        caught,
        timeout,
        clear: skyWalks.every(
          (b) => surface(b.x, b.z, deckHeight) === deckHeight && !collides(b.x, b.z, 0.36, deckHeight),
        ),
      },
    };
  });
  console.log(width, height, result);
  assert.deepEqual(errors, []);
  assert.deepEqual([result.buildings, result.roofs, result.bridges], [140, 30, 11]);
  for (const [key, val] of Object.entries(result.checks)) assert.ok(val, key);
  const fuel = await require("./fuel.cjs")(p);
  console.log(width, "fuel", fuel);
  assert.deepEqual(errors, []);
  for (const [key, val] of Object.entries(fuel.checks)) assert.ok(val, key);
  const shops = await require("./shops.cjs")(p);
  console.log(width, "shops", shops);
  assert.deepEqual(errors, []);
  for (const [key, val] of Object.entries(shops.checks)) assert.ok(val, key);
  const story = await require("./story.cjs")(p);
  console.log(width, "story", story);
  assert.deepEqual(errors, []);
  for (const [key, val] of Object.entries(story.checks)) assert.ok(val, key);
  const malam = await require("./malam.cjs")(p);
  console.log(width, "malam", malam.length);
  assert.deepEqual(errors, []);
  await p.close();
}
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    for (const [w, h] of [
      [1366, 768],
      [390, 844],
      [844, 390],
      [1024, 768],
      [768, 1024],
    ])
      await check(browser, w, h, w !== 1366);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
