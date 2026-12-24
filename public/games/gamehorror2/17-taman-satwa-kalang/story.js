"use strict";
const storyAudio = ["sunyi", "kejar", "radio", "gerbang", "lament"].map(
  (n) => new Audio(n + ".mp3"),
);
const [score, pursuit, radioFX, gateFX, lament] = storyAudio;
score.loop = pursuit.loop = lament.loop = true;
lament.volume = 0;
score.volume = 0.28;
pursuit.volume = 0;
function effect(a) {
  a.currentTime = 0;
  a.volume = 0.48;
  play(a);
}
const badges = {
  first: ["Pemutus rantai", "Isolasi satu habitat"],
  archive: ["Saksi mata", "Temukan Arsip 017 di Klinik"],
  photo: ["Tiga wajah", "Potret tiga jenis mutan"],
  radio: ["Gelombang pendek", "Sambungkan radio Ratri"],
  rescue: ["Darah daging", "Kenali kakakmu di Depo"],
  pump: ["Air jernih", "Bilas pipa pembius"],
  phone: ["Nomor mati", "Jawab telepon di ujung rel"],
  full: ["Kepala penjaga", "Amankan 15 habitat"],
  clean: ["Satu nyawa", "Tamat tanpa tertangkap"],
  all: ["Penutup shift", "Temukan lima akhir utama"],
  negative: ["Kamar gelap", "Potret tiga saksi dari saluran 18"],
};
const endings = {
  escape: [
    "Kau keluar",
    "Buka gerbang sendiri",
    "Di buku piket, namamu tercatat di kolom satwa yang lepas. Dari bagasi terdengar tiga ketukan.",
  ],
  proof: [
    "Siaran terakhir",
    "Serahkan Arsip 017",
    "Kau membawa daftar korban ke kantor polisi. Saat petugas membacanya, telepon berdering. Suaramu sendiri meminta laporan dicabut.",
  ],
  sister: [
    "Dua tiket",
    "Bawa Ratri naik kereta",
    "Ratri tertidur di bahumu. Di kaca jendela, bayangannya tetap berdiri di peron. Ia melambai sampai rel menikung.",
  ],
  heal: [
    "Kalang pulih",
    "Lepaskan semua isolasi",
    "Lima belas terminal padam bersamaan. Para penjaga berjalan ke luar kandang. Tak seorang pun mengingat siapa yang menyalakan pompa.",
  ],
  dawn: [
    "Nama yang kembali",
    "Kirim penawar lewat pipa",
    "Ratri membacakan nama para korban lewat radio. Satu per satu mereka menjawab dengan suara manusia. Kali ini buku piket ditutup tanpa nama yang hilang.",
  ],
  relay: [
    "Shift kedelapan belas",
    "Gantikan penjaga telepon",
    "Di balik kaca bilik, taman kembali utuh. Ratri, masih berusia sembilan tahun, menunjuk telepon yang berdering. Di ujung sana, kau mendengar dirimu sendiri meminta tolong.",
  ],
};
let saved = new Set(),
  persist = true,
  run,
  bookBack,
  awardTimer;
