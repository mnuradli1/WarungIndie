'use strict';
/* Kendali tambahan: layar sentuh, gamepad, dan layar penuh. Semua diteruskan sebagai tombol biasa. */
const Kendali = (() => {
  const send = (code, down) => document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
  const tap = code => { send(code, true); setTimeout(() => send(code, false), 60); };
  let o, held = {}, pad = {}, dev = 'key';
  const hold = (code, on) => { if (!!held[code] === on) return; held[code] = on; send(code, on); };
  function init(cfg) { o = cfg; if (matchMedia('(pointer: coarse)').matches) touch(); else addEventListener('touchstart', touch, { once: true, passive: true }); }
  function touch() {
    dev = 'touch';
    if (document.querySelector('#tc')) return; const css = document.createElement('style');
    css.textContent = '#tc{position:fixed;inset:0;pointer-events:none;display:none;z-index:5}#hud.on~#tc{display:block}#tc button{position:absolute;width:64px;height:64px;margin:0;padding:0;border:1px solid #fff5;border-radius:50%;background:#0007;color:#fffc;font:14px sans-serif;text-align:center;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none}#cv{touch-action:none}#stk{position:absolute;width:110px;height:110px;margin:-55px;border:1px solid #fff3;border-radius:50%;display:none}#dlg.v{pointer-events:auto;bottom:96px}'; document.head.append(css);
    const box = document.createElement('div'); box.id = 'tc'; box.innerHTML = '<div id="stk"></div>'; document.querySelector('#hud').after(box); const stk = box.firstChild;
    o.buttons.forEach(([t, code, pos, keep]) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = pos; b.setAttribute('aria-label', t); b.addEventListener('touchstart', e => { e.preventDefault(); keep ? hold(code, true) : tap(code); }, { passive: false }); if (keep) for (const k of ['touchend', 'touchcancel']) b.addEventListener(k, () => hold(code, false)); box.append(b); });
    const cv = document.querySelector('#cv'), T = {}; cv.addEventListener('touchstart', e => { e.preventDefault(); for (const t of e.changedTouches) { const mv = o.stick && t.clientX < innerWidth * .42; T[t.identifier] = { mv, x: t.clientX, y: t.clientY, a: t.clientX, b: t.clientY }; if (mv) { stk.style.cssText = `display:block;left:${t.clientX}px;top:${t.clientY}px`; } } }, { passive: false });
    cv.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) { const s = T[t.identifier]; if (!s) continue; if (s.mv) stick((t.clientX - s.x) / 48, (t.clientY - s.y) / 48); else o.look((t.clientX - s.a) * 2.2, (t.clientY - s.b) * 2.2); s.a = t.clientX; s.b = t.clientY; } }, { passive: false });
    const end = e => { for (const t of e.changedTouches) { if (T[t.identifier] && T[t.identifier].mv) { stick(0, 0); stk.style.display = 'none'; } delete T[t.identifier]; } }; cv.addEventListener('touchend', end); cv.addEventListener('touchcancel', end);
    document.querySelectorAll('#dlg span').forEach((s, i) => s.addEventListener('touchstart', e => { e.preventDefault(); tap('Digit' + (i + 1)); }, { passive: false }));
    for (const id of o.close) document.querySelector(id[0]).addEventListener('click', () => tap(id[1]));
  }
  function stick(x, y) { hold('KeyW', y < -.35); hold('KeyS', y > .35); hold('KeyA', x < -.35); hold('KeyD', x > .35); hold('ShiftLeft', Math.hypot(x, y) > 1.35); }
  function poll(dt) {
    if (!navigator.getGamepads) return; let g = null; try { for (const p of navigator.getGamepads()) if (p && p.connected && p.axes.length > 3) { g = p; break; } } catch (e) { return; } if (!g) return;
    const z = v => Math.abs(v) < .16 ? 0 : v; if (o.stick) { const x = z(g.axes[0]), y = z(g.axes[1]); if (x || y || pad.mv) { stick(x, y); hold('ShiftLeft', g.buttons[10] && g.buttons[10].pressed || g.buttons[6] && g.buttons[6].pressed); pad.mv = x || y; } }
    const lx = z(g.axes[2]), ly = z(g.axes[3]); if (lx || ly) o.look(lx * Math.abs(lx) * 1100 * dt, ly * Math.abs(ly) * 700 * dt);
    for (const i in o.pad) { const d = !!(g.buttons[i] && g.buttons[i].pressed); if (d !== !!pad[i]) { pad[i] = d; dev = 'pad'; send(o.pad[i], d); } }
  }
  function full() { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => { }); }
  return { init, poll, full, get dev() { return dev; }, set dev(v) { dev = v; } };
})();
