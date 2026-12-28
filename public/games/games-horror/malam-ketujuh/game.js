'use strict';
const $ = s => document.querySelector(s), E = Engine, cam = E.cam, R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b, c, d) => Math.hypot(a - c, b - d), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/* penyimpanan dengan cadangan memori bila localStorage diblokir peramban; tetap memakai awalan 'm7_' */
const mem = {};
const store = {
  get(k, d) {
    const K = 'm7_' + k;
    try { const v = localStorage.getItem(K); if (v !== null) return JSON.parse(v); } catch (e) { }
    return K in mem ? mem[K] : d;
  },
  set(k, v) {
    const K = 'm7_' + k;
    mem[K] = v;
    try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) { }
  }
};
const opt = Object.assign({ vol: .8, sens: 1, bright: 1, q: 'auto', gpu: true, cap: true, teks: 1, soft: false, shake: true, hrtf: true, dif: 1, mutRedup: false, mutSatu: false, mutPeka: false }, store.get('opt', {}));

const RULES = [
  'Kalau terdengar kain basah diseret, padamkan senter dan diam. Itu Tamu. Jangan ditatap. Biarkan ia lewat.',
  'Kalau namamu dipanggil dari luar, jangan melangkah sampai suaranya berhenti.',
  'Lewat malam kedua, jangan sorotkan senter ke cermin.',
  'Kalau kursi goyang Nenek bergerak sendiri, pandangi terus sampai ia diam.',
  'Pintu yang sedang diketuk jangan dibuka.'
];
let G = { mode: 'menu', t: 0 }, W = null, keys = {}, P, tamu, ev, amb = {}, locked = false, drag = false, dt = 0;

/* ---------- penjadwal waktu permainan (ikut berhenti saat jeda) ---------- */
let jobs = [];
const after = (t, fn) => jobs.push({ t, fn });
function runJobs() { for (let i = jobs.length - 1; i >= 0; i--) { jobs[i].t -= dt; if (jobs[i].t <= 0) { const f = jobs.splice(i, 1)[0].fn; f(); } } }

/* ---------- teks, petunjuk arah bunyi, & catatan sesi ---------- */
let capT = 0, sndT = 0, logTeks = [];
const amanHtml = s => String(s).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));
function ingat(t) { if (!t || logTeks[logTeks.length - 1] === t) return; logTeks.push(t); if (logTeks.length > 18) logTeks.shift(); }
function arahTeks(x, z) {
  if (x === undefined || x === null || !P) return '';
  const r = wrap(Math.atan2(x - P.x, -(z - P.z)) - P.yaw), q = Math.abs(r);
  return q < .6 ? ' ▲ depan' : q > 2.5 ? ' ▼ belakang' : r > 0 ? ' ► kanan' : ' ◄ kiri';
}
function cue(t, x, z, d) {
  const arah = arahTeks(x, z);
  if (G.mode === 'play') ingat('[' + t + ']' + arah);
  if (!opt.cap) return;
  const c = $('#snd'); c.textContent = '[' + t + ']' + arah; c.style.opacity = 1;
  sndT = d || Math.max(2.4, t.length * .06);
}
function say(t, sound, d, x, z) {
  if (sound) return cue(t, x, z, d);
  if (G.mode === 'play') ingat(t);
  const c = $('#cap'); c.textContent = t; c.className = ''; c.style.opacity = 1;
  capT = d || Math.max(2.6, t.length * .065);
}
function show(id, on) { $(id).classList.toggle('on', on); }
let fadeTimer = 0;
function crossFade(ms = 360) {
  const f = $('#fade'); if (!f) return;
  clearTimeout(fadeTimer);
  f.style.transition = 'none';
  f.style.opacity = 1;
  void f.offsetWidth;
  f.style.transition = `opacity ${ms}ms ease-out`;
  fadeTimer = setTimeout(() => { f.style.opacity = 0; }, 32);
}
function setPadMode(on) {
  const r = document.documentElement;
  if (on) { if (r.dataset.pad !== '1') { r.dataset.pad = '1'; G.ps = null; } }
  else if (r.dataset.pad) { delete r.dataset.pad; G.ps = null; }
}
function updClosetCue() {
  const slat = $('#slat'), cueEl = $('#clCue'), air = $('#air');
  if (!slat || !cueEl) return;
  const hiding = G.mode === 'play' && !!P && !!P.hide;
  slat.style.display = hiding ? 'block' : 'none';
  if (air) air.classList.toggle('low', !!(P && (P.air < .35 || (tamu && tamu.peer > 0 && !P.holding))));
  let txt = '', cls = '';
  if (hiding) {
    const peer = !!(tamu && tamu.peer > 0), near = (G.near || 0) > .35;
    slat.classList.toggle('peer', peer);
    slat.classList.toggle('near', !peer && near);
    slat.classList.toggle('soft', !!opt.soft);
    if (peer) { txt = P.holding ? 'Di luar celah — terus tahan napas' : 'Napas tepat di luar celah!'; cls = 'on'; }
    else if (near) { txt = 'Ada langkah di depan lemari'; cls = 'on'; }
  } else {
    slat.classList.remove('peer', 'near', 'soft');
    if (G.mode === 'play' && ev && ev.knock) { txt = 'Pintu sedang diketuk — jangan dibuka'; cls = 'on'; }
    else if (G.mode === 'play' && tamu && tamu.st === 'tanda' && tamu.jbk !== null && W && W.hides && W.hides[tamu.jbk] && dist(P.x, P.z, W.hides[tamu.jbk].x, W.hides[tamu.jbk].z) < 4.2) { txt = 'Suara napas dari dalam lemari'; cls = 'on'; }
  }
  if (cueEl.textContent !== txt) cueEl.textContent = txt;
  cueEl.className = cls ? (opt.soft ? 'on soft' : 'on') : '';
}

/* ---------- alur malam, mutator, ruang akustik, & orientasi awal ---------- */
/* tingkat kesulitan: Santai, Biasa, Kelam
   peka: kepekaan Tamu; kejar: kecepatan lari; jeda: detik sebelum ia berlari; lihat: jarak ia masih tahu lemarimu; nyawa: batas tertangkap; endus: harus tahan napas saat ia lewat di sampingmu */
const TK = [{ peka: .55, kejar: 1.8, jeda: 2.2, lihat: 2, nyawa: 5 }, { peka: 1, kejar: 2.3, jeda: 1.4, lihat: 3.4, nyawa: 3 }, { peka: 1.35, kejar: 2.7, jeda: .9, lihat: 4.5, nyawa: 3, endus: 1 }];
const tk = () => {
  const b = TK[G.dif ?? 1], m = G.mut || {};
  return {
    peka: b.peka * (m.peka ? 1.35 : 1),
    kejar: b.kejar + (m.peka ? .28 : 0),
    jeda: b.jeda * (m.peka ? .78 : 1),
    lihat: b.lihat + (m.peka ? .9 : 0),
    nyawa: m.satu ? 1 : b.nyawa,
    endus: b.endus
  };
};
function mutDipilih() { return { redup: !!opt.mutRedup, satu: !!opt.mutSatu, peka: !!opt.mutPeka }; }
function mutLabel(m) {
  if (!m) return '';
  const a = [];
  if (m.redup) a.push('Senter Redup');
  if (m.satu) a.push('Satu Nyawa');
  if (m.peka) a.push('Tamu Lebih Peka');
  return a.join(', ');
}
function syncMutUI() {
  const r = $('#mutRedup'), s = $('#mutSatu'), p = $('#mutPeka');
  if (r) r.checked = !!opt.mutRedup;
  if (s) s.checked = !!opt.mutSatu;
  if (p) p.checked = !!opt.mutPeka;
  const ml = mutLabel(mutDipilih()), note = $('#mutNote');
  if (note) { note.hidden = !ml; note.textContent = ml ? 'Mutator aktif: ' + ml : ''; }
}
function syncRoom() {
  const k = G.mode === 'menu' || !P ? 'hall' : P.hide ? 'closet' : (G.rite && P.x < -1.12 && P.z < -11.1) ? 'locked' : 'hall';
  Snd.setRoom(k);
}
function updOb() {
  const el = $('#ob'); if (!el) return;
  if (G.mode !== 'play' || G.night !== 1 || G.rite || !P || P.hide || G.ob < 0 || G.ob > 2) { el.style.opacity = 0; return; }
  G.obT = (G.obT || 0) + dt;
  if (G.ob === 2 && G.obT > 24) { el.style.opacity = 0; return; }
  const hp = Kendali.hp();
  const teks = G.ob === 0 ? (hp ? 'Ketuk Senter untuk mematikan atau menyalakan' : '[F] Senter')
    : G.ob === 1 ? (hp ? 'Ketuk Aksi untuk membaca kertas pamali di dinding' : '[E] Baca kertas pamali di dinding')
      : 'Periksa lorong, lalu keluar pintu dapur bila semua wajar';
  if (el.textContent !== teks) el.textContent = teks;
  el.style.opacity = G.obT < .35 ? .2 : .84;
}
function save() { if (G.jenis !== 'cerita') return; const o = {}; for (const k of ['night', 'mistakes', 'caught', 'anger', 'plan', 'used', 'found', 'lost', 'hist', 'name', 'an', 'dif', 'rt5', 'kafan', 'sdh', 'bohong', 'jebak', 'jm', 'jenis', 'mut']) o[k] = G[k]; store.set('save', G.night > 1 ? o : null); }
function newGame(sv, jenis = 'cerita') {
  Snd.init(); Snd.hrtf = opt.hrtf; Snd.setVol(opt.vol); Snd.resume();
  const first = !store.get('done', false), mid = first ? [true, Math.random() < .5, true, false] : [true, true, false, Math.random() < .5].sort(() => Math.random() - .5);
  const mut = mutDipilih();
  G = { mode: 'play', t: 0, night: 1, mistakes: 0, caught: 0, anger: 0, plan: [false, ...mid, true, false], used: [], found: [], name: ($('#nm').value.trim() || 'Cucu'), lost: [], flash: true, dif: opt.dif, jenis, bohong: [], jebak: 0, mut, ob: -1, obT: 0, didRetWhisp: 0 };
  if (first) G.plan[1] = true; else if (jenis === 'cerita') { G.plan[0] = Math.random() < .5; G.bohong = [0, 1, 2, 3, 4].sort(() => Math.random() - .5).slice(0, 2); }
  if (jenis !== 'cerita') Cerita.siapkan();
  const cont = sv && sv.night > 1; if (cont) Object.assign(G, sv);
  if (!G.mut) G.mut = { redup: false, satu: false, peka: false };
  if (jenis === 'cerita' && !cont && first && !store.get('ob', false)) { G.ob = 0; G.obT = 0; }
  store.set('name', $('#nm').value.trim()); logTeks = []; jobs = [];
  if (!amb.drone) for (const k of ['drone', 'crickets', 'wind', 'fear', 'hum', 'breath']) amb[k] = Snd.loop(k);
  if (!G.tamuSnd) G.tamuSnd = Snd.at(0, 0, -50, { ref: 1.1, roll: 1.25 });
  show('#menu', false); show('#pause', false); $('#hud').classList.add('show', 'on'); crossFade(360);
  Kendali.terang(); lock();
  const ml = mutLabel(G.mut), mSub = ml ? `\nMutator: ${ml}.` : '';
  const ret = Cerita.infoKembali();
  if (cont) card('Malam ' + G.night, 'Kamu kembali. Rumah ini sudah menunggu.' + mSub, () => G.rt5 ? Cerita.mulai() : startNight(false));
  else if (jenis !== 'cerita') card(jenis === 'harian' ? 'Tantangan harian' : 'Tanpa akhir', (jenis === 'harian' ? 'Tujuh putaran. Hari ini semua orang mendapat rumah yang sama.' : 'Terus sampai rumah ini menang.') + mSub, () => startNight(true));
  else if (!first) card('Malam 1', (ret.jam && ret.ends.length ? `Kamu pergi pukul ${ret.jam}. Rumah ini belum lupa.\nMalam ini pun boleh jadi sudah berubah.` : ret.ends.some(k => k !== 'tamu') ? 'Kamu sudah pernah keluar dari sini. Rumah ini belum lupa.\nMalam ini pun boleh jadi sudah berubah.' : 'Kamu kembali dengan nama yang sama. Malam ini pun boleh jadi sudah berubah.') + mSub, () => startNight(true), 4600);
  else card('Malam 1', 'Hafalkan rumah ini. Senter: F. Baca kertas di dinding.' + mSub, () => startNight(true));
}
function pickAnom(has) {
  if (!has) return null;
  const dark = G.night === 6, halus = x => !x[3] || (G.jenis === 'tanpa' ? G.babak > 5 : G.dif === 2);
  let a = World.ANOM.filter(x => !G.used.includes(x[0]) && halus(x) && !(dark && x[2]));
  if (!a.length) { G.used = []; a = World.ANOM.filter(x => halus(x) && !(dark && x[2])); }
  const x = a[Math.random() * a.length | 0][0]; G.used.push(x); return x;
}
function startNight(fresh) {
  jobs = []; G.rite = 0;
  if (fresh) G.an = G.jenis === 'cerita' ? pickAnom(G.plan[G.night - 1]) : Cerita.pilih();
  G.dark = G.night === 6; W = World.build(G.an, G.night, G.mistakes, G.dark);
  P = { x: 0, z: -.8, yaw: 0, pitch: 0, v: 0, bob: 0, st: 1, hide: null, step: 0, air: 1, leak: 0, wasHold: false, exhT: 0 };
  G.mode = 'play'; G.nt = 0; G.flash = true; G.fl = 1; G.flPose = 1; G.flKick = 0; G.door = null; G.far = false; G.sway = 0; G.tear = 0; G.lampK = 1; G.quiet = 0; G.near = 0; G.reda = 0; G.petir = 0;
  G.habit = { runT: 0, rushMirror: 0, rushFront: 0, inspected: 0 };
  G.lintas = Cerita.lintasGim();
  tamu = { st: 'sepi', x: 0, z: 9, ry: 0, det: 0, cool: 0, vis: 0, head: 0 };
  ev = { call: null, chair: null, knock: null, mirror: 0, spawnAt: plan(), did: {}, rockA: 0, rockV: 0, final: 0, next: R(9, 16), distant: G.night >= 2 && G.night !== 4 ? R(12, 26) : 1e9, drip: R(11, 24), petir: G.night >= 2 ? R(26, 54) : 1e9 };
  G.surat = Cerita.letak();
  const ml = mutLabel(G.mut);
  $('#ngt').textContent = (G.jenis === 'cerita' ? 'Malam ' + G.night : 'Putaran ' + (G.babak + 1)) + (ml ? ' · Tantangan' : '');
  for (const k in amb) amb[k].set(0, .1);
  amb.drone.set(.32 + G.night * .035, 2); amb.crickets.set(G.night === 5 ? .25 : 1, 2); amb.wind.set(.14, 2);
  $('#fade').style.opacity = 0; $('#air').style.display = 'none';
  const cc = $('#clCue'); if (cc) { cc.textContent = ''; cc.className = ''; }
  crossFade(320);
  if (G.night === 7) say('Ada baris baru di kertas pamali. Dan sebuah buku di samping pintu.', false, 5);
  if (G.night === 3 && G.bohong.length) say('Tulisan di kertas pamali agak berbeda malam ini.', false, 5);
  lampSet(); E.setAtt((1.2 - G.night * .045) * (G.mut && G.mut.redup ? .72 : 1), .012); Hor.reset(); resetFeel(); syncRoom(); Kendali.terang(); save();
}
/* kapan Tamu datang pada malam ini; null berarti menunggu pelanggaran */
function plan() {
  const n = G.night, a = G.anger, pk = G.mut && G.mut.peka ? .78 : 1;
  if (n === 7) return null;
  if ((G.dif === 2 || (G.mut && G.mut.peka)) && n > 1) return { corner: Math.random() < .5, t: R(16, 34) * pk };
  if (a >= 2) return { corner: true, t: R(16, 40) / (1 + a * .15) * pk };
  if (n === 1) return null;
  if (n === 4 || n === 6) return { corner: true, t: R(30, 50) * pk };
  if (a > 0 && n >= 3) return { corner: Math.random() < .5, t: R(24, 50) / (1 + a * .3) * pk };
  return null;
}
function card(h, p, fn, ms = 3000) {
  G.mode = 'card'; jobs = []; clearVM();
  $('#card h2').textContent = h; $('#card p').textContent = p;
  show('#card', true); $('#slat').style.display = 'none'; $('#slat').className = ''; $('#air').style.display = 'none';
  const cc = $('#clCue'); if (cc) { cc.textContent = ''; cc.className = ''; }
  $('#pr').textContent = ''; $('#cap').style.opacity = 0; $('#snd').style.opacity = 0;
  const ob = $('#ob'); if (ob) ob.style.opacity = 0;
  for (const k in amb) amb[k].set(0, .2);
  G.next = { t: ms / 1000, fn: () => { show('#card', false); fn(); } };
}
function decide(back) {
  if (G.ob >= 0) { G.ob = -1; store.set('ob', true); const ob = $('#ob'); if (ob) ob.style.opacity = 0; }
  if (G.habit) Cerita.catatTabiat(G.habit.runT, G.habit.rushMirror, G.habit.rushFront);
  const wrong = G.an ? !back : back; if (G.jenis !== 'cerita') return Cerita.putus(wrong); const a = World.ANOM.find(x => x[0] === G.an);
  if (!wrong) {
    if (a && !G.found.includes(a[0])) { G.found.push(a[0]); const s = store.get('seen', []); if (!s.includes(a[0])) { s.push(a[0]); store.set('seen', s); } }
    G.night++; if (G.night === 6 && !G.sdh) { G.sdh = 1; G.rt5 = 1; return card('Pukul 03.00', 'Kamu terbangun di lorong.\nDari kamar yang terkunci, terdengar kain digeser.', Cerita.mulai, 4600); }
    const lines = ['', '', 'Rumah mengenalimu.', 'Tidurmu tidak nyenyak.', 'Ada yang ikut menghitung.', 'Jangan percaya ingatanmu.', 'Listrik padam sejak magrib.', 'Malam terakhir.'];
    card('Malam ' + G.night, lines[G.night], () => startNight(true));
  } else {
    G.mistakes++; G.anger++; G.plan[G.night - 1] = Math.random() < .6;
    card('Rumah ingat', (G.an ? 'Ada yang berubah, dan kamu melewatinya.' : 'Tidak ada yang berubah. Kamu berbalik karena takut.') + '\n' + (G.mistakes <= 4 ? 'Satu lampu tidak akan menyala lagi.' : 'Tamu semakin dekat.'), () => startNight(true), 4600);
  }
}
function violate(why) {
  G.anger++; say(why, false, 4); Snd.fx.sting(opt.soft ? .28 : .55);
  G.tear = opt.soft ? .2 : .7; G.flick = .9;
  addShock(.68, -.024, (Math.random() < .5 ? -1 : 1) * .018);
  Kendali.rumble(.55, .72, 145);
  if (tamu.st === 'sepi') sign(R(3.2, 6.2)); else tamu.det = Math.min(1, tamu.det + .5);
}

