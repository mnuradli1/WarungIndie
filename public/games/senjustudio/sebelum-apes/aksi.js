// A scene carries its own cues. All input layouts use the same eligibility test.
const story = [
  [
    "Tahan!",
    "Tahan ujung selang sampai penuh",
    "Tahan Spasi sampai penuh",
    "Aman!",
    "Byuur!",
    "Taplaknya basah!",
    "Mandi gratis, Bang!",
    "Tahan ujung selang sampai penuh!",
  ],
  [
    "Tarik!",
    "Geser kanan saat jarum di hijau",
    "Panah kanan saat jarum di hijau",
    "Sreeet!",
    "Prang!",
    "Koinnya mental!",
    "Tehnya pindah ke lantai!",
    "Tarik ke kanan saat hijau!",
  ],
  [
    "Ketuk!",
    "Ketuk koin saat lingkaran hijau",
    "Spasi setelah koin memantul",
    "Ting!",
    "Plung!",
    "Ada yang bunyi di dapur…",
    "Teh rasa receh!",
    "Tunggu koin memantul!",
  ],
  [
    "Tahan!",
    "Tekan gagang tutup panci",
    "Tahan Spasi sampai penuh",
    "Hup!",
    "Duang!",
    "Giliran martabak!",
    "Helm baru, Bang?",
    "Tekan gagang tutup panci!",
  ],
  [
    "Balik!",
    "Geser ke atas saat jarum di hijau",
    "Panah atas saat jarum di hijau",
    "Wus!",
    "Gosong!",
    "Tangkap sebelum jatuh!",
    "Martabak rasa arang!",
    "Geser ke atas saat hijau!",
  ],
  [
    "Ketuk!",
    "Ketuk martabak saat hijau",
    "Spasi saat martabak turun",
    "Hap!",
    "Plak!",
    "Hujan! Jemput si Oyen!",
    "Masker martabak!",
    "Ketuk saat martabak turun!",
  ],
  [
    "Tahan!",
    "Tahan gagang payung",
    "Tahan Spasi sampai penuh",
    "Mantap!",
    "Wuuus!",
    "Awas ban lepas!",
    "Payungnya jadi mangkuk!",
    "Tahan gagang sampai penuh!",
  ],
  [
    "Lompat!",
    "Geser kanan saat jarum di hijau",
    "Panah kanan saat jarum di hijau",
    "Olé!",
    "Geluduk!",
    "Oyen ikut melayang!",
    "Donat ukuran pinggang!",
    "Ke kanan saat jarum di hijau!",
  ],
  [
    "Tangkap!",
    "Ketuk Oyen saat lingkaran hijau",
    "Spasi saat Oyen turun",
    "Meong!",
    "Blep!",
    "Oyen selamat!",
    "Oyen pilih naik kepala!",
    "Tunggu lingkaran Oyen hijau!",
  ],
].map(([verb, hint, key, yes, no, next, joke, fail]) => ({
  verb,
  hint,
  key,
  yes,
  no,
  next,
  joke,
  fail,
}));
function outcomeText() {
  if (n === 1) return "Sendok aman, koin mental!";
  if (n === 2) return records[1] === false ? "Sendokku bunyi sendiri!" : "Koinnya ikut ke dapur!";
  if (n === 4) return "Matang! Eh, terbang…";
  if (n === 5) return "Oyen mencium bekal Jaka!";
  if (n === 6) return "Payung aman. Itu ban siapa?!";
  if (n === 7) return records[5] === false ? "Oyen mengejar remah!" : "Oyen mengejar bekal!";
  return story[n].next;
}
function spoonSound(offset = 0) {
  sample(5, 1, 1, offset);
  for (let j = 0; j < 2; j++) {
    fx(1820 + 620 * j, 1460 + 620 * j, 0.24, 0.064, "sine", offset + 0.068 * j);
    fx(3150, 1900, 0.084, 0.107, "noise", offset + 0.068 * j);
  }
}
function soundHit(ok) {
  calmObject();
  if (n === 4) sample(6, 0.88, 1.42);
  if (n === 6) sample(7, ok ? 0.73 : 1.04, ok ? 1.33 : 0.94, 0.115);
  if (n === 1) spoonSound(ok ? 0.44 : 0.75);
  if (n === 3 && records[1] === false) spoonSound(0.22);
  if (n === 3) {
    for (let i = 0; i < (ok ? 1 : 4); i++)
      fx(820 + i * 230, 420 + i * 130, 0.36, 0.16, "triangle", i * 0.014 + (ok ? 0 : 0.55));
  }
  if (n === 4) fx(ok ? 450 : 2600, ok ? 2200 : 500, 0.5, 0.39, "noise");
  if (n === 5) {
    fx(260, 42, 0.18, 0.5, "triangle", 0.21);
    if (!ok) sample(3);
  }
  if (n === 6) {
    fx(2300, 240, 0.75, 0.49, "noise");
    if (!ok) sample(2);
  }
  if (n === 7) {
    fx(85, 37, 0.54, 0.48, "triangle");
    if (!ok) fx(180, 89, 0.25, 0.42, "sine", 0.34);
  }
  if (n === 8 && !domino) {
    sample(9, 0.93, ok ? 1.01 : 0.84, 0.27);
  }
}
function soundStep(old) {
  if (
    !practice &&
    !domino &&
    mode === "react" &&
    k === 2 &&
    n !== 8 &&
    old < reactionLength() - 1.03 &&
    age >= reactionLength() - 1.03
  ) {
    fx(350, 2200, 0.28, 0.4, "noise");
    if (n === 2) {
      for (let i = 0; i < 3; i++) fx(679, 266, 0.18, 0.23, "triangle", i * 0.18);
    } else {
      sample(9, 0.8, 1.14, 0.22);
    }
  }
  if (mode === "react" && n === 7 && won && old < 0.815 && age >= 0.815) {
    sample(8, 0.95, 1.15);
    fx(163, 54, 0.24, 0.37, "sine");
    fx(3080, 670, 0.18, 0.27, "noise");
  }
  if (domino && mode === "react" && !finalCatch()) {
    const cut = reactionLength() - 0.23;
    if (old < cut && age >= cut) fx(won ? 370 : 930, won ? 1280 : 305, 0.18, 0.16, "noise");
    if (n === 3 && !won && old < 0.68 && age >= 0.68) spoonSound();
    if (n === 4 && !won && old < 0.48 && age >= 0.48) fx(3100, 410, 0.48, 0.22, "noise");
    if (n === 0 && !won && old < 0.55 && age >= 0.55) sample(9, 0.5, 1.35, 0, true);
  }
  if (mode !== "play") return;
  if (domino) {
    if (n === 4) {
      if (old < 0.7 && age >= 0.7) records[1] ? clink() : spoonSound();
      if (old < 1.14 && age >= 1.14) fx(records[1] ? 1040 : 620, 295, 0.086, 0.11, "triangle");
    }
    if (n === 1 && records[0] === false && old < 0.26 && age >= 0.26) sample(8, 0.69, 0.92);
    if (n === 2 && old < 0.21 && age >= 0.21) {
      if (records[1]) clink();
      else spoonSound();
    }
    if (n === 3 && old < 0.12 && age >= 0.12) sample(2, 0.4, 1.46);
    if (finalCatch()) {
      const speed = Math.abs(domino.velocity);
      if (speed > 100 && Math.floor(old * 8) !== Math.floor(age * 8))
        fx(1432, 622, 0.15, 0.14, "noise");
      if (old < 0.44 && age >= 0.44) sample(8, 0.53, 0.88);
    }
  }
  const crosses = (rate) => Math.floor(old * rate) !== Math.floor(age * rate);
  const room = duration * (1 - progress) < 1 ? 0.55 : 1;
  if (round === 0 && k === 1 && crosses(6)) {
    // Cloth shuffles under the glass.
    fx(1250 + beat() * 450, 650, 0.095, 0.104 * room, "noise");
  }
  if (round === 1) {
    if (n === 3 && old < 0.12 && age >= 0.12) sample(4, 0.88, 0.91);
    if (records[1] === false && !(domino && n === 4) && old < 0.22 && age >= 0.22) spoonSound();
    if (n === 3 && crosses(3)) {
      fx(162, 70, 0.128, 0.19 * room);
      fx(590, 1040, 0.087, 0.12 * room, "triangle", 0.06);
    }
    if (n === 4 && crosses(4)) fx(3400, 1900, 0.32, 0.12 * room, "noise");
  }
  if (n === 6 && crosses(2)) {
    fx(350, 920, 0.49, (grip === null ? 0.24 : 0.15) * room, "noise");
    fx(800, 258, 0.51, 0.145 * room, "noise", 0.21);
  }
  if (!domino && round === 2 && old < 0.24 && age >= 0.24) sample(8, 0.45, 1.17);
  if (round === 2 && n !== 7 && crosses(4)) fx(121, 56, 0.084, 0.18 * room, "sine");
  if (n >= 6 && Math.floor(old * 4) !== Math.floor(age * 4)) fx(2600, 1800, 0.66, 0.054, "noise");
  if (n === 7 && Math.floor(old * 8) !== Math.floor(age * 8)) fx(151, 74, 0.12, 0.12 + 0.14 * progress);
  if (
    (n === 8 || n === 5) &&
    old < 0.4 + duration * (n === 5 ? 0.53 : 0.62) &&
    age >= 0.4 + duration * (n === 5 ? 0.53 : 0.62)
  )
    fx(911, 1200, 0.22, 0.19);
}
function chapter(W, H) {
  let q = clamp((age - 0.7) / 0.29);
  if (reduced && q > 0.56) return;
  // In a short frame, tuck the panel into the unused space between the HUD and pause.
  const hudSpace = Math.max(16, (safe.left + 8) / u) + 219 * Math.max(1, Math.min(1.42, 1 / u));
  const topRow = W / 2 > Math.max(hudSpace, (122 + safe.right) / u) + 145;
  const lift = reduced ? 0 : smooth((q - 0.3) / 0.7);
  const bannerTop = Math.max(35, 33 / u, (safe.top + 25) / u);
  at(
    topRow ? 0 : -W * lift,
    -H / 2 + (topRow ? bannerTop - (bannerTop + 35) * lift : Math.max(115, 88 / u)),
    -0.06,
    0.95,
  );
  strip(265, 42, carmine);
  label(
    ["01   •   Warung RT 11", "02   •   Dapur kacau", "03   •   Kejar Oyen!"][round],
    0,
    2,
    29,
    paper,
    3,
  );
  back();
}
// Draw glass and moving tea as separate layers; coin has a ridged rim.
function sprite(id, x, y, width, rot = 0, s = 1) {
  at(x, y, rot, (width * s) / 100, width / 100);
  if (id === 3) {
    oval(0, 5, 49, 49, "#c7501e", 5);
    for (let i = -4; i <= 4; i++) line(i * 10, 43 - i * i, 10 * i, 50 - i * i, ink, 2);
    oval(0, -3, 49, 48, gold, 4);
    oval(0, -3, 40, 39, "#f69a1e", 3, "#a93b22");
    oval(-2, -6, 36, 35, "#ffcc29");
    pen("M-43 -19Q-21 -58 21 -42L-31 -2Z M27 29L40 6L32 26Z", warm, 0);
    label("Rp", 0, 0, 49, "#9f391d", 0);
    label("Rp", -1, -3, 49, paper, 3);
  } else {
    pen("M-48 -62L-35 62Q-5 82 35 62L48 -62Z", "#ade6f5de", 5);
    oval(0, -61, 48, 11, "#b4f2ff", 4);
    let rim = -28 + clamp(Math.abs(rot) * 32, 0, 46);
    c.save();
    c.clip(new Path2D("M-44 -58L-31 57Q0 72 31 57L44 -58Z"));
    at(0, rim, -rot * 0.59 + 0.055 * sin(time * 7));
    block(-100, 0, 200, 160, "#ac331a");
    block(-65, 8, 130, 51, "#e65910");
    oval(0, 0, 52, 10, "#ffae1a", 3, "#7b271a");
    for (let i = 0; i < 10; i++) oval(sin(i * 21) * 33, i * 6, 3, 2, "#ffcb42");
    back();
    back();
    pen("M-41 -52L-29 57L-18 60L-30 -50Z M23 -48L18 16L25 11L34 -50Z", "#fff7dac9", 0);
    pen("M-37 -63Q-3 -74 26 -65M-24 64L4 67", null, 4, paper);
  }
  back();
}
let dots;
function printTone() {
  if (!dots) {
    let tile = document.createElement("canvas");
    tile.width = tile.height = 8;
    let g = tile.getContext("2d");
    g.fillStyle = "#210a2c21";
    for (let x of [2, 6]) {
      g.beginPath();
      g.arc(x, x, 1.1, 0, pi * 2);
      g.fill();
    }
    dots = c.createPattern(tile, "repeat");
  }
  c.save();
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = dots;
  c.fillRect(0, 0, w, h);
  back();
}
function reactionCamera(m, a) {
  // Cut to the eyes on impact, track moving props, then reveal the gag.
  let q = sin(pi * clamp(age / 0.91)),
    eye = n === 0 || n === 3 || n === 5 || n === 8;
  let scale = 1 + (eye ? 0.64 : 0.46) * q;
  c.rotate((won ? -0.075 : 0.125) * q);
  c.translate(-m.x * q * 0.58, -(eye ? m.y : 30) * q * 0.75);
  c.scale(scale, scale);
  if (q > 0.16) rays(0, eye ? m.y : 10, 161, "#fff1ab55", 32);
}
function teaCrash(m) {
  const f = n === 2 ? smooth(age / 0.49) : 1;
  for (let i of [-1, 1]) {
    let y = mix(34, m.y + 26 * m.size, f) - 120 * sin(pi * f);
    oval(
      m.x * f + i * 13 * m.size,
      y,
      15 * m.size,
      6 * m.size,
      "#73311a",
      2,
      ink,
      i * (0.35 + sin(time * 8) * 0.12),
    );
  }
}
function spoon(x, y, rot, size) {
  at(x, y, rot, size);
  pen("M-5 1L-3 51Q-3 62 4 59L5 1Z", "#73acc4", 3);
  line(0, 9, 0.5, 54, paper, 1.9);
  oval(0, -9, 15, 22, "#8bb5cb", 3.5);
  oval(0, -11, 11, 15, "#426180", 1.8);
  pen("M-9 -9Q-7 -26 3 -23", null, 4, "#f1fdff");
  pen("M3 2L7 -2", null, 2, "#73eafc");
  back();
}
function spoonPoint(m, loose) {
  // Pivot at the knot for the dangling spoon. A clean pull stows it on the apron.
  let s = m.size;
  if (loose)
    return {
      x: m.x - 65 * s,
      y: m.y + 41 * s,
      rot: pi + 0.25 + 0.23 * sin(time * 10) - m.rot * 0.31,
      size: s * 0.8,
    };
  return { x: m.x * 0.62 + 44 * s, y: m.y + 114 * s, rot: 0.16 + 0.14 * sin(time * 6), size: s * 0.79 };
}
function clothStory(m, r, dx) {
  const f = r ? smooth((age - 0.05) / 0.69) : 0;
  const p = spoonPoint(m, !won);
  const lifted = beat();
  let x = mix(-88 + dx * (r ? 0 : 0.55), p.x, f);
  let y = mix(116 - lifted * 14, p.y, f) - (won ? 95 : 216) * sin(f * pi);
  spoon(x, y, mix(1.19 + lifted * 0.13, p.rot, f) + 2 * pi * f, p.size);
  if (f > 0.93 && !won) label("Kling!", clamp(x - 35, -135, 105), y - 53, 23, gold, 4);
  if (!r) {
    for (let i = 0; i < 6; i++) {
      let dir = i % 2 ? -1 : 1,
        offset = dir * (78 + ((i * 59) % 71));
      if (records[0] === false)
        drop(offset, 122 - 39 * lifted * lifted - (i % 3) * 15, 4 + (i % 3), dir * 0.53);
      if (lifted > 0.79) line(offset, 104 - 6 * i, offset - dir * 19, 104 - 6 * i, "#fff4b9", 3.2);
    }
  }
}
function packageSnack(x, y, s, rotation) {
  at(x, y, rotation, s);
  pen("M-37 -21L0 -38L37 -20L35 21L-34 23Z", "#fff1b7", 4);
  pen("M-36 -20L0 2L37 -20L14 10L-31 20Z", "#daa162", 2);
  pen("M-36 -15L-10 3L-33 15M36 -14L18 3L33 16", null, 2, "#7d4b39");
  block(-8, -27, 13, 48, carmine, 2);
  pen("M-1 -25Q-32 -45 -16 -48L0 -31Q18 -51 20 -41Q26 -32 0 -25", gold, 3);
  back();
}
function crumbs(x, y, s) {
  at(x, y, 0, s);
  for (let j = 0; j < 12; j++) {
    at(24 * cos(j * 2.1) + j * 1.3, 26 * sin(j * 2.7), j);
    block(-4, -4, 8, 8, j % 2 ? gold : "#cd5820", 2);
    back();
  }
  back();
}
function costume(m) {
  const end = mode === "end";
  if (
    n >= 2 &&
    n <= 5 &&
    records[1] !== undefined &&
    !(domino && !records[1] && (n === 2 || travellingProp()))
  ) {
    const loose = !records[1],
      p = spoonPoint(m, loose);
    spoon(p.x, p.y, p.rot, p.size);
    if (loose) {
      oval(m.x - 63 * m.size, m.y + 6 * m.size, 5, 5, gold, 2);
      if (mode === "play" && age < 0.7 && n === 3)
        label("Ting!", m.x - 100 * m.size, p.y + 40, 24, gold, 5);
    }
  }
  if (n >= 3 && records[2] === false) teaCrash(m);
  if (n >= 3 && records[2] === true && (!domino || (records[1] && !travellingProp())))
    sprite(3, m.x + 44 * m.size, m.y - 41 * m.size, 26 * m.size, -0.19, 0.93);
  if (n > 3 && n <= 5 && records[3] === false) lid(m.x, m.y - 77 * m.size, 0.16, 0.76);
  if (n >= 5 && records[4] === false) {
    for (let j = 0; j < 6; j++)
      oval(
        m.x + (j % 2 ? 1 : -1) * (28 + ((j * 19) % 15)) * m.size,
        m.y + (13 + j * 3) * m.size,
        (5 + (j % 3)) * m.size,
        4 * m.size,
        "#53242a99",
      );
  }
  if (n > 5 && !end && records[5] === false) {
    pancake(m.x, m.y - 85 * m.size, 0.51, 0.29, m.rot + 0.1);
    crumbs(m.x - 16, m.y + 108, 0.66);
  } else if (n > 5 && !end && records[5] === true) {
    packageSnack(m.x - 32, m.y + 125, 0.59, -0.26 + sin(time * 11) * 0.12);
  }
  if (n > 6 && !end && records[6] === true) {
    // A dry fold tucked into the belt; the red stripe stays in the next panels.
    at(m.x + 30, m.y + 110, 0.29, 0.65);
    line(0, -11, 0, 66, ink, 8);
    pen("M-5 -26L-13 42L13 47L4 -26Z", carmine, 3);
    pen("M-2 -22L-3 42L6 42Z", gold, 1);
    pen("M0 66Q-3 88 -16 73", null, 7, ink);
    pen("M0 66Q-3 88 -16 73", null, 3, gold);
    back();
  }
}
function endingGag(m) {
  if (records[8] === false) cat(m.x, m.y - 128, 1, 0.12, 0.66);
  if (saved < 6 && records[3] === false) lid(m.x, m.y - 73, -0.13, 0.77);
  if (saved < 6 && records[5] === false) pancake(m.x, m.y + 39, 0.6, 0.35, 0.08);
}
function kitchenBack(W) {
  for (let d of [-1, 1]) {
    let x = d * Math.min(315, W * 0.38);
    at(x, -364, d * 0.06 * sin(time * 2));
    line(0, 0, 0, 152, ink, 15);
    line(0, 0, 0, 152, "#8790a3", 8);
    oval(0, 177, 48, 51, "#81889d", 5);
    oval(0, 177, 39, 41, "#3e354f", 3);
    pen("M-31 173Q-28 147 -8 147", null, 4, paper);
    back();
  }
}
function lid(x, y, angle, scale) {
  at(x, y, angle, scale);
  pen("M-88 0Q-80 -46 0 -44Q72 -47 88 0Z", "#8593b1", 5);
  pen("M-74 -7Q-61 -39 0 -39L-31 -8Z", "#d0fbfa", 0);
  pen("M-47 -15L-29 -30", null, 5, paper);
  oval(0, 0, 92, 10, "#48405a", 4);
  line(-86, -6, 86, -6, "#daf6ff", 4);
  block(-12, -57, 24, 15, shade, 3);
  oval(0, -59, 25, 11, carmine, 4);
  oval(-6, -62, 11, 3, light);
  back();
}
function pancake(x, y, sx, sy, angle = 0) {
  at(x, y, angle, sx, sy);
  let burnt = n === 4 ? acting() && !won : records[4] === false;
  oval(0, 9, 79, 68, burnt ? ink : "#ac421e", 5);
  oval(0, 0, 80, 67, burnt ? "#733b32" : sun, 5);
  oval(0, -3, 70, 58, burnt ? "#472238" : "#ffdb60", 3, burnt ? ink : "#dc7021");
  for (let i = 0; i < 27; i++) {
    let r = Math.sqrt(i) * 11;
    at(cos(i * 2.4) * r, sin(i * 2.4) * r * 0.81, i * 0.53);
    block(-6, -3, 12, 6, [ink, "#793729", paper, "#f4651c"][i % 4]);
    back();
  }
  back();
}
function cookPose(m, a, r, f) {
  let close = n === 3 && (grip !== null || (r && won)),
    grab = n === 5 && r && won;
  m.look = clamp(a.x * 0.007, -1, 1);
  m.up = n === 5 ? clamp((a.y - m.y) / 80, -1, 1) : 0.83;
  if (n === 5) m.x -= a.x * 0.38;
  for (let p of m.hands) {
    let d = p.d;
    p.front = true;
    if (n === 3) {
      p.x = close ? a.x + d * 19 : d * 117;
      p.y = close ? a.y + 2 : 43 + sin(time * 18 + d) * 10;
      p.open = close ? 0 : 1;
      p.ang = -d * 0.99;
      if (r && !won) {
        p.y -= f * 105;
        p.ang = d * 0.4;
      }
    } else if (n === 4) {
      p.x = d === 1 ? 143 : -113;
      p.y =
        d === 1 ? 80 + pull * 0.56 + (r ? 0 : 28 * beat() ** 3) - f * 61 : sin(age * 5) * 26 - f * 45;
      p.x += d * (r ? 0 : beat() * 7);
      p.open = d === 1 ? 0 : 1;
      p.ang = d === 1 ? 1.19 + beat() * 0.31 - 0.65 * f : -0.6;
    } else {
      p.x = grab ? mix(a.x + d * 77, d * 62, f) : clamp(a.x * 0.46 + d * 92, -144, 144);
      p.y = grab ? mix(a.y + 19, 50, f) : a.y * 0.44 + 36;
      p.ang = -d * 0.63;
      p.open = grab ? 1 - f : 1;
      p.front = grab;
    }
  }
}
function kitchen(m, a, r) {
  plank();
  let f = r ? smooth(age / 0.39) : 0;
  if (n === 3) {
    oval(0, 139, 130, 17, "#531c2a95");
    for (let j = 0; j < 8; j++) {
      let x = (j - 3.5) * 24;
      oval(x, 119, 11, 20 + sin(time * 19 + j) * 6, "#10d9ff", 2);
    }
    steam(-38, 57);
    steam(44, 58);
    for (let d of [-1, 1]) oval(d * 98, 86, 27, 12, ink);
    pen("M-89 66L-75 127Q0 154 75 127L89 66Z", "#bc1931", 5);
    pen("M-79 71L-68 118Q-10 136 39 123L65 75Z", "#f14622", 0);
    line(-67, 82, -62, 114, light, 7);
    oval(0, 67, 90, 14, "#481b37", 5);
    label("JAKA", 0, 106, 26, paper, 4);
    if (!r || !won)
      for (let i = 0; i < 13; i++) {
        let q = (time * 1.5 + i * 0.17) % 1;
        oval(sin(i * 16) * (60 + q * 72), 62 - q * (1 - q) * (r ? 820 : 140), 6, 6, warm, 2);
      }
    if (!r || won) {
      const angle = 0.13 * sin(time * 23) * (1 - charge);
      lid(a.x, a.y + 58, angle, 1);
      if (!r) mark(a.x + 59 * sin(angle), a.y + 58 - 59 * cos(angle), a.r);
      if (!r && resistance > 0.3) {
        for (let d of [-1, 1]) {
          const x = a.x + d * 76,
            y = a.y + 28;
          line(x, y, x + d * 12, y - 19, warm, 4);
          line(x + d * 11, y + 6, x + d * 24, y - 3, light, 3);
        }
      }
    } else {
      let q = clamp(age / 0.62);
      if (domino && q >= 1) {
        const flight = lidFlight(m);
        lid(flight.x, flight.y, flight.tilt, flight.scale);
      } else
        lid(
          mix(a.x, m.x, q),
          mix(a.y + 58, m.y - 78, q) - 139 * sin(pi * q),
          2 * pi * q + 0.16,
          1 - q * 0.24,
        );
    }
  } else if (n === 4) {
    const dip = r ? 0 : beat() ** 3;
    oval(0, 141, 106 - 10 * dip, 16, "#5f28398d");
    for (let j = 0; j < 8; j++) {
      const x = (j - 3.5) * 20;
      const h = 19 + sin(time * 19 + j) * 7 + progress * 12;
      oval(x, 124, 10, h, "#f26628", 2);
      oval(x, 131, 6, h * 0.75, gold);
    }
    at(0, 85 + 15 * dip + pull * 0.63 - f * 36, -0.19 * f + 0.065 * dip);
    oval(0, 0, 105, 28, "#3c3449", 6);
    line(78, 0, 156, -7, ink, 21);
    line(82, 0, 152, -7, "#b4542d", 11);
    oval(0, -8, 95, 18, ink);
    if (!r) {
      pancake(-12 + 15 * dip, -22 - 25 * (1 - dip), 1, 0.28, 0.04 * sin(time * 9));
      if (dip > 0.78)
        for (let d of [-1, 1])
          for (let i = 0; i < 3; i++) {
            let x = d * (46 + 12 * i);
            line(x, -44, x + 3 * d, -66 - 9 * i, warm, 3);
          }
    }
    back();
    if (r && domino) flyingMeal();
    else if (r) {
      let q = clamp(age / 1.58);
      pancake(-49 * q, 74 - 258 * sin(q * pi), 0.97, 0.25 + 0.56 * Math.abs(sin(age * 9)), age * 4);
      if (!won) steam(-20, -10);
    }
  } else {
    oval(0, 124, 98, 19, "#fff2d5", 5);
    oval(0, 124, 77, 11, "#64afbe", 2);
    const wrap = r && won ? smooth((age - 0.33) / 0.52) : 0;
    let y = r ? mix(a.y, won ? 38 + 49 * wrap : m.y, f) : a.y;
    if (!r) mark(a.x, y, a.r);
    pancake(
      a.x * (1 - f) - wrap * 34,
      y,
      0.84 - wrap * 0.58,
      mix(0.55 + 0.25 * sin(time * 5), 0.19, wrap),
      r ? f * 0.08 : progress * pi * 2,
    );
    if (r && won && age > 0.42) {
      let q = smooth((age - 0.42) / 0.37);
      packageSnack(-34 * q, 88 + 7 * (1 - q) - 6 * sin(q * pi), 0.98 * q, -0.22 * q);
    }
    if (r && !won && age > 0.38) {
      for (let d of [-1, 1]) {
        oval(m.x + d * 23, m.y, 13, 14, paper, 3);
        oval(m.x + d * 21, m.y, 4, 6, ink);
      }
    }
  }
}

