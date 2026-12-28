'use strict';
/* Kendali tambahan: layar sentuh, gamepad, WakeLock layar tetap menyala, dan layar penuh.
   Semua diteruskan sebagai tombol biasa supaya masukan desktop tetap konsisten. */
const Kendali = (() => {
  const send = (code, down) => document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
  const tap = code => { send(code, true); setTimeout(() => send(code, false), 60); };
  let o, held = {}, pad = {}, kunci = null, jagaAktif = false, arah = null, ulang = 0, lariL = false;
  let lepasFn = () => { }, activePad = null, lastRumble = 0, lastRumblePow = 0, tLookX = 0, tLookY = 0;
  const hold = (code, on) => { if (!!held[code] === on) return; held[code] = on; send(code, on); };
  const hp = () => document.body.classList.contains('hp');
  function mode(on) {
    if (on) touch();
    if (hp() !== on) { document.body.classList.toggle('hp', on); if (!on) lepas(); }
  }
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

  /* WakeLock: jaga layar HP tidak mati saat diam bersembunyi di lemari, dan lepas saat jeda/menu/tersembunyi */
  async function kunciLayar() {
    if (!jagaAktif || document.hidden || kunci || !navigator.wakeLock) return;
    try {
      kunci = await navigator.wakeLock.request('screen');
      kunci.addEventListener('release', () => { kunci = null; });
    } catch (e) { kunci = null; }
  }
  function terang() {
    jagaAktif = true;
    if (hp()) kunciLayar();
  }
  function gelap() {
    jagaAktif = false;
    if (kunci) { const k = kunci; kunci = null; try { k.release().catch(() => { }); } catch (e) { } }
  }

  function init(cfg) {
    o = cfg;
    mode(matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && !matchMedia('(any-hover: hover)').matches));
    addEventListener('touchstart', () => mode(true), { capture: true, passive: true });
    addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') mode(false); }, true);
    addEventListener('keydown', e => { if (e.isTrusted && !/INPUT|SELECT/.test(e.target.tagName)) mode(false); }, true);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { lepas(); if (kunci) { const k = kunci; kunci = null; try { k.release().catch(() => { }); } catch (e) { } } }
      else if (jagaAktif && hp()) kunciLayar();
    });
    addEventListener('blur', lepas);
    addEventListener('gamepaddisconnected', () => { activePad = null; lepas(); });
    document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) lepas(); });
    if (!document.documentElement.requestFullscreen) {
      const bf = document.querySelector('#bFull'); if (bf) bf.hidden = true;
    }
    for (const id of o.mulai) {
      const el = document.querySelector(id);
      if (el) el.addEventListener('click', () => { if (hp() && !document.fullscreenElement) full(); });
    }
  }

  function touch() {
    if (document.querySelector('#tc')) return;
    const css = document.createElement('style');
    css.textContent =
      '#tc{position:fixed;inset:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);pointer-events:none;display:none;z-index:5}' +
      'body.hp.main #hud.show~#tc{display:block}' +
      '#tc button{position:absolute;width:64px;height:64px;margin:0;padding:0;border:1px solid #d9cfb877;border-radius:50%;background:#0807059e;color:#efe4c8;font:500 13.5px/1.1 "Palatino Linotype",Georgia,serif;text-align:center;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;transition:transform .07s ease-out,background .1s,border-color .14s,box-shadow .14s}' +
      '#cv{touch-action:none}#tc button.tekan{background:#d9cfb866;border-color:#efe4c8;transform:scale(.92);box-shadow:0 0 12px #efe4c844}' +
      'body.hp #hud:has(#pr .e)~#tc [aria-label=Aksi],body.hp #hud:has(#pr .n)~#tc [aria-label=Napas]{border:2px solid #f0c070;color:#ffdf9a;box-shadow:0 0 14px #f0c07044}' +
      'body.hp #pr{pointer-events:auto;touch-action:none}' +
      '#stk{position:fixed;left:calc(88px + env(safe-area-inset-left,0px));top:calc(100% - 92px - env(safe-area-inset-bottom,0px));width:120px;height:120px;margin:-60px;border:1.5px solid #d9cfb855;border-radius:50%;background:radial-gradient(#08070555,#08070599);display:none;transition:border-color .15s,opacity .2s;opacity:.82}' +
      'body.stik #stk{display:block}#stk.pakai{opacity:1}' +
      '#stk b{position:absolute;width:0;height:0;border:7px solid #0000;opacity:.55}' +
      '#stk b:nth-child(1){left:calc(50% - 7px);top:4%;border-bottom:10px solid #d9cfb8}' +
      '#stk b:nth-child(2){left:calc(50% - 7px);bottom:4%;border-top:10px solid #d9cfb8}' +
      '#stk b:nth-child(3){top:calc(50% - 7px);left:4%;border-right:10px solid #d9cfb8}' +
      '#stk b:nth-child(4){top:calc(50% - 7px);right:4%;border-left:10px solid #d9cfb8}' +
      '#stk i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px;border-radius:50%;background:#d9cfb855;border:1px solid #efe4c8aa}' +
      '#stk.lari{border-color:#e0573f;box-shadow:0 0 16px #e0573f44}#stk.lari i{background:#e0573fbb;border-color:#ffd0c2}' +
      '@media(orientation:portrait){#stk{left:calc(78px + env(safe-area-inset-left,0px));top:calc(100% - 102px - env(safe-area-inset-bottom,0px))}}';
    document.head.append(css);
    const box = document.createElement('div'); box.id = 'tc';
    box.innerHTML = '<div id="stk"><b></b><b></b><b></b><b></b><i></i></div>';
    document.querySelector('#hud').after(box);
    const stk = box.firstChild, knob = stk.lastChild;
    o.buttons.forEach(([t, code, pos, keep]) => {
      const b = document.createElement('button');
      b.textContent = t; b.style.cssText = pos; b.setAttribute('aria-label', t);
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
    /* ketuk teks petunjuk aksi (#pr) langsung menjalankan Aksi/Napas */
    const pr = document.querySelector('#pr');
    if (pr) {
      let prCode = null;
      pr.addEventListener('touchstart', e => {
        if (!pr.textContent.trim()) return;
        e.preventDefault(); prCode = pr.querySelector('.n') ? 'Space' : 'KeyE'; hold(prCode, true);
      }, { passive: false });
      for (const k of ['touchend', 'touchcancel']) pr.addEventListener(k, () => { if (prCode) { hold(prCode, false); prCode = null; } });
    }
    const cv = document.querySelector('#cv'), T = {};
    cv.addEventListener('touchstart', e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const hasMv = Object.values(T).some(q => q.mv);
        const mv = o.stick && !hasMv && t.clientX < innerWidth * .44 && t.clientY > innerHeight * .22;
        T[t.identifier] = { mv, x: t.clientX, y: t.clientY, a: t.clientX, b: t.clientY };
        if (mv) { stk.style.left = t.clientX + 'px'; stk.style.top = t.clientY + 'px'; stk.classList.add('pakai'); }
      }
    }, { passive: false });
    cv.addEventListener('touchmove', e => {
      e.preventDefault();
      const sensK = Math.max(1.8, Math.min(3.0, 1180 / Math.min(innerWidth, innerHeight)));
      for (const t of e.changedTouches) {
        const s = T[t.identifier]; if (!s) continue;
        if (s.mv) geser((t.clientX - s.x) / 48, (t.clientY - s.y) / 48);
        else {
          const dx = Math.max(-90, Math.min(90, t.clientX - s.a)) * sensK;
          const dy = Math.max(-90, Math.min(90, t.clientY - s.b)) * sensK;
          o.look(dx * .68, dy * .68);
          tLookX += dx * .32; tLookY += dy * .32;
        }
        s.a = t.clientX; s.b = t.clientY;
      }
    }, { passive: false });
    const end = e => {
      for (const t of e.changedTouches) {
        if (T[t.identifier] && T[t.identifier].mv) { geser(0, 0); stk.style.cssText = ''; stk.classList.remove('pakai'); }
        delete T[t.identifier];
      }
    };
    cv.addEventListener('touchend', end); cv.addEventListener('touchcancel', end);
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
      geser(0, 0); stk.style.cssText = ''; stk.classList.remove('pakai', 'lari');
      for (const k in held) hold(k, false);
      box.querySelectorAll('button.tekan').forEach(b => b.classList.remove('tekan'));
    };
    for (const id of o.close) {
      const el = document.querySelector(id[0]);
      if (el) el.addEventListener('click', () => tap(id[1]));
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
    arah = l > 0.01 ? { x: x / Math.max(1, l), y: y / Math.max(1, l) } : null;
    hold('KeyW', y < -.18); hold('KeyS', y > .18); hold('KeyA', x < -.18); hold('KeyD', x > .18);
    hold('ShiftLeft', lari !== null ? lari : l > 1.35);
  }
  function poll(dt) {
    const aktif = o.main();
    document.body.classList.toggle('stik', !!o.stick);
    document.body.classList.toggle('main', aktif);
    if (!aktif && (arah || held.KeyW || held.KeyA || held.KeyS || held.KeyD || held.KeyE || held.Space || held.ShiftLeft)) lepas();
    if (aktif && (tLookX || tLookY)) {
      const k = 1 - Math.exp(-Math.min(.05, dt) * 28);
      const mx = Math.abs(tLookX) < 0.04 ? tLookX : tLookX * k;
      const my = Math.abs(tLookY) < 0.04 ? tLookY : tLookY * k;
      tLookX -= mx; tLookY -= my;
      if (mx || my) o.look(mx, my);
    } else if (!aktif) { tLookX = 0; tLookY = 0; }
    if (arah && aktif) {
      if (!o.stick) stick(0, 0, false);
      else if ((ulang -= dt) < 0) { ulang = .2; for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft']) if (held[k]) send(k, true); }
    }
    if (!navigator.getGamepads) return;
    let g = null;
    try { for (const p of navigator.getGamepads()) if (p && p.connected && p.axes.length > 3) { g = p; break; } } catch (e) { return; }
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
    for (const i in o.pad) {
      const d = !!(g.buttons[i] && g.buttons[i].pressed);
      if (d !== !!pad[i]) { pad[i] = d; send(o.pad[i], d); }
    }
  }
  function full() {
    const d = document;
    if (d.fullscreenElement) d.exitFullscreen().catch(() => { });
    else if (d.documentElement.requestFullscreen) {
      d.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => {
        if (hp() && screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape');
      }).catch(() => { });
    }
  }
  return { init, poll, full, hp, lepas, terang, gelap, rumble, get arah() { return arah; } };
})();
