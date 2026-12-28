'use strict';
/* Kerangka umum: penyimpanan, setelan, teks, arsip, kartu cerita, menu, jeda, masukan, putaran utama.
   Gim mengisi objek H: start(lanjut), frame(dt), key(kode), menu(), readClose(), redraw(), blur(), arsipExtra(). */
const $ = s => document.querySelector(s), E = Engine, cam = E.cam;
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b, c, d) => Math.hypot(a - c, b - d), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), lerp = (a, b, t) => a + (b - a) * t;
const mem = Object.create(null);
const store = {
  get(k, d) {
    const kk = GAME.key + k;
    try { const v = localStorage.getItem(kk); if (v !== null) return JSON.parse(v); } catch (e) { }
    if (kk in mem) { try { return JSON.parse(mem[kk]); } catch (e) { } }
    return d;
  },
  set(k, v) {
    const kk = GAME.key + k, s = JSON.stringify(v);
    mem[kk] = s;
    try { localStorage.setItem(kk, s); } catch (e) { }
  },
  del(k) {
    const kk = GAME.key + k;
    delete mem[kk];
    try { localStorage.removeItem(kk); } catch (e) { }
  }
};
const opt = Object.assign({ vol: .8, sens: 1, bright: 1, q: 'auto', cap: true, soft: false, shake: true, hrtf: true, dif: 1, teks: 1, tunggu: false, tombol: 'auto', sensT: 1, getar: true, kidal: false, mutSatu: false, mutRedup: false, mutPanjang: false }, store.get('opt', {}));
const H = {}; let mode = 'menu', keys = {}, P = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0, mx: 0, my: 0 }, dt = 0, now = 0, locked = false, drag = false, jobs = [];

/* di HP layar tidak padam sendiri selama bermain, kalau perambannya mengizinkan */
const Layar = (() => {
  const HP = matchMedia('(pointer: coarse)').matches; let jaga = null;
  const aktifMode = () => mode === 'play' || mode === 'gambar' || mode === 'card' || mode === 'read';
  function terang() {
    if (!(HP || (typeof Kendali !== 'undefined' && Kendali.sentuh)) || !navigator.wakeLock || (jaga && !jaga.released)) return;
    if (!aktifMode() || document.hidden) return;
    try {
      navigator.wakeLock.request('screen').then(w => {
        jaga = w;
        w.addEventListener('release', () => { if (jaga === w) jaga = null; });
        if (!aktifMode() || document.hidden) gelap();
      }, () => { });
    } catch (e) { }
  }
  function gelap() {
    if (jaga) { try { jaga.release().catch(() => { }); } catch (e) { } jaga = null; }
  }
  return { terang, gelap };
})();

/* ---------- waktu permainan: ikut berhenti saat jeda ---------- */
const after = (t, f) => jobs.push({ t: now + t, f });
function runJobs() { for (let i = 0; i < jobs.length; i++) if (jobs[i].t <= now) { const j = jobs.splice(i--, 1)[0]; j.f(); } }

/* ---------- arsip cerita dan riwayat teks ---------- */
let cerita = [], teks = [];
function ingat(t) { if (!t || teks[teks.length - 1] === t) return; teks.push(t); if (teks.length > 18) teks.shift(); }
const aman = t => String(t).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));
function arsip() {
  const ekstra = H.arsipExtra ? H.arsipExtra() : '';
  return `<div id="ars">${ekstra}<h3>Cerita</h3>${cerita.length ? cerita.map(q => `<p>${q[0] ? `<b>${aman(q[0])}</b><br>` : ''}${aman(q[1]).replace(/\n/g, '<br>')}</p>`).join('') : '<p>Belum ada catatan cerita.</p>'}<h3>Yang baru terdengar</h3>${teks.length ? `<p>${teks.map(aman).join('<br>')}</p>` : '<p>Belum ada.</p>'}</div>`;
}

