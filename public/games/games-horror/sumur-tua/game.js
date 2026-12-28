'use strict';
/* Sumur Tua. Cahaya membuatmu waras, tetapi cahaya juga yang membuatmu terlihat.
   Gelap  : aman dari penglihatan Si Haus, tetapi mengikis kewarasan. Kewarasan rusak membuat indra berbohong.
   Si Haus: datang ke cahaya dan ke suara lari. Makin lama dipandang, makin dekat ia. Tidak bisa dilawan.
   Tali   : ditahan dengan Q. Selalu jujur: arah pulang, lubang di lantai, dan apakah makhluk itu benar-benar ada. */
const F = World.F, M = World.M, C = World.C; let W = null, G = null, amb = {}, score = null, HX = null;
const CAM_FX = { roll: 0, fov: 72, lastFov: 0, lastW: 0, stepDip: 0, vStep: 0, vRight: 0, climbPh: 0, climbDip: 0, vClimb: 0 };
function setFovSmart(f) {
  const w = E.W || 0;
  if (Math.abs(f - CAM_FX.lastFov) > 0.05 || w !== CAM_FX.lastW) {
    CAM_FX.lastFov = f; CAM_FX.lastW = w;
    E.setFov(f);
  }
}
function vmKick(ix = 0, iy = 0, iang = 0, rix = 0, riy = 0) {
  if (!opt.shake) return;
  const k = opt.soft ? .5 : 1;
  VM.vx = clamp(VM.vx + ix * k, -180, 180);
  VM.vy = clamp(VM.vy + iy * k, -180, 180);
  VM.vang = clamp(VM.vang + iang * k, -5, 5);
  VM.rvx = clamp(VM.rvx + rix * k, -160, 160);
  VM.rvy = clamp(VM.rvy + riy * k, -160, 160);
}
const DIF = [.7, 1, 1.22], df = () => DIF[opt.dif], pitchHead = (p, r = 0) => { const c = Math.cos(p), s = Math.sin(p), a = Math.cos(r), b = Math.sin(r); return (x, y, z) => { const Y = y * c + z * s, Z = z * c - y * s; return [x * a - Y * b, x * b + Y * a, Z]; }; };
const src = (x, y, z, r = 1.6, l = 4) => Snd.once(x, y, z, { ref: r, send: .7 }, l);
/* bunyi Si Haus: teredam bila ada tembok di antaranya */
const hsrc = (m, y, r, l) => Snd.once(m.x, y, m.z, { ref: r, send: .7, m: W.los(m.x, m.z, P.x, P.z) ? 0 : clamp(pd() / 18 + .2, .3, .7) }, l);
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647, NUM = ['', 'satu', 'dua', 'tiga'];
const did = k => G.did.includes(k) ? false : (G.did.push(k), true);
const seedFromDaily = c => 1 + ((Math.imul(c ^ 0x5bd1e995, 0x5bd1e995) >>> 0) % 2147483646);
const dRand = () => G && G.drng ? G.drng() : Math.random();
const dR = (a, b) => a + dRand() * (b - a);
const dPick = a => a[dRand() * a.length | 0];
function safeReadExt(key) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch (e) { return null; } }

/* ---------- bunyi khas bawah tanah ---------- */
const fx = {
  /* langkah Si Haus: seretan basah, lalu telapak menampar */
  wet(to, g = 1) { Snd.noise({ type: 'lowpass', f: 700, f2: 240, a: .12, d: .5, g: .9 * g, to }); Snd.noise({ f: 1100, q: 1.2, d: .09, g: .8 * g, t: .42, to }); Snd.tone({ f: 90, f2: 42, d: .16, g: .6 * g, t: .42, to }); },
  gulp(to, g = 1) { for (const t of [0, .34]) { Snd.tone({ f: 300, f2: 95, a: .02, d: .16, g: .55 * g, t, to }); Snd.noise({ f: 520, f2: 200, q: 4, d: .14, g: .7 * g, t: t + .03, to }); } },
  roar(to, g = 1) { Snd.noise({ f: 420, f2: 950, q: 1.4, a: .25, d: 1.5, g: 1.4 * g, to }); Snd.voice('aaooaa', 74, to, { step: .3, g: .8 * g, breath: 1.4, size: .72, fall: .7 }); },
  drip(deep) {
    const a = R(0, 6.28), d = R(2.5, 9), s = src(P.x + Math.sin(a) * d, .2, P.z + Math.cos(a) * d, 1.1, 4.5);
    const f = R(860, 1680);
    Snd.tone({ f, f2: f * 1.75, d: .075, g: .22, to: s });
    Snd.tone({ f: f * .62, f2: f * 1.25, d: .065, g: .12, t: .06, to: s });
    if (deep) Snd.tone({ f: f * .48, f2: f * .52, a: .03, d: .28, g: .07, t: .14, to: s });
  },
  pebble(to) { for (let i = 0; i < 4; i++) Snd.noise({ f: R(1400, 3200), f2: R(600, 1100), q: 2.2, d: R(.05, .11), g: R(.14, .28), t: i * R(.08, .18), to }); },
  bubble() { const f = R(280, 520); Snd.tone({ f, f2: f * 1.9, a: .01, d: .11, g: .14 }); Snd.tone({ f: f * 1.2, f2: f * 2.2, a: .01, d: .09, g: .1, t: .09 }); },
  sputter() { Snd.noise({ f: 1600, f2: 650, q: 2.5, d: .14, g: .16 }); Snd.noise({ f: 950, f2: 380, q: 2, d: .12, g: .12, t: .11 }); },
  scrape() { Snd.noise({ f: R(680, 980), f2: R(340, 520), q: 1.6, a: .02, d: .2, g: .26 }); Snd.tone({ f: R(95, 130), f2: 64, d: .12, g: .14 }); },
  ropeStrain() { Snd.noise({ f: 520, f2: 340, q: 4.5, a: .04, d: .38, g: .34 }); Snd.tone({ type: 'sawtooth', f: 136, f2: 112, a: .05, d: .36, g: .08 }); },
  clawWell(to, g = 1) { Snd.noise({ f: 1150, f2: 460, q: 1.9, a: .04, d: .26, g: .55 * g, to }); Snd.noise({ type: 'lowpass', f: 620, f2: 200, a: .06, d: .38, g: .7 * g, t: .12, to }); Snd.tone({ f: 86, f2: 44, d: .18, g: .5 * g, t: .16, to }); },
  splash(g = 1, to) { Snd.noise({ f: 900, f2: 380, q: .7, a: .02, d: .32, g: .5 * g, to }); Snd.noise({ f: 2600, d: .16, g: .16 * g, t: .04, to }); },
  match() { Snd.noise({ f: 4200, f2: 2400, q: .8, a: .02, d: .4, g: .4 }); Snd.noise({ type: 'lowpass', f: 900, a: .15, d: .9, g: .35, t: .2 }); },
  valve(to) { for (let i = 0; i < 5; i++) Snd.tone({ type: 'sawtooth', f: R(300, 380) + i * 18, f2: R(210, 290), d: .16, g: .2, t: i * .09, to }); Snd.noise({ f: 1400, q: 3, d: .4, g: .3, to }); },
  stone(to) { Snd.noise({ type: 'lowpass', f: 420, f2: 160, a: .3, d: 1.9, g: 1.8, to }); Snd.tone({ f: 58, f2: 34, a: .2, d: 1.8, g: .7, to }); },
  metal(to, g = 1) { for (const [f, a] of [[180, .5], [477, .3], [790, .2]]) Snd.tone({ f, f2: f * .97, d: .9, g: a * g, to }); Snd.noise({ f: 1300, d: .1, g: .6 * g, to }); },
  whisper(t, to, g = .8, p = 95) { return Snd.voice(t, p, to, { whisper: true, breath: 1.35, step: .15, g }); },
  rope() { Snd.noise({ f: 480, q: 4, a: .04, d: .22, g: .3 }); Snd.noise({ f: 900, q: 3, d: .1, g: .14, t: .1 }); },
  /* tiga suara tali: derit tenang, denyut (ada yang hidup), dan erangan kendur (lubang) */
  calm() { Snd.tone({ type: 'sawtooth', f: 98, f2: 82, a: .12, d: .5, g: .045 }); Snd.noise({ f: 420, q: 5, a: .1, d: .4, g: .14 }); },
  pulse(g = 1) { Snd.tone({ f: 74, f2: 42, d: .14, g: .42 * g }); Snd.tone({ f: 60, f2: 38, d: .13, g: .3 * g, t: .13 }); },
  slack() { Snd.tone({ type: 'sawtooth', f: 150, f2: 58, a: .1, d: 1, g: .1 }); Snd.noise({ f: 300, f2: 130, q: 3, a: .1, d: .9, g: .4 }); },
  tug() { Snd.noise({ f: 700, q: 3, a: .01, d: .16, g: .7 }); Snd.tone({ f: 130, f2: 66, d: .2, g: .5 }); },
  slow(to) { for (let i = 0; i < 7; i++) Snd.tone({ type: 'sawtooth', f: 78 + i * 7, f2: 70 + i * 8, d: .09, g: .3, t: i * .19 + R(0, .04), to }); }
};

/* ---------- catatan ---------- */
const NOTES = [
  ['Hari ketiga', 'Airnya belum keluar, padahal tanahnya basah. Malam-malam ada yang memanggil namaku dari dasar lubang. Suaranya suara Ratmi. Ratmi sudah setahun meninggal.\n\nKalau kamu turun mencariku, kodenya masih sama. Satu tarikan, berhenti. Dua, naik. Tiga, Bapak pegang.', 'Hari ketiga. Kamu turun. Hari keempat. Kamu turun. Hari kelima. Kamu turun.'],
  ['Hari keenam', 'Di dasar ada lorong. Bukan aku yang menggali. Dindingnya rata seperti dijilat.\n\nPanah kapur di lantai kubuat supaya bisa turun lagi. Kalau panahnya terasa salah, jangan percaya matamu. Pegang tali. Tali tidak pernah bohong.', 'Lepaskan talinya. Talinya bohong. Lepaskan talinya. Talinya bohong.'],
  ['Kertas basah', 'Ia haus. Cuma itu. Ia datang ke cahaya, karena di bawah sini cahaya selalu dibawa orang, dan orang berisi air.\n\nPadamkan lentera, diam, dan jangan bernapas keras. Ia lewat.', 'Kamu juga haus. Sudah berapa jam kamu tidak minum? Di bawah ada banyak.'],
  ['Hari yang tidak kuhitung lagi', 'Jangan dipandang lama-lama. Makin dipandang, makin ia hafal mukamu.\n\nYang tidak punya bayangan tidak ada di sana. Yang punya bayangan, lari.\n\nSekarang ia sudah hafal muka Ratmi.', 'Pandang aku pandang aku pandang aku pandang aku.'],
  ['Halaman terakhir', 'Ia tidak bisa memanjat. Karena itu ia memanggil orang yang membawa tali. Ia bisa meniru suara siapa pun. Kode tali kita tidak bisa ditirunya.\n\nPunyaku sudah kuputus. Kalau nanti ada yang menyebut dirinya Bapak di bawah sana, itu bukan aku.', 'Bapak di sini, Nak. Bapak tidak ke mana-mana. Ikatkan talinya.']];

/* ---------- simpanan ---------- */
const fresh = cfg => ({
  l: 1, ck: null, oil: 100, kor: 2, notes: [], got: [], linggis: false, val: 0, ken: 0, alt: 0, ring: false,
  deaths: 0, how: [], did: [], time: 0, hafal: 0,
  daily: cfg && cfg.daily || 0,
  seed: cfg && cfg.daily ? seedFromDaily(cfg.daily) : (1 + Math.random() * 1e9 | 0),
  mut: { minyak: !!opt.mutMinyak, tanpaTali: !!opt.mutTanpaTali, satu: !!opt.mutSatu },
  hab: { darkCamp: 0, sprintNoise: 0, campT: 0, style: 'seimbang' }
});
function saveGame() {
  const o = {};
  for (const k in fresh()) o[k] = G[k];
  store.set('save', o);
  const d = World.INFO[G.l] ? World.INFO[G.l].d : 12;
  store.set('deepest', Math.max(store.get('deepest', 0), d));
}
function rememberQuit() {
  if (!G || mode === 'menu') return;
  const d = World.INFO[G.l] ? World.INFO[G.l].d : 12;
  store.set('deepest', Math.max(store.get('deepest', 0), d));
  store.set('lastQuit', { l: G.l, depth: d, climb: !!G.climb, ts: Date.now(), deaths: G.deaths || 0 });
}
H.onQuit = rememberQuit;

/* ---------- mulai ---------- */
H.start = (cont, cfg) => {
  const s = cont && store.get('save', null);
  const prevQuit = store.get('lastQuit', null), prevDeep = store.get('deepest', 0);
  if (!amb.drone) { for (const k of ['drone', 'wind', 'water', 'fear', 'breath', 'hiss']) amb[k] = Snd.loop(k); score = Snd.score(); }
  G = Object.assign(fresh(cfg), s || {});
  G.mut = Object.assign({ minyak: false, tanpaTali: false, satu: false }, G.mut || {});
  G.hab = Object.assign({ darkCamp: 0, sprintNoise: 0, campT: 0, style: 'seimbang' }, G.hab || {});
  G.prevQuit = prevQuit; G.prevDeep = prevDeep;
  if (s) return enter(true);
  store.del('save');
  const introSub = G.daily
    ? `Tantangan Harian ${dailyLabel(G.daily)}. Susunan barang dan langkah di bawah sana dikunci untuk hari ini.`
    : 'Bapak penggali sumur. Tiga tahun lalu ia turun ke sumur di belakang rumah dan tidak naik lagi.\nTali yang ditarik orang-orang putus di ujungnya.';
  cards([['Sumur Tua', introSub, 6.8], ['', 'Waktu kecil kamu yang memegang talinya di atas. Kalian bicara lewat tarikan.\nSatu, berhenti. Dua, naik. Tiga, Bapak pegang.', 7], ['', 'Tadi malam ada yang memanggil dari dalam sumur itu.\nSuaranya suara Bapak.', 5.5]], () => shaft(1));
};
/* adegan turun: mulut sumur mengecil di atas kepala */
function shaft(l) {
  jobs.length = 0; W = null; Snd.under(0); Snd.setRoom('sumur', { sec: 2.05, br: .54, lev: .64 });
  G.sc = { l, t: 0, d: l === 1 ? 9 : 6.5, y0: l === 1 ? 24 : 14 }; G.roomTag = 'sumur';
  Object.assign(P, { x: 0, z: 0, y: 1.6, yaw: 0, pitch: l === 1 ? .5 : -.1 });
  amb.wind.set(.3, 1); amb.drone.set(.1 + l * .06, 2); amb.water.set(0, .5); amb.fear.set(0, .3); amb.breath.set(0, .3);
  prompt(''); obTip(''); syncBtns();
  if (l === 1) { say(G.mut.tanpaTali ? 'Lentera di tangan. Tanpa tali penanda. Turun pelan-pelan.' : 'Tali di pinggang. Lentera di tangan. Turun pelan-pelan.', 4); after(5, () => { Snd.voice('nak', 105, src(0, -14, 0, 4, 6), { step: .7, g: .7, breath: .4 }); cue('seseorang memanggil dari bawah'); }); }
  else after(2.4, () => { [0, () => fx.gulp(src(0, 8, 0, 4)), () => fx.whisper('turun', src(.4, 1.6, .2, .7), .9), () => Snd.fx.hum(src(0, -9, 0, 4, 8))][l - 1](); cue(['', 'sesuatu menelan, jauh di atasmu', 'bisikan di telingamu: “turun”', 'senandung dari dasar'][l - 1]); });
}
const TITLE = [null, ['Galian Bapak', 'Dua belas meter'], ['Terowongan banjir', 'Dua puluh tujuh meter'], ['Ruang bata', 'Empat puluh empat meter. Bukan manusia yang memasang bata ini.'], ['Mata air', 'Enam puluh satu meter']];
function updateRoom(force) {
  if (!W || !G) return;
  let key = 'lorong', cfg = { sec: .9, br: .28, lev: .42 };
  const dShaft = W.S ? dist(P.x, P.z, W.S.x, W.S.z) : 99;
  if (G.l === 1) {
    if (dShaft < 3.1) { key = 'sumur'; cfg = { sec: 1.95, br: .5, lev: .62 }; }
    else { key = 'lorong'; cfg = { sec: .72, br: .24, lev: .38 }; }
  } else if (G.l === 2) {
    const flooded = G.wet > .04 || W.lv > -.1 || W.at(...W.cell(P.x, P.z)) === 'W';
    if (flooded) { key = 'kolam'; cfg = { sec: 2.35, br: .48, lev: .64 }; }
    else { key = 'lorong'; cfg = { sec: 1.45, br: .42, lev: .52 }; }
  } else if (G.l === 3) {
    const dAlt = W.A ? dist(P.x, P.z, W.A.x, W.A.z) : 99;
    if (dAlt < 4.6) { key = 'kolam'; cfg = { sec: 2.55, br: .56, lev: .66 }; }
    else { key = 'lorong'; cfg = { sec: 1.9, br: .58, lev: .56 }; }
  } else if (G.l === 4) {
    const [, cj] = W.cell(P.x, P.z);
    if (dShaft < 2.8) { key = 'sumur'; cfg = { sec: 2.25, br: .52, lev: .68 }; }
    else if (cj >= 7) { key = 'lorong'; cfg = { sec: 1.15, br: .32, lev: .48 }; }
    else { key = 'kolam'; cfg = { sec: 3.25, br: .42, lev: .82 }; }
  }
  const tag = key + ':' + cfg.sec;
  if (force || G.roomTag !== tag) { G.roomTag = tag; Snd.setRoom(key, cfg); }
}
function enter(cont) {
  jobs.length = 0;
  const l = G.l; G.sc = null; G.climb = null; W = World.build(l); scatter(l); W.open.D = G.val >= 2;
  G.drng = G.daily ? rng(1 + ((G.seed + l * 4999) % 2147483646)) : null;
  Snd.under(0);
  W.items = W.items.filter(o => !(G.got.includes(o.id) && o.k !== 'v'));
  for (const o of W.items) if (o.k === 'v' && G.got.includes(o.id)) o.done = 1;
  const s = W.S, sol = (i, j) => { const c = W.at(i, j); return c === '#' || c === 'P' || c === 'A'; };
  W.fS = W.field(s.i, s.j, sol); const e = W.E || W.Y; W.fE = W.field(e.i, e.j, sol);
  W.arr = W.junc.map(([i, j]) => { const n = W.next(W.fE, i, j); return n && { i, j, x: i * C, z: j * C, ry: Math.atan2(-(n[0] - i), -(n[1] - j)) }; }).filter(a => a && dist(a.x, a.z, s.x, s.z) > 3 && dist(a.x, a.z, e.x, e.z) > 2.5);
  P.x = s.x; P.z = s.z;
  const n0 = [[0, -1], [1, 0], [0, 1], [-1, 0]].find(d => !W.solid(s.i + d[0], s.j + d[1])) || [1, 0];
  P.x += n0[0] * .7; P.z += n0[1] * .7; P.yaw = Math.atan2(n0[0], -n0[1]); P.pitch = 0;
  if (G.ck) { const t = W.torch.find(o => o.id === G.ck); if (t) { t.lit = 60; P.x = t.i * C; P.z = t.j * C; const n = W.next(W.fE, t.i, t.j) || [t.i, t.j + 1]; P.yaw = Math.atan2(n[0] - t.i, -(n[1] - t.j)); } }
  W.lv = lvT(); W.bake();
  const minOil = G.mut.minyak ? 36 : 45, firstMon = l === 1 || l === 4 ? 1e9 : (G.daily ? dR(36, 54) : 48);
  Object.assign(G, { on: true, oil: Math.max(G.oil, minOil), san: 92, st: 1, tired: 0, fy: 0, bob: 0, ad: 0, gila: 0, air: 1, airW: 0, bubT: 0, hal: { t: 22, fig: null, items: [], lamp: 0 }, mon: { on: false, t: firstMon, det: 0, lureT: 14 }, dead: null, hold: 0, fk: 1, gut: 0, drip: 2, echoT: R(22, 34), reda: 0, q: 0, qt: 0, tl: 0, wt: 0, seen: 0, gl: null, tens: 0, lie: 0, hands: 0, dadT: 0, say4: 0, sh: 0, qh: 0, qp: 0, qn: G.qn || 0, tk: 0, rp: 0, fh: null, dad: null, bb: null, bu: 0, bt: G.ring ? 1.5 : 1e9, quiet: 0, tpT: 0, tp: null, tj: 0, tq: 0, und: false, roomTag: '', noRopeT: 0 });
  Object.assign(CAM_FX, { roll: 0, fov: 72, stepDip: 0, vStep: 0, vRight: 0, climbPh: 0, climbDip: 0, vClimb: 0 });
  Object.assign(VM, { sx: 0, sy: 0, vx: 0, vy: 0, ang: 0, vang: 0, rx: 0, ry: 0, rvx: 0, rvy: 0, lyaw: P.yaw, lpitch: P.pitch });
  G.ob = l === 1 && !store.get('ob', false) ? { f: false, q: !!G.mut.tanpaTali, j: false, t: 0, done: false } : null;
  updateRoom(true);
  saveGame();
  amb.wind.set(.08, 1); amb.drone.set(.16 + l * .06, 2); amb.water.set(l === 2 ? .32 : l === 4 ? .28 : 0, 1.4); amb.fear.set(0, .4); amb.breath.set(0, .4);
  hudTick(true); syncBtns(); mode = 'play';
  if (cont) { cards([[TITLE[l][0], 'Obornya masih menyala.', 2.4, null, true]], () => { }); return; }
  cards([[TITLE[l][0], TITLE[l][1], 3.2]], () => {
    if (l === 1) {
      const memNote = G.prevQuit && G.prevQuit.depth >= 27 ? `Dinding ini terasa akrab. Terakhir kali kamu berhenti di ${G.prevQuit.depth} meter.` : 'Lantai sumurnya kering. Ada lorong yang dulu tidak ada.';
      say(memNote, 5);
      after(6.5, () => say('Panah kapur di lantai. Tulisan tangan Bapak.', 4));
      after(13, () => { Snd.fx.hum(src(W.E.x, 1, W.E.z, 5, 8)); cue('seseorang bersenandung', W.E.x, W.E.z, 4); });
    }
    if (l === 2) say('Air. Sampai betis, dan dingin sekali.', 4); if (l === 3) say('Tiga ceruk di altar. Tiga kendi yang hilang.', 5); if (l === 4) say('Airnya bercahaya. Ada orang duduk di tepinya.', 5);
  });
}
/* letak benda berbeda di tiap permainan, tetapi tetap sama selama satu permainan */
function scatter(l) {
  if (l > 3) return; const r = rng(G.seed * 7 + l * 977 + 13), s = W.S, D = W.field(s.i, s.j, (i, j) => '#PAD'.includes(W.at(i, j))), at = (i, j) => D[j * W.w + i], N = [[0, -1], [1, 0], [0, 1], [-1, 0]], used = [], bad = [W.E, W.A, ...W.torch, ...W.items.filter(o => o.k === 'v')].filter(Boolean);
  const L = W.cells.filter(([i, j]) => W.at(i, j) === '.' && at(i, j) >= 4 && N.some(d => W.at(i + d[0], j + d[1]) === '#') && !bad.some(b => Math.abs(b.i - i) + Math.abs(b.j - j) < 2));
  for (const o of W.items) { if (!'oknKc'.includes(o.k) || at(o.i, o.j) < 0) continue; const far = o.k === 'c' ? 10 : o.k === 'K' ? 8 : 4, gap = o.k === 'K' ? 6 : 3; for (let n = 0; n < 80; n++) { const c = L[r() * L.length | 0]; if (at(...c) < far || used.some(u => Math.abs(u[0] - c[0]) + Math.abs(u[1] - c[1]) < Math.max(gap, u[2] === 'K' && o.k === 'K' ? 6 : 3))) continue; const e = N.find(d => W.at(c[0] + d[0], c[1] + d[1]) === '#'), k = o.k === 'K' ? .35 : .5; o.i = c[0]; o.j = c[1]; o.x = c[0] * C + e[0] * k; o.z = c[1] * C + e[1] * k; break; } used.push([o.i, o.j, o.k]); }
}
const lvT = () => G.l === 2 ? [.34, -.42, -1.32][G.val] : 0;

