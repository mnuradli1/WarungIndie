'use strict';
/* Foto Arwah: mata pemain hampir tidak berfungsi. Arwah hanya tampak dan hanya bisa diusir lewat kamera tua,
   dan bidikan terkuat terjadi tepat sebelum ia menyentuh. */
const KIND = { // sp: laju, reach: jarak mulai menerkam, wind: lama ancang-ancang, hh: tinggi wajah
  ratih: { n: 'Ratih', hp: 125, sp: 1.05, reach: 1.95, wind: 1.05, hh: 1.72, cue: 'gemerincing gelang pengantin' },
  kembar: { n: 'Damar dan Danu', hp: 160, sp: 1.35, reach: 1.9, wind: 1.1, hh: 1.0, cue: 'tawa anak kecil' },
  lastri: { n: 'Lastri', hp: 165, sp: 1.35, reach: 1.9, wind: 1.35, hh: 1.7, cue: 'gunting membuka dan menutup' },
  sum: { n: 'Mbok Sumirah', hp: 175, sp: 2.7, reach: 1.9, wind: 1.05, hh: .55, cue: 'sesuatu diseret di lantai' },
  darsa: { n: 'Darsa', hp: 250, sp: .75, reach: 0, wind: 2.5, hh: 1.86, cue: 'kaki tripod mengetuk lantai' },
  bayang: { n: 'yang tak bernama', hp: 60, sp: .95, reach: 1.8, wind: 1.1, hh: 1.68, cue: 'napas serak' }
};
const ORDER = ['ratih', 'kembar', 'lastri', 'sum', 'darsa'];
const ITEMS = [ // k: film biasa, perak, atau bunga penenang
  ['f1', 'film', 4, -8, .8, 8.1], ['p1', 'perak', 1, -5, 1.1, 9.4], ['f2', 'film', 3, -1.5, 1.5, 3.3], ['f3', 'film', 4, -4.6, .7, -7.45], ['p2', 'perak', 1, -8, .67, -5.6], ['b1', 'bunga', 1, -3.4, .47, -3.7],
  ['f4', 'film', 5, 7, .78, 3], ['p3', 'perak', 2, 7.4, .78, 3.2], ['b2', 'bunga', 1, 3.5, .56, 4.55], ['f5', 'film', 4, 4.3, .54, .3], ['f6', 'film', 4, 8, .88, 9.3], ['f7', 'film', 4, 5.5, .78, -4.4], ['b3', 'bunga', 1, 4.7, .78, -4.6],
  ['f8', 'film', 5, 1.6, .8, -13.2], ['p4', 'perak', 2, 2.2, .8, -13.2], ['b4', 'bunga', 1, 5.2, .9, -8.5], ['f9', 'film', 3, 8.1, .59, -9]
].map(a => ({ id: a[0], k: a[1], n: a[2], x: a[3], y: a[4], z: a[5] }));
const RULE = [{ nap: 5, film: 8, min: 7, sp: .85, wind: 1.3, dmg: 1.25, max: 6, box: .6 }, { nap: 3, film: 6, min: 5, sp: 1, wind: 1, dmg: 1, max: 4, box: .5 }, { nap: 2, film: 5, min: 4, sp: 1.14, wind: .85, dmg: .9, max: 3, box: .35 }];
/* letak benda diacak antarruang yang terbuka bersamaan, jadi semuanya tetap terjangkau */
const ASAL = ITEMS.map(i => [i.x, i.y, i.z]), KELOMPOK = [[0, 1, 2, 3, 4, 5], [6, 7, 8], [9, 10], [11, 12], [13, 14, 15, 16]], KLISE2 = { kembar: [4.2, .56, .4], lastri: [8, .5, 8.72], sum: [6, .8, -4.2], darsa: [9.1, .62, -8.8] }, KLISE1 = {};
function acak(seed) {
  let s = seed || 0; const n = k => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >> 8) % k; }; for (let i = 0; i < 5; i++) n(2);
  for (const l of KELOMPOK) { const o = l.slice(); if (seed) for (let i = o.length - 1; i > 0; i--) { const j = n(i + 1); [o[i], o[j]] = [o[j], o[i]]; } l.forEach((a, i) => { [ITEMS[a].x, ITEMS[a].y, ITEMS[a].z] = ASAL[o[i]]; }); }
  for (const k in KLISE2) { KLISE1[k] = KLISE1[k] || World.KLISE[k]; World.KLISE[k] = seed && n(2) ? KLISE2[k] : KLISE1[k]; }
}
/* surat dari arwah yang benar-benar tenang */
const SURAT = { ratih: n => `Untuk ${n}.\nTerima kasih sudah membaca tulisanku dulu sebelum memotretku. Gaunnya boleh dibakar. Gelangnya buat kamu.`, kembar: n => `buat kak ${n}\nkami sudah boleh lari. danu menang.`, lastri: n => `${n}, wajahmu tidak perlu dirias.\nKalau nanti duduk di kursi itu, jangan melihat ke arahnya lewat kaca. Diam saja, sampai kilatnya lewat.`, sum: n => `Nduk ${n}, pintunya sudah tidak panas.\nIbumu pernah datang ke dapurku, menangis. Ia mau membatalkan fotomu. Darsa bilang uangnya tidak bisa kembali.`, darsa: n => `${n}.\nFoto yang bagus. Kamu tidak berkedip.\nSaya juga pernah duduk di kursi itu.` };
/* saat sekarat tiap arwah menutup diri dengan caranya sendiri; bidikan biasa tetap melukai, hanya lebih lemah */
const TUTUP = { ratih: ['Ia menutup wajahnya. Tunggu sampai ia sangat dekat.', (g, d) => d < 2.4], kembar: ['Yang satu bersembunyi di balik yang lain. Tunggu keduanya terpisah.', (g, d, c) => c === 1], lastri: ['Ia tidak suka dipandangi lama. Turunkan kamera, lalu angkat lagi.', g => g.vis < 1.1], sum: ['Potret saat ia berhenti merayap.', g => g.burst <= 0], darsa: ['Lensanya hanya terbuka saat bubuk kilatnya mendesis.', g => g.st === 'bidik'], bayang: ['', () => true] };
let G = null, W = null, D = null, amb = {}, J = {}; const dif = () => RULE[G.dif], laid = k => G.laid.includes(k), did = k => !G.did.includes(k) && (G.did.push(k), true);
const src = (x, z, o, l = 4, y = 1.4) => Snd.once(x, y, z, o || { ref: 1.6 }, l), ahead = (d, s = 0) => [P.x + Math.sin(P.yaw) * d + Math.cos(P.yaw) * s, P.z - Math.cos(P.yaw) * d + Math.sin(P.yaw) * s];
const safe = () => { const r = Geo.inRoom(P.x, P.z); return !!r && r.n === 'Ruang tunggu' && W.lamps[0].on; }, room = () => { const r = Geo.inRoom(P.x, P.z); return r ? r.n : ''; };

/* ---------- bunyi khas ---------- */
const fx = {
  shutter() {
    /* rana mekanis + cermin kamera tua + desis singkat lampu kilat */
    Snd.tone({ f: 145, f2: 56, d: .065, g: .34 });
    Snd.noise({ f: 3400, q: 1.8, d: .038, g: .68 });
    Snd.noise({ f: 1050, q: 1.4, d: .085, g: .58, t: .052 });
    Snd.noise({ type: 'highpass', f: 3200, a: .008, d: .42, g: .15, t: .035 });
  },
  crank(d) {
    /* tuas gulung film + dengung halus kapasitor lampu kilat yang naik sampai siap */
    const n = Math.max(2, (d - .35) / .14 | 0);
    for (let i = 0; i < n; i++) Snd.noise({ f: 1550 + (i % 2) * 520, q: 4.2, d: .032, g: .12, t: .28 + i * .14 });
    const cg = opt.soft ? .008 : .022;
    Snd.tone({ type: 'sine', f: 2200, f2: 6400, a: .18, d: Math.max(.4, d - .12), g: cg, t: .12 });
    Snd.noise({ f: 1900, q: 3, d: .04, g: .22, t: d });
    Snd.tone({ f: 1180, f2: 880, d: .045, g: .08, t: d });
  },
  up(on = true) {
    Snd.noise({ f: on ? 560 : 420, d: .1, g: .15 });
    Snd.noise({ f: on ? 2250 : 1450, q: 3.2, d: .03, g: on ? .16 : .11, t: .11 });
  },
  ting() {
    Snd.tone({ f: 2093, d: .55, g: .26 });
    Snd.tone({ f: 3140, d: .36, g: .12 });
    Snd.tone({ f: 110, f2: 68, d: .28, g: .16 });
  },
  drip(to) { Snd.tone({ f: R(920, 1280), f2: R(1650, 2100), a: .003, d: .07, g: .22, to }); },
  bangle(to, g = 1) { for (let i = 0; i < 6; i++) Snd.tone({ f: R(2100, 4100), d: .14, g: .16 * g, t: i * .06 + R(0, .04), to }); }, laugh(to, p = 460, n = 7) { Snd.voice('ihihihihihi'.slice(0, n), p, to, { step: .085, size: 1.35, g: .7, breath: .25, fall: .82 }); },
  snip(to, n = 3) { for (let i = 0; i < n; i++) { Snd.noise({ f: 5200, f2: 3000, q: 3, a: .05, d: .13, g: .5, t: i * .34, to }); Snd.tone({ f: 3300, d: .06, g: .2, t: i * .34 + .12, to }); } }, drag(to) { Snd.fx.drag(to, .45); }, tap(to) { for (let i = 0; i < 3; i++) Snd.noise({ f: 420, q: 3, d: .06, g: .9, t: i * .16, to }); },
  rasp(to, g = .9) { Snd.voice('aaa', 66, to, { whisper: true, breath: 1.5, step: .32, g }); }, moan(to, p) { Snd.voice('uaaa', p, to, { step: .34, g: .8, breath: .5, fall: 1.2, size: 1.1 }); }, sizzle(to, d) { Snd.noise({ type: 'highpass', f: 1900, f2: 5200, a: d * .8, d: d + .1, g: .55, to }); }, crash() { for (let i = 0; i < 9; i++) Snd.noise({ f: R(2500, 6000), q: 2, d: R(.05, .3), g: .35, t: i * .03 }); Snd.noise({ f: 200, d: .2, g: .8 }); }
};
const VOX = { ratih: t => fx.bangle(t, 1.2), kembar: t => { fx.laugh(t, R(420, 560)); for (let i = 0; i < 4; i++) Snd.noise({ f: 640, d: .05, g: .5, t: i * .12, to: t }); }, lastri: t => fx.snip(t), sum: t => fx.drag(t), darsa: t => fx.tap(t), bayang: t => fx.rasp(t) };

/* ---------- mulai, tantangan harian, mutator & memori lintas sesi ---------- */
const SAVE = ['dif', 'klise', 'laid', 'open', 'has', 'film', 'perak', 'nap', 'deaths', 'jejak', 'took', 'did', 'cp', 'time', 'how', 'album', 'shots', 'best', 'seen', 'acak', 'damai', 'usir', 'balik', 'final', 'isiAt', 'nama', 'vari', 'mut', 'harian', 'senter', 'ai'];
const rapikan = s => String(s || '').replace(/[^\p{L} ]/gu, '').replace(/ +/g, ' ').trim().slice(0, 14).trim() || 'Sekar';
const kodeHarian = (d = new Date()) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
function seedHarian(kode) { let h = 2166136261; for (let i = 0; i < kode.length; i++) { h ^= kode.charCodeAt(i); h = Math.imul(h, 16777619); } return (h & 0x7fffffff) || 19740101; }
function buatRng(seed) { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return s / 0x80000000; }; }
const HARIAN_CATATAN = ['Bau obat pengembang lebih menyengat malam ini.', 'Lampu studio bergetar pelan sejak senja.', 'Semua klise bergeser dari rak biasanya.', 'Ada bekas langkah basah dari arah kamar gelap.', 'Jam di ruang tunggu berdetak lebih lambat hari ini.', 'Terdengar gulungan film berputar sendiri di ruang arsip.'];
function cekSketsa() {
  try {
    const ok = v => !!(v && v !== '[]' && v !== '0' && v !== 'false' && v !== 'null' && v !== '""');
    return ok(localStorage.getItem('sk_tamat')) || ok(localStorage.getItem('sk_diri'));
  } catch (e) { return false; }
}
const maxNap = () => G && G.mut && G.mut.satu ? 1 : dif().nap;
const roomAcoustic = r => !r ? 'lorong' : r.n === 'Studio' ? 'studio' : (r.n === 'Lorong' || r.n === 'Ruang tunggu' || r.n === 'Arsip' || r.n === 'Ruang belakang') ? 'lorong' : 'kecil';
const defaultAI = () => ({ senterOn: 0, senterOff: 0, earlyShots: 0, blindShots: 0, adaptCount: 0, feintCd: 0 });
function fresh(hari = null) {
  const r = RULE[opt.dif], mut = { lambat: !!opt.mutLambat, gelap: !!opt.mutGelap, satu: !!opt.mutSatu };
  return { dif: opt.dif, klise: [], laid: [], open: [], has: false, film: 0, perak: 0, nap: mut.satu ? 1 : r.nap, deaths: 0, jejak: [], took: [], did: [], cp: [0, 9.2, 0], time: 0, how: [], album: [], shots: 0, best: 0, seen: 0, acak: hari ? seedHarian(hari) : (1 + Math.random() * 1e6 | 0), damai: [], usir: [], balik: [], final: 0, isiAt: -1, nama: rapikan($('#nama').value), vari: opt.vari || '0', mut, harian: hari || '', senter: !mut.gelap, ai: defaultAI() };
}
function saveGame(cp = true) { if (cp) G.cp = [P.x, P.z, P.yaw]; const s = {}; for (const k of SAVE) s[k] = G[k]; G.last = JSON.parse(JSON.stringify(s)); store.set('save', G.last); }
function mutLabel(m) {
  if (!m) return '';
  const a = []; if (m.lambat) a.push('Kapasitor lambat'); if (m.gelap) a.push('Tanpa senter'); if (m.satu) a.push('Satu kesalahan');
  return a.join(' · ');
}
H.start = cont => {
  const isHari = cont === 'hari', kode = isHari ? kodeHarian() : '';
  const s = (cont === true || cont === 'pilih') && store.get(cont === 'pilih' ? 'pilih' : 'save', null);
  const prevQuit = store.get('lastQuit', null);
  G = Object.assign(fresh(isHari ? kode : null), s || {});
  G.mut = Object.assign({ lambat: false, gelap: false, satu: false }, G.mut || {});
  G.ai = Object.assign(defaultAI(), G.ai || {});
  if (G.mut.gelap) G.senter = false; else if (G.senter === undefined) G.senter = true;
  if (G.mut.satu) G.nap = Math.min(1, G.nap);
  if (s && s.acak === undefined) { G.acak = 0; if (G.open.includes('gelap')) G.final = 2; else if (laid('darsa')) G.final = 1; }
  if (!s) { opt.nama = G.nama; store.set('opt', opt); }
  acak(G.acak);
  G.hRng = G.harian ? buatRng(G.acak ^ 0x4641) : null;
  G.last = JSON.parse(JSON.stringify(SAVE.reduce((a, k) => (a[k] = G[k], a), {})));
  if (!amb.drone) for (const k of ['drone', 'wind', 'fear', 'rain', 'static']) amb[k] = Snd.loop(k);
  reset();
  G.ob = !store.get('ob', false) && !s ? { t: 0, senter: !!G.mut.gelap, kamera: false, potret: false, done: false, last: '' } : null;
  quiet(1);
  if (s) {
    const balikMsg = prevQuit && prevQuit.ghost && KIND[prevQuit.ghost] ? `Kamu kembali. ${KIND[prevQuit.ghost].n} masih menunggumu. ` : 'Kamu kembali. ';
    say(balikMsg + goal(), 5.5); after(2, again); return;
  }
  store.del('save');
  if (isHari) {
    const ml = mutLabel(G.mut), note = HARIAN_CATATAN[G.acak % HARIAN_CATATAN.length];
    cards([[`Tantangan Harian · ${kode}`, `${note}${ml ? '\nMode: ' + ml : ''}\n\nLetak klise dan ritme penampakan hari ini dikunci pada tanggal ${kode}.`, 5.5]], () => {
      G.jamT = 1; say('Ikuti detak jam ke meja yang menyala.', 4.5);
    });
    return;
  }
  const buka = [['', 'Dokter bilang sarafmu sehat.\n“Seperti ada yang mengambil penglihatanmu,” katanya, lalu ia tertawa karena mengira itu lucu.'], ['', 'Sejak umur lima tahun, tengah pandanganmu kosong. Yang tersisa hanya tepinya, kabur, sejauh lengan.'], ['', 'Kemarin datang amplop dari Studio Foto Sinar Baka, yang tutup tahun 1974.\nIsinya fotomu waktu kecil, duduk di kursi studio.\nDi baliknya tertulis: “Klisenya masih kusimpan.”']];
  cards(buka, () => {
    G.jamT = 1;
    const ing = prevQuit && prevQuit.room === 'Kamar gelap' ? 'Bau obat pengembang masih menempel sejak kunjunganmu sebelumnya.' : 'Hampir tidak kelihatan apa-apa.';
    say(ing, 3.8); after(4.2, () => say('Ada bunyi jam. Ikuti ke meja yang menyala.', 5));
  });
};
function reset() {
  Sutradara.reset();
  P.x = G.cp[0]; P.z = G.cp[1]; P.yaw = G.cp[2]; P.pitch = 0; P.sp = 0; P.bob = 0; P.step = 0; P.st = 1; P.v = 0;
  const hr = G.hRng;
  Object.assign(G, { cam: 0, up: false, tog: false, rl: 0, rlm: 1, chg: 0, ft: 'film', g: null, wait: null, dead: null, end: null, tear: 0, near: 0, hurt: 0, inv: 0, scT: hr ? 13 + hr() * 7 : R(14, 20), roamT: hr ? 65 + hr() * 30 : R(70, 100), hb: 0, tick: 1, ap: [], hold: 0, white: 0, wlast: -9, kl: 0, flB: 0, flPos: [0, 1.5, 0], sisa: 0, rec: 0, sesi: null, dalam: '', jauh: 0, shown: 0, lastUp: 0, needle: 0, fl: 1, gone: 0, rg: null });
  if (G.mut && G.mut.gelap) G.senter = false;
  for (const d of W.doors) if (d.id && d.id !== 'depan') { const o = G.open.includes(d.id); d.open = o; d.lock = !o; d.sw = o ? 1 : 0; } W.lamps.forEach(l => l.on = true); padamkan(); relamp(); Geo.regrid();
  D.group = new E.Builder().quad([-.7, 0, 0], [.7, 0, 0], [.7, .75, 0], [-.7, .75, 0], Art.T.group(G.deaths)).build(); resetFeel(); setMode(true); $('#foto').className = '';
  const r0 = Geo.inRoom(P.x, P.z); G.rg = r0; Snd.setRoom(roomAcoustic(r0));
}
/* lampu aman mati untuk seterusnya setelah Darsa, atau sejak awal pada varian lampu mati */
function padamkan() { if (G.final === 1 || G.vari === '1' && G.has) W.lamps[0].on = false; }
function relamp() { for (const r of W.rooms) E.bake([r.m], W.lamps, Geo.wallBlocked); }
function quiet(t) { amb.drone.set(.16 + G.laid.length * .03, t); amb.wind.set(.12, t); amb.rain.set(.16, t); amb.fear.set(0, .4); amb.static.set(0, .3); }
function goal() {
  if (!G.has) return 'Cari kamera di meja yang menyala.'; const n = G.klise.length; if (G.g && G.g.req) return `Arwah ${KIND[G.g.k].n} belum tenang. Bidik ia dari dekat.`; if (n > G.laid.length) return 'Arwahnya masih di sini. Dengarkan.'; if (!n) return 'Cari klise pertama di studio, lewat lorong.'; if (n < 3) return 'Kamar anak dan ruang rias sekarang terbuka. Cari klisenya.'; if (n < 4) return 'Dapur sekarang terbuka. Cari klise keempat.'; if (n < 5) return 'Pintu di ujung lorong terbuka. Cari kamar Darsa.'; if (G.final < 2) return 'Darsa minta satu foto lagi. Duduk di kursi studio.'; return 'Kamar gelap terbuka. Bawa semua klise ke sana.';
}

