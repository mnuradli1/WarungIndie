"use strict";
// Roof decks and bridges are also collision volumes. Their undersides leave the streets open.
const roofLots = [],
  skyWalks = [];
const deckHeight = 5.08;
function roofPlan(i, j) {
  return i % 3 === 0 && ((j % 3) + 3) % 3 !== 1 && !(i === 0 && (j === 0 || j === -1));
}
function streetEscape(root, b, i, j, height) {
  const { x, z } = b;
  const p = group(root, x - 4.8, 0.16, z + 3.16);
  b.closet = { x: x - 4.8, z: z + 2.06 };
  solid(x - 4.8, z + 3.16, 1.58, 1, 2.49);
  box(p, 0x182328, 0, 1.17, 0, 1.58, 2.34, 1);
  for (const s of [-1, 1]) {
    box(p, 0x285753, s * 0.38, 1.17, -0.51, 0.735, 2.26, 0.053);
    box(p, 0xcfc8af, s * 0.105, 1.12, -0.568, 0.039, 0.33, 0.064);
    for (let n = 0; n < 5; n++) box(p, 0x131c20, s * 0.38, 1.6 + n * 0.064, -0.55, 0.53, 0.033, 0.028);
    box(p, 0x112224, s * 0.38, 0.55, -0.556, 0.54, 0.026, 0.018);
  }
  box(p, "!#71ffd2", 0, 2.24, -0.55, 1.42, 0.052, 0.04);
  sign(p, "HIDE", 0, 2.06, -0.551, 1.16, 0.25, "#142a26", "#aeffe2").rotation.y = PI;
  const roof = roofPlan(i, j);
  walls.push({
    l: x - 12,
    r: x + 12,
    t: z - 12,
    b: z + 12,
    h: roof ? deckHeight : height + 0.28,
    base: 4.65,
  });
  if (!roof) return;
  b.ladder = { x: x - 12.95, z: z - 4.65 };
  roofLots.push(b);
  box(root, roofConcrete, x, 4.99, z, 24, 0.18, 24);
  for (const s of [-1, 1]) {
    box(root, 0xb89c55, x - 12.54, 2.97, z - 4.65 + s * 0.53, 0.093, 5.94, 0.093);
    box(root, "!#ffa837", x - 12.54, 5.78, z - 4.65 + s * 0.53, 0.113, 0.42, 0.113);
    box(root, 0x889197, x + s * 11.7, 5.11, z, 0.21, 0.06, 24);
    for (let n = 0; n < 9; n++) flat(root, 0x353d41, x + s * (1 + n * 1.23), 5.093, z, 0.033, 23.6);
  }
  for (let n = 0; n < 15; n++)
    box(root, n % 4 ? "!#ffbf43" : 0xffcb73, x - 12.55, 0.38 + n * 0.322, z - 4.65, 0.12, 0.077, 1.12);
  sign(root, "ROOF   ↑", x - 12.35, 2.21, z - 6.43, 1.84, 0.54, "#6b3809", "#fff4a4").rotation.y =
    -PI / 2;
  for (let n = 0; n < 4; n++)
    box(root, "!#ffbf43", x - 11 + n * 1.35, 5.095, z - 4.65, 0.58, 0.013, 0.12);
  // Tank and rooftop antenna are kept to one side of the running lane.
  const tank = group(root, x + 6, deckHeight, z + 5);
  cyl(tank, 0x1c292f, 0, 0.16, 0, 2.68, 0.32, 2.68);
  cyl(tank, 0x9f4d23, 0, 1.45, 0, 2.16, 2.38, 2.16);
  for (let k = 0; k < 5; k++) cyl(tank, 0x4f311f, 0, 0.44 + 0.51 * k, 0, 2.25, 0.072, 2.25);
  cyl(tank, 0x272523, 0, 2.71, 0, 1.68, 0.16, 1.68);
  walls.push({ l: x + 4.9, r: x + 7.1, t: z + 3.9, b: z + 6.1, h: 7.88, base: deckHeight - 0.02 });
  box(tank, 0x253438, 1.49, 1.32, 0, 0.1, 2.64, 0.1);
  box(tank, 0x253438, 1.02, 2.63, 0, 0.98, 0.1, 0.1);
  box(tank, 0x4d626a, -2.9, 2.52, 0, 0.085, 5.04, 0.085);
  for (let k = 0; k < 5; k++)
    box(tank, 0x637d85, -2.9, 4.1 + k * 0.23, 0, 1.81 - k * 0.17, 0.055, 0.056);
  box(tank, "!#ff2f16", -2.9, 5.32, 0, 0.12, 0.28, 0.12);
  depots.push({ x: x - 6, z: z - 7, y: deckHeight });
  for (let k = 0; k < 10; k++)
    flat(
      root,
      k % 2 ? 0x553134 : 0x492f31,
      x - 6 + 0.24 * Math.sin(k),
      5.119,
      z - 11 + k * 0.67,
      0.12,
      0.29,
    ).rotation.z = k * 0.2;
  const dir = j < 5 && roofPlan(i, j + 1) ? 1 : -1;
  if (dir === 1 || (j > -6 && roofPlan(i, j - 1)))
    for (const side of [-1, 1])
      box(root, "!#ffe784", x - 6 + side * 0.48, 5.125, z + dir * 10, 0.16, 0.015, 1.45).rotation.y =
        -dir * side * 0.82;
  if (j >= 5 || !roofPlan(i, j + 1)) return;
  const cx = x - 6,
    cz = z + 20;
  skyWalks.push({ x: cx, z: cz });
  walls.push({ l: cx - 1.55, r: cx + 1.55, t: cz - 8, b: cz + 8, base: 4.84, h: deckHeight });
  box(root, 0x4d4441, cx, 4.96, cz, 3.1, 0.24, 16);
  for (let n = 0; n < 22; n++) box(root, 0x222831, cx, 5.089, cz - 7.8 + n * 0.72, 3.09, 0.015, 0.046);
  for (const s of [-1, 1]) {
    box(root, "!#ffb644", cx + s * 1.46, 5.096, cz, 0.097, 0.02, 16);
    for (let k = 0; k < 5; k++)
      box(root, 0xa1a1a1, cx + s * 1.53, 5.28, cz - 8 + k * 4, 0.06, 0.45, 0.08);
  }
}
function ladderHere() {
  if (g.y > 0.22 || g.climbing || g.hiding) return null;
  for (const b of roofLots) if (g.x < b.x - 12.25 && delta(b.ladder.x, b.ladder.z) < 2.8) return b;
  return null;
}
function wardrobeHere() {
  const b = roomAt(g.x, g.z);
  return b && g.y < 0.2 && g.z < b.closet.z + 0.35 && delta(b.closet.x, b.closet.z) < 2.25 ? b : null;
}
function jump(buffered = false) {
  if (state !== "play" || g.shock || g.climbing || g.hiding) return;
  if (g.air) {
    if (g.vy < 0) g.jumpBuffer = 0.12;
    return;
  }
  // Landing near a ladder must never turn a queued jump into an automatic climb.
  const lot = buffered === true ? null : ladderHere();
  if (g.stamina < (lot ? 18 : 11)) return note("Low stamina", 0.8);
  g.stamina -= lot ? 18 : 11;
  g.air = true;
  if (lot) {
    g.climbing = { lot, x: g.x, z: g.z, t: 0 };
    g.dash = g.slash = g.contact = 0;
    g.pitch = 0.25;
    g.yaw = -PI / 2;
    if (!objectSound("rungs", 0.53)) play("clang", 0.42, 0.88);
  } else {
    g.vy = 7.25;
    play("steps", 0.32, 1.22, false, 1.04, 0, 0.24);
  }
}
function surface(x, z, h) {
  if (h < 0.87) return 0;
  let top = 0;
  for (const w of bins.get(bin(x, z)) || empty) {
    if (w.h > h + 0.025 || w.h <= top || w.h > deckHeight || (!w.base && w.h > 3.25)) continue;
    if (x > w.l - 0.36 && x < w.r + 0.36 && z > w.t - 0.36 && z < w.b + 0.36) top = w.h;
  }
  return top;
}
function altitude(dt) {
  if (g.jumpBuffer) g.jumpBuffer = Math.max(0, g.jumpBuffer - dt);
  g.landing = Math.max(0, g.landing - dt * 4);
  if (g.climbing) {
    const c = g.climbing,
      l = c.lot.ladder,
      t = c.t;
    c.t += dt;
    const s = smooth01(c.t * 4),
      up = smooth01((c.t - 0.12) / 1.16),
      over = smooth01((c.t - 1.21) / 0.43);
    g.x = c.x + (l.x - c.x) * s + 2.25 * over;
    g.z = c.z + (l.z - c.z) * s;
    g.y = up * deckHeight + 0.21 * Math.sin(over * PI);
    g.pitch = 0.25 - 0.61 * over;
    if (Math.floor(t * 3.2) !== Math.floor(c.t * 3.2))
      play("clang", 0.23, 0.87 + over * 0.3, false, 0.01, 0, 0.28);
    if (c.t >= 1.64) {
      g.climbing = null;
      g.air = false;
      g.y = deckHeight;
      g.vy = 0;
      g.roofTimer = 5;
      note("Rooftop · Runners can follow you", 2.2);
    }
    return;
  }
  const ground = surface(g.x, g.z, g.y);
  if (g.y > ground + 0.001 || g.vy > 0 || g.air) {
    g.air = true;
    g.vy -= 19 * dt;
    g.y += g.vy * dt;
    if (g.y <= ground && g.vy <= 0) {
      g.landing = clamp(-g.vy / 14, 0, 1);
      g.air = false;
      const rebound = g.jumpBuffer > 0 && g.vy >= -11;
      g.jumpBuffer = 0;
      if (g.vy < -11) {
        g.noise = Math.min(100, g.noise + 38);
        g.stamina = Math.max(0, g.stamina - 24);
        g.fire = Math.max(0.29, g.fire);
        note("Hard landing · the horde heard you", 1.2);
      }
      play("steps", 0.4 + g.landing * 0.27, 0.85, false, 2.04, 0, 0.32);
      g.y = ground;
      g.vy = 0;
      if (rebound) jump(true);
    }
  }
  if (g.y >= deckHeight && g.runMode !== "roam" && (g.roofTimer -= dt) <= 0) {
    const lot = roofLots.find((b) => Math.abs(g.x - b.x) < 13 && Math.abs(g.z - b.z) < 13);
    if (!lot || enemies.length >= (mobile ? 22 : 30)) return;
    const l = lot.ladder;
    if (survivalPace() && (g.noise < 10 || enemies.some(e => !e.dead && (e.ascent || e.floor > 1)))) {
      g.roofTimer = 3;
      return;
    }
    const runner = enemy(l.x, l.z, 1);
    runner.ascent = { l, t: 0 };
    runner.yaw = PI / 2;
    g.roofTimer = survivalPace() ? 24 : g.mode === 0 ? 10 : 6;
    play("clang", 0.66, 0.76, false, 0, Math.sin(g.yaw - Math.atan2(g.x - l.x, g.z - l.z)));
    note("Something’s climbing up!", 1.12);
  }
}
function enemyHeight(e, dt) {
  if (e.ascent && !e.dead) {
    const c = e.ascent;
    c.t += dt;
    e.floor = deckHeight * smooth01(c.t / 1.55);
    e.x = c.l.x + 2.22 * smooth01((c.t - 1.48) / 0.49);
    e.stride += dt * 10;
    e.walk = 0.85;
    if (c.t < 1.97) return true;
    e.ascent = null;
    e.floor = deckHeight;
  }
  if (e.floor > 0.3) {
    const floor = surface(e.x, e.z, e.floor);
    e.floor = Math.max(floor, e.floor - 8 * dt);
  }
  return false;
}
// Watch through the vents. A pursuer that saw the door close can pull it open.
function hideInside(b) {
  if (g.boss || g.hunt || g.generator || g.air || g.hideLock > 0 || g.shock || g.climbing)
    return note("Locker unsafe", 1);
  const { x, z } = b.closet;
  const witness = enemies
    .filter((e) => {
      const d = Math.max(0.01, delta(e.x, e.z));
      return (
        !e.dead &&
        !e.sleep &&
        e.floor < 1 &&
        d < (g.noise > 42 ? 13 : 8) &&
        !lure(e, d) &&
        wallDist(g.x, g.z, (e.x - g.x) / d, (e.z - g.z) / d, d, 0, 0.7) >= d - 0.08
      );
    })
    .sort((a, b) => delta(a.x, a.z) - delta(b.x, b.z))[0];
  g.hiding = { t: 0, witness, door: 0 };
  g.x = x;
  g.z = z;
  g.yaw = g.pitch = 0;
  g.guard = g.dash = g.slash = g.contact = g.zoom = 0;
  g.noise = 0;
  resetInputs();
  detailSound("locker", 0.57);
  play("clang", 0.26, 0.7);
}
function exitHide(forced = false) {
  if (!g.hiding) return;
  const spotted = !!g.hiding.witness;
  g.hiding = null;
  g.hideLock = 3.6;
  resetInputs();
  play("clang", 0.37, 1.05);
  if (forced) {
    g.safe = Math.max(0.45, g.safe);
    g.noise = 87;
    g.blackout = 4;
    callout("chase", 13);
    note("Door’s down! Run!", 1.6);
    if (opt.scares) {
      g.scareTime = 0;
      scare(1);
    }
  } else if (!spotted) {
    note("Move slowly · don’t shoot", 1.6);
    g.spawn = Math.max(g.spawn, 4);
  }
}
function hidingTick(dt) {
  const h = g.hiding;
  h.t += dt;
  h.rattle = Math.max(0, (h.rattle || 0) - dt);
  if (h.witness?.dead) h.witness = null;
  const d = h.witness ? delta(h.witness.x, h.witness.z) : Infinity;
  if (
    d < 2.3 &&
    wallDist(
      g.x,
      g.z,
      (h.witness.x - g.x) / Math.max(0.01, d),
      (h.witness.z - g.z) / Math.max(0.01, d),
      d,
      0,
      0.65,
    ) >=
      d - 0.1
  ) {
    const last = h.door;
    h.door += dt;
    if (!last || (last < 0.64 && h.door >= 0.64)) {
      play("knock", 0.88, 0.73);
      h.witness.swing = 0.39;
      h.rattle = 0.21;
    }
    if (h.door >= 1.47) return exitHide(true);
  }
  if (h.t > 8.2) {
    exitHide();
    g.noise = 100;
    g.quiet = 0;
    g.stamina = 0;
    note("Out of breath · run!", 1.3);
    return;
  }
  g.stamina = Math.min(100, g.stamina + dt * 9);
  g.pitch = clamp(g.pitch, -0.28, 0.28);
  g.yaw = clamp(angleDiff(g.yaw, 0), -0.8, 0.8);
}
function loseTrail(e, d) {
  if (e.type >= 3 || e.fuse) return false;
  if (g.hiding) {
    if (g.hiding.witness === e) return false;
    e.lost = 3.6;
    if (g.hiding.t < 1.45 && d > 3.1) return false;
  } else if (!e.lost || d < 1.6 || g.noise > 10 || g.dash || e.wound) {
    e.lost = 0;
    return false;
  }
  return { dir: Math.atan2(e.x - g.x, e.z - g.z) + 0.39 * Math.sin(e.phase), range: d < 16 ? 3 : 0 };
}
function contextAction() {
  if (state !== "play" || g.climbing || g.shock) return;
  if (g.hiding) return exitHide();
  const panel = relayClose();
  if (panel >= 0) {
    fixRelay(panel);
    if (g.stage === 0 && g.restored && !g.field.answer) {
      g.knocks = 0;
      knockLesson();
    }
    return;
  }
  const station = receiverHere();
  if (station >= 0) return listenAt(station);
  if (ladderHere()) return jump();
  const b = wardrobeHere();
  if (b) return hideInside(b);
  const local = localAction();
  if (local) return interactShop(local);
  const use = districtAction() || meleePrompt();
  if (use) return use.run();
  if (g.y < 0.35) inspect();
}
function escapeHUD() {
  const hiding = g.hiding;
  $("hud").classList.toggle("inCloset", !!hiding);
  const prefix = controller.used ? "Cross / A · " : mobile ? "" : "G  ";
  const panel = relayClose();
  let action = hiding
    ? "Get out"
    : receiverHere() >= 0
      ? "Listen " + receivers[receiverHere()].name
      : panel >= 0
        ? g.relay.split
          ? "Disconnect · " + (panel + 2) + " stripes"
          : "Connect · 2 stripes"
        : ladderHere()
          ? "Climb to roof"
          : wardrobeHere()
            ? "Hide"
            : localAction()?.label || districtAction()?.label || meleePrompt()?.label;
  if (action) {
    $("inspect").hidden = false;
    setText("inspect", prefix + action);
  }
  if (hiding) {
    $("vents").style.transform =
      opt.calm || !hiding.rattle
        ? "none"
        : "translateY(" + hiding.rattle * 15 * Math.sin(elapsed * 65) + "px)";
    const danger = !!hiding.witness || hiding.t > 6.15;
    $("breath").classList.toggle("danger", danger);
    setText(
      "breathText",
      hiding.witness
        ? "It saw you!"
        : hiding.t > 6.15
          ? "Out of breath"
          : hiding.t > 1.5
            ? "Lost them"
            : "Hold your breath",
    );
    $("breath").style.setProperty(
      "--air",
      Math.max(0, 1 - Math.max(hiding.t / 8.2, hiding.door / 1.47)),
    );
  }
}

