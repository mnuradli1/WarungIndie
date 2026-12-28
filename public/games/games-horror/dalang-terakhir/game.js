'use strict';
/* Pertunjukan: ketukan, lakon, bayangan liar, minyak lampu, dan penonton di balik kelir. */
const CFG = [{ win: .25, liar: 11, minyak: 1.05, luput: 5.5, noda: 4, cepat: .92 }, { win: .19, liar: 9, minyak: 1.3, luput: 7, noda: 3, cepat: 1 }, { win: .15, liar: 7, minyak: 1.6, luput: 9.5, noda: 3, cepat: 1.1 }];
const DIF_NAMA = ['Santai', 'Biasa', 'Kelam'];
const W = 960, HH = 400, LT = 372, ARAH = { '>': 'maju', '<': 'mundur', '^': 'angkat', 'v': 'tunduk', '*': 'dhog' };
const PANAH = { '>': 'M4 9h9V4l8 8-8 8v-5H4z', '<': 'M20 9h-9V4l-8 8 8 8v-5h9z', '^': 'M9 20v-9H4l8-8 8 8h-5v9z', 'v': 'M9 4v9H4l8 8 8-8h-5V4z', '*': 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16z' };
/* layar tegak memotong kelir menjadi 3:2 supaya wayangnya besar; tempat wayang pinggir ikut bergeser */
let VW = W, VX = 0, SLOT = [92, 232, 728, 868];
let G = null, S = null, cx, wkt = 0, amb = null, fr = 0, lampu = 1, redup = 0, tawaT = 0, bisu = 0, wajah = null, kepala = null, sk = 1, res = 0, sela = 17, pukul = [0, 0, 0, 0], bersama = 0, menatapT = 0;
let condong = 0, diamP = 0, salahT = 0, pulsa = [], partikel = [], asap = [], asapMinyak = [], nilaiFX = [];
let baraKelir = [], baraBeku = 0, baraMerah = 0, cemp = { t: 0, kuat: 0, jenis: '*', a: 0, va: 0, x: 0, vx: 0, y: 0, vy: 0 }, ruangAktif = 'pendopo', OB = null;
const kelirFX = { x: 0, vx: 0, y: 0, vy: 0, r: 0, vr: 0, z: 0, vz: 0, zoom: 1, hit: 0 };
function hentakKelir(dx = 0, dy = 0, dr = 0, dz = 0, hit = 0) {
  if (!opt.shake) return;
  const k = opt.soft ? .38 : 1;
  kelirFX.vx += dx * k; kelirFX.vy += dy * k; kelirFX.vr += dr * k; kelirFX.vz += dz * k;
  if (hit > 0 && !opt.soft) kelirFX.hit = Math.max(kelirFX.hit, hit);
}
function resetKelirFX() {
  kelirFX.x = kelirFX.vx = kelirFX.y = kelirFX.vy = kelirFX.r = kelirFX.vr = kelirFX.z = kelirFX.vz = kelirFX.hit = 0;
  kelirFX.zoom = 1;
  cemp.t = cemp.a = cemp.va = cemp.x = cemp.vx = cemp.y = cemp.vy = 0;
}
const MUT_KEYS = ['mutMinyak', 'mutKelam', 'mutSatu'];
const bacaMut = () => {
  const m = store.get('mut', {});
  return { mutMinyak: !!m.mutMinyak, mutKelam: !!m.mutKelam, mutSatu: !!m.mutSatu };
};
const hasMut = k => !!(G && G.mut && G.mut[k]);
const Z = () => {
  const base = CFG[G ? G.dif : 1];
  const kt = G && G.harian ? G.harian.kutukId : '';
  if (!kt) return base;
  return {
    win: base.win,
    liar: base.liar * (kt === 'liar' ? .86 : 1),
    minyak: base.minyak * (kt === 'minyak' ? 1.25 : 1),
    luput: base.luput,
    noda: base.noda,
    cepat: base.cepat * (kt === 'cepat' ? 1.06 : 1)
  };
};
const batasNoda = () => hasMut('mutSatu') ? 1 : Z().noda;
const bab = () => BABAK[LAKON[G.ad].b], beat = () => S.t / S.T, tahap = () => clamp(G.resah / 24 + LAKON[G.ad].b * .45 + (G.ad === 7 ? .8 : 0), 0, 4.99);
const aft = (t, f) => jobs.push({ t: now + t, f });

/* ---------- penanggalan harian & PRNG deterministik ---------- */
function kodeHari(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), t = String(d.getDate()).padStart(2, '0');
  return `${y}${m}${t}`;
}
function buatRNG(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function malamHarian(kode) {
  const seed = parseInt(kode, 10) || 20260101;
  const rng = buatRNG(seed ^ 0x5f3759df);
  const pilihR = a => a[Math.floor(rng() * a.length)];
  const vr = {}, tm = {};
  for (const i in TAMBAH) if (rng() < .68) tm[i] = 1;
  for (const k in LAIN) {
    const L = LAIN[k].map((v, n) => [v[1], n + 1]), x = L.filter(v => v[0]), o = L.filter(v => !v[0]);
    if (tm[k[0]] && x.length && rng() < .68) vr[k] = pilihR(x)[1];
    else if (o.length && rng() < .62) vr[k] = pilihR(o)[1];
  }
  for (const i in tm) if (!Object.keys(vr).some(k => k[0] === i && LAIN[k][vr[k] - 1][1])) delete tm[i];
  const tokoh = pilihR(['jaka', 'lirih', 'murka', 'garing']);
  const kutuk = pilihR(KUTUK_HARIAN);
  const liarSeed = Math.imul(seed, 2654435761) >>> 0;
  return { vr, tm, harian: { kode, tokoh, kutukId: kutuk.id, kutukNama: kutuk.n, kutukDesc: kutuk.p, liarSeed } };
}
function aturRuang(k, t = .42) {
  const n = k === 'kelir' ? 'kelir' : 'pendopo';
  if (ruangAktif === n) return;
  ruangAktif = n;
  if (Snd && Snd.setRoom) Snd.setRoom(n, t);
}
function ketukCempala(kuat = 1, jenis = '*') {
  cemp.t = 1; cemp.kuat = kuat; cemp.jenis = jenis;
  const k = (opt.soft ? .52 : 1) * (opt.shake ? 1 : .35) * kuat;
  if (jenis === '*') {
    cemp.va -= 7.4 * k; cemp.vx += 95 * k; cemp.vy -= 52 * k;
  } else {
    const sx = jenis === '>' ? 1 : jenis === '<' ? -1 : .35;
    const sy = jenis === '^' ? -1 : jenis === 'v' ? 1 : -.4;
    cemp.va -= 4.6 * k; cemp.vx += 56 * sx * k; cemp.vy += 42 * sy * k;
  }
}
function setOb(teks) {
  const el = $('#ob');
  if (!el) return;
  el.textContent = teks || '';
  el.classList.toggle('on', !!teks);
}
/* pembacaan aman lintas gim (read-only) untuk selipan arsip */
function cekLintasGim() {
  let jamuan = false, sketsa = false;
  try {
    const rj = localStorage.getItem('jamuan_simpan');
    if (rj) {
      const pj = JSON.parse(rj);
      if (pj && pj.akhir && (Array.isArray(pj.akhir) ? pj.akhir.length > 0 : Object.keys(pj.akhir).length > 0)) jamuan = true;
    }
  } catch (e) { }
  try {
    const rs = localStorage.getItem('sk_tamat');
    if (rs) {
      const ps = JSON.parse(rs);
      if (Array.isArray(ps) ? ps.length > 0 : (ps && typeof ps === 'object' && Object.keys(ps).length > 0)) sketsa = true;
    }
  } catch (e) { }
  return { jamuan, sketsa };
}
function teksMemori(lq, A) {
  if (lq && lq.j) return SULUK_MEMORI.quit(lq.j);
  if (!A || !A.length) return '';
  if (A.includes('pulang')) return SULUK_MEMORI.pulang;
  if (A.includes('pengganti')) return SULUK_MEMORI.pengganti;
  if (A.includes('digerakkan')) return SULUK_MEMORI.digerakkan;
  return SULUK_MEMORI.umum(A.length);
}

/* ---------- gamelan, cempala, kepyak ---------- */
const NADA = [1, 1.148, 1.321, 1.513, 1.743], SUM = [0, .5, -.6, .35, -.4], bil = n => ((n % 5) + 5) % 5;
/* tiap bilah punya sumbang yang tetap; makin malam dan makin terikat, makin jauh larasnya */
const sumbang = () => G ? .004 + LAKON[G.ad].b * .014 + G.resah / 100 * .055 + G.noda * .012 : .004;
const lj = (n, o = 1) => NADA[bil(n)] * o * (1 + SUM[bil(n)] * sumbang());
const nd = (t, f, a, d) => Math.sin(6.2832 * f * t) * a * Math.exp(-d * t);
const ds = (t, d) => (Math.random() * 2 - 1) * Math.exp(-d * t);
const sr = (t, f, a, k, d) => Math.sin(6.2832 * (f * t + a / k * (1 - Math.exp(-k * t)))) * Math.exp(-d * t);
const AL = {
  /* saron perunggu: dua bilah berombak tipis, tabuh kayu lembut, dan overtone perunggu hangat */
  saron: () => Snd.rakit('saron', 1.65, t => Math.min(1, t / .003) * (nd(t, 452, .56, 3.1) + nd(t, 455.2, .24, 2.9) + nd(t, 905, .11, 5.2) + nd(t, 1229, .18, 7.6) + nd(t, 2305, .10, 21) + nd(t, 210, .14, 48) + ds(t, 185) * .22)),
  bonang: () => Snd.rakit('bonang', .9, t => Math.min(1, t / .003) * (nd(t, 904, .52, 6.2) + nd(t, 907.8, .18, 5.8) + nd(t, 452, .16, 4.5) + nd(t, 1365, .22, 11.5) + ds(t, 250) * .16)),
  kenong: () => Snd.rakit('kenong', 2.6, t => Math.min(1, t / .005) * (nd(t, 452, .52, 1.85) + nd(t, 454.4, .26, 1.8) + nd(t, 678, .22, 4.4) + nd(t, 906, .08, 6.8) + ds(t, 145) * .12)),
  /* gong ageng: ombak pelan khas perunggu Jawa yang mengembang */
  gong: () => Snd.rakit('gong', 5.8, t => Math.min(1, t / .018) * (.84 + .16 * Math.sin(6.2832 * 1.65 * t)) * (nd(t, 57, .48, .75) + nd(t, 58.15, .36, .75) + nd(t, 114.6, .24, 1.25) + nd(t, 156, .13, 1.9) + nd(t, 234, .065, 2.8))),
  dung: () => Snd.rakit('dung', .42, t => sr(t, 62, 56, 14, 8.8) * .8 + nd(t, 128, .14, 18) + ds(t, 90) * .22),
  tak: () => Snd.rakit('tak', .14, t => ds(t, 56) * .55 + nd(t, 315, .42, 38) + nd(t, 760, .12, 65)),
  /* cempala pada kotak wayang: rongga kayu keras yang tegas */
  dhog: () => Snd.rakit('dhog', .24, t => Math.min(1, t / .0015) * (sr(t, 96, 82, 22, 16) * .65 + nd(t, 178, .34, 24) + nd(t, 680, .18, 62) + ds(t, 48) * .3)),
  /* kepyak/kecrek: tumpukan pelat perunggu tipis yang gemerincing */
  kepyak: () => Snd.rakit('kepyak', .19, t => Math.min(1, t / .001) * (nd(t, 2890, .24, 26) + nd(t, 3680, .22, 30) + nd(t, 4590, .18, 34) + nd(t, 5420, .14, 38) + ds(t, 72) * .32)),
  kalib: () => Snd.rakit('kalib', .09, t => Math.min(1, t / .001) * (nd(t, 820, .45, 58) + nd(t, 320, .38, 42) + ds(t, 95) * .2)),
  balas: () => Snd.rakit('balas', .52, t => nd(t, 78, .85, 12.5) + nd(t, 131, .3, 19) + ds(t, 68) * .12)
};
let nadaT = null;
const GM = {
  saron(n, g = .16, t = 0, o = 2) { if (o === 2 && nadaT) nadaT.redam(t); const h = Snd.putar(AL.saron(), { g: g * 1.25, t, rate: lj(n, o / 2), pan: -.3 }); if (o === 2) nadaT = h; },
  bonang(n, g = .07, t = 0) { Snd.putar(AL.bonang(), { g: g * 1.3, t, rate: lj(n), pan: .4 }); },
  kenong(n, t = 0) { Snd.putar(AL.kenong(), { g: .19, t, rate: lj(n), pan: .65 }); },
  gong(g = .42, t = 0, f = 57) { Snd.putar(AL.gong(), { g: g * 1.35, t, rate: f / 57, send: .52 }); },
  dung(t = 0, g = .5) { Snd.putar(AL.dung(), { g: g * 1.1, t, pan: -.1 }); },
  tak(t = 0, g = .3) { Snd.putar(AL.tak(), { g: g * 1.1, t, pan: .1 }); },
  dhog(g = .9) { Snd.putar(AL.dhog(), { g, send: .22 }); },
  kecrek(g = .28) { Snd.putar(AL.kepyak(), { g, pan: .22, send: .24 }); Snd.putar(AL.kepyak(), { g: g * .65, t: .038, rate: 1.07, pan: .28, send: .22 }); },
  kalib(t = 0) { Snd.putar(AL.kalib(), { g: .55, t, send: .08 }); }
};
/* penabuh pulang satu per satu. Angka: adegan, lalu baris di belakang koma */
const PULANG = { bonang: 4.5, kenong: 5.5, gong: 6.5, saron: 7.4 }, ada = x => G.ad + Math.max(0, S.li) / 10 < PULANG[x] - .01;
/* satu ketukan dijadwalkan tepat pada jam audio agar stabil di semua kecepatan layar */
function bunyi(b, t) {
  if (bisu > 0 || S.mode === 'akhir') return;
  const A = bab().bal, bl = Math.floor(b / 8), i = ((b % 8) + 8) % 8, n = A[((bl % 2) + 2) % 2][i], th = tahap(), h = S.T / 2;
  if (b < 0) { i % 2 ? GM.tak(t) : GM.dung(t); return; }
  if (ada('saron')) {
    if (!(th > 3 && Math.random() < .18)) GM.saron(n, .15, t);
    if (LAKON[G.ad].b && th < 4) GM.saron(n, .05, t + h, 4);
    /* gema sumbang tipis di balik kelir saat kerasukan makin dalam */
    if ((G.noda >= 1 || th > 2.4) && i % 4 === 2 && Math.random() < .45) {
      Snd.putar(AL.saron(), { g: .04 + G.noda * .015, t: t + h * .65, rate: lj(n, 2) * (1.032 + G.noda * .008), pan: .55, send: .75 });
    }
  }
  if (ada('bonang')) { GM.bonang(n, .06, t); GM.bonang(n + 1, .045, t + h); }
  if (ada('kenong') && (i === 3 || i === 7)) GM.kenong(n, t);
  if (ada('gong') && i === 7 && (bl % 2 || th > 2.5)) GM.gong(.4, t, th > 3.4 ? 53.5 : 57);
  if (G.ad === 8 && i % 2 === 0) Snd.putar(AL.saron(), { g: .3, t: t + h, rate: lj(n) * .994, to: Snd.once(.3, 0, 2.6, { send: .9 }, 4) });
  const kd = ada('saron') ? 1 : 1.7;
  i % 2 ? GM.tak(t, .16 * kd) : GM.dung(t, .26 * kd);
  if (i === 5) GM.dung(t + h, .2 * kd);
  if (i === 0 && bl % 2 === 0 && th > .8 && Math.random() < .6) Snd.voice('aaaooo', 392 * NADA[n % 5] / 2, null, { g: .1, step: S.T * .8, breath: .12, fall: 1.02 });
}
/* ketukan yang bukan milikmu, dari balik kain */
const JAWAB = { '1:6': [9, 1, 'satu ketukan lagi, dari balik kain'], '2:5': [9, 1, 'ada yang membalas ketukan itu'], '4:2': [10, 3, 'beberapa orang membalas'], '4:5': [9, 6, 'lebih banyak yang membalas'], '5:7': [9, 12, 'satu bangku penuh membalas'], '6:7': [10, 22, 'mereka membalas bersamaan'], '7:7': [9, 40, 'semua bangku membalas'] };
function balas(n, t) {
  const m = Math.min(14, n);
  for (let i = 0; i < m; i++) Snd.putar(AL.balas(), { g: (.8 + .5 * Math.min(1, n / 20)) / Math.sqrt(m), rate: R(.85, 1.2), pan: R(-.8, .8), t: i ? R(0, n > 20 ? .15 : .06) : 0, send: .8 });
  if (n > 20) { goyang(); hentakKelir(R(-65, 65), 72, R(-.09, .09), .12, .032); getar([35, 30, 45], { dur: 150, w: .56, s: .78 }); }
  else if (n >= 6) { hentakKelir(R(-32, 32), 38, R(-.04, .04), .06); getar(22, { dur: 68, w: .3, s: .44 }); }
  else if (n >= 1) getar(12, { dur: 36, w: .18, s: .2 });
  if (t) cue(t);
}
function tawa(n = 12, d = 1.6) { tawaT = d; cue('penonton tertawa'); if (!Snd.rekam('tawa_penonton', null, .85)) for (let i = 0; i < n; i++) Snd.voice('hahaha', R(90, 260), null, { g: .12, step: .13, t: R(0, .5), breath: .4, max: 5 + Math.random() * 5 | 0 }); }

/* ---------- efek visual halus & umpan balik ketukan di kelir ---------- */
function tambahPulsa(x, y, col, r = 58, L = .38, jenis = 'biasa') {
  if (opt.soft && (col === '#c93a24' || jenis === 'luput')) r *= .68;
  pulsa.push({ x, y, t: 0, L, col, r, jenis });
  if (pulsa.length > 14) pulsa.shift();
}
function tambahBara(x, y, n = 6, col = '#ffda88', spread = 1) {
  const jml = opt.soft ? Math.max(3, Math.ceil(n * .65)) : n;
  for (let i = 0; i < jml; i++) {
    const ang = R(-Math.PI, Math.PI), spd = R(24, 96) * spread;
    partikel.push({
      x: x + R(-10, 10), y: y + R(-8, 8),
      vx: Math.cos(ang) * spd * .75 + R(-14, 14),
      vy: Math.sin(ang) * spd * .55 - R(24, 58),
      r: R(1.3, 2.9), t: 0, L: R(.38, .82), col, jenis: 'bara'
    });
  }
  if (partikel.length > 56) partikel.splice(0, partikel.length - 56);
}
function tambahAsapLuput(x, y, kuat = 1) {
  const n = opt.soft ? 5 : Math.round(8 * kuat);
  for (let i = 0; i < n; i++) {
    const asapMerah = i % 2 === 0;
    partikel.push({
      x: x + R(-22, 22), y: y + R(-14, 14),
      vx: R(-28, 28) * kuat, vy: asapMerah ? R(-36, -14) : R(-64, -22),
      r: asapMerah ? R(5.5, 11) : R(1.4, 2.6),
      t: 0, L: asapMerah ? R(.46, .78) : R(.28, .54),
      col: asapMerah ? '#5a160c' : '#ff6b4a',
      jenis: asapMerah ? 'asap' : 'retak'
    });
  }
  if (partikel.length > 56) partikel.splice(0, partikel.length - 56);
}
function tambahNilai(x, y, teks, gaya = 'tepat') {
  const cxN = clamp(x, VX + 76, VX + VW - 76);
  const cyN = clamp(y, 88, LT - 68);
  nilaiFX.push({ x: cxN, y: cyN, teks, gaya, t: 0, L: gaya === 'luput' ? .66 : .56 });
  if (nilaiFX.length > 6) nilaiFX.shift();
}

/* ---------- penggerak wayang ---------- */
const DIAM = { dx: 0, miring: 0, a1: 1.12, b1: .78, a2: 1.92, b2: 1.72, dy: 0 }, GERAK = { '>': { dx: 34, miring: .08, a1: .35, b1: .05, a2: 2.5, b2: 2.3, dy: 0 }, '<': { dx: -34, miring: -.12, a1: 1.8, b1: 1.2, a2: 1.5, b2: .9, dy: 0 }, '^': { dx: 4, miring: -.07, a1: -.95, b1: -1.25, a2: 2.0, b2: 1.8, dy: 0 }, 'v': { dx: 6, miring: .46, a1: 1.05, b1: .35, a2: 1.0, b2: .3, dy: 8 }, '*': { dx: 0, miring: .03, a1: .9, b1: .5, a2: 2.1, b2: 1.9, dy: -7 } };
const buatW = (id, x, s, hadap) => ({ id, x, s, hadap, p: Object.assign({}, DIAM), tj: DIAM, th: 0, k: 12, ph: Math.random() * 9, getar: 0, lentur: 0, vlentur: 0, hentak: 0, vhentak: 0 });
function pose(w, d, lama = .5, k = 12) {
  w.tj = GERAK[d]; w.th = lama; w.k = k;
  const fl = { '>': 7.5, '<': -7.5, '^': -4.2, 'v': 5.2, '*': 4.5 }[d] || 0;
  const hk = { '*': -62, 'v': 46, '^': -44, '>': -18, '<': -18 }[d] || 0;
  const skP = opt.soft ? .52 : 1;
  w.vlentur = clamp((w.vlentur || 0) + fl * skP, -14, 14);
  w.vhentak = clamp((w.vhentak || 0) + hk * skP, -110, 110);
}
function gerakkan(w) {
  const vdt = kelirFX.hit > 0 ? 0 : Math.min(dt, .05);
  if ((w.th -= dt) <= 0) w.tj = DIAM;
  w.getar = Math.max(0, (w.getar || 0) - dt * 3.2);
  if (vdt > 0) {
    /* pegas orde-2 lentur gapit/tuding dan hentak vertikal wayang */
    w.vlentur = (w.vlentur || 0) + (-(w.lentur || 0) * 165 - (w.vlentur || 0) * 18) * vdt;
    w.lentur = clamp((w.lentur || 0) + w.vlentur * vdt, -1.15, 1.15);
    w.vhentak = (w.vhentak || 0) + (-(w.hentak || 0) * 210 - (w.vhentak || 0) * 24) * vdt;
    w.hentak = clamp((w.hentak || 0) + w.vhentak * vdt, -9, 9);
    const q = 1 - Math.exp(-vdt * (w.th > 0 ? w.k : 5));
    for (const i in DIAM) w.p[i] += (w.tj[i] - w.p[i]) * q;
  }
}
const bob = () => S && S.mode === 'main' && bisu <= 0 && !(S.tahan > 0) ? -Math.abs(Math.sin(beat() * Math.PI)) * 3 : 0;
function lukisW(g, w, o = {}) {
  const p = w.p, h = w.hadap;
  const gt = opt.shake ? ((w.getar || 0) * Math.sin(wkt * 28 + w.ph) + (o.rasukGetar ? Math.sin(wkt * 19) * .35 : 0)) : 0;
  const fl = opt.shake ? ((w.lentur || 0) + (o.rasukGetar ? Math.sin(wkt * 13 + w.ph) * .28 : 0)) : (w.lentur || 0) * .35;
  const hk = opt.shake ? (w.hentak || 0) : (w.hentak || 0) * .35;
  Way.gambar(g, w.id, Object.assign({ x: w.x + p.dx * h * w.s, y: LT + p.dy + (o.dy ?? bob()), s: w.s, hadap: h, miring: p.miring, a1: p.a1 + Math.sin(wkt * 1.4 + w.ph) * .03, b1: p.b1, a2: p.a2, b2: p.b2, getar: gt, lentur: fl, hentak: hk }, o));
}

/* ---------- jam audio-visual ---------- */
function sinkronJam() {
  if (!S) return;
  S.ac0 = Snd.running ? Snd.now() - S.t : null;
}

/* ---------- adegan ---------- */
/* tiap malam sebagian kata palsu berganti; malam pertama selalu memakai naskah dasar */
function malam(d) {
  const vr = {}, tm = {}; if (!store.get('akhir', []).length && d < 2) return { vr, tm }; for (const i in TAMBAH) if (d === 2 || Math.random() < .6) tm[i] = 1;
  for (const k in LAIN) { const L = LAIN[k].map((v, n) => [v[1], n + 1]), x = L.filter(v => v[0]), o = L.filter(v => !v[0]); if (tm[k[0]] && x.length && Math.random() < .6) vr[k] = pick(x)[1]; else if (o.length && Math.random() < .6) vr[k] = pick(o)[1]; }
  for (const i in tm) if (!Object.keys(vr).some(k => k[0] === i && LAIN[k][vr[k] - 1][1])) delete tm[i]; return { vr, tm };
}
const naskah = i => { const L = LAKON[i].l.map((s, j) => { const k = i + ':' + j, v = G.vr[k]; return v ? LAIN[k][v - 1][0] : s; }); return i === 8 && G.dif ? L.concat(KITAB) : L; }, punya = b => G.bk.includes(b);
const BEKAL_NAMA = { minyak: 'Minyak kelapa', menyan: 'Kemenyan', selendang: 'Selendang gurumu', kitab: 'Kitab dibacakan bersama' };

function catatLakon(j, isi) {
  catat(j, isi);
  if (G) G.cat = cerita.slice();
}

function adegan(i) {
  G.ad = i;
  const a = LAKON[i], T = 60 / (BABAK[a.b].bpm * Z().cepat);
  const rngA = G.harian ? buatRNG((G.harian.liarSeed + i * 7919) >>> 0) : null;
  const randA = (x, y) => x + (rngA ? rngA() : Math.random()) * (y - x);
  S = { t: -4 * T, T, ac0: null, mode: 'kartu', kt: 0, li: -1, by: -5, L: naskah(i).map(urai), liar: [], jl: [], kunci: 0, mt: 0, lp: 0, fl: 0, bersih: 1, rasuk: null, tahan: 0, urut: 0, ragu: 0, ujiCD: 8, bayangBisik: 0, semuMode: 0, rng: rngA };
  S.ev = S.L.flatMap((l, j) => l.ev.map(e => Object.assign(e, { t: (j * 8 + e.b - 1) * T, j })));
  if (G.dif === 0) S.ev = S.ev.filter((e, k) => { const p = S.ev[k - 1]; if (p && !e.f && !p.f && e.j === p.j && e.b - p.b === 1) { e.st = 9; return false; } return true; });
  S.w = buatW(a.main, a.lawan ? 390 : 470, .94, 1);
  S.v = a.lawan ? buatW(a.lawan, 575, .94, -1) : null;
  S.sisi = a.sisi.map((id, k) => buatW(id, SLOT[k], .6, k < 2 ? 1 : -1));
  tempat();
  /* bayangan liar datang pada baris yang acak (atau deterministik di Lakon Harian), tidak pernah dua sekaligus */
  const n = a.liar + (G.harian && G.harian.kutukId === 'liar' && a.liar > 0 ? 1 : 0), L = a.l.length, st = Math.max(1, (L - 1) / Math.max(1, n));
  for (let k = 0; k < n; k++) S.jl.push(((1 + k * st + randA(0, st * .45)) * 8 + randA(0, 3)) * T);
  for (const e of S.ev) if (i === 8 && e.j > 4) e.baru = 1;
  show('#lewat', i === 0 && !G.harian && store.get('akhir', []).length > 0);
  lirik(-1); hudUI();
  if (G.noda < Math.max(1, batasNoda() - 1)) aturRuang('pendopo', .6);
  const t = TOKOH[a.main], br = i % 3 === 0 ? BABAK[a.b].n + ', ' + BABAK[a.b].w : '';
  const hariCat = G.harian && a.main === G.harian.tokoh ? '\nMalam ini bayangan mengincar tokoh ini lebih dekat.' : '';
  const teksKartu = (br ? br + '\n\n' : '') + `Kamu memainkan ${t.n}.\n${t.p}` + (G.tm[i] ? '\n' + TAMBAH[i][2] : '') + hariCat;
  catatLakon(`Adegan ${i + 1}: ${a.j}`, teksKartu);
  simpan();
  kartu(a.j, teksKartu, 'Tekan apa saja untuk memulai. Gamelan tidak menunggu lama.', 11, () => { S.mode = 'main'; sinkronJam(); GM.kecrek(); });
  if (i % 3 === 0) GM.gong(.5);
  Snd.voice('oooo', 130, null, { g: .16, step: .9, breath: .1 });
}
let KT = null;
function kartu(j, isi, k, t, done) { KT = { t, a: 0, done }; $('#kartu h2').textContent = j; $('#kartu .ki').textContent = isi; $('#kartu .kc').textContent = k; $('#kartu .kp').innerHTML = ''; show('#kartu', true); show('#hud', false); }
function tutupKartu() { const d = KT.done; KT = null; show('#kartu', false); show('#hud', true); d(); }
/* bekal di antara babak: dua pertolongan, hanya satu yang bisa dibawa */
const BEKAL = { 2: ['Sebelum tengah malam', 'Istri Ki Lengkara menyorongkan dua benda lewat bawah kelambu. Tanganmu hanya muat satu.', ['minyak', 'Minyak kelapa', 'Lampu habis lebih pelan.'], ['menyan', 'Kemenyan', 'Bayangan liar mendekat lebih lambat.']], 5: ['Sebelum subuh', 'Penabuh yang masih tinggal tidak mau menatapmu. Mereka menawarkan dua hal.', ['selendang', 'Selendang gurumu', 'Satu genggaman di tanganmu nanti tidak dihitung.'], ['kitab', 'Kitab dibacakan bersama', 'Gerak yang luput lebih dimaafkan.']] };
function bekal(i, done) {
  const [j, isi, ...P] = BEKAL[i];
  kartu(j, isi, 'Pilih dengan panah kiri atau kanan', 1e9, done);
  KT.pl = n => {
    if (KT.a < .9) return;
    G.bk.push(P[n][0]);
    catatLakon(j, `Kamu membawa ${P[n][1]} — ${P[n][2]}`);
    tutupKartu();
  };
  P.forEach((q, n) => {
    const b = document.createElement('button'), s = document.createElement('small');
    b.type = 'button';
    b.textContent = ['← ', '→ '][n] + q[1]; s.textContent = q[2]; b.append(s);
    b.onclick = e => { e.stopPropagation(); KT && KT.pl && KT.pl(n); };
    $('#kartu .kp').append(b);
  });
}
function selesaiAdegan() {
  const i = G.ad, b = LAKON[i].b; S.mode = 'antar'; bisu = 0; ada('gong') ? GM.gong(.5) : balas(9);
  /* genggaman yang belum direbut saat adegan habis tetap dihitung */
  if (S.rasuk) { S.rasuk = null; S.bersih = 0; G.noda++; hudUI(); if (G.noda >= batasNoda()) return tamatNanti('digerakkan'); cue('sebagian tanganmu tidak kembali'); }
  const dpt = S.bersih && i > 0 && !G.lembar.includes(b);
  if (dpt) { G.lembar.push(b); catatLakon('Sobekan Catatan Ki Lengkara', LEMBAR[b]); }
  G.resah = Math.max(DASAR[Math.min(8, i + 1)], G.resah - 10);
  if (G.noda && (S.bersih || i % 3 === 2)) { G.noda--; aft(.8, () => cue('rasa dingin di tanganmu berkurang')); }
  G.minyak = Math.min(100, G.minyak + 18);
  const next = () => adegan(i + 1), lanjut = () => BEKAL[i] ? bekal(i, next) : next();
  const isi = () => dpt ? kartu('Dari dalam kotak wayang', LEMBAR[b], 'Tekan apa saja', 16, lanjut) : lanjut();
  aft(1.6, () => i === 5 ? diam(isi) : isi());
}
/* dua kepala: jangan sentuh apa pun */
function diam(done) { S.mode = 'diam'; show('#hud', true); aturPantang(); lirik(-2); $('#lirik').textContent = 'Jeda pathet. Gamelan berhenti sendiri.'; $('#lirik2').textContent = 'Jangan bergerak sampai lampunya terang lagi.'; Snd.duck(12); bisu = 12; diamP = 12; kepala = { t: 0, L: 10.5, done, gagal: 0 }; }

/* ---------- penilaian ---------- */
const saat = () => {
  const base = (Snd.running && S && S.ac0 !== null && S.mode === 'main' && !(S.tahan > 0))
    ? clamp(Snd.now() - S.ac0, S.t - .06, S.t + .06)
    : (S ? S.t : 0) + (GAME.henti ? 0 : clamp((performance.now() - fr) / 1000, 0, .05));
  return base - opt.geser / 1000;
};
const lebar = () => Z().win * (opt.longgar ? 1.45 : 1);
/* makin dekat subuh penonton makin sulit ditenangkan */
const DASAR = [0, 4, 8, 14, 20, 26, 34, 42, 46], naik = n => { G.resah = clamp(G.resah + n, Math.min(G.resah, DASAR[G.ad]), 100); };

function tekan(d) {
  if (KT) { if (KT.pl) { if (d === '<') KT.pl(0); if (d === '>') KT.pl(1); } else if (KT.a > .6) tutupKartu(); return; }
  if (!S) return;
  if (S.mode === 'diam') return kepala && !kepala.gagal && kepala.t > 1.2 && gagalDiam();
  if (S.mode === 'pamit') return d === '*' && tancap();
  if (S.mode !== 'main' || S.tahan > 0) return;
  if (S.pilih) { if (d === '<') putus('tancep'); if (d === '>') putus('pulang'); return; }
  if (S.rasuk) {
    if (d === '*') {
      S.rasuk.n++; GM.dhog(.78); GM.kecrek(.22); ketukCempala(.92, '*');
      hentakKelir(R(-26, 26), 28, R(-.035, .035), .055);
      getar(18, { dur: 46, w: .38, s: .54 });
      if (S.w) { S.w.getar = .75; pose(S.w, '*', S.T * .35, 18); tambahPulsa(S.w.x, LT - 140, '#f2b65a', 52, .3); }
      if (S.rasuk.n >= S.rasuk.butuh) lepas();
    }
    return;
  }
  if (S.kunci > .08) return;
  const t = saat(), w = lebar(), w2 = Math.min(w * 1.5, S.T * .48);
  let b = null, m = Math.max(w, w2);
  for (const e of S.ev) if (!e.st) { const q = Math.abs(e.t - t); if (q < m) { m = q; b = e; } }
  pose(S.w, d, S.T * .9, 16);
  ketukCempala(d === '*' ? 1 : .62, d);
  d === '*' ? GM.dhog() : GM.kecrek();
  if (S.li > 4 && G.ad === 8 && G.dif) {
    if (d === '>' && b && m <= w) { b.st = 1; tandai(b); getar(24); return putus('tancep', 1); }
    if (d === '^' && S.li > 6) angkat();
    return;
  }
  const liar = () => { S.liarT = (S.liarT || 0) + 1; S.rt = 0; S.urut = 0; S.ragu = Math.min(8, (S.ragu || 0) + .6); naik(S.liarT > 3 ? 2 : .8); };
  if (!b) return liar();
  /* catat rata-rata geser ketukan pemain pada nada yang benar */
  if (b.d === d && !b.f) { G.geserSum = (G.geserSum || 0) + (t - b.t) * 1000; G.geserN = (G.geserN || 0) + 1; }
  /* hampir tepat: tidak dianggap luput, tetapi penonton mendengarnya */
  if (m > w) {
    if (b.d !== d || b.f) return liar();
    b.st = 4; S.rt = 0; S.urut = 0; S.ragu = Math.min(8, (S.ragu || 0) + 1.2); S.mt = 0; naik(3); condong = clamp(condong + .12, 0, 1); tandai(b);
    getar(10, d === '*' ? { dur: 24, w: .16, s: .24 } : { dur: 20, w: .22, s: .06 });
    tambahPulsa(S.w.x, LT - 138, '#9cb6cf', 52, .38, 'nyaris');
    tambahBara(S.w.x, LT - 142, 4, '#b8cfe4', .58);
    tambahNilai(S.w.x, LT - 246, 'NYARIS', 'nyaris');
    return;
  }
  if (b.d !== d) { if (b.f) { naik(1); return; } b.st = 2; luput(b); return; }
  if (b.f) { b.st = 2; ikut(b); return; }
  b.st = 1; G.tepat++; S.mt = 0; S.urut = (S.urut || 0) + 1;
  if (t - b.t > w * .48) S.ragu = Math.min(8, (S.ragu || 0) + .85);
  else S.ragu = Math.max(0, (S.ragu || 0) - .55);
  if (OB && OB.aktif && OB.tahap === 0) OB.tepat++;
  naik(-1); condong = Math.max(0, condong - .06); tandai(b);
  const sempurna = m < w * .5;
  if (d === '*') {
    getar(sempurna ? 16 : 12, sempurna ? { dur: 38, w: .24, s: .48 } : { dur: 28, w: .18, s: .32 });
    hentakKelir(R(-14, 14), 24, R(-.02, .02), sempurna ? .065 : .04, sempurna ? .038 : 0);
  } else {
    getar(12, { dur: 24, w: sempurna ? .34 : .26, s: .08 });
    hentakKelir((d === '>' ? 14 : d === '<' ? -14 : 0), (d === 'v' ? 14 : -12), (d === '>' ? .012 : d === '<' ? -.012 : 0), sempurna ? .035 : .02);
  }
  tambahPulsa(S.w.x, LT - 150, sempurna ? '#ffe8a8' : '#f2c166', d === '*' ? 78 : 56, .38, 'tepat');
  if (sempurna) tambahPulsa(S.w.x, LT - 150, '#fff5d6', d === '*' ? 48 : 34, .26, 'tepat');
  tambahBara(S.w.x, LT - 152, d === '*' ? (sempurna ? 12 : 8) : (sempurna ? 8 : 5), sempurna ? '#fff0ba' : '#f5bd5c', d === '*' ? 1.15 : .85);
  tambahNilai(S.w.x, LT - 252, sempurna ? 'TEPAT!' : 'TEPAT', 'tepat');
  if (sempurna) {
    naik(-.5); S.rt = (S.rt || 0) + 1;
    G.maxRuntun = Math.max(G.maxRuntun || 0, S.rt);
    if (S.rt === 8) { S.rt = 0; S.liarT = 0; naik(-6); condong = Math.max(0, condong - .25); cue('penonton terdiam, terbawa cerita'); }
  } else S.rt = 0;
}
function luput(e) {
  S.mt++; S.lp++; S.bersih = S.lp <= 2 ? S.bersih : 0; S.rt = 0; S.urut = 0; S.ragu = Math.min(8, (S.ragu || 0) + 1.4); G.luput++;
  naik(Z().luput * (punya('kitab') ? .7 : 1));
  condong = clamp(condong + .22, 0, 1);
  salahT = Math.max(salahT, opt.soft ? .24 : .45);
  if (S.w) {
    S.w.getar = .9;
    tambahPulsa(S.w.x, LT - 140, '#c93a24', 56, .4, 'luput');
    tambahAsapLuput(S.w.x, LT - 142, .9);
    tambahNilai(S.w.x, LT - 246, 'LUPUT', 'luput');
  }
  hentakKelir(R(-30, 30), 22, R(-.04, .04), -.03);
  getar([22, 30, 28], { dur: 96, w: .38, s: .44 });
  tandai(e);
  GM.saron(Math.random() * 5 | 0, .12, 0, 1.06);
  if (S.mt === 4) cue('gamelan mulai ragu, penonton bergeser maju');
  if (S.mt >= 9) henti();
}
function ikut(e) {
  G.ikut++; S.bersih = 0; S.urut = 0; S.ragu = Math.min(8, (S.ragu || 0) + 1.6); naik(9); tandai(e);
  Snd.duck(1.6); redup = .55; Snd.gong(61, .3, false);
  cue(e && e.semu ? 'bisikan sumbang itu merayap lewat jarimu' : 'penonton menarik napas bersamaan');
  menatapT = 2.4; diamP = Math.max(diamP, 2.2); condong = clamp(condong + .35, 0, 1);
  salahT = Math.max(salahT, opt.soft ? .35 : .7);
  if (S.w) {
    S.w.getar = 1.1;
    tambahPulsa(S.w.x, LT - 145, '#d6341e', 74, .46, 'luput');
    tambahAsapLuput(S.w.x, LT - 148, 1.35);
    tambahNilai(S.w.x, LT - 252, 'PANTANGAN!', 'luput');
  }
  hentakKelir(R(-48, 48), 44, R(-.065, .065), .09, .035);
  getar([32, 40, 46], { dur: 145, w: .54, s: .68 });
  if (hasMut('mutSatu')) return noda('satu pantangan dilanggar — tanganmu langsung terlepas');
  if (G.ikut % 2 === 0) noda('kamu mengucapkan kata mereka');
}
function noda(t) {
  if (!hasMut('mutSatu') && punya('selendang')) { G.bk = G.bk.filter(b => b !== 'selendang'); cue('selendang gurumu terurai. tanganmu masih milikmu', 3.4); return; }
  G.noda++; hudUI();
  if (G.noda >= batasNoda()) return tamatNanti('digerakkan');
  cue(t);
  hentakKelir(R(-52, 52), 54, R(-.08, .08), .11, .04);
  getar([40, 50, 40], { dur: 170, w: .62, s: .78 });
  aft(.9, () => {
    if (!S || S.mode !== 'main' || S.pilih) return;
    const n = S.t;
    S.rasuk = { n: 0, butuh: [5, 7, 8][G.dif], t: S.T * 8 };
    aturRuang('kelir', .32);
    for (const e of S.ev) if (!e.st && e.t > n && e.t < n + S.T * 9) { e.st = 9; tandai(e); }
    Snd.duck(1.1); Snd.fx.creak(null);
    cue('wayangmu bergerak sendiri — ketuk dhog untuk merebutnya', 3.2);
    $('#lirik2').innerHTML = '';
  });
}
function lepas() {
  S.rasuk = null; aturRuang('pendopo', .55); cue('tanganmu kembali menjadi milikmu'); naik(-4); condong = Math.max(0, condong - .2);
  if (S.w) tambahPulsa(S.w.x, LT - 150, '#ffe3a6', 76, .45);
  hentakKelir(0, -34, 0, .09, .038);
  getar([16, 20, 26], { dur: 96, w: .44, s: .58 });
  lirik(S.li);
}
function kayon(k) {
  if (S && S.mode === 'pamit') return tancap();
  if (KT || !S || S.mode !== 'main' || S.pilih || S.tahan > 0 || pukul[k] > 0) return;
  if (S.li > 4 && G.ad === 8 && G.dif) return;
  const pas = Math.abs(beat() - Math.round(beat())) < .2;
  pukul[k] = 1.3; GM.dhog(1); GM.tak(.05, .5); ketukCempala(.95, '*');
  if (opt.shake) goyang();
  const l = S.liar.find(x => x.k === k);
  tambahPulsa(SLOT[k], LT - 110, l ? '#ffda88' : '#c93a24', l ? 78 : 50, .42, l ? 'tepat' : 'luput');
  if (l) {
    l.mati = 1; G.segel++; naik(pas ? -9 : -5); condong = Math.max(0, condong - .2);
    tambahBara(SLOT[k], LT - 120, pas ? 14 : 9, '#ffe8aa', pas ? 1.2 : .9);
    if (pas) tambahPulsa(SLOT[k], LT - 110, '#fff4d4', 44, .28, 'tepat');
    tambahNilai(SLOT[k], LT - 224, pas ? 'TEPAT!' : 'SEGEL', 'tepat');
    hentakKelir((k < 2 ? -36 : 36), 62, (k < 2 ? -.055 : .055), pas ? .14 : .09, pas ? .042 : .026);
    getar([22, 18, 36], { dur: pas ? 125 : 95, w: .58, s: pas ? .82 : .64 });
    Snd.noise({ f: 1400, f2: 300, d: .7, g: .4 });
    Snd.voice('aaa', 210, null, { g: .28, step: .2, fall: .5, breath: .8 });
    cue(pas ? 'kayon jatuh tepat pada ketukan. yang di baliknya menjerit' : 'sesuatu tersentak di balik kayon');
    S.liar = S.liar.filter(x => x !== l);
  } else {
    naik(8); S.bersih = 0; salahT = Math.max(salahT, .35);
    tambahAsapLuput(SLOT[k], LT - 118, .9);
    tambahNilai(SLOT[k], LT - 218, 'KELIRU', 'luput');
    hentakKelir(R(-26, 26), 34, R(-.04, .04), .05);
    getar([28, 30, 28], { dur: 90, w: .44, s: .52 });
    cue('penonton mendesis: wayang itu tidak bersalah');
    Snd.noise({ type: 'highpass', f: 3000, a: .2, d: 1.2, g: .2 });
  }
}
function isiMinyak() {
  if (KT || !S || S.mode !== 'main' || S.tahan > 0 || S.kunci > 0 || S.pilih) return;
  S.kunci = S.T * .9; G.minyak = Math.min(100, G.minyak + (hasMut('mutMinyak') ? 21 : 27));
  if (OB && OB.aktif) {
    OB.minyak = true;
    if (OB.tahap === 2) {
      OB.aktif = false; store.set('ob', true); setOb('');
      $('#minyak').classList.remove('sorot');
    }
  }
  Snd.noise({ f: 700, f2: 1500, a: .05, d: .4, g: .2 });
  tambahBara(480, 42, 8, '#ffcf70');
  getar(14, { dur: 44, w: .22, s: .1 }); hudUI();
}
const diminta = () => $('#henti').classList.contains('on');
const lewati = () => { if (S && S.mode === 'main' && G.ad === 0 && $('#lewat').classList.contains('on')) { jobs = []; adegan(1); } };
function henti() { if (S.mode === 'akhir') return; cue('gamelan berhenti'); tamatNanti('senyap'); }
function gagalDiam() { kepala.gagal = 1; muncul(opt.soft ? .9 : 1.2, .6); naik(24); if (G.resah >= 100) return tamatNanti('robek'); }
const teriak = () => { Snd.fx.scream(opt.soft ? .3 : 1); goyang(); hentakKelir(R(-72, 72), 66, R(-.1, .1), .16, .042); getar([45, 35, 65], { dur: 210, w: .76, s: .92 }); };
const goyang = () => { if (!opt.shake || opt.soft) return; hentakKelir(R(-36, 36), 34, R(-.045, .045), .05); const c = $('#cv'); c.classList.remove('goyang'); void c.offsetWidth; c.classList.add('goyang'); };

/* ---------- akhir ---------- */
function mintaPilih() {
  S.pilih = { t: 26, g: .8 }; show('#henti', false); bisu = 0;
  const ok = G.lembar.length >= 2, [a, b] = $$('#pilih button');
  a.textContent = '← Jaka Wening menikam Kala Murka';
  b.textContent = ok ? '→ Jaka Wening memberikan nyala itu kepada mereka' : '→ (tulisan di sobekan ini tidak lengkap)';
  b.disabled = !ok; show('#pilih', true); lirik(-2);
  $('#lirik').textContent = 'Halaman terakhir ada dua. Yang satu ditulis dengan tinta lebih baru.';
  $('#lirik2').textContent = 'Penonton menunggu.';
  if (H.kb) aft(.8, () => S && S.pilih && a.focus());
}
function putus(p, dr) {
  if (!dr && (!S.pilih || S.pilih.g > 0 || p === 'pulang' && G.lembar.length < 2)) return;
  show('#pilih', false); if (document.activeElement) document.activeElement.blur(); S.pilih = null;
  if (p === 'pulang') return ulur();
  S.mode = 'akhir'; Snd.duck(6);
  pose(S.w, '>', 3, 18); GM.gong(.6);
  aft(.3, () => { S.v.jatuh = .01; Snd.voice('aaaaa', 80, null, { g: .5, step: .3, fall: .7 }); });
  const g = G.noda >= 2 || G.ikut >= 4;
  aft(4.5, () => { if (g) { S.w.tj = DIAM; menatapT = 9; cue('tepuk tangan, lambat, semuanya bersamaan'); for (let i = 0; i < 6; i++) aft(i * .7, () => Snd.noise({ f: 1100, d: .09, g: .7 })); } });
  aft(g ? 9.5 : 6.5, () => tamat(g ? 'pengganti' : 'tancep'));
}
/* menolak halaman yang ditulis belakangan: nyala diulurkan, lalu dalangnya sendiri yang menutup lakon */
function angkat() { if (G.lembar.length >= 2) return ulur(); if (S.tahu) return; S.tahu = 1; cue('nyala itu terangkat, tetapi kamu tidak tahu kata pamitnya', 3.6); naik(4); }
function ulur() { S.mode = 'pamit'; S.pt = 0; S.liar = []; bisu = 99; aturPantang(); aturRuang('pendopo', .9); S.w.tj = GERAK['^']; S.w.th = 1e9; S.w.k = 3; Snd.duck(9); lirik(-2); $('#lirik').textContent = 'Jaka Wening mengulurkan nyala itu ke arah penonton.'; $('#lirik2').textContent = 'Tidak ada yang bernapas. Lakon hanya bisa ditutup oleh dalangnya.'; }
function tancap() {
  if (S.mode !== 'pamit' || S.pt < 1.5) return;
  S.mode = 'akhir'; S.tk = .01; aturRuang('pendopo', .7); GM.dhog(1); GM.gong(.55, .05); ketukCempala(1, '*');
  hentakKelir(0, 68, 0, .12, .04);
  getar([24, 30, 32], { dur: 140, w: .44, s: .72 });
  $('#lirik').textContent = 'Kayon tertancap di tengah kelir.'; $('#lirik2').textContent = '';
  aft(2, () => { S.nyala = .01; cue('bangku kayu berderit, satu per satu, lalu langkah menjauh'); });
  for (let i = 0; i < 8; i++) aft(2.6 + i * .8, () => GM.saron([1, 2, 1, 0, 3, 2, 1, 0][i], .12));
  aft(11.5, () => tamat('pulang'));
}
const muncul = (L = 1.3, k = 1) => { wajah = { t: 0, L, k }; teriak(); };
function tamatNanti(id) {
  if (S.mode === 'akhir') return; S.mode = 'akhir'; S.rasuk = kepala = null; show('#henti', false); show('#pilih', false); jobs = []; bisu = 99; Snd.duck(8);
  if (id === 'padam') { cue('lampu padam'); aft(1.6, () => GM.saron(2, .1)); aft(2.5, () => { GM.saron(1, .1); cue('gamelan tetap bermain'); }); aft(4.4, () => muncul(1.3)); aft(5.8, () => tamat(id)); }
  /* yang ini tanpa jeritan: mereka hanya berdiri, lalu menempelkan tangan */
  else if (id === 'senyap') { S.berdiri = .01; aft(1.6, () => cue('ratusan orang berdiri bersamaan')); aft(4, () => { S.tgj = .5; cue('telapak tangan menempel di kain, satu per satu'); }); for (let i = 0; i < 9; i++) aft(4 + i * .42, () => balas(1 + i)); aft(8, () => { G.minyak = 0; Snd.voice('haaa', 60, null, { whisper: true, breath: 1.4, step: .9, g: .8 }); }); aft(10, () => tamat(id)); }
  else if (id === 'digerakkan') { cue('tanganmu terangkat sendiri'); S.tarik = 1; aft(3.4, () => { S.besar = .01; Snd.fx.creak(null); cue('wayang itu menoleh kepadamu'); }); aft(4.6, () => Snd.fx.sting(opt.soft ? .3 : 1)); aft(6.4, () => tamat(id)); }
  else { cue('kain kelir robek'); S.sobek = .01; Snd.noise({ f: 2600, f2: 900, a: .3, d: 1.8, g: .5 }); aft(2.2, () => muncul(1.3)); aft(3.6, () => tamat(id)); }
}
let ringkasTeks = '';
function tamat(id) {
  store.del('lastQuit');
  const A = store.get('akhir', []); if (!A.includes(id)) { A.push(id); store.set('akhir', A); }
  const g = G, n = g.tepat + g.luput, pct = n ? Math.round(g.tepat / n * 100) : 0;
  const avgMs = g.geserN ? Math.round(g.geserSum / g.geserN) : null;
  const difNm = DIF_NAMA[g.dif] || 'Biasa';
  const mutAktif = MUT_KEYS.filter(k => g.mut && g.mut[k]).map(k => MUT_INFO[k][0]);
  let rekorBaru = false;
  if (g.harian) {
    const hd = store.get('harian', {});
    const prev = hd[g.harian.kode];
    if (!prev || pct > prev.pct || (pct === prev.pct && g.tepat > prev.tepat)) {
      hd[g.harian.kode] = { kode: g.harian.kode, pct, tepat: g.tepat, total: n, akhir: id, tolak: g.tolak || 0, segel: g.segel };
      rekorBaru = true;
      const ks = Object.keys(hd).sort();
      while (ks.length > 14) delete hd[ks.shift()];
      store.set('harian', hd);
    }
  }
  const sv = !g.harian && store.get('save', null), ulang = sv && ['robek', 'padam', 'digerakkan', 'senyap'].includes(id);
  if (!g.harian) {
    if (ulang) { sv.resah = Math.min(sv.resah, DASAR[sv.ad] + 8); sv.noda = Math.min(sv.noda, 1); sv.minyak = Math.max(sv.minyak, 80); store.set('save', sv); }
    else store.del('save');
  }
  H.hasil = id;
  henti0(); aturRuang('pendopo', .8); toMenu();
  $('#pEnd h2').textContent = AKHIR[id][0];
  $('#pEnd .end-cerita').textContent = AKHIR[id][1];
  const statHtml = `<div class="end-grid">`
    + `<div><span>Gerak tepat</span><strong>${g.tepat} dari ${n} (${pct}%)</strong></div>`
    + `<div><span>Kata palsu</span><strong>${g.tolak || 0} ditolak · ${g.ikut} diikuti</strong></div>`
    + `<div><span>Bayangan disegel</span><strong>${g.segel}</strong></div>`
    + `<div><span>Sobekan catatan</span><strong>${g.lembar.length} dari 3</strong></div>`
    + `<div><span>Mode</span><strong>${g.harian ? `Lakon Harian #${aman(g.harian.kode)}` : aman(difNm)}</strong></div>`
    + `<div><span>Akhir terbuka</span><strong>${A.length} dari ${AKHIR_URUT.length}</strong></div>`
    + (g.harian ? `<div><span>Kutukan harian</span><strong>${aman(g.harian.kutukNama)}${rekorBaru ? ' · Rekor hari ini' : ''}</strong></div>` : '')
    + (mutAktif.length ? `<div><span>Tantangan aktif</span><strong>${aman(mutAktif.join(', '))}</strong></div>` : '')
    + (avgMs !== null ? `<div><span>Rata-rata ketukan</span><strong>${avgMs > 0 ? '+' : ''}${avgMs} ms</strong></div>` : '')
    + (g.maxRuntun ? `<div><span>Runtun terpanjang</span><strong>${g.maxRuntun} ketukan</strong></div>` : '')
    + `</div>`
    + (ulang ? `<p class="warn" style="margin:0">Kamu bisa mengulang dari adegan “${aman(LAKON[sv.ad].j)}” lewat menu.</p>` : '');
  $('#endStat').innerHTML = statHtml;
  ringkasTeks = g.harian
    ? `Dalang Terakhir · Lakon Harian #${g.harian.kode} — ${AKHIR[id][0]}\nKetepatan: ${pct}% (${g.tepat}/${n}) | Kata palsu ditolak: ${g.tolak || 0} | Bayangan disegel: ${g.segel} | Kutukan: ${g.harian.kutukNama}`
    : `Dalang Terakhir — ${AKHIR[id][0]} (${difNm}${mutAktif.length ? ' · ' + mutAktif.join(', ') : ''})\nGerak tepat: ${g.tepat}/${n} (${pct}%) | Kata palsu: ${g.tolak || 0} ditolak, ${g.ikut} diikuti | Bayangan disegel: ${g.segel} | Sobekan: ${g.lembar.length}/3 | Akhir terbuka: ${A.length}/${AKHIR_URUT.length}`;
  if ($('#bCopy')) $('#bCopy').textContent = 'Salin ringkasan';
  tab('pEnd');
  GM.gong(.4, 0, id === 'pulang' ? 76 : 50);
}
function henti0() {
  KT = kepala = wajah = null; S = null; bisu = 0; condong = diamP = salahT = 0; pulsa = []; partikel = []; nilaiFX = [];
  baraBeku = baraMerah = 0; resetKelirFX(); setOb('');
  if ($('#pantang')) { $('#pantang').innerHTML = ''; $('#pantang')._k = ''; $('#pantang').classList.remove('waspada'); }
  if ($('#noda')) { $('#noda').innerHTML = ''; $('#noda')._k = ''; $('#noda').classList.remove('kritis'); }
  if ($('#minyak')) $('#minyak').classList.remove('sorot', 'terang-api');
  for (const i of ['#kartu', '#hud', '#henti', '#pilih', '#lewat', '#jd']) show(i, false);
  if (amb) for (const k in amb) amb[k].set(0, 1);
  bersihSentuh();
}
const simpan = () => { if (G && !G.harian) store.set('save', G); };

/* ---------- lirik dan bilah ---------- */
const B = $('#bilah'), svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PANAH[d]}"/></svg>`;
for (let i = 0; i < 8; i++) B.append(document.createElement('div'));
/* menjelang subuh (atau Mode Kelir Kelam) kata palsu tampak sama dengan yang asli, kecuali bisikan semu atau Santai */
const tampak = e => e.semu || (e.f && !hasMut('mutKelam') && (LAKON[G.ad].b < 2 || G.dif === 0));
function isiBaris(el, l) {
  el.innerHTML = ''; if (!l) return;
  for (const p of l.pot) {
    if (typeof p === 'string') { el.append(p); continue; }
    const b = document.createElement('b'); b.textContent = p.w;
    b.className = p.semu ? 'f semu' : tampak(p) ? 'f' : p.baru ? 'baru' : p.f ? 'f3' : '';
    if (el.id === 'lirik') p.el = b;
    el.append(b);
  }
}
function lirik(i) {
  S.li = i; const l = S.L[i], n = S.L[i + 1];
  if (i > -2) { isiBaris($('#lirik'), l || null); isiBaris($('#lirik2'), n || null); }
  const c = B.children; for (let k = 0; k < 8; k++) { c[k].className = ''; c[k].innerHTML = ''; }
  if (l) for (const e of l.ev) {
    if (e.st === 9) continue;
    const d = c[e.b - 1];
    d.innerHTML = svg(e.d) + (e.d === '*' ? '<small>dhog</small>' : '') + (e.f ? '' : '<i class="lingkar" aria-hidden="true"></i>');
    d.className = 'p' + (e.semu ? ' f semu' : tampak(e) ? ' f' : '');
    e.bl = d; if (e.st) tandai(e);
  }
  S.kini = -1;
}
function tandai(e) {
  const k = e.st === 1 ? 'ok' : e.st === 2 ? 'no' : e.st === 3 ? 'ok' : e.st === 4 ? 'tipis' : '';
  if (e.st === 9) { if (e.bl && e.j === S.li) e.bl.innerHTML = ''; return; }
  if (e.el) { e.el.classList.remove('ok', 'no', 'tipis'); k && e.el.classList.add(k); }
  if (e.bl && e.j === S.li) { e.bl.classList.remove('dek'); k && e.bl.classList.add(k); }
}
const PANTANG_RINGKAS = { v: ['↓', 'Tanpa tunduk'], '<': ['←', 'Tanpa mundur'], '^': ['↑', 'Tanpa tengadah'], '': ['✦', 'Bebas gerak'] };
function aturPantang() {
  const el = $('#pantang');
  if (!el) return;
  if (!G || !S || S.mode === 'diam' || S.mode === 'pamit' || S.mode === 'akhir') {
    el.innerHTML = ''; el._k = ''; el.classList.remove('waspada'); return;
  }
  const a = LAKON[G.ad], tk = TOKOH[a.main];
  const [sym, rule] = PANTANG_RINGKAS[tk.tabu] || ['✦', 'Bebas gerak'];
  const tm = G.tm && G.tm[G.ad] ? TAMBAH[G.ad] : null;
  const tmTxt = tm ? (tm[0] === '<' ? ' · +←' : ' · +↓') : '';
  const waspada = (a.b >= 2 && G.dif > 0) || hasMut('mutKelam');
  const key = `${tk.n}|${sym}|${rule}|${tmTxt}|${waspada}`;
  if (el._k !== key) {
    el._k = key;
    el.innerHTML = `<span class="pt-sym" aria-hidden="true">${aman(sym)}</span><span class="pt-tok">${aman(tk.n)}</span><span class="pt-sep" aria-hidden="true">·</span><span class="pt-rule">${aman(rule + tmTxt)}</span>`;
  }
  el.classList.toggle('waspada', !!waspada);
}
let hT = 0;
function hudUI() {
  if (!G) return;
  const val = clamp(G.minyak, 0, 100), pct = Math.max(0, Math.ceil(val));
  const arc = $('#minyakArc');
  if (arc) arc.style.strokeDashoffset = (100 - val).toFixed(1);
  const barU = $('#minyak u');
  if (barU) barU.style.transform = `scaleX(${(val / 100).toFixed(2)})`;
  $('#minyak').classList.toggle('rendah', G.minyak < 30);
  $('#minyak').classList.toggle('terang-api', G.minyak > 72);
  const sibuk = !!(S && S.kunci > 0);
  $('#minyak').classList.toggle('sibuk', sibuk);
  const ms = $('#minyakLbl'); if (ms) ms.textContent = sibuk ? 'Mengisi…' : '';
  const mp = $('#minyakPct'); if (mp) mp.textContent = pct + '%';
  const n = batasNoda(), lbl = ['Tangan utuh', 'Tangan dingin', 'Mulai lepas', 'Hampir lepas'][Math.min(3, G.noda)];
  const ndEl = $('#noda'), ndKey = `${G.noda}/${n}/${lbl}`;
  if (ndEl && ndEl._k !== ndKey) {
    ndEl._k = ndKey;
    const pips = Array.from({ length: n }, (_, i) => `<i class="${i < G.noda ? 'on' : ''}"></i>`).join('');
    ndEl.innerHTML = `<span class="nd-pips" aria-hidden="true">${pips}</span><span>${aman(lbl)}</span>`;
  }
  if (ndEl) ndEl.classList.toggle('kritis', G.noda >= Math.max(1, n - 1));
  aturPantang();
}

