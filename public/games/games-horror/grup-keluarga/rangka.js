'use strict';
/* Kerangka: simpanan aman, setelan, waktu cerita, jeda, arsip, menu, tombol, WakeLock, dan gamepad.
   Gim mengisi objek H: menu(), start(lanjut), frame(), key(kode), back(), nav(), pad(tombol, turun), arsip(). */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const aman = t => String(t).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));

/* penyimpanan dengan cadangan memori bila localStorage diblokir */
const store = (() => {
  const mem = {};
  return {
    get(k, d) {
      const fk = GAME.key + k;
      try {
        const s = localStorage.getItem(fk);
        if (s !== null) { mem[fk] = s; return JSON.parse(s); }
      } catch (e) { }
      if (mem[fk] !== undefined) { try { return JSON.parse(mem[fk]); } catch (e) { } }
      return d;
    },
    set(k, v) {
      const fk = GAME.key + k;
      let s;
      try { s = JSON.stringify(v); } catch (e) { return; }
      mem[fk] = s;
      try { localStorage.setItem(fk, s); } catch (e) { }
    },
    del(k) {
      const fk = GAME.key + k;
      delete mem[fk];
      try { localStorage.removeItem(fk); } catch (e) { }
    }
  };
})();

const opt = Object.assign({ vol: .8, cap: true, soft: false, shake: true }, GAME.opt, store.get('opt', {}));
const H = {}; let mode = 'menu', now = 0, dt = 0, jobs = [], bunyiLog = [];

/* HP dan tablet dikenali dari jenis penunjuk utama, bukan dari nama perangkat. Laptop berlayar sentuh baru ikut setelah layarnya disentuh. */
const HP = matchMedia('(pointer: coarse)').matches; let jaga = null;
function jari() { if (document.body.classList.contains('jari')) return; document.body.classList.add('jari'); if (H.jari) H.jari(); if (mode === 'play') terang(); }
if (HP) jari(); else addEventListener('touchstart', jari, { once: true, passive: true });
/* di HP layar tidak padam sendiri selama bermain, kalau perambannya mengizinkan */
function terang() {
  if (!(HP || document.body.classList.contains('jari')) || !navigator.wakeLock || jaga && !jaga.released) return;
  try {
    navigator.wakeLock.request('screen').then(w => {
      jaga = w;
      if (w && w.addEventListener) w.addEventListener('release', () => { if (jaga === w) jaga = null; });
      if (mode !== 'play' || document.hidden) gelap();
    }, () => { });
  } catch (e) { }
}
function gelap() { if (jaga) { const w = jaga; jaga = null; try { w.release().catch(() => { }); } catch (e) { } } }

/* waktu cerita: ikut berhenti saat jeda */
const after = (t, f) => jobs.push({ t: now + t, f });
function runJobs() { jobs.sort((a, b) => a.t - b.t); while (jobs.length && jobs[0].t <= now && mode === 'play') jobs.shift().f(); }
const show = (id, on) => $(id).classList.toggle('on', !!on);

let sndT = 0;
function cue(t, d) {
  if (!t) return;
  const jm = H.jam ? H.jam() : '';
  const lastCue = bunyiLog[bunyiLog.length - 1];
  if (!lastCue || lastCue.t !== t || lastCue.j !== jm) {
    bunyiLog.push({ t, j: jm });
    if (bunyiLog.length > 16) bunyiLog.shift();
  }
  if (!opt.cap) return;
  const c = $('#snd'); c.textContent = '[' + t + ']'; c.classList.add('on');
  sndT = d || Math.max(2.3, t.length * .07);
}
function clearCueLog() { bunyiLog = []; }

