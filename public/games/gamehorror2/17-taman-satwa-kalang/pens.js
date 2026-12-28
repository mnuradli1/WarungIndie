"use strict";
const pens = new Map();
const specimens = {
  0: [
    "Emberstripe",
    "Pounces on your last position. Step sideways.",
    0xff642a,
  ],
  1: [
    "Split Beak",
    "Circles before diving. Avoid the red spot.",
    0xe0b5ff,
  ],
  2: ["Triple Tusk", "Charges straight ahead. Dodge the tusks.", 0xe6b440],
  3: [
    "Mudjaw",
    "Lurks in the water. Keep moving when it dives.",
    0x74dba3,
  ],
  5: [
    "Long Arms",
    "Leaps when you stop. Keep moving.",
    0xff7233,
  ],
  6: ["Mirror Deer", "Chases you when you stare. Look away.", 0x98edf2],
  7: ["Cracked Python", "Coils and strikes at close range. Keep your distance.", 0x80ffad],
  8: [
    "Broken Neck",
    "Sees in straight lines. Stay out of its row and column.",
    0xfbc775,
  ],
  10: ["Hollow Panda", "Senses the vibrations of running feet. Walk slowly.", 0x90db68],
  12: ["Swollen Frog", "Leaps ahead of you. Reverse direction.", 0x8df16e],
  13: [
    "Glass Moth",
    "Circles the terminal. Wait for an opening.",
    0x87dfff,
  ],
  14: ["Ash Wolf", "Cuts off your escape. Change direction suddenly.", 0xfc7331],
  15: ["Spiny Ray", "Sweeps the pool from side to side. Slip past its tail.", 0x53cdfe],
  17: [
    "Web Mother",
    "Creeps closer when unseen. Stare to stop it.",
    0xd192ff,
  ],
  18: [
    "Empty Tapir",
    "Charges when you back away. Avoid stepping backward.",
    0xff9191,
  ],
};
function buildPen(id, x, z) {
  let [title, tip, color] = specimens[id],
    wet = [3, 12, 15].includes(id);
  let b = blocks[id];
  b.pen = true;
  const pen = { id, x, z, title, tip, color, wet, done: false };
  pens.set(id, pen);
  dressPen(pen);
  const timber = 0x574235,
    steel = 0x293133;
  // Both openings line up from one block to the next, away from roadside relays.
  for (let s of [-1, 1]) {
    let Z = z + s * 16;
    box(timber, x + s * 10.86, 0.46, z, 0.19, 0.16, 32);
    for (let i = -16; i <= 16; i += 4)
      box(timber, x + s * 10.86, 0.39, z + i, 0.26, 0.74, 0.26);
    fence(x - 16, Z, 9, false, 3.25);
    fence(x - 3, Z, 19, false, 3.25);
    fence(x + s * 16, z - 16, 32, true, 3.25);
    for (let u of [-7, -3]) {
      box(steel, x + u, 2, Z, 0.35, 4, 0.46);
      // Recessed guide rails, bolted kick plates and striped cast-iron uprights.
      for (const edge of [-1,1]){
        const X=x+u+edge*.154;
        box(0x171f21,X,1.92,Z+s*.246,.042,3.76,.038);
        box(0x755e46,X-edge*.021,1.71,Z+s*.267,.014,2.62,.019);
        for(let j=0;j<5;j++)rock(0x7d6f5a,X,.52+j*.57,Z+s*.276,.049,.049,.04);
      }
      box(0x303231,x+u,.204,Z,.47,.409,.6);
      box(0x181c1b,x+u,.423,Z,.51,.046,.64);
      box(0x5b4a3e,x+u,2.67,Z,.49,.096,.56);
      for(let j=0;j<5;j++)box(0x141b1b,x+u,2.28+j*.062,Z+s*.253,.24,.033,.074);
      for (let j = 0; j < 5; j++)
        box(j % 2 ? 0xb58532 : iron, x + u, 1 + j * 0.26, Z, 0.365, 0.25, 0.47);
    }
    box(iron, x - 5, 3.64, Z, 4.7, 1, 0.55);
    for(let j=0;j<13;j++)box(iron,x-6.3+j*.216,3.081,Z,.014,.102,.19);
    for(let j=0;j<3;j++)box(j===2?0x685643:0x212927,x-5,4.13+j*.076,Z,4.89+j*.08,.07,.74+.12*j);
    for(const u of [-6.64,-3.36])box(iron,x+u,2.94,Z,.065,.74,.105,0,0,u<-5?-.84:.84);
    sign(
      names[id],
      x - 5,
      3.65,
      Z + s * 0.29,
      4.55,
      0.9,
      s > 0 ? 0 : pi,
      "#163331",
    );
    sign("EXIT", x - 5, 3.65, Z - s * 0.29, 3.8, 0.73, s > 0 ? pi : 0);
    lamp(x - 7, Z - s * 0.39, color, 3.05);
    lamp(x + 9, z + s * 8, color, 4);
    box("#ffda96", x - 5, 3.11, Z, 2.7, 0.068, 0.15);
    sign(
      title.toUpperCase(),
      x + 3,
      2.45,
      Z + s * 0.16,
      5,
      0.82,
      s > 0 ? 0 : pi,
      "#4e2018",
    );
    for (let j = 0; j < 7; j++) {
      let X = x + s * between(11.9, 14.5),
        U = z + between(-14, 14);
      tree(X, U, between(7, 15));
      rock(
        0x3c433e,
        X,
        0.51,
        U,
        between(2, 4),
        between(1.5, 3.6),
        between(2, 4),
        rand(),
        rand(),
      );
    }
    // Distant structures distinguish the skyline even in dense fog.
    if ([1, 13, 17].includes(id)) {
      for (let j = -16; j <= 16; j += 4)
        limb(iron, [x + j, 3.25, Z], [x + j, 11, z], 0.114);
      for (let j = 1; j <= 5; j++)
        limb(
          iron,
          [x - 16, 11 - j * 1.29, z + s * j * 2.666],
          [x + 16, 11 - j * 1.29, z + s * j * 2.666],
          0.051,
        );
    }
    if (id === 10)
      for (let j = 0; j < 64; j++) {
        let X = x + s * between(10.6, 15),
          U = z + between(-15, 15);
        limb(
          0x46572f,
          [X, 0, U],
          [X + between(-1, 1), between(5, 11), U],
          0.17,
        );
      }
    for (let i = 0; i < 100; i++) {
      let a = between(-15, 15),
        d = between(12, 15.9);
      shape(
        "tip",
        grass,
        x + s * d,
        0.44,
        z + a,
        0.16,
        between(0.59, 1.53),
        0.16,
        rand() - 0.5,
        0,
        rand() - 0.5,
      );
    }
    for (let j = 0; j < 7; j++)
      for (let u of [-1, 1])
        box(
          0xb99853,
          x - 5 + u * 0.34,
          0.147,
          z + s * (4.8 + j * 1.54),
          0.82,
          0.013,
          0.129,
          0,
          -s * u * 0.51,
        );
  }
  if (wet) {
    box(0x1d4c52, x, 0.067, z, 31.9, 0.09, 31.9);
    for (let j = 0; j < 62; j++)
      box(timber, x - 5, 0.115, z - 15.25 + j * 0.5, 3.82, 0.05, 0.467);
    for (let j = 0; j < 13; j++)
      box(timber, x - 2.9 + j * 0.48, 0.115, z, 0.453, 0.05, 4);
  } else {
    for (let j = 0; j < 46; j++)
      rock(
        0x343923,
        x + between(-9, 9),
        0.103,
        z + between(-15, 15),
        rand() * 1.8,
        0.044,
        rand() * 1.8,
      );
  }
  box(steel, x, 0.78, z, 1.55, 1.51, 0.91);
  box(iron, x, 1.52, z, 1.76, 0.18, 1.06);
  for (let s of [-1, 1]) {
    sign(
      "CONTAINMENT  /  " + String(id + 1).padStart(2, "0"),
      x,
      1.21,
      z + s * 0.465,
      1.42,
      0.34,
      s === 1 ? 0 : pi,
    );
    for (let j = 0; j < 4; j++)
      box(iron, x, 0.51 + j * 0.097, z + s * 0.47, 1.12, 0.048, 0.07);
  }
  pen.bulb = box("#ffaf39", x, 1.71, z, 1.25, 0.17, 0.44, 0, 0, 0, scene);
  pen.beacon = glow(x, 1.98, z, 0xff9c24, 5, 0.89);
}
function penAt(x, z) {
  const id = blocks.findIndex(
    (b) => b.pen && Math.abs(x - b.x) < 16 && Math.abs(z - b.z) < 16,
  );
  return pens.get(id);
}
function penBlocked(b, x, z, r) {
  let X = x - b.x,
    Z = z - b.z;
  if (Math.abs(X) >= 16 + r || Math.abs(Z) >= 16 + r) return false;
  if (Math.abs(Z) > 16 - r) return Math.abs(X + 5) > 2 - r;
  if (Math.abs(X) > 16 - r) return true;
  return Math.abs(X) > 10.39 || (Math.abs(X) < 1.08 && Math.abs(Z) < 0.78);
}

