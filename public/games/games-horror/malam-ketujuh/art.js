'use strict';
/* Semua tekstur digambar dengan kode (prosedural, tanpa berkas gambar luar). */
const Art = (() => {
  const T = {}, X = Engine.tex, R = (a, b) => a + Math.random() * (b - a);
  const rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
  function speck(g, w, h, n, a, dark = true) {
    for (let i = 0; i < n; i++) {
      g.fillStyle = dark ? rgb(0, 0, 0, R(0, a)) : rgb(255, 240, 210, R(0, a));
      g.fillRect(R(0, w) | 0, R(0, h) | 0, R(1, 3) | 0, R(1, 3) | 0);
    }
  }
  function stain(g, x, y, r, c, a) {
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function crack(g, x, y, steps, len, col = 'rgba(32,22,12,.38)') {
    g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y);
    let cx = x, cy = y, ang = R(1.1, 2.0);
    for (let i = 0; i < steps; i++) {
      ang += R(-.55, .55); cx += Math.cos(ang) * len; cy += Math.sin(ang) * len;
      g.lineTo(cx, cy);
      if (i === (steps >> 1) && Math.random() < .6) {
        g.moveTo(cx, cy); g.lineTo(cx + R(-9, 9), cy + R(4, 11)); g.moveTo(cx, cy);
      }
    }
    g.stroke();
  }
  function planks(g, w, h, n, c, vert) {
    for (let i = 0; i < n; i++) {
      const s = R(0.82, 1.14), p = i * (vert ? w : h) / n, q = (vert ? w : h) / n;
      g.fillStyle = rgb(c[0] * s, c[1] * s, c[2] * s);
      vert ? g.fillRect(p, 0, q, h) : g.fillRect(0, p, w, q);
      g.fillStyle = 'rgba(0,0,0,.52)';
      vert ? g.fillRect(p, 0, 1.2, h) : g.fillRect(0, p, w, 1.2);
      g.fillStyle = 'rgba(255,230,190,.07)';
      vert ? g.fillRect(p + 1.5, 0, 1, h) : g.fillRect(0, p + 1.5, w, 1);
      for (let k = 0; k < 10; k++) {
        g.fillStyle = rgb(0, 0, 0, R(.04, .18));
        vert ? g.fillRect(p + R(1, q), 0, 1, h) : g.fillRect(0, p + R(1, q), w, 1);
      }
      if (Math.random() < .45) {
        g.fillStyle = 'rgba(18,10,4,.22)';
        g.beginPath();
        const kx = vert ? p + R(3, q - 3) : R(6, w - 6), ky = vert ? R(6, h - 6) : p + R(3, q - 3);
        g.ellipse(kx, ky, vert ? 1.8 : 4.5, vert ? 4.5 : 1.8, 0, 0, 7); g.fill();
      }
    }
  }
  const cloth = (r, gg, b) => X(64, 64, (g, w, h) => {
    g.fillStyle = rgb(r, gg, b); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 28; i++) { g.fillStyle = rgb(0, 0, 0, R(.04, .22)); g.fillRect(R(0, w), 0, R(1, 4), h); }
    for (let y = 0; y < h; y += 3) { g.fillStyle = rgb(255, 245, 225, R(0, .05)); g.fillRect(0, y, w, 1); }
    speck(g, w, h, 180, .22);
  });
  const flat = (r, g, b, k = .18) => X(32, 32, (c, w, h) => {
    c.fillStyle = rgb(r, g, b); c.fillRect(0, 0, w, h); speck(c, w, h, 65, k); speck(c, w, h, 28, k * .6, false);
  });
  const wood = (c, n = 5, v = true) => X(128, 128, (g, w, h) => {
    planks(g, w, h, n, c, v); stain(g, R(20, 108), R(20, 108), 42, '18,10,4', .22); speck(g, w, h, 180, .22);
  });

  function wall(g, w, h, faces) {
    g.fillStyle = '#a49d80'; g.fillRect(0, 0, w, h);
    const grd = g.createLinearGradient(0, 0, 0, h * .66);
    grd.addColorStop(0, 'rgba(38,28,16,.24)'); grd.addColorStop(.2, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(42,32,18,.18)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h * .66);
    speck(g, w, h, 560, .09); speck(g, w, h, 220, .1, false);
    for (let i = 0; i < 8; i++) stain(g, R(0, w), R(0, h * .55), R(12, 34), '62,44,20', R(.12, .34));
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(48,32,14,.14)'; g.fillRect(R(0, w), 0, R(1, 3.5), R(18, 76)); }
    crack(g, R(16, 48), R(2, 16), 7, 5.5); crack(g, R(74, 112), R(4, 24), 6, 5);
    if (faces) for (let k = 0; k < 3; k++) {
      const x = 20 + k * 42, y = 26 + (k % 2) * 16;
      stain(g, x, y, 20, '40,24,8', .62);
      g.fillStyle = 'rgba(20,10,4,.92)'; g.beginPath();
      g.ellipse(x - 6, y - 3, 3.4, 4.8, 0, 0, 7); g.ellipse(x + 6, y - 3, 3.4, 4.8, 0, 0, 7); g.ellipse(x, y + 9, 4.2, 7.8, 0, 0, 7); g.fill();
    }
    const y0 = h * .64 | 0;
    g.save(); g.translate(0, y0); planks(g, w, h - y0, 9, [56, 82, 68], true); g.restore();
    /* lis papan hijau khas rumah tua Jawa + rembesan lembap di bagian bawah */
    g.fillStyle = '#25382f'; g.fillRect(0, y0 - 4, w, 6);
    g.fillStyle = 'rgba(255,240,200,.16)'; g.fillRect(0, y0 - 4, w, 1);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, y0 + 2, w, 2);
    g.fillStyle = '#211810'; g.fillRect(0, h - 6, w, 6);
    g.fillStyle = 'rgba(255,220,170,.08)'; g.fillRect(0, h - 6, w, 1);
    stain(g, w / 2, h, 64, '10,8,2', .55);
  }

  /* wajah: dipakai foto keluarga dan potret Nenek */
  function face(g, x, y, s, o) {
    const sk = o.skin || [178, 138, 104];
    g.fillStyle = rgb(...sk); g.beginPath(); g.ellipse(x, y, s * .62, s * .8, 0, 0, 7); g.fill();
    stain(g, x + s * .28, y + s * .1, s * .72, '30,14,4', .36);
    if (o.hair !== 'none') {
      g.fillStyle = o.hcol || '#1b1410';
      g.beginPath(); g.ellipse(x, y - s * .45, s * .68, s * .48, 0, Math.PI, 0); g.fill();
      if (o.hair === 'long') { g.fillRect(x - s * .7, y - s * .5, s * .22, s * 1.32); g.fillRect(x + s * .48, y - s * .5, s * .22, s * 1.32); }
    }
    for (const k of [-1, 1]) {
      const ex = x + k * s * .25, ey = y - s * .05;
      if (o.stare) {
        g.fillStyle = '#ece5d0'; g.beginPath(); g.ellipse(ex, ey, s * .19, s * .19, 0, 0, 7); g.fill();
        g.fillStyle = '#000'; g.beginPath(); g.arc(ex, ey, s * .085, 0, 7); g.fill();
      } else {
        g.fillStyle = '#e2d6bb'; g.fillRect(ex - s * .11, ey - s * .035, s * .22, s * .08);
        g.fillStyle = '#160d08'; g.fillRect(ex + s * (o.look || .03) - s * .04, ey - s * .045, s * .08, s * .1);
      }
      g.fillStyle = 'rgba(20,10,4,.75)'; g.fillRect(ex - s * .13, ey - s * .19, s * .26, s * .05);
    }
    g.fillStyle = 'rgba(50,20,8,.45)'; g.fillRect(x - s * .04, y, s * .09, s * .22);
    g.fillStyle = o.stare ? '#1a0504' : '#6d342a'; g.fillRect(x - s * .18, y + s * .38, s * .36, o.stare ? s * .16 : s * .06);
  }

  function photo(i, mode) {
    return X(128, 128, (g, w, h) => {
      g.fillStyle = '#331e0f'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#684724'; g.fillRect(4, 4, w - 8, h - 8);
      g.fillStyle = '#24160b'; g.fillRect(9, 9, w - 18, h - 18);
      /* bingkai kertas matte kuning tua di dalam kaca */
      g.fillStyle = '#b9aa8a'; g.fillRect(12, 12, w - 24, h - 24);
      g.fillStyle = ['#7d705a', '#6b6a58', '#80684e', '#6f6455', '#756a50'][i];
      g.fillRect(17, 17, w - 34, h - 34);
      stain(g, 64, 114, 64, '20,12,6', .6);
      if (mode === 'empty') {
        stain(g, 64, 68, 36, '30,24,16', .52);
        speck(g, w, h, 180, .18);
        return;
      }
      const st = mode === 'stare';
      const P = [
        [[64, 58, 32, 'short']],
        [[44, 62, 22, 'short'], [84, 64, 22, 'long']],
        [[64, 58, 30, 'long']],
        [[38, 54, 19, 'short'], [88, 54, 19, 'long'], [62, 84, 17, 'short']],
        [[64, 60, 32, 'none']]
      ][i];
      g.save(); g.beginPath(); g.rect(17, 17, w - 34, h - 34); g.clip();
      P.forEach((p, k) => {
        g.fillStyle = ['#2d3440', '#4b2a22', '#3d3a26'][k];
        g.beginPath(); g.ellipse(p[0], p[1] + p[2] * 1.65, p[2] * 1.15, p[2], 0, 0, 7); g.fill();
        face(g, p[0], p[1], p[2], { hair: p[3], stare: st, look: -.05, skin: [168 - k * 12, 132 - k * 8, 100] });
      });
      g.restore();
      g.fillStyle = 'rgba(120,90,40,.18)'; g.fillRect(17, 17, w - 34, h - 34);
      for (let k = 0; k < 4; k++) stain(g, R(22, 106), R(22, 106), R(6, 15), '86,62,28', .22);
      speck(g, w, h, 200, .14);
    });
  }

  function painting(near) {
    return X(256, 128, (g, w, h) => {
      g.fillStyle = '#4e3318'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#8b6a37'; g.lineWidth = 3; g.strokeRect(5, 5, w - 10, h - 10);
      g.save(); g.beginPath(); g.rect(10, 10, w - 20, h - 20); g.clip();
      const s = g.createLinearGradient(0, 10, 0, 72); s.addColorStop(0, '#4f7386'); s.addColorStop(1, '#d8b47c');
      g.fillStyle = s; g.fillRect(10, 10, w, h);
      /* dua gunung kembar & matahari terbit khas lukisan ruang tamu */
      g.fillStyle = '#3c5761'; g.beginPath(); g.moveTo(16, 76); g.lineTo(80, 24); g.lineTo(128, 76); g.lineTo(182, 20); g.lineTo(246, 76); g.fill();
      g.fillStyle = '#2d444d'; g.beginPath(); g.moveTo(80, 24); g.lineTo(128, 76); g.lineTo(98, 76); g.fill();
      g.fillStyle = '#ecd068'; g.beginPath(); g.arc(130, 50, 10, 0, 7); g.fill();
      g.fillStyle = '#5a7834'; g.fillRect(0, 72, w, 60);
      g.fillStyle = '#8b9860'; g.beginPath(); g.moveTo(124, 72); g.lineTo(134, 72); g.lineTo(170, 128); g.lineTo(90, 128); g.fill();
      for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(20,40,10,.35)'; g.fillRect(0, 75 + i * 4.5, w, 1.5); }
      /* siluet pohon kelapa kecil di pinggir sawah */
      g.fillStyle = '#263419'; g.fillRect(42, 54, 3, 24); g.fillRect(212, 58, 3, 22);
      if (near) {
        g.fillStyle = '#090605';
        g.beginPath(); g.ellipse(132, 118, 25, 46, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(132, 64, 13, 17, 0, 0, 7); g.fill();
        g.fillStyle = '#ece3cc'; g.fillRect(125, 60, 4, 4); g.fillRect(136, 60, 4, 4);
      } else {
        g.fillStyle = '#120c0a'; g.fillRect(128, 70, 3, 9);
      }
      stain(g, 210, 24, 42, '60,42,16', .25); speck(g, w, h, 260, .12);
      g.restore();
    });
  }

  const PASARAN = ['LEGI', 'PAHING', 'PON', 'WAGE', 'KLIWON', 'LEGI', 'KLIWON'];
  function calendar(t) {
    return X(128, 128, (g, w, h) => {
      g.fillStyle = '#d3c8a8'; g.fillRect(0, 0, w, h);
      /* jepitan seng + tepi sobekan kalender harian */
      g.fillStyle = '#332d27'; g.fillRect(0, 0, w, 6);
      g.fillStyle = '#8b291d'; g.fillRect(0, 6, w, 24);
      g.fillStyle = '#efe4c8'; g.font = 'bold 15px serif'; g.textAlign = 'center'; g.fillText('MALAM KE', 64, 24);
      g.strokeStyle = 'rgba(0,0,0,.22)'; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(4, 33); g.lineTo(w - 4, 33); g.stroke(); g.setLineDash([]);
      g.fillStyle = t === 40 ? '#8c120d' : '#231911';
      g.font = 'bold 68px serif'; g.fillText(t, 64, 96);
      g.fillStyle = t === 40 ? 'rgba(130,22,16,.75)' : 'rgba(42,32,22,.62)';
      g.font = 'bold 11px serif'; g.fillText(t === 40 ? 'SELAMATAN' : PASARAN[(t - 1) % 7], 64, 117);
      if (t === 40) stain(g, 92, 86, 26, '110,18,12', .22);
      stain(g, 20, 110, 34, '96,74,36', .26); speck(g, w, h, 200, .18);
    });
  }

  function clock(g, w, h) {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#472a14'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill();
    g.strokeStyle = '#8b6d38'; g.lineWidth = 3; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.stroke();
    g.fillStyle = '#d0c4a2'; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.fill();
    stain(g, 74, 48, 38, '92,70,34', .22);
    g.fillStyle = '#1b120b';
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2, big = i % 3 === 0;
      g.fillRect(62 + Math.sin(a) * 41, 62 - Math.cos(a) * 41, big ? 5 : 3, big ? 5 : 3);
    }
    g.font = 'bold 12px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('12', 64, 30); g.fillText('3', 98, 65); g.fillText('6', 64, 100); g.fillText('9', 30, 65);
    speck(g, w, h, 120, .12);
  }

  function windowT(fig) {
    return X(128, 128, (g, w, h) => {
      g.fillStyle = '#0a141c'; g.fillRect(0, 0, w, h);
      stain(g, 88, 28, 52, '72,102,124', .52);
      g.fillStyle = '#04080a';
      for (let i = 0; i < 12; i++) g.fillRect(R(0, 128), R(34, 80), R(3, 10), 128);
      /* embun tipis dan garis hujan di kaca */
      for (let i = 0; i < 24; i++) { g.fillStyle = 'rgba(150,185,205,.09)'; g.fillRect(R(6, 122), R(6, 110), 1.5, R(8, 22)); }
      if (fig) {
        g.fillStyle = '#020303'; g.beginPath(); g.ellipse(64, 140, 38, 68, 0, 0, 7); g.fill();
        face(g, 64, 54, 30, { skin: [152, 148, 134], hair: 'long', stare: true, hcol: '#040303' });
      }
      g.fillStyle = '#47321e';
      for (const p of [0, 60, 120]) { g.fillRect(p, 0, 8, h); g.fillRect(0, p, w, 8); }
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(8, 8, w - 16, 2); g.fillRect(8, 68, w - 16, 2);
    });
  }

  function door(o = {}) {
    return X(128, 256, (g, w, h) => {
      planks(g, w, h, 5, o.red ? [104, 24, 16] : o.kitchen ? [76, 91, 83] : [92, 58, 32], true);
      for (const [y, q] of [[20, 88], [132, 100]]) {
        g.strokeStyle = 'rgba(0,0,0,.62)'; g.lineWidth = 4; g.strokeRect(18, y, 92, q);
        g.strokeStyle = 'rgba(255,220,170,.14)'; g.lineWidth = 2; g.strokeRect(22, y + 4, 84, q - 8);
      }
      /* pelat kunci kuningan tua + pegangan */
      const kx = o.flip ? 8 : 110;
      g.fillStyle = '#5c4924'; g.fillRect(kx - 2, 118, 12, 26);
      g.fillStyle = '#bfa158'; g.fillRect(kx, 124, 9, 14);
      g.fillStyle = '#120d08'; g.fillRect(kx + 3, 134, 3, 7);
      stain(g, 64, 252, 82, '0,0,0', .58); speck(g, w, h, 380, .24);
    });
  }

  function make() {
    T.wall = X(128, 128, (g, w, h) => wall(g, w, h));
    T.wallF = X(128, 128, (g, w, h) => wall(g, w, h, true));
    /* tegel kunci klasik 128x128 */
    T.floor = X(128, 128, (g, w, h) => {
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
        const x = a * 64, y = b * 64, d = (a + b) % 2;
        g.fillStyle = d ? '#897c5d' : '#7b3929'; g.fillRect(x, y, 64, 64);
        g.fillStyle = d ? '#5c291f' : '#a39470';
        g.beginPath(); g.moveTo(x + 32, y + 6); g.lineTo(x + 58, y + 32); g.lineTo(x + 32, y + 58); g.lineTo(x + 6, y + 32); g.fill();
        g.fillStyle = d ? '#b4a780' : '#36433b'; g.beginPath(); g.arc(x + 32, y + 32, 11, 0, 7); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); g.arc(x + 32, y + 32, 11, 0, 7); g.stroke();
        g.strokeStyle = 'rgba(0,0,0,.58)'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, 62, 62);
      }
      crack(g, 18, 22, 5, 6, 'rgba(18,12,8,.32)');
      stain(g, 64, 64, 52, '20,14,8', .18); speck(g, w, h, 460, .22);
    });
    T.ceil = X(128, 128, (g, w, h) => {
      planks(g, w, h, 5, [96, 86, 64], false);
      stain(g, 80, 40, 48, '38,24,8', .48); stain(g, 28, 96, 36, '30,20,8', .32);
      speck(g, w, h, 260, .2);
    });
    T.wood = wood([96, 60, 32]); T.dark = wood([58, 36, 22]);
    T.brass = X(32, 32, (g, w, h) => {
      const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#c8aa62'); q.addColorStop(.5, '#8e7135'); q.addColorStop(1, '#58431c');
      g.fillStyle = q; g.fillRect(0, 0, w, h); speck(g, w, h, 70, .2);
    });
    T.black = flat(9, 8, 8, .1); T.void = X(8, 8, (g) => { g.fillStyle = '#020202'; g.fillRect(0, 0, 8, 8); });
    T.sheet = cloth(150, 138, 118); T.red = cloth(112, 34, 28);
    T.batik = X(128, 128, (g, w, h) => {
      g.fillStyle = '#482a16'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
        g.fillStyle = (x + y) % 2 ? '#b38c4f' : '#1d120c';
        g.beginPath(); g.ellipse(x * 16 + 8, y * 16 + 8, 6.8, 3.2, .78, 0, 7); g.fill();
        g.fillStyle = '#d4b476'; g.fillRect(x * 16 + 7, y * 16 + 7, 2, 2);
      }
      g.strokeStyle = '#24140a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
      speck(g, w, h, 220, .2);
    });
    T.shroud = cloth(205, 200, 182);
    T.lamp = X(8, 8, g => { g.fillStyle = '#fff0c4'; g.fillRect(0, 0, 8, 8); });
    T.lampR = X(8, 8, g => { g.fillStyle = '#ff2a18'; g.fillRect(0, 0, 8, 8); });
    T.lampOff = flat(70, 68, 60);
    T.sand1 = flat(38, 60, 98); T.sand2 = flat(126, 84, 44); T.sand3 = flat(132, 40, 48); T.sandW = flat(40, 38, 34);
    T.wet = X(64, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.fillStyle = '#10100c';
      for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(32 + R(-16, 16), 32 + R(-14, 14), R(5, 13), R(4, 10), 0, 0, 7); g.fill(); }
    });
    T.photo = [0, 1, 2, 3, 4].map(i => photo(i));
    T.photoS = [0, 1, 2, 3, 4].map(i => photo(i, 'stare'));
    T.photoE = photo(0, 'empty');
    T.nenek = X(128, 128, (g, w, h) => {
      g.fillStyle = '#160f09'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#5c4628'; g.lineWidth = 3; g.strokeRect(7, 7, w - 14, h - 14);
      g.fillStyle = '#796f5a'; g.fillRect(12, 12, w - 24, h - 24);
      stain(g, 64, 114, 62, '18,12,6', .5);
      /* kerudung & kebaya Nenek */
      g.fillStyle = '#3b2b21'; g.beginPath(); g.ellipse(64, 118, 44, 34, 0, 0, 7); g.fill();
      g.fillStyle = '#d8d0bb'; g.beginPath(); g.ellipse(64, 74, 38, 46, 0, 0, 7); g.fill();
      face(g, 64, 66, 29, { hair: 'none', skin: [172, 138, 110] });
      g.fillStyle = 'rgba(110,82,36,.16)'; g.fillRect(12, 12, w - 24, h - 24);
      speck(g, w, h, 200, .15);
    });
    T.paint = painting(false); T.paintN = painting(true);
    T.cal = [1, 2, 3, 4, 5, 6, 7].map(calendar); T.cal40 = calendar(40);
    T.clock = X(128, 128, clock); T.hand = flat(20, 12, 8, .05);
    T.win = windowT(false); T.winF = windowT(true);
    T.doorF = door(); T.doorK = door({ kitchen: true }); T.doorR = door({ red: true }); T.doorX = door({ flip: true });
    T.mirror = X(128, 128, (g, w, h) => {
      g.fillStyle = '#4e3318'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#7c5d32'; g.lineWidth = 2; g.strokeRect(7, 7, w - 14, h - 14);
      const q = g.createLinearGradient(12, 12, 116, 116);
      q.addColorStop(0, '#364448'); q.addColorStop(.45, '#687b7d'); q.addColorStop(.55, '#526466'); q.addColorStop(1, '#1d2629');
      g.fillStyle = q; g.fillRect(12, 12, w - 24, h - 24);
      for (let i = 0; i < 16; i++) stain(g, R(12, 116), R(12, 116), R(6, 20), '10,10,8', .48);
      /* karat perak di pinggiran cermin tua */
      g.strokeStyle = 'rgba(18,16,12,.55)'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28);
      speck(g, w, h, 180, .14);
    });
    T.paper = X(128, 128, (g, w, h) => {
      g.fillStyle = '#cab98f'; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(72,96,118,.18)';
      for (let y = 20; y < 118; y += 11) g.fillRect(10, y, w - 20, 1);
      g.fillStyle = '#33231a';
      for (let y = 17; y < 112; y += 11) for (let x = 14; x < 108; x += R(6, 14)) g.fillRect(x, y + R(-1, 1), R(4, 10), 2.5);
      /* selotip cokelat di dua sudut atas */
      g.fillStyle = 'rgba(136,102,52,.55)';
      g.save(); g.translate(16, 12); g.rotate(-.6); g.fillRect(-14, -4, 28, 8); g.restore();
      g.save(); g.translate(112, 12); g.rotate(.55); g.fillRect(-14, -4, 28, 8); g.restore();
      stain(g, 98, 28, 38, '90,60,20', .45); speck(g, w, h, 180, .14);
    });
    T.hair = X(64, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 48; i++) { g.fillStyle = Math.random() < .5 ? '#0a0807' : '#1d1612'; g.fillRect(R(0, w), 0, R(1, 3), R(26, 64)); }
    });
    T.feet = X(64, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.fillStyle = '#15110b';
      for (const [x, y] of [[20, 18], [43, 46]]) {
        g.beginPath(); g.ellipse(x, y, 5, 10, 0, 0, 7); g.fill();
        for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x - 6 + i * 3, y - 12, 1.7, 0, 7); g.fill(); }
      }
    });
    T.handp = X(64, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.fillStyle = '#1b120b';
      for (const [x, y] of [[18, 24], [45, 40]]) {
        g.beginPath(); g.ellipse(x, y, 6, 7, 0, 0, 7); g.fill();
        for (let i = 0; i < 5; i++) { g.save(); g.translate(x, y); g.rotate(-.7 + i * .35); g.fillRect(-1, -19, 3, 15); g.restore(); }
        g.fillRect(x, y, 2, 24);
      }
    });
    T.eyes = X(64, 64, (g, w, h) => {
      g.fillStyle = '#020101'; g.fillRect(0, 0, w, h); g.fillStyle = '#cfc7ab';
      for (const x of [22, 42]) { g.beginPath(); g.ellipse(x, 30, 6, 4.5, 0, 0, 7); g.fill(); }
      g.fillStyle = '#000'; for (const x of [22, 42]) { g.beginPath(); g.arc(x, 30, 2, 0, 7); g.fill(); }
    });
    T.flower = flat(196, 186, 160); T.wilt = flat(26, 20, 16); T.leaf = flat(48, 72, 36); T.vase = flat(66, 88, 104);
    T.fridge = flat(142, 148, 138);
    T.tCloth = X(128, 128, (g, w, h) => {
      g.fillStyle = '#6f6857'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { g.fillStyle = rgb(0, 0, 0, R(.03, .14)); g.fillRect(R(0, w), R(-40, 80), R(1, 9), R(30, 110)); }
      for (let y = 0; y < h; y += 3) { g.fillStyle = rgb(0, 0, 0, R(0, .12)); g.fillRect(0, y, w, 1); }
      for (let i = 0; i < 16; i++) stain(g, R(0, w), R(h * .25, h), R(12, 34), '14,9,5', .7);
      stain(g, 64, 134, 80, '6,4,2', .95); speck(g, w, h, 400, .3);
    });
    T.tSkin = flat(116, 108, 90, .3);
    const jenazah = buka => X(128, 128, (g, w, h) => {
      g.fillStyle = '#8d8877'; g.fillRect(0, 0, w, h); speck(g, w, h, 700, .28);
      for (let i = 0; i < 16; i++) stain(g, R(36, 92), R(18, 118), R(5, 16), '44,38,28', .38);
      stain(g, 64, 22, 26, '20,16,12', .55); stain(g, 64, 124, 34, '16,12,8', .8);
      for (const k of [-1, 1]) { stain(g, 64 + k * 21, 84, 15, '14,10,8', .85); stain(g, 64 + k * 27, 60, 14, '20,14,10', .7); }
      for (const k of [-1, 1]) {
        const x = 64 + k * 12; stain(g, x, 56, buka ? 15 : 12, '4,2,2', 1);
        if (buka) {
          stain(g, x, 56, 12, '0,0,0', 1); g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, 56, 7, 8, k * .25, 0, 7); g.fill();
          g.fillStyle = '#b9b8a4'; g.beginPath(); g.arc(x - k * 1.5, 57, 1.5, 0, 7); g.fill();
        } else { g.strokeStyle = '#080504'; g.lineWidth = 2; g.beginPath(); g.arc(x, 52, 8, .5, 2.6); g.stroke(); }
      }
      g.strokeStyle = 'rgba(18,12,8,.5)'; g.lineWidth = 1;
      for (let i = 0; i < 18; i++) { const x = R(42, 86), y = R(24, 100); g.beginPath(); g.moveTo(x, y); g.lineTo(x + R(-5, 5), y + R(4, 14)); g.stroke(); }
      g.fillStyle = '#d6d2c2'; for (const x of [60, 68]) { g.beginPath(); g.arc(x, 75, 2.6, 0, 7); g.fill(); } stain(g, 64, 80, 8, '10,6,4', .6);
      if (buka) {
        stain(g, 64, 98, 19, '0,0,0', 1); g.fillStyle = '#020000'; g.beginPath(); g.ellipse(64, 98, 9, 15, 0, 0, 7); g.fill();
        g.fillStyle = '#7d745c'; for (const [x, y, q] of [[58, 85, 5], [63, 84, 3], [69, 85, 6], [60, 108, 4], [67, 109, 5]]) g.fillRect(x, y, 2, q);
      } else { g.fillStyle = '#0b0605'; g.fillRect(53, 93, 22, 2); stain(g, 64, 95, 11, '8,4,3', .6); }
    });
    T.jenazah = jenazah(false); T.jenazahB = jenazah(true);
    T.tFace = X(128, 128, (g, w, h) => {
      g.fillStyle = '#8f8670'; g.fillRect(0, 0, w, h); speck(g, w, h, 500, .25);
      for (let i = 0; i < 12; i++) stain(g, R(34, 94), R(20, 110), R(6, 18), '34,24,14', .4);
      for (const k of [-1, 1]) {
        stain(g, 64 + k * 12, 56, 15, '0,0,0', 1); g.fillStyle = '#000'; g.beginPath(); g.ellipse(64 + k * 12, 56, 7.5, 9.5, k * .2, 0, 7); g.fill();
        g.fillStyle = '#e6dfc4'; g.beginPath(); g.arc(64 + k * 11, 57, 1.9, 0, 7); g.fill();
      }
      stain(g, 64, 92, 18, '0,0,0', 1); g.fillStyle = '#050101'; g.beginPath(); g.ellipse(64, 92, 9.5, 17, 0, 0, 7); g.fill();
      g.fillStyle = '#a79a74';
      for (let i = 0; i < 6; i++) { g.fillRect(56.5 + i * 2.7, 77 + Math.abs(i - 2.5), 1.8, 5); g.fillRect(57 + i * 2.6, 101 - Math.abs(i - 2.5), 1.8, 5); }
      g.strokeStyle = 'rgba(20,10,4,.6)';
      for (let i = 0; i < 14; i++) { g.beginPath(); const x = R(44, 84); g.moveTo(x, R(30, 70)); g.lineTo(x + R(-6, 6), R(70, 120)); g.stroke(); }
    });
  }
  return { T, make, X };
})();
