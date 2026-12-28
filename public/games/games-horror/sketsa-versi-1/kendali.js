'use strict';
/* Kendali tambahan: layar sentuh, gamepad, dan layar penuh. Semua diteruskan sebagai tombol biasa, jadi permainan
   di desktop tidak berubah. Alatnya dikenali dari masukan yang benar-benar dipakai:
   jari memunculkan tombol layar; mouse atau papan ketik menyembunyikannya lagi. */
const Kendali = (() => {
  const send = (code, down) => document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
  let tapTimers = [];
  const tap = code => {
    send(code, true);
    const id = setTimeout(() => { tapTimers = tapTimers.filter(x => x !== id); send(code, false); }, 60);
    tapTimers.push(id);
  };
  let o, held = {}, pad = {}, alat = 'mouse', box = null, dasar = null, kenop = null, lariL = false, stik = null, tb = {}, tampilS = '', T = {}, clearBtns = [];
  const an = { x: 0, y: 0 };
  const hold = (code, on) => { if (!!held[code] === on) return; held[code] = on; send(code, on); };
  const pilihan = () => { try { return opt.tombol || 'auto'; } catch (e) { return 'auto'; } };
  const sentuh = () => pilihan() === 'on' || pilihan() !== 'off' && alat === 'sentuh';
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
  function ganti(j) { if (j !== alat) { alat = j; if (j === 'mouse') lepas(); } segar(); }
  function segar() {
    const s = sentuh(); if (s && !box) rakit();
    if (document.body.classList.contains('sentuh') !== s) document.body.classList.toggle('sentuh', s);
    if (box) box.classList.toggle('kidal', !!(typeof opt !== 'undefined' && opt.kidal));
  }
  function init(cfg) {
    o = cfg;
    const kasar = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && !matchMedia('(any-hover: hover)').matches;
    alat = kasar ? 'sentuh' : 'mouse'; segar();
    addEventListener('pointerdown', e => ganti(e.pointerType === 'mouse' ? 'mouse' : 'sentuh'), true);
    addEventListener('pointermove', e => { if (alat === 'sentuh' && e.pointerType === 'mouse' && Math.abs(e.movementX) + Math.abs(e.movementY) > 3) ganti('mouse'); }, true);
    addEventListener('keydown', e => { if (alat === 'sentuh' && e.isTrusted) ganti('mouse'); }, true);
    addEventListener('gamepaddisconnected', lepas);
    addEventListener('blur', lepas);
    document.addEventListener('visibilitychange', () => { if (document.hidden) lepas(); });
    for (const id of o.close || []) {
      const el = document.querySelector(id[0]); if (!el) continue;
      let sx = 0, sy = 0, pindah = false;
      el.addEventListener('touchstart', e => { const t = e.touches[0]; if (t) { sx = t.clientX; sy = t.clientY; pindah = false; } }, { passive: true });
      el.addEventListener('touchmove', e => { const t = e.touches[0]; if (t && Math.hypot(t.clientX - sx, t.clientY - sy) > 12) pindah = true; }, { passive: true });
      el.addEventListener('click', e => { if (sentuh() && !pindah && !e.target.closest('button,input,select,a')) tap(id[1]); pindah = false; });
    }
  }
  const CSS = `#tc{position:fixed;inset:0;pointer-events:none;display:none;z-index:5;--u:clamp(54px,15vmin,74px);--l:calc(16px + env(safe-area-inset-left,0px));--r:calc(16px + env(safe-area-inset-right,0px));--b:calc(16px + env(safe-area-inset-bottom,0px))}
.sentuh #hud.on~#tc{display:block}#cv{touch-action:none}.sentuh{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior:none}
#tc button{position:absolute;width:var(--u);height:var(--u);margin:0;padding:2px;border:1px solid #e2dabf88;border-radius:50%;background:#0b0b0da8;color:#e2dabf;font:400 12.5px/1.1 Georgia,serif;letter-spacing:-.2px;text-align:center;pointer-events:auto;touch-action:none;transition:opacity .18s,background .15s}
#tc button.tekan{background:#e2dabfd9;color:#231f1a}#tc button.aktif{border-color:#e2dabf;box-shadow:0 0 0 2px #e2dabf55 inset}#tc button.mati{opacity:.34}#tc button.hilang{display:none}
#tc .kE{width:calc(var(--u)*1.4);height:calc(var(--u)*1.4);right:var(--r);bottom:var(--b);font-size:15.5px}
#tc .kSpace,#tc .kKeyC{right:calc(var(--r) + var(--u)*1.4 + 12px);bottom:var(--b)}
#tc .kSpace{width:calc(var(--u)*1.28);height:calc(var(--u)*1.28);font-size:14.5px}
#tc .kKeyF{right:calc(var(--r) + var(--u)*.2);bottom:calc(var(--b) + var(--u)*1.4 + 12px)}
#tc .kKeyJ,#tc .kKeyP{width:calc(var(--u)*1.02);height:calc(var(--u)*.62);border-radius:9px;min-height:38px;top:calc(var(--atas,74px) + env(safe-area-inset-top,0px))}
@media (orientation:portrait){#tc{--atas:114px}}
#tc .kKeyJ{left:var(--l)}#tc .kKeyP{left:calc(var(--l) + var(--u)*1.02 + 10px)}
#stk{--d:clamp(116px,36vmin,172px);position:absolute;width:var(--d);height:var(--d);left:var(--l);bottom:var(--b);border:1px solid #e2dabf66;border-radius:50%;background:radial-gradient(#0b0b0d66,#0b0b0d99);opacity:.82;transition:opacity .22s}#stk.pakai{opacity:1}
#stk:after{content:"lari";position:absolute;inset:-14px;border:1px dashed #e2dabf33;border-radius:50%;font:12px Georgia,serif;text-align:center;line-height:0;color:#e2dabf88}#stk.lari:after{border:2px solid #e2dabf;color:#e2dabf}
#stk i{position:absolute;width:0;height:0;border:8px solid #0000;opacity:.75}#stk i:nth-child(1){left:calc(50% - 8px);top:4%;border-bottom:12px solid #e2dabf}#stk i:nth-child(2){left:calc(50% - 8px);bottom:4%;border-top:12px solid #e2dabf}#stk i:nth-child(3){top:calc(50% - 8px);left:4%;border-right:12px solid #e2dabf}#stk i:nth-child(4){top:calc(50% - 8px);right:4%;border-left:12px solid #e2dabf}
#stk b{position:absolute;left:50%;top:50%;width:38%;height:38%;margin:-19%;border-radius:50%;background:#e2dabf55;border:1px solid #e2dabfaa}
#tc.kidal #stk{left:auto;right:var(--l)}#tc.kidal .kE{right:auto;left:var(--r)}#tc.kidal .kSpace,#tc.kidal .kKeyC{right:auto;left:calc(var(--r) + var(--u)*1.4 + 12px)}#tc.kidal .kKeyF{right:auto;left:calc(var(--r) + var(--u)*.2)}
.sentuh #pr span{pointer-events:auto;touch-action:none;padding:9px 18px}.sentuh #pr b{display:none}`;
  function rakit() {
    const css = document.createElement('style'); css.textContent = CSS; document.head.append(css);
    box = document.createElement('div'); box.id = 'tc'; box.innerHTML = '<div id="stk"><i></i><i></i><i></i><i></i><b></b></div>';
    document.querySelector('#hud').after(box); dasar = box.firstChild; kenop = dasar.querySelector('b');
    const pegang = (el, code, keep) => {
      let jari = null;
      const mati = () => { if (jari === null) return; jari = null; el.classList.remove('tekan'); if (keep) hold(code, false); };
      clearBtns.push(mati);
      el.addEventListener('touchstart', e => { e.preventDefault(); if (jari !== null) return; jari = e.changedTouches[0].identifier; el.classList.add('tekan'); keep ? hold(code, true) : tap(code); }, { passive: false });
      for (const k of ['touchend', 'touchcancel']) el.addEventListener(k, e => { for (const t of e.changedTouches) if (t.identifier === jari) mati(); });
    };
    for (const [t, code, , keep] of o.buttons) {
      const b = document.createElement('button'); b.textContent = t;
      b.className = 'k' + (code === 'KeyE' ? 'E' : code); b.setAttribute('aria-label', t);
      pegang(b, code, keep); box.append(b); tb[code] = b;
    }
    const p = document.querySelector('#pr');
    pegang(p, 'KeyE', true);
    const cv = document.querySelector('#cv'); T = {};
    cv.addEventListener('touchstart', e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const r = dasar.getBoundingClientRect(), R = Math.max(24, r.width / 2), X = r.left + R, Y = r.top + R;
        const kiri = box.classList.contains('kidal') ? t.clientX > innerWidth * .56 : t.clientX < innerWidth * .44;
        const mv = o.stick && kiri && !stik;
        T[t.identifier] = { mv, a: t.clientX, b: t.clientY };
        if (!mv) continue;
        const dekat = Math.hypot(t.clientX - X, t.clientY - Y) < R * 1.35;
        stik = { id: t.identifier, x: dekat ? X : t.clientX, y: dekat ? Y : t.clientY, R };
        if (!dekat) dasar.style.transform = `translate(${t.clientX - X}px,${t.clientY - Y}px)`;
        dasar.classList.add('pakai'); gerak(t);
      }
    }, { passive: false });
    cv.addEventListener('touchmove', e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        const s = T[t.identifier]; if (!s) continue;
        if (s.mv) gerak(t);
        else { const k = 2.2 * (typeof opt !== 'undefined' && opt.sensT ? opt.sensT : 1), dx = Math.max(-90, Math.min(90, t.clientX - s.a)), dy = Math.max(-90, Math.min(90, t.clientY - s.b)); o.look(dx * k, dy * k); }
        s.a = t.clientX; s.b = t.clientY;
      }
    }, { passive: false });
    const end = e => {
      for (const t of e.changedTouches) {
        if (stik && stik.id === t.identifier) lepasStik();
        delete T[t.identifier];
      }
    };
    cv.addEventListener('touchend', end); cv.addEventListener('touchcancel', end);
  }
  function gerak(t) {
    if (!stik) return;
    const x = (t.clientX - stik.x) / stik.R, y = (t.clientY - stik.y) / stik.R, l = Math.hypot(x, y), k = l > 1 ? 1 / l : 1;
    kenop.style.transform = `translate(${x * k * stik.R * .72}px,${y * k * stik.R * .72}px)`;
    const lr = l > (lariL ? 1.05 : 1.22);
    if (lr !== lariL) { lariL = lr; dasar.classList.toggle('lari', lr); if (lr) getar(10); }
    stick(x, y, .18, lr);
  }
  function lepasStik() {
    stik = null; lariL = false;
    if (dasar) { dasar.style.transform = kenop.style.transform = ''; dasar.classList.remove('pakai', 'lari'); }
    stick(0, 0);
  }
  /* lepaskan semua masukan sentuh & tombol tertahan saat jeda, membaca, atau pindah tab */
  function lepas() {
    for (const id of tapTimers) clearTimeout(id);
    tapTimers = [];
    for (const f of clearBtns) f();
    lepasStik(); T = {}; pad = {};
    for (const k in held) if (held[k]) hold(k, false);
    for (const k in tb) tb[k].classList.remove('tekan');
    an.x = an.y = 0;
    hentiGetarPad();
  }
  /* tombol arah untuk logika permainan, arah halus untuk langkahnya */
  function stick(x, y, z = .14, lari = null) {
    const l = Math.hypot(x, y), on = l > z;
    an.x = on ? x / Math.max(1, l) : 0; an.y = on ? y / Math.max(1, l) : 0;
    const q = l * .38;
    hold('KeyW', on && y < -q); hold('KeyS', on && y > q); hold('KeyA', on && x < -q); hold('KeyD', on && x > q);
    if (lari !== null) hold('ShiftLeft', lari); else if (!on) hold('ShiftLeft', false);
  }
  /* tombol yang tidak berguna saat ini disembunyikan supaya layar kecil tetap lapang */
  function tampil(d, nyala = {}) {
    if (!box) return;
    const s = JSON.stringify([d, nyala]); if (s === tampilS) return; tampilS = s;
    for (const k in tb) {
      const v = d[k]; tb[k].classList.toggle('hilang', v === false);
      tb[k].classList.toggle('aktif', !!nyala[k]);
      if (k === 'KeyE') { tb[k].textContent = v || 'Pakai'; tb[k].classList.toggle('mati', !v); }
      else tb[k].textContent = typeof v === 'string' ? v : tb[k].getAttribute('aria-label');
    }
  }
  function poll(dt) {
    if (document.body.dataset.m !== 'play' && (stik || Object.keys(held).some(k => held[k]))) lepas();
    const g = cariPad(); if (!g) return;
    if (o.menu && o.menu(g, pad)) return;
    if (o.stick) {
      const [x, y] = kurvaStik(g.axes[0], g.axes[1], .14, false);
      if (x || y || pad.mv) { stick(x, y, .14, !!(g.buttons[10] && g.buttons[10].pressed || g.buttons[6] && g.buttons[6].pressed)); pad.mv = !!(x || y); }
    }
    const [lx, ly] = kurvaStik(g.axes[2], g.axes[3], .14, true);
    if (lx || ly) o.look(lx * 1320 * dt, ly * 820 * dt);
    for (const i in o.pad) { const d = !!(g.buttons[i] && g.buttons[i].pressed); if (d !== !!pad[i]) { pad[i] = d; send(o.pad[i], d); } }
  }
  const getar = (v, h) => {
    const iz = typeof opt === 'undefined' || (opt.getar !== false && opt.shake !== false);
    if (!iz) return;
    const lembut = typeof opt !== 'undefined' && !!opt.soft;
    try {
      if (sentuh() && navigator.vibrate && v) {
        const pat = lembut ? (Array.isArray(v) ? v.map((q, i) => i & 1 ? q : Math.min(24, (q * .45) | 0)) : Math.min(30, (v * .45) | 0)) : v;
        navigator.vibrate(pat);
      }
    } catch (e) { }
    if (lembut) return;
    const g = cariPad(); if (!g) return;
    let dur = 50, weak = .25, strong = .15;
    if (h && typeof h === 'object') { dur = h.dur || 60; weak = h.weak ?? .3; strong = h.strong ?? .2; }
    else if (Array.isArray(v)) { const mx = Math.max(...v.filter((_, i) => !(i & 1)), 24); dur = Math.min(320, v.reduce((a, b) => a + b, 0)); strong = Math.min(1, mx / 190); weak = Math.min(1, .22 + strong * .55); }
    else if (typeof v === 'number') { dur = Math.min(260, Math.max(20, v)); strong = Math.min(1, v / 180); weak = Math.min(1, .2 + strong * .5); }
    try {
      if (g.vibrationActuator && typeof g.vibrationActuator.playEffect === 'function') {
        g.vibrationActuator.playEffect('dual-rumble', { startDelay: 0, duration: dur, weakMagnitude: Math.min(1, Math.max(0, weak)), strongMagnitude: Math.min(1, Math.max(0, strong)) }).catch(() => { });
      } else if (g.hapticActuators && g.hapticActuators[0] && typeof g.hapticActuators[0].pulse === 'function') {
        g.hapticActuators[0].pulse(Math.min(1, Math.max(weak, strong)), dur).catch(() => { });
      }
    } catch (e) { }
  };
  function full() {
    const d = document;
    if (d.fullscreenElement) d.exitFullscreen().catch(() => { });
    else if (d.documentElement.requestFullscreen) {
      try { d.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => d.documentElement.requestFullscreen().catch(() => { })); }
      catch (e) { d.documentElement.requestFullscreen().catch(() => { }); }
    }
  }
  return { init, poll, full, tampil, getar, segar, lepas, an, get sentuh() { return sentuh(); }, get alat() { return alat; } };
})();
