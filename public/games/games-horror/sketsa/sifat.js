'use strict';
/* Bentuk menentukan sifat: mata sipit melihat lain dari mata melotot. Setiap bentuk yang digambar benar membawa
   kelebihan dan kelemahannya sendiri ke dalam malam, jadi lima malam menuntut lima cara bersembunyi. */
const Sifat = (() => {
  const T = {
    mata: [
      { t: 'Matanya sipit: jauh, tapi sempit. Jangan berdiri lurus di depannya.', jauh: 1.3, sudut: .5 },
      { t: 'Matanya melotot: ia melihat dalam gelap. Sorot wajahnya dan ia silau.', gelap: 6.4, silau: true },
      { t: 'Matanya sayu: lambat mengenali. Kamu punya waktu lebih untuk menjauh.', cepat: .5 },
      { t: 'Matanya cekung: ia cuma melihat cahaya. Matikan lampumu dan ia nyaris buta.', gelap: 1.5, jauh: 1.1 },
      { t: 'Matanya rapat: ia cuma melihat yang bergerak. Diam, dan ia ragu.', diam: .3 },
      { t: 'Matanya berjauhan: ia melihat ke samping, tapi buta tepat di depan wajahnya.', sudut: 1.75, buta: .44 }
    ],
    telinga: [
      { t: 'Telinganya caplang: ia mendengar dari jauh. Jongkok, atau diam.', r: 1.4 },
      { t: 'Telinganya kecil: langkah biasa lolos kalau jauh. Napasmu tidak.', r: .55, napas: 3 },
      { t: 'Cupingnya panjang: ia cuma menangkap lari, pintu, dan paku. Langkah pelan lolos.', keras: 8 },
      { t: 'Telinganya lancip: ia tahu persis dari mana asal bunyi.', tepat: true },
      { t: 'Telinganya sobek sebelah: ia tuli di sisi kirinya.', kiri: true },
      { t: 'Telinganya lebar: bunyi keras di dekatnya membuatnya menutup telinga sebentar.', r: 1.15, kaget: true }
    ],
    hidung: [
      { t: 'Hidungnya pesek: hanya bau yang masih baru. Jejak lama aman.', umur: 14 },
      { t: 'Hidungnya mancung: ia juga mencium grafit dari udara kalau kamu dekat.', umur: 48, udara: 4.2 },
      { t: 'Hidungnya bengkok: ia mengikuti jejakmu, sering ke arah yang salah.', umur: 48, salah: .5 },
      { t: 'Hidungnya bulat: ia mengikuti jejak pelan-pelan.', umur: 48, laju: .76 },
      { t: 'Hidungnya panjang: ia menunduk mengendus lantai. Pelan, tapi jarang kehilangan jejak.', umur: 80, laju: .82 },
      { t: 'Hidungnya mendongak: ia tidak mencium lantai, hanya udara di dekatnya.', umur: 0, udara: 3.6 }
    ],
    mulut: [
      { t: 'Mulutnya tipis: ia memanggil hanya kalau sudah dekat. Jangan menjawab.', dmaks: 7 },
      { t: 'Mulutnya tebal: panggilannya terdengar dari jauh. Jangan bergerak.', dmaks: 19 },
      { t: 'Mulutnya miring: suaranya datang dari tempat lain. Jangan percaya arahnya.', geser: 5 },
      { t: 'Mulutnya tersenyum: ia memanggil lebih sering.', sering: .6 },
      { t: 'Mulutnya turun: panggilannya lama. Diamlah sampai ia selesai.', lama: 2.2 },
      { t: 'Mulutnya menganga: erangannya tidak bisa ia tahan. Kamu tahu ia di mana.', erang: 13 }
    ]
  };
  const dari = (b, w) => (w && T[b] && T[b][w[b]]) || {}, teks = (b, w) => dari(b, w).t || '';
  return { T, dari, teks };
})();

