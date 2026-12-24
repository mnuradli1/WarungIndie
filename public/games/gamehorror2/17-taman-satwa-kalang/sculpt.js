"use strict";
// Smooth anatomical cross sections and tapering curves. Each rigid part is
// merged by material so that animated bones stay independent.
const tissue = field(512, 230);
tissue.colorSpace = T.NoColorSpace;
const surface = (color, gloss = 0x191818, depth = 0.003, map = tissue) =>
  new T.MeshPhongMaterial({
    color,
    map,
    bumpMap: tissue,
    bumpScale: depth,
    specular: gloss,
    shininess: 29,
    side: T.DoubleSide,
  });
const chalk = surface(0xe1d2b1, 0x392f23, 0.004),
  ivory = surface(0xf9e4ba, 0x544f47, 0.002),
  hideMat = surface(0x392422, 0x2e2623, 0.005),
  horn = surface(0x584236, 0x262524, 0.01),
  pitchMat = surface(0x080609, 0x040404),
  gums = surface(0x651e1a, 0x72453e),
  mane = surface(0x110e13, 0x252128, 0.002),
  pale = surface(0xe3cfb9, 0x262220),
  vitreous = surface(0x13090a, 0xb29a8b, 0.0003),
  silk = surface(0xb3a089, 0x101011),
  lampEye = new T.MeshBasicMaterial({ color: 0xffdb85 }),
  pin = new T.MeshBasicMaterial({ color: 0xfffbee });