/* ---------- kejadian naskah ---------- */
const KJ = {
  '1:3'() { bersama = 9; cue('jangkrik berhenti'); },
  '2:7'() { tawa(14, 2); },
  '3:3'() { redup = .5; },
  '3:7'() { bisu = S.T * 3; diamP = Math.max(diamP, S.T * 3); cue('gamelan hilang tiga ketukan. teruskan'); },
  '4:1'() { bersama = 30; },
  '4:2'() { tawa(16, 2.2); },
  '4:5'() { cue('bonang berhenti'); },
  '5:5'() { cue('kenong berhenti'); },
  '6:5'() { cue('gong berhenti. penabuhnya sudah tidak di tempat'); },
  '7:0'() { Snd.duck(.9); cue('tidak ada bunyi kertas dibalik. halaman ini tidak ada di kitab'); },
  '7:4'() { cue('saron berhenti. tinggal kendang'); },
  '8:0'() { cue('satu saron menjawab dari belakangmu, terlambat setengah ketukan', 4); },
  '4:4'() { bisu = S.T * 7; diamP = Math.max(diamP, 4); Snd.duck(2.2); cue('senyap'); menatapT = 4; },
  '4:6'() { tawa(22, 4.5); },
  '5:3'() { Snd.fx.knock(null, 3, S.T); cue('ketukan dari dalam gerbang'); },
  '5:6'() { menatapT = 5; redup = .4; },
  '6:7'() { S.tgn = 6; if (!Snd.rekam('retak_kelir', null, .9)) Snd.voice('aaaeee', 180, null, { whisper: true, breath: 1.2, step: .3, g: .5 }); cue('bisikan dari retakan di kelir'); },
  '7:1'() { menatapT = 99; Snd.rekam('suluk_gema', null, .75); },
  '7:3'() { show('#henti', true); cue('suara gurumu, dari tikar: berhenti saja'); if (!Snd.rekam('guru_henti', null, .95)) Snd.voice('sudah berhenti saja', 88, null, { g: .3, step: .2, breath: .6 }); },
  '7:6'() { show('#henti', false); bisu = S.T * 6; diamP = Math.max(diamP, 3.5); },
  '8:3'() { [2, 3, 5, 6].forEach((b, i) => aft((b + .5) * S.T, () => balas(60, i ? '' : 'ratusan orang membalas'))); },
  '8:5'() { if (!G.dif) return; S.liar = []; S.jl = []; S.rasuk = null; menatapT = 99; Snd.duck(1.2); cue(S.ulang ? 'halaman itu terbuka lagi' : 'tinta di halaman ini lebih baru', 3.6); },
  '8:7'() { if (G.dif) { bisu = 99; diamP = 20; Snd.duck(20); cue('senyap'); } },
  '8:9'() { if (G.dif && G.lembar.length > 1) $('#lirik2').textContent = 'Sobekan itu berbunyi: berikan nyalanya kepada mereka.'; }
};

