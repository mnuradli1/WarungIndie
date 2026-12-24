"use strict";
// Inventory and sound are bound only after all classic scripts have loaded.
const fxBank = Object.fromEntries(
  ["click", "engine", "train", "lock", "flare", "giant", "glass", "abyss"].map(
    (n) => [n, new Audio(n + ".mp3")],
  ),
);
fxBank.abyss.loop = true;
let motor = null,
  handTime = -1,
  hurtUntil = 0,
  flare = null,
  fieldMode = "expedition",
  deathLogged = false;
function sfx(id, volume = 0.4, rate = 1) {
  const a = fxBank[id];
  if (!a) return;
  a.volume = Math.min(1, Math.max(0, volume));
  a.currentTime = 0;
  a.playbackRate = rate;
  play(a);
}
function loopRide(id) {
  if (motor === id && (!id || !fxBank[id].paused)) return;
  if (motor) fxBank[motor].pause();
  motor = id;
  if (id) {
    fxBank[id].loop = true;
    sfx(id, 0.37);
  }
}
function nightVision() {
  return !!(run?.bag?.nv && run.bag.cell > 0);
}
function flareActive() {
  return !!flare && time < flare.until;
}
function animateHand() {
  handTime = time;
}
function logCreature(name, description) {
  if (!run?.book) return;
  if (!run.book[name]) run.book[name] = description;
}
function kitReset(retry, data) {
  if (!retry && !data) {
    run.nightmare = fieldMode === "nightmare";
    run.plus = fieldMode === "plus";
  }
  run.bag ??= {
    hp: 100,
    cell: 100,
    bandages: run.nightmare ? 1 : 2,
    flares: run.nightmare ? 1 : 3,
    nv: false,
    lit: true,
  };
  run.book ??= {};
  run.stats ??= { meters: 0, shots: 0, uv: 0, scars: 0, supplies: 0 };
  run.lastWound = "";
  run.crates ??= [];
  run.channel ??= 0;
  if (retry) {
    run.bag.hp = 100;
    run.bag.cell = Math.max(50, run.bag.cell);
    run.bag.nv = false;
  }
  deathLogged = false;
  hurtUntil = 0;
  flare = null;
  handTime = -1;
  loopRide(null);
  $("hold").hidden = true;
}
function hurt(amount, msg) {
  if (death || time < hurtUntil || inRide()) return false;
  let b = run.bag;
  b.hp = Math.max(0, b.hp - Math.ceil(amount * (run.nightmare ? 1.42 : 1)));
  run.stats.scars++;
  hurtUntil = time + 2.4;
  if (!b.hp) {
    run.lastWound = msg;
    fright(4, 1.24);
    death = true;
    return true;
  }
  grace = Math.max(grace, 3);
  notify(msg + " · " + b.hp + " HP · Perban di Tas", 4);
  return true;
}
function useGear(id) {
  if (death) return;
  let b = run.bag;
  if (mode === "book") resume();
  if (mode !== "play") return;
  if (id === "torch") {
    b.nv = false;
    b.lit = !b.lit;
    notify(b.lit ? "Senter hidup" : "Senter mati · Baterai mengisi");
  }
  if (id === "nv") {
    if (!b.nv && b.cell < 6)
      return notify("Matikan senter untuk mengisi baterai.");
    b.nv = !b.nv;
    notify(b.nv ? "Penglihatan malam aktif" : "Penglihatan malam mati");
  }
  if (id === "bandage") {
    if (!b.bandages || b.hp === 100)
      return notify(
        b.hp === 100 ? "Tidak ada luka." : "Perban habis. Cari peti hijau.",
      );
    b.bandages--;
    run.stats.heals = (run.stats.heals || 0) + 1;
    b.hp = Math.min(100, b.hp + 55);
    notify("Luka dibalut · " + b.hp + " HP");
  }
  if (id === "flare") {
    if (!b.flares || inRide() || hidden || bossActive())
      return notify(
        !b.flares
          ? "Suar habis. Cari peti hijau."
          : "Suar tidak bisa dinyalakan di sini.",
      );
    b.flares--;
    let x = p.x,
      z = p.z;
    for (let d = 1; d <= 8; d += 0.4) {
      let a = p.x - Math.sin(yaw) * d,
        c = p.z - Math.cos(yaw) * d;
      if (blocked(a, c, 0.23, true)) break;
      x = a;
      z = c;
    }
    flare = { x, z, until: time + 9 };
    think = 0;
    animateHand();
    sfx("flare", 0.52);
    notify("Suar menyala 9 detik. Putar lewat sisi lain.");
    return;
  }
  animateHand();
  ambience.sound("saklar", 0.32, null, 1.1);
}
const supplySites = [
  [-12, 60],
  [60, 20],
  [-60, -20],
  [20, -60],
  [-20, -100],
  [60, -120],
  [-62, -139],
  [17, -154],
  [48, -180],
  [-54, -221],
  [60, -226],
];
const crates = supplySites.map(([x, z], id) => {
  const root = groupIn(scene, x, 0, z);
  function part(col, y, w, h, d, offset = 0) {
    box(col, 0, y, offset, w, h, d, 0, 0, 0, root);
  }
  part(0x203d35, 0.43, 1.23, 0.8, 0.81);
  part(0x446257, 0.87, 1.31, 0.15, 0.87);
  for (let k of [-1, 1]) {
    part("#81edb3", 0.49, 0.38, 0.09, 0.018, k * 0.412);
    part("#81edb3", 0.49, 0.09, 0.38, 0.019, k * 0.412);
    box(iron, k * 0.49, 0.47, 0, 0.06, 0.94, 0.9, 0, 0, 0, root);
  }
  part("#81edb3", 0.96, 0.41, 0.012, 0.09);
  part("#81edb3", 0.96, 0.09, 0.012, 0.41);
  compact(root);
  glow(0, 1.11, 0, 0x46edbc, 2, 0.32, root);
  return { x, z, id, root };
});
function kitAct() {
  const a = near(crates, 2.45);
  if (!a || run.crates.includes(a.id)) return false;
  run.crates.push(a.id);
  run.stats.supplies++;
  let b = run.bag;
  b.cell = 100;
  b.bandages++;
  b.flares++;
  run.field.glass += 2;
  run.field.boards++;
  animateHand();
  sfx("lock");
  notify("Peti medis · baterai penuh · +1 perban · +1 suar");
  saveShift(true);
  return true;
}
function kitMap(c) {
  c.fillStyle = "#94ffd6";
  c.font = "bold 6px monospace";
  for (let a of crates)
    if (!run.crates.includes(a.id)) c.fillText("+", a.x, a.z + 2);
}
function pack() {
  const b = run.bag;
  sheet(
    "PERALATAN / 017",
    "Tas penjaga",
    "<p><b>" +
      b.hp +
      " HP · " +
      Math.ceil(b.cell) +
      "% baterai</b><br>Matikan senter agar baterai terisi. Peti bertanda + hijau berisi baterai, perban dan suar. Sorot UV tetap berfungsi saat baterai habis.</p><p>Suar mengalihkan pemburu dan mutan darat selama 9 detik. Hindari jalurnya. Di loker, tahan napas untuk memutus jejak lebih cepat.</p><p>" +
      [
        hasPass ? "Kartu gerbang" : "",
        evidence ? "Arsip 017" : "",
        run.labKey ? "Kunci lab" : "",
        run.labOpen ? "Lab terbuka" : "",
      ]
        .filter(Boolean)
        .join(" · ") +
      "</p>",
    [
      ["L · SENTER " + (b.lit ? "ON" : "OFF"), () => useGear("torch")],
      ["N · MALAM " + (b.nv ? "ON" : "OFF"), () => useGear("nv")],
      ["H · PERBAN ×" + b.bandages, () => useGear("bandage")],
      ["X · SUAR ×" + b.flares, () => useGear("flare")],
      ["R · RADIO", radioPanel],
      ["BESTIARIUM", bestiary],
      ["I · TAKTIK", fieldPanel],
      ["CCTV", monitorMenu],
      ["KEMBALI", resume],
    ],
  );
  $("card").className = "tools";
}
function bestiary() {
  const fieldText = (value) =>
    String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  let list = Object.entries(run.book),
    s = run.stats;
  sheet(
    "CATATAN LAPANGAN",
    "Bestiarium",
    "<p>" +
      list.length +
      " jenis tercatat · " +
      Math.round(s.meters) +
      " m jalan kaki<br>" +
      s.uv +
      " tembakan UV · " +
      s.scars +
      " luka · " +
      s.supplies +
      " peti · " +
      run.deaths +
      " kematian</p>" +
      list
        .map(
          ([k, v]) =>
            '<div class="line"><strong>' +
            fieldText(k) +
            "</strong>" +
            fieldText(v) +
            "</div>",
        )
        .join("") +
      (list.length
        ? ""
        : "<p>Masuk kandang dan dekati jejak satwa untuk mengisi catatan.</p>"),
    [["KEMBALI", pack]],
    pack,
  );
}
function radioPanel() {
  const a = nextTape(),
    ch = run.channel,
    titles = ["Piketan", "Pita lapangan", "Saluran darurat"];
  let target =
    ch === 0
      ? objective()[0]
      : ch === 1
        ? a
        : closest(crates.filter((v) => !run.crates.includes(v.id)));
  let msg =
    ch === 0
      ? "Sasaran aktif · " + objective()[1]
      : ch === 1
        ? a
          ? "Pita terdekat · " + a.title
          : "Semua pita ditemukan."
        : target
          ? "Peti medis terdekat"
          : "Semua peti sudah diambil.";
  sheet(
    "PENERIMA / FM",
    ["87.9", "94.6", "107.1"][ch] + " MHz",
    "<p>" +
      titles[ch] +
      " · " +
      msg +
      '</p><div class="tuning"><i style="left:' +
      [9, 40, 88][ch] +
      '%"></i></div><p>' +
      (target
        ? bearing(target) + " " + Math.ceil(distance(p, target)) + " m"
        : "Sinyal hilang") +
      "</p>",
    [
      [
        "PUTAR DIAL",
        () => {
          run.channel = (ch + 1) % 3;
          radioPanel();
        },
      ],
      ...(ch && target
        ? [
            [
              "LACAK",
              () => {
                run.pin = ch === 1 ? "tape" : "crate";
                resume();
              },
            ],
          ]
        : []),
      ["ARSIP", chronicleJournal],
      ["KEMBALI", pack],
    ],
    pack,
  );
  effect(radioFX);
}
function kitTick(dt, dist) {
  const b = run.bag;
  b.cell = Math.min(
    100,
    Math.max(
      0,
      b.cell +
        dt *
          (hidden || (!b.nv && !b.lit)
            ? 1.8
            : -(b.nv ? 1.25 : 0.19) * (run.nightmare ? 1.6 : 1)),
    ),
  );
  if (!b.cell && (b.nv || b.lit)) {
    b.nv = b.lit = false;
    notify("Baterai habis. Tunggu pengisian lalu nyalakan lewat Tas.");
  }
  const text =
    b.hp +
    " HP  ·  " +
    (b.nv ? "NV " : !b.lit ? "OFF " : "") +
    Math.ceil(b.cell) +
    "%";
  if ($("vitals").textContent !== text) $("vitals").textContent = text;
  $("vitals").classList.toggle("injured", b.hp < 50);
  $("hold").hidden = !hidden;
  $("hold").textContent = holdingBreath() ? "DIAM…" : "TAHAN NAPAS";
  if (enclosure) logCreature(enclosure.title, enclosure.tip);
  if (dist < 19)
    logCreature(
      hunterNames[species],
      [
        "Gunakan UV lalu putus garis pandangnya.",
        "Berjalan pelan. Ia mengejar bunyi lari.",
        "Tatap sambil mundur.",
      ][species],
    );
  if (dogTimer > 0)
    logCreature("Anjing Hitam", "Sorot UV sebelum ia menggigit.");
  let a = near(crates, 2.45);
  if (a && !run.crates.includes(a.id) && !hidden)
    $("hint").textContent = (mobile ? "AKSI" : "[ E ]") + " AMBIL PERBEKALAN";
  const boss = bossActive();
  if (boss) {
    lament.volume = score.volume = 0;
    pursuit.volume = 0;
    if (fxBank.abyss.paused) {
      fxBank.abyss.volume = 0.44;
      play(fxBank.abyss);
    }
  } else if (!fxBank.abyss.paused) fxBank.abyss.pause();
  if (motor) {
    if (!inRide()) loopRide(null);
    else if (fxBank[motor].paused) loopRide(motor);
  }
}
function holdingBreath() {
  return hidden && keys.KeyC && stamina > 2;
}
$("bag").onclick = () => {
  if (!death) pack();
};
$("hold").onpointerdown = (e) => {
  keys.KeyC = true;
  e.currentTarget.setPointerCapture(e.pointerId);
};
$("hold").onlostpointercapture = () => (keys.KeyC = false);

