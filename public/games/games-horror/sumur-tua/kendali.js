'use strict';
/* Kendali tambahan: layar sentuh, gamepad, layar penuh, dan pengunci layar tetap menyala (WakeLock).
   Semua diteruskan sebagai tombol biasa. Alat dikenali sendiri dan boleh berganti di tengah permainan. */
const Kendali = (() => {
  const send = (code, down) => document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
  const tap = code => { send(code, true); setTimeout(() => send(code, false), 60); };
  const clampV = (v, a, b) => v < a ? a : v > b ? b : v;
  const DZ = 0.14;
  function radial(ax, ay, lin = 0.15) {
    const m = Math.hypot(ax || 0, ay || 0);
    if (m <= DZ) return [0, 0, 0];
    const n = Math.min(1, (m - DZ) / (1 - DZ));
    const c = n * (lin + (1 - lin) * n * n);
    return [(ax / m) * c, (ay / m) * c, c];
  }
  let o, held = {}, pad = {}, dev = 'key', on = false, set = { layar: 'auto', gerak: 'tombol', ukuran: 1 }, lari = false, change = () => { };
  let wl = null, wlWant = false, btnMap = {}, dpId = null, touchMap = {}, lookMap = {};
  let navCd = 0, padIdx = -1, rumbleEnd = 0, rumblePow = 0, lsX = 0, lsY = 0, lastMode = '';
  const padLatch = {};
  const hold = (code, v) => { if (!!held[code] === !!v) return; held[code] = v; send(code, v); };
  const btnDown = b => !!(b && (b.pressed || (b.value || 0) > 0.35));
  const q = s => document.querySelector(s);
  function latchActivePad() {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    try {
      for (const p of navigator.getGamepads()) if (p && p.connected) {
        for (let i = 0; i < p.buttons.length; i++) if (btnDown(p.buttons[i])) padLatch[i] = true;
      }
    } catch (e) { }
  }

  function rumble(weak = 0.25, strong = 0.15, ms = 70) {
    if (typeof opt !== 'undefined' && (opt.shake === false || opt.soft)) return;
    const w = clampV(weak || 0, 0, 1), s = clampV(strong || 0, 0, 1);
    const dur = clampV(Math.round(ms || 60), 12, 850);
    const pow = Math.max(w, s);
    if (pow < 0.01) return;
    const t = performance.now();
    if (t < rumbleEnd && pow < rumblePow * 0.85) return;
    rumbleEnd = t + dur * 0.8; rumblePow = pow;
    let fired = false;
    if (typeof navigator !== 'undefined' && navigator.getGamepads) {
      try {
        const pads = navigator.getGamepads();
        const g = (padIdx >= 0 && pads[padIdx] && pads[padIdx].connected) ? pads[padIdx] : [...pads].find(p => p && p.connected);
        if (g) {
          if (g.vibrationActuator && typeof g.vibrationActuator.playEffect === 'function') {
            const p = g.vibrationActuator.playEffect('dual-rumble', { startDelay: 0, duration: dur, weakMagnitude: w, strongMagnitude: s });
            if (p && p.catch) p.catch(() => { });
            fired = true;
          } else if (g.hapticActuators && g.hapticActuators[0] && typeof g.hapticActuators[0].pulse === 'function') {
            const p = g.hapticActuators[0].pulse(pow, dur);
            if (p && p.catch) p.catch(() => { });
            fired = true;
          }
        }
      } catch (e) { }
    }
    if (!fired && (on || dev === 'touch') && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(clampV(Math.round(dur * (0.35 + 0.65 * pow)), 10, 140)); } catch (e) { }
    }
  }

  function lepas() {
    for (const k in held) hold(k, false);
    for (const i in pad) {
      if (i !== 'mv' && i !== 'back' && pad[i] && o && o.pad && o.pad[i]) send(o.pad[i], false);
      pad[i] = false;
    }
    latchActivePad();
    if (typeof P !== 'undefined') { P.jx = 0; P.jy = 0; }
    lari = false; dpId = null; touchMap = {}; lookMap = {}; lsX = lsY = 0; navCd = 0;
    const l = q('#lari'); if (l) l.classList.remove('tk');
    const D = q('#dp'); if (D) [...D.children].forEach(i => i.classList.remove('tk'));
    const stk = q('#stk'); if (stk) { stk.style.display = 'none'; if (stk.firstChild) stk.firstChild.style.transform = ''; }
    document.querySelectorAll('#tc button.tk').forEach(b => b.classList.remove('tk'));
  }

  function terang() {
    wlWant = true;
    if (!navigator.wakeLock || wl || document.hidden) return;
    try {
      navigator.wakeLock.request('screen').then(s => {
        if (!wlWant || document.hidden) { try { s.release().catch(() => { }); } catch (e) { } return; }
        wl = s;
        s.addEventListener('release', () => { if (wl === s) wl = null; });
      }).catch(() => { });
    } catch (e) { }
  }
  function gelap() {
    wlWant = false;
    if (wl) { const s = wl; wl = null; try { s.release().catch(() => { }); } catch (e) { } }
  }

  function setDev(d) { if (d === dev && o) return; dev = d; layout(); }
  function layout() {
    const v = set.layar === 'ya' || set.layar === 'auto' && dev === 'touch', b = document.body;
    const tegak = on || v ? innerHeight > innerWidth : false;
    let u = Math.max(0.75, Math.min(1.15, Math.min(innerWidth, innerHeight) / 390)) * set.ukuran;
    /* cegah tombol kiri dan kanan bertabrakan di layar sempit atau pendek */
    if (tegak) u = Math.min(u, Math.max(0.62, (innerWidth - 30) / 336));
    else u = Math.min(u, Math.max(0.62, (innerHeight - 16) / 305));
    if (on && !v) lepas(); on = v; if (on) build();
    b.classList.toggle('sentuh', on); b.classList.toggle('tegak', on && innerHeight > innerWidth); b.classList.toggle('tongkat', set.gerak === 'tongkat');
    b.style.setProperty('--u', u.toFixed(3)); change();
  }
  function init(cfg) {
    o = cfg; const s = document.createElement('style'); s.textContent = CSS; document.head.prepend(s);
    if (matchMedia('(pointer: coarse)').matches) dev = 'touch';
    addEventListener('touchstart', () => setDev('touch'), { capture: true, passive: true });
    for (const e of ['pointermove', 'pointerdown']) addEventListener(e, e => { if (e.pointerType === 'mouse' && e.isTrusted) setDev('key'); }, { capture: true, passive: true });
    addEventListener('blur', lepas);
    addEventListener('pagehide', lepas);
    addEventListener('gamepaddisconnected', e => { if (e.gamepad && e.gamepad.index === padIdx) padIdx = -1; lepas(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { lepas(); if (wl) { const s = wl; wl = null; try { s.release().catch(() => { }); } catch (e) { } } } else if (wlWant) terang(); });
    layout();
  }
  const CSS = `html{overscroll-behavior:none}body:not(.sentuh) .hp,body.sentuh .pc,body.sentuh #hud kbd{display:none!important}
#tc{position:fixed;inset:0;pointer-events:none;display:none;z-index:5}body.sentuh #hud.on~#tc{display:block}#cv,#cvgl{touch-action:none}
#lookpad{position:absolute;inset:0;pointer-events:auto;touch-action:none;z-index:0}
#tc button,#dp{position:absolute;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;z-index:2}
#tc button{width:calc(var(--s,64)*var(--u)*1px);height:calc(var(--s,64)*var(--u)*1px);margin:0;padding:0;border:2px solid #fff5;border-radius:50%;background:#000a;color:#fffd;font:calc(14px*var(--u)) sans-serif;text-align:center;transition:border-color .15s,background .15s,opacity .15s}#tc button.tk{background:#fff4;border-color:#fff}#tc button.nyala{border-color:#e08a35cc;background:#4a2608c0}#tc button.hilang{display:none!important}#hud.ada~#tc button.pk{border-color:#ffb45e;background:#7a3c0cd0}
#dp{left:calc(16px + env(safe-area-inset-left));bottom:calc(14px + env(safe-area-inset-bottom));width:calc(168px*var(--u));height:calc(168px*var(--u));border-radius:50%;background:#0006}#dp i{position:absolute;width:34%;height:34%;border:2px solid #fff5;border-radius:12px;background:#0009;color:#fffd;font:normal calc(22px*var(--u))/1 sans-serif;display:flex;align-items:center;justify-content:center;pointer-events:none}#dp i.tk{background:#fff5;border-color:#fff}
#dp i:nth-child(1){left:33%;top:0}#dp i:nth-child(2){left:33%;bottom:0}#dp i:nth-child(3){left:0;top:33%}#dp i:nth-child(4){right:0;top:33%}body.tongkat #dp,body.tongkat #lari{display:none}
#stk{position:absolute;width:110px;height:110px;margin:-55px;border:2px solid #fff4;border-radius:50%;display:none;pointer-events:none;z-index:1}#stk i{position:absolute;left:35px;top:35px;width:40px;height:40px;border-radius:50%;background:#fff4}
body.sentuh button,body.sentuh select{min-height:44px;touch-action:manipulation}body.sentuh label{min-height:42px}body.sentuh label input[type=checkbox]{width:26px;height:26px}
body.tegak{--ct:calc(84px + env(safe-area-inset-top));--ch:min(80vw,44%)}body.tegak #cv,body.tegak #cvgl{top:var(--ct);height:var(--ch)}`;

  function build() {
    if (q('#tc')) return;
    const box = document.createElement('div'); box.id = 'tc';
    const padEl = document.createElement('div'); padEl.id = 'lookpad';
    const stk = document.createElement('div'); stk.id = 'stk'; stk.append(document.createElement('i'));
    box.append(padEl, stk);
    q('#hud').after(box);
    btnMap = {};
    const smoothLook = (dx, dy) => {
      const cx = clampV(dx, -96, 96), cy = clampV(dy, -96, 96);
      lsX = lsX * 0.25 + cx * 0.75; lsY = lsY * 0.25 + cy * 0.75;
      o.look(lsX * 2.2, lsY * 2.2);
    };
    /* menggeser jari di atas tombol yang ditahan tetap memutar pandangan */
    o.buttons.forEach(([t, code, pos, keep, size]) => {
      const b = document.createElement('button'); b.textContent = t; b.type = 'button'; b.setAttribute('aria-label', t);
      if (code === 'KeyE') b.className = 'pk';
      b.style.cssText = (size ? `--s:${size};` : '') + Object.entries(pos).map(([k, v]) => `${k}:calc(${v}px*var(--u) + env(safe-area-inset-${k}))`).join(';');
      b.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); const p = e.changedTouches[0]; lookMap[p.identifier] = [p.clientX, p.clientY]; b.classList.add('tk'); rumble(0.08, 0, 14); keep ? hold(code, true) : tap(code); }, { passive: false });
      b.addEventListener('touchmove', e => { e.preventDefault(); e.stopPropagation(); for (const p of e.changedTouches) { const l = lookMap[p.identifier]; if (l && keep) smoothLook(p.clientX - l[0], p.clientY - l[1]); lookMap[p.identifier] = [p.clientX, p.clientY]; } }, { passive: false });
      for (const k of ['touchend', 'touchcancel']) b.addEventListener(k, e => { for (const p of e.changedTouches) delete lookMap[p.identifier]; if (e.targetTouches && e.targetTouches.length) return; b.classList.remove('tk'); if (keep) hold(code, false); lsX = lsY = 0; });
      box.append(b); btnMap[code] = b;
    });
    if (o.stick) {
      const d = document.createElement('div'); d.id = 'dp'; d.setAttribute('aria-label', 'Tombol gerak');
      for (const a of ['▲', '▼', '◀', '▶']) { const i = document.createElement('i'); i.textContent = a; d.append(i); }
      const l = document.createElement('button'); l.id = 'lari'; l.type = 'button'; l.textContent = 'Lari'; l.setAttribute('aria-label', 'Lari');
      l.style.cssText = '--s:56;left:calc(150px*var(--u) + 16px + env(safe-area-inset-left));bottom:calc(150px*var(--u) + env(safe-area-inset-bottom))';
      const mv = p => { const r = d.getBoundingClientRect(), x = (p.clientX - r.x) / r.width * 2 - 1, y = (p.clientY - r.y) / r.height * 2 - 1, m = Math.hypot(x, y), g = m > 0.16; walk(g && y < -0.38 * m, g && y > 0.38 * m, g && x < -0.38 * m, g && x > 0.38 * m, lari); };
      d.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); if (dpId === null) dpId = e.changedTouches[0].identifier; for (const p of e.changedTouches) if (p.identifier === dpId) mv(p); }, { passive: false });
      d.addEventListener('touchmove', e => { e.preventDefault(); e.stopPropagation(); for (const p of e.changedTouches) if (p.identifier === dpId) mv(p); }, { passive: false });
      const up = e => { for (const p of e.changedTouches) if (p.identifier === dpId) { dpId = null; walk(); } };
      d.addEventListener('touchend', up); d.addEventListener('touchcancel', up);
      l.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); lari = !lari; l.classList.toggle('tk', lari); rumble(0.08, 0, 14); hold('ShiftLeft', lari && (held.KeyW || held.KeyA || held.KeyS || held.KeyD)); }, { passive: false });
      box.append(d, l); btnMap.ShiftLeft = l;
    }
    const onStart = e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const mv = o.stick && set.gerak === 'tongkat' && t.clientX < innerWidth * 0.42 && !Object.values(touchMap).some(s => s.mv);
        touchMap[t.identifier] = { mv, x: t.clientX, y: t.clientY, a: t.clientX, b: t.clientY };
        if (mv) { stk.style.cssText = `display:block;left:${t.clientX}px;top:${t.clientY}px`; stk.firstChild.style.transform = ''; }
      }
    };
    const onMove = e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const s = touchMap[t.identifier]; if (!s) continue;
        if (s.mv) {
          const x = (t.clientX - s.x) / 48, y = (t.clientY - s.y) / 48, m = Math.max(1, Math.hypot(x, y));
          stick(x, y); stk.firstChild.style.transform = `translate(${x / m * 40}px,${y / m * 40}px)`;
        } else smoothLook(t.clientX - s.a, t.clientY - s.b);
        s.a = t.clientX; s.b = t.clientY;
      }
    };
    const onEnd = e => {
      for (const t of e.changedTouches) {
        if (touchMap[t.identifier] && touchMap[t.identifier].mv) { stick(0, 0); stk.style.display = 'none'; }
        delete touchMap[t.identifier];
      }
      lsX = lsY = 0;
    };
    for (const el of [q('#cv'), padEl]) {
      el.addEventListener('touchstart', onStart, { passive: false });
      el.addEventListener('touchmove', onMove, { passive: false });
      el.addEventListener('touchend', onEnd);
      el.addEventListener('touchcancel', onEnd);
    }
  }
  function setBtn(st) {
    if (!on) return;
    for (const k in st) {
      const b = btnMap[k], v = st[k];
      if (!b || !v) continue;
      if (v.on !== undefined) b.classList.toggle('nyala', !!v.on);
      if (v.hide !== undefined) b.classList.toggle('hilang', !!v.hide);
    }
  }
  function walk(w, s, a, d, run) { const D = q('#dp'); if (D) [w, s, a, d].forEach((v, i) => D.children[i].classList.toggle('tk', !!v)); hold('KeyW', !!w); hold('KeyS', !!s); hold('KeyA', !!a); hold('KeyD', !!d); hold('ShiftLeft', !!(run && (w || s || a || d))); }
  function stick(x, y) {
    const m = Math.hypot(x, y), [rx, ry] = radial(clampV(x, -1, 1), clampV(y, -1, 1), 0.28);
    if (typeof P !== 'undefined') { P.jx = rx; P.jy = -ry; }
    hold('ShiftLeft', m > 1.35);
  }
  function poll(dt) {
    if (!navigator.getGamepads) return; let g = null;
    try { for (const p of navigator.getGamepads()) if (p && p.connected && p.axes.length > 1) { g = p; padIdx = p.index; break; } } catch (e) { return; }
    if (!g) return;
    const curMode = typeof mode !== 'undefined' ? mode : '';
    if (curMode !== lastMode) { lastMode = curMode; latchActivePad(); }
    const [sx, sy, sm] = radial(g.axes[0], g.axes[1], 0.25);
    const inUi = curMode === 'menu' || curMode === 'pause' || curMode === 'read';
    if (inUi) {
      if (pad.mv) { if (typeof P !== 'undefined') { P.jx = 0; P.jy = 0; } hold('ShiftLeft', false); pad.mv = false; }
      navCd = Math.max(0, navCd - dt);
      if (sm > 0.32 && navCd <= 0) {
        setDev('pad');
        const c = Math.abs(sy) >= Math.abs(sx) ? (sy > 0 ? 'ArrowDown' : 'ArrowUp') : (sx > 0 ? 'ArrowRight' : 'ArrowLeft');
        tap(c); navCd = 0.23;
      } else if (sm <= 0.1) navCd = 0;
    } else if (o.stick) {
      if (sm > 0 || pad.mv) {
        if (sm > 0) setDev('pad');
        if (typeof P !== 'undefined') { P.jx = sx; P.jy = -sy; }
        hold('ShiftLeft', sm > 0.18 && (btnDown(g.buttons[10]) || btnDown(g.buttons[6])));
        pad.mv = sm > 0;
      }
    }
    if (g.axes.length > 3) {
      const [lx, ly, lm] = radial(g.axes[2], g.axes[3], 0.15);
      if (lm > 0) { setDev('pad'); o.look(lx * 1180 * dt, ly * 760 * dt); }
    }
    const rawBack = btnDown(g.buttons[1]);
    if (padLatch[1]) { if (!rawBack) padLatch[1] = false; }
    else if (rawBack !== !!pad.back) {
      pad.back = rawBack;
      if (rawBack && (inUi || curMode === 'card')) { setDev('pad'); send('GamepadBack', true); }
    }
    for (const i in o.pad) {
      const raw = btnDown(g.buttons[i]);
      if (padLatch[i]) { if (!raw) padLatch[i] = false; continue; }
      if (raw !== !!pad[i]) { pad[i] = raw; setDev('pad'); send(o.pad[i], raw); }
    }
  }
  function full() { const d = document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else masuk(); return e; }
  /* layar penuh dan (untuk gim berjalan) posisi mendatar; semuanya boleh gagal tanpa akibat */
  function masuk() { const e = document.documentElement, f = e.requestFullscreen || e.webkitRequestFullscreen; try { const p = f && f.call(e); if (p && p.then) p.then(() => { if (dev === 'touch' && o.stick && screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); }).catch(() => { }); } catch (x) { } }
  function mulai() { if (dev !== 'touch') return; if (!document.fullscreenElement && !document.webkitFullscreenElement) masuk(); terang(); }
  return { init, poll, rumble, radial, full, mulai, terang, gelap, layout, lepas, setBtn, set(s) { Object.assign(set, s); if (o) layout(); }, set onchange(f) { change = f; }, get stick() { return !!(o && o.stick); }, get on() { return on; }, get dev() { return dev; }, set dev(v) { setDev(v); } };
})();
