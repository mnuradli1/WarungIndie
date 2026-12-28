'use strict';
const $ = s => document.querySelector(s), E = Engine, cam = E.cam, R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), pick = a => a[Math.random() * a.length | 0];
/* penyimpanan aman dengan awalan 'pr_' + cadangan memori bila localStorage diblokir */
const store = (() => {
  const mem = {};
  return {
    get(k, d) {
      const fk = 'pr_' + k;
      try { const v = localStorage.getItem(fk); if (v !== null) return JSON.parse(v); } catch (e) { }
      return fk in mem ? mem[fk] : d;
    },
    set(k, v) {
      const fk = 'pr_' + k; mem[fk] = v;
      try { if (v === null) localStorage.removeItem(fk); else localStorage.setItem(fk, JSON.stringify(v)); } catch (e) { }
    }
  };
})();
const opt = Object.assign({ vol: .8, sens: 1, bright: 1, q: 'auto', gpu: true, cap: true, soft: false, shake: true, teks: '1', hrtf: true, dif: 1, mutBoros: false, mutKetat: false, mutLiar: false }, store.get('opt', {}));
/* baca aman lintas-gim (hanya-baca) untuk catatan arsip kecil di buku warga */
function readExt(key) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch (e) { return null; }
}
function mutLabels(m = G.mut) {
  if (!m) return [];
  const a = [];
  if (m.boros) a.push('Petromaks Boros');
  if (m.ketat) a.push('Ketat (1 salah & tanpa buku 02+)');
  if (m.liar) a.push('Kebun Lebih Liar');
  return a;
}
function activeMut(jenis) {
  return jenis === 'harian' ? { boros: false, ketat: false, liar: false } : { boros: !!opt.mutBoros, ketat: !!opt.mutKetat, liar: !!opt.mutLiar };
}
const EYE = 1.98, SHIFT = [3, 3, 3, 3, 2], NUM = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima'];
/* tanda peniru dan jam mulai munculnya */
const SIGNS = [['mati', 0], ['jawab', 0], ['layang', 0], ['bayang', 1], ['wajah', 2], ['mata', 2], ['ganda', 3], ['kaki', 4]];
const WHY = { mati: 'Namanya sudah dicoret di buku.', jawab: 'Jawabannya tidak cocok dengan buku.', layang: 'Kakinya tidak menyentuh tanah.', bayang: 'Ia tidak punya bayangan.', wajah: 'Wajahnya bukan wajah di foto.', mata: 'Ia tidak pernah berkedip.', ganda: 'Orang itu sudah lewat tadi.', kaki: 'Telapak kakinya terbalik.' };
const NOTES = [['Nama yang dicoret sudah dikubur. Jangan dibukakan, siapa pun wajahnya.', 'Cocokkan nomor rumah dan pekerjaannya.', 'Lihat kakinya menapak tanah atau tidak.', 'Anak kecil tidak dicatat. Cocokkan nomor rumah orang tuanya.'], ['Yang hidup punya bayangan di tanah.'], ['Cocokkan wajah dengan foto: kacamata, kumis, rambut, kerudung.', 'Suruh tatap senter. Yang hidup pasti berkedip.'], ['Tidak ada orang yang masuk dua kali.', 'Sekarang ia juga datang dari arah kuburan. Tengok belakang.'], ['Tumit di depan berarti bukan warga kita.']];
let G = { mode: 'menu', t: 0, catatan: [] }, W, V = null, M, L, keys = {}, look = { yaw: 0, pitch: -.05, mx: 0, my: 0 }, amb = {}, hissSrc = null, locked = false, drag = false, dt = 0, capT = 0, sndT = 0, zoom = 0, zoomOn = false, inBookUnlock = false;
const vm = $('#vm'), vmg = vm && vm.getContext ? vm.getContext('2d') : null, vmLag = { x: 0, y: 0 };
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
  sx: { p: 0, v: 0 }, sy: { p: 0, v: 0 }, sr: { p: 0, v: 0 }, kick: { p: 0, v: 0 }, kickL: { p: 0, v: 0 },
  yaw0: 0, pitch0: 0, hasPrev: false, walkBlend: 0, sprintBlend: 0, breathPh: 0, prevStep: 0,
  tintR: 72, tintG: 72, tintB: 66
};
const camFeel = {
  roll: 0, turnVel: 0, fov: 72, dip: { p: 0, v: 0 },
  shock: 0, shockP: 0, shockR: 0, shockPh: 0, prevBolt: 0, prevTear: 0
};
function resetFeel() {
  vmPhys.sx.p = vmPhys.sx.v = vmPhys.sy.p = vmPhys.sy.v = vmPhys.sr.p = vmPhys.sr.v = vmPhys.kick.p = vmPhys.kick.v = vmPhys.kickL.p = vmPhys.kickL.v = 0;
  vmPhys.hasPrev = false; vmPhys.walkBlend = 0; vmPhys.sprintBlend = 0; vmPhys.prevStep = 0;
  camFeel.roll = camFeel.turnVel = camFeel.shock = camFeel.shockP = camFeel.shockR = camFeel.prevBolt = camFeel.prevTear = 0;
  camFeel.dip.p = camFeel.dip.v = 0; camFeel.fov = 72;
}
function addShock(mag, pitchKick = 0, rollKick = 0) {
  if (opt.shake === false) return;
  const k = opt.soft ? .32 : 1;
  camFeel.shock = Math.min(1, camFeel.shock + mag * k);
  camFeel.shockP = clamp(camFeel.shockP + pitchKick * k, -.045, .045);
  camFeel.shockR = clamp(camFeel.shockR + rollKick * k, -.032, .032);
}
function hideViewmodel() { if (vm && vm.style.display !== 'none') vm.style.display = 'none'; }
function setObText(txt) {
  const el = $('#ob'); if (!el) return;
  if (txt) { if (el.textContent !== txt) el.textContent = txt; el.style.opacity = 1; }
  else { el.style.opacity = 0; }
}
function finishOb() {
  if (G.ob && !G.ob.done) { G.ob.done = true; store.set('ob', true); }
  setObText('');
}
function updOnboarding() {
  if (!G.ob || G.ob.done || G.mode !== 'play' || G.jalan || G.hour > 0) { setObText(''); return; }
  const hp = Kendali.hp();
  if (V && V.st === 'tunggu') G.ob.started = true;
  if (G.ob.started) G.ob.t -= dt;
  if ((G.ob.book && G.ob.ask && G.ob.pump) || (G.ob.started && G.ob.t <= 0)) { finishOb(); return; }
  let msg = '';
  if (!G.ob.book && V && V.st === 'tunggu') msg = hp ? 'Buku · Cocokkan warga' : 'B · Buku warga';
  else if (!G.ob.ask && V && V.st === 'tunggu') msg = hp ? '1–3 · Tanya' : '1–3 · Tanya';
  else if (!G.ob.pump && (G.ob.ask || G.fuel < .93)) msg = hp ? 'Tahan Aksi · Pompa' : 'E · Pompa lampu';
  setObText(msg);
}

/* WakeLock di ponsel: layar tetap menyala saat bermain, dilepas saat jeda/menu/sembunyi */
let jagaLayar = null;
function terang() {
  if (!Kendali.hp() || !navigator.wakeLock || (jagaLayar && !jagaLayar.released)) return;
  try { navigator.wakeLock.request('screen').then(w => { jagaLayar = w; if (G.mode !== 'play' && G.mode !== 'book') gelap(); }, () => { }); } catch (e) { }
}
function gelap() {
  if (jagaLayar) { try { jagaLayar.release().catch(() => { }); } catch (e) { } jagaLayar = null; }
}

const aman = t => String(t).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));
function catatMalam(t, bunyi = false) {
  if (!t) return;
  const list = G.catatan = G.catatan || [];
  const last = list[list.length - 1];
  if (last && last.t === t) return;
  list.push({ t, s: !!bunyi });
  if (list.length > 26) list.shift();
}
function say(t, s, d) {
  if (s) return cue(t, null, null, null, d);
  if (G.mode === 'play' || G.mode === 'book') catatMalam(t, false);
  const c = $('#cap'); c.textContent = t; c.className = ''; c.style.opacity = 1;
  capT = d || Math.max(2.6, t.length * .068);
}
/* teks bunyi penting dengan arah 3D (kiri, kanan, depan, belakang, atas) */
function cue(t, x, y, z, d) {
  let a = '';
  if (x !== undefined && x !== null && z !== undefined && z !== null) {
    if (y !== undefined && y !== null && y - cam.y > .65 && Math.hypot(x - cam.x, z - cam.z) < 2.6) a = ' ▲ atas';
    else {
      const r = wrap(Math.atan2(x - cam.x, -(z - cam.z)) - look.yaw), q = Math.abs(r);
      a = q < .55 ? ' ▲ depan' : q > 2.55 ? ' ▼ belakang' : r > 0 ? ' ► kanan' : ' ◄ kiri';
    }
  }
  const teks = '[' + t + ']' + a;
  if (G.mode === 'play' || G.mode === 'book') catatMalam(teks, true);
  if (!opt.cap) return;
  const c = $('#snd'); c.textContent = teks; c.style.opacity = 1;
  sndT = d || Math.max(2.5, t.length * .065);
}
const show = (id, on) => $(id).classList.toggle('on', on);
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
let lastFuelPct = -1;
function updPetroHUD() {
  const pEl = $('#petro'), tEl = $('#tense');
  if (pEl) {
    const showP = G.mode === 'play' && !G.jalan;
    pEl.classList.toggle('show', showP);
    if (showP) {
      const pct = clamp(Math.round((G.fuel ?? 1) * 100), 0, 100);
      if (pct !== lastFuelPct) {
        lastFuelPct = pct;
        const arc = pEl.querySelector('#petroArc'), ndl = pEl.querySelector('#petroNdl'), val = pEl.querySelector('.pval');
        if (arc) arc.style.strokeDashoffset = (100 - pct).toFixed(1);
        if (ndl) ndl.setAttribute('transform', `rotate(${(-48 + pct * .96).toFixed(1)} 68 53)`);
        if (val) val.textContent = pct + '%';
      }
      const low = (G.fuel ?? 1) < .3;
      pEl.classList.toggle('low', low);
      pEl.classList.toggle('pulse', low && !opt.soft);
    }
  }
  if (tEl) {
    const play = G.mode === 'play' || G.mode === 'book';
    const warn = play && ((M && M.st >= 3) || (G.near || 0) > .32);
    const rain = play && !warn && !!G.rain;
    tEl.className = warn ? (opt.soft ? 'warn' : 'warn pulse') : rain ? 'rain' : '';
  }
}
function card(h, p, fn, ms = 3400) {
  G.mode = 'card'; keys = {}; zoomOn = false; drag = false; Kendali.lepas(); hideViewmodel(); setObText('');
  $('#card h2').textContent = h; $('#card p').textContent = p;
  show('#card', true); show('#book', false); $('#dlg').classList.remove('v');
  $('#pr').textContent = ''; $('#bar').style.display = 'none'; $('#cap').style.opacity = 0; $('#snd').style.opacity = 0;
  const pEl = $('#petro'); if (pEl) pEl.classList.remove('show', 'low', 'pulse');
  const tEl = $('#tense'); if (tEl) tEl.className = '';
  G.next = { t: ms / 1000, fn };
  for (const k in amb) amb[k].set && amb[k].set(0, .3);
}

/* ---------- alur jaga ---------- */
/* tingkat kesulitan: Santai, Biasa, Kelam
   diam: seberapa cepat ia kembali; laju: kecepatan mendekat; tahan: detik sorotan untuk mengusirnya; gantung: laju saat menggantung walau ditatap tanpa senter; padam: batas rumah padam; minyak: laju petromaks habis; senyap: peluang tahap jauh tanpa bunyi; balik: peluang langsung kembali dari arah lain */
