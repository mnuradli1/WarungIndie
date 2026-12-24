"use strict";
// The cassettes have stable IDs. A shift only assigns three of them to the
// intercepted broadcast. The player may still recover the entire catalog.
const keeperTapes = [
  [
    -19,
    60,
    "Pintu selatan",
    "Sari · loket",
    "Ada anak kecil menunggu di bawah jam besar. Dia pegang dua karcis. Kukira dia tersesat, sampai dia memanggilku dengan nama ibuku.",
  ],
  [
    20,
    46,
    "Simpang jerapah",
    "Arga · patroli",
    "Tadi kulewati pintu ini dua kali. Pertama, si leher panjang mengikutiku dengan matanya. Kedua, kepalanya masih di atas pohon tapi jejak kakinya ada di depan sepatuku.",
  ],
  [
    60,
    60,
    "Tepi pagar timur",
    "Ratri · paramedis",
    "Dik, kalau kau dengar rekaman ini, pegang bekas luka di telapak tangan kirimu. Ingat siapa yang menjahitnya?",
  ],
  [
    -45,
    60,
    "Jalur rusa",
    "Sari · loket",
    "Dulu kami membunyikan bel untuk memanggil rusa. Sejak kemarin mereka datang sebelum belnya berbunyi.",
  ],
  [
    -66,
    20,
    "Jalur gudang",
    "Arga · patroli",
    "Pisahkan pita dari kotaknya. Ada yang mencuri nomor inventaris. Cari dua gelendong putih di bawah lampu biru.",
  ],
  [
    -20,
    11,
    "Dinding Karantina",
    "Damar · teknisi",
    "Ada enam sakelar yang masih hidup. Setiap satu kunyalakan, satu nama di pintu Karantina terhapus.",
  ],
  [
    20,
    -7,
    "Sisi primata",
    "Ratri · paramedis",
    "Aku berdiri diam begitu lama sampai lututku gemetar. Makhluk di seberang parit ikut gemetar. Kami masih berbagi sebagian ingatan.",
  ],
  [
    79,
    60,
    "Menara timur",
    "Damar · teknisi",
    "Kalau bunyi langkah kedua berhenti satu detik setelah kau berhenti, jangan menoleh. Lihat lantai. Hitung bayangannya.",
  ],
  [
    -100,
    18,
    "Pagar barat",
    "Arga · patroli",
    "Loker paling ujung diketuk tiga kali dari dalam. Waktu kubuka, kutemukan seragamku sendiri, basah dan masih hangat.",
  ],
  [
    -20,
    -33,
    "Lorong harimau",
    "Sari · loket",
    "Anak di bawah jam itu kembali. Kali ini dia sudah dewasa. Dua karcisnya masih utuh dan bertanggal sama.",
  ],
  [
    10,
    -60,
    "Simpang aviari",
    "Arga · patroli",
    "Burung itu meniru perintah evakuasi. Kalau kau dengar suaraku, tunggu sampai aku menyebut tanggal. Burung tak pernah ingat tanggal.",
  ],
  [
    60,
    -48,
    "Jalur gajah",
    "Ratri · paramedis",
    "Gading retak itu membekas di dinding. Kukira dia mencoba menyerangku. Tadi kulihat, yang dihantamnya justru benda di belakangku.",
  ],
  [
    100,
    -60,
    "Ujung kolam",
    "Damar · teknisi",
    "Di bawah air ada kabel yang mengarah ke gedung pemancar. Bukan untuk listrik. Ada suara orang bernapas di dalamnya.",
  ],
  [
    -80,
    -100,
    "Menara barat",
    "Arga · patroli",
    "Aku melihat kebun binatang dari atas. Semua penjaga menghadap ke gerbang. Mereka membentuk pagar kedua.",
  ],
  [
    -20,
    -87,
    "Jalur Klinik",
    "Ratri · paramedis",
    "Daftar obatnya terlalu pendek untuk lima belas kandang. Cairan itu ditujukan pada satu pasien. Yang lain cuma donor ingatan.",
  ],
  [
    47,
    -100,
    "Sisi rawa",
    "Damar · teknisi",
    "Kepala shift memintaku menyetel alarm sebelum jam dua. Aku sudah melakukannya kemarin. Dan kemarinnya lagi. Aku hafal warna langit tiga menit sebelum hujan.",
  ],
  [
    -86,
    -127,
    "Menara radio",
    "Sari · loket",
    "Ada tiga kalung yang mengirim angka. Foto satu per satu. Jangan urutkan dari yang terkecil. Radio mengenali urutan jepretan.",
  ],
  [
    -9,
    -134,
    "Peron lama",
    "Ratri · paramedis",
    "Saat kecil kita bermain di sini. Angguk berarti ikut. Geleng berarti sembunyi. Kalau mereka menyerupai wajahku, kau tahu apa yang harus dicari.",
  ],
  [
    87,
    -127,
    "Rumah pompa",
    "Damar · teknisi",
    "Tekanan melonjak tiga bar setiap kali mesin menarik napas. Buka pembuangan untuk mengurangi dua. Tangki di atas sembilan bar membuang seluruh isinya.",
  ],
  [
    59,
    -157,
    "Rel buntu",
    "Arga · patroli",
    "Ada gerbong tanpa pintu. Kaca terakhir menampilkan diriku membelakangiku. Di punggungnya ada tulisan JANGAN BIARKAN DIA KELUAR.",
  ],
  [
    -80,
    -176.5,
    "Halte barat",
    "Sari · loket",
    "Seorang masinis minta dua karcis. Dia membayar dengan koin berlubang. Kupandangi lubangnya dan kulihat mata adikku berkedip.",
  ],
  [
    80,
    -176.5,
    "Halte timur",
    "Damar · teknisi",
    "Rel wisata berakhir di pagar. Anehnya, tiap malam satu gerbong pulang penuh rombongan anak sekolah dari tiga puluh tahun lalu.",
  ],
  [
    -80,
    -206,
    "Akuarium",
    "Arga · patroli",
    "Retakan kaca tumbuh seperti tulisan tangan. Aku tempelkan telapak tanganku. Sesuatu menulis dari seberang. Namaku, lengkap dengan gelar yang belum kudapat.",
  ],
  [
    -32,
    -206,
    "Pujasera",
    "Sari · loket",
    "Sup di meja tujuh tak pernah dingin. Sejak kebakaran, tak ada yang berani memindahkan sendok di sebelah mangkuk kedua.",
  ],
  [
    4,
    -206,
    "Toilet umum",
    "Arga · patroli",
    "Di cermin kulihat pria berseragam putih mengangkat telepon. Aku membasuh muka. Saat menengadah lagi, tanganku menggenggam gagang telepon.",
  ],
  [
    35,
    -206,
    "Rumah dinas",
    "Ratri · paramedis",
    "Kunci lab kusimpan di rumah dinas. Kau boleh ambil. Sebelum kau masuk, ingat bahwa aku sendiri yang menandatangani izin percobaan itu.",
  ],
  [
    80,
    -206,
    "Rumah kaca",
    "Sari · loket",
    "Akar itu tumbuh mengelilingi sebuah kalung. Saat kuangkat, daunnya berbisik menggunakan suara anak yang dulu menunggu di bawah jam.",
  ],
  [
    -80,
    -241,
    "Terowongan servis",
    "Damar · teknisi",
    "Ada tiga pemutus di halaman timur lab. Injak cincin yang menyala. Balik badan. Ketika mulut pengeras suara memutih, tembak dengan UV.",
  ],
  [
    -31,
    -254,
    "Laboratorium",
    "Ratri · rekaman tersegel",
    "Dik, kau tewas dalam kebakaran malam itu. Aku menyalin ingatanmu ke pasien ketujuh belas. Setiap kali kau melangkah keluar, seluruh taman memulai malam itu lagi. Temui Operator di timur lab. Matikan suaranya sebelum ia meminjam suaramu.",
  ],
  [
    69,
    -245,
    "Safari",
    "Arga · patroli",
    "Kalau lampu mobilmu menyinari seragam di tengah jalan, jangan klakson. Terakhir kali kubunyikan, seluruh rerumputan berdiri dan berlari mengejarku.",
  ],
].map(([x, z, title, speaker, text], id) => ({
  x,
  z,
  title,
  speaker,
  text,
  id,
}));

