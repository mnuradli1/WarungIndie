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
const opt = Object.assign({ vol: .8, sens: 1, bright: 1, q: 'auto', cap: true, soft: false, shake: true, hrtf: !matchMedia('(pointer: coarse)').matches, dif: 1, layar: 'auto', gerak: 'tombol', ukuran: 1 }, store.get('opt', {}));
const H = {}; let mode = 'menu', keys = {}, P = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0, mx: 0, my: 0 }, dt = 0, now = 0, locked = false, drag = false, jobs = [];

/* ---------- waktu permainan: ikut berhenti saat jeda ---------- */
const after = (t, f) => jobs.push({ t: now + t, f });
function runJobs() { for (let i = 0; i < jobs.length; i++) if (jobs[i].t <= now) { const j = jobs.splice(i--, 1)[0]; j.f(); } }

/* ---------- teks ---------- */
/* nama tombol menurut alat yang sedang dipakai: papan ketik, gamepad, atau layar sentuh */
const nm = k => { const b = GAME.btn[k]; return b ? b[{ key: 0, pad: 1, touch: 2 }[Kendali.dev]] : k; };
let capT = 0, sndL = [], tp = '';
function tip(t) { if (t !== tp) { tp = t; const e = $('#tip'); e.innerHTML = t.replace(/\[(\w+)\]/g, (a, k) => '<b>' + nm(k) + '</b>'); e.style.opacity = t ? 1 : 0; } }
function show(id, on) { $(id).classList.toggle('on', on); }
function say(t, d) { const c = $('#cap'); c.textContent = t; c.style.opacity = t ? 1 : 0; capT = d || Math.max(2.8, t.length * .068); }
/* teks bunyi, dengan arah bila sumbernya diketahui */
function cue(t, x, z, d) {
  if (!opt.cap) return; let a = '';
  if (x !== undefined && x !== null) { const r = wrap(Math.atan2(x - P.x, -(z - P.z)) - P.yaw), q = Math.abs(r); a = q < .6 ? ' ▲ depan' : q > 2.5 ? ' ▼ belakang' : r > 0 ? ' ► kanan' : ' ◄ kiri'; }
  const s = '[' + t + ']' + a; sndL = sndL.filter(q => q.s !== s).slice(-1); sndL.push({ s, t: d || 2.6 }); sndShow();
}
/* dua baris sekaligus, supaya bunyi penting tidak tertimpa bunyi berikutnya */
function sndShow() { const c = $('#snd'); if (sndL.length) c.textContent = sndL.map(q => q.s).join('\n'); c.style.opacity = sndL.length ? 1 : 0; }
function texts() { if (capT > 0 && (capT -= dt) <= 0) $('#cap').style.opacity = 0; if (sndL.length) { const n = sndL.length; for (const q of sndL) q.t -= dt; sndL = sndL.filter(q => q.t > 0); if (sndL.length !== n) sndShow(); } }
/* letak kanvas di layar; di HP tegak kanvas hanya mengisi bagian atas */
let CR = { x: 0, y: 0, w: 1, h: 1 };
function relayout() { const c = $('#cv').getBoundingClientRect(); CR = { x: c.left, y: c.top, w: c.width || 1, h: c.height || 1 }; if (E.W) { E.setWide(Kendali.on ? clamp(1.55 / (CR.w / CR.h), 1, 1.35) : 1); E.fit(); } }
Kendali.onchange = () => { relayout(); const t = tp; tp = null; tip(t); pr = null; if (H.layout) H.layout(); };
let pr = '', br = -1;
function prompt(t, bar = 0) { const h = t ? '<b>' + nm('E') + '</b>' + t : ''; if (h !== pr) { pr = h; $('#pr').innerHTML = h; $('#hud').classList.toggle('ada', !!t); } const b = Math.round(bar * 50); if (b !== br) { br = b; $('#bar').style.display = b ? 'block' : 'none'; $('#bar i').style.width = b * 2 + '%'; } }

