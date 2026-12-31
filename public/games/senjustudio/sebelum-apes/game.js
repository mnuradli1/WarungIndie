"use strict";
const $ = (s) => document.querySelector(s),
  canvas = $("canvas"),
  ink = "#160e1c",
  paper = "#fff8dc",
  gold = "#ffda24",
  green = "#52ff94",
  red = "#ff4935",
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  sin = Math.sin,
  pi = Math.PI;
let c = canvas.getContext("2d");
let w, h, u, dpr, portrait;
const safe = { top: 0, right: 0, bottom: 0, left: 0 };
function resize() {
  const style = getComputedStyle(document.documentElement);
  for (let name of Object.keys(safe))
    safe[name] = parseFloat(style.getPropertyValue("--edge-" + name)) || 0;
  w = innerWidth;
  h = innerHeight;
  portrait = w <= h;
  dpr = Math.min(devicePixelRatio, 2, 2100 / Math.max(w, h));
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  u = Math.min(w / 382, h / 626);
}
resize();
let ready = false;
addEventListener("resize", () => {
  resize();
  if (ready) draw();
});
const bg = new Image(),
  street = new Image();

bg.src = "gang.webp";
street.src = "hujan.webp";
let mode = "menu",
  paused = false,
  n = 0,
  k = 0,
  round = 0,
  gained = 0,
  time = 0,
  age = 0,
  duration = 0,
  progress = 0,
  score = 0,
  chain = 0,
  longest = 0,
  saved = 0,
  won = false,
  why = "",
  grip = null,
  drag = null,
  charge = 0,
  freeze,
  miss = 0,
  keyboard = false,
  side = 1,
  records = [],
  faults = [],
  practice = null,
  note = null,
  hintTime = 0,
  selected = 7,
  holdTime = 0,
  resistance = 0,
  tug = 0,
  handOffset = 0,
  rebound = null,
  marked = null,
  activePointer = null,
  gripPoint = null,
  gripCode = null;
const EPS = 1e-8,
  lead = 0.4,
  slow = 0.65;
const durations = [3.6, 4.2, 3.35, 3.15, 3.75, 3, 2.95, 3.2, 2.85];
const holdDurations = [1, 0.92, 0.81],
  holdNeed = () => (domino ? dominoHold() : holdDurations[round]);
const acting = () => mode === "react" || mode === "review";
const onStage = () => mode === "play" || mode === "react";
const showingPanel = () => mode === "end" || mode === "review" || mode === "study";
const spoken = (message) => {
  if ($("#say").textContent !== message) $("#say").textContent = message;
};
const reduceQuery = matchMedia("(prefers-reduced-motion: reduce)");
let reduced = read("motion") === 1 || (read("motion") !== 2 && reduceQuery.matches);
function setMotion(value) {
  reduced = value;
  document.documentElement.classList.toggle("reduced", reduced);
  $("#motion").setAttribute("aria-pressed", String(reduced));
  $("#motion").textContent = reduced ? "Gerak terbatas" : "Kurangi gerak";
  $("#motion").setAttribute("aria-label", reduced ? "Aktifkan gerak penuh" : "Kurangi gerakan kamera");
}
$("#motion").onclick = () => {
  setMotion(!reduced);
  write("motion", reduced ? 1 : 2);
  draw();
};
reduceQuery.addEventListener?.("change", () => {
  if (!read("motion")) setMotion(reduceQuery.matches);
});
setMotion(reduced);
function read(key) {
  try {
    return Number(localStorage.getItem("rt11apes" + key)) || 0;
  } catch {
    return 0;
  }
}
function write(key, value) {
  try {
    localStorage.setItem("rt11apes" + key, value);
  } catch {}
}

// One loop and a single bank of short foley voices. Abort delayed sounds with the take.
let muted = !!read("mute"),
  ctx,
  bus,
  noise,
  musicGain,
  track;
const song = new Audio("kejar.mp3"),
  voices = new Set();
let lastMusicTarget = -1;
let bed = 0.49,
  ticked = -1;
