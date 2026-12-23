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

/* ---------- bunyi khas ---------- */
const fx = {
  /* roda tiang infus: berderit dua kali, lalu telapak basah. Selalu jujur menunjukkan letak Pasien */
  wheel(to, g = 1) { for (const t of [0, .19]) { Snd.tone({ type: 'triangle', f: 1450 + t * 900, f2: 1780, a: .03, d: .15, g: .16 * g, t, to }); Snd.noise({ f: 2600, q: 6, d: .12, g: .22 * g, t, to }); } Snd.noise({ f: 420, d: .12, g: .8 * g, t: .5, to }); Snd.noise({ f: 1500, d: .05, g: .25 * g, t: .52, to }); },
  relay() { Snd.noise({ f: 900, q: 1, d: .05, g: .5 }); Snd.tone({ f: 120, f2: 60, d: .08, g: .4 }); }, buzz(d = .4) { Snd.tone({ type: 'sawtooth', f: 98, d, g: .22 }); Snd.tone({ type: 'sawtooth', f: 103, d, g: .18 }); },
  trip() { Snd.noise({ f: 700, d: .16, g: .9 }); Snd.tone({ f: 150, f2: 30, d: 1.6, g: .6 }); }, beep(f = 880, g = .1) { Snd.tone({ type: 'square', f, d: .07, g }); }, sw() { Snd.noise({ f: 1500, q: .6, d: .09, g: .22 }); },
  ring(to) { for (const t of [0, .06, .12, .18, .24, .3, .36, .42]) { Snd.tone({ type: 'triangle', f: 1180, d: .07, g: .34, t, to }); Snd.tone({ type: 'triangle', f: 1420, d: .07, g: .26, t: t + .03, to }); } },
  scratch(to) { for (let i = 0; i < 4; i++) Snd.noise({ f: 1900 + i * 160, f2: 800, q: 3, a: .1, d: .45, g: .7, t: i * .5, to }); }, metal(to, g = 1) { for (const [f, a] of [[210, .5], [533, .3], [870, .2]]) Snd.tone({ f, f2: f * .97, d: .8, g: a * g, to }); Snd.noise({ f: 1300, d: .1, g: .6 * g, to }); },
  whisper(t, to, g = .8) { return Snd.voice(t, 95, to, { whisper: true, breath: 1.35, step: .14, g }); }, cry(to) { for (let i = 0; i < 4; i++) Snd.voice('aa', 470, to, { t: i * .75, step: .3, g: .6, size: 1.5, fall: .75, breath: .2 }); }
};
const src = (x, y, z, r = 1.6, l = 4) => Snd.once(x, y, z, { ref: r }, l);

/* ---------- simpanan ---------- */
const fresh = () => ({ night: 1, ck: 0, deaths: 0, ev: 0, how: [], did: [], ok: 0, bad: 0, sus: 0, time: 0 });
function saveGame() { const o = {}; for (const k in fresh()) o[k] = G[k]; store.set('save', o); }
function reset() {
  P.x = P.z = 0; P.yaw = 0; const n = G.night; Object.assign(G, { t: G.ck, v: 0, yaw: 0, px: 0, py: 0, mon: false, monK: 0, cam: 1, sw: { a: true, b: true, c: false, l: false, p: false, d: n > 2, m: false }, over: 0, trip: 0, dip: 0, an: [], used: G.used || [], nextAn: G.ck ? 8 : n === 1 ? 26 : 16, busy: 0, rep: null, cats: false, sel: 0, line: '',
    pat: { st: 'rest', t: G.ck ? R(12, 18) : DUR[n] * [0, .2, .11, .07, .06][n], room: 0, stage: 0, hold: 0, sq: 0 }, tel: null, telQ: TEL[n].filter(q => q[0] * DUR[n] > G.ck).slice(), susT: 0, temp: 4, dr: 0, k9: null, k9Q: n === 4 ? K9.filter(q => q * DUR[n] > G.ck).slice() : [], mel: 0, burst: 0, tear: 0, lk: 1, lt: 0, ltar: 1, scT: R(24, 34), photo: false, hold: 0, dead: null, evOn: false, hour: Math.floor(G.ck / DUR[n] * 5), frz: null, melOn: false, face: 0, hb: 0, snapT: 0, warnMany: 0 });
  if (n < 3) G.sw.c = true; if (n === 1) G.sw.b = true;
  for (const r of W.rooms) if (r.i !== 8) World.light(r); G.lorong = null; for (let i = 0; i < 3; i++) { G.cam = 3 - i; if (live(G.cam)) { renderFeed(false); E.snap(Art.T.scr[2 - i], i > 1 ? .42 : .34); } } ui();
}

/* ---------- mulai ---------- */
const NIGHTS = [null,
  ['Malam 1', 'Rumah Sakit Waluya Tirta sudah tutup sebelas tahun.\nTugasmu cuma duduk, melihat, dan melapor.'],
  ['Malam 2', 'Penjaga sebelum kamu berhenti tanpa mengambil gajinya.\nJaketnya masih di loker.'],
  ['Malam 3', 'Solar genset tinggal separuh.\nKamar jenazah harus tetap dingin, kata mereka. Padahal katanya sudah kosong.'],
  ['Malam 4', 'Malam terakhir. Daftar kameramu hanya sampai delapan.\nSiang tadi kamu menghitung kabelnya. Ada sembilan.']];
H.start = cont => {
  const s = cont && store.get('save', null); G = Object.assign(fresh(), s || {}); if (!amb.hum) for (const k of ['hum', 'drone', 'static', 'fear', 'breath', 'wind']) amb[k] = Snd.loop(k); reset(); if (!s) store.del('save'); intro();
};
function intro() {
  const n = G.night; for (const k in amb) amb[k].set(0, .3); saveGame();
  const c = G.ck ? [[jam(G.ck), 'Kamu terbangun di kursi yang sama.', 2.6]] : [[NIGHTS[n][0], NIGHTS[n][1], 6]];
  cards(c, () => { fx.relay(); mood(1); if (G.ck) { say('Monitornya masih hangat.', 3); return; }
    if (n === 1) { say('Tekan Spasi atau klik monitor. Hafalkan isi tiap ruangan selagi masih wajar.', 7); after(8, () => say('Foto arsip (tahan R) menunjukkan ruangan yang seharusnya.', 6)); after(16, () => say('Aturan lengkap ada di buku jaga. Tekan B.', 5)); }
    else after(1.2, () => { read(rules()); }); });
}
function mood(t) { amb.hum.set(.5, t); amb.drone.set(.12 + G.night * .05, t); amb.wind.set(.12, t); amb.fear.set(0, .4); amb.breath.set(0, .4); }
const jam = t => { const m = Math.min(300, t / DUR[G.night] * 300), q = n => String(n | 0).padStart(2, '0'); return q(m / 60) + '.' + q(m % 60); };
const jamS = t => { const m = Math.min(299.99, t / DUR[G.night] * 300), q = n => String(n | 0).padStart(2, '0'); return q(m / 60) + ':' + q(m % 60) + ':' + q(m * 60 % 60); };
function rules() {
  const n = G.night, L = [
    [1, 'Kalau ada yang berubah di kamera, <b>lapor</b> dengan golongan yang benar. Salah lapor membuat saluran sibuk.'], [1, 'Kapasitas listrik terlihat di panel. Kalau beban melebihi kapasitas lebih dari empat detik, <b>semua sirkuit jatuh</b>.'],
    [1, 'Bunyi roda tiang infus adalah <b>Pasien</b>. Ia berjalan ke arahmu. Kalau tampak di kamera, lapor <b>Sosok</b> dan ia mundur.'], [1, 'Pasien tidak melewati lorong selama <b>lampu lorong</b> menyala, dan pergi setelah menunggu. <b>Kunci pintu</b> menahannya kalau sudah sampai.'],
    [2, 'Telepon berdering? Lihat dulu kamera ruangan penelepon. Angkat hanya bila ada <b>petugas bertopi memegang gagang</b>. Kalau tidak ada orang, atau yang berdiri di sana bukan petugas, <b>biarkan sampai mati</b>.'],
    [3, 'Pendingin kamar jenazah tidak boleh mati lama. Laci mulai terbuka di 8 derajat. Di 22 derajat <b>mereka keluar lewat ventilasi</b>.'], [3, 'Kamera bisa berbohong. Jam di gambar berhenti, atau gambarnya terbalik: lapor <b>Gambar rusak</b>.'],
    [4, 'Kalau <b>Kamera 9</b> menyala, buka dan tatap layarnya sampai padam. <b>Jangan menoleh.</b>']];
  return `<h3>Buku jaga, malam ${n}</h3><ol>${L.filter(l => l[0] <= n).map(l => `<li${l[0] === n && n > 1 ? ' class="new"' : ''}>${l[1]}</li>`).join('')}</ol>${G.ev ? `<div class="tg">${EV.slice(0, G.ev).map(e => e[1]).join('\n\n')}</div>` : ''}<small>Tekan B, E, atau klik untuk menutup. Waktu berhenti selama buku terbuka.</small>`;
}
const EV = [
  ['Halaman yang disobek', '“23.40. Genset batuk lagi. Kepala jaga bilang cuma kuat tiga sirkuit. Suruh pilih: ruang pantau, atau Bangsal Melati.”'],
  ['Kartu absen', '“Kartu absen sebelas tahun lalu. Fotonya disobek separuh. Yang tersisa: dagu, kerah seragam, dan bekas luka di leher yang sama dengan bekas lukaku.”'],
  ['Daftar pasien', '“Bangsal Melati, sembilan nama. Jam meninggal semuanya sama: 04.30.\nDi bawahnya ada tulisan tangan. Melati cuma butuh TIGA SIRKUIT PENUH. Cuma itu.”']];

