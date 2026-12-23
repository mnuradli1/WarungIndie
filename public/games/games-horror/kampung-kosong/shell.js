'use strict';
/* Kerangka umum: penyimpanan, setelan, teks, kartu cerita, menu, jeda, masukan, putaran utama.
   Gim mengisi objek H: start(lanjut), frame(dt), key(kode), menu(), readClose(). */
const $ = s => document.querySelector(s), E = Engine, cam = E.cam;
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b, c, d) => Math.hypot(a - c, b - d), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), lerp = (a, b, t) => a + (b - a) * t;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(GAME.key + k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(GAME.key + k, JSON.stringify(v)); } catch (e) { } },
  del(k) { try { localStorage.removeItem(GAME.key + k); } catch (e) { } }
};
const opt = Object.assign({ vol: .8, sens: 1, bright: 1, q: 'auto', cap: true, soft: false, shake: true, hrtf: !(navigator.deviceMemory <= 3), tog: false, tch: 'auto', penuh: true }, store.get('opt', {}));
const H = {}; let mode = 'menu', keys = {}, P = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0, mx: 0, my: 0 }, dt = 0, now = 0, locked = false, drag = false, jobs = [];

/* ---------- waktu permainan: ikut berhenti saat jeda ---------- */
const after = (t, f) => jobs.push({ t: now + t, f });
function runJobs() { for (let i = 0; i < jobs.length; i++) if (jobs[i].t <= now) { const j = jobs.splice(i--, 1)[0]; j.f(); } }

/* ---------- teks ---------- */
let capT = 0, sndT = 0;
function show(id, on) { $(id).classList.toggle('on', on); }
function say(t, d) { t = Sentuh.teks(t); const c = $('#cap'); c.textContent = t; c.style.opacity = t ? 1 : 0; capT = d || Math.max(2.8, t.length * .068); }
/* teks bunyi, dengan arah bila sumbernya diketahui */
function cue(t, x, z, d) {
  if (!opt.cap) return; let a = '';
  if (x !== undefined && x !== null) { const r = wrap(Math.atan2(x - P.x, -(z - P.z)) - P.yaw), q = Math.abs(r); a = q < .6 ? ' ▲ depan' : q > 2.5 ? ' ▼ belakang' : r > 0 ? ' ► kanan' : ' ◄ kiri'; }
  const c = $('#snd'); c.textContent = '[' + Sentuh.teks(t) + ']' + a; c.style.opacity = 1; sndT = d || 2.4;
}
function texts() { if (capT > 0 && (capT -= dt) <= 0) $('#cap').style.opacity = 0; if (sndT > 0 && (sndT -= dt) <= 0) $('#snd').style.opacity = 0; }
let pr = '', br = -1;
function prompt(t, bar = 0) { if (t !== pr) { pr = t; $('#pr').innerHTML = t ? '<b>E</b>' + Sentuh.teks(t) : ''; } const b = Math.round(bar * 50); if (b !== br) { br = b; $('#bar').style.display = b ? 'block' : 'none'; $('#bar i').style.width = b * 2 + '%'; } }

/* ---------- kartu cerita: [[judul, isi, detik], ...] ---------- */
let deck = null;
function cards(list, done) { deck = { list, i: -1, t: 0, a: 0, done }; mode = 'card'; prompt(''); $('#cap').style.opacity = $('#snd').style.opacity = 0; nextCard(); }
function nextCard() {
  const d = deck; if (++d.i >= d.list.length) { deck = null; show('#card', false); mode = 'play'; d.done(); return; }
  const c = d.list[d.i]; $('#card h2').textContent = c[0]; $('#card p').textContent = Sentuh.teks(c[1]); d.t = c[2] || Math.max(3.4, 1.8 + c[1].length * .058); d.a = 0; if (c[3]) c[3](); show('#card', true); for (const e of ['#card h2', '#card p']) { const q = $(e); q.style.animation = 'none'; q.offsetWidth; q.style.animation = ''; }
}

