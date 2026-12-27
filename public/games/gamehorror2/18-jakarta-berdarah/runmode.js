"use strict";
const trials = {
  horde: [
    "Horde",
    "Defend Safe Camp against growing waves. A Hunter joins every third wave. Restock between waves.",
  ],
  extraction: [
    "Extraction",
    "Collect samples from the convenience store, hospital and MRT station. Return to the pickup zone and hold it for 10 seconds. The helicopter leaves in 9 minutes.",
  ],
  nightmare: [
    "Nightmare",
    "One life for the entire story. Infection spreads faster. Ammo and supplies are scarce. Die and you start over.",
  ],
  roam: [
    "Free Roam",
    "Explore at your own pace with every weapon. No timed street waves. Buildings, rescues and loud noises can still attract trouble.",
  ],
};
function arcadeMode() {
  return !!g?.runMode && !["story", "nightmare"].includes(g.runMode);
}
// Jakarta changes shift at 00:00 WIB. A retry keeps the same manifest.
function nightRoute(now = Date.now()) {
  return Math.floor((now + 7 * 3600000) / 86400000) % 6;
}
function routeKeys(id) {
  if (id == null) return ["mini", "rs", "mrt"];
  const west = ["spbu", "gang", "masjid"][id % 3];
  const east = ["rs", "mal", "mrt"][(id + 1) % 3];
  return id < 3 ? [west, east, "sekolah"] : [east, west, "sekolah"];
}
function routeRecord(route, won) {
  const key = "shift." + route + "." + g.mode;
  const best = read(key);
  const time = Math.ceil(g.time * 10) / 10;
  if (!won || (best > 0 && best <= time)) return best;
  save(key, time);
  return time;
}
function claimShortcut() {
  const a = g.trial;
  if (g.runMode !== "extraction" || a.route == null || !a.pack || a.shortcut) return false;
  a.shortcut = true;
  return true;
}
function pickupTime() {
  return g.trial.shortcut ? 7 : 10;
}
function shiftDescription(route) {
  return routeKeys(route).map(key => districtSites.find(s => s.key === key).name).join(" → ");
}
function chooseTrial() {
  const today = nightRoute();
  dialog(
    "modes",
    "Choose a Challenge",
    "Your story checkpoint is safe",
    '<div class="dossier">' +
      Object.entries(trials)
        .map(([id, [title, desc]]) => {
          return (
            '<button data-trial="' + id + '"><span>' +
            (id === "horde"
              ? "BEST WAVE  " + (read("wave") || 0)
              : id === "extraction"
                ? "09:00  /  THREE SAMPLES"
                : id === "nightmare"
                  ? "PERMADEATH"
                  : "QUIET STREETS  /  ALL WEAPONS") +
            "</span>" +
            title +
            "<small>" +
            desc +
            "</small></button>"
          );
        })
        .join("") +
      '<button data-trial="shift"><span>09:00 / DAILY EXTRACTION · WIB</span>Night Shift<small>' +
      shiftDescription(today) + '. Reverse a Mimic to shorten pickup.</small></button></div>',
    [...(read("endings") ? [["After the flight · field notes", openTapes]] : []), ["Back", back]],
  );
  for (const b of $("panel").querySelectorAll("[data-trial]"))
    b.onclick = () => b.dataset.trial === "shift"
      ? startGame(null, false, "extraction", today)
      : startGame(null, b.dataset.trial === "nightmare", b.dataset.trial);
}
$("modes").onclick = chooseTrial;
function startArcade(route = null) {
  updateObjective();
  beacon.visible = objectiveProp.visible = false;
  const a = (g.trial = {
    wave: 0,
    left: 0,
    rest: 2,
    delay: 0,
    pack: 0,
    hold: 0,
    grace: 0,
    out: false,
    post: { x: g.x, z: g.z, name: g.runMode === "horde" ? "Safe Camp" : "Pickup Zone" },
    route,
    sites: routeKeys(route).map((key) => districtSites.find((d) => d.key === key)),
  });
  if (g.runMode === "roam") {
    g.field.coil = true;
    g.field.quests[0] = 1;
    g.field.survival.stash.scrap = 9;
  }
  if (g.runMode === "extraction") {
    g.startCall = "evac";
    beacon.visible = true;
    setExtractionRing(4);
    g.yaw = Math.atan2(g.x - a.sites[0].x, g.z - a.sites[0].z);
  }
  plotRoute();
  homeToGame();
  arcadeInfo();
}
function arcadeTarget() {
  const a = g.trial;
  if (!a) return points[0];
  if (g.runMode === "extraction") return a.sites[a.pack] || a.post;
  if (g.runMode === "roam") return sideGoal() || shelter;
  return a.post;
}
function arcadeInfo() {
  state = "paused";
  suspend();
  const shift = g.trial.route;
  const best = shift != null && routeRecord(shift, false);
  const [name, text] = shift == null ? trials[g.runMode] : [
    "Night Shift", shiftDescription(shift) + "</p><p>Collect three samples and return within nine minutes. " +
    (g.trial.shortcut ? "Signal copied. Hold pickup for 7 seconds." :
      "After the first sample, reverse a Mimic with Echo to cut pickup from 10 to 7 seconds.") +
    (best ? "</p><p>Route best · " + best + " s" : ""),
  ];
  dialog(
    "arcade",
    name,
    "Jakarta  /  " + clockTime(g.time),
    "<p>" + text + "</p><p>" + arcadeOrder() + "</p>",
    [
      ["Resume", resumeGame],
      ["Field Bag", openBag],
      ["Map", () => pauseGame(true)],
    ],
  );
}
function atPickup(a) {
  return !g.hiding && !g.climbing && g.y < 0.4 && delta(a.post.x, a.post.z) < 6;
}
function setExtractionRing(radius) {
  for (const child of beacon.children)
    if (child.geometry?.type === "RingGeometry") child.scale.setScalar(radius / 8);
}
function arcadeOrder() {
  const a = g.trial;
  if (g.runMode === "extraction") {
    if (g.hiding) return "Leave the locker";
    if (g.y >= 1.5) return "Get down to street level";
    if (a.pack === 3) {
      if (!atPickup(a)) return !a.hold ? "Return to the pickup zone" :
        a.grace > 0 ? "Return now · progress paused" : "Return now · losing progress";
      return "Hold the zone · " + Math.max(0, Math.ceil(pickupTime() - a.hold)) + " s";
    }
    return "Reach the center · sample " + (a.pack + 1) + "/3";
  }
  if (g.runMode === "horde")
    return delta(a.post.x, a.post.z) > 28
      ? "Return to camp · " + Math.ceil(9 - a.out) + " s"
      : a.rest > 0
        ? "Next wave · " + Math.ceil(a.rest) + " s"
        : "Enemies left · " + (a.left + enemies.filter((e) => !e.dead).length);
  return sideGoal() ? sideTask(sideGoal()) : "Pin a location on the map";
}
function arcadeHUD(dest, d) {
  const name =
    g.runMode === "horde"
      ? "Wave " + Math.max(1, g.trial.wave)
      : g.runMode === "roam"
        ? "Free Roam"
        : clockTime(Math.max(0, 540 - g.time));
  setText(
    "district",
    name + "  ·  " + (dest.name || dest.room || "Safe Camp") + "  " + Math.round(d) + " m",
  );
  setText("task", arcadeOrder());
  $("mission").classList.add("secondary");
}
function arcadeTick(dt) {
  const a = g.trial;
  if (g.runMode === "roam") return;
  if (g.runMode === "extraction") {
    if (g.time >= 540) return finishArcade(false);
    const o = arcadeTarget();
    beacon.position.set(o.x, a.pack < 3 ? 0.19 : 0.06, o.z);
    const here = a.pack === 3 ? atPickup(a) :
      !g.hiding && !g.climbing && g.y < 0.4 && delta(o.x, o.z) < 4;
    if (a.pack === 3) {
      if (here && !a.hold) callout("final", 9);
      if (here) {
        a.hold += dt;
        a.grace = 1.5;
      } else if (a.hold) {
        const lost = Math.max(0, dt - a.grace);
        a.grace = Math.max(0, a.grace - dt);
        a.hold = Math.max(0, a.hold - lost);
      }
      if (a.hold >= pickupTime()) finishArcade(true);
    } else if (here) {
      a.pack++;
      if (a.pack === 3) setExtractionRing(6);
      addSupply(2);
      plotRoute();
      g.spawn = 0;
      play("radiofx", 0.6);
      note("Sample " + a.pack + "/3 · Head to " + arcadeTarget().name, 3);
      for (let i = 0; i < a.pack; i++) {
        const mimic = a.route != null && !a.shortcut && i === 0;
        const before = enemies.length;
        spawn(true, mimic ? 0 : 1);
        if (mimic && enemies.length > before) terrorAlter(enemies.at(-1), "peniru");
      }
    }
    return;
  }
  a.out = delta(a.post.x, a.post.z) > 28 ? a.out + dt : 0;
  if (a.out >= 9) return finishArcade(false);
  if (a.rest > 0) {
    a.rest -= dt;
    if (a.rest > 0) return;
    a.wave++;
    a.left = 4 + 3 * a.wave;
    note("Wave " + a.wave, 2);
    a.delay = 0;
    a.hunter = a.wave % 3 === 0;
    callout(a.hunter ? "surge" : a.wave % 2 ? "wave" : "rear", 6);
  }
  if (a.left > 0 && (a.delay -= dt) <= 0 && enemies.length < (mobile ? 18 : 25)) {
    const count = enemies.length;
    spawn(false, a.left % 5 === 0 ? 2 : (a.left + a.wave) % 3 === 0 ? 1 : 0);
    if (enemies.length > count) {
      if (a.hunter) {
        a.hunter = false;
        terrorAlter(enemies.at(-1), "pemburu");
        note("Hunter incoming!", 1.8);
      } else if (a.left % 4 === 0)
        terrorAlter(
          enemies.at(-1),
          ["buta", "pengintai", "peniru", "pemanjat"][(a.wave + a.left / 4) % 4],
        );
      a.left--;
      a.delay = Math.max(0.22, 1.05 - a.wave * 0.085);
    }
  }
  if (!a.left) for (const e of enemies) if (!e.dead && delta(e.x, e.z) > 21) e.sense = 3;
  if (!a.left && !enemies.some((e) => !e.dead)) {
    save("wave", Math.max(read("wave") || 0, a.wave));
    a.rest = 9;
    resupply(0.5);
    addSupply(3);
    g.med = Math.min(5, g.med + 1);
    callout("clear", 5);
    note("Area clear · Supplies delivered", 2);
  }
}
function finishArcade(won) {
  state = "end";
  suspend();
  if (opt.barks) speak(won ? "arrive" : "lost");
  const m = g.runMode;
  const shift = g.trial?.route;
  const best = shift != null && routeRecord(shift, won);
  const detail =
    m === "horde"
      ? "Wave " + g.trial.wave + " · Best wave cleared " + (read("wave") || 0)
      : m === "extraction"
        ? g.trial.pack + "/3 samples · " + (won ? "Samples secure. Helicopter airborne." : "Extraction failed.")
        : m === "nightmare"
          ? "Signal lost in mission " + (g.stage + 1) + ". No lives left."
          : "Your run has ended.";
  dialog(
    "end",
    shift == null ? trials[m][0] : "Night Shift",
    won ? "Back at Base" : "Radio Silence",
    "<p>" + detail + "</p>" + (!won && g.hp <= 0 ? "<p>" + lastTransmission() + "</p>" : "") + (best ? "<p>Route best · " + best + " s</p>" : "") +
    "<p>" + clockTime(g.time) + " · " + g.kills + (g.kills === 1 ? " kill" : " kills") + "</p>",
    [
      ["Try Again", () => startGame(null, m === "nightmare", m, shift)],
      ["Main Menu", home],
    ],
    false,
  );
}