// Stride in camera coordinates. Both soles face the direction of travel.
// Ground speed is constant during contact. The ankle then follows a lifted recovery arc.
function stride(d, phase) {
  const t = (phase + (d === 1 ? 0.5 : 0)) % 1;
  const stance = 0.41,
    step = clamp(t / stance),
    swing = clamp((t - stance) / (1 - stance));
  const high = sin(swing * pi);
  return {
    x: t <= stance ? mix(43, -43, step) : mix(-43, 43, smooth(swing)) - 18 * sin(2 * pi * swing),
    y: 155 - 54 * high ** 1.45,
    tilt: -0.67 * high + 0.28 * sin(2 * pi * swing),
    flat: t <= stance,
    stamp: step,
  };
}
function leg(hipX, hipY, footX, footY, d, tilt, sole) {
  const dx = footX - hipX,
    dy = footY - hipY,
    dist = Math.hypot(dx, dy) || 1;
  const offset = Math.sqrt(Math.max(0, 59 ** 2 - dist * dist * 0.25));
  let kneeX = (hipX + footX) * 0.5 + (offset * dy) / dist,
    kneeY = (hipY + footY) * 0.5 - (offset * dx) / dist;
  for (let [width, color] of [
    [34, ink],
    [27, d === 1 ? "#413b5a" : "#29213c"],
    [13, d === 1 ? "#69617c" : "#463955"],
  ])
    path(
      [
        [hipX, hipY],
        [kneeX, kneeY],
        [footX, footY],
      ],
      color,
      width,
    );
  at(footX, footY, tilt, d > 0 ? 1 : 0.89, d > 0 ? 1 : 0.93);
  block(-16, -17, 32, 18, "#665c7d", 3);
  pen("M-12 0L10 -1Q16 6 28 7Q39 9 34 22L-12 22Z", skin, 3);
  pen("M-16 16L11 17L24 5L28 7L22 16L38 15L37 24L-16 25Z", d > 0 ? "#05cf9e" : "#05978b", 3.5);
  line(-10, 20, 33, 20, light, 2);
  if (sole > 0.05) {
    at(9, 21, 0, 1, sole);
    pen("M-25 -5Q-4 -10 24 -7Q35 -5 27 7Q16 14 -16 11Q-30 10 -25 -5Z", "#064b54", 3.5);
    for (let i = 0; i < 5; i++) line(i * 9 - 16, -3, i * 9 - 13, 6, "#77e6a5", 2);
    back();
  }
  back();
}
function splashFoot(x, intensity, phase) {
  if (reduced || phase > 1 || phase < 0) return;
  let y = 180,
    span = 38 * intensity;
  oval(x, y, span * phase + 12, 2 + 4 * phase, null, 2, "#8afaff");
  for (let i = 0; i < 8; i++) {
    let j = (i % 2 ? 1 : -1) * (1 + (i % 4) * 0.26) * phase;
    drop(
      x + j * span,
      178 - phase * (1 - phase) * (68 + 23 * i) * intensity,
      (3 + (i % 3)) * (1 - 0.65 * phase),
      j,
    );
  }
}
// Side view for the chase. The four paw contacts are offset around a gallop.
function catRun(x, y, cycle, eager, turn) {
  const lift = (1 + sin(cycle * 2 * pi)) * 0.5;
  const coat = "#ff8a22",
    belly = "#fff0ce",
    stripe = "#a63c26";
  const angle = 0.08 * sin(cycle * 2 * pi + 0.6) - turn * 0.34;
  at(x, y, angle, 0.77);
  at(-29, -1, 0.23 * sin(cycle * 2 * pi + 0.8));
  pen("M4 5Q-31 13 -39 -16Q-42 -28 -34 -29Q-29 -30 -26 -20Q-16 -2 0 -8Z", coat, 4);
  pen("M-27 -9L-35 -5M-21 -2L-25 3", null, 4, stripe);
  back();
  for (let z of [-1, 1]) {
    for (let d of [-1, 1]) {
      let ph = (cycle + (z < 0 ? 0.22 : 0) + (d < 0 ? 0.47 : 0)) % 1;
      let down = ph < 0.35;
      let tx = d * 22 + cos(ph * pi * 2) * 18 + 7;
      let ty = down ? 32 + lift * 13 : 31 - 22 * sin(((ph - 0.35) / 0.65) * pi);
      const kneeX = d * 21 + 8 * sin(ph * 2 * pi) - 5 * d;
      for (let [color, width] of [
        [ink, 15],
        [z === 1 ? coat : stripe, 9],
      ]) {
        path(
          [
            [d * 21, -1],
            [kneeX, 12],
            [tx, ty],
          ],
          color,
          width,
        );
      }
      oval(tx + 4, ty, 9, 5.6, belly, 3, ink, down ? 0 : -0.21);
    }
    if (z === -1) {
      oval(-3, -2, 36 + lift * 4, 20 - lift * 3, coat, 4);
      pen("M-33 2Q0 15 29 0Q22 24 -13 15Q-27 12 -33 2", belly, 0);
      pen("M-23 -17L-14 -4L-13 -19L-4 -10L-2 -21", stripe, 1);
    }
  }
  at(21, -21 + 3 * sin(cycle * 2 * pi - 0.3), -0.07 - 0.1 * lift);
  pen("M-23 -4L-28 -32L-7 -21Q4 -25 12 -22L25 -32L23 -3Q28 7 17 14Q-8 26 -23 10Z", coat, 3.5);
  pen("M-21 -25L-11 -19L-20 -15M19 -25L14 -19L21 -14", "#ff827f", 1.6);
  pen("M-10 -19L-3 -11L-3 -22L4 -13L7 -21", stripe, 1);
  pen("M-20 6Q-2 -1 8 4Q17 -5 23 2Q25 10 11 15Q-11 22 -20 6", belly, 0);
  for (let d of [-1, 1]) {
    oval(d * 10 + 4, -6, 8.7, 10, belly, 2.3);
    oval(d * 10 + 7, -8, 3.7, 5, ink);
    oval(d * 10 + 8, -10, 1.4, 1.4, "white");
  }
  pen("M4 2L12 2L9 6Z", "#f96a53", 1.4);
  if (eager) {
    oval(8, 10, 5, 4, ink);
    pen("M5 10Q8 11 11 10Q13 20 8 18Q3 16 5 10", "#f7736f", 1.3);
  } else pen("M0 7Q4 12 8 6Q12 12 17 6", null, 2);
  pen("M-8 5L-26 2M-7 8L-27 10", null, 1.8);
  back();
  back();
}

