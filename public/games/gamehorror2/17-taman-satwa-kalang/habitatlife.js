"use strict";
// Inside the keeper rails. The west side still has the last shift's checks.
// Each exhibit uses one indexed draw, including paper, fittings and pendulums.
const habitatLife17 = (() => {
  const rounds = [
    [0, "Rinse the hook", "She left the meat.", "Took the chain."],
    [1, "Count the eggs", "The empty nest", "is calling roll."],
    [2, "Oil the brush", "It still turns", "after she leaves."],
    [3, "Clear the sluice", "The bite marks", "are on the inlet."],
    [5, "Check the knots", "He tied them", "from our side."],
    [6, "Set out salt", "I covered the glass.", "It kept looking."],
    [7, "Test the lamps", "Found a name tag", "inside the shed skin."],
    [8, "Raise the browse", "She ate above", "the last mark."],
    [10, "Split the culms", "Knock twice.", "Wait for the third."],
    [12, "Check the spawn", "The chorus stops", "when I breathe."],
    [13, "Clean the traps", "They came back", "without their wings."],
    [14, "Wash the bowls", "I put out three.", "Who laid the fourth?"],
    [15, "Flush the filter", "Something taps", "back in the pipes."],
    [17, "Check the silk", "One boot missing.", "Found it overhead."],
    [18, "Cut the fruit", "Only the peels", "are untouched."],
  ];
  const pensides = rounds.map(([id], tile) => ({ pen: pens.get(id), tile }));
  const timber = 0x84553b,
    cut = 0xd0a16b,
    rope = 0xd0bc89,
    zinc = 0x81958c,
    red = 0xb04426,
    dark = 0x212124,
    brass = 0xe4ab4e,
    leaf = 0x668849,
    moss = 0x3b6136,
    white = 0xe3d7b0,
    signs = [-1, 1];
  const cube = geometries.box,
    sphere = new T.SphereGeometry(1, 8, 6),
    disk = new T.CylinderGeometry(1, 1, 1, 10),
    dowel = new T.CylinderGeometry(1, 1, 1, 6),
    taper = new T.CylinderGeometry(0.03, 1, 1, 5),
    sheet = new T.PlaneGeometry(1, 1);
  const makeRandom = (seed) => () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const wind = { value: 0 },
    clock = { value: 0 };
  let material;

  // Fifteen clipboard pages and one reusable tile of weathered paint.
  function finish() {
    const rand = makeRandom(17017);
    const atlas = texture(1024, 1024, (c) => {
      for (let i = 0; i < 16; i++) {
        c.save();
        c.translate((i % 4) * 256, Math.floor(i / 4) * 256);
        c.fillStyle = i === 15 ? "#fff" : "#ede0b7";
        c.fillRect(0, 0, 256, 256);
        if (i !== 15) {
          const [id, task, first, last] = rounds[i];
          c.fillStyle = "#2a4340";
          c.fillRect(8, 8, 240, 58);
          c.fillStyle = "#f7dda1";
          c.font = "bold 16px monospace";
          c.fillText("KALANG    /    CARE LOG", 17, 30);
          c.font = "bold 24px Georgia";
          c.fillText(
            String(id + 1).padStart(2, "0") + "   " + names[id],
            17,
            55,
            212,
          );
          c.fillStyle = "#847859";
          for (let y = 106; y < 250; y += 34) c.fillRect(12, y, 232, 1);
          c.strokeStyle = "#433a2d";
          c.strokeRect(16, 80, 16, 16);
          c.fillStyle = "#242820";
          c.font = "bold 19px monospace";
          c.fillText(task, 43, 95, 194);
          c.save();
          c.translate(14, 160);
          c.rotate(-0.035 - rand() * 0.06);
          c.fillStyle = "#802819";
          c.font = "bold italic 24px Georgia";
          c.fillText(first, 0, 0, 223);
          c.fillText(last, 0, 33, 223);
          c.restore();
          c.fillStyle = "#524831";
          c.font = "bold 15px monospace";
          c.fillText("PM   /   SIGN __________", 14, 235);
        }
        for (let j = 0; j < (i === 15 ? 2600 : 510); j++) {
          c.fillStyle = j % 3 ? "#301a101f" : "#66706522";
          c.fillRect(246 * rand(), 251 * rand(), rand() * 9, rand() * 4);
        }
        for (let j = 0; j < 52; j++) {
          c.fillStyle = "#3a23171c";
          c.fillRect(rand() * 253, 0, 1 + rand(), rand() ** 3 * 195);
        }
        c.restore();
      }
    });
    const m = new T.MeshLambertMaterial({ vertexColors: true, map: atlas });
    m.onBeforeCompile = (s) => {
      s.uniforms.hlWind = wind;
      s.uniforms.hlTime = clock;
      s.vertexShader =
        "uniform float hlWind,hlTime; attribute vec3 life; varying float hlLamp;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          `
        #include <begin_vertex>
        float angle = hlTime*1.72 + life.y;
        transformed.z += life.x*hlWind*(sin(angle)+.31*sin(1.71*angle));
        hlLamp = life.z*(1.+hlWind*.09*sin(angle*1.9));
      `,
        );
      s.fragmentShader =
        "varying float hlLamp;\n" +
        s.fragmentShader
          .replace(
            "#include <emissivemap_fragment>",
            `
        #include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb*max(hlLamp,0.);
      `,
          )
          .replace(
            "#include <opaque_fragment>",
            `
        // Keep pencil marks visible when the torch is inches from the page.
        if (hlLamp<0.) outgoingLight = clamp(outgoingLight, diffuseColor.rgb*.42, diffuseColor.rgb*.99);
        #include <opaque_fragment>
      `,
          );
    };
    return m;
  }

  function build(site) {
    const { pen, tile } = site,
      id = pen.id,
      rand = makeRandom(97131 + id * 917);
    const pos = [],
      rgb = [],
      uv = [],
      life = [],
      main = [],
      fine = [];
    const color = new T.Color(),
      obj = new T.Object3D(),
      v = new T.Vector3(),
      up = new T.Vector3(0, 1, 0);
    let side,
      center,
      depth,
      swing = 0,
      lamp = 0;
    // Local horizontal runs along the rail. Local +Z faces the visitor.
    function at(s, z, d = 11.52) {
      side = s;
      center = z;
      depth = d;
    }
    function bake(g, c, detail = false, page = 15) {
      obj.updateMatrix();
      const base = pos.length / 3,
        out = detail ? fine : main,
        a = g.attributes;
      color.setHex(c);
      const tint = page === 15 ? 0.94 + rand() * 0.14 : 1;
      for (let n = 0; n < a.position.count; n++) {
        v.fromBufferAttribute(a.position, n).applyMatrix4(obj.matrix);
        pos.push(side * (depth - v.z), v.y, center + side * v.x);
        const k = tint * (0.63 + 0.37 * Math.min(1, Math.max(0, v.y)));
        rgb.push(color.r * k, color.g * k, color.b * k);
        uv.push(
          ((page % 4) + 0.015 + 0.97 * a.uv.getX(n)) / 4,
          (3 - Math.floor(page / 4) + 0.015 + 0.97 * a.uv.getY(n)) / 4,
        );
        life.push(
          swing ? Math.max(0, swing - v.y) * 0.053 : 0,
          center + side * id,
          page === 15 ? lamp : -1,
        );
      }
      if (g.index)
        for (let j = 0; j < g.index.count; j++)
          out.push(base + g.index.array[j]);
      else for (let j = 0; j < a.position.count; j++) out.push(base + j);
    }
    function part(
      g,
      c,
      x,
      y,
      z,
      w,
      h,
      d,
      angle = 0,
      detail = false,
      page = 15,
    ) {
      obj.position.set(x, y, z);
      obj.rotation.set(0, 0, angle);
      obj.scale.set(w, h, d);
      bake(g, c, detail, page);
    }
    function plank(c, x, y, z, w, h, d, angle = 0, detail = false) {
      part(cube, c, x, y, z, w, h, d, angle, detail);
    }
    function oval(c, x, y, z, w, h, d, angle = 0, detail = false) {
      part(geometries.rock, c, x, y, z, w * 2, h * 2, d * 2, angle, detail);
    }
    function rod(c, a, b, r, sharp = false, detail = r < 0.032) {
      obj.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      obj.scale.set(r, v.length(), r);
      obj.quaternion.setFromUnitVectors(up, v.normalize());
      bake(sharp ? taper : dowel, c, detail);
    }
    function ring(x, y, z, r, t, c, stripe = 0, n = 16) {
      const pt = (i) => [
        x + r * Math.cos((2 * pi * i) / n),
        y + r * Math.sin((2 * pi * i) / n),
        z,
      ];
      for (let i = 0; i < n; i++)
        rod(
          stripe && i % 4 === 0 ? stripe : c,
          pt(i),
          pt(i + 1),
          t,
          false,
          false,
        );
    }
    function bearer(w, h, c = timber) {
      for (const s of signs) {
        const x = s * w;
        plank(c, x, h / 2, 0, 0.2, h, 0.23);
        plank(dark, x, 0.47, 0, 0.29, 0.94, 0.29);
        plank(zinc, x, 0.92, 0, 0.31, 0.065, 0.31);
        plank(c, s * (w - 0.33), h - 0.39, 0, 0.12, 1, 0.15, -s * 0.8);
        plank(dark, x, h - 0.06, 0.133, 0.24, 0.38, 0.055);
        for (const y of [h - 0.17, h + 0.04])
          oval(brass, x, y, 0.175, 0.047, 0.047, 0.033, 0, true);
      }
      plank(c, 0, h, 0, w * 2 + 0.52, 0.21, 0.25);
    }
    function pendant(x, h, base, c) {
      swing = h;
      rod(dark, [x, h, 0.18], [x, base + 0.24, 0.18], 0.033);
      part(disk, dark, x, base + 0.23, 0.18, 0.32, 0.09, 0.32);
      part(geometries.pole, zinc, x, base + 0.33, 0.18, 0.59, 0.16, 0.59);
      lamp = 1.6;
      part(sphere, c, x, base + 0.075, 0.18, 0.17, 0.22, 0.17);
      lamp = 0;
      swing = 0;
    }
    function leaves(x, y, z, n, size) {
      for (let i = 0; i < n; i++) {
        const a = rand() * 2.8 - 1.4,
          l = size * (0.5 + 0.47 * rand());
        oval(
          i % 3 ? leaf : moss,
          x + l * 0.8 * Math.sin(a),
          y + l * 0.74 * Math.cos(a),
          z + 0.22 * rand(),
          l * 0.24,
          l,
          l * 0.24,
          -a,
          i > 6,
        );
      }
    }
    function care() {
      at(-1, -10.8, 11.09);
      plank(timber, 0, 1.05, 0, 0.22, 2.1, 0.18);
      plank(dark, 0, 1.55, 0.14, 1.04, 1.11, 0.12);
      part(sheet, 0xffffff, 0, 1.55, 0.208, 0.95, 0.98, 1, -0.027, false, tile);
      plank(zinc, 0, 2.055, 0.22, 0.39, 0.087, 0.061);
      plank(0x2c5049, 0, 2.23, 0, 1.35, 0.095, 0.83);
      lamp = 0.85;
      plank(0xffd688, 0, 2.166, 0.29, 0.75, 0.042, 0.056);
      lamp = 0;
      // Measuring cup left on the ledge, and a dry brush on two pegs.
      plank(timber, 0, 0.89, 0.16, 2.05, 0.095, 0.48);
      part(geometries.pole, zinc, -0.79, 1.08, 0.16, 0.35, 0.29, 0.35);
      part(disk, dark, -0.79, 1.228, 0.16, 0.124, 0.015, 0.124);
      ring(-0.618, 1.1, 0.16, 0.076, 0.016, zinc, 0, 8);
      plank(cut, 0.76, 1.52, 0.19, 0.056, 1.12, 0.056);
      plank(timber, 0.76, 1.142, 0.19, 0.38, 0.12, 0.155);
      for (let i = -3; i <= 3; i++)
        plank(rope, 0.76 + i * 0.047, 1.01, 0.2, 0.038, 0.157, 0.113, 0, true);
    }
    function tire() {
      bearer(1.67, 3.88);
      swing = 3.8;
      for (const s of signs) {
        rod(rope, [s * 0.32, 3.85, 0.17], [s * 0.17, 2.18, 0.17], 0.047);
        for (let i = 0; i < 4; i++)
          plank(
            cut,
            s * 0.18,
            2.22 + i * 0.052,
            0.17,
            0.156,
            0.038,
            0.14,
            0,
            true,
          );
      }
      ring(0, 1.57, 0.17, 0.655, 0.176, 0x25242a);
      for (let k = 0; k < 22; k++) {
        const a = (k * pi) / 11;
        plank(
          0x47403c,
          0.81 * Math.sin(a),
          1.57 + 0.81 * Math.cos(a),
          0.17,
          0.156,
          0.058,
          0.267,
          -a,
          true,
        );
      }
      swing = 0;
    }
    function fruit(y) {
      for (const s of signs) plank(timber, s * 1.39, y * 0.5, 0, 0.19, y, 0.19);
      for (let j = 0; j < 3; j++)
        plank(j % 2 ? cut : timber, 0, y - 0.38 + j * 0.2, 0.37, 3, 0.155, 0.1);
      plank(timber, 0, y - 0.46, 0, 3.04, 0.12, 0.8);
      for (let j = 0; j < 23; j++) {
        const x = rand() * 2.46 - 1.23;
        oval(
          [0xca9c42, 0xada83b, 0xc66139][j % 3],
          x,
          y + 0.15 * rand() - 0.05,
          0.23 - rand() * 0.52,
          0.16,
          0.175,
          0.13,
          0,
          j > 11,
        );
      }
    }
    function ladder(h) {
      for (const s of signs)
        plank(timber, s * 0.61, h * 0.5, 0, 0.115, h, 0.13);
      for (let y = 0.56; y < h; y += 0.39)
        if (y < 1 || y > 1.5) plank(cut, 0, y, 0.03, 1.31, 0.09, 0.11);
      plank(cut, -0.37, 1.03, 0.035, 0.68, 0.1, 0.11, -0.45);
    }
    function perch() {
      for (let i = -1; i <= 1; i++) {
        const x = i * 1.45,
          y = 3.05 + i * 0.72;
        plank(timber, x, y * 0.5, 0, 0.15, y, 0.15);
        plank(i ? 0xa56f45 : 0x32645e, x, y, 0.12, 0.93, 1.06, 0.8);
        for (const s of signs)
          plank(dark, x + s * 0.265, y + 0.62, 0.12, 0.75, 0.08, 1, -s * 0.45);
        oval(dark, x, y + 0.13, 0.524, 0.185, 0.2, 0.035);
        rod(cut, [x, y - 0.115, 0.51], [x, y - 0.115, 0.83], 0.046);
        plank(cut, x, y - 0.55, 0.115, 1.14, 0.094, 1);
      }
    }
    function nest(y) {
      plank(timber, 0, y * 0.5, 0, 0.2, y, 0.2);
      plank(timber, 0, y, 0, 2.14, 0.17, 1.3);
      for (let i = 0; i < 36; i++) {
        const a = i * 2.4,
          x = Math.sin(a),
          z = Math.cos(a);
        rod(
          i % 3 ? cut : timber,
          [x * 0.7 - 0.43 * z, y + 0.15 + i * 0.006, z * 0.48 + 0.3 * x],
          [x * 0.69 + 0.44 * z, y + 0.27 + i * 0.006, z * 0.49 - 0.3 * x],
          0.038,
          false,
          i > 17,
        );
      }
      for (let j = -1; j <= 1; j++)
        part(
          sphere,
          j === 0 ? 0x96b4a1 : white,
          j * 0.34,
          y + 0.31,
          j * 0.08,
          0.177,
          0.255,
          0.18,
          -j * 0.33,
        );
    }
    function wash() {
      bearer(1.5, 3.88, zinc);
      rod(dark, [0, 0.3, 0], [0, 3.9, 0], 0.093);
      part(disk, 0x3b5454, 0, 1.93, 0, 0.49, 2.54, 0.49);
      for (let i = -7; i <= 7; i++) {
        const y = 1.92 + i * 0.17;
        part(disk, i % 4 ? 0xc19554 : red, 0, y, 0, 0.626, 0.14, 0.626);
        for (let j = -2; j <= 2; j++)
          plank(
            cut,
            j * 0.225,
            y,
            0.63 - Math.abs(j) * 0.08,
            0.05,
            0.138,
            0.132,
            0.18,
            true,
          );
      }
    }
    function sluice() {
      for (let i = -6; i <= 6; i++)
        plank(
          i % 3 ? timber : cut,
          i * 0.34,
          0.55 + 0.06 * i,
          0.13,
          0.325,
          0.14,
          1.26,
          0.17,
        );
      for (const s of signs)
        plank(
          timber,
          s * 1.78,
          0.585 + s * 0.32,
          0,
          0.19,
          1.17 + s * 0.64,
          0.2,
        );
      for (let i = -3; i <= 3; i++) {
        const h = 2.4 + 0.23 * Math.cos(i);
        rod(zinc, [i * 0.5, 0, -0.34], [i * 0.5, h, -0.34], 0.19);
        part(disk, red, i * 0.5, h - 0.22, -0.34, 0.207, 0.13, 0.207);
        part(disk, dark, i * 0.5, h, -0.34, 0.138, 0.025, 0.138);
      }
    }
    function sampling() {
      bearer(1.62, 3.42, 0x36595c);
      for (let i = -2; i <= 2; i++) {
        const y = 1.95 + 0.22 * Math.sin(i * 3.8),
          x = i * 0.53;
        swing = 3.36;
        rod(zinc, [x, 3.36, 0], [x, y + 0.51, 0], 0.033);
        part(disk, 0x418987, x, y, 0, 0.17, 1.02, 0.17);
        for (const s of signs)
          part(disk, dark, x, y + s * 0.51, 0, 0.218, 0.095, 0.218);
        plank(white, x, y + 0.18, 0.173, 0.167, 0.18, 0.016);
        lamp = 0.29;
        for (let j = 0; j < 5; j++)
          oval(
            0xc9dd8e,
            x + 0.064 * Math.sin(j * 2),
            y - 0.355 + j * 0.092,
            0.14,
            0.06,
            0.053,
            0.066,
            0,
            true,
          );
        lamp = 0;
        swing = 0;
      }
    }
    function reedbed() {
      for (let i = 0; i < 19; i++) {
        const x = rand() * 4.8 - 2.4,
          h = 0.83 + rand() * 1.95,
          a = rand() * 0.38 - 0.19;
        rod(leaf, [x, 0, 0], [x + h * a, h, 0.12], 0.036);
        rod(
          i % 2 ? 0x8c4a27 : cut,
          [x + h * a, h, 0.12],
          [x + (h + 0.43) * a, h + 0.43, 0.14],
          0.09,
        );
        for (const s of signs)
          rod(
            moss,
            [x, 0.12, 0.04],
            [x + s * 0.44, h * 0.81, 0.32],
            0.095,
            true,
            true,
          );
      }
    }
    function antlers() {
      bearer(1.53, 2.71);
      plank(0x406262, 0, 1.66, 0.14, 2.74, 1.78, 0.074);
      for (const s of signs) {
        let prev = [s * 0.15, 2.73, 0.25];
        for (let j = 0; j < 5; j++) {
          const p = [s * (0.56 + j * 0.21), 2.85 + j * j * 0.077, 0.25];
          rod(white, prev, p, 0.095 - j * 0.011, j === 4);
          rod(
            rope,
            p,
            [p[0] - s * 0.123, p[1] + 0.51 + j * 0.061, 0.34],
            0.064,
            true,
          );
          prev = p;
        }
        plank(zinc, s * 0.68, 1.69, 0.19, 0.067, 1.72, 0.032, -0.39);
      }
      for (let i = -1; i <= 1; i++)
        plank(dark, i * 0.29, 1.63, 0.211, 0.033, 1.68, 0.02, 0.34 * i + 0.11);
      plank(dark, -0.92, 1.76, 0.226, 0.95, 0.061, 0.02, 0.67);
      plank(timber, 0, 0.76, 0.21, 3.37, 0.19, 0.46);
      for (let j = 0; j < 3; j++)
        plank(white, 0.54 + j * 0.33, 1.02, 0.22, 0.29, 0.34, 0.3, 0.04);
    }
    function fork() {
      rod(timber, [0, 0, 0], [-0.17, 1.76, 0], 0.24);
      for (const s of signs)
        rod(timber, [-0.17, 1.64, 0], [s * 1.9, 3.23, 0.11], 0.124);
      for (let i = 0; i < 19; i++) {
        const x = i * 0.15 - 1.4,
          y = 2.59 + 0.26 * Math.cos(x * 4.1),
          z = 0.21 + 0.22 * Math.sin(x * 4);
        oval(
          i % 2 ? rope : 0xa8956b,
          x,
          y,
          z,
          0.19,
          0.146,
          0.137,
          0.4 * Math.sin(x * 4),
        );
      }
      for (let i = 0; i < 11; i++)
        oval(
          rope,
          1.28 + 0.15 * Math.cos(i * 0.55),
          2.6 - i * 0.153,
          0.21,
          0.113,
          0.206,
          0.112,
          0,
          i > 5,
        );
    }
    function browse() {
      fruit(3.81);
      for (let i = -2; i <= 2; i++) leaves(i * 0.51, 3.83, 0, 9, 0.69);
      plank(rope, -1.38, 2.34, 0.16, 0.37, 4.68, 0.12);
      for (let j = 1; j < 23; j++)
        plank(
          j % 5 ? dark : red,
          -1.44,
          j * 0.2,
          0.224,
          j % 5 ? 0.13 : 0.245,
          0.043,
          0.03,
          0,
          j % 5 !== 0,
        );
    }
    function bamboo() {
      for (let j = -5; j <= 5; j++) {
        const x = j * 0.281,
          y = 2.32 + rand() * 2.53;
        rod(j % 2 ? moss : leaf, [x, 0, 0], [x, y, 0], 0.132);
        for (let k = 0.52; k < y; k += 0.78)
          part(disk, 0xa5a14a, x, k, 0, 0.141, 0.069, 0.141, 0, true);
        part(disk, cut, x, y, 0, 0.13, 0.032, 0.13);
      }
      for (let j = 0; j < 4; j++)
        plank(rope, 0, 1.26 + j * 0.08, 0.15, 3.01, 0.056, 0.086, 0.054);
      leaves(0.23, 2.7, 0.23, 17, 0.71);
    }
    function lamps() {
      bearer(1.95, 4.28);
      for (let i = -1; i <= 1; i++) {
        const x = i * 1.21,
          y = 2.13 + i * 0.37;
        pendant(x, 4.18, y, id === 7 ? 0xff8945 : 0x9ce3fd);
        if (id === 13) {
          swing = 4.18;
          for (let j = 0; j < 9; j++) {
            const a = j * 2.4,
              u = x + 0.44 * Math.sin(a),
              h = y + 0.58 * Math.cos(a),
              d = 0.16 + 0.34 * rand();
            for (const s of signs)
              oval(
                j % 2 ? white : 0x77abbd,
                u + s * 0.057,
                h,
                d,
                0.042,
                0.094,
                0.019,
                s * -0.69,
                true,
              );
          }
          swing = 0;
        }
      }
    }
    function den() {
      plank(dark, 0, 0.91, 0, 3.31, 1.82, 1.22);
      for (const s of signs) {
        for (let i = 0; i < 5; i++)
          plank(
            i % 2 ? cut : timber,
            s * (0.81 + i * 0.203),
            0.87,
            0.65,
            0.189,
            1.74,
            0.115,
          );
        plank(timber, s * 0.96, 2.01, 0, 2.14, 0.2, 1.64, -s * 0.37);
        for (let j = 0; j < 5; j++)
          plank(
            dark,
            s * 0.96,
            2.11,
            -0.7 + j * 0.35,
            2.13,
            0.05,
            0.056,
            -s * 0.37,
            true,
          );
      }
      plank(cut, 0, 1.69, 0.67, 3.69, 0.2, 0.21);
      for (let i = -1; i <= 1; i++) {
        ring(i * 1.1, 1.51, 0.79, 0.198, 0.032, i === 0 ? red : rope, 0, 10);
        plank(brass, i * 1.1, 1.27, 0.8, 0.143, 0.147, 0.034);
      }
    }
    function bowls() {
      plank(timber, 0, 0.88, 0.1, 3.81, 0.11, 0.77);
      for (const s of signs)
        plank(timber, s * 1.61, 0.435, 0.12, 0.21, 0.87, 0.64);
      for (let i = 0; i < 4; i++) {
        const x = i * 0.92 - 1.38,
          c = i === 3 ? red : zinc;
        part(disk, c, x, 1.046, 0.13, 0.368, 0.22, 0.368);
        part(disk, white, x, 1.16, 0.13, 0.39, 0.048, 0.39);
        part(disk, dark, x, 1.184, 0.13, 0.339, 0.017, 0.339);
      }
    }
    function pump() {
      for (const s of signs) {
        rod(0x497773, [s * 1.13, 0.06, 0], [s * 1.13, 3.29, 0], 0.21);
        for (let i = 0; i < 3; i++)
          part(disk, zinc, s * 1.13, 1.22 + 0.88 * i, 0, 0.269, 0.105, 0.269);
        rod(0x497773, [s * 1.13, 3.19, 0], [s * 0.8, 3.55, 0], 0.213);
      }
      rod(0x497773, [-0.91, 3.51, 0], [0.91, 3.51, 0], 0.2);
      rod(zinc, [-1.16, 1.85, 0], [1.16, 1.85, 0], 0.175);
      rod(zinc, [0, 1.85, 0.02], [0, 1.85, 0.53], 0.108);
      ring(0, 1.85, 0.51, 0.63, 0.08, red);
      for (let j = 0; j < 5; j++)
        rod(
          red,
          [0, 1.85, 0.51],
          [
            0.61 * Math.cos((j * 2 * pi) / 5),
            1.85 + 0.61 * Math.sin((j * 2 * pi) / 5),
            0.51,
          ],
          0.045,
        );
      for (let i = 0; i < 11; i++)
        plank(
          i % 4 ? white : red,
          -1.13,
          0.51 + 0.211 * i,
          0.225,
          0.22,
          0.06,
          0.032,
          0,
          true,
        );
    }
    function cocoons() {
      bearer(1.81, 4.22);
      swing = 4.15;
      for (let i = -1; i <= 1; i++) {
        const x = i * 1.14,
          y = 2.63 + Math.abs(i) * 0.41;
        rod(white, [x, 4.14, 0], [x, y + 0.47, 0], 0.047);
        part(sphere, 0xbfb99b, x, y, 0, 0.401, 0.81, 0.375);
        for (let j = -4; j <= 4; j++) {
          const d = Math.sqrt(1 - (j * j) / 24);
          plank(
            j % 3 ? 0x948b76 : white,
            x,
            y + j * 0.146,
            0.357 * d,
            0.53 * d,
            0.054,
            0.051,
            0.31 * Math.sin(j),
            true,
          );
        }
        if (!i && id === 17) {
          plank(0x333031, 0, y - 0.84, 0.17, 0.31, 0.58, 0.29);
          oval(0x594333, 0.139, y - 1.12, 0.18, 0.36, 0.18, 0.17);
          plank(dark, 0.118, y - 1.25, 0.18, 0.67, 0.073, 0.32);
          for (let j = 0; j < 3; j++)
            plank(
              rope,
              0.051,
              y - 0.81 - j * 0.074,
              0.32,
              0.195,
              0.026,
              0.027,
              0.11,
            );
        }
      }
      swing = 0;
    }
    function hooks() {
      bearer(1.96, 3.93);
      for (let i = -1; i <= 1; i++) {
        const x = i * 1.18,
          h = 1.64 + 0.24 * i;
        swing = 3.83;
        rod(zinc, [x, 3.83, 0.12], [x, h, 0.12], 0.041);
        for (let y = h + 0.21; y < 3.76; y += 0.21)
          plank(dark, x, y, 0.12, 0.116, 0.064, 0.127, 0, true);
        rod(zinc, [x, h, 0.12], [x + 0.177, h - 0.117, 0.12], 0.047);
        rod(
          zinc,
          [x + 0.177, h - 0.117, 0.12],
          [x + 0.32, h + 0.056, 0.12],
          0.058,
          true,
        );
        if (i === 1)
          oval(0x762821, x + 0.19, h - 0.09, 0.1, 0.237, 0.419, 0.23, -0.24);
        swing = 0;
      }
      for (let i = 0; i < 9; i++)
        plank(timber, -1.67 + i * 0.413, 1.39, -0.21, 0.4, 2.78, 0.1);
      for (let i = 0; i < 4; i++) {
        const x = i * 0.177 - 0.84;
        plank(cut, x, 2.01, -0.145, 0.078, 1.44, 0.039, -0.39);
        plank(0x3b211a, x + 0.017, 2.01, -0.12, 0.04, 1.31, 0.034, -0.39);
      }
    }
    function bridge() {
      bearer(2.24, 4.37);
      for (let i = 0; i <= 12; i++) {
        const x = i * 0.346 - 2.076,
          y = 2.14 + x * x * 0.397;
        if (i !== 8)
          plank(
            i % 3 ? timber : cut,
            x,
            y,
            0,
            0.323,
            0.123,
            0.92,
            Math.atan(x * 0.794),
          );
        for (const s of signs)
          rod(rope, [x, y, 0.4 * s], [x, 4.32, 0.12 * s], 0.035);
      }
    }
    function buoy() {
      bearer(1.66, 3.5, 0x395756);
      swing = 3.44;
      rod(rope, [0, 3.44, 0.12], [0, 2.52, 0.12], 0.047);
      ring(0, 1.78, 0.12, 0.775, 0.156, red, white);
      ring(0, 1.78, 0.12, 1.01, 0.034, rope);
      for (const s of signs)
        for (const k of signs)
          rod(
            rope,
            [0.47 * s, 1.78 + 0.47 * k, 0.12],
            [0.72 * s, 1.78 + 0.72 * k, 0.12],
            0.06,
          );
      swing = 0;
    }
    care();
    at(-1, id === 8 ? 11.76 : 7.61);
    switch (id) {
      case 0:
        hooks();
        break;
      case 1:
        perch();
        break;
      case 2:
        wash();
        break;
      case 18:
        fruit(1.29);
        bearer(1.84, 3.43);
        swing = 3.34;
        for (const s of signs) {
          const x = s * 0.84;
          rod(rope, [x, 3.34, 0], [x, 2.56, 0], 0.041);
          rod(moss, [x, 2.79, 0.08], [x, 2.03, 0.08], 0.069);
          for (const k of signs)
            rod(leaf, [x, 2.65, 0.08], [x + k * 0.24, 2.78, 0.08], 0.042);
          for (let j = 0; j < 5; j++) {
            for (const k of signs)
              oval(
                j > 2 ? cut : brass,
                x + k * (0.29 - j * 0.034),
                2.7 - j * 0.154,
                0.08,
                0.092,
                0.199,
                0.091,
                k * 1.07,
              );
          }
        }
        swing = 0;
        break;
      case 3:
        sluice();
        break;
      case 5:
        tire();
        break;
      case 6:
        antlers();
        break;
      case 7:
      case 13:
        lamps();
        break;
      case 8:
        browse();
        break;
      case 10:
        bamboo();
        break;
      case 12:
        sampling();
        break;
      case 14:
        den();
        break;
      case 15:
        pump();
        break;
      case 17:
        cocoons();
        break;
    }
    at(1, -8.92);
    switch (id) {
      case 0:
      case 2:
        tire();
        break;
      case 1:
        nest(2.37);
        break;
      case 3:
      case 12:
        reedbed();
        break;
      case 5:
      case 10:
        bridge();
        break;
      case 6:
      case 14:
        bowls();
        break;
      case 7:
        fork();
        break;
      case 8:
        ladder(4.83);
        break;
      case 13:
        cocoons();
        break;
      case 15:
        buoy();
        break;
      case 17:
        lamps();
        break;
      case 18:
        wash();
        break;
    }
    // Service corner, opposite the notes. No shared park RNG, even on revisit.
    at(1, 11.74);
    if (pen.wet) id === 15 ? sluice() : buoy();
    else if ([2, 5, 6, 8].includes(id)) fruit(1.68);
    else if ([0, 7, 14, 17].includes(id)) id === 7 ? nest(1.46) : ladder(3.17);
    else id === 10 ? fork() : bamboo();
    // Folded leaves are part of the exhibit mesh. Keep the walkable spine,
    // attack circle and the sight line through the public glass unobstructed.
    function beds() {
      const wet = pen.wet, meadow = [2,6,8].includes(id);
      const blades = wet ? [0x428477,0x69934c,0xb5b971] :
        meadow ? [0x9f963a,0x778d39,0xc5b460] :
        [13,14,17].includes(id) ? [0x336259,0x467158,0x7aa882] :
        [0x4e7a35,0x6e913d,0x9ca945];
      function spray(x,z,h,n,c,draw=main,petals=false,y=.114) {
        const phase=rand()*2*pi;
        for(let k=0;k<n;k++){
          const a=phase+2.4*k, dx=Math.sin(a), dz=Math.cos(a);
          const length=h*(.56+rand()*.64), w=length*(petals?.29:meadow?.061:wet?.077:.153);
          const curve=k/n, rise=length*(1-.68*curve), reach=length*(.22+.88*curve);
          const start=pos.length/3;
          color.setHex(c[k%c.length]);
          const vert=(f,u,dy,tint)=>{
            pos.push(x+dx*reach*f+dz*w*u,y+rise*dy,z+dz*reach*f-dx*w*u);
            rgb.push(color.r*tint,color.g*tint,color.b*tint);
            uv.push(.8+.051*(1+u),.047+.16*f);
            life.push((rise*dy+y-.11)*.066,phase+x+z,petals?.33:.038);
          };
          vert(0,0,0,.18);
          vert(.49,-1,.73+curve*.41,.71);
          vert(.46,0,.665+curve*.4,1.09);
          vert(.5,1,.73+curve*.41,.85);
          vert(1,0,1,1.38);
          draw.push(start,start+1,start+2,start,start+2,start+3,
            start+1,start+4,start+2,start+2,start+4,start+3);
        }
      }
      for (const s of signs) {
        for (const [x0,z0,r] of [[-8.85,4,.86],[-8.3,11,.9],[-1.62,9.3,.56],
          [1.45,5,.47],[4.1,11,.56],[8.4,2.6,1.08],[7.6,10.6,1.16],[2.7,14.4,.91]]) {
          const x=x0+rand()*.67-.335, z=s*(z0+rand()*.91-.45);
          // The herd is filmed at eye level from the east.
          if(id===6&&x>6&&Math.abs(z)<4)continue;
          const n=wet?4:6;
          for(let i=0;i<n;i++){
            const X=x+rand()*1.48-.74,Z=z+rand()*2.08-1.04;
            spray(X,Z,r*(.54+rand()*.57),meadow?13:9,blades);
            if(!wet)spray(X+.17,Z+.23,r*.57,6,blades,fine);
            if((i===0||i===3)&&!wet) {
              const h=r*(.55+rand()*.37);
              at(1,Z,X);
              rod(0x779144,[0,.12,0],[0,.12+h,0],.013,false,false);
              const flowers=meadow?[0xffc65e,0xffe5a3]:[0xe76532,0xfdb84b];
              spray(X,Z,.10,6,flowers,main,true,.12+h);
            }
          }
          if(wet) {
            at(1,z,x);
            for(let i=-1;i<=1;i++){
              const y=.26+r*(.53+rand()*.53), offset=rand()*.29;
              rod(0x94aa75,[i*.15,.11,0],[i*.22,y,offset],.016,false,false);
              rod(0xae7944,[i*.22,y,offset],[i*.23,y+.24,offset],.038);
            }
          }
        }
        if(wet) {
          // Painted sight line along the edge of each boardwalk. The inlaid
          // reflectors sit below the warning marker and never block a dodge.
          for (const X of [-6.76,-3.24]){
            at(1,s*8.75,X);
            plank(0x886849,0,.136,0,13.27,.042,.138);
            for(let i=-3;i<=3;i++){
              plank(0x403830,1.91*i,.158,0,.36,.032,.18);
              lamp=.65;
              plank(0xeeb55b,1.91*i,.18,0,.25,.019,.082);
              lamp=0;
            }
          }
        }
      }
    }
    beds();
    const g = new T.BufferGeometry();
    for (const [key, array, n] of [
      ["position", pos, 3],
      ["color", rgb, 3],
      ["uv", uv, 2],
      ["life", life, 3],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(array, n));
    g.setIndex(main.concat(fine));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    const mesh = new T.Mesh(g, (material ??= finish()));
    mesh.name = "Keeper rounds / " + names[id];
    mesh.position.set(pen.x, 0, pen.z);
    mesh.updateMatrix();
    mesh.matrixAutoUpdate = false;
    mesh.receiveShadow = true;
    site.mesh = mesh;
    site.near = g.index.count;
    site.far = main.length;
    scene.add(mesh);
  }

  const ranges = [12, 17, 23, 30],
    details = [4, 7, 11, 16];
  function frame(t, menu) {
    const quality = config.grade,
      range = ranges[quality],
      detail = details[quality];
    clock.value = t;
    wind.value = reduce ? 0 : rain.visible ? 1 : 0.55;
    for (const site of pensides) {
      const { pen } = site;
      const dx = Math.abs(Math.abs(cam.position.x - pen.x) - 11.5),
        dz = Math.max(0, Math.abs(cam.position.z - pen.z) - 14),
        d = dx * dx + dz * dz;
      if (menu || d > range * range) {
        if (site.mesh) site.mesh.visible = false;
        continue;
      }
      if (!site.mesh) build(site);
      site.mesh.visible = true;
      site.mesh.geometry.setDrawRange(
        0,
        d < detail * detail ? site.near : site.far,
      );
    }
  }
  return { frame };
})();
