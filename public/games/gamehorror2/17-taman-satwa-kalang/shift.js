"use strict";
const shiftKey = "kalang.shift.2",
  settingsKey = "kalang.preferences";
function readLocal(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
let checkpoint = readLocal(shiftKey),
  signature = "",
  saveLocal = true,
  playingShift = false;
const config = Object.assign(
  {
    lite: false,
    quiet: false,
    music: true,
    sensitivity: 1,
    steady: matchMedia("(prefers-reduced-motion: reduce)").matches,
  },
  readLocal(settingsKey),
);
if (
  !Array.isArray(checkpoint?.notes?.traces) ||
  !Array.isArray(checkpoint?.road) ||
  !Array.isArray(checkpoint?.order) ||
  !Array.isArray(checkpoint?.pens) ||
  !Array.isArray(checkpoint?.relays) ||
  !Array.isArray(checkpoint?.notes?.photos) ||
  !Array.isArray(checkpoint?.notes?.freq)
)
  checkpoint = null;
const grades = ["Potato", "Low", "Medium", "High"];
if (!Number.isInteger(config.grade) || config.grade < 0 || config.grade > 3)
  config.grade = config.lite ? 1 : 2;
function applySettings() {
  window.kalangGrade = config.grade;
  config.lite = config.grade <= 1;
  rain.geometry.setDrawRange(0, [440, 930, 1900, 4200][config.grade]);
  muted = config.quiet;
  reduce = config.steady;
  ambience.mute();
  audio.forEach(
    (a) =>
      (a.muted =
        muted ||
        (!config.music &&
          (a === fxBank.abyss || a === score || a === pursuit))),
  );
  $("sound").textContent = "◖))  AUDIO " + (muted ? "OFF" : "ON");
  document.body.classList.toggle("steady", reduce);
  window.kalangLite = config.lite;
  renderer.shadowMap.enabled = !config.lite;
  resize();
  try {
    localStorage.setItem(settingsKey, JSON.stringify(config));
  } catch {}
}
function preferences(inGame) {
  const back = inGame ? resume : home;
  let entries = [
    [
      "grade",
      "Grafis",
      "Potato dan Low menghemat daya. Medium dan High memakai bayangan dinamis.",
    ],
    [
      "steady",
      "Gerakan tenang",
      "Redam goyangan kamera, hilangkan petir dan gerakan kamera sinematik.",
    ],
    ["music", "Musik", "Musik eksplorasi dan pengejaran."],
    ["quiet", "Hening", "Matikan semua suara."],
    [
      "sensitivity",
      "Kepekaan kamera",
      "Atur kecepatan mouse atau geser layar.",
    ],
  ];
  sheet(
    "DIVISI 17",
    "Pengaturan",
    entries
      .map(
        ([key, title, hint]) =>
          '<button class="line"><strong>' +
          title +
          " · " +
          (key === "grade"
            ? grades[config.grade]
            : key === "sensitivity"
              ? config[key] + "×"
              : config[key]
                ? "ON"
                : "OFF") +
          "</strong>" +
          hint +
          "</button>",
      )
      .join(""),
    [["KEMBALI", back]],
    back,
  );
  document.querySelectorAll("button.line").forEach(
    (el, i) =>
      (el.onclick = () => {
        let key = entries[i][0],
          levels = [0.55, 0.8, 1, 1.3, 1.65],
          scroll = $("card").scrollTop;
        config[key] =
          key === "grade"
            ? (config.grade + 1) % 4
            : key === "sensitivity"
              ? levels[(levels.indexOf(config[key]) + 1) % levels.length]
              : !config[key];
        applySettings();
        preferences(inGame);
        $("card").scrollTop = scroll;
      }),
  );
}
function saveShift(force = false) {
  if (!playingShift || !run) return;
  const token = [
    count(),
    completed,
    run.photos.size,
    run.radio,
    run.rescue,
    run.pump,
    run.phone,
    run.traces.length,
    hasPass,
    evidence,
    run.deaths,
    run.crates?.length,
    run.archive?.tapes?.length,
    run.dread?.sightings?.length,
    run.labKey,
    run.labOpen,
    run.bag?.hp,
    run.bag?.flares,
    Math.floor(time / 30),
    death,
  ].join("|");
  if (!force && signature === token) return;
  signature = token;
  // Save durable objectives, never an enemy position or an interrupted chase.
  const safe = closest(
    nodes.filter((n) => !blocked(n.x, n.z) && Math.abs(n.z) > 16),
  );
  checkpoint = {
    expedition,
    technician,
    time,
    evidence,
    hasPass,
    road: [safe.x, safe.z],
    order: [...spawnOrder],
    pens: [...pens.values()].filter((b) => b.done).map((b) => b.id),
    relays: relays.map((r) => r.done),
    notes: {
      ...run,
      traces: [...run.traces],
      deaths: run.deaths + Number(death),
      photos: [...run.photos],
    },
  };
  try {
    localStorage.setItem(shiftKey, JSON.stringify(checkpoint));
    saveLocal = true;
  } catch {
    saveLocal = false;
  }
}
function loadShift(data) {
  run = {
    ...data.notes,
    traces: [...data.notes.traces],
    photos: new Map(data.notes.photos),
  };
  for (let [id, photo] of run.photos) {
    if (
      !pens.has(id) ||
      !/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(photo?.img) ||
      !(photo.digit == null || Number.isInteger(photo.digit))
    )
      run.photos.delete(id);
  }
  time = data.time;
  evidence = data.evidence;
  hasPass = data.hasPass;
  spawnOrder = data.order;
  relays.forEach((r, i) => setRelay(r, data.relays[i]));
  for (let id of data.pens) {
    let b = pens.get(id);
    if (!b || b.done) continue;
    b.done = true;
    completed++;
    b.beacon.material.color.setHex(0x39ff94);
    b.bulb.material = materials["#ffcf90"];
  }
}
function continueShift() {
  expedition = checkpoint.expedition;
  technician = checkpoint.technician;
  start(false, checkpoint);
}
function newShift(kind) {
  function launch() {
    fieldMode = kind;
    expedition = !["classic", "technician"].includes(kind);
    technician = kind === "technician";
    start(false);
  }
  if (!checkpoint) return launch();
  sheet(
    "BUKU PIKET",
    "Mulai shift baru?",
    "<p>Progres shift lama dan foto akan diganti. Koleksi akhir dan prestasi tetap tersimpan.</p>",
    [
      ["MULAI BARU", launch],
      ["KEMBALI", home],
    ],
    home,
  );
}
function homeActions() {
  const status = checkpoint
    ? (checkpoint.expedition
        ? "EKSPEDISI"
        : checkpoint.technician
          ? "TEKNISI"
          : "KLASIK") +
      " · " +
      checkpoint.relays.filter(Boolean).length +
      "/6"
    : "";
  return [
    ...(checkpoint ? [["LANJUT · " + status, continueShift]] : []),
    ["EKSPEDISI   →", () => newShift("expedition")],
    ["MODE LAIN", modes],

    ["CARA MAIN", help],
    ["PRESTASI", () => journal(2, true)],
    ["ARSIP 017", archiveStart],
    ["PENGATURAN", () => preferences(false)],
  ];
}
window.addEventListener("pagehide", () => saveShift(true));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    saveShift(true);
    pause();
  }
});

