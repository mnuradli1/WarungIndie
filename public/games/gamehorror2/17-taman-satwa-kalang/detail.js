"use strict";
// Vegetation grows in 32 m patches. Per-blade deformation stays entirely on the GPU.
const parkDetail = { cells: [], gust: { value: 0 }, foot: { value: null } };
function buildDetail() {
  const saved = seed;
  seed = 553117;
  const steel = 0x485657,
    rust = 0x664033,
    pale = 0xc3a775,
    paint = 0x27504d;
  const cells = new Map(),
    grassTint = [0x869849, 0x849558, 0x678752, 0x96a963, 0x608350, 0x9a894d];
  function bush(x, z, h, y = 0.005, scale = 1) {
    const a = Math.floor(x / 32),
      b = Math.floor(z / 32),
      k = 64 * b + a;
    if (!cells.has(k))
      cells.set(k, { x: a * 32 + 16, z: b * 32 + 16, plants: [] });
    cells
      .get(k)
      .plants.push([
        x,
        y,
        z,
        h,
        scale,
        grassTint[(rand() * grassTint.length) | 0],
      ]);
  }
  function verge(x, z, length, vertical, scale = 1) {
    for (let i = 0; i < length * 2.9; i++) {
      const l = rand() * length,
        depth = rand() ** 2 * 1.5,
        d = depth + 0.08;
      const f =
        (1.02 - 0.52 * depth) *
        (0.6 + 0.32 * Math.sin(l * 1.2) + 0.17 * Math.sin(l * 0.6));
      bush(
        x + (vertical ? d : l),
        z + (vertical ? l : d),
        (0.13 + between(0.23, 0.92) * f) * scale,
      );
    }
  }
  // Enclosure fencing, safety curbs, street gutters and untrimmed habitat edges.
  for (let pen of pens.values()) {
    const { x, z, id } = pen;
    for (let s of [-1, 1]) {
      const Z = z + s * 16,
        X = x + s * 16;
      for (let i = 0; i < 100; i++) {
        const off = between(-15.9, 15.9),
          gap = rand() ** 2 * 1.65 + 0.15;
        const h =
          (1.23 - gap * 0.51) *
          (0.43 + 0.2 * Math.sin(off * 1.46) + rand() * 0.38);
        bush(X + s * gap, z + off, h);
        if (off < -7.1 || off > -2.9) bush(x + off, Z + s * gap, h);
        bush(x + s * between(10.7, 15.92), z + off, h * 1.8, 0.108, 1.24);
        if (!pen.wet && i < 47 && Math.abs(off) > 3)
          bush(x + off * 0.72, Z - s * between(0.22, 3), h * 0.61, 0.108);
      }
      box(0x46433a, X, 0.146, z, 0.39, 0.28, 32);
      for (let [dx, w] of [
        [-11.5, 9],
        [6.5, 19],
      ]) {
        box(0x534f45, x + dx, 0.19, Z, w, 0.38, 0.48);
        box(0x292e2e, x + dx, 0.397, Z, w, 0.09, 0.54);
        for (let j = -w / 2 + 1; j < w / 2; j += 3.5) {
          const tx = x + dx + j;
          box(steel, tx, 1.91, Z, 0.166, 3.1, 0.176);
          box(rust, tx, 2.79, Z, 0.22, 0.24, 0.225);
        }
      }
      // Canopies keep the opening and two existing name plates unobstructed.
      let g = x - 5;
      const trim = [1, 13, 17].includes(id)
        ? 0x554559
        : pen.wet
          ? 0x2b5662
          : id === 7
            ? 0x26534a
            : 0x613b2a;
      for (let k of [-1, 1]) {
        let xx = g + k * 2.08;
        box(steel, xx, 0.36, Z, 0.59, 0.72, 0.78);
        box(iron, xx, 0.78, Z, 0.64, 0.12, 0.81);
        box(rust, xx, 2.73, Z, 0.48, 0.15, 0.61);
        box(pale, xx, 4.21, Z, 0.61, 0.17, 0.85);
        box(steel, xx, 3.16, Z + s * 0.62, 0.123, 1.47, 0.135, s * 0.89);
        box(steel, xx, 3.74, Z + s * 0.52, 0.15, 0.12, 2.53);
        box(iron, xx, 3.76, Z + 1.68 * s, 0.211, 0.236, 0.21);
        box("#dca360", xx, 3.61, Z + 1.68 * s, 0.168, 0.07, 0.16);
      }
      box(trim, g, 4.27, Z + s * 0.57, 5.92, 0.165, 2.91, s * 0.13);
      for (let r = 0; r < 17; r++)
        box(
          r % 4 ? trim : rust,
          g + (r - 8) * 0.35,
          4.366,
          Z + s * 0.57,
          0.062,
          0.09,
          2.94,
          s * 0.13,
        );
      box(iron, g, 4.14, Z + 1.99 * s, 6.06, 0.244, 0.18);
      box(pale, g, 4.02, Z + 2.07 * s, 5.95, 0.052, 0.044);
      box(iron, g, 4.52, Z - s * 0.88, 6.06, 0.19, 0.19);
      // Broken paint and aged yellow safety markings across the threshold.
      for (let j = 0; j < 9; j++) {
        if (rand() < 0.08) continue;
        box(
          j % 3 ? 0xae8754 : 0x856b46,
          g + (j - 4) * 0.39,
          0.013,
          Z + s * 1.48,
          0.21,
          0.02,
          between(0.4, 0.87),
          0,
          s * 0.46,
        );
      }
      // Overhead insulators and sagging supply line return to the steel post.
      for (let k of [-1, 1]) {
        const pos = (i) => [
          g + k * (2.5 + i * (k > 0 ? 2.75 : 1.3)),
          4.33 - i * 0.14 - 0.72 * Math.sin((i * pi) / 5),
          Z - 0.28 * s,
        ];
        for (let i = 0; i < 5; i++) limb(iron, pos(i), pos(i + 1), 0.036);
        box(steel, pos(5)[0], 1.86, Z - s * 0.28, 0.141, 3.72, 0.153);
      }
    }
  }
  {
    verge(-107, 67, 211, false, 0.93);
    for (let s of [-1, 1]) verge(106 * s, -106, 166, true, 0.89);
    verge(120, -161, 123, false);
    verge(112, -21, 130, false);
    verge(244, -163, 144, true);
    verge(-105, -274, 208, false, 1.1);
    verge(-105, -166, 208, false, 0.85);
    verge(-104, -184, 208, false, 0.69);
  }
  for (let x of [115, 149, 183, 213, 241])
    for (let z of [-151, -103, -61]) {
      verge(x, z, 22, true, 0.97);
    }

  // Porcelain fuse grips, exposed terminals, rain hoods and a caged emergency beacon.
  for (let { x, z } of relays) {
    const s = z === -97 ? -1 : 1;
    box(0x41433c, x, 0.13, z, 1.44, 0.26, 0.81);
    box(0x394244, x, 2.17, z, 1.34, 0.09, 0.77);
    box(iron, x, 2.61, z, 0.55, 0.055, 0.51);
    for (let a of [-1, 1]) {
      for (let b of [-1, 1])
        box(steel, x + 0.185 * a, 2.39, z + b * 0.17, 0.031, 0.4, 0.032);
      box(steel, x + 0.553 * a, 1.27, z + s * 0.282, 0.065, 1.11, 0.1);
      for (let h of [0.84, 1.65])
        box(pale, x + 0.43 * a, h, z + s * 0.317, 0.048, 0.055, 0.05);
    }
    for (let k = -1; k <= 1; k++) {
      const xx = x + 0.253 * k;
      box(steel, xx, 0.55, z + s * 0.3, 0.074, 0.45, 0.089);
      box(pale, xx, 0.744, z + s * 0.313, 0.13, 0.092, 0.12);
      box(0x98613d, xx, 1.18, z + s * 0.397, 0.098, 0.33, 0.115, -s * 0.33);
      box(0xdacdb2, xx, 1.046, z + s * 0.47, 0.186, 0.082, 0.109);
      box(0x352823, xx, 1.56, z + s * 0.318, 0.132, 0.116, 0.105);
    }
  }
  architecturalLayers(bush);
  bladeMesh(cells);
  seed = saved;
}
function detailFrame(t, menu) {
  const art = parkDetail;
  if (!art.foot.value) return;
  art.gust.value = reduce ? 0 : t * 1.63;
  art.foot.value.copy(hunterFoot.value);
  const { x, z } = cam.position;
  const range = [22, 28, 36, 45][config.grade] || 32;
  for (let cell of art.cells) {
    const dx = Math.max(0, Math.abs(cell.x - x) - 16),
      dz = Math.max(0, Math.abs(cell.z - z) - 16),
      d = dx * dx + dz * dz;
    cell.mesh.visible = d < range * range;
    if (cell.mesh.visible)
      cell.mesh.count = d > (compactGPU ? 169 : 400) ? cell.far : cell.full;
  }
}

