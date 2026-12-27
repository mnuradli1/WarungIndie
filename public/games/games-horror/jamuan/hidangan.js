/* JAMUAN - pembuka, enam hidangan, akhir cerita, dan mode tanpa akhir */
'use strict';
const rngAcak = () => (typeof G !== 'undefined' && G.harian && G.harian.rng) ? G.harian.rng() : Math.random();
const acak = (a, b) => a + (b - a) * rngAcak();
const pilihAcak = d => d[Math.floor(rngAcak() * d.length)];
const suaraDari = (kunci, t, o = {}) => BUNYI.main(kunci, { pos: (t.kepala || t).clone(), orang: 1, keras: 1, dekat: 1.5, ...o });

/* adaptif: di hidangan lanjutan / Tanpa Akhir, tamu menyelipkan gerakan yang terakhir gagal atau paling lama diragukan pemain */
function pilihGerakUji(daftar, akhir = '') {
  const lm = typeof G !== 'undefined' ? G.gerakLemah : null;
  const aktifUji = lm && daftar.includes(lm) && (G.hidangan >= 2 || !!A.skor);
  const peluang = A.mut && A.mut.mutPeka ? .56 : .42;
  if (aktifUji && (lm !== akhir || rngAcak() < .28) && rngAcak() < peluang) {
    if (!A.pernah.diuji && G.jejakGerak && G.jejakGerak[lm] && (G.jejakGerak[lm].salah > 0 || G.jejakGerak[lm].telat > 0)) {
      A.pernah.diuji = 1;
      J.nanti(1.1, () => {
        UI.pikir('Mereka mengulang gerakan yang tadi hampir salah kulakukan. Seperti sedang mengujiku.', 3.6);
        G.catat && G.catat('aturan', 'Mereka mengingat', 'Para tamu mengulang gerakan yang tadi sempat keliru atau kuragukan.');
      });
    }
    return lm;
  }
  let j, coba = 0;
  do { j = pilihAcak(daftar); coba++; } while (j === akhir && rngAcak() < .75 && coba < 8);
  return j;
}

/* ---------- satuan adegan ---------- */
function* gel(jenis, o = {}) { yield () => K.waktu >= A.tahanGel; const c = A.gelombang(jenis, o); yield () => c.status !== 'tunggu' && (c.status === 'batal' || K.waktu > c.t + .3); return c; }
function* tundukan(lama, isi, o = {}) {
  yield () => K.waktu >= A.tahanGel; const c = A.gelombang('tunduk', o); yield () => c.status !== 'tunggu' && (c.status === 'batal' || K.waktu > c.t + .35); if (c.status === 'batal') return c;
  if (isi) yield* isi(c); const lmt = A.mut && A.mut.mutKetat ? Math.min(lama * .62, 1.4) : lama; yield lmt; if (c.status === 'batal' || A.kelebihan) return c;
  const b = A.bangunkan(o); yield () => b.status !== 'tunggu'; A.sedangTunduk = null; yield .3; return c;
}
/* jeda makan: sesekali ada hal kecil yang tidak beres */
function* makan(d) { yield d; }
function* sesudahAman() { yield () => !A.kelebihan && !P.transit; }
function kartuHidangan(n) { const h = NASKAH.hidangan[n]; const no = G.harian ? `${h.no} · Harian ${G.harian.kode}` : h.no; UI.kartu(no, h.nama, h.sub, 3.6); BUNYI.lonceng({ keras: .7 }); }
function* tungguTunduk() { let t0 = K.waktu, n = 0; while (!P.tekanTunduk && !A.kelebihan && n < 4) { yield .1; if (K.waktu - t0 > 9) { t0 = K.waktu; n++; UI.bantuan('Mereka semua menunduk. Tahan <kbd>S</kbd> sekarang.', 6, 'Mereka semua menunduk. Tahan tombol <b>Tunduk</b> sekarang.'); } } }
/* satu denting panjang, beberapa gerakan berturut-turut */
function* rantai(n = 3) { yield () => K.waktu >= A.tahanGel; const c = []; let a = ''; const d = jenisUmum(); BUNYI.ting({ pos: N.kepalaDunia.clone(), keras: .6, nada: 1.12 }); J.nanti(.22, () => BUNYI.ting({ pos: N.kepalaDunia.clone(), keras: .6, nada: 1.26 })); for (let i = 0; i < n; i++) { let j = pilihGerakUji(d, a); if (j === a && d.length > 1) j = pilihAcak(d.filter(x => x !== a)); a = j; c.push(A.gelombang(j, { ting: i ? 0 : 1, mulai: .75 + i * 2.1, rantai: i > 0, dur: 1.35 })); } yield () => c.every(q => q.status !== 'tunggu') && (c[n - 1].status === 'batal' || K.waktu > c[n - 1].t + .3); }
const jenisUmum = () => { const d = ['suap', 'minum', 'tepuk', 'tawa'].filter(j => A.kenal.has(j)); return d.length > 1 ? d : ['suap', 'tepuk']; };

/* gelombang acak yang makin licik */
function* rangkaian(n, o = {}) {
  const peka = !!(A.mut && A.mut.mutPeka);
  let akhir = ''; for (let i = 0; i < n; i++) {
    const j = pilihGerakUji(o.jenis || jenisUmum(), akhir); akhir = j;
    const pTipu = o.tipu ? Math.min(.65, o.tipu + (peka ? .08 : 0)) : 0;
    const pKecoh = o.pengecoh ? Math.min(.75, o.pengecoh + (peka ? .10 : 0)) : 0;
    const tipu = pTipu && rngAcak() < pTipu;
    if (tipu) yield* denting(); else { if (pKecoh && rngAcak() < pKecoh) pengecoh(j); yield* gel(j, { asal: o.balik && rngAcak() < o.balik ? pilihAcak([0, 9, 14]) : 19, per: o.per }); }
    yield acak(o.min || 1.5, o.maks || 3.2);
  }
}
/* denting kosong: tidak seorang pun bergerak. Yang bergerak hanya yang tidak memperhatikan. */
function* denting() { yield () => K.waktu >= A.tahanGel; const p = N.kepalaDunia, np = N.pose; N.pose = 'ting'; N.ting(); J.nanti(.09, () => BUNYI.ting({ pos: p, keras: .95 })); UI.bunyi('denting gelas', p, 1.1); J.nanti(.5, () => A.mauSendiri(1.0)); yield 2.6; if (N.pose === 'ting') N.pose = np; if (!A.pernah.tipu) { A.pernah.tipu = 1; UI.pikir('Gelasnya berdenting, tapi tidak ada yang bergerak. Untung aku tidak ikut.', 3.2); } }
/* satu tamu di dekatmu membuat gerakan yang salah */
function pengecoh(benar) { const c = K.tamu.filter(t => t.ada && !t.hidup && A.jarakKursi(t) < 2.4 && !t.tatap); if (!c.length) return; const t = pilihAcak(c); t.tolak = 1; K.gerak(t, pilihAcak(['suap', 'minum', 'tepuk', 'tawa'].filter(j => j !== benar)), K.waktu + .9, { persis: 1 }); J.nanti(3, () => { t.tolak = 0; }); }

