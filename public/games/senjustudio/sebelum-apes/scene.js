const stall = new Image();
stall.src = "warung.webp";
let wet = false,
  impact = 0,
  pull = 0,
  lastPull = 0,
  audioBank,
  frames = [],
  previous = 0;
// A previous catalog session may still have the old four-cue MP3. Its offsets differ.
// Keep the loop and synthesized cues playable even if the optional foley request fails.
const cues =
  typeof sounds !== "undefined" && Array.isArray(sounds)
    ? sounds
    : typeof samples === "string" && samples.length === 192828
      ? [
          [0.28, 1.91, 0.64],
          [4.97, 0.68, 1.4],
          [7.315, 1.41, 1.3],
          [10.5, 0.52, 1.25],
        ]
      : [];
let decoding;
function decode(decoder = ctx) {
  if (audioBank || decoding || !decoder || !cues.length || typeof samples !== "string") return decoding;
  try {
    let bytes;
    // Avoid allocating a temporary JavaScript array for every sample byte.
    if (typeof Uint8Array.fromBase64 === "function") bytes = Uint8Array.fromBase64(samples);
    else {
      const binary = atob(samples);
      bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    }
    decoding = decoder
      .decodeAudioData(bytes.buffer)
      .then((buffer) => {
        audioBank = buffer;
      })
      .catch(() => {})
      .finally(() => {
        decoding = null;
      });
    return decoding;
  } catch {
    return;
  }
}
// Decode to memory only. A live context and the first audible source still require a gesture.
// The optional effects bank should never prevent play on a slow device.
async function prepareFoley() {
  if (!window.AudioContext || !window.OfflineAudioContext || !cues.length) return;
  let timer;
  try {
    const task = decode(new OfflineAudioContext(1, 1, 44100));
    if (task)
      await Promise.race([
        task,
        new Promise((done) => {
          timer = setTimeout(done, 1500);
        }),
      ]);
  } finally {
    clearTimeout(timer);
  }
}
// Slice via the same clock as the animated object. The return value can release a long sound.
let ambientVoice;
function sample(i, volume = 1, rate = 1, delay = 0, voice = i === 9) {
  if (!audioBank || !cues[i] || muted || GG.mix.muted || paused || document.hidden || !ctx) return;
  const [offset, dur, level] = cues[i],
    src = ctx.createBufferSource(),
    gain = ctx.createGain();
  src.buffer = audioBank;
  src.connect(gain);
  gain.connect(voice && voiceBus ? voiceBus : bus);
  const speed = (1 + round * 0.04) * rate,
    when = ctx.currentTime + delay;
  gain.gain.setValueAtTime(level * volume, when);
  src.playbackRate.value = speed;
  listen(src).start(when, offset, dur);
  if (i === 4 || i === 0) ambientVoice = { src, gain, start: when, level: level * volume };
  return src;
}
function calmObject() {
  if (!ambientVoice) return;
  const { src, gain, start, level } = ambientVoice;
  ambientVoice = null;
  if (!ctx || !voices.has(src)) return;
  const at = Math.max(ctx.currentTime, start);
  gain.gain.setValueAtTime(level, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.094);
  src.stop(at + 0.115);
}
function reactionLength() {
  if (domino) return finalCatch() ? 1.79 : won ? 1.61 : 1.91;
  if (practice) return won ? 1.02 : 1.3;
  return (won ? 1.42 : 1.93) + (k === 2 ? (n === 8 ? 0.54 : 1.03) : 0);
}
function bounces() {
  return domino && records[1] === false ? 1 : 2;
}
const catchTime = () =>
  domino && n === 2 ? (records[1] === false ? 0.57 : 0.5) : [0.5, 0.53, 0.62][round];
function catchable() {
  return progress + EPS >= catchTime();
}
function flight(p) {
  if (domino && n === 2) return dominoArc(p);
  if (n === 5) return { x: 102 * sin(p * pi * 2 - 0.9), y: 64 - 193 * 4 * p * (1 - p) + 80 * p, r: 65 };
  if (n === 8)
    return { x: mix(-115, 94, smooth(p / 0.96)), y: -141 - 77 * sin(pi * p) + 235 * p * p * p, r: 65 };
  let b = bounces(),
    j = Math.min(b - 1, Math.floor(p * b)),
    s = p * b - j,
    dir = side * (j % 2 ? -1 : 1);
  return {
    x: dir * mix(-115, j === b - 1 ? 0 : 115, s),
    y: 106 - (j === b - 1 ? 56 * s : 0) - 4 * s * (1 - s) * (j === b - 1 ? 128 : 165),
    r: 54,
  };
}
function held() {
  const p = charge,
    drag = handOffset;
  if (n === 3)
    return {
      x: freeze.x * (1 - p) + sin(time * 33) * resistance * 3,
      y: mix(freeze.y, 8, p) - 18 * resistance + drag * 0.34,
      r: 63,
    };
  if (n === 6)
    return {
      x: mix(freeze.x, 40, p) + resistance * 24 + drag,
      y: mix(freeze.y, -4, p) - resistance * 17,
      r: 63,
    };
  return {
    x: mix(freeze.x, -19, p * 0.7) + resistance * 12 + drag,
    y: freeze.y + 14 * p + 4 * resistance,
    r: 68,
  };
}
let lean = 0,
  vel = 0,
  nod = 0,
  bob = 0;
