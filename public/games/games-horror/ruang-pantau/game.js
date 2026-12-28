'use strict';
/* Ruang Pantau. Bahaya dilihat dari jauh, tetapi listrik tidak pernah cukup untuk melihat semuanya.
   Pasien : berjalan dari ruang ke ruang menuju pintu. Lapor "Sosok" mengusirnya; lampu lorong menahan; kunci pintu menolak.
   Telepon: hanya boleh diangkat bila di kamera ada petugas yang memegang gagang.
   Jenazah: pendingin mati terlalu lama membuka laci satu per satu.
   Kamera 9: memperlihatkan ruangan pemain sendiri. Tatap layarnya, jangan menoleh. */
const F = World.M; let W, fig, G = null, amb = {}, MOUSE = { x: .5, y: .5, t: -9, down: false };
const SWK = ['a', 'b', 'c', 'l', 'p', 'd', 'm'], SWN = { a: 'Kamera A: lobi, tangga, lorong', b: 'Kamera B: koridor, bangsal, bayi', c: 'Kamera C: bedah, jenazah', l: 'Lampu lorong', p: 'Kunci pintu', d: 'Pendingin jenazah', m: 'MELATI (butuh 3 sirkuit)' };
const CATS = [['sosok', 'Sosok'], ['benda', 'Benda berubah'], ['pintu', 'Pintu atau jendela'], ['lampu', 'Lampu'], ['gambar', 'Gambar rusak']];
const VIEW = ['Meja', 'Listrik', 'Belakang', 'Pintu'], VY = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
const DUR = [0, 200, 230, 250, 270], HARD = [1.4, 1, .82], hd = () => HARD[opt.dif];
const CAP = [null, [[0, 4], [.62, 3]], [[0, 4], [.5, 3]], [[0, 4], [.42, 3]], [[0, 4], [.3, 3]]];
const TEL = [[], [], [[.13, 1], [.42, 0], [.72, 0]], [[.18, 0], [.46, 1], [.76, 0]], [[.14, 0], [.4, 0], [.64, 0], [.8, 2]]];
const K9 = [.24, .43, .58, .73];

/* ---------- bunyi khas & spasialisasi ruang pantau ---------- */
const src = (x, y, z, r = 1.6, l = 4, m = 0) => Snd.once(x, y, z, { ref: r, m }, l);
const hsrc = (x, z, r = 2.4) => src(x, .5, z, r, 4, x < -10 ? .6 : .4);
const psrc = (l = 3) => src(1.85, 1.25, 0, 1.4, l, 0); // panel listrik di dinding kanan
const dsrc = (l = 4, m = .35) => src(-2.1, 1.25, 0, 1.3, l, m); // balik pintu ruang pantau di kiri
const msrc = (l = 3) => src(0, 1.08, -1.2, 1.2, l, 0); // pengeras suara monitor di meja depan
const fx = {
  /* roda tiang infus: berderit dua kali, lalu telapak basah. Selalu jujur menunjukkan letak Pasien */
  wheel(to, g = 1) { for (const t of [0, .19]) { Snd.tone({ type: 'triangle', f: 1450 + t * 900, f2: 1780, a: .03, d: .15, g: .16 * g, t, to }); Snd.noise({ f: 2600, q: 6, d: .12, g: .22 * g, t, to }); } Snd.noise({ f: 420, d: .12, g: .8 * g, t: .5, to }); Snd.noise({ f: 1500, d: .05, g: .25 * g, t: .52, to }); },
  /* blok A, B, C terdengar satu, dua, tiga klik relai di panel kanan */
  relays(n) { for (let i = 0; i < n; i++) after(i * .09, () => fx.relay()); },
  relay(to) { const d = to || psrc(1.5); Snd.noise({ f: 900, q: 1, d: .05, g: .5, to: d }); Snd.tone({ f: 120, f2: 60, d: .08, g: .4, to: d }); },
  buzz(d = .4, to) { const dst = to || psrc(d + 1); Snd.tone({ type: 'sawtooth', f: 98, d, g: .22, to: dst }); Snd.tone({ type: 'sawtooth', f: 103, d, g: .18, to: dst }); },
  trip() { const d = psrc(3); Snd.noise({ f: 700, d: .16, g: .9, to: d }); Snd.tone({ f: 150, f2: 30, d: 1.6, g: .6, to: d }); Snd.fx.arc(d); },
  beep(f = 880, g = .1) { Snd.tone({ type: 'square', f, d: .07, g, to: msrc(1) }); },
  sw() { Snd.fx.chan(msrc(1)); },
  ring(to) { for (const t of [0, .06, .12, .18, .24, .3, .36, .42]) { Snd.tone({ type: 'triangle', f: 1180, d: .07, g: .34, t, to }); Snd.tone({ type: 'triangle', f: 1420, d: .07, g: .26, t: t + .03, to }); } },
  scratch(to) { for (let i = 0; i < 4; i++) Snd.noise({ f: 1900 + i * 160, f2: 800, q: 3, a: .1, d: .45, g: .7, t: i * .5, to }); },
  metal(to, g = 1) { for (const [f, a] of [[210, .5], [533, .3], [870, .2]]) Snd.tone({ f, f2: f * .97, d: .8, g: a * g, to }); Snd.noise({ f: 1300, d: .1, g: .6 * g, to }); },
  whisper(t, to, g = .8) { return Snd.voice(t, 95, to, { whisper: true, breath: 1.35, step: .14, g }); },
  cry(to) { for (let i = 0; i < 4; i++) Snd.voice('aa', 470, to, { t: i * .75, step: .3, g: .6, size: 1.5, fall: .75, breath: .2 }); }
};
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647, LIM = [4, 3, 2], ROOT = [105, 72, 56];
const rnd = () => (G && G.rfn ? G.rfn() : Math.random());
const rR = (a, b) => a + rnd() * (b - a);
const rPick = a => a[(rnd() * a.length) | 0];

/* ---------- tanggal harian, memori lintas sesi, dan arsip lintas gim (read-only aman) ---------- */
function todayKey() {
  const d = new Date();
  return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
}
function todayLabel(k) { return k ? `${k.slice(0, 4)}-${k.slice(4, 6)}-${k.slice(6, 8)}` : ''; }
function dailySeed(k) {
  let h = 2166136261;
  for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); }
  return 1 + ((h >>> 0) % 2147483640);
}
function nowHHMM() {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
function crossRead(key) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === '') return null;
    try { return JSON.parse(raw); } catch (x) { return raw; }
  } catch (e) { return null; }
}
function hasRagaEnding() {
  const v = crossRead('raga_akhir');
  return Array.isArray(v) ? v.length > 0 : !!(v && typeof v === 'object' ? Object.keys(v).length : v);
}
function hasSketsaSelf() {
  const v = crossRead('sk_diri');
  return !!(v && (typeof v !== 'string' || v.length > 0));
}
function crossSlips() {
  let out = '';
  if (hasRagaEnding()) out += '<div class="slip"><b>Slip Arsip PBX — RSU Waluya Tirta</b><br>Sambungan Klinik Tidur — Rujukan Pasien Raga. Catatan operator: “Pasien mengaku berjalan pukul 02.17 dengan mata terpejam. Saluran ditutup setelah dering keempat.”</div>';
  if (hasSketsaSelf()) out += '<div class="slip faint"><b>Catatan Arsip — Kiriman sketsa dari Polres Wanakerta 1994</b><br>Terselip di lembar belakang berkas jaga: “Lampiran sketsa wajah orang yang dilaporkan berdiri di belakang petugas malam. Tidak ditemukan pada daftar pegawai.”</div>';
  return out;
}
function mutList(m) {
  if (!m) return [];
  const l = [];
  if (m.sekring) l.push('Sekring Rapuh');
  if (m.gelap) l.push('Tanpa Foto Arsip / Gelap');
  if (m.satu) l.push('Satu Kesalahan');
  return l;
}

/* ---------- cermin kanvas sinkron CPU + GPU ---------- */
function setFlip(m) {
  const s = m ? 'scaleX(-1)' : '', cv = $('#cv'), glc = typeof Sinar !== 'undefined' ? document.getElementById('cvgl') : null;
  if (cv && cv.style.transform !== s) cv.style.transform = s;
  if (glc && glc.style.transform !== s) glc.style.transform = s;
}

/* ---------- simpanan ---------- */
const fresh = () => ({ night: 1, ck: 0, deaths: 0, ev: 0, how: [], did: [], ok: 0, bad: 0, sus: 0, time: 0, kl: 0, kp: 0, mb: 0, seed: 1 + Math.random() * 1e9 | 0, daily: '', mut: { sekring: false, gelap: false, satu: false } });
function saveGame() { if (G.daily) return; const o = {}; for (const k in fresh()) o[k] = G[k]; store.set('save', o); }
function spark(k, dur = .36) {
  if (!G) return;
  G.sparkT = Math.max(G.sparkT || 0, dur);
  const sw = k && W && W.sw[k];
  G.sparkY = sw ? sw.y : 1.28;
  G.sparkZ = sw ? sw.z : 0;
}
const CAM_FX = { roll: 0, vroll: 0, sp: 0, vsp: 0, fov: 74, lastFov: 0, lastW: 0, swSettle: 0, vSw: 0, lyaw: 0, th: 0 };
const VM_SP = { x: 0, y: 0, vx: 0, vy: 0, rot: 0, vrot: 0, lyaw: 0, lpitch: 0, lastKind: '' };
function setFovSmart(f) {
  const w = E.W || 0;
  if (Math.abs(f - CAM_FX.lastFov) > 0.05 || w !== CAM_FX.lastW) {
    CAM_FX.lastFov = f; CAM_FX.lastW = w;
    E.setFov(f);
  }
}
function camKick(vr = 0, vp = 0) {
  if (!opt.shake) return;
  const k = opt.soft ? 0.45 : 1;
  CAM_FX.vroll = clamp(CAM_FX.vroll + vr * k, -0.35, 0.35);
  CAM_FX.vsp = clamp(CAM_FX.vsp + vp * k, -0.35, 0.35);
}
function vmKick(vx = 0, vy = 0, vr = 0) {
  if (!opt.shake) return;
  const k = opt.soft ? 0.5 : 1;
  VM_SP.vx = clamp(VM_SP.vx + vx * k, -180, 180);
  VM_SP.vy = clamp(VM_SP.vy + vy * k, -180, 180);
  VM_SP.vrot = clamp(VM_SP.vrot + vr * k, -4.5, 4.5);
}
function vmAct(kind, dur = .65, sparkFlag = 0) {
  if (!G) return;
  G.vm = { kind, t: 0, dur, spark: sparkFlag };
  if (kind === 'switch') vmKick(-48, -62, -1.6);
  else if (kind === 'radio') vmKick(-22, -55, -0.9);
  else if (kind === 'clip') vmKick(0, -48, 0.4);
}
function reset() {
  jobs.length = 0; setFlip(false); E.setAtt(1.7, .045);
  P.x = P.z = 0; P.yaw = 0; tip(''); ob(''); Snd.under(0); Snd.place(.55, .35, .3); Snd.setRoom('pos');
  const n = G.night, rn = rng(G.seed * 5 + n * 911 + 7); rn();
  G.rfn = G.daily ? rng(G.seed * 13 + n * 313 + 19) : null;
  if (G.rfn) G.rfn();
  const tl = TEL[n].map(q => [q[1] === 2 ? q[0] : q[0] + (rn() - .5) * .09, q[1]]);
  const kq = K9.map(q => q + (rn() - .5) * .05);
  G.calmAt = .47 + rn() * .08;
  G.mut = Object.assign({ sekring: false, gelap: false, satu: false }, G.mut || {});
  const needOb = n === 1 && !G.daily && !G.ck && !store.get('ob', false);
  Object.assign(G, {
    t: G.ck, v: 0, yaw: 0, px: 0, py: 0, mon: false, monK: 0, cam: 1,
    sw: { a: true, b: true, c: false, l: false, p: false, d: n > 2, m: false },
    over: 0, trip: 0, dip: 0, an: [], used: G.used || [], nextAn: G.ck ? 8 : n === 1 ? 26 : 16,
    busy: 0, rep: null, cats: false, sel: 0, line: '', lineT: 0, grace: 0,
    pat: { st: 'rest', t: G.ck ? rR(12, 18) : DUR[n] * [0, .2, .11, .07, .06][n], room: 0, stage: 0, hold: 0, sq: 0, dck: 0 },
    tel: null, telQ: tl.filter(q => q[0] * DUR[n] > G.ck).slice(), susT: 0, temp: 4, dr: 0,
    k9: null, k9Q: n === 4 ? kq.filter(q => q * DUR[n] > G.ck).slice() : [],
    mel: 0, burst: 0, tear: 0, lk: 1, lt: 0, ltar: 1, scT: rR(24, 34), photo: false, hold: 0, dead: null,
    evOn: false, hour: Math.floor(G.ck / DUR[n] * 5), melOn: false, face: 0, hb: 0, snapT: 0, warnMany: 0,
    jam: {}, calm: 0, bw: null, bwN: 0, tp: null, tpT: 0, tq: 0, seen: {}, fq: 0, fk: '', hq: [], wl: 0, wp: 0,
    sparkT: 0, sparkY: 1.28, sparkZ: 0, vm: { kind: '', t: 0, dur: 0, spark: 0 },
    camNeglect: [0, 0, 0, 0, 0, 0, 0, 0, 0], monStare: 0, stareCueT: 14,
    ob: needOb ? { mon: false, cam: false, panel: false, rep: false, done: false } : null
  });
  Object.assign(CAM_FX, { roll: 0, vroll: 0, sp: 0, vsp: 0, fov: 74, swSettle: 0, vSw: 0, lyaw: 0, th: 0 });
  Object.assign(VM_SP, { x: 0, y: 0, vx: 0, vy: 0, rot: 0, vrot: 0, lyaw: 0, lpitch: 0, lastKind: '' });
  if (n < 3 && !G.mut.sekring) G.sw.c = true; if (n === 1) G.sw.b = true;
  for (const r of W.rooms) if (r.i !== 8) World.light(r);
  for (let i = 0; i < 3; i++) { G.cam = 3 - i; if (live(G.cam)) { renderFeed(false); E.snap(Art.T.scr[2 - i], i > 1 ? .42 : .34, true); } }
  ui();
}

/* ---------- mulai ---------- */
const NIGHTS = [null,
  ['Malam 1', 'Rumah Sakit Waluya Tirta sudah tutup sebelas tahun.\nTugasmu cuma duduk, melihat, dan melapor.'],
  ['Malam 2', 'Penjaga sebelum kamu berhenti tanpa mengambil gajinya.\nJaketnya masih di loker.'],
  ['Malam 3', 'Solar genset tinggal separuh.\nKamar jenazah harus tetap dingin, kata mereka. Padahal katanya sudah kosong.'],
  ['Malam 4', 'Malam terakhir. Daftar kameramu hanya sampai delapan.\nSiang tadi kamu menghitung kabelnya. Ada sembilan.']];