/* ---------- Tamu ---------- */
const NODE = () => [[0, -.7], [0, -4.5], [0, -9], [.15, -13.85], [5, -14.15], [W.XE - .7, -14], [-1.1, -9], [-2.9, -9.6]];
const LINK = [[1], [0, 2], [1, 3, 6], [2, 4], [3, 5], [4], [2, 7], [6]];
function route(a, b) { const q = [[a]], s = new Set([a]); while (q.length) { const p = q.shift(), l = p[p.length - 1]; if (l === b) return p; for (const n of LINK[l]) if (!s.has(n)) { s.add(n); q.push([...p, n]); } } return [a]; }
function nearest(x, z) { const N = NODE(); let b = 0, d = 1e9; N.forEach((n, i) => { const e = dist(x, z, n[0], n[1]) + (World.blocked(x, z, n[0], n[1]) ? 8 : 0); if (e < d) { d = e; b = i; } }); return b; }
function sign(t) {
  tamu.st = 'tanda'; tamu.t = t; tamu.from = null; tamu.jbk = Cerita.jebakan(); tamu.nf = 0; tamu.tj = 0; tamu.snd = .3;
  if (tamu.jbk !== null) tamu.t = R(13, 18);
  Snd.duck(R(1.1, 2.0)); amb.crickets.set(0, .4); amb.wind.set(.05, 1);
}
function rusherScore() {
  const h = G.habit || {}, tb = Cerita.tabiat();
  return (h.runT > 4.2 ? 1 : 0) + (h.rushFront ? 1 : 0) + (h.rushMirror ? 1 : 0) + ((tb.lari + tb.buru) >= 2.6 ? 1 : 0);
}
function spawn() {
  const N = NODE(), jauh = [0, 5].filter(i => dist(P.x, P.z, N[i][0], N[i][1]) > 6);
  let ok = jauh.filter(i => World.blocked(P.x, P.z, N[i][0], N[i][1]));
  if (!ok.length) ok = jauh.filter(i => !G.flash || P.hide || !looking(N[i][0], N[i][1], .8));
  if (!ok.length) return false;
  ok.sort((a, b) => dist(P.x, P.z, N[b][0], N[b][1]) - dist(P.x, P.z, N[a][0], N[a][1]));
  const f = ok[0];
  Object.assign(tamu, { st: 'intai', x: N[f][0], z: N[f][1], from: f, to: f ? 0 : 5, det: 0, t: 0, wait: 1.5, dragT: 0, paused: false, vis: 1, life: 0, ambushNode: -1, ambush: 0, ambushing: 0, ambBr: 0, ambCue: 0 });
  const hint = nearest(P.x, P.z);
  tamu.path = hint >= 6 && Math.random() < .8 ? [...route(f, 7), ...route(7, tamu.to).slice(1)] : route(f, tamu.to);
  /* Tamu mempelajari pemain yang sering berlari/tergesa: menunggu senyap di balik sudut dengan isyarat napas yang adil */
  const rs = rusherScore();
  if (rs >= 2 || (rs >= 1 && (G.night >= 3 || (G.mut && G.mut.peka)))) {
    const cands = [4, 2, 3, 1].filter(i => tamu.path.includes(i) && dist(P.x, P.z, N[i][0], N[i][1]) > 4.2 && World.blocked(P.x, P.z, N[i][0], N[i][1]));
    if (cands.length) { tamu.ambushNode = cands[0]; tamu.ambush = R(5.8, 9.2); }
  }
  return true;
}
function los() { return !World.blocked(tamu.x, tamu.z, P.x, P.z); }
function looking(x, z, c = .93) { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(P.yaw) - dz * Math.cos(P.yaw)) / d > c; }
function go(x, z, v) { const d = dist(tamu.x, tamu.z, x, z), s = Math.min(d, v * dt); if (d > .01) { tamu.x += (x - tamu.x) / d * s; tamu.z += (z - tamu.z) / d * s; const a = Math.atan2(x - tamu.x, z - tamu.z); if (d > .05) tamu.ry += wrap(a - tamu.ry) * Math.min(1, dt * 5); } return d < .12; }
function updBreath(holdReq) {
  const hold = (holdReq || !!P.hide) && keys.Space && P.air > 0;
  if (hold && !P.wasHold) Snd.fx.inhale();
  else if (!hold && P.wasHold) { Snd.fx.exhale(P.air < .14); P.exhT = 1.25; }
  P.wasHold = hold; P.holding = hold;
  P.air = clamp(P.air + (hold ? -dt / 6 : dt / 3), 0, 1);
  if (hold && P.air < .45) {
    G.hbAir = (G.hbAir || 0) - dt;
    if (G.hbAir < 0) { G.hbAir = .55 + P.air * .8; Snd.fx.heart(.28 + (1 - P.air) * .35); Kendali.rumble(.14, .22 + (1 - P.air) * .18, 70); }
  }
  const bar = $('#air');
  if (holdReq || P.air < .98) { bar.style.display = 'block'; bar.firstChild.style.width = Math.round(P.air * 100) + '%'; }
  else bar.style.display = 'none';
  if (amb.breath) {
    if (P.hide && !hold) {
      const k = clamp(G.near || 0, 0, 1);
      amb.breath.set(.05 + k * .13, .35);
      amb.breath.rate(.32 + k * .46);
    } else amb.breath.set(0, .12);
  }
  return hold;
}
function updTamu() {
  const t = tamu;
  if (t.st === 'sepi') { t.cool -= dt; amb.fear.set(0, .8); updBreath(false); return; }
  const d = dist(t.x, t.z, P.x, P.z), see = t.st !== 'tanda' && los(), moving = P.v > .3;
  if (t.st === 'tanda') {
    updBreath(false);
    if (t.jbk !== null) {
      const h = W.hides[t.jbk], hd = dist(P.x, P.z, h.x, h.z);
      t.nf = (t.nf || 0) - dt;
      if (hd < 5.2 && t.nf <= 0) {
        t.nf = 1.6;
        Snd.voice('hau', 55, Snd.once(h.x, 1.3, h.z, { ref: 1.4 }, 3), { whisper: true, breath: 1.7, step: .5, g: 1 });
        if (!t.tj) { t.tj = 1; Snd.fx.creak(Snd.once(h.x, 1.1, h.z, { ref: 1.6 })); cue('napas berat dari dalam lemari', h.x, h.z, 3.6); }
      }
    }
    t.t -= dt; t.snd = (t.snd || 0) - dt;
    if (t.snd < 0) {
      t.snd = R(2.3, 3.1);
      const N = NODE(), i = dist(P.x, P.z, N[0][0], N[0][1]) > dist(P.x, P.z, N[5][0], N[5][1]) ? 0 : 5;
      const sx = N[i][0], sz = N[i][1] + (i ? 0 : 2);
      Snd.fx.drag(Snd.once(sx, .2, sz, { ref: 1.6 }), .7);
      if (!t.told) { cue('kain basah diseret', sx, sz, 3); t.told = 1; }
    }
    if (t.t < 0 && t.jbk !== null) {
      const h = W.hides[t.jbk]; t.jbk = null; t.tj = 0;
      Snd.fx.creak(Snd.once(h.x, 1, h.z, { ref: 2 }));
      cue('pintu lemari terbuka sendiri', h.x, h.z, 2.8);
      say('Lemari itu terbuka sendiri. Sudah kosong.', false, 3.5);
      t.x = 0; t.z = 9; vanish();
      if (G.dif) { t.cool = G.dif === 2 ? 4 : 14; if (G.night < 7) ev.spawnAt = { corner: false, t: G.nt + (G.dif === 2 ? R(5, 10) : R(16, 26)) }; }
      return;
    }
    if (t.t < 0) { if (!spawn()) t.t = 1.5; }
    return;
  }
  // bunyi khas selalu berasal dari posisi sebenarnya
  G.tamuSnd.move(t.x, .3, t.z); G.tamuSnd.muffle(see ? 0 : .55);
  const N = NODE(); t.life += dt; t.dragT -= dt; const walk = !t.paused;
  if (walk && t.dragT < 0) {
    t.dragT = t.st === 'buru' ? .42 : 1.25;
    Snd.fx.drag(G.tamuSnd.in, t.st === 'buru' ? 1 : .75);
    if (d < 8 && (t.cueT = (t.cueT || 0) - 1) <= 0) { t.cueT = t.st === 'buru' ? 3 : 2; cue('kain basah diseret', t.x, t.z, 2); }
  }
  let k = t.st === 'buru' ? 1 : clamp(1.15 - d / 11, 0, 1) * (see ? 1 : .55);
  G.near = k; amb.fear.set(k * k * .85, .3);
  if (k > .35) { G.hb = (G.hb || 0) - dt; if (G.hb < 0) { G.hb = 1.05 - k * .55; Snd.fx.heart(k * .6); if (k > .5) Kendali.rumble(.15 + k * .14, .25 + k * .32, 95); } }
  if (d < 2.4 && Math.random() < dt * .7) Snd.voice('aaauu', 58, G.tamuSnd.in, { whisper: true, breath: 1.4, step: .4, g: .8 });

  if (t.peer > 0) return peer(t);
  if (P.hide && P.unseen && !t.sniff && d < 2.5 && t.st !== 'mundur') {
    t.sniff = 1; t.peer = R(3.4, 4.8); P.leak = 0; amb.crickets.set(0, .1);
    Snd.fx.creak(G.tamuSnd.in); cue('kayu lemari berderit; ia mendekat', t.x, t.z, 2.8);
    return;
  }
  if (t.st === 'intai') {
    let g = -.22; const light = G.flash && !P.hide;
    if (P.hide) g = G.flash ? .5 : -.5;
    else {
      if (see && d < 11 && light) g = .55 + (11 - d) * .07; else if (light && d < 4) g = .3;
      if (moving && d < 7) g = Math.max(g, 0) + (P.run ? 1 : .38) * (see ? 1 : .5);
      if (see && !light && d < 7 && looking(t.x, t.z, .9)) g = Math.max(g, 0) + .3;
    }
    t.det = clamp(t.det + g * dt * (g > 0 ? tk().peka : 1), 0, 1);
    if (t.det > .55 && !t.warn) { t.warn = 1; t.paused = true; t.wait = 1.1; Snd.voice('aaa', 52, G.tamuSnd.in, { breath: .8, g: .8 }); cue('Ia berhenti', t.x, t.z, 2.4); }
    if (t.det >= 1 || t.ketahuan) {
      t.ketahuan = 0; t.st = 'buru'; t.t = 0; t.lostT = 0; t.paused = false;
      Snd.fx.sting(opt.soft ? .35 : 1); G.tear = opt.soft ? .25 : 1; say('Ia melihatmu', false, 2);
      addShock(.9, -.032, .022); Kendali.rumble(.7, .9, 180); return;
    }
    if (t.cium > 0) {
      t.cium -= dt; const hold = updBreath(true);
      if (!hold && (P.leak += dt) > 1.3) { t.cium = 0; t.ketahuan = 1; P.holding = false; return; }
    } else updBreath(false);
    if (t.ambushing > 0) {
      t.ambushing -= dt; t.paused = true; t.ambBr = (t.ambBr || 0) - dt;
      if (d < 6.8 && t.ambBr <= 0) {
        t.ambBr = 2.05;
        Snd.voice('haa', 58, G.tamuSnd.in, { whisper: true, breath: 1.5, step: .42, g: .68 });
        if (!t.ambCue) { t.ambCue = 1; cue('napas tertahan di balik sudut', t.x, t.z, 2.6); }
      }
      if (see || d < 4.4) t.head = wrap(Math.atan2(P.x - t.x, P.z - t.z) - t.ry);
      if (see && d < 4.2 && (P.run || G.flash)) { t.ambushing = 0; t.det = Math.min(1, t.det + .42); }
      if (t.ambushing <= 0) t.paused = false;
      return;
    }
    if (t.wait > 0) { t.wait -= dt; t.paused = true; if (see || d < 2) t.head = wrap(Math.atan2(P.x - t.x, P.z - t.z) - t.ry); if (t.wait <= 0) t.paused = false; return; }
    t.head *= .95; t.paused = false;
    if (d < 1.7 && !t.sniff) {
      t.sniff = 1; t.wait = R(2, 4);
      if (tk().endus && !P.hide) { t.cium = t.wait; P.leak = 0; Snd.voice('hau', 55, G.tamuSnd.in, { whisper: true, breath: 1.7, step: .5, g: 1 }); cue('Ia mengendus', t.x, t.z, 2.2); }
      return;
    }
    const ni = t.path[0], n = N[ni];
    if (go(n[0], n[1], .95 + Math.min(.35, G.anger * .06))) {
      t.path.shift(); if (!t.path.length) return leave();
      if (t.ambushNode === ni && t.ambush > 0 && !see && d > 3.0) {
        t.ambushing = t.ambush; t.ambush = 0; t.ambBr = .35; t.ambCue = 0;
      } else t.wait = Math.random() < .5 ? R(.6, 2) : 0;
    }
  } else if (t.st === 'buru') {
    updBreath(false);
    t.t += dt; const hid = P.hide && t.t - P.hideAt > 0 && P.unseen; t.head = 0;
    let gx = P.x, gz = P.z;
    if (!see) {
      const a = nearest(t.x, t.z), b = nearest(P.x, P.z), r = route(a, b);
      const i = dist(t.x, t.z, N[r[0]][0], N[r[0]][1]) < .35 || (r.length > 1 && !World.blocked(t.x, t.z, N[r[1]][0], N[r[1]][1])) ? 1 : 0;
      const n = N[r[Math.min(i, r.length - 1)]]; gx = n[0]; gz = n[1];
    }
    if (hid) { t.lostT += dt * 1.4; t.paused = t.lostT > 1.5; if (!t.paused) go(gx, gz, 1.6); }
    else {
      t.paused = false; go(gx, gz, t.t < tk().jeda ? .5 : tk().kejar + Math.min(.3, G.anger * .05));
      if (!see && !G.flash && P.v < .3) t.lostT += dt; else if (!see) t.lostT += dt * .35; else t.lostT = 0;
      if (d < .85 && t.t > tk().jeda) return caught();
    }
    if (t.lostT > 4 || t.t > 26) { say('Ia kehilangan jejakmu', false, 3); leave(); }
  } else if (t.st === 'mundur') {
    updBreath(false);
    t.paused = false; const n = N[t.path[0]]; if (n && go(n[0], n[1], 1.6)) t.path.shift();
    if (!t.path.length || (!see && t.life > 2.5)) vanish();
  }
}
/* ia berhenti di depan lemari dan mendekatkan wajah; pemain harus menahan napas */
function peer(t) {
  const h = P.hide, k = h && (h.ry ? -1 : 1);
  if (!h) { t.peer = 0; t.st = 'buru'; t.t = 1; return; }
  t.paused = go(h.x, h.z + k * 1.16, 1.5); t.head = 0;
  if (!t.paused) { updBreath(false); return; }
  t.ry += wrap((h.ry ? 0 : Math.PI) - t.ry) * Math.min(1, dt * 6);
  t.lean = Math.min(1, (t.lean || 0) + dt * 1.1); t.peer -= dt;
  const hold = updBreath(true);
  if (!hold && t.lean > .5) P.leak += dt;
  t.br = (t.br || 0) - dt;
  if (t.br < 0) { t.br = 1.8; if (!Snd.rekam('napas_tamu', G.tamuSnd.in, .95)) Snd.voice('hau', 55, G.tamuSnd.in, { whisper: true, breath: 1.7, step: .5, g: 1 }); cue('napas tepat di luar celah lemari', t.x, t.z, 1.6); }
  if (P.leak > (G.peered ? .75 : 1.5)) return caught();
  if (t.peer <= 0) { G.peered = 1; t.lean = 0; P.holding = false; leave(); say('Ia pergi. Kamu boleh bernapas.', false, 3); }
}
function leave() {
  const i = nearest(tamu.x, tamu.z), e = tamu.st === 'intai' ? tamu.to : (dist(P.x, P.z, 0, 0) > dist(P.x, P.z, W.XE, -14) ? 0 : 5);
  tamu.path = route(i, e); tamu.st = 'mundur'; tamu.life = 0; tamu.det = 0;
  if (tamu.path.length < 2) vanish();
}
function vanish() {
  if (los() && !World.blocked(tamu.x, tamu.z, P.x, P.z)) { G.flick = .7; G.tear = opt.soft ? .18 : .5; }
  const wasPeak = tamu.st === 'buru' || tamu.st === 'mundur' || tamu.sniff;
  tamu.st = 'sepi'; tamu.vis = 0; tamu.told = tamu.warn = tamu.sniff = tamu.cium = tamu.ketahuan = tamu.peer = tamu.lean = 0;
  tamu.cool = R(30, 45); G.near = 0;
  /* jeda napas terjamin sesudah kejaran/pertemuan puncak */
  if (wasPeak) G.reda = Math.max(G.reda || 0, R(16, 24) * (G.dif === 2 ? .72 : 1));
  amb.crickets.set(G.night === 5 ? .25 : .85, 3); amb.wind.set(.14, 2);
  ev.spawnAt = G.anger > 1 && G.night < 7 ? { corner: false, t: G.nt + R(32, 55) } : null;
}
const DIE = [1.6, 3.5, 3.7];
function shriek() { amb.fear.set(1, .02); Snd.fx.scream(opt.soft ? .35 : 1); G.tear = opt.soft ? .2 : 1; G.hit = G.dt; addShock(1, -.04, .028); Kendali.rumble(.7, .9, 180); }
function caught() {
  G.dk = Math.min(2, G.caught); G.caught++; G.mode = 'dead'; G.dt = 0; G.hit = 0; jobs = []; Hor.clear();
  tamu.peer = tamu.cium = tamu.lean = 0;
  if (G.dk) Snd.duck(3.4);
  if (G.dk === 0) shriek();
  else {
    G.hit = null; amb.fear.set(0, .05); for (const k in amb) amb[k].set(0, .05);
    if (G.dk === 1) { Snd.noise({ f: 160, d: .5, g: opt.soft ? .7 : 1.2 }); Snd.tone({ f: 90, f2: 30, d: .6, g: opt.soft ? .55 : .9 }); Snd.fx.drag(null, .9); addShock(.85, -.03, .025); Kendali.rumble(.7, .9, 180); }
    else { Snd.fx.click(); Kendali.rumble(.15, .05, 35); }
  }
  $('#slat').style.display = 'none'; $('#slat').className = ''; $('#air').style.display = 'none';
  const cc = $('#clCue'); if (cc) { cc.textContent = ''; cc.className = ''; }
  P.hide = null; syncRoom(); clearVM();
}

