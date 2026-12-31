// Efek Domino. All props, hands, eyes and camera cues stay on the same action clock.
const dusk = GG.look === "senja",
  festive = GG.look === "festival";
function pawPrint(x, y, s, color = paper, edge = ink) {
  at(x, y, 0, s);
  pen("M-15 10Q-19 4 -10 -2Q0 -13 9 -3Q20 6 15 12Q10 17 1 13Q-12 18 -15 10Z", color, 2, edge);
  for (let d of [-1, 1]) {
    oval(d * 6, -13, 4.7, 6.5, color, 1.8, edge, d * 0.13);
    oval(d * 16, -6, 4.3, 5.9, color, 1.8, edge, d * 0.49);
  }
  back();
}
function headPin(m) {
  at(-46, -39, 0.12);
  if (dusk) {
    const swing = reduced ? 0 : Math.sin(time * 8) * 0.21;
    at(0, 0, swing - m.rot * 0.6);
    line(0, 0, -5, 27, ink, 4);
    line(0, 0, -5, 27, gold, 2);
    star(-5, 29, 7, gold);
    back();
    oval(0, 0, 14, 14, "#1b275a", 3);
    pen("M6 -10Q-4 -9 -3 0Q0 9 10 5Q2 16 -8 7Q-16 -6 6 -10Z", gold, 1.5);
    oval(6, -4, 1.8, 2, paper);
  } else if (festive) {
    for (let i = 0; i < 8; i++) {
      at(0, 0, (i * pi) / 4);
      oval(0, -10, 4.6, 7, i % 2 ? "#ff4631" : paper, 1.5);
      back();
    }
    oval(0, 0, 7, 7, gold, 2);
    pen("M-4 1H4M0 -4V5", null, 1.4);
  }
  back();
}
function shirtPattern() {
  for (const d of [-1, 1]) {
    at(d * 37, 29, 0.2 * d, 0.75);
    for (let i = 0; i < 3; i++) {
      at(0, i * 15 - 15, 0);
      pen("M0 -7L6 0L0 7L-6 0Z", dusk ? "#fcb75f" : "#ed2f2c", 2);
      oval(0, 0, 2, 2, paper);
      back();
    }
    back();
  }
  if (dusk) {
    pen("M-54 107Q0 122 53 107L53 142Q0 156 -54 142Z", "#175871", 2);
    for (let i = -2; i <= 2; i++) {
      at(i * 21, 131 - i * i * 1.4, i * 0.05, 0.66);
      pen("M-14 0Q0 -26 14 0Q0 16 -14 0Z", "#239fa1", 2);
      pen("M-11 0L1 -6L11 0L1 6Z", "#ffd068", 0);
      back();
    }
  } else {
    pen("M-51 110Q-28 132 52 108L53 143Q-14 158 -55 128Z", paper, 2);
    pen("M-51 110Q-28 132 52 108L52 124Q-12 142 -53 120Z", carmine, 1.6);
  }
}
// An awning, paper flags and lamps sit behind the moving cast.
function setting(pic) {
  if (!dusk && !festive) return;
  const gradient = c.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, dusk ? "#51105777" : "#b31e2444");
  gradient.addColorStop(0.46, dusk ? "#ff882049" : "#ffcd3208");
  gradient.addColorStop(1, dusk ? "#31125565" : "#ff711929");
  block(0, 0, w, h, gradient);
  const size = Math.max(0.65, Math.min(w / 380, h / 545, 1.65));
  at(w / 2, 0, 0, size);
  const W = w / size;
  c.lineWidth = 3;
  c.strokeStyle = ink;
  c.beginPath();
  c.moveTo(-W / 2, 9);
  c.quadraticCurveTo(0, 128, W / 2, 9);
  c.stroke();
  const count = 2 * Math.ceil(W / (dusk ? 148 : 84)) + 1;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count,
      x = (t - 0.5) * W,
      y = 9 + 238 * t * (1 - t);
    at(x, y, reduced ? 0 : sin(time * 2.7 + i * 0.83) * 0.12);
    if (dusk) {
      line(0, 0, 0, 12, ink, 3);
      oval(0, 30, 24, 25, "#ffc03b28");
      oval(0, 30, 18, 19, "#fa6a21", 3);
      oval(0, 30, 10, 19, "#ffce41", 2, "#d45923");
      for (let j = -2; j <= 2; j++) line(-15, 29 + j * 5, 15, 29 + j * 5, "#93302099", 1);
      block(-8, 8, 16, 5, ink);
      block(-7, 46, 14, 5, ink);
      line(0, 51, 1, 60, gold, 3);
    } else {
      pen("M-17 0H17L3 37Z", i % 2 ? carmine : paper, 2.8);
      pen("M-13 4H13L4 27Z", i % 2 ? paper : gold, 0);
      if (i % 2) pen("M-12 4L13 4L9 13H-7Z", red, 0);
    }
    back();
  }
  back();
  if (dusk)
    for (let i = 0; i < 14; i++) {
      const p = reduced ? 0.4 : time * 0.23,
        xx = w * ((0.04 + i * 0.19 + p * 0.1) % 1),
        yy = h * (0.22 + 0.42 * ((i * 0.71 + p * 0.53) % 1));
      oval(xx, yy, 5 * size, 5 * size, "#ffe88039");
      oval(xx, yy, 1.7 * size, 1.7 * size, gold);
    }
}
function bakulBack(x, y, s, rot) {
  at(x, y, rot, s);
  oval(0, 0, 76, 23, "#c86d26", 5);
  oval(0, -1, 68, 16, "#492130", 3.5);
  pen("M-66 0Q-45 -18 31 -12Q-28 -10 -66 5Z", "#833329", 0);
  back();
}
// Group the 52 pieces of bamboo by row. Only the basket and its rim move at runtime.
const wovenRows = (() => {
  const strip = new Path2D("M-8 -4L-1 0L7 -5L7 2L0 7L-8 3Z");
  const glint = new Path2D("M-6 -2L0 2L6 -2");
  return Array.from({ length: 4 }, (_, row) => {
    const base = new Path2D(),
      edge = new Path2D();
    for (let i = -6; i <= 6; i++) {
      const x = i * 15 + (row % 2) * 7.5,
        theta = -x * 0.003;
      const placement = {
        a: cos(theta),
        b: sin(theta),
        c: -sin(theta),
        d: cos(theta),
        e: x,
        f: 24 + 12 * row - x * x * 0.0027,
      };
      base.addPath(strip, placement);
      edge.addPath(glint, placement);
    }
    return [base, edge, row % 2 ? "#ec9236" : "#fec456"];
  });
})();
function bakulFront(x, y, s, rot, active) {
  at(x, y, rot, s);
  const shape = "M-75 0Q0 39 75 0L63 56Q57 65 37 67Q-41 74 -62 56Z";
  pen(shape, "#d78c31", 5);
  c.save();
  c.clip(pens.get(shape));
  pen("M-56 0L-42 56Q0 70 48 54L56 0Z", "#ffcb4d", 0);
  for (const [base, edge, shade] of wovenRows) {
    pen(base, shade, 1.4, "#8c4e2b");
    pen(edge, null, 1.6, "#fff5ac");
  }
  back();
  pen("M-74 0Q0 32 74 0L73 12Q0 45 -73 12Z", active ? "#44f6b0" : "#ff9428", 3.2);
  pen("M-72 3Q-5 33 72 3", null, 2.6, warm);
  for (let j of [-1, 1]) {
    at(54 * j, 17, -j * 0.23);
    for (let i = -1; i <= 1; i++) line(i * 3, -8, i * 3, 3, ink, 1.5);
    back();
  }
  at(0, 42, -0.12);
  oval(0, 0, 20, 20, active ? "#075849" : "#c5232c", 3);
  pawPrint(0, 0, 0.74, active ? green : paper);
  back();
  back();
}
function dominoSplash(x, y) {
  at(x, y, -0.105, 0.86);
  const beat = reduced ? 0 : sin(time * 4);
  bakulBack(0, 37, 1, 0);
  cat(0, 3 + beat * 4, 1, 0.36 + beat * 0.18, 0.67);
  bakulFront(0, 37, 1, 0, true);
  if (!reduced)
    for (let i = 0; i < 4; i++) {
      const ph = i * 1.57 + time * 3;
      star(77 * cos(ph), 29 + 73 * sin(ph), 6 + 2 * sin(2 * ph), gold);
    }
  back();
}
function accentRoute(m, a, r) {
  const D = domino,
    wave = reduced ? 0 : sin(age * 9),
    t = r ? smooth((age - 0.07) / 0.68) : 0;
  if (n === 0 && !r) {
    m.look = clamp((a.x - m.x) * 0.015, -1, 1);
    m.up = 0.78 - charge * 0.16;
    m.rot += (a.x * 0.00056 + 0.035 * wave) * (1 - charge);
  }
  if (n === 1 && !r) {
    m.look = 0.86 * side - 0.14 * side * beat();
    m.rot = 0.095 * side * (1 - beat()) - 0.07 * side * beat();
    m.up = 0.8;
    m.x = lean * side;
    for (const p of m.hands)
      if (p.d === side) {
        p.x = side * (132 - 12 * beat()) + pull * 0.4;
        p.y = 120 + 5 * wave - 5 * beat();
        p.ang = side * (1.28 + 0.14 * beat());
      }
  }
  if (n === 2 && !r) {
    const q = dominoArc(clamp(progress + 0.065));
    m.look = clamp((q.x - m.x) / 60, -1, 1);
    m.up = clamp((q.y - m.y - 20) / 80, -0.78, 1);
    const reach = smooth((progress - 0.22) / 0.39);
    for (const p of m.hands) {
      p.x = clamp(mix(p.x, q.x + p.d * 59, reach), -150, 150);
      p.y = mix(p.y, q.y + 27, reach);
      p.ang = p.d * (-0.33 - reach * 0.39);
    }
  }
  if (!r) return;
  const angle = n === 0 ? dominoSide() : n === 1 ? side : n === 2 ? (won ? 1 : -1) : D.plan.wind;
  const focus = sin(t * pi);
  m.look = mix(m.look, angle * 0.96, focus);
  m.up = mix(m.up, -0.8, focus);
  m.rot += angle * focus * 0.13;
  if (won && age < 0.58) m.mood = 0;
  for (const p of m.hands) {
    if (p.d !== angle) continue;
    if (n === 1 || n === 2) {
      const follow = smooth((age - 0.21) / 0.25);
      p.x = mix(p.x, angle * (99 + 45 * focus), follow);
      p.y = mix(p.y, -58 * focus + 18, follow);
      p.open = mix(p.open, 0.94, follow);
      p.ang = mix(p.ang, angle * 0.5, follow);
      p.front = true;
    }
    if (!won && n === 0) p.y -= 42 * focus;
  }
}
function clothEnd(dx, r) {
  if (r && age > 0.48) return;
  const x = side * 143 + dx,
    color = records[0] ? gold : "#56f1ff";
  if (!records[0]) {
    at(x, 104, 0, side, 1);
    pen(
      "M-110 1Q-75 -16 -28 -4Q1 -6 26 8L17 49Q9 56 4 24Q-5 54 -11 20Q-55 33 -71 16Q-89 3 -110 9Z",
      "#26b4e0bd",
      2,
      "#124f78",
    );
    for (let i = 0; i < 4; i++) {
      const q = (time * 1.45 + i * 0.23) % 1;
      drop(-i * 14, 32 + q * q * 60, 4 * (1 - q * 0.6));
    }
    back();
  }
  at(x, 136, side * -0.06, side * 0.75, 0.75);
  pen("M-56 -23L13 -22L34 0L14 22L-56 20L-44 2Z", color, 4);
  pen("M-39 -9L-9 -8V-17L14 1L-10 15V7H-39Z", ink, 0);
  back();
}
function tossTool(x, y, isSpoon, scale, spin) {
  if (!isSpoon) {
    sprite(3, x, y, 66 * scale, spin, 0.82 + 0.18 * cos(spin));
    return;
  }
  at(x, y, spin, scale);
  spoon(0, -13, 0, 1.04);
  pen("M-9 -30L-3 -35L5 -29L-3 -26Z", "#f8ffff", 0);
  back();
}