H.start = (cont, cfg) => {
  const s = cont && store.get('save', null);
  const prevQuit = store.get('lastQuit', null);
  G = Object.assign(fresh(), s || {});
  if (cfg && cfg.daily) {
    const dk = todayKey();
    G.daily = dk; G.night = 3; G.ck = 0; G.seed = dailySeed(dk);
    G.mut = { sekring: false, gelap: false, satu: false };
  } else if (cfg && cfg.mut) {
    G.daily = ''; G.mut = Object.assign({ sekring: false, gelap: false, satu: false }, cfg.mut);
  }
  G.prevQuit = prevQuit;
  if (!amb.hum) for (const k of ['hum', 'drone', 'static', 'crt', 'fear', 'breath', 'wind']) amb[k] = Snd.loop(k);
  reset(); if (!s && !G.daily) store.del('save'); intro();
};
H.quit = () => { if (G && mode !== 'menu') store.set('lastQuit', nowHHMM()); };
H.modOpen = () => {
  const dk = todayKey(), done = store.get('hariDone', '') === dk;
  const bh = $('#bHari');
  if (bh) bh.textContent = `Tantangan Harian (${todayLabel(dk)})` + (done ? ' — selesai' : '');
  const mr = $('#mrec');
  if (mr) {
    const mw = store.get('mutWins', 0), hCount = store.get('hariCount', 0);
    const parts = [];
    if (hCount) parts.push(`Tantangan Harian selesai: ${hCount} kali`);
    if (mw) parts.push(`Shift Mode Tantangan tamat: ${mw} kali`);
    mr.textContent = parts.join(' · ') || 'Pilih pengubah aturan di atas atau coba Tantangan Harian hari ini.';
  }
};
function intro() {
  const n = G.night; for (const k in amb) amb[k].set(0, .3); saveGame();
  const ml = mutList(G.mut);
  const c = G.daily
    ? [[`Harian ${todayLabel(G.daily)}`, 'Urutan kejanggalan dan jadwal malam ini sama untuk semua penjaga pada tanggal hari ini.\nTahan sampai pukul 05.00.', 5.4]]
    : G.ck ? [[jam(G.ck), 'Kamu terbangun di kursi yang sama.', 2.6]]
    : [[NIGHTS[n][0] + (ml.length ? ' — Tantangan' : ''), NIGHTS[n][1] + (ml.length ? '\n\nPengubah aktif: ' + ml.join(', ') + '.' : ''), 6]];
  cards(c, () => {
    fx.relay(); mood(1); if (G.ck) { say('Monitornya masih hangat.', 3); return; }
    if (G.daily) { say('Tantangan Harian dimulai. Cek semua kamera dan jaga pendingin jenazah.', 4.6); return; }
    if (n === 1) { say('Hafalkan isi tiap ruangan selagi masih wajar.', 5); }
    else after(1.2, () => { read(rules()); if (G.ok < n * 2 - 1) after(.6, () => say('Pos depan: “Kolom laporanmu hampir kosong. Penjaga yang tidak melapor kami catat sebagai pasien.”', 6)); });
  });
}
function mood(t) { amb.hum.set(.5, t); amb.drone.set(.12 + G.night * .05, t); amb.wind.set(.12, t); amb.crt.set(G.mon && G.trip <= 0 ? .22 : 0, t); amb.fear.set(0, .4); amb.breath.set(0, .4); }
const jam = t => { const m = Math.min(300, t / DUR[G.night] * 300), q = n => String(n | 0).padStart(2, '0'); return q(m / 60) + '.' + q(m % 60); };
const jamS = t => { const m = Math.min(299.99, t / DUR[G.night] * 300), q = n => String(n | 0).padStart(2, '0'); return q(m / 60) + ':' + q(m % 60) + ':' + q(m * 60 % 60); };
function rules() {
  const n = G.night, L = [
    [1, 'Kalau ada yang berubah di kamera, <b>lapor</b> dengan golongan yang benar. Salah lapor membuat saluran sibuk.'],
    [1, 'Kapasitas listrik terlihat di panel. Kalau beban melebihi kapasitas lebih dari empat detik, <b>semua sirkuit jatuh</b>.'],
    [1, 'Bunyi roda tiang infus adalah <b>Pasien</b>. Ia berjalan ke arahmu. Kalau tampak di kamera, lapor <b>Sosok</b> dan ia mundur.'],
    [1, 'Pasien tidak melewati lorong selama <b>lampu lorong</b> menyala, dan pergi setelah menunggu. <b>Kunci pintu</b> menahannya kalau sudah sampai.'],
    [1, 'Ia <b>belajar</b>. Lampu dan kunci yang dipakai terus lama-lama tidak mempan. Laporan <b>Sosok</b> yang tepat membuatnya lupa lagi.'],
    [1, 'Kejanggalan yang didiamkan <b>berakar</b> dan membuat sakelar lampu atau kunci macet. Sakelar lepas begitu kejanggalannya dilaporkan.'],
    [2, 'Telepon berdering? Lihat dulu kamera ruangan penelepon. Angkat hanya bila ada <b>petugas bertopi memegang gagang</b>. Kalau tidak ada orang, atau yang berdiri di sana bukan petugas, <b>biarkan sampai mati</b>.'],
    [3, 'Pendingin kamar jenazah tidak boleh mati lama. Laci mulai terbuka di 8 derajat. Di 22 derajat <b>mereka keluar lewat ventilasi</b>.'],
    [3, 'Kamera bisa berbohong. Jam di gambar berhenti, atau gambarnya terbalik: lapor <b>Gambar rusak</b>.'],
    [4, 'Kalau <b>Kamera 9</b> menyala, buka dan tatap layarnya sampai padam. <b>Jangan menoleh.</b>']];
  const ml = mutList(G.mut), mInfo = ml.length ? `<div class="slip"><b>Mode Tantangan aktif:</b> ${aman(ml.join(' · '))}</div>` : '';
  return `<h3>Buku jaga, ${G.daily ? 'Harian ' + todayLabel(G.daily) : 'malam ' + n}</h3><ol>${L.filter(l => l[0] <= n).map(l => `<li${l[0] === n && n > 1 ? ' class="new"' : ''}>${l[1]}</li>`).join('')}</ol>${mInfo}${G.ev ? `<div class="tg">${EV.slice(0, G.ev).map(e => e[1]).join('\n\n')}</div>` : ''}${lastRun()}${crossSlips()}<small>Tekan ${nm('B')}, ${nm('E')}, atau klik di luar kertas untuk menutup. Waktu berhenti selama buku terbuka.</small>`;
}
const lastRun = () => {
  const l = store.get('lalu', null), ends = store.get('ends', []);
  let s = l ? `<div class="tg">Tulisan tangan penjaga sebelum kamu:\n“${l.ok} laporan benar, ${l.bad} salah. ${l.mb > 5 ? `Melati kubiarkan gelap ${l.mb} menit. ` : ''}${l.d ? `Aku terbangun ${l.d} kali.` : 'Aku tidak tidur sama sekali.'}”</div>` : '';
  if (G && G.prevQuit) s += `<div class="slip faint">Cap jam terakhir pos ditinggalkan: pukul <b>${aman(G.prevQuit)}</b>${ends.length ? ` (${ends.length} berkas akhir tersimpan di arsip)` : ''}.</div>`;
  return s;
};
const EV = [
  ['Halaman yang disobek', '“23.40. Genset batuk lagi. Kepala jaga bilang cuma kuat tiga sirkuit. Suruh pilih: ruang pantau, atau Bangsal Melati.”'],
  ['Kartu absen', '“Kartu absen sebelas tahun lalu. Fotonya disobek separuh. Yang tersisa: dagu, kerah seragam, dan bekas luka di leher yang sama dengan bekas lukaku.”'],
  ['Daftar pasien', '“Bangsal Melati, sembilan nama. Jam meninggal semuanya sama: 04.30.\nDi bawahnya ada tulisan tangan. Melati cuma butuh TIGA SIRKUIT PENUH. Cuma itu.”']];

/* ---------- listrik ---------- */
const load = () => SWK.reduce((s, k) => s + (G.sw[k] ? k === 'm' ? 3 : 1 : 0), 0);
function cap() {
  let c = 4;
  for (const q of CAP[G.night]) if (G.t >= q[0] * DUR[G.night] * (opt.dif ? 1 : 1.25)) c = q[1];
  if (G.mut && G.mut.sekring) c--;
  return Math.max(2, c - (G.dip > 0 ? 1 : 0));
}
const usable = k => k === 'm' ? G.melOn : k === 'd' ? G.night > 2 : true;
function flip(k) {
  if (!usable(k)) return fx.buzz(.2);
  if (G.trip > 0) return Snd.fx.click(psrc(1));
  if (G.jam[k]) {
    spark(k, .26); vmAct('switch', .55, 1); camKick(0.06, -0.05); Kendali.rumble(0.45, 0.35, 110);
    fx.buzz(.35); fx.metal(psrc(2), .22); cue('sakelar macet', 1.85, 0, 2.5);
    return say(`Macet. Ada yang berakar di kamera ${G.jam[k].r}.`, 3.2);
  }
  G.sw[k] = !G.sw[k];
  const ov = load() > cap();
  vmAct('switch', .55, ov ? 1 : 0);
  camKick(G.sw[k] ? -0.028 : 0.028, G.sw[k] ? 0.025 : -0.025);
  G.sw[k] ? fx.relays({ b: 2, c: 3 }[k] || 1) : fx.relay();
  if (k === 'l') fx.metal(src(-4, 2.4, 0, 2), .18);
  if (k === 'p') { fx.metal(src(-1.9, 1.2, 0, 1), .52); Kendali.rumble(0.32, 0.48, 85); }
  else Kendali.rumble(0.24, 0.16, 48);
  if (ov && G.over <= 0) {
    G.over = G.mut && G.mut.sekring ? 2.4 : 4;
    spark(k, .38); fx.buzz(.7); Snd.fx.arc(psrc(1.5)); camKick(0.05, -0.04); Kendali.rumble(0.55, 0.45, 140);
    cue('panel listrik mendengung, beban berlebih', 1.85, 0, 3); say('Beban berlebih! Matikan satu.', 2.6);
  }
}
function tripAll(t) {
  const dur = t ?? (G.mut && G.mut.sekring ? 5.4 : 4.2);
  G.trip = dur; G.over = 0; for (const k of SWK) G.sw[k] = false;
  spark(null, .46); camKick(0.11, -0.09); vmKick(25, -85, -1.2); Kendali.rumble(0.5, 0.85, 240);
  fx.trip(); amb.hum.set(0, .05); amb.static.set(0, .05); amb.crt.set(0, .05); G.mon = false;
  cue('semua sirkuit jatuh', 1.85, 0, 3.2);
}
function power() {
  const c = cap();
  if (c !== G.cap0) { if (G.cap0 && c < G.cap0) { cue('genset terbatuk, kapasitas turun jadi ' + c, 1.85, 0, 3.4); Snd.noise({ type: 'lowpass', f: 300, d: .9, g: .7, to: psrc(2) }); G.lt = 0; G.ltar = .35; } G.cap0 = c; }
  if (G.dip > 0) G.dip -= dt;
  if (G.trip > 0) {
    G.trip -= dt;
    if (G.trip <= 0) { fx.relay(); amb.hum.set(.5, .4); G.grace = Math.max(G.grace, 4); cue('panel listrik menyala kembali', 1.85, 0, 3); say('Panel hidup lagi. Sakelarnya harus dinyalakan satu per satu.', 3.6); }
    return;
  }
  if (load() > c) {
    if (G.over <= 0) { G.over = G.mut && G.mut.sekring ? 2.4 : 4; spark(null, .34); fx.buzz(.7); }
    G.over -= dt; G.bz = (G.bz || 0) - dt;
    if (G.bz < 0) { G.bz = .8; spark(null, .26); fx.buzz(.32); Snd.fx.arc(psrc(1)); }
    if (G.over <= 0) tripAll();
  } else G.over = 0;
}

/* ---------- kejanggalan ---------- */
const live = r => r === 9 ? !!G.k9 : !W.rooms[r].blk || G.sw[W.rooms[r].blk], acts = r => G.an.filter(a => a.r === r).map(a => a.a), watching = r => G.mon && G.monK >= 1 && G.cam === r && live(r) && !G.photo;
function spawnAn() {
  const n = G.night, c = [];
  const neg = G.camNeglect || [];
  const biasDoor = (neg[1] || 0) > 42 || (G.monStare || 0) > 30;
  for (let r = 1; r <= 8; r++) {
    if (watching(r) || G.an.some(a => a.r === r) || (r === 8 && n < 2)) continue;
    const negW = G.daily ? 1 : (1 + clamp((neg[r] || 0) / 42, 0, 1.8) + (biasDoor && (r === 1 || r === 8) ? .65 : 0));
    for (const a of W.rooms[r].an) { if (a.feed && n < 3) continue; if (G.used.includes(r + a.id)) continue; c.push({ r, a, w: (a.feed ? .5 : 1) * (live(r) ? 1 : .8) * negW }); }
  }
  if (!c.length) { G.used = []; return; }
  let s = rnd() * c.reduce((q, i) => q + i.w, 0), i = 0; while ((s -= c[i].w) > 0 && i < c.length - 1) i++;
  const q = { r: c[i].r, a: c[i].a, t: G.t, frzT: c[i].a.feed === 'beku' ? G.t : 0 };
  G.an.push(q); G.used.push(q.r + q.a.id); if (G.used.length > 26) G.used.shift();
  if (rnd() < [.9, .6, .3][opt.dif] && !q.a.feed) {
    const b = W.rooms[q.r].blk.toUpperCase();
    cue('sesuatu bergeser di kamera ' + b, 0, -1.2);
    fx.metal(src(R(-.8, .8), 1, -1.8, 1.8), .16);
  }
}
/* yang didiamkan terlalu lama berakar dan merusak pertahananmu sampai dilaporkan */
function roots() {
  const lim = ROOT[opt.dif] * (G.night === 1 ? 1.25 : 1);
  for (const k in G.jam) if (!G.an.includes(G.jam[k])) { delete G.jam[k]; fx.relay(); cue(`sakelar ${k === 'l' ? 'lampu lorong' : 'kunci pintu'} terlepas`, 1.85, 0); }
  for (const a of G.an) {
    a.g = (a.g || 0) + dt;
    if (a.g > lim * .7 && !a.w) { a.w = 1; if (now > (G.wr || 0)) { G.wr = now + 25; say(`Pos depan: “Blok ${W.rooms[a.r].blk.toUpperCase()}. Ada yang terlalu lama kamu diamkan. Jangan sampai berakar.”`, 4.5); } }
    if (a.g > lim && !a.rt) {
      const k = !G.jam.l ? 'l' : !G.jam.p ? 'p' : 0; if (!k) continue;
      a.rt = 1; G.jam[k] = a; if (G.sw[k]) G.sw[k] = false;
      spark(k, .38); fx.buzz(.6); fx.metal(psrc(2), .5); cue(`sakelar ${k === 'l' ? 'lampu lorong' : 'kunci pintu'} macet`, 1.85, 0, 4);
      say(`Ada yang berakar di kamera ${a.r}.`, 4); ui();
    }
  }
}
function anomalies() {
  roots();
  G.nextAn -= dt;
  if (G.nextAn < 0) { G.nextAn = rR(.8, 1.2) * [0, 24, 20, 17, 15.5][G.night] * (opt.dif === 0 ? 1.25 : opt.dif === 2 ? .9 : 1); if (G.an.length < 6) spawnAn(); }
  if (G.an.length >= 4 && now > G.warnMany) { G.warnMany = now + 40; say('Pos depan: “Terlalu banyak yang tidak kamu laporkan. Dia jadi tahu jalan.”', 4.5); }
}
function report(cat) {
  if (G.busy > 0) return fx.buzz(.15, msrc(1));
  const r = G.cam; G.cats = false;
  if (r === 9) return say('Tidak ada saluran untuk Kamera 9.', 3);
  if (!live(r)) return say('Tidak ada gambar untuk dilaporkan.', 2.5);
  const p = G.pat, a = G.an.find(q => q.r === r && q.a.cat.includes(cat)), onP = cat === 'sosok' && p.st === 'walk' && p.room === r && !acts(r).some(q => q.feed === 'beku');
  G.busy = 2.8; G.line = 'Menyambung ke pos depan…'; G.lineT = 0; vmAct('radio', 2.8); Kendali.rumble(0.15, 0.05, 35); fx.beep(620); after(.18, () => fx.beep(740)); G.rep = { r, cat, a, onP }; ui();
}
function reported() {
  const q = G.rep; G.rep = null; const nm = 'KAM ' + q.r;
  if (q.onP && G.pat.st === 'walk') {
    G.ok++; G.kl = G.kp = 0; pushBack(); G.burst = .8; fx.sw(); fx.beep(940, .09); Kendali.rumble(0.22, 0.16, 65);
    G.line = 'Diterima — sosok diusir'; G.lineT = 3;
    say('Pos depan: “' + nm + ', sosok. Sudah kami usir.”', 3.4);
    if (q.a) G.an = G.an.filter(z => z !== q.a);
  } else if (q.a && G.an.includes(q.a)) {
    G.ok++; G.kl = Math.max(0, G.kl - .5); G.kp = Math.max(0, G.kp - .5);
    const vis = G.cam === q.r && watching(q.r);
    if (G.night > 1 && vis && !q.a.a.feed && !q.a.a.lamp && now > G.bwN && !(G.pat.st === 'walk' && G.pat.room === q.r)) { G.bwN = now + 50; G.bw = { r: q.r, a: q.a.a, t: 3 }; }
    G.an = G.an.filter(z => z !== q.a);
    if (G.cam === q.r && !G.bw) { G.burst = .7; fx.sw(); }
    fx.beep(940, .09); Kendali.rumble(0.18, 0.1, 50); G.line = 'Diterima — dibereskan'; G.lineT = 3;
    say('Pos depan: “' + nm + ' diterima. Sudah dibereskan.”', 3);
  } else if (q.r === 7 && q.cat === 'pintu' && G.dr) {
    G.line = 'Bukan kejanggalan — suhu pendingin'; G.lineT = 3.2;
    say('Pos depan: “Itu soal suhu. Nyalakan pendinginnya.”', 3.5);
  } else {
    G.bad++; G.busy = [4, 7, 10][opt.dif]; G.line = 'Tidak ada perubahan — saluran sibuk'; G.lineT = 0;
    fx.beep(310, .11); Kendali.rumble(0.4, 0.35, 110);
    if (G.mut && G.mut.satu) {
      G.line = 'Satu Kesalahan — saluran diputus';
      tripAll(9);
      say('Pos depan: “' + nm + ' keliru. Satu kesalahan cukup, saluran kami putus.”', 3.4);
      after(2.1, () => { if (!G.dead && mode === 'play') die('pasien'); });
      ui(); return;
    }
    say('Pos depan: “' + nm + ' tidak ada perubahan. Jangan main-main.”', 3.4);
    if (G.pat.st === 'walk') G.pat.t -= 2;
  }
  ui();
}

