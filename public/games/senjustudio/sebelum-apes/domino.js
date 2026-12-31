// One deterministic run. The original 9-scene rules are unchanged when domino is null.
const GG = (() => {
  const args = new URLSearchParams(location.search);
  const pick = (key, valid, otherwise) => (valid.includes(args.get(key)) ? args.get(key) : otherwise);
  const mode = pick("ggMode", ["day", "friend", "story"], "premium");
  const seed = args.get("ggSeed") || "";
  const validSeed = /^[A-Z0-9]{1,12}$/.test(seed) ? seed : "";
  return {
    mode,
    seed: validSeed,
    look: pick("ggLook", ["senja", "festival"], "classic"),
    direct: mode !== "premium",
    // Chromium exposes file:// here, but serializes the sender of postMessage as "null".
    origin: location.protocol === "file:" ? "null" : location.origin,
    mix: { music: 1, fx: 1, voice: 1, muted: false },
  };
})();
let domino = null,
  voiceBus = null;
const finalCatch = () => domino !== null && domino.step === 4;
const darkSound = () =>
  muted || GG.mix.muted || paused || document.hidden || mode === "menu" || mode === "study";
function sendGG(type, fields = {}) {
  if (window.parent === window) return;
  window.parent.postMessage(
    { type: "gg:" + type, game: "sebelum-apes", ...fields },
    GG.origin === "null" ? "*" : GG.origin,
  );
}
function ggContext() {
  return {
    mode: domino ? GG.mode : "classic",
    seed: domino ? domino.seed : GG.seed,
    practice: !!practice,
  };
}
function ggStart() {
  sendGG("start", ggContext());
}
function ggResult(success, title, detail) {
  sendGG("result", {
    ...ggContext(),
    success: !!success,
    score: practice ? 0 : Math.max(0, Math.floor(score)),
    title,
    detail,
  });
}
function ggMoment(ok) {
  const close =
    ok && (finalCatch() ? domino.error > domino.radius * 0.74 : (1 - progress) * duration < 0.37);
  const title = domino ? domino.steps.at(-1).headline : ok ? story[n].yes : story[n].no;
  sendGG("moment", { ...ggContext(), title, cue: ok ? (close ? "near" : "trick") : "oops" });
}
function readGG(e) {
  if (
    parent === window ||
    e.source !== parent ||
    e.origin !== GG.origin ||
    (GG.origin === "null" && location.protocol !== "file:")
  )
    return;
  const data = e.data;
  if (!data || data.type !== "gg:mix") return;
  for (let name of ["music", "voice", "fx"])
    if (Number.isFinite(data[name])) GG.mix[name] = clamp(data[name]);
  if (typeof data.muted === "boolean") GG.mix.muted = data.muted;
  if (typeof volume !== "function") return;
  if (GG.mix.muted) hush();
  volume();
}
window.addEventListener("message", readGG);
// Independent route numbers are fixed at entry. No outcome, frame rate, look or retry alters this plan.
function dominoRoute(seed) {
  let state = 0x811c9dc5;
  for (let x of seed) state = Math.imul(state ^ x.charCodeAt(0), 16777619) >>> 0;
  const next = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const sign = () => (next() > 0.5 ? 1 : -1);
  return Object.freeze({
    flow: sign(),
    edge: sign(),
    bounce: sign(),
    wind: sign(),
    hit: 82 + Math.floor(next() * 34),
    phase: next() * 1.6 - 0.8,
    speed: 0.92 + next() * 0.155,
    spring: next() > 0.5 ? 2 : 3,
    hold: 0.82 + next() * 0.22,
    gust: next() * 0.24 + 0.21,
  });
}
function newDomino() {
  const seed = GG.seed || "RT11";
  return {
    seed,
    plan: dominoRoute(seed),
    step: 0,
    steps: [],
    inspect: 0,
    aim: 0,
    basket: 0,
    velocity: 0,
    radius: 52,
    drop: 0,
    touched: false,
    error: 0,
    clock: 0,
  };
}
const dominoObject = () => (records[1] === false ? "sendok" : "koin");
const dominoSide = () => domino.plan.edge * (records[0] === false ? -1 : 1);
const directionName = (s) => (s < 0 ? "kiri" : "kanan");
function dominoEntry() {
  const D = domino,
    route = D.plan;
  const spoon = records[1] === false;
  const recover = records[n === 8 ? (records[2] ? 4 : 3) : n - 1] === false;
  D.recover = recover;
  D.at = time;
  D.cueTime = Number.isFinite(song.currentTime) ? song.currentTime : 0;
  if (n === 1) side = dominoSide();
  if (n === 2) side = route.bounce * (spoon ? -1 : 1);
  const norm = [3.08, 3.12, spoon ? 2.9 : 3.04, n === 3 ? 2.86 : 3.09, recover ? 3.04 : 2.87][D.step];
  duration = norm / route.speed;
  if (finalCatch()) {
    D.radius = 44 + Math.min(4, D.steps.filter((x) => x.ok).length) * 4;
    D.drop = route.wind * (recover ? -1 : 1) * (records[2] === false ? -1 : 1) * route.hit;
    D.aim = 0;
    D.basket = 0;
    D.velocity = 0;
    D.touched = false;
    D.error = 0;
  }
  D.from = dominoCause();
  D.intervals = k === 1 ? dominoWindows() : null;
  // Repeatable tempo ladder. A messy hand-off leaves a little more room to read the next cue.
  const rate =
    ([1, 1.055, 1.106, 1.157, 1.207][D.step] - (D.recover ? 0.025 : 0)) *
    (0.99 + (route.speed - 1) * 0.28);
  song.playbackRate = rate * (practice?.speed === slow ? 0.92 : 1);
  if (D.step > 0) {
    fx(D.recover ? 274 : 522, D.recover ? 133 : 800, 0.12, 0.14, "triangle");
    sample(
      D.step === 1 ? 1 : D.step === 2 ? (spoon ? 5 : 3) : D.step === 3 ? 6 : 8,
      0.61,
      D.recover ? 0.86 : 1.18,
      0.08,
    );
  }
}
function dominoCause() {
  if (n === 0) return "Jaga bakul Oyen!";
  if (n === 1) return records[0] ? "Taplak masih kering" : "Taplak tersiram!";
  if (n === 2) return records[1] ? "Koin terpental!" : "Sendok terbang!";
  if (n === 4) return dominoObject() === "sendok" ? "Sendok kena wajan!" : "Koin kena wajan!";
  if (n === 3) return "Teh kena kompor!";
  if (records[2]) return domino.recover ? "Asap bikin Oyen kabur!" : "Oyen mengejar martabak!";
  return domino.recover ? "Oyen naik tutup panci!" : "Oyen lompat dari rak!";
}
function dominoTip(keys = keyboard) {
  if (finalCatch()) return keys ? "Panah kiri / kanan ke jejak Oyen" : "Geser bakul ke jejak Oyen";
  if (n === 1) return (keys ? "Panah " : "Geser ") + directionName(side) + " saat jarum hijau";
  if (n === 2) return (keys ? "Spasi" : "Ketuk") + " " + dominoObject() + " saat hijau";
  if (n === 4) return keys ? "Panah atas saat jarum hijau" : "Geser ke atas saat jarum hijau";
  if (n === 3) return keys ? "Tahan Spasi sampai rapat" : "Tahan tutup sampai rapat";
  return keys ? "Tahan Spasi sampai penuh" : "Tahan ujung selang sampai penuh";
}
function dominoName() {
  return finalCatch()
    ? "Bakul Oyen"
    : n === 2 && records[1] === false
      ? "Sendok terbang"
      : n === 1 && records[0]
        ? "Taplak kering"
        : names[n];
}
function dominoHold() {
  return n === 3 ? 0.76 + (domino.plan.hold - 0.82) * 0.74 : domino.plan.hold;
}
function dominoWaves() {
  return n === 1 ? (records[0] ? domino.plan.spring : 5 - domino.plan.spring) : 3;
}
function dominoWindows() {
  const beats = dominoWaves(),
    limit = Math.acos(51 / 140) / (beats * pi);
  return Array.from({ length: beats }, (_, i) => [i / beats + limit, (i + 1) / beats - limit]);
}
function dominoTarget(p) {
  const plan = domino.plan;
  if (n === 0) {
    const a = smooth(p / 0.13) * p;
    return {
      x: plan.flow * (72 * cos(a * 10 + plan.phase) + 29 * sin(a * 14)),
      y: 45 + 25 * sin(a * 14 + plan.phase),
      r: 68,
    };
  }
  if (n === 1 || n === 4) return { x: -140 * cos(dominoWaves() * pi * p), y: 92, r: 64 };
  if (n === 2) return dominoArc(p);
  if (n === 3)
    return {
      x: plan.flow * 24 * sin(p * 15 + plan.phase),
      y: 6 - 41 * Math.abs(sin(p * 14 + plan.phase)) ** 3,
      r: 63,
    };
  return oyenFall(p);
}
function dominoArc(p) {
  const high = records[1] === false;
  if (high) {
    // A tumbling spoon overshoots the middle of the table, then drops steeply into the cup.
    return {
      x: side * (-123 + 222 * p - 92 * p ** 3 + 62 * sin(pi * p)),
      y: 84 - 154 * 4 * p * (1 - p) - 28 * p,
      r: 60,
    };
  }
  const q = p * 2,
    j = q >= 1 ? 1 : 0,
    t = q - j;
  return {
    x: side * (j ? mix(114, 0, t) : mix(-114, 114, t)),
    y: 93 - (j ? 36 * t : 0) - 4 * t * (1 - t) * (j ? 139 : 167),
    r: 55,
  };
}
function oyenFall(p) {
  const D = domino,
    dir = Math.sign(D.drop),
    x = D.drop,
    q = smooth(p / 0.86);
  // The first perch points across the street. A startled cat rebounds off the opposite awning.
  let px = mix(-dir * 116, x, q),
    py = -125 - 73 * sin(pi * p) + 221 * p * p * p;
  if (D.recover) {
    const t = D.plan.gust + 0.105;
    const first = p < t;
    const rest = first ? p / t : (p - t) / (1 - t);
    px = first ? mix(dir * 80, -dir * 117, rest) : mix(-dir * 117, x, smooth(rest / 0.85));
    py = first ? -136 + 57 * rest - 58 * sin(pi * rest) : -79 + 175 * rest - 145 * sin(pi * rest);
  }
  return { x: px, y: py, r: 52 };
}
function pawReady(p = progress) {
  return p >= (domino.recover ? domino.plan.gust + 0.105 : 0.17);
}
function aimBasket(x) {
  if (!finalCatch() || mode !== "play" || paused || age > duration + lead + EPS) return;
  const D = domino;
  D.touched = true;
  D.aim = clamp(x, -119, 119);
  if (Math.abs(D.aim - D.drop) <= D.radius * 0.69) D.aim = D.drop;
}
function updateBasket(dt, last) {
  const D = domino,
    diff = D.basket - D.drop;
  // Analytic critical damping makes catch decisions identical at 30, 60 and 120 Hz.
  const rate = 23,
    delta = D.basket - D.aim,
    k = D.velocity + rate * delta,
    e = Math.exp(-rate * dt);
  D.basket = D.aim + (delta + k * dt) * e;
  D.velocity = (D.velocity - rate * k * dt) * e;
  if (
    pawReady() &&
    Math.abs(D.basket - D.drop) <= D.radius &&
    (!pawReady(last) || Math.abs(diff) > D.radius)
  ) {
    clink();
    fx(415, 800, 0.092, 0.15, "sine");
  }
  if (D.recover && last < D.plan.gust + 0.105 && progress >= D.plan.gust + 0.105) sample(8, 0.76, 1.32);
  if (last < 0.7 && progress >= 0.7) sample(9, 0.66, 1.14, 0, true);
  if (age > duration + lead + EPS) {
    // A last-sample placement is a legal save even before the spring comes to rest.
    D.error = Math.abs(D.aim - D.drop);
    const caught = D.touched && D.error <= D.radius + EPS;
    if (!caught)
      note = trouble(D.touched ? "basket" : "idleBasket", "Oyen di " + directionName(D.drop));
    resolve(caught);
  }
}
function dominoHeadline(ok) {
  switch (n) {
    case 0:
      return ok ? "Selang jinak!" : "Warung banjir!";
    case 1:
      return ok ? "Koin lepas!" : "Sendok melesat!";
    case 2:
      return ok ? "Kena wajan!" : "Teh tumpah!";
    case 3:
      return ok ? "Panci aman!" : "Tutup melayang!";
    case 4:
      return ok ? "Martabak terbang!" : "Asap mengepul!";
    default:
      return ok ? "Oyen selamat!" : "Oyen nyangkut!";
  }
}
function dominoOutcome(ok) {
  if (n === 0) return (ok ? "Kering! Tarik " : "Basah! Tarik ") + directionName(dominoSide()) + ".";
  if (n === 1) return ok ? "Ketuk setelah pantulan!" : "Awas gagang sendok!";
  if (n === 2) return ok ? "Wajan kena! Tunggu hijau." : "Teh menyiram kompor!";
  if (n === 3) return ok ? "Oyen kabur lewat rak!" : "Oyen ikut tutup panci!";
  if (n === 4) return ok ? "Oyen mengejar martabak!" : "Oyen kabur dari asap!";
  return ok ? "Bakul jadi kasur Oyen." : "Rambut Jaka jadi kasur.";
}
function dominoDecision(ok) {
  const D = domino;
  D.steps.push({
    incident: n,
    at: D.at,
    cueTime: D.cueTime,
    ok,
    name: dominoName(),
    from: D.from,
    tip: dominoTip(false),
    key: dominoTip(true),
    error: ok ? null : { ...note },
    headline: dominoHeadline(ok),
    after: dominoOutcome(ok),
    side,
    points: ok ? gained : 0,
  });
  if (!ok) fx(322, 79, 0.29, 0.16, "triangle", 0.16);
  if (n === 2 && ok) {
    sample(6, 0.8, 1.52, 0.47);
    spoonSound(0.55);
  }
  if (n === 1 && ok) fx(1560, 830, 0.19, 0.11, "triangle", 0.35);
  if (n === 3 || n === 4) sample(9, 0.66, ok ? 1.16 : 0.86, 0.57, true);
  if (finalCatch()) {
    sample(8, 0.75, ok ? 1.2 : 0.92, 0.03);
    sample(9, 0.79, ok ? 1.16 : 0.81, 0.22, true);
  }
}
function stepDomino() {
  if (++domino.step === 5) {
    // Keep the catch rig for the final still.
    domino.step = 4;
    finishDomino();
    return;
  }
  n = [0, 1, 2, records[2] ? 4 : 3, 8][domino.step];
  enter();
}
function finishDomino() {
  const D = domino;
  mode = "end";
  age = 0;
  song.playbackRate = 1;
  D.inspect = D.steps.findIndex((x) => !x.ok);
  if (D.inspect < 0) D.inspect = 4;
  D.title = won ? (saved === 5 ? "Pawang Domino!" : "Oyen aman!") : "Aduh, Oyen!";
  D.detail = won
    ? saved === 5
      ? "Lima beres, bakul jadi kasur!"
      : saved === 1
        ? "Empat apes, Oyen tetap aman!"
        : "Bakul Jaka jadi kasur Oyen."
    : "Oyen tidur di kepala Jaka.";
  $("#stop").hidden = true;
  report();
  dominoResults();
  ggResult(won, D.title, saved + "/5 • " + D.detail);
}
function dominoResults() {
  const D = domino,
    m = D.steps[D.inspect];
  $("#result").hidden = false;
  $("#sheet").className = "chainResult" + (won ? " safe" : "");
  $("#result h2").textContent = D.title;
  $("#tally").innerHTML = "<b>" + saved + "/5 • " + score + " poin</b> · " + D.seed + "<br>" + D.detail;
  $("#ticket").hidden = $("#prev").hidden = $("#next").hidden = false;
  $("#caseName").textContent = D.inspect + 1 + ". " + m.name;
  $("#cause").textContent = m.ok
    ? m.headline
    : m.error.reason + (m.error.detail ? " · " + m.error.detail : "");
  $("#cause").className = m.ok ? "positive" : "";
  $("#tip").textContent = m.ok ? m.after : keyboard ? m.key : m.tip;
  $("#trial").hidden = false;
  $("#trial").textContent = "Latih ini";
  $("#trial").setAttribute("aria-label", "Coba momen ini, " + m.name + ", pada kecepatan 0,65 kali");
  $("#slower").hidden = true;
  $("#again").hidden = $("#return").hidden = false;
  $("#actions").className = "chainActions";
  $("#again").className = "go";
  $("#again").textContent = "Ulang rantai!";
  $("#return").textContent = "Pulang";
  spoken(
    D.title +
      ". " +
      $("#tally").innerText +
      ". " +
      $("#caseName").textContent +
      ". " +
      $("#cause").textContent +
      ". " +
      $("#tip").textContent,
  );
}
// Rehearse only a copied prefix. Keep the official fifth frame and result available for the return.
function rehearseDomino(speed) {
  if (!practice) {
    if (mode !== "end" || domino.steps.length !== 5) return;
    practice = {
      origin: "domino",
      source: domino,
      records,
      faults,
      saved,
      chain,
      score,
      gained,
      longest,
      wet,
      won,
      why,
      note,
      time,
      progress,
      selected,
    };
  }
  practice.speed = speed;
  const original = practice.source;
  const step = original.inspect,
    incident = original.steps[step];
  domino = {
    ...newDomino(),
    seed: original.seed,
    plan: original.plan,
    step,
    inspect: step,
    steps: original.steps.slice(0, step),
  };
  n = selected = incident.incident;
  // A branch may skip several classic IDs. Reproduce exactly the entries already played.
  const past = step === 0 ? 0 : original.steps[step - 1].incident + 1;
  records = practice.records.slice(0, past);
  faults = practice.faults.slice(0, past);
  wet = records[0] === false;
  won = false;
  why = "";
  score = saved = chain = longest = gained = 0;
  time = incident.at;
  hush();
  releaseInputs();
  $("#pause").hidden = $("#result").hidden = $("#home").hidden = true;
  $("#stop").hidden = false;
  paused = false;
  mode = "play";
  song.currentTime = incident.cueTime;
  bed = 0.49;
  unlock();
  enter();
  ggStart();
}
function backToDomino() {
  hush();
  releaseInputs();
  const before = practice;
  practice = null;
  domino = before.source;
  records = before.records;
  faults = before.faults;
  ({ score, chain, saved, longest, gained, wet, won, why, time, progress, note, selected } = before);
  n = 8;
  round = 2;
  k = 2;
  age = 1.77;
  paused = false;
  mode = "end";
  resetMotion();
  song.playbackRate = 1;
  $("#stop").hidden = $("#pause").hidden = true;
  if (ctx?.state === "suspended") ctx.resume().catch(() => {});
  volume();
  dominoResults();
  draw();
}

