"use strict";
// Every dimension here is relative to the centre of the existing open gate.
// The drives live inside the fence footprint. Nothing crosses the walkable gap.
const gateworks17 = (() => {
  const gates = [],
    sides = [-1, 1];
  let state = 0x713ca6;
  const random = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;

  // The park's old brass animal stamps. Each keeper has left a maintenance slip
  // in the drive cabinet. These are observations, independent of the collar puzzle.
  const records = {
    0: [
      "M12 38L6 21Q9 8 28 19L50 14L72 19Q91 8 94 21L88 38L92 59L79 74L63 86H37L21 74L8 59ZM16 29L38 39L30 26L46 36L50 19L54 36L70 26L62 39L84 29L78 46L58 56L77 51L72 62L54 65L50 76L46 65L28 62L23 51L42 56L22 46Z",
      "Scratch marks",
      "on our side.",
    ],
    1: [
      "M6 28Q25 28 45 43Q49 21 63 23Q83 22 94 42L72 39L67 45Q60 78 31 74L7 85L18 66L35 58Q14 51 6 28M56 33a4 4 0 1 0 8 0a4 4 0 1 0 -8 0",
      "It knows the",
      "closing call.",
    ],
    2: [
      "M7 51Q3 8 36 21Q50 9 64 21Q97 8 93 51L76 74L61 55L59 77Q59 86 69 76L75 81Q46 107 43 77L39 55L24 74ZM25 29L31 57L38 46ZM75 29L69 57L62 46Z",
      "New brace bent",
      "by morning.",
    ],
    3: [
      "M3 46L12 40L32 39L38 29L49 29L56 35L78 32L97 43L78 63L51 55L18 74L8 70L34 54L29 50L25 58L21 51L18 58L14 51L8 55ZM42 36l7 2l-7 5Z",
      "The dry pen",
      "still floods.",
    ],
    5: [
      "M19 40Q30 3 53 18Q74 9 81 40C106 30 99 72 79 63Q50 106 22 63C1 72 -6 30 19 40ZM50 43C24 22 20 57 35 61Q26 78 50 78Q74 78 65 61C80 57 76 22 50 43ZM30 46l9 -2l2 9l-9 2ZM70 46l-9 -2l-2 9l9 2ZM39 64h22l-11 5Z",
      "Twice today it",
      "untied the wire.",
    ],
    6: [
      "M45 92L30 61L10 46L31 49L14 34L9 10L20 27L34 39L29 7L40 30L44 46H56L60 30L71 7L66 39L80 27L91 10L86 34L69 49L90 46L70 61L55 92ZM35 55L46 60L44 66ZM65 55L54 60L56 66Z",
      "The reflection",
      "came back alone.",
    ],
    7: [
      "M18 81C4 51 80 73 64 47C56 36 23 54 22 30Q20 16 40 12L65 15L74 25L58 31L41 27C24 42 77 24 83 53C90 84 36 67 18 81ZM54 20l7 1l-3 4ZM72 28L91 25L84 29L88 34Z",
      "Found a watch",
      "in the shed skin.",
    ],
    8: [
      "M35 90L38 48L14 34L13 23L31 25L28 10L37 10L41 28L54 26L58 8L67 9L63 28L72 39L87 47L83 60L61 58L65 90ZM56 36l9 2l-5 6ZM44 53l12 3l-5 9l-10 -3ZM55 70l5 9l-10 6l-3 -11Z",
      "Top rail loose.",
      "Ladder missing.",
    ],
    10: [
      "M15 41C0 19 25 3 37 21Q50 16 63 21C75 3 100 19 85 41Q105 82 50 88Q-5 82 15 41ZM21 60Q21 37 39 39Q48 43 36 61Q27 71 21 60ZM79 60Q79 37 61 39Q52 43 64 61Q73 71 79 60ZM38 68L62 68L50 79Z",
      "Paving shakes",
      "before it wakes.",
    ],
    12: [
      "M11 42Q8 12 36 20L43 27H57L64 20Q92 12 89 42Q98 65 68 70L80 84H61L54 72H46L39 84H20L32 70Q2 65 11 42ZM16 33a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M66 33a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M20 52Q50 75 80 52Q50 62 20 52Z",
      "No insects left",
      "in the traps.",
    ],
    13: [
      "M43 36L33 12L46 27L50 23L54 27L67 12L57 36Q77 16 92 21Q98 48 76 55Q90 70 75 86L56 65L50 85L44 65L25 86Q10 70 24 55Q2 48 8 21Q23 16 43 36ZM21 32L39 46L19 42ZM79 32L61 46L81 42ZM34 55L41 62L27 69ZM66 55L59 62L73 69Z",
      "Glass replaced.",
      "It hatched again.",
    ],
    14: [
      "M9 12L37 31L50 24L63 31L91 12L78 43L89 62L68 59L58 86H42L32 59L11 62L22 43ZM24 42L43 49L44 63ZM76 42L57 49L56 63ZM41 71H59L50 79Z",
      "All three sets",
      "of tracks lead in.",
    ],
    15: [
      "M3 32Q29 34 45 16L50 20L55 16Q71 34 97 32Q87 53 55 60Q50 91 22 87Q49 82 45 60Q13 53 3 32ZM17 39L43 47L38 52ZM83 39L57 47L62 52Z",
      "Tail marks on",
      "the ceiling.",
    ],
    17: [
      "M38 40L17 23L18 8L24 21L43 33Q50 24 57 33L76 21L82 8L83 23L62 40L87 30L98 48L85 37L65 46L87 49L93 71L82 55L64 53L81 69L73 90L74 70L62 62Q50 92 38 62L26 70L27 90L19 69L36 53L18 55L7 71L13 49L35 46L15 37L2 48L13 30ZM50 45L44 54L50 64L56 54Z",
      "Fresh web in",
      "the sealed motor.",
    ],
    18: [
      "M8 59Q8 35 29 32L33 15L46 30L65 34L91 61L87 75Q78 68 67 65L43 63L40 78L30 78L28 64L19 65L16 78L7 78ZM30 38L43 37L48 57L35 57ZM58 42l8 1l-5 6Z",
      "Full trough.",
      "No shadow.",
    ],
  };

  // Repaint the original canvases in place. The scripted name swaps in dread.js
  // still own these maps, including the transition back to the ordinary sign.
  function enamel(b, stamp) {
    const map = signs.get(names[b.id] + "#163331#e9d9ac");
    if (!map) return;
    const canvas = map.image;
    canvas.width = compactGPU ? 512 : 768;
    canvas.height = compactGPU ? 108 : 162;
    const c = canvas.getContext("2d");
    c.scale(canvas.width / 768, canvas.height / 162);
    const base = c.createLinearGradient(0, 0, 0, 162);
    base.addColorStop(0, "#132b25");
    base.addColorStop(0.39, "#245345");
    base.addColorStop(1, "#0b2927");
    c.fillStyle = base;
    c.fillRect(0, 0, 768, 162);
    c.strokeStyle = "#cfa967";
    c.lineWidth = 3;
    c.strokeRect(8, 8, 752, 146);
    c.lineWidth = 1;
    c.strokeRect(14, 14, 740, 134);
    c.beginPath();
    c.arc(86, 81, 55, 0, pi * 2);
    c.lineWidth = 3;
    c.stroke();
    c.fillStyle = "#edcb86";
    c.save();
    c.translate(36, 31);
    c.fill(new Path2D(stamp), "evenodd");
    c.restore();
    c.textAlign = "center";
    c.font = "bold 104px Georgia";
    c.fillStyle = "#081b18";
    c.fillText(names[b.id], 400, 121, 467);
    c.fillStyle = "#ffe8b6";
    c.fillText(names[b.id], 398, 116, 467);
    c.fillStyle = "#dcb572";
    c.fillRect(653, 36, 2, 90);
    c.font = "bold 19px monospace";
    c.fillText("PEN", 702, 57);
    c.font = "bold 55px monospace";
    c.fillText(String(b.id + 1).padStart(2, "0"), 702, 113);
    for (let j = 0; j < 1850; j++) {
      const x = random() * 768,
        y = random() * 162;
      const edge = Math.min(x, 768 - x, y, 162 - y) < 15;
      c.fillStyle = edge ? "#552c1d99" : j % 3 ? "#140e1030" : "#edca9420";
      c.fillRect(x, y, 0.6 + random() * 5, 0.7 + random() * 3);
      if (j % 23 === 0) {
        c.fillStyle = "#1b130c21";
        c.fillRect(x, 0, 1 + random() * 6, 8 + 90 * random() ** 3);
      }
    }
    map.needsUpdate = true;
    // Mount ahead of the road's drooping utility line, between the canopy braces.
    for (const board of scene.children) {
      if (board.material?.map !== map) continue;
      const side = Math.sign(board.position.z - b.z);
      board.position.set(b.x - 5, 3.59, b.z + side * 16.94);
      board.scale.set(3.78 / 4.55, 0.8 / 0.9, 1);
    }
  }

  // Upper half holds the salvaged mesh and a pressure dial. Lower half holds
  // all fifteen slips. The cut-outs share one draw per nearby entrance.
  const sheet = texture(1024, 1024, (c) => {
    c.save();
    c.beginPath();
    c.rect(0, 0, 768, 512);
    c.clip();
    for (let i = -13; i < 22; i++) {
      for (const s of sides) {
        c.beginPath();
        for (let j = -1; j <= 25; j++) {
          const y = 22 * j,
            x = 40 * i + 20 * j * s;
          const gap = Math.hypot(x - 582, 2 * y - 901);
          if (gap < 109 + random() * 45) {
            c.moveTo(x + random() * 21 - 11, y + 5);
          } else {
            c.lineTo(
              x + 2.4 * Math.sin(j + i * 0.4),
              y + 0.64 * j * Math.sin(x * 0.01),
            );
          }
        }
        c.strokeStyle = i % 3 ? "#483e35" : "#62432e";
        c.lineWidth = 3.9;
        c.stroke();
        c.strokeStyle = s === 1 ? "#a59d7e" : "#6d7670";
        c.lineWidth = 1.55;
        c.stroke();
      }
    }
    c.restore();
    c.save();
    c.translate(896, 128);
    c.fillStyle = "#dcc592";
    c.beginPath();
    c.arc(0, 0, 120, 0, pi * 2);
    c.fill();
    for (let i = -15; i <= 15; i++) {
      c.save();
      c.rotate(i * 0.152);
      c.fillStyle = i > 7 ? "#a7371e" : "#282427";
      c.fillRect(-2, -110, 4, i % 5 ? 11 : 24);
      c.restore();
    }
    c.rotate(0.38);
    c.fillStyle = "#9c281c";
    c.fillRect(-4, -96, 8, 123);
    c.fillStyle = "#282427";
    c.fillRect(-9, -9, 18, 18);
    c.restore();
    [...pens.keys()].forEach((id, index) => {
      const [, line1, line2] = records[id];
      c.save();
      c.translate((index % 4) * 256 + 4, 516 + (index >> 2) * 128);
      c.fillStyle = "#e8d39e";
      c.fillRect(0, 0, 248, 120);
      c.fillStyle = "#95371f";
      c.fillRect(4, 4, 240, 27);
      c.fillStyle = "#fff1c6";
      c.font = "bold 18px monospace";
      c.fillText("KALANG / NIGHT LOG", 19, 24);
      for (let j = 0; j < 2; j++) {
        c.fillStyle = "#ad9164";
        c.fillRect(10, 70 + j * 38, 225, 2);
        c.fillStyle = "#232421";
        c.font = "italic bold 30px Georgia";
        c.fillText(j ? line2 : line1, 12, 64 + j * 38, 222);
      }
      for (let j = 0; j < 18; j++) {
        c.fillStyle = "#6b2b1633";
        c.fillRect(random() * 248, 92 + random() * 23, 3, 8);
      }
      c.restore();
    });
  });
  const print = new T.MeshLambertMaterial({
    map: sheet,
    alphaTest: 0.39,
    side: T.DoubleSide,
    emissive: 0x24221e,
    emissiveMap: sheet,
  });
  const metal = new T.MeshPhongMaterial({
    vertexColors: true,
    map: patina,
    specular: 0x42392e,
    shininess: 31,
    color: new T.Color(1.64, 1.64, 1.64),
  });

  // Bake each rigid assembly once. A single articulated wheel and bar can then
  // move without re-uploading vertices or rebuilding instance lists.
  const barrel = new T.CylinderGeometry(0.5, 0.5, 1, 10);
  function assembly(draw) {
    const xyz = [],
      normal = [],
      colour = [],
      uv = [],
      index = [];
    function add(g, paint, rect) {
      const n = xyz.length / 3,
        a = g.attributes,
        col = new T.Color(paint);
      xyz.push(...a.position.array);
      normal.push(...a.normal.array);
      for (const i of g.index.array) index.push(n + i);
      for (let i = 0; i < a.position.count; i++) {
        colour.push(col.r, col.g, col.b);
        const u = a.uv.getX(i),
          v = a.uv.getY(i);
        if (rect)
          uv.push(
            (rect[0] + u * rect[2]) / 1024,
            1 - (rect[1] + (1 - v) * rect[3]) / 1024,
          );
        else uv.push(u, v);
      }
      g.dispose();
    }
    function block(c, x, y, z, w, h, d, a = 0) {
      add(
        geometries.box.clone().scale(w, h, d).rotateZ(a).translate(x, y, z),
        c,
      );
    }
    function pipe(c, x, y, z, size, length, a = 0, front = false) {
      const g = barrel.clone().scale(size, length, size);
      if (front) g.rotateX(pi / 2);
      else g.rotateZ(a);
      add(g.translate(x, y, z), c);
    }
    function card(x, y, z, w, h, a, rect) {
      add(
        plane.clone().scale(w, h, 1).rotateZ(a).translate(x, y, z),
        0xffffff,
        rect,
      );
    }
    draw(block, pipe, card);
    const g = new T.BufferGeometry();
    g.setIndex(index);
    for (const [key, data, size] of [
      ["position", xyz, 3],
      ["normal", normal, 3],
      ["color", colour, 3],
      ["uv", uv, 2],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(data, size));
    g.computeBoundingSphere();
    return g;
  }
  const black = 0x1b201d,
    steel = 0x515d57,
    brass = 0xb79259,
    copper = 0x885134,
    green = 0x34554b,
    enamelRed = 0xb74927,
    nickel = 0xa1a496;

  const housing = assembly((box, rod) => {
    box(black, 0, 3.59, 0.83, 3.91, 0.91, 0.2);
    for (const s of sides) {
      box(copper, 0, 3.59 + s * 0.424, 0.939, 3.86, 0.044, 0.052);
      box(brass, 1.916 * s, 3.59, 0.932, 0.046, 0.84, 0.055);
      box(steel, 1.62 * s, 3.74, 0.52, 0.144, 0.72, 0.47);
      for (const y of [3.17, 4.01])
        rod(brass, 1.908 * s, y, 0.972, 0.069, 0.045, 0, true);
      // Twin return guides, hydraulic glands and the lower edge of the lintel.
      box(steel, 1.854 * s, 2.72, -0.156, 0.114, 0.96, 0.15);
      box(black, 2.24 * s, 2.95, 0.126, 0.49, 0.46, 0.32);
      box(green, 2.28 * s, 2.945, 0.3, 0.36, 0.34, 0.056);
      rod(copper, 2.32 * s, 2.93, 0.329, 0.262, 0.033, 0, true);
      rod(brass, 2.32 * s, 2.93, 0.359, 0.135, 0.047, 0, true);
      box(steel, 3.9 * s, 2.978, 0.136, 3.28, 0.061, 0.06);
      box(copper, 3.9 * s, 0.515, 0.137, 3.28, 0.062, 0.055);
      box(steel, 5.51 * s, 1.75, 0.084, 0.094, 2.63, 0.136);
    }
    // Bolted pump cabinet set between the hazard post and the UV tank.
    box(black, 2.75, 1.805, 0.126, 0.92, 1.63, 0.15);
    box(green, 2.75, 1.792, 0.21, 0.87, 1.57, 0.064);
    box(steel, 2.75, 2.636, 0.171, 1.04, 0.065, 0.32);
    box(copper, 2.75, 2.601, 0.322, 1.04, 0.045, 0.032);
    rod(black, 2.75, 1.47, 0.248, 0.573, 0.052, 0, true);
    rod(copper, 2.75, 1.47, 0.275, 0.372, 0.033, 0, true);
    rod(black, 2.75, 2.329, 0.251, 0.383, 0.092, 0, true);
    rod(brass, 2.75, 2.329, 0.301, 0.344, 0.029, 0, true);
  });

  const conduit = assembly((box, rod) => {
    for (const s of sides) {
      const x = 2.303 * s;
      rod(copper, x, 1.746, 0.23, 0.078, 2.1);
      for (const y of [0.84, 1.41, 2.21, 2.63])
        rod(brass, x, y, 0.23, 0.116, 0.079);
      for (const y of [0.86, 2.67]) {
        box(steel, 2 * s, y, 0.291, 0.563, 0.075, 0.051);
        rod(nickel, 1.84 * s, y, 0.319, 0.048, 0.036, 0, true);
      }
      for (const y of [1.08, 2.54])
        rod(brass, 2.75 + s * 0.376, y, 0.242, 0.057, 0.043, 0, true);
      rod(steel, 2.75 + s * 0.195, 0.717, 0.166, 0.102, 0.565);
      rod(copper, 2.75 + s * 0.195, 0.846, 0.166, 0.152, 0.133);
      for (let j = 0; j < 5; j++)
        box(
          black,
          2.75 + s * 0.293,
          2.215 + j * 0.052,
          0.253,
          0.113,
          0.028,
          0.04,
        );
      // Ceramic tensioners and a pair of unequally sagging insulated leads.
      for (let k = 0; k < 2; k++) {
        const y = 3.274 + 0.174 * k;
        for (let j = 0; j < 3; j++)
          rod(
            brass,
            s * 5.51,
            y - 0.045 + j * 0.044,
            0.04,
            0.171 - j * 0.016,
            0.034,
          );
        for (let j = 0; j < 8; j++) {
          const arc = (i) =>
            y +
            0.11 * (1 - i / 8) -
            (0.255 - 0.11 * k) * Math.sin((i * pi) / 8);
          const h = arc(j),
            dy = arc(j + 1) - h;
          box(
            k ? black : copper,
            s * (2.07 + (j + 0.5) * 0.43),
            h + dy / 2,
            0.05,
            Math.hypot(0.43, dy) + 0.005,
            0.029,
            0.03,
            s * Math.atan2(dy, 0.43),
          );
        }
      }
      for (const y of [0.559, 1.009, 2.49, 2.95])
        box(copper, 5.51 * s, y, 0.146, 0.146, 0.071, 0.068);
    }
    // A repair clamp over the broken return, under the old animal board.
    rod(black, -2.593, 1.82, 0.16, 0.079, 1.805);
    rod(copper, -2.471, 0.942, 0.17, 0.095, 0.32, pi / 2);
    rod(copper, -2.471, 2.705, 0.17, 0.095, 0.32, pi / 2);
    for (const y of [1.11, 1.22, 2.63])
      rod(brass, -2.593, y, 0.16, 0.115, 0.065);
    box(black, 2.75, 1.934, 0.248, 0.663, 0.344, 0.049);
    box(brass, 2.75, 2.103, 0.282, 0.174, 0.044, 0.031);
    for (let i = 0; i < 5; i++)
      box(steel, 2.75, 1.052 + i * 0.029, 0.255, 0.51, 0.014, 0.034);
  });

  const wheel = assembly((box, rod) => {
    for (let j = 0; j < 18; j++) {
      const a = (j * pi) / 9;
      const x = Math.cos(a),
        y = Math.sin(a);
      box(
        j % 5 ? enamelRed : copper,
        x * 0.233,
        y * 0.233,
        0,
        0.041,
        0.092,
        0.041,
        a,
      );
      if (j % 3 === 0)
        box(
          j ? enamelRed : brass,
          x * 0.121,
          y * 0.121,
          0,
          0.221,
          0.029,
          0.023,
          a,
        );
    }
    rod(brass, 0, 0, 0, 0.124, 0.055, 0, true);
    rod(steel, 0, 0, 0.032, 0.067, 0.021, 0, true);
  });
  const lift = assembly((box) => {
    box(steel, 0, 0.245, -0.182, 3.61, 0.42, 0.105);
    for (let j = 0; j < 4; j++)
      box(black, 0, 0.105 + j * 0.079, -0.123, 3.58, 0.014, 0.024);
    box(black, 0, 0, -0.167, 3.68, 0.144, 0.153);
    for (const s of sides) {
      box(brass, s * 1.73, 0.05, -0.173, 0.111, 0.234, 0.19);
      for (let j = 0; j < 5; j++)
        box(
          0xc7943d,
          s * (1.017 + 0.142 * j),
          0,
          -0.167,
          0.07,
          0.126,
          0.159,
          -s * 0.48,
        );
    }
  });
  function addGate(b, side, index) {
    const root = new T.Group();
    root.name = "Gate drive / " + names[b.id];
    root.position.set(b.x - 5, 0, b.z + 16 * side);
    root.scale.z = side;
    root.visible = false;
    scene.add(root);
    const panel = assembly((box, rod, card) => {
      for (const s of sides) {
        card(
          3.9 * s,
          1.746,
          0.114,
          3.24 * s,
          2.457,
          0,
          s > 0 ? [2, 2, 764, 508] : [766, 510, -764, -508],
        );
      }
      card(2.75, 2.329, 0.317, 0.326 * side, 0.326, 0, [768, 0, 256, 256]);
      card(2.75, 1.936, 0.276, 0.621 * side, 0.307, (random() - 0.5) * 0.079, [
        256 * (index % 4),
        512 + 128 * (index >> 2),
        256,
        128,
      ]);
    });
    const add = (g, material = metal) => {
      const o = new T.Mesh(g, material);
      o.receiveShadow = true;
      root.add(o);
      return o;
    };
    add(housing);
    const drive = add(wheel);
    drive.position.set(2.75, 1.47, 0.306);
    gates.push({
      root,
      b,
      drive,
      bar: add(lift),
      pipes: add(conduit),
      panels: add(panel, print),
      angle: random() * pi,
    });
  }
  let i = 0;
  for (const b of pens.values()) {
    enamel(b, records[b.id][0]);
    for (const side of sides) addGate(b, side, i);
    i++;
  }
  // All 15 cabinets have a solid low-detail body in the static park.
  // Their centres are at least 40 m apart, so a single service assembly
  // and one live name plate can supply the close detail for both faces.
  let cabinet;
  function makeCabinet(){
    const root=new T.Group();
    root.name="K17 / isolation console";
    scene.add(root);
    const casework=new T.Mesh(assembly((box,rod)=>{
      box(steel,0,1.82,0,1.32,.049,.51);
      for(const s of sides){
        // Corner edging, enamel service doors and recessed service plates.
        box(black,0,.22,s*.456,1.55,.16,.037);
        box(steel,0,.911,s*.49,1.54,.88,.068);
        box(black,0,1.19,s*.53,1.42,.45,.042);
        box(brass,0,1.412,s*.54,1.46,.033,.046);
        box(copper,0,.969,s*.54,1.46,.024,.046);
        box(green,0,.697,s*.538,1.36,.45,.062);
        box(black,0,.82,s*.581,.93,.147,.072);
        for(let i=-3;i<=3;i++){
          box(i===-3?enamelRed:i===3?brass:0xe0d199,i*.13,.827,s*.628,.104,.09,.062);
          box(black,i*.13,.832,s*.661,.054,.014,.012);
        }
        for(let i=0;i<4;i++)box(black,0,.51+.059*i,s*.576,.71,.034,.047);
        for(const x of sides){
          box(black,.718*x,.729,s*.511,.079,1.346,.1);
          box(brass,.72*x,.742,s*.566,.028,1.319,.025);
          box(brass,.526*x,.59,s*.58,.162,.072,.053);
          for(const y of [.22,.929,1.475]){
            rod(black,.68*x,y,s*.549,.064,.085,0,true);
            rod(nickel,.68*x,y,s*.594,.036,.017,0,true);
          }
          for(let n=0;n<4;n++)box(0xbe8b37,x*(.114+n*.166),.223,s*.483,.067,.116,.022,-.45*s);
        }
        // Pressure buffers along each edge. No protrusions in the route.
        box(black,s*.789,.9,0,.054,1.09,.75);
        box(green,s*.824,.88,0,.043,.988,.61);
        for(let k=0;k<7;k++)box(black,s*.85,.55+k*.079,0,.043,.033,.41);
        for(const z of [-.367,.367]){
          rod(copper,s*.815,.8,z,.067,1.27);
          for(const y of [.28,1.296])rod(nickel,s*.814,y,z,.093,.095);
        }
        box(brass,0,1.554,s*.532,1.696,.037,.016);
        box(black,0,1.843,s*.2,1.24,.043,.031);
        for(let i=-3;i<=3;i++)box(black,.194*i,1.711,s*.23,.029,.19,.026);
      }
    }),metal);
    root.add(casework);
    const lum=new T.Mesh(assembly(box=>{
      for(const s of sides)for(const x of sides)
        box(0xffffff,.522*x,.79,s*.589,.087,.133,.044);
    }),new T.MeshBasicMaterial({color:0xffb546}));
    root.add(lum);
    const map=texture(512,144,()=>{}), plate=new T.MeshBasicMaterial({map});
    const screen=new T.Mesh(new T.PlaneGeometry(1.343,.39),plate);
    screen.position.set(0,1.19,.554);root.add(screen);
    const back=screen.clone();
    back.position.z=-.554;back.rotation.y=pi;root.add(back);
    const bolt=new T.Mesh(assembly(box=>{
      for(const s of sides)box(brass,0,0,s*.493,.6,.045,.054);
    }),metal);
    bolt.position.set(0,.36,0);root.add(bolt);
    return {root,map,lum,bolt};
  }
  function cabinetFrame(t,menu){
    let nearest=null,d=18**2;
    if(!menu||mode==="film")for(const pen of pens.values()){
      const distance=(cam.position.x-pen.x)**2+(cam.position.z-pen.z)**2;
      if(distance<d){d=distance;nearest=pen}
    }
    if(!nearest){if(cabinet)cabinet.root.visible=false;return}
    const b=nearest,unit=cabinet??=makeCabinet();
    const {root,lum,map,bolt}=unit;
    root.visible=true;
    root.position.set(b.x,0,b.z);
    const name=rollCall17.name(b.id);
    const state=name?"NAME RETURNED":b.done?"SECURED":rollCall17.calm(b)?"LISTENING":
      campaignNight()===-2?"OFFLINE":b.freeze>0?"UV HOLD":"CONTAINMENT";
    if(unit.pen!==b){bolt.position.x=b.done?.292:-.292;unit.pen=b}
    const progress=reduce?1:Math.min(1,Math.max(0,t-(unit.last??0))*8);
    unit.last=t;
    bolt.position.x+=((b.done?.292:-.292)-bolt.position.x)*progress;
    if(unit.state===state&&unit.id===b.id&&unit.name===name)return;
    unit.state=state;unit.id=b.id;unit.name=name;
    const c=map.image.getContext("2d"),ink=b.done||state==="LISTENING"?"#8ffff0":state==="UV HOLD"?"#dcbeff":"#ffcd63";
    lum.material.color.set(ink);
    c.fillStyle="#071b18";c.fillRect(0,0,512,144);
    c.fillStyle=c.strokeStyle=ink;
    c.strokeRect(7,7,498,130);
    c.save();c.translate(18,17);c.scale(1.07,1.07);
    c.fill(new Path2D(records[b.id][0]),"evenodd");c.restore();
    c.textAlign="left";c.font="bold 22px monospace";
    c.fillText("K-17  /  "+String(b.id+1).padStart(2,"0")+"   "+state,137,49,346);
    c.fillRect(136,62,346,2);
    c.font="bold 54px Georgia";
    c.fillText((name||names[b.id]).toUpperCase(),135,114,351);
    c.fillStyle="#03120b3a";for(let i=2;i<144;i+=4)c.fillRect(0,i,512,1);
    map.needsUpdate=true;
  }
  return {
    drive: gates[0].root,
    mark(id) { return records[id]?.[0]; },
    hardware(parent,draw) {
      const mesh=new T.Mesh(assembly(draw),metal);
      parent.add(mesh);
      return mesh;
    },
    frame(t, menu) {
      cabinetFrame(t,menu);
      const level = config.grade;
      const far = 14 + level * 5,
        near = 8 + level * 2;
      for (const gate of gates) {
        const { root, b, drive, bar, pipes, panels } = gate;
        const d = root.position.distanceToSquared(cam.position);
        root.visible = d < far * far && (!menu || mode === "film");
        if (!root.visible) continue;
        const close = d < near * near;
        panels.visible = pipes.visible = close && level > 0;
        drive.visible = bar.visible = close;
        if (!close) continue;
        // A short safety stroke only. Even when fully extended, the lower
        // rail clears the path by over 2.5 m. Secured gates stay retracted.
        const rise =
          b.done || reduce || menu
            ? 1
            : 1 - T.MathUtils.smoothstep(Math.sqrt(d), 2.5, 7.75);
        bar.position.y = campaignNight()===-2 ? .84 : 2.783 + rise * .25;
        drive.rotation.z = gate.angle + rise * 2.71;
      }
    },
  };
})();