const TABS = ['pMain', 'pHow', 'pSet', 'pEnd', 'pTant'];
function tab(id) { for (const p of TABS) if ($('#' + p)) $('#' + p).hidden = p !== id; focusFirst('#menu'); }
function focusFirst(sel) { if (!H.kb) return; const b = $$(sel + ' button,' + sel + ' select,' + sel + ' input').find(b => b.offsetParent && !b.disabled); b && b.focus(); }
function pauseSub(id) {
  for (const p of ['pPause', 'pSet2', 'pArs']) if ($('#' + p)) $('#' + p).hidden = p !== id;
  focusFirst('#pause');
}
/* kurva stik analog konsol (deadzone radial 0.14 + kurva kubik) & haptik dual-rumble */
const DZ_STIK = .14;
function kurvaStik(x, y, kubik) {
  const m = Math.hypot(x, y);
  if (m <= DZ_STIK) return [0, 0];
  const n = Math.min(1, (m - DZ_STIK) / (1 - DZ_STIK));
  const g = kubik ? (n * n * n * .82 + n * .18) : (n * n * .35 + n * .65);
  return [(x / m) * g, (y / m) * g];
}
function hentiGetarPad() {
  if (!navigator.getGamepads) return;
  try {
    for (const gp of navigator.getGamepads()) {
      const va = gp && gp.connected && gp.vibrationActuator;
      if (va && typeof va.reset === 'function') va.reset().catch(() => { });
      else if (va && typeof va.playEffect === 'function') va.playEffect('dual-rumble', { startDelay: 0, duration: 0, weakMagnitude: 0, strongMagnitude: 0 }).catch(() => { });
    }
  } catch (e) { }
}
function rumble(ms, h) {
  if (!opt.shake) return;
  if (ms && navigator.vibrate) {
    try {
      if (!navigator.userActivation || navigator.userActivation.hasBeenActive) {
        const p = opt.soft ? (Array.isArray(ms) ? ms.map(v => Math.min(45, (v * .5) | 0)) : Math.min(60, (ms * .5) | 0)) : ms;
        navigator.vibrate(p);
      }
    } catch (e) { }
  }
  if (opt.soft || !navigator.getGamepads) return;
  const dur = h && h.dur ? h.dur : (Array.isArray(ms) ? ms.reduce((a, b) => a + b, 0) : (typeof ms === 'number' ? ms : 38));
  const weak = h && h.w !== undefined ? h.w : clamp(dur / 140, .14, .62);
  const strong = h && h.s !== undefined ? h.s : clamp(dur / 180, .06, .58);
  try {
    for (const gp of navigator.getGamepads()) {
      const va = gp && gp.connected && gp.vibrationActuator;
      if (!va || typeof va.playEffect !== 'function') continue;
      va.playEffect('dual-rumble', { startDelay: 0, duration: clamp(Math.round(dur), 16, 450), weakMagnitude: clamp(weak, 0, 1), strongMagnitude: clamp(strong, 0, 1) }).catch(() => { });
    }
  } catch (e) { }
}

function toMenu() {
  mode = 'menu'; gelap(); clearPad(); jobs = []; sndT = 0;
  $('#snd').classList.remove('on'); show('#pause', false); show('#menu', true);
  document.title = GAME.title;
  $('#bCont').hidden = !store.get('save', null);
  H.menu(); tab('pMain');
}
function begin(cont) {
  Snd.init(); Snd.setVol(opt.vol); Snd.resume();
  clearPad(); jobs = []; now = 0; sndT = 0; $('#snd').classList.remove('on');
  if (cont !== true) clearCueLog();
  show('#menu', false); show('#pause', false);
  mode = 'play'; document.title = GAME.title; terang();
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  H.start(cont);
}
function pause() {
  if (mode !== 'play') return;
  mode = 'pause'; gelap(); clearPad();
  if (H.pause) H.pause();
  show('#pause', true); pauseSub('pPause');
  Snd.suspend();
}
function resume() {
  if (mode !== 'pause') return;
  show('#pause', false); mode = 'play';
  document.title = GAME.title;
  terang(); Snd.resume();
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  if (H.resume) H.resume();
}
function full() {
  const d = document;
  try {
    if (d.fullscreenElement) d.exitFullscreen();
    else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().then(() => {
      if ((HP || document.body.classList.contains('jari')) && GAME.arah && screen.orientation && screen.orientation.lock) return screen.orientation.lock(GAME.arah);
    }).catch(() => { });
  } catch (e) { }
}