/* ---------- lentera, obor, dan kewarasan ---------- */
const flameOn = () => G.on && G.oil > 0 && G.gut <= 0, nearT = (x, z, r) => W.torch.find(o => o.lit > 0 && dist(o.fx, o.fz, x, z) < r && W.los(x, z, o.i * C, o.j * C));
function toggle() {
  if (G.gut > 0) return;
  if (G.und) return say('Lentera tidak bisa dinyalakan di dalam air.', 2.2);
  if (!G.on && G.oil <= 0) return say('Minyaknya habis.', 2);
  G.on = !G.on;
  if (G.ob && !G.ob.done) G.ob.f = true;
  if (G.on) { fx.match(); vmKick(-18, -68, -1.5); Kendali.rumble(0.22, 0.08, 45); }
  else {
    VM.cool = 1.25; vmKick(12, 46, 0.9); Kendali.rumble(0.14, 0.05, 35);
    Snd.noise({ f: 1400, f2: 400, a: .02, d: .25, g: .25 });
    if (did('gelap')) say('Gelap. Ia tidak bisa melihatku, tapi aku juga mulai melihat yang bukan-bukan.', 5);
  }
  syncBtns();
}
function light() {
  if (G.gut > 0) G.gut -= dt;
  if (G.on && G.oil > 0) {
    G.oil -= dt * .52 * df() * (G.mut.minyak ? 1.65 : 1);
    if (G.oil < 15 && did('minyak' + G.l)) { say('Minyaknya tinggal sedikit.', 3); fx.sputter(); cue('api lentera tersendat'); }
    if (G.oil <= 0) { G.oil = 0; G.on = false; VM.cool = 1.2; say('Lenteranya mati.', 3); Snd.noise({ f: 1400, f2: 300, d: .4, g: .3 }); syncBtns(); }
  }
  /* kedip halus dan terkendali (<3 Hz), tidak pernah menyilaukan */
  const tgtFk = G.oil < 15 ? .78 + Math.sin(now * 5.2) * .16 + Math.sin(now * 2.9) * .06 : .97 + Math.sin(now * 4.3) * .05 + Math.sin(now * 2.1) * .03;
  G.fk += (tgtFk - G.fk) * Math.min(1, dt * 7);
  G.ad = clamp(G.ad + (flameOn() || G.nt ? -dt * 1.6 : dt / 5), 0, 1);
  for (const o of W.torch) if (o.lit > 0) { o.lit -= dt; if (o.lit <= 0) { o.lit = 0; W.bake(); cue('obor padam', o.x, o.z); Snd.noise({ f: 900, f2: 300, d: .7, g: .5, to: src(o.x, 1.6, o.z) }); } }
}
function sanity() {
  G.nt = nearT(P.x, P.z, 5.2);
  let r = G.nt ? (G.san < 100 ? 6 : 0) : flameOn() ? (G.san < 72 ? .8 : 0) : -1.75 * df() * (G.l === 4 ? .3 : 1);
  if (G.q > .6 && r < 0) r *= .55; if (G.star) r -= 7.5 * df(); if (G.hal.fig && G.hal.look) r -= 3;
  G.san = clamp(G.san + r * dt, 0, 100);
  if (G.san <= 0) { if (!G.gila) { cue('ada yang tertawa memakai mulutmu', null, null, 4); fx.whisper('haus', src(P.x, 1.5, P.z, .6), 1); } G.gila += dt; if (G.gila > 7) die('gila'); } else G.gila = Math.max(0, G.gila - dt * 3);
  if (G.san < 45 && did('waras')) say('Napasku kacau. Cahaya. Atau pegang talinya.', 4);
}
const hurt = n => { G.san = Math.max(4, G.san - n * df()); };

/* ---------- gerak ---------- */
function move() {
  const rope = !G.mut.tanpaTali && !!keys.KeyQ;
  G.q = clamp(G.q + (rope ? dt * 4 : -dt * 5), 0, 1);
  if (G.ob && !G.ob.done && G.q > .35) G.ob.q = true;
  if (G.mut.tanpaTali && keys.KeyQ && now > (G.noRopeT || 0)) { G.noRopeT = now + 3.5; say('Tali penanda dilepas pada Mode Tantangan ini.', 2.2); }
  const wet = G.wet = depth(P.x, P.z), run = (keys.ShiftLeft || keys.ShiftRight) && !rope && G.st > 0 && !G.tired && wet < .7;
  const sl = (wet > .7 ? .5 : wet > .05 ? .8 : 1) * (rope ? .6 : 1) * (G.hands > 0 ? .35 : 1), ox = P.x, oz = P.z;
  const l = walkInput(2.05 * sl, run ? 3.65 * sl : 0);
  G.running = run && l; G.st = clamp(G.st + (G.running ? -dt / 7 : dt / 7), 0, 1);
  if (G.st <= 0) { G.tired = 1; fx.whisper('haah', null, .35, 120); } if (G.st > .4) G.tired = 0;
  push(P, .43); const dx = P.x - ox, dz = P.z - oz, v = Math.hypot(dx, dz); G.mv = v / dt; G.tj += v; G.bob += v;
  CAM_FX.vRight = (dx * Math.cos(P.yaw) + dz * Math.sin(P.yaw)) / Math.max(dt, .008);
  G.stp = (G.stp || 0) + v;
  if (G.stp > (run ? 1.05 : .78)) {
    G.stp = 0;
    const side = Math.sin(G.bob * 2.1) >= 0 ? 1 : -1;
    CAM_FX.vStep = clamp(CAM_FX.vStep - (run ? .26 : .14), -.45, .45);
    vmKick(side * (run ? 26 : 12), run ? 36 : 18, side * (run ? .48 : .22), -side * 10, 12);
    if (wet > .05) { fx.splash(run ? 1 : .55); Kendali.rumble(run ? .14 : .08, run ? .08 : .04, 24); }
    else Snd.fx.step(run);
  }
  G.fy += (W.fl(P.x, P.z) - G.fy) * Math.min(1, dt * 5);
  const under = 1.6 + G.fy < W.lv + .06 && W.at(...W.cell(P.x, P.z)) === 'W';
  const airSec = [11, 9.5, 8][opt.dif];
  if (under) {
    if (!G.und) { fx.splash(1.6); G.airW = 0; vmKick(0, -64, 1.1, 0, -40); Kendali.rumble(0.35, 0.48, 130); cue('air menutup kepalamu', null, null, 2.4); }
    G.air -= dt / airSec;
    G.bubT -= dt; if (G.bubT <= 0) { G.bubT = R(.75, 1.5); fx.bubble(); }
    if (G.air < .36 && !G.airW) { G.airW = 1; cue('napas hampir habis', null, null, 2.6); Snd.fx.heart(.55); Kendali.rumble(0.24, 0.45, 95); }
    if (G.air < 0) return die('tenggelam');
  } else {
    if (G.und) { fx.whisper('haah', null, .6, 130); fx.splash(1.2); vmKick(0, 48, -.7); Kendali.rumble(0.22, 0.3, 85); G.airW = 0; }
    G.air = Math.min(1, G.air + dt / 2.8);
  }
  G.und = under; Snd.under(under ? 1 : 0);
  if (amb.water) amb.water.set(under ? .62 : G.l === 2 ? clamp((W.lv + 1.4) * .26, .08, .4) : G.l === 4 ? .28 : 0, .5);
  if (under && G.on) { G.on = false; say('Lenteranya padam kena air.', 2.6); syncBtns(); }
  if (W.pit(P.x, P.z)) return die('jatuh');
}
const depth = (x, z) => { const c = W.at(...W.cell(x, z)); return c === 'w' || c === 'W' ? Math.max(0, W.lv - W.fl(x, z)) : 0; };
function push(o, r) { const [ci, cj] = W.cell(o.x, o.z); for (let k = 0; k < 2; k++) for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { if (!W.solid(i, j)) continue; const nx = clamp(o.x, i * C - 1, i * C + 1), nz = clamp(o.z, j * C - 1, j * C + 1), dx = o.x - nx, dz = o.z - nz, d = Math.hypot(dx, dz); if (d < r && d > 1e-5) { o.x = nx + dx / d * r; o.z = nz + dz / d * r; } else if (d <= 1e-5) { const a = [[o.x - (i * C - 1), -1, 0], [i * C + 1 - o.x, 1, 0], [o.z - (j * C - 1), 0, -1], [j * C + 1 - o.z, 0, 1]].sort((p, q) => p[0] - q[0])[0]; o.x += a[1] * (a[0] + r); o.z += a[2] * (a[0] + r); } } }

/* ---------- tali: selalu jujur, tetapi tarikannya terasa sampai ke ujung sana ---------- */
function tug(n, t) { for (let i = 0; i < n; i++) after(i * .5, () => { G.tk = 1; fx.tug(); vmKick(14, 24, .55, -24, 115); Kendali.rumble(0.35, 0.65, 115); }); cue(t || `tali ditarik ${NUM[n]} kali`, null, null, 3.2); }
const pitNear = () => { const [i, j] = W.cell(P.x, P.z); let pt = 99; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (W.at(i + a, j + b) === 'p') { const hx = W.half(i + a, j + b) === 'x'; pt = Math.min(pt, dist(P.x, P.z, (i + a) * C - (hx ? .5 : 0), (j + b) * C - (hx ? 0 : .5))); } return pt; };
function rope() {
  G.qt -= dt; const m = G.mon, lim = [11, 8, 6][opt.dif]; if (G.q < .6) { G.qh = Math.max(0, G.qh - dt * .6); G.qp = 0; return; } if (!G.qp) { G.qp = 1; G.qh++; } G.qh += dt; G.qn += dt;
  const [i, j] = W.cell(P.x, P.z), near = m.on ? pd() : 99, Y = W.Y && !G.ring ? dist(P.x, P.z, W.Y.x, W.Y.z) : 99, B = G.bb ? dist(P.x, P.z, G.bb.x, G.bb.z) : 99;
  let shake = near <= 3 ? 1 : near <= 7 ? .5 : near <= 12 ? .18 : 0; if (Y < 6 || B < 9) shake = 1; G.sh += (shake - G.sh) * Math.min(1, dt * 5);
  G.rp -= dt; if (G.rp < 0 && shake) { const k = Y < 6 || B < 9 ? 2 : near; G.rp = .42 + k * .1; const p = clamp(1.2 - k * .07, .4, 1); fx.pulse(p); vmKick(0, 0, 0, R(-18, 18) * p, 34 * p); Kendali.rumble(0.18 + G.sh * 0.35, 0.22 + G.sh * 0.5, 75); }
  if (G.qh > lim) { G.qh = lim * .4; if (m.on && m.st === 'cari') { m.tgt = [i, j]; m.n = 0; m.wait = 0; cue('ia merasakan tarikan talimu', m.x, m.z, 3); fx.tug(); } else if (!m.on && m.t < 1e6) { m.t = Math.min(m.t, 8); cue('ada yang menarik balik talimu, pelan sekali'); fx.slow(); } if (m.on || m.t < 1e6) { if (did('kelamaan')) say('Ujung satunya ikut terasa. Jangan kupegang terlalu lama.', 4); } }
  const pt = pitNear(); if (G.qt <= 0) { G.qt = 2.4; if (pt < 2.4) { fx.slack(); cue('tali mengendur: lantai berlubang di dekatmu'); } else if (Y < 6) cue('tali bergetar hebat. Yang duduk di sana bukan orang', W.Y.x, W.Y.z); else if (B < 9) cue('tali bergetar hebat. Yang berdiri di sana bukan orang', G.bb.x, G.bb.z); else if (near <= 7) cue('tali bergetar: ia benar-benar dekat', m.x, m.z); else if (near <= 12) cue('tali berdenyut pelan: ia ada, tapi jauh', m.x, m.z); else { fx.calm(); const n = W.next(W.fS, i, j); if (n) cue('tali tenang. Jalan pulang', n[0] * C, n[1] * C); else cue('tali tenang'); } if (did('tali')) say('Talinya terasa nyata. Yang lain belum tentu.', 4); }
}
/* tangan lain: sekali saja, untuk yang terlalu bersandar pada tali */
function otherHand() {
  if (G.mut && G.mut.tanpaTali) return;
  const f = G.fh; if (!f) { if (G.l < 2 || G.l > 3 || G.qn < 18 || G.mon.on || G.q < .9 || G.did.includes('tangan2')) return; const [i, j] = W.cell(P.x, P.z), n = W.next(W.fS, i, j); if (!n || Math.abs(wrap(Math.atan2(n[0] * C - P.x, -(n[1] * C - P.z)) - P.yaw)) < 1.2) return; G.did.push('tangan2'); G.fh = { t: 14, s: 0, go: 0 }; fx.slow(src(n[0] * C, .6, n[1] * C, 2, 5)); cue('tali berderit. Ada beban lain di sana', n[0] * C, n[1] * C, 4.5); return; }
  f.t -= dt; const [i, j] = W.cell(P.x, P.z), n = W.next(W.fS, i, j); if (!n || f.t < 0) { G.fh = null; return; } if (G.q > .6 && Math.abs(wrap(Math.atan2(n[0] * C - P.x, -(n[1] * C - P.z)) - P.yaw)) < .55) { if (!f.s) { Snd.duck(3); Snd.fx.sting(opt.soft ? .15 : .4); } f.s += dt; f.t = Math.max(f.t, 2); } if (f.s > 1.5) { if (!f.go) { fx.slow(src(n[0] * C, .6, n[1] * C, 2)); cue('genggamannya lepas', n[0] * C, n[1] * C); } f.go += dt; if (f.go > .7) { G.fh = null; G.reda = 14; hurt(10); say('Tali tidak bohong. Tadi memang ada yang ikut memegangnya.', 4.5); } }
}
/* jarak jalan ke Si Haus, dalam petak */
function pd() { const m = G.mon; if (!m.on) return 99; const [i, j] = W.cell(P.x, P.z); if (!m.fp || m.fpk !== i + ',' + j) { m.fpk = i + ',' + j; m.fp = W.field(i, j); } const [a, b] = W.cell(m.x, m.z), v = m.fp[b * W.w + a]; return v < 0 ? 99 : v; }

