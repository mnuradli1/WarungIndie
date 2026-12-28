'use strict';
/* LANGSIR: lori baja tanpa jendela di terowongan yang ditutup. Yang di luar hanya bisa diketahui lewat alat dan bunyi. */
const PATOK = [
  { k: 120, t: '“…tanggal sembilan. Kereta berhenti di tengah terowongan. Kata kondektur, sebentar lagi.”' },
  { k: 330, side: 'kiri', t: '“…mulut terowongan ditutup dari luar. Kami mendengar batunya ditumpuk satu-satu.”' },
  { k: 300, side: 'kanan', t: '“…lampu habis. Kami berhitung supaya tahu siapa yang masih ada. Empat puluh tiga.”' },
  { k: 560, t: '“…kami hitung lagi. Empat puluh empat. Tidak ada yang berani menyalakan korek.”' },
  { k: 730, t: '“…lori L-7, patok lima, semua aman. Barusan pintunya sudah kubuka.” Itu suaramu.' },
  { k: 930, t: '“…yang duduk di kursi keempat puluh empat bilang, sebentar lagi ada yang menjemput. Ia tahu namamu.”' }
];
const WALL = { kiri: [-1.7, 1.2, .3], kanan: [1.7, 1.2, .3], belakang: [0, 1.2, 2.6], atas: [0, 2.9, .2], bawah: [0, -.5, .4] };
const TOK = ['', 'tok', 'tok tok', 'tok tok tok', 'tok tok tok tok', 'tok tok tok tok tok'];
const VALVE = [[-1.13, .72, -.15, Math.PI / 2], [1.13, .62, 1.3, -Math.PI / 2], [.72, .3, 1.8, Math.PI]];
const TAPAK = [[-.62, 1.5, 1.88, Math.PI, .2], [1.19, 1.05, 1.62, -Math.PI / 2, -.3], [-1.19, 1.72, .72, Math.PI / 2, .4], [-.8, 1.12, 1.88, Math.PI, -.2], [1.19, 1.78, .25, -Math.PI / 2, 2.8], [-1.19, .95, .55, Math.PI / 2, -.5], [.62, 1.86, 1.88, Math.PI, 3], [1.19, .8, 1.0, -Math.PI / 2, .1], [-1.19, 1.86, -.5, Math.PI / 2, 2.6], [-.95, 1.6, -1.88, 0, .3], [.95, 1.7, -1.88, 0, -.4], [-1.19, 1.8, 1.7, Math.PI / 2, 1]];
const END_NAME = { rangkaian: 'Rangkaian lengkap', nol: 'Sampai di nol', kosong: 'Gema kosong', peti: 'Peti besi' };
let G = null, W = null, D = null, amb = {}, ex = null, leakS = null, gbS = null;
let vmCv = null, vmG = null;
const LAPIS = ['drone', 'wind', 'fear', 'breath', 'hum', 'rel', 'lorong'];