// The last kitchen frame and the first alley frame share a launch side.
// The motion never changes the input pivot. It starts once the player has made the choice.
const exitSide = () => (records[2] ? -1 : 1) * domino.plan.wind;
function lidFlight(m) {
  const dir = exitSide(),
    q = clamp((age - 0.65) / 0.86);
  const v = smooth(q);
  return {
    x: mix(m.x, dir * 131, v),
    y: mix(m.y - 78, -89, v) - 75 * sin(q * pi),
    tilt: 0.16 - dir * 0.45 * sin(q * pi),
    scale: mix(0.76, 0.49, v),
    q,
  };
}
function singe(x, y, scale, phase) {
  at(x, y, 0, scale);
  for (let i = 0; i < 5; i++) {
    const q = (phase + i * 0.21) % 1;
    const size = 13 + q * 9;
    const dy = 13 - 47 * q,
      dx = sin(4 * i + q * 4) * 16;
    oval(dx, dy, size, size * 0.86, i % 2 ? "#51425b" : "#706078", 2.5);
    oval(dx - 4, dy - 6, size * 0.52, 3, "#b89983");
  }
  for (let i = 0; i < 3; i++) {
    const q = (i * 0.37 + phase) % 1;
    star((i - 1) * 23, 14 - q * 42, 3 + 2 * sin(pi * q), gold);
  }
  back();
}
function flyingMeal() {
  const dir = exitSide();
  if (won) {
    const t = clamp(age / 1.48),
      p = smooth(t);
    const x = mix(-9, dir * 179, p),
      y = mix(30, -130, p) - 154 * sin(pi * t);
    pancake(x, y, 0.96 - 0.5 * p, 0.2 + 0.35 * Math.abs(sin(t * 8)) * (1 - p), t * dir * pi * 2.08);
    if (!reduced && t < 0.7)
      for (let j = 0; j < 6; j++) {
        const v = clamp(t - j * 0.046);
        const px = mix(-9, dir * 179, smooth(v)),
          py = mix(30, -130, smooth(v)) - 154 * sin(pi * v);
        oval(px - 9 * dir, py + 21, 2 + (j % 3), 3, "#ffda63", 1.1);
      }
  } else {
    const settle = clamp(age / 0.52),
      q = clamp((age - 0.4) / 0.55);
    at(-16, 57 - 38 * settle - 71 * sin(settle * pi), -0.15);
    pancake(0, 0, 0.88, 0.23, 0);
    oval(-3, -2, 73, 13, "rgba(51,25,33," + q + ")");
    if (settle > 0.62) singe(0, -24, 1.46 * q, reduced ? 0.42 : time * 1.46);
    back();
  }
}
function fleeingCat(m) {
  if (age > 1.66) return;
  const dir = exitSide(),
    launch = clamp((age - 0.43) / 1.12),
    t = smooth(launch);
  const from = n === 4 ? -139 : 139;
  let x = mix(from, dir * 139, t),
    y = 74 - 190 * t - 111 * sin(pi * launch);
  let angle = dir * 0.24 * sin(pi * launch);
  if (n === 3 && !won) {
    const lid = lidFlight(m),
      reach = smooth((age - 0.68) / 0.51);
    x = mix(from, lid.x, reach);
    y = mix(76, lid.y - 31, reach) - 105 * sin(pi * reach);
    angle = lid.tilt * reach;
  } else if (n === 4 && !won) {
    y += sin(clamp(age / 0.43) * pi) * 16;
    if (launch < 0.66) singe(from + 24, 34, 0.55 * (1 - t), reduced ? 0.35 : time * 1.56);
  }
  if (!reduced && launch > 0 && launch < 0.73)
    for (let d of [-1, 1]) line(x + 21 * d, y + 34, x + 25 * d - dir * 34, y + 60, light, 2.7);
  at(x, y, reduced ? 0 : angle, 0.43, 0.43 * (1 - 0.15 * sin(pi * clamp(age / 0.45))));
  cat(0, 0, 1, won ? 0.49 : 0.96, 1, { x: launch > 0.32 ? dir : -Math.sign(x), y: -0.86 });
  back();
}
function launchShelf(dir) {
  at(-dir * 144, -82, 0, -dir, 1);
  for (let x of [-4, 52]) {
    block(x, 0, 9, 114, "#553141", 3);
    block(x + 2, 8, 2, 98, "#bd7158");
  }
  block(-39, -3, 125, 12, "#ce7142", 3);
  block(-32, 100, 118, 12, "#964534", 3);
  for (let i = 0; i < 3; i++) {
    const x = i * 21 + 9;
    block(x, 62, 18, 36, "#906954", 2);
    oval(x + 9, 64, 8, 4, "#95daba", 1.5);
    block(x + 3, 73, 12, 16, "#ecaf3d");
  }
  back();
}
function connectingLines(width, H, r, f) {
  // Restrict the speed lines to the printed gutter. Never draw over a live gesture.
  const v = r ? f : 2 - f;
  const color = domino.steps.at(-1)?.ok ? "#50fab2" : "#ff8a3c";
  c.save();
  c.beginPath();
  c.rect(-width / 2, -H, width, H * 2);
  c.clip();
  for (let i = 0; i < 24; i++) {
    const x = (((0.45 * v + i * 0.19) % 1) - 0.5) * width,
      y = (i / 23 - 0.5) * H;
    line(x - 0.38 * width, y + 22, x, y - 11, i % 5 ? color : paper, 1 + (i % 3));
  }
  at(0, 0, 0.42 - v * 0.66, 0.87);
  block(-44, -84, 88, 168, paper, 9);
  line(-38, 0, 38, 0, ink, 5);
  for (let j of [-1, 1]) {
    oval(0, j * 41, 11, 11, ink);
    oval(j * 22, j * 19, 10, 10, ink);
    oval(-j * 22, j * 62, 10, 10, ink);
  }
  back();
  c.restore();
}
function travellingProp() {
  return domino && mode === "play" && !reduced && n === 4 && age < 1.14;
}
function hitTheHandle(m) {
  const isSpoon = records[1] === false;
  const fall = clamp(age / 0.7),
    bounce = clamp((age - 0.7) / 0.44),
    p = smooth(bounce);
  const slot = isSpoon
    ? spoonPoint(m, true)
    : { x: m.x + 44 * m.size, y: m.y - 41 * m.size, rot: -0.19, size: (26 * m.size) / 66 };
  const x = mix(110 + 27 * sin(pi * fall), slot.x, p);
  const y = mix(-116 + 176 * fall * fall, slot.y, p) - 141 * sin(pi * bounce);
  const rot = mix(fall * 5, 2 * pi + slot.rot, p);
  const scale = mix(0.63, slot.size, p);
  if (isSpoon) spoon(x, y, rot, scale);
  else sprite(3, x, y, 66 * scale, rot, 0.93);
  if (Math.abs(age - 0.7) < 0.112) {
    for (let j = 0; j < 4; j++) star(78 + 21 * j, 50 - (j % 2) * 18, 8 + 2 * j, gold);
  }
}