/* ---------- gambar ---------- */
let LK = null, KP = null, TG = null;
function siap() {
  const c = Way.cvs(W, HH), g = c.getContext('2d');
  const q = g.createRadialGradient(480, 96, 18, 480, 172, 640);
  q.addColorStop(0, '#ffe6ad'); q.addColorStop(.2, '#f5c26f'); q.addColorStop(.48, '#cf8334'); q.addColorStop(.78, '#693110'); q.addColorStop(1, '#260f06');
  g.fillStyle = q; g.fillRect(0, 0, W, HH);
  /* tenunan halus kain mori kelir: lusi dan pakan, kilau serat katun, serta patina jelaga tipis di atas */
  for (let x = 0; x < W; x += 2) { g.globalAlpha = x % 4 ? .04 : .026; g.fillStyle = x % 4 ? '#4a2208' : '#fff5d8'; g.fillRect(x, 0, 1, HH); }
  for (let y = 0; y < HH; y += 2) { g.globalAlpha = y % 4 ? .038 : .022; g.fillStyle = y % 4 ? '#4a2208' : '#ffecc2'; g.fillRect(0, y, W, 1); }
  /* tarikan halus serat mori di dekat plisir atas dan gedebog bawah */
  g.globalAlpha = .055; g.fillStyle = '#fff0c8';
  for (let y = 26; y < LT - 16; y += 34) { g.fillRect(16, y, W - 32, 1); }
  g.globalAlpha = .11; g.fillStyle = '#3d1a07'; for (const x of [250, 706]) { g.fillRect(x, 0, 2, HH); g.fillRect(x + 3, 0, 1, HH); }
  /* noda asap blencong dan lembap tipis pada kain */
  for (let i = 0; i < 30; i++) { g.globalAlpha = .032; g.fillStyle = i % 3 ? '#451f07' : '#2a1004'; g.beginPath(); g.ellipse(Math.random() * W, Math.random() * HH, R(22, 95), R(6, 30), R(0, 3), 0, 7); g.fill(); }
  const jel = g.createRadialGradient(480, 14, 10, 480, 34, 170); jel.addColorStop(0, 'rgba(32,12,4,.28)'); jel.addColorStop(1, 'rgba(32,12,4,0)');
  g.globalAlpha = 1; g.fillStyle = jel; g.fillRect(280, 0, 400, 180);
  /* plisir merah sogan, lis prada, motif tumpal, dan tiang gawangan */
  g.fillStyle = '#5c150c'; g.fillRect(0, 0, W, 13); g.fillStyle = '#c99338'; g.fillRect(0, 13, W, 2);
  g.fillStyle = '#8b5719'; for (let x = 8; x < W; x += 24) { g.beginPath(); g.moveTo(x, 11); g.lineTo(x + 6, 3); g.lineTo(x + 12, 11); g.fill(); }
  g.fillStyle = '#250c06'; g.fillRect(0, 0, 14, HH); g.fillRect(W - 14, 0, 14, HH);
  g.fillStyle = '#4e220c'; g.fillRect(14, 0, 2, HH); g.fillRect(W - 16, 0, 2, HH);
  /* gedebog pisang tempat menancapkan gapit */
  const d = g.createLinearGradient(0, LT, 0, HH); d.addColorStop(0, '#5a6b2e'); d.addColorStop(.24, '#8c8c46'); d.addColorStop(.58, '#46441d'); d.addColorStop(1, '#161109');
  g.fillStyle = d; g.fillRect(0, LT, W, HH - LT);
  g.strokeStyle = 'rgba(30,28,10,.45)'; g.lineWidth = 1.2;
  for (let x = 30; x < W; x += 74) { g.beginPath(); g.ellipse(x, LT + 14, 9, 16, .3, -1.5, 1.5); g.stroke(); }
  g.fillStyle = 'rgba(18,12,5,.36)'; g.fillRect(0, LT, W, 2);
  LK = c;

  /* asap kemenyan & kepulan tipis asap minyak blencong pelan (< 1.2 Hz) */
  asap = Array.from({ length: 8 }, (_, i) => ({ ph: i * 1.37, x: 480 + R(-130, 130), s: R(.42, .95), r: R(18, 44) }));
  asapMinyak = Array.from({ length: 6 }, (_, i) => ({
    ph: i * 1.12,
    x: i < 4 ? 480 + (i - 1.5) * 14 : (i === 4 ? 132 : 828),
    s: R(.38, .68),
    amp: i < 4 ? R(9, 18) : R(14, 24),
    sisi: i >= 4
  }));

  /* bara kemenyan yang naik di tepi kelir dan percik jelaga blencong yang melayang pelan */
  baraKelir = Array.from({ length: 26 }, (_, i) => {
    const jelaga = i >= 16;
    const kiri = i % 2 === 0;
    return {
      jelaga,
      x: jelaga ? R(330, 630) : (kiri ? R(24, 210) : R(750, 936)),
      y: jelaga ? R(24, 165) : R(30, LT - 6),
      vx: jelaga ? R(-10, 10) : R(-4, 4),
      vy: jelaga ? R(-6, 7) : R(-21, -9),
      r: jelaga ? R(1.1, 2.3) : R(1.2, 2.6),
      ph: i * 1.13 + R(0, 3),
      kiri
    };
  });

  /* kepala penonton: 0-3 biasa, 4 memanjang, 5 menatap */
  KP = [0, 1, 2, 3, 4, 5].map(k => {
    const c = Way.cvs(150, 230), g = c.getContext('2d');
    try { g.filter = 'blur(1.6px)'; } catch (e) { }
    g.fillStyle = '#1b0b04'; const y = k === 4 ? 62 : 100;
    Way.isi(g, [[8, 236], [14, 172], [48, 150], [102, 150], [136, 172], [142, 236]]);
    g.fillRect(62, y, 26, 160 - y); g.beginPath(); g.ellipse(75, y, k === 4 ? 24 : 29, k === 4 ? 40 : 36, 0, 0, 7); g.fill();
    if (k === 0) Way.isi(g, [[45, y - 6], [48, y - 40], [75, y - 48], [102, y - 40], [105, y - 6]]);
    if (k === 1) Way.isi(g, [[44, y - 4], [52, y - 36], [78, y - 42], [104, y - 28], [112, y - 2], [100, y - 14]]);
    if (k === 2) { g.beginPath(); g.arc(75, y - 42, 15, 0, 7); g.fill(); }
    if (k === 3) Way.isi(g, [[42, y + 40], [40, y - 20], [75, y - 46], [110, y - 20], [108, y + 40]]);
    g.globalCompositeOperation = 'destination-out';
    if (k > 3) for (const q of [-1, 1]) { g.beginPath(); g.arc(75 + q * 11, y - 4, k === 5 ? 4.6 : 3.6, 0, 7); g.fill(); }
    if (k === 5) { g.beginPath(); g.ellipse(75, y + 17, 10, 3, 0, 0, 7); g.fill(); }
    return c;
  });
  TG = Way.cvs(90, 130); {
    const g = TG.getContext('2d'); g.strokeStyle = g.fillStyle = '#1b0b04'; g.lineCap = 'round';
    g.beginPath(); g.ellipse(45, 84, 17, 21, 0, 0, 7); g.fill();
    [[-15, 26, 7], [-6, 10, 7], [5, 8, 7], [15, 18, 6]].forEach(([x, y, w]) => { g.lineWidth = w; g.beginPath(); g.moveTo(45 + x * .7, 76); g.lineTo(45 + x * 1.35, y); g.stroke(); });
    g.lineWidth = 8; g.beginPath(); g.moveTo(32, 92); g.lineTo(12, 66); g.stroke();
    g.lineWidth = 17; g.beginPath(); g.moveTo(45, 96); g.lineTo(47, 150); g.stroke();
  }
}