/* ---------- hal-hal kecil yang menakutkan ---------- */
const SERAM = {
  tamuDekat(r = 3) { return K.tamu.filter(t => t.ada && !t.hidup && A.jarakKursi(t) < r); },
  tidakTerlihat(t) { const dx = t.x - KAM.position.x, dz = t.z - KAM.position.z, l = Math.hypot(dx, dz) || 1; return (-Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz) / l < .55 || P.tunduk > .8; },
  /* tetangga mencondongkan badan selama tidak dipandang */
  *condong() { const c = SERAM.tamuDekat(1.9).filter(t => t.s === P.s || !P.s); if (!c.length) return; const t = pilihAcak(c); t.condong = 1; const mulai = K.waktu; let u = 0; const ke = Math.sign(P.z - t.z) || 1; while (K.waktu - mulai < 12 && !A.kelebihan) { if (SERAM.tidakTerlihat(t)) u = Math.min(1, u + .016); else if (u > .35) break; t.rtSasar = -ke * t.s * .42 * u; t.tSenyum = u * 1.2; t.lihat = u > .2 ? K.targetPemain : null; yield .05; } if (u > .35) { yield .5; } t.rtSasar = 0; t.tSenyum = 0; t.lihat = null; t.condong = 0; },
  /* Selama kamu menunduk atau menoleh, satu demi satu dari mereka berubah sedikit: leher miring, senyum yang tidak turun, rahang yang turun. Tidak pernah saat dilihat. */
  *aneh(n) { const batas = [0, 3, 6, 9, 12, 14, 0][n], jeda = [0, 12, 9, 7, 5.5, 4.5, 9][n], kuat = [0, .5, .65, .8, .95, 1, 0][n]; let u = n === 1 ? -14 : -4;
    while (true) { yield .3; if (A.kelebihan || !A.aktif) continue; u += .3 * (P.tunduk > .8 ? 3.2 : 1); if (u < jeda) continue; const c = K.tamu.filter(t => t.ada && !t.nama && !t.hidup && !t.tatap && !t.condong && A.jarakKursi(t) < 7 && SERAM.tidakTerlihat(t)); if (!c.length) continue; u = 0;
      const sudah = c.filter(t => t.ganjil), t = pilihAcak(sudah.length && K.tamu.filter(q => q.ganjil).length >= batas ? sudah : c); if (t.ganjil) { t.ganjil = 0; t.tKr = t.tRahang = t.seringai = 0; continue; }
      t.ganjil = 1; const j = Math.random(); if (j < .45) t.tKr = Math.sign(Math.random() - .5) * acak(.22, .52) * kuat; else if (j < .8) { t.seringai = acak(.5, 1.0) * kuat; t.tKr = acak(-.14, .14); } else t.tRahang = acak(.25, .5) * kuat; } },
  /* satu kepala menghadap ke arah yang salah */
  *salahArah() { const c = K.tamu.filter(t => t.ada && !t.hidup && !t.tatap && A.jarakKursi(t) > 2 && A.jarakKursi(t) < 7); if (!c.length) return; const t = pilihAcak(c); t.lihat = new V3(t.x + Math.sign(t.x) * 6, 1.4, t.z + acak(-2, 2)); t.tSenyum = .9; yield 7; t.lihat = null; t.tSenyum = 0; },
  /* tonggeret dan suara makan berhenti sesaat */
  *senyap(d = 2.6) { G.senyap = 1; const m = K.makan; K.makan = false; UI.bunyi('tonggeret berhenti', null, 2); yield d; G.senyap = 0; K.makan = m; },
  *napas() { BUNYI.napas({ pos: new V3(P.x - Math.sin(P.yawBadan) * .32, 1.2, P.z - Math.cos(P.yawBadan) * .32), keras: 1.3, dekat: .7 }); UI.bunyi('napas di tengkukmu', { x: P.x - Math.sin(P.yawBadan), y: 1, z: P.z - Math.cos(P.yawBadan) }, 2.6); yield 2.6; },
  /* Nyonya datang ke belakangmu saat menunduk, dan meletakkan tangannya */
  *pundak(d = 2.6) { const t = N.jalanKe(P.s, P.k, 1.7); yield Math.min(t, 6); if (!N.sampai) { N.masukJalur(Nyonya.param(P.s, P.k)); } N.pose = 'bahu'; N.tBungkuk = .5; tanganPundak(); G.goyang = .5; BUNYI.jantung(.9); UI.bunyi('lalat, tepat di belakangmu', null, 2.4); yield d; lepasPundak(); },
  /* tangan pucat keluar dari balik taplak */
  *bawahMeja() { const h = G.tanganBawah; const f = [Math.sin(P.yawBadan), Math.cos(P.yawBadan)]; h.visible = true; let u = 0; BUNYI.gesek({ lama: 2.4, keras: BUNYI.lembut ? .1 : .3 }); UI.bunyi('gesekan pelan di bawah meja', null, 2.2); while (u < 2.9) { u += .033; const m = halus(0, 1.7, u) - halus(2.35, 2.75, u); /* naik dari sela lutut, lalu jari-jarinya rebah di atas tanganmu */ const a = campur(.15, 1.72, halus(.35, 1, m)) + Math.sin(u * 7) * .02, j = campur(.33, .285, m), sm = -.005, br = .62 * halus(.5, 1, m), dx = f[0] * Math.cos(br) + f[1] * Math.sin(br), dz = f[1] * Math.cos(br) - f[0] * Math.sin(br); h.position.set(P.x + f[0] * j - f[1] * sm, campur(.28, .665, halus(0, .7, m)) + Math.sin(u * 13) * .002, P.z + f[1] * j + f[0] * sm); const X = new V3(dz, 0, -dx), Y = new V3(dx * Math.sin(a), -Math.cos(a), dz * Math.sin(a)), Z = new V3().crossVectors(X, Y); h.tangan.quaternion.setFromRotationMatrix(new M4().makeBasis(X, Y, Z)); h.lengan.rotation.set(f[1] * -.12, 0, f[0] * .12); yield .033; } h.visible = false; if (A.lengan) { A.lengan = Math.max(0, A.lengan - 1); UI.lengan(); } },
  /* semua yang dekat berganti wajah selama menunduk */
  tukar() { const c = K.tamu.filter(t => t.ada && !t.nama && A.jarakKursi(t) < 6); for (let i = 0; i + 1 < c.length; i += 2) { const a = c[i], b = c[i + 1], s = a.s, k = a.k; K.pindahkan(a, b.s, b.k); K.pindahkan(b, s, k); } },
};
function tanganPundak(y = 1.0) { N.pundakKam = 1; N.uPundak = 0; const s = Math.sin(P.yawBadan), c = Math.cos(P.yawBadan); N.sasaranTangan = [-1, 1].map(i => new V3(P.x + s * .06 + c * i * .165, y - P.tunduk * .05, P.z + c * .06 - s * i * .165)); }
function lepasPundak() { N.sasaranTangan = null; N.pundakKam = 0; N.pose = 'gantung'; N.tBungkuk = 0; }

/* tangan Nyonya membawa suapan ke depan mulut seseorang */
function suapiKe(x, z, yaw, jarak, y) { const s = Math.sin(yaw), c = Math.cos(yaw); N.pose = 'suapi'; N.pundakKam = 0; const kr = (KAM.position.x - x) * c - (KAM.position.z - z) * s, ki = N.kiri = kr < -.3, m = ki ? -1 : 1; if (!N.sasaranTangan) N.sasaranTangan = [new V3(), new V3(x + c * .165, 1, z - s * .165)]; N.sasaranTangan[ki ? 1 : 0].set(x + s * jarak - c * .085 * m, y, z + c * jarak + s * .085 * m); }
/* Nyonya berkeliling sepanjang hidangan */
function* nyonyaKeliling(o = {}) {
  while (true) { yield acak(o.min || 5, o.maks || 11); if (A.kelebihan || N.tahan) continue; if (A.lengan >= 2 && (G.hidangan > 1 || A.skor) && !P.transit && K.waktu - (G.tBelum || -99) > 50) { yield* tagihMakan(); continue; } const s = pilihAcak([1, -1]), k = jepit(Math.round((P.k < 0 ? 0 : P.k) + acak(-7, 9)), 0, 19); N.pose = 'gantung'; N.jalanKe(s, k, acak(.95, 1.3)); yield () => N.sampai || N.tahan; if (N.tahan) continue; const t = K.diKursi(s, k); if (t && !t.hidup) { N.pose = 'bahu'; N.tBungkuk = .42; N.sasaranTangan = [new V3(t.x, 1.0, t.z - .15 * t.s), new V3(t.x, 1.0, t.z + .15 * t.s)]; if (Math.random() < .5) suaraDari(pilihAcak(['h_nambah', 'h_enak']), N.kepalaDunia, { keras: .8 }); yield 2.6; if (!N.tahan) lepasPundak(); } if (Math.random() < .4 && !N.tahan) { N.jalanKe(0, 99, 1.2); yield () => N.sampai || N.tahan; if (!N.tahan) N.pose = 'ting'; } }
}
function* nyonyaPulang(laju = 1.6) { N.tahan = 1; lepasPundak(); N.jalanKe(0, 99, laju); yield () => N.sampai; N.pose = 'ting'; N.tahan = 0; }

/* tawarkan kursi yang lebih dekat ke Nara, sampai diambil atau kesempatan habis */
function kursiDi(k) { const nama = K.tamu.filter(t => t.nama && t.ada).map(t => t.s + ',' + t.k); if (k >= 14) { const ns = K.nara ? K.nara.s : -1, nk = K.nara ? K.nara.k : 16; for (const [s, q] of [[ns, Math.max(0, nk - 1)], [ns, Math.min(19, nk + 1)], [-ns, nk]]) if (!nama.includes(s + ',' + q)) return [s, q]; } const s = P.s === 0 ? (K.nara ? K.nara.s : -1) : -P.s; for (const [a, b] of [[s, k], [-s, k], [s, k + 1], [s, k - 1]]) if (!nama.includes(a + ',' + b)) return [a, b]; return [s, k]; }
function* tawarPindah(ke, n = 3, ajar = false) {
  if (P.k >= ke) return true; const [s, k] = kursiDi(ke); let sudah = false; A.padaPindah = () => { sudah = true; A.padaPindah = null; };
  for (let i = 0; i < n && !sudah; i++) {
    yield* tundukan(ajar ? 1.2 : acak(1.0, 1.8), function* () { if (!A.kosong && A.tawarkan(s, k)) { pasangBenang(s, k); A.kosong.pesan = pesanBenang(); } if (ajar || !A.pernah.pindah) { A.pernah.pindah = 1; UI.bantuan('Satu kursi mendadak kosong, lebih dekat ke Nara. Selagi menunduk, tahan <kbd>F</kbd> untuk pindah.', 7); } else UI.pikir('Ada kursi kosong di dekat Nara.', 2.4); const t0 = K.waktu; yield () => sudah || K.waktu - t0 > 4.6; });
    yield* sesudahAman(); if (!sudah) { yield acak(1.2, 2); if (i < n - 1) yield* gel(pilihAcak(jenisUmum())); yield 1.4; }
  }
  A.padaPindah = null; if (!sudah) { A.tarikTawaran(); pasangBenang(); } yield* sesudahAman(); return sudah;
}

/* ================= PEMBUKA ================= */
function* pembuka() {
  G.mode = 'jalan'; A.aktif = false; K.ulang(); K.makan = false; N.ada = false; for (const t of K.tamu) { t.aksi = { nama: 'tunduk', t0: -99, dur: 1e9 }; t.pt = .5; t.diam = true; } P.mulaiJalan(.35, 19.2, 0); UI.hitam(0, 2.4); T.tampak(false);
  UI.pikir('Matahari lurus di atas kepala. Aku tidak punya bayangan.', 4); yield 4.4; UI.tujuan('Cari Nara di antara para tamu'); UI.bantuan('<kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> berjalan, mouse untuk melihat', 6, 'Tongkat kiri untuk berjalan, geser layar untuk melihat');
  /* satu kepala terangkat setiap kali kamu membelakanginya */
  let naik = null; const intai = JS.jalan((function* () { while (true) { yield .25; if (P.z > 8.5) continue; const c = K.tamu.filter(t => !t.hidup && t.aksi && SERAM.tidakTerlihat(t) && Math.hypot(t.x - P.x, t.z - P.z) > 1.6 && Math.hypot(t.x - P.x, t.z - P.z) < 6); if (c.length && !naik && Math.random() < .16) { naik = pilihAcak(c); naik.aksi = null; naik.diam = false; naik.lihat = K.targetPemain; naik.tSenyum = .7; J.nanti(.2, () => BUNYI.derit({ pos: naik.kepala.clone(), keras: .8 })); UI.bunyi('kursi berderit di belakangmu', naik.kepala.clone(), 1.8); yield 9; } } })());
  yield () => P.z < 9.2 || K.waktu > 90; UI.pikir((G.simpanan.terakhirKeluar || Object.keys(G.simpanan.akhir || {}).length) ? 'Empat puluh orang. Aneh — rasanya aku sudah pernah duduk di ujung meja ini sebelumnya.' : 'Empat puluh orang. Tidak satu pun bergerak.', 3.6);
  yield () => Math.hypot(P.x - K.nara.x, P.z - K.nara.z) < 4.6; suaraDari('r_gumam', K.nara, { keras: .9 }); UI.bunyi('Nara bersenandung', K.nara.kepala, 3); UI.pikir('Gelang benang merah. Itu Nara.', 3);
  let sapa = false; UI.aksi = () => Math.hypot(P.x - K.nara.x, P.z - K.nara.z) < 1.7 ? { nama: 'Panggil Nara', lama: .35, f: () => { sapa = true; } } : null; yield () => sapa; UI.aksi = null; JS.henti(intai); P.bekuJalan = true; UI.kata('Kamu', 'Nara? Ini aku. Ayo pulang.', 2.6); yield 2.2;
  G.senyap = 1; yield 1.5; N.ada = true; N.masukJalur(Nyonya.param(0, 99)); N.pose = 'ting'; N.hadap = null; N.ting(); BUNYI.ting({ pos: N.kepalaDunia.clone(), keras: 1.1 }); UI.bunyi('denting gelas', N.kepalaDunia, 1.6); yield 1.1;
  /* empat puluh kepala terangkat, lalu menoleh */
  for (const t of K.tamu) { const d = acak(0, .5); J.nanti(d, () => { t.aksi = null; t.diam = false; }); if (!t.hidup) J.nanti(1.0 + d * .5, () => { t.lihat = null; t.tatap = 1; t.lajuKepala = acak(2, 4); }); } BUNYI.derit({ keras: .8 }); yield 1.6; BUNYI.dengung({ lama: 6 }); BUNYI.hentak({ keras: .4 }); P.tegang = .9; yield 1.8;
  bisikSemua(); UI.kata('Semua tamu', 'Silakan duduk.', 3); yield 2.4; G.senyap = 0; P.bekuJalan = false; UI.tujuan('Duduk di kursi nomor 41, di ujung meja'); let duduk = false; UI.aksi = () => P.z > 8.0 && Math.abs(P.x) < 1.7 ? { nama: 'Duduk di kursi 41', lama: .4, f: () => { duduk = true; } } : null; const t0 = K.waktu; let ingat = 0;
  while (!duduk) { yield .2; if (K.waktu - t0 > 26 + ingat * 14) { ingat++; bisikSemua(.7); UI.kata('Semua tamu', 'Silakan duduk.', 2.4); for (const t of K.tamu) if (!t.hidup) t.tSenyum = Math.min(1.4, ingat * .4); } }
  UI.aksi = null; UI.tujuan(''); UI.hitam(1, .5); yield .7; for (const t of K.tamu) { t.tatap = 0; t.tSenyum = 0; t.lihat = null; } P.dudukDi(0, -1); T.tampak(true); G.senyap = 0; yield .4; UI.hitam(0, .8); G.simpanan.intro = 1; G.simpanKe(1); yield* mulaiHidangan(1);
}
function bisikSemua(k = 1) { ['d1', 'd2', 'd3', 'd4', 'd1', 'd2', 'd3', 'd4', 'd1', 'd3'].forEach((q, i) => { const t = K.tamu[(i * 7 + 5) % 40]; J.nanti(i * .045 + Math.random() * .1, () => BUNYI.main(q, { pos: t.kepala.clone(), orang: 1, keras: .62 * k, laju: .84 + Math.random() * .3, dekat: 3.5, jauh: .7 })); }); }

