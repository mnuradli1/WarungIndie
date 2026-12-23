'use strict';
/* ============================================================================
   LEVEL - tambang batu bara "LUBANG 9"
   Lorong tidak memakai kisi kotak: denah adalah medan jarak halus D(x,z),
   dinding batu dibentuk dari medan 3D yang sama, jadi sambungan selalu mulus
   dan tabrakan tetap satu fungsi sederhana.
   Potongan mesh dikelompokkan per ruang + bohlam terdekat, sehingga tiap
   bohlam bisa mati sendiri lewat m.mul[3].
   Butuh engine.js + theropod.js (Field, norm3).
   ========================================================================== */
const Level = (() => {
  const W = 116, H = 84, PI = Math.PI, GS = .25, GW = W / GS + 1, GH = H / GS + 1, NS = .5, NW = W / NS + 1, NH = H / NS + 1;
  let R, S = 512, slow = false, T = null, key = 0, geos = {}, chunks = [], incl = [], surf = [], visKey = -1, ready = false;
  const data = { sectors: [], panels: [], cables: [[], [], [], []], holes: [], pipes: [], carbide: [], flares: [], notes: [], patrol: [], rooms: [] };
  const meshes = {}, boxes = [], tall = [], bulbs = [], lampS = [0, 0, 0, 0], rnd = RNG(1931), rr = (a, b) => a + (b - a) * rnd();

  /* ============================ DENAH ====================================== */
  /* nama, sektor(-1 gelap selamanya), ruang?, bata? */
  const ZN = [
    ['SUMUR LIFT', 0, 1], ['RUANG LAMPU', 0, 1, 1], ['LORONG UTAMA BARAT', 0, 0], ['LORONG UTAMA TIMUR', 3, 0], ['LORONG UTARA', 0, 0], ['KANDANG KUDA', 1, 1], ['LORONG KUDA', 1, 0], ['LORONG KABEL', 1, 0],
    ['RUANG MESIN', 3, 1, 1], ['LORONG MESIN', 3, 0], ['STASIUN LORI', 3, 1], ['LORONG TIMUR', 3, 0], ['GUDANG PELEDAK', 3, 1, 1], ['LORONG PELEDAK', 3, 0], ['GALERI BESAR', 2, 1], ['LORONG GALERI', 2, 0],
    ['SUMUR AIR', 2, 1], ['LORONG SELATAN', 2, 0], ['SARANG', -1, 1], ['CELAH SEMPIT', -1, 0], ['LORONG RUNTUH', 1, 0]
  ], Z = {}; ZN.forEach((z, i) => { Z[z[0]] = i; });
  const PR = [], PIL = [];
  const tun = (zn, w, h, pts, o) => PR.push(Object.assign({ z: Z[zn], w, h, pts }, o)), room = (zn, x0, z0, x1, z1, rad, h, o) => { PR.push(Object.assign({ z: Z[zn], box: [x0, z0, x1, z1], rad, h, br: ZN[Z[zn]][3] }, o)); data.rooms.push({ name: zn, x0, z0, x1, z1 }); };
  room('SUMUR LIFT', 8.5, 36.5, 19.5, 47.5, 3.2, 3.5);
  room('RUANG LAMPU', 7, 24, 18, 31.5, .2, 3.1);
  room('KANDANG KUDA', 33.5, 17, 51, 28, 1.2, 3.0);
  room('RUANG MESIN', 64, 14.5, 80, 29, .2, 5.0);
  room('STASIUN LORI', 85, 16.5, 97, 28.5, 2.6, 3.6);
  room('GUDANG PELEDAK', 82, 51, 94, 60, .2, 2.8);
  room('GALERI BESAR', 34, 52.5, 66, 73.5, 4.5, 4.3);
  room('SUMUR AIR', 12, 58, 23.5, 69.5, 4.5, 3.4);
  room('SARANG', 74, 64, 92, 78.5, 5, 3.3);
  tun('SUMUR LIFT', 1.35, 2.35, [[13, 38], [12.6, 34], [13, 30.6]]);
  tun('LORONG UTAMA BARAT', 1.85, 2.6, [[17.5, 42], [26, 40.8], [35, 42.6], [43, 42.2]]);
  tun('LORONG UTAMA TIMUR', 1.85, 2.6, [[43, 42.2], [54, 41], [66, 41.6]]);
  tun('LORONG UTARA', 1.5, 2.35, [[17, 28.2], [23, 27], [29, 24.4], [35, 23.4]]);
  tun('LORONG KUDA', 1.5, 2.35, [[43, 27], [41.8, 34], [43.4, 41]]);
  tun('LORONG KABEL', 1.5, 2.35, [[50, 21.4], [57, 20], [65, 22.4]]);
  tun('LORONG RUNTUH', 1.75, 2.4, [[57, 20.5], [59, 27], [56.6, 34], [57.4, 41]]);
  tun('LORONG MESIN', 1.6, 2.5, [[72, 28], [71.8, 34], [67, 41]]);
  tun('STASIUN LORI', 1.9, 2.8, [[79, 22], [87, 22.4]]);
  tun('LORONG TIMUR', 1.65, 2.45, [[66, 41.6], [76, 43.6], [86, 46]]);
  tun('LORONG TIMUR', 1.5, 2.4, [[90.5, 27], [92, 34], [89, 40.4], [86, 46]]);
  tun('LORONG TIMUR', 1.3, 2.3, [[86, 46], [87.4, 52]]);
  tun('LORONG PELEDAK', 1.5, 2.4, [[83, 56.8], [74, 58.8], [64, 60]]);
  tun('LORONG GALERI', 1.6, 2.5, [[45, 42.4], [43, 48], [42.6, 55]]);
  tun('LORONG GALERI', 1.5, 2.4, [[58, 41.4], [59.6, 47], [58.4, 55]]);
  tun('LORONG SELATAN', 1.5, 2.4, [[13.5, 46], [12.8, 53], [16.5, 60]]);
  tun('LORONG SELATAN', 1.6, 2.4, [[22, 64.6], [29, 66.6], [36, 64.6]]);
  tun('SARANG', 1.4, 2.1, [[64, 69.4], [70, 70.6], [76, 71.4]]);
  tun('SARANG', 1.2, 2.05, [[88.4, 59], [89.2, 62.4], [87.4, 67]]);
  tun('CELAH SEMPIT', .92, 1.22, [[25.6, 27], [27.8, 33.6], [30.4, 40.6]], { low: 1 });
  tun('CELAH SEMPIT', .92, 1.22, [[22, 60], [27, 55.4], [30.4, 49], [32.4, 42.6]], { low: 1 });
  /* hanya terlihat: mulut lorong miring di balik rel (tidak bisa dimasuki) */
  tun('STASIUN LORI', 1.95, 2.85, [[94, 22.5], [104, 22.5]], { vis: 1 });
  for (const p of [[41, 59.2, 2], [49.6, 58, 2.1], [58, 59.4, 1.9], [39.4, 67.6, 1.8], [46.4, 67.4, 2.1], [54, 67, 2], [61, 68.2, 1.7]]) PIL.push({ x: p[0], z: p[1], r: p[2] });

  const n3 = N.n3, segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); return hyp(x - a[0] - dx * t, z - a[1] - dz * t); };
  function primAt(p, x, z, jig) {
    if (p.pts) { let d = 1e9; for (let i = 0; i < p.pts.length - 1; i++) d = Math.min(d, segD(x, z, p.pts[i], p.pts[i + 1])); return p.w - d + jig * (p.low ? .4 : 1); }
    const b = p.box, cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2, r = p.rad, qx = Math.abs(x - cx) - (b[2] - b[0]) / 2 + r, qz = Math.abs(z - cz) - (b[3] - b[1]) / 2 + r;
    return r - (hyp(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0)) + (p.br ? 0 : jig * 1.6);
  }
  /* DG tabrakan, DV tampilan, HG tinggi atap, NG kadar batu alami, ZG ruang */
  const DG = new Float32Array(GW * GH).fill(-2), DV = new Float32Array(GW * GH).fill(-2), HG = new Float32Array(GW * GH).fill(2.4), NG = new Float32Array(GW * GH).fill(1), ZG = new Uint8Array(GW * GH);
  function buildField() {
    for (const p of PR) { const xs = p.pts ? p.pts.map(a => a[0]) : [p.box[0], p.box[2]], zs = p.pts ? p.pts.map(a => a[1]) : [p.box[1], p.box[3]], e = (p.w || 0) + 2.2; p.bb = [Math.min(...xs) - e, Math.min(...zs) - e, Math.max(...xs) + e, Math.max(...zs) + e]; }
    const ws = new Float32Array(GW * GH), hs = new Float32Array(GW * GH), ns = new Float32Array(GW * GH), zb = new Float32Array(GW * GH).fill(-9);
    for (const p of PR) {
      const i0 = Math.max(0, Math.floor(p.bb[0] / GS)), i1 = Math.min(GW - 1, Math.ceil(p.bb[2] / GS)), j0 = Math.max(0, Math.floor(p.bb[1] / GS)), j1 = Math.min(GH - 1, Math.ceil(p.bb[3] / GS));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = i * GS, z = j * GS, k = j * GW + i, d = primAt(p, x, z, (n3(x * .42 + 7, p.z * 3.1, z * .42) - .42) * .62); if (d < -2) continue;
        if (d > DV[k]) DV[k] = d; if (!p.vis && d > DG[k]) DG[k] = d; const w = smooth(-.7, .9, d) + 1e-4 * (d + 2); ws[k] += w; hs[k] += w * p.h; ns[k] += w * (p.br ? 0 : 1); const zp = d + (p.box ? 1.2 : 0); if (zp > zb[k]) { zb[k] = zp; ZG[k] = p.z; }
      }
    }
    for (const p of PIL) for (let j = Math.floor((p.z - p.r - 3) / GS); j <= (p.z + p.r + 3) / GS; j++) for (let i = Math.floor((p.x - p.r - 3) / GS); i <= (p.x + p.r + 3) / GS; i++) { const x = i * GS, z = j * GS, k = j * GW + i, a = Math.atan2(z - p.z, x - p.x), d = hyp(x - p.x, z - p.z) - p.r * (1 + .16 * Math.sin(a * 3 + p.x) + .1 * Math.sin(a * 5 + p.z * 2)); DG[k] = Math.min(DG[k], d); DV[k] = Math.min(DV[k], d); }
    for (let k = 0; k < GW * GH; k++) if (ws[k] > 0) { HG[k] = hs[k] / ws[k]; NG[k] = ns[k] / ws[k]; }
  }
  const smp = (A, x, z) => { x = clamp(x / GS, 0, GW - 1.001); z = clamp(z / GS, 0, GH - 1.001); const i = x | 0, j = z | 0, u = x - i, v = z - j, k = j * GW + i; return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + GW] * (1 - u) + A[k + GW + 1] * u) * v; };
  const near = (x, z) => clamp(Math.round(z / GS), 0, GH - 1) * GW + clamp(Math.round(x / GS), 0, GW - 1), zAt = (x, z) => ZG[near(x, z)], Dc = (x, z) => smp(DG, x, z), hAt = (x, z) => smp(HG, x, z);

  /* ---------- kotak benda: ember 2 m supaya tabrakan murah ---------- */
  const BW = W >> 1, BH = H >> 1, bk = Array.from({ length: BW * BH }, () => []);
  const addBox = (x0, z0, x1, z1, h) => { const b = [x0, z0, x1, z1, h]; boxes.push(b); if (h > 1.6) tall.push(b); for (let j = Math.floor((z0 - 1) / 2); j <= (z1 + 1) / 2; j++) for (let i = Math.floor((x0 - 1) / 2); i <= (x1 + 1) / 2; i++) if (i >= 0 && j >= 0 && i < BW && j < BH) bk[j * BW + i].push(b); return b; };
  const bkAt = (x, z) => bk[clamp(z >> 1, 0, BH - 1) * BW + clamp(x >> 1, 0, BW - 1)];
  function boxD(x, z) { let m = 1; for (const b of bkAt(x, z)) { const dx = Math.max(b[0] - x, x - b[2]), dz = Math.max(b[1] - z, z - b[3]), d = dx > 0 && dz > 0 ? hyp(dx, dz) : Math.max(dx, dz); if (d < m) m = d; } return m; }
  const open = (x, z) => Math.min(Dc(x, z), boxD(x, z));
  function collide(x, z, r) {
    let hit = false;
    for (let it = 0; it < 4; it++) {
      let mv = false; const d = Dc(x, z);
      if (d < r) { const e = .2; let gx = Dc(x + e, z) - Dc(x - e, z), gz = Dc(x, z + e) - Dc(x, z - e), l = hyp(gx, gz); if (l > 1e-5) { const k = Math.min(r - d, .5) / l; x += gx * k; z += gz * k; mv = hit = true; } }
      for (const b of bkAt(x, z)) {
        if (x <= b[0] - r || x >= b[2] + r || z <= b[1] - r || z >= b[3] + r) continue; const qx = clamp(x, b[0], b[2]), qz = clamp(z, b[1], b[3]), dx = x - qx, dz = z - qz, D = dx * dx + dz * dz; if (D >= r * r) continue; mv = hit = true;
        if (D > 1e-8) { const l = Math.sqrt(D), k = (r - l) / l; x += dx * k; z += dz * k; } else { const e = [x - b[0], b[2] - x, z - b[1], b[3] - z], m = Math.min(...e); if (m === e[0]) x = b[0] - r; else if (m === e[1]) x = b[2] + r; else if (m === e[2]) z = b[1] - r; else z = b[3] + r; }
      }
      if (!mv) break;
    }
    return [x, z, hit];
  }
  const segBox = (b, x0, z0, x1, z1) => { let a = 0, c = 1; for (let i = 0; i < 2; i++) { const o = i ? z0 : x0, d = (i ? z1 : x1) - o, l = b[i], h = b[i + 2]; if (Math.abs(d) < 1e-6) { if (o < l || o > h) return false; } else { let p = (l - o) / d, q = (h - o) / d; if (p > q) { const t = p; p = q; q = t; } if (p > a) a = p; if (q < c) c = q; if (a > c) return false; } } return true; };
  function los(x0, z0, x1, z1) {
    const L = hyp(x1 - x0, z1 - z0) || 1e-6, dx = (x1 - x0) / L, dz = (z1 - z0) / L; let t = 0;
    while (t < L) { const d = Dc(x0 + dx * t, z0 + dz * t); if (d <= 0 && t > .3 && t < L - .3) return false; t += Math.max(d * .9, .12); }
    for (const b of tall) if (segBox(b, x0, z0, x1, z1)) return false; return true;
  }
  /* cahaya bohlam ke titik: 0..1 dengan tepi bayangan lembut; titik boleh sedikit di dalam batu */
  function shaft(lx, lz, x, z) {
    const L = hyp(x - lx, z - lz); if (L < .5) return 1; const dx = (x - lx) / L, dz = (z - lz) / L, end = L - .75; let t = .3, m = 1;
    while (t < end) { const d = smp(DV, lx + dx * t, lz + dz * t); if (d <= 0) return 0; const s = d * 5 / t; if (s < m) m = s; t += Math.max(d * .85, .15); } return m * m * (3 - 2 * m);
  }

  /* ============================ BOHLAM ===================================== */
  const BL = [ // sektor, x, z, jari
    [0, 13.6, 42.4, 7], [0, 12.6, 27.8, 7], [0, 25.4, 41, 5.6], [0, 36.2, 42.6, 5.6], [0, 25, 26.2, 5.2],
    [1, 38.6, 22.6, 6.4], [1, 47, 22.4, 6.4], [1, 42.2, 34.4, 5.2], [1, 57.4, 21, 5.4], [1, 57.4, 33, 5],
    [2, 45, 62.8, 7], [2, 57, 63.4, 7], [2, 42.8, 48.4, 5.2], [2, 59.2, 47.8, 5.2], [2, 17.8, 63.6, 6.6], [2, 30.4, 66.2, 5.2],
    [3, 68.4, 21.6, 7.4], [3, 76, 21.6, 7.4], [3, 50.4, 41.4, 5.6], [3, 71.4, 35, 5.2], [3, 77.6, 44, 5.4], [3, 90.6, 22, 7], [3, 91, 35.4, 5], [3, 88, 55.4, 6.4], [3, 73.6, 58.8, 5.2]
  ];
  const SN = ['SEKTOR 1: SUMUR', 'SEKTOR 2: KANDANG', 'SEKTOR 3: GALERI', 'SEKTOR 4: MESIN'];
  function lampAt(b, x, y, z, nx, ny, nz) {
    const dx = b.x - x, dy = b.y - y, dz = b.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > b.r * b.r) return 0; const d = Math.sqrt(d2) + .001, k0 = nx || ny || nz ? Math.max((dx * nx + dy * ny + dz * nz) / d, 0) * .85 + .15 : .55, q = 1 - d / b.r, k = k0 * q * q * 2.3 * lerp(.30, 1.25, smooth(-.7, .75, dy / d)) / (1 + d2 * .06); /* kap seng: cahaya jatuh ke bawah */ return k < .002 ? 0 : k * shaft(b.x, b.z, x, z);
  }
  const BG = new Int8Array(NW * NH).fill(-1), BF = new Float32Array(NW * NH), BG2 = new Int8Array(NW * NH).fill(-1), BF2 = new Float32Array(NW * NH);
  function buildLit() {
    bulbs.forEach((b, bi) => {
      for (let j = Math.max(0, Math.floor((b.z - b.r) / NS)); j <= Math.min(NH - 1, (b.z + b.r) / NS); j++) for (let i = Math.max(0, Math.floor((b.x - b.r) / NS)); i <= Math.min(NW - 1, (b.x + b.r) / NS); i++) {
        const x = i * NS, z = j * NS, d = hyp(x - b.x, z - b.z); if (d > b.r || smp(DV, x, z) < -.4) continue; const v = smooth(1, .3, d / b.r) * shaft(b.x, b.z, x, z); if (v < .01) continue; const k = j * NW + i;
        if (v > BF[k]) { BF2[k] = BF[k]; BG2[k] = BG[k]; BF[k] = v; BG[k] = bi; } else if (v > BF2[k]) { BF2[k] = v; BG2[k] = bi; }
      }
    });
  }
  const nk = (x, z) => clamp(Math.round(z / NS), 0, NH - 1) * NW + clamp(Math.round(x / NS), 0, NW - 1);
  const lit = (x, z) => { const k = nk(x, z); let v = 0; if (BG[k] >= 0) v = BF[k] * bulbs[BG[k]].v; if (BG2[k] >= 0) v = Math.max(v, BF2[k] * bulbs[BG2[k]].v); return v; };
  /* bohlam pemilik suatu titik; -1 gelap */
  function owner(x, z) { const k = nk(x, z); if (BG[k] >= 0) return BG[k]; let b = -1, m = 1.08; bulbs.forEach((q, i) => { const d = hyp(q.x - x, q.z - z) / q.r; if (d < m) { m = d; b = i; } }); return b; }
  function light(x, y, z) { const k = nk(x, z), o = [0, 0, 0, 0]; if (BG[k] >= 0) { const b = bulbs[BG[k]]; o[3] = lampAt(b, x, y === undefined ? 1.1 : y, z, 0, 0, 0) * b.v; } stat(x, y || 1.1, z, 0, 0, 0, o); return o; }
  const enc = (v) => Math.sqrt(clamp(v, 0, 1)), mulAt = (x, z) => { const l = light(x, 1.1, z); return [enc(l[0] / 3), enc(l[1] / 3), enc(l[2] / 3), enc(l[3])]; };
  /* cahaya tetap yang sangat tipis: langit jauh di atas sumur lift */
  const ST = [[12.2, 5.5, 42, 7, .010, .015, .022]];
  function stat(x, y, z, nx, ny, nz, o) { for (const s of ST) { const dx = s[0] - x, dy = s[1] - y, dz = s[2] - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d > s[3]) continue; const q = 1 - d / s[3], k = q * (nx || ny || nz ? Math.max((dx * nx + dy * ny + dz * nz) / d, 0) + .1 : .6); o[0] += s[4] * k * 3; o[1] += s[5] * k * 3; o[2] += s[6] * k * 3; } }

  /* ============================ NAVIGASI ==================================== */
  const CL = new Float32Array(NW * NH), LOW = new Uint8Array(NW * NH), cost = new Float32Array(NW * NH), from = new Int32Array(NW * NH), stamp = new Uint32Array(NW * NH); let tick = 0;
  function buildNav() { for (let j = 0, k = 0; j < NH; j++) for (let i = 0; i < NW; i++, k++) { CL[k] = open(i * NS, j * NS); LOW[k] = hAt(i * NS, j * NS) < 1.6 ? 1 : 0; } }
  function clearLine(x0, z0, x1, z1, r) { const L = hyp(x1 - x0, z1 - z0); let t = 0; while (t < L) { const d = open(x0 + (x1 - x0) * t / L, z0 + (z1 - z0) * t / L); if (d < r) return false; t += Math.max((d - r) * .8, .1); } return true; }
  function snapN(x, z, r, up) { const ci = Math.round(x / NS), cj = Math.round(z / NS); let b = -1, m = 1e9; for (let q = 0; q <= 8; q++) { for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== q) continue; const a = ci + i, c = cj + j; if (a < 0 || c < 0 || a >= NW || c >= NH) continue; const k = c * NW + a; if (CL[k] < r || up && LOW[k]) continue; const d = hyp(a * NS - x, c * NS - z) + (los(x, z, a * NS, c * NS) ? 0 : 6); if (d < m) { m = d; b = k; } } if (b >= 0 && m < q * NS + 1e-6) break; } return b; }
  const HP = new Int32Array(NW * NH * 2), HF = new Float32Array(NW * NH * 2); let hn = 0;
  const push = (n, f) => { let i = hn++; while (i) { const p = (i - 1) >> 1; if (HF[p] <= f) break; HP[i] = HP[p]; HF[i] = HF[p]; i = p; } HP[i] = n; HF[i] = f; };
  const pop = () => { const r = HP[0], n = HP[--hn], f = HF[hn]; let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= hn) break; if (c + 1 < hn && HF[c + 1] < HF[c]) c++; if (HF[c] >= f) break; HP[i] = HP[c]; HF[i] = HF[c]; i = c; } HP[i] = n; HF[i] = f; return r; };
  function route(x0, z0, x1, z1, r, up) {
    r = r || .45; const rn = r + .02, s = snapN(x0, z0, rn, up), g = snapN(x1, z1, rn, up); if (s < 0 || g < 0) return null; tick++; hn = 0; const gx = g % NW, gz = g / NW | 0; cost[s] = 0; from[s] = -1; stamp[s] = tick; push(s, 0); let ok = false;
    while (hn) {
      const n = pop(); if (n === g) { ok = true; break; } const x = n % NW, z = n / NW | 0, c0 = cost[n];
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
        if (!i && !j) continue; const a = x + i, b = z + j; if (a < 0 || b < 0 || a >= NW || b >= NH) continue; const m = b * NW + a; if (CL[m] < rn || up && LOW[m] || i && j && (CL[z * NW + a] < rn || CL[b * NW + x] < rn)) continue;
        const k = c0 + (i && j ? .7071 : .5) * (1 + .7 * Math.max(0, 1 - CL[m])); if (stamp[m] === tick && cost[m] <= k) continue; stamp[m] = tick; cost[m] = k; from[m] = n; push(m, k + hyp(a - gx, b - gz) * NS);
      }
    }
    if (!ok) return null; const raw = []; for (let n = g; n >= 0; n = from[n]) raw.push([(n % NW) * NS, (n / NW | 0) * NS]); raw.reverse(); const o = [raw[0]]; let i = 0;
    while (i < raw.length - 1) { let j = Math.min(raw.length - 1, i + 24); while (j > i + 1 && !clearLine(raw[i][0], raw[i][1], raw[j][0], raw[j][1], r)) j--; o.push(raw[j]); i = j; }
    if (open(x1, z1) >= r && clearLine(o[o.length - 1][0], o[o.length - 1][1], x1, z1, r)) o.push([x1, z1]); return o;
  }

  /* ============================ PEMBANGUN ================================== */
  const gk = (k, m) => { const id = k + '|' + m, q = geos[id] || (geos[id] = new Geo()); q.m = null; return q; }, g = (m) => gk(key, m);
  /* kunci bagian = zona,bohlam. Potongan terlalu kecil dititipkan ke bagian terdekat supaya hemat draw */
  const KI = new Map(); let pts = [];
  const keyOf = (x, z) => { const zn = zAt(x, z), n = ZN[zn][0]; return zn + ',' + owner(x, z) + (n === 'GALERI BESAR' ? (z > 63 ? ',1' : ',0') + (x > 50 ? 1 : 0) : n === 'SARANG' ? (x > 83 ? ',1' : ',0') : ''); };
  const setKey = (x, z) => { key = keyOf(x, z); if (KI.size && !KI.has(key)) { let m = 1e9, b = key; for (const p of pts) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < m && KI.has(p[3])) { m = d; b = p[3]; } } key = b; } };
  const at = (x, y, z, yaw, s) => { T = M4.trs(x, y, z, yaw || 0, s); setKey(x, z); }, off = () => { T = null; };
  const loc = (x, y, z) => ap([x, y, z]);
  const col = (x0, z0, x1, z1, h) => { const p = [loc(x0, 0, z0), loc(x1, 0, z0), loc(x0, 0, z1), loc(x1, 0, z1)], xs = p.map(a => a[0]), zs = p.map(a => a[2]); return addBox(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), h); };
  /* cari dinding dari titik dalam ke arah a; hasil {x,z,yaw} yaw = arah keluar dinding */
  function wall(x, z, a, dep) { const dx = Math.cos(a), dz = Math.sin(a); let t = 0; while (t < 14 && Dc(x + dx * t, z + dz * t) > (dep || .02)) t += .04; const X = x + dx * t, Y = z + dz * t, e = .5; let gx = Dc(X + e, Y) - Dc(X - e, Y), gz = Dc(X, Y + e) - Dc(X, Y - e); return { x: X, z: Y, yaw: Math.atan2(gz, gx) }; }

  /* ============================ MATERIAL =================================== */
  const an = (u, v, px, py) => { const x = u * px, y = v * py, xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const x0 = xi % px, y0 = yi % py, x1 = (x0 + 1) % px, y1 = (y0 + 1) % py, h = N.h; return (h(x0, y0) * (1 - fx) + h(x1, y0) * fx) * (1 - fy) + (h(x0, y1) * (1 - fx) + h(x1, y1) * fx) * fy; };
  const set = (o, r, g, b, h, s) => { o.r = r; o.g = g; o.b = b; o.h = h; o.s = s; }, edge = (t) => Math.min(t, 1 - t);
  /* worley dengan pusat sel, supaya tiap pecahan batu bisa punya kemiringan sendiri */
  const K0 = { f1: 0, f2: 0, id: 0, id2: 0, dx: 0, dy: 0 };
  function cellN(x, y, px, py) {
    const xi = Math.floor(x), yi = Math.floor(y); let a = 9, b = 9;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const cx = (((xi + i) % px) + px) % px, cz = (((yi + j) % py) + py) % py, dx = xi + i + .12 + .76 * N.h(cx + 57, cz + 11) - x, dy = yi + j + .12 + .76 * N.h(cx + 5, cz + 131) - y, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; K0.id = N.h(cx + 9, cz + 77); K0.id2 = N.h(cx + 91, cz + 17); K0.dx = dx; K0.dy = dy; } else if (d < b) b = d; }
    K0.f1 = Math.sqrt(a); K0.f2 = Math.sqrt(b); return K0;
  }
  /* atlas benda: u0, v0, sisi, meter per sisi. Satu material untuk semua benda = satu draw per potongan */
  const RG = { wood: [0, 0, .5, 2.5], iron: [.5, 0, .5, 2.5], cloth: [0, .5, .25, 1.25], straw: [.25, .5, .25, 1.25], bone: [.5, .5, .25, 1.0], brass: [.75, .5, .25, 1.0], enamel: [0, .75, .25, 1.0], soot: [.25, .75, .25, 1.0], leather: [.5, .75, .25, 1.0], paper: [.75, .75, .25, .5] };
  function materials() {
    const M = (n, s, str, f, o) => () => R.mat(n, s, str, f, o), q = S, F = N.fbm, j = [];
    /* serpih berlapis dengan urat batu bara mengilap setinggi pinggang */
    j.push(M('rock', q, 5.5, (u, v, o) => {
      const n = F(u, v, 4, 5), wy = v + (F(u, v + .3, 3, 3) - .5) * .24, sm = F(u + .15, v + .35, 3, 4), seam = clamp(smooth(.18, .26, wy) * smooth(.62, .52, wy) * smooth(.30, .42, sm) + smooth(.56, .66, sm), 0, 1), f = F(u, v, 40, 2), y1 = (wy % 1 + 1) % 1;
      const w = cellN(u * 13 + n * 1.2, wy * 21 + n, 13, 21), tl = (w.id - .5) * w.dx * 1.1 + (w.id2 - .5) * w.dy * 1.3, gl = w.id2, w2 = cellN(u * 5 + n * 1.5, v * 11 + n, 5, 11), t2 = (w2.id - .5) * w2.dx * 1.3 + (w2.id2 - .5) * w2.dy * .9;
      const lam = an(u, y1, 4, 64) * .55 + an(u, y1, 7, 25) * .45, ox = smooth(.58, .76, F(u + .4, v + .1, 4, 4)), c = (.030 + .040 * n + .032 * lam) * (.72 + .5 * w2.id) * (.8 + .4 * f); let r = c * 1.10, g = c * .99, b = c * .87, h = .45 + lam * .20 + n * .22 + t2 * .55 + f * .10, s = .14 + .16 * lam; r += ox * .022; g += ox * .009;
      const k = .010 + .016 * w.id + .012 * f; r = lerp(r, k, seam); g = lerp(g, k * .98, seam); b = lerp(b, k * 1.02, seam); h = lerp(h, .42 + tl * .95 + n * .2 + f * .06, seam); s = lerp(s, .36 + .42 * gl * gl, seam);
      const wt = smooth(.62, .8, an(u, v, 26, 2)) * .5; r *= 1 - wt * .4; g *= 1 - wt * .4; b *= 1 - wt * .35; s += wt * .3; set(o, r, g, b, h, clamp(s, 0, 1));
    }, { wet: .75 }));
    /* lantai: debu arang, pecahan, jejak becek */
    j.push(M('floor', q, 5, (u, v, o) => {
      const n = F(u, v, 4, 5), m = F(u + .5, v + .2, 3, 3), f = F(u, v, 60, 2), pud = smooth(.575, .64, m), mud = smooth(.42, .58, F(u + .1, v + .7, 5, 3)), w = cellN(u * 34 + n * 5, v * 34 + n * 5, 34, 34), st = smooth(.45, .55, w.id) * smooth(.30 + .3 * w.id2, .10 + .2 * w.id2, w.f1) * (1 - mud * .7), tl = (w.id2 - .5) * w.dx + (N.h(w.id * 99 | 0, 4) - .5) * w.dy;
      const d = .040 + .045 * n + .022 * f; let r = d * 1.12, g = d * .98, b = d * .82, h = .40 + n * .22 + f * .10, s = .10; const c = .020 + .034 * w.id2 * w.id2; r = lerp(r, c * 1.03, st); g = lerp(g, c, st); b = lerp(b, c * .97, st); h += st * (.22 + tl * .5); s = lerp(s, .14 + .28 * w.id2 * w.id2, st);
      r *= 1 - pud * .62; g *= 1 - pud * .62; b *= 1 - pud * .58; h = lerp(h, .36 + .02 * n, pud); s = lerp(s, .74, pud); set(o, r, g, b, h, s);
    }, { wet: .9 }));
    /* bata Belanda: kecil, kapur mengelupas, jelaga di atas, garam putih di bawah */
    j.push(M('brick', q, 4.5, (u, v, o) => {
      const y = v * 36, yi = Math.floor(y), hd = yi % 2, x = u * (hd ? 22 : 11) + (yi % 4 === 3 ? .5 : 0), nx = hd ? 22 : 11, xi = Math.floor(x), ex = edge(x - xi) * (hd ? .5 : 1) * 3.2, ey = edge(y - yi), e = Math.min(ex, ey), n = F(u, v, 5, 5), f = F(u, v, 48, 2), m = smooth(.17 + f * .06, .07, e), id = N.h(xi % nx + 3, yi % 36 + 9), id2 = N.h(xi % nx + 13, yi % 36 + 29), gone = id2 > .975 ? 1 : 0;
      const k = (.45 + .75 * id) * (.62 + .5 * n + .25 * f); let r = .175 * k, g = lerp(.060, .085, id2) * k, b = .040 * k, h = .62 + (id2 - .5) * .14 + f * .1, s = .16; const mo = .085 + .06 * f; r = lerp(r, mo, m); g = lerp(g, mo * .92, m); b = lerp(b, mo * .78, m); h -= m * .34; if (gone) { r = g = b = .012; h = .1; s = 0; }
      const lm = smooth(.52, .60, F(u + .2, v + .6, 4, 5)) * (1 - gone); r = lerp(r, .22 + .05 * f, lm * .8); g = lerp(g, .205 + .05 * f, lm * .8); b = lerp(b, .165 + .04 * f, lm * .8); h += lm * .16;
      const so = smooth(.45, .75, F(u + .7, v, 3, 4)) * .75, dr = smooth(.62, .86, an(u, v, 40, 2)) * .16; r *= (1 - so) * (1 - dr); g *= (1 - so) * (1 - dr); b *= (1 - so) * (1 - dr); s += dr * .4; set(o, r, g, b, h, clamp(s, 0, 1));
    }, { wet: .6 }));
    j.push(M('prop', q * 2, 6, propPix, { wet: .8 }));
    j.push(() => R.matCanvas('dec', q * 2, q * 2, drawDec, { blend: 1, gloss: .22, str: 1.2, ha: .6, hk: .3, flatAO: true, wet: .4, clamp: true }));
    j.push(() => R.matCanvas('leaf', 256, 256, drawLeaf, { cut: true, str: 1.5, gloss: .2, clamp: true, wet: .3 }));
    j.push(M('water', 128, 2, (u, v, o) => { const n = F(u, v, 5, 3); set(o, .006, .007, .007, n * .3, .97); }, { wet: 1.6 }));
    j.push(M('glass', 32, 1, (u, v, o) => { set(o, .10, .095, .08, .5, .9); }, { wet: 1 }), M('bon', 16, 1, (u, v, o) => { set(o, 1, .72, .36, .5, 0); }, { emis: 6, wet: 0 }));
    return j;
  }
  function propPix(U, V, o) {
    const F = N.fbm;
    if (V < .5) {
      if (U < .5) { /* kayu lapuk: serat sepanjang u, retak panjang, jamur */
        const u = U * 2, v = V * 2, n = F(u, v, 4, 5), wv = (v + (n - .5) * .05 + 1) % 1, g0 = an(u, wv, 3, 110), g1 = an(u, wv, 2, 34), ck = smooth(.80, .93, an(u, wv, 4, 24)) * smooth(.35, .6, n), kn = cellN(u * 3, v * 7, 3, 7), kk = smooth(.20, .06, kn.f1) * (kn.id > .6 ? 1 : 0), rot = smooth(.55, .75, F(u + .3, v + .2, 3, 4)); let k = (.40 + .55 * g0 + .3 * g1) * (.55 + .7 * n) * (1 - ck * .85) * (1 - kk * .6), r = .155 * k, g = .112 * k, b = .074 * k; r = lerp(r, r * .45 + .012, rot); g = lerp(g, g * .5 + .013, rot); b = lerp(b, b * .55 + .012, rot); const fg = smooth(.70, .78, F(u + .8, v + .5, 6, 4)); r = lerp(r, .20, fg * .5); g = lerp(g, .20, fg * .5); b = lerp(b, .17, fg * .5); set(o, r * .72, g * .72, b * .72, .5 + g0 * .22 + g1 * .15 - ck * .5 + kk * .1, .12 + rot * .15);
      } else { const u = U * 2 - 1, v = V * 2, n = F(u, v, 6, 5), f = F(u, v, 44, 3), k = smooth(.40, .60, n), pt = smooth(.62, .7, F(u, v, 20, 3)); set(o, lerp(.050, .165, k) * (.5 + .9 * f) * (1 - pt * .5), lerp(.046, .062, k) * (.5 + .9 * f) * (1 - pt * .6), lerp(.045, .025, k) * (.5 + .8 * f) * (1 - pt * .6), .45 + .3 * f + k * .16 - pt * .25, lerp(.62, .14, k)); }
      return;
    }
    const cx = Math.min(3, U * 4 | 0), i = cx + (V < .75 ? 0 : 4), u = U * 4 - cx, v = V < .75 ? V * 4 - 2 : V * 4 - 3, n = F(u, v, 5, 5), f = F(u, v, 40, 2);
    if (i === 0) { const wv = an(u, v, 80, 4) * .5 + an(u, v, 4, 80) * .5, k = (.075 + .06 * n) * (.7 + .6 * wv); set(o, k, k * .9, k * .72, n * .7 + wv * .25, .06); }
    else if (i === 1) { let h = 0, c = 0; for (let q = 0; q < 4; q++) { const a = q * .8 + .3, x = u * Math.cos(a) + v * Math.sin(a), y = -u * Math.sin(a) + v * Math.cos(a), t = N.vn(x * 5 + q * 9, y * 70 + 40, 256); if (t > h) { h = t; c = N.h(q + 3, Math.floor(y * 70)); } } const k = .04 + .15 * h * h * (.5 + .6 * c); set(o, k * 1.15, k * .93, k * .52, h * .9, .12); }
    else if (i === 2) { const k = smooth(.55, .8, an(u, v, 24, 3)), d = smooth(.42, .7, F(u + .3, v, 3, 3)); set(o, (.40 + .12 * n) * (1 - d * .62) * (1 - k * .5), (.335 + .1 * n) * (1 - d * .7) * (1 - k * .55), (.22 + .08 * n) * (1 - d * .75) * (1 - k * .55), .6 - k * .4 + n * .15, .32); }
    else if (i === 3) { const k = smooth(.45, .7, n); set(o, lerp(.26, .05, k) * (.7 + .5 * f), lerp(.155, .075, k) * (.7 + .5 * f), lerp(.045, .055, k) * (.7 + .5 * f), .5 + f * .2 - k * .1, lerp(.75, .3, k)); }
    else if (i === 4) { const ch = smooth(.60, .64, n), k = .30 + .06 * f; set(o, lerp(k, .09, ch), lerp(k * .96, .045, ch), lerp(k * .84, .028, ch), .6 - ch * .3, lerp(.7, .15, ch)); }
    else if (i === 5) set(o, .006 + .008 * n, .006 + .007 * n, .006 + .007 * n, n * .6 + f * .3, .08);
    else if (i === 6) { const ck = cellN(u * 9, v * 9, 9, 9), c = smooth(.08, 0, ck.f2 - ck.f1), k = (.06 + .06 * n) * (1 - c * .6); set(o, k * 1.2, k * .74, k * .46, .5 + n * .2 - c * .3, .35); }
    else { const ln = Math.abs((v * 14) % 1 - .5) < .10 && v > .12 && v < .9 && u > .12 && u < .55 + .35 * N.h(v * 14 | 0, 7) ? .75 : 0, st = smooth(.55, .7, F(u + .2, v + .4, 3, 4)); let r = .42 + .07 * n, g = .37 + .07 * n, b = .26 + .05 * n; r *= (1 - st * .45) * (1 - ln); g *= (1 - st * .58) * (1 - ln); b *= (1 - st * .7) * (1 - ln); set(o, r, g, b, .6, .1); }
  }
  /* atlas dekal: 16 papan/kapur (seperempat x seperdelapan) lalu 8 petak besar */
  const SG = [['SCHACHT 9', 'LOEBANG 9'], ['LAMPENKAMER', 'ROEMAH LAMPOE'], ['PAARDENSTAL', 'KANDANG KOEDA'], ['MACHINEKAMER', 'KAMAR MESIN'], ['KRUITMAGAZIJN', 'GOEDANG OBAT PASANG'], ['LEVENSGEVAAR', 'AWAS! BOLEH MATI'], ['ROOKEN VERBODEN', 'DILARANG MEROKOK'], ['UITGANG', 'KELOEAR']];
  const CH = ['DJANGAN\nPADAM', '3 KETOK\n= HIDOEP', 'MEREKA\nBELADJAR', 'DJANGAN\nDJAWAB', '>', '<', 'DIA TIDAK\nTAKOET TERANG', 'MATIKAN SOEARA\nBOEKAN LAMPOE'];
  function drawDec(x, w) {
    const k = w / 1024, r = RNG(41), R1 = (a, b) => a + (b - a) * r(); x.scale(k, k); x.lineCap = 'round';
    const cl = (X, Y, W0, H0, f) => { x.save(); x.beginPath(); x.rect(X, Y, W0, H0); x.clip(); x.translate(X, Y); f(); x.restore(); }, dot = (X, Y, q) => { x.beginPath(); x.arc(X, Y, q, 0, TAU); x.fill(); };
    const wear = (W0, H0, n, m) => { x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { x.fillStyle = `rgba(0,0,0,${R1(.25, .9)})`; dot(R1(0, W0), R1(0, H0), R1(.4, m || 3)); } x.globalCompositeOperation = 'source-over'; };
    SG.forEach((s, i) => cl(i % 4 * 256, (i >> 2) * 128, 256, 128, () => {
      const red = i === 5 || i === 6, c0 = red ? '#8d1c12' : i === 7 ? '#1f4a2a' : '#b9ad8d', c1 = red || i === 7 ? '#e0d6b8' : '#191512'; x.fillStyle = c0; x.fillRect(3, 6, 250, 116); x.strokeStyle = c1; x.lineWidth = 3; x.strokeRect(10, 13, 236, 102); x.fillStyle = c1; x.textAlign = 'center'; x.textBaseline = 'middle';
      let fs = 38; do x.font = `700 ${fs}px Georgia,"Times New Roman",serif`; while (x.measureText(s[0]).width > 216 && --fs > 10); x.fillText(s[0], 128, 47); fs = 25; do x.font = `700 ${fs}px Georgia,"Times New Roman",serif`; while (x.measureText(s[1]).width > 210 && --fs > 8); x.fillText(s[1], 128, 88); x.fillRect(60, 66, 136, 2);
      for (let q = 0; q < 26; q++) { x.fillStyle = `rgba(52,22,8,${R1(.25, .8)})`; const X = r() > .5 ? R1(0, 36) : R1(220, 256), Y = R1(4, 120); dot(X, Y, R1(1, 9)); x.fillRect(X, Y, R1(1, 3), R1(8, 50)); } for (let q = 0; q < 40; q++) { x.fillStyle = `rgba(10,9,8,${R1(.05, .35)})`; dot(R1(0, 256), R1(0, 128), R1(2, 16)); } for (const X of [15, 241]) for (const Y of [18, 110]) { x.fillStyle = '#0a0806'; dot(X, Y, 3); }
    }));
    /* kapur */
    const chalk = (f, a) => { x.strokeStyle = x.fillStyle = `rgba(196,190,172,${a || .62})`; f(); };
    CH.forEach((s, i) => cl(i % 4 * 256, 256 + (i >> 2) * 128, 256, 128, () => {
      chalk(() => {
        if (s === '>' || s === '<') { x.lineWidth = 9; const d = s === '>' ? 1 : -1; for (let q = 0; q < 2; q++) { x.beginPath(); x.moveTo(128 - 95 * d + R1(-4, 4), 66 + R1(-5, 5)); x.lineTo(128 + 88 * d, 64 + R1(-4, 4)); x.moveTo(128 + 42 * d, 26 + R1(-4, 4)); x.lineTo(128 + 92 * d, 64); x.lineTo(128 + 44 * d, 104 + R1(-4, 4)); x.stroke(); } return; }
        const L = s.split('\n'); x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((t, q) => { let fs = 54; do x.font = `italic 700 ${fs}px "Marker Felt","Segoe Print","Bradley Hand","Comic Sans MS",cursive`; while (x.measureText(t).width > 226 && --fs > 12); x.save(); x.translate(128 + R1(-4, 4), 38 + q * 54); x.rotate(R1(-.05, .05)); x.fillText(t, 0, 0); x.globalAlpha = .35; x.fillText(t, R1(-3, 3), R1(-2, 2)); x.restore(); });
        if (i === 1) { x.lineWidth = 7; x.beginPath(); x.moveTo(96, 104); x.lineTo(236, 78); x.moveTo(100, 78); x.lineTo(232, 106); x.stroke(); }
      }); wear(256, 128, 420, 2.6);
    }));
    const big = (i, f) => cl(i % 4 * 256, 512 + (i >> 2) * 256, 256, 256, f), bl = (a, q) => `rgba(${40 * (q || 1) | 0},${9 * (q || 1) | 0},${6 * (q || 1) | 0},${a})`;
    big(0, () => { const g0 = x.createRadialGradient(128, 128, 8, 128, 128, 126); g0.addColorStop(0, 'rgba(0,0,0,.86)'); g0.addColorStop(.5, 'rgba(0,0,0,.58)'); g0.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g0; x.fillRect(0, 0, 256, 256); });
    big(1, () => { for (let i = 0; i < 46; i++) { const Y = 128 + (r() + r() + r() - 1.5) * 62, X = R1(0, 150), l = R1(30, 170); x.strokeStyle = bl(R1(.10, .42), R1(.6, 1.2)); x.lineWidth = R1(1, 12) * (1 - Math.abs(Y - 128) / 110); x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + l / 2, Y + R1(-22, 22), Math.min(X + l, 250), Y + R1(-16, 16)); x.stroke(); } x.fillStyle = bl(.8, .8); for (let i = 0; i < 22; i++) dot(R1(20, 74), 128 + R1(-30, 30), R1(4, 15)); for (let i = 0; i < 46; i++) { x.fillStyle = bl(R1(.4, .8)); dot(R1(10, 246), 128 + (r() + r() - 1) * 100, R1(.8, 3.6)); } wear(256, 256, 260, 5); });
    big(2, () => { for (let g0 = 0; g0 < 4; g0++) { const X = R1(20, 120), Y = R1(20, 120), a = R1(.7, 1.5); for (let i = 0; i < 3; i++) { x.save(); x.translate(X + i * 17, Y + R1(-5, 5)); x.rotate(a); for (const [c, l] of [['rgba(0,0,0,.8)', 5], ['rgba(150,142,126,.75)', 2]]) { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.moveTo(0, l); x.quadraticCurveTo(R1(45, 60), 12 + l, R1(95, 130), 4 + l); x.stroke(); } x.restore(); } } });
    big(3, () => { const ft = (X, Y, a) => { x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = 'rgba(0,0,0,.78)'; for (const t of [-.12, .42]) { x.save(); x.rotate(t); x.beginPath(); x.ellipse(0, -21, 4.5, 21, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-3, -38); x.lineTo(0, -52); x.lineTo(3, -38); x.fill(); x.restore(); } x.save(); x.rotate(-.7); x.beginPath(); x.ellipse(0, -9, 3, 7, 0, 0, TAU); x.fill(); x.restore(); x.beginPath(); x.ellipse(0, 2, 7, 10, 0, 0, TAU); x.fill(); x.restore(); }; ft(96, 236, .05); ft(154, 176, -.05); ft(100, 118, .1); ft(150, 64, 0); });
    big(4, () => { chalk(() => { x.lineWidth = 4; for (let i = 0; i < 41; i++) { const g0 = i / 5 | 0, c = i % 5, X = 26 + (g0 % 3) * 76, Y = 26 + (g0 / 3 | 0) * 76; x.beginPath(); if (c < 4) { x.moveTo(X + c * 13 + R1(-2, 2), Y + R1(-3, 3)); x.lineTo(X + c * 13 + R1(-3, 3), Y + 50 + R1(-4, 4)); } else { x.moveTo(X - 9, Y + 40); x.lineTo(X + 50, Y + 9); } x.stroke(); } }); wear(256, 256, 500, 2.4); });
    big(5, () => { chalk(() => { x.lineWidth = 4; x.beginPath(); x.moveTo(20, 128); x.quadraticCurveTo(70, 116, 104, 118); x.quadraticCurveTo(140, 112, 160, 78); x.quadraticCurveTo(166, 48, 196, 52); x.lineTo(234, 72); x.lineTo(196, 80); x.quadraticCurveTo(182, 90, 176, 116); x.quadraticCurveTo(168, 146, 128, 150); x.lineTo(142, 184); x.lineTo(120, 214); x.lineTo(150, 216); x.moveTo(112, 150); x.lineTo(98, 184); x.lineTo(80, 212); x.lineTo(108, 216); x.moveTo(170, 122); x.lineTo(196, 130); x.lineTo(200, 146); x.stroke(); for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(192, 62, 5 + i * 2.5, 0, TAU); x.stroke(); } x.lineWidth = 3; for (let i = 0; i < 10; i++) { x.beginPath(); x.moveTo(196 + R1(-3, 3), 40); x.lineTo(192 + Math.cos(-2.6 + i * .24) * 40, 60 + Math.sin(-2.6 + i * .24) * 40); x.stroke(); } }, .8); wear(256, 256, 420, 2.4); });
    big(6, () => { for (let i = 0; i < 70; i++) { const X = R1(8, 248), l = R1(30, 230), g0 = x.createLinearGradient(0, 0, 0, l), wh = r() > .55; g0.addColorStop(0, wh ? `rgba(120,116,100,${R1(.12, .4)})` : `rgba(0,0,0,${R1(.2, .55)})`); g0.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g0; x.fillRect(X, 0, R1(2, 13), l); } });
    big(7, () => { const hand = (X, Y, a, s, c) => { x.save(); x.translate(X, Y); x.rotate(a); x.scale(s, s); x.fillStyle = x.strokeStyle = c; x.beginPath(); x.ellipse(0, 0, 16, 19, 0, 0, TAU); x.fill(); for (const f of [[-14, -19, -.35, 23], [-6, -24, -.1, 29], [4, -24, .08, 29], [12, -19, .28, 24], [19, 0, 1, 19]]) { x.save(); x.translate(f[0], f[1]); x.rotate(f[2]); x.beginPath(); x.ellipse(0, -f[3] / 2 + 4, 4.4, f[3] / 2 + 2, 0, 0, TAU); x.fill(); x.restore(); } for (let i = 0; i < 8; i++) { x.globalAlpha = .4; x.lineWidth = R1(2, 6); const q = R1(-14, 15); x.beginPath(); x.moveTo(q, 6); x.lineTo(q + R1(-4, 4), R1(50, 130)); x.stroke(); } x.restore(); }; hand(76, 80, -.25, 1, bl(.9)); hand(170, 104, .2, 1.05, bl(.85, 1.15)); wear(256, 256, 160, 2); });
  }
  function drawLeaf(x, w) { x.clearRect(0, 0, w, w); const r = RNG(6), k = w / 256; x.scale(k, k); for (let i = 0; i < 210; i++) { const b = i % 9 / 9 * TAU, bd = (i % 9) ? 26 : 0, a = r() * TAU, d = (r() + r()) * 15, X = 64 + Math.cos(b) * bd * 1.25 + Math.cos(a) * d, Y = 64 + Math.sin(b) * bd + Math.sin(a) * d * .8, c = 40 + r() * 60; x.fillStyle = `rgb(${c * .72 | 0},${c * .86 | 0},${c * .55 | 0})`; x.save(); x.translate(X, Y); x.rotate(r() * TAU); x.beginPath(); x.ellipse(0, 0, 8, 2.9, 0, 0, TAU); x.fill(); x.restore(); } for (let i = 0; i < 150; i++) { const X = 134 + r() * 116, h = 40 + r() * 82, c = 50 + r() * 55; x.strokeStyle = `rgb(${c * .9 | 0},${c * .92 | 0},${c * .55 | 0})`; x.lineWidth = 1.2 + r() * 1.8; x.beginPath(); x.moveTo(X, 128); x.quadraticCurveTo(X + (r() - .5) * 8, 128 - h * .6, X + (r() - .5) * 44, 128 - h); x.stroke(); } for (let i = 0; i < 90; i++) { const X = 10 + r() * 236, Y = 200 + (r() - .5) * 60; x.strokeStyle = `rgb(${46 + r() * 30 | 0},${40 + r() * 26 | 0},26)`; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(128, 256); x.quadraticCurveTo(lerp(128, X, .4), 226, X, Y - 20); x.stroke(); } }

  /* ============================ GUA ========================================= */
  const flr = (x, z) => (n3(x * .9, 3, z * .9) - .5) * .12 - .02;
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
  function caveF(x, y, z, d, h, nt, fl) {
    const t = clamp(y / h, 0, 1.2); let a = d - lerp(.0, .55, nt) * smooth(.5, 1.1, t) + nt * (.14 + .16 * Math.sin(Math.min(t, 1) * PI)), c = h - y;
    if (nt > .02) { const n1 = n3(x * .95, y * .95, z * .95) - .5, n2 = 1 - Math.abs(n3(x * 1.9 + 9, y * 2.6, z * 1.9) * 2 - 1); a += nt * (n1 * .55 + (n2 - .6) * .22); c += nt * (n1 * .5 + (n2 - .6) * .2 + .1); }
    return smin(smin(a, c, lerp(h > 4 ? 1.4 : .75, .5, nt)), y - fl, .16);
  }
  let caveM = null;
  function buildCave() {
    const c = slow ? .76 : .55, f = new Field([0, -.9, 8], [106, 6.2, 82], c); f.d.fill(-1); const { nx, ny, nz, d } = f;
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
      const x = i * c, z = 8 + k * c, D = smp(DV, x, z); if (D < -.95) continue; const h = hAt(x, z), nt = smp(NG, x, z), fl = flr(x, z) * nt;
      for (let j = 0; j < ny; j++) { const y = -.9 + j * c; if (y > h + 1.2) break; d[(k * ny + j) * nx + i] = caveF(x, y, z, D, h, nt, fl); }
    }
    /* liang Troodon dan sumur tegak lift */
    const dig = (x0, y0, z0, x1, y1, z1, fn) => f.each([x0, y0, z0], [x1, y1, z1], (x, y, z, o) => Math.max(o, fn(x, y, z)));
    for (const h of data.holes) { const nx = -Math.cos(h.yaw), nz = -Math.sin(h.yaw), A = [h.x - nx * .3, h.z - nz * .3], B = [h.x + nx * 1.25, h.z + nz * 1.25]; dig(Math.min(A[0], B[0]) - 1, -.5, Math.min(A[1], B[1]) - 1, Math.max(A[0], B[0]) + 1, 1.6, Math.max(A[1], B[1]) + 1, (x, y, z) => Math.min(.58 - hyp(segD(x, z, A, B), (y - .38) * .95), y + .03)); }
    dig(9.4, 2, 39.8, 13.8, 6.2, 44.2, (x, y, z) => Math.min(1.42 - Math.abs(x - 11.6), 1.42 - Math.abs(z - 42), y - 2.4)); cf = f;
    caveM = f.mesh(); const P = caveM.P, NN = new Float32Array(P.length), I = caveM.I;
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, e = I[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[e] - P[a], vy = P[e + 1] - P[a + 1], vz = P[e + 2] - P[a + 2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; for (const q of [a, b, e]) for (let w = 0; w < 3; w++) NN[q + w] += n[w]; }
    for (let i = 0; i < NN.length; i += 3) { const l = Math.hypot(NN[i], NN[i + 1], NN[i + 2]) || 1; NN[i] /= l; NN[i + 1] /= l; NN[i + 2] /= l; } caveM.N = NN;
  }
  function splitCave() {
    const { P, I, N: NN } = caveM, map = new Map(); T = null;
    for (let i = 0; i < I.length; i += 3) {
      const t = [I[i], I[i + 1], I[i + 2]]; let x = 0, y = 0, z = 0, nx = 0, ny = 0, nz = 0; for (const q of t) { x += P[q * 3] / 3; y += P[q * 3 + 1] / 3; z += P[q * 3 + 2] / 3; nx += NN[q * 3]; ny += NN[q * 3 + 1]; nz += NN[q * 3 + 2]; }
      if (x > 100.2) continue; const ix = x + nx / 3 * .5, iz = z + nz / 3 * .5; setKey(ix, iz); const A = t[0] * 3, B = t[1] * 3, E = t[2] * 3, ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], vx = P[E] - P[A], vy = P[E + 1] - P[A + 1], vz = P[E + 2] - P[A + 2], cy = uz * vx - ux * vz, fy = cy / (Math.hypot(uy * vz - uz * vy, cy, ux * vy - uy * vx) || 1);
      /* arah asli segitiga, bukan normal halus: di kaki dinding yang kasar normal halus membuat dinding tampak seperti duri lantai */
      const nt = smp(NG, x, z), fl = y < .7 && (nt < .5 ? fy > .72 : ny > 1.6 && fy > .5), cl = fl ? 0 : ny < -2.1 ? 1 : Math.abs(nx) > Math.abs(nz) ? (nx > 0 ? 2 : 3) : (nz > 0 ? 4 : 5), mt = fl ? 'floor' : nt < .5 ? 'brick' : 'rock', q = g(mt), id = [];
      for (const w of t) {
        const k = key + mt + cl + ':' + w; let v = map.get(k);
        if (v === undefined) { const X = P[w * 3], Y0 = P[w * 3 + 1], Q = P[w * 3 + 2], s = 1 / 2.5, Y = Y0 + clamp(smp(DV, X, Q), 0, 2.5) * .8; const uv = cl === 0 ? [X, -Q, 1, 0, 0] : cl === 1 ? [X, Q, 1, 0, 0] : cl === 2 ? [-Q, Y, 0, 0, -1] : cl === 3 ? [Q, Y, 0, 0, 1] : cl === 4 ? [X, Y, 1, 0, 0] : [-X, Y, -1, 0, 0]; v = q.vert(X, Y0, Q, NN[w * 3], NN[w * 3 + 1], NN[w * 3 + 2], uv[2], uv[3], uv[4], uv[0] * s, uv[1] * s); map.set(k, v); }
        id.push(v);
      }
      q.i.push(id[0], id[1], id[2]);
    }
    hashCave(); caveM = null;
  }

  /* ---------- bentuk dasar; T boleh matriks penuh (termasuk miring) ---------- */
  const ap = (p) => T ? [T[0] * p[0] + T[4] * p[1] + T[8] * p[2] + T[12], T[1] * p[0] + T[5] * p[1] + T[9] * p[2] + T[13], T[2] * p[0] + T[6] * p[1] + T[10] * p[2] + T[14]] : p;
  const av = (x, y, z) => { if (!T) return [x, y, z]; const a = T[0] * x + T[4] * y + T[8] * z, b = T[1] * x + T[5] * y + T[9] * z, c = T[2] * x + T[6] * y + T[10] * z, l = Math.sqrt(a * a + b * b + c * c) || 1; return [a / l, b / l, c / l]; };
  let sink = null; /* pengganti kumpulan mesh saat membuat barang bergerak */
  /* kirim geometri sementara: uv dalam meter -> petak atlas atau tekstur berulang */
  function commit(m, t) {
    const rg = RG[m], q = sink ? sink(rg ? 'prop' : m) : g(rg ? 'prop' : m), v = t.v, o = q.n; q.m = null; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    if (rg) for (let i = 0; i < v.length; i += 15) { const a = v[i + 9], b = v[i + 10]; if (a < u0) u0 = a; if (a > u1) u1 = a; if (b < v0) v0 = b; if (b > v1) v1 = b; }
    let fu, fv; if (rg) { const e = .012, sz = rg[2] - e * 2, a = Math.min(1 / rg[3], 1 / Math.max(u1 - u0, .01)), b = Math.min(1 / rg[3], 1 / Math.max(v1 - v0, .01)), ou = rnd() * (1 - (u1 - u0) * a), ov = rnd() * (1 - (v1 - v0) * b); fu = (x) => rg[0] + e + ((x - u0) * a + ou) * sz; fv = (x) => rg[1] + e + ((x - v0) * b + ov) * sz; } else { const ou = rnd() * 4, ov = m === 'brick' ? 0 : rnd() * 4; fu = (x) => x * .4 + ou; fv = (x) => x * .4 + ov; }
    for (let i = 0; i < v.length; i += 15) { const p = ap([v[i], v[i + 1], v[i + 2]]), n = av(v[i + 3], v[i + 4], v[i + 5]), a = av(v[i + 6], v[i + 7], v[i + 8]); q.vert(p[0], p[1], p[2], n[0], n[1], n[2], a[0], a[1], a[2], fu(v[i + 9]), fv(v[i + 10])); }
    for (const i of t.i) q.i.push(o + i);
  }
  /* balok: serat mengikuti sisi terpanjang */
  function box(m, x, y, z, a, b, c, nb) {
    if (RG[m]) { const M = Math.max(a, b, c), lim = RG[m][3] * 1.05; if (M > lim) { const n = Math.ceil(M / lim); for (let i = 0; i < n; i++) { const o = (i + .5) / n - .5; M === a ? box(m, x + o * a, y, z, a / n, b, c, nb) : M === b ? box(m, x, y + b * i / n, z, a, b / n, c, nb) : box(m, x, y, z + o * c, a, b, c / n, nb); } return; } }
    const t = new Geo(); t.box(x, y, z, a, b, c, 1, nb); if (m !== 'brick') { const s = [a, b, c], L = s.indexOf(Math.max(...s)), A = (L + 1) % 3, B = (L + 2) % 3, v = t.v; for (let i = 0; i < v.length; i += 15) { v[i + 9] = v[i + L]; v[i + 10] = v[i + A] + v[i + B]; if (Math.abs(v[i + 3 + L]) < .5) { v[i + 6] = v[i + 7] = v[i + 8] = 0; v[i + 6 + L] = 1; } } } commit(m, t);
  }
  /* tabung mengikuti titik-titik; serat searah tabung */
  function tube(m, ps, r, sg, cap) {
    const t = new Geo(), n = ps.length, rs = typeof r === 'number' ? () => r : (i) => r[Math.min(i, r.length - 1)]; let e = null, L = 0; const ST0 = [];
    for (let j = 0; j < n; j++) {
      const p = ps[j], a = ps[Math.max(0, j - 1)], b = ps[Math.min(n - 1, j + 1)], d = norm3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); if (!e) e = Math.abs(d[1]) < .9 ? [d[2], 0, -d[0]] : [1, 0, 0]; const k = e[0] * d[0] + e[1] * d[1] + e[2] * d[2]; e = norm3([e[0] - d[0] * k, e[1] - d[1] * k, e[2] - d[2] * k]); const f = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]]; if (j) L += Math.hypot(p[0] - ps[j - 1][0], p[1] - ps[j - 1][1], p[2] - ps[j - 1][2]);
      const R0 = rs(j); ST0.push(t.n); for (let i = 0; i <= sg; i++) { const w = i / sg * TAU, c = Math.cos(w), s = Math.sin(w), x = e[0] * c + f[0] * s, y = e[1] * c + f[1] * s, z = e[2] * c + f[2] * s; t.vert(p[0] + x * R0, p[1] + y * R0, p[2] + z * R0, x, y, z, d[0], d[1], d[2], L, w * Math.max(rs(0), .02)); }
      if (j) for (let i = 0; i < sg; i++) { const q = ST0[j - 1] + i, w = ST0[j] + i; t.i.push(q, q + 1, w + 1, q, w + 1, w); }
      if (cap && (j === 0 || j === n - 1)) { const s = j ? 1 : -1, c0 = t.vert(p[0], p[1], p[2], d[0] * s, d[1] * s, d[2] * s, e[0], e[1], e[2], 0, 0), b0 = t.n; for (let i = 0; i <= sg; i++) { const w = i / sg * TAU, c = Math.cos(w), q = Math.sin(w); t.vert(p[0] + (e[0] * c + f[0] * q) * R0, p[1] + (e[1] * c + f[1] * q) * R0, p[2] + (e[2] * c + f[2] * q) * R0, d[0] * s, d[1] * s, d[2] * s, e[0], e[1], e[2], c * R0, q * R0); } for (let i = 0; i < sg; i++) s > 0 ? t.i.push(c0, b0 + i, b0 + i + 1) : t.i.push(c0, b0 + i + 1, b0 + i); }
    } commit(m, t);
  }
  const cyl = (m, a, b, r, r2, sg, cap) => tube(m, [a, b], [r, r2 === undefined ? r : r2], sg || 8, cap !== false && r > .015);
  const disc = (m, a, b, r, sg) => tube(m, [a, b], r, sg || 14, true);
  const ring = (m, c, r, w, ax, sg) => { const p = []; sg = sg || 14; for (let i = 0; i <= sg; i++) { const a = i / sg * TAU, u = Math.cos(a) * r, v = Math.sin(a) * r; p.push(ax === 'z' ? [c[0] + u, c[1] + v, c[2]] : ax === 'x' ? [c[0], c[1] + v, c[2] + u] : [c[0] + u, c[1], c[2] + v]); } tube(m, p, w, w > .03 ? 5 : 4); };
  const sph = (m, x, y, z, r, sy, sg) => { const t = new Geo(); t.sphere(x, y, z, r, sg || 8, 1, sy); for (let i = 0; i < t.v.length; i += 15) { t.v[i + 9] *= r * 4; t.v[i + 10] *= r * 3; } commit(m, t); };
  /* kayu bulat bengkok */
  const log = (a, b, r, r2, bend) => { const p = []; for (let i = 0; i < 4; i++) { const t = i / 3, k = Math.sin(t * PI) * (bend === undefined ? .04 : bend); p.push([lerp(a[0], b[0], t) + rr(-1, 1) * k, lerp(a[1], b[1], t) + rr(-1, 1) * k * .6, lerp(a[2], b[2], t) + rr(-1, 1) * k]); } tube('wood', p, [r, lerp(r, r2 || r, .4) * rr(.95, 1.06), lerp(r, r2 || r, .7), r2 || r], 7, true); };
  /* bongkah batu bersudut */
  const IC = (() => { const t = (1 + Math.sqrt(5)) / 2, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm3), f = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1]; return { v, f }; })();
  function rock(x, y, z, s, fl) { const t = new Geo(), sx = s * rr(.8, 1.35), sy = s * (fl || rr(.5, .8)), sz = s * rr(.8, 1.3), ra = rnd() * TAU, rb = rnd() * TAU, ca = Math.cos(ra), sa = Math.sin(ra), cb = Math.cos(rb), sb = Math.sin(rb), P0 = IC.v.map(p => { const k = rr(.66, 1.2), X = p[0] * ca - p[1] * sa, Y = p[0] * sa + p[1] * ca, Q = p[2] * cb - Y * sb, Y1 = clamp(p[2] * sb + Y * cb, -.7, .78); return [x + X * k * sx, y + Y1 * k * sy, z + Q * k * sz]; }); for (let i = 0; i < 60; i += 3) { const a = P0[IC.f[i]], b = P0[IC.f[i + 1]], c = P0[IC.f[i + 2]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = norm3([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]), e = norm3(u); if (n[1] < -.8 && y < s) continue; const o = t.n; for (const p of [a, b, c]) t.vert(p[0], p[1], p[2], n[0], n[1], n[2], e[0], e[1], e[2], (p[0] + p[2] * .7), (p[1] + p[2] * .7)); t.i.push(o, o + 1, o + 2); } commit('rock', t); }
  const pile = (n, r, h, s0, s1) => { for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r, k = 1 - d / r; rock(Math.cos(a) * d, k * h * rr(.5, 1), Math.sin(a) * d, rr(s0 || .1, s1 || .34) * (.55 + k * .7)); } };
  /* gundukan halus (arang, jerami, tanah) */
  function mound(m, x, y, z, rx, h, rz, seed) { const t = new Geo(), K = 14, J = 5; rz = rz || rx; for (let j = 0; j <= J; j++) for (let i = 0; i <= K; i++) { const a = i / K * TAU, f = j / J, w = 1 + .35 * (n3(Math.cos(a) * 1.6 + seed, 2, Math.sin(a) * 1.6 + seed) - .5), r = (1 - f) * w, Y = h * Math.pow(Math.sin(f * PI / 2), 1.2) * (.8 + .5 * n3(Math.cos(a) * r * 3 + seed, f, Math.sin(a) * r * 3)), n = norm3([Math.cos(a) * (1 - f) * h / rx, .8, Math.sin(a) * (1 - f) * h / rz]); t.vert(x + Math.cos(a) * r * rx, y + Y - .03, z + Math.sin(a) * r * rz, n[0], n[1], n[2], 1, 0, 0, Math.cos(a) * r * rx, Math.sin(a) * r * rz); } for (let j = 0; j < J; j++) for (let i = 0; i < K; i++) { const a = j * (K + 1) + i; t.i.push(a, a + K + 2, a + 1, a, a + K + 1, a + K + 2); } commit(m, t); }

  /* ---------- menempel ke permukaan batu yang sebenarnya ---------- */
  let cf = null;
  function hitW(x, y, z, dx, dy, dz, max) { let t = 0; const st = .07; while (t < max && cf.at(x + dx * t, y + dy * t, z + dz * t) > 0) t += st; for (let k = 0, s = st / 2; k < 4; k++, s /= 2) t += cf.at(x + dx * t, y + dy * t, z + dz * t) > 0 ? s : -s; return Math.max(0, t); }
  const duv = (c) => c < 16 ? [c % 4 * .25, 1 - (c >> 2) * .125 - .125, .25, .125] : [(c - 16) % 4 * .25, .5 - ((c - 16) >> 2) * .25 - .25, .25, .25];
  /* dekal dinding mengikuti lekuk; (x,z) di bidang D=0, yaw arah keluar */
  /* sinar mendatar ke mesh gua yang sebenarnya (bukan medannya), supaya coretan tak terbenam di segitiga kasar */
  let cm = null, ch = null;
  function hashCave() { cm = caveM; ch = new Map(); const { P, I } = cm; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, x0 = Math.floor(Math.min(P[a], P[b], P[c])), x1 = Math.floor(Math.max(P[a], P[b], P[c])), z0 = Math.floor(Math.min(P[a + 2], P[b + 2], P[c + 2])), z1 = Math.floor(Math.max(P[a + 2], P[b + 2], P[c + 2])); for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const k = z * 512 + x, l = ch.get(k); l ? l.push(i) : ch.set(k, [i]); } } }
  function hitM(x, y, z, dx, dz, max) {
    const { P, I } = cm, seen = new Set(); let best = 1e9; for (let s = 0; s <= max + .25; s += .25) { const k = Math.floor(z + dz * s) * 512 + Math.floor(x + dx * s); if (seen.has(k)) continue; seen.add(k); const l = ch.get(k); if (l) for (const i of l) {
      const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ax = P[a], ay = P[a + 1], az = P[a + 2], ux = P[b] - ax, uy = P[b + 1] - ay, uz = P[b + 2] - az, vx = P[c] - ax, vy = P[c + 1] - ay, vz = P[c + 2] - az, hx = -dz * vy, hy = dz * vx - dx * vz, hz = dx * vy, det = ux * hx + uy * hy + uz * hz; if (Math.abs(det) < 1e-7) continue;
      const f = 1 / det, sx = x - ax, sy = y - ay, sz = z - az, u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue; const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = f * (dx * qx + dz * qz); if (v < 0 || u + v > 1) continue; const t = f * (vx * qx + vy * qy + vz * qz); if (t > 0 && t < best) best = t; } }
    return best <= max ? best : hitW(x, y, z, dx, 0, dz, max);
  }
  function wdec(c, x, y, z, yaw, w, h, flat, rot) {
    const s = T, nx = Math.cos(yaw), nz = Math.sin(yaw), uv = duv(c), A = flat ? 1 : 5, B = flat ? 1 : 4; T = null; setKey(x + nx * .5, z + nz * .5); const q = g('dec'), o = q.n, cr = Math.cos(rot || 0), sr = Math.sin(rot || 0);
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a0 = (i / A - .5) * w, b0 = (j / B - .5) * h, a = a0 * cr - b0 * sr, b = a0 * sr + b0 * cr, X = x + nz * a, Y = y + b, Q = z - nx * a; let d = 0; if (flat) d = flat; else d = .85 - hitM(X + nx * .85, Y, Q + nz * .85, -nx, -nz, 1.7) + .035; q.vert(X + nx * d, Y, Q + nz * d, nx, 0, nz, nz, 0, -nx, uv[0] + (i / A * .98 + .01) * uv[2], uv[1] + (j / B * .98 + .01) * uv[3]); }
    for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = o + j * (A + 1) + i; q.i.push(a, a + 1, a + A + 2, a, a + A + 2, a + A + 1); } T = s;
  }
  function fdec(c, x, z, w, h, rot, y) {
    const s = T; T = null; setKey(x, z); const q = g('dec'), o = q.n, uv = duv(c), cr = Math.cos(rot || 0), sr = Math.sin(rot || 0), A = y === undefined ? 4 : 1;
    for (let j = 0; j <= A; j++) for (let i = 0; i <= A; i++) { const a = (i / A - .5) * w, b = (j / A - .5) * h, X = x + cr * a + sr * b, Q = z + sr * a - cr * b, Y = y === undefined ? .5 - hitW(X, .5, Q, 0, -1, 0, .8) + .014 : y; q.vert(X, Y, Q, 0, 1, 0, cr, 0, sr, uv[0] + (i / A * .98 + .01) * uv[2], uv[1] + (j / A * .98 + .01) * uv[3]); }
    for (let j = 0; j < A; j++) for (let i = 0; i < A; i++) { const a = o + j * (A + 1) + i; q.i.push(a, a + 1, a + A + 2, a, a + A + 2, a + A + 1); } T = s;
  }
  const shade = (x0, z0, x1, z1) => { const p = loc((x0 + x1) / 2, 0, (z0 + z1) / 2); fdec(16, p[0], p[2], (x1 - x0) * 1.5 + .3, (z1 - z0) * 1.5 + .3, T ? Math.atan2(T[2], T[0]) : 0); };
  /* papan nama: bilah kayu + dekal rata */
  const sign = (c, x, z, a, y, w) => { const q = wall(x, z, a); const d = .85 - hitW(q.x + Math.cos(q.yaw) * .85, y, q.z + Math.sin(q.yaw) * .85, -Math.cos(q.yaw), 0, -Math.sin(q.yaw), 1.7); at(q.x + Math.cos(q.yaw) * (d + .05), y, q.z + Math.sin(q.yaw) * (d + .05), q.yaw + rr(-.02, .02)); setKey(q.x + Math.cos(q.yaw) * .5, q.z + Math.sin(q.yaw) * .5); box('wood', 0, -w * .25, 0, .04, w * .5, w); wdec(c, q.x + Math.cos(q.yaw) * (d + .05), y, q.z + Math.sin(q.yaw) * (d + .05), q.yaw, w * .96, w * .47, .024); };
  /* papan gantung dari balok; yaw = arah hadap */
  const hang = (c, x, z, yaw, y, w) => { for (const s of [0, PI]) { at(x, y, z, yaw + s); if (!s) { box('wood', 0, -w * .25, 0, .035, w * .5, w); for (const e of [-1, 1]) cyl('iron', [0, w * .25, e * w * .4], [0, hAt(x, z) - y + .1, e * w * .4], .008, .008, 4); } wdec(c, x, y, z, yaw + s, w * .96, w * .47, .02); } };
  /* kapur: 16 jangan padam, 17 tiga ketuk, 18 mereka belajar, 19 jangan jawab, 20/21 panah (selalu ke stasiun lori), 22 dia tidak takut terang,
     23 matikan suara, 24/26 turus 41, 25 gambar troodon, 27 telapak tangan, 28 rembesan */
  const arrows = [], CK = { 24: 20, 26: 20, 25: 21, 27: 23, 28: 22 };
  const chalk = (c, x, z, a, y, w, h, rot) => { const q = wall(x, z, a); if (c === 20 || c === 21) { arrows.push([q, y, w]); return; } wdec(CK[c] || c - 8, q.x, y, q.z, q.yaw, w, h || (CK[c] ? w : w / 2), 0, rot || 0); };
  function drawArrows() { for (const [q, y, w] of arrows) { const x = q.x + Math.cos(q.yaw) * .9, z = q.z + Math.sin(q.yaw) * .9, r = route(x, z, data.cart.sx, data.cart.sz, .45, true); if (!r) continue; let i = 1; while (i < r.length - 1 && hyp(r[i][0] - x, r[i][1] - z) < 2.5) i++; const p = r[i], d = (p[0] - x) * Math.sin(q.yaw) - (p[1] - z) * Math.cos(q.yaw); wdec(d > 0 ? 12 : 13, q.x, y, q.z, q.yaw, w, w / 2, 0, 0); } }
  /* telusuri dinding dari titik (x,z,arah) sejauh len; hasil titik di permukaan pada tinggi y(t) */
  function contour(x, z, a, len, yf, off) { let q = wall(x, z, a); const o = [], n = Math.ceil(Math.abs(len) / .55), sg = Math.sign(len); for (let i = 0; i <= n; i++) { const nx = Math.cos(q.yaw), nz = Math.sin(q.yaw), y = yf(i / n); if (Dc(q.x + nx * 1.1, q.z + nz * 1.1) < .5) break; const d = 1 - hitW(q.x + nx, y, q.z + nz, -nx, 0, -nz, 2) + off; o.push([q.x + nx * d, y, q.z + nz * d]); const X = q.x - nz * .55 * sg + nx * .5, Q = q.z + nx * .55 * sg + nz * .5; if (Dc(X, Q) < .05) break; const w = wall(X, Q, q.yaw + PI); if (hyp(w.x - q.x, w.z - q.z) > 1.2) break; q = w; } return o; }
  /* pecah jalur panjang supaya tiap bagian ikut bohlamnya */
  const run = (m, ps, r, sg) => { T = null; for (let i = 0; i < ps.length - 1; i += 4) { const p = ps.slice(i, i + 5); if (p.length < 2) break; const c = p[p.length >> 1]; setKey(c[0], c[2]); tube(m, p, r, sg); } };

  /* ============================ PROPERTI ==================================== */
  const P = {
    frame(x, z, yaw, w, h, br) { // penyangga: dua tiang, balok lengkung, pasak, papan penahan atap
      at(x, 0, z, yaw); const e = w - .03, t = h - .2; for (const s of [-1, 1]) { if (br === s) { log([0, -.05, s * e], [rr(-.1, .1), h * .45, s * (e - .03)], .12, .1, .02); log([rr(.3, .6), .1, s * (e - .3)], [rr(-.5, -.2), h * .5, s * (e - .5)], .1, .09, .03); } else log([rr(-.05, .05), -.08, s * (e + .06)], [0, t, s * (e - .27)], rr(.10, .12), .1, .03); box('wood', 0, t - .04, s * (e - .27), .3, .05, .3); }
      tube('wood', [[.02, h - .09, -e + .08], [0, h - .11 - (br ? .14 : .03), -e * .3], [0, h - .12 - (br ? .2 : .04), e * .3], [-.02, h - .09, e - .08]], [.125, .115, .12, .11], 7, true); if (rnd() > .45) for (let i = 0; i < 3; i++) box('wood', rr(.1, .5) * (i - 1), h + .0 - rnd() * .03, rr(-.4, .4), rr(.5, .9), .035, rr(.12, .2));
      for (const s of [-1, 1]) { const p = loc(0, 0, s * (br === s ? e - .2 : e - .12)), k = br === s ? .24 : .17; addBox(p[0] - k, p[2] - k, p[0] + k, p[2] + k, 1.9); if (br !== s) fdec(16, p[0], p[2], .6, .6, 0); }
    },
    rail(a, b, gap) { const L = hyp(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[1] - a[1], b[0] - a[0]), n = Math.round(L / 2.4), l = L / n; for (let i = 0; i < n; i++) { const t = (i + .5) / n; at(lerp(a[0], b[0], t), 0, lerp(a[1], b[1], t), yaw); for (const s of [-1, 1]) { box('iron', 0, .06, s * .36, l + .02, .055, .05); box('iron', 0, .035, s * .36, l + .02, .025, .11, true); } for (let k = 0; k < 3; k++) { if (gap && rnd() < .15) continue; const X = (k - 1) * l / 3; box('wood', X + rr(-.05, .05), -.05, rr(-.05, .05), rr(.15, .2), .09, rr(1.05, 1.25), true); for (const s of [-.45, -.27, .27, .45]) if (rnd() > .3) box('iron', X, .04, s, .03, .035, .03, true); } } },
    crate(s, op) { const e = s / 2, w = s / 4; for (const a of [-1, 1]) for (let i = 0; i < 4; i++) { box('wood', a * e, i * w, 0, .03, w * .93, s, true); box('wood', 0, i * w, a * e, s, w * .93, .03, true); } if (!op) for (let i = 0; i < 4; i++) box('wood', -e + w * (i + .5), s - .02, 0, w * .92, .03, s); else { box('soot', 0, .1, 0, s - .06, s * .4, s - .06); box('wood', e + .16, .02, rr(-.1, .1), .03, s * .9, s * .9); } for (const a of [-1, 1]) for (const b of [-1, 1]) { box('wood', a * (e + .02), 0, b * (e - .05), .025, s, .09); box('wood', a * (e - .05), 0, b * (e + .02), .09, s, .025); } shade(-e, -e, e, e); col(-e, -e, e, e, s); },
    barrel(tip) { const a = .86, B = (m, r, x) => tip ? ring(m, [x - a / 2, .3, 0], r, .014, 'x', 12) : ring(m, [0, x, 0], r, .014, 'y', 12); tip ? tube('wood', [[-.43, .3, 0], [-.15, .3, 0], [.15, .3, 0], [.43, .3, 0]], [.25, .3, .3, .25], 12, true) : tube('wood', [[0, 0, 0], [0, .28, 0], [0, .58, 0], [0, .86, 0]], [.25, .3, .3, .25], 12, true); for (const y of [.08, .3, .56, .78]) B('iron', y > .2 && y < .7 ? .305 : .272, y); shade(-.3, -.3, .3, .3); col(-.3, -.3, .3, .3, .86); },
    lampu(on) { cyl('brass', [0, 0, 0], [0, .1, 0], .045, .05, 8); cyl('iron', [0, .1, 0], [0, .15, 0], .035, .03, 8); cyl('brass', [.03, .1, 0], [.09, .1, 0], .012, .06, 8, false); cyl('iron', [0, .15, 0], [-.02, .23, 0], .006, .006, 4); },
    helmet() { const t = new Geo(); t.sphere(0, .02, 0, .14, 10, 1, .95); const k = []; for (let i = 0; i < t.i.length; i += 3) if (t.v[t.i[i] * 15 + 1] > .0 && t.v[t.i[i + 1] * 15 + 1] > .0) k.push(t.i[i], t.i[i + 1], t.i[i + 2]); t.i = k; for (let i = 0; i < t.v.length; i += 15) { t.v[i + 9] *= .6; t.v[i + 10] *= .4; } commit('leather', t); disc('leather', [.01, .01, 0], [.01, .025, 0], .19, 12); box('brass', .13, .04, 0, .03, .05, .05); },
    skull(k) { k = k || 1; sph('bone', 0, .10 * k, 0, .095 * k, .95, 9); sph('bone', .06 * k, .06 * k, 0, .062 * k, .9, 7); box('bone', .075 * k, .0, 0, .07 * k, .035 * k, .075 * k); for (const s of [-1, 1]) sph('soot', .088 * k, .092 * k, s * .036 * k, .026 * k, 1, 6); sph('soot', .118 * k, .06 * k, 0, .013 * k, 1, 5); },
    bones(n, r) { for (let i = 0; i < n; i++) { const a = rnd() * TAU, l = rr(.10, .24), x = rr(-r, r), z = rr(-r, r), y = .03 + rnd() * .05, d = [Math.cos(a) * l, rr(-.02, .04), Math.sin(a) * l], w = rr(.013, .021); tube('bone', [[x - d[0], y, z - d[2]], [x - d[0] * .7, y, z - d[2] * .7], [x + d[0] * .7, y + d[1], z + d[2] * .7], [x + d[0], y + d[1], z + d[2]]], [w * 1.8, w, w, w * 1.8], 5, true); } },
    ribs(n, k) { for (let i = 0; i < n; i++) { const x = i * .13 * k, h = (.34 * Math.sin((i + 1.5) / (n + 2) * PI) + .12) * k; for (const s of [-1, 1]) { if (rnd() < .12) continue; const p = []; for (let q = 0; q <= 5; q++) { const t = q / 5 * 2.4; p.push([x + q * .02 * k, h * (.55 + .5 * Math.cos(t)) + .02, s * Math.sin(t * .85) * h * .8]); } tube('bone', p, [.018 * k, .017 * k, .014 * k, .01 * k], 5); } sph('bone', x, h * 1.03, 0, .036 * k, 1, 6); } },
    pick() { tube('wood', [[0, .04, 0], [.45, .05, .02], [.9, .06, 0]], .02, 6, true); tube('iron', [[.92, .05, -.34], [.95, .06, -.12], [.95, .06, .12], [.9, .05, .34]], [.008, .024, .024, .008], 5); },
    shovel() { tube('wood', [[0, 0, 0], [.35, .9, 0]], .018, 6, true); box('iron', -.03, -.05, 0, .025, .3, .24); },
    cart(tip, load) { // lori: bak trapesium
      const y0 = .36, w0 = .30, w1 = .47, h = .62, L = .84; const side = (s) => { const t = new Geo(); t.quad(s > 0 ? [-L, y0, w0] : [L, y0, -w0], [s * 2 * L, 0, 0], [0, h, s * (w1 - w0)], 3, 1, 1.68, h); t.quad(s > 0 ? [L, y0 + .02, w0 - .03] : [-L, y0 + .02, -w0 + .03], [-s * 2 * L, 0, 0], [0, h - .02, s * (w1 - w0)], 3, 1, 1.68, h); commit('iron', t); }; side(1); side(-1);
      for (const s of [-1, 1]) { const t = new Geo(); t.quad([s * L, y0, s > 0 ? w0 : -w0], [0, 0, -s * 2 * w0], [0, h, 0], 1, 1, .6, h); t.quad([s * (L - .03), y0, s > 0 ? -w0 : w0], [0, 0, s * 2 * w0], [0, h, 0], 1, 1, .6, h); for (let i = 0; i < 2; i++) { const v = t.v; for (const q of [2, 3]) v[(i * 4 + q) * 15 + 2] *= w1 / w0; } commit('iron', t); for (const e of [-1, 1]) { tube('iron', [[s * L, y0 - .02, e * w0], [s * L, y0 + h, e * w1]], .025, 5); disc('iron', [s * .46, .22, e * .325], [s * .46, .22, e * .375], .19, 14); disc('iron', [s * .46, .22, e * .375], [s * .46, .22, e * .41], .05, 8); disc('iron', [s * .46, .22, e * .305], [s * .46, .22, e * .325], .215, 14); } cyl('iron', [s * .46, .22, -.36], [s * .46, .22, .36], .03, .03, 7); box('iron', s * (L + .1), y0 - .1, 0, .16, .1, .2); }
      box('iron', 0, y0 - .02, 0, 1.68, .03, .62); for (const e of [-1, 1]) { box('iron', 0, .22, e * .27, 1.7, .11, .06); tube('iron', [[-L, y0 + h, e * w1], [L, y0 + h, e * w1]], .028, 6); for (const x of [-.4, .4]) box('iron', x, y0 + .02, e * .4, .05, h - .04, .04); } for (const s of [-1, 1]) tube('iron', [[s * L, y0 + h, -w1], [s * L, y0 + h, w1]], .028, 6); if (load) { mound('rock', 0, y0 + h - .16, 0, .8, .24, .42, 3); for (let i = 0; i < 9; i++) rock(rr(-.6, .6), y0 + h + rr(0, .06), rr(-.3, .3), rr(.06, .13)); }
    },
    crib(n, y) { for (let i = 0; i < n; i++) for (const s of [-1, 1]) i % 2 ? log([s * .4, y + .11 + i * .21, -.58], [s * .4, y + .11 + i * .21, .58], .105, .1, .01) : log([-.58, y + .11 + i * .21, s * .4], [.58, y + .11 + i * .21, s * .4], .105, .1, .01); },
    roots(n, h, r) { for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = rnd() * r; let x = Math.cos(a) * d, z = Math.sin(a) * d, y = h + .15; const p = [[x, y, z]], L = rr(.35, 1.5); for (let k = 0; k < 5; k++) { x += rr(-.12, .12); z += rr(-.12, .12); y -= L / 5; p.push([x, y, z]); } const w = rr(.008, .03); tube('wood', p, [w, w * .8, w * .6, w * .45, w * .3, w * .12], 5); } },
    board(l, w) { box('wood', 0, 0, 0, l, .035, w); },
    boots() { for (const s of [-.07, .08]) { tube('leather', [[0, 0, s], [0, .26, s + .01]], [.045, .055], 7); tube('leather', [[-.03, .035, s], [.1, .035, s + .01], [.17, .03, s + .01]], [.045, .045, .03], 7, true); } }
  };
  function panelAt(i, x, z, a) {
    const w = wall(x, z, a, .1), o = { x: w.x, y: 1.3, z: w.z, yaw: w.yaw, sector: i, sx: w.x + Math.cos(w.yaw) * .85, sz: w.z + Math.sin(w.yaw) * .85 }; data.panels[i] = o;
    at(w.x, 0, w.z, w.yaw); setKey(o.sx, o.sz); for (let k = 0; k < 5; k++) box('wood', .02, .55, (k - 2) * .24, .05, 1.55, .225); for (const y of [.7, 1.85]) box('wood', .06, y, 0, .04, .1, 1.24);
    box('soot', .09, .95, 0, .05, .85, .74); for (const z0 of [-.2, .2]) { box('brass', .12, 1.52, z0, .06, .09, .06); box('brass', .12, 1.02, z0, .06, .09, .06); cyl('iron', [.12, 1.62, z0], [.12, 1.98, z0], .02, .02, 6); } disc('enamel', [.1, 1.72, 0], [.15, 1.72, 0], .095, 14); ring('brass', [.15, 1.72, 0], .095, .012, 'x', 14); box('soot', .15, 1.715, .02, .006, .012, .1); for (const z0 of [-.45, .45]) { disc('enamel', [.05, 1.3, z0], [.11, 1.3, z0], .05, 10); cyl('iron', [.07, 1.35, z0], [.07, 2.2, z0 * .8], .014, .014, 5); }
    const t = {}; sink = (m) => t[m] || (t[m] = new Geo()); T = null; for (const s of [-.2, .2]) box('brass', .13, -.02, s, .26, .03, .035); box('wood', .26, -.025, 0, .035, .045, .48); cyl('soot', [.26, 0, 0], [.42, 0, 0], .025, .03, 8); sink = null; const mesh = R.mesh(Object.keys(t).map(m => [t[m].bake((a, b, c, d, e, f, q) => q.fill(1)), m]));
    o.dyn = { mesh, m: M4.id(), mul: [1, 1, 1, 1], c: [w.x, 1.3, w.z], r: 1 }; R.dyn.push(o.dyn); setPanel(i, 0);
  }
  function setPanel(i, v) { const p = data.panels[i], a = lerp(.95, -.95, clamp(v, 0, 1)), c = Math.cos(a), s = Math.sin(a), m = M4.trs(p.x + Math.cos(p.yaw) * .1, 1.3, p.z + Math.sin(p.yaw) * .1, p.yaw), l = new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); p.v = v; p.dyn.m = M4.mul(m, l); p.dyn.mul = mulAt(p.sx, p.sz); }

  function furnish() {
    let k = 0; /* penyangga lorong */
    for (const p of PR) if (p.pts && !p.vis) { let nx = 1.1; for (let i = 0; i < p.pts.length - 1; i++) { const a = p.pts[i], b = p.pts[i + 1], L = hyp(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[1] - a[1], b[0] - a[0]); let t = nx; for (; t < L; t += p.low ? rr(1.7, 2.3) : rr(2.5, 3.5)) { const x = lerp(a[0], b[0], t / L), z = lerp(a[1], b[1], t / L); if (Dc(x, z) > p.w + .3 || ZN[zAt(x, z)][2] && !p.low || zAt(x, z) !== p.z || BL.some(q => hyp(q[1] - x, q[2] - z) < .55) || data.holes.some(q => hyp(q.x - x, q.z - z) < p.w + .75 && hyp(q.fx - x, q.fz - z) < 1.6 && Math.abs((q.x - x) * Math.cos(yaw) + (q.z - z) * Math.sin(yaw)) < .8)) continue; const h = hAt(x, z); if (p.low) { at(x, 0, z, yaw); for (const s of [-1, 1]) log([0, -.05, s * .86], [rr(-.06, .06), h - .02, s * .8], .065, .06, .02); log([0, h - .02, -.95], [0, h + rr(-.05, .02), .95], .07, .065, .02); } else { const r = rnd(); /* tiang harus menempel dinding, jangan berdiri di persimpangan */ if ([-1, 1].some(s => Dc(x - Math.sin(yaw) * s * (p.w - .15), z + Math.cos(yaw) * s * (p.w - .15)) > .3)) continue; P.frame(x, z, yaw, p.w, h, r < .10 ? 1 : r < .2 ? -1 : 0); } } nx = Math.max(.6, t - L); } }
    const track = (Q, gap) => { const c = []; for (let i = 0; i < Q.length - 1; i++) { const p0 = Q[Math.max(i - 1, 0)], p1 = Q[i], p2 = Q[i + 1], p3 = Q[Math.min(i + 2, Q.length - 1)], n = Math.round(hyp(p2[0] - p1[0], p2[1] - p1[1]) / 2.3); for (let k = 0; k < n; k++) { const t = k / n, f = (a, b, d, e) => .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); c.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); } } c.push(Q[Q.length - 1]); for (let i = 0; i < c.length - 1; i++) P.rail(c[i], c[i + 1], gap && c[i][0] > 35); };
    track([[18.6, 41.9], [26, 40.8], [35, 42.6], [43, 42.2], [54, 41], [66, 41.6], [76, 43.6]], 1); track([[80.6, 22.1], [87, 22.5], [97.6, 22.5]]);
    /* bohlam: kabel dari atap, kap seng */
    for (const b of bulbs) { at(b.x, 0, b.z, rnd() * 6); const h = hAt(b.x, b.z); tube('soot', [[0, b.y + .12, 0], [.01, (b.y + h) / 2, .01], [0, h + .15, 0]], .009, 4); cyl('brass', [0, b.y + .055, 0], [0, b.y + .14, 0], .026, .02, 7); if (rnd() > .4) cyl('enamel', [0, b.y + .06, 0], [0, b.y + .15, 0], .19, .035, 12, false); sph('enamel', 0, b.y, 0, .048, 1.15, 7); }
    /* kabel listrik di sepanjang dinding + pipa udara */
    const wave = (y, s) => (t) => y - Math.abs(Math.sin(t * PI * 6)) * s;
    for (const [x, z, a, L] of [[19, 41.8, 1.5, -23], [44, 42.2, 1.5, -21], [20, 27.6, -1.6, 14], [42.6, 29.6, 3.1, 11], [52, 20.8, -1.6, 13], [58, 31, 0, 11], [43.2, 46, 0, -8], [15, 57, 3.1, 10], [24, 65.6, 1.6, -11], [71.8, 31, 0, 8], [68, 42.2, -1.4, 18], [91.6, 31, 0, 13], [66, 59.8, 1.5, -15], [38, 56, -1.6, 24]]) { const c = contour(x, z, a, L, wave(2.0, .16), .03); run('soot', c, .017, 4); for (let i = 1; i < c.length; i += 3) { T = null; const p = c[i]; setKey(p[0], p[2]); box('wood', p[0], p[1] - .05, p[2], .07, .13, .07, true); } }
    for (const [x, z, a, L] of [[19, 41.6, -1.5, 22], [47, 41.6, -1.5, 15], [62.4, 22, 1.5, 12], [72, 32.4, 0, 6], [79, 44.6, 1.6, -9], [35.8, 60, 3.1, 11], [81, 57.4, -1.5, -9], [13, 50, 3.1, -8]]) { const c = contour(x, z, a, L, () => 1.25, .075); run('iron', c, .055, 8); T = null; for (let i = 0; i < c.length; i += 2) { const p = c[i], n = c[Math.min(i + 1, c.length - 1)], d = norm3([n[0] - p[0] + 1e-4, 0, n[2] - p[2]]); setKey(p[0], p[2]); cyl('iron', [p[0] - d[0] * .03, p[1], p[2] - d[2] * .03], [p[0] + d[0] * .03, p[1], p[2] + d[2] * .03], .085, .085, 8); } }
    panelAt(0, 10, 27.6, PI); panelAt(1, 42.6, 20, -PI / 2); panelAt(2, 50, 71, PI / 2); panelAt(3, 69.5, 18, -PI / 2);
    data.panels.forEach((p, i) => { const q = [Math.cos(p.yaw), Math.sin(p.yaw)]; T = null; setKey(p.sx, p.sz); const h = hAt(p.sx, p.sz) - .1; for (const s of [-.16, .16]) tube('soot', [[p.x + q[0] * .08 - q[1] * s, 1.95, p.z + q[1] * .08 + q[0] * s], [p.x + q[0] * .06 - q[1] * s, h * .8, p.z + q[1] * .06 + q[0] * s], [p.x + q[0] * .4 - q[1] * s * 2, h, p.z + q[1] * .4 + q[0] * s * 2]], .02, 5); });

    /* ===== SUMUR LIFT ===== */
    { const X = 11.6, Q = 42; data.cage = { x: X, z: Q, yaw: 0 }; data.spawn = { x: 11.7, z: 42, yaw: 0 }; at(X, 0, Q, .045); box('iron', 0, 0, 0, 2.3, .07, 2.3); for (let i = 0; i < 7; i++) box('wood', -.96 + i * .32, .07, 0, .28, .035, 2.2);
      for (const s of [-1, 1]) for (const e of [-1, 1]) tube('iron', [[s * 1.1, 0, e * 1.1], [s * 1.1 + (s > 0 ? .1 : 0), 1.3, e * 1.12], [s * 1.08, 2.42, e * 1.1]], .042, 5, true); for (const s of [-1, 1]) { box('iron', 0, 2.36, s * 1.1, 2.3, .08, .08); box('iron', s * 1.1, 2.36, 0, .08, .08, 2.3); box('iron', 0, 1.05, s * 1.1, 2.2, .06, .05); for (let i = 0; i < 9; i++) { const b = i > 5 && s > 0 ? .22 * (i - 5) : 0; tube('iron', [[-1.0 + i * .25, .06, s * 1.1], [-1.0 + i * .25 + b * .4, 1.05, s * 1.1 + b * .3], [-1.0 + i * .25, 2.38, s * 1.1]], .011, 4); } } for (let i = 0; i < 8; i++) cyl('iron', [-1.1, .06, -.96 + i * .27], [-1.1, 2.38, -.96 + i * .27], .011, .011, 4);
      for (let i = 0; i < 5; i++) if (i !== 2) box('wood', 0, 2.44, -.9 + i * .45, 2.3, .04, .36); tube('iron', [[-1.08, 2.5, 0], [0, 2.95, 0], [1.08, 2.5, 0]], .03, 5); tube('soot', [[0, 2.95, 0], [.1, 3.6, .05], [-.05, 4.6, 0], [0, 6.3, 0]], .022, 6); tube('soot', [[.1, 2.6, .5], [.5, 2.75, .2], [.9, 2.55, -.3], [.4, 2.52, -.7], [-.3, 2.56, -.2], [.3, 2.6, .3], [1.3, 2.3, .4], [1.45, 1.5, .5], [1.4, .1, .55], [1.9, .04, .9]], .022, 6);
      col(-1.18, -1.2, 1.18, -1.04, 1.5); col(-1.18, 1.04, 1.18, 1.2, 1.5); col(-1.2, -1.2, -1.04, 1.2, 1.5);
      /* pelapis kayu sumur tegak */
      T = null; setKey(13.5, 42); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { box('wood', X, 3.35 + i * .42, Q + s * 1.42, 2.95, .39, .08); box('wood', X + s * 1.45, 3.35 + i * .42, Q, .08, .39, 2.8); } for (const a of [-1, 1]) for (const b of [-1, 1]) box('wood', X + a * 1.34, 0, Q + b * 1.34, .16, 6.2, .16);
      fdec(16, X, Q, 4.4, 4.2, 0); at(15.4, 0, 45.7, .8); pile(16, 1, .3, .08, .26); at(9.6, 0, 38.6, 0); P.crate(.75); at(10.3, 0, 38.3, .4); P.crate(.55); at(9.7, .76, 38.6, .7); P.lampu(); at(16.7, 0, 38.4, .5); P.cart(0, 1); { const p = loc(0, 0, 0); addBox(p[0] - .92, p[2] - .75, p[0] + .92, p[2] + .75, 1); fdec(16, p[0], p[2], 2.6, 1.9, .5); } at(9.3, 0, 45.6, 1.2); P.barrel(); at(10, 0, 46.2, .3); P.barrel(1); at(18, 0, 39.3, .9); P.pick();
      at(14.4, 0, 45, 0); P.roots(9, 3.3, 1.6); at(9.6, 0, 40.4, 0); P.roots(7, 3.2, 1.2); fdec(17, 14.2, 41.2, 3, 1.1, .1); sign(0, 16.5, 43.8, .2, 2.05, 1.2); chalk(24, 13, 45.4, 1.6, 1.45, 1.4); chalk(20, 14, 38, -1.55, 1.45, 1.3, .65); }
    /* ===== RUANG LAMPU ===== */
    { at(12.4, 0, 24.34, PI / 2); box('wood', .02, .5, 0, .06, 1.9, 7.4); for (let r = 0; r < 4; r++) { box('wood', .1, .72 + r * .43, 0, .14, .035, 7.4); for (let i = 0; i < 17; i++) { const z = -3.5 + i * .435; cyl('brass', [.08, 1.02 + r * .43, z], [.16, 1.03 + r * .43, z], .008, .008, 4); const s = (i * 7 + r * 5) % 11; if (s < 4) { const o = T; const p = loc(.12, .755 + r * .43, z); T = M4.trs(p[0], p[1], p[2], rnd() * 6); P.lampu(); T = o; } else if (s < 6) disc('brass', [.15, .97 + r * .43, z], [.158, .97 + r * .43, z], .028, 8); } } col(-.1, -3.75, .24, 3.75, 2.3);
      at(15.1, 0, 26.6, 0); box('wood', 0, 0, 0, .7, .92, .06); box('wood', .32, 0, -.9, .05, .92, 1.8); box('wood', -.32, 0, -.9, .05, .92, 1.8); box('wood', 0, .92, -.9, .84, .05, 1.95); shade(-.4, -1.9, .4, .1); col(-.42, -1.9, .42, .08, .96); { const o = T, p = loc(.05, .97, -.5); T = M4.trs(p[0], p[1], p[2], 1); P.lampu(); const q = loc(0, 0, 0); T = null; setKey(q[0], q[2]); box('paper', q[0] - .3, .972, q[2] - .5, .3, .02, .22); T = o; }
      at(9.6, 0, 31.0, 0); box('wood', 0, .42, 0, 2.6, .05, .36); for (const s of [-1.1, 1.1]) box('wood', s, 0, 0, .06, .42, .3); shade(-1.3, -.2, 1.3, .2); col(-1.3, -.2, 1.3, .2, .47); at(8.9, .47, 31, .5); P.helmet(); at(10.3, .47, 31, 0); P.boots(); at(17.3, 0, 24.9, 0); P.crate(.7, 1); at(17.3, 0, 25.8, .1); P.crate(.6); at(7.6, 0, 25, 0); P.barrel(); at(7.6, 0, 30.9, .5); P.barrel(); for (let i = 0; i < 6; i++) { T = null; at(11.4 + i * .42, 0, 31.4, -PI / 2); if (i > 2) continue; cyl('iron', [.02, 1.7, 0], [.1, 1.72, 0], .01, .01, 4); tube('cloth', [[.07, 1.72, 0], [.09, 1.3, .03], [.12, .8, -.02], [.11, .5, .02]], [.03, .12, .14, .16], 7); }
      sign(1, 16, 29.6, 0, 2.2, 1.1); chalk(20, 8.5, 29.8, PI, 1.6, .9, .9); fdec(19, 11.6, 28.4, 2.2, 2.2, 1.4); chalk(27, 11.6, 30.6, 1.57, 1.55, 1, 1); hang(5, 16.7, 28.4, 0, 2.55, .8); at(16.5, 0, 30.6, 0); P.board(1.2, .16); }
    /* ===== LORONG UTAMA ===== */
    hang(5, 20.4, 41.6, PI, 2.16, .8); chalk(20, 24, 41, -1.5, 1.35, 1.5); chalk(18, 32, 42, 1.5, 1.4, 1.6, .8); chalk(26, 40, 42.4, 1.5, 1.3, 1.3, 1); chalk(21, 38, 42.4, -1.5, 1.5, 1.2); chalk(17, 48.4, 41.6, -1.5, 1.4, 1.5, .75); chalk(19, 62, 41.4, 1.6, 1.4, 1.6, .8); fdec(17, 46, 42.2, 3.4, 1.1, .1); fdec(19, 28, 41.4, 2, 2, 1.6); fdec(19, 64.4, 41.4, 2, 2, -1.5);
    for (const [x, z, n, r] of [[22, 42.6, 9, .5], [33.2, 40.9, 10, .5], [40.6, 43.8, 9, .5], [50.6, 40, 9, .5], [57, 42.6, 11, .5], [63.6, 40.2, 9, .45], [74, 44.6, 10, .5], [82, 43.6, 9, .5]]) { at(x, 0, z, 0); pile(n, r, .22, .06, .22); }
    at(29.6, 0, 40.1, .1); P.shovel(); at(52.6, 0, 42.3, 2.8); P.pick(); at(37, 0, 41.3, 0); P.bones(5, .5); at(61, 0, 42.6, .4); P.barrel(1); at(30.4, 0, 42.9, .4); P.boots();
    /* ===== LORONG UTARA, KANDANG ===== */
    sign(2, 31.4, 24, -1.5, 1.7, 1.1); chalk(16, 22, 27.2, 1.6, 1.5, 1.6, .8); at(28.4, 0, 25.4, .4); pile(12, .55, .3, .08, .24); chalk(20, 26, 26, -1.6, 1.4, 1.2);
    const stall = (x, z0, d) => { at(x, 0, z0, d > 0 ? PI / 2 : -PI / 2); for (let i = 0; i < 4; i++) box('wood', 1.3, .15 + i * .3, 0, 2.5, .26, .045); for (const q of [.1, 1.3, 2.55]) log([q, -.05, 0], [q, 1.62, 0], .075, .065, .01); box('wood', 1.3, 1.42, 0, 2.6, .07, .09); shade(0, -.12, 2.6, .12); col(.0, -.07, 2.62, .07, 1.5); };
    for (const x of [36.4, 38.9, 41.2, 44.2, 46.8]) stall(x, 17.25, 1); for (const x of [37.4, 40.2, 46.2]) stall(x, 27.9, -1);
    for (const [x, z] of [[37.6, 17.7], [40, 17.7], [45.5, 17.7], [48.2, 17.8]]) { at(x, 0, z, 0); box('wood', 0, .45, 0, 1.7, .05, .45); for (const s of [-.24, .24]) box('wood', 0, .45, s, 1.7, .32, .04); for (const s of [-.8, .8]) box('wood', s, 0, 0, .07, .75, .42); mound('straw', 0, .5, 0, .75, .3, .2, x); shade(-.85, -.25, .85, .25); col(-.85, -.26, .85, .26, .78); }
    for (const [x, z, a] of [[34.6, 19, 1], [35, 20.1, 1.3], [50.0, 19.0, 1.4], [49.6, 18.0, .2]]) { at(x, 0, z, a); box('straw', 0, 0, 0, 1, .46, .52); for (const s of [-.28, .28]) box('soot', s, -.004, 0, .02, .47, .53); shade(-.5, -.3, .5, .3); const p = loc(0, 0, 0); addBox(p[0] - .4, p[2] - .4, p[0] + .4, p[2] + .4, .5); } at(34.75, .46, 19.5, 1.2); box('straw', 0, 0, 0, 1, .46, .52);
    for (const [x, z, r] of [[40, 19.6, 1.2], [45.5, 19.8, 1.1], [48.4, 20.4, 1], [38.8, 26.2, 1.2], [41.5, 26.6, .9]]) { T = null; setKey(x, z); mound('straw', x, 0, z, r, .13, r * .9, x); }
    /* rangka kuda, masih terikat */
    at(38.0, .1, 25.9, -.3); P.ribs(9, 1.75); tube('bone', [[1.9, .42, 0], [2.4, .5, .05], [2.8, .28, .2]], [.06, .055, .05], 6); sph('bone', 3.0, .17, .3, .13, .9, 8); tube('bone', [[3.0, .16, .3], [3.35, .1, .42], [3.5, .06, .46]], [.12, .085, .05], 7, true); sph('soot', 3.05, .22, .19, .03, 1, 5); for (const [a, b] of [[.1, .5], [.3, -.45], [1.7, .5], [1.8, -.4]]) tube('bone', [[a, .2, b * .4], [a + .2, .1, b * 1.2], [a - .1, .03, b * 1.9], [a - .2, .02, b * 2.3]], [.045, .035, .035, .045], 5, true); fdec(17, 39.4, 25.4, 3.6, 2, -.3); tube('leather', [loc(3.3, .14, .4), loc(3.9, .02, .9), loc(4.6, .02, 1.1)].map(p => p), .012, 4);
    T = null; at(49.5, 0, 22.8, 0); P.bones(7, .7); chalk(18, 44.8, 26.2, 1.5, 1.6, 1.8, .9); sign(5, 48, 26.4, 1.5, 1.8, .9); for (const x of [36, 40.4, 44.6, 48.6]) { at(x, 0, 22.5, PI / 2); log([-.0, 2.95, -5.6], [0, 2.9, 5.6], .15, .14, .05); for (const s of [-4.9, 4.9]) if (x !== 44.6 || s < 0) log([0, -.05, s], [0, 2.9, s], .12, .11, .03); } at(50.2, 0, 26.6, 0); P.roots(8, 2.9, 1.1); fdec(19, 44, 23.4, 2.4, 2.4, .6); at(43.7, 1.45, 17.4, PI / 2); ring('leather', [.05, 0, .0], .24, .045, 'x', 12);
    /* ===== LORONG KUDA, KABEL, RUNTUH ===== */
    chalk(23, 42, 33, PI, 1.4, 1.6, .8); at(43, 0, 36.4, 0); pile(10, .5, .26, .07, .22); chalk(18, 59, 20.6, -1.6, 1.4, 1.5, .8); chalk(20, 54, 20.6, 1.5, 1.4, 1.2);
    const slump = (x, z, r, h, n, bx) => { at(x, 0, z, rnd() * 6); mound('rock', 0, 0, 0, r * 1.15, h, r, x); pile(n, r, h * .85, .12, .4); fdec(16, x, z, r * 3, r * 3, 0); if (bx) addBox(x - bx, z - bx, x + bx, z + bx, h > 1.2 ? 1.7 : h); };
    slump(60.0, 26.6, 1.2, 1.5, 20, .85); slump(55.6, 32.9, 1.1, 1.25, 18, .75); slump(58.8, 37.0, 1.0, 1.1, 14, .65); at(58.7, 0, 27.6, .7); log([-1.4, .12, 0], [1.6, 1.5, .2], .12, .1, .05); log([-.8, .1, .9], [1.7, .3, .5], .11, .1, .05); at(57.0, 0, 33.9, 2.3); log([-1.2, .1, 0], [1.3, 1.3, -.2], .12, .1, .05); at(57.5, 0, 29.4, 1); P.bones(6, .4); P.skull(); at(57.0, 0, 31.4, .3); P.helmet(); chalk(22, 57, 36.4, 0, 1.4, 1.7, .85); fdec(17, 58, 28.6, 2.6, 1, 1.4); chalk(27, 58.6, 24, PI, 1.3, 1, 1);
    /* ===== RUANG MESIN ===== */
    { const X = 75.4, Q = 18.4; at(X, 0, Q, 0); box('brick', 0, 0, -.1, 3.5, .55, 2.0); shade(-1.75, -1.1, 1.75, .9); col(-1.75, -1.12, 1.75, .92, 2.2); for (const s of [-1, 1]) { box('iron', s * 1.15, .55, -.1, .18, .62, .7); disc('iron', [s * .86, 1.42, -.1], [s * .92, 1.42, -.1], 1.02, 24); ring('iron', [s * .89, 1.42, -.1], 1.02, .045, 'x', 24); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; box('iron', s * .95, 1.42 + Math.sin(a) * .5 - .04, -.1 + Math.cos(a) * .5, .03, .08, .08); } } disc('wood', [-.86, 1.42, -.1], [.86, 1.42, -.1], .58, 20); for (let i = 0; i < 9; i++) ring('soot', [-.72 + i * .18, 1.42, -.1], .62, .035, 'x', 12); cyl('iron', [-1.75, 1.42, -.1], [1.55, 1.42, -.1], .08, .08, 10);
      ring('iron', [-1.55, 1.42, -.1], .82, .06, 'x', 24); ring('iron', [-1.55, 1.42, -.1], .74, .05, 'x', 24); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; tube('iron', [[-1.55, 1.42, -.1], [-1.55, 1.42 + Math.sin(a) * .76, -.1 + Math.cos(a) * .76]], .04, 5); } for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; box('iron', -1.55, 1.42 + Math.sin(a) * .88 - .03, -.1 + Math.cos(a) * .88, .1, .06, .06); }
      box('iron', -1.0, .55, .62, .9, .5, .45); disc('iron', [-1.5, .82, .62], [-.55, .82, .62], .27, 14); for (let i = 0; i < 6; i++) ring('iron', [-1.3 + i * .13, .82, .62], .28, .012, 'x', 12);
      for (const [z0, l] of [[.5, .9], [.7, 1.05]]) { cyl('iron', [z0, .55, .78], [z0 + .08, .55 + l, .98], .022, .018, 6); sph('soot', z0 + .08, .57 + l, .98, .04, 1, 6); } data.winch = { x: X + .6, y: 1.45, z: Q + 1.0, yaw: PI / 2, sx: X + .6, sz: Q + 1.95 };
      T = null; setKey(79, 21); tube('soot', [[X + .3, 2.02, Q - .1], [79.6, 1.6, 21.6], [87, .5, 22.5], [92, .3, 22.5]], .022, 5); fdec(16, X, Q + 1.2, 4.6, 2.4, 0); chalk(27, 79, 26, 0, 1.4, .9, .9); }
    { at(67.4, 0, 27.4, 0); disc('iron', [-2.5, 1.12, 0], [2.4, 1.12, 0], .86, 20); for (const x of [-2.4, -1.2, 0, 1.2, 2.3]) ring('iron', [x, 1.12, 0], .87, .03, 'x', 20); for (let x = -2.3; x < 2.4; x += .6) for (const a of [-.1, .5, 1.2]) box('iron', x, 1.11 + Math.sin(a) * .865, -Math.cos(a) * .865, .03, .03, .03, true); for (const x of [-1.8, 0, 1.7]) box('brick', x, 0, 0, .4, .42, 1.5); disc('iron', [2.4, .95, 0], [2.5, .95, 0], .3, 14); box('soot', 2.51, .82, 0, .02, .26, .3); cyl('iron', [-1.4, 1.95, 0], [-1.4, 5.2, 0], .2, .2, 12); cyl('iron', [.6, 1.95, 0], [.6, 2.5, 0], .1, .1, 8); tube('iron', [[.6, 2.45, 0], [.6, 2.75, .1], [.6, 2.8, .9], [.6, 2.8, 1.4]], .07, 7); disc('brass', [2.5, 1.55, .0], [2.54, 1.55, 0], .11, 14); disc('enamel', [2.54, 1.55, 0], [2.545, 1.55, 0], .095, 14); shade(-2.6, -.9, 2.6, .9); col(-2.6, -.85, 2.6, .95, 2.0); }
    { at(65, 0, 16.8, 0); box('wood', 0, .82, 0, .75, .06, 2.4); for (const s of [-1.1, 1.1]) for (const e of [-.3, .3]) box('wood', e, 0, s, .08, .82, .08); shade(-.4, -1.2, .4, 1.2); col(-.4, -1.2, .4, 1.2, .88); box('iron', .05, .88, -.5, .2, .12, .3); cyl('iron', [0, .92, .3], [.25, .92, .5], .02, .02, 5); tube('iron', [[-.1, .9, .7], [.2, .9, .9]], [.03, .015], 5); at(65.1, .88, 17.6, 1); P.lampu(); at(79.3, 0, 15.3, 0); P.barrel(); at(78.6, 0, 15.2, 1); P.barrel(); at(79.4, 0, 16.2, 1.5); P.barrel(1); at(71.6, 0, 15.2, 0); P.crate(.8); at(72.4, 0, 15.1, .2); P.crate(.6); for (const z0 of [16.5, 21.6, 26]) { at(72, 0, z0, PI / 2); for (const s of [-1, 1]) tube('iron', [[0, 3.6, s * 7.6], [0, 4.35, s * 5], [0, 4.55, 0]], .06, 5); }
      hang(3, 72, 27, PI / 2, 2.7, 1.2); chalk(20, 66, 25.4, PI, 1.6, 1.2); fdec(17, 77.8, 24.4, 3.2, 1.2, .5); fdec(18, 74, 24.4, 1.8, 1.8, 0); at(78.8, 0, 27.4, .4); pile(8, .5, .2, .06, .2); }
    /* ===== STASIUN LORI ===== */
    { hang(7, 86.2, 22.5, 0, 2.62, 1.2); sign(5, 95.4, 26, .5, 1.9, 1); chalk(20, 90, 18, -1.5, 1.6, 1.6); at(95.6, 0, 22.5, 0); /* palang rantai + ganjal */ for (const s of [-1, 1]) { log([.5, -.05, s * 1.35], [.5, 1.05, s * 1.35], .09, .08, .01); } tube('iron', [[.5, .95, -1.35], [.5, .72, -.5], [.5, .68, 0], [.5, .74, .6], [.5, .95, 1.35]], .022, 5); at(86.4, 0, 18.4, .3); P.crate(.85); at(87.4, 0, 18.1, .1); P.crate(.65); at(86.6, .86, 18.4, .8); P.crate(.5); at(95.2, 0, 18.6, 0); P.barrel(); at(94.4, 0, 18.1, 0); P.barrel(); at(94.4, 0, 27.3, .1); P.crib(5, 0); { const p = loc(0, 0, 0); addBox(p[0] - .6, p[2] - .6, p[0] + .6, p[2] + .6, 1.1); } for (const z0 of [18.6, 26.4]) { at(91, 0, z0, 0); log([-5.2, 3.3, 0], [5.6, 3.34, 0], .16, .15, .05); for (const x of [-3.4, .9, 4.6]) log([x, -.05, 0], [x, 3.3, 0], .13, .12, .03); } at(88.6, 0, 26.3, .2); P.pick(); fdec(19, 90, 24.4, 2.4, 2.4, 1.5); }
    /* ===== LORONG TIMUR + GUDANG PELEDAK ===== */
    chalk(18, 89.6, 38.4, 0, 1.4, 1.6, .8); chalk(16, 78, 43.8, 1.5, 1.4, 1.5, .75); chalk(21, 84, 45.6, -1.5, 1.4, 1.2); at(91.2, 0, 37.4, 0); P.boots(); sign(4, 86, 48.6, 0, 1.65, .95); sign(6, 86.6, 49.4, PI, 1.65, .85); at(91.4, 0, 30, 0); P.roots(8, 2.3, 1.2);
    { for (const [z0, l] of [[53.2, 2.6], [57.8, 2.6]]) { at(93.65, 0, z0, 0); for (const y of [.25, .95, 1.65]) box('wood', 0, y, 0, .55, .04, l); for (const s of [-l / 2, l / 2]) for (const e of [-.24, .24]) box('wood', e, 0, s, .06, 2.05, .06); shade(-.28, -l / 2, .28, l / 2); col(-.3, -l / 2, .3, l / 2, 2.1); for (let i = 0; i < 4; i++) { const o = T, p = loc(-.02, [.29, .99, 1.69][i % 3], -l / 2 + .4 + i * .55); if (i === 2) continue; T = M4.trs(p[0], p[1], p[2], rr(-.2, .2)); box('wood', 0, 0, 0, .4, .26, .42); box('wood', -.21, .03, 0, .012, .2, .3); T = o; } } for (const [x, z, s, o] of [[83, 52, .8, 1], [84, 51.8, .7], [83.1, 53, .6, 1], [90.8, 51.7, .75, 1], [91.6, 59.3, .7], [85, 59.4, .75, 1]]) { at(x, 0, z, rr(-.1, .1)); P.crate(s, o); } sign(4, 88, 53, -1.57, 2.05, 1.1); chalk(22, 91, 58, 1.57, 1.5, 1.8, .9); fdec(19, 87.4, 56, 2.2, 2.2, .6); chalk(20, 84, 54.6, PI, 1.5, 1.3, .65); T = null; }
    /* ===== GALERI ===== */
    for (const p of PIL) { const n = 6; for (let i = 0; i < n; i++) { const a = i / n * TAU + p.x, d = p.r + rr(.0, .3); at(p.x + Math.cos(a) * d, 0, p.z + Math.sin(a) * d, 0); pile(3, .3, .12, .08, .26); } }
    for (const [x, z, a] of [[53.6, 54.6, .1], [46.0, 71.2, .2], [63.8, 71.2, -.2], [36.6, 57.0, .1]]) { at(x, 0, z, a); const n = Math.round((hAt(x, z) - .25) / .21); P.crib(n, 0); addBox(x - .62, z - .62, x + .62, z + .62, 3); fdec(16, x, z, 2.2, 2.2, 0); }
    for (const [x, z, y] of [[45.4, 55.2, 0], [53.8, 62.6, 0], [45.6, 63.2, 0], [57.6, 63.6, 0], [50.2, 69.8, 0], [36, 62, PI / 2], [64.4, 62.8, PI / 2]]) if (Dc(x, z) > .5) { at(x, 0, z, y); const h = hAt(x, z); for (const s of [-.9, .9]) if (Dc(x, z + s) > .3) { /* tiang tunggal di pinggir jalur */ } box('wood', 0, h - .14, 0, 1.6, .1, .26); }
    { at(37, 0, 70.4, 0); mound('rock', 0, 0, 0, 1.9, 1.0, 1.7, 5); pile(26, 1.8, .8, .07, .24); addBox(36, 69.5, 38, 71.3, 1); at(60.6, 0, 55.6, .5); mound('rock', 0, 0, 0, 1.5, .75, 1.2, 9); pile(18, 1.4, .6, .07, .22); addBox(59.8, 55, 61.4, 56.2, .7); at(48.8, 0, 62.3, 0); at(55.8, 0, 72.2, .15); T = M4.mul(T, new Float32Array([1, 0, 0, 0, 0, -.25, .97, 0, 0, -.97, -.25, 0, 0, .55, 0, 1])); P.cart(1); T = null; addBox(54.8, 71.6, 56.8, 72.8, 1); fdec(16, 55.8, 72.1, 3, 2, 0); at(54.4, 0, 70.9, 1); pile(14, .9, .2, .06, .2); at(41, 0, 71.8, 0); P.crate(.7); at(42, 0, 71.9, .3); P.barrel(); at(44.3, 0, 71.6, .2); P.boots(); at(43.8, 0, 71, .9); P.bones(8, .5); at(43.4, 0, 71.6, 2); P.skull(); at(52, 0, 60, 0); P.bones(5, .6); at(47.4, 0, 61, 0); P.shovel(); fdec(17, 50, 63.2, 4.4, 1.5, .05); fdec(17, 57, 63.4, 4, 1.3, .1); fdec(19, 45, 61.8, 2.6, 2.6, 1.5); fdec(19, 52, 64.4, 2.6, 2.6, -1.5); chalk(18, 36.6, 66, PI, 1.6, 2.2, 1.1); chalk(16, 47.2, 71, 1.57, 1.8, 1.9, .95); chalk(19, 53, 71, 1.57, 1.7, 1.7, .85); chalk(26, 50, 54.6, -1.57, 1.5, 1.6, 1.3); chalk(27, 64, 66, 0, 1.4, 1, 1); { const q = [41, 59.2]; for (const [c, a, s] of [[18, 1.2, 1.4], [17, -1.6, 1.3], [22, .1, 1.5]]) { const X = q[0] + Math.cos(a) * 3.2, Y = q[1] + Math.sin(a) * 3.2; chalk(c, X, Y, a + PI, 1.5, s); } chalk(25, 49.6, 61.6, -1.57, 1.6, 1.4, 1.4); chalk(24, 54, 63.8, 1.57, 1.5, 1.4, .8); } at(60, 0, 62, 0); P.roots(0, 4, 1); }
    chalk(20, 43, 46, 0, 1.4, 1.4); chalk(17, 59, 45, PI, 1.4, 1.4, .7); chalk(18, 59, 50.6, 0, 1.4, 1.4, .7); at(41.6, 0, 50.6, 0); pile(10, .5, .25, .07, .2);
    /* ===== SUMUR AIR ===== */
    { at(17.4, 0, 64.4, 0); for (let r = 0; r < 4; r++) for (let i = 0; i < 17; i++) { const a = (i + (r & 1) * .5) / 17 * TAU, o = T, p = loc(Math.cos(a) * 1.05, r * .19, Math.sin(a) * 1.05); T = M4.trs(p[0], p[1], p[2], a); box('brick', 0, 0, 0, .26, .185, .40); T = o; } disc('water', [0, .1, 0], [0, .34, 0], .95, 20); for (const s of [-1, 1]) log([0, 0, s * 1.12], [0, 1.72, s * 1.12], .085, .08, .02); log([0, 1.6, -1.25], [0, 1.6, 1.25], .1, .1, .0); tube('iron', [[0, 1.6, 1.25], [0, 1.6, 1.45], [.3, 1.5, 1.45], [.3, 1.5, 1.7]], .02, 5); for (let i = 0; i < 5; i++) ring('cloth', [0, 1.6, -.2 + i * .06], .12, .022, 'z', 10); tube('cloth', [[.12, 1.6, 0], [.12, .95, 0]], .016, 4); tube('wood', [[.12, .6, 0], [.12, .9, 0]], [.12, .15], 10, true); shade(-1.2, -1.2, 1.2, 1.2); col(-1.2, -1.24, 1.2, 1.24, 1.2); T = null; for (const [x, z, r] of [[20.6, 67.2, 1.5], [14.8, 61.6, 1.1], [15.2, 67.8, .9]]) { setKey(x, z); disc('water', [x, -.06, z], [x, -.005, z], r, 18); } chalk(22, 21, 62.4, 0, 1.6, 1.6, .8); chalk(18, 14, 66.6, PI, 1.6, 1.7, .85); chalk(20, 14.6, 61, -2.4, 1.6, 1.2); for (const [x, z, a] of [[20.8, 65, 0], [16, 67.6, 1.6], [14, 63, 3.1]]) chalk(28, x, z, a, 1.7, 1.8, 2.2); at(22.2, 0, 60.4, 0); P.barrel(); at(20.4, 0, 60.4, .2); P.bones(4, .4); at(17, 0, 60.8, 0); P.roots(10, 3.2, 1.8); at(21, 0, 66.6, 0); P.roots(6, 3.1, 1.2); }
    chalk(20, 13, 51, 0, 1.4, 1.3, .65); chalk(26, 28, 66, -1.6, 1.4, 1.3, 1); at(26.6, 0, 65.3, 0); pile(10, .5, .25, .07, .22); chalk(18, 32, 66, 1.6, 1.4, 1.5, .75); chalk(23, 34, 65.4, -1.6, 1.3, 1.4, .7);
    /* ===== LORONG PELEDAK, SARANG ===== */
    chalk(17, 78, 57.8, -1.5, 1.4, 1.5); chalk(18, 71, 59.2, 1.5, 1.4, 1.6, .8); fdec(17, 77, 58, 3, 1, .1); at(71, 0, 58.4, 0); P.bones(5, .5); chalk(16, 67, 69.9, 1.5, 1.2, 1.5); chalk(20, 89, 61, 0, 1.3, 1.3); fdec(17, 71, 70.7, 3.4, 1.1, .1);
    { const X = 84, Q = 72.2; T = null; setKey(X, Q); mound('cloth', X, 0, Q, 2.6, .28, 2.2, 3); mound('straw', X + .3, .06, Q - .1, 1.9, .26, 1.6, 7); for (const [x, z, r, h, m] of [[80.2, 74.8, 1.5, .5, 'cloth'], [88.4, 74.6, 1.4, .55, 'straw'], [86.6, 67.4, 1.2, .4, 'cloth'], [79.4, 69.2, 1, .3, 'straw']]) { setKey(x, z); mound(m, x, 0, z, r, h, r * .9, x); fdec(16, x, z, r * 3, r * 3, 0); }
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, d = i ? .42 : 0; at(X + .2 + Math.cos(a) * d, .22, Q + Math.sin(a) * d, a); const e = i === 2 || i === 4; if (!e) tube('bone', [[-.12, .1, 0], [-.07, .1, 0], [.0, .1, 0], [.08, .1, 0], [.13, .1, 0]], [.02, .07, .085, .06, .015], 8, true); else { tube('bone', [[-.12, .08, 0], [-.07, .08, 0], [.0, .08, 0]], [.02, .07, .08], 8); rock(.12, .05, .06, .04); } }
      for (let i = 0; i < 15; i++) { const a = i * 2.4, d = 1.7 + (i % 4) * .62, x = X + Math.cos(a) * d, z = Q + Math.sin(a) * d * .82; if (Dc(x, z) < .4) continue; at(x, .03, z, a * 1.7); i % 3 === 2 ? P.skull(1) : P.helmet(); if (i % 5 === 1) { at(x + .4, 0, z + .2, a); P.boots(); } } for (const [x, z, n, r] of [[82, 70, 14, .9], [86.4, 73.2, 14, .9], [80.6, 73.6, 10, .8], [88, 69.6, 10, .8], [84.4, 75.4, 12, 1]]) { at(x, 0, z, 0); P.bones(n, r); } for (const [x, z, a, s] of [[81.6, 74.2, .4, 1], [87.2, 71.2, 2.2, 1.05], [82.6, 68.4, 3.4, .95]]) { at(x, .02, z, a); P.ribs(7, s); } fdec(17, 81.6, 71.6, 4, 1.6, .1); fdec(17, 86.4, 70, 3, 1.4, 1.2); fdec(19, 79, 71.4, 2.4, 2.4, -1.6); at(X, 0, Q, 0); P.roots(18, 3.25, 4); chalk(23, 90, 72, 0, 1.4, 1.5, .8); for (const [x, z] of [[76.2, 74.6], [90, 67.4], [84, 77.2]]) { at(x, 0, z, 0); mound('rock', 0, 0, 0, 1.2, .7, 1, x); pile(14, 1.1, .5, .1, .34); } }
    /* ===== CELAH ===== */
    for (const [x, z] of [[27, 31.4], [29.4, 38], [25, 57.4], [29.6, 50.6], [31.6, 45.6]]) { const w = wall(x, z, rr(0, 6)); at(w.x + Math.cos(w.yaw) * .1, 0, w.z + Math.sin(w.yaw) * .1, 0); pile(7, .3, .12, .06, .17); } at(28.2, 0, 35, 0); P.bones(4, .25); chalk(17, 28.4, 34.6, 0, .6, .9, .45); chalk(18, 28, 53, 0, .6, .9, .45);

    placeData();
    /* debu dan serpih batu bara menumpuk di kaki dinding: sambungan lantai-dinding jadi mulus */
    { const IT = [...data.carbide, ...data.flares, ...data.notes], c = slow ? 1 : .7, D = (x, z) => smp(DV, x, z), rows = [[-.35, .50], [-.02, .31], [.32, .10], [.70, -.07]], gr = (x, z) => { const a = D(x + .2, z) - D(x - .2, z), b = D(x, z + .2) - D(x, z - .2), l = Math.hypot(a, b) || 1; return [a / l, b / l]; };
      const col1 = (q, p) => { const n = gr(p[0], p[1]), low = hAt(p[0] + n[0] * .4, p[1] + n[1] * .4) < 1.7 ? .3 : 1; let k = low * (.55 + .9 * n3(p[0] * .8, 4, p[1] * .8)); for (const h of data.holes) k *= smooth(.55, 1.1, hyp(h.x - p[0], h.z - p[1])); for (const t of IT) k *= .15 + .85 * smooth(.6, 1.2, hyp(t.x - p[0], t.z - p[1])); const o = q.n; for (const [d, y] of rows) { const x = p[0] + n[0] * d * low, z = p[1] + n[1] * d * low, Y = y > 0 ? y * k - .02 : y; q.vert(x, Y + (n3(x * 3, 1, z * 3) - .5) * .06, z, n[0] * .55, .83, n[1] * .55, 1, 0, 0, x / 2.5, -z / 2.5); } return o; };
      T = null; for (let z = 9; z < 82; z += c) for (let x = 5; x < 99.4; x += c) { const v = [D(x, z), D(x + c, z), D(x + c, z + c), D(x, z + c)], P4 = [[x, z], [x + c, z], [x + c, z + c], [x, z + c]], e = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (v[i] > 0 !== v[j] > 0) { const t = v[i] / (v[i] - v[j]); e.push([lerp(P4[i][0], P4[j][0], t), lerp(P4[i][1], P4[j][1], t)]); } } if (e.length !== 2) continue;
        let [A, B] = e; const n = gr((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); if ((B[0] - A[0]) * n[1] - (B[1] - A[1]) * n[0] < 0) [A, B] = [B, A]; setKey((A[0] + B[0]) / 2 + n[0] * .5, (A[1] + B[1]) / 2 + n[1] * .5); const q = g('floor'), a = col1(q, A), b = col1(q, B); for (let i = 0; i < rows.length - 1; i++) q.i.push(a + i, a + i + 1, b + i + 1, a + i, b + i + 1, b + i); } }
    /* bibir lubang Troodon: batu runcing, cakaran, serpih tulang, gelap di dalam */
    for (const h of data.holes) { const c = Math.cos(h.yaw), s = Math.sin(h.yaw); at(h.x, 0, h.z, h.yaw); setKey(h.fx, h.fz); for (let i = 0; i < 9; i++) { const a = lerp(-.25, PI + .25, i / 8); rock(rr(-.16, -.04), .40 + Math.sin(a) * .60, Math.cos(a) * .62, rr(.17, .26), .75); } for (let i = 0; i < 4; i++) rock(rr(.2, .6), .02, rr(-.7, .7), rr(.04, .09)); for (const [d, w] of [[-.25, 1.15], [-.5, 1.4], [-.75, 1.5], [-1, 1.6]]) { /* lapisan gelap: isi liang ditelan hitam, mata tetap menyala karena digambar sesudahnya */ const q = g('dec'), uv = duv(16), o = q.n, m = [0, -1, 0], k = av(0, 0, -1); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = ap([d, .36 + b * w * .5, -a * w * .5]); q.vert(p[0], p[1], p[2], ...m, ...k, uv[0] + (a + 1) / 2 * uv[2], uv[1] + (b + 1) / 2 * uv[3]); } q.i.push(o, o + 1, o + 2, o, o + 2, o + 3); } if (rnd() > .5) { at(h.fx, 0, h.fz, 0); P.bones(2, .25); } T = null; wdec(18, h.x - s * .75, .75, h.z + c * .75, h.yaw, .7, .7, 0, 1.3); if (rnd() > .4) fdec(19, h.x + c * 1.1, h.z + s * 1.1, 1.2, 1.2, h.yaw - PI / 2); }
    /* pipa tegak di titik ketukan, ujung kabel menjuntai di titik gigit */
    for (const p of data.pipes) { const c = Math.cos(p.yaw), s = Math.sin(p.yaw); T = null; setKey(p.x + c * .5, p.z + s * .5); const X = p.x + c * .02, Q = p.z + s * .02; cyl('iron', [X, -.05, Q], [X, hAt(p.x + c * .5, p.z + s * .5) + .1, Q], .06, .06, 9); for (const y of [.6, 1.9]) cyl('iron', [X, y, Q], [X, y + .06, Q], .095, .095, 9); sph('iron', X, 1.25, Q, .10, 1, 8); ring('iron', [X + c * .16, 1.25, Q + s * .16], .1, .014, Math.abs(c) > .7 ? 'x' : 'z', 10); }
    data.cables.forEach(l => l.forEach(p => { const c = Math.cos(p.yaw), s = Math.sin(p.yaw); T = null; setKey(p.x + c * .5, p.z + s * .5); const q = (t, y, d) => [p.x - s * t + c * d, y, p.z + c * t + s * d]; for (const o of [0, .035]) tube('soot', [q(-.9, 2.0, .05), q(-.55, 1.25, .1 + o), q(-.2, .8, .14 + o), q(.1, .74, .15 + o), q(.4, .95, .12 + o), q(.8, 1.95, .05)], .017, 5); box('wood', ...q(-.9, 1.92, .04), .1, .14, .1); box('wood', ...q(.8, 1.88, .04), .1, .14, .1); }));
    T = null;
  }
  function placeHoles() {
    /* lubang Troodon */
    for (const [x, z, a] of [[14, 45, .9], [21, 41.4, 1.6], [30, 41.6, -1.5], [39.6, 42.4, 1.5], [22, 27.2, -1.6], [35.6, 24, 2.6], [48, 26, 1.2], [42.2, 32, 0], [61, 21.4, -1.4], [58, 30, 3.1], [62, 41.4, 1.6], [66.8, 41.6, -1], [80, 44.6, -1.5], [91.4, 32, 0], [88, 26, 2], [36.8, 60, 3.1], [63.6, 64.6, 0], [50, 54.6, -1.6], [57.2, 71.4, 1.4], [15, 66, 2.2], [27, 66, 1.6], [76, 58.4, 1.5], [78, 67.6, -2.2], [89.6, 71, .1]]) { const w = wall(x, z, a); data.holes.push({ x: w.x, z: w.z, yaw: w.yaw, fx: w.x + Math.cos(w.yaw) * .7, fz: w.z + Math.sin(w.yaw) * .7, ix: w.x - Math.cos(w.yaw) * .8, iz: w.z - Math.sin(w.yaw) * .8, room: ZN[zAt(x, z)][0] }); }
  }
  function placeData() {
    const sp = (k, x, z, y) => data[k].push({ x, y: y || .02, z, room: ZN[zAt(x, z)][0] });
    /* sarang, induk, lori */
    data.nest = { x: 84, z: 71.6 }; data.induk = { x: 50, z: 63, from: { x: 36.6, z: 63 }, to: { x: 63.4, z: 63 } };
    data.cart = { x: 93.2, z: 22.5, yaw: 0, sx: 93.2, sz: 23.9 }; addBox(92.2, 21.9, 94.2, 23.1, 1.1);
    for (const [x, z] of [[16.2, 30.6], [24.6, 41.8], [34.4, 27], [57.6, 31.4], [79, 28], [96, 26.6], [83, 59], [37, 72], [64.2, 57], [13.4, 60.6], [78, 75]]) sp('carbide', x, z);
    for (const [x, z] of [[17.2, 46], [50, 27], [30.6, 65.4], [90.6, 37.6], [93, 55], [88.6, 74.6]]) sp('flares', x, z);
    for (const [x, z] of [[14.8, 44.4], [8.4, 30.4], [50, 24.6], [44.4, 70.6], [66, 16], [21.4, 67], [80.4, 67.4]]) sp('notes', x, z);
    for (const [x, z, a] of [[18.6, 38.6, -.9], [30.4, 41.8, 1.5], [48, 27, .4], [63.4, 21.6, 1.5], [70.4, 36.4, 0], [83, 45.2, 1.6], [36.4, 56, 2.8], [78.6, 57.8, -1.5], [13.2, 52, 3]]) { const w = wall(x, z, a, .12); data.pipes.push({ x: w.x, y: 1.25, z: w.z, yaw: w.yaw }); }
    const cb = [[[17.6, 45.6, .8], [28, 41.2, 1.5], [20.6, 27.6, 1.6]], [[36, 26.4, 1.8], [54, 20.8, -1.5], [42.4, 37, 3.1]], [[42.8, 51, 0], [64.6, 61.6, 0], [26, 65.8, -1.6]], [[79, 26, 0], [60, 41.4, -1.6], [72, 31.6, 3.1], [82, 45, -1.6]]];
    cb.forEach((l, i) => l.forEach(([x, z, a]) => { const w = wall(x, z, a, .12); data.cables[i].push({ x: w.x, y: .75, z: w.z, yaw: w.yaw }); }));
    data.patrol = [[16, 42], [13, 33], [13, 28], [22, 41.4], [31, 41.8], [40, 42.4], [49, 41.6], [62, 41.4], [23, 27], [31, 24], [40, 22.6], [47, 24], [42, 33], [57, 20.4], [58.4, 28], [57, 36], [67, 24], [76, 26], [71.8, 33], [91, 25], [91.6, 35], [76, 43.6], [86, 46], [88, 55], [74, 58.8], [44.4, 62.8], [54, 62.8], [36.6, 63], [50, 71], [62.6, 63.4], [43, 48], [59.4, 47], [17, 63], [13, 53], [29, 66.4], [70, 70.6], [80, 70], [88, 73], [27.6, 33.4], [30, 50]].map(([x, z]) => { const q = collide(x, z, .5); return { x: q[0], z: q[1], room: ZN[zAt(x, z)][0] }; });
  }
  function itemMeshes() {
    const pm = (f) => { const t = {}; sink = (m) => t[m] || (t[m] = new Geo()); T = null; f(); sink = null; return R.mesh(Object.keys(t).map(k => [t[k].bake((a, b, c, d, e, f2, q) => q.fill(1)), k])); };
    meshes.carbide = pm(() => { cyl('iron', [0, 0, 0], [0, .19, 0], .078, .078, 14); cyl('iron', [0, .19, 0], [0, .215, 0], .078, .05, 14); cyl('brass', [0, .215, 0], [0, .24, 0], .042, .042, 10); for (const y of [.012, .1, .182]) ring('iron', [0, y, 0], .079, .005, 'y', 14); cyl('paper', [0, .035, 0], [0, .092, 0], .0795, .0795, 14, false); tube('iron', [[0, .19, -.07], [0, .30, -.05], [0, .32, 0], [0, .30, .05], [0, .19, .07]], .004, 4); });
    meshes.flare = pm(() => { cyl('leather', [-.14, .022, 0], [.10, .022, 0], .021, .021, 9); cyl('brass', [.10, .022, 0], [.145, .022, 0], .0225, .0225, 9); cyl('paper', [-.06, .022, 0], [.02, .022, 0], .0218, .0218, 9, false); tube('cloth', [[-.14, .022, 0], [-.18, .02, .015], [-.21, .008, .04]], .005, 4); });
    meshes.note = pm(() => { const t = new Geo(); t.quad([-.1, .006, .14], [.2, 0, 0], [0, 0, -.28], 2, 3, .2, .28); for (let i = 0; i < t.v.length; i += 15) t.v[i + 1] += .012 * Math.sin(t.v[i] * 20 + t.v[i + 2] * 9) ** 2; commit('paper', t); });
    meshes.lamp = pm(() => { T = new Float32Array([0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1, 0, .02, .045, 0, 1]); P.lampu(); });
    meshes.helmet = pm(() => P.helmet());
    meshes.cart = pm(() => { P.cart(0); box('wood', -.1, .385, 0, 1.3, .03, .5); box('wood', .55, .78, 0, .16, .035, .86); });
    data.cart.dyn = { mesh: meshes.cart, m: M4.trs(data.cart.x, 0, data.cart.z, 0), mul: mulAt(data.cart.x, data.cart.z), c: [data.cart.x, .6, data.cart.z], r: 1.5 }; R.dyn.push(data.cart.dyn);
  }

  /* ============================ LORONG MIRING =============================== */
  const RL = 170, RS = .5, RT = []; data.incline = { len: RL, w: 3.8, h: 2.85, bulbs: [] };
  (() => { let x = 93.2, y = 0, z = 22.5; for (let s = 0; s <= RL + 30; s += RS) { const yaw = .2 * Math.sin((s - 25) / 78 * TAU) * smooth(22, 45, s) * smooth(RL - 8, RL - 34, s), pit = .25 * smooth(9, 20, s) * smooth(RL - 1, RL - 14, s); RT.push([x, y, z, yaw, pit]); const c = Math.cos(pit) * RS; x += Math.cos(yaw) * c; z += Math.sin(yaw) * c; y += Math.sin(pit) * RS; } for (let s = 14; s < RL - 14; s += 13) data.incline.bulbs.push({ s }); })();
  function rail(s) { const t = clamp(s / RS, 0, RT.length - 1.001), i = t | 0, f = t - i, a = RT[i], b = RT[i + 1], yaw = lerp(a[3], b[3], f), pitch = lerp(a[4], b[4], f); return { p: [lerp(a[0], b[0], f), lerp(a[1], b[1], f) + .12, lerp(a[2], b[2], f)], d: dirOf(yaw, pitch), yaw, pitch, w: 1.9, h: 2.85 }; }
  /* titik pada kerangka lorong: u ke kanan, v ke atas (tegak lurus rel) */
  function rp(s, u, v) { const q = rail(s), sy = Math.sin(q.yaw), cy0 = Math.cos(q.yaw), sp = Math.sin(q.pitch), cp = Math.cos(q.pitch); return [q.p[0] - sy * u - cy0 * sp * v, q.p[1] - .12 + cp * v, q.p[2] + cy0 * u - sy * sp * v]; }
  const S0 = 6.4;
  /* matriks penuh pada rel: x maju, y tegak lurus rel, z kanan */
  function atRail(s, u, v, tw) { const q = rail(s), p = rp(s, u || 0, v || 0), sy = Math.sin(q.yaw), c = Math.cos(q.yaw), sp = Math.sin(q.pitch); T = new Float32Array([...q.d, 0, -c * sp, Math.cos(q.pitch), -sy * sp, 0, -sy, 0, c, 0, ...p, 1]); if (tw) T = M4.mul(T, M4.trs(0, 0, 0, tw)); }
  function buildIncline() {
    const B = data.incline.bulbs, bs = (s) => { let b = 0, m = 1e9; B.forEach((q, i) => { const d = Math.abs(q.s - s); if (d < m) { m = d; b = i; } }); return b; }, on = (s, u, v, tw) => { atRail(s, u, v, tw); key = 'I' + bs(s); };
    B.forEach((b, i) => { b.p = rp(b.s, 0, 2.18); b.v = 1; b.r = 6.8; }); const step = slow ? 1.2 : .72, K = slow ? 12 : 18, NRM = (a, b, c) => norm3([(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])]);
    const BR = RL - 9; /* pasangan bata di mulut lorong */
    const prof = (s, k) => { const t = k / K, a = PI * t, bk0 = smooth(BR - .5, BR + .5, s), n = ((n3(s * .9, k * .55, 4) - .42) * .62 + (1 - Math.abs(n3(s * 1.7, k * 1.1, 9) * 2 - 1) - .6) * .26) * (1 - bk0), w = 2.02 + n + (s < S0 + 2 ? .1 : 0), h = 2.85 + n * .7; const c = Math.cos(a), q = Math.sin(a); return rp(s, -Math.sign(c) * Math.pow(Math.abs(c), .5) * w, Math.pow(q, .62) * h); };
    for (let ci = 0; ci < B.length; ci++) {
      const s0 = ci ? (B[ci - 1].s + B[ci].s) / 2 : S0, s1 = ci < B.length - 1 ? (B[ci].s + B[ci + 1].s) / 2 : RL, cut = s1 > BR ? [[s0, BR, 'rock'], [BR, s1, 'brick']] : [[s0, s1, 'rock']]; T = null;
      for (const [a0, a1, mt] of cut) { const q = gk('I' + ci, mt), a = [], n = Math.max(2, Math.round((a1 - a0) / step)); for (let j = 0; j <= n; j++) { const s = lerp(a0, a1, j / n), row = []; for (let k = 0; k <= K; k++) { const p = prof(s, k), u = prof(s + .35, k), n1 = k > K - .5 ? NRM(p, prof(s, k - .6), u) : k < .5 ? NRM(p, u, prof(s, k + .6)) : NRM(p, u, prof(s, k + .5)), e = rail(s).d; row.push(q.vert(p[0], p[1], p[2], n1[0], n1[1], n1[2], e[0], e[1], e[2], s / 2.5, k / K * 7.4 / 2.5)); } a.push(row); if (j) for (let k = 0; k < K; k++) { const A = a[j - 1][k], C = a[j][k], D = a[j][k + 1], E = a[j - 1][k + 1]; q.i.push(A, C, D, A, D, E); } } }
      if (!ci) { /* kerah batu di mulut lorong miring */ const q = gk('I0', 'rock'), e = rail(S0).d, o = q.n; for (let k = 0; k <= K; k++) { const p = prof(S0, k), a = PI * k / K, u = -Math.cos(a), h = Math.sin(a); for (const f of [0, 1]) { const w = f ? rp(S0 - .25, 0, 0) : null, P = f ? [p[0] - .25, p[1] + h * 2.2 + .1, p[2] + u * .8] : p; q.vert(P[0], P[1], P[2], -e[0] * .3, -h * .95, -u * .95, 0, 0, 1, P[2] / 2.5, P[1] / 2.5); } if (k) { const b = o + k * 2; q.i.push(b - 2, b, b + 1, b - 2, b + 1, b - 1, b - 2, b + 1, b, b - 2, b - 1, b + 1); } } }
      const flo = gk('I' + ci, 'floor'), fr = [], n = Math.max(2, Math.round((s1 - s0) / step)); for (let j = 0; j <= n; j++) { const s = lerp(s0, s1, j / n), row = [], q = rail(s); for (let k = 0; k <= 6; k++) { const u = (k / 6 - .5) * 4.6, p = rp(s, u, (n3(s * 1.3, k, 2) - .5) * .12 - .02); row.push(flo.vert(p[0], p[1], p[2], -Math.cos(q.yaw) * Math.sin(q.pitch), Math.cos(q.pitch), -Math.sin(q.yaw) * Math.sin(q.pitch), q.d[0], q.d[1], q.d[2], s / 2.5, -u / 2.5)); } fr.push(row); if (j) for (let k = 0; k < 6; k++) flo.i.push(fr[j - 1][k], fr[j][k + 1], fr[j][k], fr[j - 1][k], fr[j - 1][k + 1], fr[j][k + 1]); }
    }
    for (let s = 4.8; s < RL + 14; s += 1.3) { if (s > RL) { T = M4.id(); atRail(s); key = 'S'; } else on(s); for (const e of [-1, 1]) { box('iron', 0, .06, e * .36, 1.34, .055, .05); box('iron', 0, .035, e * .36, 1.34, .025, .11, true); } for (const o of [-.33, .33]) box('wood', o + rr(-.05, .05), -.05, rr(-.05, .05), rr(.15, .2), .09, rr(1.05, 1.25), true); if (s < RL && (s * 10 | 0) % 7 < 2) { cyl('wood', [0, .1, -.12], [0, .1, .12], .05, .05, 7); } }
    /* penyangga rapat: irama yang lewat saat lori melaju */
    let f = 0; for (let s = S0 + .1; s < BR; s += rr(2.3, 2.9), f++) { const br = rnd() < .16 ? (rnd() < .5 ? -1 : 1) : 0; on(s, 0, 0); for (const e of [-1, 1]) { if (br === e) { log([0, -.05, e * 1.92], [.1, 1.2, e * 1.86], .12, .1, .02); log([.5, .05, e * 1.7], [-.3, 1.5, e * 1.5], .1, .09, .03); } else log([rr(-.05, .05), -.1, e * 1.80], [0, 2.32, e * 1.42], rr(.105, .13), .1, .03); } tube('wood', [[.02, 2.42, -1.72], [0, 2.42 - (br ? .16 : .02), -.6], [0, 2.42 - (br ? .2 : .03), .6], [-.02, 2.42, 1.72]], [.125, .115, .12, .11], 7, true); if (rnd() > .5) for (let i = 0; i < 2; i++) box('wood', rr(-.3, .8), 2.54, rr(-1.2, 1.2), rr(.7, 1.3), .035, rr(.12, .22)); if (f % 3 === 1) { const e = rnd() < .5 ? -1 : 1; on(s + 1.2, e * 1.45, 0); pile(7, .4, .25, .07, .2); } }
    /* tali derek, kabel, pipa */
    for (let s = 1; s < RL + 2; s += 6.5) { key = 'I' + bs(s + 3); T = null; const L = (u, v, sg) => { const p = []; for (let i = 0; i <= 4; i++) p.push(rp(s + i / 4 * 6.5, u, v - Math.sin(i / 4 * PI) * sg)); return p; }; if (s > 4) tube('soot', L(0, .15, .03), .02, 5); if (s > 7 && s < BR) { tube('soot', L(1.62, 2.12, .16), .018, 4); tube('iron', L(-1.78, 1.25, 0), .05, 7); } }
    B.forEach((b, i) => { on(b.s, 0, 0); key = 'I' + i; tube('soot', [[0, 2.28, 0], [0, 2.55, 0]], .01, 4); cyl('enamel', [0, 2.24, 0], [0, 2.33, 0], .19, .035, 12, false); cyl('brass', [0, 2.23, 0], [0, 2.32, 0], .026, .02, 7); });
    T = null;
  }
  function buildSurface() {
    const SX = RL + 9, e = rail(RL), y0 = e.p[1] - .12, F = M4.trs(e.p[0], y0, e.p[2], e.yaw), pw = rail(SX), r = RNG(8), r1 = (a, b) => a + (b - a) * r();
    const d = data.surface = { s: SX, x: pw.p[0], y: y0, z: pw.p[2] + 1.35, yaw: e.yaw, eyes: [], env: { fog: [.27, .30, .315], fogD: .034, amb: [.05, .06, .066], fluor: [0, 0, 0], tint: [1.02, 1, .98] } };
    key = 'S'; T = F; const he = (z) => { z = Math.abs(z); return z < 5 ? 4.3 : z < 9 ? lerp(4.3, 1.8, (z - 5) / 4) : 1.8 * smooth(20, 9, z); }, gh = (x, z) => x >= 0 ? (Math.abs(z) > 5 ? he(z) * smooth(3.4, 0, x) : 0) + (n3(x * .22, 5, z * .22) - .5) * .9 * smooth(3, 12, Math.abs(z) + x * .25) + (n3(x * .8, 2, z * .8) - .5) * .12 : he(z) + (n3(0, 5, z * .22) - .5) * .9 * smooth(3, 12, Math.abs(z)) + (n3(0, 2, z * .8) - .5) * .12 + (1 - Math.exp(x / 9)) * 9 * (.6 + .5 * n3(x * .12, 1, z * .12)) + (n3(x * .5, 2, z * .5) - .5) * .8 * smooth(0, -2.5, x);
    const patch = (x0, x1, z0, z1, nx, nz) => { const q = g('floor'), b = q.n; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = lerp(x0, x1, i / nx), z = lerp(z0, z1, j / nz), h = gh(x, z), E = .4, n = norm3([-(gh(x + (x0 >= 0 ? E : -E), z) - h) / (x0 >= 0 ? E : -E), 1, -(gh(x, z + E) - h) / E]), p = ap([x, h, z]), N0 = av(...n); q.vert(p[0], p[1], p[2], N0[0], N0[1], N0[2], 1, 0, 0, x / 2.5, -z / 2.5); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i; q.i.push(a, a + nx + 2, a + 1, a, a + nx + 1, a + nx + 2); } };
    patch(0, 58, -40, 40, 40, 50); patch(-22, -.01, -40, 40, 12, 50);
    /* mulut lorong bata dengan papan nama */
    { const R0 = 2.02, t = new Geo(), n = 16, pt = (k, w, h) => { const a = PI * k / n, c = Math.cos(a), q = Math.sin(a); return [-Math.sign(c) * Math.pow(Math.abs(c), .5) * w, Math.pow(q, .62) * h]; }; for (let k = 0; k <= n; k++) { const a = pt(k, R0, 2.85), z = k / n * 10 - 5, b = [k < 3 ? -5 : k > n - 3 ? 5 : lerp(-5, 5, (k - 3) / (n - 6)), k < 3 ? k / 3 * 4.5 : k > n - 3 ? (n - k) / 3 * 4.5 : 4.5]; for (const p of [a, b]) t.vert(.02, p[1], p[0], 1, 0, 0, 0, 0, -1, -p[0], p[1]); if (k) { const o = (k - 1) * 2; t.i.push(o, o + 1, o + 3, o, o + 3, o + 2); } } for (let i = 0; i < t.i.length; i += 3) { const A = t.i[i] * 15, B0 = t.i[i + 1] * 15, C = t.i[i + 2] * 15, v = t.v, nx = (v[B0 + 1] - v[A + 1]) * (v[C + 2] - v[A + 2]) - (v[B0 + 2] - v[A + 2]) * (v[C + 1] - v[A + 1]); if (nx < 0) { const q = t.i[i + 1]; t.i[i + 1] = t.i[i + 2]; t.i[i + 2] = q; } } commit('brick', t);
      for (let k = 0; k < 15; k++) { const a = pt((k + .5) / 15 * n, R0 + .16, 3.0), b = pt((k + .9) / 15 * n, R0 + .16, 3.0); box('brick', .06, a[1] - .14, a[0], .16, .3, .3); } box('brick', -.1, 4.42, 0, .5, .16, 10.3); for (const s of [-1, 1]) { box('brick', -.05, -.9, s * 3.55, .2, 1.0, 3.2); for (let i = 0; i < 6; i++) rock(rr(.05, .4), .02, s * rr(2.3, 4.9), rr(.08, .2)); } for (const s of [-1, 1]) for (let i = 0; i < 5; i++) box('brick', -.12, 0, s * (5.4 + i * .8), .4, he(5.4 + i * .8) + .15, .82); T = M4.mul(F, M4.trs(.05, 3.72, 0, 0)); box('wood', 0, -.38, 0, .05, .74, 1.6); const q = g('dec'), uv = duv(0), o = q.n; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = ap([.04, b * .35, -a * .76]), m = av(1, 0, 0), k = av(0, 0, -1); q.vert(p[0], p[1], p[2], ...m, ...k, uv[0] + (a + 1) / 2 * uv[2], uv[1] + (b + 1) / 2 * uv[3]); } q.i.push(o, o + 1, o + 2, o, o + 2, o + 3); T = F; }
    /* ujung rel, rumah derek runtuh, pagar */
    for (const s of [-1, 1]) log([15.2, -.1, s * .5], [15.2, .9, s * .5], .12, .11, .01); log([15.1, .75, -.9], [15.1, .75, .9], .13, .12, .01); T = M4.mul(F, M4.trs(9, gh(9, -6), -6.4, .3)); P.cart(0, 1); T = M4.mul(F, M4.trs(5.6, 0, 3.4, .4)); pile(16, 1.2, .5, .1, .34); T = F;
    for (let i = 0; i < 9; i++) { const x = 6 + i * 3.4, z = 5.2 + r1(-.2, .2); log([x, gh(x, z) - .1, z], [x + r1(-.1, .1), gh(x, z) + 1.05, z + r1(-.1, .1)], .06, .05, .02); if (i && i !== 5) tube('iron', [[x - 3.4, gh(x - 3.4, z) + .85, z], [x - 1.7, gh(x, z) + .72, z], [x, gh(x, z) + .85, z]], .006, 3); }
    const card = (x, y, z, a, w, h, u0, v0, du, dv, tilt) => { const q = g('leaf'), b = q.n, c = Math.cos(a), s = Math.sin(a), t = tilt || 0; for (const [i, j] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { const p = ap([x + c * i * w / 2 - s * t * j, y + j * h * (t ? .8 : 1), z + s * i * w / 2 + c * t * j]); q.vert(p[0], p[1], p[2], 0, 1, 0, c, 0, s, u0 + (i + 1) / 2 * du, v0 + j * dv); } q.i.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    /* kebun karet: baris pohon, sadapan miring, mangkuk getah */
    for (let i = 0; i < 9; i++) for (let j = -7; j < 8; j++) {
      const x = 9 + i * 5.4 + r1(-.5, .5), z = j * 4.6 + 2.3 + r1(-.4, .4); if (Math.abs(z) < 3.6 && x < 19 || i > 6 && Math.abs(j) > 4) continue; if (r() < .06) continue; const y = gh(x, z) - .15, k = r1(.85, 1.2), lx = r1(-.35, .35), lz = r1(-.35, .35), far = x > 26; tube('wood', [[x, y, z], [x + lx * .15, y + .5, z + lz * .15], [x + lx * .5, y + 3, z + lz * .5], [x + lx, y + 6.2, z + lz], [x + lx * 1.3, y + 9, z + lz * 1.4]], [.27 * k, .19 * k, .165 * k, .13 * k, .05 * k], far ? 5 : 8);
      if (!far) { for (let q = 0; q < 3; q++) { const a = r() * TAU, h = y + r1(4.2, 6.5); tube('wood', [[x + lx * .6, h, z + lz * .6], [x + lx * .6 + Math.cos(a) * 1.1, h + 1, z + lz * .6 + Math.sin(a) * 1.1], [x + lx * .6 + Math.cos(a) * 1.9, h + 2.3, z + lz * .6 + Math.sin(a) * 1.9]], [.07, .045, .02], 5); } const a = r() * TAU; for (let q = 0; q < 3; q++) ring('bone', [x + lx * .1, y + 1.0 + q * .1, z + lz * .1], .186 * k, .006, 'y', 10); cyl('enamel', [x + Math.cos(a) * .24 * k, y + .82, z + Math.sin(a) * .24 * k], [x + Math.cos(a) * .24 * k, y + .92, z + Math.sin(a) * .24 * k], .035, .055, 7); }
      for (let q = 0; q < (far ? 6 : 14); q++) { const a = r() * TAU, D = r1(.2, 2.3); card(x + lx + Math.cos(a) * D, y + r1(5.0, 7.6), z + lz + Math.sin(a) * D, r() * 3, r1(1.7, 2.8), r1(1.5, 2.4), 0, .5, .5, .5, r1(-.25, .25)); }
    }
    for (let i = 0; i < (slow ? 160 : 420); i++) { const x = .6 + Math.pow(r(), 1.3) * 36, z = r1(-20, 20); if (Math.abs(z) < 1.1 && x < 16) continue; const h = r1(.25, .75), a = r() * 3; r() < .75 ? card(x, gh(x, z) - .04, z, a, h * 1.6, h, .5, .5, .5, .5) : card(x, gh(x, z) - .04, z, a, h * 2, h, 0, 0, 1, .5); }
    for (const [x, z, h] of [[12, 2.8, .75], [15, -5.4, .8], [19, 1.2, .75], [22, 7.4, .7], [24, -9, .85], [27, -1.8, .75], [31, 5, .8], [34, -6, 2.3], [38, .8, 1.7]]) { const p = ap([x, gh(x, z) + h, z]); d.eyes.push({ x: p[0], y: p[1], z: p[2], big: h > 1.5 }); } T = null;
  }

  /* ============================ BAKE ======================================== */
  function aoAt(x, y, z, nx, ny, nz) { const px = x + nx * .35, pz = z + nz * .35, d = smp(DV, px, pz), h = hAt(px, pz); let k = 1; if (Math.abs(ny) < .6) k *= .45 + .55 * smooth(-.1, .8, y); if (ny > .5) k *= .4 + .6 * smooth(0, .9, d); if (ny < .3) k *= .6 + .4 * smooth(-.1, .7, h - y); return k; }
  function bakeMine(id, q) {
    const [zb] = id.split('|'), bi = +zb.split(',')[1], b = bulbs[bi], o4 = [0, 0, 0, 0];
    q.bake((x, y, z, nx, ny, nz, o) => { o4[0] = o4[1] = o4[2] = o4[3] = 0; const ao = aoAt(x, y, z, nx, ny, nz); if (b) o4[3] = lampAt(b, x, y, z, nx, ny, nz); if (hyp(x - 12, z - 42) < 8) stat(x, y, z, nx, ny, nz, o4); for (let i = 0; i < 3; i++) o[i] = enc(o4[i] * ao / 3); o[3] = enc(o4[3] * ao); });
  }
  function bakeIncl(id, q) {
    const b = data.incline.bulbs[+id.slice(1).split('|')[0]], e = rail(RL + 2).p;
    q.bake((x, y, z, nx, ny, nz, o) => { const dx = b.p[0] - x, dy = b.p[1] - y, dz = b.p[2] - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) + .01, k = d < b.r ? (Math.max((dx * nx + dy * ny + dz * nz) / d, 0) * .85 + .15) * (1 - d / b.r) ** 2 * 1.7 / (1 + d * d * .07) : 0; const ex = e[0] - x, ey = e[1] + 1 - y, ez = e[2] - z, D = Math.sqrt(ex * ex + ey * ey + ez * ez), f = Math.exp(-Math.max(0, D - 1) / 6) * (Math.max((ex * nx + ey * ny + ez * nz) / D, 0) + .25); o[0] = enc(f * .30); o[1] = enc(f * .34); o[2] = enc(f * .36); o[3] = enc(k); });
  }
  function bakeSurf(id, q) { const m = id.split('|')[1], gy = data.surface.y; q.bake((x, y, z, nx, ny, nz, o) => { const lf = m === 'leaf', k = (.10 + .13 * Math.max(ny, 0) + .34 * Math.max(nx * .82 + ny * .25 - nz * .2, 0)) * (lf ? .8 + .6 * n3(x * 2, y, z * 2) : 1) * (ny < .7 && !lf ? .45 + .55 * smooth(gy - .2, gy + 1.2, y) : 1); o[0] = enc(k * 1.12 / 3); o[1] = enc(k * .97 / 3); o[2] = enc(k * .82 / 3); o[3] = 0; }); }

  /* ============================ KEADAAN ===================================== */
  let fin = false, srf = false; const vis = new Uint8Array(ZN.length); let kv = new Uint8Array(1);
  function applyVis() {
    for (const c of chunks) c.m.hide = srf || !(c.ki === undefined ? vis[c.zone] : kv[c.ki]); for (const b of bulbs) if (b.on) b.on.hide = srf || b.v < .12 || !vis[b.zone];
    const st = vis[Z['STASIUN LORI']]; for (const c of incl) c.m.hide = srf ? c.i < data.incline.bulbs.length - 3 : !(fin || st && c.i < 3); data.incline.bulbs.forEach((b, i) => { if (b.on) b.on.hide = b.v < .12 || (srf ? i < data.incline.bulbs.length - 3 : !(fin || st && i < 3)); }); for (const c of surf) c.m.hide = !srf;
  }
  function setBulb(i, j, v) { const b = data.sectors[i].bulbs[j]; b.v = v; const a = Math.sqrt(clamp(v, 0, 1)); for (const c of b.ch) c.mul[3] = a; if (b.on) b.on.hide = v < .12 || !vis[b.zone] || srf; }
  function setLamp(i, v) { v = clamp(v, 0, 1); lampS[i] = v; data.sectors[i].bulbs.forEach((b, j) => setBulb(i, j, v)); }
  function inclineLamp(j, v) { const b = data.incline.bulbs[j]; b.v = clamp(v, 0, 1); const a = Math.sqrt(b.v); for (const c of incl) if (c.i === j) c.m.mul[3] = a; applyVis(); }
  function finale(on) { fin = !!on; applyVis(); }
  function surface(on) { srf = !!on; applyVis(); }
  /* yang terlihat dari petak 1 m: posisi pemain (600 sinar) lalu 5 titik petak (400 sinar) pada denah, menandai bagian yang dilewati. Dinding visual bergelombang sampai .5 m di luar
     garis denah, jadi sinar baru berhenti di -.5. Dicicil satu titik per panggilan (selama itu hasil petak sebelumnya ikut dipakai) supaya tak menyentak */
  const vc = new Map(), KG = new Int16Array(NW * NH).fill(-1), OF = [[.5, .5], [.05, .05], [.95, .95], [.95, .05], [.05, .95]]; let pend = null, lx = -99, lz = -99;
  function buildKG() { for (let j = 0; j < NH; j++) for (let i = 0; i < NW; i++) { const x = i * NS, z = j * NS; if (smp(DV, x, z) < -.9) continue; setKey(x, z); const n = KI.get(key); if (n !== undefined) KG[j * NW + i] = n * 64 + zAt(x, z); } }
  function castFrom(a, ox, oz, n) { for (let r = 0; r < n; r++) { const dx = Math.cos(r * TAU / n), dz = Math.sin(r * TAU / n); let t = 0; while (t < 105) { const x = ox + dx * t, z = oz + dz * t; if (x < 0 || z < 0 || x > W || z > H) break; const d = smp(DV, x, z); if (d <= -.5 && t > .8) break; const q = KG[nk(x, z)]; if (q >= 0) { a.k[q >> 6] = 1; a.z[q & 63] = 1; } t += clamp(d + .4, .2, .7); } } }
  function cull(x, z) {
    const cx = Math.floor(x), cz = Math.floor(z), k = cz * W + cx, far = hyp(x - lx, z - lz) > 2.5; lx = x; lz = z;
    if (k === visKey && !pend) return; let a = vc.get(k);
    if (!a) {
      if (!pend || pend.id !== k) { pend = { id: k, i: 0, z: new Uint8Array(ZN.length), k: new Uint8Array(KI.size) }; if (!far) { pend.z0 = vis.slice(); pend.k0 = kv.slice(); } }
      do { const o = OF[pend.i++ - 1]; if (!o) castFrom(pend, x, z, 600); else if (Dc(cx + o[0], cz + o[1]) > -.1) castFrom(pend, cx + o[0], cz + o[1], 400); } while (pend.i < 6 && (far || visKey < 0));
      if (pend.i >= 6) { a = { z: pend.z, k: pend.k }; vc.set(k, a); }
    }
    visKey = k; if (a) { pend = null; vis.set(a.z); kv.set(a.k); } else { for (let i = 0; i < vis.length; i++) vis[i] = pend.z[i] | (pend.z0 ? pend.z0[i] : 0); for (let i = 0; i < kv.length; i++) kv[i] = pend.k[i] | (pend.k0 ? pend.k0[i] : 0); }
    applyVis();
  }
  function glow(r, cam) {
    const h = (p, v, s) => { const d = Math.hypot(p[0] - cam.p[0], p[1] - cam.p[1], p[2] - cam.p[2]); if (d > 48 || v < .03) return; const k = v * Math.exp(-d * .03); r.sprite(p, .34 * s, 0, [1, .66, .28], .75 * k); r.sprite(p, 1.5 * s, 0, [1, .55, .2], .10 * k); };
    if (!srf) for (const b of bulbs) if (b.v > .03 && vis[b.zone]) h([b.x, b.y, b.z], b.v, 1); if (srf) { /* fajar di balik pohon dan kabut rendah yang bergeser */
      const e = data.surface, c = Math.cos(e.yaw - .16), s = Math.sin(e.yaw - .16); r.sprite([e.x + c * 56, e.y + 5, e.z + s * 56], 26, 0, [1, .72, .46], .30); r.sprite([e.x + c * 56, e.y + 3, e.z + s * 56], 9, 0, [1, .80, .58], .35);
      for (let i = 0; i < 18; i++) { const a = e.yaw + (i * .618 % 1 - .5) * 2.1, D = 7 + (i * 7 % 19) * 1.5, t = r.time * .05 + i * 2; r.sprite([e.x + Math.cos(a) * D + Math.sin(t) * 1.5, e.y + .7 + (i % 3) * .5, e.z + Math.sin(a) * D + Math.cos(t * .8) * 1.5], 3.2 + i % 4, 1, [.62, .66, .68], .085, 1.9); } }
    if (fin && !srf) { const p = rp(RL + 3, 0, 1.7), d = Math.hypot(p[0] - cam.p[0], p[1] - cam.p[1], p[2] - cam.p[2]), k = Math.exp(-d * .016) * smooth(1, 6, d); r.sprite(p, 3.4, 0, [.62, .72, .78], .9 * k); r.sprite(p, 6.5, 0, [.5, .58, .62], .45 * k); }
    if (fin || srf) for (const b of data.incline.bulbs) if (b.on && !(srf && b.on.hide)) h(b.p, b.v, 1);
  }
  function reset() { for (let i = 0; i < 4; i++) { setLamp(i, 0); setPanel(i, 0); } data.incline.bulbs.forEach((b, i) => inclineLamp(i, 1)); const c = data.cart; c.dyn.m = M4.trs(c.x, 0, c.z, 0); c.dyn.mul = mulAt(c.x, c.z); c.dyn.c = [c.x, .6, c.z]; fin = srf = false; visKey = -1; applyVis(); return data; }

  function jobs(r, size, sl) {
    R = r; r.far = 110; /* lorong utama lurus > 70 m dari titik awal */ S = size || 512; slow = sl || S <= 256; const J = materials();
    J.push(() => {
      buildField(); placeHoles(); BL.forEach(b => { const q = { x: b[1], z: b[2], y: clamp(hAt(b[1], b[2]) - .72, 1.95, 3.3), r: b[3], s: b[0], v: 0, ch: [], zone: zAt(b[1], b[2]) }; bulbs.push(q); }); data.sectors = SN.map((n, i) => ({ name: n, zones: ZN.map((z, k) => z[1] === i ? k : -1).filter(k => k >= 0), bulbs: bulbs.filter(b => b.s === i) })); buildLit();
      for (let j = 0; j < NH; j += 2) for (let i = (j >> 1) & 1; i < NW; i += 2) { const x = i * NS, z = j * NS; if (smp(DV, x, z) > .15) pts.push([x, z, zAt(x, z), keyOf(x, z)]); }
      const n = {}; for (const p of pts) n[p[3]] = (n[p[3]] || 0) + 1; for (const k in n) if (n[k] >= 9) KI.set(k, KI.size); for (const p of pts) { if (!KI.has(p[3])) { setKey(p[0], p[1]); p[4] = KI.get(key); } else p[4] = KI.get(p[3]); } kv = new Uint8Array(KI.size); buildKG();
    }, buildCave, splitCave, furnish, () => { buildNav(); drawArrows(); itemMeshes(); }, buildIncline, buildSurface);
    let keys, i = 0; const K = 6; for (let k = 0; k < K; k++) J.push(() => {
      keys = keys || Object.keys(geos); const end = Math.ceil(keys.length * (k + 1) / K);
      for (; i < end; i++) { const id = keys[i], q = geos[id], m = id.split('|')[1]; geos[id] = null; if (!q || !q.n) continue; const kn = id.split('|')[0]; if (kn[0] === 'I') { bakeIncl(id, q); const e = R.add(q, m, { mul: [1, 1, 1, 1], maxD: 62 }); incl.push({ m: e, i: +kn.slice(1) }); } else if (kn[0] === 'S') { bakeSurf(id, q); surf.push({ m: R.add(q, m, { mul: [1, 1, 1, 1], noShadow: true }) }); } else { bakeMine(id, q); const [zn, b] = kn.split(',').map(Number), e = R.add(q, m, { mul: [1, 1, 1, 0], maxD: 110, noShadow: m !== 'prop' }); /* lampu pemain menempel di kepala: bayangan dinding tak pernah terlihat olehnya */ if (m === 'prop' || m === 'dec' || m === 'water') e.maxD = Math.max(12, (slow ? .8 : 1) * ({ floor: 32, dec: 14, prop: 19, water: 24 }[m] || 38) - (m === 'rock' || m === 'brick' ? .25 : .4) * e.r); chunks.push({ m: e, zone: zn, ki: KI.get(kn) }); if (b >= 0) bulbs[b].ch.push(e); else e.mul[3] = 0; } }
    });
    J.push(() => { const on = (p) => { const q = new Geo(); q.sphere(p[0], p[1], p[2], .053, 8, 1, 1.15); return R.add(q, 'bon', { hide: true, noShadow: true, maxD: 60 }); }; for (const b of bulbs) b.on = on([b.x, b.y, b.z]); for (const b of data.incline.bulbs) b.on = on(b.p); geos = {}; cf = cm = ch = null; reset(); Level.ready = ready = true; }); return J;
  }
  return { CELL: 1, WALL: 2.6, W, H, jobs, reset, data, meshes, boxes, bulbs, solid: (x, z) => x < 0 || z < 0 || x >= W || z >= H || Dc(x + .5, z + .5) < .12, open, los, light, mulAt, cull, collide, route, lit, lamp: lampS, setLamp, setBulb, setPanel, inclineLamp, finale, surface, rail, railPoint: rp, glow, ready: false, visible: (x, z) => !!vis[zAt(x, z)], zoneAt: (x, z) => Dc(x, z) < -.3 ? '' : ZN[zAt(x, z)][0], height: (x, z) => hAt(x, z) - .1, _t: { ZN, zAt, Dc, chunks, incl, surf, vis, boxD, wall } };
})();