/* ---------- listrik ---------- */
const load = () => SWK.reduce((s, k) => s + (G.sw[k] ? k === 'm' ? 3 : 1 : 0), 0);
function cap() { let c = 4; for (const q of CAP[G.night]) if (G.t >= q[0] * DUR[G.night] * (opt.dif ? 1 : 1.25)) c = q[1]; return Math.max(2, c - (G.dip > 0 ? 1 : 0)); }
const usable = k => k === 'm' ? G.melOn : k === 'd' ? G.night > 2 : true;
function flip(k) {
  if (!usable(k)) return fx.buzz(.2); if (G.trip > 0) return Snd.fx.click(); G.sw[k] = !G.sw[k]; fx.relay(); if (k === 'l') fx.metal(src(-4, 2.4, 0, 2), .15); if (k === 'p') fx.metal(src(-1.9, 1.2, 0, 1), .5);
  if (load() > cap() && G.over <= 0) { G.over = 4; fx.buzz(.7); say('Beban berlebih! Matikan satu.', 2.6); }
}
function tripAll(t = 4.2) { G.trip = t; G.over = 0; for (const k of SWK) G.sw[k] = false; fx.trip(); amb.hum.set(0, .05); amb.static.set(0, .05); G.mon = false; cue('semua sirkuit jatuh'); }
function power() {
  const c = cap(); if (c !== G.cap0) { if (G.cap0 && c < G.cap0) { cue('genset terbatuk, kapasitas turun jadi ' + c); Snd.noise({ type: 'lowpass', f: 300, d: .9, g: .7 }); G.lt = 0; G.ltar = .35; } G.cap0 = c; }
  if (G.dip > 0) G.dip -= dt; if (G.trip > 0) { G.trip -= dt; if (G.trip <= 0) { fx.relay(); amb.hum.set(.5, .4); say('Panel hidup lagi. Sakelarnya harus dinyalakan satu per satu.', 3.6); } return; }
  if (load() > c) { if (G.over <= 0) { G.over = 4; fx.buzz(.7); } G.over -= dt; G.bz = (G.bz || 0) - dt; if (G.bz < 0) { G.bz = .8; fx.buzz(.3); } if (G.over <= 0) tripAll(); } else G.over = 0;
}

/* ---------- kejanggalan ---------- */
const live = r => r === 9 ? !!G.k9 : !W.rooms[r].blk || G.sw[W.rooms[r].blk], acts = r => G.an.filter(a => a.r === r).map(a => a.a), watching = r => G.mon && G.monK >= 1 && G.cam === r && live(r) && !G.photo;
function spawnAn() {
  const n = G.night, c = []; for (let r = 1; r <= 8; r++) { if (watching(r) || G.an.some(a => a.r === r) || (r === 8 && n < 2)) continue; for (const a of W.rooms[r].an) { if (a.feed && n < 3) continue; if (G.used.includes(r + a.id)) continue; c.push({ r, a, w: (a.feed ? .5 : 1) * (live(r) ? 1 : .8) }); } }
  if (!c.length) { G.used = []; return; } let s = Math.random() * c.reduce((q, i) => q + i.w, 0), i = 0; while ((s -= c[i].w) > 0 && i < c.length - 1) i++; const q = { r: c[i].r, a: c[i].a, t: G.t }; G.an.push(q); G.used.push(q.r + q.a.id); if (G.used.length > 26) G.used.shift();
  if (q.a.feed === 'beku') G.frz = { r: q.r, t: G.t }; if (Math.random() < [.9, .6, .3][opt.dif] && !q.a.feed) { const b = W.rooms[q.r].blk.toUpperCase(); cue('sesuatu bergeser di kamera ' + b); fx.metal(src(R(-1, 1), 1, -2, 2), .16); }
}
function anomalies() {
  G.nextAn -= dt; if (G.nextAn < 0) { G.nextAn = R(.8, 1.2) * [0, 24, 20, 17, 15.5][G.night] * (opt.dif === 0 ? 1.25 : opt.dif === 2 ? .9 : 1); if (G.an.length < 6) spawnAn(); }
  if (G.an.length >= 4 && now > G.warnMany) { G.warnMany = now + 40; say('Pos depan: “Terlalu banyak yang tidak kamu laporkan. Dia jadi tahu jalan.”', 4.5); }
}
function report(cat) {
  if (G.busy > 0) return fx.buzz(.15); const r = G.cam; G.cats = false; if (r === 9) return say('Tidak ada saluran untuk Kamera 9.', 3); if (!live(r)) return say('Tidak ada gambar untuk dilaporkan.', 2.5);
  const p = G.pat, a = G.an.find(q => q.r === r && q.a.cat.includes(cat)), onP = cat === 'sosok' && p.st === 'walk' && p.room === r && !acts(r).some(q => q.feed === 'beku'); G.busy = 3; G.line = 'Menyambung ke pos depan…'; fx.beep(620); after(.18, () => fx.beep(740)); G.rep = { r, cat, a, onP }; ui();
}
function reported() {
  const q = G.rep; G.rep = null; G.line = ''; const nm = 'KAM ' + q.r;
  if (q.onP && G.pat.st === 'walk') { G.ok++; pushBack(); G.burst = .8; fx.sw(); say('Pos depan: “' + nm + ', sosok. Sudah kami usir.”', 3.4); if (q.a) G.an = G.an.filter(z => z !== q.a); }
  else if (q.a && G.an.includes(q.a)) { G.ok++; G.an = G.an.filter(z => z !== q.a); if (q.a.a.feed) G.frz = null; if (G.cam === q.r) { G.burst = .7; fx.sw(); } say('Pos depan: “' + nm + ' diterima. Sudah dibereskan.”', 3); }
  else if (q.r === 7 && q.cat === 'pintu' && G.dr) { say('Pos depan: “Itu soal suhu. Nyalakan pendinginnya.”', 3.5); }
  else { G.bad++; G.busy = [4, 7, 10][opt.dif]; G.line = 'Saluran sibuk'; say('Pos depan: “' + nm + ' tidak ada perubahan. Jangan main-main.”', 3.4); if (G.pat.st === 'walk') G.pat.t -= 2; } ui();
}

