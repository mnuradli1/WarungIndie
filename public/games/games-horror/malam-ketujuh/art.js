'use strict';
/* Semua tekstur digambar dengan kode. */
const Art = (() => {
  const T = {}, X = Engine.tex, R = (a, b) => a + Math.random() * (b - a);
  const rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
  function speck(g, w, h, n, a, dark = true) { for (let i = 0; i < n; i++) { g.fillStyle = dark ? rgb(0, 0, 0, R(0, a)) : rgb(255, 240, 210, R(0, a)); g.fillRect(R(0, w) | 0, R(0, h) | 0, R(1, 3) | 0, R(1, 3) | 0); } }
  function stain(g, x, y, r, c, a) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  function planks(g, w, h, n, c, vert) {
    for (let i = 0; i < n; i++) {
      const s = R(0.8, 1.15), p = i * (vert ? w : h) / n, q = (vert ? w : h) / n; g.fillStyle = rgb(c[0] * s, c[1] * s, c[2] * s);
      vert ? g.fillRect(p, 0, q, h) : g.fillRect(0, p, w, q); g.fillStyle = 'rgba(0,0,0,.5)'; vert ? g.fillRect(p, 0, 1, h) : g.fillRect(0, p, w, 1);
      for (let k = 0; k < 7; k++) { g.fillStyle = rgb(0, 0, 0, R(.05, .2)); vert ? g.fillRect(p + R(1, q), 0, 1, h) : g.fillRect(0, p + R(1, q), w, 1); }
    }
  }
  const cloth = (r, gg, b) => X(64, 64, (g, w, h) => { g.fillStyle = rgb(r, gg, b); g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.fillStyle = rgb(0, 0, 0, R(.04, .22)); g.fillRect(R(0, w), 0, R(1, 4), h); } speck(g, w, h, 160, .22); });
  const flat = (r, g, b, k = .18) => X(32, 32, (c, w, h) => { c.fillStyle = rgb(r, g, b); c.fillRect(0, 0, w, h); speck(c, w, h, 60, k); speck(c, w, h, 25, k * .6, false); });
  const wood = (c, n = 4, v = true) => X(64, 64, (g, w, h) => { planks(g, w, h, n, c, v); speck(g, w, h, 80, .25); });

  function wall(g, w, h, faces) {
    g.fillStyle = '#a39c7e'; g.fillRect(0, 0, w, h); speck(g, w, h, 500, .09); speck(g, w, h, 200, .1, false);
    for (let i = 0; i < 7; i++) stain(g, R(0, w), R(0, h * .5), R(12, 34), '62,44,20', R(.12, .34));
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(50,34,16,.13)'; g.fillRect(R(0, w), 0, R(1, 4), R(20, 80)); }
    if (faces) for (let k = 0; k < 3; k++) { const x = 20 + k * 42, y = 26 + (k % 2) * 16; stain(g, x, y, 19, '40,24,8', .6); g.fillStyle = 'rgba(22,12,4,.9)'; g.beginPath(); g.ellipse(x - 6, y - 3, 3.4, 4.6, 0, 0, 7); g.ellipse(x + 6, y - 3, 3.4, 4.6, 0, 0, 7); g.ellipse(x, y + 9, 4, 7.5, 0, 0, 7); g.fill(); }
    const y0 = h * .64 | 0; g.save(); g.translate(0, y0); planks(g, w, h - y0, 9, [58, 84, 70], true); g.restore();
    g.fillStyle = '#2e4338'; g.fillRect(0, y0 - 3, w, 5); g.fillStyle = 'rgba(255,255,220,.13)'; g.fillRect(0, y0 - 3, w, 1);
    g.fillStyle = '#231a12'; g.fillRect(0, h - 5, w, 5); stain(g, w / 2, h, 60, '10,8,2', .5);
  }
  /* wajah: dipakai foto dan Tamu */
  function face(g, x, y, s, o) {
    const sk = o.skin || [178, 138, 104]; g.fillStyle = rgb(...sk); g.beginPath(); g.ellipse(x, y, s * .62, s * .8, 0, 0, 7); g.fill();
    stain(g, x + s * .3, y + s * .1, s * .7, '30,14,4', .35);
    if (o.hair !== 'none') { g.fillStyle = o.hcol || '#1b1410'; g.beginPath(); g.ellipse(x, y - s * .45, s * .68, s * .48, 0, Math.PI, 0); g.fill(); if (o.hair === 'long') { g.fillRect(x - s * .7, y - s * .5, s * .22, s * 1.3); g.fillRect(x + s * .48, y - s * .5, s * .22, s * 1.3); } }
    for (const k of [-1, 1]) {
      const ex = x + k * s * .25, ey = y - s * .05;
      if (o.stare) { g.fillStyle = '#e9e2cd'; g.beginPath(); g.ellipse(ex, ey, s * .19, s * .19, 0, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(ex, ey, s * .085, 0, 7); g.fill(); }
      else { g.fillStyle = '#e2d6bb'; g.fillRect(ex - s * .11, ey - s * .035, s * .22, s * .08); g.fillStyle = '#160d08'; g.fillRect(ex + s * (o.look || .03) - s * .04, ey - s * .045, s * .08, s * .1); }
      g.fillStyle = 'rgba(20,10,4,.75)'; g.fillRect(ex - s * .13, ey - s * .19, s * .26, s * .05);
    }
    g.fillStyle = 'rgba(50,20,8,.45)'; g.fillRect(x - s * .04, y, s * .09, s * .22);
    g.fillStyle = o.stare ? '#1a0504' : '#6d342a'; g.fillRect(x - s * .18, y + s * .38, s * .36, o.stare ? s * .16 : s * .06);
  }
  function photo(i, mode) {
    return X(64, 64, (g, w, h) => {
      g.fillStyle = '#3a2412'; g.fillRect(0, 0, w, h); g.fillStyle = '#6b4a26'; g.fillRect(2, 2, w - 4, h - 4); g.fillStyle = '#1c120a'; g.fillRect(6, 6, w - 12, h - 12);
      g.fillStyle = ['#7d705a', '#6b6a58', '#80684e', '#6f6455', '#756a50'][i]; g.fillRect(8, 8, w - 16, h - 16); stain(g, 32, 60, 34, '20,12,6', .6);
      if (mode === 'empty') { stain(g, 32, 34, 18, '30,24,16', .5); return; }
      const st = mode === 'stare', P = [[[32, 30, 17, 'short']], [[21, 32, 12, 'short'], [43, 33, 12, 'long']], [[32, 30, 16, 'long']], [[18, 27, 10, 'short'], [44, 27, 10, 'long'], [31, 43, 9, 'short']], [[32, 31, 17, 'none']]][i];
      g.save(); g.beginPath(); g.rect(8, 8, 48, 48); g.clip();
      P.forEach((p, k) => { g.fillStyle = ['#2d3440', '#4b2a22', '#3d3a26'][k]; g.beginPath(); g.ellipse(p[0], p[1] + p[2] * 1.65, p[2] * 1.15, p[2], 0, 0, 7); g.fill(); face(g, p[0], p[1], p[2], { hair: p[3], stare: st, look: -.05, skin: [168 - k * 12, 132 - k * 8, 100] }); });
      g.restore(); g.fillStyle = 'rgba(120,90,40,.18)'; g.fillRect(8, 8, 48, 48);
    });
  }
  function painting(near) {
    return X(128, 64, (g, w, h) => {
      g.fillStyle = '#5b3d1e'; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(5, 5, w - 10, h - 10); g.clip();
      const s = g.createLinearGradient(0, 5, 0, 36); s.addColorStop(0, '#54788a'); s.addColorStop(1, '#d6b27a'); g.fillStyle = s; g.fillRect(5, 5, w, h);
      g.fillStyle = '#3f5a62'; g.beginPath(); g.moveTo(10, 38); g.lineTo(40, 12); g.lineTo(64, 38); g.lineTo(90, 10); g.lineTo(122, 38); g.fill(); g.fillStyle = '#e8c65c'; g.beginPath(); g.arc(65, 25, 5, 0, 7); g.fill();
      g.fillStyle = '#5c7a35'; g.fillRect(0, 36, w, 30); g.fillStyle = '#87955d'; g.beginPath(); g.moveTo(62, 36); g.lineTo(67, 36); g.lineTo(84, 64); g.lineTo(46, 64); g.fill();
      for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(20,40,10,.4)'; g.fillRect(0, 38 + i * 3, w, 1); }
      if (near) { g.fillStyle = '#0a0706'; g.beginPath(); g.ellipse(66, 60, 13, 24, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(66, 32, 7, 9, 0, 0, 7); g.fill(); g.fillStyle = '#e8dfc8'; g.fillRect(62, 30, 2, 2); g.fillRect(68, 30, 2, 2); }
      else { g.fillStyle = '#120c0a'; g.fillRect(64, 35, 2, 5); }
      g.restore();
    });
  }
  function calendar(t) {
    return X(64, 64, (g, w, h) => { g.fillStyle = '#d3c8a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#8e2a1e'; g.fillRect(0, 0, w, 13); g.fillStyle = '#e8dcc0'; g.font = 'bold 9px serif'; g.textAlign = 'center'; g.fillText('MALAM KE', 32, 10); g.fillStyle = t === 40 ? '#8e1510' : '#241a12'; g.font = 'bold 40px serif'; g.fillText(t, 32, 49); speck(g, w, h, 80, .2); });
  }
  function clock(g, w, h) { g.clearRect(0, 0, w, h); g.fillStyle = '#4b2d16'; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill(); g.fillStyle = '#cfc4a2'; g.beginPath(); g.arc(32, 32, 25, 0, 7); g.fill(); g.fillStyle = '#1c130c'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillRect(31 + Math.sin(a) * 21, 31 - Math.cos(a) * 21, 3, 3); } }
  function windowT(fig) {
    return X(64, 64, (g, w, h) => {
      g.fillStyle = '#0c1720'; g.fillRect(0, 0, w, h); stain(g, 44, 14, 26, '70,100,120', .5); g.fillStyle = '#04080a'; for (let i = 0; i < 9; i++) g.fillRect(R(0, 64), R(18, 40), R(2, 6), 64);
      if (fig) { g.fillStyle = '#020303'; g.beginPath(); g.ellipse(32, 70, 19, 34, 0, 0, 7); g.fill(); face(g, 32, 27, 15, { skin: [150, 146, 132], hair: 'long', stare: true, hcol: '#040303' }); }
      g.fillStyle = '#4a3420'; for (const p of [0, 30, 60]) { g.fillRect(p, 0, 4, h); g.fillRect(0, p, w, 4); }
    });
  }
  function door(o = {}) {
    return X(64, 128, (g, w, h) => {
      planks(g, w, h, 5, o.red ? [104, 24, 16] : o.kitchen ? [78, 92, 84] : [92, 58, 32], true);
      for (const [y, q] of [[10, 44], [66, 50]]) { g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.strokeRect(9, y, 46, q); g.strokeStyle = 'rgba(255,220,170,.13)'; g.strokeRect(11, y + 2, 42, q - 4); }
      g.fillStyle = '#b89a52'; g.fillRect(o.flip ? 4 : 55, 62, 5, 9); stain(g, 32, 126, 40, '0,0,0', .55); speck(g, w, h, 200, .25);
    });
  }
  function make() {
    T.wall = X(128, 128, (g, w, h) => wall(g, w, h)); T.wallF = X(128, 128, (g, w, h) => wall(g, w, h, true));
    T.floor = X(64, 64, (g, w, h) => { // tegel kunci
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
        const x = a * 32, y = b * 32, d = (a + b) % 2; g.fillStyle = d ? '#8a7d5e' : '#7c3a2a'; g.fillRect(x, y, 32, 32); g.fillStyle = d ? '#5d2a20' : '#a39470'; g.beginPath(); g.moveTo(x + 16, y + 3); g.lineTo(x + 29, y + 16); g.lineTo(x + 16, y + 29); g.lineTo(x + 3, y + 16); g.fill();
        g.fillStyle = d ? '#b3a67f' : '#38443c'; g.beginPath(); g.arc(x + 16, y + 16, 5.5, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.55)'; g.strokeRect(x + .5, y + .5, 31, 31);
      } speck(g, w, h, 260, .25);
    });
    T.ceil = X(64, 64, (g, w, h) => { planks(g, w, h, 4, [98, 88, 66], false); stain(g, 40, 20, 26, '40,26,8', .5); speck(g, w, h, 120, .2); });
    T.wood = wood([96, 60, 32]); T.dark = wood([58, 36, 22]); T.black = flat(9, 8, 8, .1); T.void = X(8, 8, (g) => { g.fillStyle = '#020202'; g.fillRect(0, 0, 8, 8); });
    T.sheet = cloth(150, 138, 118); T.red = cloth(112, 34, 28); T.batik = X(64, 64, (g, w, h) => { g.fillStyle = '#4a2c17'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#b08a4e' : '#1d120c'; g.beginPath(); g.ellipse(x * 8 + 4, y * 8 + 4, 3.4, 1.7, .8, 0, 7); g.fill(); } speck(g, w, h, 100, .2); });
    T.shroud = cloth(205, 200, 182); T.lamp = X(8, 8, g => { g.fillStyle = '#fff0c4'; g.fillRect(0, 0, 8, 8); }); T.lampR = X(8, 8, g => { g.fillStyle = '#ff2a18'; g.fillRect(0, 0, 8, 8); }); T.lampOff = flat(70, 68, 60);
    T.sand1 = flat(38, 60, 98); T.sand2 = flat(126, 84, 44); T.sand3 = flat(132, 40, 48); T.sandW = flat(40, 38, 34); T.wet = X(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#10100c'; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(32 + R(-16, 16), 32 + R(-14, 14), R(5, 13), R(4, 10), 0, 0, 7); g.fill(); } });
    T.photo = [0, 1, 2, 3, 4].map(i => photo(i)); T.photoS = [0, 1, 2, 3, 4].map(i => photo(i, 'stare')); T.photoE = photo(0, 'empty');
    T.nenek = X(64, 64, (g, w, h) => { g.fillStyle = '#17100a'; g.fillRect(0, 0, w, h); g.fillStyle = '#7b715c'; g.fillRect(6, 6, 52, 52); g.fillStyle = '#d8d0bb'; g.beginPath(); g.ellipse(32, 38, 19, 24, 0, 0, 7); g.fill(); face(g, 32, 33, 15, { hair: 'none', skin: [172, 138, 110] }); });
    T.paint = painting(false); T.paintN = painting(true); T.cal = [1, 2, 3, 4, 5, 6, 7].map(calendar); T.cal40 = calendar(40);
    T.clock = X(64, 64, clock); T.hand = flat(20, 12, 8, .05); T.win = windowT(false); T.winF = windowT(true);
    T.doorF = door(); T.doorK = door({ kitchen: true }); T.doorR = door({ red: true }); T.doorX = door({ flip: true });
    T.mirror = X(64, 64, (g, w, h) => { g.fillStyle = '#5a3c1c'; g.fillRect(0, 0, w, h); const q = g.createLinearGradient(6, 6, 58, 58); q.addColorStop(0, '#39464a'); q.addColorStop(.5, '#687a7c'); q.addColorStop(1, '#20292c'); g.fillStyle = q; g.fillRect(6, 6, 52, 52); for (let i = 0; i < 12; i++) stain(g, R(6, 58), R(6, 58), R(4, 12), '10,10,8', .5); });
    T.paper = X(64, 64, (g, w, h) => { g.fillStyle = '#c9b88e'; g.fillRect(0, 0, w, h); g.fillStyle = '#33231a'; for (let y = 10; y < 56; y += 6) for (let x = 7; x < 54; x += R(3, 8)) g.fillRect(x, y + R(-1, 1), R(2, 5), 2); stain(g, 50, 12, 22, '90,60,20', .5); });
    T.hair = X(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 46; i++) { g.fillStyle = Math.random() < .5 ? '#0a0807' : '#1d1612'; g.fillRect(R(0, w), 0, R(1, 3), R(26, 64)); } });
    T.feet = X(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#15110b'; for (const [x, y] of [[20, 18], [43, 46]]) { g.beginPath(); g.ellipse(x, y, 5, 10, 0, 0, 7); g.fill(); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x - 6 + i * 3, y - 12, 1.7, 0, 7); g.fill(); } } });
    T.handp = X(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#1b120b'; for (const [x, y] of [[18, 24], [45, 40]]) { g.beginPath(); g.ellipse(x, y, 6, 7, 0, 0, 7); g.fill(); for (let i = 0; i < 5; i++) { g.save(); g.translate(x, y); g.rotate(-.7 + i * .35); g.fillRect(-1, -19, 3, 15); g.restore(); } g.fillRect(x, y, 2, 24); } });
    T.eyes = X(64, 64, (g, w, h) => { g.fillStyle = '#020101'; g.fillRect(0, 0, w, h); g.fillStyle = '#cfc7ab'; for (const x of [22, 42]) { g.beginPath(); g.ellipse(x, 30, 6, 4.5, 0, 0, 7); g.fill(); } g.fillStyle = '#000'; for (const x of [22, 42]) { g.beginPath(); g.arc(x, 30, 2, 0, 7); g.fill(); } });
    T.flower = flat(196, 186, 160); T.wilt = flat(26, 20, 16); T.leaf = flat(48, 72, 36); T.vase = flat(66, 88, 104);
    T.fridge = flat(142, 148, 138);
    T.tCloth = X(128, 128, (g, w, h) => { g.fillStyle = '#6f6857'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = rgb(0, 0, 0, R(.03, .14)); g.fillRect(R(0, w), R(-40, 80), R(1, 9), R(30, 110)); } for (let y = 0; y < h; y += 3) { g.fillStyle = rgb(0, 0, 0, R(0, .12)); g.fillRect(0, y, w, 1); } for (let i = 0; i < 16; i++) stain(g, R(0, w), R(h * .25, h), R(12, 34), '14,9,5', .7); stain(g, 64, 134, 80, '6,4,2', .95); speck(g, w, h, 400, .3); });
    T.tSkin = flat(116, 108, 90, .3);
    const jenazah = buka => X(128, 128, (g, w, h) => {
      g.fillStyle = '#8d8877'; g.fillRect(0, 0, w, h); speck(g, w, h, 700, .28); for (let i = 0; i < 16; i++) stain(g, R(36, 92), R(18, 118), R(5, 16), '44,38,28', .38);
      stain(g, 64, 22, 26, '20,16,12', .55); stain(g, 64, 124, 34, '16,12,8', .8); for (const k of [-1, 1]) { stain(g, 64 + k * 21, 84, 15, '14,10,8', .85); stain(g, 64 + k * 27, 60, 14, '20,14,10', .7); }
      for (const k of [-1, 1]) { const x = 64 + k * 12; stain(g, x, 56, buka ? 15 : 12, '4,2,2', 1); if (buka) { stain(g, x, 56, 12, '0,0,0', 1); g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, 56, 7, 8, k * .25, 0, 7); g.fill(); g.fillStyle = '#b9b8a4'; g.beginPath(); g.arc(x - k * 1.5, 57, 1.5, 0, 7); g.fill(); } else { g.strokeStyle = '#080504'; g.lineWidth = 2; g.beginPath(); g.arc(x, 52, 8, .5, 2.6); g.stroke(); } }
      g.strokeStyle = 'rgba(18,12,8,.5)'; g.lineWidth = 1; for (let i = 0; i < 18; i++) { const x = R(42, 86), y = R(24, 100); g.beginPath(); g.moveTo(x, y); g.lineTo(x + R(-5, 5), y + R(4, 14)); g.stroke(); }
      g.fillStyle = '#d6d2c2'; for (const x of [60, 68]) { g.beginPath(); g.arc(x, 75, 2.6, 0, 7); g.fill(); } stain(g, 64, 80, 8, '10,6,4', .6);
      if (buka) { stain(g, 64, 98, 19, '0,0,0', 1); g.fillStyle = '#020000'; g.beginPath(); g.ellipse(64, 98, 9, 15, 0, 0, 7); g.fill(); g.fillStyle = '#7d745c'; for (const [x, y, q] of [[58, 85, 5], [63, 84, 3], [69, 85, 6], [60, 108, 4], [67, 109, 5]]) g.fillRect(x, y, 2, q); } else { g.fillStyle = '#0b0605'; g.fillRect(53, 93, 22, 2); stain(g, 64, 95, 11, '8,4,3', .6); }
    }); T.jenazah = jenazah(false); T.jenazahB = jenazah(true);
    T.tFace = X(128, 128, (g, w, h) => {
      g.fillStyle = '#8f8670'; g.fillRect(0, 0, w, h); speck(g, w, h, 500, .25); for (let i = 0; i < 12; i++) stain(g, R(34, 94), R(20, 110), R(6, 18), '34,24,14', .4);
      for (const k of [-1, 1]) { stain(g, 64 + k * 12, 56, 15, '0,0,0', 1); g.fillStyle = '#000'; g.beginPath(); g.ellipse(64 + k * 12, 56, 7.5, 9.5, k * .2, 0, 7); g.fill(); g.fillStyle = '#e6dfc4'; g.beginPath(); g.arc(64 + k * 11, 57, 1.9, 0, 7); g.fill(); }
      stain(g, 64, 92, 18, '0,0,0', 1); g.fillStyle = '#050101'; g.beginPath(); g.ellipse(64, 92, 9.5, 17, 0, 0, 7); g.fill(); g.fillStyle = '#a79a74'; for (let i = 0; i < 6; i++) { g.fillRect(56.5 + i * 2.7, 77 + Math.abs(i - 2.5), 1.8, 5); g.fillRect(57 + i * 2.6, 101 - Math.abs(i - 2.5), 1.8, 5); }
      g.strokeStyle = 'rgba(20,10,4,.6)'; for (let i = 0; i < 14; i++) { g.beginPath(); const x = R(44, 84); g.moveTo(x, R(30, 70)); g.lineTo(x + R(-6, 6), R(70, 120)); g.stroke(); }
    });
  }
  return { T, make, X };
})();