/* ---------- pembelajaran kebiasaan (adaptif namun tetap adil) ---------- */
function learnHabits() {
  const h = G.hab; if (!h || G.l < 2 || G.l > 3) return;
  const inDark = !flameOn() && !G.nt;
  if (inDark && G.mv < .22 && !G.und) {
    h.campT += dt;
    if (h.campT > 3.5) h.darkCamp = clamp(h.darkCamp + dt * .055, 0, 1);
  } else {
    h.campT = Math.max(0, h.campT - dt * 1.4);
    h.darkCamp = Math.max(0, h.darkCamp - dt * .01);
  }
  if (G.running) h.sprintNoise = clamp(h.sprintNoise + dt * .075, 0, 1);
  else h.sprintNoise = Math.max(0, h.sprintNoise - dt * .008);
  h.style = h.darkCamp > .45 && h.darkCamp > h.sprintNoise + .08 ? 'diam'
    : h.sprintNoise > .45 && h.sprintNoise > h.darkCamp + .08 ? 'lari'
    : 'seimbang';
}
/* proyeksi 1-2 petak di depan arah lari pemain agar Si Haus bisa memotong persimpangan */
function interceptCell(pi, pj) {
  let ti = pi, tj = pj;
  const dx = P.dx || Math.sin(P.yaw), dz = P.dz || -Math.cos(P.yaw);
  for (let s = 2; s >= 1; s--) {
    const ni = Math.round((P.x + dx * C * s) / C), nj = Math.round((P.z + dz * C * s) / C);
    if (!W.solid(ni, nj) && W.at(ni, nj) !== 'p') { ti = ni; tj = nj; break; }
  }
  return [ti, tj];
}
/* ---------- Si Haus ---------- */
function spawn(lo = 7, hi = 13) {
  const m = G.mon, [i, j] = W.cell(P.x, P.z), D = W.field(i, j), l = W.cells.filter(([a, b]) => { const v = D[b * W.w + a]; return v >= lo && v <= hi && !W.los(a * C, b * C, P.x, P.z) && !nearT(a * C, b * C, 5); }); if (!l.length) { m.t = 5; return false; }
  const c = dPick(l); Object.assign(m, { on: true, x: c[0] * C, z: c[1] * C, ry: 0, st: 'cari', n: 0, det: 0, lost: 0, sp: 0, tgt: null, imm: 0, h: 0, wk: 0, gp: 2, gcu: 0, wait: 0, why: '', lureT: dR(11, 16) });
  if (G.l === 3 && dRand() < .5) { G.quiet = 1; m.gp = 12; cue('tetesan air berhenti', null, null, 4); Snd.duck(4); } else { fx.gulp(hsrc(m, 1, 3)); cue('sesuatu menelan', m.x, m.z, 3); } if (did('haus')) after(1.5, () => say('Itu bukan bunyi air.', 3)); return true;
}
function goTo(m, i, j, sp) {
  const k = i + ',' + j; if (m.fk !== k || m.fo !== W.open.D) { m.fk = k; m.fo = W.open.D; m.f = W.field(i, j); } const [a, b] = W.cell(m.x, m.z); let tx = i * C, tz = j * C; if (a !== i || b !== j) { const n = W.next(m.f, a, b); if (!n) return true; if (Math.abs(m.x - a * C) > .5 && n[0] === a || Math.abs(m.z - b * C) > .5 && n[1] === b) { tx = a * C; tz = b * C; } else { tx = n[0] * C; tz = n[1] * C; } if (W.at(...W.cell(tx, tz)) === 'p') W.half(...W.cell(tx, tz)) === 'x' ? tx += .55 : tz += .55; } return step1(m, tx, tz, sp);
}
function step1(m, tx, tz, sp) {
  const d = dist(m.x, m.z, tx, tz); if (d < .12) return true; const nx = m.x + (tx - m.x) / d * Math.min(d, sp * dt), nz = m.z + (tz - m.z) / d * Math.min(d, sp * dt), t = nearT(nx, nz, 3.5); if (t && dist(t.fx, t.fz, nx, nz) < dist(t.fx, t.fz, m.x, m.z)) { m.blk = 1; m.ry += wrap(Math.atan2(tx - m.x, tz - m.z) - m.ry) * Math.min(1, dt * 6); return false; }
  m.sp = sp; m.wk += Math.min(d, sp * dt); m.h += Math.min(d, sp * dt); m.x = nx; m.z = nz; m.ry += wrap(Math.atan2(tx - m.x, tz - m.z) - m.ry) * Math.min(1, dt * 7); return false;
}
function leave(m) { m.st = 'pergi'; m.t = 0; const [i, j] = W.cell(P.x, P.z), D = W.field(i, j); const c = W.cells.filter(([a, b]) => D[b * W.w + a] > 11); m.tgt = dPick(c.length ? c : W.cells); m.det = 0; }
const rest = () => { const m = G.mon; m.on = false; G.quiet = 0; m.t = dR(24, 40) / df() * (G.l === 3 ? .85 : 1); };
function haus() {
  const m = G.mon, hab = G.hab; G.star = 0; if (!m.on) { m.t -= dt; if (m.t < 0) spawn(); return; } m.blk = 0; m.imm -= dt; const d = dist(m.x, m.z, P.x, P.z), vis = W.los(m.x, m.z, P.x, P.z), lit = flameOn() || !!G.nt, seeL = lit && vis && d < 13, seeN = vis && d < (G.mv > .3 ? 2.7 : .95) && m.imm <= 0, a = Math.abs(wrap(Math.atan2(m.x - P.x, -(m.z - P.z)) - P.yaw));
  if (m.st === 'endus') m.det = 0; else if (vis && a < .5 && d < 15 && (flameOn() ? d < 13 : d < 6 || G.nt)) { G.star = 1; G.hafal += dt; m.det += dt * .3; if (did('pandang')) say('Jangan dipandang. Jangan dipandang.', 3); }
  if (m.st === 'endus') m.det = 0; else if (seeL || seeN) m.det += dt / (d < 5 ? .55 : 1.35) * df(); else m.det = Math.max(0, m.det - dt * .35);
  const [pi, pj] = W.cell(P.x, P.z), sp = opt.dif === 0 ? .9 : opt.dif === 2 ? 1.06 : 1;
  if (m.det > 1 && m.st !== 'buru' && m.st !== 'obor' && m.st !== 'endus' && !(m.st === 'pergi' && G.nt)) { m.st = 'buru'; m.ro = [1.7, 1.25, .95][opt.dif]; m.lost = 0; m.det = 1; m.lk = G.hafal * .006; m.why = seeL ? 'cahaya' : G.star ? 'pandang' : 'dekat'; G.quiet = 0; fx.roar(hsrc(m, 1.7, 4)); Kendali.rumble(0.55, 0.9, 280); vmKick(28, -32, 1.4, -22, 26); cue(seeL ? 'ia melihat cahayamu' : 'ia menemukanmu', m.x, m.z, 3); Snd.fx.sting(opt.soft ? .2 : .6); if (did('kabur')) say('Lari. Berbelok, lalu padamkan lentera.', 4); }
  if (m.st === 'cari') {
    const hearR = 6 + Math.round((hab ? hab.sprintNoise : 0) * 2.5);
    if (G.running && pd() <= hearR) {
      const cut = hab && hab.sprintNoise > .45;
      m.tgt = cut ? interceptCell(pi, pj) : [pi, pj]; m.wait = 0;
      if (now > (m.hc || 0)) { m.hc = now + 6; cue(cut ? 'langkahmu memantul jauh — ia memotong lorong' : 'ia mendengarmu berlari', m.x, m.z, 3); }
    }
    /* adaptif terhadap kebiasaan berdiam lama di gelap: umpan gema dari lorong samping dengan aba-aba arah yang jelas */
    if (hab && hab.darkCamp > .45 && G.reda <= 0 && m.imm <= 0) {
      m.lureT = (m.lureT ?? 12) - dt;
      if (m.lureT <= 0) {
        m.lureT = dR(14, 20);
        const D = W.field(pi, pj), fl = W.cells.filter(([i, j]) => { const v = D[j * W.w + i]; return v >= 3 && v <= 6 && !W.los(i * C, j * C, P.x, P.z); });
        if (fl.length) {
          const fc = dPick(fl), lx = fc[0] * C, lz = fc[1] * C;
          fx.whisper(dPick(['sini', 'nak', 'gelap']), src(lx, 1.5, lz, 2.2, 5), .68, 96);
          cue('ia mengendus sudut gelap, memancing dari lorong samping', lx, lz, 3.2);
          m.tgt = fc; m.wait = Math.min(m.wait, .4);
        }
      }
    }
    if (!m.tgt) {
      const D = W.field(pi, pj), maxR = hab && hab.darkCamp > .45 && G.reda <= 0 ? 6 : 8;
      const l = W.cells.filter(([i, j]) => { const v = D[j * W.w + i]; return v >= (hab && hab.darkCamp > .45 ? 2 : 0) && v < maxR; });
      m.tgt = dPick(l.length ? l : W.cells);
    }
    if (m.wait > 0) { m.wait -= dt; m.ry += Math.sin(now * 1.9) * dt * .8; }
    else if (goTo(m, m.tgt[0], m.tgt[1], 1.45 * sp) || m.blk) { m.tgt = null; m.n++; m.wait = hab && hab.sprintNoise > .5 ? dR(.3, 1.15) : dR(.4, 1.6); if (m.n > 5) leave(m); }
    if (d < .98 && vis && m.imm <= 0) { m.st = 'endus'; m.t = 3.4; m.det = 0; G.quiet = 0; fx.gulp(src(m.x, 1.6, m.z, .8)); Kendali.rumble(0.22, 0.45, 140); cue('ia mengendus wajahmu. Jangan bergerak', m.x, m.z, 3.4); Snd.duck(2.4); }
  }
  else if (m.st === 'endus') { m.t -= dt; m.ry += wrap(Math.atan2(P.x - m.x, P.z - m.z) - m.ry) * Math.min(1, dt * 4); if (m.t < 2.6 && (lit || G.mv > .55)) { m.why = lit ? 'endusC' : 'endusG'; return die('haus'); } if (m.t < 0) { m.imm = 6; G.reda = 18; Snd.duck(1.6); leave(m); cue('ia lewat', m.x, m.z); } }
  else if (m.st === 'buru' && m.ro > 0) { m.ro -= dt; m.ry += wrap(Math.atan2(P.x - m.x, P.z - m.z) - m.ry) * Math.min(1, dt * 8); }
  else if (m.st === 'buru') {
    const s = 3.05 * sp * (1 + Math.min(.12, m.lk || 0)); if (d < 2.2 && vis) step1(m, P.x, P.z, s); else goTo(m, pi, pj, s); if (m.blk) { m.st = 'obor'; m.t = 6.5; cue('ia berhenti di batas cahaya obor', m.x, m.z, 3); }
    if (seeL || seeN || (vis && d < 4 && G.mv > .3)) m.lost = 0; else m.lost += dt; if (m.lost > 2.5) { m.st = 'cari'; m.n = 2; m.det = .2; m.tgt = [pi, pj]; G.reda = 15; cue('ia kehilanganmu', m.x, m.z); } if (d < .9 && vis && !nearT(P.x, P.z, 2.6)) return die('haus');
  } else if (m.st === 'obor') { m.t -= dt; m.ry += wrap(Math.atan2(P.x - m.x, P.z - m.z) - m.ry) * Math.min(1, dt * 4); if (m.t < 0) { G.reda = 14; leave(m); } else if (!nearT(P.x, P.z, 5) && d < 6) { m.st = 'buru'; m.lost = 0; } }
  else if (m.st === 'pergi') { m.t += dt; if (goTo(m, m.tgt[0], m.tgt[1], 2.1 * sp) || m.blk && m.t > 3 || m.t > 25 || pd() > 13 && !vis) if (!vis || !lit) return rest(); }
  if (m.wk > (m.st === 'buru' ? 1.35 : 1)) { m.wk = 0; const s = hsrc(m, .3, (m.st === 'buru' ? 3 : 2.2) * (G.quiet ? .45 : 1)); depth(m.x, m.z) > .05 ? fx.splash(1.6, s) : fx.wet(s, 1); if (!G.quiet && now > (m.cu || 0)) { m.cu = now + (m.st === 'buru' ? 3 : 4.5); if (pd() < 11) cue('telapak basah', m.x, m.z); } }
  m.gp -= dt; if (m.gp < 0) { m.gp = dR(5, 10); if (G.quiet && pd() < 5) G.quiet = 0; if (!G.quiet) { fx.gulp(hsrc(m, 1.6, 2.2), .9); if (pd() < 9 && now > (m.gcu || 0)) { m.gcu = now + 6.5; cue('sesuatu menelan', m.x, m.z); } } }
}

/* ---------- indra yang berbohong ---------- */
function ahead(lo, hi, any) { const [i, j] = W.cell(P.x, P.z), D = W.field(i, j); return pick(W.cells.filter(([a, b]) => { const v = D[b * W.w + a], an = Math.abs(wrap(Math.atan2(a * C - P.x, -(b * C - P.z)) - P.yaw)); return v >= lo && v <= hi && W.at(a, b) === '.' && (any || an < .8) && W.los(a * C, b * C, P.x, P.z); })); }
const LIE = {
  langkah() { const a = P.yaw + pick([-1.6, 1.6, 3.1]), x = P.x + Math.sin(a) * 5, z = P.z - Math.cos(a) * 5; for (let i = 0; i < 4; i++) after(i * .8, () => fx.wet(src(x, .3, z, 2.4), .9)); cue('telapak basah', x, z); },
  telan() { const a = P.yaw + 3.1, x = P.x + Math.sin(a) * 1.4, z = P.z - Math.cos(a) * 1.4; fx.gulp(src(x, 1.6, z, 1), 1); cue('sesuatu menelan', x, z); },
  panggil() { const a = R(0, 6), x = P.x + Math.sin(a) * 4, z = P.z + Math.cos(a) * 4, s = src(x, 1.4, z, 1.4, 6); const i = Math.random() < .5 ? 0 : 1; if (!Snd.rekam(i ? 'bapak_disini' : 'nak_sini', s, .9)) Snd.voice(i ? 'bapak di sini' : 'nak sini', 105, s, { step: .28, g: .6, breath: .5 }); cue('suara memanggil', x, z, 3); say(i ? '“Bapak di sini. Lewat sini, Nak.”' : '“Nak… sini.”', 3); },
  /* ia sudah hafal kalimatmu */
  tiru() { if (G.l < 3) return 0; const a = P.yaw + R(-.5, .5), x = P.x + Math.sin(a) * 6, z = P.z - Math.cos(a) * 6, pickPair = pick([['Itu bukan bunyi air.', 'tiru_air'], ['Jangan dipandang. Jangan dipandang.', 'tiru_pandang'], ['Napasku kacau. Cahaya.', 'tiru_air'], ['Minyaknya tinggal sedikit.', 'tiru_pandang']]), t = pickPair[0], s = src(x, 1.5, z, 2, 6); if (!Snd.rekam(pickPair[1], s, .9)) Snd.voice(t, 150, s, { step: .15, g: .6, breath: .3, max: 12 }); cue('suaramu sendiri', x, z, 3.5); say('“' + t + '”', 3.4); },
  sosok() { const c = ahead(3, 6); if (!c) return 0; G.hal.fig = { k: Math.random() < .5 ? 'haus' : 'ibu', x: c[0] * C, z: c[1] * C, t: 7, g: 0 }; },
  minyak() { const c = ahead(1, 3); if (!c) return 0; G.hal.items.push({ x: c[0] * C + .5, z: c[1] * C + .4, k: pick(['o', 'k']) }); if (G.hal.items.length > 2) G.hal.items.shift(); },
  padam() { G.hal.lamp = 1.5; Snd.noise({ f: 1400, f2: 300, d: .4, g: .3 }); say('Lenteranya mati.', 1.8); },
  angka() { G.lie = 9; }, air() { cue('air naik. Air naik. Air naik', null, null, 3); Snd.noise({ type: 'lowpass', f: 500, a: 1, d: 3, g: .6 }); }
};
function lies() {
  const h = G.hal; if (h.lamp > 0) h.lamp -= dt; if (G.lie > 0) G.lie -= dt; h.look = 0;
  if (G.q > .6) { if (h.fig || h.items.length || G.lie > 0) { if (h.fig && now > (h.rc || 0)) { h.rc = now + 4; } h.fig = null; h.items = []; G.lie = 0; h.lamp = 0; } return; }
  const f = h.fig;
  if (f) {
    const d = dist(f.x, f.z, P.x, P.z), a = Math.abs(wrap(Math.atan2(f.x - P.x, -(f.z - P.z)) - P.yaw)); f.t -= dt;
    if (a < .45 && W.los(f.x, f.z, P.x, P.z)) { h.look = 1; f.g += dt; }
    if (d < 2.8 || f.g > 2.6 || f.t < 0) {
      if (h.look && d < 7) {
        if (!opt.soft) G.jab = { k: f.k, t: .34 };
        Snd.fx.sting(opt.soft ? .18 : .85); hurt(8); Kendali.rumble(0.45, 0.62, 130); vmKick(34, -26, 1.6);
        if (opt.soft) cue('sosok itu lenyap dalam sekejap', f.x, f.z);
      }
      h.fig = null;
    }
  }
  /* jangan menumpuk halusinasi di tengah kejaran atau masa reda setelah lolos */
  if (G.mon.on && (G.mon.st === 'buru' || G.mon.st === 'endus')) return;
  if (G.reda > 0 && G.san > 25) return;
  if (G.san > 56) { h.t = Math.max(h.t, 5); return; }
  h.t -= dt * (1.5 - G.san / 100);
  if (h.t < 0) { const l = ['langkah', 'telan', 'panggil', 'sosok', 'minyak']; if (G.l > 2) l.push('tiru', 'tiru'); if (G.san < 38) l.push('padam', 'angka', 'sosok', 'air'); if (LIE[pick(l)]() === 0) h.t = 1.5; else h.t = R(7.5, 14.5); }
}

/* ---------- gema tipis dari lorong samping ---------- */
function sideEcho() {
  if (G.und || G.quiet || Snd.hushed() || G.reda > 0 || (G.mon.on && (G.mon.st === 'buru' || G.mon.st === 'endus'))) return;
  G.echoT -= dt; if (G.echoT > 0) return;
  G.echoT = R(26, 44);
  const [i, j] = W.cell(P.x, P.z), D = W.field(i, j);
  const cands = W.cells.filter(([a, b]) => { const v = D[b * W.w + a]; return v >= 3 && v <= 7 && !W.los(a * C, b * C, P.x, P.z); });
  if (!cands.length) return;
  const [ci, cj] = pick(cands), x = ci * C, z = cj * C, s = Snd.once(x, 1.1, z, { ref: 2.2, send: .75, m: .45 }, 5);
  if (Math.random() < .58) { fx.pebble(s); cue('kerikil jatuh di lorong samping', x, z, 2.8); }
  else { if (!Snd.rekam(Math.random() < .5 ? 'nak_sini' : 'bisik_haus', s, .72)) fx.whisper(pick(['sini', 'nak', 'haus']), s, .45, G.l === 4 ? 104 : 92); cue('bisikan samar dari lorong', x, z, 3); }
}

