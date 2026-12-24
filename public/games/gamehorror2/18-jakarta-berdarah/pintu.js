"use strict";
// A shutter faces the avenue. The other two entrances stay open for escape.
const gates = [],
  stock = [],
  chips = [],
  movingGates = new Set();
let steelPanels, shopGlass, shardBatch, parcelBatches;
function shopPanel(glass) {
  const map = texture(512, 352, (c) => {
    if (glass) {
      const grad = c.createLinearGradient(0, 0, 130, 352);
      grad.addColorStop(0, "#b9faff73");
      grad.addColorStop(0.49, "#3587a04d");
      grad.addColorStop(1, "#214964a3");
      c.fillStyle = grad;
      c.fillRect(0, 0, 512, 352);
      c.fillStyle = "#dcffff36";
      for (const [x, w] of [
        [25, 18],
        [54, 69],
        [345, 31],
        [387, 9],
      ]) {
        c.beginPath();
        c.moveTo(x, 352);
        c.lineTo(x + 185, 0);
        c.lineTo(x + w + 185, 0);
        c.lineTo(x + w, 352);
        c.fill();
      }
      for (const x of [0, 253, 506]) {
        c.fillStyle = "#284347";
        c.fillRect(x, 0, 6, 352);
        c.fillStyle = "#abc5cb";
        c.fillRect(x, 0, 2, 352);
      }
      c.fillStyle = "#7edad5ba";
      c.fillRect(0, 206, 512, 4);
      c.fillRect(0, 239, 512, 2);
      for (let i = 0; i < 16; i++) c.fillRect(i * 32 + 6, 219, 22, 9);
      // A small star fracture catches the light, kept off the aiming line.
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          len = 24 + Math.sin(i * 7) * 18;
        c.beginPath();
        c.moveTo(362, 163);
        c.lineTo(362 + Math.cos(a) * 13, 163 + Math.sin(a) * 13);
        c.lineTo(362 + Math.cos(a + 0.23) * len, 163 + Math.sin(a + 0.23) * len);
        c.strokeStyle = "#edffffab";
        c.stroke();
      }
    } else {
      for (let j = 0; j < 352; j += 12) {
        c.fillStyle = j % 24 ? "#34484b" : "#3e5050";
        c.fillRect(0, j, 512, 12);
        c.fillStyle = "#60706b";
        c.fillRect(0, j, 512, 2);
        c.fillStyle = "#142226";
        c.fillRect(0, j + 9, 512, 3);
      }
      for (let i = 0; i < 640; i++) {
        c.fillStyle = i % 3 ? "#150d0922" : "#bd693e40";
        c.fillRect((i * 337) % 512, (i * 139) % 350, 1 + (i % 3), 4 + (i % 29));
      }
      c.fillStyle = "#192322";
      c.fillRect(0, 324, 512, 28);
      c.fillStyle = "#cd9a45";
      for (let x = -10; x < 520; x += 48) {
        c.beginPath();
        c.moveTo(x, 348);
        c.lineTo(x + 18, 328);
        c.lineTo(x + 40, 328);
        c.lineTo(x + 22, 348);
        c.fill();
      }
      c.fillStyle = "#142526";
      c.fillRect(203, 143, 106, 94);
      c.strokeStyle = "#87e6c7";
      c.lineWidth = 3;
      c.strokeRect(208, 148, 96, 84);
      c.lineWidth = 6;
      for (let y of [177, 195]) {
        c.beginPath();
        c.moveTo(233, y + 11);
        c.lineTo(256, y - 6);
        c.lineTo(279, y + 11);
        c.stroke();
      }
      c.fillStyle = "#d6e5d5";
      c.fillRect(230, 213, 52, 6);
      for (let x of [6, 497]) {
        c.fillStyle = "#131d21";
        c.fillRect(x, 0, 9, 352);
      }
    }
  });
  return fuelPool(
    planeG,
    new T.MeshBasicMaterial({ map, side: T.DoubleSide, transparent: glass, depthWrite: !glass }),
    64,
  );
}
function setupShops() {
  steelPanels = shopPanel(false);
  shopGlass = shopPanel(true);
  const chip = new T.BufferGeometry();
  chip.setAttribute(
    "position",
    new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.3, 0, -0.2, 0.6, 0], 3),
  );
  shardBatch = fuelPool(
    chip,
    new T.MeshBasicMaterial({
      color: 0xc1f6ff,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    }),
    64,
  );
  for (const b of buildings) {
    for (const glass of [false, true]) {
      const x = glass ? b.x : b.x - Math.sign(b.x) * 12,
        z = glass ? b.z - 12 : b.z;
      solid(x, z, glass ? 4.79 : 0.19, glass ? 0.14 : 4.79, 3.39);
      const wall = walls.at(-1),
        gate = { b, x, z, glass, wall, lift: 0, open: false };
      wall.gate = gate;
      gates.push(gate);
    }
  }
  setupStock();
}
function refreshGate(a, open) {
  a.wall.h = open ? -1 : 3.39;
  // Only the three cells across the opening can have changed.
  for (let i = -2; i <= 2; i += 2) {
    const x = a.x + (a.glass ? i : 0),
      z = a.z + (a.glass ? 0 : i);
    blocked[cell(x, z)] = +collides(x, z, 0.69);
  }
  lastCell = -1;
}
function restoreShops() {
  const f = g.field;
  chips.length = 0;
  movingGates.clear();
  for (const a of gates) {
    a.open = !!(a.glass ? f.broken : f.raised)[a.b.id];
    a.lift = +a.open;
    if (a.open !== a.wall.h < 0) refreshGate(a, a.open);
  }
}
function gateOccupied(a) {
  const inside = (o, r) => Math.abs(o.x - a.x) < r + 0.12 && Math.abs(o.z - a.z) < 2.42 + r;
  return (
    (g.y < 3.4 && inside(g, 0.39)) ||
    enemies.some((e) => !e.dead && e.floor < 3.4 && inside(e, e.type >= 3 ? 1 : 0.52)) ||
    (escort && inside(escort, 0.38))
  );
}
function toggleGate(a) {
  if (kit().boards[a.b.id]) {
    delete kit().boards[a.b.id];
    play("clang", 0.49, 0.61);
    return note("Barikade dilepas");
  }
  if (movingGates.has(a)) return;
  if (a.open && gateOccupied(a)) return note("Jalur pintu terhalang", 1);
  a.open = !a.open;
  if (!a.open) refreshGate(a, false);
  movingGates.add(a);
  if (a.open) g.field.raised[a.b.id] = 1;
  else delete g.field.raised[a.b.id];
  play("clang", 0.39, a.open ? 0.69 : 0.55);
  const dist = delta(a.x, a.z);
  if (dist < 18)
    detailSound(
      "shutter",
      0.58 * (1 - dist / 18),
      Math.sin(g.yaw - Math.atan2(g.x - a.x, g.z - a.z)),
      a.open ? 1 : 0.83,
    );
  play("reload", 0.36, 0.71);
  if (!g.quiet) g.noise = Math.min(100, g.noise + 6);
}
function tickGates(dt) {
  for (const a of movingGates) {
    a.lift = clamp(a.lift + (a.open ? 1 : -1) * dt * 2, 0, 1);
    if (a.lift === +a.open) {
      if (a.open) refreshGate(a, true);
      movingGates.delete(a);
      play("thump", 0.32, 1.35);
    }
  }
}
function breakPane(a) {
  if (!a?.glass || a.open) return;
  a.open = true;
  a.lift = 1;
  g.field.broken[a.b.id] = 1;
  refreshGate(a, true);
  const dist = delta(a.x, a.z),
    volume = clamp(1 - dist / 34, 0.06, 1);
  const pan = Math.sin(g.yaw - Math.atan2(g.x - a.x, g.z - a.z));
  if (!objectSound(dist < 3 ? "shards" : "shatter", 0.76 * volume, pan)) {
    play("clang", 0.52 * volume, 1.8);
    play("blade", 0.62 * volume, 1.49);
    play("reload", 0.45 * volume, 1.7);
  }
  scatter(a.x, a.z, 30);
  if (!g.quiet && dist < 22) g.noise = Math.min(100, g.noise + 33);
  for (const e of enemies) if (!e.dead && e.sleep === 1 && delta(a.x, a.z, e) < 12) e.sleep = 0.99;
  if (dist < 7) note("Kaca pecah · suara menarik kawanan", 1.25);
  const count = opt.calm ? 8 : mobile ? 23 : 39;
  for (let i = 0; i < count && chips.length < 64; i++) {
    chips.push({
      x: a.x + 4.52 * (rnd() - 0.5),
      y: 0.34 + rnd() * 2.7,
      z: a.z,
      vx: rnd() * 2 - 1,
      vz: rnd() * 5 - 2.5,
      vy: 0.2 + rnd() * 2.6,
      age: 0,
      size: 0.06 + rnd() * 0.27,
    });
  }
}
function blastPanes(x, z, height) {
  if (height > 3.35) return;
  for (const a of gates) {
    if (!a.glass || a.open || Math.abs(a.z - z) > 5.3 || Math.abs(a.x - x) > 7.7) continue;
    const dx = clamp(x, a.x - 2.32, a.x + 2.32) - x,
      dz = a.z - z,
      d = Math.hypot(dx, dz);
    if (d <= 5.3 && (d < 0.1 || wallDist(x, z, dx / d, dz / d, d, 0, 1.47, null, a.wall) >= d - 0.04))
      breakPane(a);
  }
}
function hitGlass(range) {
  const trace = {},
    dx = -Math.sin(g.yaw),
    dz = -Math.cos(g.yaw);
  wallDist(g.x, g.z, dx, dz, range, Math.tan(g.pitch), eyeLevel(), trace);
  if (trace.wall?.gate?.glass) {
    breakPane(trace.wall.gate);
    g.kick = 0.28;
  }
}
function updateChips(dt) {
  for (let i = chips.length - 1; i >= 0; i--) {
    const q = chips[i];
    q.age += dt;
    if (q.age > 1.55) {
      chips.splice(i, 1);
      continue;
    }
    q.vy -= dt * 16;
    q.y += dt * q.vy;
    if (q.y < 0.185) {
      q.y = 0.185;
      q.vy = -0.19 * q.vy;
      q.vx *= 0.44;
      q.vz *= 0.44;
    }
    q.x += q.vx * dt;
    q.z += q.vz * dt;
  }
}
const shopBounds = new T.Sphere(new V(), 3);
function renderShops() {
  const v = camera.position;
  steelPanels.count = shopGlass.count = shardBatch.count = 0;
  for (const a of gates) {
    if ((a.glass && a.open) || Math.abs(a.x - v.x) > 57 || Math.abs(a.z - v.z) > 57) continue;
    shopBounds.center.set(a.x, 1.76, a.z);
    if (!cityFrustum.intersectsSphere(shopBounds)) continue;
    const h = 3.24 - 3.07 * smooth01(a.lift);
    fuelInstance(
      a.glass ? shopGlass : steelPanels,
      a.x,
      3.4 - h * 0.5,
      a.z,
      4.81,
      h,
      1,
      a.glass ? 0 : PI / 2,
    );
  }
  for (const q of chips) {
    const s = q.size * clamp((1.55 - q.age) * 4, 0, 1);
    fuelInstance(shardBatch, q.x, q.y, q.z, s, s * 1.8, 1, q.x * 11, q.y < 0.21 ? PI / 2 : q.age * 13);
  }
  for (const m of [steelPanels, shopGlass, shardBatch]) {
    m.visible = m.count > 0;
    if (m.visible) m.instanceMatrix.needsUpdate = true;
  }
  renderStock();
}

