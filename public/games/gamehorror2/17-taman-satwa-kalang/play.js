"use strict";
const audio = ["malam", "terkam", "buru", "rayap", "ratap", "rantai"].map(
  (n) => new Audio(n + ".mp3"),
);
let [night, cry, breath] = audio,
  muted = false;
audio.push(...storyAudio, ...Object.values(fxBank));
night.loop = breath.loop = true;
night.volume = 0.42;
cry.volume = 0.46;
breath.volume = 0;
function play(a) {
  a.play().catch(() => {});
}
function roar(rate = 1) {
  cry.pause();
  cry.currentTime = 0;
  cry.playbackRate = rate;
  play(cry);
}
$("sound").onclick = () => {
  config.quiet = !muted;
  applySettings();
};
let technician = false;
let evidence = false;
const surgery = { x: 0, z: -78.32 };
let hasPass = false,
  mode = "title",
  p = {},
  hunter = {},
  yaw = 0,
  pitch = 0,
  time = 0,
  clock = 0,
  step = 0,
  stamina = 100,
  cool = 0,
  hidden = false,
  hideTime = 0,
  stun = 0,
  active = false,
  grace = 0,
  target,
  think = 0,
  scare = 0,
  kind = 0,
  events = new Set(),
  messageUntil = 0,
  death = false,
  keys = {},
  joyX = 0,
  joyY = 0,
  drag,
  stickId,
  dragX,
  dragY;
