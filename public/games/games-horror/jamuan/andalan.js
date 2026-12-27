/* JAMUAN - adegan andalan: saat-saat yang diharapkan paling lama diingat pemain */
'use strict';

/* benang merah Nara: tergeletak di meja, di depan kursi yang pernah ia duduki. Makin dekat ke Nara, makin pendek. */
const PESAN_BENANG = ['Benang merah. Simpulnya simpulku.', 'Benangnya lagi. Makin pendek.', 'Tinggal segini.', 'Lebih dekat ke Nara.'];
function pasangBenang(s, k) { const b = G.benang; if (!b) return; if (s === undefined) { b.visible = false; return; } const l = P.letak(s, k), f = [Math.sin(l.yaw), Math.cos(l.yaw)]; b.position.set(l.x + f[0] * .655 + f[1] * .02, MEJA.t + .0125, l.z + f[1] * .655 - f[0] * .02); b.rotation.set(0, l.yaw + .3, 0); const p = Math.max(.34, 1 - (G.nBenang || 0) * .2); b.scale.set(p, 1, p); b.visible = true; if (K.nara.ada) J.nanti(1.1, () => { BUNYI.nina({ pos: K.nara.kepala.clone(), keras: 1.5, dekat: 3 }); UI.bunyi('seseorang bersenandung', K.nara.kepala, 3.4); }); }
function pesanBenang() { const n = G.nBenang || 0; G.nBenang = n + 1; return PESAN_BENANG[Math.min(n, PESAN_BENANG.length - 1)]; }

/* Nyonya menagih: lengan bajumu mulai tampak penuh, dan ia menunggu sampai kamu sungguh-sungguh menelan */
function* tagihMakan() {
  G.tBelum = K.waktu; N.pose = 'gantung'; N.jalanKe(P.s, P.k, 1.5); const batal = () => N.tahan || A.kelebihan || P.transit; yield () => N.sampai || batal(); if (batal()) return;
  yield () => batal() || !P.tekanTunduk && !A.sedangTunduk && !A.isyarat.some(c => c.status === 'tunggu'); if (batal()) return;
  A.tahanGel = K.waktu + 8; A.tagih = 1; N.tBungkuk = .5; N.lihat = P.titikTangan; suaraDari('h_belum', N.kepalaDunia, { keras: 1.3, dekat: 1.4 }); UI.kata('Nyonya Rumah', 'Kamu… belum makan.', 2.6); BUNYI.jantung(.8); yield .9;
  UI.bantuan('Ia menunggu kamu makan. <b>Tahan <kbd>Spasi</kbd></b> sampai tertelan.', 4.4); const t0 = A.telan, w0 = K.waktu, sb = A.S.beda < 1 ? 6 : 4.2; yield () => A.telan > t0 || K.waktu - w0 > sb || A.kelebihan; A.tagih = 0; UI.tutupBantuan(); if (A.kelebihan) { A.tahanGel = 0; return; }
  if (A.telan > t0) { yield .7; suaraDari('h_enak', N.kepalaDunia, { keras: 1.1, dekat: 1.4 }); UI.kata('Nyonya Rumah', 'Enak, ya.', 2); yield 1.4; } else { A.tambahTatap(5, 'kamu tidak mau makan di depannya'); BUNYI.salah(); suaraDari('h_kenapa', N.kepalaDunia, { keras: 1.2, dekat: 1.4 }); UI.kata('Nyonya Rumah', 'Kenapa… tidak dimakan?', 2.6); yield 2.4; }
  A.tahanGel = 0; N.lihat = null; if (!N.tahan) { N.tBungkuk = 0; N.jalanKe(0, 99, 1.3); yield () => N.sampai || N.tahan; if (!N.tahan) N.pose = 'ting'; }
}

