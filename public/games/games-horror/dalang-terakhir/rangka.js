'use strict';
/* Kerangka: simpanan aman, setelan, waktu cerita, arsip, jeda, menu, sentuh, haptik, dan gamepad.
   Gim mengisi objek H: menu(), start(lanjut), frame(), key(kode), back(), nav(), pad(tombol, turun). */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const aman = t => String(t).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));

/* penyimpanan dengan cadangan memori agar gim tetap berjalan penuh meski localStorage diblokir */
const _mem = {};
const store = {
  get(k, d) {
    const fk = GAME.key + k;
    try {
      const raw = localStorage.getItem(fk);
      if (raw !== null) return JSON.parse(raw);
    } catch (e) {
      return Object.prototype.hasOwnProperty.call(_mem, fk) ? JSON.parse(_mem[fk]) : d;
    }
    return Object.prototype.hasOwnProperty.call(_mem, fk) ? JSON.parse(_mem[fk]) : d;
  },
  set(k, v) {
    const fk = GAME.key + k;
    try { _mem[fk] = JSON.stringify(v); } catch (e) { }
    try { localStorage.setItem(fk, _mem[fk]); } catch (e) { }
  },
  del(k) {
    const fk = GAME.key + k;
    delete _mem[fk];
    try { localStorage.removeItem(fk); } catch (e) { }
  }
};

const _savedOpt = store.get('opt', {});
const opt = Object.assign({ vol: .8, cap: true, soft: false, shake: true }, GAME.opt, _savedOpt);
if (opt.teks && _savedOpt.besar === undefined) opt.besar = +opt.teks || 1;
opt.besar = +opt.besar || 1;
opt.teks = opt.besar;

const H = {}; let mode = 'menu', now = 0, dt = 0, jobs = [];

/* HP dan tablet dikenali dari jenis penunjuk utama, bukan dari nama perangkat. Laptop berlayar sentuh baru ikut setelah layarnya disentuh. */
const HP = matchMedia('(pointer: coarse)').matches; let jaga = null;
function jari() { if (document.body.classList.contains('jari')) return; document.body.classList.add('jari'); if (H.jari) H.jari(); }
if (HP) jari(); else addEventListener('touchstart', jari, { once: true, passive: true });

/* di HP layar tidak padam sendiri selama bermain, lalu dilepas bersih saat jeda/menu/tersembunyi */
function terang() {
  if (!(HP || document.body.classList.contains('jari')) || !navigator.wakeLock || (jaga && !jaga.released) || document.hidden || mode !== 'play') return;
  try {
    navigator.wakeLock.request('screen').then(w => {
      jaga = w;
      if (w && w.addEventListener) w.addEventListener('release', () => { if (jaga === w) jaga = null; });
      if (mode !== 'play' || document.hidden) gelap();
    }, () => { });
  } catch (e) { }
}
function gelap() { if (jaga) { const w = jaga; jaga = null; try { w.release().catch(() => { }); } catch (e) { } } }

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
/* getaran halus di HP & dual-rumble gamepad; patuh opt.shake dan opt.soft */
function getar(p, h) {
  if (!opt.shake) return;
  if (p && navigator.vibrate) {
    try {
      const v = opt.soft ? (Array.isArray(p) ? p.map((x, i) => i % 2 ? x : Math.min(x, 16)) : Math.min(p, 16)) : p;
      navigator.vibrate(v);
    } catch (e) { }
  }
  if (opt.soft || !navigator.getGamepads) return;
  const dur = h && h.dur ? h.dur : (Array.isArray(p) ? p.reduce((a, b) => a + b, 0) : (typeof p === 'number' ? p : 32));
  const weak = h && h.w !== undefined ? h.w : clamp(dur / 120, .14, .62);
  const strong = h && h.s !== undefined ? h.s : clamp(dur / 160, .06, .58);
  try {
    for (const gp of navigator.getGamepads()) {
      const va = gp && gp.connected && gp.vibrationActuator;
      if (!va || typeof va.playEffect !== 'function') continue;
      va.playEffect('dual-rumble', { startDelay: 0, duration: clamp(Math.round(dur), 16, 420), weakMagnitude: clamp(weak, 0, 1), strongMagnitude: clamp(strong, 0, 1) }).catch(() => { });
    }
  } catch (e) { }
}