// Interrupted transmitters. A real relay returns the siblings' two knocks.
let relays = [];
function buildRelays() {
  for (const count of [2, 3]) {
    const unit = group(scene);
    box(unit, 0x202b31, 0, 0.78, 0, 1.02, 1.56, 0.69);
    box(unit, 0x161f22, 0, 1.57, 0, 1.12, 0.14, 0.78);
    box(unit, 0x162629, 0, 1.98, 0, 0.08, 0.79, 0.08);
    for (const s of [-1, 1]) {
      box(unit, 0x168b72, 0, 0.76, 0.35 * s, 0.89, 1.16, 0.068);
      box(unit, 0x222d30, 0, 0.84, 0.4 * s, 0.76, 0.81, 0.06);
      for (let j = 0; j < count; j++)
        box(unit, "!#6affe1", (j - (count - 1) / 2) * 0.19, 0.93, 0.44 * s, 0.09, 0.35, 0.015);
    }
    for (let j = 0; j < count; j++) box(unit, "!#91ffea", 0, 1.87 + 0.18 * j, 0, 0.37, 0.09, 0.37);
    batch(unit);
    sprite(unit, glowMap, 0, 2.16, 0, 4.3, 4.3, 0x30ffcf);
    unit.visible = false;
    relays.push(unit);
  }
}
function resetRelays() {
  g.relay = null;
  g.restored = false;
  for (const m of relays) m.visible = false;
}
function tripRelay(dest) {
  const split = g.stage === 7;
  const side = split && rnd() < 0.5 ? -1 : 1;
  g.relay = { x: dest.x + 5.45 * side, z: dest.z - 1.1, split, lock: 0 };
  relays[0].position.set(g.relay.x, 0, g.relay.z);
  relays[0].visible = true;
  relays[1].position.set(dest.x - 5.45 * side, 0, g.relay.z);
  relays[1].visible = split;
  g.blackout = 5.9;
  play("clang", 0.65, 0.59);
  signal(2);
  radio(
    split
      ? "SARI · Raka, something knocked back three times. Disconnect the three-stripe panel. Leave mine connected."
      : "SARI · Raka? We lost power. Connect the two-stripe panel, quick!",
    5,
  );
  if (split) {
    g.relay.x = relays[1].position.x;
    g.relay.z = relays[1].position.z;
  }
  plotRoute();
}
function relayClose() {
  if (!g.relay || g.relay.lock > 0 || g.y > 1.5) return -1;
  return relays.findIndex((m) => m.visible && delta(m.position.x, m.position.z) < 2.45);
}
function fixRelay(index) {
  if (!g.relay || index < 0 || g.hiding || g.climbing) return;
  if (g.relay.split && index === 0) {
    play("scream", 0.68, 0.85);
    g.relay.lock = 1.4;
    spawn(true, 1);
    radio("93 FM · Raka? Raka? Raka? Raka?", 1.8);
    note("Wrong channel · find 3 stripes", 2);
    return;
  }
  resetRelays();
  g.restored = true;
  play("clang", 0.5, 1.22);
  signal(2);
  g.blackout = 0;
  g.safe = Math.max(g.safe, 0.64);
  g.spawn = Math.max(g.spawn, 1.6);
  note(g.stage === 7 ? "Run back to the mast!" : "Signal restored · hold out!", 1.6);
  if (g.stage === 7) {
    spawn(true, 1);
    spawn(true, 1);
  }
  plotRoute();
}
function relayTick(dt) {
  g.relay.lock = Math.max(0, g.relay.lock - dt);
  for (let i = 0; i < 2; i++) {
    const glow = relays[i].children.at(-1);
    const cycle = elapsed % 2.3;
    glow.material.opacity = opt.calm ? 0.6 : cycle < (2 + i) * 0.42 && cycle % 0.42 < 0.23 ? 0.9 : 0.34;
  }
}