/* ---------- kejadian yang dipasang ---------- */
function glimpse() { const c = ahead(2, 6, 1) || ahead(1, 6, 1); if (!c) return; const [i, j] = W.cell(P.x, P.z), D = W.field(i, j), n = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(d => [c[0] + d[0], c[1] + d[1]]).filter(([a, b]) => !W.solid(a, b)).sort((a, b) => D[b[1] * W.w + b[0]] - D[a[1] * W.w + a[0]])[0]; G.gl = { x: c[0] * C, z: c[1] * C, n, t: 9, s: 0 }; Snd.duck(3); after(.8, () => { fx.gulp(src(c[0] * C, 1.6, c[1] * C, 2.4)); cue('sesuatu menelan di belakangmu', c[0] * C, c[1] * C, 3.5); }); }
function story() {
  if (G.reda > 0) G.reda = Math.max(0, G.reda - dt);
  const g = G.gl; if (g) { const a = Math.abs(wrap(Math.atan2(g.x - P.x, -(g.z - P.z)) - P.yaw)); g.t -= dt; if (a < .5 && !g.s) { g.s = .01; Snd.fx.sting(opt.soft ? .2 : .55); } if (g.s) { g.s += dt; if (g.s > .7) { const d = dist(g.x, g.z, g.n[0] * C, g.n[1] * C); if (d > .1) { g.x += (g.n[0] * C - g.x) / d * dt * 3.4; g.z += (g.n[1] * C - g.z) / d * dt * 3.4; } } } if (g.s > 1.5 || g.t < 0) { G.gl = null; G.reda = 14; fx.wet(src(g.x, .3, g.z, 2)); after(1, () => fx.wet(src(g.x, .3, g.z, 3), .6)); hurt(6); } }
  G.tl += dt;
  if (G.l === 1) { if (G.tl > 70 && !G.gl && flameOn() && did('kedip')) { G.gut = 2.2; Snd.duck(3); Snd.noise({ f: 1400, f2: 300, d: .5, g: .4 }); after(1.1, () => { const sn = src(P.x - Math.sin(P.yaw) * .8, 1.6, P.z + Math.cos(P.yaw) * .8, .6); if (!Snd.rekam('nak_sini', sn, 1)) fx.whisper('nak', sn, 1.1, 105); cue('napas di tengkukmu', P.x - Math.sin(P.yaw), P.z + Math.cos(P.yaw)); }); after(2.3, () => { hurt(8); G.reda = 12; }); } }
  if (G.l === 2) { if (G.wet > .05) G.wt += dt; if (G.wt > 9 && G.wet > .2 && did('tangan')) { G.hands = 2; G.reda = 14; Snd.duck(1.6); fx.splash(2); Snd.fx.sting(opt.soft ? .2 : .8); Kendali.rumble(0.45, 0.72, 220); cue('tangan-tangan memegangi kakimu', null, null, 3); hurt(12); } if (G.wt > 4 && did('riak')) { const a = P.yaw + 2.4, x = P.x + Math.sin(a) * 3, z = P.z - Math.cos(a) * 3; for (let i = 0; i < 3; i++) after(i * .7, () => fx.splash(1, src(x, .2, z))); cue('langkah di air, padahal kamu berhenti', x, z); } }
  if (G.l === 3 && !G.did.includes('punggung') && G.tl > 22 && !G.mon.on) { const c = ahead(3, 5); if (c && flameOn()) { G.did.push('punggung'); G.dad = { x: c[0] * C, z: c[1] * C, t: 0, r: 0 }; G.dadRy = Math.atan2(c[0] * C - P.x, c[1] * C - P.z); say('Bapak?', 2); } }
  const b = G.dad; if (b) { b.t += dt; const d = dist(b.x, b.z, P.x, P.z); if ((d < 3.4 || b.t > 9) && !b.r) { b.r = .001; Snd.duck(2); } if (b.r) { b.r += dt; if (b.r > .95 && !b.s) { b.s = 1; Snd.fx.sting(opt.soft ? .25 : 1.1); Snd.voice('aa', 90, src(b.x, 1.6, b.z), { breath: 1.2, g: .9, step: .5 }); cue('ia menoleh dengan rahang menganga', b.x, b.z, 2.5); } if (b.r > 1.75) { G.dad = null; G.gut = .6; G.reda = 14; hurt(16); } } if (G.q > .6 && !b.r) { G.dad = null; cue('tali diam. Di sana tidak ada siapa-siapa'); } }
  if (G.l === 3 && !G.mut.tanpaTali && G.q < .5 && !G.did.includes('tarikpit') && pitNear() < 2.3) { G.did.push('tarikpit'); tug(1); after(1.2, () => say('Satu tarikan. Berhenti.', 3)); }
  otherHand(); sideEcho(); if (G.hands > 0) G.hands -= dt; if (G.jab && (G.jab.t -= dt) < 0) G.jab = null; if (G.l === 4) { spring(); bangkit(); }
}
/* setelah cincinnya diambil, yang tadi duduk berdiri membelakangi di dekat tali */
function bangkit() {
  if (!G.ring || G.mon.on) return; let b = G.bb; if (!b) { if (G.bu) return; G.bt -= dt; const x = 6, z = 6.1; if (G.bt > 0 || W.los(x, z, P.x, P.z) && dist(x, z, P.x, P.z) < 14) return; const D = W.field(3, 3), pr = []; let c = [W.Y.i, W.Y.j]; for (let n = 0; n < 30; n++) { const q = W.next(D, ...c); if (!q) break; for (const k of [0, .5]) pr.push({ x: lerp(c[0], q[0], k) * C, z: lerp(c[1], q[1], k) * C, ry: Math.atan2(-(q[0] - c[0]), -(q[1] - c[1])) }); c = q; } G.bb = b = { x, z, det: 0, gr: 3, gp: 5, pr }; }
  b.gr -= dt; const d = dist(b.x, b.z, P.x, P.z), vis = W.los(b.x, b.z, P.x, P.z), lit = flameOn() || !!G.nt, a = Math.abs(wrap(Math.atan2(b.x - P.x, -(b.z - P.z)) - P.yaw)), look = vis && a < .4 && d < 9; if (vis && d < 13 && did('bangkit')) { Snd.duck(3); say('Ia berdiri di dekat tali, membelakangiku. Padamkan lentera. Jangan dipandang.', 6); }
  let r = 0; if (b.gr < 0) { if (lit && vis && d < 9) r += .42; if (look) r += .3; if (G.running && d < 8) r += .5; } b.det = Math.max(0, b.det + (r ? r * df() : -.22) * dt); if (look) G.star = 1;
  if (b.det > .4 && !b.w) { b.w = 1; cue('kepalanya bergerak sedikit', b.x, b.z, 3); fx.gulp(src(b.x, 1.6, b.z, 2)); } if (b.det < .2) b.w = 0; b.gp -= dt; if (b.gp < 0) { b.gp = R(6, 9); if (d < 12) { fx.gulp(src(b.x, 1.6, b.z, 1.6), .7); cue('ia menelan, pelan', b.x, b.z); } }
  if (b.det > 1) { G.bb = null; G.bu = 1; Object.assign(G.mon, { on: true, x: b.x, z: b.z, ry: Math.PI, st: 'buru', ro: [1.9, 1.5, 1.1][opt.dif], n: 0, det: 1, lost: 0, sp: 0, tgt: null, imm: 0, h: 0, wk: 0, gp: 4, gcu: 0, wait: 0, lk: G.hafal * .006, why: 'bapak' }); fx.roar(src(b.x, 1.7, b.z, 5)); Kendali.rumble(0.55, 0.9, 280); cue('ia berbalik', b.x, b.z, 3); Snd.fx.sting(opt.soft ? .25 : .9); }
}
/* mata air: yang duduk di sana memakai suara Bapak */
function spring() {
  const Y = W.Y; if (G.ring) return; const d = dist(P.x, P.z, Y.x, Y.z), L = [[7.5, '“Sudah besar kamu sekarang.”'], [5, '“Bapak tidak bisa naik, Nak. Tali Bapak putus.”'], [2.6, '“Ikatkan talimu ke pinggang Bapak. Nanti kita naik sama-sama.”']];
  if (G.say4 < 3 && d < L[G.say4][0] && now > G.dadT) { const idx = G.say4, t = L[idx][1]; G.say4++; G.dadT = now + 5; const sy = src(Y.x, 1, Y.z, 2.4, 9); if (!Snd.rekam('mata_air_' + (idx + 1), sy, .95)) Snd.voice(t, 104, sy, { step: .16, g: .7, breath: .15, max: 14 }); say(t, 5); } if (G.say4 === 3 && d > 6 && did('haus4')) { fx.gulp(src(Y.x, 1, Y.z, 4)); cue('Bapak menelan. Lama sekali', Y.x, Y.z, 4); }
}

/* ---------- benda ---------- */
function targets() {
  const L = [];
  for (const o of W.items) { const y = o.y + .15, b = { x: o.x, y, z: o.z, r: 1.7, o };
    if (o.k === 'o') L.push({ ...b, t: 'Minyak', f: () => { grab(o); G.oil = Math.min(100, G.oil + (G.mut.minyak ? 26 : 38)); fx.splash(.4); say(G.mut.minyak ? 'Minyaknya tinggal sedikit di kaleng.' : 'Minyak. Cukup untuk sebentar.', 2.4); } }); else if (o.k === 'k') L.push({ ...b, t: 'Korek', f: () => { grab(o); G.kor += 2; Snd.fx.click(); say('Dua batang korek kering.', 2.4); } });
    else if (o.k === 'n') L.push({ ...b, t: 'Kertas', f: () => { grab(o); const n = nextNote(); G.notes.push(n); if (G.notes.length === 1 && !G.mut.tanpaTali) after(6, () => { tug(3); after(2, () => say('Tiga kali. Bapak pegang.', 3.5)); }); if (G.notes.length === 1) after(1.5, () => { Snd.fx.drop(); fx.metal(src(W.S.x, .3, W.S.z, 3), .7); cue('sesuatu jatuh dari mulut sumur', W.S.x, W.S.z); }); note(n); } });
    else if (o.k === 'c') L.push({ ...b, t: 'Linggis', f: () => { grab(o); G.linggis = true; fx.metal(null, .4); say('Linggis Bapak. Masih ada bekas tangannya.', 3); after(2.2, glimpse); } });
    else if (o.k === 'K') L.push({ ...b, y: .3, t: 'Kendi', f: () => { grab(o); G.ken++; saveGame(); const sk = src(o.x, 1.2, o.z, 1); if (!Snd.rekam('bisik_haus', sk, .95)) fx.whisper(pick(['haus', 'minum', 'itu punyaku']), sk, 1); say(['Kendinya penuh air, dan airnya hangat.', 'Kendi kedua. Ada yang mengetuk dari dalam.', 'Kendi ketiga. Yang ini bernapas.'][G.ken + G.alt - 1], 4); if (G.ken + G.alt === 2) { G.gut = 1.4; hurt(6); } if (!G.mon.on) G.mon.t = Math.min(G.mon.t, 10); } });
    else if (o.k === 'v' && !o.done) L.push({ ...b, y: .95, r: 1.9, hold: 4.2, t: 'Putar', tick: () => { o.a += dt * 1.6; G.vs = (G.vs || 0) - dt; if (G.vs < 0) { G.vs = .7; fx.valve(src(o.x, 1, o.z, 2)); vmKick(-14, 18, .4, 14, -20); Kendali.rumble(0.22, 0.18, 55); const m = G.mon; if (!m.on) m.t = Math.min(m.t, 6); else if (m.st === 'cari' && pd() < 16) m.tgt = W.cell(P.x, P.z); if (did('derit')) cue('deritnya terdengar ke mana-mana'); } }, f: () => { o.done = 1; G.got.push(o.id); G.val++; saveGame(); fx.stone(null); fx.splash(2); Kendali.rumble(0.45, 0.78, 260); cue(G.val < 2 ? 'air mulai surut' : 'air surut. Jeruji besi terangkat', G.val < 2 ? null : W.D.x, G.val < 2 ? null : W.D.z, 4); if (G.val > 1) { W.open.D = true; fx.metal(src(W.D.x, 1, W.D.z, 5), 1); say('Jerujinya terbuka. Panah kapur menuju ke sana.', 4); } else say('Satu lagi. Pasti ada satu lagi.', 3); } });
    else if (o.k === 'R') L.push({ ...b, y: .15, t: 'Cincin', pri: .2, f: () => { grab(o); G.ring = true; G.bt = 3; saveGame(); Snd.duck(3); say('Cincin kawin Bapak. Tulangnya sudah lama kering.', 5); after(5.2, () => { fx.splash(1.6, src(W.Y.x, .3, W.Y.z, 4)); cue('seseorang bangkit dari tepi air', W.Y.x, W.Y.z, 4); }); after(8, () => say('Lalu siapa yang duduk di sana?', 4)); after(11, () => { for (let i = 0; i < 3; i++) after(i * .9, () => fx.wet(src(W.Y.x - i * 3, .3, W.Y.z, 4), .8)); cue('telapak basah, menuju tali', W.S.x, W.S.z, 4); }); } });
  }
  for (const o of G.hal.items) L.push({ x: o.x, y: .15, z: o.z, r: 1.5, t: o.k === 'o' ? 'Minyak' : 'Korek', f: () => { G.hal.items = G.hal.items.filter(q => q !== o); say('Kosong. Dari tadi kosong.', 3); hurt(4); fx.whisper('ha', null, .6); } });
  for (const o of W.torch) if (o.lit <= 0) L.push({ x: o.fx, y: 1.55, z: o.fz, r: 2, t: G.kor ? 'Obor' : 'Tanpa korek', f: () => { if (!G.kor) return Snd.fx.click(); G.kor--; o.lit = 95; G.ck = o.id; fx.match(); vmKick(-22, -52, -1.1); Kendali.rumble(0.24, 0.16, 65); W.bake(); saveGame(); cue('tersimpan', null, null, 1.6); if (did('obor')) say('Selama obor menyala, ia tidak berani mendekat. Tapi apinya tidak lama.', 5); } });
  const E0 = W.E; if (E0) { const cl = G.l === 1 ? G.linggis ? ['Congkel', 2.6] : ['Terkunci', 0] : G.l === 3 && G.alt < 3 ? ['Tertutup', 0] : null; L.push({ x: E0.x, y: .2, z: E0.z, r: 2, hold: cl && cl[1] || (cl ? 0 : .7), t: cl ? cl[0] : 'Turun', tick: cl && cl[1] ? () => { G.vs = (G.vs || 0) - dt; if (G.vs < 0) { G.vs = .6; Snd.fx.creak(src(E0.x, .2, E0.z)); Kendali.rumble(0.22, 0.25, 55); } } : null, f: () => { if (cl && !cl[1]) { Snd.fx.click(); if (G.l === 1) say('Butuh sesuatu untuk mencongkelnya.', 3); return; } fx.stone(null); Kendali.rumble(0.4, 0.72, 220); G.l++; G.ck = null; amb.fear.set(0, .3); amb.water.set(0, .5); cards([['', ['', 'Papannya patah. Dari bawah naik angin yang berbau kolam.', 'Di balik jeruji ada lubang lagi. Dindingnya bata.', 'Lempengnya bergeser sendiri. Seperti ada yang menunggu.'][G.l - 1], 3.6]], () => shaft(G.l)); } }); }
  if (W.A && G.alt < 3) L.push({ x: W.A.x, y: .8, z: W.A.z, r: 2.4, c: .6, t: G.ken ? 'Taruh kendi' : `Altar ${G.alt}/3`, f: () => { if (!G.ken) return Snd.fx.click(); G.alt += G.ken; G.ken = 0; saveGame(); fx.stone(src(W.A.x, .5, W.A.z, 3)); vmKick(16, 42, .6); Kendali.rumble(0.35, 0.62, 180); if (G.alt >= 3) { cue('lempeng batu bergeser', W.E.x, W.E.z, 3); say('Lantai di samping altar terbuka.', 3.5); G.ibu = 5; } else { say('Airnya langsung habis. Ada yang meminumnya.', 3.4); fx.gulp(src(W.A.x, .6, W.A.z)); } } });
  if (G.l === 4) { const S0 = W.S; L.push({ x: S0.x, y: 1.4, z: S0.z, r: 2, hold: 1.4, t: 'Naik', f: () => climb() }); if (!G.ring) L.push({ x: W.Y.x, y: .8, z: W.Y.z, r: 1.9, hold: 3, t: 'Ikat tali', f: () => ending('tali') }); let b = null, q = 9; for (const p of W.P) { const d = dist(p[0], p[1], P.x, P.z); if (d < q) { q = d; b = p; } } if (q < 2.3) L.push({ x: b[0], y: .1, z: b[1], r: 2.6, c: .6, hold: 2.6, t: 'Minum', f: () => ending('manis') }); }
  return L;
}
const grab = o => { G.got.push(o.id); W.items = W.items.filter(q => q !== o); Snd.fx.click(); vmKick(-14, 38, .45, -10, -24); Kendali.rumble(0.16, 0.08, 36); };
/* halaman selalu ditemukan berurutan, dari kertas mana pun */
const nextNote = () => { for (let i = 0; i < 5; i++) if (!G.notes.includes(i)) return i; return 0; };
function note(i) { const n = NOTES[i], bad = G.san < 32 && G.q < .5; read(`<h3>${n[0]}</h3><p>${(bad ? n[2] : n[1]).replace(/\n/g, '<br>')}</p><small>Halaman ${G.notes.length} dari 5. Tekan ${nm('E')} untuk menutup.</small>`); if (bad) hurt(5); }
function marginalia() {
  const m = [], ends = store.get('ends', []);
  if (G.prevQuit) {
    m.push(G.prevQuit.climb
      ? 'Coretan tinta basah di pinggir halaman: Tanganmu pernah hampir sampai ke mulut sumur, lalu terlepas di tengah jalan. Di bawah sini ia menunggu dengan sabar.'
      : `Coretan tinta basah di pinggir halaman: Kamu pernah berhenti di kedalaman ${G.prevQuit.depth} meter. Tali di dinding sumur belum pernah benar-benar kering.`);
  } else if (G.prevDeep >= 27) {
    m.push(`Coretan pensil tipis: Kamu sudah pernah turun sampai ${G.prevDeep} meter, tapi selalu kembali berdiri di bibir lubang yang sama.`);
  }
  if (ends.includes('manis')) m.push('Ada noda air bening di tepi kertas — entah kenapa baunya terasa manis.');
  else if (ends.includes('tali')) m.push('Serat tali rami terselip di lipatan buku, bekas simpul yang ditarik terlalu kencang.');
  else if (ends.includes('tutup')) m.push('Di halaman belakang ada coretan empat belas garis miring — hitungan gerobak tanah.');
  else if (ends.includes('naik')) m.push('Bekas kuku basah menempel di sudut sampul, padahal kamu yakin tadi sudah naik.');
  if (G.hab && G.hab.style === 'diam') m.push('Catatan sendiri: Aku terlalu lama berdiam di gelap. Ia seperti mulai menghafal sudut tempatku berhenti.');
  else if (G.hab && G.hab.style === 'lari') m.push('Catatan sendiri: Langkah lariku memantul terlalu jauh di lorong batu. Ia mulai menunggu di persimpangan.');
  /* telur paskah lintas-gim (baca-saja dan aman bila localStorage diblokir) */
  const ls = safeReadExt('ls_ends'), mg = safeReadExt('mg_ends');
  if (Array.isArray(ls) && ls.length) m.push('Catatan pinggir Bapak: Tengah malam di lapis kedua, dinding batu kadang bergetar pelan — seperti roda lori besi yang melintas jauh di terowongan sebelah timur.');
  if (Array.isArray(mg) && mg.length) m.push('Catatan pinggir Bapak: Bila telinga ditempelkan ke tanah basah, samar terdengar dengung ketel uap pabrik gula lama di atas sana. Entah dari mana rembesan airnya mengalir.');
  return m.length ? `<div class="marg">${m.map(aman).join('<br><br>')}</div>` : '';
}
function journal() {
  if (G.ob && !G.ob.done) G.ob.j = true;
  read(`<h3>Buku Bapak</h3>${G.notes.length ? G.notes.map(i => `<h4>${NOTES[i][0]}</h4><p>${NOTES[i][1].replace(/\n/g, '<br>')}</p>`).join('') : '<p>Belum ada halaman yang kutemukan.</p>'}${marginalia()}<small>${G.notes.length} dari 5 halaman. Tekan ${nm('E')} untuk menutup.</small>${arsip()}`);
}

/* ---------- memanjat pulang ---------- */
function climb() {
  jobs.length = 0; prompt(''); tip(''); obTip(''); Snd.under(0); Snd.setRoom('sumur', { sec: 2.15, br: .55, lev: .68 });
  amb.fear.set(.35, 2); amb.water.set(0, .5); amb.wind.set(.26, 1.5);
  G.climb = { y: 0, h: -13, look: 0, ev: 5, s: 0, w: 0, t: 0, n: 0, k: 0, fk: 0, cat: 0, ccu: 0 }; G.roomTag = 'sumur';
  G.on = true; G.oil = Math.max(G.oil, 60); G.tk = 0; Object.assign(P, { yaw: 0, pitch: .3 });
  syncBtns();
  tip('[W] Naik · 1 Diam · 2 Naik');
  after(7, () => tip(''));
  after(4.5, () => { cue('sesuatu masuk ke lubang sumur di bawahmu'); fx.roar(src(0, -10, 0, 5), 1); });
}
const CALL = ['“Nak, tunggu Bapak.”', '“Lihat Bapak sebentar saja.”', '“Kamu tidak kasihan sama Bapak?”', '“Ibumu ada di sini. Lihat.”', '“LIHAT AKU.”'], TOP = 46;
/* suara di bawah meniru Bapak dan menyuruh sebaliknya dari kode tali */
function lure(t) { const c = G.climb; say('“' + t + '”', 2.6); const s = src(0, -(c.y - c.h), 0, 3.4, 6); const rk = /Berhenti|Pegangan/i.test(t) ? 'lure_berhenti' : 'lure_naik'; if (!Snd.rekam(rk, s, 1)) Snd.voice(t, 104, s, { step: .13, g: .9, breath: .4, max: 10 }); }
function climbing() {
  const c = G.climb, up = keys.KeyW || keys.ArrowUp || (P.jy || 0) > .35; c.t += dt; if (G.tk > 0) G.tk -= dt * 3; if (c.fk > 0) c.fk -= dt; else c.ev -= dt;
  if (c.ev < 0 && c.s <= 0 && c.w <= 0 && !c.cat && c.y < TOP - 9) {
    c.k++;
    if (c.k === 2 || c.k > 2 && Math.random() < .4) {
      tug(2, c.k === 2 ? 'dua tarikan: naik terus' : ''); c.fk = 1.6; c.ev = R(2.4, 4.2);
      after(.35, () => lure(pick(['Berhenti, Nak! Talinya mau putus!', 'Pegangan! Jangan naik dulu!'])));
    } else {
      tug(1, c.k === 1 ? 'satu tarikan: berhenti!' : ''); c.w = [1.35, 1.1, .85][opt.dif];
      if (c.k > 2 && Math.random() < .6) after(.2, () => lure(pick(['Naik terus, Nak! Cepat!', 'Jangan berhenti! Ia di belakangmu!'])));
    }
  }
  if (c.w > 0 && (c.w -= dt) <= 0) { c.s = 1.5; for (let i = 0; i < 4; i++) after(i * .35, () => fx.ropeStrain()); }
  const dn = P.pitch < -.5; if (dn) { c.look += dt; if (did('bawah')) say('Jangan lihat ke bawah.', 2.5); }
  let v = up ? 1.62 : 0;
  if (c.s > 0) {
    c.s -= dt;
    if (up && c.s > .05) { c.y = Math.max(0, c.y - 3.4 * dt); v = 0; if (!c.sl) { c.sl = 1; say('Tanganku tergelincir!', 1.8); fx.scrape(); fx.pebble(src(0, -3, 0, 2)); CAM_FX.vClimb = -0.32; vmKick(20, 48, .9, -18, 92); Kendali.rumble(0.45, 0.65, 160); } }
    if (c.s <= 0) { c.ev = R(3.6, 6.5); c.sl = 0; }
  }
  /* dengan cincin: tergelincir terakhir, dan ada yang memegang dari atas */
  if (G.ring && !c.cat && c.y > TOP - 6) { c.cat = .01; c.s = c.w = 0; cue('selembar tali putus', null, null, 2); fx.metal(null, .3); fx.pebble(src(0, -2, 0, 2)); CAM_FX.vClimb = -0.4; vmKick(26, 62, 1.2, -24, 120); Kendali.rumble(0.55, 0.85, 220); say('Tanganku lepas!', 1.6); }
  if (c.cat > 0 && c.cat < 9) { const q = c.cat; c.cat += dt; v = 0; if (q < 1.1) c.y -= 3.4 * dt; c.h = Math.min(c.h, c.y - 1.5); if (q < 1.1 && c.cat >= 1.1) { Snd.duck(3); fx.ropeStrain(); tug(3); } if (q < 2.5 && c.cat >= 2.5) { c.h -= 7; fx.roar(src(0, -9, 0, 5), .9); say('Tiga tarikan. Bapak pegang.', 4); } if (c.cat > 3.1) c.cat = 9; }
  c.y += v * dt;
  if (v) {
    CAM_FX.climbPh += v * dt * 3.5;
    c.b = (c.b || 0) + v * dt;
    if (c.b > .88) {
      c.b = 0; fx.scrape(); fx.rope();
      const sgn = Math.sin(CAM_FX.climbPh) >= 0 ? 1 : -1;
      CAM_FX.vClimb = clamp(CAM_FX.vClimb - 0.18, -0.4, 0.4);
      vmKick(sgn * 14, 24, sgn * .35, -sgn * 16, 48);
      Kendali.rumble(0.15, 0.12, 40);
    }
  }
  const hs = c.s > 0 ? .5 : 1.12; c.h += dt * (hs * (.94 + df() * .06) + (dn ? 1.5 : 0)); if (c.h < c.y - 15) c.h = c.y - 15;
  c.g = (c.g || 0) - dt; const gap = c.y - c.h;
  if (c.g < 0) {
    c.g = clamp(gap / 8, .5, 1.55);
    fx.clawWell(src(0, -gap, 0, 3), 1);
    if (gap < 8 && now > (c.ccu || 0)) { c.ccu = now + 4.8; cue('cakaran basah merayap di bawahmu', null, null, 2.4); }
  }
  if (c.y > 8 + c.n * 8 && c.n < 5) { say(CALL[c.n], 3.6); const sp = src(0, -gap, 0, 3.4, 8); if (!Snd.rekam('panjat_' + (c.n + 1), sp, 1)) Snd.voice(CALL[c.n], c.n === 4 ? 70 : 104, sp, { step: .17, g: .9, breath: c.n * .3, max: 12 }); c.n++; }
  P.yaw = clamp(P.yaw + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 1.6, -1.6, 1.6);
  if (keys.ArrowDown) P.pitch -= dt * 1.4; else if (keys.ArrowUp && P.pitch < .4) P.pitch += dt;
  amb.fear.set(clamp(1 - gap / 12, .1, .9), .4);
  G.hb = (G.hb || 0) - dt; if (G.hb < 0) { G.hb = clamp(gap / 11, .42, 1.1); Snd.fx.heart(.4); const p = clamp(1 - gap / 11, .15, 1); Kendali.rumble(.14 * p, .34 * p, 65); }
  if (gap < .9 && !(c.cat > 0 && c.cat < 9)) return die('seret');
  if (c.y >= TOP) return ending(G.ring && c.look < 1 ? 'tutup' : 'naik');
}