song.loop = true;
song.volume = bed;
function listen(src) {
  voices.add(src);
  src.onended = () => {
    voices.delete(src);
    src.disconnect();
  };
  return src;
}
function hush() {
  for (let src of voices) {
    try {
      src.stop();
      src.disconnect();
    } catch {}
  }
  voices.clear();
}
function mixBed(dt) {
  const left = duration * (1 - progress);
  const alarm = mode === "play" ? clamp((1.26 - left) / 0.26) : 0;
  let wanted =
    mode === "end" || mode === "review"
      ? 0.22
      : (0.49 - 0.25 * alarm) * (practice?.speed === slow ? 0.89 : 1);
  bed += (wanted - bed) * (1 - Math.exp(-dt * (wanted < bed ? 20 : 5)));
  const level = darkSound() ? 0 : bed * GG.mix.music;
  if (musicGain) {
    if (Math.abs(level - lastMusicTarget) > 0.00015) {
      musicGain.gain.setTargetAtTime(level, ctx.currentTime, 0.014);
      lastMusicTarget = level;
    }
  } else song.volume = level;
}
function volume() {
  $("#wave").setAttribute("d", muted ? "M15 8l8 8m0-8-8 8" : "M15 7q5 5 0 10M18 3q9 9 0 18");
  $("#sound").setAttribute("aria-label", muted ? "Aktifkan suara" : "Matikan suara");
  $("#sound").setAttribute("aria-pressed", String(!muted));
  const silent = darkSound();
  if (bus) bus.gain.value = silent ? 0 : 0.52 * GG.mix.fx;
  if (voiceBus) voiceBus.gain.value = silent ? 0 : 0.52 * GG.mix.voice;
  const level = silent ? 0 : bed * GG.mix.music;
  if (musicGain) {
    musicGain.gain.cancelScheduledValues(ctx.currentTime);
    // End any previous ducking ramp at this exact instant, including on the offline clock.
    musicGain.gain.setValueAtTime(level, ctx.currentTime);
    lastMusicTarget = level;
  } else song.volume = level;
  if (silent) song.pause();
  else if (song.paused) song.play().catch(() => {});
}
function unlock() {
  if (!ctx && window.AudioContext) {
    ctx = new AudioContext();
    decode();
    bus = ctx.createGain();
    bus.connect(ctx.destination);
    voiceBus = ctx.createGain();
    voiceBus.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    let a = noise.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    // A loose index.html on file:// can have an opaque origin. Keep element audio there.
    if (location.protocol !== "file:" || song.src.startsWith("data:")) {
      try {
        track = ctx.createMediaElementSource(song);
        musicGain = ctx.createGain();
        musicGain.gain.value = bed;
        track.connect(musicGain);
        musicGain.connect(ctx.destination);
        song.volume = 1;
      } catch {
        musicGain = null;
      }
    }
  }
  if (!paused) ctx?.resume();
  volume();
}
function fx(f, end, len, v, type = "sine", delay = 0) {
  if (!ctx || muted || GG.mix.muted || paused || document.hidden) return;
  let start = ctx.currentTime + delay,
    g = ctx.createGain(),
    s,
    p;
  if (type === "noise") {
    s = ctx.createBufferSource();
    s.buffer = noise;
    let filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    s.connect(filter);
    filter.connect(g);
    p = filter.frequency;
  } else {
    s = ctx.createOscillator();
    s.type = type;
    p = s.frequency;
    s.connect(g);
  }
  p.setValueAtTime(f, start);
  p.exponentialRampToValueAtTime(end, start + len);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(v, start + 0.009);
  g.gain.exponentialRampToValueAtTime(0.0001, start + len);
  g.connect(bus);
  listen(s).start(start);
  s.stop(start + len);
}
function clink() {
  [1380, 2120, 3270].forEach((f, i) => fx(f, f * 0.97, 0.32, 0.18 / (i + 1)));
}
function pop() {
  fx(210, 55, 0.21, 0.48);
  fx(2700, 360, 0.19, 0.3, "noise");
}

function tick(number) {
  if (ticked === number) return;
  ticked = number;
  fx(number % 2 ? 1430 : 1760, 720, 0.078, 0.28, "triangle");
  fx(3470, 2120, 0.045, 0.21, "noise");
}
function useSound() {
  muted = !muted;
  write("mute", +muted);
  sendGG("mute", { muted });
  if (muted) hush();
  unlock();
}
$("#sound").onclick = useSound;
volume();