/* arsip lakon: riwayat catatan cerita dan bisikan/bunyi terbaru, bisa dibaca saat jeda */
let cerita = [], jejak = [];
function resetArsip(list) { cerita = Array.isArray(list) ? list.slice(-48) : []; jejak = []; }
function catat(judul, isi) {
  if (!isi) return;
  if (cerita.some(q => q[0] === judul && q[1] === isi)) return;
  cerita.push([judul || '', isi]);
  if (cerita.length > 48) cerita.shift();
}
function ingat(t) {
  if (!t || jejak[jejak.length - 1] === t) return;
  jejak.push(t);
  if (jejak.length > 20) jejak.shift();
}
function arsipHTML() {
  const extra = H.arsipExtra ? H.arsipExtra() : '';
  const cHtml = cerita.length
    ? cerita.slice().reverse().map(q => `<div class="ars-item">${q[0] ? `<b>${aman(q[0])}</b>` : ''}<p>${aman(q[1]).replace(/\n/g, '<br>')}</p></div>`).join('')
    : '<p class="warn">Belum ada catatan lakon.</p>';
  const jHtml = jejak.length
    ? '<ul class="ars-jejak">' + jejak.slice().reverse().map(t => `<li>${aman(t)}</li>`).join('') + '</ul>'
    : '<p class="warn">Belum ada yang terdengar.</p>';
  return `<div id="ars">${extra}<h3>Yang baru terdengar</h3>${jHtml}<h3>Jejak adegan</h3>${cHtml}</div>`;
}

/* waktu cerita: ikut berhenti saat jeda */
const after = (t, f) => jobs.push({ t: now + t, f });
function runJobs() { jobs.sort((a, b) => a.t - b.t); while (jobs.length && jobs[0].t <= now && mode === 'play') jobs.shift().f(); }
const show = (id, on) => $(id).classList.toggle('on', !!on);

let sndT = 0;
function cue(t, d) {
  if (mode === 'play' && t) ingat('[' + t + ']');
  if (!opt.cap) return;
  const c = $('#snd'); c.textContent = '[' + t + ']'; c.classList.add('on');
  sndT = d || Math.max(2.2, t.length * .07);
}

const TABS = ['pMain', 'pHow', 'pTant', 'pSet', 'pEnd'];
function tab(id) {
  if (id !== 'pSet' && H.setClose) H.setClose();
  for (const p of TABS) if ($('#' + p)) $('#' + p).hidden = p !== id;
  if (H.onTab) H.onTab(id);
  focusFirst('#menu');
}
function focusFirst(sel) { if (!H.kb) return; const b = $$(sel + ' button,' + sel + ' select,' + sel + ' input').find(b => b.offsetParent); b && b.focus(); }
function clearPad() {
  for (const k in pd) pd[k] = false;
  padRep = 0; padRS = false;
  hentiGetarPad();
}

