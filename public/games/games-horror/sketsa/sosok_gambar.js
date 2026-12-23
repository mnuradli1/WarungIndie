'use strict';
/* Rupa sosok: selembar gambar yang keluar dari kertas. Tubuhnya digambar per bingkai (8 per detik), wajahnya
   persis lembar yang dibuat pemain siang tadi. Dari samping ia nyaris tidak ada, karena ia memang pipih. */
const Rupa = (() => {
  const W = 360, H = 780, KERTAS = '#d9d0b8', S = .4, OX = 180 - 80, OY = -8;
  let muka = null, jadi = 1, tembolok = new Map(), kosong = false;
  function atur(w, o = {}) { muka = w; jadi = o.jadi ?? 1; muka.o = o; tembolok.clear(); }
  /* titik sendi menurut jenis gerak */
  function sendi(j, f) {
    const a = f * Math.PI * 2 + (j === 'kejar' ? .52 : 0), s = Math.sin(a), c = Math.cos(a), L = {}; const goy = j === 'diam' ? 0 : s * 6; L.goy = goy;
    L.bahu = [[180 - 62 + goy * .6, 212 - s * 4], [180 + 62 + goy * .6, 212 + s * 4]]; L.pgl = [[180 - 34 + goy, 442], [180 + 34 + goy, 442]];
    const kk = m => { const u = j === 'diam' ? 0 : m * s, an = Math.max(0, u); return { l: [180 + m * 37 + goy * .5 + m * an * 5, 604 - an * 26], p: [180 + m * 33 + m * an * 2, 752 - an * 40] }; }; L.kaki = [kk(-1), kk(1)];
    if (j === 'kejar') L.tangan = [-1, 1].map(m => { const u = clamp(.5 + m * s * .75, 0, 1); return { s: [180 + m * lerp(116, 138, u) + goy, lerp(372, 262, u)], p: [180 + m * lerp(108, 92, u) + goy, lerp(560, 208, u)], b: 1.15 + u * 1.05, ar: -m * Math.PI * lerp(-.04, .86, u) }; }); // bergantian: satu tangan meraih, satunya terseret
    else if (j === 'tulis') L.tangan = [{ s: [92, 326], p: [96, 454], b: 1, ar: 0 }, { s: [306, 262 + s * 5], p: [286 + s * 16, 128 + c * 10], b: 1, ar: Math.PI }];
    else if (j === 'meja') L.tangan = [{ s: [92, 318], p: [132, 398], b: .9, ar: -.7 }, { s: [282, 322 + s * 3], p: [214 + s * 15, 392 + c * 6], b: .9, ar: .75 }]; // duduk menggambar, tangannya di atas kertas
    else L.tangan = [-1, 1].map(m => ({ s: [180 + m * 90 + goy * .4, 338 + (j === 'jalan' ? m * s * 7 : 0)], p: [180 + m * 86 + goy * .2, 474 + (j === 'jalan' ? -m * s * 18 : 0)], b: 1, ar: 0 })); return L;
  }
  function jariTangan(p, x, y, m, b, ar, g2) { // jari panjang seperti batang pensil
    const out = []; for (let i = 0; i < 5; i++) { const t = (i - 2) * .17 * (b > 1 ? 1.7 : 1), l = (i === 0 || i === 4 ? 48 : 78) * b, a = Math.PI / 2 + t * -m + ar, k = [x + Math.cos(a) * l * .5 + (i - 2) * 3 * b, y + Math.sin(a) * l * .5], e = [k[0] + Math.cos(a + m * t * .8) * l * .55, k[1] + Math.sin(a + m * t * .8) * l * .55]; out.push([[x + (i - 2) * 5 * b, y], k, e]); } return out;
  }
  function tubuh(j, f, seed) {
    const L = sendi(j, f), sil = Wajah.kanvas(W, H), sg = sil.getContext('2d'), ink = Wajah.kanvas(W, H), ig = ink.getContext('2d'), p = new Wajah.Pensil(ig, seed); sg.lineCap = sg.lineJoin = 'round'; sg.strokeStyle = sg.fillStyle = '#fff'; const [b0, b1] = L.bahu, [q0, q1] = L.pgl, g0 = L.goy;
    const jalur = (a, w) => { sg.lineWidth = w; sg.beginPath(); a.forEach((t, i) => i ? sg.lineTo(...t) : sg.moveTo(...t)); sg.stroke(); }, isi = a => { sg.beginPath(); a.forEach((t, i) => i ? sg.lineTo(...t) : sg.moveTo(...t)); sg.closePath(); sg.fill(); sg.lineWidth = 7; sg.stroke(); };
    const badan = Wajah.lengkung([[180 - 17 + g0 * .5, 176], [180 - 30 + g0 * .5, 194], [b0[0], b0[1]], [b0[0] - 6, b0[1] + 26], [130 + g0, 330], [122 + g0, 436], [118 + g0, 520], [180 + g0, 530], [242 + g0, 520], [238 + g0, 436], [230 + g0, 330], [b1[0] + 6, b1[1] + 26], [b1[0], b1[1]], [180 + 30 + g0 * .5, 194], [180 + 17 + g0 * .5, 176]], 5);
    // kaki: makin ke bawah makin belum selesai
    L.kaki.forEach((k, i) => { const m = i ? 1 : -1, a = [[180 + m * 26 + g0, 500], k.l, k.p]; jalur(a, 34 * Math.min(1, .5 + jadi)); for (const o of [-1, 1]) p.garis([[a[0][0] + o * 19, 505], [k.l[0] + o * 15, k.l[1]], [k.p[0] + o * 9, k.p[1] + (o * m > 0 ? -30 : 0) * (1 - jadi)]], 2, .8); const R = [[a[0][0] - 18, 510], [a[0][0] + 18, 510], [k.l[0] + 14, k.l[1]], [k.p[0] + 8, k.p[1] - 6], [k.p[0] - 8, k.p[1] - 6], [k.l[0] - 14, k.l[1]]]; if (jadi > .35) p.arsir(R, 1.45 + m * .05, 6.5 - jadi * 2, 1.2, .55); if (jadi > .7) p.arsir(R, .9, 7, 1, .4); p.garis([[k.p[0] - 9, k.p[1] - 4], [k.p[0] + m * 9, k.p[1] + 9], [k.p[0] + m * 25, k.p[1] + 11], [k.p[0] + 9, k.p[1] - 4]], 2, .8); jalur([k.p, [k.p[0] + m * 18, k.p[1] + 6]], 14); });
    isi(badan); p.garis(badan, 2.6, .9, { lurus: 1 }); p.arsir(badan, 1.52, 5.6 - jadi * 1.6, 1.3, .58, { lepas: .2 }); p.arsir([[b0[0], b0[1]], [180 + g0 * .5, 214], [168 + g0, 520], [118 + g0, 520], [130 + g0, 330]], 1.2, 5.5, 1.3, .55); if (jadi > .5) p.arsir(badan, .5, 11, 1, .3); p.garis([[180 + g0 * .5, 200], [183 + g0, 340], [178 + g0, 522]], 2, .75); for (let i = 0; i < 5; i++) p.garis([[188 + g0 * .7, 238 + i * 56], [192 + g0 * .7, 241 + i * 56]], 4, .9, { pas: 2 }); p.garis([[164 + g0 * .5, 184], [150 + g0 * .5, 214], [178 + g0 * .5, 236]], 2, .8); p.garis([[196 + g0 * .5, 184], [210 + g0 * .5, 214], [182 + g0 * .5, 236]], 2, .8);
    // garis bantu yang belum dihapus
    if (jadi < .95) { p.garis([[180, 160], [180, 770]], .8, .3, { lurus: 1, n: 14 }); for (const y of [212, 442, 604]) p.garis([[90, y], [270, y]], .8, .26); for (let i = 0; i < 3; i++) p.garis([[118 + p.j(14), 560 + i * 60], [150 + p.j(20), 548 + i * 62], [240 + p.j(16), 566 + i * 58]], 1.2, .35); }
    L.tangan.forEach((t, i) => { const m = i ? 1 : -1, b = L.bahu[i], a = [[b[0], b[1] + 12], t.s, t.p]; jalur(a, 27); const r = jariTangan(p, t.p[0], t.p[1], m, t.b, t.ar); for (const q of r) jalur(q, 7 * t.b); sg.beginPath(); sg.arc(t.p[0], t.p[1], 13 * t.b, 0, 7); sg.fill();
      for (const o of [-1, 1]) p.garis([[a[0][0] + o * 14, a[0][1]], [t.s[0] + o * 11, t.s[1]], [t.p[0] + o * 8, t.p[1] - 6]], 2.2, .88); p.arsir([[a[0][0] - 13, a[0][1]], [a[0][0] + 13, a[0][1]], [t.s[0] + 11, t.s[1]], [t.p[0] + 8, t.p[1]], [t.p[0] - 8, t.p[1]], [t.s[0] - 11, t.s[1]]], 1.3 + m * .2, 4.6, 1.2, .6);
      for (const q of r) { p.garis(q.map(z => [z[0] - 2.6 * t.b, z[1]]), 1.7, .88); p.garis(q.map(z => [z[0] + 2.6 * t.b, z[1]]), 1.7, .88); const e = q[2]; p.garis([[e[0] - 2.4 * t.b, e[1] - 8], [e[0], e[1] + 8 * t.b]], 2.6, .95, { pas: 2, n: 3 }); } });
    p.akhir(.18); return { sil, ink, goy: g0 };
  }
  function warnai(sil, ink, dasar, garis, al) { const c = Wajah.kanvas(W, H), g = c.getContext('2d'); g.drawImage(sil, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = dasar; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-atop'; const t = Wajah.kanvas(W, H), q = t.getContext('2d'); q.drawImage(ink, 0, 0); if (garis) { q.globalCompositeOperation = 'source-in'; q.fillStyle = garis; q.fillRect(0, 0, W, H); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = al; g.drawImage(t, 0, 0); return c; }
  /* satu bingkai: [terang, gelap] untuk sisi depan, atau sisi belakang kertas yang hanya tembus garisnya */
  function bingkai(j, i, blk) {
    const id = j + i + (blk ? 'b' : ''); let r = tembolok.get(id); if (r) return r; const n = JML[j], d = tubuh(j, i / n, 11 + i * 5 + j.length), kp = Wajah.kanvas(400, 500), k = kp.getContext('2d'), o = muka.o || {}, sg = d.sil.getContext('2d'), ig = d.ink.getContext('2d'), kj = j === 'kejar', mr = kj ? .3 + .08 * Math.sin(i / n * 6.28 + 1) : .045 * Math.sin(i / n * 6.28 + 1);
    const wj = { ...muka, seed: 1 + i % 3 }; delete wj.o; Wajah.gambar(k, wj, { ...o, seed: 1 + i % 3 }); const pasang = f => { f.save(); f.translate(180 + d.goy * .6, 170); f.rotate(mr); if (kj) f.scale(1.04, 1.16); f.translate(-80, -170); f.scale(S, S); }; /* saat mengejar kertasnya tertarik */ pasang(sg); sg.beginPath(); Wajah.polyKepala(muka.kepala ?? 0).forEach((q, z) => z ? sg.lineTo(...q) : sg.moveTo(...q)); sg.closePath(); sg.lineWidth = 12; sg.fill(); sg.stroke(); sg.fillRect(160, 400, 80, 110); sg.drawImage(kp, 0, 0); sg.restore();
    pasang(ig); ig.globalCompositeOperation = 'destination-out'; ig.beginPath(); Wajah.polyKepala(muka.kepala ?? 0).forEach((q, z) => z ? ig.lineTo(...q) : ig.moveTo(...q)); ig.fill(); ig.restore(); pasang(ig); ig.drawImage(kp, 0, 0); ig.drawImage(kp, 0, 0); ig.restore();
    r = blk ? [warnai(d.sil, d.ink, '#cfc6ae', null, .2), warnai(d.sil, d.ink, '#0b0b0d', '#8f8b83', .14)] : [warnai(d.sil, d.ink, KERTAS, null, 1), warnai(d.sil, d.ink, '#08080a', '#a39e95', .5)]; tembolok.set(id, r); return r;
  }
  const JML = { jalan: 8, kejar: 6, diam: 3, tulis: 4, meja: 4 };
  /* menggambar sosok di dunia: ry arah hadapnya, t terang 0..1 */
  function tampil(x, z, ry, j, f, t, o = {}) {
    const a = Math.atan2(cam.x - x, cam.z - z), rel = wrap(a - ry), k = Math.max(.035, Math.abs(Math.cos(rel))), blk = Math.cos(rel) < 0, r = bingkai(j, ((f % JML[j]) + JML[j]) % JML[j] | 0, blk);
    const T = o.t || 2.2, lk = o.lk || 0, im = [[r[1], 1], [r[0], clamp(t, 0, 1)]]; if (T < 1.4 || lk < .03 && T < 2.5) return Tinta.papan(im, x, o.y || 0, z, T, k, { balik: blk, al: o.al, dx: o.dx });
    return Tinta.pita(im, lengkung(x, z, ry, T, lk, o.y || 0), (2.2 + (T - 2.2) * .42) * W / H * k, { balik: blk, al: o.al, dx: o.dx });
  }
  /* punggungnya: menekuk ke depan (lk), dan terlipat di plafon kalau ia lebih tinggi dari ruangannya */
  function lengkung(x, z, ry, T, lk, y0) { const N = 54, ds = T / N, fx = Math.sin(ry), fz = Math.cos(ry), out = [[x, y0, z]], s1 = 2.42; let y = y0, f = 0; for (let i = 1; i <= N; i++) { const s = (i - .5) * ds, a = Math.min(2.2, 1.25 * lk * clamp((s - T * .42) / (T * .26), 0, 1) + (y > s1 - .05 || s > s1 ? clamp((s - s1) / .42, 0, 1.72) : 0)); y = Math.min(2.88, y + Math.cos(a) * ds); f += Math.sin(a) * ds; out.push([x + fx * f, y, z + fz * f]); } return out; }
  /* kertasnya pipih, tetapi bayangannya bayangan orang */
  function bayang(x, z, ry, T) { if (!muka) return []; const s = T / 1.95, id = muka.kepala ?? 0; if (bayang.id !== id) { bayang.id = id; bayang.k = World.kepala(Art.T.hitam, { kepala: id, rambut: muka.rambut ?? 0, telinga: muka.telinga ?? 1 }, 0); } const b = World.tubuh('kosong', false, 0); return [[b, { x, z, ry, s: s * .97, lamp: 0 }], [bayang.k, { x, y: 1.72 * s, z, ry, s: s * 1.15, lamp: 0 }]]; }
  return { atur, bingkai, tampil, bayang, JML, W, H, get muka() { return muka; } };
})();
