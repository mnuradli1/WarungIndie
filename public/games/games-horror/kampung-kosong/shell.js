'use strict';
/* Kerangka umum: penyimpanan aman, setelan, arsip cerita/bunyi, WakeLock, teks, kartu cerita, menu, jeda, masukan, putaran utama.
   Gim mengisi objek H: start(lanjut), frame(dt), key(kode), menu(), readClose(), redraw(). */
const $ = s => document.querySelector(s), E = Engine, cam = E.cam;
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b, c, d) => Math.hypot(a - c, b - d), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), lerp = (a, b, t) => a + (b - a) * t;

/* penyimpanan aman: tetap berfungsi di memori bila localStorage diblokir atau penuh */
const memStore = Object.create(null);
const store = {
  get(k, d) {
    const fk = GAME.key + k;
    try { const v = localStorage.getItem(fk); if (v !== null) return JSON.parse(v); } catch (e) { }
    return fk in memStore ? memStore[fk] : d;
  },
  set(k, v) {
    const fk = GAME.key + k; memStore[fk] = v;
    try { localStorage.setItem(fk, JSON.stringify(v)); } catch (e) { }
  },
  del(k) {
    const fk = GAME.key + k; delete memStore[fk];
    try { localStorage.removeItem(fk); } catch (e) { }
  }
};

const opt = Object.assign({
  vol: .8, sens: 1, bright: 1, q: 'auto', gpu: true,
  cap: true, teks: '1', tunggu: false, soft: false, shake: true,
  hrtf: !(typeof navigator !== 'undefined' && navigator.deviceMemory <= 3),
  tog: false, tch: 'auto', penuh: true,
  mutSenter: false, mutKabut: false, mutSatu: false
}, store.get('opt', {}));

const H = {};
let mode = 'menu', keys = {}, P = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0, mx: 0, my: 0 };
let dt = 0, now = 0, locked = false, drag = false, jobs = [];

/* ---------- waktu permainan: ikut berhenti saat jeda ---------- */
const after = (t, f) => jobs.push({ t: now + t, f });
function runJobs() { for (let i = 0; i < jobs.length; i++) if (jobs[i].t <= now) { const j = jobs.splice(i--, 1)[0]; j.f(); } }

/* ---------- WakeLock layar HP: jaga layar menyala saat bermain, lepas saat jeda/menu/tersembunyi ---------- */
let jagaLayar = null, jagaMinta = false;
function terang() {
  if (typeof navigator === 'undefined' || !navigator.wakeLock || document.hidden || jagaMinta || (jagaLayar && !jagaLayar.released)) return;
  if (typeof Sentuh !== 'undefined' && !Sentuh.ada && !Sentuh.on) return;
  jagaMinta = true;
  try {
    navigator.wakeLock.request('screen').then(w => {
      jagaMinta = false;
      jagaLayar = w;
      if (w && w.addEventListener) w.addEventListener('release', () => { if (jagaLayar === w) jagaLayar = null; });
      if (document.hidden || (mode !== 'play' && mode !== 'card' && mode !== 'read')) gelap();
    }, () => { jagaMinta = false; });
  } catch (e) { jagaMinta = false; }
}
function gelap() {
  if (jagaLayar) { try { jagaLayar.release().catch(() => { }); } catch (e) { } jagaLayar = null; }
}

/* ---------- arsip cerita dan bunyi yang baru terdengar ---------- */
let cerita = [], riwayat = [];
const aman = t => String(t).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));
function ingat(t) {
  if (!t || riwayat[riwayat.length - 1] === t) return;
  riwayat.push(t); if (riwayat.length > 24) riwayat.shift();
}
function arsip() {
  const cHtml = cerita.length
    ? cerita.map(q => `<p>${q[0] ? `<b>${aman(q[0])}</b><br>` : ''}${aman(q[1]).replace(/\n/g, '<br>')}</p>`).join('')
    : '<p>Belum ada catatan cerita.</p>';
  const rHtml = riwayat.length
    ? `<p>${riwayat.map(aman).join('<br>')}</p>`
    : '<p>Belum ada suara atau ingatan yang tercatat.</p>';
  return `<div class="ars"><h3>Arsip Cerita</h3>${cHtml}<h3>Yang Baru Terdengar</h3>${rHtml}</div>`;
}