// Some of the casualties inside buildings are still listening. Spawn once per visit to the city.
function sleepingPatient() {
  if (!opt.scares || g.hiding || g.y > 1.5 || enemies.length >= (mobile ? 21 : 29)) return;
  const x = Math.floor(g.x / 40) * 40 + 20,
    z = Math.floor(g.z / 40) * 40 + 20;
  const room = shopRooms.get(lot(x, z));
  if (!room || room.x !== x || room.z !== z || g.bodies.has(room.id) || delta(x, z) > 19) return;
  g.bodies.add(room.id);
  if (!room.task && (room.id % 4 !== 1 || room.id === lot(20, 140))) return;
  const side = Math.abs(g.x - x) > Math.abs(g.z - z),
    s = side ? Math.sign(g.x - x) : Math.sign(g.z - z);
  const px = x + (side ? s * 4.95 : 1.23),
    pz = z + (side ? -0.86 : s * 5.4);
  if (collides(px, pz, 0.56) || delta(px, pz) < 4.6) return;
  const e = enemy(px, pz, 1);
  e.sleep = 1;
  e.phase = 2.26;
  e.deathClock = elapsed;
  e.atk = 0.45;
}
function stir(e, d, dt) {
  if (e.dead || !e.sleep) return false;
  if (e.sleep === 1 && !e.wound && d > 3.55 && !(g.noise > 30 && d < 9)) return true;
  if (e.sleep === 1) {
    play("stalker", 0.65, 1.18, false, 0, Math.sin(g.yaw - e.yaw));
    if (!opt.calm) g.blackout = Math.max(g.blackout, 3.2);
  }
  e.sleep = Math.max(0, e.sleep - dt / 0.54);
  e.atk = 0.34;
  e.yaw += angleDiff(Math.atan2(g.x - e.x, g.z - e.z), e.yaw) * dt * 3;
  return true;
}
