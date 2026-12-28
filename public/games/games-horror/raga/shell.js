'use strict';
/* Kerangka umum: penyimpanan, setelan, teks, kartu cerita, menu, jeda, masukan, putaran utama.
   Gim mengisi objek H: start(lanjut), frame(dt), key(kode), menu(), readClose(). */
const $ = s => document.querySelector(s), E = Engine, cam = E.cam;
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b, c, d) => Math.hypot(a - c, b - d), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), lerp = (a, b, t) => a + (b - a) * t;
const aman = t => String(t).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));
/* bila penyimpanan browser diblokir, simpanan tetap hidup selama halaman terbuka */
const ingatan = Object.create(null);
const store = {
  get(k, d) {
    try { const v = localStorage.getItem(GAME.key + k); if (v !== null) return JSON.parse(v); } catch (e) { }
    if (k in ingatan) { try { return JSON.parse(ingatan[k]); } catch (e) { } }
    return d;
  },
  set(k, v) {
    const s = JSON.stringify(v); ingatan[k] = s;
    try { localStorage.setItem(GAME.key + k, s); } catch (e) { }
  },
  del(k) {
    delete ingatan[k];
    try { localStorage.removeItem(GAME.key + k); } catch (e) { }
  }
};
const opt = Object.assign({ vol: .8, sens: 1, bright: 1, q: 'auto', gpu: true, cap: true, soft: false, shake: true, getar: true, hrtf: true, dif: 1, teks: 1, mutTenaga: false, mutKaset: false, mutSunyi: false }, store.get('opt', {}));
const H = {}; let mode = 'menu', keys = {}, P = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0, mx: 0, my: 0 }, dt = 0, now = 0, locked = false, drag = false, jobs = [];
/* di HP layar tidak padam sendiri selama bermain, dan dilepas bersih saat jeda/menu/berpindah tab */
const HP = matchMedia('(pointer: coarse)').matches; let jaga = null;
const aktifLayar = () => mode === 'play' || mode === 'card';
function terang() {
  if (!(HP || Kendali.sentuh || Kendali.cara === 'tc') || !navigator.wakeLock || (jaga && !jaga.released) || document.hidden || !aktifLayar()) return;
  try {
    navigator.wakeLock.request('screen').then(w => {
      jaga = w;
      if (w && w.addEventListener) w.addEventListener('release', () => { if (jaga === w) jaga = null; });
      if (!aktifLayar() || document.hidden) gelap();
    }, () => { });
  } catch (e) { }
}
function gelap() { if (jaga) { const w = jaga; jaga = null; try { w.release().catch(() => { }); } catch (e) { } } }
/* riwayat kalimat & bunyi penting agar pemain bisa meninjau ulang di jeda atau jurnal */
let riwayat = [];
function ingat(t) { if (!t || riwayat[riwayat.length - 1] === t) return; riwayat.push(t); if (riwayat.length > 16) riwayat.shift(); }
function resetRiwayat() { riwayat = []; }

/* ---------- waktu permainan: ikut berhenti saat jeda ---------- */
const after = (t, f) => jobs.push({ t: now + t, f });
function runJobs() { for (let i = 0; i < jobs.length; i++) if (jobs[i].t <= now) { const j = jobs.splice(i--, 1)[0]; j.f(); } }

