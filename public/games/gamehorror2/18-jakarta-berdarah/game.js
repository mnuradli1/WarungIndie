"use strict";
const weapons = [
  { name: "SS-2", size: 30, delay: 0.112, reload: 1.55, damage: 41, shots: 1, rate: 1 },
  { name: "12-Gauge Pump", size: 7, delay: 0.68, reload: 2.04, damage: 35, shots: 8, rate: 0.69 },
  { name: "Pistol", size: 14, delay: 0.239, reload: 1.19, damage: 46, shots: 1, rate: 1.17 },
  { name: "SMG-9", size: 42, delay: 0.071, reload: 1.34, damage: 28, shots: 1, rate: 1.1 },
  { name: "Rajawali • DMR", size: 9, delay: 0.51, reload: 1.73, damage: 152, shots: 1, rate: 0.9 },
  { name: "40 mm Launcher", size: 3, delay: 0.84, reload: 2.34, damage: 265, shots: 1, rate: 0.72 },
  ...blades,
  { name: "Silent Bow", size: 1, delay: 0.48, reload: 0.84, damage: 226, shots: 1, rate: 1.04 },
  { name: "Arc Rifle", size: 6, delay: 0.62, reload: 1.95, damage: 122, shots: 1, rate: 1.1 },
];
const weaponRoles = [
  "Automatic rifle",
  "Load shells • Fire to interrupt",
  "Infinite reserve ammo",
  "High rate of fire",
  "Pierces enemies",
  "Stay at least 4 m back",
  "Quick stab • 0 stamina",
  "Sweep 6 foes • 12 stamina",
  "Break armor • 19 stamina",
  "Silent shots",
  "Chain lightning • 5 targets",
];
const isBlade = (i) => i >= 6 && i <= 8;
function available(i) {
  return i < 9 || (i === 9 ? g.field.quests[0] > 0 : g.field.coil);
}
function cycleWeapon(direction = 1) {
  let i = g.slot;
  do {
    i = (i + weapons.length + direction) % weapons.length;
  } while (!available(i));
  return i;
}
function armory() {
  if (state !== "play") return;
  state = "paused";
  suspend();
  const rows = weapons
    .map(
      (w, i) =>
        '<button data-slot="' +
        i +
        '" class="' +
        (i === g.slot ? "current" : "") +
        '"><span>' +
        (i < 9 ? "" + (i + 1) : i === 9 ? "0" : "V") +
        "</span>" + weaponPrint(i) + "<div>" +
        w.name +
        "<small>" +
        (available(i) ? weaponRoles[i]+(kit().mods[i]?" · Installed mods "+Object.keys(kit().mods[i]).length:"") : i === 9 ? "Meet Bayu" : "Search 3 buildings") +
        "</small></div><b>" +
        (!available(i)
          ? "Locked"
          : isBlade(i)
            ? w.range.toFixed(1) + " m"
            : g.ammo[i] + " / " + (i === 2 ? "∞" : g.reserve[i])) +
        "</b></button>",
    )
    .join("");
  dialog("armory", "Raka’s kit", "Weapon locker   /   Select a weapon", '<div class="rackLegend">Choose a weapon <b>Loaded / Reserve</b></div><div id="rack">' + rows + "</div>", []);
  $("rack").onclick = (ev) => {
    let item = ev.target.closest("button");
    if (item) {
      if (!available(+item.dataset.slot) && +item.dataset.slot === 9) {
        ledger();
        return;
      }
      if(!available(+item.dataset.slot)){
        $("panel").querySelector(".rackLegend").textContent="Arc Rifle · Search 3 buildings, then craft in a searched room.";
        return;
      }
      swap(+item.dataset.slot);
      resumeGame();
    }
  };
}
$("ammo").onclick = weaponDial;
const keys = new Set(),
  pointers = new Map(),
  joy = { x: 0, y: 0 };
let g,
  enemies = [],
  loot = [],
  particles = [],
  shooting = false,
  aiming = false,
  elapsed = 0,
  prev = 0,
  wasLocked = false;
const delta = (x, z, o = g) => Math.hypot(x - o.x, z - o.z);
const angleDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const level = () => [0.68, 1, 1.31][g.mode];
const bins = new Map(),
  empty = [];
function bin(x, z) {
  return Math.floor(x / 12) + Math.floor(z / 12) * 64;
}
function indexWalls() {
  for (let b of walls)
    for (let x = Math.floor((b.l - 1) / 12); x <= Math.floor((b.r + 1) / 12); x++)
      for (let z = Math.floor((b.t - 1) / 12); z <= Math.floor((b.b + 1) / 12); z++) {
        let key = x + 64 * z;
        if (!bins.has(key)) bins.set(key, []);
        bins.get(key).push(b);
      }
}
function collides(x, z, r, height = 0) {
  if (inVan(x, z, r)) return true;
  for (let b of bins.get(bin(x, z)) || empty)
    if (
      b.h > height + 0.002 &&
      (!b.base || height + 1.84 > b.base) &&
      x + r > b.l &&
      x - r < b.r &&
      z + r > b.t &&
      z - r < b.b
    )
      return true;
  return false;
}
function move(o, dx, dz, r) {
  const height = o === g ? g.y : o.floor || 0;
  if (!collides(o.x + dx, o.z, r, height)) o.x += dx;
  if (!collides(o.x, o.z + dz, r, height)) o.z += dz;
}
function wallDist(x, z, dx, dz, max, dy = 0, y = 1.56, trace = null, ignore = null, targetWall = null) {
  if (trace) trace.wall = null;
  let ix = 1 / (dx || 1e-8),
    iz = 1 / (dz || 1e-8);
  const endX = x + dx * max,
    endZ = z + dz * max;
  for (let i = Math.floor(Math.min(x, endX) / 12); i <= Math.floor(Math.max(x, endX) / 12); i++)
    for (let j = Math.floor(Math.min(z, endZ) / 12); j <= Math.floor(Math.max(z, endZ) / 12); j++)
      for (let b of bins.get(i + 64 * j) || empty) {
        if (b === ignore || b === targetWall || b.h < 0) continue;
        let a = (b.l - x) * ix,
          c = (b.r - x) * ix,
          d = (b.t - z) * iz,
          e = (b.b - z) * iz;
        let start = Math.max(0, Math.min(a, c), Math.min(d, e)),
          end = Math.min(Math.max(a, c), Math.max(d, e), max);
        if (start > end) continue;
        const lower = b.base || 0;
        if (!dy) {
          if (y <= b.h && y >= lower) {
            max = start;
            if (trace) trace.wall = b;
          }
          continue;
        }
        const entry = ((dy < 0 ? b.h : lower) - y) / dy,
          leave = ((dy < 0 ? lower : b.h) - y) / dy;
        if (Math.max(start, entry) <= Math.min(end, leave)) {
          max = Math.max(start, entry);
          if (trace) trace.wall = b;
        }
      }
  return max;
}
// A shared distance field lets the horde route around vehicles and entire city blocks.
const N = 251,
  cells = N * N,
  blocked = new Uint8Array(cells),
  flow = new Int32Array(cells),
  queue = new Int32Array(cells);
let lastCell = -1,
  pathCells = [];