function penonton(g, th, ldt) {
  const n = 9 + (th | 0) * 2, bt = S ? beat() : wkt;
  const terangGelisah = G && G.minyak > 72 ? .18 : 0;
  const cond = clamp(condong + terangGelisah, 0, 1);
  const kaku = diamP > 0 || bisu > 0;
  const dkt = (th >= 3 ? 1.24 : 1) + cond * .16;
  const up = S && S.berdiri ? Math.min(1, S.berdiri) : 0;
  if (S && S.berdiri) S.berdiri += ldt * .5;
  for (let i = 0; i < n; i++) {
    if (S && S.nyala && i / n < (S.nyala - 1.5) / 8) continue;
    const f = Math.sin(i * 12.9) * .5 + .5, sama = bersama > 0 || th >= 1.4;
    const x = 40 + (i + .5) * 880 / n + (f - .5) * 26;
    /* saat senyap/kutukan penonton membeku diam; selain itu bergoyang atau condong maju */
    const a = kaku ? 0 : Math.sin((sama ? bt * .5 : wkt * .5 + i * 2.1) * Math.PI) * (sama ? 5 : 2 + terangGelisah * 6);
    const lt = tawaT > 0 ? Math.abs(Math.sin(wkt * 8 + i)) * 5 : 0;
    const menatap = menatapT > 0 || kaku && th > 1.2 || (th >= 2.4 && (i * 7) % 5 < th) || (cond > .65 && i % 3 === 1);
    const tp = menatap ? 5 : th >= 1.9 && i % 4 === 1 ? 4 : i % 4;
    const s = (.5 + f * .1) * dkt * (1 + up * .35);
    const miring = kaku ? (480 - x) * .00025 : (sama && th > 1 ? Math.sin(bt * .5 * Math.PI) * .05 : (480 - x) * .00018 * cond);
    g.save();
    g.globalAlpha = Math.min(.68, .24 + th * .055 + cond * .1 + up * .2);
    g.translate(x + a, LT + 18 - lt - th * 6 - cond * 14 - up * 74);
    g.rotate(miring);
    g.scale(s, s * (tp === 4 ? 1.12 : 1));
    if (up) { g.drawImage(KP[tp], 0, 0, 150, 196, -75, -190, 150, 196); g.drawImage(KP[tp], 0, 196, 150, 30, -75, 6, 150, 190); }
    else g.drawImage(KP[tp], -75, -190);
    g.restore();
  }
  if (S && S.tgj) S.tgj = Math.min(26, S.tgj + ldt * 6);
  const m = S && S.tgj ? S.tgj | 0 : S && S.tgn > 0 ? 7 : th >= 3.2 ? 2 + (th - 3.2) * 4 | 0 : 0;
  for (let i = 0; i < m; i++) {
    const x = 70 + (i * 337 + 90) % 820, y = 330 - (i * 71 % 150) - Math.sin(wkt * .6 + i) * 6;
    g.save(); g.globalAlpha = .55; g.translate(x, y); g.rotate(Math.sin(i * 4) * .3); g.scale(.62, .62); g.drawImage(TG, -45, -60); g.restore();
  }
}

/* sulur asap kelam merayap di tepi kelir saat suasana genting/kerasukan tanpa menutup wayang tengah */
function sulurKelam(g, k) {
  if (k <= .04) return;
  g.save();
  for (const sisi of [-1, 1]) {
    const x0 = sisi < 0 ? 12 : W - 12;
    for (let i = 0; i < 5; i++) {
      const y = 55 + i * 68 + Math.sin(wkt * .7 + i * 1.9 + sisi) * 10;
      const pj = (34 + (i % 3) * 26) * k * (.85 + .15 * Math.sin(wkt * .95 + i * 2.1));
      const grd = g.createLinearGradient(x0, y, x0 - sisi * pj, y);
      grd.addColorStop(0, `rgba(14,5,3,${(.56 * k).toFixed(3)})`);
      grd.addColorStop(1, 'rgba(14,5,3,0)');
      g.fillStyle = grd;
      g.beginPath();
      g.moveTo(x0, y - 22);
      g.quadraticCurveTo(x0 - sisi * pj * .6, y - 10 + Math.sin(wkt * .85 + i) * 8, x0 - sisi * pj, y);
      g.quadraticCurveTo(x0 - sisi * pj * .55, y + 12 + Math.cos(wkt * .8 + i) * 7, x0, y + 24);
      g.closePath();
      g.fill();
    }
  }
  g.restore();
}