function hasEnding() {
  return Object.keys(endings).some((id) => saved.has(id));
}
function modes() {
  const links = [
    ["KLASIK", () => newShift("classic")],
    ["SHIFT TEKNISI", () => newShift("technician")],
    ["NIGHTMARE", () => newShift("nightmare")],
  ];
  if (hasEnding()) links.push(["NEW GAME +", () => newShift("plus")]);
  sheet(
    "PILIH SHIFT",
    "Mode lain",
    "<p><b>Klasik</b> · Aktifkan enam relai di luar kandang.<br><b>Shift Teknisi</b> · Pecahkan rangkaian listrik di setiap relai.</p><p><b>Nightmare</b> · Ekspedisi dengan pemburu cepat, persediaan minim dan serangan fatal.</p><p><b>New Game +</b> · " +
      (hasEnding()
        ? "Ingatan tambahan mulai terbuka."
        : "Tamatkan satu akhir untuk membuka ingatan baru.") +
      "</p>",
    [...links, ["KEMBALI", home]],
    home,
  );
}
function archiveStart() {
  sheet(
    "KASET / 00",
    "The Zoo Remembers",
    "<p>Di laci pos jaga, kau menemukan dua karcis. Tanggal keduanya sama. Di satu karcis tertulis nama Ratri. Karcis lain masih hangat.</p><p>Mulai Ekspedisi lalu buka <b>Buku → Arsip</b>. Temukan tiga pita pilihan dan ikuti petunjuk menuju laboratorium di utara rel. Gunakan radio di Tas untuk mencari rekaman.</p><p>" +
      (saved.has("true")
        ? "Saluran 017 sudah sunyi."
        : hasEnding()
          ? "Ada langkah kakimu di sisi lain gerbang."
          : "“Kamu pernah bekerja di sini. Kenapa kamu tidak ingat?”") +
      "</p>",
    [["KEMBALI", home]],
    home,
  );
}
