'use strict';
/* Semua tekstur digambar dengan kode. Beberapa digambar ulang saat bermain: gema, karbon, angka. */
const Art = (() => {
  const T = {}, X = Engine.tex, R = (a, b) => a + Math.random() * (b - a), rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
  const speck = (g, w, h, n, a, d = true) => { for (let i = 0; i < n; i++) { g.fillStyle = d ? rgb(0, 0, 0, R(0, a)) : rgb(255, 240, 210, R(0, a)); g.fillRect(R(0, w) | 0, R(0, h) | 0, R(1, 3) | 0, R(1, 3) | 0); } };
  const stain = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const flat = (r, g, b, k = .2) => X(32, 32, (c, w, h) => { c.fillStyle = rgb(r, g, b); c.fillRect(0, 0, w, h); speck(c, w, h, 60, k); speck(c, w, h, 25, k * .6, false); });
  const dot = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };

  /* pelat baja 256x256: cat industri lapuk, karat merembes, lelehan embun, dan paku keling tajam */
  const plate = (c, rust) => X(256, 256, (g, w, h) => {
    g.fillStyle = rgb(...c); g.fillRect(0, 0, w, h);
    /* guratan baja tipis */
    for (let y = 0; y < h; y += 2) { g.fillStyle = y % 4 ? 'rgba(0,0,0,.045)' : 'rgba(255,248,225,.03)'; g.fillRect(0, y, w, 1); }
    speck(g, w, h, 2200, .15); speck(g, w, h, 700, .07, false);
    /* cat terkelupas memperlihatkan meni tua */
    for (let i = 0; i < rust + 4; i++) { stain(g, R(0, w), R(0, h), R(14, 46), '68,38,20', R(.16, .42)); }
    for (let i = 0; i < rust * 2; i++) { stain(g, R(0, w), R(0, h), R(10, 34), '96,42,16', R(.22, .58)); }
    /* lelehan karat & embun terowongan dari atas */
    for (let i = 0; i < rust * 2; i++) {
      const rx = R(0, w), ry = R(0, 120), rl = R(32, 130);
      const gr = g.createLinearGradient(0, ry, 0, ry + rl);
      gr.addColorStop(0, 'rgba(66,28,10,.42)'); gr.addColorStop(1, 'rgba(66,28,10,0)');
      g.fillStyle = gr; g.fillRect(rx, ry, R(1.5, 4), rl);
    }
    /* garis sambungan pelat dengan bayangan dan pinggiran logam */
    for (const p of [0, 128]) {
      g.fillStyle = 'rgba(0,0,0,.58)'; g.fillRect(p, 0, 3, h); g.fillRect(0, p, w, 3);
      g.fillStyle = 'rgba(255,245,215,.15)'; g.fillRect(p + 3, 0, 1.5, h); g.fillRect(0, p + 3, w, 1.5);
      g.fillStyle = 'rgba(18,12,8,.22)'; g.fillRect(p + 4, 0, 7, h); g.fillRect(0, p + 4, w, 7);
    }
    /* paku keling dengan tetesan karat halus di bawahnya */
    for (let a = 12; a < 256; a += 32) for (const p of [14, 116, 142, 244]) for (const [x, y] of [[p, a], [a, p]]) {
      g.fillStyle = 'rgba(54,24,10,.26)'; g.fillRect(x - 1.5, y + 3, 3, R(5, 13));
      g.fillStyle = 'rgba(0,0,0,.55)'; dot(g, x + 1.4, y + 1.6, 4.1, 4.1);
      g.fillStyle = rgb(c[0] * .86, c[1] * .86, c[2] * .86); dot(g, x, y, 3.6, 3.6);
      g.fillStyle = 'rgba(236,226,198,.44)'; dot(g, x - .9, y - 1.0, 1.8, 1.5);
    }
  });

  /* papan enamel stasiun berbingkai merah tua, sedikit terkelupas di sudutnya */
  const enamel = (t, w = 128, h = 64, bg = '#d9cfae', fg = '#7c2318') => X(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    g.strokeStyle = 'rgba(25,18,12,.35)'; g.lineWidth = 1; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = fg; g.textAlign = 'center'; g.font = `bold ${h * .44 | 0}px "Arial Narrow",Arial,sans-serif`; g.fillText(t, w / 2, h * .66);
    /* sekrup sudut dan serpihan karat kecil */
    for (const [sx, sy] of [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]]) { g.fillStyle = '#251e18'; dot(g, sx, sy, 2.4, 2.4); }
    for (let i = 0; i < 4; i++) stain(g, R(0, w), R(0, h), R(5, 14), '70,32,14', R(.18, .42));
    speck(g, w, h, 140, .24);
  });

  /* cap di kertas karbon (koordinat logis 0..64, dirender di kanvas 128x128): gelap menyala karena tertekan dari luar */
  const STAMP = {
    jari(g, x, y, s) {
      stain(g, x, y, 14 * s, '180,174,154', .22);
      g.fillStyle = '#d3cbb4';
      for (let i = 0; i < 4; i++) dot(g, x + (i - 1.5) * 7 * s, y + Math.abs(i - 1.5) * 3 * s, 2.5 * s, 4.1 * s);
    },
    telapak(g, x, y, s, a = 0) {
      g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
      stain(g, 0, -4, 20, '195,188,166', .26);
      g.fillStyle = '#cfc7b0'; dot(g, 0, 0, 8.5, 9.5);
      for (let i = 0; i < 4; i++) { dot(g, (i - 1.5) * 5.4, -18 + Math.abs(i - 1.5) * 2, 2.2, 8.2); }
      dot(g, 12, -4, 2.3, 7, -.8);
      g.fillStyle = 'rgba(10,10,14,.58)'; g.fillRect(-7, -1, 14, 1.2); g.fillRect(-5, 3, 11, 1); g.restore();
    },
    wajah(g, x, y, s, a = 0) {
      g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
      stain(g, 0, 2, 30, '190,184,164', .34);
      stain(g, 0, 0, 26, '212,205,182', .96);
      g.fillStyle = '#0c0c11'; dot(g, -9, -5, 5.6, 6.7); dot(g, 9, -5, 5.6, 6.7); dot(g, 0, 13, 6.5, 9.6);
      /* tulang hidung dan kening menekan kertas karbon */
      g.fillStyle = 'rgba(235,228,205,.92)'; dot(g, 0, 1, 2.3, 6.2); dot(g, -9, -12, 5.5, 1.8); dot(g, 9, -12, 5.5, 1.8);
      g.restore();
    },
    sisik(g, w, h) {
      for (let i = 0; i < 9; i++) STAMP.telapak(g, R(6, w - 6), R(10, h), R(.5, .9), R(-2, 2));
      g.strokeStyle = 'rgba(208,201,178,.54)'; g.lineWidth = 2.6;
      for (let i = 0; i < 6; i++) { g.beginPath(); const x = R(0, w); g.moveTo(x, 0); g.bezierCurveTo(x + 20, h * .3, x - 20, h * .6, x + R(-10, 10), h); g.stroke(); }
    }
  };

  function carbon() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d', { willReadFrequently: true });
    const clear = () => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#15151c'; g.fillRect(0, 0, 128, 128);
      /* serat kertas karbon & selotip di empat sudut */
      speck(g, 128, 128, 280, .1, false);
      g.fillStyle = 'rgba(180,165,126,.22)';
      g.fillRect(0, 0, 16, 6); g.fillRect(112, 0, 16, 6); g.fillRect(0, 122, 16, 6); g.fillRect(112, 122, 16, 6);
      g.setTransform(2, 0, 0, 2, 0, 0);
    };
    clear();
    const t = X(128, 128, q => q.drawImage(c, 0, 0));
    return { t, g, clear, flush() { Object.assign(t, X(128, 128, q => q.drawImage(c, 0, 0))); } };
  }
  const redraw = (t, w, h, f) => Object.assign(t, X(w, h, f));

  function make() {
    T.wall = plate([104, 112, 98], 7);
    T.roof = plate([86, 90, 82], 11);
    T.door = X(256, 256, (g, w, h) => {
      g.drawImage(plate([112, 98, 76], 9).canvas, 0, 0);
      /* palang penguat pintu dan bekas minyak di sekitar poros roda */
      g.fillStyle = 'rgba(20,16,12,.38)'; g.fillRect(14, 14, w - 28, 10); g.fillRect(14, h - 24, w - 28, 10);
      stain(g, w * .5, h * .55, 58, '24,18,14', .45);
      /* strip peringatan pudar di pinggir pintu */
      g.save(); g.globalAlpha = .26; g.fillStyle = '#b98f32';
      for (let y = 24; y < h - 24; y += 22) { g.fillRect(6, y, 7, 10); g.fillRect(w - 13, y, 7, 10); }
      g.restore();
    });
    T.floor = X(128, 128, (g, w, h) => {
      g.fillStyle = '#47433d'; g.fillRect(0, 0, w, h);
      /* pelat bordes (diamond tread) aus di bagian tengah */
      g.strokeStyle = 'rgba(205,196,172,.26)'; g.lineWidth = 2.4;
      for (let i = -128; i < 128; i += 16) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.moveTo(i + 128, 0); g.lineTo(i, 128); g.stroke();
      }
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.2;
      for (let i = -128; i < 128; i += 16) {
        g.beginPath(); g.moveTo(i + 2, 0); g.lineTo(i + 130, 128); g.stroke();
      }
      for (let i = 0; i < 6; i++) stain(g, R(0, w), R(0, h), R(14, 34), '74,36,16', R(.18, .38));
      speck(g, w, h, 520, .3);
    });
    T.panel = plate([82, 90, 84], 4);
    /* bekas jendela yang dilas mati di dinding samping */
    T.las = X(128, 64, (g, w, h) => {
      g.fillStyle = '#5c6156'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 360, .2);
      g.strokeStyle = '#25211c'; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6);
      /* manik-manik las kasar di sekeliling bingkai */
      g.fillStyle = '#8b7f6e';
      for (let x = 4; x < w - 4; x += 5) { dot(g, x, 4, 2.2, 2.6); dot(g, x, h - 4, 2.2, 2.6); }
      for (let y = 4; y < h - 4; y += 5) { dot(g, 4, y, 2.6, 2.2); dot(g, w - 4, y, 2.6, 2.2); }
      for (let i = 0; i < 5; i++) stain(g, R(8, w - 8), R(8, h - 8), R(10, 22), '88,40,16', R(.25, .5));
    });
    T.metal = flat(122, 120, 110); T.dark = flat(44, 42, 40); T.black = flat(12, 12, 13, .1);
    T.brass = flat(182, 146, 74); T.red = flat(158, 42, 28); T.green = flat(52, 94, 68);
    T.wood = X(128, 128, (g, w, h) => {
      for (let i = 0; i < 5; i++) {
        const s = R(.76, 1.1); g.fillStyle = rgb(114 * s, 79 * s, 48 * s); g.fillRect(0, i * 26, w, 26);
        g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, i * 26, w, 2);
        for (let y = i * 26 + 3; y < (i + 1) * 26; y += 3) { g.fillStyle = rgb(40, 22, 10, R(.04, .16)); g.fillRect(0, y, w, 1); }
      }
      speck(g, w, h, 420, .26);
    });
    T.lamp = X(16, 16, g => {
      const q = g.createRadialGradient(8, 8, 1, 8, 8, 9);
      q.addColorStop(0, '#fff7dc'); q.addColorStop(.65, '#ffe19e'); q.addColorStop(1, '#d89b4a');
      g.fillStyle = q; g.fillRect(0, 0, 16, 16);
    });
    T.lampO = flat(70, 66, 54); T.rubber = flat(30, 28, 27); T.cream = flat(196, 184, 150, .2);
    T.lGas = enamel('GAS'); T.lWes = enamel('WESEL'); T.lGema = enamel('GEMA'); T.lUdara = enamel('UDARA'); T.lRekam = enamel('REKAM');
    T.lIntip = enamel('JANGAN', 128, 64, '#7c2318', '#e4d9b8'); T.lNo = enamel('L-7', 128, 64);
    T.lPintu = enamel('PINTU LUAR', 256, 64, '#7c2318', '#e4d9b8');
    T.odo = X(128, 64, () => { }); T.echo = X(256, 128, () => { }); T.arrow = X(128, 64, () => { });
    /* meteran udara berkaca berembun + angka tekanan yang tajam */
    T.gauge = X(128, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#3a3326'; dot(g, 64, 64, 62, 62);
      g.fillStyle = '#1f211e'; dot(g, 64, 64, 57, 57);
      g.fillStyle = '#0e110c'; dot(g, 64, 64, 52, 52);
      for (let i = 0; i <= 20; i++) {
        const a = -2.2 + i * .22, big = i % 2 === 0;
        g.save(); g.translate(64, 64); g.rotate(a);
        g.fillStyle = i < 6 ? '#e2553a' : '#a8d68c';
        g.fillRect(big ? -2 : -1, -49, big ? 4 : 2, i % 10 === 0 ? 15 : big ? 10 : 5);
        g.restore();
      }
      g.fillStyle = '#a8d68c'; g.font = 'bold 12px Consolas,monospace'; g.textAlign = 'center';
      g.fillText('50', 64, 34); g.fillStyle = '#e2553a'; g.fillText('0', 34, 96); g.fillStyle = '#a8d68c'; g.fillText('100', 92, 96);
      g.fillStyle = '#6f8760'; g.font = '9px Arial'; g.fillText('BAR', 64, 96);
      /* embun tipis & goresan di kaca meteran */
      stain(g, 46, 44, 34, '200,214,196', .14);
      g.strokeStyle = 'rgba(220,235,212,.16)'; g.lineWidth = 2; g.beginPath(); g.arc(64, 64, 46, -2.5, -1.2); g.stroke();
    });
    T.needle = X(8, 8, g => { g.fillStyle = '#e2f7b4'; g.fillRect(0, 0, 8, 8); });
    T.map = X(128, 128, (g, w, h) => {
      g.fillStyle = '#c8b88c'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#3a2a1c'; g.lineWidth = 3.2; g.beginPath();
      g.moveTo(64, 124); g.lineTo(64, 92); g.lineTo(44, 80); g.lineTo(44, 64); g.lineTo(64, 52); g.lineTo(64, 36); g.lineTo(48, 12);
      g.moveTo(64, 92); g.lineTo(84, 80); g.lineTo(84, 64); g.lineTo(64, 52); g.moveTo(64, 36); g.lineTo(84, 20); g.stroke();
      g.fillStyle = '#9b2415'; for (const [x, y] of [[64, 108], [44, 72], [84, 72], [64, 44], [56, 24]]) dot(g, x, y, 4.6, 4.6);
      stain(g, 30, 96, 28, '92,64,32', .22); speck(g, w, h, 240, .24);
    });
    T.rules = X(128, 128, (g, w, h) => {
      g.fillStyle = '#d3c9a8'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#7c2318'; g.fillRect(10, 10, 108, 10);
      g.fillStyle = '#3a2c20';
      for (let y = 30; y < 118; y += 9) for (let x = 12; x < 110; x += R(8, 20)) g.fillRect(x, y, R(6, 16), 3);
      stain(g, 95, 104, 24, '96,68,36', .24); speck(g, w, h, 180, .2);
    });
    T.glint = X(8, 8, g => { g.fillStyle = '#6c7f57'; g.fillRect(0, 0, 8, 8); });
    /* goresan hitungan mati di dinding dalam baja (1, 2, 3 garis) */
    T.gores = [1, 2, 3].map(n => X(64, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        const x = 18 + i * 14;
        g.strokeStyle = 'rgba(20,16,12,.75)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x + 2, 10); g.lineTo(x - 1, 54); g.stroke();
        g.strokeStyle = 'rgba(218,212,194,.86)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 1, 10); g.lineTo(x - 2, 54); g.stroke();
      }
    }));
    /* foto regu 256x128: orangnya bertambah setiap kali dilihat lagi */
    T.foto = [0, 1, 2].map(k => X(256, 128, (g, w, h) => {
      g.fillStyle = '#b7a983'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#57513f'; g.fillRect(8, 8, 240, 112);
      /* lengkung mulut terowongan Karanglayung di latar belakang */
      g.fillStyle = '#1e1b16'; g.beginPath(); g.arc(128, 52, 34, Math.PI, 0); g.lineTo(162, 62); g.lineTo(94, 62); g.fill();
      const o = (x, y, c, s = 1) => {
        g.fillStyle = '#1d1a15'; dot(g, x, y + 16 * s, 8.8 * s, 12 * s);
        g.fillStyle = c; dot(g, x, y, 5.2 * s, 6.4 * s);
        g.fillStyle = '#12100d'; g.fillRect(x - 5.2 * s, y - 8 * s, 10.4 * s, 4.4 * s);
        if (k) { g.fillRect(x - 3.6, y - 1.2, 2.8, 2.8); g.fillRect(x + 1, y - 1.2, 2.8, 2.8); }
      };
      for (let q = 0; q < 3; q++) for (let i = 0; i < 14; i++) o(26 + i * 15.6 + (q % 2) * 4, 44 + q * 22, k === 2 ? '#d6cbab' : '#a3987c');
      if (k) o(236, 68, '#e6dcc0', 1.15);
      if (k === 2) { o(128, 28, '#efe6cc', 1.5); g.fillStyle = '#0a0705'; dot(g, 128, 32, 2.8, 4.8); }
      stain(g, 40, 100, 52, '60,40,20', .4); speck(g, w, h, 360, .2);
    }));
    /* bekas telapak basah & berjelaga di dinding dalam */
    T.tapak = X(128, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#191411'; dot(g, 64, 84, 18, 22);
      for (let i = 0; i < 4; i++) {
        g.save(); g.translate(48 + i * 10.8, 66); g.rotate((i - 1.5) * .16);
        g.fillRect(-3.6, -52 + Math.abs(i - 1.5) * 8, 7.2, 54); g.restore();
      }
      g.save(); g.translate(82, 80); g.rotate(.9); g.fillRect(-4, -30, 8, 32); g.restore();
      for (let i = 0; i < 1400; i++) g.clearRect(R(0, w) | 0, R(0, h) | 0, 2, 2);
      for (let i = 0; i < 6; i++) { g.fillStyle = '#191411'; g.fillRect(R(48, 82) | 0, 98, 2, R(8, 28)); }
    });
    T.void = X(8, 8, g => { g.fillStyle = '#020202'; g.fillRect(0, 0, 8, 8); });
    T.rail = X(128, 64, (g, w, h) => {
      g.fillStyle = '#050606'; g.fillRect(0, 0, w, h);
      stain(g, 64, 24, 34, '38,44,40', .3);
      g.strokeStyle = '#5d6159'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(26, h); g.lineTo(62, 24); g.moveTo(102, h); g.lineTo(66, 24); g.stroke();
      g.strokeStyle = 'rgba(200,210,192,.35)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(27, h); g.lineTo(62, 24); g.moveTo(101, h); g.lineTo(66, 24); g.stroke();
    });
    const eye = big => X(128, 64, (g, w, h) => {
      g.fillStyle = '#6f5c4c'; g.fillRect(0, 0, w, h); speck(g, w, h, 300, .3);
      for (let i = 0; i < 9; i++) stain(g, R(0, w), R(0, h), 16, '40,16,10', .5);
      g.fillStyle = '#d8d2c0'; dot(g, 64, 32, 46, big ? 30 : 21);
      stain(g, 28, 32, 22, '130,30,20', .5); stain(g, 100, 32, 22, '130,30,20', .5);
      g.strokeStyle = 'rgba(150,30,20,.7)'; g.lineWidth = 1;
      for (let i = 0; i < 18; i++) { const a = R(0, 6.28); g.beginPath(); g.moveTo(64 + Math.cos(a) * 44, 32 + Math.sin(a) * 24); g.lineTo(64 + Math.cos(a) * 20, 32 + Math.sin(a) * 14); g.stroke(); }
      g.fillStyle = '#8b8f86'; dot(g, 64, 32, 15, 15); g.fillStyle = '#050505'; dot(g, 64, 32, big ? 2.6 : 8, big ? 2.6 : 8);
      g.fillStyle = 'rgba(240,234,218,.75)'; dot(g, 70, 26, 2.5, 2);
      g.fillStyle = '#6f5c4c'; g.fillRect(0, 0, w, big ? 1 : 9); g.fillRect(0, h - (big ? 1 : 9), w, 9);
    });
    T.eye = eye(false);
    T.eyeB = X(512, 256, (g, w, h) => {
      g.scale(2, 2); w = 256; h = 128; g.fillStyle = '#3a2218'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#cfc7b2'; dot(g, 128, 64, 108, 62);
      for (let i = 0; i < 26; i++) stain(g, 128 + (i % 2 ? 1 : -1) * R(50, 104), R(14, 114), R(10, 26), '130,28,18', .3);
      g.lineWidth = 1;
      for (let i = 0; i < 46; i++) { let a = R(0, 6.28), k = 1; g.strokeStyle = 'rgba(' + (R(110, 160) | 0) + ',24,16,.75)'; g.beginPath(); g.moveTo(128 + Math.cos(a) * 106, 64 + Math.sin(a) * 60); while (k > R(.42, .7)) { k -= .07; a += R(-.07, .07); g.lineTo(128 + Math.cos(a) * 106 * k, 64 + Math.sin(a) * 60 * k); } g.stroke(); }
      g.fillStyle = '#1c1a16'; dot(g, 128, 64, 35, 35); g.fillStyle = '#7f7a64'; dot(g, 128, 64, 32, 32);
      for (let i = 0; i < 260; i++) { const a = R(0, 6.28), b = R(8, 20), c = b + R(5, 12); g.strokeStyle = ['#a59d7e', '#4d4a3c', '#8f6a3a', '#5e6152'][i % 4]; g.beginPath(); g.moveTo(128 + Math.cos(a) * b, 64 + Math.sin(a) * b); g.lineTo(128 + Math.cos(a) * c, 64 + Math.sin(a) * c); g.stroke(); }
      g.fillStyle = '#030303'; dot(g, 128, 64, 8.5, 8.5); g.fillStyle = '#efe9d6'; dot(g, 140, 50, 4, 3, .5);
      const q = g.createLinearGradient(0, 0, 0, 46); q.addColorStop(0, 'rgba(10,4,2,.95)'); q.addColorStop(1, 'rgba(10,4,2,0)'); g.fillStyle = q; g.fillRect(0, 0, w, 46);
    });
    T.skin = flat(126, 112, 94, .35);
    T.suit = X(64, 64, (g, w, h) => {
      g.fillStyle = '#6a6250'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { g.fillStyle = rgb(0, 0, 0, R(.04, .25)); g.fillRect(R(0, w), 0, R(1, 4), h); }
      for (let i = 0; i < 5; i++) stain(g, R(0, w), R(0, h), 18, '20,14,8', .6);
      g.fillStyle = '#c9bd94'; for (let y = 8; y < 60; y += 13) dot(g, 32, y, 1.7, 1.7);
    });
    T.peci = flat(20, 19, 22, .15);
    T.pFace = X(128, 128, (g, w, h) => {
      g.fillStyle = '#a49a82'; g.fillRect(0, 0, w, h); speck(g, w, h, 500, .22);
      for (let i = 0; i < 10; i++) stain(g, R(34, 94), R(14, 116), R(8, 18), '50,40,28', .4);
      for (const k of [-1, 1]) { stain(g, 64 + k * 12, 50, 14, '8,6,4', 1); g.fillStyle = '#060505'; dot(g, 64 + k * 12, 50, 8, 9.5); }
      g.fillStyle = '#0a0403'; dot(g, 64, 90, 10, 21); stain(g, 64, 90, 19, '0,0,0', .7);
      g.fillStyle = '#b8aa80'; for (let i = 0; i < 6; i++) { g.fillRect(56 + i * 2.8, 71 + Math.abs(i - 2.5) * 1.6, 1.9, 5); g.fillRect(56 + i * 2.8, 105 - Math.abs(i - 2.5) * 1.6, 1.9, 5); }
    });
    /* fajar di Pos Mulut: bukit berkabut, matahari pagi, rel tua berkarat, dan tiang telepon miring */
    T.dawn = X(512, 512, (g, w, h) => {
      g.scale(2, 2); w = 256; h = 256;
      const q = g.createLinearGradient(0, 0, 0, 134); q.addColorStop(0, '#6a7c84'); q.addColorStop(.58, '#a99a7b'); q.addColorStop(1, '#d3ba80'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      stain(g, 92, 118, 66, '255,234,174', .85); g.fillStyle = '#efe3b8'; dot(g, 92, 117, 8.5, 8.5);
      for (const [y, c, a] of [[104, '#8d8a76', 13], [118, '#6c705c', 9], [130, '#4a523e', 6]]) {
        g.fillStyle = c; g.beginPath(); g.moveTo(0, h);
        for (let x = 0; x <= w; x += 2) g.lineTo(x, y + Math.sin(x * .031 + y) * a + Math.sin(x * .11 + y * 2) * a * .3 + R(0, 1.4));
        g.lineTo(w, h); g.fill();
      }
      /* kabut pagi rendah di lembah */
      const mistG = g.createLinearGradient(0, 120, 0, 148); mistG.addColorStop(0, 'rgba(232,226,202,0)'); mistG.addColorStop(.5, 'rgba(232,226,202,.32)'); mistG.addColorStop(1, 'rgba(232,226,202,0)');
      g.fillStyle = mistG; g.fillRect(0, 120, w, 28);
      const f = g.createLinearGradient(0, 134, 0, h); f.addColorStop(0, '#5d6447'); f.addColorStop(1, '#262d1c'); g.fillStyle = f; g.fillRect(0, 138, w, h);
      for (let i = 0; i < 2000; i++) { const y = 138 + Math.pow(Math.random(), 1.4) * 118, k = (y - 130) / 60; g.fillStyle = ['#6f7550', '#4b5536', '#343d25', '#8a8658'][i & 3]; g.fillRect(R(0, w), y, 1, 2 + k * 4); }
      g.strokeStyle = '#3a2f24'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(100, h); g.lineTo(126, 139); g.moveTo(166, h); g.lineTo(130, 139); g.stroke();
      g.fillStyle = '#2b2520'; g.fillRect(166, 112, 34, 30);
      g.beginPath(); g.moveTo(160, 114); g.lineTo(172, 98); g.lineTo(181, 104); g.lineTo(196, 99); g.lineTo(206, 114); g.fill();
      g.fillStyle = '#0d0b09'; g.fillRect(178, 121, 9, 21);
      /* tiang telepon karatan & kabel putus */
      g.fillStyle = '#2b2520'; g.fillRect(214, 74, 2.5, 72); g.fillRect(207, 80, 17, 2);
      g.strokeStyle = '#241e19'; g.lineWidth = .9; g.beginPath(); g.moveTo(210, 82); g.quadraticCurveTo(204, 108, 198, 124); g.stroke();
    });
  }
  return { T, make, X, STAMP, carbon, redraw, stain, rgb, R };
})();