/* ---- Suapi yang di sebelahmu ---- */
function* suapiSebelah() {
  const r = K.tari; if (!r.ada || !r.hidup || P.transit) return; const s = P.s || 1, kn = P.s ? P.k + P.s : 0, kk = kn >= 0 && kn <= 19 ? kn : P.k - P.s, kanan = kn === kk;
  N.tahan = 1; lepasPundak(); N.jalanKe(0, 99, 1.8); A.jedaRambat = true;
  yield* tundukan(1.0, function* () { yield .5; const t = K.diKursi(s, kk); if (t !== r) { if (t) K.pindahkan(t, r.s, r.k); K.pindahkan(r, s, kk); BUNYI.kursiGeser({ pos: r.kepala.clone(), keras: .8 }); UI.bunyi('kursi di sebelahmu ditarik', { x: r.x, y: 1, z: r.z }, 2); } yield 1.4; });
  yield* sesudahAman(); K.makan = false; r.lihat = K.targetPemain; P.lihatKe(r.x, 1.1, r.z, 1.0); yield 1.1; suaraDari('t_hidup', r, { keras: 1.3 }); UI.kata('Tari', 'Kamu juga… masih hidup?', 2.8); yield 3.4;
  N.pose = 'ting'; N.ting(); BUNYI.ting({ pos: N.kepalaDunia.clone(), keras: .9, nada: .82 }); UI.bunyi('denting gelas — suasana mendadak senyap', N.kepalaDunia, 1.8); G.senyap = .7; yield 1; suaraDari('h_suapi', N.kepalaDunia, { keras: 1.5, dekat: 4 }); UI.kata('Nyonya Rumah', 'Suapi… yang di sebelahmu.', 3); yield 2.2;
  /* menjalar kursi demi kursi, pelan */
  const mulai = K.waktu + .5; for (const t of K.tamu) if (t.ada && t !== r && !t.hidup) { K.gerak(t, 'suapi', mulai + Math.abs(t.k - 19) * .17, { persis: 1 }); if (t.i % 6 === 0) J.nanti(.5 + (19 - t.k) * .17 + 1.2, () => BUNYI.main('kunyah', { pos: t.kepala.clone(), keras: .35, lama: 1.2 })); } yield .5 + (19 - Math.max(0, P.k)) * .17;
  let pilih = ''; const t0 = A.telan; A.bantu = { nama: 'Suapi Tari', lama: 1.25, f: () => { pilih = 'dia'; A.bantu = null; } }; P.lihatKe(r.x, 1.1, r.z, .8); suaraDari('t_jangan', r, { keras: 1.3 }); UI.kata('Tari', 'Jangan… jangan saya.', 2.6); K.gerak(r, 'geleng'); r.gemetar = 1;
  UI.bantuan('Giliranmu menyuapi Tari. <b>Tahan <kbd>E</kbd></b> untuk menyuapinya. Atau <b>tahan <kbd>Spasi</kbd></b> dan telan sendiri suapannya.', 10); for (const t of K.tamu) if (t.ada && !t.hidup) { t.lihat = K.targetPemain; t.lajuKepala = acak(1, 2.6); } const w0 = K.waktu; let g = 0;
  while (!pilih && !A.kelebihan && K.waktu - w0 < 10) { yield .05; if (A.telan > t0) pilih = 'aku'; if (K.waktu - w0 > 4 + g * 3) { g++; K.gerak(r, 'geleng'); BUNYI.jantung(.7 + g * .1); } }
  A.bantu = null; UI.tutupBantuan(); r.gemetar = 0; r.antre = []; r.aksi = null; for (const t of K.tamu) if (t.ada && !t.hidup) { t.lihat = null; t.lajuKepala = 0; }
  if (pilih === 'dia') {
    A.aktif = false; T.main(kanan ? 'suapiKanan' : 'suap'); BUNYI.suap({ keras: .7 }); yield .7; P.lihatKe(r.kepala.x, r.kepala.y - .05, r.kepala.z, .5); K.gerak(r, 'terima', K.waktu, { persis: 1 }); yield 1.5; G.senyap = 1; BUNYI.telan({ pos: r.kepala.clone(), keras: 1.5 }); UI.bunyi('suara menelan di sebelahmu', r.kepala, 2.4); yield .5; r.hidup = false; r.pucat = .9; r.lihat = K.targetPemain; r.diam = true; G.tari = 'hilang'; A.kurangTatap(12); yield 3.2; r.tSenyum = .9; r.lajuSenyum = .7; yield 2; A.aktif = true; r.diam = false; r.lihat = null; r.tSenyum = 0; r.lajuSenyum = 0;
  } else if (pilih === 'aku') { G.tari = 'selamat'; yield 1.2; r.lihat = P.titikTangan; yield 1.6; K.gerak(r, 'angguk'); r.lihat = K.targetPemain; yield 2; r.lihat = null; }
  else { A.tambahTatap(6, 'kamu tidak menyuapi siapa pun'); BUNYI.salah(); yield 1.6; r.lihat = null; }
  yield* sesudahAman(); G.senyap = 0; K.makan = true; A.jedaRambat = false; N.pose = 'ting'; N.tahan = 0; yield 1;
}

