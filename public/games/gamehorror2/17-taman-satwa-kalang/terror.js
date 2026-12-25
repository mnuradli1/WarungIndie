"use strict";
// These species reuse the zoo's materials and one pooled skeleton per species.
// The director owns their clocks so neither opening a book nor pausing advances them.
function makeTerrorDirector(api) {
  const {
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
  } = api;
  const speciesData = [
    [
      "The Skinwalker",
      "Watch its tail. When its head swivels, photograph its disguise or back away.",
    ],
    [
      "The Crawling Giraffe",
      "Its neck reaches over the fence. Dodge sideways when its chin rises.",
    ],
    [
      "The Blind Elephant",
      "Charges toward the last sound it heard. Stand still or throw a flare to draw it away.",
    ],
    [
      "The Hanging Keeper",
      "Look up when you hear chains. Stay out from under its hands.",
    ],
    [
      "The Aquarium Child",
      "Appears behind the aquarium glass. Photograph the handprint before the child switches sides.",
    ],
    [
      "The Colony",
      "The swarm forms a face. Stay out of its path, throw a flare or scatter it with UV.",
    ],
    [
      "The First Animal",
      "A living fossil in the underground drains. Light wakes it. Switch off your flashlight and night vision.",
    ],
  ];
  const tips = [
    "A tame deer. Why doesn’t it blink?",
    "A neck behind the fence. Dodge sideways to avoid its strike.",
    "It’s blind. Stop moving or distract it with noise.",
    "Chains overhead. Dodge the dangling hands.",
    "Handprint on the glass. Aim the camera through the window.",
    "Thousands of feet. Avoid the swarm or use UV.",
    "It’s awake. Switch off your flashlight and night vision.",
  ];
  const gloom = surface(0x3d5d61),
    tawny = surface(0xab7641),
    milk = surface(0xb4c9a6);
  const night = () =>
    typeof campaignNight === "function" ? campaignNight() : -1;
  const noise = () => survivalNoise();
  const lure = () => survivalLure() || (flareActive() ? flare : null);
  const insideTunnel = () =>
    Math.abs(p.x + 80) < 3.45 && p.z < -198 && p.z > -255;
  const drowned = () => p.z > -222 && insideTunnel();
  const ground = (v) => expansionY(v.x, v.z) + frontierY(v.x, v.z);
  const height = [1.05, 1.5, 1.71, 2.3, 1.56, 1.2, 1.51];

  function make(type) {
    const root = groupIn(idle),
      body = groupIn(root),
      head = groupIn(body),
      feet = [],
      limbs = [],
      model = { type, root, body, head, feet, limbs };
    const isStag = type === 6,
      long = type === 7,
      blind = type === 8,
      ancient = type === 12;
    if (isStag || long || blind || ancient) {
      const skin = blind ? gloom : ancient ? barkSkin : tawny;
      const w = blind ? 0.93 : ancient ? 0.84 : 0.45,
        h = blind ? 1.54 : long ? 0.66 : ancient ? 0.79 : 1.08,
        L = blind ? 1.5 : ancient ? 1.64 : 1;
      ball(body, skin, 0, h, 0, w, w * 0.93, L);
      ball(body, skin, 0, h + 0.08, L * 0.49, w * 0.97, w * 1.02, L * 0.63);
      head.position.set(
        0,
        h + (long ? 0.64 : blind ? 0.09 : ancient ? 0.23 : 0.78),
        L * 1.04,
      );
      if (!long)
        bone(
          body,
          skin,
          [
            [0, h, 0.46 * L],
            [0, h + 0.18, 0.86 * L],
            [0, head.position.y, L * 1.02],
          ],
          [w * 0.8, w * 0.67, w * 0.43],
        );
      for (let s of sides) {
        for (let k = 0; k < (ancient ? 4 : 2); k++) {
          const z = ancient ? 0.94 - 0.59 * k : (0.57 - 1.13 * k) * L;
          const g = groupIn(body, w * 0.59 * s, h, z),
            bend = k === 0 ? 0.19 : -0.21;
          const r = blind ? 0.279 : ancient ? 0.142 : 0.11;
          feet.push(g);
          bone(
            g,
            skin,
            [
              [0, 0, 0],
              [s * 0.115, -h * 0.38, bend],
              [s * 0.153, -h * 0.69, -bend * 0.41],
              [s * 0.13, -h + 0.08, 0.016],
            ],
            [r * 1.49, r, r * 0.58, r * 0.63],
          );
          ball(g, horn, s * 0.13, -h + 0.087, 0.057, r * 1.09, 0.115, r * 1.29);
          if (ancient)
            for (let j = -1; j <= 1; j++)
              bone(
                g,
                ivory,
                [
                  [s * 0.13 + j * 0.07, -h + 0.14, 0.09],
                  [s * 0.13 + j * 0.094, -h + 0.094, 0.21],
                  [s * 0.13 + j * 0.11, -h + 0.052, 0.318],
                ],
                [0.053, 0.036, 0.001],
              );
          merge(g);
        }
      }
      if (isStag || long) {
        ball(head, tawny, 0, 0, 0, 0.234, 0.29, 0.276);
        ball(head, long ? chalk : tawny, 0, -0.12, 0.258, 0.132, 0.161, 0.206);
        ball(head, vitreous, 0, -0.132, 0.446, 0.107, 0.084, 0.059);
        for (let s of sides) {
          ball(head, vitreous, s * 0.147, 0.043, 0.186, 0.062, 0.071, 0.044);
          ball(head, pin, s * 0.157, 0.048, 0.227, 0.011, 0.017, 0.01);
          ball(
            head,
            tawny,
            s * 0.255,
            0.165,
            -0.055,
            0.167,
            0.074,
            0.064,
            s * 0.5,
          );
          bone(
            head,
            horn,
            [
              [s * 0.105, 0.18, 0],
              [s * 0.171, 0.389, -0.073],
              [s * (long ? 0.165 : 0.47), long ? 0.502 : 0.73, -0.168],
            ],
            [0.061, 0.045, long ? 0.029 : 0.002],
          );
          if (isStag) {
            for (let j = 0; j < 3; j++)
              bone(
                head,
                chalk,
                [
                  [s * (0.172 + j * 0.065), 0.39 + j * 0.076, -0.07],
                  [s * (0.15 + j * 0.089), 0.485 + j * 0.093, -0.065],
                  [s * (0.174 + j * 0.124), 0.586 + j * 0.115, -0.021],
                ],
                [0.034, 0.019, 0.002],
              );
            for (let j = 0; j < 11; j++)
              ball(
                body,
                silk,
                s * (0.43 - 0.054 * Math.abs(Math.sin(j * 2.62))),
                1.15 + 0.096 * Math.sin(j * 3.25),
                0.5 - 0.09 * j,
                0.022,
                0.035,
                0.064,
              );
          }
        }
        model.maw = groupIn(head, 0, -0.18, 0.11);
        ball(model.maw, hideMat, 0, -0.072, 0.096, 0.162, 0.105, 0.197);
        for (let j = -4; j <= 4; j++)
          bone(
            model.maw,
            ivory,
            [
              [j * 0.032, -0.042, 0.206],
              [j * 0.031, 0.044, 0.201],
              [j * 0.027, 0.117 - 0.027 * (j % 2), 0.221],
            ],
            [0.022, 0.014, 0.001],
          );
        merge(model.maw);
        if (isStag) {
          model.second = groupIn(head, 0, 0.03, -0.16);
          model.second.rotation.y = pi;
          mask(model.second, chalk, luminous);
          merge(model.second);
          model.tail = groupIn(body, 0, h + 0.16, -0.9);
          bone(
            model.tail,
            tawny,
            [
              [0, 0, 0],
              [0, -0.152, -0.16],
              [0, -0.28, -0.18],
            ],
            [0.083, 0.102, 0.009],
          );
          merge(model.tail);
        } else {
          // A jointed neck follows the committed strike, independently of head rotation.
          for (let j = 0; j < 10; j++) {
            const g = groupIn(body);
            ball(g, tawny, 0, 0, 0, 0.216, 0.196, 0.42);
            for (let s of sides)
              ball(
                g,
                j % 2 ? horn : hideMat,
                s * 0.16,
                0.06,
                0,
                0.056,
                0.12,
                0.168,
                s * 0.397,
              );
            bone(
              g,
              mane,
              [
                [0, 0.12, 0],
                [0, 0.248, -0.043],
                [0, 0.335, -0.143],
              ],
              [0.077, 0.043, 0.003],
            );
            merge(g);
            limbs.push(g);
          }
        }
      } else if (blind) {
        ball(head, gloom, 0, 0, 0, 0.72, 0.763, 0.564);
        for (let s of sides) {
          const ear = groupIn(head, s * 0.51, 0.164, -0.08);
          limbs.push(ear);
          ball(ear, gloom, s * 0.39, 0, -0.13, 0.568, 0.83, 0.125, s * 0.292);
          ball(ear, hideMat, s * 0.4, 0, -0.074, 0.401, 0.62, 0.092, s * 0.292);
          for (let j = 0; j < 5; j++)
            bone(
              ear,
              horn,
              [
                [0, 0.11, 0.043],
                [s * 0.32, 0.079 * j - 0.2, 0.088],
                [s * 0.6, 0.17 * j - 0.37, 0],
              ],
              [0.025, 0.016, 0.001],
            );
          merge(ear);
          bone(
            head,
            ivory,
            [
              [s * 0.277, -0.16, 0.354],
              [s * 0.451, -0.71, 0.642],
              [s * 0.66, -0.84, 1.186],
              [s * 0.711, -0.49, 1.52],
            ],
            [0.117, 0.091, 0.044, 0.001],
          );
          for (let j = 0; j < 5; j++)
            bone(
              head,
              hideMat,
              [
                [s * 0.254, 0.15 - 0.031 * j, 0.511],
                [s * 0.364, 0.17 - 0.029 * j, 0.49],
                [s * 0.505, 0.1 - 0.024 * j, 0.41],
              ],
              [0.029, 0.026, 0.01],
            );
        }
        for (let j = 0; j < 7; j++)
          bone(
            head,
            silk,
            [
              [-0.69, 0.19 - j * 0.042, 0.36],
              [0, 0.13 - j * 0.041, 0.57],
              [0.69, 0.025 - j * 0.042, 0.36],
            ],
            [0.051, 0.056, 0.052],
          );
        model.trunk = groupIn(head, 0, -0.215, 0.434);
        bone(
          model.trunk,
          gloom,
          [
            [0, 0, 0],
            [0.023, -0.473, 0.334],
            [0.11, -1.05, 0.48],
            [-0.14, -1.065, 0.91],
            [-0.117, -0.826, 1.01],
          ],
          [0.231, 0.19, 0.13, 0.104, 0.084],
        );
        for (let j = 0; j < 8; j++)
          ball(
            model.trunk,
            horn,
            (0.07 * j) / 8,
            -j * 0.117,
            0.083 + j * 0.055,
            0.226 - j * 0.011,
            0.039,
            0.193 - j * 0.011,
          );
        merge(model.trunk);
      } else {
        // A fossil jaw with a radial crown and a second, independently breathing throat.
        ball(head, hideMat, 0, 0, 0, 0.64, 0.683, 0.43);
        model.maw = groupIn(head, 0, 0, 0.338);
        ball(model.maw, pitchMat, 0, 0, 0, 0.453, 0.462, 0.156);
        for (let j = 0; j < 24; j++) {
          const a = (j * pi) / 12,
            u = Math.cos(a),
            v = Math.sin(a);
          bone(
            head,
            j % 2 ? ivory : horn,
            [
              [u * 0.452, v * 0.52, 0.04],
              [u * 0.754, v * 0.768, 0.11],
              [u * (0.91 + 0.19 * (j % 2)), v * (0.92 + 0.23 * (j % 3)), 0.392],
            ],
            [0.105, 0.068, 0.001],
          );
          bone(
            model.maw,
            ivory,
            [
              [u * 0.459, v * 0.459, 0.035],
              [u * 0.38, v * 0.38, 0.186],
              [u * 0.252, v * 0.252, 0.158],
            ],
            [0.05, 0.033, 0.001],
          );
          if (!(j % 3))
            ball(
              head,
              luminous,
              u * 0.51,
              v * 0.539,
              0.31,
              0.043,
              0.043,
              0.043,
            );
        }
        ball(model.maw, lampEye, 0, 0, 0.17, 0.16, 0.16, 0.034);
        ball(model.maw, pitchMat, 0, 0, 0.199, 0.045, 0.139, 0.016);
        for (let s of sides)
          for (let j = 0; j < 11; j++)
            bone(
              body,
              horn,
              [
                [s * 0.09, 1.28, 0.82 - j * 0.18],
                [s * 0.291, 1.711, 0.69 - j * 0.198],
                [s * 0.43, 1.98 - j * 0.032, 0.33 - j * 0.197],
              ],
              [0.102, 0.072, 0.001],
            );
        merge(model.maw);
      }
    } else if (type === 9 || type === 10) {
      const child = type === 10,
        skin = child ? milk : chalk;
      profile(
        body,
        child ? gloom : uniform,
        [
          [0.42, 0.29, 0.24],
          [0.82, 0.19, 0.146],
          [1.23, 0.261, 0.168],
          [1.378, 0.143, 0.14],
        ],
        (q, a) => (q[2] += 0.029 * Math.sin(a * 12)),
        20,
      );
      head.position.y = 1.54;
      mask(head, skin, child ? cold : lampEye, !child);
      if (child) {
        ball(head, mane, 0, 0.121, -0.054, 0.222, 0.166, 0.202);
        for (let j = 0; j < 9; j++)
          bone(
            head,
            mane,
            [
              [(j - 4) * 0.043, 0.217, 0.024],
              [(j - 4) * 0.047, 0.183, 0.108],
              [(j - 4) * 0.045, 0.086 - 0.026 * Math.sin(j * 2), 0.184],
            ],
            [0.042, 0.033, 0.003],
          );
        model.film = new T.Mesh(plane, waterFilm);
        model.film.rotation.x = -pi / 2;
        model.film.position.set(0, 0.029, -0.74);
        model.film.scale.set(4.1, 3.42, 1);
        root.add(model.film);
        root.scale.setScalar(0.79);
        glow(0, 1.1, -0.247, 0x51ffef, 2, 0.32, body);
      } else {
        body.rotation.z = pi;
        body.position.y = 3.62;
        ball(head, uniform, 0, 0.177, 0.034, 0.214, 0.11, 0.217);
        ball(head, ink, 0, 0.113, 0.187, 0.217, 0.022, 0.17);
        cube(body, yellow, 0.11, 1.187, 0.178, 0.124, 0.075, 0.022);
        for (let j = 0; j < 8; j++)
          bone(
            body,
            hideMat,
            [
              [0, 1.28, 0.171],
              [(j - 4) * 0.036, 1.021, 0.24],
              [(j - 4) * 0.052, 0.76, 0.148],
            ],
            [0.031, 0.021, 0.001],
          );
      }
      for (let s of sides) {
        let arm = groupIn(body, s * 0.239, 1.265, 0);
        limbs.push(arm);
        bone(
          arm,
          child ? milk : uniform,
          [
            [0, 0, 0],
            [s * 0.139, -0.336, 0.04],
            [s * 0.12, -0.62, 0.111],
          ],
          [0.101, 0.076, 0.046],
        );
        fingers(arm, skin, s * 0.12, -0.658, 0.117, s);
        merge(arm);
        bone(
          body,
          ink,
          [
            [s * 0.105, 0.751, 0],
            [s * 0.144, 0.422, 0.056],
            [s * 0.102, 0.084, 0],
          ],
          [0.102, 0.081, 0.057],
        );
        if (!child)
          bone(
            root,
            horn,
            [
              [0, 6, 0],
              [s * 0.09, 4.37, 0],
              [s * 0.104, 3.462, 0],
            ],
            [0.025, 0.019, 0.021],
          );
      }
    } else if (type === 11) {
      const qty = compactGPU ? 1120 : 2304,
        pos = [],
        tint = [];
      for (let j = 0; j < qty; j++) {
        let a = j * 2.399963,
          r = Math.sqrt((j + 0.5) / qty),
          h = Math.sin(j * 3.04);
        pos.push(Math.cos(a) * r, h, Math.sin(a) * r);
        tint.push(j % 6 === 0 ? 1 : 0.056, j % 6 === 0 ? 0.65 : 0.02, 0.019);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute("color", new T.Float32BufferAttribute(tint, 3));
      const unit = new T.PointsMaterial({
        size: 0.091,
        vertexColors: true,
        transparent: true,
        opacity: 0.89,
        depthWrite: false,
      });
      const clock = { value: 0 };
      model.swarm = clock;
      unit.onBeforeCompile = (shader) => {
        shader.uniforms.buzz = clock;
        shader.vertexShader =
          "uniform float buzz;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            `vec3 transformed=position;
      float drift=position.y*5.0+buzz+position.z*3.0;
      float f=sin(buzz*.52)*.5+.5;
      transformed.y=.2+(position.y+1.0)*(.15+f*.93)+sin(drift*4.0)*.063;
      transformed.xz*=2.08-f*1.31;
      transformed.xz+=vec2(cos(drift),sin(drift))*.19;
      transformed.x+=f*.54*sin(drift*.7);`,
          );
      };
      const swarm = new T.Points(geo, unit);
      swarm.frustumCulled = false;
      body.add(swarm);
      head.position.y = 1.48;
      mask(head, ink, lampEye);
      head.scale.setScalar(1.83);
    }
    merge(body);
    merge(head);
    shadow(0, 0, 2.33, 3.67, root);
    root.visible = false;
    return model;
  }

  // Hunting is local. The last sound and the point of a strike are copied,
  // never references to the player's live transform.
  const pos = (q) => ({ x: q.x, z: q.z });
  let memory,
    childSeen,
    caveSeen,
    pressure,
    noTurn,
    still,
    lit,
    angle,
    haunting,
    nextBeat,
    chasing,
    shadowStart;
  const underground = (i) => i === 10 || i === 12;
  function reset() {
    memory = run.dread;
    memory.haunts ??= [];
    memory.deathCount ??= 0;
    childSeen = caveSeen = false;
    pressure = noTurn = still = lit = 0;
    angle = yaw;
    haunting = chasing = null;
    nextBeat = time + 18;
    shadowStart = time;
  }
  function spot(i) {
    if (i === 10 && night() === 3 && p.x > 116) {
      const q =
        Math.abs(p.x - 169) < 25
          ? { x: 169, z: -120.6 }
          : { x: 231, z: -118.6 };
      return { ...q, puddle: true, turn: Math.atan2(p.x - q.x, p.z - q.z) };
    }
    return i === 10
      ? { x: -83.56, z: Math.max(-219, p.z - 2.7) }
      : { x: -80, z: Math.max(-248, p.z - 8) };
  }
  function encounter() {
    if (
      night() === 3 &&
      !childSeen &&
      [169, 231].some((x, i) => Math.hypot(p.x - x, p.z + 122 - 2 * i) < 14)
    )
      return 10;
    if (!insideTunnel()) return;
    if (drowned() && p.z < -210.1 && !childSeen) return 10;
    if (!drowned() && p.z < -226 && p.z > -245 && !caveSeen) return 12;
  }
  function begin(v) {
    if (v.type === 10) {
      childSeen = true;
      sfx("glass", 0.34, 0.73);
    }
    if (v.type === 12) {
      caveSeen = true;
      sfx("giant", 0.37, 0.72);
    }
    if (v.type === 5) pressure = 0;
  }
  function duel(v, dt) {
    if (
      !active ||
      hidden ||
      enclosure ||
      grace > 0 ||
      v.type === 10 ||
      v.type === 12 ||
      distance(v, hunter) > 6.8 ||
      !clear(v, hunter)
    )
      return false;
    if (!v.fighting) {
      v.fighting = 0.95;
      if ([3, 4, 7, 8, 11].includes(v.type)) {
        v.wins = true;
        stun = Math.max(stun, 3.7);
        sfx("giant", 0.41, 0.88);
        say("Two predators are fighting over territory. Run now!", 2.4);
      } else {
        say("It’s afraid of the hunter.", 1.5);
        ambience.sound("jejak", 0.47, v, 0.84);
      }
    }
    v.fighting -= dt;
    v.age += dt;
    if (v.fighting <= 0) return (leave(14), true);
    const q = v.wins
      ? hunter
      : { x: v.x * 2 - hunter.x, z: v.z * 2 - hunter.z };
    v.turn = Math.atan2(q.x - v.x, q.z - v.z);
    if (!v.wins || distance(v, hunter) > 2.2) stepTo(v, q, dt * 5);
    return true;
  }
  function update(v, dt) {
    const i = v.type,
      d = distance(v, p),
      seen = watched(v);
    v.age += dt;
    if (
      d > 29 ||
      v.age > 16 ||
      (!v.puddle && underground(i) !== insideTunnel())
    )
      return leave();
    if (seen && (i === 10 || v.fence || clear(p, v))) noteVisit(v);
    if (i === 10) {
      if (v.puddle) {
        if (v.age > 12) leave();
        return;
      }
      if (!drowned()) return leave();
      v.z = Math.min(
        -211.75,
        Math.max(-219.7, v.z + dt * 0.5 * Math.sign(p.z - v.z)),
      );
      if (v.age > 4.3 && !v.marked) {
        v.marked = true;
        v.x = -76.44;
        sfx("glass", 0.28, 1.35);
      }
      if (v.age > 9.4) leave();
      return;
    }
    if (i !== 7 && i !== 9 && i !== 8 && !clear(p, v)) {
      v.lost = (v.lost || 0) + dt;
      if (v.lost > 1.35) leave();
      return;
    }
    v.lost = 0;
    if (i === 6) {
      if (!v.marked && (d < 5.7 || v.age > 4.7)) {
        v.marked = true;
        v.reveal = v.age;
        sfx("glass", 0.37, 0.67);
        say("A face on the back of its head! Take a photo or use UV.", 3);
      }
      if (v.marked && v.age - v.reveal < 1.39) return;
      if (d < 1.96 && v.marked)
        return impact(v, 14, "The deer is wearing its keeper’s face.");
      stepTo(v, p, dt * (v.marked ? 4.08 : 1.46));
    } else if (i === 7) {
      if (!v.target) {
        if (d > 7.3) {
          if (v.fence) return leave();
          stepTo(v, p, dt * 2.73);
          return;
        }
        v.target = pos(p);
        v.reveal = v.age;
        v.turn = Math.atan2(p.x - v.x, p.z - v.z);
        v.reach = Math.max(2, d);
        sfx("lock", 0.4, 0.61);
        say("Dodge sideways!", 1.2);
      }
      const f = v.age - v.reveal;
      if (f > 1.38 && !v.struck) {
        v.struck = true;
        sfx("giant", 0.38, 1.27);
        if (distance(v.target, p) < 1.23)
          return impact(v, 15, "Its neck reaches over the fence.");
      }
      if (f > 2.45) {
        if (++v.turns >= 2) return leave();
        v.target = null;
        v.turn = null;
        v.struck = false;
      }
    } else if (i === 8) {
      const f = lure(),
        audible = noise() > 0.3;
      if (f || audible) {
        if (!v.target) {
          v.wind = v.age + 0.96;
          sfx("giant", 0.51, 0.72);
          say("It heard you. Stay still or change course.", 2);
        }
        v.target = pos(f || p);
        v.forgot = v.age + 2.15;
      }
      if (!v.target) return;
      v.turn = Math.atan2(v.target.x - v.x, v.target.z - v.z);
      if (v.age < v.wind) return;
      if (v.age > v.forgot || distance(v, v.target) < 0.63) {
        v.target = null;
        return;
      }
      if (d < 2.27 && v.age > 1.6 && clear(p, v) && !f)
        return impact(v, 19, "The tusks follow the vibrations of your steps.");
      stepTo(v, v.target, dt * 5.83);
      if (v.age > (v.beat || 0)) {
        v.beat = v.age + 0.53;
        sfx("giant", Math.min(0.56, 4 / d), 0.84);
      }
    } else if (i === 9) {
      if (!v.target) {
        if (d > 2.28) {
          stepTo(v, p, dt * (seen && pitch > 0.08 ? 0.46 : 3.32));
          return;
        }
        v.target = pos(p);
        v.reveal = v.age;
        sfx("lock", 0.48, 0.73);
        say("The chain snapped. Move!", 1);
      }
      if (v.age - v.reveal > 1.12) {
        if (d < 2.35 && clear(p, v))
          return impact(v, 12, "The Hanging Keeper grabs your hair.");
        if (v.age - v.reveal > 2) leave();
      }
    } else if (i === 11) {
      if (v.age < 1) return;
      const f = lure();
      if (!f && d < 1.78 && v.age > 2)
        return impact(v, 13, "The swarm crawls into your shoes.");
      stepTo(v, f || p, dt * (seen ? 1.75 : 3.9));
      if (v.age > (v.beat || 0)) {
        v.beat = v.age + 2.35;
        ambience.sound("jejak", 0.38, v, 1.67);
      }
    } else if (i === 12) {
      if (drowned()) return leave();
      const awake = nightVision() || run.bag.lit;
      v.dark = awake ? 0 : (v.dark || 0) + dt;
      if (v.dark > 2.6) {
        say("It falls asleep again.", 1.7);
        return leave();
      }
      if (!awake || v.age < 2.4) return;
      if (d < 2.25) return impact(v, 19, "The light draws the First Animal.");
      stepTo(v, p, dt * 2.88);
    }
  }
  function render(v, m, t) {
    const { root, head, body, feet, limbs } = m,
      i = v.type;
    root.position.set(v.x, ground(v), v.z);
    root.rotation.y = v.turn ?? Math.atan2(p.x - v.x, p.z - v.z);
    root.visible = i !== 10 || drowned() || !!v.puddle;
    if (i === 10) {
      m.film.visible = !!v.puddle;
      body.rotation.x = v.puddle ? -pi / 2 : 0;
      body.scale.z = v.puddle ? 0.06 : 1;
    }
    const b = Math.sin(t * 2.41),
      f = v.age - (v.reveal || 0),
      g = Math.sin(v.pace),
      clamp = (x) => Math.max(0, Math.min(1, x));
    body.position.y = 0.044 * b + 0.033 * Math.abs(g);
    head.rotation.z = b * 0.075;
    feet.forEach((o, j) => {
      o.rotation.x =
        0.38 *
        Math.sin(v.pace + pi * ((j % 2) + Math.floor(j / (feet.length / 2))));
    });
    if (i === 6) {
      const change = v.marked ? clamp(f * 1.44) : 0;
      head.rotation.y = change * pi + 0.167 * b;
      head.rotation.x = 0.27 * b * (1 - change);
      m.second.visible = change > 0.04;
      m.maw.visible = !!change;
      m.maw.rotation.x = 0.7 * change;
      m.tail.rotation.z = Math.cos(t * 5) * 0.38;
    } else if (i === 7) {
      const strike = v.target
        ? clamp((f - 1.01) * 3) * clamp((2.32 - f) * 1.5)
        : 0;
      const arc = v.target ? 1.26 * clamp(f * 3) * (1 - strike) : 0;
      const rest = v.fence ? 3 : 2.13;
      const len = rest + ((v.reach || rest) - rest) * strike;
      let y = 0.76,
        x = 0,
        z = 0.69;
      limbs.forEach((o, j) => {
        const u = (j + 1) / limbs.length,
          nz = 0.69 + (len - 0.69) * u,
          ny =
            0.76 +
            0.73 * u +
            (v.fence
              ? 2.97 *
                Math.min(1, (nz - 0.69) / 1.98) *
                Math.min(1, (len - nz) / Math.max(0.32, len - 3.4) + 1 - strike)
              : 0) +
            Math.sin(u * pi) * (0.61 + arc) +
            0.13 * Math.sin(t * 3 + u * 4),
          nx = (1 - strike) * 0.27 * Math.sin(u * 6 + t * 2);
        o.position.set((x + nx) * 0.5, (y + ny) * 0.5, (z + nz) * 0.5);
        o.scale.z = 0.34 + 1.23 * Math.hypot(nx - x, ny - y, nz - z);
        o.rotation.set(
          -Math.atan2(ny - y, Math.hypot(nx - x, nz - z)),
          Math.atan2(nx - x, nz - z),
          0,
          "YXZ",
        );
        x = nx;
        y = ny;
        z = nz;
      });
      head.position.set(x, y, z);
      m.maw.rotation.x = 0.26 + arc * 0.55 + strike;
    } else if (i === 8) {
      m.trunk.rotation.x = b * 0.46 - (v.target ? 0.39 : 0);
      m.trunk.rotation.z = Math.sin(t * 1.72) * 0.36;
      limbs.forEach((o, j) => (o.rotation.y = sides[j] * b * 0.37));
    } else if (i === 9) {
      body.position.y =
        3.62 + 0.17 * b - (v.target ? 1.04 * clamp((f - 0.67) * 2.9) : 0);
      body.rotation.z = pi + 0.18 * Math.sin(t * 1.87);
      limbs.forEach((o, j) => {
        o.rotation.x = -2.49 + 0.4 * Math.sin(j + t * 4.43);
        o.rotation.z = 0.34 * sides[j];
      });
    } else if (i === 10) {
      body.position.y = v.puddle ? 0.067 : 0.51 + 0.091 * b;
      limbs.forEach(
        (o, j) => (o.rotation.x = -2.01 + 0.14 * Math.sin(t * 3 + j)),
      );
    } else if (i === 11) {
      m.swarm.value = t * 3.12;
      head.position.y = 1.07 + 0.74 * Math.sin(m.swarm.value * 0.52);
    } else {
      m.maw.rotation.z = t * 0.72;
      m.maw.scale.setScalar(0.8 + 0.17 * b);
      head.rotation.x = v.dark ? 0.48 : b * 0.15;
      head.rotation.z = Math.sin(t * 3.68) * 0.4;
    }
  }

  // Death keepsakes and the occasional mimic share a single mobile ghost rig.
  const apparition = groupIn(idle),
    reflection = groupIn(idle),
    lampsLeft = [];
  api.outline(apparition);
  api.outline(reflection);
  reflection.scale.set(1, 0.02, 1);
  for (let j = 0; j < 4; j++) {
    const g = groupIn(idle);
    cube(g, ink, 0, 0.098, 0, 0.16, 0.16, 0.51);
    cube(g, yellow, 0, 0.12, 0.068, 0.172, 0.172, 0.058);
    cube(g, cold, 0, 0.095, 0.267, 0.156, 0.156, 0.026);
    glow(0, 0.098, 0.28, 0xaaffe7, 1.06, 0.46, g);
    g.visible = false;
    lampsLeft.push(g);
  }
  function deathTrace() {
    memory.deathCount++;
    memory.haunts.push({ ...pos(p), yaw, id: memory.deathCount });
    memory.haunts = memory.haunts.slice(-4);
  }
  function tick(dt, moving, safe, history) {
    if (memory.chapter !== night()) {
      memory.chapter = night();
      const opening = {
        0: [9, 0, 5],
        1: [6, 1],
        2: [11, 8, 7],
        3: [3, 0],
        4: [7, 6],
        5: [1, 5],
        6: [9, 0, 9],
        7: [4, 11],
      }[night()];
      if (opening) {
        memory.deck = [
          ...opening,
          ...shuffled(
            [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11].filter(
              (i) => !opening.includes(i),
            ),
          ),
        ];
        childSeen = false;
      }
    }
    const delta = Math.abs(
      Math.atan2(Math.sin(yaw - angle), Math.cos(yaw - angle)),
    );
    if (delta > 2.1) {
      angle = yaw;
      noTurn = 0;
    }
    if (moving) noTurn += dt;
    still = moving ? 0 : still + dt;
    lit = run.bag.lit ? lit + dt : 0;

    if (!safe || night() === -2 || flareActive()) {
      chasing = null;
      haunting = null;
      return;
    }
    if (chasing) {
      chasing.age += dt;
      if (chasing.age > 9 || distance(p, chasing) > 20) {
        chasing = null;
        return;
      }
      if (chasing.copy) {
        const prev = history[history.length - 6];
        if (prev) {
          chasing.x = prev.x + chasing.ox;
          chasing.z = prev.z + chasing.oz;
          chasing.turn = prev.yaw + pi;
        }
      } else if (distance(chasing, p) < 1.43) {
        ambience.sound("bisik", 0.53, chasing, 0.63);
        say("You’ve died here before.", 2);
        chasing = null;
      } else stepTo(chasing, p, dt * 1.84);
      return;
    }
    if (time < nextBeat || time < messageUntil || insideTunnel()) return;
    const lost = memory.haunts.find(
      (q) => !q.seen && distance(q, p) < 14 && clear(p, q),
    );
    if (lost) {
      lost.seen = true;
      chasing = { ...pos(lost), age: 0, pace: 0 };
      ambience.sound("jejak", 0.55, chasing, 0.72);
      say(
        "That’s your flashlight from death #" + lost.id + ". Photograph the shadow.",
        3.4,
      );
    } else if (still > 7) {
      ambience.sound("bisik", 0.35, point(yaw + pi, 0.37), 0.58);
      still = 0;
      say("You hear someone else breathing behind you.", 1.8);
    } else if (lit > 32) {
      lit = 0;
      haunting = time + 2.38;
      sfx("lock", 0.32, 0.8);
      say("There’s something inside the light.", 1.8);
    } else if (noTurn > 11) {
      noTurn = 0;
      ambience.sound("jejak", 0.56, point(yaw + pi, 2.2), 1.13);
    } else if (history.length > 7) {
      const q = point(yaw + 0.31, 7);
      if (blocked(q.x, q.z) || !clear(p, q)) return;
      chasing = {
        ...q,
        age: 0,
        pace: 0,
        copy: true,
        ox: q.x - p.x,
        oz: q.z - p.z,
      };
      say("It mirrors your movements.", 1.7);
    } else return;
    nextBeat = time + 24 + Math.random() * 16;
  }
  function display(t) {
    lampsLeft.forEach((o, j) => {
      const h = memory.haunts[j];
      o.visible = !!h && distance(h, p) < 24;
      if (o.visible) {
        o.position.set(h.x, ground(h), h.z);
        o.rotation.y = h.yaw;
      }
    });
    apparition.visible = !!chasing && !hidden && !enclosure;
    if (apparition.visible) {
      apparition.position.set(
        chasing.x,
        ground(chasing) +
          0.043 * Math.sin((chasing.copy ? step : chasing.pace) * 2),
        chasing.z,
      );
      apparition.rotation.y =
        chasing.turn ?? Math.atan2(p.x - chasing.x, p.z - chasing.z);
      apparition.scale.y = chasing.copy
        ? Math.min(1, cam.position.y / 1.59)
        : 1.13;
    }
    if (haunting > time && !reduce)
      torch.intensity *= 0.53 + 0.33 * Math.sin(t * 9);
    reflection.visible = false;
    for (let o of puddles) {
      if (!o.visible || distance(o.position, p) > 3.5 || !watched(o.position))
        continue;
      reflection.visible = !chasing && (time - shadowStart) % 35 < 24;
      if (reflection.visible) {
        reflection.position.set(o.position.x, 0.029, o.position.z);
        reflection.rotation.set(-pi * 0.5, 0, -yaw, "ZXY");
      }
      break;
    }
  }
  function photo() {
    if (chasing && watched(chasing)) {
      say(
        chasing.copy
          ? "Only your uniform appears in the photo."
          : "The negative is blank. Your shadow falls still again.",
        2.5,
      );
      chasing = null;
      sfx("click", 0.42, 1.2);
      return true;
    }
    return false;
  }
  function pause() {
    if (!memory || reduce || time < 14 || night() === -2) return;
    const el = document.createElement("div");
    el.setAttribute("aria-hidden", "true");
    el.style.cssText =
      "position:fixed;pointer-events:none;right:3vw;bottom:-6vh;width:min(33vw,32vh);height:76vh;opacity:0;background:radial-gradient(ellipse 2% 0.6% at 44% 13%,#e0fefe 60%,transparent),radial-gradient(ellipse 2% 0.6% at 57% 13%,#e0fefe 60%,transparent),radial-gradient(ellipse 19% 14% at 50% 14%,#010303 94%,transparent),radial-gradient(ellipse 39% 60% at 50% 83%,#030809 91%,transparent)";
    $("card").append(el);
    el.animate(
      [
        { opacity: 0, transform: "translateX(70%) rotate(-15deg)" },
        {
          opacity: 0.87,
          transform: "translateX(0) rotate(-10deg)",
          offset: 0.82,
        },
        { opacity: 0 },
      ],
      { delay: 2200, duration: 2400 },
    );
  }
  function escape() {
    if (
      !memory ||
      memory.falseExit ||
      !memory.deathCount ||
      night() !== -1 ||
      (active && distance(hunter, p) < 18)
    )
      return false;
    memory.falseExit = true;
    page(
      "pause",
      "<p>SOUTH GATE</p><h2>YOU SURVIVED</h2><p>Deaths on record · " +
        memory.deathCount +
        ". Only one person may leave.</p>",
      [
        [
          "CHECK GATE",
          () => {
            resume();
            chooseExit();
          },
        ],
      ],
    );
    sfx("click", 0.46, 0.72);
    return true;
  }
  function map(c) {
    if (!memory || time < 12 || night() === -2) return;
    const r = (memory.opened = (memory.opened || 0) + 1);
    const q = point(yaw + pi + 0.46 * Math.sin(r), Math.max(2, 16 - (r % 13)));
    c.save();
    c.translate(q.x, q.z);
    c.rotate(-yaw);
    c.fillStyle = "#e8786c";
    c.beginPath();
    c.moveTo(0, -2.4);
    c.lineTo(1.37, 1.7);
    c.lineTo(-1.37, 1.7);
    c.fill();
    c.restore();
  }
  return {
    height,
    speciesData,
    tips,
    make,
    update,
    render,
    reset,
    encounter,
    begin,
    spot,
    duel,
    night,
    tick,
    display,
    deathTrace,
    escape,
    pause,
    map,
    photo,
    underground,
    shutter() {
      pressure++;
    },
    get photographer() {
      return pressure >= 3;
    },
    get echo() {
      return !!chasing;
    },
  };
}