/* ---------- arwah ---------- */
function place(dmin, dmax, back) { let b = null, q = -9; for (let i = 0; i < 70; i++) { const a = back ? P.yaw + Math.PI + R(-.45, .45) : R(0, 6.283), r = R(dmin, dmax), x = P.x + Math.sin(a) * r, z = P.z - Math.cos(a) * r; if (!Geo.inRoom(x, z)) continue; const s = (Geo.wallBlocked(P.x, P.z, x, z) ? 0 : 2) + (Geo.free(x, z) ? 1 : 0) + Math.random() * .5; if (s > q) { q = s; b = [x, z]; } } return b || [clamp(P.x, -9.5, 9.5), clamp(P.z - dmin, -13.5, 9.5)]; }
function flankPlace(side) {
  let b = null, q = -9;
  for (let i = 0; i < 36; i++) {
    const a = P.yaw + side * R(1.05, 1.85), r = R(2.35, 3.35), x = P.x + Math.sin(a) * r, z = P.z - Math.cos(a) * r;
    if (!Geo.inRoom(x, z) || Geo.wallBlocked(P.x, P.z, x, z)) continue;
    const s = (Geo.free(x, z) ? 2 : 0) + Math.random() * .4;
    if (s > q) { q = s; b = [x, z]; }
  }
  return b || place(2.6, 3.8);
}
function flashBounce(x, y, z, k = 1) {
  if (now - (G.flLast || -9) < .5) return; // batas aman <= 2 Hz
  G.flLast = now; G.flB = Math.max(G.flB || 0, clamp(k, 0, 1)); G.flPos = [x, y, z];
}
function summon(k, req, sisa = 1) { const p = place(3.8, 5.5), i = KIND[k]; G.g = { k, req, hp: i.hp * sisa, max: i.hp, na: 0, tt: 0, diam: 0, kembali: sisa < 1, x: p[0], z: p[1], ry: 0, st: 'datang', t: 0, a: 0, snd: .95, cu: 0, w: R(0, 6), od: 1.2, life: 0, vis: 0, tel: R(9, 13), burst: 0, feinted: false }; face(G.g); G.scT = 30; Snd.duck(1.05); amb.drone.set(.45, 2.2); amb.wind.set(0, 1); if (did('kenal_' + k)) { if (k === 'ratih') say(alat === 'kb' ? 'Ada yang datang. Angkat kamera (tahan klik kanan, atau Q).' : `Ada yang datang. Angkat kamera (${tb('KeyQ')}).`, 5); if (k === 'kembar') after(3, () => say('Mereka tidak pernah mau difoto sendiri. Tangkap dua-duanya dalam satu bidikan.', 6)); if (k === 'lastri') after(3, () => say('Suaranya selalu dari belakang.', 4)); if (k === 'sum') after(3, () => say('Bunyinya dari bawah. Dekat lantai.', 4)); if (k === 'darsa') after(3, () => say('Ia punya kamera juga. Jangan sampai mata kita bertemu lewat lensa.', 6)); } }
const face = g => { g.ry = Math.atan2(P.x - g.x, P.z - g.z); };
const angTo = (x, y, z) => { const d = dist(x, z, P.x, P.z) || .01, a = wrap(Math.atan2(x - P.x, -(z - P.z)) - P.yaw), b = Math.atan2(y - P.y0, d) - P.pitch; return Math.hypot(a * Math.cos(P.pitch), b); };
function bodies(g) { if (g.k !== 'kembar') return [[g.x, g.z]]; const d = Math.max(1.3, dist(g.x, g.z, P.x, P.z)), a = Math.atan2(g.x - P.x, -(g.z - P.z)) + g.od * (g.dir || 1); return [[g.x, g.z], [P.x + Math.sin(a) * d, P.z - Math.cos(a) * d]]; }
const RING = .2; /* jari-jari bidik dalam radian */
function inRing(g) { if (!g || g.a < .35) return 0; const h = KIND[g.k].hh, b = bodies(g).filter(q => angTo(q[0], h, q[1]) < RING * (g.k === 'kembar' ? 1.6 : 1) && !Geo.wallBlocked(P.x, P.z, q[0], q[1])); return b.length / (g.k === 'kembar' ? 2 : 1); }
function go(g, st) { g.st = st; g.t = 0; g.open = false; g.hir = 0; }
function updGhost(g) {
  const i = KIND[g.k], r = dif(), d = dist(g.x, g.z, P.x, P.z); g.t += dt; g.life += dt; g.w += dt; const vis = G.up && G.cam > .8 && angTo(g.x, i.hh, g.z) < .5;
  const want = { datang: 1, dekat: 1, ancang: 1, terkam: 1, sakit: .7, hilang: 0, mati: 0, bidik: 1, tipu: .16 }[g.st]; g.a += clamp(want - g.a, -dt * (g.st === 'mati' ? .45 : 2.1), dt * 1.25);
  if (g.st !== 'mati') { g.snd -= dt; if (g.snd < 0 && g.st === 'dekat' && g.life > 9 && d > 2.8 && Math.random() < .2) { g.snd = R(3, 6.5); if (now > g.cu) { g.cu = now + 3.2; cue('bunyinya berhenti', null, null, 2.4); } Snd.duck(g.snd * .8); } if (g.snd < 0 && g.st !== 'hilang' && g.st !== 'tipu') { g.snd = g.k === 'sum' ? 1.05 : R(1.2, 2); VOX[g.k](src(g.x, g.z, { ref: 1.5 }, 3, i.hh)); if (now > g.cu) { g.cu = now + 3.2; cue(i.cue + (d < 2.4 ? ', dekat sekali' : ''), g.x, g.z); } } }
  if (safe() && g.st !== 'mati') { if (g.st !== 'hilang') { go(g, 'hilang'); cue('ia berhenti di batas cahaya', g.x, g.z); } g.t = 0; g.hp = Math.min(g.max, g.hp + dt * 1.5); if (!g.req) { G.g = null; quiet(3); } return; }
  if (g.k === 'kembar') { const t = g.st === 'ancang' || g.st === 'terkam' ? .2 : .75 + Math.sin(g.w * .8) * .6; g.od += (t - g.od) * Math.min(1, dt * 2.4); }
  if (g.hp < g.max * .35 && g.st !== 'mati' && TUTUP[g.k][0]) { g.tt += dt; if (g.tt > 20 && !g.hint) { g.hint = 1; say(TUTUP[g.k][0], 5); } }
  if (g.st === 'datang') { face(g); if (g.t > 1.1) go(g, 'dekat'); }
  else if (g.st === 'dekat') {
    face(g); let v = i.sp * r.sp; g.tel -= dt;
    /* AI adaptif: bila pemain membiarkan senter menyala terus atau memotret terlalu cepat/membabi buta, arwah mengecoh lalu memutar dari samping dengan petunjuk suara yang adil */
    const ai = G.ai, terangTerus = ai && ai.senterOn > 22 && !G.mut.gelap, gugup = ai && (ai.earlyShots >= 2 || ai.blindShots >= 3);
    if ((terangTerus || gugup) && ai.feintCd <= 0 && !g.feinted && g.t > 1.2 && d > 2.0 && d < 5.8 && Math.random() < dt * (terangTerus && gugup ? .85 : .48)) {
      const side = Math.random() < .5 ? 1 : -1, fp = flankPlace(side), arah = side > 0 ? 'kanan' : 'kiri';
      g.feinted = true; g.flank = fp; g.fSide = side; g.fWhy = terangTerus ? 'senter' : 'kilat';
      ai.feintCd = 16; ai.adaptCount++;
      const sf = src(fp[0], fp[1], { ref: 1.5, send: .5 }, 3, i.hh);
      if (!Snd.rekam(terangTerus ? 'cahaya' : 'terlalu_cepat', sf, .95)) Snd.voice(terangTerus ? 'cahayamu menuntunku' : 'terlalu cepat', g.k === 'kembar' ? 430 : 128, sf, { whisper: true, breath: 1.35, step: .13, g: .95 });
      cue(terangTerus ? `bisikan bergeser ke ${arah} — ia memutari sentermu` : `bayangan melesat ke ${arah} — tunggu sampai ia dekat`, fp[0], fp[1], 2.7);
      if (did('adapt_' + g.fWhy)) after(1.3, () => say(terangTerus ? 'Senter yang terus menyala membuatnya tahu langkahku.' : 'Ia menghindar tiap kali kilatku terlalu cepat.', 4.5));
      return go(g, 'tipu');
    }
    if (g.k === 'sum') { g.burst -= dt; if (g.burst < -.95) { g.burst = .62; } v = g.burst > 0 ? v : .12; }
    if (g.k === 'lastri') { if (vis) { v *= .5; g.vis += dt; } else g.vis = 0; if (g.vis > 2.4 && d > 2.2) { g.vis = 0; g.quick = true; return go(g, 'hilang'); } }
    if (g.k === 'darsa') { if (g.t > (g.hp < 120 ? 1.5 : 2.6) && d < 7 && !Geo.wallBlocked(g.x, g.z, P.x, P.z)) { fx.sizzle(src(g.x, g.z, { ref: 2.2 }, 5), g.wd = i.wind * r.wind); cue('bubuk kilat mendesis. Turunkan kamera, atau dahului dia', g.x, g.z, 2.6); return go(g, 'bidik'); } if (d < 1.7) v = -.6; if (g.tel < 0 || d > 8) { g.tel = R(9, 13); return go(g, 'hilang'); } }
    if ((g.k === 'ratih' || g.k === 'bayang') && g.tel < 0 && d > 2.6) { g.tel = R(9, 13); return go(g, 'hilang'); }
    const s = Math.sin(g.w * 1.3) * (g.k === 'ratih' ? .5 : g.k === 'kembar' ? .9 : .15), dx = (P.x - g.x) / d, dz = (P.z - g.z) / d; g.x += (dx * v - dz * s) * dt; g.z += (dz * v + dx * s) * dt; if (i.reach && d < i.reach && G.inv <= 0) { go(g, 'ancang'); g.na++; const ajar = g.k === 'ratih' && g.req && G.nap > 1 && g.na < 3; g.wd = i.wind * r.wind * (ajar ? 1.5 : R(.8, 1.25)); g.ajar = ajar; g.batal = !ajar && g.na > 2 && Math.random() < .15; fx.rasp(src(g.x, g.z, { ref: 1.4 }), 1.1); cue('ia mendekatkan wajahnya', g.x, g.z, 1.4); if (ajar) say('Tunggu…', 1.4); }
  }
  else if (g.st === 'tipu') {
    face(g);
    if (g.t > .92) {
      if (g.flank) { g.x = g.flank[0]; g.z = g.flank[1]; }
      face(g); g.snd = 1.4;
      VOX[g.k](src(g.x, g.z, { ref: 1.5 }, 3, i.hh));
      cue(`${i.cue}, dari samping`, g.x, g.z, 2.2);
      go(g, 'dekat');
    }
  }
  else if (g.st === 'ancang') { face(g); const w = g.wd; if (g.batal && g.t > w - .9) { g.batal = false; cue('ia mundur', g.x, g.z, 1.6); return go(g, 'hilang'); } if (!g.hir && g.t > w - .84) { g.hir = 1; Snd.fx.hirup(src(g.x, g.z, { ref: 1.6 }, 2, i.hh), .42); cue('ia menarik napas', g.x, g.z, 1.2); } if (!g.open && g.t > w - .42) { g.open = true; if (G.up) { fx.ting(); cue('denting — bidikan maut sekarang!', g.x, g.z, 1.1); } if (g.ajar) say('Sekarang!', 1); } if (g.t > w) { g.st = 'terkam'; g.t = 0; g.hitd = 0; const e = d || 1; g.vx = (P.x - g.x) / e; g.vz = (P.z - g.z) / e; fx.moan(src(g.x, g.z, { ref: 2 }), g.k === 'kembar' ? 480 : g.k === 'sum' ? 150 : 270); } }
  else if (g.st === 'terkam') { g.x += g.vx * 5.4 * dt; g.z += g.vz * 5.4 * dt; if (g.t > .3) g.open = false; if (dist(g.x, g.z, P.x, P.z) < .62 && G.inv <= 0) { go(g, 'hilang'); return touch(g.k); } if (g.t > .5) go(g, 'hilang'); }
  else if (g.st === 'bidik') { face(g); const w = g.wd; if (!g.open && g.t > w - .55) { g.open = true; fx.ting(); if (G.up) cue('denting — dahului sebelum kilatnya!', g.x, g.z, 1.1); } if (g.t > w) { white(.85); flashBounce(g.x, i.hh, g.z, .9); fx.shutter(); addShock(.48, -.018, .014); Kendali.rumble(.5, .45, 95); cue('kilat kamera Darsa menyala', g.x, g.z, 1.8); const seen = G.up && G.cam > .4 && angTo(g.x, i.hh, g.z) < 1 && !Geo.wallBlocked(g.x, g.z, P.x, P.z); go(g, 'hilang'); if (seen) { say('Matamu bertemu matanya.', 2.5); return touch('darsa'); } if (did('kecewa')) say('Fotonya kosong. Ia kecewa.', 3); } }
  else if (g.st === 'sakit') { g.x -= Math.sin(g.ry) * dt * 1.6 * Math.max(0, 1 - g.t); g.z -= Math.cos(g.ry) * dt * 1.6 * Math.max(0, 1 - g.t); if (g.t > 1.1) go(g, g.big ? 'hilang' : 'dekat'); }
  else if (g.st === 'hilang') { if (g.t > (g.quick ? .8 : g.k === 'darsa' ? 1.3 : 1.7)) { g.quick = false; const p = g.k === 'lastri' ? place(2.6, 3.3, true) : g.k === 'darsa' ? place(3, 5) : place(3.4, 5.2); g.x = p[0]; g.z = p[1]; g.dir = Math.random() < .5 ? 1 : -1; g.snd = .05; go(g, 'datang'); } }
  else if (g.st === 'mati' && g.t > 2.6) { G.g = null; if (g.req) rest(g.k, g.damai); else { quiet(3); G.roamT = R(70, 110); if (g.kembali) { if (g.damai) tenang(g.k); else say(`${KIND[g.k].n} pergi. Kali ini ia tidak kembali.`, 4); saveGame(); } else say('Ia tidak punya nama untuk diingat.', 3); } }
  if (!g.req && g.life > (g.kembali ? 80 : 45) && g.st === 'hilang') { G.g = null; quiet(3); }
}
function touch(k) {
  if (G.dead || G.inv > 0) return; G.nap--; G.inv = 3.6; G.hurt = 1.4; G.tear = 1; Snd.fx.sting(opt.soft ? .35 : 1); Snd.fx.heart(.8); addShock(.92, -.034, (Math.random() < .5 ? -1 : 1) * .026); Kendali.rumble(.7, .9, 180); if (G.nap <= 0) return die(k); say(G.nap === 1 ? 'Napasmu tinggal satu tarikan.' : 'Dingin. Seperti dipegang dari dalam.', 3);
}
const damai = k => { if (!G.damai.includes(k)) G.damai.push(k); G.usir = G.usir.filter(q => q !== k); G.perak++; };
function tenang(k) { damai(k); const t = [`Surat dari ${KIND[k].n}`, SURAT[k](G.nama)]; cerita.push(t); store.set('cerita', cerita); read(`<h3>${t[0]}</h3><p>${aman(t[1]).replace(/\n/g, '<br><br>')}</p><small>${tutup()}</small>`); }
function rest(k, dm) { // arwah pergi: kunci berikutnya terbuka. Yang hanya terusir akan kembali sekali
  G.laid.push(k); if (dm) damai(k); else G.usir.push(k); G.film += 1; quiet(4); const L = G.laid.length, open = []; if (k === 'ratih') open.push('anak', 'rias'); if (laid('kembar') && laid('lastri') && !G.open.includes('dapur')) open.push('dapur'); if (k === 'sum') open.push('belakang'); if (k === 'darsa') { G.final = 1; G.wait = null; }
  const T = { ratih: ['Ratih, 1961', 'Ia difoto sebagai pengantin dengan lelaki yang tidak ia kenal. Ia pingsan sebelum kilatnya padam.\n“Bukan aku yang di foto itu. Aku masih di sini.”'], kembar: ['Damar dan Danu, 1964', 'Foto kembar harus diam sepuluh hitungan. Mereka bergerak terus.\nDarsa mengikat leher mereka ke penyangga besi.'], lastri: ['Lastri, 1967', 'Juru rias. Tugasnya membuat yang sudah meninggal tampak masih hidup di depan kamera.\nSuatu hari Darsa menyuruhnya duduk di kursi itu.'], sum: ['Mbok Sumirah, 1971', 'Ia mencoba membakar semua klise. Darsa mengunci dapur dari luar.'], darsa: ['Darsa, 1974', 'Ia tidak pernah membunuh siapa pun, katanya. Ia hanya tidak mau ada yang pergi.\nUntuk foto keluarga yang lengkap, ia masih kurang satu.'] }[k];
  cards(dm ? [[T[0], T[1], 8], [`Surat dari ${KIND[k].n}`, SURAT[k](G.nama), 8]] : [[T[0] + ', terusir', T[1] + `\n\n${k === 'darsa' ? 'Ia pergi sambil menghitung.' : 'Ia pergi, tapi belum tenang. Tulisannya di dinding belum kamu baca, atau bidikan terakhirmu terlalu cepat.'}`, 9]], () => { if (k === 'darsa') { Snd.noise({ f: 900, d: .5, g: .6, to: src(-2.2, 8.8, { ref: 4 }) }); cue('lampu ruang tunggu pecah', -2.2, 8.8, 4); padamkan(); relamp(); } for (const o of open) unlock(o); saveGame(); say(goal(), 6); G.scT = R(18, 26); G.roamT = Math.max(G.roamT, R(65, 95)); if (L === 4 && G.vari !== '1') G.betray = true; });
}
function unlock(id) { if (G.open.includes(id)) return; G.open.push(id); const d = W.doors.find(q => q.id === id); d.open = true; d.lock = false; d.op = true; Geo.regrid(); const s = src(d.x, d.z, { ref: 3 }); Snd.fx.click(); Snd.fx.door(s); if (dist(d.x, d.z, P.x, P.z) < 9) { addShock(.22, -.008, .009); Kendali.rumble(.25, .55, 110); } cue('pintu terbuka sendiri', d.x, d.z, 3); }

