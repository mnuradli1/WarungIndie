// Isolate game rules from WebGL and exercise the production functions.
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
function rules(file, names, context) {
  const src = fs
    .readFileSync(require("node:path").join(__dirname, "..", file + ".js"), "utf8")
    .replaceAll("\r\n", "\n");
  for (const name of names.split(" ")) {
    const start = src.indexOf("function " + name + "(");
    assert(start >= 0, "missing " + name);
    vm.runInNewContext(src.slice(start, src.indexOf("\n}", start) + 2), context);
  }
  return context;
}
const noop = () => {};
function check(title, fn) {
  try {
    fn();
    console.log("PASS", title);
  } catch (e) {
    console.error("FAIL", title, e.message.slice(0, 180));
    process.exitCode = 1;
  }
}
check("01 landing buffer", () => {
  const g = { stamina: 100, landing: 0, air: true, y: 0.02, vy: -1 };
  const c = rules("escape", "jump altitude", {
    state: "play",
    g,
    ladderHere: () => null,
    surface: () => 0,
    deckHeight: 5,
    play: noop,
    note: noop,
    clamp: (x, l, h) => Math.max(l, Math.min(x, h)),
  });
  c.jump();
  c.jump();
  c.altitude(0.025);
  assert.equal(g.vy, 7.25);
  assert.equal(g.stamina, 89);
  g.y = 0.02;
  g.vy = -13;
  c.jump();
  c.altitude(0.025);
  assert.equal(g.vy, 0);
  assert.equal(g.stamina, 65);
  g.y = 0.5;
  g.vy = -1;
  g.air = true;
  c.jump();
  for (let i = 0; i < 10; i++) c.altitude(0.03);
  assert.equal(g.vy, 0);
});
check("02 local archive interference", () => {
  const g = { stage: 5, zone: true, y: 0, x: 12, z: 0, progress: 3, archiveJam: 0 };
  const c = rules("story", "storyOrder jamsArchive", {
    g,
    points: { 5: { room: "Archive", x: 0, z: 0, hold: 10 } },
    delta: () => g.x,
  });
  assert(!c.jamsArchive(0, false));
  g.x = 1;
  assert(c.jamsArchive(0, false));
  assert(!c.jamsArchive(0, true));
  assert(!c.jamsArchive(9, false));
  assert.match(c.storyOrder(), /7 s/);
  g.archiveJam = 1.62;
  assert.match(c.storyOrder(), /1.7 s/);
  g.y = 4;
  assert(!c.jamsArchive(0, false));
});
check("03 reload timing feedback", () => {
  const g = { loadDuration: 1 },
    meter = {
      style: { setProperty: noop },
      classList: { toggle: noop, remove: noop },
      firstElementChild: {},
    };
  const c = rules("feedback", "reloadBeat combatCue", {
    g,
    quickStart: 0.46,
    quickEnd: 0.7,
    play: noop,
    pulsePad: noop,
    $: () => meter,
    elapsed: 1,
  });
  for (const [time, label] of [
    [0.2, "EARLY"],
    [0.52, "QUICK LOAD"],
    [0.85, "LATE"],
  ]) {
    g.time = 1;
    g.reloadAttempt = 0;
    g.reload = 1 - time;
    c.reloadBeat();
    g.reload = 0.4;
    c.reloadBeat();
    c.combatCue();
    assert.equal(meter.firstElementChild.textContent, label);
    assert.equal(g.reloadAttempt, time === 0.52 ? 1 : -1);
    g.reload = 0;
    g.time = 1.1;
    c.combatCue();
    assert(!meter.hidden);
    g.time = 2;
    c.combatCue();
    assert(meter.hidden);
  }
});
check("04 boss wave spacing and local caps", () => {
  const g = { runMode: "story", mode: 0 },
    e = { type: 3, hp: 48, max: 100, speed: 1, special: 5, warning: 0 };
  const enemies = [e],
    calls = [];
  const c = rules("campaign", "bossPower bossReinforcements", {
    g,
    enemies,
    delta: () => 3,
    spawn: (n, t) => {
      calls.push(t);
      enemies.push({});
    },
    play: noop,
    note: noop,
  });
  c.bossPower(e, 7, 0, false, 0.01);
  assert.equal(calls.length, 0);
  for (let i = 0; i < 60; i++) c.bossPower(e, 7, 0, false, 0.05);
  assert.deepEqual(calls, [0, 0]);
  assert.equal(e.backup, 0);
  enemies.push({ dead: true });
  c.bossReinforcements(e, 0, 4, true);
  for (let i = 0; i < 60; i++) c.bossReinforcements(e, 0.05);
  assert.equal(calls.length, 2);
  g.mode = 2;
  enemies.length = 1;
  c.bossReinforcements(e, 0, 4, true);
  for (let i = 0; i < 80; i++) c.bossReinforcements(e, 0.05);
  assert.deepEqual(calls.slice(2), [2, 1, 1, 1]);
});
check("05 stable printer route, duplicate trade and completion", () => {
  const k = { slips: 1 },
    g = { x: 0, field: { track: "bus" } };
  const buildings = [0, 1, 2, 1].map((shop, id) => ({
    shop,
    id,
    props: {},
    x: id * 20,
    z: 10,
    room: "shop",
  }));
  const c = rules("pintu", "busTarget", { kit: () => k, g, buildings, delta: (x) => Math.abs(x - g.x) });
  const first = c.busTarget();
  assert.equal(first.trade, 1);
  g.x = 40;
  assert.equal(c.busTarget(), first);
  k.slips = 3;
  assert.equal(c.busTarget().trade, 2);
  k.slips = 255;
  assert.equal(c.busTarget(), null);
});
check("06 earned lure and Echo durations", () => {
  const k = {},
    g = { time: 0, field: { quests: [0, 0, 0], reversals: 0 }, x: 0, z: 0, yaw: 0 };
  const c = rules("pintu", "slipCount", {
    kit: () => k,
    g,
    state: "play",
    claimShortcut: () => false,
    echoBusy: () => false,
    echoTarget: () => ({ call: 2 }),
    delta: () => 3,
    play: noop,
    note: noop,
    wallDist: () => 11,
    collides: () => false,
    roomAt: () => null,
    recorder: { position: { set: noop } },
  });
  rules("combat", "decoy", c);
  rules("echoes", "reverseCall", c);
  for (const [mask, duration, wait] of [
    [0, 5, 22],
    [128, 5, 22],
    [129, 7, 22],
    [173, 7, 18],
    [255, 7, 18],
  ]) {
    k.slips = mask;
    g.decoyCD = 0;
    g.echoSource = null;
    g.echoReady = 0;
    c.decoy();
    c.reverseCall();
    assert.equal(g.decoy, duration);
    assert.equal(g.echoReady, wait);
  }
});
check("07 ticket punches & bell waveform", () => {
  const c = rules("feedback", "foleyBuffer", {
    foleyCache: new Map(),
    audioCtx: {
      createBuffer: (_, size) => {
        const a = new Float32Array(size);
        return { getChannelData: () => a };
      },
    },
  });
  const wave = c.foleyBuffer("stopBell").getChannelData(0);
  assert(wave.length > 12000 && wave.every((x) => Number.isFinite(x) && Math.abs(x) <= 1));
  for (const i of [100, 5600]) assert(wave.slice(i, i + 1600).some((x) => Math.abs(x) > 0.11));
  const ticket = rules("pintu", "ticketStrip", { kit: () => ({ slips: 129 }) });
  const html = ticket.ticketStrip();
  assert.equal((html.match(/punched/g) || []).length, 2);
  assert.equal((html.match(/<i/g) || []).length, 8);
});
check("08 driver's reply is one-time and changes tactics", () => {
  const k = { slips: 127 },
    g = { runMode: "story" };
  let saves = 0;
  const c = rules("pintu", "answerDriver driverReply driverDesk ticketStrip", {
    kit: () => k,
    g,
    saveProgress: () => saves++,
    dialog: noop,
    resumeGame: noop,
  });
  c.answerDriver("bell");
  assert.equal(saves, 0);
  k.slips = 255;
  c.answerDriver("quiet");
  c.answerDriver("bell");
  assert.equal(saves, 1);
  assert.equal(k.reply, "quiet");
  assert.match(c.driverReply(), /25%/);
  k.reply = null;
  c.answerDriver("bell");
  assert.match(c.driverReply(), /6.5/);
  assert.equal(g.busPunch, "bell");
});
check("09 extraction boundary and recovery", () => {
  const a = { pack: 3, post: { x: 0, z: 0 }, hold: 0, sites: [] };
  const g = { runMode: "extraction", trial: a, x: 7, y: 0, time: 130 };
  let won = false;
  const c = rules("runmode", "arcadeTarget arcadeOrder arcadeTick atPickup pickupTime", {
    g,
    delta: () => g.x,
    beacon: { position: { set: noop } },
    callout: noop,
    finishArcade: (v) => (won = v),
  });
  assert.match(c.arcadeOrder(), /Return/);
  g.x = 3;
  c.arcadeTick(7);
  assert.equal(a.hold, 7);
  g.x = 6;
  c.arcadeTick(1);
  assert.equal(a.hold, 7);
  c.arcadeTick(1);
  assert(a.hold < 7 && a.hold >= 6);
  g.x = 1;
  g.y = 4;
  assert.match(c.arcadeOrder(), /street/);
  g.y = 0;
  c.arcadeTick(4.1);
  assert.equal(won, true);
});
check("10 Jakarta rollover, route records and one Echo shortcut", () => {
  const records = {},
    g = { runMode: "extraction", time: 111.24, trial: { pack: 0 }, mode: 1 };
  const c = rules("runmode", "nightRoute routeKeys routeRecord claimShortcut pickupTime", {
    g,
    read: (key) => records[key],
    save: (key, v) => (records[key] = v),
  });
  const midnight = Date.UTC(2026, 11, 26, 17);
  assert.notEqual(c.nightRoute(midnight - 1), c.nightRoute(midnight));
  const routes = new Set();
  for (let i = 0; i < 6; i++) {
    const keys = c.routeKeys(c.nightRoute(midnight + i * 86400000));
    assert.equal(new Set(keys).size, 3);
    routes.add(keys.join());
  }
  assert.equal(routes.size, 6);
  assert.equal(c.routeKeys(null).join(), "mini,rs,mrt");
  g.trial.pack = 1;
  assert(!c.claimShortcut());
  g.trial.route = 0;
  assert(c.claimShortcut());
  assert(!c.claimShortcut());
  assert.equal(c.pickupTime(), 7);
  assert.equal(c.routeRecord(0, true), 111.3);
  g.time = 220;
  assert.equal(c.routeRecord(0, true), 111.3);
  assert(!c.routeRecord(1, false));
  g.mode = 0;
  assert(!c.routeRecord(0, false));
});