function stockKit(med) {
  const p = new T.Group();
  if (med) {
    box(p, 0x315349, 0, 0.16, 0, 0.56, 0.32, 0.34);
    box(p, 0x116457, 0, 0.3, 0, 0.575, 0.058, 0.36);
    box(p, 0x182927, 0, 0.38, 0, 0.22, 0.097, 0.056);
    for (let i = 0; i < 4; i++) {
      const side = group(p);
      side.rotation.y = (i * PI) / 2;
      const d = i % 2 ? 0.283 : 0.174;
      box(side, 0xeee6d8, 0, 0.144, d, 0.221, 0.218, 0.009);
      for (const k of [0, 1])
        box(side, 0xc42524, 0, 0.145, d + 0.009, k ? 0.17 : 0.054, k ? 0.054 : 0.17, 0.015);
    }
  } else {
    const paper = new T.CylinderGeometry(0.18, 0.34, 0.29, 4);
    paper.rotateY(PI / 4);
    mesh(p, paper, 0xb98b50, 0, 0.15, 0, 1.28, 1, 0.87);
    box(p, 0x356441, 0, 0.302, 0, 0.366, 0.025, 0.225);
    box(p, 0xcca870, 0, 0.324, 0, 0.346, 0.023, 0.085).rotation.z = 0.05;
    box(p, 0x914629, 0, 0.331, 0, 0.017, 0.053, 0.219);
    for (const s of [-1, 1])
      box(p, 0x9f371b, 0, 0.15, s * 0.164, 0.021, 0.315, 0.022).rotation.x = -s * 0.339;
  }
  batch(p);
  const obj = p.children[0];
  return fuelPool(obj.geometry, basicBatch, 12);
}
function setupStock() {
  parcelBatches = [stockKit(false), stockKit(true)];
  const marker = fuelPool(boxG, new T.MeshBasicMaterial({ color: 0x89ffca }), 24);
  parcelBatches.push(marker);
  for (const b of buildings) {
    if (![0, 2, 4, 6].includes(b.shop)) continue;
    const med = b.shop === 2;
    for (const s of [-1, 1]) {
      stock.push({
        key: b.id * 2 + (s > 0 ? 1 : 0),
        b,
        med,
        x: b.x + s * (med ? 5.08 : 5.15),
        z: b.z + s * (med ? 5.47 : 6.4),
        y: med ? 1.19 : 1.09,
      });
    }
  }
}
function renderStock() {
  for (const batch of parcelBatches) batch.count = 0;
  if (!g?.field) return;
  const v = camera.position;
  for (const item of stock) {
    const { b, key, x, y, z, med } = item;
    if (!b.props.visible || g.field.taken[key] || Math.abs(x - v.x) > 19 || Math.abs(z - v.z) > 19)
      continue;
    const batch = parcelBatches[+med];
    if (batch.count >= batch.instanceMatrix.count) continue;
    fuelInstance(batch, x, y, z, 1, 1, 1, 0.17);
    fuelInstance(
      parcelBatches[2],
      x,
      y + 0.64 + (opt.calm ? 0 : 0.045 * Math.sin(elapsed * 3)),
      z,
      0.118,
      0.118,
      0.118,
      elapsed,
      0,
      PI / 4,
    );
  }
  for (const batch of parcelBatches) {
    batch.visible = batch.count > 0;
    if (batch.visible) batch.instanceMatrix.needsUpdate = true;
  }
}
function takeParcel(item) {
  const f = g.field;
  if (f.taken[item.key]) return;
  if (item.med) {
    if (g.med >= 5) return note("Tas medis penuh", 1);
    g.med++;
    note("Obat +1  ·  " + g.med + "/5");
  } else {
    if (f.meals >= 2) return note("Bekal penuh · dipakai saat lelah", 1.4);
    f.meals++;
    note("Bekal " + f.meals + "/2 · otomatis saat lelah", 2);
  }
  f.taken[item.key] = 1;
  addSupply();
  if (!objectSound("pack", 0.48, 0, item.med ? 1.1 : 0.95)) play("reload", 0.37, 1.22);
  saveProgress(item.b);
}
function eatMeal() {
  if (!g.field.meals || g.stamina > 15 || g.hp <= 0) return;
  g.field.meals--;
  g.stamina += 50;
  g.hp = Math.min(100, g.hp + 15);
  g.exhausted = false;
  play("steps", 0.23, 1.3, false, 1.04, 0, 0.25);
  note("Makan bekal · +50 stamina · +15 HP");
}
// Match the contextual action to the closest reachable object, on either side of a gate.
function localAction() {
  if (g.y > 0.35 || g.climbing || g.hiding || g.shock) return null;
  const room = roomAt(g.x, g.z);
  if (room) {
    if (g.runMode !== "extraction" && g.runMode !== "horde")
      for (const n of neighbors) {
        if (n.b !== room || kit().lost[n.id] || g.field.saved[n.id] || n === escort) continue;
        if (delta(n.x, n.z) < 2.52 && visibleFromHere(n)) return { label: "Ajak " + n.name, person: n };
      }
    for (const item of stock) {
      if (item.b !== room || g.field.taken[item.key] || delta(item.x, item.z) > 2.48) continue;
      if (visibleFromHere(item)) return { label: item.med ? "Ambil obat" : "Ambil bekal", item };
    }
  }
  for (const a of gates) {
    if ((a.glass && a.open) || movingGates.has(a)) continue;
    const dx = Math.abs(g.x - a.x),
      dz = Math.abs(g.z - a.z);
    if ((a.glass ? dx : dz) > 2.24 || (a.glass ? dz : dx) > 2.44) continue;
    const r = a.glass ? a.z - g.z : a.x - g.x,
      d = Math.abs(r);
    const x = a.glass ? 0 : Math.sign(r),
      z = a.glass ? Math.sign(r) : 0;
    if (d > 0.01 && wallDist(g.x, g.z, x, z, d, 0, 1.48, null, a.wall) < d - 0.01) continue;
    return {
      label: a.glass
        ? "Pecah kaca"
        : kit().boards[a.b.id]
          ? "Geser meja"
          : a.open
            ? "Tutup pintu"
            : "Buka pintu",
      gate: a,
    };
  }
  return null;
}
function visibleFromHere(obj) {
  const d = delta(obj.x, obj.z);
  return d < 0.1 || wallDist(g.x, g.z, (obj.x - g.x) / d, (obj.z - g.z) / d, d, 0, 1.49) >= d - 0.03;
}
function interactShop(action) {
  const { person, item, gate } = action;
  if (person) return inviteNeighbor(person);
  if (item) return takeParcel(item);
  if (gate.glass) {
    breakPane(gate);
    g.kick = 0.23;
  } else toggleGate(gate);
}