/* ---------- memotret ---------- */
function white(k) { if (now - G.wlast < .5) return; G.wlast = now; G.white = (opt.soft ? .3 : .8) * k; }
function shoot() {
  if (!G.up || G.cam < .9 || G.rl > 0 || G.dead) return; if (G[G.ft] <= 0) { G.ft = G.ft === 'film' ? 'perak' : 'film'; if (G[G.ft] <= 0) { Snd.fx.click(); cue('rana kosong — film habis', null, null, 2); say(G.vari === '2' ? 'Film habis. Meja ruang tunggu masih punya dua.' : 'Film habis. Meja ruang tunggu selalu punya cadangan.', 4); return; } }
  G[G.ft]--; G.shots++; if (G.ob) G.ob.potret = true;
  const silver = G.ft === 'perak', g = G.g, c = g && g.st !== 'mati' ? inRing(g) : 0, lambat = G.mut && G.mut.lambat ? 1.65 : 1;
  G.rlm = G.rl = (silver ? 2.5 : 1.75) * lambat; fx.shutter(); let label = '', extra = null, meta = { spirit: false, ghost: room() || 'Studio', score: 10 };
  if (c) {
    const d = dist(g.x, g.z, P.x, P.z), tt = g.hp < g.max * .35 && !g.open && !TUTUP[g.k][1](g, d, c), base = d > 5 ? .22 : d > 3 ? .3 : d > 2.2 ? .5 : d < 1.65 ? 1.0 : .85, q = (silver ? 60 : 32) * base * (.35 + .65 * G.chg) * (g.open ? 2.5 : 1) * (c < 1 ? .3 : 1) * dif().dmg * (tt ? .35 : 1);
    g.hp -= q; meta = { spirit: true, ghost: KIND[g.k].n, score: Math.round(q) + (g.open ? 60 : 0) };
    if (G.ai) { if (g.open) G.ai.earlyShots = Math.max(0, G.ai.earlyShots - 1.5); else if (d > 2.8) G.ai.earlyShots++; }
    if (d > 3 && !g.open && ++G.jauh > 1) { G.jauh = -3; after(.8, () => say('Terlalu jauh. Biarkan ia mendekat.', 4)); }
    G.best = Math.max(G.best, Math.round(q)); label = g.open ? 'BIDIKAN MAUT' : tt ? 'Wajahnya tertutup' : c < 1 ? 'Hanya satu yang tertangkap' : d < 1.65 ? 'Sangat dekat!' : d < 2.2 ? 'Dekat' : d < 3.4 ? 'Lumayan' : 'Terlalu jauh';
    g.big = g.open || q > 30; fx.moan(src(g.x, g.z, { ref: 2 }), g.k === 'kembar' ? 520 : 210);
    if (g.open) { Snd.tone({ f: 55, f2: 30, d: 1.2, g: .6 }); G.tear = .6; G.rec = 1; G.rl *= .85; G.rlm = G.rl; vmPhys.kick.v += 24; addShock(.68, .036, (Math.random() < .5 ? -1 : 1) * .018); Kendali.rumble(.75, .68, 130); } else { G.rec = .45; vmPhys.kick.v += 17; addShock(.34, .024, (Math.random() < .5 ? -1 : 1) * .01); Kendali.rumble(.6, .45, 90); }
    const mt = g.open; go(g, 'sakit');
    if (g.hp <= 0) { go(g, 'mati'); g.a = 1; g.damai = mt && g.k !== 'bayang' && G.jejak.includes(g.k); Snd.gong(g.damai ? 196 : 110, .3, !g.damai); cue(g.damai ? 'embusan napas lega' : 'jeritan yang menjauh', g.x, g.z, 2.5); label += g.damai ? ', ia tenang' : ', ia terusir'; meta.score += g.damai ? 90 : 45; amb.fear.set(0, .5); }
  }
  else {
    const j = trace();
    if (j) { G.jejak.push(j.id); label = `Jejak ${G.jejak.length} dari 6`; meta = { spirit: false, ghost: room() || 'Dinding', score: 42 }; Snd.gong(196, .12); cue('gong samar bergetar', j.x, j.z, 2); after(1.6, () => say({ ratih: 'Tulisan Ratih. Namanya dicoret dari undangan.', kembar: 'Tulisan Damar dan Danu, saling menimpa.', lastri: 'Lastri menulis ini di balik cermin.', sum: 'Goresan kuku. Mbok Sumirah.', darsa: 'Tulisan Darsa. Rapi sekali.', kamu: 'Tulisan Ibu. Ia ada di sini waktu aku difoto.' }[j.id], 5)); }
    else if (g && g.a > .3) { label = 'Meleset'; if (G.ai) G.ai.earlyShots++; }
    else {
      if (G.ai) G.ai.blindShots++;
      if (!g && G.laid.length && Math.random() < .5 && G.shown < 3) { const p = ahead(R(1.5, 2.4), R(-.5, .5)); if (!Geo.wallBlocked(P.x, P.z, p[0], p[1])) { G.shown++; extra = p; label = 'Penampakan'; meta = { spirit: true, ghost: 'Bayangan', score: 35 }; after(1.3, () => { fx.rasp(src(p[0], p[1], { ref: 1.2 })); cue('napas, dari tempat yang baru kamu potret', p[0], p[1], 3); }); after(1, () => say('Tadi di situ tidak ada siapa-siapa.', 3.5)); } }
      else if (!g && G.laid.length > 1 && did('punggung')) { extra = 'punggung'; label = 'Dari belakang'; meta = { spirit: true, ghost: 'Siapa di belakang?', score: 50 }; after(1.1, () => say('Itu… punggungku. Siapa yang memotret?', 4)); }
    }
  }
  fx.crank(G.rl);
  if (!c) { vmPhys.kick.v += 16; addShock(.28, .02, (Math.random() < .5 ? -1 : 1) * .008); Kendali.rumble(.6, .45, 90); }
  /* pantulan kilat kamera di ruang dunia (dibatasi aman agar tidak menembus dinding & <= 2 Hz) */
  let fd = .65; while (fd > .15 && Geo.wallBlocked(P.x, P.z, P.x + Math.sin(P.yaw) * fd, P.z - Math.cos(P.yaw) * fd)) fd -= .15;
  flashBounce(P.x + Math.sin(P.yaw) * fd, P.y0, P.z - Math.cos(P.yaw) * fd, 1);
  if (extra) G.fake = extra; G.jp = true; render(); print(label, meta); G.jp = false; G.fake = null; G.chg = 0; white(1); E.rekam(); G.kl = .5; G.sisa = 1;
}
function trace() { return World.JEJAK.find(j => !G.jejak.includes(j.id) && canTrace(j) && dist(j.x, j.z, P.x, P.z) < 3.8 && angTo(j.x, j.y + .5, j.z) < .3 && !Geo.wallBlocked(P.x, P.z, j.x + Math.sin(j.a) * .2, j.z + Math.cos(j.a) * .2)); }
const canTrace = j => j.id !== 'kamu' || G.laid.length > 0;
function simpanGaleri(entry) {
  try {
    let list = store.get('galeri', []);
    if (!Array.isArray(list)) list = [];
    list.unshift(entry);
    if (list.length > 6) {
      /* pertahankan foto terbaru dan 5 foto terbaik/terbaru (maks 6) */
      const baru = list.shift();
      list.sort((a, b) => (b.score || 0) - (a.score || 0));
      list = [baru].concat(list.slice(0, 5));
    }
    store.set('galeri', list);
  } catch (e) { }
}
let pc = null;
function print(label, meta) {
  pc = pc || $('#foto canvas'); const g = pc.getContext('2d'), srcCv = typeof Sinar !== 'undefined' && Sinar.hidup ? Sinar.kanvas : $('#cv');
  g.imageSmoothingEnabled = true; g.drawImage(srcCv, 0, 0, pc.width, pc.height);
  const f = $('#foto');
  $('#foto span').textContent = label || '…';
  f.classList.remove('v'); void f.offsetWidth; f.classList.add('v');
  if (label && label !== 'Meleset') {
    try {
      const url = pc.toDataURL('image/jpeg', .58);
      G.album.push([label, url]); if (G.album.length > 8) G.album.shift();
      simpanGaleri({ id: Date.now() + '_' + (Math.random() * 999 | 0), label, ghost: (meta && meta.ghost) || room() || 'Studio', score: (meta && meta.score) || 12, date: kodeHarian(), img: url });
    } catch (e) { }
  }
}
function unduhPolaroid(item) {
  const c = document.createElement('canvas'); c.width = 480; c.height = 360;
  const g = c.getContext('2d'), img = new Image();
  img.onload = () => {
    g.fillStyle = '#efe8d2'; g.fillRect(0, 0, 480, 360);
    g.strokeStyle = '#b8aa84'; g.lineWidth = 4; g.strokeRect(2, 2, 476, 356);
    g.fillStyle = '#090707'; g.fillRect(24, 24, 432, 261);
    g.drawImage(img, 24, 24, 432, 261);
    g.fillStyle = '#2b2017'; g.textAlign = 'center';
    g.font = '22px Georgia,serif'; g.fillText(item.label || 'Foto Arwah', 240, 316);
    g.fillStyle = '#6c5a42'; g.font = '14px Georgia,serif';
    g.fillText(`${item.ghost || 'Studio Sinar Baka'} · ${item.date || ''}`, 240, 340);
    const a = document.createElement('a'), slug = String(item.label || 'foto').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'polaroid';
    a.href = c.toDataURL('image/png'); a.download = `foto-arwah-${slug}.png`; document.body.append(a); a.click(); a.remove();
  };
  img.src = item.img;
}
H.galeri = () => {
  const box = $('#galGrid'), clr = $('#bGalClear'); if (!box) return;
  const list = store.get('galeri', []);
  box.innerHTML = '';
  if (!Array.isArray(list) || !list.length) {
    box.innerHTML = '<p style="grid-column:1/-1;opacity:.8">Belum ada Polaroid yang tersimpan. Potret arwah atau tulisan dinding di dalam studio.</p>';
    if (clr) clr.hidden = true;
    return;
  }
  for (const item of list) {
    const el = document.createElement('div'); el.className = 'pol';
    el.innerHTML = `<img src="${item.img}" alt="${aman(item.label || 'Polaroid')}"><b>${aman(item.label || 'Tanpa judul')}</b><small>${aman(item.ghost || 'Studio')} · ${aman(item.date || '')}</small><button type="button" class="dl">Unduh</button>`;
    el.querySelector('img').onclick = () => {
      const b = !el.classList.contains('besar');
      box.querySelectorAll('.pol.besar').forEach(q => q.classList.remove('besar'));
      if (b) el.classList.add('besar');
    };
    el.querySelector('.dl').onclick = e => { e.stopPropagation(); unduhPolaroid(item); };
    box.append(el);
  }
  if (clr) {
    clr.hidden = false; clr.textContent = 'Hapus semua foto'; let ok = false;
    clr.onclick = () => {
      if (!ok) { ok = true; clr.textContent = 'Ketuk lagi untuk menghapus semua'; return; }
      store.set('galeri', []); H.galeri();
      const bg = $('#bGal'); if (bg) bg.textContent = 'Galeri';
    };
  }
};

