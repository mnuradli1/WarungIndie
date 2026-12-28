"use strict";
const field17 = {
  stance: 0,
  lean: 0,
  noise: 0,
  cam: -1,
  heat: false,
  throw: null,
  trap: null,
  alarm: 0,
  quiet: 0,
  duck: 0,
  tip: 0,
};
const liveCams = [
  [-5, 56, "Reptiles"],
  [0, 15, "Quarantine"],
  [-5, -65, "Clinic"],
  [80, -187, "Greenhouse"],
  [132, -120, "Waterpark"],
];
const tripRig = groupIn(scene),
  decoyRig = groupIn(scene);
for (let i = 0; i < 3; i++)
  box(
    0x725439,
    0,
    0.32 + i * 0.33,
    0,
    3.2,
    0.19,
    0.1,
    0,
    0,
    (i - 1) * 0.19,
    tripRig,
  );
for (let i of [-1, 1])
  box(0x292725, 1.13 * i, 0.55, 0.03, 0.107, 1.15, 0.09, 0, 0, 0, tripRig);
box("#fec072", 0, 0.81, -0.1, 0.18, 0.1, 0.1, 0, 0, 0, tripRig);
mass(decoyRig, vitreous, 0, 0, 0, 0.074, 0.16, 0.074);
mass(decoyRig, brass, 0, 0.15, 0, 0.04, 0.091, 0.04);
tripRig.visible = decoyRig.visible = false;
const fieldMeters = document.createElement("div");
fieldMeters.id = "fieldMeters";
$("hud").append(fieldMeters);
const heatDots = Array.from({ length: 4 }, () => {
  let el = document.createElement("i");
  el.className = "hotSpot";
  el.hidden = true;
  $("hud").append(el);
  return el;
});
function resetField() {
  Object.assign(field17, {
    stance: 0,
    lean: 0,
    noise: 0,
    cam: -1,
    heat: false,
    throw: null,
    trap: null,
    alarm: time + 55,
    quiet: 0,
    duck: 0,
    tip: 0,
  });
  run.field ??= { mind: 100, glass: 4, boards: 3, grid: -1 };
  tripRig.visible = decoyRig.visible = false;
  endMonitor();
}
function endMonitor() {
  field17.cam = -1;
  field17.heat = false;
  document.body.classList.remove("heat", "monitor");
  heatDots.forEach((d) => (d.hidden = true));
  $("link17").hidden = true;
}
function survivalNoise() {
  return field17.noise;
}
function survivalLure() {
  const a = field17.throw;
  return a && a.landed && time < a.end ? a : null;
}
function gridAt(q) {
  return q.x > 107 ? 2 : q.z < -108 ? 1 : 0;
}
function fieldPanel() {
  const b = run.field;
  sheet(
    "TEAM 17 / TACTICS",
    "Field equipment",
    "<p>Hold "+control17("KeyC")+" to walk quietly. Slip behind a wall and stay quiet until the hunt breaks. Mother Mist tracks you by sight. Face her to stop her. Bottles lure hunters. A barricade stops the first pursuer. Cameras and thermal vision drain the battery.</p><p>Use the violet tripline on a road and lead the hunter across within 15 seconds. The generator powers lights and speeds up sanity recovery in one sector.</p>",
    [
      [
        shortcut17("KeyZ")+"" + ["CROUCH", "CRAWL", "STAND"][field17.stance],
        () => fieldUse("z"),
      ],
      [shortcut17("KeyT")+"THERMAL", () => fieldUse("t")],
      [shortcut17("KeyQ")+"LEFT", () => fieldUse("q")],
      [shortcut17("KeyV")+"RIGHT", () => fieldUse("v")],
      [shortcut17("KeyG")+"BOTTLE ×" + b.glass, () => fieldUse("g")],
      [shortcut17("KeyY")+"BARRICADE ×" + b.boards, () => fieldUse("y")],
      ["CCTV", monitorMenu],
      [
        "GENERATOR",
        () =>
          sheet(
            "POWER DISTRIBUTION",
            "Generator",
            "<p>Choose a sector to power its lights.</p>",
            [
              ...["PARK", "NORTH", "EAST"].map((s, i) => [
                (b.grid === i ? "● " : "") + s,
                () => {
                  b.grid = i;
                  resume();
                  sfx("lock");
                  notify("Generator · " + s);
                },
              ]),
              ["BACK", fieldPanel],
            ],
            fieldPanel,
          ),
      ],
      ["BACK", pack],
    ],
    pack,
  );
  $("card").className = "tools";
}
function monitorMenu() {
  sheet(
    "LIVE FEED",
    "CCTV",
    "<p>Time keeps moving. Select DISCONNECT to return. The camera cuts out automatically if danger approaches.</p>",
    [
      ...liveCams.map((c, i) => [
        "0" + (i + 1) + " · " + c[2],
        () => {
          resume();
          endMonitor();
          if (run.bag.cell < 3) return notify("Low battery");
          field17.cam = i;
          document.body.classList.add("monitor");
          $("link17").textContent = c[2].toUpperCase() + " · DISCONNECT";
          $("link17").hidden = false;
          sfx("click");
        },
      ]),
      ["BACK", fieldPanel],
    ],
    fieldPanel,
  );
}
function fieldUse(k) {
  if (mode === "book") resume();
  if (hidden || death || inRide() || mode !== "play" || field17.cam >= 0)
    return;
  const a = field17,
    b = run.field;
  if (k === "z") {
    if (Math.abs(p.x - 102) < 5.36 && Math.abs(p.z + 145) < 1.42)
      return notify("Leave the vent first.");
    a.stance = (a.stance + 1) % 3;
    notify(["Standing", "Crouching", "Crawling"][a.stance], 1);
    return;
  }
  if (k === "q" || k === "v") {
    const sign = k === "q" ? -1 : 1;
    a.lean = a.lean === sign ? 0 : sign;
    return;
  }
  if (k === "t") {
    if (a.heat) return endMonitor();
    if (run.bag.cell < 4) return notify("Low battery");
    run.bag.nv = false;
    a.heat = true;
    document.body.classList.add("heat");
    sfx("click");
    return;
  }
  if (!["y", "g"].includes(k)) return;
  const glass = k === "g",
    item = glass ? "glass" : "boards";
  if (b[item] <= 0) return notify("Out of supplies. Find a green crate.");
  if (!glass && a.trap) return notify("Barricade still active.");
  let x = p.x,
    z = p.z;
  for (let d = 0.23; d < (glass ? 11 : 1.75); d += 0.23) {
    const tx = p.x - Math.sin(yaw) * d,
      tz = p.z - Math.cos(yaw) * d;
    if (blocked(tx, tz, 0.16, true)) break;
    x = tx;
    z = tz;
  }
  if (distance({ x, z }, p) < 0.85) return notify("Not enough room.");
  b[item]--;
  animateHand();
  if (glass) {
    a.throw = { x, z, ox: p.x, oz: p.z, start: time, end: time + 8 };
    think = 0;
  } else {
    a.trap = { x, z, end: time + 32 };
    tripRig.rotation.y = yaw;
    sfx("lock");
    notify("Barricade active · 32 sec");
  }
}
function tickField(dt, moving, sprint) {
  const a = field17,
    b = run.field;
  if (inRide() || hidden) {
    a.stance = a.lean = 0;
    endMonitor();
  }
  a.noise = hidden
    ? 0
    : inRide()
      ? 1
      : moving
        ? sprint
          ? 1
          : [0.49, 0.17, 0.035][a.stance]
        : 0;
  if (senses17.held) a.noise *= .09;
  a.duck += ([0, 0.59, 1.11][a.stance] - a.duck) * Math.min(1, dt * 9);
  a.tip += (a.lean - a.tip) * Math.min(1, dt * 12);
  const enemy =
    enclosure ? (rollCall17.threat(enclosure)?enclosure.mob:null) : active ? hunter : null;
  const gap = enemy ? distance(enemy, p) : 100;
  if (a.heat || a.cam >= 0) {
    run.bag.cell = Math.max(0, run.bag.cell - dt * 4.6);
    if (
      run.bag.cell < 1 ||
      death ||
      (a.cam >= 0 && (gap < 12 || bossActive() || scare > 0))
    )
      endMonitor();
  }
  const safe = b.grid === gridAt(p);
  b.mind = Math.min(
    100,
    Math.max(
      0,
      b.mind +
        dt *
          (rollCall17.calm(enclosure) ? 3.4 : hidden
            ? 6
            : scare > 0
              ? -18
              : gap < 13
                ? -3.8
                : safe
                  ? 3
                  : !run.bag.lit && !nightVision()
                    ? -1.4
                    : 0.54),
    ),
  );
  // Don't tell a keeper to hide during a reply, on a ride or inside
  // a pen with no lockers. Defer the warning until there is a safe moment.
  if (b.mind < 32 && time > a.quiet && !enclosure && !hidden &&
      !senses17.held && !inRide() && !bossActive() && scare<=0 &&
      time>messageUntil && !ambience.duck() && campaignNight()!==-2) {
    a.quiet = time + 18;
    ambience.sound("bisik", 0.55, { x: p.x + 4, z: p.z }, 0.69);
    notify("You hear every breath twice. Find a locker.", 3);
  }
  showText17(fieldMeters,
    "◉ " +
    Math.round(b.mind) +
    "   " +
    (a.heat ? "IR " : ["", "↓ ", "↓↓ "][a.stance]) +
    "▸" +
    "▮".repeat(Math.ceil(a.noise * 5)) +
    "·".repeat(5 - Math.ceil(a.noise * 5)));
  const q = a.throw;
  if (q) {
    let u = Math.min(1, (time - q.start) / 0.68);
    decoyRig.visible = u < 1;
    decoyRig.position.set(
      q.ox + (q.x - q.ox) * u,
      expansionY(q.x, q.z) +
        frontierY(q.x, q.z) +
        1.38 * (1 - u) +
        6 * u * (1 - u),
      q.oz + (q.z - q.oz) * u,
    );
    decoyRig.rotation.x = u * 11;
    if (u === 1 && !q.landed) {
      q.landed = true;
      ecosystem.ripple(q.x, q.z, 2);
      wildlifeStartle(q.x, q.z);
      sfx("glass", 0.37);
      think = 0;
    }
    if (time > q.end) a.throw = null;
  }
  const m = a.trap;
  if (m) {
    tripRig.visible = true;
    tripRig.position.set(m.x, expansionY(m.x, m.z) + frontierY(m.x, m.z), m.z);
    if (enemy && distance(m, enemy) < 2.1) {
      if (enemy === hunter) stun = 6;
      else { enclosure.freeze = 6; pens17.interrupt(enclosure); }
      ambience.sound("snap", .64, m, 1.08);
      m.end = 0;
      notify("Barricade broken. Run!");
    }
    if (time >= m.end) {
      a.trap = null;
      tripRig.visible = false;
    }
  }
  if (
    time > a.alarm &&
    !hidden &&
    !enclosure &&
    gap > 21 &&
    !bossActive() &&
    time > messageUntil
  ) {
    a.alarm = time + 85;
    ambience.sound("saklar", 0.32);
    notify(
      "PA / " +
        [
          "If you see family members inside an enclosure, leave the gate shut.",
          "More keepers have left the park than entered it.",
          "Would the last visitor please return their face?",
        ][Math.floor(time / 83) % 3],
      5,
    );
  }
}
function monitorView() {
  if (field17.cam < 0 || mode !== "play") return;
  const [x, z] = liveCams[field17.cam];
  cam.position.set(x, 4.4, z);
  cam.rotation.set(-0.27, Math.sin(time * 0.32) * 0.58, 0);
}
function fieldView(menu) {
  const a = field17;
  if (menu || mode !== "play" || death) {
    tripRig.visible = decoyRig.visible = false;
    endMonitor();
    return;
  }
  if (a.cam >= 0) {
    monitorView();
    instrument.visible = keeperBody.visible = false;
    torch.intensity = 0;
    return;
  }
  if (frontierState.scope || frontierState.slide?.here) {
    instrument.visible = keeperBody.visible = false;
    return;
  }
  if (!hidden && !inRide()) {
    cam.position.y -= a.duck;
    keeperBody.scale.y = 1 - a.duck / 1.65;
    let x = p.x + 0.48 * a.tip * Math.cos(yaw),
      z = p.z - 0.48 * a.tip * Math.sin(yaw);
    if (Math.abs(a.tip) > 0.01 && !blocked(x, z, 0.13, true)) {
      cam.position.x = x;
      cam.position.z = z;
      cam.rotation.z -= 0.13 * a.tip;
    }
    if (!reduce)
      cam.rotation.z +=
        Math.max(0, 40 - run.field.mind) * 0.0009 * Math.sin(time * 2);
  }
  if (run.field.grid !== -1)
    pools.forEach(
      (light, i) =>
        (light.intensity *= gridAt(lamps[i]) === run.field.grid ? 1.75 : 0.48),
    );
  if (a.heat) {
    cam.updateMatrixWorld(true);
    const list = [
      active && hunter,
      enclosure && !enclosure.done && enclosure.mob,
      dogTimer > 0 && dog.body.position,
      dreadTarget(),
    ];
    heatDots.forEach((el, i) => {
      const q = list[i];
      el.hidden = true;
      if (!q || !Number.isFinite(q.x) || distance(q, p) > 30) return;
      const v = new T.Vector3(
        q.x,
        1.31 + frontierY(q.x, q.z) + expansionY(q.x, q.z),
        q.z,
      ).project(cam);
      if (v.z >= 1 || v.z < 0) return;
      el.hidden = false;
      el.style.left = 50 + v.x * 50 + "%";
      el.style.top = 50 - v.y * 50 + "%";
      el.style.height = Math.min(52, 126 / distance(q, p)) + "vh";
    });
  }
}
$("link17").onclick = endMonitor;
$("stance17").onclick = () => fieldUse("z");