/* ---------- mati dan tamat ---------- */
const WAKE = { haus: 'Bibirmu pecah-pecah. Rasanya seperti sudah berhari-hari tidak minum.', gila: 'Tenggorokanmu sakit. Rupanya kamu bicara terus dari tadi.', tenggelam: 'Kamu memuntahkan air. Airnya hangat.', jatuh: 'Lututmu berdarah. Dari dalam lubang, sesuatu masih menyebut namamu.', seret: 'Telapak tanganmu terkelupas bekas tali.' };
function die(k) {
  if (G.dead || mode !== 'play') return;
  jobs.length = 0; vmShow(false);
  const m = G.mon; G.dead = { k, t: 0, yaw: P.yaw, pitch: P.pitch, y: 1.6 + G.fy, to: k === 'haus' ? Math.atan2(m.x - P.x, -(m.z - P.z)) : P.yaw };
  G.dead.why = k === 'haus' ? m.why || 'dekat' : k; Snd.under(k === 'tenggelam' ? 1 : 0);
  rememberQuit();
  if (G.mut && G.mut.satu) {
    store.del('save');
  } else {
    const how = G.how.includes(k) ? G.how : [...G.how, k], s = store.get('save', null) || {};
    s.deaths = G.deaths + 1; s.how = how; s.time = G.time; s.hafal = G.hafal; s.hab = G.hab;
    for (const q of [...G.did.filter(q => q[0] === 't' && q[1] === '_'), 'tangan2', 'kelamaan', 'tarikpit', 'waras', 'pandang', 'kabur', 'gelap', 'tali', 'obor', 'haus', 'bawah']) if (G.did.includes(q) && s.did && !s.did.includes(q)) s.did.push(q);
    store.set('save', s);
  }
  prompt(''); tip(''); obTip(''); G.tp = null; sndL = []; $('#cap').style.opacity = $('#snd').style.opacity = 0;
  for (const a in amb) amb[a].set(0, .05);
  const v = opt.soft ? .28 : 1;
  Kendali.rumble(0.7, 1.0, 360);
  if (k === 'haus') { fx.gulp(src(P.x, 1.6, P.z, .7), 1); after(.42, () => Snd.fx.scream(v)); after(1.7, () => fx.gulp(null, 1)); }
  else if (k === 'gila') { fx.whisper('ini mukamu', null, 1); after(1.1, () => Snd.fx.scream(v)); }
  else if (k === 'tenggelam') { Snd.noise({ type: 'lowpass', f: 300, a: .3, d: 2.6, g: 1.2 }); after(.7, () => fx.whisper('minum', null, 1)); }
  else if (k === 'jatuh') { Snd.noise({ f: 700, f2: 200, a: .1, d: 1.1, g: .8 }); after(1.05, () => { Snd.fx.drop(); fx.stone(null); }); }
  else { fx.rope(); after(.35, () => Snd.fx.scream(v)); }
}
/* sebab dan penangkalnya, supaya kematian mengajari sesuatu */
const WHY = {
  cahaya: 'Ia melihat cahayamu. Padamkan lentera sebelum ia mendekat, berbeloklah, lalu diam.', pandang: 'Kamu memandangnya terlalu lama. Palingkan muka, meski itu lebih menakutkan.', dekat: 'Kamu berjalan terlalu dekat dengannya. Dalam gelap, diam lebih aman daripada lewat.',
  endusC: 'Lenteranya menyala waktu ia mengendusmu. Padamkan dulu, lalu diam.', endusG: 'Kamu bergerak waktu ia mengendusmu. Diam saja sampai ia lewat.', bapak: 'Yang berdiri di dekat tali merasakan cahaya dan pandanganmu. Lewati dia dalam gelap, sambil melihat ke arah lain.',
  gila: 'Terlalu lama dalam gelap. Cahaya memulihkan napas. Memegang tali membuatnya bertahan lebih lama.', tenggelam: 'Napasmu cuma cukup beberapa detik di air dalam. Surutkan dulu lewat pintu air.', jatuh: 'Lantainya berlubang separuh. Rapat ke sisi yang utuh. Tali mengendur di dekat lubang.', seret: 'Satu tarikan berarti berhenti memanjat. Dua berarti naik. Suaranya bohong, talinya tidak.'
};
function wake() {
  Snd.under(0); const y = G.dead.why, k = G.dead.k;
  if (G.mut && G.mut.satu) {
    const dep = World.INFO[G.l] ? World.INFO[G.l].d : 12;
    G.dead = null; G.climb = null;
    cards([['Sumur Menutup', WAKE[k] + '\n\n' + WHY[y] + `\n\nMode Satu Nyawa: perjalanan berakhir di kedalaman ${dep} meter.`, 8.5, null, true]], toMenu);
    return;
  }
  const s = store.get('save', null), pq = G.prevQuit, pd0 = G.prevDeep;
  G = Object.assign(fresh(), s || {}); G.prevQuit = pq; G.prevDeep = pd0;
  cards([['Bangun', WAKE[k] + '\n\n' + WHY[y], 6.5, null, true]], () => enter(true));
}
const END_LIST = [
  ['manis', 'Air Manis', 'Sesuatu yang berkilau di dasar memanggil untuk dicicipi'],
  ['tali', 'Tali untuk Bapak', 'Simpul yang terikat untuk sosok yang menunggu di tepi air'],
  ['naik', 'Naik sendiri', 'Kembali ke atas dengan sesuatu yang masih hafal mukamu'],
  ['tutup', 'Sumur ditutup', 'Temukan kebenaran di celah selatan, lalu naik tanpa menoleh ke bawah']
];
const ENDS = {
  manis: () => [['', 'Airnya manis. Lebih manis dari air mana pun.\nKamu minum sampai lupa sudah berapa lama.'], ['', 'Beberapa tahun kemudian seseorang menurunkan tali ke sumur itu.\nKamu memanggil namanya. Suaramu sudah bukan suaramu.'], ['Air Manis', 'Akhir 1 dari 4']],
  tali: () => [['', 'Simpulnya kuat. Bapak yang mengajarimu membuatnya.\nIa naik lebih dulu, cepat sekali, tanpa menginjak dinding.'], ['', 'Di atas, Ibu Tetangga melihat Bapak pulang.\nKamu berteriak sampai suaramu habis. Lalu tali itu ditarik ke atas.'], ['Tali untuk Bapak', 'Akhir 2 dari 4']],
  naik: () => [['', 'Matahari. Rumput. Tanganmu berdarah, tapi kamu di atas.\nKamu tertawa sampai menangis.'], ['', 'Tali di belakangmu masih tegang.\nSeperti ada yang bergantung di ujungnya, dan sabar.'], ['Naik sendiri', 'Akhir 3 dari 4\n\n' + (G.ring ? 'Kamu sempat melihat ke bawah. Ia sudah hafal mukamu.' : 'Kamu tidak pernah tahu di mana Bapak sebenarnya.')]],
  tutup: () => [['', 'Kamu tidak melihat ke bawah. Tidak sekali pun.\nDi atas, hal pertama yang kamu lakukan adalah memotong talinya.'], ['', 'Butuh empat belas gerobak tanah untuk menutup sumur itu.\nCincinnya kamu kubur di samping Ibu.'], ['Sumur ditutup', 'Akhir 4 dari 4\n\nMalam itu kamu haus sekali. Kamu tidak minum sampai pagi.']]
};
function ending(k) {
  jobs.length = 0; Snd.under(0); vmShow(false);
  for (const a in amb) amb[a].set(0, .8);
  const e = store.get('ends', []); if (!e.includes(k)) { e.push(k); store.set('ends', e); }
  store.set('deepest', 61); store.del('lastQuit');
  let extra = '';
  if (G.daily) {
    const dd = store.get('dailyDone', []); if (!dd.includes(G.daily)) { dd.push(G.daily); store.set('dailyDone', dd.slice(-14)); }
    extra += `\nTantangan Harian ${dailyLabel(G.daily)} selesai.`;
  }
  const ms = []; if (G.mut.minyak) ms.push('Minyak Boros'); if (G.mut.tanpaTali) ms.push('Tanpa Tali'); if (G.mut.satu) ms.push('Satu Nyawa');
  if (ms.length) extra += `\nTantangan: ${ms.join(', ')}.`;
  G.end = k; const l = ENDS[k](), z = l[l.length - 1];
  l[0][3] = () => k === 'tutup' ? Snd.gong(110, .1) : k === 'manis' ? fx.gulp(null, 1) : Snd.fx.drop();
  l[1][3] = () => k === 'tutup' ? fx.stone(null) : k === 'naik' ? fx.rope() : fx.whisper('nak', null, 1);
  z[1] += `\n\n${G.notes.length} dari 5 halaman. Mati ${G.deaths} kali. ${Math.floor(G.time / 60)} menit.${extra}\nPilih Lanjutkan untuk mengambil keputusan lain di mata air.`; z[2] = 12; G.sc = G.climb = null; cards(l, toMenu);
}

/* ---------- pengenalan singkat 30 detik pada permainan pertama ---------- */
function onboarding() {
  const o = G.ob;
  if (!o || o.done) return;
  o.t += dt;
  if (o.f && o.q && o.j || o.t > 32) {
    o.done = true; obTip(''); store.set('ob', true);
    return;
  }
  if (!o.f) obTip('[F] · Lentera');
  else if (!o.q) obTip('[Q] · Tali');
  else obTip('[J] · Buku');
}

/* ---------- petunjuk sambil bermain: [nama, kapan, sudah bisa, teks]. Tiap petunjuk muncul sekali ---------- */
const TIPS = [
  ['endus', () => G.mon.on && G.mon.st === 'endus', () => G.mon.st !== 'endus', 'Diam · Padamkan [F]'],
  ['haus', () => G.mon.on && G.mon.st === 'cari' && pd() < 13, () => !G.mon.on || G.mon.st !== 'cari' || !flameOn() && (G.tq += dt) > 3, 'Padamkan [F] · Jangan pandang'],
  ['jalan', () => G.l === 1 && (!G.ob || G.ob.done), () => G.tj > 3, '[W] Jalan · [M] Toleh'],
  ['tali', () => G.l === 1 && !G.mut.tanpaTali && (!G.ob || G.ob.done) && G.tl > 9, () => G.q > .9 && (G.tq += dt) > 1.6, '[Q] · Tahan tali'],
  ['gelap', () => G.l === 1 && (!G.ob || G.ob.done) && G.tl > 26 && G.on && !G.gl, () => !G.on, '[F] · Padam lentera'],
  ['terang', () => G.l === 1 && G.did.includes('t_gelap') && !G.on, () => G.on, '[F] · Nyala lentera'],
  ['obor', () => G.kor > 0 && W.torch.some(o => o.lit <= 0 && dist(o.x, o.z, P.x, P.z) < 3), () => G.nt, '[E] · Nyalakan obor'],
  ['surut', () => G.l === 2 && G.wet > .2 && G.tl > 12, () => G.tq > 6 || (G.tq += dt) > 6, 'Putar dua pintu air']];
function tips() {
  const c = G.tp; if (c) { G.tpT += dt; if (c[2]() || G.tpT > 16) { G.did.push('t_' + c[0]); G.tp = null; tip(''); } else if (!c[1]() && G.tpT > 4) { G.tp = null; tip(''); } return; }
  for (const t of TIPS) if (!G.did.includes('t_' + t[0]) && t[1]()) { G.tp = t; G.tpT = 0; G.tq = 0; tip(t[3]); return; }
}

/* ---------- tombol & indikator mobile ---------- */
H.key = c => { if (!G || G.dead || G.sc) return; if (c === 'KeyJ' || c === 'Tab') return journal(); if (G.climb) return; if (c === 'KeyF') toggle(); else if (c === 'KeyE') { const h = G.aim; if (h && !h.hold) h.f(); } };
function syncBtns() {
  if (!G) return;
  const cl = !!G.climb || !!G.sc;
  Kendali.setBtn({
    KeyF: { on: !cl && flameOn(), hide: cl },
    KeyQ: { on: !cl && G.q > .5, hide: cl || !!(G.mut && G.mut.tanpaTali) },
    KeyE: { hide: cl },
    ShiftLeft: { hide: cl }
  });
}
const NAPAS = () => G.san > 66 ? 'tenang' : G.san > 42 ? 'berat' : G.san > 20 ? 'kacau' : 'bukan napasku';
let hl = '';
function ropeCueState() {
  if (G.climb) return { t: '1 Diam · 2 Naik', cls: G.climb.s > 0 || G.climb.w > 0 ? 'warn' : '' };
  if (G.mut && G.mut.tanpaTali) return null;
  if (G.q < .45 && (G.tk || 0) < .15) return null;
  const lim = [11, 8, 6][opt.dif];
  if (G.qh > lim * .72) return { t: 'Tali · Ujung terasa', cls: 'crit' };
  if (W && pitNear() < 2.4) return { t: 'Tali · Kendur', cls: 'warn' };
  if ((G.sh || 0) >= .45) return { t: 'Tali · Bergetar!', cls: 'crit' };
  if ((G.sh || 0) > .12) return { t: 'Tali · Berdenyut', cls: 'warn' };
  return { t: 'Tali · Tenang', cls: '' };
}
function stArcSvg(pct, lit, low, isClimb) {
  const p = clamp(pct, 0, 100);
  const ang = (132 + 96 * (p / 100)) * Math.PI / 180;
  const nx1 = (66 + 41 * Math.cos(ang)).toFixed(1), ny1 = (56 + 41 * Math.sin(ang)).toFixed(1);
  const nx2 = (66 + 54 * Math.cos(ang)).toFixed(1), ny2 = (56 + 54 * Math.sin(ang)).toFixed(1);
  const strokeCol = isClimb ? '#e8c682' : !lit ? '#6e6252' : low ? '#e6633c' : '#eab258';
  const flame = isClimb
    ? `<path class="arcFlame" d="M39 48l-4 6h2.8v8h2.4v-8H43l-4-6Z" fill="#f0d290"/>`
    : `<path class="arcFlame" d="M39 47c2.6 3.6 4.4 6.2 4.4 9.1a4.4 4.4 0 1 1-8.8 0c0-2.9 1.8-5.5 4.4-9.1Z" fill="${lit ? (low ? '#f07448' : '#f4be62') : 'none'}" stroke="${lit ? '#fff2cc' : '#8a7c66'}" stroke-width="1"/>`;
  return `<div class="stArcWrap${!isClimb && !lit ? ' off' : ''}${!isClimb && lit && low ? ' low' : ''}" aria-label="${isClimb ? 'Tinggi ' + p + '%' : 'Minyak ' + p + '%'}"><svg viewBox="6 12 46 88" fill="none">`
    + `<path d="M33.9 91.7 A48 48 0 0 1 33.9 20.3" stroke="rgba(226,162,74,.22)" stroke-width="4.6" stroke-linecap="round"/>`
    + `<path class="arcFill" d="M33.9 91.7 A48 48 0 0 1 33.9 20.3" pathLength="100" stroke="${strokeCol}" stroke-width="4.4" stroke-linecap="round" stroke-dasharray="100" stroke-dashoffset="${(100 - p).toFixed(1)}"/>`
    + `<path d="M30 95l-2 3M15 74l-3 1.5M12 56h-3.5M15 38l-3-1.5M30 17l-2-3" stroke="rgba(226,162,74,.45)" stroke-width="1"/>`
    + `<line x1="${nx1}" y1="${ny1}" x2="${nx2}" y2="${ny2}" stroke="#fff1cc" stroke-width="1.6" stroke-linecap="round"/>`
    + flame + `</svg></div>`;
}
function stPulseSvg(san) {
  const tier = san < 34 ? 'crit' : san < 62 ? 'warn' : '';
  const col = tier === 'crit' ? '#ea6a4a' : tier === 'warn' ? '#e8a446' : '#e4c282';
  const d = tier === 'crit'
    ? 'M2 11H16L20 3L24 19L29 2L34 18L39 6L44 16L49 4L55 18L60 7L65 14L70 11H86'
    : tier === 'warn'
    ? 'M2 11H20L25 5L30 17L35 3L41 16L46 11H56L60 6L64 15L68 11H86'
    : 'M2 11H24L29 8L33 14L38 4L43 17L47 11H60L64 8.5L68 12.5L72 11H86';
  return `<svg class="stPulse ${tier}" viewBox="0 0 88 22" fill="none" aria-hidden="true">`
    + `<defs><linearGradient id="stPg" x1="0" y1="0" x2="88" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="${col}" stop-opacity="0"/><stop offset="18%" stop-color="${col}" stop-opacity=".95"/><stop offset="82%" stop-color="${col}" stop-opacity=".95"/><stop offset="100%" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>`
    + `<path d="${d}" stroke="url(#stPg)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function hudTick(f) {
  if (G.sc) { if (hl) { hl = ''; $('#info').innerHTML = ''; } return; }
  const c = G.climb, lie = G.lie > 0;
  const oilVal = clamp(Math.round(lie ? 100 - G.oil : G.oil), 0, 100);
  const oilStep = Math.round(oilVal / 2) * 2;
  const sanTier = G.san < 34 ? 2 : G.san < 62 ? 1 : 0;
  const airStep = Math.round(clamp(G.air, 0, 1) * 25) * 4;
  const showAir = !c && (G.und || G.air < .95);
  const rc = ropeCueState();
  const rem = c ? Math.max(0, Math.ceil(TOP - c.y)) : 0;
  const depthM = World.INFO[G.l] ? World.INFO[G.l].d : 12;
  const litNow = flameOn() && G.hal.lamp <= 0;
  const key = [c ? 'C' + rem : G.l, oilStep, litNow ? 1 : 0, lie ? 1 : 0, G.kor, G.val, G.alt + G.ken, sanTier, showAir ? airStep : -1, rc ? rc.t + rc.cls : '', G.daily ? 1 : 0].join('|');
  if (key !== hl || f) {
    hl = key;
    const ropeIc = '<svg viewBox="0 0 16 16" fill="none"><path d="M8 1.5c2 2-2 4 0 6s-2 4 0 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    let html = '';
    if (c) {
      const pct = clamp(c.y / TOP, 0, 1) * 100;
      html = stArcSvg(pct, true, false, true)
        + `<div class="stCol"><span class="stDepth">↑ ${rem}m</span>`
        + (rc ? `<span class="stRope ${rc.cls}">${ropeIc}${rc.t}</span>` : '')
        + `</div>`;
    } else {
      const lit = flameOn() && G.hal.lamp <= 0;
      const low = oilVal <= 20;
      const matchIc = '<svg viewBox="0 0 16 16" fill="none"><path d="M5 13l6-7" stroke="#c8a878" stroke-width="1.6" stroke-linecap="round"/><circle cx="11.5" cy="5.2" r="2.2" fill="#e6743c"/></svg>';
      let icons = `<span class="stIc" title="Korek">${matchIc}${lie ? 9 : G.kor}</span>`;
      if (G.l === 2) icons += `<span class="stIc" title="Pintu air"><svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5" stroke="#d8c096" stroke-width="1.4"/><path d="M8 3v10M3 8h10" stroke="#d8c096" stroke-width="1.2"/></svg>${G.val}/2</span>`;
      else if (G.l === 3) icons += `<span class="stIc" title="Kendi"><svg viewBox="0 0 16 16" fill="none"><path d="M6 3h4M6.5 3v2c-2 .8-3 2.5-3 4.5 0 2.5 2 4 4.5 4s4.5-1.5 4.5-4c0-2-1-3.7-3-4.5V3" stroke="#d8c096" stroke-width="1.3"/></svg>${lie ? 0 : G.alt + G.ken}/3</span>`;
      html = stArcSvg(oilVal, lit, low, false)
        + `<div class="stCol">`
        + `<span class="stDepth">L${G.l} · ${depthM}m${G.daily ? ' · H' : ''}</span>`
        + stPulseSvg(G.san)
        + `<div class="stIcons">${icons}</div>`
        + (showAir ? `<div class="stAir${G.air < .36 ? ' crit' : ''}"><i style="width:${airStep}%"></i></div>` : '')
        + (rc ? `<span class="stRope ${rc.cls}">${ropeIc}${rc.t}</span>` : '')
        + `</div>`;
    }
    $('#info').innerHTML = html;
    $('#info').classList.toggle('bad', (G.san < 42 || (G.und && G.air < .4)) && !c);
  }
}

