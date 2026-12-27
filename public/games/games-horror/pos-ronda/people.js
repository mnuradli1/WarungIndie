'use strict';
/* Warga, wajahnya, dan tubuh 3D mereka. Foto di buku memakai gambar wajah yang sama dengan modelnya. */
const People = (() => {
  // nama, L/P, rumah, kerja, jawaban kerja, meninggal?, ciri
  const D = [
    ['Pak Darmo', 'L', 3, 'Penjual sate', 'Jualan sate. Baru habis dagangannya.', 0, { hat: 'peci', must: 1, sk: 0, sh: [120, 52, 40], age: 2 }],
    ['Bu Lastri', 'P', 5, 'Bidan', 'Bidan. Tadi ada yang lahiran di kampung sebelah.', 0, { hij: [54, 96, 102], sk: 1, sh: [90, 120, 120], gls: 1 }],
    ['Joko', 'L', 8, 'Sopir truk', 'Bawa truk pasir. Truknya saya tinggal di jalan besar.', 0, { sk: 2, sh: [52, 68, 104], hair: 1 }],
    ['Mbah Sarni', 'P', 1, 'Dukun pijat', 'Mijat orang. Dari dulu juga mijat.', 1, { sk: 1, sh: [94, 74, 52], gray: 1, bun: 1, age: 3 }],
    ['Yanti', 'P', 11, 'Buruh pabrik', 'Pabrik garmen. Hari ini lembur.', 0, { sk: 0, sh: [140, 88, 100], long: 1 }],
    ['Pak Rahmat', 'L', 2, 'Guru', 'Mengajar SD. Tadi rapat sampai malam.', 0, { sk: 1, sh: [138, 134, 114], gls: 1, hair: 1, must: 1, age: 1 }],
    ['Slamet', 'L', 14, 'Penggali kubur', 'Gali kubur. Besok pagi ada yang mau dimakamkan.', 0, { hat: 'caping', sk: 2, sh: [66, 74, 48], age: 1 }],
    ['Bu Ningsih', 'P', 7, 'Penjual jamu', 'Jamu gendong. Keliling dari sore.', 0, { hij: [128, 54, 52], sk: 0, sh: [96, 60, 44] }],
    ['Udin', 'L', 9, 'Tukang ojek', 'Ngojek. Motornya mogok di jembatan.', 0, { sk: 2, sh: [46, 92, 62], hair: 1, must: 1 }],
    ['Pak Karso', 'L', 6, 'Penjaga malam', 'Jaga malam. Seperti kamu.', 1, { hat: 'peci', sk: 1, sh: [58, 56, 54], gray: 1, must: 1, age: 3 }],
    ['Rini', 'P', 4, 'Perawat', 'Perawat di puskesmas. Baru ganti sif.', 0, { hij: [148, 146, 132], sk: 1, sh: [140, 150, 146] }],
    ['Bang Togar', 'L', 12, 'Tukang tambal ban', 'Tambal ban di pertigaan. Tadi ramai.', 0, { sk: 1, sh: [40, 40, 44], bald: 1, must: 1, age: 1 }],
    ['Wulan', 'P', 10, 'Mahasiswa', 'Kuliah. Busnya telat dua jam.', 1, { sk: 0, sh: [104, 116, 142], long: 1, gls: 1 }],
    ['Pak Sugeng', 'L', 13, 'Petani', 'Tani. Habis mengairi sawah.', 0, { hat: 'caping', sk: 2, sh: [92, 86, 66], must: 1, age: 2 }],
    ['Bu Marni', 'P', 15, 'Penjual nasi', 'Jualan nasi uduk. Mau belanja dulu buat besok.', 0, { sk: 2, sh: [126, 100, 50], bun: 1, gls: 1, age: 1 }]
  ];
  const list = D.map((d, i) => ({ id: i, name: d[0], sex: d[1], no: d[2], job: d[3], say: d[4], dead: !!d[5], f: d[6], pitch: (d[1] === 'P' ? 190 : 112) + (i * 7 % 26) - (d[6].age === 3 ? 20 : 0) }));
  const SK = [[190, 146, 108], [170, 126, 90], [136, 98, 68]], { rgb, stain, speck } = Art;
  function paint(g, f, eyes) {
    const w = 128, h = 128, sk = SK[f.sk], hc = f.gray ? '#8d8a82' : '#17110d', wrap = f.hij ? rgb(...f.hij) : null;
    g.fillStyle = rgb(...sk); g.fillRect(0, 0, w, h);
    if (wrap) { g.fillStyle = wrap; g.fillRect(0, 0, w, h); g.fillStyle = rgb(...sk); g.beginPath(); g.ellipse(64, 66, 25, 43, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.38)'; g.lineWidth = 2.2; g.stroke(); }
    else { g.fillStyle = f.bald ? rgb(sk[0] * .9, sk[1] * .9, sk[2] * .9) : hc; g.fillRect(0, 0, 36, 78); g.fillRect(92, 0, 36, 78); if (!f.bald) { g.fillRect(0, 0, w, 33); g.beginPath(); g.ellipse(64, 32, 28, 6, 0, 0, 7); g.fill(); if (f.long || f.bun) { g.fillRect(0, 0, 38, f.long ? 128 : 84); g.fillRect(90, 0, 38, f.long ? 128 : 84); } } }
    stain(g, 46, 80, 18, '40,16,6', .24); stain(g, 82, 80, 18, '40,16,6', .24); stain(g, 64, 124, 26, '20,8,2', .54);
    for (const k of [-1, 1]) {
      const x = 64 + k * 12; stain(g, x, 55, 9, '36,16,8', .48); g.fillStyle = f.gray ? '#8d8a82' : '#1a110b'; g.fillRect(x - 7, 45, 14, 3);
      if (eyes === 'tutup') { g.fillStyle = '#2b170d'; g.fillRect(x - 6, 57, 12, 2.2); g.fillStyle = 'rgba(20,8,4,.35)'; g.fillRect(x - 5, 59, 10, 1); }
      else if (eyes === 'senyum') { g.fillStyle = '#efe9d8'; g.beginPath(); g.ellipse(x, 56, 7.2, 6.4, 0, 0, 7); g.fill(); g.fillStyle = '#0a0503'; g.beginPath(); g.arc(x, 56, 1.6, 0, 7); g.fill(); }
      else if (eyes === 'kosong') {
        /* mata kering dan kaku saat disorot senter: putih melebar, pupil menyempit, tanpa kilau hidup */
        g.fillStyle = '#f4f1e4'; g.beginPath(); g.ellipse(x, 56, 6.8, 5, 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(105,22,18,.35)'; g.lineWidth = .8; g.beginPath(); g.moveTo(x - 6, 56); g.lineTo(x - 3, 55.5); g.moveTo(x + 6, 56); g.lineTo(x + 3, 56.5); g.stroke();
        g.fillStyle = '#050404'; g.beginPath(); g.arc(x, 56, 1.15, 0, 7); g.fill();
      } else {
        g.fillStyle = '#ddd5c3'; g.beginPath(); g.ellipse(x, 56, 6, 3.2, 0, 0, 7); g.fill();
        g.fillStyle = '#170d08'; g.beginPath(); g.arc(x, 56, 2.9, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,248,230,.65)'; g.fillRect(x - 1.2, 54.4, 1.2, 1.2); /* titik kilau mata hidup */
      }
      if (f.gls) {
        g.fillStyle = 'rgba(220,235,235,.08)'; g.fillRect(x - 8, 50, 16, 12);
        g.strokeStyle = '#0d0c0c'; g.lineWidth = 2.4; g.strokeRect(x - 9, 49, 18, 14);
      }
    }
    if (f.gls) { g.fillStyle = '#0d0c0c'; g.fillRect(61, 53, 6, 2.4); g.fillRect(36, 53, 8, 2); g.fillRect(84, 53, 8, 2); }
    g.fillStyle = 'rgba(60,28,12,.52)'; g.fillRect(61, 60, 2, 15); g.fillRect(59, 75, 11, 2.5);
    g.fillStyle = f.hij || f.long || f.bun ? '#7e3a32' : '#6a392b'; g.fillRect(55, 88, 18, 4); g.fillStyle = 'rgba(20,6,2,.72)'; g.fillRect(55, 89.5, 18, 1.4);
    if (f.must) { g.fillStyle = f.gray ? '#97948b' : '#17100b'; g.fillRect(52, 79, 24, 6); g.fillRect(50, 82, 4, 5); g.fillRect(74, 82, 4, 5); }
    if (eyes === 'senyum') { g.fillStyle = '#0b0202'; g.beginPath(); g.moveTo(39, 74); g.quadraticCurveTo(64, 98, 89, 74); g.quadraticCurveTo(82, 112, 64, 112); g.quadraticCurveTo(46, 112, 39, 74); g.fill(); g.fillStyle = '#d8cda8'; for (let i = 0; i < 12; i++) { const X = 42 + i * 3.8, c = 1 - Math.pow((X - 64) / 25, 2); g.fillRect(X, 76 + c * 9, 2.8, 3 + c * 5); g.fillRect(X, 79 + c * 23, 2.8, 2 + c * 4); } }
    for (let i = 0; i < (f.age || 0) * 3; i++) { g.strokeStyle = 'rgba(50,24,10,.4)'; g.lineWidth = 1; g.beginPath(); const y = i < 3 ? 34 + i * 3.4 : 68 + i * 4, s = i % 2 ? 1 : -1; if (i < 3) { g.moveTo(50, y); g.lineTo(78, y + .8); } else { g.moveTo(64 + s * 16, y); g.lineTo(64 + s * 21, y + 7); } g.stroke(); }
    speck(g, w, h, 160, .1);
  }
  const face = (f, e) => Art.X(128, 128, g => paint(g, f, e));
  function portrait(p, e) {
    const c = document.createElement('canvas'); c.width = 58; c.height = 66; const g = c.getContext('2d'), s = document.createElement('canvas'); s.width = s.height = 128; paint(s.getContext('2d'), p.f, e);
    g.fillStyle = '#7f7b66'; g.fillRect(0, 0, 58, 66); g.fillStyle = rgb(...p.f.sh); g.beginPath(); g.ellipse(29, 70, 27, 19, 0, 0, 7); g.fill(); if (p.f.hij) { g.fillStyle = rgb(...p.f.hij); g.beginPath(); g.ellipse(29, 38, 22, 29, 0, 0, 7); g.fill(); } if (p.f.long) { g.fillStyle = '#17110d'; g.fillRect(11, 14, 36, 44); }
    g.save(); g.beginPath(); g.ellipse(29, 33, 16.5, 23, 0, 0, 7); g.clip(); g.drawImage(s, 32, 10, 64, 112, 12, 10, 34, 47); g.restore();
    if (p.f.hat === 'peci') { g.fillStyle = '#100f12'; g.fillRect(13, 5, 32, 14); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(15, 7, 28, 2); }
    if (p.f.hat === 'caping') { g.fillStyle = '#a5884f'; g.beginPath(); g.moveTo(29, 1); g.lineTo(55, 20); g.lineTo(3, 20); g.fill(); g.strokeStyle = 'rgba(50,36,14,.4)'; g.lineWidth = 1; g.stroke(); }
    if (p.f.bun) { g.fillStyle = p.f.gray ? '#8d8a82' : '#17110d'; g.beginPath(); g.arc(29, 8, 7, 0, 7); g.fill(); }
    return c;
  }
  /* sosok 3D; o: {f, kaki: terbalik} */
  function body(f, sex, back, evil) {
    const T = Art.T, B = Engine.Builder, b = new B(), sh = Art.cloth(...f.sh), sk = Art.flat(...SK[f.sk], .12), lg = new B(), lo = sex === 'P' ? T.jarik : f.hat === 'peci' || f.hat === 'caping' ? T.sarung : T.pants;
    if (lo === T.pants) for (const k of [-1, 1]) lg.limb(k * .1, .84, 0, k * .1, .1, 0, .1, .07, 7, lo); else lg.lathe(0, 0, [[.17, .13], [.19, .4], [.2, .8], [.19, .92]], 10, lo, { sz: .75, ds: true, ru: 2 });
    for (const k of [-1, 1]) { lg.limb(k * .09, .16, 0, k * .09, .05, 0, .042, .046, 6, sk); const d = back ? -1 : 1; lg.box(k * .1, .02, d * .11, .1, .055, .33, sk); lg.box(k * .1, 0, d * .11, .12, .022, .37, T.black); lg.box(k * .1, .07, d * .19, .112, .018, .045, T.strap); lg.ball(k * .1, .055, d * -.045, .05, .055, .045, 6, 4, sk); }
    b.lathe(0, 0, [[.19, .84], [.2, 1.0], [.2, 1.2], [.215, 1.35], [.17, 1.44], [.07, 1.48]], 11, sh, { sz: .68, ds: true, ru: 2 });
    for (const k of [-1, 1]) { b.ball(k * .205, 1.385, 0, .075, .07, .075, 7, 5, sh); b.limb(k * .22, 1.39, 0, k * .28, 1.1, .02, .062, .054, 7, sh); b.limb(k * .28, 1.1, .02, k * .26, .84, .07, .04, .032, 6, sk); b.ball(k * .26, .79, .08, .035, .055, .035, 6, 4, sk); }
    b.limb(0, 1.44, 0, 0, 1.54, .01, .055, .055, 7, f.hij ? Art.cloth(...f.hij) : sk);
    if (f.hij) b.lathe(0, 0, [[.25, 1.27], [.2, 1.4], [.13, 1.5], [.1, 1.56]], 11, Art.cloth(...f.hij), { sz: .8, ds: true });
    const heads = {}; for (const e of evil ? ['buka', 'tutup', 'kosong', 'senyum'] : ['buka', 'tutup', 'kosong']) {
      const h = new B(); h.ball(0, 0, 0, .1, .14, .115, 14, 10, face(f, e)); h.ball(0, -.012, .112, .014, .022, .02, 6, 4, sk);
      if (f.hij) h.ball(0, .012, -.02, .118, .15, .115, 10, 7, Art.cloth(...f.hij)); if (f.long) for (const k of [-1, 1]) h.limb(k * .098, .07, -.01, k * .125, -.33, .015, .042, .03, 6, T.rambut); if (f.long || f.hair || f.bun) h.ball(0, .042, -.024, .11, .122, .112, 10, 7, f.gray ? T.stone : T.rambut); if (f.bun) h.ball(0, .175, -.03, .062, .058, .062, 7, 5, f.gray ? T.stone : T.rambut);
      if (f.hat === 'peci') h.lathe(0, 0, [[.106, .06], [.104, .15], [.001, .155]], 10, T.black, { sz: 1.12 }); if (f.hat === 'caping') h.lathe(0, 0, [[.27, .055], [.12, .13], [.001, .2]], 12, T.straw, { ds: true });
      heads[e] = h.build();
    }
    return { legs: lg.build(), top: b.build(), heads };
  }
  const wrongJob = p => {
    const pool = list.filter(q => q.id !== p.id && q.job !== p.job);
    return pool[Math.random() * pool.length | 0].say;
  };
  const byName = nm => nm ? list.find(q => q.name === nm) || null : null;
  return { list, body, portrait, face, paint, wrongJob, byName };
})();
