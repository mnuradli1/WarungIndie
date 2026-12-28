'use strict';
/* Siluet wayang karangan. Setiap tokoh dipahat sekali ke kanvas kecil, lalu badan dan lengannya diputar saat bermain.
   Satuan: tinggi tokoh sekitar 300, titik nol di telapak kaki, menghadap kanan. */
const Way = (() => {
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, TNT = '#130904';
  function halus(g, p, tutup = true) { const n = p.length; g.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (tutup ? n : n - 1); i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n], q = b[2] || 0, r = c[2] || 0, A = tutup || i > 0 ? a : b, D = tutup || i < n - 2 ? d : c; const k1 = q ? 0 : 1 / 6, k2 = r ? 0 : 1 / 6; g.bezierCurveTo(b[0] + (c[0] - A[0]) * k1, b[1] + (c[1] - A[1]) * k1, c[0] - (D[0] - b[0]) * k2, c[1] - (D[1] - b[1]) * k2, c[0], c[1]); } if (tutup) g.closePath(); }
  const isi = (g, p) => { g.beginPath(); halus(g, p); g.fill(); };
  /* pahatan: titik, bulan sabit, dan garis cahaya */
  const titik = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const sabit = (g, x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.arc(0, 0, r, .25, Math.PI - .25); g.quadraticCurveTo(0, r * .35, r * .97, r * .25); g.fill(); g.restore(); };
  function deret(g, p, n, f) { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); for (let i = 0; i < n; i++) { const s = L[L.length - 1] * (n > 1 ? i / (n - 1) : .5); let k = 1; while (k < p.length - 1 && L[k] < s) k++; const u = (s - L[k - 1]) / (L[k] - L[k - 1] || 1), a = p[k - 1], b = p[k]; f(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0]), i); } }
  const garis = (g, p, w) => { g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); halus(g, p, false); g.stroke(); };

  /* pendar tipis kulit tembus cahaya blencong di pinggir siluet dan lubang tatahan */
  function lapisKulit(m) {
    const w = m.width, h = m.height, t = cvs(w, h), tg = t.getContext('2d');
    tg.drawImage(m, 0, 0);
    tg.globalCompositeOperation = 'source-in';
    tg.fillStyle = '#993e10';
    tg.fillRect(0, 0, w, h);
    const out = cvs(w, h), og = out.getContext('2d');
    og.globalAlpha = .24;
    for (const [dx, dy] of [[-1.2, 0], [1.2, 0], [0, -1.2], [0, 1.2], [0, -1.9]]) og.drawImage(t, dx, dy);
    og.globalAlpha = 1;
    og.drawImage(m, 0, 0);
    return out;
  }

  const T = {
    /* ksatria muda: ramping, menunduk, sanggul melengkung */
    jaka: { bahu: [[30, -196], [-22, -198]], len: [58, 62], teb: 6.5, badan(g, L) {
      isi(g, [[4, -126], [26, -86], [30, -46], [34, -14], [56, -6], [60, 0, 1], [18, 0, 1], [18, -44], [6, -84]]); isi(g, [[-10, -126], [-26, -84], [-40, -44], [-50, -13], [-26, -5], [-24, 0, 1], [-68, 0, 1], [-62, -40], [-42, -92]]);
      isi(g, [[-14, -150], [-44, -140], [-78, -112], [-96, -72], [-116, -54], [-96, -46], [-104, -22], [-82, -30], [-72, -12], [-60, -40], [-40, -66], [-6, -92], [24, -104], [20, -150]]); isi(g, [[8, -146], [22, -120], [30, -84], [44, -62], [24, -58], [12, -88]]);
      isi(g, [[-13, -146], [-20, -170], [-36, -196], [-28, -211], [0, -213], [28, -206], [38, -194], [22, -172], [16, -146]]); isi(g, [[-2, -206], [10, -222], [26, -234], [34, -222], [24, -206], [18, -200]]);
      L(); deret(g, [[-20, -140], [-56, -118], [-80, -80], [-92, -46]], 9, (x, y, a) => sabit(g, x, y, 5, a + 1.2)); deret(g, [[-14, -128], [-46, -106], [-66, -74], [-74, -36]], 8, (x, y, a) => sabit(g, x, y, 4.2, a + 1.2)); deret(g, [[-6, -114], [-36, -92], [-54, -62]], 6, (x, y) => titik(g, x, y, 1.9)); g.strokeStyle = '#000'; garis(g, [[-14, -146], [2, -142], [18, -146]], 2.4); garis(g, [[-15, -152], [2, -148], [17, -152]], 1.6);
      deret(g, [[-22, -204], [-6, -190], [10, -190], [28, -201]], 8, (x, y) => titik(g, x, y, 1.9)); deret(g, [[-16, -206], [0, -198], [20, -203]], 6, (x, y) => titik(g, x, y, 1.3)); deret(g, [[20, -108], [26, -84], [34, -66]], 5, (x, y) => titik(g, x, y, 1.6)); garis(g, [[-52, -20], [-42, -18]], 2); garis(g, [[22, -20], [33, -18]], 2);
    } },
    /* putri: kain sampai tanah, rambut terurai, menunduk */
    lirih: { bahu: [[22, -178], [-16, -180]], len: [54, 58], teb: 5.4, badan(g, L) {
      isi(g, [[-16, -136], [-24, -96], [-30, -50], [-46, -12], [-84, -4], [-96, 0, 1], [30, 0, 1], [38, -8], [20, -20], [20, -70], [16, -136]]); isi(g, [[-10, -140], [-32, -120], [-46, -84], [-58, -60], [-42, -58], [-30, -84]]);
      isi(g, [[-13, -134], [-14, -158], [-28, -180], [-20, -194], [2, -196], [24, -190], [30, -178], [18, -158], [15, -134]]); isi(g, [[-2, -190], [8, -206], [22, -218], [30, -206], [18, -188]]);
      isi(g, [[36, -244], [20, -252], [0, -246], [-10, -230], [-26, -238], [-40, -228], [-38, -208], [-24, -200], [-28, -170], [-40, -130], [-34, -108], [-22, -140], [-10, -180], [4, -204], [18, -222], [44, -236]]);
      L(); for (let k = 0; k < 6; k++) deret(g, [[-20 - k * 2, -120 + k * 19], [16, -118 + k * 19]], 5, (x, y, a, i) => (i + k) % 2 ? titik(g, x, y, 2) : sabit(g, x, y, 3.6, 0)); deret(g, [[-78, -8], [-40, -10], [24, -10]], 13, (x, y) => titik(g, x, y, 1.6)); g.strokeStyle = '#000'; garis(g, [[-14, -138], [1, -134], [16, -138]], 2.2); garis(g, [[-13, -160], [2, -156], [17, -161]], 1.6); deret(g, [[-16, -188], [0, -174], [20, -186]], 7, (x, y) => titik(g, x, y, 1.6)); deret(g, [[-2, -240], [-24, -228], [-28, -210]], 5, (x, y, a) => sabit(g, x, y, 3.2, a)); deret(g, [[-30, -186], [-34, -150], [-34, -124]], 6, (x, y) => titik(g, x, y, 1.3));
    } },
    /* raja raksasa: tambun, taring, mata bulat, rambut meledak */
    murka: { bahu: [[48, -204], [-46, -208]], len: [66, 66], teb: 11, badan(g, L) {
      isi(g, [[0, -116], [40, -92], [62, -48], [58, -16], [92, -10], [100, 0, 1], [30, 0, 1], [26, -46], [0, -74]]); isi(g, [[0, -116], [-46, -100], [-78, -56], [-78, -16], [-46, -10], [-40, 0, 1], [-108, 0, 1], [-112, -52], [-74, -112]]); isi(g, [[-40, -146], [-86, -140], [-122, -104], [-148, -92], [-124, -76], [-134, -44], [-104, -58], [-72, -78], [20, -84], [56, -110], [52, -150]]);
      isi(g, [[-42, -140], [-58, -176], [-62, -206], [-40, -226], [4, -230], [46, -222], [64, -200], [72, -168], [58, -136], [10, -124]]); isi(g, [[0, -222], [14, -240], [52, -238], [56, -214]]);
      L(); g.strokeStyle = '#000'; deret(g, [[-44, -204], [-20, -186], [20, -184], [54, -200]], 11, (x, y) => titik(g, x, y, 2.6)); deret(g, [[-34, -212], [0, -200], [44, -210]], 9, (x, y) => titik(g, x, y, 1.8)); garis(g, [[-44, -142], [6, -128], [60, -140]], 3); garis(g, [[-46, -152], [6, -138], [64, -150]], 1.8); deret(g, [[-50, -130], [-94, -108], [-120, -66]], 8, (x, y, a) => sabit(g, x, y, 5.5, a + 1.2)); deret(g, [[-40, -118], [-76, -96], [-98, -68]], 6, (x, y, a) => sabit(g, x, y, 4.5, a + 1.2)); deret(g, [[-20, -106], [16, -100], [46, -114]], 7, (x, y) => titik(g, x, y, 2)); garis(g, [[-104, -20], [-84, -18]], 2.6); garis(g, [[34, -20], [54, -18]], 2.6);
    } },
    /* abdi jenaka: jangkung, bungkuk, jambul kecil */
    garing: { bahu: [[26, -170], [-10, -176]], len: [62, 60], teb: 6, badan(g, L) {
      isi(g, [[4, -92], [22, -60], [22, -16], [52, -8], [56, 0, 1], [8, 0, 1], [6, -52]]); isi(g, [[-10, -92], [-28, -58], [-28, -16], [-4, -8], [-2, 0, 1], [-46, 0, 1], [-44, -58]]); isi(g, [[-22, -112], [-44, -88], [-48, -50], [-30, -42], [0, -52], [26, -44], [32, -84], [26, -112]]);
      isi(g, [[-22, -106], [-30, -140], [-26, -170], [-10, -188], [14, -188], [34, -172], [48, -140], [50, -116], [26, -102]]); isi(g, [[4, -184], [20, -206], [40, -208], [36, -184]]);
      L(); g.strokeStyle = '#000'; garis(g, [[-24, -112], [4, -106], [30, -112]], 2.4); for (let k = 0; k < 3; k++) deret(g, [[-34 + k * 4, -92 + k * 15], [26, -92 + k * 15]], 6, (x, y) => { g.save(); g.translate(x, y); g.rotate(.78); g.fillRect(-2.4, -2.4, 4.8, 4.8); g.restore(); }); titik(g, 36, -134, 2.4); deret(g, [[-14, -178], [6, -168], [28, -172]], 6, (x, y) => titik(g, x, y, 1.6));
    } }
  };
  /* wajah menyamping: dahi dan hidung satu garis, mata sipit terbuka, bibir kecil */
  const mata = (g, x, y, l, a, bulat) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); if (bulat) g.arc(0, 0, l, 0, 7); else { g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * .62, l * 1.15, l * .12); g.quadraticCurveTo(0, l * .42, -l, 0); } g.fill(); g.globalCompositeOperation = 'source-over'; titik(g, bulat ? l * .2 : l * .15, bulat ? 0 : -l * .06, bulat ? l * .42 : l * .24); g.globalCompositeOperation = 'destination-out'; g.restore(); };
  const KEP = {
    jaka(g, L) {
      isi(g, [[20, -216], [14, -236], [18, -258], [34, -266, 1], [50, -254], [83, -229, 1], [64, -231, 1], [68, -225], [60, -222, 1], [65, -217], [58, -214], [60, -206], [48, -202], [32, -210]]);
      isi(g, [[22, -222], [4, -234], [-8, -258], [-2, -290], [22, -310], [48, -302], [54, -282], [40, -276], [38, -290], [24, -294], [12, -276], [18, -262], [44, -268], [52, -256], [32, -250]]); isi(g, [[4, -236], [-16, -230], [-26, -212], [-42, -206], [-24, -200], [-6, -210], [12, -224]]); isi(g, [[38, -264], [46, -278, 1], [52, -262]]);
      L(); g.strokeStyle = '#000'; mata(g, 50, -238, 9, .5); garis(g, [[38, -250], [50, -249], [62, -241]], 1.7); garis(g, [[30, -258], [42, -260], [52, -253]], 1.6); garis(g, [[54, -221], [47, -223]], 1.4); deret(g, [[10, -242], [0, -262], [8, -286], [28, -302]], 9, (x, y, a) => sabit(g, x, y, 3.4, a)); g.beginPath(); g.arc(30, -232, 4.6, 0, 7); g.lineWidth = 2; g.stroke(); titik(g, 32, -221, 1.7); deret(g, [[2, -232], [-14, -222], [-26, -208]], 5, (x, y) => titik(g, x, y, 1.5));
    },
    lirih(g, L) {
      isi(g, [[22, -198], [16, -218], [20, -238], [34, -247, 1], [48, -236], [76, -209, 1], [59, -212, 1], [62, -206], [54, -204, 1], [58, -199], [52, -197], [52, -190], [41, -187], [30, -193]]); isi(g, [[16, -240], [20, -258], [30, -250], [38, -262, 1], [44, -246], [54, -240, 1], [46, -234], [28, -242]]);
      L(); g.strokeStyle = '#000'; mata(g, 45, -219, 8, .62); garis(g, [[36, -231], [46, -230], [56, -221]], 1.5); garis(g, [[24, -240], [36, -242], [48, -234]], 1.6); garis(g, [[49, -203], [42, -205]], 1.3); g.beginPath(); g.arc(26, -214, 4.4, 0, 7); g.lineWidth = 2; g.stroke(); titik(g, 27, -204, 1.6); titik(g, 27, -199, 1.3);
    },
    murka(g, L) {
      isi(g, [[20, -258], [0, -274], [-30, -276], [-58, -258], [-50, -246], [-76, -230], [-60, -220], [-84, -196], [-62, -192], [-74, -166], [-44, -176], [-20, -204], [10, -226]]);
      isi(g, [[4, -226], [0, -256], [12, -282], [42, -292], [66, -284], [78, -272], [74, -264], [92, -272], [108, -262], [106, -248], [90, -245], [102, -240], [98, -233, 1], [80, -231, 1], [100, -222], [94, -210], [72, -206], [40, -210]]); isi(g, [[2, -278], [6, -300], [0, -312, 1], [18, -306], [22, -326], [36, -342, 1], [46, -324], [50, -304], [68, -306, 1], [62, -288], [70, -280], [36, -290]]);
      L(); g.strokeStyle = '#000'; mata(g, 60, -260, 10, 0, 1); garis(g, [[42, -270], [54, -278], [74, -276]], 2.4); g.beginPath(); g.moveTo(58, -236); g.quadraticCurveTo(76, -240, 96, -236); g.lineTo(90, -226); g.quadraticCurveTo(72, -224, 58, -236); g.fill(); g.globalCompositeOperation = 'source-over'; for (const [x, y, h] of [[86, -227, -15], [70, -237, 11], [78, -238, 6]]) { g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 1, y + h); g.lineTo(x + 4, y); g.fill(); } g.globalCompositeOperation = 'destination-out'; garis(g, [[92, -254], [98, -252]], 2); garis(g, [[4, -278], [34, -284], [68, -278]], 2.4); deret(g, [[8, -290], [34, -298], [60, -292]], 6, (x, y) => titik(g, x, y, 2.4)); deret(g, [[24, -312], [36, -330], [44, -312]], 5, (x, y) => titik(g, x, y, 1.8)); g.beginPath(); g.arc(22, -246, 7, 0, 7); g.lineWidth = 2.6; g.stroke(); for (let k = 0; k < 4; k++) garis(g, [[6 - k * 6, -262 + k * 14], [-24 - k * 4, -258 + k * 16], [-50 - k * 2, -240 + k * 18]], 1.8);
    },
    garing(g, L) {
      isi(g, [[20, -190], [12, -212], [18, -236], [38, -246], [56, -238], [60, -230], [82, -230], [94, -220], [84, -211], [66, -214, 1], [70, -207], [62, -204, 1], [76, -199], [70, -190], [54, -190], [40, -184]]); isi(g, [[26, -240], [16, -258], [24, -280], [30, -262], [42, -270, 1], [40, -242]]);
      L(); g.strokeStyle = '#000'; mata(g, 48, -224, 6.5, 0, 1); garis(g, [[36, -236], [47, -240], [58, -234]], 1.8); garis(g, [[64, -204], [54, -204], [46, -208]], 1.7); garis(g, [[82, -219], [87, -218]], 1.6); titik(g, 26, -214, 3); garis(g, [[22, -243], [34, -246], [44, -243]], 1.8);
    }
  };
  function lengan(L, w, atas) {
    const m = cvs(L + 60, 64), g = m.getContext('2d'); g.translate(20, 32); g.fillStyle = TNT;
    if (atas) {
      isi(g, [[-w, -w * .7], [L * .4, -w * 1.02], [L + w * .6, -w * .7], [L + w * .6, w * .7], [L * .4, w], [-w, w * .8]]);
      g.globalCompositeOperation = 'destination-out'; deret(g, [[L * .3, -w], [L * .3, w]], 3, (x, y) => titik(g, x, y, 1.3)); titik(g, L, 0, 1.6);
    } else {
      isi(g, [[-w * .8, -w * .7], [L * .5, -w * .7], [L * .8, -w * .55], [L * .8, w * .55], [L * .5, w * .7], [-w * .8, w * .7]]);
      isi(g, [[L * .76, -w * .7], [L * .95, -w * 1.1], [L * 1.18, -w * .9], [L * 1.5, -w * .55, 1], [L * 1.2, -w * .2], [L * 1.44, w * .45, 1], [L * 1.14, w * .42], [L * 1.26, w * 1.15, 1], [L * 1.02, w * .9], [L * .8, w * .8]]);
      g.globalCompositeOperation = 'destination-out'; g.fillRect(L * .66, -w, 2, w * 2); g.fillRect(L * .72, -w, 1.4, w * 2);
    }
    return lapisKulit(m);
  }
  /* wajah menghadap penonton: dalam wayang semua tokoh menyamping, jadi yang menatap lurus itu salah */
  const menatap = (g, id) => muka(g, ...{ murka: [26, -250, 33], lirih: [24, -218, 24], garing: [30, -214, 24], jaka: [24, -238, 25] }[id]);
  function muka(g, x, y, r) {
    g.fillStyle = TNT; isi(g, [[x - r * .5, y + r * 1.6], [x - r * 1.5, y + r * 2.3], [x - r * 1.35, y + r * .4], [x - r * 1.2, y - r * .9], [x, y - r * 1.75], [x + r * 1.2, y - r * .9], [x + r * 1.35, y + r * .4], [x + r * 1.5, y + r * 2.3], [x + r * .5, y + r * 1.6]]);
    for (let i = 0; i < 7; i++) { const a = (i - 3) / 3; isi(g, [[x + a * r - 3, y - r * 1.2], [x + a * r * 1.25, y - r * (1.9 + .35 * Math.cos(i * 2.6)), 1], [x + a * r + 3, y - r * 1.2]]); }
    g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; garis(g, [[x - r * .5, y + r * 1.25], [x - r * .88, y + r * .25], [x - r * .74, y - r * .75], [x - r * .1, y - r * 1.15], [x + r * .7, y - r * .82], [x + r * .86, y + r * .2], [x + r * .5, y + r * 1.25]], 1.3);
    for (const [q, dy, a, b] of [[-1, 0, .27, .1], [1, -.09, .22, .15]]) { g.beginPath(); g.moveTo(x + q * r * (.42 - a), y + r * (dy - .1)); g.quadraticCurveTo(x + q * r * .42, y + r * (dy - .2 - b * 1.6), x + q * r * (.42 + a), y + r * (dy - .22)); g.quadraticCurveTo(x + q * r * .42, y + r * (dy - .1 + b), x + q * r * (.42 - a), y + r * (dy - .1)); g.fill(); garis(g, [[x + q * r * .2, y + r * (dy + .06)], [x + q * r * .5, y + r * (dy + .13)], [x + q * r * .7, y + r * (dy + .02)]], 1); }
    garis(g, [[x - r * .02, y - r * .05], [x - r * .09, y + r * .3], [x + r * .06, y + r * .33]], 1.2);
    g.beginPath(); g.moveTo(x - r * .3, y + r * .5); g.quadraticCurveTo(x + r * .02, y + r * .42, x + r * .34, y + r * .54); g.quadraticCurveTo(x + r * .3, y + r * 1.24, x + r * .04, y + r * 1.32); g.quadraticCurveTo(x - r * .26, y + r * 1.2, x - r * .3, y + r * .5); g.fill();
    g.globalCompositeOperation = 'source-over'; titik(g, x - r * .4, y - r * .15, r * .055); titik(g, x + r * .45, y - r * .24, r * .07); for (let i = 0; i < 6; i++) { const X = x + r * (-.24 + i * .1), h = r * [.16, .28, .12, .22, .3, .14][i]; g.beginPath(); g.moveTo(X - r * .035, y + r * .44); g.lineTo(X, y + r * .5 + h); g.lineTo(X + r * .04, y + r * .44); g.fill(); }
  }
  const S = {};
  function buat(id, t) {
    const k = id + (t ? '!' : ''); if (S[k]) return S[k];
    const d = T[id], m = cvs(300, 360), g = m.getContext('2d');
    g.translate(150, 345); g.fillStyle = TNT;
    const L = () => { g.globalCompositeOperation = 'destination-out'; };
    d.badan(g, L); g.globalCompositeOperation = 'source-over'; g.fillStyle = TNT;
    t ? menatap(g, id) : KEP[id](g, L);
    return S[k] = { c: lapisKulit(m), a: lengan(d.len[0], d.teb, 1), b: lengan(d.len[1], d.teb, 0), d };
  }
  /* p: {x, y, s, hadap 1/-1, miring, a1, b1, a2, b2, gapit, tatap, alfa, jauh, getar, lentur, hentak} */
  function gambar(g, id, p) {
    const w = buat(id, p.tatap), d = w.d, h = p.hadap || 1, gt = p.getar || 0;
    const fl = p.lentur || 0, hk = p.hentak || 0;
    const drawBody = (sx, sy, ox, oy, alfa, gap) => {
      g.save(); g.globalAlpha = alfa; g.translate(p.x + ox, p.y + oy + hk); g.scale(h * sx, sy);
      if (gap) {
        g.strokeStyle = '#1b0d06'; g.lineCap = 'round'; g.lineWidth = 3.8;
        g.beginPath(); g.moveTo(-2, -112); g.quadraticCurveTo(-7 + fl * 13, -10, -1 + fl * 4, 76); g.stroke();
        g.lineWidth = 1.6; g.beginPath(); g.moveTo(-2, -112); g.quadraticCurveTo(-3 - fl * 5, -180, 6 - fl * 7, -220); g.stroke();
      }
      g.rotate((p.miring || 0) + gt * .035 + fl * .028);
      const lg = (i, a, b) => {
        const [bx, by] = d.bahu[i]; g.save(); g.translate(bx, by); g.rotate(a + gt * (i ? -.06 : .08) + fl * (i ? -.045 : .06));
        g.drawImage(w.a, -20, -32); g.translate(d.len[0], 0); g.rotate(b - a); g.drawImage(w.b, -20, -32);
        if (gap) {
          const hx = d.len[1] * .95, af = fl * (i ? .7 : 1.15); g.translate(hx, 0); g.rotate(-b - (p.miring || 0));
          g.strokeStyle = 'rgba(26,13,6,.62)'; g.lineWidth = 1.7;
          g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-6 + af * 14, 95, -22 + af * 22, 232); g.stroke();
        }
        g.restore();
      };
      lg(1, p.a2, p.b2); g.drawImage(w.c, -150, -345); lg(0, p.a1, p.b1); g.restore();
    };
    /* bayangan lembut saat wayang menjauh dari kain ke arah blencong */
    if (p.jauh > .05) {
      const dx = (p.x - 480) * .04 * p.jauh, dy = 8 * p.jauh, sc = p.s * (1 + .05 * p.jauh);
      drawBody(sc, sc, dx, dy, (p.alfa ?? .95) * .22 * p.jauh, false);
    }
    drawBody(p.s, p.s, gt * 1.4, 0, p.alfa ?? .95, p.gapit !== 0);
  }
  /* kayon: daun runcing berisi pohon, gapura, dan dua sayap */
  let KY = null;
  function kayon() {
    if (KY) return KY; const m = cvs(240, 380), g = m.getContext('2d'); g.translate(120, 360); g.fillStyle = TNT;
    isi(g, [[0, -350, 1], [14, -300], [44, -250], [82, -190], [92, -130], [70, -84], [40, -70], [46, -30], [40, 0, 1], [-40, 0, 1], [-46, -30], [-40, -70], [-70, -84], [-92, -130], [-82, -190], [-44, -250], [-14, -300]]);
    g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000';
    for (const q of [-1, 1]) {
      deret(g, [[q * 6, -322], [q * 20, -284], [q * 52, -228], [q * 78, -178], [q * 82, -130], [q * 62, -94]], 26, (x, y, a) => sabit(g, x, y, 4.2, a + (q > 0 ? -1.57 : 1.57)));
      garis(g, [[q * 3, -90], [q * 6, -170], [q * 3, -300]], 1.8);
      for (let i = 0; i < 6; i++) {
        const y = -128 - i * 30, l = [58, 60, 52, 40, 26, 14][i]; garis(g, [[q * 7, y], [q * l * .5, y - 14], [q * l, y - 8]], 2);
        for (let j = 1; j < 5; j++) { const u = j / 4.6; g.save(); g.translate(q * l * u, y - 12 - Math.sin(u * 3) * 6); g.rotate(q * (.7 - u)); g.beginPath(); g.ellipse(0, -5, 2.2, 6, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 9, 1.8, 5, 0, 0, 7); g.fill(); g.restore(); }
      }
      garis(g, [[q * 20, -100], [q * 44, -104], [q * 60, -122], [q * 54, -136]], 2.4); garis(g, [[q * 22, -108], [q * 40, -112], [q * 50, -124]], 1.6); garis(g, [[q * 34, -6], [q * 38, -34], [q * 32, -62]], 2);
    }
    g.beginPath(); g.moveTo(-18, -8); g.lineTo(-18, -54); g.lineTo(0, -76); g.lineTo(18, -54); g.lineTo(18, -8); g.closePath(); g.lineWidth = 2.6; g.stroke(); g.fillRect(-1, -52, 2, 44);
    for (const q of [-1, 1]) { titik(g, q * 6, -30, 1.8); g.fillRect(q * 9 - 4, -46, 8, 2); g.fillRect(q * 9 - 4, -14, 8, 2); }
    for (let i = 0; i < 3; i++) g.fillRect(-26 - i * 2, -5, 1, 1); titik(g, 0, -88, 4);
    return KY = lapisKulit(m);
  }
  /* siluet halus tangan dalang menggenggam cempala kayu di dekat pinggir debog kiri bawah */
  let CM = null;
  function cempala() {
    if (CM) return CM;
    const m = cvs(160, 130), g = m.getContext('2d');
    g.translate(36, 108); g.fillStyle = TNT;
    /* gagang dan kepala cempala kayu */
    isi(g, [[-12, -4], [10, -24], [38, -40], [54, -56], [68, -68, 1], [86, -54, 1], [76, -36], [52, -30], [22, -12], [-4, 4, 1]]);
    /* pergelangan, punggung tangan, dan jari dalang yang melingkar di pinggang cempala */
    isi(g, [[-34, 22], [-18, 2], [2, -16], [14, -36], [28, -42], [38, -32], [44, -18], [32, -4], [14, 6], [-10, 22]]);
    isi(g, [[12, -32], [22, -46, 1], [34, -40], [26, -24]]);
    /* celah tipis buku jari dan alur bubutan kayu cempala */
    g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000';
    garis(g, [[14, -28], [26, -22], [34, -14]], 1.6);
    garis(g, [[8, -18], [20, -12], [28, -5]], 1.4);
    garis(g, [[46, -46], [56, -34]], 1.8);
    garis(g, [[52, -51], [62, -39]], 1.4);
    titik(g, 66, -53, 1.8);
    return CM = lapisKulit(m);
  }
  return { cvs, gambar, kayon, cempala, muka, buat, halus, isi, T, TNT };
})();