// Overhead habitat structures leave sight lines to the terminal open.
function dressPen(b) {
  const { id, x, z, wet } = b,
    wood = 0x554335;
  for (let s of [-1, 1]) {
    if (wet) {
      for (let j = 0; j < 25; j++) {
        let X = x + s * between(4, 10),
          Z = z + between(-13, 13);
        // The planks run at x - 5, with a spur from there to the cabinet.
        if (s < 0 && X > x - 7.5) X = x - 7.5 - (X - x + 7.5) * .66;
        rock(0x426044, X, 0.13, Z, 0.91, 0.06, 1.08);
        if (j % 5 === 0) rock(0xead8be, X, 0.22, Z, 0.3, 0.23, 0.3);
      }
    } else if ([1, 5, 10, 13, 17].includes(id)) {
      for (let j = 0; j < 5; j++) {
        let Z = z + between(-13, 13);
        limb(wood, [x - 11, 6.33, Z], [x + 11, 5.18, Z + 1], 0.14);
        for (let k = 0; k < 9; k++) {
          let r = between(-9, 9),
            h = 5.77 - r * 0.052;
          limb(
            id === 17 ? 0xa39d88 : 0x3b5036,
            [x + r, h, Z + 0.5 + r * 0.046],
            [x + r + 0.29, between(2.63, h - 0.1), Z + 0.61 + r * 0.046],
            0.028,
          );
        }
      }
    } else {
      // Leave an opening facing the public viewing glass for the day herd.
      const X = x + 11.2 * s, Z = z + (id === 6 && s === 1 ? 8 : 0);
      for (let k of [-1, 1]) box(wood, X, 1.91, Z + k * 3, 0.23, 3.82, 0.23);
      for (let i = 0; i < 14; i++)
        box(wood, X, 3.86, Z - 3.25 + i * 0.5, 4, 0.23, 0.471, 0, 0, s * 0.18);
      for (let i = 0; i < 4; i++)
        box(wood, X, 1.1 + i * 0.27, Z, 0.22, 0.17, 6.1);
    }
    if (id === 17) {
      for (let k = 0; k < 18; k++) {
        let point = (a, r) => [
          x + s * 10.7,
          4.1 + r * Math.cos((a * pi) / 9),
          z + r * Math.sin((a * pi) / 9),
        ];
        limb(0x918b83, point(k, 0), point(k, 4.1), 0.034);
        for (let j = 1; j <= 5; j++)
          limb(0x918b83, point(k, j * 0.76), point(k + 1, j * 0.76), 0.024);
      }
    }
    // V-shaped runway markings bend towards the isolation terminal.
    for (let j = 1; j < 4; j++)
      for (let u of [-1, 1])
        box(
          0xd7b566,
          x - 5 + j,
          0.161,
          z + s * (5 - j),
          0.34,
          0.018,
          0.086,
          0,
          s * (pi * 0.25 + u * 0.57),
          0,
        );
  }
}
