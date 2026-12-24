"use strict";
function groupIn(parent, x = 0, y = 0, z = 0) {
  let g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
// Sumatran tiger, with an articulated shoulder, tail and independently tracking head.
const tigress = groupIn(scene, -39.72, 0, -29),
  tigerFace = groupIn(tigress, 0, 1.25, 1.01),
  tail = groupIn(tigress, 0, 1, -1);
predator(tigerFace, true);
const coat = surface(0xde7b32, 0x191918);
mass(tigress, coat, 0, 1, 0, 0.51, 0.531, 1.293);
mass(tigress, coat, 0, 1.149, 0.64, 0.516, 0.548, 0.59);
for (let s of [-1, 1]) {
  for (let u of [-1, 1]) {
    sinew(
      tigress,
      coat,
      [
        [s * 0.25, 1, u * 0.76],
        [s * 0.318, 0.632, u * 0.686],
        [s * 0.346, 0.229, u * 0.77],
      ],
      [0.245, 0.155, 0.095],
    );
    mass(
      tigress,
      chalk,
      s * 0.34,
      0.178,
      u * 0.766 + 0.06,
      0.135,
      0.123,
      0.206,
    );
  }
  for (let i = 0; i < 13; i++) {
    let z = between(-0.07, 0.07) + i * 0.158 - 1,
      w = Math.sqrt(1 - (z * z) / 1.76);
    sinew(
      tigress,
      mane,
      [
        [0, 1 + 0.535 * w, z],
        [s * 0.411 * w, 1 + 0.33 * w, z + 0.05],
        [s * 0.505 * w, 1, z],
        [s * 0.42 * w, 1 - 0.302 * w, z - 0.12],
      ],
      [0.025, 0.054, 0.036, 0.001],
    );
  }
}
sinew(
  tail,
  coat,
  [
    [0, 0, 0],
    [0.16, -0.45, -0.45],
    [0.61, -0.75, -0.94],
    [1, -0.618, -0.97],
  ],
  [0.091, 0.07, 0.049, 0.041],
);
compact(tigress);
const snakeSkin = surface(0x657045, 0x5d563f, 0.008);
const serpents = [];
for (let s of [-1, 1]) {
  let coil = groupIn(scene, -9.1, 0, 40 + s * 13.45),
    neck = groupIn(coil, 0.236, 0.43, 0);
  coil.rotation.y = s === 1 ? 0 : pi;
  const pts = [],
    rs = [];
  for (let i = 0; i < 55; i++) {
    let a = i * 0.364;
    pts.push([
      Math.cos(a) * (1.34 - 0.014 * i),
      0.19 + i * 0.009,
      Math.sin(a) * 0.74,
    ]);
    rs.push(i < 5 ? 0.06 + i * 0.033 : 0.227);
  }
  sinew(coil, snakeSkin, pts, rs, 140, 12);
  sinew(
    neck,
    snakeSkin,
    [
      [0, 0, 0],
      [-0.39, 0.38, 0.288],
      [-0.16, 0.963, 0.192],
      [0.04, 1.297, 0.382],
    ],
    [0.219, 0.147, 0.13, 0.105],
    26,
  );
  mass(neck, snakeSkin, 0.04, 1.3, 0.548, 0.247, 0.149, 0.31);
  for (let k of [-1, 1]) {
    mass(neck, lampEye, 0.04 + k * 0.164, 1.352, 0.75, 0.032, 0.034, 0.034);
    mass(neck, pitchMat, 0.04 + k * 0.164, 1.352, 0.78, 0.009, 0.024, 0.01);
    sinew(
      neck,
      gums,
      [
        [0.04, 1.25, 0.801],
        [0.04, 1.236, 0.99],
        [0.04 + k * 0.058, 1.249, 1.117],
      ],
      [0.012, 0.009, 0.001],
    );
  }
  serpents.push({ coil, neck });
}
// A silent attendant appears only in the clinic. Its mask tracks the visitor.
const medic = groupIn(scene),
  mask = groupIn(medic, 0, 1.976, 0);
const scrubs = surface(0x6b8175),
  leather = surface(0x47342d),
  brass = surface(0xb79156, 0xbdaa71);
profile(
  medic,
  scrubs,
  [
    [0.07, 0.471, 0.316],
    [0.32, 0.422, 0.242],
    [0.96, 0.338, 0.201],
    [1.31, 0.274, 0.18],
    [1.577, 0.398, 0.216],
    [1.694, 0.314, 0.16],
    [1.756, 0.122, 0.107],
  ],
  (v, a) => {
    v[2] += 0.026 * Math.sin(17 * a);
  },
);
mass(mask, leather, 0, 0, 0, 0.251, 0.305, 0.222);
mass(mask, mane, 0, 0.209, 0, 0.373, 0.053, 0.335);
mass(mask, mane, 0, 0.294, 0, 0.235, 0.134, 0.238);
sinew(
  mask,
  chalk,
  [
    [0, -0.062, 0.158],
    [0, -0.117, 0.359],
    [0, -0.186, 0.481],
    [0, -0.328, 0.581],
  ],
  [0.137, 0.098, 0.076, 0.002],
);
for (let s of [-1, 1]) {
  mass(mask, brass, s * 0.106, 0.025, 0.199, 0.102, 0.099, 0.061);
  mass(mask, vitreous, s * 0.106, 0.025, 0.222, 0.088, 0.087, 0.064);
  mass(mask, pin, s * 0.106, 0.025, 0.287, 0.013, 0.014, 0.006);
  sinew(
    medic,
    scrubs,
    [
      [s * 0.304, 1.579, 0],
      [s * 0.53, 1.19, 0.057],
      [s * 0.521, 0.867, 0.24],
    ],
    [0.149, 0.111, 0.087],
  );
  mass(medic, leather, s * 0.53, 0.783, 0.243, 0.082, 0.143, 0.09);
}
compact(medic);
compact(mask);
let arrival = 0,
  leap = 0;
const caseGlow = glow(0, 1.52, -78.31, 0x24ffe8, 1.66, 0.83);
const instrument = groupIn(cam);
const blackSteel = surface(0x20252b, 0x22272b, 0.001),
  rim = surface(0x898565, 0x454236);
function barrel(z, r, h, mat) {
  let cylinder = piece(instrument, mat, new T.CylinderGeometry(r, r, h, 40));
  cylinder.rotation.x = pi / 2;
  cylinder.position.z = z;
}
barrel(0.039, 0.041, 0.218, blackSteel);
barrel(-0.089, 0.067, 0.093, blackSteel);
for (let i = 0; i < 6; i++)
  barrel(-0.051 - i * 0.012, 0.069, 0.005, i === 5 ? rim : blackSteel);
for (let i = 0; i < 9; i++) barrel(i * 0.011, 0.044, 0.004, blackSteel);
mass(instrument, brass, 0, 0.046, 0.014, 0.015, 0.006, 0.022);
const indicator = new T.MeshBasicMaterial({ color: 0x85f8ff });
mass(instrument, indicator, 0, 0.051, 0.014, 0.008, 0.003, 0.011);
for (let i = 0; i < 4; i++)
  mass(
    instrument,
    leather,
    -0.02,
    -0.022,
    0.06 + i * 0.026,
    0.048,
    0.044,
    0.019,
    -0.4,
  );
mass(instrument, leather, 0.024, -0.04, 0.075, 0.056, 0.065, 0.083);
compact(instrument);
instrument.traverse((o) => (o.castShadow = false));
instrument.scale.setScalar(0.79);
instrument.rotation.set(-0.27, 0.45, 0.01);
const rimLight = new T.PointLight(0xfc4a24, 17, 6, 1.72);
rimLight.position.set(-1.55, 3.66, 64.55);
scene.add(rimLight);
const haze = glow(-0.56, 3.4, 65.8, 0xff421b, 9, 0.42);
function exhibits(t, menu) {
  rimLight.visible = haze.visible = menu;
  if (menu) {
    rimLight.intensity = 16 + 2 * Math.sin(t * 4);
    beast.head.rotation.y = 0.09 + Math.sin(t * 0.57) * 0.095;
  } else beast.head.rotation.y = 0;
  if (!menu && active && species === 0 && stun <= 0 && grace <= 0 && !hidden)
    beast.body.position.y = Math.abs(Math.sin(t * 9)) * 0.056;

  const dx = cam.position.x,
    dz = cam.position.z;
  instrument.visible =
    !inRide() && !menu && !hidden && mode === "play" && scare <= 0;
  instrument.scale.setScalar(cam.aspect < 0.82 ? 0.45 : 0.79);
  instrument.position.set(
    Math.min(0.256, cam.aspect * (cam.aspect < 0.82 ? 0.217 : 0.17)),
    (cam.aspect < 0.82 ? -0.26 : -0.212) +
      (reduce ? 0 : 0.006 * Math.sin(step)),
    -0.36,
  );
  indicator.color.setHex(cool > 0 ? 0xfd3311 : 0x85f8ff);
  caseGlow.visible = !evidence;
  let inside = !menu && Math.abs(dx) < 15.9 && Math.abs(dz + 80) < 2.95;
  if (inside && !events.has("doctor")) {
    events.add("doctor");
    arrival = time;
    medic.position.set(dx < 0 ? 3 : -3, 0, -80.43);
    ambience.sound("bisik", 0.68, medic.position, 0.78);
  }
  medic.visible = inside && events.has("doctor") && time - arrival < 4;
  if (medic.visible) {
    medic.lookAt(dx, 0, dz);
    mask.rotation.z = 0.32 * Math.sin(4 * t);
    if (
      Math.abs(dx - medic.position.x) < 3 ||
      evidence ||
      time - arrival > 3.84
    ) {
      arrival = -10;
      medic.visible = false;
      cue(5, 0.68);
      ambience.sound(
        "bisik",
        0.69,
        { x: dx + Math.cos(yaw), z: dz - Math.sin(yaw) },
        1.16,
      );
    }
  }
  tigress.visible =
    enclosure?.id !== 0 && Math.abs(dx + 40) < 36 && Math.abs(dz + 40) < 36;
  if (tigress.visible) {
    if (
      !menu &&
      dz > -24 &&
      dz < -16 &&
      Math.abs(dx + 40) < 8 &&
      !events.has("tiger")
    ) {
      leap = time;
      events.add("tiger");
      ambience.sound("singa", 0.73, tigress.position, 1);
    }
    const u = events.has("tiger") ? time - leap : 10,
      attack = u < 0.46 ? u / 0.46 : Math.max(0, 1 - (u - 0.46) * 0.32);
    tigress.position.z = -29 + attack * 2.94;
    tigress.position.y = 0.183 * Math.sin(attack * pi);
    tigerFace.rotation.y = Math.max(-1, Math.min(1, (dx + 40) * 0.148));
    tigerFace.rotation.x = Math.sin(t * 2) * 0.068 - attack * 0.176;
    tail.rotation.y = Math.sin(t * 1.94) * 0.72;
    if (u > 0.41 && u < 1 && !events.has("cageHit")) {
      events.add("cageHit");
      cue(5, 1.14);
    }
  }
  for (let { coil, neck } of serpents) {
    coil.visible =
      enclosure?.id !== 7 && distance(coil.position, cam.position) < 37;
    if (coil.visible) {
      neck.rotation.z = Math.sin(t * 1.74) * 0.124;
      neck.rotation.y = Math.sin(t * 1.22) * 0.303;
    }
  }
}