/* ---------- kejadian pamali & foley rumah ---------- */
function updEvents() {
  const n = G.night, e = ev, far = P.z < -12; if (far) G.far = true;
  if (e.spawnAt && tamu.st === 'sepi' && !Hor.busy && tamu.cool <= 0 && (G.reda || 0) <= 0 && ((e.spawnAt.corner && far) || G.nt > e.spawnAt.t)) {
    e.spawnAt = null; sign(R(3.2, 9.2) / (1 + G.anger * .35));
  }
  if (G.nt > e.distant && tamu.st === 'sepi') {
    e.distant = 1e9; const dx = R(-1, 1);
    Snd.fx.drag(Snd.once(dx, .3, 4, { ref: 2 }), .5); cue('kain diseret, jauh', dx, 4, 2.8);
  }
  const busy = e.call || (e.chair && e.chair.on) || tamu.st !== 'sepi' || e.knock || Hor.busy;
  // panggilan nama
  if (!e.did.call && n >= 2 && n < 7 && P.z < -6.2 && !busy && G.nt > 6 && (G.reda || 0) <= 0) {
    e.did.call = 1; if (n === 2 || Math.random() < .55) e.call = { t: 0, n: 2 + (Math.random() * 3 | 0), nx: .1, grace: 1.2, moved: 0 };
  }
  if (e.call) {
    const c = e.call; c.t += dt; c.nx -= dt; c.grace -= dt;
    if (c.nx < 0) {
      if (c.n-- > 0) {
        const s = Snd.once(5, 1.4, -8, { ref: 2.4 }, 6);
        if (!Snd.rekam('panggil', s, .9)) Snd.voice(G.name + ' ' + (c.n % 2 ? 'sini' : ''), 172, s, { step: .3, size: 1.12, g: .75, breath: .25 });
        cue('suara memanggil dari luar', 5, -8, 2.6);
        say('“' + G.name + (c.n % 2 ? '… sini, Nak…”' : '…”'), false, 2.8);
        c.nx = R(3, 5.6);
      } else { e.call = null; cue('suaranya berhenti', 5, -8, 2); }
    }
    if (e.call && c.grace < 0 && P.v > .4) c.moved += dt;
    if (e.call && c.moved > .45) { e.call = null; violate('Kamu melangkah saat dipanggil.'); }
  }
  // cermin
  if (n >= 3 && G.flash && dist(P.x, P.z, 6.1, -14.9) < 3.4 && looking(6.1, -14.95, .955) && P.x > 1) {
    e.mirror += dt; G.tear = Math.max(G.tear, e.mirror * (opt.soft ? .22 : .5));
    if (e.mirror > .9 && !e.did.mir) { e.did.mir = 1; violate('Bayanganmu di cermin tidak ikut memegang senter.'); }
  } else e.mirror = Math.max(0, e.mirror - dt);
  // kursi goyang
  const cs = !World.blocked(P.x, P.z, W.rock.x, W.rock.z) && dist(P.x, P.z, W.rock.x, W.rock.z) < 8;
  if (!e.did.chair && n >= 4 && n < 7 && cs && !busy && G.nt > 8) {
    e.did.chair = 1; if (n === 4 || Math.random() < .5) { e.chair = { on: true, t: R(5, 9), away: -1.6, c: 0 }; cue('kayu kursi goyang berderit', W.rock.x, W.rock.z, 2.8); }
  }
  if (e.chair && e.chair.on) {
    const c = e.chair; c.c -= dt; e.rockA = Math.sin(G.t * 3.4) * .19;
    if (c.c < 0) { c.c = .92; Snd.fx.creak(Snd.once(W.rock.x, .5, W.rock.z, { ref: 1.6 })); }
    if (cs && looking(W.rock.x, W.rock.z, .8)) { c.t -= dt; c.away = Math.min(0, c.away); } else c.away += dt;
    if (c.t < 0) { c.on = false; cue('kursi itu diam', W.rock.x, W.rock.z, 2.2); }
    else if (c.away > 1.5) { c.on = false; violate('Kamu membelakangi kursi Nenek.'); }
  } else e.rockA *= 1 - Math.min(1, dt * 3);
  // ketukan di pintu
  const kd = dist(P.x, P.z, W.XE, -14) < 2.6 ? 'kit' : (G.far && dist(P.x, P.z, 0, 0) < 2.6 ? 'front' : null);
  if (kd && !e.did.knock && n >= 5 && n < 7 && !busy) { e.did.knock = 1; if (n === 5 || Math.random() < .5) e.knock = { d: kd, n: 2 + (Math.random() * 3 | 0), nx: .2 }; }
  if (e.knock) {
    const k = e.knock; k.nx -= dt;
    if (k.nx < 0) {
      if (k.n-- > 0) {
        const p = k.d === 'kit' ? [W.XE + .2, -14] : [0, .2];
        Snd.fx.knock(Snd.once(p[0], 1.2, p[1], { ref: 2 }), 3);
        addShock(.32, -.01, (Math.random() < .5 ? -1 : 1) * .01); Kendali.rumble(.25, .55, 110);
        cue('tiga ketukan di pintu', p[0], p[1], 2); k.nx = R(2.6, 5.5);
      } else e.knock = null;
    }
  }
  // malam ketujuh (dijadwalkan dengan waktu permainan supaya ikut berhenti saat jeda)
  if (n === 7) {
    e.final -= dt;
    if (G.nt > 7 && e.final < 0) {
      e.final = R(4.8, 7.8); e.fn = (e.fn || 0) + 1;
      const s = Snd.once(0, 1.2, .25, { ref: 3.4, roll: .7 }, 7);
      Snd.fx.knock(s, 3);
      if (dist(P.x, P.z, 0, .25) < 7) { addShock(.26, -.008, .008); Kendali.rumble(.25, .55, 110); }
      if (e.fn % 2 === 0) {
        const idx = (e.fn / 2 - 1) % 4;
        const l = ['Bukakan. Di luar dingin.', 'Aku sudah tujuh malam di sini.', G.name + '. Itu tertulis di kertas.', 'Kamu anak yang patuh.'][idx];
        cue('ketukan di pintu depan', 0, .25, 2);
        if (!Snd.rekam('ketuk' + (idx + 1), s, 1)) Snd.voice(l, 96, s, { step: .2, g: .9, breath: .3, t: 1.4 });
        after(1.3, () => { if (G.mode === 'play') say('“' + l + '”', false, 4); });
      } else cue('ketukan di pintu depan', 0, .25, 2.2);
    }
  }
  // bisikan lintas-sesi halus saat kembali setelah pernah menamatkan permainan
  if (!G.didRetWhisp && G.jenis === 'cerita' && n <= 2 && G.nt > 9.5 && P.z < -3.6 && !busy) {
    const ret = Cerita.infoKembali();
    if (ret.ends.length) {
      G.didRetWhisp = 1;
      const sx = P.x + Math.cos(P.yaw) * .45, sz = P.z + Math.sin(P.yaw) * .45;
      const line = ret.ends.includes('sari') ? 'terima kasih sudah kembali' : ret.ends.includes('tamu') ? 'namamu masih basah' : 'kamu kembali lagi';
      const rk = ret.ends.includes('sari') ? 'kembali_sari' : ret.ends.includes('tamu') ? 'kembali_tamu' : 'kembali_lagi';
      const teks = ret.ends.includes('sari') ? '“Terima kasih sudah kembali…”' : ret.ends.includes('tamu') ? '“Namamu masih basah di buku itu…”' : (ret.jam ? `“Pukul ${ret.jam} kemarin kamu pergi… kini kembali lagi.”` : '“Kamu kembali lagi…”');
      const oRet = Snd.once(sx, 1.58, sz, { ref: .7, send: .25 }, 5);
      if (!Snd.rekam(rk, oRet, .88)) Snd.voice(line, 86, oRet, { whisper: true, breath: 1.35, step: .16, g: .68 });
      cue('bisikan samar di sudut ruang', sx, sz, 2.8);
      say(teks, false, 3.6);
    }
  }
  // kilat & guntur jauh melewati jendela (halus < 1,5 Hz, tidak pernah berkedip cepat)
  if (e.petir !== undefined) {
    e.petir -= dt;
    if (e.petir < 0 && !busy && !P.hide) {
      e.petir = R(36, 68);
      G.petir = 1;
      const jauh = R(.35, .72);
      after(R(.45, 1.05), () => {
        if (G.mode === 'play') { Snd.fx.thunder(jauh); addShock(.24 * jauh, -.008 * jauh, .009 * jauh); Kendali.rumble(.25, .55, 110); cue('guntur menggema di kejauhan', 3, -12.2, 2.8); }
      });
    }
  }
  // foley alami rumah tua (kayu mengerut, siulan jauh, tetes air)
  e.next -= dt;
  if (e.next < 0) {
    e.next = R(10, 22);
    const a = Math.random(), sx = P.x + R(-6, 6), sz = P.z + R(-6, 6), s = Snd.once(sx, 2.6, sz, { ref: 1.6 });
    if (a < .36) Snd.fx.settle(s);
    else if (a < .62) Snd.fx.creak(s);
    else if (a < .8 && n > 2) { Snd.fx.whistle(Snd.once(9, 1.5, -6, { ref: 1.8 })); cue('siulan tipis dari luar', 9, -6, 2.2); }
    else Snd.noise({ f: 300, d: .18, g: .42, to: s });
  }
  e.drip -= dt;
  if (e.drip < 0) {
    e.drip = G.an === 'sandal' || G.an === 'jejak' ? R(5, 11) : R(14, 28);
    const dx = G.an === 'sandal' ? .72 : R(-2, 4), dz = G.an === 'sandal' ? -1.35 : R(-14, -4);
    Snd.fx.drip(Snd.once(dx, .4, dz, { ref: 1.4 }, 2));
  }
  e.tick = (e.tick || 0) - dt;
  if (e.tick < 0) {
    e.tick = 1; G.sec = (G.sec || 0) + (G.an === 'jam' ? -1 : G.an === 'jammati' ? 0 : 1);
    if (G.an !== 'jammati' && dist(P.x, P.z, -1, -6.5) < 6) Snd.fx.tick(Snd.once(-1, 1.85, -6.5, { ref: .7, hrtf: false }, 1), G.an === 'jam');
  }
}