// Feedback belongs to the attempt that produced it, even when the chapter changes.
const names = [
  "Selang liar",
  "Taplak basah",
  "Koin melayang",
  "Tutup panci",
  "Balik martabak",
  "Martabak terbang",
  "Payung tertiup",
  "Ban lepas",
  "Oyen melayang",
];
const tips = [
  "Tahan ujung selang sampai penuh.",
  "Geser kanan saat gelas terangkat.",
  "Ketuk koin setelah memantul.",
  "Tekan gagang sampai panci tenang.",
  "Geser ke atas saat wajan turun.",
  "Ketuk martabak saat mulai turun.",
  "Tahan payung melawan angin.",
  "Geser kanan saat Jaka menekuk lutut.",
  "Ketuk Oyen saat lingkaran hijau.",
];
function instruction(i = n) {
  if (domino) return dominoTip();
  if (keyboard) return story[i].key;
  return tips[i];
}
function trouble(code, detail = "") {
  const reasons = {
    basket: "Bakul meleset",
    idleBasket: "Bakul belum digeser",
    release: "Lepas terlalu cepat",
    lateHold: "Mulai menahan terlambat",
    cancel: "Sentuhan terputus",
    miss: "Di luar lingkaran",
    short: "Gesernya terlalu pendek",
    wrong: "Salah arah",
    early: k === 2 ? "Ketukan terlalu dini" : "Geser terlalu dini",
    late: "Geser terlambat",
    timeout: ["Belum ditahan", "Belum digeser", "Belum diketuk"][k],
  };
  return { code, reason: reasons[code], detail };
}
function mistake(code, detail = "") {
  note = trouble(code, detail);
  hintTime = 0.78;
  miss = 0.19;
  fx(186, 68, 0.12, 0.23);
  spoken(note.reason + ". " + instruction());
}
function decimal(s) {
  return s.toFixed(2).replace(".", ",") + " dtk";
}
function timingError() {
  let next = 0,
    diff = Infinity;
  for (let [start, end] of windows(n)) {
    let away = progress < start ? start - progress : end - progress;
    if (Math.abs(away) < diff) {
      next = away;
      diff = Math.abs(away);
    }
  }
  return trouble(next > 0 ? "early" : "late", decimal(Math.max(0.01, diff * duration)));
}
function episode(i) {
  n = i;
  round = Math.floor(i / 3);
  k = i % 3;
  duration = durations[i];
  side = i === 4 ? 2 : 1;
}
function resetMotion() {
  lean = vel = nod = bob = 0;
  releaseInputs();
  lastPull = pull = impact = holdTime = charge = resistance = tug = handOffset = 0;
  rebound = marked = null;
}
function start(linked = false) {
  if ($("#start").disabled) return;
  domino = linked === true ? newDomino() : null;
  if (domino) time = 0;
  $("#home").hidden = true;
  $("#cause").className = "";
  hush();
  practice = null;
  paused = false;
  $("#pause").hidden = $("#menu").hidden = $("#result").hidden = true;
  $("#stop").hidden = false;
  score = chain = longest = saved = gained = 0;
  n = 0;
  won = false;
  why = "";
  wet = false;
  records = [];
  faults = [];
  frames = [];
  song.currentTime = 0;
  bed = 0.49;
  mode = "play";
  unlock();
  enter();
  ggStart();
}
function enter() {
  episode(n);
  mode = "play";
  note = null;
  ticked = -1;
  age = progress = hintTime = miss = 0;
  resetMotion();
  song.playbackRate = (1 + round * 0.102) * (practice?.speed === slow ? 0.92 : 1);
  fx(350, 1700, 0.32, 0.19, "noise");
  if (domino) dominoEntry();
  spoken(
    domino
      ? dominoName() + ". " + dominoTip()
      : names[n] + ". " + (keyboard ? story[n].key : story[n].hint),
  );
}
function verdict(count) {
  return count === 9
    ? "Legenda RT 11!"
    : count >= 6
      ? "Warung aman!"
      : count >= 3
        ? "Nyaris aman!"
        : "Apes berjamaah!";
}
let sessionBest = read("best");
// Choose the requested doorway while the larger local media is still decoding.
if (GG.direct) setupGG();
function finish() {
  mode = "end";
  age = 0;
  $("#stop").hidden = true;
  sessionBest = Math.max(score, sessionBest, read("best"));
  write("best", sessionBest);
  selected = records.indexOf(false);
  song.playbackRate = 1;
  report();
  panel();
  ggResult(
    saved >= 6,
    verdict(saved),
    saved +
      "/9 • " +
      (saved === 9
        ? "Teh gratis se-RT!"
        : saved >= 6
          ? "Bisa buka warung besok!"
          : "Warungnya butuh lembur."),
  );
  if (saved === 9) {
    clink();
    fx(1600, 800, 0.3, 0.18, "sine", 0.57);
    fx(3200, 600, 0.65, 0.35, "noise");
  }
}
const listCases = () =>
  mode === "end" ? records.flatMap((v, i) => (v ? [] : [i])) : names.map((_, i) => i);
