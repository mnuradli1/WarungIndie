"use strict";
// A single sheet of painted shopfronts and handbills for the whole city.
// All decoration uses its own seed, independent from the saved road layout.
const printCells = [],
  curbSets = [],
  signals = [],
  warungs = [],
  motorbikes = [];
let printMat, roadGlow, warmth, streetClock, trafficLights;
const breeze = { value: 0 };
// Keep the same image budget even on the low quality tier. Allow room for
// signs allocated later by quest props, including the emergency fuse.
const printRows = 18;
function printedTile(draw) {
  const k = printCells.length,
    x = (k % 4) * 512,
    y = Math.floor(k / 4) * 128;
  if (k >= printRows * 4) throw new Error("Shop sign sheet is full");
  const map = printMat.map,
    c = map.image.getContext("2d"),
    scale = map.image.width / 2048;
  c.save();
  c.scale(scale, map.image.height / (128 * printRows));
  c.translate(x, y);
  c.beginPath();
  c.rect(0, 0, 512, 128);
  c.clip();
  draw(c);
  c.restore();
  map.needsUpdate = true;
  const geo = new T.PlaneGeometry(),
    uv = geo.attributes.uv;
  for (let i = 0; i < 4; i++)
    uv.setXY(i, (x + 3 + 506 * uv.getX(i)) / 2048, 1 - (y + 125 - 122 * uv.getY(i)) / (128 * printRows));
  printCells.push(geo);
  return geo;
}
function printSheet() {
  const paint = [
    ["#aa210f", "#ffe297", "FRIED RICE", "ADI’S  •  WOK-FRIED NOODLES"],
    ["#f2b936", "#861c14", "BEEF MEATBALLS", "MR. MIN’S  •  SOLO STYLE"],
    ["#164f3c", "#ffdf95", "JAVA COFFEE", "COFFEE STALL  •  OPEN 24H"],
    ["#912424", "#ffe4ad", "BETAWI SOUP", "CHICKEN SOUP  •  BEEF RIBS"],
    ["#153844", "#9fe7ef", "TIRE REPAIR", "NITROGEN  •  OIL CHANGE"],
    ["#096850", "#dcffdc", "CLINIC", "EMERGENCY CARE  /  24H"],
    ["#881b31", "#ffe7a6", "WOMEN’S HOSTEL", "MONTHLY RENTALS"],
    ["#124e85", "#ffdd85", "TOP-UPS", "POWER TOKENS  •  DATA"],
    ["#17524c", "#cbe7be", "PHARMACY", "OPEN 24 HOURS"],
    ["#732721", "#ffe89d", "FRIED CATFISH", "FRIED CHICKEN  •  LAMONGAN"],
    ["#07415c", "#a0f5ff", "LAUNDRY", "3-HOUR EXPRESS"],
    ["#472139", "#fec69b", "TAPES & CDs", "MUSIC    •    MOVIES"],
    ["#243430", "#ffdb95", "B  6413  JK", "09 • 27"],
    ["#991d1d", "#ffdd73", "FOR RENT", "CALL THE BLOCK CHIEF"],
    ["#11483a", "#c8ebdc", "01  KOTA", "BUS STOP  •  ROUTE 1"],
    ["#085a6b", "#fff6d6", "CHICKEN CONGEE", "FRITTERS  •  SATAY"],
  ];
  const size = mobile ? 1280 : 1792;
  // Rasterize the thousands of tiny paint marks on the CPU. Otherwise Chrome
  // can defer them all until WebGL reads the sheet on the first frame.
  printMat = new T.MeshBasicMaterial({
    map: texture(size, size, () => {}, { willReadFrequently: true }),
  });
  for (const [index, [bg, ink, name, sub]] of paint.entries()) {
    printedTile((c) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, 512, 128);
      const food = [0, 1, 2, 3, 9, 15].includes(index),
        health = index === 5 || index === 8,
        garage = index === 4,
        badge = food || health || garage;
      // Hand-painted trade marks and different type treatments for each shop.
      if (badge) {
        c.save();
        c.translate(72, 64);
        c.strokeStyle = ink;
        c.lineWidth = 4;
        c.fillStyle = ink;
        if (health) {
          c.fillRect(-14, -39, 28, 78);
          c.fillRect(-39, -14, 78, 28);
        } else if (garage) {
          for (const radius of [41, 28, 9]) {
            c.beginPath();
            c.arc(0, 0, radius, 0, 2 * PI);
            c.stroke();
          }
          for (let spoke = 0; spoke < 6; spoke++) {
            c.fillRect(-3, 8, 6, 20);
            c.rotate(PI / 3);
          }
        } else {
          c.beginPath();
          c.ellipse(0, 1, 43, 30, 0, 0, PI);
          c.fill();
          c.fillRect(-28, 32, 56, 5);
          for (const x of [-19, 0, 19]) {
            c.beginPath();
            c.moveTo(x, -7);
            c.bezierCurveTo(x + 18, -24, x - 17, -21, x + 6, -41);
            c.stroke();
          }
        }
        c.restore();
      }
      c.strokeStyle = ink;
      c.lineWidth = 3;
      c.strokeRect(9, 8, 494, 112);
      c.textAlign = "center";
      c.font = food ? "italic 900 70px Georgia" : garage ? "italic 900 73px Arial" : "900 73px Arial";
      const center = badge ? 308 : 256, width = badge ? 360 : 455;
      c.fillStyle = "#160701aa";
      c.fillText(name, center + 3, 80, width);
      c.fillStyle = ink;
      c.fillText(name, center, 76, width);
      c.font = "bold 28px Arial";
      c.fillText(sub, center, 109, width);
      const shade = c.createLinearGradient(0,0,0,128);
      shade.addColorStop(0, "#160e0a73");
      shade.addColorStop(0.49, "#fff3c10d");
      shade.addColorStop(1, "#160e0a39");
      c.fillStyle = shade;
      c.fillRect(0,0,512,128);
      for (const x of [16, 495]) for (const y of [16, 112]) {
        c.fillStyle = "#1a2123";
        c.fillRect(x - 3, y - 3, 6, 6);
        c.fillStyle = "#e1d2b6";
        c.fillRect(x - 3, y - 3, 5, 2);
      }
      for (let n = 0; n < 275; n++) {
        c.fillStyle = n % 2 ? "#16111436" : "#fef4d921";
        c.fillRect(grain() * 510, grain() * 117, grain() * 4, grain() * 9);
      }
    });
  }
}
function placard(p, k, x, y, z, w, h, angle = 0) {
  const m = mesh(p, printCells[k], printMat, x, y, z, w, h);
  m.rotation.y = angle;
  return m;
}
function hangingSign(p, id, k) {
  // Signs project out from the shop wall, high enough to see over parked cars.
  const side = group(p);
  side.rotation.y = (k * PI) / 2;
  const q = group(side, 6.96, 3.72, 13.26);
  box(q, 0x172226, 0, 0, 0, 0.19, 0.81, 2.16);
  for (const s of [-1, 1]) {
    box(q, 0x3c4946, 0, s * 0.287, -0.91, 0.1, 0.065, 1.02);
    placard(q, id, s * 0.103, 0, 0, 2.09, 0.746, (s * PI) / 2);
  }
  box(q, "!#f4bf6c", 0, -0.42, 0, 0.12, 0.035, 2.03);
}
function streetFront(root, b) {
  const { x, z, shop, kind } = b;
  const id = lot(x, z),
    side = group(root, x, 0, z);
  const label = shop == null ? [5, 13, 7][kind] : [9, 4, 8, 11, 3, 10, 2, 7][shop];
  // On Sudirman these signs face the approaching lanes.
  const k = x > 0 ? 3 : 1;
  hangingSign(side, label, k);
  if (id % 3 === 1) hangingSign(side, 6, 2);
  // A drain, kerb ramps and tactile strips flank the entrances.
  for (const ang of [0, 1, 2, 3]) {
    const edge = group(side);
    edge.rotation.y = (ang * PI) / 2;
    for (const s of [-1, 1]) {
      flat(edge, 0xad7624, s * 6.45, 0.171, 13.04, 10.55, 0.31);
      flat(edge, 0xd6a74c, s * 6.45, 0.173, 13.04, 10.55, 0.054);
      flat(edge, 0x8e6325, s * 1.48, 0.175, 13.04, 0.63, 0.53);
    }
    flat(edge, 0x141d1f, -3.45, 0.029, 13.9, 1.22, 0.45);
    for (let i = 0; i < 9; i++) flat(edge, 0x4c5554, -3.99 + i * 0.135, 0.032, 13.9, 0.039, 0.437);
  }
}
function spokeWheel(p, r, width) {
  const rubber = new T.TorusGeometry(r, width, 5, 16);
  mesh(p, rubber, 0x12161a, 0, 0, 0);
  mesh(p, new T.TorusGeometry(r - width, 0.013, 4, 14), 0x8b9495, 0, 0, 0);
  for (let n = 0; n < 6; n++)
    box(p, 0x8a8d7e, 0, 0, 0, 0.012, r * 1.87, 0.013).rotation.z = (n * PI) / 6;
  cyl(p, 0x60645f, 0, 0, 0, r * 0.52, 0.166, r * 0.52).rotation.x = PI / 2;
}
function streetKitchen(label) {
  const p = new T.Group(),
    wood = 0x854225,
    trim = 0x442315,
    red = 0xc13922;
  // Wooden pushcart, steam pans and a glass cracker jar beneath the awning.
  for (const s of [-1, 1]) {
    spokeWheel(group(p, -0.38, 0.377, 0.41 * s), 0.343, 0.034);
    box(p, trim, 0.82, 0.46, s * 0.336, 0.057, 0.92, 0.063);
    box(p, wood, 0.95, 0.79, s * 0.32, 1.03, 0.065, 0.065);
    for (const a of [-1, 1]) {
      box(p, wood, a * 0.897, 1.263, s * 0.357, 0.057, 1.87, 0.054);
      box(p, 0x727d78, a * 1.34, 1.4, s * 0.692, 0.031, 2.8, 0.031);
    }
    placard(p, label, 0, 0.721, s * 0.39, 1.63, 0.445, s < 0 ? PI : 0);
  }
  box(p, wood, 0, 0.726, 0, 1.81, 0.53, 0.765);
  box(p, 0xcca26e, 0, 1.01, 0, 2.02, 0.088, 0.82);
  box(p, trim, 0, 1.963, 0, 1.98, 0.104, 0.883);
  box(p, "!#ffda89", 0, 1.893, 0, 1.83, 0.044, 0.44);
  box(p, wood, -0.55, 1.433, -0.27, 0.719, 0.805, 0.09);
  box(p, wood, -0.55, 1.451, 0, 0.732, 0.04, 0.715);
  for (let i = 0; i < 4; i++) {
    cyl(
      p,
      [0x9f1410, 0xc76b13, 0x39211b, 0x9d2821][i],
      -0.8 + i * 0.16,
      1.208,
      0.19,
      0.102,
      0.305,
      0.102,
    );
    cyl(p, 0xefd7ad, -0.8 + i * 0.16, 1.38, 0.19, 0.059, 0.064, 0.059);
    cyl(p, 0xd8bb8f, -0.56, 1.498 + i * 0.046, 0.09, 0.443, 0.057, 0.34);
  }
  for (const s of [-1, 1]) {
    const x = 0.429 + s * 0.235;
    cyl(p, 0x959d9c, x, 1.184, 0.017, 0.427, 0.27, 0.427);
    cyl(p, 0xc6bf9d, x, 1.327, 0.017, 0.462, 0.043, 0.462);
    cyl(p, 0x242223, x, 1.372, 0.017, 0.082, 0.06, 0.082);
  }
  for (const s of [-1, 1]) {
    box(p, trim, 0, 2.658, s * 0.71, 3.07, 0.09, 0.079);
    box(p, red, 0, 2.95, s * 0.458, 3.21, 0.067, 1.034).rotation.x = s * 0.46;
    for (let k = -3; k <= 3; k++)
      box(p, 0xead9ae, k * 0.46, 2.983, s * 0.48, 0.171, 0.021, 1.038).rotation.x = s * 0.46;
    placard(p, label, 0, 2.538, s * 0.911, 3.19, 0.58, s < 0 ? PI : 0);
    placard(p, label, s * 1.59, 2.54, 0, 1.838, 0.573, (s * PI) / 2);
    box(p, "!#ffb031", s * 1.576, 2.235, 0, 0.031, 0.029, 1.804);
    box(p, "!#ffd488", 0, 2.221, s * 0.892, 3.17, 0.033, 0.044);
  }
  // One plastic stool is left knocked over.
  for (const s of [-1, 1]) {
    const a = group(p, s * 1.288, s < 0 ? 0.185 : 0, 0.446);
    if (s < 0) a.rotation.z = PI / 2;
    box(a, 0xa42b20, 0, 0.421, 0, 0.374, 0.068, 0.36);
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        box(a, 0x952b23, x * 0.137, 0.207, z * 0.125, 0.05, 0.414, 0.056).rotation.z = x * 0.117;
  }
  flat(p, shadow, 0, 0.026, 0, 4.47, 2.82);
  return batch(p);
}
function scooter(col) {
  const p = new T.Group(),
    black = 0x141c21,
    chrome = 0x939e9f;
  for (const s of [-1, 1]) spokeWheel(group(p, 0.627 * s, 0.296, 0), 0.23, 0.069);
  const q = group(p);
  q.rotation.x = -0.12;
  box(q, black, -0.023, 0.312, 0, 1.46, 0.126, 0.333);
  cyl(q, 0x2b353b, -0.524, 0.39, 0, 0.315, 0.41, 0.331).rotation.x = PI / 2;
  box(q, col, -0.469, 0.567, 0, 0.91, 0.249, 0.385).rotation.z = -0.19;
  box(q, black, -0.485, 0.728, 0, 0.881, 0.111, 0.395).rotation.z = -0.16;
  box(q, 0x373e3e, -0.529, 0.313, 0.268, 0.684, 0.121, 0.145).rotation.z = -0.15;
  box(q, col, 0.416, 0.591, 0, 0.28, 0.639, 0.393).rotation.z = -0.34;
  box(q, col, 0.562, 0.891, 0, 0.222, 0.227, 0.423).rotation.z = 0.22;
  box(q, 0x92c0c7, 0.682, 0.887, 0, 0.042, 0.149, 0.261).rotation.z = 0.22;
  box(q, black, 0.472, 0.966, 0, 0.08, 0.073, 0.719);
  box(q, "!#bf3324", -0.908, 0.641, 0, 0.038, 0.085, 0.236);
  placard(q, 12, -0.928, 0.529, 0, 0.263, 0.111, -PI / 2);
  for (const s of [-1, 1]) {
    box(q, chrome, 0.6, 0.547, s * 0.13, 0.035, 0.52, 0.037).rotation.z = 0.164;
    box(q, chrome, 0.462, 1.078, s * 0.239, 0.019, 0.284, 0.023).rotation.x = s * 0.38;
    box(q, black, 0.451, 1.227, s * 0.309, 0.063, 0.115, 0.155);
  }
  box(q, 0x17242e, -0.845, 1.01, 0, 0.492, 0.45, 0.503);
  box(q, 0x379663, -0.845, 1.18, 0, 0.509, 0.063, 0.518);
  box(q, 0xffb33c, -0.845, 0.94, 0, 0.5, 0.043, 0.512);
  ball(q, 0x39874a, -0.238, 0.94, 0, 0.372, 0.349, 0.34);
  ball(q, 0x16313a, -0.132, 0.949, 0.014, 0.236, 0.214, 0.331);
  flat(p, shadow, 0, 0.026, 0, 3.24, 1.24);
  return batch(p);
}