/* ---------- AI pembaca kebiasaan pemain (kamera yang diabaikan & lama menatap layar) ---------- */
function habitTick() {
  if (G.dead || G.calm > 0 || G.trip > 0) return;
  for (let r = 1; r <= 8; r++) {
    if (watching(r)) G.camNeglect[r] = Math.max(0, G.camNeglect[r] - dt * 6);
    else G.camNeglect[r] = Math.min(180, G.camNeglect[r] + dt);
  }
  if (G.mon && G.monK >= 1 && !G.photo) G.monStare = Math.min(120, G.monStare + dt);
  else if (G.v === 3) G.monStare = 0;
  else G.monStare = Math.max(0, G.monStare - dt * 4.5);
  if (G.stareCueT > 0) G.stareCueT -= dt;
  const negLobi = G.camNeglect[1] > 48, longStare = G.monStare > 30;
  if ((negLobi || longStare) && G.stareCueT <= 0 && !G.k9 && !G.tel && G.pat.st !== 'pintu') {
    G.stareCueT = R(18, 26);
    const s = dsrc(3, .32);
    if (longStare && Math.random() < .52) {
      Snd.fx.glassTap(s);
      cue('ketukan halus di kaca pintu ruang pantau', -2.1, 0, 3.2);
    } else {
      Snd.fx.footMuf(s, .72);
      cue('langkah teredam merayap dekat pintu', -2.1, 0, 3.2);
    }
    if (G.pat.st === 'rest') G.pat.t = Math.max(1.8, G.pat.t - 2.6);
  }
}

/* ---------- Pasien ---------- */
const habitBias = () => (G.monStare > 34 || (G.camNeglect && G.camNeglect[1] > 46));
const patT = () => [0, 10.5, 9.4, 8.4, 7.6][G.night] * hd() * rR(.8, 1.2) * Math.max(.55, 1 - .09 * Math.max(0, G.an.length - 1)) * (habitBias() ? .85 : 1);
function pushBack(breather = false) {
  const p = G.pat; p.st = 'rest'; p.t = rR(13.5, 20.5) * hd() * (1 - G.night * .05); p.room = 0; p.hold = 0; p.dck = 0; G.wl = 0;
  if (breather) G.grace = Math.max(G.grace, 4.5);
  amb.fear.set(0, 1);
}
const learn = (n, t) => { if (n >= LIM[opt.dif] - 1) after(2, () => say(`Pos depan: “Dia mulai terbiasa dengan ${t}. Laporkan waktu ia tampak di kamera.”`, 5)); };
function patient() {
  const p = G.pat; if (G.melOn && G.sw.m) return; p.sq -= dt; p.t -= dt;
  if (p.st === 'rest') {
    if (p.t < 0 && G.grace <= 0) {
      p.st = 'walk';
      const nearBias = !G.daily && habitBias();
      const pool = nearBias ? (G.night === 1 ? [1, 5, 6] : [1, 5, 2, 6]) : (G.night === 1 ? [7, 7, 6] : [7, 6, 4, 3]);
      p.room = rPick(pool);
      if (watching(p.room)) p.room = p.room === 7 ? 6 : 7;
      p.stage = 0; p.t = patT();
    }
    return;
  }
  if (p.st === 'walk') {
    if (p.sq < 0) {
      p.sq = R(2.1, 3.2); const w = watching(p.room);
      if (p.room === 8) {
        const x = p.stage ? -7.4 : -12.6;
        fx.wheel(hsrc(x, 0), 1);
        if (p.stage === 1) Snd.fx.footMuf(dsrc(3, .55), .65);
        if (now > (p.cu || 0)) { p.cu = now + 5; cue('roda tiang infus di lorong', -5, 0); }
      } else if (w) {
        fx.wheel(msrc(3), .7);
        if (now > (p.cu || 0)) { p.cu = now + 7; cue('roda tiang infus, dari pengeras kamera', 0, -1.2); }
      } else if ([1, 5].includes(p.room)) fx.wheel(src(-14, .5, 0, 2.6, 4, .75), .8);
    }
    if (p.room === 8 && G.sw.l && G.kl >= LIM[opt.dif]) {
      if (!G.wl) { G.wl = 1; G.lt = 0; G.ltar = .4; cue('lampu lorong menyala, tetapi ia tetap berjalan', -5, 0, 4); say('Ia sudah terbiasa dengan lampunya.', 3.5); }
    } else if (p.room === 8 && G.sw.l) {
      p.hold += dt; p.t = Math.max(p.t, 1.2);
      if (p.hold > 9 * (opt.dif === 2 ? 1.25 : 1)) { cue('roda tiang infus menjauh', -9, 0); G.kl++; learn(G.kl, 'lampu lorong'); pushBack(true); }
      return;
    }
    if (p.t < 0) {
      if (watching(p.room)) { G.burst = .75; fx.sw(); G.tear = .6; }
      const last = p.room === 8 ? 1 : 2;
      if (p.stage < last) {
        p.stage++; if (last === 2 && p.stage === 1 && rnd() < .35) p.stage = 2;
        p.t = patT() * (p.stage === 2 ? .8 : 1);
        if (watching(p.room) && p.stage === 2) Snd.fx.sting(opt.soft ? .2 : .55);
      } else if (p.room === 8) {
        p.st = 'pintu'; p.n = 0; p.t = 4.6 * hd(); p.hold = 0; p.dck = 0;
        fx.metal(dsrc(3, .2), .6); Snd.fx.creak(dsrc(3, .2)); camKick(-0.045, -0.02); Kendali.rumble(0.32, 0.55, 130);
        cue(G.sw.p ? 'ia sampai di pintu yang terkunci' : 'gagang pintu berputar!', -2.1, 0, 3.6);
        amb.fear.set(.5, .3);
      } else {
        const g = W.rooms[p.room].go;
        if (!G.daily && habitBias() && g.length > 1) {
          const pref = g.includes(8) ? 8 : g.includes(5) ? 5 : g.includes(1) ? 1 : 0;
          p.room = pref && Math.random() < .72 ? pref : rPick(g);
        } else p.room = rPick(g);
        p.stage = 0; p.t = patT();
        if (watching(p.room)) G.burst = .5;
      }
    }
    return;
  }
  if (p.st === 'pintu') {
    if (G.sw.p && G.kp >= LIM[opt.dif]) {
      G.sw.p = false; G.kp = LIM[opt.dif]; p.t = Math.min(p.t, 3.4 * hd());
      fx.metal(src(-1.9, 1.2, 0, 1), .8); cue('gerendelnya bergeser sendiri', -2.1, 0, 3.5);
      say('Ia sudah hafal kuncinya.', 3); G.lkd = 1; ui();
    }
    if (G.sw.p) {
      p.hold += dt; p.t = Math.max(p.t, 2.6 * hd());
      if (p.sq < 0) {
        p.sq = 2.5; p.n++; const s = dsrc(5, .15);
        if (p.n % 3 === 0) { Snd.fx.glassTap(s); camKick(-0.028, 0.012); Kendali.rumble(0.24, 0.22, 65); cue('sesuatu mengetuk kaca pintu', -2.1, 0); }
        else if (p.n % 2) { Snd.fx.knock(s, 3, .5); camKick(-0.04, -0.015); Kendali.rumble(0.28, 0.52, 110); cue('ketukan pelan di pintu', -2.1, 0); }
        else { fx.scratch(s); camKick(-0.02, 0.015); Kendali.rumble(0.34, 0.2, 140); cue('kuku menggaruk pintu', -2.1, 0); }
      }
      if (p.hold > 8.5) { cue('roda tiang infus menjauh', -9, 0); G.kp++; learn(G.kp, 'kunci pintu'); pushBack(true); }
    } else {
      /* keheningan singkat yang mencekam tepat sebelum pintu terbuka paksa */
      if (p.t < 1.35 && !p.dck) { p.dck = 1; Snd.duck(1.5); cue('suasana mendadak senyap di luar pintu', -2.1, 0, 2); }
      if (p.sq < 0) {
        p.sq = 1.1; const s = dsrc(3, .15);
        Snd.fx.creak(s); fx.metal(s, .3); camKick(-0.045, -0.02); Kendali.rumble(0.3, 0.58, 120);
        if (now > (p.cu || 0)) { p.cu = now + 3; cue('gagang pintu berputar!', -2.1, 0); }
      }
      if (p.t < 0) die('pasien');
    }
  }
}

/* ---------- telepon ---------- */
function phone() {
  const q = G.telQ[0];
  if (q && !G.tel && G.grace <= 0 && G.t > q[0] * DUR[G.night] && !G.k9 && !G.rep && G.pat.st !== 'pintu') {
    G.telQ.shift();
    const k = q[1], c = [1, 2, 3, 4, 5, 6, 7].filter(r => r !== G.cam && live(r) && !(G.pat.st === 'walk' && G.pat.room === r));
    const r = k === 2 ? 3 : rPick(c.length ? c : [1]);
    G.tel = { r, good: k > 0, last: k === 2, sus: !k && rnd() < .6, t: 13.5, n: 0 };
    ui();
    if (G.night === 2 && !G.did.includes('tel')) { G.did.push('tel'); after(2.5, () => say('Lihat kamera ruangan itu dulu. Siapa yang memegang gagangnya?', 5)); }
  }
  const T = G.tel; if (!T) return;
  T.t -= dt; T.n -= dt;
  if (T.n < 0) { T.n = 1.9; fx.ring(src(.72, .8, -1.05, 1)); Kendali.rumble(0.22, 0.08, 70); cue('telepon: ' + W.rooms[T.r].name + ' (kamera ' + T.r + ')', .72, -1.05); }
  if (T.t < 0) {
    G.tel = null; ui();
    if (!T.good) { cue('dering berhenti. Terdengar napas dari gagang', .72, -1.05); fx.whisper('aah', src(.72, .8, -1.05, .7), .6); }
    else say('Teleponnya mati sebelum sempat kuangkat.', 3);
  }
}
function answer() {
  const T = G.tel; if (!T) return; G.tel = null; ui(); vmAct('radio', 2.2); Kendali.rumble(0.16, 0.06, 40); Snd.fx.click(src(.72, .85, -1.05, 1));
  const s = src(.72, .9, -1, .7, 9);
  if (T.good) {
    const tx = T.last ? 'aku sudah sebelas tahun tidak di situ nak' : G.night === 2 ? 'ini darto ruanganmu aku bantu dari sini' : 'jangan tidur di jam empat';
    const rk = T.last ? 'telp_darto3' : G.night === 2 ? 'telp_darto1' : 'telp_darto2';
    if (!Snd.rekam(rk, s, .95)) Snd.voice(tx, 118, s, { step: .12, g: .6, breath: .2 });
    say(T.last ? 'Pak Darto: “Nyalakan Melati, Nak. Dulu cuma itu yang mereka minta. Matikan yang lain. Pintumu juga.”' : G.night === 2 ? 'Pak Darto: “Satu blok sudah kubereskan. Kalau bukan aku yang pegang telepon, jangan diangkat.”' : 'Pak Darto: “Kubereskan sebisaku. Dulu yang jaga di kursimu ketiduran jam setengah lima. Jangan, ya.”', 7);
    G.an.splice(0, 2); if (G.pat.st === 'walk') pushBack(true);
    if (T.last && G.ev < 3) after(7.5, () => say('Melati? Tidak ada sakelar bernama Melati di panel.', 4));
  } else {
    G.sus++; Snd.duck(3); if (!Snd.rekam('telp_suster', s, 1)) fx.whisper('kamu masih di situ', s, 1);
    say('Suara perempuan: “Kamu masih di situ? Tunggu, ya. Suster ke sana.”', 4.5);
    if (G.sus > 1 || opt.dif === 2) after(4.6, () => { if (!G.dead) die('suster'); });
    else after(4.4, () => { tripAll(6); G.susT = 16; after(1.8, () => { const sn = src(0, 1.4, 1.2, .7); if (!Snd.rekam('telp_napas', sn, 1)) fx.whisper('sst', sn, 1); cue('napas di belakangmu', 0, 5); }); });
  }
}

/* ---------- kamar jenazah ---------- */
function morgue() {
  if (G.night < 3 || G.calm > 0) return;
  G.temp = clamp(G.temp + (G.sw.d ? -dt / 1.1 : dt / (3.1 * hd())), 4, 23);
  const d = G.temp < 8 ? 0 : G.temp < 11.5 ? 1 : G.temp < 15 ? 2 : G.temp < 18.5 ? 3 : 4;
  if (d !== G.dr) {
    if (d > G.dr) {
      cue(['', 'laci logam bergeser di kamar jenazah', 'laci kedua terbuka', 'laci ketiga terbuka', 'semua laci terbuka. Ada yang merangkak di ventilasi'][d], d > 3 ? .9 : null, d > 3 ? 1.9 : null, 3.4);
      fx.metal(src(R(-1, 1), d > 2 ? 2.4 : 1, d > 2 ? 2.4 : -2.4, 1.6), .3 + d * .15);
      if (d === 4) for (let i = 0; i < 9; i++) after(i * .32, () => fx.metal(src(.9, 2.4, 6 - i * .5, 1.6), .5));
    }
    if (watching(7)) G.burst = .4;
    G.dr = d;
  }
  if (d === 4) { G.vt = (G.vt || 0) - dt; if (G.vt < 0) { G.vt = 1.6; fx.metal(src(.9, 2.3, 2.6, 1.2), .6); cue('suara besi di ventilasi belakang', .9, 1.9, 2.2); } }
  if (G.temp >= 22) die('dingin');
}

/* ---------- Kamera 9 ---------- */
function cam9() {
  if (!G.k9) {
    if (G.k9Q.length && G.grace <= 0 && G.t > G.k9Q[0] * DUR[4] && G.v === 0 && !G.tel && !G.trip && G.pat.st !== 'pintu' && !(G.pat.st === 'walk' && G.pat.room === 8)) {
      G.k9Q.shift(); const i9 = 3 - G.k9Q.length;
      G.k9 = { i: i9, t: 12.5 * (opt.dif === 0 ? 1.3 : 1), w: 0, a: 0 };
      Snd.duck(1.7);
      for (let i = 0; i < 3; i++) after(.35 + i * .5, () => { fx.beep(520, .16); Kendali.rumble(0.24, 0.42, 95); });
      cue('kamera 9 menyala', 0, -1.2, 4);
      if (i9 < 3) say(['Kamera 9. Jangan menoleh.', 'Ia menirukanku.', 'Ia bergerak lebih dulu.'][i9], 3.5);
      amb.breath.set(.7, 2.5); ui();
    }
    return;
  }
  const k = G.k9; k.a += dt;
  if (watching(9)) { k.w += dt; if (Math.random() < dt * .5) G.tear = .4; } else { k.t -= dt; }
  if (k.w > 4.2 + (k.i || 0) * .5) {
    G.k9 = null; G.grace = Math.max(G.grace, 5.5); amb.breath.set(0, .3); G.burst = .8; fx.sw();
    if (G.cam === 9) G.cam = 8;
    cue('hembusan napas panjang, lalu kosong', 0, 5); const sk9 = src(0, 1.5, .8, .6); if (!Snd.rekam('k9_napas', sk9, .95)) fx.whisper('haaa', sk9, .8); ui();
  } else if (k.t < 0 || (G.v !== 0 && k.a > 1.4)) die('kam9');
}

/* ---------- penampakan kecil, masing-masing sekali ---------- */
const SC = {
  atas: [1, () => { for (let i = 0; i < 9; i++) after(i * .2, () => { const s = src(-5 + i * 1.1, 3.2, 0, 2.2); Snd.noise({ f: 130, d: .14, g: .9, to: s }); }); cue('langkah kecil berlari di lantai atas'); }],
  loker: [1, () => { if (G.v === 2) return 0; Snd.fx.knock(src(-.8, 1, 1.7, 1), 2, .7); cue('ketukan dari dalam loker', -.8, 1.7); }],
  bayi: [1, () => { if (!live(4)) return 0; const sb = msrc(4); if (!Snd.rekam('bayi_tangis', sb, .9)) fx.cry(sb); cue('bayi menangis dari pengeras kamera 4', 0, -1.2); }],
  kaca: [1, () => { if (G.v === 3 || G.pat.room === 8) return 0; G.pane = 5; cue('sesuatu lewat di balik kaca pintu', -2.1, 0); Snd.noise({ type: 'lowpass', f: 500, a: .5, d: 1.4, g: .4, to: dsrc(3, .2) }); }],
  redup: [2, () => { G.lt = 0; G.ltar = .12; G.ltd = 3.4; amb.hum.set(0, .1); after(3.4, () => amb.hum.set(.5, .5)); after(2.2, () => { const sj = src(.4, 1.4, .5, .6); if (!Snd.rekam('bisik_jaga', sj, .95)) fx.whisper('jaga', sj, .7); }); cue('lampu meredup. Ada yang berbisik “jaga”', .4, .5); }],
  muka: [2, () => { if (!G.mon || G.monK < 1 || live(G.cam) || G.cam === 9) return 0; G.face = opt.soft ? .34 : .42; Snd.fx.sting(opt.soft ? .22 : .95); }],
  sendiri: [2, () => { if (!G.mon || G.monK < 1 || G.cam === 8 || G.k9) return 0; G.cam = 8; G.burst = .6; fx.sw(); cue('kamera berpindah sendiri', 0, -1.2); ui(); }],
  kursi: [3, () => { if (G.v === 2) return 0; Snd.fx.drag(src(1.1, .3, 1.4, 1), .8); cue('kursi diseret di belakangmu', 1.1, 1.4); }],
  nama: [3, () => { if (!G.mon) return 0; const s = msrc(6); if (!Snd.rekam('bisik_nyalakan', s, .9)) Snd.voice('tolong nyalakan', 210, s, { step: .24, g: .5, breath: .6 }); say('Dari pengeras kamera, banyak suara sekaligus: “Tolong nyalakan…”', 4); }],
  panel: [4, () => { const k = pick(['a', 'b', 'c'].filter(q => G.sw[q])); if (!k) return 0; G.sw[k] = false; fx.relay(); cue('satu sakelar turun sendiri', 1.85, 0); ui(); }]
};
function scares() {
  G.scT -= dt; if (G.scT > 0 || G.grace > 0 || G.k9 || G.pat.st === 'pintu' || G.tel || G.trip > 0) return;
  const l = Object.keys(SC).filter(k => SC[k][0] <= G.night && !G.did.includes(k));
  for (let i = 0; i < 3 && l.length; i++) { const k = pick(l); if (SC[k][1]() !== 0) { G.did.push(k); G.scT = R(26, 42); return; } }
  G.scT = 3;
}