function settings(el, back) {
  el.innerHTML = '';
  for (const [t, type, k, a] of GAME.rows) {
    const l = document.createElement('label'); l.append(t); let i;
    const numSelect = type === 'select' && a.length && typeof a[0][0] === 'number';
    if (type === 'select') { i = document.createElement('select'); for (const [v, n] of a) i.add(new Option(n, v)); i.value = String(opt[k]); }
    else { i = document.createElement('input'); i.type = type; if (a) Object.assign(i, a); type === 'checkbox' ? i.checked = !!opt[k] : i.value = opt[k]; }
    i.oninput = () => {
      opt[k] = type === 'checkbox' ? i.checked : type === 'range' || numSelect ? +i.value : i.value;
      store.set('opt', opt);
      if (k === 'vol') Snd.setVol(opt.vol);
      if (H.apply) H.apply(k);
    };
    l.append(i); el.append(l);
  }
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
}

/* pindah fokus antartombol dengan panah atau D-pad */
function nav(scope, dx, dy) {
  const L = $$(scope + ' button,' + scope + ' select,' + scope + ' input').filter(b => !b.disabled && b.offsetParent && getComputedStyle(b).visibility !== 'hidden'); if (!L.length) return;
  const a = document.activeElement; if (a && a.type === 'range' && dx) { a.value = clamp(+a.value + dx * +a.step, +a.min, +a.max); a.oninput(); return; }
  if (!L.includes(a)) { L[0].focus(); return; } const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let b = null, m = 1e9;
  for (const o of L) { if (o === a) continue; const q = o.getBoundingClientRect(), X = q.left + q.width / 2 - x, Y = q.top + q.height / 2 - y, f = X * dx + Y * dy, s = Math.abs(X * dy) + Math.abs(Y * dx); if (f < 4) continue; const d = f + s * 1.6; if (d < m) { m = d; b = o; } }
  if (b) { b.focus(); b.scrollIntoView({ block: 'nearest' }); }
}
const ARW = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
function pauseBack() {
  if ($('#pPause') && $('#pPause').hidden) { pauseSub('pPause'); return; }
  resume();
}
addEventListener('keydown', e => {
  H.kb = true; const s = mode === 'pause' ? '#pause' : mode === 'menu' ? '#menu' : H.nav ? H.nav() : null, tg = e.target.tagName;
  if (e.code === 'Escape') { e.preventDefault(); if (e.repeat) return; if (mode === 'pause') pauseBack(); else if (mode === 'menu') tab('pMain'); else if (!(H.back && H.back())) pause(); return; }
  if (tg === 'SELECT' || tg === 'INPUT' && (e.target.type !== 'checkbox' || !ARW[e.code]) && !(ARW[e.code] && ARW[e.code][1])) return;
  if (s && ARW[e.code]) { e.preventDefault(); nav(s, ...ARW[e.code]); return; }
  if (mode === 'play') { if (/^(Arrow|Space|Backspace)/.test(e.code) && !(e.code === 'Space' && tg === 'BUTTON' && s)) e.preventDefault(); if (!e.repeat || H.rep && H.rep(e.code)) H.key(e.code, e); }
});
addEventListener('keyup', e => { if (mode === 'play' && H.up) H.up(e.code); });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => { clearPad(); if (H.blur) H.blur(); if (!GAME.uji) pause(); });
addEventListener('pagehide', () => { gelap(); clearPad(); if (H.blur) H.blur(); if ((mode === 'play' || mode === 'pause') && H.keluarSementara) H.keluarSementara(); if (!GAME.uji && mode === 'play') pause(); });
addEventListener('gamepaddisconnected', () => { clearPad(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    gelap(); clearPad(); if (H.blur) H.blur();
    const aktif = mode === 'play' || mode === 'pause';
    if (!GAME.uji && mode === 'play') pause();
    document.title = aktif ? GAME.away : GAME.title;
  } else {
    document.title = GAME.title;
    if (mode === 'play') terang();
  }
});

