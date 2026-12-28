"use strict";
// All silhouettes here are in metres. +Z points back along the flashlight.
// The handle is 40 mm in diameter. Finger centres sit a pad's width outside it.
const fieldHands = (() => {
  const cloth = surface(0x35423f, 0x282321, 0.00036),
    seam = surface(0xb69260, 0x342b22, 0.00019),
    strap = surface(0x1f1c19, 0x423935, 0.00036),
    pad = surface(0x503f35, 0x38271e, 0.00032),
    skin = surface(0xb47858, 0x352722, 0.00016),
    nail = surface(0xc08e78, 0x534037, 0.00005),
    crease = surface(0x723d2a, 0x18110d, 0.00012);
  const g = instrument,
    left = groupIn(cam),
    fingers = [],
    tips = [],
    ends = [];
  const wrist = groupIn(left, -0.003, 0.002, 0.035);
  let lookUntil = 0,
    inspect = 0,
    pressAt = -5,
    wall = 0,
    lastPose = 0,
    lastYaw = 0,
    turnLag = 0;
  // Small caps occupy only a few pixels. Share a compact indexed surface.
  const capGeo = new T.SphereGeometry(1, 12, 8);
  function mass(parent, m, x, y, z, a, b, c, roll = 0) {
    const cap = piece(parent, m, capGeo);
    cap.position.set(x, y, z);
    cap.scale.set(a, b, c);
    cap.rotation.z = roll;
    return cap;
  }
  // Smooth continuous cross sections from forearm through metacarpals.
  function loft(parent, mat, rows, n = 16) {
    const pts = [],
      uv = [],
      idx = [];
    rows.forEach(([x, y, z, a, b, tilt = 0], j) => {
      for (let i = 0; i < n; i++) {
        const t = (2 * pi * i) / n,
          dx = a * Math.cos(t),
          dy = b * Math.sin(t);
        pts.push(
          x + dx * Math.cos(tilt) - dy * Math.sin(tilt),
          y + dy * Math.cos(tilt) + dx * Math.sin(tilt),
          z,
        );
        uv.push(i / n, j / (rows.length - 1));
        if (j) {
          let v = j * n + i,
            w = j * n + ((i + 1) % n);
          idx.push(v - n, w - n, v, w - n, w, v);
        }
      }
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    piece(parent, mat, geo);
  }
  const line = (parent, mat, pts, rs) =>
    sinew(parent, mat, pts, rs, Math.max(8, pts.length * 3), 10);
  function sleeve(parent, x, y, z, side) {
    const row = (u, r) => [
      x + side * u * 0.32,
      y - u * 0.33,
      z + u,
      r * 1.14,
      r,
    ];
    loft(
      parent,
      cloth,
      [
        [0, 0.028],
        [0.008, 0.034],
        [0.018, 0.033],
        [0.031, 0.037],
        [0.066, 0.041],
        [0.074, 0.036],
        [0.087, 0.045],
        [0.129, 0.049],
        [0.143, 0.043],
        [0.18, 0.051],
        [0.36, 0.062],
      ].map(([u, r]) => row(u, r)),
    );
    loft(parent, strap, [
      row(0.003, 0.034),
      row(0.005, 0.036),
      row(0.023, 0.036),
      row(0.025, 0.033),
    ]);
    loft(parent, seam, [row(0.018, 0.0362), row(0.019, 0.0362)]);
  }
  // The thumb opposes the curled fingers. Its metacarpal joins the radial
  // side of the palm and its distal pad reaches the recessed switch.
  sleeve(g, 0.043, -0.024, 0.105, 1);
  loft(g, skin, [
    [0.034, -0.009, -0.005, 0.002, 0.004],
    [0.035, -0.009, 0.002, 0.014, 0.022],
    [0.037, -0.007, 0.019, 0.017, 0.032],
    [0.037, -0.004, 0.042, 0.018, 0.035],
    [0.038, -0.003, 0.059, 0.019, 0.034],
    [0.039, -0.007, 0.077, 0.019, 0.031],
    [0.041, -0.015, 0.093, 0.021, 0.024],
    [0.043, -0.024, 0.113, 0.029, 0.021],
    [0.046, -0.029, 0.127, 0.025, 0.018],
  ]);
  loft(g, pad, [
    [0.036, -0.018, 0.003, 0.015, 0.016],
    [0.04, -0.015, 0.026, 0.019, 0.025],
    [0.041, -0.012, 0.054, 0.019, 0.026],
    [0.042, -0.013, 0.077, 0.021, 0.024],
    [0.043, -0.021, 0.102, 0.028, 0.022],
    [0.046, -0.025, 0.121, 0.032, 0.025],
  ]);
  // The hypothenar pad bridges the little finger to the ulna.
  line(
    g,
    skin,
    [
      [0.008, -0.027, 0.058],
      [0.014, -0.027, 0.073],
      [0.029, -0.021, 0.089],
      [0.041, -0.024, 0.109],
    ],
    [0.01, 0.014, 0.019, 0.023],
  );
  const thumb = groupIn(g, 0.037, 0.007, 0.077),
    thumbSkin = groupIn(thumb, -0.037, -0.007, -0.077);
  line(
    thumbSkin,
    skin,
    [
      [0.045, -0.012, 0.094],
      [0.039, 0.011, 0.077],
      [0.031, 0.026, 0.061],
      [0.021, 0.033, 0.044],
      [0.011, 0.036, 0.034],
      [0.003, 0.035, 0.018],
      [0.002, 0.034, 0.011],
    ],
    [0.017, 0.019, 0.016, 0.0135, 0.012, 0.011, 0.004],
  );
  const tn = mass(thumbSkin, nail, 0.0035, 0.045, 0.021, 0.0073, 0.0012, 0.008);
  tn.rotation.y = 0.47;
  for (const q of [0, 0.0028]) {
    line(
      thumbSkin,
      crease,
      [
        [0.006, 0.044, 0.04 + q],
        [0.015, 0.048, 0.036 + q],
        [0.023, 0.042, 0.032 + q],
      ],
      [0.0001, 0.00048, 0.0001],
    );
  }
  for (let i = 0; i < 4; i++) {
    const r = [0.0107, 0.0108, 0.0097, 0.0084][i],
      z = [0.004, 0.026, 0.047, 0.066][i],
      l = [0.012, 0.016, 0.014, 0.008][i];
    // A curved distal phalanx with a continuous nail bed, not a ball cap.
    // Keep the pad against the 20 mm radius grip along its entire arc.
    const length = l + 0.011;
    const sections = [
      [0.035, -0.017, 0.005, 1.14],
      [0.018, -0.029, 0.002, 1.06],
      [0.003, -0.031, 0, 1],
      [-0.01, -0.029, -0.003, 1.02],
      [-0.02, -0.022, -0.004, 1.04],
      [-0.027, -0.014, -0.005, 0.99],
      [-0.03, -0.006, -0.005, 0.94],
      [-0.03, length * 0.48 - 0.011, -0.004, 0.91],
      [-0.029, length * 0.75 - 0.011, -0.003, 0.95],
      [-0.027, l - 0.001, -0.002, 0.92],
      [-0.026, l + 0.002, -0.002, 0.83],
      [-0.025, l + 0.004, -0.002, 0.66],
      [-0.024, l + 0.0055, -0.002, 0.44],
      [-0.023, l + 0.006, -0.002, 0.035],
    ];
    const fingerGeo = new T.BufferGeometry(),
      v = [],
      uvs = [],
      idx = [];
    sections.forEach(([cx, cy, dz, width], j) => {
      const prev = sections[Math.max(0, j - 1)],
        next = sections[Math.min(j + 1, sections.length - 1)];
      const a = Math.atan2(next[1] - prev[1], next[0] - prev[0]);
      for (let k = 0; k < 14; k++) {
        let theta = (2 * pi * k) / 14,
          offset = Math.cos(theta) * width * r;
        v.push(
          cx + Math.sin(a) * offset,
          cy - Math.cos(a) * offset,
          z + dz + r * width * Math.sin(theta),
        );
        uvs.push(k / 14, j / sections.length);
        const n = j * 14 + k,
          m = j * 14 + ((k + 1) % 14);
        if (j) idx.push(n - 14, m - 14, n, m - 14, m, n);
      }
    });
    fingerGeo.setAttribute("position", new T.Float32BufferAttribute(v, 3));
    fingerGeo.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
    fingerGeo.setIndex(idx);
    fingerGeo.computeVertexNormals();
    piece(g, skin, fingerGeo);
    const n = mass(
      g,
      nail,
      -0.0285 - r * 0.875,
      l - 0.0035,
      z - 0.003,
      0.00135,
      r * 0.59,
      r * 0.6,
    );
    n.rotation.z = -0.24;
    line(
      g,
      crease,
      [
        [-0.032, -0.02, z - 0.009],
        [-0.037, -0.016, z - 0.006],
        [-0.038, -0.012, z + 0.001],
      ],
      [0.0001, 0.00045, 0.0001],
    );
  }
  // Left palm with a shallow transverse arch. Each finger has three pivots.
  sleeve(left, 0, -0.008, 0.061, -1);
  loft(left, skin, [
    [0.003, -0.007, -0.083, 0.026, 0.004],
    [0.002, -0.004, -0.073, 0.041, 0.013],
    [0.001, -0.002, -0.061, 0.044, 0.016],
    [0.001, -0.003, -0.036, 0.043, 0.02],
    [0.005, -0.005, -0.015, 0.041, 0.021],
    [0.004, -0.005, 0.006, 0.035, 0.019],
    [0, -0.005, 0.029, 0.032, 0.019],
    [-0.002, -0.008, 0.078, 0.033, 0.024],
  ]);
  for (let i = 0; i < 4; i++) {
    const x = [-0.03, -0.011, 0.009, 0.029][i],
      z = [-0.056, -0.069, -0.075, -0.071][i],
      l = [0.06, 0.079, 0.086, 0.078][i],
      r = [0.0081, 0.0093, 0.0099, 0.0097][i];
    const f = groupIn(left, x, -0.002, z);
    const middle = groupIn(f, 0, 0, -l * 0.47),
      end = groupIn(middle, 0, 0, -l * 0.3);
    fingers.push(f);
    tips.push(middle);
    ends.push(end);
    // Tendon ridges taper into the wrist. Slight knuckle flares retain the
    // joint silhouettes when the fingers flex or spread apart.
    line(
      left,
      skin,
      [
        [x, 0, z],
        [x * 0.81, 0.006, z * 0.63],
        [x * 0.46, 0.011, -0.009],
      ],
      [r * 1.24, r * 0.92, 0.003],
    );
    for (const [parent, span, rad] of [
      [f, l * 0.47, r],
      [middle, l * 0.3, r * 0.91],
      [end, l * 0.23, r * 0.82],
    ]) {
      loft(
        parent,
        skin,
        [
          [0, 0, -span, rad * 0.48, rad * 0.46],
          [0, 0, -span * 0.86, rad * 0.87, rad * 0.86],
          [0, 0, -span * 0.56, rad * 0.91, rad * 0.95],
          [0, 0, -span * 0.13, rad, rad],
          [0, 0, 0.002, rad * 1.04, rad],
          [0, 0, rad * 0.84, rad * 0.65, rad * 0.76],
        ],
        12,
      );
    }
    mass(end, skin, 0, -r * 0.13, -l * 0.19, r * 0.7, r * 0.65, r * 0.74);
    mass(end, nail, 0, r * 0.68, -l * 0.138, r * 0.56, 0.0013, r * 0.75);
    for (const q of [0, 0.002])
      line(
        middle,
        crease,
        [
          [-0.005, 0.006, -0.003 - q],
          [0, r * 0.91, -0.004 - q],
          [0.005, 0.006, -0.003 - q],
        ],
        [0.0001, 0.00042, 0.00012],
      );
  }
  line(
    left,
    skin,
    [
      [0.019, -0.006, 0.003],
      [0.033, -0.013, -0.023],
      [0.048, -0.014, -0.035],
      [0.059, -0.018, -0.048],
      [0.064, -0.023, -0.062],
      [0.064, -0.027, -0.072],
    ],
    [0.019, 0.018, 0.014, 0.012, 0.011, 0.006],
  );
  mass(left, skin, 0.064, -0.026, -0.069, 0.009, 0.009, 0.011);
  mass(left, nail, 0.07, -0.02, -0.067, 0.005, 0.002, 0.009, -0.72);
  loft(left, strap, [
    [0, -0.005, 0.017, 0.033, 0.022],
    [0, -0.005, 0.019, 0.035, 0.024],
    [0, -0.007, 0.049, 0.036, 0.025],
    [0, -0.007, 0.051, 0.034, 0.021],
  ]);

  // Old suture on the back of the left hand. Ratri recognizes it on Tape 03.
  line(
    left,
    crease,
    [
      [0.009, 0.014, -0.011],
      [0.012, 0.016, -0.023],
      [0.008, 0.0168, -0.037],
      [0.014, 0.015, -0.047],
    ],
    [0.00014, 0.00063, 0.00068, 0.0001],
  );
  for (let i = 0; i < 4; i++) {
    const z = -0.023 - i * 0.005;
    line(
      left,
      crease,
      [
        [0.005, 0.015, z],
        [0.01, 0.017, z - 0.001],
        [0.015, 0.015, z],
      ],
      [0.0001, 0.00036, 0.0001],
    );
  }
  // The UV-17 and compass share a strip of weathered metal. Horizontal
  // coordinates follow the barrel in millimetres, the seam runs underneath.
  const finish = texture(512, 512, (c) => {
    let state = 17;
    const rng = () =>
      (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
    c.scale(2, 2);
    c.translate(132, 0);
    function band(a, b, col) {
      c.fillStyle = col;
      c.fillRect(a, 0, b - a, 256);
    }
    band(-132, 124, "#424e51");
    band(-123, -119, "#bfa76d");
    band(-118, -113, "#191d21");
    band(-111, -66, "#b77825");
    band(-110, -68, "#d49939");
    band(-108, -106, "#422b1b");
    band(-70, -69, "#472f22");
    c.fillStyle = "#181d1c";
    c.textAlign = "center";
    c.font = "900 18px Arial";
    c.fillText("UV-17", -88, 169, 35);
    c.font = "bold 5px monospace";
    c.fillText("KALANG  /  365 nm", -88, 177, 35);
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(-108 + 7 * i, 141);
      c.lineTo(-104 + 7 * i, 141);
      c.lineTo(-100 + 7 * i, 149);
      c.lineTo(-104 + 7 * i, 149);
      c.fill();
    }
    band(-66, -63, "#1a2123");
    band(-62, -60, "#bcaf8c");
    for (let i = 0; i < 3; i++) {
      const z = -59 + 7 * i;
      band(z, z + 3, "#12191a");
      band(z + 3, z + 4, "#83908c");
    }
    band(-37, -31, "#1b2223");
    band(-31, -29, "#c39b5e");
    band(-26, 75, "#232c2d");
    // Diamond-cut rubber sleeve, polished edges and a recessed cell window.
    c.lineWidth = 0.65;
    for (let d of [-1, 1]) {
      c.strokeStyle = d > 0 ? "#465150" : "#141819";
      c.beginPath();
      for (let y = -256; y < 512; y += 8) {
        c.moveTo(-26, y);
        c.lineTo(75, y + d * 180);
      }
      c.stroke();
    }
    c.fillStyle = "#080e10";
    c.fillRect(-26, 149, 22, 21);
    band(75, 76, "#80725b");
    band(77, 85, "#141c1d");
    band(86, 89, "#c39859");
    band(90, 100, "#20282b");
    for (let i = 0; i < 48; i++) {
      c.fillStyle = "#060f13";
      c.fillRect(91, (256 * i) / 48, 8, 2);
    }
    band(101, 104, "#988e77");
    // Spare swatches for the brass case and brushed steel surround.
    band(110, 117, "#b48b50");
    band(117, 124, "#919b98");
    for (let i = 0; i < 5700; i++) {
      const x = rng() * 256 - 132,
        y = rng() * 256;
      c.fillStyle = rng() > 0.48 ? "#fff3c54c" : "#0c111584";
      c.fillRect(x, y, 0.28 + rng() * 0.84, rng() ** 4 * 3 + 0.32);
    }
    for (let i = 0; i < 190; i++) {
      const x = rng() * 239 - 132,
        y = rng() * 256;
      c.strokeStyle = rng() < 0.6 ? "#141919a6" : "#f2e3c778";
      c.lineWidth = 0.18 + 0.72 * rng();
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + rng() * 8 - 4, y + rng() * 14);
      c.stroke();
    }
    for (const x of [-111, -108, -68, -63, -53, -46, -39, 89, 102])
      for (let i = 0; i < 83; i++) {
        c.fillStyle = rng() < 0.52 ? "#d7ccad9a" : "#161f21b0";
        c.fillRect(x + rng() * 2 - 1, rng() * 256, rng() * 1.4, rng() * 4.8);
      }
  });
  finish.anisotropy = 4;
  // A cool skylight and narrow strip reflection travel across the bevels as
  // the keeper turns. No extra lights, environment pass or material per band.
  const arcLight = { value: 0 };
  const metal = new T.ShaderMaterial({
    uniforms: {
      paint: { value: finish },
      uvFlash: arcLight,
      lamp: { value: 1 },
    },
    vertexShader: `
      varying vec3 n,eye;
      varying vec2 st;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        n=normalMatrix*normal;
        eye=-p.xyz;
        st=uv;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      uniform sampler2D paint;
      uniform float uvFlash, lamp;
      varying vec3 n,eye;
      varying vec2 st;
      void main(){
        vec3 N=normalize(n),V=normalize(eye);
        vec3 R=reflect(-V,N);
        vec3 c=texture2D(paint,st).rgb;
        float rim=pow(clamp(1.-dot(N,V),0.,1.),3.);
        float sky=max(0.,dot(N,vec3(-.46,.84,.28)));
        float strip=pow(max(0.,1.-abs(R.y-.56)),12.);
        vec3 light=c*(.15+.87*sky)+vec3(.64,.86,1.)*(.066*rim+.108*strip);
        light+=vec3(.026,.012,.003)*max(0.,-R.y);
        light*=lamp;
        light+=uvFlash*vec3(.25,.14,.72)*(.05+.5*rim+.22*sky);
        gl_FragColor=vec4(light,1.);
        #include <colorspace_fragment>
      }`,
  });
  // Turn a section drawing [axial position, radius, optional paint sample]
  // into a single indexed shell. Split the normals at each machined corner.
  function turn(parent, rows, material = metal, n = 32) {
    const xyz = [],
      normals = [],
      st = [],
      indices = [];
    for (let j = 1; j < rows.length; j++) {
      const [z0, r0] = rows[j - 1],
        [z1, r1, swatch] = rows[j];
      const len = Math.hypot(z1 - z0, r1 - r0),
        s = (z1 - z0) / len,
        f = (r0 - r1) / len;
      for (let i = 0; i <= n; i++) {
        const x = Math.sin((2 * pi * i) / n),
          y = -Math.cos((2 * pi * i) / n),
          k = xyz.length / 3;
        for (let [z, r] of [rows[j - 1], rows[j]]) {
          xyz.push(0.001 * r * x, 0.001 * r * y, 0.001 * z);
          normals.push(x * s, y * s, f);
          st.push(((swatch ?? z) + 132) / 256, 1 - i / n);
        }
        if (i) indices.push(k - 2, k, k - 1, k, k + 1, k - 1);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setIndex(indices);
    geo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    geo.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(st, 2));
    return piece(parent, material, geo);
  }
  const fins = [];
  for (let z = -59; z <= -45; z += 7)
    fins.push(
      [z, 32],
      [z + 3, 32],
      [z + 3.5, 37],
      [z + 4.5, 38],
      [z + 6, 38],
      [z + 7, 37],
    );
  turn(g, [
    [-123, 0],
    [-123, 35],
    [-121, 39],
    [-118, 39],
    [-117, 36],
    [-114, 36],
    [-113, 38],
    [-111, 38],
    [-110, 37],
    [-67, 37],
    [-65, 39],
    [-62, 39],
    [-59, 37],
    ...fins,
    [-37, 30],
    [-32, 24],
    [-30, 24],
    [-28, 22],
    [-25, 20],
    [75, 20],
    [76, 21],
    [79, 21],
    [80, 19],
    [84, 19],
    [86, 22],
    [89, 22],
    [90, 23],
    [99, 23],
    [101, 22],
    [103, 21],
    [103, 18, 80],
    [102, 17, 80],
    [102, 0, 80],
  ]);
  const lens = turn(
    g,
    [
      [-118, 36.6],
      [-114, 36.6],
    ],
    new T.MeshBasicMaterial(),
  );
  const spill = glow(-0.024, 0.023, -0.12, 0xb09bff, 0.208, 0, g);
  const collar = turn(
    g,
    [
      [0, 11],
      [3, 11, 79],
      [5, 9, 114],
      [5, 7, 120],
      [4, 6, 79],
    ],
    metal,
    20,
  );
  collar.position.set(0, 0.018, 0.017);
  collar.rotation.x = -pi / 2;
  const switchLight = turn(
    g,
    [
      [4, 6],
      [6, 5],
      [6, 0],
    ],
    new T.MeshBasicMaterial(),
    20,
  );
  switchLight.position.copy(collar.position);
  switchLight.rotation.copy(collar.rotation);
  const charge = groupIn(g);
  charge.rotation.z = 0.78;
  const batteryLight = new T.MeshBasicMaterial();
  for (let i = 0; i < 4; i++) {
    const led = piece(charge, batteryLight, geometries.box);
    led.position.set(0, 0.02, -0.023 + i * 0.005);
    led.scale.set(0.008, 0.0012, 0.0033);
  }
  compact(charge);
  const battery = charge.children[0].geometry;
  // The rear cap meters the UV reserve independently of the torch batteries.
  const capArt = texture(128, 128, (c) => {
    c.fillStyle = "#10191c";
    c.fillRect(0, 0, 128, 128);
    c.translate(64, 64);
    c.lineWidth = 9;
    c.strokeStyle = "#344346";
    c.beginPath();
    c.arc(0, 0, 52, 0, 2 * pi);
    c.stroke();
    c.lineWidth = 3;
    c.strokeStyle = "#716b54";
    c.beginPath();
    c.arc(0, 0, 38, 0, 2 * pi);
    c.stroke();
    c.fillStyle = "#ecd7a5";
    c.beginPath();
    c.moveTo(7, -33);
    c.lineTo(-19, 5);
    c.lineTo(-3, 5);
    c.lineTo(-8, 33);
    c.lineTo(20, -6);
    c.lineTo(4, -6);
    c.fill();
  });
  const cap = piece(
    g,
    new T.MeshBasicMaterial({ map: capArt }),
    new T.CircleGeometry(0.0175, 32),
  );
  cap.position.z = 0.1024;
  const gauge = groupIn(g, 0, 0, 0.1028);
  const meterLight = new T.MeshBasicMaterial();
  for (let i = 0; i < 12; i++)
    piece(
      gauge,
      meterLight,
      new T.RingGeometry(
        0.0127,
        0.0159,
        4,
        1,
        pi / 2 - ((i + 1) * pi) / 6 + 0.04,
        pi / 6 - 0.08,
      ),
    );
  compact(gauge);
  const meter = gauge.children[0].geometry;
  function readouts(pulse, press) {
    const cell = run.bag.cell;
    battery.setDrawRange(0, Math.ceil(cell / 25) * 36);
    batteryLight.color.setHex(
      cell < 18 ? 0xff4a1e : cell < 35 ? 0xffac4b : 0xa6eabd,
    );
    const live = time < uvLightUntil;
    const count =
      12 - Math.ceil(T.MathUtils.clamp(cool / duty17.uv, 0, 1) * 12);
    meter.setDrawRange(0, (live ? 12 : count) * 24);
    meterLight.color.setHex(live ? 0xd8baff : cool > 0 ? 0xffb043 : 0x89ebd4);
    switchLight.material.color.setHex(
      live ? 0xd8baff : cool > 0 ? 0xff6321 : 0x89ebd4,
    );
    switchLight.position.y = 0.018 - 0.002 * press;
    const lit = run.bag.lit && !nightVision();
    metal.uniforms.lamp.value = lit ? 1 : 0.38;
    lens.material.color.setHex(live ? 0xe8deff : lit ? 0xf4d298 : 0x2f3233);
    spill.visible = live && !reduce;
    spill.material.opacity = 0.92 * pulse;
    arcLight.value = pulse;
  }

  const rose = texture(256, 256, (c) => {
    c.translate(128, 128);
    c.textAlign = "center";
    c.textBaseline = "middle";
    const ink = c.createRadialGradient(0, 0, 2, 0, 0, 124);
    ink.addColorStop(0, "#1d4343");
    ink.addColorStop(0.8, "#0c2024");
    ink.addColorStop(1, "#080f0f");
    c.fillStyle = ink;
    c.fillRect(-128, -128, 256, 256);
    c.lineWidth = 2;
    c.strokeStyle = "#668074";
    for (let r of [56, 123]) {
      c.beginPath();
      c.arc(0, 0, r, 0, 2 * pi);
      c.stroke();
    }
    for (let i = 0; i < 36; i++) {
      c.save();
      c.rotate((i * pi) / 18);
      c.fillStyle = i === 0 ? "#ff8652" : i % 3 ? "#8bb4aa" : "#f5dda2";
      if (i % 9 === 0) {
        c.font = "900 35px Arial";
        c.fillText("NESW"[i / 9], 0, -80);
        c.beginPath();
        c.moveTo(-10, -120);
        c.lineTo(10, -120);
        c.lineTo(0, -103);
        c.fill();
      } else if (i % 3 === 0) c.fillRect(-3, -120, 6, 22);
      else c.fillRect(-2, -120, 4, 10);
      c.restore();
    }
    for (let i = 0; i < 8; i++) {
      c.rotate(pi / 4);
      c.fillStyle = i % 2 ? "#817e5d" : "#46685d";
      c.beginPath();
      c.moveTo(-9, 0);
      c.lineTo(0, -(i % 2 ? 50 : 80));
      c.lineTo(9, 0);
      c.fill();
    }
  });
  wrist.scale.setScalar(0.82);
  // The bezel and glass stay fixed to the strap as the compass card rotates.
  const housing = groupIn(wrist);
  housing.rotation.x = -pi / 2;
  turn(
    housing,
    [
      [10, 0],
      [10, 33, 80],
      [13, 37, 80],
      [20, 37, 114],
      [22, 38, 120],
      [25, 38, 114],
      [26, 36, 120],
      [28, 36, 80],
      [29, 38, 114],
      [32, 38, 114],
      [34, 36, 120],
      [34, 33, 114],
      [33, 32, 80],
      [29, 31, 80],
    ],
    metal,
    44,
  );
  for (let sign of [-1, 1]) {
    const lug = piece(housing, strap, geometries.box);
    lug.position.set(0.03 * sign, 0, 0.009);
    lug.scale.set(0.012, 0.03, 0.015);
    const crown = turn(
      housing,
      [
        [34, 6],
        [39, 6, 114],
        [40, 4, 120],
        [40, 0, 80],
      ],
      metal,
      12,
    );
    crown.rotation.x = (sign * pi) / 2;
    crown.position.z = 0.021;
  }
  const dial = piece(
    housing,
    new T.MeshBasicMaterial({ map: rose }),
    new T.CircleGeometry(0.032, 44),
  );
  dial.position.z = 0.0295;
  const needle = groupIn(housing, 0, 0, 0.0305);
  const pointer = new T.MeshBasicMaterial();
  for (const side of [1, -1]) {
    const arrow = piece(
      needle,
      side === 1 ? pointer : new T.MeshBasicMaterial({ color: 0xe0c493 }),
      new T.ConeGeometry(0.0058, side === 1 ? 0.027 : 0.017, 4),
    );
    arrow.position.y = side === 1 ? 0.0135 : -0.0085;
    arrow.rotation.z = side === 1 ? 0 : pi;
    arrow.scale.z = 0.11;
  }
  turn(
    housing,
    [
      [31, 5],
      [32, 5, 120],
      [33, 4, 114],
      [33, 2, 114],
      [33, 0, 80],
    ],
    metal,
    16,
  );
  // Spring clip at three o'clock. The rolled edge and rivet use the
  // bezel's brass swatch and merge into the same draw as the case.
  const clampPin=turn(housing,[[16,0],[16,6,80],[26,6,114],[29,5,120],
    [30,3,114],[31,2,80],[31,0,114]],metal,12);
  clampPin.position.set(.041,.006,0);
  const keeperBar=turn(housing,[[-15,0],[-15,1.8,114],[-12,2.2,120],[12,2.2,114],
    [15,1.8,120],[15,0,80]],metal,8);
  keeperBar.position.set(.039,.006,.027);
  keeperBar.rotation.x=-1.35;
  compact(housing);
  const glass = texture(128, 128, (c) => {
    const reflection = c.createLinearGradient(27, 0, 87, 128);
    for (let [t, alpha] of [
      [0, 0.44],
      [0.23, 0.1],
      [0.24, 0.25],
      [0.28, 0.04],
      [0.32, 0.1],
      [0.33, 0],
      [0.84, 0],
      [1, 0.28],
    ])
      reflection.addColorStop(t, "rgba(174,224,239," + alpha + ")");
    c.fillStyle = reflection;
    c.fillRect(0, 0, 128, 128);
  });
  const crystal = piece(
    housing,
    new T.MeshBasicMaterial({
      map: glass,
      transparent: true,
      depthWrite: false,
    }),
    new T.CircleGeometry(0.0318, 36),
  );
  crystal.position.z = 0.0335;
  for (const f of [...tips, ...ends]) compact(f);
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
        const flesh = o.material === skin || o.material === nail;
        const m = (o.material = o.material.clone());

        m.specular.multiplyScalar(flesh ? 0.08 : 0.17);
        m.emissive.copy(m.color).multiplyScalar(flesh ? 0.21 : 0.12);
        m.onBeforeCompile = (s) =>
          (s.fragmentShader = s.fragmentShader.replace(
            "#include <opaque_fragment>",
            "outgoingLight=outgoingLight/(1.0+2.8*length(outgoingLight)); outgoingLight=mix(outgoingLight,diffuseColor.rgb*.38,clamp(length(outgoingLight)*2.6,0.,.86)); outgoingLight*=.32+.52*max(0.,dot(normal,vec3(-.48,.79,.35)))+.18*pow(1.-abs(normal.z),3.);\n#include <opaque_fragment>",
          ));
      }
    });
  const watchRotation = new T.Quaternion();
  const elbowAxis = new T.Vector3(0, 0, 1);
  const raised = new T.Quaternion().setFromAxisAngle(
    new T.Vector3(1, 0, 0),
    1.11,
  );
  left.visible = false;
  function pose(t, h, w, s, stride, touchWidth) {
    const upright = cam.aspect <= 1,
      u = reduce ? 0 : Math.sin(t * 2.2) * 0.003,
      fast = gait17.run;
    const pulse = T.MathUtils.clamp((uvLightUntil - time) * 4, 0, 1);
    const recoil = reduce ? 0 : Math.sin(pi * pulse * 0.81) * pulse;
    const wave=escort17.wave;
    const reach = reduce
      ? 0
      : Math.sin(Math.min(1, Math.max(0, (time - handTime) / 0.65)) * pi);
    left.visible = g.visible && pitch > -1.1;
    const aim = time < lookUntil && left.visible && reach < 0.01 ? 1 : 0;
    const dt = Math.min(0.08, Math.max(1 / 120, t - lastPose));
    // A short, damped follow-through when turning. Ignore respawn or camera cuts.
    const deltaYaw = yaw - lastYaw;
    turnLag =
      reduce || t - lastPose > 0.2 || Math.abs(deltaYaw) > 0.5
        ? 0
        : T.MathUtils.clamp(
            turnLag * Math.exp(-12 * dt) + deltaYaw * 0.21,
            -0.058,
            0.058,
          );
    lastPose = t;
    lastYaw = yaw;
    inspect += (aim - inspect) * (reduce ? 1 : 1 - Math.exp(-15 * dt));
    // Pull the light back and lift its nose instead of passing through a wall.
    const nearWall =
      !reduce &&
      !inRide() &&
      !hidden &&
      blocked(
        p.x - 0.47 * Math.sin(yaw),
        p.z - 0.47 * Math.cos(yaw),
        0.14,
        true,
      );
    wall += (Number(nearWall) - wall) * (1 - Math.exp(-12 * dt));
    const rest =
      upright && mobile
        ? T.MathUtils.clamp(0.83 - 350 / innerHeight, 0.256, 0.5)
        : 0.616;
    const amount =
      Math.min(1, s * 1.07) * (1 + inspect * (upright ? 0.18 : 0.31));
    left.scale.setScalar(amount);
    left.position.set(
      -Math.min(w * 0.52, 0.251, touchWidth * 0.94) * (1 - inspect * 0.68) +
        stride * 0.01 +
        Math.min(0.085, w * 0.235) * reach,
      -h * T.MathUtils.lerp(rest, upright ? 0.204 : 0.32, inspect) +
        u +
        stride * 0.014 -
        recoil * 0.042 +
        h * 0.31 * reach,
      -0.4 - 0.068 * reach - stride*(.008+.023*fast)*(1-inspect),
    );
    left.rotation.set(
      0.128 + reach * 0.12 + fast * 0.27 + u * 4 + 0.1 * inspect,
      -0.42 - stride * 0.05 - 0.73 * inspect,
      -0.18 + stride * 0.045 - 0.46 * inspect,
    );
    left.rotateOnWorldAxis(elbowAxis, inspect * (upright ? 0.12 : 0.26));
    // Keep the case seated on the strap as the forearm turns.
    wrist.position.set(-0.003, 0.005 + 0.003 * inspect, 0.035);
    wrist.rotation.set(0.22, 0, 0);
    wrist.quaternion.slerp(
      watchRotation.copy(left.quaternion).invert().multiply(raised),
      inspect,
    );
    const q = inspect > 0.02 ? routeWatch17.aim||objective()[0] : null;
    routeWatch17.pose(housing,amount,w,inspect);
    dial.rotation.z = -yaw;
    needle.rotation.z = -yaw + (q ? Math.atan2(p.x - q.x, p.z - q.z) : 0);
    pointer.color.setHex(q ? 0x95ffe1 : 0xff622c);
    crystal.rotation.z = -0.22 + inspect * 0.42 + stride * 0.18;
    const close =
      enclosure
        ? rollCall17.threat(enclosure)?distance(p, enclosure.mob):100
        : active
          ? distance(p, hunter)
          : 100;
    const fear = reduce ? 0 : Math.max(0, 1 - close / 13);
    const twitch = fear * (Math.sin(t * 22.6) + 0.5 * Math.sin(t * 31.7));
    const grasp = reduce||wave>.01
      ? 0
      : Math.max(0, Math.sin(((time - handTime - 0.23) * pi) / 0.43)) *
        (time - handTime < 0.66 && time >= handTime ? 1 : 0);
    // Lift the open hand from the elbow, then turn the palm away in greeting.
    left.position.y += twitch * 0.0025 + wave*h*.28;
    left.position.x += wave*.029*Math.sin((time-handTime)*11);
    left.rotation.x += wave*.7;
    left.rotation.z -= wave*.23;
    left.rotation.z += twitch * 0.023 + grasp * 0.19;
    g.position.y += u * 0.36;
    const tap = reduce
      ? 0
      : Math.sin(pi * T.MathUtils.clamp((time - pressAt) / 0.24, 0, 1));
    const press = Math.max(tap, recoil);
    readouts(pulse, press);
    thumb.rotation.x = -0.065 * press + 0.028 * grasp;
    g.rotation.y += 0.07 * tap;
    g.rotation.z += 0.13 * tap;
    g.rotation.z += twitch * 0.011 + turnLag * 0.58;
    g.rotation.y -= turnLag;
    g.position.x += turnLag * 0.088;
    fingers.forEach((f, i) => {
      f.rotation.x = -0.48 + i * 0.105 - fast * 0.32 + u * 6 - recoil * 0.36;
      const extension = reach * (i === 3 ? 0.59 : 0.42) + .193*wave;
      f.rotation.x += extension - grasp * (0.81 - 0.08 * i) - fear * 0.1;
      f.rotation.y = (1.5 - i) * (0.09 + 0.05 * reach - 0.08 * grasp);
      tips[i].rotation.x =
        -(
          0.72 -
          i * 0.135 +
          0.37 * fast +
          0.59 * grasp +
          0.32 * recoil +
          0.19 * fear
        ) +
        extension * 0.76 +
        twitch * 0.024;
      ends[i].rotation.x = Math.min(0, tips[i].rotation.x * 0.64);
    });
    // Angle the torch below the left thumb when checking the compass.
    g.rotation.x += recoil * 0.21 - reach * 0.23 - fast * 0.11 - inspect * 0.16;
    g.position.z += recoil * .016 + stride*(.006+.016*fast)*(1-inspect);
    g.rotation.y -= reach * 0.13;
    g.position.y -= reach * 0.026;
    g.position.z += 0.026 * wall - fast * 0.025;
    g.rotation.x += 0.53 * wall;
    g.rotation.y += 0.18 * wall;
    left.position.z += 0.03 * wall;
    left.rotation.x += 0.27 * wall;
    g.rotation.z -= 0.06 * inspect;
    g.position.y-=h*.27*inspect;
    g.rotation.x-=.26*inspect;
    if(time>=uvLightUntil)torch.target.position.y-=2.9*inspect;
    // Keep fatigue cosmetic. It should never deflect the UV hit test.
    const fatigue=reduce?0:gait17.strain*(1-senses17.focus*.82);
    const tremor=fatigue*(.63*Math.sin(t*27.1)+.37*Math.sin(t*44.7));
    const exhale=fatigue*Math.sin(gait17.air*pi*2);
    g.rotation.x+=.019*exhale+.013*tremor-.061*gait17.stop;
    g.rotation.y+=.015*tremor-.31*gait17.bank;
    g.position.y+=.006*exhale-.009*gait17.stop;
    left.position.y+=.004*exhale-.007*gait17.stop;
    torch.target.position.x+=.073*tremor;
    torch.target.position.y+=.088*exhale+.056*tremor;
  }
  function inspectDial() {
    if (mode !== "play" || death || hidden || field17.cam >= 0 || inRide())
      return;
    lookUntil=time<lookUntil?0:time+5.8;

  }
  $("check17").onclick=inspectDial;
  $("zone").onclick = inspectDial;
  return {
    left,
    pose,
    inspectDial,
    answerWave(wave){
      left.visible=wave>.01&&config.view!=="minimal";
      routeWatch17.hideSlip();
      if(!left.visible)return;
      const h=.4*Math.tan(cam.fov*pi/360);
      const w=h*cam.aspect;
      const scale=Math.min(.98,w*3.95,h*3.4);
      left.scale.setScalar(scale);
      left.position.set(-Math.min(.22,w*.75),h*(-1.42+.98*wave),-.4);
      left.rotation.set(.94,-.44,.11+.22*Math.sin(wave*pi));
      wrist.rotation.set(.22,0,0);
      fingers.forEach((f,i)=>{
        f.rotation.set(.018,(1.5-i)*.13,0);
        tips[i].rotation.x=-.085;
        ends[i].rotation.x=-.07;
      });
    },
    get reading(){return time<lookUntil && mode==="play" && !hidden && !inRide() && field17.cam<0},
    lower(){lookUntil=0;inspect=Math.min(inspect,.04);},
    press() {
      pressAt = time;
    },
    reset() {
      routeWatch17.reset();
      lookUntil = inspect = wall = lastPose = turnLag = 0;
      lastYaw = yaw;
      pressAt = -5;
    },
  };
})();
