"use strict";
// Names and locations connect the handwritten notes already in the shops.
const neighbors = [
  {
    name: "Dini",
    place: "Sudirman Auto Repair",
    cx: -20,
    cz: 140,
    look: 2,
    line: "Raka, I'm Dini. Someone was calling me in Mom's voice. Can I come with you?",
    reply: "I'm at the tent now. If you find Iwan at the diner, tell him those two knocks were mine.",
  },
  {
    name: "Iwan",
    place: "Tegal Diner",
    cx: -20,
    cz: 180,
    look: 0,
    line: "I came to pick up Dini. Then something knocked from inside the fridge. Please, get me out of here.",
    reply: "Mom's rice is still warm. I left a portion for her on the table at camp.",
  },
  {
    name: "Mrs. Yati",
    place: "24h Pharmacy",
    cx: 60,
    cz: 140,
    look: 1,
    line: "I'm Dini's mother. My phone's back home, Raka. Why can I hear my own voice on the radio?",
    reply: "I'm at camp now, dear. The radio in the tent keeps calling my name.",
  },
];
const shelter = { x: 4, z: 150, name: "Safe Camp 04" };
let escort = null,
  tent,
  zoneRing;
function setupNeighbors() {
  for (const [i, n] of neighbors.entries()) {
    n.id = i;
    n.b = shopRooms.get(lot(n.cx, n.cz));
    n.rig = survivor(n.look, true);
    n.rig.root.visible = false;
    const pin = box(n.rig.root, "!#ffcf66", 0, 2.13, 0, 0.148, 0.148, 0.148);
    pin.rotation.z = PI / 4;
    n.pin = pin;
  }
  tent = group(scene, shelter.x, 0, shelter.z);
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      const pole = group(tent, s * 1.77, 0, k * 2.12);
      cyl(pole, 0x859692, 0, 1.425, 0, 0.071, 2.85, 0.071);
      box(pole, 0xf49624, 0, 0.34, 0, 0.14, 0.68, 0.14);
      for (let i = 0; i < 3; i++) box(pole, 0x30302a, 0, 0.21 + i * 0.16, 0, 0.146, 0.073, 0.146);
      solid(shelter.x + s * 1.77, shelter.z + k * 2.12, 0.14, 0.14, 2.87);
    }
    box(tent, 0xbe7724, s * 0.95, 3.18, 0, 2.21, 0.105, 4.72).rotation.z = -s * 0.392;
    box(tent, 0x173c3b, 0, 2.651, s * 2.16, 3.76, 0.63, 0.12);
    sign(tent, "SAFE CAMP 04", 0, 2.65, s * 2.235, 3.59, 0.537, "#126152", "#fff7d9").rotation.y =
      s < 0 ? PI : 0;
    box(tent, "!#a9fff0", 0, 2.29, s * 2.16, 2.14, 0.043, 0.08);
    box(tent, 0x134037, s * 1.799, 2.65, 0, 0.083, 0.49, 4.41);
    for (const k of [0, 1])
      box(tent, "!#daf7e7", s * 1.862, 2.65, 0, 0.03, k ? 0.355 : 0.086, k ? 0.09 : 0.355);
  }
  // Field dispatch table on the kerb side, leaving both approaches clear.
  const desk = group(tent, 1.52, 0, 0);
  box(desk, 0x456765, 0, 0.825, 0, 0.69, 0.094, 2.68);
  solid(shelter.x + 1.52, shelter.z, 0.69, 2.68, 0.9);
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) box(desk, 0x8c9e91, s * 0.235, 0.42, k * 1.19, 0.049, 0.83, 0.053);
    box(desk, 0x374039, 0, 0.31, s * 0.626, 0.635, 0.621, 1.02);
    for (const k of [-1, 1]) box(desk, 0x8f8156, 0, 0.315, s * 0.626 + k * 0.31, 0.65, 0.64, 0.052);
    box(desk, 0x178571, 0.03, 1.05, s * 1.02, 0.458, 0.363, 0.459);
    for (const k of [0, 1])
      box(desk, 0xf2ecd7, -0.21, 1.056, s * 1.02, 0.032, k ? 0.236 : 0.061, k ? 0.061 : 0.236);
    flat(desk, 0xb2aa96, -0.09, 0.884, s * 0.397, 0.34, 0.28).rotation.z = 0.31 * s;
  }
  box(desk, 0x152126, 0.034, 1.07, 0, 0.35, 0.41, 0.58);
  box(desk, "!#ffb358", -0.149, 1.12, 0, 0.015, 0.097, 0.43);
  cyl(desk, 0x303337, 0.116, 1.565, 0.198, 0.021, 0.69, 0.021);
  for (let i = 0; i < 6; i++) box(desk, 0x607279, -0.151, 1.024, -0.167 + i * 0.069, 0.027, 0.053, 0.039);
  flat(tent, lamps.pool, 0, 0.04, 0, 5.2, 6.1);
  batch(tent);
  freezeScenery(tent);
  zoneRing = mesh(
    scene,
    new T.RingGeometry(1.73, 1.82, 28),
    new T.MeshBasicMaterial({ color: 0x69fcd9, transparent: true, opacity: 0.72, depthWrite: false }),
    shelter.x,
    0.055,
    shelter.z,
  );
  zoneRing.rotation.x = -PI / 2;
  zoneRing.visible = false;
}
function returnHome(n) {
  Object.assign(n, {
    x: n.cx + 3.83,
    z: n.cz - 5.38,
    phase: 0,
    crouch: 1,
    walk: 0,
    fear: 0,
    wait: 0,
    arrive: 0,
    next: null,
  });
  n.rig.root.visible = false;
}
function resetNeighbors() {
  escort = null;
  for (const n of neighbors) {
    returnHome(n);
    if (g.field.saved[n.id]) settleNeighbor(n);
  }
  zoneRing.visible = false;
}
function trackedNeighbor() {
  const k = g.field.track;
  return typeof k === "string" && k[0] === "r" ? neighbors[Number(k.slice(1))] : null;
}
function escortGoal() {
  if (!escort) return null;
  return escort.fear || escort.wait ? escort : shelter;
}
function inviteNeighbor(n) {
  if (escort) return note("Escort " + escort.name + " to camp first", 2);
  if (g.field.saved[n.id]) return;
  n.peril = 0;
  escort = n;
  g.field.track = "r" + n.id;
  saveProgress(n.b);
  plotRoute();
  radio(n.name.toUpperCase() + " · " + n.line, 5.5);
  note("Escort to the green circle at Safe Camp 04", 2.1);
}
function settleNeighbor(n) {
  Object.assign(n, {
    x: shelter.x - 0.97,
    z: shelter.z + (n.id - 1) * 1.11,
    fear: false,
    wait: false,
    walk: 0,
  });
}
function completeEscort(n) {
  g.field.saved[n.id] = true;
  escort = null;
  g.field.track = null;
  g.field.parts += 1;
  g.med = Math.min(5, g.med + 1);
  settleNeighbor(n);
  saveProgress(shelter);
  plotRoute();
  const total = g.field.saved.filter(Boolean).length;
  radio(
    total === 3
      ? "DINI · All three of us are in the tent, Raka. Please turn off that radio. There's a fourth voice."
      : n.name.toUpperCase() + " · " + n.reply,
    6,
  );
  play("reload", 0.43, 1.22);
  note("Rescued " + total + "/3 · +1 part", 2.5);
}
function escortTask(dest) {
  const n = escort || trackedNeighbor();
  if (!n) return "";
  if (!escort) return "Find at " + n.place;
  if (n.fear) return "Clear zombies near " + n.name;
  if (n.wait) return g.y > 1.45 ? "Get back to street level with " + n.name : "Return to " + n.name;
  if (n.arrive) return "Defend camp · " + Math.ceil(3 - n.arrive) + "s";
  return "Escort " + n.name + " · " + Math.round(delta(n.x, n.z)) + " m";
}
function pathClear(n, x, z) {
  const d = delta(x, z, n);
  if (d < 0.01) return true;
  const dx = (x - n.x) / d,
    dz = (z - n.z) / d;
  for (const off of [0, -0.32, 0.32])
    if (wallDist(n.x + dz * off, n.z - dx * off, dx, dz, d, 0, 0.55) < d - 0.02) return false;
  return true;
}
// Use the horde's existing distance field. One adult walks on the ground at a time.
function followStep(n, dt, d) {
  n.walk = 0;
  if (d < 1.27 || g.hiding || g.y > 1.45) return;
  let target = g;
  if (pathClear(n, g.x, g.z)) n.next = null;
  else {
    if (!n.next || delta(n.next.x, n.next.z, n) < 0.18 || !pathClear(n, n.next.x, n.next.z)) {
      const i = cell(n.x, n.z);
      let best = 1e6;
      n.next = null;
      for (const step of [-1, 1, N, -N, -N + 1, N - 1, N + 1, -N - 1, 0]) {
        const k = i + step,
          score = flow[k];
        if (score >= best || score > flow[i]) continue;
        const x = ((k % N) - 125) * 2,
          z = (Math.floor(k / N) - 125) * 2;
        if (delta(x, z, n) < 0.16 || !pathClear(n, x, z)) continue;
        n.next = { x, z };
        best = score;
      }
    }
    if (!n.next) return;
    target = n.next;
  }
  const dx = target.x - n.x,
    dz = target.z - n.z,
    len = Math.hypot(dx, dz);
  if (len < 0.01) return;
  const step = Math.min(len, dt * (d > 4 ? 5.65 : 3.78));
  const x = n.x,
    z = n.z;
  move(n, (dx * step) / len, (dz * step) / len, 0.295);
  n.walk = Math.hypot(n.x - x, n.z - z);
  n.phase += n.walk * 3.94;
  n.dir = Math.atan2(dx, dz);
}
function guideNeighbor(dt) {
  const n = escort;
  if (!n) return;
  const d = delta(n.x, n.z),
    atPost = delta(shelter.x, shelter.z, n) < 3 && delta(shelter.x, shelter.z) < 2.35;
  const fear =
    !g.cover &&
    enemies.some(
      (e) =>
        !e.dead &&
        !e.sleep &&
        e.floor < 1.5 &&
        delta(e.x, e.z, n) < (atPost ? 5 : 2.45) &&
        pathClear(n, e.x, e.z),
    );
  if (neighborDanger(n, dt, fear)) return;
  const wait = d > (n.wait ? 10 : 13) || g.y > 1.45 || !!g.hiding;
  if (fear !== n.fear || wait !== n.wait) {
    n.fear = fear;
    n.wait = wait;
    plotRoute();
  }
  n.walk = 0;
  if (fear || wait) {
    n.arrive = 0;
    return;
  }
  if (atPost && g.y < 0.35) {
    n.arrive += dt;
    if (n.arrive >= 3) completeEscort(n);
    return;
  }
  n.arrive = 0;
  followStep(n, dt, d);
}
function showNeighbors(t) {
  tent.visible = delta(shelter.x, shelter.z) < 64;
  zoneRing.visible = !!escort && tent.visible;
  for (const n of neighbors) {
    const { root, legs, head, arm } = n.rig;
    const safe = g.field.saved[n.id];
    const guide = safe && n.id === 0 && stationActive() && delta(120, 0) < 30;
    const stand = guide ? { x: receivers[g.field.channel].x, z: -1.09 } : n;
    n.pin.visible = !safe;
    root.visible = !kit().lost[n.id] && delta(stand.x, stand.z) < (n === escort ? 45 : safe ? 12 : 22);
    if (!root.visible) continue;
    const walking = n === escort && n.walk > 0.0001;
    // Lower the hips as the knees fold. Stand up on recruitment.
    const low = n.fear || (!safe && n !== escort);
    const dt = clamp(t - (n.rig.lastT ?? t - 0.025), 0, 0.1);
    n.rig.lastT = t;
    n.crouch += clamp(Number(low) - n.crouch, -dt * 2.6, dt * 2.6);
    n.motion = (n.motion || 0) + (Number(walking) - (n.motion || 0)) * (1 - Math.exp(-dt * 15));
    const bend = smooth01(n.crouch),
      amount = n.motion * (1 - bend),
      stride = 0.54 * Math.cos(n.phase) * amount;
    const sink =
      0.818 * (1 - Math.cos(1.08 * bend)) +
      0.023 * (1 - bend) +
      amount * (0.036 + 0.041 * Math.cos(2 * n.phase));
    root.position.set(stand.x, (roomAt(stand.x, stand.z) ? 0.165 : 0) - sink * root.scale.y, stand.z);
    const dir = guide
      ? Math.atan2(g.x - stand.x, g.z - stand.z)
      : walking
        ? n.dir
        : safe
          ? PI / 2 + 0.18 * Math.sin(n.id + t)
          : Math.atan2(g.x - n.x, g.z - n.z);
    root.rotation.y += angleDiff(dir, root.rotation.y) * (1 - Math.exp(-dt * 10));
    // Match the 1.595 m cycle in followStep. Solve the knee from the ankle
    // target so the planted foot travels backwards as the root moves forwards.
    for (let i = 0; i < 2; i++) {
      const phase = (n.phase / (2 * PI) + i * 0.5) % 1;
      const step = clamp((phase - 0.39) / 0.61, 0, 1);
      const toe = Math.sin(step * PI) * 0.193 * amount;
      const forward = (phase < 0.39 ? 0.5 - phase / 0.39 : smooth01(step) - 0.5) * 1.595 * 0.39 * amount;
      const height = 0.818 - sink - toe;
      const dist = clamp(Math.hypot(forward, height), 0.12, 0.8179);
      const knee = Math.acos(clamp((dist * dist - 0.418 ** 2 - 0.4 ** 2) / (0.836 * 0.4), -1, 1));
      const leg = legs[i];
      leg.rotation.x =
        -Math.atan2(forward, height) - Math.atan2(0.4 * Math.sin(knee), 0.418 + 0.4 * Math.cos(knee));
      leg.knee.rotation.x = knee;
      leg.end.rotation.x = -leg.rotation.x - knee + toe * 1.38;
    }
    head.rotation.x = n.fear ? 0.48 : 0.08 + 0.055 * Math.sin(3 * t);
    head.rotation.y = 0.16 * Math.sin(t * 1.68 + n.id);
    arm.rotation.x = guide ? -2.42 + 0.22 * Math.sin(t * 4) : -0.22 - 0.83 * bend - stride * 0.6;
    actSurvivor(n.rig, t, delta(stand.x, stand.z), stride, bend, guide);
    n.rig.shade.position.y = 0.024 + sink;
  }
}
function neighborLog() {
  const saved = g.field.saved;
  return neighbors
    .map((n) =>
      saved[n.id]
        ? "<section><small>SAFE CAMP 04　/　" + n.name + "</small><p>" + n.reply + "</p></section>"
        : "",
    )
    .join("");
}
function neighborLeads() {
  return neighbors
    .map((n) => {
      if (kit().lost[n.id]) return "<button disabled>" + n.name + " · Lost</button>";
      const done = g.field.saved[n.id],
        active = n === escort || n === trackedNeighbor();
      return (
        '<button data-go="r' +
        n.id +
        '" ' +
        (done || (escort && n !== escort) ? "disabled" : "") +
        ' class="' +
        (active ? "active" : "") +
        '"><span>SURVIVOR　/　' +
        (done
          ? "Safe"
          : n === escort
            ? "Escorting"
            : n.place + " · " + Math.round(delta(n.x, n.z)) + " m") +
        "</span>" +
        n.name +
        "<small>" +
        (done
          ? campPerks[n.id] + (g.field.rescueUsed & (1 << n.id) ? " · Used" : "")
          : n === escort
            ? "Stay close. Hold the camp circle for three seconds."
            : "Escort to Safe Camp 04. " + campPerks[n.id]) +
        "</small></button>"
      );
    })
    .join("");
}
function mapNeighbors(c, big) {
  c.fillStyle = "#72ffd8";
  c.fillRect(shelter.x - 2.5, shelter.z - 2.5, 5, 5);
  for (const n of neighbors) {
    if (kit().lost[n.id] || g.field.saved[n.id] || (!big && delta(n.x, n.z) > 46)) continue;
    c.fillStyle = n.fear ? "#ff905d" : "#ffda6b";
    c.beginPath();
    c.arc(n.x, n.z, big ? 4 : 2, 0, PI * 2);
    c.fill();
  }
}