/* ---------- teks ---------- */
let capT = 0, sndT = 0;
function show(id, on) { $(id).classList.toggle('on', on); }
function say(t, d, kelas) { const c = $('#cap'); t = Kendali.ramah(t); if (t && mode === 'play') ingat(t); c.textContent = t; c.className = kelas || ''; c.style.opacity = t ? 1 : 0; capT = d || Math.max(2.8, t.length * .068); }
/* teks bunyi, dengan arah bila sumbernya diketahui */
function cue(t, x, z, d) {
  let a = '';
  if (x !== undefined && x !== null) { const r = wrap(Math.atan2(x - P.x, -(z - P.z)) - P.yaw), q = Math.abs(r); a = q < .6 ? ' ▲ depan' : q > 2.5 ? ' ▼ belakang' : r > 0 ? ' ► kanan' : ' ◄ kiri'; }
  if (t && mode === 'play') ingat('[' + t + ']' + a);
  if (!opt.cap) return;
  const c = $('#snd'); c.textContent = '[' + t + ']' + a; c.style.opacity = 1; sndT = d || 2.4;
}
function texts() { if (capT > 0 && (capT -= dt) <= 0) $('#cap').style.opacity = 0; if (sndT > 0 && (sndT -= dt) <= 0) $('#snd').style.opacity = 0; }
let pr = '', br = -1;
function prompt(t, bar = 0) {
  if (t !== pr) {
    pr = t;
    if (!t) $('#pr').innerHTML = '';
    else {
      const th = /^<i>Tahan<\/i>\s*/i.test(t), isi = th ? t.replace(/^<i>Tahan<\/i>\s*/i, '') : t;
      $('#pr').innerHTML = (Kendali.cara === 'tc' ? '' : '<b>' + Kendali.nama('E') + '</b>') + isi + (th ? '<em>tahan</em>' : '');
    }
  }
  const b = Math.round(bar * 50); if (b !== br) { br = b; $('#bar').style.display = b ? 'block' : 'none'; $('#bar i').style.width = b * 2 + '%'; }
}

function tutupOverlay() {
  const vm = $('#vm'), ob = $('#ob');
  if (vm) vm.style.display = 'none';
  if (ob) ob.classList.remove('on');
}
/* ---------- kartu cerita: [[judul, isi, detik], ...] ---------- */
let deck = null;
function cards(list, done) { tutupOverlay(); deck = { list, i: -1, t: 0, a: 0, done }; mode = 'card'; prompt(''); $('#cap').style.opacity = $('#snd').style.opacity = 0; nextCard(); }
function nextCard() {
  const d = deck; if (++d.i >= d.list.length) { deck = null; show('#card', false); mode = 'play'; terang(); d.done(); return; }
  const c = d.list[d.i]; $('#card small').textContent = Kendali.cara === 'tc' ? 'Ketuk: lanjut' : Kendali.nama('E') + ': lanjut'; $('#card h2').textContent = c[0]; $('#card p').textContent = c[1]; d.t = c[2] || Math.max(3.4, 1.8 + c[1].length * .058); d.a = 0; if (c[3]) c[3](); show('#card', true);
}

/* ---------- pilihan: judul, isi (html), [[teks, fungsi], ...] ---------- */
let pil = null;
function pilih(judul, isi, daftar, batal) { tutupOverlay(); mode = 'pilih'; keys = {}; Kendali.lepas(); if (H.blur) H.blur(); pil = { daftar, batal }; prompt(''); const d = $('#pilih>div'); d.innerHTML = '<h3></h3><div></div>'; d.children[0].textContent = judul; d.children[1].innerHTML = isi || ''; daftar.forEach((o, i) => { const b = document.createElement('button'); b.innerHTML = '<u>' + (i + 1) + '</u>'; b.append(o[0]); b.onclick = () => tutupPilih(i); d.append(b); }); show('#pilih', true); d.scrollTop = 0; if (document.pointerLockElement) { locked = false; document.exitPointerLock(); } setTimeout(() => { const b = d.querySelector('button'); if (b && pil) b.focus({ preventScroll: true }); }, 30); }
function tutupPilih(i) { if (!pil) return; const p = pil; pil = null; show('#pilih', false); mode = 'play'; terang(); lock(); const f = i < 0 ? p.batal : p.daftar[i][1]; if (f) f(); }