Object.assign(badges, {
  tape1: ["Kepala pita", "Ambil satu kaset penjaga"],
  tape10: ["Suara dari sela pagar", "Temukan sepuluh kaset berbeda"],
  tape20: ["Perpustakaan malam", "Temukan dua puluh kaset berbeda"],
  tape30: ["Tak ada suara yang hilang", "Lengkapi tiga puluh transkrip"],
  tune: ["Satu frekuensi", "Temukan tiga kaset penugasan dalam satu shift"],
  field: ["Petugas teladan", "Penuhi tugas habitat pilihan petugas piket"],
  northfilm: ["Naik ke utara", "Temukan kedua kaset halte wisata"],
  signatures: ["Empat saksi", "Kumpulkan suara Sari, Damar, Arga dan Ratri"],
  lablog: ["Persetujuan", "Buka kesaksian Ratri dari laboratorium"],
  crown: ["Putus siaran", "Matikan ketiga pemutus Operator"],
  exact: [
    "Tanpa gema",
    "Tundukkan Operator tanpa terkena gelombang atau gagal menembak",
  ],
  oddnight: ["Deja vu", "Temukan enam rekaman dalam New Game+"],
  neons: ["Separuh film", "Ambil potret delapan spesies berbeda"],
  darkroom: ["Semua mata", "Potret kelima belas mutan dalam satu shift"],
  hardcard: ["Di ambang pintu", "Ambil kartu Karantina dalam mode Nightmare"],
  turn: ["Kesempatan kedua", "Amankan enam habitat setelah tertangkap"],
  rescuegrid: ["Protokol pulang", "Selamatkan Ratri dan siapkan penawar"],
  quietstep: ["Tahan napas", "Bersembunyi dalam loker selama enam detik"],
  returnhome: ["Karcis kedua", "Saksikan akhir sejati Kalang"],
});
Object.assign(endings, {
  true: [
    "Karcis kedua",
    "Putus putaran 017",
    "Ratri membuka pintu dan berjalan keluar sendirian. Kali ini ia mengingat kebakaran itu. Di telapak tangannya ada dua karcis berlubang. Ketika jam menunjukkan 02.01, penjaga di dalam kandang mulai menyebut nama mereka sendiri.",
  ],
});
Object.assign(shots, {
  rewind: [
    6,
    1.8,
    -238,
    6,
    2.65,
    -243,
    6,
    3.85,
    -251,
    "“Spesimen 017. Ulangi namamu.”",
  ],
  sever: [
    9,
    2.3,
    -241,
    6,
    1.55,
    -244,
    6,
    2.8,
    -251,
    "“Namaku tak muat di kalung itu.”",
  ],
  sisterRoad: [
    -5,
    1.45,
    57,
    -1,
    2,
    61,
    0,
    3.5,
    68,
    "Ratri melepas tanganmu. Untuk pertama kali, jam bergerak lagi.",
  ],
  secondTicket: [
    0,
    1.6,
    -149,
    0,
    1.35,
    -156,
    -3,
    1.7,
    -162,
    "“Dik, terima kasih sudah menunggu di peron.”",
  ],
});
cuts.true = ["rewind", "sever", "sisterRoad", "empty"];

