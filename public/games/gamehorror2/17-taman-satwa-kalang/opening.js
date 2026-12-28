"use strict";
// The ticket, the deer fence and the alarm advance separate, skippable scenes.
// Keep progression in the campaign save. The actors are only a view of it.
const { openingFrame, openingReset, boardBima17, depotCast, trailFawn17, lastStaff17, negative17 } = (() => {
  Object.assign(shots, {
    visitors: [-4, 1.5, 59, -2.1, 1.16, 60.8, -1, 1.3, 63, ""],
    chapter0: [-6.2, 1.5, 60.5, -6, 1.5, 59.3, -6, 1.43, 58, chapters[0][4]],
    deerWatch: [-26.58, 1.29, 39, -27.42, 1.29, 39, -30.4, 1.22, 39, "Ratri taps once on the glass. They answer twice."],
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
  let stage, crowd, family, girl, sister, herd, giant, veil, title;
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
    c.globalAlpha = 0.086;
    c.fillStyle = "#452f24";
    for (let i = 0; i < 128; i += 4) {
      c.fillRect(i, 0, 1, h);
      c.fillRect(0, i, w, 1);
    }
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
    const small = new T.SphereGeometry(1, 6, 4);
    const tube = new T.CylinderGeometry(
      0.82,
      1,
      1,
      fine ? 12 : compactGPU ? 5 : 7,
      1,
      true,
    );
    const pivot = new T.Object3D(),
      up = new T.Vector3(0, 1, 0);
    const tint=new T.Color(),seamNormal=new T.Vector3(),endNormal=new T.Vector3();
    function add(template,color) {
      appendSurface17(template,pivot,tint.set(color),pos,nor,uv,rgb,idx);
    }
    function oval(c, x, y, z, w, h, d, rx = 0, rz = 0) {
      pivot.position.set(x, y, z);
      pivot.rotation.set(rx, 0, rz);
      pivot.scale.set(w, h, d);
      add(!fine && Math.max(w, h, d) < 0.046 ? small : sphere, c);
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
    function form(c, rows, spine=false, drape=0) {
      const segments = drape ? compactGPU?12:18 : fine ? 18 : compactGPU ? 9 : 12;
      const positions = [],
        coords = [],
        triangles = [];
      rows.forEach(([y, width, depth, z = 0, x = 0, angle=0], i) => {
        const up=angle?depth*Math.sin(angle):0;
        const forward=angle?depth*Math.cos(angle):depth;
        for (let j = 0; j <= segments; j++) {
          const a = (2 * pi * j) / segments;
          if(drape){
            const t=i/(rows.length-1),s=Math.sin(a),f=Math.cos(a);
            // A diagonal fall under the knot, with a shallower return
            // over the right shoulder. Both ends meet at the front seam.
            const drop=drape*(.012*s*(1.18-.53*t)-.017*f+.0048*Math.sin(3*a+1.52*t));
            const tuck=drape*(.0047*Math.sin(5*a+1.9*t)+.002*Math.cos(3*a-3*t));
            positions.push(x+(width+tuck)*s,y+up*f+drop,z+(forward+tuck)*f);
          } else if(spine)positions.push(x+width*Math.sin(a),z-depth*Math.cos(a),y);
          else positions.push(x + width * Math.sin(a), y + up * Math.cos(a), z + forward * Math.cos(a));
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
      // Each ring has a duplicate vertex at the UV wrap. Join the normals
      // there too, or a vertical line travels down a shirt as the actor turns.
      const normal=g.attributes.normal;
      for(let j=0;j<rows.length;j++){
        const a=j*(segments+1),b=a+segments;
        seamNormal.fromBufferAttribute(normal,a).add(endNormal.fromBufferAttribute(normal,b)).normalize();
        seamNormal.toArray(normal.array,a*3);
        seamNormal.toArray(normal.array,b*3);
      }
      pivot.position.set(0, 0, 0);
      pivot.rotation.set(0, 0, 0);
      pivot.scale.setScalar(1);
      add(g, c);
      g.dispose();
    }
    draw(oval, rod, form);
    small.dispose();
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
    if (ratri) root.name = "Ratri";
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
          ? role==="passenger"?"stare":role || "child"
          : shirt === 0xe68966
            ? "friend"
            : "guest",
      skin,
      Math.round(x * 100),
    );
    // A visitor has brought a small point-and-shoot to the gate.
    const camera = shirt === 0xe68966 ? groupIn(upper) : null;
    if (camera)
      model(camera, (o, r, form) => {
        form(0x242524, [
          [-0.049, 0.085, 0.03],
          [-0.039, 0.095, 0.036],
          [0.037, 0.095, 0.036],
          [0.048, 0.083, 0.032],
        ]);
        form(0xb6a485, [
          [0.024, 0.095, 0.036],
          [0.042, 0.091, 0.035],
        ]);
        o(0x463c2d, 0.012, 0, 0.035, 0.041, 0.041, 0.024);
        o(0x131e21, 0.012, 0, 0.052, 0.033, 0.033, 0.019);
        o(0x6ca396, 0.021, 0.009, 0.069, 0.011, 0.009, 0.003);
        o(0xe2d9bd, -0.06, 0.032, 0.031, 0.015, 0.007, 0.006);
        o(0xbd5038, 0.05, 0.046, 0, 0.013, 0.008, 0.011);
      });
    const arms = [],
      legs = [],
      knees = [],
      ankles = [],
      forearms = [];
    const scarf = ratri ? groupIn(upper, -0.026, 1.365, 0.126) : null;
    const bag = ratri ? groupIn(upper, -0.183, 0.965, 0.132) : null;
    model(
      upper,
      (o, r, form) => {
        form(skin, [
          [1.35, 0.079, 0.068],
          [1.405, 0.055, 0.052],
          [1.46, 0.047, 0.05],
          [1.535, 0.054, 0.062, 0.005],
        ]);
        // Leave the hip crease free for the high knee in the alarm run.
        // A waistband and overlapping trouser yoke cover the leg pivots.
        const hem = ratri ? 0.826 : 0.88,
          denim = child ? 0x465871 : 0x283547;
        form(denim, [
          [0.732, 0.068, 0.055, -0.01, -0.013],
          [0.778, 0.168, 0.098, -0.008, -0.013],
          [0.827, 0.188, 0.115, -0.01, -0.013],
          [0.896, 0.177, 0.115, 0, -0.014],
        ]);
        if (!ratri) {
          form(0x42322c, [
            [0.839, 0.188, 0.122, 0, -0.014],
            [0.876, 0.19, 0.12, 0, -0.014],
          ]);
          for (const sign of sides) {
            r(
              denim,
              [sign * 0.103, 0.83, 0.105],
              [sign * 0.103, 0.88, 0.105],
              0.009,
            );
            r(
              0x987b50,
              [sign * 0.031, 0.844, 0.126],
              [sign * 0.031, 0.871, 0.126],
              0.004,
            );
          }
          for (const y of [0.844, 0.871])
            r(0x987b50, [-0.031, y, 0.126], [0.031, y, 0.126], 0.004);
        }
        form(shirt, [
          [hem, 0.205, 0.144, 0.002, -0.011],
          [hem + 0.009, 0.211, 0.143, 0.002, -0.011],
          [hem + 0.018, 0.206, 0.139, 0, -0.011],
          [0.922, 0.183, 0.121, 0, -0.021],
          [1.024, 0.152, 0.108, 0, -0.018],
          [1.112, 0.154, 0.12],
          [1.216, 0.177, 0.142, 0.006],
          [1.33, 0.19, 0.114],
          [1.364, 0.177, 0.106],
          [1.399, 0.081, 0.067],
          [1.403, 0.047, 0.041],
        ]);
        if (ratri) {
          form(0xa02c21,[
            [1.357,.08,.082,.004,-.005],[1.368,.096,.101,.012,-.009],
            [1.38,.109,.109,.014,-.003],[1.392,.113,.104,.012],
            [1.397,.103,.096,.01],[1.4,.099,.094,.01],
            [1.405,.109,.098,.011,.003],[1.411,.109,.099,.011,.003],
            [1.42,.091,.093,.009,.001],[1.425,.095,.087,.009],
            [1.433,.077,.076,.004,-.003],[1.432,.038,.043,.002],
          ],false,1);
          form(0xbb3926,[
            [1.404,.109,.099,.011,.003],[1.407,.11,.1,.011,.003]
          ],false,1);
          form(0x9c271e,[
            [1.34,.017,.012,.129,-.014],[1.347,.029,.022,.132,-.019],
            [1.356,.035,.024,.129,-.027],[1.369,.038,.026,.126,-.031],
            [1.382,.026,.02,.117,-.035],[1.391,.023,.013,.106,-.039],
          ],false,-.59);
          form(0x4b3027, [
            [0.908, 0.022, 0.006, 0.166, -0.176],
            [1.12, 0.02, 0.006, 0.127, 0.001],
            [1.22, 0.02, 0.007, 0.154, 0.066],
            [1.31, 0.021, 0.007, 0.114, 0.105],
            // One turned strip, with the leather normal following the shoulder.
            [1.355,.019,.008,.094,.128,.46],
            [1.378,.019,.008,.069,.131,.99],
            [1.39,.019,.008,.037,.13,1.38],
            [1.393,.019,.008,0,.13,pi/2],
            [1.39,.019,.008,-.033,.13,1.79],
            [1.379,.019,.008,-.064,.129,2.05],
            [1.353,.019,.008,-.09,.125,2.63],
            [1.3,.021,.008,-.124,.075,pi],
            [1.17,.022,.006,-.14,0,pi],
            [1.02,.023,.007,-.112,-.106,pi],
            [.86,.021,.009,-.115,-.197,pi],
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
          r(0x96633d, [0.058, 1.297, -0.133], [-0.123, 1.017, -0.121], 0.002);
          for (const sign of sides) {
            form(0xdba977, [
              [1.245, 0.002, 0.004, 0.147, sign * 0.046],
              [1.334, 0.041, 0.01, 0.115, sign * 0.096],
              [1.389, 0.027, 0.01, 0.063, sign * 0.085],
            ]);
            r(
              0xc09366,
              [sign * 0.136, 1.33, -0.09],
              [sign * 0.022, 1.304, -0.126],
              0.003,
            );
          }
          form(0xe7bb84, [
            [1.108, 0.038, 0.006, 0.116, 0.09],
            [1.155, 0.047, 0.008, 0.118, 0.09],
            [1.222, 0.046, 0.01, 0.128, 0.09],
          ]);
          r(0x8a6747, [0.052, 1.203, 0.141], [0.122, 1.203, 0.131], 0.0035);
          o(0x9d7b45, 0.083, 1.189, 0.139, 0.0067, 0.007, 0.0037);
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
          form(child ? 0x723a2d : 0x4b3c30, [
            [0.88, 0.115, 0.064, -0.164],
            [0.91, 0.168, 0.088, -0.162],
            [1.22, 0.168, 0.106, -0.164],
            [1.304, 0.145, 0.078, -0.158],
            [1.32, 0.122, 0.041, -0.134],
          ]);
          form(child ? 0xbc6a47 : 0x745337, [
            [0.925, 0.11, 0.037, -0.249],
            [0.945, 0.133, 0.046, -0.249],
            [1.09, 0.134, 0.046, -0.256],
            [1.114, 0.116, 0.032, -0.261],
          ]);
          r(0x241e19, [-0.103, 1.085, -0.29], [0.11, 1.085, -0.29], 0.005);
          r(0xc39964, [-0.098, 1.084, -0.293], [-0.111, 1.052, -0.296], 0.006);
          r(0x372d29, [-0.061, 1.299, -0.18], [0, 1.355, -0.156], 0.015);
          r(0x372d29, [0.061, 1.299, -0.18], [0, 1.355, -0.156], 0.015);
          for (const sign of sides) {
            r(
              0x312a23,
              [0.133 * sign, 1.105, 0.123],
              [0.119 * sign, 1.31, 0.105],
              0.007,
            );
            r(
              0xb2986b,
              [0.102 * sign, 1.213, 0.138],
              [0.134 * sign, 1.213, 0.131],
              0.005,
            );
          }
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
              [1.339,.021,.012,.101,.122*s,.43],
              [1.371,.021,.01,.079,.122*s,1],
              [1.389,.022,.01,.044,.122*s,1.35],
              [1.395,.023,.009,0,.122*s,pi/2],
              [1.388,.023,.01,-.045,.122*s,1.83],
              [1.369,.023,.01,-.083,.122*s,2.24],
              [1.332,.023,.012,-.107,.125*s,2.6],
              [1.272,.024,.018,-.144,.131*s,pi],
            ]);
        }
      },
      false,
    );
    if (ratri)
      model(groupIn(scarf, 0.026, -1.365, -0.126), (o, r, form) => {
        form(0xb03026, [
          [1.01, 0.04, 0.01, 0.164, -0.085],
          [1.18, 0.042, 0.018, 0.158, -0.062],
          [1.29, 0.039, 0.016, 0.145, -0.041],
          [1.343, 0.033, 0.018, 0.115, -0.026],
          [1.39, 0.035, 0.014, 0.105, -0.028],
        ]);
        for (const sign of sides)
          r(
            0xd45038,
            [-0.085 + sign * 0.024, 1.03, 0.173],
            [-0.062 + sign * 0.024, 1.183, 0.174],
            0.0021,
          );
      });
    if (ratri)
      model(groupIn(bag, 0.183, -0.965, -0.132), (o, r, form) => {
        form(0x553829, [
          [0.774, 0.066, 0.031, 0.132, -0.184],
          [0.798, 0.115, 0.065, 0.132, -0.183],
          [0.922, 0.115, 0.07, 0.134, -0.183],
          [0.969, 0.091, 0.044, 0.126, -0.183],
          [0.98, 0.003, 0.003, 0.126, -0.183],
        ]);
        o(0x885336, -0.178, 0.913, 0.167, 0.112, 0.071, 0.047);
        o(0xcc9a56, -0.178, 0.867, 0.204, 0.021, 0.014, 0.006);
        for (let i = 0; i < 11; i++) {
          const a = (i - 5) * 0.016,
            b = 0.853 + a * a * 3.2;
          r(
            0xc09460,
            [-0.182 + a, b, 0.208 - a * a * 2.5],
            [-0.173 + a, b, 0.208 - a * a * 2.5],
            0.00145,
          );
        }
        o(0x583928, -0.177, 0.867, 0.211, 0.008, 0.005, 0.004);
      });
    for (const s of sides) {
      const arm = groupIn(upper, 0.18 * s, 1.32, 0);
      const grip = ratri && s === 1;
      arms.push(arm);
      const bend = grip ? 0.179 : -0.042;
      model(arm, (o, r, form) => {
        // On the school uniform the hem stays above the elbow. The lower
        // part of the upper arm must be visible when the forearm folds.
        const hem = (tint, rows) => {
          if(child) for(const row of rows) if(row[0]<-.12){
            row[0]*=.665;
            row[3]*=.68;
            row[4]*=.68;
          }
          form(tint,rows);
        };
        if(child) form(skin, [
          [-.284,.036,.037,bend,s*.056],
          [-.259,.046,.047,bend,s*.056],
          [-.223,.047,.048,bend*.88,s*.048],
          [-.187,.052,.055,bend*.69,s*.039],
          [-.145,.048,.046,bend*.53,s*.03],
        ]);
        hem(shirt, [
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
        // Overlocked edge of the rolled sleeve.
        hem(ratri ? 0xbc885c : 0x423c35, [
          [-0.266, 0.066, 0.069, bend, s * 0.056],
          [-0.26, 0.066, 0.069, bend, s * 0.056],
        ]);
      });
      if (!grip) {
        const joint = groupIn(arm, s * 0.056, -0.265, bend);
        forearms[s === 1 ? 1 : 0] = joint;
        model(groupIn(joint, -s * 0.056, 0.265, -bend), (o, r, form) => {
          o(skin, 0.056 * s, -0.265, bend, 0.047, 0.053, 0.05);
          if (!child && s === -1) {
            form(0x402d24, [
              [-0.521, 0.03, 0.037, 0.073, s * 0.068],
              [-0.5, 0.031, 0.037, 0.069, s * 0.07],
            ]);
            o(0xc89756, -0.099, -0.51, 0.071, 0.007, 0.023, 0.023);
            o(0x242523, -0.104, -0.51, 0.071, 0.006, 0.019, 0.019);
          }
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
        });
      }
      const leg = groupIn(root, 0.086 * s - 0.013, 0.84, 0);
      legs.push(leg);
      leg.name = s === 1 ? "leg-right" : "leg-left";
      const pants = child ? 0x465871 : 0x283547,
        shoes = 0x402f26;
      const x = 0.127 * s,
        z = 0,
        ky = 0.452,
        kz = 0,
        kx = x * 0.84;
      const thigh = groupIn(leg, -leg.position.x, -0.84, 0);
      const knee = groupIn(thigh, kx, ky, kz);
      const shin = groupIn(knee, -kx, -ky, -kz);
      const ankle = groupIn(shin, x, 0.106, z);
      ankle.name = s === 1 ? "ankle-right" : "ankle-left";
      ankles.push(ankle);
      knees.push(knee);
      const upperLeg = (o, r, form) => {
        form(pants, [
          [0.411, 0.061, 0.072, kz, kx],
          [0.491, 0.073, 0.081, z * 0.5 + 0.031, x * 0.83],
          [0.673, 0.087, 0.1, z * 0.22, x * 0.77 - 0.01],
          [0.846, 0.089, 0.094, 0, x * 0.686 - 0.013],
        ]);
        o(pants, kx, ky, kz, 0.067, 0.071, 0.076);
      };
      model(thigh, upperLeg);
      model(shin, (o, r, form) => {
        form(pants, [
          [0.113, 0.057, 0.059, z, x],
          [0.139, 0.065, 0.068, z, x],
          [0.154, 0.056, 0.061, z, x],
          [0.167, 0.059, 0.065, z + 0.007, x],
          [0.193, 0.056, 0.062, z, x],
          [0.283, 0.068, 0.081, z * 0.76 - 0.011, x * 0.98],
          [0.434, 0.064, 0.074, z * 0.56 + 0.024, x * 0.84],
          [0.464, 0.064, 0.074, kz, kx],
        ]);
        r(
          child ? 0x526383 : 0x38445a,
          [x + s * 0.057, 0.182, 0],
          [x + s * 0.065, 0.36, 0],
          0.0024,
        );
      });
      model(groupIn(ankle, -x, -0.106, -z), (o, r, form) => {
        form(shoes, [
          [0.023, 0.066, 0.117, 0.032, x],
          [0.066, 0.064, 0.114, 0.032, x],
          [0.117, 0.061, 0.074, 0, x],
        ]);
        form(0xb79670, [
          [0.022, 0.071, 0.137, 0.054, x],
          [0.032, 0.071, 0.137, 0.054, x],
        ]);
        for (let i = 0; i < 4; i++) {
          const y = 0.121 - 0.006 * i,
            v = 0.05 + i * 0.017;
          r(
            0xbfa788,
            [x - 0.032, y, v],
            [x + 0.031, y + 0.002, v + 0.006],
            0.0036,
          );
        }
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
      camera,
      arms,
      legs,
      knees,
      ankles,
      forearms,
      scarf,
      bag,
      x,
      z,
    };
  }
  // The planted foot moves backwards by exactly the root's travel until toe-off.
  // In the swing phase, fold the leg to clear the ground, then level the sole.
  function breathe(
    actor,
    t,
    phase,
    alert = 0,
    speaking = 0,
    travel = 0,
    speed = 0,
    warmth = 0,
    lookDown = 0,
  ) {
    const { head, portrait, waist, arms, legs, knees, ankles, forearms } =
      actor;
    const u = reduce ? phase : t + phase;
    const breath = Math.sin(u * (2 + alert)),
      shift = Math.sin(u * 0.92);
    const moving = ease(speed, 0.05, 1.12),
      run = ease(speed, 1.9, 3.55);
    const length = actor.elbow ? escort17.stride : 0.79;
    const cycle = travel / (2 * length * actor.root.scale.x);
    const stance = 0.456 - 0.116 * run;
    const sweep = Math.cos(cycle * 2 * pi) * moving;
    const transfer = Math.sin(cycle * 2 * pi) * moving;
    const hip =
      0.827 -
      0.009 * alert +
      0.003 * breath * (1 - moving) +
      moving *
        (-0.039 -
          0.028 * run -
          (0.033 + 0.009 * run) * Math.cos(4 * pi * cycle + 0.23));
    const sway = 0.014 * shift * (1 - moving) - 0.021 * transfer;
    waist.rotation.set(
      0.015 - 0.012 * breath + 0.086 * alert + 0.136 * run,
      -0.062 * shift * (1 - moving) + 0.124 * sweep,
      0.016 * shift + 0.038 * transfer,
    );
    waist.position.set(sway, 0.028 + hip, 0);
    if (actor.scarf) {
      actor.scarf.rotation.set(
        -0.045 * (moving - sweep),
        0,
        0.028 * shift + 0.091 * transfer,
      );
      actor.bag.rotation.z = 0.021 * shift + 0.123 * sweep;
      actor.bag.position.y =
        0.965 + 0.016 * moving * Math.sin(4 * pi * cycle + 1.2);
    }
    head.rotation.x += 0.009 * breath - 0.08 * alert - 0.091 * run;
    head.rotation.y -= 0.087 * sweep;
    head.rotation.z -= waist.rotation.z * 0.62;
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1,
        f = (cycle + 0.5 * i) % 1;
      const v = Math.max(0, (f - stance) / (1 - stance));
      const push = Math.sin(pi * v);
      const dz =
        (f < stance
          ? length * (stance - 2 * f)
          : -length * stance * Math.cos(pi * v)) *
          moving +
        s * 0.071 * (1 - moving);
      const lift = push * push * (0.118 + run * 0.129) * moving;
      const dy = hip - 0.106 - lift;
      const fold = Math.acos(
        T.MathUtils.clamp(
          (dy * dy + dz * dz - 0.388 ** 2 - 0.346 ** 2) / (2 * 0.388 * 0.346),
          -1,
          1,
        ),
      );
      const flex =
        -Math.atan2(dz, dy) -
        Math.atan2(0.346 * Math.sin(fold), 0.388 + 0.346 * Math.cos(fold));
      legs[i].position.y = hip;
      legs[i].position.x = 0.086 * s - 0.013 + sway;
      legs[i].rotation.set(flex, 0, -sway * 1.3);
      knees[i].rotation.x = fold;
      const roll = moving * push * (0.19 + 0.37 * run) * Math.cos(pi * v);
      ankles[i].rotation.set(
        -flex - fold + roll,
        0.125 * s * (1 - moving),
        sway * 1.3,
      );
      const grip = actor.elbow && i === 1;
      const pendulum = -s * (0.35 + 0.26 * run) * sweep;
      arms[i].rotation.x =
        (grip ? (actor.tickets.visible ? 0 : 0.56) : 0.035) +
        pendulum +
        s * (0.03 * shift - 0.014 * breath);
      arms[i].rotation.z =
        s * (0.026 + 0.008 * breath + 0.072 * alert + 0.045 * moving);
      if (forearms[i])
        forearms[i].rotation.x =
          0.118 -
          0.27 * moving -
          0.67 * run +
          0.14 * s * transfer -
          0.06 * alert;
    }
    const blink = reduce
      ? 0
      : 1 -
        ease(
          Math.abs(((u + 2.3) % (3.96 + phase * 0.027)) - 0.13),
          0.017,
          0.107,
        );
    const gaze = reduce
      ? 0
      : T.MathUtils.clamp(
          0.38 * Math.tanh(4 * Math.sin(u * 1.83)) +
            0.16 * Math.sin(0.72 * u) +
            0.94 * head.rotation.y,
          -1.18,
          1.18,
        );
    const world = actor.root.parent.position,
      local = actor.root.position;
    const near =
      Math.hypot(
        cam.position.x - world.x - local.x,
        cam.position.z - world.z - local.z,
      ) < (alert > 0.2 ? (compactGPU ? 4.1 : 5.45) : compactGPU ? 2.7 : 3.6);
    portrait.detail(near);
    if (near)
      portrait.express(
        Math.max(
          blink,
          reduce ? 0 : alert * (0.09 + 0.085 * Math.sin(u * 3.7)),
        ),
        reduce ? 0 : speaking + alert * (5.15 + 1.72 * Math.sin(u * 6)),
        gaze,
        1.51 * alert + speaking * 0.06,
        warmth-.53*alert,
        reduce?0:lookDown,
      );
  }
  function depotCast() {
    const actor = visitor(scene, 0, 0, 0, 0xf5d6a0, 1, "ratri");
    actor.tickets.visible = false;
    actor.portrait.detail(!compactGPU);
    actor.elbow.rotation.x = 1.66;
    actor.arms[1].rotation.x = 0.56;
    // Share the body meshes. Each copy needs independent eyelid vertices.
    const list = [actor.root, actor.root.clone(), actor.root.clone()];
    for (const o of list) {
      o.visible = false;
      const head = o.getObjectByName("visitor-head");
      if (o === actor.root) o.depotFace = actor.portrait;
      else {
        head.remove(head.getObjectByName("portrait"));
        o.depotFace = portrait17(head, "ratri", 0xc98663, 0);
      }
      o.depotFace.detail(true);
      o.depotShoulders = head.parent.parent;
      scene.add(o);
    }
    return list;
  }
  // A small directed action for each visitor. Drive the pose from shot time
  // so replay and skipping use the same positions and never queue timers.
  function visitorBeat(a, i, alarm, rush, turn, t, walk) {
    const { head, arms, forearms, waist, camera } = a;
    const mix = T.MathUtils.lerp;
    const engage = reduce ? 0 : 1;
    const reach = (j, lift, bend, spread, amount) => {
      const sign = j ? 1 : -1;
      arms[j].rotation.x = mix(arms[j].rotation.x, -lift, amount);
      arms[j].rotation.z = mix(arms[j].rotation.z, sign * spread, amount);
      forearms[j].rotation.x = mix(forearms[j].rotation.x, -bend, amount);
      forearms[j].rotation.z = -sign * amount * Math.max(0, spread + 0.19);
    };
    forearms[0].rotation.z = forearms[1].rotation.z = 0;
    if (alarm) {
      const scan = engage * (ease(rush, 0.02, 0.22) - ease(rush, 0.42, 0.98));
      head.rotation.y += scan * (i % 2 ? 0.33 : -0.37);
      head.rotation.x -= scan * 0.18;
    }
    if (i === 0) {
      // First to turn. Catch a toe, pitch forward and throw both arms out.
      const fall = (ease(rush, 0.49, 0.79) - ease(rush, 0.81, 1.22)) * engage;
      waist.rotation.x += fall * 0.36;
      waist.rotation.z -= fall * 0.16;
      head.rotation.x -= fall * 0.23;
      reach(1, 1.11, 0.07, 0.92, fall);
      reach(0, 0.62, 0.21, 0.8, fall);
      if (!alarm) {
        const listen = engage * (0.5 + 0.5 * Math.sin(t * 1.18));
        head.rotation.z -= 0.096 * listen;
        reach(0, 0.21, 1.19, 0.23, 0.58 * listen);
      }
    } else if (i === 1 && camera) {
      // She lowers the camera before turning to run. The strap catches it.
      const frame = alarm
        ? 1 - ease(rush, 0, 0.44)
        : reduce
          ? 0.44
          : 0.68 + 0.3 * Math.cos(t * 0.93);
      const hold = alarm ? 1 - ease(rush, 0.16, 0.54) : 1;
      const swing = engage * turn * Math.sin(10 * rush);
      camera.position.set(
        0.042 * swing,
        1.038 + 0.36 * frame + 0.018 * swing,
        0.208 + 0.109 * frame,
      );
      camera.rotation.set(0.19 * (1 - frame), 0.08 * swing, 0.134 * swing);
      head.rotation.x += 0.19 * (1 - frame) * hold;
      for (const side of [0, 1]) {
        reach(side, 0.38 + 0.41 * frame, 0.42 + 0.51 * frame, 0.05, hold);
        forearms[side].rotation.z = (side ? -1 : 1) * 0.47 * hold;
      }
    } else if (i === 2 || i === 3) {
      // The adult on the right checks on the child, who reaches up.
      const check = alarm
        ? ease(rush, 0.1, 0.38) * (1 - ease(rush, 1.05, 1.6))
        : walk
          ? 0.19
          : 0.6;
      const sign = i === 2 ? -1 : 1;
      head.rotation.y += sign * check * 0.83;
      head.rotation.x -= sign * check * (i === 2 ? 0.41 : 0.56);
      waist.rotation.y += sign * check * 0.28;
      if (i === 2) reach(0, 0.035, 0.16, 0.49, check);
      else reach(1, 1.32, 0.46, 0.7, check);
    } else if (i === 4) {
      // Shield the eyes as the light fails, then look back at the gate.
      const shield = ease(rush, 0, 0.29) * (1 - ease(rush, 0.75, 1.16));
      reach(1, 1.39, 1.31, 0.32, shield);
      head.rotation.x += shield * 0.18;
      head.rotation.y +=
        0.64 * (ease(rush, 0.96, 1.44) - ease(rush, 1.65, 2.01));
    } else if (i === 5) {
      const flinch = ease(rush, 0, 0.2) * (1 - ease(rush, 0.56, 1.05));
      head.rotation.x += 0.37 * flinch;
      waist.rotation.x += 0.26 * flinch;
      for (const side of [0, 1]) reach(side, 0.96, 1.81, 0.23, flinch);
    }
  }

  function deer(z, scale, angle, parent=stage) {
    const root = groupIn(parent, -30.4, .072, z);
    root.name="Day herd / "+z;
    root.rotation.y = pi / 2 + angle;
    root.scale.setScalar(scale);
    const calf=scale<.9, fur=calf?0xac6235:0x926044,point=0x5e3826,horn=0x70553b;
    contact(root,true);
    // Cross sections along the spine. The high croup, tucked waist and
    // dropped brisket meet the shoulders without seams between ellipsoids.
    model(root,(o,r,f)=>{
      const ribs=[
        [-.567,.012,.035,.919],[-.52,.139,.183,.889],[-.407,.209,.249,.858],
        [-.28,.207,.215,.887],[-.16,.196,.206,.898],[-.018,.216,.236,.863],
        [.152,.222,.273,.847],[.277,.212,.291,.84],[.39,.183,.274,.863],
        [.476,.126,.218,.905],[.514,.05,.155,.956],[.52,.003,.01,.974]
      ];
      f(fur,ribs,true);
      o(0xe0b580,0,.667,.068,.181,.105,.34,.121);
      o(0xeed0a1,0,.962,-.507,.109,.123,.075,.25);
      o(point,0,.972,-.567,.044,.136,.042,.43);
      for (const s of sides) {
        // The rear hock points out. Stagger the hoof positions to keep
        // both pairs readable in profile.
        const x=s*.133, rear=-.42+s*.062,front=.36-s*.056;
        f(fur,[[.278,.031,.036,rear-.054,x],[.396,.039,.044,rear-.067,x],
          [.48,.048,.061,rear-.051,x],[.595,.079,.115,-.304,x],[.761,.09,.165,-.342,x],
          [.904,.077,.152,-.364,x],[1,.039,.082,-.376,x]],false);
        f(fur,[[.273,.028,.033,front,x],[.385,.034,.045,front,x],
          [.47,.036,.041,front-.014,x],[.566,.053,.061,.277,x],[.685,.069,.092,.277,x],
          [.821,.083,.134,.307,x],[1.021,.056,.10,.302,x]]);
        for(const a of [rear-.052,front]){
          f(point,[[.049,.026,.024,a+.036,x],[.106,.028,.032,a-.004,x],
            [.14,.032,.03,a-.009,x],[.286,.024,.029,a,x],[.353,.032,.036,a,x]]);
          for(const toe of sides)o(0x28211c,x+toe*.016,.038,a+.047,.023,.038,.056,.41);
          o(cream,x,.119,a+.023,.017,.043,.009,.32);
        }
        if(calf)for(let i=2;i<=8;i++){
          const [z,w,h,y]=ribs[i];
          for(let a of [.49,.74]){
            const d=a+.05*Math.sin(i*9+a*5);
            o(0xffdfae,s*w*Math.sqrt(1-d*d)*.975,y+d*h,z+(a>.5?.028:-.014),.017,.016,.023);
          }
        }
      }
    });
    const neck=groupIn(root,0,.919,.312);
    model(neck,(o,r,f)=>{
      f(fur,[[-.121,.134,.128,0],[.067,.169,.165,.067],[.176,.134,.131,.144],
        [.289,.103,.105,.201],[.422,.085,.101,.241],[.507,.078,.073,.25]]);
      o(0xe1b37b,0,.242,.282,.065,.19,.026,.364);
      o(point,0,.273,.082,.022,.23,.022,.511);
    });
    const head=groupIn(neck,0,.487,.262);
    head.name="Deer crown";
    model(head,(o,r,f)=>{
      f(fur,[[-.151,.016,.019,.027],[-.124,.083,.101,.021],[-.052,.127,.148,.006],
        [.032,.139,.149,.004],[.099,.115,.125,-.006],[.162,.081,.082,-.036],
        [.233,.065,.057,-.071],[.285,.047,.036,-.093]],true);
      o(0xeed2a8,0,-.123,.147,.077,.04,.119,.154);
      o(0x211a17,0,-.084,.267,.066,.043,.047,.219);
      o(0x393226,0,-.142,.226,.057,.008,.043,.16);
      for(const s of sides){
        o(0x100d0b,s*.036,-.084,.301,.012,.008,.009,0,.3*s);
        o(0xffdda8,s*.097,.026,.101,.038,.043,.04);
        o(point,s*.111,.018,.118,.036,.031,.029);
        o(0xe0b587,s*.084,-.01,.165,.012,.014,.057,.64);
        o(point,s*.071,.102,.047,.03,.049,.037,-.46,-s*.15);
        if(!calf){
          r(horn,[s*.062,.114,-.017],[s*.146,.306,-.088],.03);
          r(horn,[s*.146,.301,-.084],[s*.249,.498,-.069],.018);
          r(horn,[s*.146,.3,-.084],[s*.194,.439,.032],.013);
          r(horn,[s*.114,.223,-.055],[s*.09,.34,.056],.015);
          o(0x493225,s*.076,.155,-.032,.049,.037,.046);
        }
      }
    });
    const eyes=groupIn(head,0,.019,.124);
    model(eyes,o=>{
      for(const s of sides){
        o(0x17120c,s*.121,0,0,.031,.024,.03);
        o(0x090808,s*.13,.002,.01,.022,.018,.022);
        o(0xf3f4e6,s*.147,.009,.024,.006,.006,.005);
      }
    });
    const ears=sides.map(s=>{
      const ear=groupIn(head,s*.078,.084,-.056);
      model(ear,(o,r,f)=>{
        f(fur,[[0,.02,.016,0],[.072,.052,.034,-.021],[.13,.063,.029,-.036],
          [.21,.034,.021,-.05],[.242,.002,.002,-.052]]);
        o(0xefbe91,0,.128,-.007,.045,.087,.011,-.21);
        o(0xb77d5b,0,.121,.002,.021,.065,.005,-.19);
      });
      return ear;
    });
    const phase=z*1.43+scale*4;
    function pose(t,dip,look=0,tremble=0){
      const k=t+phase,flow=reduce?0:1;
      neck.rotation.x=dip*.37+flow*.012*Math.sin(2.67*k);
      neck.rotation.y=look*.34;
      head.rotation.x=dip*.63+flow*(.018*Math.sin(4.07*k)+tremble*Math.sin(19*t));
      head.rotation.y=look*.66;
      head.rotation.z=flow*.037*Math.sin(2.19*k);
      eyes.scale.y=1-flow*.93*Math.max(0,1-Math.abs((k%4.28)-.91)/.112);
      for(const s of sides){
        const ear=ears[s>0?1:0],snap=flow*Math.max(0,1-Math.abs((k+s*.4)%3.69-1.34)/.185);
        ear.rotation.set(-.11-snap*.37,s*(.38+snap*.51),-s*(.92-.1*dip+.32*snap+flow*.04*Math.sin(k*2+s)));
      }
    }
    pose(0,0);
    return {root,head,angle,pose};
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

  // UV in the daylight memory develops an afterimage. Only the discovery
  // and the clue survive a checkpoint, never an actor or a running timer.
  const negative17=(()=>{
    let boy, ink, reveal;
    const position={x:-5.96,z:57.96,height:1.02};
    const visible=()=>reveal && reveal.route===run?.route && !run.route.chapter &&
      run.route.step===1 && mode==="play" && !hidden && !death;
    function cast(parent=stage){
      boy=visitor(parent,position.x,position.z,0,0x3069a4,.763);
      boy.root.name="The third visitor";
      const strength={value:0};
      ink=new T.ShaderMaterial({
        vertexColors:true,uniforms:{strength},
        vertexShader:`
          varying vec3 hue,normalV,toEye;
          varying float y;
          void main(){
            hue=color;
            vec4 point=modelViewMatrix*vec4(position,1.);
            normalV=normalMatrix*normal;
            toEye=-point.xyz;
            y=(modelMatrix*vec4(position,1.)).y;
            gl_Position=projectionMatrix*point;
          }`,
        fragmentShader:`
          uniform float strength;
          varying vec3 hue,normalV,toEye;
          varying float y;
          void main(){
            float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
            float expose=smoothstep(0.,.34,strength*1.8-(1.4-y));
            if(grain>expose*.948)discard;
            vec3 n=normalize(normalV);
            float rim=pow(1.-clamp(dot(n,normalize(toEye)),0.,1.),2.);
            float value=dot(hue,vec3(.45,.46,.09));
            vec3 cyan=vec3(.15,.79,.98);
            vec3 light=vec3(.004,.019,.05)+cyan*(rim*.57+value*(.53+.39*n.y)+.041*grain);
            light+=vec3(.08,.23,.35)*(1.-expose);
            gl_FragColor=vec4(light,1.);
            #include <colorspace_fragment>
          }`
      });
      boy.root.traverse(o=>{
        if(!o.isMesh)return;
        if(o.geometry.attributes.color)o.material=ink;
        else o.visible=false;
      });
      const band=groupIn(boy.forearms[0],-.011,-.221,.101);
      band.rotation.x=-.41;
      model(band,(o,r,f)=>f(0xffc23f,[[-.026,.031,.037],[-.024,.037,.041],[.023,.038,.041],[.026,.032,.039]]));
      boy.band=band;
      boy.halo=glow(0,1.16,-.14,0x59c5fd,2.41,.21,boy.root);
    }
    function develop(q){
      if(visible() || q.chapter || q.step!==1)return;
      reveal={route:q,t:0,seen:0,knocks:0};
    }
    function flash(){
      const q=run.route;
      uvLightUntil=time+(reduce?.06:.24);
      cool=.68;
      run.stats.testFlashes=(run.stats.testFlashes||0)+1;
      rumble17(37,.045,.18);
      ambience.sound("saklar",.31,null,1.23);
      if(q.step>1||distance(p,nightStops[0][0])>7){
        notify("The lamp clicks. A faint blue print on your palm fades.",2.1);
      } else if(!q.step){
        q.ink17=true;
        notify("Blue ink. “Look where she was standing.”",3.7);
      } else develop(q);
    }
    function tick(q,dt){
      if(!visible())return;
      const o=reveal;
      if(escort17.sync(q).d<.83)return;
      const t=o.t+=dt;
      if(t>.53 && !o.cue){
        o.cue=true;
        notify(q.third17?"He’s still waiting.":"There was no one behind her in line.",2.1);
      }
      if(t>5.24){reset();return}
      if(t>.52 && t<4.7 && distance(p,position)<9 &&
         facing(position)>Math.cos(Math.atan(cam.aspect*Math.tan(cam.fov*pi/360))*.97) &&
         Math.abs(pitch+.21)<.55)o.seen+=dt;
      if(o.knocks<2 && t>[1.82,2.51][o.knocks]){
        ambience.strike("knock",.47,0,o.knocks?.98:.74,position);
        o.knocks++;
      }
      if(t>2.56&&o.seen>.56&&!q.third17){
        q.third17=true;
        earn("third17");
        notify("A yellow wristband. He taps it twice.",3.3);
        saveShift(true);
      }
    }
    function frame(t){
      const on=visible() && reveal.t>0 && distance(p,position)>.87;
      if(boy)boy.root.visible=!!on;
      if(!on)return;
      if(!boy)cast();
      if(boy.root.parent!==stage)stage.add(boy.root);
      boy.root.position.set(position.x,0,position.z);
      const u=reveal.t, power=ease(u,.04,.66)-ease(u,4.31,5.19);
      const hold=ease(u,.63,1.46)-ease(u,3.56,4.14);
      const tap=reduce?0:Math.max(...[1.82,2.51].map(a=>1-ease(Math.abs(u-a),0,.22)));
      ink.uniforms.strength.value=power;
      boy.root.rotation.y=Math.atan2(p.x-position.x,p.z-position.z);
      boy.band.visible=power>.88;
      boy.halo.material.opacity=power*.29;
      boy.head.rotation.set(-.29+.64*hold,0,-.11);
      breathe(boy,t,1,.33);
      boy.arms[0].rotation.set(-.79*hold,0,.16*hold);
      boy.forearms[0].rotation.set(-1.03*hold,.56*hold,.35*hold);
      boy.arms[1].rotation.set(-.64*hold,0,-.29*hold);
      boy.forearms[1].rotation.set((-1.48+.35*tap)*hold,-.42*hold,-.56*hold);
    }
    function reset(){
      reveal=null;
      if(boy)boy.root.visible=false;
    }
    // Share the UV visitor and his coat of blue emulsion with the east
    // road. Keep only one skinned figure in memory on a small screen.
    function road(a,t){
      if(!a){
        if(boy?.root.parent===scene)boy.root.visible=false;
        return;
      }
      if(!boy)cast(scene);
      if(boy.root.parent!==scene)scene.add(boy.root);
      const u=a.stop==null?0:time-a.stop;
      const turn=a.stop==null?a.face:1-ease(u,.02,.7);
      const lift=a.stop==null?0:ease(u,.25,.72)-ease(u,1.54,2.1);
      const facingPlayer=Math.atan2(p.x-a.x,p.z-a.z);
      const east=pi*.5;
      const delta=Math.atan2(Math.sin(east-facingPlayer),Math.cos(east-facingPlayer));
      boy.root.visible=true;
      boy.root.position.set(a.x,.019,a.z);
      boy.root.rotation.y=facingPlayer+delta*turn;
      ink.uniforms.strength.value=a.power;
      boy.band.visible=a.power>.79;
      boy.halo.material.opacity=a.power*.22;
      boy.head.rotation.set(-.12+.13*lift,0,-.06);
      for(const arm of boy.forearms)arm.rotation.set(0,0,0);
      // On the return path the heels come up in reverse order. Keep a
      // positive gait phase even when retracing the road towards the west.
      const gait=a.back?64*1.58*boy.root.scale.x-a.travel:a.travel;
      breathe(boy,t,.7,.18,0,gait,a.speed,0,0);
      if(!a.back)boy.head.rotation.y+=turn*.92*(1-ease(a.speed,.17,1.84));
      boy.arms[0].rotation.x-=1.03*lift;
      boy.arms[0].rotation.z+=.24*lift;
      boy.forearms[0].rotation.x-=1.39*lift;
      boy.forearms[0].rotation.y=.44*lift;
      boy.forearms[0].rotation.z=lift*(.28+(reduce?0:.25*Math.sin(u*12)));
    }
    // The same child answers the phone. By the end of the shift he
    // recognises the caller and waits for them on the station side.
    function handset(t,elapsed,returning){
      if(!boy)cast(scene);
      if(boy.root.parent!==scene)scene.add(boy.root);
      const u=reduce?1.38:elapsed;
      const up=ease(u,.28,1.32)-ease(u,2.9,3.54);
      const reach=returning?up:0;
      boy.root.visible=true;
      boy.root.position.set(returning?-99.227:-99.74,.02,returning?-157.83:-154.56);
      boy.root.rotation.y=returning?.408:pi-.126;
      ink.uniforms.strength.value=.45+.55*ease(u,.01,.86);
      boy.band.visible=u>.51;boy.halo.material.opacity=.21;
      boy.head.rotation.set(-.18+.24*up,.19-.21*up,-.086-.115*up);
      breathe(boy,t,.8,.255);
      boy.arms[0].rotation.set(-.79*up,0,.206*up);
      boy.forearms[0].rotation.set((-1.71+.82*reach)*up,.83*up,.3*up);
      boy.arms[1].rotation.set(-.12-.62*reach,0,-.23*reach);
      boy.forearms[1].rotation.set(-.1-.58*reach,-.24*reach,-.36*reach);
    }
    return {develop,flash,tick,frame,reset,visible,road,handset};
  })();
  function openingReset() {
    classLine17.reset();
    negative17.reset();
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
      classLine17.frame(t);
      return;
    }
    if (!stage) build();
    const name = cinema ? cuts[film.id][film.last] : "walk";
    if (cinema && (current !== film || name !== shot)) {
      current = film;
      shot = name;
      start = film.t;
      chime = false;
      if(name==="deerWatch"){
        // A single tap at the viewer. Two lower answers from the enclosure.
        ambience.strike("knock",.38,.32,1.32,null,.44);
        ambience.strike("knock",.52,.99,.84,null,-.36);
        ambience.strike("knock",.54,1.63,1.07,null,-.13);
      }
      if (name === "lastCall") {
        effect(radioFX);
        for(let j=0;j<5;j++)ambience.strike("gong",j<2?.152:.103,.06+j*.42,1.005-j*.006,null,-.21);
      }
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
    negative17.frame(t);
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
    sister.root.visible = name === "chapter0" || walk || (alarm && !blackout);
    sister.tickets.visible = name === "chapter0" || (walk && step === 0);
    const lead = walk && step ? escort17.sync(run.route) : null;
    sister.root.position.set(
      alarm ? -20.5 : lead ? lead.x : -6,
      0,
      alarm ? 17.6 : lead ? lead.z : 58,
    );
    sister.root.rotation.y = alarm ? 1.47 : lead ? lead.yaw : 0.145;
    sister.head.rotation.set(
      reduce ? 0 : 0.03 * Math.sin(t * 3),
      step ? 0 : -0.11,
      step ? 0 : -0.045,
    );
    sister.tickets.rotation.set(0, 0, 0);
    if (sister.root.visible) {
      const voiceTime = name === "chapter0" && elapsed > 0.21 && elapsed < 3.24;
      const speaking =
        name === "chapter0" && config.voice && !muted
          ? 7.4 * (ambience.mouth() ?? 0)
          : voiceTime
            ? (1.5 + 3.2 * Math.abs(Math.sin(elapsed * 12))) *
              (0.61 + 0.39 * Math.sin(elapsed * 5))
            : 0;
      const tense = alarm ? progress : step === 2 ? 0.54 : 0;
      const glance=name==="chapter0"?ease(elapsed,.44,1.05)*(1-ease(elapsed,1.41,2.08)):0;
      const warmth=name==="chapter0"?.34+.54*ease(elapsed,1.44,2.31)*(1-ease(elapsed,2.95,3.53)):
        lead?.nod>0?.85:sister.tickets.visible?.261:0;
      breathe(sister, t, .43, tense, speaking, lead?.d || 0, lead?.speed || 0, warmth, glance*1.53);
      const release = lead ? ease(lead.age, 0, 0.53) : 1;
      const beckon =
        lead?.waiting && !reduce ? 0.75 + 0.23 * Math.sin(6 * t) : 0;
      if (sister.tickets.visible) {
        sister.elbow.rotation.x = reduce
          ? 0
          : (name === "chapter0" ? 0.7 * (1 - ease(elapsed, 0.56, 2.14)) : 0) +
            0.027 * Math.sin(2.17 * t);
      } else {
        sister.arms[1].rotation.x *= release * (1 - beckon);
        sister.elbow.rotation.x =
          release * (1.66 - 0.35 * tense - 1.47 * beckon);
      }
      if (sister.tickets.visible && !reduce) {
        const fidget = (0.5 + 0.5 * Math.sin(2.3 * t)) ** 5;
        sister.elbow.rotation.x += 0.045 * fidget;
        sister.arms[1].rotation.z += 0.047 * fidget;
        // Rotate paper around the pinch, not the scene origin.
        const a = 0.068 * fidget;
        sister.tickets.rotation.z = a;
        sister.tickets.position.x =
          -0.236 + 0.17 * (1 - Math.cos(a)) + 1.285 * Math.sin(a);
        sister.tickets.position.y =
          -1.055 + 1.285 * (1 - Math.cos(a)) - 0.17 * Math.sin(a);
        sister.waist.rotation.z += 0.026 * Math.sin(1.4 * t);
        sister.head.rotation.x += 0.056 * fidget;
      } else sister.tickets.position.set(-0.236, -1.055, -0.179);
      // Teach the shared signal even when the player skips the optional greeting.
      if (sister.tickets.visible) {
        const lesson = (walk ? time % 5.4 : elapsed) - 0.32;
        if (lesson > 0 && lesson < 1.25)
          sister.head.rotation.x +=
            (reduce ? 0.17 : 0.36) * Math.sin(lesson * pi * 1.6) ** 2;
      }
      if (name === "chapter0" && !reduce) {
        const lower = ease(elapsed, 0.38, 0.96) - ease(elapsed, 1.18, 1.85);
        sister.head.rotation.x += 0.156 * lower + 0.012 * speaking;
        sister.head.rotation.y += 0.106 * lower;
        sister.head.rotation.z += 0.052 * ease(elapsed, 2.52, 3.18);
        sister.waist.rotation.x += 0.048 * ease(elapsed, 0.75, 2);
      }
      if (alarm) {
        const flinch = ease(elapsed, 0.32, 0.76);
        sister.root.rotation.y -= flinch * 1.31;
        sister.head.rotation.y -=
          0.65 * (ease(elapsed, 0.12, 0.42) - ease(elapsed, 0.51, 1));
        sister.arms[0].rotation.x -= flinch * 0.71;
        sister.forearms[0].rotation.x -= flinch * 0.43;
        sister.arms[1].rotation.x += flinch * 0.18;
      }
      if (walk) {
        const a =
          Math.atan2(
            cam.position.x - sister.root.position.x,
            cam.position.z - sister.root.position.z,
          ) - sister.root.rotation.y;
        const look =
          lead && !lead.waiting && !lead.nod
            ? 0.23 + 0.21 * Math.sin(t * 2)
            : 1;
        sister.head.rotation.y +=
          look *
          T.MathUtils.clamp(Math.atan2(Math.sin(a), Math.cos(a)), -0.83, 0.83);
        if (lead?.nod) {
          const answer = 1.86 - lead.nod;
          if (answer > 0 && answer < 1.25)
            sister.head.rotation.x +=
              (reduce ? 0.17 : 0.36) * Math.sin(answer * pi * 1.6) ** 2;
        }
      }
    }
    crowd.visible = !darkRoad && !atFence;
    crowd.position.set(alarm ? -19 : 0, 0, alarm ? -46 : 0);
    if (crowd.visible) {
      family.forEach((actor, i) => {
        const { head, root } = actor;
        const rush = alarm
          ? Math.max(0, elapsed - [0.12, 0.21, 0.38, 0.31, 0.18, 0.41][i])
          : 0;
        const turn = ease(rush, 0, 0.41);
        const lane = [-0.66, -0.81, 0.44, 0.37, 0.57, 0.64][i];
        const stumble = i === 0 ? 0.24 * ease(rush, 0.56, 1.12) : 0;
        const age = Math.max(0, rush - 0.31 - stumble),
          vmax = [3.91, 3.15, 3.12, 3.02, 3, 3.18][i];
        // The pair at the back drift onto the path together while the others talk.
        const entry =
          walk && (i === 4 || i === 5)
            ? Math.max(0, time - 0.3 - (i - 4) * 0.27)
            : 0;
        const walking =
          Math.min(1, entry / 0.68) *
          Math.max(0, Math.min(1, (3.4 - entry) / 0.68));
        const stroll =
          entry < 0.68
            ? (entry * entry) / 1.36
            : entry < 2.72
              ? entry - 0.34
              : 2.72 - Math.max(0, 3.4 - entry) ** 2 / 1.36;
        const speed = alarm ? vmax * Math.min(1, age / 0.52) : walking * 1.27;
        const dist = alarm
          ? age < 0.52
            ? 0.5 * age * speed
            : (age - 0.26) * speed
          : stroll * 1.27;
        // Adults check the exits before leading their children to either side.
        root.rotation.y =
          actor.yaw +
          (lane - actor.yaw) * turn -
          (alarm ? 0 : walking * (actor.yaw + 2 * pi - 3.11));
        const travelAngle = alarm ? lane : 3.11;
        root.position.set(
          actor.x + dist * Math.sin(travelAngle),
          0,
          actor.z + dist * Math.cos(travelAngle),
        );
        const glance =
          Math.atan2(
            cam.position.x - crowd.position.x - root.position.x,
            cam.position.z - crowd.position.z - root.position.z,
          ) - actor.yaw;
        const interest = walk
          ? 1 - ease(distance(cam.position, root.position), 1.35, 3.5)
          : 0;
        const notice =
          T.MathUtils.clamp(
            Math.atan2(Math.sin(glance), Math.cos(glance)),
            -0.87,
            0.87,
          ) * interest;
        head.rotation.set(
          (actor.root.scale.x < 0.8 ? -0.21 : 0.078) * interest,
          reduce
            ? 0
            : notice +
                (1 - interest) * (0.27 * Math.sin(t * 0.98 + 2 * i)) -
                0.37 * turn * Math.sign(lane),
          0,
        );
        breathe(actor, t, 1.1 * i + 1, turn, 0, dist, speed);
        visitorBeat(actor, i, alarm, rush, turn, t, walk);
      });
      const delta = Math.atan2(
        cam.position.x - crowd.position.x + 1,
        cam.position.z - crowd.position.z - 63,
      );
      const turn = name === "visitors" ? ease(elapsed, 0.38, 1.56) : 1;
      girl.root.rotation.y = alarm ? 0 : girl.yaw;
      const angle = delta - girl.root.rotation.y;
      const follow = turn * Math.atan2(Math.sin(angle), Math.cos(angle));
      girl.head.rotation.y = T.MathUtils.clamp(follow, -1.17, 1.17);
      girl.root.rotation.y += follow - girl.head.rotation.y;
      girl.head.rotation.x = -0.107 * turn;
      breathe(girl, t, 3.13);
      // Tension moves from her wrist up the balloon string after the first siren.
      if (!reduce) {
        girl.forearms[0].rotation.z =
          (alarm ? 0.31 * ease(elapsed, 0.12, 1.7) : 0.056) *
          Math.sin(t * 1.72);
        girl.forearms[0].rotation.x += 0.086 * Math.sin(t * 1.29 + 0.7);
      } else girl.forearms[0].rotation.z = 0;
    }
    if (atFence && !chime) {
      chime = true;
      sfx("lock", 0.29, 0.75);
    }
    for (const { root, pose, angle } of herd) {
      root.visible = atFence || walk;
      const wait=angle<0?.99:angle<1.16?1.63:1.11;
      const turn=atFence?ease(elapsed,wait,wait+.44):step>=2?1:0;
      const target = Math.atan2(
        cam.position.x - root.position.x,
        cam.position.z - root.position.z,
      );
      pose(t,(1-turn)*(.515+(reduce?0:.18*Math.sin(t+angle))),turn*(target-pi/2-angle));
    }
  }
  // Walk straight through the real south gate. The last keeper stops and
  // turns back. The same measured travel drives both bootfall and leg pose.
  function lastStaff17(parent){
    const cast=[[-.93,1.023,0x498477],[.08,.968,0xbd7d41],[1.06,1.07,0x4e6c62]]
      .map(([x,height,c],i)=>{
        const a=visitor(parent,x,0,0,c,height);
        model(a.head,(o,r,f)=>{
          f(c,[[.046,.106,.101,-.005],[.09,.114,.13,-.019],[.153,.088,.103,-.013],[.167,.02,.035,-.012]]);
          o(c,0,.066,.116,.107,.014,.09,.11);
          o(0xe4c492,0,.109,.102,.027,.021,.006);
        });
        model(a.waist,(o,r,f)=>{
          r(0x342719,[-.119,.521,.088],[0,.28,.175],.008);
          r(0x342719,[.119,.521,.088],[0,.28,.175],.008);
          o(0xcdb98b,0,.259,.186,.062,.049,.005);
        });
        return a;
      });
    let lastTime=-1;
    return (shot,t,part)=>{
      const dt=Math.max(0,t-lastTime);
      lastTime=t;
      cast.forEach((a,i)=>{
        a.root.visible=shot>0;
        if(!shot)return;
        const u=Math.max(0,t-3.6-i*.19),v=i===1?1.42:1.62;
        const end=i===1?3.91:6.38;
        const slow=.71,coast=Math.min(slow,Math.max(0,u-end));
        const travel=(Math.min(end,u)+coast-.5*coast*coast/slow)*v;
        const turn=i===1?ease(u,3.72,5.28):0;
        const z=(i===1?60.26:60.96)+travel;
        a.root.position.set(a.x+(i-1)*.21*ease(u,2,4.6),0,z);
        a.root.rotation.set(0,turn*pi,0);
        a.head.rotation.set(.05,Math.sin(pi*turn)*.92,0);
        const speed=(1-coast/slow)*v;
        breathe(a,t,i+.6,0,0,travel,speed);
        a.forearms[0].rotation.z=0;
        if(turn>.64){
          const come=ease(turn,.64,1);
          a.arms[0].rotation.z-=.59*come;
          a.arms[0].rotation.x-=.84*come;
          a.forearms[0].rotation.x-=(1.2+.31*Math.sin((u-4.86)*6.2))*come;
          a.forearms[0].rotation.z=.82*come;
          a.head.rotation.x=.05+.19*come*Math.sin(Math.min(pi,Math.max(0,(u-5.1)*2.46)));
        }
        const beat=Math.floor(travel/(.79*a.root.scale.x));
        if(beat!==a.lastFoot){
          if(beat>0&&dt<.2&&speed>.3)ambience.sound("sole"+(beat+i)%3,i===1?.34:.18,null,
            .91+i*.072,false,false,{cinematic:true,side:(i-1)*.45,offset:.044,duration:.36});
          a.lastFoot=beat;
        }
      });
    };
  }
  // Final passenger. Reuse the child from the ticket line without the
  // balloon. The hand leads the head when he recognises the return signal.
  function boardBima17(parent){
    const a=visitor(parent,.05,-.278,0,0x39659a,.76,"passenger");
    a.root.name="Window passenger";
    a.root.position.y=.72;
    a.forearms[0].name="Knocking hand";
    return (t,reply,answer)=>{
      const looks=ease(t,.06,.74),raise=ease(t,.28,1.01),
        listen=reply>0 ? ease(t,reply,reply+.36) : 0,
        hears=answer>0 ? ease(t,answer+.12,answer+.62) : 0,
        rest=answer>0 ? ease(t,answer+.73,answer+1.63) : ease(t,7.2,9.1);
      const hand=reduce?1:raise*(1-rest);
      const touch=reduce?.62:ease(t,.88,1.1)*(1-ease(t,1.1,1.34));
      a.root.position.x=.029+(answer>0?(reduce?.112:.132*ease(t,answer+.78,answer+2.01)):0);
      a.head.rotation.set(reduce?0:.08-.085*looks+.064*listen-.079*hears,
        reduce?0:-.86*(1-looks)+.06*looks-.14*listen+.093*hears,reduce?0:.13*(listen-hears));
      breathe(a,t,1.1,0,0,0,0,.89*hears,reduce?0:listen-hears);
      if(!reduce&&answer>0)a.head.rotation.x+=.195*Math.sin(pi*ease(t,answer+.23,answer+.99));
      const arm=a.arms[0],elbow=a.forearms[0];
      // Fold the elbow before lifting the upper arm. A straight swing
      // takes the knuckles through the pane on both the lift and return.
      const shoulder=.055+.36*ease(hand,0,.38)-1.48*ease(hand,.46,1)-.07*touch;
      const reach=-.16-2.6*hand+.25*touch;
      arm.rotation.set(shoulder,0,-.11+.16*hand);
      elbow.rotation.set(reach-shoulder,-.15*hand,.06);
      a.arms[1].rotation.x=-.073;
      a.forearms[1].rotation.x=-.128;
    };
  }
  return { openingFrame, openingReset, boardBima17, depotCast, lastStaff17, negative17, trailFawn17:g=>deer(0,.813,0,g) };
})();