try {
  saved = new Set(JSON.parse(localStorage.getItem("kalang.017") || "[]"));
} catch {
  persist = false;
}
function earn(id) {
  if (saved.has(id)) return;
  saved.add(id);
  try {
    localStorage.setItem("kalang.017", JSON.stringify([...saved]));
  } catch {
    persist = false;
  }
  if (badges[id]) {
    $("award").textContent = "✦  " + badges[id][0];
    clearTimeout(awardTimer);
    awardTimer = setTimeout(() => ($("award").textContent = ""), 3400);
  }
}
function resetStory(retry) {
  $("award").textContent = "";
  if (retry) {
    run.deaths++;
    return;
  }
  run = {
    photos: new Map(),
    traces: [],
    freq: shuffled([2, 4, 6, 7, 9]).slice(0, 3),
    sister: Math.floor(Math.random() * 3),
    pin: "main",
    deaths: 0,
    chapter: 0,
  };
  lament.currentTime = score.currentTime = pursuit.currentTime = 0;
  pursuit.volume = 0;
}
function closest(list) {
  return list.reduce(
    (a, b) => (!a || distance(p, b) < distance(p, a) ? b : a),
    null,
  );
}
function objective() {
  if (run.pin === "silver" && !bossActive())
    return [closest(silverSites), "Cermin 017"];
  if (run.pin === "trace9" && run.dispatch?.cache && !bossActive())
    return [run.dispatch.cache, "Tas lama"];
  if (run.pin === "signal" && !bossActive()) return signalGoal();
  const g = campaignGoal();
  if (g) return g;
  if (run.pin === "east" && !bossActive() && !run.frontier?.done.includes(9))
    return frontierObjective();
  let remaining = [...pens.values()].filter((b) => !b.done);
  function pen(b) {
    if (!b) return;
    if (enclosure === b) return [b, "Terminal"];
    return [
      { x: b.x - 5, z: b.z + (p.z > b.z ? 17 : -17) },
      "Pintu " + names[b.id],
    ];
  }
  if (bossActive() || run.pin === "story") return chronicleObjective();
  if (run.pin === "tape") {
    const a = nextTape();
    if (a) return [a, "Pita"];
  }
  if (run.pin === "crate") {
    const a = closest(crates.filter((x) => !run.crates.includes(x.id)));
    if (a) return [a, "Peti"];
  }
  switch (run.pin) {
    case "echo":
      if (!run.loop) {
        if (!run.phone || run.traces.length === 3)
          return [northSites[3], "Telepon"];
        let w = nextWitness();
        return [w, w.label];
      }
      break;
    case "archive":
      if (!evidence) return [surgery, "Arsip klinik"];
      break;
    case "radio":
      if (run.photos.size < 3) {
        let b =
          enclosure && !run.photos.has(enclosure.id)
            ? enclosure
            : closest([...pens.values()].filter((x) => !run.photos.has(x.id)));
        if (enclosure === b)
          return [
            b.done ? b.rig?.root.position || b : b.mob,
            "Foto " + b.title,
          ];
        return pen(b);
      }
      if (!run.radio) return [northSites[0], "Radio"];
      if (!run.rescue) return [northSites[1], "Depo"];
      break;
    case "pump":
      if (!evidence) return [surgery, "Arsip klinik"];
      if (!run.pump) return [northSites[2], "Pompa"];
      break;
    case "full":
      if (remaining.length) return pen(closest(remaining));
      break;
  }
  if (!["main", "route"].includes(run.pin)) {
    // A completed optional objective should immediately restore the chapter.
    run.pin = "main";
    const restored = campaignGoal();
    if (restored) return restored;
  }
  if (hasPass) return [exit, "Gerbang"];
  if (count() === 6) return [keyDesk, "Kartu"];
  if (expedition)
    return pen(enclosure && !enclosure.done ? enclosure : guidedPen(remaining));
  return [closest(relays.filter((r) => !r.done)), "Relai"];
}
const logbook = {
  1: "“Dik, aku sudah mengunci pintunya. Kalau jerujinya bergetar, berarti ada yang ikut keluar.”",
  3: "“Dulu kita main petak umpet di sini. Aku masih ingat bunyi langkahmu. Yang itu beda.”",
  5: "“Dengar dua ketukan itu? Dulu cuma aku yang tahu kodenya. Sekarang semua kandang menjawab.”",
  2: "“Dik, ingat rusa yang kita rawat dulu? Sekarang dia bersiul persis seperti Ayah.”",
  4: "“Kalau aku berubah, cari prosedur pembilasan di Klinik. Pipa itu menghubungkan semua kandang.”",
  6: "Pintu Karantina terbuka. Kartu keluar tertinggal di meja. Masuk dari utara atau selatan.",
};
for (const n in logbook) {
  const message = ratriClips["r" + n]?.text;
  if (message)
    logbook[n] =
      "“" +
      message +
      "”" +
      (n === "6" ? " · Karantina terbuka dari utara dan selatan." : "");
}
const warningLine =
  "Dik… jangan menoleh. Kalau kamu bisa dengar suaraku dari belakang, itu bukan aku.";
