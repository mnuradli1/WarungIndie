"use strict";
// Interactive fuel is separate from the permanent background wrecks. A vehicle
// has two marked sides but only one charge. Its collision box survives the fire.
const fuelSites = [],
  liveFuel = [],
  sightTrace = {},
  shotTrace = {};
let fuelPlates, drumBodies, drumBands, scars, waveRings, barrelLids, fireClouds, spills;
const fuelPose = new T.Object3D();
function fuelSite(wall, x, z, turn = false, bus = false, drum = false) {
  const f = {
    x,
    z,
    wall,
    turn,
    bus,
    drum,
    key: (drum ? "D" : "V") + x + "," + z,
    fuse: 0,
    burn: 0,
    spent: false,
    panels: [],
  };
  wall.fuel = f;
  fuelSites.push(f);
  return f;
}
function mountTank(group, wall, x, z, turn, bus) {
  // Local -Z is the rear of either orientation of parked vehicle.
  const rear = bus ? 1.74 : 0.65;
  group.userData.tank = fuelSite(wall, x - (turn ? rear : 0), z - (turn ? 0 : rear), turn, bus);
  group.userData.tank.root = group.parent;
}
function fuelLabel(drum) {
  return texture(512, 256, (c) => {
    c.fillStyle = "#801309";
    c.fillRect(0, 0, 512, 256);
    for (let j = 0; j < (drum ? 4 : 1); j++) {
      c.save();
      if (drum) {
        c.translate(j * 128, 0);
        c.scale(0.25, 1);
      }
      const paint = c.createLinearGradient(0, 0, 0, 256);
      paint.addColorStop(0, "#9d1b0e");
      paint.addColorStop(0.26, "#c32b18");
      paint.addColorStop(1, "#891a10");
      c.fillStyle = paint;
      c.fillRect(0, 0, 512, 256);
      c.fillStyle = "#ffcc42";
      for (let k = 0; k < 16; k++)
        for (const y of [5, 237]) {
          c.beginPath();
          c.moveTo(k * 34, y);
          c.lineTo(k * 34 + 18, y);
          c.lineTo(k * 34 + 7, y + 14);
          c.lineTo(k * 34 - 11, y + 14);
          c.fill();
        }
      if (drum) {
        c.translate(256, 43);
        c.scale(1.38, 0.71);
        c.translate(-256, 0);
      }
      c.fillStyle = "#ffefac";
      c.beginPath();
      c.moveTo(112, 37);
      c.lineTo(198, 130);
      c.lineTo(112, 219);
      c.lineTo(26, 130);
      c.fill();
      c.fillStyle = "#8a170e";
      c.beginPath();
      c.moveTo(109, 184);
      c.bezierCurveTo(59, 171, 75, 135, 86, 119);
      c.quadraticCurveTo(91, 135, 101, 132);
      c.quadraticCurveTo(93, 114, 116, 78);
      c.bezierCurveTo(114, 117, 179, 146, 128, 181);
      c.quadraticCurveTo(138, 157, 113, 142);
      c.quadraticCurveTo(99, 157, 109, 184);
      c.fill();
      c.fillStyle = "#ffefc7";
      c.textAlign = "center";
      c.font = "900 98px Arial";
      c.fillText("FUEL", 342, 155, 249);
      c.font="bold 22px monospace";
      c.fillText("UN 1203  •  CLASS 3",343,186,242);
      c.restore();
    }
    for (let j = 0; j < 1200; j++) {
      c.fillStyle = grain() < 0.5 ? "#15110e4a" : "#ffcc7229";
      c.fillRect(grain() * 512, grain() * 256, 2 + grain() * 4, 1 + grain() * 2);
    }
  });
}
function fuelPool(geo, material, capacity) {
  const m = new T.InstancedMesh(geo, material, capacity);
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.frustumCulled = false;
  m.count = 0;
  scene.add(m);
  return m;
}
function barrelGeometry() {
  const p = group(scene);
  const steps = mobile ? 10 : 16;
  const metal = new T.CylinderGeometry(0.416, 0.416, 1, steps);
  for (const y of [0.045, 0.285, 0.921, 1.153]) mesh(p, metal, 0x351f1c, 0, y, 0, 1, 0.047, 1);
  mesh(p, metal, 0xae2b14, 0, 1.15, 0, 0.94, 0.03, 0.94);
  cyl(p, 0x2a2320, 0.23, 1.19, 0, 0.112, 0.045, 0.112);
  batch(p);
  scene.remove(p);
  return p.children[0].geometry;
}
function setupFuel() {
  // One abandoned sedan across the evacuation route introduces the side panel.
  const set = group(scene),
    layoutSeed = seed;
  vehicle(set, 4, 118, false, true, false);
  seed = layoutSeed;
  batch(set);
  freezeScenery(set);
  zones.push({ x: 4, z: 118, r: 4, root: set });
  for (const [x, z] of [
    [-1.46, 130.4],
    [1.7, 121.7],
    [4.78, 98.8],
    [-3.53, 86.4],
    [5, 72],
    [30, 76.4],
    [63.4, 82],
    [96, 75.8],
    [105, 44.5],
    [116.6, 26.5],
    [124.9, 5],
    [116, -7],
    [135.6, 3],
    [155.5, -32],
    [163, -68],
    [154, -82],
    [164, -86],
    [181, -77.4],
    [201, -113.3],
    [214, -125.4],
    [217, -156.5],
    [166, -198.4],
    [82, -203],
    [16.8, -198],
    [3.7, -225],
    [-38, -204],
    [-123, -165],
    [-157, -168],
    [-164, -154],
    [-118, -4],
    [-156, -86],
    [-82.7, -90.3],
    [-77.5, -71.6],
    [-56, -36.2],
    [-45, -4.6],
    [-18, 3.7],
    [5, 22.6],
    [-6, 13],
    [13, -3],
    [-5, -34.6],
    [5.2, -45.3],
  ]) {
    // Reject placements overlapping streetside furniture, mission props or casualties.
    if (
      walls.some(
        (b) => !b.base && x > b.l - 0.69 && x < b.r + 0.69 && z > b.t - 0.69 && z < b.b + 0.69,
      ) ||
      remains.some((m) => Math.hypot(x - m.position.x, z - m.position.z) < 1.6) ||
      depots.some((m) => !m.y && Math.hypot(x - m.x, z - m.z) < 1.25)
    )
      continue;
    solid(x, z, 0.8, 0.8, 1.18);
    fuelSite(walls.at(-1), x, z, false, false, true);
  }
  const n = fuelSites.length,
    steps = mobile ? 10 : 16;
  const fireMap = fireTexture();
  fireClouds = fuelPool(
    planeG,
    new T.MeshBasicMaterial({ map: fireMap, transparent: true, depthWrite: false, opacity: 0.86 }),
    96,
  );
  spills = fuelPool(
    planeG,
    new T.MeshBasicMaterial({
      map: fireMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.56,
      blending: T.AdditiveBlending,
    }),
    n,
  );
  spills.renderOrder = 1;
  fuelPlates = fuelPool(planeG, new T.MeshBasicMaterial({ map: fuelLabel(false) }), n * 2);
  drumBodies = fuelPool(
    new T.CylinderGeometry(0.4, 0.4, 1.14, steps, 1, true),
    new T.MeshLambertMaterial({ map: fuelLabel(true), emissive: 0x270502 }),
    n,
  );
  drumBands = fuelPool(barrelGeometry(), litBatch, n);
  const ash = texture(128, 128, (c) => {
    for (let i = 0; i < 350; i++) {
      const r = grain() ** 1.6 * 61,
        a = grain() * PI * 2;
      c.fillStyle = "#100d0bee";
      c.beginPath();
      c.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, grain() * (1 + (61 - r) * 0.33), 0, PI * 2);
      c.fill();
    }
  });
  scars = fuelPool(
    planeG,
    new T.MeshBasicMaterial({ map: ash, transparent: true, opacity: 0.89, depthWrite: false }),
    n,
  );
  waveRings = fuelPool(
    new T.RingGeometry(0.934, 1, 32),
    new T.MeshBasicMaterial({
      transparent: true,
      color: 0xffa13d,
      opacity: 0.58,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
    }),
    n,
  );
  barrelLids = fuelPool(
    new T.CylinderGeometry(0.38, 0.38, 0.044, steps),
    new T.MeshLambertMaterial({ color: 0x70251c }),
    n,
  );
}
function paintWreck(f, spent) {
  // Recolor the already merged bodywork instead of allocating replacement cars.
  for (const part of f.panels) {
    const { attr, offset, end } = part;
    if (spent) {
      part.original = attr.array.slice(offset, end);
      for (let i = offset; i < end; i++) attr.array[i] = 0.006 + attr.array[i] * 0.049;
    } else {
      attr.array.set(part.original, offset);
      part.original = null;
    }
    attr.needsUpdate = true;
  }
}
function setSpent(f, spent) {
  if (spent === f.spent) return;
  f.spent = spent;
  if (!f.drum) {
    paintWreck(f, spent);
    return;
  }
  f.wall.h = spent ? -1 : 1.18;
  // Only the nearest navigation cells can change when a drum disappears.
  for (let x = Math.round(f.x / 2) * 2 - 2; x <= f.x + 3; x += 2)
    for (let z = Math.round(f.z / 2) * 2 - 2; z <= f.z + 3; z += 2)
      blocked[cell(x, z)] = collides(x, z, 0.69) ? 1 : 0;
  lastCell = -1;
}
function resetFuel(spent) {
  liveFuel.length = 0;
  const gone = new Set(spent);
  for (const f of fuelSites) {
    f.burn = f.fuse = 0;
    f.combo = null;
    setSpent(f, gone.has(f.key));
  }
  $("fuelHint").hidden = true;
}
function fuelTarget(b, x, y, z) {
  const f = b?.fuel;
  if (!f || f.spent) return null;
  if (f.drum) return f;
  const across = Math.abs(f.turn ? z - f.z : x - f.x);
  const along = Math.abs(f.turn ? x - f.x : z - f.z);
  return Math.abs(across - (f.bus ? 1.4 : 0.965)) < 0.03 &&
    along <= (f.bus ? 0.67 : 0.52) &&
    Math.abs(y - 0.884) <= 0.31
    ? f
    : null;
}
function primeFuel(f, chain = null) {
  if (f.spent || f.fuse) return;
  f.fuse = chain ? 0.34 : f.drum ? 0.14 : 1.85;
  f.bell = 0;
  f.combo = chain || { kills: 0 };
  liveFuel.push(f);
  play("clang", 0.46, 0.72, false, 0, Math.sin(g.yaw - Math.atan2(g.x - f.x, g.z - f.z)));
}
// All line tests skip only the exploding shell and the intended receiver.
// Bullet impacts, blast waves and ground fire use their own sight lines.
function fuelClear(x, z, y, toX, toZ, toY, fromWall, toWall) {
  const d = Math.hypot(toX - x, toZ - z);
  return (
    d < 0.01 ||
    wallDist(x, z, (toX - x) / d, (toZ - z) / d, d, (toY - y) / d, y, null, fromWall, toWall) >= d - 0.04
  );
}
function igniteNearby(x, z, height, source) {
  for (const other of fuelSites) {
    if (other.spent || other.fuse || Math.abs(x - other.x) > 5.15 || Math.abs(z - other.z) > 5.15)
      continue;
    if (Math.hypot(other.x - x, other.z - z, height) > 5.15) continue;
    if (fuelClear(x, z, height + 1.16, other.x, other.z, 0.8, source?.wall, other.wall))
      primeFuel(other, source?.combo || { kills: 0 });
  }
}
function drawToAlarm(e, d) {
  if (e.type >= 3 || e.fuse || d < 1.6 || e.stagger || e.wound > 0 || e.floor > 1) return false;
  for (const f of liveFuel) {
    if (f.drum || f.fuse <= 0) continue;
    const range = delta(f.x, f.z, e);
    if (range < 15 && fuelClear(e.x, e.z, 0.75, f.x, f.z, 0.84, null, f.wall))
      return { dir: Math.atan2(f.x - e.x, f.z - e.z), range };
  }
  return false;
}
function fuelDamage(f, blastNow) {
  const r = blastNow ? (f.drum ? 5.3 : 6.2) : f.drum ? 2.55 : 3.25;
  const y = blastNow ? 1.04 : 0.23;
  const before = g.kills;
  for (const e of enemies) {
    if (e.dead || Math.abs(e.floor) > (blastNow ? 3 : 1)) continue;
    const d = delta(f.x, f.z, e);
    if (d > r || !fuelClear(f.x, f.z, y, e.x, e.z, e.floor + y, f.wall)) continue;
    const damage = blastNow ? (f.drum ? 275 : 380) * (1 - (0.72 * d) / r) : 24;
    strike(e, damage, false, false, 5, 1, 0, f.x, f.z);
  }
  const kills = g.kills - before;
  if (kills) {
    g.field.fuelKills += kills;
    const combo = f.combo;
    if (combo.kills < 3 && combo.kills + kills >= 3) {
      g.decoyCD = 0;
      note("Triple kill · lure ready", 2.3);
    }
    combo.kills += kills;
  }
  const d = delta(f.x, f.z);
  if (d < r && g.y < (blastNow ? 3 : 1) && fuelClear(f.x, f.z, y, g.x, g.z, g.y + y, f.wall)) {
    hurt(blastNow ? (f.drum ? 45 : 57) * (1 - (0.7 * d) / r) : 13, Math.atan2(g.x - f.x, g.z - f.z), "fire");
  }
}
function tickFuel(dt) {
  for (let i = liveFuel.length - 1; i >= 0; i--) {
    const f = liveFuel[i];
    if (f.fuse > 0) {
      f.fuse = Math.max(0, f.fuse - dt);
      if (f.fuse > 0) {
        if (!f.drum && (f.bell -= dt) <= 0) {
          f.bell = 0.39;
          play(
            "radiofx",
            0.42,
            1.33,
            false,
            0,
            Math.sin(g.yaw - Math.atan2(g.x - f.x, g.z - f.z)),
            0.22,
          );
        }
        continue;
      }
      setSpent(f, true);
      g.field.spent.push(f.key);
      f.burn = f.duration = f.drum ? 4.6 : 5.6;
      f.tick = 0.47;
      blast(f.x, f.z, 0);
      if (!g.quiet) g.noise = Math.min(100, g.noise + (f.drum ? 48 : 69));
      igniteNearby(f.x, f.z, 0, f);
      fuelDamage(f, true);
    } else {
      f.burn = Math.max(0, f.burn - dt);
      if (!f.burn) {
        liveFuel.splice(i, 1);
        f.combo = null;
        continue;
      }
      if ((f.tick -= dt) <= 0) {
        f.tick += 0.47;
        fuelDamage(f, false);
      }
    }
    if (state !== "play") return;
  }
}

