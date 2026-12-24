"use strict";
// Gloved hands built along joint centres in local arm space.
const fieldHands = (() => {
  const cloth = surface(0x263332, 0x242624, 0.001),
    seam = surface(0xc7a472, 0x312817, 0.0004),
    strap = surface(0x211c19, 0x31302e, 0.0008),
    pad = surface(0x4c3730, 0x3b2924, 0.001),
    skin = surface(0xa86950, 0x291c18, 0.00032),
    nail = surface(0xbc876d, 0x442b25, 0.0002);
  let lookUntil = 0,
    inspect = 0;
  const left = groupIn(cam),
    fingers = [],
    wrist = groupIn(left, -0.012, 0.009, 0.044);
  const joint = (g, m, points, r) =>
    sinew(g, m, points, r, Math.max(6, points.length * 3), 9);
  const dot = (g, m, x, y, z, r) => mass(g, m, x, y, z, r, r, r);
  function sleeve(g, v) {
    const at = (u) => [
      v * (0.025 + u * 0.071),
      -0.054 - 0.106 * u,
      0.102 + u * 0.28,
    ];
    joint(
      g,
      cloth,
      [at(-0.05), at(0.12), at(0.48), at(1)],
      [0.051, 0.06, 0.066, 0.083],
    );
    for (let i = 0; i < 4; i++) {
      let u = i * 0.056;
      joint(
        g,
        [strap, cloth, seam, cloth][i],
        [at(u), at(u + 0.024), at(u + 0.046)],
        [0.059, 0.062, 0.059],
      );
    }
  }
  // Right hand. Four fingers wrap under the barrel and the thumb rests next to the switch.
  const g = instrument;
  const thumb = groupIn(g, 0.069, 0.002, 0.104),
    thumbSkin = groupIn(thumb, -0.069, -0.002, -0.104);
  const tips = [];
  sleeve(g, 1);
  mass(g, pad, 0.046, -0.018, 0.076, 0.044, 0.061, 0.073);
  joint(
    g,
    strap,
    [
      [0.026, -0.054, 0.133],
      [0.037, -0.038, 0.101],
      [0.048, -0.005, 0.035],
    ],
    [0.052, 0.055, 0.037],
  );
  for (let i = 0; i < 4; i++) {
    const z = 0.024 + 0.028 * i,
      r = 0.0146 - i * 0.00063;
    joint(
      g,
      pad,
      [
        [0.048, -0.02, z],
        [0.018, -0.048, z],
        [-0.029, -0.042, z],
        [-0.051, -0.016, z],
      ],
      [r * 1.18, r * 1.15, r, r],
    );
    joint(
      g,
      skin,
      [
        [-0.048, -0.023, z],
        [-0.053, 0.004, z],
        [-0.041, 0.027, z],
        [-0.028, 0.034, z],
      ],
      [r, r * 0.97, r * 0.86, r * 0.72],
    );
    dot(g, skin, -0.029, 0.034, z, r * 0.73);
    mass(g, nail, -0.036, 0.042, z, 0.009, 0.0022, 0.007, -0.53);
  }
  joint(
    thumbSkin,
    skin,
    [
      [0.069, 0.002, 0.104],
      [0.062, 0.035, 0.078],
      [0.034, 0.056, 0.051],
      [0.003, 0.06, 0.031],
    ],
    [0.024, 0.021, 0.017, 0.014],
  );
  dot(thumbSkin, skin, 0.004, 0.06, 0.032, 0.014);
  mass(thumbSkin, nail, 0.007, 0.072, 0.035, 0.011, 0.003, 0.009, -0.22);
  joint(
    g,
    seam,
    [
      [0.065, 0.018, 0.115],
      [0.056, 0.024, 0.096],
      [0.052, 0.024, 0.083],
    ],
    [0.002, 0.002, 0.002],
  );
  // Free hand. Independent first knuckles curl when sprinting, reaching or bracing after UV.
  sleeve(left, -1);
  joint(
    left,
    cloth,
    [
      [-0.025, -0.056, 0.117],
      [-0.012, -0.027, 0.046],
      [0, -0.011, -0.002],
      [0.006, 0, -0.052],
    ],
    [0.043, 0.037, 0.04, 0.026],
  );
  mass(left, pad, 0, -0.006, -0.032, 0.057, 0.029, 0.059);
  mass(left, strap, -0.004, 0.012, -0.038, 0.049, 0.021, 0.044);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.025,
      L = [0.07, 0.09, 0.1, 0.091][i],
      r = i === 0 ? 0.0105 : 0.012;
    const f = groupIn(left, x, 0.002, -0.061 + Math.abs(i - 2) * 0.004);
    fingers.push(f);
    joint(
      f,
      pad,
      [
        [0, 0, 0.018],
        [0, 0.005, 0],
        [0, 0.005, -0.021],
      ],
      [r * 1.28, r * 1.24, r * 1.12],
    );
    const middle = groupIn(f, 0, 0.004, -0.47 * L);
    const distal = groupIn(middle, 0, -0.004, 0.47 * L);
    tips.push(middle);
    joint(
      f,
      skin,
      [
        [0, 0.004, -0.018],
        [0, 0.005, -0.34 * L],
        [0, 0.004, -0.47 * L],
      ],
      [r, r * 0.97, r * 0.92],
    );
    joint(
      distal,
      skin,
      [
        [0, 0.004, -0.42 * L],
        [0, 0.004, -0.47 * L],
        [0, -0.007, -0.77 * L],
        [0, -0.021, -L],
      ],
      [r, r * 0.96, r * 0.89, r * 0.72],
    );
    dot(distal, skin, 0, -0.021, -L, r * 0.73);
    let n = mass(distal, nail, 0, -0.011, -L + 0.005, 0.006, 0.002, 0.009);
    n.rotation.x = -0.49;
    for (let k = 0; k < 2; k++)
      mass(
        f,
        pad,
        0,
        0.014 - k * 0.0006,
        -L * 0.48 - k * 0.0038,
        0.008,
        0.001,
        0.001,
      );
    joint(
      left,
      seam,
      [
        [x * 0.56, 0.026, -0.025],
        [x * 0.75, 0.032, -0.04],
        [x, 0.021, -0.057],
      ],
      [0.0012, 0.0011, 0.0009],
    );
  }
  joint(
    left,
    pad,
    [
      [0.018, -0.018, 0.008],
      [0.042, -0.014, -0.018],
      [0.061, -0.004, -0.035],
    ],
    [0.029, 0.021, 0.016],
  );
  joint(
    left,
    skin,
    [
      [0.056, -0.005, -0.031],
      [0.077, 0.004, -0.058],
      [0.078, 0.006, -0.08],
    ],
    [0.016, 0.014, 0.011],
  );
  dot(left, skin, 0.078, 0.006, -0.08, 0.011);
  mass(left, nail, 0.076, 0.015, -0.074, 0.007, 0.002, 0.011);
  const face = texture(128, 128, (c) => {
    c.fillStyle = "#0b201f";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 40; i++) {
      c.save();
      c.translate(64, 64);
      c.rotate((pi * i) / 20);
      c.fillStyle = i % 5 ? "#73a18f" : "#ecdebb";
      c.fillRect(-1, 5, 3, i % 5 ? 6 : 13);
      c.restore();
    }
    c.fillStyle = "#b9ffee";
    c.font = "bold 23px monospace";
    c.textAlign = "center";
    c.fillText("17", 64, 99);
  });
  wrist.rotation.x = 0.53;
  mass(wrist, strap, 0, -0.026, 0, 0.057, 0.049, 0.031);
  function watch(r, y, m) {
    let a = piece(wrist, m, new T.CylinderGeometry(r, r, 0.008, 24));
    a.position.y = y;
  }
  watch(0.038, 0.02, strap);
  watch(0.036, 0.027, hem17);
  const tracker = new T.MeshBasicMaterial({ color: 0x9eefd7 });
  const dial = piece(
    wrist,
    new T.MeshBasicMaterial({ map: face }),
    new T.CircleGeometry(0.032, 32),
  );
  dial.rotation.x = -pi / 2;
  dial.position.y = 0.032;
  const needle = groupIn(wrist, 0, 0.034, 0);
  box("#ff733c", 0, 0, -0.011, 0.004, 0.002, 0.022, 0, 0, 0, needle);
  box("#d9ecca", 0, 0, 0.009, 0.003, 0.002, 0.018, 0, 0, 0, needle);
  const cellRing = piece(
    g,
    new T.MeshBasicMaterial({ color: 0x89f8c8 }),
    new T.RingGeometry(0.022, 0.025, 26),
  );
  cellRing.position.z = 0.154;
  for (const [r, z, m] of [
    [0.043, 0.148, strap],
    [0.034, 0.15, cloth],
    [0.016, 0.152, strap],
  ]) {
    let cap = piece(g, m, new T.CylinderGeometry(r, r, 0.005, 24));
    cap.rotation.x = pi / 2;
    cap.position.z = z;
  }
  mass(left, pad, 0.01, -0.012, 0.004, 0.043, 0.03, 0.048);
  // Leather fan folds and a brass keeper on the watch strap.
  for (let i = 0; i < 4; i++) {
    const z = 0.015 + 0.008 * i;
    joint(
      left,
      strap,
      [
        [-0.042, 0.008, z],
        [-0.024, 0.02, z - 0.01],
        [0.018, 0.015, z - 0.005],
      ],
      [0.0014, 0.0021, 0.0013],
    );
  }
  compact(thumbSkin);
  compact(left);
  compact(g);
  for (let f of fingers) compact(f);
  // Cap near-field illumination so UV does not blow out the glove texture.
  for (let parent of [left, g])
    parent.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = false;
      o.receiveShadow = false;
      if (o.material.specular) {
        const m = (o.material = o.material.clone());
        m.emissive.copy(m.color).multiplyScalar(0.16);
        m.specular.multiplyScalar(0.18);
        m.onBeforeCompile = (s) =>
          (s.fragmentShader = s.fragmentShader.replace(
            "#include <opaque_fragment>",
            "outgoingLight=outgoingLight/(1.0+1.45*outgoingLight+min(100.0,2.1*length(outgoingLight)));\n#include <opaque_fragment>",
          ));
      }
    });
  const raised = new T.Quaternion().setFromAxisAngle(
    new T.Vector3(1, 0, 0),
    1.46,
  );
  left.visible = false;
  function pose(t, h, w, s, stride) {
    const upright = cam.aspect < 0.85,
      u = reduce ? 0 : Math.sin(t * 2.2) * 0.003,
      fast = field17.noise > 0.86 && !reduce ? 1 : 0;
    const recoil = reduce
      ? 0
      : Math.max(0, Math.min(1, (uvLightUntil - time) * 4));
    const reach = reduce
      ? 0
      : Math.sin(Math.min(1, Math.max(0, (time - handTime) / 0.65)) * pi);
    cellRing.material.color.setHex(
      run.bag.cell < 18 ? 0xff4012 : cool > 0 ? 0xe7a344 : 0x7ed7ad,
    );
    left.visible = g.visible && pitch > -1.1;
    const aim = time < lookUntil && left.visible ? 1 : 0;
    inspect += (aim - inspect) * (reduce ? 1 : 0.24);
    const amount = Math.min(0.97, s * 1.14) * (1 + inspect * 0.2);
    left.scale.setScalar(amount);
    left.position.set(
      -Math.min(w * 0.39, 0.215) * (1 - inspect * 0.86) +
        stride * 0.01 +
        w * 0.245 * reach,
      -h * ((upright ? 0.508 : 0.624) - inspect * 0.27) +
        u +
        stride * 0.014 -
        recoil * 0.042 +
        h * 0.31 * reach,
      -0.4 - 0.068 * reach,
    );
    left.rotation.set(
      0.6 - reach * 0.39 + fast * 0.23 + u * 4 + 0.35 * inspect,
      -0.14 - stride * 0.06 - 0.58 * inspect,
      -0.27 + stride * 0.047 + 0.29 * inspect,
    );
    wrist.quaternion.copy(left.quaternion).invert().multiply(raised);
    const q = inspect > 0.02 ? objective()[0] : null;
    needle.rotation.y = -yaw + (q ? Math.atan2(p.x - q.x, p.z - q.z) : 0);
    needle.children[0].material = q ? tracker : materials["#ff733c"];
    const close =
      enclosure && !enclosure.done
        ? distance(p, enclosure.mob)
        : active
          ? distance(p, hunter)
          : 100;
    const fear = reduce ? 0 : Math.max(0, 1 - close / 13);
    const twitch = fear * (Math.sin(t * 22.6) + 0.5 * Math.sin(t * 31.7));
    const grasp = reduce
      ? 0
      : Math.max(0, Math.sin(((time - handTime - 0.23) * pi) / 0.43)) *
        (time - handTime < 0.66 && time >= handTime ? 1 : 0);
    left.position.y += twitch * 0.0025;
    left.rotation.z += twitch * 0.023 + grasp * 0.19;
    thumb.rotation.z = 0.112 * recoil + 0.036 * grasp;
    g.rotation.z += twitch * 0.011;
    fingers.forEach((f, i) => {
      f.rotation.x = -0.33 - i * 0.04 - fast * 0.48 + u * 6 - recoil * 0.36;
      const extension = reach * (i === 3 ? 0.59 : 0.42);
      f.rotation.x += extension - grasp * (0.81 - 0.08 * i) - fear * 0.1;
      f.rotation.y = (1.5 - i) * (0.16 + 0.075 * reach - 0.08 * grasp);
      tips[i].rotation.x =
        -(0.095 + 0.48 * fast + 0.59 * grasp + 0.32 * recoil + 0.19 * fear) +
        extension * 0.19 +
        twitch * 0.024;
    });
    g.rotation.x += recoil * 0.14;
  }
  function inspectDial() {
    if (mode !== "play" || death || hidden || field17.cam >= 0 || inRide())
      return;
    const [q, name] = objective();
    if (!q) return;
    lookUntil = time + 2.8;
    notify(
      (config.lang === "en" ? "Compass" : "Kompas") +
        " · " +
        name +
        " · " +
        Math.round(distance(p, q)) +
        " m",
      2.8,
    );
  }
  $("zone").onclick = inspectDial;
  return {
    left,
    pose,
    inspectDial,
    reset() {
      lookUntil = inspect = 0;
    },
  };
})();
