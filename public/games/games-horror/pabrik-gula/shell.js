'use strict';
/* Kerangka umum: penyimpanan, setelan, teks, kartu cerita, menu, jeda, masukan, putaran utama.
   Gim mengisi objek H: start(lanjut), frame(dt), key(kode), menu(), readClose(). */
const $ = s => document.querySelector(s), E = Engine, cam = E.cam;
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b, c, d) => Math.hypot(a - c, b - d), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), lerp = (a, b, t) => a + (b - a) * t;
const store = (() => {
  const mem = {};
  return {
    get(k, d) {
      const fk = GAME.key + k;
      try { const v = localStorage.getItem(fk); if (v !== null) return JSON.parse(v); } catch (e) { }
      return fk in mem ? mem[fk] : d;
    },
    set(k, v) {
      const fk = GAME.key + k;
      mem[fk] = v;
      try { localStorage.setItem(fk, JSON.stringify(v)); } catch (e) { }
    },
    del(k) {
      const fk = GAME.key + k;
      delete mem[fk];
      try { localStorage.removeItem(fk); } catch (e) { }
    }
  };
})();
const opt = Object.assign({ vol: .8, sens: 1, bright: 1, q: 'auto', gpu: true, cap: true, soft: false, shake: true, hrtf: true, dif: 1, teks: 1, tunggu: false, mutTanpaBaut: false, mutCerdas: false, mutSatu: false }, store.get('opt', {}));
const H = {}; let mode = 'menu', keys = {}, P = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0, mx: 0, my: 0 }, dt = 0, now = 0, locked = false, drag = false, jobs = [];

/* di HP layar tidak padam sendiri selama bermain, kalau perambannya mengizinkan */
let jaga = null;
function terang() {
  const hp = alat === 'sentuh' || (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches);
  if (!hp || mode !== 'play' || !navigator.wakeLock || (jaga && !jaga.released)) return;
  try { navigator.wakeLock.request('screen').then(w => { jaga = w; if (mode !== 'play' || document.hidden) gelap(); }, () => { }); } catch (e) { }
}
function gelap() { if (jaga) { try { jaga.release().catch(() => { }); } catch (e) { } jaga = null; } }
function bersih() { keys = {}; drag = false; if (typeof Kendali !== 'undefined' && Kendali.lepas) Kendali.lepas(); if (H.up && (mode === 'play' || mode === 'pause')) { H.up('KeyE'); H.up('Mouse2'); } }

/* ---------- waktu permainan: ikut berhenti saat jeda ---------- */
const after = (t, f) => jobs.push({ t: now + t, f });
function runJobs() { for (let i = 0; i < jobs.length; i++) if (jobs[i].t <= now) { const j = jobs.splice(i--, 1)[0]; j.f(); } }

/* ---------- alat masukan yang sedang dipakai: petunjuk tombol mengikutinya ---------- */
let alat = matchMedia('(pointer:coarse)').matches ? 'sentuh' : 'kb'; const NPAD = { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT', 9: 'Start' };
const tb = k => { if (alat === 'sentuh') { const t = GAME.touch.find(q => q[1] === k); if (t) return 'tombol ' + t[0]; } if (alat === 'pad') for (const i in GAME.pad) if (GAME.pad[i] === k) return NPAD[i]; return k === 'Space' ? 'Spasi' : k.replace('Key', ''); };
/* riwayat cerita dan teks, bisa dibaca ulang dari catatan */
let cerita = [], teks = []; const ingat = t => { if (!t || teks[teks.length - 1] === t) return; teks.push(t); if (teks.length > 14) teks.shift(); };
const aman = t => String(t).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));
const arsip = () => `<div id="ars"><h3>Cerita</h3>${cerita.length ? cerita.map(q => `<p>${q[0] ? `<b>${aman(q[0])}</b><br>` : ''}${aman(q[1]).replace(/\n/g, '<br>')}</p>`).join('') : '<p>Belum ada.</p>'}<h3>Yang baru terdengar</h3><p>${teks.map(aman).join('<br>')}</p></div>`;