function plotRoute() {
  g.turn = null;
  g.routeGoal = g.relay || travelTarget();
  pathCells = routeTo(g.routeGoal);
}
function routeTo(dest) {
  const route = [];
  let i = cell(dest.x, dest.z);
  // A person can stand beside a counter whose nearest 2 m cell is blocked.
  if (flow[i] >= 1e6) {
    const center = i;
    let distance = 2.53;
    for (const offset of [-1, 1, N, -N, N + 1, N - 1, 1 - N, -1 - N]) {
      const k = center + offset;
      if (flow[k] >= 1e6) continue;
      const dx = ((k % N) - 125) * 2 - dest.x,
        dz = (Math.floor(k / N) - 125) * 2 - dest.z,
        d = Math.hypot(dx, dz);
      if (d >= distance || wallDist(dest.x, dest.z, dx / d, dz / d, d, 0, 1.48) < d - 0.02) continue;
      i = k;
      distance = d;
    }
    if (i === center) return route;
  }
  for (let n = 0; n < cells; n++) {
    route.push([((i % N) - 125) * 2, (Math.floor(i / N) - 125) * 2]);
    if (!flow[i]) break;
    let next = i;
    for (let k of [1, -1, N, -N]) {
      if (flow[i + k] < flow[next]) next = i + k;
    }
    if (next === i) break;
    i = next;
  }
  return route;
}
const cell = (x, z) => Math.round(x * 0.5) + 125 + (Math.round(z * 0.5) + 125) * N;
function initField() {
  indexWalls();
  for (let i = 0; i < cells; i++)
    blocked[i] = collides(((i % N) - 125) * 2, (Math.floor(i / N) - 125) * 2, 0.69) ? 1 : 0;
}
function field() {
  let start = cell(g.x, g.z);
  if (blocked[start]) {
    for (let k of [-1, 1, N, -N, N - 1, N + 1, -N + 1, -N - 1])
      if (blocked[start + k] === 0) {
        start += k;
        break;
      }
  }
  if (start === lastCell) {
    if (g.routeGoal !== (g.relay || travelTarget())) plotRoute();
    return;
  }
  lastCell = start;
  flow.fill(1e6);
  queue[0] = start;
  flow[start] = 0;
  let end = 1;
  // Each walkable cell enters the queue once. Avoid creating an array per visited tile.
  for (let i = 0; i < end; i++) {
    const u = queue[i],
      cost = flow[u] + 1,
      col = u % N;
    if (col && !blocked[u - 1] && flow[u - 1] === 1e6) {
      flow[u - 1] = cost;
      queue[end++] = u - 1;
    }
    if (col < N - 1 && !blocked[u + 1] && flow[u + 1] === 1e6) {
      flow[u + 1] = cost;
      queue[end++] = u + 1;
    }
    if (u >= N && !blocked[u - N] && flow[u - N] === 1e6) {
      flow[u - N] = cost;
      queue[end++] = u - N;
    }
    if (u < cells - N && !blocked[u + N] && flow[u + N] === 1e6) {
      flow[u + N] = cost;
      queue[end++] = u + N;
    }
  }
  plotRoute();
}
// Story and Free Roam share a walking pace. Timed modes keep their pursuit rules.
function survivalPace() {
  return g.runMode === "story" || g.runMode === "roam";
}
function defending() {
  if (g.boss || g.hunt || (g.generator > 0 && delta(60, 100) < 6)) return true;
  const dest = points[g.stage];
  return !!(g.zone && dest && delta(dest.x, dest.z) < 15);
}
function enemy(x, z, type = 0, look = type) {
  let model = newActor(look);
  scene.add(model);
  let hp = [94, 71, 242, 2580, 1120, 1750, 107, 94, 202][look] * (0.65 + 0.35 * level());
  let e = {
    model,
    look,
    armor: look === 8 ? 150 : 0,
    type,
    x,
    z,
    hp,
    max: hp,
    stride: 0,
    walk: 0,
    hand: rnd() < 0.5 ? -1 : 1,
    windTime: 0.32,
    flinch: 0,
    hitSide: 1,
    limp: 0,
    fallDir: 1,
    pushX: 0,
    pushZ: 0,
    floor: roomAt(x, z) ? 0.163 : 0,
    phase: rnd() * 8,
    dead: 0,
    stagger: 0,
    swing: 0,
    atk: 0.41,
    windup: 0,
    yaw: Math.atan2(g.x - x, g.z - z),
    special: look === 6 ? 1 : 4,
    charge: 0,
    warning: 0,
    speed: (type < 3 && survivalPace() ? [1.16, 2.02, 0.94] : [2.19, 4.69, 1.81, 2.96, 3.36, 2.24])[type]
      * (0.85 + rnd() * 0.25) * (0.71 + 0.29 * level()),
  };
  enemies.push(e);
  pose(e, elapsed);
  return e;
}
function spawn(near = false, type = null) {
  if (enemies.length >= (mobile ? 22 : 30)) return;
  for (let i = 0; i < 38; i++) {
    let angle = g.yaw + (i < 8 && (!g.zone || !g.mode) ? (rnd() - 0.5) * 2.5 : rnd() * PI * 2),
      d = near ? 7 + rnd() * 4 : 16 + rnd() * 15;
    let x = g.x - Math.sin(angle) * d,
      z = g.z - Math.cos(angle) * d;
    if (
      i < 16 &&
      Math.cos(angle - g.yaw) > 0.32 &&
      wallDist(g.x, g.z, (x - g.x) / d, (z - g.z) / d, d) >= d - 0.1
    )
      continue;
    if (Math.abs(x) > 249 || Math.abs(z) > 249 || collides(x, z, 0.75) || flow[cell(x, z)] > 48)
      continue;
    let r = rnd();
    const variant = type === null ? mutation() : 0;
    if (variant) enemy(x, z, [0, 1, 2][variant - 6], variant);
    else if (type === null && survivalPace())
      enemy(x, z, r < 0.13 && g.stage >= 1 ? 2 : r > 0.94 && g.stage >= 2 ? 1 : 0);
    else enemy(x, z, type ?? (r < 0.15 && g.stage >= 1 ? 2 : r < 0.39 ? 1 : 0));
    if (type === null && !near && survivalPace() && !defending()) {
      // Unalerted passers-by have no reason to face the player at spawn.
      const passer = enemies[enemies.length - 1];
      passer.yaw = passer.phase * 2.73;
      passer.lookAtYaw = passer.yaw;
      passer.loiter = true;
    }
    return;
  }
}
function note(s, t = 1.65) {
  $("notice").textContent = s;
  g.message = t;
}
function radio(s, t = 6) {
  if (state === "paused") {
    g.broadcasts.push({ s, t });
    return;
  }
  const id = voiceId(s);
  if (state === "play" && talking?.transmission && opt.speech && opt.sound) {
    const q = g.broadcasts;
    if (talking.line !== s && !q.some((item) => item.s === s)) q.push({ s, t });
    // Gameplay warnings must still be visible during a long transmission.
    if (!id || /^(relay|alert|ratih-alert|mira-alert)/.test(id)) note(s, t);
    return;
  }
  showRadio(s, t);
}
function scare(visitor = g.stage >= 9 ? 2 : g.stage === 1 || g.stage === 6 ? 1 : 0) {
  if (!opt.scares || g.scareTime > 0) return;
  if (g.hp <= 0) return;
  g.shock = 0.52;
  g.visitor = visitor;
  g.safe = Math.max(g.safe, 0.56);
  g.scareTime = 21;
  shockSound(visitor);
}
function drop(x, z, y = 0) {
  let model = supplyModel.clone();
  model.visible = false;
  scene.add(model);
  model.position.set(x, y, z);
  loot.push({ x, z, model });
}
function resetWorld() {
  unsetStreetMotion();
  recorder.visible = ambulance.visible = false;
  for (let o of [...enemies, ...loot]) retire(o);
  for (let d of marks) d.visible = false;
  for (let p of patches) {
    p.life = 0;
    p.model.visible = false;
  }
  enemies = [];
  loot = [];
  particles = [];
  for (let b of depots) drop(b.x, b.z, b.y);
  lastCell = -1;
}
async function startGame(cp = null, intro = false, runMode = "story", route = null) {
  await artReady;
  initAudio();
  // Warm the first line while the city loads. Playback never waits for it.
  if (!cp && intro && runMode === "story" && opt.sound && opt.speech) clipFor("film-01");
  stopDialogue();
  hushThreats();
  fadePlace();
  if (!renderer) {
    try {
      initWorld();
      initShadows();
      initApparition();
      missionModels();
      initHits();
      initAcid();
      buildRecorder();
      survivorProps();
      huntProps();
      setupShops();
      setupNeighbors();
      setupDistricts();
      initField();
      setupTerror();
      setupKit();
    } catch (err) {
      console.error(err);
      renderer = null;
      dialog(
        "error",
        "Graphics unavailable",
        "WebGL",
        "<p>Enable hardware acceleration and reopen the game in a browser that supports WebGL.</p>",
        [["Back", home]],
      );
      return;
    }
  }
  resetWorld();
  let stage = (cp?.version === 2 ? cp.stage : legacy[cp?.stage]) || 0,
    loc = cp?.field?.respawn || points[stage - 1] || safeStreet;
  g = {
    runMode,
    booth: cp?.booth,
    sneak: false,
    lamp: true,
    bodies: new Set(),
    y: 0,
    vy: 0,
    air: false,
    landing: 0,
    roofTimer: 5,
    climbing: null,
    hiding: null,
    hideLock: 0,
    x: loc.x,
    z: loc.z,
    yaw: Math.atan2(loc.x - points[stage].x, loc.z - points[stage].z),
    pitch: 0,
    stage,
    mode: runMode === "nightmare" ? 2 : difficultyOf(cp?.mode),
    hp: 100,
    stamina: 100,
    med: Math.max(2, cp?.med || 0),
    slot: 0,
    ammo: weapons.map((w) => w.size || 0),
    reserve: reserveLimit.slice(),
    glint: 0,
    time: cp?.time || 0,
    kills: cp?.kills || 0,
    headshots: cp?.headshots || 0,
    safe: 1.5,
    spawn: 2.6,
    streetX: loc.x,
    streetZ: loc.z,
    progress: 0,
    zone: false,
    bob: 0,
    decoyCD: 0,
    decoy: 0,
    slash: 0,
    edge: 0,
    guard: 0,
    guardCD: 0,
    contact: 0,
    noise: 0,
    quiet: 0,
    knocks: 0,
    convoy: !!cp?.convoy,
    kick: 0,
    punch: 0,
    spray: 0,
    punchSide: 1,
    hold: 0,
    stain: 0,
    zoom: 0,
    fire: 0,
    reload: 0,
    dash: 0,
    pain: 0,
    hit: 0,
    radio: 0,
    broadcasts: [],
    message: 0,
    shock: 0,
    scareTime: 0,
    ambush: false,
    blackout: 0,
    boss: null,
    panic: 0,
    groan: 4,
    chain: 0,
    combo: 0,
  };
  for (const a of loot) a.model.visible = delta(a.x, a.z) < 45 && (a.model.position.y < 1 || g.y > 2);
  // Keep the story pacing slow at every setting. Easy adds room to recover.
  if (runMode === "story" && g.mode === 0) g.med = Math.max(3, g.med);
  resetField(cp);
  unpackInventory(cp?.inventory);
  resetDistricts(cp);
  resetTerror(cp);
  if (!cp && runMode === "story") {
    checkpoint = null;
    save("checkpoint", null);
  }
  field();
  if (arcadeMode()) return startArcade(route);
  if (cp) for (let i = 0; i < (survivalPace() ? 2 : 4); i++) spawn();
  updateObjective();
  if (cp) note(mobile ? "Tap your objective at the top left" : "L  /  Mission briefing", 3.3);
  if (!cp && intro) {
    $("overlay").hidden = $("home").hidden = true;
    mix();
    playFilm();
    return;
  }
  homeToGame();
  dispatch();
}
function hurt(n, direction, cause = "claw") {
  if (g.safe > 0 || g.dash > 0) return;
  pulsePad(.64,.25,183);
  if (cause === "claw") exposure();
  g.lastHarm = cause;
  if(g.pace)g.pace.heat+=n*1.3;
  g.hurtDir = direction ?? g.yaw;
  g.hp = Math.max(0, g.hp - n * level());
  g.safe = 0.79;
  g.pain = 0.52;
  play("thump", 0.42, 0.75, false, 0, Math.sin(g.yaw - g.hurtDir));
  play("roar", 0.55, 0.74 + rnd() * 0.26, false, 0.19, Math.sin(g.yaw - g.hurtDir));
  keepAlive();
  if (g.hp < 34 && !g.panic) {
    if (g.hp > 0) callout("low", 25);
    g.panic = 1;
    scare();
    if (g.med) note(mobile ? "Tap + to heal" : "Press H to heal", 2);
  }
  if (g.hp <= 0 && state === "play") endGame(false);
}
// Close attackers keep their feet planted. Let the next shoulder in the
// crowd wind up as the first attacker recovers, even if the first one missed.
function crowdedStrike(e) {
  for (const other of enemies) {
    if (e === other || other.dead || other.type >= 3 || Math.abs(other.floor - e.floor) > 1.4) continue;
    if ((other.windup > 0 || other.swing > .27) && delta(other.x, other.z, e) < 3.25) return true;
  }
  return false;
}
function turnBody(e, dir, dt, rate) {
  const angle = angleDiff(dir, e.yaw);
  e.yaw += clamp(angle * Math.min(1, dt * 11), -rate * dt, rate * dt);
}
function ai(dt) {
  field();
  const slow = survivalPace();
  let close = 99,
    nearest = null;
  for (let i = enemies.length - 1; i >= 0; i--) {
    let e = enemies[i],
      boss = e.type >= 3,
      rad = boss ? 0.72 : 0.35;
    let d = Math.max(0.001, delta(e.x, e.z));
    e.stagger = Math.max(0, e.stagger - dt);
    e.flinch = Math.max(0, e.flinch - dt * 4.75);
    if(e.reachThrough>0)e.reachThrough=Math.max(0,e.reachThrough-dt);
    if(e.wallHit>0)e.wallHit=Math.max(0,e.wallHit-dt);
    if (e.buckle > 0) e.buckle = Math.max(0, e.buckle - dt);
    if (e.loiter || e.idleWeight > 0) {
      e.idleWeight = clamp((e.idleWeight || 0) + dt * (e.loiter ? 2.4 : -5.5), 0, 1);
    }
    if (e.cutTime > 0) e.cutTime = Math.max(0, e.cutTime - dt);
    e.limp = Math.max(e.crippled ? 0.58 : 0, e.limp - dt);
    if (e.slam > 0) e.slam = Math.max(0, e.slam - dt);
    if (e.spitting > 0) e.spitting = Math.max(0, e.spitting - dt);
    if (Math.abs(e.pushX) + Math.abs(e.pushZ) > 0.025) {
      const oldX=e.x,oldZ=e.z, impulse=Math.hypot(e.pushX,e.pushZ);
      move(e, e.pushX * dt, e.pushZ * dt, rad);
      if (!e.dead && !e.wallHit && impulse>3.4 && Math.hypot(oldX-e.x,oldZ-e.z)<dt*impulse*.65) {
        e.wallHit=.57;
        e.stagger=Math.max(.71,e.stagger);
        e.pushX=e.pushZ=0;
        e.flinch=1;
        interruptClaw(e);
        if(d<13){foley("recoil",.43,terrorPan(e),.62);foley("chip",.33,terrorPan(e),.74,.041)}
      }
      const drag = Math.exp(-dt * (e.dead ? 7.4 : 11));
      e.pushX *= drag;
      e.pushZ *= drag;
    }
    if (enemyHeight(e, dt) || stir(e, d, dt)) continue;
    if (e.lost > 0) e.lost = Math.max(0, e.lost - dt);
    if (d < 21 && e.floor < 0.3)
      e.floor += ((roomAt(e.x, e.z) ? 0.163 : 0) - e.floor) * Math.min(1, dt * 11);
    if (e.dead || (!boss && d > 65)) {
      if (!e.dead || e.dead > 2.6) {
        retire(e);
        enemies.splice(i, 1);
      } else {
        e.dead += dt;
        if (e.dead > 1.94) e.model.children[1].visible = false;
      }
      continue;
    }

    if ((e.beg || e.tableau || e.lowPose) && stageAction(e,dt,d)) continue;
    e.wound = Math.max(0, (e.wound || 0) - dt);
    if (e.hitTrace && !e.wound) e.hitTrace = null;
    if (g.cover > 0 && escort && e.type < 3 && delta(e.x, e.z, escort) < 6) {
      terrorWait(e, dt, null);
      continue;
    }
    const pull=g.echoSource && echoPull(e,d);
    if (terrorAI(e, d, dt, pull)) continue;
    let dx = g.x - e.x,
      dz = g.z - e.z,
      dir = Math.atan2(dx, dz);
    const clear =
      Math.abs(e.floor - g.y) < (boss ? 2.6 : 1.45) &&
      wallDist(e.x, e.z, dx / d, dz / d, d, 0, e.floor + 0.48) >= d - 0.1;
    if (d < close) {
      close = d;
      nearest = e;
    }
    if (!clear) {
      let index = cell(e.x, e.z),
        best = index;
      for (let k of [-1, 1, N, -N]) if (flow[index + k] < flow[best]) best = index + k;
      if (best === index && flow[index] >= 1e6) {
        for (let k of [N - 1, N + 1, -N + 1, -N - 1]) if (flow[index + k] < flow[best]) best = index + k;
      }
      if (best !== index)
        dir = Math.atan2(((best % N) - 125) * 2 - e.x, (Math.floor(best / N) - 125) * 2 - e.z);
    }
    const distracted = drawToAlarm(e, d) || lure(e, d) || pull || loseTrail(e, d);
    if (distracted) {
      dir = e.lookAtYaw = distracted.dir;
      e.trail = 0;
      interruptClaw(e);
    }
    e.atk -= dt;
    e.swing = Math.max(0, e.swing - dt);
    if (distracted && e.gather) {
      e.gather = 0;
      e.special = 2.5;
    }
    if (!distracted && e.look >= 6 && !boss) {
      specialAI(e, d, dir, clear, dt);
      if (state !== "play") return;
      if (e.dead) continue;
    }
    if (boss) {
      if (e.local) areaPower(e, d, dir, clear, dt);
      else bossPower(e, d, dir, clear, dt);
      if (e.dead) continue;
      if (state !== "play") return;
    }
    const committed = !boss && !distracted && (e.windup > 0 || e.swing > .14);
    if (e.gather > 0) {
      e.lookAtYaw = e.acidYaw;
      turnBody(e, e.acidYaw, dt, 4);
    } else if (committed) {
      e.lookAtYaw = e.attackAngle ?? e.yaw;
      turnBody(e, e.lookAtYaw, dt, 3);
    } else if (e.charge <= 0 && e.warning <= 0 && !e.stagger) {
      turnBody(e, dir, dt, boss ? 7 : e.type === 1 ? 5.3 : e.type === 2 ? 2.7 : 3.9);
    }
    if (e.charge > 0) {
      dir = e.yaw;
      e.charge = Math.max(0, e.charge - dt);
    }
    if (d < 0.85 && g.dash === 0 && Math.abs(g.y - e.floor) < 1.5)
      move(e, (-dx / d) * (0.85 - d), (-dz / d) * (0.85 - d), rad);
    let reach = boss ? (e.type === 4 ? 1.8 : 2.48) : 1.44;
    // Normal claws give a short audio and animation cue before damage.
    if (e.windup > 0) {
      if (g.hiding || e.stagger > 0 || e.warning > 0) interruptClaw(e);
      else {
        e.windup = Math.max(0, e.windup - dt);
        if (e.windup <= 0) {
          const contact = clear && clawContact(e, d, dir);
          const blocked = contact && parry(e, dir);
          if (contact && !blocked) hurt([13, 10, 21, 28, 18, 30][e.type], dir);
          else if (!contact && !e.dead && !e.stagger)
            play("blade", 0.18, e.type === 2 ? .68 : .92, false, 0, Math.sin(g.yaw - dir));
          e.atk = boss ? 1.13 : slow ? 1.48 : 0.9;
          if (!blocked) e.swing = 0.39;
          if (state !== "play") return;
          if (e.dead) continue;
        }
      }
    } else if (
      !g.hiding &&
      !distracted &&
      d < reach &&
      clear &&
      e.atk <= 0 && !e.gather &&
      e.warning <= 0 &&
      e.stagger <= 0 &&
      (boss || (Math.abs(angleDiff(dir, e.yaw)) < .37 &&
        (!slow || !crowdedStrike(e))))
    ) {
      if (e.charge > 0) {
        hurt(28, dir, "charge");
        e.atk = 1.4;
        if (state !== "play") return;
      } else {
        e.hand = e.badArm ? -e.badArm : e.type === 5 ? 1 : -e.hand;
        e.windTime = e.windup = slow && !boss
          ? [0.62, 0.49, 0.78][e.type] * (g.runMode === "story" ? difficulties[g.mode].tell : 1)
          : e.type === 1 ? 0.255 : e.type === 2 || boss ? 0.43 : 0.34;
        e.attackAngle = dir;
        // Fix the step length when winding up. Backing away cannot pull the
        // attacker along, even during a long Easy-mode telegraph.
        e.stepLeft = clamp(d - 1.11, 0, slow ? .25 : .33);
        if (!g.scratch || elapsed > g.scratch) {
          g.scratch = elapsed + 0.21;
          enemyVoice(e, true);
        }
      }
    }
    let speed =
      distracted && distracted.range < 0.87
        ? 0
        : e.charge > 0
          ? 14
          : e.gather > 0 || e.warning > 0 || e.stagger > 0 || (!distracted && d < reach * 0.74)
            ? 0
            : e.speed;
    if (!slow && !distracted && g.mode && e.type === 1 && clear && d > 3.5 && d < 11 && !e.stagger) {
      // Short closing sprint. A sidestep or a leg wound breaks the rush.
      e.pursuit = (e.pursuit || 0) - dt;
      if (e.pursuit <= 0) {
        e.pursuit = 4.4;
        e.burst = 1.22;
        play("stalker", 0.39, 1.27, false, 0, Math.sin(g.yaw - dir), 0.61);
      }
    }
    if (e.burst > 0) {
      e.burst = Math.max(0, e.burst - dt);
      if (!distracted && !e.limp) speed *= 1.52;
    }
    if (e.limp > 0) speed *= 0.47;
    if (!boss) {
      if (e.windup || e.swing > .14) dir = e.attackAngle ?? e.yaw;
      if (e.windup && clear && !e.stagger) {
        const forward = dx * Math.sin(dir) + dz * Math.cos(dir);
        const progress = 1 - e.windup / e.windTime;
        const thrust = clamp((forward - 1.08) * 9, 0, slow ? 1.6 : 2.4) * smooth01((progress - .4) / .4);
        speed = Math.min(thrust, (e.stepLeft || 0) / dt);
        e.stepLeft = Math.max(0, (e.stepLeft || 0) - speed * dt);
      } else if (e.swing > 0) speed *= smooth01(1 - e.swing / .25);
      else speed *= Math.max(0, Math.cos(angleDiff(dir, e.yaw)));
    } else if (e.windup > 0 && e.windup < e.windTime * .32 && clear && d > .94)
      speed = Math.max(speed, Math.min(3.4, (d - .91) * 12));
    if (!slow && clear && !distracted && g.mode) dir = flankAngle(e, dir, d);
    let vx = Math.sin(dir) * speed,
      vz = Math.cos(dir) * speed;
    for (let j = 0; j < enemies.length; j++) {
      let a = enemies[j];
      if (a === e || a.dead || Math.abs(a.floor - e.floor) > 1.6) continue;
      let diff = delta(a.x, a.z, e),
        limit = boss || a.type >= 3 ? 1.31 : 0.84;
      if (diff < limit && diff > 0) {
        vx += ((e.x - a.x) / diff) * (limit - diff) * 5;
        vz += ((e.z - a.z) / diff) * (limit - diff) * 5;
      }
    }
    const oldX = e.x,
      oldZ = e.z;
    move(e, dt * vx, dt * vz, rad);
    const travel = Math.hypot(e.x - oldX, e.z - oldZ);
    if (e.charge > 0 && travel < dt * 6) {
      e.charge = 0;
      e.stagger = 1.16;
      e.flinch = 1;
      e.headHit = true;
      play("thump", 0.68, 0.63, false, 0, Math.sin(g.yaw - dir));
      note("Stunned · attack now!", 1.05);
    }
    gait(e, dt, travel,e.x-oldX,e.z-oldZ);
  }
  if (nearest && close < 14 && g.groan <= 0) {
    enemyVoice(nearest);
    g.groan = 1.55 + close * 0.17 + Math.random() * 2;
  }
  updateThreats();
  if (g.runMode !== "horde" && !insideBase() && !g.sheltered && !g.hiding && (g.spawn -= dt) <= 0) {
    if (
      !g.zone &&
      !g.boss &&
      !g.hunt &&
      people.some((n, i) => g.field.quests[i] === 2 && delta(n.x, n.z) < 12)
    ) {
      g.spawn = 1;
      return;
    }
    if (g.quiet > 8 && g.quiet < 13 && !g.zone && !g.boss) {
      g.spawn = 0.5;
      return;
    }
    if (slow) {
      // Searching a cleared block, reading a clue or standing still cannot refill it.
      const siege = defending();
      const cap = siege ? 6 + g.mode : 3 + g.mode;
      if ((!siege && (g.runMode === "roam" || g.sneak || g.y > 1.5 || roomAt(g.x, g.z) || delta(g.streetX, g.streetZ) < 18))
          || enemies.filter(e => !e.dead && delta(e.x, e.z) < 32).length >= cap) {
        g.spawn = 1;
        return;
      }
      g.streetX = g.x;
      g.streetZ = g.z;
      g.spawn = (siege ? 3.6 + rnd() * 1.6 : 9 + rnd() * 5) / level();
      spawn();
      return;
    }
    let zone = g.zone || g.boss || (g.generator > 0 && delta(60, 100) < 6);
    let rate = zone ? 1.46 : 2.72;
    g.spawn = ((rate - Math.min(0.52, g.stage * 0.071)) * (0.87 + rnd() * 0.25)) / level();
    spawn();
    if (zone && rnd() < 0.31) spawn();
  }
}
function reload() {
  if (isBlade(g.slot)) return guard();
  let i = g.slot,
    w = weapons[i];
  if (g.reload) return reloadBeat();
  if (g.ammo[i] >= w.size) return;
  g.reloadAttempt = 0;
  if (!g.reserve[i]) {
    note("Out of ammo");
    return;
  }
  g.examine = 0;
  g.loadStart = g.ammo[i];
  g.loadCount = Math.min(w.size - g.loadStart, g.reserve[i]);
  const duration = i === 1 ? .29 + g.loadCount * .25 : w.reload * (i<5 && g.loadStart>0?.81:1);
  g.chambered=false;
  g.rackBolt=i<5 && i!==1 && !g.loadStart;
  g.loadDuration = g.reload = duration * (g.field.quests[0] === 2 ? 0.76 : 1);
  play("reload", 0.82, 1.4 / w.reload);
}
function loadStep(dt) {
  g.reload = Math.max(0, g.reload - dt * (g.reloadAttempt > 0 ? 3.6 : 1));
  const i = g.slot;
  if(g.rackBolt && g.reload < .17 && !g.chambered){
    g.chambered=true;foley("slide",.46,-.12,.87);foley("catch",.19,.19,1.47,.083);
  }
  if (g.reload && i !== 1) return;
  const fraction = 1 - g.reload / g.loadDuration;
  const loaded = g.reload ? Math.floor(fraction * (g.loadCount + .6)) : g.loadCount;
  const n = Math.min(g.reserve[i], g.loadStart + loaded - g.ammo[i]);
  if (!(n > 0)) return;
  g.ammo[i] += n;
  g.reserve[i] -= n;
  if (i === 1) {
    foley("slide",.4,.18, .84 + .025 * loaded);
    pulsePad(.07,.12,30);
    if (loaded === g.loadCount) g.reload = 0;
  }
}
function swap(i = cycleWeapon()) {
  if (!available(i))
    return note(
      i === 9 ? "Help Bayu at Sudirman Clinic" : "Search 3 buildings to craft the Arc Rifle",
      2.5,
    );
  g.shotUntil = 0;
  g.slot = i;
  g.examine = 0;
  g.guard = g.slash = g.contact = g.zoom = 0;
  aiming = false;
  g.reloadCueUntil = 0;
  g.reload = 0;
  g.fire = 0.17;
  if (isBlade(i)) {
    play("saber", 0.3, 1.35);
    note(mobile ? "Hold attack · tap shield to parry" : "Hold left click · right-click to parry", 2);
  } else play("reload", 0.42, 1.45, false, 0.24);
}
function heal(carriedOnly=false) {
  if(state!=="play" || g.hiding || g.climbing || g.shock || g.hp<=0)return;
  const gain=aidGain();
  if(!gain)return note("Health full · no medkit used");
  const found=carriedOnly===true ? null : nearbyAid();
  if(!found && !g.med)return note("No medkits · find a green case or pharmacy",2.3);
  if(found?.model){found.spentMed=true;clearCase(found)}
  else if(found){g.field.taken[found.key]=1;addSupply();saveProgress(found.b)}
  else g.med--;
  const before=Math.ceil(g.hp);
  g.hp+=gain;
  g.panic=0;
  g.treatedUntil=g.time+1.3;
  if(g.pace)reachHand('heal',.89);
  note("+"+(Math.ceil(g.hp)-before)+" HP · "+g.med+" medkits left",2.2);
  if(!objectSound("pack",.58,0,.83))play("reload",.4,1.35);
  pulsePad(.18,.22,125);
}
let debris;
const marks = [],
  chip = new T.Object3D(),
  chipColor = new T.Color();