function lukis(ldt) {
  const g = cx; g.setTransform(sk, 0, 0, sk, -VX * sk, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (mode === 'menu' && H.hasil && !$('#pEnd').hidden) return tablo(g);
  /* pegas orde-2 hentak kelir, mikro-zoom tegang, & hit-stop visual singkat (jam irama S.t tidak disentuh) */
  const hdt = Math.min(ldt, .05);
  let vdt = ldt;
  if (kelirFX.hit > 0) {
    kelirFX.hit = Math.max(0, kelirFX.hit - hdt);
    vdt = 0;
  } else if (opt.shake && mode === 'play' && G) {
    const kK = 185, dK = 24, kZ = 145, dZ = 22;
    kelirFX.vx += (-kelirFX.x * kK - kelirFX.vx * dK) * hdt; kelirFX.x = clamp(kelirFX.x + kelirFX.vx * hdt, -10, 10);
    kelirFX.vy += (-kelirFX.y * kK - kelirFX.vy * dK) * hdt; kelirFX.y = clamp(kelirFX.y + kelirFX.vy * hdt, -10, 10);
    kelirFX.vr += (-kelirFX.r * kK - kelirFX.vr * dK) * hdt; kelirFX.r = clamp(kelirFX.r + kelirFX.vr * hdt, -.016, .016);
    kelirFX.vz += (-kelirFX.z * kZ - kelirFX.vz * dZ) * hdt; kelirFX.z = clamp(kelirFX.z + kelirFX.vz * hdt, -.02, .03);
    const tegangZ = clamp(G.resah / 100 * .48 + G.noda / Math.max(1, batasNoda()) * .36 + (S && S.rasuk ? .42 : 0) + (S && S.liar.length ? .22 : 0) + (kepala ? .45 : 0), 0, 1);
    const zTarget = 1 + tegangZ * (opt.soft ? .011 : .026);
    kelirFX.zoom = lerp(kelirFX.zoom, zTarget, Math.min(1, hdt * 2.4));
  } else {
    kelirFX.x = lerp(kelirFX.x, 0, Math.min(1, hdt * 10));
    kelirFX.y = lerp(kelirFX.y, 0, Math.min(1, hdt * 10));
    kelirFX.r = lerp(kelirFX.r, 0, Math.min(1, hdt * 10));
    kelirFX.z = lerp(kelirFX.z, 0, Math.min(1, hdt * 10));
    kelirFX.zoom = lerp(kelirFX.zoom, 1, Math.min(1, hdt * 6));
  }
  const hasFX = opt.shake && mode === 'play' && (Math.abs(kelirFX.x) > .05 || Math.abs(kelirFX.y) > .05 || Math.abs(kelirFX.r) > .0002 || Math.abs(kelirFX.zoom + kelirFX.z - 1) > .0005);
  if (hasFX) {
    g.fillStyle = '#080302'; g.fillRect(VX, 0, VW, HH);
    const px = VX + VW * .5, py = HH * .5;
    const zEff = clamp(kelirFX.zoom + kelirFX.z + (Math.hypot(kelirFX.x, kelirFX.y) > .5 ? .014 : 0), 1, 1.055);
    g.save();
    g.translate(px + kelirFX.x, py + kelirFX.y);
    g.rotate(kelirFX.r);
    g.scale(zEff, zEff);
    g.translate(-px, -py);
  }
  g.drawImage(LK, 0, 0);
  const th = G && S ? tahap() : .3;
  const L = clamp(lampu, 0, 1);
  /* pergeseran warna minyak blencong dari kuning hangat ke merah-jingga jelaga saat kerasukan atau minyak kritis (< 2 Hz) */
  const poss = G ? clamp(G.noda / Math.max(1, batasNoda()) * .65 + (S && S.rasuk ? .52 : 0), 0, 1) : 0;
  const lowOil = G ? clamp((32 - G.minyak) / 32, 0, 1) * .75 : 0;
  const tens = G ? clamp((G.resah - 62) / 38, 0, 1) * .28 : 0;
  const merahT = clamp(Math.max(poss, lowOil) + Math.min(poss, lowOil) * .5 + tens * .35, 0, 1);
  baraMerah += (merahT - baraMerah) * Math.min(1, ldt * 1.8);
  const bekuT = (S && (S.rasuk || S.tarik || S.bayangBisik > 0)) || bisu > 0 || diamP > 0 || kepala || (G && G.noda >= Math.max(1, batasNoda() - 1) && G.resah > 68) ? 1 : 0;
  baraBeku += (bekuT - baraBeku) * Math.min(1, ldt * 4.5);
  /* ayunan cahaya blencong yang halus dan lambat (< 1.8 Hz, tanpa kilatan cepat) */
  const ayun = (opt.soft || !opt.shake) ? .4 : 1;
  const napApi = opt.soft ? .5 : (.5 + .32 * Math.sin(wkt * 1.35) + .18 * Math.sin(wkt * 2.15 + .8));
  const swX = (Math.sin(wkt * 1.12) * 8 + Math.sin(wkt * 1.92) * 3.8) * ayun;
  const swY = Math.sin(wkt * 1.52) * 3.4 * ayun;
  if (L > .08) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    const haloR = 435 + napApi * 38;
    const glw = g.createRadialGradient(480 + swX, 50 + swY, 10, 480 + swX * .55, 128, haloR);
    const r0 = Math.round(lerp(255, 236, baraMerah)), g0 = Math.round(lerp(218, 114, baraMerah)), b0 = Math.round(lerp(134, 62, baraMerah));
    const r1 = Math.round(lerp(238, 178, baraMerah)), g1 = Math.round(lerp(154, 46, baraMerah)), b1 = Math.round(lerp(62, 24, baraMerah));
    glw.addColorStop(0, `rgba(${r0},${g0},${b0},${((.19 + napApi * .045) * L).toFixed(3)})`);
    glw.addColorStop(.38, `rgba(${r1},${g1},${b1},${((.095 + napApi * .02) * L).toFixed(3)})`);
    glw.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = glw; g.fillRect(0, 0, W, HH);
    /* kilau serat kain mori halus yang ikut bernapas oleh cahaya minyak blencong */
    if (res < 2 && opt.q !== 'ringan') {
      const shn = g.createLinearGradient(260 + swX * 1.6, 20, 700 + swX * 1.6, LT);
      shn.addColorStop(0, 'rgba(255,230,170,0)');
      shn.addColorStop(.46, `rgba(255,232,175,${(.038 * L * (.85 + napApi * .25)).toFixed(3)})`);
      shn.addColorStop(.54, `rgba(255,244,210,${(.055 * L * (.85 + napApi * .25)).toFixed(3)})`);
      shn.addColorStop(1, 'rgba(255,230,170,0)');
      g.fillStyle = shn; g.fillRect(16, 15, W - 32, LT - 15);
    }
    g.restore();
  }

  lapisPenonton(g, th, ldt);

  if (S && G.resah > 66 && !kepala) {
    const a = clamp((G.resah - 66) / 34, 0, 1);
    tekanKain(g, S.kx || (S.kx = pick([330, 640])), 200, .42 + a * .2 + Math.sin(wkt * .9) * .012, 0, a * .8);
  }
  if (S && S.w && !kepala) {
    S.sisi.forEach((w, k) => { const l = S.liar.find(x => x.k === k); if (!l) lukisW(g, w, { alfa: .8 }); });
    if (S.v && !S.besar) {
      if (S.v.jatuh) {
        S.v.jatuh = Math.min(1, S.v.jatuh + ldt * .8);
        lukisW(g, S.v, { miring: -1.45 * S.v.jatuh * S.v.jatuh, dy: S.v.jatuh * 6, y: LT + 6, x: S.v.x + 60 * S.v.jatuh });
      } else lukisW(g, S.v);
    }
    lukisW(g, S.w, S.tarik
      ? { a1: -1.4 + Math.sin(wkt * 5) * .2, b1: -1.7, a2: -1.8, b2: -1.4, tatap: 1, dy: -26 + Math.sin(wkt * 3) * 4, jauh: .6, ...(S.besar ? { s: S.w.s * (1 + (S.besar = Math.min(1.2, S.besar + ldt * .8)) * .9), y: LT + S.besar * 150, x: lerp(S.w.x, 480, Math.min(1, S.besar)) } : {}) }
      : S.rasuk ? { tatap: 1, rasukGetar: 1, jauh: .28 } : {});
    for (const l of S.liar) {
      const w = S.sisi[l.k], u = l.t / l.L, mj = clamp((u - .45) / .55, 0, 1), tp = l.jn, q = Math.sin(l.t * 2.3 + Math.sin(l.t * 1.1) * 2);
      const jauh = tp === 2 ? .85 : tp === 3 ? u * .9 : mj * .55;
      Way.gambar(g, w.id, {
        x: lerp(w.x, S.w.x + (w.x < 480 ? -70 : 70), mj * mj),
        y: LT - (tp === 2 ? Math.min(26, l.t * 7) : 0),
        s: w.s * (tp === 3 ? 1 + u * .55 : 1 + mj * .35),
        hadap: w.hadap, miring: tp === 0 ? q * .12 : mj * .2,
        a1: tp === 0 ? .2 + q * 1.1 : lerp(1.12, -.1, mj),
        b1: tp === 0 ? -.2 + q * 1.4 : lerp(.78, -.2, mj),
        a2: tp === 0 ? 2 - q * .7 : 1.92,
        b2: tp === 0 ? 1.8 - q : 1.72,
        tatap: tp === 1 && l.t > .5, gapit: tp === 2 ? 0 : 1, alfa: .97, jauh
      });
    }
    for (let k = 0; k < 4; k++) {
      if (pukul[k] > 0) {
        const u = 1.3 - pukul[k], y = u < .13 ? lerp(-380, 0, u / .13) : 0;
        g.globalAlpha = clamp(pukul[k] * 3, 0, .96);
        g.drawImage(Way.kayon(), SLOT[k] - 84, LT - 262 + y, 168, 266);
        g.globalAlpha = 1;
      }
    }
  }
  if (S && S.tk) { S.tk = Math.min(1, S.tk + ldt * 7); g.drawImage(Way.kayon(), 480 - 120, LT - 374 + lerp(-380, 0, S.tk), 240, 380); }
  if (S && S.nyala) {
    S.nyala += ldt; g.fillStyle = '#ffdf9a';
    for (let i = 0; i < 12; i++) {
      const u = S.nyala - 1.2 - i * .55; if (u < 0) continue;
      g.globalAlpha = clamp(u, 0, 1) * clamp(5 - u, 0, 1);
      const x = 60 + i * 76, y = 300 - u * 13;
      g.beginPath(); g.ellipse(x, y, 4, 7, 0, 0, 7); g.fill();
      g.globalAlpha *= .25; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  }
  if (kepala) {
    const k = kepala, u = k.t / k.L, q = 480; g.fillStyle = '#120703';
    Way.isi(g, [[q - 210, 402], [q - 180, 320], [q - 60, 284], [q + 60, 284], [q + 180, 320], [q + 210, 402]]);
    g.beginPath(); g.ellipse(q, 222, 58, 74, 0, 0, 7); g.fill();
    Way.isi(g, [[q - 62, 208], [q - 56, 146], [q, 130], [q + 56, 146], [q + 62, 208]]);
    if (u > .22) {
      const a = clamp((u - .22) / .55, 0, 1), y = lerp(300, 118, a), x = q + lerp(80, 128, a);
      g.lineWidth = 26; g.strokeStyle = '#120703'; g.lineCap = 'round';
      g.beginPath(); g.moveTo(q + 150, 400); g.quadraticCurveTo(q + 215, 300, x, y + 66 + a * 16); g.stroke();
      muka(x, y, 40 + a * 10, 1);
    }
  }

  /* cincin getar cempala / kayon, percikan bara, asap luput, dan label ketukan */
  if (pulsa.length) {
    g.save();
    for (let i = pulsa.length - 1; i >= 0; i--) {
      const p = pulsa[i]; p.t += vdt;
      if (p.t >= p.L) { pulsa.splice(i, 1); continue; }
      const u = p.t / p.L, ease = 1 - (1 - u) * (1 - u), r = 10 + p.r * ease;
      g.globalAlpha = (1 - u) * (p.jenis === 'tepat' ? .64 : p.jenis === 'nyaris' ? .52 : .55);
      g.strokeStyle = p.col;
      g.lineWidth = (p.jenis === 'tepat' ? 3.2 : 2.3) * (1 - u) + .7;
      if (p.jenis === 'luput') g.setLineDash([7, 5]);
      else if (p.jenis === 'nyaris') g.setLineDash([12, 4]);
      else g.setLineDash([]);
      g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.stroke();
    }
    g.setLineDash([]);
    g.restore();
  }
  if (partikel.length) {
    g.save();
    for (let i = partikel.length - 1; i >= 0; i--) {
      const p = partikel[i]; p.t += vdt;
      if (p.t >= p.L) { partikel.splice(i, 1); continue; }
      const u = p.t / p.L;
      p.x += p.vx * vdt; p.y += p.vy * vdt;
      if (p.jenis === 'asap') {
        p.vx *= Math.pow(.35, vdt); p.r += vdt * 9;
        g.globalAlpha = (1 - u) * .42;
        g.fillStyle = p.col;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
      } else if (p.jenis === 'retak') {
        p.vy += 45 * vdt;
        g.globalAlpha = (1 - u) * .9;
        g.strokeStyle = p.col; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .04, p.y - p.vy * .04); g.stroke();
      } else {
        p.vy += 24 * vdt;
        g.globalAlpha = (1 - u) * .9;
        g.fillStyle = p.col;
        g.beginPath(); g.arc(p.x, p.y, p.r * (1 - u * .35), 0, 7); g.fill();
        if (Math.hypot(p.vx, p.vy) > 35) {
          g.globalAlpha = (1 - u) * .45;
          g.strokeStyle = p.col; g.lineWidth = p.r * .65;
          g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); g.stroke();
        }
      }
    }
    g.restore();
  }
  if (nilaiFX.length) {
    g.save();
    g.textAlign = 'center';
    for (let i = nilaiFX.length - 1; i >= 0; i--) {
      const n = nilaiFX[i]; n.t += vdt;
      if (n.t >= n.L) { nilaiFX.splice(i, 1); continue; }
      const u = n.t / n.L, ease = 1 - Math.pow(1 - Math.min(1, u * 4.5), 3);
      const al = u < .18 ? ease : clamp((1 - u) / .82, 0, 1);
      const scN = n.gaya === 'tepat' ? lerp(1.16, 1, ease) : 1;
      const yN = n.y - u * 22;
      g.save();
      g.translate(n.x, yN); g.scale(scN, scN);
      g.globalAlpha = al * .95;
      g.font = (n.gaya === 'tepat' ? '700 18px' : '700 16px') + ' Georgia,serif';
      g.lineWidth = 3.5; g.strokeStyle = 'rgba(13,6,4,.88)';
      g.strokeText(n.teks, 0, 0);
      g.fillStyle = n.gaya === 'tepat' ? '#ffe69e' : n.gaya === 'nyaris' ? '#bed4e8' : '#ff8466';
      g.fillText(n.teks, 0, 0);
      g.restore();
    }
    g.restore();
  }

  /* asap kemenyan tipis, sulur asap minyak blencong (< 1.2 Hz), & percik jelaga blencong */
  if (res < 2 && opt.q !== 'ringan') {
    g.save();
    const kAsap = clamp(.05 + th * .018, .05, .14);
    for (const a of asap) {
      const u = ((wkt * .14 * a.s + a.ph) % 1), x = a.x + Math.sin(wkt * .6 + a.ph * 4) * 26 * ayun, y = lerp(110, 16, u);
      g.globalAlpha = Math.sin(u * Math.PI) * kAsap;
      g.fillStyle = th > 2.4 ? '#220b05' : '#6e3b17';
      g.beginPath(); g.ellipse(x, y, a.r * (.7 + u * .7), a.r * .38, .2, 0, 7); g.fill();
    }
    /* kepulan tipis asap minyak blencong & dupa naik melengkung lembut */
    g.lineCap = 'round';
    for (const m of asapMinyak) {
      const u = ((wkt * .18 * m.s + m.ph) % 1);
      const al = Math.sin(u * Math.PI) * (m.sisi ? .085 : .11) * clamp(.35 + L * .65, .3, 1);
      if (al < .008) continue;
      const y0 = m.sisi ? lerp(LT - 14, 150, u) : lerp(56, 10, u);
      const len = m.sisi ? 54 : 30;
      const dx1 = Math.sin(wkt * .82 + m.ph * 3) * m.amp * ayun;
      const dx2 = Math.cos(wkt * .64 + m.ph * 2.1) * m.amp * .75 * ayun;
      g.globalAlpha = al;
      g.strokeStyle = m.sisi ? 'rgba(220,178,118,.75)' : (baraMerah > .45 ? 'rgba(72,22,12,.85)' : 'rgba(130,78,34,.7)');
      g.lineWidth = m.sisi ? 3.2 + u * 5 : 2.2 + u * 3.5;
      g.beginPath();
      g.moveTo(m.x + dx1 * .25, y0 + len * .45);
      g.quadraticCurveTo(m.x + dx1, y0, m.x + dx2, y0 - len * .55);
      g.stroke();
    }
    g.restore();
  }
  if (baraKelir.length && L > .05) {
    g.save();
    const jml = opt.q === 'ringan' || res === 2 ? 10 : res === 1 ? 18 : baraKelir.length;
    const gerak = lerp(1, .015, baraBeku);
    const eR = Math.round(lerp(255, 242, baraMerah)), eG = Math.round(lerp(206, 108, baraMerah)), eB = Math.round(lerp(116, 62, baraMerah));
    for (let i = 0; i < jml; i++) {
      const p = baraKelir[i];
      p.x += (p.vx + Math.sin(wkt * 1.1 + p.ph) * (p.jelaga ? 7 : 5)) * ldt * gerak;
      p.y += p.vy * ldt * gerak;
      if (p.jelaga) {
        if (p.y < 18 || p.y > 180 || p.x < 290 || p.x > 670) { p.x = 480 + R(-70, 70); p.y = R(26, 68); }
      } else if (p.y < 18) {
        p.y = LT - R(2, 16);
        p.x = p.kiri ? R(24, 210) : R(750, 936);
      }
      const kelip = .62 + .38 * Math.sin(wkt * (p.jelaga ? 2.1 : 1.7) + p.ph);
      const aB = (p.jelaga ? .52 : .64) * L * kelip * (1 - baraBeku * .18);
      if (p.jelaga && i % 3 === 0) {
        g.globalAlpha = aB * .55; g.fillStyle = '#240d05';
        g.beginPath(); g.arc(p.x, p.y, p.r * 1.1, 0, 7); g.fill();
      } else {
        g.globalAlpha = aB * .28; g.fillStyle = `rgb(${eR},${eG},${eB})`;
        g.beginPath(); g.arc(p.x, p.y, p.r * 2.5, 0, 7); g.fill();
        g.globalAlpha = aB; g.fillStyle = baraBeku > .5 ? `rgb(${eR},${Math.max(80, eG - 22)},${eB})` : '#fff0c4';
        g.beginPath(); g.arc(p.x, p.y, p.r * .85, 0, 7); g.fill();
      }
    }
    g.restore();
  }
  if (G && S && !kepala) {
    const sulur = clamp((G.resah - 45) / 55 + G.noda * .2 + (S.rasuk ? .38 : 0), 0, 1);
    sulurKelam(g, sulur);
  }
  /* siluet tangan dalang & cempala dengan pegas orde-2 teredam + napas dalang */
  cemp.t = Math.max(0, cemp.t - hdt * 5.2);
  if (vdt > 0) {
    const kC = 235, dC = 25, cd = Math.min(vdt, .05);
    cemp.va += (-cemp.a * kC - cemp.va * dC) * cd; cemp.a = clamp(cemp.a + cemp.va * cd, -.52, .24);
    cemp.vx += (-cemp.x * kC - cemp.vx * dC) * cd; cemp.x = clamp(cemp.x + cemp.vx * cd, -14, 16);
    cemp.vy += (-cemp.y * kC - cemp.vy * dC) * cd; cemp.y = clamp(cemp.y + cemp.vy * cd, -14, 14);
  }
  if (S && !kepala && S.mode !== 'akhir') {
    const rScale = opt.soft ? .52 : 1;
    const rec = Math.abs(cemp.a) * 2.2 + Math.sin(cemp.t * Math.PI) * cemp.kuat * .35 * rScale;
    const gtr = opt.shake ? 1 : .35;
    const napC = Math.sin(wkt * (1.3 + th * .24)) * 1.8 * rScale * gtr;
    const rasukTarik = S.rasuk && opt.shake ? Math.sin(wkt * 7.5) * .065 : 0;
    const cx0 = VX + (VX ? 36 : 52), cy0 = HH + 6;
    g.save();
    g.globalAlpha = clamp(.44 + rec * .28, .4, .78) * clamp(.35 + L * .65, .3, 1);
    g.translate(cx0 + cemp.x * gtr, cy0 + cemp.y * gtr + napC + (S.rasuk ? -4 : 0));
    g.rotate(.08 + cemp.a + rasukTarik + Math.cos(wkt * 1.2) * .012 * rScale * gtr);
    const sc = VX ? .62 : .72;
    g.scale(sc, sc);
    g.drawImage(Way.cempala(), -36, -108);
    g.restore();
    if (cemp.t > .55 && cemp.jenis === '*' && !opt.soft) {
      g.save();
      g.globalAlpha = (cemp.t - .55) * .9;
      g.strokeStyle = '#ffda88'; g.lineWidth = 1.6;
      g.beginPath(); g.arc(cx0 + (VX ? 46 : 56), LT - 4, (1 - cemp.t) * 28 + 6, 0, 7); g.stroke();
      g.restore();
    }
  }

  /* nyala blencong, gelap, sapuan merah-jingga jelaga, dan tepi kelir saat luput */
  if (baraMerah > .04 && L > .05) {
    const ba = baraMerah * (opt.soft ? .06 : .12) * (.9 + .1 * Math.sin(wkt * 2.4));
    g.save();
    g.globalAlpha = ba * L;
    g.fillStyle = '#7e1a0c';
    g.fillRect(0, 0, W, HH);
    g.restore();
  }
  const gl = clamp(.86 - L * .86 + redup * .6, 0, .97);
  if (gl > .01) { g.globalAlpha = gl; g.fillStyle = '#080302'; g.fillRect(0, 0, W, HH); g.globalAlpha = 1; }
  /* bingkai teduh pinggir yang bernapas lambat (< 0.4 Hz) dan menyempit saat minyak menipis atau resah naik */
  const vigNapas = opt.shake && !opt.soft ? Math.sin(wkt * (1.2 + th * .32)) * (.018 + (G ? G.resah / 2600 : 0)) : 0;
  const vig = clamp((1 - L) * .45 + (G ? G.resah / 260 : .05) + vigNapas, .08, .68);
  const vg = g.createRadialGradient(480 + swX * .5, 165, 190, 480, 195, 560);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, `rgba(8,3,2,${vig.toFixed(3)})`);
  g.fillStyle = vg; g.fillRect(0, 0, W, HH);

  if (salahT > .01) {
    const sg = g.createRadialGradient(480, 195, 220, 480, 195, 530);
    sg.addColorStop(0, 'rgba(0,0,0,0)');
    sg.addColorStop(1, `rgba(115,20,10,${(salahT * .55).toFixed(3)})`);
    g.fillStyle = sg; g.fillRect(0, 0, W, HH);
  }

  if (S && S.sobek) {
    S.sobek += ldt * .6; g.fillStyle = '#020101'; const h = Math.min(1, S.sobek) * 350;
    g.beginPath(); g.moveTo(480, LT);
    for (let i = 0; i <= 8; i++) g.lineTo(480 - (1 - i / 8) * 95 * Math.min(1, S.sobek) + (i % 2) * 9, LT - h * i / 8);
    for (let i = 8; i >= 0; i--) g.lineTo(480 + (1 - i / 8) * 95 * Math.min(1, S.sobek) - (i % 2) * 7, LT - h * i / 8);
    g.fill();
  }
  const ap = .8 + .2 * L + napApi * .08, fy = 26;
  g.fillStyle = '#2b1a0a'; Way.isi(g, [[440, 8], [448, 24], [480, 32], [512, 24], [520, 8], [500, 4], [460, 4]]);
  /* kilau kuningan tipis di bibir wadah blencong */
  if (L > .05) {
    g.strokeStyle = `rgba(246,196,104,${(.32 * L).toFixed(3)})`; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(454, 24); g.quadraticCurveTo(480, 31, 506, 24); g.stroke();
  }
  if (L > .02) {
    /* halo hangat bernapas tepat di sekeliling nyala sumbu minyak blencong */
    g.save();
    g.globalCompositeOperation = 'lighter';
    const fHalo = g.createRadialGradient(480 + swX * .2, fy + 10, 4, 480 + swX * .25, fy + 16, 46 + napApi * 14);
    fHalo.addColorStop(0, `rgba(255,${Math.round(lerp(222, 134, baraMerah))},${Math.round(lerp(128, 66, baraMerah))},${(.42 * L).toFixed(3)})`);
    fHalo.addColorStop(.55, `rgba(${Math.round(lerp(245, 198, baraMerah))},${Math.round(lerp(150, 58, baraMerah))},36,${(.16 * L).toFixed(3)})`);
    fHalo.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fHalo; g.beginPath(); g.arc(480 + swX * .25, fy + 14, 60, 0, 7); g.fill();
    g.restore();
    g.globalAlpha = L;
    g.fillStyle = `rgb(${Math.round(lerp(255, 230, baraMerah))},${Math.round(lerp(206, 94, baraMerah))},${Math.round(lerp(107, 48, baraMerah))})`;
    g.beginPath(); g.moveTo(470, fy); g.quadraticCurveTo(468, fy + 14, 480 + swX * .32, fy + 12 + 24 * ap * L); g.quadraticCurveTo(492, fy + 14, 490, fy); g.fill();
    g.fillStyle = `rgb(255,${Math.round(lerp(244, 198, baraMerah))},${Math.round(lerp(208, 148, baraMerah))})`;
    g.beginPath(); g.ellipse(480 + swX * .12, fy + 6, 5.2, 8.5 * L, 0, 0, 7); g.fill();
    g.fillStyle = '#fffaf0';
    g.beginPath(); g.arc(480 + swX * .08, fy + 4, 2.2 * L, 0, 7); g.fill();
    g.globalAlpha = 1;
  }
  if (S && S.mode === 'main') {
    const kc = g.canvas.clientWidth < 700;
    g.font = kc ? (VX ? '22px' : '30px') + ' Georgia,serif' : '15px Georgia,serif';
    g.textAlign = 'center';
    for (let k = 0; k < 4; k++) {
      const adaL = G.dif === 0 && S.liar.some(l => l.k === k);
      g.fillStyle = adaL ? '#ff7d5c' : '#e9d5a0'; g.globalAlpha = adaL ? 1 : .65;
      g.fillText(k + 1, SLOT[k], HH - (kc ? 3 : 8));
    }
    g.globalAlpha = 1;
  }
  if (wajah) {
    const u = clamp(wajah.t / .34, 0, 1), e = u * u, q = opt.soft ? 0 : wajah.t < .2 ? 0 : wajah.t < .32 ? 1 : 2;
    g.globalAlpha = 1; g.fillStyle = 'rgba(8,2,1,' + (.3 + .5 * u * wajah.k) + ')'; g.fillRect(0, 0, W, HH);
    tekanKain(g, 480 + (q === 2 && opt.shake ? Math.sin(wajah.t * 31) * 3 : 0), 196, opt.soft ? .6 + e * .2 : .5 + e * .62 + wajah.t * .09, q, opt.soft ? .85 : 1);
  }
  if (hasFX) g.restore();
}
/* muka besar digambar terpisah supaya lubang mata tidak melubangi kelir */
let MK = null;
function muka(x, y, r, a) {
  if (!MK) MK = Way.cvs(480, 480);
  const m = MK.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, 480, 480);
  Way.muka(m, 240, 200, 100); cx.globalAlpha = a; const q = r / 100; cx.drawImage(MK, x - 240 * q, y - 200 * q, 480 * q, 480 * q); cx.globalAlpha = 1;
}

