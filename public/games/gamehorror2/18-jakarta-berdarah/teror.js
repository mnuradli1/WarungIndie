"use strict";
// One director per run. The save contains only compact world state, never actors or geometry.
const terrorTypes = {
  pengintai: [1, 99, 4.1],
  peniru: [0, 131, 2.4],
  pemanjat: [1, 84, 4.7],
  buta: [0, 169, 3.5],
  sarang: [2, 355, 0],
  pemburu: [2, 530, 3.1],
};
const director = { sites: [], trace: {} };
function setupTerror() {
  director.sites.length = 0;
  // Set nests on the pavement, off the campaign's interaction circles.
  for (const [x, z] of [
    [-4, 102],
    [92, 43],
    [134, -4],
    [164, -99],
    [208, -154],
    [4, -199],
    [-151, -164],
    [-83, -54],
    [-40, -15],
    [35, 4],
    [4, -110],
    [-37, 80],
    [76, 164],
    [122, 203],
    [-183, 5],
  ]) {
    for (const [u, v] of [
      [0, 0],
      [0, 3],
      [3, 0],
      [0, -3],
      [-3, 0],
    ]) {
      if (collides(x + u, z + v, 0.86) || blocked[cell(x + u, z + v)] || roomAt(x + u, z + v)) continue;
      director.sites.push({ x: x + u, z: z + v, key: x + "," + z });
      break;
    }
  }
}
function resetTerror(cp) {
  const old = cp?.field?.terror;
  g.field.terror = {
    nests: { ...old?.nests },
    risen: old?.risen || 0,
    windows: { ...old?.windows },
    hunter: old?.hunter ?? null,
    hunterDown: !!old?.hunterDown,
    beat: old?.beat || 0,
  };
  Object.assign(director, {
    x: g.x,
    z: g.z,
    noise: g.noise,
    heard: 0,
    soundX: g.x, soundZ: g.z, soundFloor: g.y,
    room: null,
    step: 0,
    quiet: 0,
    beat: survivalPace() ? 22 : 7,
    encounterX: g.x,
    encounterZ: g.z,
    climb: 0,
    shock: 4,
    peek: 4,
    hunterIn: old?.hunter ? 18 : 0,
    gateHits: new Map(),
    dark: 0,
  });
  for (let i = 0; i < remains.length; i++) {
    for (const m of remains[i].children) m.visible = !(g.field.terror.risen & (1 << i));
  }
}
function terrorAlter(e, kind) {
  const [, hp, speed] = terrorTypes[kind];
  e.terror = kind;
  e.hp = e.max = hp * (0.65 + 0.35 * level());
  const pace = survivalPace() ? Math.min(speed, kind === "pemburu" ? 2.25 : 1.72) : speed;
  e.speed = e.basePace = pace * (0.71 + 0.29 * level());
  e.pursuit = 999;
  e.sense = 0;
  if (kind === "sarang") e.root = { x: e.x, z: e.z };
  e.trick = kind === "sarang" ? 3.1 : kind === "pemburu" ? 2.9 : 0.6;
  return e;
}
function terrorSpawn(kind, x, z) {
  const type = terrorTypes[kind][0];
  return terrorAlter(enemy(x, z, type), kind);
}
function terrorRetire(e) {
  const f = g.field?.terror;
  if (!f || !e.terror) return;
  if (e.nestKey) {
    f.nests[e.nestKey] = 0;
    director.quiet = 4.5;
  }
  if (e.persistentHunter) {
    f.hunter = 0;
    f.hunterDown = true;
    director.quiet = 6;
  }
  if (e.nestKey || e.persistentHunter) {
    drop(e.x, e.z, e.floor >= deckHeight ? deckHeight : 0);
    if (!g.message)
      note(e.nestKey ? "Nest destroyed · grab supplies" : "Hunter down · grab supplies", 1.75);
  }
}
function terrorPan(e) {
  return Math.sin(g.yaw - Math.atan2(g.x - e.x, g.z - e.z));
}
function stalkerSound(e, name, volume, pitch, length = 0) {
  const d = delta(e.x, e.z);
  if (d < 29)
    play(
      name,
      volume * (1 - d / 34),
      pitch,
      false,
      0,
      terrorPan(e),
      length,
      d > 1 && !terrorClear(e, d),
    );
}
function terrorHint(text) {
  if (!g.message && !g.shock && !g.relay && !g.boss && !g.hunt) note(text, 1.7);
}
function terrorCapacity() {
  return enemies.length < (mobile ? 22 : 30);
}
function terrorClear(e, d) {
  return (
    Math.abs(g.y - e.floor) < 1.5 &&
    wallDist(e.x, e.z, (g.x - e.x) / d, (g.z - e.z) / d, d, 0, e.floor + 1.17) > d - 0.15
  );
}
function terrorWait(e, dt, dir) {
  if (dir != null) turnBody(e, dir, dt, 3.4);
  e.swing = Math.max(0, e.swing - dt);
  e.windup = 0;
  e.atk = Math.max(0.1, e.atk - dt);
  gait(e, dt, 0);
  return true;
}
function terrorStride(e, dt, dir, speed) {
  const x = e.x,
    z = e.z;
  turnBody(e, dir, dt, 4.2);
  move(e, Math.sin(dir) * speed * dt, Math.cos(dir) * speed * dt, 0.35);
  e.swing = Math.max(0, e.swing - dt);
  e.atk = Math.max(0, e.atk - dt);
  gait(e, dt, Math.hypot(e.x - x, e.z - z),e.x-x,e.z-z);
  return true;
}
// Use the same first solid hit as a bullet. A wall or parked car prevents remote door damage.
function batterGate(e, d, dt, dir, targetX = g.x, targetZ = g.z) {
  let a = e.battering;
  e.checkDoor = (e.checkDoor || 0) - dt;
  if (e.checkDoor <= 0) {
    e.checkDoor = 0.16;
    const trace = director.trace;
    const dist = wallDist(e.x, e.z, (targetX - e.x) / d, (targetZ - e.z) / d, Math.min(4.8, d), 0, 1.12, trace);
    a = e.battering = trace.wall?.gate || null;
    e.threshold = dist;
  }
  if (!a || a.open || movingGates.has(a)) return false;
  const lateral = a.glass ? Math.abs(e.x - a.x) : Math.abs(e.z - a.z);
  if (lateral > 2.32) return false;
  if (e.threshold > 1.13) return terrorStride(e, dt, dir, e.basePace || e.speed);
  if (e.lastGate !== a) {
    e.lastGate = a;
    e.bang = .52;
    // Finish the attempt at this specific door even after a single short noise.
    if (e.trail && e.traceX != null) e.trail = Math.max(e.trail, 3.15);
  }
  if (e.bang > .49 && e.bang - dt <= .49) e.hand *= -1;
  e.bang -= dt;
  e.pound = clamp(1 - e.bang / 0.49, 0, 1);
  if (e.bang <= 0) {
    e.bang = e.terror === "pemburu" ? 0.64 : 1.04;
    e.attackAngle = dir;
    e.swing = 0.39;
    const hits = director.gateHits;
    const n = (hits.get(a) || 0) + (e.type === 2 ? 2 : 1);
    if (a.glass) {
      breakPane(a);
      e.reachThrough=.58;
      e.stagger = 0.26;
    } else {
      stalkerSound(e, "clang", 0.67, 0.61);
      if (!damageBarricade(a, e.type === 2 ? 2 : 1)) {
        hits.set(a, n);
        if (n >= 3) {
          hits.delete(a);
          toggleGate(a);
          terrorHint("They’re in!");
          e.stagger = 0.55;
        } else if (n === 1) terrorHint("They’re breaking down the door");
      }
    }
  }
  return terrorWait(e, dt, dir);
}
// Ordinary patrols remember one point in the world. Never use the player's
// path field when investigating an old sound or a corner they disappeared around.
function followTrace(e, d, dir, dt) {
  const blind = e.terror === "buta";
  const facing = Math.cos(e.yaw - dir);
  const near = d < (g.sneak ? 1.02 : 1.46);
  const lit = g.lamp && Math.abs(angleDiff(g.yaw, dir)) < .55;
  const range = g.sneak ? (lit ? 5.8 : 3.6) : e.trail > 0 ? 15 : 9 + g.mode;
  const visible = !blind && d < range && facing > (e.trail > 0 ? -.44 : .06);
  const contact = (near || visible) && terrorClear(e, d);
  if (contact) {
    e.trail = blind ? 3.7 : 2.5;
    e.hitTrace = null;
    e.traceX = g.x;
    e.traceZ = g.z;
    e.sense = blind ? 3.7 : 2.25;
    e.listening = 0;
    return false;
  }

  const t = director;
  const audible = t.heard > 0 && Math.abs(t.soundFloor - e.floor) < 2 &&
    delta(t.soundX, t.soundZ, e) < (blind || t.radius > 8 ? t.radius : 5);
  if (audible || e.hitTrace) {
    if (e.hitTrace) {
      e.traceX = e.hitTrace.x;
      e.traceZ = e.hitTrace.z;
    } else {
      e.traceX = t.soundX;
      e.traceZ = t.soundZ;
    }
    e.trail = Math.max(e.trail || 0, blind ? 3.7 : 2.5);
    e.sense = 0;
  } else e.trail = Math.max(0, (e.trail || 0) - dt);
  if (!blind && defending()) return false;

  if (e.trail > 0 && (blind || d < 15 || audible || e.hitTrace)) {
    const r = Math.max(.001, delta(e.traceX, e.traceZ, e));
    const target = Math.atan2(e.traceX - e.x, e.traceZ - e.z);
    e.lookAtYaw = target;
    if (r > .52) {
      if (e.floor < .4 && r < 14 && batterGate(e, r, dt, target, e.traceX, e.traceZ)) return true;
      const pace = e.speed * (e.limp ? .47 : 1) * clamp(1.4 * (r - .46), .16, 1);
      e.listening = 0;
      return terrorStride(e, dt, target, pace * Math.max(0, Math.cos(e.yaw - target)));
    }
    // Stop and search at the source. The head moves before the shoulders.
    e.trail = Math.min(e.trail, 1.25);
    e.lookAtYaw = target + Math.sin((1.25 - e.trail) * 5.3) * .94;
    e.listening = blind ? 1 : 0;
    return terrorWait(e, dt, target);
  }
  e.trail = 0;
  e.sense = 0;
  if (blind && !e.intro && d < 9) {
    e.intro = true;
    terrorHint("Blind One · stay still or sneak");
  }
  e.listening = blind ? 1 : 0;
  e.loiter = true;
  e.lookAtYaw = e.yaw + .42 * Math.sin(elapsed * .94 + e.phase);
  return terrorWait(e, dt, null);
}
// Roles keep the normal actor's rig, wounds, parry, melee and path following.
function terrorAI(e, d, dt, pull=false) {
  if (e.type >= 3 || !g.field.terror) return false;
  const kind = e.terror;
  e.pound = 0;
  e.loiter = false;
  e.lookAtYaw = null;
  if (e.nestKey) g.field.terror.nests[e.nestKey] = e.hp;
  if (e.persistentHunter) g.field.terror.hunter = e.hp;
  const dir = Math.atan2(g.x - e.x, g.z - e.z);
  if (g.sheltered) return terrorWait(e, dt, null);
  if(g.echoSource===e){
    e.call=Math.max(0,e.call-dt);
    if(!e.call){
      stopBorrowed(e);
      e.trail=3;
      stalkerSound(e,"radiofx",.44,.62,.21);
    }
    return terrorWait(e,dt,dir);
  }
  if (kind === "sarang") {
    // The growth is rooted even when the rest of the crowd is distracted.
    e.x = e.root.x;
    e.z = e.root.z;
    e.pushX = e.pushZ = 0;
    const awake = !survivalPace() || (d < 11 && terrorClear(e, d)) || e.wound > 0;
    if (awake && !e.stagger && !g.hiding && g.y < 1.5 && d < 18 && (e.trick -= dt) <= 0) {
      e.trick = survivalPace() ? 14 : 6.9;
      e.spitting = 0.48;
      if (g.runMode === "horde") {
        const p = patches.find((q) => !q.life);
        if (p && terrorClear(e, d)) spit(p, e);
      } else if (terrorCapacity()) {
        for (let j = 0; j < 6; j++) {
          const a = dir + j * 1.047,
            x = e.x + 1.17 * Math.sin(a),
            z = e.z + 1.17 * Math.cos(a);
          if (collides(x, z, 0.49) || delta(x, z) < 2) continue;
          const child = enemy(x, z, 1);
          child.sleep = 0.95;
          child.deathClock = elapsed;
          stalkerSound(e, "acid", 0.8, 0.79);
          terrorHint("Destroy the Nest before more hatch");
          break;
        }
      }
    }
    return terrorWait(e, dt, dir);
  }
  if (e.stagger || e.fuse || e.gather || e.windup || e.charge || (e.swing > .14 && !e.battering)) return false;
  if (e.call && (g.hiding || g.decoy)) stopBorrowed(e);
  if (pull) return false;
  if (g.hiding || g.decoy || liveFuel.length) {
    if (g.hiding || (g.decoy && lure(e, d)) || (liveFuel.length && drawToAlarm(e, d))) {
      e.leap = e.tell = 0;
      return false;
    }
  }
  const slow = survivalPace();
  const alert = director.heard > 0 && d < director.radius;
  const tracing = slow && !e.lost && !e.call && !(e.windowTime > 0) && !e.leap && !e.tell &&
    !(kind === "pemanjat" && g.y >= deckHeight - .15);
  if (tracing && followTrace(e, d, dir, dt)) return true;
  if (alert || e.wound > 0 || d < 1.46) e.sense = kind === "buta" ? 3.7 : 2.25;
  else e.sense = Math.max(0, (e.sense || 0) - dt);
  if (kind === "buta" && !e.sense && g.runMode !== "horde") {
    if (!e.intro && d < 9) {
      e.intro = true;
      terrorHint("Blind One · stay still or sneak");
    }
    e.listening = 1;
    return terrorWait(e, dt, e.yaw + Math.sin(elapsed * 1.8 + e.phase) * 0.11);
  }
  e.listening = 0;
  if (!e.sense && g.runMode !== "horde" && g.sneak && d > 1.46 && kind !== "pemburu") {
    const light = g.lamp && Math.abs(angleDiff(g.yaw, dir)) < 0.62;
    if ((!g.lamp && Math.cos(dir - e.yaw) < -0.25) || d > (light ? 13 : 4) || !terrorClear(e, d))
      return terrorWait(e, dt, null);
  }
  if (e.windowTime > 0 && !e.wound) {
    e.windowTime -= dt;
    e.pound = 0.47 + 0.18 * Math.sin(elapsed * 4);
    return terrorWait(e, dt, dir);
  }
  if (!e.lost && e.floor < 0.4 && g.y < 1.5 && d < 14 && batterGate(e, d, dt, dir)) return true;
  if (!kind) return false;
  e.trick = Math.max(0, e.trick - dt);
  if (kind === "pengintai") {
    const seen = Math.abs(angleDiff(g.yaw, dir)) < 0.64 && d < 20 && terrorClear(e, d);
    if (seen && d > 2.17 && !e.wound) {
      if (!e.frozen) {
        e.frozen = true;
        stalkerSound(e, "stalker", 0.49, 0.73, 0.55);
        terrorHint("Stalker · keep it in sight");
      }
      return terrorWait(e, dt, dir);
    }
    e.frozen = false;
    e.speed = e.basePace * (seen ? 0.87 : slow ? 1.12 : 1.49);
  }
  if (
    kind === "peniru" &&
    !e.trick &&
    d < 16 &&
    d > 2 &&
    !g.radio &&
    !talking &&
    !g.relay &&
    !g.broadcasts.length &&
    g.time >= g.mimicAt
  ) {
    borrowedCall(e, d);
  }
  if (e.call) {
    const previous = e.call;
    e.call = Math.max(0, e.call - dt);
    throatCatch(e, previous);
    if (!e.call) {
      if (!g.quiet) g.noise = Math.min(100, g.noise + 24);
      stalkerSound(e, "scream", 0.62, 0.85, 0.78);
      if (terrorCapacity() && !insideBase() && !g.hiding) spawn(true, 1);
      terrorHint("The Mimic called the horde!");
    } else if (d > 2) return terrorWait(e, dt, dir);
  }
  if (kind === "pemanjat" && g.y >= deckHeight - 0.15 && e.floor < 0.3) {
    const lot = roofLots.find((b) => Math.abs(b.x - g.x) < 12 && Math.abs(b.z - g.z) < 12);
    if (lot && delta(lot.ladder.x, lot.ladder.z, e) < 1.28) {
      e.ascent = { l: lot.ladder, t: 0 };
      e.yaw = PI / 2;
      stalkerSound(e, "clang", 0.6, 0.93);
      return true;
    }
    if (lot && delta(lot.ladder.x, lot.ladder.z, e) < 8) {
      const l = lot.ladder,
        dist = Math.max(0.1, delta(l.x, l.z, e));
      if (wallDist(e.x, e.z, (l.x - e.x) / dist, (l.z - e.z) / dist, dist, 0, 0.85) >= dist - 0.06)
        return terrorStride(e, dt, Math.atan2(l.x - e.x, l.z - e.z), e.speed);
    }
  }
  if (kind === "pemburu" || kind === "pemanjat") {
    if (e.wound && e.limp) {
      e.tell = e.leap = 0;
    }
    if (e.leap > 0) {
      e.leap = Math.max(0, e.leap - dt);
      if (d > 1.27) return terrorStride(e, dt, e.locked, slow ? 4.1 : kind === "pemburu" ? 10.3 : 8.7);
      e.leap = 0;
    }
    if (e.tell > 0) {
      e.tell = Math.max(0, e.tell - dt);
      if (!e.tell) {
        e.leap = 0.55;
        e.atk = 0;
      }
      return terrorWait(e, dt, e.locked);
    }
    if (!e.trick && d > 3.3 && d < 8.4 && !e.limp && terrorClear(e, d)) {
      e.tell = e.tellDuration = slow ? 1.1 : 0.62;
      e.trick = slow ? 9 : 5.6;
      e.locked = dir;
      stalkerSound(e, "roar", 0.69, kind === "pemburu" ? 0.64 : 1.32, 0.64);
      terrorHint(kind === "pemburu" ? "Hunter · dodge the charge" : "Climber · sidestep");
    }
  }
  return false;
}

