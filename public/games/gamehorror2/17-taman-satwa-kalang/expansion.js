"use strict";
// The old night safari. The two-level west wing is separated from the roads by retaining walls.
const oldPark = {
  sections: [
    [-80, -206, 16, 36, "Aquarium"],
    [-80, -242, 16, 38, "Tunnel"],
    [-32, -206, 32, 20, "Food Court"],
    [4, -206, 18, 20, "Restrooms"],
    [35, -206, 24, 20, "Ranger House"],
    [80, -206, 34, 26, "Greenhouse"],
    [-31, -254, 32, 22, "Lab 017"],
    [69, -248, 76, 44, "Safari"],
  ],
  walls: [],
  stations: [-80, 0, 80],
  swimmers: [],
  keyAt: { x: 35, z: -211 },
  doorAt: { x: -31, z: -243 },
  trainX: 0,
  trainDir: -1,
  trainTarget: null,
  car: { x: 38, z: -232, angle: -Math.PI / 2 },
  riding: null,
};
function inRide() {
  return !!oldPark.riding;
}
function travelSpeed(speed) {
  if (oldPark.riding === "train") return 0;
  return oldPark.riding === "engine" ? 13.6 : speed;
}
function expansionY(x, z) {
  if (z >= -188 || z <= -265 || Math.abs(x + 80) > 8) return 0;
  return -0.48 * Math.min(12, -z - 188, z + 265);
}
function expansionInside(x, z) {
  if (z > -187) return false;
  return oldPark.sections.some(
    ([cx, cz, w, d], i) =>
      i !== 7 && Math.abs(cx - x) < w * 0.5 && Math.abs(z - cz) < d * 0.5,
  );
}
function expansionBlocked(x, z, r = 0.36) {
  if (z > -169) return false;
  const row = oldPark.grid[Math.floor(-z / 12)];
  if (row)
    for (let b of row)
      if (Math.abs(b.x - x) < b.w + r && Math.abs(b.z - z) < b.d + r)
        return true;
  return (
    Math.abs(z + 243) < 0.3 + r &&
    Math.abs(x + 31) < 2.5 + r &&
    !oldPark.doorOpen
  );
}
function reserveOld(x, z, w, d) {
  oldPark.walls.push({ x, z, w: w / 2, d: d / 2 });
}
// Re-tessellate the main ground into four flat strips and a sloping channel.
// Coordinates are in the plane's local XY frame before rotation about X.
function cutUnderpass() {
  const geo = ground.geometry,
    { width: w, height: h } = geo.parameters,
    oz = ground.position.z;
  const verts = [],
    uv = [],
    indices = [];
  function panel(x0, x1, z0, z1, y0 = 0, y1 = 0) {
    let k = verts.length / 3;
    for (let [x, z, y] of [
      [x0, z1, y1],
      [x1, z1, y1],
      [x1, z0, y0],
      [x0, z0, y0],
    ]) {
      verts.push(x, oz - z, y);
      uv.push(0.5 + x / w, 0.5 + (oz - z) / h);
    }
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  panel(-w / 2, -88, oz - h / 2, oz + h / 2);
  panel(-72, w / 2, oz - h / 2, oz + h / 2);
  panel(-88, -72, -188, oz + h / 2);
  panel(-88, -72, oz - h / 2, -265);
  panel(-88, -72, -200, -188, -5.76, 0);
  panel(-88, -72, -253, -200, -5.76, -5.76);
  panel(-88, -72, -265, -253, 0, -5.76);
  const mesh = new T.BufferGeometry();
  mesh.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  mesh.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  ground.geometry = mesh;
  geo.dispose();
}
function buildExpansion() {
  const oldSeed = seed;
  cutUnderpass();
  const steel = 0x43565a,
    stone = 0x696962,
    wine = 0x642828,
    mustard = 0x966331,
    chalky = 0xb2aba1,
    oak = 0x604734,
    teal = 0x254344;
  const solid = (color, x, y, z, w, h, d) => {
    box(color, x, y, z, w, h, d);
    reserveOld(x, z, w, d);
  };
  const strip = (x, y, z, color = "#e2cca1", w = 2.3) => {
    box(iron, x, y + 0.035, z, w + 0.28, 0.12, 0.36);
    box(color, x, y - 0.042, z, w, 0.054, 0.19);
  };
  function panel(x, y, z, label, w = 5, bg = "#372220", rot = 0) {
    return sign(label, x, y, z, w, 0.87, rot, bg);
  }
  function shell(x, z, w, d, c, title, passThrough = false) {
    let h = 4.2;
    for (let k of [-1, 1]) {
      solid(c, x + (k * w) / 2, h / 2, z, 0.33, h, d);
      for (let j of [-1, 1]) {
        if (j < 0 && !passThrough) continue;
        solid(
          c,
          x + k * (w / 4 + 1.25),
          h / 2,
          z + (j * d) / 2,
          w / 2 - 2.5,
          h,
          0.4,
        );
        for (let b = 0; b < 2; b++) {
          let xx = x + k * (w / 4 + 1.25 + b * 0.82 - 0.41);
          box(iron, xx, 2.15, z + j * (d / 2 + 0.215), 0.78, 1.85, 0.06);
          box(teal, xx, 2.17, z + j * (d / 2 + 0.246), 0.61, 1.61, 0.04);
          box(steel, xx, 2.09, z + j * (d / 2 + 0.28), 0.72, 0.078, 0.06);
        }
      }
    }
    if (!passThrough) solid(c, x, h / 2, z - d / 2, w, h, 0.4);
    box(c, x, 3.74, z + d / 2, 5, 0.96, 0.4);
    box(steel, x, h + 0.15, z, w + 1.6, 0.3, d + 1.8);
    box(0x74756e, x, 0.02, z, w, 0.05, d);
    panel(x, 3.77, z + d / 2 + 0.24, title);
    strip(x, 4.08, z + d / 2 + 0.52);
    lamp(x - 2.88, z + d / 2 + 0.62, 0xea9951, 3.62);
  }
  function screen(x, y, z, w, h, color) {
    const pane = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        transparent: true,
        color,
        opacity: 0.21,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    pane.position.set(x, y, z);
    scene.add(pane);
    return pane;
  }
  // Service tracks, overhead line and weathered station canopies.
  fence(-108, -276, 216, false, 4);
  for (let side of [-1, 1]) {
    fence(108 * side, -276, 108, true, 4);
    for (let j = 0; j < 27; j++)
      tree(side * between(111, 121), between(-276, -168), between(9, 20));
    for (let j = 0; j < 24; j++)
      tree(side * between(0, 108), between(-295, -277), between(11, 23));
    box(steel, 0, 0.081, -180 + side * 0.82, 207, 0.12, 0.1);
    for (let x of [-100, -60, -20, 20, 60, 100]) {
      let X = x + side * 6;
      for (let z of [-188, -222, -269]) lamp(X, z, 0xe99f53, 4);
    }
  }
  for (let x = -103; x <= 103; x++) box(oak, x, 0.024, -180, 0.24, 0.064, 2.52);
  for (let j = -5; j <= 5; j++) {
    const x = 20 * j;
    box(steel, x, 3.27, -184, 0.13, 6.54, 0.13);
    box(steel, x, 6.46, -182.4, 0.1, 0.14, 3.64);
    if (j < 5)
      for (let s = 0; s < 4; s++)
        limb(
          iron,
          [x + s * 5, 6.4 - Math.sin((s * pi) / 4) * 0.68, -181],
          [x + (s + 1) * 5, 6.4 - Math.sin(((s + 1) * pi) / 4) * 0.68, -181],
          0.064,
        );
  }
  for (let x of oldPark.stations) {
    for (let s of [-1, 1]) {
      box(teal, x + s * 4.8, 2.43, -175, 0.22, 4.86, 0.22);
      strip(x + s * 2, 4.65, -175, "#ffdb75", 3);
    }
    box(wine, x, 4.82, -175, 11, 0.23, 4.7);
    box(mustard, x, 0.036, -177.85, 12, 0.05, 0.21);
    for (let s of [-1, 1])
      panel(
        x,
        3.78,
        -175 + s * 0.15,
        x === 0
          ? "TRAIN  /  CENTRAL"
          : x < 0
            ? "TRAIN  /  WEST"
            : "TRAIN  /  EAST",
        5.8,
        "#25443c",
        s < 0 ? pi : 0,
      );
  }
  // Underground glass passage. Staggered lit ribs frame the pools behind the windows.
  for (let s of [-1, 1]) {
    solid(stone, -80 + s * 8, -1.4, -226.5, 0.48, 8.8, 77);
    for (let j of [-1, 1]) {
      let z = j === 1 ? -188 : -265;
      box(steel, -80 + s * 2.63, 1.85, z, 0.22, 3.7, 0.24);
      if (s === j)
        panel(
          -80,
          3.46,
          z + s * 0.15,
          j > 0 ? "↓ AQUARIUM   /   B1" : "↓ SERVICE   /   B1",
          5.48,
          "#063842",
          s < 0 ? pi : 0,
        );
    }
    for (let [z, f] of [
      [-194, 1],
      [-259, -1],
    ]) {
      for (let k = 0; k < 9; k++) {
        const zz = z + 1.4 * (k - 4),
          yy = expansionY(-80, zz);
        box(steel, -80 + s * 3, yy + 0.62, zz, 0.085, 1.25, 0.085);
        box(
          k % 3 ? "#327864" : "#ffbc62",
          -80 + s * 2.7,
          yy + 0.06,
          zz,
          0.34,
          0.08,
          0.22,
        );
      }
      limb(
        oak,
        [-80 + s * 3, expansionY(-80, z - 6) + 1.14, z - 6],
        [-80 + s * 3, expansionY(-80, z + 6) + 1.14, z + 6],
        0.16,
      );
    }
    solid(teal, -80 + s * 5.62, -3.53, -211, 4.5, 4.56, 0.35);
    for (let z of [-200, -221])
      solid(teal, -80 + s * 5.62, -3.53, z, 4.5, 4.56, 0.35);
    box(0x0c4555, -80 + s * 7.55, -3, -210.5, 0.3, 5.55, 21);
    box(steel, -80 + s * 3.19, -5.35, -210.5, 0.29, 0.85, 21);
    reserveOld(-80 + s * 5.53, -210.5, 5, 21);
    const pane = screen(-80 + s * 3.07, -3.15, -210.5, 21, 4.42, 0x67f8ff);
    pane.rotation.y = pi / 2;
    for (let j = 0; j < 12; j++) {
      let z = -200.1 - j * 1.89;
      box(iron, -80 + s * 3.14, -3.15, z, 0.23, 5.3, 0.13);
      rock(
        0x325a59,
        -80 + s * 5.1,
        -5.33,
        z,
        between(1, 3),
        between(0.8, 1.7),
        1.9,
      );
      for (let h = 0; h < 4; h++)
        limb(
          h % 2 ? 0x307673 : 0x333c4e,
          [-80 + s * 5, -5.53, z],
          [-80 + s * between(4, 6), between(-5, -3.4), z + between(-0.7, 0.7)],
          between(0.08, 0.27),
          null,
          "tip",
        );
    }
    // Fractures radiate from a single point. Branches stop at the window frame.
    for (let j = 0; j < 9; j++) {
      let a = (j * 2 * pi) / 9,
        px = -80 + s * 3.025,
        z = -206.6,
        y = -4.17;
      for (let k = 0; k < 4; k++) {
        let endY = y + 0.28 * Math.sin(a),
          endZ = z + 0.2 * Math.cos(a);
        limb("#8ebfca", [px, y, z], [px, endY, endZ], 0.015);
        if (k % 2)
          limb(
            "#6999a9",
            [px, y, z],
            [px, y + 0.17 * Math.sin(a + 1), z + 0.14 * Math.cos(a + 1)],
            0.012,
          );
        y = endY;
        z = endZ;
        a += between(-0.6, 0.6);
      }
    }
    for (let z of [-204, -209, -215, -219]) {
      lamps.push({ x: -80 + s * 4.4, h: -1.52, z, color: 0x22d1fb });
      glow(-80 + s * 5, -2, z, 0x208aba, 6, 0.51);
    }
    // The disused utility tunnel is narrower and punctuated by rusted fire valves.
    solid(steel, -80 + s * 2.97, -3.3, -237, 0.36, 5.2, 32);
    for (let j = 0; j < 3; j++)
      limb(
        [wine, mustard, teal][j],
        [-80 + s * 2.51, -4.82 + j * 0.39, -253],
        [-80 + s * 2.51, -4.82 + j * 0.39, -221],
        0.27,
      );
    for (let z = -222; z > -254; z -= 3) {
      box(iron, -80 + s * 2.68, -3.56, z, 0.29, 4.65, 0.31);
      for (let j = 0; j < 3; j++)
        limb(
          iron,
          [-80 + s * 2.51, -4.82 + j * 0.39, z - 0.12],
          [-80 + s * 2.51, -4.82 + j * 0.39, z + 0.12],
          0.39,
        );
    }
  }
  box(stone, -80, -0.74, -226.5, 16, 0.4, 53);
  box(iron, -80, -1.7, -237, 6, 0.25, 32);
  for (let z = -201; z >= -252; z -= 3) {
    box(iron, -80, -1.27, z, 7, 0.53, 0.18);
    if (z > -221) strip(-80, -1.64, z, "#49adc0", 4.3);
    else {
      strip(-80, -1.97, z, z % 2 ? "#843427" : "#e58d52", 1.55);
      if (z % 2 === 0) lamps.push({ x: -77.79, h: -2.76, z, color: 0xe44329 });
    }
  }
  panel(-80, -2.13, -220.9, "SERVICE   /   1200 V", 4.2);
  for (let i = 0; i < 5; i++) {
    let fish = new T.Group();
    scene.add(fish);
    const steelBlue = 0x12303c;
    rock(steelBlue, 0, 0, 0, 1.1, 0.98, 3.15, 0, 0, 0, fish);
    for (let side of [-1, 1]) {
      limb(
        steelBlue,
        [0, 0, 0.13],
        [side * 1.12, -0.18, -0.64],
        0.56,
        fish,
        "tip",
      );
      limb(teal, [0, 0, -1.27], [0, side * 0.8, -1.94], 0.62, fish, "tip");
      rock(
        "#ffb435",
        side * 0.322,
        0.08,
        1.04,
        0.11,
        0.15,
        0.12,
        0,
        0,
        0,
        fish,
      );
    }
    limb(steelBlue, [0, 0.29, 0], [0, 1.05, -0.34], 0.61, fish, "tip");
    fish.scale.setScalar(i === 0 ? 1 : 0.54);
    oldPark.swimmers.push(fish);
  }

  // Food court. Fallen chairs, parasols, serving shutters, glass-fronted freezer and a menu.
  shell(-32, -206, 32, 20, oak, "FOOD COURT", true);
  for (let s of [-1, 1]) {
    const x = -32 + s * 9;
    solid(teal, x, 0.62, -211, 8, 1.24, 1.92);
    for (let j = 0; j < 11; j++) {
      box(j % 2 ? mustard : oak, x, 2.53 + 0.11 * j, -211.9, 8, 0.102, 0.17);
      box(
        j % 2 ? wine : chalky,
        x - 3.9 + j * 0.78,
        3.73,
        -210.6,
        0.8,
        0.13,
        2.1,
        0.11,
      );
    }
    panel(
      x,
      3.28,
      -210.6,
      s > 0 ? "ICED COCONUT  /  4,000" : "SATAY  /  SOLD OUT",
      5.86,
    );
    for (let j = 0; j < 9; j++) {
      shape(
        "pole",
        j % 2 ? wine : chalky,
        x + between(-3, 3),
        1.39,
        -210.55,
        0.23,
        0.29,
        0.23,
      );
    }
    lamp(x, -213, 0xf67130);
    for (let z of [-201, -206]) {
      const tx = x + between(-2, 2);
      solid(oak, tx, 0.82, z, 3.31, 0.12, 1.45);
      for (let j of [-1, 1]) {
        box(iron, tx + j * 1.38, 0.43, z, 0.12, 0.86, 1.27);
        box(steel, tx, 0.53, z + j * 1.1, 3.13, 0.12, 0.38);
      }
      for (let j = 0; j < 3; j++)
        shape("pole", chalky, tx + j * 0.78 - 0.78, 0.91, z, 0.4, 0.075, 0.4);
    }
  }
  for (let x of [-42, -23]) {
    shape("tip", wine, x, 3.22, -190, 6.4, 1.5, 6.4);
    box(steel, x, 1.6, -190, 0.088, 3.32, 0.088);
    shape("pole", oak, x, 0.8, -190, 2.64, 0.15, 2.64);
    reserveOld(x, -190, 2.38, 2.38);
  }
  // Toilet cubicles with half-open doors. One stall has not been vacated.
  shell(4, -206, 18, 20, 0x52665d, "RESTROOMS");
  for (let s of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      let z = -199 - j * 3.3;
      solid(teal, 4 + s * 6.14, 1.42, z, 5.23, 2.74, 0.12);
      if (j === 4) continue;
      let x = 4 + s * 6.93;
      box(0x949488, x, 0.86, z - 1.68, 0.4, 1.44, 0.76);
      rock(chalky, x - s * 0.48, 0.48, z - 1.68, 1.24, 0.84, 0.91);
      rock(iron, x - s * 0.55, 0.85, z - 1.68, 0.73, 0.117, 0.58);
      let closed = s === 1 && j === 2;
      const door = box(
        closed ? wine : 0x546965,
        4 + s * 3.63,
        1.42,
        z - 1.67,
        0.12,
        2.31,
        closed ? 3.26 : 2.47,
        0,
        closed ? 0 : 0.79 * s,
        0,
        closed ? scene : null,
      );
      if (closed) {
        reserveOld(4 + s * 3.63, z - 1.67, 0.15, 3.26);
        oldPark.stall = { door, z: z - 1.67 };
        oldPark.stall.label = panel(
          7.48,
          1.82,
          z - 1.67,
          "OCCUPIED",
          1.73,
          "#6e1512",
          -pi * 0.5,
        );
        for (let k of [-1, 1])
          rock(iron, 8.02, 0.185, z - 1.67 + k * 0.24, 0.72, 0.31, 0.32);
      }
    }
    for (let j = 0; j < 24; j++)
      box(0x3b4545, 4 + s * 4.29, 0.052, -196.5 - j * 0.81, 8.72, 0.01, 0.022);
  }
  for (let z of [-199, -209, -214]) {
    strip(4, 4.04, z, "#dbe7c2");
    lamps.push({ x: 6.65, z, h: 3.5, color: 0x59d9c2 });
  }
  // Ranger cottage. The brass key loops slowly over the hook by the rear wall.
  shell(35, -206, 24, 20, oak, "RANGER HOUSE");
  for (let s of [-1, 1]) {
    box(0x4d312a, 35 + s * 6.25, 6, -206, 13.74, 0.38, 22.85, 0, 0, -0.27 * s);
    const x = 35 + s * 8;
    solid(0x38291d, x, 0.61, -208, 3.59, 0.43, 6.5);
    box(0x828369, x, 0.94, -208, 3.46, 0.38, 6.37);
    box(teal, x, 1.15, -207, 3.48, 0.164, 4.18);
    box(chalky, x, 1.26, -210.12, 2.21, 0.31, 1.13);
    for (let j of [-1, 1]) box(iron, x + j * 1.6, 0.55, -208, 0.12, 1.1, 6.3);
    for (let j = 0; j < 5; j++) {
      const cx = x + j * 0.88 - 1.75;
      solid(steel, cx, 1.43, -214.84, 0.857, 2.86, 1);
      box(0x293b39, cx, 1.44, -214.312, 0.812, 2.77, 0.085);
      for (let h = 0; h < 4; h++)
        box(iron, cx, 2.51 - h * 0.102, -214.254, 0.63, 0.049, 0.036);
    }
  }
  panel(35, 2.61, -212, "KEY   /   LAB 017", 4, "#20433d");
  solid(0x473a2e, 35, 1.41, -212.22, 4.43, 2.84, 0.35);
  strip(35, 3.56, -211.5, "#ffae56");
  lamps.push({ x: 36.61, h: 3.2, z: -211.75, color: 0xffc152 });
  let key = (oldPark.key = new T.Group());
  scene.add(key);
  key.position.set(35, 1.55, -211.38);
  for (let j = 0; j < 8; j++) {
    const f = (i) => [
      0.185 * Math.cos((i * pi) / 4),
      0.19 + 0.185 * Math.sin((i * pi) / 4),
      0,
    ];
    limb("#ffc942", f(j), f(j + 1), 0.059, key);
  }
  box("#ffc942", 0, -0.172, 0, 0.061, 0.44, 0.06, 0, 0, 0, key);
  for (let i = 0; i < 2; i++)
    box(
      "#ffc942",
      0.061,
      -0.25 - i * 0.104,
      0,
      0.18,
      0.047,
      0.045,
      0,
      0,
      0,
      key,
    );
  glow(0, 0, -0.07, 0xffd236, 1.7, 0.9, key);
  // Greenhouse. Glass pitched roof, creeping stems, striped blue-black leaves and luminous seed pods.
  for (let s of [-1, 1]) {
    const X = 80 + s * 17;
    solid(steel, X, 0.44, -206, 0.36, 0.88, 26);
    for (let j of [-1, 1]) {
      solid(teal, 80 + s * 9.69, 0.43, -206 + j * 13, 14.71, 0.86, 0.35);
      const pane = screen(
        80 + s * 9.69,
        3,
        -206 + j * 13,
        14.71,
        4.43,
        0x458b6c,
      );
      for (let k = -3; k <= 3; k++)
        box(
          steel,
          pane.position.x + k * 2.11,
          2.64,
          pane.position.z,
          0.1,
          5.28,
          0.12,
        );
      box(steel, 80, 5.24, -206 + j * 13, 34, 0.22, 0.27);
    }
    let pane = screen(X, 3, -206, 26, 4.5, 0x2f6869);
    pane.rotation.y = pi / 2;
    let roof = screen(80 + s * 8.5, 7.42, -206, 17.61, 26, 0x81a3a0);
    roof.rotation.set(-pi / 2, -s * 0.25, 0, "ZXY");
    for (let z = -219; z <= -193; z += 2.6) {
      box(steel, X, 2.55, z, 0.17, 5.32, 0.17);
      limb(steel, [X, 5.16, z], [80, 9.68, z], 0.22);
      if (z < -218) continue;
      let x = 80 + s * between(5.1, 13.8),
        h = between(2.8, 6.3),
        tip = x + between(-0.9, 0.9);
      shape("pole", 0x683f27, x, 0.41, z, 1.9, 0.86, 1.9);
      reserveOld(x, z, 1.72, 1.72);
      limb(0x373a23, [x, 0.46, z], [tip, h, z], 0.21);
      for (let k = 0; k < 7; k++) {
        const a = k * 2.19,
          r = between(1.23, 2.14);
        rock(
          k % 2 ? 0x1b432d : 0x34492d,
          tip + r * 0.59 * Math.sin(a),
          h - 0.53 - k * 0.27,
          z + r * 0.59 * Math.cos(a),
          0.82,
          0.16,
          r,
          0,
          a,
          0.43,
        );
      }
      rock(0x561a2c, tip, h, z, 1.04, 1.17, 1.04);
      for (let j = 0; j < 6; j++) {
        let a = (j * pi) / 3;
        limb(
          0x9f3938,
          [tip, h - 0.31, z],
          [tip + 0.8 * Math.sin(a), h + 0.53, z + 0.8 * Math.cos(a)],
          0.37,
          null,
          "tip",
        );
      }
      rock("#d48f34", tip, h + 0.51, z, 0.41, 0.44, 0.41);
    }
    for (let z of [-197, -206, -215]) lamp(80 + s * 3.17, z, 0x96fe6a, 4);
  }
  panel(80, 4.22, -192.94, "GREENHOUSE", 5.48, "#214032");
  // The cold room. A powered sliding door is the only entrance.
  shell(-31, -254, 32, 22, steel, "LAB 017");
  oldPark.door = box(
    0x58342d,
    -31,
    1.59,
    -243,
    5.1,
    3.28,
    0.38,
    0,
    0,
    0,
    scene,
  );
  oldPark.doorSign = panel(-31, 1.78, -242.78, "LOCKED", 3.42);
  for (let s of [-1, 1]) {
    const x = -31 + s * 10;
    solid(iron, x, 0.48, -254, 5, 0.96, 17);
    for (let j = -1; j < 2; j++) {
      let z = -254 + j * 5.4;
      shape("pole", 0x25444e, x, 2.22, z, 3.66, 2.85, 3.66);
      for (let y of [1.17, 3.68]) {
        shape("pole", steel, x, y, z, 4.18, 0.45, 4.18);
        shape("pole", "#7cf9f2", x, y + 0.18, z, 4.04, 0.06, 4.04);
      }
      rock(0x12131a, x - s * 1.31, 2.14, z, 0.85, 1.83, 0.91);
      rock(chalky, x - s * 1.63, 2.75, z, 0.66, 0.68, 0.56);
      for (let k of [-1, 1]) {
        rock("#df201c", x - s * 1.93, 2.82, z + k * 0.12, 0.035, 0.06, 0.06);
        limb(
          iron,
          [x - s * 1.52, 2, z],
          [x - s * 1.53, 3.89, z + k * 0.65],
          0.09,
        );
      }
      strip(-31, 4.1, z, "#a2e0d7");
      lamps.push({
        x: x - s * 2.76,
        h: 3.96,
        z,
        color: j ? 0x79b8ae : 0xdc290c,
      });
    }
  }
  panel(-31, 2.38, -264.73, "PROJECT   /   000", 5.2);
  // Open circular arena reserved for the final encounter.
  for (let j = 0; j < 40; j++) {
    let a = (j * pi) / 20;
    box(
      j % 2 ? mustard : chalky,
      6 + 17.12 * Math.sin(a),
      0.016,
      -251 + 17.12 * Math.cos(a),
      2.3,
      0.032,
      0.26,
      0,
      a,
    );
    if (j % 5 === 0)
      lamp(6 + 18 * Math.sin(a), -251 + 18 * Math.cos(a), 0xab3921, 6);
  }
  // Two-lane safari loop in tall savannah grass. Center islands leave crossing lanes for the jeep.
  for (let s of [-1, 1]) {
    fence(69 + s * 38, -270, 44, true, 2.21);
    for (let z of [-226, -270]) {
      fence(s < 0 ? 31 : 73, z, 14, false, 2.21);
      fence(s < 0 ? 53 : 95, z, 12, false, 2.21);
      reserveOld(s < 0 ? 38 : 80, z, 14, 0.2);
      reserveOld(s < 0 ? 59 : 101, z, 12, 0.2);
    }
    reserveOld(69 + s * 38, -248, 0.2, 44);
    for (let j = 0; j < 36; j++)
      box(0xad8958, 34 + 2 * j, 0.045, -248 + s * 15, 0.98, 0.034, 0.14);
  }
  for (let x of [49, 91]) {
    panel(
      x,
      4.48,
      -225.56,
      x === 49 ? "SAFARI   /   ← JEEP" : "SAFARI   /   EAST",
      6.5,
    );
    for (let s of [-1, 1]) box(oak, x + s * 3.62, 2.36, -226, 0.39, 4.72, 0.39);
  }
  for (let x of [50, 87]) {
    for (let z of [-253, -244]) {
      tree(x, z, 9.7);
      reserveOld(x, z, 1.7, 1.7);
      for (let i = 0; i < 34; i++) {
        const a = rand() * 2 * pi;
        shape(
          "tip",
          i % 2 ? 0x53502a : 0x5c6a39,
          x + between(1, 6) * Math.sin(a),
          0.66,
          z + between(1, 4) * Math.cos(a),
          0.26,
          between(0.78, 2),
          0.28,
          0.22,
          0,
          0.24,
        );
      }
    }
  }
  // Visibility graph and collision bins are built once. Nothing here allocates in the common southern path.
  for (let x of [-99, -80, -59, -32, -10, 4, 20, 35, 57, 80, 101])
    for (let z of [-185, -223, -268]) nodes.push({ x, z });
  nodes.push(
    { x: 35, z: -205 },
    { x: 4, z: -205 },
    { x: -32, z: -205 },
    { x: 80, z: -205 },
    { x: -31, z: -240 },
    { x: -80, z: -206 },
    { x: -80, z: -234 },
    { x: -80, z: -256 },
    { x: 49, z: -231 },
    { x: 91, z: -231 },
    { x: 69, z: -264 },
  );
  oldPark.grid = {};
  for (let wall of oldPark.walls) {
    for (
      let i = Math.floor((-wall.z - wall.d - 2) / 12);
      i <= Math.floor((-wall.z + wall.d + 2) / 12);
      i++
    )
      (oldPark.grid[i] ??= []).push(wall);
  }
  seed = oldSeed;
}