function handoff(m, r) {
  if (!domino || n === 8) return;
  if (n === 0 && !r) {
    // Oyen peeks from his basket before the water strikes.
    const px = -Math.sign(dominoTarget(0).x || 1) * 139,
      py = 76;
    bakulBack(px, py, 0.55, 0);
    cat(px, py - 11 + (reduced ? 0 : 4 * sin(time * 4)), 1, 0.22 + charge * 0.43, 0.39, {
      x: -Math.sign(px),
      y: -0.6,
    });
    bakulFront(px, py, 0.55, 0, false);
  }
  if (r && (n === 3 || n === 4)) fleeingCat(m);
  if (n === 0 && r) {
    const p = clamp((age - 0.11) / 0.77),
      d = -Math.sign(dominoTarget(0).x || 1);
    if (p < 1) {
      bakulBack(139 * d, 77, 0.55, 0);
      cat(d * (139 + 88 * p * p), 68 - 157 * sin(p * pi) - 73 * p, 1, won ? 0.25 : 0.85, 0.39, {
        x: d,
        y: -1,
      });
      bakulFront(139 * d, 77, 0.55, 0, false);
    }
    const q = smooth(age / 0.71),
      dir = dominoSide(),
      xx = dir * 127;
    at(xx, 106 - 0.2 * dir * pull, -dir * (0.07 + 0.1 * (1 - q)), 0.5);
    cloth(0, dir * 4);
    back();
    if (!won) {
      for (let j = 0; j < 9; j++) {
        let t = clamp((age - 0.028 * j) / 0.52);
        const x = mix(freeze.x, xx, t),
          y = mix(freeze.y - 15, 155, t) - 127 * sin(t * pi);
        if (t < 1) drop(x + (j % 3) * 4, y, 5 + (j % 4), -1.6 * dir);
      }
    }
  }
  if (n === 1 && r) {
    const q = clamp((age - 0.09) / 0.86);
    const point = (v) => ({
      x: mix(-side * 86, side * 119, v),
      y: 112 - 161 * 4 * v * (1 - v) - 91 * v,
    });
    for (let i = 1; i <= 7; i++) {
      const past = point(Math.max(0, q - i * 0.031));
      oval(past.x, past.y, 4, 4, i % 2 ? paper : gold, 1.5);
    }
    const p = point(q);
    tossTool(p.x, p.y, !won, 0.83, q * pi * 2.56);
  }
  if (n === 2 && !r) {
    if (reduced) return;
    const spoon = records[1] === false;
    for (let i = 1; i < 8; i++) {
      const p = dominoArc(clamp(progress + 0.028 * i));
      if (p.x === 0 && progress > 0.98) continue;
      oval(p.x, p.y, i % 2 ? 3.25 : 2.4, i % 2 ? 3.25 : 2.4, spoon ? "#a8f8ff" : gold, 1.4);
    }
  }
  if ((n === 3 || n === 4) && !r) {
    if (travellingProp()) hitTheHandle(m);
    if (n === 3)
      for (let i = 0; i < 4; i++) {
        const p = (age * 1.26 + i * 0.25) % 1;
        drop(-116 + sin(i * 23) * 19, 42 + p * 72, 4.3, 0);
      }
    const dir = n === 4 ? -1 : 1;
    cat(dir * 139, 82 + (reduced ? 0 : 5 * sin(time * 4)), 1, 0.34 + 0.26 * beat(), 0.43, {
      x: -dir,
      y: -0.7,
    });
  }
}
function trailDot(x, y, i) {
  oval(x, y, i % 2 ? 3 : 2.5, i % 2 ? 3 : 2.5, i % 2 ? paper : gold, 1.4);
}