const mobile = matchMedia("(pointer:coarse)").matches;
let reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const count = () => relays.filter((a) => a.done).length;
const title = "<small>TAMAN SATWA</small><h1>KALANG</h1>";
function page(name, html, buttons) {
  endMonitor();
  if (playingShift && mode === "play" && !death) saveShift(name === "pause");
  mode = name;
  $("card").className = "";
  $("card").innerHTML = html;
  $("card").scrollTop = 0;
  $("screen").className =
    name === "book"
      ? "log"
      : name === "map"
        ? "map"
        : name === "title"
          ? "front"
          : "";
  for (let [label, fn] of buttons) {
    let btn = document.createElement("button");
    btn.textContent = label;
    btn.onclick = fn;
    if (label === buttons[0][0]) btn.className = "primary";
    $("card").append(btn);
  }
  $("hud").hidden = true;
  $("rainGlass").hidden = true;
  document.body.classList.remove("nv");
  $("screen").hidden = false;
  $("card").scrollTop = 0;
  $("sound").hidden = name === "book" || name === "map" || name === "panel";
  keys = {};
  resetStick();
  drag = null;
  document.exitPointerLock?.();
  stopTape();
  audio.forEach((a) => a.pause());
  ambience.halt();
}
function home() {
  if (playingShift) saveShift(true);
  dreadClear();
  clearWeathering();
  playingShift = false;
  practiceShift = false;
  hideEcho();
  page(
    "title",
    title +
      '<div class="subtitle">THE ZOO REMEMBERS</div><p>' +
      (saved.has("true")
        ? "Ratri sudah pulang. Siapa yang masih mengetuk?"
        : hasEnding()
          ? "Kau sudah keluar. Kenapa gerbangnya terkunci dari luar?"
          : "Semua satwa sudah masuk kandang.<br>Kenapa masih ada yang berjalan di luar?") +
      "</p>",
    homeActions(),
  );
}
function help() {
  sheet(
    "BUKU PENJAGA",
    "Shift malam",
    config.lang === "en"
      ? "<p>Start with Story. Gold marks your goal, mint marks your next turn. Tap the objective to open the map.</p><p>Enter any six enclosures through the green gates. Aim UV at a mutant, then solve the yellow terminal. Collect the quarantine keycard and return to the south gate.</p><p>Drag to look, push the stick past its rim to sprint. Desktop controls are WASD, Shift, E to use, Space for UV, F to photograph, M for map, J for log and B for bag. Hide in blue lockers and hold C to quiet your breathing.</p><p>Tap the zone name or press K for your compass. Fire UV at a UV-17 tank from over 5.5 m away. Use a hydrant to recharge UV and stamina.</p><p>Bag → Tactics (I) includes crouch and crawl (Z), lean (Q/V), thermal (T), bottles (G), barricades (Y), CCTV and power. Watch your composure ◉ and noise ▸.</p>"
      : "<p><b>Cerita</b> · Mulai dari karcis Ratri. Ikuti penanda emas ke tujuan atau penanda hijau ke belokan berikutnya. Ketuk tujuan di kiri atas untuk membuka peta.<br><b>Ekspedisi</b> · Masuki enam kandang pilihan dari utara atau selatan. Gunakan UV dan pecahkan puzzle di terminal kuning. <br><b>Klasik dan Teknisi</b> · Aktifkan enam relai merah. Ambil kartu di Karantina, lalu kembali ke gerbang selatan. Hindari Si Tanduk. Jangan berlari dekat Si Perayap. Tatap Ibu Kabut. Sorot anjing hitam dengan UV.<br><br>" +
          (mobile
            ? "Geser layar untuk melihat. Dorong stik melewati batas atas untuk lari. Tekan AKSI untuk berinteraksi."
            : "<b>WASD</b> bergerak · <b>Shift</b> lari · <b>Mouse</b> atau <b>← →</b> menoleh · <b>E</b> berinteraksi · <b>M</b> peta · <b>Esc</b> jeda.") +
          "<br><br>Arahkan <b>UV " +
          (mobile ? "" : "[Spasi]") +
          "</b> ke wajahnya dalam jarak 15 m. Busur merah menunjukkan arah bahaya. Bidik sampai titik ungu lalu tembak UV. Dalam 4 m, UV pulih lebih cepat dan napas bertambah. Sembunyi di loker biru. Buka BUKU (J) untuk melacak misi. FOTO (F) tiga mutan berbeda untuk mencari Ratri. Buka TAS (B) untuk perban, radio, suar dan mode malam. Di loker tahan C atau TAHAN NAPAS.</p><p>Ketuk nama zona atau tekan K untuk melihat kompas misi. Tembak tabung UV-17 dari luar radius 5,5 m. Buka hidran biru dengan AKSI untuk mengisi UV dan stamina.</p><p>TAS → TAKTIK (I) · Merunduk atau merangkak (Z), intip (Q/V), termal (T), lempar botol (G), barikade (Y), CCTV dan genset. Simbol ◉ menunjukkan ketenangan. Batang ▸ menunjukkan bunyi langkah. Tekan P untuk meluruskan pandangan.</p>",
    [["KEMBALI", home]],
    home,
  );
}
function notify(msg, d = 3.6) {
  $("note").classList.toggle("dialHint", /^(Compass|Kompas) ·/.test(msg));
  $("note").textContent = msg;
  messageUntil = time + d;
}
function start(retry, data = null) {
  playingShift = true;
  signature = "";
  hideEcho();
  resetPens(retry);
  resetStory(retry);
  breath.volume = 0;
  if (!retry) {
    time = 0;
    relays.forEach((r) => delete r.circuit);
    resetThreats();
    ambience.reset();
    events.clear();
    evidence = false;
    hasPass = false;
    relays.forEach((a) => setRelay(a, false));
    if (data) loadShift(data);
  }
  $("note").textContent = $("hint").textContent = "";
  p = { x: expedition ? -5 : 0, z: 62 };
  yaw = pitch = step = cool = stun = scare = think = 0;
  uvLightUntil = 0;
  winded = false;
  stamina = 100;
  death = hidden = false;
  active = !!count();
  dogTimer = 0;
  dogNext = time + 18 + Math.random() * 10;
  species = spawnOrder[count() - 1] ?? 0;
  ambush = charge = 0;
  watching = false;
  nextEvent = time + 9 + Math.random() * 10;
  hunter = { x: 20, z: 20 };
  grace = 9;
  if (retry && count() === 6) {
    p = { x: -20, z: 20 };
    yaw = -pi / 2;
  }
  if (data)
    fieldMode = run.plus
      ? "plus"
      : run.nightmare
        ? "nightmare"
        : expedition
          ? "expedition"
          : technician
            ? "technician"
            : "classic";
  if (data) {
    p = { x: data.road[0], z: data.road[1] };
    if (blocked(p.x, p.z)) p = { x: 0, z: 62 };
  }
  kitReset(retry, data);
  resetExpansion();
  resetFrontier();
  chronicleReset(retry, data);
  campaignReset(retry, data);
  dreadReset(retry, data);
  resetWeathering();
  ecosystem.reset();
  fieldHands.reset();
  resetField();
  tanksReset();
  if ((retry || data) && active) spawn(39);
  saveShift(true);
  if (!data && !retry && run.route?.mode === "campaign") rememberChapter();
  if (data) {
    resume();
    notify(
      "Shift dilanjutkan dari persimpangan terdekat. Buka Buku untuk memilih misi.",
    );
    return;
  }
  if (retry && config.assist && !run.nightmare && run.deaths >= 2) {
    grace = 18;
    run.bag.bandages = Math.max(1, run.bag.bandages);
  }
  if (retry) resume();
  else beginFilm(campaignIntro());
  notify(
    retry
      ? expedition
        ? "Kandang yang sudah aman tetap tersimpan."
        : "Relai yang menyala tetap aktif."
      : expedition
        ? "Masuki 6 kandang pilihan. Cari terminal kuning di tengah."
        : technician
          ? "Shift Teknisi • Pecahkan rangkaian di setiap relai."
          : "Relai pertama di depanmu. Dekati lampu merah.",
    5,
  );
}
function lock() {
  if (!mobile && (navigator.userActivation?.isActive ?? true))
    renderer.domElement.requestPointerLock?.()?.catch(() => {});
}
function resume() {
  stopTape();
  if ($("card").querySelector("[data-testing]")) ambience.halt();
  mode = "play";
  $("hud").hidden = false;
  $("screen").hidden = $("sound").hidden = true;
  lock();
  ambience.begin();
  play(night);
  play(breath);
  play(lament);
  play(score);
  play(pursuit);
}
function pause() {
  if (mode !== "play" || death) return;
  page(
    "pause",
    "<small>SHIFT DITUNDA</small><h2>Jeda</h2><p>" +
      (expedition
        ? completed + " / 15 kandang aman. Buka Karantina dengan 6 kandang. "
        : "" + count() + " / 6 relai aktif. ") +
      (mobile
        ? "Geser layar untuk melihat."
        : "WASD bergerak · Shift lari · E aksi · Spasi UV · M peta") +
      "<br>Loker biru membuat pemburu kehilangan jejak.<br>Klinik di utara menyimpan Arsip 017.<br>" +
      (saveLocal
        ? "Progres tersimpan di perangkat ini."
        : "Progres hanya tersimpan selama halaman ini terbuka.") +
      "</p>",
    [
      ["LANJUTKAN", resume],
      ["BUKU PIKET", () => journal()],
      ["TAS", pack],
      ["MODE FOTO", photoStudio],
      ["7 POS PANTAU", () => wingsMenu()],
      ["PENGATURAN", () => preferences(true)],
      ["MENU UTAMA", home],
    ],
  );
  terrorPause();
}
function finish() {
  if (campaignDeath()) return;
  saveShift(true);
  let t = Math.floor(time / 60) + " menit " + Math.floor(time % 60) + " detik";
  page(
    "end",
    "<small>" +
      (expedition ? completed + " / 15 KANDANG" : count() + " / 6 RELAI") +
      " &nbsp; • &nbsp; " +
      t +
      "</small><h2>" +
      "Kau ditemukan.</h2><p>" +
      (casualty
        ? casualty.title + " menangkapmu. " + casualty.tip
        : run.lastWound ||
          "" +
            [
              "Si Tanduk menangkapmu. Gunakan UV lalu belok ke jalur lain.",
              "Si Perayap mendengar larimu. Berjalanlah atau gunakan UV saat ia menerjang.",
              "Ibu Kabut bergerak saat kamu berpaling. Tatap wajahnya sambil mundur.",
            ][species] +
            "") +
      "</p>",
    [
      ["COBA LAGI", () => start(true)],
      ["MENU UTAMA", home],
    ],
  );
}
function atlas(floor) {
  const cycle = typeof floor === "number";
  if (mode === "map" && !cycle) {
    resume();
    return;
  }
  if ((!cycle && mode !== "play") || death) return;
  if (!cycle) floor = p.x > 107 ? 3 : p.z < -114 ? 1 : 0;
  page(
    "map",
    '<canvas width="740" height="740" id="map"></canvas><p>Merah · relai &nbsp; Hijau · aktif &nbsp; Biru · loker<br>□ · arsip klinik &nbsp; ▲ · kamu &nbsp; ◆ · gerbang selatan</p>',
    [
      ["TUTUP PETA", resume],
      ["TAMAN", () => atlas(0)],
      ["UTARA", () => atlas(1)],
      ["SEMUA", () => atlas(2)],
      ["TIMUR", () => atlas(3)],
    ],
  );
  let c = $("map").getContext("2d");
  $("card").querySelectorAll("button")[floor + 1].classList.add("chosen");
  c.translate([370, 370, 230, -307][floor], [477, 943, 580, 712][floor]);
  c.letterSpacing = "0px";
  const zoom = floor === 2 ? 1.98 : floor === 3 ? 3.8 : 3.32;
  c.scale(zoom, zoom);
  c.textAlign = "center";
  c.font = "bold 5.6px monospace";
  c.fillStyle = "#293738";
  c.fillRect(-108, -168, 216, 236);
  drawNorthMap(c);
  c.save();
  expansionMap(c);
  c.restore();
  c.save();
  frontierMap(c);
  c.restore();
  blocks.forEach(({ x, z }, i) => {
    c.fillStyle = "#101a1b";
    c.fillRect(x - 16, z - 16, 32, 32);
    c.fillStyle = "#b7b6a3";
    c.fillText(names[i], x, z + (i === 11 ? -5 : 1), 30);
    if (i === 11) {
      c.fillStyle = "#293738";
      c.fillRect(-16, -83, 32, 6);
      if (!evidence) {
        c.fillStyle = "#eee";
        c.fillRect(-2, -82, 4, 4);
      }
    }
  });
  for (let b of pens.values()) {
    c.fillStyle = b.done ? "#85ff95" : "#ffba50";
    c.fillRect(b.x - 1.7, b.z + 4, 3.4, 3.4);
    c.fillStyle = "#95cfc2";
    for (let s of [-1, 1]) c.fillRect(b.x - 7, b.z + s * 14 - 2, 4, 4);
  }
  $("map").nextElementSibling.innerHTML =
    (expedition
      ? "Isolasi " + completed + "/15 · Pilih 6 kandang"
      : "Merah · relai") +
    " · ○ tujuan · + peti<br>■ terminal · Biru loker · Hijau aman<br>▲ putih kamu · ▲ emas kaset tugas · ◆ keluar";
  for (let a of expedition ? spots : [...spots, ...relays]) {
    c.fillStyle = a.done ? "#86ee95" : a.light ? "#fa5444" : "#59cee7";
    c.beginPath();
    c.arc(a.x, a.z, 2.65, 0, 7);
    c.fill();
  }
  if (count() === 6) {
    c.fillStyle = "#293738";
    c.fillRect(-3, -16, 6, 32);
    c.fillStyle = "#e7dbbe";
    c.fillText("KARANTINA", 0, -7);
    if (!hasPass) {
      c.fillStyle = "#ffdc49";
      c.fillRect(-1.5, -2, 6, 4);
    }
  }
  c.fillStyle = "#ffcb86";
  c.font = "6px Georgia";
  c.fillText("◆", 0, 68);
  c.fillText("U", 0, -278);
  c.save();
  dreadMap(c);
  kitMap(c);
  chronicleMap(c);
  campaignMap(c);
  c.restore();
  let [g] = objective();
  missionMap(c, floor);
  c.strokeStyle = "#fff6bc";
  c.beginPath();
  c.arc(g.x, g.z, 7, 0, 7);
  c.stroke();
  c.translate(p.x, p.z);
  c.rotate(-yaw);
  c.fillStyle = "white";
  c.beginPath();
  c.moveTo(0, -3);
  c.lineTo(2.4, 2);
  c.lineTo(0, 1);
  c.lineTo(-2.4, 2);
  c.fill();
}
function near(list, r = 2.9) {
  return list.find((a) => distance(a, p) < r);
}
function setRelay(a, on) {
  a.done = on;
  a.light.material.color.setHex(on ? 0x26ff87 : 0xff2410);
  a.bulb.material = new T.MeshBasicMaterial({
    color: on ? 0x83ffac : 0xff3017,
  });
}
function spawn(min = 26) {
  let choices = nodes
    .filter((n) => distance(n, p) > min)
    .sort((a, b) => distance(a, p) - distance(b, p));
  hunter = { ...choices[Math.floor(Math.random() * 2)] };
  think = 0;
  stun = 0;
}
let scareSide = 1;
function fright(n, d = 0.65) {
  scareSide = Math.random() < 0.5 ? -1 : 1;
  if (death) return;
  kind = n;
  if (n === 6)
    ambience.sound(
      "bisik",
      0.73,
      { x: p.x + Math.cos(yaw), z: p.z - Math.sin(yaw) },
      0.93,
    );
  scare = startleLength = d;
  if (n === 9) {
    roar(0.76);
    return;
  }
  if (n === 5 || n === 6) {
    cue(n - 2, between(0.8, 1.17));
    return;
  }
  if (n === 3) {
    cue(5, 0.81);
    return;
  }
  roar([1, 0.7, 1.32, 0.86, 1.07][n]);
}
function act() {
  if (field17.cam >= 0) return endMonitor();
  if (mode !== "play" || death) return;
  if (enclosure && !enclosure.done && distance(enclosure, p) < 3.2) {
    consolePen(enclosure);
    return;
  }
  if (hidden) {
    hidden = false;
    notify(
      hideTime >= 3
        ? "Jalur aman sebentar. Lari!"
        : "Kamu keluar terlalu cepat!",
      2,
    );
    grace = hideTime >= 3 ? 5 : 1;
    return;
  }
  if (inRide() && expansionAct()) return;
  if (campaignAct() || dispatchAct() || frontierAct()) return;
  if (tanksAct() || chronicleAct() || expansionAct() || kitAct() || storyAct())
    return;
  if (!evidence && distance(p, surgery) < 3.4) {
    evidence = true;
    animateHand();
    earn("archive");
    cool = 0;
    grace = 5;
    ambience.sound("saklar", 0.5, surgery, 0.8);
    notify(
      "Arsip 017 • Semua penjaga diubah menjadi satwa. Bawa bukti ini keluar.",
      6,
    );
    return;
  }
  if (near(spots)) {
    hidden = true;
    dreadHide();
    ambience.sound("saklar", 0.44, null, 0.7);
    hideTime = 0;
    notify("Jangan bergerak. Tunggu sampai napasnya menjauh.");
    return;
  }
  if (count() === 6 && !hasPass && distance(p, keyDesk) < 3) {
    hasPass = true;
    animateHand();
    ambience.sound("saklar", 0.65, keyDesk, 1.25);
    stamina = 100;
    fright(0, 0.8);
    stun = 4;
    cool = 0;
    notify(
      "Kartu diterima. Pilih akhir di gerbang selatan, atau lanjutkan misi di Buku.",
      5,
    );
    return;
  }
  if (distance(p, exit) < 3.4) {
    if (hasPass) {
      if (!terrorEscape()) chooseExit();
    } else notify("Gerbang masih terkunci.");
    return;
  }
  let a = near(relays);
  if (!a || a.done) return;
  if (expedition) {
    notify("Aktifkan relai dari dalam kandang.");
    return;
  }
  if (technician) return panel(a);
  powerOn(a);
}
function powerOn(a) {
  setRelay(a, true);
  animateHand();
  ambience.sound("saklar", 0.68, a);
  active = true;
  let n = count();
  dogTimer = ambush = 0;
  species = spawnOrder[n - 1];
  charge = 0;
  watching = false;
  nextEvent = time + 9 + Math.random() * 11;
  if (n === 1) {
    spawn();
    grace = 6;
    fright(1);
    notify("Dia terbangun. Buka peta untuk mencari relai berikutnya.", 6);
  }
  if (n > 1) {
    let msg = [
      "Si Tanduk kembali. Gunakan UV atau loker biru.",
      "Si Perayap menerjang saat kamu berlari. Jalan pelan.",
      "Tatap Ibu Kabut agar ia berhenti bergerak.",
    ][species];
    if (n === 6) msg += " Masuk Karantina dari utara atau selatan.";
    notify(msg, n === 6 ? 8 : 5);
    grace = Math.max(grace, 3.5);
    cool = Math.min(cool, 3);
    if (Math.random() < 0.56) fright([1, 5, 6][species], 0.78);
    else cue([5, 3, 4][species], 0.8);
  }
}
let uvLightUntil = 0;
function counterFlash(who) {
  if (distance(p, who) > 4) return false;
  cool = 6;
  stamina = Math.min(100, stamina + 30);
  notify("UV dekat · +30 napas · 6 dtk", 2.3);
  return true;
}
function updateDanger(dist) {
  const b = enclosure,
    ring = $("alertRing");
  const other = dreadTarget();
  const predator = hidden
    ? null
    : doorway?.seen
      ? lurker.position
      : b
        ? !b.done && b.freeze <= 0
          ? b.mob
          : null
        : dogTimer > 0
          ? dog.body.position
          : other || (dist < 15 && stun <= 0 ? hunter : null);
  const range = predator ? distance(p, predator) : Infinity;
  const visible = range < 15 && (b || dogTimer > 0 || clear(p, predator));
  ring.hidden = !visible;
  const limit = doorway?.seen ? 0.58 : b || dogTimer > 0 ? 0.55 : 0.68;
  const ready = visible && cool <= 0 && facing(predator) > limit;
  $("dot").classList.toggle("locked", !!ready);
  $("burst").classList.toggle("locked", !!ready);
  if (!visible) return;
  ring.style.transform =
    "translate(-50%,-50%) rotate(" +
    (yaw - Math.atan2(p.x - predator.x, p.z - predator.z)) +
    "rad)";
  ring.classList.toggle("close", range <= 4 || !!(b?.aim && b.age < b.phase));
  ring.classList.toggle("ready", !!ready);
}
function uv() {
  if (mode !== "play" || hidden || death) return;
  if (bossActive()) {
    bossUV();
    return;
  }
  if (cool > 0) return;
  if (tanksUV()) return;
  run.stats.uv++;
  uvLightUntil = time + (reduce ? 0.08 : 0.27);
  cool = 14;
  if (
    doorway?.seen &&
    facing(lurker.position) > 0.58 &&
    distance(p, lurker.position) < 15
  ) {
    doorway = null;
    cool = 2;
    cue(5, 1.45);
    notify("Bayangan lenyap. Jalur aman.", 2);
    return;
  }
  if (dreadUV() || penUV()) return;
  if (
    dogTimer > 0 &&
    distance(p, dog.body.position) < 15 &&
    facing(dog.body.position) > 0.55
  ) {
    dogTimer = 0;
    if (!counterFlash(dog.body.position)) notify("Anjing hitam kabur.", 1.7);
    return;
  }
  if (
    active &&
    distance(p, hunter) < 15 &&
    clear(p, hunter) &&
    facing(hunter) > 0.68
  ) {
    stun = 5;
    if (!counterFlash(hunter)) notify("Ia lumpuh selama 5 detik. Lari!");
  } else notify("UV kosong. Isi ulang 14 detik.", 2);
}
function facing(a) {
  return (
    ((p.x - a.x) * Math.sin(yaw) + (p.z - a.z) * Math.cos(yaw)) / distance(a, p)
  );
}
onkeydown = (e) => {
  if (bindingKey(e)) return;
  const mapped = boundCode(e.code);
  if (mapped !== e.code)
    e = {
      code: mapped,
      repeat: e.repeat,
      preventDefault: e.preventDefault.bind(e),
    };
  keys[e.code] = true;
  if (e.repeat) return;
  if (mode === "film") {
    if (["Space", "Escape", "Enter"].includes(e.code)) {
      e.preventDefault();
      skipFilm();
    }
    return;
  }
  if (mode === "book") {
    if (["KeyJ", "KeyB", "KeyR", "Escape"].includes(e.code)) bookBack();
    return;
  }
  if (mode === "play" && !death) {
    if (field17.cam >= 0) {
      if (["Escape", "KeyE"].includes(e.code)) endMonitor();
      return;
    }
    if (e.code === "KeyP") pitch = 0;
    if (e.code === "KeyK") return fieldHands.inspectDial();
    if (e.code === "KeyI") return fieldPanel();
    if (/^Key[ZQVTYG]$/.test(e.code))
      return fieldUse(e.code.at(-1).toLowerCase());
    const tool = { KeyX: "flare", KeyH: "bandage", KeyN: "nv", KeyL: "torch" }[
      e.code
    ];
    if (tool) useGear(tool);
    if (e.code === "KeyB") pack();
    if (e.code === "KeyR") radioPanel();
  }
  if (e.code === "KeyJ" && mode === "play" && !death) journal();
  if (e.code === "KeyF") photograph();
  if (mode === "panel" && /^Digit[1-9]$/.test(e.code))
    $("switches").children[Number(e.code.slice(-1)) - 1]?.click();
  if (e.code === "KeyM") atlas();
  if (e.code === "KeyE") act();
  if (e.code === "Space" && mode === "play") {
    e.preventDefault();
    uv();
  }
  if (e.code === "Escape") {
    if (mode === "panel" || mode === "map" || mode === "pause") resume();
    else pause();
  }
};
onkeyup = (e) => {
  keys[e.code] = false;
  keys[config.bindings?.[e.code] || e.code] = false;
};
onblur = pause;
document.onpointerlockchange = () => {
  if (!document.pointerLockElement && mode === "play" && !death) pause();
};
$("pause").onclick = pause;
$("atlas").onclick = atlas;
$("use").onclick = act;
$("burst").onclick = uv;
// Secondary touch pointers do not reliably produce a click while the stick is held.
for (const id of [
  "pause",
  "atlas",
  "use",
  "burst",
  "journal",
  "photo",
  "bag",
  "stance17",
]) {
  const button = $(id),
    invoke = button.onclick;
  let touchTime = -Infinity;
  button.onpointerdown = (e) => {
    if (e.pointerType !== "touch" || mode !== "play" || death) return;
    e.preventDefault();
    touchTime = performance.now();
    invoke();
  };
  button.onclick = (e) => {
    if (e.detail === 0 || performance.now() - touchTime > 700) invoke();
  };
}
$("run").onpointerdown = (e) => {
  keys.ShiftLeft = true;
  e.target.setPointerCapture(e.pointerId);
};
$("run").onlostpointercapture = () => (keys.ShiftLeft = false);
let stickSprint = false;
function resetStick() {
  stickSprint = false;
  $("stick").classList.remove("fast");
  joyX = joyY = 0;
  stickId = null;
  $("stick").firstChild.style.transform = "none";
}
$("stick").onpointerdown = (e) => {
  stickId = e.pointerId;
  $("stick").setPointerCapture(stickId);
};
$("stick").onlostpointercapture = resetStick;
renderer.domElement.onpointerdown = (e) => {
  if (mode === "play") {
    drag = e.pointerId;
    dragX = e.clientX;
    dragY = e.clientY;
    renderer.domElement.setPointerCapture(drag);
    if (e.pointerType === "mouse") lock();
  }
};
onpointerup = (e) => {
  if (e.pointerId === drag) drag = null;
};
onpointercancel = onpointerup;
$("level17").onclick = () => {
  pitch = 0;
  field17.lean = 0;
};
window.addEventListener("blur", () => {
  keys = {};
  drag = null;
  resetStick();
});
onpointermove = (e) => {
  if (mode !== "play") return;
  if (e.pointerId === stickId) {
    let b = $("stick").getBoundingClientRect(),
      x = e.clientX - b.left - 52,
      y = e.clientY - b.top - 52,
      l = Math.max(35, Math.hypot(x, y));
    stickSprint = y < -43 && Math.hypot(x, y) > (stickSprint ? 50 : 66);
    $("stick").classList.toggle("fast", stickSprint);
    joyX = x / l;
    joyY = -y / l;
    $("stick").firstChild.style.transform =
      "translate(" + 35 * joyX + "px," + -35 * joyY + "px)";
    return;
  }
  if (document.pointerLockElement || drag === e.pointerId) {
    let k = e.pointerType === "touch" ? 0.005 : 0.0023;
    let dx = document.pointerLockElement ? e.movementX : e.clientX - dragX,
      dy = document.pointerLockElement ? e.movementY : e.clientY - dragY;
    dragX = e.clientX;
    dragY = e.clientY;
    yaw -= dx * k * config.sensitivity;
    pitch = Math.max(
      -1.49,
      Math.min(1.28, pitch - dy * k * config.sensitivity * (mobile ? 0.64 : 1)),
    );
  }
};
applySettings();
home();
let huntPhase = 0;
let winded = false;
let lastTask = "";
function visitorCanWalk(x, z, r = 0.36) {
  return (
    !blocked(x, z, r, true) &&
    !(
      Math.abs(x + 16.68) < 0.38 &&
      (Math.abs(z - 47.5) < 0.88 || Math.abs(z + 108) < 0.88)
    ) &&
    !(Math.abs(x) < 1.62 && Math.abs(z + 78.32) < 0.79) &&
    !(
      Math.abs(Math.abs(x) - 9) < 1.08 &&
      Math.abs(z + 80) < 3 &&
      Math.abs(z + 80) > 1.39
    ) &&
    ![-60, 20, 60].some(
      (u) =>
        Math.abs(x - u + 3.44) < 0.29 &&
        [-60, -20, 20, 60].some((v) => Math.abs(z - v + 3.48) < 0.29),
    ) &&
    !lamps.some((l) => (x - l.x) ** 2 + (z - l.z) ** 2 < r * r) &&
    !(
      Math.abs(x) > 105.6 &&
      [-49, -30, -9, 10, 31, 49].some((v) => Math.abs(z - v) < 1.75)
    ) &&
    Math.hypot(x - 1.55, z) > 1.22 &&
    !spots.some((a) => (x - a.x) ** 2 + (z - a.z) ** 2 < 1) &&
    !relays.some((a) => (x - a.x) ** 2 + (z - a.z) ** 2 < 1) &&
    !(z > 66 && Math.abs(x) < 6)
  );
}
function update(dt) {
  time += dt;
  cool = Math.max(0, cool - dt);
  stun -= dt;
  grace -= dt;
  scare -= dt;
  if (death) {
    if (scare <= 0) finish();
    return;
  }
  yaw += ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0)) * dt * 2.35;
  let f =
    pad17.y +
    joyY +
    (keys.KeyW || keys.ArrowUp ? 1 : 0) -
    (keys.KeyS || keys.ArrowDown ? 1 : 0);
  let s = inRide()
      ? 0
      : pad17.x + joyX + (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0),
    len = Math.hypot(f, s);
  let sprint =
    (pad17.run || stickSprint || keys.ShiftLeft || keys.ShiftRight) &&
    len > 0.2 &&
    stamina > 0 &&
    !hidden;
  if (sprint && stamina <= dt * 15) winded = true;
  if (winded && stamina > 23) winded = false;
  if (field17.cam >= 0) {
    f = s = len = 0;
  }
  sprint = sprint && !winded && !inRide() && !field17.stance && len > 0;
  tickField(dt, len > 0.1, sprint);
  if (holdingBreath()) stamina = Math.max(0, stamina - 23 * dt);
  else if (sprint)
    stamina = Math.max(0, stamina - dt * (run.nightmare ? 20 : 15));
  else if (winded || !(keys.ShiftLeft || keys.ShiftRight) || !len)
    stamina = Math.min(100, stamina + dt * 10);
  if (hidden) {
    hideEcho();
    const hidingStep = dt * (holdingBreath() ? 2 : 1);
    hideTime += hidingStep;
    if (
      active &&
      !holdingBreath() &&
      hideTime > 1.2 &&
      !events.has("locker") &&
      distance(hunter, p) < 18
    ) {
      events.add("locker");
      fright(0, 0.4);
    }
    if (hideTime >= 3 && hideTime - hidingStep < 3) {
      spawn(45);
      notify("Langkahnya menjauh. Kamu bisa keluar.");
    }
  } else {
    let speed =
      (dt * travelSpeed(sprint ? 7.8 : [4.15, 2.6, 1.35][field17.stance])) /
      Math.max(1, len);
    let x = p.x + speed * (s * Math.cos(yaw) - f * Math.sin(yaw)),
      z = p.z - speed * (s * Math.sin(yaw) + f * Math.cos(yaw));
    let startX = p.x,
      startZ = p.z;
    if (visitorCanWalk(x, p.z)) p.x = x;
    if (visitorCanWalk(p.x, z)) p.z = z;
    const dx = p.x - startX,
      dz = p.z - startZ;
    echoFrame(dt, dx, dz);
    if (!inRide()) run.stats.meters += Math.hypot(dx, dz);
    leavePrint(dx, dz);
    step += Math.hypot(dx, dz) * 2.2;
    changePen(penAt(p.x, p.z));
    if (campaignNight() !== -2) localHunt(dt, dx, dz, sprint, f < 0);
    if (death) return;
  }
  if (
    !bossActive() &&
    !inRide() &&
    !enclosure &&
    active &&
    !hidden &&
    stun <= 0 &&
    grace <= 0
  ) {
    think -= dt;
    if (think <= 0) {
      think = 0.26;
      target = route(
        hunter,
        flareActive() && !blocked(flare.x, flare.z)
          ? flare
          : survivalLure() || instinctsTarget(),
      );
    }
    let d = distance(hunter, target),
      v = Math.min(
        1,
        (dt * pursue(dt, sprint) * (run.nightmare ? 1.18 : 1)) /
          Math.max(0.01, d),
      );
    huntPhase += d * v * 2.12;
    hunter.x += (target.x - hunter.x) * v;
    hunter.z += (target.z - hunter.z) * v;
    if (distance(hunter, p) < 1.38) {
      if (!run.nightmare && run.bag.hp > 60) {
        hurt(60, hunterNames[species] + " mencakar bahumu");
        fright([4, 5, 6][species], 0.54);
        stun = 3;
        cool = 0;
        return;
      }
      fright([4, 5, 6][species], 1.42);
      death = true;
      $("note").textContent = $("hint").textContent = "";
      return;
    }
  }
  let dist = active && !enclosure ? distance(hunter, p) : 999;
  if (!enclosure) {
    if (!inRide() && !bossActive() && campaignNight() !== -2)
      haunting(dt, dist);
    breath.volume = holdingBreath()
      ? 0
      : Math.max(0, 1 - dist / 33) *
        0.78 *
        (hidden ? Math.max(0, 1 - hideTime / 3) : 1);
  } else if (enclosure.done) {
    breath.volume = 0;
    watchDoor(dt);
  }
  if (dist < 13 && !events.has("near")) {
    events.add("near");
    notify("Dia dekat! Arahkan UV atau lari ke loker biru.");
  }
  if (!enclosure && active && !hidden && scare <= 0) {
    if (Math.abs(p.x) < 3 && Math.abs(p.z) < 12 && !events.has("ward")) {
      events.add("ward");
      fright(3, 0.87);
      notify("Jangan lihat ke balik jeruji.", 2);
    }
    if (dist < 9 && facing(hunter) < -0.65 && !events.has("back" + count())) {
      events.add("back" + count());
      roar(0.8);
      notify("Di belakangmu!", 1.5);
    }
  }
  if (time > messageUntil) $("note").textContent = "";
  let a = near(relays),
    e = mobile ? "AKSI" : "[ E ]";
  $("hint").textContent = hidden
    ? e + " KELUAR LOKER"
    : !evidence && distance(p, surgery) < 3.4
      ? e + " AMBIL ARSIP 017"
      : near(spots)
        ? e + " SEMBUNYI"
        : !expedition && a && !a.done
          ? e + " NYALAKAN RELAI"
          : count() === 6 && !hasPass && distance(p, keyDesk) < 3
            ? e + " AMBIL KARTU"
            : distance(p, exit) < 3.4 && hasPass
              ? e + " BUKA GERBANG"
              : "";
  if (enclosure)
    $("hint").textContent = enclosure.done
      ? ""
      : distance(enclosure, p) < 3.2
        ? e + " ISOLASI MUTAN"
        : enclosure.aim && enclosure.age < enclosure.phase
          ? "MENGHINDAR!"
          : enclosure.freeze <= 0 && distance(p, enclosure.mob) < 4 && cool <= 0
            ? "UV SEKARANG"
            : "";
  $("energy").value = stamina;
  $("flash").textContent =
    cool > 0
      ? "UV " + Math.ceil(cool) + "s"
      : mobile
        ? "UV SIAP"
        : "[SPASI] UV";
  let taskText =
    "<b>" +
    count() +
    " / 6</b> &nbsp;" +
    (hasPass
      ? "KE GERBANG SELATAN"
      : count() === 6
        ? "KARTU DI KARANTINA"
        : expedition
          ? "KANDANG AMAN"
          : "RELAI AKTIF") +
    "<br>" +
    (hidden
      ? "BERSEMBUNYI"
      : enclosure
        ? enclosure.done
          ? "AMAN " + completed + "/15"
          : enclosure.freeze > 0
            ? "LUMPUH " + Math.ceil(enclosure.freeze) + " dtk"
            : bearing(enclosure.mob) + " " + enclosure.title.toUpperCase()
        : dist < 14
          ? stun > 0
            ? "LUMPUH"
            : (watching ? "DIAM · " : "⚠ ") + hunterNames[species].toUpperCase()
          : mobile
            ? count() < 6
              ? expedition
                ? "CARI PINTU HIJAU"
                : "CARI LAMPU MERAH"
              : hasPass
                ? "CARI SIMBOL ◆"
                : "MASUK DARI U / S"
            : document.pointerLockElement
              ? "WASD · SHIFT · E"
              : "KLIK UNTUK MEMBIDIK");
  if (bossActive())
    taskText =
      "<b>OPERATOR</b> · " +
      (broadcast.stage + 1) +
      " / 3<br>" +
      (broadcast.armed ? "BIDIK MATA PUTIH" : "CARI CINCIN EMAS");
  taskText = guideTask(campaignTask(taskText, dist), dist);
  if (taskText !== lastTask) {
    $("task").innerHTML = taskText;
    lastTask = taskText;
  }
  let compass = ["U", "TL", "T", "TG", "S", "BD", "B", "BL"][
    ((Math.round((-yaw * 4) / pi) % 8) + 8) % 8
  ];
  let area = blocks.map((b) => distance(b, p));
  $("zone").textContent =
    p.z > 59 && Math.abs(p.x) < 9
      ? "GERBANG SELATAN"
      : names[area.indexOf(Math.min(...area))];
  storyTick(dt, dist);
  expansionTick(dt);
  frontierTick(dt);
  chronicleTick(dt);
  if (campaignNight() !== -2) dreadTick(dt);
  kitTick(dt, dist);
  campaignTick(dt);
  tanksTick(dt);
  updateDanger(dist);
  if (mode === "play" && !death) {
    instinctsTick(dt);
    dispatchTick(dt);
    if (mode === "play") guideTick();
  }
  saveShift();
  $("zone").textContent += "  ·  " + compass;
}
let grainFrame = -1;
function render() {
  shutters.forEach((o) => (o.visible = count() < 6));
  passGlow.visible = !hasPass;
  let menu = ["title", "help"].includes(mode),
    t = clock;
  let j = reduce ? 0 : scare > 0 ? 0.035 : 0;
  $("level17").hidden = !mobile || Math.abs(pitch) < 0.69 || hidden || inRide();
  adaptView(menu);
  if (menu) {
    cam.position.set(0, 1.48, 58.55);
    cam.rotation.set(
      0.215 + Math.sin(t * 0.27) * 0.008,
      -pi + Math.min(0.45, 0.29 * cam.aspect) + 0.012 * Math.sin(t * 0.18),
      0,
    );
    beast.body.position.set(cam.aspect < 0.75 ? -0.18 : -0.65, 0, 63.5);
    beast.body.rotation.y = pi - (hasEnding() ? 0.48 : 0.09);
    torch.intensity = 27;
    scene.fog.density = 0.054;
  } else {
    let bob = reduce || hidden ? 0 : Math.sin(step) * 0.043;
    cam.position.set(p.x, hidden ? 1.25 : 1.65 + bob, p.z);
    cam.rotation.set(
      pitch + bob * 0.22 + between(-j, j),
      yaw + between(-j, j),
      bob * 0.18 + between(-j, j),
    );
    beast.body.position.set(hunter.x, 0, hunter.z);
    beast.body.rotation.y = Math.atan2(p.x - hunter.x, p.z - hunter.z);
    torch.intensity = hidden
      ? 0
      : cool > 13.6 || time < uvLightUntil
        ? 430
        : scare > 0 && kind === 3
          ? 0
          : 68 + between(-1, 1);
    torch.color.setHex(
      cool > 13.6 || time < uvLightUntil ? 0x8570ff : 0xffedd0,
    );
    scene.fog.density = hidden ? 0.23 : 0.038;
  }
  beast.body.visible = menu || active;
  beast.head.rotation.z =
    Math.sin(t * 1.15) * 0.13 + (stun > 0 && !menu ? 0.7 : 0);
  const hunting =
    !menu && active && stun <= 0 && grace <= 0 && !hidden && !enclosure;
  const tension = hunting ? Math.max(0, 1 - distance(p, hunter) / 14) : 0;
  beast.jaw.rotation.x = 0.18 + Math.sin(t * 3) * 0.16 + tension * 0.43;
  beast.body.position.y = hunting ? Math.abs(Math.sin(huntPhase)) * 0.085 : 0;
  beast.legs.forEach(
    (l, i) =>
      (l.rotation.x = !hunting ? 0 : Math.sin(huntPhase + i * pi) * 0.53),
  );
  $("shade").style.boxShadow = menu
    ? "none"
    : hidden
      ? "inset 0 0 20vw 21vw #000"
      : scare > 0
        ? death
          ? "inset 0 0 37vmax 4vmin #120205"
          : "inset 0 0 22vw #a00"
        : "none";
  $("shade").style.backgroundColor =
    !menu && hidden
      ? "#0009"
      : !menu && scare > 0 && kind === 3
        ? "#000e"
        : "transparent";
  expansionRender(t, menu);
  frontierRender(t, menu);
  weathering(t, menu);
  monitorView();
  ash.position.copy(cam.position);
  ash.position.y += Math.sin(t * 0.4);
  ash.rotation.y = t * 0.014;
  if (!reduce && (!compactGPU || Math.floor(t * 20) !== grainFrame)) {
    grainFrame = Math.floor(t * 20);
    $("grain").style.backgroundPosition =
      ((t * 319) | 0) + "px " + ((t * 197) | 0) + "px";
  }
  illuminate(cam.position);
  weather(t, menu);
  ambience.frame();
  moveMonsters(t, menu);
  placeExpansionActors(menu);
  frontierActors(menu);
  drawPens(t, menu);
  exhibits(t, menu);
  if (nearEcho >= 0 && !menu && !death)
    poseWitness(
      witnesses[nearEcho],
      t,
      nearEcho,
      nearEcho !== 1 || time % 4 < 1.8,
    );
  else if (witness) witness.root.visible = false;
  dreadRender(t, menu);
  chronicleRender(t, menu);
  campaignRender(t, menu);
  fieldView(menu);
  keeperEffects(t, menu);
  detailFrame(t, menu);
  wildlifeFrame(t, menu);
  tanksFrame(t, menu);
  ecosystem.frame(t, menu);
  dispatchFrame(t, menu);
  livingFrame(t, menu);
  instinctsFrame(t, menu);
  renderer.render(scene, cam);
  if (!menu && scare > 0 && kind !== 3) apparition(t);
}
let prev = performance.now(),
  lastBackdrop = -Infinity;
