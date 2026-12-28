"use strict";
// The roads have permanent residents as well as the scripted hunts in dread.js.
// A joint is a single indexed mesh. Build each species once, when first nearby.
const roadPredators = (() => {
  const bone = 0xd9c89f,
    coal = 0x17151b,
    red = 0x8f2920,
    black = 0x09080c,
    fur = 0x4d372c,
    ochre = 0xb37a42,
    green = 0x43564c,
    gold = 0xf3ab26,
    linen = 0x97a497,
    blue = 0x547475,
    flesh = 0xad8571,
    sides = [-1, 1];
  const low = compactGPU || config.grade < 2;
  const globe = new T.SphereGeometry(1, low ? 8 : 11, low ? 5 : 7);
  const skin = new T.MeshPhongMaterial({
    vertexColors: true,
    map: tissue,
    side: T.DoubleSide,
    specular: 0x1e2224,
    shininess: 19,
  });
  const eyes = new T.MeshBasicMaterial({ vertexColors: true });
  function oval(g, color, x, y, z, w, h, d, roll = 0) {
    const m = piece(g, color, globe);
    m.position.set(x, y, z);
    m.rotation.z = roll;
    m.scale.set(w, h, d);
    return m;
  }
  function cord(g, color, points, radii) {
    sinew(g, color, points, radii, Math.max(4, 2 * points.length), low ? 5 : 7);
  }
  function join(g) {
    const pos = [],
      nor = [],
      uv = [],
      rgb = [],
      idx = [];
    for (const m of [...g.children]) {
      if (m.isGroup) {
        join(m);
        continue;
      }
      if (m.material.isMaterial) continue; // Independent animated face
      appendSurface17(m.geometry,m,new T.Color(m.material),pos,nor,uv,rgb,idx);
      g.remove(m);
      if (m.geometry !== globe) m.geometry.dispose();
    }
    if (!idx.length) return;
    const geo = new T.BufferGeometry();
    geo.setIndex(idx);
    for (const [name, a, n] of [
      ["position", pos, 3],
      ["normal", nor, 3],
      ["uv", uv, 2],
      ["color", rgb, 3],
    ])
      geo.setAttribute(name, new T.Float32BufferAttribute(a, n));
    piece(g, g.name === "eyeshine" ? eyes : skin, geo);
  }
  function sockets(head, w, y, z, size, light) {
    const glint = groupIn(head, 0, y, z);
    glint.name = "eyeshine";
    for (const s of sides) {
      cord(
        head,
        fur,
        [
          [s * (w - size), y + 0.01, z],
          [s * w, y + size * 0.76, z + size * 0.29],
          [s * (w + size * 1.43), y + size * 0.33, z - size * 0.88],
        ],
        [0.018, size * 0.54, 0.002],
      );
      cord(
        head,
        red,
        [
          [s * (w - size * 0.7), y - size * 0.29, z + size * 0.35],
          [s * w, y - size * 0.57, z + size * 0.39],
          [s * (w + size), y - 0.011, z - size * 0.12],
        ],
        [0.002, 0.008, 0.001],
      );
      oval(
        glint,
        0xfffee1,
        w * s - 0.009,
        0.008,
        size * 0.79,
        0.004,
        0.004,
        0.004,
      );
      oval(head, black, w * s, y, z, size, size * 0.71, size * 0.59, -0.25 * s);
      oval(
        glint,
        light,
        w * s,
        0,
        size * 0.59,
        size * 0.26,
        size * 0.26,
        size * 0.17,
      );
      oval(
        glint,
        coal,
        w * s,
        0,
        size * 0.76,
        size * 0.075,
        size * 0.18,
        size * 0.04,
      );
    }
    return glint;
  }
  function ungulate(r, long) {
    const { body, legs } = r;
    const hide = long ? ochre : fur;
    oval(body, hide, 0, 1.13, 0, 0.32, 0.36, 0.8);
    oval(body, hide, 0, 1.19, 0.39, 0.37, 0.47, 0.43);
    oval(body, hide, 0, 1.12, -0.48, 0.35, 0.4, 0.39);
    cord(
      body,
      coal,
      [
        [0, 1.31, -0.75],
        [0.08, 1.1, -0.96],
        [0.025, 0.85, -0.98],
      ],
      [0.045, 0.024, 0.057],
    );
    for (const s of sides) {
      for (const e of sides) {
        const leg = groupIn(body, 0.225 * s, 1.19, 0.49 * e);
        legs.push(leg);
        cord(
          leg,
          hide,
          [
            [0, 0, 0],
            [0.04 * s, -0.29, -0.05 * e],
            [0.05 * s, -0.59, -0.11],
            [0.046 * s, -0.82, -0.07],
            [0.04 * s, -1.11, 0.01],
          ],
          [0.16, 0.101, 0.07, 0.042, 0.035],
        );
        oval(leg, black, 0.04 * s, -1.115, 0.05, 0.061, 0.078, 0.105);
        oval(leg, bone, 0.048 * s, -0.63, -0.117, 0.056, 0.065, 0.06);
      }
      for (let i = 0; i < 5; i++) {
        const z = 0.44 - i * 0.15;
        cord(
          body,
          long ? fur : bone,
          [
            [0.14 * s, 1.49 - i * 0.02, z],
            [0.334 * s, 1.26, z - 0.08],
            [0.31 * s, 0.99, z - 0.04],
          ],
          [0.036, 0.028, 0.009],
        );
      }
    }
    const neck = (r.neck = groupIn(body, 0, 1.34, 0.46));
    let head;
    if (long) {
      // The neck bridges the fence. Its second joint folds down into the lane.
      cord(
        neck,
        ochre,
        [
          [0, 0, 0],
          [0, 0.57, 0.065],
          [0, 0.91, 0.38],
          [0, 0.92, 1.06],
        ],
        [0.235, 0.129, 0.14, 0.125],
      );
      const bend = (r.bend = groupIn(neck, 0, 0.92, 1.06));
      cord(
        bend,
        ochre,
        [
          [0, 0, 0],
          [0, -0.12, 0.53],
          [0, -0.59, 0.87],
          [0, -1.19, 0.99],
        ],
        [0.13, 0.121, 0.103, 0.11],
      );
      for (const s of sides)
        for (let i = 0; i < 6; i++) {
          const a = i * 0.16;
          oval(
            neck,
            fur,
            s * (0.18 - 0.07 * a),
            0.12 + a,
            0.035 + 0.49 * a * a,
            0.056,
            0.079,
            0.085,
            i * 0.7,
          );
          oval(
            bend,
            fur,
            s * (0.106 - 0.03 * a),
            -0.045 - 1.54 * a * a,
            0.2 + a,
            0.042,
            0.085,
            0.073,
            i * 0.8,
          );
          oval(
            body,
            fur,
            0.3 * s,
            1.1 + 0.16 * Math.sin(i * 2),
            0.47 - i * 0.196,
            0.077,
            0.106,
            0.09,
          );
        }
      for (let i = 0; i < 9; i++)
        oval(
          neck,
          coal,
          0,
          0.21 + 0.1 * i,
          -0.12 + 0.01 * i * i,
          0.049,
          0.114,
          0.077,
        );
      head = r.head = groupIn(bend, 0, -1.18, 1);
      body.scale.setScalar(2.35);
    } else {
      cord(
        neck,
        fur,
        [
          [0, 0, 0],
          [0, 0.32, 0.17],
          [0, 0.61, 0.22],
        ],
        [0.225, 0.162, 0.095],
      );
      head = r.head = groupIn(neck, 0, 0.61, 0.22);
    }
    profile(
      head,
      long ? ochre : bone,
      [
        [-0.189, 0.065, 0.051, 0.143],
        [-0.149, 0.126, 0.16, 0.172],
        [-0.073, 0.135, 0.223, 0.108],
        [0.012, 0.147, 0.202, 0.058],
        [0.052, 0.166, 0.172, 0.02],
        [0.124, 0.15, 0.161, 0],
        [0.199, 0.112, 0.129, 0],
        [0.222, 0, 0],
      ],
      (v, a, i, f) => {
        if (f > 0)
          v[2] -=
            0.042 *
            Math.exp(
              -(
                (Math.abs(v[0]) - 0.113) ** 2 / 0.0012 +
                (v[1] - 0.04) ** 2 / 0.002
              ),
            );
      },
      low ? 14 : 24,
    );
    const jaw = (r.jaw = groupIn(head, 0, -0.121, 0.113));
    jaw.name = "lower-jaw";
    oval(jaw, long ? ochre : bone, 0, -0.081, 0.131, 0.108, 0.051, 0.143);
    oval(jaw, red, 0, -0.052, 0.139, 0.092, 0.033, 0.146);
    oval(head, black, 0, -0.164, 0.238, 0.103, 0.052, 0.139);
    oval(
      head,
      long ? 0x906044 : 0x493c31,
      0,
      -0.101,
      0.312,
      0.125,
      0.075,
      0.102,
    );
    for (const s of sides) {
      oval(
        head,
        black,
        s * 0.059,
        -0.106,
        0.399,
        0.026,
        0.017,
        0.014,
        -0.42 * s,
      );
      cord(
        head,
        long ? fur : 0x967052,
        [
          [s * 0.045, -0.159, 0.385],
          [s * 0.12, -0.148, 0.278],
          [s * 0.148, -0.066, 0.093],
          [s * 0.166, 0.011, 0.024],
        ],
        [0.003, 0.009, 0.022, 0.008],
      );
      for (let i = 0; i < 5; i++) {
        const x = s * (0.01 + i * 0.018),
          z = 0.382 - 0.002 * i * i;
        cord(
          head,
          bone,
          [
            [x, -0.148, z],
            [x, -0.174, z + 0.006],
            [x * 0.87, -0.19 - (i === 4 ? 0.036 : 0), z + 0.008],
          ],
          [0.011, 0.009, 0.001],
        );
      }
    }
    for (const s of sides) {
      oval(head, hide, 0.219 * s, 0.129, 0, 0.158, 0.064, 0.041, 0.44 * s);
      oval(head, red, 0.244 * s, 0.14, 0.03, 0.115, 0.036, 0.018, 0.44 * s);
      if (long) {
        cord(
          head,
          ochre,
          [
            [s * 0.087, 0.13, 0],
            [s * 0.12, 0.35, 0],
          ],
          [0.046, 0.029],
        );
        oval(head, coal, s * 0.12, 0.35, 0, 0.044, 0.045, 0.044);
      } else {
        cord(
          head,
          bone,
          [
            [s * 0.102, 0.14, 0],
            [s * 0.28, 0.386, -0.09],
            [s * 0.48, 0.61, -0.145],
            [s * 0.55, 0.93, 0.04],
          ],
          [0.063, 0.047, 0.03, 0.003],
        );
        for (let j = 0; j < 3; j++) {
          const x = 0.184 + j * 0.114,
            y = 0.254 + j * 0.135;
          cord(
            head,
            bone,
            [
              [x * s, y, -0.056],
              [s * (x - 0.018), y + 0.172, 0.07],
              [s * (x - 0.088), y + 0.32, 0.15],
            ],
            [0.037, 0.022, 0.002],
          );
        }
      }
    }
    r.eyes = sockets(
      head,
      0.109,
      0.04,
      0.148,
      0.052,
      long ? 0xff972f : 0xc6ffee,
    );
  }
  function primate(r) {
    const { body, legs, arms } = r;
    oval(body, coal, 0, 1.05, 0, 0.465, 0.5, 0.61).rotation.x = 0.44;
    oval(body, coal, 0, 1.35, 0.15, 0.694, 0.39, 0.47);
    oval(body, fur, 0, 1.21, 0.345, 0.405, 0.367, 0.232);
    const face = (r.head = groupIn(body, 0, 1.48, 0.49));
    profile(
      face,
      coal,
      [
        [-0.291, 0.14, 0.17, 0.081],
        [-0.14, 0.301, 0.284, 0.027],
        [0, 0.348, 0.311, 0.005],
        [0.134, 0.329, 0.29, 0],
        [0.24, 0.27, 0.222, -0.059],
        [0.35, 0.123, 0.156, -0.099],
        [0.39, 0, 0, -0.09],
      ],
      null,
      20,
    );
    const jaw = (r.jaw = groupIn(face, 0, -0.121, 0.17));
    oval(jaw, fur, 0, -0.133, 0.137, 0.245, 0.113, 0.18);
    oval(jaw, red, 0, -0.087, 0.174, 0.216, 0.072, 0.146);
    for (const s of sides) {
      oval(
        face,
        black,
        s * 0.053,
        -0.022,
        0.484,
        0.035,
        0.023,
        0.037,
        s * 0.46,
      );
      cord(
        face,
        fur,
        [
          [s * 0.012, 0.086, 0.409],
          [s * 0.16, 0.147, 0.389],
          [s * 0.287, 0.115, 0.281],
          [s * 0.28, -0.056, 0.219],
        ],
        [0.044, 0.064, 0.063, 0.02],
      );
      for (let i = 0; i < 7; i++) {
        const x = s * (i + 0.49) * 0.031;
        cord(
          jaw,
          bone,
          [
            [x, -0.119, 0.285 - i * i * 0.002],
            [x, -0.088, 0.316 - i * i * 0.002],
            [x, -0.054 - 0.017 * Math.sin(i), 0.305 - i * i * 0.002],
          ],
          [0.017, 0.015, 0.006],
        );
      }
      for (let j = 0; j < 11; j++) {
        const y = 0.231 - j * 0.032,
          x = 0.25 + 0.036 * Math.sin(j * 13);
        cord(
          face,
          j % 3 ? coal : fur,
          [
            [s * x, y, 0.126],
            [s * (x + 0.098), y - 0.079, 0.078],
            [s * (x + 0.163), y - 0.212, -0.08],
          ],
          [0.044, 0.033, 0.001],
        );
      }
    }
    oval(face, fur, 0, 0.022, 0.187, 0.311, 0.25, 0.187);
    oval(face, flesh, 0, -0.122, 0.31, 0.28, 0.132, 0.175);
    oval(face, black, 0, -0.025, 0.465, 0.105, 0.048, 0.049);
    for (const s of sides) {
      oval(face, fur, 0.33 * s, 0.02, 0.054, 0.089, 0.12, 0.065);
      oval(face, black, 0.126 * s, 0.12, 0.322, 0.178, 0.058, 0.083, 0.26 * s);
      const arm = groupIn(body, 0.51 * s, 1.364, 0.112);
      arms.push(arm);
      cord(
        arm,
        coal,
        [
          [0, 0, 0],
          [0.19 * s, -0.32, 0.12],
          [0.256 * s, -0.7, -0.03],
          [0.186 * s, -1.174, 0.34],
        ],
        [0.258, 0.204, 0.142, 0.129],
      );
      oval(arm, fur, 0.18 * s, -1.21, 0.356, 0.165, 0.123, 0.175);
      for (let i = -2; i < 3; i++)
        oval(
          arm,
          flesh,
          0.186 * s + 0.053 * i,
          -1.288,
          0.435,
          0.034,
          0.07,
          0.079,
        );
      const leg = groupIn(body, 0.251 * s, 0.96, -0.3);
      legs.push(leg);
      cord(
        leg,
        coal,
        [
          [0, 0, 0],
          [0.084 * s, -0.359, 0.09],
          [0.093 * s, -0.65, -0.19],
          [0.078 * s, -0.865, -0.16],
        ],
        [0.229, 0.166, 0.14, 0.094],
      );
      oval(leg, fur, 0.08 * s, -0.889, -0.06, 0.116, 0.076, 0.195);
    }
    // A fixed gum line, high at the edges, remains visible even while prone.
    for (let i = -7; i <= 7; i++) {
      const v = i / 7,
        x = v * 0.251,
        y = -0.21 + v * v * 0.129,
        z = 0.457 - v * v * 0.084;
      oval(face, red, x, y, z, 0.04, 0.052, 0.034, v * 0.62);
      oval(
        face,
        bone,
        x,
        y,
        z + 0.024,
        0.016,
        0.036 + Math.sin(i * 5) * 0.009,
        0.021,
        v * 0.62,
      );
    }
    r.eyes = sockets(face, 0.117, 0.058, 0.374, 0.064, 0xffb643);
  }
  function humanoid(r, id) {
    const mimic = id === 1,
      drowned = id === 3,
      patient = id === 5,
      mother = id === 6;
    const coat = mimic
      ? green
      : patient
        ? linen
        : drowned
          ? 0xae7b28
          : 0x73262b;
    const skinTone = drowned ? blue : mother ? bone : flesh;
    const { body, legs, arms } = r;
    profile(
      body,
      coat,
      [
        [mother ? 0.04 : 0.79, mother ? 0.469 : 0.231, mother ? 0.42 : 0.183],
        [0.983, 0.226, 0.159],
        [1.216, 0.191, 0.136],
        [1.531, 0.288, 0.192],
        [1.603, 0.273, 0.139],
        [1.674, 0.101, 0.091],
      ],
      mother
        ? (v, a, i) => {
            v[2] += (0.051 * Math.sin(8 * a)) / (1 + i);
            v[1] += (0.038 * Math.sin(5 * a)) / (1 + i);
          }
        : null,
      20,
    );
    if (!mother) {
      oval(body, coal, 0, 0.881, 0, 0.217, 0.158, 0.152);
      for (let i = 0; i < 5; i++)
        oval(
          body,
          bone,
          0,
          1.09 + i * 0.102,
          0.151 + i * 0.01,
          0.013,
          0.013,
          0.013,
        );
    }
    const head = (r.head = groupIn(body, 0, 1.84, 0.045));
    oval(body, skinTone, 0, 1.66, 0.021, 0.076, 0.17, 0.082);
    profile(
      body,
      coat,
      [
        [1.57, 0.17, 0.135, 0.01],
        [1.626, 0.142, 0.122, 0.01],
        [1.666, 0.108, 0.119, 0.005],
        [1.678, 0.076, 0.082, 0.007],
      ],
      null,
      14,
    );
    const mask = groupIn(head, 0, 0, 0.012);
    mask.scale.set(
      patient ? 1.38 : drowned ? 1.7 : 1.52,
      mother ? 1.63 : drowned ? 1.36 : 1.48,
      1.54,
    );
    r.face = portrait17(mask, id, patient ? 0xb49781 : skinTone, id * 31);
    r.eyes = groupIn(mask, 0, 0, 0.091);
    r.eyes.name = "eyeshine";
    for (const s of sides) {
      oval(
        r.eyes,
        patient ? 0xff6760 : drowned ? 0x7effe4 : 0xffedb5,
        s * 0.031,
        0,
        0,
        0.0046,
        0.0051,
        0.0021,
      );
      oval(r.eyes, black, s * 0.031, 0, 0.002, 0.0013, 0.003, 0.001);
    }
    for (const s of sides) {
      if (!mother) {
        const leg = groupIn(body, 0.101 * s, 0.893, 0);
        legs.push(leg);
        const cloth = patient ? linen : coal;
        const lower = groupIn(leg, 0.01 * s, -0.431, 0.048);
        lower.name = "shin";
        cord(
          leg,
          cloth,
          [
            [0, 0.018, 0],
            [0.004 * s, -0.154, 0.018],
            [0.008 * s, -0.303, 0.041],
            [0.01 * s, -0.431, 0.048],
          ],
          [0.105, 0.109, 0.082, 0.072],
        );
        oval(leg, cloth, 0.01 * s, -0.431, 0.048, 0.074, 0.071, 0.08);
        cord(
          lower,
          cloth,
          [
            [0, 0.03, 0],
            [s * 0.011, -0.122, -0.034],
            [s * 0.016, -0.294, -0.058],
            [s * 0.02, -0.379, -0.044],
          ],
          [0.071, 0.078, 0.05, 0.062],
        );
        oval(lower, coal, 0.02 * s, -0.394, 0.004, 0.074, 0.069, 0.143);
        oval(lower, black, 0.02 * s, -0.437, 0.008, 0.075, 0.024, 0.149);
      }
      const arm = groupIn(body, 0.249 * s, 1.526, 0);
      arms.push(arm);
      oval(arm, coat, 0, -0.011, 0, 0.099, 0.118, 0.106);
      oval(arm, coat, 0.028 * s, -0.112, 0.007, 0.097, 0.115, 0.104);
      cord(
        body,
        coat,
        [
          [0.087 * s, 1.654, 0.051],
          [0.169 * s, 1.573, 0.132],
          [0.141 * s, 1.476, 0.151],
          [s * 0.056, 1.357, 0.164],
        ],
        [0.034, 0.041, 0.025, 0.003],
      );
      const palm = mother
        ? [0.055 * s, -0.35, 0.506]
        : [0.121 * s, -0.782, 0.123];
      const elbow = mother
        ? [0.09 * s, -0.392, 0.159]
        : [0.097 * s, -0.398, -0.076];
      cord(
        arm,
        coat,
        [[0, 0, 0], [0.049 * s, -0.175, 0.024], elbow, palm],
        [0.096, 0.092, 0.067, 0.047],
      );
      const [x, y, z] = palm;
      oval(arm, skinTone, x, y, z, 0.058, 0.081, 0.05);
      cord(
        arm,
        skinTone,
        [
          [x, y, z],
          [x - 0.058 * s, y - 0.045, z + 0.034],
          [x - 0.069 * s, y - 0.09, z + 0.052],
        ],
        [0.025, 0.016, 0.005],
      );
      for (let i = -1.5; i <= 1.5; i++) {
        const d = mother ? 0.13 : 0.01;
        cord(
          arm,
          skinTone,
          [
            [x + i * 0.024, y - 0.035, z],
            [x + i * 0.032 - d * s, y - 0.141 + d, z + 0.055],
            [
              x + i * 0.032 - 1.44 * d * s,
              y - 0.172 + d + 0.012 * i * i,
              z + 0.01,
            ],
          ],
          [0.019, 0.016, 0.006],
        );
      }
      if (drowned || mimic)
        oval(
          body,
          drowned ? linen : gold,
          s * 0.154,
          1.471,
          0.17,
          0.118,
          0.027,
          0.014,
        );
    }
    if (mimic) {
      // Ticket clerk cap and a second mouth that opens in the throat.
      profile(
        head,
        green,
        [
          [0.066, 0.128, 0.158, 0],
          [0.075, 0.136, 0.168, 0],
          [0.102, 0.136, 0.166, 0],
          [0.163, 0.151, 0.167, 0.01],
          [0.186, 0.136, 0.156, 0.01],
          [0.203, 0.021, 0.021, 0],
        ],
        null,
        18,
      );
      oval(head, coal, 0, 0.086, 0, 0.133, 0.021, 0.173);
      oval(head, coal, 0, 0.079, 0.105, 0.155, 0.015, 0.135);
      oval(head, gold, 0, 0.129, 0.177, 0.027, 0.034, 0.014);

      r.mouth = groupIn(body, 0, 1.388, 0.189);
      oval(r.mouth, red, 0, 0, 0, 0.144, 0.216, 0.043);
      oval(r.mouth, black, 0, 0, 0.025, 0.114, 0.182, 0.034);
      for (const s of sides)
        for (let j = -3; j <= 3; j++)
          oval(
            r.mouth,
            bone,
            j * 0.028,
            s * (0.145 - 0.005 * j * j),
            0.045,
            0.012,
            0.033,
            0.013,
          );
    } else if (patient) {
      oval(head, linen, 0, 0.14, 0.002, 0.108, 0.05, 0.136);
      for (let i = 0; i < 4; i++) {
        const y = 0.049 + i * 0.035;
        profile(
          head,
          i % 2 ? linen : bone,
          [
            [y - 0.023, 0.115, 0.153, 0.005],
            [y, 0.121, 0.156, 0.006],
            [y + 0.023, 0.116, 0.155, 0.005],
          ],
          (v, a) => {
            v[1] += 0.014 * Math.sin(i * 2 + a) * (i === 0 ? 0.62 : 1);
            v[0] *= 1 - 0.025 * i;
            v[2] *= 1 - 0.028 * i;
          },
          18,
        );
      }
      for (const s of sides)
        oval(body, red, 0.24 * s, 1.499, 0.14, 0.025, 0.105, 0.027, 0.35 * s);
      const tag = texture(128, 64, (c) => {
        c.fillStyle = "#c1b397";
        c.fillRect(0, 0, 128, 64);
        c.fillStyle = "#471711";
        c.font = "bold 52px monospace";
        c.fillText("017", 15, 51);
      });
      r.badge = new T.Mesh(
        new T.PlaneGeometry(0.239, 0.119),
        new T.MeshLambertMaterial({ map: tag }),
      );
      r.badge.position.set(0, 1.435, 0.202);
    } else if (mother) {
      // One small yellow wristband still hangs from the empty sling.
      r.sling = groupIn(body, 0, 1.237, 0.389);
      cord(
        r.sling,
        linen,
        [
          [-0.31, 0.012, 0],
          [0, -0.18, 0.04],
          [0.31, 0.014, 0],
        ],
        [0.054, 0.099, 0.054],
      );
      oval(r.sling, gold, -0.144, -0.205, 0.109, 0.052, 0.085, 0.028);
      oval(r.sling, coal, -0.144, -0.206, 0.129, 0.028, 0.047, 0.015);
    } else {
      oval(head, coat, 0, 0.113, -0.025, 0.15, 0.113, 0.176);
      oval(head, coat, 0, 0.087, 0.042, 0.206, 0.017, 0.226);

      for (const i of [-3, -2, 2, 3]) {
        const x = i * 0.037;
        cord(
          head,
          i % 2 ? green : coal,
          [
            [x, 0.071, 0.14],
            [x * 0.94, 0.014, 0.187],
            [x + 0.017, -0.21, 0.2],
            [x - 0.032, -0.51 + 0.153 * Math.cos(i), 0.27],
          ],
          [0.014, 0.013, 0.008, 0.001],
        );
      }
    }
    if (mother) body.scale.set(1.16, 1.36, 1.16);
    if (mimic) body.scale.set(0.97, 1.16, 1);
  }
  const models = [];
  let buck;
  function build(id) {
    if (id === 2 && buck) {
      const root = buck.root.clone(),
        body = root.children[0];
      scene.add(root);
      return {
        root,
        body,
        arms: [],
        legs: body.children.slice(0, 4),
        neck: body.children[4],
        head: body.children[4].children[0],
        jaw: body.getObjectByName("lower-jaw"),
        eyes: body.getObjectByName("eyeshine"),
      };
    }
    const root = groupIn(scene),
      body = groupIn(root);
    root.name = notes[id][0];
    const r = { root, body, legs: [], arms: [] };
    if (id === 0 || id === 2) ungulate(r, id === 0);
    else if (id === 4) primate(r);
    else humanoid(r, id);
    join(body);
    if (r.badge) body.add(r.badge);
    if (id === 3) {
      r.ripple = piece(
        root,
        new T.MeshBasicMaterial({
          color: 0x8cddcb,
          transparent: true,
          opacity: 0.48,
          depthWrite: false,
        }),
        new T.RingGeometry(0.94, 1, 32),
      );
      r.ripple.rotation.x = -pi / 2;
      r.ripple.position.y = 0.041;
    } else shadow(0, 0, id === 0 ? 4 : 2.2, id === 0 ? 5 : 2.4, root);
    if (id === 2) buck = r;
    return r;
  }
  const notes = [
    [
      "The Long Visitor",
      "A neck folds over the giraffe fence. Crouch or switch off the torch.",
    ],
    [
      "The Mimic",
      "It copies your footfalls and calls in familiar voices. Stop walking until it goes quiet.",
    ],
    [
      "The Congregation",
      "The deer close ranks around noisy feet. Stand still to open the circle.",
    ],
    [
      "The Drowned Keeper",
      "Green ripples travel between puddles. Step onto dry ground before he surfaces.",
    ],
    [
      "The Smiling Ape",
      "A grin on a dead body. Crouch past it. Switch lockers or hold your breath if it knocks.",
    ],
    [
      "Patient 017",
      "He walks your old route. Step off the line of your previous footsteps.",
    ],
    [
      "The Mother",
      "She searches for the boy under the clock. His tapes and wristband draw her close. Crouch and wait.",
    ],
  ];
  const angle = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const smooth = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
  const cross = { x: -20, z: 60 };
  let actors, visitor, mimic, herd, keeper, ape, patient, mother;
  let previous, trail, walked, still, entered, safe, heat, lastNote, silence;
  function reset() {
    for (const r of models) if (r) r.root.visible = false;
    actors = [];
    function add(id, x, z) {
      const a = {
        id,
        x,
        z,
        angle: 0,
        phase: 0,
        walk: 0,
        alert: 0,
        until: 0,
        tell: 0,
        warning: 0,
        seen: false,
        show: true,
      };
      actors.push(a);
      return a;
    }
    visitor = add(0, 20.85, 43);
    mimic = add(1, -21.3, 9);
    mimic.steps = [];
    mimic.voice = 0;
    mimic.stride = 0;
    herd = Array.from({ length: 4 }, (_, i) =>
      add(
        2,
        cross.x + Math.sin((i * pi) / 2) * 5,
        cross.z + Math.cos((i * pi) / 2) * 5,
      ),
    );
    keeper = add(3, 17, 20);
    keeper.rise = 0;
    keeper.show = false;
    ape = add(4, 59, 2.7);
    ape.memories = new Map();
    ape.wake = 0;
    patient = add(5, p.x, p.z);
    patient.start = time;
    patient.show = false;
    mother = add(6, -21.45, -34);
    previous = (window.memory17?.previous || []).filter(
      (q) => Array.isArray(q) && Number.isFinite(q[0]) && Number.isFinite(q[1]),
    );
    trail = [];
    walked = step;
    still = lastNote = silence = 0;
    entered = false;
  }
  function move(a, b, speed, dt) {
    const d = distance(a, b);
    if (d < 0.035) return;
    const k = Math.min(1, (speed * dt) / d),
      x = a.x + (b.x - a.x) * k,
      z = a.z + (b.z - a.z) * k;
    a.angle = angle(a, b);
    if (blocked(x, z, 0.32)) return;
    a.x = x;
    a.z = z;
    a.phase += k * d * 3.5;
    a.walk = clamp(a.walk + dt * 7);
  }
  function warn(a, sound, msg) {
    if (time < a.tell || time < silence) return;
    a.tell = time + 8;
    silence = time + 1.4;
    ambience.sound(sound, 0.54, a, 0.83);
    if (time >= messageUntil && time >= lastNote) {
      notify(msg, 2.8);
      lastNote = time + 4;
    }
  }
  function strike(a, dt, condition, delay, damage) {
    if (!condition || safe || hidden || time < a.until) {
      a.warning = 0;
      return;
    }
    a.warning += dt;
    if (a.warning < delay || !clear(a, p)) return;
    if (hurt(damage, notes[a.id][0])) {
      ambience.sound("stalk", 0.58, a, 0.73);
      window.memory17?.afterScare?.(6);
      a.until = time + 13;
      safe = true;
    }
    a.warning = 0;
  }
  function longVisitor(dt) {
    const a = visitor,
      d = distance(p, a);
    const watch =
      d < 12 &&
      !hidden &&
      !safe &&
      time > a.until &&
      run.bag.lit &&
      !field17.stance &&
      clear(a, p);
    a.alert = clamp(a.alert + dt * (watch ? 0.82 : -0.68));
    a.angle = angle(a, p);
    if (watch && d < 8)
      warn(
        a,
        "rattle",
        "Something above the fence. Crouch or put out the light.",
      );
    strike(a, dt, watch && d < 3 && a.alert > 0.56, 0.88, 14);
  }
  function imitate(dt, delta) {
    const a = mimic,
      d = distance(a, p);
    if (d > 30) {
      a.steps.length = 0;
      a.warning = 0;
      return;
    }
    const listen = d < 19 && !safe && !hidden && time > a.until && clear(a, p);
    if (!listen) {
      a.steps.length = 0;
      move(a, { x: -21.3, z: 9 + 6 * Math.sin(0.24 * time) }, 0.7, dt);
      a.warning = 0;
      return;
    }
    const running = playerSprinting && !field17.stance;
    a.stride += delta / (running ? 2.36 : [2.04, 1.64, 1.13][field17.stance]);
    if (a.stride >= 1) {
      a.stride %= 1;
      a.steps.push(time + 0.66);
    }
    if (a.steps[0] <= time) {
      a.steps.shift();
      ambience.sound(
        "sole" + (Math.floor(a.phase) % 5),
        field17.stance ? 0.18 : 0.53,
        a,
        running ? 1.06 : 0.98,
      );
    }
    if (d < 14 && time > a.voice && !ambience.duck() && time > messageUntil) {
      const key = a.called ? "sHelp" : "face";
      a.called = !a.called;
      a.voice = time + 21;
      a.speaks = time + ratriClips[key].length;
      ambience.speak(key, true);
      notify("Behind the fence · “" + ratriClips[key].text + "”", 2.6);
    }
    a.alert = clamp(a.alert + dt * (still > 0.31 ? -1 : 1));
    if (still > 1.7) a.until = time + 7;
    if (d < 8 && still < 0.32)
      warn(a, "bisik", "A second set of footsteps. Stop moving.");
    if (d > 1 && still < 0.65) move(a, p, (running ? 6.7 : 4.7) + heat, dt);
    a.angle = angle(a, p);
    strike(a, dt, d < 1.75 && still < 0.31, 0.89, 16);
  }
  function gather(dt) {
    const range = distance(p, cross);
    if (range > 29) {
      for (const a of herd) a.warning = 0;
      return;
    }
    const closing =
      range < 5.2 &&
      !safe &&
      !hidden &&
      time > herd[0].until &&
      still < 1.25 &&
      !field17.stance;
    if (closing) warn(herd[0], "jejak", "Hooves on all sides. Stay still.");
    if (!closing && still > 1.25 && range < 5) herd[0].until = time + 4;
    for (let i = 0; i < herd.length; i++) {
      const a = herd[i];
      a.alert = clamp(a.alert + dt * (closing ? 0.42 : -0.75));
      const theta = (i * pi) / 2 + 0.46 * Math.sin(time * 0.42),
        radius = 5.15 - 3.47 * a.alert;
      const target = {
        x: cross.x + (p.x - cross.x) * a.alert + radius * Math.sin(theta),
        z: cross.z + (p.z - cross.z) * a.alert + radius * Math.cos(theta),
      };
      move(a, target, closing ? 4.9 : 2.35, dt);
      if (a.alert > 0.12 || distance(a, target) < 0.5)
        a.angle = angle(a, closing ? p : cross);
      strike(
        a,
        dt,
        closing && still < 0.18 && distance(a, p) < 1.97 && a.alert > 0.82,
        0.51,
        13,
      );
      if (a.until > time) herd[0].until = a.until;
    }
  }
  function surfaceKeeper(dt) {
    const a = keeper;
    let dst = Infinity,
      pool;
    for (const m of puddles) {
      const d = distance(p, m.position);
      if (d < dst) {
        dst = d;
        pool = m;
      }
    }
    if (a.pool !== pool && a.rise <= 0) {
      a.pool = pool;
      a.x = pool.position.x;
      a.z = pool.position.z;
      a.bubbles = time + 0.78;
      a.warning = 0;
    }
    const awake =
      pool === a.pool && dst < 11 && !safe && !hidden && time > a.until;
    if (awake && dst < 5) warn(a, "jejak", "Green ripples. Get off the water.");
    a.rise = clamp(a.rise + dt * (awake && time > a.bubbles ? 0.68 : -1.2));
    a.show = awake || a.rise > 0;
    a.angle = angle(a, p);
    strike(
      a,
      dt,
      awake &&
        Math.hypot((p.x - a.x) / 2.15, (p.z - a.z) / 1.52) < 1 &&
        a.rise > 0.53,
      0.75,
      19,
    );
  }
  function ambushLocker(dt) {
    const a = ape;
    if (hidden && !entered) {
      const locker = near(spots);
      if (locker) {
        const n = 1 + (a.memories.get(locker) || 0);
        a.memories.set(locker, n);
        if (n >= 2) {
          const sign = Math.sign(locker.x);
          a.x = locker.x + (Math.abs(locker.x) === 57 ? sign : -sign) * 2.2;
          a.z = locker.z + 1.63;
          a.wait = true;
          a.tell = 0;
          a.until = 0;
        }
      }
    }
    entered = hidden;
    const d = distance(a, p);
    if (d > 25) {
      a.wait = false;
      a.warning = 0;
      return;
    }
    if (hidden && a.wait) {
      if (holdingBreath()) {
        a.until = time + 12;
        a.wait = false;
      } else if (!safe) {
        warn(a, "rattle", "The ape knows this locker. Hold your breath.");
        a.wake = clamp(a.wake + dt);
        a.angle = angle(a, p);
      }
      return;
    }
    const close =
      !hidden &&
      !safe &&
      !field17.stance &&
      time > a.until &&
      d < (a.wait || a.wake > 0.78 ? 7 : 4) &&
      clear(p, a);
    if (close) warn(a, "stalk", "The smile moved. Crouch.");
    a.wake = clamp(a.wake + dt * (close ? 0.94 : -0.76));
    a.wait = false;
    if (a.wake > 0.7 && close && d > 1.1) move(a, p, 5.7 + heat, dt);
    if (a.wake > 0.07) a.angle = angle(a, p);
    strike(a, dt, close && a.wake > 0.84 && d < 1.95, 0.51, 18);
  }
  function replay(dt) {
    const a = patient;
    if (previous.length > 1) {
      // Match memory.js's sampling cadence, including stops and backward steps.
      const frame = (time - a.start) / 0.42,
        i = Math.floor(frame),
        k = frame - i;
      if (i < 0) return;
      if (i >= previous.length - 1) {
        a.show = false;
        a.start = time + 9;
        a.warning = 0;
        return;
      }
      const [x, z, y] = previous[i],
        [xx, zz] = previous[i + 1],
        d = Math.hypot(xx - x, zz - z);
      a.show = d < 5;
      a.angle = Number.isFinite(y) ? y + pi : Math.atan2(xx - x, zz - z);
      a.x = x + (xx - x) * k;
      a.z = z + (zz - z) * k;
      a.walk = clamp(d);
      a.phase += dt * d * 7.8;
    } else {
      // First life has no death trail. Replay a delayed copy, including turns.
      if (!trail.length || time - trail.at(-1).t > 0.2)
        trail.push({ x: p.x, z: p.z, y: yaw, t: time });
      while (trail.length > 1 && trail[1].t <= time - 12) trail.shift();
      if (time - trail[0].t < 12 || trail.length < 2) return;
      const q = trail[0],
        b = trail[1],
        k = clamp((time - 12 - q.t) / (b.t - q.t));
      const d = distance(q, b);
      a.show = d < 3 && still < 11.9;
      a.x = q.x + (b.x - q.x) * k;
      a.z = q.z + (b.z - q.z) * k;
      a.angle = q.y + pi;
      a.walk = clamp(d * 2);
      a.phase += dt * 15 * a.walk;
    }
    const d = distance(a, p);
    // A recorded route can pass exactly through the current player's head.
    // Suppress a competing replay during a chase and wait for a clear gap
    // before making that echo tangible again. Keep advancing the recording.
    if (d<4 && (safe||hidden)) a.yielding=true;
    if (d>4.6) a.yielding=false;
    if (a.yielding) a.show=false;
    if (d < 7 && !safe && !hidden && a.show && time > a.until && clear(p, a))
      warn(a, "bisik", "017 is following your trail. Step aside.");
    strike(a, dt, a.show && d < 1.23, 1.3, 12);
  }
  function search(dt) {
    const a = mother,
      night = campaignNight() === 3;
    if (!!a.east !== night) {
      a.east = night;
      a.x = night ? 186 : -21.45;
      a.z = night ? -120 : -34;
    }
    const items = run.archive?.tapes;
    const found =
      (night && run.route.step > 0) || items?.includes(0) || items?.includes(9);
    const d = distance(a, p);
    if (d > 48) {
      a.warning = 0;
      return;
    }
    const seek =
      found &&
      !hidden &&
      !safe &&
      time > a.until &&
      !field17.stance &&
      d < 32 &&
      clear(p, a);
    a.alert = clamp(a.alert + dt * (seek ? 0.63 : -0.86));
    if (seek && d < 15) warn(a, "bisik", "She knows what you carry. Crouch.");
    if (seek && d > 1.1) move(a, p, 3.74 + heat, dt);
    else if (!seek) {
      const home = night
        ? { x: 192 + 18 * Math.sin(0.13 * time), z: -120 }
        : { x: -21.45, z: -35 + 8 * Math.sin(0.13 * time) };
      move(a, home, 0.84, dt);
      if (d < 9) a.angle = angle(a, p);
      if (field17.stance && d < 8) a.until = time + 6;
    }
    strike(a, dt, seek && d < 1.78, 1.06, 15);
  }
  function disabled() {
    return (
      !actors ||
      mode !== "play" ||
      death ||
      campaignNight() === -2 ||
      bossActive() ||
      inRide() ||
      field17.cam >= 0
    );
  }
  function tick(dt) {
    if (disabled()) return;
    const delta = Math.abs(step - walked) / 2.2;
    walked = step;
    still = delta < 0.001 ? still + dt : 0;
    heat = clamp(window.memory17?.pressure || 0);
    safe =
      !!enclosure ||
      grace > 0 ||
      scare > 0 ||
      dogTimer > 0 ||
      !!dreadTarget() ||
      !!window.memory17?.quiet ||
      (active && stun <= 0 && distance(hunter, p) < 12) ||
      (Math.abs(p.x) < 9 && p.z > 54);
    for (const a of actors) {
      a.walk = clamp(a.walk - 3 * dt);
      if (!a.show || distance(p, a) > 15) continue;

      if (
        !a.seen &&
        !hidden &&
        !enclosure &&
        (a !== keeper || keeper.rise > 0.57) &&
        facing(a) > 0.81 &&
        Math.abs(pitch) < 0.66 &&
        clear(p, a)
      ) {
        a.seen = true;
        if (a.id === 2) for (const deer of herd) deer.seen = true;
        logCreature(...notes[a.id]);
        window.memory17?.sighting?.(...notes[a.id]);
      }
    }
    longVisitor(dt);
    imitate(dt, delta < 1.5 ? delta : 0);
    gather(dt);
    surfaceKeeper(dt);
    ambushLocker(dt);
    replay(dt);
    search(dt);
  }
  function pose(r, a, t) {
    const { root, body, head, legs, arms } = r;
    const sway = Math.sin(t * 1.81),
      stride = a.walk * Math.sin(a.phase);
    root.position.set(a.x, expansionY(a.x, a.z) + frontierY(a.x, a.z), a.z);
    root.rotation.y = a.angle;
    body.position.y = 0.028 * Math.abs(stride);
    const blink = reduce ? 0 : smooth((Math.sin(t * 1.313) - 0.983) / 0.017);
    r.eyes.scale.y = 1 - 0.98 * blink;
    if (r.face) {
      const speech = a.id === 1 && time < a.speaks;
      const near = distance(cam.position, a) < (compactGPU ? 4 : 6);
      r.face.detail(near);
      if (near)
        r.face.express(
          blink,
          reduce
            ? 0
            : (speech ? 6 : 1.3) * (1 + Math.sin(t * (speech ? 18 : 3))) +
                a.alert * 2,
          0,
        );
      body.rotation.y = 0.096 * stride;
      body.rotation.z = 0.024 * sway + 0.026 * stride;
      body.scale.z = 1 + 0.014 * sway;
    }
    if (r.jaw)
      r.jaw.rotation.x =
        0.07 + 0.058 * sway + smooth(a.alert) * (0.34 + 0.12 * Math.sin(t * 6));

    head.rotation.set(
      0.05 * sway,
      0.24 * Math.sin(t * 0.84),
      0.061 * Math.sin(1.22 * t),
    );
    for (let i = 0; i < legs.length; i++) {
      const sign = i === 0 || i === 3 ? 1 : -1,
        leg = legs[i];
      const lift = a.walk * Math.max(0, sign * Math.cos(a.phase));
      leg.rotation.x = sign * stride * 0.39;
      if (r.face) {
        const knee = 0.07 + lift * 0.72;
        leg.children[0].rotation.x = knee;
        leg.rotation.x -= knee * 0.44;
        // Keep the supporting foot on the ground while the other leg swings.
        leg.position.y =
          0.893 -
          body.position.y -
          0.82 * (1 - Math.cos(stride * 0.39)) +
          0.03 * lift;
      } else if (a.id === 2 || a.id === 0) {
        leg.position.y = 1.19 + 0.095 * lift - 0.081 * stride * stride;
      }
    }
    for (let i = 0; i < arms.length; i++)
      arms[i].rotation.x = stride * (i ? 0.31 : -0.31) + 0.05 * sway;
    switch (a.id) {
      case 0: {
        root.position.set(26.78, 0.11, a.z);
        root.rotation.y = -pi / 2;
        r.neck.rotation.x = -0.047 + 0.044 * sway;
        r.bend.rotation.x =
          -0.88 + 0.97 * smooth(a.alert) + 0.036 * Math.sin(t * 1.7);
        head.rotation.x = -r.bend.rotation.x + 0.07 * sway;
        head.rotation.y = Math.atan2(p.z - a.z, a.x - p.x);
        head.rotation.z = 0.39 * a.alert + 0.091 * sway;
        break;
      }
      case 1:
        r.mouth.scale.y =
          time < a.speaks
            ? 0.6 + 0.42 * Math.abs(Math.sin(t * 18))
            : 0.21 + 0.08 * sway;
        head.rotation.z = 0.37 - 0.67 * a.alert;
        arms[1].rotation.x -= a.alert * 1.31;
        break;
      case 2:
        r.neck.rotation.x =
          (1 - a.alert) * (0.61 + 0.65 * sway) - a.alert * 0.18;
        head.rotation.x = 0.21 + 0.14 * sway;
        head.rotation.z = 0.28 * a.alert;
        break;
      case 3: {
        body.position.y = -2.15 + 2.17 * smooth(a.rise) + 0.034 * sway;
        const pulse = (t * 0.76) % 1;
        r.ripple.scale.set(2.14 * pulse, 1.46 * pulse, 1);
        r.ripple.material.opacity = 0.64 * (1 - pulse);
        head.rotation.z = 0.44 + 0.1 * sway;
        for (const arm of arms) arm.rotation.x = -1.48 + 0.22 * sway;
        break;
      }
      case 4: {
        const sleep = 1 - smooth(a.wake);
        body.rotation.z = 1.49 * sleep;
        body.position.set(
          1.08 * sleep,
          0.59 * sleep + 0.04 * Math.abs(stride),
          0,
        );
        head.rotation.z = -0.37 * sleep + 0.04 * sway;
        arms[0].rotation.x -= sleep * 0.83;
        arms[1].rotation.x += sleep * 0.41;
        break;
      }
      case 5:
        head.rotation.z = -0.21;
        arms[0].rotation.x -= 0.95;
        break;
      case 6:
        head.rotation.x = 0.53 - 0.48 * a.alert + 0.105 * sway;
        head.rotation.y = 0.47 * Math.sin(t * 0.93);
        r.sling.rotation.z = 0.17 * sway;
        for (const arm of arms) arm.rotation.x = 0.12 * sway - 0.51 * a.alert;
        body.position.y += 0.032 * (1 + sway);
    }
  }
  function render(t) {
    for (const r of models) if (r) r.root.visible = false;
    if (disabled()) return;
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i];
      const range=distance(cam.position,a);
      if (!a.show || range > (low ? 19 : 26)) continue;
      if (a.id === 3 && a.pool) a.pool.visible = true;
      const r = (models[i] ??= build(a.id));
      r.root.visible = true;
      pose(r, a, t + i * 1.73);
      // Keep a face outside the near plane even when crossing a recorded
      // path. Only the visual root shifts, preserving the narrow hit area.
      const radius = a.id===0?1.44:a.id===2?1.07:.88;
      if(range<radius){
        const angle=range>.08 ? Math.atan2(a.x-cam.position.x,a.z-cam.position.z) : a.approach??yaw+pi;
        a.approach=angle;
        r.root.position.x=cam.position.x+Math.sin(angle)*radius;
        r.root.position.z=cam.position.z+Math.cos(angle)*radius;
      }
      const u=(time-(a.repelled??-5))/.68;
      const recoil=u>=0&&u<1?Math.sin(Math.sqrt(u)*pi):0;
      r.root.rotation.x=-.19*recoil;
      if(recoil>0)r.eyes.scale.y*=1-.88*recoil;
    }
  }
  // Resolve the beam once on the input frame. A quick camera turn during
  // the afterglow cannot hit something behind the original target.
  function beam(fire=false){
    if(disabled()||hidden||enclosure) return null;
    let nearest=null,range=15;
    for(const a of actors){
      if(!a.show || a.until>time || (a.id===5&&!a.seen))continue;
      const gap=distance(a,p);
      if(gap>=15||facing(a)<=.62||!clear(p,a)) continue;
      if(fire){
        a.warning=0;
        a.until=time+8;
        a.repelled=time;
      }
      if(gap<range){nearest=a;range=gap;}
    }
    if(fire && nearest)ambience.sound("snap",.53,nearest,.82);
    return nearest;
  }
  function nearby(){
    if(disabled()) return null;
    let who=null, range=23;
    for(const a of actors){
      if(!a.show || a.id===5 && !a.seen) continue;
      const d=distance(a,p);
      if(d<range){who=a;range=d;}
    }
    return who;
  }
  function prepareNearest(point){
    if(!actors)return;
    let selected=-1,range=low?19:26;
    for(let i=0;i<actors.length;i++){
      const d=distance(point,actors[i]);
      if(actors[i].show&&d<range){selected=i;range=d}
    }
    if(selected<0)return;
    if(!models[selected]){
      const r=models[selected]=build(actors[selected].id);
      r.root.visible=false;
    }
    return models[selected].root;
  }
  function firstDeer(){
    if(!buck){
      const i=actors.findIndex(a=>a.id===2);
      if(i<0)return;
      models[i]=build(2);
      models[i].root.visible=false;
    }
    return buck.root;
  }
  return { tick, render, reset, nearby, beam, firstDeer, prepareNearest };
})();
const predatorsTick = roadPredators.tick,
  predatorsRender = roadPredators.render,
  predatorsReset = roadPredators.reset;