/* ---------- menu, jeda, setelan ---------- */
const tab = id => { for (const p of ['pMain', 'pHow', 'pSet', 'pTant']) { const el = $('#' + p); if (el) el.hidden = p !== id; } };
function toMenu() { tutupOverlay(); mode = 'menu'; gelap(); Kendali.selesai(); jobs = []; deck = null; show('#card', false); show('#pause', false); show('#read', false); show('#pilih', false); if ($('#pArsip')) $('#pArsip').hidden = true; pil = null; show('#menu', true); $('#hud').classList.remove('on'); delete $('#hud').dataset.fase; tab('pMain'); prompt(''); $('#cap').style.opacity = $('#snd').style.opacity = 0; $('#cap').textContent = $('#snd').textContent = ''; document.title = GAME.title; if (document.pointerLockElement) document.exitPointerLock(); $('#bCont').hidden = !store.get('save', null); H.menu(); }
function begin(cont, extra) { opt.dif = +$('#dif').value; store.set('opt', opt); Snd.init(); Snd.hrtf = opt.hrtf; Snd.setVol(opt.vol); Snd.resume(); Snd.unduck(); resetRiwayat(); Kendali.mulai(); document.activeElement && document.activeElement.blur(); show('#menu', false); show('#pause', false); $('#hud').classList.add('on'); jobs = []; keys = {}; lock(); mode = 'play'; document.title = GAME.title; terang(); H.start(cont, extra || null); }
function lock() { if (Kendali.cara === 'tc') return; try { const p = $('#cv').requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
let was = 'play';
function pause() { if (mode !== 'play' && mode !== 'card') return; tutupOverlay(); was = mode; mode = 'pause'; gelap(); keys = {}; drag = false; Kendali.lepas(); if (H.blur) H.blur(); show('#pause', true); $('#pPause').hidden = false; $('#pSet2').hidden = true; if ($('#pArsip')) $('#pArsip').hidden = true; Snd.suspend(); if (document.pointerLockElement) document.exitPointerLock(); }
function resume() { show('#pause', false); if ($('#pArsip')) $('#pArsip').hidden = true; mode = was; document.title = GAME.title; Snd.resume(); Kendali.mulai(); if (aktifLayar()) terang(); lock(); }
function read(html) { tutupOverlay(); mode = 'read'; keys = {}; Kendali.lepas(); if (H.blur) H.blur(); $('#paper').innerHTML = html.replace(/Tekan (E(?: atau J)?) untuk menutup/, (s, k) => Kendali.cara === 'tc' ? 'Ketuk untuk menutup' : 'Tekan ' + Kendali.ramah(k) + ' untuk menutup'); $('#paper').scrollTop = 0; show('#read', true); Snd.fx.paper(); prompt(''); }
function unread() { show('#read', false); mode = 'play'; terang(); Snd.fx.paper(); if (H.readClose) H.readClose(); }
function apply(k) {
  if (!k || k === 'vol') Snd.setVol(opt.vol);
  if (!k || k === 'bright') E.setTone(opt.bright);
  if (!k || k === 'q') E.setQuality(opt.q);
  if (!k || k === 'gpu') { if (typeof Sinar !== 'undefined') Sinar.hidup = opt.gpu; }
  if (k === 'hrtf') Snd.hrtf = opt.hrtf;
  if (k === 'cap' && !opt.cap) { $('#snd').style.opacity = 0; $('#snd').textContent = ''; }
  if (!k || k === 'teks') document.documentElement.style.setProperty('--t', opt.teks || 1);
  if (mode === 'pause' && (k === 'gpu' || k === 'bright' || k === 'q' || k === 'soft') && H.redraw) H.redraw();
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
    else { i = document.createElement('input'); i.type = type; Object.assign(i, a); type === 'checkbox' ? i.checked = opt[k] : i.value = opt[k]; l.append(i); }
    i.oninput = () => { opt[k] = type === 'checkbox' ? i.checked : (k === 'teks' ? +i.value : i.value); store.set('opt', opt); apply(k); }; el.append(l);
  };
  row('Volume', 'range', 'vol', { min: 0, max: 1, step: .05 }); row('Kepekaan menoleh', 'range', 'sens', { min: .2, max: 3, step: .1 }); row('Kecerahan', 'range', 'bright', { min: .5, max: 2.4, step: .1 });
  row('Grafis', 'select', 'q', { o: [['auto', 'Otomatis'], ['darurat', 'Darurat (paling ringan)'], ['kentang', 'Kentang'], ['ringan', 'Ringan'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']] });
  const adaGPU = typeof Sinar !== 'undefined' && Sinar.ada;
  row(adaGPU ? 'Cahaya GPU (bayangan & VHS)' : 'Cahaya GPU (tidak tersedia)', 'checkbox', 'gpu', adaGPU ? {} : { disabled: true });
  row('Suara 3D (matikan jika tersendat)', 'checkbox', 'hrtf'); row('Teks untuk bunyi penting', 'checkbox', 'cap');
  row('Ukuran teks', 'select', 'teks', { o: [['0.85', 'Kecil'], ['1', 'Biasa'], ['1.25', 'Besar'], ['1.45', 'Sangat besar']] });
  row('Kejutan lebih lembut', 'checkbox', 'soft'); row('Goyangan kamera', 'checkbox', 'shake'); if (Kendali.bisaGetar) row('Getar saat hantaman', 'checkbox', 'getar');
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
}
function mutators(el, back) {
  el.innerHTML = '<p class="mut-head">Pengubah tantangan berlaku untuk Permainan baru dan Malam harian. Bisa dinyalakan sendiri-sendiri atau digabung.</p>';
  const item = (judul, ket, k) => {
    const l = document.createElement('label'); l.append(judul);
    const i = document.createElement('input'); i.type = 'checkbox'; i.checked = !!opt[k];
    i.oninput = () => { opt[k] = i.checked; store.set('opt', opt); if (H.refreshMenu) H.refreshMenu(); };
    l.append(i); el.append(l);
    const p = document.createElement('p'); p.className = 'mut-desc'; p.textContent = ket; el.append(p);
  };
  item('Tenaga Sore Terbatas', 'Tenaga sore berkurang 1 setiap hari; setiap langkah persiapan harus lebih cermat.', 'mutTenaga');
  item('Kaset Rusak', 'Pita VHS lebih aus dan berderau, tetapi tetap terbaca dan aman untuk mata.', 'mutKaset');
  item('Tanpa Petunjuk Pagi', 'Menyembunyikan daftar petunjuk tugas pagi, penanda gerak di pita, dan pengingat lokasi bukti.', 'mutSunyi');
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
}

/* ---------- masukan ---------- */
document.addEventListener('pointerlockchange', () => { const l = !!document.pointerLockElement; if (locked && !l) { keys = {}; drag = false; P.strafe = 0; P.lari = false; Kendali.lepas(); if (H.blur) H.blur(); if (mode !== 'read') pause(); } locked = l; });
document.addEventListener('mousemove', e => {
  if (mode !== 'play' || !(locked || drag)) return; const k = .0021 * opt.sens, x = clamp(e.movementX, -180, 180), y = clamp(e.movementY, -180, 180);
  P.yaw += x * k; P.pitch = clamp(P.pitch - y * k, -1.3, 1.3); P.mx = clamp(P.mx - x * .0009, -.16, .16); P.my = clamp(P.my - y * .0009, -.12, .12);
});
addEventListener('mousedown', e => { if (mode === 'card') { if (deck.a > .7) nextCard(); return; } if (e.target.id !== 'cv' && e.target.id !== 'cvgl') return; if (mode === 'play' && !locked) { drag = true; lock(); } if (mode === 'play' && e.button === 2) { keys.Zoom = true; H.key('Mouse2'); } else if (mode === 'play' && e.button === 0 && locked) H.key('Mouse0'); });
addEventListener('mouseup', e => { drag = false; if (e.button === 2) { keys.Zoom = false; if (H.up && mode === 'play') H.up('Mouse2'); } }); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (/^(Arrow|Space|Tab)/.test(e.code) && mode !== 'menu' && mode !== 'pause') e.preventDefault(); if (e.repeat) return;
  if (mode === 'read') { if (/^(KeyE|KeyJ|KeyQ|Escape|Enter|Space)$/.test(e.code)) unread(); else if (/^Arrow(Up|Down)$/.test(e.code)) $('#paper').scrollTop += e.code === 'ArrowDown' ? 90 : -90; return; }
  if (mode === 'pilih') { const n = +(e.code.match(/^(?:Digit|Numpad)([1-9])$/) || [])[1], l = [...document.querySelectorAll('#pilih button')], i = l.indexOf(document.activeElement); if (n && l[n - 1]) tutupPilih(n - 1); else if (/^Arrow(Down|Up)$/.test(e.code)) l[(i + (e.code === 'ArrowDown' ? 1 : -1) + l.length) % l.length].focus(); else if (e.code === 'KeyE' && i >= 0) tutupPilih(i); else if (/^(Escape|KeyQ)$/.test(e.code) && pil.batal !== undefined) tutupPilih(-1); return; }
  if (mode === 'menu') { if (e.code === 'Escape' && $('#pMain') && $('#pMain').hidden) tab('pMain'); return; }
  if (mode === 'pause') {
    if (e.code === 'Escape') {
      if ($('#pSet2') && !$('#pSet2').hidden) { $('#pSet2').hidden = true; $('#pPause').hidden = false; }
      else if ($('#pArsip') && !$('#pArsip').hidden) { $('#pArsip').hidden = true; $('#pPause').hidden = false; }
      else resume();
    }
    return;
  }
  if (mode === 'card') { if (e.code === 'Escape') pause(); else if (/^(KeyE|Enter|Space)$/.test(e.code) && deck.a > .7) nextCard(); return; }
  if (mode !== 'play') return; keys[e.code] = true; if (e.code === 'Escape' || e.code === 'KeyP') pause(); else H.key(e.code);
});
addEventListener('keyup', e => { keys[e.code] = false; if (H.up && mode === 'play') H.up(e.code); });
addEventListener('blur', () => { keys = {}; drag = false; pm = {}; P.strafe = 0; P.lari = false; Kendali.lepas(); if (H.blur) H.blur(); pause(); });
addEventListener('focus', () => { if (!document.hidden) document.title = GAME.title; });
addEventListener('pagehide', () => { if (mode !== 'menu' && H.onQuit) H.onQuit(); keys = {}; drag = false; pm = {}; gelap(); Kendali.lepas(); });
addEventListener('resize', () => { E.fit(); if (mode === 'pause' && H.redraw) H.redraw(); });
addEventListener('orientationchange', () => setTimeout(() => { E.fit(); if (mode === 'pause' && H.redraw) H.redraw(); }, 350));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    keys = {}; drag = false; pm = {}; P.strafe = 0; P.lari = false; Kendali.lepas(); gelap(); if (H.blur) H.blur();
    if (mode === 'play' || mode === 'card') pause();
    document.title = mode !== 'menu' ? GAME.away : GAME.title;
  } else {
    document.title = GAME.title;
    if (aktifLayar()) terang();
  }
});