/* wajah yang menekan kain dari sisi mereka: hanya lekuk, terang di dahi dan hidung, cekung di mata dan mulut */
const KN = [];
function kain(m) {
  if (KN[m]) return KN[m];
  const c = Way.cvs(380, 440), g = c.getContext('2d'), x = 190, y = 185, TR = '255,216,142', GL = '26,8,3';
  const bl = (X, Y, a, b, w, k, r = 0) => { g.save(); g.translate(X, Y); g.rotate(r); g.scale(a, b); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${w},${k})`); q.addColorStop(.55, `rgba(${w},${k * .62})`); q.addColorStop(1, `rgba(${w},0)`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  bl(x + 8, y + 26, 178, 214, GL, .92); bl(x, y - 4, 112, 150 + m * 16, '196,120,54', 1); bl(x, y - 4, 96, 138 + m * 16, '206,132,62', .9);
  /* lipatan yang tertarik ke arah wajah */
  g.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + .1, n = Math.sin(i * 5.1), r1 = 104 + n * 10, r2 = 168 + n * 22, k = i % 2; g.strokeStyle = `rgba(${k ? TR : GL},${k ? .1 : .2})`; g.lineWidth = k ? 9 : 13; g.beginPath(); g.moveTo(x + Math.cos(a) * r1 * .9, y + Math.sin(a) * r1 * 1.2); g.quadraticCurveTo(x + Math.cos(a + .1) * 140, y + Math.sin(a + .1) * 160, x + Math.cos(a) * r2 * 1.05, y + Math.sin(a) * r2 * 1.25); g.stroke(); }
  bl(x - 8, y - 92, 74, 44, TR, .55); bl(x - 46, y - 56, 44, 17, TR, .95, .12); bl(x + 44, y - 60, 42, 15, TR, .85, -.2);
  for (let i = 0; i < 2; i++) { bl(x - 43, y - 20, 36, 31, GL, .98); bl(x + 45, y - 25, 33, 34, GL, .98); }
  bl(x - 1, y - 8, 12, 56, TR, .85); bl(x - 3, y + 33, 21, 14, TR, 1); bl(x + 2, y + 51, 25, 9, GL, .8); bl(x - 64, y + 30, 30, 21, TR, .75, .5); bl(x + 62, y + 24, 28, 19, TR, .62, -.5); bl(x - 56, y + 74, 20, 36, GL, .5, .2); bl(x + 58, y + 72, 20, 36, GL, .55, -.2);
  bl(x + 2, y + 68, 38, 8, TR, .6); for (let i = 0; i < 2; i++) bl(x + 3, y + 84 + m * 16, 37 - m * 3, 9 + m * 21, GL, .99, .04); bl(x, y + 116 + m * 34, 38, 17, TR, .8);
  if (m) { g.strokeStyle = `rgba(${TR},.16)`; g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * 11, y + 72); g.quadraticCurveTo(x + i * 7, y + 84 + m * 16, x + i * 10, y + 98 + m * 34); g.stroke(); } }
  for (const q of [-1, 1]) {
    const X = x + q * 136, Y = y + 158, jr = [[-25, -58, 9], [-9, -76, 10], [9, -73, 10], [25, -52, 9]]; bl(X, Y - 10, 66, 96, GL, .85);
    const h = Way.cvs(160, 200), k = h.getContext('2d'); k.translate(80, 130); k.lineCap = 'round'; k.lineJoin = 'round';
    for (const [w, dx, warna] of [[1.25, 3, 'rgba(26,8,3,.8)'], [1, 0, '#a5642c'], [.5, -2, '#dba05a']]) {
      k.strokeStyle = k.fillStyle = warna; k.beginPath(); k.ellipse(dx, 6, 27 * w, 32 * w, 0, 0, 7); k.fill();
      for (const [a, b, l] of jr) { k.lineWidth = l * w * 1.25; k.beginPath(); k.moveTo(a * .72 + dx, -8); k.quadraticCurveTo(a * .95 + dx, b * .55, a * 1.12 + dx, b); k.stroke(); }
      k.lineWidth = 12 * w; k.beginPath(); k.moveTo(-q * 18 + dx, 14); k.quadraticCurveTo(-q * 38 + dx, 0, -q * 42 + dx, -22); k.stroke();
    }
    try { g.filter = 'blur(2.4px)'; } catch (e) { }
    g.globalAlpha = .82; g.drawImage(h, X - 80, Y - 130); g.globalAlpha = 1;
    try { g.filter = 'none'; } catch (e) { }
  }
  return KN[m] = c;
}
function tekanKain(g, x, y, s, m, a) { g.globalAlpha = a; g.drawImage(kain(m), x - 190 * s, y - 200 * s, 380 * s, 440 * s); g.globalAlpha = 1; }

/* satu gambar untuk tiap akhir, dihitung sekali */
let TBL = null, TBK = '';
function tablo(g) {
  const id = H.hasil, X = VX ? 480 : 672, k = id + VX;
  if (TBK !== k) {
    TBK = k; const c = TBL = Way.cvs(W, HH), q = c.getContext('2d');
    const gelap = a => { q.globalAlpha = a; q.fillStyle = '#080302'; q.fillRect(0, 0, W, HH); q.globalAlpha = 1; };
    const orang = (t, x, y, s, a) => { q.globalAlpha = a; q.drawImage(KP[t], x - 75 * s, y - 190 * s, 150 * s, 230 * s); q.globalAlpha = 1; };
    const api = (x, y, s, a = 1) => { for (const [r, z] of [[26, .16], [12, .3]]) { q.globalAlpha = z * a; q.fillStyle = '#ffce6b'; q.beginPath(); q.arc(x, y, r * s, 0, 7); q.fill(); } q.globalAlpha = a; q.fillStyle = '#fff0c4'; q.beginPath(); q.ellipse(x, y, 2.6 * s, 5 * s, 0, 0, 7); q.fill(); q.globalAlpha = 1; };
    q.drawImage(LK, 0, 0);
    if (id === 'pulang') { gelap(.72); q.fillStyle = '#4a2812'; q.beginPath(); q.moveTo(0, LT); q.quadraticCurveTo(X - 200, 170, X + 60, 196); q.quadraticCurveTo(X + 230, 214, W, 150); q.lineTo(W, LT); q.fill(); for (let i = 0; i < 17; i++) { const u = i / 16, x = lerp(X - 215, X + 175, u), y = lerp(330, 176, Math.pow(u, .7)), s = lerp(1.15, .3, u); orang(i % 4, x + 11 * s, y + 24 * s, .3 * s, .95); api(x, y, s); } orang(3, X - 96, LT + 20, .9, 1); api(X - 158, 300, 1.7); }
    else if (id === 'tancep') { gelap(.34); q.drawImage(Way.kayon(), X - 122, LT - 340, 220, 346); Way.gambar(q, 'murka', { x: X + 40, y: LT + 8, s: .7, hadap: -1, miring: -1.42, a1: .3, b1: .2, a2: 2.4, b2: 2.2 }); for (let i = 0; i < 6; i++) { q.fillStyle = '#1b0d0688'; q.beginPath(); q.ellipse(X - 210 + i * 84, LT + 15, 26, 5, 0, 0, 7); q.fill(); } }
    else if (id === 'pengganti') { for (let i = 0; i < 9; i++) orang(5, X - 260 + i * 66, LT - 6, .5, .5); gelap(.2); orang(0, X, LT + 26, 1.35, 1); q.strokeStyle = '#120703'; q.lineCap = 'round'; for (const n of [-1, 1]) { q.lineWidth = 20; q.beginPath(); q.moveTo(X + n * 62, 330); q.quadraticCurveTo(X + n * 150, 320, X + n * 132, 210); q.stroke(); q.drawImage(TG, X + n * 132 - 34, 132, 68, 98); q.lineWidth = 2; q.beginPath(); q.moveTo(X + n * 132, 206); q.lineTo(X + n * 112, 0); q.stroke(); } }
    else if (id === 'robek') {
      gelap(.3); q.fillStyle = '#020101'; const L = [], N = 14;
      for (let i = 0; i <= N; i++) { const u = i / N, w = 74 * Math.pow(u, .75) * (1 - .35 * u * u) + (i % 2) * 5 * u, m = Math.sin(u * 4.2) * 16; L.push([X + m - w * (1 + .2 * Math.sin(i * 2.7)), X + m + w * (1 + .2 * Math.sin(i * 3.9 + 1)), 26 + u * (LT - 26)]); }
      q.beginPath(); L.forEach((l, i) => i ? q.lineTo(l[0], l[2]) : q.moveTo(l[0], l[2])); L.slice().reverse().forEach(l => q.lineTo(l[1], l[2])); q.fill();
      q.lineWidth = 3; for (const n of [0, 1]) { q.strokeStyle = n ? '#7a3f16' : '#ffd896'; q.beginPath(); L.forEach((l, i) => i ? q.lineTo(l[n], l[2]) : q.moveTo(l[n], l[2])); q.stroke(); }
      for (let i = 0; i < 11; i++) { const y = 128 + i * 21, x = X + Math.sin(y / 346 * 4.2) * 14 + Math.sin(i * 8.3) * (y - 60) * .15, r = 2 + i * .26; for (const n of [-1, 1]) { q.fillStyle = '#e8d9b4'; q.beginPath(); q.ellipse(x + n * (6 + i * .55), y + n, r * 1.25, r, 0, 0, 7); q.fill(); q.fillStyle = '#000'; q.beginPath(); q.arc(x + n * (6 + i * .55), y + n, r * .4, 0, 7); q.fill(); } }
      for (const [x, y, r] of [[-86, 250, 1.1], [100, 292, -1.2], [-66, 330, .8]]) { q.save(); q.translate(X + x, y); q.rotate(r); q.drawImage(TG, -36, -58, 72, 104); q.restore(); }
    }
    else if (id === 'padam') { gelap(.93); tekanKain(q, X, 214, .84, 1, .3); q.fillStyle = '#d2502a'; q.beginPath(); q.arc(480, 28, 3, 0, 7); q.fill(); for (let i = 0; i < 16; i++) { const x = X - 270 + i * 37, y = 330 + Math.sin(i * 5) * 18; q.fillStyle = '#c9b48a55'; q.beginPath(); q.arc(x - 4, y, 1.6, 0, 7); q.arc(x + 5, y, 1.6, 0, 7); q.fill(); } }
    else if (id === 'digerakkan') { for (let i = 0; i < 8; i++) orang(5, X - 262 + i * 76, LT + 4, .56, .6); gelap(.12); Way.gambar(q, 'jaka', { x: X, y: LT - 4, s: 1.06, hadap: 1, miring: .05, a1: -.7, b1: -1.2, a2: -2.3, b2: -1.8, tatap: 1 }); }
    else { for (let i = 0; i < 9; i++) orang(4, X - 280 + i * 70, LT - 50, .62, .5); for (let i = 0; i < 7; i++) { q.globalAlpha = .9; const x = X - 250 + i * 84; q.drawImage(KP[5], 0, 0, 150, 196, x - 60, 86 + (i * 37 % 40), 120, 157); q.drawImage(KP[5], 0, 196, 150, 30, x - 60, 242 + (i * 37 % 40), 120, 160); } q.globalAlpha = 1; gelap(.3); }
  }
  g.drawImage(TBL, 0, 0); g.globalAlpha = .06 + .05 * Math.sin(wkt * 2.1); g.fillStyle = '#080302'; g.fillRect(0, 0, W, HH); g.globalAlpha = 1;
}

/* di PC lemah penonton digambar kecil dan disegarkan tiap tiga bingkai */
let PL = null, pn = 0, gn = 0;
function lapisPenonton(g, th, ldt) {
  if (!res && opt.q !== 'ringan') return penonton(g, th, ldt);
  if (!PL) PL = Way.cvs(W / 2, HH / 2);
  if (pn++ % 3 === 0) {
    const m = PL.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, W / 2, HH / 2);
    m.setTransform(.5, 0, 0, .5, 0, 0); penonton(m, th, ldt * 3);
  }
  g.drawImage(PL, 0, 0, W, HH);
}

/* ---------- AI kerasukan adaptif & panduan diegetik 30 detik ---------- */
function sisipSemu() {
  for (let off = 1; off <= 2; off++) {
    const targetLi = S.li + off;
    if (targetLi <= 0 || targetLi >= S.L.length) continue;
    const baris = S.L[targetLi];
    if (!baris || baris.ev.some(e => e.semu)) continue;
    const pakai = new Set(baris.ev.map(e => e.b));
    const calon = [];
    for (let bs = 1; bs <= 8; bs++) {
      if (pakai.has(bs) || pakai.has(bs - 1) || pakai.has(bs + 1)) continue;
      if (bs === 1 && S.L[targetLi - 1] && S.L[targetLi - 1].ev.some(x => x.b === 8)) continue;
      if (bs === 8 && S.L[targetLi + 1] && S.L[targetLi + 1].ev.some(x => x.b === 1)) continue;
      const tSlot = (targetLi * 8 + bs - 1) * S.T;
      if (tSlot > S.t + S.T * 2.1) calon.push([bs, tSlot]);
    }
    if (!calon.length) continue;
    const [bs, tSlot] = pick(calon);
    const tk = TOKOH[LAKON[G.ad].main];
    const dSemu = (LAKON[G.ad].b === 2 && tk.tabu) ? tk.tabu : pick(['<', '>', '^', 'v']);
    const e = { b: bs, d: dSemu, w: pick(SEMU_KATA), f: true, semu: true, st: 0, j: targetLi, t: tSlot };
    baris.ev.push(e); baris.ev.sort((a, b) => a.b - b.b);
    baris.pot.push(' ', e);
    S.ev.push(e); S.ev.sort((a, b) => a.t - b.t);
    if (off === 1) isiBaris($('#lirik2'), baris);
    const pn = pick([-.65, .65]);
    if (!Snd.rekam('bisik_semu', null, .72, { pan: pn })) Snd.voice('sstt', 76, null, { whisper: true, breath: 1.15, step: .25, g: .34 });
    Snd.noise({ f: 680, f2: 310, q: 2.4, a: .12, d: 1.1, g: .2, pan: pn });
    cue(off === 1 ? 'bisikan sumbang menyusup ke baris berikut — jangan ikuti' : 'bisikan sumbang menanti di baris depan — jangan ikuti', 3.1);
    return true;
  }
  return false;
}

function ujiAdaptif() {
  if (!S || S.mode !== 'main' || S.pilih || S.rasuk || kepala) return;
  S.ujiCD = Math.max(0, (S.ujiCD || 0) - dt);
  S.bayangBisik = Math.max(0, (S.bayangBisik || 0) - dt);
  if (S.ujiCD > 0 || G.ad < 1 || G.ad >= 8) return;
  const batasUrut = G.ad < 3 ? 7 : 5;
  const bolehKetat = G.dif > 0 || hasMut('mutKelam') || hasMut('mutSatu') || !!G.harian;
  if (bolehKetat && (S.urut || 0) >= batasUrut && !S.liar.length) {
    S.semuMode = (S.semuMode || 0) ^ 1;
    if (S.semuMode && sisipSemu()) {
      S.ujiCD = 13; S.bayangBisik = 2.4;
      return;
    }
    S.bayangBisik = 2.8; redup = Math.max(redup, .2); S.ujiCD = 11;
    const pn2 = pick([-.7, .7]);
    Snd.noise({ f: 520, f2: 240, q: 2.1, a: .18, d: 1.4, g: .26, pan: pn2 });
    if (!Snd.rekam('bisik_tepi', null, .72, { pan: pn2 })) Snd.voice('hhh', 68, null, { whisper: true, breath: 1.1, step: .35, g: .26 });
    cue(pick(BISIK_ADAPTIF.streak), 3);
    return;
  }
  if ((S.ragu || 0) >= 3.2) {
    S.ragu = 1.1; S.ujiCD = 10;
    condong = clamp(condong + .16, 0, 1);
    Snd.noise({ f: 430, f2: 200, q: 1.8, a: .15, d: 1.1, g: .22, pan: R(-.6, .6) });
    cue(pick(BISIK_ADAPTIF.ragu), 2.8);
  }
}

function langkahOb() {
  if (!OB || !OB.aktif || !S || S.mode !== 'main' || S.pilih || S.rasuk) return;
  OB.t += dt;
  if (OB.t >= 32) {
    OB.aktif = false; store.set('ob', true); setOb('');
    if ($('#minyak')) $('#minyak').classList.remove('sorot');
    return;
  }
  if (OB.tahap === 0) {
    setOb('Ketuk tepat di saron');
    if (OB.tepat >= 2 || OB.t >= 12) { OB.tahap = 1; OB.pantangT = 0; }
  } else if (OB.tahap === 1) {
    setOb('Patuhi pantangan tokoh');
    OB.pantangT += dt;
    if (OB.pantangT >= 6 || (OB.pantangT >= 3 && G.minyak < 88)) { OB.tahap = 2; }
  } else if (OB.tahap === 2) {
    if (OB.minyak) {
      OB.aktif = false; store.set('ob', true); setOb('');
      if ($('#minyak')) $('#minyak').classList.remove('sorot');
    } else {
      setOb('Isi minyak blencong');
      if ($('#minyak')) $('#minyak').classList.add('sorot');
    }
  }
}

/* ---------- putaran ---------- */
function main() {
  if (S.tahan > 0) {
    const prev = S.tahan;
    S.tahan = Math.max(0, S.tahan - dt);
    if (prev > .9 && S.tahan <= .9) { GM.tak(0, .18); cue('bersiap: 2...', .7); }
    else if (prev > .45 && S.tahan <= .45) { GM.tak(0, .24); cue('bersiap: 1...', .6); }
    if (S.tahan <= 0) sinkronJam();
    return;
  }
  const T = S.T;
  if (Snd.running) {
    if (S.ac0 === null || S.ac0 === undefined) S.ac0 = Snd.now() - S.t;
    const acT = Snd.now() - S.ac0;
    if (Math.abs(acT - S.t) > .25) { S.t += dt; S.ac0 = Snd.now() - S.t; }
    else { S.t += dt; S.t += (acT - S.t) * Math.min(1, dt * 14); }
  } else {
    S.ac0 = null;
    S.t += dt;
  }
  const b = S.t / T;
  const nb = Math.floor(b + .13 / T);
  while (S.by < nb) {
    S.by++;
    const delay = (Snd.running && S.ac0 !== null) ? Math.max(.002, (S.ac0 + S.by * T) - Snd.now()) : Math.max(0, S.by * T - S.t);
    bunyi(S.by, delay);
    if (S.by >= 0 && S.v && S.by % 4 === 2 && !S.pilih) pose(S.v, pick(['>', '<', '^', '*']), T * 1.2, 9);
  }
  if (S.pilih) { S.pilih.g -= dt; S.pilih.t -= dt; if (S.pilih.t <= 0) { show('#pilih', false); S.pilih = null; henti(); } return; }
  const li = Math.floor(b / 8);
  if (li !== S.li && b >= 0) {
    if (li >= S.L.length) {
      if (G.ad === 8 && G.dif) {
        if (S.ulang) return tamatNanti('senyap');
        S.ulang = 1; S.t -= 40 * T; S.by -= 40; bisu = 0; sinkronJam();
        for (const e of S.ev) if (e.baru) e.st = 0;
        return;
      }
      if (G.ad === 8) { S.t = S.t % (T * 8); S.by = Math.floor(S.t / T); sinkronJam(); mintaPilih(); }
      else selesaiAdegan();
      return;
    }
    lirik(li);
    const k = G.ad + ':' + li, f = KJ[k], j = JAWAB[k];
    f && f();
    if (j) aft((j[0] - 1) * T, () => balas(j[1], j[2]));
  } else if (b < 0 && S.li !== -1) lirik(-1);
  if (b < 0 && b > -3.9 && !S.pra) { S.pra = 1; isiBaris($('#lirik2'), S.L[0]); }
  if (b >= 0) {
    const k = Math.floor(b % 8);
    if (k !== S.kini) { const c = B.children; S.kini >= 0 && c[S.kini].classList.remove('kini'); c[k].classList.add('kini'); S.kini = k; }
  }
  const t = S.t - opt.geser / 1000, w = lebar(), w2 = Math.max(w, Math.min(w * 1.5, T * .48));
  /* sorot lingkar tipis pada bilah saron saat ketukan target mendekat */
  if (S.li >= 0 && S.L[S.li]) {
    for (const e of S.L[S.li].ev) {
      if (e.bl) e.bl.classList.toggle('dek', !e.st && !e.f && e.t > t && e.t - t < T * .85);
    }
  }
  for (const e of S.ev) {
    if (e.st || e.t > t - (e.f ? w : w2)) continue;
    if (e.baru) { e.st = 3; if (e.b === 4 || e.b === 6) cue('tusukan itu lewat. penonton mencondongkan badan'); continue; }
    if (e.f) {
      e.st = 3; G.tolak++; S.urut = (S.urut || 0) + 1; naik(e.semu ? -3 : -2.5); tandai(e);
      if (e.semu) cue('bisikan sumbang itu lewat tanpa kausentuh', 2.6);
    }
    else { e.st = 2; luput(e); if (!S || S.mode !== 'main') return; }
  }
  ujiAdaptif();
  langkahOb();
  if (S.rasuk) {
    const r = S.rasuk; r.t -= dt;
    $('#lirik').textContent = 'Wayangmu bergerak sendiri. Rebut: ketuk dhog!';
    $('#lirik2').textContent = '● '.repeat(r.n) + '○ '.repeat(Math.max(0, r.butuh - r.n));
    if (Math.random() < dt * 4) {
      const dr = pick(['>', '<', '^', 'v']);
      pose(S.w, dr, .5, 7);
      hentakKelir(R(-20, 20), R(-14, 14), R(-.025, .025), .02);
      getar(16, { dur: 44, w: .32, s: .28 });
    }
    if (r.t <= 0) {
      S.rasuk = null; naik(8); G.noda++; hudUI(); lirik(S.li);
      if (G.noda >= batasNoda()) return tamatNanti('digerakkan');
      cue('sebagian tanganmu tidak kembali');
    }
  }
  /* bayangan liar */
  if (S.jl.length && S.t > S.jl[0] && !S.liar.length && !S.rasuk) {
    S.jl.shift(); const rndK = () => S.rng ? S.rng() : Math.random();
    let k; do k = rndK() * 4 | 0; while (k === S.lk || pukul[k] > 0); S.lk = k;
    let jn = [0, 1, 0, 2, 3, 1][(G.urut = (G.urut || 0) + 1) % 6]; if (G.ad === 1) jn = 0;
    const kelamMul = (hasMut('mutKelam') || (G.harian && G.harian.kutukId === 'kelam')) ? .84 : 1;
    const tokohMul = (G.harian && LAKON[G.ad].main === G.harian.tokoh) ? .92 : 1;
    S.liar.push({ k, jn, t: 0, L: Z().liar * T * (punya('menyan') ? 1.3 : 1) * (G.minyak < 38 ? .78 : 1) * kelamMul * tokohMul });
    const arah = k < 2 ? '◄ kiri' : '► kanan';
    if (G.dif < 2) cue(G.ad === 1 ? `satu wayang di ${arah} bergerak sendiri. ` + (document.body.classList.contains('jari') ? 'sentuh bayangannya untuk menancapkan kayon' : 'tancapkan kayon (1 sampai 4)') : `satu bayangan bukan milikmu (${arah})`, 3.4);
    else cue(`desis dari tepi kelir (${arah})`, 2.8);
    Snd.duck(.8);
    if (!Snd.rekam('napas_liar', null, .75, { pan: k < 2 ? -.6 : .6 })) Snd.voice('hhh', 70, null, { whisper: true, breath: .8, step: .5, g: .3 });
    getar(18, { dur: 52, w: .26, s: .16 });
  }
  for (const l of S.liar) {
    l.t += dt;
    if (l.t > l.L * .6 && !l.p) {
      l.p = 1; Snd.fx.creak(null);
      cue(`bayangan dari ${l.k < 2 ? 'kiri' : 'kanan'} mendekati wayangmu`);
      getar([18, 45, 18], { dur: 82, w: .36, s: .32 });
    }
    if (l.t >= l.L) {
      S.liar = []; naik(12); S.bersih = 0; redup = .6; diamP = Math.max(diamP, 1.5);
      Snd.fx.sting(opt.soft ? .3 : .9);
      noda('bayangan itu masuk ke wayangmu');
      if (!S || S.mode !== 'main') return;
    }
  }
  S.kunci = Math.max(0, S.kunci - dt); if (S.tgn > 0) S.tgn -= dt;
  G.minyak = Math.max(0, G.minyak - dt * Z().minyak * (punya('minyak') ? .72 : 1) * (hasMut('mutMinyak') ? 1.45 : 1));
  if (G.minyak > 72) naik(dt * .22); else if (G.minyak < 38) naik(-dt * .4);
  if (G.minyak < 25 && !S.wm) { S.wm = 1; cue('api blencong mengecil: tambah minyak'); }
  if (G.minyak > 40) S.wm = 0;
  if (G.minyak <= 0) return tamatNanti('padam');
  if (G.resah >= 100) return tamatNanti('robek');
  if (G.resah > 70 && !S.wr) { S.wr = 1; cue('kain kelir menonjol ke arahmu'); }
  if (G.resah < 55) S.wr = 0;
}

H.frame = () => {
  const lalu = fr; fr = performance.now(); sela = lerp(sela, Math.min(120, fr - lalu), .04); wkt += dt;
  const pl = mode === 'play' && G;
  if (pl) {
    now += dt; runJobs(); if (mode !== 'play') return;
    if (KT) { KT.a += dt; KT.t -= dt; if (KT.t <= 0) tutupKartu(); }
    else if (S && S.mode === 'main') main();
    else if (S && S.mode === 'pamit') {
      S.pt += dt;
      if (S.pt > 5 && (S.pt % 7) < dt) cue(document.body.classList.contains('jari') ? 'tancapkan kayon: sentuh kelir' : 'tancapkan kayon: 1 sampai 4, atau Spasi', 4);
    }
    if (mode !== 'play') return;
    if (kepala) {
      kepala.t += dt; const k = kepala;
      if (!k.b1 && k.t > 2.6) { k.b1 = 1; cue('itu bayangan kepalamu. yang di sebelahnya bukan'); if (!Snd.rekam('kepala_napas', null, .9)) Snd.voice('haaa', 58, null, { whisper: true, breath: 1.3, step: 1.1, g: .7 }); }
      if (!k.b2 && k.t > 6) {
        k.b2 = 1;
        const detak = () => { Snd.fx.heart(.6); getar([32, 85, 24], { dur: 76, w: .2, s: .48 }); };
        detak();
        aft(1, detak);
        aft(2, detak);
      }
      if (k.gagal ? !wajah : k.t > k.L) {
        const d = k.done; kepala = null; bisu = 0; diamP = 0;
        cue(k.gagal ? 'penonton puas melihatmu kaget' : 'ia turun lagi');
        if (!k.gagal) naik(-15);
        S.mode = 'antar'; aft(1.8, d);
      }
    }
    if (S) { for (const w of [S.w, S.v, ...S.sisi]) w && gerakkan(w); }
    if (wajah && (wajah.t += dt) > wajah.L) wajah = null;
    for (let i = 0; i < 4; i++) pukul[i] = Math.max(0, pukul[i] - dt);
    bisu = Math.max(0, bisu - dt); tawaT = Math.max(0, tawaT - dt); bersama = Math.max(0, bersama - dt); menatapT = Math.max(0, menatapT - dt);
    diamP = Math.max(0, diamP - dt); salahT = Math.max(0, salahT - dt * 1.35); condong = Math.max(0, condong - dt * .035);
    if (amb && S) {
      const th = tahap();
      amb.jangkrik.set(G.ad < 1 ? .46 : .09);
      amb.angin.set(.1);
      amb.takut.set(S.mode === 'diam' ? .1 : th > 3 ? (th - 3) * .06 : 0);
      amb.dengung.set(.04 + th * .035);
      amb.bisik.set(clamp((G.resah - 22) / 140 + G.noda * .06 + (S.rasuk ? .16 : 0) + (S.bayangBisik > 0 ? .12 : 0), 0, .38));
    }
    if (S && S.mode !== 'pamit' && S.mode !== 'akhir') {
      const sesak = !!(S.rasuk || S.tarik || S.mode === 'diam' || S.bayangBisik > 0 || bisu > 0 || kepala
        || (G.noda >= Math.max(1, batasNoda() - 1) && G.resah > 45)
        || (G.ad >= 7 && G.resah >= 56)
        || (S.liar.length && S.liar[0].t > S.liar[0].L * .5));
      aturRuang(sesak ? 'kelir' : 'pendopo', sesak ? .38 : .65);
    }
    if ((hT -= dt) < 0) { hT = .2; hudUI(); $('#hud').classList.toggle('terang', G.minyak > 72); }
  }
  if (!pl) $('#menu').classList.toggle('akhir', !$('#pEnd').hidden);
  redup = Math.max(0, redup - dt * .5);
  const kelamM = (hasMut('mutKelam') || (G && G.harian && G.harian.kutukId === 'kelam')) ? .78 : 1;
  const m = G && S ? (S.mode === 'akhir' && G.minyak <= 0 ? 0 : clamp(G.minyak / 45, .25, 1) * kelamM) : .9;
  const k = kepala ? (kepala.t < 1.5 ? .55 : .62) : 1;
  const goyL = opt.soft ? .008 : .02;
  lampu += (clamp(m * k + Math.sin(wkt * 2.1) * goyL + Math.sin(wkt * 4.3) * (goyL * .65), 0, 1) - lampu) * Math.min(1, dt * 4);
  /* paling lemah: gambar berselang satu bingkai, ketukan dan tombol tetap tiap bingkai */
  if (res < 2 || (gn ^= 1)) lukis(res === 2 ? dt * 2 : dt);
  if (opt.q === 'auto' && !GAME.henti && sela > 25 && res < 2) { res++; ukur(); sela = 5; }
};

function tempat() {
  const a = LAKON[G.ad];
  S.w.x = a.lawan ? VX ? 398 : 390 : 470; S.w.s = VX ? .8 : .94;
  if (S.v) { S.v.x = VX ? 562 : 575; S.v.s = S.w.s; }
  S.sisi.forEach((w, k) => { w.x = SLOT[k]; w.s = VX ? .5 : .6; });
}
function ukur() {
  if (opt.q === 'tinggi') res = 0;
  const k = opt.q === 'ringan' ? .5 : [1, .6, .42][res];
  const dt9 = document.body.classList.contains('jari') && innerWidth > innerHeight && innerHeight <= 560;
  const vp = dt9 || innerWidth <= innerHeight;
  document.body.classList.toggle('datar', dt9);
  if (sk === k && cx && vp === !!VX) return;
  sk = k; VX = vp ? 180 : 0; VW = vp ? 600 : W; SLOT = vp ? [222, 312, 648, 738] : [92, 232, 728, 868];
  if (S && S.w) tempat();
  const c = $('#cv'); c.width = VW * k; c.height = HH * k; cx = c.getContext('2d', { alpha: false });
}

/* ---------- kalibrasi ketukan interaktif di pengaturan ---------- */
const Kalib = (() => {
  let on = false, tmr = 0, blinkT = 0, t0 = 0, lastTap = 0, taps = [], host = null, dot = null, msg = null, btnStart = null, btnTap = null;
  const STEP = .75;
  function stop() {
    if (!on) return;
    on = false; clearInterval(tmr); clearTimeout(blinkT); tmr = blinkT = 0;
    if (dot) dot.classList.remove('nyala');
    if (btnStart) btnStart.textContent = 'Uji ketukan (4×)';
    if (btnTap) btnTap.disabled = true;
    if (mode === 'pause') Snd.suspend();
  }
  function denyut() {
    if (!on) return;
    t0 = performance.now();
    GM.kalib(0);
    if (dot) { dot.classList.add('nyala'); clearTimeout(blinkT); blinkT = setTimeout(() => dot && dot.classList.remove('nyala'), 130); }
  }
  function mulai() {
    if (on) { stop(); if (msg) msg.textContent = 'Uji ketukan dihentikan.'; return; }
    Snd.init(); Snd.setVol(opt.vol); Snd.resume(); AL.kalib();
    on = true; taps = []; lastTap = 0;
    if (btnStart) btnStart.textContent = 'Hentikan uji';
    if (btnTap) btnTap.disabled = false;
    if (msg) msg.textContent = 'Ikuti bunyi kayu: ketuk tombol atau Spasi 4 kali (0 dari 4).';
    denyut();
    tmr = setInterval(denyut, STEP * 1000);
  }
  function ketuk() {
    if (!on || !t0) return;
    const pNow = performance.now();
    if (lastTap && pNow - lastTap < 180) return;
    lastTap = pNow;
    let d = pNow - t0;
    if (d > STEP * 500) d -= STEP * 1000;
    taps.push(d); getar(12);
    if (taps.length < 4) {
      if (msg) msg.textContent = `Ketukan ${taps.length} dari 4 (${d > 0 ? '+' : ''}${Math.round(d)} ms)...`;
      return;
    }
    const s = taps.slice().sort((a, b) => a - b), med = (s[1] + s[2]) / 2;
    const hasil = clamp(Math.round(med / 10) * 10, -100, 250);
    opt.geser = hasil; store.set('opt', opt);
    if (host && host._in && host._in.geser) {
      host._in.geser.input.value = hasil;
      if (host._in.geser.val) host._in.geser.val.textContent = (hasil > 0 ? '+' : '') + hasil + ' ms';
    }
    stop();
    if (msg) msg.textContent = `Terpasang ${hasil > 0 ? '+' : ''}${hasil} ms dari 4 ketukan.`;
  }
  function pasang(el) {
    stop(); host = el;
    const box = document.createElement('div'); box.className = 'kal';
    const atas = document.createElement('div'); atas.className = 'kal-atas';
    dot = document.createElement('span'); dot.className = 'kal-titik';
    msg = document.createElement('span'); msg.className = 'kal-msg';
    msg.textContent = 'Uji jeda suara Bluetooth/pelantang: nyalakan denyut, lalu ketuk 4 kali mengikuti bunyi.';
    atas.append(dot, msg);
    const bar = document.createElement('div'); bar.className = 'kal-baris';
    btnStart = document.createElement('button'); btnStart.type = 'button'; btnStart.textContent = 'Uji ketukan (4×)'; btnStart.onclick = mulai;
    btnTap = document.createElement('button'); btnTap.type = 'button'; btnTap.textContent = 'Ketuk di sini'; btnTap.disabled = true; btnTap.addEventListener('pointerdown', e => { e.preventDefault(); ketuk(); }); btnTap.onclick = e => { if (e.detail === 0) ketuk(); };
    const btnNol = document.createElement('button'); btnNol.type = 'button'; btnNol.textContent = 'Nol (0 ms)';
    btnNol.onclick = () => {
      opt.geser = 0; store.set('opt', opt);
      if (host && host._in && host._in.geser) {
        host._in.geser.input.value = 0;
        if (host._in.geser.val) host._in.geser.val.textContent = '0 ms';
      }
      if (msg) msg.textContent = 'Geser ketukan dikembalikan ke 0 ms.';
    };
    bar.append(btnStart, btnTap, btnNol);
    box.append(atas, bar);
    el.append(box);
  }
  return { pasang, stop, ketuk, get aktif() { return on; } };
})();

H.setExtra = Kalib.pasang;
H.setClose = Kalib.stop;
H.kalibKey = code => { if (!Kalib.aktif) return false; if (code === 'Space' || code === 'Enter') { Kalib.ketuk(); return true; } return false; };

/* ---------- arsip / catatan lakon saat jeda ---------- */
H.arsipExtra = () => {
  if (!G) return '';
  const a = LAKON[G.ad], tk = TOKOH[a.main];
  const pTamb = G.tm && G.tm[G.ad] ? `<br><i>${aman(TAMBAH[G.ad][2])}</i>` : '';
  const bk = G.bk.length ? `<br>Bekal dibawa: <b>${G.bk.map(k => aman(BEKAL_NAMA[k] || k)).join(', ')}</b>.` : '';
  const mutList = MUT_KEYS.filter(k => G.mut && G.mut[k]).map(k => MUT_INFO[k][0]);
  const modKet = G.harian
    ? `<br>Lakon Harian <b>#${aman(G.harian.kode)}</b> — ${aman(G.harian.kutukNama)}: <i>${aman(G.harian.kutukDesc)}</i>`
    : (mutList.length ? `<br>Mode tantangan: <b>${aman(mutList.join(', '))}</b>.` : '');
  const sb = [0, 1, 2].map(b => G.lembar.includes(b)
    ? `<div class="ars-box"><b>${aman(BABAK[b].n)}</b><br>${aman(LEMBAR[b])}</div>`
    : `<div class="ars-box" style="opacity:.7"><b>${aman(BABAK[b].n)}</b> — <i>Sobekan catatan belum ditemukan. Selesaikan satu adegan di babak ini dengan bersih.</i></div>`
  ).join('');
  const lg = cekLintasGim();
  const selip = (lg.jamuan && lg.sketsa) ? SELIPAN_LINTAS.keduanya : lg.jamuan ? SELIPAN_LINTAS.jamuan : lg.sketsa ? SELIPAN_LINTAS.sketsa : '';
  const selipHtml = selip ? `<div class="ars-selip">${aman(selip)}</div>` : '';
  return `<h3>Pantangan adegan ini</h3><div class="ars-box"><b>${aman(tk.n)}</b> — ${aman(a.j)}<br>${aman(tk.p)}${pTamb}${bk}${modKet}</div><h3>Sobekan catatan Ki Lengkara (${G.lembar.length}/3)</h3>${sb}${selipHtml}`;
};