/* ---------- Pasien ---------- */
const patT = () => [0, 10.5, 9.4, 8.4, 7.6][G.night] * hd() * R(.8, 1.2) * Math.max(.55, 1 - .09 * Math.max(0, G.an.length - 1));
function pushBack() { const p = G.pat; p.st = 'rest'; p.t = R(13, 20) * hd() * (1 - G.night * .05); p.room = 0; p.hold = 0; amb.fear.set(0, 1); }
function patient() {
  const p = G.pat; if (G.melOn && G.sw.m) return; p.sq -= dt; p.t -= dt;
  if (p.st === 'rest') { if (p.t < 0) { p.st = 'walk'; p.room = pick(G.night === 1 ? [7, 7, 6] : [7, 6, 4, 3]); if (watching(p.room)) p.room = p.room === 7 ? 6 : 7; p.stage = 0; p.t = patT(); } return; }
  if (p.st === 'walk') {
    if (p.sq < 0) { p.sq = R(2.1, 3.2); const w = watching(p.room); if (p.room === 8) { const x = p.stage ? -7.4 : -12.6; fx.wheel(src(x, .5, 0, 2.4), 1); if (now > (p.cu || 0)) { p.cu = now + 5; cue('roda tiang infus di lorong', -5, 0); } } else if (w) { fx.wheel(src(.2, 1, -1.4, 1.2), .7); if (now > (p.cu || 0)) { p.cu = now + 7; cue('roda tiang infus, dari pengeras kamera'); } } else if ([1, 5].includes(p.room)) fx.wheel(src(-14, .5, 0, 2.4), .8); }
    if (p.room === 8 && G.sw.l) { p.hold += dt; p.t = Math.max(p.t, 1.2); if (p.hold > 9 * (opt.dif === 2 ? 1.25 : 1)) { cue('roda tiang infus menjauh', -9, 0); pushBack(); } return; }
    if (p.t < 0) {
      if (watching(p.room)) { G.burst = .75; fx.sw(); G.tear = .6; } const last = p.room === 8 ? 1 : 2;
      if (p.stage < last) { p.stage++; if (last === 2 && p.stage === 1 && Math.random() < .35) p.stage = 2; p.t = patT() * (p.stage === 2 ? .8 : 1); if (watching(p.room) && p.stage === 2) { Snd.fx.sting(opt.soft ? .2 : .55); } }
      else if (p.room === 8) { p.st = 'pintu'; p.n = 0; p.t = 4.6 * hd(); p.hold = 0; fx.metal(src(-2, 1, .3, 1.2), .6); cue(G.sw.p ? 'ia sampai di pintu yang terkunci' : 'gagang pintu berputar', -5, 0); Snd.fx.creak(src(-2, 1, .3, 1.2)); amb.fear.set(.5, .3); }
      else { const g = W.rooms[p.room].go; p.room = pick(g); p.stage = 0; p.t = patT(); if (watching(p.room)) { G.burst = .5; } }
    } return;
  }
  if (p.st === 'pintu') {
    if (G.sw.p) { p.hold += dt; p.t = Math.max(p.t, 2.6 * hd()); if (p.sq < 0) { p.sq = 2.6; p.n++; const s = src(-2, 1.3, 0, 1.3, 5); p.n % 2 ? Snd.fx.knock(s, 3, .5) : fx.scratch(s); cue(p.n % 2 ? 'ketukan pelan di pintu' : 'kuku menggaruk pintu', -5, 0); } if (p.hold > 8.5) { cue('roda tiang infus menjauh', -9, 0); pushBack(); } }
    else { if (p.sq < 0) { p.sq = 1.1; Snd.fx.creak(src(-2, 1, .3, 1.1)); fx.metal(src(-2, 1, .3, 1.1), .3); if (now > (p.cu || 0)) { p.cu = now + 3; cue('gagang pintu berputar', -5, 0); } } if (p.t < 0) die('pasien'); }
  }
}

/* ---------- telepon ---------- */
function phone() {
  const q = G.telQ[0]; if (q && !G.tel && G.t > q[0] * DUR[G.night] && !G.k9 && !G.rep && G.pat.st !== 'pintu') {
    G.telQ.shift(); const k = q[1], c = [1, 2, 3, 4, 5, 6, 7].filter(r => r !== G.cam && live(r) && !(G.pat.st === 'walk' && G.pat.room === r)), r = k === 2 ? 3 : pick(c.length ? c : [1]);
    G.tel = { r, good: k > 0, last: k === 2, sus: !k && Math.random() < .6, t: 13, n: 0 }; if (G.night === 2 && !G.did.includes('tel')) { G.did.push('tel'); after(2.5, () => say('Lihat kamera ruangan itu dulu. Siapa yang memegang gagangnya?', 5)); }
  }
  const T = G.tel; if (!T) return; T.t -= dt; T.n -= dt; if (T.n < 0) { T.n = 1.9; fx.ring(src(.72, .8, -1.05, 1)); cue('telepon: ' + W.rooms[T.r].name + ' (kamera ' + T.r + ')'); }
  if (T.t < 0) { G.tel = null; if (!T.good) { cue('dering berhenti. Terdengar napas dari gagang'); fx.whisper('aah', src(.72, .8, -1.05, .7), .6); } else say('Teleponnya mati sebelum sempat kuangkat.', 3); }
}
function answer() {
  const T = G.tel; if (!T) return; G.tel = null; Snd.fx.click(); const s = src(.72, .9, -1, .7, 9);
  if (T.good) {
    const tx = T.last ? 'aku sudah sebelas tahun tidak di situ nak' : G.night === 2 ? 'ini darto ruanganmu aku bantu dari sini' : 'jangan tidur di jam empat'; Snd.voice(tx, 118, s, { step: .12, g: .6, breath: .2 });
    say(T.last ? 'Pak Darto: “Nyalakan Melati, Nak. Dulu cuma itu yang mereka minta. Matikan yang lain. Pintumu juga.”' : G.night === 2 ? 'Pak Darto: “Satu blok sudah kubereskan. Kalau bukan aku yang pegang telepon, jangan diangkat.”' : 'Pak Darto: “Kubereskan sebisaku. Dulu yang jaga di kursimu ketiduran jam setengah lima. Jangan, ya.”', 7);
    G.an.splice(0, 2); if (!G.an.some(a => a.a.feed === 'beku')) G.frz = null; if (G.pat.st === 'walk') pushBack(); if (T.last && G.ev < 3) after(7.5, () => say('Melati? Tidak ada sakelar bernama Melati di panel.', 4));
  } else {
    G.sus++; Snd.duck(3); fx.whisper('kamu masih di situ', s, 1); say('Suara perempuan: “Kamu masih di situ? Tunggu, ya. Suster ke sana.”', 4.5);
    if (G.sus > 1 || opt.dif === 2) after(4.6, () => { if (!G.dead) die('suster'); }); else after(4.4, () => { tripAll(6); G.susT = 16; after(1.8, () => { fx.whisper('sst', src(0, 1.4, 1.2, .7), 1); cue('napas di belakangmu', 0, 5); }); });
  }
}

/* ---------- kamar jenazah ---------- */
function morgue() {
  if (G.night < 3) return; G.temp = clamp(G.temp + (G.sw.d ? -dt / 1.1 : dt / (3.1 * hd())), 4, 23); const d = G.temp < 8 ? 0 : G.temp < 11.5 ? 1 : G.temp < 15 ? 2 : G.temp < 18.5 ? 3 : 4;
  if (d !== G.dr) { if (d > G.dr) { cue(['', 'laci logam bergeser di kamar jenazah', 'laci kedua terbuka', 'laci ketiga terbuka', 'semua laci terbuka. Ada yang merangkak di ventilasi'][d], d > 3 ? 0 : null, d > 3 ? 5 : null, 3.4); fx.metal(src(R(-1, 1), d > 2 ? 2.4 : 1, d > 2 ? 2.4 : -2.4, 1.6), .3 + d * .15); if (d === 4) for (let i = 0; i < 9; i++) after(i * .32, () => fx.metal(src(.9, 2.4, 6 - i * .5, 1.6), .5)); } if (watching(7)) { G.burst = .4; } G.dr = d; }
  if (d === 4) { G.vt = (G.vt || 0) - dt; if (G.vt < 0) { G.vt = 1.6; fx.metal(src(.9, 2.3, 2.6, 1.2), .6); } } if (G.temp >= 22) die('dingin');
}

/* ---------- Kamera 9 ---------- */
function cam9() {
  if (!G.k9) { if (G.k9Q.length && G.t > G.k9Q[0] * DUR[4] && G.v === 0 && !G.tel && !G.trip && G.pat.st !== 'pintu' && !(G.pat.st === 'walk' && G.pat.room === 8)) { G.k9Q.shift(); G.k9 = { t: 12.5 * (opt.dif === 0 ? 1.3 : 1), w: 0, a: 0 }; Snd.duck(1.4); for (let i = 0; i < 3; i++) after(i * .5, () => fx.beep(520, .16)); cue('kamera 9 menyala', null, null, 4); if (!G.did.includes('k9')) { G.did.push('k9'); say('Kamera 9. Jangan menoleh.', 3.5); } amb.breath.set(.7, 2.5); ui(); } return; }
  const k = G.k9; k.a += dt; if (watching(9)) { k.w += dt; if (Math.random() < dt * .5) G.tear = .4; } else { k.t -= dt; }
  if (k.w > 4.2) { G.k9 = null; amb.breath.set(0, .3); G.burst = .8; fx.sw(); if (G.cam === 9) G.cam = 8; cue('hembusan napas panjang, lalu kosong', 0, 5); fx.whisper('haaa', src(0, 1.5, .8, .6), .8); ui(); }
  else if (k.t < 0 || (G.v !== 0 && k.a > 1.4)) die('kam9');
}

