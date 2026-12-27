'use strict';
/* Semua tekstur digambar dengan kode. */
const Art = (() => {
  const T = {}, X = Engine.tex, R = (a, b) => a + Math.random() * (b - a), rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
  const speck = (g, w, h, n, a, d = true) => { for (let i = 0; i < n; i++) { g.fillStyle = d ? rgb(0, 0, 0, R(0, a)) : rgb(255, 240, 210, R(0, a)); g.fillRect(R(0, w) | 0, R(0, h) | 0, R(1, 3) | 0, R(1, 3) | 0); } };
  const stain = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const flat = (r, g, b, k = .2) => X(32, 32, (c, w, h) => { c.fillStyle = rgb(r, g, b); c.fillRect(0, 0, w, h); speck(c, w, h, 60, k); speck(c, w, h, 25, k * .6, false); });
  const cloth = (r, gg, b, st) => X(64, 64, (g, w, h) => { g.fillStyle = rgb(r, gg, b); g.fillRect(0, 0, w, h); if (st) for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(i * 8, 0, 3, h); g.fillStyle = 'rgba(255,240,200,.13)'; g.fillRect(0, i * 8, w, 2); } for (let i = 0; i < 20; i++) { g.fillStyle = rgb(0, 0, 0, R(.03, .18)); g.fillRect(R(0, w), 0, R(1, 4), h); } speck(g, w, h, 120, .25); });
  const planks = (g, w, h, n, c) => {
    for (let i = 0; i < n; i++) {
      const s = R(.72, 1.15), q = w / n;
      g.fillStyle = rgb(c[0] * s, c[1] * s, c[2] * s); g.fillRect(i * q, 0, q + 1, h);
      for (let k = 0; k < 5; k++) { g.fillStyle = rgb(0, 0, 0, R(.06, .18)); g.fillRect(i * q + R(1, q - 2), 0, 1, h); }
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(i * q, 0, 1.4, h);
    }
    speck(g, w, h, 160, .3);
  };
  const dot = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
  const chalk = (g, t, x, y, s, c = '#d9dccb') => { g.fillStyle = c; g.font = `bold ${s}px "Segoe Print","Comic Sans MS",cursive`; g.textAlign = 'center'; g.fillText(t, x, y); };

  function make() {
    /* jalan tanah kampung dengan alur roda, kerikil, dan tepian lembap */
    T.road = X(128, 128, (g, w, h) => {
      g.fillStyle = '#635a4b'; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(34,29,21,.28)'; g.fillRect(22, 0, 18, h); g.fillRect(88, 0, 18, h);
      g.fillStyle = 'rgba(26,34,18,.32)'; g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h);
      speck(g, w, h, 1450, .35); speck(g, w, h, 520, .18, false);
      for (let i = 0; i < 8; i++) stain(g, R(0, w), R(0, h), R(9, 22), '20,18,14', .48);
      for (let i = 0; i < 36; i++) { g.fillStyle = rgb(146, 136, 118, R(.25, .5)); g.fillRect(R(14, w - 14), R(0, h), R(1, 3), R(1, 2)); }
    });
    T.grass = X(128, 128, (g, w, h) => {
      g.fillStyle = '#384229'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1550; i++) { g.fillStyle = Math.random() < .5 ? rgb(18, 25, 10, .52) : rgb(92, 104, 58, .42); g.fillRect(R(0, w), R(0, h), 1, R(2, 5)); }
      for (let i = 0; i < 6; i++) stain(g, R(0, w), R(0, h), 20, '46,36,20', .48);
    });
    T.mud = X(128, 128, (g, w, h) => {
      g.fillStyle = '#2d3230'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 900, .4);
      for (let i = 0; i < 14; i++) stain(g, R(0, w), R(0, h), R(8, 26), '86,104,112', .34);
    });
    T.rice = X(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 76; i++) { const c = R(.5, 1.12); g.strokeStyle = rgb(128 * c, 122 * c, 58 * c); g.lineWidth = 1.6; const x = R(0, w); g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x, h * .5, x + R(-9, 9), R(2, 30)); g.stroke(); } });
    T.bam = X(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 11; i++) { const x = 3 + i * 11.5 + R(-2, 2), c = R(.6, 1.1), t = R(3, 6); g.fillStyle = rgb(92 * c, 100 * c, 48 * c); g.fillRect(x, 0, t, h); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + t - 2, 0, 2, h); g.fillStyle = rgb(30, 34, 14); for (let y = R(0, 14); y < h; y += R(15, 22)) g.fillRect(x - 1, y, t + 2, 2); } });
    T.fence = X(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const c = R(.6, 1); g.fillStyle = rgb(112 * c, 96 * c, 62 * c); g.fillRect(i * 11 + 2, R(2, 14), 5, h); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(i * 11 + 6, R(2, 14), 1, h); } g.fillStyle = '#5c4d32'; g.fillRect(0, 20, w, 4); g.fillRect(0, 46, w, 4); });
    const leaf = (c0, n) => X(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < n; i++) { const c = R(.4, 1); g.fillStyle = rgb(c0[0] * c, c0[1] * c, c0[2] * c); g.save(); g.translate(R(8, w - 8), R(6, h * .88)); g.rotate(R(.5, 2.4)); dot(g, 0, 0, R(6, 12), 2.6); g.restore(); } });
    T.leaf = leaf([66, 84, 40], 340); T.canopy = leaf([46, 58, 36], 640);
    T.banana = X(64, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#4b6132'; dot(g, 32, 60, 25, 62); g.fillStyle = '#7b8850'; g.fillRect(30, 0, 4, 128); for (let y = 6; y < 126; y += 7) { g.fillStyle = 'rgba(10,18,6,.42)'; g.fillRect(4, y, 56, 1.5); if (Math.random() < .5) g.clearRect(Math.random() < .5 ? 0 : 42, y, 22, 3); } });
    T.bark = X(64, 128, (g, w, h) => {
      g.fillStyle = '#4a3f32'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 65; i++) { g.fillStyle = Math.random() < .62 ? rgb(0, 0, 0, R(.12, .5)) : rgb(152, 134, 102, R(.06, .24)); g.fillRect(R(0, w), R(-30, h), R(1, 4), R(20, 90)); }
      for (let i = 0; i < 5; i++) stain(g, R(0, w), R(30, h), R(8, 16), '46,66,34', .38);
    });
    T.roots = X(64, 128, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 18; i++) { g.fillStyle = Math.random() < .5 ? '#3a3024' : '#5a4b37'; g.fillRect(R(0, w), 0, R(1, 3), R(50, 128)); } });
    T.wood = X(64, 64, (g, w, h) => planks(g, w, h, 5, [104, 78, 50])); T.dark = X(64, 64, (g, w, h) => planks(g, w, h, 4, [58, 42, 30])); T.black = flat(9, 8, 8, .1);
    T.anyam = X(64, 64, (g, w, h) => {
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
        const a = (x + y) % 2, s = R(.78, 1.12);
        g.fillStyle = rgb((a ? 148 : 110) * s, (a ? 122 : 88) * s, (a ? 78 : 54) * s);
        g.fillRect(x * 8, y * 8, 8, 8);
        g.fillStyle = 'rgba(0,0,0,.4)';
        a ? g.fillRect(x * 8, y * 8 + 7, 8, 1.2) : g.fillRect(x * 8 + 7, y * 8, 1.2, 8);
        g.fillStyle = 'rgba(255,235,190,.09)';
        a ? g.fillRect(x * 8, y * 8 + 1, 8, 1) : g.fillRect(x * 8 + 1, y * 8, 1, 8);
      }
      stain(g, 32, 64, 34, '22,20,12', .55);
    });
    /* tembok kapur kampung dengan retakan rambut dan lumut lembap di bagian bawah */
    T.wall = X(128, 128, (g, w, h) => {
      g.fillStyle = '#928c77'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 720, .2);
      for (let i = 0; i < 9; i++) stain(g, R(0, w), R(0, h), R(10, 34), '50,42,26', .42);
      g.strokeStyle = 'rgba(34,28,22,.35)'; g.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        let x = R(18, w - 18), y = R(12, 76); g.beginPath(); g.moveTo(x, y);
        for (let k = 0; k < 5; k++) { x += R(-8, 8); y += R(6, 14); g.lineTo(x, y); }
        g.stroke();
      }
      stain(g, 64, 130, 84, '24,28,16', .82);
      g.fillStyle = '#4c594e'; g.fillRect(0, 96, w, 32);
      for (let i = 0; i < 4; i++) stain(g, R(10, w - 10), 96, R(10, 18), '40,56,34', .45);
      speck(g, w, h, 220, .26);
    });
    T.floor = X(64, 64, (g, w, h) => {
      g.fillStyle = '#6d5f4c'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 300, .25);
      g.fillStyle = 'rgba(0,0,0,.48)'; for (const p of [0, 32]) { g.fillRect(p, 0, 1, h); g.fillRect(0, p, w, 1); }
      g.fillStyle = 'rgba(255,240,210,.08)'; for (const p of [1, 33]) { g.fillRect(p, 0, 1, h); g.fillRect(0, p, w, 1); }
    });
    /* atap genteng tanah liat dengan lengkungan berlumut */
    T.roof = X(64, 64, (g, w, h) => {
      g.fillStyle = '#4c3220'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
        const s = R(.75, 1.15);
        g.fillStyle = rgb(82 * s, 50 * s, 32 * s); g.fillRect(x * 8 + 1, y * 8 + 1, 6, 6);
        g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x * 8, y * 8 + 7, 8, 1); g.fillRect(x * 8, y * 8, 1, 8);
      }
      for (let i = 0; i < 4; i++) stain(g, R(0, w), R(0, h), R(8, 16), '26,38,20', .42);
    });
    const win = lit => X(64, 64, (g, w, h) => {
      g.fillStyle = '#4a3522'; g.fillRect(0, 0, w, h);
      g.fillStyle = lit ? '#e2a64c' : '#0a0e10'; g.fillRect(6, 6, 52, 52);
      if (lit) {
        stain(g, 32, 40, 32, '255,214,130', .65);
        g.fillStyle = '#0a0705'; dot(g, 32, 30, 7, 9); dot(g, 32, 62, 14, 24);
      } else {
        /* pantulan dingin kaca malam */
        g.fillStyle = 'rgba(130,156,154,.12)';
        g.beginPath(); g.moveTo(8, 52); g.lineTo(24, 8); g.lineTo(32, 8); g.lineTo(16, 52); g.fill();
      }
      g.fillStyle = '#3c2b1c'; g.fillRect(30, 0, 4, h); g.fillRect(0, 30, w, 4);
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2; g.strokeRect(5, 5, 54, 54);
    });
    T.win = win(false); T.winL = win(true);
    T.door = X(64, 128, (g, w, h) => {
      planks(g, w, h, 5, [82, 58, 38]);
      g.strokeStyle = 'rgba(0,0,0,.62)'; g.lineWidth = 2; g.strokeRect(9, 10, 46, 46); g.strokeRect(9, 66, 46, 50);
      g.fillStyle = '#2d241c'; g.fillRect(2, 20, 6, 12); g.fillRect(2, 92, 6, 12);
      g.fillStyle = '#9b8650'; g.fillRect(52, 59, 5, 10);
    });
    T.stone = X(64, 64, (g, w, h) => {
      g.fillStyle = '#6c6f66'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 420, .35); speck(g, w, h, 140, .18, false);
      for (let i = 0; i < 6; i++) stain(g, R(0, w), R(0, h), R(8, 18), '44,58,36', .38);
      g.strokeStyle = 'rgba(20,22,18,.35)'; g.beginPath(); g.moveTo(10, 14); g.lineTo(26, 28); g.lineTo(42, 24); g.stroke();
    });
    T.straw = X(64, 64, (g, w, h) => { g.fillStyle = '#8a7340'; g.fillRect(0, 0, w, h); for (let i = 0; i < 190; i++) { g.strokeStyle = Math.random() < .5 ? rgb(196, 168, 100, R(.3, .8)) : rgb(40, 28, 10, R(.3, .8)); const x = R(0, w); g.beginPath(); g.moveTo(x, R(-10, h)); g.lineTo(x + R(-6, 6), R(0, h + 10)); g.stroke(); } });
    T.strawEnd = X(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 46; i++) { g.strokeStyle = rgb(R(100, 176), R(80, 142), R(36, 74)); g.lineWidth = 1.6; const x = R(16, 48); g.beginPath(); g.moveTo(x, 0); g.lineTo(32 + (x - 32) * R(1, 2), R(28, 64)); g.stroke(); } });
    T.lamp = X(8, 8, g => { g.fillStyle = '#ffd98a'; g.fillRect(0, 0, 8, 8); }); T.metal = flat(84, 88, 84);
    T.glow = X(32, 32, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fff0b8'; dot(g, 16, 19, 4, 8); g.fillStyle = '#ff9c3a'; g.fillRect(15, 24, 2, 5); });
    /* kain putih kusam pengikat batang beringin */
    T.kain = X(64, 64, (g, w, h) => {
      g.fillStyle = '#c8c3ae'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 6) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, y, w, 2); }
      for (let i = 0; i < 6; i++) stain(g, R(0, w), R(0, h), R(8, 18), '54,48,34', .38);
      speck(g, w, h, 140, .2);
    });
    /* langit: awan robek, bulan sabit, lalu siluet bukit dan nyiur di kaki langit */
    const kaki = (g, w, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h - 9 - 5 * Math.sin(x / w * 12.566) - 4 * Math.sin(x / w * 43.98 + 1) - R(0, 3)); g.lineTo(w, h); g.fill(); g.strokeStyle = c; for (let i = 0; i < 26; i++) { const x = R(10, w - 10), t = h - R(24, 42), b = R(-5, 5); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + b, h - 14, x + b, t); g.stroke(); g.lineWidth = 1.2; for (let k = 0; k < 8; k++) { const a = k * .785 + R(-.2, .2), l = R(6, 11); g.beginPath(); g.moveTo(x + b, t); g.quadraticCurveTo(x + b + Math.cos(a) * l * .6, t + Math.sin(a) * l * .4 - 3, x + b + Math.cos(a) * l, t + Math.sin(a) * l * .5 + 3); g.stroke(); } } };
    T.sky = X(1024, 256, (g, w, h) => {
      const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#03060a'); q.addColorStop(.55, '#0a1316'); q.addColorStop(.85, '#1a2826'); q.addColorStop(1, '#263430'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 170; i++) { g.fillStyle = rgb(200, 215, 210, R(.1, .6)); g.fillRect(R(0, w) | 0, R(0, 150) | 0, 1, 1); } stain(g, 600, 130, 120, '150,170,160', .4); stain(g, 600, 130, 34, '200,210,190', .35); g.fillStyle = '#d6dac2'; g.beginPath(); g.arc(600, 130, 11, .55, 4.1); g.quadraticCurveTo(598, 134, 600 + 11 * Math.cos(.55), 130 + 11 * Math.sin(.55)); g.fill();
      for (let i = 0; i < 70; i++) { const x = R(0, w), y = R(40, 225), l = R(30, 110), d = Math.abs(x - 600) + Math.abs(y - 130), c = d < 160 ? '96,112,106' : Math.random() < .6 ? '4,8,10' : '36,52,52'; for (const o of [-w, 0, w]) { g.save(); g.translate(x + o, y); g.scale(1, .16); stain(g, 0, 0, l, c, .5); g.restore(); } } kaki(g, w, h, '#060a0a');
    });
    T.fajar = X(1024, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#1d2430'); q.addColorStop(.6, '#5b4a4a'); q.addColorStop(1, '#8a6a58'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) stain(g, R(0, w), R(100, 220), R(40, 92), '150,112,92', .3); kaki(g, w, h, '#2b2226'); });
    /* bayangan kaki: lingkaran bertitik */
    T.shade = X(32, 32, (g, w, h) => { g.clearRect(0, 0, w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - 15.5, y - 15.5) / 15.5; if (d < .5 || (d < .78 && (x + y) % 2) || (d < 1 && x % 2 && y % 2)) { g.fillStyle = '#050706'; g.fillRect(x, y, 1, 1); } } });
    // Jerami
    T.jShirt = cloth(74, 62, 56, true); T.jSar = cloth(66, 40, 38, true); T.caping = X(64, 64, (g, w, h) => { g.fillStyle = '#7d6638'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 5) { g.fillStyle = rgb(0, 0, 0, R(.2, .5)); g.fillRect(0, y, w, 1.5); } speck(g, w, h, 200, .35); });
    const sack = big => X(128, 128, (g, w, h) => {
      g.fillStyle = '#a3936e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 128; i += 3) { g.fillStyle = rgb(0, 0, 0, R(.04, .16)); g.fillRect(0, i, w, 1); g.fillRect(i, 0, 1, h); } for (let i = 0; i < 9; i++) stain(g, R(30, 98), R(10, 118), R(8, 22), '40,26,12', .5);
      for (const k of [-1, 1]) { stain(g, 64 + k * 13, 52, 13, '10,4,2', .9); g.fillStyle = '#050303'; dot(g, 64 + k * 13, 52, big ? 9 : 6.5, big ? 11 : 6.5); if (big) { g.fillStyle = '#e9e0c2'; dot(g, 64 + k * 12, 53, 2.2, 2.2); } }
      g.strokeStyle = '#1a0c08'; g.lineWidth = 3; g.beginPath(); g.moveTo(38, 78); g.quadraticCurveTo(64, big ? 118 : 98, 90, 78); if (big) { g.quadraticCurveTo(64, 82, 38, 78); g.fillStyle = '#0a0202'; g.fill(); } g.stroke(); g.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = 41 + i * 5.8, c = 1 - Math.pow((x - 64) / 26, 2), y = 78 + c * (big ? 20 : 10); g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + R(-1, 1), y + 6); g.stroke(); }
      if (big) { g.fillStyle = '#c9b06a'; for (let i = 0; i < 16; i++) g.fillRect(R(46, 82), R(84, 96), 1.5, R(6, 22)); }
    }); T.jFace = sack(false); T.jFaceD = sack(true);
    // Emak
    T.kebaya = X(128, 128, (g, w, h) => { g.fillStyle = '#80857a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = rgb(0, 0, 0, R(.03, .16)); g.fillRect(R(0, w), R(-40, 80), R(1, 9), R(30, 110)); } for (let y = 6; y < 60; y += 12) for (let x = 6; x < w; x += 12) { g.fillStyle = 'rgba(210,214,196,.25)'; dot(g, x + (y % 24 ? 6 : 0), y, 2.6, 2.6); } stain(g, 64, 134, 74, '20,14,8', .95); speck(g, w, h, 400, .3); });
    T.jarik = X(64, 64, (g, w, h) => { g.fillStyle = '#3d2a1b'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#8a7148' : '#160d08'; dot(g, x * 8 + 4, y * 8 + 4, 3.3, 1.6, .8); } stain(g, 32, 66, 40, '4,3,2', .8); });
    T.skin = flat(128, 124, 108, .35); T.hair = X(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = Math.random() < .5 ? '#0a0908' : '#1f1a16'; g.fillRect(R(0, w), 0, R(1, 4), R(34, 64)); } });
    T.eFace = X(128, 128, (g, w, h) => {
      g.fillStyle = '#a7a18c'; g.fillRect(0, 0, w, h); speck(g, w, h, 500, .25); for (let i = 0; i < 12; i++) stain(g, R(34, 94), R(20, 110), R(6, 18), '40,34,28', .45);
      for (const k of [-1, 1]) { stain(g, 64 + k * 13, 48, 15, '18,8,6', 1); g.fillStyle = '#d9d4c4'; dot(g, 64 + k * 13, 48, 8.5, 7.5); g.fillStyle = '#000'; dot(g, 64 + k * 13, 48, 1.7, 1.7); g.fillStyle = 'rgba(8,8,8,.75)'; g.fillRect(64 + k * 13 - 3, 56, 2.5, R(24, 50)); g.fillRect(64 + k * 13 + 2, 56, 1.8, R(16, 40)); }
      stain(g, 64, 92, 20, '0,0,0', 1); g.fillStyle = '#080202'; dot(g, 64, 94, 15, 20); g.fillStyle = '#b9ad86'; for (let i = 0; i < 8; i++) { const c = Math.abs(i - 3.5); g.fillRect(52 + i * 3, 76 + c * 1.6, 2.2, 5); g.fillRect(52 + i * 3, 108 - c * 1.6, 2.2, 5); }
    });
    T.kSkin = flat(122, 104, 84, .3); T.kid = [[112, 42, 36], [58, 74, 96], [124, 112, 66], [52, 86, 62], [104, 66, 92], [140, 132, 116], [80, 60, 44]].map(c => cloth(...c)); T.kMe = cloth(168, 164, 150, true);
    T.kFace = X(64, 64, (g, w, h) => { g.fillStyle = '#85735c'; g.fillRect(0, 0, w, h); speck(g, w, h, 200, .25); for (const k of [-1, 1]) { stain(g, 32 + k * 7, 27, 7, '10,6,4', .9); } stain(g, 32, 42, 6, '20,8,6', .8); });
    T.kFaceD = X(64, 64, (g, w, h) => { g.fillStyle = '#8d8472'; g.fillRect(0, 0, w, h); speck(g, w, h, 260, .3); for (const k of [-1, 1]) { stain(g, 32 + k * 7, 26, 9, '10,4,2', 1); g.fillStyle = '#020101'; dot(g, 32 + k * 7, 26, 4.2, 5.2); g.fillStyle = '#e6dcc0'; dot(g, 32 + k * 7, 27, .9, .9); g.fillStyle = 'rgba(12,6,4,.8)'; g.fillRect(32 + k * 7 - 1, 30, 1.6, R(8, 16)); } g.fillStyle = '#0a0202'; g.beginPath(); g.moveTo(20, 36); g.quadraticCurveTo(32, 62, 44, 36); g.quadraticCurveTo(32, 45, 20, 36); g.fill(); g.fillStyle = '#cbbf98'; for (let i = 0; i < 6; i++) g.fillRect(23 + i * 3.2, 39 + (i > 0 && i < 5 ? 2 : 0), 1.8, 3); });
    T.pucat = X(32, 32, (g, w, h) => { g.fillStyle = '#7c7768'; g.fillRect(0, 0, w, h); speck(g, w, h, 90, .35); for (let i = 0; i < 5; i++) stain(g, R(0, w), R(0, h), R(4, 9), '34,22,24', .5); });
    // benda
    T.marble = X(32, 32, (g, w, h) => { g.fillStyle = '#5aa79c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8d27a'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(16, 26, 32, 8); g.stroke(); });
    T.doll = cloth(170, 96, 88); T.kite = X(64, 64, (g, w, h) => { g.fillStyle = '#c8452f'; g.fillRect(0, 0, w, h); g.fillStyle = '#e6dcb8'; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 0); g.lineTo(0, 64); g.fill(); g.fillStyle = '#231a14'; dot(g, 24, 24, 5, 5); dot(g, 40, 40, 5, 5); });
    T.glass = X(32, 32, (g, w, h) => { const q = g.createLinearGradient(0, 0, 32, 32); q.addColorStop(0, '#93a7aa'); q.addColorStop(.5, '#dfe8e4'); q.addColorStop(1, '#5c6f74'); g.fillStyle = q; g.fillRect(0, 0, w, h); }); T.brass = flat(196, 158, 74, .2); T.reed = flat(176, 150, 84, .2); T.sandal = flat(74, 118, 158, .15); T.red = flat(150, 40, 32, .2); T.white = cloth(206, 202, 186); T.cap = cloth(150, 36, 30);
    T.sign = X(128, 64, (g, w, h) => {
      planks(g, w, h, 4, [94, 72, 48]);
      g.strokeStyle = 'rgba(30,22,14,.6)'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6);
      stain(g, 22, 54, 24, '24,30,18', .42);
      chalk(g, 'KAMPUNG', 64, 27, 19, '#e4e5d2'); chalk(g, 'WARINGIN SEPI', 64, 49, 13.5, '#d5d8c0');
    });
    T.papan = X(128, 64, (g, w, h) => {
      planks(g, w, h, 3, [86, 66, 44]);
      g.strokeStyle = 'rgba(24,18,12,.55)'; g.lineWidth = 2; g.strokeRect(2, 2, w - 4, h - 4);
      chalk(g, '↑ SEKOLAH', 64, 18, 11, '#e6e4cf');
      chalk(g, '← KUBURAN  SUMUR', 64, 37, 10, '#d8d4be');
      chalk(g, 'SAWAH  WARUNG →', 64, 54, 10, '#d8d4be');
    });
    T.warungSign = X(128, 48, (g, w, h) => {
      planks(g, w, h, 3, [76, 56, 38]);
      stain(g, 92, 24, 28, '26,20,12', .55);
      chalk(g, 'WARUNG', 64, 31, 20, '#e3d5b2');
    });
    T.sekSign = X(128, 48, (g, w, h) => {
      g.fillStyle = '#c4c1ac'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 240, .24); stain(g, 18, 42, 24, '56,52,36', .45);
      g.strokeStyle = '#38464c'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6);
      chalk(g, 'SDN WARINGIN', 64, 30, 14, '#242c2e');
    });
    T.board = X(128, 64, (g, w, h) => { g.fillStyle = '#24312a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6b4f30'; g.lineWidth = 4; g.strokeRect(0, 0, w, h); for (let i = 0; i < 8; i++) stain(g, R(0, w), R(0, h), 24, '180,190,170', .12); chalk(g, 'Udin  Sari  Wawan  Tini', 64, 20, 9); chalk(g, 'Joko  Ratna  Dede', 64, 34, 9); chalk(g, 'yang jaga: ______', 64, 52, 10, '#e2b8a0'); });
    T.tally = X(64, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.fillStyle = '#e0dcc4';
      for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) {
        if (r * 9 + i > 30) break;
        g.fillRect(5 + i * 6 + R(-1, 1), 5 + r * 15, 1.9, 10);
        if (i % 5 === 4) { g.save(); g.translate(5 + i * 6 - 12, 10 + r * 15); g.rotate(-.35); g.fillRect(-14, 0, 28, 1.9); g.restore(); }
      }
      stain(g, 48, 52, 10, '118,46,38', .32);
    });
    T.paper = X(32, 32, (g, w, h) => { g.fillStyle = '#c9bd98'; g.fillRect(0, 0, w, h); g.fillStyle = '#3b2c1c'; for (let y = 5; y < 28; y += 4) g.fillRect(4, y, R(14, 24), 1.4); });
    /* kehidupan malam kampung: kunang-kunang, ngengat pelita, dan kabut tipis rendah */
    T.kunang = X(16, 16, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#9ec458'; dot(g, 8, 8, 4.2, 4.2);
      g.fillStyle = '#eef8a8'; dot(g, 8, 8, 2.3, 2.3);
    });
    T.ngengat = X(16, 16, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#d4b888'; dot(g, 4.5, 7, 3.6, 2.6, -.35); dot(g, 11.5, 7, 3.6, 2.6, .35);
      g.fillStyle = '#9f8256'; dot(g, 5.2, 10.2, 2.2, 1.8, .3); dot(g, 10.8, 10.2, 2.2, 1.8, -.3);
      g.fillStyle = '#2d2116'; g.fillRect(7, 4, 2, 8);
    });
    T.kabutWisp = X(64, 32, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const dx = (x - w * .5) / (w * .48), dy = (y - h * .54) / (h * .44);
        const d = 1 - (dx * dx + dy * dy * 1.25);
        const rip = .85 + .15 * Math.sin(x * .22 + y * .35);
        const den = d * rip * .58;
        if (den > (b4[(y & 3) * 4 + (x & 3)] + .5) / 16) {
          g.fillStyle = d > .48 ? '#7b928e' : '#586d6a';
          g.fillRect(x, y, 1, 1);
        }
      }
    });
  }
  return { T, make, X };
})();