function setupGG() {
  const direct = GG.direct,
    menu = $("#menu");
  menu.classList.toggle("challenge", direct);
  $(".tag").textContent = direct
    ? { day: "HARI INI", friend: "DUEL TEMAN", story: "KISAH RT 11" }[GG.mode] +
      "  •  " +
      (GG.seed || "RT11")
    : "GANG GARA-GARA • RT 11";
  $("#logo span").textContent = direct ? "Efek" : "Satu Detik";
  $("#logo small").textContent = direct ? "Selamatkan Oyen" : "Sebelum";
  $("#logo b").textContent = direct ? "Domino!" : "Apes!";
  $("#domino").disabled = !ready;
  $("#start").hidden = $("#train").hidden = direct;
  $("#toTitle").hidden = !direct;
  $("#dominoTitle").textContent = direct ? (ready ? "Main Domino!" : "Memuat…") : "Efek Domino";
  $("#best").textContent = direct
    ? "5 aksi • Tampung Oyen untuk menang!"
    : sessionBest
      ? "Target 6/9 • Rekor " + sessionBest + " poin"
      : "9 insiden • Selamatkan minimal 6!";
}
function homeGG() {
  hush();
  releaseInputs();
  domino = null;
  practice = null;
  paused = false;
  GG.direct = false;
  $("#pause").hidden = $("#result").hidden = $("#stop").hidden = $("#home").hidden = true;
  $("#menu").hidden = false;
  $("#cause").className = "";
  $("#leave").textContent = "Keluar latihan";
  mode = "menu";
  n = k = round = age = progress = 0;
  grip = null;
  wet = false;
  note = null;
  won = false;
  records = [];
  faults = [];
  score = chain = saved = longest = 0;
  song.playbackRate = 1;
  if (ctx?.state === "suspended") ctx.resume().catch(() => {});
  setupGG();
  volume();
  draw();
}
function portalReady() {
  setupGG();
  $("#domino").onclick = () => start(true);
  $("#home").onclick = $("#toTitle").onclick = homeGG;
  draw();
  sendGG("ready");
  if (muted) sendGG("mute", { muted: true });
}

