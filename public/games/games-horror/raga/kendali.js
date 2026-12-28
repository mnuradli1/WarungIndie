'use strict';
/* Kendali tambahan: layar sentuh, gamepad, dan layar penuh. Semua diteruskan sebagai tombol biasa. */
const Kendali = (() => {
  const send = (code, down) => document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
  let tapTimers = [];
  const tap = code => {
    send(code, true);
    const id = setTimeout(() => { tapTimers = tapTimers.filter(x => x !== id); send(code, false); }, 60);
    tapTimers.push(id);
  };
  let o, held = {}, pad = {}, cara = 'kb', atur0 = '', arah = null, T = {}, clearBtns = [], padAda = false;
  /* nama tombol menurut alat yang sedang dipakai, supaya petunjuk di layar selalu benar */
  const NAMA = { kb: { E: 'E', Q: 'Q', J: 'J', Spasi: 'Spasi' }, tc: { E: 'Aksi', Q: 'Batal', J: 'Jurnal', Spasi: 'Merem' }, pad: { E: 'A', Q: 'B', J: 'Y', Spasi: 'X' } };
  const jurnal = () => cara === 'tc' ? '' : ' (' + NAMA[cara].J + ')', nama = k => NAMA[cara][k], ramah = t => cara === 'kb' ? t : t.replace(/\b(Spasi|E|Q|J)\b/g, k => NAMA[cara][k]);
  function pakai(c) { if (c === cara) return; cara = c; document.documentElement.classList.toggle('tc', c === 'tc'); document.documentElement.classList.toggle('gp', c === 'pad'); if (o && o.ganti) o.ganti(); }
  /* kurva stik analog konsol: zona mati radial 0.14 + percepatan kubik */
  function kurvaStik(ax, ay, dz = .14, kubik = true) {
    const x = ax || 0, y = ay || 0, m = Math.hypot(x, y);
    if (m <= dz) return [0, 0];
    const n = Math.min(1, (m - dz) / (1 - dz));
    const g = kubik ? (n * n * n * .82 + n * .18) : (n * (.72 + .28 * n));
    return [(x / m) * g, (y / m) * g];
  }
  function cariPad() {
    if (!navigator.getGamepads) return null;
    try { for (const p of navigator.getGamepads()) if (p && p.connected && p.axes.length > 3) return p; } catch (e) { }
    return null;
  }
  function hentiGetarPad() {
    const g = cariPad();
    if (g && g.vibrationActuator && typeof g.vibrationActuator.reset === 'function') {
      try { g.vibrationActuator.reset(); } catch (e) { }
    }
  }
  /* tombol sentuh mana yang tampak dan apa tulisannya: {KeyE: 'Tahan', ...} */
  function atur(m) {
    const k = JSON.stringify(m || 0); if (k === atur0 || !ada) return; atur0 = k; bisaJalan = !!(m && m.gerak); stk.style.display = bisaJalan ? '' : 'none'; if (!bisaJalan && arah) { stick(0, 0); pulang(); } let n = 0;
    for (const b of document.querySelectorAll('#tc button')) { const t = m && m[b.dataset.k]; b.style.display = t ? '' : 'none'; b.classList.toggle('r', b.dataset.k === 'KeyE' && !!(m && m.redup)); if (t) { b.textContent = t; b.setAttribute('aria-label', t); if (!/Escape|KeyJ/.test(b.dataset.k)) n++; } else if (held[b.dataset.k]) hold(b.dataset.k, false); }
    document.querySelector('#tc').classList.toggle('satu', n === 1 && !bisaJalan);
  }
  const hold = (code, on) => { if (!!held[code] === on) return; held[code] = on; send(code, on); };
  function init(cfg) {
    o = cfg;
    if (matchMedia('(pointer: coarse)').matches) touch();
    else addEventListener('touchstart', touch, { once: true, passive: true });
    addEventListener('gamepadconnected', () => { padAda = true; });
    addEventListener('gamepaddisconnected', () => { padAda = !!cariPad(); lepas(); });
    addEventListener('blur', lepas);
    document.addEventListener('visibilitychange', () => { if (document.hidden) lepas(); });
  }
  /* Layar sentuh. Semua ini hanya dibuat bila penunjuk utamanya jari, atau saat layar pertama kali disentuh. */
  let ada = false, stk, knob, bisaJalan = false;
  const CSS = `#tc{position:fixed;top:env(safe-area-inset-top,0px);right:env(safe-area-inset-right,0px);bottom:env(safe-area-inset-bottom,0px);left:env(safe-area-inset-left,0px);pointer-events:none;display:none;z-index:5}.tc #hud.on~#tc{display:block}
#tc button{position:absolute;width:64px;height:64px;margin:0;padding:0;border:1px solid #fff6;border-radius:50%;background:#0008;color:#fffd;font:600 13px sans-serif;text-align:center;pointer-events:auto;touch-action:none;transition:opacity .2s}#tc button.on{background:#d9a35b66;border-color:#d9a35b}#tc button.u{width:84px;height:84px;font-size:15px}#tc button.r{opacity:.35}
#tc.satu button:not([data-k=Escape]):not([data-k=KeyJ]){width:112px;height:112px;font-size:18px;right:24px!important;bottom:28px!important}
#cv,#cvgl,#tc,#hud{touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#stk{position:absolute;width:140px;height:140px;margin:-70px 0 0 -70px;border:1px solid #fff5;border-radius:50%;background:#0006;transition:opacity .2s,border-color .2s;opacity:.75}#stk.on{opacity:1}#stk.lari{border-color:#d9a35b}
#stk i{position:absolute;left:50%;top:50%;width:0;height:0;margin:-9px;border:9px solid #0000;border-bottom:13px solid #fffb}#stk i:nth-child(1){transform:translateY(-55px)}#stk i:nth-child(2){transform:translateX(52px) rotate(90deg)}#stk i:nth-child(3){transform:translateY(49px) rotate(180deg)}#stk i:nth-child(4){transform:translateX(-52px) rotate(-90deg)}
#stk b{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px;border-radius:50%;background:#fff3;border:1px solid #fff8}#stk.lari b{background:#d9a35b77}`;
  const pulang = () => { if (!stk) return; stk.style.left = '94px'; stk.style.top = 'calc(100% - 96px)'; knob.style.transform = ''; stk.className = ''; };
  /* satu jari menahan satu tombol; lepas di mana pun tetap terhitung lepas */
  function tekan(el, mulai, lepasBtn) {
    let jari = null;
    const mati = () => { if (jari === null) return; jari = null; el.classList.remove('on'); lepasBtn(); };
    clearBtns.push(mati);
    el.addEventListener('touchstart', e => { e.preventDefault(); if (jari !== null) return; jari = e.changedTouches[0].identifier; el.classList.add('on'); mulai(); }, { passive: false });
    for (const k of ['touchend', 'touchcancel']) el.addEventListener(k, e => { for (const t of e.changedTouches) if (t.identifier === jari) mati(); });
  }
  function lepas() {
    for (const id of tapTimers) clearTimeout(id);
    tapTimers = [];
    for (const f of clearBtns) f();
    for (const k in T) delete T[k];
    for (const code in held) if (held[code]) { held[code] = false; send(code, false); }
    arah = null; pad = {};
    hentiGetarPad();
    if (ada) { pulang(); document.querySelectorAll('#tc button.on, #pr.on').forEach(b => b.classList.remove('on')); }
  }
  function touch() {
    if (ada) return; ada = true; pakai('tc'); atur0 = '';
    addEventListener('touchstart', () => pakai('tc'), { passive: true }); addEventListener('keydown', e => { if (e.isTrusted) pakai('kb'); }); addEventListener('pointermove', e => { if (e.isTrusted && e.pointerType === 'mouse') pakai('kb'); }); addEventListener('gesturestart', e => e.preventDefault());
    const css = document.createElement('style'); css.textContent = CSS; document.head.append(css);
    const box = document.createElement('div'); box.id = 'tc'; box.innerHTML = '<div id="stk"><i></i><i></i><i></i><i></i><b></b></div>'; document.querySelector('#hud').after(box); stk = box.firstChild; knob = stk.lastChild; pulang();
    o.buttons.forEach(([t, code, pos, keep, utama]) => { const b = document.createElement('button'); b.textContent = t; b.dataset.k = code; b.style.cssText = pos; if (utama) b.className = 'u'; b.setAttribute('aria-label', t); tekan(b, () => keep ? hold(code, true) : tap(code), () => keep && hold(code, false)); box.append(b); });
    const pr = document.querySelector('#pr'); tekan(pr, () => hold('KeyE', true), () => hold('KeyE', false));
    const cv = document.querySelector('#cv'), geser = (s, x, y) => { let a = x - s.x, b = y - s.y; const l = Math.hypot(a, b), m = Math.min(1, 46 / (l || 1)); stick(a / 46, b / 46); knob.style.transform = `translate(${a * m}px,${b * m}px)`; stk.className = l > 66 ? 'on lari' : 'on'; };
    cv.addEventListener('touchstart', e => {
      e.preventDefault(); for (const t of e.changedTouches) {
        const jalan = bisaJalan && t.clientX < innerWidth * .42 && t.clientY > innerHeight * .3 && !Object.values(T).some(q => q.mv), s = T[t.identifier] = { mv: jalan, x: t.clientX, y: t.clientY, a: t.clientX, b: t.clientY, t: performance.now(), g: 0 }; if (!jalan) continue;
        /* menekan panah langsung berjalan; menyentuh tempat lain memindahkan bulatannya ke jari */
        const r = box.getBoundingClientRect(), q = stk.getBoundingClientRect(), cx = q.x + q.width / 2, cy = q.y + q.height / 2; if (Math.hypot(t.clientX - cx, t.clientY - cy) < 84) { s.x = cx; s.y = cy; } else { stk.style.left = t.clientX - r.x + 'px'; stk.style.top = t.clientY - r.y + 'px'; } geser(s, t.clientX, t.clientY);
      }
    }, { passive: false });
    cv.addEventListener('touchmove', e => { e.preventDefault(); const k = Math.max(1.7, Math.min(3.3, 1250 / Math.min(innerWidth, innerHeight))); for (const t of e.changedTouches) { const s = T[t.identifier]; if (!s) continue; const dx = Math.max(-90, Math.min(90, t.clientX - s.a)), dy = Math.max(-90, Math.min(90, t.clientY - s.b)); s.g += Math.abs(dx) + Math.abs(dy); if (s.mv) geser(s, t.clientX, t.clientY); else o.look(dx * k, dy * k); s.a = t.clientX; s.b = t.clientY; } }, { passive: false });
    const end = e => { for (const t of e.changedTouches) { const s = T[t.identifier]; if (!s) continue; delete T[t.identifier]; if (s.mv) { stick(0, 0); pulang(); } else if (e.type === 'touchend' && s.g < 9 && performance.now() - s.t < 260 && o.ketuk) o.ketuk(); } }; cv.addEventListener('touchend', end); cv.addEventListener('touchcancel', end);
    for (const id of o.close) document.querySelector(id[0]).addEventListener('click', () => tap(id[1]));
  }
  /* arah halus dari tongkat (0..1), ditambah tombol WASD biasa untuk adegan yang membacanya */
  function stick(x, y) { const l = Math.hypot(x, y); arah = l > .14 ? { x: x / Math.max(1, l), y: y / Math.max(1, l) } : null; hold('KeyW', y < -.35); hold('KeyS', y > .35); hold('KeyA', x < -.35); hold('KeyD', x > .35); hold('ShiftLeft', l > 1.43); }
  /* saat bermain di HP: layar penuh mendatar bila diizinkan (wakeLock dikelola terpusat oleh shell.js) */
  function mulai() { if (cara !== 'tc') return; const d = document, el = d.documentElement; if (d.fullscreenElement || !el.requestFullscreen) return; el.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => { }); }
  function selesai() { lepas(); }
  /* getar haptik ganda: motor Dual-Rumble gamepad + navigator.vibrate HP; patuh opt.shake & !opt.soft */
  function getar(p, h) {
    const iz = typeof opt === 'undefined' || (opt.getar !== false && opt.shake !== false);
    if (!iz) return;
    const lembut = typeof opt !== 'undefined' && !!opt.soft;
    if (cara === 'tc' && navigator.vibrate && p) {
      try {
        const pat = lembut ? (Array.isArray(p) ? p.map((v, i) => i & 1 ? v : Math.min(28, (v * .45) | 0)) : Math.min(35, (p * .45) | 0)) : p;
        navigator.vibrate(pat);
      } catch (e) { }
    }
    if (lembut) return;
    const g = cariPad();
    if (!g) return;
    let dur = 50, weak = .25, strong = .15;
    if (h && typeof h === 'object') {
      dur = h.dur || 60; weak = h.weak ?? .3; strong = h.strong ?? .2;
    } else if (Array.isArray(p)) {
      const mx = Math.max(...p.filter((_, i) => !(i & 1)), 25);
      dur = Math.min(320, p.reduce((a, b) => a + b, 0));
      strong = Math.min(1, mx / 180); weak = Math.min(1, .22 + strong * .55);
    } else if (typeof p === 'number') {
      dur = Math.min(280, Math.max(22, p));
      strong = Math.min(1, p / 170); weak = Math.min(1, .18 + strong * .5);
    }
    try {
      if (g.vibrationActuator && typeof g.vibrationActuator.playEffect === 'function') {
        g.vibrationActuator.playEffect('dual-rumble', { startDelay: 0, duration: dur, weakMagnitude: Math.min(1, Math.max(0, weak)), strongMagnitude: Math.min(1, Math.max(0, strong)) }).catch(() => { });
      } else if (g.hapticActuators && g.hapticActuators[0] && typeof g.hapticActuators[0].pulse === 'function') {
        g.hapticActuators[0].pulse(Math.min(1, Math.max(weak, strong)), dur).catch(() => { });
      }
    } catch (e) { }
  }
  function poll(dt) {
    const g = cariPad(); if (!g) return; padAda = true; if (o.menu && o.menu(g, pad)) return;
    if (o.stick) {
      const [x, y] = kurvaStik(g.axes[0], g.axes[1], .14, false);
      if (x || y || pad.mv) {
        if (x || y) pakai('pad');
        stick(x, y);
        hold('ShiftLeft', !!(g.buttons[10] && g.buttons[10].pressed || g.buttons[6] && g.buttons[6].pressed));
        pad.mv = !!(x || y);
      }
    }
    const [lx, ly] = kurvaStik(g.axes[2], g.axes[3], .14, true);
    if (lx || ly) { pakai('pad'); o.look(lx * 1320 * dt, ly * 820 * dt); }
    for (const i in o.pad) { const d = !!(g.buttons[i] && g.buttons[i].pressed); if (d !== !!pad[i]) { pakai('pad'); pad[i] = d; send(o.pad[i], d); } }
  }
  function full() { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => { }); }
  return { init, poll, full, atur, lepas, nama, ramah, jurnal, mulai, selesai, getar, get arah() { return arah; }, get bisaGetar() { return (ada && !!navigator.vibrate) || padAda || !!cariPad(); }, get cara() { return cara; }, get sentuh() { return ada; } };
})();