function placeKit(kit, x, z, angle, w, d, h) {
  const obj = kit.clone();
  obj.position.set(x, 0, z);
  obj.rotation.y = angle;
  obj.visible = false;
  scene.add(obj);
  freezeScenery(obj);
  curbSets.push(obj);
  solid(x, z, w, d, h);
  return obj;
}
function spareCurb(x, z, w, d) {
  const overlaps = (a, b, rad) => Math.abs(x - a) < w / 2 + rad && Math.abs(z - b) < d / 2 + rad;
  return (
    !walls.some(
      (b) =>
        !b.base &&
        b.h > 0 &&
        x + w / 2 + 0.25 > b.l &&
        x - w / 2 - 0.25 < b.r &&
        z + d / 2 + 0.25 > b.t &&
        z - d / 2 - 0.25 < b.b,
    ) &&
    !depots.some((m) => !m.y && overlaps(m.x, m.z, 1.15)) &&
    !remains.some((m) => overlaps(m.position.x, m.position.z, 1.14)) &&
    !roofLots.some((m) => overlaps(m.ladder.x, m.ladder.z, 1.56)) &&
    !lamps.some((a) => overlaps(a.x, a.z, 0.4)) &&
    !points.some((m) => overlaps(m.x, m.z, 6.6))
  );
}
function lifeOnTheCurb() {
  const carts = [0, 1, 2, 15].map(streetKitchen),
    bikes = [0x8c1f19, 0x216e65, 0x637984].map(scooter);
  for (const b of buildings) {
    const id = lot(b.x, b.z),
      start = b.x === 20 && b.z === 140,
      bengkel = b.x === -20 && b.z === 140;
    const side = b.x > 0 ? -1 : 1,
      x = b.x + side * 14.58,
      angle = (side * PI) / 2;
    const food = b.shop === 4 || b.shop === 0 || b.shop === 6;
    if (start || food || id % 7 === 4) {
      for (const z of [b.z - 11.91, b.z + 6.15, b.z - 6.6]) {
        if (!spareCurb(x, z, 1.34, 3.11)) continue;
        const obj = placeKit(carts[start ? 0 : id % 4], x, z, angle, 1.34, 3.11, 2.12);
        warungs.push({ obj, x, z, pan: z - side * 0.52 });
        break;
      }
    }
    if (bengkel || b.shop === 1 || id % 3 === 0) {
      for (const z of [b.z - 11.9, b.z + 5.49, b.z - 7.24]) {
        if (!spareCurb(x, z, 1.01, 2.09)) continue;
        motorbikes.push(placeKit(bikes[id % 3], x, z, angle + 0.23, 1.01, 2.09, 1.09));
        break;
      }
    }
  }
  // A road message board is shared by intersections. It is repainted only on a message change.
  const map = texture(512, 96, () => {});
  streetClock = { map, key: "", mat: new T.MeshBasicMaterial({ map }) };
  for (const [x, z] of [
    [0, 121],
    [0, 65],
    [80, 81],
    [120, 41],
    [160, -40],
    [200, -119],
    [0, -198],
    [-159, -121],
    [-80, -40],
    [-40, 0],
  ]) {
    const q = group(scene, x, 0, z);
    cyl(q, 0x3e4d50, 6.09, 3.51, 0, 0.143, 7.02, 0.143);
    box(q, 0x354142, 3.76, 6.94, 0, 4.77, 0.126, 0.151);
    box(q, 0x152126, 3.77, 6.26, 0, 4.63, 1.08, 0.244);
    for (const s of [-1, 1]) {
      mesh(q, planeG, streetClock.mat, 3.77, 6.27, s * 0.13, 4.43, 0.877).rotation.y = s === 1 ? 0 : PI;
      box(q, 0x1d2827, 5.909, 4.464, s * 0.2, 0.573, 1.79, 0.436);
      for (let k = 0; k < 3; k++) {
        cyl(q, 0x0b1219, 5.91, 4.99 - k * 0.54, s * 0.429, 0.426, 0.105, 0.426).rotation.x = PI / 2;
        box(q, 0x141c21, 5.91, 5.22 - k * 0.54, s * 0.568, 0.45, 0.043, 0.375);
      }
    }
    batch(q);
    freezeScenery(q);
    signals.push({ x: x + 5.91, z, root: q });
  }
  trafficLights = fuelPool(
    new T.CircleGeometry(0.193, 10),
    new T.MeshBasicMaterial({ side: T.DoubleSide }),
    signals.length * 2,
  );
  // Billboard pools are also used for heat haze, signal halos and street reflections.
  warmth = fuelPool(
    planeG,
    new T.MeshBasicMaterial({
      map: glowMap,
      blending: T.AdditiveBlending,
      transparent: true,
      opacity: 0.066,
      depthWrite: false,
      fog: false,
    }),
    32,
  );
  roadGlow = fuelPool(
    planeG,
    new T.MeshBasicMaterial({
      map: wetLightMap,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      opacity: 0.65,
    }),
    80,
  );
  setupFans();
  setupRain();
  setupWildlife();
}
function updateLED(p) {
  const clock = Math.floor((g?.time || 0) / 60) + 137;
  const stamp =
    String(Math.floor(clock / 60) % 24).padStart(2, "0") + "." + String(clock % 60).padStart(2, "0");
  const msg = p.blackout
    ? "NO SIGNAL"
    : g?.stage >= 9
      ? "EVAC  •  MONAS"
      : ["EMERGENCY  •  93 FM", "ROAD CLOSED", "SAFE CAMP  •  MONAS"][Math.floor((g?.time || 0) / 5) % 3];
  const key = stamp + msg;
  if (streetClock.key === key) return;
  streetClock.key = key;
  const c = streetClock.map.image.getContext("2d");
  c.fillStyle = "#121718";
  c.fillRect(0, 0, 512, 96);
  c.font = "bold 44px monospace";
  c.fillStyle = "#ffb04b";
  c.textAlign = "left";
  c.fillText(msg, 13, 63, 347);
  c.fillStyle = "#c0e5df";
  c.fillText(stamp, 380, 63, 120);
  c.fillStyle = "#080a0b69";
  for (let i = 0; i < 512; i += 5) c.fillRect(i, 0, 1, 96);
  for (let i = 0; i < 96; i += 5) c.fillRect(0, i, 512, 1);
  streetClock.map.needsUpdate = true;
}
function pulseCity(t) {
  const p = state === "film" ? { x: camera.position.x, z: camera.position.z, blackout: 0 } : g;
  const v = camera.position;
  updateLED(p);
  trafficLights.count = warmth.count = roadGlow.count = 0;
  for (const obj of curbSets) {
    obj.visible = obj.position.distanceToSquared(v) < (mobile ? 32 * 32 : 43 * 43);
  }
  for (const s of signals) {
    const dx = v.x - s.x,
      dz = v.z - s.z;
    s.root.visible = dx * dx + dz * dz < 72 * 72;
    if (!s.root.visible) continue;
    const on = opt.calm || (((t + s.z * 0.81) % 1.65) + 1.65) % 1.65 < 0.93;
    if (!on) continue;
    for (const dir of [-1, 1]) {
      fuelInstance(trafficLights, s.x, 4.45, s.z + dir * 0.494, 1, 1, 1);
      trafficLights.setColorAt(trafficLights.count - 1, lightTint.setHex(0xff9d1a));
    }
    puff(fireGlints, s.x, 4.45, s.z + Math.sign(dz) * 0.51, 3.67, 3.67, 0xff7b03, 0.8);
    reflection(s.x, s.z, 0xff8323, 2.28, 8);
  }
  for (const a of warungs) {
    if (!a.obj.visible) continue;
    puff(fireGlints, a.x, 1.806, a.z, 5.1, 3.72, 0xff993c, 0.71);
    reflection(a.x, a.z, 0xff9134, 3.21, 7.32);
    if (a.obj.position.distanceToSquared(v) > 17 * 17) continue;
    for (let j = 0; j < 4; j++) {
      const f = (t * 0.58 + j * 0.25) % 1;
      puff(
        warmth,
        a.x + f * f * 0.48,
        1.37 + 0.95 * f,
        a.pan + 0.11 * Math.sin(j + t),
        0.23 + 0.49 * f,
        0.63 + 0.55 * f,
        0xffdfa9,
        3 * (1 - f),
        j + f,
      );
    }
  }
  for (const m of [warmth, trafficLights, roadGlow]) {
    m.visible = m.count > 0;
    if (m.visible) m.instanceColor.needsUpdate = m.instanceMatrix.needsUpdate = true;
  }
  rainDetail(t);
  urbanWildlife(t, p);
}
function reflection(x, z, color, width, len) {
  if (roadGlow.count >= roadGlow.instanceMatrix.count) return;
  const v = camera.position,
    a = Math.atan2(v.x - x, v.z - z);
  fuelInstance(
    roadGlow,
    x + Math.sin(a) * 1.74,
    0.049,
    z + Math.cos(a) * 1.74,
    width,
    len,
    1,
    a,
    -PI / 2,
  );
  roadGlow.setColorAt(roadGlow.count - 1, lightTint.setHex(color));
}