function toMenu() {
  mode = 'menu'; gelap(); clearPad(); jobs = []; sndT = 0;
  if (H.setClose) H.setClose();
  $('#snd').classList.remove('on'); show('#pause', false); show('#menu', true);
  $('#bCont').hidden = !store.get('save', null);
  document.title = GAME.title;
  H.menu(); tab('pMain');
}
function begin(cont) {
  if (H.setClose) H.setClose();
  Snd.init(); Snd.setVol(opt.vol); Snd.resume(); Snd.unduck();
  jobs = []; now = 0; clearPad();
  show('#menu', false); show('#pause', false); mode = 'play';
  document.title = GAME.title;
  terang();
  if (document.activeElement) document.activeElement.blur();
  H.start(cont);
}
function pause() {
  if (mode !== 'play') return;
  mode = 'pause'; gelap(); clearPad();
  if (H.pause) H.pause();
  show('#pause', true);
  $('#pPause').hidden = false; $('#pSet2').hidden = true;
  if ($('#pArsip')) $('#pArsip').hidden = true;
  Snd.suspend();
  focusFirst('#pause');
}
function resume() {
  if (mode !== 'pause') return;
  if (H.setClose) H.setClose();
  show('#pause', false); mode = 'play';
  document.title = GAME.title;
  terang(); Snd.resume();
  if (H.resume) H.resume();
}
function full() {
  const d = document;
  try {
    if (d.fullscreenElement) d.exitFullscreen();
    else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().then(() => { if (HP && GAME.arah && screen.orientation && screen.orientation.lock) return screen.orientation.lock(GAME.arah); }).catch(() => { });
  } catch (e) { }
}

function fmtOpt(k, v) {
  if (k === 'vol') return Math.round(v * 100) + '%';
  if (k === 'geser') return (v > 0 ? '+' : '') + Math.round(v) + ' ms';
  return String(v);
}

function settings(el, back) {
  if (H.setClose) H.setClose();
  el.innerHTML = '';
  el._in = {};
  for (const [t, type, k, a] of GAME.rows) {
    const l = document.createElement('label');
    const sp = document.createElement('span'); sp.textContent = t;
    let valEl = null;
    if (type === 'range') { valEl = document.createElement('em'); valEl.textContent = fmtOpt(k, opt[k]); sp.append(' ', valEl); }
    l.append(sp);
    let i;
    if (type === 'select') {
      i = document.createElement('select');
      for (const [v, n] of a) i.add(new Option(n, v));
      i.value = String(opt[k]);
    } else {
      i = document.createElement('input'); i.type = type;
      if (a) Object.assign(i, a);
      type === 'checkbox' ? i.checked = !!opt[k] : i.value = opt[k];
    }
    i.oninput = () => {
      opt[k] = type === 'checkbox' ? i.checked : type === 'range' ? +i.value : (k === 'besar' ? +i.value : i.value);
      if (k === 'besar') opt.teks = opt.besar;
      if (valEl) valEl.textContent = fmtOpt(k, opt[k]);
      store.set('opt', opt);
      if (k === 'vol') Snd.setVol(opt.vol);
      if (H.apply) H.apply(k);
    };
    el._in[k] = { input: i, val: valEl };
    l.append(i); el.append(l);
  }
  if (H.setExtra) H.setExtra(el);
  const b = document.createElement('button'); b.textContent = 'Kembali';
  b.onclick = () => { if (H.setClose) H.setClose(); back(); };
  el.append(b);
}