function choose(direction) {
  if (domino) {
    domino.inspect = (domino.inspect + direction + 5) % 5;
    dominoResults();
    fx(485, 230, 0.07, 0.12, "triangle");
    return;
  }
  const options = listCases();
  if (!options.length) return;
  selected = options[(options.indexOf(selected) + direction + options.length) % options.length];
  if (mode === "study") preview();
  else panel();
  fx(460, 280, 0.084, 0.12, "triangle");
}
function panel() {
  let end = mode === "end",
    reportCard = mode === "review",
    perfect = end && saved === 9;
  const cases = listCases();
  $("#stop").hidden = true;
  $("#result").hidden = false;
  $("#home").hidden = !end;
  $("#cause").className = "";
  $("#sheet").className = perfect ? "perfect" : !end && (!reportCard || won) ? "practice" : "";
  $("#result h2").textContent = end
    ? verdict(saved)
    : reportCard
      ? won
        ? "Berhasil!"
        : "Nyaris!"
      : "Pilih momen";
  $("#tally").innerHTML = end
    ? (saved === 9
        ? "<b>9/9 • Teh gratis se-RT!</b>"
        : "<b>" +
          saved +
          "/9 selamat</b> • " +
          (saved < 6 ? "Kurang " + (6 - saved) + " lagi" : longest + " beruntun")) +
      "<br>" +
      score +
      " poin • Rekor " +
      sessionBest
    : reportCard
      ? "Latihan <b>" + (practice.speed === slow ? "0,65×" : "normal") + "</b> • Tanpa poin"
      : "Latihan <b>0,65×</b> • Tanpa poin";
  $("#ticket").hidden = perfect;
  if (!perfect) {
    const fault = end ? faults[selected] : reportCard && !won ? note : null;
    $("#caseName").textContent = domino
      ? domino.step + 1 + ". " + dominoName()
      : selected + 1 + ". " + names[selected];
    $("#cause").textContent = fault
      ? fault.reason + (fault.detail ? " · " + fault.detail : "")
      : reportCard
        ? practice.speed === slow
          ? "Siap untuk tempo normal?"
          : "Pas waktunya!"
        : "Babak " + (round + 1) + " • " + ["Warung", "Dapur", "Gang"][round];
    $("#tip").textContent = instruction(selected);
  }
  $("#prev").hidden = $("#next").hidden = reportCard || cases.length < 2;
  $("#again").hidden = !end && !reportCard;
  $("#again").textContent = end ? "Main lagi!" : domino ? "Ulang rantai" : "Main resmi";
  $("#again").className = reportCard ? "inkButton" : "go";
  $("#trial").hidden = perfect;
  $("#trial").textContent = reportCard
    ? practice.speed === slow
      ? "Coba normal"
      : "Ulang normal"
    : "Coba momen ini";
  $("#trial").setAttribute(
    "aria-label",
    $("#trial").textContent + (reportCard ? "" : " pada kecepatan 0,65 kali"),
  );
  $("#slower").hidden = !reportCard;
  $("#return").hidden = end;
  $("#return").textContent = !reportCard
    ? "Beranda"
    : practice.origin === "end" || practice.origin === "domino"
      ? "Kembali ke hasil"
      : "Pilih momen";
  $("#actions").className = reportCard ? "multi" : "";
  spoken($("#result h2").textContent + " " + $("#tally").innerText);
}