function piece(g, m, geo) {
  let o = new T.Mesh(geo, m);
  g.add(o);
  o.castShadow = true;
  return o;
}
const pearl = new T.SphereGeometry(1, 22, 16);
function mass(g, m, x, y, z, w, h, d, tilt = 0) {
  const o = piece(g, m, pearl);
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.rotation.z = tilt;
  return o;
}
function sinew(g, m, coords, radii, res = 12, sides = 8) {
  const curve = new T.CatmullRomCurve3(coords.map((p) => new T.Vector3(...p)));
  const geo = new T.TubeGeometry(curve, res, 1, sides, false),
    a = geo.attributes.position;
  for (let i = 0; i <= res; i++) {
    const t = i / res,
      c = curve.getPointAt(t),
      f = t * (radii.length - 1),
      k = Math.min(radii.length - 2, Math.floor(f)),
      r = T.MathUtils.lerp(radii[k], radii[k + 1], f - k);
    for (let j = 0; j <= sides; j++) {
      let q = i * (sides + 1) + j;
      a.setXYZ(
        q,
        c.x + (a.getX(q) - c.x) * r,
        c.y + (a.getY(q) - c.y) * r,
        c.z + (a.getZ(q) - c.z) * r,
      );
    }
  }
  geo.computeVertexNormals();
  return piece(g, m, geo);
}
function profile(g, m, rows, warp, segments = 56) {
  let coords = [],
    uv = [],
    idx = [];
  for (let i = 0; i < rows.length; i++) {
    let [y, w, d, z = 0] = rows[i];
    for (let j = 0; j <= segments; j++) {
      const u = j / segments,
        a = (u - 0.5) * 2 * pi,
        x = w * Math.sin(a),
        front = Math.cos(a);
      let v = [x, y, z + front * d];
      if (warp) warp(v, a, i, front);
      coords.push(...v);
      uv.push(u, i / (rows.length - 1));
      let k = i * (segments + 1) + j;
      if (i && j)
        idx.push(
          k - segments - 2,
          k - segments - 1,
          k,
          k - segments - 2,
          k,
          k - 1,
        );
    }
  }
  let geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return piece(g, m, geo);
}
function compact(g) {
  let groups = new Map();
  for (let o of [...g.children])
    if (o.isMesh && !o.isInstancedMesh) {
      let m = o.material;
      if (!groups.has(m)) groups.set(m, []);
      groups.get(m).push(o);
    }
  for (let [m, parts] of groups) {
    if (parts.length < 2) continue;
    let pos = [],
      nor = [],
      uv = [],
      indices = [];
    for (let part of parts) {
      part.updateMatrix();
      let geo = part.geometry.clone().applyMatrix4(part.matrix),
        n = pos.length / 3;
      for (let v of geo.attributes.position.array) pos.push(v);
      for (let v of geo.attributes.normal.array) nor.push(v);
      for (let v of geo.attributes.uv.array) uv.push(v);
      for (let v of geo.index.array) indices.push(v + n);
      g.remove(part);
      geo.dispose();
    }
    let geo = new T.BufferGeometry();
    geo.setIndex(indices);
    for (let [name, arr, size] of [
      ["position", pos, 3],
      ["normal", nor, 3],
      ["uv", uv, 2],
    ])
      geo.setAttribute(name, new T.Float32BufferAttribute(arr, size));
    piece(g, m, geo);
  }
}
function skull({ head, jaw, body, legs }) {
  jaw.position.set(0, -0.21, 0.06);

  profile(
    head,
    chalk,
    [
      [-0.26, 0.15, 0.13, 0.36],
      [-0.22, 0.19, 0.19, 0.35],
      [-0.14, 0.157, 0.2, 0.34],
      [-0.045, 0.19, 0.18, 0.25],
      [0.04, 0.29, 0.22, 0.12],
      [0.16, 0.383, 0.29, 0.03],
      [0.28, 0.37, 0.29, 0],
      [0.39, 0.28, 0.24, 0],
      [0.44, 0.12, 0.13, 0],
      [0.46, 0, 0, 0],
    ],
    (v, a) => {
      v[2] += 0.009 * Math.cos(14 * a);
    },
  );
  mass(head, pitchMat, 0, -0.33, 0.22, 0.173, 0.13, 0.159);
  mass(jaw, chalk, 0, -0.233, 0.337, 0.172, 0.055, 0.176);
  mass(jaw, gums, 0, -0.186, 0.33, 0.155, 0.045, 0.168);
  for (let s of [-1, 1]) {
    // Zygomatic arch, split nasal cavity and recessed eye with a fine pupil.
    sinew(
      head,
      chalk,
      [
        [s * 0.13, -0.16, 0.38],
        [s * 0.312, -0.078, 0.27],
        [s * 0.379, 0.06, 0.136],
        [s * 0.31, 0.21, 0.045],
      ],
      [0.041, 0.062, 0.052, 0.082],
    );
    sinew(
      head,
      chalk,
      [
        [s * 0.04, 0.17, 0.326],
        [s * 0.21, 0.26, 0.294],
        [s * 0.35, 0.24, 0.17],
      ],
      [0.069, 0.076, 0.044],
    );
    mass(
      head,
      pitchMat,
      s * 0.195,
      0.088,
      0.294,
      0.159,
      0.148,
      0.089,
      s * 0.31,
    );
    mass(head, vitreous, s * 0.19, 0.078, 0.35, 0.096, 0.097, 0.066);
    mass(head, lampEye, s * 0.19, 0.078, 0.412, 0.038, 0.043, 0.011);
    mass(head, pitchMat, s * 0.19, 0.078, 0.422, 0.009, 0.031, 0.004);
    mass(head, pin, s * 0.18, 0.095, 0.425, 0.007, 0.008, 0.004);
    glow(s * 0.19, 0.078, 0.44, 0xff4809, 0.38, 0.57, head);
    mass(head, pitchMat, s * 0.056, -0.14, 0.53, 0.036, 0.083, 0.021, -s * 0.2);
    sinew(
      jaw,
      chalk,
      [
        [s * 0.27, 0.119, 0.02],
        [s * 0.207, -0.163, 0.1],
        [s * 0.106, -0.229, 0.39],
      ],
      [0.055, 0.046, 0.045],
    );
    for (let i = 0; i < 9; i++) {
      let x = s * (0.014 + i * 0.018),
        z = 0.511 - 0.0027 * i * i,
        l = between(0.063, 0.119) + (i === 6 ? 0.092 : 0);
      sinew(
        head,
        ivory,
        [
          [x, -0.215, z - 0.012],
          [x, -0.258, z],
          [x * 0.89, -0.23 - l, z - 0.025],
        ],
        [0.021, 0.018, 0.001],
        7,
      );
      sinew(
        jaw,
        ivory,
        [
          [x, -0.205, z - 0.051],
          [x, -0.161, z - 0.034],
          [x * 0.91, -between(0.02, 0.106), z - 0.04],
        ],
        [0.018, 0.014, 0.001],
        6,
      );
    }
    sinew(
      head,
      horn,
      [
        [s * 0.22, 0.29, 0],
        [s * 0.36, 0.56, -0.05],
        [s * 0.88, 0.8, -0.25],
        [s * 1.12, 1.23, -0.37],
        [s * 0.94, 1.73, -0.46],
      ],
      [0.126, 0.091, 0.074, 0.047, 0.001],
      28,
      13,
    );
    for (let j = 0; j < 5; j++) {
      let x = 0.4 + j * 0.165,
        y = 0.57 + j * 0.105,
        z = -0.08 - 0.056 * j;
      sinew(
        head,
        horn,
        [
          [s * x, y, z],
          [s * (x - 0.07), y + 0.22, z + 0.02],
          [s * (x - 0.12), y + between(0.48, 0.74), z + 0.12],
        ],
        [0.055, 0.037, 0.001],
      );
      if (j % 2 === 0)
        sinew(
          head,
          gums,
          [
            [s * x, y, z],
            [s * x, y - 0.24, z],
            [s * x, -rand() * 0.31, z + 0.03],
          ],
          [0.014, 0.008, 0.001],
        );
    }
    sinew(
      body,
      hideMat,
      [
        [s * 0.31, 2.29, 0],
        [s * 0.61, 2.16, 0],
        [s * 0.83, 1.62, -0.17],
        [s * 0.89, 1.18, 0.14],
        [s * 0.94, 0.72, 0.32],
      ],
      [0.21, 0.153, 0.073, 0.114, 0.052],
      26,
    );
    mass(body, hideMat, s * 0.94, 0.66, 0.34, 0.084, 0.136, 0.095);
    for (let i = 0; i < 5; i++) {
      let k = i - 2;
      sinew(
        body,
        i === 0 ? chalk : horn,
        [
          [s * (0.94 + 0.026 * k), 0.68, 0.36],
          [s * (0.96 + 0.06 * k), 0.434, 0.41],
          [s * (0.92 + 0.073 * k), 0.31, 0.53],
          [s * (0.87 + 0.08 * k), 0.28, 0.607],
        ],
        [0.028, 0.021, 0.013, 0.001],
      );
    }
    for (let i = 0; i < 7; i++) {
      let y = 2.31 - i * 0.102,
        w = 0.49 - i * 0.033;
      sinew(
        body,
        horn,
        [
          [s * 0.01, y - 0.044, 0.246 - i * 0.011],
          [s * w * 0.69, y, 0.209 - i * 0.012],
          [s * w, y + 0.04, 0],
          [s * 0.12, y + 0.02, -0.19],
        ],
        [0.025, 0.033, 0.03, 0.025],
      );
    }
    for (let i = 0; i < 110; i++) {
      let x = between(0.2, 0.59),
        z = between(-0.22, 0.19);
      sinew(
        body,
        mane,
        [
          [s * x, 2.45 - x * 0.21, z],
          [s * (x + 0.11), 2.31, z + 0.067],
          [s * (x + 0.12), between(1.73, 2.32), z + 0.11],
        ],
        [0.031, 0.021, 0.001],
        5,
        4,
      );
    }
  }
  profile(body, hideMat, [
    [1.19, 0, 0],
    [1.4, 0.354, 0.24],
    [1.64, 0.216, 0.15],
    [2, 0.344, 0.214],
    [2.28, 0.469, 0.246],
    [2.38, 0.395, 0.187],
    [2.49, 0.148, 0.136, 0.079],
    [2.69, 0.114, 0.11, 0.161],
  ]);
  for (let [i, l] of legs.entries()) {
    let s = i ? 1 : -1;
    l.clear();
    sinew(
      l,
      hideMat,
      [
        [0, 0.07, 0],
        [s * 0.11, -0.36, 0.1],
        [s * 0.15, -0.72, 0.26],
        [s * 0.2, -1.09, -0.02],
        [s * 0.2, -1.42, 0.01],
      ],
      [0.171, 0.139, 0.071, 0.083, 0.041],
      21,
    );
    for (let k of [-1, 1])
      mass(l, horn, s * 0.2 + k * 0.054, -1.423, 0.062, 0.059, 0.094, 0.148);
  }
  compact(body);
  compact(head);
  compact(jaw);
}
skull(beast);
skull(ghost);

