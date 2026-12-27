'use strict';
const Art = (() => {
  const T = {}, X = Engine.tex, R = (a, b) => a + Math.random() * (b - a), rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
  const speck = (g, w, h, n, a, d = true) => { for (let i = 0; i < n; i++) { g.fillStyle = d ? rgb(0, 0, 0, R(0, a)) : rgb(255, 240, 210, R(0, a)); g.fillRect(R(0, w) | 0, R(0, h) | 0, R(1, 3) | 0, R(1, 3) | 0); } };
  const stain = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const flat = (r, g, b, k = .2) => X(32, 32, (c, w, h) => { c.fillStyle = rgb(r, g, b); c.fillRect(0, 0, w, h); speck(c, w, h, 60, k); speck(c, w, h, 25, k * .6, false); });
  const cloth = (r, gg, b, st) => X(64, 64, (g, w, h) => { g.fillStyle = rgb(r, gg, b); g.fillRect(0, 0, w, h); if (st) for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(i * 8, 0, 3, h); g.fillStyle = 'rgba(255,240,200,.13)'; g.fillRect(0, i * 8, w, 2); } for (let i = 0; i < 20; i++) { g.fillStyle = rgb(0, 0, 0, R(.03, .16)); g.fillRect(R(0, w), 0, R(1, 4), h); } speck(g, w, h, 120, .2); });
  function make() {
    T.road = X(128, 128, (g, w, h) => {
      g.fillStyle = '#585147'; g.fillRect(0, 0, w, h);
      for (const tx of [34, 94]) { g.fillStyle = 'rgba(28,24,18,.26)'; g.fillRect(tx - 10, 0, 20, h); g.fillStyle = 'rgba(135,124,106,.12)'; g.fillRect(tx - 12, 0, 2, h); g.fillRect(tx + 10, 0, 2, h); }
      speck(g, w, h, 1500, .36); speck(g, w, h, 560, .18, false);
      for (let i = 0; i < 8; i++) stain(g, R(0, w), R(0, h), R(9, 24), '18,16,12', .55);
      for (let i = 0; i < 22; i++) { g.fillStyle = rgb(132, 124, 110, R(.2, .45)); g.fillRect(R(0, w) | 0, R(0, h) | 0, R(2, 4) | 0, R(1, 3) | 0); }
    });
    T.grass = X(128, 128, (g, w, h) => {
      g.fillStyle = '#384124'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1650; i++) { g.fillStyle = Math.random() < .52 ? rgb(18, 25, 9, .54) : rgb(90, 102, 50, .42); g.fillRect(R(0, w), R(0, h), 1, R(2, 6)); }
      for (let i = 0; i < 7; i++) stain(g, R(0, w), R(0, h), R(14, 24), '44,34,18', .52);
    });
    T.bam = X(128, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 11; i++) {
        const x = 3 + i * 11.5 + R(-2, 2), c = R(.58, 1.12), t = R(3.5, 6.2);
        g.fillStyle = rgb(94 * c, 106 * c, 46 * c); g.fillRect(x, 0, t, h);
        g.fillStyle = rgb(146 * c, 154 * c, 86 * c, .35); g.fillRect(x + 1, 0, Math.max(1, t * .3), h);
        g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x + t - 2, 0, 2, h);
        for (let y = R(0, 14); y < h; y += R(15, 22)) {
          g.fillStyle = rgb(24, 28, 12); g.fillRect(x - 1, y, t + 2, 2);
          g.fillStyle = rgb(162 * c, 166 * c, 104 * c, .55); g.fillRect(x, y + 2, t, 1);
        }
      }
      speck(g, w, h, 90, .2);
    });
    T.leaf = X(128, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 380; i++) {
        const c = R(.35, 1.05);
        g.fillStyle = rgb(62 * c, 82 * c, 34 * c);
        g.save(); g.translate(R(0, w), R(0, h * .88)); g.rotate(R(.45, 2.5));
        g.beginPath(); g.ellipse(0, 0, R(6, 13), R(1.6, 2.4), 0, 0, 7); g.fill();
        g.restore();
      }
    });
    T.wood = X(64, 64, (g, w, h) => {
      for (let i = 0; i < 5; i++) {
        const s = R(.72, 1.14), x0 = i * 13;
        g.fillStyle = rgb(104 * s, 72 * s, 42 * s); g.fillRect(x0, 0, 13, h);
        for (let k = 0; k < 5; k++) { g.fillStyle = rgb(40, 24, 12, R(.08, .24)); g.fillRect(x0 + R(1, 11), 0, 1, h); }
        g.fillStyle = 'rgba(0,0,0,.58)'; g.fillRect(x0, 0, 1, h);
        g.fillStyle = 'rgba(180,140,95,.14)'; g.fillRect(x0 + 1, 0, 1, h);
        if (Math.random() < .5) { g.fillStyle = 'rgba(26,15,8,.55)'; g.beginPath(); g.ellipse(x0 + 6, R(12, 52), 2.2, 4, 0, 0, 7); g.fill(); }
        g.fillStyle = '#1b140e'; g.fillRect(x0 + 5, 5, 2, 2); g.fillRect(x0 + 6, 56, 2, 2);
      }
      stain(g, 32, 66, 36, '18,12,6', .45); speck(g, w, h, 180, .3);
    });
    T.dark = flat(52, 35, 22, .25);
    T.anyam = X(64, 64, (g, w, h) => {
      g.fillStyle = '#251a0f'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
        const a = (x + y) % 2, s = R(.78, 1.12);
        g.fillStyle = rgb((a ? 152 : 114) * s, (a ? 120 : 86) * s, (a ? 72 : 48) * s);
        g.fillRect(x * 8, y * 8, 7.5, 7.5);
        g.fillStyle = 'rgba(255,235,190,.12)';
        a ? g.fillRect(x * 8, y * 8 + 1, 7, 2) : g.fillRect(x * 8 + 1, y * 8, 2, 7);
        g.fillStyle = 'rgba(0,0,0,.44)';
        a ? g.fillRect(x * 8, y * 8 + 7, 8, 1) : g.fillRect(x * 8 + 7, y * 8, 1, 8);
      }
      speck(g, w, h, 120, .2);
    });
    T.pole = X(64, 16, (g, w, h) => {
      for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#cbc3af' : '#9c281d'; g.fillRect(i * 16, 0, 16, h); }
      g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, h - 3, w, 3);
      speck(g, w, h, 80, .34);
    });
    T.roof = X(64, 64, (g, w, h) => {
      g.fillStyle = '#3e2318'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
        const off = (y & 1) * 4, s = R(.78, 1.15);
        g.fillStyle = rgb(88 * s, 46 * s, 32 * s); g.fillRect((x * 8 + off) % w, y * 8, 7, 7);
        g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect((x * 8 + off) % w, y * 8 + 6, 8, 2);
        g.fillStyle = 'rgba(20,30,12,.18)'; if (Math.random() < .25) g.fillRect(x * 8, y * 8, 6, 4);
      }
      speck(g, w, h, 140, .26);
    });
    T.house = X(64, 64, (g, w, h) => {
      g.fillStyle = '#87816d'; g.fillRect(0, 0, w, h); speck(g, w, h, 260, .26);
      stain(g, 32, 66, 46, '18,16,8', .74); stain(g, 14, 10, 22, '28,26,18', .35);
      g.strokeStyle = 'rgba(32,26,18,.42)'; g.lineWidth = 1; g.beginPath(); g.moveTo(46, 12); g.lineTo(42, 26); g.lineTo(45, 38); g.stroke();
    });
    T.win = X(16, 16, g => {
      const q = g.createRadialGradient(8, 8, 1, 8, 8, 10); q.addColorStop(0, '#ffe3a1'); q.addColorStop(.7, '#f5ae4a'); q.addColorStop(1, '#a95f20');
      g.fillStyle = q; g.fillRect(0, 0, 16, 16);
      g.fillStyle = 'rgba(90,45,16,.3)'; g.fillRect(0, 0, 3, 16); g.fillRect(13, 0, 3, 16);
      g.fillStyle = '#4e2e12'; g.fillRect(7, 0, 2, 16); g.fillRect(0, 7, 16, 2); g.strokeStyle = '#3c220c'; g.strokeRect(.5, .5, 15, 15);
    });
    T.winO = flat(14, 15, 17, .12);
    T.lamp = X(8, 8, g => { g.fillStyle = '#fff3cf'; g.fillRect(0, 0, 8, 8); g.fillStyle = '#ffd98a'; g.fillRect(0, 6, 8, 2); });
    T.metal = flat(86, 90, 84, .24); T.lampO = flat(58, 56, 46); T.stone = flat(110, 110, 100, .38); T.black = flat(10, 9, 9, .1); T.rambut = flat(60, 44, 34, .3); T.strap = flat(176, 52, 40, .1);
    T.mug = X(32, 32, (g, w, h) => {
      g.fillStyle = '#2d5c3b'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 42; i++) { g.fillStyle = Math.random() < .55 ? '#d8dec9' : '#183823'; g.fillRect(R(0, w) | 0, R(3, h - 2) | 0, R(2, 6) | 0, R(1, 3) | 0); }
      g.fillStyle = '#1b1e1c'; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 2, w, 2);
    });
    T.jadwal = X(64, 64, (g, w, h) => {
      g.fillStyle = '#242c24'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#5c4024'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
      g.fillStyle = '#d8d4be'; g.fillRect(10, 8, 44, 3);
      for (let y = 17; y < 56; y += 7) { g.fillStyle = 'rgba(220,216,195,.7)'; g.fillRect(9, y, R(26, 44), 2); }
      g.fillStyle = '#a83326'; g.fillRect(8, 45, 48, 2);
      speck(g, w, h, 80, .2);
    });
    T.shadow = X(32, 32, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#080706'; g.beginPath(); g.ellipse(16, 18, 9, 14, 0, 0, 7); g.fill(); g.beginPath(); g.arc(16, 5, 5, 0, 7); g.fill(); });
    T.bookT = X(32, 32, (g, w, h) => { g.fillStyle = '#c9bd98'; g.fillRect(0, 0, w, h); g.fillStyle = '#3b2c1c'; for (let y = 4; y < 30; y += 4) { g.fillRect(3, y, 11, 1); g.fillRect(18, y, 11, 1); } g.fillStyle = '#6b5a3c'; g.fillRect(15, 0, 2, 32); g.fillStyle = '#8e1510'; g.fillRect(4, 12, 9, 1); });
    T.sky = X(512, 128, (g, w, h) => {
      const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#04070c'); q.addColorStop(.58, '#0c151e'); q.addColorStop(.86, '#152029'); q.addColorStop(1, '#1c2831');
      g.fillStyle = q; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 110; i++) { g.fillStyle = rgb(200, 215, 228, R(.12, .85)); g.fillRect(R(0, w) | 0, R(0, 86) | 0, 1, 1); }
      /* awan tipis malam */
      for (let i = 0; i < 14; i++) stain(g, R(0, w), R(30, 96), R(24, 54), '16,24,32', .42);
      stain(g, 90, 46, 52, '135,160,180', .34); stain(g, 90, 46, 20, '200,210,200', .28);
      g.fillStyle = '#d3d7c8'; g.beginPath(); g.arc(90, 46, 6.8, 0, 7); g.fill();
      g.fillStyle = 'rgba(90,96,86,.35)'; g.beginPath(); g.arc(88, 45, 2.2, 0, 7); g.fill();
      g.fillStyle = '#060a0d';
      for (let x = 0; x < w; x += 2) { const t = 13 + 9 * Math.sin(x * .049) + 6 * Math.sin(x * .147) + R(0, 5); g.fillRect(x, h - t, 2, t); }
    });
    T.sarung = cloth(86, 44, 40, true); T.pants = cloth(46, 48, 58);
    T.jarik = X(64, 64, (g, w, h) => { g.fillStyle = '#55361d'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#b08f55' : '#21150d'; g.beginPath(); g.ellipse(x * 8 + 4, y * 8 + 4, 3.3, 1.6, .8, 0, 7); g.fill(); } });
    T.straw = cloth(160, 132, 78, true);
    T.radio = X(64, 32, (g, w, h) => { g.fillStyle = '#5a4630'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a130d'; g.fillRect(4, 5, 30, 22); g.fillStyle = '#7a684c'; for (let y = 7; y < 26; y += 3) g.fillRect(5, y, 28, 1); g.fillStyle = '#b9a66a'; g.fillRect(38, 6, 22, 7); g.fillStyle = '#7e1d14'; g.fillRect(47, 6, 1, 7); g.fillStyle = '#c8b99a'; for (const x of [43, 55]) { g.beginPath(); g.arc(x, 21, 4, 0, 7); g.fill(); } });
    // makhluk kebun bambu
    T.mSkin = X(64, 64, (g, w, h) => { g.fillStyle = '#4a463c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 34; i++) { g.fillStyle = rgb(0, 0, 0, R(.1, .4)); g.fillRect(R(0, w), 0, R(1, 4), h); } speck(g, w, h, 300, .35); });
    const mf = open => X(128, 128, (g, w, h) => {
      g.fillStyle = '#7d7564'; g.fillRect(0, 0, w, h); speck(g, w, h, 700, .3); for (let i = 0; i < 16; i++) stain(g, R(30, 98), R(8, 122), R(8, 22), '24,14,8', .5); stain(g, 64, 20, 30, '0,0,0', .5); stain(g, 40, 66, 14, '0,0,0', .55); stain(g, 88, 66, 14, '0,0,0', .55);
      g.strokeStyle = 'rgba(30,10,12,.6)'; g.lineWidth = 1; for (let i = 0; i < 16; i++) { let x = R(38, 90), y = R(12, 40); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += R(-6, 6); y += R(3, 10); g.lineTo(x, y); } g.stroke(); }
      for (const k of [-1, 1]) {
        const x = 64 + k * 14; stain(g, x, 48, 17, '0,0,0', 1);
        if (open) { g.fillStyle = '#050202'; g.beginPath(); g.ellipse(x, 48, 9.5, 8, k * .25, 0, 7); g.fill(); g.fillStyle = '#e9e2c8'; g.beginPath(); g.arc(x, 49, 4.6, 0, 7); g.fill(); g.fillStyle = '#5a0c08'; g.beginPath(); g.arc(x, 49, 2.4, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(x, 49, 1.3, 0, 7); g.fill(); }
        g.strokeStyle = '#1a0c08'; g.lineWidth = 2; if (!open) { g.beginPath(); g.moveTo(x - 9, 49 - k); g.lineTo(x + 9, 49 + k); g.stroke(); }
        g.lineWidth = 1.3; for (let i = 0; i < 6; i++) { const a = x - 8 + i * 3.2; g.beginPath(); g.moveTo(a, 41); g.lineTo(a + R(-1, 1), open ? 45 : 56); if (open) { g.moveTo(a, 58); g.lineTo(a + R(-2, 2), 54); } g.stroke(); }
        g.fillStyle = 'rgba(70,8,6,.75)'; g.fillRect(x - 2, 57, 1.5, R(8, 22)); g.fillRect(x + 3, 56, 1.2, R(6, 26));
      }
      g.fillStyle = '#060101'; g.beginPath(); g.moveTo(30, 62); g.quadraticCurveTo(64, 92, 98, 62); g.quadraticCurveTo(92, 112, 64, 114); g.quadraticCurveTo(36, 112, 30, 62); g.fill(); stain(g, 64, 98, 16, '70,6,4', .7);
      g.fillStyle = '#b9aa78'; for (let i = 0; i < 17; i++) { const x = 33 + i * 3.7, c = 1 - Math.pow((x + 1 - 64) / 34, 2), t = R(.75, 1.25); g.beginPath(); g.moveTo(x, 63 + c * 13); g.lineTo(x + 2.9, 63 + c * 13); g.lineTo(x + 1.5, 67 + c * 13 + c * 11 * t); g.fill(); g.beginPath(); g.moveTo(x, 65 + c * 48); g.lineTo(x + 2.9, 65 + c * 48); g.lineTo(x + 1.5, 63 + c * 48 - c * 10 * t); g.fill(); }
    });
    T.mFace = mf(false); T.mFaceO = mf(true);
    T.hair = X(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = Math.random() < .5 ? '#0a0908' : '#1b1713'; g.fillRect(R(0, w), 0, R(1, 3), R(26, 64)); } });
    T.laron = X(16, 16, g => {
      g.clearRect(0, 0, 16, 16);
      g.fillStyle = '#efe2b6'; g.beginPath(); g.ellipse(5, 8, 4.2, 2.2, -.35, 0, 7); g.ellipse(11, 8, 4.2, 2.2, .35, 0, 7); g.fill();
      g.fillStyle = '#6c4d2e'; g.fillRect(7, 5, 2, 6);
    });
  }
  return { T, make, X, cloth, flat, stain, speck, rgb, R };
})();
