"use strict";
// All routes share the authored park. Only the current slot owns its story,
// patrol seed, visited anchors and optional Night 0 branch.
const chapters = [
  [
    "PROLOG",
    "The Last Visitor",
    "Di bawah jam besar Ratri menyelipkan dua karcis ke tanganmu. Hari masih terang. Dari arah kandang rusa ada bau kabel terbakar.",
    [-4, 2, 58, -2, 1.5, 61, 0, 3.8, 67],
    "“Dik, kita pengunjung terakhir. Simpan karcis ini.”",
  ],
  [
    "MALAM 1",
    "Closing Time",
    "Lampu padam. Radio menyiarkan perintah penutupan. Masuk melalui pintu hijau, bidik mutan dengan UV dan aktifkan terminal.",
    [-6, 2, 58, -5, 1.6, 56, -5, 1.8, 43],
    "Lima belas suara menjawab panggilan penutupan.",
  ],
  [
    "MALAM 2",
    "Feeding Time",
    "Dua kandang pakan terbuka. Bau darah menarik kawanan ke jalan. Cari peti pakan dan pilih siapa yang mendapat bagian.",
    [-52, 1.4, 20, -46, 2, 20, -40, 2, 14],
    "Satu kantong tersisa untuk dua kandang.",
  ],
  [
    "MALAM 3",
    "Missing Children",
    "Dua gelang kuning ditemukan di lorong timur. Ikuti jejak rombongan sekolah yang hilang setelah kunjungan terakhir.",
    [133, 1.7, -120, 141, 1.6, -121, 157, 2, -138],
    "Daftar hadir mencatat satu nama dua kali.",
  ],
  [
    "MALAM 4",
    "The Experiment",
    "Kunci rumah dinas membuka ruang percobaan. Ambil rekaman Ratri di laboratorium. Dengarkan sampai akhir.",
    [35, 2, -187, 35, 1.5, -193, 35, 2, -205],
    "“Tolong jangan bacakan nama pasien ini.”",
  ],
  [
    "MALAM 5",
    "Blackout",
    "Sekering di utara terbakar. Pulihkan tiga sambungan darurat. Setiap sambungan akan mengisi sebagian daya senter.",
    [-70, 4, -120, -76, 2, -127, -78, 4, -139],
    "Listrik putus. Sekarang hanya senter yang tersisa.",
  ],
  [
    "MALAM 6",
    "The Other Keeper",
    "Temukan tiga pita tugas, aktifkan enam relai dan ambil kartu Karantina. Temui Operator di timur lab. Setiap salinan punya ingatanmu.",
    [6, 1.7, -233, 6, 2.1, -239, 6, 1.4, -251],
    "“Kalau kau 017, siapa yang memakai seragammu?”",
  ],
  [
    "MALAM 7",
    "Extinction",
    "Bawa kartu ke gerbang selatan atau cari jalan ke Sektor Nol. Pilih siapa yang akan mengingat malam ini.",
    [0, 1.6, -8, 0.6, 1.3, -5, 1.5, 1.4, 0],
    "Di balik kartu tertulis izin pemusnahan.",
  ],
  [
    "MALAM 0",
    "Before Everything",
    "Sebelum api pertama, Ratri menyimpan dua benda milikmu di Sektor Nol. Satukan sebelum kembali ke gerbang.",
    [225, 2, -55, 225, 1.6, -52, 225, 1.6, -42],
    "Ada tanggal yang dicoret di balik karcis.",
  ],
];
chapters.forEach((row, i) => {
  const key = "chapter" + i;
  shots[key] = [...row[3], row[4]];
  cuts[key] = [key];
  badges[key] = [row[1], "Tuntaskan " + row[0].toLowerCase() + " dalam Cerita"];
});
Object.assign(badges, {
  routeRandom: ["Peta tanpa legenda", "Tamatkan Random World"],
  routeDaily: ["Hari ini di Kalang", "Tamatkan Daily"],
  routePermadeath: ["Tanpa jaring", "Tamatkan Permadeath"],
  routeSpeedrun: ["Kejar bel", "Selesaikan Speedrun"],
  routeEndless: ["Piket rangkap", "Lewati tiga gelombang Endless"],
  routeSix: ["Belum fajar", "Lewati enam gelombang Endless"],
  routeS: ["Nilai sempurna", "Raih peringkat S"],
  routeThree: ["Tiga nasib", "Tamatkan tiga mode berbeda"],
  routePhotos: ["Jejak rombongan", "Temukan kedua gelang kuning"],
  routeWarm: ["Makan malam", "Beri pakan satwa yang terluka"],
  routeFreeze: ["Satu jatah", "Simpan persediaan untuk korban"],
  routeDawn: ["Sebelum api", "Bawa kedua karcis waktu ke gerbang"],
  routeFirst: ["Nomor antrean", "Selesaikan putaran tanpa menggunakan perban"],
  routeTwo: ["Saksi bisu", "Tuntaskan satu shift tanpa memakai UV"],
});
const nightStops = [
  [
    [-5, 58, "Karcis terakhir"],
    [-20, 39, "Pagar rusa"],
    [-20, 20, "Bel kebakaran"],
  ],
  [],
  [
    [-38, 20, "Peti pakan"],
    [-53, -20, "Palung kosong"],
  ],
  [
    [169, -122, "Gelang pertama"],
    [231, -120, "Gelang kuning"],
  ],
  [],
  [
    [-69, -129, "Sekering barat"],
    [8, -133, "Sekering peron"],
    [72, -129, "Sekering pompa"],
  ],
  [],
  [],
  [
    [218, -50, "Karcis Ratri"],
    [232, -50, "Karcis 017"],
  ],
].map((list) => list.map(([x, z, label]) => ({ x, z, label })));
let gallery = null,
  replayClip = false,
  runWall = null,
  storyMarker = null,
  storySign,
  storySignLabel,
  storyGlow,
  barricadeRig = null;
const marks = readLocal("kalang.scores.v2") || {};
function keepScore() {
  try {
    localStorage.setItem("kalang.scores.v2", JSON.stringify(marks));
  } catch {}
}