// The live canvas carries the pose, effects, marker, verb and timer. Widen the margins, never the pose.
window.ggDrawReplay = function (destination, width, height) {
  if (
    !destination ||
    destination === c ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  )
    return;
  const ctx = destination;
  ctx.save();
  try {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#180f20";
    ctx.fillRect(0, 0, width, height);
    if (!ready || !canvas.width || !canvas.height) return;
    const source = readableFrame();
    const fit = Math.min(width / source.width, height / source.height);
    const W = source.width * fit,
      H = source.height * fit,
      X = (width - W) * 0.5,
      Y = (height - H) * 0.5;
    if (X > 0.5 || Y > 0.5) {
      const span = Math.max(width / source.width, height / source.height) * 1.07;
      ctx.drawImage(
        source,
        (width - source.width * span) / 2,
        (height - source.height * span) / 2,
        source.width * span,
        source.height * span,
      );
      ctx.fillStyle = "rgba(17,10,34,.8)";
      ctx.fillRect(0, 0, width, height);
      const d = Math.min(width, height);
      ctx.strokeStyle = "#ffd64128";
      ctx.lineWidth = d * 0.009;
      ctx.beginPath();
      for (let i = -height; i < width; i += d * 0.085) {
        ctx.moveTo(i, 0);
        ctx.lineTo(i + height, height);
      }
      ctx.stroke();
      ctx.fillStyle = "#ffda24";
      ctx.fillRect(X - d * 0.006, Y - d * 0.006, W + d * 0.012, H + d * 0.012);
    }
    ctx.drawImage(source, X, Y, W, H);
    const write = (s, x, y, px, mx, color) => {
      ctx.font = px + "px Komik, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#160e1c";
      ctx.lineWidth = px * 0.16;
      ctx.strokeText(s, x, y, mx);
      ctx.fillStyle = color;
      ctx.fillText(s, x, y, mx);
    };
    if (paused || mode === "end" || mode === "menu" || mode === "review" || mode === "study") {
      const menu = mode === "menu",
        xs = portrait ? 0.5 : menu ? 0.24 : 0.735;
      const x = X + W * xs,
        y = Y + H * (portrait ? 0.805 : 0.55);
      const mx = W * (portrait ? 0.94 : 0.46),
        size = Math.min(H * 0.106, mx * 0.136);
      const title = paused
        ? "Jeda dulu"
        : menu
          ? GG.direct
            ? "Efek Domino!"
            : "Satu Detik Sebelum Apes!"
          : $("#result h2").textContent;
      const sub = paused
        ? $("#pausedTitle").textContent
        : menu
          ? GG.direct
            ? "Tampung Oyen!"
            : "Kampung Apes • RT 11"
          : mode === "end"
            ? saved + "/" + (domino ? 5 : 9) + " • " + score + " poin"
            : $("#caseName").textContent;
      ctx.fillStyle = "rgba(22,14,28,.81)";
      ctx.fillRect(x - mx * 0.5, y - size * 1.1, mx, size * 2.22);
      write(title, x, y - size * 0.35, size, mx * 0.91, "#ffda24");
      write(sub, x, y + size * 0.53, size * 0.55, mx * 0.9, "#fff7db");
    }
  } finally {
    ctx.restore();
  }
};