function loop(now) {
  let dt = Math.min(0.09, (now - prev) / 1000);
  monitorFrames((now - prev) / 1000);
  prev = now;
  clock += dt;
  gamepad17(dt);
  if (mode === "gallery") {
    galleryTick(dt);
    requestAnimationFrame(loop);
    return;
  }
  if (mode === "film") {
    filmTick(dt);
    requestAnimationFrame(loop);
    return;
  }
  if (mode === "play") {
    update(dt);
    if (death) {
      if (!deathLogged) {
        recordLastWalk();
        dreadDeath();
        deathLogged = true;
      }
      hideEcho();
      $("hud").hidden = true;
    }
  }
  if (
    mode === "play" ||
    (!["pause", "map", "panel", "book", "end"].includes(mode) &&
      now - lastBackdrop >= 40)
  ) {
    render();
    lastBackdrop = now;
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Three five-switch puzzles. Build every board from a reachable target.
function panel(a) {
  const index = relays.indexOf(a),
    type = index % 3,
    weights = [2, 3, 5, 7, 11];
  const flips = [3, 7, 14, 28, 24];
  const total = (m) => weights.reduce((v, w, i) => v + ((m >> i) & 1) * w, 0);
  const slots = [0, 1, 2, 3, 4];
  if (!a.circuit) {
    let mask = shuffled([...slots])
      .slice(0, 3)
      .reduce((v, i) => v | (1 << i), 0);
    let state = 0;
    if (type === 1) {
      state = 31;
      slots.forEach((i) => {
        if (mask & (1 << i)) state ^= flips[i];
      });
      if (state === 31) state ^= flips[1];
    }
    a.circuit = {
      state,
      target: total(mask),
      dials: slots.map(() => Math.floor(Math.random() * 3)),
    };
  }
  let board = a.circuit;
  let title = ["Beban listrik", "Sakelar silang", "Aliran arus"][type];
  let instructions = [
    "Aktifkan sekring hingga jumlahnya tepat sama dengan target.",
    "Nyalakan kelima lampu. Setiap tombol membalik lampu itu dan tetangga langsungnya.",
    "Arahkan semua panah ke kanan. Setiap tombol memutar satu panah searah jarum jam.",
  ][type];
  page(
    "panel",
    '<section id="board"><small>RELAI 0' +
      (index + 1) +
      " / " +
      names[
        blocks.findIndex(
          (b) => Math.abs(a.x - b.x) < 16 && Math.abs(a.z - b.z) < 19,
        )
      ] +
      "</small><h2>" +
      title +
      "</h2><p>" +
      instructions +
      '</p><div id="switches"></div><output id="readout"></output></section>',
    [["TUTUP PANEL", resume]],
  );
  $("screen").className = "panel";
  for (let i of slots) {
    let button = document.createElement("button");
    button.onclick = () => {
      if (mode !== "panel") return;
      if (type === 2) board.dials[i] = (board.dials[i] + 1) % 4;
      else board.state ^= type === 0 ? 1 << i : flips[i];
      draw();
      if (
        type === 0
          ? total(board.state) === board.target
          : type === 1
            ? board.state === 31
            : board.dials.every((v) => v === 3)
      ) {
        resume();
        powerOn(a);
      }
    };
    $("switches").append(button);
  }
  function draw() {
    let lit = 0;
    for (let i of slots) {
      let btn = $("switches").children[i],
        on = type === 2 ? board.dials[i] === 3 : !!(board.state & (1 << i));
      lit += Number(on);
      btn.setAttribute("aria-pressed", String(on));
      btn.textContent =
        type === 0
          ? weights[i] + " A"
          : type === 1
            ? on
              ? "●"
              : "○"
            : ["↓", "←", "↑", "→"][board.dials[i]];
    }
    $("readout").textContent =
      (type === 0
        ? total(board.state) + " A / " + board.target + " A"
        : lit + " / 5") + (mobile ? "" : "   ·   TOMBOL 1–5");
  }
  draw();
}