// A kinetic gutter connects the prop that just left the shot to the next player decision.
function linkPanel(W, H) {
  if (finalCatch()) return;
  const D = domino,
    stage = D.step;
  const q = reduced ? 1 : smooth((age - 0.38) / 0.22);
  if (q <= 0 || (reduced && age < 0.44)) return;
  const wide = W > 740;
  const x = wide ? Math.min(342, W * 0.32) : 0;
  const y = wide ? 14 : H < 682 ? 67 : 84;
  const ratio = wide ? clamp((W - 426) / 650, 0.76, 1.14) : Math.min(0.98, W / 394);
  const p = reduced ? 1 : clamp((age - 0.56) / 0.73);
  const dir =
    stage === 0 ? dominoSide() : stage === 1 ? side : stage === 2 ? (won ? 1 : -1) : exitSide();
  const color = won ? "#006c69" : "#b62824";
  at(x + (1 - q) * W * dir, y, -0.052, ratio);
  const panel = "M-192 -60L195 -65L171 60L-173 67Z";
  pen(panel, "#150c25", 7);
  c.save();
  c.clip(pens.get(panel));
  block(-199, -60, 398, 120, color);
  for (let i = 0; i < 28; i++) {
    const j = ((i * 53) % 391) - 194;
    line(
      j,
      -53 + 4 * i,
      j + 15 + 52 * ((i * 0.28 + (reduced ? 0 : time)) % 1),
      -56 + 4 * i,
      "#ffeec639",
      2.6,
    );
  }
  rays(105 * dir, 6, 42, "#ffe86752", 24);
  at(-dir * 116, 17, dir * 0.13, 0.54);
  if (stage === 0) {
    // Separate close-up of the brass nozzle. Never changes the live input pivot.
    at(0, 8, dir * 1.19);
    line(0, 92, 0, 12, ink, 40);
    line(0, 92, 0, 12, "#33ac76", 30);
    block(-19, -43, 38, 87, sun, 6);
    for (let yy of [-45, 14, 32]) block(-26, yy, 52, 13, gold, 5);
    back();
  } else if (stage === 1) {
    at(0, 1, 0.18 * dir, 0.41);
    cloth(0, 12);
    back();
    sprite(2, 0, -15, 84, won ? -0.09 : dir * 1.2);
  } else if (stage === 2) tossTool(0, 0, !records[1], 1.24, 0.64 * dir);
  else if (n === 4) {
    pancake(0, 3, 0.9, 0.52, -0.28 * dir);
    if (!won) singe(0, -5, 1.25, reduced ? 0.44 : time);
  } else {
    block(-71, 15, 142, 54, "#f53f29", 5);
    lid(0, 7, 0.02, 0.84);
  }
  back();
  at(dir * 116, 17, -0.1 * dir, 0.62);
  if (stage === 0) {
    at(0, -25, 0, 0.33);
    cloth(0, 18);
    back();
    if (!won) drop(-28, 12, 13);
    at(0, -4, 0, 1.37);
    arrow(0, 0, dir, true);
    back();
  } else if (stage === 1) {
    tossTool(0, 3, !won, 1.42, dir * 0.39);
  } else if (stage === 2) {
    if (won) {
      at(-dir * 18, 4, -dir * 0.19, 0.58 * dir, 0.58);
      line(6, 0, 142, 0, ink, 32);
      line(77, 0, 142, 0, "#f7b430", 15);
      oval(0, 0, 105, 38, "#3c3650", 6);
      pancake(0, -18, 0.97, 0.35, 0.06);
      back();
    } else {
      block(-59, 12, 118, 39, "#ee432a", 4);
      lid(0, 2, 0.23, 0.68);
      for (let i = 0; i < 3; i++) drop(-46 + i * 22, -43 + 9 * i, 7, 0.48);
    }
  } else {
    cat(0, -12, 1, 0.5 + p * 0.32, 0.74);
  }
  back();
  const px = (t) => dir * (-87 + 178 * t),
    py = (t) => 18 - 47 * sin(pi * t);
  for (let j = 0; j < 12; j++) {
    let t = (j + 0.5) / 12;
    trailDot(px(t), py(t), j);
  }
  if (stage === 1) tossTool(px(p), py(p), !won, 0.44, p * 9);
  else if (stage === 0 && !won) drop(px(p), py(p), 9, dir * (p * 2.4 + 0.19));
  else if (stage === 2) tossTool(px(p), py(p), !records[1], 0.47, p * 7);
  else if (stage === 3 && n === 4 && !won) singe(px(p), py(p) + 14, 0.59, p);
  else if (stage === 3 && n === 4) pancake(px(p), py(p), 0.31, 0.28, p * 4);
  else if (stage === 3 && n === 3 && !won) lid(px(p), py(p), p * 5, 0.26);
  else star(px(p), py(p), 13, gold);
  if (p > 0.9 && !reduced)
    for (let i = 0; i < 5; i++) {
      const t = (pi * 2 * i) / 5 - 0.3;
      star(112 * dir + 47 * cos(t), 5 + 43 * sin(t), 6.4, gold);
    }
  back();
  pen(panel, null, 5, ink);
  at(0, 50, -0.024);
  strip(260, 39, ink, 2);
  const cue =
    stage === 0
      ? "Tarik " + directionName(dir) + "!"
      : stage === 1
        ? won
          ? "Koin!"
          : "Sendok!"
        : stage === 2
          ? won
            ? "Balik martabak!"
            : "Tekan tutup!"
          : "Tampung Oyen!";
  fitLabel(cue, 0, 0, 27, 229, won ? green : gold, 0, false);
  back();
  back();
}
function dominoBadge(W, H, ty, scale) {
  const D = domino;
  const room = Math.max(0.8, (W - 124 / u) / 214);
  const factor = Math.min(scale, room);
  const home = -W / 2 + Math.max(12, (safe.left + 6) / u);
  at(home, ty, -0.03, factor);
  at(62, 0);
  strip(130, 37, ink);
  label((practice ? "Latih " : "Domino ") + (D.step + 1) + "/5", 1, 0, 22, gold);
  back();
  at(139, -10, 0, 0.72);
  for (let i = 0; i < 5; i++) {
    at(i * 19, 0, D.steps[i] ? -0.3 : 0.08);
    const shade = D.steps[i] ? (D.steps[i].ok ? green : red) : D.step === i ? paper : "#887788";
    block(0, -2, 15, 29, shade, 3.4);
    line(2, 12, 13, 12, ink, 1.6);
    oval(7.5, 5, 2.3, 2.3, ink);
    if (D.steps[i] && !D.steps[i].ok) {
      line(4, 16, 11, 23, ink, 2);
      line(4, 23, 11, 16, ink, 2);
    } else {
      oval(5, 17, 1.4, 1.4, ink);
      oval(10, 22, 1.4, 1.4, ink);
    }
    back();
  }
  back();
  if (practice) label(practice.speed === slow ? "Pelan 0,65×" : "Normal 1×", 56, 36, 21, paper, 5);
  else label(score + " poin", 43, 36, 20, paper, 5);
  if (chain > 1) label(chain + "×", 111, 36, 25, gold, 5);
  back();
  if (mode === "react" || finalCatch()) return;
  const offset = Math.max(100, 82 / u);
  const largeRow = W > 835;
  if (!largeRow && age > 1.34) return;
  if (!largeRow && !reduced) c.globalAlpha = 1 - smooth((age - 1.02) / 0.32);
  at(0, largeRow ? ty : -H * 0.5 + offset, -0.04, largeRow ? 1.03 : clamp((H - 285) / 425, 0.79, 1));
  strip(266, 36, "#133550", 3.3);
  fitLabel(D.from, 0, 0, 23, 240, paper, 0, false);
  back();
  c.globalAlpha = 1;
}

