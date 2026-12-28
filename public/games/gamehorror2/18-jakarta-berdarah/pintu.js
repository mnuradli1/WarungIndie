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
    return note("Barricade removed");
  }
  if (movingGates.has(a)) return;
  if (a.open && gateOccupied(a)) return note("Doorway blocked", 1);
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
  if (dist < 7) note("Glass shattered · the horde heard you", 1.25);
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
    box(p, 0x5a746b, 0, 0.384, 0, 0.133, 0.046, 0.058);
    for (const s of [-1, 1]) {
      box(p, 0x223431, s * 0.208, 0.155, 0, 0.049, 0.309, 0.352);
      for (const z of [-0.182, 0.182]) {
        box(p, 0xbfb9a7, s * 0.208, 0.263, z, 0.078, 0.095, 0.019);
        box(p, 0x536861, s * 0.208, 0.276, z * 1.065, 0.054, 0.028, 0.008);
      }
    }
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
    for (const s of [-1, 1]) {
      box(p, 0x49642c, s * 0.103, 0.324, 0, 0.138, 0.009, 0.128).rotation.y = 0.27 * s;
      box(p, 0xdeb66d, s * 0.046, 0.35, 0, 0.103, 0.013, 0.018).rotation.z = 0.25 * s;
    }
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
    if (g.med >= 5) return note("Medkits full", 1);
    g.med++;
    note("+1 medkit · "+g.med+"/5"+(g.hp<100 ? " · "+healKey()+" to heal":""),2.4);
  } else {
    if (f.meals >= 2) return note("Rations full · auto-use when tired", 1.4);
    f.meals++;
    note("Rations " + f.meals + "/2 · auto-use when tired", 2);
  }
  f.taken[item.key] = 1;
  if(g.pace)reachHand('pickup');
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
  note("Ration · +50 stamina · +15 HP");
}
// Match the contextual action to the closest reachable object, on either side of a gate.
function localAction() {
  if (g.y > 0.35 || g.climbing || g.hiding || g.shock) return null;
  const room = roomAt(g.x, g.z);
  if (room) {
    if (g.runMode !== "extraction" && g.runMode !== "horde")
      for (const n of neighbors) {
        if (n.b !== room || kit().lost[n.id] || g.field.saved[n.id] || n === escort) continue;
        if (delta(n.x, n.z) < 2.52 && visibleFromHere(n)) return { label: "Recruit " + n.name, person: n };
      }
    for (const item of stock) {
      if (item.b !== room || g.field.taken[item.key] || delta(item.x, item.z) > 2.48) continue;
      if (visibleFromHere(item)) return { label: item.med ? "Take medkit" : "Take rations", item };
    }
    // Keep the glass action available from either side of the doorway.
    if (room.props && g.x > room.x + 2.4 && delta(room.x + 3.53, room.z - 11.48) < 2.32)
      return { label: "Read dispatch", dispatch: room };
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
        ? "Break glass"
        : kit().boards[a.b.id]
          ? "Move table"
          : a.open
            ? "Close door"
            : "Open door",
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
  if (action.dispatch) return readDispatch(action.dispatch);
  const { person, item, gate } = action;
  if (person) return inviteNeighbor(person);
  if (item) return takeParcel(item);
  if (gate.glass) {
    breakPane(gate);
    g.kick = 0.23;
  } else {
    const was=gate.open;
    toggleGate(gate);
    if(gate.open!==was)reachHand("door",.48);
  }
}

// The same dispatch was relayed to every branch of a trade. Each carries one
// surviving paper copy of the night bus log, in timestamp order.
const nightBus = [
  ["01:41", "Meals", "Driver asked for twenty rice boxes at the Blok M stop. He paid for twenty-one and wrote WINDOW SEAT on the spare."],
  ["01:46", "Fleet", "Replaced the left mirror on bus 604. Driver says a passenger keeps waving from beside the rear wheel."],
  ["01:50", "Medical", "Sent motion sickness tablets to 604. The driver wants a child's dose too. No children on the manifest."],
  ["01:53", "Lost property", "Walkman from seat 8. Both batteries missing. I can hear a school roll call through the foam."],
  ["01:57", "Kitchen", "Bus 604 stopped by the soup stall. A little hand drew a flower on the steamed glass. From outside."],
  ["02:00", "Laundry", "Twenty wet blankets from the relief bus. Found a badge sewn inside one. MELATI, CLASS 6B."],
  ["02:05", "Night shift", "Driver left his coffee untouched. Asked me to hold his seat while he counted the passengers again."],
  ["02:09", "Maintenance", "Disconnected the stop bell on 604. It keeps ringing. Twice, every time we pass the school."],
];
const lastDispatch = "Made it to School 04. Twenty got off. I left her rice by the gate. The bell finally stopped.";
// Cache one marker per pin. Only scan the shops on a new lead or a new slip.
function busTarget() {
  const k = kit();
  if (g.busStop && !(k.slips & (1 << g.busStop.trade))) return g.busStop;
  let best = null, distance = Infinity;
  for (const b of buildings) {
    if (!b.props || b.shop == null || (k.slips & (1 << b.shop))) continue;
    const d = delta(b.x + 3.53, b.z - 10.3);
    if (d < distance) {
      distance = d;
      best = b;
    }
    if (b.id === k.busPin) {
      best = b;
      break;
    }
  }
  g.busStop = best && { x: best.x + 3.53, z: best.z - 10.3, room: best.room,
    trade: best.shop, id: best.id };
  if (g.field.track === "bus") k.busPin = best?.id;
  return g.busStop;
}
function slipCount() {
  let bits = kit().slips & 255, n = 0;
  while (bits) {
    bits &= bits - 1;
    n++;
  }
  return n;
}
function busBenefits(count) {
  if (count < 2) return "2 slips unlock a 7 s Lure.";
  if (count < 5) return "Lure lasts 7 s. At 5 slips, Echo recharges in 18 s.";
  return "Lure lasts 7 s. Echo recharges in 18 s." + (count < 8 ? " Find all 8 to answer the driver." : "");
}
function busLead() {
  if (kit().slips === 255 || g.hunt || escort || g.generator) return "";
  if (g.field.track !== "bus") {
    g.busStop = null;
    delete kit().busPin;
  }
  const stop = busTarget();
  if (!stop) return "";
  return '<button data-go="slips"' + (g.field.track === "bus" ? ' class="active"' : '') +
    '><span>Night bus 604 · ' + Math.round(delta(stop.x, stop.z)) + ' m</span>' + stop.room +
    '<small>Read the red printer by the glass door. ' + busBenefits(slipCount()) + '</small></button>';
}
function ticketStrip() {
  let html = '<div class="fareStrip" aria-hidden="true">';
  for (let i = 0; i < 8; i++)
    html += '<i' + (kit().slips & (1 << i) ? ' class="punched"' : '') + '>0' + (i + 1) + '</i>';
  return html + '</div>';
}
function driverReply() {
  const reply = kit().reply;
  if (reply === "bell")
    return "I rang twice. Something knocked back from the luggage rack. All the way to the depot I could see her in the mirror, eating that rice with her fingers.<br><br>Echo holds a Mimic for at least 6.5 s.";
  if (reply === "quiet")
    return "I took my hand off the cord. Waited. A girl in a wet uniform slipped through the gate. In the mirror, her seat was still warm enough to fog the window.<br><br>Noise fades 25% faster.";
  return "Seat eight is asking for one more stop. The school gates are closing. Do I ring for her?";
}
function answerDriver(reply) {
  const k = kit();
  if (k.slips !== 255 || k.reply || !["bell", "quiet"].includes(reply)) return;
  k.reply = reply;
  g.busPunch = reply === "bell" ? "bell" : false;
  if (g.runMode === "story") saveProgress();
  driverDesk();
}
function driverDesk() {
  dialog("room", "One more stop", "604  /  SCHOOL 04  /  02:17 WIB",
    '<div class="busTicket">' + driverReply() + ticketStrip() + '</div>' +
    (kit().reply ? "" : "<p>Choose once for this run. You can decide later at any red printer.</p>"),
    kit().reply ? [["Fold the ticket", resumeGame]] : [
      ["Ring twice · 6.5 s Echo", () => answerDriver("bell")],
      ["Stay silent · 25% faster noise decay", () => answerDriver("quiet")],
      ["Decide later", resumeGame],
    ]);
}
function dispatchLog() {
  const seen = kit().slips || 0;
  if (!seen) return "";
  const slips = nightBus.filter((_,i) => seen & (1 << i));
  return '<details class="archive"><summary>Night bus 604 · ' + slips.length + ' of 8 slips</summary>' +
    '<p>' + busBenefits(slips.length) + '</p>' +
    slips.map(([t, desk, line]) => '<section><small>' + t + ' WIB / ' + desk + '</small><p>' + line + '</p></section>').join("") +
    (slips.length === nightBus.length ? '<section><small>02:16 WIB / Driver’s copy</small><p>' + lastDispatch + '</p></section><section><small>02:17 WIB / School 04</small><p>' + driverReply() + '</p></section>' : '') + '</details>';
}
function readDispatch(room) {
  if (state !== "play") return;
  state = "paused";
  suspend();
  const k = kit(), id = room.shop, [stamp, desk, copy] = nightBus[id], bit = 1 << id;
  const fresh = !(k.slips & bit);
  k.slips |= bit;
  const count = slipCount();
  if (fresh && g.field.track === "bus") {
    if (!busTarget()) g.field.track = null;
    plotRoute();
  }
  if (fresh && g.runMode === "story") saveProgress();
  if (fresh) g.busPunch = true;
  const choices = [["Leave", resumeGame]];
  if (count < 8 && g.field.track !== "bus" && !escort && !g.hunt && !g.generator &&
      (!arcadeMode() || g.runMode === "roam"))
    choices.unshift(["Track next printer", () => selectRoute("bus")]);
  if (!(k.taps & bit) && k.battery < 100) {
    choices.unshift(["Charge flashlight · up to 20%", () => {
      if (!(k.taps & bit)) {
        k.taps |= bit;
        k.battery = Math.min(100, k.battery + 20);
        if (g.runMode === "story") saveProgress();
      }
      resumeGame();
      note("Flashlight · " + Math.ceil(k.battery) + "%");
    }]);
  }
  if (count === 8) choices.unshift([k.reply ? "Read the last reply" : "Answer the driver", driverDesk]);
  const end = count === 8
    ? "<hr><b>02:16 · DRIVER’S COPY</b><br>" + lastDispatch
    : "";
  dialog("room", "Night bus 604", room.room + "  /  RELIEF LOG  " + count + " OF 8",
    '<div class="busTicket"><div class="fareHead"><strong>604</strong><span>BLOK M &rarr; SCHOOL 04<br>' +
    stamp + ' WIB &nbsp; / &nbsp; ' + desk.toUpperCase() + '</span></div>' +
    copy + end + ticketStrip() + '</div>' +
    '<p>' + busBenefits(count) + '</p>',
    choices);
}

// Built into eight shared, doorway-culled kits. No new per-frame scene nodes.
function shopRemnants(p, type) {
  const q = group(p, 3.53, 1.55, -11.53);
  const red = 0x9a3427, ink = 0x1d2729, paper = 0xe1d1ae;
  box(q, ink, 0, 0, -0.08, 1.03, 1.4, 0.19);
  box(q, red, 0, 0, 0.022, 0.944, 1.323, 0.247);
  box(q, ink, 0, 0.22, 0.149, 0.761, 0.431, 0.057);
  box(q, "!#f1c275", 0, 0.224, 0.18, 0.677, 0.34, 0.015);
  for (let i = 0; i < 4; i++)
    box(q, 0x573e2a, -0.067, 0.322 - i * 0.067, 0.195, i % 2 ? 0.47 : 0.32, 0.022, 0.011);
  box(q, ink, 0, -0.123, 0.18, 0.811, 0.085, 0.145);
  const slip = group(q, 0, -0.16, 0.212);
  slip.rotation.x = -0.24;
  box(slip, paper, 0, -0.252, 0, 0.43, 0.51, 0.024);
  for (let i = 0; i < 8; i++)
    box(slip, i ? 0x544b3d : red, 0, -0.06 - i * 0.051, 0.016, i % 3 ? 0.33 : 0.242, 0.015, 0.008);
  for (const s of [-1, 1]) {
    box(q, ink, s * 0.347, -0.341, 0.16, 0.113, 0.13, 0.047);
    box(q, s > 0 ? "!#e45435" : "!#78e6b6", s * 0.347, -0.325, 0.187, 0.079, 0.052, 0.014);
    box(q, 0x455759, s * 0.24, 1.866, -0.149, 0.035, 2.39, 0.034);
  }
  box(q, ink, 0, 0.902, -0.033, 1.392, 0.417, 0.199);
  sign(q, "DISPATCH", 0, 0.902, 0.07, 1.32, 0.342, "#922f1a", "#fff5bb");
  // Dark threshold, broken wet sole prints and the clipped trail of a rolling cart.
  for (const s of [-1, 1]) {
    flat(p, 0x262b28, 0, 0.19, s * 10.996, 3.29, 1.33);
    for (let i = 0; i < 6; i++)
      flat(p, 0x48483d, 0, 0.194, s * (10.53 + i * 0.185), 3.07, 0.04);
  }
  for (let i = 0; i < 13; i++) {
    const d = i % 2 ? -1 : 1;
    const tread = group(p, 0.21 * d + 0.047 * i + Math.sin(type), 0.194, -10 + i * 0.636);
    tread.rotation.y = 0.16 * d + type * 0.056;
    for (const [z, w, h] of [[-0.112, 0.087, 0.066], [0.041, 0.115, 0.127], [0.14, 0.096, 0.042]])
      flat(tread, i < 5 ? 0x332b25 : 0x383736, 0, 0, z, w, h);
  }
  const counter = group(p, 6.72, 0, -6.4);
  if (type === 5) {
    for (const s of [-1, 0, 1]) {
      box(counter, ink, s * 1.24, 1.185, -0.588, 0.96, 0.137, 0.034);
      box(counter, "!#83c991", s * 1.24 + 0.207, 1.186, -0.61, 0.256, 0.064, 0.019);
    }
    for (let n = 0; n < 4; n++)
      box(counter, [0xa59672, 0x8f5745, 0x536876, 0xa4a69a][n], 1.24, 1.362 + n * 0.097, 0, 0.83, 0.098, 0.55).rotation.y = n * 0.078;
  } else if (type === 1) {
    const tool = group(counter, 0, 1.156, 0);
    tool.rotation.y = 0.6;
    box(tool, 0x797b76, 0, 0, 0, 0.89, 0.052, 0.076);
    box(tool, red, 0.22, 0, 0, 0.423, 0.059, 0.092);
    for (const s of [-1, 1])
      box(tool, 0x9b9c8f, -0.444, 0, s * 0.091, 0.191, 0.064, 0.079).rotation.y = -s * 0.24;
  } else if (type === 2 || type === 3 || type === 7) {
    for (let i = 0; i < 5; i++) {
      const x = 1.18 - 0.252 * i;
      if (type === 2) {
        cyl(counter, 0x813f22, x, 1.314, 0.86, 0.168, 0.264, 0.168);
        cyl(counter, paper, x, 1.301, 0.86, 0.175, 0.124, 0.175);
        cyl(counter, 0x286149, x, 1.466, 0.86, 0.177, 0.048, 0.177);
      } else if (type === 3) {
        box(counter, ink, x, 1.335, 0.972, 0.112, 0.304, 0.462).rotation.z = -0.23;
        box(counter, paper, x + 0.015, 1.394, 1.208, 0.082, 0.141, 0.023).rotation.z = -0.23;
      } else {
        cyl(counter, ink, x, 1.336, 0.948, 0.194, 0.283, 0.194);
        cyl(counter, i % 2 ? 0x936e39 : red, x, 1.353, 0.948, 0.204, 0.139, 0.204);
        cyl(counter, 0xa7aaa3, x, 1.493, 0.948, 0.096, 0.042, 0.096);
      }
    }
  } else {
    // A tray of skewers and a folded bill by the lone window table.
    box(counter, ink, -1.535, 1.106, 0.243, 0.526, 0.054, 0.578);
    for (let i = 0; i < 4; i++) {
      const x = -1.73 + 0.114 * i;
      box(counter, 0xc7a673, x, 1.172, 0.147, 0.016, 0.019, 0.67);
      for (let j = 0; j < 3; j++)
        box(counter, j % 2 ? 0x854621 : 0x6c3722, x, 1.169, 0.168 + j * 0.114, 0.086, 0.081, 0.091).rotation.y = i * 0.17;
    }
    flat(counter, paper, -1.53, 1.082, -0.426, 0.359, 0.241).rotation.z = 0.28;
  }
}