/* ---------- menu & mulai ---------- */
function syncMutUI() {
  const m = bacaMut();
  let n = 0;
  for (const k of MUT_KEYS) {
    const el = $('#' + k);
    if (el) el.checked = !!m[k];
    if (m[k]) n++;
  }
  if ($('#bTant')) $('#bTant').textContent = n ? `Tantangan (${n})` : 'Tantangan';
}
H.onTab = id => { if (id === 'pMain' || id === 'pTant') syncMutUI(); };

H.menu = () => {
  henti0(); G = null; document.body.classList.add('di-menu'); aturRuang('pendopo', .6);
  $('#dif').value = store.get('dif', 1);
  const A = store.get('akhir', []);
  const lq = store.get('lastQuit', null);
  const mem = $('#memori');
  if (mem) {
    const tm = teksMemori(lq, A);
    mem.textContent = tm;
    mem.hidden = !tm;
  }
  const kh = kodeHari(), mh = malamHarian(kh);
  const hd = store.get('harian', {}), recH = hd[kh];
  if ($('#bHari')) $('#bHari').textContent = `Lakon Harian · #${kh}`;
  if ($('#hariInfo')) {
    const info = `${mh.harian.kutukNama} · ${TOKOH[mh.harian.tokoh].n}`
      + (recH ? ` · ${recH.pct}%` : '');
    $('#hariInfo').textContent = info;
    $('#hariInfo').hidden = false;
  }
  syncMutUI();
  const rec = $('#rec');
  const ringkas = `Akhir: ${A.length}/${AKHIR_URUT.length}`;
  const daftar = AKHIR_URUT.map(id => A.includes(id)
    ? `<div class="rec-row"><b>${aman(AKHIR[id][0])}</b> — terbuka</div>`
    : `<div class="rec-row"><i>??? — ${aman(AKHIR_ISYARAT[id])}</i></div>`
  ).join('');
  rec.innerHTML = `<details class="rec-det"><summary>${aman(ringkas)}</summary><div class="rec-list">${daftar}</div></details>`;
  const s = store.get('save', null);
  if (s) $('#bCont').textContent = `Lanjutkan · ${LAKON[s.ad].j}`;
};