function chase(W, x, hip, r) {
  if (n === 8) return;
  const running = records[5] !== undefined && (!r || n !== 7 || age < 0.65 || practice);
  if (!running) return;
  let p = time * 3.18,
    jump = 0.5 + 0.5 * sin(p * 2 * pi),
    lost = records[5] === false;
  let px = clamp(x - 131 + 11 * sin(age * 4), -W * 0.5 + 54, -119),
    py = 150 - 10 * jump;
  if (lost)
    for (let i = 0; i < 8; i++) {
      let q = (time * 1.33 + i * 0.145) % 1;
      at(mix(x - 27, px, q), hip - 32 + 114 * q - 28 * sin(q * pi) + 7 * sin(i * 3), q * 9);
      block(-2, -3, 6, 5, i % 2 ? gold : light, 1.5);
      back();
    }
  if (n === 7 && r) {
    px = mix(mix(px, -109, smooth(age / 0.31)), -74, smooth((age - 0.46) / 0.19));
    py = mix(py, 117, smooth(age / 0.65)) - 28 * sin(pi * clamp((age - 0.26) / 0.39));
    if (practice && age > 0.65) {
      const settle = smooth((age - 0.65) / 0.22);
      if (mode === "review" || age >= 0.87) {
        cat(-64, 141, 1, 0.08, 0.5);
        return;
      }
      px += 10 * settle;
      py += 24 * settle;
    }
  }
  catRun(px, py, p, lost, r ? smooth(age / 0.65) : 0);
  if (age < 0.95 && n === 6) label(lost ? "Remah!" : "Bekal!", px, py - 60, 21, gold, 5);
}
function streetDecor(W, H) {
  if (W < 640) return;
  // A hand-painted alley sign and a shop awning frame the action in landscape.
  for (let d of [-1, 1]) {
    let x = d * (W * 0.5 - 109);
    if (d === -1) {
      at(x, -64, -0.07, clamp(W / 1120, 0.74, 1.1));
      line(0, -160, 0, 320, ink, 15);
      line(-2, -160, -2, 320, "#84604d", 6);
      at(0, -44, 0.019 * sin(age * 4));
      strip(182, 62, "#136561", 5);
      fitLabel("Kampung Apes", 0, -11, 22, 160, paper, 1, false);
      label("RT 11", 0, 14, 19, gold, 3);
      back();
      back();
    } else {
      at(x, 110, 0.04, 0.84);
      for (let i = 0; i < 2; i++) {
        oval(0, 53 - i * 49, 43, 44, "#123c3e", 4);
        oval(0, 53 - i * 49, 28, 30, "#337e77", 3);
      }
      block(-57, -8, 114, 93, "#914736", 5);
      block(-59, -6, 118, 18, "#ed803d", 4);
      for (let i = -2; i < 3; i++) line(i * 21, 13, i * 21, 82, "#562937", 3);
      for (let i = -3; i <= 3; i++) {
        at(i * 4, 0, i * 0.39);
        pen("M0 10Q-57 -27 -20 -109Q23 -72 0 10Z", "#14704a", 4);
        pen("M0 10L-17 -84", null, 3, "#b1c445");
        back();
      }
      back();
    }
  }
}