/* ---------- penampakan saat tenang; masing-masing sekali ---------- */
const free = (d, s = 0) => { const p = ahead(d, s); return Geo.free(p[0], p[1]) && !Geo.blocked(P.x, P.z, p[0], p[1]) ? p : null; };
const SC = {
  langkah() { if (P.v < 1.2) return; G.ap.push({ k: 'steps', t: 8, n: 0 }); return 1; },
  ketuk() { const p = place(3, 6); Snd.fx.knock(src(p[0], p[1], { ref: 1.8 }), 3); addShock(.24, -.008, .009); Kendali.rumble(.25, .55, 110); cue('tiga ketukan', p[0], p[1], 3); return 1; },
  bisik() { const s = Math.random() < .5 ? 1 : -1, p = ahead(-.1, s * .35); amb.drone.set(0, .1); after(1.4, () => { const sb = src(p[0], p[1], { ref: .6, send: .1 }, 5, 1.6); if (!Snd.rekam('senyum', sb, 1)) Snd.voice('sudah siap senyum', 95, sb, { whisper: true, breath: 1.3, step: .14, g: .9 }); say('“Sudah siap? Senyum.”', 3); cue('bisikan di telinga ' + (s > 0 ? 'kananmu' : 'kirimu')); }); after(6, () => quiet(3)); return 1; },
  jepret() { const p = place(6, 9), s = src(p[0], p[1], { ref: 3.4 }); Snd.noise({ f: 2600, q: 1.5, d: .06, g: 1, to: s }); Snd.noise({ f: 900, d: .1, g: .9, t: .08, to: s }); G.glint = .5; cue('bunyi kamera lain', p[0], p[1], 3); after(2.6, () => say('Kameranya ada di tanganku.', 3)); return 1; },
  jam() { G.clock = 14; amb.rain.set(.03, .4); amb.wind.set(0, .4); amb.drone.set(0, .4); after(5, () => { Snd.fx.knock(src(P.x, P.z + .5, { ref: .8 }, 3, 2.8), 1); cue('ketukan tepat di atas kepalamu'); }); after(9, () => quiet(3)); cue('jam berhenti berdetak'); return 1; },
  bingkai() { const f = W.pics.find(p => dist(p.x, p.z, P.x, P.z) < 3.4 && !Geo.wallBlocked(P.x, P.z, p.x + Math.sin(p.a) * .2, p.z + Math.cos(p.a) * .2)); if (!f) return; f.fall = 1; fx.crash(); addShock(.36, -.014, .012); Kendali.rumble(.25, .55, 110); cue('bingkai foto jatuh', f.x, f.z); G.tear = .3; return 1; },
  lemari() { const p = place(2, 3.4), s = src(p[0], p[1], { ref: 1.2 }, 7); for (let i = 0; i < 4; i++) Snd.noise({ f: 2200 + i * 200, f2: 900, q: 3, a: .1, d: .5, g: .35, t: i * .6, to: s }); Snd.fx.knock(s, 1); cue('kuku menggaruk kayu', p[0], p[1], 3); return 1; },
  papan() { const p = place(3.5, 6.5), s = src(p[0], p[1], { ref: 1.6 }, 4, .1); Snd.fx.creak(s); after(.9, () => Snd.fx.creak(src(p[0] + R(-.6, .6), p[1] + R(-.6, .6), { ref: 1.6 }, 3, .1))); cue('papan lantai berderit di ruang sebelah', p[0], p[1], 3); return 1; },
  tetes() { const p = place(3, 6), s = src(p[0], p[1], { ref: 1.5 }, 5, 1.1); for (let i = 0; i < 4; i++) after(i * .75, () => fx.drip(s)); cue('tetesan cairan di ruangan gelap', p[0], p[1], 3); return 1; },
  mata() { if (G.laid.length < 2) return; G.eyes = 1; Snd.gong(65, .25, true); after(2.8, () => { say('Mata di semua foto sudah hilang.', 3.5); }); return 1; },
  // hanya tampak lewat kamera
  ujung() { if (!G.up || G.cam < 1 || room() !== 'Lorong' || Math.abs(Math.cos(P.yaw)) < .9) return; const z = Math.cos(P.yaw) > 0 ? Math.max(-7.4, P.z - 8) : Math.min(4.4, P.z + 8); if (Math.abs(z - P.z) < 4.5) return; G.ap.push({ k: 'sosok', w: G.laid.length > 1 ? 'lastri' : 'bayang', x: 0, z, t: 9, shy: 3.6, max: 2.8 }); amb.drone.set(0, .1); return 1; },
  kudaan() { if (!G.up || room() !== 'Kamar anak') return; G.ap.push({ k: 'sosok', w: 'kembar', x: 7, z: -1.2, y: .42, t: 8, shy: 2.2, max: 3 }); Snd.fx.creak(src(7, -1.2)); cue('kuda-kudaan berderit', 7, -1.2); return 1; },
  pose() { if (!G.up || room() !== 'Studio' || !laid('ratih')) return; G.ap.push({ k: 'sosok', w: 'bayang', x: -7.4, z: .9, y: -.45, t: 8, shy: 2.6, max: 3 }); return 1; },
  kaca() { if (!G.up || G.cam < 1 || G.laid.length < 1 || now - G.lastDown < 12) return; const p = free(1.05); if (!p) return; G.ap.push({ k: 'sosok', w: pick(['bayang', 'lastri', 'ratih']), x: p[0], z: p[1], t: .75, max: .7, arm: .8, close: 1 }); Snd.fx.sting(opt.soft ? .35 : 1.1); if (!Snd.rekam('kaca_kaget', null, opt.soft ? .45 : .95)) Snd.voice('aaa', 420, null, { g: opt.soft ? .2 : .7, breath: .8, step: .25, size: 1.2 }); G.tear = .8; addShock(.85, -.03, .022); Kendali.rumble(.7, .9, 180); return 1; }
};
function calmScares() {
  if (G.g || G.wait || !G.has || G.end) return; const cam = ['ujung', 'kudaan', 'pose', 'kaca'], rnd = G.hRng || Math.random; G.scT -= dt; if (G.sesi || G.scT > 0 || !G.up && !Sutradara.boleh()) return roam(); { let l = Object.keys(SC).filter(k => !G.did.includes(k)); if (l.length < 6 || rnd() < .3) l = l.concat(['langkah', 'jepret', 'lemari', 'ketuk', 'papan', 'tetes'].filter(k => G.did.includes(k) && k !== G.akhirSc)); if (G.up) l = l.filter(k => cam.includes(k)).concat(l.filter(k => !cam.includes(k))); else l = l.filter(k => !cam.includes(k)).sort(() => rnd() - .5); const main = () => { if (G.g || G.wait || G.dead || mode !== 'play') return; for (const k of l) if (SC[k]()) { did(k); G.akhirSc = k; G.scT = 18 + rnd() * 18; return; } }; G.scT = G.up ? 1 : 18 + rnd() * 16; if (G.up) main(); else if (l.length) Sutradara.kejut(main); }
  roam();
}
function roam() { // yang terusir kembali sekali dengan separuh tenaga, menggantikan yang tak bernama
  if (G.laid.length && G.laid.length < 5 && !safe()) { const rnd = G.hRng || Math.random; G.roamT -= dt; if (G.roamT < 0 && (G.roams = (G.roams || 0) + 1) < 5) { G.roamT = 80 + rnd() * 40; const k = G.usir.find(q => q !== 'darsa' && !G.balik.includes(q)); if (k) { G.balik.push(k); summon(k, false, .5); cue(KIND[k].n + ' kembali', G.g.x, G.g.z, 4); } else summon('bayang', false); } }
}
function updAp() {
  for (const a of G.ap) { a.t -= dt; if (a.k === 'steps') { a.n -= dt; if (a.n < 0 && a.t > 0) { a.n = .55; const p = ahead(-2.2), s = src(p[0], p[1], { ref: 1.3 }, 1.5, .1); Snd.noise({ f: 420, d: .1, g: .7, to: s }); if (P.v < .3) { a.t = Math.min(a.t, 1.7); if (!a.c) { a.c = 1; cue('langkah di belakangmu belum berhenti', p[0], p[1]); } } } } else { const d = dist(a.x, a.z, P.x, P.z); a.s = (a.s || 0) + (G.up && angTo(a.x, 1.4, a.z) < .4 ? dt : 0); if (!G.up && G.cam < .3 && !a.close) a.t = 0; if (d < a.shy || a.s > a.max) { a.t = 0; if (!a.close) { Snd.fx.drop(); G.tear = .5; } quiet(3); } } } G.ap = G.ap.filter(a => a.t > 0);
}

/* ---------- mati, bangun, tamat ---------- */
const WAKE = { ratih: 'Ada bekas gelang di pergelangan tanganmu.', kembar: 'Kedua tanganmu pegal, seperti ditarik ke arah berlawanan.', lastri: 'Pipimu berbedak. Bukan kamu yang membedakinya.', sum: 'Pergelangan kakimu melepuh membentuk jari.', darsa: 'Kamu masih melihat bekas kilatnya.', bayang: 'Kamu bangun dan sempat lupa namamu sendiri.' };
function die(k) {
  if (G.dead) return; G.dead = { k, t: 0 }; if (!G.how.includes(k)) G.how.push(k); G.last.deaths = ++G.deaths; G.last.how = G.how; store.set('save', G.last); G.up = G.tog = false; G.cam = 0; G.g = null; G.ap = []; jobs = []; prompt(''); vf(); hideOverlay(); $('#cap').style.opacity = $('#snd').style.opacity = 0; amb.fear.set(1, .03); P.pitch = 0; addShock(1, -.04, .028); Kendali.rumble(.7, .9, 180); const s = opt.soft ? .3 : 1;
  if (k === 'ratih') { fx.bangle(null, 1); after(.7, () => Snd.fx.scream(s)); } else if (k === 'kembar') { fx.laugh(null, 480, 11); after(.6, () => Snd.fx.scream(s * .9)); } else if (k === 'lastri') { fx.snip(null, 4); after(.9, () => Snd.fx.scream(s)); } else if (k === 'sum') { Snd.fx.drag(null, .8); after(.5, () => Snd.fx.scream(s)); } else if (k === 'darsa') { if (!Snd.rekam('tiga_dua_satu', null, .95)) Snd.voice('tiga dua satu', 110, null, { step: .2, g: .8 }); after(1.5, () => { white(1); fx.shutter(); Snd.fx.sting(s); }); } else { fx.rasp(null, 1.2); after(.5, () => Snd.fx.scream(s * .9)); }
}
function wake() {
  const album = G.album, k = G.dead.k, m = dif().max; if (G.deaths >= m) return ending('terbingkai'); const keep = { deaths: G.deaths, how: G.how, time: G.time, dif: G.dif, album, mut: G.mut, harian: G.harian }; Object.assign(G, JSON.parse(JSON.stringify(G.last)), keep); G.nap = maxNap(); G.film = Math.max(G.film, dif().min); G.cp = [-.4, 8.2, .6]; saveGame(false); const n = m - G.deaths;
  G.last.album = album; cards([['Terbangun', WAKE[k] + '\nKamu duduk di ruang tunggu. Di foto keluarga dekat lorong, wajah yang tadinya buram kini lebih jelas.\nWajahmu.' + (n === 1 ? '\n\nHampir selesai dicetak.' : ''), 6.5]], () => { reset(); quiet(1); after(1, () => again()); });
}
/* klise yang sudah diambil tetapi arwahnya belum tenang: ia menunggu di luar ruang aman */
function again() { const k = G.klise.find(q => !laid(q)); if (k && !G.g && !G.wait) { G.wait = { k, t: 7 }; say('Ia masih di luar sana. ' + goal(), 5); } }
const ENDS = {
  bakar: () => [['', 'Klise terbakar cepat sekali. Satu per satu terdengar embusan napas panjang, seperti orang yang akhirnya boleh berkedip.'], ['', 'Klise terakhir berisi anak lima tahun yang menatap lensa.\nKamu menjatuhkannya ke api, dan sisa cahaya di tepi matamu ikut padam.'], ['', 'Gelap sepenuhnya. Tapi untuk pertama kalinya, tidak ada siapa-siapa di dalamnya.'], ['Gelap yang tenang', 'Akhir 1 dari 4']],
  cetak: () => [['', 'Di baki pengembang, wajahmu muncul perlahan.\nBersamaan dengan itu, tengah pandanganmu terisi. Warna. Garis. Tanganmu sendiri.'], ['', 'Kamu bisa melihat semuanya sekarang.\nKamu juga bisa melihat mereka semua, berdiri rapat, menunggu giliran dicetak.'], ['', 'Bingkai keluarga itu masih kurang satu.\nKamu mengambil kertas surat, menulis alamat seseorang, dan membubuhkan: “Klisenya masih kusimpan.”'], ['Penerus studio', 'Akhir 2 dari 4']],
  nama: () => [['', (G.damai.length > 4 ? 'Tidak ada lagi yang menjerit di ruangan ini.\n' : '') + 'Kamu melepas lensa dari kamera itu, lalu menyebut nama mereka keras-keras.\nRatih. Damar. Danu. Lastri. Sumirah. Darsa.'], ['', 'Lalu ' + G.nama + '. Namamu sendiri, yang dulu diteriakkan Ibu di ruangan ini. Ia sudah membayar, lalu datang lagi untuk membatalkan.\nTerlambat satu kilat.', 0, () => Snd.voice(G.nama, 210, null, { whisper: true, breath: 1.1, step: .2, g: .6 })], ['', 'Lensa itu retak. Satu demi satu mereka keluar lewat pintu depan, dan masing-masing meletakkan sesuatu yang kecil dan hangat di kelopak matamu.'], ['', 'Pagi. Tengah pandanganmu masih sedikit buram.\nTapi kamu bisa melihat jalan pulang.'], ['Yang disebut namanya', 'Akhir 3 dari 4']],
  terbingkai: () => [['', 'Kilat menyala. Kamu tidak sempat berkedip.'], ['', 'Foto keluarga itu akhirnya lengkap. Tujuh orang, duduk rapi, semuanya menatap ke depan.'], ['', 'Yang paling kanan tampak masih baru.\nKalau dilihat lama-lama, ia seperti ingin mengatakan sesuatu.'], ['Terbingkai', 'Akhir 4 dari 4']]
};
function ending(k) {
  if (G.end) return; G.end = k; jobs = []; vf(); $('#scot').style.opacity = 0; $('#foto').className = ''; const vm = $('#vm'); if (vm) vm.style.display = 'none'; const ob = $('#ob'); if (ob) ob.style.opacity = 0; for (const a in amb) amb[a].set(0, 1); const e = store.get('ends', []); if (!e.includes(k)) { e.push(k); store.set('ends', e); }
  if (G.harian && k !== 'terbingkai') { const hd = store.get('harianDone', []); if (Array.isArray(hd) && !hd.includes(G.harian)) { hd.push(G.harian); if (hd.length > 30) hd.shift(); store.set('harianDone', hd); } }
  if (k !== 'terbingkai') store.del('lastQuit');
  const mati = G.deaths; if (k === 'terbingkai') { G.last.deaths = Math.max(0, dif().max - 2); G.last.nap = maxNap(); G.last.film = Math.max(G.last.film, dif().min + 2); G.last.cp = [-.4, 8.2, .6]; store.set('save', G.last); } else store.del('save');
  const l = ENDS[k](), z = l[l.length - 1]; l[0][3] = () => k === 'terbingkai' ? (fx.shutter(), Snd.fx.drop()) : k === 'nama' ? Snd.gong(131, .3) : k === 'bakar' ? Snd.noise({ type: 'lowpass', f: 700, a: .3, d: 3, g: .5 }) : Snd.fx.drop(); l[l.length - 2][3] = () => k === 'cetak' ? fx.shutter() : k === 'nama' ? Snd.gong(196, .2) : k === 'bakar' ? Snd.gong(98, .15) : fx.rasp(null, .5);
  const tag = [G.harian ? `Tantangan Harian ${G.harian}` : '', mutLabel(G.mut)].filter(Boolean).join(' · ');
  z[1] += `\n\nJejak ${G.jejak.length} dari 6. Arwah yang tenang ${G.damai.length} dari 5. ${G.shots} foto, bidikan terbaik ${G.best}. Mati ${mati} kali. ${Math.floor(G.time / 60)} menit.${tag ? '\n' + tag + '.' : ''}${k === 'terbingkai' ? '\nPilih Lanjutkan untuk mencoba lagi dari titik simpan terakhir.' : G.jejak.length < 6 && k !== 'nama' ? '\nMasih ada tulisan di dinding yang belum kamu potret.' : ''}`; z[2] = 12; z[4] = 1; cards(l, toMenu);
}

