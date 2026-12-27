"use strict";
// Paint vascular, torn and stained regions once at load. Fixed local seed keeps city layout stable.
function socketDetail(ctx, tile, side, dot) {
  const injured = (side === 1) === (tile === 1 || tile === 4);
  const x = 256 + side * (tile < 2 ? 92 : 103), y = tile ? 148 : 168;
  const h = injured ? 8.2 : 13;
  const angle = side * .1;
  dot(x, y, 28, h+5, "#210f12c0", angle);
  dot(x, y, 22, h, injured ? "#83584c" : "#b7b7a0", angle);
  dot(x, y, 11, h*.87, "#4b5448", angle);
  dot(x, y, 7, h*.69, "#272922");
  // Broken vessels carried into the sclera, drying blood along the lower lid.
  for (let i=0; i<17; i++) {
    const u=(i-8)/8, curve=Math.sqrt(1-u*u);
    dot(x+21*u,y+u*side*2+curve*h,2.9,1.2,"#742320aa",-u*.46);
    dot(x+19*u,y+u*side*2-curve*h,3.4,2.6,"#230f13b9",u*.52);
    if (i%3===0) dot(x+20*u,y+u*side*2+curve*(h+2),1.5,.68,"#e9c6a2ae");
  }
  if (injured) {
    for (let i=0;i<28;i++) dot(x+side*(17+i*.43+1.8*Math.sin(i*.42)),y+4+i*1.6,2.2-i*.055,2.4,"#4a0c11a5");
  }
}
function pathology(ctx) {
  let seed = 3421;
  const unit = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = (a, b) => a + unit() * (b - a);
  function dot(x, y, r, h, color, rot = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, r, h, rot, 0, 2 * Math.PI);
    ctx.fill();
  }
  function trail(x, y, ang, len, width, color) {
    for (let j = 0; j < len; j++) {
      x += Math.sin(ang) * 3;
      y += Math.cos(ang) * 3;
      ang += pick(-0.41, 0.41);
      dot(x, y, width * (1 - j / len), 2.4, color, -ang);
    }
  }
  function tear(x, y, r, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    for (let k = 0; k < 95; k++) {
      let a = pick(0, Math.PI * 2),
        d = unit() ** 1.6;
      dot(
        Math.sin(a) * r * d * 1.36,
        Math.cos(a) * r * d * 0.69,
        pick(1, 0.23 * r),
        pick(0.5, 0.11 * r),
        k % 2 ? "#37061055" : "#6e0f124d",
        pick(-0.5, 0.5),
      );
    }
    for (let j = 0; j < 34; j++) {
      let t = j / 34;
      dot(
        (t - 0.5) * r * 1.8,
        Math.sin(j) * 2 + Math.sin(t * 10) * 0.05 * r,
        r * 0.082,
        Math.sin(Math.PI * t) * r * pick(0.07, 0.26) + 1,
        "#1b090b",
      );
      if (j % 2 === 0) dot((t - 0.5) * r * 1.8, Math.sin(t * 8) * 3, r * 0.022, r * 0.1, "#8e241e", 0.41);
    }
    ctx.restore();
  }
  for (let tile = 0; tile < 8; tile++) {
    ctx.save();
    ctx.translate((tile % 4) * 512, Math.floor(tile / 4) * 512);
    ctx.beginPath();
    ctx.rect(0, 0, 512, 512);
    ctx.clip();
    if (tile % 4 < 2) {
      // Sockets, tiny bruised vessels, broken gums. Vertex weights keep the lip seam on the mandible.
      const eyeY = tile === 0 ? 176 : 156;
      for (let s of [-1, 1]) {
        const x = 256 + s * (tile < 2 ? 83 : 96);
        for (let j = 0; j < 17; j++)
          trail(x, eyeY, s * pick(0.4, 2.8), pick(18, 49), pick(1.2, 3.6), "#300b1569");
        for (let k = 8; k > 0; k--) dot(x, eyeY, 33 + 4 * k, 16 + k * 3, "#16061227", s * 0.23);
        if ((s === 1) === (tile === 1 || tile === 4)) {
          for (let j = 0; j < 9; j++)
            trail(x + pick(-22, 22), eyeY + 13, pick(-0.3, 0.25), pick(13, 54), pick(2, 5), "#44041170");
          tear(x + s * 38, eyeY + 91, 43, -s * 0.84);
        }
        socketDetail(ctx, tile, s, dot);
      }
      tear(tile % 2 ? 335 : 175, 68, 49, tile % 2 ? -0.55 : 0.52);
      for (let j = 0; j < 170; j++) {
        let x = pick(-106, 106),
          y = pick(310, 510);
        if (Math.abs(x) > 68 + unit() * 43 && y > 399) continue;
        dot(256 + x, y, pick(0.7, 7), pick(1, 12), "#53040958", pick(-0.32, 0.43));
      }
      for (let k = 0; k < 17; k++)
        trail(
          256 + pick(-68, 68),
          pick(352, 411),
          pick(-0.45, 0.45),
          pick(15, 42),
          pick(2, 8),
          "#5b0f0da6",
        );
      for (let i = 12; i >= 0; i--)
        dot(256, 367, 69 + i * 2, 42 + i * 2.6, i < 3 ? "#140609" : "#35040a40", -0.05);
    } else {
      let shirt = tile < 4;
      for (let j = 0; j < (shirt ? 4 : 2); j++) {
        let x = pick(107, 405),
          y = pick(72, 430);
        if (j === 0 && shirt) {
          x = 256;
          y = 68;
        }
        for (let i = 0; i < 32; i++)
          trail(x + pick(-36, 36), y, pick(-0.38, 0.38), pick(7, 62), pick(2, 7), "#52101253");
        tear(x, y, shirt ? pick(52, 91) : 47, pick(-0.95, 0.75));
      }
      for (let i = 0; i < 360; i++)
        dot(unit() * 512, unit() * 512, pick(0.28, 2.6), pick(0.35, 4.8), "#51070789", -0.36);
    }
    ctx.restore();
  }
}

