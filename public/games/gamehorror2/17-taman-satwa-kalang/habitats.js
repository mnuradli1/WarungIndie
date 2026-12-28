"use strict";
const directionPosts17=[];
function expandPark() {
  const sites = [
    [-80, -80, "TOWER"],
    [-40, -80, "BAMBOO"],
    [0, -80, "CLINIC"],
    [40, -80, "MARSH"],
    [80, -80, "DOME"],
    [-80, -40, "WOLVES"],
    [80, -40, "POOL"],
    [-80, 0, "WAREHOUSE"],
    [80, 0, "SPIDERS"],
    [-80, 40, "TAPIR"],
    [80, 40, "TOWER II"],
  ];
  for (let [x, z, label] of sites) {
    const id = names.length;
    names.push(label);
    blocks.push({ x, z, r: 16 });
    if (specimens[id]) {
      buildPen(id, x, z);
      continue;
    }
    if (id === 11) {
      clinic();
      continue;
    }
    let water = id === 12 || id === 15,
      building = id === 16;
    box(water ? 0x173544 : 0x1e2c20, x, 0.02, z, 32, 0.1, 32);
    for (let s of [-1, 1]) {
      fence(x - 16, z + s * 16, 32, false, water ? 1.35 : 3);
      fence(x + s * 16, z - 16, 32, true, water ? 1.35 : 3);
      sign(
        label,
        x + 4,
        water ? 1.2 : 2.24,
        z + s * 16.18,
        5,
        0.8,
        s === 1 ? 0 : pi,
      );
      lamp(
        x + s * 14,
        z + s * 16.5,
        water ? 0x5bbdea : building ? 0xff2520 : 0xff8b42,
      );
      for (let i = 0; i < 10; i++) {
        let u = between(-14, 14);
        rock(
          0x394035,
          x + u,
          0.25,
          z + s * 13,
          between(0.8, 3),
          between(0.6, 2.3),
          2,
          rand(),
          rand(),
        );
        if (!water && i < 4) tree(x + s * 13, z + u, between(7, 15));
      }
    }
    if (building) {
      box(0x635d50, x, 3, z, 23, 6, 19);
      box(iron, x, 6.14, z, 25, 0.4, 21);
      for (let s of [-1, 1]) {
        for (let i = -4; i <= 4; i++) {
          box(iron, x + i * 2.5, 2.9, z + s * 9.6, 1.82, 3, 0.17);
          for (let u of [-0.41, 0.41])
            for (let v of [-0.69, 0.69])
              box(
                rand() < 0.19 ? "#ec773c" : 0x11212a,
                x + i * 2.5 + u,
                2.9 + v,
                z + s * 9.72,
                0.74,
                1.31,
                0.08,
              );
        }
        sign(
          id === 11 ? "✚   VET CLINIC" : "NO ENTRY",
          x,
          5.25,
          z + s * 9.8,
          8,
          1,
          s === 1 ? 0 : pi,
          "#551c14",
        );
        for (let i = 0; i < 5; i++)
          box(
            0x69462d,
            x + i * 1.5 - 4,
            0.75,
            z + s * 11,
            1.4,
            1.5,
            1.4,
            0,
            rand() * 0.22,
          );
      }
      for (let i = 0; i < 3; i++)
        shape("pole", iron, x - 8 + i * 3, 7, z, 2, 3, 2);
    } else if (id === 9 || id === 19) {
      for (let s of [-1, 1])
        for (let v of [-1, 1]) {
          box(iron, x + s * 3, 6, z + v * 3, 0.52, 12, 0.52);
          for (let j = 0; j < 3; j++)
            limb(
              iron,
              [x + s * 3, 4 * j, z + v * 3],
              [x - s * 3, j * 4 + 4, z + v * 3],
              0.24,
            );
        }
      box(iron, x, 12, z, 9, 0.5, 9);
      box(0x523e2d, x, 13.6, z, 7, 3, 7);
      box(iron, x, 15.3, z, 8, 0.5, 8);
      for (let s of [-1, 1]) box("#ad6630", x, 14, z + s * 3.51, 6, 1, 0.04);
      lamp(x, z, 0xff1805, 17);
    }
  }
  // Direction boards at the main junctions. Both faces use world directions.
  for (let x of [-60, 20, 60])
    for (let z of [-60, -20, 20, 60]) {
      let X = x - 3.44,
        Z = z - 3.48;
      directionPosts17.push({x:X,z:Z});
      box(iron, X, 1.35, Z, 0.11, 2.7, 0.11);
      for (let s of [-1, 1]) {
        let front = s === 1,
          flip = x > 0 === front;
        let dest = z === -60 ? "CLINIC" : z === 60 ? "GATE" : "QUARANTINE";
        sign(
          (flip ? "◀  " : "") + dest + (!flip ? "  ▶" : ""),
          X,
          2.36,
          Z + s * 0.08,
          3.36,
          0.57,
          front ? 0 : pi,
          "#1c3835",
        );
        sign(
          x > 0 ? "EAST  /  E" : "WEST  /  W",
          X,
          1.82,
          Z + s * 0.08,
          2.45,
          0.45,
          front ? 0 : pi,
          "#44271a",
        );
      }
    }
  for (let b of blocks) {
    if (b.x === 0 && b.z === 0) continue;
    for (let s of [-1, 1]) {
      sign(
        "⚠  KEEP BACK",
        b.x + s * 16.11,
        1.34,
        b.z + 7,
        2.1,
        0.49,
        (s * pi) / 2,
        "#7a4820",
      );
      for (let k = 0; k < 10; k++) {
        let x = b.x + between(-15, 15),
          z = b.z + s * 16.05;
        let end = between(0.8, 2.5);
        if (
          Math.abs(x - b.x + 5) < 2.3 ||
          Math.abs(x - b.x) < 5 ||
          [12, 15].includes(blocks.indexOf(b))
        )
          continue;
        limb(0x283421, [x, 3, z], [x + 0.28, end, z], 0.029);
        for (let j = 0; j < 6; j++) {
          let t = j / 6;
          rock(
            0x334725,
            x + 0.28 * t + 0.07 * (-1) ** j,
            3 + (end - 3) * t,
            z,
            0.21,
            0.39,
            0.072,
            0,
            0,
            (-1) ** j * 0.7,
          );
        }
      }
    }
  }
  // Sagging service cables, drains, curb slabs and boundary strips.
  for (let x of roads)
    for (let z of lanes) {
      if (x < 100) {
        let last = [x + 3.25, 4.35, z - 3.25];
        for (let i = 1; i <= 12; i++) {
          let next = [
            x + 3.25 + (i * 40) / 12,
            4.35 - 0.98 * Math.sin((i * pi) / 12),
            z - 3.25,
          ];
          limb(iron, last, next, 0.034);
          last = next;
        }
      }
      for (let s of [-1, 1]) {
        for (let i = 0; i < 8; i++) {
          if (x < 100)
            box(0x5c594e, x + 6 + i * 4, 0.052, z + s * 3.84, 3.96, 0.15, 0.32);
          if (z < 60)
            box(0x5c594e, x + s * 3.84, 0.052, z + 6 + i * 4, 0.32, 0.15, 3.96);
        }
        for (let i = 0; i < 9; i++)
          box(iron, x + s * 2.9, 0.012, z + i * 0.087, 0.48, 0.02, 0.055);
      }
    }
}

