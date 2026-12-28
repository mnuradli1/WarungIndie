'use strict';
/* Kendali tambahan: layar sentuh, gamepad, dan layar penuh. Semua diteruskan sebagai tombol biasa. */
const Kendali = (() => {
  const send = (code, down) => document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
  const tap = code => { alat = 'sentuh'; send(code, true); setTimeout(() => send(code, false), 60); };
  let o, held = {}, pad = {}, main = false, stk = null, arah = null, clearT = null, lariL = false;
  let activePad = null, lastRumble = 0, lastRumblePow = 0, tLookX = 0, tLookY = 0;
  const akar = document.documentElement;
  const hold = (code, on) => { if (!!held[code] === on) return; held[code] = on; send(code, on); };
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
    if (!usedPad && akar.classList.contains('sentuh') && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(Math.max(10, Math.round(dur * (0.45 + 0.55 * pow)))); } catch (e) { }
    }
  }
  function tapVib(ms = 8) {
    if (typeof opt !== 'undefined' && (opt.shake === false || opt.soft)) return;
    if (akar.classList.contains('sentuh') && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(ms); } catch (e) { }
    }
  }
  /* mengenali alat dari cara pemain memakainya: jari memunculkan tombol layar, mouse atau papan tik menyembunyikannya */
  function init(cfg) {
    o = cfg; if (matchMedia('(pointer: coarse)').matches) mau(true); if (!akar.requestFullscreen) akar.classList.add('tanpafs');
    const tahu = e => { if (e.isTrusted) mau(e.pointerType !== 'mouse'); }; addEventListener('pointerdown', tahu, true); addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) tahu(e); }, true);
    addEventListener('blur', lepas);
    document.addEventListener('visibilitychange', () => { if (document.hidden) lepas(); });
    addEventListener('gamepaddisconnected', () => { activePad = null; lepas(); });
    document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) lepas(); });
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && alat === 'sentuh' && main) o.jeda(); });
  }
  function mau(v) {
    if (v) alat = 'sentuh'; else if (alat === 'sentuh') alat = 'kb'; if (akar.classList.contains('sentuh') === v) return;
    akar.classList.toggle('sentuh', v); if (v) touch(); else lepas(); if (o.ubah) o.ubah();
  }
  function lepas() {
    arah = null; lariL = false; tLookX = 0; tLookY = 0;
    if (clearT) clearT();
    for (const c in held) hold(c, false);
    for (const i in pad) {
      if (i !== 'mv' && pad[i] && o && o.pad && o.pad[i]) send(o.pad[i], false);
      pad[i] = false;
    }
    if (stk) { stk.className = ''; stk.style.cssText = ''; stk.lastChild.style.transform = ''; }
    document.querySelectorAll('#tc button.tk').forEach(b => b.classList.remove('tk'));
    try { if (activePad && activePad.vibrationActuator && typeof activePad.vibrationActuator.reset === 'function') activePad.vibrationActuator.reset().catch(() => { }); } catch (e) { }
  }
  function tampil(v) { if (v === main) return; main = v; akar.classList.toggle('main', v); if (!v) lepas(); }
  function touch() {
    if (document.querySelector('#tc')) return; const css = document.createElement('style');
    css.textContent = `#tc{position:fixed;inset:0;display:none;z-index:5;touch-action:none}.sentuh.main #tc{display:block}
#tc *{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:#0000}
#tt2{position:absolute;pointer-events:none;top:env(safe-area-inset-top,0px);right:env(safe-area-inset-right,0px);bottom:env(safe-area-inset-bottom,0px);left:env(safe-area-inset-left,0px)}
#tc button{position:absolute;width:66px;height:66px;margin:0;padding:0;border:1px solid #fff6;border-radius:50%;background:#0008;color:#fffd;font:14px/1 sans-serif;text-align:center;pointer-events:auto;touch-action:none;transition:transform .07s ease-out,border-color .14s,background .12s,opacity .15s,box-shadow .14s}#tc button.kc{width:auto;min-width:50px;height:44px;padding:0 12px;border-radius:22px}#tc button.tk{background:#fff5;transform:scale(.92);box-shadow:0 0 12px #efe8d255}
#tc button[data-k=KeyE]{opacity:.55}.ada #tc button[data-k=KeyE]{opacity:1;border:3px solid #fff}
.kamera #tc button[data-k=KeyQ]{background:#efe8d238;border:2px solid #efe8d2}
.mengisi #tc button[data-k=Space]{opacity:.45}
.maut #tc button[data-k=Space]{background:#b82214cc;border:3px solid #ffe4d4;opacity:1}
#stk{position:absolute;left:calc(94px + env(safe-area-inset-left,0px));bottom:calc(30px + env(safe-area-inset-bottom,0px));width:128px;height:128px;margin-left:-64px;border:2px solid #fff5;border-radius:50%;background:#0005;pointer-events:none;color:#fffa;font:15px/20px sans-serif;text-align:center}
#stk i{position:absolute;width:20px;height:20px;font-style:normal}#stk i:nth-child(1){left:52px;top:5px}#stk i:nth-child(2){left:52px;bottom:5px}#stk i:nth-child(3){left:5px;top:52px}#stk i:nth-child(4){right:5px;top:52px}#stk b{position:absolute;left:35px;top:35px;width:54px;height:54px;border-radius:50%;background:#fff4;border:1px solid #fff8;font:12px/52px sans-serif}
#stk.lr{border-color:#fff}#stk.lr b{background:#fff8;color:#000}#stk.lr b:after{content:"lari"}
.sentuh button{touch-action:manipulation}.sentuh.tanpafs #bFull,.sentuh.tanpafs #bFull2{display:none}
@media (orientation:portrait){#stk{bottom:calc(168px + env(safe-area-inset-bottom,0px))}}`; document.head.append(css);
    const box = document.createElement('div'); box.id = 'tc'; box.innerHTML = '<div id="stk" aria-hidden="true"><i>▲</i><i>▼</i><i>◄</i><i>►</i><b></b></div><div id="tt2"></div>'; document.querySelector('#hud').after(box); stk = box.firstChild; const T = {}, BS = []; clearT = () => { for (const k in T) delete T[k]; for (const S of BS) for (const k in S) delete S[k]; };
    const geser = (s, t) => {
      if (main) {
        const dx = Math.max(-90, Math.min(90, t.clientX - s.a)) * 2.7;
        const dy = Math.max(-90, Math.min(90, t.clientY - s.b)) * 2.7;
        o.look(dx * .68, dy * .68);
        tLookX += dx * .32; tLookY += dy * .32;
      }
      s.a = t.clientX; s.b = t.clientY;
    };
    /* tombol: jari yang menekan juga boleh digeser untuk menoleh */
    o.buttons.forEach(([t, code, pos, keep]) => { const b = document.createElement('button'), S = {}; BS.push(S); b.textContent = t; b.type = 'button'; b.tabIndex = -1; b.dataset.k = code; if (/^(KeyJ|Escape)$/.test(code)) b.className = 'kc'; b.style.cssText = pos; b.setAttribute('aria-label', code === 'Escape' ? 'Jeda' : t);
      b.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); alat = 'sentuh'; for (const q of e.changedTouches) S[q.identifier] = { a: q.clientX, b: q.clientY }; b.classList.add('tk'); tapVib(8); keep ? hold(code, true) : tap(code); }, { passive: false });
      b.addEventListener('touchmove', e => { e.preventDefault(); e.stopPropagation(); for (const q of e.changedTouches) if (S[q.identifier]) geser(S[q.identifier], q); }, { passive: false });
      for (const k of ['touchend', 'touchcancel']) b.addEventListener(k, e => { e.stopPropagation(); for (const q of e.changedTouches) delete S[q.identifier]; if (e.targetTouches.length) return; b.classList.remove('tk'); if (keep) hold(code, false); }); box.lastChild.append(b); });
    box.addEventListener('touchstart', e => { e.preventDefault(); for (const t of e.changedTouches) { const mv = o.stick && t.clientX < innerWidth * .45 && t.clientY > innerHeight * .3 && !Object.values(T).some(s => s.mv), s = T[t.identifier] = { mv, x: t.clientX, y: t.clientY, a: t.clientX, b: t.clientY };
      if (mv) { const r = stk.getBoundingClientRect(), cx = r.left + 64, cy = r.top + 64; if (Math.hypot(s.x - cx, s.y - cy) < 64) { s.x = cx; s.y = cy; } else { s.x = Math.max(64, s.x); s.y = Math.min(innerHeight - 64, s.y); stk.style.cssText = `left:${s.x}px;top:${s.y - 64}px;bottom:auto`; } gerak(s, t); } } }, { passive: false });
    const gerak = (s, t) => {
      const x = (t.clientX - s.x) / 46, y = (t.clientY - s.y) / 46, h = Math.hypot(x, y), k = h > 1 ? 1 / h : 1, m = Math.min(1, h);
      if (!main) return;
      stk.lastChild.style.transform = h ? `translate(${(x * k * 40).toFixed(1)}px,${(y * k * 40).toFixed(1)}px)` : '';
      const lr = h > (lariL ? 1.18 : 1.35);
      if (lr !== lariL) { lariL = lr; stk.className = lr ? 'lr' : ''; if (lr) tapVib(10); }
      const [sx, sy] = radialCurve(x * k, y * k, 0.14);
      stick(sx, sy, lr);
    };
    box.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) { const s = T[t.identifier]; if (!s) continue; if (s.mv) gerak(s, t); else geser(s, t); } }, { passive: false });
    const end = e => { for (const t of e.changedTouches) { const s = T[t.identifier]; delete T[t.identifier]; if (s && s.mv) { lariL = false; stick(0, 0, false); stk.className = ''; stk.style.cssText = ''; stk.lastChild.style.transform = ''; } } }; box.addEventListener('touchend', end); box.addEventListener('touchcancel', end);
    for (const id of o.close) document.querySelector(id[0]).addEventListener('click', () => { if (alat === 'sentuh') tap(id[1]); });
  }
  /* di HP: layar penuh lalu kunci mendatar; peramban yang tidak mendukung tetap jalan biasa */
  function masuk() { const d = document; if (d.fullscreenElement || !akar.requestFullscreen) return; try { akar.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => { }); } catch (e) { } }
  function stick(x, y, lari = null) {
    const l = Math.hypot(x, y);
    arah = l > 0.01 ? [x, -y] : null;
    hold('KeyW', y < -.18); hold('KeyS', y > .18); hold('KeyA', x < -.18); hold('KeyD', x > .18);
    hold('ShiftLeft', lari !== null ? lari : l > 1.35);
  }
  function poll(dt) {
    if (main && (tLookX || tLookY)) {
      const k = 1 - Math.exp(-Math.min(.05, dt) * 28);
      const mx = Math.abs(tLookX) < 0.04 ? tLookX : tLookX * k;
      const my = Math.abs(tLookY) < 0.04 ? tLookY : tLookY * k;
      tLookX -= mx; tLookY -= my;
      if (mx || my) o.look(mx, my);
    } else if (!main) {
      tLookX = 0; tLookY = 0;
      if (arah || held.KeyW || held.KeyA || held.KeyS || held.KeyD || held.ShiftLeft) lepas();
    }
    if (!navigator.getGamepads) return; let g = null; try { for (const p of navigator.getGamepads()) if (p && p.connected && p.axes.length > 3) { g = p; break; } } catch (e) { return; }
    activePad = g;
    if (!g) { if (pad.mv) { stick(0, 0, false); pad.mv = false; } return; }
    if (g.buttons.some(b => b && b.pressed) || Math.hypot(g.axes[0] || 0, g.axes[1] || 0) > .3 || Math.hypot(g.axes[2] || 0, g.axes[3] || 0) > .3) alat = 'pad';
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
  function full() { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => { }); }
  return { init, poll, full, mau, masuk, tampil, lepas, rumble, get arah() { return arah; } };
})();
