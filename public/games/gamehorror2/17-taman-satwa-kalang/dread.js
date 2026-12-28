"use strict";
// The director stages one encounter at a time and yields to existing hunts and puzzles.
const dread = (() => {
  const fieldNotes = [
    [
      "The Empty Uniform",
      "An empty keeper’s uniform. Stay away from voices calling from the foliage. Back up or use UV.",
    ],
    [
      "The Tall Visitor",
      "Moves whenever the lights go out. Keep watching its body through three flickers to drive it away.",
    ],
    [
      "The Collector",
      "Scavenges from the dead. Photograph its lantern to recover a bandage.",
    ],
    [
      "The Brood Guard",
      "Guards her young. Stay six meters away. She charges if you approach her calf.",
    ],
    [
      "Specimen 000",
      "Its footsteps shake the park. It hunts by vibration. Freeze when it lifts a foot.",
    ],
    [
      "The Photographer",
      "Night vision reveals its body. Find the red lens and photograph it before the second flash.",
    ],
  ];
  let visit,
    next,
    lastSample,
    previousCell,
    sceneTime,
    blink,
    investigating,
    lockdown,
    prior,
    deathAt,
    mirage,
    trap,
    echoStart,
    idolSeen,
    lastScare;
  const cache = [],
    idle = new T.Group();
  scene.add(idle);
  const uniform = surface(0x425344),
    yellow = surface(0xe1a13a),
    ink = surface(0x192026),
    barkSkin = surface(0x43372f),
    luminous = new T.MeshBasicMaterial({ color: 0xff6948 }),
    cold = new T.MeshBasicMaterial({ color: 0xaaffdf });
  const sides = [-1, 1];
  const ball = (g, m, x, y, z, w, h, d, angle = 0) => {
    const o = piece(g, m, orb);
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.rotation.z = angle;
    return o;
  };
  const bone = (g, m, points, radii) => sinew(g, m, points, radii, 7, 6);
  function cube(g, m, x, y, z, w, h, d) {
    const o = piece(g, m, geometries.box);
    o.scale.set(w, h, d);
    o.position.set(x, y, z);
    return o;
  }
  function merge(g) {
    compact(g);
    g.traverse((o) => (o.castShadow = false));
  }
  function fingers(g, m, x, y, z, s) {
    ball(g, m, x, y, z, 0.078, 0.14, 0.063);
    for (let j = 0; j < 4; j++) {
      let off = (j - 1.5) * 0.036;
      bone(
        g,
        m,
        [
          [x + off, y - 0.05, z],
          [x + off * 1.6, y - 0.19, z + 0.035],
          [
            x + off * 1.85 + s * 0.03,
            y - 0.26 + 0.025 * Math.abs(j - 2),
            z + 0.11,
          ],
        ],
        [0.024, 0.015, 0.002],
      );
    }
  }
  function mask(g, skin, rim, open = true) {
    ball(g, skin, 0, 0, 0, 0.176, 0.235, 0.166);
    ball(g, skin, 0, -0.086, 0.099, 0.124, 0.145, 0.096);
    for (let s of sides) {
      ball(g, pitchMat, s * 0.074, 0.028, 0.148, 0.068, 0.048, 0.032, s * 0.2);
      ball(g, rim, s * 0.069, 0.024, 0.179, 0.013, 0.02, 0.009);
      bone(
        g,
        hideMat,
        [
          [s * 0.071, 0.011, 0.174],
          [s * 0.097, -0.053, 0.16],
          [s * 0.09, -0.149, 0.151],
        ],
        [0.012, 0.007, 0.002],
      );
    }
    if (!open) return;
    ball(g, pitchMat, 0, -0.114, 0.181, 0.098, 0.077, 0.032);
    for (let j = -3; j <= 3; j++) {
      let x = j * 0.024;
      bone(
        g,
        ivory,
        [
          [x, -0.073, 0.203],
          [x, -0.1, 0.218],
          [x * 0.8, -0.145 + 0.026 * (j % 2), 0.212],
        ],
        [0.014, 0.011, 0.001],
      );
    }
  }
  function rig(type) {
    if (type >= 6) return (cache[type] ??= director.make(type));
    if (cache[type]) return cache[type];
    const root = groupIn(idle),
      body = groupIn(root),
      head = groupIn(body),
      legs = [],
      arms = [];
    const long = type === 1,
      porter = type === 2,
      dam = type === 3,
      giant = type === 4,
      photo = type === 5;
    const y = long ? 2.45 : porter ? 0.72 : giant ? 1.38 : dam ? 0.74 : 0.97;
    const shoulder = long
      ? 3.96
      : porter
        ? 1.23
        : giant
          ? 1.55
          : dam
            ? 1.08
            : 1.57;
    const cloth = long
      ? barkSkin
      : porter
        ? hideMat
        : photo
          ? ink
          : dam
            ? mane
            : giant
              ? barkSkin
              : uniform;
    const socket = dam
      ? 0.6
      : giant
        ? 0.91
        : porter
          ? 0.49
          : long
            ? 0.34
            : 0.24;
    const model = { root, body, head, legs, arms };
    if (dam || giant) {
      ball(
        body,
        cloth,
        0,
        y,
        0,
        socket,
        giant ? 0.85 : 0.52,
        giant ? 1.58 : 1.03,
      );
      ball(body, hideMat, 0, y + 0.26, 0.78, socket * 0.78, 0.58, 0.83);
      head.position.set(0, y + 0.41, giant ? 1.58 : 1.24);
      head.scale.setScalar(giant ? 2.7 : 1.71);
      mask(head, chalk, luminous);
      for (let s of sides) {
        // Convex ribs on the flanks, backward curling tusks and a crown of fingers.
        for (let j = 0; j < 8; j++) {
          let z = 0.82 - j * 0.229;
          bone(
            body,
            horn,
            [
              [s * 0.12, y + 0.68, z - 0.13],
              [socket * s * 1.04, y + 0.19, z],
              [socket * s * 0.89, y - 0.25, z + 0.19],
            ],
            [0.076, 0.046, 0.015],
          );
        }
        bone(
          head,
          ivory,
          [
            [s * 0.12, -0.11, 0.1],
            [s * 0.2, -0.3, 0.35],
            [s * 0.34, 0.075, 0.55],
          ],
          [0.087, 0.048, 0.001],
        );
        bone(
          head,
          horn,
          [
            [s * 0.11, 0.08, 0],
            [s * 0.34, 0.32, -0.15],
            [s * 0.48, 0.68, -0.39],
          ],
          [0.089, 0.061, 0.003],
        );
        for (let j = 0; j < 3; j++)
          bone(
            head,
            horn,
            [
              [s * (0.21 + j * 0.08), 0.2 + j * 0.12, -0.07 - j * 0.088],
              [s * (0.34 + j * 0.1), 0.21 + j * 0.16, -0.05 - j * 0.092],
              [s * (0.48 + j * 0.1), 0.32 + j * 0.18, -0.13 - j * 0.08],
            ],
            [0.038, 0.025, 0.001],
          );
      }
      model.tail = groupIn(body, 0, y, -0.75);
      bone(
        model.tail,
        cloth,
        [
          [0, 0, 0],
          [0.27, -0.03, -0.89],
          [0.22, -0.46, -1.71],
          [-0.43, -0.42, -2.14],
        ],
        [0.19, 0.107, 0.063, 0.003],
      );
      merge(model.tail);
      if (giant) {
        root.scale.setScalar(4.7);
        for (let s of sides) {
          glow(s * 0.062, 0.036, 0.194, 0xff6712, 0.42, 0.98, head);
          for (let j = 0; j < 8; j++) {
            const z = 0.96 - j * 0.26;
            bone(
              body,
              chalk,
              [
                [s * 0.12, 1.89, z],
                [s * 0.24, 2.32, z - 0.16],
                [s * 0.33, 2.79 - j * 0.046, z - 0.31],
              ],
              [0.17, 0.114, 0.001],
            );
            ball(
              body,
              luminous,
              s * 0.84,
              1.44 + 0.17 * Math.cos(j * 0.88),
              z * 0.69,
              0.057,
              0.105,
              0.083,
            );
          }
        }
        for (let i = 0; i < 5; i++)
          bone(
            head,
            mane,
            [
              [0.05 * (i - 2), -0.06, 0.123],
              [0.07 * (i - 2), -0.37, 0.21],
              [0.041 * (i - 2), -0.64 - 0.033 * (i % 2), 0.19],
            ],
            [0.032, 0.021, 0.003],
          );
      } else {
        for (let s of sides)
          for (let i = 0; i < 3; i++) {
            const z = 0.33 - i * 0.39;
            ball(
              body,
              hideMat,
              s * 0.45,
              1.08,
              z,
              0.224,
              0.32,
              0.21,
              -s * 0.34,
            );
            ball(body, luminous, s * 0.59, 1.18, z, 0.108, 0.154, 0.094);
            bone(
              body,
              horn,
              [
                [s * 0.32, 1.26, z],
                [s * 0.74, 1.19, z + 0.11],
                [s * 0.75, 0.87, z + 0.15],
              ],
              [0.069, 0.04, 0.003],
            );
          }
        const child = groupIn(idle);
        model.child = child;
        ball(child, mane, 0, 0.3, 0, 0.28, 0.27, 0.38);
        const face = groupIn(child, 0, 0.49, 0.19);
        mask(face, pale, cold, false);
        for (let s of sides) {
          ball(face, mane, s * 0.14, 0.2, -0.08, 0.113, 0.19, 0.07, -s * 0.34);
          ball(child, mane, s * 0.195, 0.104, 0.21, 0.094, 0.09, 0.19);
        }
        merge(face);
        merge(child);
        shadow(0, 0, 1.5, 1.4, child);
      }
    } else {
      profile(
        body,
        cloth,
        [
          [y - 0.24, socket * 0.87, 0.18],
          [y + 0.11, socket * 0.78, 0.14],
          [shoulder - 0.17, socket, 0.19],
          [shoulder, socket + 0.028, 0.17],
          [shoulder + 0.09, 0.102, 0.09],
        ],
        (v, a) => (v[2] += 0.014 * Math.sin(a * 14)),
        22,
      );
      head.position.set(0, shoulder + 0.257, porter ? 0.54 : 0.018);
      if (type === 0) {
        mask(head, pale, luminous);
        ball(head, uniform, 0, 0.16, 0, 0.205, 0.116, 0.21);
        ball(head, uniform, 0, 0.12, 0.159, 0.215, 0.025, 0.174);
        cube(head, yellow, 0, 0.174, 0.196, 0.066, 0.067, 0.021);
        cube(body, ink, 0, y + 0.05, 0, 0.412, 0.092, 0.344);
        cube(body, chalk, 0.115, 1.422, 0.194, 0.112, 0.064, 0.01);
        for (let s of sides)
          cube(
            body,
            yellow,
            s * 0.21,
            shoulder + 0.018,
            0.099,
            0.114,
            0.048,
            0.127,
          );
      }
      if (long) {
        mask(head, chalk, cold);
        head.scale.set(1.44, 1.94, 1.38);
        for (let s of sides) {
          for (let j = 0; j < 6; j++)
            bone(
              body,
              horn,
              [
                [s * 0.08, shoulder - j * 0.17, 0.14],
                [s * 0.33, shoulder - 0.19 - j * 0.17, 0.01],
                [s * 0.12, shoulder - 0.28 - j * 0.17, -0.13],
              ],
              [0.046, 0.032, 0.012],
            );
          for (let j = 0; j < 4; j++)
            bone(
              head,
              horn,
              [
                [s * 0.1, 0.04 - j * 0.035, -0.06],
                [s * 0.25, 0.38 - j * 0.124, -0.1],
                [s * (0.19 + 0.075 * j), 0.8 - j * 0.18, -0.25],
              ],
              [0.049, 0.024, 0.002],
            );
        }
      }
      if (porter) {
        ball(body, hideMat, 0, 1.17, -0.14, 0.63, 0.69, 0.55);
        mask(head, horn, luminous);
        head.scale.setScalar(1.42);
        bone(
          head,
          chalk,
          [
            [0, -0.037, 0.15],
            [0, -0.135, 0.34],
            [0, -0.31, 0.41],
          ],
          [0.082, 0.085, 0.005],
        );
        for (let s of sides) {
          for (let i = 0; i < 3; i++)
            bone(
              head,
              horn,
              [
                [s * 0.1, 0.11, 0],
                [s * (0.19 + i * 0.023), 0.26 - i * 0.046, -0.043],
                [s * (0.31 + i * 0.06), 0.33 - i * 0.052, -0.15],
              ],
              [0.06, 0.035, 0.002],
            );
          ball(head, ink, s * 0.135, 0.043, 0.12, 0.057, 0.064, 0.046);
          ball(head, lampEye, s * 0.132, 0.052, 0.169, 0.024, 0.022, 0.014);
        }
        for (let j = 0; j < 10; j++) {
          let a = j * 2.4;
          const x = 0.56 * Math.cos(a),
            z = -0.14 + 0.51 * Math.sin(a);
          bone(
            body,
            horn,
            [
              [x * 0.71, 1.57, z * 0.87],
              [x, 1.24, z],
              [x, 0.78, z],
            ],
            [0.023, 0.013, 0.007],
          );
          cube(
            body,
            j % 2 ? yellow : chalk,
            x,
            0.78,
            z,
            0.113,
            0.16,
            0.047,
          ).rotation.z = a;
        }
        glow(0.7, 1.01, 0.62, 0xffb934, 1.25, 0.79, body);
        cube(body, lampEye, 0.7, 1.01, 0.62, 0.183, 0.25, 0.173);
        for (let s of sides)
          cube(body, ink, 0.7, 1.01 + s * 0.147, 0.62, 0.249, 0.07, 0.22);
      }
      if (photo) {
        cube(head, ink, 0, 0.045, 0, 0.46, 0.33, 0.3);
        cube(head, chalk, 0, 0.248, 0, 0.21, 0.091, 0.225);
        cube(head, cold, 0, 0.251, 0.117, 0.174, 0.06, 0.025);
        for (let [z, r, m] of [
          [0.173, 0.138, horn],
          [0.224, 0.113, ink],
          [0.277, 0.096, vitreous],
          [0.332, 0.051, luminous],
        ]) {
          ball(head, m, 0, 0.042, z, r, r, 0.057);
        }
        model.flare = glow(0, 0.06, 0.42, 0xff501e, 0.86, 0.91, root);
        model.flash = glow(0, 2.06, 0.28, 0xffedca, 1.7, 0, root);
        for (let j = 0; j < 8; j++)
          bone(
            body,
            ink,
            [
              [0, 1.48, 0],
              [Math.sin(j * 8) * 0.31, 0.96, 0.07],
              [Math.sin(j * 9) * 0.21, 0.26 + j * 0.08, -0.16],
            ],
            [0.045, 0.035, 0.002],
          );
      }
      for (let s of sides) {
        const arm = groupIn(body, socket * s, shoulder - 0.018, 0);
        arms.push(arm);
        let l = long ? 2.89 : porter ? 1.06 : 0.77;
        bone(
          arm,
          cloth,
          [
            [0, 0, 0],
            [s * 0.12, -l * 0.54, -0.11],
            [s * 0.15, -l, 0.074],
          ],
          [long ? 0.064 : 0.115, 0.072, 0.051],
        );
        fingers(arm, chalk, s * 0.15, -l, 0.074, s);
        merge(arm);
      }
    }
    for (let s of sides)
      for (let j = 0; j < (dam ? 3 : giant ? 2 : 1); j++) {
        let z = dam ? 0.71 - j * 0.68 : giant ? 0.95 - j * 1.85 : 0;
        const leg = groupIn(body, s * socket * 0.62, y, z);
        legs.push(leg);
        let x = s * (dam ? 0.8 : giant ? 0.34 : porter ? 0.26 : 0.07);
        bone(
          leg,
          cloth,
          [
            [0, 0, 0],
            [x * 0.94, dam ? 0.3 : -y * 0.53, 0.17],
            [x, 0.1 - y, -0.055],
          ],
          [
            giant ? 0.34 : 0.121,
            giant ? 0.22 : 0.081,
            dam ? 0.016 : giant ? 0.167 : 0.058,
          ],
        );
        ball(
          leg,
          mane,
          x,
          0.097 - y,
          0.062,
          giant ? 0.18 : 0.087,
          0.093,
          giant ? 0.24 : 0.174,
        );
        merge(leg);
      }
    merge(head);
    merge(body);
    shadow(0, 0, dam || giant ? 4 : 1.7, dam || giant ? 4 : 1.5, root);
    root.visible = false;
    return (cache[type] = model);
  }

  const say = (s, n = 3) => notify(s, n);
  const close = (pt, range) => distance(p, pt) <= range;
  const elevated = () =>
    p.z < -168 &&
    typeof expansionY === "function" &&
    expansionY(p.x, p.z) < -0.1;
  const disabled = () => inRide() || bossActive() || field17.cam >= 0 || death;
  const watched = (pt) =>
    facing(pt) > Math.cos(Math.atan(cam.aspect * 0.72) + 0.12) &&
    Math.abs(pitch) < 0.8;
  const point = (angle, r) => ({
    x: p.x - Math.sin(angle) * r,
    z: p.z - Math.cos(angle) * r,
  });
  const alarmFree = () =>
    scare <= 0 &&
    !hidden &&
    !enclosure &&
    nearEcho < 0 &&
    !doorway &&
    !ambush &&
    dogTimer <= 0 &&
    (!active || !close(hunter, 15));
  const director = makeTerrorDirector({
    idle,
    merge,
    bone,
    mask,
    ball,
    cube,
    fingers,
    ink,
    uniform,
    luminous,
    cold,
    yellow,
    barkSkin,
    sides,
    point,
    watched,
    stepTo,
    leave,
    impact,
    noteVisit,
    say,
    outline,
  });
  fieldNotes.push(...director.speciesData);
  function models() {
    return fieldNotes.map(([name, description], i) => ({
      name,
      description,
      model() {
        const source = rig(i),
          visible = source.root.visible;
        if (i >= 6 && !source.root.visible)
          director.render({ type: i, x: 0, z: 0, age: 0, pace: 0 }, source, 0);
        const clone = source.root.clone();
        source.root.visible = visible;
        clone.visible = true;
        clone.position.set(0, 0, 0);
        clone.rotation.set(0, 0, 0);
        clone.children[0].visible = true;
        return clone;
      },
    }));
  }
  function noteVisit(v) {
    if (v.logged) return;
    v.logged = true;
    if (!run.dread.sightings.includes(v.type)) run.dread.sightings.push(v.type);
    logCreature(...fieldNotes[v.type]);
  }
  function spotFor(id) {
    // The crawler can coil behind the bars of a pen. Keep the keeper's
    // access strip and the corners clear, and never spawn in an occupied pen.
    if (id === 7)
      for (const b of pens.values()) {
        const dx = p.x - b.x,
          dz = p.z - b.z;
        if (
          Math.abs(dz) > 16.9 &&
          Math.abs(dz) < 20.3 &&
          Math.abs(dx) < 10 &&
          Math.abs(dx + 5) > 2.4
        ) {
          const q = { x: p.x, z: b.z + 13 * Math.sign(dz), fence: true };
          if (facing(q) > -0.3 && !blocked(q.x, q.z, 0.55, true)) return q;
        }
      }
    if (id === 4) {
      if (p.z < -162) return;
      // A twelve metre animal moves along an entire east–west avenue.
      let z = [-125, -100, -60, -20, 20, 60]
        .filter((z) => Math.abs(p.z - z) > 12 && Math.abs(p.z - z) < 34)
        .sort((a, b) => Math.abs(p.z - a) - Math.abs(p.z - b))[0];
      if (z === undefined) return;
      const dir = p.x < 0 ? 1 : -1;
      return { x: p.x - dir * 19, z, dir };
    }
    const angleOffsets =
      id === 1
        ? [0.41, -0.41, 0, 0.79, -0.79, 1.2, -1.2, 1.61, -1.61, 2.7]
        : [0, 0.28, -0.28, 0.57, -0.57, 1.2, -1.2, 1.61, -1.61, 2.7];
    for (let d of [14, 10, 8])
      for (let a of angleOffsets) {
        let q = point(yaw + a, d);
        if (
          !blocked(q.x, q.z, 0.84) &&
          !expansionInside(q.x, q.z) &&
          !frontierInside(q.x, q.z) &&
          clear(p, q) &&
          !nearObstacle(q)
        )
          return q;
      }
  }
  function nearObstacle(q) {
    return (
      [...spots, ...relays].some((s) => distance(s, q) < 2.5) ||
      lamps.some((s) => distance(s, q) < 0.9)
    );
  }
  function startVisit(forced) {
    const memory = run.dread;
    if (!memory.deck.length)
      memory.deck = shuffled([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11]);
    const id =
      forced ?? (memory.offer ? 2 : director.photographer ? 5 : memory.deck[0]);
    const pos = director.underground(id) ? director.spot(id) : spotFor(id);
    if (!pos) {
      next = time + 3;
      memory.deck.push(memory.deck.shift());
      return;
    }
    if (id === 2) memory.offer = false;
    if (memory.deck.includes(id))
      memory.deck.splice(memory.deck.indexOf(id), 1);
    visit = {
      ...pos,
      type: id,
      age: 0,
      pace: 0,
      turns: 0,
      marked: false,
      logged: false,
      feign: id === 0 && Math.random() < 0.43,
    };
    if (id === 3) {
      const sign = 1.85 / distance(p, pos);
      visit.cub = {
        x: pos.x + (p.x - pos.x) * sign,
        z: pos.z + (p.z - pos.z) * sign,
      };
    }
    const v = visit;
    rig(id);
    director.begin(v);
    if (id === 4) sfx("giant", 0.46, 0.81);
    else if (id === 5) sfx("click", 0.35, 0.8);
    else
      ambience.sound(
        id === 2 ? "saklar" : "bisik",
        0.46,
        pos,
        id === 0 ? 1.04 : 0.69,
      );
    const instruction = [
      v.feign
        ? "The keeper on the ground is still breathing. Keep your distance."
        : "“Hey, I’m here.” The uniform is empty. Back away or use UV.",
      "Watch the Tall Visitor through three flickers of the lights.",
      "The Collector is here. Photograph its yellow lantern to get a bandage.",
      "Keep away from her young. Back up at least six meters.",
      "Giant footsteps. Freeze when it lifts a foot.",
      "Red lens. Use night vision and press PHOTO before the second flash.",
    ];
    say(
      bearing(v) +
        " " +
        (v.puddle
          ? "Watch the child’s reflection in the water. Press PHOTO before it disappears."
          : (instruction[id] ?? director.tips[id - 6])),
      4.8,
    );
    // No dog or unrelated jump scare in the same beat.
    dogNext = Math.max(dogNext, time + 12);
    nextEvent = Math.max(nextEvent, time + 13);
  }
  function leave(cooldown = 17) {
    if (visit) {
      const model = cache[visit.type];
      if (model) {
        model.root.visible = false;
        if (model.child) model.child.visible = false;
      }
    }
    visit = null;
    next = time + cooldown * (run?.nightmare ? 0.68 : 1) + Math.random() * 7;
  }
  function stepTo(v, q, meters) {
    const amount = Math.min(1, meters / Math.max(distance(v, q), 0.001));
    const x = v.x + (q.x - v.x) * amount,
      z = v.z + (q.z - v.z) * amount;
    if (!blocked(x, z, 0.31)) {
      v.pace += Math.hypot(x - v.x, z - v.z) * 3.32;
      v.x = x;
      v.z = z;
    }
  }
  function impact(v, points, msg) {
    noteVisit(v);
    if (v.type === 0 || v.type === 2) grab(1.02);
    if (v.type === 5) sfx("click", 0.46, 1.2);
    else cue(3, 0.86);
    leave();
    grace = Math.max(grace, 3.5);
    hurt(points, msg);
  }
  function updateVisit(dt, moving) {
    const v = visit;
    if (director.duel(v, dt)) return;
    if (
      !alarmFree() ||
      disabled() ||
      (flareActive() && ![4, 8, 10, 11].includes(v.type))
    ) {
      leave(10);
      return;
    }
    if (v.type >= 6) return director.update(v, dt);
    const d = distance(v, p),
      gaze = watched(v);
    if (d > 47 || v.age > 14 || (v.type !== 4 && (!clear(p, v) || d > 25))) {
      leave(11);
      return;
    }
    v.age += dt;
    if (gaze && (v.type !== 5 || nightVision())) noteVisit(v);
    if (v.type === 0) {
      if (!v.marked && d < 6.7) {
        v.marked = true;
        v.reveal = v.age;
        ambience.sound("bisik", 0.71, v, 0.75);
        say("Its eyes are open. Back up!", 1.7);
      }
      if (v.marked) {
        if (v.age - v.reveal < 0.69) return;
        if (d < 1.85)
          return impact(
            v,
            16,
            "A hand reaches out of the uniform and grips your throat.",
          );
        stepTo(v, p, dt * 4.05);
      } else if (v.age > 7.4) leave();
    } else if (v.type === 1) {
      const period = 1.72;
      if (Math.floor(v.age / period) > v.turns) {
        v.turns++;
        cue(5, 1.25);
        if (gaze) {
          v.held = (v.held || 0) + 1;
          if (v.held === 3) {
            say("Three flickers. It closes its eyes.", 2);
            return leave();
          }
        } else {
          stepTo(v, p, 3.16);
          say(bearing(v) + " It’s getting closer. Watch its head.", 1.7);
        }
        if (distance(p, v) < 2.6)
          return impact(v, 12, "Cold fingers creep over your shoulder.");
      }
      if (d < 1.6) return impact(v, 12, "You walked into its arms.");
    } else if (v.type === 2) {
      if (d > 5.4 && v.age < 8) stepTo(v, p, 1.53 * dt);
      else if (v.age > 8)
        stepTo(v, { x: 2 * v.x - p.x, z: 2 * v.z - p.z }, 3.8 * dt);
      if (d < 1.5) {
        grab(0.71);
        say("It tugs at your bag and vanishes.");
        stamina = Math.max(0, stamina - 12);
        leave();
      }
    } else if (v.type === 3) {
      const gap = distance(p, v.cub);
      if (gap > 7.4) {
        v.lunge = null;
        if (v.age > 7.7) leave();
        return;
      }
      if (!v.lunge && gap < 5.3) {
        v.lunge = v.age + 1.26;
        cue(3, 0.83);
        say("Get away from her young!", 1.5);
      }
      if (v.lunge && v.age >= v.lunge) {
        if (d < 1.6) return impact(v, 19, "The mother’s claws slash your arm.");
        stepTo(v, p, dt * 5.3);
      }
    } else if (v.type === 4) {
      v.x += v.dir * dt * 3.1;
      v.pace = v.age * 2.45;
      const beat = Math.floor(v.age / 2.48);
      if (beat > v.turns) {
        v.turns = beat;
        sfx("giant", Math.min(0.65, 12 / d), 0.78);
        if (moving && d < 22) {
          if (v.marked)
            return impact(v, 10, "The ground shakes, knocking you down.");
          v.marked = true;
          say("It hears your footsteps. Stop!", 2.3);
        }
      }
    } else if (v.type === 5) {
      if (v.age >= 3.6 && !v.marked) {
        v.marked = true;
        sfx("click", 0.48);
        say("It’s taken your picture. Press PHOTO to shoot back or run!", 2.8);
      }
      if (v.age > 7) {
        if (!v.second) {
          v.second = true;
          sfx("click", 0.51, 1.15);
        }
        if (d < 1.9)
          return impact(v, 13, "Your name is on the back of the negative.");
        stepTo(v, p, dt * 5.07);
      }
    }
  }
  function renderVisit(t) {
    const v = visit;
    if (!v) return;
    if (v.type >= 6) return director.render(v, cache[v.type], t);
    const i = v.type,
      m = cache[i],
      { root, body, head, arms, legs } = m;
    root.visible = true;
    root.position.set(v.x, frontierY(v.x, v.z), v.z);
    root.rotation.y =
      v.turn ?? (i === 4 ? v.dir * pi * 0.5 : Math.atan2(p.x - v.x, p.z - v.z));
    let sw = Math.sin(v.pace),
      breathe = Math.sin(t * 2.7);
    body.visible = i !== 5 || nightVision();
    body.position.y = 0.026 * breathe + 0.045 * Math.abs(sw);
    head.rotation.z = (v.marked ? 0.43 : 0.16) * Math.sin(2 * t);
    head.rotation.x = (i === 1 ? 0.24 : 0) + 0.091 * Math.cos(t * 2.2);
    if (i === 0) {
      const prone = v.feign
        ? 1 - Math.min(1, v.marked ? (v.age - v.reveal) * 2 : 0)
        : 0;
      body.rotation.x = -1.5 * prone;
      body.position.y += 0.21 * prone;
      arms[1].rotation.x = v.marked ? -1.57 : -1.98 + 0.48 * Math.sin(t * 3.5);
      arms[0].rotation.x = v.marked ? -1.42 : 0.09 * breathe;
    } else if (i === 1) {
      arms[0].rotation.x = -0.08 + 0.11 * breathe;
      arms[1].rotation.x = -0.62 + 0.27 * Math.sin(t);
      head.rotation.z = 0.23 * Math.sin(t) + 0.12 * v.turns;
      if (!reduce && v.age % 1.72 > 1.5) torch.intensity *= 0.18;
    } else if (i === 2) {
      arms[1].rotation.x = -0.75;
      arms[0].rotation.x = -0.24 * sw;
      body.rotation.z = 0.073 * Math.sin(t * 2);
    } else if (i === 3) {
      m.child.visible = true;
      m.child.position.set(v.cub.x, 0.03 * Math.abs(breathe), v.cub.z);
      m.child.rotation.y = Math.atan2(p.x - v.cub.x, p.z - v.cub.z);
      head.rotation.x = v.lunge ? -0.45 : 0.18 + 0.07 * breathe;
    } else if (i === 4) {
      head.rotation.y = Math.sin(t * 0.74) * 0.23;
      if (v.marked) head.rotation.x = 0.43;
      if (!reduce && v.turns && v.age % 2.48 < 0.29)
        cam.position.y += 0.056 * Math.sin(v.age * 52);
    } else {
      m.flare.position.y = 1.84;
      m.flare.material.opacity = 0.8 + 0.15 * breathe;
      m.flash.material.opacity =
        !reduce && (Math.abs(v.age - 3.6) < 0.15 || Math.abs(v.age - 7) < 0.15)
          ? 0.94
          : 0;
      arms.forEach((arm, j) => {
        arm.rotation.x = -1.86;
        arm.rotation.z = j ? -0.5 : 0.5;
      });
    }
    if (m.tail) m.tail.rotation.y = Math.sin(t * 2) * 0.29;
    legs.forEach(
      (leg, j) =>
        (leg.rotation.x =
          Math.sin(v.pace + pi * ((j % 2) ^ Number(j >= legs.length / 2))) *
          0.4),
    );
  }
  function camera() {
    if (nearEcho >= 0 || disabled()) return false;
    director.shutter();
    if (enclosure) return false;
    if (director.photo()) return true;
    if (!visit) return false;
    const v = visit,
      i = v.type;
    if (
      !(watched(v) || (v.puddle && facing(v) > 0.6)) ||
      (i !== 4 && i !== 10 && !v.fence && !clear(p, v))
    )
      return false;
    if (i === 5 && !nightVision() && !v.marked) {
      say("Only the lens is visible. Turn on night vision.");
      return true;
    }
    noteVisit(v);
    const mem = run.dread;
    if (!mem.photos.includes(i)) {
      mem.photos.push(i);
      const c = document.createElement("canvas");
      c.width = 160;
      c.height = 104;
      const src = renderer.domElement,
        ctx = c.getContext("2d");
      const scale = Math.max(c.width / src.width, c.height / src.height);
      renderVisit(clock);
      const actor = cache[i],
        visible = actor.body.visible;
      actor.body.visible = true;
      drawWorld17();
      actor.body.visible = visible;
      // Crop around the subject's chest, including when the device is vertical.
      const center = new T.Vector3(
        v.x,
        v.puddle
          ? 0.06
          : ([1.24, 2.49, 1.08, 0.88, 7.3, 1.39][i] ?? director.height[i - 6]) +
              expansionY(v.x, v.z) +
              frontierY(v.x, v.z),
        v.z,
      ).project(cam);
      const w = src.width * scale,
        h = src.height * scale;
      const x = T.MathUtils.clamp(
        c.width * 0.5 - w * (1 + center.x) * 0.5,
        c.width - w,
        0,
      );
      const y = T.MathUtils.clamp(
        c.height * 0.5 - h * (1 - center.y) * 0.5,
        c.height - h,
        0,
      );
      ctx.drawImage(src, x, y, w, h);
      mem.album[i] = c.toDataURL("image/jpeg", 0.61);
    }

    if (i === 2 && run.bag) {
      if (mem.stolen || !mem.redeemed) {
        run.bag.bandages++;
        mem.redeemed = true;
        mem.stolen = false;
        say("You found a bandage in the Collector’s bag.");
      } else say("The bag is empty.");
      leave();
    } else if (i === 5) {
      say("The negative burns. You’re out of its sights.");
      leave();
    } else if (i === 6 || i === 10) {
      say(
        i === 6
          ? "The photo strips away its disguise."
          : "Its handprint remains in the photo.",
      );
      leave();
    } else say(fieldNotes[i][0] + " · Photo added to Notes.");
    return true;
  }
  function album() {
    if (!run?.dread?.album) return "";
    const prints = fieldNotes
      .map(([name], i) => {
        const url = run.dread.album[i];
        if (
          typeof url !== "string" ||
          !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(url)
        )
          return "";
        return (
          '<figure><img alt="' +
          name +
          '" src="' +
          url +
          '"><figcaption>' +
          name +
          "</figcaption></figure>"
        );
      })
      .join("");
    return prints
      ? '<p><b>Night negatives</b></p><div class="prints">' + prints + "</div>"
      : "";
  }

  // Physical tells for the player's repeated habits. All timers use play time.
  const grip = groupIn(cam),
    fingerHands = sides.map((s) => {
      const hand = groupIn(grip);
      bone(
        hand,
        hideMat,
        [
          [s * 0.32, -0.33, -0.05],
          [s * 0.16, -0.13, -0.21],
          [s * 0.119, -0.036, -0.28],
        ],
        [0.057, 0.04, 0.028],
      );
      ball(
        hand,
        pale,
        s * 0.104,
        -0.016,
        -0.283,
        0.047,
        0.056,
        0.019,
        -s * 0.29,
      );
      for (let j = 0; j < 5; j++) {
        let y = -0.026 + j * 0.014;
        bone(
          hand,
          pale,
          [
            [s * 0.108, y, -0.281],
            [s * 0.053, y + 0.029, -0.275],
            [s * 0.021, y + 0.046, -0.247],
            [s * 0.014, y + 0.038, -0.219],
          ],
          [0.012, 0.01, 0.007, 0.002],
        );
      }
      merge(hand);
      return hand;
    });
  grip.visible = false;
  function grab(seconds) {
    if (time < lastScare + 8) return;
    lastScare = time;
    lockdown = seconds;
    ambience.sound("bisik", 0.69, point(yaw + pi - 0.45, 0.6), 0.81);
  }
  const bearTrap = groupIn(idle);
  for (let j = 0; j < 12; j++) {
    let a = (j * pi) / 6,
      c = Math.cos(a),
      s = Math.sin(a);
    bone(
      bearTrap,
      j % 3 ? horn : luminous,
      [
        [c * 0.79, 0.041, s * 0.79],
        [c * 0.72, 0.18, s * 0.72],
        [c * 0.52, 0.34, s * 0.52],
      ],
      [0.073, 0.043, 0.003],
    );
  }
  merge(bearTrap);
  bearTrap.visible = false;
  const driftTexture = texture(128, 256, (c) => {
    c.fillStyle = "black";
    c.beginPath();
    c.ellipse(65, 40, 17, 26, 0.23, 0, pi * 2);
    c.fill();
    c.beginPath();
    c.moveTo(48, 57);
    c.lineTo(26, 71);
    c.lineTo(4, 162);
    c.lineTo(10, 168);
    c.lineTo(36, 114);
    c.lineTo(31, 250);
    c.lineTo(49, 250);
    c.lineTo(64, 162);
    c.lineTo(78, 250);
    c.lineTo(98, 250);
    c.lineTo(91, 112);
    c.lineTo(115, 176);
    c.lineTo(125, 161);
    c.lineTo(99, 72);
    c.lineTo(78, 59);
    c.fill();
  });
  const drift = new T.Mesh(
    new T.PlaneGeometry(1.34, 4),
    new T.MeshBasicMaterial({
      map: driftTexture,
      depthWrite: false,
      transparent: true,
      opacity: 0.59,
    }),
  );
  idle.add(drift);
  drift.rotation.order = "YXZ";
  drift.rotation.x = -pi / 2;
  const idol = groupIn(idle),
    owl = groupIn(idol, 0, 1.68, 0);
  cube(idol, barkSkin, 0, 0.41, 0, 0.59, 0.82, 0.51);
  cube(idol, horn, 0, 0.81, 0, 0.69, 0.13, 0.62);
  ball(idol, horn, 0, 1.16, 0, 0.31, 0.43, 0.24);
  ball(owl, barkSkin, 0, 0, 0, 0.34, 0.29, 0.25);
  for (let s of sides) {
    ball(idol, barkSkin, s * 0.27, 1.23, -0.05, 0.103, 0.38, 0.22, s * 0.23);
    ball(owl, horn, s * 0.128, 0.022, 0.204, 0.123, 0.151, 0.061, -s * 0.51);
    ball(owl, pitchMat, s * 0.118, 0.037, 0.243, 0.092, 0.087, 0.041);
    ball(owl, lampEye, s * 0.118, 0.038, 0.282, 0.033, 0.036, 0.018);
    bone(
      owl,
      barkSkin,
      [
        [s * 0.12, 0.11, 0.03],
        [s * 0.26, 0.25, 0],
        [s * 0.36, 0.46, -0.09],
      ],
      [0.093, 0.059, 0.001],
    );
  }
  bone(
    owl,
    ivory,
    [
      [0, -0.017, 0.243],
      [0, -0.09, 0.33],
      [0, -0.17, 0.27],
    ],
    [0.05, 0.047, 0.004],
  );
  merge(owl);
  merge(idol);
  idol.visible = false;
  const echoWalker = groupIn(idle),
    behindBars = groupIn(idle);
  function outline(g) {
    const mat = new T.MeshBasicMaterial({
      color: 0x75948c,
      transparent: true,
      opacity: 0.39,
      depthWrite: false,
    });
    ball(g, mat, 0, 1.69, 0, 0.144, 0.2, 0.149);
    profile(
      g,
      mat,
      [
        [0.72, 0.17, 0.127],
        [1.29, 0.178, 0.121],
        [1.43, 0.245, 0.157],
        [1.55, 0.121, 0.084],
      ],
      null,
      13,
    );
    for (let s of sides) {
      bone(
        g,
        mat,
        [
          [s * 0.19, 1.4, 0],
          [s * 0.298, 1.1, 0],
          [s * 0.26, 0.77, 0.104],
        ],
        [0.098, 0.07, 0.045],
      );
      bone(
        g,
        mat,
        [
          [s * 0.084, 0.756, 0],
          [s * 0.109, 0.402, 0.044],
          [s * 0.11, 0.02, 0],
        ],
        [0.106, 0.081, 0.051],
      );
      ball(g, cold, s * 0.06, 1.689, 0.137, 0.012, 0.012, 0.008);
    }
    merge(g);
    g.visible = false;
  }
  outline(echoWalker);
  outline(behindBars);
  const penSigns = [],
    identities = ["YANTO", "ASIH", "DARMA", "RAKA", "RATRI", "DEWI"];
  for (let b of pens.values()) {
    const material = signs.get(names[b.id] + "#163331" + "#e9d9ac");
    if (!material) continue;
    const boards = scene.children.filter((o) => o.material?.map === material);
    if (boards.length) penSigns.push({ b, boards, material });
  }
  const replacement = identities.map((label) =>
    texture(384, 72, (c) => {
      c.fillStyle = "#3b1d18";
      c.fillRect(0, 0, 384, 72);
      c.strokeStyle = "#eac29a";
      c.strokeRect(5, 5, 374, 62);
      c.fillStyle = "#efddc1";
      c.textAlign = "center";
      c.font = "bold 39px Georgia";
      c.fillText(label, 192, 52);
    }),
  );
  function revert() {
    if (mirage)
      for (let board of mirage.sign.boards)
        board.material.map = mirage.sign.material;
    mirage = null;
    behindBars.visible = false;
  }
  function distort() {
    if (mirage && (time > mirage.until || distance(p, mirage.sign.b) > 36))
      revert();
    if (mirage || count() < 1 || time < sceneTime) return;
    const sign = penSigns.find(
      (o) => o.b.done && close(o.b, 31) && !close(o.b, 14),
    );
    if (!sign) return;
    mirage = { sign, until: time + 8 };
    for (let board of sign.boards)
      board.material.map = replacement[sign.b.id % replacement.length];
    behindBars.position.set(
      sign.b.x - 1.7,
      0.18,
      sign.b.z + (p.z > sign.b.z ? 11 : -11),
    );
    behindBars.visible = true;
    sceneTime = time + 32;
  }
  function rememberRoute() {
    const me = run.dread;
    prior.push({ x: p.x, z: p.z, yaw });
    if (prior.length > 31) prior.shift();
    if (enclosure || p.z < -165 || hidden) return;
    const id = Math.round(p.x / 10) + "/" + Math.round(p.z / 10);
    if (id === previousCell) return;
    previousCell = id;
    let old = me.routes[id] || 0;
    if (time - old < 9 && old) return;
    if (
      old &&
      time > me.trapAfter &&
      !trap &&
      !visit &&
      alarmFree() &&
      count() > 0
    ) {
      const pointAhead = point(yaw, 5.8);
      if (
        !blocked(pointAhead.x, pointAhead.z, 0.86) &&
        clear(p, pointAhead) &&
        !nearObstacle(pointAhead)
      ) {
        trap = { ...pointAhead, until: time + 11 };
        me.trapAfter = time + 48;
        bearTrap.position.set(trap.x, 0.061, trap.z);
        bearTrap.visible = true;
        cue(5, 0.76);
        say(
          "It knows your route. Avoid the ring of fangs or hit it with UV.",
          3.4,
        );
      }
    }
    me.routes[id] = time;
  }
  function updateOwl() {
    if (!idol.visible || distance(idol.position, p) > 37) {
      const lamp = lamps.find(
        (l) =>
          distance(l, p) > 8 &&
          distance(l, p) < 18 &&
          l.h < 6 &&
          !blocked(l.x + 0.79, l.z, 0.42),
      );
      if (!lamp) return;
      idol.position.set(lamp.x + 0.79, 0, lamp.z);
      idol.rotation.y = Math.atan2(
        p.x - idol.position.x,
        p.z - idol.position.z,
      );
      idol.visible = true;
      idolSeen = false;
    }
    if (watched(idol.position) && close(idol.position, 14)) idolSeen = true;
    else if (idolSeen && facing(idol.position) < -0.3) {
      const a = point(yaw + pi, 4.6);
      if (!blocked(a.x, a.z, 0.71) && clear(p, a)) {
        idol.position.set(a.x, 0, a.z);
        idol.rotation.y = yaw + pi;
        owl.rotation.z = 0.46;
        ambience.sound("jejak", 0.4, a, 0.71);
      }
      idolSeen = false;
    }
  }
  function hide() {
    const m = run.dread;
    m.hides++;
    if (m.hides % 3 === 0 && active) {
      investigating = true;
      ambience.sound("bisik", 0.53, hunter, 0.74);
      say("It knows the sound of the door. Hold your breath until the second knock.", 3.1);
    }
  }
  function aim(){
    if(disabled() || hidden || enclosure) return null;
    const jaws=trap && close(trap,11) && facing(trap)>.72 && clear(p,trap);
    if (visit && visit.type!==4 && visit.type!==8 && visit.type!==10 && visit.type!==12 &&
        close(visit,15) && facing(visit)>.68 && (visit.fence || clear(visit,p)) &&
        (!jaws || distance(p,visit)<distance(p,trap))) return visit;
    return jaws ? trap : null;
  }
  function uv(hit=aim()) {
    const mem = run.dread;
    mem.shots++;
    if (visit && hit===visit) {
      if (visit.type === 5 && !nightVision() && !visit.marked) {
        say("The lens absorbs UV. Use the camera.");
        cool = 2;
        return true;
      }
      noteVisit(visit);
      leave();
      cool = 5;
      say("It recoils from the beam.");
      cue(5, 1.23);
      return true;
    }
    if (trap && hit===trap) {
      trap = null;
      bearTrap.visible = false;
      cool = 3;
      cue(5, 1.3);
      say("Its fangs snap.");
      return true;
    }
    if (
      hit===hunter &&
      !enclosure &&
      blink > 0 &&
      active &&
      close(hunter, 15) &&
      facing(hunter) > 0.68 &&
      clear(p, hunter)
    ) {
      cool = 1.55;
      stun = Math.max(stun, 2.53);
      blink = 0;
      say("It shut its eyes! Fire again when they open.", 2);
      return true;
    }
    return false;
  }
  function deathTrace() {
    const mem = run.dread;
    director.deathTrace();
    mem.ghost = prior.slice(-29);
    if (run.bag?.bandages > 0 && !mem.stolen) {
      mem.stolen = true;
      mem.offer = true;
      run.bag.bandages--;
    }
    deathAt = time;
  }
  function target() {
    if (disabled() || hidden || enclosure) return null;
    return visit && visit.type !== 4 ? visit : trap;
  }
  function map(c) {
    const me = run.dread;
    c.save();
    director.map(c);
    if (me.ghost?.length) {
      c.strokeStyle = "#e395755c";
      c.lineWidth = 0.8;
      c.beginPath();
      for (let pt of me.ghost) c.lineTo(pt.x, pt.z);
      c.stroke();
    }
    if (count() >= 2 && Math.floor(time / 28) % 2) {
      const x = Math.sin(me.seed) * 35;
      c.fillStyle = "#432a29";
      c.fillRect(x - 16, -128, 32, 9);
      c.font = "bold 4px monospace";
      c.fillStyle = "#f7b498";
      c.fillText("ROOM 17 ?", x, -122);
    }
    c.restore();
  }

  // A previous route only loops once, through a gate that is already safe.
  let loopAt, dangerWas, lastAction, lastHunt;
  function locomotion() {
    if (
      enclosure &&
      enclosure.done &&
      !run.dread.looped &&
      count() >= 2 &&
      Math.abs(p.z - enclosure.z) > 13 &&
      Math.abs(p.x - enclosure.x + 5) < 1.53
    ) {
      const b = enclosure;
      if (!loopAt || loopAt.id !== b.id) {
        loopAt = { id: b.id, side: Math.sign(p.z - b.z) };
        return;
      }
      if (
        (p.z - b.z) * loopAt.side < 0 &&
        Math.abs(p.z - b.z) > 14.7 &&
        Math.abs(p.x - b.x + 5) < 1.11 &&
        !doorway
      ) {
        const z = b.z + loopAt.side * 14.3;
        if (!blocked(p.x, z, 0.37, true)) {
          run.dread.looped = true;
          p.z = z;
          grace = Math.max(grace, 5);
          sfx("glass", 0.34, 0.79);
          say("The same door. Your footprints are already up ahead.", 4);
        }
      }
    } else if (!enclosure) loopAt = null;
    if (time >= lastSample + 0.19) {
      lastSample = time;
      rememberRoute();
      if (!enclosure && !hidden && p.z > -163) updateOwl();
    }
    if (trap && (time > trap.until || close(trap, 0.87))) {
      if (time < trap.until && !enclosure && !hidden) {
        stamina = Math.max(0, stamina - 26);
        cue(5, 1.33);
        say("A fang catches your foot. Breath −26.");
      }
      bearTrap.visible = false;
      trap = null;
    }
  }
  function tick(dt) {
    if (mode !== "play" || disabled()) {
      if (visit) leave(12);
      if (mirage) revert();
      grip.visible = false;
      idle.visible = false;
      return;
    }
    const m = run.dread;
    const moving = lastAction && distance(lastAction, p) > dt * 0.72;
    lastAction = { x: p.x, z: p.z };
    if (lockdown > 0) lockdown -= dt;
    if (hidden && investigating) {
      if (investigating === true && hideTime > 0.18) {
        investigating = 1;
        cue(5, 0.72);
        say("It’s checking the locker. Hold your breath until the second knock.", 2.2);
      }
      if (investigating === 1 && hideTime > 2.12) {
        cue(5, 1.07);
        if (!holdingBreath() && active) {
          grab(0.68);
          stamina = Math.max(0, stamina - 15);
          say("The door rattles. Don’t move.", 1.25);
        }
        investigating = false;
      }
    } else if (!hidden) investigating = false;
    locomotion();
    if (!elevated()) distort();
    director.tick(dt, moving, !visit && !memory17.quiet && grace <= 0 && alarmFree(), prior);
    const forced = director.encounter();
    if (elevated() && visit && !director.underground(visit.type)) leave();
    // Frequent UV use teaches the roaming hunter to shield its eyes once per three shots.
    if (blink > 0) blink -= dt;
    if (
      active &&
      m.shots >= m.nextBlink &&
      cool < 0.3 &&
      blink <= 0 &&
      !enclosure &&
      !hidden &&
      grace <= 0 &&
      stun <= 0 &&
      close(hunter, 14) &&
      !close(hunter, 5.5) &&
      clear(hunter, p)
    ) {
      blink = 1.6;
      m.nextBlink = m.shots + 3;
      say("Its eyes are closed. Wait before firing UV.", 1.66);
    }
    if (forced === 10 && visit && visit.type !== 10) leave();
    if (visit) updateVisit(dt, moving);
    else if (forced !== undefined && alarmFree() && director.night() !== -2)
      startVisit(forced);
    else if (
      time >= next &&
      !memory17.quiet &&
      !director.echo &&
      !elevated() &&
      director.night() !== -2 &&
      grace <= 0 &&
      alarmFree() &&
      !flareActive() &&
      !trap &&
      time > messageUntil - 0.1 &&
      !(Math.abs(p.x) < 4 && Math.abs(p.z) < 17) &&
      !expansionInside(p.x, p.z) &&
      !frontierInside(p.x, p.z) &&
      !frontierState.scope
    ) {
      startVisit();
    }
    if (
      m.ghost?.length > 1 &&
      echoStart === null &&
      close(m.ghost[0], 15) &&
      time > deathAt + 3
    ) {
      echoStart = time;
      ambience.sound("jejak", 0.56, m.ghost[0], 0.74);
    }
    if (
      !elevated() &&
      !director.echo &&
      !hidden &&
      !enclosure &&
      time >= lastHunt &&
      alarmFree() &&
      !visit
    ) {
      lastHunt = time + 34 + Math.random() * 11;
      if (count() && Math.random() < 0.36) {
        grab(0.82);
        say("Someone wraps their arms around you from behind.", 1.6);
      } else ambience.sound("bisik", 0.47, point(yaw + pi - 0.82, 0.74), 0.67);
    }
  }
  function render(t, menu) {
    grip.visible = false;
    idle.visible = false;
    if (menu) {
      if (saved.has("relay")) {
        beast.head.rotation.z = 0.53 + Math.sin(t * 0.5) * 0.054;
        torch.color.setHex(0x81cfca);
      }
      return;
    }
    if (mode !== "play" || disabled()) return;
    idle.visible = true;
    director.display(t);
    if (blink > 0 && active && !hidden && !enclosure) {
      const h = hunters[species];
      h.head.rotation.x = 0.98;
      h.head.rotation.z = 0.32;
      if (h.arms)
        for (let j = 0; j < h.arms.length; j++) h.arms[j].rotation.x = -2.4;
    } else if (dangerWas !== undefined) {
      const old = hunters[dangerWas];
      if (old.type !== 1) old.head.rotation.x = 0;
    }
    dangerWas = blink > 0 ? species : undefined;
    renderVisit(t);
    drift.visible =
      !enclosure && !hidden && p.z > -167 && prior.length > 3 && !!count();
    if (drift.visible) {
      const prev = prior[prior.length - 3];
      drift.rotation.y = prev.yaw;
      drift.position.set(
        prev.x - 2 * Math.sin(prev.yaw),
        0.035,
        prev.z - 2 * Math.cos(prev.yaw),
      );
    }
    if (mirage)
      behindBars.rotation.y = Math.atan2(
        p.x - behindBars.position.x,
        p.z - behindBars.position.z,
      );
    echoWalker.visible = false;
    if (echoStart !== null) {
      const q = (time - echoStart) / 0.19,
        i = Math.floor(q),
        path = run.dread.ghost;
      if (i >= 0 && i + 1 < path.length) {
        const a = path[i],
          b = path[i + 1],
          u = q - i;
        echoWalker.position.set(
          a.x + (b.x - a.x) * u,
          0.08 + 0.043 * Math.sin(q * 2),
          a.z + (b.z - a.z) * u,
        );
        echoWalker.rotation.y = a.yaw + pi;
        echoWalker.visible = distance(echoWalker.position, p) > 1.5;
      }
    }
    if (lockdown > 0 && !death) {
      grip.visible = true;
      const k = reduce
        ? 0.6
        : Math.max(0, Math.sin(Math.min(1, lockdown) * pi));
      fingerHands.forEach((hand, i) => {
        hand.position.x =
          (i ? 1 : -1) *
          (0.12 * (1 - k) + Math.max(0, cam.aspect - 0.8) * 0.06);
        hand.position.y = -0.155 + 0.058 * k;
        hand.rotation.z = (i ? 1 : -1) * 0.12 * k;
      });
    }
  }
  function clearScene() {
    if (visit) leave(9);
    if (dangerWas !== undefined) {
      hunters[dangerWas].head.rotation.x = 0;
      dangerWas = undefined;
    }
    idle.visible = false;
    grip.visible = false;
    revert();
    lockdown = 0;
    blink = 0;
  }
  function reset() {
    clearScene();
    run.dread ??= {
      shots: 0,
      nextBlink: 3,
      hides: 0,
      seed: Math.random() * 7,
      deck: [],
      routes: {},
      trapAfter: 0,
      sightings: [],
      photos: [],
      album: {},
    };
    director.reset();
    lastSample = time - 1;
    lastScare = -99;
    lastHunt = time + 25;
    prior = [];
    lastAction = null;
    sceneTime = time + 12;
    next = time + (run.dread.stolen ? 9 : run.nightmare ? 8 : 12);
    deathAt = time;
    trap = null;
    bearTrap.visible = false;
    idol.visible = false;
    echoWalker.visible = false;
    loopAt = null;
    investigating = false;
    previousCell = null;
    echoStart = null;
  }
  return {
    models,
    pause: director.pause,
    escape: director.escape,
    reset,
    tick,
    render,
    clearScene,
    target,
    aim,
    uv,
    camera,
    album,
    hide,
    deathTrace,
    map,
  };
})();
const dreadReset = dread.reset,
  dreadTick = dread.tick,
  dreadRender = dread.render,
  dreadClear = dread.clearScene,
  dreadTarget = dread.target,
  dreadUV = dread.uv,
  dreadPhoto = dread.camera,
  dreadAlbum = dread.album,
  dreadHide = dread.hide,
  dreadDeath = dread.deathTrace,
  dreadMap = dread.map;

function dreadModels() {
  return dread.models();
}
function terrorPause() {
  return dread.pause();
}
function terrorEscape() {
  return dread.escape();
}