/* pindah fokus antartombol dengan panah atau D-pad */
function nav(scope, dx, dy) {
  const L = $$(scope + ' button,' + scope + ' select,' + scope + ' input').filter(b => !b.disabled && b.offsetParent && getComputedStyle(b).visibility !== 'hidden'); if (!L.length) return;
  const a = document.activeElement; if (a && a.type === 'range' && dx) { a.value = +a.value + dx * +a.step; a.oninput(); return; }
  if (!L.includes(a)) { L[0].focus(); return; } const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let b = null, m = 1e9;
  for (const o of L) { if (o === a) continue; const q = o.getBoundingClientRect(), X = q.left + q.width / 2 - x, Y = q.top + q.height / 2 - y, f = X * dx + Y * dy, s = Math.abs(X * dy) + Math.abs(Y * dx); if (f < 4) continue; const d = f + s * 1.6; if (d < m) { m = d; b = o; } }
  if (b) { b.focus(); b.scrollIntoView({ block: 'nearest' }); }
}
const ARW = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
addEventListener('keydown', e => {
  H.kb = true; const s = mode === 'pause' ? '#pause' : mode === 'menu' ? '#menu' : H.nav ? H.nav() : null, tg = e.target.tagName;
  if (e.code === 'Escape') {
    e.preventDefault(); if (e.repeat) return;
    if (mode === 'pause') {
      if ($('#pSet2') && !$('#pSet2').hidden) { if (H.setClose) H.setClose(); $('#pSet2').hidden = true; $('#pPause').hidden = false; focusFirst('#pause'); }
      else if ($('#pArsip') && !$('#pArsip').hidden) { $('#pArsip').hidden = true; $('#pPause').hidden = false; focusFirst('#pause'); }
      else resume();
    } else if (mode === 'menu') tab('pMain');
    else if (!(H.back && H.back())) pause();
    return;
  }
  if (H.kalibKey && H.kalibKey(e.code)) { e.preventDefault(); return; }
  if (tg === 'SELECT' || tg === 'INPUT' && (e.target.type !== 'checkbox' || !ARW[e.code]) && !(ARW[e.code] && ARW[e.code][1])) return;
  if (s && ARW[e.code]) { e.preventDefault(); nav(s, ...ARW[e.code]); return; }
  if (mode === 'play') { if (/^(Arrow|Space|Backspace)/.test(e.code) && !(e.code === 'Space' && tg === 'BUTTON' && s)) e.preventDefault(); if (!e.repeat || H.rep && H.rep(e.code)) H.key(e.code, e); }
});
addEventListener('keyup', e => { if (mode === 'play' && H.up) H.up(e.code); });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => { clearPad(); if (H.blur) H.blur(); if (H.setClose) H.setClose(); if (!GAME.uji) pause(); });
addEventListener('focus', () => { if (!document.hidden) document.title = GAME.title; });
addEventListener('pagehide', () => { gelap(); clearPad(); if (H.blur) H.blur(); if (H.setClose) H.setClose(); if (mode === 'play' && H.pagehide) H.pagehide(); });
addEventListener('gamepaddisconnected', () => { clearPad(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearPad(); gelap();
    if (H.blur) H.blur();
    if (H.setClose) H.setClose();
    if (!GAME.uji) pause();
    if (mode === 'pause' || mode === 'play') document.title = GAME.away;
  } else {
    document.title = GAME.title;
    if (mode === 'play') terang();
  }
});