const keeperCenter = { x: 6, z: -251 },
  keepers = [
    { x: 6, z: -242, name: "Selatan" },
    { x: -2, z: -256, name: "Barat" },
    { x: 14, z: -256, name: "Timur" },
  ];
let broadcast = null,
  tapeModel = null,
  keeperStage = null,
  keeperBoss = null;
const bossActive = () => !!broadcast;
const chronicleExit = () => !!run?.archive?.defeated;
const bossTarget = () =>
  broadcast ? keepers[broadcast.order[broadcast.stage]] : keepers[0];
const tapeNo = (id) => String(id + 1).padStart(2, "0");
function chronicleReset(retry, data) {
  broadcast = null;
  chronicleFilm("", 0);
  if (!run.archive) {
    const pool = [...pens.keys()];
    run.archive = {
      tapes: [],
      targets: [
        Math.floor(Math.random() * 9),
        9 + Math.floor(Math.random() * 11),
        20 + Math.floor(Math.random() * 8),
      ],
      subject: pool[Math.floor(Math.random() * pool.length)],
      capture: Math.random() < 0.5,
      defeated: false,
    };
  }
  cuts.true = run.plus
    ? ["rewind", "sever", "secondTicket", "sisterRoad", "empty"]
    : ["rewind", "sever", "sisterRoad", "empty"];
}
function nextTape() {
  if (!run?.archive) return null;
  return (
    closest(
      keeperTapes.filter(
        (o) =>
          !run.archive.tapes.includes(o.id) && (o.id !== 28 || run.labOpen),
      ),
    ) || null
  );
}
function tuned() {
  return run.archive.targets.every((id) => run.archive.tapes.includes(id));
}
function subjectDone() {
  const a = run.archive;
  return a.capture ? run.photos.has(a.subject) : pens.get(a.subject).done;
}
function keeperReady() {
  return hasPass && tuned() && run.archive.tapes.includes(28) && run.labOpen;
}
function chronicleObjective() {
  const a = run.archive;
  if (broadcast)
    return broadcast.armed
      ? [keeperCenter, "Operator"]
      : [bossTarget(), "Cincin " + bossTarget().name];
  let id = a.pin;
  if (id === "field" && !subjectDone()) {
    const b = pens.get(a.subject);
    if (b === enclosure)
      return a.capture
        ? [b.done ? b.rig?.root.position || b : b.mob, "Foto " + b.title]
        : [b, "Terminal"];
    return [
      { x: b.x - 5, z: b.z + (p.z > b.z ? 17 : -17) },
      "Pintu " + names[b.id],
    ];
  }
  if (!Number.isInteger(id) || a.tapes.includes(id))
    id = a.targets.find((i) => !a.tapes.includes(i)) ?? 28;
  if (id === 28 && !a.tapes.includes(id)) {
    if (!run.labKey && !run.labOpen) return [{ x: 35, z: -211 }, "Kunci lab"];
    if (!run.labOpen) return [{ x: -31, z: -243 }, "Pintu lab"];
  }
  if (!a.tapes.includes(id) && keeperTapes[id])
    return [keeperTapes[id], "Kaset " + tapeNo(id)];
  if (!hasPass || a.defeated) {
    run.pin = "main";
    return objective();
  }
  return [keepers[0], "Lingkar timur lab"];
}
function keeperPin(id) {
  run.archive.pin = id;
  run.pin = "story";
  resume();
  notify("Melacak " + chronicleObjective()[1], 3);
}