/* ---------- pemain ---------- */
function collide() {
  const r = .27; for (let it = 0; it < 2; it++) {
    for (const s of W.walls) { const dx = s[2] - s[0], dz = s[3] - s[1], l = dx * dx + dz * dz, t = clamp(((P.x - s[0]) * dx + (P.z - s[1]) * dz) / l, 0, 1), px = s[0] + dx * t, pz = s[1] + dz * t, d = dist(P.x, P.z, px, pz); if (d < r && d > 1e-5) { P.x = px + (P.x - px) / d * r; P.z = pz + (P.z - pz) / d * r; } }
    for (const b of W.solids) { const px = clamp(P.x, b[0], b[2]), pz = clamp(P.z, b[1], b[3]), d = dist(P.x, P.z, px, pz); if (d < r) { if (d > 1e-5) { P.x = px + (P.x - px) / d * r; P.z = pz + (P.z - pz) / d * r; } else { const o = [P.x - b[0], b[2] - P.x, P.z - b[1], b[3] - P.z], m = o.indexOf(Math.min(...o)); if (m === 0) P.x = b[0] - r; else if (m === 1) P.x = b[2] + r; else if (m === 2) P.z = b[1] - r; else P.z = b[3] + r; } } }
  }
}
function updPlayer() {
  const turn = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0); P.yaw += turn * dt * 2.1; P.pitch = clamp(P.pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * dt * 1.3, -1.25, 1.25);
  if (P.hide) { P.v = 0; P.strafe = 0; P.yaw = clamp(wrap(P.yaw - P.hide.yaw), -.5, .5) + P.hide.yaw; P.pitch = clamp(P.pitch, -.4, .4); return; }
  const st = Kendali.arah;
  let f = st ? -st.y : (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  let s = st ? st.x : (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  const l = Math.hypot(f, s), mag = Math.min(1, l);
  P.strafe = l > .05 ? clamp(s / Math.max(1, l), -1, 1) * mag : 0;
  P.run = (keys.ShiftLeft || keys.ShiftRight) && l > .2 && P.st > .05;
  P.st = clamp(P.st + (P.run ? -dt / 5.5 : dt / 7), 0, 1);
  if (P.st <= .05) keys.ShiftLeft = keys.ShiftRight = false;
  const v = l > .05 ? (P.run ? 3 : 1.75) * (f < 0 ? .8 : 1) * mag : 0;
  P.sp = (P.sp || 0) + (v - (P.sp || 0)) * Math.min(1, dt * 10);
  const ox = P.x, oz = P.z;
  if (l > .05) { P.dx = (Math.sin(P.yaw) * f + Math.cos(P.yaw) * s) / l; P.dz = (-Math.cos(P.yaw) * f + Math.sin(P.yaw) * s) / l; }
  P.x += (P.dx || 0) * P.sp * dt; P.z += (P.dz || 0) * P.sp * dt; collide();
  const m = dist(ox, oz, P.x, P.z); P.v = m / dt; P.bob += m; P.step += m;
  if (G.habit) {
    if (P.run) G.habit.runT += dt;
    if (!G.habit.inspected && !G.habit.rushFront && G.nt < 4.5 && P.z < -5.2) G.habit.rushFront = 1;
    if (!G.habit.rushMirror && P.x > 4.4 && P.x < 7.4 && P.z < -13 && P.v > 1.55 && !looking(6.1, -14.95, .75)) G.habit.rushMirror = 1;
  }
  if (P.step > (P.run ? .95 : .72)) {
    P.step = 0;
    const diKayu = (P.x < -1.0 && P.x > -1.2) || (P.x > 1.5 && P.x < 4.0 && P.z < -13.5);
    Snd.fx.step(P.run, diKayu); Hor.step(P.run);
    if (opt.shake) camFeel.dip.v -= P.run ? .32 : .18;
    vmPhys.sy.v += P.run ? 2.1 : .95;
  }
}
function target() {
  if (P.hide && tamu.peer > 0) return null;
  if (G.rite) return bidik(Cerita.sasaran());
  if (P.hide) return { t: 'Keluar', f: () => { const h = P.hide; P.x = h.out[0]; P.z = h.out[1]; P.hide = null; syncRoom(); Snd.fx.creak(); } };
  const L = [];
  L.push({ x: 0, z: 0, y: 1.1, r: 1.7, t: 'Pintu depan', f: () => openDoor('front') });
  L.push({ x: W.XE, z: -14, y: 1.1, r: 1.7, t: 'Pintu dapur', f: () => openDoor('kit') });
  L.push({ x: -1.5, z: -4.5, y: 1.55, r: 2, t: 'Baca pamali', f: readPaper });
  if (G.surat >= 0) { const s = SURAT[G.surat]; L.push({ x: s.x, y: s.y, z: s.z, r: 1.9, t: 'Baca surat', f: () => Cerita.baca(G.surat) }); }
  L.push({ x: -1, z: -11.7, y: 1.1, r: 1.5, t: 'Buka', f: () => { Snd.fx.creak(); say(G.night < 3 ? 'Terkunci. Kata Paman, jangan pernah dibuka.' : G.night < 6 ? 'Terkunci. Dari sela bawahnya keluar bau kapur barus.' : G.kafan ? 'Terkunci. Di dalam sunyi.' : 'Terkunci. Ada yang mengetuk balik, pelan.'); } });
  if (G.night === 7) L.push({ x: -1.15, z: -.16, y: 1.02, r: 1.7, t: Cerita.lengkap() ? 'Coret namamu, tulis “Sari”' : 'Lihat buku tamu', f: Cerita.bukuTamu });
  for (const h of W.hides) L.push({
    x: h.x, z: h.z + (h.ry ? -.3 : .3), y: 1.55, r: 1.6, t: 'Bersembunyi',
    f: () => {
      const ih = W.hides.indexOf(h);
      if (tamu.st === 'tanda' && tamu.jbk === ih) { G.ajar = 1; return caught(); }
      Cerita.sembunyi(ih);
      P.unseen = !(tamu.st === 'buru' && los() && dist(tamu.x, tamu.z, P.x, P.z) < tk().lihat);
      P.hide = h; P.hideAt = tamu.t || 0; P.x = h.x; P.z = h.z; P.yaw = h.yaw; P.pitch = 0; P.v = 0;
      syncRoom(); Snd.fx.creak(); if (G.flash) toggle();
    }
  });
  L.push({ x: 2.7, z: -15, y: 1.4, r: 1.8, t: 'Lihat', f: () => say(G.an === 'terbalik' ? 'Nenek. Siapa yang membalik fotonya?' : 'Foto Nenek. Wajahnya tenang.') });
  if (G.lintas) L.push({ x: 2.96, z: -14.76, y: .84, r: 1.8, t: 'Lihat catatan meja', f: () => { Snd.fx.paper(); say(G.lintas, false, 5.2); } });
  L.push({ x: 1.5, z: -4.5, y: 1.6, r: 1.8, t: 'Lihat', f: () => { if (G.habit) G.habit.inspected = 1; say(G.an === 'lukisan' ? 'Orang itu tadinya kecil sekali.' : 'Gunung, sawah, dan satu orang kecil di jalan.'); } });
  L.push({ x: 1.28, z: -.5, y: .05, r: 1.9, t: 'Lihat', f: () => { if (G.habit) G.habit.inspected = 1; say(G.an === 'sandal' ? 'Empat pasang. Yang satu masih basah.' : 'Tiga pasang sandal.'); } });
  L.push({
    x: 2, z: -2.6, y: 1.6, r: 1.8, t: 'Lihat',
    f: () => {
      if (G.habit) G.habit.inspected = 1;
      if (G.an === 'kalender') return say('Empat puluh?');
      const ret = Cerita.infoKembali();
      if (G.night <= 2 && ret.ends.length) {
        return say(ret.jam ? `Malam ke-${G.night}. Di pinggir kertas ada coretan pensil kecil: “pergi pukul ${ret.jam} — kembali lagi.”` : `Malam ke-${G.night}. Di sudut kertas ada bekas lipatan lama, seolah kamu pernah merobek halaman ini.`, false, 5);
      }
      say('Malam ke-' + G.night + '.');
    }
  });
  if (G.an === 'pintu') L.push({ x: 8.2, z: -15, y: 1.1, r: 1.6, t: 'Buka', f: () => { violate('Di baliknya hanya tembok. Tembok itu hangat.'); } });
  return bidik(L);
}
function bidik(L) {
  let b = null, q = .86;
  for (const o of L) {
    const dx = o.x - P.x, dz = o.z - P.z, dy = o.y - 1.6, h = Math.hypot(dx, dz); if (h > o.r) continue;
    const d = Math.hypot(h, dy) || 1, cp = Math.cos(P.pitch), c = (dx * Math.sin(P.yaw) * cp + dy * Math.sin(P.pitch) - dz * Math.cos(P.yaw) * cp) / d;
    if (c > q) { q = c; b = o; }
  }
  return b;
}
function openDoor(d) {
  if (G.door) return; const back = d === 'front';
  if (ev.knock && ev.knock.d === d) { ev.knock = null; return violate('Tidak ada siapa-siapa di luar. Sekarang ada di dalam.'); }
  if (back && !G.far && G.night < 7) return say('Lorongnya belum kuperiksa sampai ujung.');
  G.door = { d, t: 0 }; Snd.fx.door(Snd.once(back ? 0 : W.XE, 1, back ? 0 : -14, { ref: 2 }));
  addShock(.22, -.007, .008); Kendali.rumble(.2, .32, 75);
  if (tamu.st === 'buru') tamu.t = -5;
}
function toggle() {
  G.flash = !G.flash; G.flKick = 1; Snd.fx.click();
  vmPhys.kick.v += G.flash ? -13 : 10;
  addShock(.06, G.flash ? -.004 : .003, 0);
  Kendali.rumble(.15, .05, 35);
  if (G.ob === 0) { G.ob = 1; G.obT = 0; }
}
function readPaper() {
  G.mode = 'read'; keys = {}; Kendali.lepas(); Snd.fx.paper(); clearVM();
  if (G.habit) G.habit.inspected = 1;
  if (G.ob >= 0 && G.ob < 2) { G.ob = 2; G.obT = 0; }
  const c = amanHtml(G.name);
  const metaLabel = G.jenis === 'cerita' ? `Malam ${G.night} · Ruang Tamu` : `Putaran ${(G.babak || 0) + 1} · Ruang Tamu`;
  $('#paper').innerHTML = `<div class="pmeta">${metaLabel}</div><h3>Pamali di rumah ini</h3><ol>` + RULES.map((r, i) => `<li class="${G.lost.includes(i) ? 'x' : ''}">${G.lost.includes(i) ? 'tulisannya luntur terkena air, tidak terbaca lagi' : G.night > 2 && G.bohong.includes(i) ? BOHONG[i] : r}</li>`).join('') + '</ol>' + (G.night === 7 ? `<div class="odd">6. Kalau yang di luar mengetuk, bukakan, ${c}.</div>` : '') + '<p style="margin-top:14px">Semua wajar: lewat dapur. Ada yang janggal: balik ke pintu depan. Yang muncul lalu hilang jangan dihitung, itu cuma ingin dilihat.</p><small><span class="kb">Tekan E untuk menutup</span><span class="gp">Tekan A untuk menutup</span><span class="tch">Ketuk untuk menutup</span></small>';
  show('#read', true);
}
function lampSet() { G.bulbs = W.lamps.filter(l => !l.lilin).map(l => ({ l, a: 0 })); }

/* ---------- akhir cerita ---------- */
function ending(k) {
  G.mode = 'end'; jobs = []; Kendali.gelap(); store.set('save', null); clearVM();
  if (G.ob >= 0) { G.ob = -1; store.set('ob', true); }
  if (G.habit) Cerita.catatTabiat(G.habit.runT, G.habit.rushMirror, G.habit.rushFront);
  Cerita.simpanKeluar();
  const n = G.name, seen = store.get('seen', []).length, ml = mutLabel(G.mut);
  for (const a in amb) amb[a].set(0, 1.5); store.set('done', true);
  const e = store.get('ends', []); if (!e.includes(k)) { e.push(k); store.set('ends', e); }
  let q;
  if (k === 'patuh') q = [['', 'Kamu membuka pintu.\nDi luar tidak ada siapa-siapa. Hanya sepasang sandal basah.'], ['', '“Terima kasih, ' + n + '. Dari dulu kamu yang paling penurut.”\nSuaranya datang dari belakangmu.'], ['Dipersilakan masuk', 'Akhir 1 dari 4']];
  else if (k === 'pulang') q = [['', 'Lima pamali ditulis Nenek. Yang keenam bukan tulisannya.\nKamu keluar lewat dapur dan tidak menoleh.'], ['', 'Dari dalam rumah, ada yang memanggil.\n“' + n + '? Kok aku ditinggal?”\nItu suaramu sendiri.'], ['Selamat, barangkali', 'Akhir 2 dari 4']];
  else if (k === 'sari') q = [['', 'Kamu mencoret namamu, lalu menulis nama yang benar.\nKetukan di pintu berhenti.'], ['', '“Sari? Itu… namaku?”\nSuaranya kecil. Suara anak tujuh tahun.'], ['', 'Pintunya kamu buka. Di halaman Nenek sudah menunggu, kafannya rapi.\nIa menggandeng seseorang yang lebih kecil darinya. Tidak satu pun menoleh.'], ['Dipulangkan', 'Akhir rahasia, 4 dari 4']];
  else { store.set('guest', n); q = [['', 'Pagi harinya rumah itu kosong.\nDi buku tamu ada satu nama baru, tintanya masih basah.'], ['', n], ['Daftar tamu', 'Akhir 3 dari 4']]; }
  let i = 0;
  const nx = () => {
    if (i < q.length) {
      const [h, p] = q[i++];
      if (i === 2 && k !== 'tamu') Snd.voice(p.split('“')[1] || p, k === 'sari' ? 300 : k === 'pulang' ? 150 : 88, null, { step: .17, g: .5, breath: .3 });
      if (i === q.length) Snd.fx.drop();
      card(h, p + (i === q.length ? `\n\nKejanggalan ditemukan: ${seen} dari ${World.ANOM.length}\nSalah menebak: ${G.mistakes}. Tertangkap: ${G.caught}.` + (ml ? `\nMutator tantangan: ${ml}.` : '') : ''), nx, i === q.length ? 9000 : 6200);
      G.mode = 'card';
    } else menu();
  };
  nx();
}
function menu() {
  G.mode = 'menu'; jobs = []; keys = {}; Kendali.lepas(); Kendali.gelap(); clearVM();
  document.title = 'Malam Ketujuh';
  show('#menu', true); show('#card', false); show('#pause', false); show('#read', false);
  $('#hud').classList.remove('show', 'on'); $('#air').style.display = 'none';
  $('#slat').style.display = 'none'; $('#slat').className = '';
  const cc = $('#clCue'); if (cc) { cc.textContent = ''; cc.className = ''; }
  const ob = $('#ob'); if (ob) ob.style.opacity = 0; crossFade(300);
  if (document.exitPointerLock) try { document.exitPointerLock(); } catch (e) { }
  for (const a in amb) amb[a].set(0, .3);
  if (Snd.ready && amb.wind) amb.wind.set(.2);
  syncRoom(); syncMutUI(); record(); menuScene();
}
function record() {
  const sv = store.get('save', null); $('#bCont').hidden = !sv; if (sv) $('#bCont').textContent = 'Lanjutkan malam ' + sv.night;
  const s = store.get('seen', []).length, e = store.get('ends', []).length, g = store.get('guest', null);
  $('#rec').textContent = e ? `Akhir: ${e} dari 4. Surat: ${Cerita.punya().length} dari ${SURAT.length}. Kejanggalan: ${s} dari ${World.ANOM.length}.${g ? ' Tamu terakhir: ' + g + '.' : ''}` : '';
}
function menuScene() {
  W = World.build(null, 1, 0, false);
  G.night = 1; G.rite = 0; G.surat = -1; G.jenis = 'cerita'; G.an = null; G.fl = 1; G.flash = true; G.lampK = 1; G.tear = 0; G.near = 0;
  tamu = { st: 'sepi', vis: 0 }; ev = { rockA: 0 }; P = { x: .35, z: -5.1, yaw: -.16, pitch: -.03, bob: 0, v: 0 };
  lampSet(); resetFeel();
}

/* ---------- fisika pegas kamera & senter ---------- */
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
  tintR: 88, tintG: 82, tintB: 70
};
const camFeel = {
  roll: 0, turnVel: 0, fov: 72, sentFov: 0,
  dip: { p: 0, v: 0 }, shock: 0, shockP: 0, shockR: 0, shockPh: 0, prevTear: 0
};
function resetFeel() {
  vmPhys.sx.p = vmPhys.sx.v = vmPhys.sy.p = vmPhys.sy.v = vmPhys.sr.p = vmPhys.sr.v = vmPhys.kick.p = vmPhys.kick.v = 0;
  vmPhys.hasPrev = false; vmPhys.walkBlend = 0; vmPhys.sprintBlend = 0;
  camFeel.roll = camFeel.turnVel = camFeel.shock = camFeel.shockP = camFeel.shockR = camFeel.prevTear = 0;
  camFeel.dip.p = camFeel.dip.v = 0; camFeel.fov = 72; camFeel.sentFov = 0;
}
function addShock(mag, pitchKick = 0, rollKick = 0) {
  if (!opt.shake) return;
  const k = opt.soft ? .32 : 1;
  camFeel.shock = Math.min(1, camFeel.shock + mag * k);
  camFeel.shockP = clamp(camFeel.shockP + pitchKick * k, -.045, .045);
  camFeel.shockR = clamp(camFeel.shockR + rollKick * k, -.032, .032);
}
function setCamFov(tar, instant) {
  camFeel.fov = instant ? tar : camFeel.fov + (tar - camFeel.fov) * Math.min(1, dt * 6.8);
  if (instant || Math.abs(camFeel.fov - camFeel.sentFov) > .04) {
    camFeel.sentFov = camFeel.fov;
    E.setFov(camFeel.fov);
  }
}

