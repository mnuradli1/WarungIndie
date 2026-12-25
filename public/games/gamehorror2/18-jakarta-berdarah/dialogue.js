"use strict";
// Keys use the complete subtitle, including words left to text when a transmission drops out.
const voiceKeys = {
  "Kami masih mendengar kalian.": "film-09",
  "Nasi buat Ibu masih hangat. Aku titipkan satu bungkus di meja posko.": "npc2-reply",
  "Kalau kalian sudah saling dengar, berhenti ketuk. Biar Ibu bisa dengar tetangga yang lain.": "tape",
  "Sendirian, Mas.": "studio",
  "31 anak sudah naik bus. Foto kelas masih berisi 32 wajah. Yang terakhir ada di lemari.": "teacher",
  "Kami dengar. Obat sudah dititipkan. Putuskan sambungan, ada yang mengikuti frekuensimu!": "post",
  "Jaga jarak. Kalau dia menunduk, hindari terjangannya!": "alert3",
  "Tembak Penjerit saat dia menarik napas untuk membatalkan panggilan.": "alert4",
  "Dia mengincar posisimu. Tinggalkan lingkaran merah!": "alert5",
  "Menyalin data. Jangan tinggalkan server!": "alert-copy",
  "Sinyal terkunci. Bertahan di dalam lingkaran kuning!": "alert-hold",
  "Selesaikan RS Cikini dulu. Aku tunggu kabarmu.": "wait-mira",
  "Selesaikan Kota Tua dulu. Aku tunggu kabarmu.": "wait-ratih",
  "Dini gugur. Kami sudah tutup jalur itu.": "death0",
  "Iwan gugur. Kami sudah tutup jalur itu.": "death1",
  "Bu Yati gugur. Kami sudah tutup jalur itu.": "death2",
  "Tujuh menit sejak jaringan telepon Jakarta mati.": "film-01",
  "Mas, kalau dengar aku, jangan jawab pakai suara.": "film-02",
  "Dua ketuk. Adikku masih hidup.": "film-03",
  "Ambulans masuk. Hitung penumpang.": "film-04",
  "Pintu ditutup. Serum aman.": "film-05",
  "Tujuh denyut stabil. Sampelnya masih dingin.": "film-06",
  "Dimas, dengarkan. Ada yang mengetuk dari luar.": "film-07",
  "Dimas masih menunggu jawaban.": "film-08",
  "Dua ketuk lagi. Kali ini dari bawah lantai heli.": "film-10",
  "Di radio, hanya hujan.": "film-11",
  "Putar mundur. Itu bunyi pintu kereta.": "film-12",
  "Dimas, jangan naik. Kami turun.": "film-13",
  "Mas, aku terjebak di ambulans sama enam pasien. Nyalakan pemancar HI. Aku takut mereka dengar suaraku.":
    "radio-01",
  "Kalau nggak bisa bicara, ketuk dua kali, Dik. Kayak waktu banjir di Kampung Melayu.": "radio-02",
  "Di IGD Cikini ada serum. Bawa semua ampulnya. Bekas gigitan di tangan Dimas mulai hitam.": "radio-03",
  "Tujuh ampul. Sar, pasienmu cuma enam. Siapa lagi yang digigit?": "radio-04",
  "Bawa serum ke Gambir, Mas. Sendirian. Aku tunggu di peron dua.": "radio-05",
  "Peron dua kosong. Dari pengeras suara, aku dengar adikku menarik napas. Lagi. Persis sama.":
    "radio-06",
  "Aku masih di ambulans! Suara dari Pasar Baru itu bikin mereka mengejar kami. Hentikan dia!":
    "radio-07",
  "Itu suaraku. Dia menirukan aku. Harus kubuka arsip wabah. Sekring server ada di Depot 17.":
    "radio-08",
  "Iya, Mas. Yang ketujuh buat aku. Jangan bilang Ibu dulu.": "radio-09",
  "Sekring aman. Aku ke gedung arsip Kota Tua. Cari tahu apa yang pasien pertama dengar.": "radio-10",
  "Pasien mengulang kalimat terakhir perawat. Enam jam kemudian ia masih memanggil anak perawat itu.":
    "radio-11",
  "Sumbernya di Monas. Semua yang kita ucapkan masuk ke sarangnya. Sar, bisa dengar aku?": "radio-12",
  "Kami di belakang bus di Glodok. Ada yang memukul aspal pakai tangan kosong. Busnya bergeser, Mas.":
    "radio-13",
  "Jalan sudah bersih. Aku ke Harmoni. Begitu pemancar ketiga nyala, matikan mikrofonmu.": "radio-14",
  "Satu penerbangan lagi. Studio Tanah Abang bisa kirim koordinat jemput atau buka jalur konvoi. Pilih di konsol.":
    "radio-15",
  "Dua ketuk dari pintu besi. Dulu waktu air naik, aku balas tiga kali di pipa. Artinya tunggu aku.":
    "radio-16",
  "Induk menutup jalur terbang di Monas. Habisi dia sebelum kami turun.": "radio-17",
  "Jangan bilang Ibu dulu.": "radio-18",
  "Helikopter di utara tugu. Naik sekarang. Kami akan bawa serum ke lab.": "radio-19",
  "Mas, yang ketujuh buat aku.": "radio-20",
  "Dua kanal hidup. Bayu bawa sampel dingin. Sari bawa pasien. Buka jalan di Monas!": "radio-21",
  "Siapkan tujuh ampulnya, Raka. Biar aku yang bawa tabung ke lab.": "radio-22",
  "Tiga ketuk. Aku dengar, Mas! Ambulans jalan. Singkirkan Induk di Monas, kami menyusul.": "radio-23",
  "Dimas masih bernapas. Aku belok di ujung pagar. Tunggu aku!": "radio-24",
  "Jaga titik jemput di utara tugu selama 15 detik. Biar ambulans bisa merapat.": "radio-25",
  "Jaga lingkaran! Ambulans hampir sampai.": "radio-26",
  "Lihat lampu merah di utara? Itu kami, Mas!": "radio-27",
  "Mas, ada yang balas tiga kali. Cabut sambungan yang tiga. Sisakan milikku.": "relay-01",
  "Mas? Listriknya putus. Sambung panel dua garis, cepat!": "relay-02",
  "Mas? Mas? Mas? Mas?": "relay-03",
  "Sari pernah narik saya dari kolong mobil waktu air naik. Sekarang saya yang pegang kunci ambulansnya. Kulkas di belakang mati, Mas. Bantu saya nyalakan genset di toko listrik.":
    "side1-offer",
  "Ambil busur saya. Senyap. Begitu mesin menyala, lindungi panel sembilan detik. Jarum meter harus kembali ke angka 2.":
    "side1-clue",
  "Kulkasnya dingin lagi. Ada tempat buat satu tabung kecil di sebelah kotak makan Sari. Saya simpan buat dokter.":
    "side1-done",
  "Saya yang menyuruh Dimas naik ambulans. Dia menggenggam tabung milik ibunya sepanjang perjalanan. Begitu pintu tertutup, baru kelihatan tangannya kosong.":
    "side2-offer",
  "Kondektur membawa tas spesimen itu di dadanya. Cari dia dekat rel setelah mengambil serum. Di labelnya ada satu garis hitam. Satu, bukan tujuh.":
    "side2-clue",
  "Tabung itu berisi sampel induk serum. Masih ada sel hidup. Kalau Bayu bisa mendinginkannya, ketujuh ampul boleh dipakai malam ini.":
    "side2-done",
  "Aku yang menyiarkan daftar orang hilang. Jam dua, ibuku menelepon. Katanya ia sudah sampai rumah. Ibu meninggal tujuh tahun lalu. Tujuh. Aku masih menyimpan rekamannya.":
    "side3-offer",
  "Setelah arsip disalin, cari Penyiar di perempatan barat. Saat dia menyedot suara, lempar radio umpan. Aku perlu frekuensi itu untuk memandu lab dan ambulans sekaligus.":
    "side3-clue",
  "Dua jalur sudah bersih. Satu untuk Sari, satu untuk lab. Nanti pilih siaran ganda di studio. Kali ini kita yang menentukan siapa yang bicara.":
    "side3-done",
  "Mas, aku Dini. Ada yang memanggil pakai suara Ibu. Aku ikuti Mas saja, ya?": "npc1-line",
  "Aku sudah di tenda. Kalau ketemu Iwan di warteg, bilang dua kali ketuk itu aku.": "npc1-reply",
  "Tadinya aku mau jemput Dini. Ada yang mengetuk dari dalam kulkas. Tolong antar aku keluar.":
    "npc2-line",
  "Saya ibunya Dini. HP saya di rumah, Mas. Kok saya dengar suara saya di radio?": "npc3-line",
  "Saya sudah di posko, Nak. Radio di tenda masih memanggil nama saya.": "npc3-reply",
  "Mas, tunggu di sini…": "echo",
  "Ada tiga jalur merah di aspal. Cari celah di antaranya!": "mira-alert",
  "Lempar umpan saat ada gelombang ungu. Atau menjauh dua belas meter.": "ratih-alert",
  "Kupancing mereka ke kanal kedua. Sekarang, Mas!": "ratih-dual",
  "Kami bertiga di tenda, Mas. Tolong matikan radio itu. Ada suara keempat.": "family",
  "Ada suara pintu otomatis di belakangnya. Aku simpan salinannya.": "memory1",
  "Bungsu. Ibu dulu juga memanggilku begitu.": "memory2",
  "Temukan kaset Ibu. Bawa ketiga saksi ke tenda dan siarkan di dua kanal.": "memory3",
  "“Mas, tunggu di sini…” [suara berulang]": "echo",
};
let talking = null,
  speakerRevision = 0,
  duckBus,
  voiceBus,
  placeSound = null;