const TK = [{ diam: .9, laju: .9, tahan: .95, gantung: .35, padam: 6, minyak: .9, senyap: 0, balik: 0 }, { diam: 1.15, laju: 1.75, tahan: 1.15, gantung: .6, padam: 5, minyak: 1, senyap: .2, balik: .25 }, { diam: 1.5, laju: 2.8, tahan: 1.5, gantung: .9, padam: 4, minyak: 1.2, senyap: .5, balik: .4 }];
const tk = () => {
  const b = TK[G.dif ?? 1], m = G.mut;
  if (!m || (!m.boros && !m.ketat && !m.liar)) return b;
  return { ...b, minyak: b.minyak * (m.boros ? 1.65 : 1), padam: m.ketat ? 1 : b.padam, diam: b.diam * (m.liar ? 1.35 : 1), laju: b.laju * (m.liar ? 1.38 : 1), balik: Math.min(.85, b.balik + (m.liar ? .25 : 0)) };
};
function initAmb() {
  if (amb.drone) return;
  for (const k of ['drone', 'crickets', 'wind', 'fear', 'rain', 'static']) amb[k] = Snd.loop(k);
  const LP = World.LAMP;
  hissSrc = Snd.at(LP.x, LP.y, LP.z, { ref: 1.6, roll: 1, send: .2, amb: true });
  amb.hiss = Snd.loop('hiss', hissSrc.in);
}
function newGame(sv, jenis = 'cerita') {
  Snd.init(); Snd.hrtf = opt.hrtf; Snd.setVol(opt.vol); Snd.setRoom('pos'); Snd.resume(); initAmb();
  const prevSalah = store.get('salahNama', ''), prevQuit = store.get('lastQuit', null);
  G = { mode: 'card', t: 0, hour: 0, dark: 0, log: [], used: [], lost: [], catatan: [], name: $('#nm').value.trim() || 'Penjaga', right: 0, wrong: 0, died: 0, flash: false, fl: 0, jenis, susul: [], bohong: store.get('ends', []).length ? pick([1, 2, 4]) : 0, mut: activeMut(jenis), q1Only: 0, prevSalah, prevQuit, mothK: 1 };
  store.set('name', $('#nm').value.trim());
  G.dif = opt.dif; const cont = sv && sv.hour > 0;
  if (cont) Object.assign(G, sv, { catatan: Array.isArray(sv.catatan) ? [...sv.catatan] : [], mut: sv.mut ? { ...sv.mut } : activeMut(jenis), q1Only: sv.q1Only || 0, prevSalah, prevQuit, mothK: 1 });
  if (jenis !== 'cerita') Cerita.mulaiMode();
  show('#menu', false); show('#pause', false); $('#hud').classList.add('show', 'on');
  crossFade(380); terang(); lock(); startHour(!cont);
}
function startHour(first) {
  G.snap = { dark: G.dark, log: [...G.log], used: [...G.used], lost: [...G.lost], catatan: [...(G.catatan || [])], right: G.right, wrong: G.wrong, q1Only: G.q1Only || 0 };
  if (G.jenis === 'cerita') store.set('save', G.hour ? { ...G.snap, hour: G.hour, name: G.name, died: G.died, dif: G.dif, mut: G.mut, refused: G.refused, ran: G.ran, bookScare: G.bookScare, seenInter: G.seenInter, sdhJalan: G.sdhJalan, tahu: G.tahu, susul: G.susul, dicari: G.dicari, palsu: G.palsu, anak: G.anak, bohong: G.bohong } : null);
  if (G.jenis !== 'cerita') return card(G.jenis === 'harian' ? 'Tantangan harian' : 'Jaga ke-' + (G.putar + 1), G.jenis === 'harian' ? 'Sepuluh orang. Hari ini semua penjaga mendapat orang yang sama.' : G.putar ? 'Orang yang sudah masuk kemarin boleh datang lagi.' : 'Terus sampai kampung ini habis.', beginHour, 4200);
  card('Jam 0' + G.hour + '.00', first ? 'Tugasmu: cocokkan setiap orang dengan buku warga (B).\nPompa petromaks bila redup. Bila bambu berderak, sorot dengan senter (F).' : ['', 'Embun turun. Tanah mulai terlihat jelas.', 'Radio di pos mati sendiri. Hujan turun.', 'Dari arah kuburan, pagar terbuka.', 'Satu jam lagi langit putih.'][G.hour], beginHour, first ? 6500 : 3600);
}
function beginHour() {
  show('#card', false); W = World.build(G.dark, 0, '', G.hour >= 3); G.mode = 'play'; V = null; look.yaw = 0; look.pitch = -.06; keys = {}; zoomOn = false; drag = false; lastFuelPct = -1; crossFade(340);
  G.count = 0; G.queue = Cerita.antre(); Cerita.jamBaru(); G.jalan = 0; G.kt5 = 0; G.gap = 4; G.min = 0; G.flash = false; G.tear = 0; G.lampK = 1; G.fuel = Math.max(.75, G.fuel ?? 1); G.pole = 0; G.poleT = 0; G.late = []; G.breather = 0; G.bookFlip = 0; G.sputT = 3; G.mothK = 1; Hor.reset(); resetFeel();
  Snd.setRoom('pos');
  M = { lane: G.hour ? Cerita.lajur(G.hour >= 3 ? [0, 1, 2] : [0, 0, 2]) : 0, st: 0, t: R(15, 22), look: 0, vis: 1, cd: 0 }; L = { hold: 0 }; G.kent = G.hour ? { need: G.hour, n: 0, t: 17, idle: 0 } : null;
  if (G.hour === 0 && G.jenis === 'cerita' && !store.get('ob', false)) G.ob = { book: false, ask: false, pump: false, pumpHold: 0, t: 32, started: false, done: false };
  else if (G.hour > 0 && G.ob && !G.ob.done) finishOb();
  if (G.hour >= 1 && G.prevSalah && !G.ghostDone && G.jenis === 'cerita') { const gp = People.byName(G.prevSalah); if (gp) { Hor.addGhost(gp); G.ghostDone = 1; } }
  amb.drone.set(.26 + G.hour * .05, 2); amb.crickets.set(1, 2); amb.wind.set(.3, 2); amb.hiss.set(1, 1); amb.hiss.pressure && amb.hiss.pressure(G.fuel);
  terang(); hud();
  catatMalam(`— Jam 0${G.hour}.00 —`);
  if (G.kent) say('Pukul kentongan ' + NUM[G.hour] + ' kali.', false, 6);
  if (G.hour === 0 && G.prevQuit && !G.quitNoted && G.jenis === 'cerita') {
    G.quitNoted = 1;
    Hor.later(2.2, () => G.mode === 'play' && say(`Pos sempat kosong di jam 0${G.prevQuit.hour}.${String(G.prevQuit.min || 0).padStart(2, '0')} kemarin.`, false, 4.5));
  }
  if (G.mut && G.mut.ketat && G.hour === 2) Hor.later(.2, () => G.mode === 'play' && say('Buku warga hilang sejak jam 02.00.', false, 4.5));
  else if (G.hour) Hor.later(.12, () => G.mode === 'play' && !G.kent && say('Ada catatan baru di buku.'));
}
function roster() {
  const h = G.hour, hs = h + (G.dif === 2 ? 1 : 0), n = SHIFT[h], live = People.list.filter(p => !p.dead && !G.used.includes(p.id)), dead = People.list.filter(p => p.dead && !G.used.includes(p.id)), av = SIGNS.filter(s => s[1] <= hs).map(s => s[0]), fresh = SIGNS.filter(s => s[1] === hs).map(s => s[0]);
  let kinds = Array.from({ length: n }, (_, i) => i === 0 && h === 0 ? 0 : Math.random() < .55 ? 1 : 0); if (!kinds.includes(1)) kinds[n - 1] = 1; if (!kinds.includes(0)) kinds[Math.random() * n | 0] = 0;
  let usedFresh = false, sus = (G.susul || []).filter(i => !G.log.includes(People.list[i].name))[0]; const out = [];
  const adaptBias = (G.q1Only || 0) >= 2;
  for (const k of kinds) {
    let sign = null, p, adapt = false, lie = null;
    if (!k && sus !== undefined) { G.susul = G.susul.filter(i => i !== sus); out.push({ p: People.list[sus], sign: null, sus: 1 }); sus = undefined; continue; }
    if (k) {
      let c = av.filter(s => (s !== 'mati' || dead.length) && (s !== 'ganda' || G.log.length));
      const stealth = c.filter(s => s === 'jawab' || s === 'mata');
      if (adaptBias && stealth.length && Math.random() < .82) {
        sign = stealth.includes('mata') && Math.random() < .55 ? 'mata' : 'jawab';
        adapt = true;
        if (sign === 'jawab') lie = 'kerja';
      } else {
        const f = c.filter(s => fresh.includes(s)); sign = !usedFresh && f.length ? pick(f) : pick(c);
        const ing = c.filter(Cerita.tertipu); if (ing.length && Math.random() < (usedFresh ? .5 : .3)) sign = pick(ing);
        if (sign === 'jawab' && Math.random() < .35) lie = 'kerja';
      }
      usedFresh = true;
    }
    if (sign === 'mati') p = dead.splice(Math.random() * dead.length | 0, 1)[0];
    else if (sign === 'ganda') { const nm = pick(G.log); p = People.list.find(q => q.name === nm); }
    else { const pool = live.length ? live : People.list.filter(q => !q.dead && !G.log.includes(q.name)); p = pick(pool.length ? pool : People.list.filter(q => !q.dead)); const i = live.indexOf(p); if (i >= 0) live.splice(i, 1); }
    if (G.log.includes(p.name) && !sign) sign = 'ganda'; G.used.push(p.id); out.push({ p, sign, adapt, lie });
  } return out;
}
function altered(f) { const o = { ...f }; if (f.hij) o.hij = [40, 38, 44].map((v, i) => f.hij[i] < 90 ? [150, 120, 40][i] : v); else if (f.gls) { o.gls = 0; if (f.sex) o.must = 0; } else if (f.must) o.must = 0; else o.gls = 1; if (!f.hij && f.hair && !f.gls) { o.hair = 0; o.bald = 1; } return o; }
function arrive() {
  let q = G.queue.shift(), self = false;
  if (!q) { if (G.jenis !== 'cerita') return Cerita.antreHabis(); if (G.hour < 4) { G.hour++; return startHour(); } self = true; q = { p: { id: -1, name: G.name, no: 0, sex: '', say: '', pitch: 128, f: { hij: [86, 44, 40], sk: 1, sh: [52, 56, 62] } }, sign: null }; }
  if (self && G.finalDone) return;
  const s = q.sign, f = s === 'wajah' ? altered(q.p.f) : q.p.f;
  V = { p: q.p, sign: s, self, adapt: !!q.adapt, lie: q.lie || null, sus: q.sus || G.dif === 2 && G.hour > 1 && s && Math.random() < .25, ingat: s && Cerita.tertipu(s) && Math.random() < .5, f, m: People.body(f, q.p.sex, s === 'kaki', !!s), x: 0, z: -19, ry: 0, st: 'datang', ph: 0, blink: R(1, 3), eyes: 'buka', lift: s === 'layang' ? .27 : 0, ask: 0, q1: 0, q2: 0, q3: 0, t: 0, stare: 0, eyeHold: 0, twitch: 0, twitchT: R(3.2, 6), snd: Snd.at(0, 1.5, -19, { ref: 2.6, roll: .9 }) };
  Hor.cast(V);
  if (self) { G.finalDone = true; G.min = 50; hud(); say(G.tahu ? 'Satu orang lagi. Kali ini kamu tahu siapa dia, dan siapa kamu.' : 'Satu orang lagi.', false, G.tahu ? 6 : 3); amb.crickets.set(0, 2); }
  else cue('langkah di jalan', 0, .2, -16, 2.4);
}
function talk(t, d) {
  const o = { step: .135, g: .85, breath: .1 }; const id = V.p.pitch;
  V.bc = (t.match(/[aiueo]/gi) || []).length * .13 + .2 + (V.sign && G.hour ? 1.15 : 0);
  if (V.anak && /sudah lewat sini belum/i.test(t) && Snd.rekam('anak_tanya', V.snd.in, .95)) { say('“' + t + '”', false, d); return; }
  Snd.voice(t, id, V.snd.in, o);
  if (V.sign) Snd.voice(t, id * .515, V.snd.in, { ...o, g: .2, breath: .5, t: .035 });
  say('“' + t + '”', false, d);
}
function ask(n) {
  if (!V || V.st !== 'tunggu') return;
  const p = V.p; if (n < 3) V.asked = 1;
  if (n >= 1 && n <= 3 && G.ob) G.ob.ask = true;
  if (n === 1) { V.q1 = 1; talk(V.self ? `Saya ${G.name}. Saya yang jaga malam ini.` : `Saya ${p.name}. Rumah nomor ${NO(V.sign === 'jawab' && V.lie !== 'kerja' ? (V.wrongNo ??= pick(People.list.filter(q => q.no !== p.no)).no) : p.no)}.`); }
  if (n === 2) { V.q2 = 1; talk(V.self ? 'Giliran saya. Kamu siapa? Kenapa duduk di tempat saya?' : V.sign === 'jawab' ? (V.wj ??= People.wrongJob(p)) : p.say); }
  if (n === 3) {
    if (!G.flash) { say('Nyalakan senter dulu.'); return; }
    V.q3 = 1; V.stare = 6.5; V.blink = V.sign === 'mata' ? 99 : R(.45, .95);
    say(V.self ? 'Matanya menyipit. Bayangannya ada. Ia hidup.' : 'Ia mengangkat wajah menatap senter.');
  }
  if (n === 4) judge(true); if (n === 5) judge(false);
}
const NO = n => ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas'][n];
function judge(open) {
  if (V.anak) return Cerita.putusAnak(open);
  if (V.self) return ending(open ? 'pulang' : 'jaga');
  const bad = !!V.sign, ok = open !== bad, p = V.p;
  if (open && !V.q2 && !V.q3) G.q1Only = (G.q1Only || 0) + 1;
  else if (V.q2 || V.q3) G.q1Only = Math.max(0, (G.q1Only || 0) - .5);
  V.st = open ? 'masuk' : 'pergi'; V.t = 0; V.smile = 0; if (open) V.act = null; V.ok = ok;
  catatMalam(`${p.name}: ${open ? 'dibukakan portal' : 'disuruh pergi'}.`);
  if (open) { G.pole = 1; Snd.fx.creak(Snd.once(-1.75, 1, -2.9, { ref: 2 })); Kendali.rumble(.18, .28, 70); if (!G.log.includes(p.name)) G.log.push(p.name); }
  talk(open ? pick(['Terima kasih.', 'Permisi, ya.', M.st > 1 ? 'Yang di belakangmu itu siapa?' : 'Kok jaganya berdua?', 'Hati-hati jaganya.']) : bad ? pick(['Besok saya ke sini lagi.', 'Kamu sendirian, ya?', 'Baik. Lewat belakang saja.']) : pick(['Tega kamu. Di jalan itu ada yang ikut saya.', 'Tolong. Saya benar warga sini.', 'Kalau saya kenapa-kenapa, itu salahmu.']));
  ok ? G.right++ : G.wrong++; if (!ok) G.late.push({ t: open ? 13 : 22, open, p, sign: V.sign, v: V });
  if (!open && bad) Hor.refuse(V);
  Cerita.catat(open, bad, V); G.count++; G.min = Math.min(48, G.count * (54 / SHIFT[G.hour]) | 0); hud(); $('#dlg').classList.remove('v');
}
function consequence(c) {
  G.dark++; G.lost.push(c.p.name);
  if (c.open && c.p && c.p.name) store.set('salahNama', c.p.name);
  W = World.build(G.dark, 0, '', G.hour >= 3); hud(); G.lampK = .4; G.tear = opt.soft ? .25 : .6; M.t *= .7;
  const s = c.open ? Snd.once(13, 1.5, 1, { ref: 5 }) : Snd.once(0, 1.5, -20, { ref: 5 });
  Snd.voice('aaaaaaaa', c.p.sex === 'P' ? 430 : 300, s, { step: .22, g: opt.soft ? .52 : 1, breath: .6, fall: .7 });
  Snd.fx.sting(opt.soft ? .2 : .4);
  addShock(.65, -.02, (Math.random() < .5 ? -1 : 1) * .018);
  Kendali.rumble(.55, .7, 150);
  cue(c.open ? 'jeritan dari kampung' : 'jeritan dari jalan', c.open ? 13 : 0, 1.5, c.open ? 1 : -20, 3);
  say(c.open ? `Satu rumah di kampung padam. ${WHY[c.sign]}` : `Jeritan dari jalan. Tadi itu benar-benar ${c.p.name}.`, false, 6.5);
  if (G.dark >= tk().padam) G.endT = 5.2;
}
function hud() {
  const m = G.kent ? 0 : G.min || 0, ms = mutLabels(), lit = Math.max(0, 8 - G.dark);
  $('#jam').textContent = `0${G.hour}.${String(m).padStart(2, '0')}`;
  let pips = '';
  for (let i = 0; i < 8; i++) pips += `<i class="pip${i < lit ? ' lit' : ''}"></i>`;
  $('#info').innerHTML = `<span class="hpips" aria-hidden="true">${pips}</span><span class="hcnt">${lit}/8${ms.length ? ` · T${ms.length}` : ''}</span>`;
}