function rain(W, H) {
  c.beginPath();
  for (let i = 0; i < (reduced ? 29 : 114); i++) {
    let x = (W * (((i * 0.3763 - time * 0.28) % 1) + 0.5)) % W;
    if (x < 0) x += W;
    let y = H * (((i * 0.731 + time * (1.2 + (i % 3) * 0.34)) % 1) - 0.5);
    c.moveTo(x - W / 2, y);
    c.lineTo(x - W / 2 - 4, y + 11 + (i % 9));
  }
  c.strokeStyle = "#d5fcff97";
  c.lineWidth = 1.35;
  c.stroke();
  for (let i = 0; i < (reduced ? 6 : 21); i++) {
    let p = (time * 1.49 + i * 0.271) % 1;
    c.globalAlpha = 1 - p;
    oval(W * (((i * 0.719) % 1) - 0.5), 84 + ((i * 47) % 149), 21 * p, 4 * p, null, 1.5, "#80eafc");
  }
  c.globalAlpha = 1;
}
function tyre(x, y, r, angle, flat = 1) {
  at(x, y, angle, r / 59, (r * flat) / 59);
  ring(0, 0, 44, ink, 31);
  ring(0, 0, 44, "#3d394d", 24);
  ring(0, 0, 34, "#aca6b5", 4);
  for (let j = 0; j < 19; j++) {
    c.rotate((pi * 2) / 19);
    line(0, -56, 7, -47, ink, 3);
  }
  pen("M-44 -10Q-40 -36 -13 -44", null, 4, "#8fb4c6");
  back();
}
function umbrella(x, y, rotate, flip) {
  at(x, y, rotate);
  line(0, 9, 0, -188, ink, 10);
  line(0, 9, 0, -188, "#9fced7", 4);
  pen("M0 -12V19Q-1 42 -20 29L-23 21", null, 19, ink);
  pen("M0 -12V19Q-1 42 -20 29L-23 21", null, 11, gold);
  at(0, -158, 0, 1, 1 - flip * 1.69);
  pen(
    "M-152 0Q-124 -79 0 -80Q129 -78 152 0Q122 -25 83 1Q39 -18 0 1Q-39 -18 -83 1Q-114 -22 -152 0Z",
    carmine,
    5,
  );
  pen(
    "M-83 1Q-79 -62 0 -80Q-9 -53 0 1Q-34 -20 -83 1Z M83 1Q78 -58 0 -80Q125 -76 152 0Q114 -25 83 1Z",
    gold,
    3,
  );
  pen("M-116 -37Q-94 -62 -59 -65", null, 5, paper);
  for (let dx of [-152, -83, 0, 83, 152]) oval(dx, 0, 4, 4, ink);
  block(-4, -93, 8, 15, ink);
  back();
  back();
}
// In a wide shot the camera pans to the sole. Keep Jaka's reaction in a cut-in.
function jumpPanel(W, H, m, vault) {
  if (W < 875 || vault < 0.12) return;
  const q = smooth((vault - 0.12) / 0.64),
    width = Math.min(325, W * 0.24),
    height = width * 0.61;
  const x = W * 0.31 + (1 - q) * W * 0.39;
  at(x, -H * 0.185, -0.069);
  c.beginPath();
  c.moveTo(-width * 0.44, -height * 0.59);
  c.lineTo(width * 0.57, -height * 0.44);
  c.lineTo(width * 0.44, height * 0.47);
  c.lineTo(-width * 0.58, height * 0.57);
  c.closePath();
  c.lineWidth = 16;
  c.strokeStyle = ink;
  c.stroke();
  c.lineWidth = 8;
  c.strokeStyle = paper;
  c.stroke();
  c.clip();
  block(-width, -height, width * 2, height * 2, won ? "#008882" : "#d1332a");
  rays(0, 0, height * 0.54, won ? "#90ffc895" : "#ffd352ac", 37);
  head({
    ...m,
    x: 7,
    y: height * 0.05,
    rot: won ? -0.14 : 0.14,
    size: width / 171,
    look: -0.46,
    up: 0.48,
  });
  back();
}
function streetScene(a, r, W, H) {
  const jump = n === 7,
    storm = n === 6,
    rescue = n === 8,
    spill = jump && r && !won;
  const f = r ? smooth(age / 0.38) : 0;
  const plant = jump
    ? smooth((progress - 0.33) / 0.17)
    : storm
      ? charge * 0.76
      : smooth((progress - 0.33) / 0.45) * 0.77;
  const phase = ((r ? lead + duration * progress : age) * 1.92) % 1,
    pace = sin(phase * 2 * pi);
  const crouch = jump ? plant * (1 - (r ? smooth((age - 0.07) / 0.12) : 0)) : 0;
  const t = r ? clamp((age - 0.09) / 0.72) : 0;
  const vault = jump && r ? 4 * t * (1 - t) : 0;
  const whip = storm
    ? r
      ? won
        ? 0
        : clamp(age / 0.35) * 21
      : grip !== null
        ? resistance * 22
        : sin(progress * 12) * 12
    : 0;
  const preload = jump ? (r ? lastPull * (1 - smooth(age / 0.12)) : pull) / 40 : 0;
  const landing = jump && r && won ? sin(pi * clamp((age - 0.785) / 0.235)) : 0;
  let cx = storm
    ? -31 - whip * 0.74
    : jump
      ? -42 + 8 * preload + (won ? 91 * smooth(t) : 9 * f)
      : mix(58, -53, smooth(progress / 0.62)) * (1 - f);
  let lift = jump
    ? (won ? 115 : 39) * vault
    : storm && r && !won
      ? 64 * sin(pi * clamp(age / 0.72))
      : 0;
  const weight = plant * (1 - f);
  let hip =
    50 +
    13 * Math.abs(pace) * (1 - f) * (1 - weight) +
    weight * 16 +
    13 * crouch +
    Math.max(0, preload) * 7 +
    landing * 23 -
    lift +
    (spill ? 45 * f : 0);
  let roll = spill
    ? -0.48 * f
    : 0.108 +
      pace * 0.05 * (1 - f) * (1 - weight) +
      0.12 * crouch +
      (storm ? -0.076 - whip * 0.009 - 0.13 * charge : 0) +
      (rescue ? -0.14 : 0);
  const hx = cx + 154 * sin(roll),
    hy = hip - 154 * cos(roll);
  const ahead = rescue ? flight(clamp(progress + 0.087)) : a;
  let m = {
    x: hx,
    y: hy,
    rot: roll + (spill ? -0.18 * f : rescue ? clamp((ahead.x - hx) * 0.002, -0.16, 0.16) - 0.084 : 0),
    size: 0.59,
    look: rescue ? clamp((ahead.x - hx) / 50, -1, 1) : 0.79,
    up: jump ? 0.92 : storm ? -0.46 : mix(clamp((ahead.y - hy) / 76, -1, 1), won ? 0.7 : -0.97, f),
    mood: r && won && age > 0.24 ? 1 : spill ? -1 : 0,
    panic: 0.9,
    wet: wet || (storm && grip === null && !r),
    effort: storm ? charge : crouch * 0.42,
    hands: [],
  };
  cover(
    street,
    reduced ? 1.11 : 1.1 + 0.05 * progress,
    0.48 + (reduced ? 0 : 0.045 * sin(time * 1.1)),
    0.51,
  );
  block(0, 0, w, h, "#10144745");
  c.translate(w / 2, h / 2);
  c.scale(u, u);
  frameStage(W, H);
  streetDecor(W, H);
  const cam = r && !reduced && !showingPanel(),
    feetFocus = cam && jump ? vault : 0;
  const kick = cam ? Math.exp(-age * 5) : 0;
  const zoom =
    1 + (portrait ? 0.24 : 0.53) * feetFocus + 0.39 * (!jump && cam ? sin(pi * clamp(age / 1.12)) : 0);
  const trackUp = jump ? clamp((710 - H) * 0.66, 0, 56) : 0;
  at(
    -cx * 0.41 * feetFocus + 5 * kick * sin(time * 78),
    -trackUp * (1 - f) + (portrait ? 28 : -80) * feetFocus + (zoom - 1) * (!jump ? 108 : 0),
    reduced ? 0 : -0.084 * feetFocus + 0.024 * pace * (1 - plant) * (1 - f),
    zoom,
  );
  if (cam && age < 0.3) rays(cx, hip, 154 + age * 300, "#fffcd088", 34);
  rain(W, H);
  oval(cx, 181, 102 - lift * 0.46, 17, "#1c13348a");
  if (!jump || !r) chase(W, cx, hip, r);
  for (let d of [-1, 1]) {
    const foot = stride(d, phase);
    const brace = r ? smooth(age / 0.16) : plant;
    let footX = cx + mix(foot.x, d * (jump ? 35 : 43), Math.max(brace, plant));
    let footY = mix(foot.y, 155, Math.max(brace, plant));
    let tilt = foot.tilt * (1 - Math.max(brace, plant)),
      sole = 0;
    if (jump && r) {
      footX += spill ? d * 47 * f : d * vault * 19;
      footY -= lift * (d === 1 ? 1.26 : 1.1);
      tilt += (d === 1 ? -0.63 : -0.91) * vault;
      sole = vault * (d === 1 ? 1 : 0.6);
    } else if (storm) footY -= lift * (d === 1 ? 0.78 : 1.18);
    if (jump) {
      // Keep the supporting sole fixed while the wrist and hips load the jump.
      footX -= 8 * preload;
      if (!r && inside()) {
        const spread = reduced ? 1 : 0.82 + 0.18 * sin(age * 12);
        oval(footX + 9, 178, 36 * spread, 5, "#65f1f877", 2.2, paper);
      }
    }
    leg(cx + d * 17, hip, footX, footY, d, tilt, sole);
    if (foot.flat && !r && plant < 0.35) splashFoot(footX, 0.71, foot.stamp);
    if (jump && r && won) splashFoot(footX, 1.2, (age - 0.78) / 0.28);
  }
  // Shoulder, elbow and hand stay linked as the centre of mass changes.
  const torso = { ...m, x: 0, y: 0, size: 1 };
  for (let d of [-1, 1]) {
    let x = cx + d * 64 + pace * d * 33 * (1 - weight) * (1 - f);
    let y = hip - 70 + pace * d * 34 * (1 - weight) * (1 - f);
    let open = 0.86,
      ang = 0.56 * d;
    if (storm && d === 1) {
      x = a.x;
      y = a.y;
      open = grip !== null || r ? 0 : 0.8;
      ang = -1.28;
    } else if (storm) {
      x -= charge * 17;
      y -= charge * 18 + whip * 0.5;
    }
    if (jump) {
      x = mix(x, cx + d * 64 - (d === 1 ? 4 : 24), crouch) - preload * 10;
      y += 48 * crouch;
      ang += crouch * 0.86;
      if (r) {
        x = mix(x, cx + d * (95 + vault * 13), smooth(age / 0.16));
        y -= 66 * vault + 27 * f;
        if (spill && d === -1) {
          x -= 24 * f;
          y += 78 * f;
        }
      }
    }
    if (rescue) {
      const hold = r && won ? smooth(age / 0.41) : 0;
      const reach = smooth((progress - 0.24) / 0.34) * (1 - f);
      x = mix(x, clamp(ahead.x * 0.55 + d * 67, -144, 147), reach);
      x = mix(x, cx + d * 33, hold);
      y = mix(mix(-75, 8, progress) - 42 * reach, 10, hold);
      ang = -d * 0.78;
      open = 1 - hold;
    }
    arm(
      hx + d * 29 * cos(roll) - 60 * sin(roll),
      hy + 60 * cos(roll) + d * 29 * sin(roll),
      x,
      y,
      d,
      0.62,
    );
    m.hands.push({ x, y, d, open, ang });
  }
  at(hx, hy, roll, 0.59);
  body(torso);
  back();
  head(m);
  costume(m);
  if (storm) {
    const fold = r && won ? smooth((age - 0.49) / 0.5) : 0;
    if (fold > 0) {
      at(a.x, a.y, fold * -0.44, 1 - 0.91 * fold, 1 - 0.45 * fold);
      umbrella(0, 0, -0.19, 0);
      back();
    } else umbrella(a.x, a.y, -0.19 + whip * 0.016 * (1 - charge), r && !won ? smooth(age / 0.23) : 0);
    if (!r) {
      mark(a.x, a.y + 4, a.r);
      for (let i = 0; i < 5; i++) {
        const q = (time * 1.55 + i * 0.23) % 1;
        const x = 176 - 123 * q,
          y = -153 + 23 * i;
        line(x, y, x + 25 * sin(pi * q), y - 5, "#c2fbffcd", 2.5);
      }
    }
  } else if (jump) {
    const tx = mix(243, -6, progress),
      ty = 129 - 9 * Math.abs(sin(18 * progress));
    if (!r) {
      tyre(tx, ty, 45 + 12 * progress, -time * 8.3);
    } else if (won) tyre(mix(tx, -263, smooth((age - 0.07) / 0.79)), ty, 55, -time * 12);
    else
      tyre(
        mix(tx, cx - 4 * f, f),
        mix(ty, hip - 32, f) - 53 * vault,
        57,
        -age * 7 * (1 - f),
        1 - f * 0.49,
      );
    if (spill && age > 0.47) splash(0, 171, age - 0.47);
  } else {
    if (records[7] === false) tyre(cx, hip - 32, 58, 0, 0.44);
    const q = r ? smooth(age / 0.47) : 0;
    let y = mix(a.y, won ? -24 : m.y - 79, q) - (r && !won ? 106 * sin(q * pi) : 0);
    let x = mix(a.x, won ? cx : m.x, q);
    if (!r) {
      line(x - 15, y - 79, x - 18, y - 52, paper, 3);
      line(x + 12, y - 93, x + 10, y - 62, paper, 2);
      mark(x - 2, y - 9 + 4 * sin(time * 4 + 1), a.r);
    }
    cat(x, y, 1, r ? 1 - q : 0.76, 0.54);
  }
  for (let p of m.hands) hand(p.x, p.y, p.d, p.ang, p.open, 0.65);
  if (jump && r) chase(W, cx, hip, r);
  if (jump && r && age >= 0.65 && !practice) {
    const q = clamp((age - 0.65) / Math.min(0.79, reactionLength() - 0.65));
    cat(mix(-74, -115, q) + 137 * sin(pi * q), 117 - 258 * q - 154 * sin(q * pi), 1, 0.95, 0.47);
  }
  if (r && won && !reduced && !showingPanel()) shower(cx, 4, age);
  back();
  if (jump && cam) jumpPanel(W, H, m, vault);
  back();
}