// A shared 64px mask keeps small high-speed droplets round even at arm's length.
function impactMask() {
  return texture(64, 64, (c) => {
    const haze = c.createRadialGradient(32, 32, 2, 32, 32, 31);
    haze.addColorStop(0, "#fff");
    haze.addColorStop(0.32, "#ffffffee");
    haze.addColorStop(0.6, "#ffffff4a");
    haze.addColorStop(1, "#ffffff00");
    c.fillStyle = haze;
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = "#ffffffe7";
    for (let i = 0; i < 29; i++) {
      const a = i * 2.399,
        r = 5 + i * 0.84;
      c.beginPath();
      c.arc(32 + Math.sin(a) * r, 32 + Math.cos(a) * r, 1 + (1 - i / 30) * 2.6, 0, 2 * PI);
      c.fill();
    }
  });
}

// Attach silhouettes directly to the bind-pose geometry. All markings share the
// atlas and skin weights, including the throat and wrists during attacks.
function strainAnatomy(kind, loft, spike, joints, arms, neck, jaw, spine, hip, low, far) {
  const skin = 7,
    cloth = 6;
  const organ = (bone, x, y, z, w, h, d, tint) => {
    loft(
      bone,
      skin,
      tint,
      [
        [y - h, 0.004, 0.004, z, x],
        [y - h * 0.55, w * 0.82, d * 0.88, z, x],
        [y, w, d, z, x],
        [y + h * 0.73, w * 0.71, d * 0.69, z, x],
        [y + h, 0.003, 0.003, z, x],
      ],
      low ? 5 : 8,
      "",
      0.106,
    );
  };
  if (kind === "sarang") {
    // Roots splay out onto the road, bright egg sacs run along the shoulder.
    for (let i = 0; i < (far ? 6 : low ? 10 : 16); i++) {
      const a = i * 2.4,
        x = Math.sin(a),
        z = Math.cos(a);
      const reach = 0.64 + 0.19 * Math.cos(i * 5);
      spike(
        hip,
        x * 0.084,
        0.89,
        z * 0.082,
        x * reach,
        0.014,
        z * reach,
        0.105,
        i % 3 ? 0x79262b : 0xb06845,
      );
      if (!far)
        spike(
          hip,
          x * 0.095,
          0.711,
          z * 0.091,
          x * reach * 1.33,
          0.012,
          z * reach * 1.33,
          0.044,
          0xdbc5a2,
        );
    }
    for (let i = 0; i < (low ? 8 : 18); i++) {
      const a = 2.41 * i,
        r = 0.102 + 0.053 * Math.sin(i * 3.68);
      const y = 1.17 + 0.285 * Math.sin(i * 1.45);
      organ(
        spine,
        Math.sin(a) * 0.28,
        y,
        Math.cos(a) * 0.199,
        r,
        r * 1.44,
        r,
        i % 3 ? 0xb83728 : 0xf0bf3b,
      );
    }
  }
  if (kind === "pengintai") {
    // Tar-dark hood. The torn edge droops from the nape down one shoulder.
    loft(
      neck,
      cloth,
      0x182b31,
      [
        [1.775, 0.159, 0.158, 0.042],
        [1.83, 0.144, 0.16, 0.066],
        [1.901, 0.112, 0.118, 0.079],
        [1.958, 0.013, 0.022, 0.033],
      ],
      low ? 8 : 15,
      "rag",
    );
    for (let i = 0; i < (low ? 6 : 14); i++) {
      const a = 1.03 + (4.22 * i) / (low ? 5 : 13);
      spike(
        neck,
        0.124 * Math.sin(a),
        1.819,
        0.078 + 0.123 * Math.cos(a),
        0.202 * Math.sin(a),
        1.35 + 0.21 * Math.cos(i * 2.4),
        0.029 + 0.199 * Math.cos(a),
        0.052,
        0x1a2528,
        cloth,
      );
    }
  }
  if (kind === "buta") {
    // Blood-stained hospital wraps and two trailing ties cover the eye sockets.
    for (let j = 0; j < 3; j++) {
      const y = 1.712 + 0.029 * j;
      loft(
        neck,
        cloth,
        j === 1 ? 0x8e4840 : 0xf8e1c8,
        [
          [y, 0.146, 0.163, 0.093, 0.005 * j],
          [y + 0.038, 0.146, 0.162, 0.092, -0.003 * j],
        ],
        low ? 8 : 18,
        "rag",
        0.031,
      );
    }
    for (const s of [-1, 1]) {
      spike(
        neck,
        -0.109,
        1.737,
        -0.02,
        -0.226,
        1.433 + s * 0.072,
        -0.119 + 0.056 * s,
        0.044,
        0xe4bc94,
        cloth,
      );
      for (let i = 0; i < 3; i++)
        spike(
          neck,
          s * 0.108,
          1.69,
          0.06,
          s * (0.2 + i * 0.027),
          1.641 + i * 0.107,
          -0.029,
          0.039,
          i ? 0xbe6242 : 0x7c1621,
        );
    }
  }
  if (kind === "peniru") {
    organ(neck, 0, 1.53, 0.157, 0.107, 0.097, 0.103, 0xad2933);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const y = 1.46 + 0.034 * i;
        spike(neck, 0.123 * s, y, 0.114, 0.016 * s, y - 0.062, 0.287, 0.023, 0xe2cbb4);
      }
      spike(jaw, 0.062 * s, 1.604, 0.196, 0.093 * s, 1.389, 0.266, 0.025, 0x982337);
    }
    // Remnants of the medical collar, lit by the player's torch.
    loft(
      spine,
      cloth,
      0x69c0b1,
      [
        [1.386, 0.284, 0.175, 0.022],
        [1.472, 0.237, 0.18, 0.032],
        [1.516, 0.123, 0.098, 0.042],
      ],
      low ? 7 : 13,
      "rag",
    );
  }
  if (kind === "pemanjat" || kind === "pemburu") {
    const heavy = kind === "pemburu";
    for (let i = 0; i < 2; i++) {
      const [arm, elbow, wrist] = arms[i],
        x = joints[wrist].x,
        s = i ? 1 : -1;
      for (let j = -1; j <= 1; j++) {
        const dx = x + 0.045 * j;
        spike(
          wrist,
          dx,
          0.731,
          0.045,
          dx + j * 0.043,
          0.512 - 0.058 * (j === 0),
          0.179,
          0.026,
          heavy ? 0xc28c65 : 0xe0d499,
        );
        spike(elbow, x, 0.933 + 0.083 * j, 0, x + 0.12 * s, 1.08 + 0.067 * j, -0.098, 0.04, 0x8a5640);
      }
      if (!heavy) {
        organ(arm, x - 0.055 * s, 1.43, 0.053, 0.092, 0.124, 0.109, 0x752c27);
        spike(arm, x - 0.04 * s, 1.41, 0, x + 0.14 * s, 1.69, -0.081, 0.044, 0xd1bc9e);
      } else {
        organ(spine, 0.245 * s, 1.39, -0.032, 0.194, 0.206, 0.199, 0x493c36);
        for (let j = 0; j < 4; j++)
          spike(
            spine,
            0.241 * s,
            1.42,
            -0.09,
            0.51 * s,
            1.81 - j * 0.129,
            0.086 - j * 0.069,
            0.063,
            0xc5a683,
          );
      }
    }
    if (heavy) {
      loft(
        neck,
        cloth,
        0x332d27,
        [
          [1.782, 0.181, 0.196, 0.105],
          [1.815, 0.181, 0.196, 0.105],
          [1.832, 0.157, 0.155, 0.085],
          [1.923, 0.113, 0.131, 0.058],
          [1.949, 0.013, 0.017, 0.065],
        ],
        low ? 9 : 14,
        "rag",
      );
      loft(
        spine,
        cloth,
        0x632d25,
        [
          [0.952, 0.237, 0.172, 0.006],
          [1.19, 0.298, 0.233, 0.026],
          [1.413, 0.344, 0.212, 0.031],
          [1.496, 0.288, 0.193, 0.042],
        ],
        low ? 9 : 15,
        "rag",
      );
      for (let i = 0; i < 2; i++)
        loft(
          spine,
          skin,
          0xe8b354,
          [
            [1.12 + i * 0.19, 0.339, 0.244, 0.029],
            [1.15 + i * 0.19, 0.344, 0.248, 0.03],
          ],
          low ? 9 : 14,
        );
    }
  }
}