function initHits() {
  debris = new T.InstancedMesh(
    planeG,
    new T.MeshBasicMaterial({ map: impactMask(), transparent: true, depthWrite: false }),
    96,
  );
  debris.frustumCulled = false;
  debris.count = 0;
  debris.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(debris);
  for (let i = 0; i < 12; i++) {
    let pool = flat(scene, scorch, 0, 0.04, 0, 1, 1);
    pool.visible = false;
    marks.push(pool);
  }
}
const chipVelocity = new V(),
  inverseCamera = new T.Quaternion();
function drawHits() {
  inverseCamera.copy(camera.quaternion).invert();
  debris.count = particles.length;
  for (let i = 0; i < particles.length; i++) {
    let a = particles[i];
    chip.position.copy(a.pos);
    let scale = a.size * clamp(a.life * 6, 0, 1);
    const velocity = chipVelocity.copy(a.v).applyQuaternion(inverseCamera);
    const w = scale * (a.drop ? 0.081 : 0.14);
    chip.scale.set(w * (a.drop ? Math.min(3.18, 1 + velocity.length() * 0.36) : 1.36), w, 1);
    chip.quaternion.copy(camera.quaternion);
    chip.rotateZ(Math.atan2(velocity.y, velocity.x));
    chip.updateMatrix();
    debris.setMatrixAt(i, chip.matrix);
    debris.setColorAt(i, chipColor.setHex(a.color));
  }
  if (debris.count) {
    debris.instanceMatrix.needsUpdate = true;
    debris.instanceColor.needsUpdate = true;
  }
  for (const d of marks)
    if (d.visible) {
      const u = d.userData,
        q = 0.26 + 0.74 * smooth01((elapsed - u.start) * 1.86);
      d.visible = elapsed < u.until;
      d.scale.set(q * u.width, q * u.depth, 1);
    }
}
function blast(x, z, damage, height = 0) {
  play("boom", 0.69, 0.82 + rnd() * 0.18, false, 0, Math.sin(g.yaw - Math.atan2(g.x - x, g.z - z)));
  scatter(x, z, 52);
  blastPanes(x, z, height);
  burstLight.position.set(x, height + 1.32, z);
  burstLight.intensity = opt.calm ? 0 : 130;
  for (let j = 0; j < 24 && particles.length < 95; j++) {
    particles.push({
      pos: new V(x, height + 0.75, z),
      color: j % 3 ? 0xff7714 : 0xfff2ba,
      size: 1.43,
      v: new V(rnd() * 15 - 7.5, rnd() * 9, rnd() * 15 - 7.5),
      life: 0.29 + rnd() * 0.33,
    });
  }
  if (damage) igniteNearby(x, z, height, null);
  if (damage)
    for (let e of enemies) {
      let d = Math.max(0.01, delta(x, z, e));
      if (e.dead || d > 5.3 || Math.abs(e.floor - height) > 3.9) continue;
      if (wallDist(x, z, (e.x - x) / d, (e.z - z) / d, d, 0, height + 1.3) >= d - 0.18)
        strike(e, damage * (1 - 0.124 * d), false, false, 5, 1.16, 0, x, z);
    }
}
function strike(
  e,
  power,
  head,
  pierce = false,
  source = g.slot,
  y = head ? 1.72 : 1.29,
  side = 0,
  originX = g.x,
  originZ = g.z,
) {
  if (e.dead) return;
  if (e.armor > 0 && !head) {
    e.armor = pierce ? 0 : Math.max(0, e.armor - power);
    if (!e.armor || !(g.impact > elapsed)) play("clang", e.armor ? 0.28 : 0.52, e.armor ? 0.8 : 1.1);
    if (!e.armor) note("Armor broken", 0.85);
    else power *= 0.18;
  }
  if (e.call) {
    stopBorrowed(e);
    note("Voice cut off", 1.5);
  }
  if (e.gather > 0) {
    e.gather = 0;
    e.special = 2.5;
    if (power * (head ? 2.5 : 1) < e.hp) note("Spit interrupted", .85);
  }
  e.wound = 1.8;
  if(g.pace)g.pace.heat+=head?6:3;
  if(!e.armor&&delta(e.x,e.z)<2.7)g.stained=g.time+23;
  if (e.type < 3) e.hitTrace = { x: originX, z: originZ };
  e.hp -= power * (head ? 2.5 : 1);
  g.hit = 0.15;
  g.critical = head;
  if (g.impact <= elapsed || !g.impact) {
    g.impact = elapsed + 0.135;
    const pan = Math.sin(g.yaw - Math.atan2(g.x - e.x, g.z - e.z));
    if (!e.armor || head)
      play("thump", head ? 0.54 : 0.36, head ? 1.32 : 0.81 + rnd() * 0.13, false, 0, pan);
    if (head || e.hp <= 0) play("steps", 0.34, 0.67 + rnd() * 0.11, false, 1.03, pan, 0.32);
  }
  if (e.hp <= 0 && e.type >= 2) play(e.type >= 3 ? "titan" : "stalker", 0.65, 0.84);
  if (e.type < 3) {
    const interrupts = head || !e.armor && (e.type !== 2 || power >= 45 || y < .87);
    if (!e.windup || interrupts) {
      e.stagger = Math.max(e.stagger, e.type === 2 ? .06 : .125);
      interruptClaw(e);
    }
  }
  wound(e, power, head, source, y, side, originX, originZ);
  if (!e.crippled && e.hp > 0 && e.type < 3 && !head && y < 0.72 && power >= 24) {
    e.speed *= 0.32;
    if (e.basePace) e.basePace *= 0.32;
    e.crippled = true;
    e.stagger = 0.54;
    note("Knee shattered", 0.8);
  }
  if (e.hp <= 0) {
    e.dead = 0.001;
    terrorRetire(e);
    e.deathClock = elapsed;
    e.swing = e.windup = 0;
    g.kills++;
    if (g.kills % (g.runMode === "nightmare" ? 12 : 6) === 0) addSupply();
    g.headshots += head ? 1 : 0;
    g.combo = g.chain > 0 ? g.combo + 1 : 1;
    g.chain = 2.2;
    if (g.combo >= 3 || head)
      note((head ? "Headshot" : "Kill") + (g.combo >= 2 ? "  ×" + g.combo : ""), 0.96);
    if (g.kills % (g.mode === 0 ? 6 : g.mode === 2 ? 11 : 8) === 0)
      drop(e.x, e.z, e.floor >= deckHeight ? deckHeight : 0);
    if (e.look === 7) detonate(e);
  }
}
function traceInfected(dx, dz, slope, max, hit) {
  for (let e of enemies) {
    if (e.dead) continue;
    let ex = e.x - g.x,
      ez = e.z - g.z,
      d = ex * dx + ez * dz;
    let scale = e.model.scale.x;
    if (d < 0 || d > max + 0.01) continue;
    let x = Math.abs(ex * dz - ez * dx) / scale,
      y = (eyeLevel() + slope * d - e.floor) / scale;
    const crown = 1.91 - 0.11 * clamp(e.limp * 2, 0, 1) - 0.041 * (e.type === 1);
    if (e.sleep) y += 1.32 * smooth01(e.sleep);
    if (e.lowPose) y += (e.beg ? .53 : e.tableau==="crawl" ? 1.19 : .93)*smooth01(e.lowPose);
    let pad = mobile ? 0.12 : 0.045;
    if (x > (y > crown - 0.29 ? 0.192 : y < 0.94 ? 0.25 : 0.341) + pad || y < 0 || y > crown + pad)
      continue;
    if (!hit) return true;
    hit.victim = e;
    hit.head = y > crown - 0.29;
    hit.hitY = y;
    hit.hitSide = ex * dz - ez * dx;
    max = d;
  }
  return hit ? max : false;
}
function triggerTap() {
  if (g.shock || g.hiding || g.climbing) return;
  if (g.slot === 1 && g.reload && g.ammo[1] && !g.fire && !g.slash) {
    g.reload = g.reloadCueUntil = 0;
  }
  if (!g.reload && !g.slash && g.fire > 0 && g.fire <= .095) {
    g.shotUntil = g.time + .095;
    return;
  }
  shoot();
}
function pendingShot(dt = 0) {
  if (!g.shotUntil || g.fire > 0) return false;
  // Recovery can end between simulation ticks. Honor the first tick that
  // crosses the valid window, while still dropping stale input after a delay.
  const ready = g.time - dt <= g.shotUntil && !g.reload && !g.slash;
  g.shotUntil = 0;
  return ready;
}
function shoot() {
  if (g.shock || g.hiding || g.climbing) return;
  g.examine = 0;
  let i = g.slot,
    w = weapons[i];
  if (g.fire > 0 || g.reload || g.slash) return;
  if (isBlade(i)) return slash();
  if (!g.ammo[i]) {
    if (g.reserve[i]) reload();
    else {
      callout("empty", 16);
      swap(2);
    }
    return;
  }
  const muted = equippedMod("silencer");
  if (i !== 9 && !muted) scatter(g.x, g.z, i === 5 ? 54 : 27);
  g.ammo[i]--;
  if(g.pace)g.pace.heat+=muted?.37:i===5?7:1;
  caseAudio(i);
  if (i < 5 && g.casings.length < 6) g.casings.push({ t: elapsed, spin: rnd() * 6, type: i });
  if (!g.quiet && !muted) g.noise = Math.min(100, g.noise + [4, 14, 3, 3, 11, 28, 0, 0, 0, 0, 9][i]);
  if (jamsArchive(i, muted)) {
    if (!g.archiveJam) play("radiofx", 0.35, 0.74);
    g.archiveJam = 1.65;
  }
  g.fire = w.delay;
  g.kick = 1;
  pulsePad(i===1||i===5?.46:.13,.42,65);
  play(
    ["shot", "shotgun", "shot", "smg", "shotgun", "smg", null, null, null, "blade", "acid"][i],
    (muted ? 0.3 : 1) * [0.37, 0.86, 0.36, 0.47, 0.74, 0.69, 0, 0, 0, 0.61, 0.72][i],
    w.rate * (0.97 + rnd() * 0.06),
    false,
    0,
    0,
    0,
    muted,
  );
  if (i === 10) play("clang", 0.36, 1.48);
  if (i === 9) play("knock", 0.43, 1.6);
  if (i === 1) play("reload", 0.38, 1.12);
  if (i === 4 && !muted) play("shot", 0.22, 0.82);
  for (let s = 0; s < w.shots; s++) {
    let spread = i === 1 ? 0.13 : i === 3 ? 0.036 : i === 4 ? 0.002 : 0.008 * (1 - g.zoom),
      yaw = g.yaw + (rnd() - 0.5) * spread,
      pitch = g.pitch + (rnd() - 0.5) * spread;
    let dx = -Math.sin(yaw),
      dz = -Math.cos(yaw),
      slope = Math.tan(pitch);
    let max = wallDist(
      g.x,
      g.z,
      dx,
      dz,
      i === 5 ? Math.min(38, eyeLevel() / Math.max(0.01, -slope)) : i === 4 ? 82 : 57,
      slope,
      eyeLevel(),
      shotTrace,
    );
    shotTrace.victim = null;
    max = traceInfected(dx, dz, slope, max, shotTrace);
    if(districtNow?.key==="garage" && i!==5 && cutAlarm(dx,dz,slope,max))continue;
    const { victim, hitY, hitSide, head } = shotTrace;
    if (!victim) {
      const f = fuelTarget(shotTrace.wall, g.x + dx * max, eyeLevel() + slope * max, g.z + dz * max);
      if (f) primeFuel(f);
      else if (shotTrace.wall?.gate?.glass) breakPane(shotTrace.wall.gate);
      else if (s === 0 && i !== 5) {
        impactAudio(shotTrace.wall, max, muted);
        if(i!==9) surfaceSpray(shotTrace.wall,dx,dz,slope,max);
      }
    }
    if (i === 10) chainShock(victim, dx, dz, max, slope);
    if (i === 5) {
      if (g.mode && max < 3.6 && (!victim || Math.abs(g.y - victim.floor) < 2.6)) {
        hurt(6 + (3.6 - max) * 5.8, yaw, "launcher");
        note("Too close · blast damage", 1);
      }
      blast(
        g.x + dx * (max - 0.12),
        g.z + dz * (max - 0.12),
        w.damage,
        victim?.floor ?? (eyeLevel() + slope * max >= deckHeight ? deckHeight : 0),
      );
    } else if (victim) {
      strike(victim, counterHit(victim,w.damage), head, false, i === 9 ? 4 : i, hitY, hitSide);
      if (i === 10 && victim.type < 3) victim.stagger = 0.75;
      if (i === 4)
        for (let e of enemies) {
          let relX = e.x - g.x,
            relZ = e.z - g.z,
            along = relX * dx + relZ * dz;
          if (
            !e.dead &&
            e !== victim &&
            along > max &&
            along < max + 12 &&
            Math.abs(relX * dz - relZ * dx) < 0.38 &&
            wallDist(g.x, g.z, dx, dz, along, slope, eyeLevel()) >= along - 0.03 &&
            Math.abs(eyeLevel() - e.floor + slope * along - 1.16 * e.model.scale.x) < e.model.scale.x
          )
            strike(e, 98, false);
        }
    }
  }
  if (i<6 && !opt.calm) {
    const rise=[.009,.032,.014,.006,.019,.03][i]*(1-.47*g.zoom)*(mobile?.62:1);
    const kick=Math.min(rise,1.19-g.pitch);
    g.pitch+=kick;
    g.lift=(g.lift||0)+kick;
  }
  if (!g.ammo[i] && g.reserve[i]) reload();
}