function replayRatri(key) {
  return config.voice && !muted && ratriClips[key]
    ? '<button class="cassette" data-ratri="' +
        key +
        '">◉ RATRI · ' +
        (config.lang === "en" ? "REPLAY" : "PUTAR ULANG") +
        "</button>"
    : "";
}
function storyTick(dt, dist) {
  let milestone = count();
  if (milestone > run.chapter) {
    run.chapter = milestone;
    if (logbook[milestone]) {
      effect(radioFX);
      ambience.transmission(milestone);
      ambience.speak("r" + milestone, true);
      notify("Radio • " + logbook[milestone], 9);
    }
  }
  if (completed) earn("first");
  if (completed === 15) earn("full");
  if (p.z < -108) $("zone").textContent = "SEKTOR UTARA";
  let site = near(northSites, 3.6);
  if (site)
    $("hint").textContent =
      (mobile ? "AKSI" : "[ E ]") + " " + site.name.toUpperCase();
  let danger =
    !hidden &&
    ((dist < 15 && stun <= 0) ||
      (enclosure &&
        !enclosure.done &&
        enclosure.freeze <= 0 &&
        distance(p, enclosure.mob) < 10));
  if (
    !run.ratriWarning &&
    time > 9 &&
    !danger &&
    !death &&
    !hidden &&
    !enclosure &&
    !inRide() &&
    scare <= 0 &&
    !bossActive() &&
    !ambience.duck() &&
    mode === "play"
  ) {
    run.ratriWarning = true;
    notify("Ratri • " + warningLine, 9);
    ambience.speak("warning");
  }
  pursuit.volume += ((danger ? 0.38 : 0) - pursuit.volume) * dt * 1.7;
  const memory =
    !danger &&
    !bossActive() &&
    (campaignNight() === -2 ||
      campaignNight() === 0 ||
      hidden ||
      run.rescue ||
      time % 118 < 28);
  const tension = danger || bossActive() || scare > 0;
  const fade = 1 - Math.exp(-dt * (tension ? 3.8 : 0.86));
  lament.volume +=
    ((memory ? (ambience.duck() ? 0.1 : 0.42) : 0) - lament.volume) * fade;
  score.volume +=
    ((memory ? 0 : danger ? 0.055 : ambience.duck() ? 0.085 : 0.235) -
      score.volume) *
    fade;
  night.volume +=
    ((hidden || ambience.speaking()
      ? 0.1
      : expansionInside(p.x, p.z) || frontierInside(p.x, p.z)
        ? 0.18
        : 0.42) -
      night.volume) *
    fade;
}
function drawNorthMap(c) {
  c.fillStyle = "#172525";
  c.fillRect(-108, -168, 216, 59);
  c.fillStyle = "#81674d";
  c.fillRect(-108, -154, 216, 1);
  for (let s of northSites) {
    if (s.id === "phone" && !run.phone) continue;
    c.fillStyle =
      run[s.id] || (s.id === "depot" && run.rescue) ? "#78eca3" : "#ffc281";
    c.fillRect(s.x - 2, s.z - 2, 4, 4);
    c.fillText(s.name, s.x, s.z + 8);
  }
}
function photograph() {
  if (mode !== "play" || death) return;
  if (dispatchPhoto()) return;
  if (nearEcho >= 0) return captureWitness();
  if (dreadPhoto()) {
    sfx("click");
    return;
  }
  let b = enclosure;
  if (!b || !b.rig || !b.rig.root.visible)
    return notify("Masuk ke kandang lalu arahkan titik tengah ke mutan.");
  if (run.photos.has(b.id)) return notify("Sudah dipotret. Cari spesies lain.");
  const pos = b.rig.root.position;
  let center = new T.Vector3(pos.x, pos.y + 1.3, pos.z).project(cam);
  if (
    distance(p, pos) > 16 ||
    center.z > 1 ||
    center.z < -1 ||
    Math.abs(center.x) > 0.7 ||
    Math.abs(center.y) > 0.82
  )
    return notify("Dekati mutan sampai 16 m dan bidik tubuhnya.");
  let c = document.createElement("canvas"),
    src = renderer.domElement;
  c.width = Math.round(280 * Math.min(1, src.width / src.height));
  c.height = Math.round(280 * Math.min(1, src.height / src.width));
  ecosystem.frame(clock, true);
  if (mode === "film") {
    dispatchFrame(clock, true);
    livingFrame(clock, true);
    instinctsFrame(clock, true);
  }
  renderer.render(scene, cam);
  c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
  let digit = run.freq[run.photos.size];
  if (digit) {
    let ink = c.getContext("2d");
    ink.fillStyle = "#100b06ca";
    ink.fillRect(6, 6, 94, 19);
    ink.font = "bold 13px monospace";
    ink.fillStyle = "#ffba58";
    ink.fillText("ID 017 / " + digit, 12, 20);
  }
  run.photos.set(b.id, { img: c.toDataURL("image/jpeg", 0.68), digit });
  sfx("click");
  animateHand();
  notify(
    b.title +
      " · " +
      (digit ? "Angka di kalungnya  " + digit : "Foto tersimpan.") +
      "  Buka Buku → Catatan.",
  );
  if (run.photos.size === 3) earn("photo");
}
$("photo").onclick = photograph;
$("journal").onclick = () => {
  if (!death) journal();
};
function sheet(kicker, heading, content, actions, back = resume) {
  bookBack = back;
  page(
    "book",
    "<small>" + kicker + "</small><h2>" + heading + "</h2>" + content,
    actions,
  );
}
function missionFloor(point) {
  return point.x > 107 ? 3 : point.z < -114 ? 1 : 0;
}
function missionReadout() {
  const [goal, label] = objective();
  const en = config.lang === "en";
  const pinned = !bossActive() && !["main", "route"].includes(run.pin);
  const floor = missionFloor(goal);
  const sector = (
    en ? ["Park", "North", "All", "East"] : ["Taman", "Utara", "Semua", "Timur"]
  )[floor];
  const type = bossActive()
    ? "Operator"
    : pinned
      ? en
        ? "Tracked"
        : "Pilihan"
      : en
        ? "Main"
        : "Utama";
  return {
    goal,
    floor,
    pinned,
    sector,
    action: guideAction(goal, label),
    title: type + " · " + label + " · " + Math.ceil(distance(p, goal)) + " m",
  };
}
function missionMap(c, floor) {
  const en = config.lang === "en";
  const current = missionReadout();
  const { goal, sector, action, title, pinned } = current;
  const legend = $("map").nextElementSibling;
  const transform = c.getTransform();
  const screen = transform.transformPoint({ x: goal.x, y: goal.z });
  const outside =
    floor !== 2 &&
    (screen.x < 0 ||
      screen.y < 0 ||
      screen.x > c.canvas.width ||
      screen.y > c.canvas.height);
  legend.innerHTML =
    '<b style="color:#ffcf90">' +
    title +
    (outside ? " → " + sector : "") +
    "</b><br>" +
    action +
    "<br>" +
    (en
      ? "▲ You · ○ Goal · ■ Terminal · + Crate<br>Blue locker · Gold tape · Green safe"
      : "▲ Kamu · ○ Tujuan · ■ Terminal · + Peti<br>Biru loker · Emas kaset · Hijau aman");
  const buttons = $("card").querySelectorAll("button");
  const target = buttons[current.floor + 1];
  target.textContent = "◎ " + target.textContent;
  target.style.color = "#ffcf90";
  if (pinned) {
    const reset = document.createElement("button");
    reset.textContent = en ? "MAIN" : "UTAMA";
    reset.onclick = () => {
      run.pin = "main";
      atlas(missionFloor(objective()[0]));
    };
    $("card").append(reset);
  }
  // A newly selected objective may still be searching when the map pauses play.
  // Continue in slices, discarding this drawing if the player changes maps.
  function trace() {
    if (mode !== "map" || $("map") !== c.canvas) return;
    const next = guideWaypoint(goal);
    if (next === p && trail?.search) return requestAnimationFrame(trace);
    if (next === p || distance(p, goal) < 4 || bossActive() || inRide()) return;
    c.save();
    c.setTransform(transform);
    c.strokeStyle = "#9ce5cf";
    c.lineWidth = 1;
    c.setLineDash([2, 2]);
    c.beginPath();
    c.moveTo(p.x, p.z);
    c.lineTo(next.x, next.z);
    const route = trail?.route;
    const start = route?.indexOf(next) ?? -1;
    if (start >= 0) {
      for (let i = start + 1; i < route.length; i++)
        c.lineTo(route[i].x, route[i].z);
    }
    c.stroke();
    if (distance(next, goal) > 1) {
      c.fillStyle = "#9ce5cf";
      c.beginPath();
      c.arc(next.x, next.z, 1.8, 0, 2 * Math.PI);
      c.fill();
    }
    c.restore();
  }
  trace();
}
function journal(tab = 0, homeOnly = false) {
  let back = homeOnly ? home : resume;
  let html = homeOnly
    ? ""
    : "<nav>" +
      ["Misi", "Catatan", "Prestasi", "Arsip", "Satwa"]
        .map(
          (s, i) =>
            '<button class="' +
            (i === tab ? "sel" : "") +
            '">' +
            s +
            "</button>",
        )
        .join("") +
      "</nav>";
  const tasks = [];
  function item(id, name, msg, done) {
    tasks.push(id);
    return (
      '<button class="line" ' +
      (done ? "disabled" : "") +
      "><strong>" +
      (done ? "✓ " : run.pin === id ? "◎ " : "○ ") +
      name +
      "</strong>" +
      msg +
      "</button>"
    );
  }
  if (tab === 0) {
    const en = config.lang === "en";
    const current = missionReadout();
    const q = run.route;
    const story = q?.mode === "campaign";
    const targetMode = ["endless", "daily", "random"].includes(q?.mode);
    const routeName = story
      ? chapterLabel(q.chapter) + " · " + chapters[q.chapter][1]
      : targetMode
        ? modeName(q.mode)
        : en
          ? "Escape Kalang"
          : "Keluar dari Kalang";
    const routeTask = story
      ? chapters[q.chapter][2]
      : targetMode && q.targets.some((id) => !pens.get(id).done)
        ? q.targets
            .map((id) => (pens.get(id).done ? "✓ " : "○ ") + names[id])
            .join(" · ")
        : null;
    html +=
      '<p><b style="color:#ffcf90">' +
      current.title +
      "</b><br>" +
      current.action +
      '</p><button id="focusMission" class="cassette" style="display:inline-block">◎ ' +
      (en ? "MAP" : "PETA") +
      " · " +
      current.sector.toUpperCase() +
      "</button>";
    if (story && !bossActive()) {
      const steps = campaignSteps();
      html +=
        '<button id="focusChapter" class="cassette" style="display:inline-block">' +
        (en ? "CHAPTER" : "BAB") +
        " · " +
        steps.filter((s) => s.done).length +
        "/" +
        steps.length +
        " ›</button>";
    }
    if (bossActive())
      html +=
        "<p>" +
        (en
          ? "Finish the encounter to change missions."
          : "Selesaikan pertarungan untuk mengganti misi.") +
        "</p>";
    else {
      html += item(
        "main",
        (current.pinned
          ? en
            ? "Resume main · "
            : "Lacak lagi · "
          : en
            ? "Main · "
            : "Utama · ") + routeName,
        routeTask ||
          (hasPass
            ? "Gunakan kartu di gerbang selatan. Pilih akhir di sana."
            : count() === 6
              ? "Masuk Karantina dari utara atau selatan. Ambil kartu di tengah."
              : count() +
                "/6 · " +
                (expedition
                  ? "Masuki pintu hijau dan pecahkan terminal kuning di enam kandang bebas."
                  : "Nyalakan enam relai merah.") +
                " Ambil kartu di Karantina, lalu ke selatan."),
      );
      html +=
        "<p>" +
        (en
          ? "Optional missions · Select one to track it."
          : "Misi pilihan · Ketuk untuk mengganti penunjuk.") +
        "</p>";
      html += item(
        "story",
        "Arsip 017 / Menembus lab",
        run.archive.targets.filter((i) => run.archive.tapes.includes(i))
          .length +
          "/3 · Cari kaset bertanda emas. Buka Arsip untuk daftar lokasi.",
        chronicleExit(),
      );
      html += item(
        "archive",
        "Saksi mata",
        "Susuri lorong Klinik dari timur atau barat. Ambil arsip di tengah.",
        evidence,
      );
      html += item(
        "radio",
        "Cari Ratri",
        run.radio
          ? "Amati tiga sosok di Depo. Ikuti pesan Ratri di Catatan."
          : run.photos.size >= 3
            ? "Bawa tiga angka kalung ke Radio di barat laut."
            : run.photos.size +
              "/3 · FOTO (F) mutan berbeda dari dalam kandang, maksimal 16 m. UV bisa membantu. Bawa kodenya ke Radio.",
        run.rescue,
      );
      html += item(
        "pump",
        "Penawar",
        "Bawa arsip ke Pompa timur laut dan bilas jalur obat.",
        run.pump,
      );
      html += item(
        "full",
        "Isolasi total",
        completed +
          "/15 · Selesaikan seluruh terminal. Gabungkan dengan penyelamatan Ratri dan penawar untuk membuka pilihan akhir.",
        completed === 15,
      );
      html += item(
        "east",
        "Sektor Timur",
        "Lewati pagar timur di jalur utara. Pecahkan tugas di sepuluh lokasi.",
        run.frontier?.done?.length === 10,
      );
      if (run.phone || run.rescue)
        html += item(
          "echo",
          "Saluran 18",
          run.phone
            ? run.traces.length === 3
              ? "Kembali ke bilik telepon dan sambungkan rekaman."
              : run.traces.length +
                "/3 · Bidik saksi dari 2–15 m. Ikuti petunjuk fokus lalu tekan FOTO."
            : "Baca tiket Ratri. Cari bilik di ujung barat rel.",
          run.loop,
        );
    }
  } else if (tab === 1) {
    html +=
      "<p><b>01.56 · Pesan suara</b><br>“Dik, ini Ratri. Mereka menukar kartu nama kita dengan nomor kalung. Foto tiga kalung. Putar radio sesuai urutan fotomu.”</p>";
    if (run.ratriWarning)
      html +=
        "<p><b>Ratri</b><br>“" + warningLine + "”</p>" + replayRatri("warning");
    for (let [num, line] of Object.entries(logbook))
      if (count() >= Number(num))
        html +=
          "<p><b>Relai 0" +
          num +
          " / Transmisi</b><br>" +
          line +
          "</p>" +
          replayRatri("r" + num);
    if (evidence)
      html +=
        "<p><b>02.00 · Prosedur 017</b><br>Subjek malam ini adalah petugas shift terakhir. Kabut pembius dialirkan lewat pipa minum. Untuk membilas, tutup sumber obat sebelum membuka air. Buka pembuangan paling akhir.</p>";
    if (run.radio)
      html +=
        "<p><b>02.07 · Radio</b><br>“Aku di peron. Tiruan kita cuma bisa menggeleng. Aku akan mengangguk.”</p>";
    if (run.pump)
      html +=
        "<p><b>Log pompa</b><br>Tekanan stabil. Saat kelima belas katup isolasi tertutup, Ratri bisa mengalirkan penawar dari peron.</p>";
    if (run.rescue)
      html +=
        "<p><b>Tiket Ratri</b><br>Di baliknya tertulis “Cari bilik merah di ujung barat rel. Kalau aku yang mengangkat, jangan sebut namaku.”</p>";
    if (run.phone)
      html +=
        "<p><b>02.00 · Panggilan dari besok</b><br>“Ini penjaga nomor 18. Potret tiga saksi sebelum mereka lupa wajahmu.”</p>";
    html +=
      run.traces
        .map(
          (i) =>
            "<p><b>Negatif 0" +
            (i + 1) +
            " · " +
            witnesses[i].label +
            "</b><br>" +
            witnesses[i].note +
            "</p>",
        )
        .join("") +
      '<div class="prints">' +
      [...run.photos]
        .map(
          ([id, o]) =>
            '<figure><img src="' +
            o.img +
            '"><figcaption>' +
            names[id] +
            "  /  " +
            (o.digit || "–") +
            "</figcaption></figure>",
        )
        .join("") +
      "</div>";
    html += dreadAlbum();
  } else {
    html +=
      "<p>" +
      Object.keys(badges).filter((k) => saved.has(k)).length +
      " / " +
      Object.keys(badges).length +
      " prestasi · " +
      Object.keys(endings).filter((k) => saved.has(k)).length +
      " / " +
      Object.keys(endings).length +
      " akhir<br>" +
      (persist
        ? "Tersimpan di browser ini."
        : "Hanya tersedia selama halaman terbuka.") +
      "</p>";
    for (let [k, [title, tip]] of Object.entries({ ...endings, ...badges }))
      html +=
        '<div class="line"><strong>' +
        (saved.has(k) ? "✦ " : "○ ") +
        (endings[k] && !saved.has(k) ? "Akhir tersembunyi" : title) +
        "</strong>" +
        tip +
        "</div>";
  }
  sheet(
    "DIVISI 17",
    homeOnly ? "Prestasi" : "Buku piket",
    html,
    homeOnly
      ? [["KEMBALI", back]]
      : [
          ...(tab === 0
            ? [
                ["RADIO 03", dispatchBook],
                ["7 POS PANTAU", () => wingsMenu()],
              ]
            : []),
          ...(tab === 0 && run.route?.mode === "campaign"
            ? []
            : [["BAB", campaignJournal]]),
          ["KEMBALI", back],
        ],
    back,
  );
  document
    .querySelectorAll("nav button")
    .forEach(
      (el, i) =>
        (el.onclick = () =>
          i === 3 ? chronicleJournal() : i === 4 ? bestiary() : journal(i)),
    );
  document
    .querySelectorAll("[data-ratri]")
    .forEach(
      (el) =>
        (el.onclick = () =>
          ambience.speak(el.dataset.ratri, el.dataset.ratri !== "warning")),
    );
  const focus = $("focusMission");
  if (focus) focus.onclick = () => atlas(missionFloor(objective()[0]));
  const chapter = $("focusChapter");
  if (chapter) chapter.onclick = campaignJournal;
  document.querySelectorAll("button.line").forEach(
    (el, i) =>
      (el.onclick = () => {
        run.pin = tasks[i];
        if (run.pin === "story") run.archive.pin = null;
        resume();
        const current = missionReadout();
        notify(current.title + " · " + current.action, 4);
      }),
  );
}

