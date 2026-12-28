'use strict';
/* Kampung Kosong: petak umpet yang belum selesai.
   Jerami bergerak saat TIDAK dilihat. Emak bergerak saat DILIHAT. Tiap benda mengubah aturan itu. */
const ITEMS = [
  { id: 'kelereng', kid: 'Udin', at: 'warung', rule: 'Gelap', s: 'Jerami hanya berhenti kalau dilihat dan kena cahaya senter.', y: .02, spots: [[8.6, 19.8], [10, 17.4], [8.2, 17.6]], note: 'Udin tidak takut gelap. Jerami juga tidak lagi. Melihatnya saja tak cukup: ia hanya berhenti kalau kena senter.' },
  { id: 'boneka', kid: 'Sari', at: 'rumah Emak', rule: 'Lari', s: 'Berlari di dekat Emak membuatnya datang.', y: .02, spots: [[16.2, -8.2], [14, -12.2], [18.2, -11.6]], note: 'Sari selalu dimarahi kalau lari. Sekarang Emak datang bila mendengarmu berlari di dekatnya, dilihat atau tidak.' },
  { id: 'layangan', kid: 'Wawan', at: 'sawah', rule: 'Kedip', s: 'Mataku berkedip sendiri. Hati-hati saat menatap Jerami.', y: .03, spots: [[31.8, 9.2], [30.4, 21.6], [22.2, 22]], note: 'Mata Wawan perih kena angin. Matamu juga. Ia akan berkedip sendiri sesekali.' },
  { id: 'cermin', kid: 'Tini', at: 'rumah Tini', rule: 'Cermin', s: 'Tahan Q untuk melihat ke belakang. Tetap terhitung dilihat.', y: .02, spots: [[-13.6, -12], [-16.2, -11.4], [-14.6, -8.2]], note: 'Tini suka mengintip lewat cermin. Tahan Q untuk melihat ke belakang. Yang tampak di cermin tetap terhitung dilihat.' },
  { id: 'seruling', kid: 'Joko', at: 'kebun pisang', rule: 'Berdua', s: 'Ada dua Jerami.', y: .02, spots: [[-31.6, -29.6], [-23.4, -30.6], [-31, -19.4]], note: 'Joko tidak pernah main sendiri. Jerami sekarang ada dua.' },
  { id: 'lonceng', kid: 'Ratna', at: 'sekolah', rule: 'Terbalik', y: .02, spots: [[5.4, -30.2], [-5.4, -31.4], [2, -31.6]], note: 'Ratna suka bohong. Semua aturan TERBALIK sampai kamu menemukan benda lain: Jerami bergerak saat dilihat, Emak bergerak saat tidak dilihat.' },
  { id: 'sandal', kid: 'Dede', at: 'kuburan', rule: 'Jejak', s: 'Emak masih berjalan sebentar setelah aku berpaling.', y: .02, spots: [[-31.6, 16.2], [-23, 19.8], [-24.2, 12.4]], note: 'Dede paling kecil, selalu tertinggal. Emak masih berjalan sebentar setelah kamu memalingkan muka.' }
];
/* kalimat tiap anak saat ketemu, dan sifat yang jadi petunjuk aturannya sebelum benda diambil */
const KATA = { kelereng: 'Permennya kusisain satu. Udah lengket.', boneka: 'Aku nggak lari, kok. Jangan bilang Emak.', layangan: 'Dari atas kelihatan kamu pulang.', cermin: 'Di cermin, kamu masih kecil.', seruling: 'Kalian tahu aku di sini, kan? Kok nggak ada yang bilang?', lonceng: 'Aku nggak marah.', sandal: 'Aku nggak ketinggalan. Aku nungguin kamu.' };
const SIFAT = { kelereng: 'tidak takut gelap', boneka: 'sering dimarahi karena lari', layangan: 'matanya gampang perih', cermin: 'suka mengintip lewat cermin', seruling: 'tidak pernah main sendirian', lonceng: 'suka bohong', sandal: 'selalu tertinggal' };
const nomor = id => ITEMS.findIndex(i => i.id === id);
const tempat = p => { let b = '', d = 1e9; for (const i of ITEMS) for (const q of i.spots) { const e = dist(q[0], q[1], p[0], p[1]); if (e < d) { d = e; b = i.at; } } return b; };
/* pembangkit acak deterministik (Mulberry32) untuk Tantangan Harian berbasis tanggal YYYYMMDD */
function hariIni() {
  const d = new Date(), y = d.getFullYear(), m = d.getMonth() + 1, dd = d.getDate();
  const p2 = n => (n < 10 ? '0' : '') + n;
  return { kode: y * 10000 + m * 100 + dd, teks: `${p2(dd)}/${p2(m)}/${y}` };
}
function seededRng(s) {
  let a = (s | 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function patrolSeed(rng) {
  const seq = [];
  for (let i = 0; i < 16; i++) {
    const r = rng();
    seq.push(r < 0.34 ? 'je' : r < 0.67 ? 'j' : 'e');
  }
  return seq;
}
/* pembacaan lintas-gim aman (hanya baca, tidak pernah gagal bila penyimpanan diblokir) */
function lintasGim(k) {
  try {
    const raw = localStorage.getItem(k);
    if (!raw) return [];
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch (e) { return []; }
}
const aktifMut = () => ({ senter: !!opt.mutSenter, kabut: !!opt.mutKabut, satu: !!opt.mutSatu });
function terapAtmosfer() {
  if (G && G.mut && G.mut.kabut) E.setAtt(1.35, .068, 18.5);
  else E.setAtt(1.6, .03, 27);
}
/* tempat sembunyi diacak tiap permainan (atau deterministik untuk Tantangan Harian); yang terdekat dari gerbang tidak pernah mengubah aturan dasar */
function acak(rng = Math.random) {
  const o = ITEMS.map((_, i) => i);
  do for (let i = 6; i > 0; i--) { const j = (rng() * (i + 1)) | 0; [o[i], o[j]] = [o[j], o[i]]; }
  while (!/boneka|cermin|layangan|sandal/.test(ITEMS[o.indexOf(0)].id));
  return ITEMS.map((d, i) => {
    const sp = ITEMS[o[i]].spots;
    return { id: d.id, p: sp[(rng() * sp.length) | 0] };
  });
}
const NUM = ['satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh'];
let G = null, W = null, amb = {}, hum = null, D = null;
const CAM_FX = { roll: 0, fov: 72, lastFov: 0, lastW: 0, stepDip: 0, vStep: 0, vRight: 0 };
const VM_SP = { x: 0, y: 0, vx: 0, vy: 0, rot: 0, vrot: 0, lyaw: 0, lpitch: 0 };
function setFovSmart(f) {
  const w = E.W || 0;
  if (Math.abs(f - CAM_FX.lastFov) > 0.05 || w !== CAM_FX.lastW) {
    CAM_FX.lastFov = f; CAM_FX.lastW = w;
    E.setFov(f);
  }
}
function vmKick(vx = 0, vy = 0, vr = 0) {
  if (!opt.shake) return;
  const k = opt.soft ? .5 : 1;
  VM_SP.vx = clamp(VM_SP.vx + vx * k, -180, 180);
  VM_SP.vy = clamp(VM_SP.vy + vy * k, -180, 180);
  VM_SP.vrot = clamp(VM_SP.vrot + vr * k, -4.5, 4.5);
}
const has = id => G.found.includes(id), flip = () => G.found[G.found.length - 1] === 'lonceng' && G.found.length < 7 && !G.fin;

/* ---------- bunyi khas ---------- */
const fx = {
  hop(to, g = 1) {
    const t2 = to && Snd.tajam ? Snd.tajam(to, 380, 6) : to;
    Snd.tone({ type: 'triangle', f: 150, f2: 70, d: .13, g: 1.4 * g, to });
    Snd.noise({ f: 2950, f2: 1550, q: .75, a: .025, d: .23, g: 1.75 * g, t: .045, to: t2 });
    Snd.noise({ f: 4900, q: 1.1, d: .11, g: .75 * g, t: .09, to: t2 });
  },
  laugh(to, p = 430, n = 6) { if (!Snd.rekam('tawa_anak', to, .85, { rate: clamp(p / 430, .78, 1.22) })) Snd.voice('hihihihihihi'.slice(0, n * 2), p, to, { step: .085, size: 1.35, g: .7, breath: .25, fall: .82 }); },
  lull(to, fast) {
    const m = [[257.7, 1], [275.4, 1], [257.7, 1.6], [204.5, .8], [187.6, 1], [175, 1], [fast ? 171 : 175, 2]];
    let t = 0;
    for (const [f, d] of m) { const k = d * (fast ? .3 : .52); Snd.voice('u', f, to, { t, step: k * .5, g: .9, breath: .12, size: 1.05, fall: .985 }); t += k; }
  },
  rasp(to, g = .8) { Snd.voice('hah hah', 64, to, { whisper: true, breath: 1.5, step: .3, g }); },
  patter(to, n = 9) { for (let i = 0; i < n; i++) Snd.noise({ f: 700, d: .05, g: .5, t: i * .13, to }); },
  bell(to) { for (const [f, g] of [[620, .4], [1290, .2], [1830, .1]]) Snd.tone({ f, d: 1.6, g, to }); },
  match() { Snd.noise({ f: 3800, d: .3, g: .3 }); Snd.noise({ type: 'lowpass', f: 700, a: .1, d: .7, g: .25, t: .2 }); },
  crow(to) { for (let i = 0; i < 3; i++) Snd.tone({ type: 'sawtooth', f: 520, f2: 380, d: .22, g: .12, t: i * .32, to }); }
};
const src = (x, z, o, l = 4, y = 1.2) => Snd.once(x, y, z, { ref: 2, ...o, muf: World.blocked(P.x, P.z, x, z) ? .5 : 0 }, l);

/* ---------- mulai ---------- */
function fresh(opsi) {
  const harian = opsi && opsi.harian ? hariIni().kode : null;
  const rng = harian ? seededRng(harian ^ 0x51a7c3) : Math.random;
  return {
    found: [], items: acak(rng), dengar: [], deaths: 0, graves: [], me: false,
    lampUsed: [0, 0, 0, 0, 0], did: [], cp: [0, 32, 0], time: 0, how: [],
    mut: aktifMut(), harian, patrolSeq: harian ? patrolSeed(rng) : [], patrolIdx: 0
  };
}
function saveGame() {
  const { found, items, dengar, deaths, graves, me, lampUsed, did, cp, time, how, mut, harian, patrolSeq, patrolIdx } = G;
  store.set('save', { found, items, dengar, deaths, graves, me, lampUsed, did, cp, time, how, mut, harian, patrolSeq, patrolIdx });
}
H.quit = () => {
  if (!G) return;
  store.set('lastQuit', { t: Date.now(), found: G.found ? G.found.length : 0, end: G.end || null, quit: true });
};
H.start = (cont, opsi) => {
  const s = cont && store.get('save', null);
  G = Object.assign(fresh(opsi), s || {});
  G.mut = Object.assign({ senter: false, kabut: false, satu: false }, G.mut || {});
  if (!Array.isArray(G.patrolSeq)) G.patrolSeq = [];
  reset();
  if (!amb.wind) for (const k of ['drone', 'wind', 'daun', 'fear', 'breath', 'lorong']) amb[k] = Snd.loop(k);
  if (!amb.crickets) { amb.crickets = Snd.serangga('jangkrik'); amb.katak = Snd.serangga('katak'); }
  if (!hum) { hum = Snd.at(0, 1.7, -99, { ref: 2.2, roll: 1.1, far: .35 }); }
  Snd.setRoom(inside() ? 'dalam' : 'luar');
  quiet(1);
  if (s) {
    G.ob = { on: false };
    say((G.harian ? `Tantangan Harian #${G.harian}. ` : '') + 'Kamu kembali. ' + left() + ' anak belum ketemu.', 4);
    return;
  }
  store.del('save');
  const ends = store.get('ends', []), pertama = !store.get('ob', false);
  G.ob = { on: pertama, flash: false, pelita: false, tatap: false, t: 0 };
  const kartu3 = ends.length
    ? 'Malam ini ada kertas terselip lagi di bawah pintumu.\n“Kamu balik lagi. Kami masih ngumpet.”'
    : 'Malam ini ada kertas terselip di bawah pintumu.\n“Kami masih ngumpet.”';
  cards([
    ['', 'Waktu kamu kecil, kalian main petak umpet di kampung ini sampai lewat magrib.\nKamu yang jaga.'],
    ['', 'Kamu bosan, lalu pulang tanpa mencari siapa-siapa.\nBesok paginya, kampung ini kosong.'],
    ['', kartu3]
  ], () => {
    const pembuka = G.harian
      ? `Tantangan Harian #${G.harian}. Tujuh anak, tujuh benda di kampung malam ini.`
      : ends.length >= 2
        ? 'Kampung ini mengingat langkahmu. Tujuh anak, tujuh benda.'
        : 'Tujuh anak. Tujuh benda yang mereka bawa waktu bersembunyi.';
    say(pembuka, 4.6);
    Object.assign(G.jer[0], mkJer(), { on: true, latih: 1, x: 0, z: 17.5, ry: 0 });
    if (!pertama) {
      after(5.5, () => say('Tahan Spasi untuk memejamkan mata. Yang jaga harus mendengar.', 6));
      after(15, () => say('Tekan J untuk membuka buku catatan dan peta.', 5));
    } else {
      after(26, () => { if (!G.found.length && !G.dead) say('Tahan Spasi untuk mendengar tawa mereka, atau tekan J untuk peta.', 5.5); });
    }
  });
};
function mkKunang() {
  const spots = [[2.8, 23.8], [-2.5, 9], [6, 15], [22, 11], [27, 17], [-24, 14], [-25, -21], [0.8, 4.5], [-4.5, -14], [12, 5], [-16, 4], [19, -4], [-8, 22], [18, 20]];
  return spots.map((s, i) => ({ bx: s[0], bz: s[1], y0: .65 + (i % 4) * .24, ph: i * 1.37, r: .7 + (i % 3) * .35, sp: .45 + (i % 5) * .09 }));
}
function mkWisps() {
  const l = [];
  for (let i = 0; i < 14; i++) {
    const a = i * 2.39996, r = 4.5 + (i % 5) * 3.4;
    l.push({ x: P.x + Math.sin(a) * r, z: P.z + Math.cos(a) * r, y: .06 + (i % 3) * .08, ph: i * 1.1, s: .8 + (i % 4) * .22, sp: .28 + (i % 3) * .08 });
  }
  return l;
}
function reset() {
  P.x = G.cp[0]; P.z = G.cp[1]; P.yaw = G.cp[2]; P.pitch = 0; P.sp = 0; P.bob = 0; P.step = 0; P.st = 1; P.v = 0;
  Object.assign(G, {
    flash: true, fl: 1, bat: 1, batWarn: 0, tear: 0, near: 0, stare: 0, heat: 0, phase: 'calm', pt: R(14, 20),
    shut: 0, eyes: 0, count: 0, off: 0, blink: R(8, 12), bl: 0, mir: false, dead: null, fin: null,
    ap: [], scT: R(12, 18), ambT: R(11, 18), flowT: 0, hbT: 0, ftar: 1, ft: 0, giggle: .6,
    lampT: W ? W.lamps.map(() => 0) : [0, 0, 0, 0, 0], hold: 0, idle: 0, ht: 0, kabut: 0, buram: false, sg: 0, sgc: 0,
    lw0: 0, lw1: 0, lw2: 0, lw3: 0, lw4: 0,
    mundurT: 0, mundurCd: 0, lifeK: 1, vmDrop: 0, vmClick: 0,
    moonX: P.x, moonZ: P.z - 6, moonK: 0,
    kunang: mkKunang(), wisps: mkWisps()
  });
  Object.assign(CAM_FX, { roll: 0, fov: 72, stepDip: 0, vStep: 0, vRight: 0 });
  Object.assign(VM_SP, { x: 0, y: 0, vx: 0, vy: 0, rot: 0, vrot: 0, lyaw: P.yaw, lpitch: P.pitch });
  G.jer = [mkJer(), mkJer()];
  G.em = { on: false, x: 0, z: -99, ry: 0, seen: 0, linger: 0, lCue: 0, wait: 0, warnT: 0, hum: 0, v: 0 };
  G.dec = W.decoys.map(d => ({ x: d[0], z: d[1], ry: d[2] })).concat(G.graves.map(g => ({ x: g[0], z: g[1], ry: g[2], mine: true })));
  for (const d of G.dec) { d.hx = d.x; d.hz = d.z; }
  for (const l of W.lamps) l.on = false;
  terapAtmosfer();
  rebake(); World.flow(P.x, P.z);
  Snd.setRoom(inside() ? 'dalam' : 'luar');
}
const mkJer = () => ({ on: false, x: 0, z: -99, ry: 0, pose: 0, moved: 0, snd: 0, warn: 0, hes: 0, lockT: 0, hopT: 0, cueT: 0, leave: false, near: false, boo: 0, latih: 0, from: null, pin: false, age: 0 });
const left = () => 7 - G.found.length;
function quiet(t) {
  if (!amb.wind) return;
  amb.lorong.set(G.found.length * .045, t);
  amb.crickets.set(.9, t);
  amb.wind.set(.3, t);
  amb.daun.set(.34, t);
  amb.drone.set(.18 + G.found.length * .03, t);
  amb.fear.set(0, .4);
  amb.breath.set(0, .4);
}
const tenang = t => { if (G.phase === 'calm' && !G.fin && !G.dead) quiet(t); };
function rebake(x, z) { for (const c of W.chunks) if (x === undefined || dist(c.x, c.z, x, z) < c.r + 8) E.bake([c.m], W.lamps, World.blocked); }

/* ---------- pandangan: cocok di layar mendatar maupun ponsel tegak ---------- */
const view = () => P.yaw + (G.mir ? Math.PI : 0);
const hfov = () => Math.atan(E.W / (2 * Math.max(1, E.foc)));
const vfov = () => Math.atan(E.H / (2 * Math.max(1, E.foc)));
function visible(x, z, top = 1.9) {
  if (G.shut > .5) return false;
  const d = dist(x, z, P.x, P.z); if (d > 27) return false; if (d < .3) return true;
  const a = Math.abs(wrap(Math.atan2(x - P.x, -(z - P.z)) - view()));
  if (a > hfov() + .35 / d) return false;
  const p = G.mir ? 0 : P.pitch, vf = vfov() + .06;
  const lo = Math.atan((.2 - 1.6) / d), hi = Math.atan((top - 1.6) / d);
  if (hi < p - vf || lo > p + vf) return false;
  return !World.blocked(P.x, P.z, x, z);
}
function lit(x, z) {
  if (W.lamps.some(l => l.on && dist(l.x, l.z, x, z) < 7)) return true;
  return G.flash && !(G.off > 0) && dist(x, z, P.x, P.z) < 16 && Math.abs(wrap(Math.atan2(x - P.x, -(z - P.z)) - view())) < .42;
}
const safeAt = (x, z, r = 4.4) => W.lamps.some(l => l.on && dist(l.x, l.z, x, z) < r);
function hidden(dmin, dmax, aimTo, avoidObj) {
  let b = null, bs = -1e9;
  const minSteps = dmin >= 8 ? 14 : 6;
  for (let i = 0; i < 95; i++) {
    const a = R(0, 6.283), r = R(dmin, dmax), x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r;
    const steps = World.far(x, z);
    if (!World.free(x, z) || steps < minSteps || steps > dmax * 5 || visible(x, z) || safeAt(x, z, 6)) continue;
    let s = Math.random();
    if (aimTo) {
      const c = Math.cos(wrap(Math.atan2(x - P.x, z - P.z) - Math.atan2(aimTo[0] - P.x, aimTo[1] - P.z)));
      s = c * 1.8 + s;
    }
    if (avoidObj && avoidObj.on) {
      /* jaga sudut pisah antara Jerami & Emak agar tidak menumpuk di satu lorong */
      const sep = Math.abs(wrap(Math.atan2(x - P.x, z - P.z) - Math.atan2(avoidObj.x - P.x, avoidObj.z - P.z)));
      s += Math.min(1.6, sep) * 1.1;
    }
    if (s > bs) { bs = s; b = [x, z]; }
  }
  return b;
}
function goal() {
  let b = null, d = 1e9;
  for (const i of G.items) if (!has(i.id)) { const e = dist(i.p[0], i.p[1], P.x, P.z); if (e < d) { d = e; b = i.p; } }
  return b || (G.found.length === 7 ? [0, 0] : [0, 34]);
}
/* bergerak menuju pemain lewat aliran; mengembalikan false bila tertahan */
function chase(o, v) {
  const d = dist(o.x, o.z, P.x, P.z); let t = [P.x, P.z];
  if (d > 2 || World.blocked(o.x, o.z, P.x, P.z)) { t = World.next(o.x, o.z); if (!t) return false; }
  const e = dist(o.x, o.z, t[0], t[1]); if (e < .01) return false;
  const s = Math.min(e, v * dt), x = o.x + (t[0] - o.x) / e * s, z = o.z + (t[1] - o.z) / e * s;
  if (safeAt(x, z)) { o.ry = Math.atan2(P.x - o.x, P.z - o.z); return false; }
  o.x = x; o.z = z; o.ry = Math.atan2(P.x - o.x, P.z - o.z); return true;
}

/* ---------- Jerami ---------- */
function updJer(j) {
  if (!j.on) return;
  const d = dist(j.x, j.z, P.x, P.z);
  const rawVis = visible(j.x, j.z, 2);
  let v = rawVis;
  if (has('kelereng') && v) {
    v = lit(j.x, j.z);
    if (!v && !flip() && d < 12 && !G.did.includes('gelap_warn')) {
      G.did.push('gelap_warn');
      say('Sentermu mati! Sejak ada kelereng, Jerami tetap maju di gelap.', 4.5);
    }
  }
  const mv = flip() ? v : !v;
  j.pin = v && !mv; j.age += dt;
  if (j.lockT > 0) j.lockT = Math.max(0, j.lockT - dt * 4);
  if (j.leave) {
    if (!visible(j.x, j.z)) {
      j.on = false; j.leave = false;
      if (j.from) { Object.assign(j.from, { x: j.x, z: j.z, hx: j.x, hz: j.z, ry: j.ry, off: false }); j.from = null; }
      else W.pile = { x: j.x, z: j.z };
      Snd.noise({ f: 2400, d: .7, g: .5, to: src(j.x, j.z) });
    }
    return;
  }
  if (j.latih) return latihan(j, d, v);
  if (mv) {
    if (d > 24 || World.far(j.x, j.z) < 0) { const s = hidden(12, 18); if (s) { j.x = s[0]; j.z = s[1]; } return; }
    /* mencegah jepitan tak adil saat Emak tepat di depan (< 4,2 m) memaksa pemain memalingkan muka */
    if (G.em.on && !G.em.leave && G.em.seen > .2 && dist(G.em.x, G.em.z, P.x, P.z) < 4.2 && d < 5.5) j.hes = Math.max(j.hes, .55);
    if (j.hes > 0) { j.hes -= dt; return; }
    if (d < 2.6 && j.warn <= 0 && !j.near) {
      j.near = true; j.warn = opt.soft ? 1.25 : .92;
      Snd.duck(.7, .5);
      const s = src(j.x, j.z, { ref: 1.5 });
      fx.hop(s, 1.45); Snd.fx.bisik(s, .65); Sentuh.rumble(0.28, 0.48, 100);
      cue('jerami bergesek, dekat sekali', j.x, j.z);
    }
    if (j.warn > 0) { j.warn -= dt; return; }
    const two = G.jer[0].on && G.jer[1].on ? .62 : 1;
    const sp = Math.min(4.25, 2.72 + G.found.length * .2) * two * Math.max(.7, 1 - G.deaths * .07) * (G.found.length === 1 && j.age < 12 ? .62 : 1);
    if (chase(j, sp)) {
      j.moved += dt; j.hopT += dt; j.snd -= dt;
      if (j.snd < 0) {
        j.snd = R(.28, .41);
        fx.hop(src(j.x, j.z, { ref: 2.6 }, 1.5), R(.8, 1.15));
        if (now > j.cueT) {
          j.cueT = now + (d < 5.5 ? 2.6 : 5.2);
          cue(d < 5.5 ? 'jerami bergesek, makin dekat' : 'jerami bergesek', j.x, j.z);
        }
      }
    }
    if (dist(j.x, j.z, P.x, P.z) < .95 && !safeAt(P.x, P.z)) die('jerami', j);
  } else {
    if (j.moved > .14) {
      j.pose = 1 + Math.random() * 3 | 0;
      j.lockT = 1;
      if (d < 7.5) {
        if (d < 6) { Snd.duck(.55, .36); Snd.fx.snap(src(j.x, j.z, { ref: 2.2 }), .75); }
        Snd.fx.creak(src(j.x, j.z));
        if (d < 5.2 && now > j.cueT) { j.cueT = now + 4.5; cue('jerami mendadak kaku', j.x, j.z); }
        if (d < 3.5) {
          j.pose = 2;
          if (!j.boo) { j.boo = now; Snd.fx.sting(opt.soft ? .24 : .68); G.tear = opt.soft ? .1 : .45; Sentuh.rumble(0.38, 0.58, 120); vmKick(28, -24, 1.1); }
        }
      }
    }
    j.moved = 0; if (d > 4) j.near = false; if (j.boo && now - j.boo > 14) j.boo = 0;
  }
}
/* pertemuan pertama: aturannya sama, tetapi ia berhenti tepat di belakangmu dan tidak menyentuh */
function latihan(j, d, v) {
  if (!v) {
    if (d > 26 || World.far(j.x, j.z) < 0) { const s = hidden(9, 14); if (s) { j.x = s[0]; j.z = s[1]; } return; }
    if (d > 2.7 && chase(j, G.shut > .5 ? 3.6 : 1.75)) {
      j.moved += dt; j.hopT += dt; j.snd -= dt;
      if (j.snd < 0) { j.snd = R(.3, .42); fx.hop(src(j.x, j.z, { ref: 2.4 }, 1.5), .8); if (now > j.cueT) { j.cueT = now + 8; cue('jerami bergesek', j.x, j.z); } }
    }
  } else if (j.moved > .4) {
    j.moved = 0; j.pose = 1 + Math.random() * 3 | 0; j.lockT = 1;
    Snd.fx.snap(src(j.x, j.z)); Snd.fx.creak(src(j.x, j.z));
    if (!j.k1) { j.k1 = 1; say('Orang-orangan itu tadi tidak di situ. Ia berjalan selagi tidak kulihat.', 5.5); }
    else if (d < 4 && !j.k2) { j.k2 = 1; Snd.fx.sting(opt.soft ? .15 : .45); say('Selama kutatap, ia diam. Hanya selama kutatap.', 4.5); }
  }
}
/* Jerami selalu orang-orangan yang meninggalkan tiangnya: tiang kosong berarti ada yang sedang berjalan */
function tiang() {
  const l = G.dec.filter(d => {
    if (d.off || visible(d.x, d.z, 2.2) || safeAt(d.x, d.z, 6) || World.far(d.x, d.z) < 14) return false;
    const e = dist(d.x, d.z, P.x, P.z); return e > 11 && e < 25;
  });
  if (!l.length) return null;
  if (G.harian) {
    l.sort((a, b) => dist(a.x, a.z, P.x, P.z) - dist(b.x, b.z, P.x, P.z));
    return l[(G.patrolIdx + G.found.length) % l.length];
  }
  return pick(l);
}
/* cari koridor buta di belakang pemain untuk respons AI adaptif Emak */
function blindBehind() {
  const y = P.yaw;
  for (let i = 0; i < 28; i++) {
    const r = 6.2 + (i % 7) * 0.85, side = ((i / 7 | 0) - 1.5) * 1.35 + R(-.4, .4);
    const x = P.x - Math.sin(y) * r + Math.cos(y) * side;
    const z = P.z + Math.cos(y) * r + Math.sin(y) * side;
    const steps = World.far(x, z);
    if (!World.free(x, z) || steps < 10 || steps > 36 || visible(x, z, 2.1) || safeAt(x, z, 5.2)) continue;
    if (dist(x, z, P.x, P.z) >= 5.8) return [x, z];
  }
  return null;
}

/* ---------- Emak ---------- */
function updEmak() {
  const e = G.em; if (!e.on) return;
  if (e.warnT > 0) {
    e.warnT -= dt;
    hum.move(e.x, 1.7, e.z);
    e.ry = Math.atan2(P.x - e.x, P.z - e.z);
    return;
  }
  const d = dist(e.x, e.z, P.x, P.z), v = visible(e.x, e.z, 2.1);
  if (v) {
    e.linger = has('sandal') ? 1.25 : 0; e.lCue = 0;
    if (!e.met) { e.met = 1; if (G.found.length < 4) say('Jangan ditatap. Ia hanya berjalan kalau dilihat.', 4); }
  } else {
    e.linger -= dt;
    if (e.linger > 0 && d < 12 && !e.lCue) {
      e.lCue = 1;
      Snd.noise({ f: 360, q: 1.1, d: .16, g: .42, to: src(e.x, e.z, { ref: 2 }, 1.5, .2) });
      cue('langkah Emak masih mendekat sebentar', e.x, e.z);
    }
  }
  const heard = has('boneka') && P.run && P.v > 2.6 && d < 17;
  let mv = flip() ? !v : v || e.linger > 0;
  if (heard) { mv = true; if (now > (e.hc || 0)) { e.hc = now + 7; cue('Emak mendengar langkahmu', e.x, e.z); } }
  if (e.leave) { if (!v) { e.on = false; e.leave = false; cue('senandung itu menjauh', e.x, e.z); } }
  hum.move(e.x, 1.7, e.z);
  if (now > (e.mf || 0)) { e.mf = now + .2; hum.muffle(World.blocked(P.x, P.z, e.x, e.z) ? .5 : 0); }
  e.hum -= dt;
  if (e.hum < 0) {
    e.hum = mv ? 1.8 : 4.4; fx.lull(hum.in, mv);
    if (now > (e.cu || 0)) { e.cu = now + (mv ? 5.5 : 9); cue(mv ? 'senandung perempuan, makin cepat' : 'senandung perempuan', e.x, e.z); }
  }
  const pinch = G.jer.some(j => j.on && j.pin && dist(j.x, j.z, P.x, P.z) < 9);
  if (mv) {
    e.seen += dt;
    e.v = Math.min(flip() ? 2.95 : 4.3, 1.68 + e.seen * .4 + G.found.length * .08) * (pinch ? .78 : 1);
    chase(e, e.v);
    e.rs = (e.rs || 0) - dt; if (e.rs < 0 && d < 9) { e.rs = 1.5; fx.rasp(hum.in); }
  } else {
    e.seen = Math.max(0, e.seen - dt * .75); e.wait -= dt;
    if (e.wait < 0 && d > 7 && !v) {
      e.wait = R(9, 14);
      const s = hidden(8, 14, goal(), G.jer[0].on ? G.jer[0] : null);
      if (s) {
        e.x = s[0]; e.z = s[1]; e.ry = Math.atan2(P.x - e.x, P.z - e.z);
        const nd = dist(e.x, e.z, P.x, P.z);
        if (nd < 15) {
          Snd.fx.bisik(src(e.x, e.z, { ref: 2.2 }, 2), .45);
          if (nd < 12 && now > (e.cu || 0) - 3) { e.cu = now + 5; cue('desis pelan bergeser di gelap', e.x, e.z); }
        }
      }
    }
    if (!v) e.ry += wrap(Math.atan2(P.x - e.x, P.z - e.z) - e.ry) * Math.min(1, dt);
  }
  if (dist(e.x, e.z, P.x, P.z) < 1.05 && !safeAt(P.x, P.z)) die('emak', e);
}

/* ---------- sutradara: memuncak, lalu dipaksa mundur ---------- */
function hunt(who) {
  G.phase = 'hunt'; G.pt = R(46, 62); G.heat = 0; G.ht = 0;
  const n = G.found.length;
  if (!who) {
    if (n < 2) who = 'j';
    else if (n === 2) who = 'e';
    else if (G.harian && G.patrolSeq && G.patrolSeq.length) who = G.patrolSeq[(G.patrolIdx++) % G.patrolSeq.length];
    else who = Math.random() < .2 + n * .08 - G.deaths * .12 ? 'je' : Math.random() < .5 ? 'j' : 'e';
  }
  amb.crickets.set(0, .12); amb.katak.set(0, .1); amb.wind.set(.05, .6); amb.daun.set(.04, .35); amb.drone.set(.12, .4);
  Snd.duck(.82, 2.4);
  after(2.6, () => {
    if (G.phase !== 'hunt' || G.fin || G.dead) return;
    amb.drone.set(.2 + n * .02, 3); amb.crickets.set(.75, 1); amb.daun.set(.2, 2);
    if (!G.did.includes('sunyi')) { G.did.push('sunyi'); after(1.5, () => say('Jangkriknya bunyi lagi. Kecuali dari satu arah.', 5)); }
  });
  if (n && now > (G.hq || 0)) { G.hq = now + 40; cue('semua jangkrik mendadak diam', undefined, undefined, 3); }
  if (who.includes('j')) for (let i = 0; i < (has('seruling') ? 2 : 1); i++) {
    const d = tiang(), s = d ? [d.x, d.z] : hidden(13, 19);
    if (s) Object.assign(G.jer[i], mkJer(), { on: true, x: s[0], z: s[1], from: d });
    if (d) d.off = true;
  }
  if (who.includes('e')) {
    const s = hidden(10, 16, goal(), G.jer[0].on ? G.jer[0] : null);
    if (s) Object.assign(G.em, { on: true, leave: false, x: s[0], z: s[1], seen: 0, wait: R(9, 14), warnT: 0, hum: .5, linger: 0, lCue: 0, met: G.em.met });
  }
}
function calm(t) { G.phase = 'calm'; G.pt = t || R(20, 32) - G.found.length; for (const o of [...G.jer, G.em]) if (o.on) o.leave = true; quiet(3); }
function direct() {
  const act = [...G.jer, G.em].filter(o => o.on && !o.latih), J = G.jer.filter(j => j.on && !j.leave && !j.latih);
  let rate = 1, m = 99;
  for (const o of act) m = Math.min(m, dist(o.x, o.z, P.x, P.z));
  const k = act.length ? clamp(1.2 - m / 10, 0, 1) : 0; G.near = k;
  const stT = G.em.on && !G.em.leave && G.em.seen > .15 ? clamp(G.em.seen / 2.2, 0, 1) : 0;
  G.stare += (stT - G.stare) * Math.min(1, dt * 3.5);
  amb.fear.set(k * k * .8, .3);
  if (k > .3) { G.hbT -= dt; if (G.hbT < 0) { G.hbT = 1.05 - k * .5; Snd.fx.heart(k * .55); Sentuh.rumble(.1 + k * .22, .24 + k * .45, 70); } }
  /* AI adaptif: bila pemain terlalu lama mundur sambil membekukan Jerami, Emak memotong koridor belakang dengan peringatan spasial yang adil */
  G.mundurCd = Math.max(0, (G.mundurCd || 0) - dt);
  if (G.mundurT > 4.2 && G.mundurCd <= 0 && !G.fin && !G.dead && !safeAt(P.x, P.z) && G.found.length >= 2) {
    const e = G.em;
    const bisaGeser = e.on && !e.leave && !visible(e.x, e.z, 2.1);
    const bisaMasuk = !e.on && G.phase === 'hunt' && G.mundurT > 5.4;
    if (bisaGeser || bisaMasuk) {
      const sp = blindBehind();
      if (sp) {
        Object.assign(e, {
          on: true, leave: false, x: sp[0], z: sp[1],
          ry: Math.atan2(P.x - sp[0], P.z - sp[1]),
          seen: 0, wait: R(10, 14), warnT: opt.soft ? 1.85 : 1.45,
          hum: 1.5, linger: 0, lCue: 0, met: e.met
        });
        const s = src(sp[0], sp[1], { ref: 2.1 }, 3);
        Snd.fx.bisik(s, .72);
        Snd.noise({ f: 340, q: 1.0, d: .18, g: .46, t: .22, to: s });
        Snd.noise({ f: 300, q: 1.0, d: .16, g: .42, t: .58, to: s });
        cue('langkah pelan & bisikan tepat di belakangmu', sp[0], sp[1], 3.2);
        if (!G.did.includes('habit_mundur')) {
          G.did.push('habit_mundur');
          after(.45, () => { if (!G.dead && !G.fin) say('Ia membaca kebiasaanku mundur. Ada yang menunggu di belakang.', 4.8); });
        }
        G.mundurT = 0; G.mundurCd = 22;
      }
    }
  }
  /* menatap saja tidak menghabiskan waktu pengejaran: ia bosan kalau kamu menjauh, bersembunyi di cahaya, atau menemukan benda */
  if (G.phase === 'hunt') {
    const pin = J.some(j => j.pin); G.ht += dt;
    if (pin) rate = .3; else if (J.length && !(G.em.on && !G.em.leave) && m < 10) rate = .75;
    if (safeAt(P.x, P.z)) rate = 2;
    G.heat += dt * (m < 3 ? .1 : m < 7 ? .055 : 0) * (pin ? .25 : 1);
    if (!G.did.includes('tiang')) {
      const t = G.dec.find(d => d.off && dist(d.hx, d.hz, P.x, P.z) < 14 && visible(d.hx, d.hz));
      if (t) { G.did.push('tiang'); say('Tiang ini tadi ada isinya.', 4); }
    }
  } else if (safeAt(P.x, P.z)) {
    /* beri napas tenang sejenak ketika melangkah keluar dari cahaya pelita */
    G.pt = Math.max(G.pt, 4.5);
  }
  G.pt -= dt * rate;
  if (G.phase === 'hunt') { if (G.pt < 0 || G.heat > 1 || G.ht > 105) calm(); }
  else if (G.pt < 0 && G.found.length && !G.fin && !safeAt(P.x, P.z)) hunt();
}

/* jangkrik berhenti di sekitar yang lewat: lubang sunyi itu menunjuk arahnya */
function sunyi() {
  let b = null, m = 21;
  for (const o of [...G.jer, G.em]) if (o.on && !o.leave && !o.latih) { const d = dist(o.x, o.z, P.x, P.z); if (d < m) { m = d; b = o; } }
  const y = view();
  amb.crickets.hole(y, b ? Math.atan2(b.x - P.x, -(b.z - P.z)) : null);
  amb.katak.hole(y, null, Math.atan2(26 - P.x, -(14 - P.z)));
  if (b && G.ht > 4 && now > G.sgc && sndT <= 0) { G.sgc = now + 8; cue('jangkrik diam', b.x, b.z); }
}

/* bunyi latar alami kampung kosong pada masa tenang: bambu, kayu rumah, burung malam jauh */
function villageAmb() {
  if (G.phase !== 'calm' || G.shut > .4 || G.near > .2 || G.fin) return;
  G.ambT -= dt; if (G.ambT > 0) return;
  G.ambT = R(13, 23);
  const r = Math.random();
  if (r < .42) {
    const a = R(0, 6.283), d = R(10, 20), x = clamp(P.x + Math.sin(a) * d, -34, 34), z = clamp(P.z + Math.cos(a) * d, -34, 34);
    Snd.fx.bambu(src(x, z, { ref: 4, far: .3 }, 3), R(.32, .5));
    if (sndT <= 0) cue('bambu beradu tertiup angin', x, z, 2);
  } else if (r < .78) {
    const h = W.shut.find(q => dist(P.x, P.z, q[0], q[1]) < 22);
    if (h) {
      Snd.fx.kayu(src(h[0], h[1], { ref: 3.5, far: .2 }, 3), R(.28, .44));
      if (sndT <= 0) cue('kayu rumah tua berderit', h[0], h[1], 2);
    }
  } else {
    const a = R(0, 6.283), x = P.x + Math.sin(a) * 28, z = P.z + Math.cos(a) * 28;
    Snd.fx.burung(src(x, z, { ref: 9, far: .6 }, 4, 5), .2);
    if (sndT <= 0) cue('suara burung malam, jauh', x, z, 2.2);
  }
}

/* ---------- penampakan: masing-masing hanya sekali ---------- */
const ahead = (d, s = 0) => { const y = P.yaw; return [P.x + Math.sin(y) * d + Math.cos(y) * s, P.z - Math.cos(y) * d + Math.sin(y) * s]; };
const open = (d, s = 0) => { const p = ahead(d, s); return World.free(p[0], p[1]) && !World.blocked(P.x, P.z, p[0], p[1]) ? p : null; };
const inside = () => W.rooms.some(r => P.x > r[0] && P.x < r[2] && P.z > r[1] && P.z < r[3]);
const SC = {
  lari() { const a = open(11, -5), b = open(11, 5); if (!a || !b || inside()) return; const s = src(a[0], a[1], { ref: 4 }, 3); fx.patter(s, 14); after(.9, () => fx.laugh(src(b[0], b[1], { ref: 3 }))); cue('anak kecil berlari', a[0], a[1]); G.ap.push({ k: 'kid', i: 1, x: a[0], z: a[1], b, sp: 6.4, t: 1.7, run: 1 }); return 1; },
  ayunan() { const s = W.swing, d = dist(P.x, P.z, s.x, s.z); if (d > 15 || d < 7 || !visible(s.x, s.z)) return; G.ap.push({ k: 'swing', t: 16, x: s.x, z: s.z, c: 0 }); cue('rantai ayunan berderit', s.x, s.z); return 1; },
  jendela() { const h = W.shut.find(q => { const d = dist(P.x, P.z, q[0], q[1]); return d < 17 && d > 7 && visible(q[0], q[1] + (q[1] > 0 && q[1] < 12 ? -1 : 1) * (q[3] / 2 + .3), 2); }); if (!h) return; const f = h[1] > 0 && h[1] < 12 ? -1 : 1; G.ap.push({ k: 'win', x: h[0] + 1.2, z: h[1] + f * (h[3] / 2 + .05), t: 6 }); Snd.fx.tick(src(h[0], h[1], { ref: 5 })); cue('lampu jendela menyala sesaat', h[0], h[1]); return 1; },
  bola() { const p = open(9); if (!p || inside()) return; const b = ahead(1.3); G.ap.push({ k: 'ball', x: p[0], z: p[1], b, sp: 2.3, t: 9 }); cue('bola menggelinding', p[0], p[1]); for (let i = 0; i < 7; i++) after(i * .5, () => Snd.noise({ f: 260, d: .1, g: .5, to: src(p[0], p[1], { ref: 4 }) })); after(4, () => { const q = ahead(-2); fx.laugh(src(q[0], q[1], { ref: 1.5 })); cue('tawa anak', q[0], q[1]); }); return 1; },
  baris() { if (G.found.length < 3 || inside() || !open(11) || !open(11, -3) || !open(11, 3)) return; const mid = ahead(11, 0); for (let i = 0; i < 7; i++) { const p = ahead(11, (i - 3) * .95); G.ap.push({ k: 'kidH', i, x: p[0], z: p[1], ry: -P.yaw + Math.PI, t: 9, shy: 6.5 }); } amb.crickets.set(0, .1); amb.wind.set(0, .3); amb.daun.set(0, .2); cue('suasana mendadak hening', mid[0], mid[1]); after(9.4, () => tenang(3)); return 1; },
  ketuk() { const h = W.shut.find(q => dist(P.x, P.z, q[0], q[1]) < 8); if (!h) return; const s = src(h[0], h[1], { ref: 3.4 }, 6); Snd.fx.knock(s, 3); cue('ketukan dari dalam rumah', h[0], h[1]); after(2, () => { if (!Snd.rekam('sudah_dekat', s, .95)) Snd.voice('sudah belum', 380, s, { step: .2, size: 1.3, g: .8 }); say('“Sudah belum?”', 2.6); }); return 1; },
  langkah() { if (P.v < 1.5 || inside()) return; G.ap.push({ k: 'steps', t: 9, n: 0 }); return 1; },
  menoleh() { const visD = G.dec.filter(d => !d.off && visible(d.x, d.z)); if (G.found.length < 2 || !visD.length) return; G.turn = true; const nearD = visD.sort((a, b) => dist(a.x, a.z, P.x, P.z) - dist(b.x, b.z, P.x, P.z))[0]; cue('leher jerami berderak', nearD.x, nearD.z); for (const d of G.dec.slice(0, 8)) Snd.fx.creak(src(d.x, d.z, { ref: 3 })); return 1; },
  kentongan() { if (G.found.length < 2) return; const s = src(P.x * .2, -34, { ref: 12, far: .9 }, 9); for (let i = 0; i < 8; i++) after(i * (.9 - i * .07), () => Snd.fx.kentongan(s, 1)); cue('kentongan, jauh', 0, -34); return 1; },
  panggil() { const p = goal(), s = src(P.x + (p[0] - P.x) * .4, P.z + (p[1] - P.z) * .4, { ref: 7, far: .8 }, 5); if (!Snd.rekam('sudah', s, 1)) Snd.voice('sudah belum', 420, s, { step: .28, size: 1.35, g: 1, fall: 1.12 }); cue('“sudah beluuum?”', p[0], p[1], 3.5); return 1; },
  hitung() { if (inside()) return; const y = P.yaw; const bx0 = P.x - Math.sin(y) * 9, bz0 = P.z + Math.cos(y) * 9; const played = Snd.rekam('hitung_pelan', src(bx0, bz0, { ref: 3, far: .5 }, 9), .95); for (let i = 0; i < 7; i++) after(i * 1.15, () => { const r = 13 - i * 1.7, bx = P.x - Math.sin(y) * r, bz = P.z + Math.cos(y) * r, s = src(bx, bz, { ref: 2.4, far: .5 }, 2.5); if (!played) Snd.voice(NUM[i], 290 - i * 12, s, { step: .2, size: 1.2, g: .8, breath: .2 }); if (i % 3 === 0) cue(i ? 'hitungan itu makin dekat' : 'ada yang berhitung di belakangmu', bx, bz); }); after(8.3, () => { amb.crickets.set(0, .05); after(2.5, () => { if (G.phase === 'calm') quiet(3); }); }); return 1; },
  padam() { if (G.phase !== 'calm' || G.found.length < 2 || !G.flash || inside() || !open(4.6) || !open(7)) return; G.off = 2.3; amb.crickets.set(0, .05); amb.wind.set(0, .1); amb.daun.set(0, .1); Snd.fx.click(); cue('sentermu mati'); after(1.1, () => { const p = open(4.4); if (p) { G.ap.push({ k: 'emak', x: p[0], z: p[1], ry: -P.yaw + Math.PI, t: 2.5 }); fx.lull(src(p[0], p[1], { ref: 2 }, 3), true); cue('senandung perempuan, dekat sekali', p[0], p[1]); } }); after(3.6, () => { G.off = .4; Snd.fx.click(); tenang(2); }); return 1; },
  atap() { const h = W.shut.find(q => { const d = dist(P.x, P.z, q[0], q[1]); return d < 16 && d > 7 && visible(q[0], q[1] + (q[1] > P.z ? -1 : 1) * (q[3] / 2 + .3), 3); }); if (!h) return; const s = src(h[0], h[1], { ref: 4 }, 3, 4); G.ap.push({ k: 'kid', i: 4, x: h[0], z: h[1], y: 4.02, lamp: 12, ry: Math.atan2(P.x - h[0], P.z - h[1]), t: 7, look: 1, hush: 5.2 }); for (let i = 0; i < 5; i++) Snd.noise({ f: 480, q: 2, d: .09, g: .8, t: i * .26, to: s }); cue('genting berderak di atap', h[0], h[1]); return 1; },
  pintu() { const l = W.shut.filter(q => dist(P.x, P.z, q[0], q[1]) < 26).sort((a, b) => dist(b[0], b[1], P.x, P.z) - dist(a[0], a[1], P.x, P.z)); if (l.length < 3 || G.found.length < 1) return; l.forEach((h, i) => after(i * .75, () => { const s = src(h[0], h[1], { ref: 4, far: .6 }, 3); Snd.tone({ f: 88, f2: 40, d: .4, g: 1, to: s }); Snd.noise({ f: 300, q: .8, d: .2, g: 1, to: s }); Sentuh.rumble(0.24, 0.45, 90); })); cue('pintu-pintu dibanting, makin dekat', l[0][0], l[0][1]); return 1; },
  ikut() { if (G.found.length < 3 || P.v < 1.5 || inside()) return; const p = ahead(-1.5); if (!World.free(p[0], p[1])) return; G.ap.push({ k: 'ikut', i: 2, x: p[0], z: p[1], t: 14, n: 0 }); cue('ada tangan kecil memegang ujung bajumu', p[0], p[1]); return 1; },
  bayang() { if (G.found.length < 1 || inside()) return; const a = open(10, 3.6), b = open(10, -4); if (!a || !b) return; G.ap.push({ k: 'kid', i: 6, x: a[0], z: a[1], b, sp: 7.2, t: 1.35, run: 1 }); fx.patter(src(a[0], a[1], { ref: 3.2 }, 2), 6); cue('sosok kecil melintas cepat', a[0], a[1]); return 1; },
  bisik() { if (G.found.length < 2 || G.phase !== 'calm') return; const p = dist(P.x, P.z, -12, 19.6) < 12 ? [-12, 19.6] : dist(P.x, P.z, -26, 15) < 13 ? [-26, 15] : null; if (!p) return; Snd.duck(.65, 2.0); const s = src(p[0], p[1], { ref: 2.5, far: .4 }, 4); if (!Snd.rekam('sembilan_belum', s, .95)) Snd.voice('sembilan, belum', 320, s, { whisper: true, breath: 1.3, step: .2, size: 1.25, g: .75 }); cue('bisikan pelan dari gelap', p[0], p[1], 3); return 1; },
  gagak() { const p = open(6, 3); if (!p) return; fx.crow(src(p[0], p[1], { ref: 4 })); cue('burung terbang kaget', p[0], p[1]); return 1; }
};
function scares() {
  G.scT -= dt;
  if (G.scT < 0 && G.shut < .5 && G.heat < .5) {
    const l = Object.keys(SC).filter(k => !G.did.includes(k));
    for (let i = 0; i < 3 && l.length; i++) { const k = pick(l); if (SC[k]()) { G.did.push(k); G.scT = R(17, 29); break; } }
    if (G.scT < 0) G.scT = 1.5;
  }
  for (const a of G.ap) {
    a.t -= dt; const d = dist(a.x, a.z, P.x, P.z);
    if (a.b) {
      const e = dist(a.x, a.z, a.b[0], a.b[1]);
      if (e > .1) { const s = Math.min(e, a.sp * dt); a.ry = Math.atan2(a.b[0] - a.x, a.b[1] - a.z); a.x += (a.b[0] - a.x) / e * s; a.z += (a.b[1] - a.z) / e * s; }
      else if (a.k === 'kid') a.t = 0;
    }
    if (a.shy && d < a.shy) { for (const q of G.ap) if (q.shy) q.t = 0; Snd.fx.drop(); G.tear = opt.soft ? .14 : .6; G.flick = .5; Sentuh.rumble(0.35, 0.55, 130); tenang(2); }
    if (a.k === 'swing') { a.c -= dt; if (a.c < 0) { a.c = 1.35; Snd.fx.creak(src(a.x, a.z, { ref: 3 }, 2)); } if (d < 5) { a.t = Math.min(a.t, 0); fx.laugh(src(a.x, a.z)); cue('tawa anak di ayunan', a.x, a.z); } }
    if (a.k === 'win' && d < 5.5) a.t = 0;
    if (a.hush && d < a.hush) { a.t = 0; fx.laugh(src(a.x, a.z, { ref: 2 }, 3, 4)); cue('tawa anak dari atap', a.x, a.z); }
    if (a.look) a.ry = Math.atan2(P.x - a.x, P.z - a.z);
    if (a.k === 'ikut') {
      a.n -= dt;
      if (d > 1.25) {
        const s = Math.min(d - 1.2, 4.6 * dt); a.x += (P.x - a.x) / d * s; a.z += (P.z - a.z) / d * s;
        if (a.n < 0) { a.n = .36; Snd.noise({ f: 640, d: .06, g: .5, to: src(a.x, a.z, { ref: 1.2 }, 1, .1) }); }
      }
      a.ry = Math.atan2(P.x - a.x, P.z - a.z);
      if (visible(a.x, a.z, 1.1)) {
        a.sn = (a.sn || 0) + dt;
        if (!a.bo) { a.bo = 1; Snd.fx.sting(opt.soft ? .2 : .75); G.tear = opt.soft ? .1 : .5; Sentuh.rumble(0.4, 0.65, 140); }
        if (a.sn > .5) { a.t = 0; G.flick = .6; after(.4, () => fx.laugh(src(P.x, P.z, { ref: 1 }), 440, 4)); }
      }
    }
    if (a.k === 'steps') {
      a.n -= dt;
      if (a.n < 0 && a.t > 0) {
        a.n = .52; const p = ahead(-2.6), s = src(p[0], p[1], { ref: 1.6 }, 1.5, .1);
        Snd.noise({ f: 420, d: .1, g: .6, to: s });
        if (P.v < .3) { a.t = Math.min(a.t, 1.6); if (!a.c) { a.c = 1; cue('langkah di belakangmu belum berhenti', p[0], p[1]); } }
      }
    }
  }
  G.ap = G.ap.filter(a => a.t > 0);
  if (G.turn) for (const d of G.dec) if (!visible(d.x, d.z)) d.ry = Math.atan2(P.x - d.x, P.z - d.z);
}

/* ---------- memejamkan mata ---------- */
let meremKey = '';
function setMeremNote(showNote, countInt, isFin) {
  const el = $('#meremNote'); if (!el) return;
  if (!showNote) {
    if (meremKey !== '') { meremKey = ''; el.style.opacity = 0; el.classList.remove('urg'); }
    return;
  }
  const urg = !isFin && countInt >= 7;
  const k = (isFin ? 'F' : 'N') + ':' + countInt;
  if (k === meremKey) return;
  meremKey = k;
  let pips = '';
  for (let i = 0; i < 10; i++) {
    const on = i <= countInt;
    pips += `<span class="mPip${on ? (urg || i >= 7 && !isFin ? ' urg' : ' on') : ''}"></span>`;
  }
  const msg = isFin
    ? 'Hitung sampai sepuluh · hadapi arah tawa, hindari senandung'
    : urg ? 'Jari dingin di kelopak — buka mata sekarang!' : 'Merem · dengarkan tawa mereka, buka sebelum sepuluh';
  el.classList.toggle('urg', urg);
  el.innerHTML = `${msg}<div class="mPips">${pips}</div>`;
  el.style.opacity = 1;
}
function eyes() {
  const want = keys.Space && !G.dead; G.blT = 0;
  if (has('layangan') && !G.fin && !want) {
    G.blink -= dt; if (G.blink < 0) { G.bl = .42; G.blink = R(8, 13); Sentuh.rumble(0.18, 0.1, 45); }
    if (G.blink < 1 && !G.bw) { G.bw = 1; cue('matamu perih'); Sentuh.rumble(0.22, 0.08, 45); }
    if (G.blink > 2) G.bw = 0;
  }
  G.bl = Math.max(0, G.bl - dt);
  const t = want || G.bl > 0 ? 1 : 0;
  G.shut += clamp(t - G.shut, -dt * 9, dt * 9);
  $('#lid').style.opacity = G.shut < .02 ? 0 : G.shut * (G.shut > .95 ? 1 : .96);
  if (G.fin) return finale(want);
  if (want && G.shut > .9) {
    if (!G.eyes) amb.breath.set(.35, .3);
    G.eyes += dt; const c = G.count; G.count += dt / 1.15;
    const ci = Math.min(9, G.count | 0);
    $('#num').textContent = NUM[ci]; $('#num').style.opacity = .18 + G.count * .055;
    setMeremNote(true, ci, false);
    if ((G.count | 0) !== (c | 0) && G.count < 10) {
      const n = NUM[ci], a = ahead(-1.4, Math.sin(G.count * 2));
      Snd.voice(n, 330, src(a[0], a[1], { ref: 1 }), { whisper: true, breath: 1.2, step: .16, g: .35 + G.count * .07, size: 1.25 });
      Sentuh.rumble(.08 + G.count * .035, .12 + G.count * .055, 55);
      if ((G.count | 0) === 7) { cue('jari dingin menyentuh kelopakmu. Buka mata!', a[0], a[1]); Sentuh.rumble(0.42, 0.68, 170); const sk = src(a[0], a[1], { ref: 1 }); if (!Snd.rekam('napas_kelopak', sk, .95)) fx.rasp(sk); }
    }
    G.idle = 0; G.giggle -= dt; if (G.giggle < 0) { G.giggle = 2; listenKids(); }
    if (G.count >= 10) return die('tangan');
  } else {
    setMeremNote(false, 0, false);
    if (G.eyes) {
      amb.breath.set(0, .3); $('#num').style.opacity = 0;
      if (G.eyes > 3.6 && !G.did.includes('muka') && G.found.length >= 2 && open(1.5) && !want) {
        G.did.push('muka'); const p = ahead(1.35);
        G.ap.push({ k: 'kid', i: 0, mad: 1, x: p[0], z: p[1], ry: -P.yaw, t: .65 });
        P.pitch = -.3; Snd.fx.sting(opt.soft ? .32 : .95); Sentuh.rumble(0.5, 0.78, 180);
        if (!Snd.rekam('ketemu', null, .95)) Snd.voice('ketemu', 520, null, { g: .7, size: 1.4, step: .3 });
      }
      G.eyes = 0;
    }
    G.count = Math.max(0, G.count - dt * .75); G.giggle = Math.min(G.giggle, .5);
  }
}
/* tawa selalu jujur: datang dari benda terdekat */
function listenKids() {
  const l = G.items.filter(i => !has(i.id)).map(i => ({ n: ITEMS.find(q => q.id === i.id).kid, p: i.p, id: i.id }));
  if (!l.length) { l.push({ n: 'pohon beringin', p: [0, 0] }); if (!G.me) l.push({ n: 'tangis', p: [-12, 19.6], cry: 1 }); }
  l.sort((a, b) => dist(a.p[0], a.p[1], P.x, P.z) - dist(b.p[0], b.p[1], P.x, P.z));
  G.li = ((G.li || 0) + 1) % Math.min(2, l.length);
  const t = l[G.li], d = dist(t.p[0], t.p[1], P.x, P.z), k = Math.min(1, 9 / d);
  const s = src(P.x + (t.p[0] - P.x) * k, P.z + (t.p[1] - P.z) * k, { ref: 3 + 14 / (d + 3), roll: .8 }, 3);
  const f = d < 7 ? 'dekat sekali' : d < 16 ? 'dekat' : d < 30 ? 'agak jauh' : 'jauh';
  if (t.cry) {
    if (!Snd.rekam('tangis_jauh', s, .95)) Snd.voice('uuuu', 300, s, { step: .3, size: 1.3, g: .8, breath: .4, fall: .8 });
    cue('anak menangis, ' + f, t.p[0], t.p[1]);
  } else {
    if (t.id) Snd.saron(nomor(t.id), s, .34);
    after(.3, () => fx.laugh(s, t.id ? 350 + nomor(t.id) * 24 : 400));
    cue('tawa ' + t.n + ', ' + f, t.p[0], t.p[1]);
    if (t.id && !G.dengar.includes(t.id)) { G.dengar.push(t.id); say('Itu ' + t.n + '. Dari arah ' + tempat(t.p) + '.', 4); }
  }
}
/* hitungan terakhir di pohon beringin */
function finale(want) {
  const f = G.fin;
  if (!f.go) {
    f.t += dt;
    if (want && G.shut > .9) {
      f.go = 1; f.t = 0; f.n = -1; f.salah = 0;
      say('Kalau ada yang tertawa, hadapi arah tawanya. Yang bersenandung, jangan.', 5);
      G.jer.forEach(j => j.on = false); G.em.on = false;
    } else if (f.t > 9) { f.t = 5; cue('mereka semua keluar dari gelap'); }
    return;
  }
  if (!want) { f.o = (f.o || 0) + dt; if (f.o > .3) die('intip'); return; }
  f.o = 0; if (f.tg) return hadap(f);
  f.t += dt; const n = f.t / 1.75 | 0;
  $('#num').textContent = NUM[Math.min(9, n)]; $('#num').style.opacity = .56;
  setMeremNote(true, Math.min(9, n), true);
  amb.fear.set(Math.min(.8, n * .09), .4);
  if (n !== f.n) {
    f.n = n; if (n >= 10) return ending(G.me ? 'terakhir' : 'inglo');
    Snd.voice(NUM[n], 175, null, { step: .17, g: .55, breath: .15 });
    Snd.fx.heart(.3 + n * .05); Sentuh.rumble(.12 + n * .03, .2 + n * .05, 65); if (n < 7) Snd.saron(n, null, .16);
    if ((n === 3 || n === 5 || n === 7) && f.salah < 4) tanya(f, n);
    const at = (d, s) => { const p = ahead(d, s); return [src(p[0], p[1], { ref: 1.4 }, 5), p]; };
    if (n === 1) { const [s, p] = at(-3, 2); fx.patter(s, 12); cue('langkah kaki mengelilingi pohon', p[0], p[1]); }
    if (n === 2) { const [s] = at(0, -1.6); if (!Snd.rekam('emak_merem', s, .95)) Snd.voice('kok merem nak, buka matanya. sudah selesai', 205, s, { step: .16, g: .9 }); say('“Kok merem, Nak? Buka matanya. Sudah selesai.”', 3.4); }
    if (n === 4) { for (let i = 0; i < 6; i++) after(i * .22, () => fx.hop(at(R(-3, 3), R(-3, 3))[0], 1.4)); cue('jerami bergesek dari segala arah'); }
    if (n === 6) { const [s] = at(1, 0); if (!Snd.rekam('kami_depan', s, .95)) Snd.voice('kami di depanmu. lihat deh', 420, s, { step: .2, g: .9, size: 1.35 }); say('“Kami di depanmu. Lihat, deh.”', 3); }
    if (n === 7) { const [s, p] = at(.5, 0); cue('jari dingin menyentuh kelopakmu', p[0], p[1]); if (!Snd.rekam('napas_kelopak', s, 1)) fx.rasp(s, 1.2); }
    if (n === 8) { if (!Snd.rekam('buka_matamu', null, opt.soft ? .5 : 1)) Snd.fx.scream(opt.soft ? .15 : .5); say('“BUKA MATAMU!”', 1.6); }
    if (n === 9) { amb.fear.set(0, .1); amb.drone.set(0, .1); }
  }
}

/* di tengah hitungan: berbalik ke arah tawa. Salah arah mengulang satu hitungan, menghadap Emak mengakhiri semuanya */
const arah = (a, d) => [P.x + Math.sin(a) * d, P.z - Math.cos(a) * d];
function tanya(f, n) { const s = Math.random() < .5 ? -1 : 1, a = P.yaw + s * R(1.2, 2.3); f.tg = { a, e: n > 3 ? P.yaw - s * R(1, 1.6) : null, t: 0, c: .5, h: 0, x: 0, k: 0 }; }
function hadap(f) {
  const q = f.tg; q.t += dt; q.c -= dt;
  if (q.c < 0) {
    q.c = 1.5; q.k++;
    const [x, z] = arah(q.a, 2.6); fx.laugh(src(x, z, { ref: 1.8 }, 3), 420, 5); cue('tawa anak', x, z, 1.4);
    if (q.e !== null && q.k % 2 === 0) { const [u, w] = arah(q.e, 2); fx.lull(src(u, w, { ref: 1.4 }, 4), true); after(.7, () => cue('senandung', u, w, .8)); }
  }
  q.h = Math.abs(wrap(P.yaw - q.a)) < .5 ? q.h + dt : 0;
  q.x = q.e !== null && Math.abs(wrap(P.yaw - q.e)) < .42 ? q.x + dt : 0;
  if (q.x > 1.5) { const [x, z] = arah(q.e, 1.6); f.tg = null; die('emak', { x, z }); G.dead.hitung = 1; return; }
  if (q.h > .4) { f.tg = null; Snd.saron(2 + (Math.random() * 4 | 0), null, .2); }
  else if (q.t > 6.5) { f.tg = null; f.salah++; f.t = Math.max(0, f.t - 1.75); say(f.salah < 4 ? '“Bukan ke situ. Ulang.”' : '“Ya sudah. Lanjut.”', 2); }
}

/* ---------- mati, bangun, tamat ---------- */
const WAKE = { jerami: 'Mulutmu penuh jerami.', emak: 'Tanganmu masih terasa digandeng.', tangan: 'Ada bekas jari di kelopak matamu.', intip: 'Yang jaga tidak boleh mengintip. Hitungannya diulang.' };
function die(k, who) {
  if (G.dead) return;
  G.dead = { k, t: 0, y: P.yaw, who }; if (!G.how.includes(k)) G.how.push(k); G.deaths++;
  G.shut = 0; $('#lid').style.opacity = 0; $('#num').style.opacity = 0; setMeremNote(false, 0, false); prompt('');
  amb.fear.set(1, .02); amb.breath.set(0, .1);
  G.ap = []; G.mir = false; $('#mir').style.display = 'none'; P.pitch = .02;
  $('#cap').style.opacity = $('#snd').style.opacity = 0; $('#info').textContent = G.inf = '';
  if (who) P.yaw = Math.atan2(who.x - P.x, -(who.z - P.z));
  const s = opt.soft ? .3 : 1;
  Sentuh.rumble(0.7, 1.0, 350);
  if (k === 'jerami') { Snd.fx.scream(s, 165); Snd.noise({ f: 2600, d: 1.3, g: .9 * s }); for (let i = 0; i < 7; i++) Snd.noise({ f: R(900, 3400), q: 3, d: .08, g: .9 * s, t: .1 + i * R(.07, .13) }); }
  else if (k === 'emak') { fx.lull(null, true); after(.75, () => Snd.fx.scream(s, 780)); }
  else if (k === 'tangan') { if (!Snd.rekam('sepuluh', null, 1 * s)) Snd.voice('sepuluh', 430, null, { step: .22, size: 1.35, g: 1 * s }); after(.35, () => Snd.fx.sting(s)); }
  else { fx.laugh(null, 460, 11); after(.5, () => { Snd.fx.scream(s * .6, 690); Snd.fx.scream(s * .5, 880); }); }
}
function wake() {
  const k = G.dead.k;
  const batas = G.mut && G.mut.satu ? 1 : 5;
  if (G.deaths >= batas) return ending('giliran');
  if (G.graves.length < 6 && World.free(P.x, P.z)) G.graves.push([P.x, P.z, R(0, 6)]);
  saveGame(); quiet(.5);
  const n = batas - G.deaths;
  cards([['Terbangun', WAKE[k] + '\n' + pelajaran(k, G.dead) + '\n\nDi tempat kamu jatuh kini berdiri orang-orangan baru. Ia memakai jaketmu.' + (n === 1 ? '\nTinggal satu jaket lagi.' : ''), 9]], () => { reset(); G.pt = R(20, 28); quiet(1); });
}
const pelajaran = (k, q) => q.hitung ? 'Waktu menghitung, hadapi arah tawa. Jangan hadapi senandungnya.' : k === 'jerami' && has('kelereng') ? flip() ? 'Sedang terbalik: Jerami bergerak kalau dilihat dan kena senter. Matikan senter atau berpaling.' : 'Kamu harus melihatnya dan menyorotnya. Sejak ada kelereng, Jerami hanya berhenti di dalam cahaya.' : PELAJARAN[k][flip() ? 1 : 0] || PELAJARAN[k][0];
const PELAJARAN = { jerami: ['Jerami diam selama kamu melihatnya. Mundurlah sambil terus menghadapnya.', 'Sedang terbalik: Jerami bergerak kalau dilihat. Berpalinglah.'], emak: ['Emak diam selama tidak kamu lihat. Berpaling, lalu menjauh.', 'Sedang terbalik: Emak hanya diam kalau dilihat.'], tangan: ['Buka mata sebelum hitungan kesepuluh.'], intip: ['Tahan Spasi sampai hitungan selesai, apa pun yang terdengar.'] };
/* ingatan yang muncul sekali di tiap tempat */
const INGAT = [
  ['warung', 8.5, 18.6, 4, 'Toples permennya masih penuh. Udin yang jajan, aku yang selalu disuruh membayar.'],
  ['tini', -15, -10, 4.4, 'Tempat tidurnya rapi. Di kasurnya ada cekungan kecil, masih hangat.'],
  ['emak', 15, -10, 4.6, 'Bau minyak kelapa dan melati. Kami memanggilnya Emak, padahal ia bukan ibu siapa-siapa.'],
  ['sekolah', 0, -29, 6, 'Bangku paling belakang itu bangkuku. Kenapa mejanya paling berdebu?'],
  ['kubur', -26, 15, 7, 'Makamnya pendek-pendek. Tujuh ada namanya. Satu lagi masih kosong.'],
  ['sawah', 25, 14, 7, 'Dulu orang-orangan sawahnya cuma satu.'],
  ['pisang', -27, -24, 7, 'Dulu Joko selalu ngumpet di sini. Semua tahu, tapi kami pura-pura tidak lihat.'],
  ['sumur', -12, 19.6, 4.5, 'Emak melarang kami main dekat sumur. Aku lupa kenapa.'],
  ['lumbung', 26, -26, 4.6, 'Di sini mereka dibuat. Satu untuk tiap anak yang tidak pulang.'],
  ['gerbang', 0, 33, 4, 'Malam itu gerbangnya juga terbuka. Sandalku masih di sebelah sini.', 4],
  ['sumur2', -12, 19.6, 6, 'Aku ingat berjalan pulang. Aku tidak ingat sampai di rumah.', 5]
];
function memories() {
  if (G.near > .2 || G.shut > .2) return;
  for (const [k, x, z, q, t, n] of INGAT) if (!G.did.includes('m_' + k) && G.found.length >= (n || 0) && dist(P.x, P.z, x, z) < q && now > (G.mt || 0)) {
    G.did.push('m_' + k); G.mt = now + 12; say(t, 5.5); return;
  }
  G.idle += dt;
  if (G.idle > 80 && G.phase === 'calm') {
    G.idle = -50;
    say(G.found.length < 7 ? 'Kalau tersesat: tahan Spasi dan dengarkan tawa mereka, atau buka peta dengan J.' : 'Pohon beringin ada di tengah kampung, di persimpangan.', 6);
  }
}
const ENDS = {
  pulang: () => [['', 'Kamu keluar gerbang dengan ' + G.found.length + ' benda di saku.\nDi belakangmu ada yang mulai berhitung lagi.'], ['', '“Satu… dua… tiga…”\nSuaranya tujuh. Lalu delapan, dengan suaramu.'], ['Pulang duluan, lagi', 'Akhir 1 dari 4']],
  inglo: () => [['', '“…sepuluh.”\nKamu membuka mata. Tujuh pasang jejak kaki kecil mengelilingi pohon, lalu pergi ke arah pagi.'], ['', 'Satu per satu mereka menepuk batang beringin.\n“Inglo.” “Inglo.” “Inglo.”'], ['', 'Yang terakhir berhenti di depanmu.\n“Kamu kok nggak ikut pulang?”'], ['Semua ketemu', 'Akhir 2 dari 4\n\nTujuh tepukan. Seharusnya delapan.']],
  terakhir: () => [['', '“…sepuluh.”\nKamu membuka mata, dan tanganmu kecil sekali.'], ['', 'Kamu memang berniat pulang. Lalu kamu pikir, biar mereka yang gantian mencari.\nKamu turun ke sumur dan menahan tawa.\nTidak ada yang tahu kamu ikut ngumpet.'], ['', 'Emak menunduk. Di balik rambutnya ia menangis.\n“Nah. Ketemu juga anak Emak yang terakhir.”'], ['Yang terakhir ngumpet', 'Akhir 3 dari 4']],
  giliran: () => [['', 'Lima jaket. Lima orang-orangan.\nYang keenam tidak butuh jaket.'], ['', 'Pagi datang dan kamu tidak bisa menoleh.\nAda jerami di dalam lengan bajumu.'], ['Giliranmu jaga', 'Akhir 4 dari 4']]
};
function ending(k) {
  $('#lid').style.opacity = 0; $('#num').style.opacity = 0; setMeremNote(false, 0, false);
  for (const a in amb) amb[a].set(0, 1);
  const e = store.get('ends', []); if (!e.includes(k)) { e.push(k); store.set('ends', e); }
  store.set('lastQuit', { t: Date.now(), found: G.found.length, end: k, quit: false });
  if (G.harian && (k === 'inglo' || k === 'terakhir')) store.set('hariOk', String(G.harian));
  if (k === 'giliran' && !(G.mut && G.mut.satu)) { G.deaths = 2; saveGame(); } else store.del('save');
  G.end = k; const l = ENDS[k](), m = Math.floor(G.time / 60);
  l[0][3] = () => Snd.fx.drop();
  l[l.length - 2][3] = () => k === 'giliran' ? fx.hop() : k === 'terakhir' ? fx.lull() : fx.laugh(null, 400, 9);
  const z = l[l.length - 1];
  for (const c of l.slice(0, -1)) c[2] = c[2] || 5.2;
  const satu = G.mut && G.mut.satu;
  const mati = k === 'giliran' ? (satu ? 1 : 5) : G.deaths;
  const tag = [];
  if (G.harian) tag.push('Tantangan Harian #' + G.harian);
  if (G.mut && G.mut.senter) tag.push('Senter Cepat Redup');
  if (G.mut && G.mut.kabut) tag.push('Kabut Pekat');
  if (satu) tag.push('Satu Nyawa');
  z[1] += `\n\nKetemu ${G.found.length} dari 7. Mati ${mati} kali. ${m} menit.${tag.length ? '\nMode: ' + tag.join(' · ') : ''}${k === 'giliran' && !satu ? '\nPilih Lanjutkan untuk mencoba lagi dari titik simpan terakhir.' : ''}`;
  z[2] = 11;
  scene(k, () => cards(l, toMenu));
}
/* adegan pendek sebelum kartu akhir */
function scene(k, then) {
  prompt(''); $('#info').textContent = G.inf = ''; $('#cap').style.opacity = $('#snd').style.opacity = 0; $('#mir').style.display = 'none';
  G.dead = null; G.ap = []; G.jer.forEach(j => j.on = false); G.em.on = false; G.tear = 0; G.mir = false; P.mx = P.my = 0;
  G.scene = { k, t: 0, n: -1, then };
  const [x, z, yaw, pitch, h] = { pulang: [0, 33.4, 0, .02, 1.6], inglo: [0, 3.2, Math.PI, -.06, 1.6], terakhir: [0, 3.2, Math.PI, .3, .92], giliran: [26.4, 24.2, 0, .02, 1.72] }[k];
  P.x = x; P.z = z; P.yaw = yaw; P.pitch = pitch; G.cy = h;
}
function updScene() {
  const s = G.scene, n = s.t | 0; s.t += dt;
  if (s.n !== n) {
    s.n = n; const at = (x, z) => src(x, z, { ref: 3, far: .5 }, 3);
    if (s.k === 'pulang' && n < 4) Snd.voice(NUM[n], 300 - n * 34, at(0, 24), { step: .22, size: 1.2 - n * .07, g: .9 });
    if (s.k === 'inglo' && n < 6) { Snd.saron(n, at((n - 3) * .8, 5), .4); if (n < 4) Snd.voice('inglo', 380 + n * 25, at((n - 3) * .8, 5.4), { step: .16, size: 1.3, g: .8 }); }
    if (s.k === 'terakhir') { if (n === 0) fx.lull(at(0, 5)); if (n === 4) { for (let i = 0; i < 7; i++) Snd.saron(i, null, .13, i * .1); Snd.saron(7, null, .3, .95); } if (n === 3) Snd.voice('nah, ketemu juga', 190, at(0, 4), { step: .2, g: 1 }); }
    if (s.k === 'giliran') { if (n === 1 || n === 2) fx.hop(at(24, 20)); if (n === 3) { Snd.fx.creak(at(26, 20)); Snd.fx.sting(opt.soft ? .2 : .6); } }
  }
  if (s.t > 5.6) { G.scene = null; G.cy = 0; const f = s.then; s.then = null; f(); }
}
function drawScene(s) {
  const t = s.t;
  if (s.k === 'pulang') { for (let i = 0; i < 7; i++) E.draw(D.kidH[i], { x: (i - 3) * .62, z: 27.4 + Math.abs(i - 3) * .25, ry: 0, lamp: 6 }); drawJer(-1.5, 24.5, 0, { pose: t > 3 ? 3 : 0, hopT: 0 }, 3); drawEmak(1.4, 25 + Math.min(1.4, t * .28), 0, 3, { v: 2 }); }
  else if (s.k === 'inglo') { for (let i = 0; i < 7; i++) { const m = i === 3, go = m ? 9 : .8 + i * .55; if (t < go) E.draw(D.kid[i], { x: (i - 3) * .68, z: m ? 5.5 : 6.1 + (i % 2) * .4, ry: Math.PI, lamp: 4, warp: m ? (x, y, z) => { const q = y > .9 ? Math.min(.55, Math.max(0, t - 3.6) * .5) : 0; return [x + (y - .9) * q, y, z]; } : null }); } }
  else if (s.k === 'terakhir') { const d = 5.6 - Math.min(1.35, t * .3); drawEmak(0, d, Math.PI, 8 + t * 3, { v: 1.4, face: t > 2.6, arm: Math.min(.75, t * .2), y: -.1 - Math.min(.35, t * .08), tilt: .05 }); for (const i of [0, 1, 5, 6]) E.draw(D.kidH[i], { x: (i - 3) * .75, z: 7.2, ry: Math.PI, lamp: 4 }); }
  else for (let i = 0; i < 5; i++) { const turn = clamp((t - 2.6 - i * .12) * 2.4, 0, 1); drawJer(26.4 + (i - 2) * 1.75, 20.2 - Math.abs(i - 2) * .5, Math.PI * (1 - turn), { pose: 0, hopT: 0 }, 9, turn > .9 && t > 4.6, true); }
}

/* ---------- pemain dan interaksi ---------- */
function collide() {
  const r = .3;
  for (let it = 0; it < 2; it++) {
    for (const s of W.walls) {
      if (Math.min(s[0], s[2]) > P.x + 1 || Math.max(s[0], s[2]) < P.x - 1 || Math.min(s[1], s[3]) > P.z + 1 || Math.max(s[1], s[3]) < P.z - 1) continue;
      const dx = s[2] - s[0], dz = s[3] - s[1], t = clamp(((P.x - s[0]) * dx + (P.z - s[1]) * dz) / (dx * dx + dz * dz), 0, 1);
      const px = s[0] + dx * t, pz = s[1] + dz * t, d = dist(P.x, P.z, px, pz);
      if (d < r && d > 1e-5) { P.x = px + (P.x - px) / d * r; P.z = pz + (P.z - pz) / d * r; }
    }
    for (const b of W.solids) {
      if (P.x < b[0] - r || P.x > b[2] + r || P.z < b[1] - r || P.z > b[3] + r) continue;
      const px = clamp(P.x, b[0], b[2]), pz = clamp(P.z, b[1], b[3]), d = dist(P.x, P.z, px, pz);
      if (d < r) {
        if (d > 1e-5) { P.x = px + (P.x - px) / d * r; P.z = pz + (P.z - pz) / d * r; }
        else { const o = [P.x - b[0], b[2] - P.x, P.z - b[1], b[3] - P.z], m = o.indexOf(Math.min(...o)); if (m === 0) P.x = b[0] - r; else if (m === 1) P.x = b[2] + r; else if (m === 2) P.z = b[1] - r; else P.z = b[3] + r; }
      }
    }
  }
  P.x = clamp(P.x, -34.4, 34.4); P.z = clamp(P.z, -34.4, 34.9);
}
function move() {
  const ox = P.x, oz = P.z, w = keys.ShiftLeft || keys.ShiftRight, slow = G.shut > .5 ? .45 : 1;
  P.run = w && P.st > .04 && slow === 1; if (P.st <= .04) keys.ShiftLeft = keys.ShiftRight = false;
  if (G.fin) { P.v = 0; P.yaw += ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0) + (P.jx || 0)) * dt * 2.2; return; }
  const l = walkInput(2.15 * slow, P.run && 3.95);
  P.st = clamp(P.st + (P.run && l ? -dt / 6.5 : dt / 6), 0, 1); collide();
  const m = dist(ox, oz, P.x, P.z); P.v = m / dt; P.bob += m; P.step += m;
  CAM_FX.vRight = ((P.x - ox) * Math.cos(P.yaw) + (P.z - oz) * Math.sin(P.yaw)) / Math.max(dt, .008);
  /* lacak kebiasaan berjalan mundur untuk membekukan Jerami */
  const fDot = (P.x - ox) * Math.sin(P.yaw) + (P.z - oz) * (-Math.cos(P.yaw));
  const jerAktif = G.jer.some(j => j.on && !j.latih && !j.leave);
  const jerPin = G.jer.some(j => j.on && !j.latih && !j.leave && j.pin);
  if (fDot < -0.22 * dt && jerAktif) G.mundurT = (G.mundurT || 0) + dt * (jerPin ? 1.15 : .7);
  else G.mundurT = Math.max(0, (G.mundurT || 0) - dt * .42);
  if (P.step > (P.run ? 1.15 : .78)) {
    P.step = 0; Snd.fx.step(P.run, inside());
    const sgn = Math.sin(P.bob * 4) >= 0 ? 1 : -1;
    CAM_FX.vStep = clamp(CAM_FX.vStep - (P.run ? .25 : .13), -.42, .42);
    vmKick(sgn * (P.run ? 24 : 11), P.run ? 34 : 16, sgn * (P.run ? .35 : .14));
  }
  if (P.st < .25 && now > (G.gasp || 0)) { G.gasp = now + 1; Snd.noise({ f: 1100, q: 1, a: .2, d: .6, g: .12 }); }
}
function targets() {
  const L = [];
  for (const i of G.items) if (!has(i.id) && !World.blocked(P.x, P.z, i.p[0], i.p[1])) {
    const d = ITEMS.find(q => q.id === i.id);
    L.push({ x: i.p[0], z: i.p[1], y: .2, r: 2.1, c: .8, pri: .3, t: `Ambil ${d.id} ${d.kid}`, f: () => take(d) });
  }
  W.lamps.forEach((l, i) => { if (!l.on && !G.lampUsed[i]) L.push({ x: l.x, z: l.z, y: 1.6, r: 2, t: 'Nyalakan pelita (tempat aman 45 detik)', f: () => light(i) }); });
  if (G.found.length === 7) {
    L.push({ x: 0, z: 0, y: 1.5, r: 3.6, c: .7, t: 'Hitung sampai sepuluh', f: startFinale });
    if (!G.me) L.push({ x: -12, z: 19.6, y: .8, r: 2.4, c: .7, t: 'Ambil baju di bibir sumur', f: takeMe });
  } else L.push({ x: 0, z: 0, y: 1.5, r: 3, c: .75, t: 'Lihat goresan', f: () => say('Goresan hitungan, tiga puluh satu malam. Di bawahnya: “Yang ketemu, tepuk pohon, bilang inglo.” ' + (G.found.length ? 'Ada ' + NUM[G.found.length - 1] + ' bekas telapak kecil. Masih hangat.' : 'Belum ada bekas tepukan.'), 6.5) });
  L.push({
    x: -2.4, z: 3.8, y: 1.6, r: 2.4, t: 'Baca papan petunjuk', f: () => {
      let msg = 'Utara: sekolah dan rumah-rumah. Barat: sumur dan kuburan. Timur: warung dan sawah.';
      if (lintasGim('pr_ends').length) msg += ' Di pinggir papan ada coretan kapur: “Portal kampung sebelah tutup lewat jam tiga.”';
      if (lintasGim('st_ends').length) msg += ' Di bawah tulisan sumur tergores tipis: “Kalau airnya memanggil namamu, jangan menengok ke bawah.”';
      say(msg, msg.length > 95 ? 7.2 : 5);
    }
  });
  L.push({ x: 0, z: 35, y: 1.5, r: 2.4, c: .6, hold: 1.8, t: G.found.length ? 'Tahan: pulang sekarang' : 'Pulang', f: () => G.found.length ? ending('pulang') : say('Aku belum mencari siapa-siapa. Dulu juga begini.') });
  L.push({ x: -.5, z: -32.4, y: 1.6, r: 3, t: 'Baca papan tulis', f: () => say(G.found.length > 4 ? '“Yang jaga:” sudah terisi. Itu tulisan tanganku waktu kecil.' : 'Tujuh nama. “Yang jaga:” kosong.') });
  L.push({ x: 18.96, z: -10.6, y: .9, r: 2, t: 'Lihat gambar anak-anak', f: () => say('Delapan anak digandeng satu perempuan tinggi. Yang kedelapan wajahnya dicoret. Di bawahnya: “Emak datang kalau dilihat. Jadi jangan dilihat kalau belum mau pulang.”', 7) });
  L.push({ x: 26, z: -28.4, y: 1, r: 2, t: 'Periksa jerami', f: () => say('Baju anak-anak dijahit jadi karung. Ada yang membuat orang-orangan ini supaya kampung tetap terasa ramai.') });
  L.push({
    x: 7.2, z: 19, y: .9, r: 1.8, t: 'Baca buku utang', f: () => {
      let msg = '“Emak: susu 8 kaleng.” Tiap hari. Baris terakhirnya: “7 saja. Yang satu belum pulang.”';
      if (lintasGim('pr_ends').length) msg += ' Terselip sobekan daftar ronda kampung sebelah dengan beberapa nama dicoret.';
      say(msg, msg.length > 100 ? 7 : 6);
    }
  });
  return L;
}
function take(d) {
  if (G.ob && G.ob.on) { G.ob.on = false; store.set('ob', true); }
  G.idle = 0; G.found.push(d.id); G.cp = [P.x, P.z, P.yaw]; saveGame();
  vmKick(-18, 44, .45); Sentuh.rumble(0.24, 0.22, 95);
  Snd.saron(nomor(d.id), null, .4); Snd.saron(nomor(d.id), null, .2, .45);
  after(.9, () => fx.laugh(src(P.x, P.z + .4), 430, 9));
  const n = left(), belajar = G.jer[0].latih; calm(n ? R(9, 13) : 24);
  cards([[d.kid + ' ketemu', '“' + KATA[d.id] + '”\n\n' + (d.id === 'lonceng' && !n ? 'Ratna suka bohong. Kali ini ia tidak sempat: semua sudah ketemu.' : d.note) + (d.id !== 'lonceng' && G.found[G.found.length - 2] === 'lonceng' ? '\n\nAturan tidak lagi terbalik.' : ''), 9]], () => {
    say(n ? n + ' anak lagi.' : 'Semua sudah ketemu. Kembali ke beringin dan selesaikan hitungannya.', 5);
    if (!n) after(6, () => say('Tapi ada satu suara lagi. Pejamkan mata dan dengarkan.', 5));
    if (n === 6) after(5.5, () => say(belajar ? 'Yang tadi hanya mengikuti. Yang berikutnya tidak akan berhenti.' : 'Kalau ada tiang yang kosong, berarti ada yang sedang berjalan.', 5.5));
  });
}
function takeMe() {
  G.me = true; saveGame(); Snd.fx.drop(); vmKick(-22, 52, .6); Sentuh.rumble(0.35, 0.55, 160);
  cards([['', 'Baju anak lelaki, lembap, dan topi merah.\nDi kerahnya ada nama yang dijahit. Namamu.', 6]], () => { say('Pulang malam itu… aku pulang, kan?', 5); hunt('je'); });
}
function light(i) {
  const l = W.lamps[i]; l.on = true; G.lampT[i] = 45; G.lampUsed[i] = 1; G['lw' + i] = 0;
  if (G.ob && G.ob.on) G.ob.pelita = true;
  G.cp = [P.x, P.z, P.yaw]; fx.match(); vmKick(-28, -58, -1.1); Sentuh.rumble(0.26, 0.16, 80); rebake(l.x, l.z); saveGame();
  say('Tersimpan. Selama pelita menyala, mereka tidak bisa mendekat.', 4);
  if (G.phase === 'hunt') G.pt = Math.min(G.pt, 12);
}
function startFinale() {
  G.fin = { t: 0 }; G.cp = [P.x, P.z, P.yaw]; saveGame();
  G.jer.forEach(j => j.on = false); G.em.on = false;
  amb.crickets.set(0, .5); amb.wind.set(0, .5); amb.daun.set(0, .5);
  P.yaw = Math.atan2(P.x, -P.z);
  say('Tahan Spasi. Hitung sampai sepuluh. Apa pun yang terdengar, jangan buka mata.', 8);
}
function book(lihatArsip) {
  if (lihatArsip) {
    read(`<button class="tabBtn" id="bCat">← Kembali ke aturan &amp; peta</button>${arsip()}<small>Tekan J atau E untuk menutup</small>`);
    const bc = $('#bCat'); if (bc) bc.onclick = () => book(false);
    return;
  }
  const rule = [
    `<b>Jerami</b> bergerak saat ${flip() ? has('kelereng') ? '<u>dilihat dan kena senter</u>' : '<u>dilihat</u>' : has('kelereng') ? 'tidak dilihat, atau dilihat tanpa cahaya' : 'tidak dilihat'}.`,
    G.did.includes('tiang') || G.found.length > 1 ? 'Tiang kosong berarti ada yang sedang berjalan.' : null,
    G.did.includes('sunyi') ? 'Jangkrik berhenti di dekat mereka. Arah yang sunyi adalah arah mereka.' : null,
    G.found.length > 1 ? `<b>Emak</b> bergerak saat ${flip() ? '<u>tidak dilihat</u>' : 'dilihat'}. Jangan sampai bersentuhan.` : null,
    'Memejamkan mata membuat tawa mereka terdengar. Jangan sampai hitungan kesepuluh.',
    ...G.found.map(f => { const d = ITEMS.find(q => q.id === f); return d.s && f !== 'kelereng' ? `<b>${d.rule}.</b> ${d.s}` : null; })
  ].filter(Boolean);
  read(`<button class="tabBtn" id="bBookArs">Arsip cerita &amp; bunyi →</button><div id="two"><div><h3>Catatan yang jaga</h3>${flip() ? '<p class="odd">SEDANG TERBALIK</p>' : ''}<ol>${rule.map(r => `<li>${r}</li>`).join('')}</ol><ul class="anak">${ITEMS.map(i => has(i.id) ? `<li><s>${i.kid}</s></li>` : `<li>${i.kid}, ${SIFAT[i.id]}: ${G.dengar.includes(i.id) ? tempat(G.items.find(q => q.id === i.id).p) : '?'}</li>`).join('')}</ul>${G.dengar.length ? '' : '<p>Pejamkan mata (Spasi) untuk mendengar di mana mereka.</p>'}</div><canvas id="map" width="300" height="300"></canvas></div><small>Tekan J atau E untuk menutup</small>`);
  const ba = $('#bBookArs'); if (ba) ba.onclick = () => book(true);
  drawMap();
  ITEMS.forEach((d, i) => { if (has(d.id)) Snd.saron(i, null, .13, .25 + i * .19); });
}
function drawMap() {
  const cv = $('#map'); if (!cv) return;
  const g = cv.getContext('2d'), q = v => 150 + v * 3.9;
  g.clearRect(0, 0, 300, 300);
  /* kertas peta kampung tua dengan bingkai garis halus & arah mata angin */
  const bg = g.createRadialGradient(150, 150, 30, 150, 150, 195);
  bg.addColorStop(0, '#ddd3b1'); bg.addColorStop(1, '#c3b58c');
  g.fillStyle = bg; g.fillRect(0, 0, 300, 300);
  g.strokeStyle = 'rgba(66,50,30,.12)'; g.lineWidth = 1;
  for (let i = 30; i < 300; i += 30) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 300); g.moveTo(0, i); g.lineTo(300, i); g.stroke(); }
  /* jalan setapak kampung */
  g.strokeStyle = 'rgba(72,56,34,.28)'; g.lineWidth = 7; g.lineCap = 'round';
  const ln = (...p) => { g.beginPath(); g.moveTo(q(p[0]), q(p[1])); g.lineTo(q(p[2]), q(p[3])); g.stroke(); };
  ln(0, 35, 0, -25); ln(-32, 0, 32, 0); ln(-28, 16, 0, 16); ln(0, 13.6, 19, 13.6);
  g.strokeStyle = 'rgba(92,70,42,.38)'; g.lineWidth = 1; g.setLineDash([4, 4]);
  ln(0, 35, 0, -25); ln(-32, 0, 32, 0);
  g.setLineDash([]);
  /* bangunan dan petak kampung */
  g.font = '11.5px "Segoe Print","Bradley Hand",cursive'; g.textAlign = 'center';
  for (const [x, z, w, d, t] of [[0, -29, 13, 7, 'sekolah'], [-15, -10, 7, 6, 'rumah Tini'], [15, -10, 8, 6.4, 'rumah Emak'], [8.5, 18.6, 5.4, 4.6, 'warung'], [26, -26, 7.4, 6, 'lumbung'], [26.5, 14.5, 15, 21, 'sawah'], [-26.5, 15, 13, 14, 'kuburan'], [-27, -24, 14, 15, 'kebun pisang'], [-12, 19.6, 2, 2, 'sumur'], [0, 0, 3, 3, 'beringin']]) {
    const it = G.items.find(z0 => tempat(z0.p) === t);
    const done = !!(it && has(it.id)), heard = !!(it && !done && G.dengar.includes(it.id));
    const rx = q(x - w / 2), ry = q(z - d / 2), rw = w * 3.9, rh = d * 3.9;
    g.fillStyle = done ? 'rgba(84,126,74,.2)' : heard ? 'rgba(182,110,40,.22)' : 'rgba(66,50,30,.08)';
    g.fillRect(rx, ry, rw, rh);
    g.strokeStyle = done ? '#456b3c' : heard ? '#9d5818' : '#4a3823';
    g.lineWidth = heard || done ? 1.8 : 1.3;
    g.strokeRect(rx, ry, rw, rh);
    g.fillStyle = done ? '#2c4c26' : heard ? '#7a3c0c' : '#2a1f13';
    g.fillText(t + (done ? ' ✓' : heard ? ' !' : ''), q(x), q(z + (d < 4 ? 4.4 : 1.2)));
  }
  g.fillStyle = '#3b2c1c'; g.fillText('gerbang', q(0), q(35.5));
  /* kompas kecil sudut kanan atas */
  g.strokeStyle = '#5c482e'; g.lineWidth = 1.2;
  g.beginPath(); g.arc(276, 22, 11, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#8e1510'; g.font = 'bold 9.5px "Segoe UI",sans-serif'; g.fillText('U', 276, 17);
  g.fillStyle = '#4a3823'; g.fillText('S', 276, 31);
  /* pelita & posisi pemain */
  W.lamps.forEach((l, i) => {
    g.fillStyle = G.lampUsed[i] ? '#8a7a5c' : '#c86e18';
    g.beginPath(); g.arc(q(l.x), q(l.z), 3.6, 0, 7); g.fill();
    g.strokeStyle = '#3a2c1c'; g.lineWidth = .8; g.stroke();
  });
  g.fillStyle = '#9b2415'; g.save(); g.translate(q(P.x), q(P.z)); g.rotate(P.yaw);
  g.beginPath(); g.moveTo(0, -8); g.lineTo(5, 6); g.lineTo(0, 3); g.lineTo(-5, 6); g.closePath(); g.fill(); g.restore();
  /* legenda ringkas di bawah */
  g.fillStyle = 'rgba(220,210,176,.88)'; g.fillRect(0, 282, 300, 18);
  g.fillStyle = '#3c2d1c'; g.font = '10.5px "Segoe UI",sans-serif'; g.textAlign = 'center';
  g.fillText('● Pelita   ▲ Kamu   ! Terdengar   ✓ Ketemu', 150, 294);
}
H.key = c => {
  if (G.dead || G.scene) return;
  if (c === 'KeyF') {
    G.flash = !G.flash; G.vmClick = 1; Snd.fx.click();
    vmKick(10, 34, .35); Sentuh.rumble(0.14, 0.04, 24);
    if (G.ob && G.ob.on) G.ob.flash = true;
  }
  else if (c === 'KeyJ' && !G.fin) book(false);
  else if (c === 'KeyE' && G.shut < .5 && !G.fin) { const t = aim(targets()); if (t && !t.hold) t.f(); else if (t && !G.found.length) t.f(); }
};