/* ---------- gambar ---------- */
function drawTamu(x, y, z, ry, lamp, o) {
  // geraknya patah-patah, delapan langkah per detik, dan kepalanya selalu terlambat menoleh
  const T = World.tamuMesh(), w = Math.floor(o.w / .375) * .375, am = o.am, tl = o.sway || 0, cr = o.crawl ? 1 : 0, j = o.jit || .002, tilt = o.tilt || 0, jaw = Math.max(o.jaw || 0, Snd.mulut() * .8);
  E.draw(T.body, { x, y, z, ry, lamp, warp: (a, b, c) => { const X = a + Math.sin(w + b * 5) * am * (2 - b) + tl * b * .15, Z = c + Math.cos(w * .8 + a * 6) * am * (1.9 - b) + (b > 1.2 ? (b - 1.2) * .22 : 0); return cr ? [X, .15 + b * .34 + Math.abs(Z) * .2, Z + b * .55 - .5] : [X, b, Z]; } });
  const f = cr ? .75 : .17, hr = ry + (o.head || 0);
  E.draw(T.head, { x: x + Math.sin(ry) * f + R(-j, j), y: y + (cr ? .82 : 2.0) + R(-j, j), z: z + Math.cos(ry) * f + R(-j, j), ry: hr, lamp, warp: (a, b, c) => { const B = b < -.03 && c > 0 ? b - jaw * .13 * Math.min(1, (-.03 - b) * 12) : b; return [a + B * tilt, B - a * tilt, c]; } });
}
function render() {
  const D = W.dyn, q = G.mode === 'dead';
  const bob = opt.shake ? 1 : 0;
  const dipY = opt.shake && !P.hide ? clamp(camFeel.dip.p, -.032, .012) : 0;
  const shockOsc = opt.shake ? Math.sin(camFeel.shockPh) * camFeel.shock : 0;
  cam.x = P.x; cam.z = P.z;
  cam.y = 1.6 + (Math.sin(P.bob * 8.6) * .018 * vmPhys.walkBlend + Math.sin(vmPhys.breathPh) * .0055 + dipY) * bob;
  cam.yaw = P.yaw + (Math.sin(P.bob * 4.3) * .0038 * vmPhys.walkBlend + shockOsc * .008) * bob;
  cam.pitch = P.pitch + (opt.shake ? camFeel.shockP + shockOsc * .005 : 0);
  cam.roll = opt.shake ? (camFeel.roll + camFeel.shockR + shockOsc * .016) : 0;
  if (P.hide) { cam.y = 1.52 + Math.sin(vmPhys.breathPh) * .003 * bob; cam.z += P.hide.ry ? -.37 : .37; }
  const tarFov = 72 + Hor.fov * 34 - (G.near || 0) * 4.5 + (P.run && P.v > 1.8 ? 5.2 : 0) - (P.holding ? 3.8 : 0) - (P.hide ? 4 : 0);
  setCamFov(tarFov, q || G.mode === 'menu');
  let qf = 1;
  if (q) {
    const h = G.hit === null ? -1 : G.dt - G.hit, k = G.dk === 1 ? Math.min(1, G.dt / .45) : 0;
    cam.pitch = .02;
    if (k) { cam.y = 1.6 - 1.32 * k * k; cam.roll = k * .55 * (opt.shake ? 1 : .25); cam.pitch = h < 0 ? .22 * k : .03; }
    if (h >= 0) {
      if (opt.shake) { cam.roll += Math.sin(h * 31) * (opt.soft ? .01 : .05); cam.yaw += Math.sin(h * 43) * (opt.soft ? .005 : .025); }
      qf = .9;
    } else qf = G.dk === 2 ? 0 : .45;
  }
  if (G.door) { const f = G.door.t; cam.x += Math.sin(P.yaw) * f * .35; cam.z -= Math.cos(P.yaw) * f * .35; }
  // dinding bernapas saat terancam dan pada malam-malam terakhir (dimatikan bila opt.shake mati)
  const br = opt.shake ? Math.max(G.night >= 6 ? .022 : 0, (G.near || 0) * .035) : 0, bt = G.t * 1.9;
  const breathe = br > .004 && G.mode !== 'menu' ? { warp: (x, y, z) => { const a = Math.sin(y * 1.08) * br; return z > -13 ? [x * (1 + a * Math.sin(bt + z * .5)), y, z] : [x, y, z + (z + 14) * a * Math.sin(bt + x * .5)]; } } : undefined;
  E.begin(); for (const m of W.meshes) E.draw(m, breathe);
  const la = (x, y, z) => E.lampAt(x, y, z, W.lamps, World.blocked);
  const od = G.door ? 1 - Math.pow(1 - Math.min(1, G.door.t / .9), 2) : 0;
  E.draw(D.front, { x: -.5, z: .0, ry: G.door && G.door.d === 'front' ? -od * 1.5 : 0, lamp: la(0, 1, -.3) });
  E.draw(D.kit, { x: W.XE, z: -14.5, ry: -Math.PI / 2 + (G.door && G.door.d === 'kit' ? -od * 1.5 : 0), lamp: la(W.XE - .3, 1, -14) });
  const cq = G.rite && Cerita.q;
  E.draw(D.kunci, { x: -1.01, z: -11.2, ry: Math.PI / 2 + (cq ? cq.ikut || !cq.tutup ? 1.25 : .7 : 0), lamp: la(-.8, 1, -11.7) });
  if (G.surat >= 0) { const s = SURAT[G.surat]; E.draw(D.surat, { x: s.x, y: s.y, z: s.z, ry: s.ry, lamp: 60 }); }
  if (D.buku) E.draw(D.buku, { x: -1.15, y: 1, z: -.16, lamp: la(-1.1, 1.1, -.4) });
  if (cq) {
    const l = la(-3.7, .9, -13.1) + 16, X = -3.7, Y = .59, Z = -13.1, nf = Math.sin(clamp((cq.naik || 0) * 3.14, 0, 3.14)) * .05;
    if (cq.s < 3) E.draw(D.api, { x: -2.1, y: .71, z: -14.6, lamp: 200, tanpaBayang: true });
    if (!cq.ikut) {
      E.draw(D.mayat, { x: X, y: Y, z: Z, lamp: l, warp: (a, b, c) => [a, b + (b > .1 && Math.abs(c) < .5 ? nf : 0), c] });
      E.draw(cq.mata ? D.wajahB : D.wajah, { x: X, y: Y + .15, z: Z - .8, lamp: l, warp: (a, b, c) => [a, c, -b] });
      for (let i = 0; i < 3; i++) if (cq.s > i || cq.s === i && cq.h > .05) {
        const k = cq.s > i ? 1 : cq.h;
        E.draw(D.kafan[i], { x: X, y: Y, z: Z, lamp: l, warp: (a, b, c) => i === 2 ? [a, b * (.2 + k * .8), -1.05 + (c + 1.05) * k] : i === 0 ? [a, b * (.2 + k * .8), .66 + (c - .66) * k] : [a * k, b + nf, c] });
      }
    }
    if (cq.tangan > .02 && !q) {
      const f = [Math.sin(P.yaw), -Math.cos(P.yaw)], J = World.jariMesh();
      for (const m of J) E.draw(m, { x: P.x + f[0] * .42 + f[1] * .3, y: 1.44 - (1 - cq.tangan) * .1, z: P.z + f[1] * .42 - f[0] * .3, ry: -P.yaw + .5, s: 1.5, lamp: 70, tanpaBayang: true, warp: (a, b, c) => [a - (1 - cq.tangan) * .16, b * 1.1, c] });
    }
  }
  const cl = la(-.8, 1.85, -6.5), s = G.sec || 0, th = Math.PI / 2;
  const dial = (m, a, o) => E.draw(m, { x: -1 + o, y: 1.85, z: -6.5, ry: th, lamp: cl, tanpaBayang: true, warp: (x, y, z) => { const c = Math.cos(a), n = Math.sin(a); return [x * c + y * n, -x * n + y * c, z]; } });
  dial(D.hour, 5.76, .06); dial(D.min, 5.5 + s * .0017, .066); dial(D.sec, s * Math.PI / 30, .072);
  G.bulbs.forEach((b, i) => {
    const l = b.l, sw = G.an === 'ayun' && i === 2 ? Math.sin(G.t * 2.1) * .5 : Math.sin(G.t * .7 + i) * .012;
    E.draw(!l.on || G.lampK < .3 ? D.bulbO : l.red ? D.bulbR : D.bulb, {
      x: l.x, y: G.an === 'lampurendah' && i === 1 ? 1.95 : 2.4, z: l.z, lamp: 20,
      warp: (x, y, z) => { const c = Math.cos(sw), n = Math.sin(sw), Y = y - .5; return [x * c - Y * n, x * n + Y * c + .5, z]; }
    });
  });
  const ra = ev.rockA || 0;
  E.draw(D.rock, { x: W.rock.x, z: W.rock.z, ry: W.rock.ry, lamp: la(W.rock.x, .6, W.rock.z), warp: (x, y, z) => { const c = Math.cos(ra), n = Math.sin(ra); return [x, y * c - z * n + Math.abs(n) * .1, y * n + z * c]; } });
  const F = [Math.sin(P.yaw), -Math.cos(P.yaw)];
  if (q) {
    const h = G.hit === null ? -1 : G.dt - G.hit;
    if (G.rite) {
      const d = 1.1 - Math.min(.42, h * 1.4), N = World.nenekMesh(), X = P.x + F[0] * d, Z = P.z + F[1] * d, jt = opt.soft || !opt.shake ? .001 : .01;
      E.draw(N.body, { x: X, y: -.12, z: Z, ry: -P.yaw, lamp: 9 });
      E.draw(N.head, { x: X - F[0] * .06 + R(-jt, jt), y: 1.6 + R(-jt, jt), z: Z - F[1] * .06, ry: -P.yaw, lamp: 12, warp: (a, b, c) => { const B = b < -.03 && c > 0 ? b - Math.min(1, h * 4) * .07 * Math.min(1, (-.03 - b) * 12) : b; return [a + B * .3, B - a * .3, c]; } });
    } else if (G.dk === 1 && h < 0) {
      const k = clamp((G.dt - .9) / 1.1, 0, 1);
      drawTamu(P.x + F[0] * (2.3 - k * 1.2), 0, P.z + F[1] * (2.3 - k * 1.2), -P.yaw, 20, { am: .03, w: G.t * 3 });
    } else if (h >= 0) {
      const d = .82 - Math.min(.25, h * 1.1), low = G.dk === 1 ? cam.y - 1.6 : 0;
      drawTamu(P.x + F[0] * d, low - .33, P.z + F[1] * d, -P.yaw, 22, { am: .03, w: G.t * 8, tilt: G.dk === 2 ? .5 : .12, jit: opt.soft || !opt.shake ? .001 : .012, jaw: Math.min(1, h * 5) });
    }
  } else if (tamu.vis) {
    const t = tamu, ln = t.lean || 0;
    drawTamu(t.x, -.47 * ln, t.z, t.ry, la(t.x, 1.2, t.z) + ln * 62, { am: t.paused ? .008 : .03, w: G.t * (t.st === 'buru' ? 8 : 3), sway: Math.sin(G.t * .8) * .06 * (1 - ln), head: (t.head || 0) * .9, tilt: .28 + ln * .35 });
  }
  const ap = Hor.ap;
  if (ap && ap.k === 'jari') {
    const l = la(-.8, 1.3, -8.6) + 20;
    World.jariMesh().forEach((m, i) => { const k = clamp(ap.s * 4 - i, 0, 1); if (k > 0) E.draw(m, { x: -1.0, y: 1.42, z: -8.5, ry: 0, s: 1.9, lamp: l, warp: (a, b, c) => [a * k - (1 - k) * .1, b, c + Math.sin(G.t * 9 + i) * .004 * k] }); });
  } else if (ap) drawTamu(ap.x, 0, ap.z, ap.ry, la(ap.x, 1.2, ap.z), { am: .008, w: G.t * 2, tilt: ap.tilt ?? .3, crawl: ap.crawl, jaw: ap.jaw || 0 });
  const red = G.an === 'merah', near = G.near || 0, flMul = G.mut && G.mut.redup ? .66 : 1;
  /* hingga 4 lampu titik berwarna dinamis di ruang dunia (lilin 03.00, lampu merah, aura Tamu, bulan/kilat jendela) */
  const ptLights = [];
  if (cq && cq.s < 3) {
    const cf = .88 + Math.sin(G.t * 4.8) * .08 + Math.sin(G.t * 8.1) * .04;
    ptLights.push([-2.1, .78, -14.52, 1.45 * cf, .80 * cf, .28 * cf, 4.7]);
  }
  if (red && W.lamps[2] && W.lamps[2].on && G.lampK > .15) {
    const rl = G.lampK * (.92 + Math.sin(G.t * 2.6) * .08);
    ptLights.push([0, 2.26, -13.7, 1.25 * rl, .14 * rl, .10 * rl, 5.8]);
  }
  if ((tamu.vis || near > .28) && G.mode !== 'menu') {
    const tkR = tamu.st === 'buru' ? .95 : clamp(.18 + near * .68, 0, .82);
    const tx = tamu.vis ? tamu.x : P.x, tz = tamu.vis ? tamu.z : P.z;
    ptLights.push([tx, 1.35, tz, .92 * tkR, .13 * tkR, .10 * tkR, 3.3 + near * 2.2]);
  }
  {
    const rm = P.x < -1.12 ? .14 : 1;
    const blk = G.an === 'jendela' ? .52 : 1;
    const lp = Math.sin(clamp(G.petir || 0, 0, 1) * Math.PI) * (opt.soft ? .45 : 1);
    ptLights.push([.62, 1.55, -12.2, (.14 * blk + lp * .82) * rm, (.22 * blk + lp * 1.02) * rm, (.34 * blk + lp * 1.28) * rm, 4.4 + lp * 3.4]);
  }
  E.resolve({
    flash: q ? qf : G.fl * flMul, flashRGB: [1.02, .95, .8],
    amb: P.hide ? [.1, .11, .13] : [.066, .074, .088],
    lampRGB: red && P.z < -10 ? [1.15, .42, .32] : [1.12, .86, .55],
    lampK: q && G.dk === 2 && G.hit === null ? 0 : G.lampK,
    fog: [2, 2, 3], grain: 8 + near * 16,
    vig: .55 + near * .4 + Math.sin(G.t * 5) * near * .08,
    gray: q ? 0 : clamp(near * .6 + (G.night - 1) * .035, 0, .75),
    mx: P.mx || 0, my: (P.my || 0) + .03,
    fade: G.door ? clamp(1 - (G.door.t - .5) / .5, 0, 1) : q ? clamp((DIE[G.dk] - .05 - G.dt) / .3, 0, 1) : 1,
    tint: q && G.hit !== null ? G.rite ? [.82, .9, .98] : [1.1, .8, .75] : null,
    tear: G.tear,
    ptLights,
    time: G.t, ao: P.hide ? .28 : .48, vol: G.rite ? .36 : .26 + (G.night >= 5 ? .07 : 0),
    shade: P.hide ? 0 : q ? .45 : .92
  });
  renderVM();
}

