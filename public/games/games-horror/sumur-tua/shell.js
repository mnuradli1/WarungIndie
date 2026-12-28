'use strict';
/* Kerangka umum: penyimpanan aman, setelan, teks, arsip riwayat, kartu cerita, menu, jeda, masukan, putaran utama.
   Gim mengisi objek H: start(lanjut), frame(dt), key(kode), menu(), readClose(). */
const $ = s => document.querySelector(s), E = Engine, cam = E.cam;
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b, c, d) => Math.hypot(a - c, b - d), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), lerp = (a, b, t) => a + (b - a) * t;
const mem = {};
const store = {
  get(k, d) {
    const fk = GAME.key + k;
    try { const v = localStorage.getItem(fk); if (v !== null) return JSON.parse(v); } catch (e) { }
    if (Object.prototype.hasOwnProperty.call(mem, fk)) { try { return JSON.parse(mem[fk]); } catch (e) { } }
    return d;
  },
  set(k, v) {
    const fk = GAME.key + k, j = JSON.stringify(v);
    mem[fk] = j;
    try { localStorage.setItem(fk, j); } catch (e) { }
  },
  del(k) {
    const fk = GAME.key + k;
    delete mem[fk];
    try { localStorage.removeItem(fk); } catch (e) { }
  }
};
const opt = Object.assign({ vol: .8, sens: 1, bright: 1, q: 'auto', gpu: true, cap: true, teks: 1, tunggu: false, soft: false, shake: true, hrtf: !matchMedia('(pointer: coarse)').matches, dif: 1, layar: 'auto', gerak: 'tombol', ukuran: 1, mutMinyak: false, mutTanpaTali: false, mutSatu: false }, store.get('opt', {}));
const H = {}; let mode = 'menu', keys = {}, P = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0, mx: 0, my: 0 }, dt = 0, now = 0, locked = false, drag = false, jobs = [];
function dailyCode() { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function dailyLabel(c) { const s = String(c); return `${s.slice(6, 8)}/${s.slice(4, 6)}/${s.slice(0, 4)}`; }

/* ---------- waktu permainan: ikut berhenti saat jeda ---------- */
const after = (t, f) => jobs.push({ t: now + t, f });
function runJobs() { for (let i = 0; i < jobs.length; i++) if (jobs[i].t <= now) { const j = jobs.splice(i--, 1)[0]; j.f(); } }

/* ---------- arsip cerita & bunyi terakhir ---------- */
let cerita = [], teks = [];
const aman = t => String(t).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));
const ingat = t => { if (!t || teks[teks.length - 1] === t) return; teks.push(t); if (teks.length > 18) teks.shift(); };
const arsip = () => `<div id="ars"><h4>Yang baru terdengar</h4>${teks.length ? `<p>${teks.map(aman).join('<br>')}</p>` : '<p>Belum ada.</p>'}<h4>Catatan perjalanan</h4>${cerita.length ? cerita.map(q => `<p>${q[0] ? `<b>${aman(q[0])}</b><br>` : ''}${aman(q[1]).replace(/\n/g, '<br>')}</p>`).join('') : '<p>Belum ada.</p>'}</div>`;