function campaignStart() {
  const en = config.lang === "en";
  const key = mobile ? (en ? "ACT" : "AKSI") : "E";
  sheet(
    en
      ? "STORY / SLOT " + (currentSlot + 1)
      : "MODE CERITA / SLOT " + (currentSlot + 1),
    "The Last Visitor",
    "<p>" +
      (en
        ? "Your sister Ratri vanished in the zoo fire. Her voice is back on the radio. Retrace your last visit together and find a way out."
        : "Kakakmu, Ratri, hilang saat kebakaran di Kalang. Kini suaranya terdengar lagi di radio. Telusuri kunjungan terakhir kalian dan cari jalan keluar.") +
      "</p>" +
      '<div class="line"><strong>' +
      (en ? "PROLOGUE · FIRST MOVE" : "PROLOG · LANGKAH PERTAMA") +
      "</strong>" +
      (en
        ? "Walk 4 m straight ahead to the gold ticket sign. Press "
        : "Jalan lurus 4 m ke papan karcis berwarna emas. Tekan ") +
      "<b>" +
      key +
      "</b>" +
      (en ? " when close." : " saat dekat.") +
      "</div>" +
      "<p>" +
      (en
        ? "Prologue · 7 nights · 1 hidden chapter. Review your next steps in Book → Chapters."
        : "Prolog · 7 malam · 1 bab rahasia. Buka Buku → Bab untuk meninjau langkah berikutnya.") +
      "</p>",
    [
      [en ? "START STORY" : "MULAI CERITA", () => newShift("campaign")],
      [en ? "BACK" : "KEMBALI", home],
    ],
    home,
  );
}

function modeName(m) {
  return (
    {
      campaign: "Cerita",
      daily: "Daily",
      random: "Random World",
      speedrun: "Speedrun",
      permadeath: "Permadeath",
      endless: "Endless",
      plus: "New Game +",
      nightmare: "Nightmare",
      classic: "Klasik",
      technician: "Teknisi",
    }[m] || "Ekspedisi"
  );
}
function campaignIntro() {
  return run.route.mode === "campaign" ? "chapter0" : "intro";
}
function dateSeed() {
  return new Date().toISOString().slice(0, 10);
}
function routePlan(seed) {
  let n = seed >>> 0;
  function pick(list) {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0;
    return list.splice(n % list.length, 1)[0];
  }
  let pool = [...pens.keys()],
    targets = Array.from({ length: 3 }, () => pick(pool));
  let cells = [
    [-60, 4],
    [-20, -6],
    [20, 7],
    [60, 3],
    [-60, -41],
    [20, -45],
    [60, -35],
    [-20, -57],
    [60, -69],
    [-60, -75],
  ];
  let walls = Array.from({ length: 6 }, () => {
    let [x, z] = pick(cells);
    return { x: x + pick([-1.1, 1.1]), z };
  });
  return { targets, walls };
}
function campaignReset(retry, data) {
  if (runWall) {
    scene.remove(runWall);
    runWall = null;
  }
  if (storyMarker) storyMarker.visible = false;
  if (!run.route) {
    const today = dateSeed(),
      seed =
        fieldMode === "daily"
          ? Number(today.replaceAll("-", ""))
          : Math.floor(Math.random() * 1e8);
    let plan = routePlan(seed);
    // Story follows a fixed tape trail from the pump back to quarantine.
    if (fieldMode === "campaign" && !retry && !data)
      run.archive.targets = [18, 10, 5];
    run.route = {
      mode: fieldMode,
      seed,
      today,
      chapter: 0,
      step: 0,
      choices: [],
      wave: 0,
      targets: plan.targets,
      started: false,
      lap: 0,
      spent: 0,
    };
  }
  const q = run.route;
  fieldMode = q.mode;
  if (data || retry) {
    q.spent = q.lap;
    q.liveSince = 0;
  }
  if (q.mode === "random" || q.mode === "daily") {
    q.walls = routePlan(q.seed).walls;
    buildDetours(q.walls);
    corridorOpen = undefined;
  } else corridorOpen = undefined;

  if (q.mode === "campaign" && q.chapter === 0) grace = 1e5;
  if (data && campaignSolid(p.x, p.z)) p = { x: -5, z: 62 };
}
function campaignSolid(x, z) {
  if (!runWall || !run?.route?.walls) return false;
  return run.route.walls.some(
    (w) => Math.abs(x - w.x) < 2.4 && Math.abs(z - w.z) < 0.73,
  );
}
function buildDetours(walls) {
  if (!barricadeRig) {
    barricadeRig = new T.Group();
    for (let x of [-1.66, 1.66])
      box(0x633628, x, 0.82, 0, 0.2, 1.6, 0.24, 0, 0, 0, barricadeRig);
    for (let i = -6; i <= 6; i++)
      box(
        i % 2 ? 0xd78d35 : 0x333233,
        i * 0.32,
        0.93,
        0,
        0.31,
        0.67,
        0.25,
        0,
        0,
        -0.15,
        barricadeRig,
      );
    compact(barricadeRig);
  }
  runWall = groupIn(scene);
  for (let w of walls) {
    let o = barricadeRig.clone();
    runWall.add(o);
    o.position.set(w.x, 0, w.z);
  }
}
const stopNames = new Map(
  nightStops
    .flat()
    .map((spot, i) => [
      spot,
      [
        "Last ticket",
        "Deer fence",
        "Fire alarm",
        "Feed crate",
        "Empty trough",
        "First wristband",
        "Yellow wristband",
        "West fuse",
        "Platform fuse",
        "Pump fuse",
        "Ratri ticket",
        "017 ticket",
      ][i],
    ]),
);
function stopLabel(spot) {
  return config.lang === "en" ? stopNames.get(spot) : spot.label;
}
function chapterLabel(i) {
  return config.lang === "en"
    ? i === 0
      ? "PROLOGUE"
      : "NIGHT " + (i === 8 ? 0 : i)
    : chapters[i][0];
}
function missionStop() {
  return nightStops[run.route.chapter]?.[run.route.step];
}
function routePen(list) {
  let target = closest(list.map((id) => pens.get(id)).filter((b) => !b.done));
  if (!target) return null;
  if (target === enclosure) return [target, "Terminal"];
  return [
    { x: target.x - 5, z: target.z + 17 * (p.z > target.z ? 1 : -1) },
    "Pintu " + names[target.id],
  ];
}
function campaignGoal() {
  const q = run?.route;
  if (!q || bossActive() || !["main", "route"].includes(run.pin)) return null;
  if (["endless", "daily", "random"].includes(q.mode))
    return routePen(q.targets);
  if (q.mode !== "campaign") return null;
  if (q.chapter === 7)
    return q.eastTrail
      ? frontierObjective()
      : [exit, config.lang === "en" ? "South gate" : "Gerbang selatan"];
  if (q.chapter === 8 && q.step >= 2)
    return [exit, config.lang === "en" ? "South gate" : "Gerbang selatan"];
  let spot = missionStop();
  if (spot) return [spot, stopLabel(spot)];
  if (q.chapter === 4) {
    if (!run.labKey && !run.labOpen) return [{ x: 35, z: -211 }, "Kunci lab"];
    if (!run.labOpen) return [{ x: -31, z: -243 }, "Pintu lab"];
    return [keeperTapes[28], "Kaset 29"];
  }
  if (q.chapter === 6) {
    const id = run.archive.targets.find((i) => !run.archive.tapes.includes(i));
    if (id !== undefined) return [keeperTapes[id], "Pita " + tapeNo(id)];
    if (hasPass) return [keepers[0], "Operator"];
  }
  return null;
}