/* ---------- Melati ---------- */
function melati() {
  if (!G.melOn && G.night === 4 && G.ev >= 3 && G.t > DUR[4] * .78) { G.melOn = true; fx.metal(psrc(2), .5); cue('sesuatu lepas dari panel listrik', 1.85, 0); after(2, () => { if (!G.tel) say('Ada sakelar ketujuh di panel. Selama ini ditutup lakban.', 5); }); ui(); }
  if (!G.sw.m) { G.mel = 0; return; } if (load() > 3 || G.trip > 0) return; const a = G.mel; G.mel += dt; const at = t => a < t && G.mel >= t;
  if (at(.5)) { G.mon = false; amb.hum.set(0, 1); amb.static.set(0, .3); amb.crt.set(0, .3); say('Semua yang lain padam. Melati menyala.', 4); G.k9 = null; G.tel = null; ui(); }
  if (at(4)) { fx.wheel(src(-9, .5, 0, 2.4), 1); cue('roda tiang infus. Bukan satu', -9, 0); }
  if (at(7)) { fx.wheel(src(-5, .5, .4, 2.4), 1.2); fx.wheel(src(-6, .5, -.4, 2.4), 1.1); }
  if (at(9)) { Snd.fx.door(dsrc(3, .1)); cue('pintumu terbuka', -2.1, 0); say('Jangan sentuh sakelarnya.', 4); }
  if (at(12)) { amb.breath.set(1, 2); cue('banyak yang bernapas di ruangan ini'); }
  if (at(15)) { const s11 = src(-.6, 1.4, .2, .7); if (!Snd.rekam('sebelas', s11, .95)) Snd.voice('sembilan', 180, s11, { whisper: true, breath: 1.2, step: .3, g: .9 }); say('“Sebelas menit,” kata seseorang di dekat telingamu. “Cukup sebelas menit.”', 5); }
  if (G.mel > 20.5) ending('melati');
}

/* ---------- mati dan tamat ---------- */
const WAKE = { pasien: 'Pergelangan tanganmu berlubang bekas jarum infus.', suster: 'Rambut panjang tersangkut di kancing bajumu.', dingin: 'Napasmu berasap. Ada embun beku di bulu matamu.', kam9: 'Kursinya masih hangat, padahal kamu baru saja duduk.' };
const WHY = {
  pasien: () => G.jam.p ? `Kuncinya macet karena ada yang berakar di kamera ${G.jam.p.r}. Laporkan kejanggalan sebelum terlalu lama.` : G.lkd ? 'Ia sudah terbiasa dengan kunci dan lampumu. Hanya laporan “Sosok” waktu ia tampak di kamera yang membuatnya lupa.' : G.jam.l || G.kl >= LIM[opt.dif] ? 'Lampu lorong tidak menahannya lagi, dan pintunya tidak terkunci. Bunyi gagang berputar berarti kunci sekarang juga.' : 'Pintunya tidak terkunci waktu ia sampai. Dengarkan roda infusnya: nyalakan lampu lorong selagi ia di sana, atau kunci pintunya.',
  suster: () => 'Yang memegang telepon bukan petugas. Lihat dulu kamera penelepon. Kalau tidak ada petugas bertopi, biarkan berdering.',
  dingin: () => 'Kamar jenazah mencapai 22 derajat. Nyalakan pendinginnya sebelum laci-lacinya terbuka.',
  kam9: () => G.k9v ? 'Kamu menoleh. Selama Kamera 9 menyala, tetaplah menghadap meja.' : 'Kamera 9 menyala dan tidak kamu tatap. Buka layarnya dan pandangi sampai padam.'
};
function die(k) {
  if (G.dead || mode !== 'play') return;
  jobs.length = 0; setFlip(false); ob('');
  G.k9v = G.v !== 0; tip(''); G.tp = null; G.dead = { k, why: WHY[k](), t: 0, y0: G.yaw };
  G.mon = false; G.monK = 0; G.tel = null; G.k9 = null; G.deaths++; if (!G.how.includes(k)) G.how.push(k);
  prompt(''); ui(); for (const a in amb) amb[a].set(0, .05); $('#cap').style.opacity = $('#snd').style.opacity = 0;
  const s = opt.soft ? .3 : 1;
  Kendali.rumble(0.65, 0.95, 320);
  if (k === 'pasien') { Snd.setRoom('bangsal'); Snd.fx.door(dsrc(3, 0)); after(.62, () => Snd.fx.scream(s)); }
  else if (k === 'suster') { fx.whisper('sudah sampai', src(0, 1.4, .6, .5), 1); after(.95, () => Snd.fx.scream(s)); }
  else if (k === 'dingin') { fx.metal(src(.9, 2.2, 1.8, 1), 1); after(.6, () => Snd.fx.scream(s)); }
  else { after(.75, () => { Snd.fx.sting(s); Snd.fx.drop(); }); }
}
function wake() {
  const k = G.dead.k;
  if (G.mut && G.mut.satu) return ending('penuh');
  if (G.daily) {
    const why = G.dead.why;
    cards([['Tantangan Harian Gagal', `${WAKE[k]}\n${why}\n\n${G.ok} laporan benar, ${G.bad} salah. Tanggal ${todayLabel(G.daily)}.`, 9]], toMenu);
    return;
  }
  if (G.deaths >= 6) return ending('penuh');
  const h = Math.floor(G.t / DUR[G.night] * 5); G.ck = Math.max(0, h) * DUR[G.night] / 5;
  if (G.night === 4 && G.ck > DUR[4] * .6) G.ck = DUR[4] * .6;
  G.used = []; G.kl = Math.min(G.kl, LIM[opt.dif] - 1); G.kp = Math.min(G.kp, LIM[opt.dif] - 1); G.lkd = 0;
  const why = G.dead.why; saveGame();
  cards([['Terbangun', WAKE[k] + '\n' + why + `\n\nDi Bangsal Melati kini ada ${G.deaths} ranjang yang terisi. Ranjangnya enam.`, 7.5]], () => { reset(); intro(); });
}
const ENDS = {
  pagi: () => [['05.00', 'Pintu dibuka dari luar. Penggantimu masuk, duduk di kursimu, lalu menyalakan monitor.\n' + (G.ok < 14 ? 'Di buku jaga kolom laporanmu hampir kosong. Namamu sudah pindah ke daftar pasien.' : 'Ia membaca laporanmu satu per satu, mengangguk, dan tidak menoleh waktu kamu menyapa.')], ['', 'Ia menekan tombol kesembilan.\nDi layar terlihat ia duduk, dan kamu berdiri di belakangnya.'], ['Ganti jaga', 'Akhir 1 dari 4' + (G.ev < 3 ? '\n\nAda yang belum kamu temukan di loker belakang.' : '\n\nSakelar ketujuh masih padam.')]],
  melati: () => [['', 'Di Bangsal Melati, sembilan lampu ranjang menyala satu per satu.\nSembilan napas ikut naik, lalu turun.'], ['', 'Sebelas tahun lalu kamu memilih ruanganmu tetap terang.\n' + (G.mb > 5 ? `Empat malam ini pun Melati kamu gelapkan ${G.mb | 0} menit. ` : 'Empat malam ini Melati tidak pernah kamu gelapkan. ') + 'Malam ini kamu duduk dalam gelap, dan tidak menyentuh apa pun.'], ['04.41', 'Satu per satu tiang infus itu berhenti berderit.\n“Terima kasih, Pak. Sekarang matikan.”'], ['Tiga sirkuit penuh', 'Akhir 2 dari 4']],
  mangkir: () => [['', 'Kamu berlari menyusuri lorong. Satu pintu. Dua pintu. Tangga.\nLalu sebuah pintu bertuliskan RUANG PANTAU.'], ['', 'Di dalamnya monitor menyala. Kamera 9 menampilkan sebuah kursi kosong,\ndan sembilan orang yang menunggu seseorang duduk.'], ['Tinggalkan pos', 'Akhir 3 dari 4\n\nSebelas tahun lalu juga begini, kan?']],
  penuh: () => [['', (G.mut && G.mut.satu ? 'Satu kesalahan cukup untuk mengakhiri shift ini.\n' : G.deaths < 6 ? 'Pagi datang, tetapi kolom laporanmu nyaris kosong.\nPos depan memindahkan namamu ke daftar pasien. ' : 'Ranjang keenam terisi.\n') + 'Perawat menarik selimut sampai ke dagumu dan mencatat jamnya.'], ['', 'Di Ruang Pantau seseorang duduk, menaikkan monitor, dan mulai menghafal isi tiap ruangan.\nTermasuk kamu.'], ['Bangsal penuh', 'Akhir 4 dari 4']]
};
function ending(k) {
  const nd = G.deaths, l = ENDS[k](), ml = mutList(G.mut);
  jobs.length = 0; setFlip(false); ob('');
  for (const a in amb) amb[a].set(0, .8); G.mon = false; ui();
  const e = store.get('ends', []); if (!e.includes(k)) { e.push(k); store.set('ends', e); }
  if (ml.length && (k === 'pagi' || k === 'melati')) store.set('mutWins', (store.get('mutWins', 0) || 0) + 1);
  G.end = k; store.set('lalu', { ok: G.ok, bad: G.bad, d: G.deaths, mb: G.mb | 0 });
  if (k === 'penuh' || k === 'mangkir') { if (k === 'penuh') G.deaths = 3; G.ck = 0; saveGame(); } else if (!G.daily) store.del('save');
  const z = l[l.length - 1]; l[0][3] = () => k === 'melati' ? Snd.gong(110, .1) : Snd.fx.drop(); l[1][3] = () => k === 'melati' ? fx.wheel(null, .4) : fx.whisper('jaga', null, .7);
  z[1] += `\n\n${G.ok} laporan benar, ${G.bad} salah. Mati ${nd} kali. ${Math.floor(G.time / 60)} menit.` + (ml.length ? `\nMode Tantangan: ${ml.join(', ')}.` : '') + (store.get('save', null) && !G.daily ? '\nPilih Lanjutkan untuk mengulang malam ini.' : ''); z[2] = 12;
  cards(l, toMenu);
}
function dawn() {
  if (G.daily) {
    jobs.length = 0; setFlip(false); ob(''); G.mon = false; ui(); for (const a in amb) amb[a].set(0, 1);
    const prev = store.get('hariDone', '');
    store.set('hariDone', G.daily);
    if (prev !== G.daily) store.set('hariCount', (store.get('hariCount', 0) || 0) + 1);
    fx.beep(520);
    cards([['05.00 — Harian Selesai', `Tantangan Harian ${todayLabel(G.daily)} terlewati.\n\n${G.ok} laporan benar, ${G.bad} salah. ${Math.floor(G.time / 60)} menit.`, 9]], toMenu);
    return;
  }
  if (G.night === 4) return ending(G.ok < 8 ? 'penuh' : 'pagi');
  jobs.length = 0; setFlip(false); ob(''); G.mon = false; ui(); for (const a in amb) amb[a].set(0, 1);
  const n = G.night, msg = [null, 'Matahari masuk lewat ventilasi. Tidak ada yang bertanya soal tiang infus di lorong.', 'Pak Darto tidak ada di daftar pegawai. Kamu sudah mengeceknya dua kali.', 'Kamu bermimpi menghitung ranjang. Selalu sembilan, padahal di bangsal cuma muat enam.'][n];
  G.night++; G.ck = 0; G.sus = 0; G.used = []; saveGame(); fx.beep(440);
  cards([['05.00', msg + (G.ev < n ? '\n\nLoker di belakangmu masih terbuka. Kamu belum memeriksanya.' : ''), 5.5]], () => { reset(); intro(); });
}