/* ---------- teks ---------- */
/* nama tombol menurut alat yang sedang dipakai: papan ketik, gamepad, atau layar sentuh */
const nm = k => { const b = GAME.btn[k]; return b ? b[{ key: 0, pad: 1, touch: 2 }[Kendali.dev]] : k; };
let capT = 0, sndL = [], tp = '', obT = '';
function tip(t) { if (t !== tp) { tp = t; const e = $('#tip'); e.innerHTML = t.replace(/\[(\w+)\]/g, (a, k) => '<b>' + nm(k) + '</b>'); e.style.opacity = t ? 1 : 0; } }
function obTip(t) { if (t !== obT) { obT = t; const e = $('#ob'); if (!e) return; e.innerHTML = t ? t.replace(/\[(\w+)\]/g, (a, k) => '<b>' + nm(k) + '</b>') : ''; e.style.opacity = t ? 1 : 0; } }
function vmShow(on) { const v = $('#vm'); if (v) v.hidden = !on; }
function show(id, on) { $(id).classList.toggle('on', on); }
function say(t, d) { if (t && mode === 'play') ingat(t); const c = $('#cap'); c.textContent = t; c.style.opacity = t ? 1 : 0; capT = d || Math.max(2.8, t.length * .068); }
/* teks bunyi, dengan arah bila sumbernya diketahui */
function cue(t, x, z, d) {
  if (!t) return;
  let a = '';
  if (x !== undefined && x !== null) { const r = wrap(Math.atan2(x - P.x, -(z - P.z)) - P.yaw), q = Math.abs(r); a = q < .6 ? ' ▲ depan' : q > 2.5 ? ' ▼ belakang' : r > 0 ? ' ► kanan' : ' ◄ kiri'; }
  const s = '[' + t + ']' + a;
  if (mode === 'play') ingat('[' + t + ']');
  if (!opt.cap) return;
  sndL = sndL.filter(q => q.s !== s).slice(-1); sndL.push({ s, t: d || 2.6 }); sndShow();
}
/* dua baris sekaligus, supaya bunyi penting tidak tertimpa bunyi berikutnya */
function sndShow() { const c = $('#snd'); if (sndL.length) c.textContent = sndL.map(q => q.s).join('\n'); c.style.opacity = sndL.length ? 1 : 0; }
function texts() { if (capT > 0 && (capT -= dt) <= 0) $('#cap').style.opacity = 0; if (sndL.length) { const n = sndL.length; for (const q of sndL) q.t -= dt; sndL = sndL.filter(q => q.t > 0); if (sndL.length !== n) sndShow(); } }
/* letak kanvas di layar; di HP tegak kanvas hanya mengisi bagian atas */
let CR = { x: 0, y: 0, w: 1, h: 1 };
function relayout() { const c = $('#cv').getBoundingClientRect(); CR = { x: c.left, y: c.top, w: c.width || 1, h: c.height || 1 }; if (E.W) { E.setWide(Kendali.on ? clamp(1.55 / (CR.w / CR.h), 1, 1.35) : 1); E.fit(); } }
Kendali.onchange = () => { relayout(); const t = tp, o = obT; tp = null; obT = null; tip(t); obTip(o); pr = null; if (H.layout) H.layout(); };
let pr = '', br = -1;
function prompt(t, bar = 0) { const h = t ? '<b>' + nm('E') + '</b>' + t : ''; if (h !== pr) { pr = h; $('#pr').innerHTML = h; $('#hud').classList.toggle('ada', !!t); } const b = Math.round(bar * 50); if (b !== br) { br = b; $('#bar').style.display = b ? 'block' : 'none'; $('#bar i').style.width = b * 2 + '%'; } }

/* ---------- kartu cerita: [[judul, isi, detik, fn?, skipArsip?], ...] ---------- */
let deck = null;
function cards(list, done) { tip(''); obTip(''); vmShow(false); sndL = []; deck = { list, i: -1, t: 0, a: 0, done }; mode = 'card'; prompt(''); $('#cap').style.opacity = $('#snd').style.opacity = 0; nextCard(); }
function nextCard() {
  const d = deck; if (++d.i >= d.list.length) { deck = null; show('#card', false); mode = 'play'; d.done(); return; }
  const c = d.list[d.i]; $('#card h2').textContent = c[0]; $('#card p').textContent = c[1]; d.t = c[2] || Math.max(3.4, 1.8 + c[1].length * .058); d.a = 0;
  const sm = $('#card small'); if (sm) sm.textContent = opt.tunggu ? (Kendali.on ? 'Ketuk layar untuk lanjut' : `Tekan ${nm('E')} atau Spasi untuk lanjut`) : '';
  if (c[1] && !c[4] && !cerita.some(q => q[1] === c[1])) { cerita.push([c[0] || '', c[1]]); if (cerita.length > 36) cerita.shift(); store.set('cerita', cerita); }
  if (c[3]) c[3](); show('#card', true);
}