// Keep scene briefings, the chapter book, and the live guide on the same facts.
// Step completion comes from world state, including work done ahead of schedule.
function campaignSteps() {
  const q = run?.route;
  if (q?.mode !== "campaign") return [];
  const en = config.lang === "en",
    rows = [];
  const add = (done, id, eng) =>
    rows.push({ done: !!done, text: en ? eng : id });
  const gate = () => add(false, "Buka gerbang selatan", "Open the south gate");
  const spots = nightStops[q.chapter];
  if (spots.length) {
    const verbs = {
      0: [
        ["Ambil", "Take"],
        ["Periksa", "Check"],
        ["Bunyikan", "Ring"],
      ],
      2: [
        ["Buka", "Open"],
        ["Bawa pakan ke", "Deliver feed to"],
      ],
      3: [["Ambil", "Collect"]],
      5: [["Perbaiki", "Repair"]],
      8: [["Ambil", "Take"]],
    }[q.chapter];
    spots.forEach((s, i) => {
      const [id, eng] = verbs[i] || verbs[0];
      add(
        i < q.step,
        id + " " + s.label.toLowerCase().replace("ratri", "Ratri"),
        eng + " " + stopNames.get(s).toLowerCase().replace("ratri", "Ratri"),
      );
    });
    if (q.chapter === 8) gate();
  } else if (q.chapter === 1) {
    add(completed >= 1, "Amankan satu kandang", "Secure one enclosure");
  } else if (q.chapter === 4) {
    add(
      run.labKey || run.labOpen,
      "Ambil kunci di Rumah Dinas",
      "Get the key at the ranger’s house",
    );
    add(run.labOpen, "Buka lab di utara", "Unlock the northern lab");
    add(
      run.archive.tapes.includes(28),
      "Ambil pita 29 di dalam lab",
      "Take tape 29 inside the lab",
    );
  } else if (q.chapter === 6) {
    const a = run.archive;
    for (const id of a.targets) {
      const no = tapeNo(id);
      add(
        a.tapes.includes(id),
        "Ambil pita " + no + " · " + keeperTapes[id].title,
        "Collect tape " + no + " · " + keeperTapes[id].title,
      );
    }
    add(
      count() === 6,
      "Amankan kandang · " + count() + "/6",
      "Secure enclosures · " + count() + "/6",
    );
    add(hasPass, "Ambil kartu di Karantina", "Take the card in Quarantine");
    add(
      chronicleExit(),
      "Hadapi Operator di timur lab",
      "Face the Operator east of the lab",
    );
  } else if (q.chapter === 7) {
    if (q.eastTrail) {
      const done = run.frontier.done;
      const n = done.filter((i) => i < 9).length;
      add(
        n === 9,
        "Selesaikan sektor timur · " + n + "/9",
        "Clear the east wing · " + n + "/9",
      );
      add(
        done.includes(9),
        "Periksa identitas di Sektor 0",
        "Check your ID in Sector 0",
      );
    } else gate();
  }
  return rows;
}
function chapterChecklist() {
  const en = config.lang === "en",
    steps = campaignSteps(),
    active = steps.find((s) => !s.done);
  const items = steps.map((s) =>
    s === active
      ? '<b style="color:#ffce86">◆ ' + s.text + "</b>"
      : s.done
        ? '<span style="color:#95d7bc">✓ ' + s.text + "</span>"
        : "○ " + s.text,
  );
  return (
    '<div class="line"><strong>' +
    (en ? "OBJECTIVES" : "SASARAN") +
    " · " +
    steps.filter((s) => s.done).length +
    "/" +
    steps.length +
    "</strong>" +
    items.join("<br>") +
    "</div>"
  );
}
function followChapter(east) {
  const q = run.route;
  if (q.chapter === 7) q.eastTrail = east;
  run.pin = "main";

  saveShift(true);
  resume();
  const next = campaignSteps().find((s) => !s.done);
  if (next) notify(chapterLabel(q.chapter) + " · " + next.text, 4);
}
function chapterButtons(brief) {
  const en = config.lang === "en",
    q = run.route;
  if (q.chapter !== 7)
    return [
      [
        brief
          ? en
            ? "CONTINUE"
            : "LANJUTKAN"
          : en
            ? "TRACK CHAPTER"
            : "LACAK BAB",
        () => followChapter(false),
      ],
    ];
  const south = [
    en ? "SOUTH GATE" : "GERBANG SELATAN",
    () => followChapter(false),
  ];
  const east = [
    en ? "SECTOR 0 TRAIL" : "JALUR SEKTOR 0",
    () => followChapter(true),
  ];
  return q.eastTrail ? [east, south] : [south, east];
}
function campaignJournal() {
  const q = run.route;
  if (q.mode === "campaign") {
    const en = config.lang === "en";
    const links = chapterButtons(false);
    links.push([en ? "BACK" : "KEMBALI", () => journal()]);
    const history = chapters
      .slice(0, q.chapter + 1)
      .map(
        (row, i) =>
          (i < q.chapter ? "✓ " : "◆ ") + chapterLabel(i) + " · " + row[1],
      )
      .join("<br>");
    sheet(
      chapterLabel(q.chapter),
      chapters[q.chapter][1],
      chapterChecklist() +
        "<p>" +
        chapterNote(q.chapter) +
        "</p>" +
        "<details><summary>" +
        (en ? "Chapter history" : "Riwayat bab") +
        "</summary><p>" +
        history +
        "</p></details>",
      links,
      () => journal(),
    );
    return;
  }

  let msg =
    modeName(q.mode) +
    " · " +
    Math.floor(time / 60) +
    " menit · " +
    run.deaths +
    " kematian";
  msg += reportLosses(q);
  if (["daily", "endless", "random"].includes(q.mode))
    msg +=
      "<br>" +
      q.targets
        .map((id) => (pens.get(id).done ? "✓ " : "○ ") + names[id])
        .join(" · ");
  else
    msg +=
      "<br>Amankan enam relai, ambil kartu di Karantina dan kembali ke gerbang.";
  sheet(
    "BUKU PIKET",
    "Rute aktif",
    "<p>" + msg + "</p>",
    [
      [
        "LACAK RUTE",
        () => {
          run.pin = "main";
          resume();
        },
      ],
      ["KEMBALI", () => journal()],
    ],
    () => journal(),
  );
}
function chapterOpen(i) {
  const q = run.route;
  earn("chapter" + q.chapter);
  q.chapter = i;
  q.step = 0;
  run.pin = "main";
  grace = 8;
  stamina = 100;
  cool = 0;
  if (i === 2 && count() && active) {
    spawn(29);
    grace = 5;
  }
  if (i === 5) {
    run.bag.cell = Math.min(run.bag.cell, 32);
    run.bag.lit = false;
  }
  if (i === 6) {
    run.bag.lit = true;
    run.bag.cell = Math.max(50, run.bag.cell);
  }
  saveShift(true);
  rememberChapter();
  beginFilm("chapter" + i);
}

