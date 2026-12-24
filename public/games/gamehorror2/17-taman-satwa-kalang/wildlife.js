"use strict";
// Ground scavengers, night roosts and light over the grass. One draw for
// articulated bodies, one for flight feathers and one for the fireflies.
const wildlife = (() => {
  const lite = compactGPU || window.kalangLite,
    limit = lite ? 220 : 392;
  const groups = [],
    colonies = [];
  // Keep the route, loot and weather random streams independent.
  let pattern = 241299;
  function random() {
    pattern = (Math.imul(1664525, pattern) + 1013904223) >>> 0;
    return pattern / 4294967296;
  }
  const smooth = (v) => (v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v));
  const tau = 2 * pi;
  const material = new T.MeshLambertMaterial();
  const skin = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    material,
    limit,
  );
  // Wing tapers from the shoulder into a fan of separated primaries.
  const verts = [],
    faces = [];
  function tri(a, b, c) {
    let i = verts.length / 3;
    verts.push(...a, ...b, ...c);
    faces.push(i, i + 1, i + 2);
  }
  const root = [0, 0.01, 0.13],
    elbow = [0.29, 0.097, 0.125],
    wrist = [0.45, 0.056, 0.084],
    heel = [0.19, 0.042, -0.18];
  tri(root, elbow, heel);
  tri(heel, elbow, wrist);
  tri(root, heel, [0, 0.01, -0.12]);
  for (let j = 0; j < 8; j++) {
    let a = j / 7;
    const base = [0.41 - a * 0.26, 0.058 - a * 0.023, 0.092 - a * 0.21];
    const end = [0.622 - 0.3 * a * a, 0.015 - 0.071 * a, 0.08 - a * 0.415];
    tri(base, [base[0] - 0.08, base[1], base[2] - 0.098], end);
    tri(
      [base[0] - 0.08, base[1], base[2] - 0.098],
      [end[0] - 0.032, end[1] - 0.006, end[2] - 0.027],
      end,
    );
  }
  const membrane = new T.BufferGeometry();
  membrane.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  membrane.setIndex(faces);
  membrane.computeVertexNormals();
  const wings = new T.InstancedMesh(
    membrane,
    new T.MeshLambertMaterial({ color: 0x273443, side: T.DoubleSide }),
    64,
  );
  const pose = new T.Object3D(),
    part = new T.Object3D();
  for (let batch of [skin, wings]) {
    batch.frustumCulled = false;
    batch.visible = false;
    scene.add(batch);
  }
  const dark = new T.Color(0x17212a),
    cape = new T.Color(0x34475b),
    ashGrey = new T.Color(0x6d7a80),
    boneWhite = new T.Color(0xbcb197),
    beak = new T.Color(0x9b702e),
    shine = new T.Color(0xffdc88),
    fur = new T.Color(0x594437),
    sable = new T.Color(0x876e53),
    rose = new T.Color(0xa56854);
  let bodies = 0,
    pinions = 0;
  function joint(x, y, z, w, h, d, rx, ry, rz) {
    part.position.set(x, y, z);
    part.scale.set(w, h, d);
    part.rotation.set(rx, ry, rz);
    part.updateMatrix();
    part.matrix.premultiply(pose.matrix);
  }
  function dot(color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    joint(x, y, z, w, h, d, rx, ry, rz);
    skin.setColorAt(bodies, color);
    skin.setMatrixAt(bodies++, part.matrix);
  }
  function refuge(x, z, rodent = false) {
    groups.push({
      x,
      z,
      rodent,
      phase: tau * random(),
      count: rodent ? 2 : lite ? 3 : 5,
      start: -100,
      dir: 0,
    });
  }
  // Families stay at road edges where there is room to land or retreat.
  refuge(-7.8, 59.5);
  refuge(-20, -21);
  refuge(3.7, 59.2, true);
  for (let x of roads)
    for (let z of lanes) {
      if (Math.abs(x) === 100 || Math.abs(z) === 100 || random() < 0.65)
        refuge(x - 1.4, z + 0.8, random() < 0.39);
    }
  for (let x of [-77, -36, 3, 42, 85]) {
    refuge(x, -126);
    refuge(x + 3, -178, true);
  }
  for (let [x, z] of [
    [-12, -101],
    [15, 59],
    [0, -117],
    [77, -233],
    [55, -249],
    [33, -188],
    [-31, -184],
    [134, -123],
    [177, -121],
    [216, -121],
    [224, -63],
    [186, -66],
    [163, -31],
  ])
    refuge(x, z);
  for (let [x, z] of [
    [-20, 40],
    [21, 41],
    [20, -7],
    [-62, -29],
    [-39, -100],
    [-70, -127],
    [75, -189],
    [128, -121],
    [185, -120],
    [207, -68],
  ])
    refuge(x, z, true);
  function flush(g, x, z) {
    if (time - g.start < (g.rodent ? 8 : 10)) return;
    g.dir = Math.atan2(g.x - x, g.z - z);
    g.start = time;
  }
  function startle(x, z) {
    for (let g of groups)
      if ((g.x - x) ** 2 + (g.z - z) ** 2 < 26 ** 2) flush(g, x, z);
  }
  function bird(g, j, t, near) {
    const a = g.phase + j * 2.39996;
    const offset = 0.43 + 0.32 * j;
    const age = t - g.start - j * 0.081;
    // A rising, banked loop, with staggered departure and a gliding return.
    const airborne = age > 0 && age < 8.2;
    const u = airborne ? age / 8.2 : 0,
      r = Math.sin(pi * u);
    const course = g.dir + 0.093 * Math.sin(a * 3);
    const side = r * (6 + j * 0.33) * Math.sin(pi * u),
      forward = (8 + j * 0.58) * Math.sin(tau * u);
    const y = r * (8.2 + j * 0.46) + 0.035 * Math.sin(t * 8 + a);
    const drift = 0.15 * Math.sin(t * 0.69 + a);
    const x =
      g.x +
      (offset + drift) * Math.cos(a) +
      forward * Math.sin(course) +
      side * Math.cos(course);
    const z =
      g.z +
      (offset + drift) * Math.sin(a) +
      forward * Math.cos(course) -
      side * Math.sin(course);
    const tilt = airborne
      ? Math.atan2(
          (6 + j * 0.33) * 0.5 * Math.sin(tau * u),
          (8 + j * 0.58) * Math.cos(tau * u),
        )
      : 0;
    const flap = airborne
      ? 0.16 + 0.88 * Math.sin(t * 28 + a) * (u > 0.61 && u < 0.86 ? 0.16 : 1)
      : 0;
    const peck = airborne ? 0 : Math.max(0, Math.cos(t * 4.1 + a)) ** 5;
    const idle = a + 0.29 * Math.sin(t * 1.8 + a);
    const gaze = Math.atan2(p.x - x, p.z - z) - idle;
    const wary =
      near && !hidden ? smooth((8 - Math.hypot(p.x - x, p.z - z)) * 0.22) : 0;
    const heading = airborne
      ? course + tilt
      : idle + wary * Math.atan2(Math.sin(gaze), Math.cos(gaze));
    const s = 0.87 + 0.067 * (j % 4);
    pose.position.set(x, 0.277 + y, z);
    pose.rotation.set(
      airborne ? -0.37 * Math.cos(pi * u) : peck * 0.41,
      heading,
      airborne ? 0.32 * r : 0,
      "YXZ",
    );
    pose.scale.setScalar(s);
    pose.updateMatrix();
    const pigeon = j % 4 === 1;
    dot(pigeon ? ashGrey : cape, 0, 0, 0, 0.129, 0.139, 0.247, -0.32);
    dot(
      pigeon ? cape : dark,
      0,
      0.115 - 0.033 * peck,
      0.17,
      0.115,
      0.12,
      0.122,
    );
    dot(beak, 0, 0.104 - 0.054 * peck, 0.295, 0.048, 0.033, 0.107, 0.21);
    dot(dark, 0, -0.022, -0.237, 0.109, 0.036, 0.195, 0.07);
    for (let sign = -1; sign <= 1; sign += 2) {
      if (near)
        dot(
          shine,
          sign * 0.086,
          0.143 - 0.039 * peck,
          0.229,
          0.018,
          0.017,
          0.017,
        );
      if (airborne) {
        joint(
          0.074 * sign,
          0.024,
          0,
          1,
          1,
          1,
          0,
          0,
          sign > 0 ? flap : pi - flap,
        );
        wings.setMatrixAt(pinions++, part.matrix);
      } else {
        dot(
          pigeon ? boneWhite : dark,
          0.101 * sign,
          0.022,
          -0.055,
          0.045,
          0.089,
          0.202,
          -0.29,
        );
        if (near)
          dot(beak, sign * 0.055, -0.162, 0.002, 0.019, 0.132, 0.023, 0.14);
      }
    }
  }
  function rat(g, j, t, near) {
    const a = g.phase + 3.28 * j,
      age = t - g.start - j * 0.13;
    const flee = age > 0 && age < 6;
    const advance = flee
      ? smooth(age / 1.13) * (1 - smooth((age - 4.35) / 1.65))
      : 0;
    if (flee && age > 1.28 && age < 4.27) return;
    const stride = flee ? 1 : 0.17 + 0.83 * smooth(Math.cos(t * 1.5 + a));
    const dx = Math.cos(a) * 0.58 + Math.sin(t * 0.87 + a) * 0.66;
    const dz = Math.sin(a) * 0.41 + 0.36 * Math.cos(t * 1.02 + a);
    const approach = age > 4;
    const x = g.x + dx + advance * Math.sin(g.dir) * 2.68;
    const z = g.z + dz + advance * Math.cos(g.dir) * 2.68;
    const turn = flee
      ? g.dir + (approach ? pi : 0)
      : Math.atan2(
          0.574 * Math.cos(t * 0.87 + a),
          -0.367 * Math.sin(t * 1.02 + a),
        );
    const hop = Math.sin(t * (flee ? 31 : 17) + a);
    const s =
      (j ? 0.97 : 1.21) * (flee ? 1 - smooth((advance - 0.88) / 0.12) : 1);
    if (s < 0.03) return;
    pose.position.set(x, 0.143 + 0.027 * hop * stride, z);
    pose.rotation.set(-0.134 * hop * stride, turn, 0.066 * hop, "YXZ");
    pose.scale.setScalar(s);
    pose.updateMatrix();
    dot(j ? sable : fur, 0, 0, 0, 0.119, 0.138, 0.251);
    dot(fur, 0, 0.009, 0.212, 0.091, 0.085, 0.145, 0.17);
    dot(rose, 0, -0.006, 0.347, 0.028, 0.022, 0.029);
    for (let sign = -1; sign <= 1; sign += 2) {
      dot(rose, sign * 0.065, 0.093, 0.18, 0.044, 0.047, 0.021, -0.48);
      if (near) {
        dot(shine, 0.064 * sign, 0.041, 0.283, 0.014, 0.014, 0.014);
        for (let k = -1; k <= 1; k += 2)
          dot(
            rose,
            0.074 * sign,
            -0.104,
            k * 0.123 + 0.042 * hop * k * sign,
            0.033,
            0.037,
            0.064,
          );
      }
    }
    let x0 = 0;
    for (let i = 0; i < 4; i++) {
      let x1 = (i + 1) * 0.022 * Math.sin(i * 1.14 - t * 6 + a);
      dot(
        rose,
        (x1 + x0) * 0.5,
        -0.076 - 0.011 * i,
        -0.194 - 0.094 * i,
        0.018 - i * 0.002,
        0.017 - i * 0.002,
        Math.hypot(x1 - x0, 0.094) * 0.66,
        0,
        Math.atan2(x0 - x1, 0.094),
      );
      x0 = x1;
    }
  }
  // Sample actual grass clumps, including smaller planted areas outside the grid.
  const transform = new T.Matrix4();
  if (typeof parkDetail !== "undefined")
    for (const cell of parkDetail.cells) {
      for (let j = 0; j < cell.full; j += 86) {
        cell.mesh.getMatrixAt(j, transform);
        const m = transform.elements;
        colonies.push({
          x: m[12],
          z: m[14],
          y: m[13] + m[5] + 0.21,
          a: random() * tau,
        });
      }
    }
  const glints = lite ? 72 : 150;
  const coord = new T.Float32BufferAttribute(new Float32Array(glints * 3), 3);
  const tint = new T.Float32BufferAttribute(new Float32Array(glints * 3), 3);
  const dots = new T.BufferGeometry();
  dots.setAttribute("position", coord);
  dots.setAttribute("color", tint);
  const spark = texture(32, 32, (c) => {
    const fade = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    fade.addColorStop(0, "#fff");
    fade.addColorStop(0.14, "#ffffcf");
    fade.addColorStop(0.26, "rgba(231,250,151,.48)");
    fade.addColorStop(0.54, "rgba(196,255,140,.18)");
    fade.addColorStop(1, "rgba(191,255,127,0)");
    c.fillStyle = fade;
    c.fillRect(0, 0, 32, 32);
  });
  const lights = new T.Points(
    dots,
    new T.PointsMaterial({
      map: spark,
      size: 0.32,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  lights.frustumCulled = false;
  lights.visible = false;
  scene.add(lights);
  function nightBugs(t, eye) {
    let k = 0;
    for (let b of colonies) {
      const d = (eye.x - b.x) ** 2 + (eye.z - b.z) ** 2;
      if (d > 625) continue;
      const fade = smooth((625 - d) / 336) * smooth(d / 9);
      const pulse = 0.13 + 0.87 * (0.5 + 0.5 * Math.sin(2 * t + b.a)) ** 3;
      for (let j = 0; j < 3; j++) {
        const f = b.a + j * 2.39996;
        const glow = fade * pulse * (0.56 + 0.44 * Math.cos(f + 1.7 * t));
        coord.setXYZ(
          k,
          b.x + 1.12 * Math.cos(0.61 * t + f) + 0.19 * Math.sin(t * 3.7 + f),
          b.y +
            0.33 +
            0.37 * Math.sin(1.47 * t + f) +
            0.091 * Math.cos(t * 4.1 - f),
          b.z + 1.23 * Math.sin(0.49 * t + f),
        );
        tint.setXYZ(k, glow * 0.92, glow, glow * 0.34);
        if (++k >= glints) break;
      }
      if (k >= glints) break;
    }
    if (!k) return;
    lights.visible = true;
    dots.setDrawRange(0, k);
    coord.needsUpdate = tint.needsUpdate = true;
  }
  let previous = null,
    stamp = -10,
    lastUV = 0;
  function frame(_clock, menu) {
    lights.visible = skin.visible = wings.visible = false;
    if (menu || mode !== "play" || death || cam.position.y < -0.25) return;
    const eye = cam.position;
    if (run !== previous || stamp > time) {
      for (let g of groups) g.start = -100;
      previous = run;
      lastUV = 0;
    }
    stamp = time;
    if (uvLightUntil > time && uvLightUntil !== lastUV) {
      lastUV = uvLightUntil;
      startle(p.x, p.z);
    }
    const chapter = campaignNight();
    if (chapter !== -2 && chapter !== 0)
      nightBugs(reduce ? time * 0.52 : time, eye);
    const sprint = survivalNoise() > 0.8;
    const birdRange = sprint ? 13 : field17.stance ? 1.3 : 2.45,
      ratRange = sprint ? 8 : field17.stance ? 1.3 : 3.3;
    bodies = pinions = 0;
    // Reserve room for the nearest families first; distance is squared.
    for (let g of groups) g.dist = (g.x - eye.x) ** 2 + (g.z - eye.z) ** 2;
    for (let pass = 0; pass < 2; pass++)
      for (let g of groups) {
        const d = g.dist;
        if (
          d > (g.rodent ? 16 : lite ? 24 : 29) ** 2 ||
          (pass === 0 ? d >= 121 : d < 121)
        )
          continue;
        const close2 = (p.x - g.x) ** 2 + (p.z - g.z) ** 2;
        const radius = g.rodent ? ratRange : birdRange;
        if (!hidden && close2 < radius * radius) flush(g, p.x, p.z);
        if (
          active &&
          !enclosure &&
          !hidden &&
          (hunter.x - g.x) ** 2 + (hunter.z - g.z) ** 2 < 28
        )
          flush(g, hunter.x, hunter.z);
        const near = d < 144;
        if (
          bodies + (g.rodent ? 15 : 10) * g.count > limit ||
          (!g.rodent && pinions + g.count * 2 > 64)
        )
          continue;
        for (let j = 0; j < g.count; j++) {
          if (g.rodent) rat(g, j, time, near);
          else bird(g, j, time, near);
        }
      }
    if (bodies) {
      skin.visible = true;
      skin.count = bodies;
      skin.instanceMatrix.needsUpdate = skin.instanceColor.needsUpdate = true;
    }
    if (pinions) {
      wings.visible = true;
      wings.count = pinions;
      wings.instanceMatrix.needsUpdate = true;
    }
  }
  return { frame, startle };
})();
function wildlifeFrame(t, menu) {
  wildlife.frame(t, menu);
}
function wildlifeStartle(x, z) {
  wildlife.startle(x, z);
}