function commissioned() {
  const a = run.archive;
  return a.targets
    .map((id) => (a.tapes.includes(id) ? "✓ " : "") + keeperTapes[id].title)
    .join(" · ");
}
function chronicleJournal() {
  const a = run.archive,
    back = () => journal(),
    countNow = a.targets.filter((i) => a.tapes.includes(i)).length;
  const side = (a.capture ? "Potret " : "Isolasi ") + names[a.subject];
  const plus = run.plus
    ? "<p><b>Putaran kedua · halaman yang terbakar</b><br>Ratri, di kehidupan sebelumnya aku selalu memilih pintu selatan. Kali ini aku ingin tahu siapa yang tinggal untuk mematikan lampu.</p>"
    : "";
  let text =
    '<button id="archiveBack" style="float:right;padding:6px 10px;border:1px solid #a79875">← BUKU</button>' +
    "<p><b>Penugasan · " +
    countNow +
    "/3</b><br>Ambil kaset berlampu hijau kebiruan di tiga lokasi ini. Urutan bebas.<br>" +
    commissioned() +
    "</p>" +
    '<button id="trackFiles" class="line"><strong>◎ Lacak kesaksian</strong>' +
    (a.defeated
      ? "Kembali ke pintu selatan."
      : !tuned()
        ? "Cari tiga kaset yang ditandai segitiga di peta."
        : !a.tapes.includes(28)
          ? "Ambil kunci di rumah dinas, lalu kaset 29 di lab."
          : !hasPass
            ? "Ambil kartu Karantina untuk menyalakan pemutus."
            : "Sentuh pemutus selatan di arena timur lab.") +
    "</button>" +
    '<button id="trackSubject" class="line"><strong>' +
    (subjectDone() ? "✓ " : "○ ") +
    side +
    "</strong>Tugas sampingan acak · " +
    (subjectDone() ? "Selesai" : "Lacak habitat ini") +
    "</button>" +
    plus +
    "<p><b>Arsip · " +
    a.tapes.length +
    "/30 dalam shift ini</b><br>Ketuk judul untuk melacak atau membaca. Tanda ◇ berarti transkrip tersimpan dari shift lain.</p>";
  for (let t of keeperTapes) {
    let found = a.tapes.includes(t.id);
    text +=
      '<button class="line" data-tape="' +
      t.id +
      '"><strong>' +
      (found ? "✓ " : a.targets.includes(t.id) ? "▲ " : "○ ") +
      tapeNo(t.id) +
      " · " +
      t.title +
      "</strong>" +
      t.speaker +
      (!found && saved.has("tapelog" + t.id) ? " ◇" : "") +
      "</button>";
  }
  sheet("RADIO / 017", "Suara penjaga", text, [["KEMBALI", back]], back);
  $("archiveBack").onclick = back;
  $("trackFiles").onclick = () => keeperPin(null);
  $("trackSubject").onclick = () => keeperPin("field");
  document.querySelectorAll("[data-tape]").forEach(
    (btn) =>
      (btn.onclick = () => {
        const id = Number(btn.dataset.tape);
        if (a.tapes.includes(id) || saved.has("tapelog" + id))
          tapeSheet(keeperTapes[id], true);
        else keeperPin(id);
      }),
  );
}
function tapeSheet(t, replay = false) {
  const back = replay ? chronicleJournal : resume;
  let a = run.archive,
    owned = a.tapes.includes(t.id);
  const actions = [[replay ? "KEMBALI" : "LANJUTKAN", back]];
  if (!owned) actions.push(["LACAK KASET", () => keeperPin(t.id)]);
  if (!replay)
    actions.push(
      ["LACAK PENUGASAN", () => keeperPin(null)],
      ["ARSIP", chronicleJournal],
    );
  let plus = "";
  if (run.plus) {
    const echoes = [
      "Terselip di kotak kaset, foto Ratri kecil di depan loket. Di belakangnya, tanggal kebakaran diganti dengan tanggal hari ini.",
      "Ada suaramu setelah rekaman berakhir. Kau menyebut tiga nama penjaga yang akan hilang. Ketiganya masih bertugas.",
      "Pernah ada putaran saat Ratri pulang. Di putaran itu tak seorang pun membawa pulang karcis kedua.",
      "Di bawah label lama ada tulisan tanganmu. “Kalau kau lupa wajahku, tunggu sampai jam lewat pukul dua.”",
      "Ratri menjawab dari sisi B. “Pagi ini aku menyiapkan satu piring saja. Lalu aku menangis. Mungkin begini rasanya sembuh.”",
    ];
    plus =
      "<p><b>Sisi B · putaran kedua</b><br>" +
      echoes[Math.floor(t.id / 6)] +
      "</p>";
  }
  sheet(
    "PITA " + tapeNo(t.id) + " / " + t.speaker,
    t.title,
    (ratriClips["t" + t.id]?.text
      ? "<p>“" +
        ratriClips["t" + t.id].text +
        "”</p><details open class='tapeLog'><summary>" +
        (config.lang === "en" ? "Archive notes" : "Catatan arsip") +
        "</summary><p>" +
        t.text +
        "</p></details>"
      : "<p>“" + t.text + "”</p>") +
      plus +
      (a.targets.includes(t.id)
        ? "<p>Bagian penugasan · " +
          a.targets.filter((i) => a.tapes.includes(i)).length +
          "/3</p>"
        : ""),
    actions,
    back,
  );
  playTape(t.id);
}
function collectTape(t) {
  const a = run.archive;
  animateHand();
  a.tapes.push(t.id);
  earn("tapelog" + t.id);
  grace = Math.max(grace, 6);
  dogTimer = ambush = 0;
  if (a.pin === t.id) a.pin = null;
  let n = keeperTapes.filter((o) => saved.has("tapelog" + o.id)).length;
  for (let k of [1, 10, 20, 30]) if (n >= k) earn("tape" + k);
  if (a.tapes.includes(28)) earn("lablog");
  if (tuned()) earn("tune");
  if ([20, 21].every((i) => a.tapes.includes(i))) earn("northfilm");
  if (
    new Set(a.tapes.map((i) => keeperTapes[i].speaker.split(" ")[0])).size === 4
  )
    earn("signatures");
  if (run.plus && a.tapes.length >= 6) earn("oddnight");
  saveShift(true);
  tapeSheet(t);
}
function chronicleMap(c) {
  if (!run?.archive) return;
  c.save();
  for (const t of keeperTapes) {
    if (run.archive.tapes.includes(t.id)) continue;
    if (run.archive.targets.includes(t.id) || (t.id === 28 && tuned())) {
      c.fillStyle = "#ffcf6a";
      c.beginPath();
      c.moveTo(t.x, t.z - 2.5);
      c.lineTo(t.x - 2.3, t.z + 1.5);
      c.lineTo(t.x + 2.3, t.z + 1.5);
      c.fill();
    } else {
      c.fillStyle = "#73ffe5";
      c.fillRect(t.x - 0.9, t.z - 0.9, 1.8, 1.8);
    }
  }
  if (tuned()) {
    c.strokeStyle = "#ff6847";
    c.lineWidth = 0.8;
    c.beginPath();
    c.arc(keeperCenter.x, keeperCenter.z, 11, 0, Math.PI * 2);
    c.stroke();
  }
  c.restore();
}
function chronicleAct() {
  if (!run?.archive || death || hidden || enclosure || inRide()) return false;
  if (broadcast) {
    if (broadcast.armed) notify("Arahkan UV ke Operator saat mata memutih.", 2);
    else if (distance(p, bossTarget()) < 3.4) {
      broadcast.wave = null;
      broadcast.armed = true;
      broadcast.elapsed = 0;
      cool = 0;
      animateHand();
      effect(gateFX);
      notify("Bidik tubuh Operator. Lepaskan UV saat matanya putih.", 3.2);
    } else
      notify(
        "Dekati cincin emas di sisi " + bossTarget().name.toLowerCase() + ".",
        2,
      );
    return true;
  }
  if (!run.archive.defeated && near(keepers, 3.4)) {
    if (!keeperReady()) {
      notify(
        !tuned()
          ? "Cari tiga pita penugasan di Arsip."
          : !run.archive.tapes.includes(28)
            ? "Bawa kesaksian Ratri dari lab."
            : "Kartu Karantina dibutuhkan.",
        4,
      );
      return true;
    }
    sheet(
      "KARANTINA / SIARAN DARURAT",
      "Operator",
      "<p>“Spesimen 017, kembalilah ke tempat tidur.” Pada layar, kau melihat rekaman dirimu sendiri saat pertama kali membuka mata.</p><p>Putus tiga sambungan. Hindari lingkaran merah. Masuk ke cincin emas, tekan AKSI lalu bidik makhluk di tengah. Saat matanya putih, tembak UV. Keluar dari arena untuk membatalkan.</p>",
      [
        ["PUTUS SIARAN", beginBroadcast],
        ["KEMBALI", resume],
      ],
    );
    return true;
  }
  const tape = near(keeperTapes, 2.55);
  if (
    !tape ||
    run.archive.tapes.includes(tape.id) ||
    (tape.id === 28 && !run.labOpen)
  )
    return false;
  collectTape(tape);
  return true;
}
function beginBroadcast() {
  run.pin = "story";
  run.archive.pin = null;
  broadcast = {
    order: shuffled([0, 1, 2]),
    stage: 0,
    elapsed: 0,
    armed: false,
    wave: null,
    wait: 2,
    faults: 0,
  };
  dogTimer = ambush = 0;
  cool = 0;
  grace = 10;
  logCreature(
    "Operator",
    "Pengawas siaran Kalang. Hindari gema merah dan nyalakan pemutus emas. Tembak UV saat matanya putih.",
  );
  yaw = Math.atan2(p.x - keeperCenter.x, p.z - keeperCenter.z);
  pitch = 0.09;
  resume();
  notify("Masuki cincin emas. Hindari lingkaran merah.", 3);
  sfx("giant", 0.41, 0.82);
}
function bossUV() {
  const b = broadcast;
  if (!b) return false;
  if (!b.armed) {
    notify("Aktifkan pemutus emas terlebih dahulu.", 2);
    return true;
  }
  if (b.elapsed < 1) {
    notify("Tunggu mata putih.", 1);
    return true;
  }
  if (!(facing(keeperCenter) >= 0.83) || Math.abs(pitch) > 0.89) {
    notify("Bidik Operator di tengah!", 1);
    return true;
  }
  animateHand();
  run.stats.uv++;
  uvLightUntil = time + (reduce ? 0.08 : 0.27);
  sfx("glass", 0.36, 0.89);
  effect(radioFX);
  b.armed = false;
  b.elapsed = 0;
  b.wave = null;
  b.wait = 2;
  cool = 0;
  b.stage++;
  if (b.stage === 3) {
    run.archive.defeated = true;
    broadcast = null;
    earn("crown");
    if (!b.faults) earn("exact");
    grace = 13;
    run.pin = "main";
    saveShift(true);
    notify("Siaran putus. Di gerbang selatan, pilih Putus putaran 017.", 7);
  } else notify("Putus " + b.stage + "/3. Cari pemutus berikutnya.", 3);
  return true;
}
function operatorFight(dt) {
  let b = broadcast;
  if (distance(p, keeperCenter) > 17) {
    broadcast = null;
    grace = 8;
    cool = 0;
    notify("Kau meninggalkan arena. Sentuh pemutus untuk mengulang.", 4);
    return;
  }
  grace = Math.max(3, grace);
  dogTimer = ambush = 0;
  let target = bossTarget(),
    d = distance(p, target),
    action = mobile ? "AKSI" : "[ E ]";
  if (b.armed) {
    b.elapsed += dt;
    const limit = run.nightmare ? 4.5 : 6;
    $("hint").textContent =
      b.elapsed < 1
        ? "BIDIK OPERATOR"
        : bearing(keeperCenter) +
          " TEMBAK UV · " +
          Math.max(0, Math.ceil(limit - b.elapsed)) +
          " dtk";
    if (b.elapsed > limit) {
      b.armed = false;
      b.elapsed = 0;
      b.wait = 1.6;
      b.faults++;
      hurt(18, "Sambungan pulih");
    }
    return;
  }
  if (d < 3.4)
    $("hint").textContent = action + " PUTUS SAMBUNGAN " + (b.stage + 1) + "/3";
  else
    $("hint").textContent =
      bearing(target) +
      " PEMUTUS " +
      target.name.toUpperCase() +
      " · " +
      Math.ceil(d) +
      " m";
  if (b.wave) {
    b.wave.elapsed += dt;
    if (distance(p, b.wave) < b.wave.r)
      $("hint").textContent = "KELUAR DARI LINGKARAN MERAH";
    if (b.wave.elapsed > b.wave.span) {
      if (distance(p, b.wave) < b.wave.r) {
        b.faults++;
        hurt(20, "Gema Operator");
      }
      sfx("lock", 0.38, 0.77);
      b.wave = null;
      b.wait = 1.85 - b.stage * 0.24;
    }
  } else if ((b.wait -= dt) <= 0 && d >= 3.4) {
    b.wave = {
      x: p.x,
      z: p.z,
      r: 2.6 + b.stage * 0.32,
      span: run.nightmare ? 1.35 : 1.82,
      elapsed: 0,
    };
    sfx("giant", 0.28, 1.11);
  }
}
function chronicleTick(dt) {
  if (!run?.archive || death) return;
  if (broadcast) {
    operatorFight(dt);
    return;
  }
  if (subjectDone()) earn("field");
  if (run.photos.size >= 8) earn("neons");
  if (run.photos.size >= 15) earn("darkroom");
  if (run.nightmare && hasPass) earn("hardcard");
  if (completed >= 6 && run.deaths) earn("turn");
  if (run.rescue && run.pump) earn("rescuegrid");
  if (hidden && hideTime >= 6) earn("quietstep");
  if (hidden || inRide() || enclosure) return;
  const action = mobile ? "AKSI" : "[ E ]";
  if (!run.archive.defeated && near(keepers, 3.4))
    $("hint").textContent = action + " PEMUTUS SIARAN";
  const t = near(keeperTapes, 2.55);
  if (t && !run.archive.tapes.includes(t.id) && (t.id !== 28 || run.labOpen))
    $("hint").textContent = action + " AMBIL KASET " + tapeNo(t.id);
}