/* gamepad: gerak pandang, dan memilih tombol menu dengan arah + A */
function look(x, y) { if (mode !== 'play') return; const k = .0021 * opt.sens; P.yaw += x * k; P.pitch = clamp(P.pitch - y * k, -1.3, 1.3); P.mx = clamp(P.mx - x * .0009, -.16, .16); P.my = clamp(P.my - y * .0009, -.12, .12); }
let pm = {};
function padMenu(g) {
  if (mode !== 'menu' && mode !== 'pause' && mode !== 'pilih') { pm.a = pm.s = 1; return false; } const b = i => !!(g.buttons[i] && g.buttons[i].pressed), y = g.axes[1] || 0, dn = b(13) || y > .6, up = b(12) || y < -.6;
  const l = [...document.querySelectorAll((mode === 'menu' ? '#menu' : mode === 'pilih' ? '#pilih' : '#pause') + ' :is(button,select,input)')].filter(e => e.offsetParent), i = l.indexOf(document.activeElement);
  if ((dn || up) && !pm.m && l.length) l[(i + (dn ? 1 : -1) + l.length) % l.length].focus(); pm.m = dn || up; if (b(0) && !pm.a && document.activeElement) document.activeElement.click(); pm.a = b(0);
  if (mode === 'pause' && b(9) && !pm.s) resume(); pm.s = b(9); return true;
}