/* ---------- teks ---------- */
let capT = 0, sndT = 0, obT = '';
function show(id, on) { $(id).classList.toggle('on', on); }
function obTip(t) {
  const e = $('#ob'); if (!e) return;
  const s = t ? Sentuh.teks(t) : '';
  if (s === obT) return;
  obT = s;
  e.innerHTML = s ? s.replace(/\[([^\]]+)\]/g, (a, k) => '<b>' + aman(k) + '</b>') : '';
  e.style.opacity = s ? 1 : 0;
}
function say(t, d) {
  t = Sentuh.teks(t);
  if (t && mode === 'play') ingat(t);
  const c = $('#cap'); c.textContent = t; c.style.opacity = t ? 1 : 0;
  capT = d || Math.max(2.8, t.length * .068);
}
/* teks bunyi, dengan arah bila sumbernya diketahui */
function cue(t, x, z, d) {
  if (!opt.cap) return;
  let a = '';
  if (x !== undefined && x !== null) {
    const r = wrap(Math.atan2(x - P.x, -(z - P.z)) - P.yaw), q = Math.abs(r);
    a = q < .6 ? ' ▲ depan' : q > 2.5 ? ' ▼ belakang' : r > 0 ? ' ► kanan' : ' ◄ kiri';
  }
  const msg = '[' + Sentuh.teks(t) + ']' + a;
  const c = $('#snd'); c.textContent = msg; c.style.opacity = 1; sndT = d || 2.4;
  if (mode === 'play') ingat(msg);
}
function texts() {
  if (capT > 0 && (capT -= dt) <= 0) $('#cap').style.opacity = 0;
  if (sndT > 0 && (sndT -= dt) <= 0) $('#snd').style.opacity = 0;
}
let pr = '', br = -1;
function prompt(t, bar = 0) {
  if (t !== pr) { pr = t; $('#pr').innerHTML = t ? '<b>E</b>' + Sentuh.teks(t) : ''; }
  const b = Math.round(bar * 50);
  if (b !== br) { br = b; $('#bar').style.display = b ? 'block' : 'none'; $('#bar i').style.width = b * 2 + '%'; }
}

/* ---------- kartu cerita: [[judul, isi, detik, fn?], ...] ---------- */
let deck = null;
function cards(list, done) {
  keys = {}; drag = false; if (typeof Sentuh !== 'undefined') Sentuh.lepas();
  const vm = $('#vm'); if (vm) vm.style.display = 'none';
  obTip('');
  deck = { list, i: -1, t: 0, a: 0, done }; mode = 'card'; prompt('');
  $('#cap').style.opacity = $('#snd').style.opacity = 0;
  nextCard();
}
function nextCard() {
  const d = deck; if (!d) return;
  if (++d.i >= d.list.length) { deck = null; show('#card', false); mode = 'play'; d.done(); return; }
  const c = d.list[d.i], isi = Sentuh.teks(c[1] || '');
  $('#card h2').textContent = c[0]; $('#card p').textContent = isi;
  const hint = $('#card small');
  if (hint) hint.textContent = opt.tunggu ? (Sentuh.on ? 'Ketuk layar untuk lanjut' : 'Tekan E, Spasi, atau klik untuk lanjut') : '';
  d.t = c[2] || Math.max(3.4, 1.8 + isi.length * .058); d.a = 0;
  if (isi && !c[4] && !cerita.some(q => q[1] === isi)) {
    cerita.push([c[0] || '', isi]);
    if (cerita.length > 40) cerita.shift();
    store.set('cerita', cerita);
  }
  if (c[3]) c[3]();
  show('#card', true);
  for (const e of ['#card h2', '#card p']) { const q = $(e); q.style.animation = 'none'; q.offsetWidth; q.style.animation = ''; }
}