function storyAct() {
  let s = near(northSites, 3.6);
  if (!s) return false;
  if (s.id === "phone") {
    if (run.loop) {
      notify("Tak ada nada sambung lagi. Bawa rekaman ke gerbang.");
      return true;
    }
    if (run.traces.length === 3) {
      answerAgain();
      return true;
    }
    run.pin = "echo";
    run.phone = true;
    earn("phone");
    effect(radioFX);
    fright(2, 0.55);
    notify(
      "“Ini penjaga nomor 18. Potret tiga saksi sebelum mereka lupa wajahmu.”  •  Misi baru di Buku",
      6,
    );
  } else if (s.id === "radio") {
    if (run.radio) notify("Ratri menunggu di Depo. Cari yang mengangguk.");
    else if (run.photos.size < 3)
      notify("Sinyal putus. Foto tiga mutan berbeda di dalam kandang.");
    else codePanel(false);
  } else if (s.id === "pump") {
    if (run.pump) notify("Tekanan stabil. Penawar siap disalurkan.");
    else if (!evidence) notify("Cari prosedur pembilasan di arsip Klinik.");
    else codePanel(true);
  } else if (run.rescue) notify("Ratri sudah di kereta. Buka gerbang selatan.");
  else if (!run.radio) notify("Peron kosong. Cari frekuensi Ratri di Radio.");
  else beginFilm("depot");
  return true;
}
function codePanel(pump, seq = [], err = false) {
  let code = pump ? [1, 2, 0] : run.freq,
    labels = pump
      ? ["Buang limbah", "Tutup obat", "Buka air"]
      : ["2", "4", "6", "7", "9"];
  let hint = pump
    ? "Air masuk setelah obat ditutup. Limbah dibuang paling akhir."
    : "Masukkan nomor kalung sesuai urutan foto. Negatif film menunjukkan " +
      [...run.photos.values()]
        .slice(0, 3)
        .map((o) => o.digit)
        .join(" · ");
  let actions = labels.map((v, i) => [
    v,
    () => {
      let next = [...seq, pump ? i : Number(v)];
      if (next.length < 3) return codePanel(pump, next);
      if (next.join() != code.join()) {
        codePanel(pump, [], true);
        effect(radioFX);
        return;
      }
      if (pump) return pressurePanel();
      run.radio = true;
      earn("radio");
      resume();
      grace = 6;
      effect(radioFX);
      notify(
        "“Dik, aku di Depo. Aku akan mengangguk. Mereka cuma bisa menggeleng.”",
        7,
      );
    },
  ]);
  sheet(
    "SEKTOR UTARA",
    pump ? "Bilas pipa" : "Frekuensi 017",
    "<p>" +
      hint +
      "</p><p><b>" +
      (err
        ? "Urutan salah. Coba lagi."
        : seq.map((v) => (pump ? labels[v] : v)).join(" → ") || "—  —  —") +
      "</b></p>",
    [...actions, ["ULANG", () => codePanel(pump)], ["KEMBALI", resume]],
  );
}
function chooseExit() {
  if (campaignExit()) return;
  const open = {
    escape: true,
    relay: run.loop,
    proof: evidence,
    sister: run.rescue,
    heal: completed === 15,
    dawn: run.rescue && run.pump && completed === 15,
    true: chronicleExit(),
  };
  saveShift(true);
  let actions = Object.keys(open)
    .filter((k) => open[k])
    .reverse()
    .map((k) => [
      endings[k][1],
      () => {
        earn(k);
        if (!run.deaths) earn("clean");
        if (
          Object.keys(endings)
            .slice(0, 5)
            .every((e) => saved.has(e))
        )
          earn("all");
        beginFilm(k);
      },
    ]);
  sheet(
    "GERBANG SELATAN",
    "Siapa yang pulang?",
    "<p>" +
      actions.length +
      " dari " +
      Object.keys(endings).length +
      " pilihan terbuka. Pilihanmu mengakhiri shift. Kamu masih bisa kembali untuk menyelesaikan misi di Buku.</p>",
    [...actions, ["KEMBALI", resume]],
  );
}
// Each shot contains start/end camera positions, target and subtitle.
const shots = {
  call: [
    -96,
    1.22,
    -150,
    -100,
    1.7,
    -155,
    -100,
    1.52,
    -159,
    "02.00  /  Panggilan masuk dari gerbang selatan.",
  ],
  face: [
    -100,
    1.6,
    -149,
    -100,
    2,
    -154,
    -100,
    2,
    -156,
    "“Dik? Kenapa kau belum pulang?”",
  ],
  tower: [
    -68,
    4,
    -118,
    -75,
    2,
    -126,
    -78,
    6,
    -138,
    "01.56  /  Sinyal masuk dari menara barat.",
  ],
  hall: [
    -10,
    1.3,
    -80,
    -4,
    1.65,
    -80,
    0,
    1.4,
    -78.7,
    "“Dik, jangan percaya nama di pintu kandang.”",
  ],
  gate: [
    -4,
    1,
    54,
    0,
    1.7,
    59,
    0,
    3,
    66,
    "“Dik, foto tiga kalung. Cari aku di radio.”  — Ratri",
  ],
  depot: [
    5,
    1.65,
    -143.6,
    5,
    1.65,
    -143.6,
    5,
    1.6,
    -148,
    "Ratri mengangguk. Yang lain menggeleng.",
  ],
  train: [
    18,
    1,
    -144,
    29,
    2,
    -146,
    28,
    2.4,
    -153,
    "Kereta terakhir berangkat tanpa masinis.",
  ],
  water: [
    68,
    2,
    -124,
    76,
    4,
    -129,
    78,
    4,
    -141,
    "Pipa tua itu bergetar. Lalu terdengar napas.",
  ],
  return: [
    -78,
    2,
    -124,
    -76,
    3,
    -129,
    -78,
    2,
    -134,
    "Satu nama dipanggil. Lima belas suara menjawab.",
  ],
  stag: [
    0,
    1.35,
    55,
    0,
    1.65,
    60,
    0,
    2,
    64,
    "Di belakangmu, ada yang ikut keluar.",
  ],
  empty: [
    0,
    1.6,
    59,
    0,
    2.15,
    63,
    0,
    2.3,
    69,
    "05.12  /  Shift terakhir berakhir.",
  ],
};
const cuts = {
  relay: ["call", "face"],
  intro: ["tower", "hall", "gate"],
  escape: ["stag"],
  proof: ["hall", "tower"],
  sister: ["train"],
  heal: ["water", "empty"],
  dawn: ["return", "train", "empty"],
  depot: ["depot"],
};
let film;
let doubles = [];
function makeDoubles() {
  return [0, 1, 2].map(() => {
    let o = lurker.clone();
    o.visible = false;
    scene.add(o);
    return o;
  });
}
function beginFilm(id) {
  keeperEffects(clock, true);
  tanksFrame(0, true);
  wildlifeFrame(0, true);
  splash17.visible = false;
  adaptView(true);
  keeperBody.visible = false;
  hideEcho();
  dreadClear();
  clearWeathering();
  chronicleRender(clock, true);
  page("film", "", []);
  if (config.voice && !muted) ambience.begin();
  $("screen").hidden = $("sound").hidden = true;
  $("film").hidden = false;
  film = { id, t: 0, last: -1 };
  if (id === "depot" && !doubles.length) doubles = makeDoubles();
  $("decide").innerHTML = "";
  function option(text, fn) {
    let el = document.createElement("button");
    el.textContent = text;
    el.onclick = fn;
    $("decide").append(el);
  }
  if (id === "depot")
    ["Kiri", "Tengah", "Kanan"].forEach((v, i) =>
      option(v, () => {
        let right = i === run.sister;
        skipFilm();
        if (right) {
          run.rescue = true;
          earn("rescue");
          effect(gateFX);
          notify("Ratri naik kereta. Ada tulisan di tiketnya. Cek Catatan.", 6);
        } else {
          fright(1, 0.82);
          run.sister = (run.sister + 1 + Math.floor(Math.random() * 2)) % 3;
          notify("Itu tiruan! Posisi mereka berubah. Amati lagi.");
        }
      }),
    );
  option(id === "depot" ? "Batal" : "Lewati  ›", skipFilm);
  lament.volume = 0.43;
  score.volume = 0;
  play(lament);
  effect(id === "intro" || id === "depot" ? radioFX : gateFX);
  $("shade").style.cssText = "background:transparent;box-shadow:none";
  instrument.visible =
    haze.visible =
    rimLight.visible =
    warning.visible =
      false;
  moveMonsters(clock, true);
  drawPens(clock, true);
  filmTick(0);
}
function skipFilm() {
  if (mode !== "film") return;
  ambience.stopVoice();
  if (skipCampaignFilm()) return;
  chronicleFilm("", 0);
  gateScene(0, 0);
  hideEcho();
  $("film").hidden = true;
  doubles.forEach((o) => (o.visible = false));
  torch.color.setHex(0xffedd0);
  if (film.id === "intro" || film.id === "depot") {
    grace = 8;
    resume();
    return;
  }
  playingShift = false;
  if (campaignEnd(film.id)) return;
  let [title, , body] = endings[film.id];
  sheet(
    "AKHIR " +
      (Object.keys(endings).indexOf(film.id) + 1) +
      " / " +
      Object.keys(endings).length,
    title,
    "<p>" +
      body +
      "</p><p>" +
      completed +
      " kandang · " +
      run.photos.size +
      " foto · " +
      run.deaths +
      " kematian · " +
      Math.floor(time / 60) +
      "m " +
      Math.floor(time % 60) +
      "s</p>",
    [
      ["MAIN LAGI", () => newShift(fieldMode)],
      ["PRESTASI", () => journal(2, true)],
      ["MENU UTAMA", home],
    ],
    home,
  );
}
function filmTick(dt) {
  let { id } = film;
  film.t += dt;
  const lengthOf = (name) =>
    config.voice && !muted && ratriClips[name]
      ? Math.max(3.6, ratriClips[name].length + 0.45)
      : 3.6;
  let index = 0,
    elapsed = film.t,
    name = cuts[id][index];
  while (id !== "depot" && name && elapsed >= lengthOf(name)) {
    elapsed -= lengthOf(name);
    name = cuts[id][++index];
  }
  if (!name) return skipFilm();
  let a = shots[name],
    u = reduce ? 0.5 : (elapsed / lengthOf(name)) % 1;
  if (film.last !== index) {
    film.last = index;
    ambience.speak(name);
    lament.volume = ambience.speaking() ? 0.1 : 0.43;
    $("reel").textContent =
      "KALANG   /   017     •     " +
      (id === "intro" ? "REKAMAN" : id === "depot" ? "PERON 03" : "EPILOG") +
      "   0" +
      (index + 1);
    $("sub").textContent = a[9];
    if (name === "face") effect(radioFX);
    if (name === "empty") effect(gateFX);
  }
  let at = (i) => a[i] + (a[i + 3] - a[i]) * u;
  cam.position.set(at(0), at(1), at(2));
  if (name === "depot") cam.position.z += Math.max(0, 3.2 / cam.aspect - 4);
  cam.lookAt(a[6], a[7], a[8]);
  beast.body.visible = name === "stag";
  if (beast.body.visible) {
    beast.body.position.set(0, 0, 64);
    beast.body.rotation.y = pi;
    beast.head.rotation.z = 0.3 * Math.sin(clock * 2);
  }
  if (name === "depot")
    doubles.forEach((o, i) => {
      o.visible = true;
      o.position.set(5 + (i - 1) * 1.55, 0, -148);
      let wave = Math.sin(film.t * 4) * 0.66;
      o.children[0].rotation.set(
        i === run.sister ? wave : 0,
        i === run.sister ? 0 : wave,
        0,
      );
      o.rotation.set(
        i === run.sister ? 0.12 * (wave + 0.66) : 0,
        i === run.sister ? 0 : wave * 0.44,
        0,
      );
    });
  if (name === "face") poseWitness({ x: -100, z: -156 }, clock, 2, u < 0.78);
  else if (witness) witness.root.visible = false;
  torch.intensity = name === "depot" ? 105 : 86;
  torch.color.setHex(id === "dawn" ? 0xffbf80 : 0xbbdeff);
  ash.position.copy(cam.position);
  scene.fog.density = 0.034;
  illuminate(cam.position);
  weather(clock, true);
  if (name === "empty") {
    let t = u * u * (3 - 2 * u);
    gateScene(reduce ? 1 : t, t * (id === "dawn" ? 1 : 0.62));
  }
  chronicleFilm(name, u);
  campaignFilm(name, u);
  if (mode === "film") {
    dispatchFrame(clock, true);
    livingFrame(clock, true);
    instinctsFrame(clock, true);
  }
  renderer.render(scene, cam);
}