function aim() {
  if (mode === "end") return { x: 0, y: 0 };
  if (acting()) return freeze;
  if (k === 0 && grip !== null) return held();
  let a = target();
  if (k === 0 && rebound) {
    const q = smooth((age - rebound.at) / 0.22);
    a.x = mix(rebound.x, a.x, q);
    a.y = mix(rebound.y, a.y, q);
  }
  return a;
}
const beat = () => Math.abs(sin(progress * (domino && k === 1 ? dominoWaves() : 3) * pi));
function stepMotion(dt) {
  let a = aim(),
    react = acting(),
    end = mode === "end";
  let goal = end
    ? 0
    : react
      ? k === 1
        ? side * 38
        : 0
      : k === 1
        ? side * 19 + a.x * 0.19
        : a.x * 0.46;
  let dip = end
    ? 0
    : react
      ? (won ? -11 : 38) * sin(Math.min(pi, age * 3))
      : k === 0
        ? charge * 22
        : k === 1
          ? 14 * cos(progress * 6 * pi)
          : a.y * 0.14;
  if (!react && !end) {
    if (n === 0 && grip !== null) {
      goal = 18 - a.x * 0.31 - resistance * 12;
      dip = 18 * charge - 8 * resistance;
    } else if (n === 1) {
      goal = -13 - 17 * beat() + pull * 0.43;
      dip = 9 + 10 * beat() - pull * 0.18;
    } else if (n === 3) {
      goal = -6 + a.x * 0.32;
      dip = grip !== null ? 29 * charge - 21 * resistance : 8 + 0.41 * a.y;
    } else if (n === 4) {
      goal = 24 * beat() - 6;
      dip = 24 * beat() ** 3 + pull * 0.37;
    }
  }
  let count = Math.ceil(dt * 120);
  for (let i = 0; i < count; i++) {
    let h = dt / count;
    vel += ((goal - lean) * 142 - vel * 15) * h;
    lean += vel * h;
    bob += ((dip - nod) * 212 - bob * 17) * h;
    nod += bob * h;
  }
}
function pose() {
  let a = aim(),
    end = mode === "end",
    r = acting(),
    f = r ? smooth(age / 0.32) : 0,
    flip = r ? sin(Math.min(pi, age * 7)) : 0;
  let tall = clamp((h / u - 640) / 180),
    happy = end ? saved >= 6 : r && won,
    soaked = r && !won && k === 0;
  let height = -101 - 32 * tall + nod + sin(time * 5) * 4 + flip * (won ? -12 : 15);
  let m = {
    x: lean,
    y: height,
    rot: clamp(vel * 0.00074 + lean * 0.002, -0.28, 0.28) + 0.04 * sin(time * 5) + flip * 0.18 * side,
    size: (1 + 0.16 * tall) * (k === 2 && !end ? 0.93 : 1),
    look: clamp((a.x - lean) * 0.013, -1, 1) * (1 - f),
    up: end ? 0 : k === 2 ? clamp((a.y - height) / 112, -1, 1) : 0.89 - f * 0.65,
    mood: happy && (!r || age > 0.2) ? 1 : soaked || (r && !won && age < 0.56) ? -1 : 0,
    panic: end ? 0.2 : Math.min(1, 0.63 + progress),
    wet: wet && !happy,
    effort: !r && !end && k === 0 ? charge : 0,
    hands: [],
  };
  for (let d of [-1, 1]) {
    let x,
      y,
      ang = d * 0.3,
      open = 1,
      front = true;
    if (end) {
      x = d * (125 + sin(time * 4) * 14);
      y = happy ? -45 + 20 * sin(time * 5 + d) : 97;
      open = happy ? 1 : 0;
    } else if (k === 0) {
      let catchIt = grip !== null || (r && won);
      let dx = d === 1 ? a.x : a.x - 68;
      x = catchIt ? a.x + d * 17 : clamp(dx * 0.53 + d * 89, -155, 155);
      y = catchIt ? a.y + 41 + d * 8 : a.y - 40 + d * 18 + sin(time * 11) * 10;
      if (catchIt) {
        let q = r ? 1 : smooth(charge / 0.16);
        ang = mix(d * 0.3, d * 1.46, q);
        open = 1 - q;
        x = mix(clamp(dx * 0.53 + d * 89, -155, 155), x, q);
        y = mix(a.y - 40 + d * 18, y, q);
      } else if (r) {
        x = mix(x, d * 115, f);
        y = mix(y, -80, f);
        ang = d * 0.56;
      }
      front = catchIt;
    } else if (k === 1) {
      x = d * 133 + (d === side ? pull * 0.42 - (!r ? 12 * beat() : 0) : 0);
      y = d === side ? 125 : 23 + sin(progress * pi * 6) * 22;
      if (d === side) {
        open = 0.05;
        ang = d * 1.42;
        x += d * f * 117;
        y -= f * 100;
      } else {
        y -= f * 95;
        x -= d * f * 40;
      }
      front = d === side;
    } else {
      x = clamp(a.x * 0.73 + d * 86, -158, 158);
      y = a.y + 23 + 13 * sin(time * 6 + d);
      ang = -d * 0.5;
      if (r && won) {
        x = mix(x, a.x * (1 - f) + d * 21, smooth(age / 0.19));
        y = mix(y, mix(a.y, -1, f) + 24, smooth(age / 0.19));
        ang = -d * 0.93;
        open = 1 - f;
      }
      if (r && !won) {
        x = d * (85 + f * 25);
        y = 82 - 150 * f;
      }
      front = r && won;
    }
    m.hands.push({ x, y, d, ang, open, front });
  }
  if (!end && round === 1) cookPose(m, a, r, f);
  if (domino && !end) accentRoute(m, a, r);
  return m;
}
function tube(a, r) {
  if (mode === "play" && n === 0) mark(a.x, a.y, a.r);
  let flow = r ? +!won : 1 - charge,
    tilt = Math.tanh(a.x * 0.045) * (0.61 + 0.25 * sin(age * 10)) * flow;
  if (r && !won) tilt = -Math.atan2(a.x - lean, 145);
  let curve = [
    [-800, 280],
    [-314, 330, -267, 123, -153, 122],
    [-35, 113, -72, 226, -153, 204],
    [-236, 170, a.x - 54, a.y + 116, a.x - 32 * sin(tilt), a.y + 32 * cos(tilt)],
  ];
  for (let [width, col] of [
    [40, ink],
    [32, "#024138"],
    [24, "#029960"],
    [10, "#5ad86d"],
    [3, warm],
  ])
    path(curve, col, width);
  at(a.x, a.y, tilt);
  if (flow > 0.02) {
    for (let j = 0; j < 7; j++) {
      c.beginPath();
      c.moveTo(0, -18);
      const reach = flow * (1 - 0.036 * Math.abs(j - 3) + 0.035 * sin(time * 13 + j));
      for (let i = 0; i <= Math.ceil(34 * reach); i++) {
        let y = 24 * i;
        c.lineTo(
          (j - 3) * (0.019 * y + 1) + y * 0.009 * sin(i * 0.72 + j - time * 21),
          -26 - y * reach + y * y * 0.0001,
        );
      }
      c.lineWidth = [12, 9, 9, 13, 5, 8, 4][j];
      c.strokeStyle = ["#0069a8", "#01aacc", "#64e9ff", "#00c5f6", "white", "#86ffff", paper][j];
      c.stroke();
    }
    if (flow < 0.82 && flow > 0.09) {
      const reach = 34 * 24 * flow,
        tip = -26 - reach * flow + reach * reach * 0.0001;
      for (let i = 0; i < (reduced ? 3 : 11); i++) {
        const t = reduced ? 0.3 : (i * 0.382 + time * 2.05) % 1;
        const d = i % 2 ? -1 : 1,
          span = 30 + 9 * (i % 4);
        const x = d * t * span;
        const y = tip - 14 - t * (1 - t) * 85 + t * t * 62;
        drop(x, y, (0.9 - t * 0.68) * (5 + (i % 6)), d * (0.6 + 1.5 * t));
      }
    }
    for (let j = 0; j < 15; j++) {
      let q = (time * 1.6 + j * 0.163) % 1;
      drop(65 * sin(j * 47) * q, -22 - q * 300 * flow + 55 * q * q, 2 + (j % 4), 0.4 * sin(j));
    }
  }
  block(-20, -28, 40, 68, "#ae5021", 5);
  block(-15, -27, 24, 64, "#ffa70a");
  block(-12, -26, 9, 59, warm);
  for (let j of [-36, 21, 36]) {
    block(-26, j, 52, 13, sun, 4);
    block(-18, j + 2, 14, 8, warm);
  }
  back();
}
function plank() {
  block(-1300, 98, 2600, 800, "#44202a", 6);
  for (let i = 0; i < 3; i++) {
    block(-1300, 101 + i * 24, 2600, 22, ["#c36a38", "#f69949", "#ffbc62"][i]);
    for (let j = -11; j < 12; j++)
      block(
        j * 66 + 20 * sin(j * 5 + i),
        106 + i * 24 + sin(j) * 4,
        43 + sin(j * 7) * 22,
        2,
        "#8d361c75",
      );
  }
  block(-1300, 173, 2600, 15, "#bc5022");
  block(-1300, 174, 2600, 4, "#fe8e3a");
  for (let i = -7; i <= 7; i++) {
    block(i * 114, 195, 109, 600, "#723030");
    block(i * 114 + 3, 195, 3, 600, "#a34326");
    oval(i * 114 + 57, 213, 4, 4, "#35202a");
  }
}
function cloth(dx, tug) {
  at(dx, 0);
  c.beginPath();
  let W = 285;
  c.moveTo(-W, 99);
  c.lineTo(W, 99);
  c.lineTo(W, 331);
  c.bezierCurveTo(100, 360, -135, 308, -W, 355);
  c.closePath();
  c.fillStyle = "#fff0cf";
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 6;
  c.stroke();
  c.clip();
  for (let j = -8; j <= 8; j++) {
    let x = j * 36,
      offset = 6 * sin(time * 4 + j) + tug;
    c.beginPath();
    c.moveTo(x, 100);
    c.lineTo(x, 168);
    c.quadraticCurveTo(x + offset, 253, x + offset * 0.4, 360);
    c.lineWidth = 18;
    c.strokeStyle = "#e3172dbb";
    c.stroke();
  }
  for (let i = 0; i < 9; i++)
    block(-W, i < 3 ? 100 + 22 * i : 175 + (i - 3) * 36, W * 2, i < 3 ? 11 : 18, "#df192da1");
  block(-W, 169, W * 2, 210, "#510f2469");
  block(-W, 168, W * 2, 5, ink);
  for (let i = -4; i <= 4; i++) {
    at(i * 69, 172);
    pen("M-16 0Q0 58 -9 180L9 180Q16 40 -16 0", "#4a0c252e", 0);
    back();
  }
  back();
}
function steam(x, y) {
  for (let d of [-1, 1]) {
    let s = (time * 0.7 + 1 + 0.4 * d) % 1;
    c.save();
    c.globalAlpha = 0.46 * sin(pi * s) ** 2;
    path(
      [
        [x + d * 17, y - 4 - s * 31],
        [x + d * 54, y - 44 - s * 28, x - d * 11, y - 33 - s * 28, x + d * 13, y - 72 - s * 30],
      ],
      "#fffadb",
      3,
    );
    back();
  }
}
function tea(r) {
  let jump = beat(),
    fall = r && !won,
    amt = r ? smooth(age / 0.34) : 0;
  let x = fall ? side * amt * 107 : 0,
    y = 66 - jump * 58 * (1 - amt),
    rot = 0.13 * sin(progress * pi * 6) * (1 - amt);
  if (fall) {
    rot = side * amt * 1.59;
    y += amt * 28;
  }
  if (r && won)
    y += Math.max(0, age - 0.33) * sin((age - 0.33) * 39) * 44 * Math.exp(-5 * (age - 0.33));
  oval(0, 140, 65 - 17 * jump, 11, "#29132380");
  sprite(2, x, y, 101, rot);
  if (!fall) steam(x, y - 61);
  else if (age > 0.28) splash(side * 155, 101, age - 0.28, "#ff8f0e");
  if (r && age > 0.27 && !domino) {
    let q = (age - 0.27) / 1.3;
    sprite(
      3,
      side * 110 * (1 - q * 1.7),
      91 - 880 * q * (1 - q),
      41,
      age * 9,
      0.5 + 0.48 * sin(time * 11),
    );
  }
}
function splash(x, y, life, col) {
  for (let i = 0; i < 36; i++) {
    let v = ((i * 27) % 13) * 31 + 146,
      t = life,
      px = x + sin(i * 8.68) * v * t,
      py = y - v * t + 570 * t * t;
    if (py > 220) continue;
    if (!col) drop(px, py, 3 + (i % 6), i + t * 4);
    else oval(px, py, 3 + (i % 4), 8, col, 1.4, ink, i);
  }
}
function flying(a, r) {
  if (!r) mark(a.x, a.y, a.r);
  if (r && !won) {
    splash(0, 55, age, "#ff910d");
    if (domino && records[1] === false) spoon(0, 76, 0.32 * sin(age * 9), 0.63);
    return;
  }
  let f = r ? smooth(age / 0.32) : 0;
  let x = mix(a.x, 0, f),
    y = mix(a.y, -1, f);
  if (!r) {
    for (let i = 4; i > 0; i--) {
      const q = flight(clamp(progress - i * 0.018));
      c.globalAlpha = 0.22 - 0.04 * i;
      if (domino && records[1] === false) tossTool(q.x, q.y, true, 1.02, progress * 7);
      else sprite(3, q.x, q.y, 68, time * 3);
    }
    c.globalAlpha = 1;
  }
  if (domino && records[1] === false) tossTool(x, y, true, 1.04, (1 - f) * (progress * 7 + 0.5));
  else sprite(3, x, y, 73, age * 2 * (1 - f), 0.66 + 0.34 * Math.abs(cos(time * 8)));
  if (r || catchable())
    for (let i = 0; i < 3; i++) {
      let p = time * 4 + i * 2;
      at(x + 42 * cos(p), y + 42 * sin(p), p * 0.44, 0.9 + 0.4 * sin(p * 2));
      pen("M0 -15L3 -3L10 0L3 3L0 15L-3 3L-10 0L-3 -3Z", paper, 1.3);
      back();
    }
}
function rays(x, y, r, color, num = 22) {
  at(x, y);
  c.fillStyle = color;
  for (let i = 0; i < num; i++) {
    c.rotate((pi * 2) / num);
    let R = r * (1 + sin(i * 13) * 0.24);
    c.beginPath();
    c.moveTo(0, R);
    c.lineTo(18, R * 2);
    c.lineTo(-5, R * 2);
    c.fill();
  }
  back();
}
// Put the character in the open half of a results spread.
function frameStage(W, H) {
  c.save();
  if (!showingPanel()) return;
  if (portrait) {
    const space = Math.max(195, ($("#sheet").offsetTop - 18) / u),
      high = mode === "end" ? (records[8] === false ? 333 : 292) : round === 2 ? 262 : 277,
      scale = Math.min(W / 368, space / (high + 204), 1.18);
    c.translate(0, -H / 2 + space * 0.5 + (high - 175) * scale * 0.5);
    c.scale(scale, scale);
  } else {
    const scale = clamp(W / 1160, 0.65, 1.06);
    c.translate(-W * (h <= 360 ? 0.282 : 0.239), 0);
    c.scale(scale, scale);
  }
}
function world() {
  if (finalCatch()) {
    basketStage(w / u, h / u);
    return;
  }
  let end = mode === "end",
    r = acting(),
    a = aim(),
    m = pose(),
    H = h / u,
    W = w / u;
  let hit = r ? Math.exp(-age * 6) : impact,
    zoom = end ? 1 : r ? 1 + 0.09 * smooth(age / 0.4) : 1 + 0.08 * (1 - smooth(age / 0.38));
  if (reduced || showingPanel()) {
    hit = 0;
    zoom = 1;
  }
  let scene = end ? 1 : k;
  if (round === 2 && !end) {
    streetScene(a, r, W, H);
    return;
  }
  cover(
    n === 0 ? bg : stall,
    reduced ? 1.09 : 1.04 + zoom * 0.065 + progress * 0.027,
    0.5 + (reduced ? 0 : lean * 0.00068) + (scene === 0 ? -0.11 : scene === 2 ? 0.14 : 0),
    0.42,
  );
  block(
    0,
    0,
    w,
    h,
    round === 1 ? "#87150a3c" : scene === 0 ? "#14223855" : scene === 1 ? "#0c092220" : "#090d2c94",
  );
  c.translate(w / 2, h / 2);
  c.scale(u, u);
  frameStage(W, H);
  for (let i = 0; i < (reduced ? 10 : 36); i++) {
    let x = W * (((i * 0.733 + time * 0.01) % 1) - 0.5),
      y = H * (((i * 0.337 + time * 0.039) % 1) - 0.5);
    oval(x, y, 1 + (i % 3), 1 + (i % 3), "#ffeaa264");
  }
  if (scene === 2) rays(a.x, a.y, 220, "#ffdf6725", 40);
  at(
    hit * 8 * sin(age * 92),
    hit * 6 * cos(age * 80),
    r && !reduced ? 0.042 * sin(age * 8) * Math.exp(-2 * age) : 0,
    zoom,
  );
  if (r && !reduced && !showingPanel()) reactionCamera(m, a);
  if (round === 1) kitchenBack(W);
  if (r && !reduced && age < 0.38) rays(a.x, a.y, 170 + age * 420, "#fff6d49c", 44);
  for (let p of m.hands)
    p.elbow = arm(m.x * 0.62 + p.d * 53 * m.size, m.y + 100 * m.size, p.x, p.y, p.d, m.size);
  body(m);
  head(m);
  costume(m);
  for (let p of m.hands)
    if (p.front && scene !== 1) {
      let { ex, ey } = p.elbow;
      for (let [width, color, off] of [
        [39, ink, 0],
        [33, shade, 0],
        [26, skin, -3],
        [5, light, -12],
      ])
        line(ex, ey + off, p.x, p.y + off, color, width * m.size);
    }
  for (let p of m.hands) if (!p.front) hand(p.x, p.y, p.d, p.ang, p.open);
  if (round === 1 && !end) {
    kitchen(m, a, r);
  } else if (scene === 0) {
    plank();
    wash();
    tube(a, r);
    if (r && !won) splash(m.x, m.y, age);
  } else {
    plank();
    if (end) {
      for (let j = -1; j <= 1; j++) {
        let good = saved >= 6 || records[4 + j * 3];
        let q = smooth((age - 0.09 * (j + 1)) / 0.44);
        let x = j * 106,
          y = good ? 72 : 104;
        oval(x, 138, 50, 10, "#29132388");
        sprite(2, x, y - (1 - q) * 156, 83, good ? sin(age * 9 + j) * (1 - q) : 1.47);
        if (good) steam(x, y - 62);
      }
      if (saved === 9) {
        if (!reduced) shower(0, -H * 0.22, age % 1.68);
        let land = age - 0.57;
        let crownY =
          land < 0
            ? -H * 0.37 * (1 - smooth(age / 0.57))
            : -33 * Math.abs(sin(land * 13)) * Math.exp(-5 * land);
        at(m.x, m.y - 96 + crownY, -0.1 + (land < 0 ? land : 0));
        pen("M-34 5L-44 -35L-17 -15L0 -47L17 -15L44 -35L34 5Z", gold, 4);
        oval(0, -10, 8, 9, red, 2);
        back();
      }
    } else if (k === 1) {
      let dx = r ? side * 930 * smooth(age / 0.47) : pull * 0.55 - 14 * beat();
      cloth(dx, -pull * 0.45 + sin(age * 11) * (1 - beat()) * 11);
      if (domino) {
        clothEnd(dx, r);
        if (!r) spoon(-side * 86 + dx * 0.6, 116 - 14 * beat(), 1.2 + beat() * 0.12, 0.81);
      } else clothStory(m, r, dx);
      tea(r);
    } else {
      oval(0, 153, 64, 11, "#290e2688");
      sprite(2, 0, 105, 76, r && !won ? sin(age * 33) * 0.14 * Math.exp(-age * 5) : 0);
      steam(0, 56);
      flying(a, r);
    }
  }
  if (domino) handoff(m, r);
  for (let p of m.hands) if (p.front) hand(p.x, p.y, p.d, p.ang, p.open);
  if (r && n === 2 && !won) teaCrash(m);
  extras(W, a, r, end);
  if (end) endingGag(m);
  if (r && won && !reduced && !showingPanel()) shower(0, 5, age);
  back();
  back();
}
function star(x, y, size, col) {
  at(x, y, -0.1, size / 20);
  pen("M0 -20L6 -7L21 -6L10 4L13 18L0 11L-13 18L-10 4L-21 -6L-6 -7Z", col, 3.5);
  if (col === gold) pen("M-12 -4L-4 -5L0 -14", null, 2.6, warm);
  back();
}
function strip(w, h, col, stroke = 4) {
  c.beginPath();
  c.moveTo(-w / 2 + 8, -h / 2);
  c.lineTo(w / 2, -h / 2);
  c.lineTo(w / 2 - 8, h / 2);
  c.lineTo(-w / 2, h / 2);
  c.closePath();
  c.fillStyle = col;
  c.fill();
  if (stroke) {
    c.lineWidth = stroke;
    c.strokeStyle = ink;
    c.stroke();
  }
}
function arrow(x, y, d, active) {
  at(x, y, 0, d, 1);
  pen("M-33 -8L6 -8L3 -21L38 0L4 22L6 9L-33 9L-25 0Z", active ? green : gold, 4);
  back();
}
function pointHere(a) {
  // An inked index finger demonstrates the press while the nozzle is easy to catch.
  const wave = reduced ? 0 : (1 + cos(time * 6)) * 0.5;
  let side = a.x > 0 ? -1 : 1;
  at(a.x + side * (49 + 12 * wave), a.y + 45 + 10 * wave, -side * 0.84, side * 0.72, 0.72);
  if (!reduced) {
    ring(0, -57, 11 + (1 - wave) * 21, ink, 6);
    ring(0, -57, 11 + (1 - wave) * 21, gold, 3);
  }
  pen(
    "M-21 21L-43 -2Q-51 -17 -36 -16L-12 -5V-47Q-11 -64 3 -57Q8 -55 8 -46V-22Q15 -29 25 -18Q35 -22 42 -10Q55 -8 52 9L45 35L38 43L1 43Z",
    paper,
    5,
  );
  pen("M8 -20V-5M25 -17V-2M41 -10V3", null, 4);
  block(-5, 39, 50, 15, gold, 4);
  back();
}
function fitLabel(value, x, y, px, max, color = paper, border = 0, small = true) {
  c.font = px + "px " + (small ? "Teks" : "Komik");
  let width = c.measureText(value).width;
  label(value, x, y, width > max ? (px * max) / width : px, color, border, small);
}
function statusInk(W, H, ty, s, r) {
  const compact = W < 470,
    room = (W - 122 / u) / 230;
  at(-W / 2 + Math.max(16, (safe.left + 8) / u), ty, -0.02, compact ? Math.min(s, room) : s);
  if (practice) {
    at(76, 0);
    strip(165, 39, ink);
    label("Latihan  " + (practice.speed === slow ? "0,65×" : "1×"), 0, 1, 25, green);
    back();
    label("Tanpa poin", 56, 35, 21, paper, 5);
  } else {
    at(53, 0);
    strip(123, 37, ink);
    label("Babak " + (round + 1) + "/3", 0, 1, 23, gold);
    back();
    for (let i = 0; i < 3; i++) {
      let x = 130 + i * 31,
        e = records[round * 3 + i];
      star(
        x,
        0,
        16 * (r && !reduced && i === k ? 1 + 0.73 * sin(clamp(age / 0.32) * pi) : 1),
        e ? gold : e === false ? red : i === k ? paper : "#675366",
      );
      if (e === false) label("×", x, -2, 17, ink, 0, true);
    }
    label(score + " POIN", 41, 37, 21, paper, 5);
    if (chain) label(chain + "×", 109, 37, 25, gold, 5);
    at(172, 38);
    strip(75, 26, ink, 2);
    label(saved + " / 9", 0, 1, 20, saved >= 6 ? green : paper);
    back();
  }
  back();
}
function markTarget(a, go) {
  const radius = (k === 0 ? 54 : n === 2 ? 46 : 52) + (reduced ? 0 : sin(time * 7) * 2);
  const color = miss > 0 ? red : go ? green : paper;
  ring(a.x, a.y, radius, ink, 10);
  if (!go) c.setLineDash([10, 6]);
  ring(a.x, a.y, radius, color, 4.5);
  c.setLineDash([]);
  if (k === 0) {
    if (charge > 0) {
      ring(a.x, a.y, radius, ink, 13, charge);
      ring(a.x, a.y, radius, gold, 9, charge);
      label(Math.round(charge * 100) + "%", a.x, a.y - 73, 25, gold, 6);
    } else if (n === 0 && !keyboard && age > 0.34 && (age < 1.82 || note)) {
      pointHere(a);
    }
  } else {
    label(
      miss > 0 ? (go ? "Meleset!" : "Belum!") : go ? "Sekarang!" : "Tunggu",
      a.x,
      a.y + (n === 8 && go ? -1 : 1) * (radius + 17),
      24,
      color,
      6,
    );
  }
}
function needle(a, ok) {
  at(0, -77);
  strip(324, 30, ink);
  const x = zone();
  block(x - 51, -11, 102, 22, green);
  // End caps and a pair of inwards arrowheads also mark the window in monochrome.
  for (let d of [-1, 1]) {
    at(x + d * 43, 0, 0, -d, 1);
    pen("M0 -7L8 0L0 7", null, 3.5, ink);
    line(-9, -11, -9, 11, paper, 3);
    back();
  }
  block(a.x - 7, -21, 14, 42, ok ? gold : warm, 4);
  back();
  at(0, -28);
  if (n === 4) {
    at(106, 1, -pi / 2, 0.82);
    arrow(0, 0, 1, ok);
    back();
  } else arrow((n === 7 ? 121 : 104) + (reduced ? 0 : 6 * sin(time * 8)), 0, side, ok);
  if (ok) label("Pas!", n === 7 ? -111 : -101, 1, 25, green, 5);
  back();
}
function hud() {
  const W = w / u,
    H = h / u,
    a = k === 1 ? aim() : hitZone(),
    r = mode === "react";
  const s = Math.max(1, Math.min(1.42, 1 / u)),
    ty = -H / 2 + Math.max(35, 33 / u, (safe.top + 22) / u);
  if (domino) dominoBadge(W, H, ty, s);
  else statusInk(W, H, ty, s, r);
  let bottom =
    H / 2 - Math.max(72, 48 / u) - Math.min(50, (H - 626) * 0.19) - Math.max(0, safe.bottom / u - 16);
  if (r) {
    let word = won ? story[n].yes : story[n].no;
    let msg = won
      ? practice
        ? "Coba lagi di tempo normal"
        : outcomeText()
      : age < 0.82
        ? story[n].joke
        : note?.reason || why;
    if (practice && won && practice.speed === 1) msg = "Pas di tempo normal!";
    if (domino) {
      linkPanel(W, H);
      word = finalCatch()
        ? won
          ? "Hap!"
          : "Gubrak!"
        : n === 2 && records[1] === false
          ? won
            ? "Sret!"
            : "Klang!"
          : word;
      if (!practice || !won) msg = !won && age < 0.81 ? note.reason : domino.steps.at(-1).after;
    }
    at(0, bottom - 12, -0.062, reduced ? 1 : 1 + 0.19 * sin(age * 20) * Math.exp(-age * 5));
    fitLabel(word, 0, -22, 65, 305, won ? gold : red, 10, false);
    if (won && !practice) {
      at(115, -67, 0.22);
      burst(0, 0, 45, green);
      label("+" + gained, 0, 1, 24, ink);
      back();
    }
    at(0, 31, 0.05);
    strip(338, 37, ink);
    fitLabel(msg, 0, 0, 17, 312);
    back();
    back();
  } else {
    let ok = k === 1 ? inside() : k === 0 ? grip !== null : catchable();
    if (finalCatch())
      ok = pawReady() && domino.touched && Math.abs(domino.aim - domino.drop) <= domino.radius;
    if (k !== 1 && !finalCatch()) markTarget(a, k === 0 || ok);
    at(0, bottom);
    if (k === 1) needle(a, ok);
    let text = story[n].verb;
    let hint = domino ? dominoTip() : keyboard ? story[n].key : story[n].hint;
    if (domino && n === 3) text = "Tekan!";
    if (finalCatch()) {
      text = "Tampung!";
      if (domino.recover && !pawReady()) hint = "Tunggu pantulan di tenda!";
      else if (ok) hint = "Pas! Tetap di sini.";
      else if (progress > 0.67)
        hint = (keyboard ? "Panah " : "Geser bakul ke ") + directionName(domino.drop) + "!";
    }
    if (k === 0 && grip !== null)
      hint = ["Redam semburannya…", "Tekan terus, hampir rapat!", "Lawan anginnya…"][round];
    if (n === 7 && !ok && progress > 0.86) hint = "Ban keburu lewat!";
    const warning = note && hintTime > 0 && !(k === 2 && ok && miss <= 0);
    if (warning)
      hint =
        note.code === "short"
          ? "Geser lebih jauh!"
          : note.code === "release"
            ? "Tahan lagi sampai penuh!"
            : note.reason;
    at(0, -24, -0.055, reduced ? 1 : 1 + 0.07 * sin(age * 22) * Math.exp(-age * 5));
    fitLabel(text, 0, 0, k === 1 ? 46 : 57, k === 1 ? 165 : 318, ok ? green : gold, 9, false);
    back();
    at(0, 21, -0.02, Math.max(1, Math.min(1.31, 0.88 / u, W / 356)));
    strip(345, 36, warning ? gold : paper);
    fitLabel(hint, 0, 1, 16, 314, ink);
    back();
    at(0, 49, -0.02);
    strip(326, 10, ink, 2);
    block(-158, -3, 316 * (1 - progress), 6, progress > 0.73 ? red : gold);
    back();
    back();
  }
  if (!r && duration * (1 - progress) < 1) {
    const rem = duration * (1 - progress);
    at(W / 2 - 48 * s - safe.right / u, ty + 68 * s, 0, s);
    oval(0, 0, 27, 27, ink);
    ring(0, 0, 23, red, 5, rem);
    label(rem.toFixed(1).replace(".", ","), 0, 1, 21, paper);
    back();
  }
  if (!domino && !r && k === 0 && age < 0.99 && !practice) chapter(W, H);
  if (!practice && !domino) segue(W, H);
  let f = r ? clamp((age - reactionLength() + 0.14) / 0.14) : clamp(1 - age / 0.16);
  if (!reduced && !practice && f > 0 && (!domino || n > 0 || r)) {
    let width = W + 0.32 * H;
    at((r ? -1 : 1) * width * (1 - f), 0);
    c.transform(1, 0, -0.3, 1, 0, 0);
    block(-width / 2, -H, width, H * 2, ink);
    if (domino) connectingLines(width, H, r, f);
    block(-width / 2, -H, 19, H * 2, gold);
    block(width / 2 - 14, -H, 14, H * 2, carmine);
    back();
  }
}