/* ---------- teks ---------- */
let capT = 0, sndT = 0, sndPri = 0, fadeTimer = 0;
function show(id, on) { $(id).classList.toggle('on', on); }
function crossFade(ms = 360) {
  const f = $('#fade'); if (!f) return;
  clearTimeout(fadeTimer);
  f.style.transition = 'none';
  f.style.opacity = 1;
  void f.offsetWidth;
  f.style.transition = `opacity ${ms}ms ease-out`;
  fadeTimer = setTimeout(() => { f.style.opacity = 0; }, 32);
}
function syncPadAttr() {
  const r = document.documentElement;
  if (alat === 'pad') { if (r.dataset.pad !== '1') r.dataset.pad = '1'; }
  else if (r.dataset.pad) delete r.dataset.pad;
}
function say(t, d) { if (mode === 'play') ingat(t); const c = $('#cap'); c.textContent = t; c.style.opacity = t ? 1 : 0; capT = d || Math.max(2.8, t.length * .068); }
/* teks bunyi, dengan arah bila sumbernya diketahui; pri mencegah bunyi latar menimpa bahaya */
function cue(t, x, z, d, pri = 1) {
  if (!opt.cap) return;
  if (sndT > 0 && pri < sndPri) return;
  let a = '';
  if (x !== undefined && x !== null) { const r = wrap(Math.atan2(x - P.x, -(z - P.z)) - P.yaw), q = Math.abs(r); a = q < .6 ? ' ▲ depan' : q > 2.5 ? ' ▼ belakang' : r > 0 ? ' ► kanan' : ' ◄ kiri'; }
  const c = $('#snd'); c.textContent = '[' + t + ']' + a; c.style.opacity = 1; sndT = d || 2.4; sndPri = pri; ingat('[' + t + ']');
}
function texts() { if (capT > 0 && (capT -= dt) <= 0) $('#cap').style.opacity = 0; if (sndT > 0 && (sndT -= dt) <= 0) { $('#snd').style.opacity = 0; sndPri = 0; } }
let pr = '', br = -1, pa0 = '';
function prompt(t, bar = 0) { if (t !== pr || alat !== pa0) { pr = t; pa0 = alat; $('#pr').innerHTML = t ? `<b>${alat === 'pad' ? 'A' : alat === 'sentuh' ? 'Aksi' : 'E'}</b>` + t : ''; document.documentElement.classList.toggle('ada', !!t); } const b = Math.round(bar * 50); if (b !== br) { br = b; $('#bar').style.display = b ? 'block' : 'none'; $('#bar i').style.width = b * 2 + '%'; } }

/* ---------- kartu cerita: [[judul, isi, detik], ...] ---------- */
const vmVis = on => { const v = $('#vm'); if (v) v.style.opacity = on ? '' : '0'; };
let deck = null;
function cards(list, done) { deck = { list, i: -1, t: 0, a: 0, done }; mode = 'card'; bersih(); vmVis(false); prompt(''); $('#cap').style.opacity = $('#snd').style.opacity = 0; nextCard(); }
function nextCard() {
  const d = deck; if (++d.i >= d.list.length) { deck = null; show('#card', false); mode = 'play'; vmVis(true); crossFade(320); d.done(); return; }
  const c = d.list[d.i]; $('#card h2').textContent = c[0]; $('#card p').textContent = c[1]; d.t = c[2] || Math.max(3.4, 1.8 + c[1].length * .058); d.a = 0; $('#card small').textContent = opt.tunggu ? (alat === 'sentuh' ? 'Ketuk untuk lanjut' : tb('KeyE') + ' untuk lanjut') : ''; if (c[1] && !c[4] && !cerita.some(q => q[1] === c[1])) { cerita.push([c[0], c[1]]); if (cerita.length > 40) cerita.shift(); store.set('cerita', cerita); } if (c[3]) c[3](); show('#card', true);
}