/* ---------- makhluk di gelap ---------- */
const lanePos = () => World.LANES[M.lane][Math.min(4, M.st)], hang = () => M.lane === 2 && M.st >= 3, laneY = () => M.lane === 2 ? (M.st < 3 ? 3 : 2.12) : 1.7;
function aim(x, y, z) { const dx = x, dy = y - EYE, dz = z, d = Math.hypot(dx, dy, dz) || 1, cp = Math.cos(look.pitch); return (dx * Math.sin(look.yaw) * cp + dy * Math.sin(look.pitch) - dz * Math.cos(look.yaw) * cp) / d; }
function updMonster() {
  const [x, z] = lanePos(), a = M.st ? aim(x, laneY(), z) : 0, seen = M.st > 0 && a > .8 && !(M.lane === 2 && M.st < 3 && a < .95), lit = seen && G.flash && a > .952 && G.mode === 'play';
  if (M.st >= 3) { M.br = (M.br || 0) - dt; if (M.br < 0) { M.br = 2.7; Snd.voice('aau', 60, Snd.once(x, 1.6, z, { ref: 1.6 }), { whisper: true, breath: 1.6, step: .45, g: .9 }); } }
  amb.fear.set(M.st >= 3 ? .35 + (M.st - 3) * .4 : seen ? .25 : 0, .5); G.near = M.st >= 3 ? .4 + (M.st - 3) * .35 : 0;
  if (M.st >= 3) { G.hb = (G.hb || 0) - dt; if (G.hb < 0) { G.hb = M.st > 3 ? .62 : .95; Snd.fx.heart(M.st > 3 ? .6 : .35); Kendali.rumble(M.st > 3 ? .3 : .18, M.st > 3 ? .56 : .34, 95); } }
  if (lit) {
    M.look += dt; G.tear = Math.max(G.tear, M.look / tk().tahan * (opt.soft ? .22 : .4));
    if (M.look > tk().tahan) {
      const close = M.st >= 3;
      Snd.fx.drag(Snd.once(x, .5, z, { ref: 2.4 }), .9);
      Snd.voice('iii', 240, Snd.once(x, 1.6, z, { ref: 2.2 }), { breath: .9, g: .5, step: .3, fall: .6 });
      addShock(.45, -.016, .014); Kendali.rumble(.45, .55, 110);
      cue('sesuatu mundur', x, laneY(), z, 2.2);
      M.st = 0; M.look = 0; M.t = R(17, 27) / (1 + G.hour * .13);
      if (close) { G.breather = 3.5; if (!V && G.gap < 3.4) G.gap = 3.4; }
      const dari = M.lane; M.lane = Cerita.lajur(G.hour >= 3 ? [0, 1, 2] : G.hour >= 1 ? [0, 0, 2] : [0]);
      if (G.hour && !M.tipu && Math.random() < tk().balik) { M.tipu = 1; M.lane = pick((G.hour >= 3 ? [0, 1, 2] : [0, 2]).filter(l => l !== dari)); M.st = 2; M.t = R(4.5, 6.5) * tk().laju; } else M.tipu = 0;
      G.flick = .6;
    }
    return;
  }
  M.look = Math.max(0, M.look - dt * .5); const gt = hang(); if (seen && !gt) return; // hanya bergerak saat tidak dilihat, kecuali yang menggantung: itu harus disorot
  M.t -= dt * (!M.st ? tk().diam : M.st > 3 ? Math.min(1.9, tk().laju) : tk().laju) * (seen ? tk().gantung : 1) * (G.fuel < .02 ? 2.3 : G.fuel < .3 ? 1.35 : 1) * (G.mode === 'book' ? 1.15 : 1) * (1 + G.dark * .07);
  if (M.t < 0) {
    if (M.st >= 4) return die();
    M.st++; M.t = (M.st === 4 ? R(7, 9) : R(9, 15)) / (1 + G.hour * .12);
    const [nx, nz] = lanePos(), ny = laneY(), s = Snd.once(nx, ny - .9, nz, { ref: 2.8, roll: .9 });
    if (M.st < 3 && Math.random() < tk().senyap) { M.sunyi = 1; return; } M.sunyi = 0;
    if (M.lane === 2) { for (let i = 0; i < 3; i++) Hor.later(i * .3, () => Snd.fx.foot(Snd.once(nx, ny, nz, { ref: 2.4 }, 2), 'atap', .95)); Snd.fx.creak(s); }
    else if (M.lane) { Snd.fx.drag(s, .88); Snd.fx.foot(s, 'kubur', .85); }
    else { Snd.fx.creak(s); Snd.fx.bamboo(s, .85); Snd.fx.foot(s, 'bam', .8); }
    cue(M.lane === 2 ? (M.st >= 3 ? 'sesuatu menggantung di tepi atap' : 'atap berderak') : M.lane ? (M.st >= 3 ? 'langkah tepat di belakangmu' : 'tanah kuburan bergeser') : (M.st >= 3 ? 'bambu berderak dekat sekali' : 'bambu berderak'), nx, ny, nz, 2.8);
    if (M.st >= 3) { amb.crickets.set(.1, .5); addShock(.32, -.01, M.lane === 0 ? -.012 : .012); Kendali.rumble(.25, .55, 110); }
  } else if (M.st < 3) amb.crickets.set(1, 3);
}
function die() {
  G.died++; Cerita.matiDi(M.lane); G.mode = 'dead'; G.dt = 0; G.dk = M.lane; G.y0 = look.yaw; keys = {}; zoomOn = false; drag = false; Kendali.lepas(); Hor.clear(); hideViewmodel(); setObText('');
  const pEl = $('#petro'); if (pEl) pEl.classList.remove('show', 'low', 'pulse');
  const tEl = $('#tense'); if (tEl) tEl.className = '';
  if (G.dk === 1) G.y1 = wrap(Math.PI - look.yaw); show('#book', false); $('#dlg').classList.remove('v');
  if (G.dk === 1) { G.hit = null; for (const k in amb) amb[k].set && amb[k].set(0, .05); Snd.voice('haaa', 60, Snd.once(0, 1.8, .5, { ref: 1 }), { whisper: true, breath: 1.7, step: .6, g: 1 }); Kendali.rumble(.35, .55, 110); }
  else shriek();
}
function shriek() { G.hit = G.dt; Snd.fx.scream(opt.soft ? .35 : 1); G.tear = opt.soft ? .2 : 1; addShock(1, -.04, .028); Kendali.rumble(.7, .9, 180); }