/* ---------- menu, jeda, setelan ---------- */
const tab = id => { for (const p of ['pMain', 'pHow', 'pSet']) $('#' + p).hidden = p !== id; $('#menu').scrollTop = $('#menu .box').scrollTop = 0; };
function toMenu() { mode = 'menu'; jobs = []; deck = null; show('#card', false); show('#pause', false); show('#read', false); show('#menu', true); $('#hud').classList.remove('on'); tab('pMain'); prompt(''); $('#cap').style.opacity = $('#snd').style.opacity = 0; if (document.pointerLockElement) document.exitPointerLock(); $('#bCont').hidden = !store.get('save', null); $('#bPlay').sure = false; $('#bPlay').textContent = 'Permainan baru'; H.menu(); }
function begin(cont) { if (document.activeElement) document.activeElement.blur(); Snd.init(); Snd.hrtf = opt.hrtf; Snd.setVol(opt.vol); Snd.resume(); show('#menu', false); show('#pause', false); $('#hud').classList.add('on'); jobs = []; keys = {}; lock(); Sentuh.penuh(); mode = 'play'; H.start(cont); }
function lock() { if (Sentuh.on) return; try { const p = $('#cv').requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
let was = 'play';
function pause() { if (mode !== 'play' && mode !== 'card') return; was = mode; mode = 'pause'; keys = {}; drag = false; show('#pause', true); $('#pPause').hidden = false; $('#pSet2').hidden = true; Snd.suspend(); if (document.pointerLockElement) document.exitPointerLock(); }
function resume() { if (document.activeElement) document.activeElement.blur(); show('#pause', false); mode = was; Snd.resume(); lock(); Sentuh.penuh(); }
function read(html) { mode = 'read'; keys = {}; $('#paper').innerHTML = Sentuh.teks(html); if (Sentuh.on) { const b = document.createElement('button'); b.className = 'tutup'; b.textContent = 'Tutup'; b.onclick = unread; $('#paper').prepend(b); } show('#read', true); Snd.fx.paper(); prompt(''); }
function unread() { show('#read', false); mode = 'play'; if (!locked) lock(); Snd.fx.paper(); if (H.readClose) H.readClose(); }
function apply(k) { if (!k || k === 'vol') Snd.setVol(opt.vol); if (!k || k === 'bright') E.setTone(opt.bright); if (!k || k === 'q') E.setQuality(opt.q); if (k === 'hrtf') Snd.hrtf = opt.hrtf; }
function settings(el, back) {
  el.innerHTML = '';
  const row = (t, type, k, a = {}) => {
    const l = document.createElement('label'); l.append(t); let i;
    if (type === 'select') { i = document.createElement('select'); for (const [v, n] of a.o) i.add(new Option(n, v)); i.value = opt[k]; }
    else { i = document.createElement('input'); i.type = type; Object.assign(i, a); type === 'checkbox' ? i.checked = opt[k] : i.value = opt[k]; }
    i.oninput = () => { opt[k] = type === 'checkbox' ? i.checked : type === 'range' ? +i.value : i.value; store.set('opt', opt); apply(k); if (k === 'tch') Sentuh.terap(); }; l.append(i); el.append(l);
  };
  row('Volume', 'range', 'vol', { min: 0, max: 1, step: .05 }); row(Sentuh.on ? 'Kepekaan menoleh' : 'Kepekaan mouse', 'range', 'sens', { min: .2, max: 3, step: .1 }); row('Kecerahan', 'range', 'bright', { min: .5, max: 2.4, step: .1 });
  row('Grafis', 'select', 'q', { o: [['auto', 'Otomatis'], ['kentang', 'Kentang (paling ringan)'], ['ringan', 'Ringan'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']] });
  row('Suara 3D (matikan jika tersendat)', 'checkbox', 'hrtf'); row('Teks untuk bunyi penting', 'checkbox', 'cap'); row('Kejutan lebih lembut', 'checkbox', 'soft'); row('Goyangan kamera', 'checkbox', 'shake'); if (!Sentuh.on || GAME.tombol.some(t => t[0] === 'Space')) row(Sentuh.on ? 'Tombol Pejam: tekan sekali, tidak ditahan' : 'Spasi dan Shift: tekan sekali, tidak ditahan', 'checkbox', 'tog');
  if (Sentuh.ada) { row('Kontrol layar sentuh', 'select', 'tch', { o: [['auto', 'Otomatis'], ['nyala', 'Selalu tampil'], ['mati', 'Mati']] }); if (Sentuh.on && document.documentElement.requestFullscreen) row('Layar penuh, posisi mendatar', 'checkbox', 'penuh'); }
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
}

/* ---------- masukan ---------- */
/* satu jalur untuk keyboard dan tombol di layar */
function ketuk(c) { keys[c] = true; if (c === 'Escape' || c === 'KeyP') pause(); else H.key(c); }
function angkat(c) { keys[c] = false; if (H.up && mode === 'play') H.up(c); }
function toleh(x, y, s) { const k = s * opt.sens; P.yaw += x * k; P.pitch = clamp(P.pitch - y * k, -1.3, 1.3); P.mx = clamp(P.mx - x * .0009, -.16, .16); P.my = clamp(P.my - y * .0009, -.12, .12); }
document.addEventListener('pointerlockchange', () => { const l = !!document.pointerLockElement; if (locked && !l) pause(); locked = l; });
document.addEventListener('mousemove', e => {
  if (mode !== 'play' || !(locked || drag)) return; toleh(clamp(e.movementX, -180, 180), clamp(e.movementY, -180, 180), .0021);
});
addEventListener('mousedown', e => { if (mode === 'card') { if (deck.a > .7) nextCard(); return; } if (e.target.id !== 'cv') return; if (mode === 'play' && !locked) { drag = true; lock(); } if (mode === 'play' && e.button === 2) keys.Zoom = true; });
addEventListener('mouseup', () => { drag = false; keys.Zoom = false; }); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (/^(Arrow|Space|Tab)/.test(e.code) && mode !== 'menu' && mode !== 'pause') e.preventDefault(); if (e.repeat) return;
  if (mode === 'read') { if (/^(KeyE|KeyJ|Escape|Enter|Space)$/.test(e.code)) unread(); return; }
  if (mode === 'pause') { if (e.code === 'Escape') resume(); return; }
  if (mode === 'card') { if (e.code === 'Escape') pause(); else if (/^(KeyE|Enter|Space)$/.test(e.code) && deck.a > .7) nextCard(); return; }
  if (mode !== 'play') return; if (opt.tog && /^(Space|Shift)/.test(e.code)) { keys[e.code] = !keys[e.code]; return; } ketuk(e.code);
});
addEventListener('keyup', e => { if (opt.tog && /^(Space|Shift)/.test(e.code)) return; angkat(e.code); });
addEventListener('blur', () => { keys = {}; pause(); }); addEventListener('resize', () => E.fit());
document.addEventListener('visibilitychange', () => { if (document.hidden) Snd.suspend(); else if (mode !== 'pause') Snd.resume(); document.title = document.hidden && mode === 'pause' ? GAME.away : GAME.title; });

/* ---------- putaran utama ---------- */
let nol = 0, kl = false;
function step(d) {
  dt = clamp(d, .001, .05); if (mode === 'pause' || mode === 'read') return; texts();
  if (mode === 'card') { deck.t -= dt; deck.a += dt; if (deck.t <= 0) nextCard(); return; }
  now += dt; if (mode === 'play') runJobs(); if (mode === 'card') return;
  if (mode === 'play') { const c = !locked && !drag && !Sentuh.on && (nol += dt) > 1.2; if (locked) nol = 0; if (c !== kl) { kl = c; $('#klik').style.display = c ? 'block' : 'none'; } const k = 1 - Math.min(1, dt * 9); P.mx *= k; P.my *= k; Sentuh.frame(); }
  H.frame();
}
let last = 0, due = 0;
/* paling cepat 60 gambar per detik di layar berapa pun; jatah waktunya dihitung kumulatif supaya layar 75/144 Hz tetap mulus */
function loop(t) { requestAnimationFrame(loop); if (t < due - 1.5) return; due = Math.max(due + 16.667, t - 4); const d = (t - last) / 1000; last = t; const a = performance.now(); try { step(d); } catch (e) { console.error(e); } if (mode === 'play' || mode === 'menu') E.tune(d, performance.now() - a); }
function boot() {
  $('#bCont').onclick = () => begin(true); $('#bPlay').onclick = e => { const b = e.currentTarget; if (store.get('save', null) && !b.sure) { b.sure = true; b.textContent = 'Simpanan lama akan hilang. Mulai dari awal?'; return; } begin(false); }; $('#bHow').onclick = () => tab('pHow'); $('#bSet').onclick = () => { settings($('#pSet'), () => tab('pMain')); tab('pSet'); }; $('[data-back]').onclick = () => tab('pMain');
  $('#bRes').onclick = resume; $('#bQuit').onclick = () => { Snd.resume(); toMenu(); }; $('#bSet2').onclick = () => { $('#pPause').hidden = true; $('#pSet2').hidden = false; settings($('#pSet2'), () => { $('#pPause').hidden = false; $('#pSet2').hidden = true; }); };
  E.init($('#cv')); apply(); Sentuh.init(); toMenu(); requestAnimationFrame(loop);
}
/* jalan kaki dengan tombol; mengembalikan jarak tempuh */
function walkInput(sp, run) {
  P.yaw += ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 2.2; P.pitch = clamp(P.pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * dt * 1.4, -1.3, 1.3);
  const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) + (P.jy || 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (P.jx || 0), l = Math.hypot(f, s), v = l ? (run ? run : sp) * (f < 0 ? .8 : 1) * Math.min(1, l) : 0;
  P.sp = (P.sp || 0) + (v - (P.sp || 0)) * Math.min(1, dt * 10); if (l) { P.dx = (Math.sin(P.yaw) * f + Math.cos(P.yaw) * s) / l; P.dz = (-Math.cos(P.yaw) * f + Math.sin(P.yaw) * s) / l; }
  P.x += (P.dx || 0) * P.sp * dt; P.z += (P.dz || 0) * P.sp * dt; return l;
}
/* sasaran yang ditunjuk pandangan: [{x,y,z,r,t,f,hold?}] */
function aim(list, minC = .86) {
  let b = null, q = 0; const cp = Math.cos(P.pitch), fx = Math.sin(P.yaw) * cp, fy = Math.sin(P.pitch), fz = -Math.cos(P.yaw) * cp;
  for (const o of list) { const dx = o.x - P.x, dy = o.y - P.y, dz = o.z - P.z, h = Math.hypot(dx, dz); if (h > o.r) continue; const d = Math.hypot(h, dy) || 1, c = (dx * fx + dy * fy + dz * fz) / d, m = o.c || (d < 1 ? minC - .2 : minC); if (c > m && c - m > q - (o.pri || 0)) { q = c - m + (o.pri || 0); b = o; } } return b;
}