/* ---------- arah pandang, benda yang bisa dipakai ---------- */
function turn(k) {
  if (G.dead) return;
  if (G.mon) { cycle(k); return; }
  G.v = (G.v + k + 4) % 4; G.sel = 0;
  camKick(-k * 0.085, -0.012); vmKick(-k * 52, 10, -k * 0.65); Kendali.rumble(0.1, 0.04, 24);
  Snd.noise({ f: 500, a: .08, d: .22, g: .05 });
  if (G.v === 2 && G.susT > 0) { G.susT = -.6; Snd.fx.sting(opt.soft ? .35 : 1.05); G.tear = .7; Kendali.rumble(0.5, 0.72, 180); }
  ui();
}
function monitor(on) {
  if (G.dead || G.trip > 0 || (on && G.v !== 0)) return;
  if (on === G.mon) return;
  G.mon = on; G.cats = false;
  camKick(0, on ? -0.04 : 0.042); vmKick(0, on ? 42 : -36, on ? 0.35 : -0.35); Kendali.rumble(0.18, 0.08, 45);
  if (on) Snd.fx.crtOn(msrc(2)); else fx.sw();
  amb.static.set(on ? .28 : 0, .2); amb.crt.set(on ? .22 : 0, .25);
  if (!on) { G.photo = false; setFlip(false); }
  ui();
}
function cycle(k) { const l = G.k9 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [1, 2, 3, 4, 5, 6, 7, 8]; setCam(l[(l.indexOf(G.cam) + k + l.length) % l.length]); }
function setCam(i) {
  if (i === 9 && !G.k9) return;
  if (i === G.cam) return;
  if (G.mon && G.monK >= 1 && live(G.cam)) E.snap(Art.T.scr[1 + (G.sd = (G.sd || 0) ^ 1)], .34);
  G.cam = i; G.cats = false; G.burst = Math.max(G.burst, .13); G.bw = null; G.seen[i] = 1;
  CAM_FX.vSw = opt.shake ? (opt.soft ? 0.45 : 1.0) : 0;
  vmKick(0, 18, 0.2); Kendali.rumble(0.14, 0.04, 28);
  fx.sw();
  if (live(i)) Snd.tone({ f: [0, 98, 82, 73, 147, 110, 123, 58, 65, 49][i], a: .05, d: .45, g: .05, to: msrc(1.5) });
  ui();
}
function spots() {
  const L = [];
  if (G.v === 0) {
    if (G.tel) L.push({ x: .72, y: .86, z: -1.02, r: .18, t: 'Angkat telepon (KAM ' + G.tel.r + ')', f: answer });
    L.push({ x: -.86, y: .8, z: -1.04, r: .17, t: 'Buka buku jaga', f: () => read(rules()) });
    L.push({ x: 0, y: 1.18, z: -1.18, r: .42, t: 'Lihat monitor', f: () => monitor(true), def: 1 });
  } else if (G.v === 1) {
    SWK.forEach((k, i) => {
      if (!usable(k)) return;
      const jamTxt = G.jam[k] ? ` [MACET — KAM ${G.jam[k].r}]` : (k === 'l' && G.kl >= LIM[opt.dif] - 1) || (k === 'p' && G.kp >= LIM[opt.dif] - 1) ? ' (mulai terbiasa)' : '';
      L.push({ ...W.sw[k], y: W.sw[k].y + .03, r: .2, k, t: `${i + 1}. ${SWN[k]}: ${G.sw[k] ? 'matikan' : 'nyalakan'}${jamTxt}`, f: () => { flip(k); ui(); } });
    });
  } else if (G.v === 2) {
    if (G.evOn) L.push({ x: -.82, y: 1.1, z: 1.42, r: .3, t: 'Ambil kertas di loker', f: takeEv, def: 1 });
  } else if (G.night > 1) {
    L.push({ x: -2, y: 1, z: .4, r: .35, hold: 2.6, t: 'Tahan: tinggalkan pos dan lari', f: () => ending('mangkir'), def: 1 });
  }
  return L;
}
function takeEv() { const e = EV[G.ev]; if (!e) return; G.ev++; G.evOn = false; saveGame(); read(`<h3>${e[0]}</h3><div class="tg">${e[1]}</div><small>Kertas ini kamu selipkan di buku jaga. Tekan ${nm('E')} untuk menutup.</small>`); }
/* titik dunia ke posisi layar 0..1 (tepat di semua rasio termasuk HP tegak) */
function proj(x, y, z) {
  const c = E.cam, dx = x - c.x, dy = y - c.y, dz = z - c.z, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  const Z = dx * sy * cp + dy * sp - dz * cy * cp; if (Z < .05) return null;
  const X = dx * cy + dz * sy, Y = -dx * sy * sp + dy * cp + dz * cy * sp, f = E.foc / Math.max(1, E.H), a = E.W / Math.max(1, E.H);
  return [.5 + X / Z * f / a, .5 - Y / Z * f, f / Z];
}
function hot() {
  if (G.mon || G.dead || (G.trip > 0 && G.v === 1)) return null;
  const L = spots(); if (!L.length) return null; const a = CR.w / Math.max(1, CR.h);
  if (now - MOUSE.t < 4) {
    let b = null, q = 1e9;
    for (const s of L) { const p = proj(s.x, s.y, s.z); if (!p) continue; const d = Math.hypot((p[0] - MOUSE.x) * a, p[1] - MOUSE.y); if (d < s.r * p[2] * (Kendali.on ? 1.6 : 1.12) && d < q) { q = d; b = s; } }
    if (b || G.v === 0) return b;
  }
  if (G.v === 1) return L[clamp(G.sel, 0, L.length - 1)];
  if (G.v === 0) return G.tel ? L[0] : L.find(s => s.def);
  return L.find(s => s.def) || L[0];
}
H.key = c => {
  if (G.dead) return;
  const n = /^(Digit|Numpad)([1-9])$/.exec(c), d = n ? +n[2] : 0;
  if (G.mon) {
    if (G.cats) {
      if (d >= 1 && d <= 5) return report(CATS[d - 1][0]);
      if (c === 'ArrowDown' || c === 'KeyS') { G.sel = (G.sel + 1) % 5; return ui(); }
      if (c === 'ArrowUp' || c === 'KeyW') { G.sel = (G.sel + 4) % 5; return ui(); }
      if (c === 'KeyE' || c === 'Enter') return report(CATS[G.sel][0]);
      if (c === 'KeyL' || c === 'Space') { G.cats = false; return ui(); }
    }
    if (d) setCam(d);
    else if (c === 'KeyL' || c === 'KeyE') openRep();
    else if (/^(KeyS|Space|ArrowDown)$/.test(c)) monitor(false);
    else if (/^(KeyA|ArrowLeft)$/.test(c)) cycle(-1);
    else if (/^(KeyD|ArrowRight)$/.test(c)) cycle(1);
    else if (c === 'KeyT' && G.tel) { monitor(false); say(Kendali.on ? 'Ketuk teleponnya untuk mengangkat.' : 'Tekan T sekali lagi untuk mengangkat.', 2.2); }
    else if (c === 'KeyB') read(rules());
    return;
  }
  if (/^(KeyA|ArrowLeft)$/.test(c)) turn(-1);
  else if (/^(KeyD|ArrowRight)$/.test(c)) turn(1);
  else if (/^(Space|KeyW)$/.test(c) || (c === 'ArrowUp' && G.v !== 1)) { if (G.v === 0) monitor(true); else { G.v = 0; ui(); } }
  else if (c === 'KeyS') { if (G.v !== 0) { G.v = 0; ui(); } else monitor(true); }
  else if (c === 'KeyT' && G.v === 0) answer();
  else if (c === 'KeyB') read(rules());
  else if (G.v === 1 && c === 'ArrowDown') { MOUSE.t = -9; G.sel = (G.sel + 1) % spots().length; }
  else if (G.v === 1 && c === 'ArrowUp') { MOUSE.t = -9; const l = spots().length; G.sel = (G.sel + l - 1) % l; }
  else if (d && G.v === 1 && d <= 7 && usable(SWK[d - 1])) { flip(SWK[d - 1]); ui(); }
  else if (c === 'KeyE' || c === 'Enter') { const h = hot(); if (h && !h.hold) h.f(); }
};
function openRep() {
  if (G.busy > 0) return fx.buzz(.15, msrc(1));
  const a = G.night === 4 && G.cam < 9 && live(G.cam) && !G.did.includes('duluan') && G.t > DUR[4] * .2 && G.an.find(q => q.r === G.cam);
  if (a) { G.did.push('duluan'); G.an = G.an.filter(q => q !== a); G.ok++; G.busy = 2.5; G.burst = .6; fx.sw(); Snd.duck(3); say(`Pos depan: “KAM ${G.cam} diterima. Kami juga melihatnya. Dari belakangmu.”`, 5); return ui(); }
  G.cats = !G.cats; G.sel = 0; fx.beep(500, .05); ui();
}

/* ---------- antarmuka ---------- */
const MAP = [[1, 1, 4, 27, 27, 'Lobi'], [5, 1, 35, 27, 25, 'Tangga'], [8, 1, 64, 27, 20, 'Lorong'], [2, 30, 4, 32, 25, 'Koridor'], [3, 64, 4, 35, 34, 'Bangsal'], [4, 30, 33, 32, 27, 'Bayi'], [6, 30, 64, 32, 32, 'Bedah'], [7, 64, 42, 35, 54, 'Jenazah'], [9, 1, 84, 27, 14, '']];
let fastUi = '';
function setupUi() {
  const m = $('#map'); m.innerHTML = '<span style="left:5px;bottom:3px" id="kamu">kamu</span><span class="mapHdr">DENAH CCTV</span>';
  for (const [i, x, y, w, h, t] of MAP) {
    const b = document.createElement('button'); b.id = 'k' + i; b.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
    b.dataset.blk = W.rooms[i] && W.rooms[i].blk ? W.rooms[i].blk.toUpperCase() : '';
    b.innerHTML = i === 9 ? '9 !' : i + '<br>' + t; b.setAttribute('aria-label', 'Kamera ' + i + (b.dataset.blk ? ', sirkuit ' + b.dataset.blk : ''));
    b.onclick = () => { if (mode === 'play') setCam(i); b.blur(); }; m.append(b);
  }
  const c = $('#cats');
  CATS.forEach(([k, t], i) => { const b = document.createElement('button'); b.innerHTML = `<kbd>${i + 1}</kbd> ${t}`; b.onclick = () => { if (mode === 'play') report(k); b.blur(); }; c.append(b); });
  const tapFx = () => { if (Kendali.on) Kendali.rumble(0.08, 0, 14); };
  $('#bRep').onclick = () => { tapFx(); if (mode === 'play') openRep(); $('#bRep').blur(); };
  const p = $('#bPho'); p.onpointerdown = () => { tapFx(); keys.KeyR = true; }; p.onpointerup = p.onpointerleave = p.onpointercancel = () => keys.KeyR = false;
  $('#goL').onclick = () => { tapFx(); turn(-1); $('#goL').blur(); };
  $('#goR').onclick = () => { tapFx(); turn(1); $('#goR').blur(); };
  $('#goU').onclick = () => { tapFx(); if (G.v !== 0 && !G.mon) { G.v = 0; camKick(0, -0.02); ui(); } else monitor(!G.mon); $('#goU').blur(); };
  $('#goP').onclick = () => { tapFx(); $('#goP').blur(); pause(); };
  if ($('#goB')) $('#goB').onclick = () => { tapFx(); $('#goB').blur(); if (mode === 'play' && G && !G.dead) read(rules()); };
  const cv = $('#cv');
  cv.addEventListener('pointermove', e => { MOUSE.x = (e.clientX - CR.x) / CR.w; MOUSE.y = (e.clientY - CR.y) / CR.h; MOUSE.t = now; if (MOUSE.sx !== undefined && e.pointerType === 'touch') MOUSE.dx = e.clientX - MOUSE.sx; });
  cv.addEventListener('pointerdown', e => { if (mode !== 'play' || !G || G.dead) return; MOUSE.x = (e.clientX - CR.x) / CR.w; MOUSE.y = (e.clientY - CR.y) / CR.h; MOUSE.t = now; MOUSE.sx = e.clientX; MOUSE.dx = 0; MOUSE.down = true; const h = hot(); if (e.pointerType !== 'touch' && h && !h.hold) h.f(); });
  addEventListener('pointerup', e => { const was = MOUSE.down; MOUSE.down = false; if (mode !== 'play' || !G || G.dead || e.pointerType !== 'touch' || !was) return; if (Math.abs(MOUSE.dx) > 60) turn(MOUSE.dx > 0 ? -1 : 1); else { const h = hot(); if (h && !h.hold) h.f(); } MOUSE.sx = undefined; });
  addEventListener('pointercancel', () => { MOUSE.down = false; MOUSE.sx = undefined; });
}
function ui() {
  if (!G || !W) return;
  const on = G.mon && G.monK >= 1 && !G.dead;
  $('#mon').classList.toggle('on', on);
  $('#mon').classList.toggle('k9on', !!G.k9);
  for (const id of ['#goL', '#goR']) $(id).hidden = G.mon || !!G.dead;
  $('#goU').hidden = !!G.dead;
  if ($('#goB')) $('#goB').hidden = !!G.dead;
  $('#goL').textContent = '◄ ' + VIEW[(G.v + 3) % 4];
  $('#goR').textContent = VIEW[(G.v + 1) % 4] + ' ►';
  $('#goU').textContent = G.mon ? (Kendali.on ? '▼ Turun' : '▼ Turunkan monitor') : G.v ? '▲ Kembali ke meja' : '▲ Monitor';
  $('#cats').classList.toggle('v', G.cats);
  $('#bRep').innerHTML = '<kbd>L</kbd> ' + (G.cats ? 'Batal' : G.busy > 0 ? 'Saluran sibuk' : 'Lapor perubahan');
  if ($('#bPho')) $('#bPho').hidden = !!(G.mut && G.mut.gelap);
  $('#line').textContent = G.line;
  document.querySelectorAll('#cats button').forEach((b, i) => b.classList.toggle('sel', i === G.sel));
  for (const m of MAP) {
    const b = $('#k' + m[0]);
    if (m[0] === 9) { b.hidden = !G.k9; b.className = 'k9' + (G.cam === 9 ? ' sel' : ''); }
    else b.className = (G.cam === m[0] ? 'sel' : '') + (live(m[0]) ? '' : ' off') + (G.tel && G.tel.r === m[0] ? ' ring' : '');
  }
  $('#kamu').hidden = !!G.k9;
}
let osdKey = '';
function hudTick() {
  const c = cap(), l = load(), j = jam(G.t);
  const jams = Object.keys(G.jam).map(k => k === 'l' ? 'Lampu' : 'Kunci');
  const overSec = G.over > 0 ? Math.ceil(G.over) : 0;
  const tripOn = G.trip > 0;
  const tempI = G.night > 2 ? Math.round(G.temp) : -1;
  const telR = G.tel ? G.tel.r : 0;
  const doorDanger = G.pat.st === 'pintu' && !G.sw.p;
  const s = [j, tripOn ? 1 : 0, l, c, overSec, tempI, G.sw.d ? 1 : 0, telR, jams.join(','), doorDanger ? 1 : 0, G.k9 ? 1 : 0, G.busy.toFixed(0)].join('|');
  if (s !== fastUi) {
    fastUi = s; $('#jam').textContent = j;
    const slots = Math.max(c, l, 4);
    let segs = '';
    for (let i = 0; i < slots; i++) {
      const cls = tripOn ? 'off' : i < l ? (i < c ? 'on' : 'ov') : i >= c ? 'cap' : '';
      segs += `<span class="pwrSeg ${cls}"></span>`;
    }
    const pwrCls = tripOn || l > c ? 'crit' : l === c ? 'warn' : '';
    const pwrTxt = tripOn ? 'LISTRIK PADAM' : overSec ? `BEBAN ${l}/${c} · JATUH ${overSec}d` : `BEBAN ${l}/${c}`;
    let html = `<div class="pwrRow ${pwrCls}"><span>DAYA</span><span>${pwrTxt}</span></div><div class="pwrBar" aria-hidden="true">${segs}</div>`;
    if (tempI >= 0) {
      const tCls = tempI >= 15 ? 'crit' : tempI >= 9 ? 'hot' : '';
      html += `<div class="infLine ${tCls}"><span>Jenazah</span><span>${tempI}°C${G.sw.d ? ' · Dingin' : ''}</span></div>`;
    }
    if (telR) html += `<div class="infLine hot"><span>Telepon</span><span>KAM ${telR}</span></div>`;
    if (jams.length) html += `<div class="infLine crit"><span>Macet</span><span>${aman(jams.join(', '))}</span></div>`;
    if (G.k9) html += `<div class="infLine crit"><span>KAMERA 9</span><span>TATAP LAYAR</span></div>`;
    if (doorDanger) html += `<div class="infLine crit"><span>PINTU</span><span>TIDAK TERKUNCI!</span></div>`;
    if (G.daily) html += `<div class="infTag">Harian ${aman(todayLabel(G.daily))}</div>`;
    else {
      const ml = mutList(G.mut);
      if (ml.length) html += `<div class="infTag">Tantangan: ${aman(ml.map(x => x.split(' ')[0]).join('/'))}</div>`;
    }
    $('#info').innerHTML = html;
    $('#info').classList.toggle('bad', tripOn || l > c || tempI > 14 || jams.length > 0 || doorDanger || !!G.k9);
    if (G.mon) ui();
  }
  if (G.mon && G.monK >= 1) {
    const r = G.cam, fz = G.an.find(a => a.r === r && a.a.feed === 'beku'), nm = r === 9 ? 'RUANG PANTAU' : W.rooms[r].name;
    const k9Meta = r === 9 && G.k9 && G.prevQuit && G.k9.w > .45 && G.k9.w < 3.1;
    const t = k9Meta ? `KAM 9  TERAKHIR ${G.prevQuit}` : `KAM ${r}  ${nm}`, q = $('#lab'), ph = G.photo && r !== 9, tx = ph ? 'FOTO ARSIP  ' + nm : t;
    const isK9 = r === 9 && !!G.k9;
    if (q.textContent !== tx) q.textContent = tx;
    q.classList.toggle('pf', ph);
    q.classList.toggle('k9a', isK9);
    const tm = ph ? 'siang hari' : k9Meta ? `${G.prevQuit}:00` : jamS(fz ? fz.frzT : G.t);
    if ($('#tm').textContent !== tm) $('#tm').textContent = tm;
    const no = r !== 9 && !live(r) && !ph ? 'TIDAK ADA SINYAL\nsirkuit kamera ' + W.rooms[r].blk.toUpperCase() + ' mati' : '';
    if ($('#nos').textContent !== no) $('#nos').textContent = no;
    const osd = $('#osdRec');
    if (osd) {
      const blk = W.rooms[r] && W.rooms[r].blk ? W.rooms[r].blk.toUpperCase() : '-';
      const state = ph ? 'arsip' : isK9 ? 'k9view' : G.k9 ? 'k9alert' : !live(r) ? 'off' : 'rec';
      const stateKey = state + ':' + blk;
      if (stateKey !== osdKey) {
        osdKey = stateKey;
        osd.className = state === 'arsip' ? 'arsip' : (state === 'k9view' || state === 'k9alert') ? 'k9' : '';
        osd.innerHTML = state === 'arsip' ? '<span class="dot arsip"></span>ARSIP SIANG'
          : state === 'k9view' ? '<span class="dot k9"></span>KAM 9 · TATAP LAYAR, JANGAN MENOLEH'
          : state === 'k9alert' ? '<span class="dot k9"></span>KAMERA 9 MENYALA — BUKA SEKARANG'
          : state === 'off' ? '<span class="dot off"></span>NO SIGNAL · BLOK ' + blk
          : '<span class="dot rec"></span>REC · BLOK ' + blk;
      }
    }
    const kb = $('#k9Bar');
    if (kb) {
      if (isK9) {
        kb.style.display = 'block';
        const pct = clamp(G.k9.w / (4.2 + (G.k9.i || 0) * .5), 0, 1) * 100;
        kb.firstChild.style.width = pct.toFixed(1) + '%';
      } else if (kb.style.display !== 'none') {
        kb.style.display = 'none';
      }
    }
  }
}