function fuelInstance(m, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) {
  fuelPose.position.set(x, y, z);
  fuelPose.scale.set(w, h, d);
  fuelPose.rotation.set(rx, ry, rz, "YXZ");
  fuelPose.updateMatrix();
  m.setMatrixAt(m.count++, fuelPose.matrix);
}
function fuelFrame(t) {
  const pools = [fuelPlates, drumBodies, drumBands, scars, waveRings, barrelLids, fireClouds, spills];
  for (const m of pools) m.count = 0;
  const v = camera.position;
  for (const f of fuelSites) {
    const { x, z } = f;
    if ((v.x - x) ** 2 + (v.z - z) ** 2 > 65 * 65) continue;
    if (f.spent) {
      fuelInstance(scars, x, 0.044, z, 4.2, 4.6, 1, x, -PI / 2);
      continue;
    }
    if (f.drum) {
      fuelInstance(drumBodies, x, 0.59, z, 1, 1, 1);
      fuelInstance(drumBands, x, 0, z, 1, 1, 1);
    } else if (f.root.visible) {
      const shift = f.bus ? 1.45 : 1.002;
      for (const side of [-1, 1]) {
        fuelInstance(
          fuelPlates,
          x + (f.turn ? 0 : side * shift),
          0.884,
          z - (f.turn ? side * shift : 0),
          f.bus ? 1.26 : 0.97,
          0.54,
          1,
          (f.turn ? PI / 2 : 0) + (side * PI) / 2,
        );
      }
    }
  }
  for (const f of liveFuel) {
    const { x, z } = f;
    if ((v.x - x) ** 2 + (v.z - z) ** 2 > 68 * 68) continue;
    if (f.fuse > 0) {
      const intensity = opt.calm ? 0.86 : 0.78 + 0.51 * Math.sin(f.fuse * 16);
      puff(fireGlints, x, f.drum ? 1.27 : f.bus ? 3.2 : 1.82, z, 5.3, 3.5, 0xff490c, intensity);
      puff(fireSmoke, x, 2.3, z, 2.2, 2.6, 0xffffff, 1, t);
      continue;
    }
    const age = f.duration - f.burn,
      r = f.drum ? 2.55 : 3.25;
    const fade = Math.min(1, f.burn * 1.4);
    const u = Math.min(1, age / 0.61);
    fuelInstance(spills, x, 0.06, z, r * 2.25, r * 2.25, 1, f.key.length, -PI / 2);
    spills.setColorAt(spills.count - 1, lightTint.setScalar(fade * 0.8));
    const power = f.drum ? 1 : 1.22;
    if (age < 0.48 && !opt.calm) {
      const s = (1 - (1 - age / 0.48) ** 3) * power * 5.17;
      fuelInstance(waveRings, x, 0.082, z, s, s, 1, 0, -PI / 2);
    }
    if (age < 0.95 && f.drum)
      fuelInstance(
        barrelLids,
        x + 0.62 * age,
        1 + 6.9 * age - 8 * age * age,
        z - 0.82 * age,
        1,
        1,
        1,
        age * 8,
        age * 13,
      );
    if (age < 0.61) {
      const intensity = (1 - u) * (opt.calm ? 0.28 : 0.75);
      puff(fireGlints, x, 1.29 + u, z, (4 + u * 9) * power, 6 + u * 9, 0xff6015, intensity);
      for (let j = 0; j < 6; j++) {
        const a = j * 2.4,
          spread = power * (0.4 + u * 2.6);
        puff(
          fireClouds,
          x + Math.cos(a) * spread,
          1.2 + u * (2 + (j % 3)),
          z + Math.sin(a) * spread,
          3.2 + u * 2,
          4 + u * 3,
          0xffefc9,
          intensity * 1.74,
          a + u,
        );
      }
    }
    const count = opt.quality ? 12 : 8;
    for (let j = 0; j < count; j++) {
      const a = 2.4 * j,
        h = (age * 1.56 + j * 0.347) % 1;
      const radius = (0.22 + (0.66 * (j % 4)) / 3) * r;
      const px = x + Math.sin(a) * radius,
        pz = z + Math.cos(a) * radius;
      const y = 0.32 + 1.3 * h + (f.drum ? 0 : 0.56);
      puff(
        fireClouds,
        px,
        0.33 + h * 0.93,
        pz,
        1.1 - h * 0.5,
        2.3 - h * 1.56,
        0xffcf87,
        fade * (1 - h * 0.86),
        0.27 * Math.sin(t * 3 + j),
      );
      puff(
        fireGlints,
        px,
        y,
        pz,
        1.32,
        2.4 + h,
        j % 3 ? 0xff520a : 0xffa521,
        0.57 * fade * (1 - h * 0.92),
        0.21 * Math.sin(a + t * 5),
      );
      if (!opt.calm)
        puff(fireGlints, px + h * 0.75, y + h * 2.3, pz, 0.085, 0.18, 0xffc650, fade * 1.7, a);
    }
    for (let j = 0; j < 5; j++) {
      const h = (age * 0.31 + j * 0.2) % 1,
        scale = (2.56 + 4 * h) * fade;
      puff(
        fireSmoke,
        x + h * 1.72,
        1.43 + h * 5.9,
        z + Math.sin(j),
        scale,
        scale,
        0xffffff,
        1,
        h * 3 + j,
      );
    }
  }
  for (const m of pools) {
    m.visible = m.count > 0;
    if (m.visible) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }
}
function aimedFuel() {
  if (!fuelSites.length) return null;
  const dx = -Math.sin(g.yaw),
    dz = -Math.cos(g.yaw),
    slope = Math.tan(g.pitch);
  const d = wallDist(g.x, g.z, dx, dz, 32, slope, eyeLevel(), sightTrace);
  const f = fuelTarget(sightTrace.wall, g.x + d * dx, eyeLevel() + d * slope, g.z + d * dz);
  if (!f || f.fuse || traceInfected(dx, dz, slope, d, null)) return null;
  return f;
}
function fuelHUD() {
  const label = $("fuelHint");
  let msg = "",
    warning = false;
  if (!g.hiding && !g.climbing && !isBlade(g.slot)) {
    const f = aimedFuel();
    if (f) {
      warning = delta(f.x, f.z) < (f.drum ? 5.3 : 6.2);
      msg = warning ? "FUEL · TOO CLOSE" : f.drum ? "FUEL DRUM" : "TANK · ALARM";
    }
  }
  for (const f of liveFuel) {
    const d = delta(f.x, f.z);
    if (f.fuse > 0 && d < 19) {
      warning = d < (f.drum ? 5.3 : 6.2);
      msg = (warning ? "GET BACK!" : "BLAST") + " · " + f.fuse.toFixed(1) + "s";
      if (warning) break;
    } else if (
      f.burn &&
      g.y < 1 &&
      d < (f.drum ? 2.55 : 3.25) &&
      fuelClear(f.x, f.z, 0.23, g.x, g.z, g.y + 0.23, f.wall)
    ) {
      warning = true;
      msg = "GET OUT OF THE FIRE";
      break;
    }
  }
  label.hidden = !msg;
  if (msg) {
    setText("fuelHint", msg);
    label.classList.toggle("unsafe", warning);
  }
}