/* ---------- teks ---------- */
let capT = 0, sndT = 0, obT = '';
function show(id, on) { $(id).classList.toggle('on', on); }
/* di layar sentuh, nama tombol keyboard diganti nama tombol di layar */
const tx = t => (typeof Kendali !== 'undefined' && Kendali.sentuh) && t ? (GAME.sentuh || []).reduce((s, [a, b]) => s.replace(a, b), t) : t;
function ob(t) {
  const e = $('#ob'); if (!e) return;
  const s = t ? tx(t.replace('dengarkan langkah & pintu', 'simak langkah')) : '';
  if (s === obT) return;
  obT = s;
  e.innerHTML = s ? aman(s).replace(/\[([^\]]+)\]/g, (_, k) => `<b>${k}</b>`) : '';
  e.style.opacity = s ? 1 : 0;
}
function say(t, d) {
  t = tx(t);
  if (t && (mode === 'play' || mode === 'gambar')) ingat(t);
  const c = $('#cap'); c.classList.remove('tulis'); c.textContent = t; c.style.opacity = t ? 1 : 0; capT = d || Math.max(2.8, t.length * .068);
}
/* teks bunyi, dengan arah bila sumbernya diketahui */
function cue(t, x, z, d) {
  let a = '';
  if (x !== undefined && x !== null) { const r = wrap(Math.atan2(x - P.x, -(z - P.z)) - P.yaw), q = Math.abs(r); a = q < .6 ? ' ▲ depan' : q > 2.5 ? ' ▼ belakang' : r > 0 ? ' ► kanan' : ' ◄ kiri'; }
  const teksBunyi = '[' + t + ']' + a;
  ingat(teksBunyi);
  if (!opt.cap) return;
  const c = $('#snd'); c.textContent = teksBunyi; c.style.opacity = 1; sndT = d || 2.4;
}
function texts() { if (capT > 0 && (capT -= dt) <= 0) $('#cap').style.opacity = 0; if (sndT > 0 && (sndT -= dt) <= 0) $('#snd').style.opacity = 0; }
let pr = '', br = -1;
function prompt(t, bar = 0) { if (t !== pr) { pr = t; $('#pr').innerHTML = t ? '<span class="pr-box"><i class="c tl" aria-hidden="true"></i><i class="c tr" aria-hidden="true"></i><i class="c bl" aria-hidden="true"></i><i class="c br" aria-hidden="true"></i><i class="seal" aria-hidden="true"></i><b>E</b><em>' + aman(t) + '</em></span>' : ''; } const b = Math.round(bar * 50); if (b !== br) { br = b; $('#bar').style.display = b ? 'block' : 'none'; $('#bar i').style.width = b * 2 + '%'; } }

/* ---------- kartu cerita: [[judul, isi, detik, fn?, gbr?], ...] ---------- */
let deck = null;
function cards(list, done) {
  if (mode === 'read') show('#read', false);
  deck = { list, i: -1, t: 0, a: 0, done }; mode = 'card'; prompt(''); ob(''); $('#cap').style.opacity = $('#snd').style.opacity = 0; nextCard();
}
function nextCard() {
  if (deck && deck.kunci) return;
  const d = deck; if (!d) return;
  if (++d.i >= d.list.length) { deck = null; show('#card', false); mode = 'play'; Layar.terang(); d.done(); return; }
  const c = d.list[d.i], kc = $('#card canvas'), kg = kc.getContext('2d');
  $('#card').classList.toggle('gbr', !!c[4]);
  if (c[4]) { kg.setTransform(1, 0, 0, 1, 0, 0); kg.clearRect(0, 0, 600, 750); c[4](kg); }
  $('#card h2').textContent = c[0]; $('#card p').textContent = c[1];
  const sm = $('#card small'); if (sm) sm.textContent = opt.tunggu ? (Kendali.sentuh ? 'Ketuk untuk lanjut' : 'Tekan E atau Spasi untuk lanjut') : '';
  if (c[1] && !cerita.some(q => q[1] === c[1])) { cerita.push([c[0], c[1]]); if (cerita.length > 40) cerita.shift(); store.set('cerita', cerita); }
  d.t = c[2] || Math.max(3.4, 1.8 + c[1].length * .058); d.a = 0; if (c[3]) c[3](); show('#card', true);
}