/* ---------- menggambar ---------- */
const basis = () => { const y = E.cam.yaw, p = E.cam.pitch, cp = Math.cos(p), sp = Math.sin(p); return { f: [Math.sin(y) * cp, sp, -Math.cos(y) * cp], r: [Math.cos(y), 0, Math.sin(y)], u: [-Math.sin(y) * sp, cp, Math.cos(y) * sp] }; };
const vm = (b, x, y, z) => { const c = E.cam; return { x: c.x + b.r[0] * x + b.u[0] * y + b.f[0] * z, y: c.y + b.r[1] * x + b.u[1] * y + b.f[1] * z, z: c.z + b.r[2] * x + b.u[2] * y + b.f[2] * z }; };
/* geser kamera bayangan lentera secara aman di dalam lorong sempit agar tidak menembus dinding batu */
function lanternOx() {
  if (!W) return .11;
  const rx = Math.cos(E.cam.yaw), rz = Math.sin(E.cam.yaw);
  const tx = E.cam.x + rx * .28, tz = E.cam.z + rz * .28;
  const [ci, cj] = W.cell(tx, tz);
  return W.solid(ci, cj) || !W.los(E.cam.x, E.cam.z, tx, tz) ? .03 : .14;
}
/* bayangan lantai: pada jalur CPU memanjang menjauhi lentera; pada jalur GPU bayangan dinamis nyata ikut jatuh ke dinding. Yang tidak nyata tidak punya bayangan */
function shadow(x, z, w = 1) {
  if (depth(x, z) > .03) return;
  const d = dist(x, z, P.x, P.z);
  E.draw(M.blob, { x, z, lamp: 0, s: w, tanpaBayang: true });
  if (typeof Sinar !== 'undefined' && Sinar.hidup && !E.il) return;
  if (!flameOn() || d > 10 || d < .5) return;
  const L = 3.3;
  E.draw(M.shade, { x, y: .045 - .045 * L, z, ry: Math.atan2(x - P.x, z - P.z), s: L, lamp: 0, tanpaBayang: true, warp: (a, b, c) => { WO[0] = a * (.9 + c * 1.5) * w / L; WO[1] = b; WO[2] = c; return WO; } });
}
/* langkah: paha dan lutut diputar pada sendinya; kaki kanannya kaku, jadi ia pincang */
const WO = [0, 0, 0], LG = new Float64Array(8);
function drawHaus(x, z, ry, o = {}) {
  const l = o.lamp ?? 6, w = o.w ?? 0, a = o.a ?? .3, r = o.reach || 0, s = o.s || 1, sway = Math.sin(w) * .12 * a, dip = -.07 * a * (1 + Math.sin(w)), y0 = (o.y || 0) + dip * s, tb = !!o.tanpaBayang;
  for (let k = 0; k < 2; k++) { const p = w + (k ? Math.PI : 0), th = a * 1.3 * (k ? .6 : 1) * Math.sin(p), kn = a * 2.5 * (k ? .22 : 1) * Math.max(0, Math.cos(p)) + .12 * a; LG[k * 4] = Math.cos(th); LG[k * 4 + 1] = Math.sin(th); LG[k * 4 + 2] = Math.cos(kn); LG[k * 4 + 3] = Math.sin(kn); }
  E.draw(F.haus, { x, y: y0, z, ry, s, lamp: l, tanpaBayang: tb, warp: (X, Y, Z) => {
    const sd = X < 0 ? -1 : 1, ax = X * sd;
    if (Y < 1.03 && ax < .27) { const k = sd > 0 ? 4 : 0; let y = Y, q = Z; if (y < .55) { const u = y - .55, v = q - .14; y = .55 + u * LG[k + 2] - v * LG[k + 3]; q = .14 + v * LG[k + 2] + u * LG[k + 3]; } const u = y - 1, v = q + .12; WO[0] = X; WO[1] = 1 + u * LG[k] + v * LG[k + 1]; WO[2] = -.12 + v * LG[k] - u * LG[k + 1]; return WO; }
    if (ax > .235 && Y < 1.72) { const k = 1.72 - Y, g = Math.sin(w + (sd > 0 ? 0 : Math.PI)); WO[0] = X - sd * r * k * .12 + sway; WO[1] = Y + r * k * 1.05; WO[2] = Z + r * k * .72 + k * .5 * a * g + (Y < 1.1 ? (1.1 - Y) * .35 * a * (1 + g) : 0); return WO; }
    WO[0] = X + sway * (Y - 1); WO[1] = Y + Math.sin(now * 1.6) * .008 * (Y - .9); WO[2] = Z; return WO; } });
  E.draw(o.open ? F.hausO : F.hausH, { x: x + (Math.sin(ry) * .4 + Math.cos(ry) * sway + (o.hx || 0)) * s, y: y0 + 1.96 * s, z: z + (Math.cos(ry) * .4 - Math.sin(ry) * sway) * s, ry: ry + (o.hy || 0), s, lamp: l, tanpaBayang: tb, warp: pitchHead(o.hp ?? .1, o.tilt ?? Math.sin(now * .9) * .22) });
}
/* debu lembap, tetesan air jatuh, gelembung napas, serta endapan lumpur saat menyelam */
const DB = Array.from({ length: 44 }, () => [R(0, 3.2), R(.25, 2.2), R(0, 3.2), R(.12, .52)]);
const DR = Array.from({ length: 14 }, () => ({ ox: R(-2.8, 2.8), oz: R(-2.8, 2.8), y: R(.2, 2.2), vy: R(1.6, 2.8), wait: R(0, 2.4) }));
const SILT = Array.from({ length: 36 }, () => [R(0, 3.4), R(-.4, 1.8), R(0, 3.4), R(.15, .45)]);
const BB = Array.from({ length: 10 }, () => [R(-.35, .35), R(0, 1), R(.45, 1.35), R(.32, .65), R(.5, 1.15)]);
function dust() {
  if (G.und) {
    const b = basis();
    for (const q of BB) {
      const y = ((q[1] + now * q[3]) % 1.2) - .5;
      const p = vm(b, q[0] + Math.sin(now * 3.2 + q[2] * 4) * .04, y, q[2]);
      E.draw(M.bubble, { ...p, s: q[4], tanpaBayang: true });
    }
    if (E.quality.tier >= 1) {
      for (const s of SILT) {
        const f = (v, p) => p - 1.7 + ((v - p) % 3.4 + 3.4) % 3.4;
        E.dot(f(s[0] + Math.sin(now * s[3] + s[2]) * .28, P.x), G.fy + .7 + Math.sin(now * s[3] * .8 + s[0]) * .65 + s[1] * .35, f(s[2] + now * .08, P.z), 0xff8ea480, 26, 70);
      }
    }
    return;
  }
  if (E.quality.tier < 1) return;
  const on = flameOn() && G.hal.lamp <= 0;
  /* tetesan air jatuh dari langit-langit gua/lorong basah */
  const ceilY = W ? W.H : 2.3, wetFreq = G.l === 2 || G.l === 4 ? 1 : .55;
  for (let i = 0; i < DR.length; i++) {
    const d = DR[i];
    if (d.wait > 0) { d.wait -= dt * wetFreq; continue; }
    d.y -= d.vy * dt;
    if (d.y < .05) { d.y = ceilY - .08; d.ox = R(-2.8, 2.8); d.oz = R(-2.8, 2.8); d.vy = R(1.8, 3.1); d.wait = R(.4, 2.6); continue; }
    if (on || W && W.pool) E.dot(P.x + d.ox, d.y, P.z + d.oz, W && W.pool ? 0xffe8e2b0 : 0xffb8d4e8, W && W.pool ? 34 : 6, on ? 210 : 80);
  }
  if (!on) return;
  for (const d of DB) {
    const f = (v, p) => p - 1.6 + ((v - p) % 3.2 + 3.2) % 3.2;
    E.dot(f(d[0] + Math.sin(now * d[3]) * .32, P.x), d[1] + Math.sin(now * d[3] * .7 + d[0]) * .22, f(d[2] + now * .05, P.z), 0xffa8c6d8, 0, 162);
  }
}
/* sumber cahaya titik berwarna dinamis (hingga 4 slot untuk WebGL2 sinar.js & pantulan CPU) */
function buildPtLights(kind, top) {
  const out = [], c = E.cam, b = basis();
  if (kind === 'explore') {
    const on = flameOn() && G.hal.lamp <= 0;
    if (on) {
      const ox = lanternOx() * 1.65;
      let lx = c.x + b.r[0] * ox + b.f[0] * .34, lz = c.z + b.r[2] * ox + b.f[2] * .34;
      if (W && (W.solid(...W.cell(lx, lz)) || !W.los(c.x, c.z, lx, lz))) { lx = c.x + b.f[0] * .16; lz = c.z + b.f[2] * .16; }
      const oilF = clamp(G.oil / 100, 0, 1);
      const k = clamp(.3 + oilF * .85, .3, 1.15) * G.fk * (1 - G.q * .22);
      const rad = lerp(2.7, 5.8, oilF) * (.94 + G.fk * .06);
      out.push([lx, c.y - .26, lz, 1.32 * k, .66 * k, .22 * k, rad, 0]);
    }
    if (W) {
      if (W.pool && W.P && W.P.length) {
        const mid = W.P[Math.floor(W.P.length / 2)], p = .92 + Math.sin(now * 1.7) * .08;
        out.push([mid[0], .72 + Math.sin(now * 1.4) * .07, mid[1], .16 * p, .96 * p, 1.08 * p, 11.2, .15]);
      }
      if (G.l === 3 && W.A) {
        const em = (.45 + G.alt * .24) * (.91 + Math.sin(now * 2.1) * .09);
        out.push([W.A.x, 1.05, W.A.z, 1.18 * em, .30 * em, .08 * em, 6.2 + G.alt * 1.1, .09]);
      }
      if (G.l === 1 && W.S) {
        out.push([W.S.x, W.H + 1.35, W.S.z, .46, .64, .78, 7.2, .16]);
      }
      if (out.length < 4 && W.torch && W.torch.length) {
        const lit = W.torch.filter(o => o.lit > 0).sort((a, q) => dist(a.fx, a.fz, c.x, c.z) - dist(q.fx, q.fz, c.x, c.z));
        for (const o of lit) {
          if (out.length >= 4) break;
          const tf = o.lit < 10 ? .62 + Math.sin(now * 6 + o.x) * .15 : .94 + Math.sin(now * 4.7 + o.x) * .06;
          out.push([o.fx, 1.72, o.fz, 1.32 * tf, .60 * tf, .18 * tf, 7.8, .06]);
        }
      }
    }
    return out;
  }
  /* sumur vertikal (turun, memanjat, menu): lentera + cahaya langit samar dari mulut sumur */
  const fk = G ? (G.fk || 1) : 1;
  out.push([c.x + b.r[0] * .24 + b.f[0] * .34, c.y - .26, c.z + b.r[2] * .24 + b.f[2] * .34, 1.16 * fk, .58 * fk, .22 * fk, 5.2, 0]);
  const topY = top || 26, skyY = Math.min(topY, c.y + 8.5), sk = clamp(1.38 - (topY - c.y) / 28, .34, 1.35);
  out.push([0, skyY, 0, .62 * sk, .80 * sk, .96 * sk, 14.8, .18]);
  return out;
}
/* kanvas depan #vm: lentera minyak kuningan berayun (kanan bawah), gulungan tali rami (kiri bawah), & atmosfer bawah tanah */
const VM = {
  cv: null, g: null, sx: 0, sy: 0, vx: 0, vy: 0, ang: 0, vang: 0,
  rx: 0, ry: 0, rvx: 0, rvy: 0, lyaw: 0, lpitch: 0, cool: 0,
  drips: Array.from({ length: 6 }, () => ({ x: R(.06, .94), y: R(-.4, 1), v: R(.55, 1.05), l: R(6, 13), w: R(0, 3.5) })),
  motes: Array.from({ length: 16 }, () => ({ x: R(.42, .98), y: R(.26, .95), r: R(.7, 1.6), s: R(.25, .65), ph: R(0, 6.28) })),
  silts: Array.from({ length: 22 }, () => ({ x: R(.03, .97), y: R(.05, .95), r: R(.7, 1.8), vx: R(-.035, .035), vy: R(-.02, .025), ph: R(0, 6.28) }))
};
function drawVM(kind) {
  if (!VM.cv) { VM.cv = $('#vm'); VM.g = VM.cv && VM.cv.getContext('2d'); }
  const cv = VM.cv, g = VM.g;
  if (!cv || !g || mode !== 'play' || !G || G.dead) { vmShow(false); return; }
  vmShow(true);
  const tegak = document.body.classList.contains('tegak');
  const cw = tegak ? 300 : 384, ch = tegak ? 216 : 216;
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  g.clearRect(0, 0, cw, ch);

  /* pegas inersia orde-2 (Loop 5): lentera kuningan & gulungan tali bereaksi ke kecepatan menoleh, figure-8 langkah/panjat, & napas */
  const shK = opt.shake ? 1 : 0, softK = opt.soft ? .5 : 1;
  const dyaw = wrap(P.yaw - VM.lyaw), dpitch = P.pitch - VM.lpitch;
  VM.lyaw = P.yaw; VM.lpitch = P.pitch;
  const yawRate = clamp(dyaw / Math.max(dt, .008), -9, 9);
  const pitchRate = clamp(dpitch / Math.max(dt, .008), -7, 7);
  const mvNorm = clamp((G.mv || 0) / 2.2, 0, 1.45);
  const figX = kind === 'climb'
    ? Math.sin(CAM_FX.climbPh) * 3.8 * shK
    : Math.sin(G.bob * 2.1) * (4.4 + (G.running ? 2.4 : 0)) * Math.min(1.2, mvNorm) * shK;
  const figY = kind === 'climb'
    ? Math.cos(CAM_FX.climbPh * 2) * 3.6 * shK
    : Math.sin(G.bob * 4.2) * (2.9 + (G.running ? 2.1 : 0)) * Math.min(1.2, mvNorm) * shK;
  const breathX = shK * Math.sin(now * 1.35) * 1.1;
  const breathY = shK * Math.cos(now * 2.7) * 1.35;
  const targetX = clamp(-yawRate * 2.4, -15, 15) * shK + figX + breathX;
  const targetY = clamp(pitchRate * 2.2, -10, 10) * shK + figY + breathY + (G.q || 0) * 8;
  const targetA = clamp(-yawRate * .034 - (CAM_FX.vRight || 0) * .018, -.2, .2) * shK + Math.sin(G.bob * 2.1) * .045 * Math.min(1.2, mvNorm) * shK;
  const kL = 138, cL = 15.8;
  VM.vx += ((targetX - VM.sx) * kL - VM.vx * cL) * dt;
  VM.vy += ((targetY - VM.sy) * kL - VM.vy * cL) * dt;
  VM.vang += ((targetA - VM.ang) * 105 - VM.vang * 11.2) * dt;
  VM.sx = clamp(VM.sx + VM.vx * dt, -20, 20);
  VM.sy = clamp(VM.sy + VM.vy * dt, -16, 18);
  VM.ang = clamp(VM.ang + VM.vang * dt, -.28, .28);
  /* pegas terpisah untuk gulungan tali rami di tangan kiri */
  const rTargX = clamp(yawRate * 1.6, -10, 10) * shK - figX * .55;
  const rTargY = clamp(pitchRate * 1.4, -8, 8) * shK + (kind === 'climb' ? Math.sin(CAM_FX.climbPh) * 5.5 * shK : figY * .55) + Math.max(0, G.tk || 0) * 9;
  VM.rvx += ((rTargX - VM.rx) * 155 - VM.rvx * 17.5) * dt;
  VM.rvy += ((rTargY - VM.ry) * 155 - VM.rvy * 17.5) * dt;
  VM.rx = clamp(VM.rx + VM.rvx * dt, -16, 16);
  VM.ry = clamp(VM.ry + VM.rvy * dt, -16, 20);
  if (VM.cool > 0) VM.cool = Math.max(0, VM.cool - dt);

  const on = kind === 'explore' ? (flameOn() && G.hal.lamp <= 0) : true;
  const oilF = kind === 'explore' ? clamp(G.oil / 100, 0, 1) : .78;
  const fk = G.fk || 1;
  const stress = kind === 'explore' ? clamp((G.tens || 0) + (G.star ? .55 : 0) + (G.san < 45 ? (45 - G.san) / 90 : 0), 0, 1.2) : (kind === 'climb' && G.climb ? clamp(1 - (G.climb.y - G.climb.h) / 10, 0, 1) : 0);
  const tremX = shK * softK * stress * (Math.sin(now * 27) * 1.1 + Math.cos(now * 19) * .7);
  const tremY = shK * softK * stress * (Math.cos(now * 23) * 1.0);

  /* --- 1. atmosfer bawah tanah: endapan air saat menyelam / debu lembap & tetesan air --- */
  if (kind === 'explore' && G.und) {
    for (const s of VM.silts) {
      s.x = (s.x + (s.vx - dyaw * .18) * dt + 1) % 1;
      s.y = (s.y + (s.vy + Math.sin(now * .9 + s.ph) * .01) * dt + 1) % 1;
      const a = .14 + .12 * (.5 + .5 * Math.sin(now * 1.4 + s.ph));
      g.fillStyle = `rgba(148,204,192,${a.toFixed(3)})`;
      g.fillRect((s.x * cw) | 0, (s.y * ch) | 0, Math.ceil(s.r), Math.ceil(s.r));
    }
  } else {
    /* tetesan air jatuh sesekali di pinggir pandang */
    const dripRate = kind === 'explore' ? (G.l === 2 || G.l === 4 ? 1 : .45) : .65;
    for (const d of VM.drips) {
      if (d.w > 0) { d.w -= dt * dripRate; continue; }
      d.y += d.v * dt;
      if (d.y > 1.08) { d.y = -.06; d.x = R(.05, .95); d.v = R(.65, 1.15); d.l = R(5, 11); d.w = R(.9, 3.8); continue; }
      const px = (d.x * cw) | 0, py = (d.y * ch) | 0;
      const nearL = on && d.x > .48 ? .26 : .11;
      g.fillStyle = W && W.pool ? `rgba(162,226,232,${(nearL * 1.1).toFixed(3)})` : `rgba(225,212,188,${nearL.toFixed(3)})`;
      g.fillRect(px, py, 1, d.l | 0);
    }
    /* kabut debu lembap samar dalam pendar lentera */
    if (on) {
      const mRad = lerp(42, 92, oilF) * fk;
      const lx0 = cw * .83 + VM.sx, ly0 = ch * .74 + VM.sy;
      const halo = g.createRadialGradient(lx0, ly0, 4, lx0, ly0, mRad);
      halo.addColorStop(0, `rgba(246,162,64,${(.14 * (.45 + .55 * oilF) * fk).toFixed(3)})`);
      halo.addColorStop(.55, `rgba(218,120,38,${(.05 * (.45 + .55 * oilF) * fk).toFixed(3)})`);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = halo;
      g.fillRect(lx0 - mRad, ly0 - mRad, mRad * 2, mRad * 2);
      for (const m of VM.motes) {
        m.x = .4 + ((m.x - .4 - dyaw * .12 + Math.sin(now * m.s + m.ph) * .012 * dt + .6) % .6);
        m.y = .22 + ((m.y - .22 - m.s * .022 * dt + .76) % .76);
        const mx = m.x * cw, my = m.y * ch, dd = Math.hypot(mx - lx0, my - ly0);
        if (dd < mRad * 1.15) {
          const al = clamp(1 - dd / (mRad * 1.15), 0, 1) * (.18 + .1 * Math.sin(now * 1.8 + m.ph)) * (.45 + .55 * oilF);
          g.fillStyle = `rgba(255,218,154,${al.toFixed(3)})`;
          g.fillRect(mx | 0, my | 0, Math.ceil(m.r), Math.ceil(m.r));
        }
      }
    }
  }

  /* --- 2. gulungan tali rami di kiri bawah (hadir bila tali dibawa/dipegang/memanjat) --- */
  const showRope = kind === 'climb' || kind === 'shaft' || !(G.mut && G.mut.tanpaTali);
  if (showRope) {
    const qv = kind === 'climb' ? .85 : kind === 'shaft' ? .28 : Math.max(G.q || 0, Math.min(1, (G.tk || 0) * 1.4));
    const rsh = shK * softK * (G.sh || 0) * (qv > .15 ? 2.6 : .5);
    const rx0 = cw * .115 + VM.rx + Math.sin(now * 34) * rsh;
    const ry0 = ch * (1.03 - qv * .22) + VM.ry + Math.cos(now * 29) * rsh;
    const ropeLit = on ? 1 : .34;
    const rc1 = `rgb(${(156 * ropeLit) | 0},${(126 * ropeLit) | 0},${(78 * ropeLit) | 0})`;
    const rc2 = `rgb(${(92 * ropeLit) | 0},${(70 * ropeLit) | 0},${(40 * ropeLit) | 0})`;
    const rc3 = `rgb(${(198 * ropeLit) | 0},${(166 * ropeLit) | 0},${(108 * ropeLit) | 0})`;
    g.save();
    g.translate(rx0, ry0);
    /* tali menegang ke atas saat dipegang atau memanjat */
    if (qv > .08) {
      g.strokeStyle = rc2; g.lineWidth = 6.5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(4, 16); g.quadraticCurveTo(10, -24, 22 + Math.sin(now * 22) * rsh * .6, -86 * qv); g.stroke();
      g.strokeStyle = rc1; g.lineWidth = 4.2;
      g.beginPath(); g.moveTo(4, 16); g.quadraticCurveTo(10, -24, 22 + Math.sin(now * 22) * rsh * .6, -86 * qv); g.stroke();
      g.strokeStyle = rc3; g.lineWidth = 1.1; g.setLineDash([3, 4]);
      g.beginPath(); g.moveTo(5, 14); g.quadraticCurveTo(11, -24, 23 + Math.sin(now * 22) * rsh * .6, -86 * qv); g.stroke();
      g.setLineDash([]);
    }
    /* gulungan tali rami di pangkal kiri bawah */
    for (let i = 0; i < 3; i++) {
      g.strokeStyle = rc2; g.lineWidth = 5.6;
      g.beginPath(); g.ellipse(-2 + i * 2, 4 + i * 4.5, 22 - i * 2, 7.5, -.16, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = i === 0 ? rc3 : rc1; g.lineWidth = 3.2;
      g.beginPath(); g.ellipse(-2 + i * 2, 3.5 + i * 4.5, 22 - i * 2, 7.5, -.16, 0, Math.PI * 2); g.stroke();
    }
    /* kepalan tangan kiri yang menggenggam tali saat ditahan */
    if (qv > .15) {
      const skin = `rgb(${(136 * ropeLit + 20) | 0},${(98 * ropeLit + 14) | 0},${(68 * ropeLit + 10) | 0})`;
      const sleeve = `rgb(${(46 * ropeLit + 10) | 0},${(40 * ropeLit + 10) | 0},${(34 * ropeLit + 9) | 0})`;
      g.fillStyle = sleeve;
      g.beginPath(); g.moveTo(-28, 36); g.lineTo(-4, -2); g.lineTo(14, 6); g.lineTo(-4, 42); g.closePath(); g.fill();
      g.fillStyle = skin;
      g.beginPath(); g.ellipse(6, -6, 9, 7, -.3, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(20,12,8,.55)'; g.lineWidth = 1;
      for (let f = -1; f <= 1; f++) { g.beginPath(); g.moveTo(2, -9 + f * 3.5); g.lineTo(13, -7 + f * 3.5); g.stroke(); }
    }
    g.restore();
  }

  /* --- 3. lentera minyak kuningan berayun di kanan bawah --- */
  const showLantern = kind !== 'explore' || G.on || G.gut > 0 || VM.cool > 0 || !G.und;
  if (showLantern) {
    const drop = kind === 'climb' ? 32 : (!on ? 14 : 0);
    const lx = cw * .845 + VM.sx + tremX;
    const ly = ch * .82 + VM.sy + tremY + drop;
    const tilt = clamp(VM.ang - VM.vx * .0024, -.26, .26);
    const litK = on ? (.55 + .45 * oilF) * fk : .22;
    const brassD = `rgb(${(72 * litK + 18) | 0},${(52 * litK + 14) | 0},${(24 * litK + 8) | 0})`;
    const brassM = `rgb(${(148 * litK + 22) | 0},${(112 * litK + 16) | 0},${(46 * litK + 10) | 0})`;
    const brassH = `rgb(${(222 * litK + 20) | 0},${(182 * litK + 16) | 0},${(92 * litK + 12) | 0})`;
    const slvC = `rgb(${(42 * litK + 12) | 0},${(36 * litK + 10) | 0},${(30 * litK + 9) | 0})`;
    const hndC = `rgb(${(132 * litK + 22) | 0},${(96 * litK + 16) | 0},${(68 * litK + 12) | 0})`;

    g.save();
    g.translate(lx, ly);
    g.rotate(tilt);

    /* lengan baju & jari kanan memegang cincin gantung lentera */
    g.fillStyle = slvC;
    g.beginPath(); g.moveTo(56, 36); g.lineTo(14, -46); g.lineTo(28, -50); g.lineTo(74, 24); g.closePath(); g.fill();
    /* cincin gantungan besi */
    g.strokeStyle = brassD; g.lineWidth = 2.4;
    g.beginPath(); g.arc(0, -40, 12, Math.PI * .92, Math.PI * 2.08); g.stroke();
    g.fillStyle = hndC;
    g.beginPath(); g.ellipse(6, -50, 9.5, 5.5, .25, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(18,10,6,.5)'; g.lineWidth = 1;
    for (let f = -1; f <= 1; f++) { g.beginPath(); g.moveTo(1 + f * 3.2, -53); g.lineTo(2 + f * 3.2, -46); g.stroke(); }

    /* badan kaca lentera */
    g.fillStyle = on ? `rgba(255,186,92,${(.16 * (.4 + .6 * oilF) * fk).toFixed(3)})` : 'rgba(22,26,28,0.45)';
    g.beginPath(); g.moveTo(-15, -26); g.quadraticCurveTo(-18, -8, -15, 10); g.lineTo(15, 10); g.quadraticCurveTo(18, -8, 15, -26); g.closePath(); g.fill();
    /* jelaga tipis di puncak kaca */
    const soot = g.createLinearGradient(0, -26, 0, -14);
    soot.addColorStop(0, 'rgba(12,8,5,0.62)'); soot.addColorStop(1, 'rgba(12,8,5,0)');
    g.fillStyle = soot; g.fillRect(-15, -26, 30, 12);

    /* sumbu & nyala api lentera (mengecil alami saat minyak menipis, padam saat F) */
    g.fillStyle = brassD; g.fillRect(-4, 5, 8, 6);
    if (on) {
      const fH = lerp(6.5, 17.5, oilF) * fk;
      const fW = lerp(3.4, 6.2, oilF) * (.94 + .06 * fk);
      const lean = clamp(-VM.vx * .045 - VM.ang * 10 + Math.sin(now * 4.8) * .9, -3.8, 3.8);
      const ig = g.createRadialGradient(lean * .3, 4 - fH * .45, 1, lean * .3, 4 - fH * .45, fH * 1.45);
      ig.addColorStop(0, 'rgba(255,228,150,0.72)');
      ig.addColorStop(.5, 'rgba(242,134,36,0.34)');
      ig.addColorStop(1, 'rgba(242,110,20,0)');
      g.fillStyle = ig;
      g.beginPath(); g.arc(lean * .3, 4 - fH * .45, fH * 1.45, 0, Math.PI * 2); g.fill();
      /* lidah api luar jingga */
      g.fillStyle = '#d96418';
      g.beginPath(); g.moveTo(lean, 5 - fH); g.quadraticCurveTo(fW + lean * .3, 5 - fH * .32, fW * .65, 5); g.quadraticCurveTo(0, 7.5, -fW * .65, 5); g.quadraticCurveTo(-fW + lean * .3, 5 - fH * .32, lean, 5 - fH); g.fill();
      /* inti emas */
      g.fillStyle = '#f8ba44';
      g.beginPath(); g.moveTo(lean * .7, 5 - fH * .76); g.quadraticCurveTo(fW * .65, 5 - fH * .28, fW * .42, 5); g.quadraticCurveTo(0, 6.6, -fW * .42, 5); g.quadraticCurveTo(-fW * .65, 5 - fH * .28, lean * .7, 5 - fH * .76); g.fill();
      /* jantung putih hangat */
      g.fillStyle = '#fff5cf';
      g.beginPath(); g.ellipse(lean * .35, 3 - fH * .18, fW * .24, fH * .26, 0, 0, Math.PI * 2); g.fill();
    } else if (VM.cool > 0) {
      /* bara merah meredup sesaat setelah dimatikan */
      const ea = clamp(VM.cool / 1.25, 0, 1);
      g.fillStyle = `rgba(225,84,26,${ea.toFixed(3)})`;
      g.beginPath(); g.arc(0, 4.5, 1.8, 0, Math.PI * 2); g.fill();
      g.strokeStyle = `rgba(175,170,160,${(ea * .28).toFixed(3)})`; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(0, 3); g.quadraticCurveTo(Math.sin(now * 3) * 3, -6, Math.cos(now * 2.3) * 4, -15); g.stroke();
    }

    /* kilau tipis dinding kaca */
    g.strokeStyle = on ? 'rgba(255,240,205,0.34)' : 'rgba(170,188,196,0.16)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-11, -22); g.quadraticCurveTo(-13, -8, -11, 7); g.stroke();

    /* empat jeruji pengaman kuningan */
    g.strokeStyle = brassM; g.lineWidth = 1.4;
    for (const rx of [-15, -6, 6, 15]) { g.beginPath(); g.moveTo(rx * .94, -26); g.lineTo(rx, 11); g.stroke(); }

    /* tudung kuningan atas & ventilasi */
    g.fillStyle = brassD;
    g.beginPath(); g.moveTo(-18, -25); g.lineTo(-10, -34); g.lineTo(10, -34); g.lineTo(18, -25); g.closePath(); g.fill();
    g.fillStyle = brassM; g.fillRect(-19, -27, 38, 3.5);
    g.fillStyle = brassH; g.fillRect(-16, -26.5, 12, 1.2);
    g.fillStyle = brassM; g.fillRect(-7, -38, 14, 4.5);

    /* tangki minyak kuningan bawah */
    g.fillStyle = brassM;
    g.beginPath(); g.moveTo(-18, 10); g.lineTo(18, 10); g.lineTo(22, 24); g.lineTo(-22, 24); g.closePath(); g.fill();
    g.fillStyle = brassD; g.fillRect(-23, 22, 46, 8);
    g.fillStyle = brassH; g.fillRect(-16, 11.5, 14, 1.8);
    g.restore();
  }
}
/* cahaya datang dari lentera di tangan kanan, bukan dari mata */
const LO = [.42, -.3, .3], L0 = [0, 0, 0];
function view() {
  const c = E.cam, k = G.san < 60 ? (60 - G.san) / 60 : 0, b = opt.shake ? 1 : 0, softK = opt.soft ? .45 : 1;
  /* Loop 6: pegas bobot langkah, banking miring ±1.1°, dan FOV dinamis lari/menyelam/tegang */
  CAM_FX.vStep += ((-CAM_FX.stepDip) * 165 - CAM_FX.vStep * 19) * dt;
  CAM_FX.stepDip = clamp(CAM_FX.stepDip + CAM_FX.vStep * dt, -.05, .04);
  const strafeTarget = clamp(-(CAM_FX.vRight || 0) / 2.35, -1, 1) * .0192;
  const buoyRoll = G.und ? Math.sin(now * 1.15) * .015 : 0;
  CAM_FX.roll += ((strafeTarget + buoyRoll) - CAM_FX.roll) * Math.min(1, dt * 8.5);
  const bb = Math.sin(G.bob * 4) * .022 * b + CAM_FX.stepDip * b;
  c.x = P.x; c.z = P.z; c.y = 1.6 + G.fy + bb + (G.wet > .05 ? Math.sin(now * 1.7) * .011 * b : 0) + Math.sin(now * 1.35) * .004 * b;
  c.yaw = P.yaw + Math.sin(now * .7) * .03 * k * b * softK;
  c.pitch = P.pitch + Math.sin(now * .9) * .02 * k * b * softK - Math.max(0, G.tk) * .022 * b + CAM_FX.stepDip * .22 * b;
  c.lo = flameOn() ? LO : L0;
  c.roll = (CAM_FX.roll + Math.sin(now * .53) * .045 * k * softK + (G.star ? Math.sin(now * 15) * .005 * softK : 0)) * b;
  const targetFov = 72 + (G.running ? 3.8 : 0) + (G.und ? -6.5 : 0) - (G.tens || 0) * 2.4 * softK + Math.sin(now * 1.15) * (.55 + (G.tens || 0) * .75) * b * softK + Math.sin(now * .8) * 5.8 * k * b * softK;
  CAM_FX.fov += (targetFov - CAM_FX.fov) * Math.min(1, dt * 6.5);
  setFovSmart(CAM_FX.fov);
  if (G.dead) deadCam();
  E.begin(); const X = c.x, Z = c.z;
  for (const m of W.chunks) if (Math.hypot(m.c[0] - X, m.c[2] - Z) - m.r < 19) E.draw(m);
  const la = (x, z) => W.lampAt(x, z), nr = (o, r = 15) => dist(o.x, o.z, X, Z) < r;
  W.lv += (lvT() - W.lv) * Math.min(1, dt * .5);
  const wv = (x, y, z) => [x, Math.sin(x * 2 + now * 1.6) * .018 + Math.sin(z * 2.7 + now * 1.1) * .018, z];
  if (W.water && W.lv > .02) E.draw(W.water, { y: W.lv, lamp: 5, warp: wv, tanpaBayang: true });
  else if (W.deep && W.lv > -1.4) E.draw(W.deep, { y: W.lv, lamp: 5, warp: wv, tanpaBayang: true });
  if (W.pool) E.draw(W.pool, { y: .02, lamp: 42, warp: wv, tanpaBayang: true });
  for (const a of W.arr) if (nr(a, 11) && W.at(a.i, a.j) !== 'w') { let r = a.ry; if (G.san < 45 && G.q < .5 && World.hash(a.i, a.j, G.l) < .55) r += World.hash(a.j, a.i) < .5 ? Math.PI : Math.PI / 2; E.draw(M.arrow, { x: a.x, y: .065, z: a.z, ry: r, lamp: la(a.x, a.z), tanpaBayang: true }); }
  const mesh = { o: M.can, k: M.match, n: M.paper, c: M.crow, K: M.kendi, R: M.ring };
  for (const o of W.items) if (nr(o)) {
    if (o.k === 'v') { E.draw(M.valve, { x: o.x, z: o.z, ry: o.ry, lamp: la(o.x, o.z) }); const s = Math.sin(o.ry), q = Math.cos(o.ry), t = o.a; E.draw(M.wheel, { x: o.x + s * .14, y: .98, z: o.z + q * .14, ry: o.ry, lamp: la(o.x, o.z), warp: (x, y, z) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t), z] }); }
    else E.draw(mesh[o.k], { x: o.x, y: o.y + .03, z: o.z, ry: o.ry || 0, lamp: la(o.x, o.z) + 8, tanpaBayang: o.k === 'n' || o.k === 'R' });
  }
  /* halusinasi benda dan sosok TIDAK memiliki bayangan — sejalan dengan catatan Bapak */
  for (const o of G.hal.items) E.draw(mesh[o.k], { x: o.x, y: .03, z: o.z, ry: 1, lamp: 8, tanpaBayang: true });
  for (const o of W.torch) if (nr(o, 19)) { E.draw(M.torch, { x: o.x, z: o.z, ry: o.ry, lamp: la(o.fx, o.fz) }); if (o.lit > 0) { const s = (o.lit < 10 ? .65 + Math.sin(now * 6 + o.x) * .2 : 1) * (1 + Math.sin(now * 9 + o.x) * .06); E.draw(M.flame, { x: o.fx, y: 1.64, z: o.fz, ry: -c.yaw, s, tanpaBayang: true, warp: (x, y, z) => [x + Math.sin(now * 8 + y * 8) * .09 * y, y, z] }); } }
  if (W.E && nr(W.E)) { const e = W.E; E.draw(M.hole, { x: e.x, z: e.z, lamp: la(e.x, e.z), tanpaBayang: true }); if (G.l === 1) E.draw(M.planks, { x: e.x, z: e.z, lamp: la(e.x, e.z) }); if (G.l === 3) E.draw(M.lid, { x: e.x + (G.alt >= 3 ? 1.05 : 0), z: e.z, lamp: la(e.x, e.z) }); }
  if (W.D && nr(W.D, 19)) { G.dg = (G.dg || 0) + ((W.open.D ? 2 : 0) - (G.dg || 0)) * Math.min(1, dt * .8); if (G.dg < 1.95) E.draw(M.grate, { x: W.D.x, y: G.dg, z: W.D.z, lamp: 4 }); }
  if (W.A) for (let i = 0; i < G.alt; i++) E.draw(M.kendi, { x: W.A.x + (i - 1) * .55, y: .63, z: W.A.z, lamp: la(W.A.x, W.A.z + 1) + 6 });
  if (W.father && nr(W.father)) E.draw(M.father, { x: W.father.x, z: W.father.z, ry: W.father.ry, lamp: 16 });
  if (W.Y && !G.ring) { const Y = W.Y, a = Math.atan2(W.P[4][0] - Y.x, W.P[4][1] - Y.z), d = dist(Y.x, Y.z, P.x, P.z), t = G.say4 > 1 ? wrap(Math.atan2(P.x - Y.x, P.z - Y.z) - a) : 0, X9 = G.q > .6 && d < 6; E.draw(F.bapakD, { x: Y.x, z: Y.z, ry: a, lamp: 46 }); G.yh = (G.yh || 0) + (t - (G.yh || 0)) * Math.min(1, dt * 1.1); E.draw(X9 ? F.bapakX : F.bapakH, { x: Y.x + Math.sin(a) * .03, y: 1.16, z: Y.z + Math.cos(a) * .03, ry: a + G.yh, lamp: 46, warp: pitchHead(.12, X9 ? .4 : 0) }); }
  const m = G.mon; if (m.on && nr(m, 18) && !G.dead) shadow(m.x, m.z);
  if (m.on && nr(m, 18) && !G.dead) drawHaus(m.x, m.z, m.ry, { y: W.fl(m.x, m.z), w: m.h * 3.4, a: m.st === 'buru' ? .5 : .3, open: m.st === 'buru' || m.st === 'obor' || m.st === 'endus', reach: m.st === 'buru' ? .5 : 0, lamp: la(m.x, m.z) + 2, hp: m.st === 'endus' ? .3 : m.st === 'buru' && m.ro > 0 ? -.5 : .08 });
  const h = G.hal.fig; if (h) { const a = Math.atan2(P.x - h.x, P.z - h.z); if (h.k === 'haus') drawHaus(h.x, h.z, a, { lamp: 3, w: now, tanpaBayang: true }); else E.draw(F.ibu, { x: h.x, z: h.z, ry: a + Math.PI, lamp: 4, tanpaBayang: true }); }
  if (G.gl) { const g = G.gl; drawHaus(g.x, g.z, g.s > .7 ? Math.atan2(g.n[0] * C - g.x, g.n[1] * C - g.z) : Math.atan2(P.x - g.x, P.z - g.z), { w: g.s * 9, lamp: 5 }); }
  if (G.bb && !G.dead) { const b = G.bb, k = clamp(b.det, 0, 1); for (const p of b.pr) if (nr(p, 12)) E.draw(M.foot, { x: p.x, z: p.z, ry: p.ry, lamp: 3, tanpaBayang: true }); shadow(b.x, b.z, .8); E.draw(F.bapak, { x: b.x, z: b.z, ry: Math.PI, lamp: 14 }); E.draw(F.bapakH, { x: b.x + (k > .4 ? Math.sin(now * 23) * .004 : 0), y: 1.64, z: b.z, ry: Math.PI + k * 1.5, lamp: 14, warp: pitchHead(.1, k * .5) }); }
  if (G.dad) { const d = G.dad, k = clamp((d.r - .15) / .7, 0, 1); E.draw(F.bapak, { x: d.x, z: d.z, ry: G.dadRy, lamp: 6, tanpaBayang: true }); E.draw(k > .5 ? F.bapakX : F.bapakH, { x: d.x, y: 1.64, z: d.z, ry: G.dadRy + Math.PI * k, lamp: 6, tanpaBayang: true, warp: pitchHead(0, k * .35) }); }
  if (G.ibu > 0) { G.ibu -= dt; E.draw(F.ibu, { x: W.A.x, z: W.A.z - 1.4, ry: Math.PI, lamp: 8, tanpaBayang: true }); if (G.ibu <= 0) { G.gut = .5; } }
  if (G.hands > 0) E.draw(F.hands, { x: P.x + Math.sin(P.yaw) * .9, y: W.lv - .5 + Math.min(.55, (2 - G.hands) * 3) * Math.min(1, G.hands * 2), z: P.z - Math.cos(P.yaw) * .9, ry: -P.yaw, lamp: 8, warp: (x, y, z) => [x + Math.sin(now * 9 + z * 5) * .04 * y, y, z] });
  /* tali yang terentang ke arah pulang */
  if (G.q > .05 && !G.dead) { let [i, j] = W.cell(P.x, P.z), px = P.x + Math.sin(P.yaw) * .1, py = .95 + G.fy, pz = P.z - Math.cos(P.yaw) * .1; for (let n = 0; n < 7; n++) { const q = W.next(W.fS, i, j); if (!q) break; const x = q[0] * C, z = q[1] * C, y = n ? .35 : .6, j1 = Math.sin(now * 38 + n) * .05 * G.sh * b, dx = x - px, dy = y + j1 - py, dz = z - pz, L = Math.hypot(dx, dz), a = Math.atan2(-dx, -dz); E.draw(M.ropeH, { x: px, y: py, z: pz, ry: a, lamp: la(x, z) + 8, tanpaBayang: true, warp: (u, v, w) => [u, v - w * dy + w * (1 + w) * .25, w * L] }); if (!n && G.fh) { const f = G.fh, t = Math.min(1.4, .72 + f.go * 1.4); E.draw(M.fistX, { x: px + dx * t, y: py + dy * t - t * (1 - t) * .25 + .01, z: pz + dz * t, ry: a, lamp: 30, s: 1.55 }); } px = x; py = y + j1; pz = z; [i, j] = q; } }
  if (G.jab) { const b0 = basis(); if (G.jab.k === 'haus') { const q = vm(b0, R(-.01, .01), 0, .52); E.draw(F.hausO, { ...q, ry: -c.yaw, lamp: 40, tanpaBayang: true, warp: pitchHead(0, .2) }); } else E.draw(F.bapakX, { ...vm(b0, R(-.01, .01), 0, .46), ry: -c.yaw, lamp: 40, tanpaBayang: true, warp: pitchHead(0, -.3) }); }
  if (G.dead) deadScene(); else { dust(); }
  const on = flameOn() && G.hal.lamp <= 0, fl = on ? (1.42 * clamp(.45 + G.oil / 30, .5, 1)) * G.fk * (1 - G.q * .28) : 0, ad = G.ad * G.ad, un = G.und || G.dead && G.dead.k === 'tenggelam', am = .018 + ad * .075;
  const tear = Math.max(G.star ? .4 : 0, k > .55 && Math.random() < .05 ? .75 : 0) * (opt.soft ? .45 : 1);
  E.resolve({
    flash: G.dead ? Math.max(fl, .6) : fl, flashRGB: [1.18, .8, .46],
    amb: un ? [.03, .09, .08] : [am * .9, am, am * 1.15],
    lampRGB: W.pool ? [.75, 1.15, 1.35] : [2.1, 1.25, .62],
    lampK: W.pool ? 1.05 : .9 + Math.sin(now * 9) * .05,
    fog: un ? [4, 16, 14] : [2, 2, 3],
    fogD: un ? .21 : G.l === 4 ? .022 : .032,
    grain: 9 + k * 14 + (G.star ? 10 : 0),
    vig: .72 + k * .28 + (un ? .14 : 0),
    gray: on ? k * .35 : .35 + k * .3,
    tint: un ? [.6, 1, .9] : null,
    tear, fade: G.dead ? deadFade() : 1,
    mx: P.mx + Math.sin(G.bob * 2) * .01 * b, my: P.my,
    under: un ? 1 : 0, time: now,
    ao: G.l === 4 ? .46 : .58,
    vol: un ? 0 : G.l === 2 ? .36 : G.l === 4 ? .34 : .26,
    ox: lanternOx(), oy: -.14,
    ptLights: buildPtLights('explore')
  });
  drawVM('explore');
}
function deadCam() {
  const q = G.dead, c = E.cam, u = q.t, s = opt.shake ? (opt.soft ? .2 : 1) : 0, k = clamp(u / .35, 0, 1), e = k * k * (3 - 2 * k);
  c.y = q.y; c.yaw = q.yaw + wrap(q.to - q.yaw) * e; c.pitch = q.pitch * (1 - e); c.roll = 0;
  if (q.k === 'haus' && u > .4) { c.yaw += Math.sin(u * 39) * .014 * s; c.roll = Math.sin(u * 27) * .035 * s; c.pitch = .1; }
  if (q.k === 'jatuh') { c.pitch = Math.max(-1.2, q.pitch - u * 2); c.y = q.y - u * u * 2.2; c.roll = u * .5 * (opt.shake ? 1 : 0); }
  if (q.k === 'tenggelam') { c.pitch = .35; c.y = q.y - Math.min(.3, u * .15); c.roll = Math.sin(u * 1.5) * .12 * (opt.shake ? 1 : 0); }
}
const deadFade = () => clamp(((G.dead.k === 'jatuh' ? 1.15 : 2.3) - G.dead.t) / .3, 0, 1);
function deadScene() {
  const q = G.dead, u = q.t, j = opt.shake ? (opt.soft ? .003 : .012) : 0, J = () => Math.sin(u * 47) * j * 2.2 * Math.exp(-Math.max(0, u - .5) * 2.6), b = basis(), k = clamp((u - .3) / .22, 0, 1);
  if (q.k === 'haus') { const d = 1.5 - k * .72, x = P.x + Math.sin(q.to) * d, z = P.z - Math.cos(q.to) * d; drawHaus(x + J(), z + J(), Math.atan2(P.x - x, P.z - z), { y: -.36 + G.fy, open: u > .3, reach: k * .9, lamp: 34, hp: .1, tilt: .18 + u * .1, a: 0, tanpaBayang: true }); }
  else if (q.k === 'gila') { if (u > .9) E.draw(F.bapakX, { ...vm(b, J(), 0, .5 - Math.min(.08, (u - .9) * .1)), ry: -E.cam.yaw, lamp: 44, tanpaBayang: true, warp: pitchHead(0, .15 + u * .12) }); }
  else if (q.k === 'tenggelam') { E.draw(F.hands, { ...vm(b, 0, -1 + k * .45, .95), ry: -E.cam.yaw, lamp: 26, tanpaBayang: true, warp: (x, y, z) => [x + Math.sin(now * 4 + z * 5) * .06 * y, y, z] }); if (u > 1.1) E.draw(F.hausH, { ...vm(b, .05, -.28 + Math.min(.2, (u - 1.1) * .4), .8), ry: -E.cam.yaw, lamp: 26, tanpaBayang: true, warp: pitchHead(-.1, .2) }); }
}
/* sumur vertikal: turun dan memanjat */
function vertical(y, top, hy, brick) {
  const c = E.cam, b = opt.shake ? 1 : 0, softK = opt.soft ? .45 : 1;
  CAM_FX.vClimb += ((-CAM_FX.climbDip) * 145 - CAM_FX.vClimb * 17) * dt;
  CAM_FX.climbDip = clamp(CAM_FX.climbDip + CAM_FX.vClimb * dt, -.06, .05);
  const climbRoll = G && G.climb ? Math.sin(CAM_FX.climbPh) * .017 * b : 0;
  c.x = 0; c.z = .12; c.y = y + 1.6 + CAM_FX.climbDip * b;
  c.yaw = P.yaw + Math.sin(now * .6) * .055 * b;
  c.pitch = P.pitch + CAM_FX.climbDip * .32 * b;
  c.roll = (Math.sin(now * .8) * .024 + climbRoll) * b; c.lo = LO;
  if (G && G.tk > 0) c.pitch -= G.tk * .05 * b;
  const climbThreat = G && G.climb && hy !== undefined ? clamp(1 - (y - hy) / 12, 0, 1) : 0;
  const targetFov = 76 - climbThreat * 3.4 * softK + Math.sin(now * 1.25) * .6 * climbThreat * b * softK;
  CAM_FX.fov += (targetFov - CAM_FX.fov) * Math.min(1, dt * 6);
  setFovSmart(CAM_FX.fov); E.begin();
  const a = Math.floor((y - 14) / 4), z = Math.floor((y + 22) / 4);
  for (let i = a; i <= z; i++) if (i * 4 < top) E.draw(i * 4 >= top - brick ? M.ringB : M.ringS, { y: i * 4, ry: i * 1.3, lamp: clamp(60 - (top - i * 4) * 4, 0, 60) });
  E.draw(M.mouth, { y: top + (top % 4 ? 4 - top % 4 : 0), tanpaBayang: true });
  if (hy === undefined) E.draw(M.bottom, { y: y - 13, tanpaBayang: true });
  for (let i = Math.floor((y - 9) / 8); i <= (y + 24) / 8; i++) E.draw(M.ropeV, { x: Math.sin(now * 30) * .012 * (G.climb && (G.climb.s > 0 || G.climb.w > 0) ? 1 : 0) + Math.max(0, G.tk || 0) * .05, y: i * 8, z: -.42, lamp: 16 });
  if (hy !== undefined) { const w = G.climb.t * 5; drawHaus(Math.sin(w * .4) * .1 - (mode === 'menu' ? .55 : 0), mode === 'menu' ? -.75 : -.1, Math.sin(w * .2) * .5, { y: hy - .4, w, a: .5, open: true, reach: 1.25, lamp: 14, hp: 1.15, tilt: Math.sin(w * .5) * .3 }); }
}
function drawShaft() {
  const s = G.sc, u = clamp(s.t / s.d, 0, 1), top = s.l === 1 ? 24 : 40;
  vertical(s.y0 * (1 - u), top, undefined, s.l === 1 ? 12 : 0);
  G.fk = 1 + Math.sin(now * 5.2) * .04;
  E.resolve({ flash: 1.15 * G.fk, flashRGB: [1.18, .8, .46], amb: [.02, .022, .026], lampRGB: [.9, 1, 1.05], fog: [2, 2, 3], fogD: .026, grain: 9, vig: .8, fade: clamp(Math.min(s.t / .8, (s.d - s.t) / .8), 0, 1), time: now, ao: .44, vol: .22, ox: .11, oy: -.14, ptLights: buildPtLights('shaft', top) });
  drawVM('shaft');
}
function drawClimb() {
  const c = G.climb, q = G.dead;
  if (q) { P.pitch = lerp(q.pitch, -1.05, clamp(q.t / .3, 0, 1)); vertical(c.y - q.t * q.t * 5, TOP + 2, c.y - q.t * q.t * 5 - .75 + (q.t > .3 ? .5 : 0), 14); }
  else vertical(c.y, TOP + 2, c.h, 14);
  E.resolve({ flash: 1.15, flashRGB: [1.18, .8, .46], amb: [.02, .022, .026], lampRGB: [.9, 1, 1.05], fog: [2, 2, 3], fogD: .026, grain: 11, vig: .8, fade: q ? clamp((1.9 - q.t) / .3, 0, 1) : clamp(c.t, 0, 1), tear: (c.y - c.h < 3 ? .4 : 0) * (opt.soft ? .45 : 1), time: now, ao: .44, vol: .24, ox: .11, oy: -.14, ptLights: buildPtLights('climb', TOP + 2) });
  drawVM('climb');
}

/* ---------- putaran ---------- */
H.frame = () => {
  if (mode === 'menu') return menuView(); if (!G) return; hudTick();
  if (G.sc) { const s = G.sc; s.t += dt; if (keys.ArrowUp) P.pitch = Math.min(1.4, P.pitch + dt); if (keys.ArrowDown) P.pitch = Math.max(-1.3, P.pitch - dt); s.r = (s.r || 0) - dt; if (s.r < 0) { s.r = 1.1; fx.rope(); } if (s.t >= s.d) { G.sc = null; enter(); return; } Snd.listen({ x: 0, y: 1.6, z: 0, yaw: P.yaw }); return drawShaft(); }
  if (G.dead) { G.dead.t += dt; if (G.dead.t > (G.dead.k === 'jatuh' ? 1.5 : 2.4)) return wake(); return G.climb ? drawClimb() : view(); }
  G.time += dt;
  if (G.climb) { climbing(); if (mode === 'play' && !G.dead && G.climb) { drawClimb(); Snd.listen({ x: 0, y: 0, z: 0, yaw: P.yaw }); } return; }
  if (G.tk > 0) G.tk -= dt * 3;
  move(); if (!G.dead) light(); if (!G.dead) sanity(); if (!G.dead) rope(); if (!G.dead) learnHabits(); if (!G.dead) haus(); if (!G.dead) { lies(); story(); onboarding(); tips(); updateRoom(); }
  if (G.dead) return view();
  syncBtns();
  const h = G.aim = aim(targets(), .82);
  if (h && h.hold && keys.KeyE) { G.hold += dt / h.hold; if (h.tick) h.tick(); if (G.hold >= 1) { G.hold = 0; prompt(''); keys.KeyE = false; h.f(); if (mode !== 'play' || !W || G.climb) return; } } else G.hold = 0;
  prompt(h ? h.t : '', G.hold);
  const m = G.mon, n = m.on ? pd() : 99, th = m.on ? m.st === 'buru' ? 1 : m.st === 'endus' ? .9 : clamp(1 - n / 9, 0, .6) : 0;
  G.tens += (th - G.tens) * Math.min(1, dt * 2);
  amb.fear.set(G.tens > .5 ? (G.tens - .4) * 1.1 : 0, .4);
  amb.breath.set(G.san < 50 ? (50 - G.san) / 60 : 0, .6);
  score.tick(dt, Math.max(G.tens, (60 - G.san) / 90));
  if (G.tens > .35 || G.san < 25) { G.hb = (G.hb || 0) - dt; if (G.hb < 0) { G.hb = 1.2 - G.tens * .65; Snd.fx.heart(.25 + G.tens * .3); const p = Math.max(G.tens, (25 - G.san) / 25); Kendali.rumble(.1 + p * .18, .24 + p * .38, 70); } }
  G.drip -= dt; if (G.quiet || Snd.hushed() || G.und) G.drip = Math.max(G.drip, 1);
  if (G.drip < 0) { G.drip = R(1.3, 5) * (G.l === 2 ? .6 : 1); fx.drip(G.l >= 2); }
  Snd.listen({ x: P.x, y: 1.6, z: P.z, yaw: P.yaw }); view();
};
function menuView() {
  const drift = opt.shake && !REDUCED_MOTION() ? 1 : 0;
  P.yaw = Math.sin(now * .13) * .22 * drift; P.pitch = -.72 + Math.sin(now * .2) * .055 * drift;
  if (!HX) { G = fresh(); Object.assign(G, { sc: null, climb: { t: 0, s: 0, w: 0 }, san: 100 }); HX = 1; }
  G.climb.t += dt * .25; const y = -2.9 + Math.sin(now * .3) * .3 * (drift ? 1 : .3);
  vertical(0, 26, y, 30);
  E.resolve({ flash: 1 + Math.sin(now * 4.5) * .03, flashRGB: [1.1, .8, .5], amb: [.03, .035, .04], lampRGB: [.9, 1, 1.05], fog: [2, 2, 3], fogD: .026, grain: 9, vig: .8, time: now, ao: .44, vol: .2, ox: .11, oy: -.14, ptLights: buildPtLights('menu', 26) });
}
H.menu = () => {
  jobs.length = 0; HX = null; Snd.under(0); Snd.setRoom('sumur', { sec: 2.1, br: .5, lev: .6 }); vmShow(false);
  for (const a in amb) amb[a].set(a === 'wind' ? .25 : a === 'drone' ? .16 : 0, .5);
  const e = store.get('ends', []), lq = store.get('lastQuit', null), dp = store.get('deepest', 0);
  const parts = [];
  if (e.length) {
    const unlocked = END_LIST.filter(([k]) => e.includes(k)).map(([, nama]) => `<b>${aman(nama)}</b>`).join(' · ');
    parts.push(`Akhir ${e.length}/4` + (unlocked ? ` · ${unlocked}` : ''));
  } else if (lq) parts.push(`Terakhir · ${lq.depth}m`);
  else if (dp >= 27) parts.push(`Terdalam · ${dp}m`);
  $('#rec').innerHTML = parts.join(' · ');
};
Art.make(); World.make(); E.init($('#cv')); E.setMask('lentera'); E.setAtt(1.25, .03);
Kendali.init({ stick: true, look(x, y) { if (mode !== 'play') return; P.yaw += x * .0024 * opt.sens; P.pitch = clamp(P.pitch - y * .0024 * opt.sens, -1.3, 1.3); P.mx = clamp(P.mx - x * .0009, -.16, .16); P.my = clamp(P.my - y * .0009, -.12, .12); }, buttons: [['Pakai', 'KeyE', { right: 16, bottom: 88 }, 1, 78], ['Lentera', 'KeyF', { right: 102, bottom: 18 }, 0, 64], ['Tali', 'KeyQ', { right: 16, bottom: 176 }, 1, 66], ['Buku', 'KeyJ', { right: 76, top: 10 }, 0, 52], ['Jeda', 'Escape', { right: 12, top: 10 }, 0, 52]], pad: { 0: 'KeyE', 2: 'KeyF', 3: 'KeyJ', 4: 'KeyQ', 5: 'KeyQ', 9: 'Escape', 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight' }, close: [] });
boot();
