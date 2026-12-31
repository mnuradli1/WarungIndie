// Jaka • hand-inked paths in local joint coordinates
const skin = "#ff9957",
  shade = "#d44d38",
  light = "#ffcf78",
  sun = "#ffb414",
  carmine = "#eb2625",
  hair = "#221a31",
  warm = "#fff3c9";
const mix = (a, b, f) => a + (b - a) * f,
  smooth = (t) => ((t = clamp(t)), t * t * (3 - 2 * t)),
  cos = Math.cos;
const pens = new Map();
function pen(s, fill = null, l = 3, col = ink) {
  let p = typeof s === "string" ? pens.get(s) : s;
  if (!p) {
    p = new Path2D(s);
    pens.set(s, p);
  }
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (l) {
    c.lineWidth = l;
    c.strokeStyle = col;
    c.stroke(p);
  }
}
function oval(x, y, a, b, col, l = 0, edge = ink, r = 0) {
  c.beginPath();
  c.ellipse(x, y, a, b, r, 0, pi * 2);
  if (col) {
    c.fillStyle = col;
    c.fill();
  }
  if (l) {
    c.lineWidth = l;
    c.strokeStyle = edge;
    c.stroke();
  }
}
function at(x, y, angle = 0, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(sx, sy);
}
function back() {
  c.restore();
}
function line(x, y, X, Y, col, l) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.strokeStyle = col;
  c.lineWidth = l;
  c.stroke();
}
function drop(x, y, r, rot = 0) {
  at(x, y, rot, r / 7);
  pen("M0 -16 Q-14 4 -4 8 Q5 13 7 4 Q8 -2 0 -16Z", "#5fe6ff", 1.8);
  oval(-3, 3, 1.6, 3, paper);
  back();
}
function head(m) {
  let { x, y, rot, look, up, mood, panic, wet, effort } = m;
  at(x, y, rot, m.size);
  // secondary motion on the knot and both tails
  for (let j of [-1, 1]) {
    at(-50, -34, 0.35 * j + 0.13 * sin(time * 10 + j) - m.rot);
    pen(
      "M0 0 C-27 -29 -54 -3 -78 -18 Q-65 9 -37 6 L-44 11 Q-22 3 1 10Z",
      dusk
        ? j > 0
          ? "#215474"
          : "#159599"
        : festive
          ? j > 0
            ? paper
            : carmine
          : j > 0
            ? "#bc1e37"
            : carmine,
      3.5,
    );
    pen("M-4 3 Q-27 -11 -53 -8 Q-22 -8 -4 3", "#72182c", 0);
    back();
  }
  pen(
    "M-50 24L-69 15L-59 15Q-89 0 -69 -27Q-87 -27 -89 -50Q-81 -41 -70 -45Q-90 -78 -51 -85Q-65 -94 -62 -102Q-45 -89 -33 -96Q-23 -111 8 -99Q30 -93 44 -111Q49 -101 40 -90Q65 -98 79 -79L66 -79Q92 -62 78 -43L89 -50Q89 -31 71 -25Q77 -8 62 9L72 11L48 24Z",
    hair,
    5,
  );
  pen(
    "M-78 -60Q-71 -87 -43 -76Q-58 -80 -78 -60 M-40 -81Q-36 -105 3 -95Q23 -90 32 -96Q21 -84 1 -87Q-26 -94 -40 -81M45 -76Q66 -78 75 -56Q60 -72 45 -76",
    "#4b3948",
    0,
  );
  pen("M-77 -65Q-72 -81 -49 -81M-39 -89Q-25 -102 -3 -95", null, 3, light);
  for (let d of [-1, 1]) {
    at(56 * d, 10, 0, d, 1);
    pen("M-5 -8 C18 -33 31 8 11 19 Q4 24 -4 17Z", skin, 4);
    pen("M3 0Q17 -11 15 6Q11 1 7 6L12 12Q5 17 1 9", shade, 1.6);
    back();
  }
  pen(
    "M-60 -33Q-59 -63 -4 -67Q60 -62 59 -28L57 1 C63 38 32 61 9 65Q-17 69 -39 47 Q-59 30 -58 -3Z",
    shade,
    4,
  );
  pen("M-55 -34 Q-19 -63 48 -42L51 4 Q60 31 22 52 Q-9 69 -31 47 Q-55 29 -55 -2Z", skin, 0);
  pen("M-52 -8Q-54 18 -34 40 Q-57 25 -56 0", light, 0);
  at(look * 7, up * 3, 0);
  for (let d of [-1, 1]) {
    at(d * 30, 18, 0, d, 1);
    oval(4, 3, 15, 8, "#f16442");
    for (let j = 0; j < 4; j++) line(-4 + j * 5, 5, 0 + j * 5, 0, "#a9342e", 1.5);
    back();
  }
  const stunned = acting() && !won && age > 0.44;
  const dazed = stunned && [3, 7].includes(n);
  const shivering = stunned && (n === 0 || n === 6);
  const shocked = stunned && (n === 1 || n === 4);
  const blink =
    ((time + 1.11) % 2.88 < 0.086 && !(n === 8 && mode === "play")) || mood === -1 || effort > 0.69;
  if (shivering) c.translate(reduced ? 0 : 1.8 * sin(age * 47), 1);
  if (shocked && n === 4) {
    for (let d of [-1, 1]) {
      oval(d * 26, -4, 28, 31, "#542032e6", 2);
      oval(d * 43, -26, 9, 8, "#542032c0");
    }
  }
  for (let d of [-1, 1]) {
    at(d * 23, -4, d * 0.08, d, 1);
    if (dazed) {
      oval(0, 0, 21, 22, paper, 3);
      at(0, 0, reduced ? 1 : time * 8);
      pen("M1 0 Q4 -5 6 0 Q9 7 0 10 Q-12 12 -14 0 Q-15 -15 1 -16 Q14 -17 17 -5", null, 3.8);
      back();
    } else if (shocked) {
      oval(0, 1, 21, 25, paper, 3);
      oval(-3, 6, 4, 5, ink);
      line(15, 12, 19, 19, ink, 2);
    } else if (stunned && n === 8) {
      if (d === -1) pen("M-16 2Q-5 11 17 -1", null, 5);
      else {
        oval(0, 1, 21, 23, paper, 3);
        oval(-5, -11, 7, 8, ink);
        oval(-6, -13, 2, 2, paper);
      }
    } else if (stunned && n === 2) {
      pen("M-19 3Q2 -4 18 -11M-19 3L15 12", null, 5);
    } else if (shivering) {
      pen("M-16 -4L-8 1L-3 -4L6 1L16 -6", null, 5);
      drop(13, 12 + 7 * (0.5 + 0.5 * sin(12 * age)), 4, 0.14);
    } else if (blink || mood === 1)
      pen(mood === 1 ? "M-15 3Q0 -15 16 1" : "M15 -8L-13 2L15 7", null, 5);
    else {
      let ry = 17 + panic * 7;
      oval(0, 1, 21, ry, "#fffbed", 3);
      let px = look * 9 * d - 4,
        py = up * 9;
      oval(px, py, 5.6 + effort * 2, 8.5, ink);
      oval(px - 2, py - 3, 2, 2, "white");
      pen("M16 15Q12 20 5 21", null, 1.5, "#972d27");
    }
    at(0, -24 - panic * 6 + effort * 10, -0.38 * effort + 0.26 * panic);
    pen("M-16 3Q-21 -5 -12 -6Q6 -12 20 1Q6 -4 -16 3", ink, 1.5);
    back();
    back();
  }
  pen("M-4 4Q-17 16 -2 16L5 14", shade, 2.6);
  oval(-7, 10, 3, 2, light);
  if (dazed) {
    at(0, 32, sin(age * 13) * 0.16);
    oval(0, 2, 20, 10, ink);
    pen("M-10 3Q-1 -2 11 1L16 18Q7 32 -4 22Z", "#ff5e6b", 2.5);
    back();
  } else if (shivering) {
    at(0, 34, 0, 1, 1 + 0.19 * sin(age * 38));
    pen("M-24 0Q-16 -13 0 -7Q20 -13 22 5L15 11L-19 9Z", paper, 3);
    pen("M-22 3L20 4M-10 -7L-9 10M0 -6L0 10M10 -7L9 10", null, 1.8);
    back();
  } else if (stunned && n === 2) {
    oval(0, 39, 12, 12, "#ce3a36", 3);
    oval(-1, 40, 6, 5, ink);
    oval(-5, 34, 3, 1.8, light);
  } else if (shocked) {
    at(0, 37, 0.12);
    oval(0, 0, 14, 18, ink);
    oval(0, 7, 8, 6, "#ef4743");
    pen("M-9 -10Q0 -18 9 -10", null, 3, paper);
    back();
  } else if (stunned && n === 8) {
    pen("M-24 24Q-12 47 13 36L22 29", null, 4);
    pen("M-3 36Q3 61 13 39", "#ed595b", 2.5);
  } else if (mood === 1) {
    pen("M-31 23Q1 31 32 19 Q23 52 1 52Q-22 51 -31 23Z", ink);
    pen("M-28 25Q-4 33 29 22L24 31Q2 40 -23 34Z", paper, 1);
    pen("M-14 45Q-3 35 14 45Q0 55 -14 45", "#ff5561", 1);
  } else if (effort > 0.28 || mood === -1) {
    pen("M-21 40Q-25 23 0 24Q21 23 22 39Q19 45 10 41Q0 38 -15 43Z", paper);
    pen("M-20 35Q-3 30 21 34M-10 26L-8 41M5 24L6 40", null, 1.7);
  } else {
    at(1, 37, 0.13, 1, 0.64 + 0.42 * panic);
    pen("M-19 6Q-21 -15 0 -15Q19 -16 21 8Q21 19 -1 16Q-20 19 -19 6Z", "#51192a");
    pen("M-16 -6Q-9 -17 13 -11L14 -6Q11 -2 -15 -2Z", paper, 1.7);
    pen("M-16 10Q-2 -3 18 7Q19 18 -14 15Z", "#fe6164", 2);
    back();
  }
  back();
  pen("M-66 -45Q-10 -76 66 -49L62 -30Q1 -50 -63 -25Z", dusk ? "#138791" : festive ? paper : carmine, 4);
  pen("M-61 -44Q-10 -70 57 -50Q-9 -63 -61 -38", dusk ? "#68f5da" : festive ? carmine : "#ff9252", 0);
  pen("M-45 -31Q-12 -48 17 -42", null, 1.8, "#ac1726");
  pen("M40 -77 Q21 -48 -15 -53Q-9 -48 4 -49 Q-5 -31 -29 -31Q-6 -22 18 -43Q40 -42 48 -60", hair, 3);
  pen("M-67 -32Q-67 -14 -53 -7L-48 -32M65 -33Q65 -13 54 -6L48 -34", hair, 2);
  if (dusk || festive) headPin(m);
  if (panic > 0.42 && mood === 0) drop(-47, 3 + 8 * sin(time * 7), 5);
  if (wet > 0)
    for (let i of [0, 1, 5, 6]) drop(-52 + i * 17, -44 + ((time * 48 + i * 16) % 95), 3 + sin(i));
  back();
}
function body(m) {
  at(m.x * 0.62, m.y + 82, -m.x * 0.001, m.size);
  pen("M-53 215Q-46 113 -67 50Q-86 13 -35 0L29 -4Q82 0 70 43L58 215Z", sun, 4);
  pen("M-60 24L-39 57L-27 4L35 1L60 13L48 109L-34 119Z", "#ffdb35", 0);
  pen("M-60 73L-39 94L-49 60L-36 81L52 79L64 46L55 154L-52 154Z", "#d65a21", 0);
  pen("M-23 -41L-23 3Q-1 39 22 3L21 -41Z", shade, 4);
  pen("M-34 1Q-5 45 32 -1", null, 7, ink);
  pen("M-33 0Q-5 42 32 -1", null, 3, "#ff8024");
  pen(
    "M-43 2L-32 -4L-23 45L28 45L38 0L51 5L41 47L65 103L60 220H-60L-63 99L-35 46Z",
    dusk ? "#396397" : festive ? "#cb303b" : "#e8bb8a",
    4,
  );
  pen("M-25 49H32L48 92L-14 126L-52 99Z", dusk ? "#5b85b9" : festive ? "#ff8753" : warm, 0);
  // Topstitch and linen creases keep the apron distinct from the arms.
  pen(
    "M-48 90L-34 56L-26 53M39 57L53 94M-51 128L-31 156L-54 145M49 113L28 148L54 123",
    null,
    2,
    "#aa7150",
  );
  pen("M-40 162L48 162L45 196Q0 208 -39 194Z", "#d9a66c", 2);
  line(-36, 168, 42, 168, paper, 3);
  pen("M-25 69L28 69L25 103L0 111L-25 103Z", carmine, 3);
  label("RT 11", 1, 88, 21, paper);
  if (dusk || festive) shirtPattern();
  for (let x of [-28, 34]) oval(x, 52, 3, 3, gold, 2);
  back();
}
// Solve shoulder-elbow-wrist with free elbow pole. The sleeve follows the humerus.
function arm(ax, ay, bx, by, d, s) {
  let dx = bx - ax,
    dy = by - ay,
    len = Math.max(1, Math.hypot(dx, dy)),
    lift = Math.sqrt(Math.max(0, (95 * s) ** 2 - len * len * 0.25));
  let pole = clamp(0.77 - 0.003 * dy + 0.002 * dx * d, 0.22, 1.27);
  let ex = ax + dx * 0.5 + d * lift * cos(pole),
    ey = ay + dy * 0.5 + lift * sin(pole);
  for (let [width, color, off] of [
    [41, ink, 0],
    [33, shade, 0],
    [26, skin, -3],
    [5, light, -12],
  ]) {
    path(
      [
        [ax, ay + off],
        [ex, ey + off],
        [bx, by + off],
      ],
      color,
      width * s,
    );
  }
  at(ax, ay, Math.atan2(ey - ay, ex - ax), s);
  pen("M-7 -21Q20 -35 58 -23L59 23Q23 31 -11 23", dusk ? "#285783" : festive ? "#dc2e3f" : sun, 4);
  pen("M-7 -19Q2 -30 47 -22L49 3L-7 11", dusk ? "#548ac2" : festive ? "#ff6656" : "#ffdc3f", 0);
  pen("M44 -26L56 -26L59 26L45 26Z", dusk ? gold : festive ? paper : "#ff7823", 3);
  pen("M2 -21Q17 -28 30 -24", null, 4, warm);
  back();
  return { ex, ey };
}
function hand(x, y, d, ang, open, scale = 1) {
  at(x, y, ang, d * scale, scale);
  oval(0, 0, 24, 23, shade, 4);
  oval(-2, -4, 21, 17, skin);
  for (let j = 3; j >= 0; j--) {
    let a = (j - 1.65) * (0.15 + 0.31 * open);
    at(-14 + j * 10, -8, a);
    let len = 8 + [18, 23, 22, 13][j] * open;
    line(0, 0, 0, -len, ink, 16);
    line(0, 0, 0, -len, skin, 11);
    line(-1, -len, -1, -len + 4, light, 4);
    back();
  }
  at(-17, 3, -0.65 - 0.6 * open);
  pen("M-6 12Q-12 4 -7 -15Q-3 -24 4 -17Q10 -9 6 3", skin, 3);
  back();
  back();
}