/* gamepad: deadzone radial 0.14 + histeresis arah kiri + kurva kubik stik kanan */
const pd = {}; let padRep = 0;
function clearPad() {
  for (const k in pd) pd[k] = false;
  padRep = 0;
  hentiGetarPad();
}
function pads(d) {
  if (!navigator.getGamepads) return; let g = null; try { for (const p of navigator.getGamepads()) if (p && p.connected) { g = p; break; } } catch (e) { return; } if (!g) return;
  const L = kurvaStik(g.axes[0] || 0, g.axes[1] || 0, false);
  const Rn = kurvaStik(g.axes[2] || 0, g.axes[3] || 0, true);
  const thr = (v, prev) => prev ? v > .34 : v > .52;
  const ax = [thr(-L[0], pd.left), thr(L[0], pd.right), thr(-L[1], pd.up), thr(L[1], pd.down)];
  const b = i => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > .45));
  const s = { up: b(12) || ax[2], down: b(13) || ax[3], left: b(14) || ax[0], right: b(15) || ax[1], a: b(0), b: b(1), x: b(2), y: b(3), l: b(4) || b(6), r: b(5) || b(7), start: b(9), sel: b(8) };
  const sc = mode === 'pause' ? '#pause' : mode === 'menu' ? '#menu' : H.nav ? H.nav() : null;
  /* gulir halus / geser foto memakai stik kanan (kurva kubik) */
  if (Rn[0] || Rn[1]) {
    H.kb = true;
    if (H.stick) H.stick(Rn[0], Rn[1], clamp(d || .016, .001, .05));
    else if (sc && Math.abs(Rn[1]) > .04) { const el = $(sc); if (el) el.scrollTop += Rn[1] * 420 * clamp(d || .016, .001, .05); }
  }
  const skrg = performance.now();
  const dirHeld = s.up || s.down || s.left || s.right;
  for (const k in s) if (s[k] !== !!pd[k]) {
    pd[k] = s[k]; if (s[k]) H.kb = true;
    if (s[k] && k === 'start') { mode === 'pause' ? resume() : pause(); continue; }
    const dv = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[k];
    if (sc && dv) { if (s[k]) { padRep = skrg + 310; nav(sc, ...dv); } } else if (sc && k === 'a') { if (s[k]) { const f = document.activeElement; f && f !== document.body ? f.click() : focusFirst(sc); } }
    else if (mode === 'pause' && k === 'b') { if (s[k]) pauseBack(); } else if (mode === 'menu' && k === 'b') { if (s[k]) tab('pMain'); } else if (mode === 'play' && H.pad) H.pad(k, s[k]);
  }
  if (sc && dirHeld && padRep && skrg >= padRep) {
    padRep = skrg + 170;
    const dv = s.up ? [0, -1] : s.down ? [0, 1] : s.left ? [-1, 0] : [1, 0];
    nav(sc, ...dv);
  }
  if (!dirHeld) padRep = 0;
}

function step(d) {
  dt = clamp(d, .001, .05); if (mode === 'pause') return;
  if (sndT > 0 && (sndT -= dt) <= 0) $('#snd').classList.remove('on');
  H.frame();
}
let last = 0;
function loop(t) { requestAnimationFrame(loop); if (GAME.henti) return; const rawD = last ? (t - last) / 1000 : .016; pads(rawD); if (last && rawD < .0145) return; last = t; try { step(rawD); } catch (e) { console.error(e); } }
function boot() {
  $('#bCont').onclick = () => begin(true); $('#bPlay').onclick = () => begin(false);
  if ($('#bHari')) $('#bHari').onclick = () => begin('hari');
  if ($('#bTant')) $('#bTant').onclick = () => { if (H.syncTant) H.syncTant(); tab('pTant'); };
  $('#bHow').onclick = () => tab('pHow'); $('#bFull').onclick = full; $('#bFull').hidden = !document.documentElement.requestFullscreen;
  $('#bSet').onclick = () => { settings($('#pSet'), () => tab('pMain')); tab('pSet'); }; $$('[data-back]').forEach(b => b.onclick = () => tab('pMain'));
  $('#bRes').onclick = resume; $('#bQuit').onclick = () => { Snd.resume(); if (H.quit) H.quit(); toMenu(); };
  $('#bSet2').onclick = () => { settings($('#pSet2'), () => pauseSub('pPause')); pauseSub('pSet2'); };
  if ($('#bArs')) $('#bArs').onclick = () => { if (H.arsip) H.arsip($('#pArs'), () => pauseSub('pPause')); pauseSub('pArs'); };
  if (H.apply) H.apply(); toMenu(); requestAnimationFrame(loop);
}