/* ---------- menggambar sosok ---------- */
const pitchHead = (p, r = 0) => { const c = Math.cos(p), s = Math.sin(p), a = Math.cos(r), b = Math.sin(r); return (x, y, z) => { const Y = y * c + z * s, Z = z * c - y * s; return [x * a - Y * b, x * b + Y * a, Z]; }; };
function drawPat(x, z, ry, o = {}) {
  const s = o.s || 1, l = o.lamp ?? 20, w = now * 1.3, sw = o.sw ?? .02, c = Math.cos(ry), n = Math.sin(ry);
  E.draw(fig.pat, { x, y: o.y || 0, z, ry, s, lamp: l, warp: (a, b, d) => { const k = o.reach && b < 1.6 && Math.abs(a) > .24 && b > .4 ? (1.6 - b) * o.reach : 0; return [a + Math.sin(w + b * 2) * sw * b, b + k * .85, d + (b > 1.1 ? (b - 1.1) * .16 : 0) + k * .8]; } });
  if (!o.nopole) E.draw(fig.pole, { x: x + (.47 * c + .36 * n) * s, z: z + (-.47 * n + .36 * c) * s, ry, s, lamp: l });
  const hy = 1.86 * s, f = .1 * s;
  E.draw(o.open ? fig.patHO : fig.patH, { x: x + n * f + Math.sin(w + 3.7) * sw * 1.7 * c, y: (o.y || 0) + hy, z: z + c * f, ry: ry + (o.hy || 0), s, lamp: l, warp: pitchHead(o.hp || 0, o.tilt ?? .12) });
}
function drawSus(x, z, ry, o = {}) {
  const l = o.lamp ?? 18;
  E.draw(fig.sus, { x, z, ry, s: o.s || 1, lamp: l });
  E.draw(o.back ? fig.susB : fig.susH, { x: x + Math.sin(ry) * .05, y: 1.66 * (o.s || 1), z: z + Math.cos(ry) * .05, ry, s: o.s || 1, lamp: l, warp: pitchHead(o.hp || 0, o.tilt ?? .3) });
}
const toLens = (x, z, c) => Math.atan2(c.x - x, c.z - z);

/* ---------- lampu titik dinamis & gambar kamera ---------- */
const NOIR = [.74, .9, .78];
function corridorRed() {
  if (!G) return false;
  return acts(8).some(a => a.lamp === 'red') || G.pat.st === 'pintu' || (G.pat.st === 'walk' && G.pat.room === 8) || G.over > 0 || G.an.length >= 4;
}
function feedLights(r, red, sp) {
  const pts = [];
  if (r === 8 && (red || corridorRed())) {
    /* lampu darurat merah berputar lambat (< 2 Hz, aman fotosensitif) menyapu dinding baja Lorong 8 */
    const ang = now * 2.8;
    const p1 = .64 + .36 * Math.sin(now * 3.4), p2 = .64 + .36 * Math.sin(now * 3.4 + 2.1);
    pts.push([-5.2 + Math.cos(ang) * 2.1, 2.12, Math.sin(ang) * .62, 2.05 * p1, .16 * p1, .12 * p1, 6.4]);
    pts.push([-10.1 + Math.cos(ang + 1.8) * 1.6, 2.12, -Math.sin(ang + 1.8) * .55, 1.45 * p2, .13 * p2, .10 * p2, 5.8]);
  } else if (r === 9) {
    const k = .88 + .12 * Math.sin(now * 2.1);
    pts.push([0, 1.12, -1.04, .22 * k, .74 * k, .56 * k, 2.45]);
    pts.push([-1.36, .98, -1.02, .42, .24, .09, 2.2]);
  } else if (sp) {
    pts.push([sp.spot[0], sp.spot[1] + .12, sp.spot[2], 1.25, 1.38, 1.18, 3.8]);
  } else if (red) {
    const p = .68 + .32 * Math.sin(now * 3.1);
    pts.push([0, 2.3, 0, 1.45 * p, .15 * p, .12 * p, 6.2]);
  }
  return pts.length ? pts : null;
}
function boothLights(dark, sit) {
  const pts = [];
  /* 1. pendar tabung CRT cyan-hijau lembut menerpa meja jaga */
  if (!dark) {
    const k = .88 + .12 * Math.sin(now * 2.1);
    if (G.k9) pts.push([0, 1.12, -1.04, .18 * k, .88 * k, .52 * k, 2.5]);
    else pts.push([0, 1.12, -1.04, .22 * k, .74 * k, .62 * k, 2.45]);
  }
  /* 2. lampu meja darurat kiri: redup siaga, menyala kuning hangat berkedip lembut (<1 Hz) saat daya drop/padam */
  const dip = G.trip > 0 || G.dip > 0 || G.over > 0 || G.lk < .82 || (G.sw.m && G.mel > .25);
  const flk = .82 + .18 * Math.sin(now * 4.2 + Math.sin(now * 1.7));
  const em = (dip ? (G.trip > 0 ? 1.35 : 1.02) : .26) * flk;
  pts.push([-1.36, .98, -1.02, 1.45 * em, .78 * em, .24 * em, 2.75]);
  /* 3. percik listrik biru terang di panel sekring saat sakelar jatuh/macet/kelebihan beban */
  if (G.sparkT > 0) {
    const sp = clamp(G.sparkT / .36, 0, 1), s2 = sp * sp;
    pts.push([1.74, G.sparkY || 1.28, G.sparkZ || 0, .42 * s2, 1.18 * s2, 2.4 * s2, 2.95]);
  }
  /* 4. bias merah darurat Lorong 8 menembus kaca pintu ruang pantau saat ancaman tinggi */
  if (sit && corridorRed()) {
    const p = .62 + .38 * Math.sin(now * 3.4);
    pts.push([-3.8, 2.1, Math.sin(now * 2.8) * .5, 1.55 * p, .14 * p, .10 * p, 5.2]);
  }
  return pts;
}
function feed(r, photo) {
  const q = W.rooms[r], c = q.cam, B = !photo && G.bw && G.bw.r === r ? G.bw : null;
  const act = photo ? [] : B && B.t > 1.1 ? [...acts(r), B.a] : acts(r), fz = act.some(a => a.feed === 'beku'), t = fz ? 3 : now;
  const sw = opt.shake && !photo ? CAM_FX.swSettle : 0;
  setFovSmart(c.fov + sw * 0.9); E.cam.x = c.x; E.cam.y = c.y; E.cam.z = c.z;
  E.cam.yaw = c.yaw + (photo ? 0 : Math.sin(t * .24) * c.sw); E.cam.pitch = c.pitch - sw * 0.012; E.cam.roll = sw * 0.007; E.begin();
  if (r === 9) return;
  const lm = act.find(a => a.lamp), sp = act.find(a => a.spot);
  if (r === 8) World.light(q, photo || G.sw.l ? (lm ? lm.lamp : '') : 'off');
  else { q.spot = sp ? { x: sp.spot[0], y: sp.spot[1], z: sp.spot[2], r: 3.4, i: 3, on: true } : null; World.light(q, lm ? lm.lamp : sp ? 'spot' : ''); }
  World.draw(q, act);
  const la = (x, z) => World.lampAt(q, x, 1.2, z);
  if (r === 8 && (photo || G.sw.l)) E.draw(W.tubeC);
  if (r === 7 && !photo) for (let i = 0; i < G.dr; i++) { const d = W.drawers[i]; E.draw(F.drawer, { x: d[0], y: d[1], z: -2.9 + 1.5 * (i === G.dr - 1 && G.temp < 22 ? .75 : 1), lamp: la(d[0], -1.6) }); }
  if (r === 3 && (!photo ? G.deaths : G.night === 4)) for (let i = 0; i < (photo ? 6 : G.deaths); i++) { const b = q.beds[5 - i]; E.draw(F.body, { x: b[0], z: b[1], ry: b[1] < 0 ? 0 : Math.PI, y: -.06, lamp: la(b[0], b[1]) }); }
  if (B && B.t > .25) { const s = q.spots[1], a = toLens(s[0], s[1], c), h = clamp((1.3 - B.t) * 2.4, 0, 1); World.blob(s[0], s[1], .8); E.draw(fig.me, { x: s[0], z: s[1], ry: a + Math.PI * .8, lamp: la(s[0], s[1]) }); E.draw(fig.meH, { x: s[0], y: 1.66, z: s[1], ry: a + Math.PI * (.8 - h * .75), lamp: la(s[0], s[1]), warp: pitchHead(.2 - h * .4, h * .25) }); }
  if (photo) return;
  const T = G.tel;
  if (T && T.r === r && q.ph && !fz) {
    const [x, z, a] = q.ph; if (T.good || T.sus) World.blob(x, z, .75);
    if (T.good) { E.draw(fig.darto, { x, z, ry: a, lamp: la(x, z) }); E.draw(fig.manH, { x: x + Math.sin(a) * .03, y: 1.66, z: z + Math.cos(a) * .03, ry: a + (T.t < 7 ? wrap(toLens(x, z, c) - a) * .7 : 0), lamp: la(x, z) }); }
    else if (T.sus) drawSus(x, z, a, { back: T.t > 5, lamp: la(x, z), tilt: T.t > 5 ? .1 : .5, hp: T.t > 5 ? 0 : .5 });
  }
  const p = G.pat;
  if (p.st === 'walk' && p.room === r && !fz && !(G.melOn && G.sw.m)) {
    const s = q.spots[p.stage], a = toLens(s[0], s[1], c), n = p.stage === q.spots.length - 1 && r !== 8;
    World.blob(s[0], s[1], 1);
    drawPat(s[0], s[1], a + (p.stage ? 0 : .7), { lamp: la(s[0], s[1]) + 4, s: n ? 1.2 : 1, open: n, hp: n ? .55 : .28, hy: p.stage ? 0 : -.7, tilt: n ? .3 : .12 });
  }
}
/* penampakan ke-1: ia mendekat. Ke-2: ia menirukan kepalamu. Ke-3: ia bergerak setengah detik lebih dulu, lalu badanmu menoleh sendiri. Ke-4: kursimu kosong */
function look9() {
  const k = G.k9, i = k ? k.i || 0 : 0, u = k ? clamp(k.a / 9, 0, 1) : 0, q = W.rooms[0], hd0 = (now - MOUSE.t < 4 ? (MOUSE.x - .5) * 2.2 : 0) + Math.sin(now * .9) * .07;
  G.hq.push([now, hd0]); while (G.hq.length > 1 && G.hq[1][0] < now - .5) G.hq.shift(); const lag = G.hq[0][1];
  World.draw(q, []); pdoor(); E.draw(W.scrS[0]); E.draw(W.seat, {}); const z = 1.3 - u * .62;
  if (i < 3) { const h = i === 2 ? lag - Math.max(0, u - .35) * 2.2 : lag; World.blob(0, .1, .7); E.draw(fig.guard, { ry: Math.PI + (i === 2 ? Math.max(0, u - .5) * .9 : 0), z: .1, lamp: 34 }); E.draw(fig.manH, { y: 1.26, z: .1, ry: Math.PI - h, lamp: 34 }); }
  const x = i === 3 ? .02 : .08, zz = i === 3 ? .75 + u * .3 : z, a = i === 3 ? toLens(x, zz, q.cam) : Math.PI, hh = i === 0 ? (u > .6 ? (u - .6) * 3.1 : 0) : i === 1 ? lag : i === 2 ? hd0 : 0;
  World.blob(x, zz, .75); E.draw(fig.me, { x, z: zz, ry: a, lamp: 26 }); E.draw(fig.meH, { x, y: 1.66, z: zz - .03, ry: a - hh, lamp: 24, warp: pitchHead(i === 3 ? -.1 + u * .5 : u > .6 ? .5 : -.35, i === 3 ? u * .5 : .1) });
}
function renderFeed(res = true) {
  E.setMask('ir');
  const r = G.cam, photo = G.photo && r !== 9, ok = r === 9 ? !!G.k9 : live(r) || photo; let m = false;
  const trK = opt.soft ? .5 : 1;
  if (!ok || G.burst > .12) {
    E.begin();
    if (G.face > 0) { setFovSmart(50); E.cam.x = E.cam.z = E.cam.yaw = E.cam.pitch = E.cam.roll = 0; E.cam.y = 1.6; E.begin(); E.draw(fig.patHO, { y: 1.58, z: -.52, lamp: 26, warp: pitchHead(.05, .18) }); }
    E.resolve({ flash: G.face > 0 ? (opt.soft ? .28 : .5) : 0, amb: [.02, .02, .02], lampRGB: [1, 1, 1], fog: [16, 20, 18], grain: G.face > 0 ? 40 : 62, vig: .7, tear: .5 * trK, cctv: 1, snow: G.face > 0 ? .24 : .82, anom: .45, offscreen: !res });
  } else {
    const act = photo ? [] : acts(r); m = act.some(a => a.feed === 'balik');
    if (r === 9) { feed9(); look9(); } else feed(r, photo);
    const red = act.some(a => a.lamp === 'red'), off = act.some(a => a.lamp === 'off'), sp = act.find(a => a.spot);
    const patHere = G.pat.st === 'walk' && G.pat.room === r;
    const anomLv = r === 9 ? .65 : patHere ? .22 + G.pat.stage * .28 : act.length ? .16 : 0;
    const tearVal = Math.max(G.tear, patHere && G.pat.stage === 2 ? .35 : 0) * trK;
    const darkK = G.mut && G.mut.gelap ? .54 : 1;
    const baseAmb = red ? [.14, .06, .05] : off ? [.05, .06, .055] : [.16, .185, .165];
    E.resolve(photo ? {
      flash: .25, amb: [.34, .3, .22], lampRGB: [2, 1.8, 1.35], lampK: 1.2, fog: [24, 20, 14],
      grain: 7, vig: .5, gray: .75, tint: [1.12, 1, .74], photo: 1, ao: .34, vol: 0, offscreen: !res
    } : {
      flash: off ? .8 : 1.02, flashRGB: [.9, 1, .92], amb: baseAmb.map(v => v * darkK),
      lampRGB: red ? [2.6, .34, .24] : [1.75, 1.9, 1.65], ghost: res, fog: [7, 10, 9], grain: 13 + (G.night - 1) * 2,
      vig: G.mut && G.mut.gelap ? .96 : .85, gray: red || (r === 8 && corridorRed()) ? .12 : .5, tint: NOIR.map(v => v * 1.18), tear: tearVal,
      cctv: 1, anom: anomLv, ao: .44, vol: r === 7 || r === 8 ? .24 : .14, ptLights: feedLights(r, red, sp), offscreen: !res
    });
  }
  if (res) setFlip(m);
}
function feed9() { const c = W.rooms[0].cam; setFovSmart(c.fov); Object.assign(E.cam, { x: c.x, y: c.y, z: c.z, yaw: c.yaw, pitch: c.pitch, roll: 0 }); E.begin(); }

