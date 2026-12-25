"use strict";

// Side missions share the campaign checkpoint but never change its primary stage.
const people = [
  {
    x: 20,
    z: 140,
    name: "Bayu",
    role: "Montir ambulans",
    title: "Arus terakhir",
    place: "Klinik Sudirman",
    task: "Hidupkan genset",
    min: 0,
    site: { x: 60, z: 100, name: "Toko listrik" },
    offer:
      "Sari pernah narik saya dari kolong mobil waktu air naik. Sekarang saya yang pegang kunci ambulansnya. Kulkas di belakang mati, Mas. Bantu saya nyalakan genset di toko listrik.",
    clue: "Ambil busur saya. Senyap. Begitu mesin menyala, lindungi panel sembilan detik. Jarum meter harus kembali ke angka 2.",
    done: "Kulkasnya dingin lagi. Ada tempat buat satu tabung kecil di sebelah kotak makan Sari. Saya simpan buat dokter.",
    reward: "Busur senyap saat menerima • isi ulang lebih cepat saat selesai",
  },
  {
    x: 100,
    z: 60,
    name: "dr. Mira",
    role: "Dokter jaga",
    title: "Tangan yang kosong",
    place: "IGD Cikini",
    task: "Buru Kondektur",
    min: 2,
    site: { x: 80, z: -40, name: "Simpang rel" },
    offer:
      "Saya yang menyuruh Dimas naik ambulans. Dia menggenggam tabung milik ibunya sepanjang perjalanan. Begitu pintu tertutup, baru kelihatan tangannya kosong.",
    clue: "Kondektur membawa tas spesimen itu di dadanya. Cari dia dekat rel setelah mengambil serum. Di labelnya ada satu garis hitam. Satu, bukan tujuh.",
    done: "Tabung itu berisi sampel induk serum. Masih ada sel hidup. Kalau Bayu bisa mendinginkannya, ketujuh ampul boleh dipakai malam ini.",
    reward: "Sampel induk • obat memulihkan 75 HP",
  },
  {
    x: -100,
    z: -100,
    name: "Ratih",
    role: "Teknisi 93 FM",
    title: "Suara di sela hujan",
    place: "Klinik Harmoni",
    task: "Bungkam Penyiar",
    min: 6,
    site: { x: -120, z: 0, name: "Simpang barat" },
    offer:
      "Aku yang menyiarkan daftar orang hilang. Jam dua, ibuku menelepon. Katanya ia sudah sampai rumah. Ibu meninggal tujuh tahun lalu. Tujuh. Aku masih menyimpan rekamannya.",
    clue: "Setelah arsip disalin, cari Penyiar di perempatan barat. Saat dia menyedot suara, lempar radio umpan. Aku perlu frekuensi itu untuk memandu lab dan ambulans sekaligus.",
    done: "Dua jalur sudah bersih. Satu untuk Sari, satu untuk lab. Nanti pilih siaran ganda di studio. Kali ini kita yang menentukan siapa yang bicara.",
    reward: "Kanal kedua • jeda umpan turun jadi 12 dtk",
  },
];
const secretSite = { x: -20, z: 100, name: "Kantor Pos 217" };
const safeStreet = { x: 0, z: 142 };
function resetField(cp) {
  const s = cp?.field;
  g.field = {
    quests: s?.quests?.slice() || [0, 0, 0],
    checked: { ...s?.checked },
    raised: { ...s?.raised },
    broken: { ...s?.broken },
    taken: { ...s?.taken },
    meals: s?.meals || 0,
    saved: s?.saved?.slice() || [false, false, false],
    spent: s?.spent?.slice() || [],
    fuelKills: s?.fuelKills || 0,
    parts: s?.parts || 0,
    coil: !!s?.coil,
    secret: !!s?.secret,
    dual: !!s?.dual,
    track: s?.track ?? null,
    respawn: s?.respawn || null,
  };
  resetFuel(g.field.spent);
  resetNeighbors();
  restoreShops();
  resetSurvival(cp);
  g.hunt = null;
  g.generator = 0;
  g.near = null;
  g.beam = 0;
  if (dangerZone) dangerZone.visible = false;
}
function saveProgress(at = null) {
  if (g.runMode !== "story") return;
  if (at) g.field.respawn = { x: at.x, z: at.z };
  checkpoint = {
    version: 2,
    convoy: g.convoy,
    stage: g.stage,
    mode: g.mode,
    kills: g.kills,
    med: g.med,
    headshots: g.headshots,
    time: g.time,
    field: JSON.parse(JSON.stringify(g.field)),
  };
  save("checkpoint", checkpoint);
}
function readyDual() {
  return g.field.quests.every((q) => q === 2);
}
function sideGoal() {
  const f = g.field,
    i = f.track;
  if (escort) return escortGoal();
  if (trackedNeighbor()) return trackedNeighbor();
  if (i === null) return null;
  if (i === "secret") return secretSite;
  if (typeof i === "string") return shopRooms.get(+i.slice(1));
  const n = people[i];
  if (!n || f.quests[i] === 2 || g.stage > 8) return null;
  if (!f.quests[i]) return n;
  if (n.min <= g.stage) return n.site;
  return null;
}
function travelTarget() {
  if (arcadeMode()) return arcadeTarget();
  const main = points[g.stage];
  if (g.boss || g.relay || (g.zone && delta(main.x, main.z) < (main.room ? 5 : 8))) return main;
  if (g.hunt) return people[g.hunt.local].site;
  return sideGoal() || main;
}
function sideTask(o) {
  if (o?.district) return districtTask(o);
  if (escort || trackedNeighbor()) return escortTask(o);
  const i = g.field.track,
    n = people[i];
  if (!n)
    return o === secretSite
      ? "Buka loker pos"
      : g.near === o
        ? mobile
          ? "Ketuk Periksa"
          : "G · Periksa gedung"
        : "Periksa " + o.room;
  if (o === n)
    return (delta(n.x, n.z) < 5 ? (mobile ? "Ketuk Temui " : "G · Temui ") : "Temui ") + n.name;
  if (i === 0 && g.generator > 0)
    return delta(o.x, o.z) < 5
      ? "Jaga genset · " + Math.ceil(9 - g.generator) + " dtk"
      : "Kembali ke genset";
  return n.task;
}
function selectRoute(i) {
  if (g.hunt && g.hunt.local !== i) abandonHunt();
  if (escort && i !== "r" + escort.id) {
    const n = escort;
    escort = null;
    returnHome(n);
    note(n.name + " kembali bersembunyi", 2.3);
  }
  g.field.track = i;
  plotRoute();
  if (checkpoint) saveProgress();
  resumeGame();
  if (!sideGoal() && typeof i === "number") note("Lanjutkan misi utama dulu", 2);
}
function witnessLog() {
  const f = g.field;
  let entries = "";
  people.forEach((n, i) => {
    if (f.quests[i])
      entries +=
        "<section><small>" +
        n.name +
        "　/　" +
        n.title +
        "</small><p>" +
        n.offer +
        "</p><p>" +
        n.clue +
        "</p>" +
        (f.quests[i] === 2 ? "<p>" + n.done + "</p>" : "") +
        "</section>";
  });
  if (f.secret)
    entries +=
      "<section><small>SISI B　/　KAMPUNG MELAYU</small><p>“Kalau kalian sudah saling dengar, berhenti ketuk. Biar Ibu bisa dengar tetangga yang lain.”</p></section>";
  return entries + neighborLog();
}
function ledger() {
  if (arcadeMode() && g.runMode !== "roam") return arcadeInfo();
  if (state !== "play" && state !== "paused") return;
  state = "paused";
  suspend();
  const f = g.field,
    route = travelTarget();
  let html = arcadeMode()
    ? '<div class="dossier"><button data-go="main">Kembali ke posko</button>'
    : '<div class="dossier"><button data-go="main" class="mainLead"><span>CERITA UTAMA　/　' +
      chapterNumber(g.stage + 1) +
      " DARI 11</span>" +
      storyStages[g.stage].destination +
      " · " +
      storyOrder() +
      "<small>" +
      (route === points[g.stage] ? "Sedang diikuti" : "Ikuti lagi rute kuning") +
      '</small></button><div class="leadLabel">Opsional · Buka siaran ganda</div>';
  if (!arcadeMode())
    people.forEach((n, i) => {
      let q = f.quests[i],
        locked = g.stage > 8 || q === 2,
        wait = q === 1 && g.stage < n.min;
      let target = q ? n.site : n;
      let info =
        q === 2
          ? "Selesai"
          : locked
            ? "Kanal ditutup"
            : wait
              ? "Selesaikan " + points[n.min - 1].name + " dahulu"
              : (q ? n.task : n.place) + " · " + Math.round(delta(target.x, target.z)) + " m";
      html +=
        '<button data-go="' +
        i +
        '" ' +
        (locked || wait ? "disabled" : "") +
        ' class="' +
        (route === target ? "active" : "") +
        '"><span>' +
        n.name +
        "　/　" +
        info +
        "</span>" +
        n.title +
        "<small>" +
        (q === 2 ? n.done : q === 1 ? n.clue : n.reward) +
        "</small></button>";
    });
  html +=
    '<div class="leadLabel">Opsional · Evakuasi warga</div>' +
    neighborLeads() +
    '<div class="leadLabel">Opsional · Jelajah kota</div>' +
    districtLeads();
  if (arcadeMode()) html += "</div>";
  else
    html +=
      '<div class="leadLabel">Rahasia</div>' +
      '<button data-go="secret"><span>FREKUENSI 93　/　' +
      (f.secret ? "TERBUKA" : "TERKUNCI") +
      "</span>Loker tanpa nama<small>" +
      (f.secret
        ? "Kaset keluarga · dengarkan kembali di kantor pos."
        : "Tiga angka terselip dalam ucapan Bayu, Mira dan Ratih. Ikuti urutan ini.") +
      "</small></button></div>";
  dialog(
    "leads",
    "Jejak kota",
    Object.keys(f.checked).length +
      " / " +
      buildings.length +
      " lokasi diperiksa　·　" +
      f.parts +
      " komponen · " +
      f.meals +
      " bekal · " +
      f.saved.filter(Boolean).length +
      "/3 warga",
    html,
    [["Kembali", resumeGame]],
  );
  $("panel")
    .querySelectorAll("[data-go]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          selectRoute(
            b.dataset.go === "main"
              ? null
              : /^[0-9]+$/.test(b.dataset.go)
                ? +b.dataset.go
                : b.dataset.go,
          )),
    );
}
function talk(i) {
  const n = people[i],
    f = g.field,
    q = f.quests[i];
  const start = () => {
    if (!q) f.quests[i] = 1;
    f.track = i;
    saveProgress(n);
    plotRoute();
    g.safe = 2;
    if (i === 0 && !q) swap(9);
    resumeGame();
    radio(
      n.name.toUpperCase() +
        " · " +
        (g.stage < n.min
          ? "Selesaikan " + points[n.min - 1].name + " dulu. Aku tunggu kabarmu."
          : n.clue),
      7,
    );
  };
  dialog(
    "contact",
    n.name,
    n.place + "　/　" + n.role,
    '<div class="testimony"><p>“' +
      (q === 2 ? n.done : n.offer) +
      "”</p>" +
      (q !== 2 ? "<p>" + n.clue + "</p><small>" + n.reward + "</small>" : "") +
      "</div>",
    [
      ...(q === 2 || g.stage > 8 ? [] : [[q ? "Lacak permintaan" : "Bantu " + n.name, start]]),
      ["Tanya tentang " + ["Sari", "Dimas", "suara Ibu"][i], () => question(i)],
      ["Lanjutkan", resumeGame],
    ],
  );
  const offer = q === 2 ? n.done : n.offer;
  if (q === 2) sayLine(offer);
  else playSequence([voiceId(offer), voiceId(n.clue)]);
}
function question(i) {
  stopDialogue();
  const line = [
    [
      "Terakhir lihat Sari kapan?",
      "Tadi malam, Mas. Sari balik ke sini buat pinjam kunci inggris. Katanya kalau sinyal mati, kakaknya tetap bisa tahu dia di mana. Aku baru paham waktu dengar suara pipa di radio.",
    ],
    [
      "Kenapa Dimas nggak mau melepas tabung itu?",
      "Ibunya peneliti pertama yang berhasil menyimpan serum hidup. Dimas pikir selama tabungnya masih dingin, ibunya masih ada di situ. Dimas takut tabung itu jadi hangat. Dia sampai minta maaf.",
    ],
    [
      "Itu benar suara ibumu?",
      "Aku pernah memutar kaset Ibu di sini. Penyiar memungut suara dari semua yang pernah masuk ke antena itu. Tapi di kasetku ada satu bunyi yang tak bisa ia tiru. Ibu tertawa sebelum aku selesai cerita.",
    ],
  ][i];
  dialog(
    "contact",
    "Sela siaran",
    people[i].name + "　/　93 FM",
    '<div class="testimony"><small>RAKA</small><p>' +
      line[0] +
      "</p><small>" +
      people[i].name +
      "</small><p>" +
      line[1] +
      "</p></div>",
    [["Kembali", () => talk(i)]],
  );
  playInterview(i, line);
}
// A short testimony is paired with location-specific evidence. Recurring sites form a trail.
const voices = [
  "Di halaman belakang, seseorang mencatat alamat orang yang masih menjawab dari atap.",
  "Kunci rumah tergantung di paku. Nama pemilik dan nomor telepon ditulis dengan spidol di tembok.",
  "Peta basah menunjukkan jalan ke Harmoni. Tulisan kecil di marginnya berbunyi, “Jangan bawa radio yang menyala.”",
  "Ada tiga cap tangan kecil di kaca, semuanya di sisi dalam.",
  "Pesan di balik struk berhenti di tengah kata. Tintanya masih basah.",
  "Tali sepatu yang diikat jadi satu menjulur dari ventilasi ke lantai.",
  "Ada tanda panah ke utara. Orang lain menimpanya dengan tulisan “Kami sudah pindah.”",
  "Jam dinding berhenti pukul 02.10, tepat saat semua telepon mati.",
  "Kotak donasi berisi baterai radio. Uang kertas di bawahnya dibiarkan utuh.",
  "Di meja ada dua foto yang sama. Dalam salah satunya, orang di belakang sudah menghadap kamera.",
  "Selembar daftar piket masih ditempel di pintu. Semua nama hari ini dilingkari merah.",
  "Radio portabel di bawah kursi masih menyala. Tak ada baterai di dalamnya.",
];
const finds = [
  "Sebuah struk berisi pesanan untuk delapan orang. Di baliknya tertulis, “Kalau aku belum datang, bagi rata saja.”",
  "Di balik foto seorang montir, nomor pelat ambulans Sari dilingkari tiga kali. Ban belakangnya baru diganti kemarin.",
  "Satu kotak plester kosong. Di bawahnya ada tulisan tangan Dimas. “Aku nggak takut jarum. Aku takut suara Ibu di luar.”",
  "Label kasetnya bertuliskan HUJAN. Pita di dalamnya sudah kusut, seperti ditarik kuku.",
  "Panci masih hangat. Ada dua sendok di meja. Satu lagi terselip di sela pintu untuk mengganjalnya.",
  "Saku seragam paramedis berisi tiket bioskop. Dua kursi berdampingan, untuk besok malam.",
  "Nama yang sama tertulis di seluruh gelas. Ada bekas gigitan di pinggir salah satunya.",
  "Seorang teknisi menyambung kabel bel ke radio. Di bawah skemanya, satu kata dicoret berkali-kali. PANGGIL.",
];
function searchRoom(b) {
  const f = g.field;
  if (!f.checked[b.id]) {
    f.checked[b.id] = true;
    addSupply(g.runMode === "nightmare" ? 1 : 2);
    f.parts++;
    resupply(0.28);
    if (b.kind === 0) g.med = Math.min(5, g.med + 1);
    if (f.track === "b" + b.id) f.track = null;
    saveProgress(b);
    play("reload", 0.58, 1.16);
    plotRoute();
  }
  const actions = [];
  if (!f.coil && f.parts >= 3)
    actions.push([
      "Rakit Laras Arus · 3 komponen",
      () => {
        f.parts -= 3;
        f.coil = true;
        saveProgress(b);
        swap(10);
        resumeGame();
        note("Laras Arus siap  /  Tombol V", 2);
      },
    ]);
  actions.push([
    "Kembali ke jalan",
    () => {
      g.safe = 1.65;
      resumeGame();
    },
  ]);
  dialog(
    "find",
    b.room,
    "Blok " + (b.id + 1) + "　/　" + f.parts + " komponen  ·  " + kit().stash.scrap + " bahan",
    "<p>" +
      finds[b.shop ?? b.id % 8] +
      " " +
      voices[(b.id + Math.floor(b.id / 12) * 5) % 12] +
      "</p><p>" +
      (!arcadeMode() && [1, 3, 5].includes(Object.keys(f.checked).length)
        ? "Arsip Sari ditemukan. Buka Tas untuk memulihkannya.</p><p>"
        : "") +
      (f.coil
        ? "Komponen cadangan bisa ditukar dengan amunisi."
        : "Periksa tiga gedung berbeda untuk merakit Laras Arus. Listriknya menyambar musuh di sekitar sasaran.") +
      "</p>",
    actions,
  );
  playSequence(["find" + (b.shop ?? b.id % 8), "trace" + ((b.id + Math.floor(b.id / 12) * 5) % 12)]);
}
function locker(error = false) {
  const f = g.field;
  if (f.secret) {
    dialog(
      "tape",
      "Sisi B",
      "Kampung Melayu　/　2007",
      "<p>Di kaset ini, Sari kecil mengetuk dua kali. Aku menjawab tiga. Lalu suara Ibu, tertawa di balik bunyi hujan.</p><p>“Kalau kalian sudah saling dengar, berhenti ketuk. Biar Ibu bisa dengar tetangga yang lain.”</p><p>Di label kaset ada gambar kecil tiga garis miring. Suara anak-anak itu sekarang menuntunmu pulang.</p>",
      [["Simpan kaset", resumeGame]],
    );
    playSequence(["tape-intro", "tape", "tape-outro"]);
    return;
  }
  let code = "";
  dialog(
    "lock",
    "Loker tanpa nama",
    "Kantor pos　/　Siaran keluarga",
    "<p>" +
      (error ? "Kunci masih menahan. " : "") +
      'Ingat angka yang disebut montir, dokter, lalu teknisi.</p><div id="digits">_ _ _</div><div id="pad">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((v) => "<button>" + v + "</button>").join("") +
      "</div>",
    [["Tutup loker", resumeGame]],
  );
  $("pad").onclick = (ev) => {
    if (ev.target.tagName !== "BUTTON") return;
    code += ev.target.textContent;
    play("knock", 0.42, 1.18);
    $("digits").textContent = code.padEnd(3, "_").split("").join(" ");
    if (code.length === 3) {
      if (code !== "217") return locker(true);
      f.secret = true;
      f.track = null;
      saveProgress(secretSite);
      plotRoute();
      locker();
    }
  };
}
function inspect() {
  if (state !== "play" || !g.near) return;
  const b = g.near,
    f = g.field,
    i = people.findIndex((n) => n.x === b.x && n.z === b.z);
  state = "paused";
  suspend();
  const actions = [];
  if (arcadeMode()) return searchRoom(b);
  if (i >= 0) actions.push(["Bicara dengan " + people[i].name, () => talk(i)]);
  if (b.id === lot(-20, 100)) actions.push(["Periksa loker", () => locker()]);
  if (b.id === lot(60, 100) && f.quests[0] === 1 && !g.generator)
    actions.push([
      "Nyalakan genset",
      () => {
        g.generator = 0.001;
        f.track = 0;
        plotRoute();
        resumeGame();
        spawn(true);
        spawn(true, 1);
        play("thump", 0.8, 0.7);
      },
    ]);
  actions.push([f.checked[b.id] ? "Baca temuan" : "Geledah · +1 komponen", () => searchRoom(b)]);
  if (f.coil && f.parts > 0)
    actions.push([
      "Tukar 1 komponen · amunisi",
      () => {
        f.parts--;
        resupply(0.7);
        saveProgress(b);
        resumeGame();
        note("Amunisi ditambah");
      },
    ]);
  actions.push(["Lanjutkan", resumeGame]);
  dialog(
    "room",
    b.room,
    "Blok " + (b.id + 1) + "　/　" + (f.checked[b.id] ? "Diperiksa" : "Belum diperiksa"),
    "<p>" +
      (i >= 0 ? people[i].name + " menunggumu di dekat radio. " : "") +
      "Komponen tersimpan　·　" +
      f.parts +
      "</p>",
    actions,
  );
}