function aimAssist(dt) {
  if (aimedFuel()) return;
  let best = 0.34,
    target = null;
  for (let e of enemies) {
    if (e.dead) continue;
    let d = delta(e.x, e.z);
    if (d > 34 || d < 0.1) continue;
    let dx = angleDiff(Math.atan2(g.x - e.x, g.z - e.z), g.yaw),
      dy =
        Math.atan2((1.49 - 0.1 * clamp(e.limp * 2, 0, 1)) * e.model.scale.x + e.floor - 1.56 - g.y, d) -
        g.pitch;
    // Preserve a deliberate headshot. Only guide pitch outside the silhouette of the head.
    const height = (eyeLevel() + Math.tan(g.pitch) * d - e.floor) / e.model.scale.x;
    const crown = 1.91 - 0.11 * clamp(e.limp * 2, 0, 1) - 0.041 * (e.type === 1);
    if (height > crown - 0.29 && height < crown + 0.035) dy = 0;
    let score = Math.hypot(dx, dy * 0.66) + d * 0.002;
    if (
      e.sleep ||
      score >= best ||
      wallDist(g.x, g.z, (e.x - g.x) / d, (e.z - g.z) / d, d, (e.floor - g.y) / d, eyeLevel()) < d - 0.1
    )
      continue;
    target = { dx, dy };
    best = score;
  }
  if (target) {
    let k = Math.min(1, dt * 18);
    g.yaw += target.dx * k;
    g.pitch += target.dy * k;
  }
}
function dash() {
  if (g.hiding || g.climbing || g.air) return;
  if (g.stamina < 24 || g.dash) return;
  const perfect = perfectEvade();
  let x = joy.x + controller.x + keys.has("KeyD") - keys.has("KeyA"),
    z = joy.y + controller.z + keys.has("KeyS") - keys.has("KeyW");
  // A neutral dodge backs away. A neutral slide drives the boot forward.
  const neutral = Math.hypot(x,z) < .1;
  if (neutral) {
    x = 0;
    z = g.sneak ? -1 : perfect ? .24 : 1;
  }
  const scale = neutral ? 1 : 1 / Math.hypot(x,z);
  const c = Math.cos(g.yaw), s = Math.sin(g.yaw);
  g.dashX = (x*c + z*s) * scale;
  g.dashZ = (z*c - x*s) * scale;
  g.dash = g.sneak ? 0.34 : 0.22;
  if (g.sneak) g.slide = true;
  g.stamina -= 24;
  g.safe = Math.max(0.35, g.safe);
}
// Resolve the inward part of a walking step against living shoulders. Tangential
// movement, retreat, dodges, slides and passage past a staggered enemy stay free.
function walkStep(dx, dz, dodging = g.dash) {
  if (!dodging && !g.slide && !g.air) for (const e of enemies) {
    if (e.dead || e.sleep || e.stagger || e.ascent || Math.abs(g.y - e.floor) > 1.25) continue;
    const x = g.x - e.x, z = g.z - e.z;
    const along = x * dx + z * dz;
    if (along >= 0) continue;
    const radius = e.type >= 3 ? 1.02 : e.type === 2 ? .79 : .68;
    const d2 = x*x + z*z;
    if (d2 + 2 * along + dx*dx + dz*dz >= radius*radius) continue;
    const d = Math.max(.001, Math.sqrt(d2));
    const remove = Math.min(0, along/d + Math.max(0,d-radius));
    dx -= remove * x/d;
    dz -= remove * z/d;
  }
  move(g, dx, dz, .36);
}
function player(dt) {
  const dodgeTime = Math.min(dt, g.dash), walkTime = dt - dodgeTime;
  for (let k of [
    "hideLock",
    "blackout",
    "glint",
    "spray",
    "guard",
    "guardCD",
    "quiet",
    "decoyCD",
    "safe",
    "dash",
    "fire",
    "slash",
    "pain",
    "hit",
    "radio",
    "message",
    "scareTime",
    "groan",
    "chain",
  ])
    g[k] = Math.max(0, g[k] - dt);
  radioTick();
  decoyStep(dt);
  tickFuel(dt);
  if (state !== "play") return;
  combatStep(dt);
  if (state !== "play") return;
  if (g.hiding) {
    hidingTick(dt);
    return;
  }
  if (g.climbing) {
    altitude(dt);
    return;
  }
  if (g.reload) loadStep(dt);
  if(g.lift>0){
    const settle=g.lift*(1-Math.exp(-dt*6.6));
    g.pitch=Math.max(-1.19,g.pitch-settle);
    g.lift-=settle;
    if(g.lift<.00001)g.lift=0;
  }
  g.kick = Math.max(0, g.kick - dt * 7.5);
  g.punch = Math.max(0, g.punch - dt * 6.3);
  const focused=aiming||controller.aim;
  const padRate=dt*(1-.6*g.zoom);
  g.yaw-=controller.turn*padRate*3.56;
  g.pitch=clamp(g.pitch-controller.tilt*padRate*2.17,-1.19,1.19);
  g.zoom += (Number(focused || (mobile && shooting && g.slot === 4)) - g.zoom) * Math.min(1, dt * 12);
  let x = joy.x + controller.x + keys.has("KeyD") - keys.has("KeyA"),
    z = joy.y + controller.z + keys.has("KeyS") - keys.has("KeyW");
  let len = Math.hypot(x, z),
    fast =
      !g.dash && len > 0.1 &&
      (controller.sprint || keys.has("ShiftLeft") || keys.has("ShiftRight") || (mobile && !controller.used && len > 0.89)) &&
      g.stamina > 1 &&
      !g.exhausted &&
      !focused;
  if (g.sneak) fast = false;
  let distanceOnFoot = 0;
  const speed = g.sneak ? 2.87 : fast ? 7.4 : focused ? 3.1 : 4.75;
  if (len > 1) {
    x /= len;
    z /= len;
  }
  g.stamina = clamp(
    g.stamina + (fast ? -15 : g.air ? 0 : g.slash && g.edge > 0 ? 5 : isBlade(g.slot) ? 17 : 12) * dt,
    0,
    100,
  );
  if (g.stamina < 1 && !g.exhausted) callout("breath", 32);
  if (g.stamina < 1) g.exhausted = true;
  if (g.stamina > 27) g.exhausted = false;
  g.yaw += (keys.has("ArrowLeft") - keys.has("ArrowRight")) * dt * 2.43;
  g.pitch = clamp(g.pitch + (keys.has("ArrowUp") - keys.has("ArrowDown")) * dt * 1.37, -1.19, 1.19);
  if (dodgeTime > 0) {
    // The dodge already has a world heading. Arrow-key look changes yaw
    // later than the stick, so a second camera transform would bend it.
    walkStep(g.dashX * dodgeTime * 14, g.dashZ * dodgeTime * 14, true);
  }
  if (walkTime > 0 && len > 0.05) {
    let c = Math.cos(g.yaw),
      s = Math.sin(g.yaw);
    const beforeX = g.x, beforeZ = g.z;
    walkStep((x * c + z * s) * walkTime * speed, (z * c - x * s) * walkTime * speed);
    distanceOnFoot = g.air || g.dash ? 0 : delta(beforeX,beforeZ);
    const foot = Math.floor(g.bob / PI);
    const length = g.sneak ? 1.2 : fast ? 1.88 : focused ? 1.24 : 1.58;
    g.bob += distanceOnFoot * PI / length;
    if (Math.floor(g.bob / PI) !== foot) {
      if (!g.sneak) {
        wake(g.x, g.z, g.y, fast ? 0.61 : 0.38);
        if(g.y>2||g.room)play(g.y>2?"clang":"knock",fast?.104:.068,1.47,false,0,foot%2?.21:-.21,.17);
      }
      play(
        "steps",
        g.sneak ? 0.08 : g.room ? 0.22 : 0.37,
        0.92 + rnd() * 0.23,
        false,
        [0, 1.04, 2.04, 3.03][foot % 4],
        foot % 2 ? 0.18 : -0.18,
        0.44,
      );
    }
  }
  const exertion = clamp(distanceOnFoot/Math.max(.0001,dt*speed),0,1);
  g.stepping = (g.stepping||0) + (exertion-(g.stepping||0))*(1-Math.exp(-dt*14));
  carryMotion(dt,fast && exertion>.1,x*exertion);
  altitude(dt);
  for (let i = loot.length - 1; i >= 0; i--) {
    let o = loot[i];
    o.model.visible = delta(o.x, o.z) < 45 && (o.model.position.y < 1 || g.y > 2);
  }
  if (pendingShot(dt) || shooting || controller.fire || keys.has("KeyE")) {
    if (mobile && !controller.fire && opt.assist) aimAssist(dt);
    shoot();
  }
}
function step(dt) {
  if (g.shock) {
    g.shock = opt.scares ? Math.max(0, g.shock - dt) : 0;
    return;
  }
  elapsed += dt;
  g.time += dt;
  burstLight.intensity = Math.max(0, burstLight.intensity - 520 * dt);
  tickGates(dt);
  updateChips(dt);
  player(dt);
  eatMeal();
  survivalTick(dt);
  if (state !== "play") return;
  districtTick(dt);
  pressureTick(dt);
  terrorTick(dt);
  if (state !== "play") return;
  frequencyTick();
  sleepingPatient();
  ai(dt);
  if (state !== "play") return;
  if (!g.hiding && !g.climbing && g.y < 1.5) {
    patrol(dt);
    if (!arcadeMode()) objective(dt);
  } else g.near = null;
  if (state !== "play") return;
  if (arcadeMode()) arcadeTick(dt);
  else rescue();
  if (state !== "play") return;
  guideNeighbor(dt);
  for (let i = particles.length - 1; i >= 0; i--) {
    let a = particles[i];
    a.v.y -= dt * 15;
    a.pos.addScaledVector(a.v, dt);
    if ((a.life -= dt) < 0 || (a.drop && a.pos.y < a.floor)) {
      particles.splice(i, 1);
    }
  }
}
function render() {
  $("hud").classList.toggle("haunted", !!g.shock && opt.scares);
  if (g.shock && opt.scares) {
    faceFrame();
    return;
  }
  let shake = opt.calm
    ? 0
    : g.kick * (g.slot === 1 || g.slot === 5 ? 0.022 : g.slot === 3 ? 0.006 : 0.011) + g.pain * 0.031;
  animateLocals(elapsed);
  showNeighbors(elapsed);
  camera.position.set(
    g.x,
    eyeLevel() + (opt.calm ? 0 : -Math.cos(g.bob*2-.42)*(g.stepping||0)*(g.sneak?.008:.014+.009*(g.running||0))*(1-.82*g.zoom) - 0.115 * Math.sin(g.landing * PI)),
    g.z,
  );
  const punch = opt.calm ? 0 : g.punch * g.punch;
  camera.rotation.set(
    g.pitch + shake*.29 + punch * 0.012,
    g.yaw,
    (rnd() - 0.5) * shake + punch * g.punchSide * 0.016,
    "YXZ",
  );
  camera.fov =
    (camera.aspect < 0.84 ? 85 : 70) -
    g.zoom * (g.slot === 4 ? 41 : equippedMod("scope") ? 34 : 22) +
    (g.dash && !opt.calm ? 7 : 0);
  camera.updateProjectionMatrix();
  animateCrowd(elapsed);
  weather(elapsed, g);
  rainlightFrame();
  districtVisual(elapsed);
  campRender();
  terrorVisual(elapsed);
  kitVisual();
  soundscape();
  animateWeapon(g, elapsed);
  animateHands();
  drawHits();
  drawWorld();
  renderer.clearDepth();
  if (!g.hiding) renderer.render(weaponScene, weaponCamera);
  hud();
}
function tick(t) {
  requestAnimationFrame(tick);
  const frameTime = Math.max(0, (t - prev) * 0.001);
  let dt = Math.min(0.09, frameTime);
  prev = t;
  samplePad();
  // AudioContext time can freeze in an iframe. The animation clock must keep going.
  if (talking && t >= talking.expires) stopDialogue();
  if (state === "film") {
    filmFrame(Math.min(frameTime, 0.25));
    return;
  }
  if (state !== "play") return;
  if (!g.shock) adjustResolution(frameTime * 1000);
  if (g.hold > 0) {
    const r = Math.min(dt, g.hold);
    g.hold -= r;
    if (!opt.calm) dt -= 0.72 * r;
  }
  while (dt > 0.00001 && state === "play") {
    let stepSize = Math.min(dt, 0.025);
    step(stepSize);
    dt -= stepSize;
  }
  if (state === "play") render();
}
requestAnimationFrame(tick);
// Cache references rather than pixels, so an opening door still updates live.
function radarWalls(big) {
  if (big) return walls;
  if (!g.radarList || Math.abs(g.x-g.radarX)>8 || Math.abs(g.z-g.radarZ)>8) {
    g.radarX=g.x;
    g.radarZ=g.z;
    const list=g.radarList || (g.radarList=[]);
    list.length=0;
    for (const b of walls)
      if (b.l<=g.x+67 && b.r>=g.x-67 && b.t<=g.z+67 && b.b>=g.z-67) list.push(b);
  }
  return g.radarList;
}
function drawMap(big = false) {
  let cv = $(big ? "atlas" : "mini"),
    c = cv.getContext("2d"),
    size = cv.width,
    s = big ? size / 530 : size / 82;
  c.save();
  c.clearRect(0, 0, size, size);
  c.fillStyle = big ? "#121b19" : "#0b1716e8";
  c.fillRect(0, 0, size, size);
  c.translate(size / 2, size / 2);
  c.scale(s, s);
  if (!big) {
    c.rotate(g.yaw);
    c.translate(-g.x, -g.z);
  }
  for (let b of buildings) {
    if (!big && (Math.abs(b.x - g.x) > 64 || Math.abs(b.z - g.z) > 64)) continue;
    c.fillStyle = g.field.checked[b.id] ? "#2a302d" : "#3c6254";
    c.fillRect(b.x - 12, b.z - 12, 24, 24);
  }
  for (const b of radarWalls(big)) {
    if (b.h < 0) continue;
    if (!big && (b.l > g.x + 58 || b.r < g.x - 58 || b.t > g.z + 58 || b.b < g.z - 58)) continue;
    c.fillStyle = b.h > 4 ? "#505f53" : "#928a72";
    c.fillRect(b.l, b.t, b.r - b.l, b.b - b.t);
  }
  function dot(o, col, r) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(o.x, o.z, r, 0, 2 * PI);
    c.fill();
  }
  if (pathCells.length) {
    c.beginPath();
    c.strokeStyle = travelTarget() === points[g.stage] ? "#f5c34c" : "#75ffdb";
    c.lineWidth = big ? 1.44 : 0.84;
    c.setLineDash(big ? [3, 2] : [1.4, 1.3]);
    for (let v of pathCells) c.lineTo(...v);
    c.stroke();
    c.setLineDash([]);
  }
  for (const f of fuelSites)
    if (f.drum && !f.spent && (big || delta(f.x, f.z) < 39)) {
      c.fillStyle = "#ff953d";
      c.fillRect(f.x - 1.18, f.z - 1.18, 2.36, 2.36);
    }
  for (const f of liveFuel)
    if (big || delta(f.x, f.z) < 39) dot(f, "#fa591d99", f.burn ? (f.drum ? 2.55 : 3.25) : 5.3);
  const base = shopRooms.get(kit().base);
  if (base) dot(base, "#48fcb6", big ? 5 : 3.5);
  if (arcadeMode()) dot(arcadeTarget(), "#5dfed5", big ? 5 : 3);
  if(g.echoSource){
    const e=g.echoSource;
    c.strokeStyle="#78ffda";
    c.lineWidth=.85;
    c.beginPath();
    c.arc(e.x,e.z,opt.calm?3.6:2.6+2.5*((e.call*1.5)%1),0,2*PI);
    c.stroke();
  }
  if (recorder.visible) dot(recorder.position, "#3dffff", 2.4);
  if (ambulance.visible) dot(ambulance.position, "#ffffff", 2.4);
  for (const b of roofLots)
    if (big || delta(b.ladder.x, b.ladder.z) < 52) {
      c.fillStyle = "#ffa932";
      const l = b.ladder,
        w = big ? 3 : 2.1;
      c.fillRect(l.x - w, l.z - w, w * 0.54, w * 2);
      c.fillRect(l.x + w * 0.5, l.z - w, w * 0.54, w * 2);
      c.fillRect(l.x - w, l.z - 0.33, w * 2, 0.69);
    }
  for (const b of skyWalks)
    if (big || delta(b.x, b.z) < 58) {
      c.fillStyle = "#ffba5966";
      c.fillRect(b.x - 1.55, b.z - 8, 3.1, 16);
    }
  for (const m of relays) if (m.visible) dot(m.position, "#90ffdc", 2.12);
  for (const o of loot) if(big || (Math.abs(o.model.position.y-g.y)<1.2 && delta(o.x,o.z)<58))supplySymbol(c,o,big);
  for (let o of enemies)
    if (!o.dead && o.sleep !== 1 && (big || delta(o.x, o.z) < 31))
      dot(
        o,
        o.look === 6 ? "#d3f63e" : o.look === 7 ? "#ff931e" : o.look === 8 ? "#c1a2ff" : "#ff4839",
        o.type >= 3 ? 2.5 : o.look >= 6 ? 1.96 : 1.42,
      );
  points.forEach((o, i) => {
    if (arcadeMode() || (!big && g.stage !== i)) return;
    dot(o, i === g.stage ? "#ffc64e" : i < g.stage ? "#4ccaa5" : "#88989b", big ? 4 : 2.3);
    if (big) {
      c.fillStyle = "white";
      c.font = "bold 15px Arial";
      c.textAlign = "center";
      let labelX = clamp(
        o.x,
        -251 + c.measureText(o.name).width * 0.5,
        251 - c.measureText(o.name).width * 0.5,
      );
      c.lineWidth = 2.3;
      c.strokeStyle = "#0c191b";
      c.strokeText(o.name, labelX, o.z - 7);
      c.fillText(o.name, labelX, o.z - 7);
    }
  });
  mapDistricts(c, big);
  mapNeighbors(c, big);
  mapLeads(c, big);
  c.translate(g.x, g.z);
  c.rotate(-g.yaw);
  c.fillStyle = "#fff";
  c.beginPath();
  c.moveTo(0, -5);
  c.lineTo(-3.4, 3);
  c.lineTo(0, 1.2);
  c.lineTo(3.4, 3);
  c.fill();
  c.restore();
}
function setText(id, str) {
  const el=$(id);
  if(el.textContent===str)return;
  if(id==="radio" || id==="sub"){
    const parts=/^([^·“]{1,24}?(?:\s*·\s*|\s{2,}(?=“)))(.+)$/.exec(str);
    if(parts){
      const source=document.createElement("b");
      source.textContent=parts[1];
      el.replaceChildren(source,parts[2]);
      return;
    }
  }
  el.textContent=str;
}
// Follow the visible section of the map route, leaving clearance on either shoulder.
function routeTurn(dest) {
  if (pathCells.length < 3) return null;
  if (g.turn && g.turn.until > elapsed) return g.turn.point;
  const open = (x, z) => {
    const len = delta(x, z);
    if (len < 0.5) return true;
    if (!cueLaneClear(g.x, g.z, x, z)) return false;
    const dx = (x - g.x) / len,
      dz = (z - g.z) / len;
    for (let offset of [-0.4, 0.4])
      if (wallDist(g.x + dz * offset, g.z - dx * offset, dx, dz, len, 0, 0.32) < len - 0.2) return false;
    return true;
  };
  let point = null;
  if (!open(dest.x, dest.z)) {
    for (let i = pathCells.length - 2; i >= 0; i--) {
      const [x, z] = pathCells[i];
      if (!open(x, z) && point) break;
      point = { x, z };
      if (delta(x, z) > 28) break;
    }
  }
  g.turn = { point, until: elapsed + 0.14 };
  return point;
}
function waypointHeight(dx) {
  if (mobile && innerWidth > innerHeight && innerHeight < 540 && Math.abs(dx) > .26) {
    // Off-axis markers sit above the action buttons, still below the pause strip.
    return Math.max(19, Math.min(30, (innerHeight - 251) * 100 / innerHeight));
  }
  return Math.abs(dx) >= .425 ? 44 : 34;
}
function hud() {
  roomHUD();
  escapeHUD();
  supplyMarker();
  fuelHUD();
  const boss = g.boss || g.hunt,
    dest = g.relay ? points[g.stage] : travelTarget(),
    target = boss || g.relay || (dest === points[g.stage] && receiverGuide()) || dest;
  const d = delta(target.x, target.z),
    bend = !boss && !g.relay && target === dest && g.y < 1.5 && d > 4 && routeTurn(dest),
    guide = bend || target,
    a = angleDiff(g.yaw, Math.atan2(g.x - guide.x, g.z - guide.z));
  if (arcadeMode()) arcadeHUD(dest, d);
  else objectiveHUD(dest, d);
  kitHUD();
  combatCue();
  setText("hp", String(Math.ceil(g.hp)));
  setText("meds", String(g.med));
  updateInstruments();
  healthHUD();
  $("status").querySelector(".track i").style.width = g.hp + "%";
  $("status").querySelector(".stamina i").style.width = g.stamina + "%";
  let ammo = $("ammo").children,
    i = g.slot;
  const blade = isBlade(i);
  if (g.iconSlot !== i) {
    g.iconSlot = i;
    $("reload").innerHTML = icon(blade ? "guard" : "reload");
    $("reload").setAttribute("aria-label", blade ? "Parry" : "Reload");
    $("fire").innerHTML = icon(blade ? "knife" : "fire");
    $("fire").setAttribute("aria-label", blade ? "Attack" : "Fire");
  }
  $("reload").classList.toggle("cool", blade && g.guardCD > 0 && !g.guard);
  const count = blade ? String(Math.floor(g.stamina)) : String(g.ammo[i]).padStart(2, "0");
  const reserve = blade
    ? g.guard
      ? "PARRY"
      : g.guardCD
        ? "WAIT"
        : "STA"
    : "/ " + (i === 2 ? "∞" : g.reserve[i]);
  const title = g.reload ? "RELOADING…" : ammoHint(i,g.ammo[i],g.reserve[i],weapons[i].size)||weapons[i].name;
  if (ammo[0].textContent !== title) ammo[0].textContent = title;
  if (ammo[1].textContent !== count) ammo[1].textContent = count;
  if (ammo[2].textContent !== reserve) ammo[2].textContent = reserve;
  $("ammo").classList.toggle("loading", !!g.reload);
  if (g.reload) $("ammo").style.setProperty("--loaded", 1 - g.reload / g.loadDuration);
  $("ammo").classList.toggle(
    "empty",
    blade ? g.stamina < weapons[i].cost : g.ammo[i] < Math.min(4, weapons[i].size),
  );
  $("aim").classList.toggle("parry", !!g.guard);
  $("aim").classList.toggle(
    "danger",
    enemies.some((e) => {
      if (e.dead || !e.windup || (!blade && e.windup > .145)) return false;
      const dir = Math.atan2(g.x - e.x, g.z - e.z);
      return Math.abs(angleDiff(g.yaw, dir)) < 1.31 && clawContact(e, delta(e.x, e.z), dir);
    }),
  );
  $("noise").style.width = (g.quiet ? 0 : g.noise) + "%";
  setText("bait", g.decoyCD ? Math.ceil(g.decoyCD) + " s" : controller.used ? "→ Lure" : mobile ? "Lure" : "T · Lure");
  echoHud();
  $("bait").classList.toggle("cool", !!g.decoyCD);
  const defending =
    dest === points[g.stage] && g.zone && (dest.hold || (dest.exit && g.convoy ? 15 : 0));
  const guarding = escort?.arrive || 0;
  const pickup = g.runMode === "extraction" && g.trial.pack === 3;
  $("mission").classList.toggle("defending", !!defending || guarding > 0 || pickup);
  if (pickup) $("mission").style.setProperty("--held", Math.min(1, g.trial.hold / pickupTime()));
  if (guarding) $("mission").style.setProperty("--held", guarding / 3);
  if (defending) $("mission").style.setProperty("--held", Math.min(1, g.progress / defending));
  $("waypoint").hidden = boss
    ? d < 16 && Math.abs(a) < Math.atan(Math.tan((camera.fov * PI) / 360) * camera.aspect)
    : g.relay
      ? d < 2.45
      : d <
        (defending
          ? dest.room
            ? 5
            : 8
          : dest.room || dest === shelter || dest === trackedNeighbor()
            ? 2.3
            : 5);
  if (stationActive() && target !== dest) $("waypoint").hidden = !!g.interference || d < 2.85;
  if (opt.unobtrusive && !g.relay && !boss) $("waypoint").hidden = true;
  $("waypoint").classList.toggle("pursuit", !!boss);
  let dx = clamp(a / (2 * Math.atan(Math.tan((camera.fov * PI) / 360) * camera.aspect)), -0.43, 0.43);
  const edge = mobile ? Math.min(.43, .5 - 38 / Math.max(200, innerWidth)) : .43;
  $("waypoint").style.left = 50 + clamp(dx,-edge,edge) * 100 + "%";
  $("waypoint").style.top = waypointHeight(dx) + "%";
  $("waypoint").classList.toggle("bend", !!bend);
  $("waypoint").classList.toggle("relay", !!g.relay);
  $("waypoint").classList.toggle("detour", dest !== points[g.stage] && !boss);
  const label =
    (dx <= -0.425 ? "◀ " : "") +
    Math.round(bend ? delta(bend.x, bend.z) : d) +
    " M" +
    (dx >= 0.425 ? " ▶" : "");
  if ($("waypoint").firstChild.textContent !== label) $("waypoint").firstChild.textContent = label;
  $("hud").classList.toggle("firstCall", !!g.coldOpen);
  $("notice").hidden = !g.message;
  $("radio").hidden = !g.radio;
  $("spray").hidden = !g.spray || opt.calm;
  if (g.spray > 0) $("spray").style.opacity = 0.65 * smooth01(g.spray * 2.1);
  $("waypoint").style.opacity =
    !boss &&
    enemies.some(
      (e) =>
        !e.dead &&
        delta(e.x, e.z) < 5 &&
        Math.abs(angleDiff(g.yaw, Math.atan2(g.x - e.x, g.z - e.z))) < 0.42,
    )
      ? 0.18
      : 1;
  $("wound").style.opacity = g.pain * 3;
  $("wound").style.transform = "rotate(" + (g.yaw - (g.hurtDir || 0)) + "rad)";
  $("blood").style.opacity = clamp(g.pain * 1.86 + (g.hp < 28 ? 0.32 : 0), 0, 1);
  $("hitmark").style.opacity = g.hit * 7;
  $("hitmark").style.color = g.critical ? "#ff3125" : g.killHit ? "#ffba78" : "white";
  $("hitmark").style.transform = "scale(" + (opt.calm ? 1 : 1 + g.hit * (g.killHit ? 4 : 1.4)) + ")";
  $("aim").style.transform = "scale(" + (1 + (opt.calm?0:g.kick * 0.42) - g.zoom * 0.27) + ")";
  $("boss").hidden = !boss;
  if (boss) {
    const title = (boss.local ? localBoss[boss.local] : bossName[boss.type]).toUpperCase();
    if ($("boss").firstChild.textContent !== title) $("boss").firstChild.textContent = title;
    const cast = boss.warning > 0;
    $("boss").classList.toggle("casting", cast);
    if (cast) {
      const duration = boss.local === 2 ? 2.1 : boss.local === 1 ? 1.55 : boss.type === 4 ? 1.65 : 1.17;
      $("boss").style.setProperty("--cast", 1 - boss.warning / duration);
    }
    $("boss").lastChild.value = boss.hp / boss.max;
  }
  if (!g.nextMap || elapsed >= g.nextMap) {
    drawMap();
    updateBearing();
    g.nextMap = elapsed + (mobile ? 0.09 : 0.062);
  }
}
function resetInputs() {
  if (g) g.jumpBuffer = g.shotUntil = 0;
  clearPad();
  pointers.clear();
  keys.clear();
  joy.x = joy.y = 0;
  shooting = aiming = false;
  $("stick").firstChild.style.transform = "none";
  $("fire").classList.remove("pressed");
}
function lock() {
  if (!mobile && document.pointerLockElement !== renderer.domElement) {
    try {
      renderer.domElement.requestPointerLock?.()?.catch(() => {});
    } catch {}
  }
}
function homeToGame() {
  stopDialogue();
  resetInputs();
  modal = "";
  state = "play";
  $("overlay").hidden = $("home").hidden = true;
  $("hud").hidden = false;
  document.body.classList.toggle("mobile", mobile);
  prev = performance.now();
  mix();
  if (g.busPunch) {
    foley(g.busPunch === "bell" ? "stopBell" : "relay", 0.34, -0.18, 1);
    g.busPunch = false;
  }
  lock();
  if (g.savedRadio) {
    const { s, t, offset } = g.savedRadio;
    delete g.savedRadio;
    if (opt.sound && opt.speech) showRadio(s, t, offset);
  }
  if (g.pendingVoice) {
    const line = g.pendingVoice;
    delete g.pendingVoice;
    radio(line, 7.4);
  }
  if (g.startCall) {
    callout(g.startCall, 5);
    delete g.startCall;
  }
  render();
}
function resumeGame() {
  initAudio();
  homeToGame();
}
function suspend() {
  if (state === "paused" && talking?.transmission) saveRadio();
  stopDialogue();
  resetInputs();
  document.exitPointerLock?.();
  mix();
}
function pauseGame(map = false) {
  if (state !== "play" && state !== "paused") return;
  state = "paused";
  suspend();
  if (map) {
    dialog(
      "map",
      "Jakarta Map",
      "Route  //  " + (travelTarget().name || travelTarget().room),
      '<canvas id="atlas" width="720" height="720"></canvas><div class="mapCode"><b>✚ Medkit</b>　━ Supplies　 ● Civilian</div><p>Select a block to pin it. The green square in Sudirman is Safe Camp 04. Find Bayu at 1, Mira at 2 and Ratih at 3.</p>',
      [["Resume", resumeGame]],
    );
    drawMap(true);
    if (g.runMode === "extraction" || g.runMode === "horde")
      $("panel").querySelector("p").textContent = arcadeOrder();
    else $("atlas").onclick = pinLot;
  } else
    dialog(
      "pause",
      "Paused",
      (g.trial?.route != null ? "Night Shift" : arcadeMode() ? trials[g.runMode][0] : points[g.stage].name) +
        "  //  " +
        clockTime(g.time) +
        "  ·  " +
        g.kills +
        (g.kills === 1 ? " kill" : " kills") + "  ·  " + difficulties[g.mode].name,
      '<div class="pauseSignal"><small>' + (arcadeMode() ? "Objective" : storyStages[g.stage].title) +
        '</small><p>' + (arcadeMode() ? arcadeOrder() : storyOrder()) + '</p></div>'+pauseReadout(),
      [
        ["Resume", resumeGame],
        [arcadeMode() ? "Objective" : "Story Objective", () => briefing("live")],
        ["Field Bag", openBag],
        ["Leads", ledger],
        ["Jakarta Map", () => pauseGame(true)],
        [
          "Choose Weapon",
          () => {
            state = "play";
            armory();
          },
        ],
        ["Radio Log", journal],
        ["How to Play", guide],
        ["Settings", settings],
        ["Main Menu", home],
      ],
    );
}
function clockTime(s) {
  return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
}
function lastTransmission() {
  const line = {
    infection: "Infection reached 100%. Use an antiviral in the Field Bag before your pulse falls.",
    claw: "A claw got through. Wait for the shoulder to draw back, then dodge sideways or parry with a blade.",
    fire: "The fire caught you. Keep a car length between you and a leaking tank. Wait for the flames to die.",
    launcher: "You were inside your own blast. Switch to the pistol if the target is closer than four metres.",
    charge: "The Broodmother caught you in her lane. Cross the red line sideways as she lowers her head.",
    scream: "The scream broke through. Focus fire during the warning or get behind a wall.",
    slam: "The Butcher hit the ground. Move outside the red circle before the hammer drops.",
    tracks: "The train swept the tracks. Stand in the gap between the two red rails.",
    pulse: "The broadcast overloaded your radio. Throw a Lure near the Broadcaster during its pulse.",
    burst: "A carrier burst beside you. Back away when the red sacs start to swell.",
    acid: "The acid pool burned through your boots. Move off the splash and shoot the next Spitter as it inhales.",
  };
  return line[g.lastHarm] || "The radio falls silent. The horde drowns out your last footsteps.";
}
function endGame(won, seen = false) {
  if (arcadeMode() || (!won && g.runMode === "nightmare")) return finishArcade(won);
  if (won && !seen) {
    save("cleared", true);
    storeTape();
    playFilm(true);
    return;
  }
  state = "end";
  suspend();
  if (!won && opt.barks) speak("lost");
  let best = read("best") || 0;
  if (g.kills > best) save("best", (best = g.kills));
  if (won && g.runMode === "story") {
    checkpoint = null;
    save("checkpoint", null);
  }
  let text = won ? ending()+campEnding() : lastTransmission();
  const casualties = neighbors.reduce((mask, n) => (kit().lost[n.id] ? mask | (1 << n.id) : mask), 0);
  if (won) {
    const lines = endingVoices();
    if (casualties) lines.push("absent" + casualties);
    if (soundBank[lines[0]]) playSequence(lines);
  }
  if (won && casualties) {
    const missing = neighbors.filter((n) => kit().lost[n.id]).map((n) => n.name);
    text +=
      missing.length === 1
        ? " In the tent, an empty chair still bears the name " + missing[0] + "."
        : " In the tent, the empty chairs still bear the names " +
          missing.slice(0, -1).join(", ") +
          " and " +
          missing.at(-1) +
          ".";
  }
  const actions =
    checkpoint && g.runMode === "story" ? [["Retry Checkpoint", () => startGame(checkpoint)]] : [];
  if (won && g.runMode === "story" && g.booth) {
    const snapshot = g.booth;
    actions.push(["Rewind to 93 FM", async () => {
      await startGame(snapshot);
      if (state !== "play") return;
      saveProgress();
      studio();
    }]);
  }
  actions.push(["Restart", () => startGame(null, true, g.runMode)], ["Main Menu", home]);
  dialog(
    "end",
    won ? "Escaped Jakarta" : "Infected",
    won
      ? fourthSignal()
        ? "Ending 4 / The Real Voice"
        : g.field.dual
          ? "Ending 3 / Two Channels"
          : g.convoy
            ? "Ending 1 / Three Knocks"
            : "Ending 2 / Dead Air"
      : "Signal Lost",
    "<p>" +
      text +
      "</p>" +
      (won ? '<details class="archive"><summary>After the flight · field notes</summary>' + tapeShelf() + '</details>' : "") +
      "<label>Civilians at Safe Camp<b>" +
      g.field.saved.filter(Boolean).length +
      " / 3</b></label><label>Leads solved / Sites searched<b>" +
      g.field.quests.filter((q) => q === 2).length +
      " / " +
      Object.keys(g.field.checked).length +
      "</b></label><label>Time<b>" +
      clockTime(g.time) +
      "</b></label><label>Kills / Best<b>" +
      g.kills +
      " / " +
      best +
      "</b></label><label>Headshots<b>" +
      g.headshots +
      "</b></label><label>Fuel blast kills<b>" +
      g.field.fuelKills +
      "</b></label>",
    actions,
    false,
  );
}
$("start").onclick = () => briefing("new");
$("resume").onclick = () => briefing("continue");
$("mission").onclick = () => briefing("live");
$("status").onclick=()=>{if(state==="play")openBag()};
$("inspect").onclick = contextAction;
$("treat").onclick = () => { if(nearbyAid())heal(); };
$("leads").onclick = ledger;
$("bait").onclick = decoy;
$("echo").onclick = reverseCall;
$("map").onclick = () => pauseGame(true);
$("pause").onclick = () => pauseGame();
document.addEventListener("pointerlockchange", () => {
  let locked = !!document.pointerLockElement;
  if (!locked && wasLocked && state === "play" && !mobile) pauseGame();
  wasLocked = locked;
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) resumeAudio();
  if (document.hidden && state === "play") pauseGame();
  else if (document.hidden && state !== "film") stopDialogue();
  if (document.hidden && state === "film" && talking) {
    reel.voiceResume = { line: talking.line, offset: voiceCursor() };
    stopDialogue();
  } else if (!document.hidden && state === "film" && reel?.voiceResume) {
    const { line, offset } = reel.voiceResume;
    delete reel.voiceResume;
    speak(voiceId(line), line, null, null, offset);
  }
  mix();
});
window.addEventListener("blur", () => {
  if (state === "play") pauseGame();
});
document.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  if (state === "paused" && modal === "bag") {
    if(e.code==="KeyI")return resumeGame();
    if(e.code==="KeyH"){e.preventDefault();$("panel").querySelector(".packAid button")?.click();return}
  }
  if (state === "paused" && modal === "briefing" && e.code === "KeyL") {
    e.preventDefault();
    resumeGame();
    return;
  }
  if(state==="paused" && modal==="dial"&&e.code==="Tab"){e.preventDefault();return resumeGame()}
  let k = e.code;
  if (state === "film" && ["Escape", "Space", "Enter"].includes(k)) {
    e.preventDefault();
    finishFilm();
    return;
  }
  if (state !== "play") {
    if (
      (k === "Escape" && !$("overlay").hidden && !$("close").hidden) ||
      (k === "KeyM" && modal === "map")
    )
      back();
    return;
  }
  e.preventDefault();
  keys.add(k);
  if (k === "Escape" || k === "KeyP") pauseGame();
  if (k === "KeyM") pauseGame(true);
  if (k === "KeyG") return contextAction();
  if (g.hiding || g.climbing || g.shock) return;
  if (k === "Tab")return weaponDial();
  if (k === "KeyI") return openBag();
  if (k === "KeyZ") return quickStance();
  if (k === "KeyK") return bootKick();
  if (k === "KeyU") return toggleLight();
  if (k === "KeyC") jump();
  if (k === "KeyE") triggerTap();
  if (k === "KeyR") reload();
  if (k === "KeyQ") swap();
  if (k === "KeyT") decoy();
  if (k === "KeyY") reverseCall();
  if (k === "KeyJ") journal();
  if (k === "KeyL") return briefing("live");
  if (k === "KeyN") ledger();
  if (k === "Digit0") swap(9);
  if (k === "KeyV") swap(10);
  if (k === "KeyB") armory();
  if (k === "KeyF") slash();
  if (k === "KeyX") turnAround();
  if (k === "KeyH") heal();
  if (k === "Space") dash();
  if (/^Digit[1-9]$/.test(k)) swap(+k[5] - 1);
});
document.addEventListener("keyup", (e) => keys.delete(e.code));
function turnAround() {
  g.yaw += PI;
  g.lift = g.pitch = 0;
}
function look(dx, dy, touch = false) {
  let rate = opt.sens * 0.000021 * (touch ? 2.1 : 1) * (1 - g.zoom * 0.47);
  g.yaw -= dx * rate;
  g.pitch = clamp(g.pitch - dy * rate, -1.19, 1.19);
}
document.addEventListener("mousemove", (e) => {
  if (
    state === "play" &&
    !mobile &&
    (document.pointerLockElement || e.buttons || !renderer.domElement.requestPointerLock)
  )
    look(e.movementX, e.movementY);
});
document.addEventListener(
  "pointerdown",
  (e) => {
    if (e.pointerType === "touch" && !mobile) {
      mobile = true;
      document.body.classList.add("mobile");
    }
    if (state !== "play") return;
    let id = e.target.closest("button")?.id;
    if (id === "bag" || id === "mission" || id === "bait" || id === "echo" || id === "leads" || id === "inspect" || id === "treat") return;
    if (g.shock || g.hiding || g.climbing || id === "pause" || id === "map" || e.target.closest("#ammo,#status"))
      return;
    e.preventDefault();
    if (e.pointerType === "mouse" && !mobile) {
      lock();
      if (e.button === 0) {
        shooting = true;
        triggerTap();
      }
      if (e.button === 2) {
        if (isBlade(g.slot)) guard();
        else aiming = true;
      }
      return;
    }
    let act = { stance: quickStance, swap: () => swap(), heal, reload, melee: slash, dash, jump }[id];
    if (act) {
      act();
      return;
    }
    let type = id === "fire" ? "fire" : e.clientX < innerWidth * 0.42 ? "move" : "look";
    // A tap never turns the camera. Only one finger owns each control until release.
    for (const active of pointers.values()) if (active.type === type) return;
    const ptr = { type, x: e.clientX, y: e.clientY };
    if (type === "fire") {
      shooting = true;
      $("fire").classList.add("pressed");
      if (opt.assist) aimAssist(0.03);
      triggerTap();
    }
    if (type === "move") {
      let b = $("stick").getBoundingClientRect();
      if (
        Math.abs(ptr.x - b.x - b.width / 2) < b.width &&
        Math.abs(ptr.y - b.y - b.height / 2) < b.height
      ) {
        ptr.x = b.x + b.width / 2;
        ptr.y = b.y + b.height / 2;
        stick(e, ptr);
      }
    }
    pointers.set(e.pointerId, ptr);
  },
  { passive: false },
);
function stick(e, p) {
  let r = $("stick").offsetWidth * 0.39,
    x = (e.clientX - p.x) / r,
    y = (e.clientY - p.y) / r,
    l = Math.max(1, Math.hypot(x, y));
  joy.x = x / l;
  joy.y = y / l;
  $("stick").firstChild.style.transform = "translate(" + r * joy.x + "px," + r * joy.y + "px)";
}
document.addEventListener("pointermove", (e) => {
  let ptr = pointers.get(e.pointerId);
  if (!ptr || state !== "play") return;
  if (ptr.type === "move") stick(e, ptr);
  else {
    // Drag Fire to aim with two thumbs. A separate look finger takes priority.
    // Track both coordinates so lifting that finger cannot apply a buffered turn.
    let steer = true;
    if (ptr.type === "fire") {
      for (const active of pointers.values()) if (active.type === "look") steer = false;
    }
    if (steer) look(e.clientX - ptr.x, e.clientY - ptr.y, true);
    ptr.x = e.clientX;
    ptr.y = e.clientY;
  }
});
function release(e) {
  if (e.pointerType === "mouse") {
    if (!e.button) shooting = false;
    if (e.button === 2) aiming = false;
  }
  let p = pointers.get(e.pointerId);
  if (!p) return;
  if (p.type === "fire") {
    shooting = false;
    $("fire").classList.remove("pressed");
  }
  if (p.type === "move") {
    joy.x = joy.y = 0;
    $("stick").firstChild.style.transform = "none";
  }
  pointers.delete(e.pointerId);
}
document.addEventListener("pointerup", release);
document.addEventListener("pointercancel", release);
document.addEventListener("wheel", (e) => {
  if (state === "play" && !g.climbing && !g.hiding) swap(cycleWeapon(e.deltaY > 0 ? 1 : -1));
});
