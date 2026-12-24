"use strict";
const northSites = [
  { id: "radio", name: "Radio", x: -78, z: -134, color: 0xfa6a26 },
  { id: "depot", name: "Depo", x: 0, z: -142, color: 0xffd476 },
  { id: "pump", name: "Pompa", x: 78, z: -134, color: 0x4dd5ef },
  { id: "phone", name: "Telepon", x: -100, z: -159, color: 0x993636 },
];
const northWalls = [];
function annex() {
  const rust = 0x624535,
    tin = 0x506568;
  function solid(col, x, y, z, w, h, d) {
    box(col, x, y, z, w, h, d);
    northWalls.push({ x, z, w: w / 2, d: d / 2 });
  }
  for (let s of [-1, 1]) {
    fence(s * 108, -168, s > 0 ? 17 : 60, true, 4);
    if (s > 0) {
      fence(108, -115, 7, true, 4);
      sign("SEKTOR TIMUR  →", 102, 2.5, -151, 6, 1);
      continue;
    }
    for (let j = 0; j < 25; j++)
      tree(s * between(110, 119), between(-168, -108), between(8, 18));
  }
  // Low service duct east of the pump house.
  for (const z of [-146, -144]) box(0x434b4a, 102, 0.47, z, 10, 0.94, 0.12);
  box(0x303a3c, 102, 0.98, -145, 10, 0.14, 2.14);
  for (let x = 97; x <= 107; x += 1)
    box(0x725744, x, 1.08, -145, 0.083, 0.09, 2.22);
  sign("Z × 2 / SERVIS", 97, 1.38, -145, 2.4, 0.6, -pi / 2);
  for (let x of [-61, -20, 20, 61])
    sign("SAFARI   /   LAB   ↑", x, 2.9, -167, 5, 0.8);
  for (let j = 0; j < 71; j++)
    tree(between(-110, 110), between(-293, -280), between(11, 24));
  for (let x of [-90, -50, -10, 30, 70]) {
    for (let s of [-1, 1]) lamp(x + 9 * s, -116, 0xfda754, 4);
    sign("← RADIO   /   DEPO   /   POMPA →", x, 2.27, -112, 6, 0.8);
    for (let s of [-1, 1]) box(iron, x + s * 2.63, 1, -112, 0.1, 2.4, 0.11);
    for (let j = 0; j < 6; j++) {
      let X = x + between(-6, 6);
      tree(X, -165, between(7, 15));
      rock(0x3a483f, X, 0.52, -164, 2.7, 2.5, 2.4);
    }
  }
  // Chain of utility poles with sagging overhead cables.
  for (let i = -5; i <= 5; i++) {
    const x = 18 * i;
    box(bark, x, 3.6, -121, 0.23, 7.2, 0.23);
    box(tin, x, 6.75, -121, 0.22, 0.18, 2);
    for (let side of [-1, 1]) {
      let z = -121 + side * 0.82;
      box(iron, x, 6.99, z, 0.15, 0.42, 0.13);
      if (i < 5)
        for (let j = 0; j < 6; j++) {
          let y = (k) => 7.1 - 1.1 * Math.sin((k * pi) / 6);
          limb(iron, [x + j * 3, y(j), z], [x + j * 3 + 3, y(j + 1), z], 0.046);
        }
    }
    for (let j = -1; j < 2; j++)
      box(0x9f9163, x + j * 6, 0.012, -125, 2.8, 0.023, 0.12);
  }
  for (let site of northSites) {
    let { x, z } = site;
    if (site.id === "phone") {
      box(0x8f2619, x, 2.6, z, 1.8, 0.24, 1.3);
      continue;
    }
    for (let s of [-1, 1]) {
      box(0x947643, x + s * 2, 0.012, z + 2, 0.12, 0.025, 6);
      for (let j = 0; j < 4; j++)
        box(
          0xaca17f,
          x + s * 0.54,
          0.019,
          z + 4 + j * 3,
          1.32,
          0.027,
          0.21,
          0,
          s * 0.56,
        );
    }
  }
  // Disused service track and sleeping carriages.
  for (let s of [-1, 1]) {
    box(iron, 0, 0.073, -153 + s * 0.87, 215, 0.13, 0.13);
    box(tin, 0, 4.7, -143 + s * 3, 42, 0.23, 0.32);
    for (let i = -2; i <= 2; i++)
      box(iron, i * 10, 2.41, -143 + s * 3, 0.25, 4.8, 0.25);
  }
  for (let j = -106; j < 107; j++) box(rust, j, 0.032, -153, 0.26, 0.066, 2.6);
  for (let x of [-45, -26, 26, 45]) {
    solid(tin, x, 2.17, -153, 17, 3.1, 3.21);
    box(rust, x, 3.85, -153, 17.4, 0.38, 3.6);
    for (let i = -4; i <= 4; i++) {
      for (let s of [-1, 1]) {
        box(iron, x + i * 1.75, 2.56, -153 + s * 1.64, 1.46, 1.36, 0.09);
        box(
          rand() < 0.2 ? "#cb702e" : 0x0c181b,
          x + i * 1.75,
          2.56,
          -153 + s * 1.71,
          1.26,
          1.18,
          0.074,
        );
      }
      if (Math.abs(i) > 2)
        rock(iron, x + i * 1.75, 0.54, -153, 1.21, 1.21, 2.8);
    }
  }
  box(iron, 0, 4.95, -143, 43, 0.25, 9);
  for (let i = -4; i <= 4; i++)
    box("#d39758", i * 4, 4.72, -143, 2.25, 0.07, 0.3);
  for (let site of northSites) {
    let { x, z, color, id } = site;
    solid(tin, x, 1, z, 1.33, 2, 0.83);
    box(iron, x, 1.45, z + 0.435, 1.19, 0.78, 0.11);
    for (let i = -2; i <= 2; i++)
      box(
        i % 2 ? "#ffb043" : "#89ddbe",
        x + i * 0.195,
        1.51,
        z + 0.52,
        0.09,
        0.19,
        0.035,
      );
    lamp(x + 1.41, z, color, 3.65);
    if (id === "phone") {
      sign("02 : 00", x, 2.1, z + 0.51, 1.5, 0.43);
      continue;
    }
    for (let s of [-1, 1])
      sign(
        site.name.toUpperCase() + "  /  017",
        x,
        2.76,
        z + s * 0.44,
        4.32,
        0.86,
        s === 1 ? 0 : pi,
        "#3a211c",
      );
    if (id === "radio") {
      for (let s of [-1, 1]) {
        box(iron, x + s * 2, 10, z - 5, 0.26, 20, 0.26);
        for (let i = 0; i < 6; i++)
          limb(
            iron,
            [x + s * 2, i * 3.2, z - 5],
            [x - s * 2, i * 3.2 + 3.2, z - 5],
            0.14,
          );
      }
      lamp(x, z - 5, 0xff2908, 21);
      solid(rust, x, 1.9, z - 8, 14, 3.8, 6);
      box(tin, x, 3.9, z - 8, 14.6, 0.22, 6.8);
      for (let i = -6; i <= 6; i++) {
        box(iron, x + i, 1.86, z - 4.97, 0.04, 3.74, 0.07);
        if (Math.abs(i) > 2)
          box(
            i < 0 ? "#996445" : 0x182632,
            x + i,
            2.3,
            z - 4.92,
            0.87,
            1.38,
            0.07,
          );
      }
      for (let i = 0; i < 24; i++)
        box(tin, x, 4 + i * 0.56, z - 4.79, 0.9, 0.05, 0.13);
      for (let s of [-1, 1])
        box(tin, x + s * 0.47, 10.5, z - 4.79, 0.057, 14, 0.11);
      for (let y of [7, 13, 18]) {
        box(rust, x, y, z - 5, 5.4, 0.25, 1.3);
        box("#d53a27", x + 0.98, y + 0.3, z - 4.42, 0.2, 0.34, 0.18);
      }
    } else if (id === "pump") {
      for (let i = -1; i <= 1; i++) {
        shape("pole", tin, x + 7 * i, 4.55, z - 9, 6.2, 9, 6.2);
        northWalls.push({ x: x + 7 * i, z: z - 9, w: 3, d: 3 });
        for (let y of [2, 6, 9])
          shape("pole", iron, x + 7 * i, y, z - 9, 6.4, 0.18, 6.4);
        limb(rust, [x + 7 * i, 6, z - 9], [x + 7 * i, 6, z - 3], 0.76);
        limb(rust, [x + 7 * i, 6, z - 3], [x + 7 * i, 0, z - 3], 0.76);
      }
    }
  }
  for (let x of [-98, -59, -19, 19, 59, 98])
    for (let z of [-112, -127, -158]) nodes.push({ x, z });
}
function northBlocked(x, z, r) {
  return (
    z < -110 &&
    northWalls.some(
      (w) => Math.abs(x - w.x) < w.w + r && Math.abs(z - w.z) < w.d + r,
    )
  );
}
