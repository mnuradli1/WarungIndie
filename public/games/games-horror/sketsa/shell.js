'use strict';
/* Kerangka umum: penyimpanan, setelan, teks, kartu cerita, menu, jeda, masukan, putaran utama.
   Gim mengisi objek H: start(lanjut), frame(dt), key(kode), menu(), readClose(), preview(), arsip(). */
const $ = s => document.querySelector(s), E = Engine, cam = E.cam;
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b, c, d) => Math.hypot(a - c, b - d), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), lerp = (a, b, t) => a + (b - a) * t;
const mem = {};
const store = {
  get(k, d) {
    const fk = GAME.key + k;
    try { const v = localStorage.getItem(fk); if (v !== null) return JSON.parse(v); } catch (e) { }
    if (fk in mem) { try { return JSON.parse(mem[fk]); } catch (e) { } }
    return d;
  },
  set(k, v) {
    const fk = GAME.key + k, s = JSON.stringify(v);
    mem[fk] = s;
    try { localStorage.setItem(fk, s); } catch (e) { }
  },
  del(k) {
    const fk = GAME.key + k;
    delete mem[fk];
    try { localStorage.removeItem(fk); } catch (e) { }
  }
};
const opt = Object.assign({ vol: .8, sens: 1, bright: 1, q: 'auto', gpu: true, teks: 1, cap: true, soft: false, shake: true, hrtf: true, dif: 1, tombol: 'auto', sensT: 1, getar: true, kidal: false, mutSatu: false, mutRedup: false, mutTanpaHapus: false }, store.get('opt', {}));
const H = {}; let mode = 'menu', keys = {}, P = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0, mx: 0, my: 0 }, dt = 0, now = 0, locked = false, drag = false, jobs = [];

/* ---------- waktu permainan: ikut berhenti saat jeda ---------- */
const after = (t, f) => jobs.push({ t: now + t, f });
function runJobs() { for (let i = 0; i < jobs.length; i++) if (jobs[i].t <= now) { const j = jobs.splice(i--, 1)[0]; j.f(); } }

/* ---------- teks ---------- */
let capT = 0, sndT = 0, obT = 0; const riwayatBunyi = [];
function show(id, on) { $(id).classList.toggle('on', on); }
/* di layar sentuh, nama tombol keyboard diganti nama tombol di layar */
const tx = t => Kendali.sentuh && t ? (GAME.sentuh || []).reduce((s, [a, b]) => s.replace(a, b), t) : t;
function say(t, d) { t = tx(t); const c = $('#cap'); c.classList.remove('tulis'); c.textContent = t; c.style.opacity = t ? 1 : 0; capT = d || Math.max(2.8, t.length * .068); }
/* panduan diegetik singkat di permainan pertama */
function ob(t, d = 14) { const c = $('#ob'); if (!c) return; t = tx(t || ''); c.textContent = t; c.style.opacity = t ? 1 : 0; obT = t ? d : 0; }
/* teks bunyi, dengan arah bila sumbernya diketahui; selalu dicatat untuk Arsip di jeda */
function cue(t, x, z, d) {
  let a = '';
  if (x !== undefined && x !== null) { const r = wrap(Math.atan2(x - P.x, -(z - P.z)) - P.yaw), q = Math.abs(r); a = q < .6 ? ' ▲ depan' : q > 2.5 ? ' ▼ belakang' : r > 0 ? ' ► kanan' : ' ◄ kiri'; }
  const teks = '[' + t + ']' + a;
  if (!riwayatBunyi.length || riwayatBunyi[0].t !== teks || now - riwayatBunyi[0].w > 2) { riwayatBunyi.unshift({ t: teks, w: now }); if (riwayatBunyi.length > 10) riwayatBunyi.pop(); }
  if (!opt.cap) return;
  const c = $('#snd'); c.textContent = teks; c.style.opacity = 1; sndT = d || 2.4;
}
function arsipBunyi() { return riwayatBunyi.slice(); }
function texts() { if (capT > 0 && (capT -= dt) <= 0) $('#cap').style.opacity = 0; if (sndT > 0 && (sndT -= dt) <= 0) $('#snd').style.opacity = 0; if (obT > 0 && (obT -= dt) <= 0) { const c = $('#ob'); if (c) c.style.opacity = 0; } }
let pr = '', br = -1;
function prompt(t, bar = 0, k = "E") {
  if (t !== pr) {
    pr = t;
    if (!t) $("#pr").innerHTML = '';
    else {
      const th = /^Tahan:\s*/i.test(t), isi = th ? t.replace(/^Tahan:\s*/i, '') : t;
      $("#pr").innerHTML = `<span><b>${k}</b>${isi}${th ? '<em>tahan</em>' : ''}</span>`;
    }
  }
  const b = Math.round(bar * 50); if (b !== br) { br = b; $('#bar').style.display = b ? 'block' : 'none'; $('#bar i').style.width = b * 2 + '%'; }
}