// The official result lives separately. A drill gets only the props that preceded it.
function preview() {
  mode = "study";
  episode(selected);
  resetMotion();
  wet = false;
  note = null;
  miss = hintTime = 0;
  progress = [0.12, 0.17, 0.67, 0.21, 0.17, 0.57, 0.35, 0.47, 0.67][n];
  age = lead + progress * duration;
  $("#menu").hidden = true;
  $("#home").hidden = true;
  volume();
  panel();
}
function study() {
  if (!ready) return;
  selected = 7;
  hush();
  unlock();
  preview();
}
function drill(speed = slow) {
  if (domino) return rehearseDomino(speed);
  $("#home").hidden = true;
  const first = !practice;
  if (!practice) {
    const origin = mode === "end" ? "end" : "menu";
    practice = { origin, records, wet, won, why, progress, speed };
  }
  practice.speed = speed;
  records = practice.records.slice(0, selected);
  wet = records[0] === false || records[6] === false;
  n = selected;
  paused = false;
  $("#pause").hidden = $("#result").hidden = true;
  $("#stop").hidden = false;
  mode = "play";
  won = false;
  why = "";
  hush();
  if (first) song.currentTime = [0, 12, 24][Math.floor(n / 3)];
  unlock();
  enter();
  ggStart();
}
function afterDrill() {
  ggResult(
    won,
    won ? "Latihan beres!" : "Coba lagi!",
    (domino ? dominoName() : names[n]) + " • " + (won ? "Pas waktunya!" : note?.reason || why),
  );
  mode = "review";
  age = 0.94;
  panel();
}
function goBack() {
  if (practice?.origin === "domino") return backToDomino();
  if (domino) return homeGG();
  paused = false;
  $("#pause").hidden = true;
  hush();
  releaseInputs();
  if (!practice) {
    $("#result").hidden = true;
    $("#menu").hidden = false;
    mode = "menu";
    wet = false;
    n = 0;
    round = k = 0;
    age = progress = 0;
    if (sessionBest) $("#best").textContent = "Target 6/9 • Rekor " + sessionBest + " poin";
    volume();
    return;
  }
  let source = practice;
  practice = null;
  records = source.records;
  won = source.won;
  why = source.why;
  progress = source.progress;
  wet = source.wet;
  resetMotion();
  if (source.origin === "end") {
    mode = "end";
    n = 9;
    round = 2;
    k = 2;
    age = 1.28;
    song.playbackRate = 1;
    volume();
    panel();
  } else preview();
}
function refreshPause() {
  if (domino) {
    $("#pausedTitle").textContent =
      (practice ? "Latihan • " : "") + (domino.step + 1) + "/5 • " + dominoName();
    $("#pausedTip").textContent = mode === "react" ? domino.steps.at(-1).after : dominoTip();
    $("#pausedGoal").textContent = practice
      ? "Tanpa poin • " + (practice.speed === slow ? "Tempo pelan" : "Tempo normal")
      : "Tampung Oyen untuk menang!";
    $("#leave").hidden = false;
    $("#leave").textContent = practice ? "Kembali ke hasil" : "Pulang";
    $("#reset").textContent = practice ? "Ulang momen" : "Ulang rantai";
    return;
  }
  $("#leave").textContent = "Keluar latihan";
  $("#pausedTitle").textContent = (practice ? "Latihan • " : "") + (n + 1) + ". " + names[n];
  $("#pausedTip").textContent =
    mode === "react" ? (won ? story[n].next : why) : keyboard ? story[n].key : story[n].hint;
  $("#pausedGoal").textContent = practice
    ? "Tanpa poin • " + (practice.speed === slow ? "Tempo pelan" : "Tempo normal")
    : saved + " selamat • Target 6 dari 9";
  $("#leave").hidden = !practice;
  $("#reset").textContent = practice ? "Ulang momen" : "Ulang dari awal";
}
function pauseGame() {
  if (!onStage()) return;
  paused = !paused;
  releaseInputs();
  if (paused) {
    ctx?.suspend();
    refreshPause();
  }
  $("#pause").hidden = !paused;
  $("#stop").hidden = paused;
  volume();
  if (!paused) {
    ctx?.resume();
    previous = performance.now();
  }
}
$("#resume").onclick = $("#stop").onclick = pauseGame;
$("#train").onclick = study;
$("#reset").onclick = () => (practice ? drill(practice.speed) : start(!!domino));
$("#again").onclick = () => start(!!domino);
$("#start").onclick = () => start();
$("#prev").onclick = () => choose(-1);
$("#next").onclick = () => choose(1);
$("#trial").onclick = () => drill(mode === "review" ? 1 : slow);
$("#slower").onclick = () => drill(slow);
$("#return").onclick = $("#leave").onclick = goBack;
function onLeave() {
  if (onStage() && !paused) pauseGame();
  releaseInputs();
  heldCodes.clear();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) onLeave();
  volume();
});
window.addEventListener("blur", onLeave);
function resolve(ok, reason = "") {
  if (mode !== "play" || paused) return;
  freeze = aim();
  impact = 0;
  lastPull = pull;
  if (!ok && !note) note = trouble("timeout");
  let whyText = reason || (ok ? "" : note.reason);
  won = ok;
  why = whyText;
  mode = "react";
  age = 0;
  releaseInputs();
  if (!ok && (n === 0 || n === 6)) wet = true;
  if (domino) {
    records[n] = ok;
    faults[n] = ok ? null : note;
  } else if (!practice) {
    records.push(ok);
    faults.push(ok ? null : note);
  }
  if (!practice) {
    if (ok) {
      saved++;
      longest = Math.max(longest, ++chain);
      gained = 100 + 10 * chain + Math.round(50 * (1 - progress) + EPS);
      if (finalCatch())
        gained += 120 + Math.round(60 * (1 - domino.error / domino.radius)) + (saved === 5 ? 125 : 0);
      score += gained;
    } else chain = 0;
  }
  if (domino) dominoDecision(ok);
  ggMoment(ok);
  soundHit(ok);
  if (k === 1) sample(1);
  if (!ok && n === 0) sample(2);
  if (!ok && n === 2) sample(3);
  spoken(ok ? (domino ? dominoHeadline(true) : story[n].yes) : note.reason + ". " + instruction());
  if (ok) {
    pop();
    if (n === 2) clink();
    else fx(470, 1250, 0.26, 0.23, "triangle", 0.04);
  } else {
    fx(275, 62, 0.62, 0.26, "triangle");
    fx(2000, 210, 0.6, 0.45, "noise", 0.07);
  }
}