const soundCache = new Map();
function voiceId(line) {
  if (line.includes(" · ") && typeof districtSites !== "undefined") {
    const site = districtSites.find((s) => line === s.name + " · " + s.hint);
    if (site) return "site-" + site.key;
  }
  if (Object.hasOwn(voiceKeys, line)) return voiceKeys[line];
  const words = line.includes(" · ")
    ? line.slice(line.indexOf(" · ") + 3)
    : line.includes("“")
      ? line.split("“")[1].split("”")[0]
      : line;
  return Object.hasOwn(voiceKeys, words) ? voiceKeys[words] : undefined;
}
function clipFor(id) {
  if (!audioCtx || !soundBank[id]) return Promise.resolve(null);
  if (soundCache.has(id)) {
    const cached = soundCache.get(id);
    soundCache.delete(id);
    soundCache.set(id, cached);
    return cached;
  }
  // No fetches. Decode only triggered sounds, coalesce concurrent requests.
  const p = audioCtx.decodeAudioData(decodeTrack(soundBank[id][0])).catch(() => null);
  soundCache.set(id, p);
  if (soundCache.size > (mobile ? 5 : 10)) soundCache.delete(soundCache.keys().next().value);
  return p;
}
function stopDialogue() {
  speakerRevision++;
  const old = talking;
  talking = null;
  if (old?.source) {
    const now = audioCtx.currentTime;
    old.level.gain.setTargetAtTime(0, now, 0.009);
    old.source.stop(now + 0.04);
  }
  if (duckBus) duckBus.gain.setTargetAtTime(1, audioCtx.currentTime, 0.18);
  if (old?.btn?.isConnected) old.btn.textContent = "▶ Putar suara";
}
function sayLine(line, btn) {
  const id = voiceId(line);
  return speak(id, line, btn);
}
function voiceCursor() {
  return talking?.source
    ? Math.max(
        0,
        (audioCtx.currentTime - talking.started) * talking.source.playbackRate.value +
          talking.offset -
          0.09,
      )
    : 0;
}
function saveRadio() {
  g.savedRadio = { s: talking.line, t: g.radio, offset: voiceCursor() };
}
function showRadio(s, t, offset = 0) {
  if (!offset) play("radiofx", 0.32, 0.93 + rnd() * 0.13);
  $("radio").textContent = s;
  const id = voiceId(s);
  g.radio = t;
  if (!soundBank[id] || !opt.speech || !opt.sound) return;
  g.radio = Math.max(t, (soundBank[id][1] - offset) * 1.08 + 0.2);
  speak(id, s, null, null, offset);
  if (talking) talking.transmission = true;
}
function radioTick() {
  if (talking?.transmission) g.radio = Math.max(0.25, g.radio);
  if (!talking && g.broadcasts?.length) {
    const { s, t } = g.broadcasts.shift();
    showRadio(s, t);
  }
}
function playSequence(sequence) {
  const items = sequence.filter((id) => soundBank[id]);
  const next = () => {
    if (items.length) speak(items.shift(), "", null, next);
  };
  next();
}
async function speak(id, line = "", btn = null, onFinish = null, offset = 0) {
  stopDialogue();
  if (!audioCtx || !soundBank[id] || !opt.sound || !opt.speech || document.hidden) return;
  const ticket = speakerRevision,
    rec = (talking = { id, btn, line });
  const buffer = await clipFor(id);
  if (ticket !== speakerRevision) return;
  if (!buffer || !opt.sound || !opt.speech || document.hidden) {
    stopDialogue();
    return;
  }
  const mimic = /^(93 FM|PENJERIT|INDUK) ·/.test(line);
  const radioVoice =
    mimic ||
    /^(SARI|PILOT|ARSIP 01|MIRA|DR. MIRA|RATIH|BAYU|POSKO|WALI KELAS) ·/.test(line) ||
    ["arrive", "evac", "wave", "surge", "rear", "final"].includes(id);
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  rec.source = src;
  const hp = audioCtx.createBiquadFilter(),
    lp = audioCtx.createBiquadFilter(),
    level = (rec.level = audioCtx.createGain());
  hp.type = "highpass";
  hp.frequency.value = mimic ? 235 : radioVoice ? 155 : 75;
  lp.type = "lowpass";
  lp.frequency.value = mimic ? 2840 : radioVoice ? 6100 : 9800;
  src.connect(hp);
  hp.connect(lp);
  lp.connect(level);
  level.connect(voiceBus);
  if (mimic) {
    const delay = audioCtx.createDelay(0.24),
      ghost = audioCtx.createGain();
    delay.delayTime.value = 0.139;
    ghost.gain.value = 0.34;
    lp.connect(delay);
    delay.connect(ghost);
    if (audioCtx.createStereoPanner) {
      const pan = audioCtx.createStereoPanner();
      pan.pan.value = 0.68;
      ghost.connect(pan);
      pan.connect(level);
    } else ghost.connect(level);
    src.playbackRate.value = id === "radio-18" ? 0.8 : 0.938;
  }
  const now = audioCtx.currentTime;
  rec.offset = clamp(offset, 0, Math.max(0, buffer.duration - 0.05));
  rec.started = now;
  rec.until = now + (buffer.duration - rec.offset) / src.playbackRate.value;
  level.gain.setValueAtTime(0, now);
  level.gain.linearRampToValueAtTime(radioVoice ? 1.17 : 1.08, now + 0.025);
  duckBus.gain.setTargetAtTime(state === "film" ? 0.32 : 0.52, now, 0.045);
  if (btn) btn.textContent = "■ Hentikan";
  src.onended = () => {
    if (ticket === speakerRevision) {
      rec.source = null;
      stopDialogue();
      onFinish?.();
    }
  };
  src.start(0, rec.offset);
}
function callout(id, rest = 15) {
  if (
    !g ||
    !opt.barks ||
    !opt.sound ||
    !opt.speech ||
    !soundBank[id] ||
    talking ||
    g.radio > 0 ||
    state !== "play" ||
    g.voiceAt > g.time
  )
    return;
  g.voiceAt = g.time + rest;
  speak(id);
}
// Both lines belong to this contact panel. A replaced or stopped source
// never invokes onFinish, even when its decode was still pending.
function playInterview(index, lines) {
  const ids = ["ask" + index, "reply" + index];
  if (!opt.sound || !opt.speech || !ids.every((id) => soundBank[id])) return;
  const paragraphs = $("panel").querySelectorAll(".testimony p");
  const playPart = (i) => {
    if (modal !== "contact" || !buttons[i].isConnected) return;
    if (talking?.btn === buttons[i]) return stopDialogue();
    initAudio();
    speak(ids[i], lines[i], buttons[i], i === 0 ? () => playPart(1) : null);
  };
  const buttons = Array.from(paragraphs, (p, i) => {
    const b = document.createElement("button");
    b.className = "playLine";
    b.textContent = "▶ Putar suara";
    b.setAttribute("aria-label", i ? "Putar atau hentikan jawaban" : "Putar atau hentikan percakapan");
    b.onclick = () => playPart(i);
    p.after(b);
    return b;
  });
  playPart(0);
}
function replayControls() {
  const logs = $("logs");
  if (!logs || !opt.speech || !opt.sound) return;
  for (const p of logs.querySelectorAll("p")) {
    const line = p.textContent;
    if (!soundBank[voiceId(line)]) continue;
    const btn = document.createElement("button");
    btn.className = "playLine";
    btn.textContent = "▶ Putar suara";
    btn.onclick = () => {
      if (talking?.btn === btn) return stopDialogue();
      initAudio();
      sayLine(line, btn);
    };
    p.after(btn);
  }
}
function fadePlace() {
  const current = placeSound;
  placeSound = null;
  if (!current?.source) return;
  const now = audioCtx.currentTime;
  current.gain.gain.setTargetAtTime(0, now, 0.08);
  current.source.stop(now + 0.4);
}
// Only one location bed is active. A nearby generator takes precedence.
const districtSounds = {
  mrt: "tunnel",
  rs: "ward",
  mini: "freezer",
  mal: "atrium",
  apartemen: "flats",
  gang: "alley",
  loket: "station",
  sekolah: "classroom",
  masjid: "shelter",
  spbu: "pump",
};
const placeVolumes = {
  tunnel: 0.39,
  ward: 0.17,
  storm: 0.29,
  roofwind: 0.14,
  freezer: 0.21,
  classroom: 0.31,
  shelter: 0.23,
  alley: 0.24,
  flats: 0.34,
  station: 0.23,
  pump: 0.29,
  atrium: 0.26,
};
function locationAudio() {
  if (!opt.sound || !opt.environ || state !== "play" || !audioCtx || document.hidden) return;
  const key = districtNow?.key;
  const distance = g.generator > 0 ? delta(60, 100) : Infinity;
  const roof = g.y >= deckHeight && !g.climbing && key !== "apartemen" && key !== "mal";
  const id = g.hiding
    ? null
    : distance < 16
      ? "diesel"
      : roof
        ? "roofwind"
        : districtSounds[key] || (!g.room ? "storm" : null);
  if (placeSound && placeSound.id !== id) fadePlace();
  if (!id || !soundBank[id]) return;
  if (placeSound) {
    if (id === "diesel" && placeSound.source) {
      const now = audioCtx.currentTime;
      placeSound.gain.gain.setTargetAtTime(0.39 * (1 - distance / 16), now, 0.09);
      const angle = g.yaw - Math.atan2(g.x - 60, g.z - 100);
      placeSound.pan?.pan.setTargetAtTime(0.76 * Math.sin(angle) * Math.min(1, distance / 2), now, 0.08);
    }
    return;
  }
  if (g.ambienceAt?.[id] > g.time) return;
  const entry = (placeSound = { id });
  clipFor(id).then((buffer) => {
    if (placeSound !== entry) return;
    if (!buffer || state !== "play" || !opt.sound || !opt.environ || document.hidden) {
      fadePlace();
      return;
    }
    const src = (entry.source = audioCtx.createBufferSource()),
      gain = (entry.gain = audioCtx.createGain());
    src.buffer = buffer;
    src.connect(gain);
    const engine = id === "diesel";
    if (engine && audioCtx.createStereoPanner) {
      entry.pan = audioCtx.createStereoPanner();
      gain.connect(entry.pan);
      entry.pan.connect(duckBus);
    } else gain.connect(duckBus);
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(
      engine ? 0.39 * (1 - distance / 16) : placeVolumes[id],
      audioCtx.currentTime,
      0.05,
    );
    if (engine) {
      src.loop = true;
      src.loopStart = 0.63;
      src.loopEnd = buffer.duration - 0.68;
    } else {
      const wait =
        id === "storm"
          ? 34 + Math.random() * 48
          : id === "tunnel" || id === "ward"
            ? 4 + Math.random() * 11
            : 16 + Math.random() * 21;
      (g.ambienceAt ??= {})[id] = g.time + buffer.duration + wait;
    }
    src.onended = () => {
      if (placeSound === entry) placeSound = null;
    };
    src.start();
  });
}
function objectSound(id, amount, pan, rate) {
  if (!opt.environ || !soundBank[id]) return false;
  detailSound(id, amount, pan, rate);
  return true;
}
async function detailSound(id, amount = 1, pan = 0, rate = 1) {
  if (!opt.sound || !opt.environ || !soundBank[id] || !audioCtx || document.hidden) return;
  const game = g;
  const b = await clipFor(id);
  if (!b || g !== game || document.hidden || !opt.sound || !opt.environ || state === "menu") return;
  const src = audioCtx.createBufferSource(),
    vol = audioCtx.createGain();
  src.buffer = b;
  src.playbackRate.value = rate;
  src.connect(vol);
  vol.gain.value = amount;
  if (pan && audioCtx.createStereoPanner) {
    const stereo = audioCtx.createStereoPanner();
    stereo.pan.value = clamp(pan, -1, 1);
    vol.connect(stereo);
    stereo.connect(duckBus);
  } else vol.connect(duckBus);
  if (window.playInRoom && state === "play") vol.connect(roomSend);
  src.start();
}