/* ---------- menu, jeda, setelan ---------- */
const REDUCED_MOTION = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function veilFlash() {
  const v = $('#veil'); if (!v || REDUCED_MOTION()) return;
  v.classList.add('on'); v.offsetWidth;
  requestAnimationFrame(() => requestAnimationFrame(() => v.classList.remove('on')));
}
const tab = id => {
  for (const p of ['pMain', 'pHow', 'pSet', 'pTan']) {
    const el = $('#' + p); if (!el) continue;
    const on = p === id; el.hidden = !on;
    if (on) { el.classList.remove('tabFade'); el.offsetWidth; el.classList.add('tabFade'); }
  }
  $('#menu').scrollTop = $('#menu .box').scrollTop = 0;
};
const pTab = id => {
  for (const p of ['pPause', 'pSet2', 'pArs']) {
    const el = $('#' + p); if (!el) continue;
    const on = p === id; el.hidden = !on;
    if (on) { el.classList.remove('tabFade'); el.offsetWidth; el.classList.add('tabFade'); }
  }
  $('#pause').scrollTop = $('#pause .box').scrollTop = 0;
};
function toMenu() {
  const wasInGame = mode !== 'menu';
  mode = 'menu'; jobs = []; deck = null; keys = {}; drag = false;
  if (typeof Sentuh !== 'undefined') Sentuh.lepas();
  const vm = $('#vm'); if (vm) vm.style.display = 'none';
  gelap(); document.title = GAME.title;
  show('#card', false); show('#pause', false); show('#read', false); show('#menu', true);
  $('#hud').classList.remove('on'); tab('pMain'); prompt(''); obTip('');
  $('#cap').style.opacity = $('#snd').style.opacity = 0;
  if (document.pointerLockElement) document.exitPointerLock();
  $('#bCont').hidden = !store.get('save', null);
  $('#bPlay').sure = false; $('#bPlay').textContent = 'Mulai';
  const tp = $('#bTanPlay'), bh = $('#bHari');
  if (tp) { tp.sure = false; tp.textContent = 'Mulai Tantangan'; }
  if (bh) { bh.sure = false; bh.textContent = 'Tantangan Harian'; }
  H.menu();
  if (wasInGame) veilFlash();
}
function begin(cont, opsi) {
  if (document.activeElement) document.activeElement.blur();
  cerita = cont ? store.get('cerita', []) : []; riwayat = [];
  if (!cont) store.del('cerita');
  Snd.init(); Snd.hrtf = opt.hrtf; Snd.setVol(opt.vol); Snd.resume();
  veilFlash();
  show('#menu', false); show('#pause', false); $('#hud').classList.add('on');
  jobs = []; keys = {}; drag = false;
  lock(); Sentuh.penuh(); mode = 'play'; terang();
  H.start(cont, opsi);
}
function lock() {
  if (Sentuh.on) return;
  try { const p = $('#cv').requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { }
}
let was = 'play';
function pause() {
  if (mode !== 'play' && mode !== 'card') return;
  was = mode; mode = 'pause'; keys = {}; drag = false;
  if (typeof Sentuh !== 'undefined') Sentuh.lepas();
  gelap();
  show('#pause', true); pTab('pPause');
  Snd.suspend();
  if (document.pointerLockElement) document.exitPointerLock();
}
function resume() {
  if (document.activeElement) document.activeElement.blur();
  show('#pause', false); mode = was; Snd.resume(); lock(); Sentuh.penuh(); terang();
}
function read(html) {
  mode = 'read'; keys = {}; drag = false; if (typeof Sentuh !== 'undefined') Sentuh.lepas();
  const vm = $('#vm'); if (vm) vm.style.display = 'none';
  $('#paper').innerHTML = Sentuh.teks(html);
  if (Sentuh.on) {
    const b = document.createElement('button'); b.className = 'tutup'; b.textContent = 'Tutup'; b.onclick = unread;
    $('#paper').prepend(b);
  }
  $('#paper').scrollTop = 0;
  show('#read', true); Snd.fx.paper(); prompt('');
}
function unread() {
  show('#read', false); mode = 'play';
  if (!locked) lock();
  Snd.fx.paper();
  if (H.readClose) H.readClose();
}
function apply(k) {
  if (!k || k === 'vol') Snd.setVol(opt.vol);
  if (!k || k === 'bright') E.setTone(opt.bright);
  if (!k || k === 'q') E.setQuality(opt.q);
  if (k === 'hrtf') Snd.hrtf = opt.hrtf;
  if (!k || k === 'teks') document.documentElement.style.setProperty('--t', opt.teks || '1');
  if ((!k || k === 'gpu') && typeof Sinar !== 'undefined') Sinar.hidup = opt.gpu !== false;
  if (k === 'cap' && !opt.cap) { sndT = 0; $('#snd').style.opacity = 0; $('#snd').textContent = ''; }
  if (mode === 'pause' && H.redraw && (k === 'bright' || k === 'q' || k === 'gpu')) H.redraw();
}
function settings(el, back) {
  el.innerHTML = '';
  const fmtPct = v => Math.round(+v * 100) + '%';
  const row = (t, type, k, a = {}) => {
    const l = document.createElement('label'); l.append(t); let i, out = null;
    if (type === 'select') { i = document.createElement('select'); for (const [v, n] of a.o) i.add(new Option(n, v)); i.value = String(opt[k]); l.append(i); }
    else if (type === 'range') {
      const w = document.createElement('span'); w.className = 'rWrap';
      i = document.createElement('input'); i.type = 'range'; Object.assign(i, a); i.value = opt[k];
      out = document.createElement('output'); out.className = 'rVal'; out.textContent = fmtPct(opt[k]);
      w.append(i, out); l.append(w);
    } else { i = document.createElement('input'); i.type = type; Object.assign(i, a); i.checked = !!opt[k]; l.append(i); }
    i.oninput = () => {
      opt[k] = type === 'checkbox' ? i.checked : type === 'range' ? +i.value : i.value;
      if (out) out.textContent = fmtPct(opt[k]);
      store.set('opt', opt); apply(k); if (k === 'tch') Sentuh.terap();
    };
    el.append(l);
  };
  row('Volume', 'range', 'vol', { min: 0, max: 1, step: .05 });
  row(Sentuh.on ? 'Kepekaan menoleh' : 'Kepekaan mouse', 'range', 'sens', { min: .2, max: 3, step: .1 });
  row('Kecerahan', 'range', 'bright', { min: .5, max: 2.4, step: .1 });
  row('Grafis', 'select', 'q', { o: [['auto', 'Otomatis'], ['darurat', 'Darurat (paling ringan)'], ['kentang', 'Kentang'], ['ringan', 'Ringan'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']] });
  if (typeof Sinar !== 'undefined') row(Sinar.tersedia ? 'Cahaya GPU (bayangan & debu)' : 'Cahaya GPU (tidak tersedia)', 'checkbox', 'gpu', Sinar.tersedia ? {} : { disabled: true });
  row('Suara 3D (matikan jika tersendat)', 'checkbox', 'hrtf');
  row('Teks bunyi berarah', 'checkbox', 'cap');
  row('Ukuran teks', 'select', 'teks', { o: [['0.85', 'Kecil'], ['1', 'Biasa'], ['1.25', 'Besar'], ['1.5', 'Sangat besar']] });
  row('Kartu cerita menunggu tombol', 'checkbox', 'tunggu');
  row('Kejutan lebih lembut', 'checkbox', 'soft');
  row('Goyangan kamera', 'checkbox', 'shake');
  if (!Sentuh.on || GAME.tombol.some(t => t[0] === 'Space')) row(Sentuh.on ? 'Tombol Pejam: tekan sekali, tidak ditahan' : 'Spasi dan Shift: tekan sekali, tidak ditahan', 'checkbox', 'tog');
  if (Sentuh.ada) {
    row('Kontrol layar sentuh', 'select', 'tch', { o: [['auto', 'Otomatis'], ['nyala', 'Selalu tampil'], ['mati', 'Mati']] });
    if (Sentuh.on && document.documentElement.requestFullscreen) row('Layar penuh, posisi mendatar', 'checkbox', 'penuh');
  }
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
}

/* ---------- masukan ---------- */
/* satu jalur untuk keyboard dan tombol di layar */
function ketuk(c) { keys[c] = true; if (c === 'Escape' || c === 'KeyP') pause(); else H.key(c); }
function angkat(c) { keys[c] = false; if (H.up && mode === 'play') H.up(c); }
function toleh(x, y, s) { const k = s * opt.sens; P.yaw += x * k; P.pitch = clamp(P.pitch - y * k, -1.3, 1.3); P.mx = clamp(P.mx - x * .0009, -.16, .16); P.my = clamp(P.my - y * .0009, -.12, .12); }

document.addEventListener('pointerlockchange', () => {
  const l = !!document.pointerLockElement;
  if (!l) { keys = {}; drag = false; if (typeof Sentuh !== 'undefined') Sentuh.lepas(); }
  if (locked && !l && mode === 'play') pause();
  locked = l;
});
document.addEventListener('mousemove', e => {
  if (mode !== 'play' || !(locked || drag)) return;
  toleh(clamp(e.movementX, -180, 180), clamp(e.movementY, -180, 180), .0021);
});
addEventListener('mousedown', e => {
  if (mode === 'card') { if (deck && deck.a > .7) nextCard(); return; }
  if (e.target.id !== 'cv') return;
  if (mode === 'play' && !locked) { drag = true; lock(); }
  if (mode === 'play' && e.button === 2) keys.Zoom = true;
});
addEventListener('touchstart', () => { if (mode === 'card' && deck && deck.a > .7) nextCard(); }, { passive: true });
addEventListener('mouseup', () => { drag = false; keys.Zoom = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (/^(Arrow|Space|Tab)/.test(e.code) && mode !== 'menu' && mode !== 'pause') e.preventDefault();
  if (e.repeat) return;
  if (mode === 'read') {
    if (/^(KeyE|KeyJ|Escape|Enter|Space)$/.test(e.code)) unread();
    else if (/^Arrow(Up|Down)$/.test(e.code)) $('#paper').scrollTop += e.code === 'ArrowDown' ? 90 : -90;
    return;
  }
  if (mode === 'pause') {
    if (e.code === 'Escape') {
      if ($('#pPause').hidden) pTab('pPause'); else resume();
    }
    return;
  }
  if (mode === 'card') { if (e.code === 'Escape') pause(); else if (/^(KeyE|Enter|Space)$/.test(e.code) && deck && deck.a > .7) nextCard(); return; }
  if (mode !== 'play') return;
  if (opt.tog && /^(Space|Shift)/.test(e.code)) { keys[e.code] = !keys[e.code]; return; }
  ketuk(e.code);
});
addEventListener('keyup', e => { if (opt.tog && /^(Space|Shift)/.test(e.code)) return; angkat(e.code); });
addEventListener('blur', () => { keys = {}; drag = false; if (typeof Sentuh !== 'undefined') Sentuh.lepas(); pause(); });
addEventListener('pagehide', () => {
  if ((mode === 'play' || mode === 'pause' || mode === 'read') && H.quit) H.quit();
  keys = {}; drag = false; if (typeof Sentuh !== 'undefined') Sentuh.lepas(); gelap(); Snd.suspend();
});
addEventListener('resize', () => E.fit());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    keys = {}; drag = false; if (typeof Sentuh !== 'undefined') Sentuh.lepas();
    gelap();
    if (mode === 'play' || mode === 'card') pause();
    else Snd.suspend();
    document.title = (mode === 'pause' || mode === 'read') ? GAME.away : GAME.title;
  } else {
    document.title = GAME.title;
    if (mode !== 'pause') {
      Snd.resume();
      if (mode === 'play' || mode === 'card' || mode === 'read') terang();
    }
  }
});

/* ---------- putaran utama ---------- */
let nol = 0, kl = false;
function step(d) {
  dt = clamp(d, .001, .05);
  if (mode === 'pause' || mode === 'read') return;
  texts();
  if (mode === 'card') { deck.t -= dt; deck.a += dt; if (deck.t <= 0 && !opt.tunggu) nextCard(); return; }
  now += dt;
  if (mode === 'play') runJobs();
  if (mode === 'card') return;
  if (mode === 'play') {
    const c = !locked && !drag && !Sentuh.on && (nol += dt) > 1.2;
    if (locked) nol = 0;
    if (c !== kl) { kl = c; $('#klik').style.display = c ? 'block' : 'none'; }
    const k = 1 - Math.min(1, dt * 9); P.mx *= k; P.my *= k;
    Sentuh.frame();
  }
  H.frame();
}
let last = 0, due = 0;
/* paling cepat 60 gambar per detik di layar berapa pun; jatah waktunya dihitung kumulatif supaya layar 75/144 Hz tetap mulus */
function loop(t) {
  requestAnimationFrame(loop);
  if (t < due - 1.5) return;
  due = Math.max(due + 16.667, t - 4);
  const d = last ? (t - last) / 1000 : 0.016; last = t;
  const a = performance.now();
  try { if (typeof Sentuh !== 'undefined' && Sentuh.poll) Sentuh.poll(Math.min(.05, d)); step(d); } catch (e) { console.error(e); }
  if (mode === 'play' || mode === 'menu') E.tune(d, performance.now() - a);
}
function boot() {
  $('#bCont').onclick = () => begin(true);
  $('#bPlay').onclick = e => {
    const b = e.currentTarget;
    if (store.get('save', null) && !b.sure) { b.sure = true; b.textContent = 'Hapus simpanan?'; return; }
    begin(false);
  };
  $('#bHow').onclick = () => tab('pHow');
  $('#bSet').onclick = () => { settings($('#pSet'), () => tab('pMain')); tab('pSet'); };
  if ($('#bTan')) {
    const syncM = () => {
      for (const k of ['mutSenter', 'mutKabut', 'mutSatu']) {
        const el = $('#' + k);
        if (el) el.checked = !!opt[k];
      }
      if (H.syncTan) H.syncTan();
    };
    for (const k of ['mutSenter', 'mutKabut', 'mutSatu']) {
      const el = $('#' + k);
      if (el) el.oninput = () => { opt[k] = !!el.checked; store.set('opt', opt); if (H.syncTan) H.syncTan(); };
    }
    $('#bTan').onclick = () => {
      syncM();
      const tp = $('#bTanPlay'), bh = $('#bHari');
      if (tp) { tp.sure = false; tp.textContent = 'Mulai dengan tantangan'; }
      if (bh) { bh.sure = false; bh.textContent = 'Tantangan Harian'; }
      tab('pTan');
    };
    if ($('#bTanBack')) $('#bTanBack').onclick = () => { if (H.syncTan) H.syncTan(); tab('pMain'); };
    if ($('#bTanPlay')) $('#bTanPlay').onclick = e => {
      const b = e.currentTarget;
      if (store.get('save', null) && !b.sure) { b.sure = true; b.textContent = 'Simpanan lama akan hilang. Mulai?'; return; }
      begin(false, { harian: false });
    };
    if ($('#bHari')) $('#bHari').onclick = e => {
      const b = e.currentTarget;
      if (store.get('save', null) && !b.sure) { b.sure = true; b.textContent = 'Simpanan lama akan hilang. Mulai harian?'; return; }
      begin(false, { harian: true });
    };
  }
  $('[data-back]').onclick = () => tab('pMain');
  $('#bRes').onclick = resume;
  $('#bQuit').onclick = () => { if (H.quit) H.quit(); Snd.resume(); toMenu(); };
  $('#bSet2').onclick = () => { settings($('#pSet2'), () => pTab('pPause')); pTab('pSet2'); };
  $('#bArs').onclick = () => {
    $('#pArs').innerHTML = arsip() + '<button id="bArsBack">Kembali</button>';
    $('#bArsBack').onclick = () => pTab('pPause');
    pTab('pArs');
  };
  E.init($('#cv'));
  if (typeof Sinar !== 'undefined') Sinar.siap();
  apply();
  Sentuh.init();
  toMenu();
  requestAnimationFrame(loop);
}
/* jalan kaki dengan tombol; mengembalikan jarak tempuh */
function walkInput(sp, run) {
  P.yaw += ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 2.2;
  P.pitch = clamp(P.pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * dt * 1.4, -1.3, 1.3);
  const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) + (P.jy || 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (P.jx || 0);
  const l = Math.hypot(f, s), v = l ? (run ? run : sp) * (f < 0 ? .8 : 1) * Math.min(1, l) : 0;
  P.sp = (P.sp || 0) + (v - (P.sp || 0)) * Math.min(1, dt * 10);
  if (l) { P.dx = (Math.sin(P.yaw) * f + Math.cos(P.yaw) * s) / l; P.dz = (-Math.cos(P.yaw) * f + Math.sin(P.yaw) * s) / l; }
  P.x += (P.dx || 0) * P.sp * dt; P.z += (P.dz || 0) * P.sp * dt; return l;
}
/* sasaran yang ditunjuk pandangan: [{x,y,z,r,t,f,hold?}] */
function aim(list, minC = .86) {
  let b = null, q = 0;
  const cp = Math.cos(P.pitch), fx = Math.sin(P.yaw) * cp, fy = Math.sin(P.pitch), fz = -Math.cos(P.yaw) * cp;
  for (const o of list) {
    const dx = o.x - P.x, dy = o.y - P.y, dz = o.z - P.z, h = Math.hypot(dx, dz);
    if (h > o.r) continue;
    const d = Math.hypot(h, dy) || 1, c = (dx * fx + dy * fy + dz * fz) / d, m = o.c || (d < 1 ? minC - .2 : minC);
    if (c > m && c - m > q - (o.pri || 0)) { q = c - m + (o.pri || 0); b = o; }
  }
  return b;
}