/* ---------- menu, jeda, setelan ---------- */
const REDUCED_MOTION = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function veilFlash() {
  const v = $('#veil'); if (!v || REDUCED_MOTION()) return;
  v.classList.add('on'); v.offsetWidth;
  requestAnimationFrame(() => requestAnimationFrame(() => v.classList.remove('on')));
}
const MUTS = ['mutMinyak', 'mutTanpaTali', 'mutSatu'];
const tab = id => {
  for (const p of ['pMain', 'pTant', 'pHow', 'pSet']) {
    const e = $('#' + p); if (!e) continue;
    const on = p === id; e.hidden = !on;
    if (on) { e.classList.remove('tabFade'); e.offsetWidth; e.classList.add('tabFade'); }
  }
};
function mutSync() {
  let n = 0;
  for (const k of MUTS) { const e = $('#' + k); if (e) e.checked = !!opt[k]; if (opt[k]) n++; }
  const b = $('#bTant'); if (b) b.textContent = n ? `Mode Tantangan (${n} aktif)` : 'Mode Tantangan';
  const h = $('#bHari');
  if (h) {
    const dc = dailyCode(), done = store.get('dailyDone', []);
    h.textContent = done.includes(dc) ? `Tantangan Harian (${dailyLabel(dc)} ✓)` : `Tantangan Harian (${dailyLabel(dc)})`;
  }
}
function toMenu() { const wasInGame = mode !== 'menu'; mode = 'menu'; tip(''); obTip(''); vmShow(false); sndL = []; jobs = []; deck = null; Kendali.lepas(); Kendali.gelap(); show('#card', false); show('#pause', false); show('#read', false); show('#menu', true); $('#hud').classList.remove('on'); tab('pMain'); mutSync(); prompt(''); $('#cap').style.opacity = $('#snd').style.opacity = 0; if (document.pointerLockElement) document.exitPointerLock(); $('#bCont').hidden = !store.get('save', null); document.title = GAME.title; H.menu(); if (wasInGame) veilFlash(); }
function begin(cont, cfg) { cerita = cont ? store.get('cerita', []) : []; teks = []; if (!cont) store.del('cerita'); Snd.init(); Snd.hrtf = opt.hrtf; Snd.setVol(opt.vol); Snd.resume(); Kendali.mulai(); if (Kendali.on) Kendali.terang(); document.activeElement && document.activeElement.blur(); veilFlash(); show('#menu', false); show('#pause', false); $('#hud').classList.add('on'); jobs = []; keys = {}; lock(); mode = 'play'; H.start(cont, cfg || null); }
function lock() { if (GAME.free || Kendali.dev === 'touch') return; try { const p = $('#cv').requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
let was = 'play';
function pause() { if (mode !== 'play' && mode !== 'card') return; was = mode; mode = 'pause'; vmShow(false); Kendali.lepas(); Kendali.gelap(); keys = {}; drag = false; show('#pause', true); $('#pPause').hidden = false; $('#pSet2').hidden = true; Snd.suspend(); if (document.pointerLockElement) document.exitPointerLock(); }
function resume() { show('#pause', false); mode = was; Snd.resume(); if (Kendali.dev === 'touch' || Kendali.on) Kendali.terang(); lock(); }
let readT = 0;
function read(html) {
  mode = 'read'; readT = performance.now(); vmShow(false); Kendali.lepas(); keys = {};
  if (Kendali.on) html = html.replace(/Tekan [^<]*?untuk menutup\./, 'Ketuk tombol Tutup atau area gelap untuk menutup.');
  $('#paper').innerHTML = html + '<button type="button" class="tutup">Tutup</button>';
  $('#paper').scrollTop = 0;
  const bt = $('#paper .tutup'); if (bt) bt.onclick = () => unread();
  show('#read', true); Snd.fx.paper(); prompt('');
}
function unread() { if (mode !== 'read') return; show('#read', false); mode = 'play'; Snd.fx.paper(); if (H.readClose) H.readClose(); }
addEventListener('click', e => { if (mode === 'read' && performance.now() - readT > 300 && e.target.id === 'read') unread(); });
function apply(k) {
  if (!k || /^(layar|gerak|ukuran)$/.test(k)) Kendali.set({ layar: opt.layar, gerak: opt.gerak, ukuran: opt.ukuran });
  if (!k || k === 'vol') Snd.setVol(opt.vol);
  if (!k || k === 'bright') { E.setTone(opt.bright); if (k === 'bright' && mode === 'pause') E.refresh(); }
  if (!k || k === 'q') { E.setQuality(opt.q); if (k === 'q' && mode === 'pause') E.refresh(); }
  if (!k || k === 'gpu') { if (typeof Sinar !== 'undefined') Sinar.hidup = !!opt.gpu; if (k === 'gpu' && mode === 'pause') E.refresh(); }
  if (!k || k === 'teks') document.documentElement.style.setProperty('--t', opt.teks);
  if (k === 'cap' && !opt.cap) { sndL = []; sndShow(); }
  if (k === 'hrtf') Snd.hrtf = opt.hrtf;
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
      opt[k] = type === 'checkbox' ? i.checked : type === 'range' || a.num ? +i.value : i.value;
      if (out) out.textContent = fmtPct(opt[k]);
      store.set('opt', opt); apply(k);
    };
    el.append(l); return i;
  };
  row('Volume', 'range', 'vol', { min: 0, max: 1, step: .05 });
  row(Kendali.on ? 'Kepekaan menoleh' : 'Kepekaan mouse', 'range', 'sens', { min: .2, max: 3, step: .1 });
  row('Kecerahan', 'range', 'bright', { min: .5, max: 2.4, step: .1 });
  row('Grafis', 'select', 'q', { o: [['auto', 'Otomatis'], ['kentang', 'Kentang (paling ringan)'], ['ringan', 'Ringan'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi'], ['darurat', 'Darurat (setengah baris)']] });
  if (typeof Sinar !== 'undefined') {
    const g = row(Sinar.ada ? 'Cahaya GPU (bayangan & debu)' : 'Cahaya GPU (tidak didukung)', 'checkbox', 'gpu');
    if (!Sinar.ada) { g.checked = false; g.disabled = true; }
  }
  row('Suara 3D (matikan jika tersendat)', 'checkbox', 'hrtf');
  row('Teks bunyi berarah', 'checkbox', 'cap');
  row('Ukuran teks', 'select', 'teks', { num: true, o: [['0.85', 'Kecil'], ['1', 'Biasa'], ['1.25', 'Besar'], ['1.5', 'Sangat besar']] });
  row('Kartu cerita menunggu tombol', 'checkbox', 'tunggu');
  row('Kejutan lebih lembut', 'checkbox', 'soft');
  row('Goyangan kamera', 'checkbox', 'shake');
  row('Tombol di layar', 'select', 'layar', { o: [['auto', 'Otomatis (saat disentuh)'], ['ya', 'Selalu tampil'], ['tidak', 'Jangan tampil']] });
  if (Kendali.on) { if (Kendali.stick) row('Cara bergerak', 'select', 'gerak', { o: [['tombol', 'Tombol arah'], ['tongkat', 'Tongkat geser']] }); row('Ukuran tombol', 'range', 'ukuran', { min: .8, max: 1.3, step: .05 }); }
  const u = document.createElement('button'); u.textContent = 'Uji suara'; u.onclick = () => { Snd.init(); Snd.setVol(opt.vol); Snd.resume(); ['kiri', 'depan', 'kanan', 'belakang'].forEach((n, i) => setTimeout(() => { const a = P.yaw + [-1.57, 0, 1.57, 3.14][i]; u.textContent = Snd.ready ? 'Bunyi: ' + n : 'Tidak ada perangkat suara'; Snd.fx.knock(Snd.once(P.x + Math.sin(a) * 1.5, P.y, P.z - Math.cos(a) * 1.5, { ref: 1.5 }), 2, .25); }, i * 900)); setTimeout(() => { u.textContent = 'Uji suara'; if (mode === 'pause') Snd.suspend(); }, 4200); }; el.append(u);
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
}

/* ---------- masukan ---------- */
document.addEventListener('pointerlockchange', () => {
  const l = !!document.pointerLockElement;
  if (!l) { keys = {}; drag = false; Kendali.lepas(); }
  if (locked && !l) pause();
  locked = l;
});
document.addEventListener('mousemove', e => {
  if (GAME.free) return;
  if (mode !== 'play' || !(locked || drag)) return; const k = .0021 * opt.sens, x = clamp(e.movementX, -180, 180), y = clamp(e.movementY, -180, 180);
  P.yaw += x * k; P.pitch = clamp(P.pitch - y * k, -1.3, 1.3); P.mx = clamp(P.mx - x * .0009, -.16, .16); P.my = clamp(P.my - y * .0009, -.12, .12);
});
addEventListener('mousedown', e => { if (mode === 'card') { if (deck.a > .7) nextCard(); return; } if (e.target.id !== 'cv' && e.target.id !== 'lookpad') return; if (!GAME.free && mode === 'play' && !locked) { drag = true; lock(); } if (mode === 'play' && e.button === 2) keys.Zoom = true; });
addEventListener('mouseup', () => { drag = false; keys.Zoom = false; }); addEventListener('contextmenu', e => e.preventDefault());
/* gamepad di menu: panah memindahkan pilihan, A menekan, B kembali/lanjut */
function nav(c) {
  const box = mode === 'pause' ? '#pause' : '#menu', l = [...document.querySelectorAll(box + ' button, ' + box + ' select, ' + box + ' input')].filter(b => b.offsetParent && !b.disabled); let i = l.indexOf(document.activeElement); if (!l.length) return;
  if (c === 'ArrowDown') l[(i + 1) % l.length].focus();
  else if (c === 'ArrowUp') l[(i - 1 + l.length) % l.length].focus();
  else if (c === 'KeyE') { if (i < 0) l[0].focus(); else l[i].click(); }
  else if (c === 'GamepadBack') {
    if (mode === 'pause' && $('#pPause') && !$('#pPause').hidden) return resume();
    const bk = l.find(b => b.hasAttribute('data-back') || /^Kembali$/i.test((b.textContent || '').trim()));
    if (bk) bk.click();
  }
  else if (/Arrow(Left|Right)/.test(c) && i >= 0) { const e = l[i], k = c === 'ArrowRight' ? 1 : -1; if (e.tagName === 'SELECT') e.selectedIndex = clamp(e.selectedIndex + k, 0, e.options.length - 1); else if (e.type === 'range') k > 0 ? e.stepUp() : e.stepDown(); else return; e.dispatchEvent(new Event('input')); }
}
addEventListener('keydown', e => {
  if (e.isTrusted) Kendali.dev = 'key';
  if (!e.isTrusted && (mode === 'menu' || mode === 'pause') && e.code !== 'Escape') return nav(e.code);
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (/^(Arrow|Space|Tab)/.test(e.code) && mode !== 'menu' && mode !== 'pause') e.preventDefault(); if (e.repeat) return;
  if (mode === 'read') { if (/^(KeyE|KeyJ|Escape|Enter|Space|GamepadBack)$/.test(e.code)) unread(); else if (e.code === 'ArrowDown') $('#paper').scrollTop += 84; else if (e.code === 'ArrowUp') $('#paper').scrollTop -= 84; return; }
  if (mode === 'pause') { if (e.code === 'Escape') resume(); return; }
  if (mode === 'card') { if (e.code === 'Escape') pause(); else if (/^(KeyE|Enter|Space|GamepadBack)$/.test(e.code) && deck && deck.a > .7) nextCard(); return; }
  if (mode !== 'play') return; keys[e.code] = true; if (e.code === 'Escape' || e.code === 'KeyP') pause(); else H.key(e.code);
});
addEventListener('keyup', e => { keys[e.code] = false; if (H.up && mode === 'play') H.up(e.code); });
addEventListener('blur', () => { keys = {}; drag = false; Kendali.lepas(); pause(); });
addEventListener('resize', () => Kendali.layout());
addEventListener('orientationchange', () => setTimeout(() => Kendali.layout(), 250));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (H.onQuit && mode !== 'menu') H.onQuit(); keys = {}; drag = false; Kendali.lepas(); Kendali.gelap(); pause(); }
  document.title = document.hidden && mode === 'pause' ? GAME.away : GAME.title;
});
addEventListener('pagehide', () => { keys = {}; drag = false; Kendali.lepas(); if (H.onQuit && mode !== 'menu') H.onQuit(); });

/* ---------- putaran utama ---------- */
function step(d) {
  dt = clamp(d, .001, .05); if (mode === 'pause' || mode === 'read') return; texts();
  if (mode === 'card') { deck.t -= dt; deck.a += dt; if (deck.t <= 0 && !opt.tunggu) nextCard(); return; }
  now += dt; if (mode === 'play') runJobs(); if (mode === 'card' || mode === 'read') return;
  if (mode === 'play') { const k = 1 - Math.min(1, dt * 9); P.mx *= k; P.my *= k; }
  H.frame();
}
let last = 0;
function loop(t) { requestAnimationFrame(loop); const d = (t - last) / 1000; if (d < .0145) return; last = t; const a = performance.now(); try { Kendali.poll(Math.min(.05, d)); step(d); } catch (e) { console.error(e); } if (mode === 'play' || mode === 'menu') E.tune(d, performance.now() - a); }
function boot() {
  $('#bCont').onclick = () => begin(true); $('#bPlay').onclick = () => begin(false);
  const bh = $('#bHari'); if (bh) bh.onclick = () => begin(false, { daily: dailyCode() });
  const bt = $('#bTant'); if (bt) bt.onclick = () => { mutSync(); tab('pTant'); };
  for (const k of MUTS) { const e = $('#' + k); if (e) e.oninput = () => { opt[k] = e.checked; store.set('opt', opt); mutSync(); }; }
  $('#bHow').onclick = () => tab('pHow'); $('#bSet').onclick = () => { settings($('#pSet'), () => tab('pMain')); tab('pSet'); };
  document.querySelectorAll('[data-back]').forEach(b => { b.onclick = () => tab('pMain'); });
  $('#bRes').onclick = resume; $('#bQuit').onclick = () => { if (H.onQuit) H.onQuit(); Snd.resume(); toMenu(); }; $('#bSet2').onclick = () => { $('#pPause').hidden = true; $('#pSet2').hidden = false; settings($('#pSet2'), () => { $('#pPause').hidden = false; $('#pSet2').hidden = true; }); };
  $('#dif').value = opt.dif; $('#dif').oninput = () => { opt.dif = +$('#dif').value; store.set('opt', opt); }; $('#bFull').onclick = $('#bFull2').onclick = Kendali.full;
  E.init($('#cv'));
  if (typeof Sinar !== 'undefined') Sinar.siap();
  apply(); relayout(); toMenu(); requestAnimationFrame(loop);
}
/* jalan kaki dengan tombol atau tongkat analog; mengembalikan jarak tempuh */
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