/* ---------- menu, jeda, setelan ---------- */
const MUTS = ['mutTanpaBaut', 'mutCerdas', 'mutSatu'];
const tab = id => { for (const p of ['pMain', 'pTant', 'pHow', 'pSet']) { const e = $('#' + p); if (e) e.hidden = p !== id; } };
function mutSync() {
  let n = 0;
  for (const k of MUTS) {
    const el = $('#' + k);
    if (el) el.checked = !!opt[k];
    if (opt[k]) n++;
  }
  const bt = $('#bTant');
  if (bt) bt.textContent = n ? `Mode Tantangan (${n} aktif)` : 'Mode Tantangan';
}
function toMenu() { mode = 'menu'; gelap(); bersih(); jobs = []; deck = null; sndPri = 0; vmVis(false); show('#card', false); show('#pause', false); show('#read', false); show('#menu', true); $('#hud').classList.remove('on'); tab('pMain'); prompt(''); $('#cap').style.opacity = $('#snd').style.opacity = 0; const ob = $('#ob'); if (ob) { ob.textContent = ''; ob.style.opacity = 0; } if (document.pointerLockElement) document.exitPointerLock(); $('#bCont').hidden = !store.get('save', null); $('#bPil').hidden = !store.get('ends', []).length || !store.get('pilih', null); $('#rVar').hidden = !store.get('ends', []).length; mutSync(); daftar(); H.menu(); crossFade(300); }
/* daftar akhir: yang belum terbuka hanya memberi isyarat */
function daftar() { const e = store.get('ends', []), d = store.get('hariDone', []), td = (() => { const q = new Date(); return q.getFullYear() * 10000 + (q.getMonth() + 1) * 100 + q.getDate(); })(); const bh = $('#bHari'); if (bh) bh.textContent = d.includes(td) ? 'Tantangan Harian (selesai hari ini)' : 'Tantangan Harian'; $('#rec').innerHTML = e.length ? 'Akhir yang sudah terbuka:<br>' + GAME.akhir.map(a => e.includes(a[0]) ? `<b>${a[1]}</b>` : `<i>${a[2]}</i>`).join('<br>') : ''; }
function begin(cont, cfg) { cerita = cont ? store.get('cerita', []) : []; teks = []; opt.vari = $('#vari') ? $('#vari').value : '0'; opt.dif = +$('#dif').value; store.set('opt', opt); Snd.init(); Snd.hrtf = opt.hrtf; Snd.setVol(opt.vol); Snd.resume(); document.activeElement && document.activeElement.blur(); show('#menu', false); show('#pause', false); $('#hud').classList.add('on'); crossFade(380); jobs = []; bersih(); lock(); mode = 'play'; vmVis(true); terang(); H.start(cont, cfg || null); }
const tutup = () => alat === 'sentuh' ? 'Ketuk untuk menutup' : `Tekan ${tb('KeyE')} untuk menutup`;
function lock() { if (alat === 'sentuh') return Kendali.masuk(); try { const p = $('#cv').requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
let was = 'play';
function pause() { if (mode !== 'play' && mode !== 'card') return; was = mode; mode = 'pause'; gelap(); bersih(); show('#pause', true); $('#pPause').hidden = false; $('#pSet2').hidden = true; Snd.suspend(); if (document.pointerLockElement) document.exitPointerLock(); }
function resume() { show('#pause', false); mode = was; Snd.resume(); if (mode === 'play') terang(); lock(); }
let lembar = [];
function read(html, ...lain) { mode = 'read'; bersih(); lembar = lain; vmVis(false); $('#paper').innerHTML = html + (lain.length ? `<small class="lj">${alat === 'sentuh' ? 'Ketuk' : tb('KeyJ')}: halaman berikutnya</small>` : ''); $('#paper').scrollTop = 0; show('#read', true); Snd.fx.paper(); prompt(''); }
const balik = () => lembar.length ? (() => { const [a, ...b] = lembar; read(a, ...b); })() : unread();
function unread() { lembar = []; show('#read', false); mode = 'play'; vmVis(true); Snd.fx.paper(); if (H.readClose) H.readClose(); }
function apply(k) {
  if (!k || k === 'vol') Snd.setVol(opt.vol);
  if (!k || k === 'bright') E.setTone(opt.bright);
  if (!k || k === 'q') E.setQuality(opt.q);
  if ((!k || k === 'gpu') && typeof Sinar !== 'undefined') Sinar.hidup = opt.gpu;
  if (k === 'hrtf') Snd.hrtf = opt.hrtf;
  if (!k || k === 'cap') { if (!opt.cap) { sndT = 0; sndPri = 0; const s = $('#snd'); if (s) s.style.opacity = 0; } }
  if (!k || k === 'teks') document.documentElement.style.setProperty('--t', opt.teks);
  if ((mode === 'pause' || mode === 'menu') && (!k || k === 'gpu' || k === 'bright' || k === 'q') && H.redraw) H.redraw();
}
function settings(el, back) {
  el.innerHTML = '';
  const row = (t, type, k, a = {}) => {
    const l = document.createElement('label'); l.append(t); let i, valEl = null;
    if (type === 'select') { i = document.createElement('select'); for (const [v, n] of a.o) i.add(new Option(n, v)); i.value = opt[k]; }
    else { i = document.createElement('input'); i.type = type; Object.assign(i, a); type === 'checkbox' ? i.checked = opt[k] : i.value = opt[k]; }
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
  row('Volume', 'range', 'vol', { min: 0, max: 1, step: .05 }); row(alat === 'sentuh' ? 'Kepekaan geser' : 'Kepekaan mouse', 'range', 'sens', { min: .2, max: 3, step: .1 }); row('Kecerahan', 'range', 'bright', { min: .5, max: 2.4, step: .1 });
  row('Grafis', 'select', 'q', { o: [['auto', 'Otomatis'], ['darurat', 'Darurat (paling ringan)'], ['kentang', 'Kentang'], ['ringan', 'Ringan'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']] });
  if (typeof Sinar !== 'undefined') {
    const l = document.createElement('label'); l.append(Sinar.tersedia ? 'Cahaya GPU (bayangan & uap)' : 'Cahaya GPU (tidak tersedia)');
    const i = document.createElement('input'); i.type = 'checkbox'; i.checked = !!(Sinar.tersedia && opt.gpu); i.disabled = !Sinar.tersedia;
    i.oninput = () => { opt.gpu = i.checked; store.set('opt', opt); apply('gpu'); }; l.append(i); el.append(l);
  }
  row('Suara 3D (matikan jika tersendat)', 'checkbox', 'hrtf'); row('Teks bunyi berarah', 'checkbox', 'cap'); row('Ukuran teks', 'select', 'teks', { o: [['0.85', 'Kecil'], ['1', 'Biasa'], ['1.25', 'Besar'], ['1.5', 'Sangat besar']] }); row('Kartu cerita menunggu tombol', 'checkbox', 'tunggu'); row('Kejutan lebih lembut', 'checkbox', 'soft'); row('Goyangan kamera', 'checkbox', 'shake');
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
}

/* ---------- masukan ---------- */
document.addEventListener('pointerlockchange', () => { const l = !!document.pointerLockElement; if (!l) bersih(); if (locked && !l) pause(); locked = l; });
document.addEventListener('mousemove', e => {
  if (mode !== 'play' || !(locked || drag)) return; const k = .0021 * opt.sens, x = clamp(e.movementX, -180, 180), y = clamp(e.movementY, -180, 180);
  P.yaw += x * k; P.pitch = clamp(P.pitch - y * k, -1.3, 1.3); P.mx = clamp(P.mx - x * .0009, -.16, .16); P.my = clamp(P.my - y * .0009, -.12, .12);
});
addEventListener('mousedown', e => { alat = e.isTrusted && alat !== 'sentuh' ? 'kb' : alat; if (mode === 'card') { if (deck.a > .7) nextCard(); return; } if (e.target.id !== 'cv' && e.target.id !== 'cvgl') return; if (mode === 'play' && !locked) { drag = true; lock(); } if (mode === 'play' && e.button === 2) { keys.Zoom = true; H.key('Mouse2'); } else if (mode === 'play' && e.button === 0 && locked) H.key('Mouse0'); });
addEventListener('mouseup', e => { drag = false; if (e.button === 2) { keys.Zoom = false; if (H.up && mode === 'play') H.up('Mouse2'); } }); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return; if (e.isTrusted && /^(Key|Arrow|Space|Shift|Enter|Tab|Escape)/.test(e.code)) { alat = 'kb'; Kendali.mau(false); }
  if (/^(Arrow|Space|Tab)/.test(e.code) && mode !== 'menu' && mode !== 'pause') e.preventDefault(); if (e.repeat) return;
  if (mode === 'read') { if (e.code === 'KeyJ' || e.code === 'KeyE' && alat === 'sentuh') balik(); else if (/^(KeyE|Escape|Enter|Space)$/.test(e.code)) unread(); else if (/^Arrow(Up|Down)$/.test(e.code)) $('#paper').scrollTop += e.code === 'ArrowDown' ? 90 : -90; return; }
  if (mode === 'pause') { if (e.code === 'Escape') resume(); return; }
  if (mode === 'card') { if (e.code === 'Escape') pause(); else if (/^(KeyE|Enter|Space)$/.test(e.code) && deck.a > .7) nextCard(); return; }
  if (mode !== 'play') return; keys[e.code] = true; if (e.code === 'Escape' || e.code === 'KeyP') pause(); else H.key(e.code);
});
addEventListener('keyup', e => { keys[e.code] = false; if (H.up && mode === 'play') H.up(e.code); });
addEventListener('blur', () => { bersih(); pause(); });
addEventListener('resize', () => { E.fit(); if (mode === 'pause' && H.redraw) H.redraw(); });
addEventListener('orientationchange', () => setTimeout(() => { E.fit(); if (mode === 'pause' && H.redraw) H.redraw(); }, 120));
document.addEventListener('visibilitychange', () => { if (document.hidden) { bersih(); gelap(); pause(); } else if (mode === 'play') terang(); document.title = document.hidden && mode === 'pause' ? GAME.away : GAME.title; });

/* gamepad: gerak pandang, dan memilih tombol menu dengan arah + A */
function look(x, y) { if (mode !== 'play') return; const k = .0021 * opt.sens; P.yaw += x * k; P.pitch = clamp(P.pitch - y * k, -1.3, 1.3); P.mx = clamp(P.mx - x * .0006, -.16, .16); P.my = clamp(P.my - y * .0006, -.12, .12); }
let pm = {};
function padMenu(g) {
  if (mode !== 'menu' && mode !== 'pause') { pm.a = pm.s = pm.b = 1; return false; }
  const b = i => !!(g.buttons[i] && g.buttons[i].pressed), y = g.axes[1] || 0, x = g.axes[0] || 0, dn = b(13) || y > .6, up = b(12) || y < -.6, rt = b(15) || x > .6, lt = b(14) || x < -.6;
  const l = [...document.querySelectorAll((mode === 'menu' ? '#menu' : '#pause') + ' :is(button,select,input)')].filter(e => e.offsetParent && !e.disabled), i = l.indexOf(document.activeElement);
  if ((dn || up) && !pm.m && l.length) l[(i + (dn ? 1 : -1) + l.length) % l.length].focus(); pm.m = dn || up;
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
  if (b(0) && !pm.a && document.activeElement && l.includes(document.activeElement)) document.activeElement.click(); pm.a = b(0);
  if (b(1) && !pm.b) {
    if (mode === 'menu') { if ($('#pMain').hidden) tab('pMain'); }
    else if (mode === 'pause') { if (!$('#pSet2').hidden) { $('#pPause').hidden = false; $('#pSet2').hidden = true; } else resume(); }
  }
  pm.b = b(1);
  if (mode === 'pause' && b(9) && !pm.s) resume(); pm.s = b(9); return true;
}
addEventListener('gamepaddisconnected', () => { if (alat === 'pad') { alat = 'kb'; syncPadAttr(); } });

/* ---------- putaran utama ---------- */
function step(d) {
  dt = clamp(d, .001, .05); if (mode === 'pause' || mode === 'read') return; texts();
  if (mode === 'card') { deck.t -= dt; deck.a += dt; if (deck.t <= 0 && !opt.tunggu) nextCard(); return; }
  now += dt; if (mode === 'play') runJobs(); if (mode === 'card') return;
  if (mode === 'play') { const k = 1 - Math.min(1, dt * 9); P.mx *= k; P.my *= k; }
  H.frame();
}
let last = 0;
function loop(t) { requestAnimationFrame(loop); const d = (t - last) / 1000; if (d < .0145) return; last = t; Kendali.poll(d); syncPadAttr(); Kendali.tampil(mode === 'play'); const a = performance.now(); try { step(d); } catch (e) { console.error(e); } if (mode === 'play' || mode === 'menu') E.tune(d, performance.now() - a); }
function boot() {
  $('#bCont').onclick = () => begin(true); $('#bPlay').onclick = () => begin(false); $('#bPil').onclick = () => begin('pilih');
  if ($('#bHari')) $('#bHari').onclick = () => begin(false, { daily: true });
  if ($('#bTant')) $('#bTant').onclick = () => { mutSync(); tab('pTant'); };
  if ($('#bTantGo')) $('#bTantGo').onclick = () => begin(false);
  for (const k of MUTS) { const el = $('#' + k); if (el) el.oninput = () => { opt[k] = el.checked; store.set('opt', opt); mutSync(); }; }
  $('#bHow').onclick = () => tab('pHow'); $('#bSet').onclick = () => { settings($('#pSet'), () => tab('pMain')); tab('pSet'); };
  for (const b of document.querySelectorAll('[data-back]')) b.onclick = () => tab('pMain');
  $('#dif').value = opt.dif; $('#bFull').onclick = $('#bFull2').onclick = Kendali.full; $('#bRes').onclick = resume; $('#bQuit').onclick = () => { if (H.quit) H.quit(); Snd.resume(); toMenu(); }; $('#bSet2').onclick = () => { $('#pPause').hidden = true; $('#pSet2').hidden = false; settings($('#pSet2'), () => { $('#pPause').hidden = false; $('#pSet2').hidden = true; }); };
  addEventListener('beforeunload', () => { if ((mode === 'play' || mode === 'pause') && H.quit) H.quit(); });
  Kendali.init({ stick: true, look, buttons: GAME.touch, pad: GAME.pad, close: [['#read', 'KeyE']], menu: padMenu, jeda: pause, ubah: () => E.W && E.fit() });
  E.init($('#cv')); if (typeof Sinar !== 'undefined') Sinar.siap(); const kl = store.get('mutu', null); if (kl) { E.quality.awal = kl[0]; } E.quality.simpan = (t, c) => store.set('mutu', [t, c]); E.quality.tier = E.quality.awal; if (GAME.jalur !== undefined) Snd.jalur = Jalur.dengar; apply(); toMenu(); requestAnimationFrame(loop);
}
/* jalan kaki dengan tombol; mengembalikan jarak tempuh */
function walkInput(sp, run) {
  P.yaw += ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 2.2; P.pitch = clamp(P.pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * dt * 1.4, -1.3, 1.3);
  const j = Kendali.arah, f = j ? j[1] : (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = j ? j[0] : (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), l = Math.hypot(f, s), mag = Math.min(1, l), v = l > .01 ? (run ? run : sp) * (f < 0 ? .8 : 1) * mag : 0;
  P.strafe = l > .01 ? clamp(s / Math.max(1, l), -1, 1) * mag : 0;
  P.sp = (P.sp || 0) + (v - (P.sp || 0)) * Math.min(1, dt * 10); if (l > .01) { P.dx = (Math.sin(P.yaw) * f + Math.cos(P.yaw) * s) / l; P.dz = (-Math.cos(P.yaw) * f + Math.sin(P.yaw) * s) / l; }
  P.x += (P.dx || 0) * P.sp * dt; P.z += (P.dz || 0) * P.sp * dt; return l;
}
/* sasaran yang ditunjuk pandangan: [{x,y,z,r,t,f,hold?}] */
function aim(list, minC = .86) {
  let b = null, q = 0; const cp = Math.cos(P.pitch), fx = Math.sin(P.yaw) * cp, fy = Math.sin(P.pitch), fz = -Math.cos(P.yaw) * cp;
  for (const o of list) { const dx = o.x - P.x, dy = o.y - P.y, dz = o.z - P.z, h = Math.hypot(dx, dz); if (h > o.r) continue; const d = Math.hypot(h, dy) || 1, c = (dx * fx + dy * fy + dz * fz) / d, m = o.c || (d < 1 ? minC - .2 : minC); if (c > m && c - m > q - (o.pri || 0)) { q = c - m + (o.pri || 0); b = o; } } return b;
}

/* ---------- bunyi lewat bukaan ----------
   Bunyi di balik tembok terdengar dari pintu yang dilewatinya, lebih jauh dan lebih teredam. Peta dihitung paling banyak dua kali sedetik. */
const Jalur = (() => {
  let F = null, t = -9, px = 1e9, pz = 0;
  const peta = () => { if (now - t > .5 && dist(px, pz, P.x, P.z) > .4 || now < t) { t = now; px = P.x; pz = P.z; F = Geo.flow(F, P.x, P.z); } return F; };
  const far = (x, z) => { const f = peta(); return f ? Geo.far(f, x, z) : 999; };
  function dengar(x, z) {
    if (mode === 'menu' || !Geo.wallBlocked(P.x, P.z, x, z)) return [x, z, 0]; const lurus = dist(x, z, P.x, P.z); if (!GAME.jalur) return [x, z, .42]; const f = peta(); if (!f) return [x, z, .4];
    const jauh = Geo.far(f, x, z); if (jauh > 90) return [x, z, .5]; let a = x, b = z; for (let i = 0; i < 60; i++) { const n = Geo.next(f, a, b, 2); if (!n) break; a = n[0]; b = n[1]; if (!Geo.wallBlocked(P.x, P.z, a, b)) break; }
    const d = dist(a, b, P.x, P.z) || 1, k = Math.max(jauh, lurus) / d; return [P.x + (a - P.x) * k, P.z + (b - P.z) * k, clamp(.16 + (jauh - d) * .022, .16, .55)];
  }
  return { dengar, far, reset() { F = null; t = -9; px = 1e9; } };
})();

/* ---------- sutradara: tegang, senyap, dan jeda ----------
   k: rasa terancam 0..1. Sesudah puncak selalu ada masa tenang; sebelum kejutan ada senyap yang panjangnya acak, dan sepertiganya kosong. */
const Sutradara = (() => {
  let k = 0, puncak = 0, reda = 0, bisu = 0, mus = null, tunggu = null;
  return {
    get k() { return k; }, get reda() { return reda; }, reset() { k = puncak = reda = bisu = 0; tunggu = null; Jalur.reset(); },
    tick(v) { mus = mus || Snd.score(); k += (v - k) * Math.min(1, dt * (v > k ? 2.2 : .5)); if (v > .75) puncak = Math.min(8, puncak + dt); if (puncak > 1.2 && v < .25) { puncak = 0; reda = R(30, 45); bisu = R(1.5, 4); Snd.duck(bisu); } reda = Math.max(0, reda - dt); bisu = Math.max(0, bisu - dt); mus.tick(dt, k, bisu > 0); if (tunggu && (tunggu.t -= dt) <= 0) { const f = tunggu.f; tunggu = null; f(); } },
    boleh() { return !tunggu && reda <= 0 && k < .35; },
    /* f mengembalikan benar bila kejutannya jadi */
    kejut(f, kosong) { const t = Math.random() < .3 ? R(4.5, 9) : R(1.5, 4); bisu = t + .4; Snd.duck(t); tunggu = { t, f: Math.random() < .33 ? (kosong || (() => { })) : f }; }
  };
})();
