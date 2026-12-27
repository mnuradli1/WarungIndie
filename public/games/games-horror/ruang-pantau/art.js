'use strict';
/* Semua tekstur digambar dengan kode (dimensi selalu pangkat dua). Tidak ada berkas gambar luar. */
const Art = (() => {
  const T = {}, X = Engine.tex, R = (a, b) => a + Math.random() * (b - a);
  const rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
  function speck(g, w, h, n, a, dark = true) { for (let i = 0; i < n; i++) { g.fillStyle = dark ? rgb(0, 0, 0, R(0, a)) : rgb(255, 250, 230, R(0, a)); g.fillRect(R(0, w) | 0, R(0, h) | 0, R(1, 3) | 0, R(1, 3) | 0); } }
  function stain(g, x, y, r, c, a) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  const drip = (g, w, h, n, c, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${c},${R(a * .3, a)})`; g.fillRect(R(0, w), R(0, h * .3), R(1, 3), R(h * .15, h * .7)); } };
  const flat = (r, g, b, k = .18) => X(32, 32, (c, w, h) => { c.fillStyle = rgb(r, g, b); c.fillRect(0, 0, w, h); speck(c, w, h, 60, k); speck(c, w, h, 25, k * .6, false); });
  const cloth = (r, gg, b, n = 26) => X(64, 64, (g, w, h) => { g.fillStyle = rgb(r, gg, b); g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = rgb(0, 0, 0, R(.04, .2)); g.fillRect(R(0, w), 0, R(1, 4), h); } speck(g, w, h, 160, .2); });
  const metal = (r, gg, b) => X(64, 64, (g, w, h) => { g.fillStyle = rgb(r, gg, b); g.fillRect(0, 0, w, h); for (let i = 0; i < 44; i++) { g.fillStyle = Math.random() < .5 ? rgb(0, 0, 0, R(.02, .1)) : rgb(255, 255, 255, R(.02, .08)); g.fillRect(0, R(0, h), w, 1); } stain(g, R(10, 54), 60, 24, '70,36,12', .4); speck(g, w, h, 64, .3); });
  function plaster(g, w, h, up, low, line, stripe) {
    g.fillStyle = up; g.fillRect(0, 0, w, h);
    /* tekstur plester tua + noda rembes dari plafon */
    speck(g, w, h, 560, .07); speck(g, w, h, 180, .08, false);
    for (let i = 0; i < 6; i++) stain(g, R(0, w), R(0, h * .38), R(14, 34), '58,48,26', R(.1, .28));
    drip(g, w, h, 8, '52,42,22', .22);
    /* retak rambut halus pada cat */
    g.strokeStyle = 'rgba(42,36,24,.22)'; g.lineWidth = 1;
    for (let i = 0; i < 3; i++) { let cx = R(12, w - 12), cy = R(8, h * .45); g.beginPath(); g.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += R(-7, 7); cy += R(4, 11); g.lineTo(cx, cy); } g.stroke(); }
    const y = h * .55 | 0;
    if (stripe) { g.fillStyle = stripe; g.fillRect(0, y - 9, w, 4); }
    g.fillStyle = low; g.fillRect(0, y, w, h - y);
    /* ubin dinding bawah dengan nat aus */
    g.fillStyle = 'rgba(0,0,0,.24)'; for (let x = 0; x < w; x += 16) g.fillRect(x, y, 1, h); for (let k = y; k < h; k += 14) g.fillRect(0, k, w, 1);
    g.fillStyle = 'rgba(255,255,240,.08)'; for (let x = 1; x < w; x += 16) g.fillRect(x, y, 1, h);
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(20,18,12,.16)'; g.fillRect((R(0, 8) | 0) * 16, y + (R(0, 4) | 0) * 14, 16, 14); }
    /* lis pembatas dan plin lantai */
    g.fillStyle = line; g.fillRect(0, y - 3, w, 4);
    g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(0, h - 6, w, 6);
    stain(g, w / 2, h + 10, 72, '14,10,4', .58);
  }
  const text = (g, t, x, y, f, c, al = 'center') => { g.font = f; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y); };
  const sign = (t, bg, fg, w = 128, h = 32, s = 17) => X(w, h, g => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.strokeRect(2, 2, w - 4, h - 4);
    text(g, t, w / 2, h / 2 + 1, `bold ${s}px "Trebuchet MS",sans-serif`, fg);
    speck(g, w, h, 85, .24);
  });
  const plate = (code, t, bg, fg, warn = false) => X(128, 32, g => {
    g.fillStyle = bg; g.fillRect(0, 0, 128, 32);
    g.strokeStyle = 'rgba(18,22,20,.65)'; g.lineWidth = 2; g.strokeRect(1, 1, 126, 30);
    if (warn) {
      g.fillStyle = 'rgba(128,40,20,.26)';
      for (let x = -16; x < 140; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 7, 0); g.lineTo(x - 2, 7); g.lineTo(x - 9, 7); g.fill(); }
    }
    /* paku keling sudut */
    g.fillStyle = '#333834'; for (const [rx, ry] of [[5, 5], [123, 5], [5, 27], [123, 27]]) { g.beginPath(); g.arc(rx, ry, 2, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(20,24,22,.18)'; g.fillRect(10, 5, 22, 22);
    text(g, code, 21, 17, 'bold 11px Consolas,monospace', fg);
    text(g, t, 78, 17, `bold ${t.length > 10 ? 12 : 14}px "Trebuchet MS",sans-serif`, fg);
    speck(g, 128, 32, 70, .2);
  });
  function gauze(g, w, h, c = '#a9a28c') { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 15; i++) { const y = R(-10, h), s = R(-.16, .16); g.save(); g.translate(w / 2, y); g.rotate(s); g.fillStyle = rgb(0, 0, 0, R(.1, .3)); g.fillRect(-w, 0, w * 2, R(1, 2.4)); g.fillStyle = rgb(255, 250, 225, R(.04, .16)); g.fillRect(-w, 2, w * 2, R(3, 7)); g.restore(); } speck(g, w, h, 260, .22); }
  /* wajah pasien: perban basah, lubang mata merembes, mulut terbuka terlalu lebar */
  const patient = open => X(128, 128, (g, w, h) => {
    gauze(g, w, h);
    for (const k of [-1, 1]) {
      stain(g, 64 + k * 13, 54, 17, '30,8,2', .95); stain(g, 64 + k * 13, 66, 13, '44,14,4', .6);
      g.fillStyle = '#080201'; g.beginPath(); g.ellipse(64 + k * 12.5, 53, open ? 6.5 : 4.6, open ? 8 : 3.4, k * .25, 0, 7); g.fill();
      if (open) { g.fillStyle = '#d9d2b8'; g.beginPath(); g.arc(64 + k * 11.5, 54, 1.7, 0, 7); g.fill(); }
    }
    const my = open ? 91 : 88, mh = open ? 19 : 7;
    stain(g, 64, my, mh + 13, '34,8,3', .95); g.fillStyle = '#050101'; g.beginPath(); g.ellipse(64, my, open ? 11 : 9, mh, 0, 0, 7); g.fill();
    g.fillStyle = '#b3a57e';
    for (let i = 0; i < 6; i++) { const x = 56 + i * 2.9; g.fillRect(x, my - mh + 1.5 + Math.abs(i - 2.5) * .9, 1.9, open ? 5.5 : 3); g.fillRect(x + .3, my + mh - (open ? 6.5 : 4) - Math.abs(i - 2.5) * .8, 1.9, open ? 5.5 : 3); }
    g.strokeStyle = 'rgba(30,10,4,.55)'; for (let i = 0; i < 11; i++) { const x = R(46, 82); g.beginPath(); g.moveTo(x, R(56, 90)); g.lineTo(x + R(-4, 4), R(96, 126)); g.stroke(); }
  });
  const face = o => X(128, 128, (g, w, h) => {
    g.fillStyle = o.skin; g.fillRect(0, 0, w, h); speck(g, w, h, 420, .16); stain(g, 64, 116, 34, '20,10,6', .5);
    for (let i = 0; i < 8; i++) stain(g, R(40, 90), R(20, 110), R(6, 16), o.blot || '40,26,16', .3);
    for (const k of [-1, 1]) {
      stain(g, 64 + k * 12, 55, 12, '10,6,6', o.dead ? .95 : .55);
      if (o.dead) { g.fillStyle = '#0a0606'; g.beginPath(); g.ellipse(64 + k * 12, 55, 6.4, 7.4, 0, 0, 7); g.fill(); g.fillStyle = '#efe9d6'; g.beginPath(); g.arc(64 + k * 12, 55, o.pin || 2.4, 0, 7); g.fill(); g.fillStyle = '#000'; g.fillRect(63.4 + k * 12, 54.4, 1.2, 1.2); }
      else { g.fillStyle = '#d8cfba'; g.fillRect(64 + k * 12 - 5, 53, 10, 4); g.fillStyle = '#120c08'; g.fillRect(64 + k * 12 - 2, 52.6, 4, 5); }
      g.fillStyle = 'rgba(16,9,5,.8)'; g.fillRect(64 + k * 12 - 7, 45, 14, 2.4);
    }
    g.fillStyle = 'rgba(20,10,6,.35)'; g.fillRect(62, 58, 4, 14);
    if (o.smile) {
      stain(g, 64, 88, 24, '16,2,2', .9); g.fillStyle = '#080101'; g.beginPath(); g.moveTo(40, 80); g.quadraticCurveTo(64, 112, 88, 80); g.quadraticCurveTo(64, 92, 40, 80); g.fill();
      g.fillStyle = '#c9bfa0'; for (let i = 0; i < 13; i++) { const u = (i - 6) / 6; g.fillRect(63 + u * 20, 88 + (1 - u * u) * 5, 2, 4); }
    } else { g.fillStyle = o.gape ? '#070202' : '#5a2c24'; g.beginPath(); g.ellipse(64, 86, 8, o.gape ? 13 : 2, 0, 0, 7); g.fill(); }
  });
  const door = (o = {}) => X(64, 128, (g, w, h) => {
    g.fillStyle = o.c || '#7f8f84'; g.fillRect(0, 0, w, h); speck(g, w, h, 260, .16); drip(g, w, h, 8, '40,30,14', .25);
    g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
    g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1; g.strokeRect(7, 58, 50, 40);
    g.fillStyle = '#8d8d84'; g.fillRect(4, 104, 56, 18); g.fillStyle = '#3c403c'; for (const rx of [7, 32, 57]) { g.fillRect(rx, 106, 2, 2); g.fillRect(rx, 118, 2, 2); } speck(g, 60, 128, 60, .25);
    if (o.win !== false) {
      g.fillStyle = '#0a0e0e'; g.beginPath(); g.arc(32, 34, 12, 0, 7); g.fill();
      g.strokeStyle = '#4a4e48'; g.lineWidth = 3; g.stroke();
      /* kawat pengaman halus di kaca intip */
      g.save(); g.beginPath(); g.arc(32, 34, 11, 0, 7); g.clip();
      g.strokeStyle = 'rgba(130,145,140,.22)'; g.lineWidth = 1;
      for (let i = -12; i <= 12; i += 5) { g.beginPath(); g.moveTo(20, 34 + i); g.lineTo(44, 34 + i); g.moveTo(32 + i, 22); g.lineTo(32 + i, 46); g.stroke(); }
      stain(g, 28, 29, 8, '110,130,130', .35);
      if (o.face) g.drawImage(T.patO.canvas, 36, 20, 56, 90, 20, 20, 24, 32);
      g.restore();
    }
    g.fillStyle = '#484c46'; g.fillRect(51, 63, 7, 16); g.fillStyle = '#c9c4ae'; g.fillRect(52, 66, 6, 9);
  });
  const drawClock = (broken = false) => X(64, 64, g => {
    g.clearRect(0, 0, 64, 64);
    g.fillStyle = '#22282a'; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill();
    g.strokeStyle = '#5c6460'; g.lineWidth = 1.5; g.beginPath(); g.arc(32, 32, 29, 0, 7); g.stroke();
    g.fillStyle = broken ? '#b2ae96' : '#c6c8b8'; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill();
    g.fillStyle = '#151816';
    for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI, big = i % 3 === 0; g.fillRect(31 + Math.sin(a) * 21 - (big ? .5 : 0), 31 - Math.cos(a) * 21 - (big ? .5 : 0), big ? 4 : 2.5, big ? 4 : 2.5); }
    g.save(); g.translate(32, 32);
    /* normal: ~02:18, rusak: tepat 04:30 */
    g.rotate(broken ? 2.36 : 1.15); g.fillRect(-1.5, -13, 3, 15);
    g.restore(); g.save(); g.translate(32, 32);
    g.rotate(broken ? Math.PI : 1.88); g.fillRect(-1, -20, 2, 22);
    g.restore();
    g.strokeStyle = '#8b241c'; g.lineWidth = 1; g.beginPath(); g.moveTo(32, 32); g.lineTo(broken ? 32 : 44, broken ? 51 : 22); g.stroke();
    g.fillStyle = '#181816'; g.beginPath(); g.arc(32, 32, 2.5, 0, 7); g.fill();
    if (broken) {
      stain(g, 36, 38, 16, '45,16,10', .42);
      g.strokeStyle = 'rgba(18,16,14,.75)'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(14, 16); g.lineTo(31, 30); g.lineTo(49, 20); g.moveTo(31, 30); g.lineTo(38, 52); g.moveTo(31, 30); g.lineTo(18, 46); g.stroke();
    } else {
      g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; g.beginPath(); g.arc(32, 32, 21, -2.5, -1.3); g.stroke();
    }
  });

  function make() {
    T.wall = X(128, 128, (g, w, h) => plaster(g, w, h, '#a9ad99', '#6d8a7c', '#3f5a50', 'rgba(60,90,78,.32)'));
    T.wallB = X(128, 128, (g, w, h) => plaster(g, w, h, '#b0a992', '#8a9aa0', '#4d5f68', 'rgba(72,102,118,.32)'));
    T.wallT = X(128, 128, (g, w, h) => {
      g.fillStyle = '#a7b3ac'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) { g.fillStyle = rgb(20, 30, 24, R(.04, .2)); g.fillRect((R(0, 8) | 0) * 16, (R(0, 8) | 0) * 16, 16, 16); }
      g.fillStyle = 'rgba(20,30,28,.48)'; for (let i = 0; i < 128; i += 16) { g.fillRect(i, 0, 1, h); g.fillRect(0, i, w, 1); }
      g.fillStyle = 'rgba(255,255,250,.1)'; for (let i = 1; i < 128; i += 16) { g.fillRect(i, 0, 1, h); g.fillRect(0, i, w, 1); }
      drip(g, w, h, 12, '60,34,14', .3); stain(g, 64, 134, 80, '20,12,6', .62); speck(g, w, h, 300, .15);
    });
    T.wallS = X(128, 128, (g, w, h) => {
      g.fillStyle = '#77776a'; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 62, w, 2); g.fillRect(63, 0, 1, h);
      speck(g, w, h, 720, .14); for (let i = 0; i < 8; i++) stain(g, R(0, w), R(0, h), R(14, 40), '34,30,18', R(.2, .45));
      drip(g, w, h, 14, '24,22,14', .36); stain(g, 64, 132, 74, '8,8,4', .72);
    });
    T.floor = X(64, 64, (g, w, h) => {
      g.fillStyle = '#7d8078'; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,245,.04)'; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32);
      speck(g, w, h, 520, .25); speck(g, w, h, 320, .2, false);
      /* bekas roda brankar/infus */
      g.strokeStyle = 'rgba(24,20,14,.22)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(4, 18); g.quadraticCurveTo(32, 26, 58, 14); g.stroke();
      g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h); g.fillRect(32, 0, 1, h); g.fillRect(0, 32, w, 1);
      stain(g, 40, 22, 22, '30,22,10', .4);
    });
    T.ceil = X(64, 64, (g, w, h) => {
      g.fillStyle = '#8c8c7e'; g.fillRect(0, 0, w, h); speck(g, w, h, 240, .15);
      g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 6; y < 60; y += 8) for (let x = 6; x < 60; x += 8) g.fillRect(x, y, 1, 1);
      g.fillStyle = 'rgba(0,0,0,.48)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h);
      stain(g, 44, 40, 24, '60,40,14', .55);
    });
    T.door = door(); T.doorG = door({ c: '#6a6f73', win: false });
    T.steel = metal(134, 140, 140); T.dark = metal(46, 50, 52); T.enamel = metal(176, 176, 164); T.black = flat(8, 8, 9, .1); T.rust = metal(96, 62, 42);
    T.wood = X(64, 64, (g, w, h) => { g.fillStyle = '#6e4a2c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = rgb(0, 0, 0, R(.04, .22)); g.fillRect(0, R(0, h), w, R(1, 2)); } speck(g, w, h, 90, .3); });
    /* rumah monitor CRT ruang pantau: ventilasi, bingkai, kenop kontras, LED daya */
    T.bezel = X(64, 64, (g, w, h) => {
      g.fillStyle = '#2c3130'; g.fillRect(0, 0, w, h); speck(g, w, h, 140, .2);
      g.strokeStyle = '#141817'; g.lineWidth = 2; g.strokeRect(2, 2, 60, 60);
      g.fillStyle = '#181c1b'; for (let y = 8; y < 30; y += 4) g.fillRect(8, y, 48, 2);
      g.fillStyle = '#404845'; g.fillRect(6, 52, 52, 8);
      for (const x of [16, 26, 36]) { g.fillStyle = '#121514'; g.beginPath(); g.arc(x, 56, 2.8, 0, 7); g.fill(); g.fillStyle = '#8b9288'; g.fillRect(x - .5, 53.5, 1, 2.5); }
      g.fillStyle = '#2d9b44'; g.fillRect(48, 54.5, 4, 3);
    });
    /* latar panel listrik industri */
    T.panelBg = X(64, 64, (g, w, h) => {
      g.fillStyle = '#262b2b'; g.fillRect(0, 0, w, h); speck(g, w, h, 180, .18);
      g.fillStyle = '#b49430'; g.fillRect(0, 0, w, 6);
      g.fillStyle = '#181a19'; for (let x = -8; x < 72; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 5, 0); g.lineTo(x + 1, 6); g.lineTo(x - 4, 6); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; g.strokeRect(3, 9, 58, 52);
    });
    T.doorIn = X(64, 128, g => { g.fillStyle = '#010202'; g.fillRect(0, 0, 64, 128); stain(g, 32, 70, 40, '18,24,22', .6); });
    T.sheet = cloth(170, 170, 156); T.sheetD = X(64, 64, (g, w, h) => { g.fillStyle = '#a5a290'; g.fillRect(0, 0, w, h); for (let i = 0; i < 20; i++) { g.fillStyle = rgb(0, 0, 0, R(.04, .18)); g.fillRect(R(0, w), 0, R(1, 4), h); } stain(g, 32, 26, 22, '58,20,8', .8); stain(g, 40, 44, 16, '40,14,6', .7); });
    T.curtain = cloth(134, 168, 150, 40); T.curtainS = X(64, 128, (g, w, h) => { g.fillStyle = '#86a896'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = rgb(0, 0, 0, R(.04, .2)); g.fillRect(R(0, w), 0, R(1, 4), h); } stain(g, 32, 60, 30, '0,0,0', .9); stain(g, 32, 28, 15, '0,0,0', .95); stain(g, 32, 95, 30, '0,0,0', .85); });
    T.blue = cloth(64, 88, 120); T.gown = X(64, 64, (g, w, h) => { g.fillStyle = '#93a29a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(40,60,60,.25)'; for (let y = 4; y < 64; y += 10) for (let x = (y / 10 | 0) % 2 * 5; x < 64; x += 10) g.fillRect(x, y, 3, 3); for (let i = 0; i < 30; i++) { g.fillStyle = rgb(0, 0, 0, R(.04, .24)); g.fillRect(R(0, w), 0, R(1, 4), h); } stain(g, 34, 26, 20, '58,18,6', .8); drip(g, w, h, 8, '54,16,6', .6); stain(g, 32, 66, 30, '24,16,8', .85); });
    T.pale = flat(142, 138, 120, .32); T.skin = flat(150, 116, 88, .2);
    T.cold = X(64, 64, (g, w, h) => { g.fillStyle = '#8b9a9c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) stain(g, R(0, w), R(0, h), R(8, 20), '46,40,66', .4); g.strokeStyle = 'rgba(30,30,60,.4)'; for (let i = 0; i < 12; i++) { g.beginPath(); const x = R(0, w), y = R(0, h); g.moveTo(x, y); g.lineTo(x + R(-14, 14), y + R(8, 26)); g.stroke(); } });
    T.nurse = X(64, 64, (g, w, h) => { g.fillStyle = '#b5b3a2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.fillStyle = rgb(0, 0, 0, R(.04, .2)); g.fillRect(R(0, w), 0, R(1, 4), h); } g.fillStyle = '#7d2a22'; g.fillRect(29, 12, 6, 2); g.fillRect(31, 10, 2, 6); stain(g, 32, 66, 34, '30,16,8', .85); });
    T.khaki = cloth(92, 86, 62); T.navy = cloth(38, 46, 62);
    T.hair = X(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 52; i++) { g.fillStyle = Math.random() < .5 ? '#070606' : '#17120f'; g.fillRect(R(0, w), 0, R(1, 4), R(30, 64)); } });
    T.hairS = flat(12, 10, 9, .1); T.gauze = X(64, 64, (g, w, h) => gauze(g, w, h));
    T.pat = patient(false); T.patO = patient(true); T.doorF = door({ face: true });
    T.sus = face({ skin: '#a5a291', dead: 1, smile: 1, pin: 2 }); T.man = face({ skin: '#9b7656' }); T.coldF = face({ skin: '#8b9a9c', dead: 1, gape: 1, blot: '46,40,66', pin: 2.6 });
    T.meF = X(64, 64, (g, w, h) => { g.fillStyle = '#7c6048'; g.fillRect(0, 0, w, h); stain(g, 32, 30, 30, '0,0,0', .98); stain(g, 32, 40, 26, '0,0,0', .9); });
    T.glass = X(32, 32, g => { g.fillStyle = '#18211f'; g.fillRect(0, 0, 32, 32); g.fillStyle = 'rgba(150,170,160,.16)'; g.beginPath(); g.moveTo(4, 32); g.lineTo(18, 0); g.lineTo(26, 0); g.lineTo(12, 32); g.fill(); });
    T.night = X(64, 64, (g, w, h) => { g.fillStyle = '#070b0d'; g.fillRect(0, 0, w, h); stain(g, 48, 12, 22, '60,80,90', .5); g.fillStyle = '#23302c'; for (const p of [0, 30, 60]) { g.fillRect(p, 0, 4, h); g.fillRect(0, p, w, 4); } });
    T.lamp = X(8, 8, g => { g.fillStyle = '#e9f4e2'; g.fillRect(0, 0, 8, 8); }); T.lampOff = flat(84, 88, 82); T.red = X(8, 8, g => { g.fillStyle = '#7a1409'; g.fillRect(0, 0, 8, 8); }); T.green = X(8, 8, g => { g.fillStyle = '#1c6b2a'; g.fillRect(0, 0, 8, 8); }); T.amber = X(8, 8, g => { g.fillStyle = '#7a4a10'; g.fillRect(0, 0, 8, 8); });
    T.clock = drawClock(false); T.clockX = drawClock(true);
    T.poster = X(64, 64, (g, w, h) => { g.fillStyle = '#b8b69c'; g.fillRect(0, 0, w, h); g.fillStyle = '#3f6b62'; g.fillRect(0, 0, w, 14); text(g, 'JAGA TENANG', 32, 8, 'bold 8px sans-serif', '#e6e4cc'); g.fillStyle = '#9b7656'; g.beginPath(); g.ellipse(32, 36, 11, 14, 0, 0, 7); g.fill(); g.fillStyle = '#1c1410'; g.beginPath(); g.ellipse(32, 26, 12, 8, 0, Math.PI, 0); g.fill(); g.fillRect(27, 35, 3, 2); g.fillRect(35, 35, 3, 2); g.fillStyle = '#b8b69c'; g.fillRect(30.5, 40, 3, 14); g.fillStyle = '#26302c'; for (let i = 0; i < 3; i++) g.fillRect(8, 55 + i * 3, 48, 1); speck(g, w, h, 60, .3); });
    T.posterX = X(64, 64, (g, w, h) => { g.drawImage(T.poster.canvas, 0, 0); g.fillStyle = '#050404'; g.fillRect(24, 32, 7, 7); g.fillRect(34, 32, 7, 7); g.beginPath(); g.ellipse(32, 47, 6, 6, 0, 0, 7); g.fill(); stain(g, 32, 40, 20, '0,0,0', .5); });
    T.drawer = X(64, 64, (g, w, h) => {
      g.fillStyle = '#8d9696'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 34; i++) { g.fillStyle = rgb(0, 0, 0, R(.02, .1)); g.fillRect(0, R(0, h), w, 1); }
      g.strokeStyle = '#1e2424'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 61, 61);
      /* embun beku halus di pinggir laci pendingin */
      g.strokeStyle = 'rgba(215,235,240,.22)'; g.lineWidth = 2; g.strokeRect(4, 4, 56, 56);
      g.fillStyle = '#3a4040'; g.fillRect(22, 31, 20, 6); g.fillStyle = '#bfc7c6'; g.fillRect(24, 32, 16, 2);
      g.fillStyle = '#c4c2ae'; g.fillRect(24, 11, 16, 10); g.fillStyle = '#2d3130'; g.fillRect(27, 14, 10, 1.5); g.fillRect(27, 17, 7, 1.5);
      drip(g, w, h, 5, '60,30,14', .38);
    });
    T.lift = X(64, 128, (g, w, h) => { g.fillStyle = '#9aa3a2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = rgb(0, 0, 0, R(.02, .12)); g.fillRect(R(0, w), 0, 1, h); } g.fillStyle = '#111'; g.fillRect(31, 0, 2, h); stain(g, 32, 124, 40, '20,12,6', .6); });
    T.plant = X(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.save(); g.translate(32, 62); g.rotate(R(-1, 1)); g.fillStyle = i % 3 ? '#38502e' : '#4b4a26'; g.beginPath(); g.ellipse(0, -28, 3, R(14, 30), 0, 0, 7); g.fill(); g.restore(); } });
    T.doll = X(32, 32, g => { g.fillStyle = '#c4a58a'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#0a0806'; g.beginPath(); g.arc(12, 13, 3, 0, 7); g.arc(20, 13, 3, 0, 7); g.fill(); g.fillStyle = '#7a2018'; g.fillRect(12, 21, 8, 2); g.fillStyle = '#2a1c14'; g.fillRect(0, 0, 32, 6); });
    T.blob = X(32, 32, g => { g.clearRect(0, 0, 32, 32); g.fillStyle = '#060707'; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const d = Math.max(Math.hypot(x - 15.5, y - 15.5), Math.max(Math.abs(x - 15.5), Math.abs(y - 15.5)) * 1.12); if (d < 15.5 && ((x + y) & 1) && (d < 10 || x & 1)) g.fillRect(x, y, 1, 1); } });
    T.foot = X(64, 64, g => { g.clearRect(0, 0, 64, 64); g.fillStyle = '#16100c'; for (const [x, y] of [[20, 16], [42, 46]]) { g.beginPath(); g.ellipse(x, y, 5, 10, 0, 0, 7); g.fill(); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x - 6 + i * 3, y - 12, 1.7, 0, 7); g.fill(); } } });
    T.plate = {};
    for (const [k, code, t, w] of [
      ['a', '01', 'KAMERA A', false], ['b', '02', 'KAMERA B', false], ['c', '03', 'KAMERA C', false],
      ['l', '04', 'LAMPU LORONG', false], ['p', '05', 'KUNCI PINTU', false], ['d', '06', 'PENDINGIN', true], ['m', '07', 'MELATI', true]
    ]) T.plate[k] = plate(code, t, k === 'm' ? '#c9bd8a' : '#b4b7a4', '#161a18', w);
    T.sLobi = sign('PENDAFTARAN', '#2d5a50', '#dfe6d2'); T.sMel = sign('MELATI', '#2d5a50', '#dfe6d2'); T.sOp = sign('BEDAH', '#7a2c22', '#e8e0cc'); T.sJen = sign('JENAZAH', '#3a3f42', '#d4d8cc'); T.sBayi = sign('RUANG BAYI', '#4a6a86', '#e4e6d8'); T.sB = sign('LANTAI BAWAH', '#2d5a50', '#dfe6d2', 128, 32, 14); T.sPan = sign('RUANG PANTAU', '#3a3f42', '#d4d8cc', 128, 32, 14);
    T.exit = sign('KELUAR', '#1b5a36', '#dff5d8', 64, 32, 13);
    T.bars = X(64, 64, g => { g.clearRect(0, 0, 64, 64); g.fillStyle = '#b9bdb2'; for (let i = 0; i < 5; i++) g.fillRect(i * 13 + 2, 0, 5, 64); g.fillRect(0, 0, 64, 6); });
    T.keys = X(64, 64, (g, w, h) => { g.fillStyle = '#5a4630'; g.fillRect(0, 0, w, h); g.strokeStyle = '#36281a'; g.lineWidth = 2; g.strokeRect(1, 1, 62, 62); for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { g.fillStyle = '#1b1612'; g.fillRect(8 + x * 14, 6 + y * 19, 3, 3); if ((x + y) % 3) { g.fillStyle = '#a8a08a'; g.fillRect(8 + x * 14, 9 + y * 19, 3, 11); } } });
    T.plan = X(128, 64, (g, w, h) => {
      g.fillStyle = '#b9b79e'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#2f4a44'; g.lineWidth = 1.5;
      const rooms = [[6, 8, 26, 20, '1'], [34, 8, 44, 10, '2'], [34, 20, 22, 20, '4'], [58, 20, 20, 20, '6'], [82, 8, 38, 20, '3'], [82, 32, 38, 24, '7'], [6, 32, 26, 24, '5'], [34, 44, 44, 12, '8']];
      for (const [x, y, ww, hh, n] of rooms) { g.strokeRect(x, y, ww, hh); text(g, n, x + ww / 2, y + hh / 2 + 1, 'bold 8px Consolas,monospace', '#263c36'); }
      text(g, '9?', 18, 52, 'bold 8px Consolas,monospace', 'rgba(130,22,16,.75)');
      speck(g, w, h, 90, .28); stain(g, 100, 44, 12, '120,20,10', .55);
    });
    T.cal = [1, 2, 3, 4].map(n => X(64, 64, (g, w, h) => { g.fillStyle = '#c4bfa6'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a2c22'; g.fillRect(0, 0, w, 14); text(g, 'JAGA KE', 32, 8, 'bold 9px sans-serif', '#e6dcc4'); text(g, n + '', 32, 40, 'bold 40px "Trebuchet MS",sans-serif', '#1c1a16'); speck(g, w, h, 60, .25); }));
    T.scr = [0, 1, 2].map(() => X(128, 64, (g, w, h) => { g.fillStyle = '#0b100e'; g.fillRect(0, 0, w, h); }));
    T.stat = [0, 1, 2].map(() => X(64, 64, (g, w, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = Math.random() * 56 | 0; g.fillStyle = rgb(v * .9, v, v * .94); g.fillRect(x, y, 1, 1); } }));
    T.paper = X(64, 64, (g, w, h) => { g.fillStyle = '#c0b797'; g.fillRect(0, 0, w, h); g.fillStyle = '#26221c'; for (let y = 8; y < 58; y += 5) for (let x = 6; x < 56; x += R(3, 8)) g.fillRect(x, y, R(2, 5), 1.5); });
    T.phone = flat(116, 26, 20, .2);
    T.phoneFace = X(32, 32, g => { g.fillStyle = '#c6c3b0'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#2a2c28'; for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) g.fillRect(5 + x * 8, 4 + y * 6, 5, 4); });
    T.mug = flat(150, 146, 126);
    T.book = flat(44, 62, 84);
    T.bookTop = X(64, 64, (g, w, h) => { g.fillStyle = '#2b3f54'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b2836'; g.fillRect(0, 0, 8, h); g.strokeStyle = '#9da89c'; g.lineWidth = 1.5; g.strokeRect(12, 10, 44, 44); g.fillStyle = '#d4d6c4'; g.fillRect(17, 18, 34, 14); text(g, 'JAGA', 34, 25, 'bold 10px sans-serif', '#1b2836'); speck(g, w, h, 70, .24); });
    T.bag = flat(168, 160, 128, .2);
  }
  return { T, make, X };
})();