/* ---------- penampakan kecil, masing-masing sekali ---------- */
const SC = {
  atas: [1, () => { for (let i = 0; i < 9; i++) after(i * .2, () => { const s = src(-5 + i * 1.1, 3.2, 0, 2.2); Snd.noise({ f: 130, d: .14, g: .9, to: s }); }); cue('langkah kecil berlari di lantai atas'); }],
  loker: [1, () => { if (G.v === 2) return 0; Snd.fx.knock(src(-.8, 1, 1.7, 1), 2, .7); cue('ketukan dari dalam loker', 0, 5); }],
  bayi: [1, () => { if (!live(4)) return 0; fx.cry(src(0, 1, -1.4, 1)); cue('bayi menangis dari pengeras kamera 4'); }],
  kaca: [1, () => { if (G.v === 3 || G.pat.room === 8) return 0; G.pane = 5; cue('sesuatu lewat di balik kaca pintu', -5, 0); Snd.noise({ type: 'lowpass', f: 500, a: .5, d: 1.4, g: .4, to: src(-2.6, 1, 0, 1.2) }); }],
  redup: [2, () => { G.lt = 0; G.ltar = .12; G.ltd = 3.4; amb.hum.set(0, .1); after(3.4, () => amb.hum.set(.5, .5)); after(2.2, () => fx.whisper('jaga', src(.4, 1.4, .5, .6), .7)); cue('lampu meredup. Ada yang berbisik “jaga”'); }],
  muka: [2, () => { if (!G.mon || G.monK < 1 || live(G.cam) || G.cam === 9) return 0; G.face = opt.soft ? .5 : .42; Snd.fx.sting(opt.soft ? .3 : 1); }],
  sendiri: [2, () => { if (!G.mon || G.monK < 1 || G.cam === 8 || G.k9) return 0; G.cam = 8; G.burst = .6; fx.sw(); cue('kamera berpindah sendiri'); ui(); }],
  kursi: [3, () => { if (G.v === 2) return 0; Snd.fx.drag(src(1.1, .3, 1.4, 1), .8); cue('kursi diseret di belakangmu', 0, 5); }],
  nama: [3, () => { if (!G.mon) return 0; const s = src(0, 1, -1.2, .9, 6); Snd.voice('tolong nyalakan', 210, s, { step: .24, g: .5, breath: .6 }); say('Dari pengeras kamera, banyak suara sekaligus: “Tolong nyalakan…”', 4); }],
  panel: [4, () => { const k = pick(['a', 'b', 'c'].filter(q => G.sw[q])); if (!k) return 0; G.sw[k] = false; fx.relay(); cue('satu sakelar turun sendiri', 5, 0); ui(); }]
};
function scares() { G.scT -= dt; if (G.scT > 0 || G.k9 || G.pat.st === 'pintu' || G.tel || G.trip > 0) return; const l = Object.keys(SC).filter(k => SC[k][0] <= G.night && !G.did.includes(k)); for (let i = 0; i < 3 && l.length; i++) { const k = pick(l); if (SC[k][1]() !== 0) { G.did.push(k); G.scT = R(26, 42); return; } } G.scT = 3; }

/* ---------- Melati ---------- */
function melati() {
  if (!G.melOn && G.night === 4 && G.ev >= 3 && G.t > DUR[4] * .78) { G.melOn = true; fx.metal(src(1.9, .7, 0, .8), .5); cue('sesuatu lepas dari panel listrik', 5, 0); after(2, () => { if (!G.tel) say('Ada sakelar ketujuh di panel. Selama ini ditutup lakban.', 5); }); ui(); }
  if (!G.sw.m) { G.mel = 0; return; } if (load() > 3 || G.trip > 0) return; const a = G.mel; G.mel += dt; const at = t => a < t && G.mel >= t;
  if (at(.5)) { G.mon = false; amb.hum.set(0, 1); amb.static.set(0, .3); say('Semua yang lain padam. Melati menyala.', 4); G.k9 = null; G.tel = null; } if (at(4)) { fx.wheel(src(-9, .5, 0, 2.4), 1); cue('roda tiang infus. Bukan satu', -9, 0); } if (at(7)) { fx.wheel(src(-5, .5, .4, 2.4), 1.2); fx.wheel(src(-6, .5, -.4, 2.4), 1.1); } if (at(9)) { Snd.fx.door(src(-2, 1, 0, 1.4)); cue('pintumu terbuka', -5, 0); say('Jangan sentuh sakelarnya.', 4); }
  if (at(12)) { amb.breath.set(1, 2); cue('banyak yang bernapas di ruangan ini'); } if (at(15)) { Snd.voice('sembilan', 180, src(-.6, 1.4, .2, .7), { whisper: true, breath: 1.2, step: .3, g: .9 }); say('“Sebelas menit,” kata seseorang di dekat telingamu. “Cukup sebelas menit.”', 5); } if (G.mel > 20.5) ending('melati');
}

/* ---------- mati dan tamat ---------- */
const WAKE = { pasien: 'Pergelangan tanganmu berlubang bekas jarum infus.', suster: 'Rambut panjang tersangkut di kancing bajumu.', dingin: 'Napasmu berasap. Ada embun beku di bulu matamu.', kam9: 'Kursinya masih hangat, padahal kamu baru saja duduk.' };
function die(k) {
  if (G.dead || mode !== 'play') return; G.dead = { k, t: 0, y0: G.yaw }; G.mon = false; G.monK = 0; G.tel = null; G.k9 = null; G.deaths++; if (!G.how.includes(k)) G.how.push(k); prompt(''); ui(); for (const a in amb) amb[a].set(0, .05); $('#cap').style.opacity = $('#snd').style.opacity = 0; const s = opt.soft ? .3 : 1;
  if (k === 'pasien') { Snd.fx.door(src(-2, 1, 0, 1)); after(.62, () => Snd.fx.scream(s)); } else if (k === 'suster') { fx.whisper('sudah sampai', src(0, 1.4, .6, .5), 1); after(.95, () => Snd.fx.scream(s)); } else if (k === 'dingin') { fx.metal(src(.9, 2.2, 1.8, 1), 1); after(.6, () => Snd.fx.scream(s)); } else { after(.75, () => { Snd.fx.sting(s); Snd.fx.drop(); }); }
}
function wake() {
  const k = G.dead.k; if (G.deaths >= 6) return ending('penuh'); const h = Math.floor(G.t / DUR[G.night] * 5); G.ck = Math.max(0, h) * DUR[G.night] / 5; if (G.night === 4 && G.ck > DUR[4] * .6) G.ck = DUR[4] * .6; G.used = []; saveGame();
  cards([['Terbangun', WAKE[k] + `\n\nDi Bangsal Melati kini ada ${G.deaths} ranjang yang terisi. Ranjangnya enam.`, 5.6]], () => { reset(); intro(); });
}
const ENDS = {
  pagi: () => [['05.00', 'Pintu dibuka dari luar. Penggantimu masuk, duduk di kursimu, lalu menyalakan monitor.\nIa tidak menoleh waktu kamu menyapa.'], ['', 'Ia menekan tombol kesembilan.\nDi layar terlihat ia duduk, dan kamu berdiri di belakangnya.'], ['Ganti jaga', 'Akhir 1 dari 4' + (G.ev < 3 ? '\n\nAda yang belum kamu temukan di loker belakang.' : '\n\nSakelar ketujuh masih padam.')]],
  melati: () => [['', 'Di Bangsal Melati, sembilan lampu ranjang menyala satu per satu.\nSembilan napas ikut naik, lalu turun.'], ['', 'Sebelas tahun lalu kamu memilih ruanganmu tetap terang.\nMalam ini kamu duduk dalam gelap, dan tidak menyentuh apa pun.'], ['04.41', 'Satu per satu tiang infus itu berhenti berderit.\n“Terima kasih, Pak. Sekarang matikan.”'], ['Tiga sirkuit penuh', 'Akhir 2 dari 4']],
  mangkir: () => [['', 'Kamu berlari menyusuri lorong. Satu pintu. Dua pintu. Tangga.\nLalu sebuah pintu bertuliskan RUANG PANTAU.'], ['', 'Di dalamnya monitor menyala. Kamera 9 menampilkan sebuah kursi kosong,\ndan sembilan orang yang menunggu seseorang duduk.'], ['Tinggalkan pos', 'Akhir 3 dari 4\n\nSebelas tahun lalu juga begini, kan?']],
  penuh: () => [['', 'Ranjang keenam terisi.\nPerawat menarik selimut sampai ke dagumu dan mencatat jamnya.'], ['', 'Di Ruang Pantau seseorang duduk, menaikkan monitor, dan mulai menghafal isi tiap ruangan.\nTermasuk kamu.'], ['Bangsal penuh', 'Akhir 4 dari 4']]
};
function ending(k) {
  for (const a in amb) amb[a].set(0, .8); G.mon = false; ui(); const e = store.get('ends', []); if (!e.includes(k)) { e.push(k); store.set('ends', e); } G.end = k; if (k === 'penuh' || k === 'mangkir') { if (k === 'penuh') G.deaths = 3; G.ck = 0; saveGame(); } else store.del('save');
  const l = ENDS[k](), z = l[l.length - 1]; l[0][3] = () => k === 'melati' ? Snd.gong(110, .1) : Snd.fx.drop(); l[1][3] = () => k === 'melati' ? fx.wheel(null, .4) : fx.whisper('jaga', null, .7); z[1] += `\n\n${G.ok} laporan benar, ${G.bad} salah. Mati ${k === 'penuh' ? 6 : G.deaths} kali. ${Math.floor(G.time / 60)} menit.` + (store.get('save', null) ? '\nPilih Lanjutkan untuk mengulang malam ini.' : ''); z[2] = 12; cards(l, toMenu);
}
function dawn() { if (G.night === 4) return ending('pagi'); G.mon = false; ui(); for (const a in amb) amb[a].set(0, 1); const n = G.night, msg = [null, 'Matahari masuk lewat ventilasi. Tidak ada yang bertanya soal tiang infus di lorong.', 'Pak Darto tidak ada di daftar pegawai. Kamu sudah mengeceknya dua kali.', 'Kamu bermimpi menghitung ranjang. Selalu sembilan, padahal di bangsal cuma muat enam.'][n]; G.night++; G.ck = 0; G.sus = 0; G.used = []; saveGame(); fx.beep(440); cards([['05.00', msg + (G.ev < n ? '\n\nLoker di belakangmu masih terbuka. Kamu belum memeriksanya.' : ''), 5.5]], () => { reset(); intro(); }); }