/* ---------- senter genggaman (#vm), uap napas dingin, & partikel debu lorong ---------- */
const vm = $('#vm'), v2 = vm ? vm.getContext('2d') : null;
let VW = 0, VH = 0, lastYaw = 0, vapCd = 0;
const motes = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), r: R(.9, 2.3), vx: R(-.008, .008), vy: R(-.011, -.0025), a: R(.25, .85), ph: R(0, 6.28) }));
const vapors = Array.from({ length: 18 }, () => ({ x: .5, y: 1, vx: 0, vy: 0, r: 30, a: 0, life: 0, max: 1 }));
function fitVM() {
  if (!vm) return;
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  VW = Math.max(320, Math.min(960, Math.round(innerWidth * dpr)));
  VH = Math.max(200, Math.min(640, Math.round(innerHeight * dpr)));
  vm.width = VW; vm.height = VH;
}
function clearVM() { if (v2 && VW && VH) v2.clearRect(0, 0, VW, VH); }
function spawnVapor(x, y, vx, vy, r, a, max) {
  for (const p of vapors) if (p.life <= 0) { p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.r = r; p.a = a; p.life = max; p.max = max; return; }
}
function updAtmos() {
  if (!P) return;
  const rawDYaw = vmPhys.hasPrev ? wrap(P.yaw - vmPhys.yaw0) : 0;
  const rawDPitch = vmPhys.hasPrev ? (P.pitch - vmPhys.pitch0) : 0;
  const jump = !vmPhys.hasPrev || Math.abs(rawDYaw) > 1.2 || Math.abs(rawDPitch) > 1.0;
  vmPhys.yaw0 = P.yaw; vmPhys.pitch0 = P.pitch; vmPhys.hasPrev = true;
  const dyaw = jump ? 0 : rawDYaw;
  const dpitch = jump ? 0 : rawDPitch;
  const invDt = 1 / Math.max(.008, dt);
  const yawVel = clamp(dyaw * invDt, -6.5, 6.5);
  const pitchVel = clamp(dpitch * invDt, -4.5, 4.5);
  lastYaw = P.yaw;
  for (const m of motes) {
    m.x = (m.x + m.vx * dt - dyaw * .28 + 2) % 1;
    m.y = (m.y + m.vy * dt + Math.sin(G.t * .9 + m.ph) * .003 * dt + 2) % 1;
  }
  const dread = clamp((G.near || 0) + (Hor.busy ? .35 : 0) + (G.rite ? .22 : 0), 0, 1);
  const fatigue = clamp(1 - (P.st ?? 1), 0, 1);
  vmPhys.walkBlend += (clamp((P.v || 0) / 1.75, 0, 1.35) - vmPhys.walkBlend) * Math.min(1, dt * 8.5);
  vmPhys.sprintBlend += ((P.run && P.v > 1.8 ? 1 : 0) - vmPhys.sprintBlend) * Math.min(1, dt * 7);
  vmPhys.breathPh += dt * (1.35 + dread * 1.45 + fatigue * 1.1) * (P.holding ? .32 : 1);
  const str = P.hide ? 0 : (P.strafe || 0);
  springStep(vmPhys.sx, clamp(-yawVel * .17 - str * .28, -1.1, 1.1), 13.5, .70, dt);
  springStep(vmPhys.sy, clamp(-pitchVel * .20, -1.0, 1.0), 14.0, .74, dt);
  springStep(vmPhys.sr, clamp(-yawVel * .14 - str * .34, -1.0, 1.0), 12.5, .68, dt);
  springStep(vmPhys.kick, 0, 24.0, .56, dt);
  /* rasa kamera: banking strafe ±1.1° + inersia toleh + bobot langkah + peluruhan guncangan (< 3 Hz) */
  if (opt.shake && !P.hide) {
    camFeel.turnVel += (yawVel - camFeel.turnVel) * Math.min(1, dt * 11);
    const tarRoll = clamp(-str * .0175 - clamp(camFeel.turnVel * .003, -.0085, .0085), -.0192, .0192);
    camFeel.roll += (tarRoll - camFeel.roll) * Math.min(1, dt * 9.5);
    springStep(camFeel.dip, 0, 15.0, .82, dt);
  } else {
    camFeel.turnVel = 0; camFeel.roll = 0; camFeel.dip.p = camFeel.dip.v = 0;
    camFeel.shock = camFeel.shockP = camFeel.shockR = 0;
  }
  const sDec = Math.exp(-dt * 5.8);
  camFeel.shock *= sDec; if (camFeel.shock < .002) camFeel.shock = 0;
  camFeel.shockP *= Math.exp(-dt * 7.5); camFeel.shockR *= Math.exp(-dt * 6.5);
  camFeel.shockPh += dt * 13.2; // 2.1 Hz (< 3 Hz)
  /* warna cahaya lingkungan pada badan senter */
  const pet = Math.sin(clamp(G.petir || 0, 0, 1) * Math.PI) * (opt.soft ? .45 : 1);
  const flNow = clamp((G.fl || 0) * (G.mut && G.mut.redup ? .68 : 1), 0, 1);
  const lK = clamp(G.lampK || 0, 0, 1);
  let trR = 74 + lK * 24 + flNow * 22, trG = 72 + lK * 18 + flNow * 18, trB = 68 + lK * 6 + flNow * 8;
  if (G.an === 'merah' || dread > .45) { trR = 124 + dread * 24; trG = 48; trB = 44; }
  else if (G.rite) { trR = 136; trG = 96; trB = 56; }
  if (pet > .05) { trR = trR + (178 - trR) * pet * .75; trG = trG + (214 - trG) * pet * .75; trB = trB + (255 - trB) * pet * .85; }
  const ck = Math.min(1, dt * 5.5);
  vmPhys.tintR += (trR - vmPhys.tintR) * ck;
  vmPhys.tintG += (trG - vmPhys.tintG) * ck;
  vmPhys.tintB += (trB - vmPhys.tintB) * ck;
  G.flKick = Math.max(0, (G.flKick || 0) - dt * 5.2);
  const tarPose = G.flash && !(G.fd > 0) ? 1 : 0;
  G.flPose = (G.flPose ?? 1) + (tarPose - (G.flPose ?? 1)) * Math.min(1, dt * 11);
  if (P.exhT > 0) P.exhT = Math.max(0, P.exhT - dt);
  vapCd -= dt;
  if (P.hide) {
    if (P.holding && vapCd <= 0) {
      vapCd = R(.16, .30);
      const chill = .07 + (1 - P.air) * .11;
      spawnVapor(R(.26, .74), R(.92, 1.02), R(-.026, .026), R(-.055, -.024), R(34, 66), chill, R(1.8, 3.0));
    } else if (P.exhT > 0 && vapCd <= 0) {
      vapCd = .12;
      spawnVapor(R(.42, .58), .96, R(-.045, .045), R(-.13, -.07), R(42, 74), .16, R(1.4, 2.2));
    } else if (!P.holding && vapCd <= 0 && Math.sin(G.t * 2.1) > .55) {
      vapCd = R(.35, .55);
      spawnVapor(R(.44, .56), .98, R(-.022, .022), R(-.075, -.04), R(32, 56), .085, R(1.5, 2.4));
    }
  }
  for (const p of vapors) {
    if (p.life <= 0) continue;
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += 14 * dt;
  }
}
function renderVM() {
  if (!v2 || !VW || !VH) return;
  v2.clearRect(0, 0, VW, VH);
  if ((G.mode !== 'play' && G.mode !== 'pause') || !P) return;
  const flNow = clamp((G.fl || 0) * (G.mut && G.mut.redup ? .68 : 1), 0, 1);
  // 1. partikel debu lorong melayang pelan, menyala hangat di dalam kerucut senter
  if (!P.hide) {
    const bx = .5 - (P.mx || 0) * (VH / Math.max(1, VW)), by = .5 - ((P.my || 0) + .03);
    for (const m of motes) {
      const d = Math.hypot((m.x - bx) * (VW / Math.max(1, VH)), m.y - by);
      const beam = flNow * Math.max(0, 1 - d / .48);
      const al = m.a * (.045 + beam * beam * .24);
      if (al < .012) continue;
      v2.fillStyle = beam > .12 ? `rgba(244,226,186,${al.toFixed(3)})` : `rgba(182,192,202,${al.toFixed(3)})`;
      v2.beginPath();
      v2.arc(m.x * VW, m.y * VH, m.r * (VW / 720), 0, 6.283);
      v2.fill();
    }
  }
  // 2. uap napas dingin tipis di tepi bawah saat bersembunyi / menahan napas di lemari
  const scMin = Math.min(VW, VH) / 600;
  for (const p of vapors) {
    if (p.life <= 0) continue;
    const u = p.life / p.max, env = Math.sin(u * Math.PI), al = p.a * env;
    if (al < .004) continue;
    const px = p.x * VW, py = p.y * VH, rr = p.r * scMin;
    const gr = v2.createRadialGradient(px, py, 0, px, py, rr);
    gr.addColorStop(0, `rgba(198,214,224,${al.toFixed(3)})`);
    gr.addColorStop(.55, `rgba(176,194,206,${(al * .45).toFixed(3)})`);
    gr.addColorStop(1, 'rgba(160,180,192,0)');
    v2.fillStyle = gr;
    v2.beginPath(); v2.arc(px, py, rr, 0, 6.283); v2.fill();
  }
  // 3. senter lawas di sudut kanan bawah (bersembunyi rapi di dalam lemari, saat membaca, dan saat membuka pintu)
  if (P.hide || G.door) return;
  const hp = Kendali.hp(), sh = opt.shake ? 1 : 0, pose = G.flPose ?? (G.flash ? 1 : 0);
  const dread = clamp((G.near || 0) + (Hor.busy ? .35 : 0) + (G.rite ? .22 : 0), 0, 1);
  const fatigue = clamp(1 - (P.st ?? 1), 0, 1);
  const sc = scMin * (hp ? .76 : 1);
  const swMul = opt.shake ? 1 : .2, brMul = opt.shake ? 1 : .25, kickMul = opt.shake ? 1 : .45;
  const wb = vmPhys.walkBlend * sh, sp = vmPhys.sprintBlend;
  const figX = Math.sin(P.bob * 4.3) * (8.5 + sp * 4.5) * wb;
  const figY = (-Math.cos(P.bob * 8.6 - .35) * .5 + .5) * (8.2 + sp * 5.2) * wb;
  const idleAmp = (2.4 + dread * 2.2 + fatigue * 2.0) * brMul;
  const idleX = Math.cos(vmPhys.breathPh * .5) * idleAmp * .42;
  const idleY = Math.sin(vmPhys.breathPh) * idleAmp;
  const tremX = dread > .2 ? Math.sin(G.t * 23.7) * dread * 2.2 * sh : 0;
  const tremY = dread > .2 ? Math.cos(G.t * 31.1) * dread * 1.9 * sh : 0;
  const swX = vmPhys.sx.p * 34 * swMul, swY = vmPhys.sy.p * 26 * swMul;
  const kickY = vmPhys.kick.p * 18 * kickMul;
  const cx = VW * (hp ? .73 : .815) + (figX + idleX + swX + tremX - sp * 10 * sh) * sc;
  const cy = VH * (hp ? .945 : .915) + (figY + idleY + swY + tremY + (1 - pose) * 32 + kickY + sp * 12 * sh) * sc;
  const rot = -.56 + vmPhys.sr.p * .16 * swMul + (1 - pose) * .15 + Math.sin(P.bob * 4.3) * (.022 + sp * .02) * wb - sp * .08 * sh + vmPhys.kick.p * .06 * kickMul;
  v2.save();
  v2.translate(cx, cy);
  v2.rotate(rot);
  v2.scale(sc, sc);
  if (hp) v2.globalAlpha = .84;
  // pendar tipis sorot di depan lensa saat menyala
  if (flNow > .04) {
    const beamG = v2.createRadialGradient(0, -98, 4, 0, -148, 138);
    beamG.addColorStop(0, `rgba(255,236,192,${(.16 * flNow).toFixed(3)})`);
    beamG.addColorStop(.45, `rgba(245,214,154,${(.055 * flNow).toFixed(3)})`);
    beamG.addColorStop(1, 'rgba(245,214,154,0)');
    v2.fillStyle = beamG;
    v2.beginPath(); v2.moveTo(-22, -96); v2.lineTo(-108, -240); v2.lineTo(108, -240); v2.lineTo(22, -96); v2.closePath(); v2.fill();
  }
  // warna pantulan lingkungan pada badan logam senter (hangat/dingin adaptif)
  const tintR = clamp(Math.round(vmPhys.tintR), 28, 220);
  const tintG = clamp(Math.round(vmPhys.tintG), 28, 225);
  const tintB = clamp(Math.round(vmPhys.tintB), 28, 255);
  // badan tabung senter lawas
  const bodyG = v2.createLinearGradient(-24, 0, 24, 0);
  bodyG.addColorStop(0, '#0c0b09');
  bodyG.addColorStop(.26, `rgb(${tintR},${tintG},${tintB})`);
  bodyG.addColorStop(.44, '#2f2a23');
  bodyG.addColorStop(.78, '#14120f');
  bodyG.addColorStop(1, '#070605');
  v2.fillStyle = bodyG;
  v2.beginPath(); v2.rect(-23, -62, 46, 178); v2.fill();
  // alur pegangan (grip) pada tabung
  v2.fillStyle = 'rgba(0,0,0,.38)';
  for (let y = 12; y <= 76; y += 8) v2.fillRect(-22, y, 44, 3);
  v2.fillStyle = 'rgba(255,235,200,.06)';
  for (let y = 15; y <= 79; y += 8) v2.fillRect(-15, y, 14, 1.5);
  // cincin kuningan tua di leher senter
  const brassG = v2.createLinearGradient(-27, 0, 27, 0);
  brassG.addColorStop(0, '#362712'); brassG.addColorStop(.3, '#9a7a3e'); brassG.addColorStop(.65, '#4c381b'); brassG.addColorStop(1, '#1c1308');
  v2.fillStyle = brassG;
  v2.fillRect(-25, -67, 50, 9);
  // kepala reflektor melebar
  const headG = v2.createLinearGradient(-34, 0, 34, 0);
  headG.addColorStop(0, '#0a0908'); headG.addColorStop(.28, `rgb(${tintR + 18},${tintG + 14},${tintB + 8})`); headG.addColorStop(.55, '#25211b'); headG.addColorStop(1, '#080706');
  v2.fillStyle = headG;
  v2.beginPath(); v2.moveTo(-25, -64); v2.lineTo(-34, -95); v2.lineTo(34, -95); v2.lineTo(25, -64); v2.closePath(); v2.fill();
  // bibir bezel & lensa depan
  v2.fillStyle = '#181410';
  v2.beginPath(); v2.ellipse(0, -95, 34, 9.5, 0, 0, 6.283); v2.fill();
  const lensG = v2.createRadialGradient(0, -95, 2, 0, -95, 28);
  if (flNow > .04) {
    lensG.addColorStop(0, `rgba(255,248,224,${(.55 + .42 * flNow).toFixed(3)})`);
    lensG.addColorStop(.55, `rgba(232,196,128,${(.28 + .42 * flNow).toFixed(3)})`);
    lensG.addColorStop(1, 'rgba(62,48,26,.45)');
  } else {
    lensG.addColorStop(0, 'rgba(90,96,98,.32)');
    lensG.addColorStop(1, 'rgba(18,20,22,.85)');
  }
  v2.fillStyle = lensG;
  v2.beginPath(); v2.ellipse(0, -95, 28, 6.8, 0, 0, 6.283); v2.fill();
  // tombol geser jempol di atas tabung (bergeser maju saat nyala, mundur saat padam)
  v2.fillStyle = '#15120e'; v2.fillRect(-7, -34, 14, 34);
  v2.strokeStyle = 'rgba(215,190,145,.22)'; v2.lineWidth = 1; v2.strokeRect(-7, -34, 14, 34);
  const swPos = G.flash ? -28 : -14;
  v2.fillStyle = G.flash ? '#8b6e3c' : '#4a3d2b';
  v2.fillRect(-5.5, swPos, 11, 13);
  v2.fillStyle = 'rgba(255,240,210,.25)'; v2.fillRect(-4, swPos + 2, 8, 2);
  // bayangan jempol & genggaman tangan di kanan bawah (menyatu dengan gelap tepi layar)
  v2.fillStyle = '#110d0a';
  v2.beginPath(); v2.ellipse(22, 42, 24, 52, -.12, 0, 6.283); v2.fill();
  v2.fillStyle = '#19130f';
  v2.beginPath(); v2.ellipse(10, 14, 14, 24, .32, 0, 6.283); v2.fill();
  v2.restore();
}