function makeCassette() {
  const root = groupIn(scene);
  const casePart = (color, x, y, z, w, h, d) =>
    box(color, x, y, z, w, h, d, 0, 0, 0, root);
  casePart(0x172426, 0, 0, 0, 0.69, 0.42, 0.094);
  casePart("#87d8bc", 0, 0.034, 0.051, 0.62, 0.236, 0.015);
  casePart(0x16262a, 0, 0.018, 0.064, 0.48, 0.145, 0.017);
  casePart("#ffe0a0", 0, -0.119, 0.061, 0.36, 0.038, 0.016);
  for (let s of [-1, 1]) {
    shape(
      "pole",
      "#ebdbb9",
      s * 0.157,
      0.024,
      0.078,
      0.119,
      0.019,
      0.119,
      pi * 0.5,
      0,
      0,
      root,
    );
    shape(
      "pole",
      0x0c1010,
      s * 0.157,
      0.024,
      0.089,
      0.05,
      0.017,
      0.05,
      pi * 0.5,
      0,
      0,
      root,
    );
  }
  compact(root);
  glow(0, 0, -0.1, 0x69e9bf, 2, 0.57, root);
  root.visible = false;
  return root;
}
function keeperRing(parent, r, w, color) {
  const mesh = new T.Mesh(
    new T.RingGeometry(r - w, r, 42),
    new T.MeshBasicMaterial({
      color,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    }),
  );
  mesh.rotation.x = -pi / 2;
  mesh.position.y = 0.12;
  parent.add(mesh);
  return mesh;
}
function createArena() {
  const floor = groupIn(scene),
    pads = keepers.map(({ x, z }) => {
      const base = groupIn(floor, x, 0, z);
      shape("pole", 0x2e393a, 0, 0.06, 0, 3.85, 0.1, 3.85, 0, 0, 0, base);
      for (let j = 0; j < 3; j++) {
        let y = 0.16 + j * 0.21;
        shape(
          "pole",
          j === 1 ? 0x473b2c : 0x141d1e,
          0,
          y,
          0,
          0.96 - j * 0.12,
          0.22,
          0.96 - j * 0.12,
          0,
          0,
          0,
          base,
        );
      }
      for (let i = 0; i < 12; i++) {
        const a = (i * pi) / 6;
        box(
          0xc2b083,
          1.32 * Math.sin(a),
          0.124,
          1.32 * Math.cos(a),
          0.064,
          0.032,
          0.24,
          0,
          a,
          0,
          base,
        );
      }
      compact(base);
      const ring = keeperRing(base, 1.77, 0.18, 0xffbb44);
      const halo = glow(0, 0.93, 0, 0xffb749, 5, 0.87, base);
      const eye = box(
        "#ffdb84",
        0,
        0.76,
        0,
        0.46,
        0.23,
        0.46,
        0,
        0.44,
        0,
        base,
      );
      return { ring, halo, eye };
    });
  const blast = keeperRing(floor, 1, 0.09, 0xff3c27),
    pulse = keeperRing(floor, 1, 0.3, 0xff6a33);
  return { floor, pads, blast, pulse };
}
// The Operator wears the silhouette of a broadcast tower. Its ribs surround
// the suspended signal lamp. Angled loudspeakers fan out behind the mask.
function createOperator() {
  const root = groupIn(scene, keeperCenter.x, 0, keeperCenter.z),
    body = groupIn(root),
    mask = groupIn(body, 0, 4.22, 0.27);
  const brassOx = surface(0x705033),
    ceramic = surface(0xc9bd91),
    tar = surface(0x18161d),
    light = new T.MeshBasicMaterial({ color: 0xff673c });
  const pipe = (part, mat, pts, radii) => sinew(part, mat, pts, radii, 10, 7);
  profile(
    body,
    tar,
    [
      [0.18, 1.08, 0.58],
      [0.35, 0.96, 0.65],
      [1.21, 0.41, 0.39],
      [2.15, 0.3, 0.23],
      [3.4, 0.56, 0.35],
      [3.62, 1.17, 0.32],
      [3.71, 0.35, 0.25],
      [4.32, 0.19, 0.18],
    ],
    (v, a, j) => {
      v[2] += 0.07 * Math.cos(13 * a);
      if (j === 0) v[1] += 0.29 * (1 + Math.cos(19 * a));
    },
    44,
  );
  const arms = [];
  for (let s of [-1, 1]) {
    for (let n = 0; n < 7; n++) {
      const y = 3.51 - 0.18 * n,
        w = 1.07 - n * 0.078;
      pipe(
        body,
        n % 3 === 1 ? brassOx : ceramic,
        [
          [s * 0.18, y, 0],
          [s * w, y + 0.05, 0.34],
          [s * 0.4, y - 0.24, 0.66],
        ],
        [0.072, 0.052, 0.007],
      );
    }
    for (let n = 0; n < 4; n++) {
      const x = s * (1.2 + n * 0.42);
      pipe(
        body,
        tar,
        [
          [s * 0.5, 3.66, -0.12],
          [x, 2.4 - n * 0.31, 0.54],
          [x + s * 0.4, 0.23, 0.66 - n * 0.69],
          [x + s * 1.4, 0.08, 0.92 - n * 0.64],
        ],
        [0.146, 0.063, 0.064, 0.021],
      );
    }
    const arm = groupIn(body, s * 0.98, 3.59, 0);
    arms.push(arm);
    pipe(
      arm,
      brassOx,
      [
        [0, 0, 0],
        [s * 0.83, -1.35, -0.38],
        [s * 0.92, -1.56, -0.24],
        [s * 1.06, -2.26, 0.54],
      ],
      [0.19, 0.108, 0.153, 0.082],
    );
    mass(arm, tar, s * 1.06, -2.36, 0.61, 0.19, 0.34, 0.154);
    for (let i = -2; i <= 2; i++)
      pipe(
        arm,
        ceramic,
        [
          [s * 1.06 + 0.05 * i, -2.42, 0.65],
          [s * 1.13 + 0.112 * i, -2.92, 0.85],
          [s * 1.04 + 0.168 * i, -3.23 + 0.05 * Math.abs(i), 1.36],
        ],
        [0.057, 0.042, 0.002],
      );
    compact(arm);
    for (let i = 0; i < 3; i++) {
      const yy = 4.32 + 0.78 * i,
        xx = s * (2.03 - 0.53 * i);
      pipe(
        body,
        brassOx,
        [
          [s * 0.33, 3.66, -0.22],
          [s * 1.12, yy - 0.43, -0.78],
          [xx, yy, -0.5],
        ],
        [0.131, 0.083, 0.086],
      );
      const speaker = groupIn(body, xx, yy, -0.5);
      speaker.rotation.x = 0.3;
      speaker.rotation.y = s * 0.27;
      const hornBell = profile(
        speaker,
        brassOx,
        [
          [-0.54, 0.13, 0.13],
          [0.17, 0.21, 0.21],
          [0.52, 0.47, 0.47],
          [0.56, 0.47, 0.47],
          [0.53, 0.423, 0.423],
          [0.165, 0.16, 0.16],
        ],
        null,
        15,
      );
      hornBell.rotation.x = pi / 2;
      mass(speaker, pitchMat, 0, 0, 0.33, 0.298, 0.296, 0.083);
      mass(speaker, light, 0, 0, 0.435, 0.067, 0.067, 0.071);
      // Bake each stationary horn into the torso once to reduce draw calls.
      speaker.updateMatrix();
      for (const child of [...speaker.children]) {
        child.updateMatrix();
        child.applyMatrix4(speaker.matrix);
        body.add(child);
      }
      body.remove(speaker);
    }
    mass(
      mask,
      pitchMat,
      s * 0.232,
      0.088,
      0.492,
      0.179,
      0.242,
      0.102,
      s * 0.31,
    );
    mass(mask, light, s * 0.232, 0.082, 0.582, 0.048, 0.105, 0.062);
    pipe(
      mask,
      tar,
      [
        [s * 0.236, 0.056, 0.582],
        [s * 0.212, -0.104, 0.537],
        [s * 0.23, -0.377, 0.423],
      ],
      [0.036, 0.025, 0.002],
    );
    for (let j = 0; j < 6; j++)
      pipe(
        mask,
        ceramic,
        [
          [s * (0.042 + j * 0.034), -0.238, 0.58],
          [s * (0.038 + j * 0.04), -0.398, 0.65],
          [s * (0.029 + j * 0.04), -0.52, 0.614],
        ],
        [0.024, 0.014, 0.002],
      );
  }
  mass(mask, ceramic, 0, 0.05, 0, 0.619, 0.81, 0.56);
  mass(mask, pitchMat, 0, -0.387, 0.43, 0.32, 0.329, 0.214);
  mass(body, light, 0, 2.93, 0.46, 0.23, 0.34, 0.23);
  compact(mask);
  compact(body);
  root.traverse((o) => {
    if (o.isMesh) o.castShadow = false;
  });
  const glowLamp = glow(0, 2.93, 0.75, 0xff4212, 4, 0.46, body);
  shadow(0, 0, 7, 6, root);
  return { root, mask, arms, body, light, glowLamp };
}
function showOperator(t, face, collapse = 0) {
  const r = (keeperBoss ??= createOperator());
  const armed = broadcast?.armed && broadcast.elapsed >= 1;
  r.root.visible = true;
  r.root.rotation.y = Math.atan2(
    face.x - keeperCenter.x,
    face.z - keeperCenter.z,
  );
  r.body.position.y = Math.sin(t * 2) * 0.061 - 4.7 * collapse;
  r.body.rotation.z = 0.042 * Math.sin(t * 1.5) + collapse * 0.25;
  r.mask.rotation.y = 0.16 * Math.sin(t * 1.96);
  r.mask.rotation.z = 0.27 * Math.cos(t * 2.33);
  r.mask.rotation.x = 0.26 + 0.14 * Math.sin(t * 2) - collapse;
  r.light.color.setHex(armed ? 0xffffff : 0xff5025);
  r.glowLamp.material.color.setHex(armed ? 0xc6eaff : 0xf33416);
  r.glowLamp.material.opacity = armed ? 0.94 : 0.36 + 0.2 * Math.sin(t * 4);
  r.arms.forEach((a, i) => {
    a.rotation.x = -(armed ? 1.27 : 0.37) + Math.sin(t * 2 + i) * 0.21;
    a.rotation.z = (i ? 1 : -1) * (0.21 + 0.17 * Math.sin(t * 1.7 + i));
  });
}
function chronicleRender(t, menu) {
  if (tapeModel) tapeModel.visible = false;
  if (keeperStage) keeperStage.floor.visible = false;
  if (keeperBoss) keeperBoss.root.visible = false;
  if (menu || !run?.archive || death) return;
  const tape = nextTape();
  if (tape && distance(p, tape) < 22) {
    const deck = (tapeModel ??= makeCassette());
    deck.visible = true;
    deck.position.set(
      tape.x,
      expansionY(tape.x, tape.z) + 1.14 + 0.058 * Math.sin(t * 2.3),
      tape.z,
    );
    deck.rotation.y = Math.atan2(p.x - tape.x, p.z - tape.z);
    deck.rotation.z = 0.16 * Math.sin(t);
  }
  if (distance(p, keeperCenter) > 39) return;
  const { floor, pads, blast, pulse } = (keeperStage ??= createArena());
  floor.visible = true;
  pads.forEach(({ ring, halo, eye }, i) => {
    const active = keepers[i] === bossTarget() && !run.archive.defeated;
    ring.material.color.setHex(active ? 0xffc75c : 0x559897);
    halo.visible = eye.visible = active;
    halo.material.opacity = 0.6 + 0.24 * Math.sin(t * 4);
  });
  const wave = broadcast?.wave;
  blast.visible = pulse.visible = !!wave;
  if (wave) {
    blast.position.set(wave.x, 0.18, wave.z);
    blast.scale.setScalar(wave.r);
    pulse.position.set(wave.x, 0.19, wave.z);
    pulse.scale.setScalar((wave.r * wave.elapsed) / wave.span);
  }
  if (broadcast) showOperator(t, p);
}
function chronicleFilm(name, u) {
  if (tapeModel) tapeModel.visible = false;
  if (keeperStage) keeperStage.floor.visible = false;
  if (keeperBoss) keeperBoss.root.visible = false;
  if (name === "rewind" || name === "sever") {
    earn("returnhome");
    showOperator(clock, cam.position, name === "sever" ? u * u : 0);
  }
}
