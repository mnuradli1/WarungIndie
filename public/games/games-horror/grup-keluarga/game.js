'use strict';
/* Aturan malam: siapa datang, apa yang salah padanya, dan apa yang naik tangga. */
const CFG = [
  { F: 3, bad: 4, sabar: 120, bat: 86, dr: .042, naik: 2, C: 0, bisik: 1, dua: 1, sin: 5, aneh: .2 },
  { F: 4, bad: 3, sabar: 92, bat: 74, dr: .058, naik: 2, C: 0, bisik: 1, dua: .75, sin: 4, aneh: .35 },
  { F: 5, bad: 2, sabar: 72, bat: 66, dr: .06, naik: 3, C: 1, bisik: .5, dua: .45, sin: 3, aneh: .4 }
];
let G = null, K = null, B = null, T = null, F = null, V = null, VN = null, lay = 'Grup', nyala = true, gelapT = 0;
let amb = null, mus = null, wkt = 0, lampu = 0, tatap = 0, sosok = 0, buka = 0, petaT = 0, bk = 0, kn = 0, detikT = 0, tipuT = 0, jamG = 0;
let tanyaAt = 0, pantulT = 0;
const PANTUL_DUR = 1.9;
const Z = () => CFG[G.dif], N = () => 5 + Z().F, aft = (t, f, tag) => jobs.push({ t: now + t, f, tag }), batal = tag => jobs = jobs.filter(j => j.tag !== tag);
const di = id => G.in[id] === 'asli', orangDalam = () => HIDUP.filter(di), tempo = () => +opt.tempo || 1;
const fmtDur = s => '0:' + String(Math.max(1, Math.round(s))).padStart(2, '0');