/* ---------- putaran utama ---------- */
function frame(d) {
  dt = Math.min(.05, d);
  if (G.mode === 'pause' || G.mode === 'read') return;
  G.t += dt;
  if (capT > 0 && (capT -= dt) <= 0) $('#cap').style.opacity = 0;
  if (sndT > 0 && (sndT -= dt) <= 0) $('#snd').style.opacity = 0;
  if (G.mode === 'card') { G.next.t -= Math.min(.25, d); if (G.next.t <= 0) { const f = G.next.fn; f(); } return; }
  if (G.mode === 'menu') {
    if (opt.shake) {
      P.yaw = -.16 + Math.sin(G.t * .23) * .07;
      P.pitch = -.03 + Math.sin(G.t * .17) * .014;
    } else {
      P.yaw = -.16; P.pitch = -.03;
    }
    const flkTarget = !opt.soft && Math.random() < .009 ? .58 : 1;
    G.lampK = flkTarget < 1 ? flkTarget : G.lampK + (1 - G.lampK) * .18;
    render(); return;
  }
  G.tear = Math.max(0, G.tear - dt * 1.6);
  if (G.mode === 'dead') {
    G.dt += dt; const hitAt = [0, 2.1, 2.3][G.dk];
    if (G.hit === null && G.dt > hitAt) shriek();
    if (G.dk === 1 && G.dt > .9 && !G.d1) { G.d1 = 1; Snd.fx.drag(Snd.once(P.x, .2, P.z - .4, { ref: 1.4 }), 1); }
    if (G.dk === 2 && G.dt > .8 && !G.d1) { G.d1 = 1; Snd.voice(G.name, 74, null, { whisper: true, breath: 1.2, step: .32, g: .9 }); say(G.name + '…', false, 1.6); }
    if (G.hit !== null && G.dt - G.hit < .9) G.tear = Math.max(G.tear, opt.soft ? .1 : .5);
    render();
    if (G.dt > DIE[G.dk]) {
      G.d1 = 0; G.fear = 0;
      if (G.rite) return Cerita.selesai(false);
      if (G.jenis !== 'cerita' && G.mistakes + G.caught >= tk().nyawa) return Cerita.tamat();
      if (G.caught >= tk().nyawa) return ending('tamu');
      const left = [0, 1, 2, 3, 4].filter(i => !G.lost.includes(i)), l = left[Math.random() * left.length | 0];
      G.lost.push(l);
      card('Terbangun', 'Lorong yang sama. Bajumu basah.\nSatu baris di kertas pamali sudah luntur.' + (G.caught === tk().nyawa - 1 ? '\nIa tidak akan melepaskanmu sekali lagi.' : ''), () => startNight(false), 4800);
    }
    return;
  }
  G.nt += dt; G.reda = Math.max(0, (G.reda || 0) - dt);
  if (G.petir > 0) G.petir = Math.max(0, G.petir - dt * 1.9);
  runJobs();
  if (G.rite) { updPlayer(); Cerita.upd(); if (G.mode !== 'play') return; }
  else if (G.door) {
    G.door.t += dt;
    if (G.door.t > 1.05) { const d = G.door.d; G.door = null; if (G.night === 7) return ending(d === 'front' ? 'patuh' : 'pulang'); return decide(d === 'front'); }
  } else {
    updPlayer(); updEvents(); updTamu();
    if (G.mode === 'play') { Hor.tick(); (G.score = G.score || Snd.score()).tick(dt, clamp((G.near || 0) + (Hor.busy ? .5 : 0) + G.night * .04, 0, 1)); }
    if (G.mode !== 'play') return;
  }
  syncRoom(); updAtmos(); updOb();
  if (G.tear > camFeel.prevTear + .28) {
    addShock(Math.min(.85, G.tear), -.02, (Math.random() < .5 ? -1 : 1) * .016);
    Kendali.rumble(.6, .78, 150);
  }
  camFeel.prevTear = G.tear;
  // senter dan lampu gemetar saat ancaman dekat, tidak pernah lebih dari 3 kedipan per detik
  G.ft = (G.ft || 0) - dt;
  if (G.ft < 0) { G.ft = R(.38, 1.4); const s = G.near > .45 || G.flick > 0; G.ftar = s && Math.random() < .55 ? R(.35, .6) : 1; G.ltar = s && Math.random() < .5 ? R(.4, .7) : 1; }
  if (G.flick > 0) G.flick -= dt;
  G.fl += ((G.flash && !(G.fd > 0) ? G.ftar ?? 1 : 0) - G.fl) * Math.min(1, dt * 16);
  G.lampK += ((G.ltar ?? 1) - G.lampK) * Math.min(1, dt * 9);
  P.mx = (P.mx || 0) * (1 - Math.min(1, dt * 9)); P.my = (P.my || 0) * (1 - Math.min(1, dt * 9));
  Snd.listen({ x: P.x, y: 1.6, z: P.z, yaw: P.yaw });
  updClosetCue();
  const tg = G.door ? null : target(); G.tg = tg;
  const s = tamu.peer > 0 || tamu.cium > 0 ? '~' : tg ? tg.t : '';
  const isPad = document.documentElement.dataset.pad === '1';
  if (s !== G.ps) { G.ps = s; $('#pr').innerHTML = s === '~' ? `<b class="n">${isPad ? 'B' : 'Spasi'}</b>Tahan napas` : s ? `<b class="e">${isPad ? 'A' : 'E'}</b>` + s : ''; }
  render();
}
let last = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const d = (t - last) / 1000; if (d < .0145) return; last = t;
  const a = performance.now();
  try { Kendali.poll(Math.min(.05, d)); frame(Math.max(.001, d)); } catch (e) { console.error(e); }
  if (G.mode === 'play' || G.mode === 'menu') E.tune(d, performance.now() - a);
}