/* ---------- gambar ruang pantau ---------- */
function pdoor(open = 0) { const l = World.lampAt(W.rooms[0], -1.8, 1.2, 0); E.draw(W.pdoor, { x: -2.03 + Math.sin(open) * .5, z: -.02 + (1 - Math.cos(open)) * -.5, ry: open, lamp: l }); if (G.sw && G.sw.p && !open) E.draw(W.bolt, { x: -2.03, z: -.02 }); }
function renderRoom() {
  E.setMask('senter');
  const q = G.dead, b = opt.shake ? 1 : 0, softK = opt.soft ? .45 : 1, c = E.cam, u = q ? q.t : 0; let fade = 1;
  const monE = G.monK * G.monK * (3 - 2 * G.monK);
  const breathFov = b * (Math.sin(now * 1.05) * .35 + Math.sin(now * 2.1) * .28 * CAM_FX.th) * softK;
  const targetFov = 74 - monE * 30 - CAM_FX.th * 2.0 * (1 - monE) * softK + breathFov;
  CAM_FX.fov += (targetFov - CAM_FX.fov) * Math.min(1, dt * 10);
  setFovSmart(CAM_FX.fov);
  c.x = 0; c.y = 1.35 - monE * .17 + Math.sin(now * 1.15) * .0045 * b + CAM_FX.sp * .09 * b; c.z = .14 - monE * .62;
  c.yaw = G.yaw + G.px * (1 - monE);
  c.pitch = -.06 * (1 - monE) + G.py * (1 - monE) + CAM_FX.sp * b;
  c.roll = clamp(CAM_FX.roll * (1 - monE * .85), -.021, .021) * b;
  if (q) fade = deathCam(q);
  const left = Math.abs(wrap(c.yaw + Math.PI / 2)) < 1.75, sit = left || (q && q.k === 'pasien');
  E.begin();
  if (sit) { const r8 = W.rooms[8]; World.light(r8, G.sw.l ? '' : 'off'); World.draw(r8, acts(8)); if (G.sw.l) E.draw(W.tubeC); }
  World.draw(W.rooms[0], []);
  const open = q && q.k === 'pasien' ? Math.min(1.45, u * 3) : G.mel > 9 ? Math.min(1.3, (G.mel - 9) * .4) : 0; pdoor(open);
  const la = World.lampAt(W.rooms[0], 0, 1, 0);
  const dark = G.trip > 0 || (q && u > .2) || (G.sw.m && G.mel > .4);
  W.scr.forEach((s, i) => E.draw(dark ? W.scrO[i] : i === 0 ? (live(G.cam) || G.cam === 9 ? s : W.scrS[0]) : live(i === 1 ? 1 : 2) ? s : W.scrS[i]));
  const jamBlink = (now % 1.1) < .55; // ~0.9 Hz, aman
  for (const k of SWK) {
    if (k === 'm' && !G.melOn) continue;
    const s = W.sw[k], on = G.sw[k], jm = !!G.jam[k];
    E.draw(W.lever, { x: 1.79, y: s.y + (on ? .06 : -.06), z: s.z, lamp: la });
    const ledI = G.trip > 0 ? 0 : jm ? (jamBlink ? 2 : 0) : on ? (G.over > 0 ? 2 : 1) : 0;
    E.draw(W.led[ledI], { x: 1.835, y: s.y, z: s.z + .12, lamp: 12 });
  }
  if (G.melOn) E.draw(W.plateM);
  if (G.trip <= 0) { const n = cap(), l = load(); for (let i = 0; i < 5; i++) E.draw(W.led[i < l ? (i < n ? 3 : 2) : 0], { x: 1.835, y: 1.84, z: (i - 2) * .1, lamp: i < n ? 22 : 2 }); }
  E.draw(W.pcal[G.night - 1]); if (G.evOn && mode !== 'menu') E.draw(W.ev); if (G.tel && (now % 1.9) < 1) E.draw(W.ring);
  const p = G.pat, al = G.sw.l ? World.lampAt(W.rooms[8], -5, 1, 0) + 14 : 3;
  if (!q && sit) {
    if (p.st === 'walk' && p.room === 8) drawPat(p.stage ? -7.4 : -12.4, 0, Math.PI / 2, { lamp: al });
    else if (p.st === 'pintu') drawPat(-2.52, -.02, Math.PI / 2, { lamp: G.sw.l ? 44 : 17, open: true, tilt: .28 + Math.sin(now * .7) * .1, nopole: true, y: -.32 });
    else if (G.pane > 0) drawSus(-2.8 - (5 - G.pane) * 1.4, .1, -Math.PI / 2, { back: true, lamp: al });
  }
  if ((G.susT > 0 && Math.abs(wrap(c.yaw - Math.PI)) < 1.2) || G.susT < 0) drawSus(-.1, 1.35, Math.PI, { lamp: 30, tilt: .4, hp: -.1 });
  if (G.mel > 9) { const n = Math.min(5, ((G.mel - 9.5) / 1.3) | 0), S = [[-1.3, .1], [1.25, -.95], [-.72, -.72], [1.3, 1], [.1, 1.45]]; for (let i = 0; i < n; i++) drawPat(S[i][0], S[i][1], Math.atan2(-S[i][0], .14 - S[i][1]), { lamp: 80, nopole: i > 0, tilt: .08 * i, s: .97 }); }
  if (G.sparkT > 0) {
    const sy = G.sparkY || 1.28, sz = G.sparkZ || 0;
    for (let i = 0; i < 7; i++) {
      const a = now * 11 + i * 2.1, rad = (.42 - G.sparkT) * .55;
      E.dot(1.78 - Math.abs(Math.sin(a)) * .12, sy - rad * .6 + Math.cos(a * 1.7) * .08, sz + Math.sin(a * 1.3) * .12, 0xffffd890, 250, 0);
    }
  }
  if (q) deathScene(q);
  const darkK = G.mut && G.mut.gelap ? .52 : 1;
  const L = G.trip > 0 ? .02 : (G.sw.m ? .15 : G.lk * (.96 - G.night * .05));
  const boothFlash = q ? .48 : G.trip > 0 ? .3 : .14;
  E.resolve({
    flash: boothFlash, flashRGB: q ? [1, .95, .82] : G.trip > 0 ? [1, .76, .48] : [.86, .95, .86],
    amb: q ? [.03, .034, .034] : [.075 * darkK, .09 * darkK, .08 * darkK], lampRGB: [1.7, 1.78, 1.42], lampK: L,
    fog: [4, 6, 5], grain: 8 + G.night, vig: G.mut && G.mut.gelap ? .84 : .7, fade, tint: q ? [1.08, .9, .84] : null,
    tear: G.tear * (opt.soft ? .5 : 1), booth: 1, ao: .56, vol: G.trip > 0 ? .26 : .14, shade: .88,
    ptLights: boothLights(dark, sit)
  });
  setFlip(false);
}