// The same continuous interval drives the pointer, cue, diagnosis, and keyboard.
// The tyre crosses once. The first two needles return twice.
const span = Math.acos(51 / 140) / (3 * pi);
const triple = [0, 1, 2].map((i) => [i / 3 + span, (i + 1) / 3 - span]);
const single = [[0.5, 243 / 282]];
const windows = (i) => (domino && k === 1 ? domino.intervals : i === 7 ? single : triple);
const zone = () => (round === 2 ? 51 : 0);
const inside = (p = progress) => windows(n).some(([a, b]) => p >= a - EPS && p <= b + EPS);
function target() {
  const p = progress;
  if (domino) return dominoTarget(p);
  if (n === 3) {
    let steam = Math.abs(sin(p * 15));
    return { x: sin(p * 16) * 21, y: 8 - 35 * steam ** 3, r: 63 };
  }
  if (n === 6) return { x: 51 + sin(p * 12) * 39, y: -14 + sin(p * 17) * 13, r: 63 };
  if (n === 7) return { x: mix(-141, 141, p), y: 91, r: 51 };
  if (n === 0) {
    const q = p * smooth(p / 0.15);
    return { x: 104 * sin(q * pi * 3.2 - 0.86), y: 48 + 25 * sin(q * 14), r: 68 };
  }
  if (k === 1) return { x: -140 * Math.cos(3 * pi * p), y: 92, r: 64 };
  return flight(p);
}
function swipe(direction) {
  if (mode !== "play" || paused || k !== 1 || age > lead + duration + EPS) return;
  fx(600, 4700, 0.35, 0.36, "noise");
  if (direction !== side) {
    note = trouble("wrong");
    resolve(false, "Ikuti arah panah!");
  } else if (inside() || (drag?.good && age - drag.at <= 0.32 + EPS)) resolve(true);
  else {
    note = timingError();
    resolve(false);
  }
}
// Project the painted pivot into HUD units once, after all camera transforms.
// Reuse it for hit testing until the next paint, including during a resize.
function mark(x, y, r) {
  if (mode !== "play") return;
  const t = c.getTransform();
  marked = {
    n,
    age,
    x: ((t.a * x + t.c * y + t.e) / dpr - w / 2) / u,
    y: ((t.b * x + t.d * y + t.f) / dpr - h / 2) / u,
    r: (r * Math.hypot(t.a, t.b)) / (dpr * u),
  };
}
function hitZone() {
  if (marked && marked.n === n && Math.abs(marked.age - age) < 1e-6) return marked;
  return aim();
}
function press(x, y, id) {
  if (mode !== "play" || paused || age > duration + lead + EPS || grip !== null || drag) return;
  if (finalCatch()) {
    if (id !== "key") aimBasket(x);
    return;
  }
  if (k === 1 && id === "key") return;
  if (age < 0.15 && k !== 0) {
    if (k === 2) mistake("early");
    return;
  }
  let a = hitZone(),
    hit = id === "key" || Math.hypot(x - a.x, y - a.y) <= Math.max(a.r, 24 / u) + EPS;
  if (k === 0) {
    if (!hit) {
      mistake("miss");
      return;
    }
    freeze = aim();
    grip = id;
    gripPoint = { x, y };
    rebound = null;
    note = null;
    hintTime = 0;
    miss = 0;
    pop();
    impact = 1;
    return;
  }
  if (k === 1) {
    drag = { x, y, id, at: age, good: inside() };
    miss = hintTime = 0;
    return;
  }
  if (!catchable()) mistake("early", decimal(Math.max(0.01, (catchTime() - progress) * duration)));
  else if (!hit) mistake("miss");
  else resolve(true);
}
function release(id, cancel = false) {
  if (id === grip && grip !== null) {
    if (mode === "play" && !paused && charge < 1 - EPS) {
      rebound = { ...held(), at: age };
      mistake(cancel ? "cancel" : "release", Math.round(charge * 100) + "%");
    }
    grip = gripPoint = gripCode = null;
    tug = 0;
  }
  if (drag?.id === id) {
    if (mode === "play" && !paused) mistake(cancel ? "cancel" : "short");
    drag = null;
    pull = 0;
  }
}
const heldCodes = new Set();
let tabFocus = false;
window.addEventListener(
  "pointerdown",
  (event) => {
    if (!event.isPrimary) return;
    keyboard = tabFocus = false;
  },
  true,
);
function releaseInputs() {
  const oldId = activePointer;
  activePointer = grip = gripPoint = gripCode = drag = null;
  pull = tug = 0;
  if (oldId !== null && canvas.hasPointerCapture(oldId)) canvas.releasePointerCapture(oldId);
}
function coords(e) {
  const rect = canvas.getBoundingClientRect();
  return [
    ((e.clientX - rect.left - rect.width / 2) * w) / (rect.width * u),
    ((e.clientY - rect.top - rect.height / 2) * h) / (rect.height * u),
  ];
}
canvas.onpointerdown = (e) => {
  if (
    !e.isPrimary ||
    e.button !== 0 ||
    activePointer !== null ||
    grip !== null ||
    drag ||
    mode !== "play" ||
    paused
  )
    return;
  keyboard = false;
  activePointer = e.pointerId;
  canvas.setPointerCapture(e.pointerId);
  press(...coords(e), e.pointerId);
};
function move(e) {
  if (e.pointerId !== activePointer || mode !== "play" || paused) return;
  let [x, y] = coords(e);
  if (finalCatch()) {
    aimBasket(x);
    return;
  }
  if (grip === e.pointerId && gripPoint)
    tug = clamp((round === 1 ? y - gripPoint.y : x - gripPoint.x) * 0.35, -13, 13);
  if (!drag || drag.id !== e.pointerId) return;
  let dx = x - drag.x,
    dy = y - drag.y;
  let vert = Math.abs(dy) > Math.abs(dx) * (n === 4 ? 0.79 : 1.25);
  pull = clamp(n === 4 ? dy : dx, -44, 44);
  let distance = vert ? Math.abs(dy) : Math.abs(dx);
  if (distance >= clamp(30 / u, 23, 44)) swipe(vert ? -2 * Math.sign(dy) : Math.sign(dx));
}
function endPoint(e, abort = false) {
  if (activePointer !== e.pointerId) return;
  if (!abort) move(e);
  activePointer = null;
  release(e.pointerId, abort);
}
canvas.onpointermove = move;
canvas.onpointerup = (e) => endPoint(e);
canvas.onlostpointercapture = canvas.onpointercancel = (e) => endPoint(e, true);
canvas.oncontextmenu = (e) => e.preventDefault();
// Suppress compatibility clicks and kinetic scrolling after a canvas swipe.
// Buttons use their own native events, including normal keyboard activation.
canvas.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
const directions = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 2, ArrowDown: -2 };
onkeydown = (e) => {
  const key = e.code,
    action = key === "Space" || key === "Enter",
    direction = directions[key];
  if (key === "Tab") {
    keyboard = tabFocus = true;
    return;
  }
  if (!action && !direction && !["KeyM", "Escape", "KeyP", "KeyL", "KeyD"].includes(key)) return;
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (
    action &&
    e.target.matches("button:focus-visible") &&
    (key === "Enter" || tabFocus) &&
    !e.repeat
  ) {
    keyboard = true;
    return;
  }
  e.preventDefault();
  if (e.repeat || heldCodes.has(key)) return;
  heldCodes.add(key);
  if (key === "KeyM") return useSound();
  if (key === "Escape" || key === "KeyP") {
    if (key === "Escape" && (mode === "end" || (mode === "menu" && GG.direct))) return homeGG();
    if (key === "Escape" && (mode === "study" || mode === "review")) return goBack();
    return pauseGame();
  }
  if (paused) {
    if (action) pauseGame();
    return;
  }
  if (action || direction || key === "KeyL" || key === "KeyD") keyboard = true;
  if (mode === "menu") {
    if (key === "KeyD" || (action && GG.direct)) start(true);
    else if (key === "KeyL" && !GG.direct) study();
    else if (action) start();
    return;
  }
  if (showingPanel()) {
    if (domino && action)
      return mode === "review" || key === "Enter" ? $("#trial").click() : start(true);
    if (direction && mode !== "review") return choose(Math.sign(direction));
    if (key === "KeyL" && !$("#trial").hidden) return $("#trial").click();
    if (action) {
      if ((mode === "end" && key === "Space") || $("#trial").hidden) start();
      else $("#trial").click();
    }
    return;
  }
  if (mode !== "play" || activePointer !== null) return;
  if (finalCatch()) {
    if (Math.abs(direction) === 1) aimBasket(direction * 102);
    return;
  }
  if (action && k !== 1 && grip === null) {
    press(0, 0, "key");
    if (grip === "key") gripCode = key;
  } else if (direction && age > 0.15) swipe(direction);
};
onkeyup = (e) => {
  heldCodes.delete(e.code);
  if (e.code === gripCode) release("key");
};