/* ---------- interaksi ---------- */
const LOCK = { rias: 'Pintu ruang rias terkunci. Ada bau bedak.', anak: 'Terkunci. Dari dalam ada yang berbisik “sst”.', dapur: 'Gembok di pintu dapur panas kalau disentuh.', belakang: 'Terkunci. Lubang kuncinya ditutup lilin.', gelap: 'Kamar gelap. Terkunci, tapi lampu merahnya menyala.' };
function targets() {
  const L = []; if (!G.has) L.push({ x: -1.6, y: .9, z: 8.8, r: 2.2, c: .72, t: 'Ambil kamera', f: takeCam }); else L.push({ x: -1.6, y: 1, z: 8.7, r: 1.9, c: .8, t: 'Simpan', f: desk });
  L.push({ x: -2.2, y: 1.6, z: 5.1, r: 1.9, c: .86, t: 'Periksa', f: () => say(G.deaths ? 'Tujuh orang. Yang paling kanan makin mirip aku.' : 'Tujuh orang. Yang paling kanan wajahnya masih buram.') });
  if (!G.has) return L; for (const i of ITEMS) if (!G.took.includes(i.id)) L.push({ x: i.x, y: i.y + .1, z: i.z, r: 1.7, c: .84, pri: .05, t: i.k === 'film' ? `Film +${Math.ceil(i.n * dif().box)}` : i.k === 'perak' ? `Perak +${i.n}` : 'Bunga', f: () => pickUp(i) });
  for (const k of ORDER) { const p = World.KLISE[k]; if (!G.klise.includes(k) && ready(k)) L.push({ x: p[0], y: p[1] + .15, z: p[2], r: 1.9, c: .8, pri: .12, hold: 1.4, t: 'Ambil klise', f: () => takeKlise(k) }); }
  for (const d of W.doors) if (d.lock && d.id !== 'arsip') L.push({ x: d.x, y: 1.2, z: d.z, r: 1.7, c: .8, t: d.chain ? 'Pintu depan' : 'Buka', f: () => { Snd.fx.click(); say(d.chain ? 'Rantainya tidak ada waktu aku masuk.' : LOCK[d.id]); } }); else if (d.id === 'arsip' && d.lock) L.push({ x: d.x, y: 1.2, z: d.z, r: 1.7, c: .8, t: G.cam > .9 ? 'Buka' : 'Periksa', f: () => { if (G.cam > .9) { unlock('arsip'); say('Lewat kamera, pintu ini punya gagang.', 4); saveGame(); } else say('Tidak ada gagangnya. Setidaknya, tidak terasa.'); } });
  L.push({ x: -7.1, y: .9, z: 8.3, r: 1.8, c: .85, t: 'Baca', f: pesanan });
  if (G.open.includes('gelap')) L.push({ x: -5.1, y: 1.05, z: -13.4, r: 1.9, c: .82, t: 'Baca', f: bukuGelap });
  if (G.final === 1 && !G.g) L.push({ x: -7.4, y: .7, z: 1, r: 1.9, c: .75, pri: .2, hold: 1.2, t: 'Duduk', f: duduk }); if (G.open.includes('belakang')) L.push({ x: 7.3, y: .9, z: -13.1, r: 1.8, c: .9, t: 'Baca', f: () => { G.seen = 1; say('“Kalau modelnya tidak melihat ke lensa, tidak ada yang tertangkap. Jadi kupasang sesuatu yang membuat mereka menoleh.”', 7); } });
  if (G.laid.length === 5 && G.final > 1) { L.push({ x: -4, y: .6, z: -8.6, r: 2, c: .8, hold: 2.5, t: 'Bakar klise', f: () => ending('bakar') }); L.push({ x: -9.2, y: 1.3, z: -10.6, r: 2, c: .8, hold: 2.5, t: 'Cetak klise', f: () => ending('cetak') }); L.push({ x: -6.4, y: 1.1, z: -13.3, r: 2, c: .8, hold: G.jejak.length > 5 ? 2.5 : 0, t: G.jejak.length > 5 ? 'Sebut nama' : 'Periksa', f: () => { if (G.jejak.length > 5) return ending('nama'); say('Anak kecil di kursi studio. Aku. Di baliknya tulisan Ibu: “Jangan dicetak. Tolong.” Api di bak dekat pintu. Alat cetak di dinding. Atau enam nama, kalau aku tahu semuanya.', 9); } }); }
  return L;
}
const ready = k => k === 'ratih' || (k === 'kembar' || k === 'lastri') && laid('ratih') || k === 'sum' && laid('kembar') && laid('lastri') || k === 'darsa' && laid('sum');
function takeCam() { G.has = true; G.film = dif().film; G.perak = 1; fx.up(); saveGame(); cards([['Kamera Mata Satu', 'Kotak kayu, dingin, lebih berat dari kelihatannya. Kamu menempelkannya ke wajah.\nUntuk pertama kali sejak umur lima tahun, tengah pandanganmu ada isinya.', 7]], () => { say('Tahan klik kanan (atau tekan Q) untuk melihat lewat kamera. Klik kiri (atau Spasi) untuk memotret.'.replace(/^.*$/, t => alat === 'kb' ? t : `${tb('KeyQ')} untuk melihat lewat kamera, ${tb('Space')} untuk memotret.`), 8); if (G.vari === '1') { padamkan(); relamp(); } after(9, () => { Snd.fx.door(src(0, 10, { ref: 2 })); for (let i = 0; i < 6; i++) Snd.tone({ f: R(900, 1500), d: .1, g: .2, t: .9 + i * .09, to: src(0, 10) }); cue('rantai diputar di pintu depan', 0, 10, 3); say('Ada yang mengunci dari luar.', 3); }); after(14, () => say(goal() + ` ${tb('KeyJ')}: catatan dan denah.`, 6)); }); }
function pesanan() {
  const sk = cekSketsa();
  const p = [['Pesanan 1974', 'Foto keluarga, tujuh orang.\nSudah enam.' + (sk ? '\n\n(Selipan kertas nota: Pesanan kertas film untuk Polres Wanakerta 1994.)' : '')], ['Halaman terlipat', `Atas nama Ibu ${G.nama}. Satu pas foto anak, lima tahun. Lunas.\nDi bawahnya, tulisan yang sama, lebih tergesa: “Batal. Tolong jangan dicetak.”`], ['Tulisan Darsa', 'Uang tidak dapat dikembalikan.\nKlise tetap milik studio.']];
  for (const q of p) if (!cerita.some(c => c[1] === q[1])) cerita.push(q); store.set('cerita', cerita);
  read(...p.map(q => `<h3>${q[0]}</h3><p>${aman(q[1]).replace(/\n/g, '<br><br>')}</p><small>${tutup()}</small>`));
}
function bukuGelap() {
  const sk = cekSketsa();
  const isi = 'Buku takaran kamar gelap — Studio Sinar Baka.\n\nPengembang perak 1:2, rendam 45 detik di bawah lampu merah.\nJangan menyalakan lampu putih sebelum klise mengering.' + (sk ? '\n\nCatatan pinggir, tinta biru pucat: Pesanan kertas film untuk Polres Wanakerta 1994.' : '');
  if (!cerita.some(c => c[1] === isi)) { cerita.push(['Catatan kamar gelap', isi]); store.set('cerita', cerita); }
  read(`<h3>Catatan kamar gelap</h3><p>${aman(isi).replace(/\n/g, '<br><br>')}</p><small>${tutup()}</small>`);
}
function desk() {
  const m = dif().min + (G.laid.length >> 1); let isi = false; if (G.vari !== '2' && G.isiAt < G.laid.length) { G.isiAt = G.laid.length; if (G.film < m) { G.film = m; isi = true; } } if (G.film + G.perak <= 0) { G.film = G.vari === '2' ? 2 : 3; isi = true; } say(isi ? `Film sekarang ${G.film}. Permainan tersimpan.` : G.film < 4 ? 'Permainan tersimpan. Laci filmnya baru terisi lagi setelah satu arwah pergi.' : 'Permainan tersimpan.', isi ? 3 : 3.5); if (G.nap < maxNap() && G.napAt !== G.laid.length) { G.nap = maxNap(); G.napAt = G.laid.length; } Snd.fx.paper(); saveGame(); if (G.betray && did('khianat')) { G.betray = false; after(4.5, () => { amb.rain.set(0, .1); amb.drone.set(0, .1); G.clock = 30; cue('jam berhenti berdetak', -3.6, 5.6); }); after(7.5, () => { W.lamps[0].on = false; relamp(); Snd.noise({ f: 900, d: .5, g: .5, to: src(-2.2, 8.8) }); cue('lampu meja pecah', -2.2, 8.8, 2.6); say('Lampunya…', 2); }); after(10, () => { summon('bayang', false); const p = place(2.4, 3, true); G.g.x = p[0]; G.g.z = p[1]; }); after(45, () => { if (G.final === 1) return; W.lamps[0].on = true; relamp(); if (mode === 'play') say('Lampu ruang tunggu menyala lagi.', 3); }); } }
function pickUp(i) { G.took.push(i.id); Snd.fx.paper(); if (i.k === 'bunga') { if (G.mut && G.mut.satu) { G.chg = Math.min(1, G.chg + .5); say('Melati dan kenanga. Tanganmu lebih tenang.', 3); } else { G.nap = Math.min(maxNap() + 1, G.nap + 1); say('Melati dan kenanga. Napasmu lebih panjang.', 3); } } else { const n = i.k === 'film' ? Math.ceil(i.n * dif().box) : i.n; G[i.k] += n; say(i.k === 'film' ? `Film biasa, ${n} bidikan.` : `Film perak, ${i.n} bidikan. Dua kali lebih kuat. Ganti dengan ${tb('KeyR')}.`, 3.5); } }
function takeKlise(k) { G.klise.push(k); Snd.fx.paper(); G.g = null; G.ap = []; amb.wind.set(0, .2); amb.rain.set(.02, .2); amb.drone.set(0, .2); saveGame(); say({ ratih: 'Klise pertama. Seorang pengantin. Wajahnya digores.', kembar: 'Dua anak, duduk tegak. Terlalu tegak.', lastri: 'Perempuan dengan mata yang dicat di atas kelopaknya.', sum: 'Dapur ini, dari dalam. Asap di mana-mana.', darsa: 'Kursi studio yang kosong, dan bayangan orang yang memotret.' }[k], 4.5); G.wait = { k, t: k === 'darsa' ? 9 : R(5, 8) }; if (k === 'darsa') after(4.6, () => { fx.tap(src(0, -8, { ref: 4 })); cue('kaki tripod mengetuk lantai', 0, -8, 3); say('Kaki tripod. Ia berjalan ke sini.', 4); }); }
function notes() {
  const L = [['Klise ditemukan', `${G.klise.length} dari 5`], ['Arwah pergi', `${G.laid.length} dari 5, ${G.damai.length} di antaranya tenang`], ['Jejak tulisan', `${G.jejak.length} dari 6`], ['Film', `${G.film} biasa, ${G.perak} perak`]]; const tips = ['Supaya arwah tenang: potret dulu tulisannya di dinding, lalu akhiri dengan bidikan maut. Yang hanya terusir bisa kembali.', 'Makin dekat arwahnya, makin kuat bidikannya. Tahan bidikan sampai lingkarannya merapat.', 'Bidikan maut: tepat setelah denting, saat lingkaran menjadi merah.', G.has ? 'Tulisan di dinding hanya terlihat lewat kamera. Jarum bergerak bila ada yang dekat.' : '', G.klise.includes('kembar') ? 'Si kembar: dua-duanya harus masuk bidikan.' : '', G.klise.includes('lastri') ? 'Lastri: selalu dari belakang. Putar badan saat mendengar gunting.' : '', G.klise.includes('sum') ? 'Mbok Sumirah: arahkan kamera ke bawah.' : '', G.seen || G.klise.includes('darsa') ? 'Darsa: ia hanya bisa menangkapmu kalau kamu melihat lensanya. Turunkan kamera sebelum kilatnya.' : ''].filter(Boolean);
  read(`<div id="two"><div><h3>${goal()}</h3><p>${L.map(l => `${l[0]}: <b>${l[1]}</b>`).join('<br>')}</p><ul>${tips.map(t => `<li>${t}</li>`).join('')}</ul>${G.album.length ? '<div id="alb">' + G.album.map(a => `<figure title="Ketuk untuk memperbesar"><img src="${a[1]}" alt=""><figcaption>${a[0]}</figcaption></figure>`).join('') + '</div>' : ''}</div><canvas id="map" width="300" height="360"></canvas></div><small>Halaman 1/2 — ${tutup()}${G.album.length ? ' · Ketuk foto di album untuk memperbesar' : ''}</small>`, arsip() + `<small>Halaman 2/2 — ${tutup()}</small>`);
  document.querySelectorAll('#alb figure').forEach(f => f.addEventListener('click', e => { e.stopPropagation(); const b = !f.classList.contains('besar'); document.querySelectorAll('#alb figure.besar').forEach(q => q.classList.remove('besar')); if (b) f.classList.add('besar'); }));
  const g = $('#map').getContext('2d'), q = v => 150 + v * 14, y = v => 205 + v * 14; g.strokeStyle = g.fillStyle = '#33261a'; g.lineWidth = 2; g.font = '11px Georgia,serif'; g.textAlign = 'center'; for (const r of W.rooms) { g.strokeRect(q(r.x0), y(r.z0), (r.x1 - r.x0) * 14, (r.z1 - r.z0) * 14); if (r.n === 'Lorong') { g.save(); g.translate(q(0) + 4, y(-1.5)); g.rotate(-Math.PI / 2); g.fillText('Lorong', 0, 0); g.restore(); } else g.fillText(r.n, q((r.x0 + r.x1) / 2), y(r.z0) + 16); }
  for (const d of W.doors) { g.strokeStyle = d.lock ? '#8e2417' : '#d3c39b'; g.lineWidth = 5; g.beginPath(); g.moveTo(q(d.seg[0]), y(d.seg[1])); g.lineTo(q(d.seg[2]), y(d.seg[3])); g.stroke(); } g.fillStyle = '#8e2417'; for (const k of ORDER) if (ready(k) && !G.klise.includes(k)) { const r = W.rooms.find(r => { const p = World.KLISE[k]; return p[0] > r.x0 && p[0] < r.x1 && p[2] > r.z0 && p[2] < r.z1; }); g.font = 'bold 22px Georgia'; g.fillText('?', q((r.x0 + r.x1) / 2), y((r.z0 + r.z1) / 2) + 12); } g.save(); g.translate(q(P.x), y(P.z)); g.rotate(P.yaw); g.beginPath(); g.moveTo(0, -8); g.lineTo(5, 6); g.lineTo(-5, 6); g.fill(); g.restore();
  g.fillStyle = '#5a4630'; g.font = '10.5px Georgia,serif'; g.textAlign = 'left'; g.fillText('▲ kamu  ·  ? klise  ·  garis merah: terkunci', 12, 352);
}
H.key = c => {
  if (G.dead) { if (G.dead.t > .6 && G.dead.t < 2) G.dead.t = 2; return; } if (G.end) return;
  if (c === 'KeyQ') { G.tog = !G.tog; return; }
  if (c === 'Mouse0' || c === 'Space') { if (G.has && !G.up && c === 'Space') { G.tog = true; return; } return shoot(); }
  if (c === 'KeyF') {
    if (G.ob) G.ob.senter = true;
    Snd.fx.click(); vmPhys.kick.v += G.senter ? 5 : -6; Kendali.rumble(.15, .05, 35);
    if (G.mut && G.mut.gelap) { cue('senter tidak menyala', null, null, 1.8); say('Senter mati dalam mode Tanpa Senter.', 2.6); return; }
    G.senter = !G.senter;
    cue(G.senter ? 'senter menyala' : 'senter padam', null, null, 1.4);
    return;
  }
  if (c === 'KeyR' && G.has) { G.ft = G.ft === 'film' ? 'perak' : 'film'; Snd.fx.click(); vmPhys.kick.v += 9; Kendali.rumble(.15, .06, 35); cue(G.ft === 'film' ? 'film biasa' : 'film perak', null, null, 1.4); G.rl = Math.max(G.rl, .6); G.rlm = Math.max(G.rlm, .6); }
  else if (c === 'KeyJ') notes();
  else if (c === 'KeyE') { const t = aim(targets()); if (t && !t.hold) t.f(); G.ek = true; }
};
H.up = c => { if (c === 'KeyE') G.ek = false; };