/* ================= URUTAN HIDANGAN ================= */
function* mulaiHidangan(n, idx = -1) {
  const urutan = (G.harian && G.harian.urutan) || [1, 2, 3, 4, 5, 6];
  let i = idx >= 0 ? idx : Math.max(0, urutan.indexOf(n));
  if (!G.harian && n > 2) G.sudahHid2 = true;
  while (i < urutan.length) {
    const h = urutan[i]; G.hidangan = h;
    if (i > 0 && A.telan > 0) { A.telan = Math.max(0, A.telan - (A.lebihTadi || G.kes === 'kelam' ? 1 : 2)); A.pulih = 1; }
    A.lebihTadi = 0; siapHidangan(h); if (!G.harian) G.simpanKe(h); kartuHidangan(h); yield 3.4;
    if (A.pulih) { A.pulih = 0; UI.pikir('Rasa nasinya mulai hilang dari mulutku.', 3); }
    const jl = [null, hid1, hid2, hid3, hid4, hid5, hid6][h]; yield* jl();
    if (h === 2) G.sudahHid2 = true;
    if (G.mode !== 'main') return; A.tarikTawaran(); i++;
  }
}
/* makin lama duduk di sini, makin sakit siangnya: warna pudar, kabut mendekat, kulit mereka memucat */
const SURAM = [0, 0, .22, .45, .60, .85, .35], PUCAT = [1, .42, .58, .76, .9, 1, 1];
function siapHidangan(n) {
  D.aturRupa(n, .01); D.aturHidangan(n); CAHAYA.uKeruh.value = halus(.45, .92, PUCAT[n]); G.suramSasar = SURAM[n] || 0; for (const t of K.tamu) { if (!t.nama) t.pucat = PUCAT[n]; if (n === 6) t.ganjil = t.tKr = t.tRahang = t.seringai = 0; }
  if (G._aneh) JS.henti(G._aneh); G._aneh = n < 6 ? JS.jalan(SERAM.aneh(n)) : null;
  G.mode = 'main'; A.isyarat = []; A.tundukKini = A.sedangTunduk = null; A.cermin = null; A.aktif = true; A.kebal = false; A.bantu = A.bisik = A.catatan = A.pilihTamu = null; A.bersihTatap(); A.kurangiLebar = [0, 0, .06, .12, .16, .16, .16][n]; A.cepat = [1, 1, 1.02, 1.1, 1.14, 1.14, 1][n]; K.ikut = null; A.tahanGel = 0; A.tagih = 0; A.tubuh = null; A.adegan = null; G.aksiAdegan = null; pasangBenang(); for (const t of K.tamu) { t.balik = 0; t.tuduh = 0; t.arahTunjuk = null; t.tatapSaatTunduk = 0; t.gemetar = 0; t.lajuSenyum = 0; t.aksi = null; t.antre = []; t.lihat = null; t.tPutar = 0; t.tBerdiri = 0; t.tSenyum = 0; t.rtSasar = 0; t.tolak = 0; t.beku = t.diam = false; t.laju = 1; t.lajuKepala = 0; }
  K.serempak = [0, 0, .12, .45, .8, 1.01, 0][n]; K.makan = true; K.akhir = false; N.ada = true; N.tahan = 0; N.lihat = null; N.hadap = null; lepasPundak(); if (N.p === undefined || n === 1) N.masukJalur(Nyonya.param(0, 99)); N.pose = 'ting'; D.aturCuaca(n, true); D.keliling.visible = false; G.senyap = 0; P.mauBerdiri = false; for (const j of ['tunduk', 'suap', 'tepuk']) if (n > 1) A.kenal.add(j); if ((!G.harian && n > 2) || G.sudahHid2 || n >= 5) { A.kenal.add('minum'); A.kenal.add('tawa'); } if (n > 4) A.kenal.add('berdiri');
}

/* ---- 1. Nasi: belajar meniru ---- */
function* hid1() {
  suaraDari('h_silakan', N.kepalaDunia, { keras: 1.3, dekat: 4, jauh: .6 }); UI.kata('Nyonya Rumah', 'Silakan dimakan.', 2.6); yield 3;
  /* memori lintas sesi: Nyonya atau meja mengingat kalau kamu pernah duduk di sini */
  if (!G._kenangSudah && G.simpanan.terakhirKeluar) {
    G._kenangSudah = true;
    const klr = G.simpanan.terakhirKeluar;
    suaraDari('h_lama', N.kepalaDunia, { keras: 1.25, dekat: 4 });
    UI.kata('Nyonya Rumah', 'Kamu kembali lagi. Piringmu belum kusingkirkan.', 3.6);
    G.catat && G.catat('kejadian', 'Kursi yang diingat', `Nyonya mengenali kamu pernah meninggalkan meja di ${klr.nama || 'tengah jamuan'}.`);
    yield 3.4;
  } else if (!G._kenangSudah && Object.keys(G.simpanan.akhir || {}).length > 0) {
    G._kenangSudah = true;
    UI.pikir('Taplak di depanku masih menyimpan bekas lipatan yang sudah kukenal.', 3.4);
    G.catat && G.catat('pikir', 'Dejavu meja', 'Bekas cangkir di depan piring ini sudah ada sebelum aku duduk.');
    yield 2.4;
  }
  if (G.mulaiOb) G.mulaiOb();
  UI.bantuan('Setiap gelas berdenting, mereka bergerak bersamaan. Gerakannya menjalar dari ujung sana sampai ke kamu. <b>Tiru.</b>', 6.5); yield 5.2;
  UI.bantuan('Sekarang mereka menunduk. <b>Tahan <kbd>S</kbd></b>, dan jangan dilepas dulu.', 9, 'Sekarang mereka menunduk. <b>Tahan tombol Tunduk</b>, dan jangan dilepas dulu.');
  yield* tundukan(.8, function* () { yield* tungguTunduk(); yield .8; suaraDari('w_jangan', K.wirya, { keras: 1.25 }); K.wirya.tatapSaatTunduk = 1; K.wirya.lihat = K.targetPemain; UI.kata('Wirya', 'Jangan ditelan. Pura-pura saja.', 3.4); yield 3.6; K.wirya.lihat = null; UI.bantuan('Kursi yang <b>berderit</b> berarti mereka akan bangun. Tunggu bunyinya, baru <b>lepas <kbd>S</kbd></b>.', 6); yield 1.6; }, { lebar: 5 });
  K.wirya.lihat = null; yield 2.2; UI.bantuan('Mereka menyuap. <b>Tekan <kbd>Spasi</kbd> sebentar</b>: nasinya kamu sembunyikan di lengan baju. Kalau <b>ditahan</b>, kamu menelannya.', 8); yield 1.6; yield* gel('suap', { lebar: 4 }); yield 2.4;
  yield* gel('suap', { lebar: 2.4 }); yield 1.6;
  UI.bantuan('Lengan bajumu cuma muat tiga suap. Buang isinya selagi menunduk: tahan <kbd>S</kbd>, lalu tahan <kbd>E</kbd>.', 9); let buang = A.lengan === 0; A.padaBuang = () => { buang = true; A.padaBuang = null; BUNYI.suap({ keras: .5 }); J.nanti(.9, () => { BUNYI.main('kunyah', { pos: new V3(P.x, .2, P.z - .5), keras: .9, lama: 3 }); UI.bunyi('sesuatu mengunyah di bawah meja', null, 2.6); }); };
  yield* tundukan(1.2, function* () { const t0 = K.waktu; yield () => buang || K.waktu - t0 > 7; yield 2.4; }, { lebar: 2.6 }); A.padaBuang = null; yield 3.6;
  UI.bantuan('Mereka bertepuk tangan. Tekan <kbd>A</kbd>.', 5); yield .8; yield* gel('tepuk', { lebar: 2.6 }); yield 2.2; UI.bantuan('Kalau kamu salah, ada kepala yang <b>menoleh</b>. Kalau terlalu banyak yang menatapmu, Nyonya akan datang.', 7); yield 3;
  yield* rangkaian(3, { min: 1.8, maks: 2.8 }); JS.jalan(SERAM.condong());
  A.catatan = 'bayang'; yield* tundukan(1.2, function* () { UI.bantuan('Ada tulisan di balik taplak. Tahan <kbd>E</kbd> selagi menunduk untuk membacanya.', 5.5); const t0 = K.waktu; yield () => !A.catatan || K.waktu - t0 > 5.5; yield .4; }); yield 1.6;
  yield* lewatPertama(); yield* rangkaian(3, { min: 1.4, maks: 2.4 }); JS.jalan(SERAM.senyap(2.4)); yield 3.2; yield* tundukan(1.6); yield 1.4; A.catatan = null; if (G.selesaiOb) G.selesaiOb();
}

