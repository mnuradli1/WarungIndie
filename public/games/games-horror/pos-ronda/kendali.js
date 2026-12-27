'use strict';
/* Kendali tambahan: layar sentuh, gamepad, dan layar penuh. Semua diteruskan sebagai tombol biasa. */
const Kendali = (() => {
  const send = (code, down) => document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
  const tap = code => { send(code, true); setTimeout(() => send(code, false), 60); };
  let o, held = {}, pad = {};
  const hold = (code, on) => { if (!!held[code] === on) return; held[code] = on; send(code, on); };
  /* Kenali perangkat: penunjuk utamanya jari = HP. Laptop layar sentuh baru beralih saat disentuh, dan kembali begitu mouse atau papan ketik dipakai. */
  const hp = () => document.body.classList.contains('hp');
  function mode(on) { if (on) touch(); if (hp() !== on) { document.body.classList.toggle('hp', on); if (!on) lepas(); } }
  let lepas = () => { }, arah = null, ulang = 0;
  function init(cfg) {
    o = cfg; mode(matchMedia('(pointer: coarse)').matches);
    addEventListener('touchstart', () => mode(true), { capture: true, passive: true });
    addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') mode(false); }, true);
    addEventListener('keydown', e => { if (e.isTrusted && !/INPUT|SELECT/.test(e.target.tagName)) mode(false); }, true);
    const bf = document.querySelector('#bFull');
    if (bf && !document.documentElement.requestFullscreen) bf.hidden = true;
    for (const id of o.mulai) { const el = document.querySelector(id); if (el) el.addEventListener('click', () => { if (hp() && !document.fullscreenElement) full(); }); }
  }
  function touch() {
    if (document.querySelector('#tc')) return;
    const css = document.createElement('style');
    css.textContent = '#tc{position:fixed;inset:0;pointer-events:none;display:none;z-index:5}body.hp.main #hud.show~#tc{display:block}#tc{inset:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}#tc button{position:absolute;width:64px;height:64px;margin:0;padding:0;border:1px solid #fff7;border-radius:50%;background:#0009;color:#fff;font:14px sans-serif;text-align:center;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none}#cv{touch-action:none}#tc button.tekan{background:#fff4;border-color:#fff}body.hp #hud:has(#pr .e)~#tc [aria-label=Aksi],body.hp #hud:has(#pr .n)~#tc [aria-label=Napas]{border:2px solid #f0c070;color:#ffdf9a}#stk{position:fixed;left:calc(84px + env(safe-area-inset-left));top:calc(100% - 88px - env(safe-area-inset-bottom));width:116px;height:116px;margin:-58px;border:2px solid #fff5;border-radius:50%;background:#0006;display:none}body.stik #stk{display:block}#stk i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px;border-radius:50%;background:#fff7}#stk.lari{border-color:#e0573f}#stk.lari i{background:#e0573fbb}body.hp #dlg.v{pointer-events:auto}#dlg span.tekan{background:#f0b64a;color:#0a0d0c}';
    document.head.append(css);
    const box = document.createElement('div'); box.id = 'tc'; box.innerHTML = '<div id="stk"><i></i></div>';
    document.querySelector('#hud').after(box); const stk = box.firstChild;
    o.buttons.forEach(([t, code, pos, keep]) => {
      const b = document.createElement('button'); b.textContent = t; b.style.cssText = pos; b.setAttribute('aria-label', t);
      b.addEventListener('touchstart', e => { e.preventDefault(); b.classList.add('tekan'); keep ? hold(code, true) : tap(code); }, { passive: false });
      for (const k of ['touchend', 'touchcancel']) b.addEventListener(k, () => { b.classList.remove('tekan'); if (keep) hold(code, false); });
      box.append(b);
    });
    const cv = document.querySelector('#cv'), T = {};
    cv.addEventListener('touchstart', e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const mv = o.stick && t.clientX < innerWidth * .42;
        T[t.identifier] = { mv, x: t.clientX, y: t.clientY, a: t.clientX, b: t.clientY };
        if (mv) { stk.style.left = t.clientX + 'px'; stk.style.top = t.clientY + 'px'; }
      }
    }, { passive: false });
    cv.addEventListener('touchmove', e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const s = T[t.identifier]; if (!s) continue;
        if (s.mv) geser((t.clientX - s.x) / 48, (t.clientY - s.y) / 48);
        else o.look((t.clientX - s.a) * 2.2, (t.clientY - s.b) * 2.2);
        s.a = t.clientX; s.b = t.clientY;
      }
    }, { passive: false });
    const end = e => { for (const t of e.changedTouches) { if (T[t.identifier] && T[t.identifier].mv) { geser(0, 0); stk.style.cssText = ''; } delete T[t.identifier]; } };
    cv.addEventListener('touchend', end); cv.addEventListener('touchcancel', end);
    const knob = stk.firstChild;
    function geser(x, y) { const d = Math.hypot(x, y), k = d > 1 ? 1 / d : 1; arah = d ? [x, y] : null; knob.style.transform = d ? `translate(${x * k * 46}px,${y * k * 46}px)` : ''; stk.classList.toggle('lari', d > 1.35); stick(x, y); }
    lepas = () => {
      for (const k in T) delete T[k];
      geser(0, 0); stk.style.cssText = '';
      for (const k in held) hold(k, false);
      box.querySelectorAll('button.tekan').forEach(b => b.classList.remove('tekan'));
    };
    document.addEventListener('visibilitychange', () => { if (document.hidden) lepas(); });
    addEventListener('blur', () => lepas());
    document.querySelectorAll('#dlg span').forEach((s, i) => {
      s.addEventListener('touchstart', e => { e.preventDefault(); s.classList.add('tekan'); tap('Digit' + (i + 1)); setTimeout(() => s.classList.remove('tekan'), 140); }, { passive: false });
    });
    for (const id of o.close) {
      const el = document.querySelector(id[0]);
      if (el) el.addEventListener('click', e => { if (e.target === el) tap(id[1]); });
    }
  }
  function stick(x, y) { hold('KeyW', y < -.35); hold('KeyS', y > .35); hold('KeyA', x < -.35); hold('KeyD', x > .35); hold('ShiftLeft', Math.hypot(x, y) > 1.35); }
  function poll(dt) {
    document.body.classList.toggle('stik', !!o.stick); document.body.classList.toggle('main', o.main());
    if (arah) { if (!o.stick) stick(0, 0); else if ((ulang -= dt) < 0) { ulang = .2; for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft']) if (held[k]) send(k, true); } }
    if (!navigator.getGamepads) return;
    let g = null; try { for (const p of navigator.getGamepads()) if (p && p.connected && p.axes.length > 3) { g = p; break; } } catch (e) { return; }
    if (!g) return;
    const z = v => Math.abs(v) < .16 ? 0 : v;
    if (o.stick) { const x = z(g.axes[0]), y = z(g.axes[1]); if (x || y || pad.mv) { stick(x, y); hold('ShiftLeft', g.buttons[10] && g.buttons[10].pressed || g.buttons[6] && g.buttons[6].pressed); pad.mv = x || y; } }
    const lx = z(g.axes[2]), ly = z(g.axes[3]); if (lx || ly) o.look(lx * Math.abs(lx) * 1100 * dt, ly * Math.abs(ly) * 700 * dt);
    for (const i in o.pad) { const d = !!(g.buttons[i] && g.buttons[i].pressed); if (d !== !!pad[i]) { pad[i] = d; send(o.pad[i], d); } }
  }
  function full() { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().then(() => { if (hp() && screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); }).catch(() => { }); }
  return { init, poll, full, hp, lepas: () => lepas() };
})();