/* ---------- gambar ---------- */
function pose(j) {
  const p = j.pose, sw = Math.abs(Math.sin(j.hopT * 9)) * .1;
  const tw = j.lockT ? Math.sin(j.lockT * 24) * .028 * j.lockT : 0;
  return (x, y, z) => {
    const a = Math.abs(x), s = Math.sign(x); let X = x, Y = y, Z = z;
    if (a > .24 && y > 1) {
      const k = a - .24;
      if (p === 1) { X = s * (.24 + k * .5); Z = z + k * .95; Y = y + k * .12; }
      else if (p === 2) { X = s * (.24 + k * .25); Z = z + k * 1.08; Y = y + k * .25; }
      else if (p === 3) { X = s * (.24 + k * .55); Y = y - k * .9; }
    }
    const l = p === 2 ? .2 : p === 3 ? .08 : 0;
    return [X + (p === 3 ? Y * .09 : 0) + tw * y, Y + sw, Z + Y * l];
  };
}
const shade = (x, z, s) => { if (dist(x, z, P.x, P.z) < 14) E.draw(D.shade, { x, z, s, lamp: 0, tanpaBayang: true }); };
function drawJer(x, z, ry, j, lamp, big, mine) {
  const f = pose(j), q = f(0, 1.78, 0), c = Math.cos(ry), s = Math.sin(ry);
  shade(x, z, 1.15);
  E.draw(mine ? D.jBodyM : D.jBody, { x, z, ry, lamp, warp: f });
  E.draw(big ? D.jHeadD : D.jHead, {
    x: x + q[0] * c + q[2] * s, y: q[1], z: z - q[0] * s + q[2] * c, ry, lamp,
    warp: (a, b, d) => { const k = (j.pose === 3 ? .45 : j.pose === 2 ? -.2 : .06) + (j.lockT ? j.lockT * .12 : 0); return [a + b * k, b - a * k, d]; }
  });
}
function drawEmak(x, z, ry, lamp, o = {}) {
  const w = now * (o.v || 1), sw = .02 + (o.v || 0) * .006, lift = o.arm || 0;
  const bend = arm => (a, b, c) => {
    const q = arm && b < 1.7 ? (1.7 - b) * lift : 0;
    return [a * (1 - q * .4) + Math.sin(w + b * 4) * sw * (1.9 - b), b + q * 1.3, c + Math.cos(w * .8 + a * 5) * sw * (1.8 - b) + (b > 1.1 ? (b - 1.1) * .28 : 0) + q * .75];
  };
  shade(x, z, 1.25);
  E.draw(D.eBody, { x, y: o.y || 0, z, ry, lamp, warp: bend(false) });
  E.draw(D.eArm, { x, y: o.y || 0, z, ry, lamp, warp: bend(true) });
  E.draw(o.face ? D.eHeadD : D.eHead, {
    x: x + Math.sin(ry) * .3, y: (o.y || 0) + 2, z: z + Math.cos(ry) * .3, ry, lamp,
    warp: (a, b, c) => { const g = o.tilt ?? .24; return [a + b * g, b - a * g, c + (b < -.2 ? Math.sin(w + b * 3) * .03 : 0)]; }
  });
}
const inRoom = (x, z) => W.rooms.some(r => x > r[0] && x < r[2] && z > r[1] && z < r[3]);
/* kehidupan malam kampung: kunang-kunang, ngengat di sekitar pelita, kabut tanah yang hilang mendadak saat sosok masuk sektor */
function updLiving() {
  const alert = mode !== 'menu' && (!!G.fin || [...G.jer, G.em].some(o => o.on && !o.leave && dist(o.x, o.z, P.x, P.z) < (o.latih ? 8 : 13.5)));
  if (alert) G.lifeK = Math.max(0, (G.lifeK ?? 1) - dt * 8.5);
  else G.lifeK = Math.min(1, (G.lifeK ?? 1) + dt * .28);
  if (!G.wisps || G.lifeK < .05) return;
  for (const w of G.wisps) {
    w.x += w.sp * dt * .85; w.z -= w.sp * dt * .52;
    const d = dist(w.x, w.z, P.x, P.z);
    if (d > 22 || inRoom(w.x, w.z)) {
      const a = P.yaw + R(-1.35, 1.35), r = R(5.5, 19);
      const nx = clamp(P.x + Math.sin(a) * r, -33, 33), nz = clamp(P.z - Math.cos(a) * r, -33, 33);
      if (!inRoom(nx, nz)) { w.x = nx; w.z = nz; }
    }
  }
}
function drawLiving(la, near) {
  if ((G.lifeK ?? 1) < .08 || G.dead || (G.scene && G.scene.k === 'inglo')) return;
  const lk = G.lifeK ?? 1, ry = -cam.yaw;
  /* kunang-kunang melayang lembut di udara kampung (< 0,5 Hz) */
  if (G.kunang) {
    const maxK = E.quality.tier ? G.kunang.length : 6;
    for (let i = 0; i < maxK; i++) {
      const f = G.kunang[i];
      if (!near(f.bx, f.bz, 21)) continue;
      const pulse = Math.sin(now * 2.1 + f.ph);
      if (pulse < -.25) continue;
      const x = f.bx + Math.sin(now * f.sp + f.ph) * f.r;
      const z = f.bz + Math.cos(now * f.sp * .82 + f.ph) * f.r;
      const y = f.y0 + Math.sin(now * .95 + f.ph) * .26;
      E.draw(D.kunang, { x, y, z, ry, s: (.72 + pulse * .25) * lk, tanpaBayang: true });
    }
  }
  /* ngengat kecil mengitari pelita yang menyala; lenyap mendadak bila ancaman mendekat */
  const nMoth = E.quality.tier ? 3 : 2;
  for (let i = 0; i < W.lamps.length; i++) {
    const l = W.lamps[i];
    if (!l.on || !near(l.x, l.z, 18)) continue;
    for (let m = 0; m < nMoth; m++) {
      const ph = i * 2.3 + m * 2.15, a = now * (2.4 + m * .45) + ph;
      const r = .28 + m * .13 + Math.sin(now * 1.9 + ph) * .08;
      const x = l.x + Math.sin(a) * r, z = l.z + Math.cos(a) * r;
      const y = 1.72 + m * .11 + Math.sin(now * 3.1 + ph) * .09;
      E.draw(D.ngengat, { x, y, z, ry, s: (.75 + .25 * Math.abs(Math.sin(now * 4 + ph))) * lk, tanpaBayang: true });
    }
  }
  /* selaput kabut tanah tipis tertiup angin malam */
  if (G.wisps) {
    const maxW = E.quality.tier ? (G.mut && G.mut.kabut ? 14 : 10) : 5;
    for (let i = 0; i < maxW && i < G.wisps.length; i++) {
      const w = G.wisps[i];
      if (!near(w.x, w.z, 21) || inRoom(w.x, w.z)) continue;
      E.draw(D.wisp, { x: w.x, y: w.y, z: w.z, ry, s: w.s * lk, lamp: la(w.x, w.z), tanpaBayang: true });
    }
  }
}
/* lampu titik berwarna dinamis: pelita menyala terdekat + pendar jendela + pantulan lembut cahaya bulan di tanah lapang */
function buildPtLights(sc) {
  const pts = [];
  const litLamps = [];
  for (let i = 0; i < W.lamps.length; i++) {
    const l = W.lamps[i];
    if (!l.on) continue;
    const d = dist(l.x, l.z, P.x, P.z);
    if (d < 26) litLamps.push([d, l, i]);
  }
  litLamps.sort((a, b) => a[0] - b[0]);
  for (let k = 0; k < litLamps.length && pts.length < 3; k++) {
    const [, l, idx] = litLamps[k];
    /* kedip nyala api minyak lembut (< 1,2 Hz) agar aman dari fotosensitivitas */
    const flk = .92 + Math.sin(now * 2.3 + l.x * 1.7) * .055 + Math.sin(now * 4.9 + l.z) * .035;
    const oil = G.lampT && G.lampT[idx] < 6 ? .45 + .55 * Math.max(0, G.lampT[idx] / 6) : 1;
    const br = flk * oil;
    pts.push([l.x, 1.82, l.z, 1.05 * br, .50 * br, .16 * br, 9.2 * (.78 + .22 * oil)]);
  }
  const winAp = G.ap && G.ap.find(a => a.k === 'win');
  if (winAp && pts.length < 4) pts.push([winAp.x, 1.5, winAp.z, .88, .48, .18, 7.2]);
  if (pts.length < 4 && !G.dead) {
    let tx = P.x, tz = P.z, openClr = false;
    if (!inside()) {
      for (const d of [6.8, 4.6, 3.0]) {
        const cx = clamp(P.x + Math.sin(cam.yaw) * d, -33, 33);
        const cz = clamp(P.z - Math.cos(cam.yaw) * d, -33, 33);
        if (!inRoom(cx, cz) && !World.blocked(P.x, P.z, cx, cz)) { tx = cx; tz = cz; openClr = true; break; }
      }
    }
    const tgt = openClr ? 1 : 0;
    const kL = Math.min(1, dt * 3.2);
    G.moonK = (G.moonK || 0) + (tgt - (G.moonK || 0)) * kL;
    G.moonX = (G.moonX ?? tx) + (tx - (G.moonX ?? tx)) * kL;
    G.moonZ = (G.moonZ ?? tz) + (tz - (G.moonZ ?? tz)) * kL;
    if (G.moonK > .03) {
      if (sc && sc.k === 'inglo') pts.push([G.moonX, 3.8, G.moonZ, .36 * G.moonK, .25 * G.moonK, .22 * G.moonK, 14.5]);
      else pts.push([G.moonX, 3.6, G.moonZ, .16 * G.moonK, .24 * G.moonK, .31 * G.moonK, 13.0]);
    }
  }
  return pts;
}
/* tampilan senter genggam kampung di kanan bawah */
let vmCv = null, vmG = null;
function drawViewmodel() {
  if (!vmCv) { vmCv = $('#vm'); vmG = vmCv ? vmCv.getContext('2d') : null; }
  if (!vmCv || !vmG) return;
  if (mode !== 'play' || !G || G.dead || G.scene) {
    if (vmCv.style.display !== 'none') vmCv.style.display = 'none';
    return;
  }
  const dropT = (G.shut > .08 || G.mir || G.fin) ? 1 : (!G.flash ? .22 : 0);
  G.vmDrop = (G.vmDrop || 0) + (dropT - (G.vmDrop || 0)) * Math.min(1, dt * 8.5);
  G.vmClick = Math.max(0, (G.vmClick || 0) - dt * 6);
  if (G.shut >= .96 || G.vmDrop > .98) {
    if (vmCv.style.display !== 'none') vmCv.style.display = 'none';
    return;
  }
  if (vmCv.style.display !== 'block') vmCv.style.display = 'block';
  const g = vmG, w = vmCv.width, h = vmCv.height;
  g.clearRect(0, 0, w, h);
  const shk = opt.shake ? 1 : 0, softK = opt.soft ? .5 : 1, spd = clamp((P.v || 0) / 3.1, 0, 1.35);
  /* pegas inersia orde-2 (Loop 5): kecepatan menoleh, ayunan figure-8 langkah/lari, napas, & sentakan alat */
  const yawRate = clamp(wrap(P.yaw - VM_SP.lyaw) / Math.max(dt, .008), -9, 9);
  const pitchRate = clamp((P.pitch - VM_SP.lpitch) / Math.max(dt, .008), -7, 7);
  VM_SP.lyaw = P.yaw; VM_SP.lpitch = P.pitch;
  const figX = Math.sin((P.bob || 0) * 4) * (3.6 + (P.run ? 3.8 : 0)) * spd * shk;
  const figY = Math.sin((P.bob || 0) * 8) * (3.1 + (P.run ? 3.4 : 0)) * spd * shk;
  const breathX = Math.sin(now * 1.4) * 1.15 * shk;
  const breathY = Math.cos(now * 2.8) * 1.35 * shk;
  const targX = clamp(-yawRate * 3.1, -16, 16) * shk + figX + breathX;
  const targY = clamp(pitchRate * 2.6, -12, 12) * shk + figY + breathY + G.vmClick * 4.5;
  const targR = clamp(-yawRate * .026 - (CAM_FX.vRight || 0) * .014, -.16, .16) * shk + Math.sin((P.bob || 0) * 4) * .028 * spd * shk + (P.run ? .09 : 0);
  const kS = 148, cS = 17.2;
  VM_SP.vx += ((targX - VM_SP.x) * kS - VM_SP.vx * cS) * dt;
  VM_SP.vy += ((targY - VM_SP.y) * kS - VM_SP.vy * cS) * dt;
  VM_SP.vrot += ((targR - VM_SP.rot) * 124 - VM_SP.vrot * 15) * dt;
  VM_SP.x = clamp(VM_SP.x + VM_SP.vx * dt, -22, 22);
  VM_SP.y = clamp(VM_SP.y + VM_SP.vy * dt, -18, 22);
  VM_SP.rot = clamp(VM_SP.rot + VM_SP.vrot * dt, -.28, .28);
  const trm = shk ? clamp(Math.max((G.near || 0) - .14, (G.stare || 0) - .16), 0, 1) * (opt.soft ? .85 : 2.3) : 0;
  const tx = trm ? Math.sin(now * 19.3) * trm + Math.cos(now * 13.7) * trm * .5 : 0;
  const ty = trm ? Math.cos(now * 17.1) * trm : 0;
  let pelW = 0;
  for (const l of W.lamps) if (l.on) pelW = Math.max(pelW, clamp(1 - dist(l.x, l.z, P.x, P.z) / 9, 0, 1));
  const fl = clamp(G.fl || 0, 0, 1);

  g.save();
  g.translate(154 + VM_SP.x + tx, 134 + VM_SP.y + ty + G.vmDrop * 96);
  g.rotate(-.46 + VM_SP.rot + G.vmDrop * .44);

  /* pendar halus di mulut senter saat menyala */
  if (fl > .04) {
    const gr = g.createRadialGradient(-44, -14, 3, -52, -18, 66);
    gr.addColorStop(0, `rgba(255,238,184,${(.22 * fl).toFixed(3)})`);
    gr.addColorStop(.45, `rgba(235,214,158,${(.08 * fl).toFixed(3)})`);
    gr.addColorStop(1, 'rgba(220,200,140,0)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(-50, -16, 66, 0, 7); g.fill();
  }

  /* lengan baju & bayangan telapak tangan memegang senter */
  g.fillStyle = '#121716';
  g.beginPath(); g.moveTo(28, -2); g.lineTo(106, 26); g.lineTo(96, 84); g.lineTo(14, 52); g.closePath(); g.fill();
  g.fillStyle = pelW > .08 ? `rgba(186,118,58,${(.22 * pelW).toFixed(2)})` : 'rgba(130,152,146,.1)';
  g.fillRect(28, -2, 62, 4);

  /* badan senter besi tua berulir */
  const bodyG = g.createLinearGradient(0, -16, 0, 22);
  bodyG.addColorStop(0, pelW > .15 ? '#554736' : '#3a443e');
  bodyG.addColorStop(.35, '#252c28');
  bodyG.addColorStop(1, '#101412');
  g.fillStyle = bodyG;
  g.fillRect(-20, -14, 72, 30);
  g.fillStyle = 'rgba(255,255,255,.08)';
  g.fillRect(-18, -11, 66, 3);
  g.fillStyle = 'rgba(0,0,0,.38)';
  for (let x = -4; x <= 38; x += 7) g.fillRect(x, -13, 2, 28);

  /* sakelar geser kuningan di punggung senter */
  const swX = G.flash ? -4 : 4;
  g.fillStyle = '#151917'; g.fillRect(-9, -18, 22, 6);
  g.fillStyle = G.flash ? '#b99658' : '#73654a'; g.fillRect(swX, -20, 9, 6);

  /* kepala corong senter */
  const headG = g.createLinearGradient(-44, -25, -44, 28);
  headG.addColorStop(0, pelW > .15 ? '#6d573e' : '#4a564f');
  headG.addColorStop(.4, '#29322d');
  headG.addColorStop(1, '#111513');
  g.fillStyle = headG;
  g.beginPath();
  g.moveTo(-18, -15); g.lineTo(-42, -24); g.lineTo(-47, -21);
  g.lineTo(-47, 23); g.lineTo(-42, 26); g.lineTo(-18, 17);
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.5; g.stroke();

  /* ring kaca & reflektor lampu */
  g.fillStyle = fl > .05 ? `rgba(255,244,200,${(.35 + .6 * fl).toFixed(2)})` : '#1a201d';
  g.beginPath(); g.ellipse(-45, 1, 5.5, 20, 0, 0, 7); g.fill();
  g.strokeStyle = pelW > .15 ? '#9c7848' : '#6b756c'; g.lineWidth = 2;
  g.beginPath(); g.ellipse(-45, 1, 5.5, 20, 0, 0, 7); g.stroke();

  /* ibu jari & jari-jari mencengkeram bagian bawah tabung */
  const skinBase = pelW > .15 ? '#6a533d' : '#454840';
  g.fillStyle = skinBase;
  g.beginPath(); g.ellipse(10, -10 + G.vmClick * 2, 13, 6.5, .25, 0, 7); g.fill();
  for (let i = 0; i < 3; i++) {
    g.fillStyle = i % 2 ? '#2f342e' : '#3a4039';
    g.beginPath(); g.ellipse(4 + i * 12, 18, 7.5, 9, -.2, 0, 7); g.fill();
  }
  g.restore();
}
/* panduan singkat kontekstual 30 detik pada permainan pertama (tersimpan di kk_ob) */
function updOnboard() {
  const ob = G.ob;
  if (!ob || !ob.on || G.dead || G.scene || G.fin) return;
  ob.t += dt;
  if (!ob.flash && ob.t > 1.5 && capT <= .15) {
    ob.flash = true;
    say('Senter di tanganmu menyala. Tekan F bila ingin meredupkannya di gelap.', 4.4);
    return;
  }
  if (ob.flash && !ob.pelita && capT <= .15 && (dist(P.x, P.z, 2.6, 24.5) < 7.2 || ob.t > 9.5)) {
    ob.pelita = true;
    say('Tiang pelita di depan bisa dinyalakan dengan E — cahaya hangatnya tempat aman.', 4.8);
    return;
  }
  const j0 = G.jer[0];
  if (ob.pelita && !ob.tatap && capT <= .15 && ((j0 && j0.on && visible(j0.x, j0.z, 2) && dist(j0.x, j0.z, P.x, P.z) < 17) || ob.t > 19)) {
    ob.tatap = true;
    say('Lihat sosok di jalan itu — tatap terus agar ia diam; ia berjalan saat tak terlihat.', 5.2);
  }
  if ((ob.flash && ob.pelita && ob.tatap) || G.found.length > 0 || ob.t > 32) {
    ob.on = false;
    store.set('ob', true);
  }
}
function render() {
  const q = G.dead, b = opt.shake ? 1 : 0, softK = opt.soft ? .45 : 1;
  /* Loop 6: pegas bobot langkah, strafe banking ±1.1°, dan FOV dinamis lari/tegang/cermin/zoom */
  CAM_FX.vStep += ((-CAM_FX.stepDip) * 165 - CAM_FX.vStep * 19) * dt;
  CAM_FX.stepDip = clamp(CAM_FX.stepDip + CAM_FX.vStep * dt, -.045, .04);
  const strafeTarget = (mode === 'play' && !q && !G.scene && !G.mir) ? clamp(-(CAM_FX.vRight || 0) / 2.5, -1, 1) * .0192 : 0;
  const dreadTilt = (mode === 'play' && !q && !G.mir) ? Math.sin(now * 1.15) * .0075 * Math.max(G.near || 0, G.stare || 0) * softK : 0;
  CAM_FX.roll += ((strafeTarget + dreadTilt) - CAM_FX.roll) * Math.min(1, dt * 8.5);
  cam.x = P.x; cam.z = P.z;
  cam.y = (G.cy || 1.6) + (Math.sin(P.bob * 8) * .021 + CAM_FX.stepDip + Math.sin(now * 1.3) * .005) * b;
  cam.yaw = P.yaw + (G.mir ? Math.PI : 0);
  cam.pitch = G.mir ? 0 : P.pitch + CAM_FX.stepDip * .22 * b;
  cam.roll = G.mir ? 0 : CAM_FX.roll * b;
  const tension = Math.max(G.near || 0, G.stare || 0);
  const sprintFov = (P.run && (P.v || 0) > 2.2 && !G.mir) ? 4.2 : 0;
  const breathFov = b * softK * Math.sin(now * 1.25) * (.4 + tension * .85);
  const targetFov = G.mir ? 66 : (keys.Zoom && !q && !G.scene) ? 52 : (72 + sprintFov - tension * 2.6 * softK + breathFov);
  CAM_FX.fov += (targetFov - CAM_FX.fov) * Math.min(1, dt * 7);
  setFovSmart(CAM_FX.fov);
  let fade = 1;
  if (q) {
    const s = (opt.soft ? .2 : 1) * b;
    cam.roll = Math.sin(q.t * 29) * .035 * s; cam.yaw += Math.sin(q.t * 41) * .014 * s;
    if (q.k === 'emak') cam.y += Math.min(.75, q.t * .6);
    if (q.k === 'jerami') cam.pitch = .12;
    fade = clamp((q.t < .05 ? 0 : 1) * (2 - q.t) / .35, 0, 1);
  }
  E.begin();
  const vis = [];
  for (const c of W.chunks) { const d = dist(c.x, c.z, P.x, P.z) - c.r; if (d < (c.near ? 9 : 27)) vis.push([d, c.m]); }
  vis.sort((a, c) => a[0] - c[0]);
  for (const v of vis) E.draw(v[1]);
  const la = (x, z) => E.lampAt(x, 1, z, W.lamps, World.blocked), near = (x, z, d = 27) => dist(x, z, P.x, P.z) < d;
  W.lamps.forEach((l, i) => { if (l.on) E.draw(D.flame, { x: l.x, z: l.z, s: 1 + Math.sin(now * 7 + i) * .06, ry: now, tanpaBayang: true }); });
  const sw = G.ap.find(a => a.k === 'swing'), sa = sw ? Math.sin(now * 2.3) * .5 : Math.sin(now * .8) * .03, S = W.swing;
  if (near(S.x, S.z)) {
    E.draw(D.seat, { x: S.x, y: 2.38, z: S.z, lamp: la(S.x, S.z), warp: (x, y, z) => [x, y * Math.cos(sa) - z * Math.sin(sa), z * Math.cos(sa) + y * Math.sin(sa)] });
    if (sw) E.draw(D.kid[5], { x: S.x, y: .28, z: S.z - 1.6 * Math.sin(sa), lamp: 3, ry: Math.PI });
  }
  for (const i of G.items) if (!has(i.id) && near(i.p[0], i.p[1], 22)) E.draw(D.item[i.id], { x: i.p[0], z: i.p[1], y: .02, ry: .6 });
  if (G.found.length === 7 && !G.me) E.draw(D.item.baju, { x: -12, y: .81, z: 20.45 });
  for (const d of G.dec) if (d.off && near(d.hx, d.hz, 24)) E.draw(D.tiang, { x: d.hx, z: d.hz, ry: d.ry, lamp: la(d.hx, d.hz) });
  const dk = G.dec.filter(d => !d.off && near(d.x, d.z, 25)).sort((a, c) => dist(a.x, a.z, P.x, P.z) - dist(c.x, c.z, P.x, P.z)).slice(0, E.quality.tier ? 6 : 3);
  for (const d of dk) drawJer(d.x, d.z, d.ry, { pose: 0, hopT: 0 }, la(d.x, d.z), false, d.mine);
  if (W.pile && near(W.pile.x, W.pile.z)) E.draw(D.pile, { x: W.pile.x, z: W.pile.z, lamp: la(W.pile.x, W.pile.z) });
  if (!q) {
    for (const j of G.jer) if (j.on && near(j.x, j.z)) drawJer(j.x, j.z, j.ry, j, la(j.x, j.z));
    const e = G.em; if (e.on && near(e.x, e.z)) drawEmak(e.x, e.z, e.ry, la(e.x, e.z), { v: e.seen > 0 ? 5 : 1, arm: clamp(1 - dist(e.x, e.z, P.x, P.z) / 5, 0, .8) });
  }
  for (const a of G.ap) if (/^(kid|kidH|ikut)$/.test(a.k) && !a.y) shade(a.x, a.z, .6);
  for (const a of G.ap) if (a.k === 'emak') drawEmak(a.x, a.z, a.ry, 1, { v: .6, tilt: .1 });
  else if (a.k === 'ikut') E.draw(D.kidD[a.i], { x: a.x, z: a.z, ry: a.ry, lamp: 6, warp: (x, y, z) => [x + (y > .9 ? (y - .9) * .5 : 0), y, z] });
  else if (a.k === 'kid' || a.k === 'kidH') E.draw(a.mad ? D.kidD[a.i] : a.k === 'kid' ? D.kid[a.i] : D.kidH[a.i], { x: a.x, z: a.z, y: a.run ? Math.abs(Math.sin(now * 14)) * .06 : a.y || 0, ry: a.ry || 0, lamp: a.lamp || 2, warp: a.run ? (x, y, z) => [x, y, z + (y < .46 ? Math.sin(now * 16 + (x > 0 ? 3.14 : 0)) * (.46 - y) * .8 : 0)] : null });
  else if (a.k === 'win') E.draw(D.winL, { x: a.x, y: 1, z: a.z + (a.z > P.z ? -.03 : .03), tanpaBayang: true });
  else if (a.k === 'ball') E.draw(D.ball, { x: a.x, z: a.z, lamp: 6 });
  drawLiving(la, near);
  if (q) deathScene(q);
  const sc = G.scene; if (sc) { drawScene(sc); fade = clamp(Math.min(sc.t / .8, (5.6 - sc.t) / .9), 0, 1); }
  const n = G.near, st = G.stare || 0, gpuOn = typeof Sinar !== 'undefined' && Sinar.hidup;
  const vig = sc && sc.k === 'inglo' ? .14 : clamp(.18 + n * .22 + st * .18, 0, opt.soft ? .32 : .55);
  const gray = sc && sc.k === 'inglo' ? 0 : clamp(n * .24 + st * .2, 0, opt.soft ? .18 : .42);
  const kabutMut = G.mut && G.mut.kabut;
  E.resolve({
    flash: q ? .95 : G.fl * 1.65, flashRGB: [1.02, .97, .84],
    amb: sc && sc.k === 'inglo' ? [.42, .36, .34] : q ? [.11, .11, .11] : [.1, .125, .122],
    lampRGB: [1.2, .82, .45],
    fog: sc && sc.k === 'inglo' ? [74, 60, 56] : kabutMut ? [15, 22, 22] : [17, 25, 24],
    bulan: [.55, 1.9],
    bay: G.mir ? 0 : (gpuOn || E.quality.tier ? .26 : 0),
    mist: !gpuOn && !E.quality.tier ? 0 : sc && sc.k === 'inglo' ? .3 : kabutMut ? .68 : .42,
    halo: W.lamps.filter(l => l.on).map(l => [l.x, 1.75, l.z, 1.5, .85 + Math.sin(now * 4.5 + l.x) * .06]),
    ptLights: buildPtLights(sc),
    grain: 8 + n * 6, vig, gray, ao: .48, vol: G.mir ? 0 : (kabutMut ? .34 : .26), time: now,
    mx: P.mx, my: P.my + .02,
    sky: sc && sc.k === 'inglo' ? Art.T.fajar : Art.T.sky,
    fade, tint: q ? [1.08, .84, .78] : flip() ? [1.02, .9, 1.12] : null,
    tear: G.tear
  });
}
function deathScene(q) {
  const f = d => [P.x + Math.sin(P.yaw) * d, P.z - Math.cos(P.yaw) * d], ry = -P.yaw, t = q.t;
  const jt = !opt.shake ? 0 : opt.soft ? .003 : .014;
  if (q.k === 'jerami') { const [x, z] = f(1.2 - Math.min(.28, t * .5)); drawJer(x + R(-jt, jt), z + R(-jt, jt), ry, { pose: 2, hopT: 0 }, 26, true); }
  else if (q.k === 'emak') { const [x, z] = f(1.3 - Math.min(.5, Math.max(0, t - .5) * .6)); drawEmak(x + R(-jt, jt), z, ry, 24, { v: 6, y: -.1 + Math.min(.5, t * .5), face: t > .7, arm: .9, tilt: .1 + t * .1 }); }
  else if (q.k === 'tangan') {
    const k = clamp((t - .15) * 1.5, 0, 1), y = P.yaw;
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      const o = (.34 - k * .24) * s + i * .05 * s, [x, z] = f(.26 + i * .05);
      E.draw(D.hand, { x: x + Math.cos(y) * o, z: z + Math.sin(y) * o, y: cam.y - .06 + i * .09, ry, lamp: 24, warp: (a, b, c) => { const g = s * (1.1 - k * .3); return [a * Math.cos(g) - b * Math.sin(g), a * Math.sin(g) + b * Math.cos(g), c]; } });
    }
  } else {
    for (let i = 0; i < 7; i++) {
      const a = P.yaw + (i - 3) * .3, r = (i === 3 ? 1.15 : 1.5) - Math.min(.35, t * .3);
      E.draw(D.kidD[i], { x: P.x + Math.sin(a) * r, y: .32, z: P.z - Math.cos(a) * r, ry: -a, lamp: 22, warp: (x, y, z) => { const g = y > .9 ? (i % 2 ? .3 : -.3) * Math.min(1, t * 2) : 0; return [x + (y - .9) * g, y, z]; } });
    }
    const [x, z] = f(2.2); drawEmak(x, z, ry, 20, { v: 3, face: true, arm: .5 });
  }
}