/* ---------- gambar ---------- */
const HEAD = { ratih: ['hRatih', 1.72, .04], kembar: ['hKid', 1.05, .02], lastri: ['hLastri', 1.7, .04], sum: ['hSum', .52, .42], darsa: ['hDarsa', 1.84, .06], bayang: ['hBayang', 1.68, .05] };
function sosok(k, x, z, ry, o = {}) {
  const h = HEAD[k], al = o.a ?? .85, lamp = o.lamp ?? 14, ar = o.arm || 0, sh = k === 'kembar' ? .86 : 1.46, th = k === 'kembar' ? .13 : .19, w = now * 1.4, lean = o.lean || 0, y0 = o.y || 0, crawl = k === 'sum' ? o.crawl || 0 : 0, c = Math.cos(ry), s = Math.sin(ry), body = k === 'kembar' ? D.kid : D[k], dir = [s, c], rim = o.rim ?? 34, larut = o.larut || 0;
  E.draw(body, { x, y: y0, z, ry, lamp, alpha: al, dir, rim, larut, warp: (a, b, d) => { if (k === 'sum') { const q = Math.sin(now * 13 + (a > 0 ? 3.14 : 0) + (d > 0 ? 1.5 : 0)) * crawl * (b < .35 ? .16 : .03); return [a, b + Math.max(0, q) * .5, d + q]; } if (Math.abs(a) > th && b < sh && ar) { const r = sh - b; return [a * (1 - ar * .22), sh - r * Math.cos(ar * 1.45), d + r * Math.sin(ar * 1.45) + b * lean]; } return [a + Math.sin(w + b * 3) * .012 * (1.6 - b), b, d + b * lean + Math.cos(w * .8 + a * 5) * .012 * (1.4 - b)]; } });
  const f = h[2] + h[1] * lean, H0 = k === 'ratih' && o.veil ? D.hRatihV : k === 'darsa' && o.lit ? D.hDarsaL : D[h[0]], ti = o.tilt || 0, pi = o.nod || 0; E.draw(H0, { x: x + s * f, y: y0 + h[1], z: z + c * f, ry, lamp: lamp * 1.15, alpha: al, dir, rim, larut, warp: (a, b, d) => { const cp = Math.cos(pi), sp = Math.sin(pi), B = b * cp - d * sp, C = b * sp + d * cp, ct = Math.cos(ti), st = Math.sin(ti); return [a * ct - B * st, a * st + B * ct, C]; } });
}
/* ---------- fisika pegas kamera & Polaroid (Loop 5 & 6) ---------- */
function springStep(s, target, omega, zeta, d) {
  const step = Math.min(d, .05), sub = step > .025 ? 2 : 1, h = step / sub;
  const w2 = omega * omega, c = 2 * zeta * omega;
  for (let i = 0; i < sub; i++) {
    const a = w2 * (target - s.p) - c * s.v;
    s.v += a * h; s.p += s.v * h;
  }
  return s.p;
}
const vmPhys = {
  sx: { p: 0, v: 0 }, sy: { p: 0, v: 0 }, sr: { p: 0, v: 0 }, kick: { p: 0, v: 0 },
  yaw0: 0, pitch0: 0, hasPrev: false, walkBlend: 0, sprintBlend: 0, breathPh: 0,
  tintR: 185, tintG: 175, tintB: 150
};
const camFeel = {
  roll: 0, turnVel: 0, fov: 74, sentFov: 0, sentW: 0,
  dip: { p: 0, v: 0 }, shock: 0, shockP: 0, shockR: 0, shockPh: 0
};
function resetFeel() {
  vmPhys.sx.p = vmPhys.sx.v = vmPhys.sy.p = vmPhys.sy.v = vmPhys.sr.p = vmPhys.sr.v = vmPhys.kick.p = vmPhys.kick.v = 0;
  vmPhys.hasPrev = false; vmPhys.walkBlend = 0; vmPhys.sprintBlend = 0;
  camFeel.roll = camFeel.turnVel = camFeel.shock = camFeel.shockP = camFeel.shockR = 0;
  camFeel.dip.p = camFeel.dip.v = 0; camFeel.fov = 74; camFeel.sentFov = 0; camFeel.sentW = 0;
}
function addShock(mag, pitchKick = 0, rollKick = 0) {
  if (!opt.shake) return;
  const k = opt.soft ? .32 : 1;
  camFeel.shock = Math.min(1, camFeel.shock + mag * k);
  camFeel.shockP = clamp(camFeel.shockP + pitchKick * k, -.05, .05);
  camFeel.shockR = clamp(camFeel.shockR + rollKick * k, -.032, .032);
}
function setCamFov(tar, instant) {
  camFeel.fov = instant ? tar : camFeel.fov + (tar - camFeel.fov) * Math.min(1, dt * 8.5);
  if (instant || camFeel.sentW !== E.W || Math.abs(camFeel.fov - camFeel.sentFov) > .04) {
    camFeel.sentFov = camFeel.fov; camFeel.sentW = E.W;
    E.setFov(camFeel.fov);
  }
}
function updFeel(run = false) {
  const rawDYaw = vmPhys.hasPrev ? wrap(P.yaw - vmPhys.yaw0) : 0;
  const rawDPitch = vmPhys.hasPrev ? (P.pitch - vmPhys.pitch0) : 0;
  const jump = !vmPhys.hasPrev || Math.abs(rawDYaw) > 1.2 || Math.abs(rawDPitch) > 1.0;
  vmPhys.yaw0 = P.yaw; vmPhys.pitch0 = P.pitch; vmPhys.hasPrev = true;
  const dyaw = jump ? 0 : rawDYaw, dpitch = jump ? 0 : rawDPitch;
  const invDt = 1 / Math.max(.008, dt);
  const yawVel = clamp(dyaw * invDt, -6.5, 6.5), pitchVel = clamp(dpitch * invDt, -4.5, 4.5);
  const dread = clamp(G.near || 0, 0, 1), fatigue = clamp(1 - (P.st ?? 1), 0, 1);
  const str = G.sesi ? 0 : (P.strafe || 0);
  vmPhys.walkBlend += (clamp((P.v || 0) / 1.85, 0, 1.35) - vmPhys.walkBlend) * Math.min(1, dt * 8.5);
  vmPhys.sprintBlend += ((run && P.v > 2.2 ? 1 : 0) - vmPhys.sprintBlend) * Math.min(1, dt * 7);
  vmPhys.breathPh += dt * (1.35 + dread * 1.45 + fatigue * 1.15) * (G.cam > .5 ? .65 : 1);
  springStep(vmPhys.sx, clamp(-yawVel * .16 - str * .26, -1.1, 1.1), 13.0, .72, dt);
  springStep(vmPhys.sy, clamp(-pitchVel * .18, -1.0, 1.0), 13.5, .74, dt);
  springStep(vmPhys.sr, clamp(-yawVel * .13 - str * .32, -1.0, 1.0), 12.0, .70, dt);
  springStep(vmPhys.kick, 0, 24.0, .54, dt);
  if (opt.shake && !G.sesi) {
    camFeel.turnVel += (yawVel - camFeel.turnVel) * Math.min(1, dt * 11);
    const maxBank = G.cam > .5 ? .0105 : .0192;
    const tarRoll = clamp(-str * .0175 - clamp(camFeel.turnVel * .003, -.0085, .0085), -maxBank, maxBank);
    camFeel.roll += (tarRoll - camFeel.roll) * Math.min(1, dt * 9.5);
    springStep(camFeel.dip, 0, 15.0, .82, dt);
  } else {
    camFeel.turnVel = 0; camFeel.roll = 0; camFeel.dip.p = camFeel.dip.v = 0;
    if (!opt.shake) camFeel.shock = camFeel.shockP = camFeel.shockR = 0;
  }
  camFeel.shock *= Math.exp(-dt * 5.8); if (camFeel.shock < .002) camFeel.shock = 0;
  camFeel.shockP *= Math.exp(-dt * 7.5); camFeel.shockR *= Math.exp(-dt * 6.5);
  camFeel.shockPh += dt * 13.2; // 2.1 Hz (< 3 Hz)
  /* warna cahaya lingkungan pada bodi kamera Polaroid/SLR */
  const cur = room(), isDark = cur === 'Kamar gelap', isStudio = cur === 'Studio', isWait = cur === 'Ruang tunggu' && W.lamps[0].on;
  const sOn = !!(G.senter && !(G.mut && G.mut.gelap)), flB = clamp(G.flB || 0, 0, 1);
  let trR = isDark ? 226 : (isStudio || isWait) ? 218 : sOn ? 188 : 138;
  let trG = isDark ? 64 : (isStudio || isWait) ? 176 : sOn ? 178 : 148;
  let trB = isDark ? 48 : (isStudio || isWait) ? 114 : sOn ? 152 : 168;
  if (flB > .04) { trR += (255 - trR) * flB * .85; trG += (242 - trG) * flB * .85; trB += (210 - trB) * flB * .8; }
  const ck = Math.min(1, dt * 6);
  vmPhys.tintR += (trR - vmPhys.tintR) * ck;
  vmPhys.tintG += (trG - vmPhys.tintG) * ck;
  vmPhys.tintB += (trB - vmPhys.tintB) * ck;
}
let mk = null; function setMode(force) { const m = G.dead ? 2 : G.cam > .5 ? 1 : 0; if (m === mk && !force) return; mk = m; if (m === 1) { setCamFov(46, true); E.setAtt(1.5, .045); } else if (m === 2) { setCamFov(64, true); E.setAtt(1.2, .08); } else { setCamFov(74, true); E.setAtt(1, .27); } }
function vf() { const c = G && G.cam || 0; $('#lid').style.opacity = c <= 0 || c >= 1 ? 0 : 1 - Math.abs(c * 2 - 1); $('#vf').style.display = c > .5 ? 'block' : 'none'; $('#scot').style.opacity = c > .5 || !G || G.dead || G.end || mode === 'menu' ? 0 : 1; }
let hudS = '', flmS = ''; function hud() {
  vf(); $('#white').style.opacity = G.white < .02 ? 0 : G.white; const g = G.g, akar = document.documentElement;
  const tag = G.harian ? 'Harian' : (G.mut && (G.mut.lambat || G.mut.gelap || G.mut.satu) ? 'Tantangan' : '');
  const mx = maxNap(), cur = clamp(G.nap, 0, mx);
  const key = `${G.has ? cur + '/' + mx : ''}|${G.laid.length}|${tag}`;
  if (key !== hudS) {
    hudS = key;
    if (!G.has && !tag) $('#info').innerHTML = '';
    else {
      let pips = '';
      if (G.has) { for (let i = 0; i < mx; i++) pips += `<i class="npip${i < cur ? ' on' : ''}"></i>`; }
      const wav = G.has ? '<svg class="nwav" viewBox="0 0 36 14" aria-hidden="true"><path d="M1 8H9L12 3L16 12L20 5L23 8H35"/></svg>' : '';
      const kl = G.has ? `<span class="ntag">${G.laid.length}/5</span>` : '';
      const tg = tag ? `<span class="ntag">· ${tag}</span>` : '';
      $('#info').innerHTML = `${wav}${G.has ? `<span class="npips" aria-label="Napas ${cur} dari ${mx}">${pips}</span>` : ''}${kl}${tg}`;
    }
  }
  const open = !!(G.cam > .5 && g && g.open && inRing(g) && G.rl <= 0);
  akar.classList.toggle('kamera', !!(G.up && G.cam > .5));
  akar.classList.toggle('maut', open);
  akar.classList.toggle('mengisi', !!(G.cam > .5 && G.rl > 0));
  akar.classList.toggle('senter', !!(G.senter && !(G.mut && G.mut.gelap)));
  if (G.cam <= .5) return;
  const k = 1.75 - G.chg * .75, r = $('#ring'), led = $('#led'), vfEl = $('#vf'), rlb = $('#rlb'), flm = $('#flm');
  const ready = G.rl <= 0 && G[G.ft] > 0;
  r.style.transform = `scale(${k.toFixed(2)})`; r.className = open ? 'm' : G.chg > .97 ? 'f' : ''; r.style.opacity = G.rl > 0 ? .15 : 1;
  if (vfEl) { vfEl.classList.toggle('ready', ready && !open); vfEl.classList.toggle('maut', open); }
  if (rlb) rlb.classList.toggle('ok', ready);
  if (flm) flm.classList.toggle('ok', ready);
  if (led) led.className = open ? 'm' : ready ? (opt.soft ? 'ok soft' : 'ok') : '';
  $('#ndl').style.transform = `rotate(${(-58 + G.needle * 116).toFixed(0)}deg)`;
  const fs = (G.ft === 'film' ? 'BIASA · ' : 'PERAK · ') + G[G.ft];
  if (fs !== flmS) { flmS = fs; $('#flm').innerHTML = '<svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true"><rect x="1" y="1" width="12" height="10" rx="1"/><line x1="4" y1="1" x2="4" y2="11"/><line x1="10" y1="1" x2="10" y2="11"/></svg>' + fs; }
  $('#rl').style.width = (G.rl > 0 ? 100 - G.rl / G.rlm * 100 : 100).toFixed(0) + '%';
}
/* bayangan: samar di kaki, dan memanjang ke dinding saat kilat menyala (di GPU sudah dihitung langsung oleh peta bayangan) */
function bayangan(x, z, h, r) { E.shadow({ x, y: 3, z }, x, z, .42, h, .5, .45); if (G.jp && !(typeof Sinar !== 'undefined' && Sinar.hidup)) E.shadow({ x: P.x - Math.cos(P.yaw) * .4, y: 1.95, z: P.z - Math.sin(P.yaw) * .4 }, x, z, r + .06, h + .15, .75, 11); }
/* warna tiap ruang: pengembang merah, dapur hangat, kamar anak dingin */
const RONA = [[1, 1, 1], [1.7, .28, .18], [.8, 1.05, 1.2], [1.25, .9, .6], [1.15, .86, .95], [.86, .97, 1.12]];
E.palAt = (x, z) => { const r = Geo.inRoom(x, z); return r ? r.pal : 0; }; const memo = {};
const rona = (id, l, a) => memo[id] = memo[id] || RONA.map(t => ({ lamp: l.map((v, i) => v * t[i]), amb: a.map((v, i) => v * (.55 + .45 * t[i])) }));
/* lampu titik berwarna dinamis di ruang dunia (maks 4): pantulan kilat kamera, lampu merah kamar gelap, lampu studio & meja */
function buildPtLights(vis) {
  const L = [], hasR = n => vis.some(r => r.n === n), cur = room();
  if (G.flB > .02 && G.flPos) {
    const k = G.flB * G.flB * (opt.soft ? .52 : 1.15);
    L.push([G.flPos[0], G.flPos[1], G.flPos[2], 2.45 * k, 2.08 * k, 1.48 * k, 7.2, 1]);
  }
  if (hasR('Kamar gelap')) {
    const p = .94 + .06 * Math.sin(now * 1.35);
    L.push([-6.4, 2.15, -11.0, 2.35 * p, .16 * p, .10 * p, 5.8, 1]);
    if (cur === 'Kamar gelap' && L.length < 4) L.push([-6.4, 1.26, -13.1, 1.45 * p, .14 * p, .09 * p, 3.8, .92]);
  }
  if (hasR('Studio') && L.length < 4) {
    const flk = clamp(.92 + .05 * Math.sin(now * 2.1) + .03 * Math.sin(now * 4.7) - G.near * .18, .65, 1.04);
    L.push([-7.4, 2.35, 1.15, 1.45 * flk, .96 * flk, .48 * flk, 6.6, .95]);
  }
  if (hasR('Ruang tunggu') && W.lamps[0].on && L.length < 4) {
    const df = .95 + .05 * Math.sin(now * 1.8);
    L.push([-2.2, 1.34, 8.8, 1.42 * df, .92 * df, .44 * df, 4.8, .9]);
  }
  return L;
}
function render() {
  setMode(); const q = G.dead, b = opt.shake ? 1 : 0, look = G.cam > .5 && !q;
  const dipY = b && !G.sesi ? clamp(camFeel.dip.p, -.032, .012) : 0;
  const shockOsc = b ? Math.sin(camFeel.shockPh) * camFeel.shock : 0;
  if (!q && mode === 'play') {
    const tarFov = look
      ? 46 - (G.chg || 0) * 3.2 + (G.rec || 0) * 2.2
      : 74 + vmPhys.sprintBlend * 5.0 - (G.near || 0) * 3.0 - (G.cam || 0) * 11;
    setCamFov(tarFov, false);
  }
  cam.x = P.x; cam.z = P.z;
  cam.y = P.y0 = (G.sesi ? 1.14 : 1.58) + (Math.sin(P.bob * 8) * .018 * vmPhys.walkBlend + Math.sin(vmPhys.breathPh) * .0055 + dipY) * b;
  cam.yaw = P.yaw + (look ? Math.sin(now * .9) * .006 * b : 0) + shockOsc * .007 * b;
  cam.pitch = P.pitch + (look ? Math.sin(now * 1.23) * .005 * b : 0) + ((G.rec || 0) * .035 + camFeel.shockP + shockOsc * .005) * b;
  cam.roll = b ? (camFeel.roll + camFeel.shockR + shockOsc * .016 + (G.hurt > 0 ? Math.sin(G.hurt * 9) * .036 * G.hurt : 0)) : 0;
  let fade = 1, bk = G.fake === 'punggung'; if (bk) { let d = 2.6; while (d > .7 && !(free(-d))) d -= .2; const p = ahead(-d); cam.x = p[0]; cam.z = p[1]; cam.y = 1.75; cam.pitch = -.05; }
  if (q) { const s = (opt.soft ? .2 : 1) * b; cam.roll = Math.sin(q.t * 29) * .03 * s; if (q.k === 'sum') { cam.y = Math.max(.42, 1.58 - q.t * 1.5); cam.pitch = -.1; } fade = q.t > 2.05 ? clamp((3.05 - q.t) / .3, 0, 1) : 1; }
  E.begin(); const half = Math.atan(E.W / E.H * Math.tan(camFeel.fov * Math.PI / 360)) + Math.abs(cam.pitch) * .7 + .05, vis = Geo.visible(cam.x, cam.z, cam.yaw, half); for (const r of vis) E.draw(r.m); const la = (x, z, y = 1) => E.lampAt(x, y, z, W.lamps, Geo.wallBlocked), inV = (x, z) => vis.some(r => x > r.x0 - .2 && x < r.x1 + .2 && z > r.z0 - .2 && z < r.z1 + .2), far = look || q ? 30 : 7, nr = (x, z) => dist(x, z, P.x, P.z) < far && inV(x, z);
  for (const d of W.doors) if (d.leaf) { if (!nr(d.x, d.z)) continue; const o = d.sw * 1.75, L = d.ax === 'x'; E.draw(d.chain ? D.leafX : D.leaf, { x: L ? d.x - d.w / 2 : d.x, z: L ? d.z : d.z - d.w / 2, ry: (L ? 0 : -Math.PI / 2) - o * (d.id === 'belakang' || d.id === 'anak' ? -1 : 1), lamp: la(d.x + (P.x > d.x ? .3 : -.3), d.z + (P.z > d.z ? .3 : -.3)) }); }
  W.lamps.forEach((l, i) => { if (!nr(l.x, l.z)) return; if (!i) { if (l.on) E.draw(D.desk, { x: -2.2, y: .82, z: 8.8, lamp: 60, tanpaBayang: true }); } else E.draw(l.red ? D.bulbR : D.bulb, { x: l.x, y: l.y, z: l.z, lamp: 50, tanpaBayang: true }); });
  for (const p of W.pics) if (nr(p.x + Math.sin(p.a) * .1, p.z + Math.cos(p.a) * .1)) E.draw((G.eyes || G.did.includes('mata') ? D.picX : D.pic)[p.i], { x: p.x + Math.sin(p.a) * .02, y: p.fall ? .02 : p.y, z: p.z + Math.cos(p.a) * .02, s: p.w, ry: p.a, lamp: la(p.x + Math.sin(p.a) * .2, p.z + Math.cos(p.a) * .2), tanpaBayang: !p.fall, warp: p.fall ? (x, y, z) => [x, y * .97, z + .25 - y * .22] : null });
  if (nr(-2.2, 5.2)) E.draw(D.group, { x: -2.2, y: 1.3, z: 5.1, lamp: 34, tanpaBayang: true }); if (!G.has && nr(-1.4, 8.8)) { E.draw(D.camera, { x: -1.4, y: .82, z: 8.75, ry: .4, lamp: 90 }); E.draw(D.letter, { x: -1, y: .82, z: 8.9, ry: .3, tanpaBayang: true }); }
  if (G.has) { for (const i of ITEMS) if (!G.took.includes(i.id) && nr(i.x, i.z)) E.draw(i.k === 'film' ? D.film : i.k === 'perak' ? D.filmP : D.flower, { x: i.x, y: i.y, z: i.z, ry: 1 }); for (const k of ORDER) { const p = World.KLISE[k]; if (!G.klise.includes(k) && ready(k) && nr(p[0], p[2])) E.draw(D.klise, { x: p[0], y: p[1], z: p[2], ry: Math.atan2(P.x - p[0], P.z - p[2]) }); } }
  if (G.laid.length === 5 && nr(-6.4, -13.3)) E.draw(D.klise, { x: -6.4, y: .93, z: -13.3 }); if (look) for (const j of World.JEJAK) if (canTrace(j) && nr(j.x + Math.sin(j.a) * .2, j.z + Math.cos(j.a) * .2)) E.draw(D.jejak[j.id], { x: j.x, y: j.y, z: j.z, ry: j.a, tanpaBayang: true, alpha: G.jejak.includes(j.id) ? .4 : .8 + Math.sin(now * 2) * .15 });
  if (look) { const g = G.g; if (g && g.a > .05) { const an = g.st === 'ancang' ? clamp(g.t * 1.4, 0, 1) : g.st === 'terkam' ? 1 : .08, l = g.st === 'sakit' ? 40 : 16, bo = bodies(g); bo.forEach((p, i) => sosok(g.k, p[0], p[1], Math.atan2(P.x - p[0], P.z - p[1]), { a: g.a * (dist(p[0], p[1], P.x, P.z) < 3.4 ? 1 : .88), lamp: l, arm: an * (g.k === 'darsa' ? .6 : 1), lean: g.st === 'terkam' ? .3 : g.st === 'ancang' ? .1 : 0, tilt: Math.sin(g.w * 1.7 + i) * .12 + (g.st === 'ancang' ? .35 * (i ? -1 : 1) : 0), veil: g.k === 'ratih' && g.hp > 60 && g.st !== 'terkam', crawl: g.burst > 0 || g.st === 'terkam' ? 1 : 0, lit: g.k === 'darsa' && g.open, larut: g.st === 'mati' && !g.damai ? clamp(g.t / 2.3, 0, 1) : 0, y: g.st === 'mati' && g.damai ? g.t * .22 : 0, nod: g.k === 'sum' ? -.25 : g.st === 'mati' && g.damai ? Math.min(.6, g.t * .5) : 0 }));
      if (g.st !== 'mati' && g.k !== 'sum') bo.forEach(p => bayangan(p[0], p[1], KIND[g.k].hh, .17 + .03 * (g.k === 'darsa'))); }
    if (G.sesi) keluarga();
    for (const a of G.ap) if (a.k === 'sosok') sosok(a.w, a.x, a.z, Math.atan2(P.x - a.x, P.z - a.z), { a: a.close ? 1 : .8, lamp: 15, arm: a.arm || 0, y: a.y || 0, tilt: .25, lean: a.close ? .12 : 0 }); if (Array.isArray(G.fake)) sosok('bayang', G.fake[0], G.fake[1], Math.atan2(P.x - G.fake[0], P.z - G.fake[1]), { a: .95, lamp: 26, tilt: .4 }); if (bk) { sosok('bayang', P.x, P.z, Math.PI - P.yaw, { a: 1, lamp: 20 }); const p = ahead(1.1); sosok('lastri', p[0], p[1], -P.yaw, { a: .9, lamp: 20 }); } }
  if (q) deathScene(q); const n = G.near, kl = G.kl > 0 ? G.kl * G.kl * (opt.soft ? .35 : 1) : 0, ss = G.sisa * (opt.soft ? .5 : 1), tr = G.tear * (opt.soft ? .45 : 1), ptLights = buildPtLights(vis), senterOn = !!(G.senter && !(G.mut && G.mut.gelap));
  E.resolve(look ? { flash: G.mut && G.mut.gelap ? 1.25 : 1.75, flashRGB: [1, .95, .82], amb: [.2, .19, .17], pal: rona('k', [1.7, 1.35, .9], [.2, .19, .17]), kilat: G.jp ? .16 : kl, sisa: ss, lampRGB: [1.7, 1.35, .9], fog: [9, 8, 6], grain: 10 + n * 12, mx: P.mx * .5, my: P.my * .5, gray: room() === 'Kamar gelap' ? .3 : .66, tint: [1.12, .98, .74], vig: .85, tear: tr, ao: .48, vol: G.jp ? .4 : .3, jp: G.jp, ptLights } : { flash: q ? 1 : (senterOn ? .78 * G.fl : .05), flashRGB: [.92, .93, .88], amb: q ? [.12, .11, .1] : [.13, .14, .15], lampRGB: q ? [1.15, .8, .45] : [2.2, 1.6, .95], pal: q ? RONA.map(() => ({})) : rona('m', [2.2, 1.6, .95], [.13, .14, .15]), kilat: kl, sisa: q ? 0 : ss, fog: q ? [4, 3, 3] : [16, 17, 19], grain: 9 + n * 14, mx: P.mx, my: P.my, gray: q ? .25 : room() === 'Kamar gelap' ? .2 : .45, tint: q ? [1.1, .86, .78] : null, vig: q ? .7 : 0, fade, tear: tr, ao: .46, vol: q ? .2 : (senterOn ? .16 : .14), ptLights });
}

