'use strict';
/* KONTROL SENTUH. Berkas ini sama persis di keempat game; isi khusus tiap game ada di kontrol.js.
   Di komputer tanpa layar sentuh: tidak membuat elemen, tidak mengubah mesin, hanya satu pendengar "touchstart" yang diam.
   HP/tablet dikenali dari penunjuk utamanya (jari, tanpa hover). Laptop berlayar sentuh: tombol muncul saat layar disentuh
   dan hilang lagi saat mouse atau keyboard dipakai. Uji paksa: tambahkan ?sentuh=1 atau ?sentuh=0 di alamat. */
const Touch = (() => {
  const mm = (q) => !!(window.matchMedia && matchMedia(q).matches), fq = /[?&]sentuh=([01])/.exec(location.search), force = fq ? +fq[1] : -1;
  const phone = force === 1 || force !== 0 && mm('(pointer: coarse)') && mm('(hover: none)');
  const T = { phone, on: false, cfg: null, ready: false }, keys = {}, fingers = new Map(), RAD = 52, RUN = 1.42;
  let box, stick, nub, turn, btns = [], st = '', stickId = null, run = false, tapAt = null, lock0, unlock0;

  /* semua tekanan lewat peristiwa keyboard buatan, jadi game membacanya persis seperti di komputer */
  function key(c, d) { if (!!keys[c] === !!d) return; keys[c] = d; dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c })); }
  const tap = (c) => { key(c, true); key(c, false); };
  const state = () => { const G = window.G; return G ? G.st || G.mode || '' : ''; }, playing = () => T.cfg.play.includes(st), safe = (f, d) => { try { return f(); } catch (e) { return d; } };
  function release() { for (const c in keys) key(c, false); fingers.clear(); stickId = null; run = false; if (stick) stick.className = ''; for (const b of btns) b.el.classList.remove('dn'); }

  /* analog mengambang di sisi kiri: dorong melewati cincin = lari */
  function steer(f) {
    const dx = f.x - f.ox, dy = f.y - f.oy, d = Math.hypot(dx, dy), c = d ? dx / d : 0, s = d ? dy / d : 0, mv = d > RAD * .26;
    key('KeyD', mv && c > .38); key('KeyA', mv && c < -.38); key('KeyS', mv && s > .38); key('KeyW', mv && s < -.38);
    run = mv && !T.cfg.noRun && d > RAD * (run ? RUN - .2 : RUN); key('ShiftLeft', run); stick.className = 'on' + (run ? ' run' : '');
    const k = Math.min(d, RAD * 1.5); nub.style.transform = `translate(${c * k}px,${s * k}px)`;
  }
  function down(e) {
    e.preventDefault();
    for (const t of e.changedTouches) {
      const el = t.target.closest ? t.target.closest('[data-b]') : null, f = { x: t.clientX, y: t.clientY, ox: t.clientX, oy: t.clientY, b: null };
      if (el) { f.b = btns[+el.dataset.b]; f.b.el.classList.add('dn'); if (f.b.esc) { tap('Escape'); f.b.el.classList.remove('dn'); continue; } key(f.b.key, true); }
      else if (stickId === null && t.clientX < innerWidth * .42) { stickId = t.identifier; stick.style.left = f.ox + 'px'; stick.style.top = f.oy + 'px'; nub.style.transform = ''; stick.className = 'on'; }
      fingers.set(t.identifier, f);
    }
  }
  function move(e) {
    e.preventDefault();
    for (const t of e.changedTouches) {
      const f = fingers.get(t.identifier); if (!f) continue; const dx = t.clientX - f.x, dy = t.clientY - f.y; f.x = t.clientX; f.y = t.clientY;
      /* jari yang menahan tombol juga boleh menggeser pandangan: menyelam atau memutar katup sambil menoleh */
      if (t.identifier === stickId) steer(f); else { const k = 1050 / Math.max(500, Math.min(innerWidth, 1100)) * 1.75; Input.dx += dx * k; Input.dy += dy * k * .85; }
    }
  }
  function up(e) {
    for (const t of e.changedTouches) {
      const f = fingers.get(t.identifier); if (!f) continue; fingers.delete(t.identifier);
      if (t.identifier === stickId) { stickId = null; run = false; for (const c of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft']) key(c, false); stick.className = ''; }
      else if (f.b && ![...fingers.values()].some(o => o.b === f.b)) { key(f.b.key, false); f.b.el.classList.remove('dn'); }
    }
  }

  const CSS = `
body.tk{touch-action:manipulation;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;overscroll-behavior:none}body.tk #c{height:100%}
body.tk #hud{left:env(safe-area-inset-left);right:env(safe-area-inset-right)}
#tk{position:fixed;inset:0;z-index:14;display:none;touch-action:none;--a:#c9b06a;font:600 13px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-user-select:none;user-select:none}#tk.on{display:block}
#tk [data-b]{position:absolute;display:flex;align-items:center;justify-content:center;text-align:center;border-radius:50%;width:60px;height:60px;color:rgba(255,255,255,.78);background:rgba(8,10,10,.34);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.26);text-shadow:0 1px 2px #000;transition:opacity .15s}
#tk [data-b].big{width:80px;height:80px;font-size:15px}#tk [data-b].sm{width:46px;height:46px;font-size:12px}
#tk [data-b].act{box-shadow:inset 0 0 0 2px var(--a);color:#fff}#tk [data-b].nyala{box-shadow:inset 0 0 0 2px var(--a)}#tk [data-b].dn{background:var(--a);color:#0b0a07;text-shadow:none}#tk [data-b].sm:before{content:"";position:absolute;inset:-7px;border-radius:50%}
#tks{position:absolute;width:0;height:0;opacity:0;transition:opacity .2s}#tks.on{opacity:1}#tks:before{content:"";position:absolute;left:-${RAD * RUN}px;top:-${RAD * RUN}px;width:${RAD * RUN * 2}px;height:${RAD * RUN * 2}px;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.22)}#tks.run:before{box-shadow:inset 0 0 0 2.5px var(--a)}#tks i{position:absolute;left:-25px;top:-25px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.2);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.35)}
#tkh{position:absolute;left:max(26px,env(safe-area-inset-left));bottom:92px;width:13em;color:rgba(255,255,255,.6);line-height:1.45;text-shadow:0 1px 3px #000;transition:opacity 1s;pointer-events:none}
#tkr{position:fixed;inset:0;z-index:70;display:none;background:#000;color:#cfcabd;align-items:center;justify-content:center;flex-direction:column;gap:22px;text-align:center;padding:30px;font:17px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}#tkr i{width:46px;height:82px;border:3px solid #cfcabd;border-radius:9px;animation:tkr 2.6s ease-in-out infinite}@keyframes tkr{0%,25%{transform:none}60%,100%{transform:rotate(-90deg)}}
@media(orientation:portrait){body.tk.hp #tkr{display:flex}}`;

  function build() {
    const c = T.cfg, s = document.createElement('style'); s.textContent = CSS + (c.css || ''); document.head.appendChild(s);
    box = document.createElement('div'); box.id = 'tk'; box.style.setProperty('--a', c.warna || '#c9b06a'); box.innerHTML = '<div id="tks"><i></i></div><div id="tkh">Geser di kiri untuk berjalan, dorong lebih jauh untuk lari. Geser di kanan untuk menoleh.</div>'; stick = box.firstChild; nub = stick.firstChild;
    btns = [{ t: 'Jeda', esc: 1, pos: 'top:12px;right:20px', size: 'sm' }, ...c.tombol].map((b, i) => { const el = document.createElement('div'); el.dataset.b = i; el.textContent = b.t; el.className = b.size || ''; if (b.aksi) el.classList.add('act'); el.style.cssText = b.pos.replace(/(left|right):(\d+)px/g, (m, d, n) => `${d}:calc(${n}px + env(safe-area-inset-${d}))`).replace(/bottom:(\d+)px/, 'bottom:calc($1px + env(safe-area-inset-bottom) * .5)'); box.appendChild(el); return Object.assign({}, b, { el }); });
    turn = document.createElement('div'); turn.id = 'tkr'; turn.innerHTML = '<i></i><p>Putar HP ke posisi mendatar.<br>Kalau layarnya tidak ikut berputar, matikan kunci rotasi.</p>'; document.body.append(box, turn);
    box.addEventListener('touchstart', down, { passive: false }); box.addEventListener('touchmove', move, { passive: false }); box.addEventListener('touchend', up); box.addEventListener('touchcancel', up);
    /* membaca catatan: ketuk di mana saja untuk menutup, asal ketukannya memang dimulai di sana */
    document.addEventListener('touchstart', e => { const t = e.changedTouches[0]; tapAt = T.on && T.cfg.ketuk.includes(state()) ? { x: t.clientX, y: t.clientY, s: state() } : null; }, { passive: true });
    document.addEventListener('touchend', e => { const t = e.changedTouches[0]; if (tapAt && tapAt.s === state() && Math.hypot(t.clientX - tapAt.x, t.clientY - tapAt.y) < 12) { tap('KeyE'); if (e.cancelable) e.preventDefault(); } tapAt = null; }, { passive: false });
    document.addEventListener('gesturestart', e => e.preventDefault()); addEventListener('blur', release);
    /* petunjuk yang menyebut tombol keyboard diganti dengan nama tombol di layar */
    const swap = (n) => { if (!T.on) return; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let q; while (q = w.nextNode()) { let v = q.nodeValue; for (const [a, b] of c.teks) v = v.replace(a, b); if (v !== q.nodeValue) q.nodeValue = v; } };
    T.swap = () => { for (const id of ['prompt', 'sub', 'obj', 'dTip', 'deadP', 'paper', 'note', 'title', 'how', 'keys', 'opt', 'set']) { const n = document.getElementById(id); if (n) swap(n); } };
    const mo = new MutationObserver(l => { for (const m of l) swap(m.target); }); for (const id of ['prompt', 'sub', 'obj', 'dTip', 'deadP', 'paper', 'note']) { const n = document.getElementById(id); if (n) mo.observe(n, { childList: true, characterData: true, subtree: true }); }
    const h = c.panduan && document.querySelector(c.panduan[0]); if (h) { T.guide = [h, h.innerHTML, c.panduan[1]]; }
    T.ready = true;
  }

  let hint = 0, lt = 0;
  function loop(now) {
    if (!T.on) return; requestAnimationFrame(loop); const dt = Math.min(.1, (now - lt) / 1000); lt = now; const s = state();
    if (s !== st) { const was = playing(); st = s; if (was && !playing()) release(); if (T.cfg.getar && T.cfg.getar.includes(s) && navigator.vibrate) safe(() => navigator.vibrate([60, 50, 240])); }
    const p = playing(); box.classList.toggle('on', p); if (!p) return;
    if (phone && innerHeight > innerWidth) { tap('Escape'); return; }
    if (hint < 9) { hint += dt; box.children[1].style.opacity = hint > 7.5 || stickId !== null && hint > 3 ? 0 : 1; }
    const pr = document.getElementById('prompt'), act = pr && getComputedStyle(pr).display !== 'none' && +getComputedStyle(pr).opacity > .1;
    /* denah terbuka: sembunyikan tombol lain supaya gambarnya tidak tertutup */
    const mp = document.getElementById('map'), open = !!mp && getComputedStyle(mp).display !== 'none' && +getComputedStyle(mp).opacity > .1; if (open) box.children[1].style.opacity = 0;
    for (const b of btns) { const show = open && b.size !== 'sm' ? false : b.aksi ? !!(act && (!b.bila || safe(b.bila, true)) || keys[b.key]) : b.ada ? !!safe(b.ada, true) : true; if (b.v !== show) { b.v = show; b.el.style.display = show ? '' : 'none'; } if (b.nyala) b.el.classList.toggle('nyala', !!safe(b.nyala, false)); if (b.nama) { const t = safe(b.nama, b.t); if (b.el.textContent !== t) b.el.textContent = t; } }
  }

  /* layar penuh dan mendatar menggantikan kunci mouse */
  function full() {
    const d = document, e = d.documentElement, go = () => safe(() => { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p && p.catch) p.catch(() => { }); });
    if (d.fullscreenElement || d.webkitFullscreenElement) return go(); const f = e.requestFullscreen || e.webkitRequestFullscreen; if (!phone || force === 1 || !f) return;
    safe(() => { const p = f.call(e, { navigationUI: 'hide' }); if (p && p.then) p.then(go, () => { }); else go(); }); safe(() => { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => { }); });
  }
  function enable() {
    if (T.on || !T.cfg) return; if (!T.ready) build(); T.on = true; document.body.classList.add('tk'); if (phone) document.body.classList.add('hp');
    lock0 = Input.lock; unlock0 = Input.unlock; Input.lock = full; if (T.guide) T.guide[0].innerHTML = T.guide[2]; T.swap();
    if (phone) { const v = document.querySelector('meta[name=viewport]'); if (v && !/viewport-fit/.test(v.content)) v.content += ',viewport-fit=cover'; } lt = performance.now(); requestAnimationFrame(loop);
  }
  function disable() { if (!T.on || phone) return; release(); T.on = false; st = ''; Input.lock = lock0; Input.unlock = unlock0; document.body.classList.remove('tk'); box.classList.remove('on'); if (T.guide) T.guide[0].innerHTML = T.guide[1]; }

  /* HP saja: mulai dari kualitas sedang, batas 540p supaya tidak cepat panas, dan kenali layar yang dikunci 30 fps
     (mode hemat baterai) supaya gambar tidak diturunkan sia-sia */
  if (phone && window.WebGLRenderingContext) safe(() => {
    const pr = Renderer.prototype, set0 = pr.setLevel, tick0 = pr.autoTick, half = (m) => m > 31 && m < 36.5;
    pr.setLevel = function (l, f) { return set0.call(this, this.level === undefined || this.level < 0 ? Math.min(l, 3) : this.auto ? Math.min(l, 5) : l, f); };
    pr.autoTick = function (ms) {
      if (this.maxLevel > 5) this.maxLevel = 5; const l = this.level; tick0.call(this, this.cap30 ? ms * .5 : ms); if (this.cap30 || this.level >= l) return;
      if (!half(this.ft)) { this.h30 = null; return; } const h = this.h30 || (this.h30 = { l, n: 0 }); if (++h.n >= 3) { this.cap30 = true; this.bad = {}; this.fq = []; this.setLevel(h.l); }
    };
  });
  T.setup = (cfg) => { T.cfg = Object.assign({ play: ['play'], ketuk: ['paper'], tombol: [], teks: [] }, cfg); if (phone) enable(); else if (force !== 0) { document.addEventListener('touchstart', enable, { passive: true, capture: true }); addEventListener('keydown', e => { if (e.isTrusted) disable(); }); addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && T.on) disable(); }); } };
  T.state = () => ({ on: T.on, phone, keys: Object.keys(keys).filter(k => keys[k]), st }); return T;
})();