// Time is measured from the painted action. The exact final sample is playable.
function drive(dt, old, last) {
  if (
    n === 0 &&
    ((old < 0.27 && age >= 0.27) || (old < 2.1 && age >= 2.1) || (old < 3.8 && age >= 3.8))
  )
    sample(0);
  const toFull = (1 - holdTime) * holdNeed();
  if (grip !== null) holdTime = clamp(holdTime + dt / holdNeed());
  else holdTime = clamp(holdTime - dt * 1.6);
  const v = holdTime;
  charge = clamp(v + [0.019, 0.062, -0.074][round] * sin(v * pi * [6, 4, 2][round]));
  handOffset += (tug - handOffset) * (1 - Math.exp(-dt * 19));
  resistance =
    grip === null
      ? 0
      : [
          sin(v * 19) * (1 - v),
          Math.abs(sin(v * 2 * pi)) ** 4 * (1 - 0.62 * v),
          sin(v * pi) * (1 - 0.36 * v),
        ][round];
  if (Math.floor(age * 7) !== Math.floor(old * 7)) {
    if (n === 3) fx(620 + charge * 270, 220, 0.092, 0.092, "triangle");
    else fx(n === 6 ? 670 : 2450, 820, 0.31, 0.084 * (1 - charge), "noise");
  }
  if (v >= 1 - EPS) {
    // Award the exact completion time, not the first animation sample past it.
    progress = clamp((old + toFull - lead) / duration);
    charge = 1;
    resolve(true);
  }
}
function update(dt) {
  if (paused || dt <= 0 || !Number.isFinite(dt)) return;
  mixBed(dt);
  if (mode === "play" && practice) dt *= practice.speed;
  if (mode === "review" || mode === "study") {
    time += dt * 0.35;
    return;
  }
  const old = age;
  time += dt;
  age += dt;
  miss = Math.max(0, miss - dt);
  hintTime = Math.max(0, hintTime - dt);
  impact *= Math.exp(-dt * 8);
  if (mode === "menu") return;
  const last = progress;
  if (mode === "play") progress = clamp((age - lead) / duration);
  stepMotion(dt);
  soundStep(old);
  if (mode === "react") {
    if (n === 1 && old < 0.34 && age >= 0.34) {
      if (won) clink();
      else {
        sample(2);
        pop();
      }
    }
    if (age + EPS >= reactionLength()) {
      if (practice) afterDrill();
      else if (domino) stepDomino();
      else if (++n === 9) finish();
      else enter();
    }
    return;
  }
  if (mode !== "play") return;
  const remaining = duration * (1 - progress);
  if (remaining <= 1 + EPS && remaining > EPS) tick(Math.ceil((remaining - EPS) * 4));
  if (finalCatch()) {
    updateBasket(clamp(duration + lead - old, 0, dt), last);
    return;
  }
  if (k === 0) {
    drive(clamp(lead + duration - old, 0, dt), old, last);
    if (mode !== "play") return;
  }
  if (k === 1 && !inside(last) && inside()) {
    fx(870, 540, 0.13, 0.2);
    spoken("Sekarang! " + story[n].verb);
  }
  if (k === 2 && last < catchTime() && catchable()) {
    spoken("Sekarang! " + (domino ? dominoName() : names[n]));
    if (miss) miss = hintTime = 0;
  }
  if (n === 2 && Math.floor(last * bounces()) !== Math.floor(progress * bounces()) && progress < 1) {
    if (domino && records[1] === false) spoonSound();
    else clink();
    impact = 1;
  }
  if (age > lead + duration + EPS) {
    if (k === 0 && grip !== null) note = trouble("lateHold", Math.round(charge * 100) + "%");
    if (k === 1 && drag) note = trouble("short");
    if (!note) note = trouble("timeout");
    resolve(false);
  }
}