/* ---------- kamera di tangan (#vm) + debu melayang kamar gelap & studio ---------- */
const DUST = Array.from({ length: 28 }, () => ({ x: Math.random(), y: Math.random(), vx: R(-.014, .014), vy: R(-.022, -.005), r: R(.8, 2.2), p: R(0, 6.28), a: R(.18, .55) }));
let vmCv = null, vmG = null, vmW = 0, vmH = 0, vmYaw = 0;
function renderVM() {
  vmCv = vmCv || $('#vm'); if (!vmCv) return;
  const aktif = mode === 'play' && G && !G.dead && !G.end && G.cam <= .5;
  if (!aktif) { if (vmCv.style.display !== 'none') vmCv.style.display = 'none'; return; }
  if (vmCv.style.display !== 'block') vmCv.style.display = 'block';
  const cw = vmCv.clientWidth || innerWidth, ch = vmCv.clientHeight || innerHeight;
  const nw = Math.max(240, Math.min(640, Math.round(cw * .68))), nh = Math.max(140, Math.round(nw * ch / Math.max(1, cw)));
  if (nw !== vmW || nh !== vmH) { vmW = vmCv.width = nw; vmH = vmCv.height = nh; }
  vmG = vmG || vmCv.getContext('2d'); const g = vmG; g.clearRect(0, 0, nw, nh);

  /* partikel debu kamar gelap / studio menangkap lampu merah, lampu studio, atau sorot senter */
  const cur = room(), isDark = cur === 'Kamar gelap', isStudio = cur === 'Studio', sOn = !!(G.senter && !(G.mut && G.mut.gelap));
  const dyaw = wrap(P.yaw - vmYaw); vmYaw = P.yaw;
  const flGlow = (G.flB || 0) * .55, baseBoost = isDark ? .95 : isStudio ? .8 : sOn ? .65 : .22;
  for (const m of DUST) {
    m.x = (m.x + (m.vx + Math.sin(now * .7 + m.p) * .006) * dt - dyaw * .22 + 1) % 1;
    m.y = (m.y + m.vy * dt + 1) % 1;
    const dx = m.x - .5, dy = m.y - .5, dCen = Math.hypot(dx, dy);
    const cone = sOn ? clamp(1 - dCen * 1.45, 0, 1) * .55 : 0;
    const alpha = clamp(m.a * (baseBoost + cone + flGlow) * (.65 + .35 * Math.sin(now * 2.1 + m.p)), 0, .75);
    if (alpha < .03) continue;
    g.fillStyle = isDark ? `rgba(242,74,56,${alpha.toFixed(3)})` : isStudio ? `rgba(240,214,154,${alpha.toFixed(3)})` : `rgba(218,210,190,${alpha.toFixed(3)})`;
    g.beginPath(); g.arc(m.x * nw, m.y * nh, m.r * (nw / 480), 0, 6.283); g.fill();
  }

  /* kamera tua (twin-lens / SLR kayu & kuningan) di kanan bawah, terangkat halus menuju jendela bidik */
  if (!G.has) return;
  const u = clamp(G.cam * 2, 0, 1), e = u * u * (3 - 2 * u), sh = opt.shake ? 1 : 0;
  const swMul = opt.shake ? 1 : .2, brMul = opt.shake ? 1 : .25, kickMul = opt.shake ? 1 : .45;
  const wb = vmPhys.walkBlend * sh * (1 - e), sp = vmPhys.sprintBlend;
  const bobX = Math.sin(P.bob * 4) * (8 + sp * 4.5) * wb;
  const bobY = (-Math.cos(P.bob * 8 - .35) * .5 + .5) * (7.5 + sp * 4.5) * wb;
  const fatigue = clamp(1 - (P.st ?? 1), 0, 1);
  const brAmp = (2.2 + (G.near || 0) * 2.1 + fatigue * 1.9) * brMul * (1 - e * .6);
  const brX = Math.cos(vmPhys.breathPh * .5) * brAmp * .42, brY = Math.sin(vmPhys.breathPh) * brAmp;
  const trem = G.near > .08 && sh ? G.near * 4.0 * (opt.soft ? .4 : 1) : 0;
  const tx = trem ? (Math.sin(now * 41) * .6 + Math.cos(now * 29) * .4) * trem : 0;
  const ty = trem ? (Math.cos(now * 37) * .6 + Math.sin(now * 23) * .4) * trem : 0;
  const swX = vmPhys.sx.p * 26 * swMul * (1 - e * .55), swY = vmPhys.sy.p * 20 * swMul * (1 - e * .55);
  const kickY = vmPhys.kick.p * 14 * kickMul;
  const cx = lerp(nw * .77, nw * .50, e) + bobX + brX + swX + tx - sp * 7 * sh * (1 - e);
  const cy = lerp(nh * .89, nh * .58, e) + bobY + brY + swY + ty + kickY + sp * 9 * sh * (1 - e);
  const sc = (Math.min(nw, nh) / 360) * lerp(1, 1.46, e);
  const rot = lerp(-.09, 0, e) + vmPhys.sr.p * .13 * swMul * (1 - e * .6) + Math.sin(P.bob * 4) * .02 * wb + vmPhys.kick.p * .045 * kickMul;

  g.save();
  g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc);
  g.globalAlpha = clamp(1 - Math.max(0, (u - .82) / .18) * .55, .35, 1);

  const tR = clamp(Math.round(vmPhys.tintR), 50, 255), tG = clamp(Math.round(vmPhys.tintG), 42, 245), tB = clamp(Math.round(vmPhys.tintB), 38, 225);
  const rimCol = `rgb(${tR},${tG},${tB})`;
  const dim = clamp((tR * .35 + tG * .45 + tB * .2) / 185, .52, 1.15);
  const mixC = (r, gg, b) => `rgb(${clamp(Math.round(r * (0.62 + 0.38 * tR / 185)), 0, 255)},${clamp(Math.round(gg * (0.62 + 0.38 * tG / 175)), 0, 255)},${clamp(Math.round(b * (0.62 + 0.38 * tB / 155)), 0, 255)})`;

  /* tali kulit & siluet tangan kanan kiri */
  g.fillStyle = '#0e0b09';
  g.beginPath(); g.ellipse(-66, 36, 26, 38, .35, 0, 6.283); g.ellipse(66, 34, 26, 38, -.32, 0, 6.283); g.fill();
  g.strokeStyle = '#1b1410'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-58, -14); g.quadraticCurveTo(-82, 24, -76, 68); g.moveTo(58, -14); g.quadraticCurveTo(84, 26, 78, 68); g.stroke();

  /* bodi kotak kayu mahoni & kulit hitam kamera tua */
  const bw = 114, bh = 98, bx = -bw / 2, by = -bh / 2;
  g.fillStyle = mixC(34 * dim, 24 * dim, 18 * dim);
  g.fillRect(bx, by, bw, bh);
  g.fillStyle = mixC(20 * dim, 17 * dim, 16 * dim);
  g.fillRect(bx + 7, by + 10, bw - 14, bh - 18);
  g.strokeStyle = rimCol; g.lineWidth = 1.6; g.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);

  /* pelat sudut kuningan & tuas gulung film kanan */
  g.fillStyle = mixC(154 * dim, 122 * dim, 64 * dim);
  for (const [qx, qy] of [[bx, by], [bx + bw - 10, by], [bx, by + bh - 10], [bx + bw - 10, by + bh - 10]]) g.fillRect(qx, qy, 10, 10);
  g.fillStyle = G.ft === 'perak' ? '#cfd7dc' : '#c69e52';
  g.fillRect(bx + bw, by + 14, 11, 24);
  g.fillRect(bx + bw - 26, by - 11, 18, 11);

  /* tudung bidik atas (SLR / TLR hood) */
  g.fillStyle = mixC(24 * dim, 20 * dim, 18 * dim);
  g.beginPath(); g.moveTo(-34, by); g.lineTo(-24, by - 26); g.lineTo(24, by - 26); g.lineTo(34, by); g.closePath(); g.fill();
  g.strokeStyle = rimCol; g.lineWidth = 1.2; g.stroke();
  /* jendela bidik kaca kecil di tudung atas */
  g.fillStyle = isDark ? '#3a1414' : '#222b2e'; g.fillRect(-13, by - 19, 26, 12);
  g.fillStyle = `rgba(${tR},${tG},${tB},.28)`; g.fillRect(-11, by - 17, 9, 3);

  /* reflektor lampu kilat di kiri atas */
  g.save(); g.translate(-42, by - 18);
  g.fillStyle = `rgb(${Math.round(130 * dim)},${Math.round(126 * dim)},${Math.round(112 * dim)})`;
  g.beginPath(); g.arc(0, 0, 17, 0, 6.283); g.fill();
  g.fillStyle = G.flB > .05 ? `rgba(255,244,210,${(.55 + G.flB * .45).toFixed(2)})` : `rgb(${Math.round(185 * dim)},${Math.round(178 * dim)},${Math.round(158 * dim)})`;
  g.beginPath(); g.arc(0, 0, 12, 0, 6.283); g.fill();
  g.fillStyle = '#fff5dc'; g.beginPath(); g.arc(0, 0, 4.5, 0, 6.283); g.fill();
  g.restore();

  /* dua lensa bertumpuk (twin-lens viewing + taking lens berlapis kuningan) */
  const drawLens = (ly, rad) => {
    g.fillStyle = `rgb(${Math.round(138 * dim)},${Math.round(110 * dim)},${Math.round(58 * dim)})`;
    g.beginPath(); g.arc(0, ly, rad + 4.5, 0, 6.283); g.fill();
    g.fillStyle = '#14110f';
    g.beginPath(); g.arc(0, ly, rad + 1.5, 0, 6.283); g.fill();
    const lg = g.createRadialGradient(-rad * .3, ly - rad * .3, 1, 0, ly, rad);
    lg.addColorStop(0, isDark ? '#702828' : '#4a6670');
    lg.addColorStop(.55, '#12181c');
    lg.addColorStop(1, '#040507');
    g.fillStyle = lg; g.beginPath(); g.arc(0, ly, rad - 1, 0, 6.283); g.fill();
    g.fillStyle = isDark ? 'rgba(255,140,120,.38)' : 'rgba(220,240,248,.34)';
    g.beginPath(); g.ellipse(-rad * .32, ly - rad * .32, rad * .24, rad * .13, -.6, 0, 6.283); g.fill();
  };
  drawLens(-20, 13);
  drawLens(18, 22);

  /* lampu indikator kesiapan kapasitor kecil */
  const siap = G.rl <= 0 && (G.film + G.perak > 0);
  g.fillStyle = G.near > .55 ? '#e63922' : siap ? '#f2c976' : '#473c2d';
  g.beginPath(); g.arc(38, by + 13, 3.3, 0, 6.283); g.fill();
  if (siap || G.near > .55) {
    g.fillStyle = G.near > .55 ? 'rgba(230,57,34,.35)' : 'rgba(242,201,118,.32)';
    g.beginPath(); g.arc(38, by + 13, 7.5, 0, 6.283); g.fill();
  }
  g.restore();
}

/* ---------- petunjuk awal 1 menit pertama (otomatis hilang setelah dilakukan) ---------- */
function updOb() {
  const el = $('#ob'); if (!el) return;
  if (!G || !G.ob || G.ob.done || mode !== 'play' || G.dead || G.end || G.sesi) {
    if (el.style.opacity !== '0') el.style.opacity = 0;
    return;
  }
  const o = G.ob; o.t += dt;
  if (G.cam > .7) o.kamera = true;
  if ((o.senter && o.kamera && o.potret) || o.t >= 60) {
    o.done = true; store.set('ob', true); el.style.opacity = 0; return;
  }
  let txt = '';
  if (!o.senter) txt = alat === 'sentuh' ? 'Senter' : 'F · Senter';
  else if (G.has && !o.kamera) txt = alat === 'sentuh' ? 'Kamera · Bidik' : 'Klik Kanan · Kamera';
  else if (G.has && !o.potret) txt = alat === 'sentuh' ? 'Foto · Potret' : 'Klik Kiri · Potret';
  if (txt !== o.last) { o.last = txt; el.textContent = txt; }
  el.style.opacity = txt ? 1 : 0;
}
function deathScene(q) {
  const f = d => ahead(d), t = q.t, ry = -P.yaw, j = (opt.soft ? .003 : .012) * (opt.shake ? 1 : .15), jit = () => R(-j, j);
  if (q.k === 'ratih') { const [x, z] = f(1.05 - Math.min(.42, Math.max(0, t - .6) * .5)); sosok('ratih', x + jit(), z + jit(), ry, { a: 1, lamp: 26, arm: 1, veil: t < .7, y: -.12, tilt: .1 + t * .14 }); }
  else if (q.k === 'kembar') { for (const s of [-1, 1]) { const p = ahead(.95 - Math.min(.25, t * .2), s * (.75 - Math.min(.42, t * .35))); sosok('kembar', p[0] + jit(), p[1] + jit(), ry - s * .3, { a: 1, lamp: 26, arm: .9, y: .5, tilt: s * (.2 + t * .25) }); } }
  else if (q.k === 'lastri') { const [x, z] = f(.72 - Math.min(.16, t * .12)); E.draw(D.hLastri, { x: x + jit(), y: cam.y + .5 - Math.min(.52, Math.max(0, t - .4) * 1.1), z: z + jit(), ry, lamp: 30, warp: (a, b, c) => [-a, -b, c] }); }
  else if (q.k === 'sum') { const [x, z] = f(1.25 - Math.min(.45, t * .4)); sosok('sum', x + jit(), z + jit(), ry, { a: 1, lamp: 26, crawl: 1, nod: -.15, y: -.02, tilt: t * .2 }); }
  else if (q.k === 'darsa') { const [x, z] = f(1.3 - Math.min(.4, t * .25)); sosok('darsa', x, z, ry, { a: 1, lamp: 22, arm: .75, y: -.2, lit: t > 1.2 }); }
  else { const [x, z] = f(1.15 - Math.min(.5, Math.max(0, t - .3) * .6)); sosok('bayang', x + jit(), z + jit(), ry, { a: 1, lamp: 24, arm: 1.05, y: -.1, tilt: -.2 - t * .1 }); }
}