function bladeMesh(cells) {
  const art = parkDetail,
    geo = new T.BufferGeometry(),
    verts = [],
    rgb = [],
    indices = [];
  // Curved, folded leaves with a brighter sunlit edge and dark root shadows.
  const count = compactGPU ? 6 : 11;
  for (let j = 0; j < count; j++) {
    const angle = j * 2.39996,
      ax = Math.cos(angle),
      az = Math.sin(angle),
      r = between(0.044, 0.19),
      w = between(0.023, 0.057);
    const lean = between(0.1, 0.57),
      h = between(0.69, 1.23) - lean * 0.44;
    const col = between(0.72, 1.14);
    function leafPoint(offset, y, width, q) {
      verts.push(
        ax * (offset + r) - az * width,
        y,
        az * (offset + r) + ax * width,
      );
      rgb.push(q * col, q * col * 0.97, q * col * 0.91);
    }
    const k = verts.length / 3;
    leafPoint(0, 0, -w * 0.72, 0.09);
    leafPoint(0, 0, w * 0.72, 0.11);
    leafPoint(lean * 0.3, h * 0.56, -w, 0.59);
    leafPoint(lean * 0.3, h * 0.56, w, 0.83);
    leafPoint(lean, h, 0, 1.24);
    indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4);
  }
  geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mat = new T.MeshLambertMaterial({
    side: T.DoubleSide,
    vertexColors: true,
  });
  art.foot.value = new T.Vector3(500, 0, 500);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.dGust = art.gust;
    shader.uniforms.dFoot = art.foot;
    shader.vertexShader =
      "uniform float dGust; uniform vec3 dFoot;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
 vec3 transformed=position;
 vec2 root=instanceMatrix[3].xz;
 float phase=dGust+dot(root, vec2(.7,.35));
 vec2 delta=root-dFoot.xz;
 float trample=1.-smoothstep(.06,3.5,dot(delta,delta));
 float weight=position.y*position.y;
 vec2 motion=vec2(.16,.047)*sin(phase)*(.64+.35*sin(phase*1.7))+trample*delta*.88;
 transformed.x+=weight*dot(motion,instanceMatrix[0].xz);
 transformed.z+=weight*dot(motion,instanceMatrix[2].xz);
 transformed.y*=1.-trample*.65;
 `,
      );
  };
  const cursor = new T.Object3D(),
    col = new T.Color();
  for (let cell of cells.values()) {
    let plants = cell.plants;
    const mesh = new T.InstancedMesh(geo, mat, plants.length);
    plants.sort((a, b) => b[3] - a[3]);
    let i = 0;
    for (let [x, y, z, h, scale, color] of plants) {
      cursor.position.set(x, y, z);
      cursor.rotation.y = rand() * pi * 2;
      cursor.scale.set((0.49 + h * 0.55) * scale, h, (0.49 + h * 0.55) * scale);
      cursor.updateMatrix();
      mesh.setMatrixAt(i, cursor.matrix);
      mesh.setColorAt(i++, col.setHex(color));
    }
    mesh.computeBoundingSphere();
    mesh.matrixAutoUpdate = false;
    mesh.receiveShadow = false;
    scene.add(mesh);
    art.cells.push({
      mesh,
      x: cell.x,
      z: cell.z,
      full: i,
      far: Math.ceil(i * (compactGPU ? 0.24 : 0.34)),
    });
  }
}

function architecturalLayers(bush) {
  const metal = 0x455151,
    clay = 0x833b2a,
    peel = 0x846847;
  // Service buildings share a fitted kit of damp masonry, roof trim, suspended gutters, piping, vents and boarded transoms.
  const sites = [
    [-32, -206, 32, 20, 4.2],
    [4, -206, 18, 20, 4.2],
    [35, -206, 24, 20, 4.2],
    [-31, -254, 32, 22, 4.2],
    [0, -80, 32, 32, 4.5],
    [0, 0, 32, 32, 6],
  ];
  for (let id of [1, 5, 8, 9]) {
    const { x, z, w, d } = frontierSpots[id];
    sites.push([x, z, w, d, 4.5]);
  }
  for (let [x, z, w, d, h] of sites) {
    const wing = x === 0;
    const accent = x > 120 ? 0x345150 : x < 0 ? clay : peel;
    for (let s of [-1, 1]) {
      const X = x + s * (w * 0.5 + (wing ? 0.04 : 0.24)),
        Z = z + s * (d * 0.5 + (wing ? 0.04 : 0.24));
      box(accent, x, h + 0.21, Z + s * 0.55, w + 1.84, 0.26, 0.25);
      box(iron, x, h - 0.07, Z + s * 0.48, w + 1.87, 0.13, 0.42);
      for (let k of [-1, 1]) {
        const mx = x + k * (w / 2 - 0.61),
          size = w / 2 - 3.12;
        box(metal, mx, h * 0.48, Z + s * 0.18, 0.175, h * 0.96, 0.174);
        for (let t of [0.12, 0.51, 0.84])
          box(iron, mx, h * t, Z + s * 0.18, 0.26, 0.11, 0.24);
        const xx = x + k * (size * 0.5 + 3.1);
        box(0x383f3c, xx, 0.36, Z, size, 0.71, 0.31);
        box(accent, xx, 0.77, Z, size, 0.13, 0.34);
        for (let j = 0; j < 16; j++)
          bush(
            x + k * between(3.9, w / 2),
            Z + s * between(0.39, 1.42),
            between(0.16, 0.67),
          );
        for (let j = 0; j < 30; j++) {
          const streak = between(0.14, 1.97);
          box(
            j % 3 ? 0x484438 : 0x343a36,
            x + k * between(3.5, w / 2),
            h - streak * 0.5,
            Z,
            between(0.024, 0.19),
            streak,
            0.053,
          );
        }
        // Battered ventilation screens and bolted corner covers.
        const vx = x + k * (w / 2 - 2.38);
        box(iron, vx, 2.41, Z + s * 0.11, 1.82, 1.54, 0.201);
        for (let j = 0; j < 8; j++)
          box(
            metal,
            vx,
            1.82 + 0.164 * j,
            Z + s * 0.24,
            1.68,
            0.085,
            0.21,
            s * 0.41,
          );
        box(peel, vx, 3.22, Z + s * 0.29, 2.1, 0.074, 0.65, s * 0.23);
      }
      // Main clinic has lateral entrances. Preserve both thresholds.
      for (let k of [-1, 1]) {
        const pz = z + k * (d * 0.29);
        box(0x20252a, X, 2.32, pz, 0.18, 1.93, 4.96);
        for (let j = -2; j <= 2; j++)
          box(
            j == -1 && s === 1 ? "#945633" : 0x2b3d40,
            X + s * 0.11,
            2.32,
            pz + j * 0.94,
            0.06,
            1.61,
            0.85,
          );
        box(iron, X + s * 0.15, 2.46, pz, 0.08, 0.075, 4.92);
        box(0x777061, X + s * 0.1, 1.33, pz, 0.57, 0.11, 5.18);
        if (s === 1 || x === 35)
          for (let j = -1; j <= 1; j++)
            box(
              0x654634,
              X + s * 0.23,
              2.23 + j * 0.34,
              pz,
              0.105,
              0.2,
              5.13,
              0.12 + j * 0.122,
            );
        for (let j = 0; j < 31; j++)
          bush(
            X + s * between(0.4, 1.53),
            z + k * between(3.4, d / 2),
            between(0.18, 0.97),
          );
      }
      const tx = x + s * w * 0.32;
      box(metal, tx, h + 0.9, z, 3.36, 1.41, 2.31);
      for (let k of [-1, 1])
        for (let j = 0; j < 6; j++)
          box(iron, tx, h + 0.49 + j * 0.17, z + k * 1.17, 2.99, 0.07, 0.11);
      box(iron, tx, h + 1.64, z, 3.58, 0.14, 2.5);
    }
  }
  // Exposed tiled ridge and stepped capitals at the southern ticket gate.
  for (let s of [-1, 1]) {
    const x = 5 * s;
    box(0x66594b, x, 0.56, 67, 1.41, 1.12, 1.41);
    for (let y of [1.17, 1.31, 4.54, 4.78, 6.36])
      box(peel, x, y, 67, 1.36, 0.09, 1.34);
    box(0x2c3735, x, 2.95, 66.46, 0.68, 2.81, 0.12);
    for (let j = 0; j < 5; j++)
      box(
        0xa78a4d,
        x,
        1.91 + j * 0.46,
        66.36,
        0.21,
        0.21,
        0.11,
        0,
        0,
        pi * 0.25,
      );
    box(clay, 0, 6.89, 67 + 0.89 * s, 13.65, 0.21, 2.2, s * 0.42);
    for (let j = -26; j <= 26; j++)
      box(
        j % 3 ? 0x68342b : 0x964636,
        j * 0.254,
        7.035,
        67 + s * 0.89,
        0.082,
        0.123,
        2.24,
        s * 0.42,
      );
    box(0x341d18, 0, 6.5, 67 + s * 1.91, 13.86, 0.2, 0.15);
  }
  box(iron, 0, 7.56, 67, 14.19, 0.28, 0.38);
}
