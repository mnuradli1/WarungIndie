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
    "Explore Jakarta, escort civilians and try every weapon. Mark a spot on the map and take your time.",
  ],
};
function arcadeMode() {
  return !!g?.runMode && !["story", "nightmare"].includes(g.runMode);
}
function chooseTrial() {
  dialog(
    "modes",
    "Choose a Challenge",
    "Your story checkpoint is safe",
    '<div class="dossier">' +
      Object.entries(trials)
        .map(([id, [title, desc]]) => {
          const locked = id === "roam" && !read("cleared");
          return (
            '<button data-trial="' +
            id +
            '" ' +
            (locked ? "disabled" : "") +
            "><span>" +
            (locked
              ? "FINISH THE STORY TO UNLOCK"
              : id === "horde"
                ? "BEST WAVE  " + (read("wave") || 0)
                : id === "extraction"
                  ? "09:00  /  THREE SAMPLES"
                  : id === "nightmare"
                    ? "PERMADEATH"
                    : "ALL WEAPONS") +
            "</span>" +
            title +
            "<small>" +
            desc +
            "</small></button>"
          );
        })
        .join("") +
      "</div>",
    [["Back", back]],
  );
  for (const b of $("panel").querySelectorAll("[data-trial]"))
    b.onclick = () => startGame(null, b.dataset.trial === "nightmare", b.dataset.trial);
}
$("modes").onclick = chooseTrial;
function startArcade() {
  updateObjective();
  beacon.visible = objectiveProp.visible = false;
  const a = (g.trial = {
    wave: 0,
    left: 0,
    rest: 2,
    delay: 0,
    pack: 0,
    hold: 0,
    out: false,
    post: { x: g.x, z: g.z, name: g.runMode === "horde" ? "Safe Camp" : "Pickup Zone" },
    sites: ["mini", "rs", "mrt"].map((key) => districtSites.find((d) => d.key === key)),
  });
  if (g.runMode === "roam") {
    g.field.coil = true;
    g.field.quests[0] = 1;
    g.field.survival.stash.scrap = 9;
  }
  if (g.runMode === "extraction") {
    g.startCall = "evac";
    beacon.visible = true;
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
  const [name, text] = trials[g.runMode];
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
function arcadeOrder() {
  const a = g.trial;
  if (g.runMode === "extraction")
    return a.pack === 3
      ? "Hold the zone · " + Math.ceil(10 - a.hold) + " s"
      : "Reach the center · sample " + (a.pack + 1) + "/3";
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
    const here = !g.hiding && g.y < 0.4 && delta(o.x, o.z) < (a.pack < 3 ? 4 : 6);
    if (a.pack === 3) {
      if (here && !a.hold) callout("final", 9);
      a.hold = here ? a.hold + dt : 0;
      if (a.hold >= 10) finishArcade(true);
    } else if (here) {
      a.pack++;
      addSupply(2);
      plotRoute();
      g.spawn = 0;
      play("radiofx", 0.6);
      note("Sample " + a.pack + "/3 · Head to " + arcadeTarget().name, 3);
      for (let i = 0; i < a.pack; i++) spawn(true, 1);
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
    trials[m][0],
    won ? "Back at Base" : "Radio Silence",
    "<p>" + detail + "</p><p>" + clockTime(g.time) + " · " + g.kills + (g.kills === 1 ? " kill" : " kills") + "</p>",
    [
      ["Try Again", () => startGame(null, m === "nightmare", m)],
      ["Main Menu", home],
    ],
    false,
  );
}