function draw() {
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.lineJoin = c.lineCap = "round";
  if (mode === "menu") {
    splashPage();
    return;
  }
  world();
  printTone();
  if (!showingPanel()) hud();
}
function report() {
  let list = frames.slice().sort((a, b) => a - b);
  if (!list.length) return;
  let fps = (list.length * 1000) / list.reduce((a, b) => a + b, 0);
  $("#stats").textContent =
    fps.toFixed(1) + " fps • p95 " + list[Math.floor(0.95 * list.length)].toFixed(1) + " ms";
}
addEventListener("keydown", (e) => {
  if (e.code === "KeyF") {
    report();
    $("#stats").hidden = !$("#stats").hidden;
  }
});
function frame(now) {
  let elapsed = now - previous;
  previous = now;
  if (!paused) {
    if (onStage() && !practice && elapsed > 0) frames.push(elapsed);
    update(clamp(elapsed * 0.001, 0, 0.06));
    draw();
  }
  requestAnimationFrame(frame);
}
// A delayed or missing decorative asset must never lock the player out of an action.
Promise.allSettled([
  prepareFoley(),
  stall.decode(),
  bg.decode(),
  street.decode(),
  document.fonts.load("32px Komik"),
  document.fonts.load("16px Teks"),
])
  .then(() => {
    ready = true;
    $("#start").disabled = $("#train").disabled = false;
    $("#start").textContent = "Mulai!";
    if (read("best")) $("#best").textContent = "Target 6/9 • Rekor " + read("best") + " poin";
    portalReady();
    requestAnimationFrame(frame);
  })
  .catch(() => {
    $("#start").textContent = $("#dominoTitle").textContent = "Muat ulang halaman";
  });