function chapterNote(i) {
  const en = config.lang === "en";
  const action = mobile ? (en ? "ACT" : "AKSI") : "E";
  const uv = mobile ? "UV" : en ? "Space" : "Spasi";
  const note = [
    [
      "Ikuti papan emas. Tekan " +
        action +
        " saat dekat. Bel di ujung jalur akan mengakhiri kunjungan ini.",
      "Follow the gold signs. Press " +
        action +
        " nearby. The alarm ends this visit.",
    ],
    [
      "Masuk lewat pintu hijau. Bidik mutan dengan " +
        uv +
        ", tekan " +
        action +
        " di terminal kuning lalu pecahkan teka-tekinya.",
      "Use a green gate. Stun the mutant with " +
        uv +
        ", press " +
        action +
        " at the yellow terminal and solve its puzzle.",
    ],
    [
      "Cari peti di barat. Di palung, pilih siapa yang akan kau bantu.",
      "Find the western crate. At the trough, decide who gets your help.",
    ],
    [
      "Lewati gerbang timur. Periksa kedua gelang dengan " + action + ".",
      "Pass through the east gate. Inspect both wristbands with " +
        action +
        ".",
    ],
    [
      "Susuri jalan di utara rel. Buka pintu lab dengan " + action + ".",
      "Follow the road north of the tracks. Use " +
        action +
        " to open the lab.",
    ],
    [
      "Mulai dari barat lalu ikuti jalur ke timur. Tekan " +
        action +
        " di tiap sekering untuk mengisi daya senter.",
      "Begin in the west and work east. Press " +
        action +
        " at each fuse to recharge your torch.",
    ],
    [
      "Setiap terminal kandang mengaktifkan satu relai, termasuk yang sudah selesai. Masuk Karantina dari utara atau selatan.",
      "Each enclosure terminal restores one relay. Earlier ones count. Enter Quarantine from the north or south.",
    ],
    [
      "Gerbang selatan membawamu ke pilihan akhir. Jalur tambahan di timur melewati sembilan lokasi sebelum Sektor 0. Ganti tujuan di Buku → Bab.",
      "The south gate leads to the ending choice. The optional eastern trail takes you through nine sites to Sector 0. Switch in Book → Chapters.",
    ],
    [
      "Cari dua papan emas di Sektor 0, lalu bawa kedua karcis ke gerbang selatan.",
      "Find two gold signs in Sector 0 and take both tickets to the south gate.",
    ],
  ];
  return note[i][en ? 1 : 0];
}
function routeBrief() {
  const q = run.route,
    i = q.chapter,
    en = config.lang === "en";
  const lead = en
    ? [
        "Ratri hands you two tickets. You smell burning wire by the deer fence.",
        "The alarm cuts off. The park is dark and Ratri is missing. One terminal can bring her radio back.",
        "The radio picks up a cry from the west. There is only one ration left.",
        q.choices[0] === "satwa"
          ? "The deer is eating again. Two school wristbands hang on the eastern fence."
          : "The keeper points east. Two school wristbands hang on the fence.",
        "The same name is on both bands. Ratri’s last recording is locked in the lab.",
        "The tape goes quiet. Three blown fuses have cut power to the park.",
        "A voice on the radio knows your name. Three tapes can lead you to its source.",
        "The Operator falls silent. Your card opens the gate, but there’s still one missing night.",
        "The park is bright again. Ratri left two tickets here before the fire.",
      ]
    : [
        "Di bawah jam besar, Ratri menyelipkan dua karcis ke tanganmu. Dari pagar rusa tercium bau kabel terbakar.",
        "Bel mendadak senyap. Saat lampu padam, Ratri menghilang. Satu terminal bisa menghidupkan kembali radionya.",
        "Radio menangkap suara minta tolong dari barat. Tinggal satu kantong pakan.",
        q.choices[0] === "satwa"
          ? "Rusa itu mulai makan. Di pagar timur tergantung dua gelang anak sekolah."
          : "Petugas yang kau bantu menunjuk ke timur. Dua gelang anak sekolah tergantung di pagar.",
        "Nama yang sama tertulis di kedua gelang. Rekaman terakhir Ratri terkunci di laboratorium.",
        "Pita berhenti berputar. Tiga sekering terbakar dan seluruh taman gelap.",
        "Suara di radio tahu namamu. Tiga pita menyimpan petunjuk menuju sumber siaran.",
        "Operator terdiam. Kartumu bisa membuka gerbang, tapi masih ada satu malam yang hilang.",
        "Taman kembali terang. Sebelum kebakaran, Ratri menyimpan dua karcis di sini.",
      ];
  grace = 10;
  const previous =
    i > 0
      ? "✓ " + chapterLabel(i - 1) + (en ? " COMPLETE · " : " SELESAI · ")
      : "";
  sheet(
    previous + chapterLabel(i),
    chapters[i][1],
    "<p>" +
      lead[i] +
      "</p>" +
      (i === 7 ? "" : chapterChecklist()) +
      "<p>" +
      chapterNote(i) +
      "</p>",
    chapterButtons(true),
  );
}

