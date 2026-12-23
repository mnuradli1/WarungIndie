'use strict';
/* ============================================================================
   KONTROL SENTUH - hanya hidup di layar sentuh.
   Mengisi Input yang sama dengan keyboard dan mouse, jadi aturan game tidak berubah.
   HP/tablet: aktif sejak awal. Laptop layar sentuh: aktif saat disentuh, mati lagi
   begitu mouse diklik atau WASD ditekan. Desktop biasa: tidak pernah aktif.
   ========================================================================== */
const Sentuh = (() => {
  const H = document.documentElement, S = { on: false, t }; let C = null, root, knob, base, rot, raf = 0, tegak = false, pAt = 0, buzzAt = 0, lock0 = null;
  const ptr = new Map(), btn = {}, RAD = 46, RUN = 74, LOOK = 3.1;
  const mq = q => !!(window.matchMedia && matchMedia(q).matches);

  /* teks yang menyebut tombol keyboard diganti; di desktop teks tidak disentuh */
  function t(s) { if (!S.on || !s) return s; for (const [a, b] of C.teks) s = s.split(a).join(b); return s.replace(/^\[E\] /, '').replace(/^E  /, '').replace(/^Tahan E  /, 'Tahan: '); }
  const verb = s => { s = s.replace(/^Tahan: /, ''); s = s.split(' ')[0]; return s.charAt(0).toUpperCase() + s.slice(1); };

  function key(c, d) { if (d && !Input.k[c]) Input.hit[c] = true; Input.k[c] = d; }
  function stick(p) {
    let x = p ? p.x - p.x0 : 0, y = p ? p.y - p.y0 : 0; const l = Math.hypot(x, y), go = l > 13, run = l > RUN; if (l > RUN) { x *= RUN / l; y *= RUN / l; }
    const u = go ? x / Math.max(1, Math.min(l, RUN)) : 0, v = go ? y / Math.max(1, Math.min(l, RUN)) : 0;
    key('KeyW', v < -.38); key('KeyS', v > .38); key('KeyA', u < -.38); key('KeyD', u > .38); key('ShiftLeft', run && v < -.38);
    knob.style.transform = `translate(${x}px,${y}px)`; base.classList.toggle('lari', run && v < -.38);
  }
  function letak(p) { base.style.left = p ? p.x0 + 'px' : ''; base.style.top = p ? p.y0 + 'px' : ''; base.style.bottom = p ? 'auto' : ''; base.classList.toggle('pegang', !!p); }
  function lepas(id) { const p = ptr.get(id); if (!p) return; ptr.delete(id); if (p.r === 'stik') { letak(null); stick(null); } else if (p.r === 'tombol') { key(p.b.key, false); p.b.el.classList.remove('tekan'); } }
  function lepasSemua() { for (const id of [...ptr.keys()]) lepas(id); }

  function down(e) {
    e.preventDefault(); if (e.pointerType === 'mouse') return; const el = e.target.closest('[data-b]');
    if (el) { const b = btn[el.dataset.b]; if (b.tap) { b.tap(); return; } b.el.classList.add('tekan'); key(b.key, true); ptr.set(e.pointerId, { r: 'tombol', b }); }
    else if (e.clientX < innerWidth * .42 && ![...ptr.values()].some(p => p.r === 'stik')) { const p = { r: 'stik', x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; ptr.set(e.pointerId, p); letak(p); stick(p); }
    else ptr.set(e.pointerId, { r: 'lihat', x: e.clientX, y: e.clientY });
    try { root.setPointerCapture(e.pointerId); } catch (x) { }
  }
  function move(e) {
    const p = ptr.get(e.pointerId); if (!p) return; if (p.r === 'lihat') { Input.dx += (e.clientX - p.x) * LOOK; Input.dy += (e.clientY - p.y) * LOOK; }
    p.x = e.clientX; p.y = e.clientY; if (p.r === 'stik') stick(p);
  }

  function css() {
    const s = document.createElement('style'); s.textContent = `
.hp-saja{display:none!important}html.sentuh .hp-saja{display:block!important}html.sentuh .pc-saja{display:none!important}
html.sentuh,html.sentuh body{touch-action:none;overscroll-behavior:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;-webkit-text-size-adjust:100%}
html.sentuh body{position:fixed;inset:0}html.sentuh #c{width:100%;height:100%}
#sentuh{position:fixed;inset:0;display:none;touch-action:none;-webkit-user-select:none;user-select:none;font:700 13px/1 "Trebuchet MS","Segoe UI",Arial,sans-serif}
#sentuh .tb{position:absolute;display:none;align-items:center;justify-content:center;text-align:center;width:62px;height:62px;border-radius:50%;color:#e6dfcf;background:rgba(14,13,11,.46);border:1px solid rgba(214,204,182,.34);text-shadow:0 1px 3px #000}
#sentuh .tb.ada{display:flex}#sentuh .tb.nyala{border-color:rgba(230,196,120,.85);color:#f3d9a0}#sentuh .tb.tekan{background:rgba(146,24,16,.72);border-color:#d8452f}
#sentuh .tb.utama{width:84px;height:84px;font-size:15px;background:rgba(120,20,13,.58);border-color:rgba(226,96,76,.75)}
#sentuh .tb.kecil{width:46px;height:46px;font-size:12px}
#stik{position:absolute;left:calc(88px + env(safe-area-inset-left));bottom:calc(84px + env(safe-area-inset-bottom));width:0;height:0;opacity:.5}
#stik.pegang{opacity:1}#stik i{position:absolute;border-radius:50%;pointer-events:none}
#stik i:nth-child(1){inset:-${RAD}px;border:1px solid rgba(214,204,182,.38);background:rgba(14,13,11,.28)}
#stik i:nth-child(2){inset:-${RUN}px;border:1px dashed rgba(214,204,182,.2);opacity:0}#stik.pegang i:nth-child(2){opacity:1}#stik.lari i:nth-child(2){border:2px solid #d8452f}
#stik i:nth-child(3){inset:-24px;background:rgba(214,204,182,.42);border:1px solid rgba(255,250,235,.4)}
#stik b{position:absolute;left:-40px;width:80px;top:-${RUN + 18}px;text-align:center;color:#e8907f;opacity:0;font-size:12px}#stik.lari b{opacity:1}
#putar{position:fixed;inset:0;z-index:60;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:#000;color:#d9d0bd;font:17px/1.5 "Trebuchet MS","Segoe UI",Arial,sans-serif;padding:24px}
#putar.on{display:flex}#putar p{max-width:19em;margin-bottom:22px}#putar button{min-width:0;text-align:center;border:1px solid #5b5345;padding:13px 20px}
#putar i{width:74px;height:42px;border:2px solid #a3281c;border-radius:7px;margin-bottom:26px;animation:putar 2.4s ease-in-out infinite}
@keyframes putar{0%,25%{transform:rotate(-90deg)}65%,100%{transform:none}}@media(prefers-reduced-motion:reduce){#putar i{animation:none}}`;
    document.head.appendChild(s);
  }
  function bangun() {
    root = document.createElement('div'); root.id = 'sentuh'; root.style.zIndex = C.z; root.innerHTML = '<div id="stik"><i></i><i></i><i></i><b>LARI</b></div>'; base = root.firstChild; knob = base.children[2];
    for (const [id, b] of Object.entries(C.tombol)) { const e = document.createElement('div'); e.className = 'tb ' + (b.kelas || ''); e.dataset.b = id; e.textContent = b.nama || ''; e.setAttribute('role', 'button'); e.setAttribute('aria-label', b.nama || 'Aksi'); for (const s of ['right', 'left', 'top', 'bottom']) if (b[s] !== undefined) e.style[s] = `calc(${b[s]}px + env(safe-area-inset-${s}))`; root.appendChild(e); btn[id] = Object.assign({ el: e }, b); }
    rot = document.createElement('div'); rot.id = 'putar'; rot.innerHTML = '<i></i><p>Putar HP ke posisi mendatar. Kamu butuh melihat kiri dan kanan.</p><button>Tetap main tegak</button>'; rot.lastChild.onclick = () => { tegak = true; rot.classList.remove('on'); C.lanjut(); };
    document.body.append(root, rot); root.addEventListener('pointerdown', down); root.addEventListener('pointermove', move); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(n, e => lepas(e.pointerId));
    root.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); root.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  }

  /* layar penuh dan kunci mendatar; iPhone tidak mengizinkannya, game tetap jalan */
  function penuh() {
    if (!S.on) return; const f = H.requestFullscreen || H.webkitRequestFullscreen; if (!f || document.fullscreenElement) return;
    try { const p = f.call(H, { navigationUI: 'hide' }); if (p && p.then) p.then(() => { const o = screen.orientation; if (o && o.lock) o.lock('landscape').catch(() => { }); }).catch(() => { }); } catch (e) { }
  }
  function tiap(now) {
    if (!S.on) return; raf = requestAnimationFrame(tiap); const main = C.main(); if (main !== S.main) { S.main = main; root.style.display = main ? 'block' : 'none'; if (!main) lepasSemua(); }
    const pt = innerHeight > innerWidth; if (!pt) { tegak = false; pAt = 0; rot.classList.remove('on'); } else if (main && !tegak) { pAt = pAt || now; if (now - pAt > 1100) { pAt = 0; C.jeda(); rot.classList.add('on'); } } else pAt = 0;
    if (!main) return;
    for (const id in btn) { const b = btn[id], a = !b.ada || !!b.ada(); if (a !== b.a) { b.a = a; b.el.classList.toggle('ada', a); if (!a) for (const [i, p] of ptr) if (p.b === b) lepas(i); } if (!a) continue; if (b.nyala) { const n = !!b.nyala(); if (n !== b.n) { b.n = n; b.el.classList.toggle('nyala', n); } } if (b.label) { const s = verb(b.label()); if (s !== b.s) { b.s = s; b.el.textContent = s; b.el.setAttribute('aria-label', s); } } }
    const g = C.getar ? C.getar() : 0; if (g > .28 && now - buzzAt > 260 && navigator.vibrate) { buzzAt = now; navigator.vibrate(Math.min(70, 12 + g * 45)); }
  }
  function nyala() {
    if (S.on) return; S.on = true; H.classList.add('sentuh'); if (!root) bangun(); S.main = undefined; if (document.pointerLockElement) document.exitPointerLock(); lock0 = Input.lock; Input.lock = () => { }; Input.drag = false; raf = requestAnimationFrame(tiap); dispatchEvent(new Event('resize'));
  }
  function mati() { if (!S.on) return; lepasSemua(); S.on = false; cancelAnimationFrame(raf); H.classList.remove('sentuh'); root.style.display = 'none'; rot.classList.remove('on'); Input.lock = lock0; dispatchEvent(new Event('resize')); }

  S.init = cfg => {
    C = cfg; css(); if (mq('(hover:none) and (pointer:coarse)') && navigator.maxTouchPoints !== 0) nyala();
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch') nyala(); else if (e.pointerType === 'mouse' && e.isTrusted) mati(); }, true);
    addEventListener('keydown', e => { if (/^(Key[WASD]|Arrow)/.test(e.code)) mati(); }, true);
    addEventListener('click', e => { if (S.on && e.target.closest && e.target.closest(C.mulai)) penuh(); });
    /* ketuk di mana saja untuk menutup catatan; geser tetap menggulir */
    let tx = null; addEventListener('pointerdown', e => { tx = S.on && C.catatan() ? [e.clientX, e.clientY] : null; }, true); addEventListener('pointerup', e => { if (tx && C.catatan() && Math.hypot(e.clientX - tx[0], e.clientY - tx[1]) < 12) Input.hit.KeyE = true; tx = null; }, true);
    document.addEventListener('fullscreenchange', () => { if (S.on && !document.fullscreenElement && C.main()) C.jeda(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && S.on) lepasSemua(); }); addEventListener('blur', () => { if (S.on) lepasSemua(); });
    /* Safari iOS kadang melaporkan ukuran lama tepat setelah diputar */
    addEventListener('orientationchange', () => setTimeout(() => dispatchEvent(new Event('resize')), 350)); addEventListener('gesturestart', e => e.preventDefault());
  };
  return S;
})();