/* ---------- kartu cerita: [[judul, isi, detik], ...] ---------- */
let deck = null;
function cards(list, done) { if (mode === 'read') { show('#read', false); read.hidup = false; document.body.classList.remove('hidup'); } deck = { list, i: -1, t: 0, a: 0, done }; mode = 'card'; prompt(''); ob(''); $('#cap').style.opacity = $('#snd').style.opacity = 0; if (typeof Kantor !== 'undefined' && Kantor.bersihVM) Kantor.bersihVM(); nextCard(); }
function nextCard() { if (deck && deck.kunci) return;
  const d = deck; if (++d.i >= d.list.length) { deck = null; show('#card', false); mode = 'play'; d.done(); return; }
  const c = d.list[d.i], kc = $('#card canvas'), kg = kc.getContext('2d'); $('#card').classList.toggle('gbr', !!c[4]); if (c[4]) { kg.setTransform(1, 0, 0, 1, 0, 0); kg.clearRect(0, 0, 600, 750); c[4](kg); } $('#card h2').textContent = c[0]; $('#card p').textContent = c[1]; d.t = c[2] || Math.max(3.4, 1.8 + c[1].length * .058); d.a = 0; if (c[3]) c[3](); show('#card', true);
}

/* ---------- menu, jeda, setelan ---------- */
const tab = id => { for (const p of ['pMain', 'pHow', 'pSatu', 'pGal', 'pTant', 'pSet']) { const e = $('#' + p); if (e) e.hidden = p !== id; } };
function toMenu() { mode = 'menu'; jobs = []; deck = null; riwayatBunyi.length = 0; show('#card', false); show('#pause', false); show('#read', false); show('#akhir', false); document.body.classList.remove('gb', 'hidup'); show('#menu', true); $('#hud').classList.remove('on'); tab('pMain'); prompt(''); ob(''); $('#cap').style.opacity = $('#snd').style.opacity = 0; $('#cap').textContent = $('#snd').textContent = ''; if (typeof Kantor !== 'undefined' && Kantor.bersihVM) Kantor.bersihVM(); Kendali.lepas(); Kendali.gelap(); if (document.pointerLockElement) document.exitPointerLock(); $('#bCont').hidden = !store.get('save', null); H.menu(); }
function begin(cont) { opt.dif = +$('#dif').value; store.set('opt', opt); Snd.init(); Snd.hrtf = opt.hrtf; Snd.setVol(opt.vol); Snd.resume(); document.activeElement && document.activeElement.blur(); show('#menu', false); show('#pause', false); show('#akhir', false); $('#hud').classList.add('on'); jobs = []; keys = {}; riwayatBunyi.length = 0; Kendali.mulai(); lock(); mode = 'play'; H.start(cont); }
function lock() { if (Kendali.sentuh) return; try { const p = $('#cv').requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
let was = 'play';
function pause() { if (mode !== 'play' && mode !== 'card' && mode !== 'gambar' && !(mode === 'read' && read.hidup)) return; was = mode; mode = 'pause'; keys = {}; drag = false; Kendali.lepas(); Kendali.gelap(); if (typeof Kertas !== 'undefined' && Kertas.lepas) Kertas.lepas(); if (typeof Kantor !== 'undefined' && Kantor.bersihVM) Kantor.bersihVM(); show('#pause', true); $('#pPause').hidden = false; $('#pArsip').hidden = true; $('#pSet2').hidden = true; Snd.suspend(); if (document.pointerLockElement) document.exitPointerLock(); }
function resume() { show('#pause', false); mode = was; Snd.resume(); if (mode === 'play' || mode === 'gambar') Kendali.terang(); if (mode === 'play') lock(); if (H.onResume) H.onResume(); }
function read(html) { read.hidup = false; document.body.classList.remove('hidup'); mode = 'read'; keys = {}; Kendali.lepas(); if (typeof Kantor !== 'undefined' && Kantor.bersihVM) Kantor.bersihVM(); $('#paper').innerHTML = tx(html); show('#read', true); $('#paper').scrollTop = 0; Snd.fx.paper(); prompt(''); }
function unread() { show('#read', false); read.hidup = false; document.body.classList.remove('hidup'); mode = 'play'; Snd.fx.paper(); if (H.readClose) H.readClose(); }
function apply(k) {
  if (!k || k === 'vol') Snd.setVol(opt.vol);
  if (!k || k === 'bright') E.setTone(opt.bright);
  if (!k || k === 'q') E.setQuality(opt.q);
  if (!k || k === 'gpu') { if (typeof Sinar !== 'undefined') Sinar.hidup = opt.gpu !== false; }
  if (!k || k === 'teks') document.documentElement.style.setProperty('--ts', clamp(+opt.teks || 1, .85, 1.5));
  if (k === 'hrtf') Snd.hrtf = opt.hrtf;
  if (k === 'cap' && !opt.cap) { $('#snd').style.opacity = 0; $('#snd').textContent = ''; }
  if (!k || k === 'tombol' || k === 'kidal') Kendali.segar();
  if (mode === 'pause' && (k === 'bright' || k === 'q' || k === 'gpu' || k === 'soft') && H.preview) H.preview();
}
function settings(el, back) {
  el.innerHTML = '';
  const fmt = v => Math.round(+v * 100) + '%';
  const row = (t, type, k, a = {}) => {
    const l = document.createElement('label'); l.append(t); let i;
    if (type === 'select') { i = document.createElement('select'); for (const [v, n] of a.o) i.add(new Option(n, v)); i.value = String(opt[k]); l.append(i); }
    else if (type === 'range') {
      const w = document.createElement('span'); w.className = 'rng-w';
      i = document.createElement('input'); i.type = 'range'; Object.assign(i, a); i.value = opt[k];
      const o = document.createElement('output'); o.className = 'val'; o.textContent = fmt(opt[k]);
      i.oninput = () => { opt[k] = +i.value; o.textContent = fmt(opt[k]); store.set('opt', opt); apply(k); };
      w.append(i, o); l.append(w); el.append(l); return;
    }
    else { i = document.createElement('input'); i.type = type; Object.assign(i, a); type === 'checkbox' ? i.checked = !!opt[k] : i.value = opt[k]; l.append(i); }
    i.oninput = () => { opt[k] = type === 'checkbox' ? i.checked : a.num ? +i.value : i.value; store.set('opt', opt); apply(k); }; el.append(l);
  };
  row('Volume', 'range', 'vol', { min: 0, max: 1, step: .05 }); row('Kepekaan mouse', 'range', 'sens', { min: .2, max: 3, step: .1 }); row('Kecerahan', 'range', 'bright', { min: .5, max: 2.4, step: .1 });
  row('Grafis', 'select', 'q', { o: [['auto', 'Otomatis'], ['darurat', 'Darurat (paling ringan)'], ['kentang', 'Kentang'], ['ringan', 'Ringan'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']] });
  if (typeof Sinar !== 'undefined') row(Sinar.tersedia ? 'Cahaya GPU (bayangan & debu)' : 'Cahaya GPU (WebGL2 tidak tersedia)', 'checkbox', 'gpu', { disabled: !Sinar.tersedia });
  row('Ukuran teks', 'select', 'teks', { num: true, o: [['1', 'Normal'], ['1.18', 'Besar'], ['1.35', 'Sangat besar']] });
  row('Suara 3D (matikan jika tersendat)', 'checkbox', 'hrtf'); row('Teks untuk bunyi penting', 'checkbox', 'cap'); row('Kejutan lebih lembut', 'checkbox', 'soft'); row('Goyangan kamera', 'checkbox', 'shake');
  row('Tombol sentuh di layar', 'select', 'tombol', { o: [['auto', 'Otomatis'], ['on', 'Selalu tampil'], ['off', 'Sembunyikan']] }); if (Kendali.sentuh) { row('Kepekaan sentuh', 'range', 'sensT', { min: .4, max: 2.4, step: .1 }); row('Getar', 'checkbox', 'getar'); row('Tukar sisi kiri dan kanan', 'checkbox', 'kidal'); }
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
}
function bukaArsip() {
  $('#pPause').hidden = true; $('#pSet2').hidden = true; const el = $('#pArsip'); el.hidden = false;
  el.innerHTML = (H.arsip ? H.arsip() : '<p>Belum ada catatan kasus.</p>');
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = () => { $('#pPause').hidden = false; el.hidden = true; }; el.append(b);
}

/* ---------- masukan ---------- */
document.addEventListener('pointerlockchange', () => { const l = !!document.pointerLockElement; if (locked && !l) { keys = {}; drag = false; P.strafe = 0; P.lari = false; Kendali.lepas(); if (mode === 'play') pause(); } locked = l; });
document.addEventListener('mousemove', e => {
  if (mode !== 'play' || !(locked || drag)) return; const k = .0021 * opt.sens, x = clamp(e.movementX, -180, 180), y = clamp(e.movementY, -180, 180);
  P.yaw += x * k; P.pitch = clamp(P.pitch - y * k, -1.3, 1.3); P.mx = clamp(P.mx - x * .0009, -.16, .16); P.my = clamp(P.my - y * .0009, -.12, .12);
});
addEventListener('mousedown', e => { if (mode === 'card') { if (deck && deck.a > .7) nextCard(); return; } if (e.target.id !== 'cv') return; if (mode === 'play' && !locked) { drag = true; lock(); } if (mode === 'play' && e.button === 2) { keys.Zoom = true; H.key('Mouse2'); } else if (mode === 'play' && e.button === 0 && locked) H.key('Mouse0'); });
addEventListener('mouseup', e => { drag = false; if (e.button === 2) { keys.Zoom = false; if (H.up && mode === 'play') H.up('Mouse2'); } }); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (/^(Arrow|Space|Tab)/.test(e.code) && mode !== 'menu' && mode !== 'pause') e.preventDefault(); if (e.repeat) return;
  if (mode === 'read') { if (/^(KeyE|KeyJ|Escape|Enter|Space)$/.test(e.code)) unread(); return; }
  if (mode === 'pause') { if (e.code === 'Escape') { if (!$('#pSet2').hidden || !$('#pArsip').hidden) { $('#pPause').hidden = false; $('#pSet2').hidden = true; $('#pArsip').hidden = true; } else resume(); } return; }
  if (mode === 'card') { if (e.code === 'Escape') pause(); else if (/^(KeyE|Enter|Space)$/.test(e.code) && deck && deck.a > .7) nextCard(); return; }
  if (mode !== 'play' && mode !== 'gambar') return; keys[e.code] = true; if (e.code === 'Escape' || e.code === 'KeyP') pause(); else H.key(e.code);
});
addEventListener('keyup', e => { keys[e.code] = false; if (H.up && (mode === 'play' || mode === 'gambar')) H.up(e.code); });
addEventListener('blur', () => { keys = {}; drag = false; pm = {}; P.strafe = 0; P.lari = false; Kendali.lepas(); pause(); }); addEventListener('resize', () => { E.fit(); if (mode === 'pause' && H.preview) H.preview(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    keys = {}; drag = false; pm = {}; P.strafe = 0; P.lari = false; Kendali.lepas();
    const aktif = mode === 'play' || mode === 'gambar' || mode === 'card' || mode === 'read' || mode === 'pause';
    if (mode === 'play' || mode === 'gambar' || mode === 'card' || (mode === 'read' && read.hidup)) pause();
    else if (mode === 'read') { Snd.suspend(); }
    Kendali.gelap();
    document.title = aktif ? GAME.away : GAME.title;
  } else {
    document.title = GAME.title;
    if (mode === 'read') Snd.resume();
    if (mode === 'play' || mode === 'gambar') Kendali.terang();
  }
});

/* gamepad: gerak pandang, dan memilih tombol menu dengan arah + A */
function look(x, y) { if (mode !== 'play') return; const k = .0021 * opt.sens; P.yaw += x * k; P.pitch = clamp(P.pitch - y * k, -1.3, 1.3); P.mx = clamp(P.mx - x * .0009, -.16, .16); P.my = clamp(P.my - y * .0009, -.12, .12); }
let pm = {};
function padMenu(g) {
  if (mode !== 'menu' && mode !== 'pause') { pm.a = pm.s = 1; return false; } const b = i => !!(g.buttons[i] && g.buttons[i].pressed), y = g.axes[1] || 0, dn = b(13) || y > .6, up = b(12) || y < -.6;
  const l = [...document.querySelectorAll((mode === 'menu' ? '#menu' : '#pause') + ' :is(button,select,input)')].filter(e => e.offsetParent), i = l.indexOf(document.activeElement);
  if ((dn || up) && !pm.m && l.length) l[(i + (dn ? 1 : -1) + l.length) % l.length].focus(); pm.m = dn || up; if (b(0) && !pm.a && document.activeElement) document.activeElement.click(); pm.a = b(0);
  if (mode === 'pause' && b(9) && !pm.s) resume(); pm.s = b(9); return true;
}

/* ---------- putaran utama ---------- */
function step(d) {
  dt = clamp(d, .001, .05); if (mode === 'pause' || mode === 'read' && !read.hidup || mode === 'akhir') return; texts();
  if (mode === 'card') { deck.t -= dt; deck.a += dt; if (deck.t <= 0) nextCard(); return; }
  now += dt; if (mode === 'play' || mode === 'gambar' || mode === 'read') runJobs(); if (mode === 'card') return;
  if (mode === 'play') { const k = 1 - Math.min(1, dt * 9); P.mx *= k; P.my *= k; }
  H.frame();
}
let last = 0;
function loop(t) { requestAnimationFrame(loop); const d = (t - last) / 1000; if (d < .012) return; last = t; if (document.body.dataset.m !== mode) document.body.dataset.m = mode; Kendali.poll(d); const a = performance.now(); try { step(d); } catch (e) { console.error(e); } if (mode !== 'pause' && mode !== 'read' && mode !== 'card') E.tune(d, performance.now() - a); }
function boot() {
  $('#bCont').onclick = () => begin(true); $('#bPlay').onclick = () => begin(false); $('#bHow').onclick = () => tab('pHow'); $('#bSet').onclick = () => { settings($('#pSet'), () => tab('pMain')); tab('pSet'); }; $('[data-back]').onclick = () => tab('pMain');
  $('#dif').value = opt.dif; $('#bFull').onclick = $('#bFull2').onclick = Kendali.full; $('#bRes').onclick = resume; $('#bArsip').onclick = bukaArsip; $('#bQuit').onclick = () => { if (H.onQuit) H.onQuit(); Snd.resume(); toMenu(); }; $('#bSet2').onclick = () => { $('#pPause').hidden = true; $('#pArsip').hidden = true; $('#pSet2').hidden = false; settings($('#pSet2'), () => { $('#pPause').hidden = false; $('#pSet2').hidden = true; }); };
  addEventListener('pagehide', () => { if (H.onQuit && mode !== 'menu' && mode !== 'akhir') H.onQuit(); });
  Kendali.init({ stick: true, look, buttons: GAME.touch, pad: GAME.pad, close: [['#read', 'KeyE']], menu: padMenu });
  E.init($('#cv')); Sinar.siap(); apply(); toMenu(); requestAnimationFrame(loop);
}
/* jalan kaki dengan tombol; mengembalikan jarak tempuh */
function walkInput(sp, run) {
  P.yaw += ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 2.2; P.pitch = clamp(P.pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * dt * 1.4, -1.3, 1.3);
  let f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), pl = 1; const A = Kendali.an; if ((f || s) && (A.x || A.y)) { pl = clamp((Math.hypot(A.x, A.y) - .1) / .5, .35, 1); f = -A.y; s = A.x; } const l = Math.hypot(f, s), v = l ? (run ? run : sp * pl) * (f < -.3 ? .8 : 1) : 0;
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