// Keep special threats separated from story beats. Motion checks use actual distance
// travelled, so pushing against a solid wall does not make running footfalls.
function terrorTick(dt) {
  if (!g.field.terror || g.coldOpen) return;
  const t = director,
    f = g.field.terror;
  const pace = delta(t.x, t.z) / dt;
  t.x = g.x;
  t.z = g.z;
  const loud =
    g.noise > t.noise + 0.15 ||
    g.dash > 0 ||
    (g.fire > 0 && g.slot !== 9 && !isBlade(g.slot) && !equippedMod("silencer") && g.kick > 0);
  t.noise = g.noise;
  t.heard = Math.max(0, t.heard - dt);
  if (loud || (!t.heard && !g.sneak && pace > 1.3 && pace < 14)) {
    t.soundX = g.x;
    t.soundZ = g.z;
    t.soundFloor = g.y;
  }
  if (loud) {
    t.heard = 0.95;
    t.radius = 24;
  } else if (!t.heard && !g.sneak && pace > 1.3 && pace < 14) {
    t.heard = 0.16;
    t.radius = pace > 5.3 ? 14 : 7.5;
  }
  t.dark = Math.max(0, t.dark - dt);
  if (g.runMode === "horde" || g.runMode === "roam") return;
  t.beat -= dt;
  t.step -= dt;
  t.peek -= dt;
  t.shock -= dt;
  t.hunterIn -= dt;
  t.quiet = Math.max(0, t.quiet - dt);
  if (t.step > 0) return;
  t.step = 0.23;
  // Ascending runners from the existing roof encounter become hooked climbers.
  for (const e of enemies) if (e.ascent && !e.terror && !e.dead) terrorAlter(e, "pemanjat");
  if (g.sheltered || insideBase() || g.hiding || g.climbing || g.shock) return;
  const room = g.y < 0.35 ? roomAt(g.x, g.z) : null;
  const busy =
    g.boss ||
    g.hunt ||
    g.relay ||
    g.generator ||
    (g.zone && delta(points[g.stage].x, points[g.stage].z) < 15);
  if (busy) {
    t.beat = Math.max(5, t.beat);
    return;
  }
  if (room !== t.room) {
    t.room = room;
    if (room && t.peek <= 0 && !opt.calm) {
      t.dark = 1.6;
      g.blackout = Math.max(g.blackout, 1.7);
      play("clang", 0.18, 0.72, false, 0, -0.46, 0.37);
    }
  }
  const nightmare = g.runMode === "nightmare";
  const nearby = enemies.filter((e) => !e.dead && !e.sleep && delta(e.x, e.z) < 11).length;
  if ((g.hp < 26 && nearby > 2) || nearby > (nightmare ? 8 : 5)) {
    t.quiet = Math.max(t.quiet, 2.25);
    t.beat = Math.max(t.beat, 4.5);
  }
  if (t.quiet > 0) {
    g.spawn = Math.max(g.spawn, 1.2);
    return;
  }
  if (!terrorCapacity() || g.time < 3.5) return;
  if (opt.scares && t.shock <= 0 && !g.sneak) {
    for (let i = 0; i < remains.length; i++) {
      if (f.risen & (1 << i) || i % 3 === 1 || enemies.some(e=>e.tableau&&e.meal===i)) continue;
      const p = remains[i].position,
        d = delta(p.x, p.z);
      if (Math.abs(p.y - g.y) > 1 || d > 3.45 || d < 1.28 || collides(p.x, p.z, 0.37, g.y)) continue;
      if (wallDist(g.x, g.z, (p.x - g.x) / d, (p.z - g.z) / d, d, 0, 1.08) < d - 0.08) continue;
      const corpse = enemy(p.x, p.z, 0);
      corpse.yaw = remains[i].rotation.y;
      corpse.sleep = 0.995;
      corpse.deathClock = elapsed;
      corpse.floor = p.y - 0.01;
      corpse.atk = 0.57;
      f.risen |= 1 << i;
      for (const m of remains[i].children) m.visible = false;
      stalkerSound(corpse, "stalker", 0.86, 0.87, 0.91);
      t.shock = 16;
      t.beat = Math.max(t.beat, 4);
      return;
    }
  }
  if (g.y > 1 || room?.district === "mrt") return;
  if (t.peek <= 0 && opt.scares && !g.sneak) {
    for (const a of gates) {
      if (!a.glass || a.open || f.windows[a.b.id]) continue;
      const dz = g.z - a.z,
        dx = g.x - a.x;
      if (
        Math.abs(dx) > 4 ||
        Math.abs(dz) > 10 ||
        Math.abs(dz) < 2.8 ||
        Math.abs(angleDiff(g.yaw, Math.atan2(dx, dz))) > 0.51
      )
        continue;
      const z = a.z - Math.sign(dz) * 0.88;
      const d = Math.hypot(dx, g.z - z);
      if (
        collides(a.x, z, 0.48) ||
        wallDist(g.x, g.z, -dx / d, (z - g.z) / d, d, 0, 1.3, null, a.wall) < d - 0.04
      )
        continue;
      const watcher = terrorSpawn("peniru", a.x, z);
      watcher.windowTime = 2.45;
      watcher.trick = 1.8;
      f.windows[a.b.id] = 1;
      stalkerSound(watcher, "knock", 0.85, 0.76);
      t.peek = 35;
      t.beat = Math.max(5, t.beat);
      t.shock = 8;
      return;
    }
  }
  if (t.beat > 0) return;
  t.beat = 1.65;
  const slow = survivalPace();
  if (slow && (room || g.sneak || nearby >= 2 || delta(t.encounterX, t.encounterZ) < 32)) return;
  const active = enemies.filter((e) => e.terror && !e.dead);
  if (active.length >= (nightmare ? 5 : slow ? 2 : 3)) return;
  if (!active.some((e) => e.nestKey)) {
    for (const site of t.sites) {
      if (f.nests[site.key] === 0) continue;
      const d = delta(site.x, site.z);
      if (d < 12 || d > 29 || flow[cell(site.x, site.z)] > 23) continue;
      const nest = terrorSpawn("sarang", site.x, site.z);
      nest.nestKey = site.key;
      nest.hp = f.nests[site.key] || nest.max;
      t.encounterX = g.x;
      t.encounterZ = g.z;
      t.beat = nightmare ? 5 : slow ? 24 : 9;
      return;
    }
  }
  const index = f.beat % 6;
  const kind =
    !f.hunterDown &&
    t.hunterIn <= 0 &&
    !active.some((e) => e.persistentHunter) &&
    (f.hunter || g.time > (nightmare ? 27 : 72) || g.stage >= 3)
      ? "pemburu"
      : ["pengintai", "buta", "peniru", "pemanjat", "pengintai", "buta"][index];
  const behind = kind === "pengintai" && opt.scares && !g.sneak;
  for (let i = 0; i < 15; i++) {
    const yaw = g.yaw + (behind ? PI + (rnd() - 0.5) * 1.7 : (i % 2 ? 1 : -1) * (1.04 + rnd() * 1.8));
    const d = (behind ? (slow ? 9 : 5.5) : kind === "pemburu" ? 17 : 10) + rnd() * 6;
    const x = g.x - Math.sin(yaw) * d,
      z = g.z - Math.cos(yaw) * d;
    if (
      Math.abs(x) > 245 ||
      Math.abs(z) > 245 ||
      collides(x, z, 0.72) ||
      flow[cell(x, z)] > 22 ||
      enemies.some((e) => delta(x, z, e) < 1.44)
    )
      continue;
    if (behind && wallDist(g.x, g.z, (x - g.x) / d, (z - g.z) / d, d, 0, 1.13) < d - 0.1) continue;
    const e = terrorSpawn(kind, x, z);
    if (behind) {
      e.stagger = 0.69;
      stalkerSound(e, "steps", 0.82, 0.68, 0.54);
      stalkerSound(e, "stalker", 0.62, 0.81, 0.57);
      t.shock = 9;
    }
    if (kind === "pemburu") {
      e.persistentHunter = true;
      e.hp = f.hunter || e.max;
      f.hunter = e.hp;
      t.hunterIn = 25;
      play("titan", 0.62, 0.76);
      terrorHint("Hunter · shoot its legs before it charges");
    }
    f.beat++;
    t.encounterX = g.x;
    t.encounterZ = g.z;
    t.beat = (nightmare ? 7 : slow ? 27 : 12) + rnd() * 7 + (g.sneak ? 5 : 0);
    return;
  }
  // No valid unseen approach from this room. Try a different tactic next beat.
  if (behind) f.beat++;
}
function terrorVisual(time) {
  // Drive the existing indoor light, without adding a shadow or shader pass.
  if (director.dark > 0 && !opt.calm && indoorLamp) {
    indoorLamp.color.setHex(0xff6226);
    indoorLamp.intensity = 9 + 7 * Math.sin(time * 5);
  }
}
