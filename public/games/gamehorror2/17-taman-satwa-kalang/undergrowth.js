"use strict";
// One reusable fern patch, bent grass and litter mesh. Draw only nearby cells.
// Instance transforms are rebuilt on crossing a 4 m boundary, never per blade.
const verge17 = (() => {
  let state = 0x114756;
  const rnd = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const points = [],
    colors = [],
    uv = [],
    tris = [];
  function push(x, y, z, c, k) {
    points.push(x, y, z);
    colors.push(c[0] * k, c[1] * k, c[2] * k);
    uv.push(x, z);
    return points.length / 3 - 1;
  }
  function blade(x, z, a, h, w, d, c, arch) {
    const u = Math.cos(a),
      v = Math.sin(a),
      id = points.length / 3;
    for (const t of [0, 0.38, 0.78, 1]) {
      const m = t === 0 ? 0.16 : t === 1 ? 0.018 : 1 - t * 0.49,
        height = h * (t + arch * Math.sin(pi * t)),
        drift = d * t * t,
        k = 0.17 + t * 0.86;
      push(x + drift * u - w * m * v, height, z + drift * v + w * m * u, c, k);
      push(
        x + drift * u + w * m * v,
        height + 0.01 * m,
        z + drift * v - w * m * u,
        c,
        k * 0.7,
      );
    }
    for (let i = id; i < id + 6; i += 2)
      tris.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
  }
  for (let i = 0; i < 16; i++) {
    const a = 6.28 * rnd(),
      h = 0.11 + rnd() * 0.57;
    blade(
      0.23 * rnd() - 0.1,
      0.28 * rnd() - 0.14,
      a,
      h,
      0.009 + rnd() * 0.016,
      0.095 + rnd() * 0.24,
      i % 4 ? [0.14, 0.205, 0.056] : [0.37, 0.235, 0.082],
      0.14,
    );
  }
  for (let i = 0; i < 6; i++) {
    const a = i * 2.399,
      dx = Math.cos(a),
      dz = Math.sin(a);
    for (let j = 1; j < 6; j++) {
      const t = j * 0.16,
        l = 0.13 * (1 - t * 0.73),
        w = l * 0.28,
        x = dx * t * 0.54,
        z = dz * t * 0.54,
        h = 0.33 * Math.sin(t * 2.85) + 0.05 * t;
      for (const side of [-1, 1]) {
        const c = [0.11, 0.19, 0.055];
        const id = push(x, h, z, c, 0.28);
        push(
          x - dz * l * 0.62 * side,
          h + 0.01,
          z + dx * l * 0.62 * side,
          c,
          0.7,
        );
        push(
          x - dz * l * 0.5 * side + dx * w * 2,
          h + 0.025,
          z + dx * l * 0.5 * side + dz * w * 2,
          c,
          0.98,
        );
        push(
          x - dz * l * side + dx * 0.075,
          h - 0.018,
          z + dx * l * side + dz * 0.075,
          c,
          0.78,
        );
        tris.push(id, id + 1, id + 2, id + 1, id + 2, id + 3);
      }
    }
    for (let i = 0; i <= 5; i++) {
      const t = i * 0.16,
        c = [0.13, 0.19, 0.048],
        v = 0.33 * Math.sin(t * 2.85) + 0.05 * t;
      const id = push(
        dx * t * 0.54 - dz * 0.004,
        v,
        dz * t * 0.54 + dx * 0.004,
        c,
        0.74,
      );
      push(dx * t * 0.54 + dz * 0.004, v, dz * t * 0.54 - dx * 0.004, c, 0.82);
      if (i) tris.push(id - 2, id - 1, id, id - 1, id + 1, id);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(tris);
  geo.computeVertexNormals();
  const mat = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  mat.onBeforeCompile = (s) => {
    s.uniforms.vTime = windClock;
    s.uniforms.vHunter = hunterFoot;
    s.vertexShader =
      "uniform float vTime; uniform vec3 vHunter;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        `
      vec4 stem=instanceMatrix*vec4(transformed,1.);
      vec2 q=stem.xz-cameraPosition.xz;
      vec2 m=stem.xz-vHunter.xz;
      if(dot(m,m)<dot(q,q))q=m;
      float push=1.-smoothstep(.01,.86,length(q));
      stem.xz+=position.y*(vec2(.1,.03)*sin(vTime+dot(stem.xz,vec2(.7,.41)))+q*push*2.);
      stem.y*=1.-.72*push;
      vec4 mvPosition=modelViewMatrix*stem;
      gl_Position=projectionMatrix*mvPosition;
    `,
      );
  };
  const plants = new T.InstancedMesh(geo, mat, 110);
  plants.frustumCulled = false;
  plants.visible = false;
  scene.add(plants);
  const patches = [],
    obj = new T.Object3D();
  const add = (x, z, k) => {
    obj.position.set(x, 0, z);
    obj.rotation.y = rnd() * pi * 2;
    obj.scale.set(k, k * (0.68 + rnd() * 0.6), k);
    obj.updateMatrix();
    patches.push({ x, z, mat: obj.matrix.clone() });
  };
  for (const b of pens.values()) {
    for (let side of [-1, 1]) {
      for (let i = 0; i < 39; i++) {
        const u = -16 + rnd() * 32;
        if (Math.abs(u + 5) > 1.89)
          add(b.x + u, b.z + side * (15.5 + 1.65 * rnd()), 0.5 + rnd() * 0.91);
        if (i % 2 === 0)
          add(b.x + side * (12 + rnd() * 4.78), b.z + u, 1 + rnd() * 1.7);
      }
      for (let j = 0; j < 12; j++) {
        add(
          b.x - 5 + (j % 2 ? -1 : 1) * (1.95 + 0.74 * rnd()),
          b.z + side * (16 + 0.86 * rnd()),
          0.42 + 0.84 * rnd(),
        );
        if (!b.wet)
          add(
            b.x - 5 + (j % 2 ? -1 : 1) * (2.4 + rnd() * 5.9),
            b.z + side * (2 + rnd() * 13),
            0.36 + 0.67 * rnd(),
          );
      }
    }
  }
  let key = "";
  function frame() {
    plants.visible =
      mode !== "title" &&
      config.grade > 0 &&
      Math.abs(cam.position.x) < 126 &&
      Math.abs(cam.position.z) < 116;
    if (!plants.visible) return;
    const x = Math.round(cam.position.x / 4) * 4,
      z = Math.round(cam.position.z / 4) * 4;
    const yawBin = Math.round(cam.rotation.y * 4);
    const cell = x + "." + z + "." + config.grade + "." + yawBin;
    const fx = -Math.sin(yawBin / 4),
      fz = -Math.cos(yawBin / 4);
    if (key === cell) return;
    key = cell;
    const radius = [0, 10, 16, 21][config.grade],
      limit = [0, 17, 44, 78][config.grade];
    const near = patches.filter((a) => {
      const dx = a.x - x,
        dz = a.z - z;
      return dx * dx + dz * dz < radius * radius && dx * fx + dz * fz > -3.2;
    });
    near.sort(
      (a, b) =>
        (a.x - x) ** 2 + (a.z - z) ** 2 - (b.x - x) ** 2 - (b.z - z) ** 2,
    );
    plants.count = Math.min(near.length, limit);
    for (let i = 0; i < plants.count; i++) plants.setMatrixAt(i, near[i].mat);
    plants.instanceMatrix.needsUpdate = true;
  }
  frame.plants=plants;
  return frame;
})();
