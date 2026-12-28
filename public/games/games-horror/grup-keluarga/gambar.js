'use strict';
/* Semua foto, kamera, peta, gelombang suara, dan kamar digambar dengan kanvas 2D. */
const Gbr = (() => {
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const el = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
  const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
  const rad = (g, x, y, r0, r1, ...s) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
  let nz = null;
  function grain(g, w, h, a = .16) {
    if (!nz) {
      nz = cvs(160, 160);
      const q = nz.getContext('2d'), d = q.createImageData(160, 160);
      for (let i = 0; i < d.data.length; i += 4) {
        const v = Math.random() * 255;
        /* sedikit derau warna khas sensor HP ISO tinggi di malam hari */
        d.data[i] = clamp(v + (Math.random() - .5) * 26, 0, 255);
        d.data[i + 1] = clamp(v + (Math.random() - .5) * 18, 0, 255);
        d.data[i + 2] = clamp(v + (Math.random() - .5) * 30, 0, 255);
        d.data[i + 3] = 255;
      }
      q.putImageData(d, 0, 0);
    }
    g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'overlay';
    g.fillStyle = g.createPattern(nz, 'repeat');
    g.translate(Math.random() * -160, Math.random() * -160);
    g.fillRect(0, 0, w + 160, h + 160);
    g.restore();
  }
  /* pita rusak JPEG statis saat ketegangan memuncak (tanpa kilatan) */
  function rusak(c, g, W, h, sd = 1, n = 3) {
    const tmp = cvs(W, h); tmp.getContext('2d').drawImage(c, 0, 0);
    g.save();
    for (let i = 0; i < n; i++) {
      const y = ((sd * 73 + i * 119 + 41) % (h - 24)) + 10;
      const bh = 2 + ((sd + i * 3) % 5);
      const dx = (((sd * 19 + i * 37) % 13) - 6) * 2;
      g.drawImage(tmp, 0, y, W, bh, dx, y, W, bh);
      g.fillStyle = i % 2 ? 'rgba(195,55,70,.16)' : 'rgba(70,195,185,.14)';
      g.fillRect(0, y, W, 1.4);
    }
    g.restore();
  }
  const ORB = {
    raka: { k: '#b98259', b: '#6f4527', baju: '#274d63', rb: '#15110f', L: 1 }, wiwik: { k: '#cf9a72', b: '#83532f', baju: '#7c2f50', kr: '#a8406a', L: .98, km: 1 }, darto: { k: '#a87148', b: '#613c20', baju: '#6b5a33', rb: '#1c1714', L: 1.1, botak: 1, kumis: 1 },
    sisi: { k: '#c98f66', b: '#7c4d2c', baju: '#d59a26', rb: '#17110e', L: .84, kepang: 1 }, mbah: { k: '#b5835f', b: '#6b442a', baju: '#48633d', rb: '#b9b6b0', L: .93, sanggul: 1, keriput: 1 }, bapak: { k: '#ad774e', b: '#634025', baju: '#39456a', rb: '#4a4643', L: 1.04, peci: 1, kumis: 1, abu: 1 }, ibu: { k: '#cda07c', b: '#855a3a', baju: '#8d8574', kr: '#ddd6c6', L: .97 }
  };
  /* kepala dan bahu. s = jari-jari kepala. o: mata, mulut, belakang, miring */
  function orang(g, id, x, y, s, o = {}) {
    const p = ORB[id] || ORB.raka, sk = o.pucat ? '#a9a79c' : p.k, sh = o.pucat ? '#4e5150' : p.b, w = s * .78 * p.L, h = s * (id === 'sisi' ? .92 : 1.02); g.save(); g.translate(x, y);
    if (o.miring) g.rotate(o.miring);
    // rambut belakang
    if (p.kepang) { g.fillStyle = p.rb; for (const q of [-1, 1]) { el(g, q * s * .92, s * .45, s * .2, s * .5, q * -.25); } }
    // bahu dan baju
    g.fillStyle = lin(g, 0, s, 0, s * 4.6, p.baju, '#0b0c10'); g.beginPath(); g.moveTo(-s * .4, s * 1.05); g.bezierCurveTo(-s * 1.5, s * 1.35, -s * 1.95, s * 1.7, -s * 2.05, s * 5.2); g.lineTo(s * 2.05, s * 5.2); g.bezierCurveTo(s * 1.95, s * 1.7, s * 1.5, s * 1.35, s * .4, s * 1.05); g.fill();
    g.fillStyle = sh; g.beginPath(); g.moveTo(-s * .36, s * .6); g.lineTo(-s * .42, s * 1.25); g.quadraticCurveTo(0, s * 1.65, s * .42, s * 1.25); g.lineTo(s * .36, s * .6); g.fill();
    if (id === 'raka') { g.strokeStyle = '#0d2230'; g.lineWidth = s * .06; g.beginPath(); g.moveTo(0, s * 1.5); g.lineTo(0, s * 5); g.stroke(); g.fillStyle = '#1b3a4c'; g.beginPath(); g.moveTo(-s * .7, s * 1.2); g.lineTo(0, s * 1.75); g.lineTo(s * .7, s * 1.2); g.lineTo(s * .4, s * 1.05); g.lineTo(0, s * 1.4); g.lineTo(-s * .4, s * 1.05); g.fill(); }
    if (p.peci || id === 'darto') { g.strokeStyle = '#ffffff14'; g.lineWidth = s * .05; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { g.beginPath(); g.ellipse(-s * 1.7 + i * s * .42, s * 1.9 + j * s * .45, s * .13, s * .07, .7, 0, 7); g.stroke(); } }
    if (o.belakang) { g.fillStyle = p.kr || p.rb; el(g, 0, -s * .06, w * 1.12, h * 1.08); if (p.kr) { g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(-s * 1.4, s * 1.9, 0, s * 2.2); g.quadraticCurveTo(s * 1.4, s * 1.9, w, 0); g.fill(); } g.restore(); return; }
    // telinga
    if (!p.kr) { g.fillStyle = sh; el(g, -w, s * .05, s * .13, s * .22); el(g, w, s * .05, s * .13, s * .22); }
    // wajah
    g.fillStyle = rad(g, -s * .15, -s * .1, s * .1, s * 1.25, sk, sk, sh); g.beginPath(); g.moveTo(-w, -h * .25); g.bezierCurveTo(-w * 1.02, h * .5, -w * .55, h * 1, 0, h); g.bezierCurveTo(w * .55, h * 1, w * 1.02, h * .5, w, -h * .25); g.bezierCurveTo(w * .95, -h * 1.1, -w * .95, -h * 1.1, -w, -h * .25); g.fill();
    // lekuk mata, pipi, hidung
    g.fillStyle = sh; g.globalAlpha = o.pucat ? .8 : .33; el(g, -w * .42, -s * .06, s * .24, s * .15); el(g, w * .42, -s * .06, s * .24, s * .15); g.globalAlpha = .28; g.beginPath(); g.moveTo(-s * .05, -s * .1); g.lineTo(-s * .17, s * .32); g.quadraticCurveTo(0, s * .42, s * .17, s * .32); g.lineTo(s * .07, s * .24); g.fill(); g.globalAlpha = .2; el(g, 0, s * .93, s * .4, s * .12); g.globalAlpha = 1;
    // mata
    const m = o.mata || 'biasa'; for (const q of [-1, 1]) { const ex = q * w * .42, ey = -s * .03 + (m === 'hitam' && q > 0 ? s * .022 : 0), a = s * .155, b = s * (m === 'lebar' ? .13 : .072);
      if (m === 'tutup') { g.strokeStyle = '#1c0f0a'; g.lineWidth = s * .035; g.beginPath(); g.arc(ex, ey - s * .06, a, .4, 2.74); g.stroke(); continue; }
      if (m === 'hitam') {
        g.fillStyle = '#030303'; el(g, ex, ey, a * 1.16, b * 1.85);
        /* pantulan dingin samar di dalam bola mata hitam */
        g.fillStyle = '#dce8ec44'; el(g, ex - a * .28, ey - b * .55, a * .12, a * .12);
        g.fillStyle = '#ffffff1c'; el(g, ex + a * .22, ey + b * .4, a * .06, a * .06);
      }
      else { g.fillStyle = '#d9d2c6'; el(g, ex, ey, a, b); if (m !== 'putih') { g.fillStyle = '#1a0f0a'; const ox = (o.lirik || 0) * a * .5; el(g, ex + ox, ey, s * (m === 'lebar' ? .042 : .068), s * (m === 'lebar' ? .042 : .068)); g.fillStyle = '#fff9'; el(g, ex + ox - s * .02, ey - s * .025, s * .016, s * .016); } g.strokeStyle = '#2a1710'; g.lineWidth = s * .034; g.beginPath(); g.ellipse(ex, ey, a * 1.04, b * 1.15, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); }
      if (!o.pucat) { g.strokeStyle = p.abu || p.keriput ? '#5f5a55' : '#24150e'; g.lineWidth = s * (p.kr ? .045 : .075); g.beginPath(); g.moveTo(ex - q * a * 1, ey - s * .19); g.quadraticCurveTo(ex + q * a * .1, ey - s * .29, ex + q * a * 1.1, ey - s * .18); g.stroke(); }
      if (p.keriput) { g.strokeStyle = '#5a382455'; g.lineWidth = s * .02; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(ex + q * a * 1.1, ey + s * .03 * i); g.lineTo(ex + q * a * 1.7, ey + s * (.07 * i - .05)); g.stroke(); } } }
    if (p.keriput) { g.strokeStyle = '#5a382450'; g.lineWidth = s * .022; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * s * .2, s * .28); g.quadraticCurveTo(q * s * .38, s * .45, q * s * .34, s * .62); g.stroke(); } for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-s * .35, -s * (.42 + i * .09)); g.quadraticCurveTo(0, -s * (.47 + i * .09), s * .35, -s * (.42 + i * .09)); g.stroke(); } }
    // mulut
    const u = o.mulut || 'biasa'; if (u === 'lebar') { g.fillStyle = '#120404'; g.beginPath(); g.moveTo(-w * .74, s * .36); g.quadraticCurveTo(0, s * .74, w * .74, s * .36); g.quadraticCurveTo(0, s * 1.02, -w * .74, s * .36); g.fill(); g.fillStyle = '#cfc6b0'; for (let i = -7; i <= 7; i++) { const t = i / 7.6, yy = s * (.36 + .185 * (1 - t * t)); g.fillRect(t * w * .7 - s * .03, yy + s * .01, s * .055, s * .1 * (1 - t * t * .7)); } }
    else if (u === 'nganga') { g.fillStyle = '#050101'; el(g, 0, s * .68, s * .25, s * .42); }
    else if (u !== 'hilang') { g.strokeStyle = o.pucat ? '#2a2a2a' : p.kr || p.kepang ? '#8c3f3a' : '#5f3226'; g.lineWidth = s * .065; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * .24, s * .55); g.quadraticCurveTo(0, s * (u === 'datar' ? .55 : .67), s * .24, s * .54); g.stroke(); }
    if (p.kumis && u !== 'hilang') { g.fillStyle = p.abu ? '#5f5b57' : '#1c1512'; g.beginPath(); g.moveTo(0, s * .38); g.quadraticCurveTo(-s * .3, s * .38, -s * .33, s * .52); g.quadraticCurveTo(-s * .12, s * .47, 0, s * .48); g.quadraticCurveTo(s * .12, s * .47, s * .33, s * .52); g.quadraticCurveTo(s * .3, s * .38, 0, s * .38); g.fill(); }
    if (id === 'raka') { g.strokeStyle = '#e0b08e'; g.lineWidth = s * .035; g.beginPath(); g.moveTo(-s * .2, s * .8); g.lineTo(-s * .06, s * .86); g.stroke(); }
    if (p.km) { g.strokeStyle = '#1b1012'; g.lineWidth = s * .045; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * w * .42, 0, s * .25, s * .2, 0, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(-s * .08, -s * .02); g.lineTo(s * .08, -s * .02); g.stroke(); /* kilau kaca tipis */ g.strokeStyle = '#ffffff26'; g.lineWidth = s * .025; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * w * .42 - s * .14, -s * .09); g.lineTo(q * w * .42 - s * .02, -s * .12); g.stroke(); } }
    // sisi gelap wajah, supaya terasa disinari satu lampu
    g.save(); g.beginPath(); g.ellipse(0, 0, w * 1.02, h * 1.02, 0, 0, 7); g.clip(); g.fillStyle = lin(g, -w, 0, w * 1.1, h * .5, 'rgba(20,8,4,0)', 'rgba(20,8,4,.04)', 'rgba(14,7,8,.62)'); g.fillRect(-w * 1.2, -h * 1.2, w * 2.4, h * 2.4); g.restore();
    // rambut, kerudung, peci
    if (p.kr) { g.fillStyle = lin(g, -s, -s, s, s * 2, p.kr, p.kr, '#1a1214'); g.beginPath(); g.moveTo(-w * .86, h * .05); g.bezierCurveTo(-w * .9, -h * .85, w * .9, -h * .85, w * .86, h * .05); g.bezierCurveTo(w * .85, h * .7, w * .5, h * 1.02, 0, h * 1.1); g.lineTo(s * .5, s * 2.4); g.bezierCurveTo(s * 1.7, s * 2, s * 1.35, s * .7, w * 1.25, -h * .1); g.bezierCurveTo(w * 1.15, -h * 1.45, -w * 1.15, -h * 1.45, -w * 1.25, -h * .1); g.bezierCurveTo(-s * 1.35, s * .7, -s * 1.7, s * 2, -s * .4, s * 2.6); g.lineTo(0, h * 1.1); g.bezierCurveTo(-w * .5, h * 1.02, -w * .85, h * .7, -w * .86, h * .05); g.fill(); g.strokeStyle = '#0003'; g.lineWidth = s * .05; g.beginPath(); g.moveTo(-s * .2, h * 1.12); g.quadraticCurveTo(s * .5, s * 1.5, s * 1.1, s * 1.5); g.stroke(); }
    else if (p.peci) { g.fillStyle = '#0c0c10'; g.beginPath(); g.moveTo(-w * 1.02, -h * .42); g.lineTo(-w * .86, -h * 1.12); g.quadraticCurveTo(0, -h * 1.3, w * .86, -h * 1.12); g.lineTo(w * 1.02, -h * .42); g.quadraticCurveTo(0, -h * .62, -w * 1.02, -h * .42); g.fill(); }
    else if (p.botak) { g.fillStyle = p.rb; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * w * .98, s * .1); g.quadraticCurveTo(q * w * 1.14, -h * .4, q * w * .8, -h * .62); g.quadraticCurveTo(q * w * .92, -h * .3, q * w * .9, s * .05); g.fill(); } g.fillStyle = '#fff2'; el(g, -s * .2, -h * .68, s * .22, s * .09, -.2); }
    else { g.fillStyle = p.rb; g.beginPath(); g.moveTo(-w * 1.05, s * .05); g.bezierCurveTo(-w * 1.25, -h * 1.35, w * 1.25, -h * 1.35, w * 1.05, s * .05); if (id === 'sisi') { g.lineTo(w * .92, -h * .22); g.quadraticCurveTo(0, -h * .3, -w * .92, -h * .22); } else if (p.sanggul) { g.quadraticCurveTo(w * .85, -h * .62, 0, -h * .72); g.quadraticCurveTo(-w * .85, -h * .62, -w * 1.05, s * .05); } else { g.lineTo(w * .86, -h * .3); g.lineTo(w * .4, -h * .52); g.lineTo(w * .1, -h * .4); g.lineTo(-w * .3, -h * .58); g.lineTo(-w * .86, -h * .3); } g.fill(); if (p.sanggul) el(g, 0, -h * 1.12, s * .34, s * .22); }
    g.restore();
  }
  function tangan(g, x, y, s, id, n = 5, up = 1) { const p = ORB[id] || { k: '#a9a79c', b: '#4e5150' }; g.save(); g.translate(x, y); g.scale(1, up); g.fillStyle = p.baju || '#222'; g.beginPath(); g.moveTo(-s * .55, s * .9); g.lineTo(-s * .9, s * 5); g.lineTo(s * .9, s * 5); g.lineTo(s * .55, s * .9); g.fill(); g.fillStyle = lin(g, 0, -s * 1.7, 0, s, p.k, p.b); el(g, 0, s * .15, s * .6, s * .72); g.strokeStyle = p.k; g.lineCap = 'round'; const m = n - 1; for (let i = 0; i < m; i++) { const a = lerp(-.42, .42, i / (m - 1)) * (m > 4 ? 1.5 : 1); g.lineWidth = s * (m > 4 ? .2 : .25); g.beginPath(); g.moveTo(Math.sin(a) * s * .5, -Math.cos(a) * s * .3); g.lineTo(Math.sin(a) * s * 1.5, -Math.cos(a) * s * 1.45); g.stroke(); } g.lineWidth = s * .28; g.beginPath(); g.moveTo(-s * .45, s * .2); g.lineTo(-s * 1.05, -s * .3); g.stroke(); g.restore(); }

  /* sang peniru: wajah pucat memanjang, mata cekung, rambut basah. m = bukaan mulut 0..1 */
  function hantu(g, x, y, s, m = 0, o = {}) {
    g.save(); g.translate(x, y); const w = s * .74, h = s * 1.12;
    g.fillStyle = '#050506'; g.beginPath(); g.moveTo(-s * 1.05, s * 5); g.bezierCurveTo(-s * 1.35, s * 1.6, -s * 1.25, -s * 1.55, 0, -s * 1.5); g.bezierCurveTo(s * 1.25, -s * 1.55, s * 1.35, s * 1.6, s * 1.05, s * 5); g.fill();
    g.fillStyle = lin(g, 0, s, 0, s * 4, '#17181a', '#050506'); g.beginPath(); g.moveTo(-s * .3, s * 1.1); g.quadraticCurveTo(-s * 1.7, s * 1.7, -s * 1.75, s * 5); g.lineTo(s * 1.75, s * 5); g.quadraticCurveTo(s * 1.7, s * 1.7, s * .3, s * 1.1); g.fill();
    const H = h * (1 + m * .32); g.fillStyle = rad(g, -s * .1, -s * .15, s * .1, s * 1.35, '#bfbbaa', '#8f8d80', '#2c2d2b'); g.beginPath(); g.moveTo(-w, -h * .3); g.bezierCurveTo(-w * 1.02, h * .35, -w * .62, H, 0, H); g.bezierCurveTo(w * .62, H, w * 1.02, h * .35, w, -h * .3); g.bezierCurveTo(w * .9, -h * 1.12, -w * .9, -h * 1.12, -w, -h * .3); g.fill();
    for (const q of [-1, 1]) { const ex = q * w * .42, ey = -s * .08; g.fillStyle = rad(g, ex, ey, s * .06, s * .34, '#000', 'rgba(6,5,5,.92)', 'rgba(20,18,18,0)'); el(g, ex, ey, s * .34, s * .34); g.fillStyle = '#d8d4c4'; el(g, ex, ey, s * .13, s * .115); g.fillStyle = '#000'; el(g, ex + (o.lirik || 0) * s * .05, ey, s * .032, s * .032); g.fillStyle = 'rgba(30,28,27,.5)'; g.beginPath(); g.moveTo(q * w * .3, s * .2); g.quadraticCurveTo(q * w * .75, s * .35, q * w * .5, s * .85); g.quadraticCurveTo(q * w * .62, s * .4, q * w * .3, s * .2); g.fill(); }
    g.fillStyle = 'rgba(25,22,22,.6)'; g.beginPath(); g.moveTo(-s * .03, 0); g.lineTo(-s * .13, s * .3); g.lineTo(-s * .03, s * .27); g.lineTo(s * .03, s * .27); g.lineTo(s * .13, s * .3); g.lineTo(s * .05, 0); g.fill();
    if (m < .15) { g.strokeStyle = '#1b1615'; g.lineWidth = s * .035; g.beginPath(); g.moveTo(-w * .62, s * .56); g.quadraticCurveTo(0, s * .66, w * .62, s * .54); g.stroke(); }
    else { const my = s * (.62 + m * .2), mh = s * (.08 + m * .42); g.fillStyle = '#030101'; g.beginPath(); g.moveTo(-w * .6, s * .5); g.bezierCurveTo(-w * .45, my + mh * 1.35, w * .45, my + mh * 1.35, w * .6, s * .5); g.bezierCurveTo(w * .3, s * .42, -w * .3, s * .42, -w * .6, s * .5); g.fill(); g.fillStyle = '#a59c84'; for (let i = -5; i <= 5; i++) { const X = i * w * .1, t = 1 - i * i / 36; g.beginPath(); g.moveTo(X - s * .032, s * .465); g.lineTo(X + s * .032, s * .465); g.lineTo(X + s * .02, s * (.47 + .1 * t)); g.lineTo(X - s * .02, s * (.47 + .1 * t)); g.fill(); } }
    g.strokeStyle = 'rgba(40,44,50,.35)'; g.lineWidth = s * .014; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-w * .8 + i * .1 * s, -h * .5); g.quadraticCurveTo(-w * .5 + i * .05 * s, -h * .1 + i * .06 * s, -w * .85 + i * .07 * s, h * .35); g.stroke(); }
    g.strokeStyle = '#060607'; g.lineCap = 'round'; for (let i = 0; i < 15; i++) { const u = i / 14, a = lerp(-1, 1, u), n = Math.sin(i * 7.3); g.lineWidth = s * (.05 + .05 * Math.abs(n)); g.beginPath(); g.moveTo(a * w * .5, -h * .98); g.bezierCurveTo(a * w * 1.25, -h * .7, a * w * (1.06 + n * .1), h * .2, a * w * (Math.abs(a) < .35 ? .75 : 1.12) + n * s * .06, h * (Math.abs(a) < .35 ? .05 + .5 * Math.abs(n) : 1.7)); g.stroke(); }
    g.restore();
  }
  /* foto di teras. t = jenis kejanggalan atau null. dread = 0..1 */
  function teras(id, t, sd = 0, dread = 0) {
    const W = 300, h = 400, c = cvs(W, h), g = c.getContext('2d'); g.save(); if (t === 'cermin') { g.translate(W, 0); g.scale(-1, 1); }
    g.fillStyle = lin(g, 0, 0, 0, h, '#2c4039', '#3d544a', '#192421'); g.fillRect(0, 0, W, h);
    /* lembap tembok, noda lumut hujan, dan garis plester */
    g.fillStyle = '#0003'; for (let i = 0; i < 46; i++) el(g, (i * 97 + sd * 31) % W, (i * 53) % 315, 13 + i % 10, 3 + i % 3);
    g.fillStyle = lin(g, 0, 290, 0, 332, 'rgba(12,24,18,0)', 'rgba(12,24,18,.48)'); g.fillRect(0, 290, W, 42);
    /* lubang angin / roster di atas pintu */
    g.fillStyle = '#141b18'; g.fillRect(216, 36, 82, 22);
    g.fillStyle = '#2a3731'; for (let i = 0; i < 4; i++) g.fillRect(221 + i * 19, 40, 14, 14);
    /* pantulan lembut lampu teras di dinding atas */
    g.fillStyle = rad(g, 118, 22, 6, 130, 'rgba(255,222,155,.16)', 'rgba(255,205,120,.04)', 'rgba(0,0,0,0)'); g.fillRect(0, 0, W, 170);
    // lantai keramik teras basah
    g.fillStyle = lin(g, 0, 330, 0, h, '#4c3b33', '#1c1513'); g.fillRect(0, 330, W, 70);
    g.fillStyle = 'rgba(180,210,220,.08)'; el(g, 130, 368, 70, 10); el(g, 240, 384, 48, 8);
    g.strokeStyle = '#0005'; g.lineWidth = 1.5; for (let i = -4; i < 14; i++) { g.beginPath(); g.moveTo(150 + (i - 5) * 26, 330); g.lineTo(150 + (i - 5) * 52, h); g.stroke(); } g.beginPath(); g.moveTo(0, 358); g.lineTo(W, 358); g.stroke();
    // pintu bernomor 14 di kanan
    g.fillStyle = '#17110d'; g.fillRect(212, 66, 96, 266); g.fillStyle = lin(g, 218, 0, 306, 0, '#5a3524', '#3e2316'); g.fillRect(219, 73, 92, 259); g.fillStyle = '#2b170e'; g.fillRect(230, 126, 70, 84); g.fillRect(230, 226, 70, 90); g.fillStyle = '#6b412c'; g.fillRect(233, 129, 64, 78); g.fillRect(233, 229, 64, 84);
    if (t === 'dalam') {
      /* pintu sedikit terbuka memperlihatkan lorong gelap dan sosok yang mengintip */
      g.fillStyle = '#020203'; g.fillRect(219, 73, 92, 259);
      g.fillStyle = '#0a0e10'; g.fillRect(226, 86, 48, 170);
      g.fillStyle = '#121518'; g.fillRect(232, 98, 22, 16);
      g.fillStyle = '#0d0d10'; el(g, 263, 148, 17, 24);
      g.beginPath(); g.moveTo(232, 330); g.quadraticCurveTo(236, 174, 263, 170); g.quadraticCurveTo(292, 174, 294, 330); g.fill();
      g.fillStyle = '#a3a094'; el(g, 256, 147, 3.3, 1.8); el(g, 269, 147, 3.3, 1.8);
      g.fillStyle = '#050505'; el(g, 256, 147, 1.1, 1.1); el(g, 269, 147, 1.1, 1.1);
    }
    g.fillStyle = '#d8d3bd'; g.fillRect(243, 84, 44, 27); g.strokeStyle = '#0003'; g.lineWidth = 1; g.strokeRect(243.5, 84.5, 43, 26); g.fillStyle = '#26201a'; g.font = 'bold 23px sans-serif'; g.textAlign = 'center'; g.fillText('14', 265, 106);
    // pot di kiri + bayangan daun gelap
    g.fillStyle = '#7a4330'; g.beginPath(); g.moveTo(14, 292); g.lineTo(66, 292); g.lineTo(58, 340); g.lineTo(22, 340); g.fill(); g.strokeStyle = '#22402a'; g.lineCap = 'round'; for (let i = 0; i < 11; i++) { const a = -1.2 + i * .24; g.lineWidth = 7; g.beginPath(); g.moveTo(40, 294); g.quadraticCurveTo(40 + Math.sin(a) * 28, 240, 40 + Math.sin(a) * 58, 236 - Math.cos(a) * 44 + 30); g.stroke(); }
    // bayangan kilat di dinding
    const S = id === 'sisi' ? 40 : 46, y = id === 'sisi' ? 200 : id === 'darto' ? 142 : 156; g.save(); g.globalAlpha = .54; g.fillStyle = '#040706';
    if (t === 'bayang') {
      el(g, 214, 50, 20, 32, .12);
      g.beginPath(); g.moveTo(204, 70); g.lineTo(206, 130); g.quadraticCurveTo(168, 140, 170, 330); g.lineTo(268, 330); g.quadraticCurveTo(262, 138, 222, 130); g.lineTo(224, 70); g.fill();
      g.lineWidth = 9; g.strokeStyle = '#040706'; g.lineCap = 'round';
      g.beginPath(); g.moveTo(176, 150); g.lineTo(138, 70); g.lineTo(116, 20); g.moveTo(258, 150); g.lineTo(288, 74); g.lineTo(274, 18); g.stroke();
    } else {
      el(g, 150 + 20, y + 4, S * .9, S * 1.12);
      g.beginPath(); g.moveTo(80, 330); g.quadraticCurveTo(88, y + S * 1.3, 170, y + S); g.quadraticCurveTo(262, y + S * 1.4, 264, 330); g.fill();
    }
    g.restore();
    orang(g, id, 142, y, S, {
      mata: /^mata/.test(t) ? 'hitam' : 'biasa',
      mulut: t === 'mata2' ? 'lebar' : t === 'mata' ? 'datar' : 'biasa',
      lirik: t === 'dalam' ? .65 : 0,
      miring: t === 'mata2' ? .07 : t === 'mata' ? -.045 : 0
    });
    if (t === 'pundak') {
      g.fillStyle = '#8f8f86'; g.strokeStyle = '#8f8f86'; g.lineCap = 'round';
      const X = 142 + S * 1.35, Y = y + S * 1.45;
      el(g, X + 7, Y - 3, 15, 10, .3);
      g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(X + 1 + i * 5, Y); g.lineTo(X - 9 + i * 6, Y + 28 + (i % 2) * 5); g.stroke(); }
      g.lineWidth = 2.2; g.strokeStyle = '#2d2a26'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(X - 9 + i * 6, Y + 28 + (i % 2) * 5); g.lineTo(X - 10 + i * 6, Y + 35 + (i % 2) * 5); g.stroke(); }
    }
    tangan(g, 62, y + S * 2.25, 17, id, t === 'jari' ? 8 : 5);
    // cahaya kilat kamera HP dan tepi gelap
    g.fillStyle = rad(g, 142, 186, 36, 262, 'rgba(255,244,214,.18)', 'rgba(0,0,0,.1)', 'rgba(0,0,0,.74)'); g.fillRect(0, 0, W, h);
    g.strokeStyle = '#d4e8f028'; g.lineWidth = 1.1; for (let i = 0; i < 52; i++) { const X = (i * 71 + sd * 17) % W, Y = (i * 131) % h; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 4, Y + 23); g.stroke(); }
    g.restore();
    if (t === 'mata2' || (dread > .65 && t)) rusak(c, g, W, h, sd + 5, t === 'mata2' ? 4 : 2);
    grain(g, W, h, .24);
    return c;
  }
  /* foto bersama; tahap membuat isinya makin salah */
  function keluarga(n) {
    const W = 400, h = 300, c = cvs(W, h), g = c.getContext('2d');
    g.fillStyle = lin(g, 0, 0, 0, h, '#8fa39a', '#6f8379', '#4a5650'); g.fillRect(0, 0, W, h);
    /* bingkai foto & jam dinding ruang tamu */
    g.fillStyle = '#c9c2a4'; g.fillRect(44, 24, 70, 52); g.fillStyle = '#4d6b78'; g.fillRect(49, 29, 60, 42);
    g.fillStyle = '#e2dcc4'; el(g, 152, 42, 14, 14); g.strokeStyle = '#3b3328'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(152, 42); g.lineTo(152 + (n >= 4 ? 7 : 3), 42 + (n >= 4 ? 2 : -8)); g.moveTo(152, 42); g.lineTo(152 + (n >= 4 ? -6 : 8), 42 + (n >= 4 ? 6 : 2)); g.stroke();
    g.fillStyle = '#5a3524'; g.fillRect(330, 20, 70, 220); g.fillStyle = n > 1 ? '#040405' : '#46291b'; g.fillRect(338, 28, 60, 212);
    if (n >= 1) {
      const m = [0, 0, 7, 10, 14, 18, 22][Math.min(6, n)], x = n < 4 ? 366 : lerp(330, 243, clamp((n - 4) / 2, 0, 1)), y = n < 4 ? 84 : lerp(74, 50, clamp((n - 4) / 2, 0, 1));
      if (n >= 2) { g.save(); g.globalAlpha = n < 4 ? .9 : 1; g.fillStyle = '#0c0c0d'; g.beginPath(); g.moveTo(x - m * 1.8, 300); g.quadraticCurveTo(x - m * 1.6, y + m * 1.6, x, y + m); g.quadraticCurveTo(x + m * 1.6, y + m * 1.6, x + m * 1.8, 300); g.fill(); hantu(g, x, y, m, n > 4 ? .5 : 0); g.restore(); }
    }
    const o = n >= 3 ? { mata: 'tutup' } : n >= 1 ? { lirik: 1 } : {}, L = n >= 5 ? { mata: 'hitam', mulut: 'datar' } : o;
    orang(g, 'bapak', 128, 98, 27, L); orang(g, 'raka', 276, 92, 27, L); orang(g, 'darto', 60, 118, 28, L); orang(g, 'wiwik', 336, 128, 27, L); orang(g, 'mbah', 150, 176, 25, L); orang(g, 'sisi', 268, 190, 23, L);
    orang(g, 'ibu', 208, 122, 28, n >= 2 ? { mata: 'biasa', mulut: 'datar', lirik: n >= 4 ? 1 : 0 } : {});
    g.fillStyle = rad(g, 200, 140, 60, 270, 'rgba(255,235,190,.12)', 'rgba(0,0,0,' + (.12 + n * .05) + ')', 'rgba(0,0,0,' + (.45 + n * .06) + ')'); g.fillRect(0, 0, W, h);
    if (n) { g.globalAlpha = Math.min(.62, n * .11); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#777'; g.fillRect(0, 0, W, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    if (n >= 5) rusak(c, g, W, h, n * 11, 2);
    grain(g, W, h, .22); return c;
  }
  /* foto dari dalam rumahmu, dikirim nomor yang tidak dikenal */
  function dalam(k) {
    const W = 300, h = 400, c = cvs(W, h), g = c.getContext('2d'); g.fillStyle = '#0b0c0e'; g.fillRect(0, 0, W, h);
    if (k === 'tamu') {
      g.fillStyle = lin(g, 0, 0, 0, 260, '#1b2224', '#2c3431'); g.fillRect(0, 0, W, 260);
      g.fillStyle = lin(g, 0, 260, 0, h, '#2b211b', '#0c0907'); g.fillRect(0, 260, W, 140);
      g.fillStyle = '#4b2f2a'; g.fillRect(36, 214, 190, 76); g.fillStyle = '#5d3a33'; g.fillRect(26, 250, 210, 60);
      g.fillStyle = '#1c1411'; g.fillRect(100, 60, 74, 56); g.drawImage(keluarga(5), 104, 64, 66, 48);
      /* kilau kaca bingkai foto keluarga */
      g.fillStyle = 'rgba(220,235,245,.12)'; g.beginPath(); g.moveTo(104, 64); g.lineTo(132, 64); g.lineTo(116, 112); g.lineTo(104, 112); g.fill();
      g.fillStyle = '#d8d3bd'; g.beginPath(); g.arc(238, 78, 19, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(238, 78); g.lineTo(246, 80); g.moveTo(238, 78); g.lineTo(229, 84); g.stroke();
      g.fillStyle = '#060607'; g.beginPath(); g.moveTo(150, 320); g.quadraticCurveTo(152, 200, 178, 190); g.quadraticCurveTo(206, 200, 208, 320); g.fill(); el(g, 179, 172, 17, 23); g.beginPath(); g.moveTo(162, 172); g.quadraticCurveTo(156, 240, 166, 262); g.lineTo(192, 262); g.quadraticCurveTo(202, 240, 196, 172); g.fill();
    }
    else if (k === 'tangga') {
      g.fillStyle = '#20272a'; g.fillRect(0, 0, W, h);
      for (let i = 0; i < 11; i++) { const y = 390 - i * 31, w = 250 - i * 15; g.fillStyle = `rgb(${70 - i * 5},${50 - i * 4},${40 - i * 3})`; g.fillRect(150 - w / 2, y - 14, w, 14); g.fillStyle = `rgb(${34 - i * 3},${24 - i * 2},${20 - i * 2})`; g.fillRect(150 - w / 2, y, w, 18); /* jejak basah di anak tangga */ if (i === 2 || i === 5) { g.fillStyle = 'rgba(12,18,22,.45)'; el(g, 140 + (i % 2) * 20, y - 7, 13, 4); } }
      g.fillStyle = '#010101'; g.fillRect(94, 0, 112, 68); g.fillStyle = '#8f8f86'; g.beginPath(); for (const x of [128, 156]) { g.ellipse(x, 236, 9, 15, 0, 0, 7); } g.fill(); g.fillStyle = '#0a0a0b'; g.fillRect(112, 60, 62, 164);
    }
    else {
      g.fillStyle = '#1a1f22'; g.fillRect(0, 0, W, h); g.fillStyle = '#2a1a12'; g.fillRect(66, 40, 168, 330); g.fillStyle = '#4a2d1e'; g.fillRect(76, 50, 148, 320); g.fillStyle = '#371f13'; g.fillRect(92, 74, 116, 118); g.fillRect(92, 214, 116, 130); g.fillStyle = '#b89a50'; el(g, 210, 214, 6, 6); g.fillStyle = '#e8b86a55'; g.fillRect(76, 364, 148, 7); g.strokeStyle = '#8f8f86'; g.lineWidth = 8; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(130 + i * 8, 300); g.lineTo(112 + i * 15, 236 - (i % 2) * 8 - (i === 2 ? 12 : 0)); g.stroke(); } g.fillStyle = '#8f8f86'; el(g, 146, 312, 26, 30); g.fillStyle = '#d8d3bd'; g.font = '20px sans-serif'; g.textAlign = 'center'; g.fillText('NARA', 150, 136);
    }
    g.fillStyle = rad(g, 150, 200, 40, 270, 'rgba(255,240,205,.14)', 'rgba(0,0,0,.2)', 'rgba(0,0,0,.86)'); g.fillRect(0, 0, W, h);
    rusak(c, g, W, h, k.length * 13, 3);
    grain(g, W, h, .34); return c;
  }
  /* kamera pintu, dilihat dari atas. s: {id, t, lampu, tatap 0..1, waktu, jam, ibu, jahat, dread} */
  function kamera(g, W, h, s) {
    const L = s.lampu; g.fillStyle = L ? '#59605c' : '#0b0f0f'; g.fillRect(0, 0, W, h); g.save(); g.globalAlpha = L ? 1 : .24;
    g.strokeStyle = '#2f3533'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 44 - 20, h); g.quadraticCurveTo(W / 2 + (i - 4) * 26, h * .45, W / 2 + (i - 4) * 15, h * .3); g.stroke(); } for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(W / 2, h * 1.15, W * (.95 - i * .06), h * (.85 - i * .13), 0, Math.PI, 0); g.stroke(); }
    g.fillStyle = '#1b1f1e'; g.fillRect(0, 0, W, h * .3); g.fillStyle = '#0a0c0b'; for (let i = 0; i < 12; i++) el(g, i * 30, h * .3 - (i * 37 % 19), 24, 16); g.fillStyle = '#7a807b'; g.fillRect(18, h * .52, 34, 40); g.fillStyle = '#3c4641'; el(g, 35, h * .5, 30, 24); g.restore();
    const org = (x, y, k, t) => {
      g.save(); g.translate(x, y); g.scale(k, k); const tg = t === 'tinggi'; if (t !== 'kaki') { g.fillStyle = '#0008'; el(g, 8, 112, 46, 12); } else { g.fillStyle = '#0006'; el(g, 6, 150, 34, 8); }
      if (tg) { g.fillStyle = L ? '#23272a' : '#050606'; g.beginPath(); g.moveTo(-26, 116); g.quadraticCurveTo(-30, -60, -13, -118); g.lineTo(13, -118); g.quadraticCurveTo(30, -60, 26, 116); g.fill(); g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(-19, -90); g.lineTo(-36, 20); g.lineTo(-30, 104); g.moveTo(19, -90); g.lineTo(36, 20); g.lineTo(30, 104); g.stroke(); orang(g, s.id, 0, -140, 23, { mulut: 'datar', mata: 'lebar' }); }
      else { orang(g, s.id, 0, 0, 25, { belakang: t === 'balik', mata: s.tatap > .55 && s.jahat ? 'putih' : 'biasa', mulut: s.tatap > .55 && s.jahat ? 'lebar' : 'biasa', pucat: s.tatap > .55 && s.jahat }); g.fillStyle = L ? '#1c1f22' : '#060707'; if (t === 'kaki') { g.fillStyle = '#333a37'; g.fillRect(-60, 100, 120, 40); g.fillStyle = '#77736a'; el(g, -12, 118, 6, 13); el(g, 12, 118, 6, 13); } }
      g.restore(); };
    if (s.id && s.t !== 'kosong') {
      g.save(); const yy = h * .52, q = Math.sin(s.waktu * 1.3) * 1.5;
      if (s.t === 'banyak') { org(W * .74, yy - 34, .72, null); org(W * .27, yy - 30, .7, null); }
      org(W * .5 + q, s.t === 'tinggi' ? yy + 16 : yy, 1 + (s.tatap || 0) * .35, s.t);
      g.restore();
      if (!L) { g.fillStyle = 'rgba(4,7,7,.86)'; g.fillRect(0, 0, W, h); }
    }
    if (!s.id && s.ibu) { g.save(); g.globalAlpha = L ? .9 : .38; orang(g, 'ibu', W * .5, h * .5, 24, { belakang: 1 }); g.restore(); }
    g.globalCompositeOperation = 'saturation'; g.fillStyle = '#777'; g.fillRect(0, 0, W, h); g.globalCompositeOperation = 'source-over'; g.fillStyle = L ? 'rgba(140,170,150,.12)' : 'rgba(50,90,80,.11)'; g.fillRect(0, 0, W, h);
    /* garis pindai halus CCTV */
    g.fillStyle = 'rgba(0,0,0,.14)'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, W, 1);
    if ((s.tatap > .25 || (s.dread || 0) > .55) && !s.lembut) {
      const sy = (s.waktu * 28) % h;
      g.fillStyle = 'rgba(180,210,195,.09)'; g.fillRect(0, sy, W, 8);
    }
    g.fillStyle = rad(g, W / 2, h / 2, h * .25, h * .72, 'rgba(0,0,0,0)', 'rgba(0,0,0,.25)', 'rgba(0,0,0,.88)'); g.fillRect(0, 0, W, h);
    g.strokeStyle = 'rgba(220,235,230,.28)'; g.lineWidth = 1; for (let i = 0; i < 26; i++) { const X = (i * 71 + s.waktu * 40) % W, Y = (i * 97 + s.waktu * 420) % h; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 2, Y + 13); g.stroke(); } grain(g, W, h, .3);
    g.fillStyle = '#dfe8e2'; g.font = '12px monospace'; g.textAlign = 'left'; g.fillText('TERAS  ' + s.jam, 10, 18);
    g.textAlign = 'right'; g.fillStyle = '#dfe8e2aa'; g.fillText('REC', W - 24, 18);
    if (((s.waktu * .7) | 0) % 2) { g.fillStyle = '#d2503c'; el(g, W - 14, 14, 4, 4); }
  }
  /* gelombang pesan suara: tinggi batang mencerminkan kejanggalan audio */
  function buatGel(sd, jenis) {
    const b = [];
    for (let i = 0; i < 32; i++) {
      let v;
      if (jenis === 'ulang') {
        const k = i % 16;
        v = 4 + Math.abs(Math.sin(k * 1.65 + sd) * Math.cos(k * .7 + sd * 2)) * 18;
      } else if (jenis === 'senyap') {
        const diam = (i % 7) < 2;
        v = diam ? 2 : 6 + Math.abs(Math.sin(i * 1.9 + sd)) * 16;
      } else if (jenis === 'dua') {
        v = 8 + Math.abs(Math.sin(i * 1.4 + sd) + Math.cos(i * 2.3 + sd * 2)) * 8.5;
      } else if (jenis === 'mundur') {
        const r = (i % 6) / 5;
        v = 3 + r * r * 19 * (.65 + .35 * Math.abs(Math.sin(i + sd)));
      } else {
        v = 4 + Math.abs(Math.sin(i * 1.7 + sd) * Math.cos(i * .6 + sd * 3)) * 18;
      }
      b.push(Math.round(clamp(v, 2, 22) * 10) / 10);
    }
    return b;
  }
  function gelombang(c, bars, prog = 0, col = '#2c2f55', dim = '#9ca2bc', phase = 0, aktif = 0) {
    const g = c.getContext('2d'), W = c.width, h = c.height;
    g.clearRect(0, 0, W, h);
    const n = bars.length, cut = prog * n, step = W / n, kAkt = typeof aktif === 'number' ? aktif : (aktif ? 1 : 0);
    g.lineCap = 'round'; g.lineWidth = 2.5;
    for (let i = 0; i < n; i++) {
      let bh = bars[i];
      if (kAkt > 0) {
        const distHead = Math.abs(i - cut);
        const prox = Math.max(0, 1 - distHead / 5.5);
        const wave = .5 + .5 * Math.sin(phase * 8.2 - i * .85);
        const ripple = Math.sin(phase * 4.6 + i * 1.45) * .16;
        const mul = 1 + kAkt * (prox * (.34 + wave * .38) + (i < cut ? .08 : -.04) + ripple * (.35 + prox * .65));
        bh = clamp(bh * mul, 3, h - 4);
      }
      const x = i * step + step * .5, y0 = (h - bh) * .5, y1 = y0 + bh;
      const dekat = kAkt > 0 && Math.abs(i - cut) < 1.3;
      g.strokeStyle = dekat ? '#f5b840' : (i < cut ? col : dim);
      g.beginPath(); g.moveTo(x, y0 + 1.2); g.lineTo(x, y1 - 1.2); g.stroke();
    }
    if (kAkt > 0 && prog > 0 && prog < 1) {
      const px = clamp(prog * W, 2, W - 2);
      g.fillStyle = 'rgba(245,184,64,.28)';
      g.beginPath(); g.arc(px, h * .5, 5.2, 0, 7); g.fill();
      g.fillStyle = '#e07a1a';
      g.beginPath(); g.arc(px, h * .5, 2.3, 0, 7); g.fill();
    }
  }
  /* peta: jalan dari jembatan ke rumah */
  const JLN = [[34, 366], [70, 330], [128, 322], [158, 280], [134, 236], [84, 214], [76, 168], [122, 138], [186, 146], [226, 118], [218, 74]];
  const TMP = { rumah: [218, 74], makam: [52, 74], jembatan: [128, 322], pagar: [236, 100] };
  const diJalan = u => { const n = JLN.length - 1, i = Math.min(n - 1, clamp(u, 0, 1) * n | 0), f = clamp(u, 0, 1) * n - i; return [lerp(JLN[i][0], JLN[i + 1][0], f), lerp(JLN[i][1], JLN[i + 1][1], f)]; };
  function peta(g, W, h, T, w) {
    g.fillStyle = '#cfd8cf'; g.fillRect(0, 0, W, h); g.strokeStyle = '#b4c2b4'; g.lineWidth = 1.4; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(214, 60, 40 + i * 34, 30 + i * 30, .3, 0, 7); g.stroke(); } g.fillStyle = '#a9bfa9'; el(g, 40, 260, 58, 40); el(g, 250, 250, 60, 70); el(g, 120, 40, 40, 26);
    g.strokeStyle = '#8fb0c4'; g.lineWidth = 13; g.beginPath(); g.moveTo(0, 290); g.bezierCurveTo(90, 270, 150, 350, 300, 318); g.stroke(); const jl = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); JLN.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }; jl(11, '#8b938c'); jl(8, '#f3f1e6'); g.setLineDash([4, 5]); g.strokeStyle = '#8b938c'; g.lineWidth = 2; g.beginPath(); g.moveTo(76, 168); g.lineTo(58, 120); g.lineTo(52, 74); g.stroke(); g.setLineDash([]);
    g.font = '12px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#4a544c'; g.fillText('Jembatan Kali Ireng', 150, 350); g.fillText('Makam', 52, 52); g.fillStyle = '#6d7a6f'; for (const [x, y] of [[40, 62], [52, 60], [64, 63]]) { g.fillRect(x - 2, y, 5, 9); } g.fillStyle = '#2c2f55'; g.beginPath(); g.moveTo(204, 72); g.lineTo(218, 58); g.lineTo(232, 72); g.lineTo(232, 86); g.lineTo(204, 86); g.fill(); g.fillText('Rumah', 256, 66);
    for (const t of T) { const [x, y] = t.p; if (t.pudar) g.globalAlpha = .5 + .4 * Math.sin(w * 2); g.fillStyle = '#0004'; el(g, x, y + 3, 14, 13); g.fillStyle = '#fff'; el(g, x, y, 14, 14); g.fillStyle = t.w; el(g, x, y, 11.5, 11.5); g.fillStyle = '#fff'; g.font = 'bold 13px sans-serif'; g.fillText(t.h, x, y + 4.5); g.globalAlpha = 1; }
  }
  /* kamar di sekeliling ponsel: pintu di kiri, jendela di kanan, pendar badai jauh (< 1 Hz aman) */
  function kamar(g, W, h, s) {
    const st = clamp(s.storm || 0, 0, 1), dr = clamp(s.dread || 0, 0, 1);
    g.fillStyle = '#04060b'; g.fillRect(0, 0, W, h);
    g.fillStyle = lin(g, 0, 0, 0, h, '#070a12', '#0b0f19', '#05070c'); g.fillRect(0, 0, W, h);
    /* pendar badai lembut di langit belakang jendela kanan yang memantul halus ke dinding kamar */
    if (st > .02) {
      const jcx = W * .865, jcy = h * .37;
      g.fillStyle = rad(g, jcx, jcy, W * .04, W * .52,
        `rgba(98,136,192,${(.22 * st).toFixed(3)})`,
        `rgba(56,82,126,${(.095 * st).toFixed(3)})`,
        'rgba(0,0,0,0)');
      g.fillRect(0, 0, W, h);
    }
    const px = W * .055, py = h * .16, pw = W * .17, ph = h * .7; g.fillStyle = '#030407'; g.fillRect(px - 5, py - 5, pw + 10, ph + 5); g.fillStyle = '#000'; g.fillRect(px, py, pw, ph); const b = s.buka;
    if (s.sosok > 0) { const a = s.sosok, x = px + pw * lerp(.95, .55, a), q = ph * .066; g.save(); g.beginPath(); g.rect(px, py, pw + (s.masuk || 0) * W * .3, ph); g.clip(); const X = x + (s.masuk || 0) * W * .1, k = 1 + (s.masuk || 0) * .5; g.fillStyle = '#0a0b0e'; g.beginPath(); g.moveTo(X - q * 1.7 * k, h); g.quadraticCurveTo(X - q * 1.6 * k, py + ph * .28, X, py + ph * .2); g.quadraticCurveTo(X + q * 1.6 * k, py + ph * .28, X + q * 1.7 * k, h); g.fill(); g.globalAlpha = .9; hantu(g, X, py + ph * .16, q * k * 1.05, s.masuk ? .8 : 0); g.fillStyle = lin(g, 0, py + ph * .2, 0, py + ph * .6, 'rgba(4,5,9,0)', 'rgba(4,5,9,.9)'); g.fillRect(X - q * 3, py + ph * .2, q * 6, ph); g.restore(); }
    const dw = pw * (1 - b * .82); g.fillStyle = lin(g, px, 0, px + dw, 0, '#141620', '#1a1c26'); g.fillRect(px, py, dw, ph); g.fillStyle = '#0d0f17'; g.fillRect(px + dw * .16, py + ph * .08, dw * .68, ph * .36); g.fillRect(px + dw * .16, py + ph * .52, dw * .68, ph * .4); g.fillStyle = '#5c5138'; el(g, px + dw * .9, py + ph * .5, 2.2, 2.6);
    const jx = W * .79, jy = h * .14, jw = W * .15, jh = h * .46;
    const skyTop = `rgb(${Math.round(lerp(36, 98, st))},${Math.round(lerp(52, 128, st))},${Math.round(lerp(74, 174, st))})`;
    const skyBot = `rgb(${Math.round(lerp(19, 54, st))},${Math.round(lerp(28, 76, st))},${Math.round(lerp(41, 114, st))})`;
    g.fillStyle = `rgb(${Math.round(lerp(28, 62, st))},${Math.round(lerp(42, 82, st))},${Math.round(lerp(59, 116, st))})`; g.fillRect(jx, jy, jw, jh);
    g.fillStyle = lin(g, 0, jy, 0, jy + jh, skyTop, skyBot); g.fillRect(jx + 2, jy + 2, jw - 4, jh - 4);
    /* awan badai tipis bergerak pelan di kaca jendela */
    g.fillStyle = `rgba(175,204,238,${(.06 + st * .18).toFixed(3)})`;
    el(g, jx + jw * (.45 + Math.sin(s.waktu * .18) * .16), jy + jh * .28, jw * .42, jh * .14);
    g.strokeStyle = `rgba(170,206,240,${(.13 + st * .2 + dr * .06).toFixed(3)})`; g.lineWidth = 1;
    for (let i = 0; i < 28; i++) { const X = jx + ((i * 37 + s.waktu * 14) % jw), Y = jy + ((i * 53 + s.waktu * 190) % jh); g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 1.5, Math.min(jy + jh, Y + 10)); g.stroke(); }
    if (s.luar) { g.fillStyle = '#05070b'; el(g, jx + jw * .5, jy + jh * .66, 9, 12); g.beginPath(); g.moveTo(jx + jw * .15, jy + jh); g.quadraticCurveTo(jx + jw * .5, jy + jh * .68, jx + jw * .85, jy + jh); g.fill(); g.fillStyle = '#a9b4bb'; el(g, jx + jw * .5 - 3, jy + jh * .65, 1.3, .9); el(g, jx + jw * .5 + 3, jy + jh * .65, 1.3, .9); }
    g.fillStyle = '#080a11'; g.fillRect(jx + jw / 2 - 1.5, jy, 3, jh); g.fillRect(jx, jy + jh * .5, jw, 3);
    g.fillStyle = '#11131d'; g.beginPath(); g.moveTo(jx - 10, jy - 8); g.lineTo(jx + 8, jy - 8); g.quadraticCurveTo(jx + 2, jy + jh * .5, jx - 3, h * .8); g.lineTo(jx - 16, h * .8); g.fill();
    g.beginPath(); g.moveTo(jx + jw + 10, jy - 8); g.lineTo(jx + jw - 6, jy - 8); g.quadraticCurveTo(jx + jw, jy + jh * .5, jx + jw + 4, h * .8); g.lineTo(jx + jw + 16, h * .8); g.fill();
    /* tepi gorden menangkap pantulan langit badai */
    if (st > .04) {
      g.strokeStyle = `rgba(148,184,232,${(.16 * st).toFixed(3)})`; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(jx + 7, jy - 6); g.quadraticCurveTo(jx + 1, jy + jh * .5, jx - 3, h * .78); g.stroke();
    }
    // selimut dan cahaya layar
    g.fillStyle = '#0b0e17'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .86); g.quadraticCurveTo(W * .25, h * .78, W * .5, h * .88); g.quadraticCurveTo(W * .75, h * .8, W, h * .87); g.lineTo(W, h); g.fill();
    if (st > .05) {
      g.fillStyle = rad(g, W * .82, h * .88, 6, W * .28, `rgba(116,154,208,${(.14 * st).toFixed(3)})`, 'rgba(0,0,0,0)');
      g.fillRect(W * .48, h * .74, W * .52, h * .26);
    }
    if (s.layar) { g.fillStyle = rad(g, W / 2, h * .55, h * .1, W * .48, `rgba(150,160,205,${.26 * s.layar})`, `rgba(110,120,170,${.09 * s.layar})`, 'rgba(0,0,0,0)'); g.fillRect(0, 0, W, h); }
  }
  /* layar mati: pantulan di kaca hitam */
  function pantul(g, W, h, s) {
    g.fillStyle = '#030406'; g.fillRect(0, 0, W, h); g.fillStyle = lin(g, 0, 0, W, h, '#0c1017', '#05070a', '#090c12'); g.fillRect(0, 0, W, h); g.fillStyle = '#121923'; g.fillRect(W * .08, h * .1, W * .2, h * .2); g.fillStyle = '#05070a'; g.fillRect(W * .175, h * .1, 2, h * .2); g.fillStyle = '#010102'; g.fillRect(W * .62, h * .1, W * .26, h * .42);
    if (s.a > 0) { const a = s.a, x = lerp(W * .76, W * .63, a), y = lerp(h * .25, h * .33, a), q = lerp(8, W * .15, a * a); g.save(); g.globalAlpha = lerp(.35, .78, a); g.fillStyle = '#0a0b0d'; g.beginPath(); g.moveTo(x - q * 1.9, h); g.quadraticCurveTo(x - q * 1.8, y + q * 1.6, x, y + q); g.quadraticCurveTo(x + q * 1.8, y + q * 1.6, x + q * 1.9, h); g.fill(); hantu(g, x, y, q, a > .8 ? .55 : 0, { lirik: -1 }); g.restore(); }
    // wajahmu sendiri
    g.save(); g.globalAlpha = .5; const Y = h * .72 + Math.sin(s.w * 1.2) * 1.5; g.fillStyle = '#12151b'; g.beginPath(); g.moveTo(W * .1, h); g.quadraticCurveTo(W * .2, h * .88, W * .44, h * .86); g.quadraticCurveTo(W * .7, h * .88, W * .82, h); g.fill(); g.fillStyle = '#232833'; el(g, W * .45, Y, W * .17, h * .105); g.fillStyle = '#0b0d11'; g.beginPath(); g.ellipse(W * .45, Y - h * .045, W * .185, h * .085, 0, Math.PI, 0); g.fill(); el(g, W * .385, Y - 2, W * .034, h * .009); el(g, W * .515, Y - 2, W * .034, h * .009); g.fillStyle = '#7f8896'; if (s.salah) { g.beginPath(); g.ellipse(W * .45, Y + h * .045, W * .1, h * .022, 0, 0, Math.PI); g.fill(); } else { el(g, W * .385, Y - 2, 1.4, 1); el(g, W * .515, Y - 2, 1.4, 1); } g.restore();
    g.fillStyle = '#ffffff07'; g.beginPath(); g.moveTo(W * .7, 0); g.lineTo(W, 0); g.lineTo(W * .5, h); g.lineTo(W * .2, h); g.fill(); g.fillStyle = '#ffffff0a'; el(g, W * .3, h * .46, 13, 17, .4); el(g, W * .72, h * .8, 12, 16, -.3);
  }
  function muka(g, W, h, k) { g.fillStyle = '#000'; g.fillRect(0, 0, W, h); const q = W * (.3 + k * .2), x = W * .5, y = h * (.44 - k * .03); hantu(g, x, y, q, clamp(k * 1.2, 0, 1)); g.fillStyle = rad(g, x, y + q * .1, q * .5, q * 2, 'rgba(0,0,0,0)', 'rgba(0,0,0,.4)', 'rgba(0,0,0,.96)'); g.fillRect(0, 0, W, h); grain(g, W, h, .28); }
  /* wajah pinjaman: orang yang terakhir ditiru, lalu rahangnya turun. j 0..4 */
  const PJ = {};
  function pinjam(id, j) {
    const kk = id + j; if (PJ[kk]) return PJ[kk]; const W = 180, h = 364, c = cvs(W, h), g = c.getContext('2d'), k = j / 4, s = W * .37, x = W / 2, y = h * .38, a = cvs(W, h), q = a.getContext('2d'), w = s * .78 * (ORB[id] || ORB.raka).L; g.fillStyle = '#040405'; g.fillRect(0, 0, W, h);
    orang(q, id, x, y, s, { mata: 'biasa', mulut: j ? 'hilang' : 'datar' }); const my = Math.round(y + s * .5), gap = k * s * .72;
    /* pipi melar halus, baris demi baris: dari bawah mata sampai dagu */
    const y0 = Math.round(y + s * .12), y1 = Math.round(y + s * .95), Lr = y1 - y0; for (let d = 0; d < h; d++) { let S = d; if (d > y0) S = d < y1 + gap ? y0 + (d - y0) * Lr / (Lr + gap) : d - gap; const u = clamp((d - y0) / (Lr + gap), 0, 1), u2 = u * u * (3 - 2 * u), jp = Math.sin(u * Math.PI) * k * W * .025; if (S < h - 1) g.drawImage(a, 0, S, W, 1, (u2 * 2 - 1) * 5 * k + jp, d, W - jp * 2, 1.6); }
    if (j) {
      g.fillStyle = '#030101'; g.beginPath(); const mx = x + k * 5, t = my - s * .02, b = my + gap + s * (.12 + .28 * k), mw = s * (.24 + .2 * k); g.moveTo(mx - mw, t + s * .06); g.bezierCurveTo(mx - mw * .5, t - s * .08, mx + mw * .6, t - s * .1, mx + mw, t); g.bezierCurveTo(mx + mw * 1.05, b, mx - mw * .85, b * 1.02, mx - mw, t + s * .06); g.fill();
      g.fillStyle = '#b8ae94'; for (let i = -4; i <= 4; i++) { const X = mx + i * mw * .19, l = s * (.07 + .05 * Math.abs(Math.sin(i * 4.1))) * (1 - i * i / 40); g.beginPath(); g.moveTo(X - s * .035, t + s * .01); g.lineTo(X + s * .035, t + s * .01); g.lineTo(X + s * .01, t + s * .02 + l); g.lineTo(X - s * .015, t + s * .02 + l); g.fill(); }
      g.strokeStyle = 'rgba(40,14,10,.4)'; g.lineWidth = s * .03; for (const n of [-1, 1]) { g.beginPath(); g.moveTo(mx + n * mw * 1.25, t - s * .1); g.quadraticCurveTo(mx + n * mw * 1.6, my + gap * .6, mx + n * mw * 1.05, b * .97); g.stroke(); }
      for (const n of [-1, 1]) { const ex = x + n * w * .42 - k * 4, ey = y - s * .03 - k * 4, r = s * (.17 + (n > 0 ? .13 : .08) * k); g.fillStyle = rad(g, ex, ey, r * .55, r * 1.5, 'rgba(2,1,1,' + (.3 + .7 * k) + ')', 'rgba(8,4,4,' + .6 * k + ')', 'rgba(8,4,4,0)'); el(g, ex, ey, r * 1.5, r * (1.2 + k * .5)); g.fillStyle = '#e6dfcd'; el(g, ex, ey, s * .1 * (1 - k * .35), s * .09 * (1 - k * .35)); g.fillStyle = '#000'; el(g, ex, ey, s * .028, s * .028); }
      /* rambut basah jatuh di satu sisi saja */
      g.strokeStyle = '#070607'; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { g.lineWidth = s * (.02 + .03 * (i % 3)); g.globalAlpha = k; g.beginPath(); g.moveTo(x + w * (.1 + i * .12), y - s * .95); g.bezierCurveTo(x + w * (.5 + i * .1), y - s * .5, x + w * (.55 + .07 * i), y + s * .2, x + w * (.4 + .1 * i), y + s * (.7 + .13 * (i * 3 % 5))); g.stroke(); } g.globalAlpha = 1;
      g.globalCompositeOperation = 'saturation'; g.globalAlpha = .85 * k; g.fillStyle = '#777'; g.fillRect(0, 0, W, h); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .5 * k; g.fillStyle = '#b9c6bd'; g.fillRect(0, 0, W, h); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    g.fillStyle = rad(g, x, y + gap * .4, s * .7, s * 2.5, 'rgba(0,0,0,0)', 'rgba(0,0,0,.35)', 'rgba(0,0,0,.97)'); g.fillRect(0, 0, W, h); grain(g, W, h, .2); return PJ[kk] = c;
  }
  /* satu foto untuk tiap akhir. st: keadaan lima orang, 'asli' 'palsu' atau kosong */
  function akhir(id, st) {
    const W = 400, h = 240, c = cvs(W, h), g = c.getContext('2d'), pagi = id === 'utuh' || id === 'kursi'; g.fillStyle = pagi ? lin(g, 0, 0, 0, h, '#c9b48c', '#9a8a6c', '#4d4636') : lin(g, 0, 0, 0, h, '#27343a', '#1a2327', '#0b0e10'); g.fillRect(0, 0, W, h);
    g.fillStyle = pagi ? '#f4e2ac' : '#0c1318'; g.fillRect(26, 22, 78, 74); g.fillStyle = pagi ? '#7d6a4b' : '#26333a'; g.fillRect(63, 22, 4, 74); g.fillRect(26, 57, 78, 4); g.fillStyle = '#3a2318'; g.fillRect(326, 18, 74, 222); g.fillStyle = id === 'utuh' ? '#efdca6' : '#040404'; g.fillRect(334, 26, 66, 214);
    const T = [['raka', 272, 92, 25], ['darto', 66, 116, 26], ['wiwik', 128, 104, 25], ['mbah', 150, 170, 24], ['sisi', 250, 178, 22]], kursi = (x, y, s) => { g.fillStyle = '#2b1a11'; g.fillRect(x - s * .95, y - s * .2, s * 1.9, s * .3); g.fillRect(x - s * .95, y - s * .2, s * .25, s * 4); g.fillRect(x + s * .7, y - s * .2, s * .25, s * 4); g.fillRect(x - s * 1.1, y + s * 1.9, s * 2.2, s * .4); g.fillStyle = '#0a0f1266'; el(g, x, y + s * 2.1, s * .8, s * .14); };
    if (id === 'utuh') { g.globalAlpha = .55; orang(g, 'ibu', 366, 96, 22, { mata: 'tutup' }); g.globalAlpha = 1; g.fillStyle = 'rgba(255,238,190,.4)'; g.fillRect(334, 26, 66, 214); orang(g, 'bapak', 202, 90, 26, {}); }
    if (id === 'kursi') orang(g, 'bapak', 202, 90, 26, { lirik: 1, mulut: 'datar' });
    if (id === 'ibu' || id === 'keluar') hantu(g, 202, 84, 26, id === 'ibu' ? .3 : 0);
    if (id === 'sendiri') { g.fillStyle = '#1c1512'; g.fillRect(0, 150, W, 90); for (let i = 0; i < 5; i++) for (const n of [-1, 1]) { const X = 52 + i * 62, Y = 196 + (i % 2) * 10; g.fillStyle = '#05050599'; el(g, X + n * 9, Y + 5, 11, 20, n * .1); g.fillStyle = ['#7a3b2c', '#8a6a2a', '#a8406a', '#5d7a4a', '#c9761e'][i]; el(g, X + n * 9, Y, 8, 17 - (i === 4 ? 5 : 0), n * .1); g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(X + n * 9 - 6, Y + 1); g.lineTo(X + n * 9, Y - 8); g.lineTo(X + n * 9 + 6, Y + 1); g.stroke(); } hantu(g, 367, 88, 17, 0, { lirik: -1 }); }
    else for (const [o, x, y, q] of T) { const v = id === 'keluar' || id === 'ibu' && st[o] === 'palsu' ? 'palsu' : st[o]; if (!v) kursi(x, y, q); else orang(g, o, x, y, q, v === 'palsu' ? { pucat: 1, mata: 'hitam', mulut: id === 'keluar' ? 'lebar' : 'datar' } : { mata: pagi ? 'tutup' : 'lebar', mulut: pagi ? 'biasa' : 'datar', lirik: id === 'ibu' ? .8 : 0 }); }
    if (id === 'kamar' || id === 'baterai') { g.fillStyle = id === 'kamar' ? 'rgba(4,6,9,.62)' : 'rgba(2,3,4,.9)'; g.fillRect(0, 0, W, h); const X = id === 'kamar' ? 200 : 268; if (id === 'baterai') g.globalAlpha = .34; hantu(g, X, 104, id === 'kamar' ? 46 : 40, id === 'kamar' ? .1 : 0, { lirik: id === 'kamar' ? 0 : -1 }); if (id === 'baterai') { g.fillStyle = '#39424f'; el(g, 140, 116, 36, 46); g.fillStyle = '#0a0c10'; g.beginPath(); g.ellipse(140, 92, 40, 36, 0, Math.PI, 0); g.fill(); el(g, 126, 112, 7, 3); el(g, 154, 112, 7, 3); } g.globalAlpha = 1; if (id === 'kamar') { g.fillStyle = 'rgba(150,180,215,.16)'; el(g, 200, 190, 90, 90); g.fillStyle = '#10131a'; g.fillRect(172, 172, 56, 68); g.fillStyle = '#8fa8cc'; g.fillRect(177, 177, 46, 63); g.fillStyle = '#ffd787'; g.fillRect(190, 214, 30, 10); } }
    g.fillStyle = rad(g, 200, 110, 70, 270, 'rgba(255,235,190,.05)', 'rgba(0,0,0,.14)', 'rgba(0,0,0,.7)'); g.fillRect(0, 0, W, h); grain(g, W, h, .2); return c;
  }
  /* lapisan kaca layar hidup: bingkai gelap dingin, kilau miring tipis, dan bokeh gerimis hanya di tepi bezel (< 1 Hz aman) */
  const BOKEH = [
    [.045, .11, 8, .31, 0], [.955, .15, 7, .27, 1.4], [.035, .36, 9, .23, 2.2],
    [.962, .42, 6, .35, 3.6], [.042, .67, 7, .29, 4.8], [.958, .73, 8, .25, .9],
    [.07, .91, 7, .22, 5.1], [.93, .89, 8, .28, 2.7], [.16, .045, 6, .33, 3.9], [.84, .05, 6, .26, 1.8]
  ];
  function kaca(g, W, h, s) {
    g.clearRect(0, 0, W, h);
    const dg = clamp(s.dingin || 0, 0, 1), rd = clamp(s.redup || 0, 0, 1), lm = !!s.lembut;
    const napas = lm ? .5 : (.5 + .5 * Math.sin((s.w || 0) * .95)); /* ~0.15 Hz, jauh di bawah batas 2 Hz */
    /* tepi bezel: makin dingin dan redup saat baterai menipis atau saat ada yang naik tangga */
    const rC = Math.round(lerp(18, 6, dg)), gC = Math.round(lerp(20, 14, dg)), bC = Math.round(lerp(36, 28, dg));
    const tepiA = clamp(.16 + rd * .22 + dg * .16 + (s.buru ? .08 : 0) + (lm ? 0 : napas * .025), .12, .56);
    const vig = g.createRadialGradient(W * .5, h * .5, W * .44, W * .5, h * .5, h * .61);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(.72, `rgba(${rC},${gC},${bC},0)`);
    vig.addColorStop(.92, `rgba(${rC},${gC},${bC},${(tepiA * .55).toFixed(3)})`);
    vig.addColorStop(1, `rgba(${rC},${gC},${bC},${tepiA.toFixed(3)})`);
    g.fillStyle = vig; g.fillRect(0, 0, W, h);
    /* pantulan kaca tipis di sudut kanan atas tanpa mengganggu teks di tengah */
    const kilauA = (lm ? .022 : .034 + napas * .01) * (1 - rd * .45);
    g.fillStyle = `rgba(${Math.round(lerp(220, 165, dg))},${Math.round(lerp(225, 200, dg))},238,${kilauA.toFixed(3)})`;
    g.beginPath(); g.moveTo(W * .66, 0); g.lineTo(W, 0); g.lineTo(W, h * .18); g.lineTo(W * .56, 0); g.fill();
    g.beginPath(); g.moveTo(0, h * .82); g.lineTo(W * .14, h); g.lineTo(0, h); g.fill();
    /* titik bokeh hujan samar di tepi luar bezel saja */
    const bA = lm ? .055 : .085;
    for (const [ux, uy, r, spd, ph] of BOKEH) {
      const tw = lm ? .7 : (.55 + .45 * Math.sin((s.w || 0) * spd + ph));
      const bx = ux * W, by = uy * h + (lm ? 0 : Math.sin((s.w || 0) * .25 + ph) * 2.5);
      const col = dg > .45 ? `rgba(142,190,224,${(bA * tw * (.7 + dg * .45)).toFixed(3)})` : `rgba(214,206,184,${(bA * tw * .8).toFixed(3)})`;
      const rg = g.createRadialGradient(bx, by, 0, bx, by, r);
      rg.addColorStop(0, col); rg.addColorStop(.65, col.replace(/[\d.]+\)$/, '0.015)')); rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill();
    }
  }
  /* bayangan siluet tipis di kaca hitam tepat saat layar dimatikan ketika ada yang naik */
  function siluetPantul(g, W, h, s) {
    g.clearRect(0, 0, W, h);
    const a = clamp(s.a || 0, 0, 1);
    if (a <= .01) return;
    const lm = !!s.lembut, peak = lm ? .19 : .42;
    g.save();
    g.globalAlpha = a * peak;
    const x = W * .67, y = h * .31, q = W * .155;
    /* siluet gelap dingin di tepi kusen pintu yang terpantul di kaca */
    const halo = g.createRadialGradient(x, y + q * .5, q * .25, x, y + q * .6, q * 2.3);
    halo.addColorStop(0, 'rgba(130,158,176,.22)'); halo.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = halo; g.fillRect(0, 0, W, h);
    g.fillStyle = '#080b0f';
    g.beginPath(); g.moveTo(x - q * 1.45, h * .92); g.quadraticCurveTo(x - q * 1.3, y + q * 1.35, x, y + q * .85);
    g.quadraticCurveTo(x + q * 1.3, y + q * 1.35, x + q * 1.45, h * .92); g.fill();
    g.save(); g.translate(x, y); g.rotate(-.11);
    el(g, 0, 0, q * .68, q * .96);
    g.fillStyle = 'rgba(175,198,210,.22)';
    g.beginPath(); g.ellipse(-q * .18, -q * .1, q * .54, q * .82, 0, Math.PI * .7, Math.PI * 1.65); g.fill();
    if (!lm) {
      g.fillStyle = 'rgba(210,224,228,.45)';
      el(g, -q * .26, -q * .06, q * .085, q * .045);
      el(g, q * .2, -q * .04, q * .085, q * .045);
    }
    g.restore();
    /* garis kilau kaca menyilang di atas pantulan */
    g.fillStyle = 'rgba(210,228,242,.08)';
    g.beginPath(); g.moveTo(W * .52, 0); g.lineTo(W * .82, 0); g.lineTo(W * .34, h); g.lineTo(W * .08, h); g.fill();
    g.restore();
  }
  function avatar(id, u = 44) { const c = cvs(u * 2, u * 2), g = c.getContext('2d'); g.fillStyle = ORG[id].w; g.fillRect(0, 0, u * 2, u * 2); if (ORB[id]) orang(g, id, u, u * .95, u * .56); else { g.fillStyle = '#0005'; el(g, u, u * .8, u * .36, u * .4); el(g, u, u * 1.95, u * .8, u * .7); } return c; }
  return { cvs, teras, keluarga, dalam, kamera, peta, diJalan, TMP, kamar, pantul, kaca, siluetPantul, muka, pinjam, akhir, avatar, orang, hantu, buatGel, gelombang };
})();
