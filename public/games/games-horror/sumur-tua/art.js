'use strict';
/* Semua tekstur digambar dengan kode. Tidak ada berkas gambar. */
const Art = (() => {
  const T = {}, X = Engine.tex, R = (a, b) => a + Math.random() * (b - a);
  const rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
  function speck(g, w, h, n, a, dark = true) { for (let i = 0; i < n; i++) { g.fillStyle = dark ? rgb(0, 0, 0, R(0, a)) : rgb(255, 240, 210, R(0, a)); g.fillRect(R(0, w) | 0, R(0, h) | 0, R(1, 3) | 0, R(1, 3) | 0); } }
  function stain(g, x, y, r, c, a) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  /* noda yang menyambung di tepi supaya dinding tidak bergaris */
  const blot = (g, w, h, r, c, a) => { const x = R(0, w), y = R(0, h); for (const i of [-w, 0, w]) for (const j of [-h, 0, h]) if (x + i > -r && x + i < w + r && y + j > -r && y + j < h + r) stain(g, x + i, y + j, r, c, a); };
  const flat = (r, g, b, k = .2) => X(32, 32, (c, w, h) => { c.fillStyle = rgb(r, g, b); c.fillRect(0, 0, w, h); speck(c, w, h, 60, k); speck(c, w, h, 25, k * .6, false); });
  const cloth = (r, gg, b, n = 26) => X(64, 64, (g, w, h) => { g.fillStyle = rgb(r, gg, b); g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = rgb(0, 0, 0, R(.05, .24)); g.fillRect(R(0, w), 0, R(1, 4), h); } speck(g, w, h, 200, .25); for (let i = 0; i < 4; i++) stain(g, R(0, w), R(20, h), R(8, 20), '30,18,8', .5); });
  const stone = (g, x, y, r, c, d) => { g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(x + 1.5, y + 2, r, r * .7, .3, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, r * .7, .3, 0, 7); g.fill(); g.fillStyle = d; g.beginPath(); g.ellipse(x - r * .25, y - r * .25, r * .5, r * .3, .3, 0, 7); g.fill(); };
  function soil(g, w, h, base, dk, n) {
    g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) blot(g, w, h, R(14, 40), dk, R(.15, .42)); for (let i = 0; i < 8; i++) blot(g, w, h, R(10, 26), '190,150,100', R(.05, .14)); const q = w * h / 16384; for (let i = 0; i < 10 * (q - 1); i++) blot(g, w, h, R(12, 34), dk, R(.12, .36)); speck(g, w, h, 900 * q, .24); speck(g, w, h, 300 * q, .12, false); n *= q;
    for (let i = 0; i < n; i++) stone(g, R(8, w - 8), R(8, h - 8), R(2, 6), '#6d5f4c', '#8b7b62');
  }
  /* bekas cangkul & lapisan tanah liat: guratan miring pendek dengan tepi terang tipis */
  const dig = (g, w, h, n) => {
    for (let i = 0; i < n; i++) {
      const x = R(6, w - 6), y = R(0, h - 26), l = R(11, 28), dx = R(-5, 5);
      g.strokeStyle = 'rgba(0,0,0,.44)'; g.lineWidth = R(1.5, 3.2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + l); g.stroke();
      g.strokeStyle = 'rgba(235,196,144,.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + dx + 2, y + l); g.stroke();
    }
  };
  /* rembesan mineral kapur & lumut tipis */
  const seep = (g, w, h, n, col, aMax) => {
    for (let i = 0; i < n; i++) {
      const x = R(0, w), y0 = R(0, h * .4), l = R(h * .3, h - y0);
      g.fillStyle = `rgba(${col},${R(.03, aMax)})`; g.fillRect(x, y0, R(1, 3), l);
    }
  };
  function haus(open) {
    return X(128, 128, (g, w, h) => {
      g.fillStyle = '#8b8471'; g.fillRect(0, 0, w, h); speck(g, w, h, 600, .22); for (let i = 0; i < 12; i++) stain(g, R(34, 94), R(10, 120), R(8, 22), '36,40,30', .45);
      g.strokeStyle = 'rgba(26,22,18,.55)'; for (let i = 0; i < 24; i++) { const x = R(34, 94); g.lineWidth = R(.6, 1.6); g.beginPath(); g.moveTo(x, R(18, 60)); g.lineTo(x + (x - 64) * .12, R(66, 124)); g.stroke(); }
      for (const k of [-1, 1]) { stain(g, 64 + k * 14, 40, 17, '6,4,4', .98); g.fillStyle = '#050304'; g.beginPath(); g.ellipse(64 + k * 13.5, 40, 6.5, 8.5, k * -.25, 0, 7); g.fill(); g.fillStyle = '#eee7cf'; g.beginPath(); g.arc(64 + k * 12.5, 41, 1.8, 0, 7); g.fill(); stain(g, 64 + k * 14, 60, 9, '10,8,8', .6); }
      const y0 = 60, y1 = open ? 124 : 96, m = (y0 + y1) / 2, r = (y1 - y0) / 2; stain(g, 64, m, r + 14, '40,10,8', .95); g.fillStyle = '#060102'; g.beginPath(); g.ellipse(64, m, open ? 17 : 10, r, 0, 0, 7); g.fill(); stain(g, 64, m + r * .4, r * .5, '80,16,14', .5);
      g.fillStyle = '#c7b98d'; for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, x = 63 + u * (open ? 13 : 7.5), d = Math.sqrt(1 - u * u * .8) * r; g.fillRect(x, m - d + 1, 2.2, open ? R(6, 12) : 4); g.fillRect(x, m + d - (open ? 11 : 5), 2.2, open ? R(6, 11) : 4); }
      g.strokeStyle = 'rgba(200,210,190,.5)'; g.lineWidth = .8; for (let i = 0; i < 5; i++) { const x = 64 + R(-9, 9); g.beginPath(); g.moveTo(x, m - r + 6); g.lineTo(x + R(-1, 1), m + r - 8); g.stroke(); }
    });
  }
  /* muka Bapak: wajar dari jauh, makin salah makin dekat */
  const man = o => X(128, 128, (g, w, h) => {
    g.fillStyle = o.skin; g.fillRect(0, 0, w, h); speck(g, w, h, 420, .16); for (let i = 0; i < 8; i++) stain(g, R(40, 90), R(20, 110), R(6, 16), '50,30,16', .3); stain(g, 64, 116, 34, '20,10,6', .5);
    for (const k of [-1, 1]) { stain(g, 64 + k * 12, 55, 12, '16,9,6', .75); g.fillStyle = '#d8cfba'; g.fillRect(64 + k * 12 - 5, 52.5, 10, 4); g.fillStyle = o.wrong ? '#d8cfba' : '#120c08'; g.fillRect(64 + k * 12 - 2, 52, 4, 5); if (o.wrong) { g.fillStyle = '#000'; g.fillRect(64 + k * 12 - .8, 53.6, 1.6, 1.8); } g.fillStyle = 'rgba(60,54,48,.9)'; g.fillRect(64 + k * 12 - 7, 45, 14, 2.6); g.fillStyle = 'rgba(20,10,6,.4)'; for (let i = 0; i < 3; i++) g.fillRect(64 + k * 20 - 2, 58 + i * 5, 7, 1); }
    g.fillStyle = 'rgba(20,10,6,.35)'; g.fillRect(62, 58, 4, 14); g.fillStyle = 'rgba(90,84,76,.7)'; for (let i = 0; i < 60; i++) g.fillRect(R(46, 82), R(76, 104), 1, 2);
    if (o.wrong) { stain(g, 64, 92, 26, '20,4,4', .9); g.fillStyle = '#070102'; g.beginPath(); g.ellipse(64, 96, 12, 22, 0, 0, 7); g.fill(); g.fillStyle = '#c7b98d'; for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; g.fillRect(63 + u * 9, 77 + u * u * 5, 2, 7); g.fillRect(63 + u * 9, 108 - u * u * 5, 2, 7); } } else { g.fillStyle = '#5a2c24'; g.beginPath(); g.ellipse(64, 86, 8, 1.8, 0, 0, 7); g.fill(); }
  });
  const metal = (r, gg, b) => X(64, 64, (g, w, h) => { g.fillStyle = rgb(r, gg, b); g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = Math.random() < .5 ? rgb(0, 0, 0, R(.02, .12)) : rgb(255, 255, 255, R(.02, .08)); g.fillRect(0, R(0, h), w, 1); } for (let i = 0; i < 6; i++) stain(g, R(0, w), R(0, h), R(8, 20), '90,44,14', .5); speck(g, w, h, 90, .3); });
  function make() {
    T.w1 = X(256, 128, (g, w, h) => {
      soil(g, w, h, '#7a5636', '34,18,8', 18);
      /* lapisan tanah liat mendatar + akar tipis di bagian atas + lembap dekat lantai */
      for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? 'rgba(42,24,10,.16)' : 'rgba(165,124,78,.11)'; g.fillRect(0, R(8, h - 18), w, R(4, 12)); }
      dig(g, w, h, 86);
      for (let i = 0; i < 16; i++) { let x = R(4, w - 4); g.strokeStyle = 'rgba(46,30,16,.55)'; g.lineWidth = R(1, 2.2); g.beginPath(); g.moveTo(x, 0); for (let y = 0; y < R(16, 44); y += 6) { x += R(-2.5, 2.5); g.lineTo(x, y); } g.stroke(); }
      const d = g.createLinearGradient(0, h - 34, 0, h); d.addColorStop(0, 'rgba(16,10,6,0)'); d.addColorStop(1, 'rgba(16,10,6,.48)'); g.fillStyle = d; g.fillRect(0, h - 34, w, 34);
    });
    T.f1 = X(256, 256, (g, w, h) => { soil(g, w, h, '#64482f', '24,14,8', 26); for (let i = 0; i < 10; i++) blot(g, w, h, R(14, 30), '18,12,8', R(.12, .28)); });
    T.c1 = X(128, 128, (g, w, h) => { soil(g, w, h, '#5c4129', '20,12,6', 10); dig(g, w, h, 18); });

    T.w2 = X(256, 128, (g, w, h) => {
      soil(g, w, h, '#5d6352', '14,22,18', 10);
      /* lumut lembap, rembesan kapur pucat, dan batas pasang air gelap */
      for (let i = 0; i < 14; i++) blot(g, w, h, R(10, 28), '32,52,28', R(.2, .46));
      seep(g, w, h, 65, '20,34,26', .34);
      seep(g, w, h, 26, '182,196,172', .15);
      g.fillStyle = 'rgba(10,16,12,.58)'; g.fillRect(0, 98, w, 30);
      g.fillStyle = 'rgba(155,176,138,.28)'; g.fillRect(0, 96, w, 2.5);
      g.fillStyle = 'rgba(8,14,10,.3)'; g.fillRect(0, 93, w, 3);
    });
    T.f2 = X(256, 256, (g, w, h) => { soil(g, w, h, '#4a4e40', '10,16,12', 28); for (let i = 0; i < 12; i++) blot(g, w, h, R(12, 32), '24,38,24', R(.15, .36)); });
    T.c2 = X(128, 128, (g, w, h) => { soil(g, w, h, '#494c40', '12,16,12', 4); for (let i = 0; i < 8; i++) blot(g, w, h, R(10, 24), '26,42,26', R(.15, .32)); });

    const brick = (g, w, h, base, bh, bw) => {
      g.fillStyle = '#1b1310'; g.fillRect(0, 0, w, h);
      for (let y = 0, r = 0; y < h; y += bh, r++) for (let x = -(r % 2) * bw / 2; x < w; x += bw) {
        const k = R(.68, 1.14), warm = R(-6, 8);
        g.fillStyle = rgb(base[0] * k + warm, base[1] * k, base[2] * k); g.fillRect(x + 1, y + 1, bw - 2, bh - 2);
        g.fillStyle = 'rgba(255,220,190,.1)'; g.fillRect(x + 1, y + 1, bw - 2, 1.5);
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 1, y + bh - 2.2, bw - 2, 1.2);
      }
      speck(g, w, h, 820 * w * h / 16384, .25);
      for (let i = 0; i < 10 * w / 128; i++) blot(g, w, h, R(14, 34), '14,22,12', R(.24, .54));
    };
    T.w3 = X(256, 128, (g, w, h) => {
      brick(g, w, h, [122, 66, 46], 12.8, 32);
      /* rembesan garam kapur tipis + retak rambut pada bata kuno */
      seep(g, w, h, 28, '198,186,162', .12);
      g.strokeStyle = 'rgba(12,8,6,.55)'; g.lineWidth = 1.2;
      for (let i = 0; i < 8; i++) { let x = R(12, w - 12), y = R(6, h - 36); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += R(-5, 5); y += R(5, 11); g.lineTo(x, y); } g.stroke(); }
      for (const x of [0, 64, 128, 192, 256]) stain(g, x, 134, 60, '8,8,6', .42);
    });
    T.f3 = X(256, 256, (g, w, h) => { brick(g, w, h, [88, 70, 58], 32, 42.67); for (let i = 0; i < 10; i++) blot(g, w, h, R(14, 34), '16,14,10', R(.16, .34)); });
    T.c3 = X(128, 128, (g, w, h) => { brick(g, w, h, [74, 44, 34], 16, 32); stain(g, 64, 64, 60, '0,0,0', .42); });

    T.w4 = X(256, 128, (g, w, h) => {
      soil(g, w, h, '#697472', '10,18,24', 0);
      /* aliran kalsit & tirai mineral gua kapur */
      seep(g, w, h, 96, '204,222,218', .16);
      seep(g, w, h, 50, '0,8,14', .34);
      for (let i = 0; i < 10; i++) blot(g, w, h, R(16, 36), '150,192,190', R(.05, .14));
      const d = g.createLinearGradient(0, h - 26, 0, h); d.addColorStop(0, 'rgba(8,22,26,0)'); d.addColorStop(1, 'rgba(8,22,26,.45)'); g.fillStyle = d; g.fillRect(0, h - 26, w, 26);
    });
    T.f4 = X(256, 256, (g, w, h) => { soil(g, w, h, '#5a625d', '8,14,18', 36); for (let i = 0; i < 12; i++) blot(g, w, h, R(14, 30), '14,28,32', R(.14, .3)); });
    T.c4 = X(128, 128, (g, w, h) => { soil(g, w, h, '#4c5452', '6,12,16', 0); seep(g, w, h, 24, '180,204,202', .12); });

    T.wood = X(64, 64, (g, w, h) => {
      g.fillStyle = '#6e4d30'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 48; i++) { g.fillStyle = i % 5 ? rgb(0, 0, 0, R(.04, .28)) : rgb(196, 152, 102, R(.04, .12)); g.fillRect(R(0, w), 0, R(1, 2.2), h); }
      g.strokeStyle = 'rgba(26,16,8,.55)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(22, 24, 4, 8, .1, 0, 7); g.stroke();
      g.fillStyle = '#241e18'; g.fillRect(10, 8, 3, 3); g.fillRect(50, 10, 3, 3);
      speck(g, w, h, 120, .3); stain(g, 32, 60, 32, '12,18,10', .56);
    });
    T.rope = X(32, 32, (g, w, h) => {
      g.fillStyle = '#a88c5c'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(46,30,12,.85)'; g.lineWidth = 3;
      for (let i = -32; i < 64; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 16, 32); g.stroke(); }
      g.strokeStyle = 'rgba(225,204,158,.35)'; g.lineWidth = 1.2;
      for (let i = -29; i < 64; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 16, 32); g.stroke(); }
    });
    T.pipe = X(64, 64, (g, w, h) => {
      g.fillStyle = '#4e463e'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) stain(g, R(0, w), R(0, h), R(8, 22), '104,48,18', .55);
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 28, w, 6); g.fillStyle = 'rgba(210,196,170,.2)'; g.fillRect(0, 27, w, 1.5);
      for (let x = 6; x < w; x += 12) { g.fillStyle = '#251e18'; g.fillRect(x, 30, 3, 3); }
      speck(g, w, h, 140, .28);
    });
    /* coretan kapur Bapak di dinding persimpangan sebagai penanda arah yang halus */
    T.mark = X(64, 64, g => {
      g.clearRect(0, 0, 64, 64);
      g.strokeStyle = 'rgba(216,208,184,.72)'; g.lineCap = 'round'; g.lineWidth = 3.2;
      for (let i = 0; i < 4; i++) { const x = 14 + i * 10; g.beginPath(); g.moveTo(x + R(-1, 1), 14); g.lineTo(x + R(-2, 2), 48); g.stroke(); }
      g.lineWidth = 2.8; g.beginPath(); g.moveTo(10, 42); g.lineTo(50, 20); g.stroke();
      g.fillStyle = 'rgba(220,214,192,.45)'; for (let i = 0; i < 120; i++) g.fillRect(R(10, 52), R(12, 50), 1.5, 1.5);
    });
    T.iron = metal(92, 84, 76); T.brass = metal(150, 116, 52); T.black = flat(6, 6, 7, .1); T.dark = flat(26, 22, 18, .3); T.pit = X(32, 32, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#3a2a1c'); q.addColorStop(.6, '#060403'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
    T.skin = X(64, 64, (g, w, h) => { g.fillStyle = '#7c7663'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) stain(g, R(0, w), R(0, h), R(8, 20), '30,36,28', .5); g.strokeStyle = 'rgba(24,20,18,.5)'; for (let i = 0; i < 22; i++) { const x = R(0, w), y = R(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + R(-5, 5), y + R(8, 26)); g.stroke(); } g.fillStyle = 'rgba(210,220,200,.25)'; for (let i = 0; i < 20; i++) g.fillRect(R(0, w), R(0, h), 1, R(3, 9)); });
    T.rib = X(64, 64, (g, w, h) => { g.drawImage(T.skin.canvas, 0, 0); for (let y = 4; y < 60; y += 8) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(230,220,190,.15)'; g.fillRect(0, y + 3, w, 1.5); } g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(30, 0, 4, h); });
    T.haus = haus(false); T.hausO = haus(true); T.bapak = man({ skin: '#94704f' }); T.bapakX = man({ skin: '#8b8068', wrong: 1 });
    T.arm = flat(140, 104, 74, .25); T.shirt = cloth(112, 104, 84); T.sarong = X(64, 64, (g, w, h) => { g.fillStyle = '#5a3226'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(200,170,110,.35)'; for (let i = 0; i < 64; i += 16) { g.fillRect(i, 0, 3, h); g.fillRect(0, i, w, 3); } g.fillStyle = 'rgba(0,0,0,.3)'; for (let i = 8; i < 64; i += 16) { g.fillRect(i, 0, 4, h); g.fillRect(0, i, w, 4); } speck(g, w, h, 200, .3); });
    T.hair = X(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 46; i++) { g.fillStyle = Math.random() < .5 ? '#0a0908' : '#191613'; g.fillRect(R(0, w), 0, R(1, 4), R(24, 64)); } }); T.hairS = flat(26, 23, 21, .2); T.kebaya = cloth(150, 142, 120, 34);
    T.bone = flat(172, 160, 126, .3); T.skull = X(64, 64, (g, w, h) => { g.fillStyle = '#b0a47f'; g.fillRect(0, 0, w, h); speck(g, w, h, 200, .3); g.fillStyle = '#0a0806'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(32 + k * 6.5, 30, 4.4, 5, 0, 0, 7); g.fill(); } g.fillRect(30.5, 37, 3, 4); for (let i = 0; i < 6; i++) g.fillRect(25 + i * 2.6, 45, 1, 6); });
    T.water = X(64, 64, (g, w, h) => { g.fillStyle = '#24352d'; g.fillRect(0, 0, w, h); for (let i = 0; i < 32; i++) { g.strokeStyle = rgb(168, 192, 162, R(.06, .3)); g.beginPath(); const y = R(0, h), x = R(0, w); g.ellipse(x, y, R(4, 16), R(1, 4), 0, R(0, 6), R(6, 9)); g.stroke(); } speck(g, w, h, 120, .25); });
    T.pool = X(64, 64, (g, w, h) => { g.fillStyle = '#142a33'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) stain(g, R(0, w), R(0, h), R(12, 26), '100,205,215', .22); for (let i = 0; i < 38; i++) { g.strokeStyle = rgb(160, 230, 238, R(.1, .44)); g.beginPath(); g.ellipse(R(0, w), R(0, h), R(4, 18), R(1, 4), 0, R(0, 6), R(6, 9)); g.stroke(); } });
    T.arrow = X(64, 64, g => { g.clearRect(0, 0, 64, 64); g.fillStyle = '#e0dac2'; for (let i = 0; i < 1050; i++) { const y = R(4, 60), k = y < 30 ? (y - 4) * .78 : 6.2; const x = 32 + R(-k, k); if (Math.random() < .85) g.fillRect(x, y, 2, 2); } });
    T.flame = X(32, 64, g => { g.clearRect(0, 0, 32, 64); const f = (r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(16, 64 - r * 2.4 * 1.6); g.quadraticCurveTo(16 + r, 46 - r * .2, 16 + r * .72, 58); g.quadraticCurveTo(16, 66, 16 - r * .72, 58); g.quadraticCurveTo(16 - r, 44, 16, 64 - r * 2.4 * 1.6); g.fill(); }; f(15, '#b84a10'); f(11, '#ec8a22'); f(7, '#ffd873'); f(3.4, '#fff3c4'); });
    T.glow = X(8, 8, g => { g.fillStyle = '#ffd98a'; g.fillRect(0, 0, 8, 8); }); T.day = X(64, 64, (g, w, h) => { g.fillStyle = '#93a5a8'; g.fillRect(0, 0, w, h); stain(g, 30, 26, 30, '210,222,220', .8); });
    T.paper = X(32, 32, (g, w, h) => { g.fillStyle = '#bfae84'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(40,24,12,.8)'; for (let y = 5; y < 28; y += 4) g.fillRect(4, y, R(14, 24), 1.4); stain(g, 24, 26, 12, '70,40,16', .5); });
    T.clay = X(64, 64, (g, w, h) => { g.fillStyle = '#8f4f32'; g.fillRect(0, 0, w, h); for (let i = 0; i < 20; i++) { g.fillStyle = rgb(0, 0, 0, R(.04, .18)); g.fillRect(0, R(0, h), w, R(1, 3)); } g.fillStyle = '#d2b98a'; for (let x = 0; x < 64; x += 8) g.fillRect(x, 22 + (x / 8 % 2) * 3, 5, 2); speck(g, w, h, 160, .3); });
    T.can = X(32, 32, (g, w, h) => { g.fillStyle = '#7a2f20'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8b27c'; g.fillRect(0, 11, w, 11); g.fillStyle = '#2a1a10'; g.fillRect(4, 14, 24, 2); g.fillRect(8, 18, 16, 1.5); speck(g, w, h, 90, .35); });
    T.box = X(32, 32, (g, w, h) => { g.fillStyle = '#b8a04a'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a2a1c'; g.fillRect(3, 6, 26, 20); g.fillStyle = '#e0cf90'; g.fillRect(12, 9, 8, 13); });
    T.root = X(64, 64, g => { g.clearRect(0, 0, 64, 64); for (let i = 0; i < 9; i++) { let x = R(6, 58); g.strokeStyle = i % 2 ? '#3d2a1a' : '#5a4028'; g.lineWidth = R(1.5, 4); g.beginPath(); g.moveTo(x, 0); const l = R(26, 62); for (let y = 0; y < l; y += 6) { x += R(-3, 3); g.lineTo(x, y); } g.stroke(); } });
    T.gold = flat(190, 150, 60, .2); T.sleeve = cloth(74, 70, 62, 20);
    /* bayangan: siluet bintik-bintik, makin renggang di ujung */
    T.shade = X(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#050404'; const at = (x, y) => { const u = (x - 32) / 32, v = 1 - y / 64, a = Math.abs(u); return v < .42 ? Math.abs(a - .2) < .13 : v < .78 ? a < .34 || Math.abs(a - .52 + (v - .42) * .5) < .1 : v < .84 ? a < .1 : Math.hypot(u, (v - .92) * 1.6) < .17; }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) && ((x + y) & 1 || (y > 40 && !((x & 1) && (y & 1))))) g.fillRect(x, y, 1, 1); });
    T.blob = X(32, 32, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#050404'; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - 15.5, y - 15.5); if (d < 15.5 && ((x + y) & 1) && (d < 10 || x & 1)) g.fillRect(x, y, 1, 1); } });
    T.foot = X(32, 32, g => { g.clearRect(0, 0, 32, 32); g.fillStyle = '#0d1a1c'; for (const [x, y] of [[10, 9], [21, 22]]) { g.beginPath(); g.ellipse(x, y, 3, 5.5, 0, 0, 7); g.fill(); for (let i = 0; i < 5; i++) g.fillRect(x - 3.5 + i * 1.6, y - 8, 1.2, 1.6); } });
  }
  return { T, make };
})();