/* ---------- lapisan latar depan ruang pantau (#vm): debu CRT, embun kaca pintu, umpan balik tangan/alat ---------- */
const vmCv = $('#vm'), vmG = vmCv ? vmCv.getContext('2d') : null;
const DUST = Array.from({ length: 24 }, (_, i) => ({
  u: ((i * 73 % 97) / 97), v: ((i * 41 % 89) / 89),
  sp: .006 + (i % 5) * .0035, ph: i * 1.7, s: i % 3 === 0 ? 2 : 1, d: .4 + (i % 4) * .25
}));
const DROPS = Array.from({ length: 14 }, (_, i) => ({
  u: .08 + ((i * 37 % 83) / 83) * .84, v: (i * .19) % 1,
  len: .14 + (i % 4) * .065, sp: .018 + (i % 5) * .009, a: .14 + (i % 3) * .06
}));
function renderVM() {
  if (!vmCv || !vmG) return;
  if (!G || mode === 'card' || mode === 'read' || G.dead) {
    if (vmCv.style.display !== 'none') { vmG.clearRect(0, 0, vmCv.width, vmCv.height); vmCv.style.display = 'none'; }
    return;
  }
  if (vmCv.style.display === 'none') vmCv.style.display = '';
  const tw = Math.max(240, E.W || 320), th = Math.max(135, E.H || 180);
  if (vmCv.width !== tw || vmCv.height !== th) { vmCv.width = tw; vmCv.height = th; }
  const g = vmG;
  g.clearRect(0, 0, tw, th);
  const inMon = G.mon && G.monK >= 1;
  const shk = opt.shake ? 1 : 0, softK = opt.soft ? .45 : 1;
  /* pegas teredam orde-2 (Loop 5) bereaksi pada kecepatan menoleh, napas figure-8, & sentakan alat */
  const curYaw = G.yaw + G.px, curPitch = G.py;
  const dYaw = clamp(wrap(curYaw - VM_SP.lyaw) / Math.max(dt, .008), -9, 9);
  const dPitch = clamp((curPitch - VM_SP.lpitch) / Math.max(dt, .008), -7, 7);
  VM_SP.lyaw = curYaw; VM_SP.lpitch = curPitch;
  const sc = th / 180;
  const figX = shk * Math.sin(now * 1.35) * 2.1 * sc;
  const figY = shk * Math.sin(now * 2.7) * 1.45 * sc;
  const targX = shk * clamp(-dYaw * 2.8 * sc, -14 * sc, 14 * sc) + figX;
  const targY = shk * clamp(dPitch * 2.4 * sc, -10 * sc, 10 * sc) + figY;
  const targR = shk * clamp(-dYaw * .026, -.12, .12) + shk * Math.sin(now * 1.35) * .018;
  const kS = 148, cS = 17.5;
  VM_SP.vx += ((targX - VM_SP.x) * kS - VM_SP.vx * cS) * dt;
  VM_SP.vy += ((targY - VM_SP.y) * kS - VM_SP.vy * cS) * dt;
  VM_SP.vrot += ((targR - VM_SP.rot) * 130 - VM_SP.vrot * 16) * dt;
  VM_SP.x = clamp(VM_SP.x + VM_SP.vx * dt, -22 * sc, 22 * sc);
  VM_SP.y = clamp(VM_SP.y + VM_SP.vy * dt, -18 * sc, 18 * sc);
  VM_SP.rot = clamp(VM_SP.rot + VM_SP.vrot * dt, -.28, .28);
  const dread = shk * softK * clamp((CAM_FX.th || 0) - .35, 0, .65);
  const trX = dread * (Math.sin(now * 16.5) * 1.1 + Math.cos(now * 11.3) * .6) * sc;
  const trY = dread * Math.cos(now * 14.2) * .95 * sc;
  const bobX = VM_SP.x + trX;
  const bobY = VM_SP.y + trY;

  /* 1. butiran debu melayang di ruang pantau menangkap cahaya CRT & lampu meja darurat */
  if (!inMon) {
    const faceDesk = Math.max(0, Math.cos(G.yaw));
    const powerDip = G.trip > 0 || G.dip > 0 || G.over > 0 || G.lk < .82;
    const crtOn = G.trip <= 0 && !(G.sw.m && G.mel > .4);
    for (const p of DUST) {
      const px = ((p.u - G.yaw * .16 * p.d - G.px * .25 * p.d + Math.sin(now * .45 + p.ph) * .018 + 8) % 1) * tw;
      const py = ((p.v - now * p.sp + G.py * .22 * p.d + 8) % 1) * th;
      const pulse = .55 + .45 * Math.sin(now * 1.4 + p.ph);
      let r = 172, gr = 190, b = 178, a = .11 * pulse;
      if (powerDip && px < tw * .55) { r = 235; gr = 168; b = 82; a = .22 * pulse; }
      else if (crtOn && faceDesk > .35) { r = 135; gr = 225; b = 198; a = (.16 + .12 * faceDesk) * pulse; }
      g.fillStyle = `rgba(${r},${gr},${b},${a.toFixed(3)})`;
      g.fillRect(px | 0, py | 0, p.s, p.s);
    }
    /* 2. embun tipis & lelehan kondensasi hujan pada kaca pintu ruang pantau (menghadap kiri) */
    if (Math.abs(wrap(G.yaw + Math.PI / 2)) < .95 && G.monK < .55) {
      const p0 = proj(-2.0, 1.80, -.25), p1 = proj(-2.0, 1.08, .25);
      if (p0 && p1) {
        const x0 = Math.min(p0[0], p1[0]) * tw, x1 = Math.max(p0[0], p1[0]) * tw;
        const y0 = Math.min(p0[1], p1[1]) * th, y1 = Math.max(p0[1], p1[1]) * th;
        const gw = x1 - x0, gh = y1 - y0;
        if (gw > 10 && gh > 10) {
          const redDoor = corridorRed();
          g.save();
          g.beginPath(); g.rect(x0, y0, gw, gh); g.clip();
          g.fillStyle = redDoor ? 'rgba(180,52,44,0.06)' : 'rgba(150,185,175,0.05)';
          g.fillRect(x0, y0, gw, gh);
          for (const dr of DROPS) {
            const dx = x0 + dr.u * gw;
            const dy = y0 + ((dr.v + now * dr.sp) % 1.18 - .12) * gh;
            const dl = dr.len * gh;
            g.fillStyle = redDoor ? `rgba(230,110,98,${(dr.a * .85).toFixed(3)})` : `rgba(190,218,210,${(dr.a * .75).toFixed(3)})`;
            g.fillRect(dx | 0, dy | 0, 1, Math.max(2, dl | 0));
            g.fillRect(dx | 0, (dy + dl) | 0, 1.5, 1.5);
          }
          g.restore();
        }
      }
    }
  }

  if (mode !== 'play') return;

  /* 3. umpan balik tangan / alat diegetik di tepi bawah (tidak pernah menutupi monitor atau tombol) */
  const torchNeed = !inMon && (G.trip > 0 || G.lk < .42);
  let kind = '', prog = 0, sparkFlg = 0;
  if (G.vm && G.vm.kind && G.vm.t < G.vm.dur) {
    kind = G.vm.kind; prog = G.vm.t / Math.max(.05, G.vm.dur); sparkFlg = G.vm.spark;
  } else if (G.photo && inMon) {
    kind = 'clip'; prog = .5;
  } else if (torchNeed) {
    kind = 'torch'; prog = .5;
  }
  if (!kind) return;

  const lift = kind === 'torch' || (kind === 'clip' && G.photo) ? 1 : Math.sin(clamp(prog, 0, 1) * Math.PI);
  if (kind !== VM_SP.lastKind) {
    if (kind === 'torch') vmKick(14, -52, -0.45);
    VM_SP.lastKind = kind;
  }
  if (lift < .03) return;
  g.save();
  if (kind === 'torch') {
    /* senter darurat baja di tangan kanan bawah saat listrik padam/drop */
    const bx = tw * .82 + bobX, by = th * (1.06 - .16 * lift) + bobY;
    g.translate(bx, by);
    g.rotate(-.26 + VM_SP.rot);
    const glow = g.createRadialGradient(-2 * sc, -36 * sc, 2 * sc, -2 * sc, -42 * sc, 26 * sc);
    glow.addColorStop(0, 'rgba(255,212,132,0.28)'); glow.addColorStop(1, 'rgba(255,190,100,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(-2 * sc, -40 * sc, 26 * sc, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2c2f2a'; g.fillRect(-10 * sc, -26 * sc, 18 * sc, 36 * sc);
    g.fillStyle = '#5a6058'; g.fillRect(-13 * sc, -34 * sc, 24 * sc, 10 * sc);
    g.fillStyle = 'rgba(255,210,130,0.72)'; g.fillRect(-11 * sc, -36 * sc, 20 * sc, 3 * sc);
    g.fillStyle = '#e08b3a'; g.fillRect(-3 * sc, -14 * sc, 4 * sc, 5 * sc);
    g.fillStyle = '#4e4633'; g.fillRect(-8 * sc, -4 * sc, 20 * sc, 26 * sc);
  } else if (kind === 'switch') {
    /* tangan berseragam menaikkan/menurunkan tuas sekring dari sisi kanan */
    const bx = tw * (.92 - .1 * lift) + bobX * .65, by = th * (.94 - .12 * lift) + bobY * .65;
    g.translate(bx, by);
    g.rotate(-.42 + .18 * lift + VM_SP.rot * .85);
    g.fillStyle = '#4a4635'; g.fillRect(0, 0, 44 * sc, 18 * sc);
    g.fillStyle = '#8b6f55'; g.fillRect(-14 * sc, 2 * sc, 16 * sc, 13 * sc);
    g.fillStyle = '#745942'; g.fillRect(-20 * sc, 3 * sc, 8 * sc, 5 * sc);
    if (sparkFlg) {
      g.fillStyle = `rgba(130,210,255,${(.75 * lift).toFixed(2)})`;
      g.fillRect(-24 * sc, 1 * sc, 7 * sc, 7 * sc);
    }
  } else if (kind === 'radio') {
    /* gagang radio/telepon meja di sudut kanan bawah saat menyambung ke pos depan */
    const bx = tw * (inMon ? .87 : .84) + bobX * .6, by = th * (1.08 - .16 * lift) + bobY * .6;
    g.translate(bx, by);
    g.rotate(-.18 + VM_SP.rot * .75);
    g.fillStyle = '#1b1d1c'; g.fillRect(-14 * sc, -26 * sc, 22 * sc, 38 * sc);
    g.fillStyle = '#333834'; g.fillRect(-11 * sc, -22 * sc, 16 * sc, 11 * sc);
    const txGlow = .6 + .4 * Math.sin(now * 5.0);
    g.fillStyle = `rgba(235,98,64,${txGlow.toFixed(2)})`; g.fillRect(-9 * sc, -7 * sc, 4 * sc, 3 * sc);
    g.fillStyle = '#5a503a'; g.fillRect(-10 * sc, 6 * sc, 24 * sc, 22 * sc);
  } else if (kind === 'clip') {
    /* bingkai papan catatan / tepi foto arsip tipis di sudut bawah agar bagian tengah tetap bebas */
    const dy = (1 - lift) * 26 * sc + bobY * .35, dx = bobX * .35;
    g.fillStyle = 'rgba(186,174,142,0.52)';
    g.fillRect(8 * sc + dx, th - 14 * sc + dy, 46 * sc, 14 * sc);
    g.fillRect(tw - 54 * sc + dx, th - 14 * sc + dy, 46 * sc, 14 * sc);
    g.fillStyle = 'rgba(72,58,42,0.72)';
    g.fillRect(14 * sc + dx, th - 9 * sc + dy, 12 * sc, 9 * sc);
    g.fillRect(tw - 26 * sc + dx, th - 9 * sc + dy, 12 * sc, 9 * sc);
  }
  g.restore();
}

/* ---------- akustik ruang dinamis: ruang jaga sempit ('pos') vs lorong/bangsal bergema ('bangsal') ---------- */
function syncRoomAcoustic() {
  if (!G) return Snd.setRoom('pos');
  const remoteCctv = G.mon && G.monK >= .85 && G.cam >= 1 && G.cam <= 8 && live(G.cam) && !G.photo;
  const doorOpen = (G.dead && G.dead.k === 'pasien') || G.mel > 8.8 || (G.pat.st === 'pintu' && !G.sw.p);
  Snd.setRoom(remoteCctv || doorOpen ? 'bangsal' : 'pos');
}
function deathCam(q) {
  const u = q.t, s = !opt.shake ? 0 : opt.soft ? .2 : 1, c = E.cam;
  const to = { pasien: -Math.PI / 2, suster: Math.PI, dingin: Math.PI, kam9: Math.PI }[q.k];
  const k = clamp((u - .1) / (q.k === 'suster' ? .8 : .42), 0, 1), e = k * k * (3 - 2 * k);
  c.yaw = q.y0 + wrap(to - q.y0 || 1e-3) * e; c.pitch = q.k === 'dingin' ? .34 * e : .05; c.y = 1.35;
  if (u > .5 && s) { c.roll = Math.sin(u * 27) * .03 * s; c.yaw += Math.sin(u * 39) * .012 * s; }
  return clamp((2.15 - u) / .3, 0, 1);
}
function deathScene(q) {
  const u = q.t, j = !opt.shake ? 0 : opt.soft ? .003 : .013, J = () => R(-j, j);
  if (q.k === 'pasien') { const k = clamp((u - .45) / .28, 0, 1), x = -2.5 + k * 1.72; if (u > .2) drawPat(x + J(), .02 + J(), Math.PI / 2, { lamp: 26, open: true, reach: k, nopole: true, y: -.52, tilt: .16, hp: -.05 }); }
  else if (q.k === 'suster') { const k = clamp((u - .9) / .2, 0, 1); drawSus(J(), 1.45 - k * .62 + J(), Math.PI, { lamp: 28, tilt: .3 + k * .25, hp: 0 }); if (k > 0) E.cam.y = 1.5; }
  else if (q.k === 'dingin') { const k = clamp((u - .5) / .25, 0, 1), y = 3.4 - k * .22, z = 1.5 - k * .55; if (u > .3) { E.draw(fig.cold, { x: .05 + J(), y, z, ry: Math.PI, lamp: 26, warp: (a, b, d) => [-a, -b, d] }); E.draw(fig.coldH, { x: .05 + J(), y: y - 1.62, z: z - .05, ry: Math.PI, lamp: 28, warp: (a, b, d) => [-a, -b, d] }); } }
  else { const k = clamp((u - .7) / .5, 0, 1); E.draw(fig.me, { x: J() * .4, z: 1.15 - k * .42, ry: Math.PI, lamp: 24, y: -.24 }); E.draw(fig.meH, { x: J() * .4, y: 1.42, z: 1.1 - k * .42, ry: Math.PI, lamp: 26, warp: pitchHead(0, k * .35) }); }
}

/* ---------- jam sempurna: malam 3, tidak ada yang salah selama hampir satu menit ---------- */
function calm() {
  if (G.calm > 0) {
    G.calm -= dt; G.nextAn = Math.max(G.nextAn, 5); G.scT = Math.max(G.scT, 9); G.pat.t = Math.max(G.pat.t, 7);
    if (G.calm <= 0) {
      fx.relay(); const s = src(.1, 1.1, 1.3, .8);
      Snd.noise({ f: 900, q: 1, d: .05, g: .8, to: s }); Snd.tone({ f: 120, f2: 60, d: .09, g: .6, to: s });
      cue('satu klik relai, di belakangmu', 0, 5, 4); mood(5); G.lt = 0; G.ltar = .3;
    }
    return;
  }
  if (G.night !== 3 || G.did.includes('tenang') || G.t < DUR[3] * G.calmAt || G.tel || G.rep || G.trip > 0 || G.temp > 8 || G.pat.st === 'pintu' || (G.pat.st === 'walk' && G.pat.room === 8)) return;
  G.did.push('tenang'); G.calm = 38; G.an = []; G.bw = null; G.pat.st = 'rest'; G.pat.t = 46;
  if (watching(G.cam)) G.burst = .3;
  for (const k in amb) amb[k].set(0, 4);
}

/* ---------- orientasi 1 menit pertama (malam 1 pertama kali) ---------- */
const seenN = () => Object.keys(G.seen).length;
function obTick() {
  const o = G.ob;
  if (!o || o.done) return;
  if (G.mon && G.monK >= 1) o.mon = true;
  if (seenN() >= 1) o.cam = true;
  if (G.v === 1) o.panel = true;
  if (G.cats || G.rep || G.ok > 0) o.rep = true;
  if ((o.mon && o.cam && o.panel && o.rep) || G.t > 60) {
    o.done = true; ob(''); store.set('ob', true); return;
  }
  if (G.k9 || G.trip > 0 || G.calm > 0) { ob(''); return; }
  if (!o.mon) ob(Kendali.on ? 'Ketuk ▲ Monitor untuk mengangkat CCTV' : '[Spasi] Angkat monitor CCTV');
  else if (!o.cam) ob(Kendali.on ? 'Ketuk denah kamera untuk pindah ruang' : '[1-8] Pindah kamera');
  else if (!o.rep && (G.an.length > 0 || o.panel)) ob(Kendali.on ? 'Ketuk Lapor perubahan saat ada kejanggalan' : '[L] Lapor kejanggalan');
  else if (!o.panel) ob(Kendali.on ? 'Turunkan monitor, lalu cek panel sekring di kanan' : 'Cek panel sekring di kanan ([D])');
  else ob('');
}

/* ---------- petunjuk sambil bermain: [nama, kapan, sudah bisa, teks] ---------- */
const TIPS = [
  ['pintu', () => G.pat.st === 'pintu' && !G.sw.p && G.kp < LIM[opt.dif] && !G.jam.p, () => G.sw.p || G.pat.st !== 'pintu', 'Ia di pintu. Ke panel Listrik, nyalakan kunci pintu sekarang'],
  ['lorong', () => G.pat.st === 'walk' && G.pat.room === 8 && !G.sw.l && !G.jam.l, () => G.sw.l || G.pat.room !== 8, 'Pasien di lorongmu. Ke panel Listrik di kanan, nyalakan lampu lorong dan tahan sampai ia pergi'],
  ['monitor', () => G.night === 1 && !(G.ob && !G.ob.done), () => G.monK >= 1, '[S] lihat monitor'],
  ['kamera', () => G.night === 1 && G.mon && !(G.ob && !G.ob.done), () => seenN() > 3, '[A] ganti kamera. Lihat semuanya'],
  ['foto', () => G.night === 1 && G.mon && seenN() > 3 && !(G.mut && G.mut.gelap), () => G.photo && (G.tq += dt) > .7, 'Tahan [R]: foto arsip, isi ruangan yang seharusnya'],
  ['lapor', () => G.night === 1 && G.mon && G.an.length > 0 && G.t > 34 && !(G.ob && !G.ob.done), () => G.ok > 0, () => `Ada yang berubah di kamera ${G.an[0].r}. Bandingkan dengan foto arsip, lalu [L] lapor`],
  ['pasien', () => G.pat.st === 'walk' && G.pat.room !== 8 && G.t > 50 && !G.an.length, () => G.pat.st !== 'walk' || (G.tq += dt) > 9, 'Bunyi roda infus: Pasien mendekat. Kalau ia tampak di kamera, [L] lalu pilih Sosok'],
  ['buku', () => G.night === 1 && G.t > 75 && !G.tel && G.ok > 0, () => (G.tq += dt) > 7, '[B] buku jaga: semua aturan, waktu berhenti selama dibaca'],
  ['dingin', () => G.night > 2 && G.temp > 7.4 && !G.sw.d, () => G.sw.d, 'Kamar jenazah menghangat. Nyalakan pendinginnya di panel Listrik']];
function tips() {
  const c = G.tp;
  if (c) { G.tpT += dt; if (c[2]() || G.tpT > 22) { G.did.push('t_' + c[0]); G.tp = null; tip(''); } else if (!c[1]() && G.tpT > 3) { G.tp = null; tip(''); } return; }
  if (G.k9 || G.trip > 0 || G.calm > 0) return;
  for (const t of TIPS) if (!G.did.includes('t_' + t[0]) && t[1]()) { G.tp = t; G.tpT = 0; G.tq = 0; tip(typeof t[3] === 'string' ? t[3] : t[3]()); return; }
}

/* ---------- putaran ---------- */
function lampTick() {
  if (G.ltd > 0) G.ltd -= dt;
  else { G.lt -= dt; if (G.lt < 0) { G.lt = R(.5, 3.5); G.ltar = Math.random() < .14 + G.night * .04 ? R(.55, .8) : 1; } }
  if (G.pat.st === 'pintu') G.ltar = Math.min(G.ltar, .55);
  G.lk += (G.ltar - G.lk) * Math.min(1, dt * 9);
}
H.pause = () => { MOUSE.down = false; MOUSE.sx = undefined; if (G) { G.hold = 0; G.photo = false; } };
H.readClose = () => { if (G && !G.dead) vmAct('clip', .5); };
H.redraw = () => { if (!G || !W) return; if (G.mon && G.monK >= 1) renderFeed(); else renderRoom(); renderVM(); };
H.frame = () => {
  if (mode === 'menu') {
    const drift = opt.shake && !REDUCED_MOTION() ? 1 : 0;
    G.yaw = Math.sin(now * .14) * .075 * drift - .34;
    G.px = 0; G.py = Math.sin(now * .21) * .018 * drift;
    lampTick(); G.snapT -= dt;
    if (G.snapT < 0) { G.snapT = 5; G.cam = G.cam % 7 + 1; G.photo = false; renderFeed(false); E.snap(Art.T.scr[0], .42, true); }
    renderRoom(); renderVM(); return;
  }
  G.tear = Math.max(0, G.tear - dt * 1.4); G.burst = Math.max(0, G.burst - dt);
  if (G.sparkT > 0) G.sparkT = Math.max(0, G.sparkT - dt);
  if (G.vm && G.vm.kind) { G.vm.t += dt; if (G.vm.t >= G.vm.dur) G.vm.kind = ''; }
  if (G.grace > 0) G.grace = Math.max(0, G.grace - dt);
  if (G.face > 0) G.face -= dt; if (G.pane > 0) G.pane -= dt;
  if (G.susT > 0) G.susT = Math.max(0, G.susT - dt); else if (G.susT < 0) G.susT = Math.min(0, G.susT + dt);
  if (G.lineT > 0 && (G.lineT -= dt) <= 0 && G.busy <= 0) { G.line = ''; ui(); }
  lampTick();
  if (G.dead) { G.dead.t += dt; syncRoomAcoustic(); renderRoom(); renderVM(); if (G.dead.t > 2.25) wake(); return; }
  G.t += dt; G.time += dt;
  if (G.busy > 0) { G.busy -= dt; if (G.busy <= 0) { if (G.rep) reported(); else { G.line = ''; ui(); } } }
  const hr = Math.floor(G.t / DUR[G.night] * 5);
  if (hr !== G.hour) { G.hour = hr; if (hr < 5) { G.ck = hr * DUR[G.night] / 5; saveGame(); if (!(G.calm > 0)) { fx.beep(700, .06); after(.12, () => fx.beep(700, .06)); } } }
  if (G.t >= DUR[G.night]) return dawn();
  if (G.night < 4 && G.ev < G.night && !G.evOn && G.t > DUR[G.night] * .34) { G.evOn = true; Snd.fx.creak(src(-.8, 1.2, 1.5, 1)); cue('pintu loker di belakangmu terbuka sendiri', -.8, 1.7); }
  if (G.night === 4 && G.ev < 3 && !G.evOn) G.evOn = true;
  if (G.night === 4 && !G.dipd && G.t > DUR[4] * .5) { G.dipd = 1; G.dip = 14; }
  if (!G.sw.b) G.mb += dt / DUR[G.night] * 300;
  if (G.bw && (G.bw.t -= dt) <= 0) { G.bw = null; G.burst = .5; fx.sw(); }
  calm(); habitTick(); power(); if (!(G.calm > 0)) anomalies(); patient(); if (G.dead) return;
  if (!(G.calm > 0)) phone(); morgue(); if (G.dead) return;
  if (G.night === 4 && !G.sw.m) cam9(); if (G.dead) return;
  scares(); melati(); obTick(); tips(); if (mode !== 'play') return;
  const p = G.pat, near = p.st === 'pintu' ? 1 : p.st === 'walk' && p.room === 8 ? .55 + p.stage * .2 : p.st === 'walk' && [1, 5].includes(p.room) ? .2 : 0;
  const th = Math.max(near, G.temp > 15 ? (G.temp - 13) / 9 : 0, G.k9 ? .6 : 0);
  CAM_FX.th += (th - CAM_FX.th) * Math.min(1, dt * 3);
  amb.fear.set(th > .5 ? (th - .4) * .7 : 0, .5);
  if (th > .4) { G.hb -= dt; if (G.hb < 0) { G.hb = 1.15 - th * .5; Snd.fx.heart(th * .5); Kendali.rumble(0.1 * th, 0.28 * th, 65); } }
  // gerak kepala & pegas kamera ruang pantau (Loop 6)
  const mx = now - MOUSE.t < 4 ? (MOUSE.x - .5) * .36 : 0, my = now - MOUSE.t < 4 ? (.5 - MOUSE.y) * .22 : 0;
  G.px += (mx - G.px) * Math.min(1, dt * 6); G.py += (my - G.py) * Math.min(1, dt * 6);
  const prevY = G.yaw;
  G.yaw += wrap(VY[G.v] - G.yaw) * Math.min(1, dt * 9); P.yaw = G.yaw;
  const yawRate = clamp(wrap(G.yaw - prevY) / Math.max(dt, .008), -7, 7);
  const bankTarget = clamp(-yawRate * .0045, -.0192, .0192);
  CAM_FX.vroll += ((bankTarget - CAM_FX.roll) * 120 - CAM_FX.vroll * 16) * dt;
  CAM_FX.roll = clamp(CAM_FX.roll + CAM_FX.vroll * dt, -.024, .024);
  CAM_FX.vsp += ((-CAM_FX.sp) * 140 - CAM_FX.vsp * 17) * dt;
  CAM_FX.sp = clamp(CAM_FX.sp + CAM_FX.vsp * dt, -.045, .045);
  CAM_FX.vSw += ((-CAM_FX.swSettle) * 170 - CAM_FX.vSw * 19) * dt;
  CAM_FX.swSettle = clamp(CAM_FX.swSettle + CAM_FX.vSw * dt, -1.2, 1.2);
  const k0 = G.monK; G.monK = clamp(G.monK + (G.mon ? dt * 4.2 : -dt * 5), 0, 1);
  if ((k0 >= 1) !== (G.monK >= 1)) { ui(); if (k0 >= 1) E.snap(Art.T.scr[0], .42); }
  syncRoomAcoustic();
  Snd.listen({ x: 0, y: 1.35, z: 0, yaw: G.yaw }); hudTick();
  const ph = !!keys.KeyR && G.mon && G.monK >= 1 && !(G.mut && G.mut.gelap); if (ph !== G.photo) { G.photo = ph; Snd.fx.paper(); vmKick(0, ph ? -42 : 34, ph ? .25 : -.2); Kendali.rumble(0.12, 0.04, 24); }
  const h = hot();
  if (h && h.hold) { G.hold = keys.KeyE || MOUSE.down ? G.hold + dt / h.hold : 0; if (G.hold >= 1) { G.hold = 0; return h.f(); } } else G.hold = 0;
  prompt(h ? h.t : '', G.hold);
  if (!(G.mon && G.monK >= 1)) { renderRoom(); renderVM(); return; }
  /* gambar kamera hanya sekitar 14 bingkai per detik, seperti perekam lama; perubahan penting & settle lensa langsung digambar */
  const p9 = G.pat, k9 = [G.cam, G.photo, G.an.length, G.burst > .12, G.face > 0, live(G.cam), p9.st === 'walk' && p9.room === G.cam ? p9.stage : -1, !!G.tel, G.bw ? G.bw.t > 1.1 : 0, G.dr, G.sw.l, E.W, E.H].join();
  G.fq -= dt; if (G.fq > 0 && k9 === G.fk && Math.abs(CAM_FX.swSettle) < .015) { E.stats.held = true; renderVM(); return; }
  G.fq = G.fq < -.07 ? .068 : G.fq + .068; G.fk = k9; renderFeed(); renderVM();
};
H.layout = () => { if (G && W) ui(); };
H.menu = () => { G = fresh(); reset(); G.night = 1; G.sw.l = true; Snd.setRoom('pos'); for (const a in amb) amb[a].set(a === 'hum' ? .4 : a === 'wind' ? .2 : 0, .5); G.snapT = 0; };
Art.make(); W = World.build(); fig = F.F; E.init($('#cv')); E.setMask('ir'); E.setAtt(1.7, .045); setupUi();
Kendali.init({
  look(dx, dy) {
    if (mode !== 'play' || !G || G.dead) return;
    MOUSE.x = clamp((now - MOUSE.t < 4 ? MOUSE.x : .5) + dx * .00085 * opt.sens, .06, .94);
    MOUSE.y = clamp((now - MOUSE.t < 4 ? MOUSE.y : .5) + dy * .00085 * opt.sens, .1, .9);
    MOUSE.t = now;
  },
  buttons: [],
  pad: { 0: 'KeyE', 1: 'Space', 2: 'KeyL', 3: 'KeyT', 4: 'ArrowLeft', 5: 'ArrowRight', 7: 'KeyR', 8: 'KeyB', 9: 'Escape', 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight' },
  close: []
});
/* tongkat kiri gamepad ikut menoleh dengan kurva radial + histeresis bersih */
{
  let on = 0;
  const p0 = Kendali.poll;
  Kendali.poll = d => {
    p0(d);
    if (!navigator.getGamepads) return;
    try {
      for (const g of navigator.getGamepads()) if (g && g.connected && g.axes.length > 1) {
        const [rx] = Kendali.radial(g.axes[0], g.axes[1]);
        const k = on ? (Math.abs(rx) < .18 ? 0 : on) : (Math.abs(rx) > .34 ? Math.sign(rx) : 0);
        if (k !== on) { on = k; if (k && mode === 'play') H.key(k > 0 ? 'ArrowRight' : 'ArrowLeft'); }
        break;
      }
    } catch (e) { }
  };
}
boot();
