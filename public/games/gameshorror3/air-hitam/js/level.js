'use strict';
/* ============================================================================
   LEVEL - PLTA "KARANG HITAM" (AIR HITAM)
   Denah di kisi 1.25 m (sub-sel): lantai dasar + plafon. Panggung dan tangga
   ditumpuk sebagai bidang (plats). Semua kueri (floor, ceil, collide, los,
   route) membaca data yang sama, jadi apa yang dilihat = apa yang ditabrak.
   Butuh engine.js. Arah: yaw benda = arah hadapnya; pemain berdiri di depannya.
   ========================================================================== */
const Level = (() => {
  const C = 2.5, S = 1.25, W = 32, H = 25, W2 = W * 2, H2 = H * 2, PI = Math.PI, STAGES = [.35, .95, 1.55, 2.15];
  const STEP = .55, SWIM = .8; /* langkah naik pemain; kedalaman minimum makhluk */
  const cell = new Uint8Array(W2 * H2), base = new Float32Array(W2 * H2).fill(99), top = new Float32Array(W2 * H2).fill(-99);
  const sx = (x, z) => x >= 0 && z >= 0 && x < W2 && z < H2 ? z * W2 + x : -1;
  /* nama, dinding atas, lantai */
  const ZN = [['AULA TURBIN', 'conc', 'floor'], ['RUANG KENDALI', 'tile', 'lino'], ['TANGGA KENDALI', 'conc', 'floor'], ['GUDANG', 'conc', 'floor'], ['LORONG ARSIP', 'conc', 'lino'], ['SARINGAN SAMPAH', 'conc', 'floor'], ['LORONG PIPA', 'conc', 'floor'], ['TEROWONGAN MASUK', 'conc', 'slime'], ['LORONG KABEL', 'conc', 'floor'], ['RUANG TRAFO', 'conc', 'floor'], ['LORONG SELATAN', 'conc', 'floor'], ['KANAL BUANG', 'conc', 'floor'], ['GORONG-GORONG', 'slime', 'slime'], ['BILIK UDARA', 'conc', 'slime'], ['RUANG POMPA', 'conc', 'floor'], ['MENARA SURJA', 'conc', 'grate'], ['PUNCAK BENDUNGAN', 'conc', 'floor']];
  const AULA = 0, KEND = 1, TANG = 2, GUD = 3, ARS = 4, SAR = 5, PIPA = 6, MASUK = 7, KABEL = 8, TRAFO = 9, SEL = 10, BUANG = 11, GOR = 12, BILIK = 13, POMPA = 14, MENARA = 15, PUNCAK = 16;
  /* isi persegi (satuan sel 2.5 m; .5 boleh) */
  const zoneRects = [];
  const room = (zn, x0, z0, x1, z1, f, c) => { zoneRects.push({ name: ZN[zn][0], x0: x0 * C, z0: z0 * C, x1: x1 * C, z1: z1 * C }); for (let z = z0 * 2; z < z1 * 2; z++) for (let x = x0 * 2; x < x1 * 2; x++) { const k = sx(x, z); cell[k] = zn + 1; base[k] = f; top[k] = c; } };
  const DEEP = -2.2, SIP = -1.9;
  room(AULA, 10, 7, 24, 16, 0, 9); room(KEND, 12, 3, 18, 6, 1.9, 4.9); room(KEND, 13, 6, 17, 7, 2.8, 4.3); /* jendela ke aula */
  room(KEND, 18, 4, 19, 5, 1.9, 4.3); room(TANG, 19, 3, 20, 7, 0, 4.9); room(GUD, 3, 2, 9, 6, .7, 3.7); room(ARS, 9, 4, 12, 5, .7, 4.4); room(GUD, 5, 6, 6, 7, .7, 3.1);
  room(SAR, 2, 7, 8, 14, 0, 7); room(PIPA, 8, 8, 10, 9, 0, 2); room(MASUK, 8, 11, 10, 13, DEEP, 2); room(MASUK, 0, 10, 2, 13, DEEP, 2);
  room(KABEL, 22, 5, 23, 7, -.4, 1.45); room(KABEL, 23, 5, 25, 6, -.4, 1.45); room(TRAFO, 25, 2, 31, 8, 0, 5);
  room(SEL, 8, 17, 17, 18, 0, 2.7); room(SEL, 12, 16, 13, 17, 0, 2.6); room(BUANG, 17, 17, 26, 23, 0, 5); room(BUANG, 23, 16, 24, 17, 0, 2.6); room(BUANG, 20, 16, 22, 17, DEEP, 2);
  room(GOR, 10, 18, 11, 22, SIP, 0); room(BILIK, 9, 22, 11, 24, SIP, 3); room(GOR, 5, 23, 9, 24, SIP, 0); room(POMPA, 1, 17, 5, 24, 0, 4.5); room(GOR, 3, 14, 4, 17, DEEP, 0);
  const dig = (x0, z0, x1, z1, f) => { for (let z = z0 * 2; z < z1 * 2; z++) for (let x = x0 * 2; x < x1 * 2; x++) base[sx(x, z)] = f; };
  dig(10, 11, 22, 13, DEEP); dig(20, 13, 22, 16, DEEP); /* kanal di aula */
  dig(2, 9, 6, 14, DEEP); dig(6, 11, 8, 13, DEEP); /* kolam saringan */
  dig(19, 17, 23, 21, DEEP); /* kolam kanal buang */
  dig(10, 17.5, 11, 18, SIP); dig(4, 23, 5, 24, SIP); dig(2, 17, 4, 19, DEEP); /* lubang selam, bak pompa */
  /* kantong udara: kubah kecil di plafon lorong yang terendam. y = permukaan air di dalam kubah */
  const pockets = [{ x: 25.625, z: 50.625, y: .1 }, { x: 16.875, z: 58.125, y: .1 }, { x: 55.625, z: 13.125, y: 1.55 }];
  for (const p of pockets) { const k = sx(Math.floor(p.x / S), Math.floor(p.z / S)); top[k] = p.y + .62; p.r = .62; }

  /* --- panggung, tangga: h tetap, atau h0->h1 lurus sepanjang sumbu --- */
  const plats = [], pidx = Array.from({ length: W * H }, () => []);
  const plat = (x0, z0, x1, z1, k, h, h1, ax) => { const p = { x0, z0, x1, z1, h0: h, h1: h1 === undefined ? h : h1, ax: ax || '', k }; plats.push(p); for (let j = Math.floor(z0 / C); j <= Math.floor((z1 - .001) / C); j++) for (let i = Math.floor(x0 / C); i <= Math.floor((x1 - .001) / C); i++) pidx[j * W + i].push(p); return p; };
  const pH = (p, x, z) => p.ax === 'x' ? p.h0 + (p.h1 - p.h0) * (x - p.x0) / (p.x1 - p.x0) : p.ax === 'z' ? p.h0 + (p.h1 - p.h0) * (z - p.z0) / (p.z1 - p.z0) : p.h0;
  /* aula: panggung generator bertingkat, jembatan, panggung pintu cerobong */
  plat(27, 20, 33, 26, 'gen', .7); plat(35.5, 20, 41.5, 26, 'gen', 1.3); plat(44, 20, 50, 26, 'gen', 1.9);
  plat(25.5, 22, 27, 24, 'step', 0, .7, 'x'); plat(33, 22, 35.5, 23.5, 'bridge', .7, 1.3, 'x'); plat(41.5, 22, 44, 23.5, 'bridge', 1.3, 1.9, 'x');
  plat(57, 23.5, 60, 29, 'exit', 2.6); plat(36.5, 38, 44, 40, 'walk', 1.9); plat(33, 38.5, 36.5, 40, 'step', 0, 1.9, 'x');
  /* tangga ruang kendali, lorong arsip */
  plat(47.5, 7.5, 50, 12.5, 'solid', 1.9); plat(47.5, 12.5, 50, 16.5, 'step', 1.9, 0, 'z'); plat(24, 10, 27.5, 12.5, 'step', .7, 1.9, 'x'); plat(27.5, 10, 30, 12.5, 'solid', 1.9);
  /* saringan sampah */
  plat(5, 17.5, 20, 20, 'walk', .7); plat(17.5, 20, 20, 21.25, 'step', .7, 0, 'z'); plat(15, 32.5, 17, 35, 'walk', .7); plat(17, 32.5, 18, 35, 'step', .7, 1.3, 'x'); plat(18, 32.5, 20, 35, 'walk', 1.3);
  /* trafo */
  plat(74.5, 6, 77.5, 13, 'walk', 1.3); plat(74.5, 13, 77.5, 15.75, 'step', 1.3, 0, 'z');
  /* kanal buang */
  plat(60, 42.5, 65, 48, 'walk', .7); plat(60, 48, 65, 49.5, 'step', .7, 0, 'z'); plat(48, 55, 56, 57.5, 'walk', 1.3); plat(45.5, 55, 48, 57.5, 'step', 0, 1.3, 'x'); plat(56, 55, 57.25, 57.5, 'step', 1.3, 1.9, 'x'); plat(57.25, 55, 60, 57.5, 'walk', 1.9);
  /* pompa: mezanin */
  plat(2.5, 49, 4.5, 55, 'walk', 1.3); plat(2.5, 46.5, 4.5, 49, 'step', 0, 1.3, 'z'); plat(2.5, 55, 4.5, 56.25, 'step', 1.3, 1.9, 'z'); plat(2.5, 56.25, 6, 60, 'walk', 1.9);
  /* bilik udara: tepi kering */
  plat(22.5, 55, 25, 56.25, 'solid', .7);

  /* ============================ MENARA SURJA ===============================
     Tangga persegi mengelilingi lubang. Sisi n=0 utara, 1 timur, 2 selatan, 3 barat, lalu berulang; tiap sisi naik 2 m. */
  const T0 = { cx: 66.25, cz: 26.25, half: 3.75, inn: 2.25, y0: -2.2, ys: 2.6, y1: 30.6, rise: 2, sides: 14 };
  const inTower = (x, z) => Math.abs(x - T0.cx) <= T0.half && Math.abs(z - T0.cz) <= T0.half;
  function stairs(x, z) { /* semua tinggi tangga di titik ini, dari bawah */
    const dx = x - T0.cx, dz = z - T0.cz, a = T0.inn, o = []; let n0, t;
    if (Math.abs(dx) < a && Math.abs(dz) < a) return o;
    if (dz <= -a) { n0 = 0; t = clamp((dx + a) / (2 * a), 0, 1); if (dx < -a) t = 0; } else if (dx >= a) { n0 = 1; t = clamp((dz + a) / (2 * a), 0, 1); } else if (dz >= a) { n0 = 2; t = clamp((a - dx) / (2 * a), 0, 1); } else { n0 = 3; t = clamp((a - dz) / (2 * a), 0, 1); }
    if (n0 === 3) o.push(T0.ys); for (let n = n0; n < T0.sides; n += 4) o.push(T0.ys + T0.rise * (n + t)); if (dx >= a && dz >= a && o[o.length - 1] < T0.y1 - .01) o.push(T0.y1); return o;
  }
  /* s = jarak tempuh di tengah tangga dari pintu bawah sampai pintu atas */
  function stairPos(s) {
    const m = 3; s = Math.max(0, s); if (s < m) return { x: T0.cx - m, y: T0.ys, z: T0.cz - s, yaw: -PI / 2 }; s -= m; const n = Math.min(T0.sides - 1, Math.floor(s / 6)), u = Math.min(6, s - n * 6), q = n & 3, v = u - 3, t = clamp((u - .75) / 4.5, 0, 1), y = T0.ys + T0.rise * (n + t);
    return q === 0 ? { x: T0.cx + v, y, z: T0.cz - m, yaw: 0 } : q === 1 ? { x: T0.cx + m, y, z: T0.cz + v, yaw: PI / 2 } : q === 2 ? { x: T0.cx - v, y, z: T0.cz + m, yaw: PI } : { x: T0.cx - m, y, z: T0.cz - v, yaw: -PI / 2 };
  }
  const stairLen = 3 + T0.sides * 6;

  /* ====================== KUERI TINGGI, AIR, TABRAKAN ====================== */
  const data = { spawn: null, valves: [], exitDoor: null, cans: [], batteries: [], notes: [], canSpots: [], batSpots: [], spinoSpawn: null, swimNodes: [], pockets, landings: [], shaft: null, top: null, zones: zoneRects, beacons: [], lamps: [], sumps: [], sails: [], scares: {}, stages: STAGES };
  const boxes = [], meshes = {}, lamps = data.lamps;
  const subAt = (x, z) => sx(Math.floor(x / S), Math.floor(z / S));
  function floor0(x, z) { const a = Math.floor(x / C), b = Math.floor(z / C); if (a < 0 || b < 0 || a >= W || b >= H) return 99; for (const p of pidx[b * W + a]) if (x >= p.x0 && x < p.x1 && z >= p.z0 && z < p.z1) return pH(p, x, z); return base[subAt(x, z)]; }
  /* y (opsional) = tinggi kaki: di menara lantai tertinggi yang <= y+.6 */
  function floor(x, z, y) {
    if (y !== undefined && x > 60 && y > 29 && !inTower(x, z)) return T0.y1;
    if (inTower(x, z)) { let r = T0.y0; for (const h of stairs(x, z)) if (h <= (y === undefined ? 1e9 : y) + .6) r = h; return y === undefined ? stairs(x, z)[0] || T0.y0 : r; } return floor0(x, z);
  }
  const ceil0 = (x, z) => { const k = subAt(x, z); return k < 0 ? -99 : top[k]; };
  function ceil(x, z, y) { if (y !== undefined && y > 29 && x > 60) return 99; if (inTower(x, z)) { for (const h of stairs(x, z)) if (h > (y || 0) + 1.2) return h - .22; return T0.y1 + 2.6; } return ceil0(x, z); }
  const solid = (cx, cz) => { const k = sx(cx * 2, cz * 2); return k < 0 || !cell[k]; };
  const zoneI = (x, z) => { if (inTower(x, z)) return MENARA; const k = subAt(x, z); return k < 0 ? -1 : cell[k] - 1; };
  const L = { water: STAGES[0], mode: 0 };
  const surfaceAt = (x, z) => { for (const p of pockets) if (L.water > p.y && Math.abs(x - p.x) < .625 && Math.abs(z - p.z) < .625) return p.y; return L.water; };
  const depth = (x, z) => Math.max(0, L.water - floor(x, z));

  /* raster .25 m: Fl = lantai (99 dinding), Ob = lantai + benda (untuk pandangan, cahaya, dan makhluk) */
  const Q = .25, RW = W * 10, RH = H * 10, Fl = new Float32Array(RW * RH), Ob = new Float32Array(RW * RH);
  function raster() {
    for (let z = 0, k = 0; z < RH; z++) for (let x = 0; x < RW; x++, k++) Fl[k] = Ob[k] = floor0((x + .5) * Q, (z + .5) * Q);
    for (const b of boxes) for (let z = Math.max(0, Math.floor(b[1] / Q + .3)); z <= Math.min(RH - 1, Math.ceil(b[3] / Q - .3) - 1); z++) for (let x = Math.max(0, Math.floor(b[0] / Q + .3)); x <= Math.min(RW - 1, Math.ceil(b[2] / Q - .3) - 1); x++) { const k = z * RW + x; if (Ob[k] < b[4] && !(b[5] > 0)) Ob[k] = b[4]; }
  }
  const obAt = (x, z) => { const a = Math.floor(x / Q), b = Math.floor(z / Q); return a < 0 || b < 0 || a >= RW || b >= RH ? 99 : Ob[b * RW + a]; };
  /* sinar 3D menembus raster: dinding, panggung, benda tinggi, ambang pintu, dan plafon lorong */
  function ray(x0, y0, z0, x1, y1, z1, st) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, d = Math.sqrt(dx * dx + dz * dz), n = Math.ceil(d / (st || .3));
    for (let i = 1; i < n; i++) { const t = i / n, x = x0 + dx * t, z = z0 + dz * t, y = y0 + dy * t; if (obAt(x, z) > y || top[subAt(x, z)] < y) return false; } return true;
  }
  /* tanpa y: mata dianggap .9 m di atas lantai atau air */
  function los(x0, z0, x1, z1, y0, y1) { if (y0 === undefined) y0 = Math.max(floor0(x0, z0), L.water) + .9; if (y1 === undefined) y1 = Math.max(floor0(x1, z1), L.water) + .9; return ray(x0, y0, z0, x1, y1, z1, .3); }

  /* dorong lingkaran keluar dari dinding, tepi yang terlalu tinggi, benda, dan plafon rendah.
     y = tinggi telapak kaki, head = puncak kepala. Mengapung: y = permukaan - 1.45 */
  function collide(x, z, r, y, head) {
    const push = (a, b, c, d) => { const qx = clamp(x, a, c), qz = clamp(z, b, d), dx = x - qx, dz = z - qz, D = dx * dx + dz * dz; if (D >= r * r) return; if (D > 1e-8) { const l = Math.sqrt(D), k = (r - l) / l; x += dx * k; z += dz * k; } else { const e0 = x - a, e1 = c - x, e2 = z - b, e3 = d - z, m = Math.min(e0, e1, e2, e3); if (m === e0) x = a - r; else if (m === e1) x = c + r; else if (m === e2) z = b - r; else z = d + r; } };
    if (L.mode === 1) { /* menara: cincin tangga, pagar dalam, palang */
      const o = T0.half - r - .06; x = clamp(x, T0.cx - o, T0.cx + o); z = clamp(z, T0.cz - o, T0.cz + o); const q = T0.inn + .05; push(T0.cx - q, T0.cz - q, T0.cx + q, T0.cz + q);
      for (const g of data.landings) if (g.k < .9 && y !== undefined && Math.abs(y - g.y) < 1.8) push(...g.box); x = clamp(x, T0.cx - o, T0.cx + o); z = clamp(z, T0.cz - o, T0.cz + o); return [x, z];
    }
    if (L.mode === 2) { const t = data.top; return [clamp(x, t.x0 + r, t.x1 - r), clamp(z, t.z0 + r, t.z1 - r)]; }
    let lim = 90; if (y !== undefined) { const s = surfaceAt(x, z); lim = Math.max(y, y > s - 1.65 && s - y > .95 ? s : -99) + STEP; }
    /* petak padat: dinding, undakan terlalu tinggi, plafon terlalu rendah */
    const sol = (i, j) => { if (i < 0 || j < 0 || i >= RW || j >= RH || Fl[j * RW + i] > lim) return true; if (head === undefined) return false; const k = sx(Math.floor(i / 5), Math.floor(j / 5)); return cell[k] > 0 && top[k] < head; };
    for (let it = 0; it < 4; it++) {
      const ox = x, oz = z;
      /* dorongan dari petak terdekat dulu, satu per satu, supaya tidak berantai menembus dinding */
      for (let n = 0; n < 5; n++) {
        const ci = Math.floor(x / Q), cj = Math.floor(z / Q);
        if (sol(ci, cj)) { let bd = 9, bx = x, bz = z; for (let j = cj - 4; j <= cj + 4; j++) for (let i = ci - 4; i <= ci + 4; i++) { if (sol(i, j)) continue; const qx = clamp(x, i * Q + .001, i * Q + Q - .001), qz = clamp(z, j * Q + .001, j * Q + Q - .001), d = (qx - x) ** 2 + (qz - z) ** 2; if (d < bd) { bd = d; bx = qx; bz = qz; } } x = bx; z = bz; }
        let bd = r * r - 1e-7, bi = 0, bj = 0, i0 = Math.floor((x - r) / Q), i1 = Math.floor((x + r) / Q), j0 = Math.floor((z - r) / Q), j1 = Math.floor((z + r) / Q), hit = false;
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = x - clamp(x, i * Q, i * Q + Q), dz = z - clamp(z, j * Q, j * Q + Q), D = dx * dx + dz * dz; if (D < bd && D > 0 && sol(i, j)) { bd = D; bi = i; bj = j; hit = true; } }
        if (!hit) break; push(bi * Q, bj * Q, (bi + 1) * Q, (bj + 1) * Q);
      }
      for (const b of boxes) if (x > b[0] - r && x < b[2] + r && z > b[1] - r && z < b[3] + r) { if (y !== undefined && (y >= b[4] - .05 || head !== undefined && b[5] > head)) continue; push(b[0], b[1], b[2], b[3]); }
      if (Math.abs(x - ox) + Math.abs(z - oz) < 1e-6) break;
    } return [x, z];
  }

  /* ============================== JALUR ==================================== */
  const NQ = .5, NW = W * 5, NH = H * 5, NN = NW * NH, nF = new Float32Array(NN), nT = new Float32Array(NN), nB = new Uint8Array(NN), nH = new Float32Array(NN), sH = new Float32Array(NN), sT = new Float32Array(NN);
  function buildNav() {
    for (let j = 0, k = 0; j < NH; j++) for (let i = 0; i < NW; i++, k++) {
      const x = (i + .5) * NQ, z = (j + .5) * NQ; nF[k] = floor0(x, z); nT[k] = ceil0(x, z); nB[k] = nF[k] > 90 ? 1 : 0;
      if (!nB[k]) for (const b of boxes) { const dx = x - clamp(x, b[0], b[2]), dz = z - clamp(z, b[1], b[3]); if (dx * dx + dz * dz < .3 * .3 && !(b[5] > nF[k] + 1.7)) { nB[k] = 1; break; } }
      { let m = nF[k]; for (let a = 0; a < 8; a++) { const f = floor0(x + .3 * Math.cos(a * PI / 4), z + .3 * Math.sin(a * PI / 4)); if (f < 90) m = Math.max(m, f); } nH[k] = m; } let h = -99, c = 99; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { if (a * a + b * b > 7) continue; h = Math.max(h, obAt(x + a * Q, z + b * Q)); c = Math.min(c, ceil0(x + a * Q, z + b * Q)); } if (!nB[k] || h < 90) for (const b of boxes) if (b[4] > h && !(b[5] > 1)) { const dx = x - clamp(x, b[0], b[2]), dz = z - clamp(z, b[1], b[3]), d = dx * dx + dz * dz; if (d < .62 * .62) h = b[4]; } sH[k] = h; sT[k] = c;
    }
  }
  const node = (x, z) => { const i = Math.floor(x / NQ), j = Math.floor(z / NQ); return i < 0 || j < 0 || i >= NW || j >= NH ? -1 : j * NW + i; };
  const swimRaw = (k) => k >= 0 && L.water - sH[k] >= SWIM - .001 && sT[k] - sH[k] >= 1.2;
  /* komponen renang yang tersambung dengan asal makhluk; dihitung ulang bila tinggi air berubah */
  const comp = new Uint8Array(NN), stack = new Int32Array(NN); let compKey = NaN;
  function swimComp() {
    const key = Math.round(L.water * 40); if (key === compKey) return; compKey = key; comp.fill(0); const s = data.spinoSpawn, k0 = node(s.x, s.z); let n = 0; if (!swimRaw(k0)) return; comp[k0] = 1; stack[n++] = k0;
    while (n) { const k = stack[--n], i = k % NW; for (const d of [i ? -1 : 0, i < NW - 1 ? 1 : 0, -NW, NW]) { const q = k + d; if (q < 0 || q >= NN || comp[q] || !swimRaw(q)) continue; comp[q] = 1; stack[n++] = q; } }
  }
  /* celah badan setengah lebar .5 di titik mana pun, dihitung tepat dari dinding, lantai, dan benda */
  function swimClear(x, z) {
    const r = .5, l = L.water - .72; for (let j = Math.floor((z - r) / Q); j <= Math.floor((z + r) / Q); j++) for (let i = Math.floor((x - r) / Q); i <= Math.floor((x + r) / Q); i++) { const dx = x - clamp(x, i * Q, i * Q + Q), dz = z - clamp(z, j * Q, j * Q + Q); if (dx * dx + dz * dz < r * r && (i < 0 || j < 0 || i >= RW || j >= RH || Fl[j * RW + i] > l)) return false; }
    for (const b of boxes) if (b[4] > l && !(b[5] > 1) && x > b[0] - r && x < b[2] + r && z > b[1] - r && z < b[3] + r) { const dx = x - clamp(x, b[0], b[2]), dz = z - clamp(z, b[1], b[3]); if (dx * dx + dz * dz < r * r) return false; } return true;
  }
  const swimOk = (k) => { swimComp(); return k >= 0 && comp[k] === 1; };
  const swimmable = (x, z) => swimOk(node(x, z));
  /* langkah pemain dari simpul a ke b */
  const walkStep = (a, b) => { if (b < 0 || nB[b]) return false; const w = L.water, f = nF[a], g = w - f > .95 ? Math.max(f, w) : f; return (w - f > .95 || nF[b] - g > .3 ? nH[b] : nF[b]) - g <= STEP; };
  const lineOk = (kind, x0, z0, x1, z1) => { const n = Math.max(1, Math.ceil(hyp(x1 - x0, z1 - z0) / .15)); let p = node(x0, z0); for (let i = 1; i <= n; i++) { const t = i / n, q = node(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t); const X = x0 + (x1 - x0) * t, Z = z0 + (z1 - z0) * t; if (kind === 'swim' ? !swimClear(X, Z) : floor0(X + .24, Z + .24) > 90 || floor0(X - .24, Z + .24) > 90 || floor0(X + .24, Z - .24) > 90 || floor0(X - .24, Z - .24) > 90) return false; if (q === p) continue; const di = q % NW - p % NW, dj = Math.floor(q / NW) - Math.floor(p / NW); if (kind === 'swim') { if (!swimOk(q) || di && dj && !(swimOk(p + di) && swimOk(p + dj * NW))) return false; } else { if (!walkStep(p, q)) return false; if (di && dj && (!walkStep(p, p + di) || !walkStep(p, p + dj * NW) || !walkStep(p + di, q) || !walkStep(p + dj * NW, q))) return false; if (Math.abs(nF[q] - nF[p]) > .3 || L.water > nT[q] !== L.water > nT[p]) return false; } p = q; } return true; };
  const snap = (kind, x, z, R0) => { const k = node(x, z), ok = (q) => kind === 'swim' ? swimOk(q) : q >= 0 && !nB[q]; if (ok(k)) return k; const ci = Math.floor(x / NQ), cj = Math.floor(z / NQ), n = Math.ceil(R0 / NQ); let b = -1, bd = R0 * R0; for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) { if (i < 0 || j < 0 || i >= NW || j >= NH) continue; const dx = (i + .5) * NQ - x, dz = (j + .5) * NQ - z, d = dx * dx + dz * dz; if (d < bd && ok(j * NW + i)) { bd = d; b = j * NW + i; } } return b; };
  const gC = new Float32Array(NN), from = new Int32Array(NN), mark = new Uint32Array(NN), hk = new Float32Array(NN * 4), hn = new Int32Array(NN * 4); let runId = 0;
  function route(x0, z0, x1, z1, kind) {
    kind = kind || 'walk'; const a = snap(kind, x0, z0, kind === 'swim' ? 3 : 1), g = snap(kind, x1, z1, kind === 'swim' ? 2 : 1); if (a < 0 || g < 0) return null; runId += 2; const gi = g % NW, gj = Math.floor(g / NW); let hs = 0;
    const put = (k, f) => { let i = hs++; while (i) { const p = (i - 1) >> 1; if (hk[p] <= f) break; hk[i] = hk[p]; hn[i] = hn[p]; i = p; } hk[i] = f; hn[i] = k; };
    const pop = () => { const r = hn[0], f = hk[--hs], k = hn[hs]; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= hs) break; if (c + 1 < hs && hk[c + 1] < hk[c]) c++; if (hk[c] >= f) break; hk[i] = hk[c]; hn[i] = hn[c]; i = c; } hk[i] = f; hn[i] = k; return r; };
    const hh = (k) => { const dx = Math.abs(k % NW - gi), dz = Math.abs(Math.floor(k / NW) - gj); return Math.max(dx, dz) + .414 * Math.min(dx, dz); };
    gC[a] = 0; from[a] = -1; mark[a] = runId; put(a, hh(a)); let found = false;
    while (hs) {
      const k = pop(); if (k === g) { found = true; break; } if (mark[k] === runId + 1) continue; mark[k] = runId + 1; const i = k % NW, j = Math.floor(k / NW);
      const ok = (q) => kind === 'swim' ? swimOk(q) : walkStep(k, q);
      const e = i < NW - 1 && ok(k + 1), w = i > 0 && ok(k - 1), s = j < NH - 1 && ok(k + NW), n = j > 0 && ok(k - NW);
      const rel = (q, c) => { if (mark[q] === runId + 1) return; if (kind !== 'swim') { const wd = L.water - nF[q]; if (wd > 1.1) c *= 1.35; if (L.water > nT[q]) c *= 1.7; } else if (sH[q] > L.water - 1.1) c *= 1.12; const f = gC[k] + c; if (mark[q] === runId && gC[q] <= f) return; mark[q] = runId; gC[q] = f; from[q] = k; put(q, f + hh(q)); };
      if (e) rel(k + 1, 1); if (w) rel(k - 1, 1); if (s) rel(k + NW, 1); if (n) rel(k - NW, 1);
      const dg = (q, p1, p2) => { if (ok(q) && (kind === 'swim' || walkStep(p1, q) && walkStep(p2, q))) rel(q, 1.414); };
      if (e && s) dg(k + NW + 1, k + 1, k + NW); if (e && n) dg(k - NW + 1, k + 1, k - NW); if (w && s) dg(k + NW - 1, k - 1, k + NW); if (w && n) dg(k - NW - 1, k - 1, k - NW);
    }
    if (!found) return null; const p = []; for (let k = g; k >= 0; k = from[k]) p.push([(k % NW + .5) * NQ, (Math.floor(k / NW) + .5) * NQ]); p.reverse();
    if (node(x1, z1) === g && (kind !== 'swim' || swimClear(x1, z1))) p.push([x1, z1]);
    const o = [p[0]]; let i = 0; while (i < p.length - 1) { let j = i + 1; for (let q = Math.min(p.length - 1, i + 40); q > j; q--) if (lineOk(kind, p[i][0], p[i][1], p[q][0], p[q][1])) { j = q; break; } o.push(p[j]); i = j; } return o;
  }
  /* titik terdekat yang bisa direnangi makhluk (atau diinjak pemain bila kind 'walk') */
  function near(kind, x, z) { for (const r of [1, 3, 8, 20, 60]) { const k = snap(kind, x, z, r); if (k >= 0) return node(x, z) === k ? { x, z } : { x: (k % NW + .5) * NQ, z: (Math.floor(k / NW) + .5) * NQ }; } return null; }
  /* tepi kering terdekat: lantai di atas air */
  function dry(x, z) { let b = null, bd = 1e9; for (let k = 0; k < NN; k++) if (!nB[k] && nF[k] > L.water + .05 && nF[k] < 2.7) { const X = (k % NW + .5) * NQ, Z = (Math.floor(k / NW) + .5) * NQ, d = (X - x) ** 2 + (Z - z) ** 2; if (d < bd) { bd = d; b = { x: X, z: Z, y: nF[k] }; } } return b; }

  /* ============================ MATERIAL ================================== */
  const an = (u, v, px, py) => { const x = u * px, y = v * py, xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const x0 = xi % px, y0 = yi % py, x1 = (x0 + 1) % px, y1 = (y0 + 1) % py, h = N.h; return (h(x0, y0) * (1 - fx) + h(x1, y0) * fx) * (1 - fy) + (h(x0, y1) * (1 - fx) + h(x1, y1) * fx) * fy; };
  const set = (o, r, g, b, h, s) => { o.r = r; o.g = g; o.b = b; o.h = h; o.s = s; }, edge = (t) => Math.min(t, 1 - t);
  function materials() {
    const q = TX, hf = Math.max(128, TX >> 1), F = N.fbm, j = [], M = (n, s, str, f, o) => j.push(() => R.mat(n, s, str, f, o));
    /* beton cor papan: garis cetakan, lelehan dari atas, karat dari baut */
    M('conc', q, 5, (u, v, o) => { const n = F(u, v, 4, 5), f = F(u, v, 40, 2), st = an(u, v, 37, 3) * .45 + an(u, v, 9, 2) * .55, dr = smooth(.56, .86, st + (F(u, v + .3, 3, 3) - .5) * .7) * smooth(.0, .5, v + .25), bd = v * 5, ln = smooth(.05, .015, edge(bd % 1)) * .7, id = N.h(Math.floor(bd) + 3, 9); let c = .10 + .20 * smooth(.25, .8, n) + .06 * f + id * .03; const k = (1 - dr * .5) * (1 - ln * .5), rs = smooth(.62, .8, an((u + .3) % 1, v, 23, 2)) * smooth(.45, .6, n) * .7; set(o, lerp(c * k * .92, .10, rs), lerp(c * k, .05, rs), lerp(c * k * .97, .028, rs), .5 + .25 * n + .1 * f - ln * .35 + id * .06, .16 + dr * .35); }, { wet: .7 });
    /* pita dinding bawah, v 0..1 = 0..2.5 m: lumut, cat hijau PLTA terkelupas, garis bekas air di .95 1.55 2.15 */
    M('wlow', q, 5, (u, v, o) => {
      const n = F(u, v, 5, 5), f = F(u, v, 40, 2), wob = (F(u, .3, 6, 3) - .5) * .05, y = v + wob, e1 = n * .62 + F(u, v, 14, 4) * .44, pt = smooth(.505, .53, e1 + (y - .5) * .10), fl = smooth(.47, .505, e1 + (y - .5) * .10) - pt, st = an(u, v, 44, 2); let r = lerp(.115, .052, pt) + fl * .05, gg = lerp(.118, .088, pt) + fl * .05, b = lerp(.108, .076, pt) + fl * .04; const c = .55 + .7 * n + .2 * f; r *= c; gg *= c; b *= c; let s = .22 + pt * .3, h = .5 + .16 * n + pt * .16 + f * .05;
      for (const [l, k] of [[.38, .55], [.62, .5], [.86, .6]]) { const d = y - l, m = smooth(.013, .004, Math.abs(d)) * k * (.4 + .9 * F(u, v, 18, 2)), bl = smooth(-.11, 0, d) * smooth(.004, 0, d) * .3; r = lerp(r, .24, m); gg = lerp(gg, .22, m); b = lerp(b, .17, m); r *= 1 - bl; gg *= 1 - bl; b *= 1 - bl; }
      const mo = smooth(.36, .02, y + (F(u + .4, v, 9, 4) - .5) * .4); r = lerp(r, .018 + .02 * f, mo); gg = lerp(gg, .036 + .04 * f, mo); b = lerp(b, .018 + .016 * f, mo); s = lerp(s, .8, mo); h += mo * f * .3; const dr = smooth(.62, .85, st) * .5; r *= 1 - dr * .7; gg *= 1 - dr * .8; b *= 1 - dr * .85; s += dr * .4; set(o, r, gg, b, h, s);
    }, { wet: 1 });
    M('slime', hf, 5, (u, v, o) => { const n = F(u, v, 5, 5), f = F(u, v, 26, 3), w = N.worley(u * 9 + n, v * 9, 9), st = an(u, v, 34, 2); const c = .35 + .9 * n * f + .3 * st; set(o, .030 * c, .052 * c, .034 * c, .4 + .4 * f + .2 * n - smooth(.2, 0, w.f1) * .1, .55 + .4 * n); }, { wet: 1.1 });
    M('floor', q, 4.5, (u, v, o) => { const n = F(u, v, 4, 5), m = F(u + .5, v + .2, 3, 4), f = F(u, v, 50, 2), pd = smooth(.48, .56, m), w = N.worley(u * 3 + n * .6, v * 3 + m * .6, 3), ck = smooth(.022, 0, w.f2 - w.f1) * smooth(.45, .55, F(u, v + .4, 4, 2)), jt = smooth(.012, .004, Math.min(edge(u), edge(v))), mo = smooth(.5, .7, F(u + .7, v, 6, 4)); let c = (.085 + .09 * n + .04 * f) * (1 - ck * .7) * (1 - jt * .7); c *= 1 - pd * .5; set(o, c * (1 - mo * .5), c * (1 + mo * .1), c * .95 * (1 - mo * .45), lerp(.5 + n * .25 + f * .12 - ck * .4 - jt * .3, .5, pd * .85), lerp(.3, .95, pd)); }, { wet: 1.1 });
    M('lino', hf, 3, (u, v, o) => { const x = u * 6, y = v * 6, i = Math.floor(x) + Math.floor(y), n = F(u, v, 4, 5), e = Math.min(edge(x % 1), edge(y % 1)), g0 = smooth(.03, .01, e), dm = smooth(.5, .7, F(u + .2, v + .6, 3, 4)); let c = (i & 1 ? .16 : .045) * (.6 + .7 * n) * (1 - dm * .6) * (1 - g0 * .6); set(o, c * 1.02, c * .98, c * .8, .5 - g0 * .3 + n * .1, .45 + dm * .4); }, { wet: .8 });
    M('tile', q, 4, (u, v, o) => { const n = F(u, v, 5, 5), pe = smooth(.56, .59, n + .16 * (F(u, v, 18, 3) - .5)), f = F(u, v, 34, 2), st = smooth(.6, .85, an(u, v, 30, 2)); let r = lerp(.13, .21, pe), gg = lerp(.17, .19, pe), b = lerp(.135, .155, pe); const c = (.6 + .5 * n + .15 * f) * (1 - st * .5); set(o, r * c, gg * c * (1 - st * .1), b * c * (1 - st * .2), .6 - pe * .25 + f * .06, .3 - pe * .2 + st * .3); }, { wet: .6 });
    M('steel', q, 5, (u, v, o) => { const n = F(u, v, 5, 5), x = (u * 2) % 1, y = (v * 2) % 1, e = Math.min(edge(x), edge(y)), sm = smooth(.018, .007, e), rx = Math.abs(((x * 6) % 1) - .5) / 6, ry = Math.abs(((y * 6) % 1) - .5) / 6, ex = edge(x), ey = edge(y), rv = Math.min(ey < .09 ? hyp(rx, ey - .05) : 1, ex < .09 ? hyp(ry, ex - .05) : 1), rb = smooth(.018, .010, rv), st = smooth(.48, .74, an(u, v, 40, 2) * .6 + n * .5), p = smooth(.5, .42, n); let r = lerp(.09, .055, p), gg = lerp(.10, .085, p), b = lerp(.10, .08, p); const rs = .5 + F(u, v, 30, 3); r = lerp(r, .15 * rs, st); gg = lerp(gg, .060 * rs, st); b = lerp(b, .028 * rs, st); const k = 1 - sm * .75; set(o, r * k, gg * k, b * k, .5 - sm * .4 + rb * .35 - st * .1 + F(u, v, 30, 3) * .15 * st, lerp(.7, .2, st)); }, { wet: 1 });
    M('rust', hf, 5, (u, v, o) => { const n = F(u, v, 6, 5), f = F(u, v, 34, 3), k = smooth(.40, .62, n); set(o, lerp(.06, .19, k) * (.5 + .8 * f), lerp(.055, .070, k) * (.5 + .8 * f), lerp(.05, .030, k) * (.5 + .7 * f), .4 + .35 * f + k * .2, lerp(.6, .15, k)); }, { wet: .8 });
    /* cat mesin hijau tua PLTA */
    M('paint', q, 4, (u, v, o) => { const n = F(u, v, 5, 4), e = F(u, v, 16, 3), ch = smooth(.60, .635, n * .72 + e * .36), rim = smooth(.56, .60, n * .72 + e * .36) - ch, st = smooth(.55, .85, an(u, v, 38, 2)), rs = .5 + F(u, v, 40, 3); let r = lerp(.045 + .02 * n, .15 * rs, ch), gg = lerp(.105 + .035 * n, .058 * rs, ch), b = lerp(.09 + .03 * n, .028 * rs, ch); r = lerp(r, r * .8 + .04, st * .6); gg *= 1 - st * .42; b *= 1 - st * .55; set(o, r * (1 + rim), gg * (1 + rim), b * (1 + rim), .7 - ch * .28 + rim * .05 + (e - .5) * .08, lerp(.62, .15, ch)); }, { wet: 1 });
    M('grate', hf, 7, (u, v, o) => { const x = (u * 28) % 1, y = (v * 56) % 1, a = edge(x) < .11, b = edge(y) < .22, n = F(u, v, 5, 4), pl = Math.min(edge((u * 2) % 1), edge((v * 2) % 1)) < .022, k = a || b || pl, rs = smooth(.42, .6, n); set(o, k ? lerp(.12, .15, rs) : .005, k ? lerp(.125, .065, rs) : .006, k ? lerp(.12, .032, rs) : .006, k ? .8 + (a ? .1 : 0) : .05, k ? .7 - rs * .35 : 0); }, { wet: 1 });
    M('wood', hf >> 1, 5, (u, v, o) => { const y = v * 5, yi = Math.floor(y), e = edge(y - yi), g0 = an((u + N.h(yi, 3)) % 1, v, 3, 100), n = F(u, v, 5, 4), gp = smooth(.05, .02, e), k = (.55 + .6 * g0) * (.6 + .7 * n) * (1 - gp * .9) * (.8 + .3 * N.h(yi + 5, 8)); set(o, .17 * k, .12 * k, .075 * k, .6 + g0 * .25 - gp * .5, .3); }, { wet: .8 });
    canvasMats(j, q, hf); return j;
  }
  const SIGNS = ['PLTA KARANG HITAM|UNIT PEMBANGKIT 1957', 'AWAS AIR DALAM|DILARANG BERENANG', 'KATUP PELIMPAH BARAT|BUKA = AIR NAIK', 'KATUP PELIMPAH TIMUR|BUKA = AIR NAIK', 'KATUP PELIMPAH SELATAN|BUKA = AIR NAIK', 'CEROBONG SURJA|JALAN KE PUNCAK', 'RUANG KENDALI|HANYA PETUGAS', 'BAHAYA MAUT|TEGANGAN TINGGI', 'GORONG-GORONG|LORONG TERENDAM 10 M', 'KANAL BUANG|JAUHI TEPI', 'RUANG POMPA|LEWAT GORONG-GORONG', 'SARINGAN SAMPAH|TIDAK ADA YANG BISA MASUK', '|'];
  function canvasMats(j, q, hf) {
    const RG = (s) => RNG(s);
    j.push(() => R.matCanvas('sign', 512, 1024, (x, w, h) => { const r = RG(3), rh = h / NS; SIGNS.forEach((s, i) => { if (i === NS - 1) { x.fillStyle = '#c8961a'; x.fillRect(0, i * rh, w, rh); x.fillStyle = '#12100c'; for (let k = -1; k < 9; k++) { x.beginPath(); x.moveTo(k * 64, i * rh + rh); x.lineTo(k * 64 + 32, i * rh + rh); x.lineTo(k * 64 + 32 + rh, i * rh); x.lineTo(k * 64 + rh, i * rh); x.fill(); } return; } const red = i === 1 || i === 7, [a, b] = s.split('|'); x.fillStyle = red ? '#7a1a12' : i === 5 ? '#1c5a38' : '#d0a01c'; x.fillRect(0, i * rh, w, rh); const ink = red || i === 5 ? '#e8e0cc' : '#17140e'; x.strokeStyle = x.fillStyle = ink; x.lineWidth = 3; x.strokeRect(5, i * rh + 4, w - 10, rh - 8); x.textAlign = 'center'; x.textBaseline = 'middle'; let fs = 34; const f = (z) => `900 ${z}px Arial Narrow,Arial,sans-serif`; x.font = f(fs); while (x.measureText(a).width > w - 40) x.font = f(--fs); x.fillText(a, w / 2, i * rh + rh * .4); x.font = f(15); x.fillText(b, w / 2, i * rh + rh * .77); }); for (let i = 0; i < 900; i++) { const a = .1 + r() * .45; x.fillStyle = r() > .5 ? `rgba(58,28,10,${a})` : `rgba(12,14,11,${a})`; x.beginPath(); x.arc(r() * w, r() * h, r() * r() * 8, 0, TAU); x.fill(); } for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(50,24,8,${r() * .4})`; x.fillRect(r() * w, r() * h, 1 + r() * 4, 8 + r() * 34); } }, { gloss: .5, str: .6, flatAO: true }));
    j.push(() => R.matCanvas('lit', 512, 512, drawLit, { gloss: .8, flatAO: true, wet: .6, clamp: true, emis: 0 }));
    j.push(() => R.matCanvas('dec', TX, TX, drawDec, { blend: 1, gloss: .7, str: 1.2, ha: .5, hk: .3, flatAO: true, wet: .5, clamp: true }));
  }
  const cells = (x, w, n) => { const t = w / n; return (i, f) => { x.save(); x.beginPath(); x.rect(i % n * t, Math.floor(i / n) * t, t, t); x.clip(); x.translate(i % n * t, Math.floor(i / n) * t); x.scale(t / 128, t / 128); f(); x.restore(); }; };
  /* atlas menyala: 0 putih, 1 papan SURJA, 2 terminal, 3 lampu panel, 4 jarum ukur, 5 peringatan */
  function drawLit(x, w) {
    x.fillStyle = '#000'; x.fillRect(0, 0, w, w); const cl = cells(x, w, 4), r = RNG(12);
    cl(0, () => { x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); }); cl(12, () => { x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); });
    cl(1, () => { x.fillStyle = '#042012'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#62ffab'; x.textAlign = 'center'; x.font = '900 28px Arial Narrow,Arial,sans-serif'; x.fillText('SURJA', 64, 58); x.font = '900 34px Arial'; x.fillText('\u2191', 64, 100); });
    cl(2, () => { x.fillStyle = '#0c0a02'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#ffb638'; x.font = '10px monospace'; ['KARANG HITAM', 'TURBIN 1  MATI', 'TURBIN 2  MATI', 'TURBIN 3  MATI', 'PINTU AIR RUSAK', 'MUKA AIR  NAIK', 'SARINGAN  JEBOL', '> _'].forEach((s, i) => x.fillText(s, 9, 18 + i * 14)); x.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 128; i += 3) x.fillRect(0, i, 128, 1); });
    cl(3, () => { x.fillStyle = '#050505'; x.fillRect(0, 0, 128, 128); for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { const on = r() > .62; x.fillStyle = on ? ['#ff5a30', '#ffb030', '#50e080'][r() * 3 | 0] : '#1a1512'; x.beginPath(); x.arc(14 + a * 20, 14 + b * 20, 5, 0, TAU); x.fill(); } });
    cl(4, () => { x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#c9b377'; x.beginPath(); x.arc(64, 64, 58, 0, TAU); x.fill(); x.fillStyle = '#1b1508'; for (let i = 0; i <= 20; i++) { const a = PI * .75 + i / 20 * PI * 1.5; x.fillRect(64 + Math.cos(a) * 48 - 1.5, 64 + Math.sin(a) * 48 - 1.5, 3, i % 5 ? 3 : 6); } x.strokeStyle = '#a01208'; x.lineWidth = 4; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + 38, 64 + 20); x.stroke(); x.font = 'bold 12px Arial'; x.textAlign = 'center'; x.fillText('METER', 64, 92); });
    cl(5, () => { x.fillStyle = '#240402'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#ff4a2a'; x.textAlign = 'center'; x.font = '900 24px Arial Narrow,Arial,sans-serif'; x.fillText('BANJIR', 64, 56); x.font = '11px monospace'; x.fillText('NAIK KE SURJA', 64, 84); });
  }
  /* atlas dekal: 0 genangan, 1 lelehan, 2 cakar, 3 darah, 4 seretan, 5 tangan, 6 bayangan, 7 lumut, 8 karat, 9 retak, 10 panah SURJA, 11 skala air, 12 kertas, 13 garis buih, 14 jejak, 15 tulisan */
  function drawDec(x, w) {
    const cl = cells(x, w, 4), r = RNG(7), A = (a, b) => a + (b - a) * r(), dot = (X, Y, q) => { x.beginPath(); x.arc(X, Y, q, 0, TAU); x.fill(); };
    const blob = (c, n, sp) => { for (let i = 0; i < n; i++) { x.fillStyle = c(r()); const a = r() * TAU, d = Math.sqrt(r()) * sp; dot(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, A(4, 16) * (1.1 - d / 64)); } }, bl = (a) => `rgba(${60 * a | 0},6,5,${a})`;
    cl(0, () => { const G = x.createRadialGradient(64, 64, 10, 64, 64, 62); G.addColorStop(0, 'rgba(4,8,8,.8)'); G.addColorStop(.7, 'rgba(4,8,8,.6)'); G.addColorStop(1, 'rgba(4,8,8,0)'); x.fillStyle = G; x.fillRect(0, 0, 128, 128); });
    cl(1, () => { for (let i = 0; i < 34; i++) { const X = A(8, 120), l = A(30, 120), G = x.createLinearGradient(0, 0, 0, l); G.addColorStop(0, `rgba(8,12,9,${A(.3, .8)})`); G.addColorStop(1, 'rgba(8,12,9,0)'); x.fillStyle = G; x.fillRect(X, 0, A(1, 7), l); } });
    cl(2, () => { for (let i = 0; i < 4; i++) { const X = 22 + i * 24; for (const [c, k, of] of [['rgba(6,7,7,.95)', 5, 0], ['rgba(170,170,155,.7)', 1.3, 4]]) { x.fillStyle = c; x.beginPath(); x.moveTo(X + of, 6 + i * 4); x.quadraticCurveTo(X + of + 10 + k, 64, X + of + 14, 122 - i * 5); x.quadraticCurveTo(X + of + 8 - k, 64, X + of, 6 + i * 4); x.fill(); } } });
    cl(3, () => { blob(a => bl(.6 + a * .35), 26, 26); for (let i = 0; i < 90; i++) { const a = r() * TAU, d = 20 + r() * r() * 42; x.fillStyle = bl(A(.5, .95)); dot(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, A(.4, 3)); } });
    cl(4, () => { for (let i = 0; i < 70; i++) { x.strokeStyle = bl(A(.1, .55)); x.lineWidth = A(.6, 5); const Y = 64 + (r() + r() - 1) * 30, X = A(0, 40); x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(64, Y + A(-6, 6), A(80, 126), Y + A(-4, 4)); x.stroke(); } });
    cl(5, () => { const hd = (X, Y, a, s) => { x.save(); x.translate(X, Y); x.rotate(a); x.scale(s, s); x.fillStyle = 'rgba(10,16,12,.85)'; x.beginPath(); x.ellipse(0, 0, 9, 11, 0, 0, TAU); x.fill(); [[-8, -10, -.35, 12], [-3, -13, -.1, 15], [2, -13, .08, 15], [7, -10, .28, 13], [10, 1, 1, 10]].forEach(f => { x.save(); x.translate(f[0], f[1]); x.rotate(f[2]); x.beginPath(); x.ellipse(0, -f[3] / 2 + 2, 2.4, f[3] / 2 + 1, 0, 0, TAU); x.fill(); x.restore(); }); for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(10,16,12,.4)'; x.fillRect(A(-8, 8), 4, A(1, 3), A(20, 60)); } x.restore(); }; hd(38, 40, -.2, 1.1); hd(86, 58, .25, 1.15); });
    cl(6, () => { const G = x.createRadialGradient(64, 64, 6, 64, 64, 63); G.addColorStop(0, 'rgba(0,0,0,.85)'); G.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = G; x.fillRect(0, 0, 128, 128); });
    cl(7, () => { for (let i = 0; i < 420; i++) { const a = r() * TAU, d = r() * 60; x.fillStyle = `rgba(${A(14, 40) | 0},${A(34, 74) | 0},${A(12, 30) | 0},${A(.2, .8)})`; dot(64 + Math.cos(a) * d, 64 + Math.sin(a) * d * .8, A(1, 5) * (1.1 - d / 64)); } });
    cl(8, () => { for (let i = 0; i < 40; i++) { const X = 64 + (r() + r() - 1) * 44, l = A(30, 122), G = x.createLinearGradient(0, 0, 0, l); G.addColorStop(0, `rgba(${A(90, 140) | 0},${A(38, 60) | 0},14,${A(.4, .85)})`); G.addColorStop(1, 'rgba(80,34,12,0)'); x.fillStyle = G; x.fillRect(X, 0, A(1, 6), l); } });
    const crack = (X, Y, a, l, lw) => { x.strokeStyle = 'rgba(4,5,5,.92)'; x.lineWidth = lw; x.beginPath(); x.moveTo(X, Y); for (let i = 0; i < l; i++) { a += A(-.6, .6); X += Math.cos(a) * 8; Y += Math.sin(a) * 8; x.lineTo(X, Y); if (lw > 1 && r() > .7) { const p = [X, Y]; x.stroke(); crack(X, Y, a + A(-1.2, 1.2), 4, lw * .5); x.strokeStyle = 'rgba(4,5,5,.92)'; x.lineWidth = lw; x.beginPath(); x.moveTo(...p); } } x.stroke(); };
    cl(9, () => { for (let i = 0; i < 6; i++) crack(64, 64, i * 1.05 + A(-.2, .2), 8, 2.6); });
    cl(10, () => { x.fillStyle = 'rgba(214,160,28,.92)'; x.fillRect(10, 74, 74, 16); x.beginPath(); x.moveTo(82, 58); x.lineTo(118, 82); x.lineTo(82, 106); x.fill(); x.font = '900 34px Arial Narrow,Arial,sans-serif'; x.fillText('SURJA', 12, 50); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(0,0,0,${A(.2, .9)})`; dot(A(0, 128), A(0, 128), A(.5, 4)); } });
    cl(11, () => { x.fillStyle = 'rgba(222,218,196,.9)'; x.fillRect(40, 0, 34, 128); x.fillStyle = '#141414'; for (let i = 0; i < 25; i++) x.fillRect(40, i * 5.12, i % 5 ? 10 : 20, 2); x.font = 'bold 15px Arial'; ['2.5', '2.0', '1.5', '1.0', '0.5'].forEach((s, i) => { x.save(); x.translate(62, 14 + i * 25.6); x.fillText(s, -2, 4); x.restore(); }); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(0,0,0,${A(.2, .8)})`; dot(A(36, 78), A(0, 128), A(.5, 3)); } });
    cl(12, () => { for (let i = 0; i < 6; i++) { x.save(); x.translate(A(34, 94), A(34, 94)); x.rotate(A(-1.5, 1.5)); x.fillStyle = `rgb(${A(120, 170) | 0},${A(114, 158) | 0},${A(92, 126) | 0})`; x.fillRect(-15, -21, 30, 42); x.fillStyle = 'rgba(30,30,26,.6)'; for (let k = 0; k < 8; k++) x.fillRect(-11, -16 + k * 4.4, A(10, 22), 1.4); x.restore(); } });
    cl(13, () => { for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(150,160,140,${A(.05, .3)})`; dot(A(0, 128), 64 + (r() + r() + r() - 1.5) * 34, A(.6, 3)); } });
    cl(14, () => { x.fillStyle = 'rgba(5,9,8,.82)'; for (const a of [-.45, 0, .45]) { x.save(); x.translate(56, 64); x.rotate(a); x.beginPath(); x.ellipse(30, 0, 28, 8, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(54, -4); x.lineTo(68, 0); x.lineTo(54, 4); x.fill(); x.restore(); } x.beginPath(); x.ellipse(50, 64, 20, 17, 0, 0, TAU); x.fill(); });
    cl(15, () => { x.fillStyle = 'rgba(190,190,170,.8)'; x.font = '900 25px Comic Sans MS,Arial'; x.textAlign = 'center'; x.save(); x.translate(64, 64); x.rotate(-.05); x.fillText('JANGAN', 0, -22); x.fillText('BERGERAK', 0, 6); x.fillText('DI AIR', 0, 34); x.restore(); });
  }

  /* ============================ PEMBANGUN ================================== */
  let R, TX = 512, geos = {}, zone = 0, T = null, visKey = -1, zoneMesh = [], finaleOn = false;
  const rnd = RNG(77), rr = (a, b) => a + (b - a) * rnd(), UNBAKED = { lit: 1, skyc: 1 };
  /* bahan turunan: warna disimpan di vertex supaya jumlah gambar kecil. TC = pewarna tambahan */
  const ALIAS = { rub: ['steel', [.15, .15, .16]], yel: ['steel', [2.4, 1.45, .22]], ceil: ['conc', [.62, .62, .58]] };
  /* zona digambar per kelompok */
  const GRP = [0, 1, 1, 2, 1, 3, 3, 3, 4, 4, 5, 5, 6, 6, 6, 7, 8]; let TC = null;
  /* mesin pelan (tekstur 256): bulatan dan petak lebih kasar */
  const coarse = (q) => { if (TX > 256) return q; const P = Geo.prototype; q.cyl = (a, b, r0, r1, n, ...r) => P.cyl.call(q, a, b, r0, r1, Math.max(4, Math.ceil(n * .55)), ...r); q.quad = (o, U, V, nu, nv, ...r) => P.quad.call(q, o, U, V, Math.max(1, Math.round(nu * .55)), Math.max(1, Math.round(nv * .55)), ...r); return q; };
  const g = (m) => { const a = ALIAS[m], k = GRP[zone] + '|' + (a ? a[0] : m), q = geos[k] || (geos[k] = coarse(new Geo())), c = a ? a[1] : [1, 1, 1]; q.m = T; q.c = TC ? [c[0] * TC[0], c[1] * TC[1], c[2] * TC[2], 1] : [c[0], c[1], c[2], 1]; return q; };
  const tint = (r, gg, b) => { TC = r === undefined ? null : [r, gg, b]; };
  const at = (x, y, z, yaw, s) => { T = M4.trs(x, y, z, yaw || 0, s); }, off = () => { T = null; };
  const loc = (x, y, z) => T ? [T[0] * x + T[8] * z + T[12], T[5] * y + T[13], T[2] * x + T[10] * z + T[14]] : [x, y, z];
  const box = (m, x, y, z, a, b, c, k, nb) => g(m).box(x, y, z, a, b, c, k || .4, nb), cy = (m, a, b, r, r2, s, u, v, cap) => g(m).cyl(a, b, r, r2 === undefined ? r : r2, s || 8, u || 1, v || 1, cap);
  /* kolider lokal -> kotak dunia [x0,z0,x1,z1,atas,bawah] */
  const col = (x0, z0, x1, z1, h, lo) => { const p = [loc(x0, 0, z0), loc(x1, 0, z0), loc(x0, 0, z1), loc(x1, 0, z1)], xs = p.map(a => a[0]), zs = p.map(a => a[2]), y = T ? T[13] : 0, b = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), y + h]; if (lo !== undefined) b.push(y + lo); boxes.push(b); return b; };
  const lit = (t, o, U, V, c, w) => { const q = g('lit'); q.col(c[0], c[1], c[2], c[3] || 0); q.quad(o, U, V, 1, 1, w === undefined ? .25 : w, w === undefined ? .25 : w, (t % 4) * .25 + (w === 0 ? .1 : 0), .75 - (t >> 2) * .25 + (w === 0 ? .1 : 0)); };
  const lamp = (x, y, z, r, c, f) => { lamps.push({ x, y, z, r, c, f: f || 0 }); };
  /* dekal dinding (yaw = arah normal) dan lantai, atlas 4x4 */
  const wdec = (t, x, y, z, yaw, w, h, fl, m) => { const s = T; T = null; const nx = Math.cos(yaw), nz = Math.sin(yaw), q = g(m || 'dec'), e = .008 + rnd() * .006, U = [nz * w, 0, -nx * w], a = fl ? -.25 : .25; q.quad([x + nx * e - U[0] / 2, y - h / 2, z + nz * e - U[2] / 2], U, [0, h, 0], 2, 2, a, .25, (t % 4) * .25 + (fl ? .25 : 0), .75 - (t >> 2) * .25); T = s; };
  const fdec = (t, x, z, w, h, rot, y) => { const s = T; T = null; const c = Math.cos(rot || 0), n = Math.sin(rot || 0), q = g('dec'), e = (y || 0) + .006 + rnd() * .008, U = [c * w, 0, n * w], V = [n * h, 0, -c * h]; q.quad([x - (U[0] + V[0]) / 2, e, z - (U[2] + V[2]) / 2], U, V, 2, 2, .25, .25, (t % 4) * .25, .75 - (t >> 2) * .25); T = s; };
  const NS = 13;
  /* pita bahaya kuning-hitam: baris terakhir atlas papan */
  const haz = (o, U, h, L0) => g('sign').quad(o, U, [0, h, 0], 1, 1, L0 / 2, .8 / NS, 0, .1 / NS);
  const sign = (i, x, y, z, yaw, w) => { const s = T; T = null; const nx = Math.cos(yaw), nz = Math.sin(yaw), h = w * .25, U = [nz * w, 0, -nx * w]; g('sign').quad([x + nx * .03 - U[0] / 2, y - h / 2, z + nz * .03 - U[2] / 2], U, [0, h, 0], 1, 1, 1, 1 / NS, 0, 1 - (i + 1) / NS); T = s; };

  /* ---------- dinding, lantai, plafon dari denah ---------- */
  const covered = (x, z) => { const X = x * S, Z = z * S; for (const [a, b] of [[.05, .05], [1.2, .05], [.05, 1.2], [1.2, 1.2]]) { let ok = false; for (const p of plats) if (X + a >= p.x0 && X + a < p.x1 && Z + b >= p.z0 && Z + b < p.z1) { ok = true; break; } if (!ok) return false; } return true; };
  function wallPiece(o, U, y0, y1, zn, u0) { /* potong per pita bahan: lumut < 0, bernoda 0..2.5, polos di atasnya */
    const W0 = ZN[zn][1], bands = W0 === 'slime' ? [[-9, 9, 'slime']] : W0 === 'tile' ? [[-9, 99, 'tile']] : [[-9, 0, 'slime'], [0, 2.5, 'wlow'], [2.5, 99, W0]];
    for (const [a, b, m] of bands) { const p = Math.max(a, y0), q = Math.min(b, y1); if (q - p < .01) continue; const n = Math.max(1, Math.round((q - p) / (m === 'wlow' ? .8 : 1.25))); g(m).quad([o[0], p, o[1]], [U[0], 0, U[1]], [0, q - p, 0], m === 'conc' ? 1 : 2, n, .5, (q - p) / 2.5, u0, p / 2.5); }
  }
  function structure() {
    T = null; const D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let z = 0; z < H2; z++) for (let x = 0; x < W2; x++) {
      const k = sx(x, z); if (!cell[k]) continue; const zn = zone = cell[k] - 1, X = x * S, Z = z * S, b = base[k], c = top[k];
      if (!covered(x, z)) g(b < -1 ? 'slime' : zn === KEND && b > 2.5 ? 'steel' : ZN[zn][2]).quad([X, b, Z + S], [S, 0, 0], [0, 0, -S], b < -1 ? 1 : 2, b < -1 ? 1 : 2, .5, .5, x * .5, -z * .5);
      g(zn === GOR ? 'slime' : 'ceil').quad([X, c, Z], [S, 0, 0], [0, 0, S], c < 5 ? 2 : 1, c < 5 ? 2 : 1, .5, .5, x * .5, z * .5);
      for (const [dx, dz] of D) {
        const n = sx(x + dx, z + dz), op = n >= 0 && cell[n]; /* normal mengarah ke sel ini */
        const o = dx > 0 ? [X + S, Z] : dx < 0 ? [X, Z + S] : dz > 0 ? [X + S, Z + S] : [X, Z], U = dx > 0 ? [0, S] : dx < 0 ? [0, -S] : dz > 0 ? [-S, 0] : [S, 0], u0 = dx ? z * .5 : x * .5;
        if (!op) wallPiece(o, U, b, c, zn, u0); else { if (base[n] > b + .01) wallPiece(o, U, b, Math.min(base[n], c), zn, u0); if (top[n] < c - .01) wallPiece(o, U, Math.max(top[n], b), c, zn, u0); }
      }
    }
  }
  const zoneOf = (p) => zoneI((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2);
  function platforms() {
    T = null;
    for (const p of plats) {
      zone = zoneOf(p); const w = p.x1 - p.x0, d = p.z1 - p.z0, cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2, b0 = Math.min(0, base[subAt(cx, cz)]) || base[subAt(cx, cz)], lo = Math.min(p.h0, p.h1);
      if (p.k === 'step') { /* anak tangga pelat */
        const n = Math.max(2, Math.round(Math.abs(p.h1 - p.h0) / .19)), side = p.k === 'step' ? 'steel' : 'conc';
        for (let i = 0; i < n; i++) { const t = (i + .5) / n, h = p.h0 + (p.h1 - p.h0) * t + .5 * Math.abs(p.h1 - p.h0) / n * 0, a = p.ax === 'x' ? w / n : w, c = p.ax === 'x' ? d : d / n, x = p.ax === 'x' ? p.x0 + w * t : cx, z = p.ax === 'x' ? cz : p.z0 + d * t; box(side, x, b0, z, a, Math.max(.03, h - b0), c, .4, 1); const e = Math.sign(p.h1 - p.h0) * (p.ax === 'x' ? w : d) / n * .5 - Math.sign(p.h1 - p.h0) * .025; if (p.ax === 'x') box('yel', x - e, h - .012, z, .05, .02, d - .02, .4, 1); else box('yel', x, h - .012, z - e, w - .02, .02, .05, .4, 1); }
      } else if (p.k === 'bridge') { const ang = p.h1 - p.h0; g('grate').quad([p.x0, p.h0, p.z1], [w, ang, 0], [0, 0, -d], 2, 1, w / 2.5, d / 2.5); for (const z of [p.z0, p.z1]) { const s = z === p.z0 ? 0 : 1; g('steel').quad(s ? [p.x0, p.h0 - .22, z] : [p.x1, p.h1 - .22, z], s ? [w, ang, 0] : [-w, -ang, 0], [0, .24, 0], 1, 1, 1, .1); } for (let i = 0; i < 3; i++) { const y = .16 + i * .26; if (y < lo - .1) cy(i & 1 ? 'steel' : 'rust', [cx, y, p.z0 - .0], [cx, y, p.z1 + .0], .14, .14, 8, 1, 1); cy('rust', [p.x0, .15 + i * .2, p.z0 + .3 + i * .42], [p.x1, .15 + i * .2, p.z0 + .3 + i * .42], .13, .13, 8, 1, 1); } }
      else {
        const m = p.k === 'gen' || p.k === 'solid' ? 'conc' : 'steel', h = p.h0, nx = Math.max(1, Math.round(w / 1.25)), nz = Math.max(1, Math.round(d / 1.25));
        g(p.k === 'solid' ? ZN[zone][2] : 'grate').quad([p.x0, h, p.z1], [w, 0, 0], [0, 0, -d], nx, nz, w / 2.5, d / 2.5);
        for (const [o, U, L0, n] of [[[p.x0, b0, p.z1], [w, 0, 0], w, nx], [[p.x1, b0, p.z0], [-w, 0, 0], w, nx], [[p.x1, b0, p.z1], [0, 0, -d], d, nz], [[p.x0, b0, p.z0], [0, 0, d], d, nz]]) { const mx = o[0] + U[0] / 2, mz = o[2] + U[2] / 2, ox = U[2] ? Math.sign(o[0] - cx) * .1 : 0, oz = U[0] ? Math.sign(o[2] - cz) * .1 : 0; if (floor0(mx + ox, mz + oz) > h - .02) continue; g(b0 < -1 ? 'slime' : m === 'conc' ? 'wlow' : m).quad(o, U, [0, h - b0, 0], n, 1, L0 / 2.5, (h - b0) / 2.5, 0, b0 / 2.5); haz([o[0] + ox * .08, h - .13, o[2] + oz * .08], U, .13, L0); }
      }
    }
  }

  /* ============================== PROPERTI ================================= */
  const flange = (a, b, r, m, n) => { const L0 = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), d = [(b[0] - a[0]) / L0, (b[1] - a[1]) / L0, (b[2] - a[2]) / L0]; for (let i = 0; i <= n; i++) { const t = i / n * L0, p = d.map((v, k) => a[k] + v * t); cy(m || 'steel', p.map((v, k) => v - d[k] * .04), p.map((v, k) => v + d[k] * .04), r * 1.35, r * 1.35, 10, 1, .1, true); } };
  const pipe = (pts, r, m, seg) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L0 = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); cy(m || 'rust', a, b, r, r, seg || 8, Math.max(1, Math.round(r * 5)), Math.max(1, Math.round(L0 / 2.5))); if (r > .05) flange(a, b, r, 'steel', Math.max(1, Math.round(L0 / 3))); if (i) g(m || 'rust').sphere(a[0], a[1], a[2], r * 1.12, 8, 1); } };
  const cable = (a, b, sag, r) => { let p = a; for (let i = 1; i <= 8; i++) { const t = i / 8, q = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * PI) * sag, lerp(a[2], b[2], t)]; cy('rub', p, q, r || .016, r || .016, 4); p = q; } };
  const shade = (x0, z0, x1, z1, y) => { const p = loc((x0 + x1) / 2, 0, (z0 + z1) / 2), a = loc(x0, 0, z0), b = loc(x1, 0, z1); fdec(6, p[0], p[2], Math.abs(b[0] - a[0]) * 1.45 + .25, Math.abs(b[2] - a[2]) * 1.45 + .25, 0, p[1] + (y || 0)); };
  const rail = (x0, z0, x1, z1, y, y1, nocol) => { const L0 = hyp(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L0 / 1.3)); y1 = y1 === undefined ? y : y1; for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(x0, x1, t), z = lerp(z0, z1, t), h = lerp(y, y1, t); cy('steel', [x, h, z], [x, h + 1, z], .022, .022, 5); } for (const h of [.52, 1]) cy('yel', [x0, y + h, z0], [x1, y1 + h, z1], .024, .024, 6, 1, Math.round(L0)); if (!nocol) boxes.push([Math.min(x0, x1) - .05, Math.min(z0, z1) - .05, Math.max(x0, x1) + .05, Math.max(z0, z1) + .05, Math.max(y, y1) + 1.02, Math.min(y, y1) - .1]); };
  const P = {
    /* lampu darurat kurungan: k terang, c warna */
    emg(x, y, z, yaw, k, c, r) { const o = T; at(x, y, z, yaw); c = c || [1.7, .72, .16]; box('steel', .03, -.13, 0, .06, .26, .2); const q = g('lit'); q.col(Math.min(1, c[0]), Math.min(1, c[1]), Math.min(1, c[2]), 0); q.sphere(.1, 0, 0, .06, 8, 0, 1.3); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78; cy('rub', [.05, Math.sin(a) * .1, Math.cos(a) * .09], [.2, Math.sin(a) * .05, Math.cos(a) * .05], .008, .008, 4); } const p = loc(.45, 0, 0); lamp(p[0], p[1], p[2], r || 8, c.map(v => v * (k || 1) * 2.9)); T = o; },
    /* lampu gantung pabrik */
    pend(x, y0, y, z, k, c, r) { const o = T; at(x, 0, z); cy('rub', [0, y, 0], [0, y0, 0], .012, .012, 4); cy('paint', [0, y + .22, 0], [0, y - .02, 0], .07, .3, 12, 2, .2); cy('steel', [0, y + .2, 0], [0, y + .36, 0], .07, .05, 8); const q = g('lit'); c = c || [1.7, .95, .4]; if (k) { q.col(Math.min(1, c[0]), Math.min(1, c[1]), Math.min(1, c[2]), 0); q.sphere(0, y + .03, 0, .085, 8, 0); lamp(x, y - .12, z, r || 9, c.map(v => v * k * 2)); } T = o; },
    beacon(x, y, z, yaw) { const o = T; at(x, y, z, yaw); box('steel', .08, -.16, 0, .16, .1, .2); cy('rub', [.12, -.06, 0], [.12, 0, 0], .09, .09, 10, 1, 1, true); T = o; const p = [x + Math.cos(yaw) * .12, y + .09, z + Math.sin(yaw) * .12]; data.beacons.push({ x: p[0], y: p[1], z: p[2], zone: zoneI(p[0] + Math.cos(yaw) * .3, p[2] + Math.sin(yaw) * .3) }); },
    turbine(x, z, y, i) { /* generator tegak: alas, rumah stator beralur, kubah, eksiter */
      const o = T; at(x, y, z, 0); cy('steel', [0, 0, 0], [0, .34, 0], 1.95, 1.9, 24, 5, .2); g('steel').cyl([0, .34, 0], [0, .35, 0], 1.9, 1.62, 24, 5, .1); cy('paint', [0, .3, 0], [0, 2.0, 0], 1.62, 1.62, 24, 4, .8); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, c = Math.cos(a), s = Math.sin(a), b = T; at(x + c * 1.68, y + .34, z + s * 1.68, a); box('paint', 0, 0, 0, .16, 1.62, .1, .5); box('rub', -.03, .5, .42, .06, .8, .5); T = b; }
      cy('steel', [0, 2.0, 0], [0, 2.14, 0], 1.82, 1.82, 24, 5, .1, true); cy('paint', [0, 2.14, 0], [0, 2.75, 0], 1.6, .95, 24, 4, .4); cy('steel', [0, 2.75, 0], [0, 2.86, 0], 1.05, 1.05, 18, 3, .1, true); cy('rust', [0, 2.86, 0], [0, 3.5, 0], .62, .62, 16, 2, .3); cy('steel', [0, 3.5, 0], [0, 3.62, 0], .7, .7, 16, 2, .1, true); cy('paint', [0, 3.62, 0], [0, 4.0, 0], .32, .26, 12, 1, .2, true); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; cy('steel', [Math.cos(a) * .92, 2.86, Math.sin(a) * .92], [Math.cos(a) * .92, 2.93, Math.sin(a) * .92], .045, .045, 6, 1, 1, true); }
      pipe([[1.2, 2.3, 1.2], [1.6, 3.1, 1.6], [1.6, 8.9 - y, 1.6]], .1, 'rust'); box('steel', 0, .9, 1.7, .7, .8, .12); box('yel', 0, 1.74, 1.74, .7, .06, .1); lit(4, [-.3, 1.0, 1.77], [.28, 0, 0], [0, .28, 0], [.16, .15, .12]); lit(4, [.03, 1.0, 1.77], [.28, 0, 0], [0, .28, 0], [.16, .15, .12]); lit(3, [-.28, 1.36, 1.77], [.56, 0, 0], [0, .28, 0], i === 2 ? [.7, .7, .7] : [.10, .10, .10]);
      col(-1.9, -.8, 1.9, .8, 3.4); col(-.8, -1.9, .8, 1.9, 3.4); col(-1.4, -1.4, 1.4, 1.4, 3.4); T = o; },
    desk(len) { box('paint', 0, 0, 0, .8, .78, len, .5); g('steel').quad([.42, .78, len / 2], [0, 0, -len], [-.5, .28, 0], 4, 1, len / 2.5, .25); box('steel', -.24, .78, 0, .32, .28, len, .5); for (let i = 0, n = Math.floor(len / .5); i < n; i++) { const z = -len / 2 + .3 + i * .5; lit(i % 3 ? 3 : 4, [.33, .845, z + .17], [0, 0, -.34], [-.24, .134, 0], i % 3 ? [.55, .55, .55] : [.3, .28, .22]); } shade(-.4, -len / 2, .4, len / 2); col(-.42, -len / 2, .42, len / 2, 1.06); },
    /* lemari panel berdiri */
    rack(on, len) { len = len || .9; box('paint', 0, 0, 0, .5, 2.05, len, .5); box('steel', .255, .1, 0, .02, 1.85, len - .1, .5); for (let i = 0; i < 2; i++) lit(4, [.27, 1.5, (i ? .02 : .34) * len + .0], [0, 0, -.32 * len], [0, .32, 0], [.2, .19, .15]); lit(3, [.27, 1.05, .34 * len], [0, 0, -.68 * len], [0, .34, 0], on ? [.8, .8, .8] : [.08, .08, .08]); for (let i = 0; i < 4; i++) { box('rub', .28, .35 + (i >> 1) * .3, (i & 1 ? 1 : -1) * .2 * len, .05, .16, .06); } shade(-.25, -len / 2, .25, len / 2); col(-.26, -len / 2, .27, len / 2, 2.05); if (on) { const p = loc(.7, 1.3, 0); lamp(p[0], p[1], p[2], 2.6, [.7, .34, .12]); } },
    chair() { box('rub', 0, .44, 0, .44, .07, .44); box('rub', -.22, .62, 0, .05, .42, .4); cy('steel', [0, .08, 0], [0, .44, 0], .025); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; cy('steel', [0, .09, 0], [Math.cos(a) * .25, .04, Math.sin(a) * .25], .018, .014, 5); } },
    locker() { box('paint', 0, 0, 0, .55, 1.95, .6, .5); for (let i = 0; i < 5; i++) box('rub', .275, 1.5 + i * .06, 0, .012, .022, .36); box('steel', .29, .95, .2, .03, .14, .03); shade(-.28, -.3, .28, .3); col(-.28, -.3, .28, .3, 1.95); },
    shelf(len) { for (const x of [-.24, .24]) for (const z of [-len / 2 + .03, len / 2 - .03]) box('rust', x, 0, z, .045, 2.1, .045); for (const y of [.18, .78, 1.38, 1.98]) box('steel', 0, y, 0, .54, .03, len, .5); for (let j = 0; j < 3; j++) for (let z = -len / 2 + .22; z < len / 2 - .2;) { const w = rr(.18, .36), k = rnd(), y = .21 + j * .6; if (k < .25) { z += w; continue; } if (k < .6) box('wood', rr(-.05, .05), y, z + w / 2, .36, rr(.16, .4), w * .9, .7); else if (k < .8) cy('rust', [0, y, z + .1], [0, y + .28, z + .1], .1, .1, 9, .6, .4, true); else box('paint', 0, y, z + w / 2, .38, rr(.12, .3), w * .85, .7); z += w; } shade(-.27, -len / 2, .27, len / 2); col(-.28, -len / 2, .28, len / 2, 2.1); },
    crate(s) { box('wood', 0, 0, 0, s, s, s, .8); const e = s / 2 + .01; for (const a of [-1, 1]) { for (const m of [-1, 1]) { box('wood', a * e, 0, m * (s / 2 - .05), .03, s, .1, .5); box('wood', m * (s / 2 - .05), 0, a * e, .1, s, .03, .5); } box('wood', a * e, s - .1, 0, .03, .1, s, .5); box('wood', 0, s - .1, a * e, s, .1, .03, .5); } shade(-s / 2, -s / 2, s / 2, s / 2); col(-s / 2, -s / 2, s / 2, s / 2, s); },
    barrel(m) { cy(m || 'rust', [0, 0, 0], [0, .88, 0], .29, .29, 12, 1.4, .7, true); for (const y of [.02, .3, .58, .86]) cy('steel', [0, y - .015, 0], [0, y + .015, 0], .305, .305, 12, 1, .1); shade(-.3, -.3, .3, .3); col(-.29, -.29, .29, .29, .88); },
    trafo() { /* trafo minyak: badan, sirip, isolator */ box('conc', 0, 0, 0, 2.3, .22, 3.3, .4); box('paint', 0, .22, 0, 1.3, 1.9, 2.4, .5); box('steel', 0, 2.12, 0, 1.44, .08, 2.54, .5); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) box('paint', s * .86, .45, -1.05 + i * .26, .42, 1.45, .05, .5); cy('paint', [-.5, 2.55, -.9], [-.5, 2.55, .9], .24, .24, 12, 2, 1, true); for (const z of [-.6, .6]) cy('steel', [-.5, 2.2, z], [-.5, 2.36, z], .05, .05, 6); for (let i = 0; i < 3; i++) { const z = -.75 + i * .75; for (let k = 0; k < 5; k++) cy('rust', [.32, 2.2 + k * .13, z], [.32, 2.29 + k * .13, z], .13 - k * .008, .07, 10, 1, .1); cy('steel', [.32, 2.8, z], [.32, 3.05, z], .025, .025, 6); } shade(-1.15, -1.65, 1.15, 1.65); col(-1.15, -1.65, 1.15, 1.65, 2.6); },
    pump() { box('conc', 0, 0, 0, 1.1, .3, 2.1, .5); cy('paint', [0, .78, -.95], [0, .78, .1], .42, .42, 14, 2, .6, true); for (let i = 0; i < 6; i++) cy('steel', [0, .78, -.85 + i * .16], [0, .78, -.82 + i * .16], .47, .47, 14, 1, .1, true); cy('steel', [0, .78, .1], [0, .78, .45], .1, .1, 8); cy('rust', [-.24, .72, .65], [.24, .72, .65], .46, .46, 14, 2, .4, true); pipe([[0, 1.1, .75], [0, 2.4, .75], [0, 4.4, .75]], .17, 'rust'); shade(-.55, -1.05, .55, 1.05); col(-.56, -1.06, .56, 1.06, 1.3); },
    pillar(x, z, s, h) { const o = T; at(x, 0, z); for (const [a, U] of [[[-s / 2, s / 2], [s, 0]], [[s / 2, -s / 2], [-s, 0]], [[s / 2, s / 2], [0, -s]], [[-s / 2, -s / 2], [0, s]]]) { g('steel').quad([a[0], 0, a[1]], [U[0], 0, U[1]], [0, 2.5, 0], 1, 3, s / 2.5, 1, rnd()); g('conc').quad([a[0], 2.5, a[1]], [U[0], 0, U[1]], [0, h - 2.5, 0], 1, Math.max(1, Math.round((h - 2.5) / 1.6)), s / 2.5, (h - 2.5) / 2.5, rnd()); } col(-s / 2, -s / 2, s / 2, s / 2, h); T = o; },
    ladder(x, z, y0, y1, yaw) { const o = T; at(x, 0, z, yaw); for (const s of [-.2, .2]) box('rust', .06, y0, s, .03, y1 - y0, .05); for (let y = y0 + .2; y < y1; y += .3) cy('rust', [.07, y, -.2], [.07, y, .2], .014, .014, 5); T = o; },
    chain(x, y0, y1, z) { const o = T; T = null; let i = 0; for (let y = y0; y > y1; y -= .11) { const a = i++ & 1; box('rust', x, y - .12, z, a ? .02 : .07, .13, a ? .07 : .02, 1); } T = o; }
  };

  /* ---------- katup, pintu, palang ---------- */
  const mesh1 = (f) => { const o = {}; f((m) => { const a = ALIAS[m], k = a ? a[0] : m, q = o[k] || (o[k] = new Geo()); if (!UNBAKED[k]) q.c = a ? [Math.sqrt(a[1][0] / 2.4), Math.sqrt(a[1][1] / 2.4), Math.sqrt(a[1][2] / 2.4), .6] : [1, 1, 1, 1]; return q; }); return R.mesh(Object.keys(o).map(k => [o[k], k])); };
  const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  function valve(x, z, yaw, name, sg) {
    const y = floor0(x + Math.cos(yaw) * .4, z + Math.sin(yaw) * .4); zone = zoneI(x + Math.cos(yaw) * .4, z + Math.sin(yaw) * .4); at(x, y, z, yaw);
    box('steel', .1, .55, 0, .2, 1.2, .7, .5); cy('rust', [.2, 1.15, 0], [.36, 1.15, 0], .1, .08, 10, 1, .2); pipe([[.14, 0, -.55], [.14, 2.4, -.55]], .12, 'rust'); pipe([[.14, 0, .55], [.14, 2.4, .55]], .12, 'rust'); pipe([[.14, 1.15, -.55], [.14, 1.15, .55]], .1, 'paint'); lit(4, [.215, 1.52, .15], [0, 0, -.3], [0, .3, 0], [.4, .36, .28]); sign(sg, x + Math.cos(yaw) * .02, y + 2.15, z + Math.sin(yaw) * .02, yaw, 1.3);
    const l = loc(.9, 2.75, 0); off(); P.emg(x + Math.cos(yaw) * .02, y + 2.62, z + Math.sin(yaw) * .02, yaw, .8, [1.8, .42, .08], 6);
    const w = [x + Math.cos(yaw) * .4, y + 1.15, z + Math.sin(yaw) * .4], v = { x: w[0], y: w[1], z: w[2], yaw, zone: ZN[zone][0], name, zi: zone, stand: { x: x + Math.cos(yaw) * 1.05, z: z + Math.sin(yaw) * 1.05, y }, a: 0 }; v.dyn = { mesh: meshes.wheel, m: M4.id(), mul: [1, 1, 1, 1], c: w, r: .6 }; data.valves.push(v); setValve(data.valves.length - 1, 0);
  }
  function setValve(i, a) { const v = data.valves[i]; v.a = a; v.dyn.m = M4.mul(M4.trs(v.x, v.y, v.z, v.yaw), rotX(a)); }
  function setExit(k) { const e = data.exitDoor; e.k = clamp(k, 0, 1); e.dyn.m = M4.trs(e.x + .06, e.y, e.z - .55, e.yaw + PI - 1.75 * smooth(0, 1, e.k)); }
  function setLanding(i, k) { const l = data.landings[i]; l.k = clamp(k, 0, 1); const s = smooth(0, 1, l.k); l.dyn.m = M4.trs(l.hx, l.y, l.hz, l.hy + 1.6 * s); }

  function doors() {
    meshes.wheel = mesh1(G => { const n = 18, r = .33; let p = null; for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = [0, Math.cos(a) * r, Math.sin(a) * r]; if (p) G('valr').cyl(p, q, .028, .028, 7, 1, .3); p = q; } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G('valr').cyl([0, 0, 0], [0, Math.cos(a) * r, Math.sin(a) * r], .024, .018, 6, 1, .5); } G('valr').cyl([-.05, 0, 0], [.05, 0, 0], .07, .06, 10, 1, .2, true); G('valr').sphere(.0, r, 0, .045, 7, 1); });
    const plate = mesh1(G => { G('paint').box(0, 0, .55, .09, 2.1, 1.1, .5); for (const y of [.25, 1.0, 1.75]) G('steel').box(-.06, y, .55, .04, .1, 1.04, .5); G('steel').box(.0, .02, .03, .14, 2.06, .06, .5); G('steel').box(0, .02, 1.07, .14, 2.06, .06, .5); G('yel').box(-.055, 1.35, .55, .02, .16, .9, .5); const n = 14, r = .2; let p = null; for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = [-.13, 1.15 + Math.cos(a) * r, .55 + Math.sin(a) * r]; if (p) G('valr').cyl(p, q, .02, .02, 6, 1, .3); p = q; } for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; G('valr').cyl([-.1, 1.15, .55], [-.13, 1.15 + Math.cos(a) * r, .55 + Math.sin(a) * r], .015, .015, 5, 1, .5); } });
    data.exitDoor = { x: 60, y: 2.6, z: 26.25, yaw: PI, k: 0, stand: { x: 58.9, z: 26.25 } }; data.exitDoor.dyn = { mesh: plate, m: M4.id(), mul: [1, 1, 1, 1], c: [60, 3.6, 26.25], r: 1.8 }; setExit(0);
    const gate = mesh1(G => { for (const y of [.05, 1.05, 2.0]) G('rust').box(0, y, .75, .06, .07, 1.5, .5); for (let i = 0; i <= 10; i++) G('rust').cyl([0, .05, .02 + i * .146], [0, 2.05, .02 + i * .146], .016, .016, 5, 1, 1); G('yel').box(-.0, 1.0, .75, .09, .16, 1.46, .5); const n = 14, r = .19; let p = null; for (let i = 0; i <= n; i++) { const a = i / n * TAU; for (const s of [-1, 1]) { const q = [s * .12, 1.1 + Math.cos(a) * r, .75 + Math.sin(a) * r]; if (i) { const a0 = (i - 1) / n * TAU; G('valr').cyl([s * .12, 1.1 + Math.cos(a0) * r, .75 + Math.sin(a0) * r], q, .02, .02, 6, 1, .3); } } } });
    /* palang 1: sesudah 5 sisi (sudut timur laut), menutup awal sisi timur; palang 2: sesudah 10 sisi (sudut tenggara), menutup awal sisi selatan */
    const c = T0, a = c.inn, h = c.half; data.landings = [
      { n: 5, x: c.cx + 3, z: c.cz - 3, y: c.ys + 10, yaw: -PI / 2, box: [c.cx + a, c.cz - a - .08, c.cx + h, c.cz - a + .08], hx: c.cx + h - .02, hz: c.cz - a, hy: PI / 2 },
      { n: 10, x: c.cx + 3, z: c.cz + 3, y: c.ys + 20, yaw: 0, box: [c.cx + a - .08, c.cz + a, c.cx + a + .08, c.cz + h], hx: c.cx + a, hz: c.cz + h - .02, hy: PI }];
    data.landings.forEach((l, i) => { l.s = 3 + l.n * 6; l.k = 0; l.dyn = { mesh: gate, m: M4.id(), mul: [.9, .9, .9, .9], c: [l.x, l.y + 1, l.z], r: 2.4, hide: true }; setLanding(i, 0); });
  }

  /* ---------- menara dan puncak ---------- */
  function tower() {
    zone = MENARA; T = null; const c = T0, h = c.half, y1 = c.y1 + 2.6; const nY = 26;
    for (const [o, U] of [[[c.cx + h, c.cz - h], [0, 2 * h]], [[c.cx - h, c.cz + h], [0, -2 * h]], [[c.cx + h, c.cz + h], [-2 * h, 0]], [[c.cx - h, c.cz - h], [2 * h, 0]]]) for (let k = 0; k < 2; k++) { const a = k ? 1 : c.y0, b = k ? y1 : 1; g(k ? 'conc' : 'slime').quad([o[0], a, o[1]], [U[0], 0, U[1]], [0, b - a, 0], 5, k ? nY : 3, 3, (b - a) / 2.5, 0, a / 2.5); }
    g('ceil').quad([c.cx - h, y1, c.cz - h], [2 * h, 0, 0], [0, 0, 2 * h], 4, 4, 3, 3); g('slime').quad([c.cx - h, c.y0, c.cz + h], [2 * h, 0, 0], [0, 0, -2 * h], 2, 2, 3, 3);
    const a = c.inn, wS = h - a, corner = (sx0, sz0, y) => { box('grate', c.cx + sx0 * (a + wS / 2), y - .06, c.cz + sz0 * (a + wS / 2), wS, .06, wS, .4); box('steel', c.cx + sx0 * (a + wS / 2), y - .16, c.cz + sz0 * a, wS, .12, .06); box('steel', c.cx + sx0 * a, y - .16, c.cz + sz0 * (a + wS / 2), .06, .12, wS); };
    box('grate', c.cx - a - wS / 2, c.ys - .06, c.cz + a / 2 - a / 2, wS, .06, 2 * a, .4); corner(-1, -1, c.ys); corner(-1, 1, c.ys);
    const posAt = (n, t, off0) => { const q = n & 3, v = -a + t * 2 * a, m = a + off0; return q === 0 ? [c.cx + v, c.cz - m] : q === 1 ? [c.cx + m, c.cz + v] : q === 2 ? [c.cx - v, c.cz + m] : [c.cx - m, c.cz - v]; };
    for (let n = 0; n < c.sides; n++) {
      const y = c.ys + n * c.rise, ax = !(n & 1), K = 10; for (let i = 0; i < K; i++) { const t = (i + .5) / K, p = posAt(n, t, wS / 2), Y = y + (i + .5) / K * c.rise; box('grate', p[0], Y - .035, p[1], ax ? .47 : wS - .06, .045, ax ? wS - .06 : .47, .4); const e = posAt(n, i / K + .012, wS / 2); box('yel', e[0], Y - .03, e[1], ax ? .04 : wS - .06, .05, ax ? wS - .06 : .04, .4); }
      for (const o of [.02, wS - .06]) { const p = posAt(n, 0, o), q = posAt(n, 1, o); const u = [q[0] - p[0], c.rise, q[1] - p[1]]; for (const s of [0, 1]) { const A = s ? [q[0], y + c.rise - .2, q[1]] : [p[0], y - .2, p[1]]; g('steel').quad(A, s ? u.map(v => -v) : u, [0, .22, 0], 2, 1, 2, .1); } }
      const p0 = posAt(n, 0, .06), p1 = posAt(n, 1, .06); for (const H0 of [.5, 1]) cy('yel', [p0[0], y + H0, p0[1]], [p1[0], y + c.rise + H0, p1[1]], .024, .024, 5, 1, 4); for (let i = 0; i <= 3; i++) { const p = posAt(n, i / 3, .06), Y = y + i / 3 * c.rise; cy('steel', [p[0], Y, p[1]], [p[0], Y + 1, p[1]], .02, .02, 5); }
      const q = n & 3; corner(q === 0 || q === 1 ? 1 : -1, q === 1 || q === 2 ? 1 : -1, y + c.rise);
      const L0 = posAt(n, .5, wS - .02), yw = q === 0 ? PI / 2 : q === 1 ? PI : q === 2 ? -PI / 2 : 0; if (n % 3 === 1) P.emg(L0[0], y + 3.0, L0[1], yw, n % 2 ? .75 : .55, n % 2 ? [1.8, .7, .15] : [1.7, .3, .08], 9); else if (n % 3 === 2) wdec(1, L0[0], y + 2.2, L0[1], yw, 3, 2.4);
      if (n % 5 === 3) wdec(10, L0[0], y + 2.3, L0[1], yw, 1.3, 1.3);
    }
    rail(c.cx - a + .02, c.cz + a, c.cx - a + .02, c.cz - a, c.ys, c.ys, 1); /* sisi barat paling bawah */
    P.ladder(c.cx - 1.4, c.cz + h - .02, c.y0, 9, -PI / 2); pipe([[c.cx + h - .25, c.y0, c.cz - h + .25], [c.cx + h - .25, y1, c.cz - h + .25]], .16, 'rust'); pipe([[c.cx - h + .2, c.y0, c.cz + h - .2], [c.cx - h + .2, y1, c.cz + h - .2]], .1, 'rust'); P.chain(c.cx + .3, y1, 14, c.cz - .2); cable([c.cx - .4, y1, c.cz + .3], [c.cx - .2, 5, c.cz], 0, .02);
    /* pintu masuk (barat) dan pintu puncak (timur, sudut tenggara) */
    at(c.cx - h, c.ys, c.cz, 0); box('paint', .05, 0, 0, .08, 2.1, 1.1); for (const s of [-.6, .6]) box('steel', .06, 0, s, .12, 2.2, .1); box('steel', .06, 2.1, 0, .12, .1, 1.3); at(c.cx + h, c.y1, c.cz + 3, PI); box('steel', .05, 0, -.62, .1, 2.2, .1); box('steel', .05, 0, .62, .1, 2.2, .1); box('steel', .05, 2.15, 0, .1, .1, 1.34); lit(0, [.02, 0, .56], [0, 0, -1.12], [0, 2.15, 0], [.10, .15, .2], 0); lit(1, [.06, 2.3, .25], [0, 0, -.5], [0, .5, 0], [.8, .8, .8]); off(); lamp(c.cx + h - .5, c.y1 + 1.2, c.cz + 3, 6, [.25, .45, .6]); lamp(c.cx, c.y0 + 6, c.cz, 12, [.10, .22, .22]); lamp(c.cx, c.y1 + 1.8, c.cz, 9, [.3, .5, .62], 1.4); lamp(c.cx, c.y1 - 8, c.cz, 12, [.05, .1, .12], .5);
    data.shaft = { cx: c.cx, cz: c.cz, half: h, inn: a, y0: c.y0, y1: c.y1, len: stairLen, enter: { x: c.cx - 3, y: c.ys, z: c.cz, yaw: -PI / 2 } };
  }
  function crest() {
    zone = PUNCAK; T = null; const y = T0.y1, x0 = 70, x1 = 75.4, z0 = -6, z1 = 62, wy = 28.1; data.top = { x: 72.6, y, z: 29.25, yaw: 0, x0: x0 + .1, x1: x1 - .5, z0: 14, z1: 46, water: wy };
    const n = 28; g('floor').quad([x0, y, z1], [x1 - x0, 0, 0], [0, 0, z0 - z1], 4, n, 2.2, 27); for (const [a, b] of [[z0, 25.6], [33.4, z1]]) { const x = x1, m = (a + b) / 2, l = b - a; box('conc', x - .2, y, m, .4, .92, l, .4); box('conc', x - .2, y + .92, m, .56, .12, l, .4); for (let z = a + .3; z < b; z += 4) box('conc', x - .24, y, z, .62, 1.16, .5, .4); }
    /* parapet runtuh: puing dan tulangan besi */ for (let i = 0; i < 22; i++) { const z = 25.7 + i * .35, h = .12 + .5 * Math.pow(Math.abs(i / 10.5 - 1), 2.2) * rr(.6, 1.2) + rr(0, .10); box('conc', x1 - .2 + rr(-.05, .05), y, z, rr(.34, .44), h, .37, .4); if (i % 3 === 0) cy('rust', [x1 - .2, y + h - .05, z], [x1 - .2 + rr(-.1, .45), y + h + rr(.25, .6), z + rr(-.25, .25)], .012, .010, 4); } for (let i = 0; i < 12; i++) { at(rr(73.4, 74.9), y - .03, rr(26, 33), rnd() * 3); const s = rr(.1, .34); box('conc', 0, 0, 0, s * 1.3, s * .7, s, .5); } off();
    g('slime').quad([x1, wy - 2, z1], [0, 0, z0 - z1], [0, y - wy + 2, 0], n, 3, 27, 3); /* muka bendungan sisi waduk */
    g('conc').quad([x0, y, z0], [0, 0, z1 - z0], [0, -.01, 0], 1, 1, 1, 1); rail(x0 + .1, z0, x0 + .1, 22.4, y, y, 1); rail(x0 + .1, 30.1, x0 + .1, z1, y, y, 1);
    /* rumah menara */ box('conc', 66.25, y, 26.25, 7.5, 3.0, 7.5, .4); box('conc', 66.25, y + 3, 26.25, 8.1, .3, 8.1, .4); at(70, y, 29.25, 0); box('paint', .03, 0, 0, .06, 2.1, 1.1); box('steel', .05, 0, -.62, .1, 2.2, .1); box('steel', .05, 0, .62, .1, 2.2, .1); box('steel', .05, 2.1, 0, .1, .1, 1.34); off(); P.emg(70.02, y + 2.6, 29.25, 0, 1.0, [1.7, .8, .22], 8);
    for (const z of [18, 41]) { cy('rust', [74.6, y, z], [74.6, y + 4.4, z], .07, .05, 8); cy('rust', [74.6, y + 4.4, z], [73.4, y + 4.6, z], .04, .04, 6); box('steel', 73.3, y + 4.52, z, .5, .1, .2); } lit(0, [73.1, y + 4.515, 17.93], [.4, 0, 0], [0, 0, .14], [.9, .75, .5], 0); lamp(73.3, y + 4.3, 18, 11, [1.3, .95, .5]);
    sign(0, 70.02, y + 2.0, 25.2, 0, 2.4); lamp(76, y + 14, 29, 70, [.02, .035, .045], 1.2);
    for (let i = 0; i < 9; i++) fdec(0, rr(71, 74), rr(10, 50), rr(1.5, 3.4), rr(1.5, 3.4), rnd() * 6, y);
    /* bukit seberang: siluet hitam */ { zone = PUNCAK; const q = g('skyc'); q.col(.015, .02, .022, 0); const K = 40; for (let i = 0; i < K; i++) { const f = (t) => 5 + 5.5 * N.fbm(t * 1.0, .3, 5, 4) + 3 * Math.sin(t * 9), a = -1.35 + i / K * 2.7, b = -1.35 + (i + 1) / K * 2.7, r = 62; const A = [75 + Math.cos(a) * r, 29 + Math.sin(a) * r], B = [75 + Math.cos(b) * r, 29 + Math.sin(b) * r], b0 = q.n, ya = wy + f(i / K), yb = wy + f((i + 1) / K); q.vert(A[0], wy - 1, A[1], -1, 0, 0, 0, 0, 1, .05, .05); q.vert(B[0], wy - 1, B[1], -1, 0, 0, 0, 0, 1, .05, .05); q.vert(B[0], yb, B[1], -1, 0, 0, 0, 0, 1, .05, .05); q.vert(A[0], ya, A[1], -1, 0, 0, 0, 0, 1, .05, .05); q.i.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3); } }
    data.sails = [[88, 27, .4], [94, 34, -.5], [101, 22, .9], [98, 41, 2.6], [108, 31, -.2], [112, 16, 1.4], [90, 17, 2.2], [116, 42, .1]].map(p => ({ x: p[0], z: p[1], yaw: p[2] }));
    meshes.sail = mesh1(G => { const q = G('sailm'), K = 22, pr = (t) => 2.5 * Math.pow(Math.sin(PI * clamp(Math.pow(t, .85) * .97 + .02, 0, 1)), .62) * (1 - (Math.floor(t * 22) & 1) * .07 - .16 * ((Math.floor(t * 11) * 7 % 5) / 5)); for (const s of [1, -1]) { const b = q.n; for (let i = 0; i <= K; i++) { const t = i / K, x = 1.7 - t * 3.6; for (const v of [0, 1]) q.vert(x + v * -.15, v ? pr(t) : -.3, s * .03 * (1 - v), 0, 0, s, 1, 0, 0, t * 2, v); } for (let i = 0; i < K; i++) { const a = b + i * 2; s > 0 ? q.i.push(a, a + 1, a + 3, a, a + 3, a + 2) : q.i.push(a, a + 3, a + 1, a, a + 2, a + 3); } } G('sailm').sphere(3.9, .02, 0, .34, 8, 1, .5); G('sailm').cyl([3.9, .02, 0], [5.0, -.02, 0], .2, .09, 7, 1, 1, true); });
    data.sails.forEach(s => { s.dyn = { mesh: meshes.sail, m: M4.trs(s.x, wy, s.z, s.yaw), mul: [.10, .13, .14, .34], c: [s.x, wy, s.z], r: 5, hide: true, noShadow: true }; });
  }

  /* =============================== ISI RUANG ================================ */
  const spot = (k, x, z, y) => data[k].push({ x, z, y: y === undefined ? floor0(x, z) : y });
  function furnish() {
    /* AULA */
    zone = AULA; P.turbine(30, 23, .7, 0); P.turbine(38.5, 23, 1.3, 1); P.turbine(47, 23, 1.9, 2);
    for (const [x, z] of [[26, 34], [34, 34], [42, 34]]) P.pillar(x, z, .7, 9);
    at(36, 0, 36.4, PI / 2); P.crate(1.1); at(37.3, 0, 36.6, .0); P.crate(.8); at(46.6, 0, 38.9, 0); P.barrel(); at(47.3, 0, 38.4, 0); P.barrel('paint'); at(26.3, 0, 18.1, 0); P.barrel('paint'); at(59.4, 0, 19, 0); P.crate(.9); at(25.4, 0, 35.8, 0); P.rack(1, 1.4); at(25.4, 0, 37.4, 0); P.rack(0, 1.4); off();
    rail(57.05, 23.6, 57.05, 25.1, 2.6); rail(57.05, 27.6, 57.05, 28.9, 2.6); rail(36.6, 38.05, 38.6, 38.05, 1.9); rail(40.4, 38.05, 44, 38.05, 1.9);
    P.emg(25.02, 3.2, 21, 0, .9); P.emg(59.98, 4.2, 20, PI, .8); P.emg(37, 3.8, 39.98, -PI / 2, .9); P.emg(34.2, 4.6, 17.52, PI / 2, 2.6, [1.7, .78, .2], 15); P.emg(43, 3.6, 17.52, PI / 2, 1.5, [1.7, .6, .12], 11); P.emg(54.5, 3.4, 17.52, PI / 2, .7, [.9, 1.1, .8], 8); P.pend(38.5, 9, 6.4, 30, 1.6, [1.5, .9, .4], 11); P.pend(28, 9, 6.4, 30, 0); P.pend(49, 9, 6.4, 36, .9, [1.5, .8, .3], 9);
    P.beacon(59.98, 5.6, 26.25, PI); lamp(59.2, 5, 26.25, 7, [1.5, .12, .05]); at(59.98, 4.95, 26.25, PI); lit(1, [.03, 0, .45], [0, 0, -.9], [0, .9, 0], [.9, .9, .9]); off(); lamp(59.2, 5.3, 26.25, 7, [.1, .8, .4]); sign(5, 59.98, 3.6, 24.6, PI, 1.4);
    /* jendela tinggi di utara: kilat */ for (const x of [31, 40, 49]) { lamp(x, 7.4, 18.4, 26, [.05, .09, .11], 1.3); at(x, 6.2, 17.52, PI / 2); lit(0, [.02, 0, 1.6], [0, 0, -3.2], [0, 2.2, 0], [.03, .05, .06, .9], 0); for (let i = 0; i <= 4; i++) box('rust', .05, 0, -1.6 + i * .8, .07, 2.2, .07); for (const y of [0, 1.1, 2.15]) box('rust', .05, y, 0, .07, .07, 3.26); off(); }
    pipe([[25, 5.2, 39.6], [60, 5.2, 39.6]], .22, 'rust'); pipe([[25, 4.6, 39.75], [60, 4.6, 39.75]], .1, 'paint');
    /* derek jembatan */ for (const z of [27.9, 32.1]) box('steel', 42.5, 8.1, z, 35, .3, .3, .4); box('yel', 34.5, 8.0, 30, .5, .55, 5, .4); box('paint', 34.5, 7.5, 30.6, .9, .6, 1.1); P.chain(34.5, 7.5, 3.6, 30.6); cy('rust', [34.5, 3.45, 30.6], [34.5, 3.1, 30.6], .1, .05, 8, 1, 1, true);
    sign(1, 40, 2.2, 39.98, -PI / 2, 1.8); wdec(10, 45.5, 2.0, 39.99, -PI / 2, 1.5, 1.5); wdec(11, 25.01, 1.25, 26.2, 0, .5, 2.5, 0); wdec(11, 59.99, 1.25, 33, PI, .5, 2.5); wdec(2, 54, 1.9, 17.51, PI / 2, 2, 2); wdec(15, 28.8, 1.6, 39.99, -PI / 2, 2, 1.6);
    /* RUANG KENDALI */
    zone = KEND; at(37.5, 1.9, 14.3, -PI / 2); P.desk(7); at(33.4, 1.9, 7.9, PI / 2); P.rack(1, 1.6); at(35.2, 1.9, 7.9, PI / 2); P.rack(1, 1.6); at(37, 1.9, 7.9, PI / 2); P.rack(0, 1.6); at(41.5, 1.9, 7.9, PI / 2); P.rack(0, 1.6); at(36.6, 1.9, 12.8, 1.4); P.chair(); at(39.4, 1.9, 12.6, 2.2); P.chair(); at(44.6, 1.9, 13.8, PI); P.locker(); at(30.4, 1.9, 14.4, 0); P.locker(); at(39.4, 2.96, 14.45, -PI / 2); box('rub', 0, 0, 0, .36, .34, .44); lit(2, [.185, .03, .19], [0, 0, -.38], [0, .28, 0], [.8, .8, .8]); off(); lamp(39.4, 3.3, 13.7, 5, [.75, .42, .1]); P.emg(30.02, 4.1, 9, 0, .7, [1.5, .5, .12], 7); P.pend(38, 4.9, 4.2, 11, .55, [1.2, .85, .5], 7); sign(0, 37.5, 4.45, 7.52, PI / 2, 3); wdec(12, 36, 3, 7.53, PI / 2, .1, .1); fdec(12, 34.6, 11.8, 1.3, 1.3, 1, 1.9); wdec(1, 44.98, 3.6, 9, PI, 2, 2);
    lamp(37.5, 3.6, 16.6, 8, [.03, .06, .07], .5);
    /* TANGGA, ARSIP, GUDANG */
    zone = TANG; P.emg(49.98, 3.8, 9.5, PI, .6); sign(6, 49.98, 3.2, 11.5, PI, 1.3); zone = ARS; P.emg(25.5, 3.4, 12.48, -PI / 2, .5, [1.6, .4, .1], 6); wdec(1, 28, 3.2, 10.02, PI / 2, 2, 2);
    zone = GUD; at(12, .7, 5.4, PI / 2); P.shelf(3); at(16, .7, 5.4, PI / 2); P.shelf(3); at(7.9, .7, 9, 0); P.shelf(3.4); at(14, .7, 9.6, PI / 2); P.shelf(4); at(19.4, .7, 13.9, 0); P.crate(1.1); at(18, .7, 14.2, .2); P.crate(.8); at(9, .7, 14, 0); P.barrel('paint'); at(9.7, .7, 14.3, 0); P.barrel(); off(); P.emg(22.48, 2.9, 7, PI, .8); P.pend(10.5, 3.7, 3.0, 11.8, .8, [1.4, .9, .4], 6); sign(11, 14, 3.3, 14.98, -PI / 2, 1.2);
    /* SARINGAN SAMPAH */
    zone = SAR; lamp(3.2, 1.5, 28.75, 10, [1.1, 2.0, 2.2]); P.emg(5.02, 5.9, 28.9, 0, 1.5, [1.8, .34, .08], 10); for (let i = 0; i <= 20; i++) { const z = 22.7 + i * .6, bent = z > 26.6 && z < 31.6; if (!bent) box('rust', 7, -2.2, z, .16, 7.4, .07, .4); else if (i % 2) { cy('rust', [7, -2.2, z], [7.5 + rr(0, .7), -.8, z + rr(-.4, .4)], .05, .05, 6); cy('rust', [7, 5.2, z], [7.4 + rr(0, .9), 3.0 + rr(-.4, .6), z + rr(-.6, .6)], .05, .05, 6); } } for (const y of [.2, 2.4, 5.1]) { box('rust', 7.12, y, 24.6, .14, .2, 4.2); box('rust', 7.12, y, 33.3, .14, .2, 3.4); } boxes.push([6.9, 22.5, 7.25, 26.6, 5.2], [6.9, 31.6, 7.25, 35, 5.2]);
    for (let i = 0; i < 10; i++) { const s = i & 1 ? 23 + rr(0, 3) : 32 + rr(0, 2.6); log([7.4 + rr(0, .8), rr(-.4, .6), s], [8.2 + rr(0, 1.4), rr(-.2, .9), s + rr(-1.6, 1.6)], rr(.05, .13)); }
    valve(20, 33.75, PI, 'KATUP BARAT', 2); P.emg(12.5, 4, 17.52, PI / 2, .8); P.emg(19.98, 4.6, 24.5, PI, .5); P.pend(14, 7, 5, 28.75, .9, [.9, 1.0, .7], 9); rail(5.2, 19.95, 11, 19.95, .7); at(6, .7, 18, 0); P.barrel(); at(16.2, 0, 24.4, 0); P.crate(1); off(); sign(11, 9, 3.6, 17.52, PI / 2, 2); wdec(2, 5.02, 1.2, 24.5, 0, 2.2, 2.2); wdec(7, 5.02, 2.2, 33, 0, 2.4, 2.4); pipe([[5, 5.8, 17.9], [20, 5.8, 17.9]], .18, 'rust'); lamp(3, 1.4, 28.75, 8, [.04, .16, .16], .6);
    zone = PIPA; pipe([[20, 1.7, 20.4], [25, 1.7, 20.4]], .14, 'rust'); pipe([[20, 1.72, 22.2], [25, 1.72, 22.2]], .1, 'paint'); P.emg(22.5, 1.45, 20.02, PI / 2, .35, [1.6, .5, .1], 5);
    /* LORONG KABEL, TRAFO */
    zone = KABEL; for (const o of [.18, .3, .42]) { cable([55.1 + o * .2, 1.38, 17.5], [55.2 + o * .2, 1.36, 12.6], .06, .03); cable([57.5, 1.38, 14.7 - o * .3], [62.5, 1.36, 14.7 - o * .3], .06, .03); } P.emg(56.25, 1.1, 12.52, PI / 2, .3, [1.7, .3, .06], 5);
    zone = TRAFO; at(66, 0, 9.4, 0); P.trafo(); at(70.6, 0, 9.4, 0); P.trafo(); at(66, 0, 17, 0); P.trafo(); valve(77.5, 8.6, PI, 'KATUP TIMUR', 3); at(63, 0, 5.7, PI / 2); P.rack(1, 1); at(77.1, 0, 18.4, PI); P.rack(0, 1.6); at(72.8, 0, 19.1, 0); P.barrel(); off(); rail(74.55, 6.1, 74.55, 10.6, 1.3); P.emg(70, 3.4, 5.02, PI / 2, .8, [1.7, .35, .08]); P.emg(62.52, 2.6, 18.2, 0, .6); P.pend(70.5, 5, 4, 14, .7, [.8, 1.0, 1.1], 7); for (const x of [66, 70.6]) for (let i = 0; i < 3; i++) cable([x + .32, 3.05, 8.65 + i * .75], [x + .32, 4.9, 5.4 + i * .4], .1, .025); sign(7, 62.52, 2.4, 9, 0, 1.6); wdec(1, 74, 3.4, 5.02, PI / 2, 2, 2);
    /* LORONG SELATAN */
    zone = SEL; pipe([[20, 2.35, 42.75], [42.5, 2.35, 42.75]], .13, 'rust'); pipe([[20, 2.05, 42.7], [42.5, 2.05, 42.7]], .08, 'paint'); P.emg(37, 2.1, 44.98, -PI / 2, .6); P.emg(27.5, 2.2, 44.98, -PI / 2, .5, [1.7, .3, .07], 6); at(21, 0, 43.2, 0); P.crate(.9); at(40.8, 0, 44.5, 0); P.barrel(); off(); sign(8, 26.25, 2.15, 44.98, -PI / 2, 1.6); boxes.push([25, 44.9, 25.8, 45.15, 0], [26.75, 44.9, 27.5, 45.15, 0]); for (const x of [25.15, 25.45, 25.75, 26.8, 27.1, 27.4]) cy('rust', [x, -1.9, 45.02], [x, 0, 45.02], .03, .03, 6); wdec(5, 27.48, -.7, 47, PI, .1, .1);
    /* KANAL BUANG */
    zone = BUANG; at(52.5, 0, 57.4, -PI / 2); box('steel', .1, 1.3, 0, .2, 2.8, 5, .4); for (let i = 0; i < 5; i++) box('rust', .24, 1.4 + i * .6, 0, .1, .12, 5); off(); P.emg(64.98, 3, 52, PI, 1.7); P.emg(42.52, 3.2, 48, 0, 1.3); P.pend(52.5, 5, 4.2, 47.5, .8, [.9, 1, .7], 8); rail(60.05, 42.6, 60.05, 45.4, .7); at(64.4, .7, 43.2, 0); P.crate(.9); at(63.4, 0, 56.6, 0); P.barrel(); at(43.2, 0, 56.8, 0); P.crate(1); at(43.1, 0, 44.55, 0); P.barrel('paint'); off(); sign(9, 42.52, 2.3, 51, 0, 1.6); wdec(1, 60, 3.2, 57.48, -PI / 2, 3, 3); wdec(11, 57.51, 1.25, 41.2, 0, .1, .1); P.pillar(45, 50, .6, 5); P.pillar(60, 52.5, .6, 5);
    /* GORONG-GORONG, BILIK UDARA, POMPA */
    zone = BILIK; P.emg(27.48, 2.3, 57.5, PI, .45, [1.6, .4, .1], 6); wdec(5, 22.52, 1.6, 57.6, 0, 1.4, 1.4); wdec(15, 25, 2.0, 55.02, PI / 2, 1.8, 1.4); boxes.push([22.35, 57.5, 22.65, 58.25, 0], [22.35, 59.25, 22.65, 60, 0]); for (const z of [57.65, 57.95, 58.2, 59.3, 59.6, 59.85]) cy('rust', [22.5, -1.9, z], [22.5, 0, z], .03, .03, 6);
    zone = POMPA; at(8.6, 0, 50.4, 0); P.pump(); at(8.6, 0, 53.8, 0); P.pump(); valve(2.5, 52, 0, 'KATUP SELATAN', 4); boxes.push([12.35, 57.5, 12.65, 58.25, 0], [12.35, 59.25, 12.65, 60, 0]); P.emg(12.48, 2.8, 52, PI, .8); P.emg(7, 3.2, 42.52, PI / 2, .6, [1.7, .35, .08]); P.pend(7.5, 4.5, 3.7, 47, .6, [.9, 1, .7], 7); at(11.8, 0, 43.4, 0); P.crate(.9); at(11.9, 0, 56, 0); P.barrel(); off(); rail(4.45, 49.1, 4.45, 51, 1.3); rail(4.45, 53, 4.45, 54.9, 1.3); sign(10, 12.48, 2.1, 49, PI, 1.4); wdec(1, 12.48, 3, 46, PI, 2, 2.4);
  }
  const log = (a, b, r) => cy('wood', a, b, r, r * .7, 7, 1, 1, true);

  function layoutData() {
    data.spawn = { x: 34.2, z: 9.6, y: 1.9, yaw: PI / 2 }; data.spinoSpawn = { x: 3.4, z: 28.75, y: -2.2, yaw: 0 };
    data.notes = [[31.2, 10.2], [20.6, 12.2], [16.1, 24.0 - 1.6], [72.9, 6.4], [23.7, 55.6], [63.6, 47.2]].map(p => ({ x: p[0], z: p[1], y: floor0(p[0], p[1]) }));
    for (const p of [[43.6, 9], [21, 9], [16, 7.6], [10.5, 18.4], [18.6, 34.2], [59.2, 21.4], [49.2, 19], [42.6, 39.3], [61.5, 55.6], [48.7, 38.7], [73.6, 18.6], [9.8, 48.6], [42.9, 45.5], [32.3, 20.8]]) spot('canSpots', ...p);
    for (const p of [[42.8, 13.2], [9.8, 6.4], [18.2, 19], [28.2, 25.2], [64, 12.8], [76.6, 11.8], [50, 56.6], [4.8, 58.6], [38, 43.6], [58.6, 38.6], [24.4, 55.5]]) spot('batSpots', ...p);
    data.swimNodes = [[3.5, 28.75, 0], [10, 24.5, 0], [10, 32.5, 0], [17, 30, 0], [23, 30, 0], [29, 30, 0], [35, 30, 0], [41, 30, 0], [47, 30, 0], [52.5, 30, 0], [52.5, 36, 0], [52.5, 44.5, 0], [49.5, 50.5, 0], [55.5, 50.5, 0], [8.75, 38.5, 0], [7.5, 45, 0], [57.5, 19, 1], [52.5, 25, 1], [42.75, 18.8, 1], [34.2, 18.8, 1], [26, 27, 1], [30.5, 36.5, 1], [39.5, 35.5, 1], [57.5, 35, 1], [44.5, 53.5, 1], [61.5, 51, 1], [63.75, 14, 1], [73.2, 15.4, 1], [17.2, 26, 1], [6.5, 52, 1], [34, 43.8, 1], [22.5, 21.25, 1], [12, 18.8, 2], [13.75, 12.5, 2], [62.6, 45, 2]].map(p => ({ x: p[0], z: p[1], s: p[2] }));
    data.sumps = [{ a: [26.25, 44.4], b: [26.25, 55.6], len: 10, stage: 0, safe: true, name: 'GORONG-GORONG' }, { a: [22, 58.75], b: [11.8, 58.75], len: 10, stage: 0, safe: true, name: 'GORONG-GORONG' }, { a: [8.75, 34.4], b: [8.75, 43], len: 7.5, stage: 0, safe: false, name: 'TEROWONGAN PENGURAS' }, { a: [56.25, 18], b: [63, 13.75], len: 9, stage: 2, safe: false, name: 'LORONG KABEL' }, { a: [19.5, 21.25], b: [25.5, 21.25], len: 5, stage: 3, safe: false, name: 'LORONG PIPA' }];
    data.scares.first = { x: 34.2, z: 12.6, yaw: PI / 2, ex: 34.2, ez: 30 };
  }

  /* ---------- benda mengapung: tinggi ikut air ---------- */
  const floaters = [];
  function floats() {
    meshes.plank = mesh1(G => { G('wood').box(0, -.05, 0, 1.7, .07, .26, .7); G('wood').box(.2, -.04, .3, 1.2, .06, .2, .7); }); meshes.drum = mesh1(G => { G('rust').cyl([-.44, 0, 0], [.44, 0, 0], .29, .29, 12, 1.4, .7, true); for (const x of [-.42, 0, .42]) G('steel').cyl([x - .015, 0, 0], [x + .015, 0, 0], .305, .305, 12, 1, .1); }); meshes.helmet = mesh1(G => { G('yelp').sphere(0, 0, 0, .15, 10, 1, .8); G('yelp').cyl([0, -.02, 0], [0, .0, 0], .2, .19, 12, 1, .1, true); });
    for (const [k, x, z, y] of [['plank', 29, 31.2, .3], ['drum', 44, 29, 1.2], ['helmet', 36.2, 31, 2], ['plank', 53.4, 38, 1.2], ['drum', 12.6, 31.2, .4], ['plank', 10.4, 23.8, 2.2], ['plank', 55, 47, .2], ['helmet', 49.8, 49, 1], ['drum', 6.4, 46, 1]]) floaters.push({ x, z, yaw: y, sp: rr(.5, .9), ph: rr(0, 6), dyn: { mesh: meshes[k], m: M4.trs(x, .35, z, y), mul: [1, 1, 1, 1], c: [x, .35, z], r: 1, noShadow: k !== 'drum', zone: zoneI(x, z) }, low: k === 'drum' ? .1 : k === 'helmet' ? .05 : .0 });
    data.floaters = floaters;
  }
  function tick(t) {
    if (L.mode === 0) for (const f of floaters) { const o = f.dyn; if (o.hide) continue; const a = f.yaw + Math.sin(t * .11 * f.sp + f.ph) * .7, x = f.x + Math.sin(t * .07 * f.sp + f.ph) * .5, z = f.z + Math.cos(t * .09 * f.sp + f.ph) * .4, y = L.water + f.low + Math.sin(t * 1.1 * f.sp + f.ph) * .025, m = M4.trs(x, y, z, a), r = Math.sin(t * .8 * f.sp + f.ph) * .06; o.m = M4.mul(m, rotX(r)); o.c = [x, y, z]; }
    if (L.mode === 2) data.sails.forEach((s, i) => { const k = t * (.05 + i * .006) + i, x = s.x + Math.cos(k) * 5, z = s.z + Math.sin(k) * 4; s.dyn.m = M4.trs(x, data.top.water + Math.sin(t * .5 + i * 2) * .12, z, k + PI / 2 + .0); s.dyn.c = [x, data.top.water, z]; s.px = x; s.pz = z; s.py = k + PI / 2; });
  }
  /* lampu putar terdekat dari kamera: arahkan ke R.pl[1]. {p,r,c} atau null */
  function beacon(x, z, t) { let b = null, bd = 28 * 28; for (const q of data.beacons) { const d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < bd) { bd = d; b = q; } } if (!b || L.mode) return null; const a = t * 2.4, k = Math.pow(Math.max(0, Math.cos(a) * .5 + .5), 6); return { p: [b.x - 1.4 + Math.cos(a) * 1.2, b.y - .2, b.z + Math.sin(a) * 2.2], r: 13, c: [1.5 * k + .12, .16 * k + .01, .05 * k] }; }

  /* ============================== CAHAYA =================================== */
  function bakeAt(x, y, z, nx, ny, nz, o, tw) {
    let r = 0, gg = 0, b = 0, a = 0; const px = x + nx * .16, py = y + ny * .05 + .01, pz = z + nz * .16;
    for (const l of lamps) {
      if (!!l.t !== !!tw) continue; const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > l.r * l.r) continue; const d = Math.sqrt(d2) + .001, n = nx || ny || nz, k0 = n ? Math.max((dx * nx + dy * ny + dz * nz) / d, 0) * .88 + .12 : .6, q = 1 - d / l.r, k = k0 * q * q / (1 + d2 * .06); if (k < .002) continue;
      if (!tw) { const H0 = hyp(l.x - px, l.z - pz), st = Math.min(.9, .45 / Math.max(H0, .01)); if (H0 > .9 && !ray(lerp(px, l.x, st), lerp(py, l.y, st), lerp(pz, l.z, st), l.x, l.y, l.z, .3)) continue; }
      r += l.c[0] * k; gg += l.c[1] * k; b += l.c[2] * k; a += l.f * k;
    } o[0] = r; o[1] = gg; o[2] = b; o[3] = a;
  }
  function aoAt(x, y, z, nx, ny, nz) {
    if (Math.abs(ny) > .5) { let s = 0; for (let i = 0; i < 8; i++) { const a = i * PI / 4, c = Math.cos(a), n = Math.sin(a); if (ny > 0) { if (obAt(x + c * .3, z + n * .3) > y + .2) s += .09; if (obAt(x + c * .8, z + n * .8) > y + .3) s += .04; } else if (obAt(x + c * .4, z + n * .4) > 90) s += .08; } return clamp(1 - s, .25, 1); }
    const px = x + nx * .35, pz = z + nz * .35, f = floor0(px, pz), c = ceil0(px, pz); return (f < 90 ? .5 + .5 * smooth(-.05, .8, y - f) : 1) * (c > -90 ? .55 + .45 * smooth(-.05, .9, c - y) : 1);
  }
  const enc = (v) => Math.sqrt(clamp(v, 0, 1));
  function light(x, y, z) { const o = [0, 0, 0, 0]; if (z === undefined) { z = y; y = Math.max(floor0(x, z), L.water) + 1; } bakeAt(x, y, z, 0, 0, 0, o, L.mode); return o; }
  function mulAt(x, z, y) { const l = light(x, y === undefined ? Math.max(floor0(x, z), L.water) + 1 : y, z); return [enc(l[0] / 3), enc(l[1] / 3), enc(l[2] / 3), enc(l[3])]; }

  function itemMeshes() {
    meshes.can = mesh1(G => { G('canp').cyl([0, 0, 0], [0, .19, 0], .085, .085, 12, 1, .5); G('steel').cyl([0, .19, 0], [0, .2, 0], .09, .09, 12, 1, .1, true); G('steel').cyl([0, 0, 0], [0, .012, 0], .09, .09, 12, 1, .1, true); let p = [-.085, .17, 0]; for (let i = 1; i <= 6; i++) { const a = i / 6 * PI, q = [-Math.cos(a) * .085, .17 + Math.sin(a) * .1, 0]; G('steel').cyl(p, q, .005, .005, 4); p = q; } });
    meshes.battery = mesh1(G => { G('rub').box(0, 0, 0, .1, .1, .06, 2); G('yel').box(0, .035, 0, .102, .03, .062, 1); for (const s of [-1, 1]) G('steel').cyl([s * .028, .1, 0], [s * .028, .118, 0], .01, .01, 6, 1, 1, true); const l = G('lit'); l.col(.3, .9, .5, 0); l.quad([-.02, .075, .0315], [.04, 0, 0], [0, .014, 0], 1, 1, 0, 0, .1, .85); });
    meshes.note = mesh1(G => { G('paper').quad([-.12, .006, .16], [.24, 0, 0], [0, 0, -.32], 1, 1, 1, 1); G('rub').box(0, 0, 0, .27, .005, .35, 1); G('steel').box(0, .005, -.15, .1, .02, .03, 1); });
  }
  function reset(r) {
    r = r || Math.random; const sh = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    data.cans = sh(data.canSpots).slice(0, 8); data.batteries = sh(data.batSpots).slice(0, 6); L.water = STAGES[0]; finale(false); for (let i = 0; i < 3; i++) setValve(i, 0); setExit(0); setLanding(0, 0); setLanding(1, 0); visKey = -1; return data;
  }

  /* ---------- zona yang mungkin terlihat ----------
     Per sel kamera disimpan arah tiap sel zona yang tampak; saat menggambar hanya kelompok
     yang punya sel di dalam bidang pandang yang dibuka (yaw opsional). */
  const wl = (x0, z0, x1, z1) => { const n = Math.ceil(hyp(x1 - x0, z1 - z0) / .5); for (let i = 1; i < n; i++) { const k = subAt(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n); if (k < 0 || !cell[k]) return false; } return true; };
  const visC = {}; let vis = null, visG = null, visList = null;
  function visFrom(x, z) {
    const cx = Math.floor(x / C), cz = Math.floor(z / C), key = cz * W + cx; if (visC[key]) return visC[key]; const o = [], e = .15, s = [[C / 2, C / 2], [e, e], [C - e, e], [e, C - e], [C - e, C - e]].filter(a => { const k = subAt(cx * C + a[0], cz * C + a[1]); return k >= 0 && cell[k]; });
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const c = cell[sx(i * 2, j * 2)]; if (!c || hyp(i - cx, j - cz) > 15) continue; let ok = false; for (const a of s) { for (const b of [[C / 2, C / 2], [e, e], [C - e, e], [e, C - e], [C - e, C - e]]) if (wl(cx * C + a[0], cz * C + a[1], i * C + b[0], j * C + b[1])) { ok = true; break; } if (ok) break; } if (ok) o.push([(i + .5) * C, (j + .5) * C, c - 1]); }
    return visC[key] = o;
  }
  function cull(x, z, yaw) {
    const half = R ? Math.max(.9, Math.atan(Math.tan((R.fov || 1.2) / 2) * R.w / Math.max(1, R.h)) + .03) : .9;
    const cellKey = L.mode * 1e6 + Math.floor(z / C) * W + Math.floor(x / C), key = cellKey + (yaw === undefined ? 0 : (Math.round(yaw * 12) % 1000) * 1e7 + 5e9); if (key === visKey) return; visKey = key;
    if (L.mode) { vis = new Uint8Array(ZN.length); vis[L.mode === 1 ? MENARA : PUNCAK] = 1; } else {
      const k0 = subAt(x, z); if (k0 >= 0 && cell[k0]) visList = visFrom(x, z); if (!visList) return; vis = new Uint8Array(ZN.length); if (k0 >= 0 && cell[k0]) vis[cell[k0] - 1] = 1;
      for (const v of visList) { if (vis[v[2]]) continue; const dx = v[0] - x, dz = v[1] - z, d = hyp(dx, dz); if (yaw !== undefined && d > 4) { if (Math.abs(angDiff(yaw, Math.atan2(dz, dx))) > half + Math.asin(Math.min(1, 1.9 / d))) continue; } vis[v[2]] = 1; }
    }
    visG = new Uint8Array(9); for (let i = 0; i < ZN.length; i++) if (vis[i]) visG[GRP[i]] = 1;
    const gd = new Float32Array(9).fill(L.mode ? 0 : 99); if (!L.mode) for (const v of visList) if (vis[v[2]]) { const k = GRP[v[2]]; gd[k] = Math.min(gd[k], hyp(v[0] - x, v[1] - z)); }
    for (const m of zoneMesh) m.hide = !visG[m.zone] || m.det && gd[m.zone] > 9 || m.far && gd[m.zone] > 26; for (const v of data.valves) v.dyn.hide = !vis[v.zi] || hyp(v.x - x, v.z - z) > 24; data.exitDoor.dyn.hide = !vis[AULA]; for (const f of floaters) f.dyn.hide = !vis[f.dyn.zone] || hyp(f.x - x, f.z - z) > 24; for (const l of data.landings) l.dyn.hide = L.mode !== 1; for (const s of data.sails) s.dyn.hide = L.mode !== 2; Level.vis = vis;
  }
  /* 0 / false = gedung, 1 / true = menara, 2 = puncak bendungan */
  function finale(on) { L.mode = on === 2 ? 2 : on ? 1 : 0; finaleOn = !!on; visKey = -1; }

  function jobs(r, size) {
    R = r; TX = size || 512; const J = materials();
    J.push(() => { R.mat('valr', 128, 4, (u, v, o) => { const n = N.fbm(u, v, 5, 4), c = smooth(.56, .6, n), f = N.fbm(u, v, 20, 2); set(o, lerp(.34, .15, c) * (.6 + .6 * f), lerp(.030, .06, c) * (.6 + .6 * f), lerp(.018, .03, c), .6 - c * .2, .5 - c * .3); }, { wet: 1 }); R.mat('canp', 128, 2, (u, v, o) => { const n = N.fbm(u, v, 5, 4), b = v > .25 && v < .8; set(o, (b ? .30 : .16) * (.6 + .7 * n), (b ? .22 : .16) * (.6 + .7 * n), (b ? .05 : .15) * (.6 + .7 * n), n * .4, .5); }, { wet: 1 }); R.mat('yelp', 64, 1, (u, v, o) => { const n = N.fbm(u, v, 6, 3); set(o, .42 * (.5 + n), .28 * (.5 + n), .03, n * .3, .6); }); R.mat('sailm', 128, 5, (u, v, o) => { const n = N.fbm(u, v, 5, 4), s = Math.abs(((u * 7) % 1) - .5) * 2; set(o, .05 + .03 * n, .06 + .035 * n, .05 + .02 * n, s * .6 + n * .3, .7); }, { wet: 1.2 }); R.mats.skyc = { alb: R.mats.lit.alb, nrm: R.mats.lit.nrm, wet: 0, emis: 0 }; });
    J.push(() => R.matCanvas('paper', 128, 128, (x, w) => { x.fillStyle = '#b9ad88'; x.fillRect(0, 0, w, w); x.fillStyle = 'rgba(40,36,30,.8)'; const q = RNG(4); for (let i = 0; i < 15; i++) x.fillRect(12, 14 + i * 7, 50 + q() * 50, 1.6); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(90,70,40,${q() * .25})`; x.beginPath(); x.arc(q() * w, q() * w, q() * 16, 0, TAU); x.fill(); } }, { gloss: .3, flatAO: true }));
    J.push(() => { layoutData(); structure(); platforms(); }, () => { doors(); }, () => { furnish(); off(); }, () => { raster(); buildNav(); }, () => { const n0 = lamps.length; tower(); crest(); for (let i = n0; i < lamps.length; i++) lamps[i].t = 1; floats(); itemMeshes(); });
    const CAST = { steel: 1, rust: 1, paint: 1, wood: 1, grate: 1 }, shg = {}; let keys, i = 0; const K = 8; for (let k = 0; k < K; k++) J.push(() => {
      keys = keys || Object.keys(geos); const o4 = [0, 0, 0, 0], end = Math.ceil(keys.length * (k + 1) / K);
      for (; i < end; i++) { const [zs, m] = keys[i].split('|'), zn = +zs, q = geos[keys[i]], tw = zn >= 7; if (!q.n) continue; if (!UNBAKED[m]) { const v = q.v; for (let a = 0; a < v.length; a += 15) { bakeAt(v[a], v[a + 1], v[a + 2], v[a + 3], v[a + 4], v[a + 5], o4, tw); const ao = tw ? 1 : aoAt(v[a], v[a + 1], v[a + 2], v[a + 3], v[a + 4], v[a + 5]), k = v[a + 12]; v[a + 11] = enc(o4[0] * ao * v[a + 11] / 3); v[a + 12] = enc(o4[1] * ao * k / 3); v[a + 13] = enc(o4[2] * ao * v[a + 13] / 3); v[a + 14] = enc(o4[3] * ao * Math.min(k, 1)); } } if (CAST[m] && m !== 'grate') { const s = shg[zn] || (shg[zn] = new Geo()), b = s.n; for (let a = 0; a < q.v.length; a++) s.v.push(q.v[a]); for (let a = 0; a < q.i.length; a++) s.i.push(q.i[a] + b); s.n += q.n; } const e = R.add(q, m, { zone: zn, maxD: tw ? 90 : 60, far: !tw && zn > 0 && !(m === 'conc' || m === 'wlow' || m === 'lit' || m === 'tile'), det: !tw && (m === 'dec' || m === 'sign' || m === 'wood' || m === 'lit' && zn === 5), noShadow: m !== 'grate' }); zoneMesh.push(e); geos[keys[i]] = null; }
    });
    /* bayangan: satu bentuk gabungan per kelompok, tidak pernah ikut digambar di layar (maxD negatif) */
    J.push(() => { for (const z in shg) if (shg[z].n < 65536) { zoneMesh.push(R.add(shg[z], 'steel', { zone: +z, maxD: -9999 })); shg[z] = null; } });
    J.push(() => { for (const v of data.valves) v.dyn.mul = mulAt(v.x + Math.cos(v.yaw) * .3, v.z + Math.sin(v.yaw) * .3, v.y); data.exitDoor.dyn.mul = mulAt(59.4, 26.25, 3.8); for (const f of floaters) f.dyn.mul = mulAt(f.x, f.z, .8).map(v => Math.max(v, .12)); reset(RNG(1)); Level.ready = true; }); return J;
  }
  const api = {
    CELL: C, WALL: 9, W, H, jobs, reset, data, meshes, boxes, solid, los, ray, light, mulAt, cull, collide, floor, ceil, depth, surfaceAt, route, near, dry, swimmable, setValve, setExit, setLanding, setHatch: setLanding, finale, outside: (on) => finale(on ? 2 : 1), tick, beacon, stairPos, stairLen, stairs, ready: false, vis: null, STAGES,
    setWater: (y) => { L.water = y; }, visible: (x, z) => { if (L.mode) return inTower(x, z) || x > 62; const k = zoneI(x, z); return !vis || k < 0 || k >= ZN.length || !!vis[k]; }, zoneAt: (x, z) => { if (L.mode === 2) return ZN[PUNCAK][0]; if (L.mode === 1) return ZN[MENARA][0]; const k = zoneI(x, z); return k < 0 ? '' : ZN[k][0]; }, height: (x, z) => ceil(x, z),
    raster: { Q, RW, RH, Fl, Ob }, sub: { S, W2, H2, cell, base, top }
  };
  Object.defineProperty(api, 'water', { get: () => L.water, set: (y) => { L.water = y; } }); Object.defineProperty(api, 'mode', { get: () => L.mode });
  return api;
})();