// One price board per type of business, shared by every branch.
const tariffs = [
  ["RICE PLATE", "15,000", "CHILI EGGS", "6,000", "SWEET TEMPEH", "4,000", "ICED TEA", "4,000"],
  ["TIRE REPAIR", "15,000", "OIL CHANGE", "45,000", "TUNE-UP", "60,000", "AIR REFILL", "2,000"],
  ["CHECKOUT", "01", "PRESCRIPTIONS", "02", "COMPOUNDING", "03", "PICKUP", "04"],
  ["CASSETTES", "25,000", "USED CDs", "15,000", "VINYL", "95,000", "TAPE CLEANING", "10,000"],
  ["BEEF SOUP", "32,000", "MIXED SOUP", "29,000", "WHITE RICE", "6,000", "ORANGE JUICE", "8,000"],
  ["WASH & DRY", "6,000/kg", "IRONING", "5,000/kg", "WASH & FOLD", "8,000/kg", "EXPRESS", "15,000/kg"],
  ["MILK COFFEE", "12,000", "BLACK COFFEE", "8,000", "GRILLED BANANA", "13,000", "TOAST", "15,000"],
  ["BULBS", "16,000", "WIRE", "7,000/m", "OUTLETS", "25,000", "FUSES", "12,000"],
];
// Fragments of a family's route appear on different shop walls.
const notes = [
  ["Mom, I packed the rice.", "I’ll get Dini at the garage. — Iwan"],
  ["Iwan, Mom called.", "She said to wait at the pharmacy."],
  ["Mom left her phone here.", "Who called you?"],
  ["If you hear me on the radio,", "turn it off. I’m right here."],
  ["Two bowls for the block chief.", "Paid in full. Please deliver."],
  ["Dini’s jacket is still here.", "House key in the left pocket."],
  ["Iwan, stop picking up.", "Mom’s already at Safe Camp."],
  ["The battery died at one.", "The radio’s still talking."],
];
let fanRotor,
  fanAngle = 0,
  fanTime = 0;