H.start = cont => {
  document.body.classList.remove('di-menu');
  if (!amb) amb = { jangkrik: Snd.loop('crickets'), angin: Snd.loop('wind'), dengung: Snd.loop('drone'), takut: Snd.loop('fear'), bisik: Snd.loop('whisper') };
  henti0(); aturRuang('pendopo', .4); redup = 0; pukul = [0, 0, 0, 0]; menatapT = bersama = tawaT = 0; show('#jd', true);
  const isHari = cont === 'hari';
  const s = cont === true && store.get('save', null);
  for (const k in AL) AL[k]();
  if (s) {
    G = s;
    if (!s.vr) { s.vr = {}; s.tm = {}; s.bk = []; s.lembar = s.lembar.map((_, j) => j); }
    if (!s.mut) s.mut = { mutMinyak: false, mutKelam: false, mutSatu: false };
    OB = null;
    resetArsip(G.cat || []);
    return adegan(G.ad);
  }
  const lq = store.get('lastQuit', null);
  const A = store.get('akhir', []);
  const suluk = teksMemori(lq, A);
  if (lq) store.del('lastQuit');
  resetArsip([]);
  OB = !store.get('ob', false) ? { aktif: true, t: 0, tahap: 0, tepat: 0, pantangT: 0, minyak: false } : null;
  if (isHari) {
    const kh = kodeHari(), mh = malamHarian(kh);
    G = { v: 2, dif: 1, ad: 0, resah: 0, minyak: 100, noda: 0, ikut: 0, tolak: 0, tepat: 0, luput: 0, segel: 0, lembar: [], bk: [], geserSum: 0, geserN: 0, maxRuntun: 0, cat: [], mut: { mutMinyak: false, mutKelam: false, mutSatu: false }, ...mh };
    const pembukaH = `Lakon Harian #${kh}.\nKutukan malam ini: ${mh.harian.kutukNama} — ${mh.harian.kutukDesc}\nTokoh yang diincar bayangan: ${TOKOH[mh.harian.tokoh].n}.`
      + (suluk ? '\n\n' + suluk : '');
    catatLakon(`Lakon Harian #${kh}`, pembukaH);
    kartu(`Lakon Harian #${kh}`, pembukaH, 'Tekan apa saja', 36, () => { adegan(0); if (suluk) cue(suluk, 4); });
    return;
  }
  const d = +$('#dif').value; store.set('dif', d);
  const mut = bacaMut();
  const mutAktif = MUT_KEYS.filter(k => mut[k]).map(k => MUT_INFO[k][0]);
  G = { v: 2, dif: d, ad: 0, resah: 0, minyak: 100, noda: 0, ikut: 0, tolak: 0, tepat: 0, luput: 0, segel: 0, lembar: [], bk: [], geserSum: 0, geserN: 0, maxRuntun: 0, cat: [], mut, ...malam(d) };
  const pembuka = 'Setiap tahun dukuh ini menanggap satu lakon sampai subuh. Malam ini Ki Lengkara, gurumu, roboh di belakang kelir dengan wayang masih di tangan.\n\nIa sempat berbisik tiga hal. Ikuti kitab. Jangan pakai kata yang bukan dari kitab. Dan apa pun yang duduk di balik kain itu, jangan berhenti.'
    + (mutAktif.length ? `\n\nMode tantangan aktif: ${mutAktif.join(', ')}.` : '')
    + (suluk ? '\n\n' + suluk : '');
  catatLakon('Watu Ireng', pembuka);
  kartu('Watu Ireng', pembuka, 'Tekan apa saja', 40, () => { adegan(0); if (suluk) cue(suluk, 4); });
};

function catatTinggal() {
  if (G && S && S.mode !== 'akhir') {
    store.set('lastQuit', { ad: G.ad, j: LAKON[G.ad].j, noda: G.noda, resah: Math.round(G.resah), ts: Date.now() });
  }
}
H.quit = catatTinggal;
H.pagehide = catatTinggal;

/* ---------- kendali ---------- */
const jariSentuh = new Map();
function bersihSentuh() { jariSentuh.clear(); $$('#sentuh button.tekan').forEach(b => b.classList.remove('tekan')); }
const TB = { ArrowRight: '>', KeyD: '>', ArrowLeft: '<', KeyA: '<', ArrowUp: '^', KeyW: '^', ArrowDown: 'v', KeyS: 'v', Space: '*', Enter: '*' };
H.key = c => {
  if (/^(Digit|Numpad)[1-4]$/.test(c)) return KT ? KT.pl ? tekan({ 1: '<', 2: '>' }[c.slice(-1)]) : tekan('*') : kayon(c.slice(-1) - 1);
  if (!KT && c === 'KeyB' && diminta()) return S.mode === 'main' && henti();
  if (!KT && c === 'KeyL') return lewati();
  if (c === 'KeyE') return KT ? tekan('*') : isiMinyak();
  if (TB[c]) tekan(TB[c]); else if (KT) tekan('*');
};
H.pad = (k, on) => {
  if (!on) return;
  const d = { up: '^', down: 'v', left: '<', right: '>', a: '*' }[k];
  if (d) tekan(d);
  else if (k === 'l') isiMinyak();
  else if (k === 'sel') { if (KT) return; diminta() ? S.mode === 'main' && henti() : lewati(); }
  else if (k in { x: 1, y: 1, b: 1, r: 1 }) kayon({ x: 0, y: 1, b: 2, r: 3 }[k]);
};
H.stick = (rx, ry) => {
  if (mode !== 'play' || KT || !S) return;
  if (S.mode === 'pamit') { tancap(); return; }
  if (S.mode !== 'main' || S.pilih || S.tahan > 0) return;
  /* sentil stik kanan ke 4 arah untuk menancapkan kayon di 4 tempat */
  const k = Math.abs(rx) >= Math.abs(ry) ? (rx < 0 ? 0 : 3) : (ry < 0 ? 1 : 2);
  kayon(k);
};
H.nav = () => null;
H.blur = bersihSentuh;
H.pause = () => { bersihSentuh(); if (S) S.ac0 = null; };
H.resume = () => {
  if (S && S.mode === 'main' && !KT) {
    S.tahan = 1.35; S.ac0 = null;
    for (const j of jobs) j.t += 1.35;
    GM.tak(0, .14);
    cue('bersiap: 3...', .8);
  }
};
H.apply = () => { document.documentElement.style.setProperty('--b', opt.besar); ukur(); };

$('#cv').addEventListener('pointerdown', e => {
  if (mode !== 'play') return;
  if (KT) return tekan('*');
  const r = $('#cv').getBoundingClientRect(), x = VX + (e.clientX - r.left) / r.width * VW;
  if (S && S.mode === 'pamit') return tancap();
  let k = 0; SLOT.forEach((s, i) => { if (Math.abs(s - x) < Math.abs(SLOT[k] - x)) k = i; });
  const l = S && S.liar[0], lx = l && lerp(SLOT[l.k], S.w.x + (l.k < 2 ? -70 : 70), Math.pow(clamp((l.t / l.L - .45) / .55, 0, 1), 2));
  if (l && Math.abs(lx - x) < 60) k = l.k; else if (Math.abs(SLOT[k] - x) > (VX ? 50 : 90)) return;
  if (S && S.mode === 'diam') return tekan('*');
  kayon(k);
});
$('#kartu').onclick = () => KT && tekan('*');
$('#minyak').onclick = e => { e.currentTarget.blur(); isiMinyak(); };
$('#jd').onclick = pause;
$('#lewat button').onclick = e => { e.currentTarget.blur(); lewati(); };
addEventListener('resize', ukur);
$('#henti button').onclick = () => S && S.mode === 'main' && henti();
$$('#pilih button').forEach(b => b.onclick = () => putus(b.dataset.p));
if ($('#bCopy')) {
  $('#bCopy').onclick = () => {
    if (!ringkasTeks) return;
    const done = ok => { $('#bCopy').textContent = ok ? 'Ringkasan tersalin' : 'Salin manual tidak tersedia'; setTimeout(() => { if ($('#bCopy')) $('#bCopy').textContent = 'Salin ringkasan'; }, 2400); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ringkasTeks).then(() => done(true), () => done(false));
    else done(false);
  };
}
for (const d of ['<', '^', 'v', '>', '*']) {
  const b = document.createElement('button');
  b.type = 'button';
  b.innerHTML = d === '*' ? 'Dhog' : svg(d);
  b.setAttribute('aria-label', ARAH[d]);
  b.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (jariSentuh.has(b)) return;
    jariSentuh.set(b, e.pointerId);
    try { b.setPointerCapture(e.pointerId); } catch (x) { }
    b.classList.add('tekan');
    tekan(d);
  });
  const lepasT = e => {
    if (e && jariSentuh.has(b) && jariSentuh.get(b) !== e.pointerId) return;
    jariSentuh.delete(b);
    b.classList.remove('tekan');
  };
  b.addEventListener('pointerup', lepasT);
  b.addEventListener('pointercancel', lepasT);
  b.addEventListener('lostpointercapture', lepasT);
  $('#sentuh').append(b);
}
for (const k of MUT_KEYS) {
  const el = $('#' + k);
  if (el) el.onchange = () => {
    const m = bacaMut();
    m[k] = !!el.checked;
    store.set('mut', m);
    syncMutUI();
  };
}
H.jari = ukur;
siap(); ukur(); boot();