/* ---------- petromaks, kentongan, tamu ---------- */
function target() {
  if (G.jalan) return Cerita.bidik();
  const L0 = World.LAMP, a = aim(L0.x, L0.y, L0.z), b = aim(-.95, 2.06, -.85);
  if (a > .955 && a >= b) return { k: 'pompa', t: 'Pompa' };
  if (b > .95) return { k: 'kent', t: 'Kentongan' };
  return null;
}
function hitKent() {
  Snd.fx.kentongan(Snd.once(-.95, 2.06, -.85, { ref: 2.5 })); G.kSwing = 1;
  vmPhys.kickL.v += 11; addShock(.26, -.012, -.01); Kendali.rumble(.32, .48, 85);
  if (V && V.self && G.tahu) { G.kt5 = (G.kt5 || 0) + 1; if (G.kt5 >= 5) return ending('tahu'); return; }
  if (!G.kent) { M.t -= 4; G.kFree = (G.kFree || 0) + 1; if (G.kFree === 3) say('Bukan waktunya. Bunyi itu mengundang.'); return; }
  G.kent.n++; G.kent.idle = 0;
}
function updKent() {
  G.kSwing = (G.kSwing || 0) * (1 - Math.min(1, dt * 4)); const k = G.kent; if (!k) return; k.t -= dt; k.idle += dt; const done = k.n > 0 && k.idle > 1.7; if (!done && k.t > 0) return; const ok = k.n === k.need; G.kent = null; G.gap = 6; hud();
  if (ok) {
    const extra = G.hour >= 2;
    for (let i = 0; i < k.need; i++) Hor.later(.9 + i * .52, () => G.mode !== 'menu' && Snd.fx.kentongan(Snd.once(14, 2, 3, { ref: 5 }), .7));
    cue('kampung membalas', 14, 2, 3, 2.6);
    if (extra) Hor.later(.9 + k.need * .52 + 1.5, () => { if (G.mode === 'menu') return; Snd.fx.kentongan(Snd.once(-7, 1, 1, { ref: 4 }), .8); cue('satu pukulan lagi dari kebun bambu', -7, 1, 1, 3.2); });
  } else {
    say(k.n ? 'Pukulannya salah. Tidak ada yang membalas.' : 'Kentongan tidak dipukul. Sesuatu tahu kamu lengah.', false, 5);
    M.st = Math.min(3, M.st + 2); M.t = 8;
  }
}
function updLamp() {
  G.fuel = Math.max(0, G.fuel - dt * tk().minyak / (88 - G.hour * 5));
  const t = target(); G.tg = t; const h = t && t.k === 'pompa' && keys.KeyE;
  if (h) {
    G.fuel = Math.min(1, G.fuel + dt * .4); L.p = (L.p || 0) - dt;
    if (G.ob && !G.ob.pump) { G.ob.pumpHold = (G.ob.pumpHold || 0) + dt; if (G.ob.pumpHold > .25) G.ob.pump = true; }
    if (L.p < 0) { L.p = .34; Snd.noise({ f: 900, f2: 2400, a: .06, d: .2, g: .28 }); vmPhys.kickL.v += 6; addShock(.08, .005, 0); Kendali.rumble(.16, .12, 40); }
  }
  $('#bar').style.display = t && t.k === 'pompa' ? 'block' : 'none'; $('#bar i').style.width = G.fuel * 100 + '%';
  amb.hiss.set(G.fuel > .02 ? .35 + G.fuel * .85 : 0, .3);
  amb.hiss.pressure && amb.hiss.pressure(G.fuel);
  if (G.fuel < .28 && G.fuel > .02) {
    G.sputT = (G.sputT || 0) - dt;
    if (G.sputT < 0) { G.sputT = R(3.2, 6); Snd.fx.sputter(hissSrc ? hissSrc.in : null, .45); }
  }
  if (G.fuel < .3 && !G.low) { G.low = 1; say('Petromaks meredup.'); }
  if (G.fuel > .5) G.low = 0;
}
function updVisitor() {
  const v = V;
  if (!v) {
    if (G.kent || G.endT > 0) return;
    if (G.breather > 0) { G.breather -= dt; return; }
    G.gap -= dt;
    if (G.gap < 0 && !G.late.length) {
      if (G.antar) { G.gap = 1e9; return Cerita.anak(); }
      if (G.hour === 3 && G.jenis === 'cerita' && !G.sdhJalan && G.count >= 1 && M.st < 3) return Cerita.berangkat();
      const w = Hor.interlude(); if (w) { G.gap = w; return; }
      G.gap = 1e9; arrive();
    }
    return;
  }
  v.t += dt; v.snd.move(v.x, 1.5, v.z);
  const mv = (x, z, s) => {
    const dx = x - v.x, dz = z - v.z, d = Math.hypot(dx, dz), q = Math.min(d, s * dt);
    if (d > .02) { v.x += dx / d * q; v.z += dz / d * q; v.ry += wrap(Math.atan2(dx, dz) - v.ry) * Math.min(1, dt * 6); }
    v.walk = 1; v.ph += dt * s * 4.4; v.sp = (v.sp || 0) + q;
    if (v.sp > .62 && !v.lift) { v.sp = 0; Snd.fx.foot(v.snd.in, 'road', .52); }
    return d < .1;
  };
  v.walk = 0; v.bc = Math.max(0, (v.bc || 0) - dt); v.blink -= dt; v.stare = Math.max(0, v.stare - dt);
  v.twitch = (v.twitch || 0) * Math.max(0, 1 - dt * 10);
  if (v.sign === 'mata') v.eyes = v.stare > 0 && G.flash ? 'kosong' : 'buka';
  else { if (v.blink < 0) { v.eyes = 'tutup'; if (v.blink < -.17) { v.eyes = 'buka'; v.blink = v.stare > 0 ? R(.45, .95) : R(1.8, 4); } } }
  if (v.st === 'lapor') Cerita.lapor(v, mv);
  else if (v.st === 'datang') {
    if (mv(0, -3.75, 1.9)) {
      v.st = 'tunggu'; v.t = 0; $('#dlg').classList.add('v');
      talk(v.self ? 'Permisi. Itu tempat duduk saya.' : Cerita.salam(v) || Hor.adaptGreeting(v) || (v.sus ? 'Kata orang di jalan, tadi saya sudah lewat sini. Itu bukan saya.' : v.ingat ? 'Dulu kamu percaya waktu saya begini. Sekarang juga, kan?' : null) || pick(['Permisi. Mau lewat.', 'Malam. Tolong dibukakan.', 'Dingin sekali di luar. Bukakan, ya.', 'Cepat bukakan. Ada yang ikut di belakang saya.']));
    }
  } else if (v.st === 'tunggu') {
    Hor.act(v); v.ry += wrap(0 - v.ry) * Math.min(1, dt * 5);
    /* gangguan halus saat meneliti peniru dari dekat dengan senter zoom */
    const dekat = G.mode === 'play' && G.flash && zoom > .55 && aim(v.x, 1.6 + v.lift, v.z) > .94;
    if (dekat && v.sign) {
      if (v.sign === 'mata' && v.stare > 0) {
        v.eyeHold = (v.eyeHold || 0) + dt;
        if (v.eyeHold > 1.6 && !v.eyeChill) { v.eyeChill = 1; Snd.tone({ f: 68, f2: 52, d: 1.5, g: .14 }); }
      }
      if (G.hour >= 1) {
        v.twitchT = (v.twitchT || 3) - dt;
        if (v.twitchT < 0) { v.twitchT = R(3.8, 7); v.twitch = (Math.random() < .5 ? 1 : -1) * .11; }
      }
    }
    if (v.t > 38 && !v.nag) { v.nag = 1; talk(v.sign ? 'Kamu lihat apa?' : 'Lama sekali.'); }
  } else if (v.st === 'masuk') {
    v.path ??= [[.3, -2.35], [2.8, -2.5], [9, -2.5]];
    if (v.t > 1.1 && mv(...v.path[0], 1.7)) { v.path.shift(); if (v.path.length === 2) G.pole = 0; if (!v.path.length) gone(); }
  } else Hor.leave(v, mv);
}
function gone() { V.snd.kill(); V = null; G.gap = R(4, 7); }

/* ---------- buku ---------- */
let port = null, portE = null;
function swapBookPortraits() {
  if (G.mode !== 'book') return;
  const el = $('#ppl'); if (!el) return;
  const sorted = [...People.list].sort((a, b) => a.no - b.no);
  const cards = [...el.querySelectorAll('.pp')];
  const off = V && V.self ? 1 : 0;
  sorted.forEach((p, idx) => {
    const cardEl = cards[idx + off]; if (!cardEl) return;
    const old = cardEl.querySelector('canvas');
    if (old && port && port[p.id]) old.replaceWith(port[p.id]);
  });
}
function book(on, diam) {
  if (on) {
    if (G.mut && G.mut.ketat && G.hour >= 2 && G.jenis !== 'harian') {
      say('Buku warga hilang sejak jam 02.00. Ingat-ingat sendiri.', false, 3.8);
      Snd.fx.click();
      return;
    }
    if (G.ob) G.ob.book = true;
    hideViewmodel(); setObText('');
    port ??= People.list.map(p => People.portrait(p));
    const evil = G.hour >= 2 && !G.bookScare && G.count >= 1 && Math.random() < .6;
    if (evil) { G.bookScare = 1; portE ??= People.list.map(p => People.portrait(p, 'senyum')); Snd.duck(2.8); G.bookFlip = opt.soft ? .65 : 1.35; }
    else G.bookFlip = 0;
    G.mode = 'book'; keys = {}; zoomOn = false; drag = false; Kendali.lepas();
    if (document.pointerLockElement) { inBookUnlock = true; document.exitPointerLock(); }
    Snd.fx.paper(); $('#dlg').classList.remove('v');
    const self = V && V.self, esc = aman(G.name);
    const recent = (G.catatan || []).slice(-6);
    const memoLines = [];
    if (G.prevSalah) memoLines.push(`Catatan tepi: ${aman(G.prevSalah)} masih sering terlihat di tikungan sejak malam lalu.`);
    if (G.prevQuit) memoLines.push(`Pos sempat kosong di jam 0${G.prevQuit.hour}.${String(G.prevQuit.min || 0).padStart(2, '0')} kemarin.`);
    const arsip = [];
    const kkE = readExt('kk_ends'), m7E = readExt('m7_ends');
    if (Array.isArray(kkE) && kkE.length) arsip.push('Warta kampung utara: warga melintas masih mendengar suara anak-anak bermain petak umpet di kebun pisang.');
    if (Array.isArray(m7E) && m7E.length) arsip.push('Warta jalan lama: tamu yang pulang dari tahlilan malam ketujuh kadang lupa membawa bayangannya.');
    $('#pg').innerHTML = `<div class="pgHead"><div class="pgTitle"><h3>Buku warga</h3><span class="pgStamp">Arsip RT 04 · Pos Ronda</span></div><button id="bTutupBuku" type="button">Tutup <span class="kb">[B]</span><span class="gp">[Y]</span></button></div><div id="ppl"></div><div id="nt"><div><b>Tanda-tanda, ditulis penjaga sebelum kamu</b><ul>${NOTES.map((n, h) => h <= G.hour + (G.dif === 2 ? 1 : 0) ? n.map(x => `<li class="${h === G.hour + (G.dif === 2 ? 1 : 0) ? 'new' : ''}">${x}</li>`).join('') + (h === G.bohong ? `<li>${Cerita.BOHONG[h]} <i>(tulisan ini mirip tulisanmu sendiri)</i></li>` : '') : '').join('')}</ul>${memoLines.length ? `<div class="memoNote">${memoLines.join('<br>')}</div>` : ''}</div><div><b>Sudah masuk malam ini</b><br>${G.log.map(aman).join(', ') || 'Belum ada.'}<div class="miniLog"><b>Catatan terakhir</b><br>${recent.length ? recent.map(x => aman(x.t)).join('<br>') : 'Belum ada catatan.'}</div>${arsip.length ? `<div class="arsip"><b>Arsip pos sebelah</b><br>${arsip.join('<br>')}</div>` : ''}</div></div>`;
    $('#bTutupBuku').onclick = () => book(false);
    const el = $('#ppl'); const add = (c, h, d) => { const q = document.createElement('div'); q.className = 'pp' + (d ? ' d' : ''); if (c) q.append(c); const t = document.createElement('div'); t.innerHTML = h; q.append(t); el.append(q); };
    if (self) add(null, `<b>${esc}</b>Penjaga pos<br><b>Ditemukan di pos ini, Jumat lalu.</b><br>Belum ada yang memberi tahu dia.`, 1);
    [...People.list].sort((a, b) => a.no - b.no).forEach(p => {
      const mem = G.prevSalah && G.prevSalah === p.name ? '<i class="memo">Malam lalu kamu membukakan untuknya.</i>' : '';
      add(evil ? portE[p.id] : port[p.id], `<b>${p.name}</b><span class="hno">No. ${String(p.no).padStart(2, '0')}</span> ${p.job}${p.dead ? '<br><span class="dstamp">Meninggal</span>' : ''}${mem}`, p.dead);
    });
    $('#pg').scrollTop = 0; show('#book', true);
  } else {
    G.bookFlip = 0; show('#book', false); G.mode = 'play'; vmPhys.kickL.v += 8;
    if (!diam) { Snd.fx.paper(); lock(); }
    if (V && V.st === 'tunggu') $('#dlg').classList.add('v');
  }
}

/* ---------- akhir ---------- */
function ending(k) {
  store.set('save', null); store.set('lastQuit', null); finishOb(); gelap();
  const e = store.get('ends', []); if (!e.includes(k)) { e.push(k); store.set('ends', e); }
  for (const a in amb) amb[a].set && amb[a].set(0, 1);
  const n = G.name, ms = mutLabels(), mTxt = ms.length ? `\nTantangan aktif: ${ms.join(', ')}.` : ''; let q;
  if (k === 'pulang') q = [['', 'Kamu membukakan portal untuknya.\nIa duduk di kursimu, dan kursi itu tidak lagi dingin.'], ['', '“Terima kasih sudah jaga selama ini,” katanya pelan,\nkepada pos yang ia kira kosong.'], ['05.00', 'Langit memutih. Kamu boleh pulang, ' + n + '.\n\nAkhir 1 dari 4']];
  else if (k === 'jaga') q = [['', 'Kamu menyuruhnya pergi.\nIa berbalik, dan tidak pernah sampai di rumah.'], ['', 'Tidak ada yang menggantikanmu.\nTidak akan pernah ada.'], ['00.00', 'Malam ini giliranmu jaga lagi, ' + n + '.\n\nAkhir 2 dari 4']];
  else if (k === 'tahu') q = [['', 'Lima pukulan. Tanda kematian.\nSatu per satu pintu rumah terbuka.'], ['', 'Mereka datang membawa lampu dan berdiri di depan pos.\nSeseorang menyebut namamu, lalu yang lain ikut.'], ['Fajar', 'Jenazahmu dibawa turun sebelum subuh. Kursi itu akhirnya kosong.\n\nAkhir rahasia, 4 dari 4']];
  else q = [['', 'Lampu terakhir padam.\nTidak ada lagi yang membalas kentongan.'], ['', 'Orang-orang yang kamu bukakan berdiri berjajar di jalan.\nMereka semua menghadap ke pos.'], ['Kampung habis', 'Yang hilang: ' + (G.lost.join(', ') || 'penjaganya') + '.\n\nAkhir 3 dari 4']];
  let i = 0;
  const nx = () => {
    if (i < q.length) {
      const [h, p] = q[i++];
      if (i === q.length) k === 'pulang' ? Snd.fx.kentongan(null, .4) : Snd.fx.drop();
      card(h, p + (i === q.length ? `\nTepat: ${G.right}. Salah: ${G.wrong}. Diterkam: ${G.died}. Rumah menyala: ${8 - G.dark} dari 8.` + mTxt + Cerita.penutup() : ''), nx, i === q.length ? 10000 : 6500);
    } else menu();
  };
  nx();
}
function record() {
  const sv = store.get('save', null); $('#bCont').hidden = !sv; if (sv) $('#bCont').textContent = `Lanjutkan · 0${sv.hour}.00`;
  const e = store.get('ends', []).length, ms = mutLabels(activeMut('cerita'));
  $('#rec').textContent = [e ? `Akhir ${e}/4` : '', ms.length ? `Tantangan · ${ms.join(', ')}` : ''].filter(Boolean).join(' · ');
}
function menu() {
  gelap(); hideViewmodel(); setObText(''); Cerita.bersih(); Hor.clear(); Snd.setRoom('pos'); G.jenis = 'cerita'; keys = {}; zoomOn = false; drag = false; Kendali.lepas();
  show('#card', false); show('#pause', false); show('#book', false); show('#menu', true);
  $('#hud').classList.remove('show', 'on'); $('#dlg').classList.remove('v');
  $('#cap').style.opacity = 0; $('#snd').style.opacity = 0;
  const pEl = $('#petro'); if (pEl) pEl.classList.remove('show', 'low', 'pulse');
  const tEl = $('#tense'); if (tEl) tEl.className = '';
  crossFade(300);
  for (const a in amb) amb[a].set && amb[a].set(0, .3);
  if (amb.wind) { amb.wind.set(.3); amb.crickets.set(.6); }
  if (V) V.snd && V.snd.kill();
  if (document.exitPointerLock) document.exitPointerLock();
  document.title = 'Pos Ronda';
  record(); scene();
}
function scene() { G = { ...G, mode: 'menu', t: 0, hour: 0, dark: 0, fuel: 1, flash: true, fl: .75, lampK: 1, tear: 0, pole: 0, poleT: 0, near: 0, late: [], mothK: 1 }; W = World.build(0, 0, '', false); M = { lane: 0, st: 0 }; V = null; look.yaw = -.52; look.pitch = -.03; resetFeel(); }