function campaignAct() {
  const q = run?.route;
  if (q?.mode !== "campaign" || bossActive() || inRide() || hidden)
    return false;
  const spot = missionStop();
  if (!spot || distance(spot, p) > 2.9) return false;
  animateHand();
  sfx("click", 0.32);
  q.step++;
  if (q.chapter === 0) {
    if (q.step === 3) chapterOpen(1);
    else
      notify(
        q.step === 1
          ? "Dua karcis, satu untukmu. Temui Ratri di pagar rusa."
          : "Asap dari rumah pompa. Tekan bel merah di persimpangan!",
        5,
      );
  } else if (q.chapter === 2) {
    if (q.step === 1) notify("Peti terbuka. Bawa ransum ke palung.", 4);
    else {
      q.step = 1;
      const decide = (feed) => {
        q.choices[0] = feed ? "satwa" : "korban";
        // The next relay releases the stalker attracted by this ration.
        if (count() < 6) spawnOrder[count()] = feed ? 1 : 2;
        if (feed) {
          earn("routeWarm");
          run.bag.flares += 2;
        } else {
          earn("routeFreeze");
          run.bag.bandages += 2;
        }
        chapterOpen(3);
      };
      sheet(
        "PILIHAN / 01",
        "Satu kantong tersisa",
        "<p>Di balik pagar, rusa kecil menggigil. Ada petugas terjebak di timur. Jika kau merawat rusa, penjaga meninggalkan dua suar. Jika kau membantu petugas, ia membagikan dua perban. Bau pakan mengundang Si Perayap. Suara petugas memanggil Ibu Kabut.</p>",
        [
          ["RAWAT SATWA", () => decide(true)],
          ["BANTU PETUGAS", () => decide(false)],
        ],
        resume,
      );
    }
  } else if (q.chapter === 3) {
    if (q.step === 1)
      notify("Tulisan di balik gelang. “Cari temanku di sisi timur.”", 5);
    else {
      earn("routePhotos");
      chapterOpen(4);
    }
  } else if (q.chapter === 5) {
    run.bag.cell = Math.min(100, run.bag.cell + 23);
    if (q.step === 3) chapterOpen(6);
    else notify("Sambungan pulih. Daya senter bertambah.", 4);
  } else if (q.chapter === 8) {
    if (q.step === 2) {
      earn("chapter8");

      notify("Kedua karcis sudah menyatu. Bawa ke gerbang selatan.", 6);
    } else
      notify(
        "Satu karcis lagi. Tanggal pada karcis ini adalah hari ulang tahunmu.",
        5,
      );
  }
  saveShift(true);
  return true;
}