/* ---------- pensil malam: menggambar dengan bagian yang masih kamu punya ---------- */
const Pensil = (() => {
  const JENIS = { mata: ['Mata', 'melihat dia menembus tembok', 'mata'], mulut: ['Mulut', 'memanggil dia ke dinding ini', 'mulut'], garis: ['Garis', 'menahan dia sebentar', null] }; let pil = 'mata', tk = 0, maju = 0, L = [], garis = [], tex = {};
  const boleh = j => !JENIS[j][2] || !G.hilang[JENIS[j][2]];
  function mulai() { L = []; garis = []; tex = {}; tk = maju = 0; if (!boleh(pil)) pil = 'garis'; hud(true); }
  /* titik dinding di depan: jarak terdekat, dan arah mukanya */
  function dinding() {
    const jr = a => { const sx = Math.sin(a), cz = -Math.cos(a); if (!Geo.wallBlocked(P.x, P.z, P.x + sx * 1.9, P.z + cz * 1.9)) return 9; let lo = 0, hi = 1.9; for (let i = 0; i < 12; i++) { const q = (lo + hi) / 2; if (Geo.wallBlocked(P.x, P.z, P.x + sx * q, P.z + cz * q)) hi = q; else lo = q; } return hi; };
    const d = jr(P.yaw), e = jr(P.yaw + .06); if (d > 1.8 || e > 2) return null; const X = P.x + Math.sin(P.yaw) * d, Z = P.z - Math.cos(P.yaw) * d, X2 = P.x + Math.sin(P.yaw + .06) * e, Z2 = P.z - Math.cos(P.yaw + .06) * e; let nx = -(Z2 - Z), nz = X2 - X; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; if (nx * (P.x - X) + nz * (P.z - Z) < 0) { nx = -nx; nz = -nz; } if (Math.abs(nx) > .9) { nx = Math.sign(nx); nz = 0; } else if (Math.abs(nz) > .9) { nz = Math.sign(nz); nx = 0; } else return null; return { x: X + nx * .02, z: Z + nz * .02, nx, nz };
  }
  function gbr(b) { if (tex[b]) return tex[b]; const c = Wajah.kanvas(256, 256), g = c.getContext('2d'), [x, y, a, d] = { mata: [104, 178, 96, 104], mulut: [122, 306, 156, 100] }[b], k = Math.min(236 / a, 236 / d); g.translate(128 - a * k / 2, 128 - d * k / 2); g.scale(k, k); g.beginPath(); g.rect(0, 0, a, d); g.clip(); g.translate(-x, -y); for (let i = 0; i < 4; i++) g.drawImage(Wajah.lapis(b, G.diri[b], G.diri.kepala || 0, 1 + i % 2), 0, 0, 400, 500); const q = Wajah.kanvas(256, 256), h = q.getContext('2d'); h.drawImage(c, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#c9c1ad'; h.fillRect(0, 0, 256, 256); return tex[b] = [c, q]; }
  function hud(paksa) { const e = $('#pensil'); if (!e) return; const s = N.pensil == null || N.usai ? '' : `<b>T</b> ${JENIS[pil][0]}<span>${Array.from({ length: 5 }, (_, i) => `<i class="${i < N.pensil ? '' : 'h'}"></i>`).join('')}</span>`; if (paksa || hud.s !== s) { hud.s = s; e.innerHTML = s; } }
  const bersih = () => { hud.s = ''; const e = $('#pensil'); if (e) e.innerHTML = ''; const q = $('#tenaga'); if (q) q.style.opacity = 0; };
  function ganti() { const a = Object.keys(JENIS), i = a.indexOf(pil); for (let k = 1; k <= 3; k++) { const j = a[(i + k) % 3]; if (boleh(j)) { pil = j; break; } } Snd.fx.tick && Snd.fx.tick(); say(`Pensil: ${JENIS[pil][0].toLowerCase()}, ${JENIS[pil][1]}. Tahan T untuk menggambar.`, 3); }
  function tekan(d) {
    if (keys.KeyT) { tk += d; if (tk > .22) { if (!N.pensil) { if (did('habisP')) say('Pensilnya habis.', 2); return false; } const t = pil === 'garis' ? { x: P.x + Math.sin(P.yaw) * .75, z: P.z - Math.cos(P.yaw) * .75 } : dinding(); if (!t) { prompt('Menghadap ke dinding yang dekat', 0, 'T'); return true; } maju += d / 1.35; P.sp = 0; prompt(`Menggambar ${JENIS[pil][0].toLowerCase()}`, Math.min(1, maju), 'T'); N.hp = (N.hp || 0) - d; if (N.hp < 0) { N.hp = .3; Snd.noise({ f: R(2200, 3600), q: 1.3, a: .03, d: .24, g: .3 }); Sosok.dengar(P.x, P.z, 3.6, 'gambar'); } if (maju >= 1) { jadi(t); maju = 0; tk = -9; } return true; } return false; }
    if (tk > 0 && tk <= .22) ganti(); tk = 0; if (maju) { maju = 0; prompt(''); } return false;
  }
  function jadi(t) {
    N.pensil--; N.grafit = 1; prompt(''); Snd.fx.click(); if (pil === 'garis') { const a = Math.sin(P.yaw), b = -Math.cos(P.yaw); garis.push({ x: t.x, z: t.z, tx: b, tz: -a, u: 1 }); if (did('pGaris')) say('Garis di lantai. Ia harus menelusurinya dulu sebelum lewat.', 4); }
    else { L.push({ ...t, y: pil === 'mata' ? 1.62 : 1.45, b: pil, t: 0 }); if (did('p' + pil)) say(pil === 'mata' ? 'Matamu di dinding. Selama ia ada di depannya, kamu melihatnya.' : Sosok.m.indra.telinga ? 'Mulutmu di dinding. Sebentar lagi ia bicara.' : 'Mulutmu di dinding. Tapi ia tidak punya telinga untuk mendengarnya.', 4); } hud();
  }
  /* garis di lantai: sekali pakai, menahan siapa pun yang melintas */
  function tahan(m) { for (const g of garis) if (g.u > 0 && dist(g.x, g.z, m.x, m.z) < 1.05 && Math.abs((m.x - g.x) * -g.tz + (m.z - g.z) * g.tx) < .55) { g.u = 0; m.garis = m.st === 'kejar' ? 4.2 : 7; m.lost = Math.max(m.lost, 1.2); bunyi('ia berhenti dan menelusuri garismu', m.x, m.z, 3); if (did('gTahan')) say('Ia menelusuri garisnya. Sekarang.', 2.6); return true; } return false; }
  function frame() {
    const m = Sosok.m; N.lihatK = 0; for (const q of L) { q.t += dt; if (q.b === 'mata') { if (q.t < 60 && m && m.st !== 'lahir' && dist(q.x, q.z, m.x, m.z) < 11 && !Geo.blocked(q.x + q.nx * .3, q.z + q.nz * .3, m.x, m.z, 1.5)) N.lihatK = 1; } else if (!q.bicara && q.t > 5) { q.bicara = 1; const s = { x: q.x, y: 1.45, z: q.z }; Snd.voice('hei sini', 150, Snd.once(q.x, 1.45, q.z, { ref: 3, send: .5 }, 5), { step: .3, g: 1 }); bunyi('mulutmu di dinding memanggil', q.x, q.z, 3); if (m && m.indra.telinga && !['kejar', 'mundur', 'lahir'].includes(m.st)) Sosok.curiga(s.x + q.nx * .6, s.z + q.nz * .6, 'telinga'); } } L = L.filter(q => q.t < (q.b === 'mata' ? 60 : 24)); hud();
  }
  function lukis(senter) {
    for (const q of L) { if (!Kantor.inV(q.x + q.nx * .4, q.z + q.nz * .4) || (cam.x - q.x) * q.nx + (cam.z - q.z) * q.nz < .05 || Math.abs(wrap(Math.atan2(q.x - cam.x, -(q.z - cam.z)) - cam.yaw)) > 1.3) continue; const t = Kantor.terang(q.x, q.y, q.z, senter), u = clamp((t - .25) / .25, 0, 1), k = .3, tx = q.nz, tz = -q.nx, im = gbr(q.b), al = clamp(q.b === 'mata' ? (60 - q.t) / 6 : (24 - q.t) / 4, 0, 1), a = [q.x - tx * k, q.y + k, q.z - tz * k], U2 = [tx * k * 2, 0, tz * k * 2], V2 = [0, -2 * k, 0]; if (u > .02) Tinta.petak(im[0], a, U2, V2, u * al, 3); if (u < .98) Tinta.petak(im[1], a, U2, V2, (1 - u) * .7 * al, 3); }
    for (const g of garis) if (g.u > 0 && dist(g.x, g.z, P.x, P.z) < 9 && Kantor.inV(g.x, g.z)) for (let i = 0; i < 3; i++) { const o = (i - 1) * .035, j = ((Tinta.fr + i) % 3 - 1) * .006; Tinta.ruas([g.x - g.tx * .8 + o, .02, g.z - g.tz * .8 + o + j], [g.x + g.tx * .8 + o + j, .02, g.z + g.tz * .8 + o], 2.4, .85, '216,208,186', i + 3); }
  }
  return { bersih, mulai, tekan, frame, lukis, tahan, ganti, JENIS, get sibuk() { return tk > .22; }, get pil() { return pil; }, set pil(v) { pil = v; }, get L() { return L; }, get garis() { return garis; } };
})();