/* ---------- fisika pegas & tampilan senter + buku warga di tangan ---------- */
function updFeel(JP) {
  const rawDYaw = vmPhys.hasPrev ? wrap(look.yaw - vmPhys.yaw0) : 0;
  const rawDPitch = vmPhys.hasPrev ? (look.pitch - vmPhys.pitch0) : 0;
  const jump = !vmPhys.hasPrev || Math.abs(rawDYaw) > 1.2 || Math.abs(rawDPitch) > 1.0;
  vmPhys.yaw0 = look.yaw; vmPhys.pitch0 = look.pitch; vmPhys.hasPrev = true;
  const dyaw = jump ? 0 : rawDYaw, dpitch = jump ? 0 : rawDPitch;
  const invDt = 1 / Math.max(.008, dt);
  const yawVel = clamp(dyaw * invDt, -6.5, 6.5), pitchVel = clamp(dpitch * invDt, -4.5, 4.5);
  const shk = opt.shake !== false, near = G.near || 0;
  const spd = JP ? (JP.v || 0) : 0;
  const run = !!(JP && spd > 2.15);
  const fatigue = JP ? clamp(1 - (JP.st ?? 1), 0, 1) : clamp((.35 - (G.fuel ?? 1)) * 1.4, 0, .6);
  const dread = clamp(near + (M && M.st >= 3 ? .35 : 0), 0, 1);
  if (JP) {
    if (JP.step < vmPhys.prevStep - .3) {
      if (shk) camFeel.dip.v -= run ? .32 : .18;
      vmPhys.sy.v += run ? 2.1 : .95;
      vmPhys.kickL.v += run ? 3.2 : 1.5;
    }
    vmPhys.prevStep = JP.step;
  } else vmPhys.prevStep = 0;
  const stA = Kendali.arah;
  const str = JP ? clamp(stA ? stA[0] : (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), -1, 1) : 0;
  vmPhys.walkBlend += (clamp(spd / 1.75, 0, 1.35) - vmPhys.walkBlend) * Math.min(1, dt * 8.5);
  vmPhys.sprintBlend += ((run ? 1 : 0) - vmPhys.sprintBlend) * Math.min(1, dt * 7);
  vmPhys.breathPh += dt * (1.28 + dread * 1.4 + fatigue * 1.1) * (zoom > .4 ? .55 : 1);
  springStep(vmPhys.sx, clamp(-yawVel * .17 - str * .28, -1.1, 1.1), 13.5, .70, dt);
  springStep(vmPhys.sy, clamp(-pitchVel * .20, -1.0, 1.0), 14.0, .74, dt);
  springStep(vmPhys.sr, clamp(-yawVel * .14 - str * .34, -1.0, 1.0), 12.5, .68, dt);
  springStep(vmPhys.kick, 0, 24.0, .56, dt);
  springStep(vmPhys.kickL, 0, 17.5, .64, dt);
  if (shk) {
    camFeel.turnVel += (yawVel - camFeel.turnVel) * Math.min(1, dt * 11);
    const maxBank = JP ? .0192 : .012;
    const tarRoll = clamp(-str * .0175 - clamp(camFeel.turnVel * .003, -.0085, .0085), -maxBank, maxBank);
    camFeel.roll += (tarRoll - camFeel.roll) * Math.min(1, dt * 9.5);
    springStep(camFeel.dip, 0, 15.0, .82, dt);
  } else {
    camFeel.turnVel = 0; camFeel.roll = 0; camFeel.dip.p = camFeel.dip.v = 0;
    camFeel.shock = camFeel.shockP = camFeel.shockR = 0;
  }
  camFeel.shock *= Math.exp(-dt * 5.8); if (camFeel.shock < .002) camFeel.shock = 0;
  camFeel.shockP *= Math.exp(-dt * 7.5); camFeel.shockR *= Math.exp(-dt * 6.5);
  camFeel.shockPh += dt * 13.2; // 2.1 Hz (< 3 Hz)
  /* deteksi kilat/guntur dan kejutan dari Hor */
  const bk = Hor.bolt ? Hor.bolt.k : 0;
  if (bk > .3 && camFeel.prevBolt <= .2) {
    addShock(.26, -.008, (Math.random() < .5 ? -1 : 1) * .01);
    Kendali.rumble(.25, .55, 110);
  }
  camFeel.prevBolt = bk;
  if (G.tear > camFeel.prevTear + .28) {
    addShock(Math.min(.8, G.tear), -.018, (Math.random() < .5 ? -1 : 1) * .015);
    Kendali.rumble(.55, .75, 145);
  }
  camFeel.prevTear = G.tear;
}
function drawViewmodel(JP, bolt, lPow) {
  if (!vm || !vmg) return;
  if (G.mode !== 'play') { hideViewmodel(); return; }
  if (vm.style.display !== '') vm.style.display = '';
  const asp = Math.max(.42, Math.min(2.4, innerWidth / Math.max(1, innerHeight)));
  const vw = asp < 1 ? 200 : 320, vh = asp < 1 ? Math.round(200 / asp) : Math.max(140, Math.round(320 / asp));
  if (vm.width !== vw || vm.height !== vh) { vm.width = vw; vm.height = vh; }
  vmg.clearRect(0, 0, vw, vh);
  /* butir rintik hujan tipis di tepi pandangan saat hujan turun */
  if (G.rain && !opt.soft) {
    vmg.strokeStyle = 'rgba(176,204,218,.15)';
    vmg.lineWidth = 1;
    vmg.beginPath();
    for (let i = 0; i < 16; i++) {
      const rx = ((i * 73.1 + G.t * (18 + (i % 4) * 5) - look.yaw * 46) % vw + vw) % vw;
      const ry = ((i * 41.7 + G.t * (145 + (i % 3) * 28)) % vh + vh) % vh;
      vmg.moveTo(rx, ry); vmg.lineTo(rx - 2.2, ry + 11);
    }
    vmg.stroke();
  }
  const shk = opt.shake !== false, sh = shk ? 1 : 0, near = G.near || 0;
  const dread = clamp(near + (M && M.st >= 3 ? .35 : 0), 0, 1);
  const fatigue = JP ? clamp(1 - (JP.st ?? 1), 0, 1) : 0;
  const swMul = shk ? 1 : .2, brMul = shk ? 1 : .25, kickMul = shk ? 1 : .45;
  const wb = vmPhys.walkBlend * sh, sp = vmPhys.sprintBlend;
  const bobX = JP ? Math.sin(JP.bob * 4.2) * (3.6 + sp * 2.1) * wb : 0;
  const bobY = JP ? (-Math.cos(JP.bob * 8.4 - .35) * .5 + .5) * (3.8 + sp * 2.4) * wb : 0;
  const brAmp = (1.1 + dread * 1.1 + fatigue * 1.0) * brMul;
  const brX = Math.cos(vmPhys.breathPh * .5) * brAmp * .45;
  const brY = Math.sin(vmPhys.breathPh) * brAmp;
  const trAmp = shk ? (near * 2.0 + (M && M.st >= 3 ? .85 : 0)) * (opt.soft ? .35 : 1) : 0;
  const trX = trAmp ? Math.sin(G.t * 31.7) * trAmp : 0, trY = trAmp ? Math.cos(G.t * 27.3) * trAmp : 0;
  const sc = (asp < 1 ? .82 : 1) * (vh / 180);
  const lagX = vmPhys.sx.p * 14 * swMul * sc, lagY = vmPhys.sy.p * 11 * swMul * sc;
  const kickY = vmPhys.kick.p * 8 * kickMul * sc;
  /* suhu warna ambient untuk senter & buku (hangat petromaks vs dingin hujan/kilat) */
  const warm = clamp(lPow, 0, 1), flNow = clamp(G.fl || 0, 0, 1);
  let trR = 54 + warm * 46 + flNow * 16, trG = 58 + warm * 24 + flNow * 15, trB = 56 + (G.rain ? 14 : 4) - warm * 6 + flNow * 6;
  if (bolt > .05) { trR += (165 - trR) * bolt * .75; trG += (205 - trG) * bolt * .75; trB += (252 - trB) * bolt * .85; }
  const ck = Math.min(1, dt * 6);
  vmPhys.tintR += (trR - vmPhys.tintR) * ck;
  vmPhys.tintG += (trG - vmPhys.tintG) * ck;
  vmPhys.tintB += (trB - vmPhys.tintB) * ck;
  const cR = clamp(Math.round(vmPhys.tintR), 28, 220), cG = clamp(Math.round(vmPhys.tintG), 28, 225), cB = clamp(Math.round(vmPhys.tintB), 28, 255);
  /* --- sisi kiri: buku warga ronda di pos (atau jeriken minyak saat pulang dari kuburan) --- */
  const hilangBuku = G.mut && G.mut.ketat && G.hour >= 2 && G.jenis !== 'harian';
  if (!JP && !hilangBuku) {
    const hpMode = Kendali.hp();
    const lx = vw * (asp < 1 ? .13 : .15) + lagX * .72 - bobX * .6 + brX * .6 - zoom * 18 * sc;
    const ly = vh * (asp < 1 ? 1.03 : .99) + lagY * .78 + brY * .7 + zoom * 24 * sc + vmPhys.kickL.p * 9 * kickMul * sc;
    const lang = .24 + vmPhys.sr.p * .10 * swMul - zoom * .12;
    vmg.save();
    vmg.translate(lx, ly);
    vmg.rotate(lang);
    vmg.scale(sc, sc);
    if (hpMode) vmg.globalAlpha = .68;
    /* sampul & punggung buku warga berlapis warna cahaya sekitar */
    vmg.fillStyle = `rgb(${(cR * .58) | 0},${(cG * .34) | 0},${(cB * .28) | 0})`;
    vmg.fillRect(-24, -22, 46, 38);
    /* pinggiran lembar kertas tua */
    vmg.fillStyle = `rgb(${Math.min(238, (cR * 1.65 + 48) | 0)},${Math.min(228, (cG * 1.55 + 42) | 0)},${Math.min(205, (cB * 1.32 + 24) | 0)})`;
    vmg.fillRect(-19, -20, 39, 7);
    vmg.fillStyle = 'rgba(42,28,16,.28)';
    vmg.fillRect(-18, -17.5, 37, 1.1); vmg.fillRect(-18, -15, 37, 1.1);
    /* punggung kulit merah tua + pita pembatas */
    vmg.fillStyle = `rgb(${(cR * .82) | 0},${(cG * .32) | 0},${(cB * .24) | 0})`;
    vmg.fillRect(-24, -22, 7, 38);
    vmg.fillStyle = '#9b241a';
    vmg.fillRect(6, -18, 3.2, 16);
    if (bolt > .05) {
      vmg.fillStyle = `rgba(175,212,255,${(.26 * bolt).toFixed(2)})`;
      vmg.fillRect(-24, -22, 46, 4);
    }
    vmg.restore();
  } else if (JP && G.jalan === 2) {
    const lx = vw * .15 + lagX * .75 - bobX * .8 + brX * .6;
    const ly = vh * 1.01 + lagY * .75 + bobY * .9 + brY * .7 + vmPhys.kickL.p * 7 * kickMul * sc;
    vmg.save();
    vmg.translate(lx, ly);
    vmg.rotate(.18 + vmPhys.sr.p * .12 * swMul - Math.sin(JP.bob * 4.2) * .04 * wb);
    vmg.scale(sc, sc);
    vmg.fillStyle = `rgb(${(cR * .72) | 0},${(cG * .76) | 0},${(cB * .74) | 0})`;
    vmg.fillRect(-16, -24, 34, 42);
    vmg.fillStyle = `rgb(${(cR * .42) | 0},${(cG * .46) | 0},${(cB * .44) | 0})`;
    vmg.fillRect(-8, -32, 16, 8);
    vmg.fillStyle = '#8b2b1e';
    vmg.fillRect(4, -30, 8, 6);
    vmg.restore();
  }
  /* --- sisi kanan: senter logam ronda --- */
  const bx = vw * (asp < 1 ? .85 : .83) - zoom * 16 * sc + lagX + (bobX + brX + trX) * sc;
  const by = vh * (asp < 1 ? .87 : .92) - zoom * 12 * sc + lagY + (bobY + brY + trY) * sc + kickY;
  const ang = -.62 - zoom * .12 + vmPhys.sr.p * .18 * swMul + (JP ? Math.sin(JP.bob * 4.2) * .025 * wb : 0) + vmPhys.kick.p * .06 * kickMul;
  vmg.save();
  vmg.translate(bx, by);
  vmg.rotate(ang);
  vmg.scale(sc, sc);
  /* pendar depan reflektor saat senter menyala */
  if (G.fl > .03) {
    const gr = vmg.createRadialGradient(0, -35, 2, 0, -38, 34);
    gr.addColorStop(0, `rgba(255,244,210,${(.36 * G.fl).toFixed(3)})`);
    gr.addColorStop(.5, `rgba(235,225,188,${(.12 * G.fl).toFixed(3)})`);
    gr.addColorStop(1, 'rgba(220,215,180,0)');
    vmg.fillStyle = gr;
    vmg.beginPath(); vmg.arc(0, -36, 34, 0, Math.PI * 2); vmg.fill();
  }
  /* lengan jaket gelap dan ibu jari yang menggenggam gagang */
  vmg.fillStyle = '#0c1012';
  vmg.beginPath(); if (vmg.roundRect) vmg.roundRect(-13, 12, 26, 42, 6); else vmg.rect(-13, 12, 26, 42); vmg.fill();
  /* badan tabung senter logam ronda dengan pantulan cahaya petromaks / hujan / kilat */
  const bG = vmg.createLinearGradient(-11, 0, 12, 0);
  bG.addColorStop(0, '#101414');
  bG.addColorStop(.45, '#272f2c');
  bG.addColorStop(.78, `rgb(${cR},${cG},${cB})`);
  bG.addColorStop(1, '#121616');
  vmg.fillStyle = bG;
  vmg.fillRect(-9.5, -20, 19, 44);
  /* ulir pegangan anti-selip */
  vmg.fillStyle = 'rgba(0,0,0,.35)';
  for (let y = -12; y <= 10; y += 4) vmg.fillRect(-9.5, y, 19, 1.4);
  /* tombol geser jempol: maju saat menyala */
  const swY = G.flash ? -13.5 : -9.5;
  vmg.fillStyle = '#0a0c0c'; vmg.fillRect(-3, -15, 6, 9);
  vmg.fillStyle = G.flash ? '#b84c2e' : '#585c58'; vmg.fillRect(-2.2, swY, 4.4, 3.8);
  /* kepala reflektor melebar */
  vmg.fillStyle = '#1b2220';
  vmg.beginPath(); vmg.moveTo(-10, -20); vmg.lineTo(10, -20); vmg.lineTo(14.5, -34); vmg.lineTo(-14.5, -34); vmg.closePath(); vmg.fill();
  vmg.fillStyle = `rgb(${Math.min(220, (cR * .9 + 18) | 0)},${Math.min(220, (cG * .9 + 18) | 0)},${Math.min(230, (cB * .9 + 14) | 0)})`;
  vmg.fillRect(-14.5, -36, 29, 3);
  /* tepi kaca reflektor */
  vmg.fillStyle = G.fl > .04 ? `rgba(255,246,214,${(.42 + .5 * G.fl).toFixed(2)})` : '#1a2022';
  vmg.beginPath(); vmg.ellipse(0, -35.8, 12.2, 2.8, 0, 0, Math.PI * 2); vmg.fill();
  /* sorot kilat tipis di sisi kepala senter saat badai */
  if (bolt > .05) {
    vmg.fillStyle = `rgba(170,210,255,${(.32 * bolt).toFixed(2)})`;
    vmg.fillRect(6, -34, 4, 24);
  }
  /* siluet ibu jari di tepi bawah */
  vmg.fillStyle = '#1d1612';
  vmg.beginPath(); vmg.ellipse(-9, 3, 5.5, 9, -.25, 0, Math.PI * 2); vmg.fill();
  vmg.restore();
}