/* pertama kali Nyonya berjalan di belakang kursimu */
function* lewatPertama() { N.pose = 'gantung'; N.jalanKe(1, 6, 1.4); UI.pikir('Ia mulai berjalan.', 2.4); yield 3.2; UI.bantuan('Dengarkan <b>lalatnya</b>. Makin dekat bunyinya, makin dekat ia. Selama ia di belakangmu, jangan lakukan apa pun yang rahasia.', 7); yield* gel('suap'); yield () => N.sampai; N.jalanKe(P.s, P.k, 1.25); yield* gel('tepuk'); yield () => N.sampai; N.lihat = K.targetPemain; N.tBungkuk = .28; yield 1.2; yield* gel('suap'); yield 1.6; N.lihat = null; N.tBungkuk = 0; N.jalanKe(0, 99, 1.5, 1); yield 2.4; yield* tundukan(1.4); yield () => N.sampai; N.pose = 'ting'; yield 1; }

/* ---- 2. Kuah: Wirya menangis ---- */
function* hid2() {
  const kl = JS.jalan(nyonyaKeliling({ min: 7, maks: 12 })); UI.bantuan('Kuahnya sudah dituang. Mereka minum: tekan <kbd>W</kbd>.', 5); yield 1; yield* gel('minum', { lebar: 2.4 }); yield 2;
  UI.bantuan('Mereka tertawa. Tekan <kbd>D</kbd>. Jangan tanya apa yang lucu.', 5); yield .8; yield* gel('tawa', { lebar: 2.4 }); yield 2.8;
  yield* rangkaian(3, { min: 1.5, maks: 2.6 }); if (P.s === 0) yield* tawarPindah(3, 3, true); yield 1.4;
  yield* tundukan(.8, function* () { yield .6; suaraDari('t_kedip', K.tari, { keras: 1.2, dekat: 2.4 }); UI.kata('Tari', 'Mereka tidak berkedip. Lihat matanya.', 3.6); yield 3.8; G.dapatPetunjuk('kedip'); }); yield 2; yield* rangkaian(2);
  yield* hitungKursi(kl); yield 1.6; yield* rangkaian(2, { min: 1.3, maks: 2.3 });
  yield* tundukan(1.0, function* () { yield .6; suaraDari('w_istri', K.wirya, { keras: 1.5, dekat: 2.6 }); UI.kata('Wirya', 'Di depan saya itu… istri saya. Dia sudah nggak kenal saya.', 5.4); yield 5.8; }); yield 1.4; yield* rangkaian(1);
  /* Wirya */
  JS.henti(kl); N.tahan = 1; lepasPundak(); K.makan = false; A.jedaRambat = true; const w = K.wirya; w.gemetar = 1; w.diam = true; suaraDari('w_nangis', w, { keras: 1.3, dekat: 2.6 }); UI.bunyi('tangisan minta tolong dari ujung meja', w.kepala, 3.2); UI.kata('Wirya', 'Saya mau pulang… tolong…', 3.6); for (const t of K.tamu) if (!t.hidup) { t.lihat = w.kepala; t.lajuKepala = acak(1.5, 3.5); } yield 1.6; N.jalanKe(w.s, w.k, 2.4); yield 2.6;
  let tolong = false; const gls = D.dataPiring(P.s, P.k); A.bantu = { nama: 'Jatuhkan gelas, alihkan perhatian mereka', f: () => { tolong = true; A.bantu = null; BUNYI.pecah({ keras: 1 }); if (gls) gls.gisi = 0; D._perluPiring = true; UI.bunyi('gelasmu pecah', null, 1.4); } };
  UI.bantuan('Mereka akan menertawakan Wirya. Ikut tertawa (<kbd>D</kbd>), atau tahan <kbd>E</kbd> untuk mengalihkan perhatian. Kalau kamu menolongnya, mereka menatap<b>mu</b>.', 8); yield 2.6; if (!tolong) { const c = A.gelombang('tawa', { lebar: 2.2 }); while (c.status === 'tunggu' && !tolong) yield; if (tolong) c.status = 'batal'; }
  A.bantu = null; w.gemetar = .3; for (const t of K.tamu) { t.lihat = null; t.lajuKepala = 0; }
  if (tolong) { G.wirya = 'selamat'; for (const t of K.tamu) t.antre = []; A.kebal = true; A.tambahTatap(5, 'kamu memecahkan gelas'); yield 1.2; A.kebal = false; N.jalanKe(P.s, P.k, 1.8); yield () => N.sampai || A.kelebihan; if (!A.kelebihan) { N.lihat = K.targetPemain; suaraDari('h_kenapa', N.kepalaDunia, { keras: 1 }); UI.kata('Nyonya Rumah', 'Kenapa… tidak dimakan?', 2.6); yield 3; N.lihat = null; } suaraDari('w_makasih', w, { keras: 1.1, dekat: 2.6 }); UI.kata('Wirya', 'Terima kasih.', 2); }
  else { G.wirya = 'hilang'; yield 1.6; yield () => N.sampai || A.kelebihan; N.pose = 'mulut'; N.tBungkuk = .55; N.sasaranTangan = [new V3(w.x - w.s * .12, 1.05, w.z), new V3(w.x, 1.0, w.z + .16)]; suaraDari('h_buka', N.kepalaDunia, { keras: 1.1, dekat: 2.4 }); UI.kata('Nyonya Rumah', 'Buka mulutnya.', 2.4); w.gemetar = 1; yield 2.8; w.gemetar = 0; BUNYI.telan({ pos: w.kepala, keras: 1.4 }); UI.bunyi('suara menelan di ujung meja', w.kepala, 2.2); w.hidup = false; w.pucat = .9; w.diam = false; w.tatap = 1; w.tSenyum = 1; yield 1.8; lepasPundak(); yield 2.6; w.tatap = 0; w.tSenyum = 0; }
  w.diam = false; K.makan = true; yield* nyonyaPulang(2.4); A.jedaRambat = false; yield* rangkaian(4, { min: 1.2, maks: 2.2 }); yield* tawarPindah(5, 2); yield 1;
  yield* tundukan(1.2, function* () { if (rngAcak() < .5) SERAM.tukar(); yield* SERAM.napas(); }); yield 1.2; yield* rangkaian(2, { min: 1.2, maks: 2 });
}

/* Nyonya menghitung kursi satu per satu. Bertahan menunduk sampai ia lewat. */
function* hitungKursi(kl) {
  JS.henti(kl); N.tahan = 1; lepasPundak(); const s = P.s || 1; N.jalanKe(s, jepit(P.k + 11, 6, 19), 2.4); yield* gel('minum'); yield () => N.sampai; yield .8; UI.pikir('Ia menghitung sesuatu.', 2.4);
  yield* tundukan(.6, function* () {
    N.pose = 'gantung'; N.jalanKe(P.s, P.k, 1.15); let n = 0, zA = N.sisa; UI.bantuan('Ia menghitung kursi, satu per satu, ke arahmu. <b>Jangan angkat kepala.</b>', 5);
    while (!N.sampai && !A.kelebihan) { if (Math.abs(zA - N.sisa) > .8 || !n) { zA = N.sisa; n++; const p = N.kepalaDunia.clone(); p.y = .9; BUNYI.denting({ pos: p, keras: 3, dekat: 2.4 }); if (n <= 6) BUNYI.main('n' + n, { pos: N.kepalaDunia.clone(), orang: 1, keras: 1, dekat: 2 }); if (n < 5 || n % 3 === 0) UI.bunyi('sendok mengetuk sandaran kursi', p, 1.2); } yield .05; }
    if (A.kelebihan) return; N.pose = 'bahu'; N.tBungkuk = .62; tanganPundak(.98); K.makan = false; G.senyap = .85; BUNYI.main('endus', { pos: N.kepalaDunia.clone(), keras: 1.1, dekat: .8 }); UI.bunyi('sesuatu mengendus rambutmu', null, 2.4); yield 2.6; BUNYI.main('h_satu', { pos: N.kepalaDunia.clone(), orang: 1, keras: 1.2, dekat: .8 }); UI.kata('Nyonya Rumah', 'Empat puluh…', 1.7); BUNYI.jantung(1); yield 1.7; UI.kata('Nyonya Rumah', '…satu.', 2); yield 1.6; BUNYI.napas({ pos: N.kepalaDunia.clone(), keras: 1.5, dekat: .7 }); yield 2.2; G.senyap = 0; K.makan = true; lepasPundak(); N.jalanKe(0, 99, 1.5); G.dapatPetunjuk('hitung'); yield 1.5; { const p = N.kepalaDunia.clone(); p.y = 1.2; BUNYI.denting({ pos: p, keras: 3.4, dekat: 2.6 }); UI.bunyi('satu ketukan lagi, bukan di kursi', p, 2.6); } yield 1.6;
  }); G.senyap = 0; K.makan = true; N.tahan = 0; if (!A.kelebihan) UI.pikir('Empat puluh satu. Semua kursi sudah ada orangnya.', 4); yield 1.4;
}