/* ---------- arah pandang, benda yang bisa dipakai ---------- */
function turn(k) { if (G.dead) return; if (G.mon) { cycle(k); return; } G.v = (G.v + k + 4) % 4; G.sel = 0; Snd.noise({ f: 500, a: .08, d: .22, g: .05 }); if (G.v === 2 && G.susT > 0) { G.susT = -.6; Snd.fx.sting(opt.soft ? .4 : 1.1); G.tear = .7; } ui(); }
function monitor(on) { if (G.dead || G.trip > 0 || (on && G.v !== 0)) return; if (on === G.mon) return; G.mon = on; G.cats = false; fx.sw(); amb.static.set(on ? .3 : 0, .2); if (!on) { G.photo = false; } ui(); }
function cycle(k) { const l = G.k9 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [1, 2, 3, 4, 5, 6, 7, 8]; setCam(l[(l.indexOf(G.cam) + k + l.length) % l.length]); }
function setCam(i) { if (i === 9 && !G.k9) return; if (i === G.cam) return; if (G.mon && G.monK >= 1 && live(G.cam)) E.snap(Art.T.scr[1 + (G.sd = (G.sd || 0) ^ 1)], .34); G.cam = i; G.cats = false; G.burst = Math.max(G.burst, .13); fx.sw(); ui(); }
function spots() {
  const L = []; if (G.v === 0) { if (G.tel) L.push({ x: .72, y: .86, z: -1.02, r: .17, t: 'Angkat telepon', f: answer }); L.push({ x: -.86, y: .8, z: -1.04, r: .16, t: 'Buka buku jaga', f: () => read(rules()) }); L.push({ x: 0, y: 1.18, z: -1.18, r: .42, t: 'Lihat monitor', f: () => monitor(true), def: 1 }); }
  else if (G.v === 1) SWK.forEach((k, i) => { if (usable(k)) L.push({ ...W.sw[k], y: W.sw[k].y + .03, r: .19, k, t: `${i + 1}. ${SWN[k]}: ${G.sw[k] ? 'matikan' : 'nyalakan'}`, f: () => { flip(k); ui(); } }); });
  else if (G.v === 2) { if (G.evOn) L.push({ x: -.82, y: 1.1, z: 1.42, r: .3, t: 'Ambil kertas di loker', f: takeEv, def: 1 }); }
  else if (G.night > 1) L.push({ x: -2, y: 1, z: .4, r: .35, hold: 2.6, t: 'Tahan: tinggalkan pos dan lari', f: () => ending('mangkir'), def: 1 }); return L;
}
function takeEv() { const e = EV[G.ev]; if (!e) return; G.ev++; G.evOn = false; saveGame(); read(`<h3>${e[0]}</h3><div class="tg">${e[1]}</div><small>Kertas ini kamu selipkan di buku jaga. Tekan E untuk menutup.</small>`); }
/* titik dunia ke posisi layar 0..1 */
function proj(x, y, z) { const c = E.cam, dx = x - c.x, dy = y - c.y, dz = z - c.z, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), Z = dx * sy * cp + dy * sp - dz * cy * cp; if (Z < .05) return null; const X = dx * cy + dz * sy, Y = -dx * sy * sp + dy * cp + dz * cy * sp, f = .5 / Math.tan(E.fov * Math.PI / 360), a = E.W / E.H; return [.5 + X / Z * f / a, .5 - Y / Z * f, f / Z]; }
function hot() {
  if (G.mon || G.dead || G.trip > 0 && G.v === 1) return null; const L = spots(); if (!L.length) return null; const a = innerWidth / innerHeight;
  if (now - MOUSE.t < 4) { let b = null, q = 1e9; for (const s of L) { const p = proj(s.x, s.y, s.z); if (!p) continue; const d = Math.hypot((p[0] - MOUSE.x) * a, p[1] - MOUSE.y); if (d < s.r * p[2] * 1.1 && d < q) { q = d; b = s; } } if (b || G.v === 0) return b; }
  if (G.v === 1) return L[clamp(G.sel, 0, L.length - 1)]; if (G.v === 0) return G.tel ? L[0] : L.find(s => s.def); return L.find(s => s.def) || L[0];
}
H.key = c => {
  if (G.dead) return; const n = /^(Digit|Numpad)([1-9])$/.exec(c), d = n ? +n[2] : 0;
  if (G.mon) {
    if (G.cats) { if (d >= 1 && d <= 5) return report(CATS[d - 1][0]); if (c === 'ArrowDown' || c === 'KeyS') { G.sel = (G.sel + 1) % 5; return ui(); } if (c === 'ArrowUp' || c === 'KeyW') { G.sel = (G.sel + 4) % 5; return ui(); } if (c === 'KeyE' || c === 'Enter') return report(CATS[G.sel][0]); if (c === 'KeyL' || c === 'Space') { G.cats = false; return ui(); } }
    if (d) setCam(d); else if (c === 'KeyL' || c === 'KeyE') openRep(); else if (/^(KeyS|Space|ArrowDown)$/.test(c)) monitor(false); else if (/^(KeyA|ArrowLeft)$/.test(c)) cycle(-1); else if (/^(KeyD|ArrowRight)$/.test(c)) cycle(1); else if (c === 'KeyT' && G.tel) { monitor(false); say('Tekan T sekali lagi untuk mengangkat.', 2.2); } else if (c === 'KeyB') read(rules()); return;
  }
  if (/^(KeyA|ArrowLeft)$/.test(c)) turn(-1); else if (/^(KeyD|ArrowRight)$/.test(c)) turn(1); else if (/^(Space|KeyW)$/.test(c) || (c === 'ArrowUp' && G.v !== 1)) { if (G.v === 0) monitor(true); else { G.v = 0; ui(); } } else if (c === 'KeyS') { if (G.v !== 0) { G.v = 0; ui(); } else monitor(true); } else if (c === 'KeyT' && G.v === 0) answer(); else if (c === 'KeyB') read(rules());
  else if (G.v === 1 && c === 'ArrowDown') { MOUSE.t = -9; G.sel = (G.sel + 1) % spots().length; } else if (G.v === 1 && c === 'ArrowUp') { MOUSE.t = -9; const l = spots().length; G.sel = (G.sel + l - 1) % l; } else if (d && G.v === 1 && d <= 7 && usable(SWK[d - 1])) { flip(SWK[d - 1]); ui(); } else if (c === 'KeyE' || c === 'Enter') { const h = hot(); if (h && !h.hold) h.f(); }
};
function openRep() { if (G.busy > 0) return fx.buzz(.15); G.cats = !G.cats; G.sel = 0; fx.beep(500, .05); ui(); }