// The face is a continuous mesh sculpted around the orbital ridges,
// eyelids, cheek hollows, nasal bridge, and a deep open mouth.
function veil({ body, head, arms }) {
  head.clear();
  for (let o of [...body.children]) if (o.isMesh) body.remove(o);
  let rings = [];
  for (let i = 0; i <= 80; i++) {
    const a = pi * (i / 80 - 0.5),
      y = 0.46 * Math.sin(a);
    rings.push([
      y,
      Math.cos(a) * (0.333 + Math.min(0, y) * 0.153),
      Math.cos(a) * 0.326,
      0.026,
    ]);
  }
  profile(
    head,
    pale,
    rings,
    (v, a, i, f) => {
      if (f < 0) return;
      let x = Math.abs(v[0]),
        y = v[1],
        gauss = (u, w, h, k) =>
          Math.exp(-(((x - u) / w) ** 2 + ((y - h) / k) ** 2));
      v[2] +=
        f *
        (0.056 * gauss(0.138, 0.111, 0.156, 0.044) -
          0.069 * gauss(0.136, 0.082, 0.087, 0.06) +
          0.056 * gauss(0.178, 0.082, -0.005, 0.047) +
          0.075 * gauss(0, 0.042, 0.028, 0.13) +
          0.071 * gauss(0, 0.055, -0.022, 0.037) -
          0.056 * gauss(0.168, 0.057, -0.14, 0.128) -
          0.13 * gauss(0, 0.105, -0.234, 0.136));
    },
    112,
  );
  mass(head, pitchMat, 0, -0.228, 0.273, 0.128, 0.195, 0.055);
  for (let s of [-1, 1]) {
    mass(
      head,
      pitchMat,
      s * 0.132,
      0.084,
      0.293,
      0.111,
      0.071,
      0.043,
      s * 0.15,
    );
    mass(head, pitchMat, s * 0.13, 0.085, 0.328, 0.058, 0.057, 0.035);
    mass(head, pin, s * 0.132, 0.085, 0.365, 0.014, 0.014, 0.006);
    mass(head, gums, s * 0.041, -0.031, 0.407, 0.015, 0.008, 0.009);
    sinew(
      head,
      hideMat,
      [
        [s * 0.041, 0.114, 0.355],
        [s * 0.128, 0.157, 0.329],
        [s * 0.231, 0.131, 0.234],
      ],
      [0.003, 0.012, 0.001],
    );
    for (let j = 0; j < 9; j++) {
      let u = between(0.086, 0.189),
        v = between(-0.23, -0.047);
      sinew(
        head,
        j % 2 ? gums : pitchMat,
        [
          [s * u, 0.06, 0.33],
          [s * (u + 0.018), 0.002, 0.347 - u * 0.2],
          [s * (u + 0.02), v * 0.5, 0.321 - u * 0.22],
          [s * (u + 0.031), v, 0.291 - u * 0.27],
        ],
        [0.006, 0.004, 0.003, 0.0001],
        9,
        5,
      );
    }
    sinew(
      head,
      gums,
      [
        [0, -0.063, 0.373],
        [s * 0.088, -0.094, 0.341],
        [s * 0.126, -0.235, 0.285],
        [s * 0.081, -0.368, 0.264],
        [0, -0.411, 0.245],
      ],
      [0.013, 0.019, 0.018, 0.016, 0.011],
      24,
    );
    for (let j = 0; j < 7; j++) {
      let x = s * (0.008 + j * 0.015),
        y = -0.076 - j * j * 0.00165;
      sinew(
        head,
        ivory,
        [
          [x, y, 0.351 - j * 0.005],
          [x, y - 0.027, 0.355 - j * 0.005],
          [x * 0.96, y - between(0.038, 0.063), 0.346 - j * 0.005],
        ],
        [0.011, 0.01, 0.002],
        6,
      );
      sinew(
        head,
        ivory,
        [
          [x, -0.392 + j * j * 0.001, 0.257],
          [x, -0.343 + j * j * 0.001, 0.291],
          [x * 0.93, -0.33 + j * j * 0.001, 0.309],
        ],
        [0.012, 0.009, 0.001],
        6,
      );
    }
  }
  mass(head, mane, 0, 0.031, -0.121, 0.389, 0.499, 0.323);
  for (let i = 0; i < 320; i++) {
    let s = i % 2 ? 1 : -1,
      u = between(0.253, 0.441),
      d = between(-0.29, 0.204),
      front = i < 55;
    if (front) {
      u = between(0.175, 0.34);
      d = between(0.205, 0.284);
    }
    let r = between(0.007, 0.03),
      y = between(-1.36, -0.42);
    sinew(
      head,
      i % 7 ? mane : hideMat,
      [
        [s * 0.022, 0.484, 0.055],
        [s * (u * 0.65), 0.407, d + 0.05],
        [s * u, 0.172, d],
        [s * u * 1.07, -0.167, d + 0.041],
        [s * u * 1.22, y * 0.75, d + 0.084],
        [s * u * 1.38, y, d + 0.167],
      ],
      [r, r, r * 0.91, r * 0.8, r * 0.55, 0.0005],
      13,
      4,
    );
  }
  let dress = [];
  for (let i = 0; i <= 32; i++) {
    let v = i / 32;
    dress.push([
      0.046 + v * 1.45,
      0.273 + 0.24 * (1 - v) ** 1.5,
      0.19 + 0.188 * (1 - v),
      -0.106 * (1 - v),
    ]);
  }
  profile(
    body,
    silk,
    dress,
    (v, a, i) => {
      let k = 1 - i / 32,
        w = 1 + (0.04 + k * 0.08) * Math.sin(21 * a + 2 * k);
      v[0] *= w;
      v[2] *= w;
      v[1] += (Math.sin(19 * a) + 0.55 * Math.sin(43 * a)) * 0.115 * k ** 7;
    },
    128,
  );
  profile(body, silk, [
    [1.3, 0.263, 0.178],
    [1.54, 0.308, 0.218],
    [1.72, 0.352, 0.196],
    [1.817, 0.335, 0.153],
    [1.88, 0.158, 0.114],
    [1.93, 0.108, 0.096],
  ]);
  mass(body, pale, 0, 1.957, 0, 0.106, 0.226, 0.102);
  for (let [i, arm] of arms.entries()) {
    arm.clear();
    let s = i ? 1 : -1;
    sinew(
      arm,
      silk,
      [
        [0, 0, 0],
        [s * 0.151, -0.34, 0.043],
        [s * 0.23, -0.625, 0.18],
      ],
      [0.128, 0.092, 0.143],
    );
    sinew(
      arm,
      pale,
      [
        [s * 0.23, -0.603, 0.14],
        [s * 0.322, -0.825, 0.33],
        [s * 0.393, -1.067, 0.568],
      ],
      [0.071, 0.066, 0.035],
    );
    mass(arm, pale, s * 0.414, -1.094, 0.633, 0.072, 0.081, 0.066);
    for (let j = -2; j <= 2; j++)
      sinew(
        arm,
        pale,
        [
          [s * (0.409 + 0.026 * j), -1.117, 0.641],
          [s * (0.442 + 0.041 * j), -1.215, 0.751],
          [s * (0.43 + 0.051 * j), -1.265, 0.851],
          [s * (0.41 + 0.049 * j), -1.215, 0.92],
        ],
        [0.016, 0.014, 0.011, 0.001],
        10,
        6,
      );
  }
  compact(head);
  compact(body);
}
function chitin({ head, body, arms }) {
  head.clear();
  mass(head, hideMat, 0, 0, 0, 0.537, 0.427, 0.499);
  mass(head, gums, 0, -0.209, 0.433, 0.266, 0.19, 0.079);
  mass(head, pitchMat, 0, -0.21, 0.482, 0.217, 0.144, 0.054);
  for (let s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      let x = s * (0.114 + i * 0.09),
        y = 0.087 + 0.132 * Math.sin(i * 1.23),
        z = 0.46 - 0.016 * i * i,
        r = i === 0 ? 0.11 : 0.074;
      mass(head, vitreous, x, y, z, r, r, r);
      mass(head, lampEye, x, y, z + r * 0.92, r * 0.47, r * 0.47, r * 0.11);
      mass(head, pitchMat, x, y, z + r, r * 0.15, r * 0.4, r * 0.065);
      mass(
        head,
        pin,
        x - r * 0.29,
        y + r * 0.32,
        z + r,
        r * 0.105,
        r * 0.105,
        r * 0.072,
      );
    }
    sinew(
      head,
      horn,
      [
        [s * 0.28, -0.11, 0.28],
        [s * 0.39, -0.22, 0.41],
        [s * 0.351, -0.431, 0.572],
        [s * 0.123, -0.526, 0.623],
      ],
      [0.121, 0.122, 0.071, 0.001],
      22,
    );
    for (let i = 0; i < 9; i++) {
      let x = s * (i + 0.5) * 0.021;
      sinew(
        head,
        ivory,
        [
          [x, -0.119, 0.496],
          [x, -0.174, 0.553],
          [x * 0.87, -between(0.188, 0.264), 0.541],
        ],
        [0.018, 0.013, 0.001],
        6,
      );
      sinew(
        head,
        ivory,
        [
          [x, -0.327, 0.484],
          [x, -0.297, 0.546],
          [x * 0.81, -0.26, 0.528],
        ],
        [0.018, 0.011, 0.001],
        6,
      );
    }
    for (let j = 0; j < 130; j++) {
      let x = rand() * 0.5,
        y = rand() * 0.37,
        z =
          0.49 * Math.sqrt(Math.max(0, 1 - (x / 0.52) ** 2 - (y / 0.42) ** 2));
      sinew(
        head,
        mane,
        [
          [s * x, y, z],
          [s * x * 1.18, y * 1.18, z + 0.028],
          [s * x * 1.24, y * 1.3, z + 0.04],
        ],
        [0.008, 0.004, 0.001],
        4,
        4,
      );
    }
  }
  for (let [i, leg] of arms.entries()) {
    let k = i % 4,
      s = i < 4 ? -1 : 1,
      x = s * (1.03 + 0.25 * Math.sin(k)),
      z = (1.5 - k) * 0.55;
    leg.clear();
    sinew(
      leg,
      hideMat,
      [
        [0, 0, 0],
        [x * 0.38, 0.218, z * 0.47],
        [x, 0.8, z],
      ],
      [0.122, 0.08, 0.108],
    );
    sinew(
      leg,
      mane,
      [
        [x, 0.8, z],
        [x * 1.22, 0.46, z * 1.34],
        [x * 1.37, -0.43, z * 1.66],
        [x * 1.39, -0.738, z * 1.73],
      ],
      [0.101, 0.076, 0.032, 0.001],
    );
    for (let j = 0; j < 32; j++) {
      let u = rand();
      sinew(
        leg,
        horn,
        [
          [x * u, 0.8 * u, z * u],
          [x * u, 0.8 * u + 0.121, z * u + 0.03],
        ],
        [0.014, 0.001],
        3,
        4,
      );
    }
    compact(leg);
  }
  compact(head);
}