function campaignTask(text, dist) {
  const q = run?.route;
  if (!q || hidden || enclosure || bossActive() || inRide() || dist < 14)
    return text;
  const en = config.lang === "en";
  if (["random", "daily", "endless"].includes(q.mode)) {
    const left = q.targets.filter((id) => !pens.get(id).done).length;
    return left
      ? "<b>" +
          (3 - left) +
          " / 3</b> " +
          (en
            ? "TARGET PENS<br>FOLLOW GOLD MARKS"
            : "KANDANG SASARAN<br>IKUTI TANDA EMAS")
      : text;
  }
  if (q.mode !== "campaign") return text;
  const i = q.chapter;
  if (i === 1 || (i === 6 && !hasPass && tuned())) return text;
  const chapter = chapterLabel(i);
  const titles = en
    ? [
        "FOLLOW GOLD SIGNS",
        "",
        "DELIVER FEED",
        "TRACE WRISTBANDS",
        "FIND TAPE 29",
        "RESTORE POWER",
        tuned() ? "FACE THE OPERATOR" : "COLLECT 3 TAPES",
        "EAST OR SOUTH GATE",
        q.step < 2 ? "JOIN BOTH TICKETS" : "SOUTH GATE",
      ]
    : [
        "IKUTI TANDA EMAS",
        "",
        "KIRIM PAKAN",
        "LACAK GELANG",
        "CARI KASET 29",
        "PULIHKAN LISTRIK",
        tuned() ? "TEMUI OPERATOR" : "AMBIL 3 PITA",
        "TIMUR / GERBANG SELATAN",
        q.step < 2 ? "SATUKAN KARCIS" : "GERBANG SELATAN",
      ];
  const n = nightStops[i].length;
  return (
    "<b>" +
    chapter +
    "</b>" +
    (n ? " · " + q.step + "/" + n : "") +
    "<br>" +
    titles[i]
  );
}
function campaignTick(dt) {
  if (!run.route || death || mode !== "play") return;
  const q = run.route;
  if (enclosure && !saved.has("model" + enclosure.id))
    earn("model" + enclosure.id);
  if ((q.bookCount || 0) !== Object.keys(run.book).length) {
    for (let n of Object.keys(run.book))
      if (!saved.has("model:" + n)) earn("model:" + n);
    q.bookCount = Object.keys(run.book).length;
  }
  if (!q.started) {
    q.started = true;
    if (q.mode === "random" || q.mode === "daily")
      notify(
        "Rute " +
          (q.mode === "daily" ? q.today : q.seed) +
          " · Amankan tiga kandang emas, lalu lengkapi enam relai. Merah menandai barikade. Buka Buku → Bab.",
        6,
      );
    if (q.mode === "endless")
      notify(
        "Selesaikan tiga kandang yang ditandai. Bertahan selama mungkin.",
        6,
      );
    if (q.mode === "permadeath")
      notify("Sekali tertangkap, simpanan slot ini hilang.", 6);
  }
  if (q.mode === "speedrun") {
    if (!q.liveSince) q.liveSince = performance.now();
    q.lap = q.spent + (performance.now() - q.liveSince) / 1000;
    $("zone").textContent = "⏱ " + formatRouteTime(q.lap);
  }
  if (q.mode === "campaign") {
    const n = q.chapter;
    const spot = missionStop();
    if (n === 0) {
      grace = 6;
      dogTimer = ambush = 0;
    }
    if (n === 1 && completed >= 1) return chapterOpen(2);
    if (n === 4 && run.labOpen && run.archive.tapes.includes(28))
      return chapterOpen(5);
    if (n === 6 && chronicleExit()) return chapterOpen(7);
    if (n === 7 && run.frontier?.done.includes(9)) return chapterOpen(8);
    if (spot && distance(p, spot) < 2.9 && !inRide() && !hidden)
      $("hint").textContent =
        (mobile ? (config.lang === "en" ? "ACT" : "AKSI") : "[ E ]") +
        " " +
        stopLabel(spot).toUpperCase();
    if (!bossActive()) $("zone").textContent = chapterLabel(n);
  }
  if (["daily", "random"].includes(q.mode))
    $("zone").textContent =
      modeName(q.mode).toUpperCase() +
      " • " +
      q.targets.filter((id) => pens.get(id).done).length +
      "/3";
  if (q.mode === "endless") {
    $("zone").textContent = "GELOMBANG " + (q.wave + 1);
    if (q.targets.every((id) => pens.get(id).done)) {
      q.wave++;
      q.total = (q.total || 0) + 3;
      if (q.wave === 3) earn("routeEndless");
      if (q.wave === 6) earn("routeSix");
      const pool = [...pens.keys()].filter((id) => id !== enclosure?.id);
      q.targets = shuffled(pool).slice(0, 3);
      for (let id of q.targets) {
        let b = pens.get(id);
        if (b.done) {
          completed--;
          b.done = false;
          b.puzzle = null;
          b.rest = null;
          b.bulb.material = materials["#ffaf39"];
          b.beacon.material.color.setHex(0xff9c24);
        }
      }
      run.pin = "main";
      cool = 0;
      grace = 5;
      species = q.wave % 3;
      spawn(32);
      nextEvent = time + 4;
      run.bag.hp = Math.min(100, run.bag.hp + 15);
      notify(
        "Gelombang " +
          (q.wave + 1) +
          " · " +
          q.targets.map((id) => names[id]).join(" • "),
        6,
      );
      saveShift(true);
    }
  }
}
function campaignMap(c) {
  const q = run?.route;
  if (!q) return;
  c.save();
  c.fillStyle = "#e96543";
  for (let wall of q.walls || [])
    c.fillRect(wall.x - 2.6, wall.z - 0.9, 5.2, 1.8);
  if (["daily", "endless", "random"].includes(q.mode)) {
    c.strokeStyle = "#edb05a";
    c.lineWidth = 0.85;
    for (let id of q.targets) {
      let b = pens.get(id);
      if (!b.done) c.strokeRect(b.x - 14, b.z - 14, 28, 28);
    }
  }
  c.restore();
}
function campaignSky(i) {
  if (i === 0 || i === 8) {
    scene.background.setHex(i ? 0xb99881 : 0x91bdd2);
    scene.fog.color.copy(scene.background);
    scene.fog.density = 0.024;
    hemi.intensity = 2.12;
    moon.intensity = 2.4;
    moon.color.setHex(0xffdfb5);
    rain.visible = false;
    flashStorm.intensity = 0;
    torch.intensity = 0;
  } else if (i === 5) {
    scene.background.setHex(0x090f18);
    scene.fog.color.copy(scene.background);
    scene.fog.density = 0.051;
    if (!nightVision()) hemi.intensity = 0.21;
    moon.intensity = 0.37;
    flashStorm.intensity = 0;
    for (let lamp of pools) lamp.intensity = 0;
  } else if (i === 2 || i === 7) {
    scene.background.setHex(i === 2 ? 0x47222d : 0x462f36);
    scene.fog.color.copy(scene.background);
    scene.fog.density = 0.05;
  }
}
function campaignRender(t, menu) {
  if (storyMarker) storyMarker.visible = false;
  if (runWall) runWall.visible = !menu;
  if (menu || run?.route?.mode !== "campaign") return;
  const q = run.route;
  campaignSky(q.chapter);
  if (q.chapter === 0) {
    for (let b of pens.values()) if (b.rig) b.rig.root.visible = false;
    beast.body.visible = false;
  }
  const spot = missionStop();
  if (!spot || distance(spot, p) > 40) return;
  if (!storyMarker) {
    storyMarker = groupIn(scene);
    box(0x423423, 0, 0.6, 0, 0.16, 1.2, 0.16, 0, 0, 0, storyMarker);
    box(0x7d4330, 0, 1.25, 0, 0.88, 0.62, 0.31, 0, 0, 0, storyMarker);
    for (const side of [-1, 1]) {
      box(
        0x242728,
        0,
        1.25 + 0.29 * side,
        0,
        0.94,
        0.05,
        0.35,
        0,
        0,
        0,
        storyMarker,
      );
      box(
        0x242728,
        0.42 * side,
        1.25,
        0,
        0.05,
        0.54,
        0.35,
        0,
        0,
        0,
        storyMarker,
      );
    }
    compact(storyMarker);
    storySign = texture(320, 192, () => {});
    const plate = box(
      0x2e2419,
      0,
      1.25,
      0.164,
      0.77,
      0.46,
      0.025,
      0,
      0,
      0,
      storyMarker,
    );
    plate.material = new T.MeshBasicMaterial({ map: storySign });
    storyGlow = glow(0, 1.3, 0.22, 0xffa740, 2.75, 0.48, storyMarker);
  }
  if (storySignLabel !== stopLabel(spot)) {
    storySignLabel = stopLabel(spot);
    const c = storySign.image.getContext("2d");
    const accent = q.chapter === 5 ? "#f67742" : "#ffcb70";
    c.fillStyle = "#121c1a";
    c.fillRect(0, 0, 320, 192);
    c.fillStyle = accent;
    c.fillRect(0, 0, 320, 42);
    c.fillRect(4, 178, 312, 5);
    c.textAlign = "center";
    c.font = "bold 23px monospace";
    c.fillStyle = "#121c1a";
    c.fillText("017  /  " + chapterLabel(q.chapter), 160, 30);
    c.fillStyle = accent;
    c.font = "bold 32px sans-serif";
    c.fillText(storySignLabel.toUpperCase(), 160, 157, 290);
    c.strokeStyle = accent;
    c.lineWidth = 6;
    c.beginPath();
    if (q.chapter === 2) {
      c.rect(116, 58, 88, 51);
      c.moveTo(116, 58);
      c.lineTo(204, 109);
      c.moveTo(204, 58);
      c.lineTo(116, 109);
    } else if (q.chapter === 3) {
      c.arc(160, 84, 27, 0, 2 * pi);
      c.rect(168, 68, 38, 24);
    } else if (q.chapter === 5) {
      c.moveTo(175, 52);
      c.lineTo(143, 85);
      c.lineTo(174, 85);
      c.lineTo(145, 116);
    } else {
      c.rect(114, 63, 92, 41);
      c.moveTo(177, 63);
      c.lineTo(177, 104);
      c.moveTo(125, 82);
      c.lineTo(158, 82);
    }
    c.stroke();
    storySign.needsUpdate = true;
  }
  storyGlow.material.opacity = reduce ? 0.38 : 0.4 + Math.sin(t * 4) * 0.12;
  storyMarker.visible = true;
  storyMarker.position.set(spot.x, 0, spot.z);
  storyMarker.rotation.y = Math.atan2(p.x - spot.x, p.z - spot.z);
}
function campaignFilm(name, u) {
  if (storyMarker) storyMarker.visible = false;
  if (runWall) runWall.visible = false;
  if (name.startsWith("chapter")) {
    const i = Number(name.slice(7));
    $("reel").textContent = chapterLabel(i) + "  /  " + chapters[i][1];
    campaignSky(i);
  }
}
function skipCampaignFilm() {
  if (!replayClip && !film.id.startsWith("chapter")) return false;
  chronicleFilm("", 0);
  gateScene(0, 0);
  hideEcho();
  $("film").hidden = true;
  doubles.forEach((o) => (o.visible = false));
  torch.color.setHex(0xffedd0);
  if (replayClip) {
    replayClip = false;
    if (film.id.startsWith("chapter")) chapterShelf();
    else endingGallery();
  } else routeBrief();
  return true;
}
function campaignExit() {
  const q = run.route;
  if (!q) return false;
  let note = "";
  if (
    q.mode === "campaign" &&
    (q.chapter < 7 || (q.chapter === 8 && q.step < 2))
  )
    note = "Selesaikan bab aktif dahulu. Buka Buku → Bab.";
  if (
    ["daily", "random"].includes(q.mode) &&
    !q.targets.every((id) => pens.get(id).done)
  )
    note = "Amankan tiga kandang bertanda emas di peta.";
  if (note) {
    run.pin = "main";
    notify(note, 5);
    return true;
  }
  if (q.mode === "endless") {
    sheet(
      "ENDLESS",
      "Akhiri patroli?",
      "<p>Gelombang selesai · " + q.wave + ". Skormu akan dicatat.</p>",
      [
        [
          "AKHIRI",
          () => {
            playingShift = false;
            campaignEnd("escape");
          },
        ],
        ["LANJUTKAN", resume],
      ],
    );
    return true;
  }

  if (q.mode === "speedrun" && q.liveSince)
    q.lap = q.spent + (performance.now() - q.liveSince) / 1000;
  return false;
}
function formatRouteTime(n) {
  return Math.floor(n / 60) + "m " + Math.floor(n % 60) + "d";
}
function campaignDeath() {
  const q = run.route;
  if (!q) return false;
  const result =
    casualty?.title || run.lastWound || hunterNames[species] || "Kabut";
  q.losses ??= [];
  q.losses.push(String(result).slice(0, 56));
  if (!["permadeath", "endless"].includes(q.mode)) return false;
  playingShift = false;
  retireSlot();
  run.deaths++;
  if (q.mode === "endless") return campaignEnd("escape", true);
  sheet(
    "PERMADEATH",
    "Shift berakhir",
    "<p>Slot " +
      (currentSlot + 1) +
      " ditutup. " +
      completed +
      " kandang · " +
      formatRouteTime(time) +
      ".</p>",
    [
      ["COBA LAGI", () => newShift("permadeath")],
      ["MENU UTAMA", home],
    ],
    home,
  );
  return true;
}
function reportLosses(q) {
  const freq = new Map();
  for (const note of q.losses || []) {
    const key = String(note).replace(/[<>&]/g, "").slice(0, 56);
    freq.set(key, 1 + (freq.get(key) || 0));
  }
  return freq.size
    ? "<br>Riwayat tumbang<br>" +
        Array.from(freq, ([key, n]) => key + " × " + n).join("<br>")
    : "";
}
function campaignEnd(id, fallen = false) {
  const q = run.route;
  if (!q || !endings[id]) return false;
  const key = q.mode === "daily" ? q.today : q.mode,
    elapsed = q.mode === "speedrun" ? q.lap : time;
  let scoreValue = Math.max(
    0,
    Math.min(
      100,
      68 +
        completed +
        Math.min(10, run.photos.size) +
        Math.min(8, run.archive.tapes.length) +
        Number(!!run.rescue) * 8 +
        Number(chronicleExit()) * 9 +
        Number(!run.deaths) * 10 -
        run.deaths * 11 -
        Math.min(16, run.stats.scars * 2),
    ),
  );
  if (q.mode === "endless") scoreValue = Math.min(100, q.wave * 11 + 35);
  const rank =
    scoreValue >= 92
      ? "S"
      : scoreValue >= 80
        ? "A"
        : scoreValue >= 65
          ? "B"
          : scoreValue >= 45
            ? "C"
            : "D";
  if (q.mode === "campaign") {
    earn("chapter7");
    if (q.chapter === 8) earn("routeDawn");
  }
  if (rank === "S") earn("routeS");
  if (!run.stats.heals && !fallen && q.mode !== "endless") earn("routeFirst");
  if (!run.stats.uv && !fallen && q.mode !== "endless") earn("routeTwo");
  if (["random", "daily", "speedrun", "permadeath"].includes(q.mode))
    earn("route" + q.mode[0].toUpperCase() + q.mode.slice(1));
  if (!marks[key]) marks[key] = { runs: 0, best: 0 };
  const row = marks[key];
  row.runs++;
  row.best = Math.max(row.best, scoreValue);
  row.fast = Math.min(row.fast ?? Infinity, elapsed);
  row.wave = Math.max(row.wave || 0, q.wave);
  if (
    new Set(Object.keys(marks).map((k) => (k.match(/^\d{4}-/) ? "daily" : k)))
      .size >= 3
  )
    earn("routeThree");
  keepScore();
  const [title, , body] = endings[id],
    endless = q.mode === "endless";
  let extra =
    q.mode === "campaign"
      ? "<p>" +
        (q.choices[0] === "satwa"
          ? "Saat fajar, rusa kecil itu berdiri di sisi lain pagar."
          : "Petugas yang kau tolong mencoret namamu dari daftar korban.") +
        (q.chapter === 8
          ? " Kedua karcis di sakumu kini punya tanggal yang berbeda. Kau masih punya hari esok."
          : "") +
        "</p>"
      : "";
  sheet(
    (endless
      ? "ENDLESS"
      : "AKHIR " +
        (Object.keys(endings).indexOf(id) + 1) +
        " / " +
        Object.keys(endings).length) +
      " · " +
      rank,
    endless ? (fallen ? "Patroli terputus" : "Patroli selesai") : title,
    "<p>" +
      (endless
        ? q.wave + " gelombang selesai. Rekor lokal " + row.wave + "."
        : body) +
      "</p>" +
      extra +
      dispatchEpilogue() +
      "<p><b>" +
      modeName(q.mode) +
      " · " +
      rank +
      " · " +
      scoreValue +
      "/100</b><br>" +
      completed +
      " kandang · " +
      run.photos.size +
      " foto · " +
      run.deaths +
      " kematian · " +
      formatRouteTime(elapsed) +
      "<br>" +
      run.stats.uv +
      " UV · " +
      run.stats.scars +
      " luka · " +
      Math.round(run.stats.meters) +
      " m<br>Rekor lokal " +
      row.best +
      " poin · " +
      formatRouteTime(row.fast) +
      reportLosses(q) +
      "</p>",
    [
      ["MAIN LAGI", () => newShift(q.mode)],
      ["PRESTASI", () => journal(2, true)],
      ["MENU UTAMA", home],
    ],
    home,
  );
  return true;
}