/* ---------- kartu cerita: [[judul, isi, detik], ...] ---------- */
let deck = null;
function cards(list, done) { tip(''); sndL = []; deck = { list, i: -1, t: 0, a: 0, done }; mode = 'card'; prompt(''); $('#cap').style.opacity = $('#snd').style.opacity = 0; nextCard(); }
function nextCard() {
  const d = deck; if (++d.i >= d.list.length) { deck = null; show('#card', false); mode = 'play'; d.done(); return; }
  const c = d.list[d.i]; $('#card h2').textContent = c[0]; $('#card p').textContent = c[1]; d.t = c[2] || Math.max(3.4, 1.8 + c[1].length * .058); d.a = 0; if (c[3]) c[3](); show('#card', true);
}

/* ---------- menu, jeda, setelan ---------- */
const tab = id => { for (const p of ['pMain', 'pHow', 'pSet']) $('#' + p).hidden = p !== id; };
function toMenu() { mode = 'menu'; tip(''); sndL = []; jobs = []; deck = null; show('#card', false); show('#pause', false); show('#read', false); show('#menu', true); $('#hud').classList.remove('on'); tab('pMain'); prompt(''); $('#cap').style.opacity = $('#snd').style.opacity = 0; if (document.pointerLockElement) document.exitPointerLock(); $('#bCont').hidden = !store.get('save', null); H.menu(); }
function begin(cont) { Snd.init(); Snd.hrtf = opt.hrtf; Snd.setVol(opt.vol); Snd.resume(); Kendali.mulai(); show('#menu', false); show('#pause', false); $('#hud').classList.add('on'); jobs = []; keys = {}; lock(); mode = 'play'; H.start(cont); }
function lock() { if (GAME.free || Kendali.dev === 'touch') return; try { const p = $('#cv').requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
let was = 'play';
function pause() { if (mode !== 'play' && mode !== 'card') return; was = mode; mode = 'pause'; Kendali.lepas(); keys = {}; drag = false; show('#pause', true); $('#pPause').hidden = false; $('#pSet2').hidden = true; Snd.suspend(); if (document.pointerLockElement) document.exitPointerLock(); }
function resume() { show('#pause', false); mode = was; Snd.resume(); lock(); }
let readT = 0;
function read(html) { mode = 'read'; readT = performance.now(); Kendali.lepas(); keys = {}; if (Kendali.on) html = html.replace(/Tekan [^<]*?untuk menutup\./, 'Ketuk di mana saja untuk menutup.'); $('#paper').innerHTML = html; show('#read', true); Snd.fx.paper(); prompt(''); }
function unread() { show('#read', false); mode = 'play'; Snd.fx.paper(); if (H.readClose) H.readClose(); }
addEventListener('click', e => { if (mode === 'read' && Kendali.on && performance.now() - readT > 350 && e.target.closest('#read')) unread(); });
function apply(k) { if (!k || /^(layar|gerak|ukuran)$/.test(k)) Kendali.set({ layar: opt.layar, gerak: opt.gerak, ukuran: opt.ukuran }); if (!k || k === 'vol') Snd.setVol(opt.vol); if (!k || k === 'bright') E.setTone(opt.bright); if (!k || k === 'q') E.setQuality(opt.q); if (k === 'hrtf') Snd.hrtf = opt.hrtf; }
function settings(el, back) {
  el.innerHTML = '';
  const row = (t, type, k, a = {}) => {
    const l = document.createElement('label'); l.append(t); let i;
    if (type === 'select') { i = document.createElement('select'); for (const [v, n] of a.o) i.add(new Option(n, v)); i.value = opt[k]; }
    else { i = document.createElement('input'); i.type = type; Object.assign(i, a); type === 'checkbox' ? i.checked = opt[k] : i.value = opt[k]; }
    i.oninput = () => { opt[k] = type === 'checkbox' ? i.checked : type === 'range' ? +i.value : i.value; store.set('opt', opt); apply(k); }; l.append(i); el.append(l);
  };
  row('Volume', 'range', 'vol', { min: 0, max: 1, step: .05 }); row(Kendali.on ? 'Kepekaan menoleh' : 'Kepekaan mouse', 'range', 'sens', { min: .2, max: 3, step: .1 }); row('Kecerahan', 'range', 'bright', { min: .5, max: 2.4, step: .1 });
  row('Grafis', 'select', 'q', { o: [['auto', 'Otomatis'], ['kentang', 'Kentang (paling ringan)'], ['ringan', 'Ringan'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi'], ['darurat', 'Darurat (setengah baris)']] });
  row('Suara 3D (matikan jika tersendat)', 'checkbox', 'hrtf'); row('Teks untuk bunyi penting', 'checkbox', 'cap'); row('Kejutan lebih lembut', 'checkbox', 'soft'); row('Goyangan kamera', 'checkbox', 'shake');
  row('Tombol di layar', 'select', 'layar', { o: [['auto', 'Otomatis (saat disentuh)'], ['ya', 'Selalu tampil'], ['tidak', 'Jangan tampil']] });
  if (Kendali.on) { if (Kendali.stick) row('Cara bergerak', 'select', 'gerak', { o: [['tombol', 'Tombol arah'], ['tongkat', 'Tongkat geser']] }); row('Ukuran tombol', 'range', 'ukuran', { min: .8, max: 1.3, step: .05 }); }
  const u = document.createElement('button'); u.textContent = 'Uji suara'; u.onclick = () => { Snd.init(); Snd.setVol(opt.vol); Snd.resume(); ['kiri', 'depan', 'kanan', 'belakang'].forEach((n, i) => setTimeout(() => { const a = P.yaw + [-1.57, 0, 1.57, 3.14][i]; u.textContent = Snd.ready ? 'Bunyi: ' + n : 'Tidak ada perangkat suara'; Snd.fx.knock(Snd.once(P.x + Math.sin(a) * 1.5, P.y, P.z - Math.cos(a) * 1.5, { ref: 1.5 }), 2, .25); }, i * 900)); setTimeout(() => { u.textContent = 'Uji suara'; if (mode === 'pause') Snd.suspend(); }, 4200); }; el.append(u);
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
}

/* ---------- masukan ---------- */
document.addEventListener('pointerlockchange', () => { const l = !!document.pointerLockElement; if (locked && !l) pause(); locked = l; });
document.addEventListener('mousemove', e => {
  if (GAME.free) return;
  if (mode !== 'play' || !(locked || drag)) return; const k = .0021 * opt.sens, x = clamp(e.movementX, -180, 180), y = clamp(e.movementY, -180, 180);
  P.yaw += x * k; P.pitch = clamp(P.pitch - y * k, -1.3, 1.3); P.mx = clamp(P.mx - x * .0009, -.16, .16); P.my = clamp(P.my - y * .0009, -.12, .12);
});
addEventListener('mousedown', e => { if (mode === 'card') { if (deck.a > .7) nextCard(); return; } if (e.target.id !== 'cv') return; if (!GAME.free && mode === 'play' && !locked) { drag = true; lock(); } if (mode === 'play' && e.button === 2) keys.Zoom = true; });
addEventListener('mouseup', () => { drag = false; keys.Zoom = false; }); addEventListener('contextmenu', e => e.preventDefault());
/* gamepad di menu: panah memindahkan pilihan, tombol aksi menekan */
function nav(c) {
  const box = mode === 'pause' ? '#pause' : '#menu', l = [...document.querySelectorAll(box + ' button, ' + box + ' select, ' + box + ' input')].filter(b => b.offsetParent); let i = l.indexOf(document.activeElement); if (!l.length) return;
  if (c === 'ArrowDown') l[(i + 1) % l.length].focus(); else if (c === 'ArrowUp') l[(i - 1 + l.length) % l.length].focus(); else if (c === 'KeyE') { if (i < 0) l[0].focus(); else l[i].click(); }
  else if (/Arrow(Left|Right)/.test(c) && i >= 0) { const e = l[i], k = c === 'ArrowRight' ? 1 : -1; if (e.tagName === 'SELECT') e.selectedIndex = clamp(e.selectedIndex + k, 0, e.options.length - 1); else if (e.type === 'range') k > 0 ? e.stepUp() : e.stepDown(); else return; e.dispatchEvent(new Event('input')); }
}
addEventListener('keydown', e => {
  if (e.isTrusted) Kendali.dev = 'key';
  if (!e.isTrusted && (mode === 'menu' || mode === 'pause') && e.code !== 'Escape') return nav(e.code);
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (/^(Arrow|Space|Tab)/.test(e.code) && mode !== 'menu' && mode !== 'pause') e.preventDefault(); if (e.repeat) return;
  if (mode === 'read') { if (/^(KeyE|KeyJ|Escape|Enter|Space)$/.test(e.code)) unread(); return; }
  if (mode === 'pause') { if (e.code === 'Escape') resume(); return; }
  if (mode === 'card') { if (e.code === 'Escape') pause(); else if (/^(KeyE|Enter|Space)$/.test(e.code) && deck.a > .7) nextCard(); return; }
  if (mode !== 'play') return; keys[e.code] = true; if (e.code === 'Escape' || e.code === 'KeyP') pause(); else H.key(e.code);
});
addEventListener('keyup', e => { keys[e.code] = false; if (H.up && mode === 'play') H.up(e.code); });
addEventListener('blur', () => { keys = {}; pause(); }); addEventListener('resize', () => Kendali.layout()); addEventListener('orientationchange', () => setTimeout(() => Kendali.layout(), 250));
document.addEventListener('visibilitychange', () => { document.title = document.hidden && mode === 'pause' ? GAME.away : GAME.title; });

/* ---------- putaran utama ---------- */
function step(d) {
  dt = clamp(d, .001, .05); if (mode === 'pause' || mode === 'read') return; texts();
  if (mode === 'card') { deck.t -= dt; deck.a += dt; if (deck.t <= 0) nextCard(); return; }
  now += dt; if (mode === 'play') runJobs(); if (mode === 'card' || mode === 'read') return;
  if (mode === 'play') { const k = 1 - Math.min(1, dt * 9); P.mx *= k; P.my *= k; }
  H.frame();
}
let last = 0;
function loop(t) { requestAnimationFrame(loop); const d = (t - last) / 1000; if (d < .0145) return; last = t; const a = performance.now(); try { Kendali.poll(Math.min(.05, d)); step(d); } catch (e) { console.error(e); } if (mode === 'play' || mode === 'menu') E.tune(d, performance.now() - a); }
function boot() {
  $('#bCont').onclick = () => begin(true); $('#bPlay').onclick = () => begin(false); $('#bHow').onclick = () => tab('pHow'); $('#bSet').onclick = () => { settings($('#pSet'), () => tab('pMain')); tab('pSet'); }; $('[data-back]').onclick = () => tab('pMain');
  $('#bRes').onclick = resume; $('#bQuit').onclick = () => { Snd.resume(); toMenu(); }; $('#bSet2').onclick = () => { $('#pPause').hidden = true; $('#pSet2').hidden = false; settings($('#pSet2'), () => { $('#pPause').hidden = false; $('#pSet2').hidden = true; }); };
  $('#dif').value = opt.dif; $('#dif').oninput = () => { opt.dif = +$('#dif').value; store.set('opt', opt); }; $('#bFull').onclick = $('#bFull2').onclick = Kendali.full;
  E.init($('#cv')); apply(); relayout(); toMenu(); requestAnimationFrame(loop);
}
/* jalan kaki dengan tombol; mengembalikan jarak tempuh */
function walkInput(sp, run) {
  P.yaw += ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 2.2; P.pitch = clamp(P.pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * dt * 1.4, -1.3, 1.3);
  const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), l = Math.hypot(f, s), v = l ? (run ? run : sp) * (f < 0 ? .8 : 1) : 0;
  P.sp = (P.sp || 0) + (v - (P.sp || 0)) * Math.min(1, dt * 10); if (l) { P.dx = (Math.sin(P.yaw) * f + Math.cos(P.yaw) * s) / l; P.dz = (-Math.cos(P.yaw) * f + Math.sin(P.yaw) * s) / l; }
  P.x += (P.dx || 0) * P.sp * dt; P.z += (P.dz || 0) * P.sp * dt; return l;
}
/* sasaran yang ditunjuk pandangan: [{x,y,z,r,t,f,hold?}] */
function aim(list, minC = .86) {
  let b = null, q = 0; const cp = Math.cos(P.pitch), fx = Math.sin(P.yaw) * cp, fy = Math.sin(P.pitch), fz = -Math.cos(P.yaw) * cp;
  for (const o of list) { const dx = o.x - P.x, dy = o.y - P.y, dz = o.z - P.z, h = Math.hypot(dx, dz); if (h > o.r) continue; const d = Math.hypot(h, dy) || 1, c = (dx * fx + dy * fy + dz * fz) / d, m = o.c || (d < 1 ? minC - .2 : minC); if (c > m && c - m > q - (o.pri || 0)) { q = c - m + (o.pri || 0); b = o; } } return b;
}