/* ---- Kepala mereka tetap menghadapmu selagi menunduk ---- */
function* tidakMenunduk() {
  yield* tundukan(2.6, function* () { yield .7; const c = K.tamu.filter(t => t.ada && !t.hidup && A.jarakKursi(t) < 4.5); for (const t of c) { t.tatapSaatTunduk = 1; t.lihat = K.targetPemain; t.lajuKepala = acak(.7, 1.6); } G.senyap = .8; const m = K.makan; K.makan = false; UI.bunyi('suara makan berhenti', null, 2); yield 3.4; for (const t of c) { t.lajuKepala = 9; t.lihat = null; t.tatapSaatTunduk = 0; } G.senyap = 0; K.makan = m; yield .4; for (const t of c) t.lajuKepala = 0; });
}

/* ---- Wajah di tempat rambut: tidak dibantu teks maupun bunyi ---- */
function* wajahDiRambut() {
  const c = K.tamu.filter(t => { if (!t.ada || t.hidup || t.nama || t.tatap) return false; const d = Math.abs(t.z - P.z); return P.s === 1 ? t.s === -1 && d > .7 && d < 3.6 : t.s === P.s && d > .6 && d < 2.6; }); if (!c.length) return; const arah = t => { const dx = t.kepala.x - KAM.position.x, dz = t.kepala.z - KAM.position.z, l = Math.hypot(dx, dz) || 1; return Math.acos(jepit((-Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz) / l, -1, 1)); };
  const t = c.sort((a, b) => Math.abs(arah(a) - .42) - Math.abs(arah(b) - .42))[0]; t.balik = 1; t.diam = true; t.lihat = K.targetPemain; t.lajuKepala = 60; t.tSenyum = .35; yield .2; t.lajuKepala = 0; let lihat = 0; const w0 = K.waktu; while (K.waktu - w0 < 9 && lihat < 1.3 && !A.kelebihan) { yield .05; if (arah(t) < .16) lihat += .05; } t.lajuKepala = .8; t.lihat = null; t.tSenyum = 0; yield 3.4; t.balik = 0; t.lajuKepala = 0; t.diam = false;
}

/* ---- Kepala ikut menoleh: ke mana pun kamu memandang, mereka memandang ke sana setengah detik kemudian dalam hening total ---- */
function* kepalaIkut() {
  for (const t of K.tamu) { t.lihat = null; t.lajuKepala = 0; }
  G.senyap = .94; UI.bunyi('suara makan dan tonggeret berhenti — hening total', null, 2.8);
  const r = [], ik = K.ikut = { yaw: 0, mataYaw: 0, pitch: 0, s: P.s }, w0 = K.waktu; let g = 0, yl = P.yaw, tb = 0, sadar = false, ajak = false;
  while (K.waktu - w0 < 14 && !(g > 4.2 && K.waktu - w0 > 7.5) && !A.kelebihan) {
    const rel = sudutPendek(P.yaw - P.yawBadan - PI);
    r.push([K.waktu, rel, P.pitch]);
    while (r.length > 1 && r[0][0] < K.waktu - .46) r.shift();
    const lama = ik.yaw; ik.yaw = r[0][1]; ik.pitch = r[0][2];
    let mYaw = ik.yaw; for (let i = r.length - 1; i >= 0; i--) { if (r[i][0] <= K.waktu - .34) { mYaw = r[i][1]; break; } } ik.mataYaw = mYaw;
    g += Math.abs(sudutPendek(P.yaw - yl)); yl = P.yaw;
    if (!ajak && K.waktu - w0 > 3.2 && g < .22) { ajak = true; UI.pikir('Hening sekali. Coba menoleh pelan ke kiri atau kanan…', 3); }
    if (Math.abs(ik.yaw - lama) > .011 && K.waktu > tb) {
      tb = K.waktu + .38;
      for (const t of SERAM.tamuDekat(3.4).slice(0, 3)) BUNYI.leher({ pos: t.kepala.clone(), keras: .72 });
      if (!sadar && g > .45) { sadar = true; P.tegang = Math.max(P.tegang, .38); UI.bunyi('empat puluh kepala ikut menoleh bersamaan', null, 2.8); UI.pikir('Mereka menirukan gerak kepalaku.', 3.2); G.catat && G.catat('kejadian', 'Hidangan kelima', 'Saat aku menoleh, empat puluh kepala ikut menoleh setengah detik kemudian dalam hening.'); }
    }
    yield;
  }
  /* lalu mereka menoleh lebih dulu, tanpa kamu */
  K.ikut = null; tengokNyonya(2.2); yield 2.6; G.senyap = 0; yield .4;
}
function tengokNyonya(d = 1.4) { for (const t of K.tamu) if (t.ada && !t.hidup && !t.tolak) { t.lihat = N.kepalaDunia; t.lajuKepala = acak(3, 6); } for (const t of SERAM.tamuDekat(3).slice(0, 3)) BUNYI.leher({ pos: t.kepala.clone(), keras: .8 }); UI.bunyi('empat puluh kepala menoleh serempak', N.kepalaDunia, 1.8); J.nanti(d, () => { for (const t of K.tamu) if (t.lihat === N.kepalaDunia) { t.lihat = null; t.lajuKepala = 0; } }); }