/* ---------- gambar ---------- */
function render() {
  const D = W.dyn, dead = G.mode === 'dead', shk = opt.shake !== false;
  const JP = G.jalan && Cerita.P;
  const dipY = shk && JP ? clamp(camFeel.dip.p, -.032, .012) : 0;
  const shockOsc = shk ? Math.sin(camFeel.shockPh) * camFeel.shock : 0;
  cam.x = JP ? JP.x : 0; cam.z = JP ? JP.z : 0;
  cam.y = JP
    ? 1.6 + (shk ? Math.sin(JP.bob * 8.4) * .017 * vmPhys.walkBlend + Math.sin(vmPhys.breathPh) * .005 + dipY : 0)
    : EYE + (shk ? Math.sin(vmPhys.breathPh) * .006 : 0);
  cam.yaw = look.yaw + (shk ? shockOsc * .008 : 0);
  cam.pitch = look.pitch + (shk ? camFeel.shockP + shockOsc * .005 : 0);
  cam.roll = shk ? (camFeel.roll + camFeel.shockR + shockOsc * .016) : 0;
  const tarFov = 72 - zoom * 44 + (JP && JP.v > 2.15 ? 4.8 : 0) - (G.near || 0) * 3.2;
  camFeel.fov = (dead || G.mode === 'menu') ? tarFov : camFeel.fov + (tarFov - camFeel.fov) * Math.min(1, dt * 8.5);
  E.setFov(camFeel.fov);
  const h = dead ? G.hit === null ? -1 : G.dt - G.hit : 0;
  if (dead && h >= 0) {
    cam.pitch = .02;
    if (shk) { cam.roll = Math.sin(h * 31) * (opt.soft ? .01 : .05); cam.yaw += Math.sin(h * 43) * (opt.soft ? .004 : .02); }
  } else if (shk && !opt.soft && G.tear > .22 && G.mode === 'play') {
    cam.roll += Math.sin(G.t * 14.5) * G.tear * .008;
  }
  E.begin(); for (const m of W.meshes) E.draw(m);
  const la = (x, y, z) => E.lampAt(x, y, z, W.lamps, null), LP = World.LAMP;
  G.poleT = (G.poleT || 0) + (G.pole - (G.poleT || 0)) * Math.min(1, dt * 2.4);
  const c = Math.cos(G.poleT * 1.25), s = Math.sin(G.poleT * 1.25);
  E.draw(D.pole, { x: -1.75, y: .95, z: -2.9, lamp: la(0, 1, -2.9), warp: (x, y, z) => [x * c - y * s, x * s + y * c, z] });
  if (JP) Cerita.gambar(la);
  /* petromaks berayun pelan mengikuti angin malam & hujan */
  const lSwayX = Math.sin(G.t * 1.65) * (.042 + (G.rain ? .032 : 0)) + Math.sin(G.t * .73) * .016;
  const lSwayZ = Math.cos(G.t * 1.25) * .022;
  const lpX = LP.x + lSwayX, lpZ = LP.z + lSwayZ;
  E.draw(G.fuel > .02 || G.jalan === 2 && G.lampK > .3 ? D.lampA : D.lampB, { x: lpX, y: LP.y, z: lpZ, lamp: 40, tanpaBayang: true });
  /* laron beterbangan di sekitar petromaks; mendadak kabur sebelum ancaman atap/kuburan menyerang */
  const ancaman = M && (((M.lane === 2 || M.lane === 1) && M.st >= 2) || M.st >= 3 || (G.near || 0) > .28);
  const mothTar = !JP && G.fuel > .25 && G.lampK > .25 && !ancaman ? clamp((G.fuel - .25) / .35, 0, 1) : 0;
  G.mothK = (G.mothK ?? 1) + (mothTar - (G.mothK ?? 1)) * Math.min(1, dt * (mothTar < (G.mothK ?? 1) ? 2.8 : .65));
  if (D.laron && G.mothK > .04 && !JP) {
    const flee = (1 - G.mothK) * .65;
    for (let i = 0; i < 6; i++) {
      const a = G.t * (1.7 + i * .34) * (i % 2 ? 1 : -1) + i * 1.15;
      const rad = .17 + (i % 3) * .085 + Math.sin(G.t * 1.3 + i) * .035 + flee;
      const mx = lpX + Math.cos(a) * rad, mz = lpZ + Math.sin(a) * rad;
      const my = LP.y - .05 + Math.sin(G.t * (2.4 + i * .3) + i * 2) * .09 + flee * .25;
      const flap = .65 + .35 * Math.sin(G.t * 24 + i * 3.1);
      E.draw(D.laron, { x: mx, y: my, z: mz, ry: -a, s: (.72 + (i % 2) * .25) * G.mothK, lamp: 215, tanpaBayang: true, warp: (x, y, z) => [x, y * flap, z] });
    }
  } else if (D.laron && JP && G.jalan === 1) {
    const GB = World.GUBUK;
    for (let i = 0; i < 4; i++) {
      const a = G.t * (1.5 + i * .38) * (i % 2 ? 1 : -1) + i * 1.6;
      const rad = .18 + (i % 2) * .09;
      E.draw(D.laron, { x: GB.x + Math.cos(a) * rad, y: GB.y - .04 + Math.sin(G.t * 2.2 + i) * .08, z: GB.z + Math.sin(a) * rad, ry: -a, s: .8, lamp: 215, tanpaBayang: true });
    }
  }
  const w = Math.sin(G.t * 22) * (G.kSwing || 0) * .16;
  E.draw(D.kent, { x: -.95, y: 2.06, z: -.85, ry: .5, lamp: 70, warp: (x, y, z) => [x + (.3 - y) * w, y, z] });
  if (V) {
    const v = V, sc = v.sc || 1, mulut = v.bc > 0 ? Math.abs(Math.sin(G.t * 12)) * .7 + Math.abs(Math.sin(G.t * 7.1)) * .3 : 0, lp = la(v.x, 1.1, v.z), I = { s: sc, x: v.x, y: v.lift + (v.walk ? Math.abs(Math.sin(v.ph)) * .025 : 0), z: v.z, ry: v.ry, lamp: lp }, sw = v.walk && !v.lift ? Math.sin(v.ph) * .42 : 0;
    if (v.sign !== 'bayang' && !v.lift) { const d = Math.atan2(v.x - LP.x, -(v.z - LP.z)); E.draw(D.shadow, { x: v.x, y: .02, z: v.z + .05, ry: -d, lamp: 0, tanpaBayang: true }); }
    else if (v.lift) E.draw(D.shadow, { x: v.x, y: .02, z: v.z + .55, ry: 0, lamp: 0, s: .55, tanpaBayang: true });
    E.draw(v.m.legs, { ...I, warp: (x, y, z) => { const k = Math.max(0, .92 - y) * (x > 0 ? 1 : -1) * sw; return [x, y, z + k]; } });
    E.draw(v.m.top, { ...I, warp: (x, y, z) => [x, y + Math.sin(G.t * 1.7) * .004, z - (Math.abs(x) > .2 && y < 1.35 ? (1.4 - y) * (x > 0 ? 1 : -1) * sw * .7 : 0)] });
    const up = v.stare > 0 ? -.05 : .1, tl = (v.tilt || 0) + (v.twitch || 0), ct = Math.cos(tl), st = Math.sin(tl), owl = v.st === 'masuk' && v.sign;
    if (owl) v.hr = (v.hr ?? v.ry) + wrap(Math.atan2(-v.x, -v.z) - (v.hr ?? v.ry)) * Math.min(1, dt * 4);
    E.draw(v.m.heads[v.smile && v.m.heads.senyum ? 'senyum' : v.eyes], { ...I, ry: owl ? v.hr : v.ry, y: I.y + 1.64 * sc, warp: (x, y, z) => { if (mulut && z > .03 && y < -.03) y -= mulut * .022 * Math.min(1, (-.03 - y) * 25); const Y = y + .12, a = x * ct + Y * st, b = Y * ct - x * st - .12; return [a, b - z * up, z + b * up]; } });
  }
  for (const w of Hor.watch) { const I = { x: w.x, y: w.y || 0, z: w.z, s: w.sc || 1, ry: w.ry ?? Math.atan2(-w.x, -w.z), lamp: la(w.x, 1.1, w.z) }; E.draw(w.m.legs, I); E.draw(w.m.top, I); E.draw(w.m.heads[w.h] || w.m.heads.kosong, { ...I, y: I.y + 1.64 * I.s }); }
  if (M.st === 4 && M.lane === 0 && !JP && G.mode !== 'menu') { M.jr = Math.min(4, (M.jr || 0) + dt * .9); World.jariMesh().forEach((m, i) => { const k = clamp(M.jr - i, 0, 1); if (k > 0) E.draw(m, { x: -1.377, y: 1.8, z: -.997, ry: .94, s: .85, lamp: la(-1.3, 1.8, -.95) + 25, warp: (a, b, q) => [a * k - (1 - k) * .1, b, q] }); }); } else M.jr = 0;
  const bolt = Hor.bolt.k; if (bolt > .12 && G.mode !== 'menu') { const T = World.monster(); for (const [x, z] of Hor.bolt.s) { const I = { x, y: 0, z, ry: Math.atan2(-x, -z), lamp: 0 }; E.draw(T.body, I); E.draw(T.head, { ...I, y: 1.99, warp: (a, b, q) => [a + b * .3, b - a * .3, q] }); } }
  if ((M.st > 0 && !(M.lane === 2 && M.st < 3)) || (dead && h >= 0)) {
    const T = World.monster(); let [x, z] = lanePos(), ry = Math.atan2(-x, -z), y = 0, lp = la(x, 1, z) * .8, dn = M.st < 4 ? (M.st % 2 ? .38 : 0) : 0, up = dead ? G.dk === 2 : hang(), hy = M.st === 3 ? 2.36 : 2.1;
    if (dead) { const d = .86 - Math.min(.25, h * 1.1); x = cam.x + Math.sin(look.yaw) * d; z = cam.z - Math.cos(look.yaw) * d; ry = -look.yaw; y = JP ? -.36 : .02; lp = 9; dn = 0; hy = 1.95 + Math.max(0, .5 - h * 5); }
    const j = dead && !opt.soft && shk ? .013 : 0, t = .22, jaw = dead ? Math.min(1, h * 5) : 0, sway = Math.sin(G.t * 1.1) * .03;
    if (up) { E.draw(T.body, { x, y: hy + 1.95, z, ry, lamp: lp, warp: (a, b, q) => [-a + sway * (2 - b), -b, q - .1] }); E.draw(dead ? T.headO : T.head, { x: x + R(-j, j) + sway, y: hy + R(-j, j), z, ry, lamp: lp + 8, warp: (a, b, q) => { const B = b < -.02 && q > 0 ? b - jaw * .1 : b; return [-a, -B, q]; } }); E.draw(T.hang, { x: x + sway, y: hy, z, ry, lamp: lp, warp: (a, b, q) => [a + sway * -b, b, q] }); }
    else { E.draw(T.body, { x, y: y - (dead ? 0 : dn * .55), z, ry, lamp: lp, warp: (a, b, q) => [a, b, q + Math.max(0, b - 1) * dn] }); E.draw(dead ? T.headO : T.head, { x: x + Math.sin(ry) * (.1 + dn * .8) + R(-j, j), y: y + 1.99 - dn * .62 + R(-j, j), z: z + Math.cos(ry) * (.1 + dn * .8), ry, lamp: lp, warp: (a, b, q) => { const B = b < -.02 && q > 0 ? b - jaw * .12 : b; return [a + B * t, B - a * t, q]; } }); }
  }
  /* lampu titik berwarna dinamis: petromaks berayun (< 3 Hz), pantulan kilat biru-putih, lentera gubuk, & pendar teras kampung */
  const fw = clamp((G.fuel || 0) * 1.45, 0, 1), near = G.near || 0;
  const sput = !JP && G.fuel < .32 && G.fuel > .02 ? (.78 + .22 * Math.sin(G.t * 5.0) * Math.cos(G.t * 2.7)) : 1;
  const lPow = JP ? (G.jalan === 2 ? G.lampK : 0) : clamp((G.fuel || 0) * 2.5, 0, 1) * G.lampK * sput;
  const ptLights = [];
  if (lPow > .02) {
    const wf = JP ? 1 : fw;
    ptLights.push([lpX, LP.y - .08, lpZ, (.68 + (1 - wf) * .16) * lPow, (.30 + wf * .28) * lPow, (.08 + wf * .16) * lPow, JP ? 11.5 : 4.2 + wf * 4.4]);
  }
  if (bolt > .02) ptLights.push([Math.sin(G.t * .25) * 2.5, 6.8, JP ? cam.z + 9 : -11.5, .58 * bolt, .76 * bolt, 1.18 * bolt, 32]);
  if (JP) {
    const GB = World.GUBUK, gf = .88 + .12 * Math.sin(G.t * 4.2) * Math.cos(G.t * 2.3);
    ptLights.push([GB.x, GB.y - .05, GB.z, .76 * gf, .44 * gf, .17 * gf, 10.5]);
    const litH = World.HOUSES.slice(0, Math.max(0, 8 - G.dark)).sort((a, b) => Math.abs(a[1] - cam.z) - Math.abs(b[1] - cam.z));
    for (let i = 0; i < litH.length && ptLights.length < 4; i++) {
      const [hx, hz] = litH[i];
      ptLights.push([hx - 1.6, 1.55, hz, .48, .31, .13, 14]);
    }
  } else if (G.dark < 8 && ptLights.length < 4) {
    const rem = (8 - G.dark) / 8;
    ptLights.push([8.2, 1.55, -2.5, .44 * rem, .28 * rem, .11 * rem, 13]);
  }
  const lampRGB = JP ? [1.18, .86, .5] : [1.14 + (1 - fw) * .18, .54 + fw * .32, .20 + fw * .30];
  const mist = G.mode === 'menu' ? .34 : clamp(.26 + (G.hour || 0) * .11 + (G.rain ? .18 : 0) + (JP ? .28 : 0), 0, .9);
  E.resolve({
    flash: dead ? (h < 0 ? .3 : .72) : G.fl * (1 + zoom * .35),
    flashRGB: [.98, .97, .9],
    amb: [.075 + bolt * .5, .095 + bolt * .56, .125 + bolt * .68],
    skyK: 1 + bolt * 3.2,
    rain: G.mode === 'menu' ? 0 : G.rain ? .8 : 0,
    rainT: G.t,
    mist,
    ptLights,
    vol: G.mode === 'menu' ? .18 : (.22 + (G.rain ? .14 : 0) + (G.hour >= 1 ? .05 : 0)),
    ao: .48,
    shade: dead ? .55 : .92,
    vig: .5 + near * .45,
    gray: dead ? 0 : clamp(near * .6 + (G.hour || 0) * .06, 0, .7),
    lampRGB,
    lampK: JP ? G.lampK : lPow * (typeof Sinar !== 'undefined' && Sinar.hidup ? .72 : 1),
    fog: [7, 10, 14],
    sky: Art.T.sky,
    grain: 8 + near * 14,
    mx: look.mx,
    my: look.my + .02,
    tear: G.tear,
    tint: dead && h >= 0 ? [1.1, .82, .78] : null,
    fade: dead ? clamp(((G.dk === 1 ? 2.9 : 1.5) - .05 - G.dt) / .3, 0, 1) : 1
  });
  drawViewmodel(JP, bolt, lPow);
}
function frame(d) {
  if (G.mode === 'pause') return;
  dt = Math.min(.05, d); G.t += dt;
  if (capT > 0 && (capT -= dt) <= 0) $('#cap').style.opacity = 0;
  if (sndT > 0 && (sndT -= dt) <= 0) $('#snd').style.opacity = 0;
  if (G.mode === 'card') { G.next.t -= Math.min(.25, d); if (G.next.t <= 0) G.next.fn(); return; }
  if (G.mode === 'menu') {
    if (opt.shake !== false) {
      look.yaw = -.52 + Math.sin(G.t * .19) * .1;
      look.pitch = -.03 + Math.sin(G.t * .13) * .012;
    } else {
      look.yaw = -.52; look.pitch = -.03;
    }
    if (!M.st && G.t > 9) { M.st = 1; } if (G.t > 14) { M.st = 0; G.t = 0; }
    render(); return;
  }
  G.tear = Math.max(0, G.tear - dt * 1.5);
  if (G.mode === 'book' && G.bookFlip > 0) { G.bookFlip -= dt; if (G.bookFlip <= 0) swapBookPortraits(); }
  if (G.mode === 'dead') {
    G.dt += dt; const DE = G.dk === 1 ? 2.9 : 1.5;
    if (G.dk === 1) { const k = clamp((G.dt - .5) / .9, 0, 1); look.yaw = G.y0 + G.y1 * k * k * (3 - 2 * k); look.pitch *= .95; if (G.hit === null && G.dt > 1.4) shriek(); }
    if (G.hit !== null && G.dt - G.hit < .9) G.tear = Math.max(G.tear, opt.soft ? .1 : .5);
    render();
    if (G.dt > DE) {
      if (G.jalan) return Cerita.ulang();
      if (V) V.snd.kill(); V = null;
      if (G.jenis !== 'cerita') return Cerita.mati();
      const mahal = G.dif === 2; if (mahal) G.snap.dark++;
      Object.assign(G, G.snap, { log: [...G.snap.log], used: [...G.snap.used], lost: [...G.snap.lost], catatan: [...(G.snap.catatan || [])], finalDone: false, fuel: 1, endT: 0 });
      if (mahal) { const s = store.get('save', null); if (s) { s.dark = G.dark; s.died = G.died; store.set('save', s); } if (G.dark >= tk().padam) return ending('habis'); }
      card('Pos kosong', `Kamu lengah. ${mahal ? 'Satu rumah padam selama pos tak dijaga. ' : ''}Jam 0${G.hour}.00 dimulai lagi, dengan orang yang berbeda.`, beginHour, 4200);
    }
    return;
  }
  const tn = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), tp = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0);
  if (G.mode === 'play') { look.yaw += tn * dt * 2.3 * (1 - zoom * .6); look.pitch = clamp(look.pitch + tp * dt * 1.3 * (1 - zoom * .6), -1.1, .9); }
  zoom += (((zoomOn || keys.Space) && G.mode === 'play' ? 1 : 0) - zoom) * Math.min(1, dt * 9); if (zoom < .002) zoom = 0;
  if (G.jalan) {
    G.tg = Cerita.bidik(); Hor.tick(); if (G.jalan) Cerita.upd(dt);
    (G.score = G.score || Snd.score()).tick(dt, clamp((G.near || 0) + .2, 0, 1));
    if (G.mode !== 'play') return;
  } else {
    updLamp(); updKent(); Hor.tick(); updOnboarding();
    (G.score = G.score || Snd.score()).tick(dt, clamp((G.near || 0) + (V && V.sign && V.st === 'tunggu' ? .25 : 0) + G.hour * .06, 0, 1));
    updVisitor(); if (G.mode !== 'play' && G.mode !== 'book') return;
    updMonster(); if (G.mode !== 'play' && G.mode !== 'book') return;
    if (G.endT > 0 && (G.endT -= dt) <= 0) return G.jenis === 'cerita' ? ending('habis') : Cerita.tamat();
  }
  for (const c of G.late) c.t -= dt;
  const c = G.late.find(q => q.t < 0); if (c) { G.late.splice(G.late.indexOf(c), 1); consequence(c); }
  G.ft = (G.ft || 0) - dt;
  if (G.ft < 0) {
    G.ft = R(.42, 1.3); // selalu < 3 Hz demi kenyamanan mata
    const s = G.near > .5 || G.flick > 0;
    G.ftar = s && Math.random() < .5 ? R(.35, .6) : 1;
    G.ltar = (s || G.fuel < .3 && !G.jalan) && Math.random() < .5 ? R(.5, .8) : 1;
  }
  if (G.flick > 0) G.flick -= dt;
  G.fl += ((G.flash ? G.ftar ?? 1 : 0) - G.fl) * Math.min(1, dt * 15);
  G.lampK += ((G.ltar ?? 1) - G.lampK) * Math.min(1, dt * 7);
  look.mx *= 1 - Math.min(1, dt * 9); look.my *= 1 - Math.min(1, dt * 9);
  updFeel(G.jalan && Cerita.P);
  Snd.listen({ x: cam.x, y: cam.y, z: cam.z, yaw: look.yaw });
  updPetroHUD();
  const s = G.mode === 'play' && G.tg ? G.tg.t : '';
  const isPad = document.documentElement.dataset.pad === '1';
  if (s !== G.ps) { G.ps = s; $('#pr').innerHTML = s ? `<b class="e">${isPad ? 'A' : 'E'}</b>` + s : ''; }
  render();
}
let last = 0; function loop(t) { requestAnimationFrame(loop); const d = (t - last) / 1000; if (d < .0145) return; last = t; const a = performance.now(); try { Kendali.poll(Math.min(.05, d)); frame(Math.max(.001, d)); } catch (e) { console.error(e); } if (G.mode === 'play' || G.mode === 'menu') E.tune(d, performance.now() - a); }

