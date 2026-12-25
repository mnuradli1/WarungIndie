"use strict";
// East concession: numeric ids survive checkpoints independently of area draw order.
const frontierSpots = [
  [132, -140, "Water Park", 28, 30, "Drain the pool"],
  [166, -140, "Animal Hospital", 26, 27, "Emergency surgery"],
  [228, -92, "Bunker", 20, 40, "Sort the records"],
  [201, -141, "Dome", 23, 23, "False colors"],
  [228, -139, "Playground", 22, 28, "The watchful statue"],
  [133, -91, "Crematorium", 28, 27, "Stabilize the furnace"],
  [170, -48, "Flooded Village", 36, 30, "Evacuate the villagers"],
  [193, -92, "Tower", 22, 22, "Aim at the apparition"],
  [131, -47, "Dormitory", 28, 30, "Identify the room"],
  [225, -43, "Sector 0", 26, 28, "Verify identity"],
].map(([x, z, name, w, d, task], id) => ({ x, z, name, w, d, task, id }));
const frontierState = {
  walls: {},
  markers: [],
  wings: [],
  figures: [],
  lights: [],
  camp: [],
  perimeter: false,
};
function frontierGate() {
  const done = run?.frontier?.done;
  return !!(
    done &&
    (([0, 1, 2, 3, 4, 5, 6, 7, 8].every((i) => done.includes(i)) &&
      hasPass &&
      run.archive?.defeated) ||
      done.includes(9))
  );
}
function frontierY(x, z) {
  return Math.abs(x - 228) < 10 && z >= -112 && z <= -72
    ? -0.5 * Math.min(z + 112, -72 - z, 10)
    : 0;
}
function frontierSection(x, z) {
  if (x < 111) return null;
  for (let place of frontierSpots)
    if (
      Math.abs(x - place.x) <= place.w / 2 &&
      Math.abs(z - place.z) <= place.d / 2
    )
      return place;
  return null;
}
function frontierInside(x, z) {
  const a = frontierSection(x, z);
  return !!a && [1, 2, 3, 5, 8, 9].includes(a.id);
}
function frontierBlocked(x, z, r = 0.36) {
  if (x < 107.4) return false;
  if (x > 247.4 || z > -15.6 || z < -164.4) return true;
  if (x < 108 + r && (z > -115 - r || z < -151 + r)) return true;
  if (
    !frontierState.perimeter &&
    Math.abs(z + 57) < 0.3 + r &&
    Math.abs(x - 225) < 2.65 + r
  )
    return true;
  const walls =
    frontierState.walls[Math.floor(x / 12) + 64 * Math.floor(-z / 12)];
  if (!walls) return false;
  for (let a of walls)
    if (Math.abs(x - a.x) < a.w + r && Math.abs(z - a.z) < a.d + r) return true;
  return false;
}
// Keep west underpass geometry. Split only the easternmost ground strip to carve the bunker ramps.
function descendEast() {
  const geo = ground.geometry,
    src = geo.attributes.position,
    verts = Array.from(src.array),
    uv = Array.from(geo.attributes.uv.array),
    indices = [],
    oz = ground.position.z;
  const right = src.getX(5),
    left = src.getX(4),
    far = oz - src.getY(6),
    near = oz - src.getY(4);
  for (let i = 0; i < geo.index.count; i += 3) {
    const a = geo.index.array[i];
    if (a < 4 || a >= 8)
      indices.push(a, geo.index.array[i + 1], geo.index.array[i + 2]);
  }
  function strip(x0, x1, z0, z1, y0 = 0, y1 = 0) {
    const n = verts.length / 3;
    for (let [x, z, y] of [
      [x0, z1, y1],
      [x1, z1, y1],
      [x1, z0, y0],
      [x0, z0, y0],
    ]) {
      verts.push(x, oz - z, y);
      uv.push(0.5 + x / (2 * right), 0.5 + (oz - z) / (near - far));
    }
    indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  strip(left, 218, far, near);
  strip(238, right, far, near);
  strip(218, 238, far, -112);
  strip(218, 238, -72, near);
  strip(218, 238, -112, -102, 0, -5);
  strip(218, 238, -102, -82, -5, -5);
  strip(218, 238, -82, -72, -5, 0);
  const mesh = new T.BufferGeometry();
  mesh.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  mesh.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  ground.geometry = mesh;
  geo.dispose();
}
function buildFrontier() {
  const randomSeed = seed,
    f = frontierState,
    steel = 0x4e5d60,
    stone = 0x69645b,
    plaster = 0xaca387,
    red = 0x752828,
    ocher = 0xb07f39,
    sea = 0x365f61,
    wood = 0x593f33;
  descendEast();
  function reserve(x, z, w, d) {
    const item = { x, z, w: w / 2, d: d / 2 };
    for (
      let i = Math.floor((x - w / 2 - 2) / 12);
      i <= Math.floor((x + w / 2 + 2) / 12);
      i++
    )
      for (
        let j = Math.floor((-z - d / 2 - 2) / 12);
        j <= Math.floor((-z + d / 2 + 2) / 12);
        j++
      )
        (f.walls[i + j * 64] ??= []).push(item);
  }
  function wall(c, x, y, z, w, h, d) {
    box(c, x, y, z, w, h, d);
    reserve(x, z, w, d);
  }
  function lampBar(x, y, z, w, col = "#e6c99b") {
    box(iron, x, y, z, w + 0.19, 0.15, 0.4);
    box(col, x, y - 0.095, z, w, 0.069, 0.28);
  }
  function signboard(label, x, y, z, w = 4.8, rotation = 0, bg = "#412a25") {
    return sign(label, x, y, z, w, 0.86, rotation, bg);
  }
  function billboard(label, x, z, w = 6, col = "#22413c") {
    for (let s of [-1, 1])
      box(iron, x + s * (w * 0.5 - 0.25), 1.6, z, 0.13, 3.2, 0.13);
    for (let s of [-1, 1])
      signboard(label, x, 3.22, z + s * 0.083, w, s === 1 ? 0 : pi, col);
  }
  function room(id, color, entry = 1, backDoor = false) {
    let { x, z, w, d, name } = frontierSpots[id];
    for (let s of [-1, 1]) {
      wall(color, x + s * w * 0.5, 2.25, z, 0.35, 4.5, d);
      const Z = z + s * d * 0.5;
      if (s !== entry && !backDoor) {
        wall(color, x, 2.25, Z, w, 4.5, 0.38);
        continue;
      }
      for (let k of [-1, 1]) {
        wall(
          color,
          x + k * (w * 0.25 + 1.25),
          2.25,
          Z,
          w * 0.5 - 2.5,
          4.5,
          0.38,
        );
        for (let i = 0; i < 3; i++) {
          const xx = x + k * (5 + i * 1.32);
          box(iron, xx, 2.19, Z + s * 0.214, 1.32, 1.85, 0.065);
          box(
            i === 1 ? 0x242723 : sea,
            xx,
            2.19,
            Z + s * 0.26,
            1.16,
            1.74,
            0.052,
          );
          box(wood, xx, 2.31, Z + s * 0.29, 1.24, 0.13, 0.041);
        }
      }
      box(color, x, 3.92, Z, 5, 1.16, 0.38);
      signboard(
        name.toUpperCase(),
        x,
        3.92,
        Z + s * 0.235,
        5,
        s === 1 ? 0 : pi,
      );
      lampBar(x, 4.41, Z + s * 0.53, 4.66);
    }
    box(steel, x, 4.65, z, w + 1.6, 0.3, d + 1.62);
    box(color, x, 0.018, z, w, 0.045, d);
    for (let i = 0; i < 4; i++) {
      box(iron, x, 4.41, z + d * (i * 0.25 - 0.375), w, 0.23, 0.16);
    }
  }
  function actionLight(id, x, y, z, col = 0xffab44) {
    const a = glow(x, y, z, col, 2.8, 0.68);
    f.markers[id] = a;
    return a;
  }
  function surfaceEast(x, y, z, w, d, col) {
    const plane = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshPhongMaterial({
        color: col,
        transparent: true,
        opacity: 0.75,
        specular: 0x8cb2bb,
        shininess: 93,
        map: dirt,
        depthWrite: false,
      }),
    );
    plane.rotation.x = -pi / 2;
    plane.position.set(x, y, z);
    scene.add(plane);
    return plane;
  }
  function resident(x, y, z, coat = steel, ghost = false) {
    const rig = new T.Group();
    scene.add(rig);
    rig.position.set(x, y, z);
    const cub = (c, x, y, z, w, h, d, roll) =>
      box(c, x, y, z, w, h, d, 0, 0, roll || 0, rig);
    shape("pole", coat, 0, 0.94, 0, 0.82, 1.49, 0.71, 0, 0, 0, rig);
    rock(plaster, 0, 1.9, 0.07, 0.54, 0.63, 0.52, 0, 0, 0, rig);
    rock(iron, 0, 2.07, -0.06, 0.61, 0.53, 0.59, 0, 0, 0, rig);
    for (let s of [-1, 1]) {
      cub(ghost ? "#fd642d" : iron, 0.09 * s, 1.96, 0.28, 0.071, 0.059, 0.08);
      cub(coat, 0.35 * s, 1.31, 0.08, 0.145, 0.75, 0.18, 0.18 * s);
      cub(wood, 0.4 * s, 0.88, 0.14, 0.09, 0.34, 0.11);
      cub(iron, 0.14 * s, 0.19, 0.14, 0.19, 0.31, 0.3);
    }
    return rig;
  }
  for (let z of [-165, -15]) fence(108, z, 140, false, 4);
  fence(248, -165, 150, true, 4);
  for (let i = 0; i < 24; i++) {
    tree(between(249, 258), between(-166, -15), between(10, 24));
    for (let z of [-172, -9]) tree(between(110, 248), z, between(9, 20));
  }
  billboard("EAST   /   SECTOR 0", 110, -132, 6);
  signboard("EAST   →", 106, 2.6, -125, 5.2, 0, "#274540");
  for (let z of [-160, -116, -69, -21]) {
    for (let x of [114, 149, 183, 215, 241]) lamp(x, z + 2, 0xffb04b, 4.4);
    for (let j = 0; j < 34; j++)
      box(0x857d58, 110 + j * 4, 0.016, z, 1.81, 0.032, 0.092);
    for (let x of [115, 150, 184, 213, 242]) nodes.push({ x, z });
  }
  for (let x of [115, 150, 184, 213, 242])
    for (let z of [-140, -94, -44]) {
      for (let k of [-1, 1]) box(0x655e44, x, 0.015, z + 7 * k, 0.1, 0.03, 7);
    }
  nodes.push(
    { x: 110, z: -132 },
    { x: 114, z: -144 },
    { x: 228, z: -116 },
    { x: 228, z: -92 },
    { x: 228, z: -69 },
    { x: 225, z: -62 },
    { x: 131, z: -51 },
    { x: 166, z: -140 },
    { x: 133, z: -91 },
  );
  // Waterpark. Both slides empty into a deep pool. The drain handle is at the far wall.
  const poolX = 132,
    poolZ = -139;
  for (let j = 0; j < 17; j++) {
    const theta = j * 2.4,
      x = 132 + Math.cos(theta) * (2 + (j % 6)),
      z = -139 + Math.sin(theta) * (2 + (j % 6));
    for (let s of [-1, 1]) {
      const xx = x + s * 0.14 * Math.cos(theta),
        zz = z - s * 0.14 * Math.sin(theta);
      box(iron, xx, 0.07, zz, 0.19, 0.06, 0.43, 0, theta);
      box(j % 2 ? red : ocher, xx, 0.12, zz, 0.193, 0.09, 0.113, 0, theta);
    }
  }
  f.pool = surfaceEast(poolX, 0.88, poolZ, 19, 17, 0x148ba6);
  for (let s of [-1, 1]) {
    box(sea, 132 + 9.65 * s, 0.49, -139, 0.31, 0.98, 17.75);
    box(ocher, 132 + 9.65 * s, 1.01, -139, 0.37, 0.06, 17.75);
    box(sea, 132, 0.49, -139 + 8.62 * s, 19, 0.98, 0.28);
    for (let j = 0; j < 7; j++) {
      const x = 124 + j * 2.67;
      box(j % 2 ? red : plaster, x, 0.56, -139 + 8.78 * s, 2.62, 0.58, 0.09);
    }
  }
  for (let x of [129, 135]) {
    for (let s of [-1, 1])
      box(steel, x + s * 1.91, 4.06, -152, 0.21, 8.12, 0.18);

    const rail = [];
    for (let i = 0; i <= 24; i++) {
      const v = i / 24;
      rail.push(
        new T.Vector3(
          x + 1.84 * Math.sin(v * 2 * pi),
          8.6 - 7.1 * v * v,
          -152 + 14.2 * v,
        ),
      );
    }
    const path = new T.CatmullRomCurve3(rail);
    const tube = new T.Mesh(
      new T.TubeGeometry(path, 36, 1.2, 12, false),
      new T.MeshLambertMaterial({
        color: x === 129 ? sea : red,
        side: T.DoubleSide,
      }),
    );
    scene.add(tube);
    // Reuse tube cross sections so the luminous seams stay flush with both curves.
    const stripe = [],
      pos = tube.geometry.attributes.position;
    for (let i = 1; i < 36; i += 3) {
      const center = path.getPointAt(i / 36);
      const at = (k, j) =>
        new T.Vector3()
          .fromBufferAttribute(pos, (i + k) * 13 + j)
          .lerp(center, 0.025);
      for (let j = 0; j < 12; j++) {
        const a = at(0, j),
          b = at(0, j + 1),
          c = a.clone().lerp(at(1, j), 0.15),
          d = b.clone().lerp(at(1, j + 1), 0.15);
        for (let v of [a, b, c, c, b, d]) stripe.push(v.x, v.y, v.z);
      }
    }
    const bands = new T.BufferGeometry();
    bands.setAttribute("position", new T.Float32BufferAttribute(stripe, 3));
    tube.add(
      new T.Mesh(
        bands,
        new T.MeshBasicMaterial({
          side: T.DoubleSide,
          color: x === 129 ? 0x79babc : 0xcf805d,
        }),
      ),
    );

    if (x === 129) f.slidePath = path;
  }
  signboard("SLIDE", 129, 2, -153.6, 2.75, pi);
  for (let i = 0; i < 20; i++)
    box(iron, 129, 0.19 + i * 0.36, -153, 1.08, 0.073, 0.073);
  for (let s of [-1, 1])
    box(steel, 129 + 0.57 * s, 3.72, -153, 0.068, 7.55, 0.08);
  box(steel, 132, 7.21, -152, 10.4, 0.28, 4);
  for (let i = 0; i < 20; i++)
    box(iron, 132, 0.19 + i * 0.36, -153, 1.08, 0.073, 0.073);
  for (let s of [-1, 1])
    box(steel, 132 + 0.57 * s, 3.72, -153, 0.068, 7.55, 0.08);
  billboard("POOL  /  02", 132, -129);
  lamp(121, -139, 0x32d7ff, 4.1);
  box(red, 132, 0.8, -151, 1.65, 1.59, 0.75);
  signboard("DRAIN PUMP", 132, 1.47, -150.57, 1.81);
  actionLight(0, 132, 2.05, -150.58);
  // Field veterinary ward. Saline lines, kennels, examination lamp and an animal on the table.
  room(1, 0x638685, 1, true);
  for (let s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const x = 166 + s * 10,
        z = -149 + j * 5.7;
      wall(steel, x, 0.78, z, 3, 1.56, 4.68);
      for (let k = 0; k < 10; k++)
        box(iron, x - s * 1.48, 2.48, z - 2.1 + k * 0.46, 0.08, 1.95, 0.06);
      box(steel, x, 3.4, z, 3, 0.19, 4.68);
    }
    box(steel, 166 + s * 1.71, 1.52, -140, 0.061, 3.04, 0.067);
    box(plaster, 166 + s * 1.71, 2.65, -140, 0.31, 0.55, 0.2);
    limb(
      0xc38976,
      [166 + s * 1.71, 2.4, -140],
      [166 + s * 0.42, 1.39, -140],
      0.021,
    );
  }
  wall(steel, 166, 0.72, -140, 2.6, 1.35, 1.61);
  box(plaster, 166, 1.42, -140, 3, 0.12, 1.88);
  f.patient = new T.Group();
  scene.add(f.patient);
  f.patient.position.set(166, 1.57, -140);
  rock(wood, 0, 0.15, 0, 1.59, 0.67, 0.81, 0, 0, 0, f.patient);
  rock(ocher, 0.77, 0.19, 0.11, 0.64, 0.53, 0.51, 0, 0, 0, f.patient);
  for (let s of [-1, 1]) {
    limb(wood, [s * 0.49, 0.03, 0], [s * 0.56, 0.06, 0.73], 0.18, f.patient);
    limb(
      wood,
      [0.89, 0.28, 0.1 * s],
      [1.19, 0.61, 0.27 * s],
      0.14,
      f.patient,
      "tip",
    );
    rock(iron, 0.85, 0.26, s * 0.35, 0.08, 0.067, 0.08, 0, 0, 0, f.patient);
  }
  for (let z of [-146, -140, -134]) lampBar(166, 4.28, z, 4, "#ccffe2");
  lamps.push({ x: 164.3, h: 3.88, z: -140, color: 0x9fe2c1 });
  actionLight(1, 166, 2.54, -140);
  // Bunker. A lowered concrete trench connects two ramps.
  for (let s of [-1, 1]) {
    wall(stone, 228 + s * 10, -1.9, -92, 0.66, 8.14, 40);
    for (let j = 0; j < 4; j++) {
      const x = 228 + s * 6.9,
        z = -100 + j * 5.2;
      wall(iron, x, -3.17, z, 4.58, 3.66, 3);
      for (let k = 0; k < 6; k++) {
        box(steel, x, -1.44, z + k * 0.45 - 1.1, 4.61, 0.27, 0.16);
        box(
          (j + k) % 4 ? "#539989" : "#ff4222",
          x - s * 2.32,
          -2.8,
          z + k * 0.45 - 1.1,
          0.065,
          0.14,
          0.09,
        );
      }
    }
    const z = -92 + s * 20;
    billboard("↓  BUNKER  /  B2", 228, z);
    for (let k = 0; k < 10; k++) {
      const zz = z - s * (k + 0.5);
      for (let m of [-1, 1])
        box(
          "#ff8f35",
          228 + 2.4 * m,
          frontierY(228, zz) + 0.053,
          zz,
          0.34,
          0.064,
          0.16,
        );
    }
  }
  box(stone, 228, -0.57, -92, 20, 0.71, 20);
  for (let z = -101; z <= -83; z += 3) {
    box(iron, 228, -1.01, z, 19.71, 0.17, 0.21);
    lampBar(228, -1.19, z, 3, z % 2 ? "#e84a24" : "#fe9f66");
  }
  wall(steel, 228, -4.23, -92, 2.11, 1.54, 1);
  for (let s of [-1, 1]) {
    signboard(
      "PROJECT  /  001",
      228,
      -3.51,
      -92 + s * 0.59,
      2.17,
      s === 1 ? 0 : pi,
    );
    for (let j = 0; j < 6; j++)
      box(
        j === 3 ? "#ff9228" : "#1f5056",
        227.4 + j * 0.24,
        -4.16,
        -92 + s * 0.54,
        0.146,
        0.112,
        0.072,
      );
  }
  box(iron, 228, -3.36, -92, 1.5, 0.07, 0.74);
  for (let i = 0; i < 5; i++)
    box("#b0673c", 227.6 + i * 0.2, -3.314, -92, 0.14, 0.03, 0.41);
  lamps.push({ x: 230.2, h: -1.4, z: -92, color: 0xf36133 });
  actionLight(2, 228, -3, -92);

  // The butterfly conservatory. The three dyes leave a temporary afterimage on the retina.
  const petals = [
    ["#d75364", 0xd75364],
    ["#8dd44f", 0x8dd44f],
    ["#4aaee9", 0x4aaee9],
  ];
  const canopy = new T.Mesh(
    new T.SphereGeometry(11.4, 18, 9, 0, 2 * pi, 0, pi / 2),
    new T.MeshPhongMaterial({
      color: 0x416a83,
      specular: 0xaaccff,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
  );
  canopy.position.set(201, 0.15, -141);
  scene.add(canopy);
  for (let k = 0; k < 16; k++) {
    let a = (2 * pi * k) / 16,
      prev;
    for (let j = 0; j <= 6; j++) {
      const angle = (j * pi) / 12,
        v = [
          201 + 11.4 * Math.sin(a) * Math.cos(angle),
          0.15 + 11.4 * Math.sin(angle),
          -141 + 11.4 * Math.cos(a) * Math.cos(angle),
        ];
      if (prev) limb(steel, prev, v, 0.141);
      prev = v;
    }
    if (k % 4) {
      let x = 201 + 8.65 * Math.sin(a),
        z = -141 + 8.65 * Math.cos(a);
      for (let j = 0; j < 6; j++)
        rock(
          j % 2 ? 0x234e3a : 0x3d6232,
          x + 1.4 * Math.sin(j),
          1.46,
          z + 1.4 * Math.cos(j),
          0.89,
          3.66,
          0.88,
          0.53,
          0,
          j * 0.11,
        );
    }
  }
  for (let j = 0; j < 3; j++) {
    let x = 197 + j * 4;
    box(sea, x, 0.78, -144, 1.22, 1.56, 1.22);
    rock(petals[j][0], x, 2.05, -144, 0.98, 1.15, 1.03);
    lamps.push({ x, h: 3.38, z: -144, color: petals[j][1] });
  }

  f.butterfly = new T.InstancedMesh(
    geometries.box,
    new T.MeshBasicMaterial({ color: 0xffffff }),
    compactGPU ? 38 : 78,
  );
  f.butterfly.frustumCulled = false;
  for (let i = 0; i < f.butterfly.count; i++)
    f.butterfly.setColorAt(i, new T.Color(petals[(i >> 1) % 3][1]));
  scene.add(f.butterfly);
  f.butterfly.visible = false;
  f.wingMatrix = new T.Object3D();
  billboard("DOME   /   PRISM", 201, -129);
  actionLight(3, 201, 1.55, -141);
  // Playground. A doll turns between the rope swings.
  for (let side of [-1, 1]) {
    const x = 228 + side * 7;
    for (let s of [-1, 1]) {
      limb(red, [x + s * 2.4, 0, -143], [x + s * 2.4, 4.7, -138], 0.25);
      limb(red, [x + s * 2.4, 0, -133], [x + s * 2.4, 4.7, -138], 0.25);
    }
    box(ocher, x, 4.71, -138, 5.4, 0.22, 0.24);
    const swing = new T.Group();
    swing.position.set(x, 4.62, -138);
    scene.add(swing);
    for (let k of [-1, 1])
      box(iron, k * 0.86, -1.88, 0, 0.047, 3.76, 0.051, 0, 0, 0, swing);
    box(steel, 0, -3.81, 0, 1.92, 0.18, 0.64, 0, 0, 0, swing);
    f.wings.push(swing);
  }
  for (let i = 0; i < 8; i++) {
    const z = -132 - i * 1.79;
    box(i % 2 ? ocher : 0x476957, 228, 0.039, z, 2.58, 0.066, 1.67);
    box(plaster, 228, 0.084, z, 1.96, 0.03, 0.093, 0, pi * 0.25);
  }
  billboard("STATUE   /   HOLD STILL", 228, -128);
  f.doll = resident(228, 0, -147, red, true);
  box(iron, 228, 1.58, -148, 2.1, 3.16, 0.35);
  f.eyeLamp = glow(228, 2.95, -147.3, 0x9bfd4e, 4.5, 0.74);
  for (let s of [-1, 1]) lamp(228 + s * 4.3, -147, 0xec583d, 3);
  actionLight(4, 228, 1.17, -130);
  // Twin cremation retorts with ash trays, insulated chambers and exhaust stacks.
  room(5, 0x54342c, 1, true);
  for (let s of [-1, 1]) {
    let x = 133 + s * 7.2;
    wall(iron, x, 1.84, -94, 6, 3.68, 11);
    box(steel, x, 1.6, -88.42, 4.12, 2.42, 0.28);
    box("#792312", x, 1.63, -88.25, 3.43, 1.97, 0.09);
    for (let j = -4; j <= 4; j++) {
      box(iron, x + j * 0.37, 1.69, -88.19, 0.089, 1.99, 0.14);
      shape(
        "tip",
        j % 2 ? "#f0561c" : "#d49721",
        x + j * 0.37,
        1.15,
        -88.21,
        0.33,
        between(0.86, 1.85),
        0.22,
      );
    }
    box(iron, x, 0.46, -86.93, 3.95, 0.15, 2.52);
    shape("pole", 0x493732, x, 8.7, -96, 3.43, 17.52, 3.43);
    for (let j = 0; j < 4; j++)
      shape("pole", steel, x, 8.62 + j * 2.68, -96, 3.44, 0.28, 3.44);
    lamps.push({ x, h: 2.16, z: -87.71, color: 0xfa6623 });
    f.lights.push(glow(x, 1.57, -87.79, 0xff5818, 5.74, 0.72));
  }
  box(steel, 133, 1, -91, 1.31, 2, 0.95);
  signboard("TEMP  /  °C", 133, 1.64, -90.49, 1.32);
  actionLight(5, 133, 2.31, -91);
  // The submerged village. Stilt houses and three separate rescue bells.
  f.flood = surfaceEast(170, 0.53, -48, 36, 30, 0x1e5768);
  for (let i = 0; i < 3; i++) {
    const x = 159 + 11 * i,
      z = i === 1 ? -37 : -54;
    wall(wood, x, 1.85, z, 8, 3.84, 6.81);
    for (let s of [-1, 1]) {
      box(red, x + s * 2.34, 4.77, z, 5.45, 0.22, 8.52, 0, 0, -s * 0.46);
      for (let j = -1; j <= 1; j++)
        box(iron, x + s * 3.94, 1.94, z + j * 3.42, 0.22, 4.18, 0.23);
      for (let j = 0; j < 7; j++)
        box(0x674633, x, 0.81 + j * 0.45, z + s * 3.46, 8.05, 0.26, 0.13);
      box(iron, x, 2, z + s * 3.56, 2.33, 2.62, 0.13);
      box("#806037", x, 2.3, z + s * 3.66, 1.91, 1.4, 0.08);
    }
    let zBell = i === 1 ? z - 5 : z + 5;
    box(wood, x, 1.33, zBell, 0.17, 2.66, 0.17);
    signboard(["DOCK", "SCHOOL", "MARKET"][i], x, 2.51, zBell + 0.14, 3.8);
    signboard(
      ["DOCK", "SCHOOL", "MARKET"][i],
      x,
      2.51,
      zBell - 0.14,
      3.8,
      pi,
    );
    shape("pole", ocher, x, 1.73, zBell, 0.69, 0.66, 0.69);
    f.camp.push({
      x,
      z: zBell,
      light: glow(x, 1.74, zBell, 0xffad46, 2.5, 0.7),
    });
  }
  for (let j = 0; j < 28; j++)
    box(j % 2 ? wood : bark, 170, 0.5, -63 + j * 0.78, 3.91, 0.08, 0.7, 0.032);
  for (let j = 0; j < 7; j++) lamp(167.6, -62 + j * 3.11, 0xd19c54, 2.8);
  billboard("KALANG VILLAGE", 170, -64);
  actionLight(6, 170, 1.63, -57);
  // The watchtower has a real view over the unlit clearing to its west.
  for (let s of [-1, 1])
    for (let k of [-1, 1]) {
      const x = 193 + s * 4.44,
        z = -92 + k * 4.44;
      wall(wood, x, 6.76, z, 0.48, 13.5, 0.48);
      for (let j = 0; j < 3; j++) {
        limb(
          steel,
          [x, 4.21 * j, z],
          [x, 4.21 * (j + 1), -92 - k * 4.44],
          0.19,
        );
        if (j > 0)
          limb(
            wood,
            [x, 4.21 * j, z],
            [193 - s * 4.44, 4.21 * (j + 1), z],
            0.19,
          );
      }
    }
  box(ocher, 193, 12.49, -92, 10.82, 0.27, 10.82);
  for (let j = 0; j < 29; j++)
    box(steel, 193, 0.37 + j * 0.421, -92, 1.25, 0.095, 0.11);
  for (let s of [-1, 1])
    box(iron, 193 + 0.64 * s, 6.28, -92, 0.11, 12.55, 0.13);
  signboard("TOWER   /   17", 193, 3.54, -91.85);
  lamp(195, -92, 0xb7e1f4, 4);
  actionLight(7, 193, 1.63, -92);
  for (let j = 0; j < 3; j++) {
    const doll = resident(162, 0, -98 + j * 6, iron, j === 1);
    if (j === 1) glow(0, 1.97, 0.42, 0xff1305, 1.6, 1, doll);
    doll.scale.setScalar(1.55);
    doll.visible = false;
    f.figures.push(doll);
  }
  for (let j = 0; j < 14; j++)
    tree(
      between(154, 174),
      j % 2 ? between(-112, -109) : between(-77, -73),
      between(5, 14),
    );
  for (let j = 0; j < 7; j++)
    box(wood, 162, 0.061, -106 + j * 4.45, 17, 0.11, 3.96);
  // Staff dorm. Beds 16, 17 and 18 each retain one physical clue.
  room(8, wood, -1, true);
  for (let j = 0; j < 3; j++) {
    const z = -57 + j * 9.7;
    wall(iron, 123, 0.62, z, 7.74, 1.19, 4.12);
    box(plaster, 123, 1.31, z, 7.62, 0.32, 3.89);
    box(0x315745, 124, 1.49, z, 5.36, 0.17, 3.89);
    box(plaster, 120.07, 1.57, z, 1.56, 0.32, 3.15);
    for (let s of [-1, 1])
      wall(steel, 124.48, 1.66, z + s * 3.96, 12.52, 3.32, 0.17);
    signboard("ROOM  " + (j + 16), 130.83, 2.86, z, 3.6, pi / 2);
    signboard(["KEY", "WHISTLE", "NECKLACE"][j], 127, 1.79, z, 2.1, pi / 2);
    lampBar(124, 3.98, z, 3.8);
    lamps.push({
      x: 128.12,
      h: 3.37,
      z,
      color: [0x5eb5bc, 0xfb9a57, 0xd35650][j],
    });
    for (let k = 0; k < 5; k++)
      wall(steel, 142, 1.62, z + k - 2, 1.52, 3.14, 0.94);
  }
  box(wood, 135, 1.17, -47, 2.35, 2.34, 1.06);
  signboard("GUEST BOOK", 135, 1.82, -47.57, 2.32, pi);
  actionLight(8, 135, 2.74, -47);
  // The sealed room is behind a powered blast door. Only this access point opens.
  room(9, 0x222c35, -1);
  f.door = box(iron, 225, 1.72, -57, 5.12, 3.47, 0.52, 0, 0, 0, scene);
  f.seal = signboard("ACCESS   /   000", 225, 1.78, -57.3, 3.44, pi, "#55251e");
  for (let j = 0; j < 17; j++) {
    const a = (j * pi * 2) / 17,
      x = 225 + 9.66 * Math.sin(a),
      z = -43 + 9.66 * Math.cos(a);
    if (z < -51.5) continue;
    box(iron, x, 1.79, z, 0.71, 3.58, 0.71, 0, a);
    box(j % 3 ? "#624b4d" : "#d1482d", x, 2.04, z, 0.74, 0.18, 0.74, 0, a);
  }
  for (let s of [-1, 1]) lamp(225 + s * 3.82, -41, 0x992b2b, 3.85);
  shape("pole", steel, 225, 0.72, -43, 1.7, 1.44, 1.7);
  shape("pole", "#bf5034", 225, 1.46, -43, 1.21, 0.07, 1.21);
  actionLight(9, 225, 1.65, -43);
  seed = randomSeed;
}

// All durable puzzle state is kept with this shift. Timed scenes restart if interrupted.
function resetFrontier() {
  const f = frontierState;
  f.prism = null;
  run.frontier ??= { done: [], bells: 0, rooms: [], heat: 180 };
  f.scope = false;
  f.play = false;
  f.slide = null;
  f.last = null;
  f.enter = -1;
  f.drainAt = -30;
  f.perimeter = frontierGate();
  f.door.visible = f.seal.visible = !f.perimeter;
  f.pool.position.y = run.frontier.done.includes(0) ? 0.026 : 0.88;
  for (let i = 0; i < 10; i++)
    f.markers[i].visible = !run.frontier.done.includes(i);
  f.figures.forEach((v) => (v.visible = false));
  if (!f.reticle) {
    const r = (f.reticle = document.createElement("div"));
    r.style.cssText =
      "position:absolute;pointer-events:none;inset:0;background:radial-gradient(circle closest-side,transparent 67%,#0009 69%,#010405e6 75%);z-index:-1";
    $("hud").append(r);
  }
  f.reticle.hidden = true;
  if (f.scopeFov) {
    cam.fov = f.scopeFov;
    cam.updateProjectionMatrix();
    f.scopeFov = null;
  }
}
function frontierMap(c) {
  c.save();
  c.fillStyle = "#162525";
  c.fillRect(108, -165, 140, 150);
  c.fillStyle = "#344443";
  c.fillRect(104, -151, 10, 36);
  c.textAlign = "center";
  c.font = "bold 5px monospace";
  for (let s of frontierSpots) {
    const done = run.frontier.done.includes(s.id);
    c.fillStyle = done ? "#194435" : "#090f12";
    c.fillRect(s.x - s.w / 2, s.z - s.d / 2, s.w, s.d);
    c.fillStyle = done ? "#99e4ba" : "#dac9ab";
    c.fillText(
      s.id === 9 && !frontierGate() ? "???" : s.name,
      s.x,
      s.z - 1.5,
      s.w - 2,
    );
    c.fillStyle = done ? "#7fe583" : "#fab061";
    c.fillText(done ? "✓" : String(s.id + 1).padStart(2, "0"), s.x, s.z + 5);
  }
  c.restore();
}
function frontierGoal(id) {
  const f = frontierState,
    state = run.frontier,
    a = frontierSpots[id];
  switch (id) {
    case 0:
      return [{ x: 132, z: -151 }, "Drain pump"];
    case 2:
      if (!frontierInside(p.x, p.z) && Math.abs(p.x - 228) > 9)
        return [{ x: 228, z: p.z < -92 ? -113 : -71 }, "Ramp B2"];
      break;
    case 3:
      return [{ x: 201, z: -141 }, "Prism"];
    case 4:
      return f.play
        ? [{ x: 228, z: -147 }, "Statue"]
        : [{ x: 228, z: -130 }, "Start line"];
    case 6:
      return [
        f.camp[[1, 2, 0][state.bells] ?? 1],
        ["School", "Market", "Dock"][state.bells] || "Village",
      ];
    case 8:
      for (let j = 0; j < 3; j++)
        if (!state.rooms.includes(j))
          return [{ x: 127, z: -57 + j * 9.7 }, "Room " + (j + 16)];
      return [{ x: 135, z: -47 }, "Guest book"];
    case 9:
      if (!frontierGate()) return [{ x: 225, z: -57 }, "Gate Zero"];
  }
  return [a, a.name];
}
function frontierObjective() {
  const choices = frontierSpots.filter(
    (a) => a.id < 9 && !run.frontier.done.includes(a.id),
  );
  if (p.x < 105 && choices.length)
    return [{ x: 109, z: -132 }, "East gate"];
  const local = frontierSection(p.x, p.z);
  const a = local && choices.includes(local) ? local : closest(choices);
  if (a) return frontierGoal(a.id);
  if (!frontierGate()) {
    if (!hasPass || !run.archive?.defeated) return chronicleObjective();
  }
  if (!run.frontier.done.includes(9)) return frontierGoal(9);
  return [exit, "South gate"];
}
function frontierWin(id) {
  const state = run.frontier,
    s = frontierSpots[id];
  if (state.done.includes(id)) return;
  state.done.push(id);
  frontierState.markers[id].visible = false;
  if (mode === "book") resume();
  grace = Math.max(grace, 7);
  cool = 0;
  stamina = 100;
  if (id === 1) run.bag.hp = 100;
  if (id === 0) frontierState.drainAt = time;
  if (id === 4) frontierState.play = false;
  if (id === 7) closeScope();
  run.bag.cell = 100;
  animateHand();
  sfx("lock", 0.38, 1.19);
  const messages = [
    "The pool drains. At the bottom lie 17 pairs of sandals.",
    "The pulse steadies. Under the bandage, a hospital bracelet bears your name.",
    "The first subject remembers another keeper’s life.",
    "The colors return. The wings form the number 17.",
    "The statue closes its eyes. Your ticket falls from its pocket.",
    "The fire goes out. Only the necklace marked 17 remains in the furnace.",
    "Everyone made it across. There’s one extra passenger.",
    "The seventeenth figure turns to face you. It’s wearing your uniform.",
    "The occupant of room 17 vanishes as you arrive.",
    "Identity 017 accepted. Search the room before leaving the sector.",
  ];
  notify(messages[id] + " · East " + state.done.length + "/10", 5.7);
  saveShift(true);
}
function eastSheet(id, title, paragraph, buttons) {
  sheet(
    frontierSpots[id].name.toUpperCase() + "   /   " + (id + 1),
    title,
    "<p>" + paragraph + "</p>",
    [...buttons, ["BACK", resume]],
  );
}
function floodControl(seq = []) {
  const queue = ["Drain", "Filter", "Prime"];
  eastSheet(
    0,
    "Black pool",
    "Prime the pump with water before filtering. Drain the pool once the filter is clean.<br><b>" +
      (seq.map((n) => queue[n]).join(" → ") || "Three levers · one sequence") +
      "</b>",
    queue.map((text, i) => [
      text,
      () => {
        if (i !== [2, 1, 0][seq.length]) {
          sfx("click", 0.42, 0.66);
          return floodControl([]);
        }
        if (seq.length === 2) return frontierWin(0);
        floodControl([...seq, i]);
        sfx("click");
      },
    ]),
  );
}
function operation(stage = 0, failed = false) {
  // A fresh sweep on each treatment keeps a slow device from skipping a beat.
  const names = ["STOP THE BLEEDING", "STITCH THE WOUND", "GIVE OXYGEN"];
  let level = 0;
  eastSheet(
    1,
    "Last heartbeat",
    (failed ? "Missed. Try again on the next beat.<br>" : "") +
      "Press when the needle is in the green band. Step " +
      (stage + 1) +
      " / 3.<br><div id='pulseEast' style='height:42px;position:relative;background:linear-gradient(90deg,#431e1a 32%,#307954 32% 68%,#431e1a 68%);margin:15px 0'><span style='top:0;position:absolute;width:4px;background:#fff;height:100%'></span></div>",
    [
      [
        names[stage],
        () => {
          if (level < 0.32 || level > 0.68) return operation(stage, true);
          if (stage === 2) return frontierWin(1);
          operation(stage + 1);
          sfx("click");
        },
      ],
    ],
  );
  const needle = $("pulseEast").firstChild,
    start = performance.now();
  function sweep(now) {
    if (!needle.isConnected || mode !== "book") return;
    const t = (now - start) / (reduce ? 4700 : 3100 - stage * 220);
    level = 1 - Math.abs((t % 2) - 1);
    needle.style.left = level * 99 + "%";
    requestAnimationFrame(sweep);
  }
  requestAnimationFrame(sweep);
}
function incident(seq = [], bad = false) {
  const entries = [
    "02:15 · Door opened",
    "01:58 · Sedation",
    "02:03 · Fire",
    "01:49 · Entry",
  ];
  eastSheet(
    2,
    "Back to the beginning",
    "Restore the log from the <b>last</b> event to the first.<br>" +
      (bad
        ? "Wrong order. Start again."
        : seq.map((i) => entries[i]).join("<br>")),
    entries
      .map((name, i) => [
        name,
        () => {
          if (i !== [0, 2, 1, 3][seq.length]) return incident([], true);
          if (seq.length === 3) return frontierWin(2);
          incident([...seq, i]);
          sfx("click");
        },
      ])
      .filter((_, i) => !seq.includes(i)),
  );
}
function prism(seq = [], bad = false) {
  const glyphs = ["◆", "●", "▲"],
    ink = ["#e96871", "#a2ce7a", "#81beef"];
  const test = (frontierState.prism ??= shuffled([0, 1, 2]));
  const swatches = test
    .map(
      (v, i) =>
        "<b style='font-size:30px;color:" +
        ink[(v + seq.length) % 3] +
        "'>" +
        glyphs[v] +
        "</b>",
    )
    .join("　");
  eastSheet(
    3,
    "Borrowed colors",
    swatches +
      "<br>Follow the wing shapes from right to left. The colors lie.<br>" +
      (bad
        ? "The shadow lost its way."
        : "Recorded " + seq.map((j) => glyphs[j]).join(" ")),
    glyphs.map((name, i) => [
      name,
      () => {
        if (i !== test[2 - seq.length]) return prism([], true);
        if (seq.length === 2) return frontierWin(3);
        prism([...seq, i]);
        sfx("click");
      },
    ]),
  );
}
function furnace(warning = "") {
  let state = run.frontier;
  const knob = (v) => {
    const next = state.heat + v;
    if (next > 540 || next < 120) {
      state.heat = 180;
      return furnace("Emergency valve triggered. Furnace reset.");
    }
    state.heat = next;
    if (next === 480) return frontierWin(5);
    furnace();
    sfx("click");
  };
  eastSheet(
    5,
    "Calibration",
    "Set the furnace to its safe temperature of <b>480°C</b>. Stay within 120–540°C.<br><br><b style='font-size:27px'>" +
      state.heat +
      "°C</b><br>" +
      warning,
    [
      ["FUEL +140", () => knob(140)],
      ["AIR −60", () => knob(-60)],
      [
        "RESET",
        () => {
          state.heat = 180;
          furnace();
        },
      ],
    ],
  );
}
function identify(id, failed = false) {
  const room = id === 8;
  eastSheet(
    id,
    room ? "Empty room" : "Who went home?",
    (room
      ? "Two residents were found holding a key and a necklace. Only the whistle’s owner is missing. Which room was theirs?<br>16 · Key / 17 · Whistle / 18 · Necklace"
      : "Seventeen pairs of sandals. Seventeen passengers. A room that sings through a whistle. Enter the subject number.") +
      (failed ? "<br>Identity rejected." : ""),
    [16, 17, 18].map((n) => [
      (room ? "ROOM " : "SUBJECT 0") + n,
      () => (n === 17 ? frontierWin(id) : identify(id, true)),
    ]),
  );
}
function eastBell(i) {
  const q = run.frontier;
  if (i !== [1, 2, 0][q.bells]) {
    q.bells = 0;
    sfx("click", 0.34, 0.56);
    notify(
      "Wrong order. Evacuate the schoolchildren, then the merchants, then the dockworkers.",
      5,
    );
    return;
  }
  animateHand();
  sfx("click", 0.57, 1 + q.bells * 0.15);
  q.bells++;
  if (q.bells === 3) return frontierWin(6);
  notify(
    q.bells === 1
      ? "The children are aboard. Pick up the merchants at the Market."
      : "Pick up the workers at the Dock.",
    4.7,
  );
  saveShift(true);
}
function openScope() {
  const f = frontierState;
  f.scopeOrigin = { x: p.x, z: p.z };
  f.scope = true;
  f.scopeFov = cam.fov;
  cam.fov = 39;
  cam.updateProjectionMatrix();
  yaw = pi / 2;
  pitch = -0.41;
  grace = 20;
  dogTimer = ambush = 0;
  notify(
    "Center the red-eyed figure in the scope and press USE. Move to climb down.",
    6,
  );
  sfx("click");
}
function closeScope() {
  const f = frontierState;
  f.scope = false;
  f.reticle.hidden = true;
  if (f.scopeFov) {
    cam.fov = f.scopeFov;
    cam.updateProjectionMatrix();
    f.scopeFov = null;
  }
  pitch = 0;
  f.figures.forEach((o) => (o.visible = false));
}
function scopeTarget() {
  const target = frontierState.figures[1].position;
  const q = new T.Vector3(target.x, target.y + 2.42, target.z).project(cam);
  return q.z < 1 && q.z > 0 && Math.abs(q.x) < 0.19 && Math.abs(q.y) < 0.23;
}
function eastAction(name, fn) {
  return { name, fn };
}
function eastPrompt() {
  const f = frontierState,
    state = run.frontier;

  if (f.slide) return eastAction("EXIT SLIDE", () => finishSlide());
  if (
    Math.hypot(p.x - 129, p.z + 153) < 2.35 &&
    Math.hypot(p.x - 132, p.z + 151) > 2.3
  )
    return eastAction("RIDE SLIDE", () => {
      f.slide = { start: time };
      grace = Math.max(grace, 7);
      sfx("click");
      animateHand();
    });
  if (f.scope)
    return eastAction(
      scopeTarget() ? "LOCK ON" : "AIM AT RED EYES",
      () => {
        if (scopeTarget()) frontierWin(7);
        else
          notify(
            "Center the figure in the scope. Move to climb down.",
            2,
          );
      },
    );
  if (Math.hypot(p.x - 225, p.z + 57) < 3.7 && !f.perimeter)
    return eastAction("CHECK SEAL", () =>
      notify(
        "Complete 9 eastern tasks, get the keycard and silence the Operator to enter.",
        5,
      ),
    );
  let a = frontierSection(p.x, p.z);
  if (!a || state.done.includes(a.id)) return null;
  const nearPoint = (x, z, r = 3.3) => Math.hypot(p.x - x, p.z - z) < r;
  switch (a.id) {
    case 0:
      if (nearPoint(132, -151))
        return eastAction("DRAIN PUMP", () => floodControl());
      break;
    case 1:
      if (nearPoint(166, -140))
        return eastAction("SAVE THE ANIMAL", () => operation());
      break;
    case 2:
      if (nearPoint(228, -92))
        return eastAction("RESTORE LOG", () => incident());
      break;
    case 3:
      if (nearPoint(201, -141)) return eastAction("READ THE WINGS", () => prism());
      break;
    case 4:
      if (!f.play && nearPoint(228, -130))
        return eastAction("START GAME", () => {
          f.play = true;
          f.start = time;
          f.last = { x: p.x, z: p.z };
          grace = 20;
          dogTimer = ambush = 0;
          notify("Move on green. Freeze on red. Touch the doll at the end of the lane.", 3);
        });
      if (f.play && nearPoint(228, -147))
        return eastAction("TOUCH DOLL", () => frontierWin(4));
      break;
    case 5:
      if (nearPoint(133, -91)) return eastAction("SET TEMPERATURE", () => furnace());
      break;
    case 6:
      for (let [i, b] of f.camp.entries())
        if (distance(p, b) < 3.35)
          return eastAction("RING BELL", () => eastBell(i));
      break;
    case 7:
      if (nearPoint(193, -92)) return eastAction("CLIMB TO SCOPE", openScope);
      break;
    case 8:
      for (let j = 0; j < 3; j++)
        if (!state.rooms.includes(j) && nearPoint(127, -57 + j * 9.7, 3.9))
          return eastAction("CHECK ROOM " + (16 + j), () => {
            state.rooms.push(j);
            animateHand();
            sfx("click");
            notify(
              "Room " +
                (16 + j) +
                " · " +
                ["Key", "Whistle", "Necklace"][j] +
                ". " +
                (state.rooms.length === 3
                  ? "Open the guest book in the middle."
                  : "Check the other two rooms."),
              4,
            );
            saveShift(true);
          });
      if (nearPoint(135, -47))
        return eastAction("GUEST BOOK", () =>
          state.rooms.length < 3
            ? notify("Check all three beds on the west side of the dormitory.")
            : identify(8),
        );
      break;
    case 9:
      if (f.perimeter && nearPoint(225, -43))
        return eastAction("IDENTIFY", () => identify(9));
  }
  return null;
}
function frontierAct() {
  if (p.x < 107 || !run.frontier || hidden || death || inRide()) return false;
  const prompt = eastPrompt();
  if (!prompt) return false;
  prompt.fn();
  return true;
}

function finishSlide() {
  frontierState.slide = null;
  yaw = pi;
  pitch = 0.06;
  p.x = 129;
  p.z = -135.5;
  sfx("glass", 0.12, 0.46);
}
function frontierTick(dt) {
  const state = run.frontier,
    f = frontierState,
    permit = frontierGate();
  if (permit !== f.perimeter) {
    f.perimeter = permit;
    f.door.visible = f.seal.visible = !permit;
  }
  if (f.scope) {
    if (distance(p, f.scopeOrigin) > 0.23 || death || hidden) closeScope();
    else grace = Math.max(grace, 2);
  }

  if (f.slide) {
    const v = Math.min(1, (time - f.slide.start) / 3.45);
    const here = f.slidePath.getPoint(v * (0.45 + 0.55 * v));
    f.slide.here = here;
    f.slide.tangent = f.slidePath.getTangent(v * (0.45 + 0.55 * v));
    p.x = here.x;
    p.z = here.z;
    if (v === 1 || death) finishSlide();
  }
  if (p.x < 107 || inRide()) {
    f.play = false;
    f.enter = -1;
    return;
  }
  const a = frontierSection(p.x, p.z),
    finished = a && state.done.includes(a.id);
  if (a) {
    $("zone").textContent = a.name.toUpperCase() + (finished ? " ✓" : "");
    if (!f.scope && !f.play && a.id !== f.enter && !finished)
      notify(
        a.task +
          " · " +
          [
            "The pump is north of the pool.",
            "Check the operating table.",
            "Check the underground terminal.",
            "Memorize the sequence under the dome lights.",
            "Start at the south line.",
            "Use the panel in front of the furnace.",
            "School → Market → Dock.",
            "Climb the tower to aim.",
            "Check the three rooms to the west.",
            "Check the identity terminal.",
          ][a.id],
        3.4,
      );
  }
  f.enter = a?.id ?? -1;
  if (f.play) {
    const phase = (time - f.start) % 4.3,
      red = phase > 2.2;
    f.doll.rotation.y = red ? 0 : pi;
    f.eyeLamp.material.color.setHex(
      red ? 0xff2015 : phase > 1.7 ? 0xffad22 : 0x96ff46,
    );
    grace = Math.max(2, grace);
    if (a?.id !== 4 || death || Math.abs(p.x - 228) > 4.6) {
      f.play = false;
      notify("Stay in the lane. Return to the start line.");
    } else if (phase > 2.4 && distance(p, f.last) > 0.003) {
      f.play = false;
      fright(6, 0.55);
      notify("It saw you. Return to the start line.", 4);
    }
    f.last.x = p.x;
    f.last.z = p.z;
    if (f.play)
      $("hint").textContent =
        (red ? "RED · FREEZE" : phase > 1.7 ? "STOP" : "GREEN · GO") +
        " · " +
        Math.ceil(Math.hypot(p.x - 228, p.z + 147)) +
        " m";
  }
  const prompt = eastPrompt();
  if (prompt)
    $("hint").textContent = (mobile ? "USE · " : "[ E ] ") + prompt.name;
  else if (a && !finished && !f.play) {
    const [target, label] = frontierGoal(a.id);
    $("hint").textContent =
      bearing(target) +
      " " +
      label +
      " · " +
      Math.ceil(distance(p, target)) +
      " m";
  }
}
function frontierRender(t, menu) {
  const f = frontierState;
  if (!f.butterfly) return;
  f.butterfly.visible = false;
  if (menu || !run?.frontier || p.x < 68) {
    if (f.scope) closeScope();
    return;
  }
  cam.position.y += frontierY(p.x, p.z);
  f.pool.position.y = run.frontier.done.includes(0)
    ? Math.max(0.026, 0.88 - (time - f.drainAt) * 0.27)
    : 0.88 + 0.034 * Math.sin(t * 2);
  f.flood.position.y = 0.56 + 0.028 * Math.sin(t * 1.7);
  f.patient.scale.y =
    1 + (run.frontier.done.includes(1) ? 0.1 : 0.032) * Math.sin(t * 3);
  for (let i = 0; i < f.lights.length; i++)
    f.lights[i].material.opacity = 0.66 + 0.18 * Math.sin(t * 14 + i);
  for (let i = 0; i < f.wings.length; i++)
    f.wings[i].rotation.x = 0.34 * Math.sin(t * 1.9 + i);
  for (let [i, b] of f.camp.entries())
    b.light.material.color.setHex(
      [2, 0, 1][i] < run.frontier.bells ? 0x71ffdd : 0xffad46,
    );
  if (!f.play) {
    f.doll.rotation.y = 0.4 * Math.sin(t);
    f.eyeLamp.material.color.setHex(0x9bfd4e);
  }
  const d = Math.hypot(p.x - 201, p.z + 141);
  if (d < 32) {
    f.butterfly.visible = true;
    if (d < 10 && !run.frontier.done.includes(3))
      torch.color.setHSL(0.5 + 0.4 * Math.sin(t * 0.7), 0.87, 0.6);
    const m = f.wingMatrix;
    for (let i = 0; i < f.butterfly.count; i++) {
      const n = i >> 1,
        sgn = i % 2 ? 1 : -1,
        a = n * 2.4 + t * (0.27 + 0.04 * (n % 4)),
        r = 2 + (n % 7) + Math.sin(t + n);
      m.position.set(
        201 + Math.sin(a) * r + sgn * 0.102,
        2.7 + (n % 5) + Math.cos(t * 2 + n),
        -141 + r * Math.cos(a),
      );
      m.rotation.set(0.4, 0, sgn * 1.19 * Math.sin(t * 15 + n));
      m.scale.set(0.246, 0.023, 0.24);
      m.updateMatrix();
      f.butterfly.setMatrixAt(i, m.matrix);
    }
    f.butterfly.instanceMatrix.needsUpdate = true;
  }
  if (f.slide?.here) {
    cam.position.copy(f.slide.here);
    cam.lookAt(f.slide.here.clone().add(f.slide.tangent));
    torch.intensity = 8;
  }
  if (f.scope) {
    cam.position.set(188.3, 14.3, -92);
    f.reticle.hidden = false;
    scene.fog.density = 0.021;
    for (let i = 0; i < f.figures.length; i++) {
      const o = f.figures[i];
      o.visible = true;
      o.rotation.y = pi / 2;
      o.position.set(
        162 + 1.3 * Math.sin(t + i),
        0.12,
        -92 + (i - 1) * 8 + Math.sin(t * 1.2 + i) * 4.4,
      );
    }
  }
}
function frontierActors(menu) {
  if (menu || p.x < 166) return;
  const list = (frontierState.actors ??= [
    ...hunters.map((h) => h.body),
    dog.body,
    lurker,
  ]);
  for (let obj of list)
    if (obj.visible)
      obj.position.y += frontierY(obj.position.x, obj.position.z);
}