/* ---------- jeda, arsip & masukan ---------- */
const cv = $('#cv');
function bangunkanAudio() { if (G.mode === 'play' && Snd.ready && Snd.state === 'suspended') Snd.resume(); }
function lock() { if (Kendali.hp()) return; try { const p = cv.requestPointerLock && cv.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
function bukaArsip() {
  const el = $('#pArs'), seen = store.get('seen', []);
  el.innerHTML =
    '<h3>Yang baru terdengar &amp; terjadi</h3>' +
    (logTeks.length ? '<ul class="log">' + logTeks.slice().reverse().map(t => `<li>${amanHtml(t)}</li>`).join('') + '</ul>' : '<p>Belum ada catatan malam ini.</p>') +
    `<h3>Surat Nenek (${Cerita.punya().length} / ${SURAT.length})</h3><ol class="daftar">${Cerita.rak()}</ol>` +
    `<h3>Kejanggalan ditemukan (${seen.length} / ${World.ANOM.length})</h3><ol class="daftar">` +
    (seen.length ? World.ANOM.filter(a => seen.includes(a[0])).map(a => `<li>${amanHtml(a[1])}</li>`).join('') : '<li class="q">Belum ada yang tercatat.</li>') +
    '</ol>';
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = () => { $('#pPause').hidden = false; el.hidden = true; };
  el.append(b);
  $('#pPause').hidden = true; $('#pSet2').hidden = true; el.hidden = false;
}
function pause(arsipLangsung) {
  if (G.mode !== 'play') return;
  G.mode = 'pause'; keys = {}; drag = false; Kendali.lepas(); Kendali.gelap();
  show('#pause', true); $('#pPause').hidden = false; $('#pSet2').hidden = true; $('#pArs').hidden = true;
  if (arsipLangsung) bukaArsip();
  Snd.suspend();
  if (document.pointerLockElement) try { document.exitPointerLock(); } catch (e) { }
}
function resume() {
  show('#pause', false); G.mode = 'play';
  document.title = 'Malam Ketujuh';
  Snd.resume(); Kendali.terang(); lock();
}
document.addEventListener('pointerlockchange', () => {
  const l = !!document.pointerLockElement;
  if (!l) { keys = {}; drag = false; Kendali.lepas(); }
  if (locked && !l && G.mode === 'play') pause();
  locked = l;
});
document.addEventListener('mousemove', e => {
  if (G.mode !== 'play' || !P || !(locked || drag)) return;
  const k = .0021 * opt.sens, x = clamp(e.movementX, -180, 180), y = clamp(e.movementY, -180, 180);
  P.yaw += x * k; P.pitch = clamp(P.pitch - y * k, -1.25, 1.25);
  P.mx = clamp((P.mx || 0) - x * .0009, -.16, .16); P.my = clamp((P.my || 0) - y * .0009, -.12, .12);
});
cv.addEventListener('mousedown', () => { setPadMode(false); bangunkanAudio(); if (G.mode === 'play') { if (!locked) { drag = true; lock(); } } });
cv.addEventListener('touchstart', () => { setPadMode(false); bangunkanAudio(); }, { passive: true });
addEventListener('pointerdown', e => { if (e.isTrusted && (e.pointerType === 'mouse' || e.pointerType === 'touch')) setPadMode(false); }, true);
addEventListener('gamepaddisconnected', () => setPadMode(false));
addEventListener('mouseup', () => drag = false);
addEventListener('keydown', e => {
  if (e.isTrusted) setPadMode(false);
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') {
    if (e.target.id === 'nm' && e.code === 'Enter' && G.mode === 'menu') newGame();
    if (e.code === 'Escape' && G.mode === 'pause') { e.target.blur(); resume(); }
    return;
  }
  if (/^(Arrow|Space|Tab)/.test(e.code) && G.mode !== 'menu' && G.mode !== 'pause') e.preventDefault();
  if (e.repeat) return;
  bangunkanAudio(); keys[e.code] = true;
  if (G.mode === 'read' && (e.code === 'KeyE' || e.code === 'Escape')) { show('#read', false); G.mode = 'play'; Snd.fx.paper(); if (e.code === 'KeyE') lock(); return; }
  if (G.mode === 'pause' && (e.code === 'Escape' || e.code === 'KeyJ')) return resume();
  if (G.mode !== 'play') return;
  if (e.code === 'KeyE' && !G.door) { const t = target(); if (t) t.f(); }
  else if (e.code === 'KeyF') { if (!P.hide) toggle(); }
  else if (e.code === 'KeyJ') pause(true);
  else if (e.code === 'Escape' || e.code === 'KeyP') pause();
});
addEventListener('keyup', e => keys[e.code] = false);
addEventListener('blur', () => { keys = {}; drag = false; Kendali.lepas(); pause(); });
addEventListener('resize', () => { E.fit(); camFeel.sentFov = 0; fitVM(); if (G.mode === 'pause' && W && P) render(); });
addEventListener('pagehide', () => { if (G.mode === 'play' || G.mode === 'pause') Cerita.simpanKeluar(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (G.mode === 'play' || G.mode === 'pause') Cerita.simpanKeluar(); keys = {}; drag = false; Kendali.lepas(); pause(); }
  document.title = document.hidden && G.mode === 'pause' ? 'Tujuh malam belum selesai.' : 'Malam Ketujuh';
});

/* navigasi menu & jeda dengan gamepad */
let pm = {};
function padMenu(g) {
  const b = i => !!(g.buttons[i] && g.buttons[i].pressed);
  const anyAct = g.buttons.some(x => x && x.pressed) || Math.hypot(g.axes[0] || 0, g.axes[1] || 0) > .3 || Math.hypot(g.axes[2] || 0, g.axes[3] || 0) > .3;
  if (anyAct) setPadMode(true);
  if (G.mode !== 'menu' && G.mode !== 'pause') { pm.a = pm.s = pm.b = 1; return false; }
  const y = g.axes[1] || 0, x = g.axes[0] || 0, dn = b(13) || y > .6, up = b(12) || y < -.6, rt = b(15) || x > .6, lt = b(14) || x < -.6;
  const l = [...document.querySelectorAll((G.mode === 'menu' ? '#menu' : '#pause') + ' :is(button,select,input)')].filter(e => e.offsetParent && !e.disabled);
  const i = l.indexOf(document.activeElement);
  if ((dn || up) && !pm.m && l.length) l[(i + (dn ? 1 : -1) + l.length) % l.length].focus();
  pm.m = dn || up;
  if ((lt || rt) && !pm.h && document.activeElement) {
    const ae = document.activeElement;
    if (ae.tagName === 'INPUT' && ae.type === 'range') {
      const st = +(ae.step || .05);
      ae.value = clamp(+(ae.value) + (rt ? st : -st), +(ae.min || 0), +(ae.max || 1));
      ae.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (ae.tagName === 'SELECT' && ae.options.length) {
      ae.selectedIndex = (ae.selectedIndex + (rt ? 1 : -1) + ae.options.length) % ae.options.length;
      ae.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
  pm.h = lt || rt;
  if (b(0) && !pm.a && document.activeElement && l.includes(document.activeElement)) document.activeElement.click();
  pm.a = b(0);
  if (b(1) && !pm.b) {
    if (G.mode === 'menu') { if ($('#pMain').hidden) tab('pMain'); }
    else if (G.mode === 'pause') { if (!$('#pSet2').hidden || !$('#pArs').hidden) { $('#pPause').hidden = false; $('#pSet2').hidden = true; $('#pArs').hidden = true; } else resume(); }
  }
  pm.b = b(1);
  if (G.mode === 'pause' && b(9) && !pm.s) resume();
  pm.s = b(9);
  return true;
}

/* ---------- pengaturan ---------- */
function settings(el, back) {
  el.innerHTML = '';
  const row = (t, type, k, a = {}) => {
    const l = document.createElement('label'); if (a.off) l.className = 'mati'; l.append(t); let i, valEl = null;
    if (type === 'select') { i = document.createElement('select'); for (const [v, n] of a.o) i.add(new Option(n, v)); i.value = String(opt[k]); }
    else { i = document.createElement('input'); i.type = type; Object.assign(i, a); if (a.off) i.disabled = true; type === 'checkbox' ? i.checked = !!opt[k] && !a.off : i.value = opt[k]; }
    const fmt = v => Math.round(+v * 100) + '%';
    if (type === 'range') {
      const wrapR = document.createElement('span'); wrapR.className = 'rng';
      valEl = document.createElement('span'); valEl.className = 'sval'; valEl.textContent = fmt(opt[k]);
      wrapR.append(i, valEl); l.append(wrapR);
    } else l.append(i);
    i.oninput = () => {
      opt[k] = type === 'checkbox' ? i.checked : type === 'range' || k === 'teks' ? +i.value : i.value;
      if (valEl) valEl.textContent = fmt(opt[k]);
      store.set('opt', opt); apply(k);
    };
    el.append(l);
  };
  const gpuAda = typeof Sinar !== 'undefined' && Sinar.bisa;
  row('Volume', 'range', 'vol', { min: 0, max: 1, step: .05 });
  row('Kepekaan mouse / sentuh', 'range', 'sens', { min: .2, max: 3, step: .1 });
  row('Kecerahan', 'range', 'bright', { min: .5, max: 2.4, step: .1 });
  row('Grafis', 'select', 'q', { o: [['auto', 'Otomatis'], ['darurat', 'Paling ringan (selang-seling)'], ['kentang', 'Kentang'], ['ringan', 'Ringan'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']] });
  row(gpuAda ? 'Cahaya GPU (bayangan & debu)' : 'Cahaya GPU (tidak didukung)', 'checkbox', 'gpu', { off: !gpuAda });
  row('Suara 3D (matikan jika tersendat)', 'checkbox', 'hrtf');
  row('Teks bunyi berarah', 'checkbox', 'cap');
  row('Ukuran teks', 'select', 'teks', { o: [['0.85', 'Kecil'], ['1', 'Biasa'], ['1.25', 'Besar'], ['1.5', 'Sangat besar']] });
  row('Kejutan lebih lembut', 'checkbox', 'soft');
  row('Goyangan kamera', 'checkbox', 'shake');
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
}
function apply(k) {
  if (!k || k === 'vol') Snd.setVol(opt.vol);
  if (!k || k === 'bright') E.setTone(opt.bright);
  if (!k || k === 'q') E.setQuality(opt.q);
  if (!k || k === 'gpu') if (typeof Sinar !== 'undefined') Sinar.hidup = !!opt.gpu;
  if (!k || k === 'teks') document.documentElement.style.setProperty('--t', opt.teks || 1);
  if (!k || k === 'cap') { if (!opt.cap) { sndT = 0; const s = $('#snd'); if (s) s.style.opacity = 0; } }
  if (k === 'hrtf') Snd.hrtf = opt.hrtf;
  if ((G.mode === 'pause' || G.mode === 'menu') && W && P && (!k || k === 'gpu' || k === 'bright' || k === 'q')) render();
}

$('#dif').value = opt.dif; $('#dif').oninput = () => { opt.dif = +$('#dif').value; store.set('opt', opt); }; $('#bFull').onclick = Kendali.full;
const tab = id => { for (const p of ['pMain', 'pHow', 'pSet', 'pCat', 'pMod']) $('#' + p).hidden = p !== id; };
$('#bPlay').onclick = () => newGame(); $('#bCont').onclick = () => newGame(store.get('save', null)); $('#bCatB').onclick = () => tab('pMain');
$('#bMod').onclick = () => { syncMutUI(); $('#mrec').textContent = Cerita.catatan(); tab('pMod'); }; $('#bModB').onclick = () => { syncMutUI(); tab('pMain'); }; $('#bTanpa').onclick = () => { tab('pMain'); newGame(null, 'tanpa'); }; $('#bHari').onclick = () => { tab('pMain'); newGame(null, 'harian'); };
if ($('#bCeritaMut')) $('#bCeritaMut').onclick = () => { tab('pMain'); newGame(); };
for (const [id, k] of [['#mutRedup', 'mutRedup'], ['#mutSatu', 'mutSatu'], ['#mutPeka', 'mutPeka']]) {
  const el = $(id);
  if (el) el.onchange = () => { opt[k] = !!el.checked; store.set('opt', opt); syncMutUI(); };
}
$('#bCat').onclick = () => { $('#srt').innerHTML = Cerita.rak(); const s = store.get('seen', []); $('#cat').innerHTML = World.ANOM.map(a => s.includes(a[0]) ? `<li>${amanHtml(a[1])}</li>` : '<li class="q">belum ditemukan</li>').join(''); tab('pCat'); };
Kendali.init({
  stick: true, main: () => G.mode === 'play', menu: padMenu,
  look(x, y) { if (G.mode !== 'play') return; P.yaw += x * .0021 * opt.sens; P.pitch = clamp(P.pitch - y * .0021 * opt.sens, -1.25, 1.25); P.mx = clamp((P.mx || 0) - x * .0006, -.14, .14); P.my = clamp((P.my || 0) - y * .0006, -.1, .1); },
  buttons: [['Aksi', 'KeyE', 'right:20px;bottom:108px', 1], ['Senter', 'KeyF', 'right:98px;bottom:64px'], ['Napas', 'Space', 'right:20px;bottom:24px', 1], ['Jeda', 'Escape', 'right:18px;top:16px']],
  pad: { 0: 'KeyE', 2: 'KeyF', 1: 'Space', 3: 'KeyJ', 9: 'Escape' },
  close: [['#read', 'KeyE']],
  mulai: ['#bPlay', '#bCont', '#bTanpa', '#bHari', '#bCeritaMut', '#bRes']
});
$('#bHow').onclick = () => tab('pHow');
$('#bSet').onclick = () => { settings($('#pSet'), () => tab('pMain')); tab('pSet'); };
$('[data-back]').onclick = () => tab('pMain');
$('#bRes').onclick = resume;
$('#bArs').onclick = bukaArsip;
$('#bQuit').onclick = () => { Cerita.simpanKeluar(); Snd.resume(); menu(); };
$('#bSet2').onclick = () => { $('#pPause').hidden = true; $('#pArs').hidden = true; $('#pSet2').hidden = false; settings($('#pSet2'), () => { $('#pPause').hidden = false; $('#pSet2').hidden = true; }); };
$('#nm').value = store.get('name', '');
fitVM(); syncMutUI();
