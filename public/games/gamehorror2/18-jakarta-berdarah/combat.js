"use strict";
const blades = [
  {
    name: "Tactical Knife",
    delay: 0.315,
    wind: 0.085,
    damage: 102,
    range: 2.24,
    arc: 0.76,
    cost: 0,
    push: 0.28,
    targets: 1,
  },
  {
    name: "Sword",
    delay: 0.59,
    wind: 0.205,
    damage: 146,
    range: 3.38,
    arc: 1.46,
    cost: 12,
    push: 0.64,
    targets: 6,
  },
  {
    name: "Fire Axe",
    delay: 0.86,
    wind: 0.32,
    damage: 318,
    range: 2.76,
    arc: 0.8,
    cost: 19,
    push: 0.85,
    targets: 2,
  },
];
function slash() {
  if (g.slash || g.fire > (g.slot >= 6 ? 0 : 0.2) || g.guard) return;
  const index = isBlade(g.slot) ? g.slot - 6 : 0,
    w = blades[index];
  if (g.stamina < w.cost) {
    if (!g.message) note("Low stamina", 0.65);
    return;
  }
  g.stamina -= w.cost;
  g.edge = index;
  g.slash = w.delay;
  g.fire = w.delay;
  g.contact = w.wind;
  g.reverse = index === 1 && !g.reverse;
  play(
    index ? "saber" : "blade",
    index ? 0.47 : 0.37,
    [1.18, 1.04, 0.69][index],
    false,
    0,
    g.reverse ? -0.32 : 0.32,
  );
}
function impact() {
  const index = g.edge,
    w = blades[index],
    hits = [];
  for (let e of enemies) {
    if (e.dead) continue;
    const d = Math.max(0.01, delta(e.x, e.z)),
      a = Math.abs(angleDiff(Math.atan2(g.x - e.x, g.z - e.z), g.yaw));
    if (
      Math.abs(g.y - e.floor) > 1.74 ||
      d > w.range + (e.type >= 3 ? 0.65 : 0) ||
      a > w.arc ||
      wallDist(g.x, g.z, (e.x - g.x) / d, (e.z - g.z) / d, d, 0, 1.1 + g.y) < d - 0.1
    )
      continue;
    hits.push({ e, d, score: d + a });
  }
  if (!hits.length) return hitGlass(w.range);
  hits.sort((a, b) => a.score - b.score);
  play("thump", index === 2 ? 0.89 : 0.58, [1.3, 1, 0.78][index]);
  g.impact = elapsed + 0.14;
  g.kick = 0.34;
  for (const { e, d } of hits.slice(0, w.targets)) {
    strike(
      e,
      counterHit(e,w.damage),
      false,
      index === 2 || (!index && kit().tool === 3),
      index + 6,
      index === 2 ? 1.45 : 1.27,
      g.reverse ? -0.18 : 0.18,
    );
    if (e.type >= 3 || e.dead) continue;
    e.stagger = [0.2, 0.34, 0.53][index];
  }
}
const guardTime = 0.46;
function guard() {
  if (g.guardCD || g.slash) return;
  g.guard = guardTime;
  g.guardCD = 1.04;
  play("blade", 0.3, 1.34);
}
// The claw crosses a short corridor in front of the planted foot. The same
// envelope drives damage, the parry prompt and the last-frame dodge.
function clawPath(e, d, dx, dz) {
  return Math.abs(e.floor - g.y) < (e.type >= 3 ? 2.6 : 1.45) &&
    wallDist(e.x, e.z, dx / d, dz / d, d, 0, e.floor + 0.48) >= d - 0.1;
}
function clawContact(e, d, dir) {
  const angle = angleDiff(dir, e.attackAngle);
  if (e.type >= 3) return d < (e.type === 4 ? 2.02 : 2.7) && Math.abs(angle) < 1.19;
  const width = e.type === 2 ? .78 : e.type === 1 ? .55 : .66;
  const length = e.type === 2 ? 1.55 : 1.45;
  return Math.abs(angle) < .95 && d < length && Math.abs(d * Math.sin(angle)) < width;
}
// The foot is planted. Resolve the earliest actual hit, even in a crowd.
// Test the cheap reach and angle gates before doing a cover trace.
function incomingClaw(maxAngle, limit = Infinity) {
  if (state !== "play" || g.shock || g.hiding || g.climbing) return null;
  let first = null;
  for (const e of enemies) {
    if (!(e.windup > 0) || e.windup > limit || e.dead || e.stagger || e.warning > 0 || e.charge > 0)
      continue;
    const dx = g.x - e.x, dz = g.z - e.z;
    const dir = Math.atan2(dx, dz), d = Math.max(.001, delta(e.x, e.z));
    if (Math.abs(angleDiff(g.yaw, dir)) > maxAngle || !clawContact(e, d, dir) ||
        !clawPath(e, d, dx, dz)) continue;
    first = e;
    limit = e.windup;
  }
  return first;
}
function interruptClaw(e) {
  if (!e.windup) return;
  e.cutPose = 1 - e.windup / e.windTime;
  e.cutTime = .16;
  e.windup = 0;
  e.atk = Math.max(e.atk, .5);
}
function parry(e, dir) {
  if (!g.guard || Math.abs(angleDiff(g.yaw, dir)) > 1.44 || e.charge > 0) return false;
  const precise = g.guard >= .30;
  // Keep both hands at contact as the timers reset. The rigs unwind from
  // this pose independently of the immediate right to counterattack.
  g.deflection = e.deflection = { at: elapsed, side: e.hand, height: Math.min(1, g.guard * 10) };
  e.cutPose = 1;
  e.cutTime = .16;
  g.safe = Math.max(g.safe, 0.36);
  g.guard = g.guardCD = 0;
  g.stamina = Math.min(100, g.stamina + 28);
  play("clang", 0.68, 1.12);
  strike(e, 155, false, true, 9);
  if (!e.dead) e.stagger = 0.52;
  if (precise && !e.dead) {
    e.openUntil = g.counterEnd = elapsed + 1.05;
    g.hold = Math.max(g.hold, .11);
    pulsePad(.28,.55,82);
    note("Perfect parry · strike back", 1);
  } else note("Parry  /  +28 stamina", 1);
  return true;
}
// Specials share base locomotion rigs. Look IDs 6–8 are never boss IDs.
function mutation() {
  const r = rnd();
  return g.stage >= 1 && r < 0.095
    ? 6
    : g.stage >= 2 && r < 0.175
      ? 7
      : g.stage >= 3 && r < 0.25
        ? 8
        : 0;
}
const patches = [];
function initAcid() {
  const ring = new T.RingGeometry(2.29, 2.4, 36),
    disk = new T.CircleGeometry(2.36, 36);
  for (let i = 0; i < 5; i++) {
    const model = group(scene);
    for (let geo of [disk, ring]) {
      let m = new T.Mesh(
        geo,
        new T.MeshBasicMaterial({ color: 0xb9f750, transparent: true, depthWrite: false }),
      );
      model.add(m);
      m.rotation.x = -PI / 2;
    }
    model.visible = false;
    const glob = group(model);
    for (let j = 0; j < 4; j++) {
      const size = 0.29 - j * 0.057;
      mesh(
        glob,
        new T.IcosahedronGeometry(0.5, 0),
        j === 0 ? "!#e5ff7b" : "!#84d232",
        (j % 2) * 0.046,
        -0.016 * j,
        -j * 0.18,
        size,
        size,
        size * 1.5,
      );
    }
    batch(glob);
    glob.visible = false;
    patches.push({ model, glob, life: 0 });
  }
}
function spit(p, e, x = g.x, z = g.z, height = g.room ? .2 : .057) {
  p.startX = e.x - x;
  p.startZ = e.z - z;
  p.startY = 1.48 + e.floor;
  p.glob.visible = true;
  p.glob.position.set(p.startX, p.startY, p.startZ);
  p.glob.rotation.y = Math.atan2(-p.startX, -p.startZ);
  p.life = 4.5;
  p.x = x;
  p.z = z;
  p.model.position.set(x, height, z);
  p.model.visible = true;
  p.model.children[0].material.opacity = 0.06;
  p.model.children[1].material.opacity = 0.94;
  play("acid", 0.64, 0.83);
  note("ACID  /  DODGE!", 1);
}
function specialAI(e, d, dir, clear, dt) {
  if (e.look === 6) {
    if (e.gather > 0) {
      e.gather = Math.max(0, e.gather - dt);
      if (e.stagger || g.hiding || g.sheltered) {
        e.gather = 0;
        e.special = 2.5;
      } else if (!e.gather) {
        const p = patches.find(p => !p.life);
        const x = e.acidX - e.x, z = e.acidZ - e.z, r = Math.max(.01, Math.hypot(x, z));
        // Aim is committed before release. A closing shutter can still stop it.
        if (p && wallDist(e.x, e.z, x / r, z / r, r, 0, e.floor + 1.17) > r - .05) {
          spit(p, e, e.acidX, e.acidZ, e.acidHeight);
          e.spitting = .48;
          e.stagger = .48;
        }
        e.special = 6.8;
      }
    } else if (clear && d < 15 && d > 3 && !e.stagger && !e.swing && !e.windup &&
      !g.hiding && !g.sheltered && (e.special -= dt) <= 0 && patches.some(p => !p.life)) {
      e.gather = e.gatherDuration = survivalPace() ? .66 : .38;
      e.acidX = g.x;
      e.acidZ = g.z;
      e.acidHeight = g.room ? .2 : .057;
      e.acidYaw = dir;
      threatClip(e, ["acid", 0, .43, .71], .47, 0, 0, 1);
    }
  }
  if (e.look === 7) {
    if (!e.fuse && d < 3.15 && clear) {
      e.fuse = 1.08;
      play("acid", 0.65, 1.56, false, 0, Math.sin(g.yaw - dir));
      note("EXPLODER  /  BACK UP!", 1);
    }
    if (e.fuse) {
      e.fuse -= dt;
      e.stagger = 0.15;
      if (e.fuse <= 0) strike(e, 999, false);
    }
  }
}
function detonate(e) {
  // Mark dead before the blast so a chain cannot hit the same carrier twice.
  const d = Math.max(0.01, delta(e.x, e.z));
  if (
    Math.abs(e.floor - g.y) < 2.4 &&
    d < 4.2 &&
    wallDist(e.x, e.z, (g.x - e.x) / d, (g.z - e.z) / d, d) >= d - 0.1
  )
    hurt(34 - 4 * d, Math.atan2(g.x - e.x, g.z - e.z), "burst");
  blast(e.x, e.z, 242, e.floor);
}
function combatStep(dt) {
  if (g.contact > 0 && (g.contact -= dt) <= 0) impact();
  if (g.knocks && (g.nextKnock -= dt) <= 0) {
    play("knock", 0.85, g.convoy ? 1.06 : 0.93);
    g.knocks--;
    g.nextKnock = 0.37;
  }
  for (const p of patches) {
    if (!p.life) continue;
    const before = p.life;
    p.life = Math.max(0, p.life - dt);
    p.model.visible = p.life > 0;
    const active = p.life <= 3.22;
    p.model.children[0].material.opacity = active ? 0.34 * Math.min(1, p.life) : 0.1;
    p.model.children[1].material.opacity = active ? 0.74 : 0.58 + Math.sin(p.life * 17) * 0.4;
    if (!active) {
      const u = clamp((4.5 - p.life - 0.14) / 1.14, 0, 1);
      const y = p.startY * (1 - u) + 4.5 * u * (1 - u);
      p.glob.position.set(p.startX * (1 - u), y, p.startZ * (1 - u));
    } else if (before > 3.22) {
      p.glob.visible = false;
      play("acid", 0.38, 1.18, false, 0.18);
      for (let j = 0; j < 9 && particles.length < 95; j++) {
        const a = j * 2.4;
        particles.push({
          pos: new V(p.x, p.model.position.y + 0.1, p.z),
          color: 0xaff03d,
          size: 1.2,
          v: new V(Math.sin(a) * 3, 2 + (j % 4), Math.cos(a) * 3),
          life: 0.45,
        });
      }
    }
    if (g.y < 0.67 && p.life > 0 && active && delta(p.x, p.z) < 2.4) {
      const r = Math.max(0.001, delta(p.x, p.z));
      if (wallDist(p.x, p.z, (g.x - p.x) / r, (g.z - p.z) / r, r, 0, 0.33) >= r - 0.05)
        hurt(9, Math.atan2(g.x - p.x, g.z - p.z), "acid");
    }
  }
  g.noise = Math.max(0, g.noise - (kit().reply === "quiet" ? 6 : 4.8) * dt);
  if (g.noise >= 99 && g.quiet === 0) {
    g.noise = 0;
    g.quiet = 17;
    note("The noise drew a horde", 2);
    play("roar", 0.58, 0.73, false, 0, -0.73);
    for (let k = 0; k < 3; k++) spawn(false, k === 0 ? 1 : 0);
  }
}