function wash() {
  block(-1200, 130, 2400, 52, "#105375", 4);
  block(-1200, 126, 2400, 31, "#27afbf", 3);
  block(-1200, 143, 2400, 5, "#7ef3f3");
  for (let i = 0; i < 12; i++) {
    let x = i * 39 - 215,
      y = 117 + sin(time * 6 + i) * 5;
    oval(x, y, 28, 13, "#b5faff", 2, "#02658b");
    oval(x - 4, y - 5, 22, 9, paper);
  }
  for (let i = 0; i < 12; i++) {
    let p = (i * 0.24 + time * 0.27) % 1;
    oval(
      sin(i * 1.34) * 170 + 18 * sin(p * 9),
      122 - p * 162,
      5 + (i % 6),
      5 + (i % 6),
      "#71dbff88",
      1.5,
      paper,
    );
    oval(sin(i * 1.34) * 170 + 18 * sin(p * 9) - 3, 120 - p * 162, 2, 2, paper);
  }
}
function cat(x, y, d, alarm, scale, face) {
  let orange = d > 0,
    coat = orange ? "#ff8521" : "#48455e",
    white = "#fff0ce",
    stripe = orange ? "#aa4123" : "#231932",
    beat = reduced ? 0 : sin(time * 4 + d);
  at(x, y + 4 * beat, d * 0.07 * beat, d * scale, scale);
  at(43, 38, reduced ? 0 : 0.28 * sin(time * 5));
  pen("M-2 24 Q48 5 37 -44 Q31 -66 48 -63 C76 -64 76 55 -6 47Z", coat, 5);
  pen("M38 -34L62 -39M37 -21L65 -23", null, 7, stripe);
  back();
  pen("M-65 70Q-69 -14 0 -11 Q69 -14 58 72Z", coat, 5);
  oval(2, 48, 39, 25, white);
  at(
    -4,
    -11 - alarm * 21,
    -d * 0.08 + (face ? 0.14 * face.x : 0) - (reduced ? 0 : 0.07 * sin(time * 2.4)),
  );
  pen(
    "M-60 -14L-56 -78Q-54 -89 -46 -84L-11 -56Q1 -59 15 -54L53 -82Q62 -85 60 -69L58 -15Q79 36 7 46Q-70 45 -60 -14Z",
    coat,
    5,
  );
  pen("M-51 -70L-28 -49L-52 -37Z M51 -67L51 -36L31 -49Z", "#fb786a", 2);
  pen("M-21 -51L-14 -31L-11 -54L-3 -55L3 -25L9 -54L19 -50L16 -31L28 -54", stripe, 0);
  pen("M-50 23Q-13 3 -7 -17Q8 2 51 24Q27 44 -3 43Q-32 41 -50 23", white, 0);
  for (let j of [-1, 1]) {
    at(j * 26, -6, 0, j, 1);
    if (face?.relaxed || (!alarm && sin(time * 3 + d) > 0.94)) pen("M-14 3Q-3 -6 13 2", null, 5);
    else {
      oval(0, 0, 15 + alarm * 4, 17 + alarm * 4, white, 3);
      const px = face ? j * face.x * 7 : -6 * j,
        py = face ? face.y * 6 : 1 + sin(age * 5) * 5;
      oval(px, py, 6, 10, ink);
      oval(px - 2, py - 4, 2, 2, "white");
    }
    pen("M10 22L49 16M11 27L45 31", null, 2.5);
    back();
  }
  pen("M-12 9L2 10L-6 17Z", "#ff7464", 2.5);
  if (alarm > 0.25) oval(-5, 26, 8, 10, ink);
  else pen("M-18 19Q-13 28 -6 17Q0 28 8 19", null, 3);
  back();
  for (let j of [-1, 1]) {
    at(j * 31, 63 - 14 * alarm, 0);
    oval(0, 0, 22, 15, white, 4);
    pen("M-7 13L-6 6M6 14L7 6", null, 2);
    back();
  }
  back();
}
function extras(W, a, r, end) {
  let edge = Math.min(W * 0.34, 370),
    alarm = r ? sin(clamp(age / 0.92) * pi) : impact;
  if (domino) {
    if (W > 660) {
      cat(-edge, 80, -1, alarm, 0.74, { x: -0.85, y: -0.4 });
      if (alarm > 0.45) label(won ? "!" : "?!", -edge + 55, -45, 32, gold, 5);
    }
    return;
  }
  if (W > 610) {
    // spectator sits on the service hatch, a second one leans in when startled
    if (!end || records[8]) cat(edge, 65, 1, alarm, 0.94);
    cat(-edge, 80, -1, alarm, 0.74);
    if (alarm > 0.3) {
      label(won ? "!" : "?!", edge - 61, -60 - alarm * 12, 41, gold, 6);
    }
  } else if (end) {
    cat(-140, 84, -1, 0, 0.52);
    if (records[8]) cat(140, 84, 1, 0, 0.52);
  }
}