/* ---------- sesi foto terakhir: duduk, turunkan kamera, menghadap lensa, dan jangan bergerak sampai kilatnya lewat ---------- */
const LENSA = [-4, 3.6], KURSI = [-7.4, 1], hadap = () => Math.atan2(LENSA[0] - KURSI[0], -(LENSA[1] - KURSI[1]));
function duduk() {
  P.x = KURSI[0]; P.z = KURSI[1]; P.yaw = hadap(); P.pitch = 0; G.up = G.tog = false; G.nap = Math.min(maxNap(), Math.max(G.mut && G.mut.satu ? 1 : 2, G.nap)); G.sesi = { t: 0, n: 0, perlu: G.damai.includes('darsa') ? 2 : 3, ulang: 0, kap: R(6.4, 7.4), gg: 0 }; G.ap = []; Snd.fx.creak(); amb.rain.set(.02, 1); amb.wind.set(0, 1); amb.drone.set(.35, 2);
  say(`“Bagus, ${G.nama}. Lihat ke sini. Jangan bergerak.”`, 3.4); Snd.rekam('jangan_gerak', src(LENSA[0], LENSA[1], { ref: 2.6, send: .5 }, 5), .95); after(3.5, () => { if (G.sesi) say('Kamera diturunkan. Diam di hitungan satu, sampai kilatnya lewat.', 4); });
}
const GODA = [() => { const p = ahead(-.5, .4); fx.rasp(src(p[0], p[1], { ref: .7 }, 3, 1.3), 1.1); cue('napas di telinga kananmu'); }, () => { fx.laugh(src(-9, -1, { ref: 1.4 }), 500, 9); cue('tawa anak kecil di belakangmu', -9, -1); }, () => { fx.snip(src(-7.7, .3, { ref: .9 }), 3); cue('gunting, dekat rambutmu', -7.7, .3); }, () => { fx.drag(src(-6.6, .6, { ref: 1 })); cue('sesuatu menyentuh kaki kursi', -6.6, .6); }, () => { Snd.voice(G.nama, 230, src(-1.6, .2, { ref: 1.4, send: .8 }), { step: .26, g: .7 }); cue(`suara Ibu memanggil ${G.nama}`, -1.6, .2); }];
function sesi() {
  const s = G.sesi, p = s.t; G.up = !!keys.Zoom || G.tog; G.cam = clamp(G.cam + (G.up ? dt : -dt) * 4.2, 0, 1); const y0 = P.yaw, q0 = P.pitch; walkInput(0, 0); P.x = KURSI[0]; P.z = KURSI[1]; P.v = 0; s.t += dt; const lewat = t => p < t && s.t >= t, ty = Math.abs(wrap(P.yaw - (s.y ?? y0))) + Math.abs(P.pitch - (s.p ?? q0)), jalan = keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD;
  if (lewat(2) && s.n + s.ulang > 0 || lewat(4.1) && !s.n && !s.ulang) { GODA[s.gg++ % GODA.length](); } const o = s.n || s.ulang ? 0 : 3.2;
  const hit = (t, kata, f) => { if (lewat(t + o)) { const sh = src(LENSA[0], LENSA[1], { ref: 2.6, send: .5 }, 3); if (!Snd.rekam(kata.toLowerCase(), sh, 1)) Snd.voice(kata, 105, sh, { step: .2, g: .9 }); say(`“${kata}.”`, 1.1); if (f) f(); } };
  hit(3.4, 'Tiga'); hit(4.4, 'Dua'); hit(5.4, 'Satu', () => { s.y = P.yaw; s.p = P.pitch; s.gerak = 0; fx.sizzle(src(LENSA[0], LENSA[1], { ref: 2.4 }), s.kap - 5.4); cue('bubuk kilat mendesis', LENSA[0], LENSA[1], 1.4); });
  if (s.t > 5.75 + o && s.y !== undefined && (ty > .1 || jalan)) s.gerak = 1; s.lit = s.t > 5.4 + o;
  if (s.t > s.kap + o) {
    const lihat = G.cam > .4, salah = Math.abs(wrap(P.yaw - hadap())) > .6; white(1); flashBounce(LENSA[0], 1.45, LENSA[1], .95); fx.shutter(); addShock(.45, -.016, .012); Kendali.rumble(.5, .45, 95); G.kl = .6; E.rekam(); G.sisa = 1; const kena = s.gerak || lihat; s.t = 0; s.y = undefined; s.kap = R(6.2, 7.6); s.ulang++;
    if (kena) { say(lihat ? 'Matamu bertemu matanya lewat lensa.' : 'Kamu bergerak. Fotonya kabur.', 3); G.inv = 0; touch('darsa'); if (G.dead) { G.sesi = null; render(); hud(); renderVM(); return; } }
    else if (salah) say('Fotonya kosong. Wajahmu harus menghadap lensa.', 3); else { s.n++; s.ulang = 0; if (s.n < s.perlu) { if (s.perlu - s.n === 1) Snd.rekam('satu_lagi', src(LENSA[0], LENSA[1], { ref: 2.6, send: .5 }, 3), .95); say(s.perlu - s.n === 1 ? '“Satu lagi.”' : '“Bagus. Dua lagi.”', 2.4); } }
    if (s.n >= s.perlu) { G.sesi = null; G.tog = false; P.x = -7.4; P.z = 1.9; for (let i = 0; i < 8 && !Geo.free(P.x, P.z); i++) P.z += .15; G.final = 2; Snd.gong(98, .25, true); amb.drone.set(.1, 3); unlock('gelap'); saveGame(); store.set('pilih', store.get('save', null)); say('Bunyi tripod dilipat. Lalu tidak ada apa-apa lagi.', 4); after(5, () => say(goal(), 6)); G.scT = 30; }
  }
  Sutradara.tick(.55); G.near = s.lit ? .7 : .35; amb.fear.set(s.lit ? .4 : .1, .3); G.hb -= dt; if (G.hb < 0) { G.hb = s.lit ? .6 : 1; Snd.fx.heart(.35); if (s.lit) Kendali.rumble(.2, .38, 85); } updFeel(false); Snd.listen({ x: P.x, y: 1.2, z: P.z, yaw: P.yaw }); prompt(''); hud(); render(); renderVM();
}
/* yang berdiri di sekitar kursi: hanya tampak kalau kameranya diangkat */
function keluarga() { const s = G.sesi, h = (x, z) => Math.atan2(P.x - x, P.z - z); sosok('darsa', -3.5, 4.05, h(-3.5, 4.05), { a: 1, lamp: 26, arm: .5, lit: s.lit }); [['ratih', -8.6, .1], ['lastri', -6.3, -.5], ['sum', -8.9, 1.7], ['kembar', -7.6, -.6]].forEach(([k, x, z], i) => sosok(k, x, z, h(x, z), { a: G.damai.includes(k) ? .55 : .95, lamp: 18, tilt: Math.sin(now + i) * .1, nod: G.damai.includes(k) ? .4 : 0 })); }

/* ---------- putaran ---------- */
H.frame = () => {
  if (mode === 'menu') {
    if (opt.shake) {
      P.yaw = -1.05 + Math.sin(now * .13) * .1;
      P.pitch = -.04 + Math.sin(now * .09) * .012;
    } else {
      P.yaw = -1.05; P.pitch = -.04;
    }
    P.y0 = 1.58; G.cam = 1; const k = now % 11; G.ap = k > 6 ? [{ k: 'sosok', w: 'ratih', x: -7.4, z: .55, y: -.38, t: 1 }] : []; render(); return;
  }
  G.time += dt; G.tear = Math.max(0, G.tear - dt * 1.5); G.white = Math.max(0, G.white - dt * 1.9); G.hurt = Math.max(0, G.hurt - dt); G.inv = Math.max(0, G.inv - dt);
  G.kl = Math.max(0, G.kl - dt * 1.5); G.flB = Math.max(0, (G.flB || 0) - dt * 1.55); G.sisa = Math.max(0, G.sisa - dt / 2.4); G.rec = Math.max(0, (G.rec || 0) - dt * 4.5);
  if (G.dead) { G.dead.t += dt; if (G.dead.t > 2.05 && !G.dead.cetak) { G.dead.cetak = 1; G.dead.t = 2.05; G.up = false; const c = G.cam; render(); print(`Cetakan ${G.deaths} dari ${dif().max}`, { spirit: true, ghost: KIND[G.dead.k] ? KIND[G.dead.k].n : 'Studio', score: 25 }); G.cam = c; white(.7); fx.shutter(); } if (G.dead.t < .7) G.tear = Math.max(G.tear, opt.soft ? .06 : .35); render(); hud(); renderVM(); if (G.dead.t > 3.05) wake(); return; }
  const w0 = G.up; if (G.sesi) return sesi(); G.up = G.has && (!!keys.Zoom || G.tog); if (G.up !== w0) { fx.up(G.up); vmPhys.kick.v += G.up ? -9 : 8; Kendali.rumble(.12, .05, 30); if (!G.up) G.lastDown = now; } if (G.up && G.lastDown === undefined) G.lastDown = now - 99; G.cam = clamp(G.cam + (G.up ? dt : -dt) * 4.2, 0, 1);
  const ox = P.x, oz = P.z, run = (keys.ShiftLeft || keys.ShiftRight) && !G.up && P.st > .05, l = walkInput(G.up ? .95 : 1.85, run ? 3.2 : 0); P.st = clamp(P.st + (run && l ? -dt / 5 : dt / 6), 0, 1); if (P.st <= .05) keys.ShiftLeft = keys.ShiftRight = false; Geo.collide(P); const m = dist(ox, oz, P.x, P.z); P.v = m / dt; P.bob += m; P.step += m; if (P.step > (run ? 1.05 : .72)) { P.step = 0; const r = Geo.inRoom(P.x, P.z); Snd.fx.step(run, r && r.floor === Art.T.plank); if (opt.shake) camFeel.dip.v -= run ? .32 : .18; vmPhys.sy.v += run ? 2.1 : .95; }
  for (const d of W.doors) if (d.op) { d.sw = Math.min(1, d.sw + dt * .55); if (d.sw >= 1) d.op = false; }
  G.rl = Math.max(0, G.rl - dt); const c = G.cam > .9 && G.rl <= 0 ? inRing(G.g) : 0; const chgDiv = G.mut && G.mut.lambat ? 2.6 : 2.1; G.chg = clamp(G.chg + (c ? dt / chgDiv * (.5 + c * .5) : -dt / 1.2), 0, 1); if (c && !G.lk) { G.lk = 1; Snd.noise({ f: 2400, q: 6, d: .03, g: .12 }); } if (!c) G.lk = 0;
  /* pelacakan kebiasaan pemain untuk AI adaptif */
  if (G.ai && G.has && !safe()) {
    if (G.ai.feintCd > 0) G.ai.feintCd -= dt;
    if (!G.up) {
      if (G.senter && !(G.mut && G.mut.gelap)) { G.ai.senterOn = Math.min(60, G.ai.senterOn + dt); G.ai.senterOff = Math.max(0, G.ai.senterOff - dt * .4); }
      else { G.ai.senterOn = Math.max(0, G.ai.senterOn - dt * .85); G.ai.senterOff = Math.min(60, G.ai.senterOff + dt); }
    }
  }
  if (G.wait) { G.wait.t -= dt; if (safe()) G.wait.t = Math.max(G.wait.t, 2.5); if (G.wait.t < 0) { const k = G.wait.k; G.wait = null; summon(k, true); } } if (G.g) updGhost(G.g); if (G.dead || mode !== 'play') return; calmScares(); updAp();
  // jarum: naik bila ada arwah atau tulisan di arah pandang
  let nd = 0; const g = G.g; if (g && g.st !== 'hilang' && g.st !== 'mati') { const d = dist(g.x, g.z, P.x, P.z), a = Math.abs(wrap(Math.atan2(g.x - P.x, -(g.z - P.z)) - P.yaw)); nd = clamp(1.25 - d / 8, 0, 1) * (.35 + .65 * Math.max(0, Math.cos(a))); G.near += (clamp(1.3 - d / 4, 0, 1) - G.near) * Math.min(1, dt * 3); } else G.near = Math.max(0, G.near - dt * .5);
  if (!g) for (const j of World.JEJAK) if (!G.jejak.includes(j.id) && canTrace(j)) { const d = dist(j.x, j.z, P.x, P.z); if (d < 6) nd = Math.max(nd, (1 - d / 7) * (.3 + .7 * Math.max(0, Math.cos(Math.atan2(j.x - P.x, -(j.z - P.z)) - P.yaw)))); } G.needle += (clamp(nd + (nd > .1 ? Math.sin(now * 23) * .02 : 0), 0, 1) - G.needle) * Math.min(1, dt * 7);
  { const r = Geo.inRoom(P.x, P.z); if (r && r !== G.rg) { G.rg = r; Snd.setRoom(roomAcoustic(r)); } } Sutradara.tick(g ? .25 + G.near * .75 : 0);
  amb.fear.set(g ? G.near * G.near * .7 : 0, .3); amb.static.set(G.cam > .5 ? .05 + G.near * .25 : 0, .2); if (G.near > .3 && g) { G.hb -= dt; if (G.hb < 0) { G.hb = 1.1 - G.near * .5; Snd.fx.heart(G.near * .5); if (G.near > .45) Kendali.rumble(.16 + G.near * .14, .28 + G.near * .28, 95); } }
  updFeel(run);
  if (G.clock > 0) G.clock -= dt; G.tick -= dt; if (G.tick < 0) { G.tick = 1; if (!(G.clock > 0)) Snd.fx.tick(G.has ? Snd.once(-3.6, 1.6, 5.6, { ref: 1.6, hrtf: false }, 1) : Snd.once(-1.6, 1, 8.8, { ref: 2.6 }, 1)); if (!G.has && G.jamT && --G.jamT <= 0) { G.jamT = 6; cue('jam berdetak di meja', -1.6, 8.8, 2.4); } } if (G.glint > 0) { G.glint -= dt; G.fl = 1 + G.glint * (opt.soft ? 1 : 3); } else G.fl = 1;
  Snd.listen({ x: P.x, y: 1.6, z: P.z, yaw: P.yaw }); const t = G.end ? null : aim(targets()); if (t && t.hold && keys.KeyE && G.ek) { G.hold += dt / t.hold; if (G.hold >= 1) { G.hold = 0; G.ek = false; prompt(''); return t.f(); } } else G.hold = 0; prompt(t ? t.t : '', G.hold); hud(); updOb(); render(); renderVM();
};
H.redraw = () => { if (G) render(); };
H.blur = () => { if (G) G.ek = false; };
H.quit = () => {
  if (G && !G.end && G.time > 2) {
    store.set('lastQuit', { t: Date.now(), room: room() || 'Ruang tunggu', laid: G.laid.length, ghost: G.g ? G.g.k : null, nama: G.nama });
  }
};
H.lookScale = touch => G && G.cam > .5 ? (touch ? .72 : .88) : 1;
H.menu = () => {
  opt.dif = +$('#dif').value; G = fresh(); acak(0); G.did = ['kaca'];
  if (!amb.drone) { const n = { set() { } }; for (const k of ['drone', 'wind', 'fear', 'rain', 'static']) amb[k] = n; reset(); amb = {}; }
  else { reset(); for (const a in amb) amb[a].set(a === 'rain' ? .2 : a === 'drone' ? .12 : 0, .5); }
  P.x = -3.4; P.z = 2.6; P.pitch = -.04; G.cam = 1; hudS = ''; flmS = ''; $('#info').innerHTML = ''; vf(); $('#vf').style.display = 'none'; $('#white').style.opacity = 0;
  const bh = $('#bHari'), kode = kodeHarian(), doneH = (store.get('harianDone', []) || []).includes(kode);
  if (bh) bh.textContent = doneH ? 'Harian ✓' : 'Harian';
  const bg = $('#bGal'), gal = store.get('galeri', []);
  if (bg) bg.textContent = Array.isArray(gal) && gal.length ? `Galeri (${gal.length})` : 'Galeri';
  const mm = $('#mem');
  if (mm) {
    const lq = store.get('lastQuit', null), ends = store.get('ends', []);
    let txt = '';
    if (lq && lq.ghost && KIND[lq.ghost]) txt = `Kamu pergi tergesa-gesa saat ${KIND[lq.ghost].n} mendekat. Lensa kameranya masih hangat.`;
    else if (lq && lq.room) txt = `Terakhir kali kamu meninggalkan studio dari ${lq.room}. Pintu depannya tetap terkunci.`;
    else if (ends.length >= 4) txt = 'Keempat akhir sudah terbuka. Studio Sinar Baka masih mengingat namamu.';
    else if (ends.includes('terbingkai')) txt = 'Di foto keluarga dekat lorong, sosok paling kanan terlihat lebih jelas daripada kemarin.';
    else if (ends.includes('cetak')) txt = 'Lampu merah kamar gelap masih menyala. Mereka menunggu giliran dicetak.';
    mm.textContent = txt;
  }
};
Art.make(); W = World.build(); D = W.dyn; P.y0 = 1.58; $('#nama').value = rapikan(opt.nama); boot();