// A tilted comic panel previews the next location during locked story beats.
function segue(W, H) {
  if (mode !== "react" || k !== 2 || n === 8) return;
  let t = age - reactionLength() + 1.03;
  if (t < 0) return;
  let f = reduced ? 1 : smooth(t / 0.21),
    x = (1 - f) * (W + 80),
    y = H * 0.19;
  let bh = Math.min(0.3 * H, 234);
  at(x, y, -0.066);
  block(-W, -bh * 0.5 - 8, W * 2, bh + 16, paper, 6);
  c.beginPath();
  c.rect(-W, -bh * 0.5, 2 * W, bh);
  c.clip();
  block(-W, -bh * 0.5, W * 2, bh, n === 2 ? "#b52720" : "#163167");
  rays(0, 0, 85, n === 2 ? "#ff9c296b" : "#44deff65", 72);
  if (n === 2) {
    let hop = Math.abs(sin(t * 14));
    at(-78, 24, 0.07 * sin(t * 15), 0.74 + 0.18 * t);
    pen("M-89 0L-75 69Q0 96 75 69L89 0Z", "#c8202a", 5);
    oval(0, 0, 90, 13, ink);
    label("JAKA", 0, 38, 26, warm, 4);
    lid(0, -34 * hop, 0.1 * hop, 1);
    back();
    if (records[1] === false) spoon(-132, -18, pi - 0.33 + t * 0.69, 0.78);
    else if (records[2]) sprite(3, -138, -32, 38, 1.19 * t);
    label("Klotak!", 75, -20, 43, gold, 6);
    label("Dari dapur?!", 73, 23, 24, paper, 5);
  } else {
    for (let j = 0; j < 45; j++) {
      let py = ((time * 300 + j * 57) % 270) - 135,
        px = W * (((j * 0.283) % 1) - 0.5);
      line(px, py, px - 8, py + 16, "#bdedff99", 2);
    }
    cat(87, 18, 1, 0.59, 1.05 + 0.13 * t);
    label("Meooong!", -70, -18, 41, gold, 7);
    label(records[5] ? "Bau bekal!" : "Bau remah!", -73, 24, 21, paper, 5);
  }
  back();
}

