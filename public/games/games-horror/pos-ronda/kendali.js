'use strict';
/* Kendali tambahan: layar sentuh, gamepad, dan layar penuh. Semua diteruskan sebagai tombol biasa. */
const Kendali = (() => {
  const send = (code, down) => document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
  const tap = code => { send(code, true); setTimeout(() => send(code, false), 60); };
  let o, held = {}, pad = {}, lepasFn = () => { }, arah = null, ulang = 0, lariL = false;
  let activePad = null, lastRumble = 0, lastRumblePow = 0, tLookX = 0, tLookY = 0;
  const hold = (code, on) => { if (!!held[code] === on) return; held[code] = on; send(code, on); };
  /* Kenali perangkat: penunjuk utamanya jari = HP. Laptop layar sentuh baru beralih saat disentuh, dan kembali begitu mouse atau papan ketik dipakai. */
  const hp = () => document.body.classList.contains('hp');
  function mode(on) { if (on) touch(); if (hp() !== on) { document.body.classList.toggle('hp', on); if (!on) lepas(); } }
  function radialCurve(ax, ay, dz = 0.14) {
    const x = ax || 0, y = ay || 0, r = Math.hypot(x, y);
    if (r <= dz) return [0, 0, 0];
    const mag = Math.min(1, (r - dz) / (1 - dz));
    const shaped = mag * (0.35 + 0.65 * mag * mag);
    const k = shaped / r;
    return [x * k, y * k, shaped];
  }
  function rumble(weak = 0.2, strong = 0.2, ms = 60) {
    if (typeof opt !== 'undefined' && (opt.shake === false || opt.soft)) return;
    if (document.hidden) return;
    const w = Math.max(0, Math.min(1, +weak || 0)), s = Math.max(0, Math.min(1, +strong || 0)), pow = Math.max(w, s);
    if (pow <= 0.01) return;
    const nowMs = performance.now();
    if (nowMs - lastRumble < 85 && !(pow > lastRumblePow + 0.25 && nowMs - lastRumble >= 45)) return;
    lastRumble = nowMs; lastRumblePow = pow;
    const dur = Math.max(15, Math.min(320, Math.round(+ms || 50)));
    let usedPad = false;
    try {
      let g = activePad && activePad.connected ? activePad : null;
      if (!g && navigator.getGamepads) {
        for (const p of navigator.getGamepads()) if (p && p.connected) { g = p; break; }
      }
      if (g && g.vibrationActuator && typeof g.vibrationActuator.playEffect === 'function') {
        const res = g.vibrationActuator.playEffect('dual-rumble', { startDelay: 0, duration: dur, weakMagnitude: w, strongMagnitude: s });
        if (res && typeof res.catch === 'function') res.catch(() => { });
        usedPad = true;
      }
    } catch (e) { }
    if (!usedPad && hp() && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(Math.max(10, Math.round(dur * (0.45 + 0.55 * pow)))); } catch (e) { }
    }
  }
  function tapVib(ms = 8) {
    if (typeof opt !== 'undefined' && (opt.shake === false || opt.soft)) return;
    if (hp() && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(ms); } catch (e) { }
    }
  }
  function init(cfg) {
    o = cfg; mode(matchMedia('(pointer: coarse)').matches);
    addEventListener('touchstart', () => mode(true), { capture: true, passive: true });
    addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') mode(false); }, true);
    addEventListener('keydown', e => { if (e.isTrusted && !/INPUT|SELECT/.test(e.target.tagName)) mode(false); }, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) lepas(); });
    addEventListener('blur', lepas);
    addEventListener('gamepaddisconnected', () => { activePad = null; lepas(); });
    document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) lepas(); });
    const bf = document.querySelector('#bFull');
    if (bf && !document.documentElement.requestFullscreen) bf.hidden = true;
    for (const id of o.mulai) { const el = document.querySelector(id); if (el) el.addEventListener('click', () => { if (hp() && !document.fullscreenElement) full(); }); }
  }
  function touch() {
    if (document.querySelector('#tc')) return;
    const css = document.createElement('style');
    css.textContent = '#tc{position:fixed;inset:0;pointer-events:none;display:none;z-index:5}body.hp.main #hud.show~#tc{display:block}#tc{inset:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}#tc button{position:absolute;width:64px;height:64px;margin:0;padding:0;border:1px solid #fff7;border-radius:50%;background:#0009;color:#fff;font:14px sans-serif;text-align:center;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;transition:transform .07s ease-out,background .1s,border-color .14s,box-shadow .14s}#cv{touch-action:none}#tc button.tekan{background:#fff5;border-color:#fff;transform:scale(.92);box-shadow:0 0 12px #f0b64a55}body.hp #hud:has(#pr .e)~#tc [aria-label=Aksi],body.hp #hud:has(#pr .n)~#tc [aria-label=Napas]{border:2px solid #f0c070;color:#ffdf9a}#stk{position:fixed;left:calc(84px + env(safe-area-inset-left));top:calc(100% - 88px - env(safe-area-inset-bottom));width:116px;height:116px;margin:-58px;border:2px solid #fff5;border-radius:50%;background:#0006;display:none}body.stik #stk{display:block}#stk i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px;border-radius:50%;background:#fff7}#stk.lari{border-color:#e0573f}#stk.lari i{background:#e0573fbb}body.hp #dlg.v{pointer-events:auto}#dlg span.tekan{background:#f0b64a;color:#0a0d0c}';
    document.head.append(css);
    const box = document.createElement('div'); box.id = 'tc'; box.innerHTML = '<div id="stk"><i></i></div>';
    document.querySelector('#hud').after(box); const stk = box.firstChild;
    o.buttons.forEach(([t, code, pos, keep]) => {
      const b = document.createElement('button'); b.textContent = t; b.style.cssText = pos; b.setAttribute('aria-label', t);
      let tid = null;
      b.addEventListener('touchstart', e => {
        e.preventDefault(); if (tid !== null) return; tid = e.changedTouches[0].identifier;
        b.classList.add('tekan'); tapVib(8); keep ? hold(code, true) : tap(code);
      }, { passive: false });
      const up = e => {
        for (const q of e.changedTouches) if (q.identifier === tid) {
          tid = null; b.classList.remove('tekan'); if (keep) hold(code, false);
        }
      };
      b.addEventListener('touchend', up); b.addEventListener('touchcancel', up);
      box.append(b);
    });
    const cv = document.querySelector('#cv'), T = {};
    cv.addEventListener('touchstart', e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const hasMv = Object.values(T).some(q => q.mv);
        const mv = o.stick && !hasMv && t.clientX < innerWidth * .42;
        T[t.identifier] = { mv, x: t.clientX, y: t.clientY, a: t.clientX, b: t.clientY };
        if (mv) { stk.style.left = t.clientX + 'px'; stk.style.top = t.clientY + 'px'; }
      }
    }, { passive: false });
    cv.addEventListener('touchmove', e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const s = T[t.identifier]; if (!s) continue;
        if (s.mv) geser((t.clientX - s.x) / 48, (t.clientY - s.y) / 48);
        else {
          const dx = Math.max(-90, Math.min(90, t.clientX - s.a)) * 2.2;
          const dy = Math.max(-90, Math.min(90, t.clientY - s.b)) * 2.2;
          o.look(dx * .68, dy * .68);
          tLookX += dx * .32; tLookY += dy * .32;
        }
        s.a = t.clientX; s.b = t.clientY;
      }
    }, { passive: false });
    const end = e => { for (const t of e.changedTouches) { if (T[t.identifier] && T[t.identifier].mv) { geser(0, 0); stk.style.cssText = ''; } delete T[t.identifier]; } };
    cv.addEventListener('touchend', end); cv.addEventListener('touchcancel', end);
    const knob = stk.firstChild;
    function geser(x, y) {
      const d = Math.hypot(x, y), k = d > 1 ? 1 / d : 1;
      const [sx, sy] = radialCurve(x * k, y * k, 0.14);
      knob.style.transform = d ? `translate(${x * k * 46}px,${y * k * 46}px)` : '';
      const lr = d > (lariL ? 1.18 : 1.35);
      if (lr !== lariL) { lariL = lr; stk.classList.toggle('lari', lr); if (lr) tapVib(10); }
      stick(sx, sy, lr);
    }
    lepasFn = () => {
      for (const k in T) delete T[k];
      geser(0, 0); stk.style.cssText = ''; stk.classList.remove('lari');
      box.querySelectorAll('button.tekan').forEach(b => b.classList.remove('tekan'));
    };
    document.querySelectorAll('#dlg span').forEach((s, i) => {
      s.addEventListener('touchstart', e => { e.preventDefault(); s.classList.add('tekan'); tapVib(8); tap('Digit' + (i + 1)); setTimeout(() => s.classList.remove('tekan'), 140); }, { passive: false });
    });
    for (const id of o.close) {
      const el = document.querySelector(id[0]);
      if (el) el.addEventListener('click', e => { if (e.target === el) tap(id[1]); });
    }
  }
  function lepas() {
    lepasFn();
    arah = null; lariL = false; tLookX = 0; tLookY = 0;
    for (const k in held) hold(k, false);
    for (const i in pad) {
      if (i !== 'mv' && pad[i] && o && o.pad && o.pad[i]) send(o.pad[i], false);
      pad[i] = false;
    }
    try { if (activePad && activePad.vibrationActuator && typeof activePad.vibrationActuator.reset === 'function') activePad.vibrationActuator.reset().catch(() => { }); } catch (e) { }
  }
  function stick(x, y, lari = null) {
    const l = Math.hypot(x, y);
    arah = l > 0.01 ? [x, y] : null;
    hold('KeyW', y < -.18); hold('KeyS', y > .18); hold('KeyA', x < -.18); hold('KeyD', x > .18);
    hold('ShiftLeft', lari !== null ? lari : l > 1.35);
  }
  function poll(dt) {
    const aktif = o.main();
    document.body.classList.toggle('stik', !!o.stick); document.body.classList.toggle('main', aktif);
    if (!aktif && (arah || held.KeyW || held.KeyA || held.KeyS || held.KeyD || held.KeyE || held.Space || held.ShiftLeft)) lepas();
    if (aktif && (tLookX || tLookY)) {
      const k = 1 - Math.exp(-Math.min(.05, dt) * 28);
      const mx = Math.abs(tLookX) < 0.04 ? tLookX : tLookX * k;
      const my = Math.abs(tLookY) < 0.04 ? tLookY : tLookY * k;
      tLookX -= mx; tLookY -= my;
      if (mx || my) o.look(mx, my);
    } else if (!aktif) { tLookX = 0; tLookY = 0; }
    if (arah && aktif) { if (!o.stick) stick(0, 0, false); else if ((ulang -= dt) < 0) { ulang = .2; for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft']) if (held[k]) send(k, true); } }
    if (!navigator.getGamepads) return;
    let g = null; try { for (const p of navigator.getGamepads()) if (p && p.connected && p.axes.length > 3) { g = p; break; } } catch (e) { return; }
    activePad = g;
    if (!g) { if (pad.mv) { stick(0, 0, false); pad.mv = false; } return; }
    if (o.menu && o.menu(g, pad)) return;
    if (o.stick) {
      const [x, y, m] = radialCurve(g.axes[0], g.axes[1], 0.14);
      if (m > 0 || pad.mv) {
        const lari = m > 0 && !!(g.buttons[10] && g.buttons[10].pressed || g.buttons[6] && g.buttons[6].pressed);
        stick(x, y, lari); pad.mv = m > 0;
      }
    }
    const [lx, ly] = radialCurve(g.axes[2], g.axes[3], 0.14);
    if (lx || ly) o.look(lx * 1150 * dt, ly * 740 * dt);
    for (const i in o.pad) { const d = !!(g.buttons[i] && g.buttons[i].pressed); if (d !== !!pad[i]) { pad[i] = d; send(o.pad[i], d); } }
  }
  function full() { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().then(() => { if (hp() && screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); }).catch(() => { }); }
  return { init, poll, full, hp, lepas, rumble, get arah() { return arah; } };
})();
