'use strict';
/* Meja gambar: pilih bagian, lalu arsir sampai garisnya keluar. Garis yang keluar adalah garis yang memang sudah
   direkam saat bagian itu digambar, jadi arsiranmu menyingkap, bukan menebak. */
const Kertas = (() => {
  const W = 400, H = 500, SK = 1.6, LAB = { kepala: 'Kepala', rambut: 'Rambut', mata: 'Mata', hidung: 'Hidung', mulut: 'Mulut', telinga: 'Telinga', tanda: 'Tanda' };
  let o, w = {}, jadi = {}, muncul = {}, sel = 'kepala', kr, g, dasar, topeng, tg, tmp, mg, T = null, kena = null, nk = 0, isi = 0, aktif = false, tekan = false, sentuhP = false, lx = 0, ly = 0, arsir = false, laju = 0, kotor = true, gx = 0, gy = 0, bunyi = null, srl = 0, siapT = 0, auto = 0, beku = false, hd = null;
  const debu = [], tanpaHapus = () => typeof mutAktif === 'function' && mutAktif('mutTanpaHapus');
  const tabur = (x, y, n, terang) => { for (let i = 0; i < n; i++) { if (debu.length >= 30) debu.shift(); debu.push({ x: x + R(-9, 9), y: y + R(-9, 9), vx: R(-10, 12), vy: R(4, 18), r: R(.7, 1.8), t: R(.5, 1.15), m: 1.15, tr: !!terang }); } };
  const kv = () => w.kepala ?? 0, el = id => document.getElementById(id), batas = () => sentuhP || Kendali.sentuh ? .62 : .7;
  const aturIsi = v => { const a = el('bArsir'); if (a) a.style.setProperty('--isi', Math.round(clamp(v, 0, 1) * 100) + '%'); };
  function siap() {
    kr = el('kr'); kr.width = W * SK; kr.height = H * SK; g = kr.getContext('2d'); topeng = Wajah.kanvas(W, H); tg = topeng.getContext('2d'); tmp = Wajah.kanvas(W * SK, H * SK); mg = tmp.getContext('2d');
    dasar = Wajah.kanvas(W * SK, H * SK); const q = dasar.getContext('2d'); q.fillStyle = '#e4dcc3'; q.fillRect(0, 0, dasar.width, dasar.height); for (let i = 0; i < 9000; i++) { q.fillStyle = `rgba(${Math.random() < .5 ? '90,78,54' : '255,252,240'},${R(.02, .1)})`; q.fillRect(R(0, dasar.width), R(0, dasar.height), R(1, 3), 1); }
    q.scale(SK, SK); const p = new Wajah.Pensil(q, 7); for (const y of [230, 282, 350]) p.garis([[112, y], [288, y]], .7, .16); p.garis([[200, 60], [200, 432]], .7, .16); p.garis(Wajah.polyKepala(0), .8, .1);
    for (const b of Wajah.BAGIAN) { const t = document.createElement('button'); t.dataset.b = b; t.textContent = LAB[b]; t.onclick = () => { t.blur(); pilihTab(b); }; el('tabs').append(t); }
    const pos = e => { const r = kr.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    kr.addEventListener('pointerdown', e => { if (!aktif || beku) return; e.preventDefault(); try { kr.setPointerCapture(e.pointerId); } catch (x) { } tekan = true; sentuhP = e.pointerType !== 'mouse'; [lx, ly] = pos(e); if (w[sel] == null) { say('Pilih dulu salah satu bentuk di sebelah kiri kertas.', 3); tekan = false; } else if (!jadi[sel]) Snd.fx.pencil(.15); });
    kr.addEventListener('pointermove', e => { if (!tekan || mode !== 'gambar') return; const r = sentuhP ? 22 : 17, k2 = sentuhP ? 620 : 420; for (const v of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) { const [x, y] = pos(v); gores(lx, ly, x, y, r, k2); lx = x; ly = y; } }); for (const n of ['pointerup', 'pointercancel']) kr.addEventListener(n, () => { tekan = false; });
    const tb = (id, f) => { el(id).onclick = () => { el(id).blur(); if (aktif && !beku && mode === 'gambar') f(); }; }; tb('bHapus', hapusPilihan); tb('bTanya', () => o.tanya && o.tanya(sel)); tb('bTunjuk', () => o.tunjuk && o.tunjuk(sel, w[sel])); tb('bTanda', tanda); tb('bKosong', () => o.kosong && o.kosong()); const a = el('bArsir'); a.onpointerdown = e => { e.preventDefault(); arsir = true; }; for (const n of ['pointerup', 'pointerleave', 'pointercancel']) a.addEventListener(n, () => { arsir = false; });
  }
  /* opsi: {tanya, tunjuk, tanda, kosong, hapus(b), bagian(b), selesai(b,v), saksi:bool} */
  function buka(op) {
    o = op; w = {}; jadi = {}; muncul = {}; debu.length = 0; aktif = true; beku = false; hd = null; tekan = arsir = false; T = null; auto = 0; gx = gy = 0; mode = 'gambar'; keys = {}; Kendali.lepas(); document.body.classList.add('gb'); if (document.pointerLockElement) document.exitPointerLock(); const m = el('meja'); m.classList.remove('masuk'); void m.offsetWidth; m.classList.add('masuk'); el('cap2').classList.remove('on');
    el('bTanya').hidden = el('bTunjuk').hidden = !op.saksi; el('bKosong').hidden = !op.kosong; for (const [id, t] of [['bArsir', 'Arsir'], ['bHapus', 'Hapus'], ['bTanya', 'Tanya lagi'], ['bTunjuk', 'Tunjuk gambar'], ['bTanda', 'Tanda tangani']]) el(id).innerHTML = t + `<kbd>${{ bArsir: 'Spasi', bHapus: 'Bksp', bTanya: 'T', bTunjuk: 'G', bTanda: 'Enter' }[id]}</kbd>`; if (!bunyi && Snd.ready) bunyi = Snd.main('x_gores', Snd.amb, { loop: true, g: 0 }); sel = null; pilihTab('kepala'); kotor = true;
  }
  function tutup() { aktif = false; tekan = arsir = false; document.body.classList.remove('gb'); if (bunyi) { bunyi.stop(); bunyi = null; } if (mode === 'gambar') mode = 'play'; keys = {}; aturIsi(0); }
  function lepas() { tekan = arsir = false; laju = 0; if (bunyi) bunyi.gain(0, .05); }
  function pilihTab(b) { if (beku || b === sel) return; sel = b; muat(); daftar(); if (o.bagian) o.bagian(b); catat(); Snd.fx.paper(); }
  function daftar() {
    for (const t of el('tabs').children) { t.classList.toggle('sel', t.dataset.b === sel); t.classList.toggle('ada', !!jadi[t.dataset.b]); } const l = el('pilih'); l.innerHTML = '';
    const kunci = tanpaHapus() && !!jadi[sel];
    Wajah.NAMA[sel].forEach((n, v) => { const b = document.createElement('button'); b.title = n; b.setAttribute('aria-label', n); b.append(Wajah.sampul(sel, v, kv(), 104, 86)); const sp = document.createElement('span'); sp.textContent = n; b.append(sp); b.classList.toggle('sel', w[sel] === v); if (kunci && w[sel] !== v) b.disabled = true; b.onclick = () => { b.blur(); if (!beku) pilih(v); }; l.append(b); }); el('bTanda').disabled = !lengkap(); el('bHapus').disabled = w[sel] == null || beku || tanpaHapus(); el('bTunjuk').disabled = !jadi[sel] || !!(o.larang && o.larang.tunjuk); el('bTanya').disabled = !!(o.larang && o.larang.tanya);
    aturIsi(jadi[sel] ? 1 : w[sel] == null ? 0 : isi / batas());
  }
  const catat = () => { el('catat').innerHTML = o.catatan ? o.catatan(sel) : ''; }, lengkap = () => Wajah.BAGIAN.every(b => jadi[b]);
  function pilih(v) { if (w[sel] === v && jadi[sel]) return; if (tanpaHapus() && jadi[sel]) { say('Mode Tanpa Penghapus: bagian yang sudah diarsir tidak bisa diubah.', 2.6); return; } w[sel] = v; jadi[sel] = false; muncul[sel] = 0; muat(); daftar(); kotor = true; Snd.fx.paper(); if (!T || !T.length) selesai(); }
  function hapusPilihan() { if (beku || w[sel] == null) return; if (tanpaHapus()) { say('Mode Tanpa Penghapus aktif: goresan tidak bisa dihapus.', 2.6); return; } delete w[sel]; jadi[sel] = false; muncul[sel] = 0; tekan = arsir = false; tabur(200, 260, 10, true); muat(); daftar(); if (o.hapus) o.hapus(sel); catat(); kotor = true; Snd.fx.erase(.32); }
  /* siapkan titik rekaman bagian yang sedang digambar */
  function muat() { tg.clearRect(0, 0, W, H); T = null; nk = isi = auto = 0; aturIsi(jadi[sel] ? 1 : 0); if (sel == null || w[sel] == null || jadi[sel]) { kotor = true; return; } T = Wajah.lapis(sel, w[sel], kv()).titik || []; kena = new Uint8Array(T.length / 2); kotor = true; }
  function gores(x0, y0, x1, y1, rad = 17, kr2 = 420) {
    const d = Math.hypot(x1 - x0, y1 - y0); laju = Math.min(1, laju + d * .02); if (!T || jadi[sel] || d < .5) return; tg.strokeStyle = '#000'; tg.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = R(-rad, rad) * .8, b = R(-rad, rad) * .8; tg.globalAlpha = R(.35, .8); tg.lineWidth = R(5, 11); tg.beginPath(); tg.moveTo(x0 + a, y0 + b); tg.lineTo(x1 + a + R(-2, 2), y1 + b + R(-2, 2)); tg.stroke(); } tg.globalAlpha = 1;
    if (Math.random() < .38) tabur(x1, y1, 1, false);
    const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1; for (let i = 0; i < kena.length; i++) { if (kena[i]) continue; const X = T[i * 2], Y = T[i * 2 + 1], t = clamp(((X - x0) * dx + (Y - y0) * dy) / q, 0, 1); if ((X - x0 - dx * t) ** 2 + (Y - y0 - dy * t) ** 2 < kr2) { kena[i] = 1; nk++; } } isi = nk / kena.length; aturIsi(isi / batas()); kotor = true; if (isi >= batas()) selesai();
  }
  function selesai() { jadi[sel] = true; muncul[sel] = 0; T = null; tekan = false; aturIsi(1); Snd.fx.click(); daftar(); kotor = true; if (o.selesai) o.selesai(sel, w[sel]); if (lengkap()) { if (!o.sudah) { o.sudah = true; say('Kertasnya penuh. Kamu bisa menandatangani, atau memperbaiki bagian yang ragu.', 5); } } }
  /* arsir otomatis: tangan bolak-balik melewati titik yang belum tersentuh */
  function otomatis() { if (!T || !T.length) return; const n = kena.length; auto += dt * n * .4; laju = 1; let px = null, py = 0; for (let i = 0, c = 0; i < n && nk < auto && c < 24; i += Math.max(1, n / 320 | 0)) { if (kena[i]) continue; const x = T[i * 2], y = T[i * 2 + 1]; c++; if (px !== null && Math.hypot(x - px, y - py) < 40) gores(px, py, x, y, 9, 90); else gores(x - 4, y - 3, x + 4, y + 3, 9, 90); px = x; py = y; if (!T) return; } }
  function lukis() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(dasar, 0, 0); g.setTransform(SK, 0, 0, SK, 0, 0);
    for (const b of Wajah.URUT) { if (w[b] == null) continue; const hi = hd && hd.l.indexOf(b) >= 0 && hd.l.indexOf(b) <= hd.i, t = hd ? hd.t : 0; if (hi) { g.save(); if (b === 'telinga') g.translate(0, Math.sin(t * 11) * 2.2 * (Math.sin(t * 2.3) > -.2 ? 1 : 0)); else if (b !== 'mata') { const y = b === 'hidung' ? 262 : 352, s = b === 'hidung' ? 1 + .07 * Math.sin(t * 6) : 1 + .16 * Math.abs(Math.sin(t * 4.2)); g.translate(200, y); g.scale(b === 'hidung' ? s : 1, s); g.translate(-200, -y); } }
      const op = b === 'mata' && jadi[b] ? hi ? { gx: [-1, 0, 1, 0][Math.floor(t * 2.4) % 4], gy: 0 } : { gx, gy } : {}, l = Wajah.lapis(b, w[b], kv(), 1, op); if (jadi[b]) { g.globalAlpha = .55 + .45 * Math.min(1, muncul[b]); g.drawImage(l, 0, 0, W, H); } else if (b === sel) { g.globalAlpha = .15; g.drawImage(l, 0, 0, W, H); mg.globalCompositeOperation = 'source-over'; mg.clearRect(0, 0, tmp.width, tmp.height); mg.drawImage(topeng, 0, 0, tmp.width, tmp.height); mg.globalCompositeOperation = 'source-in'; mg.drawImage(l, 0, 0, tmp.width, tmp.height); g.globalAlpha = 1; g.drawImage(tmp, 0, 0, W, H); } else { g.globalAlpha = .15; g.drawImage(l, 0, 0, W, H); } if (hi) g.restore(); }
    if (debu.length) { for (const p of debu) { g.globalAlpha = clamp(p.t / p.m, 0, 1) * (p.tr ? .55 : .42); g.fillStyle = p.tr ? '#b9ae8f' : '#2b2620'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.28); g.fill(); } }
    g.globalAlpha = 1; if (o.coretan) o.coretan(g);
  }
  function tick() {
    if (!aktif) return; if (hd) { hd.t += dt; kotor = true; const i = Math.min(hd.l.length - 1, Math.floor(hd.t / 1.15)); if (i > hd.i) { hd.i = i; Snd.main('x_gores', undefined, { g: .5, dari: R(0, 4), d: .5 }) || Snd.fx.pencil(.32); say(HD[hd.l[i]], 2); } } if (keys.Space) arsirK(); else if (arsir) arsirK(); laju *= Math.pow(.02, dt);
    if (debu.length) { for (let i = debu.length - 1; i >= 0; i--) { const p = debu[i]; p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - Math.min(1, dt * 2.5); if (p.t <= 0) debu.splice(i, 1); } kotor = true; }
    if (!bunyi && Snd.ready && Snd.ada('x_gores')) bunyi = Snd.main('x_gores', Snd.amb, { loop: true, g: 0 });
    if (bunyi) { bunyi.gain(laju > .04 ? Math.min(.9, .15 + laju) : 0, .05); bunyi.rate(.85 + laju * .4); }
    else if (laju > .08) { srl -= dt; if (srl <= 0) { srl = R(.07, .12); Snd.fx.pencil(Math.min(.28, .09 + laju * .18)); } }
    for (const b in muncul) if (jadi[b] && muncul[b] < 1) { muncul[b] = Math.min(1, muncul[b] + dt * 3); kotor = true; } if (kotor) { kotor = false; lukis(); }
  }
  const HD = { mata: 'Matanya bergerak.', telinga: 'Telinganya bergerak.', hidung: 'Hidungnya mengembang.', mulut: 'Mulutnya terbuka.' };
  /* daftar indra yang benar: satu per satu bergerak di atas kertas; mengembalikan lamanya */
  function hidupkan(l) { hd = { t: 0, i: -1, l }; return l.length * 1.15 + .6; }
  const arsirK = () => { if (beku) return; if (w[sel] == null) { if (siapT < now) { siapT = now + 3; say('Pilih dulu salah satu bentuk di sebelah kiri kertas.', 3); } return; } otomatis(); };
  /* mata di kertas bergeser: hanya bila matanya sudah jadi */
  function lirik(x, y) { if (x !== gx || y !== gy) { gx = x; gy = y; kotor = true; } }
  function tanda() { if (!lengkap() || beku) return; beku = true; daftar(); Snd.fx.click(); o.tanda({ ...w }); }
  function cap(t) { const c = el('cap2'); c.textContent = t; c.classList.add('on'); Snd.noise({ f: 180, q: .8, d: .16, g: .9 }); Snd.tone({ f: 90, f2: 44, d: .16, g: .6 }); }
  function key(k) {
    if (!aktif || beku) return; const B = Wajah.BAGIAN, i = B.indexOf(sel); if (/^Digit[1-7]$/.test(k)) pilihTab(B[+k[5] - 1]); else if (k === 'ArrowDown' || k === 'Tab' || k === 'KeyS') pilihTab(B[(i + 1) % 7]); else if (k === 'ArrowUp' || k === 'KeyW') pilihTab(B[(i + 6) % 7]);
    else if (k === 'ArrowRight' || k === 'ArrowLeft' || k === 'KeyD' || k === 'KeyA') { const n = Wajah.NAMA[sel].length, v = w[sel] ?? (/Right|D$/.test(k) ? -1 : 0); pilih((v + (/Right|D$/.test(k) ? 1 : n - 1)) % n); } else if (k === 'Backspace' || k === 'Delete') hapusPilihan(); else if (k === 'KeyT' || k === 'KeyF') { if (!el('bTanya').disabled && !el('bTanya').hidden) o.tanya(sel); } else if (k === 'KeyG' || k === 'KeyE') { if (!el('bTunjuk').disabled && !el('bTunjuk').hidden) o.tunjuk(sel, w[sel]); } else if (k === 'Enter') tanda();
  }
  return { hidupkan, siap, buka, tutup, lepas, tick, key, lirik, cap, catat, daftar, kosongkan() { w = {}; jadi = {}; muat(); daftar(); kotor = true; }, bekukan(v) { beku = v; }, get w() { return w; }, get jadi() { return jadi; }, get sel() { return sel; }, get aktif() { return aktif; }, get beku() { return beku; }, get isi() { return isi; }, set kotor(v) { kotor = v; }, _isi(b, v) { sel = b; w[b] = v; jadi[b] = true; muncul[b] = 1; T = null; daftar(); kotor = true; if (o.selesai) o.selesai(b, v); } };
})();