// The pocket recorder plays the siblings' signal. Enemies need a free path to it.
let recorder;
function buildRecorder() {
  const m = (recorder = group(scene));
  box(m, 0x292e30, 0, 0.19, 0, 0.27, 0.36, 0.18);
  box(m, "!#45ffea", 0, 0.315, 0, 0.28, 0.074, 0.2);
  const pulse = new T.Mesh(
    new T.RingGeometry(0.91, 1, 30),
    new T.MeshBasicMaterial({ color: 0x5bfff0, transparent: true, depthWrite: false }),
  );
  pulse.rotation.x = -PI / 2;
  pulse.position.y = 0.042;
  m.add(pulse);
  m.visible = false;
}
function decoy() {
  if (state !== "play" || g.hiding || g.climbing) return;
  if (g.decoyCD || g.knocks) return note("Lure not ready", 1);
  const dx = -Math.sin(g.yaw),
    dz = -Math.cos(g.yaw);
  const d = wallDist(g.x, g.z, dx, dz, 12, 0, 0.38) - 0.56;
  if (d < 2) return note("Not enough room", 1);
  let x = g.x + dx * d,
    z = g.z + dz * d;
  if (collides(x, z, 0.15) || Math.max(Math.abs(x), Math.abs(z)) > 248)
    return note("Aim at the street", 1);
  recorder.position.set(x, roomAt(x, z) ? 0.17 : 0, z);
  recorder.visible = true;
  g.decoy = g.lureDuration = slipCount() >= 2 ? 7 : 5;
  g.decoyCD = g.field.quests[2] === 2 ? 12 : 23;
  play("radiofx", 0.72, 1.14);
  note("Lure active  /  " + g.decoy + "s", 1);
}
function decoyStep(dt) {
  if (!g.decoy) return;
  const prev = g.decoy;
  g.decoy = Math.max(0, prev - dt);
  const ring = recorder.children[2],
    p = recorder.position;
  recorder.visible = g.decoy > 0;
  const duration = g.lureDuration || 5;
  const f = (duration - g.decoy) % 1.6;
  ring.scale.setScalar(0.3 + f * 1.9);
  ring.material.opacity = 0.84 - f * 0.5;
  if ((duration - prev) % 1.6 > f || prev === duration || (f >= 0.32 && f - dt < 0.32 && prev > 0.31)) {
    play("knock", 0.65, 1.26, false, 0, Math.sin(g.yaw - Math.atan2(g.x - p.x, g.z - p.z)));
  }
}
function lure(e, d) {
  if (!g.decoy || e.type >= 3 || e.fuse || d < 1.67 || e.stagger || e.wound > 0) return false;
  return soundRoute(e,recorder.position,16);
}
function soundRoute(e,p,radius) {
  const range=Math.max(.01,delta(p.x,p.z,e));
  if(range>radius)return false;
  const dx = (p.x - e.x) / range,
    dz = (p.z - e.z) / range;
  if (wallDist(e.x, e.z, dx, dz, range, 0, 0.48) < range - 0.1) return false;
  return { dir: Math.atan2(dx, dz), range };
}

