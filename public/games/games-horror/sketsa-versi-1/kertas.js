'use strict';
/* Meja gambar: pilih bagian, lalu arsir sampai garisnya keluar. Garis yang keluar adalah garis yang memang sudah
   direkam saat bagian itu digambar, jadi arsiranmu menyingkap, bukan menebak. */
const Kertas = (() => {
  const W = 400, H = 500, SK = 1.6, LAB = { kepala: 'Kepala', rambut: 'Rambut', mata: 'Mata', hidung: 'Hidung', mulut: 'Mulut', telinga: 'Telinga', tanda: 'Tanda' };
  let o, w = {}, jadi = {}, muncul = {}, sel = 'kepala', kr, g, dasar, topeng, tg, tmp, mg, T = null, kena = null, nk = 0, isi = 0, aktif = false, tekan = false, lx = 0, ly = 0, arsir = false, laju = 0, kotor = true, gx = 0, gy = 0, bunyi = null, sft = 0, siapT = 0, auto = 0, beku = false;
  const debu = [];
  function tambahDebu(x, y, n = 2) {
    for (let i = 0; i < n; i++) {
      if (debu.length >= 44) debu.shift();
      debu.push({ x: x + R(-10, 10), y: y + R(-10, 10), vx: R(-12, 12), vy: R(6, 22), r: R(.7, 1.8), a: R(.22, .52), t: 0, d: R(.65, 1.45) });
    }
  }
  const kv = () => w.kepala ?? 0, el = id => document.getElementById(id);
  function prog() {
    const p = el('kProg'); if (!p) return;
    const on = aktif && !beku && w[sel] != null && !jadi[sel] && T && T.length > 0;
    p.style.opacity = on ? 1 : 0;
    if (on) p.firstChild.style.width = Math.min(100, Math.round(isi / .7 * 100)) + '%';
  }
  function siap() {
    kr = el('kr'); kr.width = W * SK; kr.height = H * SK; g = kr.getContext('2d'); topeng = Wajah.kanvas(W, H); tg = topeng.getContext('2d'); tmp = Wajah.kanvas(W * SK, H * SK); mg = tmp.getContext('2d');
    dasar = Wajah.kanvas(W * SK, H * SK); const q = dasar.getContext('2d'); q.fillStyle = '#e4dcc3'; q.fillRect(0, 0, dasar.width, dasar.height); for (let i = 0; i < 9000; i++) { q.fillStyle = `rgba(${Math.random() < .5 ? '90,78,54' : '255,252,240'},${R(.02, .1)})`; q.fillRect(R(0, dasar.width), R(0, dasar.height), R(1, 3), 1); }
    q.scale(SK, SK); const p = new Wajah.Pensil(q, 7); for (const y of [230, 282, 350]) p.garis([[112, y], [288, y]], .7, .16); p.garis([[200, 60], [200, 432]], .7, .16); p.garis(Wajah.polyKepala(0), .8, .1);
    for (const b of Wajah.BAGIAN) { const t = document.createElement('button'); t.dataset.b = b; t.textContent = LAB[b]; t.onclick = () => { t.blur(); pilihTab(b); }; el('tabs').append(t); }
    const pos = e => { const r = kr.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    kr.addEventListener('pointerdown', e => {
      if (!aktif || beku) return; e.preventDefault();
      if (w[sel] == null) { say('Pilih dulu salah satu bentuk di sebelah kiri kertas.', 3); tekan = false; return; }
      try { kr.setPointerCapture(e.pointerId); } catch (x) { }
      tekan = true; [lx, ly] = pos(e); gores(lx - 2, ly - 2, lx + 2, ly + 2);
    });
    kr.addEventListener('pointermove', e => {
      if (!tekan || mode !== 'gambar') return;
      for (const v of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) {
        const [x, y] = pos(v); gores(lx, ly, x, y); lx = x; ly = y;
      }
    });
    for (const n of ['pointerup', 'pointercancel']) kr.addEventListener(n, () => { tekan = false; });
    const tb = (id, f) => { const q = el(id); if (q) q.onclick = () => { q.blur(); if (aktif && !beku && mode === 'gambar') f(); }; };
    tb('bTanya', () => o.tanya && o.tanya(sel)); tb('bTunjuk', () => o.tunjuk && o.tunjuk(sel, w[sel])); tb('bTanda', tanda); tb('bKosong', () => o.kosong && o.kosong());
    const jb = el('bJedaG'); if (jb) jb.onclick = () => { jb.blur(); if (aktif && mode === 'gambar') pause(); };
    const a = el('bArsir');
    a.addEventListener('pointerdown', e => { e.preventDefault(); try { a.setPointerCapture(e.pointerId); } catch (x) { } arsir = true; });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) a.addEventListener(n, () => { arsir = false; });
  }
  function lepas() { tekan = false; arsir = false; laju = 0; if (bunyi) bunyi.gain(0, .03); }
  /* opsi: {tanya, tunjuk, tanda, kosong, bagian(b), selesai(b,v), saksi:bool} */
  function buka(op) {
    o = op; w = {}; jadi = {}; muncul = {}; debu.length = 0; aktif = true; beku = false; tekan = arsir = false; laju = 0; T = null; auto = 0; gx = gy = 0; mode = 'gambar'; keys = {}; document.body.classList.add('gb'); if (typeof Kantor !== 'undefined' && Kantor.vm) Kantor.vm(null); if (document.pointerLockElement) document.exitPointerLock(); const m = el('meja'); m.classList.remove('masuk'); void m.offsetWidth; m.classList.add('masuk'); el('cap2').classList.remove('on');
    el('bTanya').hidden = el('bTunjuk').hidden = !op.saksi; el('bKosong').hidden = !op.kosong;
    for (const [id, t] of [['bArsir', 'Arsir'], ['bTanya', 'Tanya lagi'], ['bTunjuk', 'Tunjuk gambar'], ['bTanda', 'Tanda tangani']]) el(id).innerHTML = t + `<kbd>${{ bArsir: 'Spasi', bTanya: 'T', bTunjuk: 'G', bTanda: 'Enter' }[id]}</kbd>`;
    if (!bunyi && Snd.ready) bunyi = Snd.main('x_gores', Snd.amb, { loop: true, g: 0 });
    sel = null; pilihTab('kepala'); kotor = true; prog();
  }
  function tutup() { aktif = false; debu.length = 0; lepas(); document.body.classList.remove('gb'); if (bunyi) { bunyi.stop(); bunyi = null; } if (mode === 'gambar') mode = 'play'; keys = {}; prog(); }
  function pilihTab(b) { if (beku || b === sel) return; sel = b; muat(); daftar(); if (o.bagian) o.bagian(b); catat(); Snd.fx.paper(); prog(); }
  function daftar() {
    for (const t of el('tabs').children) { t.classList.toggle('sel', t.dataset.b === sel); t.classList.toggle('ada', !!jadi[t.dataset.b]); }
    const l = el('pilih'); l.innerHTML = '';
    Wajah.NAMA[sel].forEach((n, v) => {
      const b = document.createElement('button'); b.title = n; b.setAttribute('aria-label', n);
      b.append(Wajah.sampul(sel, v, kv(), 104, 92));
      const sm = document.createElement('small'); sm.textContent = n; b.append(sm);
      b.classList.toggle('sel', w[sel] === v);
      b.onclick = () => { b.blur(); if (!beku) pilih(v); }; l.append(b);
    });
    el('bTanda').disabled = !lengkap(); el('bTunjuk').disabled = !jadi[sel] || !!(o.larang && o.larang.tunjuk); el('bTanya').disabled = !!(o.larang && o.larang.tanya);
  }
  const catat = () => { el('catat').innerHTML = o.catatan ? o.catatan(sel) : ''; }, lengkap = () => Wajah.BAGIAN.every(b => jadi[b]);
  function pilih(v) { if (w[sel] === v && jadi[sel]) return; w[sel] = v; jadi[sel] = false; muncul[sel] = 0; muat(); daftar(); kotor = true; Snd.fx.paper(); prog(); if (!T || !T.length) selesai(); }
  /* siapkan titik rekaman bagian yang sedang digambar */
  function muat() { tg.clearRect(0, 0, W, H); T = null; nk = isi = auto = 0; if (sel == null || w[sel] == null || jadi[sel]) { kotor = true; prog(); return; } T = Wajah.lapis(sel, w[sel], kv()).titik || []; kena = new Uint8Array(T.length / 2); kotor = true; prog(); }
  function gores(x0, y0, x1, y1, rad = 17, kr2 = 420) {
    const d = Math.hypot(x1 - x0, y1 - y0); laju = Math.min(1, laju + d * .02); if (!T || jadi[sel] || d < .5) return; tg.strokeStyle = '#000'; tg.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = R(-rad, rad) * .8, b = R(-rad, rad) * .8; tg.globalAlpha = R(.35, .8); tg.lineWidth = R(5, 11); tg.beginPath(); tg.moveTo(x0 + a, y0 + b); tg.lineTo(x1 + a + R(-2, 2), y1 + b + R(-2, 2)); tg.stroke(); } tg.globalAlpha = 1;
    if (d > 2 && Math.random() < .42) tambahDebu(x1, y1, 1);
    const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1; for (let i = 0; i < kena.length; i++) { if (kena[i]) continue; const X = T[i * 2], Y = T[i * 2 + 1], t = clamp(((X - x0) * dx + (Y - y0) * dy) / q, 0, 1); if ((X - x0 - dx * t) ** 2 + (Y - y0 - dy * t) ** 2 < kr2) { kena[i] = 1; nk++; } } isi = nk / kena.length; kotor = true; prog(); if (isi >= .7) selesai();
  }
  function selesai() { jadi[sel] = true; muncul[sel] = 0; T = null; tekan = false; Snd.fx.click(); daftar(); kotor = true; prog(); if (o.selesai) o.selesai(sel, w[sel]); if (lengkap()) { if (!o.sudah) { o.sudah = true; say('Kertasnya penuh. Kamu bisa menandatangani, atau memperbaiki bagian yang ragu.', 5); } } }
  /* arsir otomatis: tangan bolak-balik melewati titik yang belum tersentuh */
  function otomatis() { if (!T || !T.length) return; const n = kena.length; auto += dt * n * .4; laju = 1; let px = null, py = 0; for (let i = 0, c = 0; i < n && nk < auto && c < 24; i += Math.max(1, n / 320 | 0)) { if (kena[i]) continue; const x = T[i * 2], y = T[i * 2 + 1]; c++; if (px !== null && Math.hypot(x - px, y - py) < 40) gores(px, py, x, y, 9, 90); else gores(x - 4, y - 3, x + 4, y + 3, 9, 90); px = x; py = y; if (!T) return; } }
  function lukis() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(dasar, 0, 0); g.setTransform(SK, 0, 0, SK, 0, 0);
    for (const b of Wajah.URUT) { if (w[b] == null) continue; const op = b === 'mata' && jadi[b] ? { gx, gy } : {}, l = Wajah.lapis(b, w[b], kv(), 1, op); if (jadi[b]) { g.globalAlpha = .55 + .45 * Math.min(1, muncul[b]); g.drawImage(l, 0, 0, W, H); } else if (b === sel) { g.globalAlpha = .15; g.drawImage(l, 0, 0, W, H); mg.globalCompositeOperation = 'source-over'; mg.clearRect(0, 0, tmp.width, tmp.height); mg.drawImage(topeng, 0, 0, tmp.width, tmp.height); mg.globalCompositeOperation = 'source-in'; mg.drawImage(l, 0, 0, tmp.width, tmp.height); g.globalAlpha = 1; g.drawImage(tmp, 0, 0, W, H); } else { g.globalAlpha = .15; g.drawImage(l, 0, 0, W, H); } } g.globalAlpha = 1; if (o.coretan) o.coretan(g);
    if (debu.length) {
      for (const p of debu) {
        const a = p.a * clamp(1 - p.t / p.d, 0, 1);
        if (a <= .01) continue;
        g.fillStyle = `rgba(34,30,26,${a.toFixed(3)})`;
        g.fillRect(p.x, p.y, p.r, p.r * .85);
      }
    }
  }
  function tick() {
    if (!aktif) return;
    if (keys.Space) arsirK(); else if (arsir) arsirK();
    laju *= Math.pow(.02, dt);
    if (bunyi) { bunyi.gain(laju > .04 ? Math.min(.9, .15 + laju) : 0, .05); bunyi.rate(.85 + laju * .4); }
    else if (laju > .08) { sft -= dt; if (sft <= 0) { sft = .09; Snd.noise({ f: R(2200, 3600), q: 1.5, a: .01, d: .08, g: Math.min(.22, laju * .18), to: Snd.amb }); } }
    for (const b in muncul) if (jadi[b] && muncul[b] < 1) { muncul[b] = Math.min(1, muncul[b] + dt * 3); kotor = true; }
    if (debu.length && dt > 0) {
      for (let i = debu.length - 1; i >= 0; i--) {
        const p = debu[i]; p.t += dt;
        if (p.t >= p.d) { debu.splice(i, 1); continue; }
        const drag = Math.pow(.18, dt);
        p.vx *= drag; p.vy *= drag;
        p.x += p.vx * dt; p.y += p.vy * dt;
      }
      kotor = true;
    }
    if (kotor) { kotor = false; lukis(); }
  }
  const arsirK = () => { if (beku) return; if (w[sel] == null) { if (siapT < now) { siapT = now + 3; say('Pilih dulu salah satu bentuk di sebelah kiri kertas.', 3); } return; } otomatis(); };
  /* mata di kertas bergeser: hanya bila matanya sudah jadi */
  function lirik(x, y) { if (x !== gx || y !== gy) { gx = x; gy = y; kotor = true; } }
  function tanda() { if (!lengkap() || beku) return; beku = true; daftar(); prog(); Snd.fx.click(); o.tanda({ ...w }); }
  function cap(t) { const c = el('cap2'); c.textContent = t; c.classList.add('on'); Snd.noise({ f: 180, q: .8, d: .16, g: .9 }); Snd.tone({ f: 90, f2: 44, d: .16, g: .6 }); }
  function key(k) {
    if (!aktif || beku) return; const B = Wajah.BAGIAN, i = B.indexOf(sel); if (/^Digit[1-7]$/.test(k)) pilihTab(B[+k[5] - 1]); else if (k === 'ArrowDown' || k === 'Tab' || k === 'KeyS') pilihTab(B[(i + 1) % 7]); else if (k === 'ArrowUp' || k === 'KeyW') pilihTab(B[(i + 6) % 7]);
    else if (k === 'ArrowRight' || k === 'ArrowLeft' || k === 'KeyD' || k === 'KeyA') { const n = Wajah.NAMA[sel].length, v = w[sel] ?? (/Right|D$/.test(k) ? -1 : 0); pilih((v + (/Right|D$/.test(k) ? 1 : n - 1)) % n); } else if (k === 'KeyT' || k === 'KeyF') { if (!el('bTanya').disabled && !el('bTanya').hidden) o.tanya(sel); } else if (k === 'KeyG' || k === 'KeyE') { if (!el('bTunjuk').disabled && !el('bTunjuk').hidden) o.tunjuk(sel, w[sel]); } else if (k === 'Enter') tanda();
  }
  return { siap, buka, tutup, lepas, tick, key, lirik, cap, catat, daftar, kosongkan() { w = {}; jadi = {}; debu.length = 0; muat(); daftar(); kotor = true; }, bekukan(v) { beku = v; }, get w() { return w; }, get jadi() { return jadi; }, get sel() { return sel; }, get aktif() { return aktif; }, get beku() { return beku; }, get isi() { return isi; }, set kotor(v) { kotor = v; }, _isi(b, v) { sel = b; w[b] = v; jadi[b] = true; muncul[b] = 1; T = null; daftar(); kotor = true; prog(); if (o.selesai) o.selesai(b, v); } };
})();
