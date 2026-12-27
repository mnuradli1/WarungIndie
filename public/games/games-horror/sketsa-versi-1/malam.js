'use strict';
/* Malam: listrik padam, gambarmu keluar dari kertas. Hapus goresannya di dinding, lalu paku lagi kertas itu di papan. */
let N = { gor: [], jejak: [], t: 0 };
const Malam = (() => {
  const K = Cerita.KASUS, PI = Math.PI, JADI = [.35, .5, .7, .86, 1], JML = [3, 4, 5, 5, 6], KURSI = [[1.62, 7.5, PI], [-8, 6.85, PI], [-9, 5, 0], [.7, 1.75, PI], [8, -5.05, PI], [-9.4, .9, PI / 2], [-3.2, 5.9, PI]];
  /* di malam kelima ia memakai wajah lama bergantian; indranya mengikuti pemilik wajah itu */
  const LAMA = [{ mata: true, telinga: true }, { telinga: true, hidung: true }, { mata: true, mulut: true }, { hidung: true, telinga: true, mulut: true }];
  let musik = null, tegang = 0, hb = 0;
  const kini = () => G.kasus[G.hari - 1], indraNyata = () => { const k = kini(), o = {}; for (const b of IND) o[b] = !!k.indra[b] && !(k.hapus && k.hapus[b]); return o; }, coretN = () => { const k = kini(), c = {}; if (G.hari < 5 || k.w.mata !== undefined) for (const b of IND) if (!k.indra[b]) c[b] = 1; return c; };
  const kosongW = () => kini().w.mata === undefined;

  /* ---------- goresan: potongan wajahnya sendiri, tersebar di dinding ---------- */
  const POT = { mata: [104, 178, 96, 104], mulut: [122, 306, 156, 100], telinga: [252, 184, 104, 150], hidung: [140, 208, 120, 124], tanda: [198, 178, 100, 104] };
  function potongan(w, b, id, op) {
    const c = Wajah.kanvas(256, 256), g = c.getContext('2d'); if (w && w[b === 'tanda' ? 'mata' : b] != null) { const [x, y, a, d] = POT[b], k = Math.min(236 / a, 236 / d); g.save(); g.translate(128 - a * k / 2, 128 - d * k / 2); g.scale(k, k); g.beginPath(); g.rect(0, 0, a, d); g.clip(); g.translate(-x, -y); const q = b === 'tanda' ? 'mata' : b; for (let i = 0; i < 4; i++) g.drawImage(Wajah.lapis(q, w[q], w.kepala || 0, 1 + i % 2, op), 0, 0, 400, 500); g.restore(); }
    else { const p = new Wajah.Pensil(g, 40 + id), t = []; for (let i = 0; i < 90; i++) { const a = i * .8 + id, r = 26 + i * .85; t.push([128 + Math.cos(a) * r * 1.1 + p.j(16), 128 + Math.sin(a * 1.03) * r * .9 + p.j(16)]); } p.garis(t, 3.4, .95); p.garis(t.slice(30), 2.4, .8); }
    const p = new Wajah.Pensil(g, 90 + id); for (let i = 0; i < 7; i++) { const x = 20 + p.r() * 200, y = 20 + p.r() * 210; p.garis([[x, y], [x + 30 + p.j(30), y + p.j(24)]], 1.6, .5); } const l = Wajah.kanvas(256, 256), q = l.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#bdb6a6'; q.fillRect(0, 0, 256, 256); return { hitam: c, putih: l, n: 0 };
  }
  /* mata di dinding melirik ke arahmu, tapi hanya bergerak saat tidak kamu lihat */
  function lirikGor() { N.lk = (N.lk || 0) - dt; if (N.lk > 0 || kosongW()) return; N.lk = .5; for (const g of N.gor) { if (g.hapus || g.cermin || g.p > 0 || g.i % 5 && g.i % 5 !== 4 || dist(g.x, g.z, P.x, P.z) > 9) continue; const lihat = Kantor.inV(g.x + g.nx * .5, g.z + g.nz * .5) && Math.abs(wrap(Math.atan2(g.x - P.x, -(g.z - P.z)) - P.yaw)) < 1.05; if (lihat) continue; const sisi = (P.x - g.x) * g.nz - (P.z - g.z) * g.nx, gx = sisi > .5 ? 1 : sisi < -.5 ? -1 : 0; if (gx === (g.gx ?? 0)) continue; g.gx = gx; g.s = potongan(kini().w, 'mata', g.i, { gx, gy: 0 }); } }
  /* bekas penghapus: sapuan yang makin rapat mengikuti kemajuan */
  function gosok(g) { const s = g.s, k = Math.floor(g.p * 46); while (s.n < k) { const t = s.n / 46, y = 14 + ((s.n * 19) % 46) / 46 * 232; for (const c of [s.hitam, s.putih]) { const q = c.getContext('2d'); q.globalCompositeOperation = 'destination-out'; q.lineWidth = 17 + t * 12; q.lineCap = 'round'; q.globalAlpha = .55 + t * .45; q.beginPath(); q.moveTo(R(-6, 60), y + R(-9, 9)); q.lineTo(R(196, 262), y + R(-16, 16)); q.stroke(); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; } s.n++; } }
  function pilihGor(h, n) {
    let L = World.GOR.filter(g => Geo.inRoom(g[1] + g[4] * .5, g[3] + g[5] * .5)).sort(() => Math.random() - .5); const out = []; if (h === 1) out.push(World.GOR.find(g => g[0] === 'g11')); for (const min of [6.5, 4.6, 3]) for (const g of L) { if (out.length >= n) break; if (out.includes(g) || h > 1 && g[0] === 'g11' && out.length < n - 1) continue; if (out.every(q => dist(q[1], q[3], g[1], g[3]) > min && q[6] !== g[6])) out.push(g); }
    const w = kosongW() ? null : kini().w, U = ['mata', 'mulut', 'telinga', 'hidung', 'tanda']; return out.slice(0, n).map((g, i) => ({ id: g[0], x: g[1], y: g[2], z: g[3], nx: g[4], nz: g[5], n: g[6], p: 0, i, hapus: false, s: potongan(w, U[i % 5], i) }));
  }
  function lukisGor(g, senter) {
    if (g.hapus) return; if (!Kantor.inV(g.x + g.nx * .5, g.z + g.nz * .5) || (cam.x - g.x) * g.nx + (cam.z - g.z) * g.nz < .05) return; if (Math.abs(wrap(Math.atan2(g.x - cam.x, -(g.z - cam.z)) - cam.yaw)) > 1.35 && dist(cam.x, cam.z, g.x, g.z) > 1) return; const t = Kantor.terang(g.x, g.y, g.z, senter), d = dist(cam.x, cam.z, g.x, g.z), tx = g.nz, tz = -g.nx, k = g.cermin ? .03 : .56, T1 = clamp((t - .25) / .25, 0, 1), jit = (Tinta.fr % 3 - 1) * .004; gosok(g);
    const a = [g.x - tx * k + g.nx * .012 + tx * jit, g.y + k, g.z - tz * k + g.nz * .012 + tz * jit], u = [tx * k * 2, 0, tz * k * 2], v = [0, -2 * k, 0], n = d < 2.4 ? 5 : d < 6 ? 3 : 2; if (T1 > .02) Tinta.petak(g.s.hitam, a, u, v, T1, n); if (T1 < .98) Tinta.petak(g.s.putih, a, u, v, (1 - T1) * clamp(.85 - d / 20, .25, .8), n);
  }

  /* ---------- memulai malam ---------- */
  function mulai(lanjut) {
    const h = G.hari, k = kini(); G.fase = 'malam'; if (!lanjut) { G.hapus = null; } if (!G.kebiasaan) G.kebiasaan = { sembunyi: {}, lari: 0 }; simpan(); Kantor.kosongkan(); Kantor.lepas(); Kantor.vm(null); E.setAtt(mut().redup ? .68 : 1, mut().redup ? .022 : 0); World.BERKAS.forEach((b, i) => Kantor.pasang({ m: World.S.dyn.map, x: b.x, y: b.y, z: b.z, ry: b.ry, kapan: () => i < G.hari && !G.berkas.includes(i + 1) })); World.setSiang(false); tutupSemua(false); for (const d of W.doors) if (d.leaf && !d.gerbang && Math.random() < .3) { d.open = true; d.sw = 1; } isiPapan(h - 1);
    const pulang = h === 5 && G.pilih === 'kosong' && G.berkas.length === 4, n = pulang ? 0 : Math.min(World.GOR.length, Math.max(2, JML[h - 1] + dif().gor + (mut().panjang ? 2 : 0))); const indra = kosongW() ? { mata: false, telinga: false, hidung: false, mulut: false } : indraNyata();
    let favId = null, favCount = 0;
    if (h >= 2 && G.kebiasaan.sembunyi) for (const id in G.kebiasaan.sembunyi) { const v = G.kebiasaan.sembunyi[id] || 0; if (v > favCount) { favCount = v; favId = id; } }
    const adapt = { favId: favCount >= 2 ? favId : null, favCount, sprintBias: h >= 2 ? clamp(((G.kebiasaan.lari || 0) - 10) / 18, 0, 1) : 0 };
    N = { t: 0, gor: pilihGor(h, n), pulang, senter: true, grafit: 0, jejak: [], jn: 0, napas: 1, tahan: false, hid: null, murka: false, usai: false, kejar: 0, kosong: G.salah.filter(i => i < h).map((_, i) => { const c = KURSI[(i * 3 + h) % KURSI.length]; return { x: c[0], z: c[1], ry: c[2], tunduk: .45, noleh: 0, t: 0, cd: 0, pindah: R(24, 40) }; }), tiruan: Cerita.TIRUAN[h - 1], near: 0, guncang: 0, petir: R(26, 50), ketukJ: R(34, 62), ev: {}, terhapus: [], fl: 1, flK: 1, flT: 0, tatap: 0, cuci: 0, sesak: 0, adapt }; N.sisa = N.gor.length;
    document.body.classList.remove('cer');
    if (h === 5 && G.pilih === 'yanto') { N.khusus = ['y_tolong', 'y_tolong2', 'm_s0', 'y_tolong3']; } if (pulang) siapPulang();
    Rupa.atur(kosongW() ? { kepala: 0 } : { ...k.w }, { jadi: JADI[h - 1], coret: coretN(), hapus: k.hapus }); const s = Sosok.buat({ x: World.PAPAN.x, z: 2.3, ry: PI, indra, w: k.w }); siapBingkai(); if (h === 3) siapCermin();
    Object.assign(P, { x: World.RANJANG.x - .3, z: .42, y: .9, yaw: h === 1 ? -.8 : PI * .82, pitch: .05, sp: 0, cr: 0 }); G.jongkok = false; $('#buta').style.opacity = G.hilang.mata ? 1 : 0; Snd.budek(G.hilang.telinga ? .55 : 0); Kantor.akustik(false); Snd.fx.drop(); Suasana.malam(0); musik = musik || Snd.score(); tegang = 0; kabur = 0; kaburKe = 1; gelap.v = .7; milik.s = '';
    const C = [[`Malam ${Cerita.KE[h - 1]}`, pulang ? 'Kertas kelima kosong. Ia akan memakai wajah-wajah lama, bergantian.\nCari empat lembar mereka di dinding. Tulis nama mereka.' : jelas(indra, k), pulang ? 8 : 9, null, g => { g.fillStyle = '#e2dabf'; g.fillRect(0, 0, 600, 750); g.save(); g.translate(28, 25); g.scale(1.36, 1.4); if (!kosongW()) for (let i = 0; i < 2; i++) Wajah.gambar(g, k.w, { coret: coretN(), hapus: k.hapus }); g.restore(); }]]; if (h === 1) C.push(['', 'Tengah malam, listrik padam.\nDi papan, kertasnya masih ada. Gambarnya tidak.', 5.5]);
    cards(C, () => { kabur = 0; lock(); bangun(true); });
  }
  function jelas(indra, k) {
    if (kosongW()) return 'Kertasnya kosong, jadi ia tidak punya apa-apa. Tidak melihat, tidak mendengar.\nIa akan berjalan dan meraba sampai menemukan wajah. Wajahmu.'; const ya = IND.filter(b => indra[b]), tidak = IND.filter(b => !indra[b]), S1 = { mata: 'Ia punya mata. Ia melihat cahaya lampumu.', telinga: 'Ia punya telinga. Ia mendengar langkahmu.', hidung: 'Ia punya hidung. Ia mengikuti grafit di jarimu.', mulut: 'Ia punya mulut. Ia memanggil dengan suara orang lain.' };
    return ya.map(b => S1[b]).join('\n') + (tidak.length ? `\n${ya.length ? '\n' : ''}Meleset: ${tidak.join(', ')}. Yang itu tidak berfungsi.` : '');
  }
  /* bingkai sosok dibuat sedikit demi sedikit supaya tidak ada sentakan */
  let antre = []; function siapBingkai() { antre = []; for (const j of ['jalan', 'diam', 'kejar', 'tulis']) for (let i = 0; i < Rupa.JML[j]; i++) antre.push([j, i, false]); for (const j of ['jalan', 'tulis', 'diam']) for (let i = 0; i < Rupa.JML[j]; i++) antre.push([j, i, true]); const u = antre; (function kerja() { if (u !== antre || !antre.length) return; if (mode === 'pause') { setTimeout(kerja, 240); return; } const a = performance.now(); while (antre.length && performance.now() - a < 14) Rupa.bingkai(...antre.shift()); setTimeout(kerja, mode === 'play' ? 60 : 8); })(); }

  function bangun(awal) {
    const h = G.hari; if (awal) {
      if (h === 1) {
        if (!store.get('ob', false)) { N.obOn = 1; N.obT = 0; N.obSenter = 0; N.obAksi = 0; ob('[F] Senter · dengarkan langkah & pintu'); }
        after(1.6, () => say('Ada bunyi pensil di luar. Pelan, tidak berhenti.', 4)); after(6.4, () => { if (!N.gor[0].hapus) say('Di dinding kamar ini ada goresan baru. Tahan E untuk menghapusnya.', 5); }); after(12.5, () => { if (did('senter')) say('F untuk lampu, C untuk jongkok, J untuk denah.', 5); });
      }
      else if (N.pulang) after(1.5, () => say('Empat lembar, empat nama. Berkasnya ada di buku catatan.', 5)); else after(1.4, () => say(h === 5 ? 'Malam terakhir.' : ['', 'Pensilnya mulai lagi.', 'Bunyinya lebih cepat dari kemarin.', 'Kali ini ada yang ikut bernapas.'][h - 1], 3)); if (h > 1) after(R(7, 10), () => lepas()); if (h >= 4 && !kosongW() && h < 5) N.ev.sendiri = R(80, 110);
    }
  }
  /* ia turun dari papan */
  function lepas() { const m = Sosok.m; if (!m || m.st !== 'lahir') return; m.st = 'ronda'; m.tampak = true; m.plan = []; const qs = Snd.once(m.x, 1.4, m.z, { ref: 3 }, 5); Snd.main('x_selip', qs, { g: 1.2 }) || Snd.fx.paper(); bunyi('kertas robek di ruang gambar', m.x, m.z, 3); if (N.jebak) return; if (G.hari === 4) pasangJebak(); }
  /* malam keempat: salah satu bunyi goresan ternyata sosok itu sendiri */
  function pasangJebak() { const g = N.gor.filter(q => !q.hapus && dist(q.x, q.z, P.x, P.z) > 8).sort((a, b) => dist(b.x, b.z, P.x, P.z) - dist(a.x, a.z, P.x, P.z))[1] || null; if (!g) return; const m = Sosok.m; N.jebak = g; m.st = 'mundur'; m.lamaM = 60; m.t = 0; m.plan = [{ x: g.x + g.nx * .62, z: g.z + g.nz * .62 }]; m.sasaran = g; }

  /* ---------- bunyi yang dibuat pemain ---------- */
  const bising = (x, z, r, k) => {
    if (k === 'langkah' && r >= 10 && G) { G.kebiasaan = G.kebiasaan || { sembunyi: {}, lari: 0 }; G.kebiasaan.lari = (G.kebiasaan.lari || 0) + 1; }
    if (N.obOn && (k === 'pintu' || k === 'hapus')) N.obAksi = 1;
    Sosok.dengar(x, z, r, k);
  };

  /* ---------- sasaran ---------- */
  function sasaran() {
    const L = []; if (seq || N.usai || lompat) return L; for (const h of W.hides) L.push({ x: h.x, y: h.ty === 'lemari' ? 1.2 : .72, z: h.z, r: h.ty === 'lemari' ? 1.7 : 1.75, c: .74, t: 'Sembunyi ' + { lemari: 'di lemari', meja: 'di kolong meja', dipan: 'di kolong dipan', konter: 'di balik meja piket' }[h.ty], f: () => masuk(h) });
    for (const g of N.gor) if (!g.hapus) { if (g.cermin) L.push({ x: g.x, y: g.y, z: g.z, r: 1.9, c: .8, pri: .3, t: 'Tahan: tatap titik di cermin', bar: () => g.p, tahan: d => tatap(g, d), lepas: () => { N.tatap = 0; } }); else L.push({ x: g.x, y: g.y, z: g.z, r: 1.75, c: .72, pri: .3, t: 'Tahan: hapus goresan', bar: () => g.p, tahan: d => hapusGor(g, d) }); }
    if (N.lembar) for (const l of N.lembar) if (!l.beres) L.push({ x: l.x, y: l.y, z: l.z, r: 1.9, c: .74, pri: .3, t: 'Tulis namanya', f: () => tulisNama(l) });
    Cerita.BERKAS.forEach((_, i) => { if (i < G.hari && !G.berkas.includes(i + 1)) { const b = World.BERKAS[i]; L.push({ x: b.x, y: b.y, z: b.z, r: 1.8, c: .8, pri: .25, t: 'Ambil berkas pegawai', f: () => { G.berkas.push(i + 1); G.berkas.sort(); simpan(); Snd.fx.paper(); bacaBerkas(i + 1); } }); } });
    for (const c of World.CUCI) if (N.grafit > 0 && !kosongW()) L.push({ x: c.x, y: c.y, z: c.z, r: 1.9, c: .72, pri: .1, t: `Tahan: cuci tangan di ${c.n}`, bar: () => N.cuci || 0, tahan: d => cuci(d, c), lepas: () => { N.cuci = 0; } });
    if (N.ev.telp > 0) L.push({ x: World.TELEPON.x, y: World.TELEPON.y, z: World.TELEPON.z, r: 2, c: .72, pri: .3, t: 'Angkat telepon', f: angkat }); if (N.ev.kertas) L.push({ x: N.ev.kertas.x, y: .05, z: N.ev.kertas.z, r: 1.9, c: .7, pri: .3, t: 'Ambil kertas', f: ambilKertas });
    const siap = N.sisa === 0 && (!N.pulang || N.nama === 4); if (siap) L.push({ x: World.PAPAN.x, y: 1.5, z: World.PAPAN.z, r: 1.9, c: .7, pri: .4, t: N.pulang ? 'Tahan: paku kertas kosong' : 'Tahan: paku kembali kertasnya', bar: () => N.paku || 0, tahan: d => paku(d), lepas: () => { N.paku = Math.max(0, (N.paku || 0) - dt * .3); } }); else if (!kosongW() && G.hari < 5 && !kini().hapus && Sosok.m.st !== 'lahir') L.push({ x: World.PAPAN.x, y: 1.5, z: World.PAPAN.z, r: 1.8, c: .74, t: 'Hapus satu bagian dari gambar', f: penghapus });
    pintuList(L, bising); return L;
  }
  function hapusGor(g, d) {
    g.p = Math.min(1, g.p + d / dif().hapus); N.hp = (N.hp || 0) - d; P.sp = 0; if (N.hp < 0) { N.hp = .38; Snd.noise({ f: R(1100, 1900), f2: R(700, 1000), q: .9, a: .06, d: .3, g: .34 }); N.hb = (N.hb || 0) + 1; if (N.hb % 2 === 0) bising(g.x, g.z, 6.5, 'hapus'); } if (g.p >= 1) selesaiGor(g);
  }
  function selesaiGor(g) {
    g.hapus = true; g.pudar = 0; N.terhapus.push(g); N.sisa--; if (!g.cermin) N.grafit = 1; Snd.tone({ f: 196, f2: 130, d: 1.4, a: .02, g: .16 }); Snd.main('x_selip', undefined, { g: .35, rate: .7 }); prompt(''); const m = Sosok.m;
    if (N.sisa > 0) { say(N.sisa === 1 ? 'Tinggal satu.' : `Hilang satu. Tinggal ${N.sisa}.`, 2.6); if (!g.cermin && did('grafit') && m.indra.hidung) after(3, () => say('Jarimu hitam oleh grafit. Baunya tertinggal di lantai.', 4)); if (m.st === 'lahir') { N.ev.lahir = now + 5; after(3.4, () => say('Bunyi pensilnya berhenti.', 3)); after(6.6, sekilas); } else { Sosok.rasa(g.x + g.nx, g.z + g.nz); if (did('rasa')) after(2.6, () => say('Ia merasakannya. Jangan lama-lama di sini.', 3.4)); } } else marah();
  }
  /* pertemuan pertama: ia melintas di ujung lorong, dan memang berjalan di sana */
  function sekilas() { const m = Sosok.m; if (!m || m.st !== 'lahir') return; const ki = P.x > -1, x0 = ki ? -7.4 : 9.6; if (kosongRuang() === 'Lorong utara' && dist(P.x, P.z, x0, -2.1) < 9) { after(1, sekilas); return; } m.st = 'mundur'; m.tampak = true; m.lamaM = 13; m.t = 0; m.x = x0; m.z = -2.1; m.ry = ki ? PI / 2 : -PI / 2; m.plan = [ki && P.z > -1.2 && P.x > 5 ? { x: 7.6, z: -2.1 } : { x: ki ? 2 : -4.1, z: -2.1 }, ki ? { x: -4.1, z: -2.1 } : { x: 4.1, z: -2.1 }, { x: ki ? -4.1 : 4.1, z: 5.4 }]; m.wait = 0; Snd.duck(3.5); bunyi('pensil diseret di lorong utara', m.x, m.z, 3.4); after(3.2, () => say('Sesuatu berjalan di lorong. Tipis sekali.', 3.6)); after(15, () => { if (did('jurus')) say('Hapus goresan yang lain. Tempatnya ditandai di denah, tekan J.', 4.6); }); }
  function marah() { N.murka = true; Sosok.marah(); Snd.fx.sting(opt.soft ? .2 : .55); say(N.pulang ? 'Semua namanya sudah tertulis. Paku kertas kosongnya di papan.' : 'Dindingnya bersih. Paku kembali kertasnya di papan ruang gambar.', 5); bunyi('pensilnya mengamuk', Sosok.m.x, Sosok.m.z, 3); N.guncang = .6; }
  function paku(d) { if (!N.paku) N.paku = .001; N.paku += d / 2.8; P.sp = 0; N.pk = (N.pk || 0) - d; if (N.pk < 0) { N.pk = .55; Snd.fx.knock(null, 1); bising(P.x, P.z, 14, 'paku'); } if (N.paku >= 1) fajar(); }
  function cuci(d, c) { N.cuci = (N.cuci || 0) + d / 2; N.cc = (N.cc || 0) - d; if (N.cc < 0) { N.cc = .3; Snd.noise({ f: R(1600, 2600), q: .6, a: .08, d: .4, g: .3 }); bising(c.x, c.z, 5, 'air'); } if (N.cuci >= 1) { N.cuci = 0; N.grafit = 0; N.jn++; say('Bersih. Jejaknya putus di sini.', 2.6); } }

  /* ---------- menghapus satu bagian dari kertas ---------- */
  function penghapus() {
    const m = Sosok.m, a = IND.filter(b => m.indra[b]); if (!a.length) { say('Tidak ada yang tersisa untuk dihapus.', 2.4); return; } read(`<h3>Penghapus</h3><p>Kamu bisa menghapus satu bagian dari kertas ini. Malam ini ia kehilangannya. Besok, saksimu juga.</p><div id="hps"></div><small>Tekan E untuk pergi tanpa menghapus</small>`);
    for (const b of a) { const q = document.createElement('button'); q.textContent = { mata: 'Hapus matanya', telinga: 'Hapus telinganya', hidung: 'Hapus hidungnya', mulut: 'Hapus mulutnya' }[b]; q.onclick = e => { e.stopPropagation(); hapusBagian(b); unread(); }; $('#hps').append(q); }
  }
  function hapusBagian(b) { const k = kini(), m = Sosok.m; k.hapus = { ...(k.hapus || {}), [b]: 1 }; G.hapus = b; G.nHapus++; m.indra[b] = false; m.raba = !IND.some(q => m.indra[q]); if (m.st === 'kejar' && m.sebab === b) Sosok.usir(8); Rupa.atur({ ...k.w }, { jadi: JADI[G.hari - 1], coret: coretN(), hapus: k.hapus }); siapBingkai(); simpan(); for (let i = 0; i < 6; i++) Snd.noise({ f: R(900, 1700), d: .22, g: .4, t: i * .16 }); const qe = Snd.once(m.x, 1.5, m.z, { ref: 5, send: .8 }, 6); Snd.main('x_erang', qe, { g: 1 }) || Snd.voice('uuuh', 95, qe, { step: .45, g: .7 }); bunyi('erangan parau dari jauh', m.x, m.z, 2.6); after(.8, () => say({ mata: 'Matanya hilang dari kertas. Di suatu tempat, ia berhenti berjalan lurus.', telinga: 'Telinganya hilang dari kertas. Ia tidak menoleh lagi.', hidung: 'Hidungnya hilang dari kertas. Ia berhenti mengendus.', mulut: 'Mulutnya hilang dari kertas. Kantornya jadi terlalu sepi.' }[b], 5)); }

  /* ---------- sembunyi ---------- */
  function masuk(h) { N.hid = h; N.ht = 0; N.keluar = { x: P.x, z: P.z }; N.senterLama = N.senter; G.kebiasaan = G.kebiasaan || { sembunyi: {}, lari: 0 }; G.kebiasaan.sembunyi[h.id] = (G.kebiasaan.sembunyi[h.id] || 0) + 1; simpan(); Sosok.masuk(h); N.senter = false; G.jongkok = false; P.cr = 0; P.x = h.x; P.z = h.z; P.y = h.y; P.yaw = h.yaw; P.pitch = 0; $('#celah').className = h.ty; Kantor.vm(null); Kantor.akustik(true); Snd.noise({ f: 700, d: .25, g: .25 }); if (h.ty === 'lemari') Snd.fx.creak(Snd.once(h.x, 1, h.z, { ref: .8 }, 2)); bising(h.ex, h.ez, 2.4, 'sembunyi'); if (did('sembunyi')) say('Tahan Spasi untuk menahan napas. E untuk keluar.', 4.4); }
  function keluar() { const h = N.hid; if (N.ht < .5) return; N.hid = null; N.tahan = false; P.x = h.ex; P.z = h.ez; P.y = 1.3; P.pitch = 0; $('#celah').className = ''; Kantor.akustik(false); Snd.noise({ f: 700, d: .2, g: .25 }); bising(P.x, P.z, 2.6, 'keluar'); N.senter = N.senterLama; }

  /* ---------- kejadian ---------- */
  function siapCermin() { const c = World.CERMIN, g = N.gor[N.gor.length - 1]; Object.assign(g, { id: 'cermin', x: c.x, y: c.y, z: c.z + .02, nx: 0, nz: 1, n: 'cermin', cermin: true }); const c1 = Wajah.kanvas(64, 64), q = c1.getContext('2d'); q.fillStyle = '#0c0a09'; q.beginPath(); q.arc(32, 32, 26, 0, 7); q.fill(); g.s = { hitam: c1, putih: c1, n: 1e9 }; }
  /* menatap satu titik cukup lama membuat wajah sendiri terlihat asing; di sini wajahnya memang berubah */
  function tatap(g, d) { N.tatap = Math.min(1, (N.tatap || 0) + d * 2.4); g.p = Math.min(1, g.p + d / 15); P.sp = 0; if (g.p > .55 && !N.ev.c1) { N.ev.c1 = 1; ucap('m_s2', null, { bisik: true, g: .5, lapis: true, teks: 'Kurang mirip.' }); } if (g.p > .93 && !N.ev.c2) { N.ev.c2 = 1; Snd.fx.drop(); } if (g.p >= 1) { N.tatap = 0; selesaiGor(g); after(.6, () => say('Cerminnya kosong sebentar, lalu kamu kembali ada di sana.', 4)); } }
  /* ia memeriksa tempat sembunyimu: wajahnya ikut masuk. Lemari dari samping, meja dari atas dan terbalik, dipan rebah di lantai */
  let itK = null, itS = ''; function wajahIntip() {
    const m = Sosok.m, h = N.hid; if (!h || !m || m.st !== 'periksa' || m.hs !== h || kosongW() && !N.pulang) return; const w = m.w, hp = kini().hapus, id = JSON.stringify([w, hp, m.indra]); if (id !== itS) { itS = id; itK = Wajah.kanvas(560, 700); const g = itK.getContext('2d'); g.scale(1.4, 1.4); for (let i = 0; i < 2; i++) Wajah.gambar(g, w, { isi: '#8f866f', coret: N.pulang ? null : coretN(), hapus: N.pulang ? null : hp, seed: 2 + i }); }
    const g = Tinta.g, W2 = Tinta.W, H2 = Tinta.H, t = m.t, u = clamp((t - .5) / 1.5, 0, 1) * clamp((4.5 - t) / .7, 0, 1), k = u * u * (3 - 2 * u); if (k <= 0) return; const sz = H2 * 1.02, ww = sz * .8, gy = Math.sin(now * 1.3) * 4; g.save(); g.globalAlpha = .34 + k * .5; if (h.ty === 'lemari') { g.translate(W2 * (1.32 - .74 * k), H2 * .52 + gy); g.rotate(.1 - .08 * k); } else if (h.ty === 'dipan') { g.translate(W2 * (1.4 - .82 * k), H2 * .6 + gy); g.rotate(-Math.PI / 2 + .06); } else { g.translate(W2 * .54, H2 * (-.62 + .96 * k) + gy); g.rotate(Math.PI - .07); } g.drawImage(itK, -ww / 2, -sz / 2, ww, sz); g.restore();
  }
  let cerK = null; function lukisCermin(g) {
    const k = N.tatap || 0; if (k <= 0) return; const c = Tinta.g, W2 = Tinta.W, H2 = Tinta.H, u = g.p; if (!cerK) { const mk = (w, o) => { const q = Wajah.kanvas(400, 500), z = q.getContext('2d'); Wajah.gambar(z, w, { isi: '#7d6a55', ...o }); Wajah.gambar(z, w, o || {}); return q; }, a = G.diri, b = kini().w; cerK = [mk(a, { hapus: G.hilang }), mk({ ...a, mata: b.mata }, { hapus: G.hilang }), mk({ ...a, mata: b.mata, mulut: b.mulut, kepala: b.kepala }), mk({ ...b, mulut: 3 }), mk(a, { hapus: G.hilang, tutup: true })]; }
    c.save(); c.globalAlpha = k; c.fillStyle = '#060708'; c.fillRect(0, 0, W2, H2); const h = H2 * .92, w = h * .8, x = W2 / 2 - w / 2 + Math.sin(now * .7) * 3, y = H2 * .04 + Math.sin(now * 1.1) * 3; const L = [[0, 1], [1, clamp((u - .22) / .2, 0, 1)], [2, clamp((u - .5) / .22, 0, 1)], [3, clamp((u - .93) / .03, 0, 1)]]; for (const [i, a] of L) if (a > 0) { c.globalAlpha = k * a; c.drawImage(cerK[i], x, y, w, h); } if (u > .36 && u < .374 || u > .7 && u < .712) { c.globalAlpha = k; c.drawImage(cerK[4], x, y, w, h); }
    c.globalAlpha = k; const gr = c.createRadialGradient(W2 / 2, H2 * .47, H2 * (.3 - u * .12), W2 / 2, H2 * .47, H2 * (.62 - u * .16)); gr.addColorStop(0, 'rgba(6,7,8,0)'); gr.addColorStop(1, 'rgba(6,7,8,1)'); c.fillStyle = gr; c.fillRect(0, 0, W2, H2); c.fillStyle = '#0a0a0a'; c.beginPath(); c.arc(W2 / 2, H2 * .4, 5 * W2 / 1280, 0, 7); c.fill(); c.restore();
  }
  function telepon() { const e = N.ev; if (e.telp === undefined && G.hari === 3 && N.t > 62 && Sosok.m.st !== 'kejar' && !N.hid) { e.telp = 34; e.dering = 0; } if (!(e.telp > 0)) return; e.telp -= dt; e.dering -= dt; if (e.dering < 0) { e.dering = 3.4; const T = World.TELEPON, s = Snd.once(T.x, T.y, T.z, { ref: 3.4, send: .7 }, 4); for (let k = 0; k < 2; k++) for (let i = 0; i < 11; i++) { Snd.tone({ f: 1180, d: .07, g: .34, t: k * .75 + i * .05, to: s }); Snd.tone({ f: 1490, d: .06, g: .2, t: k * .75 + i * .05 + .025, to: s }); } bunyi('telepon berdering di ruang depan', T.x, T.z, 2.4); if (did('telp')) after(1.5, () => say('Bilik telepon Lilis pasti sudah tutup jam segini.', 3.6)); const m = Sosok.m; if (m.indra.telinga && ['ronda', 'cari'].includes(m.st)) Sosok.curiga(T.x, 6.2, 'telinga'); } }
  function angkat() { N.ev.telp = 0; Snd.fx.click(); const T = World.TELEPON, m = Sosok.m; urut([.8, ['m_t0', { x: T.x, y: 1.4, z: T.z }, { ref: 1, rate: .96 }], .7, ['m_s3', null, { bisik: true, g: .55 }], .2, () => { const r = Geo.inRoom(m.x, m.z); say(`Napas di telepon sama dengan napas dari ${r ? r.n.toLowerCase() : 'lorong'}.`, 4.5); return 0; }]); seq.kunci = false; }
  function kertasBawahPintu() { const e = N.ev; if (e.kt || G.hari !== 2 || N.t < 55 || N.hid || Sosok.m.st === 'kejar') return; const r = Geo.inRoom(P.x, P.z); if (!r) return; const d = r.doors.filter(q => q.leaf && !q.open && !q.lock && dist(q.x, q.z, P.x, P.z) > 1.4)[0]; if (!d) return; e.kt = 1; const L = d.ax === 'x', x = d.x + (L ? 0 : Math.sign(P.x - d.x) * .6), z = d.z + (L ? Math.sign(P.z - d.z) * .6 : 0); Snd.duck(3); const qs = Snd.once(d.x, .1, d.z, { ref: 2.4 }, 5); Snd.main('x_selip', qs, { g: 1.2 }) || Snd.fx.drag(qs, .3); bunyi('kertas diselipkan di bawah pintu', d.x, d.z, 3); after(1.1, () => { const t = Art.lembar(G.diri, { hapus: { mata: 1 } }); e.kertas = { x, z, o: Kantor.pasang({ m: World.mk(q => q.quad([-.2, 0, .26], [.2, 0, .26], [.2, 0, -.26], [-.2, 0, -.26], t, { ds: true })), x, y: .02, z, ry: .3 }) }; }); }
  function ambilKertas() { const e = N.ev; e.kertas.o.kapan = () => false; e.kertas = null; read('<canvas id="bkF" width="400" height="500" style="float:none;display:block;width:min(320px,70vw);margin:0 auto 12px"></canvas><p class="tl" style="text-align:center">Tinggal matanya. Boleh pinjam?</p><small>Tekan E untuk menutup</small>'); const g = $('#bkF').getContext('2d'); g.fillStyle = '#efe8d2'; g.fillRect(0, 0, 400, 500); Wajah.gambar(g, G.diri, { hapus: { ...G.hilang, mata: 1 } }); }
  /* malam keempat: bagian yang meleset ia gambar sendiri */
  function gambarSendiri() { const e = N.ev; if (!(e.sendiri > 0)) return; e.sendiri -= dt; if (e.sendiri > 0) return; const k = kini(), m = Sosok.m, b = IND.find(q => !k.indra[q] && !(k.hapus && k.hapus[q])); if (!b || ['kejar', 'tulis', 'berbalik'].includes(m.st)) { if (b) e.sendiri = 5; return; } k.indra[b] = true; m.indra[b] = true; m.raba = false; Rupa.atur({ ...k.w }, { jadi: JADI[G.hari - 1], coret: coretN(), hapus: k.hapus }); siapBingkai(); Snd.duck(2.5); const qk = Snd.once(m.x, 1.5, m.z, { ref: 6, send: .8 }, 5); Snd.main('x_kalap', qk, { d: 3.4, g: 1 }) || Snd.fx.drag(qk, .5); bunyi('goresan kasar menggila', m.x, m.z, 2.6); say({ mata: 'Ia tidak sabar. Matanya ia gambar sendiri.', telinga: 'Ia tidak sabar. Telinganya ia gambar sendiri.', hidung: 'Ia tidak sabar. Hidungnya ia gambar sendiri.', mulut: 'Ia tidak sabar. Mulutnya ia gambar sendiri.' }[b], 5); }
  /* ketukan halus di kaca jendela hujan saat suasana sunyi (hanya suasana, bukan serangan) */
  function ketukJendela() {
    if (G.hari < 2 || G.hari >= 5 || N.hid || !Sosok.m || Sosok.m.st === 'kejar' || !W.jendela || !W.jendela.length) return;
    N.ketukJ -= dt; if (N.ketukJ > 0) return;
    const j = W.jendela.find(q => { const mx = (q.p[0][0] + q.p[1][0]) / 2, mz = (q.p[0][2] + q.p[1][2]) / 2; const d = dist(mx, mz, P.x, P.z); return d > 1.8 && d < 7.5 && !Geo.wallBlocked(P.x, P.z, mx, mz); });
    if (!j) { N.ketukJ = 8; return; }
    N.ketukJ = R(55, 95);
    const jx = (j.p[0][0] + j.p[1][0]) / 2, jz = (j.p[0][2] + j.p[1][2]) / 2;
    Snd.fx.tapGlass(Snd.once(jx, 1.6, jz, { ref: 2.2, send: .55 }, 3), 3, .28);
    bunyi('ketukan pelan di kaca jendela', jx, jz, 2.4);
  }

  /* yang salah tangkap: duduk di kantor, tidak punya wajah, takut cahaya */
  function urusKosong() {
    for (const k of N.kosong) {
      const d = dist(k.x, k.z, P.x, P.z), los = d < 7 && !Geo.blocked(P.x, P.z, k.x, k.z, 1.3); k.cd = Math.max(0, k.cd - dt); let kena = false; if (los && N.senter && d < 5.5) { const a = Math.abs(wrap(Math.atan2(k.x - P.x, -(k.z - P.z)) - P.yaw)); kena = a < .3; }
      if (kena && k.cd <= 0) { k.t += dt; k.tunduk = Math.max(-.1, k.tunduk - dt * .7); k.noleh += (clamp(wrap(Math.atan2(P.x - k.x, P.z - k.z) - k.ry), -1.3, 1.3) - k.noleh) * dt * 2.4; if (k.t > 1.25) { k.t = 0; k.cd = 22; Snd.main('x_erang', Snd.once(k.x, 1.2, k.z, { ref: 3, send: .6 }, 6), { g: 1.25 }) || Snd.voice('mmmuuu', 120, Snd.once(k.x, 1.2, k.z, { ref: 3 }, 4), { step: .5 }); bunyi('ia mengerang lewat kulitnya', k.x, k.z, 3); if (did('kosong')) after(1.6, () => say('Orang yang salah tangkap. Jangan sorot wajahnya.', 4)); after(1.1, () => { const m = Sosok.m; if (m && !['kejar', 'lahir', 'mundur', 'tulis'].includes(m.st)) Sosok.curiga(k.x + Math.sin(k.ry) * .9, k.z + Math.cos(k.ry) * .9, 'telinga'); }); } } else { k.t = Math.max(0, k.t - dt); k.tunduk = Math.min(.45, k.tunduk + dt * .25); if (!los) k.noleh *= 1 - Math.min(1, dt); }
      k.pindah -= dt; if (k.pindah < 0) { if (d > 3 && !los) { const L = KURSI.filter(c => !N.kosong.some(q => dist(q.x, q.z, c[0], c[1]) < .5) && dist(c[0], c[1], P.x, P.z) > 3.4 && Geo.blocked(P.x, P.z, c[0], c[1], 1.3)).sort((a, b) => dist(a[0], a[1], P.x, P.z) - dist(b[0], b[1], P.x, P.z)); if (L.length) { const c = L[0]; k.x = c[0]; k.z = c[1]; k.ry = c[2]; k.noleh = 0; const qp = Snd.once(k.x, .3, k.z, { ref: 1.6 }, 4); Snd.main('x_selip', qp, { g: .3, rate: .6 }) || Snd.fx.drag(qp, .18); if (dist(k.x, k.z, P.x, P.z) < 10) bunyi('kursi bergeser pelan', k.x, k.z, 2.2); } k.pindah = R(28, 46); } else k.pindah = 3; }
    }
  }

  /* ---------- malam empat nama ---------- */
  function siapPulang() {
    const L = World.GOR.filter(g => ['g2', 'g5', 'g12', 'g14', 'g4', 'g9'].includes(g[0])).sort(() => Math.random() - .5), out = []; for (const g of L) if (out.length < 4 && out.every(q => dist(q[1], q[3], g[1], g[3]) > 5)) out.push(g); while (out.length < 4) out.push(L.find(g => !out.includes(g))); const U = [0, 1, 2, 3].sort(() => Math.random() - .5);
    N.lembar = out.map((g, i) => { const w = U[i], t = Art.lembar(K[w].w), a = Math.atan2(g[4], g[5]), c = Math.cos(a), s = Math.sin(a); Kantor.pasang({ m: World.mk(q => q.quad([-.27 * c, 0, .27 * s], [.27 * c, 0, -.27 * s], [.27 * c, .68, -.27 * s], [-.27 * c, .68, .27 * s], t, { ds: true })), x: g[1] + g[4] * .02, y: 1.2, z: g[3] + g[5] * .02 }); return { x: g[1], y: 1.5, z: g[3], nx: g[4], nz: g[5], w, beres: false, n: g[6], g }; }); N.nama = 0; N.pakai = 0; N.ganti = mut().panjang ? 28 : 40;
  }
  function pakaiWajah(i) { N.pakai = i; const m = Sosok.m; m.indra = { mata: false, telinga: false, hidung: false, mulut: false, ...LAMA[i] }; m.raba = false; m.w = K[i].w; Rupa.atur({ ...K[i].w }, { jadi: 1 }); siapBingkai(); milik.s = ''; }
  function gantiWajah() { if (!N.pulang || N.usai) return; const m = Sosok.m; if (m.st === 'lahir') return; if (!N.ev.wajah) { N.ev.wajah = 1; pakaiWajah(N.lembar.find(l => !l.beres).w); } N.ganti -= dt; if (N.ganti < 0 && !m.los && m.st !== 'kejar' && N.nama < 4) { N.ganti = R(38, 55); const L = N.lembar.filter(l => !l.beres && l.w !== N.pakai); if (L.length) { pakaiWajah(pick(L).w); Snd.main('x_selip', Snd.once(m.x, 1.4, m.z, { ref: 3 }, 4), { g: .8 }); bunyi('ia mengganti wajahnya', m.x, m.z, 3); } } }
  function tulisNama(l) { read('<h3>Tulis namanya</h3><canvas id="bkF" width="400" height="500"></canvas><p>Wajah ini pernah duduk di kursimu. Siapa namanya?</p><div id="nm"></div><small>Fotonya ada di berkas pegawai. Tekan E untuk pergi</small>'); const g = $('#bkF').getContext('2d'); g.fillStyle = '#efe8d2'; g.fillRect(0, 0, 400, 500); Wajah.gambar(g, K[l.w].w); for (const b of Cerita.BERKAS.slice().sort((a, c) => a.n < c.n ? -1 : 1)) { const q = document.createElement('button'); q.textContent = `${b.n}, ${b.th}`; q.onclick = e => { e.stopPropagation(); unread(); jawabNama(l, b); }; $('#nm').append(q); } }
  function jawabNama(l, b) {
    const m = Sosok.m; for (let i = 0; i < 4; i++) Snd.noise({ f: R(2200, 3800), d: .14, g: .3, t: i * .15 }); if (b.w !== l.w) { after(.8, () => { say('Bukan. Hurufnya memudar sendiri, dan ada yang mendengar.', 4); const qe = Snd.once(l.x, 1.5, l.z, { ref: 3 }, 5); Snd.main('x_erang', qe, { g: 1.2 }) || Snd.voice('uuuh', 100, qe, { step: .4, g: .7 }); bunyi('erangan parau di dekatmu', l.x, l.z, 2.4); Sosok.usir(.01); Sosok.m.st = 'curiga'; Sosok.curiga(l.x + l.nx, l.z + l.nz, 'telinga'); }); return; }
    l.beres = true; N.nama++; const di = N.pakai === l.w; after(.9, () => { say(`${b.n}.`, 2.4); Snd.gong(82, .16); }); after(3, () => { ucap(N.nama % 2 ? 'm_s5' : 'm_s6', { x: m.x, y: 1.5, z: m.z }, { ref: 8, send: .8, g: 1.4, bisik: true, lapis: true }); if (di && N.nama < 4) { N.ganti = 0; Sosok.usir(9); } }); if (N.nama === 4) after(5.5, marah);
  }

  /* ---------- tertangkap ---------- */
  const AMBIL = { mata: 'Ia mengambil satu matamu.\nSebelah kiri sekarang gelap.', telinga: 'Ia mengambil telingamu.\nDunia terdengar seperti dari dalam air, dan kamu tidak tahu lagi dari mana asalnya.', hidung: 'Ia mengambil hidungmu.\nKamu bernapas lewat mulut. Napasmu tidak bisa ditahan lama.', mulut: 'Ia mengambil mulutmu.\nBesok, bertanya kepada saksi akan jauh lebih sulit.' };
  function tertangkap(s) {
    if (N.usai || lompat || N.jatuh) return; N.jatuh = true; keys = {}; Kendali.lepas(); G.mati++; prompt(''); ob(''); Kantor.vm(null); $('#celah').className = ''; document.body.classList.remove('cer'); Snd.duck(3.4); Suasana.takut(0); Suasana.napas(0); const b = s && !G.hilang[s] ? s : IND.find(q => !G.hilang[q]) || 'mata'; const kk = kini(); N.hidL = N.hid;
    kejut(kosongW() ? { kepala: 0, mata: 1, mulut: 5 } : Sosok.m.w, { coret: N.pulang ? null : coretN(), hapus: kosongW() ? { mata: 1, mulut: 1 } : kk.hapus, done: () => {
      kabur = 0;
      if (mut().satu) {
        const hl = { mata: 1, telinga: 1, hidung: 1, mulut: 1 };
        milik.s = ''; N.usai = true; Sosok.hening();
        akhir('habis', { hapus: hl, b2: 'Satu Nyawa', judul: 'HILANG' }); return;
      }
      G.hilang[b] = 1; simpan(); milik.s = ''; const hl = { ...G.hilang }; if (IND.every(q => G.hilang[q])) { N.usai = true; Sosok.hening(); akhir('habis', { hapus: hl, b2: 'Tanpa Wajah', judul: 'HILANG' }); return; }
      cards([['', AMBIL[b], 6, () => { Snd.main('x_selip', undefined, { g: .5, rate: .8 }) || Snd.fx.paper(); }, g => { g.fillStyle = '#e2dabf'; g.fillRect(0, 0, 600, 750); g.save(); g.translate(28, 25); g.scale(1.36, 1.4); const lm = { ...hl }; delete lm[b]; Wajah.gambar(g, G.diri, { hapus: hl }); Wajah.gambar(g, G.diri, { hapus: hl }); g.globalAlpha = .13; Wajah.gambar(g, G.diri, { hapus: lm }); g.restore(); }]], pulih);
    } });
  }
  function pulih() {
    lock(); N.jatuh = false; N.hid = null; N.tahan = false; N.tatap = 0; N.cuci = 0; N.sesak = 0; document.body.classList.remove('cer'); N.napas = 1; N.grafit = 0; N.jejak = []; N.senter = true; N.paku = 0; Object.assign(P, { x: World.RANJANG.x - .3, z: .42, y: .9, yaw: PI * .82, pitch: .1, sp: 0, cr: 0 }); G.jongkok = false; kabur = 0; kaburKe = 1; gelap.v = .8; $('#buta').style.opacity = G.hilang.mata ? 1 : 0; Snd.budek(G.hilang.telinga ? .55 : 0); Sosok.usir(24); const m = Sosok.m, r = W.rooms.slice().sort((a, b) => dist((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, P.x, P.z) - dist((a.x0 + a.x1) / 2, (a.z0 + a.z1) / 2, P.x, P.z))[0], t = Sosok.acakTitik(r); m.x = t.x; m.z = t.z; m.men = 0; m.murka = false; tutupSemua(false); const g = N.terhapus.pop(); if (g) { g.hapus = false; g.p = 0; if (!g.cermin) g.s = potongan(kosongW() ? null : kini().w, ['mata', 'mulut', 'telinga', 'hidung', 'tanda'][g.i % 5], g.i); N.sisa++; N.murka = false; } else if (N.sisa === 0 && N.gor.length) N.murka = true; if (N.pulang && N.nama === 4) { N.murka = true; m.murka = true; }
    after(1.2, () => say('Kamu bangun di kamar jaga lagi.' + (g ? ' Satu goresan sudah kembali.' : ''), 4)); if (did('hilang')) after(6, () => say('Kalau keempatnya habis, tidak ada lagi yang bisa digambar.', 4));
  }

  /* ---------- fajar ---------- */
  function fajar() {
    if (N.usai) return; N.usai = true; keys = {}; Kendali.lepas(); Kantor.vm(null); ob(''); E.setAtt(1, 0); if (G.hari === 1 && !store.get('ob', false)) store.set('ob', true); const h = G.hari, k = kini(); prompt(''); Sosok.hening(); Suasana.takut(0); Snd.duck(1.2); Snd.gong(110, .2); Kantor.setLembar(h - 1, k.w && k.w.mata !== undefined ? k.w : null, { hapus: k.hapus }); Snd.fx.knock(null, 1); say(h === 5 ? 'Pakunya masuk. Tidak ada bunyi lagi.' : 'Garisnya kembali ke kertas, satu per satu.', 4); after(4.2, () => { kaburKe = 0; gelap.v = .9; }); after(5.6, () => {
      Suasana.diam(); Sosok.buang(); info(''); milik(null); $('#buta').style.opacity = 0; if (h < 5) { G.hari++; G.fase = 'pagi'; simpan(); const T = [['Fajar', (N.kejar ? `Kamu dikejar ${N.kejar} kali.` : 'Ia tidak pernah menemukanmu.') + (G.hapus ? '\n' + Cerita.HAPUS_T[G.hapus] : ''), G.hapus ? 7 : 4]]; cards(T, () => Siang.pagi()); return; }
      Snd.budek(0); const p = G.pilih; if (p === 'diri') akhir('potret', { b2: 'Potret Diri' }); else if (p === 'kosong') N.pulang ? akhir('pulang', { w: null, judul: 'DITEMUKAN', b1: 'Sastro, Wiryo, Ratna, Hendra', b2: 'Empat Nama' }) : akhir('kosong', { hapus: { mata: 1, hidung: 1, mulut: 1, telinga: 1, tanda: 1 }, judul: 'KOSONG', b2: 'Kertas Kosong' }); else if (p in Cerita.STAF) akhir('lain', { n: Cerita.STAF[p].n, w: k.w, b2: 'Orang Lain' }); else akhir('belum', { w: k.w, b2: 'Belum Lahir' });
    });
  }

  /* ---------- tiap bingkai ---------- */
  function frame() {
    const m = Sosok.m; if (mode === 'play' && !N.usai && !N.jatuh) {
      N.t += dt; if (N.hid) { N.ht += dt; N.grafit = Math.max(0, N.grafit - dt / 18); const h = N.hid; P.yaw = h.yaw + clamp(wrap(P.yaw - h.yaw), -.85, .85); P.pitch = clamp(P.pitch, -.4, .4); prompt(N.ht > .6 ? 'Keluar' : ''); sas = null; const bisa = keys.Space && N.napas > 0 && !(N.sesak > 0); N.tahan = !!bisa; N.napas = clamp(N.napas + (bisa ? -dt / (dif().napas * (G.hilang.hidung ? .5 : 1)) : dt / 5), 0, 1); if (N.napas <= 0 && !(N.sesak > 0)) { N.sesak = 1.4; Snd.voice('haaa', 180, undefined, { whisper: true, breath: 1.4, step: .5, g: .5 }); bising(h.ex, h.ez, 4.5, 'napas'); bunyi('kamu tersengal', null, null, 1.6); } N.sesak = Math.max(0, (N.sesak || 0) - dt); }
      else { N.tahan = false; N.napas = Math.min(1, N.napas + dt / 4); const g = N.tatap > 0 || sas && sas.tahan && keys.KeyE; if (g) { keysDiam(() => berjalan({ bising })); } else berjalan({ bising }); pakai(sasaran()); document.body.classList.toggle('cer', N.tatap > .2); N.grafit = Math.max(0, N.grafit - dt / 40); if (N.grafit > 0 && !(N.jejak.length && dist(N.jejak[N.jejak.length - 1].x, N.jejak[N.jejak.length - 1].z, P.x, P.z) < .7)) { N.jejak.push({ x: P.x, z: P.z, t: now, n: N.jn++ }); if (N.jejak.length > 120) N.jejak.shift(); } else if (N.grafit > 0 && N.jejak.length) N.jejak[N.jejak.length - 1].t = now; }
      if (!lompat) Sosok.upd(); if (N.usai || N.jatuh && !lompat) return; Sosok.kabar(); telepon(); kertasBawahPintu(); gambarSendiri(); ketukJendela(); gantiWajah(); urusKosong(); if (m.sasaran && m.st === 'mundur' && !m.plan.length) { const g = m.sasaran; m.st = 'tulis'; m.t = 0; m.st2 = 0; m.tulisDi = { a: Math.atan2(-g.nx, -g.nz), lama: 95, jebak: true }; m.sasaran = null; } if (G.hari === 1 && m.st === 'lahir' && N.t > 55) { N.ev.lahir = 1; sekilas(); }
      if (G.hari < 5) { N.petir -= dt; if (N.petir < 0) { N.petir = R(32, 75); if (!opt.soft) Kantor.petir(); after(R(.3, 1.4), () => { Snd.fx.thunder(R(.2, .8)); bunyi('guntur di luar jendela', null, null, 2.2); }); } }
      if (N.obOn) { N.obT = (N.obT || 0) + dt; if ((N.obSenter && (N.obAksi || (P.jejak || 0) > 6) && N.obT > 4) || N.obT > 28) { N.obOn = 0; ob(''); store.set('ob', true); } }
    } else if (!N.usai) prompt('');
    Kantor.akustik(!!N.hid);
    /* rasa terancam mengatur musik, jantung, dan grain */
    const d = m ? m.d : 99, aktif = m && m.st !== 'lahir', near = !aktif ? 0 : clamp(1 - d / 8.5, 0, 1) * (m.los ? 1 : .55), tg = aktif ? Math.max(near, m.st === 'kejar' ? 1 : m.murka ? .6 : 0) : 0; N.near += (near - N.near) * Math.min(1, dt * 3); tegang += (tg - tegang) * Math.min(1, dt * 1.6); if (musik) musik.tick(dt, tegang * .8); Suasana.takut(m && m.st === 'kejar' ? .42 : 0); Suasana.malam(tegang); Suasana.napas(N.hid && !N.tahan ? .5 : 0); hb -= dt * (1 + tegang * 1.5); if (tegang > .3 && hb < 0) { hb = 1.15; Snd.fx.heart(.16 + tegang * .3); }
    /* lampu tersendat pelan saat ia dekat, tidak pernah berkedip cepat (< 3 Hz) */
    N.flT = (N.flT || 0) - dt; if (N.flT < 0) { N.flT = opt.soft ? R(.6, 1.2) : R(.38, .9); N.flK = tegang > .35 && Math.random() < .5 ? (opt.soft ? R(.76, .95) : R(.58, .86)) : 1; } N.fl += (N.flK - N.fl) * Math.min(1, dt * 7); N.guncang = Math.max(0, N.guncang - dt); const g = opt.shake ? N.guncang * .02 : 0, redup = mut().redup, L = N.senter && !N.hid ? (redup ? .72 : 1.12) * N.fl : 0;
    Kantor.gambar({ senter: L, redup, hujan: G.hari < 5, dekat: N.near, fade: kabur, goyang: N.hid ? 0 : goyang(), roll: g ? Math.sin(now * 31) * g : 0, telp: N.ev.telp > 0 && N.ev.dering > 1.9, kosong: N.kosong, tear: m && m.st === 'kejar' ? .15 : 0 });
    if (m) { const s = aktif && m.st !== 'mundur' ? [{ x: m.x, z: m.z, r: 3.4 + G.hari * .35 + (m.murka ? 2 : 0), k: .75 + .05 * G.hari }] : []; if (N.murka) s.push({ x: P.x, z: P.z, r: 3, k: .35 }); Kantor.rusuk(s, L); for (const q of N.gor) lukisGor(q, L); Sosok.gambar(L); wajahIntip(); lirikGor(); const c = N.gor.find(q => q.cermin); if (c && N.tatap > 0) { lukisCermin(c); if (!(sas && sas.tahan && keys.KeyE)) N.tatap = Math.max(0, N.tatap - dt * 3); } }
    Kantor.vm({ tampil: mode === 'play' && !N.hid && !N.usai && !N.jatuh && !lompat && !(N.tatap > .05), on: !!N.senter, fl: N.fl, dekat: N.near, kejar: !!(m && m.st === 'kejar'), redup });
    if (!(N.tahanInfo > now)) info(N.usai ? '' : `Malam ${Cerita.KE[G.hari - 1]}\n` + (N.murka ? (N.pulang ? 'Paku kertas kosongnya di ruang gambar.' : 'Paku kembali kertasnya di ruang gambar.') : N.pulang ? `Nama tertulis: ${N.nama} dari 4` : `Goresan tersisa: ${N.sisa}`) + (m.indra.hidung && !kosongW() && N.grafit > .25 ? `\n${N.grafit > dif().bau ? 'Jarimu bau grafit' : 'Bau grafitnya memudar'}` : '')); milik(m && !N.usai ? { indra: m.indra, w: kosongW() && !N.pulang ? null : m.w } : null); $('#nap').style.opacity = N.hid ? 1 : 0; $('#nap i').style.width = N.napas * 100 + '%';
  }
  function render() {
    Kantor.vm(null);
    Kantor.redraw();
    const m = Sosok.m, L = N.senter && !N.hid ? (mut().redup ? .72 : 1.12) * N.fl : 0;
    if (m) {
      const aktif = m.st !== 'lahir';
      const s = aktif && m.st !== 'mundur' ? [{ x: m.x, z: m.z, r: 3.4 + G.hari * .35 + (m.murka ? 2 : 0), k: .75 + .05 * G.hari }] : [];
      if (N.murka) s.push({ x: P.x, z: P.z, r: 3, k: .35 });
      Kantor.rusuk(s, L); for (const q of N.gor) lukisGor(q, L); Sosok.gambar(L); wajahIntip();
      const c = N.gor.find(q => q.cermin); if (c && N.tatap > 0) lukisCermin(c);
    }
  }
  function keysDiam(f) { const s = {}; for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) { s[k] = keys[k]; keys[k] = false; } f(); Object.assign(keys, s); }
  function key(k) { if (N.usai || N.jatuh) return true; if (N.hid) { if (k === 'KeyE' || k === 'Mouse0') { keluar(); return true; } if (k === 'KeyF' || k === 'KeyC' || k === 'Space') return true; return false; } if (k === 'KeyF') { N.senter = !N.senter; Snd.fx.click(); Kantor.klikSenter(); if (N.obOn) N.obSenter = 1; return true; } return false; }
  function bukuM() { if (N.usai || N.jatuh || !Sosok.m) return; const t = [], m = Sosok.m; for (const g of N.gor) if (!g.hapus && dif().denah) t.push([g.x + g.nx * 1.1, g.z + g.nz * 1.1]); if (N.lembar) for (const l of N.lembar) if (!l.beres) t.push([l.x + l.nx * 1.1, l.z + l.nz * 1.1]); if (N.murka) t.push([-6.9, 2]); const T = IND.filter(b => m.indra[b]).map(b => `<li>${Cerita.INDRA_T[b][1]}</li>`).join('');
    buku(`<h3>Malam ${Cerita.KE[G.hari - 1]}</h3><p>${N.murka ? 'Paku kembali kertasnya di papan ruang gambar.' : N.pulang ? 'Tulis nama di empat lembar wajah.' : dif().denah ? `Goresan tersisa: ${N.sisa}, ditandai di denah.` : `Goresan tersisa: ${N.sisa}. Ikuti bunyi pensilnya.`}</p>${T ? `<ul>${T}</ul>` : '<p>Ia tidak punya indra. Jangan sampai tersentuh.</p>'}` + (() => { const b = Cerita.BERKAS.map((_, i) => i + 1).filter(i => i <= G.hari && !G.berkas.includes(i)); return b.length ? `<p>Berkas juru gambar lama yang belum kamu ambil: ${b.map(i => (Geo.inRoom(World.BERKAS[i - 1].x, World.BERKAS[i - 1].z) || { n: 'kantor' }).n.toLowerCase()).join(', ')}.</p>` : ''; })() + (N.pulang ? '<p class="tl">' + Cerita.BERKAS.map(b => b.n).join(', ') + '</p>' + Cerita.BERKAS.map((b, i) => `<canvas class="bkP" data-i="${i}" width="200" height="250" style="float:none;width:23%;margin:0 1%"></canvas>`).join('') : ''), t); if (N.pulang) for (const c of document.querySelectorAll('.bkP')) { const g = c.getContext('2d'), b = Cerita.BERKAS[c.dataset.i]; g.fillStyle = '#b59d72'; g.fillRect(0, 0, 200, 250); g.scale(.5, .5); Wajah.gambar(g, K[b.w].w); g.fillStyle = '#231f1a'; g.font = '40px Georgia'; g.fillText(b.n, 20, 485); } }
  return { mulai, frame, render, bersih() { antre = []; }, key, buku: bukuM, tertangkap, fajar, lepas, tutupBaca() { }, _selesaiGor: selesaiGor, _hapus: hapusBagian };
})();