function infectedHair(loft, neck, low, runner, look) {
  const cloth = 6;
  loft(
    neck,
    cloth,
    0x3a3029,
    [
      [1.817, 0.118, 0.13, 0.082],
      [1.845, 0.115, 0.127, 0.078],
      [1.876, 0.093, 0.105, 0.068],
      [1.9, 0.056, 0.083, 0.059],
      [1.907, 0.002, 0.003, 0.055],
    ],
    low ? 10 : 22,
    "scalp",
    0.09,
  );
  const amount = low ? 8 : mobile ? 14 : runner ? 28 : 20;
  for (let i = 0; i < amount; i++) {
    const a = 0.68 + ((i * 2.39996) % 4.94),
      x = Math.sin(a),
      z = Math.cos(a);
    const f = 0.5 + 0.5 * Math.sin(i * 18.514 + look * 4.3),
      length = runner ? 0.16 + 0.29 * f : 0.054 + 0.145 * f;
    const tx = .128*x, tz = .083 + .145*z;
    const comb = Math.sin(i * 3.71 + look), wave = .014*Math.cos(1.36*i + look);
    const taper = .71 + .29*comb;
    const rows = [
      [1.837 - length, .0006, .001, tz + .036*f, tx*(.92 + .16*f) + wave],
      [1.83 - .59*length, .008*taper, .006*taper, tz + .02*f + wave*.4, tx*1.07 - wave*.31],
      [1.824 - .2*length, .011*taper, .012, tz, tx + wave*.49],
      [1.848 + wave*.38, .017, .017, .084 + .123*z, .108*x],
      [1.88, .004, .006, .069 + .081*z, .072*x],
    ];
    loft(
      neck,
      cloth,
      i % 4 ? 0x40332e : 0x55443d,
      low ? [rows[0], rows[2], rows[3]] : rows,
      low ? 3 : 4,
      "locks",
      0.11,
    );
  }
  if (!low)
    for (let i = 0; i < 15; i++) {
      if (mobile && i % 2 === 0) continue;
      const dir = runner ? -1 : 1, part = -.047*dir;
      const x = (i-7)*.0127 + .004*Math.sin(3.18*look+i*2.2);
      const z = .225 - x*x*5.3;
      const tuft = .5+.5*Math.cos(i*1.12+.71*look);
      const thin = .64+.31*Math.cos(i*4.62+look);
      const length = .008 + (runner ? .095 : .051) * tuft * (.72+.28*Math.sin(i*7));
      const fall = (x<part ? -1 : 1)*(.007+.023*tuft+.006*Math.cos(i*1.5));
      loft(
        neck,
        cloth,
        i % 3 ? 0x352827 : 0x58443c,
        [
          [1.824-length,.0005+.0014*tuft,.0008,z+.012,x+fall],
          [1.821-length*.52,.006*thin,.003,z+.009,x+.55*fall],
          [1.842-length*.19,.011*thin,.006,z-.007,x+.11*fall],
          [1.871-.008*tuft,.011,.009,z-.039,x*.79+part*.21],
          [1.89+.009*tuft,.004,.005,.125,x*.23+part*.77],
        ],
        4,
        "locks",
      );
    }
}
// Civilian silhouettes survive the outbreak. Torn office lanyard, scrubs and work vest.
function outbreakWardrobe(type, loft, spike, spine, hip, arms, width, low) {
  const gear = 6,
    hide = 7,
    worker = type === 2,
    nurse = type === 1;
  const trim = worker ? 0xf0ac38 : nurse ? 0x9cced1 : 0xbbb1a4;
  const belt = worker ? 0.227 : 0.19;
  loft(
    hip,
    gear,
    0x5c5146,
    [
      [0.935, belt, 0.143],
      [0.956, belt + 0.008, 0.152],
      [0.987, belt, 0.144],
    ],
    low ? 8 : 14,
  );
  loft(
    hip,
    hide,
    0xbbab82,
    [
      [0.943, 0.041, 0.012, 0.154],
      [0.976, 0.042, 0.012, 0.154],
    ],
    6,
  );
  for (let s of [-1, 1]) {
    const x = s * width;
    loft(
      spine,
      gear,
      trim,
      [
        [1.36, 0.006, 0.004, 0.172, 0.081 * x],
        [1.424, 0.046, 0.013, 0.141, 0.054 * x],
        [1.493, 0.037, 0.026, 0.114, 0.093 * x],
        [1.525, 0.012, 0.025, 0.079, 0.068 * x],
      ],
      low ? 4 : 7,
    );
    const arm = arms[s < 0 ? 0 : 1][0],
      ax = 0.229 * x + 0.033 * s;
    if (type > 0)
      loft(
        arm,
        hide,
        worker ? 0xffea9c : 0xb5d7db,
        [
          [1.273, worker ? 0.131 : 0.096, 0.119, 0, ax],
          [1.32, worker ? 0.129 : 0.093, 0.114, 0.01, ax - 0.009 * s],
        ],
        low ? 6 : 10,
      );
    if (worker) {
      loft(
        spine,
        gear,
        0xe99846,
        [
          [1.018, 0.075, 0.048, 0.086, x * 0.102],
          [1.193, 0.078, 0.065, 0.086, x * 0.105],
          [1.374, 0.102, 0.073, 0.084, x * 0.121],
          [1.474, 0.079, 0.061, 0.052, x * 0.134],
          [1.524, 0.034, 0.021, 0.003, x * 0.112],
        ],
        8,
        "rag",
      );
      loft(
        spine,
        hide,
        0xffed9a,
        [
          [1.052, 0.02, 0.011, 0.145, x * 0.119],
          [1.228, 0.021, 0.017, 0.152, x * 0.126],
          [1.382, 0.025, 0.018, 0.16, x * 0.127],
          [1.48, 0.022, 0.022, 0.11, x * 0.134],
        ],
        6,
      );
    } else if (!low) {
      loft(
        spine,
        gear,
        0x343538,
        [
          [1.214, 0.007, 0.009, 0.163, 0.025 * x],
          [1.317, 0.009, 0.008, 0.178, 0.057 * x],
          [1.405, 0.008, 0.007, 0.164, 0.099 * x],
          [1.483, 0.008, 0.01, 0.109, 0.131 * x],
        ],
        5,
      );
    }
  }
  if (worker)
    loft(
      spine,
      hide,
      0xffe399,
      [
        [1.16, 0.252, 0.176],
        [1.207, 0.257, 0.177],
      ],
      12,
    );
  else {
    loft(
      spine,
      hide,
      0xe3dccc,
      [
        [1.127, 0.04, 0.007, 0.166, 0.013],
        [1.22, 0.042, 0.008, 0.17, 0],
      ],
      6,
    );
    loft(
      spine,
      gear,
      nurse ? 0x13757e : 0x353c43,
      [
        [1.19, 0.042, 0.01, 0.173, 0.004],
        [1.22, 0.042, 0.01, 0.174],
      ],
      6,
    );
    if (!low)
      for (let j = 0; j < 3; j++)
        loft(
          spine,
          gear,
          0x433d39,
          [
            [1.143 + j * 0.012, 0.025, 0.002, 0.177, 0.009],
            [1.147 + j * 0.012, 0.026, 0.003, 0.177, 0.009],
          ],
          5,
        );
  }
  if (!low)
    for (let j = 0; j < 8; j++) {
      const a = j * 2.4;
      spike(
        hip,
        Math.sin(a) * belt,
        0.957,
        0.126 * Math.cos(a),
        Math.sin(a) * belt * 1.1,
        0.83 + 0.052 * Math.sin(j * 1.68),
        0.13 * Math.cos(a),
        0.023,
        trim,
        gear,
      );
    }
}