/* ---------- masukan ---------- */
const cv = $('#cv');
function lock() { if (Kendali.hp()) return; try { const p = cv.requestPointerLock && cv.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
function pause() {
  if (G.mode === 'book') book(false, true);
  if (G.mode !== 'play' && G.mode !== 'card') return;
  G.wasMode = G.mode; G.mode = 'pause'; keys = {}; zoomOn = false; drag = false; Kendali.lepas(); gelap(); hideViewmodel(); setObText('');
  show('#pause', true); $('#pPause').hidden = false; $('#pSet2').hidden = true; $('#pLog').hidden = true;
  Snd.suspend(); if (document.pointerLockElement) document.exitPointerLock();
}
function resume() {
  show('#pause', false); G.mode = G.wasMode || 'play'; Snd.resume();
  if (G.mode === 'play') { terang(); lock(); }
}
document.addEventListener('pointerlockchange', () => {
  const l = !!document.pointerLockElement;
  if (!l) { keys = {}; zoomOn = false; drag = false; Kendali.lepas(); }
  if (locked && !l) { if (inBookUnlock) inBookUnlock = false; else pause(); }
  locked = l;
});
document.addEventListener('mousemove', e => {
  if (G.mode !== 'play' || !(locked || drag)) return;
  const k = .0021 * opt.sens * (1 - zoom * .6), x = clamp(e.movementX, -180, 180), y = clamp(e.movementY, -180, 180);
  look.yaw += x * k; look.pitch = clamp(look.pitch - y * k, -1.1, .9);
  look.mx = clamp(look.mx - x * .0008, -.16, .16); look.my = clamp(look.my - y * .0008, -.12, .12);
});
cv.addEventListener('mousedown', e => { setPadMode(false); if (G.mode !== 'play') return; if (e.button === 2) zoomOn = true; else if (!locked) { drag = true; lock(); } });
addEventListener('pointerdown', e => { if (e.isTrusted && (e.pointerType === 'mouse' || e.pointerType === 'touch')) setPadMode(false); }, true);
addEventListener('gamepaddisconnected', () => setPadMode(false));
addEventListener('mouseup', e => { if (e.button === 2) zoomOn = false; else drag = false; });
addEventListener('contextmenu', e => { if (G.mode !== 'menu') e.preventDefault(); });
addEventListener('wheel', e => { if (G.mode === 'book') $('#pg').scrollTop += e.deltaY; }, { passive: true });
/* klik mouse pada tombol dialog di desktop juga berfungsi bila kursor bebas */
document.querySelectorAll('#dlg span').forEach((s, i) => s.addEventListener('click', () => { if (!Kendali.hp() && G.mode === 'play') ask(i + 1); }));
$('#book').addEventListener('click', e => { if (e.target === $('#book') && G.mode === 'book') book(false); });
addEventListener('keydown', e => {
  if (e.isTrusted) setPadMode(false);
  if (e.target.tagName === 'INPUT') { if (e.code === 'Enter' && G.mode === 'menu') newGame(); return; }
  if (/^(Arrow|Space|Tab)/.test(e.code) && G.mode !== 'menu' && G.mode !== 'pause') e.preventDefault();
  if (e.repeat) return; keys[e.code] = true;
  if (G.mode === 'book') { if (e.code === 'KeyB' || e.code === 'Escape') book(false); return; }
  if (G.mode === 'pause' && e.code === 'Escape') return resume();
  if (G.mode !== 'play') return;
  if (e.code === 'KeyF') { G.flash = !G.flash; Snd.fx.click(); vmPhys.kick.v += G.flash ? -13 : 10; addShock(.05, G.flash ? -.003 : .002, 0); Kendali.rumble(.15, .05, 35); }
  else if (e.code === 'KeyB') { if (!G.jalan) book(true); }
  else if (e.code === 'KeyE') { const t = target(); if (t && t.k === 'kent') hitKent(); else if (t && t.k === 'jalan') t.f(); }
  else if (/^(Digit|Numpad)[1-5]$/.test(e.code)) ask(+e.code.slice(-1));
  else if (e.code === 'Escape' || e.code === 'KeyP') pause();
});
addEventListener('keyup', e => keys[e.code] = false);
addEventListener('blur', () => { keys = {}; zoomOn = false; drag = false; Kendali.lepas(); pause(); });
addEventListener('resize', () => E.fit());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { keys = {}; zoomOn = false; drag = false; Kendali.lepas(); gelap(); pause(); }
  document.title = document.hidden && G.mode === 'pause' ? 'Ada yang mengetuk portal.' : 'Pos Ronda';
});