// The vehicles share geometry between the on-foot view and their cockpit view.
function oldVehicle(train) {
  const root = new T.Group(),
    paint = train ? 0x723021 : 0x6a7243,
    trim = 0xa77b42;
  scene.add(root);
  function panel(c, x, y, z, w, h, d, rx = 0, rz = 0) {
    return box(c, x, y, z, w, h, d, rx, 0, rz, root);
  }
  function wheel(x, z, r) {
    shape("pole", iron, x, r, z, r * 2, 0.34, r * 2, 0, 0, pi * 0.5, root);
    shape(
      "pole",
      trim,
      x + Math.sign(x) * 0.16,
      r,
      z,
      r,
      0.18,
      r,
      0,
      0,
      pi * 0.5,
      root,
    );
  }
  function body(z, front) {
    let w = train ? 1.24 : 1.02,
      L = train ? 5.6 : 3.8;
    panel(iron, 0, 0.53, z, w * 1.96, 0.39, L);
    panel(paint, 0, 0.81, z, w * 2, 0.36, L);
    panel(trim, 0, 1.03, z, w * 2.02, 0.075, L);
    panel(
      paint,
      0,
      train ? 2.75 : 2.29,
      z + (train ? 0 : 0.42),
      w * 2.15,
      0.13,
      train ? 5.84 : 2.98,
    );
    for (let s of [-1, 1]) {
      for (let k of [-1, 1]) {
        wheel(s * w, z + k * (L * 0.32), train ? 0.47 : 0.42);
        panel(
          iron,
          w * s,
          train ? 1.84 : 1.59,
          z + (train ? k * 2.6 : 0.42 + k * 1.27),
          0.085,
          train ? 1.83 : 1.4,
          0.085,
        );
      }
      panel(iron, w * s * 0.84, 1.31, z + 0.79, 0.14, 0.55, 0.14);
      panel(trim, w * s, 1.24, z, 0.08, 0.08, L);
      if (front) {
        panel("#ffcb89", s * 0.71, 0.86, z - L / 2 - 0.05, 0.36, 0.22, 0.09);
        panel(iron, s * 0.71, 0.86, z - L / 2, 0.42, 0.26, 0.09);
        glow(s * 0.71, 0.88, z - L / 2 - 0.14, 0xffb060, 1.6, 0.6, root);
      }
    }
    if (front) {
      panel(iron, 0, 0.47, z - L / 2 - 0.12, 2.4, 0.22, 0.22);
      for (let j = -4; j < 5; j++)
        panel(iron, 0.101 * j, 0.91, z - L / 2 - 0.05, 0.071, 0.42, 0.054);
      panel(paint, 0, 1.106, z - L / 2 + 0.61, 1.87, 0.24, 1.3);
      if (train) {
        shape(
          "pole",
          iron,
          0,
          1.33,
          z - 2.03,
          0.83,
          1.94,
          0.83,
          pi / 2,
          0,
          0,
          root,
        );
        for (let i = 0; i < 3; i++)
          shape(
            "pole",
            trim,
            0,
            1.33,
            -1.31 - i * 0.64,
            0.84,
            0.083,
            0.84,
            pi / 2,
            0,
            0,
            root,
          );
        shape("pole", iron, 0, 1.93, z - 2.63, 0.39, 1, 0.39, 0, 0, 0, root);
        shape("pole", trim, 0, 2.4, z - 2.63, 0.53, 0.14, 0.53, 0, 0, 0, root);
        panel("#febd55", 0, 1.36, z - 3.03, 0.41, 0.35, 0.09);
      } else {
        // Steering ring, dashboard and luminous instrument cluster.
        panel(iron, 0, 1.23, -0.66, 1.85, 0.37, 0.29);
        for (let k of [-1, 1]) {
          const x = 0.123 * k;
          shape(
            "pole",
            trim,
            x,
            1.277,
            -0.5,
            0.218,
            0.027,
            0.218,
            pi / 2,
            0,
            0,
            root,
          );
          shape(
            "pole",
            iron,
            x,
            1.277,
            -0.48,
            0.191,
            0.026,
            0.191,
            pi / 2,
            0,
            0,
            root,
          );
          for (let j = -4; j < 5; j++) {
            let a = (j * pi) / 7;
            panel(
              j > 2 ? "#ea6247" : "#eed698",
              x + 0.072 * Math.sin(a),
              1.277 + 0.072 * Math.cos(a),
              -0.462,
              0.006,
              0.017,
              0.006,
              0,
              -a,
            );
          }
          panel(
            "#e96728",
            x + 0.021 * k,
            1.3,
            -0.456,
            0.005,
            0.077,
            0.005,
            0,
            -k * 0.66,
          );
        }
        for (let j = 0; j < 14; j++) {
          const point = (k) => [
            0.26 * Math.cos((k * pi) / 7),
            1.29 + 0.26 * Math.sin((k * pi) / 7),
            -0.422 - 0.08 * Math.sin((k * pi) / 7),
          ];
          limb(iron, point(j), point(j + 1), 0.038, root);
        }
        panel(trim, 0, 1.29, -0.414, 0.49, 0.057, 0.04);
        for (let j = 0; j < 5; j++)
          panel(
            j % 2 ? "#eab06e" : "#9ee9b9",
            0.38 + j * 0.073,
            1.27,
            -0.51,
            0.054,
            0.07,
            0.03,
          );
      }
    }
    for (let i = front ? 0 : -1; i <= 1; i++) {
      let spot = z + (train ? i * 1.42 : i * 0.93);
      panel(0x49312a, 0, 1.11, spot, 1.66, 0.14, 0.62);
      panel(0x43312a, 0, 1.34, spot + 0.33, 1.66, 0.62, 0.13, -0.07);
    }
  }
  body(0, true);
  if (train) {
    body(6.2, false);
    panel(iron, 0, 0.63, 3, 0.28, 0.27, 1.24);
  }
  compact(root);
  root.visible = false;
  return root;
}
function resetExpansion() {
  const a = oldPark;
  if (!a.jeep) {
    a.jeep = oldVehicle(false);
    a.train = oldVehicle(true);
    compact(a.key);
  }
  a.jeep.visible = a.train.visible = false;
  a.rupture = null;
  a.riding = null;
  a.trainX = 0;
  a.trainDir = -1;
  a.trainTarget = null;
  a.car = { x: 38, z: -232, angle: -pi / 2 };
  a.key.visible = !run.labKey && !run.labOpen;
  a.doorOpen = !!run.labOpen;
  a.door.position.y = a.doorOpen ? 5 : 1.59;
  a.doorSign.visible = !a.doorOpen;
  a.door.visible = !a.doorOpen;
  a.doorTime = -10;
  a.swimmers.forEach((o) => (o.visible = false));
}
function expansionMap(c) {
  c.save();
  c.fillStyle = "#1a2727";
  c.fillRect(-108, -276, 216, 108);
  c.fillStyle = "#895c36";
  c.fillRect(-104, -181, 208, 1.6);
  c.font = "bold 5px monospace";
  c.textAlign = "center";
  for (let x of oldPark.stations) {
    c.fillStyle = "#ffd785";
    c.fillRect(x - 2, -182, 4, 4);
    c.fillText("Station", x, -174);
  }
  for (let [x, z, w, d, label] of oldPark.sections) {
    c.fillStyle = "#0d1719";
    c.fillRect(x - w * 0.5, z - d * 0.5, w, d);
    c.save();
    c.translate(x, z);
    if (x === -80) c.rotate(-pi / 2);
    c.fillStyle = "#d8c9aa";
    c.fillText(label, 0, 1, x === -80 ? 34 : w - 2);
    c.restore();
  }
  c.fillStyle = "#ffce77";
  if (!run.labKey && !run.labOpen) c.fillText("K", 35, -211);
  c.fillRect(oldPark.car.x - 1.7, oldPark.car.z - 1, 3.4, 2);
  c.fillStyle = "#befff2";
  c.fillRect(oldPark.trainX - 3, -181, 6, 2);
  c.restore();
}
function oldAction() {
  const a = oldPark;
  if (a.riding === "engine") return "EXIT JEEP";
  if (a.riding === "train") return "EXIT TRAIN";
  if (p.z > -172 || hidden) return "";
  if (!run.labKey && !run.labOpen && distance(p, a.keyAt) < 2.55)
    return "TAKE LAB KEY";
  if (!run.labOpen && distance(p, a.doorAt) < 3.31) return "OPEN LAB 017";
  if (distance(p, a.car) < 3.18) return "DRIVE JEEP";
  if (a.trainTarget === null && Math.hypot(p.x - a.trainX, p.z + 180) < 3.15)
    return a.trainX === 0 ? "BOARD TRAIN · FACE WEST / EAST" : "BOARD TRAIN";
  if (
    a.trainTarget === null &&
    Math.abs(p.z + 180) < 2.9 &&
    a.stations.some((x) => Math.abs(p.x - x) < 3 && x !== a.trainX)
  )
    return "CALL TRAIN";
  return "";
}
function boardOld(id) {
  oldPark.riding = id;
  grace = 4;
  dogTimer = ambush = 0;
  stamina = 100;
  pitch = -0.083;
  loopRide(id);
  animateHand();
}
function dismountOld() {
  const a = oldPark;
  if (a.riding === "train") {
    p.x = a.trainX;
    p.z = -177.3;
  } else {
    // Prefer the driver side but never deposit the player inside an obstacle.
    for (let i = 0; i < 12; i++) {
      let angle = yaw - pi / 2 + (i * pi) / 6;
      let x = p.x + Math.sin(angle) * 2.52,
        z = p.z + Math.cos(angle) * 2.52;
      if (
        x > 32 &&
        x < 106 &&
        z < -227 &&
        z > -269 &&
        !blocked(x, z, 0.43, true) &&
        !lamps.some((l) => Math.hypot(x - l.x, z - l.z) < 0.42)
      ) {
        p.x = x;
        p.z = z;
        break;
      }
    }
  }
  a.riding = null;
  loopRide(null);
  grace = 5;
  think = 0;
}
function expansionAct() {
  const a = oldPark,
    action = oldAction();
  if (!action) return false;
  if (inRide()) {
    dismountOld();
    return true;
  }
  if (action === "TAKE LAB KEY") {
    run.labKey = true;
    a.key.visible = false;
    animateHand();
    sfx("click");
    notify(
      "Brass key 017 · The lab is southwest of the arena. Look for the south door.",
      6,
    );
    saveShift(true);
  } else if (action === "OPEN LAB 017") {
    if (!run.labKey) {
      notify("Locked. Find the brass key in the Ranger House.", 5);
      sfx("lock", 0.24, 0.77);
    } else {
      run.labOpen = true;
      a.doorTime = time;
      a.doorOpen = true;
      animateHand();
      sfx("lock");
      notify("Seal 017 unlocked. Take the recording inside.", 5);
      grace = 6;
      saveShift(true);
    }
  } else if (bossActive()) notify("Disconnect the feed before driving.");
  else if (action === "DRIVE JEEP") {
    boardOld("engine");
    yaw = a.car.angle;
    p.x = a.car.x;
    p.z = a.car.z;
    run.jeepUsed = true;
    notify(
      mobile
        ? "Push the stick to drive. Swipe to steer. Tap USE to get out."
        : pad17.using ? "Left stick to drive. Right stick to steer. A to get out." : labels17.KeyW+" / "+labels17.KeyS+" forward and back · Mouse or ← → to steer · "+labels17.KeyE+" to get out",
      5,
    );
  } else if (action === "CALL TRAIN") {
    a.trainTarget = a.stations.find((x) => Math.abs(x - p.x) < 3);
    sfx("click");
    a.trainDir = Math.sign(a.trainTarget - a.trainX);
    notify("The train is coming. Wait beside the tracks.", 5);
  } else {
    if (Math.abs(a.trainX) >= 79) a.trainDir = -Math.sign(a.trainX);
    else if (Math.abs(Math.sin(yaw)) > 0.32)
      a.trainDir = -Math.sign(Math.sin(yaw));
    boardOld("train");
    a.trainTarget = a.trainX + 80 * a.trainDir;
    p.x = a.trainX;
    p.z = -180;
    yaw = -pi * 0.5 * a.trainDir;
    run.trainUsed = true;
    notify(
      "Destination · " +
        (a.trainTarget === 0
          ? "Central"
          : a.trainTarget > 0
            ? "East"
            : "West") +
        " Station. You’ll get off automatically.",
      3.6,
    );
  }
  return true;
}
function expansionTick(dt) {
  const a = oldPark;
  if (a.trainTarget !== null) {
    const dir = a.trainDir,
      d = Math.abs(a.trainTarget - a.trainX);
    a.trainX += dir * Math.min(d, dt * (5 + 12 * Math.min(1, d / 12)));
    if (a.riding === "train") {
      p.x = a.trainX;
      p.z = -180;
    }
    if (Math.abs(a.trainX - a.trainTarget) < 0.01) {
      a.trainX = a.trainTarget;
      a.trainTarget = null;
      if (a.riding === "train") {
        dismountOld();
        notify("You’ve reached the station. Board again to continue.", 3);
      } else if (p.z < -160) notify("The train is already here.", 2);
    }
  }
  if (p.z > -168) return;
  if (a.riding === "engine") {
    const car = a.car;
    p.x = T.MathUtils.clamp(p.x, 33.2, 104.8);
    p.z = T.MathUtils.clamp(p.z, -267.8, -228.2);
    for (let sx of [50, 87])
      for (let sz of [-244, -253]) {
        const len = Math.hypot(p.x - sx, p.z - sz);
        if (len < 2.71) {
          p.x = car.x;
          p.z = car.z;
        }
      }
    car.x = p.x;
    car.z = p.z;
    car.angle = yaw;
  }
  if (inRide()) {
    grace = 4;
    dogTimer = ambush = 0;
    stamina = 100;
  }
  const action = oldAction();
  if (action)
    readout17.hint = (usePrompt17()) + " " + action;
  const section = a.sections.find(
    ([x, z, w, d]) => Math.abs(p.x - x) < w / 2 && Math.abs(p.z - z) < d / 2,
  );
  readout17.zone =
    a.riding === "train"
      ? "TRAIN"
      : section
        ? section[4].toUpperCase()
        : "NORTH SAFARI";
  if (
    !events.has("glassB1") &&
    Math.abs(p.x + 80) < 3.1 &&
    Math.abs(p.z + 206) < 2.65
  ) {
    events.add("glassB1");
    sfx("glass", 0.37);
    a.rupture = time;
    notify("The glass is cracking. Move slowly.", 2.7);
  }
  if (
    !events.has("cubicle") &&
    Math.abs(p.x - 4) < 3 &&
    Math.abs(p.z + 207) < 1.8
  ) {
    events.add("cubicle");
    ambience.sound("bisik", 0.38, { x: 8, z: -207 }, 0.76);
    sfx("lock", 0.22, 0.65);
  }
}
function placeExpansionActors(menu) {
  if (menu || p.z > -125) return;
  const actors = (oldPark.actors ??= [
    ...hunters.map((h) => h.body),
    dog.body,
    lurker,
  ]);
  for (let obj of actors) {
    if (!obj.visible || obj.position.z > -186) continue;
    obj.position.y += expansionY(obj.position.x, obj.position.z);
  }
}
function expansionRender(t, menu) {
  const a = oldPark;
  if (!a.jeep) return;
  if (a.stall && !menu && Math.abs(p.x - 4) < 22 && Math.abs(p.z + 207) < 25) {
    const s = a.stall;
    if (!events.has("cubicle")) s.start = null;
    else s.start ??= time;
    const f = s.start == null ? 0 : Math.min(1, (time - s.start) * 1.44);
    const angle = -0.39 * f * f * (3 - 2 * f) - 0.096 * Math.sin(f * pi);
    s.door.rotation.y = angle;
    s.door.position.set(
      7.63 + 1.63 * Math.sin(angle),
      1.42,
      s.z + 1.63 * (Math.cos(angle) - 1),
    );
    s.label.rotation.y = angle - pi * 0.5;
    s.label.position.set(
      s.door.position.x - 0.15 * Math.cos(angle),
      1.82,
      s.door.position.z + 0.15 * Math.sin(angle),
    );
  }
  if (menu || p.z > -120) {
    a.jeep.visible = a.train.visible = a.key.visible = false;
    a.swimmers.forEach((o) => (o.visible = false));
    return;
  }
  cam.position.y += expansionY(p.x, p.z);
  if (inRide()) {
    cam.position.y =
      (a.riding === "train" ? 2.14 : 1.78) +
      (reduce ? 0 : 0.014 * Math.sin(t * 22));
    if (a.riding === "train") cam.position.z -= a.trainDir * 0.63;
    torch.intensity = Math.max(torch.intensity, 108);
  }
  if (expansionInside(p.x, p.z)) scene.fog.density = 0.046;
  a.jeep.visible = distance(p, a.car) < 38;
  a.jeep.position.set(a.car.x, 0, a.car.z);
  a.jeep.rotation.y = a.car.angle;
  a.train.visible = Math.hypot(p.x - a.trainX, p.z + 180) < 47;
  a.train.position.set(a.trainX, 0, -180);
  a.train.rotation.y = (-a.trainDir * pi) / 2;
  a.key.visible = !run.labKey && !run.labOpen && distance(a.keyAt, p) < 31;
  if (a.key.visible) {
    a.key.rotation.y = 0.69 * Math.sin(t);
    a.key.position.y = 1.58 + 0.045 * Math.cos(t * 2);
  }
  if (a.doorOpen) {
    const u = T.MathUtils.clamp((time - a.doorTime) * 1.4, 0, 1);
    a.door.visible = a.doorSign.visible = u < 1;
    a.door.position.y = 1.59 + 3.5 * u;
    a.doorSign.position.y = 1.78 + 3.5 * u;
  }
  for (let i = 0; i < a.swimmers.length; i++) {
    let fish = a.swimmers[i];
    fish.visible = Math.hypot(p.x + 80, p.z + 210) < 32;
    if (!fish.visible) continue;
    let phase = t * (i === 0 ? 0.55 : 0.31) + i * 2.51;
    fish.position.set(
      -80 + (i % 2 ? 1 : -1) * (5.32 + 0.6 * Math.sin(phase)),
      -3.38 + 0.69 * Math.sin(phase * 1.4),
      -210.33 + 7.9 * Math.cos(phase),
    );
    fish.rotation.y = Math.atan2(0.6 * Math.cos(phase), -7.9 * Math.sin(phase));
    fish.rotation.z = 0.14 * Math.cos(phase * 2);
  }
  if (a.rupture != null && time >= a.rupture && time - a.rupture < 1.7) {
    const shark = a.swimmers[0],
      u = (time - a.rupture) / 1.7;
    shark.position.set(-85.8 + 1.48 * Math.sin(pi * u), -4.2, -206.6);
    shark.rotation.y = pi / 2;
  }
}