function shopInterior(p, type) {
  const frame = 0x49362a,
    paint = shops[type][2];
  const note = printedTile((c) => {
    c.fillStyle = "#d2bc8d";
    c.fillRect(0, 0, 512, 128);
    for (let n = 0; n < 8; n++) {
      c.fillStyle = "#7149202c";
      c.fillRect(0, 18 + n * 16, 512, 1.7);
    }
    c.translate(256, 65);
    c.rotate(-0.037);
    c.font = "bold italic 29px Georgia";
    c.textAlign = "center";
    c.fillStyle = "#302422";
    c.fillText(notes[type][0], 0, -9, 450);
    c.fillStyle = "#762318";
    c.fillText(notes[type][1], 0, 34, 462);
  });
  const prices = printedTile((c) => {
    c.fillStyle = "#152828";
    c.fillRect(0, 0, 512, 128);
    c.fillStyle = shops[type][1];
    c.fillRect(0, 0, 512, 42);
    c.fillStyle = "#fff0c3";
    c.textAlign = "center";
    c.font = "bold 31px Arial";
    c.fillText(shops[type][0] + (type === 2 ? "" : "  •  IDR"), 256, 33, 482);
    for (let i = 0; i < 4; i++) {
      const x = 15 + (i % 2) * 250,
        y = i < 2 ? 77 : 112;
      c.font = "bold 21px Arial";
      c.textAlign = "left";
      c.fillStyle = "#e5e8d2";
      c.fillText(tariffs[type][i * 2], x, y, 143);
      c.fillStyle = "#ffce79";
      c.textAlign = "right";
      c.fillText(tariffs[type][i * 2 + 1], x + 227, y, 81);
    }
  });
  for (let k = 0; k < 4; k++) {
    const wall = group(p);
    wall.rotation.y = (k * PI) / 2;
    for (const s of [-1, 1]) {
      box(wall, paint, 6.97 * s, 0.76, -11.74, 9.15, 1.2, 0.062);
      box(wall, 0xb19971, 6.97 * s, 1.37, -11.74, 9.15, 0.065, 0.09);
    }
    const x = 6.65;
    if (k % 2 === 1) {
      const page = group(wall, -x, 2.05, -11.68);
      page.rotation.z = -0.055;
      mesh(page, note, printMat, 0, 0, 0, 2.65, 0.846);
      for (const a of [-1, 1])
        box(page, 0xa79e74, a * 1.1, 0.381, 0.008, 0.314, 0.108, 0.012).rotation.z = -a * 0.34;
      continue;
    }
    box(wall, frame, x, 2.9, -11.7, 4.57, 1.51, 0.13);
    mesh(wall, prices, printMat, x, 2.9, -11.62, 4.41, 1.36);
    // Light box with a narrow visor.
    box(wall, 0x263031, x, 3.77, -11.54, 4.65, 0.11, 0.51);
    box(wall, "!#ffd597", x, 3.71, -11.33, 4.28, 0.04, 0.057);
    {
      for (let n = 0; n < 3; n++) {
        const paper = box(
          wall,
          n === 2 ? 0xba8462 : 0xbfbbaa,
          -x + n * 0.48,
          2.01 + n * 0.12,
          -11.72,
          0.445,
          0.64,
          0.019,
        );
        paper.rotation.z = 0.16 * Math.sin(n + type);
        for (let j = 0; j < 4; j++)
          box(
            paper,
            j ? 0x4d5049 : 0x891a16,
            0,
            0.32 - j * 0.15,
            0.56,
            j ? 0.62 : 0.84,
            j ? 0.04 : 0.122,
            0.1,
          );
      }
    }
  }
  cyl(p, 0x232522, 0, 4.26, 0, 0.083, 0.84, 0.083);
  cyl(p, 0x7b7661, 0, 3.91, 0, 0.49, 0.205, 0.49);
  cyl(p, 0x312e28, 0, 3.765, 0, 0.31, 0.126, 0.31);
}
function tableSetting(q, a, s) {
  const x = 0.86 * a,
    z = 0.3 * s;
  cyl(q, 0xe4d8ad, a, 1.158, z, 0.264, 0.071, 0.254);
  box(q, 0x9e3d1c, a + 0.089, 1.204, z, 0.149, 0.045, 0.097).rotation.y = 0.46;
  box(q, 0xb2b1a7, a - 0.264, 1.093, z, 0.03, 0.02, 0.281).rotation.y = 0.26;
  cyl(q, 0x8e4a24, x + 0.6 * a, 1.22, z, 0.158, 0.29, 0.158);
  cyl(q, 0xebbf80, x + 0.6 * a, 1.375, z, 0.17, 0.024, 0.17);
  box(q, "!#e2b693", x + 0.63 * a, 1.476, z, 0.017, 0.252, 0.017).rotation.z = -a * 0.18;
  box(q, 0x302522, -0.14, 1.225, 0.16, 0.44, 0.28, 0.19);
  box(q, 0xd9d1ba, -0.12, 1.412, 0.16, 0.19, 0.18, 0.027).rotation.z = 0.16;
  cyl(q, 0xebbb6a, 0.32, 1.498, 0.17, 0.075, 0.073, 0.075);
  if (a === -1 && s === -1) {
    // An abandoned phone with its screen still on.
    const phone = group(q, -0.44, 1.097, -0.32);
    phone.rotation.y = -0.38;
    box(phone, 0x151b1d, 0, 0, 0, 0.17, 0.034, 0.322);
    flat(phone, "!#74c8bf", 0, 0.019, 0, 0.151, 0.274);
    flat(phone, 0x293f44, 0, 0.022, 0, 0.11, 0.094);
  }
}
function setupFans() {
  const kit = new T.Group();
  for (let j = 0; j < 3; j++) {
    const arm = group(kit);
    arm.rotation.y = (j * PI * 2) / 3;
    box(arm, 0x9b9178, 0.8, 0, 0, 1.38, 0.051, 0.236).rotation.x = 0.15;
  }
  const blade = batch(kit).children[0];
  fanRotor = fuelPool(blade.geometry, blade.material, 4);
}
const rotorArea = new T.Sphere(new V(), 1.55);
function spinFans(t, blackout) {
  const dt = clamp(t - fanTime, 0, 0.1);
  fanTime = t;
  if (!blackout && !opt.calm) fanAngle += dt * 4.3;
  fanRotor.count = 0;
  for (const b of buildings) {
    if (!b.props?.visible) continue;
    rotorArea.center.set(b.x, 3.82, b.z);
    if (!cityFrustum.intersectsSphere(rotorArea)) continue;
    fuelInstance(fanRotor, b.x, 3.819, b.z, 1, 1, 1, fanAngle + b.id);
  }
  fanRotor.visible = !!fanRotor.count;
  if (fanRotor.visible) fanRotor.instanceMatrix.needsUpdate = true;
}