/* ---------- putaran ---------- */
H.redraw = () => { if (G && W) render(); };
H.frame = () => {
  if (mode === 'menu') {
    const drift = opt.shake && !REDUCED_MOTION() ? 1 : 0;
    P.yaw = 2.2 + Math.sin(now * .12) * .11 * drift; P.pitch = .02 + Math.sin(now * .18) * .02 * drift; G.fl = 1; G.jer[0].hopT = 0;
    const cyc = now % 13;
    if (cyc > 12.2 && !G.mv) { G.mv = 1; G.jer[0].pose = G.jer[0].pose === 3 ? 1 : 3; }
    else if (cyc < 1) G.mv = 0;
    updLiving();
    render(); drawViewmodel(); return;
  }
  G.time += dt; G.tear = Math.max(0, G.tear - dt * 1.5);
  if (G.scene) { updScene(); if (mode === 'play') { render(); drawViewmodel(); } return; }
  if (G.dead) { G.dead.t += dt; if (G.dead.t < .8) G.tear = Math.max(G.tear, opt.soft ? .07 : .38); render(); drawViewmodel(); if (G.dead.t > 2.05) wake(); return; }
  move();
  Snd.setRoom(inside() ? 'dalam' : 'luar');
  updLiving();
  G.flowT -= dt;
  if (G.flowT < 0) {
    G.flowT = .28; World.flow(P.x, P.z);
    if (G.phase === 'calm' && !G.fin) amb.katak.set(clamp(1.15 - dist(P.x, P.z, 26, 14) / 24, 0, .9), .8);
  }
  const mir = has('cermin') && !!keys.KeyQ && G.shut < .5 && !G.fin && !G.buram;
  G.kabut = clamp(G.kabut + (mir ? dt / 3.4 : -dt / 5), 0, 1);
  if (mir) {
    $('#mir').style.setProperty('--f', (G.kabut * G.kabut * .85).toFixed(2));
    const mt = $('#mirTag'), fogPct = Math.round(G.kabut * 100);
    if (mt) {
      const mKey = Math.round(fogPct / 5);
      if (mKey !== G.mirKey) {
        G.mirKey = mKey;
        mt.innerHTML = `CERMIN BELAKANG · Embun ${fogPct}%<small>Yang tampak di cermin tetap terhitung dilihat</small><div class="mirFog"><i style="width:${fogPct}%"></i></div>`;
      }
    }
  }
  if (G.kabut >= 1) { G.buram = true; cue('cermin berembun, tunggu sebentar'); } else if (G.kabut < .3) G.buram = false;
  if (mir !== G.mir) {
    G.mir = mir; $('#mir').style.display = mir ? 'block' : 'none'; G.mirKey = -1;
    if (mir && !G.did.includes('cerminan')) {
      const p = ahead(-1.7);
      if (World.free(p[0], p[1])) { G.did.push('cerminan'); G.ap.push({ k: 'kid', i: 3, x: p[0], z: p[1], ry: Math.PI - P.yaw, t: 1.1 }); Snd.fx.sting(opt.soft ? .2 : .6); Sentuh.rumble(0.4, 0.65, 150); }
    }
  }
  if (!G.fin) {
    updJer(G.jer[0]); if (!G.dead) updJer(G.jer[1]); if (!G.dead) updEmak();
    if (!G.dead) { direct(); scares(); villageAmb(); memories(); updOnboard(); }
  }
  if (!G.dead) eyes();
  if (mode !== 'play') return;
  W.lamps.forEach((l, i) => {
    if (l.on) {
      G.lampT[i] -= dt;
      if (G.lampT[i] < 6 && !G['lw' + i]) { G['lw' + i] = 1; cue('minyak pelita hampir habis', l.x, l.z); }
      if (G.lampT[i] < 0) { l.on = false; rebake(l.x, l.z); Snd.noise({ f: 900, d: .4, g: .3, to: src(l.x, l.z) }); cue('pelita padam', l.x, l.z); }
    }
  });
  /* mutator Senter Cepat Redup: baterai meredup pelan saat menyala dan pulih saat dimatikan atau di dekat pelita */
  if (G.mut && G.mut.senter) {
    if (G.flash && !(G.off > 0) && !safeAt(P.x, P.z)) {
      G.bat = Math.max(.08, (G.bat ?? 1) - dt / 54);
      if (G.bat < .26 && now > (G.batWarn || 0)) { G.batWarn = now + 18; cue('baterai senter melemah; matikan sebentar atau dekatkan pelita'); }
    } else {
      G.bat = Math.min(1, (G.bat ?? 1) + dt / (safeAt(P.x, P.z) ? 7 : 13));
    }
  } else G.bat = 1;
  // senter gemetar saat dekat ancaman; perubahan paling cepat tiap 0,38 detik (< 3 Hz)
  G.ft -= dt;
  if (G.ft < 0) {
    G.ft = opt.soft ? R(.65, 1.8) : R(.38, 1.4);
    G.ftar = (G.near > .5 || G.flick > 0) && Math.random() < .5 ? (opt.soft ? R(.68, .85) : R(.45, .7)) : 1;
  }
  if (G.flick > 0) G.flick -= dt; if (G.off > 0) G.off -= dt;
  const batK = G.mut && G.mut.senter ? (.34 + .66 * (G.bat ?? 1)) : 1;
  G.fl += ((G.flash && !(G.off > 0) ? G.ftar * batK : 0) - G.fl) * Math.min(1, dt * 14);
  if ((G.sg -= dt) < 0) { G.sg = .1; sunyi(); }
  Snd.listen({ x: P.x, y: 1.6, z: P.z, yaw: P.yaw });
  let t = null; if (G.shut < .5 && !G.fin && !G.mir) t = aim(targets());
  if (t && t.hold && G.found.length) {
    G.hold = keys.KeyE ? G.hold + dt / t.hold : 0;
    if (G.hold >= 1) { G.hold = 0; prompt(''); return t.f(); }
  } else G.hold = 0;
  prompt(t && !G.dead ? t.t : '', G.hold);
  const batas = G.mut && G.mut.satu ? 1 : 5;
  const flp = flip(), sf = safeAt(P.x, P.z), batP = G.mut && G.mut.senter ? Math.round((G.bat ?? 1) * 100) : -1;
  const hasMir = has('cermin'), hasKel = has('kelereng');
  const infKey = [G.found.length, G.dengar.length, flp ? 1 : 0, sf ? 1 : 0, G.flash ? 1 : 0, hasKel ? 1 : 0, hasMir ? (G.buram ? 2 : 1) : 0, batP >= 0 ? Math.round(batP / 2) * 2 : -1, G.deaths, G.mut && G.mut.satu ? 1 : 0, G.harian || 0].join('|');
  if (infKey !== G.inf) {
    G.inf = infKey;
    const dots = ITEMS.map(it => `<span class="kkDot${has(it.id) ? ' on' : G.dengar.includes(it.id) ? ' heard' : ''}" title="${aman(it.kid)}"></span>`).join('');
    let badges = '';
    if (flp) badges += '<span class="kkBadge flip">ATURAN TERBALIK</span>';
    if (sf) badges += '<span class="kkBadge safe">Pelita · Aman</span>';
    if (!G.flash) badges += `<span class="kkBadge ${hasKel && !flp ? 'warn' : 'dim'}">Senter padam</span>`;
    if (hasMir) badges += `<span class="kkBadge ${G.buram ? 'warn' : 'dim'}">${G.buram ? 'Cermin berembun' : 'Cermin siap'}</span>`;
    if (G.mut && G.mut.satu) badges += '<span class="kkBadge warn">Satu nyawa</span>';
    else if (G.deaths) badges += `<span class="kkBadge">Jaket ${batas - G.deaths}</span>`;
    if (G.harian) badges += `<span class="kkBadge">Harian #${G.harian}</span>`;
    let html = `<div class="kkTop"><span>Ketemu ${G.found.length} / 7</span><span>${G.found.length === 7 ? 'Ke beringin' : 'Anak'}</span></div><div class="kkDots" aria-hidden="true">${dots}</div>`;
    if (batP >= 0) html += `<div class="kkBat"><div class="kkBatLbl"><span>Senter</span><span>${batP}%</span></div><div class="kkBatTrack"><div class="kkBatFill" style="width:${batP}%"></div></div></div>`;
    if (badges) html += `<div class="kkBadges">${badges}</div>`;
    $('#info').innerHTML = html;
    $('#info').classList.toggle('flip', flp);
  }
  if (G.shut < .97) render();
  drawViewmodel();
};
H.syncTan = () => {
  const n = (opt.mutSenter ? 1 : 0) + (opt.mutKabut ? 1 : 0) + (opt.mutSatu ? 1 : 0);
  const bt = $('#bTan'); if (bt) bt.textContent = n ? `Mode Tantangan (${n})` : 'Mode Tantangan';
  const ti = $('#tanInfo');
  if (ti) {
    const h = hariIni(), ok = store.get('hariOk', '') === String(h.kode);
    ti.textContent = `Tantangan Harian hari ini: #${h.kode} (${h.teks})${ok ? ' — sudah selesai ✓' : ''}`;
  }
};
H.tampil = () => G.dead || G.scene ? null : {
  KeyQ: has('cermin') && !G.fin ? 'Cermin' : false,
  KeyE: G.fin ? false : /^(Lihat|Baca|Periksa)/.test(pr) ? 'Lihat' : /^Nyalakan/.test(pr) ? 'Nyalakan' : /^Hitung/.test(pr) ? 'Hitung' : /pulang/i.test(pr) ? 'Pulang' : 'Ambil',
  KeyF: G.fin ? false : 'Senter',
  KeyJ: G.fin ? false : 'Catatan'
};
H.menu = () => {
  G = fresh(); G.mut = { senter: false, kabut: false, satu: false }; reset();
  $('#lid').style.opacity = 0; $('#num').style.opacity = 0; setMeremNote(false, 0, false); $('#mir').style.display = 'none';
  drawViewmodel();
  P.x = 1.2; P.z = 13; G.flash = true;
  G.jer[0] = Object.assign(mkJer(), { on: true, x: 4.4, z: 16.2, ry: Math.PI + .9, pose: 3 });
  W.lamps[4].on = false;
  Snd.setRoom('luar'); E.setAtt(1.6, .03, 27);
  for (const a in amb) amb[a].set(a === 'wind' ? .25 : a === 'daun' ? .22 : a === 'crickets' ? .5 : 0, .5);
  const e = store.get('ends', []), lq = store.get('lastQuit', null);
  $('#rec').textContent = e.length ? `Akhir yang sudah terbuka: ${e.length} dari 4.` : '';
  const mi = $('#menuIntro');
  if (mi) {
    if (e.includes('terakhir')) mi.textContent = 'Kamu sudah tahu siapa yang terakhir ngumpet, namun masih kembali ke Waringin. Pakai headphone.';
    else if (e.includes('giliran')) mi.textContent = 'Jaketmu masih tergantung di lumbung. Malam ini mereka menunggu lagi. Pakai headphone.';
    else if (e.includes('pulang')) mi.textContent = 'Kemarin kamu pulang duluan lagi. Di balik gerbang, hitungannya belum berhenti. Pakai headphone.';
    else if (e.includes('inglo')) mi.textContent = 'Tujuh tepukan sudah terdengar, namun satu nama masih kosong di beringin. Pakai headphone.';
    else if (lq && lq.quit && lq.found > 0) mi.textContent = `Tadi kamu meninggalkan kampung sebelum selesai (${lq.found} dari 7). Mereka masih menunggu di tempat yang sama. Pakai headphone.`;
    else mi.textContent = 'Dua puluh tahun lalu kamu yang jaga, dan kamu pulang duluan. Mereka masih ngumpet. Pakai headphone.';
  }
  H.syncTan();
};
Art.make(); W = World.build(); D = W.dyn; boot(); E.setAtt(1.6, .03, 27);
