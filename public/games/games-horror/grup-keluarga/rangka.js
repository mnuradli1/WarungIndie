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
function toMenu() {
  mode = 'menu'; gelap(); jobs = []; sndT = 0;
  $('#snd').classList.remove('on'); show('#pause', false); show('#menu', true);
  document.title = GAME.title;
  $('#bCont').hidden = !store.get('save', null);
  H.menu(); tab('pMain');
}
function begin(cont) {
  Snd.init(); Snd.setVol(opt.vol); Snd.resume();
  jobs = []; now = 0; sndT = 0; $('#snd').classList.remove('on');
  if (cont !== true) clearCueLog();
  show('#menu', false); show('#pause', false);
  mode = 'play'; document.title = GAME.title; terang();
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  H.start(cont);
}
function pause() {
  if (mode !== 'play') return;
  mode = 'pause'; gelap();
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
addEventListener('blur', () => { if (!GAME.uji) pause(); });
addEventListener('pagehide', () => { gelap(); if ((mode === 'play' || mode === 'pause') && H.keluarSementara) H.keluarSementara(); if (!GAME.uji && mode === 'play') pause(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    gelap();
    const aktif = mode === 'play' || mode === 'pause';
    if (!GAME.uji && mode === 'play') pause();
    document.title = aktif ? GAME.away : GAME.title;
  } else {
    document.title = GAME.title;
    if (mode === 'play') terang();
  }
});

/* gamepad */
const pd = {};
function pads() {
  if (!navigator.getGamepads) return; let g = null; try { for (const p of navigator.getGamepads()) if (p && p.connected) { g = p; break; } } catch (e) { return; } if (!g) return;
  const ax = [g.axes[0] < -.6, g.axes[0] > .6, g.axes[1] < -.6, g.axes[1] > .6], b = i => !!(g.buttons[i] && g.buttons[i].pressed);
  const s = { up: b(12) || ax[2], down: b(13) || ax[3], left: b(14) || ax[0], right: b(15) || ax[1], a: b(0), b: b(1), x: b(2), y: b(3), l: b(4) || b(6), r: b(5) || b(7), start: b(9), sel: b(8) };
  for (const k in s) if (s[k] !== !!pd[k]) {
    pd[k] = s[k]; if (s[k]) H.kb = true;
    if (s[k] && k === 'start') { mode === 'pause' ? resume() : pause(); continue; }
    const sc = mode === 'pause' ? '#pause' : mode === 'menu' ? '#menu' : H.nav ? H.nav() : null, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[k];
    if (sc && d) { if (s[k]) nav(sc, ...d); } else if (sc && k === 'a') { if (s[k]) { const f = document.activeElement; f && f !== document.body ? f.click() : focusFirst(sc); } }
    else if (mode === 'pause' && k === 'b') { if (s[k]) pauseBack(); } else if (mode === 'menu' && k === 'b') { if (s[k]) tab('pMain'); } else if (mode === 'play' && H.pad) H.pad(k, s[k]);
  }
}

function step(d) {
  dt = clamp(d, .001, .05); if (mode === 'pause') return;
  if (sndT > 0 && (sndT -= dt) <= 0) $('#snd').classList.remove('on');
  H.frame();
}
let last = 0;
function loop(t) { requestAnimationFrame(loop); if (GAME.henti) return; pads(); const d = (t - last) / 1000; if (d < .0145) return; last = t; try { step(d); } catch (e) { console.error(e); } }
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