// A single small noise texture gives the flash and the lingering spill different silhouettes.
function fireTexture() {
  return texture(128, 128, (c, w, h) => {
    const pixels = c.createImageData(w, h);
    const field = new Float32Array(w * h);
    for (let size = 32; size >= 2; size /= 2) {
      const n = 1 + w / size,
        samples = Float32Array.from({ length: n * n }, () => grain() - 0.5);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = Math.floor(y / size) * n + Math.floor(x / size);
          const a = smooth01((x % size) / size),
            b = smooth01((y % size) / size);
          const u = samples[i] * (1 - a) + samples[i + 1] * a,
            v = samples[i + n] * (1 - a) + samples[i + n + 1] * a;
          field[y * w + x] += (u * (1 - b) + v * b) * Math.sqrt(size / 32);
        }
    }
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x,
          d = Math.hypot(x - 64, y - 64) / 64,
          heat = 0.85 - d + 0.53 * field[i];
        pixels.data[i * 4] = 164 + heat * 301;
        pixels.data[i * 4 + 1] = 31 + heat * 313;
        pixels.data[i * 4 + 2] = Math.max(0, heat - 0.4) * 273;
        pixels.data[i * 4 + 3] = 255 * clamp(heat * 5.2, 0, 1) * clamp((1 - d) * 4, 0, 1);
      }
    c.putImageData(pixels, 0, 0);
  });
}