function galleryMenu() {
  let rows = Object.entries(marks)
    .sort((a, b) => b[1].best - a[1].best)
    .slice(0, 9);
  sheet(
    "DIVISI 17",
    "Galeri",
    "<p>Putar ulang akhir yang ditemukan atau periksa makhluk yang tercatat di buku piket.</p>" +
      rows
        .map(
          ([id, row]) =>
            '<div class="line"><strong>' +
            (/^\d{4}-\d\d-\d\d$/.test(id) ? id : modeName(id)) +
            " · " +
            Number(row.best) +
            " / 100</strong>" +
            Number(row.runs) +
            " kali · " +
            formatRouteTime(Number(row.fast)) +
            "</div>",
        )
        .join(""),
    [
      ["MONSTER 3D", () => openSpecimen(0)],
      ["GALERI AKHIR", endingGallery],
      ["PILIH BAB", chapterShelf],
      ["ARSIP 017", archiveStart],
      ["KEMBALI", home],
    ],
    home,
  );
}
function endingGallery() {
  const list = Object.keys(endings).filter((id) => saved.has(id));
  sheet(
    "REKAMAN",
    "Galeri akhir",
    "<p>" +
      list.length +
      " / " +
      Object.keys(endings).length +
      " akhir tersimpan. Putar ulang tanpa mengubah shift.</p>",
    [
      ...list.map((id) => [
        endings[id][0],
        () => {
          replayClip = true;
          beginFilm(id);
        },
      ]),
      ["KEMBALI", galleryMenu],
    ],
    galleryMenu,
  );
}
function specimenList() {
  const list = hunters.map((h, i) => ({
    name: hunterNames[i],
    model: () => h.body.clone(),
  }));
  const seen = new Set(
    slotCache.flatMap((c) => Object.keys(c?.notes?.book || {})),
  );
  for (let b of pens.values())
    if (seen.has(b.title) || saved.has("model" + b.id)) {
      list.push({
        name: b.title,
        model: () => {
          b.rig ??= organism(b);
          b.rig.root.visible = false;
          return b.rig.root.clone();
        },
      });
    }
  if (typeof dreadModels === "function")
    for (let r of dreadModels())
      if (seen.has(r.name) || saved.has("model:" + r.name)) list.push(r);
  if (saved.has("crown"))
    list.push({
      name: "Operator",
      model: () => {
        keeperBoss ??= createOperator();
        keeperBoss.root.visible = false;
        return keeperBoss.root.clone();
      },
    });
  return list;
}
function openSpecimen(index) {
  const list = specimenList();
  index = (index + list.length) % list.length;
  let specimen = list[index];
  page("gallery", "", []);
  $("sound").hidden = true;
  const view = new T.Scene(),
    eye = new T.PerspectiveCamera(44, cam.aspect, 0.03, 180),
    model = specimen.model();
  model.rotation.set(0, 0, 0);
  model.position.set(0, 0, 0);
  model.visible = true;
  view.background = new T.Color(0x091317);
  const swivel = groupIn(view);
  swivel.add(model);
  model.updateMatrixWorld(true);
  const hi = new T.Vector3(-Infinity, -Infinity, -Infinity),
    lo = new T.Vector3(Infinity, Infinity, Infinity);
  model.traverseVisible((o) => {
    if (!o.isMesh) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const bounds = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
    hi.max(bounds.max);
    lo.min(bounds.min);
  });
  let span = hi.clone().sub(lo);
  model.position.copy(lo).add(hi).multiplyScalar(-0.5);
  const key = new T.DirectionalLight(0xffdda5, 2.2);
  key.position.set(-4, 5, 3);
  const rim = new T.DirectionalLight(0xff4930, 2.1);
  rim.position.set(3, 1, -4);
  view.add(key, rim, new T.HemisphereLight(0xc6eaff, 0x2d2036, 0.97));
  gallery = {
    view,
    eye,
    swivel,
    model,
    span,
    yaw: -0.42,
    tilt: 0,
    zoom: 1,
    spin: !reduce,
  };
  $("screen").hidden = true;
  const holder = document.createElement("div");
  holder.style.cssText =
    "position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;padding:4vh 3vw;background:linear-gradient(#020505bb,transparent 26%,transparent 70%,#020505ee);touch-action:none;z-index:10";
  holder.id = "examine";
  document.body.append(holder);
  holder.innerHTML =
    "<div><b>KOLEKSI " +
    (index + 1) +
    " / " +
    list.length +
    '</b><h2 style="font-size:clamp(25px,5vw,48px);margin-top:8px">' +
    specimen.name +
    '</h2></div><div><div style="font-size:10px;color:#c1ccbe;margin-bottom:8px">GESER UNTUK MEMUTAR</div><div id="previewButtons"></div></div>';
  let touch = null;
  holder.onpointerdown = (e) => {
    if (e.target.tagName === "BUTTON") return;
    touch = [e.clientX, e.clientY];
    holder.setPointerCapture(e.pointerId);
    gallery.spin = false;
  };
  holder.onpointermove = (e) => {
    if (!touch) return;
    gallery.yaw += (e.clientX - touch[0]) * 0.014;
    gallery.tilt = T.MathUtils.clamp(
      gallery.tilt + (e.clientY - touch[1]) * 0.01,
      -1,
      1,
    );
    touch = [e.clientX, e.clientY];
  };
  holder.onlostpointercapture = () => (touch = null);
  function close() {
    holder.remove();
    gallery = null;
    window.removeEventListener("keydown", keyListener);
  }
  function keyListener(e) {
    if (e.code === "Escape") {
      close();
      galleryMenu();
    } else if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
      close();
      openSpecimen(index + (e.code === "ArrowLeft" ? -1 : 1));
    }
  }
  window.addEventListener("keydown", keyListener);
  for (let [text, fn] of [
    [
      "‹",
      () => {
        close();
        openSpecimen(index - 1);
      },
    ],
    ["−", () => (gallery.zoom = Math.max(0.7, gallery.zoom - 0.25))],
    ["+", () => (gallery.zoom = Math.min(2.8, gallery.zoom + 0.25))],
    ["↻", () => (gallery.spin = !gallery.spin)],
    [
      "›",
      () => {
        close();
        openSpecimen(index + 1);
      },
    ],
    [
      "KEMBALI",
      () => {
        close();
        galleryMenu();
      },
    ],
  ]) {
    const b = document.createElement("button");
    b.textContent = text;
    b.onclick = fn;
    b.style.cssText =
      "padding:13px 11px;border:1px solid #eee3;margin:1px;background:#102123;color:#ffe6bc";
    $("previewButtons").append(b);
  }
  galleryTick(0);
}
function galleryTick(dt) {
  const g = gallery;
  if (!g) return;
  g.eye.aspect = innerWidth / innerHeight;

  if (g.spin) g.yaw += dt * 0.42;
  g.swivel.rotation.set(g.tilt, g.yaw, 0);
  g.eye.position.z =
    (Math.max(
      g.span.y * 2.05,
      (Math.max(g.span.x, g.span.z) * 1.4) / g.eye.aspect,
    ) +
      g.span.z * 0.4) /
    g.zoom;
  g.eye.far = Math.max(180, g.eye.position.z * 3);
  g.eye.updateProjectionMatrix();
  renderer.render(g.view, g.eye);
}