/* ---- 3. Lauk tertutup ---- */
function kertasTeks(baris) { const [c, x] = TEKSTUR.kanvas(512, 512); x.fillStyle = '#e9ddbd'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#2c1a10'; x.textAlign = 'center'; baris.forEach((b, i) => { x.font = (b[1] || 34) + 'px Georgia, serif'; x.fillText(b[0], 256, b[2] || 80 + i * 46); }); const t = TEKSTUR.jadi(c); return t; }
function isiPiring(j) { const g = D.isiKeliling; while (g.children.length) g.remove(g.children[0]); if (j < 2) { const t = kertasTeks(j === 0 ? [['41 kursi', 60], ['IIII IIII IIII IIII', 40, 170], ['IIII IIII IIII IIII', 40, 230], ['I', 40, 290], ['untuk Nyonya: —', 38, 400]] : [['Daftar tamu', 48], ['38. ………', 34, 150], ['39. ………', 34, 200], ['40. Nara', 40, 255], ['41. kamu', 40, 310], ['Tuan rumah: (belum', 32, 400], ['pernah duduk)', 32, 440]]); const m = new THREE.Mesh(new THREE.PlaneGeometry(.21, .21), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.position.y = .012; g.add(m); } else { const m = new THREE.Mesh(TUBUH.tangan(1, 1.2, 8), new THREE.MeshPhongMaterial({ color: 0x9a938a, shininess: 20 })); m.rotation.x = PI; m.position.y = -.2; const l = new THREE.Mesh(TUBUH.ruas(.34, .036, .024), m.material); l.rotation.x = PI; l.position.y = .34; m.add(l); g.add(m); G.tanganPiring = m; } }
function* edarPiring(j) {
  isiPiring(j); const q = D.keliling; q.visible = true; q.rotation.y = P.yawBadan + PI; D.tutupKeliling.position.y = .025; D.tutupKeliling.rotation.set(0, 0, 0); const zP = P.s ? P.z : 7.62, xP = P.s ? P.x * .27 : 0; let z = -7.6; const y = MEJA.t + .012; q.position.set(0, y, z); UI.bunyi('piring bergeser di atas meja', null, 2); const lj = 3.3 + j * .4; let ln = 19;
  while (z < zP) { z = Math.min(zP, z + lj * .033); q.position.set(xP * halus(zP - 2.5, zP, z), y, z); const k = Math.round((7.6 - z) / .8); if (k < ln) { ln = k; for (const s of [1, -1]) { const t = K.diKursi(s, k); if (t && !t.tatap) K.gerak(t, 'angguk', K.waktu, { persis: 1 }); } if (k % 2 === 0) BUNYI.denting({ pos: q.position.clone(), keras: .7, dekat: 2 }); } yield .033; }
  let buka = false; yield* tundukan(.8, function* () {
    A.bantu = { nama: 'Angkat tudung piring', f: () => { buka = true; A.bantu = null; } }; if (j === 0) UI.bantuan('Mereka menunduk supaya tidak melihat isinya. Kamu bisa mengintip: tahan <kbd>E</kbd>. Mungkin ada petunjuk, mungkin ada yang melihatmu.', 8); let getar = 0; const t0 = K.waktu, lama = j === 0 ? 6.5 : 5; 
    while (!buka && K.waktu - t0 < lama) { if (j === 2) { getar += .04; const g = Math.sin(getar * 41) * Math.max(0, Math.sin(getar * 3)); D.tutupKeliling.position.y = .025 + Math.abs(g) * .012; D.tutupKeliling.rotation.z = g * .05; if (Math.random() < .12) BUNYI.denting({ pos: q.position.clone(), keras: .5 }); } yield .04; }
    A.bantu = null; if (!buka) return; P._ap = { ke: -.56, u: -.2 };
    if (j < 2) { for (let u = 0; u < 1; u += .05) { D.tutupKeliling.position.y = .025 + halus(0, 1, u) * .16; D.tutupKeliling.position.z = halus(0, 1, u) * .12; D.tutupKeliling.rotation.x = halus(0, 1, u) * .9; yield .03; } BUNYI.kertas({ keras: .7 }); yield .7; G.dapatPetunjuk(j === 0 ? 'hitung' : 'duduk'); yield 2.2; D.tutupKeliling.position.set(0, .025, 0); D.tutupKeliling.rotation.set(0, 0, 0); A.tambahTatap(2, 'kamu mengintip isi piring'); }
    else { for (let u = 0; u < 1; u += .09) { D.tutupKeliling.position.y = .025 + u * .1; yield .03; } BUNYI.hentak(); BUNYI.main('jerit', { keras: BUNYI.lembut ? .15 : .55, lama: 1.1 }); G.goyang = 1; UI.bunyi('tangan itu menyambar', null, 1.4); const m = G.tanganPiring; for (let u = 0; u < 1; u += .12) { m.position.y = campur(-.2, .20, halus(0, 1, u)); D.tutupKeliling.position.y = .13 + u * .5; D.tutupKeliling.rotation.x = u * 2; yield .02; } const z0 = m.position.z; for (let u = 0; u < 1; u += .09) { m.position.z = z0 + halus(0, 1, u) * .30; m.position.y = campur(.20, .10, halus(.2, 1, u)); m.rotation.x = PI + halus(0, 1, u) * 1.0; yield .03; } yield .12; P.kelopakSasar = 1; yield .5; q.visible = false; P.kelopakSasar = 0; A.tambahTatap(6, 'kamu membuka yang tidak boleh dibuka'); yield .6; }
  }); D.keliling.visible = false; A.bantu = null; yield* sesudahAman();
}
function* hid3() {
  JS.jalan(SERAM.salahArah()); yield* rangkaian(2, { min: 1.4, maks: 2.4, pengecoh: .35 }); yield* edarPiring(0); yield 1.4;
  const kl = JS.jalan(nyonyaKeliling()); yield* rangkaian(3, { min: 1.2, maks: 2.3, tipu: .22, pengecoh: .35 }); yield* tawarPindah(6, 3); yield 1.2; JS.henti(kl); N.tahan = 1; lepasPundak();
  /* tangan di pundak: bertahan menunduk sampai kursi berderit */
  yield* tundukan(1.4, function* () { yield .5; yield* SERAM.pundak(2.4); N.jalanKe(0, 99, 1.6); yield .8; }); N.tahan = 0; yield 1.6; yield* rangkaian(1); yield* suapiSebelah(); yield* rangkaian(2, { min: 1.1, maks: 2, tipu: .2, pengecoh: .4, balik: .3 });
  UI.bantuan('Dentingnya tiga kali. Mereka akan bergerak <b>tiga kali berturut-turut</b>.', 5); yield 1.2; yield* rantai(3); yield 1.8; yield* bawahMeja(); yield 1.8; yield* rangkaian(1); yield* tidakMenunduk(); yield 1.4; JS.jalan(SERAM.condong()); yield* rangkaian(2, { min: 1.2, maks: 2.2, pengecoh: .3 }); yield* edarPiring(2); yield 1.2; yield* rangkaian(3, { min: 1.1, maks: 1.9, tipu: .2 });
}
/* kartumu jatuh ke kolong meja, dan kolongnya tidak kosong */
function* bawahMeja() {
  const kr = D.kartu41, f = [Math.sin(P.yawBadan), Math.cos(P.yawBadan)]; N.tahan = 1; lepasPundak(); N.jalanKe(0, 99, 2); A.jedaRambat = true; for (let u = 0; u < 1; u += .09) { kr.position.y = MEJA.t + .036 + Math.sin(u * PI) * .05; kr.position.x -= f[0] * .02; kr.position.z -= f[1] * .02; yield .03; } kr.visible = false; BUNYI.kertas({ keras: .7 }); UI.pikir('Kartu nomorku jatuh ke bawah meja.', 3); yield 1.4;
  let turun = false; A.bantu = { nama: 'Ambil kartu di bawah meja', f: () => { turun = true; A.bantu = null; } }; UI.bantuan('Tanpa kartu nomor, kursimu dianggap kosong. Tahan <kbd>E</kbd> untuk mengambilnya.', 6); const t0 = K.waktu; let tegur = 0; while (!turun && !A.kelebihan) { yield .1; if (K.waktu - t0 > 12 + tegur * 8) { tegur++; A.tambahTatap(2, 'kursimu tidak punya nomor'); } if (tegur > 3) break; } A.bantu = null; if (!turun) { D.kartuKe(P); A.jedaRambat = false; N.tahan = 0; return; }
  /* di kolong */
  A.kebal = true; A.aktif = false; T.tampak(false); const cx = P.s * .16, cz = P.s ? P.z : 7.7; P.bawah = { u: 0, x: cx, z: cz }; P.yaw = 0; P.pitch = -.02; const jauh = K.tamu.filter(t => t.ada && !t.nama && t.s === (P.s || 1)).sort((a, b) => A.jarakKursi(b) - A.jarakKursi(a)); const m = jauh[jauh.length > 4 ? 3 : 0]; const smp = { x: m.x, z: m.z, yaw: m.yaw }; m.x = -.05; m.z = cz - 5.6; m.yaw = 0; m.geser.y = -.26; m.kolong = 1; m.aksi = null; m.antre = []; m.kebal = 1; m.tatap = 0; m.lihat = null; m.diam = true;
  kr.visible = true; kr.position.set(cx + (P.s > 0 ? -.55 : .55), .012, cz + .75); kr.rotation.set(-PI / 2, 0, .5); G.senyap = .75; BUNYI.kursiGeser({ keras: .3 }); const ky = BUNYI.main('kunyah', { pos: new V3(0, .3, m.z), keras: 1.6, dekat: 1.4 }); UI.bunyi('sesuatu mengunyah di ujung kolong', { x: 0, y: 0, z: m.z }, 3); yield 1; UI.bantuan('Kartunya di belakangmu. Pandang, lalu tahan <kbd>E</kbd>.', 6); 
  let dapat = false, jr = 5.6, dengar = false; const arahK = () => { const dx = kr.position.x - KAM.position.x, dy = kr.position.y - KAM.position.y, dz = kr.position.z - KAM.position.z, l = Math.hypot(dx, dy, dz); return (-Math.sin(P.yaw) * Math.cos(P.pitch) * dx + Math.sin(P.pitch) * dy - Math.cos(P.yaw) * Math.cos(P.pitch) * dz) / l; }; G.aksiKolong = () => arahK() > .86 ? { nama: 'Ambil kartu', lama: 1.7, f: () => { dapat = true; } } : null; const mulai = K.waktu;
  while (!dapat && K.waktu - mulai < 40) { yield .05; const lh = -Math.cos(P.yaw) * -1 * Math.cos(P.pitch); if (lh > .45) { m.lihat = K.targetPemain; if (!dengar && K.waktu - mulai > 1.5) { dengar = true; if (ky) ky.stop(.05); UI.bunyi('kunyahannya berhenti', null, 1.8); m.tSenyum = .5; } } else if (jr > 1.05) { const q = jr; jr = Math.max(1.05, jr - .05 * 1.55); m.z = cz - jr; if (Math.floor(q * 2.2) !== Math.floor(jr * 2.2)) { BUNYI.langkahNyonya({ pos: new V3(0, .1, m.z), keras: 1.5 }); UI.bunyi('sesuatu merangkak', { x: 0, y: 0, z: m.z }, 1); } m.tSenyum = 1.4; } }
  G.aksiKolong = null; kr.visible = false; BUNYI.kertas({ keras: .8 }); if (dapat) { m.z = cz - 1.34; m.x = cx * .6; m.lihat = K.targetPemain; m.lajuKepala = 30; m.tSenyum = 1.5; m.pecah = .8; m.tatap = 1; yield .12; P.lihatKe(m.kepala.x, m.kepala.y, m.kepala.z, .42); yield .4; G.goyang = .5; P.tegang = 1; BUNYI.gesek({ lama: 1, keras: BUNYI.lembut ? .15 : .5 }); BUNYI.main('kesiap', { keras: BUNYI.lembut ? .3 : .8 }); yield .75; } P.kelopakSasar = 1; yield .3; P.bawah.naik = true; P.yaw = sudutPendek(P.yawBadan + PI); P.pitch = -.1; yield .7; Object.assign(m, smp); m.geser.y = 0; m.kolong = 0; m.pecah = 0; m.tatap = 0; m.kebal = 0; m.lihat = null; m.tSenyum = 0; m.lajuKepala = 0; m.diam = false; P.bawah = null; T.tampak(true); D.kartuKe(P); G.senyap = 0; P.kelopakSasar = 0; A.kebal = false; A.aktif = true; A.jedaRambat = false; N.tahan = 0; yield 1.2;
}
/* ---- 4. Kain ---- */
function putarKeKain(v) { for (const t of K.tamu) { if (t.nama === 'karsa') continue; t.tPutar = v ? sudutPendek(-PI / 2 - t.yaw) : 0; } }
function sil(i, z, h, g, e = .06, j = 0) { D.uKain.uSil.value[i].set(z, h, g, e); const a = D.uKain.uSilJ.value; a.setComponent(i, j); }
function* hid4() {
  yield* rangkaian(3, { min: 1.2, maks: 2, pengecoh: .3, tipu: .2 }); yield* tawarPindah(8, 2); yield 1; yield* rantai(3); yield 1.6;
  UI.bantuan('Mereka berdiri. Tekan <kbd>Q</kbd>.', 5); yield .8; A.bolehBerdiri = true; yield* gel('berdiri', { lebar: 2.8 }); if (!P.mauBerdiri) { yield .8; P.mauBerdiri = true; BUNYI.kursiGeser({ keras: .5 }); } yield .8; K.makan = false; putarKeKain(true); N.tahan = 1; lepasPundak(); N.ada = false; P.hadapSasar = -PI / 2; P.lihatKe(-6, 1.3, P.z, 1.2); UI.pikir('Semua menghadap ke kain. Kecuali Mbah Karsa.', 3.2); yield 3.4;
  const minggir = P.s === 1 ? K.tamu.filter(t => t.ada && t.s === -1 && Math.abs(t.z - P.z) < 1.9).map(t => { const d = t.z - P.z, q = Math.abs(d); return { t, g: (d < -.1 ? -1 : 1) * (q < .4 ? .80 : q < 1.2 ? .62 : .34) }; }) : []; if (minggir.length) { BUNYI.kursiGeser({ pos: new V3(-1.2, .3, P.z), keras: .8 }); JS.jalan((function* () { for (let u = 0; u <= 1; u += .03) { for (const m of minggir) m.t.geser.z = m.g * halus(0, 1, u); yield .03; } })()); UI.pikir('Mereka memberi celah, tepat di depanku.', 3); yield 3; }
  UI.bantuan('Jangan menoleh ke belakang. Apa pun yang kamu dengar.', 5); const jaga = { langgar: 0, aktif: true }; const pj = JS.jalan(jagaBelakang(jaga)); const z0 = P.z;
  /* bayangan lewat di balik kain */
  const jl = (i, dari, ke, h, lama, j = 0) => JS.jalan((function* () { for (let u = 0; u < 1; u += .04 / lama) { sil(i, campur(dari, ke, u), h + Math.abs(Math.sin(u * lama * 5)) * .025, .93 * halus(0, .12, u) * (1 - halus(.88, 1, u)), .05, j); yield .04; } sil(i, 0, 0, 0); })());
  jl(0, z0 - 5, z0 + 5, 1.55, 6); yield 2.4; jl(1, z0 + 5, z0 - 5, 1.62, 6.4); UI.bunyi('langkah di balik kain', { x: -6.4, y: 1, z: z0 }, 2.6); for (let i = 0; i < 9; i++) J.nanti(i * .55, () => BUNYI.langkah({ pos: new V3(-6.6, 0, z0 + 4 - i), keras: .8, dekat: 4 })); yield 3.4;
  suaraDari('r_sini', new V3(P.x + 1.7, 1.2, P.z + .4), { keras: 1.1 }); UI.kata('Nara?', 'Kak, lihat sini, Kak.', 3); yield 4.2; suaraDari('t_belakang', new V3(P.x + .3, 1.3, P.z + 1.2), { keras: .9 }); UI.kata('Tari', 'Jangan lihat ke belakang.', 2.6); yield 3.4;
  /* diam: sosok bertudung lewat dekat sekali di balik kain */
  yield* diamDulu(5.5, function* () { N.masukJalur(Nyonya.param(0, 99)); UI.bunyi('dengung lalat tepat di balik kain', { x: -6.4, y: 1.6, z: z0 }, 2.8); for (let u = 0; u < 1; u += .0075) { const z = campur(z0 - 5.5, z0, halus(0, .8, u)); sil(2, z, campur(1.95, 2.42, halus(.55, 1, u)), .98 * halus(0, .1, u), campur(.09, .03, u), 2); BUNYI.putar('lalat', { pos: new V3(-5.4, 1.7, z), keras: .9 }); yield .04; } yield .8; for (let u = 1; u > 0; u -= .06) { sil(2, z0, 2.42, .98 * u, .05, 2); yield .03; } sil(2, 0, 0, 0); });
  yield 1.4; suaraDari('r_lama', new V3(P.x + 1.1, 1.2, P.z - .2), { keras: 1.2, dekat: 1.1 }); UI.kata('Nara?', 'Kok lama banget, Kak?', 2.6); JS.jalan(SERAM.napas()); yield 4.4;
  /* empat bayangan berhenti dan melambai berbarengan dengan napasmu */
  for (let i = 0; i < 4; i++) { const z = z0 - 2.4 + i * 1.6; JS.jalan((function* () { yield i * .5; for (let u = 0; u < 1; u += .04) { sil(i, z, 1.6 + i * .03, .92 * u, .05, i === 2 ? 2 : 0); yield .04; } })()); } yield 3; yield* diamDulu(4.2, function* () { for (let u = 0; u < 1; u += .012) { sil(2, z0 + .8 - .8 * u, 1.66 + u * .72, .92 + .07 * u, .05, 2); yield .04; } G.senyap = 1; yield .6; for (let i = 0; i < 4; i++) sil(i, 0, 0, 0); yield .7; G.senyap = 0; });
  /* angin menyingkap kain. Selagi mata tertuju ke sana, satu kepala di barisan ini berputar. */
  yield 1; UI.bunyi('angin', null, 2); for (let u = 0; u < 1; u += .014) { D.uKain.uAngin.value = 1 + Math.sin(u * PI) * 7; yield .04; } D.uKain.uAngin.value = 1; yield 1; yield* wajahDiRambut(); yield 1;
  jaga.aktif = false; JS.henti(pj); yield .6; suaraDari('k_duduk', K.karsa, { keras: 1.3, dekat: 3 }); UI.kata('Mbah Karsa', 'Ia tidak pernah duduk, Nak. Tidak pernah.', 4); yield 4.4; G.dapatPetunjuk('duduk'); putarKeKain(false); for (const m of minggir) m.t.geser.z = 0; P.hadapSasar = null; yield 1.2;
  UI.bantuan('Mereka duduk kembali. Tekan <kbd>Q</kbd>.', 4); N.ada = true; N.masukJalur(Nyonya.param(0, 99)); N.pose = 'ting'; N.tahan = 0; yield* gel('berdiri', { duduk: true, lebar: 2.8 }); if (P.mauBerdiri) P.mauBerdiri = false; K.makan = true; A.bolehBerdiri = false; yield 1.6;
  yield* rangkaian(3, { min: 1.1, maks: 1.9, tipu: .2, pengecoh: .4, balik: .4 }); yield* rantai(3); yield 1.4; JS.jalan(SERAM.condong()); yield* rangkaian(3, { min: 1, maks: 1.7, tipu: .25, pengecoh: .45, balik: .4 }); yield* tundukan(1.0, function* () { yield 1; yield* SERAM.bawahMeja(); }); yield 1.4;
}
function* diamDulu(d, isi) { UI.bantuan('<b>Diam.</b> Jangan bergerak, jangan menekan apa pun, jangan menggerakkan pandangan.', d); A.mulaiBeku(); BUNYI.dengung({ lama: d + 1, keras: .6 }); const j = JS.jalan(isi()); yield d; yield () => j.selesai; A.akhiriBeku(); K.makan = false; }
/* yang ada di belakang, bila kamu menoleh */
function* jagaBelakang(jaga) {
  while (true) { yield .05; if (!jaga.aktif || A.kelebihan) continue; const d = Math.abs(sudutPendek(P.yaw - PI / 2)); if (d < 1.95) continue; jaga.langgar++; const c = K.tamu.filter(t => !t.nama).slice(0, 15); const sm = c.map(t => ({ x: t.x, z: t.z, yaw: t.yaw, p: t.tPutar })); c.forEach((t, i) => { const b = i < 6 ? 0 : 1, n = b ? 9 : 6, q = (b ? i - 6 : i) / (n - 1) - .5, a = q * 2.2, r = b ? 1.55 : .92; t.x = P.bx + Math.cos(a) * r; t.z = P.bz + Math.sin(a) * r; t.yaw = Math.atan2(P.bx - t.x, P.bz - t.z); t.putar = t.tPutar = 0; t.mundur = -.34; t.tatap = 1; t.kebal = 1; t.lajuKepala = 40; t.tSenyum = 1.4; t.pecah = .55; });
    BUNYI.hentak(); BUNYI.main('kesiap', { keras: .7 }); G.goyang = 1; P.tegang = 1; yield 1.15; P.kelopakSasar = 1; yield .24; c.forEach((t, i) => { Object.assign(t, { x: sm[i].x, z: sm[i].z, yaw: sm[i].yaw, tPutar: sm[i].p, putar: sm[i].p, mundur: 0, tatap: 0, kebal: 0, lajuKepala: 0, tSenyum: 0, pecah: 0 }); }); P.lihatKe(-6, 1.3, P.z, .3); yield .3; P.kelopakSasar = 0; A.tambahTatap(4, 'kamu menoleh ke belakang'); yield 2.5; }
}

/* ---- 5. Cermin: sekarang mereka yang menirumu ---- */
class Cermin {
  constructor(o = {}) { this.lag = o.lag || .55; this.lagBangun = o.lagBangun || 2; this.buru = !!o.buru; this.tAkhir = K.waktu; this.n = 0; this.tekan = o.tekan !== false; this.tKena = -9; this.naik = 0; this.per = o.per || .012; }
  tiru(j) {
    const w = K.waktu; this.tAkhir = w; this.n++; this.naik = 0; const lag = j === 'bangun' ? this.lagBangun : this.lag; const pr = j === 'bangun' ? .012 : this.per, kapan = k => w + lag + Math.abs(k - P.k) * pr;
    for (const t of K.tamu) if (t.ada && !t.tolak) { if (j === 'berdiri') K.gerak(t, P.mauBerdiri ? 'berdiri' : 'duduk', kapan(t.k)); else { if (j === 'tunduk') t.antre = t.antre.filter(a => a.nama !== 'bangun'); K.gerak(t, j, kapan(t.k)); } }
    if (j !== 'bangun') A._bunyiGelombang(j, kapan, {}, { t: w + lag }); else J.nanti(Math.max(.05, lag - .5), () => { BUNYI.derit({ pos: K.tamu[8].kepala, keras: .9 }); UI.bunyi('kursi berderit — mereka akan bangun', K.tamu[8].kepala, 1.4); });
    if (this.padaTiru) this.padaTiru(j);
    const pc = this.pancing; if (pc && pc.j === j) { this.pancing = null; BUNYI.benar(); UI.nilai('tepat'); A.kurangTatap(3); this.tKena = w + 4; this.umpan = pc.t; UI.pikir('Nyonya berjalan ke arahnya, bukan ke arahku.', 3); return; }
    if (this.buru && !P.tekanTunduk && j !== 'bangun' && A.nyonyaDekat(2.7) && w - this.tKena > 5) { this.tKena = w; A.tambahTatap(5, 'Nyonya melihat kamu yang memulai'); BUNYI.salah(); A.ditegur(); }
  }
  langkah(dt) { if (!this.tekan || A.kelebihan || P.transit) return; const d = K.waktu - this.tAkhir; if (d > 4 && A.telan >= 3) A.mauSendiri(1.0); if (d > 8 && !P.tekanTunduk && !A.nyonyaDekat(3.2)) { this.naik += dt; if (this.naik > 2.4) { this.naik = 0; A.tambahTatap(1, 'mereka menunggu kamu bergerak'); if (!A.pernah.tunggu) { A.pernah.tunggu = 1; UI.pikir('Mereka menunggu. Aku harus memulai sesuatu.', 3); } } } if (P.tekanTunduk && d > 9) { this.naik += dt; if (this.naik > 3) { this.naik = 0; A.tambahTatap(1, 'kamu menunduk terlalu lama'); } } }
}
function* hid5() {
  yield* gel('suap'); yield 1.6; yield* denting(); yield 1; for (const t of K.tamu) if (!t.hidup) { t.lihat = P.titikTangan; t.lajuKepala = acak(1.5, 3); } K.makan = false; UI.pikir('Mereka menunggu.', 2.6); yield 3.6;
  yield* kepalaIkut(); yield* sesudahAman();
  const c = A.cermin = new Cermin({ lag: .6, lagBangun: { santai: 2.7, biasa: 2.15, kelam: 1.8 }[G.kes] }); K.makan = false; UI.bantuan('Coba bergerak: menyuap, bertepuk, apa saja.', 7); yield () => c.n > 0; yield 1.9; for (const t of K.tamu) { t.lihat = null; t.lajuKepala = 0; } yield 2.4;
  UI.bantuan('Mereka selalu terlambat sedikit. Tahan <kbd>S</kbd> sampai semua menunduk, <b>lepas</b>, lalu selagi mereka belum bangun tahan <kbd>F</kbd> untuk pindah ke dekat Nara.', 11); let pindah = 0; const tawar = () => { const [s, k] = kursiDi((P.k < 0 ? 3 : P.k) + 2); if (A.tawarkan(s, k)) { pasangBenang(s, k); A.kosong.pesan = pesanBenang(); } };
  let ajar = K.waktu; A.padaPindah = () => { pindah++; }; const dekatNara = () => Math.hypot(P.x - K.nara.x, P.z - K.nara.z) < 2.3; let tt = K.waktu, buru = null, aneh = false; JS.jalan((function* () { yield () => pindah >= 1; yield* cerminWajah(); })());
  while (!dekatNara()) {
    yield .1; if (A.kelebihan || P.transit) { tt = K.waktu; continue; } if (!A.kosong && K.waktu - tt > 1.2 && P.tunduk > .8) tawar();
    if (pindah >= 1 && !buru) { buru = JS.jalan(pemburu()); c.buru = true; suaraDari('h_mulai', N.kepalaDunia, { keras: 1.3, dekat: 3 }); UI.kata('Nyonya Rumah', 'Siapa… yang memulai?', 3); UI.bantuan('Nyonya mencari siapa yang memulai. Kalau semua kepala menoleh ke arahnya dan lalatnya terdengar dekat, <b>jangan bergerak</b> sampai ia lewat.', 7); }
    if (pindah >= 2 && !aneh) { aneh = true; JS.jalan(yangMendahului(c)); }
    if (K.waktu - ajar > 24 && !dekatNara()) { ajar = K.waktu; UI.bantuan('Tahan <kbd>S</kbd> sampai semua menunduk, lepas, lalu tahan <kbd>F</kbd> sebelum mereka bangun.', 6); }
  }
  const r = K.nara; A.padaPindah = null; A.tarikTawaran(); yield () => !P.transit; if (buru) JS.henti(buru); c.buru = false; N.tahan = 1; lepasPundak(); JS.jalan(nyonyaPulang(1.6)); r.hidup = false; r.pucat = .55; r.diam = true; yield 1; P.lihatKe(r.kepala.x, 1.12, r.kepala.z, 1); UI.pikir('Nara.', 2.2); yield 3.4; suaraDari('r_enak', r, { keras: 1.2 }); UI.kata('Nara', 'Enak kok, Kak. Cobain, deh.', 3); r.lihat = K.targetPemain; r.tSenyum = .8; yield 3.8;
  UI.bantuan('Bisikkan sesuatu yang hanya kalian berdua tahu. Ingat isi suratnya.', 6); c.tekan = false; yield 1.6;
  for (const q of NASKAH.ingatan) {
    const op = [[q.benar, 1], ...q.salah.map(s => [s, 0])].sort(() => rngAcak() - .5); const mati = new Set();
    while (true) {
      const p = UI.pilih(q.tanya, op.filter(o => !mati.has(o[0])).map(o => o[0])); yield () => p.hasil !== null || A.kelebihan; if (A.kelebihan) { UI.tutupPilih(); yield* sesudahAman(); continue; }
      if (p.teks === q.benar) { BUNYI.benar(); r.pucat *= .55; r.tSenyum *= .4; yield .9; if (q.berkedip) { r.hidup = true; r.tKedip = .1; r.lihat = K.gelangNara(); yield 2.2; r.lihat = K.targetPemain; } if (q.suara) { suaraDari(q.suara, r, { keras: 1.3 }); UI.kata('Nara', q.jawab, 3.2); yield 3.4; } else yield .6; break; }
      mati.add(p.teks); BUNYI.salah(); A.tambahTatap(3, 'Nara tidak mengenali kata-katamu'); UI.pikir('Bukan itu.', 2); r.tSenyum = Math.min(1.3, r.tSenyum + .4); yield 2.4;
    }
  }
  r.hidup = true; r.diam = false; r.tSenyum = 0; r.pucat = 1; BUNYI.lonceng({ keras: .6 }); suaraDari('r_kak', r, { keras: 1.3 }); UI.kata('Nara', 'Kak?', 2.2); yield 2.8; suaraDari('r_pulang', r, { keras: 1.2 }); UI.kata('Nara', 'Pulang, yuk.', 2.4); yield 3; yield* alihkan(c);
  suaraDari('k_nanti', K.karsa, { keras: 1.8, dekat: 5 }); UI.kata('Mbah Karsa', 'Dulu saya yang bilang ke dia, “Nanti saja duduknya.”', 4.6); yield 5.2; suaraDari('k_ajak', K.karsa, { keras: 1.6, dekat: 5 }); UI.kata('Mbah Karsa', 'Ajak semuanya. Baru ia mau.', 3.6); yield 3.4; G.dapatPetunjuk('undang'); yield 2;
}
/* Nyonya mencium napas Nara. Satu-satunya yang bisa mengalihkannya: tiga puluh enam orang yang meniru kamu */
function* alihkan(c) {
  const r = K.nara; UI.bunyi('lalat mendekat', null, 2.4); N.tahan = 1; N.ada = true; N.pose = 'gantung'; N.lihat = r.kepala; N.jalanKe(r.s, r.k, 2.5); P.lihatKe(r.kepala.x, 1.25, r.kepala.z, 1.2); r.gemetar = .6; yield () => N.sampai || A.kelebihan; yield* sesudahAman();
  let ribut = false; c.padaTiru = j => { if (j === 'tawa' || j === 'tepuk') ribut = true; }; const pegang = () => { N.tahan = 1; N.masukJalur(Nyonya.param(r.s, r.k)); N.pose = 'bahu'; N.tBungkuk = .6; N.lihat = r.kepala; N.sasaranTangan = [new V3(r.x, 1.0, r.z - .15 * r.s), new V3(r.x, 1.0, r.z + .15 * r.s)]; r.gemetar = 1; };
  pegang(); BUNYI.main('endus', { pos: N.kepalaDunia.clone(), keras: 1.3, dekat: 1.4 }); UI.bunyi('Nyonya mengendus rambut Nara', null, 2.6); BUNYI.jantung(1); const pesan = () => UI.bantuan('Nyonya mencium napas Nara, dan semua tamu masih menirumu. <b>Buat keributan:</b> <kbd>D</kbd> tertawa atau <kbd>A</kbd> bertepuk.', 8); yield 2.2; pesan(); let t0 = K.waktu, kali = 0;
  while (!ribut && kali < 3) { yield .1; if (A.kelebihan) { yield* sesudahAman(); pegang(); t0 = K.waktu; pesan(); continue; } if (K.waktu - t0 > 8) { t0 = K.waktu; kali++; r.tSenyum = kali * .35; BUNYI.jantung(1); A.tambahTatap(3, 'napas Nara makin keras'); pesan(); } }
  c.padaTiru = null; UI.tutupBantuan(); yield 1.1; const jauh = new V3(-P.x * 3, 1.4, P.z + 9); N.tBungkuk = 0; lepasPundak(); N.lihat = jauh; N.pose = 'gantung'; yield 1.3; r.gemetar = .15; r.tSenyum = 0; r.lihat = K.targetPemain; const n = K.tamu.filter(t => t.ada && !t.hidup).length; UI.pikir(ribut ? `${n} orang ribut karena aku. Nyonya berbalik mencari siapa.` : 'Ia bosan. Untung sekali.', 3.4); JS.jalan(nyonyaPulang(1.9)); N.lihat = null; yield 3.4;
}
function* pemburu() { let i = 0; while (true) { yield acak(3, 5.5); if (A.kelebihan) continue; const c = A.cermin; if (c && c.umpan) { const t = c.umpan; c.umpan = null; N.pose = 'gantung'; N.lihat = t.kepala; N.jalanKe(t.s, t.k, 2.4); yield () => N.sampai || A.kelebihan; N.pose = 'bahu'; N.tBungkuk = .5; N.sasaranTangan = [new V3(t.x, 1.0, t.z - .15 * t.s), new V3(t.x, 1.0, t.z + .15 * t.s)]; suaraDari('h_kenapa', N.kepalaDunia, { keras: 1 }); yield 6; lepasPundak(); N.lihat = null; continue; } i++; const dkt = i % 2 === 1; const k = dkt ? jepit(P.k + pilihAcak([-1, 0, 1]), 0, 19) : jepit(Math.round(acak(2, 18)), 0, 19); N.pose = 'gantung'; N.lihat = null; if (dkt) { tengokNyonya(1.8); yield .9; } N.jalanKe(dkt ? (P.s || 1) : pilihAcak([1, -1]), k, 1.45); yield () => N.sampai || A.kelebihan; N.lihat = dkt ? K.targetPemain : null; N.tBungkuk = .3; yield acak(1.8, 3); N.tBungkuk = 0; N.lihat = null; N.jalanKe(pilihAcak([1, -1]), jepit(Math.round((P.k + 9) % 19), 0, 19), 1.7); yield () => N.sampai || A.kelebihan; } }
/* satu tamu bergerak lebih dulu daripada kamu */
function* yangMendahului(c) { yield* mendahului(c, true); while (true) { yield acak(9, 15); if (!A.kelebihan && !P.transit) yield* mendahului(c); } }
function* mendahului(c, awal) {
  if (!awal) { const t = pilihAcak(SERAM.tamuDekat(4.5).filter(q => !q.tatap)); if (!t) return; const j = pilihAcak(['tepuk', 'minum', 'tawa']); t.tolak = 1; t.tSenyum = 1; K.gerak(t, j, K.waktu, { persis: 1 }); if (j === 'tepuk') J.nanti(.25, () => BUNYI.tepuk({ pos: t.kepala, keras: .8 })); c.pancing = { j, t, w: K.waktu }; yield 2.6; c.pancing = null; t.tSenyum = 0; t.tolak = 0; return; }
  const t = SERAM.tamuDekat(3.4)[0]; if (!t) return; yield 2; t.tolak = 1; t.lihat = K.targetPemain; t.tSenyum = 1.1; K.gerak(t, 'tepuk', K.waktu, { persis: 1 }); BUNYI.tepuk({ pos: t.kepala, keras: .8 }); yield 3.4; K.gerak(t, 'tawa', K.waktu, { persis: 1 }); BUNYI.main('tawa2', { pos: t.kepala.clone(), keras: .5, laju: .8, lama: 1.8 }); yield 2.6; t.lihat = null; t.tSenyum = 0; t.tolak = 0; UI.bantuan('Kadang ada tamu yang bergerak lebih dulu. Kalau kamu <b>menirunya</b> cepat-cepat, Nyonya akan mengira dialah yang memulai.', 7); }

/* terlalu banyak yang menatap: Nyonya datang menyuapimu */
function* disuapi() {
  A.kelebihan = true; A.lebihTadi = 1; A.jumlahKelebihan++; A.stat.kelebihan++; A.batalAksi(); A.bantu = null; UI.tutupBantuan(); for (const c of A.isyarat) if (c.status === 'tunggu') c.status = 'batal'; A.isyarat = []; A.sedangTunduk = A.tundukKini = null; A.tubuh = null; A.tagih = 0; A.tahanGel = 0; K.ikut = null; P.tekanTunduk = false; const mk = K.makan, tb = K.tamu.map(t => t.tBerdiri); G.senyap = 1; K.makan = false; for (const t of K.tamu) { t.antre = []; t.aksi = null; t.beku = false; t.kebal = 0; t.lajuKepala = acak(3, 6); if (t.nama !== 'nara' && !(t.hidup)) t.tatap = 1; else t.diam = true; } UI.bunyi('semua suara berhenti', null, 2.2); yield 1.7; for (const t of K.tamu) if (!t.hidup) t.tSenyum = 1; BUNYI.dengung({ lama: 5 }); const sebelum = { p: N.p, pose: N.pose, ada: N.ada }; yield 1.1;
  N.ada = true; N.tahan = 1; N.lihat = null; N.masukJalur(Nyonya.param(P.s, P.k)); N.yaw = P.yawBadan; N.pose = 'bahu'; N.tBungkuk = .52; tanganPundak(1.0); BUNYI.hentak({ keras: A.jumlahKelebihan > 1 ? .25 : .6 }); G.goyang = .7; P.tegang = 1; P.lihatKe(P.x + Math.sin(P.yawBadan) * 2, .75, P.z + Math.cos(P.yawBadan) * 2, .5); yield .9; suaraDari('h_buka', N.kepalaDunia, { keras: 1.3 }); UI.kata('Nyonya Rumah', 'Buka mulutnya.', 2.6); yield 1.5; N.tBungkuk = .95; suapiKe(P.x, P.z, P.yawBadan, .46, 1.0); BUNYI.napas({ pos: N.kepalaDunia.clone(), keras: 1.4, dekat: .8 }); yield 1.5; suapiKe(P.x, P.z, P.yawBadan, .27, 1.07); yield .55; P.kelopakSasar = 1; yield .5; A.menelan(2, true); yield 1.5;
  A.bersihTatap(); for (const t of K.tamu) { t.tSenyum = 0; t.diam = false; } lepasPundak(); N.masukJalur(sebelum.p === undefined ? Nyonya.param(0, 99) : sebelum.p); N.pose = 'gantung'; N.ada = sebelum.ada; N.tahan = 0; K.makan = mk; G.senyap = 0; A.lengan = 0; UI.lengan(); K.tamu.forEach((t, i) => { t.tBerdiri = tb[i]; }); P.kelopakSasar = 0; yield .8; A.kelebihan = false; A.tahanSuap = null; if (A.jumlahKelebihan === 1) UI.bantuan('Kalau disuapi, kamu <b>menelan</b>. Terlalu banyak menelan, dan kamu tidak ingin pulang lagi.', 6);
}

/* ================= JAMUAN TANPA AKHIR ================= */
function* tanpaAkhir() {
  for (const j of ['tunduk', 'suap', 'minum', 'tepuk', 'tawa', 'berdiri']) A.kenal.add(j); siapHidangan(3); G.hidangan = 0; A.cepat = 1; A.kurangiLebar = 0; UI.kartu(G.harian ? 'Jamuan Harian · ' + G.harian.kode : 'Tanpa Akhir', 'Jamuan', 'Tiga kali disuapi, selesai.', 3); BUNYI.lonceng({ keras: .7 }); const sk = A.skor = { n: 0, beruntun: 0, terbaik: 0, tambah() { this.beruntun++; this.terbaik = Math.max(this.terbaik, this.beruntun); this.n += 10 + Math.min(40, this.beruntun * 2); UI.skor(this); }, putus() { this.beruntun = 0; UI.skor(this); } }; UI.skor(sk); yield 3; const kl = JS.jalan(nyonyaKeliling()); let i = 0;
  while (true) {
    i++; if (i % 14 === 0) { const b = i / 14 + 1, q = [['Kuah', 'Gerakannya makin rapat.'], ['Manis', 'Tatapan lebih cepat menular.'], ['Sore', 'Bayanganmu mulai terlihat.'], ['Dingin', 'Nyonya tidak mau menunggu.'], ['Sisa', 'Piringnya tidak pernah habis.']][Math.min(4, b - 2)]; yield* sesudahAman(); UI.kartu('Babak ' + b, q[0], q[1], 2.6); BUNYI.lonceng({ keras: .7 }); const dari = D.sore || 0, ke = Math.min(.8, (b - 1) * .2); JS.jalan((function* () { for (let u = 0; u <= 1; u += .01) { D.aturSore(campur(dari, ke, u)); yield .04; } })()); A.ubahS = { ...SULIT[G.kes], batas: Math.max(6, SULIT[G.kes].batas - (b - 1)), rambat: Math.max(4, (SULIT[G.kes].rambat || 16) - (b - 1) * 1.5) }; UI.segarkanTatap && UI.segarkanTatap(); yield 3; }
    A.cepat = Math.min(2.3, 1 + i * .018); A.kurangiLebar = Math.min(.62, i * .0105); const r = rngAcak(); const o = { pengecoh: Math.min(.5, i * .02), balik: Math.min(.5, i * .015) };
    if (r < .22) yield* tundukan(acak(1, 3.4), function* () { if (rngAcak() < .25) yield* SERAM.napas(); else if (rngAcak() < .2) yield* SERAM.bawahMeja(); });
    else if (r < .30 && i > 5) yield* denting(); else if (r < .36 && i > 9) { yield* gel('berdiri'); yield acak(1, 2); if (P.mauBerdiri !== true) P.mauBerdiri = true; yield* gel('berdiri', { duduk: true }); P.mauBerdiri = false; } else if (r < .48 && i > 7) yield* rantai(i > 22 ? 4 : 3); else yield* rangkaian(1, { ...o, min: .3, maks: .6 });
    if (i % 9 === 0) JS.jalan(pilihAcak([SERAM.condong, SERAM.salahArah, SERAM.senyap])()); yield acak(.8, 2) / A.cepat; yield* sesudahAman(); if (A.jumlahKelebihan >= 3) { JS.henti(kl); G.selesaiTanpaAkhir(); return; } if (A.telan > 5) A.telan = 5;
  }
}