// Walk-through veterinary theatre, with tiled walls and a wheeled gurney.
function clinic() {
  const tile = 0x61716c,
    metal = 0x676c68,
    oxide = 0x422521;
  box(0x303934, 0, 0.03, -80, 32, 0.09, 32);
  box(iron, 0, 4.28, -80, 32, 0.47, 32);
  for (let s of [-1, 1]) {
    box(0x534f4b, 0, 2, -80 + s * 9.5, 32, 4, 13);
    sign(
      "✚   VET CLINIC",
      0,
      3.05,
      -80 + s * 16.06,
      7.4,
      1.08,
      s > 0 ? 0 : pi,
      "#581d18",
    );
    sign(
      "ER   /   24 HOURS",
      s * 16.04,
      3.62,
      -80,
      5.39,
      0.78,
      (s * pi) / 2,
      "#59221d",
    );
    for (let j = -6; j <= 6; j++) {
      if (Math.abs(j) > 1) {
        box(iron, j * 2.38, 1.94, -80 + s * 16.04, 1.82, 2, 0.09);
        for (let m of [-1, 1])
          box(
            j % 4 === 0 ? "#a63c21" : 0x172327,
            j * 2.38 + m * 0.393,
            1.94,
            -80 + s * 16.1,
            0.714,
            1.85,
            0.082,
          );
      }
    }
    for (let i = -15; i <= 15; i++)
      for (let k = 0; k < 4; k++) {
        box(
          k < 2 ? tile : 0x937f66,
          i,
          k + 0.51,
          -80 + s * 2.98,
          0.991,
          0.993,
          0.069,
        );
      }
    for (let j = -3; j <= 3; j++) {
      let x = j * 4;
      box(iron, x, 2, -80 + s * 2.87, 0.21, 4, 0.19);
      box(oxide, x, 3.21, -80, 0.23, 0.14, 6);
      if (j % 2) {
        box(iron, x + 1.5, 1.88, -80 + s * 2.85, 2.41, 1.53, 0.12);
        for (let k = 0; k < 4; k++)
          box(
            0x1d302f,
            x + 0.642 + k * 0.57,
            1.88,
            -80 + s * 2.76,
            0.52,
            1.42,
            0.054,
          );
      }
    }
    for (let k = 0; k < 3; k++)
      box(
        k ? metal : oxide,
        0,
        3.61,
        -80 + s * (1.9 + k * 0.25),
        32,
        0.13,
        0.16,
      );
    for (let i of [-14, -7, 7, 14])
      lamp(i, -80 + s * 2.57, s === 1 ? 0x55ffdd : 0xff3825, 3.05);
    for (let j of [-9, 9]) {
      box(tile, j, 1.06, -80 + s * 2.25, 1.61, 2.1, 0.88);
      for (let k = 0; k < 6; k++) {
        box(0x657b71, j, 0.26 + k * 0.313, -80 + s * 1.78, 1.49, 0.29, 0.1);
        box(iron, j, 0.27 + k * 0.313, -80 + s * 1.69, 0.35, 0.045, 0.08);
      }
    }
  }
  for (let i = -3; i <= 3; i++) {
    box(iron, i * 4, 3.89, -80, 2.11, 0.17, 0.72);
    for (let j of [-1, 1])
      box(
        i % 3 ? "#a9f3de" : "#ff5836",
        i * 4,
        3.8,
        -80 + j * 0.14,
        1.97,
        0.063,
        0.09,
      );
    glow(i * 4, 3.7, -80, i % 3 ? 0x53ead4 : 0xf73814, 3, 0.38);
  }
  box(metal, 0, 0.93, -78.32, 2.62, 0.13, 0.91);
  box(0x71473a, 0, 1.054, -78.32, 2.54, 0.154, 0.86);
  for (let s of [-1, 1])
    for (let k of [-1, 1]) {
      box(metal, s * 1.14, 0.53, -78.32 + k * 0.35, 0.06, 0.88, 0.06);
      rock(iron, s * 1.14, 0.17, -78.32 + k * 0.35, 0.22, 0.22, 0.1);
    }
  box(iron, 0, 1.26, -78.31, 0.81, 0.25, 0.52);
  box("#4dffe7", 0, 1.403, -78.31, 0.43, 0.031, 0.16);
  sign("ARCHIVE   017", 0, 1.25, -78.59, 0.74, 0.18, pi);
  sign("SURGICAL NOTES", 0, 2.23, -77.42, 3.5, 0.57, pi, "#17332f");
  for (let i = 0; i < 36; i++)
    box(
      i % 3 ? 0xa49d87 : oxide,
      between(-7, 6),
      0.084,
      between(-81.73, -78.15),
      0.23,
      0.003,
      0.31,
      0,
      rand() * pi,
    );
  for (let x of [-16, 16])
    for (let s of [-1, 1]) lamp(x, -80 + s * 3.5, 0x41cdb9);
}
