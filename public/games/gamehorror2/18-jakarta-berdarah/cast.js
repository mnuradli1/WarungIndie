"use strict";
// Six costumes share one generated sheet, a single geometry per costume/LOD,
// and one skinned draw per person. Face paint coordinates are in millimetres.
let castMaterial;
const castMeshes = new Map();
function makeCastMaterial() {
  const map = texture(1024, 1024, (c) => {
    let seed = 291;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    function oval(x, y, w, h, col, rot = 0) {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, w, h, rot, 0, PI * 2);
      c.fill();
    }
    function shade(x, y, w, h, col) {
      c.save();
      c.translate(x, y);
      c.scale(w, h);
      const g = c.createRadialGradient(0, 0, 0.02, 0, 0, 1);
      g.addColorStop(0, col);
      g.addColorStop(1, col.slice(0, 7) + "00");
      oval(0, 0, 1, 1, g);
      c.restore();
    }
    function line(p, col, w) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(...p.slice(0, 2));
      c.bezierCurveTo(...p.slice(2));
      c.stroke();
    }
    for (let id = 0; id < 6; id++) {
      const male = id === 0 || id === 3,
        older = id === 4;
      c.save();
      c.translate(320 * (id % 3), 384 * Math.floor(id / 3));
      c.fillStyle = ["#a96e50", "#c68b69", "#ac7054", "#aa7152", "#ac7458", "#c08869"][id];
      c.fillRect(0, 0, 320, 384);
      c.beginPath();
      c.rect(0, 0, 320, 384);
      c.clip();
      c.translate(160, 186);
      c.scale(1.6, 1.32);
      shade(0, -45, 75, 60, "#ffd5a955");
      shade(0, 109, 74, 26, "#371919c1");
      if (male) shade(0, 83, 74, 45, "#251d1bb8");
      for (let s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        shade(82, 15, 29, 117, "#401e1fac");
        shade(47, 24, 32, 24, "#b449356f");
        shade(44, 19, 20, 9, "#ffd6ad6c");
        shade(34, 1, 32, 20, "#2c1518d4");
        shade(31, 8, 20, 12, "#482131a3");
        shade(13, 16, 10, 22, "#5f271c84");
        line([16, 2, 25, -10, 40, -11, 49, -3], "#401a1aa3", 1.2);
        line([18, 5, 31, 16, 46, 9, 51, 3], "#581e1f65", 1);
        c.save();
        c.beginPath();
        c.moveTo(17, 1);
        c.bezierCurveTo(27, -9, 41, -7, 49, -2);
        c.bezierCurveTo(39, 6, 27, 6, 17, 1);
        c.clip();
        c.fillStyle = "#c5ae92";
        c.fillRect(13, -10, 43, 20);
        oval(32, 0, 6.4, 6.6, "#170e0c");
        oval(32, 0.6, 5.1, 5.2, "#5c3920");
        oval(32, 0, 3.6, 4, "#110d0e");
        shade(34, -5, 27, 8, "#231014ee");
        oval(32 - 2 * s, -1.5, 1.14, 1.04, "#ffeccc");
        oval(33 + 3 * s, 0.3, 0.48, 0.49, "#fff0df");
        c.restore();
        line([16, 2, 27, -9, 41, -7, 51, -2], "#241517", male ? 1.45 : 2.1);
        line([18, 2, 30, 7, 41, 5, 49, -2], "#532426ca", 0.73);
        line([23, 5, 32, 8, 39, 6, 46, 2], "#ffe1c079", 0.63);
        for (let i = 0; i < 30; i++) {
          const a = rand() * 6,
            lift = male ? 4 : 0;
          line(
            [
              14 + rand() * 9,
              -14 + a + lift,
              29,
              -18 - a + lift,
              42,
              -20 - a + lift,
              56 + rand() * 4,
              -11 + lift,
            ],
            "#24161555",
            0.65 + rand() * 0.68,
          );
        }
        shade(9, 35, 9, 6, "#472218c7");
        oval(8.5, 35, 4.3, 1.8, "#371715", -0.29);
        shade(11, 30, 7, 4, "#ffcda688");
        line([14, 32, 17, 38, 26, 43, 29, 57], "#77322465", 1.3);
        if (older)
          for (let i = 0; i < 4; i++)
            line([25, 13 + i * 2, 41, 15 + i * 3, 47, 7 + i, 54, 6 + i], "#381d1950", 0.64);
        c.restore();
      }
      shade(0, 20, 8, 24, "#ffcd9899");
      shade(0, 30, 10, 6, "#ffdfb390");
      shade(0, 42, 5, 9, "#512019a2");
      shade(0, 68, 23, 6, "#34101399");
      oval(0, 57, male ? 25 : 22, 6, male ? "#7c4031" : "#9c473b");
      line([-24, 56, -4, 56, 2, 59, 24, 56], "#401418", 1.7);
      line([-13, 60, 0, 63, 5, 62, 11, 60], "#fba6878a", 1.2);
      if (id === 0)
        for (let j = 0; j < 2500; j++) {
          let x = rand() * 118 - 59,
            y = 45 + rand() * 63;
          if (y + Math.abs(x) * 0.5 > 79 || (y < 53 && Math.abs(x) < 23))
            oval(x, y, 0.68, 1.3, "#211b1b9f", 0.15);
        }
      if (id === 2 || id === 5) line([-67, -31, -56, -28, -58, -10, -54, 15], "#6b1818cc", 1.55);
      c.restore();
    }
    c.fillStyle = "#ecdcca";
    c.fillRect(0, 768, 1024, 256);
    for (let i = 0; i < 180; i++) {
      const x = rand() * 1024,
        y = 772 + rand() * 248;
      line(
        [x - 80, y + 11, x - 47, y, x, y - 8, x + 83, y + 2],
        i % 2 ? "#3925151b" : "#ffffff43",
        2 + rand() * 5,
      );
    }
    for (let i = 0; i < 1350; i++) {
      const x = 1024 * rand(),
        y = 768 + 256 * rand();
      shade(x, y, rand() * 26, rand() * 14, "#322c2b1b");
    }
    for (let i = 0; i < 104; i++) {
      const x = 1024 * rand(),
        y = 781 + rand() * 226;
      line([x - 38, y + 6, x - 25, y, x, y - 12, x + 27, y], "#1c111220", 3);
      line([x - 38, y + 8, x - 25, y + 2, x, y - 10, x + 27, y + 2], "#ebe9db86", 2);
    }
    const data = c.getImageData(0, 0, 1024, 1024);
    for (let i = 0; i < data.data.length; i += 4) {
      const v = (rand() - 0.5) * (i < 3145728 ? 17 : 39);
      for (let k = 0; k < 3; k++) data.data[i + k] += v;
    }
    c.putImageData(data, 0, 0);
  });
  const mat = new T.MeshPhongMaterial({ map, vertexColors: true, shininess: 21, specular: 0x101010 });
  mat.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      float rim=1.-max(0.,dot(normal,normalize(vViewPosition)));
      // Preserve dark material tones inside the flashlight's near field.
      float lit=length(reflectedLight.directDiffuse)/(length(diffuseColor.rgb)+.001);
      float direct=1./(1.+.38*lit);
      vec3 c=reflectedLight.indirectDiffuse+reflectedLight.directDiffuse*direct
          +reflectedLight.directSpecular*min(.38,direct)+reflectedLight.indirectSpecular;
      float top=clamp(.66+dot(normal,normalize(vec3(-.42,.82,.35)))*.52,.31,1.);
      c*=top;
      
      float peak=max(c.r,max(c.g,c.b));
      c/=1.+max(0.,peak-.26)*.86;
      outgoingLight=c*vec3(.95,.97,1.)+vec3(.024,.044,.061)*rim*rim;
      #include <opaque_fragment>
    `,
    );
  };
  return mat;
}

function castShape(id, low) {
  const key = id * 2 + Number(low);
  if (castMeshes.has(key)) return castMeshes.get(key);
  const male = id === 0 || id === 3,
    walker = id >= 3,
    doctor = id === 1,
    shoulder = male ? 0.204 : 0.182;
  const coat = [0xb96825, 0x337b82, 0x48495f, 0x226144, 0x9b4652, 0xc18c39][id],
    skin = [0xb37552, 0xce9575, 0xb57658, 0xb2785a, 0xb47c61, 0xd09978][id];
  const hair = id === 4 ? 0x776e6a : 0x251f20,
    dark = 0x25262b,
    band = doctor ? 0xd6efec : 0xc6bfa1;
  const pos = [],
    uv = [],
    colors = [],
    indices = [],
    weights = [],
    joints = [],
    bones = [];
  function joint(parent, x, y, z = 0) {
    bones.push({ parent, x, y, z });
    return bones.length - 1;
  }
  const hip = joint(-1, 0, 0.91),
    spine = joint(hip, 0, 1.01),
    head = joint(spine, 0, 1.505, 0.033),
    lids = joint(head, 0, 1.644, 0.12);
  function vertex(x, y, z, b, col, k, u, v, other = b, mix = 0) {
    pos.push(x, y, z);
    uv.push(u, v);
    colors.push(k * col.r, k * col.g, k * col.b);
    weights.push(1 - mix, mix, 0, 0);
    joints.push(b, other, 0, 0);
  }
  // Closed garment cross sections. The final two row values blend over a joint.
  function loft(b, tint, rows, n = 10, style = "") {
    const col = new T.Color(tint),
      base = pos.length / 3;
    if (low) n = Math.max(5, Math.floor(n * 0.6));
    for (let i = 0; i < rows.length; i++) {
      const [y, w, d, z = 0, x = 0, other = b, mix = 0] = rows[i];
      for (let j = 0; j <= n; j++) {
        const a = ((j / n) * 2 - 1) * PI,
          front = Math.cos(a);
        let px = x + w * Math.sin(a),
          pz = z + d * front,
          py = y;
        let value = 0.72 + 0.24 * front,
          u = 0.03 + (0.93 * j) / n,
          v = 0.017 + (0.21 * i) / (rows.length - 1),
          joint2 = other,
          amount = mix;
        if (tint === skin) {
          u = 0.042 + (0.101 * j) / n;
          v = 0.029 + (0.015 * i) / rows.length;
        }
        if (style === "face") {
          const jawWidth = [1.07, 0.92, 0.91, 1, 0.94, 0.9][id];
          px *= 1 + (jawWidth - 1) * smooth01((1.628 - y) / 0.074);
          if (id === 4) py -= 0.004 * smooth01((1.677 - y) / 0.068);
          if (id === 5) pz -= 0.005 * smooth01((1.65 - y) / 0.055);
          const h = (1.644 - y) * 1000,
            xx = Math.abs(px) * 1000;
          const g = (x0, y0, dx, dy) => Math.exp(-(((xx - x0) / dx) ** 2 + ((h - y0) / dy) ** 2));
          if (front > 0) {
            const eye = g(32, 0, 19, 9);
            pz +=
              front *
              (0.024 * g(0, 28, 10, 10) +
                0.015 * g(0, 12, 8, 25) +
                0.006 * g(10, 31, 6, 5) +
                0.005 * g(36, 21, 22, 12) -
                0.009 * eye +
                0.009 * g(33, -13, 25, 8) +
                0.005 * g(8, 56, 19, 7) +
                0.006 * g(0, 89, 25, 13));
            value = (0.69 + 0.31 * front) * (1 - 0.15 * eye - 0.22 * g(6, 37, 13, 5));
            if (h > -10 && h < 10 && xx > 13 && xx < 56) {
              joint2 = lids;
              amount = 1;
            }
          } else value = 0.58;
          u = (320 * (id % 3) + 160 + clamp(px * 1600, -158, 158)) / 1024;
          v = 1 - (384 * Math.floor(id / 3) + clamp(186 + h * 1.32, 2, 382)) / 1024;
        } else if (style === "cloth") {
          const fold = Math.sin(7 * a + py * 33) * Math.cos(5 * a + py * 21);
          value *= 0.95 + 0.18 * fold;
          pz += fold * 0.006;
          py += 0.007 * Math.sin(4 * a + y * 14);
        } else if (style === "hair") {
          value *= 0.63 + 0.28 * Math.sin(13 * a + y * 19);
          py += 0.006 * Math.sin(a * 6);
        }
        vertex(px, py, pz, b, col, value, u, v, joint2, amount);
        if (i && j) {
          const k = base + i * (n + 1) + j;
          indices.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1);
        }
      }
    }
  }
  function panel(b, c, x, y, z, w, h, d, rz = 0, rx = 0) {
    const geom = boxG,
      idx = geom.index,
      verts = geom.attributes.position,
      base = pos.length / 3;
    const col = new T.Color(c),
      vec = new V(),
      rot = new T.Euler(rx, 0, rz);
    for (let i = 0; i < verts.count; i++) {
      vec.set(verts.getX(i) * w, verts.getY(i) * h, verts.getZ(i) * d).applyEuler(rot);
      vertex(
        x + vec.x,
        y + vec.y,
        z + vec.z,
        b,
        col,
        0.79 + verts.getY(i) * 0.3,
        0.38 + verts.getX(i) * 0.15,
        0.12 + verts.getY(i) * 0.16,
      );
    }
    for (let i = 0; i < idx.count; i++) indices.push(base + idx.getX(i));
  }
  const width = male ? 1 : id === 4 ? 0.97 : 0.91;
  loft(
    hip,
    0x313841,
    [
      [0.828, 0.119, 0.091],
      [0.88, 0.18, 0.117],
      [0.932, 0.173, 0.119],
      [1.031, 0.143, 0.112],
    ],
    12,
  );
  loft(
    spine,
    coat,
    [
      [0.93, 0.176, 0.135, 0, 0, hip, 1],
      [0.969, 0.196, 0.147, 0, 0, hip, 0.87],
      [1.013, 0.177, 0.14, 0, 0, hip, 0.5],
      [1.057, 0.169, 0.126],
      [1.105, 0.17, 0.141],
      [1.138, 0.163, 0.127],
      [1.209, 0.176, 0.131],
      [1.297, 0.195 * width, 0.145, 0.008],
      [1.372, 0.208 * width, 0.128, 0.004],
      [1.413, 0.218 * width, 0.112],
      [1.451, 0.173, 0.09],
      [1.487, 0.073, 0.068, 0.012],
    ],
    16,
    "cloth",
  );
  if (!walker) {
    loft(
      spine,
      dark,
      [
        [0.964, 0.199, 0.16],
        [0.98, 0.2, 0.16],
        [1.012, 0.187, 0.153],
      ],
      14,
    );
    panel(spine, 0x85837a, 0, 0.991, 0.164, 0.075, 0.043, 0.013);
  }
  loft(
    spine,
    skin,
    [
      [1.41, 0.091, 0.081, 0.019],
      [1.493, 0.059, 0.065, 0.024],
      [1.574, 0.052, 0.063, 0.029, 0, head, 1],
    ],
    10,
  );
  loft(
    spine,
    doctor ? 0x204a52 : dark,
    [
      [1.437, 0.102, 0.089, 0.012],
      [1.475, 0.093, 0.083, 0.012],
      [1.504, 0.077, 0.074, 0.012],
    ],
    14,
  );
  if (walker) {
    loft(
      spine,
      0x383c39,
      [
        [0.991, 0.149, 0.093, -0.174],
        [1.039, 0.199, 0.099, -0.184],
        [1.324, 0.208, 0.108, -0.176],
        [1.426, 0.149, 0.083, -0.156],
        [1.436, 0.062, 0.031, -0.151],
      ],
      10,
      "cloth",
    );
    panel(spine, coat, 0, 1.164, -0.279, 0.28, 0.197, 0.058);
    panel(spine, band, 0, 1.202, -0.311, 0.26, 0.027, 0.008);
  }
  const arms = [],
    legs = [];
  for (const s of [-1, 1]) {
    const a = s * 0.097,
      thigh = joint(hip, a, 0.91),
      knee = joint(thigh, a, 0.492),
      ankle = joint(knee, a, 0.092);
    legs.push([thigh, knee, ankle]);
    loft(
      thigh,
      doctor ? 0x23444e : 0x363e47,
      [
        [0.119, 0.062, 0.062, 0, a, ankle, 1],
        [0.177, 0.072, 0.069, 0, a, knee, 1],
        [0.214, 0.068, 0.062, -0.01, a, knee, 1],
        [0.31, 0.083, 0.089, -0.011, a, knee, 1],
        [0.439, 0.075, 0.081, 0, a, knee, 0.95],
        [0.48, 0.081, 0.092, 0.016, a, knee, 0.68],
        [0.519, 0.077, 0.09, 0.013, a, knee, 0.23],
        [0.558, 0.084, 0.095, 0.008, a],
        [0.691, 0.097, 0.105, 0.006, a],
        [0.837, 0.103, 0.13, 0, a],
        [0.94, 0.082, 0.096, 0, a, hip, 0.7],
      ],
      10,
      "cloth",
    );
    loft(
      ankle,
      0x20242a,
      [
        [0.005, 0.067, 0.142, 0.052, a],
        [0.034, 0.073, 0.151, 0.051, a],
        [0.071, 0.069, 0.149, 0.05, a],
        [0.104, 0.061, 0.104, 0.018, a],
        [0.169, 0.059, 0.073, 0, a],
      ],
      10,
    );
    if (!low)
      for (let l = 0; l < 3; l++)
        panel(ankle, 0x676058, a, 0.091 + l * 0.011, 0.151 - l * 0.024, 0.083, 0.007, 0.011);
    const x = s * shoulder,
      arm = joint(spine, x, 1.399),
      fore = joint(arm, x + s * 0.037, 1.108),
      hand = joint(fore, x + s * 0.039, 0.855);
    arms.push([arm, fore, hand]);
    const wx = x + s * 0.039;
    loft(
      arm,
      coat,
      [
        [1.125, 0.067, 0.073, 0, wx],
        [1.176, 0.078, 0.079, 0, wx],
        [1.235, 0.07, 0.078, 0, x + s * 0.027],
        [1.331, 0.081, 0.085, 0, x + s * 0.013],
        [1.405, 0.081, 0.097, 0, x],
        [1.45, 0.061, 0.083, 0, x - s * 0.019],
        [1.463, 0.021, 0.038, 0, x - s * 0.025],
      ],
      10,
      "cloth",
    );
    if (id !== 4 && id !== 5)
      loft(
        arm,
        doctor ? 0x284e54 : band,
        [
          [1.175, 0.084, 0.085, 0, wx],
          [1.206, 0.084, 0.086, 0, wx],
        ],
        10,
      );
    loft(
      fore,
      walker || id === 2 ? coat : skin,
      [
        [0.829, 0.038, 0.036, 0, wx, hand, 0.64],
        [0.91, 0.043, 0.041, 0, wx],
        [1.021, 0.061, 0.056, 0, wx],
        [1.091, 0.06, 0.061, 0, wx],
        [1.155, 0.061, 0.066, 0, wx, arm, 0.83],
      ],
      9,
    );
    const glove = doctor ? 0x92c0c0 : skin;
    loft(
      hand,
      glove,
      [
        [0.741, 0.026, 0.042, 0.016, wx],
        [0.794, 0.028, 0.049, 0, wx],
        [0.852, 0.034, 0.033, 0, wx],
      ],
      8,
    );
    if (!low)
      for (let j = 0; j < 4; j++) {
        const len = 0.692 + 0.009 * Math.abs(j - 1),
          z = 0.042 - j * 0.021;
        loft(
          hand,
          glove,
          [
            [len, 0.007, 0.008, z, wx - s * 0.026],
            [len + 0.024, 0.011, 0.012, z, wx - s * 0.008],
            [0.766, 0.013, 0.012, z, wx],
          ],
          5,
        );
      }
    loft(
      hand,
      glove,
      [
        [0.745, 0.011, 0.012, 0.053, wx - s * 0.023],
        [0.781, 0.018, 0.016, 0.047, wx - s * 0.014],
        [0.817, 0.012, 0.014, 0.026, wx],
      ],
      6,
    );
    if (!walker && s === -1) {
      panel(hand, dark, wx + 0.025, 0.751, 0.025, 0.072, 0.165, 0.047);
      panel(hand, 0x78bfb4, wx + 0.025, 0.753, 0.002, 0.051, 0.046, 0.004);
      panel(hand, dark, wx + 0.051, 0.627, 0.036, 0.013, 0.13, 0.014);
    }
    // Stitched harness follows the chest curve, with a folded collar and pockets.
    const strap = walker ? 0x423728 : 0x293336;
    loft(
      spine,
      strap,
      [
        [1.013, 0.021, 0.012, 0.11, s * 0.121],
        [1.144, 0.019, 0.014, 0.117, s * 0.133],
        [1.319, 0.023, 0.015, 0.137, s * 0.124],
        [1.412, 0.021, 0.013, 0.097, s * 0.133],
        [1.461, 0.025, 0.043, 0.021, s * 0.119],
      ],
      6,
    );
    panel(spine, 0x978875, s * 0.125, 1.291, 0.147, 0.047, 0.048, 0.011);
    panel(spine, strap, s * 0.125, 1.291, 0.155, 0.031, 0.031, 0.005);
    if (walker) continue;
    panel(spine, coat, s * 0.079, 1.196, 0.137, 0.106, 0.123, 0.033);
    panel(spine, dark, s * 0.079, 1.239, 0.156, 0.104, 0.023, 0.009);
    panel(spine, coat, s * 0.079, 1.244, 0.162, 0.11, 0.019, 0.009);
    panel(
      spine,
      doctor ? 0x204e51 : coat,
      s * 0.057,
      1.402,
      0.116,
      0.042,
      0.154,
      0.023,
      s * -0.59,
      -0.37,
    );
  }
  if (!walker) {
    panel(spine, dark, 0, 1.182, 0.153, 0.012, 0.35, 0.019);
    if (!low) {
      for (let i = 0; i < 22; i++)
        panel(spine, 0x928b79, 0, 1.039 + i * 0.014, 0.164, 0.008, 0.004, 0.004);
      for (let s of [-1, 1]) {
        panel(spine, 0x2e312c, 0.124 * s, 1.342, 0.144, 0.014, 0.069, 0.02);
        for (let k = 0; k < 4; k++)
          panel(spine, band, 0.124 * s, 1.322 + 0.014 * k, 0.156, 0.006, 0.006, 0.004);
        panel(spine, 0x8f8980, s * 0.078, 1.236, 0.17, 0.014, 0.013, 0.004);
      }
    }

    panel(spine, 0xe6e1d4, 0.069, 1.344, 0.159, 0.077, 0.056, 0.006);
    if (doctor)
      for (let i = 0; i < 2; i++)
        panel(spine, 0xac291c, 0.069, 1.344, 0.165, i ? 0.044 : 0.013, i ? 0.013 : 0.044, 0.005);
    else
      for (let i = 0; i < 3; i++)
        panel(spine, 0x444947, 0.067, 1.353 - i * 0.01, 0.164, 0.056, 0.006, 0.002);
  } else if (id === 3) {
    // Iwan wears a green courier shell with reflective shoulders.
    loft(
      spine,
      0x1f302b,
      [
        [0.921, 0.174, 0.133],
        [0.958, 0.202, 0.152],
        [1.002, 0.191, 0.145],
      ],
      14,
    );
    loft(
      spine,
      0x9fcc8a,
      [
        [1.318, 0.203, 0.158, 0.008],
        [1.362, 0.211, 0.153, 0.012],
      ],
      16,
    );
    panel(spine, 0x121719, 0, 1.203, 0.158, 0.019, 0.459, 0.016);
    for (let s of [-1, 1]) panel(spine, dark, s * 0.094, 1.115, 0.128, 0.016, 0.132, 0.013, -s * 0.63);
  } else if (id === 4) {
    // A draped scarf and reading glasses distinguish Mrs. Yati.
    const wine = 0x783b48;
    loft(
      spine,
      wine,
      [
        [1.304, 0.14, 0.129, 0.014],
        [1.389, 0.215, 0.146, 0.011],
        [1.456, 0.194, 0.135],
        [1.506, 0.112, 0.12],
        [1.528, 0.092, 0.096],
      ],
      18,
      "cloth",
    );
    loft(
      spine,
      0xb8776a,
      [
        [1.429, 0.189, 0.14],
        [1.448, 0.194, 0.141],
        [1.457, 0.19, 0.129],
      ],
      16,
    );
    loft(
      spine,
      0x9f5458,
      [
        [0.935, 0.033, 0.014, 0.15, -0.062],
        [1.168, 0.052, 0.032, 0.134, -0.082],
        [1.339, 0.051, 0.027, 0.144, -0.071],
        [1.46, 0.047, 0.045, 0.104, -0.083],
      ],
      9,
      "cloth",
    );
    for (let s of [-1, 1]) {
      for (let j = 0; j < 12; j++) {
        const a = (j * PI) / 6;
        panel(
          head,
          0x362927,
          s * 0.036 + 0.029 * Math.cos(a),
          1.642 + 0.019 * Math.sin(a),
          0.119,
          0.003,
          0.016,
          0.004,
          a,
        );
      }
      panel(head, dark, s * 0.071, 1.647, 0.067, 0.004, 0.004, 0.104);
    }
    panel(head, dark, 0, 1.646, 0.127, 0.022, 0.004, 0.005);
  } else {
    loft(
      spine,
      0xac7834,
      [
        [1.332, 0.097, 0.147],
        [1.44, 0.18, 0.151],
        [1.491, 0.153, 0.15, -0.016],
        [1.528, 0.149, 0.143, -0.037],
        [1.566, 0.106, 0.126, -0.064],
      ],
      14,
      "cloth",
    );
    for (let s of [-1, 1]) {
      panel(spine, 0xd9c9a8, s * 0.043, 1.352, 0.156, 0.006, 0.158, 0.008, -s * 0.12);
      panel(spine, dark, s * 0.053, 1.276, 0.153, 0.009, 0.022, 0.009);
    }
    loft(
      spine,
      0x8d5c2c,
      [
        [0.941, 0.199, 0.153],
        [0.986, 0.201, 0.153],
      ],
      12,
    );
    loft(
      spine,
      0xbd8a43,
      [
        [1.028, 0.126, 0.026, 0.119],
        [1.081, 0.144, 0.033, 0.126],
        [1.162, 0.081, 0.017, 0.135],
      ],
      12,
    );
  }
  const profile = [
    [1.521, 0.011, 0.023, 0.089],
    [1.532, 0.035, 0.048, 0.069],
    [1.55, 0.056, 0.071, 0.044],
    [1.573, 0.071, 0.096, 0.027],
    [1.59, 0.075, 0.103, 0.018],
    [1.606, 0.079, 0.106, 0.012],
    [1.624, 0.084, 0.11, 0.012],
    [1.644, 0.085, 0.106, 0.009],
    [1.663, 0.084, 0.109, 0.009],
    [1.69, 0.083, 0.103, 0.009],
    [1.724, 0.076, 0.09, 0.003],
    [1.747, 0.05, 0.069, 0],
    [1.76, 0.001, 0.001, 0],
  ];
  const skull = [];
  for (let j = 1; j < profile.length; j++) {
    const count = low ? 1 : j < 3 || j > 9 ? 2 : mobile ? 3 : 4;
    for (let k = 0; k < count; k++)
      skull.push(profile[j - 1].map((v, i) => v + ((profile[j][i] - v) * k) / count));
  }
  skull.push(profile.at(-1));
  loft(head, 0xffffff, skull, low ? 28 : mobile ? 32 : 44, "face");
  for (let s of [-1, 1]) {
    loft(
      head,
      skin,
      [
        [1.599, 0.005, 0.012, 0.016, 0.082 * s],
        [1.622, 0.015, 0.021, 0.011, 0.084 * s],
        [1.649, 0.016, 0.017, 0.006, 0.084 * s],
        [1.66, 0.009, 0.014, 0.005, 0.081 * s],
      ],
      7,
    );
    loft(
      head,
      hair,
      [
        [1.637, 0.013, 0.021, 0.019, 0.081 * s],
        [1.69, 0.025, 0.062, 0.021, 0.072 * s],
        [1.724, 0.014, 0.051, 0.019, 0.067 * s],
      ],
      8,
      "hair",
    );
    if (id === 2 || id === 5 || id === 4) {
      loft(
        head,
        hair,
        [
          [id === 4 ? 1.506 : 1.342, 0.024, 0.035, -0.11, 0.087 * s],
          [1.536, 0.048, 0.097, -0.055, 0.083 * s],
          [1.674, 0.036, 0.082, -0.019, 0.077 * s],
          [1.72, 0.019, 0.048, -0.015, 0.063 * s],
        ],
        9,
        "hair",
      );
    }
    if (doctor) {
      panel(head, 0xb6d3cb, 0.077 * s, 1.614, 0.055, 0.005, 0.005, 0.09, 0, 0.49);
    }
  }
  loft(
    head,
    hair,
    [
      [1.557, 0.053, 0.043, -0.041],
      [1.598, 0.083, 0.058, -0.048],
      [1.683, 0.09, 0.089, -0.033],
      [1.734, 0.077, 0.079, -0.014],
      [1.767, 0.014, 0.017, -0.013],
    ],
    14,
    "hair",
  );
  loft(
    head,
    hair,
    [
      [1.691, 0.086, 0.11, 0.01],
      [1.72, 0.088, 0.11, 0.009],
      [1.753, 0.064, 0.079, 0.002],
      [1.773, 0.023, 0.039, -0.014],
      [1.777, 0.001, 0.001, -0.014],
    ],
    18,
    "hair",
  );
  if (!low && !male && id !== 4)
    for (let i = 0; i < (mobile ? 16 : 27); i++) {
      const a = 0.62 + ((i * 2.399) % 5.02),
        sn = Math.sin(a),
        cs = Math.cos(a);
      const x = sn * 0.087,
        z = 0.012 + cs * 0.111,
        len = 0.033 + 0.11 * Math.pow(Math.sin(i * 2.73), 2);
      loft(
        head,
        i % 3 ? hair : 0x3c3029,
        [
          [1.704 - len, 0.001, 0.002, z + 0.009, x - 0.014],
          [1.698 - len * 0.42, 0.006, 0.006, z + 0.008, x],
          [1.715, 0.009, 0.013, z, x],
          [1.751, 0.003, 0.004, z * 0.74, x * 0.62],
        ],
        5,
      );
    }
  if (id === 0) {
    loft(
      head,
      0xd1872c,
      [
        [1.704, 0.104, 0.134, 0.011],
        [1.721, 0.11, 0.131, 0.009],
        [1.778, 0.089, 0.112, 0.002],
        [1.803, 0.065, 0.082, 0.002],
        [1.81, 0.002, 0.012, 0],
      ],
      18,
    );
    loft(
      head,
      0xf4a33b,
      [
        [1.697, 0.12, 0.171, 0.029],
        [1.707, 0.121, 0.171, 0.029],
        [1.714, 0.108, 0.127, 0.009],
      ],
      18,
    );
    loft(
      head,
      dark,
      [
        [1.719, 0.111, 0.133, 0.009],
        [1.747, 0.108, 0.129, 0.008],
      ],
      18,
    );
    panel(head, dark, 0, 1.743, 0.143, 0.082, 0.052, 0.037);
    panel(head, 0xfff9c1, 0, 1.744, 0.164, 0.061, 0.034, 0.006);
  } else if (doctor) {
    loft(
      head,
      hair,
      [
        [1.603, 0.021, 0.023, -0.138],
        [1.671, 0.069, 0.068, -0.137],
        [1.723, 0.057, 0.053, -0.133],
        [1.742, 0.001, 0.001, -0.139],
      ],
      12,
      "hair",
    );
    loft(
      head,
      0x88bab4,
      [
        [1.516, 0.037, 0.043, 0.088],
        [1.54, 0.069, 0.066, 0.076],
        [1.574, 0.077, 0.092, 0.06],
        [1.6, 0.077, 0.096, 0.061],
        [1.614, 0.074, 0.096, 0.063],
        [1.629, 0.029, 0.042, 0.112],
      ],
      16,
    );
    for (let i = 0; i < 3; i++)
      loft(
        head,
        0x629693,
        [
          [1.551 + i * 0.019, 0.077, 0.091, 0.061],
          [1.558 + i * 0.019, 0.079, 0.092, 0.061],
        ],
        16,
      );
  } else if (id === 2) {
    for (let s of [-1, 1]) {
      loft(
        head,
        0x242a31,
        [
          [1.571, 0.013, 0.024, 0.009, 0.116 * s],
          [1.636, 0.032, 0.061, 0.01, 0.114 * s],
          [1.689, 0.021, 0.041, 0.01, 0.117 * s],
        ],
        12,
      );
      panel(head, 0x272729, s * 0.113, 1.682, 0.011, 0.018, 0.109, 0.034, s * 0.17);
    }
    panel(head, dark, 0.091, 1.602, 0.099, 0.008, 0.006, 0.169, 0, 0.36);
    panel(head, dark, 0.088, 1.574, 0.17, 0.041, 0.019, 0.032);
    for (let s of [-1, 1])
      loft(
        head,
        0x835135,
        [
          [1.579, 0.012, 0.021, 0.009, 0.118 * s],
          [1.633, 0.027, 0.054, 0.01, 0.114 * s],
          [1.692, 0.013, 0.031, 0.01, 0.117 * s],
        ],
        10,
      );
  } else if (id === 3) {
    loft(
      head,
      0x182e26,
      [
        [1.686, 0.096, 0.121, 0.009],
        [1.751, 0.093, 0.119, 0.003],
        [1.784, 0.038, 0.052, 0],
        [1.788, 0.003, 0.003, 0],
      ],
      14,
    );
    panel(head, 0x243631, 0, 1.691, 0.124, 0.158, 0.012, 0.126, 0, 0.106);
  }
  const geo = new T.BufferGeometry();
  for (const [name, data, n] of [
    ["position", pos, 3],
    ["color", colors, 3],
    ["uv", uv, 2],
    ["skinWeight", weights, 4],
  ])
    geo.setAttribute(name, new T.Float32BufferAttribute(data, n));
  geo.setAttribute("skinIndex", new T.Uint16BufferAttribute(joints, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.boundingSphere = new T.Sphere(new V(0, 1, 0), 1.43);
  const result = { geo, bones, arms, legs, head, hip, spine, lids };
  castMeshes.set(key, result);
  return result;
}
function survivor(look, walker = false) {
  const id = look + (walker ? 3 : 0),
    root = group(scene);
  root.scale.setScalar([1.015, 0.971, 0.986, 1, 0.945, 0.954][id]);
  const form = castShape(id, true);
  castMaterial ??= makeCastMaterial();
  const model = new T.SkinnedMesh(form.geo, castMaterial);
  root.add(model);
  const rig = form.bones.map(() => new T.Bone());
  form.bones.forEach(({ parent, x, y, z }, i) => {
    const p = form.bones[parent];
    (rig[parent] || model).add(rig[i]);
    rig[i].position.set(x - (p?.x || 0), y - (p?.y || 0), z - (p?.z || 0));
  });
  model.bind(new T.Skeleton(rig));
  model.boundingSphere = form.geo.boundingSphere;
  const limbs = (rows) =>
    rows.map(([a, b, c]) => {
      rig[a].knee = rig[b];
      rig[a].end = rig[c];
      return rig[a];
    });
  const arms = limbs(form.arms),
    legs = limbs(form.legs);
  arms[0].knee.rotation.x = walker ? -0.41 : -1.77;
  arms[1].knee.rotation.x = -0.36;
  const shade = flat(root, shadow, 0, 0.023, 0, 1.34, 1.01);
  return {
    root,
    id,
    model,
    shade,
    hip: rig[form.hip],
    spine: rig[form.spine],
    head: rig[form.head],
    lids: rig[form.lids],
    arm: arms[0],
    arms,
    legs,
  };
}
function actSurvivor(r, t, d, travel = 0, bend = 0, guide = false) {
  const { id, spine, arms, lids, hip, head } = r,
    walking = id >= 3;
  const phase = t * 2.3 + id * 1.7,
    breath = Math.sin(phase);
  r.model.geometry = castShape(id, d > (opt.quality === 0 ? 4.8 : 8)).geo;
  r.model.castShadow = opt.quality > 0 && d < 9 && torch.intensity > 0;
  const blink = (t + id * 1.721) % (3.3 + id * 0.17);
  lids.scale.y = 0.99 - 0.97 * Math.pow(Math.max(0, 1 - Math.abs(blink - 0.15) * 9), 1.5);
  spine.rotation.x = 0.033 + 0.021 * breath + 0.31 * bend + 0.09 * Math.abs(travel);
  spine.rotation.y = 0.041 * Math.sin(phase * 0.43) + 0.29 * travel;
  spine.rotation.z = 0.026 * Math.cos(phase * 0.54) - 0.09 * bend;
  hip.rotation.y = -0.19 * travel;
  hip.position.x = 0.014 * Math.sin(phase * 0.57) + travel * 0.04;
  head.rotation.x -= spine.rotation.x * 0.71;
  head.rotation.z = 0.04 * Math.sin(phase * 0.51) + 0.073 * bend;
  const listen = walking ? 0 : smooth01((Math.sin(0.63 * t + id) - 0.25) * 1.48);
  arms[0].rotation.x -= 0.43 * listen;
  arms[0].rotation.z = walking ? -0.1 - 0.07 * bend : 0.03 + 0.16 * listen;
  arms[0].end.rotation.x = walking ? 0.09 : -1.22 + 0.15 * breath;
  arms[0].knee.rotation.x = walking
    ? -0.46 - 0.67 * bend - (guide ? 0.29 : 0) - 0.37 * Math.abs(travel)
    : -1.77 - 0.21 * listen + 0.058 * breath;
  arms[1].rotation.x = -0.11 + 0.036 * breath + 0.6 * travel - 0.79 * bend;
  arms[1].rotation.z = 0.034 + 0.13 * bend;
  arms[1].knee.rotation.x = -0.29 - 0.51 * Math.abs(travel) - 0.77 * bend - 0.05 * breath;
  r.shade.position.y = 0.023 + 0.86 * (1 - Math.cos(1.08 * bend));
}