function block(x, y, W, H, color, b = 0) {
  c.fillStyle = color;
  c.fillRect(x, y, W, H);
  if (b) {
    c.strokeStyle = ink;
    c.lineWidth = b;
    c.strokeRect(x, y, W, H);
  }
}
function label(s, x, y, size, color = paper, line = 0, small = false) {
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = size + "px " + (small ? "Teks" : "Komik");
  c.lineJoin = "round";
  if (line) {
    c.strokeStyle = ink;
    c.lineWidth = line;
    c.strokeText(s, x, y + 2);
    c.strokeText(s, x, y);
  }
  c.fillStyle = color;
  c.fillText(s, x, y);
}
function ring(x, y, r, color, l = 5, p = 1) {
  c.beginPath();
  c.arc(x, y, r, -pi / 2, 2 * pi * p - pi / 2);
  c.strokeStyle = color;
  c.lineWidth = l;
  c.stroke();
}
function path(points, color, l) {
  c.strokeStyle = color;
  c.lineWidth = l;
  c.beginPath();
  c.moveTo(...points[0]);
  for (let pt of points.slice(1)) {
    if (pt.length === 6) c.bezierCurveTo(...pt);
    else c.lineTo(...pt);
  }
  c.stroke();
}
function cover(pic, zoom, focus = 0.5, vertical = 0.5) {
  if (replaying || !pic.naturalWidth || !pic.naturalHeight) return replayBackdrop(pic);
  let ratio = Math.max(w / pic.width, h / pic.height) * zoom,
    X = pic.width * ratio,
    Y = pic.height * ratio;
  c.drawImage(pic, (w - X) * focus, (h - Y) * vertical, X, Y);
  setting(pic);
}
function burst(x, y, r, col) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  for (let i = 0; i < 40; i++) {
    let a = (i * pi) / 20,
      R = (i % 2 ? 0.68 : 1 + 0.09 * sin(i * 6)) * r;
    c.lineTo(Math.cos(a) * R, Math.sin(a) * R * 0.78);
  }
  c.closePath();
  c.fillStyle = col;
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 4;
  c.stroke();
  c.restore();
}
function shower(x, y, life, col) {
  for (let i = 0; i < 33; i++) {
    let a = i * 2.4,
      r = life * (135 + (i % 7) * 50);
    c.save();
    c.translate(x + r * sin(a), y + r * Math.cos(a) - 225 * life + 370 * life * life);
    c.rotate(a + life * 7);
    block(-4, -9, 8, 15, col || [gold, green, red, paper][i % 4], 1.6);
    c.restore();
  }
}
