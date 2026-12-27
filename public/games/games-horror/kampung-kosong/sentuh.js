'use strict';
/* Kontrol layar sentuh. Hanya aktif bila gim dibuka dengan jari: di komputer, lapisan ini tidak terlihat dan tidak menangkap apa pun.
   GAME.tombol: [[kode, nama, letak], ...]; GAME.ganti: [[pola, pengganti], ...] untuk petunjuk yang menyebut tombol keyboard.
   H.tampil() boleh mengembalikan { KodeTombol: false | 'nama baru' }, atau null untuk menyembunyikan semua kecuali jeda. */
const Sentuh = (() => {
  const q = m => typeof matchMedia === 'function' && matchMedia(m).matches;
  const ada = (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) || 'ontouchstart' in window;
  const jari = new Map(), tb = {}, RADIUS = 50, LARI = 1.45;
  let on = false, el, alas, kn, tampilT = 0;
  const pakai = () => opt.tch === 'nyala' || (opt.tch !== 'mati' && ada && (q('(pointer: coarse)') && !q('(any-pointer: fine)') || q('(hover: none)')));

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

  /* ---------- tombol dan tuas ---------- */
  function press(k) {
    if (mode !== 'play') return;
    if (opt.tog && k === 'Space') { keys[k] = !keys[k]; tb[k].classList.toggle('tekan', !!keys[k]); return; }
    tb[k].classList.add('tekan'); ketuk(k);
  }
  function release(k) {
    if (opt.tog && k === 'Space') return;
    if (tb[k]) tb[k].classList.remove('tekan');
    angkat(k);
  }
  function tuas(f, x, y) {
    const dx = x - f.x0, dy = y - f.y0, d = Math.hypot(dx, dy), m = Math.min(1, d / RADIUS), mati = .16, v = m < mati ? 0 : (m - mati) / (1 - mati);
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
    P.jx = P.jy = 0; keys.ShiftLeft = false;
    if (kn) kn.style.transform = '';
    if (alas) { alas.style.transform = ''; alas.classList.remove('tekan', 'lari'); }
    for (const k in tb) tb[k].classList.remove('tekan');
  }
  function turun(e) {
    if (e.pointerType === 'mouse' && opt.tch !== 'nyala') return;
    e.preventDefault(); Snd.resume();
    if (mode !== 'play') return;
    const b = e.target.closest('[data-k]'), f = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY };
    try { el.setPointerCapture(e.pointerId); } catch (x) { }
    if (b) {
      if (b.dataset.k === 'Escape') return pause();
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
    const x = e.clientX - f.x, y = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY;
    /* ruang geser dari tombol di pojok lebih sempit, jadi putarannya lebih cepat */
    if (f.jenis === 'lihat' && mode === 'play') toleh(x, y, f.k ? .0088 : .0052);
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
    /* laptop berlayar sentuh: tombol muncul saat layar disentuh, hilang lagi saat mouse atau keyboard dipakai */
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && opt.tch !== 'mati') set(true); }, true);
    addEventListener('pointermove', e => { if (on && e.pointerType === 'mouse' && opt.tch === 'auto' && !pakai()) set(false); }, true);
    addEventListener('keydown', () => { if (on && opt.tch === 'auto' && !pakai()) set(false); }, true);
    addEventListener('resize', ukur);
    addEventListener('orientationchange', () => setTimeout(ukur, 350));
    addEventListener('blur', lepas);
    addEventListener('pagehide', lepas);
    document.addEventListener('gesturestart', e => { if (on) e.preventDefault(); });
    document.addEventListener('fullscreenchange', () => { setTimeout(ukur, 60); if (on && !document.fullscreenElement && mode === 'play') pause(); });
    set(pakai());
  }
  return { init, frame, teks, penuh, lepas, ada, terap() { set(pakai()); }, get on() { return on; } };
})();