/* ---------- benih harian, mutator, memori lintas sesi & telur paskah lintas gim ---------- */
const kodeHarian = (d = new Date()) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
function seedHarian(kode) { let h = 2166136261; const s = 'MM_' + kode; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) || 20260401; }
function buatRng(seed) { let s = (seed >>> 0) || 1; return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pickR = (a, r) => a[((r ? r() : Math.random()) * a.length) | 0];
function mixR(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ((r ? r() : Math.random()) * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
const curMut = () => ({ bat: !!opt.mutBat, sunyi: !!opt.mutSunyi, satu: !!opt.mutSatu });
function mutLabel(m) {
  if (!m) return '';
  const a = [];
  if (m.bat) a.push('Baterai Sekarat');
  if (m.sunyi) a.push('Tanpa Centang Biru');
  if (m.satu) a.push('Satu Kesalahan');
  return a.join(' · ');
}
function bacaLuar(k) { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
const adaIsi = v => Array.isArray(v) ? v.length > 0 : !!(v && typeof v === 'object' ? Object.keys(v).length > 0 : v);
function infoLintas() { return { pr: adaIsi(bacaLuar('pr_ends')), raga: adaIsi(bacaLuar('raga_akhir')), m7: adaIsi(bacaLuar('m7_ends')) }; }
function isTergesa() { return !!(G && (G.cepatJawab || 0) >= 2 && (G.cepatJawab || 0) > (G.cekFoto || 0) + (G.cekSuara || 0)); }
function updateRoom() {
  const ruang = (mode === 'play' && G && nyala && (lay === 'Pintu' || lampu > 0 || !!V)) || (mode === 'play' && B && B.ph === 'lewat') ? 'tamu' : 'kamar';
  Snd.setRoom(ruang);
}
function catatKeluar() {
  if (!G || mode === 'menu') return;
  store.set('lastQuit', { jam: jam(), ci: G.ci, who: K ? K.who : (G.akhirP || ''), bat: Math.ceil(G.bat), ts: Date.now() });
}
function updateOb() {
  const el = $('#obTip'), txEl = $('#obTxt');
  if (!el || !txEl) return;
  if (!G || !G.pandu || G.pandu.done || mode !== 'play') { el.hidden = true; return; }
  const o = G.pandu;
  const msg = (B && !o.layar) ? ONBOARD.layar : !o.media ? ONBOARD.media : !o.kontak ? ONBOARD.kontak : !o.layar ? ONBOARD.layar : '';
  if (!msg) { o.done = true; store.set('ob', true); el.hidden = true; return; }
  txEl.textContent = msg;
  el.hidden = false;
}
function obSelesai(k) {
  if (!G || !G.pandu || G.pandu.done) return;
  G.pandu[k] = true;
  if (G.pandu.media && G.pandu.kontak && G.pandu.layar) { G.pandu.done = true; store.set('ob', true); }
  updateOb();
}

/* ---------- getaran sentuh, dual-rumble & fisika inersia ponsel di tangan ---------- */
const hpS = { x: 0, vx: 0, y: 0, vy: 0, r: 0, vr: 0, s: 0, vs: 0, zoom: 1, hit: 0, lastTf: '', lastKm: '' };
const kurangiGerak = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function hentakHP(dx = 0, dy = 0, dr = 0, ds = 0, hit = 0) {
  if (!opt.shake || kurangiGerak()) return;
  const k = opt.soft ? .42 : 1;
  hpS.vx += dx * k; hpS.vy += dy * k; hpS.vr += dr * k; hpS.vs += ds * k;
  if (hit > 0 && !opt.soft) hpS.hit = Math.max(hpS.hit, hit);
}
function resetHP() {
  hpS.x = hpS.vx = hpS.y = hpS.vy = hpS.r = hpS.vr = hpS.s = hpS.vs = hpS.hit = 0;
  hpS.zoom = 1;
  const hp = $('#hp'), km = $('#kamar');
  if (hp && hpS.lastTf) { hp.style.transform = ''; hpS.lastTf = ''; }
  if (km && hpS.lastKm) { km.style.transform = ''; hpS.lastKm = ''; }
}
function updateHP(d) {
  const hp = $('#hp'), km = $('#kamar');
  if (!hp) return;
  if (!opt.shake || mode !== 'play' || !G || kurangiGerak()) {
    resetHP();
    return;
  }
  const hdt = Math.min(d, .05), dr = dread(), buruAkt = B && B.ph === 'lewat' ? (B.a || .5) : B ? .28 : 0;
  const softK = opt.soft ? .45 : 1;
  /* hit-stop singkat ~42ms pada puncak kejutan sebelum memantul halus */
  if (hpS.hit > 0) {
    hpS.hit = Math.max(0, hpS.hit - hdt);
  } else {
    const k1 = 155, d1 = 22.5, kS = 130, dS = 21;
    hpS.vx += (-hpS.x * k1 - hpS.vx * d1) * hdt; hpS.x = clamp(hpS.x + hpS.vx * hdt, -11, 11);
    hpS.vy += (-hpS.y * k1 - hpS.vy * d1) * hdt; hpS.y = clamp(hpS.y + hpS.vy * hdt, -10, 10);
    hpS.vr += (-hpS.r * k1 - hpS.vr * d1) * hdt; hpS.r = clamp(hpS.r + hpS.vr * hdt, -1.6, 1.6);
    hpS.vs += (-hpS.s * kS - hpS.vs * dS) * hdt; hpS.s = clamp(hpS.s + hpS.vs * hdt, -.025, .03);
  }
  /* ayunan napas tangan yang memegangi ponsel (lambat < 0.45 Hz) + mikro-zoom tegang */
  const potretPenuh = innerWidth / Math.max(1, innerHeight) <= .75;
  const skPotret = potretPenuh ? .36 : 1;
  const napRate = 1.32 + dr * 1.15 + buruAkt * .75;
  const napAmp = (.9 + dr * 1.8 + buruAkt * 1.6) * softK * skPotret;
  const swX = Math.sin(wkt * napRate * .55) * napAmp * 1.05 + hpS.x * skPotret;
  const swY = Math.sin(wkt * napRate) * napAmp + hpS.y * skPotret;
  const swR = Math.sin(wkt * napRate * .48 + .7) * (.12 + dr * .28 + buruAkt * .25) * softK * skPotret + hpS.r * skPotret;
  const zoomT = 1 + (dr * .009 + buruAkt * .011 + (F ? .007 : 0)) * softK + (potretPenuh ? .008 : 0);
  hpS.zoom = lerp(hpS.zoom, zoomT, Math.min(1, hdt * 3.2));
  const sc = clamp(hpS.zoom + hpS.s * (potretPenuh ? .4 : 1), potretPenuh ? 1.006 : .985, 1.04);
  const tf = `translate(calc(-50% + ${swX.toFixed(2)}px),calc(-50% + ${swY.toFixed(2)}px)) rotate(${swR.toFixed(3)}deg) scale(${sc.toFixed(4)})`;
  if (tf !== hpS.lastTf) { hpS.lastTf = tf; hp.style.transform = tf; }
  if (km && !potretPenuh) {
    const ktf = `translate(${(-swX * .45).toFixed(2)}px,${(-swY * .45).toFixed(2)}px) scale(${(1.014 + (hpS.zoom - 1) * .9).toFixed(4)})`;
    if (ktf !== hpS.lastKm) { hpS.lastKm = ktf; km.style.transform = ktf; }
  }
}
function getar(ms, h) {
  rumble(ms, h);
}

/* ---------- bunyi ponsel & kamar ---------- */
const bny = {
  pesan(jenis = 'normal') {
    if (jenis === 'sunyi') { Snd.noise({ type: 'lowpass', f: 185, d: .24, g: .22, send: .06 }); getar([24, 38, 24], { dur: 82, w: .32, s: .16 }); hentakHP(R(-16, 16), 22, R(-2.2, 2.2), .04); return; }
    if (jenis === 'malam') { Snd.tone({ f: 772, f2: 760, d: .22, g: .12, send: .35 }); Snd.tone({ f: 1020, f2: 1004, d: .38, g: .11, t: .1, send: .4 }); getar([18, 30, 18], { dur: 64, w: .26, s: .1 }); hentakHP(R(-12, 12), 18, R(-1.6, 1.6), .03); return; }
    Snd.tone({ f: 784, d: .16, g: .13, send: .18 }); Snd.tone({ f: 1047, d: .3, g: .12, t: .09, send: .2 }); getar(16, { dur: 36, w: .22, s: .06 }); hentakHP(R(-8, 8), 14, R(-1, 1), .02);
  },
  asing() { Snd.tone({ type: 'triangle', f: 350, f2: 295, d: .14, g: .14, send: .22 }); Snd.noise({ f: 1900, q: 3, d: .04, g: .12, t: .09, send: .1 }); getar([32, 42, 32], { dur: 112, w: .44, s: .32 }); hentakHP(R(-26, 26), 30, R(-4, 4), .08); },
  kirim() { Snd.fx.keyTap(true); Snd.tone({ f: 520, f2: 700, d: .09, g: .09, send: .1 }); getar(10, { dur: 20, w: .14, s: .03 }); hentakHP(0, -10, 0, -.015); },
  ketik(halus) { Snd.fx.keyTap(!!halus); if (halus) getar(8, { dur: 18, w: .12, s: .02 }); },
  ibu() { Snd.tone({ f: 784, f2: 700, d: .5, g: .1, send: .5 }); Snd.tone({ f: 1047, f2: 880, d: .9, g: .08, t: .12, send: .55 }); getar(22, { dur: 68, w: .28, s: .16 }); hentakHP(R(-14, 14), 20, R(-2.2, 2.2), .045); },
  tut() { Snd.tone({ f: 425, d: .9, g: .08, send: .08 }); },
  dering(salah) { [0, .18, .36].forEach(t => { Snd.tone({ type: 'triangle', f: salah ? 622 : 659, d: .16, g: .2, t }); Snd.tone({ type: 'triangle', f: salah ? 880 : 988, d: .16, g: .16, t: t + .09 }); }); bny.getar(); },
  getar() { Snd.noise({ type: 'lowpass', f: 210, d: .35, g: .3, send: .08 }); getar([55, 65, 55], { dur: 195, w: .58, s: .44 }); hentakHP(R(-36, 36), 24, R(-5.5, 5.5), .07); },
  bel() { Snd.tone({ f: 932, d: 1.1, g: .16 }); Snd.tone({ f: 740, d: 1.4, g: .16, t: .45 }); getar([35, 50, 35], { dur: 125, w: .4, s: .28 }); hentakHP(R(-18, 18), 24, R(-3, 3), .055); },
  kunci() { Snd.fx.click(); Snd.noise({ f: 420, d: .16, g: .5, t: .12 }); Snd.tone({ f: 140, f2: 80, d: .16, g: .4, t: .12 }); getar([16, 40, 22], { dur: 82, w: .32, s: .26 }); hentakHP(0, 22, -2.5, .04); },
  derit() { Snd.fx.creak(Snd.once(-3, 0, -1, { ref: 2 })); getar(24, { dur: 76, w: .22, s: .16 }); hentakHP(-16, 12, -2.2, .035); },
  langkah(k = 1) { Snd.noise({ f: 190, d: .2, g: .9 * k, to: Snd.once(-2, 0, -.6, { ref: 1.6 }) }); Snd.tone({ f: 72, f2: 44, d: .18, g: .5 * k }); if (k >= .45) { getar(Math.round(24 * k), { dur: Math.round(58 * k), w: .18 * k, s: .42 * k }); hentakHP(R(-14, 14) * k, 24 * k, R(-2, 2) * k, .045 * k); } },
  detik() { Snd.fx.clock(Snd.once(2.4, .9, -1.8, { ref: 1.4, send: .2 }), .045); }
};

/* ---------- obrolan, centang baca, gulir pintar & pesan suara ---------- */
const jam = () => {
  if (!G) return '22.47';
  const s = 286 / N(), m = 1367 + Math.min(286, G.ci * s + Math.min(s * .85, (G.tk || 0) * .16));
  return String((m / 60 | 0) % 24).padStart(2, '0') + '.' + String(m % 60 | 0).padStart(2, '0');
};
H.jam = jam;
function dread() { return G ? clamp(G.C / 5 * .65 + clamp(G.ci / N(), 0, 1) * .35, 0, 1) : 0; }
function gmbr(d) { return d.j === 'keluarga' ? Gbr.keluarga(d.n) : d.j === 'dalam' ? Gbr.dalam(d.n) : Gbr.teras(d.id, d.t, d.sd, opt.soft ? 0 : dread()); }
const estVN = m => { const v = (m.t.toLowerCase().match(/[aiueo]/g) || ['a']).slice(0, 22).length; return clamp(v * .135 * (m.d.t === 'ulang' ? 2.05 : 1) + .4, 1.8, 7.5); };
const SVG_PLAY = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#2c2f55"/><path d="M9.5 7v10l8-5z" fill="#fff"/></svg>';
const SVG_STOP = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#8d2f1f"/><rect x="8.5" y="8" width="2.6" height="8" rx=".6" fill="#fff"/><rect x="12.9" y="8" width="2.6" height="8" rx=".6" fill="#fff"/></svg>';

function aturCentang(e, rc, rb) {
  if (!e) return;
  if (G && G.mut && G.mut.sunyi) {
    if (e._ck) { e._ck.textContent = ''; e._ck.classList.remove('baca'); }
    if (e._rb) e._rb.textContent = '';
    return;
  }
  if (e._ck) {
    const baruBaca = rc >= 3 && !e._ck.classList.contains('baca');
    e._ck.textContent = rc >= 2 ? '✓✓' : '✓';
    e._ck.classList.toggle('baca', rc >= 3);
    e._ck.setAttribute('aria-label', rc >= 3 ? 'Dibaca' : rc === 2 ? 'Terkirim' : 'Dikirim');
    if (baruBaca && !kurangiGerak()) {
      e._ck.classList.remove('pop'); void e._ck.offsetWidth; e._ck.classList.add('pop');
    }
  }
  if (rb) {
    if (!e._rb) { e._rb = document.createElement('span'); e._rb.className = 'dibaca'; e.append(e._rb); }
    e._rb.textContent = rb;
  }
}

function bubble(m, i) {
  const e = document.createElement('div');
  if (m.f === 'sis') { e.className = 'sis' + (m.p ? ' p' : ''); e.textContent = m.t; return e; }
  const prv = G.log[i - 1];
  e.className = 'm ' + m.f + (prv && prv.f === m.f && !m.pr ? ' sm' : '');
  const b = document.createElement('b');
  b.textContent = ORG[m.f].n + (m.pr ? ' (pesan pribadi)' : '');
  b.style.color = m.f === 'asing' || m.f === 'ibu' ? '' : ORG[m.f].w;
  if (m.f !== 'aku') e.append(b);
  if (m.k === 'foto') {
    const q = document.createElement('button'), c = gmbr(m.d); c.className = 'f'; q.append(c);
    q.setAttribute('aria-label', 'Lihat foto dari ' + ORG[m.f].n);
    q.onclick = () => bukaFoto(m.d, ORG[m.f].n, m.j);
    e.append(q);
  } else if (m.k === 'suara') {
    if (!m.d.bars) m.d.bars = Gbr.buatGel(m.d.sd || 1, m.d.t);
    if (!m.d.dur) m.d.dur = estVN(m);
    const q = document.createElement('button'); q.className = 'vn' + (m.d.dgr ? '' : ' baru');
    const ic = document.createElement('span'); ic.innerHTML = SVG_PLAY;
    const cv = Gbr.cvs(130, 26); Gbr.gelombang(cv, m.d.bars, m.d.dgr ? 1 : 0, ORG[m.f].w, '#9da3bd');
    const tm = document.createElement('span'); tm.className = 'vn-t'; tm.textContent = fmtDur(m.d.dur);
    q.append(ic, cv, tm); q.setAttribute('aria-label', 'Putar pesan suara ' + ORG[m.f].n);
    const tr = document.createElement('div'); tr.className = 'tr'; if (m.d.dgr) tr.textContent = trans(m);
    q.onclick = () => putar(m, tr, q, ic, cv, tm);
    e.append(q, tr);
  } else e.append(m.t);
  const ft = document.createElement('span'); ft.className = 'ft';
  const s = document.createElement('small'); s.textContent = m.j; ft.append(s);
  if (m.f === 'aku') {
    const ck = document.createElement('span'); ck.className = 'ck'; ft.append(ck); e._ck = ck;
    aturCentang(e, m.rc || 3, m.rb);
  }
  e.append(ft);
  return e;
}

const LTR = { null: '[hujan di latar] ', senyap: '[tidak ada hujan sama sekali di latarnya] ', ulang: '[kalimat yang sama diulang dengan nada yang persis sama] ', dua: '[dua suara bicara bersamaan] ', mundur: '[napasnya terbalik, terdengar masuk saat bicara] ' };
const CUE_VN = { null: 'hujan di latar', senyap: 'senyap total, tanpa hujan', ulang: 'nada berulang persis sama', dua: 'dua suara bicara bersamaan', mundur: 'napas terbalik saat bicara' };
const trans = m => (opt.cap ? LTR[m.d.t] || '[hujan di latar] ' : '') + '“' + (m.d.t === 'ulang' ? m.t + '. ' + m.t : m.t) + '”';

function hentiVN() {
  if (!VN) return;
  const v = VN; VN = null;
  if (v.pb) v.pb.stop();
  for (const n of v.bag) if (n && n.stop) try { n.stop(); } catch (e) { }
  if (v.btn) v.btn.classList.remove('playing');
  if (v.ic) v.ic.innerHTML = SVG_PLAY;
  if (v.cv && v.m && v.m.d.bars) Gbr.gelombang(v.cv, v.m.d.bars, v.m.d.dgr ? 1 : 0, ORG[v.m.f].w, '#9da3bd', 0, 0);
  if (v.tm && v.m) v.tm.textContent = fmtDur(v.m.d.dur || estVN(v.m));
}

function putar(m, tr, btn, ic, cv, tm) {
  if (VN && VN.m === m) { hentiVN(); return; }
  hentiVN();
  if (G) { G.cekSuara = (G.cekSuara || 0) + 1; if (K && K.on && m.f === K.who) K.dengarVN = 1; obSelesai('media'); }
  m.d.dgr = 1; btn.classList.remove('baru'); tr.textContent = trans(m); gulung(false);
  const o = ORG[m.f], d = m.d.t, bag = [];
  const est = m.d.dur || estVN(m);
  const pb = Snd.phoneBus(est + .7, d === 'senyap' ? .007 : .03);
  if (d !== 'senyap') {
    Snd.noise({ type: 'highpass', f: 1500, a: .1, d: est + .3, g: .15, to: pb.in, bag });
    Snd.noise({ f: 600, a: .1, d: est + .3, g: .11, to: pb.in, bag });
  }
  const vnKey = ({ ibu: 'vn_ibu', bapak: 'vn_bapak', mbah: 'vn_mbah', raka: 'vn_raka', sisi: 'vn_sisi', wiwik: 'vn_wiwik', darto: 'vn_darto' })[m.f] || (d ? 'vn_palsu_1' : 'vn_palsu_2');
  const L = Snd.rekam(vnKey, pb.in, .92, { balik: d === 'mundur', bag }) || Snd.voice(m.t, o.f, pb.in, { g: .55, step: .13, max: 22, breath: d === 'mundur' ? 1.4 : .1, fall: d === 'mundur' ? 1.35 : .93, bag });
  if (d === 'dua') { if (!Snd.rekam(vnKey, pb.in, .7, { rate: .74, t: .04, bag })) Snd.voice(m.t, o.f * .53, pb.in, { g: .5, step: .13, max: 22, bag }); }
  let total = L;
  if (d === 'ulang') { const L2 = Snd.rekam(vnKey, pb.in, .92, { t: L + .25, bag }) || Snd.voice(m.t, o.f, pb.in, { g: .55, step: .13, max: 22, t: L + .25, bag }); total = L + .25 + L2; }
  m.d.dur = Math.max(1.2, total);
  btn.classList.add('playing');
  ic.innerHTML = SVG_STOP;
  VN = { m, btn, ic, cv, tm, t: 0, dur: m.d.dur, pb, bag };
  getar(d ? [14, 28, 16] : 12, d ? { dur: 54, w: .26, s: .14 } : { dur: 28, w: .16, s: .05 });
  hentakHP(0, 12, d ? R(-2, 2) : 0, .025);
  cue('pesan suara ' + o.n + ': ' + (CUE_VN[d] || 'hujan di latar'), 3.2);
}

function dekatBawah() { const l = $('#log'); return l.scrollHeight - l.scrollTop - l.clientHeight < 92; }
function gulung(force = false) {
  const l = $('#log');
  if (force || dekatBawah()) { l.scrollTop = l.scrollHeight; show('#baru', false); }
  else if (lay === 'Grup') show('#baru', true);
}

function kirim(m) {
  m.j = jam();
  if (m.f === 'aku') m.rc = 1;
  G.log.push(m); if (G.log.length > 170) G.log.splice(0, 40);
  const l = $('#log'), diBawah = dekatBawah(), e = bubble(m, G.log.length - 1);
  if (!kurangiGerak()) e.classList.add('baru-in');
  l.insertBefore(e, $('#tik')); while (l.children.length > 120) l.firstChild.remove();
  gulung(m.f === 'aku' || diBawah);
  if (m.f === 'aku') {
    bny.kirim();
    /* progres centang realistis: ✓ -> ✓✓ -> biru ✓✓, atau langsung terbaca saat tegang */
    const hilang = Object.keys(G.lost), seram = !B && (G.C >= 3 || F || (!G.ibuBaca && G.ci >= 2) || (hilang.length > 0 && Math.random() < .42));
    if (seram) {
      let rb = '';
      if (!G.ibuBaca && G.ci >= 2) { G.ibuBaca = 1; rb = 'Dibaca oleh Ibu'; }
      else if (hilang.length && !G.hilangBaca) { G.hilangBaca = 1; rb = 'Dibaca oleh ' + ORG[pick(hilang)].n; }
      else if (G.sofa.length && !G.sofaBaca) { G.sofaBaca = 1; rb = 'Dibaca dari ruang tamu'; }
      aft(.09, () => { m.rc = 3; m.rb = rb; aturCentang(e, 3, rb); if (rb) { getar(18); cue('pesanmu langsung terbaca', 2.4); } }, 'centang');
    } else {
      aft(R(.3, .6), () => { m.rc = 2; aturCentang(e, 2); }, 'centang');
      aft(R(1.1, 2.1), () => { m.rc = 3; aturCentang(e, 3); }, 'centang');
    }
  } else if (m.f !== 'sis') {
    if (m.f === 'ibu') bny.ibu();
    else if (m.f === 'asing') bny.asing();
    else {
      const sunyi = !nyala || (G.C >= 3 && Math.random() < .3);
      bny.pesan(sunyi ? 'sunyi' : G.C >= 2 || G.ci >= 4 ? 'malam' : 'normal');
    }
    if (lay !== 'Grup') tanda('Grup', 1);
    if (!nyala) cue('ponsel bergetar di tanganmu');
  }
}
const sis = (t, p) => kirim({ f: 'sis', t, p }), tx = (f, t, a) => kirim(Object.assign({ f, t }, a)), aku = t => kirim({ f: 'aku', t });
const foto = (f, d) => kirim({ f, t: '', k: 'foto', d }), suara = (f, t, c) => kirim({ f, t, k: 'suara', d: { t: c || null, sd: Math.random() * 9 } });

let sedangKetik = false;
function ngetik(id, khusus) {
  const n = khusus || (id && ORG[id].n + ' sedang mengetik…') || '';
  sedangKetik = !!n;
  if (G && G.mut && G.mut.sunyi) {
    $('#sub').textContent = anggota() + ' anggota';
    $('#sub').classList.remove('tik');
    show('#tik', false);
    return;
  }
  $('#sub').textContent = n || (anggota() + ' anggota');
  $('#sub').classList.toggle('tik', !!n);
  const el = $('#tik');
  el.classList.toggle('seram', !!(n && (id === 'ibu' || id === 'asing' || /Ibu|Kamu|orang/.test(n))));
  el.innerHTML = n ? '<span class="tdots" aria-hidden="true"><i></i><i></i><i></i></span><span>' + aman(n) + '</span>' : '';
  show('#tik', !!n);
  if (n && dekatBawah()) gulung(true);
}
const anggota = () => 8 - Object.keys(G.lost).length;

/* rangkaian pesan: [jeda, pengirim, isi]. Isi boleh berupa fungsi. */
function bicara(L, done, tag = 'cerita') {
  batal('tipu');
  let i = 0;
  const lanjut = () => {
    if (i >= L.length) { ngetik(); done && done(); return; }
    const [w, f, t] = L[i++];
    if (f && f.endsWith('~')) {
      aft(w * tempo(), () => {
        ngetik('ibu'); Snd.duck(t);
        aft(t, () => { ngetik(); lanjut(); }, tag);
      }, tag);
      return;
    }
    const isF = typeof t === 'function';
    const durKetik = (isF ? 1.1 : clamp(String(t).length * .038, .75, 2.7)) * tempo();
    aft(w * tempo(), () => {
      if (f) { ngetik(f); if (f === 'ibu' || f === 'asing') bny.ketik(true); }
      aft(f ? durKetik : 0, () => { ngetik(); isF ? t() : tx(f, t); lanjut(); }, tag);
    }, tag);
  };
  lanjut();
}

/* tipuan "sedang mengetik…": muncul, berhenti, menghilang, lalu kembali dengan cara yang ganjil */
function tipuKetik() {
  if (!G || B || T || V || sedangKetik || mode !== 'play' || (G.mut && G.mut.sunyi)) return;
  const hilang = Object.keys(G.lost), multi = G.ci >= 4 && Math.random() < .45;
  const siapa = hilang.length && Math.random() < .5 ? pick(hilang) : 'ibu';
  const label1 = ORG[siapa].n + ' sedang mengetik…';
  const label2 = multi
    ? pick(['Ibu dan Bapak sedang mengetik…', (2 + (G.C > 2 ? 1 : 0)) + ' orang sedang mengetik…', hilang.length ? 'Ibu dan ' + ORG[pick(hilang)].n + ' sedang mengetik…' : 'Kamu sedang mengetik…'])
    : ORG[siapa].n + ' sedang mengetik…';
  ngetik(null, label1);
  bny.ketik(true); getar(16, { dur: 40, w: .24, s: .08 }); hentakHP(R(-10, 10), 12, R(-1.4, 1.4), .02);
  if (opt.cap && !nyala) cue('layar bergetar pelan');
  aft(R(2.2, 3.6), () => {
    ngetik();
    aft(R(1.1, 1.9), () => {
      if (B || T || V || sedangKetik) return;
      ngetik(null, label2);
      if (multi) Snd.duck(2.2);
      aft(R(1.5, 2.6), () => ngetik(), 'tipu');
    }, 'tipu');
  }, 'tipu');
}

/* balasan cepat */
function tanya(L) {
  const b = $('#balas'); b.innerHTML = ''; tanyaAt = wkt;
  L.forEach(o => {
    const q = document.createElement('button'); q.textContent = o.t; if (o.bhy) q.className = 'bhy';
    q.onclick = () => {
      if (T || B && !o.b) return;
      if (G && K && K.on && (wkt - tanyaAt) < 3.4 && !K.lihatFoto && !K.dengarVN) G.cepatJawab = (G.cepatJawab || 0) + 1;
      bny.ketik(false);
      b.innerHTML = '';
      if (!o.diam) aku(o.isi || o.t);
      o.f && o.f();
    };
    b.append(q);
  });
  gulung(false);
}

/* ---------- layar ---------- */
function ke(t) {
  if (t === 'Peta' && lay !== t && K && K.on && !K.pt) { if (!sinyal(1)) return; K.pt = 1; }
  if (lay !== t) Snd.fx.tick(null);
  lay = t;
  for (const s of ['Grup', 'Telp', 'Peta', 'Pintu']) show('#s' + s, s === t);
  $$('nav [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  tanda(t, 0); tatap = 0;
  if (t === 'Telp') { kontak(); obSelesai('kontak'); }
  if (t === 'Peta') { if (wkt - petaT > 15) { pakai(1); petaT = wkt; } }
  if (t === 'Grup') gulung(true);
  bk = 0; updateRoom(); ui();
}
const tanda = (t, on) => $(`nav [data-t=${t}]`).classList.toggle('ada', !!on);
/* tiap tamu hanya memberi beberapa sinyal, jadi tidak semua bisa diperiksa */
function sinyal(n) {
  if (!K || !K.on) return true;
  if (K.sin < n) { cue('sinyal tidak cukup'); Snd.tone({ f: 220, f2: 180, d: .25, g: .14 }); return false; }
  K.sin -= n;
  if (G.kj) { G.kj.sin = K.sin; const v = store.get('save', null); if (v && v.kj) { v.kj = G.kj; store.set('save', v); } }
  ui(); return true;
}
const pakai = n => { G.bat = Math.max(0, G.bat - n); };
function status(id) {
  if (id === 'ibu') return 'terakhir dilihat: sekarang';
  if (G.lost[id]) return 'dikeluarkan dari grup';
  if (K && K.on && K.who === id) return 'mengaku di depan pintu';
  if (G.in[id]) return 'di dalam rumah';
  return 'masih di jalan';
}
function kontak() {
  const e = $('#ktk'); e.innerHTML = '';
  for (const id of ['raka', 'wiwik', 'darto', 'sisi', 'mbah', 'bapak', 'ibu']) {
    const b = document.createElement('button'); b.className = 'ko'; b.dataset.id = id;
    const s = document.createElement('span'); s.innerHTML = `${aman(ORG[id].n)}<small>${aman(status(id))}</small>`;
    b.append(Gbr.avatar(id), s); b.onclick = () => profil(id); e.append(b);
  }
}
function profil(id) {
  const e = $('#prof>div'), o = ORG[id]; e.innerHTML = '';
  const h = document.createElement('div'); h.className = 'pf';
  const t = document.createElement('div'); t.innerHTML = `<h2>${aman(o.n)}</h2>${aman(o.ap)}<br>${aman(status(id))}`;
  h.append(Gbr.avatar(id), t);
  const n = document.createElement('div'); n.id = 'nt'; n.innerHTML = '<b>Catatan Ibu di kontak ini</b>';
  n.append(id === 'ibu' ? 'Kartu nomor ini masih ada di laci kamar Ibu. Tulisan ini bukan tulisanmu.' : o.note);
  e.append(h, n);
  if (id === 'ibu') { const r = document.createElement('div'); r.id = 'rw'; r.textContent = 'Riwayat: 3 panggilan tak terjawab, 40 hari lalu. Pukul 21.10, 21.14, 21.31.'; e.append(r); }
  const tb = (t, c, f, off) => { const b = document.createElement('button'); b.className = 'tb ' + c; b.textContent = t; b.disabled = !!off; b.onclick = f; e.append(b); return b; };
  tb(K && K.on ? 'Telepon (2 sinyal)' : 'Telepon (2% baterai)', '', () => { tutup('#prof'); telepon(id); }, !!V || K && K.on && K.sin < 2);
  if (G.in[id] && !(K && K.who === id) && !B && !T && !F && HIDUP.includes(id)) {
    const b = tb('Suruh keluar dari rumah', 'n', () => { if (!b.y) { b.y = 1; b.textContent = 'Yakin? Tekan sekali lagi'; } else { tutup('#prof'); usir(id); } });
  }
  if (K && K.on && K.who === id) {
    tb('Buka pintu untuk ' + o.n, 'y', () => { tutup('#prof'); bukaPintu(); });
    const b = tb('Keluarkan dari grup', 'n', () => { if (!b.y) { b.y = 1; b.textContent = 'Yakin? Tekan sekali lagi'; } else { tutup('#prof'); keluarkan(); } });
  }
  tb('Tutup', '', () => tutup('#prof'));
  show('#prof', true); if (H.kb) $('#prof .tb').focus();
}
function tutup(id) {
  show(id, false);
  if (document.activeElement && !document.activeElement.offsetParent && document.activeElement.blur) document.activeElement.blur();
}

/* melihat foto dari dekat */
const TITIK = [[0, 0, 1], [.5, .4, 2.3], [.22, .68, 2.3], [.8, .32, 2.3], [.5, .9, 2.3]], TTK2 = [[0, 0, 1], [.3, .4, 2.2], [.72, .4, 2.2], [.5, .5, 2.6]];
let fi = 0, ft = null;
function tutupFoto() {
  if (ft && ft.clearDrag) ft.clearDrag();
  ft = null;
  const e = $('#foto>div'); if (e) { e.onpointerdown = e.onpointermove = e.onpointerup = e.onpointercancel = e.onlostpointercapture = null; }
  tutup('#foto');
}
function bukaFoto(d, pengirim = '', waktuFoto = '') {
  if (G) {
    if (d.j === 'teras' || d.j === 'keluarga') G.cekFoto = (G.cekFoto || 0) + 1;
    if (K && K.on && d.j === 'teras') K.lihatFoto = 1;
    obSelesai('media');
  }
  const e = $('#foto>div'), c = gmbr(d); e.innerHTML = ''; e.append(c);
  const judul = d.j === 'keluarga' ? 'Foto grup — Keluarga Suryanata' : d.j === 'dalam' ? 'Foto — Nomor tidak dikenal' : 'Foto teras' + (pengirim ? ' — ' + pengirim : '');
  $('#fcap').textContent = judul + (waktuFoto ? ' (' + waktuFoto + ')' : '');
  ft = { c, d, t: 0, x: 0, y: 0, z: 1 }; fi = 0; show('#foto', true); atur(0, 0, 1);
  let p = null, pid = null, gs = 0;
  ft.clearDrag = () => { p = null; pid = null; gs = 0; };
  e.onpointerdown = q => { if (pid !== null) return; pid = q.pointerId; p = [q.clientX, q.clientY]; gs = 0; try { e.setPointerCapture(pid); } catch (x) { } };
  e.onpointermove = q => { if (q.pointerId !== pid || !p) return; const dx = clamp(q.clientX - p[0], -90, 90), dy = clamp(q.clientY - p[1], -90, 90); gs += Math.abs(dx) + Math.abs(dy); p = [q.clientX, q.clientY]; if (ft && ft.z > 1) { const r = c.getBoundingClientRect(); if (r.width && r.height) atur(ft.x - dx / r.width, ft.y - dy / r.height, ft.z); } };
  e.onpointerup = q => { if (q.pointerId !== pid) return; if (gs < 9 && p && ft) { const r = c.getBoundingClientRect(); if (r.width && r.height) ft.z > 1 ? atur(0, 0, 1) : atur((q.clientX - r.left) / r.width, (q.clientY - r.top) / r.height, 2.4); } p = null; pid = null; };
  e.onpointercancel = e.onlostpointercapture = q => { if (q.pointerId === pid) { p = null; pid = null; gs = 0; } };
  if (H.kb) $('#fz').focus();
}
function atur(x, y, z) {
  if (!ft) return;
  const e = $('#foto>div'), w = e.clientWidth, h = e.clientHeight;
  if (!w || !h) return;
  const ch = w * ft.c.height / ft.c.width;
  ft.x = clamp(x, 0, 1); ft.y = clamp(y, 0, 1); ft.z = z;
  ft.c.style.top = '0';
  ft.c.style.cursor = z > 1 ? 'grab' : 'zoom-in';
  ft.c.style.transform = z === 1 ? `translate(0,${(h - ch) / 2}px)` : `translate(${w / 2 - ft.x * w * z}px,${h / 2 - ft.y * ch * z}px) scale(${z})`;
  $('#fz').textContent = z > 1 ? 'Geser titik / Reset' : 'Perbesar';
}

/* ---------- telepon ---------- */
function panggil(id, st) {
  hentiVN();
  const c = $('#call canvas'); c.getContext('2d').drawImage(Gbr.avatar(id), 0, 0);
  $('#call h2').textContent = ORG[id].n; $('#cs').textContent = st; $('#ct').textContent = ''; $('#cb').innerHTML = '';
  show('#call', true); tutupFoto(); tutup('#prof'); updateRoom();
}
function tomb(L) {
  const e = $('#cb'); e.innerHTML = '';
  for (const [t, c, f] of L) { const b = document.createElement('button'); b.className = 'tb ' + c; b.textContent = t; b.onclick = f; e.append(b); }
  if (H.kb && e.firstChild) e.firstChild.focus();
}
function akhiri() {
  if (V && V.pb) { V.pb.stop(); V.pb = null; }
  V = null; tutup('#call'); batal('telp'); updateRoom(); ui();
}
function ucap(id, t, o) {
  $('#ct').textContent = t;
  if (V && V.pb) V.pb.stop();
  const pb = Snd.phoneBus(6.2, .026);
  if (V) V.pb = pb;
  const rk = (o && o.rk) || (/jembatan.*tidak menulis/i.test(t) ? 'telp_bapak_jembatan' : /Halo… halo/i.test(t) || /^Iya\. Aku\./i.test(t) ? 'telp_masuk_palsu' : /Bukakan dong/i.test(t) ? 'telp_masuk_asli' : /kamar yang mana/i.test(t) ? 'telp_kamar' : /karena hujan|Tidak ada yang aneh/i.test(t) ? 'telp_hujan' : ({ ibu: 'vn_ibu', bapak: 'vn_bapak', mbah: 'vn_mbah', raka: 'vn_raka', sisi: 'vn_sisi', wiwik: 'vn_wiwik', darto: 'vn_darto' })[id]);
  if (!rk || !Snd.rekam(rk, pb.in, .92)) Snd.voice(t, ORG[id].f, pb.in, Object.assign({ g: .52, step: .12, max: 26 }, o));
}
function telepon(id) {
  if (V || B || !sinyal(2)) return; pakai(2); V = { id, keluar: 1 }; panggil(id, 'Memanggil…'); bny.tut(); cue('nada sambung telepon');
  tomb([['Batal', 'n', akhiri]]); aft(1.6, bny.tut, 'telp');
  aft(2.8, () => {
    if (!V) return;
    $('#cs').textContent = 'Tersambung'; const o = ORG[id]; V.sambung = 1;
    if (id === 'ibu') {
      ucap('ibu', G.laci ? '[Berdering. Tidak diangkat.]' : '[Berdering. Dering yang sama terdengar pelan dari laci kamar sebelah, lalu berhenti, seperti ada yang mengangkatnya.]', { whisper: true, breath: 1.2 });
      cue(G.laci ? 'telepon tidak diangkat' : 'dering pelan dari laci kamar sebelah, lalu berhenti', 4);
      G.laci = 1; Snd.fx.creak(Snd.once(3, 1, 0, { ref: 2 })); tomb([['Tutup', 'n', akhiri]]); return;
    }
    if (F && id === 'bapak') { ucap(id, 'Nara? Bapak masih di jembatan, hujannya deras sekali. Menulis apa? Bapak tidak menulis apa-apa sejak tadi.'); F.bukti = 1; tomb([['Tutup', 'n', akhiri]]); return; }
    if (G.lost[id] && !(K && K.who === id)) {
      $('#ct').textContent = '[Diangkat. Hanya napas, dan jauh di belakangnya ada yang memanggil namamu.]';
      cue('napas berat dan suara jauh memanggil namamu', 4);
      const pb = Snd.phoneBus(4, .04); V.pb = pb;
      if (!Snd.rekam('vn_napas', pb.in, .95)) Snd.voice('haaa haaa', 60, pb.in, { whisper: true, breath: 1.4, step: .5, g: .8 });
      tomb([['Tutup', 'n', akhiri]]); return;
    }
    if (!(K && K.on && K.who === id)) {
      ucap(id, tulisLisan(id, G.in[id] ? pick(['Aku di bawah, kok telepon? Sudah, kamu istirahat.', 'Ruang tamu aman. Cuma jamnya mati terus.']) : pick(['Masih di jalan, hujannya deras, suaramu putus-putus.', 'Masih muter lewat jembatan. Jangan tidur dulu ya.'])));
      tomb([['Tutup', 'n', akhiri]]); return;
    }
    const salah = K.bad.includes('telepon'), bocor = G.leak[id];
    ucap(id, salah ? pick(['Halo… halo… halo.', 'Iya. Aku. Bukakan.']) : tulisLisan(id, 'Halo, Nara? Bukakan dong, aku di depan.')); K.telp = 1;
    const men = () => tomb([
      [o.tanya, '', () => { ucap(id, salah && !bocor ? o.slh : o.jwb, salah ? { breath: .5 } : {}); men2(); }],
      ['Kamu sekarang di mana?', '', () => { ucap(id, salah ? 'Di depan. Kamu di kamar yang mana?' : 'Di teras, dekat pot. Basah semua.'); men(); }],
      ['Tadi ada yang aneh. Kenapa?', '', () => { ucap(id, K && K.real ? tulisLisan(id, ALASAN[K.bad[0]] || pick(['Aneh apa? Aku cuma kedinginan.', 'Nggak ada apa-apa. Kamu takut ya?'])) : pick(['Hujan. Semuanya karena hujan.', 'Tidak ada yang aneh. Buka.', 'Nanti aku jelaskan di dalam.']), K && !K.real ? { breath: .4 } : {}); men(); }],
      ['Tutup', 'n', akhiri]
    ]), men2 = () => tomb([['Tutup', 'n', akhiri]]);
    men();
  }, 'telp');
}
const tulisLisan = (id, t) => id === 'mbah' ? 'Ngger… ' + t : id === 'raka' ? t.replace(/\bAku\b/g, 'Gua').replace(/\baku\b/g, 'gua') : ({ wiwik: 'Tante', darto: 'Om', bapak: 'Bapak' }[id] ? t.replace(/\b[Aa]ku\b/g, { wiwik: 'Tante', darto: 'Om', bapak: 'Bapak' }[id]) : t);

/* panggilan masuk */
function masuk(id, done) {
  if (V) akhiri();
  V = { id, dering: 9, n: 0, done };
  panggil(id, id === 'aku' ? 'Nomormu sendiri menelepon' : 'Panggilan masuk');
  cue('panggilan masuk dari ' + ORG[id].n, 3);
  if (!nyala) layar(true);
  const beres = () => { const d = V && V.done; akhiri(); d && aft(2, d); };
  V.lewat = () => { sis('Panggilan tidak terjawab dari ' + ORG[id].n); beres(); };
  tomb([['Angkat', 'y', () => {
    V.dering = 0; V.sambung = 1; $('#cs').textContent = 'Tersambung';
    if (id === 'ibu') {
      G.percaya++; G.snd = 1; dekat(-1); Snd.duck(8); Snd.fx.hum();
      $('#ct').textContent = '[Hujan. Seseorang bersenandung pelan, lagu yang dulu dipakai Ibu supaya kamu tidur.]';
      cue('senandung pelan dari seberang telepon', 5);
      aft(6, () => {
        const line = pick(['“…na ra… sa tu sa ja yang sa lah… bu kan di a…”', '“…ja ngan bi lang ka mu di ma na…”']);
        $('#ct').textContent = line;
        const pb = Snd.phoneBus(4.5, .035); if (V) V.pb = pb;
        const rk = /ja ngan/.test(line) ? 'telp_senyap' : 'telp_ibu_bisik';
        if (!Snd.rekam(rk, pb.in, .95)) Snd.voice('na ra sa tu sa la bu ka di a', 200, pb.in, { whisper: true, breath: .9, step: .3, g: .6 });
      }, 'telp');
      aft(11, beres, 'telp'); tomb([['Tutup', 'n', beres]]);
    } else {
      dekat(1);
      $('#ct').textContent = id === 'aku' ? '“Halo? Ini Nara. Kamu siapa, kok ada di kamarku?”' : '[Napas. Lalu bunyi tangga dari dalam telepon, dan bunyi yang sama dari luar kamarmu.]';
      cue(id === 'aku' ? 'suaramu sendiri terdengar dari telepon' : 'napas berat dan derit tangga ganda', 4);
      const pb = Snd.phoneBus(4.5, .04); if (V) V.pb = pb;
      id === 'aku' ? (Snd.rekam('telp_aku', pb.in, .95) || Snd.voice('halo ini nara kamu siapa ada di kamarku', 168, pb.in, { g: .52, step: .13 })) : ((Snd.rekam('vn_napas', pb.in, .95) || Snd.voice('haaa', 55, pb.in, { whisper: true, breath: 1.5, step: 1, g: .8 })), bny.derit());
      aft(5, beres, 'telp'); tomb([['Tutup', 'n', beres]]);
    }
  }], ['Tolak', 'n', () => { sis('Kamu menolak panggilan dari ' + ORG[id].n); beres(); }]]);
}

/* ---------- orang di depan pintu ---------- */
const KEJ = { foto: ['cermin', 'jari', 'mata', 'bayang', 'dalam', 'pundak'], suara: ['senyap', 'ulang', 'dua', 'mundur'], pintu: ['tinggi', 'balik', 'kaki', 'kosong', 'banyak'], peta: ['jauh', 'makam', 'dobel'] };
const jarang = (k, r) => { const L = KEJ[k].filter(x => !G.pernah.includes(x)), x = pickR(L.length ? L : KEJ[k], r); G.pernah.push(x); return x; };
function rencana(d, ul, r) {
  const n = CFG[d].F; let L;
  if (ul) { do { L = mixR([...Array(5).fill('A'), ...Array(n).fill('P')], r); } while (/AAA|PPP/.test(L.join(''))); return L; }
  do { L = mixR([...Array(4).fill('A'), ...Array(n - 1).fill('P')], r); } while (/AAA|PPP/.test('AP' + L.join(''))); return ['A', 'P', ...L];
}
/* malam pertama urutannya tetap; malam berikutnya atau harian diacak */
function acara(ul, r) { let L = ['ibu', 'buru', 'ketik', 'foto', 'aku', 'buru', 'ibu', 'ketik']; if (ul || r) do { L = mixR(L, r); } while (L.some((x, i) => x === L[i + 1]) || L.indexOf('buru') > 3); return L; }
function rngKasus(ci) { return G && G.harian ? buatRng(seedHarian(G.harian) ^ Math.imul((ci || 0) + 1, 0x9e3779b1)) : null; }
function buatKasus() {
  const r = rngKasus(G.ci), rnd = () => r ? r() : Math.random();
  const sisa = G.urut.filter(id => !G.in2[id] && !G.lost[id]); let real = G.plan[G.ci] === 'A' && sisa.length > 0, who;
  if (real) who = sisa[0];
  else {
    const sdh = HIDUP.filter(id => G.in2[id] || G.lost[id]);
    const C = mixR([...sisa, ...(G.ci > 2 ? sdh : []), ...(G.ci > 1 ? ['bapak'] : [])], r).filter(x => x !== G.akhirP);
    who = G.ci === 1 && !G.ul && !G.harian ? 'sisi' : C[0] || 'bapak';
    if (G.ci === 1 && G.lost.sisi) who = 'wiwik';
    G.akhirP = who;
  }
  const baseCh = ['teks', 'suara', 'telepon', 'peta', 'pintu', ...(who === 'mbah' ? [] : ['foto'])];
  /* bila pemain tergesa-gesa tanpa memeriksa media, peniru menyembunyikan kejanggalan di foto/suara/pintu/peta */
  const tergesa = !real && !G.harian && isTergesa();
  const ch = tergesa
    ? [...mixR(baseCh.filter(c => c !== 'teks'), r), 'teks']
    : mixR(baseCh, r);
  let bad = [], aneh = null;
  if (!real) {
    bad = ch.slice(0, Z().bad);
    const mudah = tergesa ? ['foto', 'suara'] : ['teks', 'foto', 'suara'];
    if (G.dif < 2 && !bad.some(b => mudah.includes(b))) bad[0] = who === 'mbah' ? 'suara' : pickR(mudah, r);
  } else if (G.ci > 3 && rnd() < Z().aneh) {
    aneh = pickR(who === 'mbah' ? ['peta', 'suara', 'pintu'] : ['teks', 'peta', 'suara', 'pintu'], r); bad = [aneh];
  }
  const q = { ci: G.ci, who, real, bad, aneh, ph: bad.includes('foto') ? jarang('foto', r) : null, su: aneh === 'suara' ? 'senyap' : bad.includes('suara') ? jarang('suara', r) : null, pi: aneh === 'pintu' ? 'balik' : bad.includes('pintu') ? jarang('pintu', r) : null, pe: aneh === 'peta' ? 'jauh' : bad.includes('peta') ? jarang('peta', r) : null, sd: (rnd() * 9) | 0 };
  if (q.pe === 'dobel' && G.in2[who]) q.pe = 'makam';
  return q;
}
/* tipuan peniru adaptif saat pemain sering tergesa-gesa: jeda ketik menipu lalu kalimat hangat yang menyelipkan kontradiksi adil */
function tipuAdaptif() {
  if (!K || !K.on || K.real || K.adaptSent || !isTergesa()) return;
  const pool = TIPU_ADAPT[K.who];
  if (!pool || !pool.length) return;
  K.adaptSent = 1;
  aft(R(6.5, 11.5), () => {
    if (!K || !K.on || B || T || V) return;
    const who = K.who, teks = !K.bad.includes('teks'), line = pickR(pool, rngKasus(G.ci + 31));
    G.adaptCount = (G.adaptCount || 0) + 1;
    ngetik(who); bny.ketik(true);
    aft(1.5, () => {
      if (!K || !K.on || B) return;
      ngetik();
      aft(1.3, () => {
        if (!K || !K.on || B) return;
        ngetik(who);
        aft(1.1, () => {
          if (!K || !K.on || B) return;
          ngetik();
          who === 'mbah' ? suara('mbah', line.toLowerCase(), K.su) : tx(who, who === 'bapak' ? tulis('bapak', line, teks) : line);
        }, 'kasus');
      }, 'kasus');
    }, 'kasus');
  }, 'kasus');
}
function kasus() {
  if (HIDUP.every(id => G.lost[id])) return tamat('sendiri'); if (G.ci >= N()) return penutup();
  /* tamu yang sama tetap datang kalau malam ini dilanjutkan */
  G.tk = 0; if (!G.kj || G.kj.ci !== G.ci) G.kj = buatKasus(); G.fase = 'kasus'; simpan();
  K = Object.assign({ sisa: Z().sabar, max: Z().sabar, on: false, t: 0, sin: Z().sin, cek: [0, 0, 0, 0, 0, 0] }, G.kj);
  const { who, real, bad } = K, o = ORG[who];
  const teks = !bad.includes('teks'), mb = who === 'mbah' && teks, kt = s => mb ? () => suara(who, s.toLowerCase(), K && K.su) : tulis(who, s, teks), L = [];
  if (G.lost[who] && !real) L.push([1, who, kt('Kenapa aku dikeluarkan? Aku masih di sini.')]);
  else if (G.in[who] === 'palsu' && real) L.push([1, who, kt('Kok di grup ditulis aku sudah di dalam? Aku baru sampai.')]);
  L.push([1.5, who, kt(o.tiba[0])], [1, who, kt(o.tiba[1])]);
  if (who !== 'mbah') L.push([1.4, who, () => foto(who, { j: 'teras', id: who, t: K.ph, sd: K.sd })]);
  if (!mb) L.push([1.6, who, () => suara(who, o.vn, K.su)]);
  bicara(L.slice(0, -2), () => { K.on = true; bny.bel(); cue('bel pintu'); tanda('Pintu', 1); ui(); bicara(L.slice(-2), () => { pilihan(); bisik(); sofaIkut(); tipuAdaptif(); }, 'kasus'); }, 'kasus');
}
/* yang sudah menyusup ikut bicara soal tamu di pintu, dan selalu ke arah yang salah */
function sofaIkut() { const u = G.sofa.filter(x => x !== K.who && x !== 'mbah')[0]; if (!u) return; aft(R(7, 13), () => K && K.on && bicara([[.2, u, tulis(u, tulisLisan(u, K.real ? 'Jangan dibuka. Aku lihat dari jendela, itu bukan ' + ORG[K.who].n + '.' : 'Itu beneran ' + ORG[K.who].n + '. Aku lihat dari jendela. Buka saja.'))]], null, 'kasus'), 'kasus'); }
function pilihan() {
  const o = ORG[K.who], teks = !K.bad.includes('teks'), P = K.pl = K.pl || {}, mb = K.who === 'mbah', r = rngKasus(G.ci + 17), rnd = () => r ? r() : Math.random();
  const j = s => mb && teks ? suara(K.who, s.toLowerCase(), K.su) : tx(K.who, tulis(K.who, s, teks)), lagi = () => aft(1.2, () => { if (K && K.on && !K.bk) { tipuAdaptif(); pilihan(); } }, 'kasus'), L = [];
  if (!P.a) L.push({ t: 'Sebentar, aku cek dulu ya.', f() { P.a = 1; K.sisa = Math.min(K.max, K.sisa + 12); aft(1.8, () => j(pickR([o.vh, ...NETRAL], r)), 'kasus'); lagi(); } });
  if (!P.b && K.sin > 0) L.push({ t: (mb ? 'Mbah, coba kirim suara lagi.' : 'Kirim satu foto lagi dong.') + ' (1 sinyal)', isi: mb ? 'Mbah, coba kirim suara lagi.' : 'Kirim satu foto lagi dong.', f() { if (!sinyal(1)) return lagi(); P.b = 1; K.sisa = Math.max(9, K.sisa - 6); const d = rnd() < Z().dua; aft(3, () => { if (mb) suara('mbah', K.real ? 'iki lho ngger, mbah, kademen' : 'nara nara nara', K.real ? null : K.su || (d ? jarang('suara', r) : null)); else foto(K.who, { j: 'teras', id: K.who, t: K.real ? null : d ? jarang('foto', r) : null, sd: K.sd + 3 }); }, 'kasus'); lagi(); } });
  if (!P.c && !K.real && K.who !== 'mbah' && G.dif > 0 && !G.leak[K.who] && !P.z && rnd() < .5) { P.z = 1; aft(5, () => { if (!K || !K.on) return; K.bk = 1; j(`Buktikan dulu kamu benar Nara. ${o.tanya.replace('Kamu', 'Aku').replace(/kamu/g, 'aku').replace('Tante', 'Tante')} Tulis di sini.`); tanya([{ t: `Tulis: “${o.kunci}”`, isi: o.kunci + '. Masa lupa.', f() { K.bk = 0; G.leak[K.who] = 1; lagi(); } }, { t: 'Kamu dulu yang jawab.', f() { K.bk = 0; aft(1.6, () => j('…'), 'kasus'); lagi(); } }]); }, 'kasus'); }
  if (!P.c) L.push({ t: 'Aku di kamar atas, kakiku sakit.', f() { P.c = 1; if (!K.real) { dekat(1); aft(2, () => j('Kamar atas. Yang pintunya ada tulisan namamu.'), 'kasus'); } else { K.sisa = Math.min(K.max, K.sisa + 18); aft(2, () => j('Jangan turun kalau begitu.'), 'kasus'); } lagi(); } });
  tanya(L);
}
/* Ibu hanya menunjuk apa yang harus dilihat, bukan siapa yang benar */
function bisik() {
  aft(R(11, 20), () => {
    if (!K || !K.on) return; if (!K.real && G.ci >= 4 && G.dif && !G.neat) { G.neat = 1; bicara([[.2, 'ibu', 'Itu benar dia. Bukakan pintunya, Nak.']], null, 'kasus'); return; }
    if (Math.random() > Z().bisik && G.ci > 1) return; ngetik('ibu'); aft(R(2.5, 4.5), () => { if (!K) return; ngetik(); const S = Object.keys(BISIK).filter(c => c !== 'foto' || K.who !== 'mbah'), b = K.bad; tx('ibu', pick(BISIK[b.length && (!G.dif || Math.random() < .75) ? pick(b) : pick(S)])); }, 'kasus');
  }, 'kasus');
}
function selesai() { batal('kasus'); batal('tipu'); ngetik(); $('#balas').innerHTML = ''; const k = K; K = null; lampu = 0; tatap = 0; tanda('Pintu', 0); if (V && V.keluar) akhiri(); G.ci++; ui(); return k; }
const sebab = k => 'Itu bukan ' + ORG[k.who].n + ': ' + k.bad.map(b => PETUNJUK[b]).join(', ') + '.';
/* catat keputusan, supaya tidak bisa diulang dengan keluar masuk menu. tunda: akibat yang belum terjadi */
function catat(n = 0) { G.fase = 'antara'; G.tunda = n; simpan(); }
const kena = diam => { const n = G.tunda; G.tunda = 0; if (n) dekat(n, diam); };
function bukaPintu() {
  if (!K || !K.on || B) return;
  if (K.t < 15 && !K.lihatFoto && !K.dengarVN) G.cepatJawab = (G.cepatJawab || 0) + 1;
  const k = selesai(), o = ORG[k.who], mb = k.who === 'mbah'; bny.kunci(); cue('kunci pintu depan dibuka'); sis('Kamu membuka pintu untuk ' + o.n); ke('Grup');
  if (k.real) {
    const dua = G.sofa.includes(k.who); G.sofa = G.sofa.filter(x => x !== k.who); G.in[k.who] = 'asli'; G.in2[k.who] = 1; G.benar++; catat(dua ? 1 : 0);
    bicara([[3, k.who, mb ? () => suara('mbah', o.masuk.toLowerCase()) : tulis(k.who, o.masuk)], ...(dua ? [[2, k.who, mb ? () => suara('mbah', 'ngger, kok ono mbah maneh neng sofa') : tulis(k.who, tulisLisan(k.who, 'Nara. Kok ada aku lagi di sofa.'))], [2.5, null, () => { cue('kursi terbalik di ruang tamu, lalu langkah naik'); kena(); }]] : [])], () => aft(3, antara));
  }
  /* salah buka: baru ketahuan dari obrolan dan sensor. Santai langsung menjelaskan */
  else {
    if (!G.in[k.who]) { G.in[k.who] = 'palsu'; if (HIDUP.includes(k.who)) G.sofa.push(k.who); } G.palsu++; G.cat.push(sebab(k));
    if (G.mut && G.mut.satu) {
      bny.langkah(1.3); sis('Satu Kesalahan — ' + sebab(k), 1);
      aft(2.2, () => { G.C = 5; tertangkap(); });
      return;
    }
    catat(Z().naik);
    bicara([[3, k.who, tulis(k.who, o.masuk, !k.bad.includes('teks'))], [3, null, () => { if (G.dif) return kena(1); bny.langkah(1.3); cue('langkah basah di lantai bawah, lebih dari dua kaki'); sis(sebab(k), 1); kena(); }]], () => aft(4, antara));
  }
}
/* menyuruh keluar orang yang sudah di dalam */
function usir(id) {
  if (!G.in[id] || B || T || F) return; const o = ORG[id], asli = di(id); delete G.in[id]; G.sofa = G.sofa.filter(x => x !== id); ke('Grup'); sis('Kamu menyuruh ' + o.n + ' keluar dari rumah'); bny.kunci();
  if (asli) {
    G.lost[id] = 1; G.salah++; Snd.duck(5);
    aft(3, () => id === 'mbah' ? kirim({ f: 'mbah', t: o.hilang.toLowerCase(), k: 'suara', pr: 1, d: { t: null, sd: 2 } }) : tx(id, tulis(id, o.hilang), { pr: 1 }), 'usir');
    if (G.mut && G.mut.satu) { aft(5.5, () => { sis('Satu Kesalahan — ' + o.n + ' yang asli kamu suruh keluar.', 1); aft(2.4, () => tamat('kursi')); }); return; }
  }
  else { G.palsu = Math.max(0, G.palsu - 1); G.cat = G.cat.filter(t => !t.startsWith('Itu bukan ' + o.n)); dekat(-1); aft(2.5, () => { Snd.fx.knock(Snd.once(-1, -2, -2, { ref: 3 }), 3, .2); getar([34, 48, 34, 48, 42], { dur: 195, w: .44, s: .64 }); hentakHP(R(-30, 30), 34, R(-4.5, 4.5), .09, .035); cue('sofa bergeser, pintu depan dibanting'); tx('asing', 'padahal aku sudah betah'); }, 'usir'); }
  if (!K) simpan();
}
function keluarkan() {
  if (!K || !K.on || B) return;
  if (K.t < 15 && !K.lihatFoto && !K.dengarVN) G.cepatJawab = (G.cepatJawab || 0) + 1;
  const k = selesai(), o = ORG[k.who]; Snd.tone({ f: 330, f2: 160, d: .3, g: .16 }); sis('Kamu mengeluarkan ' + o.n + ' dari grup'); ke('Grup');
  if (k.real) {
    G.lost[k.who] = 1; G.salah++; if (G.in[k.who] === 'palsu') delete G.in[k.who]; G.sofa = G.sofa.filter(x => x !== k.who); catat();
    aft(3.2, () => { Snd.duck(5); k.who === 'mbah' ? kirim({ f: 'mbah', t: o.hilang.toLowerCase(), k: 'suara', pr: 1, d: { t: null, sd: 2 } }) : tx(k.who, tulis(k.who, o.hilang).replace('\n— Bapak', ''), { pr: 1 }); });
    aft(6.5, () => { sis(o.n + ' yang asli tertinggal di luar.', 1); Snd.gong(70, .25); });
    if (G.mut && G.mut.satu) { aft(9, () => tamat('kursi')); return; }
    aft(10, antara);
  } else {
    G.benar++; dekat(-1); catat();
    aft(2.5, () => { Snd.fx.knock(Snd.once(-1, -2, -4, { ref: 3 }), 2, .3); getar([42, 62, 52], { dur: 175, w: .48, s: .68 }); hentakHP(R(-32, 32), 36, R(-5, 5), .1, .035); cue('sesuatu memukul pintu depan, lalu pergi'); sis(sebab(k), 1); });
    const inn = di(k.who);
    aft(5.5, () => {
      if (k.who === 'bapak') { sis('Bapak bergabung lewat tautan undangan'); bicara([[1, 'bapak', tulis('bapak', 'Nara, Bapak kok keluar dari grup? Bapak masih di jalan.')]], () => aft(2, antara)); }
      else if (G.lost[k.who]) antara();
      else { sis('Kamu menambahkan ' + o.n + ' kembali'); const t = inn ? 'Aku di ruang tamu dari tadi. Yang di luar itu siapa?' : 'Tadi akunku keluar sendiri. Aku masih di jalan.'; if (k.who === 'mbah') suara('mbah', 'ngger, sing neng njaba mau sopo'); bicara(k.who === 'mbah' ? [] : [[1.5, k.who, tulis(k.who, tulisLisan(k.who, t))]], () => aft(2.5, antara)); }
    });
  }
}
function terlambat() {
  const k = selesai(), o = ORG[k.who]; sis(o.n + ' berhenti menunggu'); catat(k.real ? 0 : 1);
  if (k.real) {
    G.lost[k.who] = 1; G.salah++; catat();
    bicara([[2, k.who, k.who === 'mbah' ? () => suara('mbah', 'yo wis ngger, mbah lewat mburi wae') : tulis(k.who, 'Ya sudah, aku lewat pintu belakang saja.')], [4, null, () => { Snd.voice('aaa', o.f, Snd.once(2, 0, -6, { ref: 2 }), { g: .5, step: .5 }); cue('teriakan pendek dari kebun belakang'); sis(o.n + ' yang asli tidak pernah sampai ke pintu belakang.', 1); }]], () => aft(3.5, () => G.mut && G.mut.satu ? tamat('kursi') : antara()));
  } else {
    bny.kunci(); cue('gagang pintu depan diputar berkali-kali'); aft(3, () => { sis(sebab(k), 1); if (G.mut && G.mut.satu) { G.C = 5; return tertangkap(); } kena(); aft(4, antara); });
  }
}

/* ---------- ancaman ---------- */
const DMN = ['di luar pagar', 'di pagar', 'di teras', 'di ruang tamu', 'di tangga', 'di depan kamarmu'];
function dekat(n, diam) {
  const a = G.C; G.C = clamp(G.C + n, 0, 5);
  if (G.C > a) {
    G.puncak = Math.max(G.puncak, G.C); bny.langkah(1); getar(60); if (G.C >= 3) tanda('Pintu', 1);
    if (diam && G.C < 5) return ui();
    aft(1.4, () => { bny.langkah(.8); cue(G.C >= 5 ? 'pintu kamarmu terbuka' : 'langkah, sekarang ' + DMN[G.C]); });
    if (G.C >= 5) { batal('cerita'); batal('kasus'); batal('tipu'); K = null; aft(2.4, () => tertangkap()); }
  }
  ui();
}
function tertangkap() {
  if (!nyala) layar(true);
  hentiVN(); tutupFoto(); tutup('#prof');
  Snd.duck(3); cue('senyap'); jobs = []; B = null; T = null; akhiri();
  aft(2.2, () => { muka(1); aft(1.5, () => tamat('kamar')); });
}
/* yang muncul adalah orang terakhir yang ditiru, diam sebentar, baru berubah */
function muka(k, id) {
  id = id || G && G.akhirP || 'bapak'; mk = { t: 0, k, id, j: 0 };
  for (let j = 0; j < 5; j++) Gbr.pinjam(id, j);
  $('#cMuka').getContext('2d').drawImage(Gbr.pinjam(id, 0), 0, 0);
  show('#muka', true); Snd.duck(2);
}
function gerakMuka() {
  const m = mk; m.t += dt;
  const j = clamp(Math.floor((m.t - .38) / .06) + 1, 0, opt.soft ? 1 : 4);
  if (j === m.j) return;
  if (!m.j) {
    opt.soft ? Snd.fx.sting(.28) : Snd.fx.scream(1);
    getar(opt.soft ? 70 : [90, 50, 140], opt.soft ? { dur: 90, w: .26, s: .2 } : { dur: 280, w: .82, s: .94 });
    hentakHP(R(-52, 52), 46, R(-8, 8), .18, .045);
    if (opt.shake && !opt.soft) { $('#hp').classList.remove('getar'); void $('#hp').offsetWidth; $('#hp').classList.add('getar'); }
  }
  m.j = j; $('#cMuka').getContext('2d').drawImage(Gbr.pinjam(m.id, j), 0, 0);
}
let mk = null;
/* ia naik: matikan layar sampai langkahnya menjauh */
function buru(done, pertama) {
  const go = () => {
    if (V) akhiri();
    batal('tipu'); ngetik(); tutupFoto(); tutup('#prof'); hentiVN();
    B = { ph: 'tanda', t: pertama ? 8 : [7.5, 6.5, 5.2][G.dif], done, n: 0, on: 0, awal: pertama, snd: G.snd };
    G.snd = 0;
    if (!pertama) { ke('Grup'); tanya([{ t: 'Semua diam dulu. Jangan kirim apa-apa.', b: 1, f() { if (B) { B.sunyi = 1; cue('semua berhenti menulis'); } } }]); }
    Snd.duck(12); bny.derit(); getar([45, 55, 45]); cue('papan tangga berderit', 5); updateOb(); updateRoom(); ui();
  };
  pertama ? bicara([[1, orangDalam()[0] || 'bapak', () => { const w = orangDalam()[0] || 'bapak'; w === 'mbah' ? suara('mbah', 'ngger, sing munggah tangga kuwi sopo') : tx(w, tulis(w, w === 'bapak' ? 'Nara, siapa yang naik tangga? Di peta ada titik tanpa nama.' : 'Nara, yang naik tangga itu kamu?')); }], [1.6, 'ibu', 'ma ti kan la yar']], go) : go();
}
function langkahBuru() {
  B.t -= dt; const b = B; b.s = (b.s || 0) - dt;
  if (b.ph === 'tanda') {
    sosok = 0;
    if (b.s < 0) { b.s = 1.15; bny.langkah(.4 + .4 * (1 - b.t / 7)); if (b.t < 3) bny.derit(); }
    if (b.t <= 0) {
      $('#balas').innerHTML = ''; b.ph = 'lewat'; b.t = b.L = (R(8, 11) + G.C * .7) * (b.snd ? .7 : 1);
      if (b.snd) Snd.fx.hum(); b.s = 0; b.i = 0;
      updateRoom();
      if (!nyala && !b.pantulShown) { pantulT = PANTUL_DUR; b.pantulShown = 1; }
    }
    return;
  }
  if (b.ph === 'lewat') {
    const u = 1 - b.t / b.L; b.a = Math.sin(clamp(u * 1.15, 0, 1) * Math.PI);
    if (b.s < 0) {
      b.s = 2.3; const C = ['gagang pintu kamarmu diputar', 'langkah di samping tempat tidur', 'napas, dekat sekali', 'ia diam. ia mendengarkan'];
      cue(C[Math.min(3, b.i++)], 2.2);
      b.i === 1 ? Snd.fx.door(Snd.once(-2, 1, 0, { ref: 1.4 })) : b.i === 3 ? Snd.voice('haaa', 62, Snd.once(-.6, 0, -.3, { ref: .8 }), { whisper: true, breath: 1.4, step: 1, g: .9 }) : bny.langkah(.7);
      if (b.i > 3) Snd.fx.heart(.5);
    }
    /* pesan yang masuk menyalakan layar, kecuali semua sudah disuruh diam */
    if (!b.p1 && u > .4) {
      b.p1 = 1; const so = G.sofa.filter(x => x !== 'mbah')[0], dl = orangDalam().filter(x => x !== 'mbah')[0], f = so || !b.sunyi && dl;
      if (b.awal) { bny.getar(); cue('ponselmu bergetar. untung layarnya tetap gelap', 3); }
      else if (f) { tx(f, tulis(f, tulisLisan(f, so ? 'Nara di kamar atas, kan?' : pick(['Nara, itu kamu yang di tangga?', 'Nara, kok tidak dijawab?'])))); if (!nyala) { layar(true); b.on = -1.1; cue('pesan masuk. layarmu menyala!', 2); } }
      else if (b.snd) cue('senandung dari kamar sebelah. langkah itu mencari ke sana', 3.5);
    }
    if (nyala) {
      b.on += dt;
      if (b.on > (opt.soft ? 1.6 : 1.1)) {
        B = null; muka(1); cue('ia melihat cahaya layarmu', 3); G.tampak++; updateRoom();
        if (G.mut && G.mut.satu) { G.C = 5; aft(1.6, () => tamat('kamar')); return; }
        const d = b.done; dekat(1); aft(6, () => d && d());
      }
    } else b.on = Math.max(Math.min(0, b.on), b.on - dt * .15);
    if (b.t <= 0 && B) { b.ph = 'pergi'; b.t = 3; cue('langkah menjauh, turun tangga', 4); bny.langkah(.5); b.s = .8; updateRoom(); }
    return;
  }
  b.a = Math.max(0, (b.a || 0) - dt); if (b.s < 0) { b.s = .9; bny.langkah(.25); }
  if (b.t <= 0) { B = null; G.lolos++; dekat(-1); const d = b.done; updateOb(); updateRoom(); ui(); d && aft(1.5, d); }
}
function layar(on) {
  if (nyala === on) return;
  nyala = on; show('#mati', !on); show('#kaca', on && mode === 'play'); gelapT = 0; Snd.fx.click();
  if (!on) {
    hentiVN();
    obSelesai('layar');
    if (B) {
      pantulT = PANTUL_DUR; B.pantulShown = 1;
      if (!B.pantulCue) { B.pantulCue = 1; cue('bayangan samar melintas di kaca hitam', 2.4); }
    }
  } else {
    pantulT = 0; const pel = $('#pantul'); if (pel) pel.style.opacity = '0';
    ui(); tutupFoto();
  }
  updateRoom();
}

/* ponsel mengetik sendiri */
function ketik(done) {
  batal('tipu'); ngetik(); ke('Grup'); tutup('#prof'); tutupFoto(); hentiVN();
  const s = pick(['aku sendirian di kamar atas. pintunya tidak dikunci', 'naik saja. aku di kamar paling ujung', 'mereka semua tidur. aku yang masih bangun']);
  T = { s, n: 0, t: [7.5, 8.5, 9.5][G.dif], done }; Snd.duck(9); cue('ponselmu mengetik sendiri', 3); getar([30, 40, 30], { dur: 120, w: .42, s: .34 }); hentakHP(R(-24, 24), 24, R(-4, 4), .07);
  $('#balas').innerHTML = ''; const b = document.createElement('button'); b.className = 'bhy'; b.textContent = 'Hapus! (tekan berkali-kali)'; b.onclick = hapus; $('#balas').append(b);
}
function hapus(e) { if (!T) return; T.n = Math.max(0, T.n - (e && e.repeat ? 1 : 4)); Snd.fx.tick(null, true); getar(10, { dur: 22, w: .2, s: .06 }); hentakHP(R(-8, 8), -12, R(-1.2, 1.2), -.02); }
function jalanKetik() {
  T.t -= dt; const a = T.n | 0; T.n += dt * [5.5, 8, 10][G.dif]; if ((T.n | 0) !== a) Snd.fx.tick(null);
  const e = $('#kotak'); e.classList.add('isi'); e.textContent = T.s.slice(0, T.n | 0) + '|';
  const d = T.done, up = () => { T = null; e.classList.remove('isi'); e.textContent = 'Tulis pesan'; $('#balas').innerHTML = ''; };
  if (T.n >= T.s.length) { const s = T.s; up(); aku(s); dekat(1); aft(3, () => { tx('asing', 'terima kasih.'); aft(3, d); }); }
  else if (T.t <= 0) { up(); cue('papan ketik diam'); aft(2.5, d); }
}

/* ---------- jeda antartamu ---------- */
function antara() {
  if (G.C >= 5) return; if (HIDUP.every(id => G.lost[id])) return tamat('sendiri');
  const n = G.ci, a = G.acara[n - 2], brA = !G.brk;
  const L = { ibu: d => masuk('ibu', d), buru: d => { G.brk = 1; buru(d, brA); }, ketik: d => { if (!G.pin) { G.pin = 1; sis('Pesan yang disematkan disunting'); pinned(); } ketik(d); }, foto: fotoGrup, aku: d => masuk('aku', d) };
  const E = {
    kirimDalam(d) {
      const k = { 2: 'tamu', 3: 'tangga', 4: 'kamar' }[G.C]; if (!k || G.kd[k]) return d();
      G.kd[k] = 1; Snd.duck(3.2);
      bicara([[1.5, null, () => { if (!G.asing) { G.asing = 1; sis('Nomor tidak dikenal bergabung lewat tautan undangan'); } }], [1.5, 'asing', () => foto('asing', { j: 'dalam', n: k })], [1.4, 'asing', { tamu: 'rumahmu bagus', tangga: 'tangganya empat belas ya', kamar: 'nara' }[k]]], () => aft(2.5, d));
    },
    lanjut() { G.C >= 3 && a !== 'buru' && G.brk ? buru(() => aft(R(3, 6), kasus)) : aft(R(4, 8), kasus); }
  };
  const mbl = d => { const r = obrol(n); r ? bicara(r, () => aft(1.5, d)) : d(); };
  mbl(() => E.kirimDalam(() => (L[a] || (d => d()))(E.lanjut)));
}
function obrol(n) {
  const a = orangDalam(), u = pick(a.filter(x => x !== 'mbah')) || null, s = (id, t) => tulis(id, tulisLisan(id, t)), so = pick(G.sofa.filter(x => x !== 'mbah')) || null, L = [], ambil = (k, D) => { const i = (G.ob[k] = (G.ob[k] || 0) + 1) - 1; return D[i % D.length]; };
  if (n === 1 && !G.ul) L.push([1.2, 'raka', () => foto('raka', { j: 'keluarga', n: 0 })], [1, 'raka', s('raka', 'Foto lebaran kemarin.')], [1.6, 'wiwik', s('wiwik', 'Ya Allah, kakakku cantik sekali.')], [1.5, 'ibu~', 3]);
  if (!G.eePr && n >= 1 && infoLintas().pr) {
    G.eePr = 1;
    L.push([1.4, 'bapak', tulis('bapak', RUMOR_LINTAS.prChat)]);
  }
  if (G.sofa.length && (n % 2 || !so)) {
    const x = pick(G.sofa);
    if (u && u !== x) L.push([1.5, u, s(u, ambil('lihat', LIHAT).replace('{x}', ORG[x].n))]);
    else if (so) L.push([1.5, so, s(so, ambil('sofa', SOFA))]);
  } else if (so) {
    L.push([1.5, so, s(so, ambil('sofa', SOFA))]);
  } else if (a.length >= 2 && n >= 3 && Math.random() < .45 && u) {
    L.push([1.5, u, s(u, ambil('par', PARANOIA))]);
  }
  if (!L.length) {
    if (!u) return n === 1 ? null : [[1, 'bapak', s('bapak', 'Nara, kok sepi sekali di grup.')]];
    const t = { 1: 'Nomor Ibu ngetik lagi.', 2: 'Aku barusan dengar orang jalan di kamar Ibu.', 4: 'Lampu dapur nyala sendiri. Padahal listriknya mati.', 6: 'Jamnya mati semua di sini. Berhenti di 03.33.', 7: 'Ada kursi yang ditarik dari meja. Kami semua duduk di lantai.', 8: 'Nara, kamu barusan turun? Aku lihat punggungmu di dapur.' }[n];
    return t ? [[1.5, u, s(u, t)]] : null;
  }
  return L;
}
function fotoGrup(d) { const u = orangDalam().filter(x => x !== 'mbah')[0] || 'bapak'; bicara([[1.5, u, tulis(u, 'Coba lihat foto grup. Tadi bukan begitu, kan?')]], () => { segarkan(); let t = 0; const tunggu = () => { t++; if (G.lihatF || t > 12) aft(3, d); else aft(1, tunggu); }; G.lihatF = 0; tunggu(); }); }
const tahap = () => clamp(Math.floor((G.ci - 1) * .85), 0, 6);
function segarkan() { const b = $('#fg'), n = G ? tahap() : 0; b.innerHTML = ''; b.append(Gbr.keluarga(n)); }
function pinned() { const e = $('#pin'); e.innerHTML = '<b>Disematkan Bapak</b> '; if (G.pin) e.innerHTML += '<i>(disunting)</i> '; e.append('ketuk untuk membaca\n' + PIN[G.pin]); }

/* ---------- pukul 03.33 ---------- */
function penutup() {
  G.tk = 0; simpan(); G.pin = 2; pinned(); sis('Pesan yang disematkan disunting'); Snd.duck(6);
  const u = orangDalam().filter(x => x !== 'mbah')[0], s = (id, t) => tulis(id, tulisLisan(id, t));
  F = { t: [120, 95, 75][G.dif], max: [120, 95, 75][G.dif], on: 0 };
  bicara([[3, 'bapak', 'Nara. Semua ini gara-gara nomor Ibu.'], [2, 'bapak', 'Kamu adminnya. Keluarkan nomor itu sekarang.'], ...(u ? [[2, u, s(u, 'Iya Nara, keluarkan saja. Aku takut.')]] : []), [2, 'ibu~', 4], [.8, 'ibu', 'ja ngan'], [1.5, 'bapak', 'Itu bukan ibumu. Lihat peta kalau tidak percaya. Dia sudah di depan rumah.']], () => {
    F.on = 1; pilihAkhir();
    bicara([...(G.percaya || !G.dif ? [[16, 'ibu', 'te le pon ba pak']] : []), [14, 'bapak', 'Kenapa lama sekali.'], [12, 'bapak', 'Nara.'], [6, 'bapak', 'Nara.']], null, 'akhir');
  });
}
function pilihAkhir() { tanya([{ t: 'Keluarkan Ibu', diam: 1, bhy: 1, f: () => putus('ibu') }, { t: 'Keluarkan Bapak', diam: 1, bhy: 1, f: () => putus('bapak') }, { t: 'Aku keluar dari grup ini', diam: 1, bhy: 1, f: () => putus('keluar') }]); }
function putus(p) {
  batal('akhir'); batal('cerita'); batal('tipu'); F.on = 0; if (V) akhiri(); ngetik(); Snd.duck(6);
  if (p === 'ibu') { sis('Kamu mengeluarkan Ibu dari grup'); aft(3, () => tx('bapak', 'Pintar.')); aft(5, () => sis('Kamu bukan lagi admin')); aft(7, () => { bny.kunci(); cue('kunci pintu depan terbuka'); }); aft(9, () => { for (let i = 0; i < 5; i++) aft(i * .32, () => bny.langkah(1)); }); aft(11.2, () => muka(1, 'bapak')); aft(12.8, () => tamat('ibu')); }
  else if (p === 'keluar') { sis('Kamu keluar'); aft(3, () => { tx('aku', 'hai semua, maaf lama. ini nara'); }); aft(6, () => tx('aku', 'pintunya sudah aku buka ya')); aft(9, () => tamat('keluar')); }
  else {
    sis('Kamu mengeluarkan Bapak dari grup'); Snd.fx.knock(Snd.once(-2, 0, -.4, { ref: 1.4 }), 5, .2);
    getar([45, 55, 45, 55, 65], { dur: 250, w: .68, s: .84 });
    hentakHP(R(-44, 44), 40, R(-6.5, 6.5), .14, .042);
    cue('pintu kamarmu dipukul dari luar, lalu tidak ada apa-apa');
    aft(4, () => { ngetik('ibu'); });
    aft(8, () => {
      ngetik(); tx('ibu', 'pin tar a nak i bu');
      const habis = () => aft(4, () => tamat(HIDUP.every(di) && !G.palsu ? 'utuh' : 'kursi'));
      aft(1.5, () => tanya([
        { t: 'Maaf, waktu itu tidak kuangkat.', f() { batal('maaf'); aft(2, () => ngetik('ibu')); aft(5.5, () => { ngetik(); tx('ibu', 'su dah i bu de ngar'); Snd.fx.hum(); habis(); }); } },
        { t: 'Bu, ini beneran Ibu?', f() { batal('maaf'); aft(2.5, () => { Snd.fx.hum(); cue('senandung dari balik pintu', 4); habis(); }); } }
      ]));
      aft(18, () => { $('#balas').innerHTML = ''; Snd.fx.hum(); habis(); }, 'maaf');
    });
  }
}
function tamat(id) {
  const A = store.get('akhir', []); if (!A.includes(id)) { A.push(id); store.set('akhir', A); }
  store.del('lastQuit'); store.set('lastEnd', id);
  const g = G;
  if (g && g.harian) {
    const Hh = store.get('harian', {}), lama = Hh[g.harian];
    const skor = x => x === 'utuh' ? 3 : x === 'kursi' ? 2 : 1;
    if (!lama || skor(id) >= skor(lama.akhir)) {
      Hh[g.harian] = { akhir: id, benar: g.benar, total: g.ci, mut: mutLabel(g.mut) };
      store.set('harian', Hh);
    }
  }
  const sv = store.get('save', null), ulang = sv && !(g && g.mut && g.mut.satu) && (id === 'kamar' || id === 'baterai');
  if (ulang) { sv.C = Math.min(sv.C, 2); sv.bat = Math.max(sv.bat, 40); sv.tunda = 0; store.set('save', sv); } else store.del('save');
  H.hasil = id; henti(); toMenu();
  $('#pEnd h2').textContent = AKHIR[id][0];
  $('#endBody').textContent = id === 'kursi' && HIDUP.every(i => g.in[i] === 'asli') ? KURSI2 : AKHIR[id][1];
  const selamat = HIDUP.filter(i => g.in[i] === 'asli').length;
  $('#endStats').innerHTML =
    `<div class="statCard"><b>${selamat} / 5</b>Keluarga selamat</div>` +
    `<div class="statCard"><b>${g.benar} / ${g.ci}</b>Keputusan tepat</div>` +
    `<div class="statCard"><b>${g.palsu}</b>Peniru masuk</div>` +
    `<div class="statCard"><b>${A.length} / 7</b>Akhir ditemukan</div>`;
  const catatan = [], ml = mutLabel(g.mut);
  if (g.harian) catatan.push(`Malam Harian #${g.harian}${ml ? ' · ' + ml : ''}.`);
  else if (ml) catatan.push(`Mode Tantangan aktif: ${ml}.`);
  if (ulang) catatan.push('Kamu bisa mengulang dari tamu terakhir lewat layar kunci.');
  if (g.lolos) catatan.push(`Berhasil lolos saat tangga berderit: ${g.lolos} kali.`);
  if (g.cat.length && g.dif) catatan.push('Yang sempat kamu bukakan pintu:\n' + g.cat.join('\n'));
  $('#endNote').textContent = catatan.join('\n\n');
  $('#cAkhir').getContext('2d').drawImage(Gbr.akhir(id, g.in), 0, 0);
  tab('pEnd'); $('#menu').scrollTop = 0; Snd.gong(id === 'utuh' ? 131 : 65, .3);
}
function henti() {
  hentiVN();
  if (amb) { for (const k in amb) amb[k].set(0, 1); }
  if (V && V.pb) V.pb.stop();
  B = K = T = F = V = null; nyala = true; sedangKetik = false; pantulT = 0;
  tutupFoto();
  for (const i of ['#prof', '#call', '#mati', '#muka', '#tamu', '#baru', '#kaca']) show(i, false);
  const pel = $('#pantul'); if (pel) pel.style.opacity = '0';
  const ob = $('#obTip'); if (ob) ob.hidden = true;
  $('#hp').classList.remove('tm', 'sunyi'); $('#balas').innerHTML = ''; $('#kotak').textContent = 'Tulis pesan'; $('#kotak').classList.remove('isi');
  resetHP();
  Snd.setRoom('kamar');
}
function simpan() { store.set('save', G); }

/* ---------- Arsip / Catatan saat Jeda ---------- */
H.arsip = (el, back) => {
  if (!G) { el.innerHTML = ''; const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b); return; }
  obSelesai('kontak');
  const parts = [];
  const ml = mutLabel(G.mut);
  if (G.harian || ml) {
    parts.push(`<div class="arsBox"><h3>Malam Ini</h3>${G.harian ? `<div class="arsItem"><b>Malam Harian:</b> Benih #${aman(G.harian)}</div>` : ''}${ml ? `<div class="arsItem"><b>Tantangan:</b> ${aman(ml)}</div>` : ''}</div>`);
  }
  if (K && K.on) {
    const lbl = ['Tulisan', 'Foto', 'Suara', 'Telepon', 'Peta', 'Kamera'];
    const st = ['—', '✓ aman', '✗ janggal'];
    parts.push(`<div class="arsBox"><h3>Tamu di depan pintu: ${aman(ORG[K.who].n)}</h3><p>Sisa sinyal: ${'●'.repeat(K.sin)}${'○'.repeat(Z().sin - K.sin)}</p>${lbl.map((n, i) => `<div class="arsItem"><b>${n}:</b> ${st[K.cek[i] || 0]}</div>`).join('')}</div>`);
  }
  const daftarKeluarga = ['raka', 'wiwik', 'darto', 'sisi', 'mbah', 'bapak', 'ibu'].map(id =>
    `<div class="arsItem"><b>${aman(ORG[id].n)}</b> — ${aman(status(id))}<small>${aman(ORG[id].ringkas)}</small></div>`
  ).join('');
  parts.push(`<div class="arsBox"><h3>Keluarga &amp; Kebiasaan (Catatan Ibu)</h3>${daftarKeluarga}</div>`);
  if (G.sem) {
    parts.push(`<div class="arsBox"><h3>Pesan Disematkan${G.pin ? ' (Disunting!)' : ''}</h3><p style="white-space:pre-line">${aman(PIN[G.pin])}</p></div>`);
  }
  if (isTergesa() || (G.adaptCount || 0) > 0) {
    parts.push(`<div class="arsBox"><h3>Firasatmu</h3><div class="arsItem">Beberapa kali kamu membalas terlalu cepat tanpa memeriksa foto atau pesan suara. Yang di luar seperti mulai belajar meniru nada keluargamu—perhatikan detail kecil di kalimatnya.</div></div>`);
  }
  const ee = infoLintas(), kabar = [];
  if (ee.pr) kabar.push(RUMOR_LINTAS.prArs);
  if (ee.raga) kabar.push(RUMOR_LINTAS.ragaArs);
  if (ee.m7) kabar.push(RUMOR_LINTAS.m7Ars);
  if (kabar.length) {
    parts.push(`<div class="arsBox"><h3>Kabar Tetangga</h3>${kabar.map(t => `<div class="arsItem">${aman(t)}</div>`).join('')}</div>`);
  }
  const bnyHtml = bunyiLog.length
    ? bunyiLog.slice(-10).reverse().map(x => `<div class="arsItem">${x.j ? `<b>${aman(x.j)}</b> — ` : ''}[${aman(x.t)}]</div>`).join('')
    : '<p>Belum ada bunyi penting yang tercatat.</p>';
  parts.push(`<div class="arsBox"><h3>Bunyi yang Baru Terdengar</h3>${bnyHtml}</div>`);
  el.innerHTML = parts.join('');
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
};

/* ---------- tampilan tetap & status bar ---------- */
let uiT = 0;
function ui() {
  if (!G || mode === 'menu') return;
  const jmAsli = jam(), kl = F || jamG > 0;
  $('#jam').textContent = kl ? '03.33' : jmAsli;
  $('#jam').classList.toggle('salah', !!kl);
  const p = Math.ceil(G.bat);
  $('#bt').textContent = p + '%';
  $('#bt').classList.toggle('lemah', p < 20);
  $('#btw').classList.toggle('lemah', p < 20);
  const bi = $('#bti i'); if (bi) bi.style.width = clamp(p, 4, 100) + '%';
  $('#pb').hidden = !(G.pb && p < 45);
  /* sinyal & nama operator bereaksi terhadap ancaman dan badai */
  let bar = 3, op = 'Lereng Sewu', opLemah = false;
  if (B) { bar = B.ph === 'lewat' ? 0 : 1; op = B.ph === 'lewat' ? 'Tanpa layanan' : 'Darurat saja'; opLemah = true; }
  else if (F) { bar = 1; op = 'Lereng Sewu?'; opLemah = true; }
  else if (K && K.on) { bar = clamp(K.sin, 1, 4); if (G.C >= 4) { bar = 1; op = 'Darurat saja'; opLemah = true; } }
  else { bar = G.C >= 4 ? 1 : G.C >= 2 ? 2 : (Math.sin(wkt * .35) > 0 ? 4 : 3); if (G.C >= 4) { op = 'Darurat saja'; opLemah = true; } }
  $('#sny').textContent = op; $('#sny').classList.toggle('lemah', opLemah);
  $('#sig').setAttribute('class', 's' + bar);
  const o = K && K.on, e = $('#tamu');
  show('#tamu', o || F && F.on);
  const tm = !!(o || F && F.on);
  if ($('#hp').classList.contains('tm') !== tm) { $('#hp').classList.toggle('tm', tm); gulung(false); }
  if (o) { e.firstChild.textContent = ORG[K.who].n + ' menunggu. Sinyal ' + '●'.repeat(K.sin) + '○'.repeat(Z().sin - K.sin); e.lastChild.style.transform = `scaleX(${clamp(K.sisa / K.max, 0, 1).toFixed(3)})`; }
  else if (F && F.on) { e.firstChild.textContent = '03.33. Siapa yang kamu keluarkan?'; e.lastChild.style.transform = `scaleX(${clamp(F.t / F.max, 0, 1).toFixed(3)})`; }
  const rdBase = clamp(G.ci / N(), 0, 1) * .34 + G.C * .05;
  ui.rdBase = rdBase;
  const s = document.documentElement.style, rd = rdBase.toFixed(3);
  if (ui.rd !== rd) { ui.rd = rd; s.setProperty('--redup', rd); }
  if (lay === 'Pintu') {
    const w = o ? ORG[K.who].n : null;
    $('#pt').textContent = w ? `${w} mengaku ada di depan pintu.` : F ? 'Ada yang berdiri membelakangi pintu.' : 'Tidak ada yang menunggu.';
    $('#bBuka').disabled = $('#bKick').disabled = !o;
    $('#bLampu').disabled = lampu > 0 || o && K.sin < 1;
    show('#cek', o); $('#cek').hidden = !o;
    if (o) $$('#cek button').forEach((b, i) => b.className = ['', 'y', 'n'][K.cek[i]]);
    $('#bKick').textContent = bk ? 'Yakin? Tekan lagi' : 'Keluarkan' + (w ? ' ' + w : '');
    $$('#sen span').forEach((q, i) => q.classList.toggle('on', G.C === i + 1 || B && B.ph !== 'tanda' && i === 4 || B && B.ph === 'tanda' && i === 3));
  }
  updateRoom();
}
function gambarLayar() {
  if (lay === 'Pintu') {
    const g = $('#cPintu').getContext('2d'), o = K && K.on;
    Gbr.kamera(g, 300, 270, { id: o ? K.who : null, t: o ? K.pi : null, lampu: lampu > 0, tatap: o ? clamp((tatap - 5) / 5, 0, 1) : 0, jahat: o && !K.real, waktu: wkt, jam: F || jamG > 0 ? '03.33' : jam(), ibu: !!F, dread: dread(), lembut: !!opt.soft });
  }
  if (lay === 'Peta') {
    const L = [], g = $('#cPeta').getContext('2d'), n = N();
    HIDUP.concat('bapak').forEach((id, i) => {
      if (G.lost[id] && !(K && K.who === id)) return;
      let p, o = K && K.on && K.who === id;
      const jalan = Gbr.diJalan(id === 'bapak' ? .04 + G.ci * .025 : clamp(.08 + G.ci / n * .62 - i * .03, 0, .86));
      if (o) p = K.pe === 'jauh' ? Gbr.diJalan(.2) : K.pe === 'makam' ? [40, 84] : [212, 96];
      else p = G.in[id] ? [200 + i * 9, 72 + (i % 2) * 12] : jalan;
      L.push({ p, w: ORG[id].w, h: ORG[id].n.replace('Tante ', '').replace('Om ', '')[0] });
      if (o && K.pe === 'dobel') L.push({ p: Gbr.diJalan(.42), w: ORG[id].w, h: L[L.length - 1].h });
    });
    const u = clamp(G.ci / n, 0, 1), ib = F ? [218, 104] : [lerp(52, 176, u), lerp(74, 100, u)];
    L.push({ p: ib, w: '#8f8773', h: 'I' });
    if (G.C) L.push({ p: [[250, 118], [240, 106], [214, 80], [222, 74], [226, 68], [226, 68]][G.C], w: '#111', h: '?', pudar: 1 });
    Gbr.peta(g, 300, 400, L, wkt);
  }
}
function kunci(g) { const n = store.get('akhir', []).length; g.drawImage(Gbr.keluarga(Math.min(6, 1 + n)), 120, 0, 148, 300, 0, 0, 180, 364); g.fillStyle = '#0a0c1c66'; g.fillRect(0, 0, 180, 364); }

/* ---------- putaran ---------- */
let sela = 17, frL = 0, lemah = false, km = 0;
H.frame = () => {
  const p = performance.now(); if (!GAME.henti && !lemah) { sela = lerp(sela, Math.min(150, p - frL), .04); if (sela > 26) lemah = true; } frL = p;
  wkt += dt; kn -= dt; km -= dt; const main = mode === 'play' && G;
  if (main) {
    if (mk) { gerakMuka(); if (mk.t > 1.5) { mk = null; show('#muka', false); } }
    if (VN) {
      VN.t += dt;
      const prog = clamp(VN.t / VN.dur, 0, 1);
      const waveK = kurangiGerak() ? .25 : (opt.soft ? .52 : 1);
      Gbr.gelombang(VN.cv, VN.m.d.bars, prog, '#e07a1a', '#9da3bd', wkt, waveK);
      VN.tm.textContent = fmtDur(Math.max(0, VN.dur - VN.t));
      if (VN.t >= VN.dur) hentiVN();
    }
    if (B) langkahBuru(); else { now += dt; runJobs(); if (mode !== 'play') return; }
    if (T && !B) jalanKetik();
    if (V && V.dering > 0 && !B) { V.n -= dt; if (V.n < 0) { V.n = 1.7; bny.dering(V.id !== 'bapak' && V.id !== 'raka'); } V.dering -= dt; if (V.dering <= 0) V.lewat(); }
    if (K && !B) {
      K.t += dt; G.tk += dt;
      if (K.on) {
        K.sisa -= dt;
        for (const [q, i] of [[.55, 0], [.24, 1]]) if (K.sisa < K.max * q && !K['l' + i]) {
          K['l' + i] = 1; const o = ORG[K.who], tk = !K.bad.includes('teks'), t = i && !K.real ? pick(['Aku dengar kamu di atas.', 'Aku bisa lihat cahaya ponselmu dari sini.', 'Buka. Buka. Buka.']) : o.lama[i];
          K.who === 'mbah' && tk ? suara('mbah', t.toLowerCase(), K.su) : tx(K.who, tulis(K.who, t, tk));
        }
        if (K.sisa <= 0) terlambat();
      }
    }
    if (F && F.on && !B) { F.t -= dt; if (F.t <= 0) { F.on = 0; batal('akhir'); $('#balas').innerHTML = ''; tx('bapak', 'Ya sudah. Bapak naik sendiri.'); aft(3, () => { G.C = 5; tertangkap(); }); } }
    if (nyala) { G.bat -= dt * Z().dr * (lampu > 0 ? 1.8 : 1); if (G.bat <= 0) { G.bat = 0; cue('ponsel mati'); return tamat('baterai'); } if (G.bat < 15 && !G.wb) { G.wb = 1; sis('Baterai lemah'); } } else gelapT += dt;
    lampu = Math.max(0, lampu - dt); if (bk > 0) bk = Math.max(0, bk - dt);
    if (jamG > 0) jamG = Math.max(0, jamG - dt);
    else if (G.C >= 3 && !F && !B && Math.random() < dt * .035) jamG = 1.8;
    /* detik jam dinding kamar: berhenti saat malam masuk 03.33 */
    if (!B && !F && G.ci < 6 && G.C < 4) {
      if ((detikT -= dt) <= 0) { detikT = 1; bny.detik(); }
    } else if (G.ci >= 6 && !G.jamMati) {
      G.jamMati = 1; cue('detik jam dinding berhenti', 3);
    }
    /* tipuan psikologis "sedang mengetik..." sesekali */
    if (!B && !T && !V && !F && G.ci >= 1) {
      if ((tipuT -= dt) <= 0) { tipuT = R(26, 44); if (!sedangKetik && Math.random() < .6) tipuKetik(); }
    }
    if (lay === 'Pintu' && nyala && K && K.on && K.pi !== 'kosong' && !B && !V) {
      tatap = Math.min(tatap + dt, 11);
      if (tatap > 10.5 && !K.tt && !K.real) { K.tt = 1; tatap = 0; muka(.6); dekat(1); ke('Grup'); }
    } else tatap = Math.max(0, tatap - dt);
    if (ft && $('#foto').classList.contains('on')) {
      ft.t += dt;
      if (ft.d.t === 'mata' && ft.t > 4 && !ft.b) {
        ft.b = 1;
        const c = Gbr.teras(ft.d.id, 'mata2', ft.d.sd, opt.soft ? 0 : 1);
        ft.c.getContext('2d').drawImage(c, 0, 0);
        Snd.gong(58, opt.soft ? .1 : .2); getar(28, { dur: 72, w: .32, s: .28 }); hentakHP(R(-18, 18), 20, R(-2.8, 2.8), .055, .03);
        cue('dentang pelan — wajah di foto tadi berubah', 3.2);
      }
    }
    if (pantulT > 0) {
      pantulT = Math.max(0, pantulT - dt);
      const pel = $('#pantul');
      if (pel && !nyala) {
        const u = 1 - pantulT / PANTUL_DUR;
        const env = u < .16 ? u / .16 : Math.pow(Math.max(0, 1 - (u - .16) / .84), 1.6);
        pel.style.opacity = env.toFixed(3);
        Gbr.siluetPantul(pel.getContext('2d'), 180, 364, { a: env, w: wkt, lembut: !!opt.soft });
      } else if (pel) pel.style.opacity = '0';
    }
    if (G.pandu && !G.pandu.done) {
      G.pandu.t += dt;
      if (G.pandu.t >= (B ? 75 : 60)) { G.pandu.done = true; store.set('ob', true); updateOb(); }
    }
    const an = B ? .75 : G.C / 6; mus && mus.tick(dt, an);
    if (amb) {
      amb.hujan.set(B && B.ph === 'lewat' ? .05 : .32, .5);
      amb.kamar.set(B && B.ph === 'lewat' ? .02 : .24, .6);
      amb.dengung.set(.05 + G.C * .048);
      amb.takut.set(B && B.ph === 'lewat' ? .13 : 0, .5);
    }
    if ((uiT -= dt) < 0) { uiT = .25; ui(); }
    /* napas halus gelap ruangan (--redup, < 0.35 Hz aman fotosensitivitas) */
    if (ui.rdBase !== undefined) {
      const dr = dread(), pulse = opt.shake && !opt.soft ? Math.sin(wkt * (1.25 + dr * .9)) * (.012 + dr * .026 + (B ? .018 : 0)) : 0;
      const rd = clamp(ui.rdBase + pulse, 0, .72).toFixed(3);
      if (ui.rd !== rd) { ui.rd = rd; document.documentElement.style.setProperty('--redup', rd); }
    }
  }
  updateHP(dt);
  /* gambar hanya ~8 kali per detik: cukup untuk kamera murah dan ringan untuk PC lama */
  if (kn > 0) return; kn = B || !nyala ? .09 : .125;
  const kB = B && B.ph === 'lewat' ? B.a : 0, C = main ? G.C : 1;
  buka += ((B ? (B.ph === 'lewat' ? 1 : .12) : [0, 0, .05, .12, .25, 1][C]) - buka) * .3;
  sosok += ((B ? kB : C >= 4 ? .22 : 0) - sosok) * .4;
  if (innerWidth / innerHeight > .75 && (!lemah || B || km <= 0) && (km = .8)) {
    const dr = main ? dread() : .22;
    /* pendar badai jauh yang sangat pelan (< 0.25 Hz), patuh opt.soft & prefers-reduced-motion */
    const sw = (opt.soft || kurangiGerak()) ? .28 : Math.max(0, Math.sin(wkt * .37) * Math.sin(wkt * .61 + 1.1));
    const storm = opt.soft
      ? clamp(.1 + dr * .18, 0, .32)
      : clamp(.08 + dr * .34 + sw * sw * (.24 + dr * .52) + (B ? .14 : 0), 0, .92);
    Gbr.kamar($('#kamar').getContext('2d'), 400, 225, { buka, sosok: sosok > .03 ? sosok : 0, masuk: B ? kB * .8 : 0, layar: nyala ? 1 : 0, waktu: wkt, luar: main && G.ci > 3 && (wkt % 47) < 5, dread: dr, storm, lembut: !!opt.soft });
    const stS = storm.toFixed(2);
    if (ui.storm !== stS) { ui.storm = stS; document.documentElement.style.setProperty('--storm', stS); }
  }
  if (main) {
    if (!nyala) Gbr.pantul($('#cMati').getContext('2d'), 180, 364, { a: kB, w: wkt, salah: !B && gelapT > 6 && G.ci > 4 });
    else {
      gambarLayar();
      const batLow = clamp((45 - G.bat) / 45, 0, 1);
      Gbr.kaca($('#kaca').getContext('2d'), 180, 364, {
        dingin: clamp(batLow * .65 + dread() * .5 + (B ? .45 : 0), 0, 1),
        redup: clamp(batLow * .55 + (B ? .35 : 0) + (F ? .25 : 0), 0, 1),
        w: wkt, lembut: !!opt.soft, buru: !!B
      });
    }
  }
};

/* ---------- mulai & layar kunci ---------- */
function renderRec() {
  const A = store.get('akhir', []), el = $('#rec');
  el.hidden = false;
  const list = AKHIR_URUT.map(id => A.includes(id)
    ? `<li><b>✓ ${aman(AKHIR[id][0])}</b></li>`
    : `<li><i>? ${aman(AKHIR_ISYARAT[id])}</i></li>`
  ).join('');
  el.innerHTML = `<details><summary>Akhir malam: ${A.length} dari 7 terbuka (lihat petunjuk)</summary><ul>${list}</ul></details>`;
}

function syncTant() {
  const m = curMut();
  if ($('#mutBat')) $('#mutBat').checked = m.bat;
  if ($('#mutSunyi')) $('#mutSunyi').checked = m.sunyi;
  if ($('#mutSatu')) $('#mutSatu').checked = m.satu;
  const ts = $('#tantSub');
  if (ts) ts.textContent = mutLabel(m) || 'Normal — ketuk untuk menambahkan tantangan';
}
H.syncTant = syncTant;

H.menu = () => {
  henti(); G = null; $('#dif').value = store.get('dif', 1);
  const lq = store.get('lastQuit', null), A = store.get('akhir', []);
  $('#jamb').textContent = lq && lq.jam
    ? 'Malam keempat puluh · Terputus pukul ' + lq.jam
    : A.length ? `Malam keempat puluh · ${A.length} dari 7 akhir` : 'Malam keempat puluh';
  const kode = kodeHarian(), dh = store.get('harian', {})[kode];
  if ($('#hariSub')) {
    $('#hariSub').textContent = dh
      ? `Benih ${kode} · Selesai (${AKHIR[dh.akhir] ? AKHIR[dh.akhir][0] : dh.akhir})`
      : `Benih ${kode} · Urutan tamu & teka-teki sama hari ini`;
  }
  syncTant();
  kunci($('#kc').getContext('2d'));
  renderRec();
};
H.start = cont => {
  if (!amb) { amb = { hujan: Snd.loop('rain'), kamar: Snd.loop('room'), dengung: Snd.loop('drone'), takut: Snd.loop('fear') }; mus = Snd.score(); }
  henti(); mk = null; lampu = tatap = jamG = pantulT = 0; petaT = -99; detikT = 1; tipuT = R(24, 36);
  const isHari = cont === 'hari', s = cont === true && store.get('save', null);
  const prevQuit = store.get('lastQuit', null), prevAkhir = store.get('akhir', []), prevEnd = store.get('lastEnd', null);
  if (s) {
    G = Object.assign({ sofa: [], cat: [], ob: {}, acara: acara(0), fase: 'kasus', tunda: 0, brk: s.ci > 3, mut: { bat: false, sunyi: false, satu: false }, harian: '', cepatJawab: 0, cekFoto: 0, cekSuara: 0, adaptCount: 0 }, s);
    if (!s.sofa) G.sofa = HIDUP.filter(i => G.in[i] === 'palsu');
    if (s.pandu && !s.pandu.done && !store.get('ob', false)) G.pandu = s.pandu; else G.pandu = null;
  } else {
    const ul = prevAkhir.length > 0, d = isHari ? 1 : +$('#dif').value, mut = curMut();
    if (!isHari) store.set('dif', d);
    const kode = isHari ? kodeHarian() : '', r0 = isHari ? buatRng(seedHarian(kode)) : null;
    const pl = rencana(d, isHari ? true : ul, r0);
    const batAwal = mut.bat ? Math.max(28, CFG[d].bat - 30) : CFG[d].bat;
    const urut = isHari ? mixR(HIDUP, r0) : (ul ? mix(HIDUP) : ['raka', ...mix(['wiwik', 'darto', 'sisi', 'mbah'])]);
    G = {
      v: 3, ul, harian: kode, mut, sofa: [], cat: [], ob: {}, acara: acara(isHari ? true : ul, r0),
      fase: 'kasus', tunda: 0, brk: 0, dif: d, ci: 0, tk: 0, bat: batAwal, pb: 1, C: CFG[d].C,
      plan: pl, urut, in: {}, in2: {}, lost: {}, leak: {}, kd: {}, pernah: [], percaya: 0, pin: 0,
      benar: 0, salah: 0, palsu: 0, puncak: 0, tampak: 0, lolos: 0, log: [], sem: 0,
      cepatJawab: 0, cekFoto: 0, cekSuara: 0, adaptCount: 0,
      memQuit: prevQuit, memEnd: prevEnd || (prevAkhir.length ? prevAkhir[prevAkhir.length - 1] : null),
      pandu: !store.get('ob', false) ? { media: false, kontak: false, layar: false, t: 0, done: false } : null
    };
    store.del('lastQuit');
  }
  $('#hp').classList.toggle('sunyi', !!(G.mut && G.mut.sunyi));
  show('#kaca', true);
  const l = $('#log'); l.innerHTML = ''; const t = document.createElement('div'); t.id = 'tik'; l.append(t);
  G.log.slice(-70).forEach((m, i, a) => { if (s && m.f === 'aku') m.rc = 3; l.append(bubble(m, G.log.length - a.length + i)); });
  l.append(t);
  $('#pin').hidden = !G.sem; $('#pin').classList.remove('buka'); pinned(); segarkan(); ke('Grup'); ngetik(); gulung(true); updateOb(); updateRoom();
  if (s) {
    sis('Kamu tersambung kembali');
    if (prevQuit && prevQuit.jam) {
      store.del('lastQuit');
      aft(1.1, () => tx('ibu', pick(MEMORI_QUIT)(prevQuit.jam)), 'cerita');
    }
    aft(2.5, () => { kena(); G.fase === 'antara' ? antara() : kasus(); });
  } else pembuka();
};
function pembuka() {
  sis('Anggota: Bapak, Ibu, Raka, Tante Wiwik, Om Darto, Sisi, Mbah Uti, Kamu');
  const ml = mutLabel(G.mut);
  if (G.harian) sis(`Malam Harian #${G.harian}${ml ? ' · ' + ml : ''}`);
  else if (ml) sis('Mode Tantangan: ' + ml);
  const pre = [];
  if (G.memQuit && G.memQuit.jam) {
    pre.push([.9, 'ibu', pick(MEMORI_QUIT)(G.memQuit.jam)]);
  } else if (G.memEnd && MEMORI_AKHIR[G.memEnd]) {
    const [siapa, teks] = MEMORI_AKHIR[G.memEnd];
    pre.push([.9, siapa, teks]);
  }
  if (infoLintas().pr && !G.eePr) {
    G.eePr = 1;
    pre.push([1.1, 'bapak', tulis('bapak', RUMOR_LINTAS.prChat)]);
  }
  let i = 0; const P = G.ul || G.harian ? PEMBUKA2 : PEMBUKA, lanjut = () => {
    if (i >= P.length) return aft(2, kasus); const [w, f, t] = P[i++];
    if (f === 'aku?') return aft(1, () => tanya([{ t: 'Sudah. Hati-hati di jalan ya.', f: lanjut }, { t: 'Belum. Di sini gelap sekali.', f: lanjut }]));
    if (f === 'ibu~') return bicara([[w, f, t]], lanjut);
    if (f === 'bapak!') return bicara([[w, 'bapak', tulis('bapak', 'Bapak sematkan aturan malam ini. Baca, Nara.')]], () => { G.sem = 1; pinned(); $('#pin').hidden = false; $('#pin').classList.add('buka'); sis('Bapak menyematkan pesan'); aft(8 * tempo(), () => { $('#pin').classList.remove('buka'); lanjut(); }); });
    if (t[0] === '#') return bicara([[w, f, () => foto(f, { j: 'keluarga', n: 0 })]], lanjut);
    if (t[0] === '@') return bicara([[w, f, () => suara(f, t.slice(1))]], lanjut);
    bicara([[w, f, tulis(f, t)]], lanjut);
  };
  pre.length ? bicara(pre, lanjut) : lanjut();
}

/* ---------- tombol ---------- */
$('#jd').onclick = pause;
{ const mq = matchMedia('(orientation:landscape) and (max-height:560px)'), f = () => { if (mq.matches && document.body.classList.contains('jari')) pause(); }; mq.addEventListener ? mq.addEventListener('change', f) : mq.addListener(f); }
$('#pwr').onclick = () => layar(false);
$('#mati').onclick = () => layar(true);
$('#tamu').onclick = () => ke(K ? 'Pintu' : 'Grup');
$('#pin').onclick = () => $('#pin').classList.toggle('buka');
$('#baru').onclick = () => { bny.ketik(true); gulung(true); };
if ($('#obX')) $('#obX').onclick = () => { if (G && G.pandu) G.pandu.done = true; store.set('ob', true); updateOb(); };
for (const [id, key] of [['#mutBat', 'mutBat'], ['#mutSunyi', 'mutSunyi'], ['#mutSatu', 'mutSatu']]) {
  const el = $(id);
  if (el) el.oninput = () => { opt[key] = !!el.checked; store.set('opt', opt); syncTant(); };
}
if ($('#bTantMulai')) $('#bTantMulai').onclick = () => begin(false);
$('#log').addEventListener('scroll', () => { if (dekatBawah()) show('#baru', false); }, { passive: true });
$('#pb').onclick = () => { G.pb = 0; G.bat = Math.min(100, G.bat + (G.mut && G.mut.bat ? 16 : 22)); Snd.fx.click(); cue('baterai cadangan terpasang'); sis('Baterai cadangan dipakai. Hanya cukup sekali.'); if (B) dekat(1); ui(); };
$('#fg').onclick = () => { G.lihatF = 1; bukaFoto({ j: 'keluarga', n: tahap() }); };
$('#bAgain').onclick = () => begin(false);
$$('nav [data-t]').forEach(b => b.onclick = () => ke(b.dataset.t));
$$('#cek button').forEach((b, i) => b.onclick = () => { if (K) { K.cek[i] = (K.cek[i] + 1) % 3; Snd.fx.tick(null); ui(); } });
$('#bLampu').onclick = () => { if (!sinyal(1)) return; pakai(1); lampu = 9; Snd.fx.click(); cue('lampu teras menyala'); updateRoom(); ui(); };
$('#bBuka').onclick = bukaPintu;
$('#bKick').onclick = () => { if (bk > 0) { bk = 0; keluarkan(); } else { bk = 3.5; ui(); } };
$('#ft').onclick = $('#fx').onclick = tutupFoto;
$('#fz').onclick = () => { if (!ft) return; const L = ft.d.j === 'keluarga' ? TTK2 : TITIK; fi = (fi + 1) % L.length; atur(...L[fi]); };
const ada = s => $(s).classList.contains('on');
H.nav = () => !nyala ? null : ada('#foto') ? '#foto' : ada('#call') ? '#call' : ada('#prof') ? '#prof' : '#hp';
H.rep = c => c === 'Backspace';
H.back = () => { if (!nyala) { layar(true); return 1; } if (ada('#foto')) { tutupFoto(); return 1; } if (ada('#prof')) { tutup('#prof'); return 1; } if (ada('#call') && V && V.sambung) { akhiri(); return 1; } if (lay !== 'Grup') { ke('Grup'); return 1; } };
H.key = (c, e) => {
  if (!nyala) { if (c === 'Space' || c === 'Enter') { e && e.preventDefault(); layar(true); } return; }
  if (c === 'Backspace') return hapus(e);
  if (c === 'Space') { if (!ada('#call')) layar(false); return; }
  if (ada('#call') || ada('#foto')) { const b = $$(ada('#call') ? '#cb button' : '#foto footer button')[+c.slice(-1) - 1]; if (/^Digit/.test(c) && b) b.click(); return; }
  const t = { KeyG: 'Grup', KeyK: 'Telp', KeyM: 'Peta', KeyP: 'Pintu' }[c];
  if (t) { tutup('#prof'); ke(t); } else if (/^Digit[1-4]$/.test(c)) { const b = $$('#balas button')[c[5] - 1]; if (b) b.click(); }
};
H.pad = (k, on) => {
  if (!on) return;
  if (!nyala) { layar(true); return; }
  if (k === 'y') layar(false);
  else if (k === 'x') hapus();
  else if (k === 'b') H.back();
  else if (k === 'l' || k === 'r') { const L = ['Grup', 'Telp', 'Peta', 'Pintu']; ke(L[(L.indexOf(lay) + (k === 'r' ? 1 : 3)) % 4]); }
};
H.stick = (rx, ry, d) => {
  if (mode === 'pause') {
    const el = $('#pause'); if (el && Math.abs(ry) > .03) el.scrollTop += ry * 460 * d;
    return;
  }
  if (mode === 'menu') {
    const el = $('#menu'); if (el && Math.abs(ry) > .03) el.scrollTop += ry * 460 * d;
    return;
  }
  if (mode !== 'play' || !nyala) return;
  if (ada('#foto') && ft && ft.z > 1) {
    atur(ft.x + rx * .62 * d, ft.y + ry * .62 * d, ft.z);
    return;
  }
  const el = ada('#prof') ? $('#prof>div') : lay === 'Grup' ? $('#log') : lay === 'Telp' ? $('#ktk') : lay === 'Pintu' ? $('#sPintu .kt') : null;
  if (el && Math.abs(ry) > .03) el.scrollTop += ry * 520 * d;
};
H.pause = H.blur = () => { if (ft && ft.clearDrag) ft.clearDrag(); };
function syncSetVal() {
  for (const inp of $$('#pSet input[type=range],#pSet2 input[type=range]')) {
    const em = inp.parentElement && inp.parentElement.querySelector('.setVal');
    if (em) em.textContent = Math.round(+inp.value * 100) + '%';
  }
}
function hiasSetelan(el) {
  if (!el) return;
  for (const l of el.querySelectorAll('label')) {
    const inp = l.querySelector('input[type=range]');
    if (!inp || l.querySelector('.setVal')) continue;
    const txt = l.firstChild && l.firstChild.nodeType === 3 ? l.firstChild.textContent.trim() : '';
    const sp = document.createElement('span'); sp.className = 'setLbl';
    const nm = document.createElement('span'); nm.textContent = txt;
    const val = document.createElement('em'); val.className = 'setVal'; val.textContent = Math.round(+inp.value * 100) + '%';
    sp.append(nm, val);
    if (l.firstChild && l.firstChild.nodeType === 3) l.firstChild.remove();
    l.insertBefore(sp, inp);
    inp.addEventListener('input', () => { val.textContent = Math.round(+inp.value * 100) + '%'; });
  }
}
H.apply = k => {
  const b = +opt.besar || 1;
  document.documentElement.style.setProperty('--b', b);
  document.documentElement.style.setProperty('--t', b);
  if (!k || k === 'vol') syncSetVal();
};
H.keluarSementara = catatKeluar;
H.quit = () => { catatKeluar(); henti(); };
addEventListener('resize', () => { if (ft) atur(ft.x, ft.y, ft.z); });
boot();
/* lengkapi tampilan angka % langsung di pengaturan tanpa menyentuh rangka.js */
for (const [btnId, paneId] of [['#bSet', '#pSet'], ['#bSet2', '#pSet2']]) {
  const b = $(btnId), prev = b && b.onclick;
  if (b && prev) b.onclick = e => { prev.call(b, e); hiasSetelan($(paneId)); };
}
