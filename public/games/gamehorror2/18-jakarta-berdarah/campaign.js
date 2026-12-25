"use strict";
// Each chapter has a departure call and an intercept on approach.
const calls = [
  [
    "SARI · Mas, aku terjebak di ambulans sama enam pasien. Nyalakan pemancar HI. Aku takut mereka dengar suaraku.",
    "RAKA · Kalau nggak bisa bicara, ketuk dua kali, Dik. Kayak waktu banjir di Kampung Melayu.",
  ],
  [
    "SARI · Di IGD Cikini ada serum. Bawa semua ampulnya. Bekas gigitan di tangan Dimas mulai hitam.",
    "RAKA · Tujuh ampul. Sar, pasienmu cuma enam. Siapa lagi yang digigit?",
  ],
  [
    "93 FM · Bawa serum ke Gambir, Mas. Sendirian. Aku tunggu di peron dua.",
    "RAKA · Peron dua kosong. Dari pengeras suara, aku dengar adikku menarik napas. Lagi. Persis sama.",
  ],
  [
    "SARI · Aku masih di ambulans! Suara dari Pasar Baru itu bikin mereka mengejar kami. Hentikan dia!",
    "PENJERIT · Tujuh ampul. Sar, pasienmu cuma enam. Siapa lagi yang digigit?",
  ],
  [
    "RAKA · Itu suaraku. Dia menirukan aku. Harus kubuka arsip wabah. Sekring server ada di Depot 17.",
    "SARI · Iya, Mas. Yang ketujuh buat aku. Jangan bilang Ibu dulu.",
  ],
  [
    "RAKA · Sekring aman. Aku ke gedung arsip Kota Tua. Cari tahu apa yang pasien pertama dengar.",
    "ARSIP 01 · Pasien mengulang kalimat terakhir perawat. Enam jam kemudian ia masih memanggil anak perawat itu.",
  ],
  [
    "RAKA · Sumbernya di Monas. Semua yang kita ucapkan masuk ke sarangnya. Sar, bisa dengar aku?",
    "SARI · Kami di belakang bus di Glodok. Ada yang memukul aspal pakai tangan kosong. Busnya bergeser, Mas.",
  ],
  [
    "RAKA · Jalan sudah bersih. Aku ke Harmoni. Begitu pemancar ketiga nyala, matikan mikrofonmu.",
    "93 FM · Mas, aku terjebak di ambulans sama enam pasien. Nyalakan pemancar HI. Aku takut mereka dengar suaraku.",
  ],
  [
    "PILOT · Satu penerbangan lagi. Studio Tanah Abang bisa kirim koordinat jemput atau buka jalur konvoi. Pilih di konsol.",
    "RAKA · Dua ketuk dari pintu besi. Dulu waktu air naik, aku balas tiga kali di pipa. Artinya tunggu aku.",
  ],
  [
    "PILOT · Induk menutup jalur terbang di Monas. Habisi dia sebelum kami turun.",
    "INDUK · Jangan bilang Ibu dulu.",
  ],
  [
    "PILOT · Helikopter di utara tugu. Naik sekarang. Kami akan bawa serum ke lab.",
    "93 FM · Mas, yang ketujuh buat aku.",
  ],
];
function transmission(stage, near = false) {
  if (g.field.dual && stage === 9 && !near)
    return "RATIH · Dua kanal hidup. Bayu bawa sampel dingin. Sari bawa pasien. Buka jalan di Monas!";
  if (g.field.dual && stage === 10 && near)
    return "MIRA · Siapkan tujuh ampulnya, Raka. Biar aku yang bawa tabung ke lab.";
  if (g.convoy && stage === 9 && !near)
    return "SARI · Tiga ketuk. Aku dengar, Mas! Ambulans jalan. Singkirkan Induk di Monas, kami menyusul.";
  if (g.convoy && stage === 10)
    return near
      ? "SARI · Dimas masih bernapas. Aku belok di ujung pagar. Tunggu aku!"
      : "PILOT · Jaga titik jemput di utara tugu selama 15 detik. Biar ambulans bisa merapat.";
  return calls[stage][+near];
}
function dispatch(near = false) {
  radio(transmission(g.stage, near), near ? 5.8 : 7.4);
  if (near && g.stage === 8) signal(2);
}
function signal(count) {
  g.knocks = count;
  g.nextKnock = 0.35;
}
function journal() {
  state = "paused";
  suspend();
  let logs = witnessLog();
  for (let i = g.stage; i >= 0; i--) {
    logs +=
      "<section><small>" +
      String(i + 1).padStart(2, "0") +
      "　/　" +
      points[i].name +
      "</small><p>" +
      transmission(i) +
      "</p>";
    if (i < g.stage || g.whispered) logs += "<p>" + transmission(i, true) + "</p>";
    logs += "</section>";
  }
  dialog("journal", "Dua Ketuk", "Log radio　/　93 FM", '<div id="logs">' + logs + "</div>", [
    ["Lanjutkan", resumeGame],
  ]);
  replayControls();
}
function studio() {
  state = "paused";
  suspend();
  dialog(
    "studio",
    "Dua Ketuk",
    "Radio 93 FM　//　Tanah Abang",
    '<p>Di kanal utama, suara Sari berulang, “Sendirian, Mas.”</p><p>Di kanal ambulans, dua ketuk pelan. Lalu bunyi anak batuk. Raka mengangkat kunci inggris ke pipa mikrofon.</p><div id="decision"><section><small>BALAS TIGA KETUK</small><p>Pandu ambulans ke Monas. Kawanan akan ikut. Pertahankan titik jemput selama 15 detik.</p></section><section><small>KIRIM KOORDINAT SAJA</small><p>Amankan serum untuk lab. Heli langsung berangkat setelah kamu naik. Ambulans kehilangan panduan.</p></section></div>' +
      (readyDual()
        ? "<p>Ratih bisa mengalihkan kawanan saat evakuasi. Lindungi pasien dan sampel Mira di Monas.</p>"
        : "<p>Selesaikan misi Bayu, Mira, dan Ratih lewat Jejak untuk membuka Siaran ganda.</p>"),
    [
      ...(readyDual() ? [["Siaran ganda", () => decide(true, true)]] : []),
      ["Balas tiga ketuk", () => decide(true)],
      ["Kirim koordinat saja", () => decide(false)],
      ...(!readyDual()
        ? [
            [
              "Cari penyintas dulu",
              () => {
                g.leaveStudio = true;
                ledger();
              },
            ],
          ]
        : []),
    ],
    false,
  );
  if (soundBank.studio) sayLine("93 FM · Sendirian, Mas.");
}
function decide(convoy, dual = false) {
  stopDialogue();
  g.field.dual = dual && readyDual();
  g.convoy = convoy;
  advance();
  if (convoy) signal(3);
  resumeGame();
}
function endingVoices() {
  if (fourthSignal()) return ["end-secret-a", "film-13", "end-secret-b"];
  if (g.field.dual) return g.field.secret ? ["end-dual", "end-mother"] : ["end-dual"];
  return g.convoy ? ["end-convoy"] : ["end-lab", "end-dimas"];
}
function ending() {
  if (fourthSignal()) return lastSignal;
  if (g.field.dual)
    return (
      "Bayu mencabut kabel kulkas begitu Mira menerima tabungnya. Di lantai heli, tujuh ampul kosong berguling bersama. Sari meremas tanganku. Dari radio Ratih terdengar dua ketuk, lalu tiga. Kali ini dari arah Pluit. Aku mengambil mikrofon. “Sebutkan berapa orang. Kami putar balik.”" +
      (g.field.secret ? " Suara Ibu di kaset itu akhirnya masuk akal. Kami diam dan mendengarkan." : "")
    );
  return g.convoy
    ? "Pintu ambulans terbuka. Sari hampir jatuh ke pelukanku. Enam ampul untuk pasien, satu untuk adikku. Saat heli melintasi Ciliwung, warna hitam di lengannya mulai surut. Dimas mengetuk dinding kabin dua kali. Kami bertujuh membalas. Dari luar, ada yang ikut mengetuk."
    : "Di lab, mereka berhasil menggandakan serum sebelum fajar. Ribuan dosis siap dikirim. Aku memutar rekaman terakhir ambulans. Dua ketuk. Jeda panjang. Lalu suara Dimas, pelan sekali. “Kak Sari, masnya dengar kita, kan?”";
}
const bossName = { 3: "Induk Wabah", 4: "Si Penjerit", 5: "Si Jagal" };
const legacy = [0, 1, 3, 8, 10];
let quake, objectiveProp, scorch, burstLight, chargeLane;
const missionItems = [];
function missionModels() {
  buildRelays();
  quake = new T.Mesh(
    new T.RingGeometry(4.62, 4.91, 64),
    new T.MeshBasicMaterial({ color: 0xff2811, transparent: true, depthWrite: false }),
  );
  quake.rotation.x = -PI / 2;
  scene.add(quake);
  // One ground decal for the locked direction of the Monas charge.
  const stripe = texture(128, 512, (c) => {
    c.fillStyle = "#ff26122e";
    c.fillRect(0, 0, 128, 512);
    c.fillStyle = "#ff3414";
    for (const x of [0, 124]) c.fillRect(x, 0, 4, 512);
    c.strokeStyle = "#ff5e32";
    c.lineWidth = 7;
    for (let i = 20; i < 512; i += 74) {
      c.beginPath();
      c.moveTo(17, i);
      c.lineTo(64, i + 29);
      c.lineTo(111, i);
      c.stroke();
    }
  });
  chargeLane = flat(
    scene,
    new T.MeshBasicMaterial({ map: stripe, transparent: true, depthWrite: false }),
    0,
    0.07,
    0,
    3.4,
    12.32,
  );
  chargeLane.visible = quake.visible = false;
  burstLight = new T.PointLight(0xff6925, 0, 12);
  scene.add(burstLight);
  for (let kind = 0; kind < 3; kind++) {
    objectiveProp = group(scene);
    missionItems.push(objectiveProp);
    box(objectiveProp, 0x324649, 0, 0.58, 0, 1.54, 1.13, 0.89);
    box(objectiveProp, 0x13191b, 0, 1.18, 0, 1.6, 0.16, 1.05);
    if (kind === 0)
      for (let i = -2; i <= 2; i++) {
        cyl(objectiveProp, 0xc0ebdf, i * 0.19, 1.51, 0, 0.124, 0.52, 0.124);
        cyl(objectiveProp, "!#ff3623", i * 0.19, 1.77, 0, 0.139, 0.07, 0.139);
      }
    if (kind === 1) {
      for (let j = -1; j <= 1; j++) {
        cyl(objectiveProp, 0xddad68, j * 0.37, 1.57, 0, 0.18, 0.65, 0.18);
        for (let side of [-1, 1])
          cyl(objectiveProp, 0x343a3b, j * 0.37, 1.55 + side * 0.23, 0, 0.246, 0.125, 0.246);
      }
      sign(objectiveProp, "SEKRING", 0, 0.58, 0.46, 1.36, 0.34, "#994c16");
    } else if (kind === 2) {
      box(objectiveProp, 0x122124, 0, 1.66, 0, 1.24, 0.87, 0.3);
      for (let s of [-1, 1]) {
        const screen = group(objectiveProp);
        screen.rotation.y = s === 1 ? 0 : Math.PI;
        box(screen, "!#14393a", 0, 1.66, 0.154, 1.11, 0.76, 0.01);
        for (let k = 0; k < 7; k++)
          box(
            screen,
            "!#71ffd6",
            -0.11,
            1.445 + k * 0.07,
            0.16,
            0.51 + Math.sin(k * 17) * 0.32,
            0.021,
            0.011,
          );
      }
      cyl(objectiveProp, 0x242829, 0.655, 1.82, 0, 0.028, 1.26, 0.028);
      cyl(objectiveProp, "!#ff4434", 0.655, 2.46, 0, 0.055, 0.081, 0.055);
    }
    box(objectiveProp, "!#ffbf30", 0, 0.91, 0, 1.56, 0.095, 0.9);
    batch(objectiveProp);
    sprite(objectiveProp, glowMap, 0, 1.61, 0, 2.5, 2.5, 0xffa027).material.opacity = 0.54;
    objectiveProp.visible = false;
  }
}
function updateObjective() {
  resetRelays();
  const d = points[g.stage];
  g.boss = null;
  g.zone = g.ambush = g.whispered = false;
  g.progress = g.blackout = 0;
  quake.visible = chargeLane.visible = false;
  beacon.position.set(d.x, d.room ? 0.17 : 0, d.z);
  beacon.visible = d.exit ? g.convoy : !d.room;
  beacon.children.forEach((o) => {
    o.visible = !d.exit || o.geometry?.type === "RingGeometry";
    if (o.isSprite) o.material.opacity = 0.71;
  });
  for (let prop of missionItems) prop.visible = false;
  objectiveProp = missionItems[d.kind || 0];
  objectiveProp.visible = !!d.room;
  objectiveProp.position.set(d.x, 0.17, d.z);
}
function advance() {
  g.stage++;
  // Keep an active escort or timed defense, release an old map pin on completion.
  if (!escort && !g.generator && !g.hunt) g.field.track = null;
  if (g.stage === 9) {
    abandonHunt();
    g.field.track = null;
    g.generator = 0;
  }
  updateObjective();
  plotRoute();
  g.hp = Math.min(100, g.hp + 29);
  g.med = Math.min(5, g.med + 1);
  resupply([1.25, 0.82, 0.57][g.mode]);
  g.safe = 2.2;
  g.stamina = 100;
  saveProgress(points[g.stage - 1]);
  note(
    "Misi " +
      chapterNumber(g.stage) +
      (g.runMode === "nightmare" ? " selesai · satu nyawa" : " selesai · Checkpoint tersimpan"),
    3.25,
  );
  play("reload", 0.57, 1.18);
  if (state === "play" && !sideGoal() && storyStages[g.stage].act !== storyStages[g.stage - 1].act) {
    g.pendingVoice = transmission(g.stage);
    briefing("act");
  } else dispatch();
}
function objective(dt) {
  const dest = points[g.stage],
    d = delta(dest.x, dest.z);
  if (d < (dest.exit ? 28 : 39) && !g.whispered && g.radio < 2.6 && !talking) {
    g.whispered = true;
    g.blackout = 6.1;
    dispatch(true);
    play("stalker", 0.52, 0.74, false, 0, -0.84);
  }
  if (!g.ambush && d < (dest.room ? 11 : 27) && !dest.exit) {
    g.ambush = true;
    if ([0, 6, 9].includes(g.stage)) scare();
    if ([1, 4].includes(g.stage)) {
      signal(2);
      play("knock", 0.4, 0.62, false, 0, -0.84);
    }
    spawn(true, 1);
    if (g.stage > 1) spawn(true);
  }
  if (dest.exit) {
    if (!g.convoy) {
      if (d < 5) endGame(true);
      return;
    }
    if (d < 8) {
      if (!g.zone) {
        g.zone = true;
        spawn(true);
        spawn(true, 1);
        radio("PILOT · Jaga lingkaran! Ambulans hampir sampai.", 3);
      }
      const prior = g.progress;
      g.progress += dt;
      if (prior < 5 && g.progress >= 5) {
        radio("SARI · Lihat lampu merah di utara? Itu kami, Mas!", 4);
        spawn(true, 1);
        spawn(true, 1);
      }
      if (g.field.dual && prior < 9 && g.progress >= 9) relief();
      if (prior < 12 && g.progress >= 12) signal(2);
      if (g.progress >= 15) endGame(true);
    }
    return;
  }
  if (dest.boss) {
    if (!g.boss && d < 17) {
      beacon.visible = false;
      let x = dest.x,
        z = dest.z + (dest.boss === 3 ? -6.8 : -4);
      if (delta(x, z) < 4) z = dest.z + 5;
      g.boss = enemy(x, z, dest.boss);
      play(dest.boss === 4 ? "scream" : "titan", 1);
      radio(
        [
          "",
          "",
          "",
          "Jaga jarak. Kalau dia menunduk, hindari terjangannya!",
          "Tembak Penjerit saat dia menarik napas untuk membatalkan panggilan.",
          "Dia mengincar posisimu. Tinggalkan lingkaran merah!",
        ][dest.boss],
        4,
      );
    }
    if (g.boss?.dead) advance();
    return;
  }
  if (dest.room) {
    objectiveProp.visible = d > 1.3;
    if (!dest.hold) {
      if (g.stage === 8 && d > 3.15) g.leaveStudio = false;
      if (d < 2.45 && !g.leaveStudio) g.stage === 8 ? studio() : advance();
      return;
    }
  }
  const inside = d < (dest.room ? 5 : 8);
  for (let c of beacon.children) {
    c.visible = c.geometry?.type === "RingGeometry" || d > 2.6;
    if (c.isSprite) c.material.opacity = clamp((d - 2.6) * 0.1, 0, 0.86);
  }
  if (inside && !g.zone) {
    g.zone = true;
    g.spawn = 0.21;
    spawn();
    spawn();
    radio(
      dest.room
        ? "Menyalin data. Jangan tinggalkan server!"
        : "Sinyal terkunci. Bertahan di dalam lingkaran kuning!",
      3,
    );
  }
  if (g.relay) {
    relayTick(dt);
    return;
  }
  if (inside) g.progress += dt;
  if ((g.stage === 0 || g.stage === 7) && !g.restored && g.progress >= dest.hold * 0.46) {
    tripRelay(dest);
    return;
  }
  if (g.progress >= dest.hold) advance();
}
function bossPower(e, d, dir, clear, dt) {
  if (!e.fury && e.hp <= e.max * 0.5) {
    e.fury = true;
    e.speed *= 1.28;
    e.special = Math.min(e.special, 1.6);
    for (let k = 0; k < (e.type === 3 ? 4 : 2); k++) spawn(true, 1);
    play("titan", 1.12, 0.86);
    note("KAWANAN MENDEKAT");
  }
  e.special -= dt;
  if (e.special <= 0 && clear && (e.type !== 3 || d > 4)) {
    e.special = e.type === 4 ? 5.6 : 6;
    e.yaw = dir;
    e.warning = e.type === 4 ? 1.65 : 1.17;
    e.castHp = e.hp;
    if (e.type === 3) {
      const dx = Math.sin(dir),
        dz = Math.cos(dir);
      const length = wallDist(e.x, e.z, dx, dz, 12.32, 0, 0.42);
      chargeLane.visible = true;
      chargeLane.position.set(e.x + dx * length * 0.5, e.floor + 0.062, e.z + dz * length * 0.5);
      chargeLane.rotation.set(-PI / 2, dir, 0, "YXZ");
      chargeLane.scale.y = length;
    }
    if (e.type === 5) {
      quake.visible = true;
      quake.position.set(g.x, g.room ? 0.195 : 0.065, g.z);
      note("HANTAMAN  //  KELUAR!", 1.3);
    } else note(e.type === 4 ? "PUTUS JERITAN  //  TEMBAK!" : "TERJANGAN  //  HINDAR!", 1.25);
    play(e.type === 4 ? "stalker" : "roar", 0.69, 0.71);
  }
  if (e.warning <= 0) return;
  e.warning -= dt;
  e.swing = 0;
  if (e.type === 4 && e.castHp - e.hp >= 165) {
    e.warning = 0;
    note("Jeritan terputus");
    return;
  }
  if (e.warning > 0) return;
  if (e.type === 4) {
    play("scream", 0.9, 1.07);
    for (let k = 0; k < 4; k++) spawn(true, k === 0 ? 2 : 1);
    if (d < 9 && clear) hurt(14, dir);
  } else if (e.type === 5) {
    e.slam = 0.49;
    e.stagger = 0.37;
    blast(quake.position.x, quake.position.z, 0);
    quake.visible = false;
    if (delta(quake.position.x, quake.position.z) < 4.91) hurt(32, dir);
  } else {
    chargeLane.visible = false;
    e.charge = 0.88;
  }
}
const reserveLimit = [150, 35, Infinity, 168, 36, 9, 0, 0, 0, 18, 24];
function resupply(q = 1) {
  [48, 12, 0, 64, 9, 3, 0, 0, 0, 4, 6].forEach(
    (n, i) => (g.reserve[i] = Math.min(reserveLimit[i], g.reserve[i] + Math.round(q * n))),
  );
}