/* ---------- antarmuka ---------- */
const MAP = [[1, 1, 4, 27, 27, 'Lobi'], [5, 1, 35, 27, 25, 'Tangga'], [8, 1, 64, 27, 20, 'Lorong'], [2, 30, 4, 32, 25, 'Koridor'], [3, 64, 4, 35, 34, 'Bangsal'], [4, 30, 33, 32, 27, 'Bayi'], [6, 30, 64, 32, 32, 'Bedah'], [7, 64, 42, 35, 54, 'Jenazah'], [9, 1, 84, 27, 14, '']];
let fastUi = '';
function setupUi() {
  const m = $('#map'); m.innerHTML = '<span style="left:5px;bottom:3px" id="kamu">kamu</span>'; for (const [i, x, y, w, h, t] of MAP) { const b = document.createElement('button'); b.id = 'k' + i; b.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`; b.innerHTML = i === 9 ? '9' : i + '<br>' + t; b.setAttribute('aria-label', 'Kamera ' + i); b.onclick = () => { if (mode === 'play') setCam(i); b.blur(); }; m.append(b); }
  const c = $('#cats'); CATS.forEach(([k, t], i) => { const b = document.createElement('button'); b.innerHTML = `<kbd>${i + 1}</kbd> ${t}`; b.onclick = () => { if (mode === 'play') report(k); b.blur(); }; c.append(b); });
  $('#bRep').onclick = () => { if (mode === 'play') openRep(); $('#bRep').blur(); }; const p = $('#bPho'); p.onpointerdown = () => keys.KeyR = true; p.onpointerup = p.onpointerleave = p.onpointercancel = () => keys.KeyR = false; $('#goL').onclick = () => { turn(-1); $('#goL').blur(); }; $('#goR').onclick = () => { turn(1); $('#goR').blur(); }; $('#goU').onclick = () => { if (G.v !== 0 && !G.mon) { G.v = 0; ui(); } else monitor(!G.mon); $('#goU').blur(); }; $('#goP').onclick = () => { $('#goP').blur(); pause(); };
  $('#read').addEventListener('click', () => { if (mode === 'read') unread(); });
  const cv = $('#cv'); cv.addEventListener('pointermove', e => { MOUSE.x = e.clientX / innerWidth; MOUSE.y = e.clientY / innerHeight; MOUSE.t = now; if (MOUSE.sx !== undefined && e.pointerType === 'touch') MOUSE.dx = e.clientX - MOUSE.sx; });
  cv.addEventListener('pointerdown', e => { if (mode !== 'play' || !G || G.dead) return; MOUSE.x = e.clientX / innerWidth; MOUSE.y = e.clientY / innerHeight; MOUSE.t = now; MOUSE.sx = e.clientX; MOUSE.dx = 0; MOUSE.down = true; const h = hot(); if (e.pointerType !== 'touch' && h && !h.hold) h.f(); });
  addEventListener('pointerup', e => { const was = MOUSE.down; MOUSE.down = false; if (mode !== 'play' || !G || G.dead || e.pointerType !== 'touch' || !was) return; if (Math.abs(MOUSE.dx) > 60) turn(MOUSE.dx > 0 ? -1 : 1); else { const h = hot(); if (h && !h.hold) h.f(); } MOUSE.sx = undefined; }); addEventListener('pointercancel', () => MOUSE.down = false);
}
function ui() {
  if (!G || !W) return; const on = G.mon && G.monK >= 1 && !G.dead; $('#mon').classList.toggle('on', on); for (const id of ['#goL', '#goR']) $(id).hidden = G.mon || !!G.dead; $('#goU').hidden = !!G.dead; $('#goL').textContent = '◄ ' + VIEW[(G.v + 3) % 4]; $('#goR').textContent = VIEW[(G.v + 1) % 4] + ' ►'; $('#goU').textContent = G.mon ? '▼ Turunkan monitor' : G.v ? '▲ Kembali ke meja' : '▲ Monitor'; $('#cats').classList.toggle('v', G.cats); $('#bRep').innerHTML = '<kbd>L</kbd> ' + (G.cats ? 'Batal' : G.busy > 0 ? 'Saluran sibuk' : 'Lapor perubahan'); $('#line').textContent = G.line;
  document.querySelectorAll('#cats button').forEach((b, i) => b.classList.toggle('sel', i === G.sel)); for (const m of MAP) { const b = $('#k' + m[0]); if (m[0] === 9) { b.hidden = !G.k9; b.className = 'k9' + (G.cam === 9 ? ' sel' : ''); } else b.className = (G.cam === m[0] ? 'sel' : '') + (live(m[0]) ? '' : ' off'); } $('#kamu').hidden = !!G.k9;
}
function hudTick() {
  const c = cap(), l = load(), j = jam(G.t), inf = G.trip > 0 ? 'LISTRIK PADAM' : `Beban ${l} dari ${c}` + (G.over > 0 ? `\nJatuh dalam ${Math.ceil(G.over)}` : '') + (G.night > 2 ? `\nJenazah ${G.temp.toFixed(0)}°C` : ''); const s = j + inf + G.busy.toFixed(0); if (s !== fastUi) { fastUi = s; $('#jam').textContent = j; $('#info').textContent = inf; $('#info').classList.toggle('bad', G.trip > 0 || l > c || G.temp > 14); if (G.mon) ui(); }
  if (G.mon && G.monK >= 1) { const r = G.cam, fz = acts(r).find(a => a.feed === 'beku'), nm = r === 9 ? 'RUANG PANTAU' : W.rooms[r].name; const t = `KAM ${r}  ${nm}`; const q = $('#lab'), ph = G.photo && r !== 9; const tx = ph ? 'FOTO ARSIP  ' + nm : t; if (q.textContent !== tx) { q.textContent = tx; q.classList.toggle('pf', ph); } const tm = ph ? 'siang hari' : jamS(fz ? G.frz && G.frz.r === r ? G.frz.t : G.t : G.t); if ($('#tm').textContent !== tm) $('#tm').textContent = tm; const no = r !== 9 && !live(r) && !ph ? 'TIDAK ADA SINYAL\nsirkuit kamera ' + W.rooms[r].blk.toUpperCase() + ' mati' : ''; if ($('#nos').textContent !== no) $('#nos').textContent = no; }
}

/* ---------- menggambar sosok ---------- */
const pitchHead = (p, r = 0) => { const c = Math.cos(p), s = Math.sin(p), a = Math.cos(r), b = Math.sin(r); return (x, y, z) => { const Y = y * c + z * s, Z = z * c - y * s; return [x * a - Y * b, x * b + Y * a, Z]; }; };
function drawPat(x, z, ry, o = {}) { const s = o.s || 1, l = o.lamp ?? 20, w = now * 1.3, sw = o.sw ?? .02, c = Math.cos(ry), n = Math.sin(ry); E.draw(fig.pat, { x, y: o.y || 0, z, ry, s, lamp: l, warp: (a, b, d) => { const k = o.reach && b < 1.6 && Math.abs(a) > .24 && b > .4 ? (1.6 - b) * o.reach : 0; return [a + Math.sin(w + b * 2) * sw * b, b + k * .85, d + (b > 1.1 ? (b - 1.1) * .16 : 0) + k * .8]; } }); if (!o.nopole) E.draw(fig.pole, { x: x + (.47 * c + .36 * n) * s, z: z + (-.47 * n + .36 * c) * s, ry, s, lamp: l }); const hy = 1.86 * s, f = .1 * s; E.draw(o.open ? fig.patHO : fig.patH, { x: x + n * f + Math.sin(w + 3.7) * sw * 1.7 * c, y: (o.y || 0) + hy, z: z + c * f, ry: ry + (o.hy || 0), s, lamp: l, warp: pitchHead(o.hp || 0, o.tilt ?? .12) }); }
function drawSus(x, z, ry, o = {}) { const l = o.lamp ?? 18; E.draw(fig.sus, { x, z, ry, s: o.s || 1, lamp: l }); E.draw(o.back ? fig.susB : fig.susH, { x: x + Math.sin(ry) * .05, y: 1.66 * (o.s || 1), z: z + Math.cos(ry) * .05, ry, s: o.s || 1, lamp: l, warp: pitchHead(o.hp || 0, o.tilt ?? .3) }); }
const toLens = (x, z, c) => Math.atan2(c.x - x, c.z - z);

/* ---------- gambar kamera ---------- */
const NOIR = [.74, .9, .78];
function feed(r, photo) {
  const q = W.rooms[r], c = q.cam, act = photo ? [] : acts(r), fz = act.some(a => a.feed === 'beku'), t = fz ? 3 : now; E.setFov(c.fov); E.cam.x = c.x; E.cam.y = c.y; E.cam.z = c.z; E.cam.yaw = c.yaw + (photo ? 0 : Math.sin(t * .24) * c.sw); E.cam.pitch = c.pitch; E.cam.roll = 0; E.begin();
  if (r === 9) return;
  const lm = act.find(a => a.lamp), sp = act.find(a => a.spot); if (r === 8) World.light(q, photo || G.sw.l ? '' : 'off'); else { q.spot = sp ? { x: sp.spot[0], y: sp.spot[1], z: sp.spot[2], r: 3.4, i: 3, on: true } : null; World.light(q, lm ? lm.lamp : sp ? 'spot' : ''); }
  World.draw(q, act); const la = (x, z) => World.lampAt(q, x, 1.2, z); if (r === 8 && (photo || G.sw.l)) E.draw(W.tubeC);
  if (r === 7 && !photo) for (let i = 0; i < G.dr; i++) { const d = W.drawers[i]; E.draw(F.drawer, { x: d[0], y: d[1], z: -2.9 + 1.5 * (i === G.dr - 1 && G.temp < 22 ? .75 : 1), lamp: la(d[0], -1.6) }); }
  if (r === 3 && (!photo ? G.deaths : G.night === 4)) for (let i = 0; i < (photo ? 6 : G.deaths); i++) { const b = q.beds[5 - i]; E.draw(F.body, { x: b[0], z: b[1], ry: b[1] < 0 ? 0 : Math.PI, y: -.06, lamp: la(b[0], b[1]) }); }
  if (photo) return; const T = G.tel; if (T && T.r === r && q.ph && !fz) { const [x, z, a] = q.ph; if (T.good) { E.draw(fig.darto, { x, z, ry: a, lamp: la(x, z) }); E.draw(fig.manH, { x: x + Math.sin(a) * .03, y: 1.66, z: z + Math.cos(a) * .03, ry: a + (T.t < 7 ? wrap(toLens(x, z, c) - a) * .7 : 0), lamp: la(x, z) }); } else if (T.sus) drawSus(x, z, a, { back: T.t > 5, lamp: la(x, z), tilt: T.t > 5 ? .1 : .5, hp: T.t > 5 ? 0 : .5 }); }
  const p = G.pat; if (p.st === 'walk' && p.room === r && !fz && !(G.melOn && G.sw.m)) { const s = q.spots[p.stage], a = toLens(s[0], s[1], c), n = p.stage === q.spots.length - 1 && r !== 8; drawPat(s[0], s[1], a + (p.stage ? 0 : .7), { lamp: la(s[0], s[1]) + 4, s: n ? 1.2 : 1, open: n, hp: n ? .55 : .28, hy: p.stage ? 0 : -.7, tilt: n ? .3 : .12 }); }
}
function look9() {
  const k = G.k9, u = k ? clamp(k.a / 9, 0, 1) : 0, q = W.rooms[0]; World.draw(q, []); pdoor(); E.draw(W.scrS[0]); E.draw(W.seat, {}); E.draw(fig.guard, { ry: Math.PI, z: .1, lamp: 34 }); E.draw(fig.manH, { y: 1.26, z: .1, ry: Math.PI, lamp: 34 }); const z = 1.3 - u * .62; E.draw(fig.me, { x: .08, z, ry: Math.PI, lamp: 26 }); E.draw(fig.meH, { x: .08, y: 1.66, z: z - .03, ry: Math.PI - (u > .6 ? (u - .6) * 3.1 : 0), lamp: 24, warp: pitchHead(u > .6 ? .5 : -.35, .1) });
}
function renderFeed(res = true) {
  const r = G.cam, photo = G.photo && r !== 9, ok = r === 9 ? !!G.k9 : live(r) || photo; let m = false;
  if (!ok || G.burst > .12) { E.begin(); if (G.face > 0) { E.setFov(50); E.cam.x = E.cam.z = E.cam.yaw = E.cam.pitch = E.cam.roll = 0; E.cam.y = 1.6; E.begin(); E.draw(fig.patHO, { y: 1.58, z: -.52, lamp: 26, warp: pitchHead(.05, .18) }); } E.resolve({ flash: G.face > 0 ? .5 : 0, amb: [.02, .02, .02], lampRGB: [1, 1, 1], fog: [16, 20, 18], grain: G.face > 0 ? 40 : 62, vig: .7, tear: .5 }); }
  else {
    const act = photo ? [] : acts(r); m = act.some(a => a.feed === 'balik'); if (r === 9) { feed9(); look9(); } else feed(r, photo); const red = act.some(a => a.lamp === 'red'), off = act.some(a => a.lamp === 'off');
    E.resolve(photo ? { flash: .25, amb: [.34, .3, .22], lampRGB: [2, 1.8, 1.35], lampK: 1.2, fog: [24, 20, 14], grain: 7, vig: .5, gray: .75, tint: [1.12, 1, .74] } : { flash: off ? .8 : 1.02, flashRGB: [.9, 1, .92], amb: red ? [.14, .06, .05] : off ? [.05, .06, .055] : [.16, .185, .165], lampRGB: red ? [2.6, .34, .24] : [1.75, 1.9, 1.65], fog: [7, 10, 9], grain: 13 + (G.night - 1) * 2, vig: .85, gray: red ? .1 : .5, tint: NOIR.map(v => v * 1.18), tear: Math.max(G.tear, G.pat.st === 'walk' && G.pat.room === r && G.pat.stage === 2 ? .35 : 0) });
  }
  const s = m ? 'scaleX(-1)' : ''; if (res && $('#cv').style.transform !== s) $('#cv').style.transform = s;
}
function feed9() { const c = W.rooms[0].cam; E.setFov(c.fov); Object.assign(E.cam, { x: c.x, y: c.y, z: c.z, yaw: c.yaw, pitch: c.pitch, roll: 0 }); E.begin(); }

/* ---------- gambar ruang pantau ---------- */
function pdoor(open = 0) { const l = World.lampAt(W.rooms[0], -1.8, 1.2, 0); E.draw(W.pdoor, { x: -2.03 + Math.sin(open) * .5, z: -.02 + (1 - Math.cos(open)) * -.5, ry: open, lamp: l }); if (G.sw && G.sw.p && !open) E.draw(W.bolt, { x: -2.03, z: -.02 }); }
function renderRoom() {
  const q = G.dead, b = opt.shake ? 1 : 0, c = E.cam, zk = G.monK * G.monK, u = q ? q.t : 0; let fade = 1; E.setFov(74 - zk * 30); c.x = 0; c.y = 1.35 - zk * .17 + Math.sin(now * 1.1) * .004 * b; c.z = .14 - zk * .62; c.yaw = G.yaw + G.px * (1 - zk); c.pitch = -.06 * (1 - zk) + G.py * (1 - zk); c.roll = 0; if (q) fade = deathCam(q);
  const left = Math.abs(wrap(c.yaw + Math.PI / 2)) < 1.75, sit = left || (q && q.k === 'pasien'); E.begin(); if (sit) { const r8 = W.rooms[8]; World.light(r8, G.sw.l ? '' : 'off'); World.draw(r8, acts(8)); if (G.sw.l) E.draw(W.tubeC); }
  World.draw(W.rooms[0], []); const open = q && q.k === 'pasien' ? Math.min(1.45, u * 3) : G.mel > 9 ? Math.min(1.3, (G.mel - 9) * .4) : 0; pdoor(open); const la = World.lampAt(W.rooms[0], 0, 1, 0);
  const dark = G.trip > 0 || (q && u > .2) || (G.sw.m && G.mel > .4); W.scr.forEach((s, i) => E.draw(dark ? W.scrO[i] : i === 0 ? (live(G.cam) || G.cam === 9 ? s : W.scrS[0]) : live(i === 1 ? 1 : 2) ? s : W.scrS[i]));
  for (const k of SWK) { if (k === 'm' && !G.melOn) continue; const s = W.sw[k], on = G.sw[k]; E.draw(W.lever, { x: 1.79, y: s.y + (on ? .06 : -.06), z: s.z, lamp: la }); E.draw(W.led[G.trip > 0 ? 0 : on ? (G.over > 0 ? 2 : 1) : usable(k) ? 0 : 0], { x: 1.835, y: s.y, z: s.z + .12, lamp: 12 }); } if (G.melOn) E.draw(W.plateM);
  if (G.trip <= 0) { const n = cap(), l = load(); for (let i = 0; i < 5; i++) E.draw(W.led[i < l ? (i < n ? 3 : 2) : 0], { x: 1.835, y: 1.84, z: (i - 2) * .1, lamp: i < n ? 22 : 2 }); }
  E.draw(W.pcal[G.night - 1]); if (G.evOn && !(mode === 'menu')) E.draw(W.ev); if (G.tel && (now % 1.9) < 1) E.draw(W.ring);
  const p = G.pat, al = G.sw.l ? World.lampAt(W.rooms[8], -5, 1, 0) + 14 : 3;
  if (!q && sit) { if (p.st === 'walk' && p.room === 8) drawPat(p.stage ? -7.4 : -12.4, 0, Math.PI / 2, { lamp: al }); else if (p.st === 'pintu') drawPat(-2.52, -.02, Math.PI / 2, { lamp: G.sw.l ? 44 : 17, open: true, tilt: .28 + Math.sin(now * .7) * .1, nopole: true, y: -.32 }); else if (G.pane > 0) drawSus(-2.8 - (5 - G.pane) * 1.4, .1, -Math.PI / 2, { back: true, lamp: al }); }
  if (G.susT > 0 && Math.abs(wrap(c.yaw - Math.PI)) < 1.2 || G.susT < 0) { drawSus(-.1, 1.35, Math.PI, { lamp: 30, tilt: .4, hp: -.1 }); }
  if (G.mel > 9) { const n = Math.min(5, ((G.mel - 9.5) / 1.3) | 0), S = [[-1.3, .1], [1.25, -.95], [-.72, -.72], [1.3, 1], [.1, 1.45]]; for (let i = 0; i < n; i++) drawPat(S[i][0], S[i][1], Math.atan2(-S[i][0], .14 - S[i][1]), { lamp: 80, nopole: i > 0, tilt: .08 * i, s: .97 }); }
  if (q) deathScene(q); const L = G.trip > 0 ? .02 : (G.sw.m ? .15 : G.lk * (.96 - G.night * .05)); E.resolve({ flash: q ? .46 : 0, flashRGB: [1, .95, .82], amb: q ? [.03, .034, .034] : [.075, .09, .08], lampRGB: [1.7, 1.78, 1.42], lampK: L, fog: [4, 6, 5], grain: 8 + G.night, vig: .7, fade, tint: q ? [1.08, .9, .84] : null, tear: G.tear }); if ($('#cv').style.transform) $('#cv').style.transform = '';
}
function deathCam(q) {
  const u = q.t, s = opt.soft ? .2 : 1, c = E.cam, to = { pasien: -Math.PI / 2, suster: Math.PI, dingin: Math.PI, kam9: Math.PI }[q.k], k = clamp((u - .1) / (q.k === 'suster' ? .8 : .42), 0, 1), e = k * k * (3 - 2 * k); c.yaw = q.y0 + wrap(to - q.y0 || 1e-3) * e; c.pitch = q.k === 'dingin' ? .34 * e : .05; c.y = 1.35; if (u > .5) { c.roll = Math.sin(u * 27) * .03 * s; c.yaw += Math.sin(u * 39) * .012 * s; } return clamp((2.15 - u) / .3, 0, 1);
}
function deathScene(q) {
  const u = q.t, j = opt.soft ? .003 : .013, J = () => R(-j, j);
  if (q.k === 'pasien') { const k = clamp((u - .45) / .28, 0, 1), x = -2.5 + k * 1.72; if (u > .2) drawPat(x + J(), .02 + J(), Math.PI / 2, { lamp: 26, open: true, reach: k, nopole: true, y: -.52, tilt: .16, hp: -.05 }); }
  else if (q.k === 'suster') { const k = clamp((u - .9) / .2, 0, 1); drawSus(J(), 1.45 - k * .62 + J(), Math.PI, { lamp: 28, tilt: .3 + k * .25, hp: 0 }); if (k > 0) E.cam.y = 1.5; }
  else if (q.k === 'dingin') { const k = clamp((u - .5) / .25, 0, 1), y = 3.4 - k * .22, z = 1.5 - k * .55; if (u > .3) { E.draw(fig.cold, { x: .05 + J(), y, z, ry: Math.PI, lamp: 26, warp: (a, b, d) => [-a, -b, d] }); E.draw(fig.coldH, { x: .05 + J(), y: y - 1.62, z: z - .05, ry: Math.PI, lamp: 28, warp: (a, b, d) => [-a, -b, d] }); } }
  else { const k = clamp((u - .7) / .5, 0, 1); E.draw(fig.me, { x: J() * .4, z: 1.15 - k * .42, ry: Math.PI, lamp: 24, y: -.24 }); E.draw(fig.meH, { x: J() * .4, y: 1.42, z: 1.1 - k * .42, ry: Math.PI, lamp: 26, warp: pitchHead(0, k * .35) }); }
}

/* ---------- putaran ---------- */
function lampTick() { if (G.ltd > 0) G.ltd -= dt; else { G.lt -= dt; if (G.lt < 0) { G.lt = R(.5, 3.5); G.ltar = Math.random() < .14 + G.night * .04 ? R(.55, .8) : 1; } } if (G.pat.st === 'pintu') G.ltar = Math.min(G.ltar, .55); G.lk += (G.ltar - G.lk) * Math.min(1, dt * 9); }
H.frame = () => {
  if (mode === 'menu') { G.yaw = Math.sin(now * .16) * .08 - .34; lampTick(); G.snapT -= dt; if (G.snapT < 0) { G.snapT = 5; G.cam = G.cam % 7 + 1; G.photo = false; renderFeed(false); E.snap(Art.T.scr[0], .42); } renderRoom(); return; }
  G.tear = Math.max(0, G.tear - dt * 1.4); G.burst = Math.max(0, G.burst - dt); if (G.face > 0) G.face -= dt; if (G.pane > 0) G.pane -= dt; if (G.susT > 0) G.susT = Math.max(0, G.susT - dt); else if (G.susT < 0) G.susT = Math.min(0, G.susT + dt); lampTick();
  if (G.dead) { G.dead.t += dt; renderRoom(); if (G.dead.t > 2.25) wake(); return; }
  G.t += dt; G.time += dt; if (G.busy > 0) { G.busy -= dt; if (G.busy <= 0) { if (G.rep) reported(); else { G.line = ''; ui(); } } }
  const hr = Math.floor(G.t / DUR[G.night] * 5); if (hr !== G.hour) { G.hour = hr; if (hr < 5) { G.ck = hr * DUR[G.night] / 5; saveGame(); fx.beep(700, .06); after(.12, () => fx.beep(700, .06)); } } if (G.t >= DUR[G.night]) return dawn();
  if (G.night < 4 && G.ev < G.night && !G.evOn && G.t > DUR[G.night] * .34) { G.evOn = true; Snd.fx.creak(src(-.8, 1.2, 1.5, 1)); cue('pintu loker di belakangmu terbuka sendiri', 0, 5); } if (G.night === 4 && G.ev < 3 && !G.evOn) G.evOn = true;
  if (G.night === 4 && !G.dipd && G.t > DUR[4] * .5) { G.dipd = 1; G.dip = 14; }
  power(); anomalies(); patient(); if (G.dead) return; phone(); morgue(); if (G.dead) return; if (G.night === 4 && !G.sw.m) cam9(); if (G.dead) return; scares(); melati(); if (mode !== 'play') return;
  const p = G.pat, near = p.st === 'pintu' ? 1 : p.st === 'walk' && p.room === 8 ? .55 + p.stage * .2 : p.st === 'walk' && [1, 5].includes(p.room) ? .2 : 0, th = Math.max(near, G.temp > 15 ? (G.temp - 13) / 9 : 0, G.k9 ? .6 : 0); amb.fear.set(th > .5 ? (th - .4) * .7 : 0, .5); if (th > .4) { G.hb -= dt; if (G.hb < 0) { G.hb = 1.15 - th * .5; Snd.fx.heart(th * .5); } }
  // gerak kepala
  const mx = now - MOUSE.t < 4 ? (MOUSE.x - .5) * .36 : 0, my = now - MOUSE.t < 4 ? (.5 - MOUSE.y) * .22 : 0; G.px += (mx - G.px) * Math.min(1, dt * 6); G.py += (my - G.py) * Math.min(1, dt * 6); G.yaw += wrap(VY[G.v] - G.yaw) * Math.min(1, dt * 9); P.yaw = G.yaw; const k0 = G.monK; G.monK = clamp(G.monK + (G.mon ? dt * 4.2 : -dt * 5), 0, 1); if ((k0 >= 1) !== (G.monK >= 1)) { ui(); if (k0 >= 1) E.snap(Art.T.scr[0], .42); }
  Snd.listen({ x: 0, y: 1.35, z: 0, yaw: G.yaw }); hudTick(); const ph = !!keys.KeyR && G.mon && G.monK >= 1; if (ph !== G.photo) { G.photo = ph; Snd.fx.paper(); }
  const h = hot(); if (h && h.hold) { G.hold = keys.KeyE || MOUSE.down ? G.hold + dt / h.hold : 0; if (G.hold >= 1) { G.hold = 0; return h.f(); } } else G.hold = 0; prompt(h ? h.t : '', G.hold); if (G.mon && G.monK >= 1) renderFeed(); else renderRoom();
};
H.menu = () => { G = fresh(); reset(); G.night = 1; G.sw.l = true; for (const a in amb) amb[a].set(a === 'hum' ? .4 : a === 'wind' ? .2 : 0, .5); G.snapT = 0; const e = store.get('ends', []); $('#rec').textContent = e.length ? `Akhir yang sudah terbuka: ${e.length} dari 4.` : ''; };
Art.make(); W = World.build(); fig = F.F; E.init($('#cv')); E.setMask('ir'); E.setAtt(1.7, .045); setupUi();
Kendali.init({ look() { }, buttons: [], pad: { 0: 'KeyE', 1: 'Space', 2: 'KeyL', 3: 'KeyT', 4: 'ArrowLeft', 5: 'ArrowRight', 7: 'KeyR', 8: 'KeyB', 9: 'Escape', 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight' }, close: [] });
/* tongkat kiri gamepad ikut menoleh */
{ let on = 0; const p0 = Kendali.poll; Kendali.poll = d => { p0(d); if (!navigator.getGamepads) return; try { for (const g of navigator.getGamepads()) if (g && g.connected && g.axes.length > 1) { const x = g.axes[0], k = Math.abs(x) > .6 ? Math.sign(x) : 0; if (k !== on) { on = k; if (k && mode === 'play') H.key(k > 0 ? 'ArrowRight' : 'ArrowLeft'); } break; } } catch (e) { } }; }
boot();