/* ---------- putaran utama ---------- */
function step(d) {
  dt = clamp(d, .001, .05); if (mode === 'pause' || mode === 'read' || mode === 'pilih') return; texts();
  if (mode === 'card') { deck.t -= dt; deck.a += dt; if (deck.t <= 0) nextCard(); return; }
  now += dt; if (mode === 'play') runJobs(); if (mode === 'card') return;
  if (mode === 'play') { const k = 1 - Math.min(1, dt * 9); P.mx *= k; P.my *= k; }
  H.frame();
}
let last = 0;
function loop(t) { requestAnimationFrame(loop); const d = (t - last) / 1000; if (d < .0145) return; last = t; Kendali.poll(d); const a = performance.now(); try { step(d); } catch (e) { console.error(e); } Kendali.atur(mode === 'play' && H.tombol ? H.tombol() : null); if (mode === 'play' || mode === 'menu') E.tune(d, performance.now() - a); }
function boot() {
  $('#bCont').onclick = () => begin(true); $('#bPlay').onclick = () => begin(false);
  if ($('#bHari')) $('#bHari').onclick = () => begin(false, { harian: H.kodeHarian ? H.kodeHarian() : 1 });
  if ($('#bTant')) $('#bTant').onclick = () => { mutators($('#pTant'), () => tab('pMain')); tab('pTant'); };
  $('#bHow').onclick = () => tab('pHow'); $('#bSet').onclick = () => { settings($('#pSet'), () => tab('pMain')); tab('pSet'); }; $('[data-back]').onclick = () => tab('pMain');
  $('#dif').value = opt.dif; $('#bFull').onclick = $('#bFull2').onclick = Kendali.full; $('#bRes').onclick = resume; $('#bQuit').onclick = () => { if (H.onQuit) H.onQuit(); Snd.resume(); Snd.unduck(); toMenu(); };
  $('#bSet2').onclick = () => { $('#pPause').hidden = true; if ($('#pArsip')) $('#pArsip').hidden = true; $('#pSet2').hidden = false; settings($('#pSet2'), () => { $('#pPause').hidden = false; $('#pSet2').hidden = true; }); };
  if ($('#bArsip')) {
    $('#bArsip').onclick = () => {
      $('#pPause').hidden = true; $('#pSet2').hidden = true; $('#pArsip').hidden = false;
      if ($('#arsIsi') && H.arsipHTML) $('#arsIsi').innerHTML = H.arsipHTML();
    };
  }
  if ($('#bArsipBack')) {
    $('#bArsipBack').onclick = () => { $('#pArsip').hidden = true; $('#pPause').hidden = false; };
  }
  Kendali.init({ stick: true, look, buttons: GAME.touch, pad: GAME.pad, close: [['#read', 'KeyE']], menu: padMenu, ganti: () => { pr = '-'; }, ketuk: () => { if (mode === 'play' && pr.length > 1) { H.key('KeyE'); } } });
  E.init($('#cv')); if (typeof Sinar !== 'undefined') Sinar.siap(); apply(); toMenu(); requestAnimationFrame(loop);
}
/* jalan kaki dengan tombol; mengembalikan jarak tempuh */
function walkInput(sp, run) {
  P.yaw += ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 2.2; P.pitch = clamp(P.pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * dt * 1.4, -1.3, 1.3);
  const an = Kendali.arah, f = an ? -an.y : (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = an ? an.x : (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), l = Math.hypot(f, s), v = l ? (run ? run : sp) * Math.min(1, l) * (f < 0 ? .8 : 1) : 0;
  P.sp = (P.sp || 0) + (v - (P.sp || 0)) * Math.min(1, dt * 10);
  P.strafe = (P.strafe || 0) + ((l ? s / Math.max(1, l) : 0) - (P.strafe || 0)) * Math.min(1, dt * 9);
  P.lari = !!(run && l > .2 && f >= -.2);
  if (l) { P.dx = (Math.sin(P.yaw) * f + Math.cos(P.yaw) * s) / l; P.dz = (-Math.cos(P.yaw) * f + Math.sin(P.yaw) * s) / l; }
  P.x += (P.dx || 0) * P.sp * dt; P.z += (P.dz || 0) * P.sp * dt; return l;
}
/* sasaran yang ditunjuk pandangan: [{x,y,z,r,t,f,hold?}] */
function aim(list, minC = .86) {
  let b = null, q = 0; const cp = Math.cos(P.pitch), fx = Math.sin(P.yaw) * cp, fy = Math.sin(P.pitch), fz = -Math.cos(P.yaw) * cp;
  for (const o of list) { const dx = o.x - P.x, dy = o.y - P.y, dz = o.z - P.z, h = Math.hypot(dx, dz); if (h > o.r) continue; const d = Math.hypot(h, dy) || 1, c = (dx * fx + dy * fy + dz * fz) / d, m = (o.c || (d < 1 ? minC - .2 : minC)) - (Kendali.cara === 'kb' ? 0 : .07); const s = c - m + (o.pri || 0); if (c > m && (!b || s > q)) { q = s; b = o; } } return b;
}
