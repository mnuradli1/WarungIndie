"use strict";
// The ticket, the deer fence and the alarm advance separate, skippable scenes.
// Keep progression in the campaign save. The actors are only a view of it.
const { openingFrame, openingReset, depotCast } = (() => {
  Object.assign(shots, {
    visitors: [-4, 1.5, 59, -2.1, 1.16, 60.8, -1, 1.3, 63, ""],
    chapter0: [-6.2, 1.5, 60.5, -6, 1.5, 59.3, -6, 1.43, 58, chapters[0][4]],
    deerWatch: [-19, 1.28, 39, -20, 1.28, 39, -22.6, 1.26, 39, ""],
    lastCall: [
      -20,
      1.5,
      21,
      -20,
      1.5,
      21,
      -20,
      1.75,
      15,
      "Attention, visitors. Leave the park immediately. Use the south gate.",
    ],
    bow: [-20, 1.5, 21, -20, 1.5, 21, -20, 3.4, 15, ""],
    borrowed: [-20, 1.5, 21, -20, 1.5, 21, -20, 1.74, 19, ratriClips.face.text],
    parkTitle: [-20, 1.5, 21, -20, 1.5, 21, -20, 1.74, 19, ""],
  });
  cuts.chapter0 = ["visitors", "chapter0"];
  cuts.deerWatch = ["deerWatch"];
  cuts.chapter1 = ["lastCall", "bow", "borrowed", "parkTitle", "chapter1"];

  const ease = (x, a, b) => T.MathUtils.smoothstep(x, a, b);
  const dark = 0x251c1c,
    cream = 0xffe5b8,
    red = 0xd34028;
  const sides = [-1, 1];
  let stage, crowd, family, girl, sister, herd, giant, bell, veil, title;
  let current, start, shot, chime;
  let failedLamps = null,
    unlitColor;
  function powerCut(on) {
    if (on && !failedLamps) {
      unlitColor = staticUnlit.color.clone();
      staticUnlit.color.setHex(0x151722);
      failedLamps = lamps.filter((l) => l.aura?.visible);
      for (const l of failedLamps) l.aura.visible = false;
    } else if (!on && failedLamps) {
      staticUnlit.color.copy(unlitColor);
      for (const l of failedLamps) l.aura.visible = true;
      failedLamps = null;
    }
  }

  // Batch rigid parts by joint with vertex colors. Reuse all meshes on replay.
  const stained = new T.MeshLambertMaterial({
    vertexColors: true,
    map: tissue,
    color: new T.Color(1.72, 1.72, 1.72),
  });
  const cloth = texture(128, 128, (c, w, h) => {
    c.fillStyle = "#fff";
    c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.34;
    c.drawImage(tissue.image, 0, 0, w, h);
  });
  cloth.colorSpace = T.NoColorSpace;
  const fabric = new T.MeshLambertMaterial({
    vertexColors: true,
    map: cloth,
    color: new T.Color(1.12, 1.12, 1.12),
  });
  // Shared soft shadow with individual contact patches under the feet.
  const prints = new Map();
  function contact(root, hooves = false) {
    if (!prints.has(hooves)) {
      const map = texture(128, 128, (c) => {
        function shade(x, y, w, h, density) {
          c.save();
          c.translate(x, y);
          c.scale(w, h);
          const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
          g.addColorStop(0, "#000");
          g.addColorStop(0.43, "#000b");
          g.addColorStop(1, "#0000");
          c.fillStyle = g;
          c.globalAlpha = density;
          c.fillRect(-1, -1, 2, 2);
          c.restore();
        }
        shade(63, 56, 57, 53, 0.65);
        for (const s of sides)
          if (hooves)
            for (const j of sides) shade(64 + s * 12, 68 + j * 23, 11, 11, 0.9);
          else shade(64 + s * 13, 68 + s * 9, 12, 19, 0.96);
      });
      prints.set(
        hooves,
        new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
      );
    }
    const print = new T.Mesh(
      new T.PlaneGeometry(1.48, hooves ? 1.96 : 1.36),
      prints.get(hooves),
    );
    print.rotation.x = -pi / 2;
    print.position.y = 0.024;
    root.add(print);
  }
  function model(parent, draw, fine = false) {
    const pos = [],
      nor = [],
      rgb = [],
      uv = [],
      idx = [];
    const sphere = new T.SphereGeometry(1, fine ? 16 : 8, fine ? 10 : 5);
    const tube = new T.CylinderGeometry(0.82, 1, 1, fine ? 12 : 7);
    const pivot = new T.Object3D(),
      up = new T.Vector3(0, 1, 0);
    function add(template, color) {
      pivot.updateMatrix();
      const g = template.clone().applyMatrix4(pivot.matrix);
      const n = pos.length / 3,
        c = new T.Color(color);
      for (let i of g.index.array) idx.push(i + n);
      for (let i = 0; i < g.attributes.position.count; i++)
        rgb.push(c.r, c.g, c.b);
      pos.push(...g.attributes.position.array);
      nor.push(...g.attributes.normal.array);
      uv.push(...g.attributes.uv.array);
      g.dispose();
    }
    function oval(c, x, y, z, w, h, d, rx = 0, rz = 0) {
      pivot.position.set(x, y, z);
      pivot.rotation.set(rx, 0, rz);
      pivot.scale.set(w, h, d);
      add(sphere, c);
    }
    function rod(c, a, b, radius) {
      const from = new T.Vector3(...a),
        to = new T.Vector3(...b);
      pivot.position.lerpVectors(from, to, 0.5);
      pivot.scale.set(radius, from.distanceTo(to), radius);
      pivot.quaternion.setFromUnitVectors(up, to.sub(from).normalize());
      add(tube, c);
    }
    // Horizontal sections maintain a continuous silhouette at collars and cuffs.
    function form(c, rows) {
      const segments = fine ? 18 : 12;
      const positions = [],
        coords = [],
        triangles = [];
      rows.forEach(([y, width, depth, z = 0, x = 0], i) => {
        for (let j = 0; j <= segments; j++) {
          const a = (2 * pi * j) / segments;
          positions.push(x + width * Math.sin(a), y, z + depth * Math.cos(a));
          coords.push(j / segments, i / (rows.length - 1));
          const k = i * (segments + 1) + j;
          if (i && j)
            triangles.push(
              k - segments - 2,
              k - segments - 1,
              k,
              k - segments - 2,
              k,
              k - 1,
            );
        }
      });
      const g = new T.BufferGeometry();
      g.setIndex(triangles);
      g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(coords, 2));
      g.computeVertexNormals();
      pivot.position.set(0, 0, 0);
      pivot.rotation.set(0, 0, 0);
      pivot.scale.setScalar(1);
      add(g, c);
      g.dispose();
    }
    draw(oval, rod, form);
    sphere.dispose();
    tube.dispose();
    const geometry = new T.BufferGeometry();
    geometry.setIndex(idx);
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    for (const [name, data] of [
      ["position", pos],
      ["normal", nor],
      ["color", rgb],
    ])
      geometry.setAttribute(name, new T.Float32BufferAttribute(data, 3));
    const mesh = new T.Mesh(geometry, fabric);
    parent.add(mesh);
    return mesh;
  }

  function visitor(group, x, z, yaw, shirt, size, role) {
    const root = groupIn(group, x, 0, z);
    const child = size < 0.8,
      ratri = role === "ratri";
    const skin = ratri
      ? 0xc98663
      : child
        ? 0xd69973
        : x < 0
          ? 0x9c6046
          : x > 2
            ? 0xbd805a
            : 0xb37254;
    root.rotation.y = yaw;
    root.scale.setScalar(size);
    contact(root);
    const waist = groupIn(root, 0, 0.868, 0),
      upper = groupIn(waist, 0, -0.868, 0);
    const head = groupIn(upper, 0, child ? 1.537 : 1.554, 0.017);
    head.name = "visitor-head";
    head.scale.set(
      child ? 1.29 : ratri ? 1 : 1.04 + Math.sin(x * 7) * 0.054,
      child ? 1.23 : 1,
      child ? 1.28 : 1,
    );
    if (!ratri && !child) upper.scale.x = 1.06 + 0.07 * Math.cos(x * 11);
    const portrait = portrait17(
      head,
      ratri
        ? "ratri"
        : child
          ? role || "child"
          : shirt === 0xe68966
            ? "friend"
            : "guest",
      skin,
      Math.round(x * 100),
    );
    const arms = [],
      legs = [],
      knees = [];
    model(
      upper,
      (o, r, form) => {
        form(skin, [
          [1.35, 0.079, 0.068],
          [1.405, 0.055, 0.052],
          [1.46, 0.047, 0.05],
          [1.535, 0.054, 0.062, 0.005],
        ]);
        form(shirt, [
          [0.73, 0.217, 0.164, 0.002, -0.011],
          [0.747, 0.219, 0.161, 0.002, -0.011],
          [0.762, 0.217, 0.159, 0, -0.011],
          [0.785, 0.212, 0.149, 0, -0.014],
          [0.8, 0.209, 0.141, 0, -0.016],
          [0.91, 0.183, 0.121, 0, -0.021],
          [1.024, 0.152, 0.108, 0, -0.018],
          [1.112, 0.154, 0.12],
          [1.216, 0.177, 0.142, 0.006],
          [1.33, 0.19, 0.114],
          [1.364, 0.177, 0.106],
          [1.399, 0.081, 0.067],
          [1.403, 0.047, 0.041],
        ]);
        if (ratri) {
          o(0x98251e, 0, 1.395, 0.008, 0.105, 0.042, 0.098);
          o(red, -0.014, 1.37, 0.033, 0.104, 0.026, 0.104, 0.12, -0.16);
          form(0xb03026, [
            [1.01, 0.04, 0.01, 0.164, -0.085],
            [1.18, 0.042, 0.018, 0.158, -0.062],
            [1.29, 0.039, 0.016, 0.145, -0.041],
            [1.343, 0.033, 0.018, 0.115, -0.026],
            [1.39, 0.035, 0.014, 0.105, -0.028],
          ]);
          o(0x96291c, -0.026, 1.356, 0.12, 0.043, 0.035, 0.024, -0.1, -0.23);
          form(0x4b3027, [
            [0.908, 0.022, 0.006, 0.166, -0.176],
            [1.12, 0.02, 0.006, 0.127, 0.001],
            [1.22, 0.02, 0.007, 0.154, 0.066],
            [1.31, 0.021, 0.007, 0.114, 0.105],
            [1.372, 0.018, 0.008, 0.079, 0.138],
            [1.386, 0.018, 0.022, 0.025, 0.131],
            [1.369, 0.019, 0.016, -0.058, 0.135],
          ]);
          for (const i of [-1, 1])
            r(
              0xcc9a56,
              [0.071 + i * 0.016, 1.236, 0.16],
              [0.082 + i * 0.016, 1.255, 0.158],
              0.0025,
            );
          r(0xcc9a56, [0.055, 1.235, 0.162], [0.087, 1.235, 0.162], 0.003);
          r(0xcc9a56, [0.065, 1.254, 0.16], [0.099, 1.254, 0.16], 0.003);
          form(0x553829, [
            [0.774, 0.066, 0.031, 0.132, -0.184],
            [0.798, 0.115, 0.065, 0.132, -0.183],
            [0.922, 0.115, 0.07, 0.134, -0.183],
            [0.969, 0.091, 0.044, 0.126, -0.183],
            [0.98, 0.003, 0.003, 0.126, -0.183],
          ]);
          o(0x885336, -0.178, 0.913, 0.167, 0.112, 0.071, 0.047);
          o(0xcc9a56, -0.178, 0.867, 0.204, 0.021, 0.014, 0.006);
          for (const y of [1.225, 1.157, 1.089, 1.021, 0.953, 0.885])
            o(
              0x6d4735,
              0.008,
              y,
              y > 1.13 ? 0.144 : 0.123,
              0.009,
              0.009,
              0.004,
            );
        } else {
          o(0x50392a, 0, 1.13, -0.159, 0.167, 0.211, 0.12);
          form(0x443e3b, [
            [1.389, 0.103, 0.083],
            [1.399, 0.087, 0.075],
            [1.408, 0.066, 0.061],
            [1.408, 0.053, 0.043],
          ]);
        }
        for (const s of sides) {
          if (!ratri)
            form(0x523f33, [
              [0.924, 0.019, 0.007, 0.108, 0.134 * s],
              [1.022, 0.022, 0.01, 0.108, 0.128 * s],
              [1.234, 0.022, 0.012, 0.124, 0.108 * s],
              [1.356, 0.021, 0.014, 0.09, 0.124 * s],
              [1.388, 0.023, 0.018, 0, 0.124 * s],
              [1.272, 0.024, 0.023, -0.144, 0.131 * s],
            ]);
        }
      },
      false,
    );
    for (const s of sides) {
      const arm = groupIn(upper, 0.18 * s, 1.32, 0);
      const grip = ratri && s === 1;
      arms.push(arm);
      const bend = grip ? 0.179 : -0.042;
      model(arm, (o, r, form) => {
        form(shirt, [
          [-0.29, 0.054, 0.058, bend, s * 0.056],
          [-0.278, 0.064, 0.065, bend, s * 0.056],
          [-0.262, 0.065, 0.068, bend, s * 0.056],
          [-0.241, 0.059, 0.059, bend * 0.95, s * 0.054],
          [-0.225, 0.065, 0.067, bend * 0.89, s * 0.05],
          [-0.155, 0.061, 0.068, bend * 0.63, s * 0.034],
          [-0.046, 0.066, 0.076, bend * 0.21, s * 0.009],
          [0.019, 0.058, 0.061, 0, -s * 0.009],
          [0.046, 0.035, 0.039, 0, -s * 0.015],
          [0.054, 0, 0, 0, -s * 0.027],
        ]);
        if (!grip) {
          form(skin, [
            [-0.546, 0.024, 0.028, 0.078, s * 0.067],
            [-0.49, 0.026, 0.032, 0.065, s * 0.07],
            [-0.392, 0.036, 0.04, 0.021, s * 0.074],
            [-0.322, 0.042, 0.044, -0.026, s * 0.069],
            [-0.25, 0.037, 0.04, bend, s * 0.056],
          ]);
          o(skin, 0.069 * s, -0.555, 0.083, 0.026, 0.057, 0.041, -0.28);
          for (let j = 0; j < 4; j++) {
            const z = 0.062 + j * 0.018,
              l = 0.055 - 0.006 * Math.abs(1 - j);
            r(
              skin,
              [s * 0.069, -0.579, z],
              [s * 0.058, -0.579 - l, z + 0.012],
              0.009,
            );
            r(
              skin,
              [s * 0.058, -0.579 - l, z + 0.012],
              [s * 0.039, -0.584 - l, z + 0.027],
              0.007,
            );
          }
          o(
            skin,
            s * 0.048,
            -0.56,
            0.121,
            0.012,
            0.031,
            0.015,
            -0.58,
            -s * 0.2,
          );
          if (role === "stare" && s === -1) {
            r(cream, [-0.057, -0.56, 0.117], [-0.39, 1.49, 0.09], 0.005);
            o(red, -0.41, 1.67, 0.09, 0.238, 0.305, 0.24);
            o(cream, -0.506, 1.8, 0.278, 0.039, 0.056, 0.02);
          }
        }
      });
      const leg = groupIn(root, 0.086 * s - 0.013, 0.84, 0);
      legs.push(leg);
      const pants = child ? 0x465871 : 0x283547,
        shoes = 0x402f26;
      const x = 0.127 * s,
        z = s * 0.099,
        ky = 0.452,
        kz = z * 0.56 + 0.024,
        kx = x * 0.84;
      const thigh = groupIn(leg, -leg.position.x, -0.84, 0);
      // The visitors who flee are the only ones who need a knee joint.
      const knee = role ? null : groupIn(thigh, kx, ky, kz);
      knees.push(knee);
      const upperLeg = (o, r, form) => {
        form(pants, [
          [0.411, 0.061, 0.072, kz, kx],
          [0.491, 0.073, 0.081, z * 0.5 + 0.031, x * 0.83],
          [0.673, 0.087, 0.1, z * 0.22, x * 0.77 - 0.01],
          [0.846, 0.089, 0.094, 0, x * 0.686 - 0.013],
        ]);
        if (knee) o(pants, kx, ky, kz, 0.067, 0.071, 0.076);
      };
      if (knee) model(thigh, upperLeg);
      model(knee ? groupIn(knee, -kx, -ky, -kz) : thigh, (o, r, form) => {
        if (!knee) upperLeg(o, r, form);
        form(pants, [
          [0.113, 0.057, 0.059, z, x],
          [0.17, 0.056, 0.064, z, x],
          [0.283, 0.068, 0.081, z * 0.76 - 0.011, x * 0.98],
          [0.434, 0.064, 0.074, z * 0.56 + 0.024, x * 0.84],
          [0.464, 0.064, 0.074, kz, kx],
        ]);
        o(shoes, x, 0.107, z, 0.061, 0.073, 0.076);
        o(shoes, x, 0.061, z + 0.056, 0.068, 0.048, 0.129);
        o(0x171416, x, 0.021, z + 0.053, 0.071, 0.023, 0.138);
      });
    }
    const elbow = ratri ? groupIn(arms[1], 0.056, -0.265, 0.179) : null;
    const tickets = ratri ? groupIn(elbow, -0.236, -1.055, -0.179) : null;
    if (ratri)
      model(elbow, (o, r, form) => {
        // Fingers wrap behind the paper with the thumb pinching the corner.
        form(skin, [
          [-0.034, 0.014, 0.01, -0.011, 0],
          [-0.015, 0.038, 0.04, 0, 0],
          [0.029, 0.043, 0.061, 0.042, -0.01],
          [0.062, 0.041, 0.06, 0.084, -0.02],
          [0.101, 0.034, 0.051, 0.14, -0.036],
          [0.141, 0.028, 0.046, 0.198, -0.05],
          [0.161, 0.027, 0.042, 0.224, -0.056],
          [0.19, 0.031, 0.027, 0.246, -0.061],
          [0.207, 0.024, 0.021, 0.256, -0.062],
        ]);
        o(skin, -0.066, 0.199, 0.26, 0.036, 0.044, 0.022, 0.19);
        for (let j = 0; j < 4; j++) {
          const x = -0.091 + j * 0.016,
            y = 0.212 - 0.003 * Math.abs(j - 1);
          r(skin, [x, y - 0.018, 0.263], [x - 0.007, y + 0.017, 0.272], 0.009);
          o(skin, x - 0.008, y + 0.021, 0.274, 0.0075, 0.014, 0.008, 0.24);
        }
        o(skin, -0.042, 0.166, 0.268, 0.019, 0.026, 0.026, 0.55);
        o(skin, -0.041, 0.166, 0.291, 0.016, 0.019, 0.018, -0.63);
        r(skin, [-0.039, 0.163, 0.296], [-0.045, 0.204, 0.303], 0.014);
        o(skin, -0.056, 0.212, 0.302, 0.012, 0.021, 0.011, -0.057, 0.77);
        o(0xd69980, -0.063, 0.218, 0.312, 0.0067, 0.008, 0.001, 0.03, 0.8);
      });
    if (ratri)
      model(tickets, (o, r, form) => {
        for (const s of sides) {
          const edge = (u, d) => [
            1.228 + u,
            0.044,
            d,
            0.466,
            0.17 + s * (0.022 + u * 0.226),
          ];
          form(0xfbe3a2, [edge(0, 0.002), edge(0.154, 0.002)]);
          form(red, [edge(0.106, 0.003), edge(0.126, 0.003)]);
          r(
            dark,
            [0.15 + s * 0.041, 1.318, 0.47],
            [0.19 + s * 0.041, 1.318, 0.47],
            0.003,
          );
          for (let i = 0; i < 8; i++) {
            const x = 0.151 + s * 0.037 + i * 0.005;
            r(
              0x634e37,
              [x, 1.279, 0.469],
              [x, 1.298, 0.469],
              i % 3 ? 0.001 : 0.002,
            );
          }
        }
      });
    return {
      root,
      head,
      yaw,
      tickets,
      elbow,
      portrait,
      waist,
      arms,
      legs,
      knees,
      x,
      z,
    };
  }
  function breathe(actor, t, phase, alert = 0, speaking = 0, stride = 0) {
    const walk = Math.sin(stride) * alert;
    const { head, portrait, waist, arms, legs } = actor;
    const u = reduce ? phase : t + phase;
    const breath = Math.sin(u * (2 + alert)),
      shift = Math.sin(u * 0.92);
    waist.rotation.set(
      -0.013 * breath + 0.096 * alert,
      -0.07 * shift + 0.084 * walk,
      0.018 * shift,
    );
    waist.position.y = 0.868 + 0.003 * breath + 0.01 * Math.abs(walk);
    head.rotation.x += 0.011 * breath - 0.081 * alert;
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      arms[i].rotation.x = s * (0.036 * shift - 0.34 * walk) - 0.13 * alert;
      arms[i].rotation.z = s * (0.026 + 0.009 * breath + 0.084 * alert);
      const bend = 0.71 * alert * Math.max(0, -s * Math.cos(stride));
      if (actor.knees[i]) actor.knees[i].rotation.x = bend;
      legs[i].rotation.x = s * walk * 0.4 - bend * 0.49;
      legs[i].position.y = 0.84 - 0.061 * walk * walk;
    }
    const blink = reduce
      ? 0
      : 1 -
        ease(
          Math.abs(((u + 2.3) % (3.96 + phase * 0.027)) - 0.13),
          0.017,
          0.107,
        );
    const gaze = 0.7 * Math.sin(2 * u) + 0.42 * Math.sin(0.7 * u);
    const world = actor.root.parent.position,
      local = actor.root.position;
    const near =
      Math.hypot(
        cam.position.x - world.x - local.x,
        cam.position.z - world.z - local.z,
      ) < (compactGPU ? 2.7 : 3.6);
    portrait.detail(near);
    if (near)
      portrait.express(blink, reduce ? 0 : speaking + alert * 3.1, gaze);
  }
  function depotCast() {
    const actor = visitor(scene, 0, 0, 0, 0xf5d6a0, 1, "ratri");
    actor.tickets.visible = false;
    actor.portrait.detail(!compactGPU);
    actor.elbow.rotation.x = 1.79;
    // All three silhouettes must match. The nod is the only clue.
    const list = [actor.root, actor.root.clone(), actor.root.clone()];
    for (const o of list) {
      o.visible = false;
      scene.add(o);
    }
    return list;
  }

  function deer(z, scale, angle) {
    const root = groupIn(stage, -22.86, 0, z);
    root.rotation.y = pi / 2 + angle;
    root.scale.setScalar(scale);
    const fur = 0xb37342,
      horn = 0x5c3926;
    contact(root, true);
    model(root, (o, r) => {
      o(fur, 0, 0.875, 0, 0.24, 0.272, 0.606);
      o(cream, 0, 0.771, -0.047, 0.215, 0.198, 0.488);
      r(fur, [0, 0.82, 0.36], [0, 1.385, 0.56], 0.167);
      for (const s of sides) {
        for (const j of sides) {
          const x = s * 0.14,
            z = j * 0.35;
          o(fur, x, 0.797, z, 0.095, 0.209, 0.152);
          r(fur, [x, 0.815, z], [x, 0.43, z - 0.035], 0.061);
          o(horn, x, 0.433, z - 0.035, 0.042, 0.054, 0.048);
          r(horn, [x, 0.46, z - 0.035], [x, 0.062, z + 0.046], 0.033);
          o(dark, x, 0.048, z + 0.068, 0.051, 0.05, 0.075);
        }
        for (let i = 0; i < 5; i++)
          o(
            cream,
            s * 0.21,
            0.985 + (i % 2) * 0.036,
            i * 0.122 - 0.28,
            0.025,
            0.024,
            0.039,
          );
      }
    });
    const head = groupIn(root, 0, 1.407, 0.551);
    model(head, (o, r) => {
      o(fur, 0, 0, 0, 0.147, 0.162, 0.206);
      o(fur, 0, -0.057, 0.16, 0.095, 0.082, 0.15, 0.22);
      o(dark, 0, -0.086, 0.293, 0.067, 0.05, 0.045);
      for (const s of sides) {
        o(fur, s * 0.176, 0.114, -0.04, 0.064, 0.153, 0.043, 0, -s * 0.9);
        o(dark, s * 0.105, 0.028, 0.128, 0.041, 0.035, 0.03);
        o(cream, s * 0.105, 0.039, 0.156, 0.009, 0.009, 0.006);
        if (scale > 0.9) {
          r(horn, [s * 0.074, 0.121, 0], [s * 0.254, 0.466, -0.104], 0.027);
          r(horn, [s * 0.168, 0.28, -0.07], [s * 0.338, 0.42, 0.019], 0.015);
          r(horn, [s * 0.14, 0.24, -0.036], [s * 0.119, 0.386, 0.063], 0.012);
        }
      }
    });
    return { root, head, angle };
  }
  // Each neck section keeps the same length as the animal folds over the road.
  function giraffe() {
    const root = groupIn(stage, -20, 0, 13.57);
    const ochre = 0xc49156,
      spot = 0x622921;
    shadow(0, 0, 6, 8, root);
    model(
      root,
      (o, r) => {
        o(ochre, 0, 2.74, -0.08, 0.65, 0.765, 1.39, -0.104);
        for (const s of sides)
          for (const j of sides) {
            const x = 0.37 * s,
              z = 0.84 * j;
            r(ochre, [x, 2.96, z], [x, 1.29, z - 0.087], 0.207);
            r(cream, [x, 1.4, z - 0.087], [x, 0.133, z], 0.121);
            o(dark, x, 0.102, z + 0.02, 0.132, 0.119, 0.166);
            for (let k = 0; k < 4; k++)
              o(spot, x, 1.6 + k * 0.29, z + 0.09, 0.149, 0.11, 0.09);
          }
      },
      true,
    );
    const spine = [];
    let bone = groupIn(root, 0, 3.035, 0.744);
    for (let i = 0; i < 9; i++) {
      bone = groupIn(bone, 0, i ? 0.59 : 0, 0);
      spine.push(bone);
      model(bone, (o, r) => {
        const w = 0.38 - 0.016 * i;
        r(ochre, [0, -0.083, 0], [0, 0.688, 0], w);
        o(spot, 0, 0.31, -w, 0.086, 0.479, 0.106);
        for (let k = 0; k < 7; k++) {
          const a = ((k + (i % 2) * 0.43) * 2 * pi) / 7;
          o(
            spot,
            0.88 * w * Math.sin(a),
            0.32 + 0.046 * Math.cos(k * 4),
            0.88 * w * Math.cos(a),
            w * 0.307,
            0.255,
            w * 0.307,
            0.1,
            0.085,
          );
        }
      });
    }
    const head = groupIn(bone, 0, 0.584, 0);
    model(
      head,
      (o, r) => {
        o(ochre, 0, 0, 0.125, 0.39, 0.443, 0.51);
        o(ochre, 0, -0.062, 0.47, 0.28, 0.26, 0.504, 0.215);
        o(0xb48262, 0, -0.181, 0.805, 0.286, 0.178, 0.251);
        o(0x350d13, 0, -0.286, 0.68, 0.249, 0.092, 0.331);
        for (const s of sides) {
          const x = s * 0.154;
          o(spot, s * 0.275, -0.112, 0.392, 0.062, 0.105, 0.083);
          o(dark, x, -0.111, 0.991, 0.063, 0.047, 0.043, 0, s * 0.52);
          o(ochre, s * 0.516, 0.195, 0.007, 0.297, 0.129, 0.086, 0, 0.45 * s);
          o(spot, s * 0.548, 0.2, 0.055, 0.225, 0.088, 0.052, 0, 0.45 * s);
          r(ochre, [x, 0.28, 0], [x * 1.48, 0.724, -0.051], 0.083);
          o(dark, x * 1.48, 0.726, -0.05, 0.092, 0.091, 0.09);
          o(spot, s * 0.27, 0.138, 0.395, 0.145, 0.128, 0.128);
          o(dark, s * 0.275, 0.135, 0.448, 0.113, 0.097, 0.11);
          o(0xd0bb98, s * 0.263, 0.143, 0.515, 0.056, 0.059, 0.046);
          o(0x110b09, s * 0.251, 0.143, 0.552, 0.026, 0.029, 0.018);
          o(cream, s * 0.249, 0.151, 0.568, 0.007, 0.007, 0.006);
          for (let j = 0; j < 3; j++) {
            const f = s * (0.254 + j * 0.023);
            r(
              0x490c09,
              [f, 0.097, 0.513],
              [f * 0.97, -0.068 - j * 0.027, 0.486],
              0.006,
            );
          }
          for (let i = 0; i < 5; i++)
            r(
              dark,
              [s * (0.217 + i * 0.03), 0.217, 0.466],
              [s * (0.231 + i * 0.042), 0.276 - i * 0.008, 0.491],
              0.006,
            );
        }
      },
      true,
    );
    const jaw = model(
      head,
      (o) => {
        o(0xa36c54, 0, -0.105, 0.357, 0.257, 0.097, 0.374);
        o(0x6f2625, 0, -0.044, 0.379, 0.222, 0.062, 0.316);
        for (let i = -3; i <= 3; i++)
          o(
            0xcab18a,
            i * 0.046,
            -0.026,
            0.65 - 0.006 * i * i,
            0.022,
            0.046 + 0.009 * Math.cos(i * 1.6),
            0.017,
            0,
            0.11 * i,
          );
      },
      true,
    );
    jaw.position.set(0, -0.264, 0.289);
    root.traverse((o) => {
      if (o.material === fabric) o.material = stained;
    });
    const focus = new T.Vector3();
    return (bend, voice) => {
      root.visible = bend >= 0;
      if (!root.visible) return;
      let total = 0;
      spine.forEach((part, i) => {
        const angle = 0.2 + bend * (0.96 + 0.157 * i);
        part.rotation.x = angle - total;
        total = angle;
      });
      head.rotation.set(
        -total + 0.205 + 0.54 * (1 - bend),
        0.86 * (1 - bend) - 0.099,
        -0.145 * bend,
      );
      jaw.rotation.x =
        0.04 +
        (voice > 0 && voice < 3.04
          ? (0.085 + 0.144 * Math.abs(Math.sin(voice * 11))) *
            (voice > 0.54 && voice < 0.98 ? 0.1 : 1)
          : 0);
      return head.getWorldPosition(focus);
    };
  }

  function build() {
    stage = groupIn(scene);
    crowd = groupIn(stage);
    family = [];
    girl = visitor(crowd, -1, 63, -2.3, 0xffcc3e, 0.68, "stare");
    for (const row of [
      [-1.65, 63, 2.23, 0x4b8997, 1.02],
      [-0.35, 63.5, -2.5, 0xe68966, 0.97],
      [1.56, 62, -1.83, 0xfbc365, 0.96],
      [1, 61.9, -1.66, 0x6ab294, 0.61],
      [2.38, 64, -2.71, 0x75908a, 1],
      [2.97, 63.7, -2.4, 0xd97859, 0.71],
    ])
      family.push(visitor(crowd, ...row));
    sister = visitor(stage, -6, 58, 0, 0xf5d6a0, 1, "ratri");
    herd = [
      deer(37.76, 0.88, -1.04),
      deer(39, 1.12, 1.11),
      deer(40.32, 1, 1.21),
    ];
    giant = giraffe();
    bell = groupIn(stage, -20, 0, 20);
    model(
      bell,
      (o, r) => {
        r(dark, [0, 0, 0], [0, 1.87, 0], 0.074);
        o(red, 0, 1.83, 0.078, 0.284, 0.284, 0.123);
        o(cream, 0, 1.83, 0.194, 0.059, 0.059, 0.03);
      },
      true,
    );
    veil = document.createElement("div");
    veil.style.cssText =
      "position:absolute;inset:0;display:grid;place-items:center;background:#030506;pointer-events:none";
    title = document.createElement("div");
    title.style.cssText =
      "font:500 min(14vw,19vh) Georgia,serif;letter-spacing:.19em;padding-left:.19em;color:#e2c395;text-shadow:0 0 40px #a63f2390";
    title.textContent = "KALANG";
    veil.append(title);
    $("film").prepend(veil);
  }

  function openingReset() {
    powerCut(false);
    if (stage) {
      stage.visible = false;
      veil.style.opacity = "0";
    }
    current = shot = null;
  }

  function openingFrame(t) {
    const cinema =
      mode === "film" &&
      ["chapter0", "deerWatch", "chapter1"].includes(film.id);
    const walk =
      mode === "play" &&
      run?.route?.mode === "campaign" &&
      run.route.chapter === 0;
    if (!cinema && !walk) {
      if (current || stage?.visible) openingReset();
      return;
    }
    if (!stage) build();
    const name = cinema ? cuts[film.id][film.last] : "walk";
    if (cinema && (current !== film || name !== shot)) {
      current = film;
      shot = name;
      start = film.t;
      chime = false;
      if (name === "lastCall") effect(radioFX);
      if (name === "bow") sfx("giant", 0.34, 0.84);
      if (name === "borrowed") {
        ambience.speak("face");
        lament.volume = 0.093;
      }
      if (name === "parkTitle") sfx("lock", 0.44, 0.73);
    }
    const elapsed = cinema ? film.t - start : 0;
    const progress = reduce ? 0.5 : ease(elapsed, 0, 3.6);
    const alarm = name === "lastCall",
      voice = name === "borrowed";
    const blackout = alarm && elapsed >= 2.48;
    const bow = name === "bow";
    const titleCard = name === "parkTitle";
    const darkRoad = blackout || bow || voice || titleCard;
    powerCut(darkRoad);
    const atFence = name === "deerWatch";
    const step = walk ? run.route.step : 0;
    stage.visible = name !== "chapter1";
    title.style.opacity = titleCard ? "1" : "0";
    veil.style.opacity = titleCard
      ? "1"
      : blackout
        ? String(1 - ease(elapsed, 2.95, 3.51))
        : "0";
    if (!stage.visible) {
      gateScene(0, 0);
      return;
    }
    if (cinema) {
      $("reel").textContent = voice
        ? "RATRI"
        : alarm
          ? "PUBLIC ADDRESS"
          : titleCard || bow
            ? ""
            : atFence
              ? "DEER ENCLOSURE"
              : "KALANG ZOO  /  BEFORE THE FIRE";
      if (darkRoad) {
        gateScene(0, 0);
        moon.intensity = 0.68;
        hemi.intensity = 0.32;
        torch.color.setHex(0xffdfb8);
        torch.intensity = voice ? 2.1 : bow ? 19 - 16.9 * progress : 0;
        scene.fog.density = 0.068;
        for (const l of pools) l.intensity = 0;
        if (blackout && !chime) {
          chime = true;
          sfx("glass", 0.33, 0.69);
        }
      } else campaignSky(0);
      flashStorm.intensity = 0;
      ecosystem.frame(t, true);
    }
    const focus = giant(
      bow ? (reduce ? 0.45 : progress) : voice ? 1 : -1,
      voice ? elapsed : -1,
    );
    if (bow || voice) {
      cam.position.z += Math.max(0, 0.77 / cam.aspect - 0.72);
      if (bow) {
        cam.position.x += reduce ? 1.6 : 2.45 * (1 - progress);
        cam.lookAt(focus.x, focus.y - 0.71 * (1 - progress), focus.z);
      } else cam.lookAt(-20, 1.88, 19.2);
    }
    if (atFence && cam.aspect < 1) cam.position.x += 1.1;
    if (name === "visitors") cam.lookAt(-1, 1.18, 63);
    if (name === "chapter0") cam.lookAt(-6, 1.465, 58);
    bell.visible = walk && step === 2;
    sister.root.visible = name === "chapter0" || walk || (alarm && !blackout);
    sister.tickets.visible = name === "chapter0" || (walk && step === 0);
    sister.elbow.rotation.x = sister.tickets.visible
      ? name === "chapter0" && !reduce
        ? 0.7 * (1 - ease(elapsed, 0.56, 2.14))
        : 0
      : 1.74;
    sister.root.position.set(
      ...(alarm ? [-20.5, 0, 17.6] : step ? [-21.13, 0, 39.62] : [-6, 0, 58]),
    );
    sister.root.rotation.y = step ? 1.47 : 0.145;
    sister.head.rotation.y = step ? 0 : -0.11;
    sister.head.rotation.z = step ? 0 : -0.045;
    sister.head.rotation.x = reduce ? 0 : 0.035 * Math.sin(t * 3);
    if (sister.tickets.visible && !reduce)
      sister.elbow.rotation.x += 0.027 * Math.sin(2.17 * t);
    if (sister.root.visible) {
      const speaking =
        name === "chapter0" && elapsed > 0.21 && elapsed < 3.24
          ? (1.5 + 3.2 * Math.abs(Math.sin(elapsed * 12))) *
            (0.61 + 0.39 * Math.sin(elapsed * 5))
          : 0;
      breathe(sister, t, 0.43, alarm ? progress : 0, speaking);
      if (walk) {
        const a =
          Math.atan2(
            cam.position.x - sister.root.position.x,
            cam.position.z - sister.root.position.z,
          ) - sister.root.rotation.y;
        sister.head.rotation.y = T.MathUtils.clamp(
          Math.atan2(Math.sin(a), Math.cos(a)),
          -0.83,
          0.83,
        );
      }
    }
    crowd.visible = !darkRoad && !atFence;
    crowd.position.set(
      ...(alarm || step === 2
        ? [-19, 0, -46]
        : step
          ? [-19, 0, -28]
          : [0, 0, 0]),
    );
    if (crowd.visible) {
      family.forEach((actor, i) => {
        const { head, root } = actor,
          delay = 0.26 + i * 0.074;
        const rush = alarm && !reduce ? Math.max(0, elapsed - delay) : 0;
        const turn = ease(rush, 0, 0.52),
          run = Math.max(0, rush - 0.46);
        const aim = actor.yaw - (actor.yaw > 0 ? 1 : -1) * turn * 1.85;
        root.rotation.y = aim;
        root.position.set(
          actor.x + 1.71 * run * Math.sin(aim),
          0,
          actor.z + 1.71 * run * Math.cos(aim),
        );
        head.rotation.set(
          0,
          reduce ? 0 : 0.35 * Math.sin(t * 0.98 + 2 * i) - turn * 0.27,
          0,
        );
        breathe(actor, t, 1.1 * i + 1, turn, 0, run * 8.5);
      });
      const delta = Math.atan2(
        cam.position.x - crowd.position.x + 1,
        cam.position.z - crowd.position.z - 63,
      );
      const turn = name === "visitors" ? ease(elapsed, 0.38, 1.56) : 1;
      girl.root.rotation.y = alarm || step ? 0 : girl.yaw;
      const angle = delta - girl.root.rotation.y;
      const follow = turn * Math.atan2(Math.sin(angle), Math.cos(angle));
      girl.head.rotation.y = T.MathUtils.clamp(follow, -1.17, 1.17);
      girl.root.rotation.y += follow - girl.head.rotation.y;
      girl.head.rotation.x = -0.107 * turn;
      breathe(girl, t, 3.13);
    }
    const turn = atFence ? ease(elapsed, 0.96, 1.54) : step >= 2 ? 1 : 0;
    if (atFence && turn > 0 && !chime) {
      chime = true;
      sfx("lock", 0.29, 0.75);
    }
    for (const { root, head, angle } of herd) {
      root.visible = atFence || walk;
      const target = Math.atan2(
        cam.position.x - root.position.x,
        cam.position.z - root.position.z,
      );
      head.rotation.y = turn * (target - pi / 2 - angle);
      head.rotation.x =
        (1 - turn) * (0.48 + (reduce ? 0 : 0.18 * Math.sin(t + angle)));
    }
  }
  return { openingFrame, openingReset, depotCast };
})();
