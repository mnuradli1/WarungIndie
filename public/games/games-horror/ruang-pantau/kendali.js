'use strict';
/* Kendali tambahan: layar sentuh, gamepad, layar penuh, dan penjaga layar tetap menyala (WakeLock).
   Alat dikenali sendiri dan boleh berganti di tengah permainan: tombol layar muncul begitu layar disentuh,
   dan hilang lagi begitu tetikus, papan ketik, atau gamepad dipakai. Desktop tidak pernah melihatnya. */
const Kendali = (() => {
  const send = (code, down) => document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
  const tap = code => { send(code, true); setTimeout(() => send(code, false), 60); };
  let o, held = {}, pad = {}, dev = 'key', on = false, set = { layar: 'auto', gerak: 'tombol', ukuran: 1 }, lari = false, change = () => { };
  let wl = null;
  const hold = (code, v) => { if (!!held[code] === !!v) return; held[code] = v; send(code, v); };
  const lepas = () => {
    for (const k in held) hold(k, false);
    document.querySelectorAll('#tc .tk, #dp .tk').forEach(el => el.classList.remove('tk'));
  };
  const q = s => document.querySelector(s);
  function setDev(d) { if (d === dev && o) return; dev = d; layout(); }
  function layout() {
    const v = set.layar === 'ya' || set.layar === 'auto' && dev === 'touch', b = document.body;
    const u = Math.max(.78, Math.min(1.15, Math.min(innerWidth, innerHeight) / 390)) * set.ukuran;
    if (on && !v) lepas(); on = v; if (on) build();
    b.classList.toggle('sentuh', on); b.classList.toggle('tegak', on && innerHeight > innerWidth); b.classList.toggle('tongkat', set.gerak === 'tongkat');
    b.style.setProperty('--u', u.toFixed(3)); change();
  }
  function init(cfg) {
    o = cfg; const s = document.createElement('style'); s.textContent = CSS; document.head.prepend(s);
    if (matchMedia('(pointer: coarse)').matches) dev = 'touch';
    addEventListener('touchstart', () => setDev('touch'), { capture: true, passive: true });
    for (const e of ['pointermove', 'pointerdown']) addEventListener(e, e => { if (e.pointerType === 'mouse' && e.isTrusted) setDev('key'); }, { capture: true, passive: true });
    layout();
  }
  const CSS = `html{overscroll-behavior:none}body:not(.sentuh) .hp,body.sentuh .pc,body.sentuh #hud kbd{display:none!important}
#tc{position:fixed;inset:0;pointer-events:none;display:none;z-index:5}body.sentuh #hud.on~#tc{display:block}#cv{touch-action:none}
#tc button,#dp{position:absolute;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
#tc button{width:calc(var(--s,64)*var(--u)*1px);height:calc(var(--s,64)*var(--u)*1px);margin:0;padding:0;border:2px solid #fff5;border-radius:50%;background:#000a;color:#fffd;font:calc(14px*var(--u)) sans-serif;text-align:center}#tc button.tk{background:#fff4;border-color:#fff}#hud.ada~#tc button.pk{border-color:#ffb45e;background:#7a3c0cd0}
#dp{left:calc(16px + env(safe-area-inset-left));bottom:calc(14px + env(safe-area-inset-bottom));width:calc(168px*var(--u));height:calc(168px*var(--u));border-radius:50%;background:#0006}#dp i{position:absolute;width:34%;height:34%;border:2px solid #fff5;border-radius:12px;background:#0009;color:#fffd;font:normal calc(22px*var(--u))/1 sans-serif;display:flex;align-items:center;justify-content:center;pointer-events:none}#dp i.tk{background:#fff5;border-color:#fff}
#dp i:nth-child(1){left:33%;top:0}#dp i:nth-child(2){left:33%;bottom:0}#dp i:nth-child(3){left:0;top:33%}#dp i:nth-child(4){right:0;top:33%}body.tongkat #dp,body.tongkat #lari{display:none}
#stk{position:absolute;width:110px;height:110px;margin:-55px;border:2px solid #fff4;border-radius:50%;display:none}#stk i{position:absolute;left:35px;top:35px;width:40px;height:40px;border-radius:50%;background:#fff4}
body.sentuh button,body.sentuh select{min-height:44px;touch-action:manipulation}body.sentuh label{min-height:42px}body.sentuh label input[type=checkbox]{width:26px;height:26px}
body.tegak{--ct:calc(84px + env(safe-area-inset-top));--ch:min(80vw,44%)}body.tegak #cv,body.tegak #cvgl{top:var(--ct);height:var(--ch)}`;
  function build() {
    if (q('#tc')) return; const box = document.createElement('div'); box.id = 'tc'; box.innerHTML = '<div id="stk"><i></i></div>'; q('#hud').after(box); const stk = box.firstChild, look = {};
    /* menggeser jari di atas tombol yang ditahan tetap memutar pandangan */
    o.buttons.forEach(([t, code, pos, keep, size]) => {
      const b = document.createElement('button'); b.textContent = t; b.setAttribute('aria-label', t); if (code === 'KeyE') b.className = 'pk';
      b.style.cssText = (size ? `--s:${size};` : '') + Object.entries(pos).map(([k, v]) => `${k}:calc(${v}px*var(--u) + env(safe-area-inset-${k}))`).join(';');
      b.addEventListener('touchstart', e => { e.preventDefault(); const p = e.changedTouches[0]; look[p.identifier] = [p.clientX, p.clientY]; b.classList.add('tk'); keep ? hold(code, true) : tap(code); }, { passive: false });
      b.addEventListener('touchmove', e => { e.preventDefault(); for (const p of e.changedTouches) { const l = look[p.identifier]; if (l && keep) o.look((p.clientX - l[0]) * 2.2, (p.clientY - l[1]) * 2.2); look[p.identifier] = [p.clientX, p.clientY]; } }, { passive: false });
      for (const k of ['touchend', 'touchcancel']) b.addEventListener(k, () => { b.classList.remove('tk'); if (keep) hold(code, false); });
      box.append(b);
    });
    if (o.stick) {
      const d = document.createElement('div'); d.id = 'dp'; d.innerHTML = '<i>▲</i><i>▼</i><i>◀</i><i>▶</i>'; d.setAttribute('aria-label', 'Tombol gerak');
      const l = document.createElement('button'); l.id = 'lari'; l.textContent = 'Lari'; l.style.cssText = '--s:56;left:calc(150px*var(--u) + 16px + env(safe-area-inset-left));bottom:calc(150px*var(--u) + env(safe-area-inset-bottom))';
      let id = null;
      const mv = p => { const r = d.getBoundingClientRect(), x = (p.clientX - r.x) / r.width * 2 - 1, y = (p.clientY - r.y) / r.height * 2 - 1, m = Math.hypot(x, y), g = m > .16; walk(g && y < -.38 * m, g && y > .38 * m, g && x < -.38 * m, g && x > .38 * m, lari); };
      d.addEventListener('touchstart', e => { e.preventDefault(); if (id === null) id = e.changedTouches[0].identifier; for (const p of e.changedTouches) if (p.identifier === id) mv(p); }, { passive: false });
      d.addEventListener('touchmove', e => { e.preventDefault(); for (const p of e.changedTouches) if (p.identifier === id) mv(p); }, { passive: false });
      const up = e => { for (const p of e.changedTouches) if (p.identifier === id) { id = null; walk(); } }; d.addEventListener('touchend', up); d.addEventListener('touchcancel', up);
      l.addEventListener('touchstart', e => { e.preventDefault(); lari = !lari; l.classList.toggle('tk', lari); hold('ShiftLeft', lari && (held.KeyW || held.KeyA || held.KeyS || held.KeyD)); }, { passive: false });
      box.append(d, l);
    }
    const cv = q('#cv'), T = {};
    cv.addEventListener('touchstart', e => { e.preventDefault(); for (const t of e.changedTouches) { const mv = o.stick && set.gerak === 'tongkat' && t.clientX < innerWidth * .42; T[t.identifier] = { mv, x: t.clientX, y: t.clientY, a: t.clientX, b: t.clientY }; if (mv) { stk.style.cssText = `display:block;left:${t.clientX}px;top:${t.clientY}px`; stk.firstChild.style.transform = ''; } } }, { passive: false });
    cv.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) { const s = T[t.identifier]; if (!s) continue; if (s.mv) { const x = (t.clientX - s.x) / 48, y = (t.clientY - s.y) / 48, m = Math.max(1, Math.hypot(x, y)); stick(x, y); stk.firstChild.style.transform = `translate(${x / m * 40}px,${y / m * 40}px)`; } else o.look((t.clientX - s.a) * 2.2, (t.clientY - s.b) * 2.2); s.a = t.clientX; s.b = t.clientY; } }, { passive: false });
    const end = e => { for (const t of e.changedTouches) { if (T[t.identifier] && T[t.identifier].mv) { stick(0, 0); stk.style.display = 'none'; } delete T[t.identifier]; } };
    cv.addEventListener('touchend', end); cv.addEventListener('touchcancel', end);
  }
  function walk(w, s, a, d, run) { const D = q('#dp'); if (D) [w, s, a, d].forEach((v, i) => D.children[i].classList.toggle('tk', !!v)); hold('KeyW', !!w); hold('KeyS', !!s); hold('KeyA', !!a); hold('KeyD', !!d); hold('ShiftLeft', !!(run && (w || s || a || d))); }
  function stick(x, y) { hold('KeyW', y < -.35); hold('KeyS', y > .35); hold('KeyA', x < -.35); hold('KeyD', x > .35); hold('ShiftLeft', Math.hypot(x, y) > 1.35); }
  function poll(dt) {
    if (!navigator.getGamepads) return; let g = null; try { for (const p of navigator.getGamepads()) if (p && p.connected && p.axes.length > 3) { g = p; break; } } catch (e) { return; } if (!g) return;
    const z = v => Math.abs(v) < .16 ? 0 : v;
    if (o.stick) { const x = z(g.axes[0]), y = z(g.axes[1]); if (x || y || pad.mv) { if (x || y) setDev('pad'); stick(x, y); hold('ShiftLeft', g.buttons[10] && g.buttons[10].pressed || g.buttons[6] && g.buttons[6].pressed); pad.mv = x || y; } }
    const lx = z(g.axes[2]), ly = z(g.axes[3]); if (lx || ly) o.look(lx * Math.abs(lx) * 1100 * dt, ly * Math.abs(ly) * 700 * dt);
    for (const i in o.pad) { const d = !!(g.buttons[i] && g.buttons[i].pressed); if (d !== !!pad[i]) { pad[i] = d; setDev('pad'); send(o.pad[i], d); } }
  }
  function full() { const d = document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else masuk(); return e; }
  function masuk() { const e = document.documentElement, f = e.requestFullscreen || e.webkitRequestFullscreen; try { const p = f && f.call(e); if (p && p.then) p.then(() => { if (dev === 'touch' && o.stick && screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); }).catch(() => { }); } catch (x) { } }
  /* WakeLock: menjaga layar HP tetap menyala saat bermain dan dilepas bersih saat jeda/menu/sembunyi */
  function terang() {
    if (wl || document.hidden || typeof navigator === 'undefined' || !navigator.wakeLock) return;
    try {
      const p = navigator.wakeLock.request('screen');
      if (p && p.then) p.then(s => {
        if (document.hidden) { try { s.release().catch(() => { }); } catch (e) { } return; }
        wl = s;
        s.addEventListener('release', () => { if (wl === s) wl = null; });
      }).catch(() => { });
    } catch (e) { }
  }
  function gelap() {
    if (!wl) return;
    const s = wl; wl = null;
    try { const p = s.release(); if (p && p.catch) p.catch(() => { }); } catch (e) { }
  }
  function mulai() { if (dev === 'touch' && !document.fullscreenElement && !document.webkitFullscreenElement) masuk(); terang(); }
  return { init, poll, full, mulai, terang, gelap, layout, lepas, set(s) { Object.assign(set, s); if (o) layout(); }, set onchange(f) { change = f; }, get stick() { return !!(o && o.stick); }, get on() { return on; }, get dev() { return dev; }, set dev(v) { setDev(v); } };
})();