// Interactive title splash uses the same joints, ink and props as gameplay.
function splashPage() {
  cover(bg, 1.14, 0.46, 0.5);
  const fade = c.createLinearGradient(0, 0, portrait ? 0 : w, portrait ? h : 0);
  fade.addColorStop(0, portrait ? "#17456939" : "#006d7bfa");
  fade.addColorStop(0.42, "#082a4c30");
  fade.addColorStop(1, portrait ? "#2a123edf" : "#0b203000");
  block(0, 0, w, h, fade);
  let scale = portrait ? Math.min(h / 487, w / 333) : Math.min(h / 370, w / 671);
  let cx = w * (portrait ? 0.49 : 0.682),
    cy = h * (portrait ? 0.35 : 0.445);
  at(cx, cy, 0, scale);
  rays(0, 0, 161, "#fff2b574", 49);
  let m = {
    x: 8 * sin(time * 2),
    y: 3 * sin(time * 4),
    size: 1.06,
    rot: -0.19 + 0.07 * sin(time * 3),
    panic: 1,
    wet: false,
    mood: 0,
    effort: 0,
    look: 0.81,
    up: -0.31,
  };
  let rx = 113 + 7 * sin(time * 4),
    ry = 37 + 10 * cos(time * 3);
  arm(-53, 103, -111, 41, -1, 1);
  arm(53, 103, rx, ry, 1, 1);
  body(m);
  head(m);
  at(0, 81, 0.09);
  cloth(0, 0);
  back();
  at(-102, 71, -0.32, 0.85);
  tube({ x: 0, y: 0 }, false);
  back();
  hand(-112, 85, -1, -1.26, 0.1, 1.02);
  hand(rx, ry, 1, 0.16, 1, 1.23);
  if (GG.direct) {
    dominoSplash(107, 85);
  } else {
    sprite(2, 115, 145, 81, 0.12 * sin(time * 4));
    sprite(
      3,
      121 + 15 * sin(time * 2),
      -62 + 10 * sin(time * 4),
      61,
      -0.29 + 0.24 * sin(time * 3),
      0.87,
    );
    for (let i = 0; i < 4; i++) {
      let ph = time * 2 + i * 1.57;
      at(120 + 43 * cos(ph), -61 + 45 * sin(ph), ph, 0.83 + 0.2 * sin(time * 6 + i));
      pen("M0 -12L3 -2L9 0L2 3L0 12L-2 3L-10 0L-3 -2Z", paper, 1);
      back();
    }
    if (!portrait && w / h > 1.54) cat(213, 148, 1, 0.59, 0.76);
  }
  back();
  printTone();
}