const localBoss = ["", "Kondektur", "Sang Penyiar"];
let dangerZone, tracksZone, soundZone;
function huntProps() {
  dangerZone = group(scene);
  tracksZone = group(dangerZone);
  soundZone = group(dangerZone);
  for (let j of [-1, 0, 1]) {
    const lane = group(tracksZone, j * 5, 0, 0);
    for (let k of [-1, 1]) box(lane, "!#ff501e", k * 1.45, 0, 0, 0.094, 0.018, 24);
    for (let l = -11; l < 12; l += 2) box(lane, "!#d63d18", 0, 0.005, l, 2.8, 0.011, 0.07);
  }
  batch(tracksZone);
  for (let r of [4, 8, 12])
    mesh(soundZone, new T.RingGeometry(r - 0.13, r, 48), "!#e34cff", 0, 0, 0).rotation.x = -PI / 2;
  batch(soundZone);
  dangerZone.visible = false;
}
function finishHelp(i) {
  let f = g.field,
    n = people[i];
  f.quests[i] = 2;
  f.track = null;
  g.hunt = null;
  g.generator = 0;
  dangerZone.visible = false;
  g.safe = 3;
  g.hp = 100;
  resupply(1);
  g.med = Math.min(5, g.med + 1);
  saveProgress(n.site);
  plotRoute();
  radio(n.name.toUpperCase() + " · " + n.done, 8);
  note(readyDual() ? "Siaran ganda tersedia" : "Jejak selesai  /  " + n.title, 2.7);
}
function abandonHunt() {
  let e = g.hunt;
  if (!e) return;
  const i = enemies.indexOf(e);
  if (i >= 0) {
    retire(e);
    enemies.splice(i, 1);
  }
  g.hunt = null;
  dangerZone.visible = false;
}
function patrol(dt) {
  const f = g.field,
    room = roomAt(g.x, g.z);
  g.near = room && delta(room.x, room.z) < 5 ? room : null;
  if (g.generator > 0 && delta(60, 100) < 5) {
    g.generator += dt;
    if (!g.spark && g.generator >= 4) {
      g.spark = true;
      spawn(true, 1);
      spawn(true);
    }
    if (g.generator >= 9) finishHelp(0);
  }
  if (g.hunt) {
    const e = g.hunt;
    if (e.dead) {
      finishHelp(e.local);
      return;
    }
    if (delta(people[e.local].site.x, people[e.local].site.z) > 44 || g.boss || g.stage > 8) {
      abandonHunt();
      note("Perburuan tertunda");
    }
    return;
  }
  if (
    g.boss ||
    g.stage > 8 ||
    (points[g.stage].boss && delta(points[g.stage].x, points[g.stage].z) < 24)
  )
    return;
  for (let i of [1, 2]) {
    const n = people[i],
      a = n.site;
    if (f.track !== i || f.quests[i] !== 1 || g.stage < n.min || delta(a.x, a.z) > 16) continue;
    let z = a.z + (g.z > a.z ? -5 : 5);
    if (collides(a.x, z, 0.9)) z = a.z;
    const e = (g.hunt = enemy(a.x, z, i === 1 ? 5 : 4, 8 + i));
    e.local = i;
    e.special = 1.35;
    e.speed = i === 1 ? 2.64 : 3.45;
    e.hp = e.max = (i === 1 ? 1580 : 1340) * (0.68 + 0.32 * level());
    f.track = i;
    plotRoute();
    play("titan", 0.88, i === 1 ? 0.79 : 1.2);
    radio(
      i === 1
        ? "MIRA · Ada tiga jalur merah di aspal. Cari celah di antaranya!"
        : "RATIH · Lempar umpan saat ada gelombang ungu. Atau menjauh dua belas meter.",
      5,
    );
  }
}
function areaPower(e, d, dir, clear, dt) {
  const rail = e.local === 1;
  if (!e.fury && e.hp < e.max * 0.5) {
    e.fury = true;
    e.speed *= 1.23;
    spawn(true, 1);
    spawn(true, 1);
    play("roar", 0.68, 1.12);
  }
  e.special -= dt;
  if (e.special <= 0 && clear && d < 19 && e.warning <= 0) {
    e.warning = rail ? 1.55 : 2.1;
    e.special = e.fury ? 4.8 : 6.6;
    e.yaw = dir;
    e.castHp = e.hp;
    dangerZone.visible = true;
    tracksZone.visible = rail;
    soundZone.visible = !rail;
    dangerZone.position.set(rail ? g.x : e.x, g.room ? 0.2 : 0.09, rail ? g.z : e.z);
    dangerZone.rotation.y = rail ? dir : 0;
    play(rail ? "clang" : "radiofx", 0.72, 0.69);
    note(rail ? "Rel merah · geser ke celah" : "Siaran · lempar umpan!", 1.5);
  }
  if (e.warning <= 0) return;
  e.warning -= dt;
  e.swing = 0;
  if (!rail && g.decoy > 0 && delta(recorder.position.x, recorder.position.z, e) < 17) {
    e.warning = 0;
    dangerZone.visible = false;
    e.stagger = 1.75;
    strike(e, 255, false, false, 10);
    note("Umpan memutus siaran");
    return;
  }
  if (e.warning > 0) return;
  dangerZone.visible = false;
  if (rail) {
    const x = g.x - dangerZone.position.x,
      z = g.z - dangerZone.position.z;
    const across = Math.abs(x * Math.cos(e.yaw) - z * Math.sin(e.yaw));
    const along = x * Math.sin(e.yaw) + z * Math.cos(e.yaw);
    if (clear && Math.abs(along) < 12 && (across < 1.45 || Math.abs(across - 5) < 1.45)) hurt(32, dir);
    blast(dangerZone.position.x, dangerZone.position.z, 0);
    e.charge = 0.61;
  } else {
    play("scream", 0.71, 0.79);
    if (clear && delta(dangerZone.position.x, dangerZone.position.z) < 12) {
      hurt(19, dir);
      g.stamina = 0;
      g.blackout = 3;
    }
    spawn(true, 1);
  }
}
function roomHUD() {
  const b = g.near;
  $("inspect").hidden = !b;
  if (b) {
    const local = people.find((n) => n.x === b.x && n.z === b.z);
    setText(
      "inspect",
      (mobile ? "" : "G　") +
        (local
          ? "Temui " + local.name
          : b.id === lot(-20, 100)
            ? "Loker pos"
            : b.id === lot(60, 100) && g.field.quests[0] === 1
              ? "Genset"
              : "Periksa " + b.room),
    );
  }
}
function mapLeads(c, big) {
  const goal = g.relay || travelTarget();
  for (const [i, n] of people.entries()) {
    if (!big && delta(n.x, n.z) > 55) continue;
    c.fillStyle = g.field.quests[i] === 2 ? "#899f98" : "#6affdf";
    const r = big ? 6 : 2.4;
    c.fillRect(n.x - r, n.z - r, r * 2, r * 2);
    if (big) {
      c.fillStyle = "#0b2a24";
      c.font = "bold 10px Arial";
      c.textAlign = "center";
      c.fillText(i + 1, n.x, n.z + 3.5);
    }
  }
  if (goal) {
    c.beginPath();
    c.arc(goal.x, goal.z, big ? 9 : 3.8, 0, 2 * PI);
    c.strokeStyle = g.relay || goal === points[g.stage] ? "#ffdc69" : "#75ffdb";
    c.lineWidth = big ? 2.3 : 1;
    c.stroke();
  }
}
function pinLot(ev) {
  const box = $("atlas").getBoundingClientRect(),
    w = Math.min(box.width, box.height);
  const x = ((ev.clientX - box.x - box.width / 2) * 530) / w,
    z = ((ev.clientY - box.y - box.height / 2) * 530) / w;
  const b = shopRooms.get(lot(Math.floor(x / 40) * 40 + 20, Math.floor(z / 40) * 40 + 20));
  if (!b || delta(b.x, b.z, { x, z }) > 25) return;
  const panel = $("panel").querySelector("p");
  panel.innerHTML =
    '<button id="pin">' +
    b.room +
    " · Blok " +
    (b.id + 1) +
    " · " +
    (g.field.checked[b.id] ? "Diperiksa" : "Baru") +
    "　›</button>";
  $("pin").onclick = () => selectRoute("b" + b.id);
}

// The auxiliary channel turns the evacuation relay into a short-lived distraction.
function relief() {
  play("radiofx", 0.76, 1.08);
  signal(2);
  radio("RATIH · Kupancing mereka ke kanal kedua. Sekarang, Mas!", 3);
  for (const e of enemies) {
    if (e.dead || e.type >= 3 || delta(e.x, e.z) > 17) continue;
    e.windup = 0;
    e.stagger = 2.2;
    e.atk = 2.58;
  }
  g.safe = Math.max(g.safe, 1.18);
  g.stamina = 100;
}