/* navigasi menu, buku, & jeda dengan gamepad */
let pm = {};
function padMenu(g) {
  const b = i => !!(g.buttons[i] && g.buttons[i].pressed);
  const anyAct = g.buttons.some(x => x && x.pressed) || Math.hypot(g.axes[0] || 0, g.axes[1] || 0) > .3 || Math.hypot(g.axes[2] || 0, g.axes[3] || 0) > .3;
  if (anyAct) setPadMode(true);
  if (G.mode === 'book') {
    const y = g.axes[1] || 0, dn = b(13) || y > .5, up = b(12) || y < -.5;
    if (dn) $('#pg').scrollTop += 14;
    if (up) $('#pg').scrollTop -= 14;
    if ((b(1) || b(3)) && !pm.b) book(false);
    pm.b = b(1) || b(3); pm.a = pm.s = 1;
    return true;
  }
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
    else if (G.mode === 'pause') { if (!$('#pSet2').hidden || !$('#pLog').hidden) { $('#pPause').hidden = false; $('#pSet2').hidden = true; $('#pLog').hidden = true; } else resume(); }
  }
  pm.b = b(1);
  if (G.mode === 'pause' && b(9) && !pm.s) resume();
  pm.s = b(9);
  return true;
}

/* ---------- pengaturan & catatan malam ---------- */
function renderLog() {
  const list = G.catatan || [];
  $('#logList').innerHTML = list.length ? list.map(x => `<div class="${x.s ? 'cs' : ''}">${aman(x.t)}</div>`).join('') : '<div>Belum ada catatan malam ini.</div>';
  $('#logList').scrollTop = $('#logList').scrollHeight;
}
function settings(el, back) {
  el.innerHTML = '';
  const row = (t, type, k, a = {}) => {
    const l = document.createElement('label'); l.append(t); let i, valEl = null;
    if (type === 'select') { i = document.createElement('select'); for (const [v, n] of a.o) i.add(new Option(n, v)); i.value = String(opt[k]); }
    else { i = document.createElement('input'); i.type = type; Object.assign(i, a); type === 'checkbox' ? i.checked = !!opt[k] : i.value = opt[k]; }
    const fmt = v => Math.round(+v * 100) + '%';
    if (type === 'range') {
      const wrapR = document.createElement('span'); wrapR.className = 'rng';
      valEl = document.createElement('span'); valEl.className = 'sval'; valEl.textContent = fmt(opt[k]);
      wrapR.append(i, valEl); l.append(wrapR);
    } else l.append(i);
    i.oninput = () => {
      opt[k] = type === 'checkbox' ? i.checked : type === 'range' ? +i.value : i.value;
      if (valEl) valEl.textContent = fmt(opt[k]);
      store.set('opt', opt); apply(k);
    };
    el.append(l);
  };
  row('Volume', 'range', 'vol', { min: 0, max: 1, step: .05 });
  row(Kendali.hp() ? 'Kepekaan geser' : 'Kepekaan mouse', 'range', 'sens', { min: .2, max: 3, step: .1 });
  row('Kecerahan', 'range', 'bright', { min: .5, max: 2.4, step: .1 });
  row('Grafis', 'select', 'q', { o: [['auto', 'Otomatis'], ['darurat', 'Paling ringan (selang-seling)'], ['kentang', 'Kentang'], ['ringan', 'Ringan'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']] });
  row('Cahaya GPU (bayangan & debu)', 'checkbox', 'gpu', typeof Sinar !== 'undefined' && !Sinar.tersedia ? { disabled: true } : {});
  row('Suara 3D (matikan jika tersendat)', 'checkbox', 'hrtf');
  row('Teks bunyi berarah', 'checkbox', 'cap');
  row('Ukuran teks', 'select', 'teks', { o: [['0.85', 'Kecil'], ['1', 'Biasa'], ['1.2', 'Besar'], ['1.4', 'Sangat besar']] });
  row('Kejutan lebih lembut', 'checkbox', 'soft');
  row('Goyangan kamera', 'checkbox', 'shake');
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
}
function apply(k) {
  if (!k || k === 'vol') Snd.setVol(opt.vol);
  if (!k || k === 'bright') E.setTone(opt.bright);
  if (!k || k === 'q') E.setQuality(opt.q);
  if (!k || k === 'gpu') if (typeof Sinar !== 'undefined') Sinar.hidup = opt.gpu;
  if (!k || k === 'teks') document.documentElement.style.setProperty('--t', opt.teks || '1');
  if (!k || k === 'cap') { if (!opt.cap) { sndT = 0; const s = $('#snd'); if (s) s.style.opacity = 0; } }
  if (k === 'hrtf') Snd.hrtf = opt.hrtf;
  if ((G.mode === 'pause' || G.mode === 'menu') && W && (!k || k === 'bright' || k === 'q' || k === 'gpu')) render();
}
addEventListener('pagehide', () => {
  if (G.jenis === 'cerita' && (G.mode === 'play' || G.mode === 'book' || G.mode === 'pause')) {
    store.set('lastQuit', { hour: G.hour || 0, min: G.min || 0, at: Date.now() });
  }
});
$('#dif').value = opt.dif; $('#dif').oninput = () => { opt.dif = +$('#dif').value; store.set('opt', opt); }; $('#bFull').onclick = Kendali.full;
const tab = id => { for (const p of ['pMain', 'pHow', 'pSet', 'pMod']) $('#' + p).hidden = p !== id; };
const syncMutUI = () => {
  for (const [id, k] of [['mutBoros', 'mutBoros'], ['mutKetat', 'mutKetat'], ['mutLiar', 'mutLiar']]) {
    const el = $('#' + id); if (el) el.checked = !!opt[k];
  }
  record();
};
for (const [id, k] of [['mutBoros', 'mutBoros'], ['mutKetat', 'mutKetat'], ['mutLiar', 'mutLiar']]) {
  const el = $('#' + id);
  if (el) {
    el.checked = !!opt[k];
    el.oninput = () => { opt[k] = !!el.checked; store.set('opt', opt); record(); };
  }
}
$('#bMod').onclick = () => { syncMutUI(); $('#mrec').textContent = Cerita.catatan(); tab('pMod'); }; $('#bModB').onclick = () => tab('pMain');
$('#bMutPlay').onclick = () => { tab('pMain'); newGame(null, 'cerita'); };
$('#bTanpa').onclick = () => { tab('pMain'); newGame(null, 'tanpa'); }; $('#bHari').onclick = () => { tab('pMain'); newGame(null, 'harian'); };
$('#bPlay').onclick = () => newGame(); $('#bCont').onclick = () => newGame(store.get('save', null));
Kendali.init({ main: () => G.mode === 'play', menu: padMenu, get stick() { return !!G.jalan; }, look(x, y) { if (G.mode !== 'play') return; const k = .0021 * opt.sens * (1 - zoom * .6); look.yaw += x * k; look.pitch = clamp(look.pitch - y * k, -1.1, .9); look.mx = clamp(look.mx - x * .0006, -.16, .16); look.my = clamp(look.my - y * .0006, -.12, .12); }, buttons: [['Aksi', 'KeyE', 'right:20px;bottom:100px', 1], ['Senter', 'KeyF', 'right:20px;bottom:24px'], ['Dekat', 'Space', 'left:20px;bottom:100px', 1], ['Buku', 'KeyB', 'left:20px;bottom:24px'], ['Jeda', 'Escape', 'right:20px;top:16px']], pad: { 0: 'KeyE', 2: 'KeyF', 7: 'Space', 3: 'KeyB', 9: 'Escape', 12: 'Digit1', 15: 'Digit2', 13: 'Digit3', 4: 'Digit4', 5: 'Digit5' }, close: [], mulai: ['#bPlay', '#bCont', '#bMutPlay', '#bTanpa', '#bHari', '#bRes'] });
$('#bHow').onclick = () => tab('pHow'); $('#bSet').onclick = () => { settings($('#pSet'), () => tab('pMain')); tab('pSet'); }; $('[data-back]').onclick = () => tab('pMain');
$('#bRes').onclick = resume; $('#bQuit').onclick = () => { if (G.jenis === 'cerita') store.set('lastQuit', { hour: G.hour || 0, min: G.min || 0, at: Date.now() }); Snd.resume(); menu(); };
$('#bLog').onclick = () => { renderLog(); $('#pPause').hidden = true; $('#pLog').hidden = false; };
$('#bLogB').onclick = () => { $('#pPause').hidden = false; $('#pLog').hidden = true; };
$('#bSet2').onclick = () => { $('#pPause').hidden = true; $('#pSet2').hidden = false; settings($('#pSet2'), () => { $('#pPause').hidden = false; $('#pSet2').hidden = true; }); };