// The knees open out from the hips. Both sandals stay planted after a shift of weight.
// The horizon of the alley is at 54% of the painting. In the narrow end panel the feet
// may be in the top half of the screen. Keep the paving and its puddle under the sandals.
function basketPuddle() {
  pen(
    "M-136 298Q-117 292 -83 289L-107 285Q-46 273 2 283Q57 273 93 285L82 289Q173 290 129 302Q108 307 54 308L66 311Q-16 322 -81 311Q-67 309 -66 307Q-137 309 -136 298Z",
    "#41608fcb",
    2.2,
    "#18203f",
  );
  pen(
    "M-113 302L-69 300M-92 306L-41 305M-23 311L17 310M53 304L103 302M101 296L129 297",
    null,
    2,
    "#a0e3f5eb",
  );
  for (const d of [-1, 1]) {
    at(66 * d, 301, 0, d, 1);
    pen("M-23 -3L27 -3L30 2L11 3L21 5L-16 6L-10 2L-21 1Z", "#0f203ed1", 0);
    line(-17, 0, 21, 0, "#29c3aeab", 2);
    back();
  }
}
function catDoze(x, y, under) {
  // The snore floats away from the face, clear of the sound button.
  const side = under ? -1 : 1,
    breath = reduced ? 0 : sin(time * 3.5);
  at(x + side * 59, y - (under ? 2 : 42), -0.12);
  for (let i = 0; i < 3; i++) {
    at(i * side * 17, -i * 14 + breath * (2 + i), side * (0.18 - i * 0.13));
    label("Z", 0, 0, 18 + i * 4, i === 2 ? paper : "#baf6ff", 5);
    back();
  }
  back();
}
function basketStance(cx, cy, tilt, t, r, end) {
  const hip = cy + 180,
    ankle = 270;
  const spring = Math.min(1, Math.abs(tilt) * 6);
  if (end) basketPuddle();
  oval(cx * 0.82, end ? 290 : 295, 108, end ? 10 : 17, "#120f2b85");
  for (const d of [-1, 1]) {
    const sideMotion = tilt * d > 0;
    const lift = reduced || !sideMotion ? 0 : spring * 14;
    const x = 56 + Math.max(-17, Math.min(17, d * cx * 0.3)) - lift * 0.55;
    const toe = cx + d * (x + 9);
    if (!reduced) {
      oval(toe, 296, 28 + lift, 5, "#80dadd40");
      oval(toe, 296, 32 + lift, 5, null, 1.65, "#9bf9ffc4");
    }
    at(cx, hip, 0, d, 1);
    leg(19, 0, x, ankle - hip - lift, d, -lift * 0.023, lift * 0.022);
    back();
    if (r && !end && !reduced) {
      at(0, 114);
      splashFoot(toe, 0.64, (t - 0.082) / 0.46);
      back();
    }
  }
}
function kioskRoof(dir, hit) {
  at(-dir * 146, -35, 0, -dir, 1);
  const spring = reduced ? 0 : sin(hit * pi);
  // The front wheels and twin posts carry the roof that redirects Oyen.
  oval(55, 160, 81, 10, "#14102891");
  for (let x of [18, 106]) {
    block(x - 3, -13, 10, 154, "#713429", 3);
    block(x, -8, 2, 141, "#dca167");
    line(x + 2, 24, x === 18 ? 49 : 75, -4, ink, 8);
    line(x + 2, 24, x === 18 ? 49 : 75, -4, "#aa5c3b", 4);
  }
  // Two small jars, a steaming pot and a counter.
  for (let i = 0; i < 2; i++) {
    block(21 + 15 * i, 49 + i * 4, 13, 21, i ? "#f5a528" : "#ae2925", 2);
    block(24 + 15 * i, 43 + i * 4, 7, 7, "#ffeda6", 1.7);
  }
  pen("M54 41H104L99 67H59Z", "#819aa8", 3);
  pen("M54 40Q80 18 104 40Z", "#bbc4be", 3);
  oval(80, 28, 7, 4, "#4d2e38", 2);
  line(64, 46, 65, 61, "#ccdde1", 4);
  line(76, 53, 101, 53, "#51647e", 3);
  for (let i = 0; i < 3; i++) {
    const phase = reduced ? (i + 1) / 4 : (time * 0.8 + i * 0.33) % 1;
    oval(91 + sin(phase * 6) * 6, 32 - phase * 22, 3 + 3 * phase, 6, "#fbe6cd49");
  }
  block(7, 71, 116, 64, "#8b4531", 3);
  for (let j = 0; j < 4; j++) line(8, 81 + j * 15, 122, 81 + j * 15, "#542b2d", 2.7);
  block(1, 67, 127, 9, "#e4b075", 3);
  for (const x of [21, 105]) {
    oval(x, 138, 20, 20, "#35455a", 4);
    oval(x, 138, 14, 14, "#879e9d", 2);
    for (let j = 0; j < 4; j++) {
      const v = (j * pi) / 4;
      line(x - 13 * cos(v), 138 - 13 * sin(v), x + 13 * cos(v), 138 + 13 * sin(v), ink, 2);
    }
    oval(x, 138, 6, 6, "#e09d4e", 2);
  }
  at(64, 98, -0.056, -dir, 1);
  block(-39, -16, 78, 32, "#922635", 3);
  label("Cilok", 0, 1, 24, "#ffe183", 3);
  back();
  const swing = reduced ? 0 : sin(time * 3.4) * 0.06 - sin(hit * pi * 2) * 0.36;
  at(14, 1 + 4 * spring, swing);
  line(0, 0, 0, 28, ink, 2.6);
  oval(0, 32, 20, 22, "#ffb44329");
  oval(0, 29, 7, 10, "#ffe986", 2);
  block(-5, 19, 10, 5, "#78463f", 1.5);
  back();
  at(0, 10 * spring, -0.08 - 0.085 * spring, 1.02, 0.74);
  pen(
    "M-71 -5L-57 -28H117L126 -5V7Q103 30 82 8Q54 30 36 8Q20 33 0 8Q-20 30 -40 8Q-55 29 -71 6Z",
    carmine,
    5,
  );
  for (let i = -1; i <= 2; i++) block(i * 42 - 9, -25, 18, 32, paper);
  line(-70, -5, 119, -5, ink, 2.4);
  back();
  back();
}
function basketStage(W, H) {
  const D = domino,
    end = mode === "end" || mode === "review",
    r = mode === "react" || end;
  const p = r ? 1 : progress,
    a = oyenFall(p);
  const t = end ? 1.77 : age;
  const aligned = (r || pawReady()) && D.touched && Math.abs(D.aim - D.drop) <= D.radius;
  const land = r ? smooth(t / 0.26) : 0;
  const gather = r ? smooth((t - 0.22) / 0.57) : 0;
  const smile = r && won && t > 0.18;
  const under = r && !won;
  const recoil = r && !reduced ? Math.exp(-5 * t) * sin(17 * t) : 0;
  const bx = r ? mix(mix(D.basket, won ? D.drop : D.aim, land), 0, gather) : D.basket;
  const by = 104 + recoil * 23 - gather * 22;
  const tilt = reduced ? 0 : r ? 0.09 * recoil : clamp(D.velocity * 0.00013, -0.18, 0.18);
  const cx = bx * 0.48,
    cy = -15 + recoil * 21 + 27 * Math.abs(tilt) + (reduced ? 0 : 4 * sin(time * 4));
  const eye = oyenFall(clamp(p + 0.074));
  const m = {
    x: cx,
    y: cy,
    rot: (reduced ? 0 : 0.04 * sin(time * 4)) + tilt * 0.74 + (under ? 0.12 : 0),
    size: 0.76,
    panic: smile ? 0.08 : 1,
    wet: records[0] === false,
    effort: 0,
    look: clamp((eye.x - cx) / 78, -1, 1) * (1 - gather),
    up: under ? -1 : r ? 1 : clamp((eye.y - cy) / 87, -1, 1),
    mood: smile ? 1 : 0,
    hands: [],
  };
  const shotRoom = end && portrait ? ($("#sheet").offsetTop - 10) / u : 0;
  if (end && portrait) {
    const horizon = clamp((shotRoom / H) * 0.78, 0.26, 0.49);
    cover(street, (1 - horizon) / 0.46, 0.5, 1);
  } else {
    cover(street, reduced ? 1.1 : 1.11 + 0.05 * p, 0.5 + (reduced ? 0 : bx * 0.00037), 0.53);
  }
  block(0, 0, w, h, "#18113152");
  c.translate(w / 2, h / 2);
  c.scale(u, u);
  c.save();
  if (end) {
    const top = won ? -120 : -190,
      bottom = 310,
      extent = bottom - top;
    if (portrait) {
      const room = shotRoom;
      const scale = clamp(Math.min((W - 23) / 340, (room - 14) / extent), 0.35, 1.45);
      c.translate(0, -H / 2 + room * 0.5 - (top + bottom) * scale * 0.5);
      c.scale(scale, scale);
    } else {
      const scale = Math.min((H - 40) / extent, W / 800, 1.28);
      c.translate(-W * (h <= 360 ? 0.275 : 0.235), -(top + bottom) * scale * 0.5);
      c.scale(scale, scale);
    }
  }
  if (!end) streetDecor(W, H);
  const impact = r && !end && !reduced ? sin(pi * clamp(t / 1.19)) : 0;
  at(
    -cx * 0.16 * impact,
    (under ? 62 : -14) * impact,
    (under ? -0.085 : 0.05) * impact,
    1 + 0.28 * impact,
  );
  if (r && !end && t < 0.39 && !reduced) rays(bx, by, 82 + t * 310, "#fff6ad9c", 34);
  rain(W, H);
  if (!end) {
    if (D.recover) kioskRoof(Math.sign(D.drop), clamp((p - D.plan.gust - 0.07) / 0.19));
    else if (!records[2]) launchShelf(Math.sign(D.drop));
  }
  if (!r) {
    const point = D.recover ? D.plan.gust + 0.105 : 0;
    if (p > 0.12) {
      for (let i = 0; i < 10; i++) {
        const v = p + i * 0.033;
        if (v > 1 || (D.recover && p < point && v > point)) break;
        const q = oyenFall(v);
        trailDot(q.x, q.y, i);
      }
    }
    const show = pawReady();
    if (show) {
      const pulse = reduced ? 1 : 1 + 0.08 * sin(time * 14);
      at(D.drop, 108, 0, pulse);
      oval(0, 4, D.radius + 9, 18, "#111024cb", 3);
      oval(0, 4, D.radius + 3, 14, null, 4, aligned ? green : gold);
      if (!aligned) {
        at(0, -36, 0, 1.12);
        oval(0, 0, 24, 24, ink);
        pawPrint(0, 0, 1, gold);
        back();
        for (let d of [-1, 1]) line(d * 27, -6, d * 32, -33, gold, 3);
      }
      back();
    }
  }
  basketStance(cx, cy, tilt, t, r, end);
  for (let side of [-1, 1]) {
    const x = bx + side * 63,
      y = by + 13 + tilt * side * 63;
    const shoulder = cx + side * 42,
      elbow = arm(shoulder, cy + 65, x, y, side, 0.7);
    m.hands.push({ x, y, d: side, elbow });
  }
  at(cx, cy, 0, 0.76);
  body({ ...m, x: 0, y: 0, size: 1 });
  back();
  head(m);
  if (records[1] === false) spoon(cx - 49, cy + 22, pi + (reduced ? 0 : 0.21 * sin(time * 11)), 0.55);
  if (!records[2]) teaCrash(m);
  else if (records[1]) sprite(3, cx + 34, cy - 33, 21, -0.22, 0.91);
  if (!r && records[2] === true && !D.recover) {
    pancake(a.x + 25 * sin(p * 9), a.y + 41, 0.33, 0.24, p * 5);
  }
  if (!r && records[2] === true && D.recover)
    for (let i = 0; i < 4; i++) {
      const f = (time * 1.8 + 0.25 * i) % 1;
      oval(a.x - 27 - f * 29, a.y + 15 - f * 25, 4 + 9 * f, 4 + 8 * f, "#2c294589");
    }
  bakulBack(bx, by, 1, tilt);
  let catX = a.x,
    catY = a.y;
  if (r) {
    const settle = smooth(t / 0.55);
    catX = won ? mix(a.x, bx, smooth(t / 0.18)) : mix(D.drop, cx, settle);
    catY = won
      ? by - 20 + recoil * 28
      : mix(a.y, cy - 100, settle) - 96 * sin(pi * settle) + recoil * 13;
  }
  if (!r && D.recover && !records[2]) lid(catX, catY + 41, 0.13 * sin(time * 12), 0.56);
  const lift = r ? 0 : clamp((oyenFall(clamp(p + 0.02)).x - a.x) / 18, -0.4, 0.4);
  at(catX, catY, reduced ? 0 : lift + recoil * 0.4, 0.59 + recoil * 0.033, 0.59 - recoil * 0.037);
  cat(0, 0, 1, r ? 1 - gather : 0.8, 1, {
    x: clamp(((r ? cx : bx) - catX) / 80, -1, 1),
    y: r && won ? -1 : 1,
    relaxed: r && gather > 0.92,
  });
  if (!r) {
    // Reaching paws and a fluttering collar lead the landing.
    for (let j of [-1, 1]) {
      const py = 42 + 13 * progress + (reduced ? 0 : 8 * sin(time * 14 + j));
      line(j * 38, 24, j * 55, py, ink, 15);
      line(j * 38, 24, j * 55, py, "#ff982a", 10);
      oval(j * 56, py, 12, 10, paper, 3);
    }
    at(0, 17, 0, 0.75);
    pen("M-30 0Q-3 14 31 0L24 10Q-3 21 -25 9Z", carmine, 3);
    oval(sin(time * 8) * 3, 15, 7, 7, gold, 3);
    back();
  }
  back();
  bakulFront(bx, by, 1, tilt, aligned || smile);
  for (const handPose of m.hands)
    hand(handPose.x, handPose.y, handPose.d, handPose.d * 1.45 + tilt, 0.025, 0.74);
  if (!r && aligned) {
    at(bx, by + 42, -0.11, 0.72);
    oval(0, 0, 24, 24, green, 4);
    pen("M-12 -2L-4 9L14 -12", null, 7);
    back();
  }
  if (!r && !aligned && pawReady()) {
    const dir = Math.sign(D.drop - bx);
    at(mix(bx, D.drop, 0.53), 166, -0.06, 0.74);
    arrow(0, 0, dir, true);
    back();
  }
  if (end) catDoze(catX, catY, under);
  if (r && won && !reduced && !end) shower(0, 0, t);
  if (r && !won && t < 0.7) splash(a.x, 118, t, "#64ceee");
  if (end && saved === 5) {
    star(-89, -95, 23, gold);
    star(97, -87, 19, gold);
  }
  back();
  back();
}