// Fragments of the actual park audio beneath each recovered transcript.
let tapeTimers = [];
function stopTape() {
  ambience.stopVoice();
  tapeTimers.forEach(clearTimeout);
  tapeTimers = [];
}
function playTape(id) {
  stopTape();
  const clip = ratriClips["t" + id];
  const voiced = config.voice && !muted && clip;
  if (voiced) ambience.speak("t" + id, true);
  effect(radioFX);
  const ids = ["lock", "giant", "glass", "click", "train", "flare", "engine"];
  const palette = [
    0, 1, 2, 3, 0, 1, 3, 2, 5, 3, 2, 1, 4, 0, 1, 5, 3, 1, 4, 4, 2, 2, 0, 1, 0,
    2, 6, 1, 0, 3,
  ];
  const cue = ids[palette[id]];
  const source = fxBank[cue];
  const btn = document.createElement("button");
  btn.className = "cassette";
  btn.textContent = voiced
    ? (config.lang === "en" ? "◉ REPLAY " : "◉ PUTAR ULANG ") +
      keeperTapes[id].speaker.split(" ")[0].toUpperCase()
    : "◉  PUTAR ULANG SUASANA";
  btn.onclick = () => {
    source.pause();
    btn.remove();
    playTape(id);
  };
  if (voiced) {
    const duration = document.createElement("span");
    duration.textContent = " · " + Math.ceil(clip.length) + " s";
    btn.append(duration);
  }
  $("card").append(btn);
  tapeTimers.push(
    setTimeout(
      () => sfx(cue, voiced ? 0.09 : 0.29, 0.8 + (id % 6) * 0.053),
      720,
    ),
  );
  tapeTimers.push(
    setTimeout(
      () =>
        sfx(ids[(id + 3) % 7], voiced ? 0.06 : 0.15, 0.78 + (id % 4) * 0.075),
      2650,
    ),
  );
}
