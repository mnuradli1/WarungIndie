'use strict';
/* Kontrol layar sentuh, gamepad konsol (kurva analog radial & dual-rumble), dan higienitas masukan.
   Lapisan sentuh hanya aktif bila gim dibuka dengan jari: di komputer atau saat memakai gamepad, tombol layar otomatis bersembunyi.
   GAME.tombol: [[kode, nama, letak], ...]; GAME.ganti: [[pola, pengganti], ...] untuk petunjuk yang menyebut tombol keyboard.
   H.tampil() boleh mengembalikan { KodeTombol: false | 'nama baru' }, atau null untuk menyembunyikan semua kecuali jeda. */
const Sentuh = (() => {
  const q = m => typeof matchMedia === 'function' && matchMedia(m).matches;
  const ada = (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) || 'ontouchstart' in window;
  const jari = new Map(), tb = {}, RADIUS = 50, LARI = 1.45, DZ = 0.14;
  let on = false, el, alas, kn, tampilT = 0;
  let padIdx = -1, padMove = false, padSprint = false, padNavCd = 0, rumbleEnd = 0, rumblePow = 0, padLastMode = '';
  const padPrev = Object.create(null), padHeld = Object.create(null), padLatch = Object.create(null);
  const pakai = () => opt.tch === 'nyala' || (opt.tch !== 'mati' && ada && (q('(pointer: coarse)') && !q('(any-pointer: fine)') || q('(hover: none)')));
  const btnDown = b => !!(b && (b.pressed || (b.value || 0) > 0.35));
  function latchActivePad() {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    try {
      for (const p of navigator.getGamepads()) if (p && p.connected) {
        for (let i = 0; i < p.buttons.length; i++) if (btnDown(p.buttons[i])) padLatch[i] = true;
      }
    } catch (e) { }
  }

  function radial(ax, ay, lin = 0.15) {
    const m = Math.hypot(ax || 0, ay || 0);
    if (m <= DZ) return [0, 0, 0];
    const n = Math.min(1, (m - DZ) / (1 - DZ));
    const c = n * (lin + (1 - lin) * n * n);
    return [(ax / m) * c, (ay / m) * c, c];
  }

  function rumble(weak = 0.25, strong = 0.15, ms = 70) {
    if (typeof opt !== 'undefined' && (opt.shake === false || opt.soft)) return;
    const w = clamp(weak || 0, 0, 1), s = clamp(strong || 0, 0, 1);
    const dur = clamp(Math.round(ms || 60), 12, 850);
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
    if (!fired && on && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(clamp(Math.round(dur * (0.35 + 0.65 * pow)), 10, 140)); } catch (e) { }
    }
  }

  function set(v) {
    if (on === v || !el) return;
    on = v; lepas();
    document.body.classList.toggle('hp', v);
    E.quality.hp = v;
    ukur();
    if (v) {
      if (document.pointerLockElement) document.exitPointerLock();
      const k = $('#klik'); if (k) k.style.display = 'none';
      kl = false;
    }
  }
  /* gambar mengikuti ukuran kanvas; Safari kadang baru selesai menata setelah kejadian putar layar */
  function ukur() {
    document.body.classList.toggle('tegak', on && innerHeight > innerWidth);
    E.fit();
  }
  const teks = t => on && t && GAME.ganti ? GAME.ganti.reduce((s, [a, b]) => s.replace(a, b), t) : t;

  /* ---------- navigasi menu/jeda/baca untuk gamepad ---------- */
  function navUi(code) {
    const box = mode === 'pause' ? '#pause' : '#menu';
    const l = [...document.querySelectorAll(box + ' button, ' + box + ' select, ' + box + ' input')].filter(b => b.offsetParent && !b.disabled);
    if (!l.length) return;
    const i = l.indexOf(document.activeElement);
    if (code === 'Down') l[(i + 1) % l.length].focus();
    else if (code === 'Up') l[(i - 1 + l.length) % l.length].focus();
    else if (code === 'Ok') { if (i < 0) l[0].focus(); else l[i].click(); }
    else if (code === 'Back') {
      if (mode === 'pause' && $('#pPause') && !$('#pPause').hidden) return resume();
      const bk = l.find(b => b.hasAttribute('data-back') || b.id === 'bTanBack' || b.id === 'bArsBack' || /^Kembali$/i.test((b.textContent || '').trim()));
      if (bk) bk.click();
    } else if ((code === 'Left' || code === 'Right') && i >= 0) {
      const target = l[i], dir = code === 'Right' ? 1 : -1;
      if (target.tagName === 'SELECT') target.selectedIndex = clamp(target.selectedIndex + dir, 0, target.options.length - 1);
      else if (target.type === 'range') dir > 0 ? target.stepUp() : target.stepDown();
      else return;
      target.dispatchEvent(new Event('input'));
    }
  }

  function releasePad() {
    for (const k in padHeld) {
      if (padHeld[k]) {
        padHeld[k] = false;
        if (k === 'Zoom') keys.Zoom = false;
        else if (!(opt.tog && k === 'Space')) angkat(k);
      }
    }
    if (padMove) { P.jx = 0; P.jy = 0; padMove = false; }
    if (padSprint) { keys.ShiftLeft = false; padSprint = false; }
    for (const k in padPrev) padPrev[k] = false;
    latchActivePad();
    padNavCd = 0;
  }

  function padPressKey(k, down) {
    if (!!padHeld[k] === !!down) return;
    padHeld[k] = !!down;
    if (k === 'Zoom') { keys.Zoom = !!down; return; }
    if (opt.tog && k === 'Space') {
      if (down) keys.Space = !keys.Space;
      return;
    }
    if (down) ketuk(k); else angkat(k);
  }

  function pollGamepad(d) {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    let g = null;
    try {
      const pads = navigator.getGamepads();
      for (const p of pads) if (p && p.connected && p.axes.length > 1) { g = p; padIdx = p.index; break; }
    } catch (e) { return; }
    if (!g) { if (padMove || padSprint) releasePad(); return; }

    const dtStep = clamp(d || 0.016, 0.001, 0.05);
    if (mode !== padLastMode) { padLastMode = mode; latchActivePad(); }
    const btn = idx => {
      const raw = btnDown(g.buttons[idx]);
      if (padLatch[idx]) { if (!raw) padLatch[idx] = false; return false; }
      return raw;
    };
    const [sx, sy, sm] = radial(g.axes[0], g.axes[1], 0.25);
    const [lx, ly, lm] = g.axes.length > 3 ? radial(g.axes[2], g.axes[3], 0.15) : [0, 0, 0];
    const edge = (name, down) => {
      const was = !!padPrev[name];
      padPrev[name] = !!down;
      return down && !was;
    };

    const aBtn = btn(0), bBtn = btn(1), xBtn = btn(2), yBtn = btn(3);
    const lbBtn = btn(4), rbBtn = btn(5), ltBtn = btn(6), rtBtn = btn(7);
    const backBtn = btn(8), startBtn = btn(9), l3Btn = btn(10), r3Btn = btn(11);
    const du = btn(12), dd = btn(13), dl = btn(14), dr = btn(15);
    const anyAct = sm > 0 || lm > 0 || aBtn || bBtn || xBtn || yBtn || lbBtn || rbBtn || ltBtn || rtBtn || backBtn || startBtn || du || dd || dl || dr;
    if (anyAct && on && opt.tch === 'auto') set(false);

    if (mode === 'menu' || mode === 'pause') {
      if (padMove || padSprint) releasePad();
      padNavCd = Math.max(0, padNavCd - dtStep);
      if (edge('du', du)) navUi('Up');
      if (edge('dd', dd)) navUi('Down');
      if (edge('dl', dl)) navUi('Left');
      if (edge('dr', dr)) navUi('Right');
      if (sm > 0.34 && padNavCd <= 0) {
        navUi(Math.abs(sy) >= Math.abs(sx) ? (sy > 0 ? 'Down' : 'Up') : (sx > 0 ? 'Right' : 'Left'));
        padNavCd = 0.23;
      } else if (sm <= 0.1) padNavCd = 0;
      if (edge('a', aBtn)) { Snd.resume(); navUi('Ok'); }
      if (edge('b', bBtn)) navUi('Back');
      if (edge('start', startBtn) && mode === 'pause') {
        if ($('#pPause') && $('#pPause').hidden) navUi('Back'); else resume();
      }
      edge('x', xBtn); edge('y', yBtn); edge('back', backBtn);
      return;
    }
    if (mode === 'card') {
      if (padMove || padSprint) releasePad();
      if ((edge('a', aBtn) || edge('b', bBtn)) && deck && deck.a > 0.7) nextCard();
      if (edge('start', startBtn)) pause();
      edge('x', xBtn); edge('y', yBtn); edge('back', backBtn);
      edge('du', du); edge('dd', dd); edge('dl', dl); edge('dr', dr);
      return;
    }
    if (mode === 'read') {
      if (padMove || padSprint) releasePad();
      const paper = $('#paper');
      if (paper) {
        if (Math.abs(sy) > 0.1) paper.scrollTop += sy * 540 * dtStep;
        if (edge('du', du)) paper.scrollTop -= 90;
        if (edge('dd', dd)) paper.scrollTop += 90;
      }
      if (edge('a', aBtn) || edge('b', bBtn) || edge('y', yBtn) || edge('back', backBtn) || edge('start', startBtn)) unread();
      edge('x', xBtn); edge('dl', dl); edge('dr', dr);
      return;
    }
    if (mode !== 'play') return;

    /* pergerakan analog tongkat kiri + lari (L3 / LT) */
    if (sm > 0 || padMove) {
      P.jx = sx; P.jy = -sy;
      padMove = sm > 0;
    }
    const wantSprint = !!GAME.lari && sm > 0.18 && (l3Btn || ltBtn);
    if (wantSprint !== padSprint) {
      padSprint = wantSprint;
      keys.ShiftLeft = wantSprint;
    }
    /* toleh kamera mulus dengan kurva kubik tongkat kanan */
    if (lm > 0) toleh(lx * 1180 * dtStep, ly * 760 * dtStep, 0.0021);

    /* pemetaan tombol wajah & bahu: A=E, B/RT=Spasi (Pejam), X/RB=F (Senter), LB=Q (Cermin), Y/Back=J (Catatan), Start=Esc */
    padPressKey('KeyE', aBtn);
    padPressKey('Space', bBtn || rtBtn);
    padPressKey('KeyF', xBtn || rbBtn);
    padPressKey('KeyQ', lbBtn);
    padPressKey('Zoom', r3Btn);
    if (edge('y', yBtn) || edge('back', backBtn)) { ketuk('KeyJ'); angkat('KeyJ'); }
    if (edge('start', startBtn)) pause();
    edge('a', aBtn); edge('b', bBtn); edge('x', xBtn);
    edge('du', du); edge('dd', dd); edge('dl', dl); edge('dr', dr);
  }

  /* ---------- tombol dan tuas ---------- */
  function press(k) {
    if (mode !== 'play') return;
    rumble(0.08, 0, 14);
    if (opt.tog && k === 'Space') { keys[k] = !keys[k]; tb[k].classList.toggle('tekan', !!keys[k]); return; }
    tb[k].classList.add('tekan'); ketuk(k);
  }
  function release(k) {
    if (opt.tog && k === 'Space') return;
    if (tb[k]) tb[k].classList.remove('tekan');
    angkat(k);
  }
  function tuas(f, x, y) {
    const dx = x - f.x0, dy = y - f.y0, d = Math.hypot(dx, dy), m = Math.min(1, d / RADIUS), mati = .14, v = m < mati ? 0 : (m - mati) / (1 - mati);
    P.jx = d ? dx / d * v : 0; P.jy = d ? -dy / d * v : 0;
    const r = Math.min(d, RADIUS * 1.2);
    kn.style.transform = `translate(${d ? dx / d * r : 0}px,${d ? dy / d * r : 0}px)`;
    /* dorong melewati lingkaran = lari; setelah kehabisan napas, tuas harus ditarik ke dalam dulu */
    if (GAME.lari) {
      const l = d > RADIUS * LARI ? true : d < RADIUS * 1.2 ? false : f.lari;
      if (l !== f.lari) { f.lari = l; keys.ShiftLeft = l; }
    }
  }
  function lepasSatu(id) {
    const f = jari.get(id); if (!f) return;
    jari.delete(id);
    if (f.k) release(f.k);
    if (f.jenis === 'tuas') {
      P.jx = P.jy = 0; keys.ShiftLeft = false;
      kn.style.transform = ''; alas.style.transform = '';
      alas.classList.remove('tekan', 'lari');
    }
  }
  function lepas() {
    for (const id of [...jari.keys()]) lepasSatu(id);
    releasePad();
    P.jx = P.jy = 0; keys.ShiftLeft = false; keys.Zoom = false;
    if (kn) kn.style.transform = '';
    if (alas) { alas.style.transform = ''; alas.classList.remove('tekan', 'lari'); }
    for (const k in tb) tb[k].classList.remove('tekan');
  }
  function turun(e) {
    if (e.pointerType === 'mouse' && opt.tch !== 'nyala') return;
    e.preventDefault(); Snd.resume();
    if (mode !== 'play') return;
    const b = e.target.closest('[data-k]'), f = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, sx: 0, sy: 0 };
    try { el.setPointerCapture(e.pointerId); } catch (x) { }
    if (b) {
      if (b.dataset.k === 'Escape') { rumble(0.08, 0, 14); return pause(); }
      f.k = b.dataset.k; f.jenis = b.dataset.diam ? 'diam' : 'lihat';
      jari.set(e.pointerId, f);
      return press(f.k);
    }
    const r = alas.getBoundingClientRect();
    const batasY = document.body.classList.contains('tegak') ? $('#cv').clientHeight : innerHeight * .3;
    const kiri = e.clientX < innerWidth * .44 && e.clientY > batasY;
    if (kiri && ![...jari.values()].some(j => j.jenis === 'tuas')) {
      f.jenis = 'tuas';
      alas.style.transform = `translate(${f.x0 - r.left - r.width / 2}px,${f.y0 - r.top - r.height / 2}px)`;
      alas.classList.add('tekan');
    } else f.jenis = 'lihat';
    jari.set(e.pointerId, f);
  }
  function geser(e) {
    const f = jari.get(e.pointerId); if (!f) return;
    e.preventDefault();
    if (f.jenis === 'tuas') return tuas(f, e.clientX, e.clientY);
    const x = clamp(e.clientX - f.x, -120, 120), y = clamp(e.clientY - f.y, -120, 120); f.x = e.clientX; f.y = e.clientY;
    f.sx = f.sx * .25 + x * .75; f.sy = f.sy * .25 + y * .75;
    /* ruang geser dari tombol di pojok lebih sempit, jadi putarannya lebih cepat */
    if (f.jenis === 'lihat' && mode === 'play') toleh(f.sx, f.sy, f.k ? .0088 : .0052);
  }
  /* layar penuh dan mendatar bila ponselnya mengizinkan (iPhone tidak, dan itu tidak apa-apa) */
  function penuh() {
    if (!on || !opt.penuh || document.fullscreenElement) return;
    const d = document.documentElement; if (!d.requestFullscreen) return;
    try {
      const p = d.requestFullscreen({ navigationUI: 'hide' });
      if (p && p.then) p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => { });
    } catch (e) { }
  }
  function frame() {
    if (!on || (tampilT -= dt) > 0) return;
    tampilT = .1;
    const t = H.tampil ? H.tampil() : {};
    el.classList.toggle('sepi', !t);
    alas.classList.toggle('lari', !!P.run);
    for (const k in tb) {
      const n = t && t[k], b = tb[k], h = n === false;
      if (b.hidden !== h) b.hidden = h;
      const s = typeof n === 'string' ? n : b.nama;
      if (b.textContent !== s) b.textContent = s;
    }
    if (tb.KeyE) tb.KeyE.classList.toggle('siap', !!pr);
    if (opt.tog && tb.Space) tb.Space.classList.toggle('tekan', !!keys.Space);
  }
  function init() {
    el = document.createElement('div'); el.id = 'tch'; el.innerHTML = '<div id="alas"><i></i></div>';
    $('#hud').after(el); alas = $('#alas'); kn = $('#alas i');
    for (const [k, n, c, diam] of [...GAME.tombol, ['Escape', 'Jeda', 'a1']]) {
      const b = document.createElement('div'); b.className = 'tb ' + c; b.dataset.k = k;
      if (diam) b.dataset.diam = 1;
      b.setAttribute('role', 'button'); b.setAttribute('aria-label', n);
      b.textContent = b.nama = n; tb[k] = b; el.append(b);
    }
    el.addEventListener('pointerdown', turun);
    el.addEventListener('pointermove', geser);
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, e => lepasSatu(e.pointerId));
    /* laptop berlayar sentuh: tombol muncul saat layar disentuh, hilang lagi saat mouse, keyboard, atau gamepad dipakai */
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && opt.tch !== 'mati') set(true); }, true);
    addEventListener('pointermove', e => { if (on && e.pointerType === 'mouse' && opt.tch === 'auto' && !pakai()) set(false); }, true);
    addEventListener('keydown', () => { if (on && opt.tch === 'auto' && !pakai()) set(false); }, true);
    addEventListener('resize', ukur);
    addEventListener('orientationchange', () => setTimeout(ukur, 350));
    addEventListener('blur', lepas);
    addEventListener('pagehide', lepas);
    addEventListener('gamepaddisconnected', e => { if (e.gamepad && e.gamepad.index === padIdx) padIdx = -1; lepas(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) lepas(); });
    document.addEventListener('gesturestart', e => { if (on) e.preventDefault(); });
    document.addEventListener('fullscreenchange', () => { setTimeout(ukur, 60); if (on && !document.fullscreenElement && mode === 'play') pause(); });
    set(pakai());
  }
  return { init, frame, poll: pollGamepad, pollGamepad, rumble, teks, penuh, lepas, ada, terap() { set(pakai()); }, get on() { return on; } };
})();