// Fur flows back from the muzzle along the cheeks and neck.
function predator(head, tiger = false) {
  const coat = tiger ? surface(0xd78241, 0x18100b) : mane,
    beard = tiger ? chalk : hideMat;
  mass(head, coat, 0, 0.012, -0.022, 0.384, 0.39, 0.449);
  mass(head, pitchMat, 0, -0.226, 0.339, 0.218, 0.244, 0.241);
  mass(head, coat, 0, -0.048, 0.267, 0.214, 0.202, 0.328);
  mass(head, beard, 0, -0.405, 0.348, 0.203, 0.089, 0.249);
  mass(head, vitreous, 0, -0.041, 0.598, 0.122, 0.077, 0.068);
  for (let s of [-1, 1]) {
    mass(head, beard, s * 0.122, -0.116, 0.453, 0.139, 0.106, 0.144);
    mass(
      head,
      pitchMat,
      s * 0.176,
      0.082,
      0.352,
      0.102,
      0.055,
      0.038,
      s * 0.31,
    );
    mass(head, lampEye, s * 0.175, 0.078, 0.39, 0.04, 0.026, 0.014, s * 0.22);
    mass(head, pitchMat, s * 0.175, 0.078, 0.404, 0.008, 0.024, 0.006);
    mass(head, pin, s * 0.16, 0.084, 0.41, 0.008, 0.008, 0.005);
    glow(s * 0.176, 0.079, 0.412, 0xff570e, 0.33, 0.75, head);
    sinew(
      head,
      coat,
      [
        [s * 0.086, 0.141, 0.34],
        [s * 0.218, 0.18, 0.294],
        [s * 0.321, 0.162, 0.164],
      ],
      [0.044, 0.059, 0.017],
    );
    sinew(
      head,
      coat,
      [
        [s * 0.222, 0.184, 0],
        [s * 0.301, 0.342, -0.056],
        [s * 0.361, tiger ? 0.421 : 0.58, -0.141],
      ],
      [0.166, 0.123, tiger ? 0.072 : 0.002],
    );
    mass(
      head,
      hideMat,
      s * 0.298,
      0.344,
      0.018,
      0.074,
      0.105,
      0.066,
      -s * 0.36,
    );
    for (let i = 0; i < 8; i++) {
      let x = s * (0.012 + i * 0.021),
        z = 0.57 - i * i * 0.0012;
      sinew(
        head,
        ivory,
        [
          [x, -0.162, z],
          [x, -0.224, z + 0.007],
          [x * 0.9, i === 6 ? -0.362 : -0.262, z - 0.018],
        ],
        [0.024, 0.016, 0.001],
        7,
      );
      sinew(
        head,
        ivory,
        [
          [x, -0.379, z - 0.044],
          [x, -0.337, z - 0.022],
          [x * 0.99, i === 5 ? -0.256 : -0.307, z - 0.014],
        ],
        [0.021, 0.016, 0.001],
        7,
      );
    }
    for (let j = 0; j < 14; j++) {
      let h = between(-0.187, -0.086);
      sinew(
        head,
        beard,
        [
          [s * 0.167, h, 0.526],
          [s * 0.32, h + 0.035, 0.551],
          [s * between(0.4, 0.57), h - 0.064, 0.51],
        ],
        [0.0025, 0.0018, 0.0001],
        6,
        3,
      );
    }
    for (let i = 0; i < 162; i++) {
      const y = between(-0.29, 0.24),
        x = between(0.199, 0.33),
        z = between(0.032, 0.206);
      sinew(
        head,
        tiger && Math.sin(y * 43) > 0 ? mane : i % 4 ? coat : beard,
        [
          [s * x, y, z],
          [s * (x + 0.102), y - 0.04, z - 0.057],
          [s * (x + 0.164), y - 0.141, z - 0.17],
        ],
        [0.025, 0.017, 0.001],
        5,
        4,
      );
    }
    if (tiger)
      for (let i = 0; i < 4; i++)
        sinew(
          head,
          mane,
          [
            [s * 0.236, 0.264 + i * 0.024, 0.18],
            [s * 0.134, 0.207 + i * 0.047, 0.312 - i * 0.035],
            [0, 0.168 + i * 0.053, 0.379 - i * 0.031],
          ],
          [0.001, 0.023, 0.001],
        );
  }
  compact(head);
}