/* ---- Di balik cermin: saat kepalamu naik, yang satu ini sudah lebih dekat ---- */
function* cerminWajah() {
  yield () => P.tunduk < .1 && !P.transit && !A.kelebihan; yield () => P.tunduk > .92 && !P.transit; yield .25; const f = [Math.sin(P.yawBadan), Math.cos(P.yawBadan)], c = K.tamu.filter(q => q.ada && !q.hidup && !q.nama && Math.hypot(q.x - (P.x + f[0] * 1.7), q.z - (P.z + f[1] * 1.7)) < 2.4).sort((a, b) => A.jarakKursi(a) - A.jarakKursi(b)), t = c[0]; if (!t || !P.tekanTunduk) return;
  const sm = { x: t.x, z: t.z, yaw: t.yaw }; const balik = () => { Object.assign(t, sm); t.maju = 0; t.geser.y = 0; t.tatap = 0; t.tSenyum = 0; t.pecah = 0; t.kebal = 0; t.lajuKepala = 0; t.tolak = 0; t.pt = .06; G.wajah = null; }; G.wajah = t; t.tolak = 1; t.aksi = null; t.antre = []; t.x = P.x + f[0] * .80; t.z = P.z + f[1] * .80; t.maju = .56; t.yaw = P.yawBadan + PI; t.geser.y = .05; t.tatap = 1; t.tSenyum = 1.5; t.kebal = 1; t.pt = .35; t.lajuKepala = 30; const pDep = new V3(P.x + f[0], .9, P.z + f[1]); BUNYI.kursiGeser({ pos: pDep, keras: .8 }); UI.bunyi('kursi bergeser tepat di depanmu', pDep, 2.2); BUNYI.napas({ pos: new V3(P.x + f[0] * .6, 1.2, P.z + f[1] * .6), keras: 1.2 }); UI.bunyi('napas tepat di depan wajahmu', pDep, 2.2, .45);
  yield () => !P.tekanTunduk || P.transit || A.kelebihan; if (P.transit || A.kelebihan) { balik(); return; }
  for (const q of K.tamu) for (const a of q.antre) if (a.nama === 'bangun') a.t0 += 1.7; P.lihatKe(t.kepala.x, t.kepala.y - .03, t.kepala.z, .22); BUNYI.hentak(); G.goyang = 1; t.pecah = .8; P.tegang = 1; yield 1.05; P.kelopakSasar = 1; yield .22; balik(); P.kelopakSasar = 0;
}

/* semua telunjuk mengarah ke satu orang; tanpa sasaran berarti turun lagi */
function tunjukSemua(ke, o = {}) { for (const t of K.tamu) { if (!t.ada || t.hidup || t.tuduh) continue; if (ke) { t.antre = []; t.aksi = { nama: 'tunjuk', t0: K.waktu + (o.rapat ? 0 : Math.random() * .4), dur: 9999 }; t.arahTunjuk = ke; t.lihat = ke; t.lajuKepala = acak(3, 7); } else if (t.aksi && t.aksi.nama === 'tunjuk') { t.aksi = null; t.lihat = null; t.lajuKepala = 0; } } }