// One impulse drives the flinch, knockback and particle direction. All particles share one draw.
function wound(e, power, head, source, y, side, originX, originZ) {
  const d = Math.max(0.01, delta(originX, originZ, e)),
    dx = (e.x - originX) / d,
    dz = (e.z - originZ) / d;
  const lethal = e.hp <= 0,
    armored = e.armor > 0 && !head,
    leg = y < 0.87,
    melee = source >= 6 && source <= 9;
  const heavy = head || power >= 125 || source === 1 || source === 5;
  const scale = e.model.scale.x,
    force = (armored ? 0.24 : heavy ? 1 : 0.58) / scale;
  const sign = side ? Math.sign(side) : rnd() < 0.5 ? -1 : 1;
  e.headHit = head;
  e.heavyHit = heavy;
  e.hitSide = sign;
  const fromBack=dx*Math.sin(e.yaw)+dz*Math.cos(e.yaw);
  e.fallDir = leg || fromBack>.12 ? -1 : 1;
  e.fallRoll = clamp((dx*Math.cos(e.yaw)-dz*Math.sin(e.yaw))*.81-sign*.18,-.88,.88);
  if(!head&&!armored&&e.type<3&&power>=22&&y>1.21&&y<1.55&&Math.abs(side)>.145){
    e.badArm=fromBack>0?-sign:sign;
    e.stagger=Math.max(e.stagger,.28);
  }
  e.flinch = Math.min(1, force + 0.21);
  if (leg && e.type < 3 && !armored) {
    // Transform the lateral hit into the rig's coordinates, even for a rear shot.
    if (!e.crippled) e.badLeg = (dx * Math.sin(e.yaw) + dz * Math.cos(e.yaw)) > 0 ? -sign : sign;
    if (!lethal) {
      e.limp = 1.05;
      e.stagger = Math.max(e.stagger, .32);
      e.buckle = .51;
    }
  }
  if (!armored) {
    if (head) e.skullCut = true;
    else if (!leg) e.chestCut = true;
  }
  const impulse = lethal
    ? heavy
      ? 8.8
      : 4.7
    : melee
      ? source === 9
        ? 8.7
        : blades[source - 6].push * 11
      : source === 1
        ? 2.1
        : 1.65;
  let push = impulse * force * (e.type >= 3 && !lethal ? 0 : 1);
  const off = source === 7 ? (g.reverse ? -0.6 : 0.6) : sign * 0.14;
  e.pushX = clamp(e.pushX * 0.33 + (dx + dz * off) * push, -10, 10);
  e.pushZ = clamp(e.pushZ * 0.33 + (dz - dx * off) * push, -10, 10);
  const kick = armored ? 0.16 : lethal ? 1 : heavy ? 0.62 : 0.37;
  if (kick >= g.punch) {
    g.punch = kick;
    g.punchSide = sign;
  }
  if (melee || (lethal && heavy))
    g.hold = Math.max(g.hold, source === 8 ? 0.064 : source === 7 ? 0.039 : 0.029);
  g.killHit = lethal;
  if (!armored && lethal && d < 3.65 && (melee || heavy)) spatter(g.reverse && melee ? -1 : sign);
  const hitX = e.x - dx * scale * 0.21 + dz * side * 0.56;
  const hitZ = e.z - dz * scale * 0.21 - dx * side * 0.56;
  const hitY = e.floor + scale * clamp(y, 0.12, 1.82);
  const count = armored ? 6 : lethal ? (head ? 19 : 16) : heavy ? 11 : 6;
  for (let j = 0; j < count && particles.length < (mobile ? 64 : 92); j++) {
    const speed = (0.26 + rnd()) * (heavy ? 5 : 3.2);
    const spread = (rnd() - 0.5) * 4 + off * (melee ? 5 : 1);
    const forward = speed * (armored ? -0.67 : melee ? 0.32 : j % 4 ? 1 : -0.45);
    const up = rnd() * (heavy ? 5 : 3.6) - (source === 8 ? 2 : 0.95);
    particles.push({
      pos: new V(hitX, hitY, hitZ),
      v: new V(dx * forward + dz * spread, up, dz * forward - dx * spread),
      color: armored
        ? j % 2
          ? 0xffd27a
          : 0xfff9e2
        : j % 4 === 0
          ? 0xba2419
          : j % 3
            ? 0x51050a
            : 0x800914,
      size: (armored ? 0.22 : 0.31 + rnd() * 0.54) * (heavy ? 1.1 : 0.83),
      life: armored ? 0.17 + rnd() * 0.1 : 0.26 + rnd() * 0.32,
      drop: true,
      floor: e.floor + 0.045,
    });
  }
  // Wet ground trails mark the direction of impact without a persistent decal per bullet.
  if (!armored && (lethal || heavy || melee)) {
    const stain = marks[g.stain++ % marks.length];
    stain.visible = true;
    const data = stain.userData;
    data.start = elapsed;
    data.until = elapsed + (lethal ? 14 : 4);
    data.width = (lethal ? 1.34 : 0.42) * scale;
    data.depth = (lethal ? 2.18 : 1.21) * scale;
    const offset = lethal ? 0.62 : 0.28;
    stain.position.set(e.x + dx * offset, e.floor + 0.047 + (g.stain % 4) * 0.001, e.z + dz * offset);
    stain.rotation.z = Math.atan2(dx, -dz) + rnd() * 0.37;
  }
}

// Draw droplets only on contact. Leave the reticle and the attack tell clear.
function spatter(side) {
  if (opt.calm || g.spray > 0.51) return;
  const c = $("spray").getContext("2d");
  c.clearRect(0, 0, 640, 360);
  for (let i = 0; i < 76; i++) {
    const angle = (rnd() - 0.5) * 2.74;
    const r = 0.47 + rnd() * 0.66;
    const dx = Math.cos(angle) * side,
      dy = Math.sin(angle);
    const x = 320 + dx * r * 336,
      y = 180 + dy * r * 197;
    const size = 0.6 + Math.pow(rnd(), 3) * 5;
    c.beginPath();
    c.ellipse(x, y, size * (1.2 + 1.87 * rnd()), size, Math.atan2(dy, dx), 0, 2 * PI);
    c.fillStyle = i % 4 ? "#63030ada" : "#a10d15cc";
    c.fill();
    c.fillStyle = "#ffd2a25c";
    c.fillRect(x - 1, y - size * 0.6, size * 0.77, 0.74);
  }
  g.spray = 0.65;
}