/* ---------- menu, jeda, setelan ---------- */
const tab = id => { for (const p of ['pMain', 'pTant', 'pGal', 'pHow', 'pSet']) { const e = $('#' + p); if (e) e.hidden = p !== id; } };
function segarTant() {
  const n = ['mutSatu', 'mutRedup', 'mutPanjang'].filter(k => opt[k]).length;
  const b = $('#bTant'); if (b) b.textContent = n ? `Tantangan (${n})` : 'Tantangan';
  for (const k of ['mutSatu', 'mutRedup', 'mutPanjang']) { const e = $('#' + k); if (e) e.checked = !!opt[k]; }
}
function toMenu() {
  mode = 'menu'; Layar.gelap(); Kendali.lepas(); if (H.blur) H.blur(); jobs = []; deck = null;
  show('#card', false); show('#pause', false); show('#read', false); show('#akhir', false);
  document.body.classList.remove('gb'); show('#menu', true); $('#hud').classList.remove('on'); tab('pMain');
  prompt(''); ob(''); $('#cap').style.opacity = $('#snd').style.opacity = 0;
  if (document.pointerLockElement) document.exitPointerLock();
  $('#bCont').hidden = !store.get('save', null); segarTant(); H.menu();
}
function begin(cont) {
  cerita = cont ? store.get('cerita', []) : []; teks = [];
  if (!cont) store.del('cerita');
  opt.dif = +$('#dif').value; store.set('opt', opt);
  Snd.init(); Snd.hrtf = opt.hrtf; Snd.setVol(opt.vol); Snd.resume();
  document.activeElement && document.activeElement.blur();
  show('#menu', false); show('#pause', false); $('#hud').classList.add('on');
  jobs = []; keys = {}; lock(); mode = 'play'; Layar.terang(); H.start(cont);
}
function lock() {
  if (Kendali.sentuh) return;
  try { const p = $('#cv').requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { }
}
let was = 'play';
function pause() {
  if (mode !== 'play' && mode !== 'card' && mode !== 'gambar') return;
  was = mode; mode = 'pause'; Layar.gelap(); keys = {}; drag = false; Kendali.lepas(); if (H.blur) H.blur();
  show('#pause', true); $('#pPause').hidden = false; $('#pSet2').hidden = true; if ($('#pArsip')) $('#pArsip').hidden = true;
  Snd.suspend(); if (document.pointerLockElement) document.exitPointerLock();
}
function resume() {
  show('#pause', false); mode = was; Snd.resume();
  Layar.terang();
  if (mode === 'play') lock();
}
function read(html) {
  mode = 'read'; keys = {}; drag = false; Kendali.lepas(); if (H.blur) H.blur();
  $('#paper').innerHTML = tx(html); show('#read', true); $('#paper').scrollTop = 0; Snd.fx.paper(); prompt(''); ob('');
}
function unread() { show('#read', false); mode = 'play'; Layar.terang(); Snd.fx.paper(); if (H.readClose) H.readClose(); }
function apply(k) {
  if (!k || k === 'vol') Snd.setVol(opt.vol);
  if (!k || k === 'bright') E.setTone(opt.bright);
  if (!k || k === 'q') E.setQuality(opt.q);
  if (k === 'hrtf') Snd.hrtf = opt.hrtf;
  if (!k || k === 'teks') document.documentElement.style.setProperty('--ts', opt.teks || 1);
  if (!k || k === 'tombol' || k === 'kidal') Kendali.segar();
  if (mode === 'pause' && (k === 'bright' || k === 'q') && H.redraw) H.redraw();
}
const fmtOpt = (k, v) => Math.round(+v * 100) + '%';
function settings(el, back) {
  el.innerHTML = '';
  const row = (t, type, k, a = {}) => {
    const l = document.createElement('label');
    let valEl = null;
    if (type === 'range') {
      const sp = document.createElement('span'); sp.className = 'setLbl';
      const nm = document.createElement('span'); nm.textContent = t;
      valEl = document.createElement('em'); valEl.className = 'setVal'; valEl.textContent = fmtOpt(k, opt[k]);
      sp.append(nm, valEl); l.append(sp);
    } else l.append(t);
    let i;
    if (type === 'select') { i = document.createElement('select'); for (const [v, n] of a.o) i.add(new Option(n, v)); i.value = String(opt[k]); }
    else { i = document.createElement('input'); i.type = type; Object.assign(i, a); type === 'checkbox' ? i.checked = !!opt[k] : i.value = opt[k]; }
    i.oninput = () => {
      opt[k] = type === 'checkbox' ? i.checked : (type === 'range' || k === 'teks') ? +i.value : i.value;
      if (valEl) valEl.textContent = fmtOpt(k, opt[k]);
      store.set('opt', opt); apply(k);
    };
    l.append(i); el.append(l);
  };
  row('Volume', 'range', 'vol', { min: 0, max: 1, step: .05 });
  row('Kepekaan mouse', 'range', 'sens', { min: .2, max: 3, step: .1 });
  row('Kecerahan', 'range', 'bright', { min: .5, max: 2.4, step: .1 });
  row('Grafis', 'select', 'q', { o: [['auto', 'Otomatis'], ['darurat', 'Darurat (paling ringan)'], ['kentang', 'Kentang'], ['ringan', 'Ringan'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']] });
  row('Suara 3D (matikan jika tersendat)', 'checkbox', 'hrtf');
  row('Teks untuk bunyi penting', 'checkbox', 'cap');
  row('Ukuran teks', 'select', 'teks', { o: [['0.85', 'Kecil'], ['1', 'Biasa'], ['1.25', 'Besar'], ['1.5', 'Sangat besar']] });
  row('Kartu cerita menunggu tombol', 'checkbox', 'tunggu');
  row('Kejutan lebih lembut', 'checkbox', 'soft');
  row('Goyangan kamera', 'checkbox', 'shake');
  row('Tombol sentuh di layar', 'select', 'tombol', { o: [['auto', 'Otomatis'], ['on', 'Selalu tampil'], ['off', 'Sembunyikan']] });
  if (Kendali.sentuh) {
    row('Kepekaan sentuh', 'range', 'sensT', { min: .4, max: 2.4, step: .1 });
    row('Getar', 'checkbox', 'getar');
    row('Tukar sisi kiri dan kanan', 'checkbox', 'kidal');
  }
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
}

/* ---------- masukan ---------- */
document.addEventListener('pointerlockchange', () => { const l = !!document.pointerLockElement; if (locked && !l) { keys = {}; drag = false; P.strafe = 0; P.lari = false; Kendali.lepas(); if (H.blur) H.blur(); if (mode !== 'gambar') pause(); } locked = l; });
document.addEventListener('mousemove', e => {
  if (mode !== 'play' || !(locked || drag)) return; const k = .0021 * opt.sens, x = clamp(e.movementX, -180, 180), y = clamp(e.movementY, -180, 180);
  P.yaw += x * k; P.pitch = clamp(P.pitch - y * k, -1.3, 1.3); P.mx = clamp(P.mx - x * .0009, -.16, .16); P.my = clamp(P.my - y * .0009, -.12, .12);
});
addEventListener('mousedown', e => {
  if (mode === 'card') { if (deck && !deck.kunci && deck.a > .7) nextCard(); return; }
  if (e.target.id !== 'cv') return;
  if (mode === 'play' && !locked) { drag = true; lock(); }
  if (mode === 'play' && e.button === 2) { keys.Zoom = true; H.key('Mouse2'); }
  else if (mode === 'play' && e.button === 0 && locked) H.key('Mouse0');
});
addEventListener('mouseup', e => { drag = false; if (e.button === 2) { keys.Zoom = false; if (H.up && mode === 'play') H.up('Mouse2'); } });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (/^(Arrow|Space|Tab)/.test(e.code) && mode !== 'menu' && mode !== 'pause') e.preventDefault(); if (e.repeat) return;
  if (mode === 'read') { if (/^(KeyE|KeyJ|Escape|Enter|Space)$/.test(e.code)) unread(); else if (/^Arrow(Up|Down)$/.test(e.code)) $('#paper').scrollTop += e.code === 'ArrowDown' ? 90 : -90; return; }
  if (mode === 'menu') { if (e.code === 'Escape') tab('pMain'); return; }
  if (mode === 'pause') {
    if (e.code === 'Escape') {
      if (!$('#pSet2').hidden || ($('#pArsip') && !$('#pArsip').hidden)) {
        $('#pSet2').hidden = true; if ($('#pArsip')) $('#pArsip').hidden = true; $('#pPause').hidden = false;
      } else resume();
    }
    return;
  }
  if (mode === 'card') { if (e.code === 'Escape' && deck && !deck.kunci) pause(); else if (/^(KeyE|Enter|Space)$/.test(e.code) && deck && !deck.kunci && deck.a > .7) nextCard(); return; }
  if (mode !== 'play' && mode !== 'gambar') return;
  keys[e.code] = true; if (e.code === 'Escape' || e.code === 'KeyP') pause(); else H.key(e.code);
});
addEventListener('keyup', e => { keys[e.code] = false; if (H.up && (mode === 'play' || mode === 'gambar')) H.up(e.code); });
addEventListener('blur', () => { keys = {}; drag = false; pm = {}; P.strafe = 0; P.lari = false; Kendali.lepas(); if (H.blur) H.blur(); pause(); });
addEventListener('resize', () => { E.fit(); if (mode === 'pause' && H.redraw) H.redraw(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    keys = {}; drag = false; pm = {}; P.strafe = 0; P.lari = false; Kendali.lepas(); if (H.blur) H.blur(); Layar.gelap(); pause();
  } else if (mode !== 'menu' && mode !== 'pause' && mode !== 'akhir') {
    Layar.terang();
  }
  document.title = document.hidden && mode === 'pause' ? GAME.away : GAME.title;
});

/* gamepad: gerak pandang, dan memilih tombol menu dengan arah + A */
function look(x, y) { if (mode !== 'play') return; const k = .0021 * opt.sens; P.yaw += x * k; P.pitch = clamp(P.pitch - y * k, -1.3, 1.3); P.mx = clamp(P.mx - x * .0009, -.16, .16); P.my = clamp(P.my - y * .0009, -.12, .12); }
let pm = {};
function padMenu(g) {
  if (mode !== 'menu' && mode !== 'pause') { pm.a = pm.b = pm.s = 1; return false; }
  const b = i => !!(g.buttons[i] && g.buttons[i].pressed), x = g.axes[0] || 0, y = g.axes[1] || 0;
  const dn = b(13) || y > .6, up = b(12) || y < -.6, lt = b(14) || x < -.6, rt = b(15) || x > .6;
  const l = [...document.querySelectorAll((mode === 'menu' ? '#menu' : '#pause') + ' :is(button,select,input)')].filter(e => e.offsetParent && !e.disabled), i = l.indexOf(document.activeElement);
  if ((dn || up) && !pm.m && l.length) l[(i + (dn ? 1 : -1) + l.length) % l.length].focus(); pm.m = dn || up;
  const a = document.activeElement;
  if ((lt || rt) && !pm.h && a && a.type === 'range') {
    const st = +a.step || .05;
    a.value = clamp(+a.value + (rt ? st : -st), +a.min, +a.max);
    if (a.oninput) a.oninput();
  }
  pm.h = lt || rt;
  if (b(0) && !pm.a && a) a.click(); pm.a = b(0);
  if (b(1) && !pm.b) {
    if (mode === 'menu') tab('pMain');
    else if (mode === 'pause') {
      if (!$('#pSet2').hidden || ($('#pArsip') && !$('#pArsip').hidden)) {
        $('#pSet2').hidden = true; if ($('#pArsip')) $('#pArsip').hidden = true; $('#pPause').hidden = false;
      } else resume();
    }
  }
  pm.b = b(1);
  if (mode === 'pause' && b(9) && !pm.s) resume(); pm.s = b(9); return true;
}

/* ---------- putaran utama ---------- */
function step(d) {
  dt = clamp(d, .001, .05); if (mode === 'pause' || mode === 'read' || mode === 'akhir') return; texts();
  if (mode === 'card') { deck.t -= dt; deck.a += dt; if (deck.t <= 0 && !opt.tunggu) nextCard(); return; }
  now += dt; if (mode === 'play' || mode === 'gambar') runJobs(); if (mode === 'card') return;
  if (mode === 'play') { const k = 1 - Math.min(1, dt * 9); P.mx *= k; P.my *= k; }
  H.frame();
}
let last = 0;
function loop(t) {
  requestAnimationFrame(loop); const d = (t - last) / 1000; if (d < .0145) return; last = t;
  if (document.body.dataset.m !== mode) document.body.dataset.m = mode;
  Kendali.poll(d); const a = performance.now();
  try { step(d); } catch (e) { console.error(e); }
  if (mode === 'play' || mode === 'menu') E.tune(d, performance.now() - a);
}
function boot() {
  $('#bCont').onclick = () => begin(true); $('#bPlay').onclick = () => begin(false);
  if ($('#bTant')) $('#bTant').onclick = () => { segarTant(); tab('pTant'); };
  if ($('#bTantMain')) $('#bTantMain').onclick = () => begin(false);
  if ($('#bGal')) $('#bGal').onclick = () => { if (H.galeri) H.galeri(); tab('pGal'); };
  for (const k of ['mutSatu', 'mutRedup', 'mutPanjang']) {
    const e = $('#' + k); if (e) e.oninput = () => { opt[k] = !!e.checked; store.set('opt', opt); segarTant(); };
  }
  $('#bHow').onclick = () => tab('pHow'); $('#bSet').onclick = () => { settings($('#pSet'), () => tab('pMain')); tab('pSet'); };
  document.querySelectorAll('[data-back]').forEach(b => { b.onclick = () => tab('pMain'); });
  $('#dif').value = opt.dif; $('#bFull').onclick = $('#bFull2').onclick = Kendali.full;
  $('#bRes').onclick = resume; $('#bQuit').onclick = () => { if (H.quit) H.quit(); Snd.resume(); toMenu(); };
  addEventListener('pagehide', () => { if (mode !== 'menu' && mode !== 'akhir' && H.quit) H.quit(); });
  $('#bSet2').onclick = () => { $('#pPause').hidden = true; $('#pSet2').hidden = false; settings($('#pSet2'), () => { $('#pPause').hidden = false; $('#pSet2').hidden = true; }); };
  if ($('#bArsip')) $('#bArsip').onclick = () => {
    $('#pPause').hidden = true; const p = $('#pArsip'); p.hidden = false;
    p.innerHTML = arsip() + '<button id="bArsBack">Kembali</button>';
    $('#bArsBack').onclick = () => { p.hidden = true; $('#pPause').hidden = false; };
  };
  $('#card').addEventListener('touchend', e => { if (mode === 'card' && deck && !deck.kunci && deck.a > .7) { e.preventDefault(); nextCard(); } }, { passive: false });
  Kendali.init({ stick: true, look, buttons: GAME.touch, pad: GAME.pad, close: [['#read', 'KeyE']], menu: padMenu });
  E.init($('#cv')); apply(); toMenu(); requestAnimationFrame(loop);
}
/* jalan kaki dengan tombol; mengembalikan jarak tempuh */
function walkInput(sp, run) {
  P.yaw += ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 2.2; P.pitch = clamp(P.pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * dt * 1.4, -1.3, 1.3);
  let f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), pl = 1;
  const A = Kendali.an;
  if ((f || s) && A && (A.x || A.y)) { pl = clamp((Math.hypot(A.x, A.y) - .1) / .5, .35, 1); f = -A.y; s = A.x; }
  const l = Math.hypot(f, s), v = l ? (run ? run : sp * pl) * (f < -.3 ? .8 : 1) : 0;
  P.sp = (P.sp || 0) + (v - (P.sp || 0)) * Math.min(1, dt * 10);
  P.strafe = (P.strafe || 0) + ((l ? s / Math.max(1, l) : 0) - (P.strafe || 0)) * Math.min(1, dt * 9);
  P.lari = !!(run && l > .2 && f >= -.2);
  if (l) { P.dx = (Math.sin(P.yaw) * f + Math.cos(P.yaw) * s) / l; P.dz = (-Math.cos(P.yaw) * f + Math.sin(P.yaw) * s) / l; }
  P.x += (P.dx || 0) * P.sp * dt; P.z += (P.dz || 0) * P.sp * dt; return l;
}
/* sasaran yang ditunjuk pandangan: [{x,y,z,r,t,f,hold?}] */
function aim(list, minC = .86) {
  let b = null, q = 0; const cp = Math.cos(P.pitch), fx = Math.sin(P.yaw) * cp, fy = Math.sin(P.pitch), fz = -Math.cos(P.yaw) * cp;
  for (const o of list) { const dx = o.x - P.x, dy = o.y - P.y, dz = o.z - P.z, h = Math.hypot(dx, dz); if (h > o.r) continue; const d = Math.hypot(h, dy) || 1, c = (dx * fx + dy * fy + dz * fz) / d, m = o.c || (d < 1 ? minC - .2 : minC); if (c > m && c - m > q - (o.pri || 0)) { q = c - m + (o.pri || 0); b = o; } } return b;
}