/* ---------- seed harian, lintas-gim, & utilitas tantangan ---------- */
function kodeHari() {
  const d = new Date();
  return String(d.getFullYear()) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
}
function seedHari(code) { return ((parseInt(code, 10) || 20260101) ^ 0x4c371948) >>> 0; }
function dRand() {
  if (!G || !G.daily) return Math.random();
  let t = (G.rng = (G.rng + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const dR = (a, b) => a + dRand() * (b - a), dPick = a => a[dRand() * a.length | 0];
function cekLintasGim() {
  const out = { mg: false, st: false };
  try { const a = JSON.parse(localStorage.getItem('mg_ends') || '[]'); if (Array.isArray(a) && a.length) out.mg = true; } catch (e) { }
  try { const a = JSON.parse(localStorage.getItem('st_ends') || '[]'); if (Array.isArray(a) && a.length) out.st = true; } catch (e) { }
  return out;
}
function mutLabel(m) {
  if (!m) return '';
  const l = [];
  if (m.gelap) l.push('Kabin Redup');
  if (m.satu) l.push('Satu Kesalahan');
  if (m.bising) l.push('Lorong Bising');
  return l.join(' · ');
}
const CAM_FX = { strafeRoll: 0, fov: 74, lastFov: 0, lastW: 0, stepDip: 0, vStep: 0, clackDip: 0, vClack: 0, pitchSurge: 0, vRight: 0 };
const VM_SP = { x: 0, y: 0, vx: 0, vy: 0, rot: 0, vrot: 0, lyaw: 0, lpitch: 0 };
function setFovSmart(f) {
  const w = E.W || 0;
  if (Math.abs(f - CAM_FX.lastFov) > 0.05 || w !== CAM_FX.lastW) {
    CAM_FX.lastFov = f; CAM_FX.lastW = w;
    E.setFov(f);
  }
}
const vmKick = (k = .8, ix = 0, iy = 0, ir = 0) => {
  if (G && k > 0) G.vmUse = Math.max(G.vmUse || 0, k);
  if (!opt.shake) return;
  const s = opt.soft ? .5 : 1;
  const vx = ix || -k * 36, vy = iy || k * 42, vr = ir || -k * .65;
  VM_SP.vx = clamp(VM_SP.vx + vx * s, -200, 200);
  VM_SP.vy = clamp(VM_SP.vy + vy * s, -200, 200);
  VM_SP.vrot = clamp(VM_SP.vrot + vr * s, -5, 5);
};
function updRoom() {
  if (!G) return;
  const openAir = !!(G.slit || G.door > .12 || G.leak >= 0 || G.scene || (G.dead && (G.dead.k === 'masuk' || G.dead.k === 'jatuh')));
  const want = openAir ? 'terowongan' : 'kabin';
  if (G.room !== want) { G.room = want; Snd.setRoom(want); }
}

/* ---------- bunyi khas ---------- */
const fx = {
  clang(to, g = 1) {
    if (!to) to = src(.6, 1.3, -1.8, { ref: 1.6 }, 3);
    /* tanpa gema lorong: jawabannya harus terbaca bersih oleh telinga */
    for (const [f, k] of [[182, .52], [331, .32], [548, .2], [769, .22], [1187, .12]]) Snd.tone({ f, f2: f * .986, d: .8 * k + .25, g: g * k, to });
    Snd.noise({ f: 2400, q: 1.1, d: .055, g: .72 * g, to });
  },
  /* empat jawaban yang harus bisa dibedakan dengan mata tertutup: besi berdenting, daging mendesah, lubang menelan */
  echo(kind, t, g, to) {
    if (kind === 'keras') {
      for (const [o, k] of [[0, 1], [.12, .55]]) {
        for (const [f, m] of [[740, .52], [1110, .36], [1730, .22]]) Snd.tone({ f, f2: f * .992, d: .44, g: m * k * g, t: t + o, to });
        Snd.noise({ f: 2650, q: 1.6, d: .04, g: .52 * k * g, t: t + o, to });
      }
    } else if (kind === 'lunak') {
      Snd.noise({ type: 'lowpass', f: 420, f2: 185, a: .1, d: .64, g: 1.55 * g, t, to });
      Snd.voice('oo', 62, to, { t: t + .08, step: .28, g: .72 * g, breath: .62 });
    } else if (kind === 'kosong') {
      Snd.noise({ f: 1450, f2: 210, q: .95, a: .06, d: 1.6, g: .86 * g, t, to });
      Snd.tone({ f: 325, f2: 86, a: .05, d: 1.65, g: .44 * g, t, to });
    } else {
      Snd.noise({ f: 920, q: 2.1, d: .09, g: 1.55 * g, t, to });
      Snd.tone({ f: 340, f2: 290, d: .11, g: .22 * g, t, to });
    }
  },
  clack(g) { Snd.noise({ f: 340, q: 1.4, d: .07, g: .42 * g }); Snd.tone({ f: 98, f2: 60, d: .08, g: .42 * g }); Snd.noise({ f: 340, q: 1.4, d: .07, g: .3 * g, t: .11 }); },
  wesel(to) { Snd.fx.wesel(to || src(0, 0, -1, { ref: 1.6 }, 2)); },
  couple(to) { Snd.fx.couple(to || src(0, .6, 1.9, { ref: 1.8 }, 3)); },
  rem() { Snd.fx.rem(src(0, .7, -1.6, { ref: 1.4 }, 2)); },
  groan(to) { Snd.fx.groan(to || src(0, 1, -26, { ref: 8, far: .85 }, 5)); },
  slither(to, g = 1) {
    Snd.noise({ type: 'lowpass', f: 520, f2: 180, a: .35, d: 1.5, g: 1.1 * g, to });
    Snd.noise({ f: 1550, f2: 720, q: .85, a: .4, d: 1.2, g: .25 * g, to });
    for (let i = 0; i < 5; i++) Snd.noise({ f: R(260, 480), q: 2, d: .09, g: .5 * g, t: R(.1, 1.3), to });
  },
  thump(to, g = 1) { Snd.tone({ f: 92, f2: 34, d: .35, g: .9 * g, to }); Snd.noise({ f: 240, q: .9, d: .22, g: 1 * g, to }); },
  dent(to) { fx.thump(to, 1.3); for (let i = 0; i < 6; i++) Snd.tone({ type: 'sawtooth', f: R(120, 420), f2: R(80, 200), d: .3, g: .09, t: i * .05, to }); },
  ring(to) {
    for (let i = 0; i < 20; i++) {
      const f = i % 2 ? 1180 : 1395, g = 1 - i * .02;
      Snd.tone({ f, d: .16, g: .7 * g, t: i * .047, to });
      Snd.tone({ f: f * 2.71, d: .07, g: .3 * g, t: i * .047, to });
      Snd.noise({ f: 4200, q: 2, d: .012, g: .5 * g, t: i * .047, to });
    }
  },
  squeal(to) { for (let i = 0; i < 8; i++) Snd.tone({ type: 'sawtooth', f: 520 + Math.sin(i) * 90, f2: 440, d: .13, g: .07, t: i * .1, to }); },
  bell(n) { for (let i = 0; i < n; i++) { Snd.tone({ f: 988, d: .9, g: .16, t: i * .28 }); Snd.tone({ f: 2030, d: .5, g: .06, t: i * .28 }); } },
  click() { Snd.fx.click(); },
  pump(to) { Snd.noise({ f: 700, f2: 1300, a: .15, d: .35, g: .4, to }); Snd.tone({ f: 130, f2: 90, d: .12, g: .3, t: .4, to }); },
  birds() { for (let i = 0; i < 6; i++) { const f = R(2300, 3600); Snd.tone({ f, f2: f * R(.8, 1.25), d: .12, g: .3, t: i * .19 + R(0, .1), to: Snd.once(R(-6, 6), 3, R(-6, 6), { ref: 4 }) }); } },
  tape() { Snd.noise({ type: 'highpass', f: 2600, a: .1, d: 5.5, g: .05 }); for (let i = 0; i < 12; i++) Snd.noise({ f: 3000, d: .02, g: .12, t: R(0, 5) }); }
};
const src = (x, y, z, o, l = 4) => Snd.once(x, y, z, o || { ref: 1.6 }, l), wsrc = (w, l = 4, ref = 1.8) => src(...WALL[w], { ref }, l);

/* ---------- mulai ---------- */
function fresh(cfg) {
  const daily = cfg && cfg.daily ? (typeof cfg.daily === 'string' ? cfg.daily : kodeHari()) : null;
  const mut = { gelap: !!opt.mutGelap, satu: !!opt.mutSatu, bising: !!opt.mutBising };
  const st = {
    k: 0, side: null, rec: [], hull: mut.satu ? 1 : 4, air: 100, deaths: 0, how: [], did: [], back: false,
    sandi: 'melati lima', known: false, dents: [], cp: null, time: 0, wes: 'kiri', aman: 'kanan',
    log: [], gb: 0, kb: null, daily, rng: daily ? seedHari(daily) : 0, mut, ktStreak: 0
  };
  const prevG = G; G = st;
  st.sandi = dPick(['melati lima', 'sirih tujuh', 'kenanga dua', 'pandan sembilan']);
  st.aman = dPick(['kiri', 'kanan']);
  G = prevG;
  return st;
}
function snap() {
  const { aman, log, gb, kb, k, side, rec, hull, air, deaths, how, did, back, sandi, known, dents, time, wes, daily, rng, mut, ktStreak } = G;
  return JSON.parse(JSON.stringify({ aman, log, gb, kb, k, side, rec, hull, air, deaths, how, did, back, sandi, known, dents, time, wes, daily, rng, mut, ktStreak }));
}
function saveGame() { G.cp = null; const s = snap(); G.cp = s; if (!G.daily) store.set('save', s); }
H.start = (cont, cfg) => {
  const s = cont && store.get('save', null);
  G = Object.assign(fresh(s ? null : cfg), s ? { aman: 'kanan', mut: { gelap: false, satu: false, bising: false }, log: ['awal', ...(s.did || []).filter(d => /^tel_(peta|pulang)$/.test(d)).map(d => d.slice(4))] } : {}, s || {});
  if (!G.mut) G.mut = { gelap: false, satu: false, bising: false };
  G.prevMem = store.get('lastQuit', null);
  if (!amb.drone) {
    for (const k of LAPIS) amb[k] = Snd.loop(k);
    ex = Snd.at(0, 1, -60, { ref: 5, roll: .9, far: .5 });
    leakS = Snd.at(0, 1, 0, { ref: .8 });
    amb.leak = Snd.loop('hiss', leakS.in);
    amb.badan = Snd.loop('badan', ex.in);
    gbS = Snd.at(0, 1, -60, { ref: 7, roll: .9, far: .5 });
    amb.gb = Snd.loop('rel', gbS.in);
  }
  reset();
  if (s) { saveGame(); say('Lori masih di KM ' + kmTxt() + '. Rekaman: ' + G.rec.length + ' dari 6.', 4); return; }
  if (!G.daily) store.del('save');
  G.cp = snap();
  const introTag = G.daily ? 'Tantangan Harian ' + G.daily + (mutLabel(G.mut) ? ' · ' + mutLabel(G.mut) : '') : mutLabel(G.mut);
  cards([
    [introTag, 'Terowongan Karanglayung, ditutup tahun 1948.\nTiap kali diukur, panjangnya bertambah.'],
    ['', 'Regu pertama melihat keluar jendela, lalu turun dari lori dan berjalan ke dalam.\nKarena itu semua jendela lori L-7 sekarang dilas mati.'],
    ['', 'Tugasmu: masuk, rekam enam patok, kembali.\nJangan melihat keluar. Jangan buka pintu.']
  ], () => {
    say('Dengarkan teleponnya di dinding kiri.', 4);
    after(1.5, () => call('awal'));
    const lq = G.prevMem;
    if (lq && (lq.rec > 0 || (lq.km && lq.km !== '0.000'))) {
      after(6.2, () => { if (mode === 'play' && !G.dead && !G.call?.up) say(`Di tepi meja kendali ada tulisan kapur samar: "KM ${lq.km}".`, 4.2); });
    }
  });
};
function reset() {
  Object.assign(G, {
    v: 0, prevV: 0, gas: 0, gas2: false, lamp: true, lk: 1, ltar: 1, ft: 0, sw: 0, roll: 0, shake: 0, tear: 0,
    rprog: {}, hold: null, hp: 0, hk: '', ek: false, noise: 0, pj: null, kt: null, pt: 0, door: 0, dv: 0,
    leak: -1, lt: 0, slit: 0, slitT: 0, slitE: false, slitFxT: 0, slitScroll: 0, call: null, dead: null, ap: null,
    trace: { f: [], b: [], t: -9 }, echoHud: { f: '', b: '', warn: '' }, gapT: dR(20, 30), dist: 0, warn: {}, fin: false, gelap: null, odoMsg: '',
    selfT: 0, odoT: 0, push: null, pulse: 0, end: null, scene: null, birds: 0, awalT: 6, kr: G.k + 72, dt2: 4,
    near: 0, flick: 0, sway: 0, railPh: 0, lampKick: 0, fullRun: 0, room: '', vmSwing: 0, vmUse: 0,
    vmLagX: 0, vmLagY: 0, vmGlow: { lamp: 1, phos: .3, alert: 0 },
    obStep: store.get('ob', false) || G.rec.length > 0 || G.k > 60 ? 3 : 0, obT: 0, obMsg: ''
  });
  Object.assign(P, { x: .1, y: 1.6, z: .1, yaw: 0, pitch: -.1, sp: 0, v: 0, bob: 0, step: 0 });
  Object.assign(CAM_FX, { strafeRoll: 0, fov: 74, stepDip: 0, vStep: 0, clackDip: 0, vClack: 0, pitchSurge: 0, vRight: 0 });
  Object.assign(VM_SP, { x: 0, y: 0, vx: 0, vy: 0, rot: 0, vrot: 0, lyaw: P.yaw, lpitch: P.pitch });
  W.dents = G.dents; for (const s of Object.values(W.sheets)) s.clear();
  papers(); odo(true); echoDraw(); arrow(); quiet(.5); updRoom();
}
function quiet(t) {
  const bs = G && G.mut && G.mut.bising ? 1 : 0;
  amb.drone.set(.26 + G.rec.length * .025 + bs * .08, t);
  amb.wind.set(.12 + bs * .07, t);
  amb.fear.set(0, .4); amb.breath.set(0, .4); amb.hum.set(.25, t);
  amb.lorong.set(.35 + G.rec.length * .06 + bs * .22, t);
  amb.leak.set(0, .1); amb.badan.set(0, .3); amb.gb.set(0, .3);
}
const lawan = () => G.aman === 'kiri' ? 'kanan' : 'kiri';
const simpan = id => { if (did(id)) { saveGame(); say('Tersimpan. Lampu sinyal lama itu menyala sendiri.', 4); } };
const kmTxt = () => { const k = Math.round(G.k), a = Math.abs(k); return (k < 0 ? '-' : '') + '0.' + String(a).padStart(3, '0'); };
const onLine = p => p.side ? p.side === G.side : p.k < 640 || G.side !== 'buntu';
const near = () => PATOK.findIndex((p, i) => !G.rec.includes(i) && Math.abs(p.k - G.k) < 7 && onLine(p));
const did = id => G.did.includes(id) ? false : (G.did.push(id), true), first = id => !G.did.includes(id);

/* ---------- tampilan alat (resolusi tinggi) ---------- */
const green = (g, w, h) => {
  g.fillStyle = '#09110a'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1);
  g.strokeStyle = 'rgba(140,210,115,.16)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
};
function odo(force) {
  const t = G.odoMsg || kmTxt(); if (!force && t === G.ot) return; G.ot = t;
  Art.redraw(Art.T.odo, 128, 64, (g, w, h) => {
    green(g, w, h);
    g.fillStyle = G.k < -.5 ? '#ff6a4a' : '#bcefa0';
    g.font = 'bold 40px Consolas,monospace'; g.textAlign = 'center'; g.fillText(t, 64, 46);
    g.fillStyle = G.k < -.5 ? '#d45a3e' : '#7ba662';
    g.font = 'bold 12px Arial'; g.fillText('KM', 64, 13);
  });
}
function arrow() {
  Art.redraw(Art.T.arrow, 128, 64, (g, w, h) => {
    green(g, w, h);
    const s = G.wes === 'kiri' ? -1 : 1;
    g.fillStyle = '#bcefa0';
    g.beginPath(); g.moveTo(64 + s * 48, 28); g.lineTo(64 + s * 12, 8); g.lineTo(64 + s * 12, 48); g.fill();
    g.fillRect(s < 0 ? 52 : 16, 21, 60, 14);
    g.fillStyle = '#82af68'; g.font = 'bold 11px Arial'; g.textAlign = 'center';
    g.fillText(G.wes.toUpperCase(), 64, 59);
  });
}
function echoDraw() {
  Art.redraw(Art.T.echo, 256, 128, (g, w, h) => {
    green(g, w, h);
    g.strokeStyle = '#254224'; g.lineWidth = 1;
    for (let i = 0; i <= 6; i++) { const x = 8 + i * 40; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (const y of [56, 120]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#7da35c'; g.font = 'bold 12px Arial';
    g.fillText('DEPAN', 198, 15); g.fillText('BLKNG', 198, 79);
    g.fillStyle = '#4e7344'; g.font = '10px Consolas,monospace';
    g.fillText('0', 10, 66); g.fillText('40', 84, 66); g.fillText('80', 164, 66); g.fillText('120m', 226, 66);
    [[G.trace.f, 56], [G.trace.b, 120]].forEach(([l, y]) => {
      const e = l.find(q => q.kind === 'kosong'), lim = e ? e.d : 999;
      if (e) {
        const ex0 = Math.max(8, Math.min(252, 8 + e.d * 2));
        g.fillStyle = 'rgba(218,74,50,.18)';
        g.fillRect(ex0, y - 50, 252 - ex0, 50);
      }
      const pts = [];
      for (let x = 8; x < 252; x += 2) {
        const d = (x - 8) * .5;
        let v = d > lim ? 0 : (d % 14 < 2 ? 6.2 : R(0, 2.1)) * Math.max(.25, 1 - d / 130);
        for (const q of l) if (q.kind === 'keras') v += 42 * Math.exp(-Math.pow((d - q.d) / 1.5, 2)); else if (q.kind === 'lunak') v += (20 + R(-5, 7)) * Math.exp(-Math.pow((d - q.d) / 7, 2));
        pts.push([x, y - Math.min(48, v)]);
      }
      g.strokeStyle = 'rgba(130,235,96,.32)'; g.lineWidth = 5; g.beginPath(); g.moveTo(4, y); for (const [x, py] of pts) g.lineTo(x, py); g.stroke();
      g.strokeStyle = '#d8ffae'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(4, y); for (const [x, py] of pts) g.lineTo(x, py); g.stroke();
    });
  });
}
function stamp(w, kind, n = 1) {
  const s = W.sheets[w]; if (!s) return; s.tulis = '';
  for (let i = 0; i < (n.length || n); i++) {
    const x = R(16, 48), y = R(20, 46), a = R(-.6, .6);
    if (kind === 'jari') Art.STAMP.jari(s.g, x, y, R(1, 1.4));
    else if (kind === 'telapak') Art.STAMP.telapak(s.g, x, y + 6, R(1, 1.3), a);
    else if (kind === 'tulis') {
      s.clear(); s.g.save(); s.g.translate(32, 32); s.g.scale(-1, 1); s.g.rotate(R(-.14, .14));
      s.g.fillStyle = '#efe0ab'; s.g.textAlign = 'center'; s.g.font = `bold ${n.length > 4 ? 15 : 22}px "Segoe Print","Comic Sans MS",cursive`;
      s.g.fillText(n, 0, 8); s.g.restore(); s.tulis = n; break;
    } else if (kind === 'wajah') { s.clear(); Art.STAMP.wajah(s.g, 32, 32, 1.05, a * .4); }
    else { s.clear(); Art.STAMP.sisik(s.g, 64, 64); }
  }
  s.flush();
}
/* lembar karbon mengikuti seberapa jauh cerita berjalan */
function papers() {
  const n = G.rec.length;
  for (const w of ['kiri', 'kanan', 'belakang', 'atas']) {
    const s = W.sheets[w]; s.clear();
    if (n >= 2) Art.STAMP.jari(s.g, R(18, 46), R(16, 48), 1.2);
    if (n >= 3) Art.STAMP.telapak(s.g, R(18, 46), 34, 1.1, R(-.6, .6));
    if (n >= 6) { s.clear(); Art.STAMP.wajah(s.g, 32, 32, 1, R(-.3, .3)); }
    s.flush();
  }
}

/* ---------- gema dan palu ---------- */
function scan() {
  const f = [], b = [], k = G.k, L = 120, add = (a, kind, d) => { if (d >= 0 && d < L) a.push({ kind, d }); };
  if (G.side === 'buntu' || (k <= 640 && k > 600 && G.wes !== G.aman)) add(f, 'kosong', Math.max(1, 690 - k));
  else if (k > 430) add(f, 'keras', 992 - k);
  if (G.pj && G.pj.on) add(G.pj.d >= 0 ? f : b, 'lunak', Math.abs(G.pj.d));
  if (G.gb === 1) add(f, 'keras', G.kr - k);
  if (k < 60 && G.rec.length < 6) add(b, 'keras', Math.max(1, k + 2));
  if (G.back && k < 90 && k > -82) { for (const o of [-14, 3, 17]) { const d = k - o; add(d >= 0 ? b : f, 'lunak', Math.abs(d)); } }
  if (G.back && k < 25) add(b, 'kosong', Math.max(0, k + 92));
  return { f, b, t: now };
}
function hammer() {
  if (G.dead || G.end || now < (G.hamT || 0)) return;
  G.hamT = now + .28; G.ham = now; G.vmSwing = 1; G.pulse = .55; fx.clang(null, .82); G.shake = Math.max(G.shake, .25);
  vmKick(0, -48, -26, -.85); Sentuh.rumble(0.45, 0.32, 75);
  if (G.kt && G.kt.open) {
    G.kt.hits++; G.kt.last = now;
    cue('balasan palu: ' + G.kt.hits, null, null, 1.6);
  }
  if (G.kt || now - G.trace.t < 2.4) return;
  const s = scan(); G.trace = { f: [], b: [], t: s.t }; G.echoHud = { f: '…', b: '…', warn: '' }; Snd.duck(.75, 1.9);
  /* depan dijawab dulu, lalu belakang; layar dan teks mengikuti urutan bunyinya */
  [['depan', s.f, .35, -1.9, 'f'], ['belakang', s.b, 1.3, 1.9, 'b']].forEach(([n, l, o, z, h]) => {
    const e = l.slice().sort((a, b) => a.d - b.d)[0], t = o + (e ? e.d : 20) / 200;
    fx.echo(e ? e.kind : 'biasa', t, e ? clamp(1 - e.d / 150, .35, 1) : .6, src(0, 1.2, z, { ref: 1.6 }, 5));
    after(t, () => {
      G.trace[h] = l; echoDraw();
      if (G.echoHud) {
        G.echoHud[h] = e ? (e.kind.toUpperCase() + ' ' + Math.round(e.d) + 'm') : 'BIASA';
        if (e && (e.kind === 'kosong' || e.kind === 'lunak')) G.echoHud.warn = e.kind === 'kosong' ? 'crit' : 'warn';
      }
      if (e) Sentuh.rumble(0.14, e.kind === 'keras' ? 0.14 : 0.08, 38);
      if (!G.kt) cue('gema ' + n + ': ' + (e ? e.kind === 'kosong' ? 'kosong, mulai ' + Math.round(e.d) + ' m' : e.kind + ', ' + Math.round(e.d) + ' m' : 'biasa'), 0, z * 3, 3.4);
    });
  });
}

/* ---------- Pengetuk: ganjil dibalas sama banyak, genap jangan dibalas ---------- */
function knock(w, n) {
  const nw = w || dPick(['kiri', 'kanan', 'belakang', 'atas']);
  const nn = n || 1 + (dRand() * 5 | 0);
  const adapt = (G.ktStreak || 0) >= 2 && nn >= 2;
  G.kt = { w: nw, n: nn, t: 1, rep: 0, open: false, hits: 0, last: 0, adapt };
}
function updKnock() {
  const q = G.kt; if (!q) return; q.t -= dt;
  if (q.rep < 2 && q.t < 0 && !q.hits) {
    const s = wsrc(q.w, 5, 2.2), p = WALL[q.w];
    const cx = q.w === 'atas' || q.w === 'bawah' ? null : p[0], cz = q.w === 'atas' || q.w === 'bawah' ? null : p[2];
    const pref = q.w === 'atas' ? 'dari atap: ' : q.w === 'bawah' ? 'dari lantai: ' : '';
    const times = [0], gaps = [];
    if (q.adapt) {
      const modeP = dRand() < .55 ? 0 : 1;
      for (let i = 1; i < q.n; i++) {
        const g = modeP === 0
          ? (i === q.n - 1 ? dR(.96, 1.22) : dR(.44, .54))
          : (i === 1 ? dR(.32, .4) : dR(.72, .94));
        gaps.push(g);
        times.push(times[i - 1] + g);
      }
      if (q.rep === 0 && did('adaptKetuk')) say('Ketukannya mulai berubah jeda. Tunggu sampai benar-benar berhenti.', 4);
    } else {
      for (let i = 1; i < q.n; i++) { gaps.push(.52); times.push(i * .52); }
    }
    const dur = times[q.n - 1] + .18;
    let built = '';
    for (let i = 0; i < q.n; i++) {
      const gapPrev = i > 0 ? gaps[i - 1] : 0;
      built += (i === 0 ? 'tok' : gapPrev > .8 ? ' … tok' : ' tok');
      const txt = built;
      const last = i === q.n - 1;
      after(times[i], () => {
        if (G.dead || G.end) return;
        fx.thump(s, .92); G.shake = Math.max(G.shake, .2); vmKick(0, 14, 18, .22); Sentuh.rumble(0.3, 0.58, 115);
        if (q.adapt) cue(pref + txt, cx, cz, last ? 3.8 : 1.6);
      });
    }
    if (!q.adapt) after(.1, () => cue(pref + TOK[q.n], cx, cz, 3.4));
    stamp(q.w, 'jari'); q.rep++; q.t = dur + (q.rep < 2 ? 3.1 : 8.2);
    after(dur, () => { if (G.kt === q) q.open = true; });
    return;
  }
  const odd = q.n % 2, over = q.hits && now - q.last > 2;
  if (!(over || (q.rep >= 2 && q.t < 0) || q.hits > q.n)) return;
  G.kt = null;
  if (odd ? q.hits === q.n : !q.hits) {
    G.ktStreak = (G.ktStreak || 0) + 1;
    const sw = wsrc(q.w);
    if (!odd || !Snd.rekam('terima_kasih', sw, .95)) Snd.voice(odd ? 'terima kasih' : 'haaah', 88, sw, { whisper: true, breath: 1.4, step: .22, g: .8 });
    cue(odd ? 'embusan napas, lalu menjauh' : 'garukan pelan, lalu menjauh', q.w === 'atas' || q.w === 'bawah' ? null : WALL[q.w][0], q.w === 'atas' || q.w === 'bawah' ? null : WALL[q.w][2]);
    G.gapT = dR(18, 28);
  } else crack(q.w, q.hits ? 'Jawabanmu salah.' : 'Kamu tidak menjawab.');
}
function crack(w, why) {
  if (w === 'bawah') w = 'kiri'; G.ktStreak = 0; G.hull--; Snd.duck(.82, .6); fx.dent(wsrc(w)); Snd.fx.sting(opt.soft ? .25 : .8);
  G.shake = 1; G.tear = opt.soft ? .2 : .7; G.flick = 1; vmKick(0, 42, 48, .9); Sentuh.rumble(0.68, 0.96, 260);
  const a = { kiri: [R(-.6, 1.2), R(.9, 1.7)], kanan: [R(-.9, .5), R(.9, 1.7)], belakang: [-.7, 1.3], atas: [R(-.8, 1.3), R(-.4, .4)] }[w];
  G.dents.push([w, a[0], a[1], R(.26, .4), R(.16, .27)]); stamp(w, 'wajah'); say(why, 2.6); cue('dinding penyok', WALL[w][0], WALL[w][2]);
  if (G.hull <= 0) return die('remuk', 'ketuk');
  after(3.2, () => { if (!G.dead && !G.end && !G.pj && !G.kt) G.hull <= 2 && !G.dv ? doorTurn() : leak(); });
  G.gapT = dR(20, 30);
}

/* ---------- Yang Panjang: tertarik bunyi dan cahaya ---------- */
function panjang(from) {
  amb.badan.set(.5, 2);
  const agil = (G.fullRun || 0) > 12 ? clamp((G.fullRun - 12) / 14, 0, 1) : 0;
  G.fullRun = 0;
  G.pj = { on: true, d: from * dR(74 - agil * 11, 88 - agil * 12), s: Math.sign(from), t: 0, over: false, peka: 0, snd: 0, life: 0, far: false, agil };
  amb.wind.set(0, 1); amb.lorong.set(0, 1.2); amb.drone.set(.05, 1.5);
  if (G.lamp) G.flick = .6;
  if (agil > .25 && did('adaptPanjang')) say('Deru mesinmu terlalu lama kencang. Sesuatu di lorong bergerak lebih cepat.', 4.5);
}
function updPanjang() {
  const p = G.pj; if (!p) return; p.life += dt; const loud = G.noise, ag = p.agil || 0;
  let v = p.far ? 6 + Math.max(0, -p.s * G.v) : Math.abs(p.d) < 8 ? 1.75 : loud > .5 ? 6.2 + ag * 1.45 : 3.6 + ag * .85;
  p.d += (-p.s * v - G.v) * dt; const d = Math.abs(p.d), on = d < 9;
  ex.move(0, d < 9 ? 2.8 : 1, -clamp(p.d, -60, 60));
  p.snd -= dt;
  if (p.snd < 0) {
    p.snd = on ? .8 : 1.25; fx.slither(ex.in, on ? 1.5 : 1.1);
    if (on) { G.shake = Math.max(G.shake, .35); Snd.fx.creak(wsrc('atas')); Sentuh.rumble(0.24, 0.54, 165); }
    if (now > (p.cu || 0) && !p.far) {
      p.cu = now + 4.5;
      cue(on ? 'sesuatu yang panjang merayap di atap' : d > 45 ? 'badan panjang diseret, jauh' : 'badan panjang diseret, dekat', on ? null : 0, on ? null : -p.d * 10);
    }
  }
  amb.badan.set(p.peka > .55 ? .1 : on ? 1.3 : .8, .4);
  amb.badan.rate(p.far ? 1.3 : .9 * (1 - p.peka) + .06);
  G.near = clamp(1.1 - d / 55, 0, 1); amb.fear.set(G.near ** 2 * .75, .4);
  if (!p.warn && d < 45) { p.warn = 1; if (did('ajarPanjang')) say('Matikan gas. Matikan lampu (F). Diam.', 4); }
  if (on) {
    if (!p.over) { p.over = true; stamp('atas', 'sisik'); ganda(); }
    const pkGain = ((G.lamp ? .2 : 0) + (Math.abs(G.v) > .3 || G.gas ? .5 : 0) + G.pulse * 1.3 + (P.v > .4 ? .1 : 0) + (G.ringing ? .14 : 0) + (G.pumping ? .3 : 0)) * (1 + ag * .16) - .07;
    p.peka = clamp(p.peka + pkGain * dt, 0, 1);
    if (p.peka > .25 && !p.w1) { p.w1 = 1; cue('ia melambat di atas atap — ada yang didengarnya', null, null, 2.8); }
    if (p.peka > .5 && !p.w2) { p.w2 = 1; Snd.duck(.85, 1.1); cue('ia berhenti tepat di atasmu', null, null, 3.2); Snd.voice('ooo', 48, wsrc('atas'), { breath: 1, g: 1, step: .5 }); }
    if (p.peka >= 1) return die('remuk');
    G.push = (a, b) => .13 * Math.exp(-Math.pow((a - p.d * .3) / .5, 2));
  } else G.push = null;
  if (p.over && !on && Math.sign(p.d) !== p.s) p.far = true;
  if (d > 95 || (p.far && d > 40)) {
    G.pj = null; G.push = null; G.near = 0; amb.badan.set(0, 1.5); G.gapT = dR(22, 34); quiet(3);
    if (p.over) cue('ia sudah lewat');
  }
}

/* dua masalah sekaligus, hanya kalau masing-masing sudah pernah dihadapi sendiri; paling banyak tiga kali */
function ganda() {
  const n = G.did.filter(d => /^duo/.test(d)).length;
  if (G.rec.length < 3 || n > 2 || G.dv || G.call || G.leak >= 0 || Math.random() < .35) return;
  const l = [() => call('lampu')];
  if (!first('ajarBocor')) l.push(() => leak());
  if (!first('ajarPintu')) l.push(() => { doorTurn(); G.dv = .5; });
  G.did.push('duo' + n);
  after(1.6, () => { if (G.pj && !G.dead) pick(l)(); });
}

/* ---------- gerbong dari ujung ikut pulang: hanya wesel yang bisa menyesatkannya ---------- */
function updGerbong() {
  if (G.gb !== 1) {
    if (G.gb === 0 && G.back && G.k < 600 && G.k > 445 && !G.pj && !G.kt && !G.dv) {
      G.gb = 1; G.kr = G.k + 74;
      Snd.noise({ type: 'lowpass', f: 240, a: .8, d: 3, g: 1.2, to: src(0, 1, -30, { ref: 9 }, 5) });
      fx.groan(src(0, 1, -28, { ref: 9, far: .8 }, 5));
      cue('jauh di depan, ada roda lain ikut berjalan', 0, -9, 4);
      after(3, () => say('Itu gerbong dari ujung terowongan. Ia menyusul.', 4));
      after(9, () => { if (G.gb === 1) say('Mundur cepat. Wesel kupindahkan sesudah aku lewat, supaya ia salah jalan.', 5.5); });
    }
    return;
  }
  const o = G.kr; if (!G.pj) G.kr -= 4.6 * dt; G.kr = Math.min(G.kr, G.k + 80);
  const d = G.kr - G.k, x = a => o > a && G.kr <= a;
  gbS.move(0, 1, -clamp(d, 2, 60));
  amb.gb.set(G.pj ? 0 : clamp(1.7 - d / 60, .25, 1.5), .4); amb.gb.rate(4.6);
  if (!G.pj && now > (G.gbc || 0)) {
    G.gbc = now + (d < 22 ? 3.5 : 5.5);
    cue(d < 22 ? 'roda gerbong di depan, sangat dekat!' : d < 42 ? 'roda gerbong di depan, dekat' : 'roda gerbong di depan, jauh', 0, -9);
  }
  if (x(430) && G.k < 430) { if (G.wes !== G.side) return sesat('Gerbong itu membelok ke cabang sebelah, lalu terguling.'); G.kb = G.side; }
  if (x(220) && G.k < 220 && G.kb && G.wes !== G.kb) return sesat('Gerbong itu terguling di wesel.');
  if (G.kr < 150) return sesat('Gerbong itu berhenti. Ia tidak mau lebih dekat ke nol.');
  if (d < 4) {
    G.hull--; G.kr = G.k + 60; G.v = -5; G.shake = 1; G.tear = opt.soft ? .15 : .5; vmKick(0, 48, 56, 1.0); Sentuh.rumble(0.72, 1.0, 290);
    fx.dent(src(0, 1, -2)); fx.dent(src(0, 1, -2)); Snd.fx.sting(opt.soft ? .25 : .8);
    G.dents.push(['depan', R(-1, 1), R(1.95, 2.1), .4, .2]);
    if (G.hull <= 0) return die('remuk', 'tabrak');
    say('Gerbong itu menabrak. Badan lori tidak kuat ditabrak terus.', 4);
    cue('tabrakan keras dari depan', 0, -3);
  }
}
function sesat(t) {
  G.gb = 2; amb.gb.set(0, .8);
  const s = src(0, 1, -clamp(G.kr - G.k, 6, 40), { ref: 9 }, 5);
  fx.dent(s); after(.3, () => fx.dent(s)); after(.8, () => fx.thump(s, 1.4));
  G.shake = .7; Sentuh.rumble(0.45, 0.72, 200); cue('besi terguling di depan', 0, -9); after(1.4, () => say(t, 4));
}

/* ---------- roda pintu, bocor, udara ---------- */
function doorTurn() {
  if (G.dv || G.dead) return;
  G.dv = 1; stamp('belakang', 'telapak', 2); cue('roda pintu berputar sendiri', 0, 2);
  if (did('ajarPintu')) say('Roda pintunya! Putar balik.', 3);
}
const lajuPintu = () => G.fin ? 1 / 9 : 1 / 15;
function updDoor() {
  if (G.fin && !G.dv && G.k < -42 && (G.dt2 -= dt) < 0) { G.dt2 = 4; doorTurn(); }
  if (G.dv > 0) {
    G.door += dt * lajuPintu() * G.dv; G.sq = (G.sq || 0) - dt;
    if (G.sq < 0) {
      G.sq = 1.1; fx.squeal(src(0, 1.1, 1.9, { ref: 1.4 }, 2));
      if (G.door > .72) cue('pintu hampir terbuka!', 0, 2);
      else if (G.door > .42) cue('roda pintu berputar', 0, 2);
    }
    if (G.door >= 1) die('masuk');
  }
}
function leak(i) {
  if (G.leak >= 0) return;
  G.leak = i ?? dRand() * 3 | 0; const v = VALVE[G.leak];
  leakS.move(v[0], v[1], v[2]); amb.leak.set(3.2, .2);
  Snd.noise({ f: 2600, d: .5, g: .5, to: src(v[0], v[1], v[2]) });
  cue('udara mendesis dari pipa', v[0], v[2]);
  if (did('ajarBocor')) say('Pipa bocor. Cari desisannya, tutup katupnya.', 4);
}
function updAir() {
  G.air -= dt * (.052 + (G.leak >= 0 ? .55 : 0));
  if (G.leak >= 0) {
    G.lt -= dt;
    if (G.lt < 0) { G.lt = 4.5; const v = VALVE[G.leak]; cue('desis udara dari katup', v[0], v[2]); }
  }
  const low = clamp(1 - G.air / 25, 0, 1); amb.breath.set(low * .6, .5);
  if (G.air < 25 && !G.aw) { G.aw = 1; say('Udara menipis. Pompa ada di dinding kanan.', 4); }
  if (G.air > 40) G.aw = 0;
  if (G.air <= 0) die('sesak');
}

/* ---------- telepon: petugas asli selalu menyebut sandi ---------- */
const CALLS = {
  awal: () => ({ real: 1, l: ['“Pos Mulut ke L-7. Ini Pak Wira.”', '“Sandi malam ini: ' + G.sandi + '. Aku selalu menyebutnya di awal.”', '“Kalau yang menelepon salah sandi, itu bukan aku. Jangan turuti.”', '“Baca papan instruksi di dinding kiri, lalu dorong gasnya. Patok pertama di 0.120.”'], end() { G.known = true; } }),
  lampu: () => ({ l: ['“' + cap(wrong()) + '. Wira. Gelap, ya, di situ?”', '“Nyalakan lampunya sebentar. Yang di atas itu takut terang.”'] }),
  peta: () => ({ real: 1, l: ['“' + cap(G.sandi) + '. Wira.”', '“Petanya salah cetak. Di wesel kedua, 0.640, ambil ' + G.aman.toUpperCase() + '.”', '“Yang ' + lawan() + ' runtuh ke bawah. Tidak ada dasarnya.”', '“Kalau ragu, berhenti sebelum wesel dan pukul palumu. Yang gemanya kosong, jangan.”'] }),
  palsu: () => ({ l: ['“' + cap(wrong()) + '. Ini Wira.”', '“Di wesel 0.640 ambil ' + lawan().toUpperCase() + ', sesuai peta.”', '“Yang ' + G.aman + ' ada orang bekerja. Banyak orang.”'] }),
  jemput: () => ({ l: ['“' + cap(wrong()) + '. Rekamannya sudah lengkap, ya?”', '“Kami jemput dari sini saja. Buka pintumu.”', '“Dingin sekali di luar sini. Buka, Nak.”'] }),
  pulang: () => ({ real: 1, l: ['“…' + G.sandi + '. Wira. Suaraku jelek, kabelnya sudah lama putus.”', '“Dengar. Angka nol itu bohong. Di nol mereka menunggumu.”', '“Jangan buka pintu di nol. Jalan terus sampai gema belakangmu kosong.”', '“Dulu aku yang bilang ‘sebentar lagi’. Aku bilang begitu sampai suaraku habis.”', '“Kali ini harus ada yang keluar.”'] }),
  nol: () => ({ l: ['“Selamat, L-7! Kamu sudah sampai.”', '“Dengar burungnya? Sudah pagi.”', '“Buka pintunya. Semua orang menunggumu. Empat puluh tiga orang.”'] })
};
const cap = s => s[0].toUpperCase() + s.slice(1);
const wrong = () => { const [a, b] = G.sandi.split(' '); return a + ' ' + ({ lima: 'enam', tujuh: 'delapan', dua: 'tiga', sembilan: 'empat' })[b]; };
function call(id) { if (G.call || G.dead) return; G.call = { id, ring: 0, n: 0, up: false, ...CALLS[id]() }; }
function updCall() {
  const c = G.call; G.ringing = c && !c.up; if (!c) return; c.ring -= dt;
  if (!c.up) {
    if (c.ring < 0) {
      c.ring = 2.6;
      if (++c.n > (c.id === 'awal' ? 1e9 : 7)) {
        G.call = null;
        if (c.real && c.id !== 'awal') { const ix = G.did.indexOf('tel_' + c.id); if (ix >= 0) G.did.splice(ix, 1); }
        return;
      }
      fx.ring(src(-1.1, 1.4, -.85, { ref: 1.4 }, 2)); Sentuh.rumble(0.18, 0.06, 55);
      if (c.n === 1 || c.n % 2 === 1) cue('telepon berdering', -1.1, -.85);
    }
  } else if (c.ring < 0) {
    const t = c.l.shift(); if (!t) { hang(); return; }
    c.said = (c.said || 0) + 1;
    say(t, Math.max(3, t.length * .066)); c.ring = Math.max(3.1, t.length * .068);
    const sk = Snd.kawat(src(-1.05, 1.4, -.85, { ref: 1.6 }, 9));
    const callKey = c.said === 1 ? (c.id === 'pulang' ? 'telp_wira_pulang' : c.real ? 'telp_wira' : 'telp_palsu') : null;
    if (!callKey || !Snd.rekam(callKey, sk, .95)) Snd.voice(t, c.real ? 118 : 104, sk, { step: .13, g: .7, size: c.real ? 1 : .9, fall: c.real ? .93 : 1.08, breath: c.real ? .1 : .4 });
  }
}
function pick_up() { vmKick(.65); const c = G.call; if (c && !c.up) { c.up = true; c.ring = .5; fx.click(); } else if (c) hang(); else say('Hanya desis. Kabelnya terdengar seperti orang bernapas.', 3); }
function hang() {
  const c = G.call; G.call = null; vmKick(.5); fx.click(); if (!c) return;
  if (c.real && c.said > 1 && !G.log.includes(c.id)) G.log.push(c.id);
  if (c.id === 'awal') { if (c.said > 1) { G.known = true; G.gapT = 25; } else G.awalT = 5; }
}

/* ---------- naskah menurut kilometer; masing-masing sekali ---------- */
const EV = [
  [0, 45, () => { fx.groan(src(0, 1, -28, { ref: 8, far: .85 }, 5)); cue('roda besi menggema jauh sekali', 0, -12); }],
  [0, 172, () => { cue('jauh di belakang, ada yang ikut berjalan', 0, 9); fx.slither(src(0, 1, 40, { ref: 9 }), 1); }],
  [0, 275, () => panjang(-1)], [0, 402, () => leak(1)], [0, 455, () => call('peta'), 'tel_peta'], [0, 512, () => sitter()], [0, 588, () => call('palsu'), 'tel_palsu'], [0, 690, () => panjang(1)], [0, 800, () => knock('bawah', 4)],
  [0, 868, () => { Snd.duck(.75, .7); stamp('kiri', 'wajah'); stamp('kanan', 'wajah'); fx.thump(wsrc('kiri')); fx.thump(wsrc('kanan')); cue('ada yang menempelkan muka di kedua dinding'); }],
  [0, 950, () => { cue('empat puluh tiga suara berhitung pelan', 0, -9); const s43 = src(0, 1, -9, { ref: 5 }, 8); if (!Snd.rekam('hitung_43', s43, .95)) for (let i = 0; i < 4; i++) Snd.voice('satu dua tiga empat', 90 + i * 26, src(R(-2, 2), 1, -9, { ref: 5 }, 8), { step: .3, whisper: i % 2, breath: .8, g: .6 }); }],
  [0, 372, () => { G.odoMsg = ' 44 '; odo(true); fx.click(); cue('angka kilometer berubah sendiri', -.45, -1.8); after(2.2, () => { G.odoMsg = ''; odo(true); fx.click(); }); }],
  [0, 610, () => { stamp('kiri', 'tulis', '44'); scratch('kiri'); }],
  [0, 775, () => { if (G.lamp) G.flick = 1.4; Snd.duck(.7, .9); const sg = src(-.9, 1, 1.3, { ref: .9 }, 7); if (!Snd.rekam('geser', sg, 1)) Snd.voice('geser sedikit, ada yang mau duduk', 92, sg, { whisper: true, breath: 1.2, step: .15, g: 1 }); cue('bisikan dari bangku kosong', -.9, 1.3, 3.5); }],
  [1, 820, () => { stamp('kanan', 'tulis', 'BUKA'); scratch('kanan'); }],
  [1, 850, () => { G.selfT = 7; fx.tape(); const t = '“…lori L-7, enam rekaman lengkap. Kenapa penumpangnya berdiri semua?”'; const sr = Snd.kawat(src(1.02, 1.1, -.2, { ref: 1.4 }, 9)); if (!Snd.rekam('rekam_diri', sr, 1)) Snd.voice(t, 150, sr, { step: .13, g: .8, breath: .3 }); say(t, 6); cue('alat rekam menyala sendiri', 1.02, -.3); }],
  [1, 372, () => dekat()], [1, 285, () => { stamp('belakang', 'tulis', 'TURUN'); scratch('belakang'); }],
  [1, 880, () => call('jemput'), 'tel_jemput'], [1, 760, () => panjang(1)], [1, 660, () => openSlit()],
  [1, 400, () => { doorTurn(); after(3, () => knock('atas', 3)); }],
  [1, 265, () => leak(2)], [1, 330, () => call('pulang'), 'tel_pulang'], [1, 215, () => panjang(-1)],
  [1, 120, () => { Snd.duck(.75, .8); papers(); for (const w of ['kiri', 'kanan', 'belakang']) fx.thump(wsrc(w), 1.2); cue('semua lembar karbon berubah'); say('Wajah di karbon itu… semuanya menghadap ke arahku.', 4); }],
  [1, 12, () => { call('nol'); G.birds = 1; amb.drone.set(0, 2); }, 'tel_nol'],
  [1, -20, () => { G.fin = true; G.birds = 0; G.call = null; Snd.duck(.9, .5); say('Mereka tahu.', 2); amb.drone.set(.6, .5); amb.fear.set(.5, 1); Snd.fx.scream(opt.soft ? .2 : .6); }],
  [1, -40, () => { G.dv = 0; doorTurn(); }],
  [1, -86, () => { G.fin = false; G.dv = 0; G.door = 0; amb.fear.set(0, .1); amb.drone.set(0, .2); amb.hum.set(0, .5); amb.wind.set(.05, 1); say('Sunyi.', 3); cue('semua bunyi di luar berhenti'); }],
  [1, -35, () => pukul()], [1, -60, () => pukul()]
];
/* tangan-tangan di luar ikut memegang tuasnya */
function pukul() { G.gas = 0; G.gas2 = false; fx.click(); fx.thump(src(0, 1, -1.7), 1.3); G.shake = .8; vmKick(0, 32, 38, .75); Sentuh.rumble(0.55, 0.85, 190); cue('tuas gas terpukul ke netral', 0, -1.6); }
const busy = () => G.pj || G.kt || G.dv || G.call || G.leak >= 0 || G.ap;
function script() {
  EV.forEach((e, i) => {
    const id = e[3] || 'e' + i; if (G.did.includes(id) || !!e[0] !== G.back) return;
    if (e[0] ? G.k > e[1] : G.k < e[1]) return;
    const lebar = !e[3] ? 90 : e[3] === 'tel_palsu' ? 48 : 180;
    if (e[0] ? G.k < e[1] - lebar && e[1] > 20 : G.k > e[1] + lebar) { G.did.push(id); return; }
    if (busy() && !(e[0] && e[1] <= 12)) return;
    G.did.push(id); e[2]();
  });
  if (G.fin) {
    G.bang = (G.bang || 0) - dt;
    if (G.bang < 0) {
      G.bang = R(.4, .9); const w = pick(['kiri', 'kanan', 'belakang', 'atas']);
      fx.thump(wsrc(w), 1.3); G.shake = .6; vmKick(0, 26, 30, .55); Sentuh.rumble(0.45, 0.72, 140); stamp(w, 'telapak');
      cue(w === 'atas' ? 'hantaman dari atap' : 'hantaman di dinding luar', w === 'atas' ? null : WALL[w][0], w === 'atas' ? null : WALL[w][2], 1.4, true);
      if (Math.random() < .3 && G.dents.length < 14) G.dents.push([w, w === 'belakang' ? R(-1, -.6) : R(-1, 1.4), w === 'atas' ? R(-.8, .8) : R(.5, 1.8), R(.15, .25), R(.08, .15)]);
    }
    return;
  }
  if (G.birds) { G.birds -= dt; if (G.birds <= 0) { G.birds = 2.6; fx.birds(); cue('kicau burung'); } }
  if (!G.known && !G.call && (G.awalT -= dt) < 0) { G.awalT = 8; call('awal'); }
  if (!G.known || busy() || G.k < 60 || Math.abs(G.k) < 25) return;
  const bs = G.mut && G.mut.bising ? 1 : 0;
  const fullPush = (G.fullRun || 0) > 14 ? 1.4 : 1;
  G.gapT -= dt * (G.back ? 1.25 : 1) * (bs ? 1.28 : 1) * fullPush;
  if (G.gapT < 0) {
    G.gapT = dR(bs ? 17 : 22, bs ? 28 : 36); const a = dRand();
    if ((G.fullRun || 0) > 15 && G.rec.length >= 1 && a < .42) panjang(dRand() < .5 ? 1 : -1);
    else if (a < .50) knock();
    else if (a < .68) doorTurn();
    else if (a < (bs ? .80 : .85)) leak();
    else if (G.rec.length > (bs ? 1 : 2)) panjang(dRand() < .5 ? 1 : -1);
    else knock();
  }
  G.amb = (G.amb || 9) - dt;
  if (G.amb < 0) {
    G.amb = R(bs ? 4.5 : 7, bs ? 11 : 17); const w = pick(['kiri', 'kanan', 'atas', 'belakang']), p = WALL[w], px = w === 'atas' ? null : p[0], pz = w === 'atas' ? null : p[2];
    pick([
      () => { Snd.fx.creak(wsrc(w)); cue(w === 'atas' ? 'baja atap berderit' : 'dinding baja berderit', px, pz, 2.2, true); },
      () => { Snd.tone({ f: 1900, f2: 1400, d: .05, g: .3, to: wsrc(w) }); cue('denting logam tipis', px, pz, 1.8, true); },
      () => { const zf = R(-30, 30), sl = src(0, 1, zf, { ref: 6, far: .9 }, 7); if (!Snd.rekam('lorong_bisik', sl, .85)) Snd.voice(pick(['pulang', 'dingin', 'buka', 'empat puluh empat', 'masih ada tempat']), R(120, 230), sl, { whisper: true, breath: 1, g: .5, step: .4 }); cue('bisikan jauh dari lorong', 0, zf, 2.4, true); },
      () => { for (let i = 0; i < 4; i++) Snd.noise({ f: 1700, d: .06, g: .25, t: i * .16, to: wsrc(w) }); cue(w === 'atas' ? 'garukan pelan di atap' : 'garukan pelan di luar', px, pz, 2.2, true); },
      () => { const zf = Math.random() < .5 ? -24 : 24; fx.groan(src(0, 1, zf, { ref: 8, far: .85 }, 5)); cue('rel besi mengerang di kejauhan', 0, zf, 2.4, true); }
    ])();
  }
}
function sitter() { G.ap = { t: 0, on: false }; G.flick = 2.4; cue('bangku kayu berderit', -.9, 1.2); Snd.fx.creak(src(-.9, .6, 1.2)); }
const scratch = w => {
  const t = wsrc(w, 4, 1.4);
  for (let i = 0; i < 9; i++) Snd.noise({ f: R(2200, 3800), f2: R(1500, 2600), q: 5, d: R(.1, .24), g: .5, t: i * .2, to: t });
  cue('ada yang menggores dinding luar', WALL[w][0], WALL[w][2]);
};
/* penumpang mendekat setiap kali lampu padam sesaat: bangku, pintu, lalu tepat di depanmu */
function dekat() { G.ap = { t: 0, on: false, st: 0, dk: 0, pos: [-.86, 1.2] }; cue('bangku kayu berderit', -.9, 1.2); Snd.fx.creak(src(-.9, .6, 1.2)); }
function updDekat(a) {
  a.t += dt;
  if (a.dk > 0) {
    a.dk -= dt;
    if (a.dk <= 0) {
      a.st++; a.t = 0;
      if (a.st === 1) { a.on = true; a.pos = [-.86, 1.2]; }
      else if (a.st === 2) a.pos = [.05, 1.35];
      else if (a.st === 3) {
        const s = Math.sin(P.yaw), c = Math.cos(P.yaw);
        a.pos = [clamp(P.x + s * .62, -.95, .95), clamp(P.z - c * .62, -1.2, 1.55)];
        Snd.fx.scream(opt.soft ? .2 : .85); G.tear = opt.soft ? .1 : .6; G.shake = .7;
        cue('seseorang berdiri tepat di depanmu', a.pos[0], a.pos[1]);
      } else {
        G.ap = null; G.flick = .5; cue('kabin kosong lagi'); G.gapT = Math.max(G.gapT, 18); return;
      }
      if (a.st < 3) {
        Snd.voice('hah', 84, src(a.pos[0], 1.4, a.pos[1], { ref: 1 }), { whisper: true, breath: 1.4, step: .4, g: 1 });
        cue('napas berat di dalam kabin', a.pos[0], a.pos[1]);
      }
    }
    return;
  }
  if (a.t > (a.st === 0 ? .8 : a.st === 3 ? .55 : 2.6)) {
    a.dk = .5; Snd.fx.click();
    if (a.st === 2) Snd.duck(.88, .55);
  }
}
function openSlit() {
  G.slit = 1; G.slitE = true; Snd.duck(.75, .7); Snd.fx.creak(src(0, 1.6, -1.9));
  cue('penutup lubang intip bergeser sendiri', 0, -1.9); say('Jangan dilihat. Tutup.', 3);
}

/* ---------- perjalanan ---------- */
function drive() {
  const tv = [-3.4, 0, 3.4, 7][G.gas + 1] * (G.gas < 0 && G.fin ? 1.29 : 1), tb = G.gas < 0 && G.gas2 && !G.fin ? 2 : 1;
  G.v += clamp(tv * tb - G.v, -dt * 3.6, dt * 2.4); if (!G.gas && Math.abs(G.v) < .05) G.v = 0;
  const o = G.k; G.k += G.v * dt; const x = a => (o < a && G.k >= a) ? 1 : (o > a && G.k <= a) ? -1 : 0;
  const bell = a => {
    if (Math.abs(o - a) > Math.abs(G.k - a) && Math.abs(G.k - a) < 28 && G.warn[a] !== 1) {
      G.warn[a] = 1; fx.bell(2); Sentuh.rumble(0.14, 0.05, 34); cue('lonceng wesel ' + (a / 1000).toFixed(3));
    }
    if (Math.abs(G.k - a) > 40) G.warn[a] = 0;
  };
  if (G.v > 0) { bell(220); bell(640); } else if (G.v < 0) bell(430);
  if (x(220) === 1 || x(430) === -1) { G.side = G.wes; fx.wesel(); G.shake = Math.max(G.shake, .22); CAM_FX.vClack = clamp(CAM_FX.vClack - .22, -.38, .38); vmKick(0, G.wes === 'kiri' ? 32 : -32, 22, .45); Sentuh.rumble(0.34, 0.48, 115); cue('lori membelok ke ' + G.wes, null, null, 2.2); }
  if (x(220) === -1 || x(430) === 1) {
    G.side = null; fx.wesel(); Sentuh.rumble(0.24, 0.34, 85);
    const m = [1, 2].find(i => !G.rec.includes(i));
    if (m && G.k > 430) say('Patok di cabang ' + PATOK[m].side + ' belum direkam. Pindahkan wesel, lalu mundur.', 5);
  }
  if (x(640) === 1) { G.side = G.wes === G.aman ? 'kanan' : 'buntu'; fx.wesel(); G.shake = Math.max(G.shake, .24); CAM_FX.vClack = clamp(CAM_FX.vClack - .24, -.38, .38); vmKick(0, G.wes === 'kiri' ? 36 : -36, 24, .5); Sentuh.rumble(0.36, 0.5, 120); cue('lori membelok ke ' + G.wes, null, null, 2.2); }
  if (x(640) === -1) { G.side = null; fx.wesel(); Sentuh.rumble(0.24, 0.34, 85); }
  if (G.back && x(430) === -1) simpan('simpan1');
  if (G.back && x(150) === -1) simpan('simpan2');
  if (G.side === 'kanan' && G.k > 950 && !G.warn.bumper) { G.warn.bumper = 1; say('Di depan ada bumper gerbong. Berhenti sekarang, atau kita disambungkan.', 4); }
  if (G.k < 900) G.warn.bumper = 0;
  PATOK.forEach((p, i) => {
    if (!G.rec.includes(i) && onLine(p) && Math.abs(G.k - p.k) < 24 && !G.warn['p' + i]) {
      G.warn['p' + i] = 1; fx.bell(1); Sentuh.rumble(0.14, 0.05, 34); cue('lonceng patok ' + (p.k / 1000).toFixed(3));
    }
  });
  if (G.side === 'buntu') {
    if (G.k > 700 && did('angin')) { cue('angin bertiup dari bawah', 0, -5); amb.wind.set(1.2, 2); }
    if (G.k > 757) return die('jatuh');
  }
  if (!G.back && G.k < 0) { G.k = 0; G.v = 0; G.gas = 0; }
  if (G.k < -94) { G.k = -94; G.v = 0; G.gas = 0; }
  if (G.k > 985) { G.k = 985; G.v = 0; G.gas = 0; return ending('rangkaian'); }
  G.dist += Math.abs(G.k - o);
  const mv = Math.abs(G.v), acc = (G.v - (G.prevV || 0)) / Math.max(dt, .01);
  G.prevV = G.v;
  G.railPh = (G.railPh || 0) + dt * (1.1 + mv * .55);
  G.sway = Math.max(0, (G.sway || 0) - dt * 2.5);
  G.lampKick = lerp(G.lampKick || 0, clamp(acc * .042, -.34, .34), Math.min(1, dt * 4.5));
  CAM_FX.pitchSurge = lerp(CAM_FX.pitchSurge, clamp(acc * .0038, -.014, .014), Math.min(1, dt * 5));
  if (G.dist > 4.2) {
    G.dist = 0; fx.clack(.22 + mv * .03);
    G.sway = Math.min(1.4, (G.sway || 0) + .46 + mv * .04);
    CAM_FX.vClack = clamp(CAM_FX.vClack - (.085 + mv * .017), -.36, .36);
    vmKick(0, Math.sin(G.railPh || 0) * (8 + mv * 1.4), 14 + mv * 2.4, .12);
    Sentuh.rumble(0.07 + mv * 0.016, 0.05 + mv * 0.014, 30);
  }
  if (!busy() && G.k > 55 && !G.fin) {
    if (G.gas === 2 || (G.gas === -1 && G.gas2)) G.fullRun = Math.min(30, (G.fullRun || 0) + dt);
    else G.fullRun = Math.max(0, (G.fullRun || 0) - dt * .7);
  }
  amb.hum.set(G.birds ? .1 : .15 + Math.abs(G.gas) * .35, .3);
  amb.rel.set(Math.min(1, mv * .16), .25); amb.rel.rate(mv);
  G.odoT -= dt; if (G.odoT < 0) { G.odoT = .16; odo(); }
}

/* ---------- mati, bangun, tamat ---------- */
const WAKE = { remuk: 'Bahumu sakit, seperti pernah terjepit.', masuk: 'Lengan bajumu robek sepanjang bekas jari.', jatuh: 'Perutmu masih merasa jatuh.', tatap: 'Setiap kali berkedip, kamu masih melihat mata itu.', sesak: 'Napas pertama rasanya dipinjam dari orang lain.' };
function die(k, w) {
  if (G.dead || G.end) return; G.dead = { k, w, t: 0 }; amb.badan.set(0, .2); amb.gb.set(0, .2);
  if (!G.how.includes(k)) G.how.push(k); G.deaths++; G.call = null; G.kt = null; G.ap = null; G.ek = false;
  prompt(''); $('#cap').style.opacity = $('#snd').style.opacity = 0; $('#info').textContent = G.inf = '';
  const ob = $('#ob'); if (ob) ob.style.opacity = 0;
  if (vmG) vmG.clearRect(0, 0, 220, 220);
  amb.fear.set(k === 'sesak' ? .3 : 1, .03); amb.leak.set(0, .1); amb.breath.set(0, .1);
  const s = opt.soft ? .3 : 1; P.pitch = 0;
  Sentuh.rumble(0.75, 1.0, 380);
  if (k === 'remuk') { for (let i = 0; i < 5; i++) after(i * .24, () => fx.dent()); after(.3, () => Snd.fx.scream(s * .9, 210)); }
  else if (k === 'masuk') { P.yaw = Math.PI; P.x = 0; fx.squeal(); fx.dent(); after(.35, () => { Snd.fx.scream(s * .7, 300); Snd.fx.scream(s * .6, 760); }); }
  else if (k === 'jatuh') { P.yaw = 0; fx.dent(); Snd.noise({ type: 'lowpass', f: 300, f2: 2400, a: .8, d: 2.2, g: .9 * s }); after(1.9, () => fx.dent()); }
  else if (k === 'tatap') { P.yaw = 0; P.x = 0; Snd.fx.sting(s); after(.25, () => Snd.fx.scream(s * .9)); }
  else { Snd.voice('hah hah hah', 80, null, { whisper: true, breath: 1.2, step: .3, g: .8 }); after(1.3, () => Snd.fx.sting(s * .8)); }
}
function wake() {
  const { k, w } = G.dead, tahu = G.known, log = G.log, dn = G.deaths, how = G.how, t = G.time;
  if ((G.mut && G.mut.satu) || dn >= 4) return ending('peti');
  Object.assign(G, JSON.parse(JSON.stringify(G.cp)));
  G.known = tahu; G.log = log; G.deaths = dn; G.how = how; G.time = t;
  G.hull = Math.max(3, G.hull); G.air = Math.max(70, G.air); G.dents = G.dents.slice(-5);
  saveGame(); quiet(.5);
  cards([['Terbangun', WAKE[k] + '\n' + PELAJARAN[w || k] + '\n\nLori berdiri di KM ' + kmTxt() + '. Di dinding ada goresan baru dengan tulisan tanganmu: ' + ['', 'satu', 'dua', 'tiga'][dn] + '.' + (dn === 3 ? '\nMasih ada tempat untuk satu lagi.' : ''), 9]], () => { reset(); G.gapT = dR(24, 34); });
}
const PELAJARAN = {
  remuk: 'Kalau Yang Panjang lewat: gas netral, lampu padam, diam. Tunggu sampai ia benar-benar menjauh.',
  ketuk: 'Tiga ketukan, balas tiga. Ketukan genap, diam. Tunggu ketukannya selesai dulu.',
  tabrak: 'Gerbong dari ujung menyusul dari depan. Mundur cepat (Q dua kali), lalu pindahkan wesel sesudah kamu melewatinya.',
  masuk: 'Pintu itu jangan sampai terbuka. Kalau rodanya berputar, putar balik.',
  jatuh: 'Di wesel 0.640, turuti hanya telepon yang menyebut sandi benar. Atau pukul palu tepat sebelum wesel: cabang yang runtuh gemanya kosong.',
  tatap: 'Kalau lubang intip terbuka sendiri, tutup sambil memandang ke arah lain.',
  sesak: 'Kalau ada desis, tutup katupnya dulu. Setelah itu pompa di dinding kanan.'
};
const ENDS = {
  rangkaian: () => [['', 'Klak.\nAda yang menyambungkan lori ini ke gerbong terakhir.'], ['', 'Lewat pipa udara terdengar orang-orang bergeser, memberi tempat.\n“Silakan. Kursi empat puluh empat.”'], ['', 'Kereta tahun 1948 itu akhirnya berangkat.'], ['Rangkaian lengkap', 'Akhir 1 dari 4']],
  nol: () => [['', 'Pintu terbuka. Kicau burungnya berhenti serentak.\nTidak ada pagi. Hanya empat puluh tiga orang yang berdiri rapat, menirukan burung.'], ['', '“Selamat datang,” kata mereka dengan suara Pak Wira.'], ['Sampai di nol', 'Akhir 2 dari 4']],
  kosong: () => [['', 'Pukulan terakhir tidak kembali. Tidak ada dinding lagi di luar sana.\nKamu memutar roda pintu.'], ['', 'Rumput basah. Matahari sungguhan.\nPos Mulut kosong. Kabel teleponnya putus, karatan, sudah puluhan tahun.'], ['', 'Di batu peringatan ada empat puluh tiga nama.\nNama masinisnya: Wira.\nDi bawah namanya ada goresan yang masih baru:\n“L-7. Keluar satu.”'], ['Gema kosong', 'Akhir 3 dari 4']],
  peti: () => [['', 'Regu berikutnya menemukan lori L-7 berdiri di KM 0.000.\nPintunya dilas dari dalam.'], ['', 'Di dinding dalam ada empat goresan. Di kertas karbon ada satu wajah.\nWajahmu, menempel dari luar.'], ['Peti besi', 'Akhir 4 dari 4']]
};
function ending(k) {
  if (G.end) return; G.end = k; for (const a in amb) amb[a].set(0, 1);
  const ob = $('#ob'); if (ob) ob.style.opacity = 0;
  if (vmG) vmG.clearRect(0, 0, 220, 220);
  const e = store.get('ends', []); if (!e.includes(k)) { e.push(k); store.set('ends', e); }
  const mati = G.deaths, satu = !!(G.mut && G.mut.satu);
  if (G.daily) {
    store.set('daily_' + G.daily, { end: k, time: Math.floor(G.time), deaths: mati, rec: G.rec.length, mut: mutLabel(G.mut) });
  } else if (k === 'peti' && !satu) {
    G.deaths = 1; Object.assign(G.cp, { deaths: 1, hull: 4, air: 100 }); store.set('save', G.cp);
  } else {
    store.del('save'); store.del('lastQuit');
  }
  const l = ENDS[k](), z = l[l.length - 1];
  l[0][3] = () => k === 'nol' ? Snd.fx.scream(opt.soft ? .2 : .7) : k === 'kosong' ? fx.birds() : fx.couple();
  l[l.length - 2][3] = () => k === 'kosong' ? fx.birds() : fx.thump();
  const tag = [G.daily ? 'Tantangan Harian ' + G.daily : '', mutLabel(G.mut)].filter(Boolean).join(' · ');
  z[1] += `\n\nRekaman ${G.rec.length} dari 6. Mati ${mati} kali. ${Math.floor(G.time / 60)} menit.${tag ? '\n' + tag : ''}${k === 'peti' && !satu && !G.daily ? '\nPilih Lanjutkan untuk mencoba lagi dari titik simpan terakhir.' : ''}`;
  z[2] = 11;
  if (k === 'peti') return cards(l, toMenu);
  G.scene = { k, t: 0, l }; keys = {}; G.ek = false; prompt('');
  $('#cap').style.opacity = $('#snd').style.opacity = 0; $('#info').textContent = G.inf = '';
  G.dv = 0; G.door = 0; G.pj = null; G.push = null; G.near = 0; updRoom();
  fx.squeal(); if (k === 'rangkaian') fx.couple();
}
/* pintu dibuka: fajar, kerumunan, atau gerbong yang menunggu */
function scene() {
  const s = G.scene, o = s.t; s.t += dt;
  const a = v => o < v && s.t >= v, k = Math.min(1, dt * 4);
  P.yaw += wrap(Math.PI - P.yaw) * k; P.pitch += (-.03 - P.pitch) * k;
  P.x += (0 - P.x) * k; P.z += ((s.k === 'kosong' ? .9 : .25) - P.z) * k;
  G.lk += ((s.k === 'nol' && s.t > 2.9 ? .55 : 1) - G.lk) * k;
  if (a(.9)) Snd.fx.creak();
  if (a(1.4) && s.k !== 'rangkaian') fx.birds();
  if (a(3.3)) {
    if (s.k === 'nol') { Snd.fx.scream(opt.soft ? .2 : .8); G.tear = opt.soft ? .1 : .5; }
    if (s.k === 'rangkaian') { Snd.fx.sting(opt.soft ? .25 : .8); cue('semua kepala menoleh bersamaan'); }
    if (s.k === 'kosong') fx.birds();
  }
  render();
  if (s.t > 5.4) { G.scene = null; if (s.k === 'nol') s.l[0][3] = null; cards(s.l, toMenu); }
}
function openDoor() {
  if (G.k <= -84 && G.back) return ending('kosong');
  if (G.back && Math.abs(G.k) < 18) return ending('nol');
  if (!G.back && G.k < 8) return say('Palang luarnya baru dibuka kalau enam rekaman sudah lengkap.');
  die('masuk');
}

/* ---------- interaksi ---------- */
const GASN = ['mundur', 'netral', 'pelan', 'cepat'];
function gas(d) {
  let g = G.gas;
  if (d < 0 && g === -1) { if (!G.gas2) { G.gas2 = true; vmKick(.85); fx.click(); Snd.tone({ f: 115, f2: 148, d: .24, g: .22 }); Sentuh.rumble(0.24, 0.18, 55); cue('gas: mundur cepat', null, null, 1.6); } return; }
  if (d > 0 && g === -1 && G.gas2) { G.gas2 = false; vmKick(.75); fx.click(); fx.rem(); Sentuh.rumble(0.22, 0.16, 50); cue('gas: mundur', null, null, 1.6); return; }
  g = clamp(g + d, -1, 2);
  if (g !== G.gas) {
    const prev = G.gas; G.gas = g; G.gas2 = false; vmKick(.8); fx.click();
    if (g === 0 && prev !== 0) { fx.rem(); Sentuh.rumble(0.26, 0.24, 65); }
    else { Snd.tone({ f: 90, f2: 120 + Math.abs(g) * 18, d: .28, g: .24 }); Sentuh.rumble(0.22, 0.16, 48); }
    cue('gas: ' + GASN[g + 1], null, null, 1.6);
  }
}
function targets() {
  const L = [], c = G.call, r = near();
  L.push({ x: 0, y: 1.2, z: -1.6, r: 1.9, c: .9, gas: 1, t: `maju <b>Q</b>mundur. Gas: ${G.gas < 0 && G.gas2 ? 'mundur cepat' : GASN[G.gas + 1]}`, f: () => gas(1) });
  L.push({ x: -.68, y: 1.15, z: -1.6, r: 1.9, c: .92, t: 'Wesel: ' + G.wes, f: () => { G.wes = G.wes === 'kiri' ? 'kanan' : 'kiri'; arrow(); vmKick(.85); fx.click(); fx.squeal(); Sentuh.rumble(0.28, 0.22, 65); cue('wesel: ' + G.wes, null, null, 1.6); } });
  L.push({ x: .62, y: 1.35, z: -1.8, r: 2, c: .92, t: 'Pukul (R): cek gema', f: hammer });
  /* saat lubang intip terbuka, sudut bidik tutup lebih lebar supaya bisa ditutup sambil memandang agak ke samping */
  L.push({ x: 0, y: 1.66, z: -1.85, r: G.slit ? 2.1 : 1.6, c: G.slit ? .84 : .955, pri: G.slit ? .08 : 0, t: G.slit ? 'Tutup lubang intip' : 'Buka lubang intip', f: slitUse });
  L.push({ x: -1.1, y: 1.42, z: -.85, r: 1.8, c: .9, pri: c ? .06 : 0, hold: c && c.up ? 1 : 0, t: c ? c.up ? 'Tahan: tutup telepon' : 'Angkat telepon' : 'Telepon', f: pick_up });
  L.push({ x: -1.16, y: 1.46, z: 0, r: 1.9, c: .9, t: 'Baca instruksi dan peta (J)', f: book });
  L.push({ x: 1.02, y: 1, z: -.3, r: 1.8, c: .86, hold: r >= 0 && !G.v ? 6 : 0, t: r < 0 ? 'Alat rekam: tidak ada patok di sini' : G.v ? 'Alat rekam: berhenti dulu' : 'Tahan: rekam patok', f: r >= 0 && !G.v ? () => record(r) : () => { vmKick(.4); fx.click(); }, rec: r });
  L.push({ x: 1.05, y: .8, z: .72, r: 1.7, c: .88, hold: 1.5, t: `Tahan: pompa udara (${Math.max(0, Math.round(G.air))}%)`, pump: 1, f: () => { G.air = Math.min(100, G.air + 9); vmKick(.7); fx.pump(); Sentuh.rumble(0.22, 0.14, 50); } });
  L.push({ x: 1.16, y: 1.42, z: .72, r: 1.6, c: .95, t: `Udara ${Math.round(G.air)}%`, f: () => { } });
  if (G.leak >= 0) {
    const v = VALVE[G.leak];
    L.push({ x: v[0], y: v[1], z: v[2], r: 2.1, c: .84, pri: .1, hold: 1.3, t: 'Tahan: tutup katup', f: () => { G.leak = -1; amb.leak.set(0, .1); vmKick(.85); fx.squeal(); Sentuh.rumble(0.3, 0.25, 75); cue('desisnya berhenti'); G.gapT = Math.max(G.gapT, 16); updRoom(); } });
  }
  L.push(G.dv || G.door > 0
    ? { x: 0, y: 1.15, z: 1.85, r: 2.1, c: .8, pri: .1, wheel: 1, hold: 2.2, t: 'Tahan: putar balik roda pintu', f: () => { G.dv = 0; G.door = 0; vmKick(.9); fx.thump(); Sentuh.rumble(0.32, 0.42, 95); cue('pintu terkunci'); G.gapT = Math.max(G.gapT, 16); updRoom(); } }
    : { x: 0, y: 1.15, z: 1.85, r: 1.8, c: .9, hold: 3, t: 'Tahan: BUKA pintu luar', f: openDoor });
  L.push({ x: 1.17, y: 1.42, z: -1.12, r: 1.7, c: .95, t: 'Lihat foto', f: () => say(G.rec.length < 3 ? 'Foto peresmian kereta, 1948. Di belakangnya tertulis: 43 penumpang, 1 masinis. Wajah masinisnya digosok sampai hilang.' : G.rec.length < 5 ? 'Sekarang masinisnya menoleh ke arah telepon.' : 'Yang di tengah belakang itu memakai bajuku.', 5.5) });
  for (const [k, x, y, z] of [['kiri', -1.18, 1.3, 1.3], ['kanan', 1.18, 1.35, 1.2], ['belakang', .82, 1.35, 1.88]]) {
    L.push({ x, y, z, r: 1.8, c: .93, t: 'Periksa karbon ' + k, f: () => say(W.sheets[k].tulis ? 'Tulisan terbalik. Yang menulis ada di luar.' : G.back ? 'Wajah. Menempel dari luar.' : G.rec.length > 2 ? 'Bekas telapak. Jarinya terlalu panjang.' : G.rec.length > 1 ? 'Bekas ujung jari.' : 'Kertas karbon. Apa pun yang menyentuh dinding luar akan membekas di sini.') });
  }
  return L;
}
function slitUse() {
  vmKick(.75); Sentuh.rumble(0.2, 0.12, 42);
  if (G.slit) { G.slit = 0; G.slitE = false; G.slitT = 0; fx.click(); cue('lubang intip tertutup', 0, -1.9, 1.8); updRoom(); return; }
  G.slit = 1; G.slitT = 0; G.slitFxT = 0; fx.click(); G.slitN = (G.slitN || 0) + 1; updRoom();
  if (G.k > 150 || G.back) { G.slitE = true; Snd.fx.sting(opt.soft ? .2 : .6); Sentuh.rumble(0.42, 0.6, 130); say('Ada yang sudah lebih dulu melihat ke dalam.', 3); }
  else say('Rel. Gelap. Dan bau tanah basah.', 3);
}
function record(i) {
  G.rec.push(i); G.rprog[i] = 0; const p = PATOK[i], n = G.rec.length;
  if (n === 6) G.back = true; G.air = Math.min(100, G.air + 12); saveGame();
  fx.tape(); fx.bell(1); Sentuh.rumble(0.22, 0.14, 75);
  const sp = Snd.kawat(src(1.02, 1.1, -.2, { ref: 1.4 }, 10));
  if (!Snd.rekam('patok' + i, sp, 1)) Snd.voice(p.t, i === 4 ? 150 : 96 + i * 9, sp, { step: .13, g: .6, breath: .3 });
  say(p.t, 7); if (n >= 2) papers(); G.gapT = R(14, 22);
  after(7.4, () => { say(n < 6 ? `Tersimpan. Rekaman ${n} dari 6.` : 'Enam rekaman lengkap. Sekarang pulang ke 0.000.', 4); });
  if (i === 0) after(4.5, () => { if (!busy()) knock('kanan', 3); });
  if (i === 3) after(5, () => { if (!busy()) knock('kiri', 2); });
}
const CATAT = {
  awal: () => 'Wira selalu menyebut <b>' + G.sandi + '</b> di awal.',
  peta: () => 'Wesel 0.640: ambil <b>' + G.aman.toUpperCase() + '</b>. Peta salah cetak.',
  pulang: () => 'Angka nol bohong. Jalan terus sampai gema belakang kosong.'
};
function catatanTeleponHtml() {
  const items = G.log.map(q => `<li>${CATAT[q]()}</li>`);
  const lq = G.prevMem || store.get('lastQuit', null);
  const ends = store.get('ends', []);
  if (lq && (lq.rec > 0 || (lq.km && lq.km !== '0.000'))) {
    items.push(`<li><i>Catatan kapur di dinding L-7:</i> "Dinas sebelumnya terputus di KM ${aman(lq.km)} (${lq.rec}/6 patok). Lori pulang sendiri."</li>`);
  }
  if (ends.length) {
    const m = ends.includes('kosong')
      ? 'Log lama L-7: satu petugas pernah keluar di bawah nol, namun lorinya tetap kembali malam ini.'
      : ends.includes('peti')
      ? 'Di balik papan jadwal ada empat goresan kuku yang pernah dicat ulang.'
      : ends.includes('rangkaian')
      ? 'Di pinggir buku dinas tertulis nomor kursi 44 dengan tulisan tangan yang mirip milikmu.'
      : 'Jangan percaya kicau burung di KM 0.000. Kamu sudah pernah membukanya.';
    items.push(`<li><i>Catatan kabin:</i> ${m}</li>`);
  }
  const lx = cekLintasGim();
  if (lx.mg || lx.st) {
    const arsipLine = lx.mg && lx.st
      ? 'Arsip kawat 1997: "Jalur Cabang Pabrik 1997 dan jalur air dekat sumur tua sudah diputus dari Karanglayung — jangan terima sambungan dari sana."'
      : lx.mg
      ? 'Arsip kawat 1997: "Jalur Cabang Pabrik 1997 ditutup usai musim giling terakhir — gerbong tebunya jangan disambung ke L-7."'
      : 'Arsip kawat 1997: "Jalur Cabang Pabrik 1997 dihentikan; getaran dari dekat sumur tua masih merambat lewat kabel pos."';
    items.push(`<li><i>${arsipLine}</i></li>`);
  }
  return items.length ? `<h3>Catatan telepon</h3><ul>${items.join('')}</ul>` : '';
}
function book() {
  const r = [
    'Gas: E maju satu tingkat, Q mundur satu tingkat. Lonceng satu kali tanda patok sudah dekat. Berhenti di patok, lalu tahan alat rekam. Cabang pertama punya patok di <b>kedua sisinya</b>.',
    'Palu (R) memukul badan lori. Baca gemanya: <b>keras</b> itu dinding atau besi, <b>lunak</b> itu bukan, <b>kosong</b> berarti tidak ada apa-apa lagi. Ragu di wesel? Berhenti dan pukul dulu.',
    '<b>Ketukan ganjil</b>: balas dengan palu, sama banyak. <b>Ketukan genap</b>: jangan dibalas.',
    '<b>Yang Panjang</b> tertarik bunyi dan cahaya. Kalau terdengar mendekat: gas netral, lampu padam (F), diam sampai ia lewat. Jangan gelap lebih lama dari perlu.',
    'Kalau roda pintu berputar, putar balik. Kalau pipa mendesis, cari katupnya.',
    'Petugas pos selalu membuka telepon dengan sandi. Sandi malam ini: <b>' + (G.known || (G.call && G.call.id === 'awal' && G.call.l.length < 3) ? G.sandi : '________') + '</b>.',
    'Lubang intip jangan dibuka. Kalau terbuka, jangan ditatap.'
  ];
  read(`<div id="two"><div><h3>Instruksi kerja lori L-7</h3><ol>${r.map(q => `<li>${q}</li>`).join('')}</ol></div><div><canvas id="map" width="250" height="380"></canvas>${catatanTeleponHtml()}</div></div><small>Tekan J atau E untuk menutup</small>`);
  drawMap();
}
function drawMap() {
  const ws = G.aman === 'kanan' ? -1 : 1, g = $('#map').getContext('2d'), y = k => 348 - k * .322;
  const X = (k, s) => k > 220 && k < 430 ? 125 + s * 55 * Math.sin((k - 220) / 210 * Math.PI) : k > 640 ? 125 + s * Math.min(55, (k - 640) * .5) : 125;
  g.clearRect(0, 0, 250, 380);
  /* lembar teknis rel Karanglayung 1948 */
  g.fillStyle = '#dfd4b2'; g.fillRect(0, 0, 250, 380);
  g.strokeStyle = 'rgba(72,56,36,.12)'; g.lineWidth = 1;
  for (let km = 0; km <= 1000; km += 100) { const yy = y(km); g.beginPath(); g.moveTo(8, yy); g.lineTo(242, yy); g.stroke(); }
  g.fillStyle = '#6c5a40'; g.font = 'bold 10px Consolas,monospace'; g.textAlign = 'left';
  g.fillText('JALUR KARANGLAYUNG · L-7', 10, 15);
  /* lintasan rel & bantalan */
  g.strokeStyle = '#2f241a'; g.fillStyle = '#2f241a'; g.lineWidth = 3; g.font = '12px Consolas,"Arial Narrow",Arial';
  for (const s of [-1, 1]) { g.beginPath(); for (let k = 0; k <= (s === ws ? 980 : 800); k += 5) { const x = X(k, s); k ? g.lineTo(x, y(k)) : g.moveTo(x, y(k)); } g.stroke(); }
  PATOK.forEach((p, i) => {
    const s = p.k > 640 ? ws : p.side === 'kanan' ? 1 : -1, x = p.side || p.k > 640 ? X(p.k, s) : 125;
    g.fillStyle = G.rec.includes(i) ? '#4b8242' : '#9b2415'; g.beginPath(); g.arc(x, y(p.k), 5.5, 0, 7); g.fill();
    g.strokeStyle = '#dfd4b2'; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = G.rec.includes(i) ? '#2b5225' : '#2f241a'; g.textAlign = s < 0 ? 'right' : 'left';
    g.fillText((p.k / 1000).toFixed(3) + (G.rec.includes(i) ? ' ✓' : ''), x + s * 11, y(p.k) + 4);
  });
  /* posisi lori L-7 saat ini pada peta */
  const kc = clamp(G.k, -20, 985);
  const ls = kc > 220 && kc < 430 ? (G.side === 'kanan' ? 1 : -1) : kc > 640 ? (G.side === 'buntu' ? -ws : ws) : 0;
  const lx = ls ? X(kc, ls) : 125, ly = y(Math.max(0, kc));
  g.fillStyle = '#1d1712'; g.fillRect(lx - 6, ly - 4, 12, 8);
  g.fillStyle = '#a8f08c'; g.fillRect(lx - 4, ly - 2, 8, 4);
  g.fillStyle = '#2f241a'; g.textAlign = 'left';
  g.fillText('wesel 0.220', 138, y(212)); g.fillText('wesel 0.640', 138, y(628)); g.fillText('0.000 Pos Mulut', 138, y(0) + 4);
  if (G.log.includes('peta')) {
    g.fillStyle = '#9b2415'; g.font = 'italic 13px "Segoe Print",cursive'; g.textAlign = ws < 0 ? 'left' : 'right';
    g.fillText('ambil ' + G.aman.toUpperCase() + '!', ws < 0 ? 150 : 100, y(850));
  }
  g.fillStyle = 'rgba(216,204,168,.92)'; g.fillRect(0, 362, 250, 18);
  g.fillStyle = '#3d3020'; g.font = '10.5px "Arial Narrow",Arial'; g.textAlign = 'center';
  g.fillText('■ L-7   ● Patok   ✓ Terekam', 125, 374);
}
H.key = c => {
  if (G.dead || G.end) return;
  if (c === 'KeyF') { G.lamp = !G.lamp; vmKick(.45); fx.click(); Sentuh.rumble(0.14, 0.05, 28); cue(G.lamp ? 'lampu kabin menyala' : 'lampu kabin padam', null, null, 1.5, true); }
  else if (c === 'KeyR') hammer();
  else if (c === 'KeyJ') book();
  else if (c === 'KeyE') { const t = aim(targets()); if (t && !t.hold) t.f(); else if (t && t.hold) { vmKick(.5); fx.click(); } G.ek = true; }
  else if (c === 'KeyQ') { const t = aim(targets()); if (t && t.gas) gas(-1); }
};
H.up = c => { if (c === 'KeyE') G.ek = false; };
H.pause = () => { if (G) G.ek = false; };
H.quit = () => {
  if (!G || G.end || mode === 'menu') return;
  store.set('lastQuit', { km: kmTxt(), rec: G.rec.length, deaths: G.deaths, back: !!G.back, ts: Date.now() });
};
H.redraw = () => { if (G) { render(); drawViewmodel(); } };
H.arsipExtra = () => {
  if (!G) return '';
  const extra = [G.daily ? 'Harian ' + G.daily : '', mutLabel(G.mut)].filter(Boolean).join(' · ');
  let h = `<h3>Status lori L-7</h3><p>KM ${kmTxt()} · Rekaman ${G.rec.length} dari 6 · Udara ${Math.max(0, Math.round(G.air))}%${extra ? '<br>' + aman(extra) : ''}</p>`;
  h += catatanTeleponHtml();
  return h;
};

/* ---------- atmosfer lubang intip: rel bergulir, percikan baja, debu terowongan ---------- */
const slitDust = Array.from({ length: 12 }, (_, i) => ({ a: (i / 12) * Math.PI * 2 + i * .37, d: (i * .19) % 1, sp: .45 + (i % 4) * .18 }));
const slitSpark = Array.from({ length: 7 }, (_, i) => ({ s: i % 2 ? 1 : -1, p: (i * .29) % 1, l: .5 + (i % 3) * .25 }));
function updSlitFX() {
  if (!G.slit || G.slitE || G.dead || G.scene) return;
  const mv = Math.abs(G.v), dir = G.v >= 0 ? 1 : -1;
  G.slitScroll = ((G.slitScroll || 0) + G.v * dt * .95) % 1;
  if (G.slitScroll < 0) G.slitScroll += 1;
  G.slitFxT = (G.slitFxT || 0) - dt;
  if (G.slitFxT > 0) return;
  G.slitFxT = .062;
  Art.redraw(Art.T.rail, 128, 64, (g, w, h) => {
    g.fillStyle = '#040505'; g.fillRect(0, 0, w, h);
    /* lengkung batu lembap di kejauhan */
    Art.stain(g, 64, 24, 40, '36,44,40', .34);
    g.strokeStyle = 'rgba(72,78,70,.16)'; g.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      const f = (i * .25 + G.slitScroll * .25) % 1, r = 10 + f * 52;
      g.beginPath(); g.arc(64, 26 + f * 12, r, Math.PI, 0); g.stroke();
    }
    /* bantalan rel bergerak mengikuti kecepatan lori */
    for (let i = 0; i < 6; i++) {
      const t = (i / 6 + G.slitScroll / 6) % 1, p = t * t;
      const y = 25 + p * (h - 25), hw = 4 + p * 44;
      g.strokeStyle = `rgba(74,66,54,${(.14 + p * .36).toFixed(2)})`; g.lineWidth = 1 + p * 2;
      g.beginPath(); g.moveTo(64 - hw, y); g.lineTo(64 + hw, y); g.stroke();
    }
    /* dua batang rel baja */
    g.strokeStyle = '#60655c'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(26, h); g.lineTo(62, 24); g.moveTo(102, h); g.lineTo(66, 24); g.stroke();
    g.strokeStyle = 'rgba(212,222,202,.42)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(27, h); g.lineTo(62, 24); g.moveTo(101, h); g.lineTo(66, 24); g.stroke();
    /* debu & aliran udara terowongan */
    for (const q of slitDust) {
      q.d = (q.d + (.012 + mv * .018) * q.sp * dir + 1) % 1;
      const r0 = 4 + q.d * 56, r1 = r0 + 2 + mv * 1.4;
      const x0 = 64 + Math.cos(q.a) * r0, y0 = 24 + Math.sin(q.a) * r0 * .62;
      const x1 = 64 + Math.cos(q.a) * r1, y1 = 24 + Math.sin(q.a) * r1 * .62;
      g.strokeStyle = `rgba(176,188,172,${(.1 + q.d * .22).toFixed(2)})`; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
    /* percikan logam dari roda baja saat lori melaju */
    if (mv > .7) {
      const spInt = clamp((mv - .6) * .25 + (G.sway || 0) * .45, 0, 1);
      for (const sp of slitSpark) {
        sp.p = (sp.p + .055 + mv * .028) % 1;
        const u = sp.p, px = 64 + sp.s * (5 + u * 44), py = 26 + u * u * 36 - Math.sin(u * Math.PI) * 5;
        g.strokeStyle = `rgba(255,186,92,${(spInt * (1 - u * .7) * .85).toFixed(2)})`; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(px, py); g.lineTo(px - sp.s * (3 + mv * .7), py - 2.2); g.stroke();
      }
    }
  });
}

/* ---------- palu inspeksi & sarung tangan kerja di sudut kanan bawah ---------- */
function drawViewmodel() {
  if (!vmCv) { vmCv = $('#vm'); if (vmCv) vmG = vmCv.getContext('2d'); }
  if (!vmG) return;
  if (mode !== 'play' || !G || G.dead || G.scene || G.end) { vmG.clearRect(0, 0, 220, 220); return; }
  G.vmSwing = Math.max(0, (G.vmSwing || 0) - dt * 3.1);
  G.vmUse = Math.max(0, (G.vmUse || 0) - dt * 4.4);

  const g = vmG, s = opt.shake ? 1 : 0, softK = opt.soft ? .5 : 1, mv = Math.abs(G.v);
  /* pegas inersia orde-2 (Loop 5): menoleh, figure-8 langkah kabin, goyangan rel & tarikan gas/rem, serta sentakan alat */
  const yawRate = clamp(wrap(P.yaw - VM_SP.lyaw) / Math.max(dt, .008), -9, 9);
  const pitchRate = clamp((P.pitch - VM_SP.lpitch) / Math.max(dt, .008), -7, 7);
  VM_SP.lyaw = P.yaw; VM_SP.lpitch = P.pitch;
  const spd = clamp((P.v || 0) / 1.8, 0, 1.25);
  const figX = Math.sin(P.bob * 4) * 5.4 * spd * s;
  const figY = Math.sin(P.bob * 8) * 3.8 * spd * s;
  const railX = (Math.sin(G.railPh || 0) * (mv * .5 + (G.sway || 0) * 2.1) + (G.lampKick || 0) * 14) * s;
  const railY = (Math.sin((G.railPh || 0) * 2.0) * mv * .28 + Math.sin(now * 1.45) * 1.5) * s;
  const targX = clamp(-yawRate * 3.4, -18, 18) * s + figX + railX;
  const targY = clamp(pitchRate * 2.8, -14, 14) * s + figY + railY;
  const targR = clamp(-yawRate * .028 - (CAM_FX.vRight || 0) * .018 + (G.lampKick || 0) * .22, -.2, .2) * s + Math.sin(P.bob * 4) * .024 * spd * s;
  const kS = 148, cS = 17.0;
  VM_SP.vx += ((targX - VM_SP.x) * kS - VM_SP.vx * cS) * dt;
  VM_SP.vy += ((targY - VM_SP.y) * kS - VM_SP.vy * cS) * dt;
  VM_SP.vrot += ((targR - VM_SP.rot) * 124 - VM_SP.vrot * 15.2) * dt;
  VM_SP.x = clamp(VM_SP.x + VM_SP.vx * dt, -24, 24);
  VM_SP.y = clamp(VM_SP.y + VM_SP.vy * dt, -20, 24);
  VM_SP.rot = clamp(VM_SP.rot + VM_SP.vrot * dt, -.32, .32);

  const dread = clamp((G.near || 0) * .9 + (G.fin ? .8 : 0) + (G.kt ? .32 : 0) + clamp(1 - G.air / 28, 0, 1) * .5, 0, 1.2);
  let tx = 148 + VM_SP.x, ty = 176 + VM_SP.y, rot = -.34 + VM_SP.rot, sc = 1;
  /* gemetar ketegangan (menghormati opt.shake & opt.soft) */
  tx += (Math.sin(now * 21) * 1.25 + Math.cos(now * 15) * .85) * dread * s * softK;
  ty += (Math.cos(now * 19) * 1.15) * dread * s * softK;
  if (G.pumping) { ty += Math.sin(now * 10) * 8; rot += Math.sin(now * 10) * .08; }
  /* sentakan saat mengoperasikan tuas/sakelar */
  if (G.vmUse > .005) {
    const u = Math.sin(G.vmUse * Math.PI);
    tx -= u * 10; ty += u * 13; rot -= u * .15;
  }
  /* ayunan pukul palu yang terasa berat dengan pantulan baja */
  let sparkK = 0;
  if (G.vmSwing > .005) {
    const p = 1 - G.vmSwing;
    if (p < .22) {
      const u = p / .22;
      tx += u * 14; ty += u * 7; rot += u * .32;
    } else if (p < .46) {
      const u = (p - .22) / .24, e = u * u * (3 - 2 * u);
      tx += 14 - e * 56; ty += 7 - e * 30; rot += .32 - e * 1.08; sc = 1 + e * .07;
      if (u > .72) sparkK = (u - .72) / .28;
    } else {
      const u = (p - .46) / .54, ease = 1 - Math.pow(1 - u, 2), rec = Math.sin(u * Math.PI * 2) * (1 - u);
      tx += -42 * (1 - ease) + rec * 4; ty += -23 * (1 - ease) + rec * 3;
      rot += -.76 * (1 - ease) + rec * .11; sc = 1 + .07 * (1 - ease);
      if (u < .18) sparkK = 1 - u / .18;
    }
  }

  const gl = G.vmGlow || { lamp: G.lk, phos: .25, alert: 0 };
  const br = clamp(.24 + gl.lamp * .76 + gl.phos * .26 + gl.alert * .34, .22, 1.25);
  const hiR = clamp(Math.round(182 * gl.lamp + 48 * gl.phos + 215 * gl.alert + 54), 38, 255);
  const hiG = clamp(Math.round(142 * gl.lamp + 162 * gl.phos + 44 * gl.alert + 50), 34, 255);
  const hiB = clamp(Math.round(96 * gl.lamp + 68 * gl.phos + 30 * gl.alert + 46), 30, 235);
  const lit = (r, gg, b, k = 1) => `rgb(${clamp(r * br * k + hiR * .14, 6, 255) | 0},${clamp(gg * br * k + hiG * .14, 6, 255) | 0},${clamp(b * br * k + hiB * .14, 6, 255) | 0})`;

  g.clearRect(0, 0, 220, 220);
  g.save();
  g.translate(tx, ty);
  g.rotate(rot);
  g.scale(sc, sc);

  /* gagang kayu jati tua */
  g.fillStyle = lit(96, 65, 38);
  g.beginPath(); g.moveTo(-7, 62); g.lineTo(8, 62); g.lineTo(5, -66); g.lineTo(-5, -66); g.closePath(); g.fill();
  g.fillStyle = lit(56, 36, 20); g.fillRect(1, -64, 4, 124);
  g.fillStyle = `rgba(${hiR},${hiG},${hiB},${(.18 * br).toFixed(2)})`; g.fillRect(-5, -64, 2.2, 118);
  /* cincin kuningan pengikat leher palu */
  g.fillStyle = lit(156, 122, 58); g.fillRect(-6.5, -62, 13, 8);
  g.fillStyle = `rgba(${hiR},${hiG},${hiB},${(.32 * br).toFixed(2)})`; g.fillRect(-6, -61, 4, 6);

  /* kepala palu besi tempa pemeriksa rel */
  g.fillStyle = lit(82, 84, 80);
  g.beginPath();
  g.moveTo(-36, -80); g.lineTo(-28, -84); g.lineTo(24, -82); g.lineTo(35, -75);
  g.lineTo(35, -68); g.lineTo(22, -63); g.lineTo(-28, -62); g.lineTo(-36, -65);
  g.closePath(); g.fill();
  /* sisi gelap bawah & kilap tepi baja atas */
  g.fillStyle = lit(42, 44, 42); g.fillRect(-28, -69, 54, 6);
  g.fillStyle = `rgba(${hiR},${hiG},${hiB},${clamp(.38 * br, .14, .72).toFixed(2)})`;
  g.beginPath(); g.moveTo(-35, -79); g.lineTo(-27, -83); g.lineTo(23, -81); g.lineTo(22, -77); g.lineTo(-33, -76); g.closePath(); g.fill();
  /* muka pemukul kiri yang tergores besi */
  g.fillStyle = lit(122, 120, 112); g.fillRect(-37, -80, 5, 15);
  g.fillStyle = `rgba(${hiR},${hiG},${hiB},${(.55 * br).toFixed(2)})`; g.fillRect(-37, -79, 2, 12);

  /* percikan logam singkat di muka palu saat memukul baja */
  if (sparkK > .05) {
    g.strokeStyle = `rgba(255,222,140,${(sparkK * .95).toFixed(2)})`; g.lineWidth = 1.8;
    for (let i = 0; i < 4; i++) {
      const a = 2.4 + i * .42, L = 12 + sparkK * 18;
      g.beginPath(); g.moveTo(-38, -72); g.lineTo(-38 + Math.cos(a) * L, -72 + Math.sin(a) * L); g.stroke();
    }
  }

  /* lengan & sarung tangan kerja kanvas gelap */
  g.fillStyle = lit(38, 36, 32);
  g.beginPath(); g.moveTo(-12, 74); g.lineTo(28, 74); g.lineTo(20, 26); g.lineTo(-14, 30); g.closePath(); g.fill();
  /* manset jahitan pergelangan */
  g.fillStyle = lit(56, 50, 40); g.fillRect(-13, 38, 36, 9);
  g.strokeStyle = `rgba(${hiR},${hiG},${hiB},${(.22 * br).toFixed(2)})`; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(-12, 41); g.lineTo(22, 41); g.stroke();
  /* jari-jari bersarung tangan menggenggam gagang */
  for (let i = 0; i < 4; i++) {
    const fy = -8 + i * 10.5;
    g.fillStyle = lit(50 - i * 2, 47 - i * 2, 42 - i * 2);
    g.beginPath(); g.roundRect ? g.roundRect(-15, fy, 27, 9, 4) : g.rect(-15, fy, 27, 9); g.fill();
    g.fillStyle = `rgba(${hiR},${hiG},${hiB},${(.2 * br).toFixed(2)})`; g.fillRect(-13, fy + 1, 14, 2);
  }
  /* ibu jari menahan sisi depan gagang */
  g.fillStyle = lit(58, 54, 47);
  g.beginPath(); g.ellipse(9, -6, 7.5, 13, -.28, 0, Math.PI * 2); g.fill();
  g.fillStyle = `rgba(${hiR},${hiG},${hiB},${(.22 * br).toFixed(2)})`;
  g.beginPath(); g.ellipse(7, -10, 3.2, 6, -.28, 0, Math.PI * 2); g.fill();

  g.restore();
}

/* ---------- panduan singkat perjalanan pertama (< 30 detik, hilang otomatis) ---------- */
function updOnboard() {
  const el = $('#ob'); if (!el) return;
  if (mode !== 'play' || !G || G.dead || G.scene || G.end || G.obStep >= 3) {
    if (G && G.obMsg) { G.obMsg = ''; el.style.opacity = 0; }
    return;
  }
  if (G.rec.length > 0 || G.k > 135) {
    G.obStep = 3; store.set('ob', true); G.obMsg = ''; el.style.opacity = 0; return;
  }
  if (G.time < 3.2 && !G.known) return;
  let txt = '';
  if (G.obStep === 0) {
    txt = 'Tuas GAS di meja depan: tekan E untuk melaju pelan (Q untuk mundur).';
    if (G.gas !== 0) { G.obStep = 1; G.obT = 0; }
  } else if (G.obStep === 1) {
    txt = 'Pantau angka KM & layar GEMA; tekan R untuk memukul baja dan mendengar pantulan rel.';
    if ((G.ham && G.ham > 0) || G.k > 48) { G.obStep = 2; G.obT = 0; }
  } else if (G.obStep === 2) {
    G.obT = (G.obT || 0) + dt;
    txt = 'Dengarkan gema rel & telepon dulu sebelum tergoda membuka lubang intip di atas meja.';
    if (G.obT > 9.5 || G.slit || G.k > 116) { G.obStep = 3; store.set('ob', true); txt = ''; }
  }
  if (txt !== G.obMsg) {
    G.obMsg = txt;
    el.textContent = txt ? Sentuh.teks(txt) : '';
    el.style.opacity = txt ? 1 : 0;
  }
}

/* ---------- gambar ---------- */
function render() {
  const q = G.dead, sc = G.scene, t = q ? q.t : 0, m = W.m, s = opt.shake ? 1 : 0, softK = opt.soft ? .45 : 1, mv = Math.abs(G.v), sh = G.shake * s * softK;
  const swImp = G.sway || 0, rph = G.railPh || now * 1.9;
  /* Loop 6: pegas bobot langkah kabin, ayunan pegas sambungan rel, strafe banking ±1.1°, & FOV dinamis mulus */
  CAM_FX.vStep += ((-CAM_FX.stepDip) * 165 - CAM_FX.vStep * 19) * dt;
  CAM_FX.stepDip = clamp(CAM_FX.stepDip + CAM_FX.vStep * dt, -.04, .035);
  CAM_FX.vClack += ((-CAM_FX.clackDip) * 130 - CAM_FX.vClack * 15) * dt;
  CAM_FX.clackDip = clamp(CAM_FX.clackDip + CAM_FX.vClack * dt, -.035, .035);
  const strafeTarget = (mode === 'play' && !q && !sc) ? clamp(-(CAM_FX.vRight || 0) / 1.9, -1, 1) * .0192 : 0;
  CAM_FX.strafeRoll += (strafeTarget - CAM_FX.strafeRoll) * Math.min(1, dt * 8.5);
  cam.x = P.x; cam.z = P.z;
  cam.y = 1.6 + (Math.sin(P.bob * 8) * .013 + CAM_FX.stepDip + CAM_FX.clackDip + Math.sin(now * 1.35) * .0035 + Math.sin(rph * 2.6) * .0016 * mv) * s + Math.sin(now * 26) * .01 * sh;
  cam.yaw = P.yaw + Math.sin(now * 24) * .008 * sh;
  cam.pitch = P.pitch + (CAM_FX.pitchSurge + CAM_FX.stepDip * .22 + CAM_FX.clackDip * .28) * s;
  cam.roll = (CAM_FX.strafeRoll + Math.sin(rph) * .0042 * mv + Math.sin(rph * 2.1) * .0024 * swImp) * s + Math.sin(now * 22) * .007 * sh;
  let fade = 1, push = {}, amber = [1.15, .93, .66], tint = null;
  const gelapOn = mode === 'menu' ? !!opt.mutGelap : !!(G.mut && G.mut.gelap);
  const dimMut = gelapOn ? .42 : 1;
  let lampK = G.lk * dimMut; const j = opt.soft ? .2 : 1, js = opt.shake ? j : 0;
  if (sc) fade = clamp((5.4 - sc.t) / .7, 0, 1);
  if (q) {
    fade = clamp((2.3 - t) / .35, 0, 1); tint = [1.12, .82, .76];
    if (q.k === 'remuk') {
      const c = t * .34; push.kiri = push.kanan = (a, b) => c * (1 + .5 * Math.sin(a * 4 + b * 3)); push.atas = a => c * 1.25 * (1 + .35 * Math.sin(a * 5)); push.depan = () => c * .5;
      cam.y -= t * .35; cam.roll += Math.sin(t * 27) * .05 * js; lampK = clamp(1 - t * .3, .35, 1) * dimMut;
    } else if (q.k === 'jatuh') {
      cam.pitch = -Math.min(.9, t * .8); cam.roll = t * .5 * (opt.shake ? 1 : 0); cam.y += Math.sin(t * 30) * .02 * js; fade = clamp((2.05 - t) / .08, 0, 1);
    } else if (q.k === 'masuk') {
      cam.z = lerp(P.z, 1.0, clamp(t * .7, 0, 1)); cam.roll = Math.sin(t * 25) * .04 * js;
    } else if (q.k === 'sesak') {
      lampK = clamp(.8 - t * .5, .14, 1) * dimMut; cam.roll = t * .14 * (opt.shake ? 1 : 0); cam.y -= t * .3; cam.pitch = .1 + t * .15;
    }
  }
  const fajar = sc && sc.k === 'kosong';
  E.setAtt(1, fajar ? 0 : (G.fin || (sc && sc.k === 'nol')) ? .07 : .03);
  const lowAirF = clamp(1 - G.air / 28, 0, 1);
  const targetFov = keys.Zoom && !q && !sc
    ? 42
    : 74 + clamp(mv / 7, 0, 1) * 1.8 - (lowAirF * 2.4 + (G.near || 0) * 1.8) * softK + Math.sin(now * 1.2) * (.35 + lowAirF * .7 + (G.near || 0) * .55) * s * softK;
  CAM_FX.fov += (targetFov - CAM_FX.fov) * Math.min(1, dt * (keys.Zoom ? 10 : 7));
  setFovSmart(CAM_FX.fov);
  E.begin();
  if (G.push) push.atas = G.push;
  if (W.dents !== G.nd || W.dents.length !== G.nl) { G.nd = W.dents; G.nl = W.dents.length; World.penyok(); }
  const ayun = Math.sin(rph * .85) * (.15 + mv * .055 + swImp * .075 + G.shake * .32) + (G.lampKick || 0); World.ayun(ayun);
  for (const k in m) { const w = World.warp(k, push[k]); E.draw(m[k], w ? { warp: w } : null); }
  const la = W.lampAt, d = (o, x, y, z, i = {}) => E.draw(o, { x, y, z, lamp: i.lamp ?? la(x, y, z), ...i });
  const rot = a => { const c = Math.cos(a), n = Math.sin(a); return (x, y, z) => [x * c - y * n, x * n + y * c, z]; };
  const tilt = a => { const c = Math.cos(a), n = Math.sin(a); return (x, y, z) => [x, y * c - z * n, y * n + z * c]; };
  const op = q && q.k === 'masuk' ? Math.min(1.5, t * 2.6) : sc ? Math.min(1.75, Math.max(0, sc.t - .9) * .75) : Math.max(0, G.door - .8) * .35;
  d(D.door, .45, 0, 1.87, { ry: -op });
  if (op > .2 && !sc) d(D.void, 0, 1, 3.2, { ry: Math.PI, s: 2, tanpaBayang: true });
  if (fajar) d(D.dawn, 0, 1.4, 3.4, { ry: Math.PI, s: 1.25, tanpaBayang: true });
  if (sc && !fajar) {
    d(D.void, 0, 1, 7.5, { ry: Math.PI, s: 4, tanpaBayang: true });
    const g = sc.k === 'nol';
    for (let i = 0; i < (g ? 17 : 10); i++) {
      const x = g ? ((i * 5) % 7 - 3) * .27 : (i % 2 ? .62 : -.62);
      const z = g ? 2.75 + (i % 4) * .42 - Math.max(0, sc.t - 3.3) * .8 : 2.9 + (i >> 1) * .85;
      const l = clamp(44 - (z - 2.4) * 8, 9, 44), u = g ? .84 + ((i * 7) % 5) * .055 : 1, h = g ? 1.7 * u : 1.24;
      if (g) d(D.stand, x * clamp((z - 1) / 1.6, .35, 1), 0, z, { ry: Math.PI, lamp: l, s: u });
      else if (i !== 1) d(D.sit, x, 0, z, { ry: 0, lamp: l });
      if (g || i !== 1) d(D.heads[(i * 5) % 4], g ? x * clamp((z - 1) / 1.6, .35, 1) : x, h, z - .03, { s: g ? 1 + ((i * 3) % 4) * .05 : 1, warp: g && sc.t > 2.2 ? rot(((i * 5) % 7 - 3) * .07 * Math.min(1, sc.t - 2.2)) : null, ry: g || sc.t > 3.4 ? Math.atan2(cam.x - x, cam.z - z) : 0, lamp: l + 10 });
    }
  }
  if (op < .2) d(D.wheel, 0, 1.1, 1.79, { warp: rot(G.door * 9), lamp: 60 });
  d(D.lever, 0, .86, -1.6, { warp: tilt(-(G.gas < 0 ? (G.gas2 ? -2 : -1) : G.gas) * .3), lamp: 70 });
  d(D.leverB, -.68, .86, -1.6, { warp: rot(G.wes === 'kiri' ? .45 : -.45), lamp: 65 });
  const hs = clamp(1 - (now - (G.ham || -9)) * 4, 0, 1);
  d(D.hammer, .95, .9 + hs * .1, -1.6, { warp: tilt(-hs * 1.1 + .2), lamp: 60 });
  VALVE.forEach((v, i) => d(D.valve, v[0], v[1], v[2], { ry: v[3], warp: rot(i === G.leak ? now * 3 : 0), lamp: 50 }));
  d(D.hand, -1.0, G.call && G.call.up ? 1.62 : 1.48, -.85, { ry: 0, lamp: 60 });
  if (G.selfT > 0) { G.selfT -= dt; G.rspin = (G.rspin || 0) + dt * 5; }
  const rr = G.rspin || 0;
  for (const z of [-.42, -.18]) d(D.reel, 1.02, 1.035, z, { ry: rr, lamp: 60 });
  d(D.pump, 1.02, .62 + (G.pumping ? Math.abs(Math.sin(now * 4)) * .16 : 0), .72, { lamp: 55 });
  d(D.odo, -.45, 1.37, -1.815, { tanpaBayang: true });
  d(D.echo, .55, 1.4, -1.82, { tanpaBayang: true });
  d(D.arrow, -.68, 1.12, -1.8, { tanpaBayang: true });
  d(D.gauge, 1.155, 1.42, .72, { ry: -Math.PI / 2, tanpaBayang: true });
  d(D.needle, 1.148, 1.42, .72, { ry: -Math.PI / 2, warp: rot(2.2 - clamp(G.air, 0, 100) * .044), tanpaBayang: true });
  const airAlert = G.air < 25 || G.leak >= 0, telAlert = !!(G.call && !G.call.up), patokReady = near() >= 0;
  const hazardEsc = airAlert || G.dv > 0 || G.fin || (G.gb === 1 && (G.kr - G.k) < 40) || (G.pj && G.near > .35) || !!G.kt;
  if (airAlert) d(D.label, 1.15, 1.7, .5, { ry: -Math.PI / 2 });
  if (telAlert) d(D.label, -1.05, 1.58, -.98, { ry: Math.PI / 2 });
  if (patokReady) d(D.label, 1.02, 1.09, -.02, { ry: -.8 });
  if (G.slit) d(G.slitE ? D.slitE : D.slit, 0, 1.665, -1.855, { tanpaBayang: true });
  else d(D.cover, 0, 1.665, -1.85, { tanpaBayang: true });
  d(D.sheet.kiri, -1.165, 1.3, 1.3, { ry: Math.PI / 2 });
  d(D.sheet.kanan, 1.165, 1.35, 1.2, { ry: -Math.PI / 2 });
  d(D.sheet.belakang, .82, 1.35, 1.865, { ry: Math.PI });
  d(D.sheet.atas, .4, 2.17, .95, { warp: (x, y) => [x, 0, y] });
  const sw = ayun * .55;
  d(G.lk > .25 ? D.lamp : D.lampO, 0, 2.02, -.25, { warp: rot(sw), lamp: 30 });
  if (G.ap && G.ap.on && G.ap.st > 1) {
    const [x, z] = G.ap.pos, ry = Math.atan2(P.x - x, P.z - z);
    if (!(G.ap.dk > 0)) { d(D.stand, x, -.06, z, { ry, lamp: 44 }); d(D.pHead, x, 1.63, z, { ry, lamp: 62, warp: rot(.2 * (G.ap.st - 1)) }); }
  } else if (G.ap && G.ap.on) {
    d(D.sit, -.86, 0, 1.2, { ry: 1.7, lamp: 34 }); d(D.pHead, -.84, 1.24, 1.2, { ry: Math.atan2(P.x + .84, P.z - 1.2), lamp: 40 });
  }
  if (q && q.k === 'masuk') for (let i = 0; i < 9; i++) { const a = clamp(t * 1.6 - i * .06, 0, 1) * .36 + (t > 1.75 ? (t - 1.75) * .7 : 0); d(D.arm, Math.sin(i * 2.3) * .36, .8 + (i % 5) * .23, 2.95 - a, { ry: Math.sin(i * 1.7) * .16 + R(-.03, .03) * js, lamp: 34 }); }
  if (q && q.k === 'masuk' && t > .5) [[-.2, 1.5], [.16, 1.66], [.02, 1.2], [-.3, 1.05], [.3, 1.24]].forEach(([x, y], i) => d(D.heads[i % 4], x, y, 2.75 - clamp((t - .5 - i * .1) * .5, 0, .62), { ry: Math.PI + x, lamp: 24 }));
  if (q && q.k === 'remuk') for (let i = 0; i < 8; i++) { const a = clamp(t * 1.2 - .3 - i * .06, 0, 1), l = i % 2 ? 1 : -1; d(D.arm, l * (1.9 - a * .7), .8 + (i >> 1) * .3, P.z - Math.cos(P.yaw) * .9 + (i % 3) * .2, { ry: l * Math.PI / 2, lamp: 34 }); }
  if (q && q.k === 'remuk' && t > .7) for (let i = 0; i < 5; i++) { const l = i % 2 ? 1 : -1, a = clamp((t - .7 - i * .08) * 1.6, 0, 1); d(D.heads[i % 4], P.x + Math.cos(P.yaw) * l * (.95 - a * .5), cam.y - .25 + (i >> 1) * .3, P.z - Math.cos(P.yaw) * (.75 + (i % 3) * .12) + Math.sin(P.yaw) * l * .3, { ry: -P.yaw - l * .5, lamp: 60, warp: rot(l * .35) }); }
  if (q && q.k === 'tatap') { const e = .95 - Math.min(.5, t * .42), jt = .012 * js; d(D.eyeB, P.x + R(-jt, jt), cam.y + R(-jt, jt), P.z - e, { lamp: 66, s: 2.3, tanpaBayang: true }); }
  if (q && q.k === 'jatuh' && t > .9) { const f = [Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), -Math.cos(cam.yaw) * Math.cos(cam.pitch)]; for (let i = 0; i < 6; i++) { const a = i * 1.047 + t, e = 1.5 - Math.min(.8, (t - .9) * .75), o = .16 + (i % 3) * .14; d(D.heads[i % 4], cam.x + f[0] * e + Math.cos(a) * o * 1.5, cam.y + f[1] * e + Math.sin(a) * o, cam.z + f[2] * e, { ry: -cam.yaw, lamp: 60, warp: tilt(cam.pitch) }); } }
  if (q && q.k === 'sesak' && t > .9) { const f = 1 - Math.min(.35, (t - .9) * .5), x = cam.x + Math.sin(P.yaw) * f, z = cam.z - Math.cos(P.yaw) * f; d(D.stand, x, cam.y - 1.56, z, { ry: -P.yaw, lamp: 60 }); d(D.pHead, x, cam.y + .16, z, { ry: -P.yaw, lamp: 130 }); }
  if (G.gelap && G.lk < .3 && !q && !sc) for (const [x, z] of G.gelap) { const ry = Math.atan2(P.x - x, P.z - z); d(D.stand, x, -.06, z, { ry, lamp: 0 }); d(D.pHead, x, 1.63, z, { ry, lamp: 0 }); d(D.glint, x + Math.sin(ry) * .145, 1.645, z + Math.cos(ry) * .145, { ry }); }
  d(D.foto[G.rec.length < 3 ? 0 : G.rec.length < 5 ? 1 : 2], 1.18, 1.42, -1.12, { ry: -Math.PI / 2, lamp: 70 });
  if (G.deaths > 0) d(D.gores[Math.min(3, G.deaths) - 1], -1.186, 1.44, -1.28, { ry: Math.PI / 2, lamp: 55 });
  for (let i = 0, k = Math.min(TAPAK.length, G.deaths * 2 + Math.max(0, G.rec.length - 1) * 2); i < k; i++) { const [x, y, z, a, g] = TAPAK[i]; d(D.tapak, x, y, z, { ry: a, warp: rot(g) }); }

  const n = G.near || 0, dawn = G.birds ? .05 : 0, lowAir = clamp(1 - G.air / 28, 0, 1);
  const bx = Math.sin(sw) * .16, by = 1.91, bz = -.25 + clamp(G.v * .014, -.07, .07);
  const halo = [], ptLights = [];
  if (lampK > .12 && !fajar) halo.push([bx, by, bz, .46, .3 * lampK, 145, 92, 38]);
  /* lampu dinamis 1: bohlam kuning gantung yang menyapu dinding baja */
  if (lampK > .04 && !fajar) {
    const bRad = gelapOn ? 2.15 : 3.25;
    const bK = lampK * (gelapOn ? .55 : .82);
    ptLights.push([bx, by - .05, bz, .92 * bK, .56 * bK, .22 * bK, bRad]);
  }
  /* lampu dinamis 2: pendar fosfor hijau meja instrumen (menonjol saat kabin gelap) */
  const phK = (G.lk < .55 || gelapOn) ? .78 : .3;
  if (!q && !sc) {
    ptLights.push([.12, 1.32, -1.62, .12 * phK, .68 * phK, .24 * phK, 1.78]);
    if (G.lk < .55 || gelapOn) {
      halo.push([-.45, 1.37, -1.78, .22, .16, 44, 126, 52]);
      halo.push([.55, 1.4, -1.78, .28, .16, 44, 126, 52]);
    }
  }
  /* lampu dinamis 3: lampu pilot bahaya merah berdenyut halus (< 2 Hz) */
  let alertPulse = 0;
  if (hazardEsc && !fajar) {
    const freq = (G.fin || G.dv > 0 || G.air < 18) ? 1.65 : 1.15;
    alertPulse = .52 + .48 * Math.sin(now * Math.PI * 2 * freq);
    const ap = airAlert ? [1.04, 1.64, .52] : G.dv > 0 ? [0, 1.24, 1.66] : [0, 1.26, -1.52];
    ptLights.push([ap[0], ap[1], ap[2], 1.18 * alertPulse, .15 * alertPulse, .09 * alertPulse, 2.05]);
  }
  /* lampu dinamis 4: fajar luar pintu, dering telepon, atau tanda patok siap rekam */
  if (fajar) ptLights.push([0, 1.45, 2.05, 1.18, .92, .56, 4.4]);
  else if (telAlert) {
    const tp = .54 + .46 * Math.sin(now * Math.PI * 2 * 1.1);
    ptLights.push([-1.0, 1.54, -.94, .92 * tp, .2 * tp, .13 * tp, 1.35]);
  } else if (patokReady) {
    const rp = .58 + .42 * Math.sin(now * Math.PI * 2 * .95);
    ptLights.push([.96, 1.12, -.08, .88 * rp, .38 * rp, .14 * rp, 1.3]);
  }
  G.vmGlow = { lamp: lampK, phos: phK, alert: alertPulse };

  if (airAlert) halo.push([1.12, 1.7, .5, .17, .28, 165, 36, 26]);
  if (telAlert) halo.push([-1.02, 1.58, -.98, .17, .28, 165, 36, 26]);
  if (patokReady) halo.push([.98, 1.09, -.02, .17, .26, 165, 42, 26]);

  const ambCol = gelapOn
    ? (G.lk < .3 ? [.038, .046, .048] : [.052, .056, .054])
    : (G.lk < .3 ? [.06, .07, .075] : [.11, .11, .1]);

  E.resolve({
    flash: 0,
    amb: ambCol,
    bulan: [.7, 1.3],
    lampRGB: amber,
    lampK: lampK * (1.15 + dawn),
    lampPos: [bx, by, bz],
    lsh: fajar ? .25 : .5,
    ao: fajar ? .28 : .54,
    vol: !fajar && lampK > .06 ? .2 + n * .12 : 0,
    vig: fajar ? .12 : clamp(.18 + n * .22 + lowAir * .34 + (G.fin ? .14 : 0) + (gelapOn ? .08 : 0), 0, .74),
    gray: fajar ? 0 : clamp(lowAir * .42 + n * .14, 0, .55),
    halo,
    ptLights,
    fog: [2, 2, 2],
    grain: 8 + n * 7 + clamp(1 - G.air / 25, 0, 1) * 18,
    fade, tint, tear: G.tear
  });
}

/* ---------- putaran ---------- */
H.frame = () => {
  if (mode === 'menu') {
    const drift = opt.shake && !REDUCED_MOTION() ? 1 : 0;
    P.yaw = .5 + Math.sin(now * .15) * .26 * drift; P.pitch = -.06 + Math.sin(now * .11) * .028 * drift; G.v = drift ? 2.4 : 0;
    G.railPh = (G.railPh || 0) + dt * (drift ? 2.4 : .4);
    G.lk += ((now % 9 > 8.4 ? (opt.soft ? .65 : .35) : 1) - G.lk) * Math.min(1, dt * 6);
    render(); return;
  }
  G.time += dt; G.tear = Math.max(0, G.tear - dt * 1.5); G.shake = Math.max(0, G.shake - dt * 1.4);
  if (G.scene) return scene();
  if (G.dead) {
    G.dead.t += dt;
    if (G.dead.t < .8) G.tear = Math.max(G.tear, opt.soft ? .06 : .35);
    G.shake = Math.max(G.shake, .3);
    updRoom(); render();
    if (G.dead.t > 2.35) wake();
    return;
  }
  const ox = P.x, oz = P.z; walkInput(1.7);
  P.x = clamp(P.x, -.92, .82); P.z = clamp(P.z, -1.06, 1.52);
  if (P.x < -.46 && P.z > .5) { if (P.x + .46 > .5 - P.z) P.x = -.46; else P.z = .5; }
  const mvd = dist(ox, oz, P.x, P.z); P.v = mvd / dt; P.bob += mvd; P.step += mvd;
  CAM_FX.vRight = ((P.x - ox) * Math.cos(P.yaw) + (P.z - oz) * Math.sin(P.yaw)) / Math.max(dt, .008);
  if (P.step > .7) {
    P.step = 0; Snd.fx.step(false); Snd.tone({ f: 210, d: .08, g: .06 });
    const sgn = Math.sin(P.bob * 4) >= 0 ? 1 : -1;
    CAM_FX.vStep = clamp(CAM_FX.vStep - .13, -.32, .32);
    vmKick(0, sgn * 10, 15, sgn * .12);
  }
  drive(); if (mode !== 'play' || G.dead) return;
  script(); if (mode !== 'play') return;
  updCall(); updKnock(); if (G.dead) return;
  updPanjang(); if (G.dead) return;
  updGerbong(); if (G.dead) return;
  updDoor(); if (G.dead) return;
  updAir(); if (G.dead) return;
  updRoom(); updSlitFX(); updOnboard();
  G.pulse = Math.max(0, G.pulse - dt);
  G.noise = Math.abs(G.gas) * .35 + (G.gas2 ? .3 : 0) + G.pulse + (G.pumping ? .3 : 0) + (G.ringing ? .3 : 0);
  // menatap lubang intip yang ada matanya
  if (G.slit && G.slitE) {
    const a = Math.abs(wrap(Math.atan2(-P.x, P.z + 1.86) - P.yaw)), b = Math.abs(P.pitch - Math.atan2(.06, P.z + 1.86));
    if (a < .3 && b < .35 && G.lk > .2) {
      G.slitT += dt; G.tear = Math.max(G.tear, G.slitT * (opt.soft ? .1 : .2));
      if (G.slitT > (opt.soft ? 3.4 : 2.6)) return die('tatap');
    } else G.slitT = Math.max(0, G.slitT - dt * .5);
  }
  if (G.ap && G.ap.pos) updDekat(G.ap);
  else if (G.ap) {
    G.ap.t += dt;
    const see = Math.abs(wrap(Math.atan2(-.86 - P.x, -(1.2 - P.z)) - P.yaw)) < .75;
    if (!G.ap.on && G.ap.t > .9) { G.ap.on = true; G.ap.t = 1; }
    if (G.ap.on && see) {
      G.ap.s = (G.ap.s || 0) + dt;
      if (!G.ap.b) { G.ap.b = 1; Snd.fx.sting(opt.soft ? .3 : .9); G.tear = opt.soft ? .12 : .5; }
      if (G.ap.s > 1.1) { G.ap = null; G.flick = .6; cue('bangku itu kosong'); }
    } else if (G.ap.t > 14) G.ap = null;
  }
  // makin banyak rekaman, makin banyak yang berdiri di kabin saat lampu padam
  if (!G.lamp && G.lk < .25) {
    if (!G.gelap && G.rec.length > 1) { G.gelap = []; G.glT = 3; G.glU = 0; }
    if (G.gelap) {
      if ((G.glT -= dt) < 0 && G.gelap.length < 4) {
        G.glT = 5;
        const l = [[.42, -1.12], [-.82, .15], [.8, 1.45], [-.5, 1.5], [.78, .35]].filter(p => dist(p[0], p[1], P.x, P.z) > .75 && !G.gelap.some(q => q[0] === p[0])), p = l[0];
        if (p) {
          G.gelap.push(p);
          Snd.voice('hah hah', 70 + G.gelap.length * 9, src(p[0], 1.4, p[1], { ref: .8 }, 6), { whisper: true, breath: 1.3, step: .5, g: .8 });
          cue(G.gelap.length === 1 ? 'ada yang bernapas di dalam kabin' : 'napasnya bertambah', p[0], p[1]);
          if (G.gelap.length === 2 && did('gelap')) say('Mereka ikut menghabiskan udaraku.', 3.5);
        }
      }
      if (G.glU < 28) { const u = G.gelap.length * .45 * dt; G.glU += u; G.air -= u; }
    }
  } else if (G.gelap && G.lamp && G.lk > .3) {
    G.gelap = null;
    if (G.rec.length > 3 && !G.ap && !G.pj && did('terang')) {
      G.ap = { t: 0, on: true, st: 3, dk: 0, pos: [clamp(P.x + Math.sin(P.yaw) * .7, -.9, .9), clamp(P.z - Math.cos(P.yaw) * .8, -1.15, 1.5)] };
      Snd.fx.sting(opt.soft ? .3 : 1); G.tear = opt.soft ? .1 : .5;
    }
  }
  // lampu berkedip lambat, paling cepat tiap 0,45 detik (< 3 Hz)
  G.ft -= dt;
  if (G.ft < 0) {
    G.ft = opt.soft ? R(.75, 1.8) : R(.45, 1.5);
    const flCh = G.mut && G.mut.gelap ? .68 : .55;
    G.ltar = (G.flick > 0 || G.fin || G.near > .6 || (G.mut && G.mut.gelap)) && Math.random() < flCh ? (opt.soft ? R(.55, .82) : R(.3, .6)) : 1;
  }
  if (G.flick > 0) G.flick -= dt;
  G.lk += ((G.lamp && !(G.ap && G.ap.dk > 0) ? G.ltar : 0) - G.lk) * Math.min(1, dt * 11);
  Snd.listen({ x: P.x, y: 1.6, z: P.z, yaw: P.yaw });
  const tg = aim(targets()); G.pumping = false; let bar = 0;
  if (tg && tg.hold && keys.KeyE && G.ek) {
    if (tg.rec !== undefined && tg.rec >= 0) {
      const a = G.rprog[tg.rec] = (G.rprog[tg.rec] || 0) + dt / tg.hold; bar = a; G.rspin = (G.rspin || 0) + dt * 5;
      if ((G.rt = (G.rt || 0) - dt) < 0) { G.rt = .5; Snd.fx.tick(src(1, 1, -.3)); }
      if (a >= 1) { G.ek = false; tg.f(); bar = 0; }
    } else {
      if (G.hk !== tg.t.slice(0, 12)) { G.hk = tg.t.slice(0, 12); G.hp = 0; }
      G.hp += dt / tg.hold; bar = G.hp;
      if (tg.pump) G.pumping = true;
      if (tg.wheel) G.door = Math.max(0.01, G.door - dt * (lajuPintu() + .02));
      if (G.hp >= 1) { G.hp = 0; bar = 0; if (!tg.pump) G.ek = false; tg.f(); }
    }
  } else {
    G.hp = 0;
    if (tg && tg.rec >= 0 && tg.hold) bar = G.rprog[tg.rec] || 0;
  }
  if (mode !== 'play') return;
  prompt(tg ? tg.t : '', bar);
  const tag = [G.daily ? 'Harian ' + G.daily : '', mutLabel(G.mut)].filter(Boolean).join(' · ');
  const airPct = clamp(Math.max(0, Math.ceil(G.air / 2) * 2), 0, 100);
  const nearIdx = near();
  const spdLbl = G.gas === 0 ? 'NETRAL' : G.gas === 1 ? 'PELAN +1' : G.gas === 2 ? 'CEPAT +2' : G.gas2 ? 'MUNDUR -2' : 'MUNDUR -1';
  const eh = G.echoHud || { f: '', b: '', warn: '' };
  const freshEcho = now - (G.trace ? G.trace.t : -99) < 16 && (eh.f || eh.b);
  const sonarTxt = freshEcho ? `DPN: ${eh.f || '-'} · BLK: ${eh.b || '-'}` : 'GEMA [R]: SIAP';
  const sonarCls = freshEcho ? (eh.warn || '') : '';
  const airCrit = G.air < 25 || G.leak >= 0;
  const infKey = [kmTxt(), spdLbl, G.wes, G.rec.length, nearIdx, G.back ? 1 : 0, airPct, G.leak >= 0 ? 1 : 0, G.dv > 0 ? 1 : 0, G.call && !G.call.up ? 1 : 0, G.lamp ? 1 : 0, sonarTxt, sonarCls, tag].join('|');
  if (infKey !== G.inf) {
    G.inf = infKey;
    let pips = '';
    for (let i = 0; i < 6; i++) {
      const done = G.rec.includes(i), cur = !done && i === nearIdx;
      pips += `<span class="lsPip${done ? ' on' : cur ? ' near' : ''}"></span>`;
    }
    const airCls = airCrit ? 'crit' : G.air < 42 ? 'warn' : '';
    let chips = `<span class="lsChip">WESEL ${G.wes.toUpperCase()}</span>`;
    if (nearIdx >= 0) chips += `<span class="lsChip warn">${G.v ? 'BERHENTI · REKAM PATOK' : 'PATOK SIAP REKAM'}</span>`;
    else if (G.back) chips += `<span class="lsChip">PULANG → 0.000</span>`;
    if (G.leak >= 0) chips += `<span class="lsChip crit">PIPA BOCOR!</span>`;
    if (G.dv > 0) chips += `<span class="lsChip crit">PINTU BERPUTAR!</span>`;
    if (G.call && !G.call.up) chips += `<span class="lsChip warn">TELEPON BERDERING</span>`;
    if (!G.lamp) chips += `<span class="lsChip">LAMPU PADAM</span>`;
    if (tag) chips += `<span class="lsChip">${aman(tag)}</span>`;
    const html = `<div class="lsTop"><span class="lsKm${G.k < -.5 ? ' neg' : ''}">KM ${kmTxt()}</span><span class="lsSpd${G.gas < 0 ? ' rev' : ''}">${spdLbl}</span></div>`
      + `<div class="lsPatRow"><span>PATOK ${G.rec.length}/6</span><span class="lsPips" aria-hidden="true">${pips}</span></div>`
      + `<div class="lsAirLbl ${airCls}"><span>UDARA KABIN</span><span>${airPct}%</span></div>`
      + `<div class="lsTrack"><div class="lsFill ${airCls}" style="width:${airPct}%"></div></div>`
      + `<div class="lsSonar ${sonarCls}">${sonarTxt}</div>`
      + `<div class="lsChips">${chips}</div>`;
    $('#info').innerHTML = html;
    $('#info').classList.toggle('crit', airCrit || G.dv > 0 || G.fin);
  }
  if (G.dead) return;
  render();
  drawViewmodel();
};
H.tampil = () => {
  if (G.dead || G.scene || G.end) return null;
  const g = /^maju/.test(pr);
  return { KeyQ: g ? 'Mundur' : false, KeyE: g ? 'Maju' : /^Tahan/.test(pr) ? 'Tahan' : 'Pakai' };
};
H.menu = () => {
  G = fresh();
  if (!amb.drone) { const n = { set() { }, rate() { } }; for (const k of [...LAPIS, 'leak', 'badan', 'gb']) amb[k] = n; reset(); amb = {}; }
  else { reset(); for (const a in amb) amb[a].set(a === 'drone' ? .2 : 0, .5); }
  if (vmG) vmG.clearRect(0, 0, 220, 220);
  G.cp = snap(); P.x = .2; P.z = 1;
  const bh = $('#bHari');
  if (bh) {
    const kd = kodeHari(), recD = store.get('daily_' + kd, null);
    bh.textContent = recD ? `Tantangan Harian · ${kd} (${END_NAME[recD.end] || recD.end})` : `Tantangan Harian · ${kd}`;
  }
  const e = store.get('ends', []);
  $('#rec').textContent = e.length ? `Akhir yang sudah terbuka (${e.length}/4): ${e.map(k => END_NAME[k] || k).join(', ')}.` : '';
};
Art.make(); W = World.build(); D = W.d; E.setFov(74); boot();