// Bypass has a hard limit. All target pressures are reachable from zero.
function pressurePanel(value = 0, overload = false) {
  const goal = (run.pressure ??= 4 + Math.floor(Math.random() * 5));
  if (value === goal) {
    run.pump = true;
    earn("pump");
    resume();
    grace = 6;
    effect(gateFX);
    notify("Penawar siap. Amankan semua kandang dan temukan Ratri.", 6);
    return;
  }
  sheet(
    "POMPA / 02",
    "Tekanan balik",
    "<p>Capai <b>" +
      goal +
      ' bar</b> agar penawar bisa masuk. Di atas 9 bar, katup pengaman mengosongkan tangki.</p><div class="gauge">' +
      Array.from(
        { length: 9 },
        (_, i) =>
          '<i class="' +
          (i < value ? "fill " : "") +
          (i + 1 === goal ? "goal" : "") +
          '"></i>',
      ).join("") +
      "</div><p>" +
      (overload ? "Tekanan berlebih. Tangki dikuras. " : "") +
      value +
      " / 9 bar</p>",
    [
      ["+3 BAR", () => pressurePanel(value > 6 ? 0 : value + 3, value > 6)],
      ["−2 BAR", () => pressurePanel(Math.max(0, value - 2))],
      ["KEMBALI", resume],
    ],
  );
}