let replaying = false,
  cleanCanvas;
function readableFrame() {
  if (location.protocol !== "file:" || !bg.src.startsWith("file:")) return canvas;
  // A loose file:// index can use opaque-origin images. Draw only our vector passes on a cached canvas.
  if (!cleanCanvas) cleanCanvas = document.createElement("canvas");
  if (cleanCanvas.width !== canvas.width) cleanCanvas.width = canvas.width;
  if (cleanCanvas.height !== canvas.height) cleanCanvas.height = canvas.height;
  const live = c,
    pivot = marked,
    pattern = dots;
  try {
    replaying = true;
    c = cleanCanvas.getContext("2d");
    draw();
  } finally {
    c = live;
    marked = pivot;
    dots = pattern;
    replaying = false;
  }
  return cleanCanvas;
}
function replayBackdrop(pic) {
  const rain = pic === street,
    sun = pic === bg;
  const shade = c.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, rain ? "#102244" : sun ? "#268cb0" : "#422437");
  shade.addColorStop(1, rain ? "#315d8a" : sun ? "#ffe9ae" : "#cc6243");
  block(0, 0, w, h, shade);
  const size = Math.min(w, h);
  for (let d of [-1, 1]) {
    at(d > 0 ? 0 : w, h * 0.22, 0, (d * size) / 340, size / 340);
    for (let i = 0; i < 5; i++) {
      at(i * 31, i * 25, 0.03, 1 - 0.12 * i);
      block(-18, 12, 105, 172, rain ? "#24354b" : "#8d4540", 3);
      pen("M-37 24L-18 -8H61L97 29Z", rain ? "#653448" : "#e88146", 4);
      block(11, 48, 44, 53, "#fcce77", 4);
      line(33, 47, 33, 99, ink, 3);
      line(11, 72, 55, 72, ink, 3);
      back();
    }
    back();
  }
}