/* gamepad: deadzone radial 0.14 + histeresis arah + kurva kubik stik kanan */
const pd = {}; let padRep = 0, padRS = false;
function pads(d) {
  if (!navigator.getGamepads) return; let g = null; try { for (const p of navigator.getGamepads()) if (p && p.connected) { g = p; break; } } catch (e) { return; } if (!g) return;
  const L = kurvaStik(g.axes[0] || 0, g.axes[1] || 0, false);
  const Rn = kurvaStik(g.axes[2] || 0, g.axes[3] || 0, true);
  const thr = (v, prev) => prev ? v > .34 : v > .52;
  const ax = [thr(-L[0], pd.left), thr(L[0], pd.right), thr(-L[1], pd.up), thr(L[1], pd.down)];
  const b = i => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > .45));
  const s = { up: b(12) || ax[2], down: b(13) || ax[3], left: b(14) || ax[0], right: b(15) || ax[1], a: b(0), b: b(1), x: b(2), y: b(3), l: b(4) || b(6), r: b(5) || b(7), start: b(9), sel: b(8) };
  const sc = mode === 'pause' ? '#pause' : mode === 'menu' ? '#menu' : H.nav ? H.nav() : null;
  /* stik kanan (kurva kubik): geser menu/arsip/slider atau sentil cepat kayon saat bermain */
  const rm = Math.hypot(Rn[0], Rn[1]);
  if (rm > .03) {
    H.kb = true;
    if (mode === 'play') {
      if (!padRS && rm > .52 && H.stick) { padRS = true; H.stick(Rn[0], Rn[1], clamp(d || .016, .001, .05)); }
    } else if (sc) {
      const a = document.activeElement;
      if (a && a.type === 'range' && Math.abs(Rn[0]) > .22) {
        const stepV = (+a.step || 1) * Math.sign(Rn[0]) * Math.max(1, Math.round(Math.abs(Rn[0]) * 2));
        const nxt = clamp(+a.value + stepV * clamp(d || .016, .001, .05) * 14, +a.min, +a.max);
        if (Math.abs(nxt - +a.value) >= (+a.step || .01) * .5) { a.value = nxt; a.oninput && a.oninput(); }
      } else if (Math.abs(Rn[1]) > .04) {
        const el = $(sc); if (el) el.scrollTop += Rn[1] * 440 * clamp(d || .016, .001, .05);
      }
    }
  } else if (rm < .2) padRS = false;
  const skrg = performance.now();
  const dirHeld = s.up || s.down || s.left || s.right;
  for (const k in s) if (s[k] !== !!pd[k]) {
    pd[k] = s[k]; if (s[k]) H.kb = true;
    if (s[k] && k === 'start') { mode === 'pause' ? resume() : pause(); continue; }
    const dv = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[k];
    if (sc && dv) { if (s[k]) { padRep = skrg + 300; nav(sc, ...dv); } } else if (sc && k === 'a') { if (s[k]) { const f = document.activeElement; f && f !== document.body ? f.click() : focusFirst(sc); } }
    else if (mode === 'pause' && k === 'b') {
      if (s[k]) {
        if ($('#pSet2') && !$('#pSet2').hidden) { if (H.setClose) H.setClose(); $('#pSet2').hidden = true; $('#pPause').hidden = false; focusFirst('#pause'); }
        else if ($('#pArsip') && !$('#pArsip').hidden) { $('#pArsip').hidden = true; $('#pPause').hidden = false; focusFirst('#pause'); }
        else resume();
      }
    } else if (mode === 'menu' && k === 'b') { if (s[k]) tab('pMain'); } else if (mode === 'play' && H.pad) H.pad(k, s[k]);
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
  $('#bCont').onclick = () => begin(true); $('#bPlay').onclick = () => begin(false); $('#bHow').onclick = () => tab('pHow'); $('#bFull').onclick = full; $('#bFull').hidden = !document.documentElement.requestFullscreen;
  if ($('#bHari')) $('#bHari').onclick = () => begin('hari');
  if ($('#bTant')) $('#bTant').onclick = () => tab('pTant');
  if ($('#bTantMain')) $('#bTantMain').onclick = () => begin(false);
  $('#bSet').onclick = () => { settings($('#pSet'), () => tab('pMain')); tab('pSet'); }; $$('[data-back]').forEach(b => b.onclick = () => tab('pMain'));
  $('#bRes').onclick = resume;
  $('#bQuit').onclick = () => { if (H.setClose) H.setClose(); Snd.resume(); Snd.unduck(); if (H.quit) H.quit(); toMenu(); };
  $('#bSet2').onclick = () => { $('#pPause').hidden = true; if ($('#pArsip')) $('#pArsip').hidden = true; $('#pSet2').hidden = false; settings($('#pSet2'), () => { $('#pPause').hidden = false; $('#pSet2').hidden = true; focusFirst('#pause'); }); focusFirst('#pause'); };
  if ($('#bArsip')) {
    $('#bArsip').onclick = () => {
      $('#pPause').hidden = true; $('#pSet2').hidden = true;
      const ar = $('#pArsip'); ar.hidden = false;
      $('#arsIsi').innerHTML = arsipHTML();
      focusFirst('#pause');
    };
  }
  if ($('#bArsipBack')) {
    $('#bArsipBack').onclick = () => { $('#pArsip').hidden = true; $('#pPause').hidden = false; focusFirst('#pause'); };
  }
  if (H.apply) H.apply(); toMenu(); requestAnimationFrame(loop);
}
