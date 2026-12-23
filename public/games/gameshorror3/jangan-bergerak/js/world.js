'use strict';
/* ============================================================================
   DUNIA - hutan badai, landmark, jip, dan jalan pelarian. Semua dari kode.
   ========================================================================== */
const World = {
  CH: 24, chunks: new Map(), circ: new Map(), boxes: [], trees: [], spots: [], zone: 'hutan',
  LM: { jip: [0, 60, 8], pos: [-38, 28, 9], bus: [40, 22, 10], menara: [48, -34, 9], pagar: [-50, -26, 9], sarang: [2, -58, 10] },
  PATH: [[0, 66, 0, 30], [0, 30, 0, 8], [0, 8, -20, 16], [-20, 16, -38, 28], [0, 8, 22, 12], [22, 12, 40, 22], [40, 22, 52, -6], [52, -6, 48, -34], [-38, 28, -54, 2], [-54, 2, -50, -26], [-50, -26, -24, -50], [-24, -50, 2, -58], [48, -34, 28, -54], [28, -54, 2, -58], [0, 8, 3, -26], [3, -26, 2, -58]],
  n(x, z, f) { return N.vn(x * f + 500, z * f + 500, 4096); },
  segD(x, z, s) { const dx = s[2] - s[0], dz = s[3] - s[1], t = clamp(((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz), 0, 1); return hyp(x - s[0] - dx * t, z - s[1] - dz * t); },
  pathD(x, z) { const wx = x + (this.n(x, z, .07) - .5) * 9, wz = z + (this.n(z, x, .07) - .5) * 9; let m = 1e9; for (const s of this.PATH) m = Math.min(m, this.segD(wx, wz, s)); return m; },
  lmD(x, z) { let m = 1e9; for (const k in this.LM) { const l = this.LM[k]; m = Math.min(m, hyp(x - l[0], z - l[1]) - l[2]); } return m; },
  rawH(x, z) {
    const pd = this.pathD(x, z), ld = this.lmD(x, z), a = this.n(x, z, .05), b = this.n(x, z, .21), c = this.n(x, z, .9), hill = (a - .35) * 3.6 + (b - .5) * .9 + (c - .5) * .16, flat = -.24 + (b - .5) * .55 + (c - .5) * .12;
    let h = lerp(flat, Math.max(hill, -.55), smooth(1.4, 7, pd)); h = lerp(-.06 + (c - .5) * .10, h, smooth(-3.5, 2.5, ld)); const r = hyp(x, z); return h + smooth(75, 92, r) * 15 + smooth(70, 80, r) * (b * 1.6);
  },
  /* tinggi tanah dari grid supaya kaki persis di permukaan mesh */
  G: 2, GN: 100, buildHeights() { const n = this.GN + 1, h = this.hg = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) h[j * n + i] = this.rawH((i - this.GN / 2) * this.G, (j - this.GN / 2) * this.G); },
  H(x, z) {
    if (x > 400) return this.roadH(x, z); const n = this.GN + 1, u = clamp(x / this.G + this.GN / 2, 0, this.GN - .001), v = clamp(z / this.G + this.GN / 2, 0, this.GN - .001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * n + i, h = this.hg;
    return lerp(lerp(h[k], h[k + 1], f), lerp(h[k + n], h[k + n + 1], f), g);
  },
  geo(mat, x, z) { let k = this.zone + '|' + mat + '|' + Math.floor(x / this.CH) + '|' + Math.floor(z / this.CH), g = this.chunks.get(k); while (g && g.n > 60000) { k += '+'; g = this.chunks.get(k); } if (!g) { g = new Geo(); g.mat = mat; g.zone = this.zone; this.chunks.set(k, g); } return g; },
  addC(x, z, r, los) { const o = { x, z, r, los: los !== false }; for (let i = Math.floor((x - r) / 6); i <= Math.floor((x + r) / 6); i++) for (let j = Math.floor((z - r) / 6); j <= Math.floor((z + r) / 6); j++) { const k = i * 1000 + j; let a = this.circ.get(k); if (!a) this.circ.set(k, a = []); a.push(o); } return o; },
  near(x, z) { return this.circ.get(Math.floor(x / 6) * 1000 + Math.floor(z / 6)) || []; },
  box(x0, x1, z0, z1, los) { this.boxes.push({ x0, x1, z0, z1, los: los !== false }); },
  /* dorong lingkaran keluar dari rintangan */
  push(p, r, big) {
    for (let it = 0; it < 2; it++) {
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const c of this.near(p[0] + i * r, p[2] + j * r)) { const dx = p[0] - c.x, dz = p[2] - c.z, d = hyp(dx, dz), m = c.r + r; if (d < m && d > 1e-5) { p[0] = c.x + dx / d * m; p[2] = c.z + dz / d * m; } }
      if (!big) for (const b of this.boxes) { const cx = clamp(p[0], b.x0, b.x1), cz = clamp(p[2], b.z0, b.z1), dx = p[0] - cx, dz = p[2] - cz, d = hyp(dx, dz); if (d >= r) continue; if (d > 1e-5) { p[0] = cx + dx / d * r; p[2] = cz + dz / d * r; } else { const e = [p[0] - b.x0, b.x1 - p[0], p[2] - b.z0, b.z1 - p[2]], k = e.indexOf(Math.min(...e)); if (k === 0) p[0] = b.x0 - r; else if (k === 1) p[0] = b.x1 + r; else if (k === 2) p[2] = b.z0 - r; else p[2] = b.z1 + r; } }
    }
    const R = hyp(p[0], p[2]); if (R > 77) { p[0] *= 77 / R; p[2] *= 77 / R; }
  },
  /* grid jalur: jarak dihitung dari tujuan, jadi tidak ada sudut buntu. big = T-Rex */
  makeNav(cell, rad, big) {
    const O = 78, n = Math.ceil(O * 2 / cell), F = new Uint8Array(n * n), C = new Int32Array(n * n).fill(-1), at = (i) => i * cell - O + cell / 2, ix = (v) => clamp(Math.floor((v + O) / cell), 0, n - 1);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = at(i), z = at(j); if (hyp(x, z) > (big ? 73 : 76.5)) continue; let ok = true; const m = big ? .9 : rad;
      for (let a = -1; a < 2 && ok; a++) for (let b = -1; b < 2 && ok; b++) for (const c of this.near(x + a * 2, z + b * 2)) if (hyp(c.x - x, c.z - z) < c.r + rad) { ok = false; break; }
      for (const b of this.boxes) { if (!ok) break; if (hyp(x - clamp(x, b.x0, b.x1), z - clamp(z, b.z0, b.z1)) < m) ok = false; }
      if (big) for (const q of this.shelters) if (q.c === undefined && x > q.x0 - m && x < q.x1 + m && z > q.z0 - m && z < q.z1 + m) ok = false; if (ok) F[j * n + i] = 1;
    }
    const D8 = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]], can = (k, d) => { const i = k % n + d[0], j = (k / n | 0) + d[1]; if (i < 0 || j < 0 || i >= n || j >= n) return -1; const q = j * n + i; if (!F[q]) return -1; if (d[2] === 14 && (!F[j * n + k % n] || !F[(k / n | 0) * n + i])) return -1; return q; };
    let best = -1, bs = 0, id = 0; for (let k = 0; k < n * n; k++) { if (!F[k] || C[k] >= 0) continue; const st = [k]; let c = 0; C[k] = id; while (st.length) { const q = st.pop(); c++; for (const d of D8) { const w = can(q, d); if (w >= 0 && C[w] < 0) { C[w] = id; st.push(w); } } } if (c > bs) { bs = c; best = id; } id++; }
    const nav = { n, cell, F, C, main: best, size: bs, goal: -1, dist: new Int32Array(n * n), ok: (x, z) => C[ix(z) * n + ix(x)] === best,
      snap(x, z) { const i0 = ix(x), j0 = ix(z); let b = -1, bd = 1e9; for (let q = 0; q < n && (b < 0 || q <= 1 + bd / cell); q++) for (let j = j0 - q; j <= j0 + q; j++) for (let i = i0 - q; i <= i0 + q; i++) { if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== q || i < 0 || j < 0 || i >= n || j >= n || C[j * n + i] !== best) continue; const d = hyp(at(i) - x, at(j) - z); if (d < bd) { bd = d; b = j * n + i; } } return b; },
      pos: (k) => [at(k % n), at(k / n | 0)],
      line(ax, az, bx, bz) { const L = hyp(bx - ax, bz - az), m = Math.ceil(L / (cell * .5)) || 1; for (let i = 0; i <= m; i++) { const x = ax + (bx - ax) * i / m, z = az + (bz - az) * i / m; if (!F[ix(z) * n + ix(x)]) return false; } return true; },
      field(k) { if (k === nav.goal) return; nav.goal = k; const D = nav.dist.fill(1e9), B = [[k]]; D[k] = 0; for (let c = 0; c < B.length; c++) { const l = B[c]; if (!l) continue; for (const q of l) { if (D[q] !== c) continue; for (const d of D8) { const w = can(q, d); if (w >= 0 && c + d[2] < D[w]) { D[w] = c + d[2]; (B[D[w]] = B[D[w]] || []).push(w); } } } B[c] = null; } },
      /* titik kemudi berikutnya dari (x,z) menuju (tx,tz) */
      next(x, z, tx, tz) { const g = nav.snap(tx, tz); nav.field(g); let k = nav.snap(x, z); const s = nav.pos(g); if (nav.ok(x, z) && nav.line(x, z, s[0], s[1])) return [s[0], s[1], 1]; let out = nav.pos(k), on = nav.ok(x, z); if (!on) return [out[0], out[1], 0]; for (let i = 0; i < 9 && k !== g; i++) { let b = -1, bd = nav.dist[k]; for (const d of D8) { const w = can(k, d); if (w >= 0 && nav.dist[w] < bd) { bd = nav.dist[w]; b = w; } } if (b < 0) break; k = b; const q = nav.pos(k); if (i && !nav.line(x, z, q[0], q[1])) break; out = q; } return [out[0], out[1], 0]; } };
    return nav;
  },
  los(ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az, L = hyp(dx, dz) || 1, n = Math.ceil(L / 3), seen = new Set();
    for (let i = 0; i <= n; i++) { const x = ax + dx * i / n, z = az + dz * i / n; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const c of this.near(x + a * 2, z + b * 2)) { if (!c.los || seen.has(c)) continue; seen.add(c); const t = ((c.x - ax) * dx + (c.z - az) * dz) / L; if (t < .8 || t > L - .3) continue; if (Math.abs((c.x - ax) * dz - (c.z - az) * dx) / L < c.r * .75) return false; } }
    for (const b of this.boxes) { if (!b.los) continue; let t0 = 0, t1 = 1, ok = true; for (const [o, d, lo, hi] of [[ax, dx, b.x0, b.x1], [az, dz, b.z0, b.z1]]) { if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) ok = false; } else { let a = (lo - o) / d, c = (hi - o) / d; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); } } if (ok && t0 < t1 && t0 > 0) return false; }
    return true;
  },

  /* -------------------- MATERIAL -------------------- */
  matJobs(R, S) {
    const f = N.fbm, w = N.worley, mix = (o, a, b, t) => { o.r = lerp(a[0], b[0], t); o.g = lerp(a[1], b[1], t); o.b = lerp(a[2], b[2], t); };
    return [
      () => R.mat('tanah', S, 5, (u, v, o) => { const n = f(u, v, 5, 5), g = f(u, v, 28, 2), m = smooth(.45, .62, n); mix(o, [.050, .037, .024], [.115, .088, .058], n * .7 + g * .3); let hh = 0; for (let k = 0; k < 3; k++) { const x = k === 0 ? (2 * u + v) * 11 : k === 1 ? (u - v) * 13 : (u + 3 * v) * 9, y = k === 0 ? v * 11 : k === 1 ? (2 * v + u) * 13 : (u) * 9, l = w(x, y, k === 0 ? 11 : k === 1 ? 13 : 9), lf = smooth(.36, .27, l.f1) * (l.id > (k ? .66 : .58) ? 1 : 0); if (lf <= 0) continue; const e = (l.id - .58) / .42, c = e > .88 ? [.19, .095, .035] : e > .7 ? [.115, .075, .03] : e > .55 ? [.075, .07, .028] : [.06, .04, .025], q = .65 + .5 * (.36 - l.f1) / .36; o.r = lerp(o.r, c[0] * q, lf); o.g = lerp(o.g, c[1] * q, lf); o.b = lerp(o.b, c[2] * q, lf); hh = Math.max(hh, lf * (.35 + .5 * e)); } o.h = n * .35 + hh * .24 + g * .3; o.s = lerp(.8, .3, m) * (1 - hh * .25); }, { wet: .9 }),
      () => R.mat('lumpur', S, 5, (u, v, o) => { const n = f(u, v, 6, 5), rt = .5 + .5 * Math.cos(v * TAU * 2), p = w(u * 26, v * 26, 26), st = smooth(.3, .1, p.f1) * (p.id > .84 ? 1 : 0); mix(o, [.045, .033, .022], [.13, .10, .07], n * .7 + rt * .2); if (st) { o.r = lerp(o.r, .11, st); o.g = lerp(o.g, .10, st); o.b = lerp(o.b, .09, st); } o.h = n * .6 + st * .25 + rt * .12; o.s = smooth(.62, .35, n) * .75 + .2; }, { wet: 1.2 }),
      () => R.mat('kulit', S, 6, (u, v, o) => { const wy = f(u, v, 4, 3) * .10, r = w((u + wy) * 9, v * 3, 9), rr = smooth(.0, .28, r.f2 - r.f1), n = f(u, v, 14, 3), moss = smooth(.52, .68, f(u, v + .3, 5, 4)); mix(o, [.030, .022, .017], [.17, .13, .095], rr * (.35 + .65 * n)); o.r = lerp(o.r, .05, moss * .8); o.g = lerp(o.g, .085, moss * .8); o.b = lerp(o.b, .025, moss * .8); o.h = rr * .7 + n * .3; o.s = .45 + .3 * n; }, { wet: .7 }),
      () => R.mat('logam', S / 2, 3, (u, v, o) => { const n = f(u, v, 5, 5), g = f(u, v, 40, 2), ru = smooth(.50, .62, n); mix(o, [.42, .42, .42], [.17, .065, .025], ru); const k = .75 + .4 * g; o.r *= k; o.g *= k; o.b *= k; o.h = .5 + ru * (g - .5) * .22 + (1 - ru) * .12; o.s = lerp(.9, .25, ru); }, { wet: .9 }),
      () => R.mat('kayu', S / 2, 4, (u, v, o) => { const pl = Math.floor(v * 4), e = Math.min(v * 4 % 1, 1 - v * 4 % 1), g = N.vn(u * 4, v * 64, 64) * .6 + N.vn(u * 16 + pl * 3, v * 128, 128) * .4, d = f(u, v, 5, 4); mix(o, [.07, .05, .034], [.22, .165, .115], g * .7 + d * .3); const k = smooth(0, .06, e); o.r *= k; o.g *= k; o.b *= k; o.h = k * .7 + g * .3; o.s = .4; }, { wet: .7 }),
      () => R.mat('kain', 128, 2.5, (u, v, o) => { const n = f(u, v, 5, 4), st = Math.abs((u * 5) % 1 - .5) * 2, cr = smooth(.56, .66, f(u, v + .3, 6, 4)); mix(o, [.30, .30, .30], [.46, .46, .46], n); o.r = lerp(o.r, .30, cr); o.g = lerp(o.g, .25, cr); o.b = lerp(o.b, .16, cr); o.h = n * .3 + Math.sqrt(1 - st * st * .9) * .6 - cr * .15; o.s = .55; }, { wet: .6 }),
      () => R.mat('beton', S / 2, 4, (u, v, o) => { const n = f(u, v, 5, 5), c = w(u * 5, v * 5, 5), cr = smooth(.03, .0, c.f2 - c.f1) * smooth(.54, .68, n), m = smooth(.5, .7, f(u, v + .4, 4, 4)); mix(o, [.17, .165, .155], [.32, .31, .29], n); o.r = lerp(o.r, .07, m * .7); o.g = lerp(o.g, .085, m * .7); o.b = lerp(o.b, .04, m * .7); const k = 1 - cr * .8; o.r *= k; o.g *= k; o.b *= k; o.h = n * .6 + .4 - cr * .5; o.s = .45; }, { wet: .7 }),
      () => R.mat('tulang', S / 2, 4, (u, v, o) => { const n = f(u, v, 6, 4), g = N.vn(u * 90, v * 8, 90), b = smooth(.55, .7, f(u, v + .2, 5, 4)); mix(o, [.42, .37, .27], [.66, .60, .48], n); o.r = lerp(o.r, .22, b); o.g = lerp(o.g, .05, b); o.b = lerp(o.b, .035, b); o.h = n * .7 + g * .3; o.s = .4 + b * .5; }, { wet: .8 }),
      () => R.mat('air', S / 2, 1.3, (u, v, o) => { o.r = .012; o.g = .016; o.b = .018; o.a = .82; o.h = f(u, v, 7, 4); o.s = 1; }, { wet: 2.4, blend: 1 }),
      () => R.mat('nyala', 16, 0, (u, v, o) => { o.r = o.g = o.b = .9; o.h = .5; o.s = 0; }, { emis: 2.5 }),
      () => R.matCanvas('daun', 1024, 1024, (x, W, Hh) => this.drawLeaves(x), { cut: 1, gloss: .55, str: 1.6, hk: 1, wet: .7, clamp: true, flatAO: 1 }),
      () => R.matCanvas('stiker', 1024, 512, (x) => this.drawDecals(x), { blend: 1, gloss: .5, str: .6, wet: .8, clamp: true, flatAO: 1 }),
      () => { R.makeSprites(); }
    ];
  },
  drawLeaves(x) {
    const r = RNG(5), Q = 512, leaf = (ax, ay, bx, by, w, c) => { const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w, mx = ax + dx * .4, my = ay + dy * .4; x.fillStyle = c; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(mx + nx, my + ny, bx, by); x.quadraticCurveTo(mx - nx, my - ny, ax, ay); x.fill(); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); };
    const G = (l, h) => { const k = .75 + r() * .5; return `rgb(${(62 + (h || 0)) * k * l | 0},${98 * k * l | 0},${46 * k * l | 0})`; };
    /* 0: pakis */ for (let i = 0; i < 44; i++) { const t = i / 44, y = 505 - t * 490, w = Math.sin(Math.PI * Math.pow(t, .55)) * 215 + 10; for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const u = k / 9, px = 256 + s * w * u, py = y - u * 46; leaf(px, py, px + s * 14, py + 17 * (1 - u * .4), 5, G(.8 + u * .4)); leaf(px, py, px + s * 16, py - 15 * (1 - u * .4), 5, G(.9 + u * .4)); } } x.strokeStyle = 'rgb(70,62,34)'; x.lineWidth = 6; x.beginPath(); x.moveTo(256, 512); x.lineTo(256, 20); x.stroke();
    /* 1: palem/sikas */ x.save(); x.translate(Q, 0); for (let i = 0; i < 46; i++) { const t = i / 46, y = 500 - t * 480, w = Math.sin(Math.PI * Math.pow(t, .5)) * 235 + 16; for (const s of [-1, 1]) if (r() > .06) leaf(256, y, 256 + s * w, y - 60 - r() * 30, 9, G(.85 + r() * .3, r() > .85 ? 40 : 0)); } x.strokeStyle = 'rgb(90,78,40)'; x.lineWidth = 8; x.beginPath(); x.moveTo(256, 512); x.lineTo(256, 16); x.stroke(); x.restore();
    /* 2: rumput */ x.save(); x.translate(0, Q); x.beginPath(); x.rect(0, 0, 512, 512); x.clip(); for (let i = 0; i < 90; i++) { const b = 30 + r() * 452, h = 180 + r() * 310, l = (r() - .5) * 190; x.strokeStyle = G(.6 + r() * .6, r() * 40); x.lineWidth = 5 + r() * 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(b, 515); x.quadraticCurveTo(b + l * .2, 515 - h * .6, clamp(b + l, 6, 506), 515 - h); x.stroke(); } x.restore();
    /* 3: tajuk */ x.save(); x.translate(Q, Q); x.beginPath(); x.rect(4, 4, 504, 504); x.clip(); x.strokeStyle = 'rgb(48,38,28)'; for (let i = 0; i < 12; i++) { x.lineWidth = 7 - i * .4; x.beginPath(); x.moveTo(256, 500); x.quadraticCurveTo(256 + (r() - .5) * 200, 300, 40 + r() * 430, 30 + r() * 330); x.stroke(); } for (let i = 0; i < 620; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 235, px = 256 + Math.cos(a) * d, py = 250 + Math.sin(a) * d * .92, q = r() * TAU; leaf(px, py, px + Math.cos(q) * 34, py + Math.sin(q) * 34 + 8, 11, G(.5 + r() * .6)); } x.restore();
  },
  drawDecals(x) {
    const r = RNG(9); /* 4 kolom x 2 baris @256 */
    const at = (i, j, f) => { x.save(); x.translate(i * 256, j * 256); x.beginPath(); x.rect(2, 2, 252, 252); x.clip(); f(); x.restore(); };
    const blot = (n, s) => { for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.pow(r(), 1.7) * 105 * s; x.fillStyle = `rgba(${70 + r() * 45 | 0},${8 + r() * 10 | 0},8,${.35 + r() * .5})`; x.beginPath(); x.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 2 + r() * 20 * (1 - d / 130), 2 + r() * 12 * (1 - d / 130), a, 0, TAU); x.fill(); } };
    at(0, 0, () => blot(170, 1)); at(1, 0, () => { for (let k = 0; k < 3; k++) { x.strokeStyle = `rgba(22,10,8,.92)`; x.lineWidth = 9; x.beginPath(); x.moveTo(60 + k * 46, 18 + r() * 20); x.quadraticCurveTo(80 + k * 44, 120, 40 + k * 50, 236); x.stroke(); x.strokeStyle = 'rgba(190,180,165,.5)'; x.lineWidth = 2; x.stroke(); } });
    const sign = (bg, fg, l) => { x.fillStyle = bg; x.fillRect(4, 30, 248, 196); x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(12, 38, 232, 180); x.fillStyle = fg; x.textAlign = 'center'; l.forEach(([t, s, y]) => { x.font = `900 ${s}px Impact, "Arial Narrow", Arial`; x.fillText(t, 128, y, 220); }); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(30,18,10,${r() * .5})`; x.beginPath(); x.ellipse(r() * 256, 30 + r() * 196, 2 + r() * 16, 2 + r() * 5, 0, 0, TAU); x.fill(); } };
    at(2, 0, () => sign('#b89a2a', '#17120a', [['BAHAYA', 56, 100], ['PREDATOR AKTIF', 29, 142], ['TETAP DI KENDARAAN', 24, 186]])); at(3, 0, () => sign('#8f8b7c', '#5a1410', [['PAGAR 10.000 V', 32, 98], ['SEKTOR REX', 44, 150], ['JANGAN BERGERAK', 27, 192]]));
    at(0, 1, () => { x.fillStyle = '#c9bf9f'; x.fillRect(48, 20, 160, 216); x.strokeStyle = '#3a3228'; x.lineWidth = 2; for (let i = 0; i < 15; i++) { x.beginPath(); x.moveTo(62, 46 + i * 12); let a = 62; while (a < 130 + r() * 60) { a += 4; x.lineTo(a, 46 + i * 12 + (r() - .5) * 6); } x.stroke(); } x.save(); x.scale(.5, .5); x.translate(150, 230); blot(60, .8); x.restore(); });
    at(1, 1, () => { x.fillStyle = 'rgba(60,8,6,.85)'; x.beginPath(); x.ellipse(128, 160, 34, 30, 0, 0, TAU); x.fill(); for (let i = 0; i < 5; i++) { const a = -2.5 + i * .45; x.lineWidth = 15; x.lineCap = 'round'; x.strokeStyle = 'rgba(60,8,6,.85)'; x.beginPath(); x.moveTo(128 + Math.cos(a) * 34, 160 + Math.sin(a) * 30); x.lineTo(128 + Math.cos(a) * 86, 160 + Math.sin(a) * 90); x.stroke(); } x.fillRect(112, 180, 30, 74); });
    at(2, 1, () => { x.fillStyle = 'rgba(10,7,5,.8)'; for (const [a, l] of [[-.55, 92], [0, 108], [.55, 92]]) { x.save(); x.translate(128, 170); x.rotate(a); x.beginPath(); x.ellipse(0, -l * .55, 19, l * .55, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-9, -l); x.lineTo(0, -l - 26); x.lineTo(9, -l); x.fill(); x.restore(); } x.beginPath(); x.ellipse(128, 180, 36, 42, 0, 0, TAU); x.fill(); });
    at(3, 1, () => sign('#3d4a3c', '#c9c2a4', [['ISLA KELAM', 44, 96], ['WISATA SAFARI', 34, 142], ['POS JAGA 7', 34, 190]]));
  },
  decal(g, id, o, U, V) { const c = id % 4, r = id >> 2; g.quad(o, U, V, 1, 1, .25, .5, c * .25, 1 - (r + 1) * .5); },

  /* -------------------- TUMBUHAN -------------------- */
  /* pelepah melengkung; quad atlas id 0..3 */
  frond(g, x, y, z, yaw, len, wid, up, droop, id, wind, seg) {
    seg = seg || 3; const u0 = (id & 1) * .5 + .006, v0 = 1 - ((id >> 1) + 1) * .5 + .004, cy = Math.cos(yaw), sy = Math.sin(yaw), b = g.n, t0 = g.c.slice(); let px = 0, py = 0, a = up; const st = len / seg;
    for (let i = 0; i <= seg; i++) { const t = i / seg, ca = Math.cos(a), sa = Math.sin(a), nx = -sa * cy, ny = ca, nz = -sa * sy, k = .55 + .45 * t; g.c = [t0[0] * k, t0[1] * k, t0[2] * k, wind * t * t]; for (const s of [-1, 1]) g.vert(x + cy * px - sy * s * wid / 2, y + py, z + sy * px + cy * s * wid / 2, nx, ny, nz, -sy, 0, cy, u0 + (s > 0 ? .488 : 0), v0 + t * .492); px += ca * st; py += sa * st; a -= droop / seg; }
    for (let i = 0; i < seg; i++) { const q = b + i * 2; g.i.push(q, q + 1, q + 3, q, q + 3, q + 2); } g.c = t0;
  },
  card(g, x, y, z, yaw, w, h, id, wind, col) { const u0 = (id & 1) * .5 + .006, v0 = 1 - ((id >> 1) + 1) * .5 + .004, c = Math.cos(yaw), s = Math.sin(yaw), b = g.n; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.c = [col[0] * (.5 + j * .5), col[1] * (.5 + j * .5), col[2] * (.5 + j * .5), j ? wind : 0]; g.vert(x + c * (i - .5) * w, y + j * h, z + s * (i - .5) * w, -s * .6, .8, c * .6, c, 0, s, u0 + i * .488, v0 + j * .492); } g.i.push(b, b + 1, b + 3, b, b + 3, b + 2); },
  fern(x, z, s, r) { const g = this.geo('daun', x, z), y = this.H(x, z) - .05, n = 5 + (r() * 3 | 0), a = r() * TAU, c = .55 + r() * .6; g.col(c * (1 + r() * .3), c, c * .85, 0); for (let i = 0; i < n; i++) this.frond(g, x, y, z, a + i / n * TAU + r() * .4, s * (.8 + r() * .5), s * .52, 1.05 - r() * .35, 1.5, 0, .5); },
  grass(x, z, s, r) { const g = this.geo('daun', x, z), y = this.H(x, z) - .08, a = r() * 3, c = .45 + r() * .5; for (let i = 0; i < 2; i++) this.card(g, x, y, z, a + i * 1.6, s * 1.3, s, 2, .55, [c * 1.1, c, c * .8]); },
  palm(x, z, r) { const y = this.H(x, z), h = .6 + r() * 2.2, t = this.geo('kulit', x, z), g = this.geo('daun', x, z), lx = (r() - .5) * .5; t.col(.8, .75, .7, 0); t.cyl([x, y - .2, z], [x + lx, y + h, z], .2, .13, 7, 1, h * .8); const n = 9, a = r() * 6; g.col(.8, .85, .7, 0); for (let i = 0; i < n; i++) this.frond(g, x + lx, y + h, z, a + i / n * TAU, 1.9 + r() * .8, .95, .95 - (i % 3) * .3, 1.55, 1, .8, 4); this.addC(x, z, .2, false); },
  tree(x, z, r, lite) {
    const g = this.geo('kulit', x, z), y = this.H(x, z) - .25, R = .26 + r() * r() * .5, c = .65 + r() * .4, sg = lite ? 6 : 8; g.col(c, c * .97, c * .92, 0); let px = x, pz = z, py = y, rad = R; const lx = (r() - .5) * .35, lz = (r() - .5) * .35;
    const hs = lite ? [1, 4.5, 6] : [.9, 2.2, 3.4, 5.5]; g.cyl([x, y, z], [x, y + hs[0], z], R * 1.75, R * 1.05, sg, 2, .6); py += hs[0]; rad = R * 1.05;
    for (let i = 1; i < hs.length; i++) { const nx = px + lx * hs[i] * .3 + (r() - .5) * .25, nz = pz + lz * hs[i] * .3 + (r() - .5) * .25, q = rad * .86; g.cyl([px, py, pz], [nx, py + hs[i], nz], rad, q, sg, 2, hs[i] * .5); px = nx; pz = nz; py += hs[i]; rad = q; }
    const nr = lite ? 2 : 3 + (r() * 3 | 0), a0 = r() * 6; for (let i = 0; i < nr; i++) { const a = a0 + i / nr * TAU + r() * .5, l = R * 2.4 + r() * .7, ex = x + Math.cos(a) * l, ez = z + Math.sin(a) * l; g.cyl([x + Math.cos(a) * R * .5, y + 1.05 * (.7 + r() * .6), z + Math.sin(a) * R * .5], [ex, this.H(ex, ez) - .12, ez], R * .42, R * .16, 5, 1, .8); }
    const f = this.geo('daun', x, z), k = .4 + r() * .3; for (let i = 0; i < (lite ? 2 : 3); i++) { const a = r() * TAU, w = 5 + r() * 3; this.card(f, px + Math.cos(a) * 1.2, py - 4.5 + r() * 2.5, pz + Math.sin(a) * 1.2, a + i * 1.1, w, w, 3, .35, [k, k, k]); }
    if (!lite && r() < .5) for (let i = 0; i < 2; i++) { const a = r() * TAU, h = 2.8 + r() * 2.6; f.col(.6, .62, .5, 0); this.frond(f, x + Math.cos(a) * R, y + h, z + Math.sin(a) * R, a, 1.8 + r(), .9, .5, 1.6, 1, .8); }
    if (!lite && r() < .4) { const a = r() * TAU, vx = x + Math.cos(a) * (R + .5), vz = z + Math.sin(a) * (R + .5), t = this.geo('kulit', x, z); t.col(.5, .55, .4, 0); let q = [vx, y + 7, vz]; for (let i = 1; i < 5; i++) { const n = [vx + Math.sin(i * 1.3 + a) * .22, y + 7 - i * 1.35, vz + Math.cos(i * 1.7) * .22]; t.cyl(q, n, .028, .028, 3, .2, 1); q = n; } }
    const o = this.addC(x, z, R * 1.15); this.trees.push(o);
  },
  log(x, z, yaw, len, R, r) { const g = this.geo('kulit', x, z), c = Math.cos(yaw), s = Math.sin(yaw), a = [x - c * len / 2, 0, z - s * len / 2], b = [x + c * len / 2, 0, z + s * len / 2]; a[1] = this.H(a[0], a[2]) + R * .75; b[1] = this.H(b[0], b[2]) + R * .75; g.col(.75, .72, .66, 0); g.cyl(a, b, R, R * .82, 9, 2, len * .5, true); for (let i = 0; i < 3; i++) { const t = r(), p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; g.cyl(p, [p[0] + (r() - .5) * 1.4, p[1] + .8 + r(), p[2] + (r() - .5) * 1.4], .09, .02, 5, .5, 1); } for (let t = 0; t <= len; t += R * 1.2) this.addC(a[0] + c * t, a[2] + s * t, R * .95, false); },

  terrainJobs(R) {
    const J = []; J.push(() => this.buildHeights()); const C = this.CH, G = this.G;
    for (let cz = -4; cz < 4; cz++) J.push(() => {
      for (let cx = -4; cx < 4; cx++) {
        const g = this.geo('tanah', cx * C + 1, cz * C + 1), n = C / G, b = g.n; let low = 0; const o = [];
        for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
          const x = cx * C + i * G, z = cz * C + j * G, h = this.H(x, z), nx = this.H(x - 1, z) - this.H(x + 1, z), nz = this.H(x, z - 1) - this.H(x, z + 1), l = 1 / Math.sqrt(nx * nx + nz * nz + 4), pd = this.pathD(x, z), p = smooth(4, 1.4, pd), k = lerp(.75 + this.n(x, z, .3) * .5, 1.15, p); if (h < -.30) low++;
          const cliff = smooth(2, 6, h); g.c = [k * lerp(1, 1.0, p), k * lerp(1.05, .95, p) * (1 - cliff * .1), k * lerp(.95, .92, p), 0]; g.vert(x, h, z, nx * l, 2 * l, nz * l, 2 * l, -nx * l, 0, x * .32, -z * .32);
        }
        const w = n + 1; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = b + j * w + i; g.i.push(a, a + w + 1, a + 1, a, a + w, a + w + 1); }
        if (low) { const q = this.geo('air', cx * C + 1, cz * C + 1); q.col(1, 1, 1, 0); q.quad([cx * C, -.36, (cz + 1) * C], [C, 0, 0], [0, 0, -C], 2, 2, 7, 7, cx * 7, -cz * 7); }
      }
    });
    return J;
  },
  floraJobs() {
    const r = RNG(77), J = [];
    J.push(() => { let n = 0; for (let t = 0; t < 9000 && n < 390; t++) { const a = r() * TAU, d = Math.sqrt(r()) * 84, x = Math.cos(a) * d, z = Math.sin(a) * d; if (this.pathD(x, z) < 2.9 || this.lmD(x, z) < .5) continue; let ok = true; for (const o of this.trees) if (hyp(o.x - x, o.z - z) < 4.6) { ok = false; break; } if (!ok) continue; this.tree(x, z, r, d > 78); n++; } });
    J.push(() => { for (let i = 0; i < 1500; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 80, x = Math.cos(a) * d, z = Math.sin(a) * d, p = this.pathD(x, z); if (p < 1.7 || this.lmD(x, z) < -3.2) continue; this.fern(x, z, .55 + r() * .75, r); } });
    J.push(() => { for (let i = 0; i < 1300; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 79, x = Math.cos(a) * d, z = Math.sin(a) * d, p = this.pathD(x, z); if (p < 1.4 || this.lmD(x, z) < -3) continue; this.grass(x, z, .5 + r() * .7, r); } for (let i = 0; i < 95; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 77, x = Math.cos(a) * d, z = Math.sin(a) * d; if (this.pathD(x, z) < 2.3 || this.lmD(x, z) < .5) continue; this.palm(x, z, r); } });
    J.push(() => { for (let i = 0, n = 0; i < 300 && n < 15; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 70, x = Math.cos(a) * d, z = Math.sin(a) * d; if (this.pathD(x, z) < 5 || this.lmD(x, z) < 4) continue; this.log(x, z, r() * 3, 4 + r() * 5, .3 + r() * .25, r); n++; } });
    return J;
  },

  /* -------------------- LANDMARK -------------------- */
  wall(g, x0, x1, z0, z1, y, h, k, los) { g.box((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, h, z1 - z0, k || .5); this.box(x0, x1, z0, z1, los); },
  note(id, x, y, z, yaw) { this.spots.push({ kind: 'note', id, p: [x, y, z], yaw }); },
  bones(x, z, r, n, s) { const g = this.geo('tulang', x, z); g.col(1, 1, 1, 0); for (let i = 0; i < n; i++) { const a = r() * TAU, d = r() * 1.6 * s, bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d, y = this.H(bx, bz) + .05, q = r() * TAU, l = (.25 + r() * .5) * s, e = [bx + Math.cos(q) * l, y + r() * .15, bz + Math.sin(q) * l]; g.cyl([bx, y, bz], e, .028 * s, .022 * s, 6, 1, 1, true); g.sphere(bx, y, bz, .045 * s, 6, 1); g.sphere(e[0], e[1], e[2], .04 * s, 6, 1); } },
  ribcage(x, z, yaw, s) { const g = this.geo('tulang', x, z), y = this.H(x, z), c = Math.cos(yaw), q = Math.sin(yaw); g.col(.95, .92, .85, 0); const P = (u, h, w) => [x + c * u - q * w, y + h, z + q * u + c * w]; g.cyl(P(-1.6 * s, .25 * s, 0), P(1.6 * s, .45 * s, 0), .09 * s, .07 * s, 7, 1, 3, true); for (let i = 0; i < 8; i++) { const u = (-1.3 + i * .36) * s, h = Math.sin((i + 1) / 9 * Math.PI) * s; for (const w of [-1, 1]) { let a = P(u, .35 * s, 0); for (let k = 1; k < 5; k++) { const t = k / 4 * 2.3, b = P(u - k * .03, .35 * s + Math.sin(t) * h * 1.05, w * (1 - Math.cos(t)) * h * .55); g.cyl(a, b, .045 * s * (1 - k * .13), .045 * s * (1 - (k + 1) * .13), 5, 1, 1); a = b; } } } },
  skullman(x, y, z, yaw) { const g = this.geo('tulang', x, z); g.at(x, y, z, yaw, 1); g.col(1, .97, .9, 0); g.sphere(0, .10, 0, .095, 10, 1); g.box(.075, .0, 0, .07, .06, .09, 2); g.col(.04, .03, .03, 0); g.sphere(.082, .10, .035, .024, 6, 1); g.sphere(.082, .10, -.035, .024, 6, 1); g.id(); },
  buildJeep(mk, o) { /* jip: panjang 4 pada sumbu x, depan +x */
    const L = mk('logam'), D = mk('kain'), E = mk('nyala'); const P = o.paint || [.62, .55, .34]; L.col(...P, 0); L.box(-.1, .55, 0, 3.5, .45, 1.6, .6); L.box(1.3, .95, 0, 1.0, .22, 1.45, .6); L.box(-1.55, .95, 0, .55, .3, 1.55, .6); for (const s of [1, -1]) { L.box(-.2, .95, .77 * s, 1.5, .22, .06, .6); L.box(1.25, .92, .82 * s, 1.0, .08, .32, .6); L.box(-1.3, .92, .82 * s, .95, .08, .32, .6); }
    L.col(.10, .10, .10, 0); L.box(1.72, .5, 0, .12, .16, 1.75, 1); L.box(-1.92, .5, 0, .12, .16, 1.75, 1); for (let i = 0; i < 6; i++) L.box(1.66, .72, -.4 + i * .16, .04, .32, .05, 1); for (const s of [1, -1]) { L.cyl([.72, 1.15, .72 * s], [.45, 1.85, .7 * s], .035, .035, 6, 1, 1); L.cyl([.45, 1.85, .7 * s], [-1.1, 1.9, .7 * s], .035, .035, 6, 1, 1); L.cyl([-1.1, 1.9, .7 * s], [-1.4, 1.0, .72 * s], .035, .035, 6, 1, 1); } L.cyl([.45, 1.85, -.7], [.45, 1.85, .7], .035, .035, 6, 1, 1); L.cyl([-1.1, 1.9, -.7], [-1.1, 1.9, .7], .035, .035, 6, 1, 1);
    for (const [x, z] of [[1.2, .78], [1.2, -.78], [-1.25, .78], [-1.25, -.78]]) { L.col(.06, .06, .06, 0); L.cyl([x, .42, z - .13], [x, .42, z + .13], .42, .42, 14, 4, .3, true); L.col(.5, .5, .46, 0); L.cyl([x, .42, z - .145], [x, .42, z + .145], .2, .2, 10, 1, .3, true); }
    D.col(.35, .22, .16, 0); for (const s of [.38, -.38]) { D.box(-.35, .95, s, .55, .14, .5, 1); D.box(-.65, 1.05, s, .12, .6, .5, 1); } D.col(.25, .25, .25, 0); D.box(.62, 1.0, 0, .2, .25, 1.4, 1);
    if (o.lamp) { E.col(...o.lamp, 0); for (const s of [1, -1]) { E.cyl([1.68, .84, .56 * s], [1.72, .84, .56 * s], .1, .1, 10, 1, 1, true); } }
  },
  landmarkJobs() {
    const r = RNG(31), J = [], T = (m, x, z) => this.geo(m, x, z);
    /* --- jip rusak & jalan putus --- */
    J.push(() => { const [x, z] = this.LM.jip, y = this.H(x, z), yaw = -1.25; this.jeepP = [x, y, z, yaw]; this.buildJeep(m => { const g = T(m, x, z); g.at(x, y - .04, z, yaw, 1); return g; }, {}); for (const m of ['logam', 'kain', 'nyala']) T(m, x, z).id(); const c = Math.cos(yaw), s = Math.sin(yaw); for (let i = -2; i < 3; i++) this.addC(x + c * i * .75, z + s * i * .75, .85, false); this.hood = [x + c * 1.75, y + 1, z + s * 1.75];
      const g = T('stiker', x, z); g.col(1, 1, 1, 0); this.decal(g, 0, [x - 2.8, y + .03, z + 3.2], [1.8, 0, 0], [0, 0, -1.8]); this.sign(4.2, 50, -1.9, 2); this.sign(-3.4, 12, -1.2, 7); });
    /* --- pos jaga --- */
    J.push(() => {
      const [x, z] = this.LM.pos, y = this.H(x, z) + .02, W = T('kayu', x, z), M = T('logam', x, z), a = x - 3, b = x + 3, c = z - 2.4, d = z + 2.4, h = 2.6, t = .14; W.col(.8, .78, .72, 0);
      W.box(x, y - .1, z, 6.2, .12, 5, .5); this.wall(W, a, b, c, c + t, y, h); this.wall(W, a, a + t, c, d, y, h); this.wall(W, a, x - .6, d - t, d, y, h); this.wall(W, x + .6, b, d - t, d, y, h); W.box(x, y + 2.1, d - t / 2, 1.2, .5, t, .5);
      this.wall(W, b - t, b, c, z - .9, y, h); this.wall(W, b - t, b, z + .9, d, y, h); this.wall(W, b - t, b, z - .9, z + .9, y, 1.05, .5, false); W.box(b - t / 2, y + 2.05, z, t, .55, 1.8, .5);
      M.col(.45, .42, .38, 0); M.box(x, y + h, z, 6.8, .1, 5.6, .4); W.col(.6, .55, .5, 0); W.box(x - 1.9, y + .72, z - 1.7, 1.8, .07, .9, .8); for (const [i, j] of [[-2.7, -2.0], [-1.1, -2.0], [-2.7, -1.35], [-1.1, -1.35]]) W.box(x + i, y, z + j, .07, .72, .07, 1); this.box(x - 2.8, x - 1, z - 2.15, z - 1.25, false); W.box(x + 2.3, y, z - 1.8, .9, 1.9, .5, .7); this.box(x + 1.85, x + 2.75, z - 2.05, z - 1.55, true);
      M.col(.2, .22, .2, 0); M.box(x - 2.3, y + .79, z - 1.8, .45, .3, .3, 1); const q = T('stiker', x, z); q.col(1, 1, 1, 0); this.decal(q, 0, [x - 1.2, y + .025, z + 1.6], [2, 0, 0], [0, 0, -2]); this.decal(q, 5, [x - 1.5, y + 1.0, c + t + .01], [.5, 0, 0], [0, .5, 0]); this.decal(q, 7, [x + 1, y + 1.1, d + .01], [1.3, 0, 0], [0, 1.3, 0]); this.decal(q, 1, [x - 2.6, y + .6, d + .012], [1.7, 0, 0], [0, 1.7, 0]);
      this.shelters.push({ x0: a, x1: b, z0: c, z1: d, peek: [b + .2, z, Math.PI], id: 'pos' }); this.lampP = [x + .3, y + 2.3, z]; const E = T('nyala', x, z); E.col(1, .75, .4, 0); E.sphere(x + .3, y + 2.4, z, .06, 6, 1); M.cyl([x + .3, y + 2.42, z], [x + .3, y + 2.6, z], .012, .012, 4, 1, 1);
      this.spots.push({ kind: 'part', lm: 'pos', p: [x + 2.3, y + 1.93, z - 1.8], low: [x + 1.2, y + .03, z - 1.6] }, { kind: 'part', lm: 'pos', p: [x - 1.4, y + .8, z - 1.7] }, { kind: 'flare', p: [x - 2.6, y + .02, z + 1.4] }); this.note(0, x - 1.95, y + .795, z - 1.45, 1.4);
    });
    /* --- bus wisata --- */
    J.push(() => {
      const [x, z] = this.LM.bus, y = this.H(x, z) + .08, M = T('logam', x, z), D = T('kain', x, z), a = x - 5, b = x + 5, c = z - 1.3, d = z + 1.3; const P = [.60, .52, .20]; M.col(...P, 0);
      M.box(x, y + .32, z, 10, .12, 2.6, .4); for (const s of [c, d - .08]) { this.wall(M, a, b, s, s + .08, y + .35, .85, .5, false); M.box(x, y + 2.15, s + .04, 10, .35, .08, .5); for (let i = 0; i < 6; i++) M.box(a + .1 + i * 1.96, y + 1.15, s + .04, .16, 1.05, .08, .5); }
      M.box(x, y + 2.45, z, 10.1, .09, 2.7, .4); this.wall(M, b - .1, b, c, d, y + .35, .95, .5, false); M.box(b - .05, y + 2.15, z, .1, .35, 2.6, .5); this.wall(M, a, a + .1, c, z - .55, y + .35, 1.8, .5, false); this.wall(M, a, a + .1, z + .55, d, y + .35, 1.8, .5, false); M.box(a - .4, y + .1, z, .7, .16, 1.0, .5);
      M.col(.07, .07, .07, 0); for (const [i, s] of [[-3.3, c], [-3.3, d], [3.2, c], [3.2, d]]) M.cyl([x + i, y + .3, s - .14], [x + i, y + .3, s + .14], .46, .46, 14, 4, .3, true); D.col(.42, .16, .13, 0); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { if (i === 2 && s > 0) continue; D.box(x - 3 + i * 1.45, y + .42, z + s * .94, .5, .42, .56, 1); D.box(x - 3.28 + i * 1.45, y + .5, z + s * .94, .12, .95, .56, 1); this.box(x - 3.35 + i * 1.45, x - 2.75 + i * 1.45, Math.min(z + s * .66, z + s * 1.22), Math.max(z + s * .66, z + s * 1.22), false); }
      const q = T('stiker', x, z); q.col(1, 1, 1, 0); this.decal(q, 1, [x - 1, y + .4, d + .006], [2.6, 0, 0], [0, 1.6, 0]); this.decal(q, 0, [x - .8, y + .45, z + .8], [1.6, 0, 0], [0, 0, -1.6]); this.decal(q, 5, [x + 1.8, y + .75, d + .007], [.45, 0, 0], [0, .45, 0]); this.decal(q, 7, [x - 3.6, y + .42, d + .008], [1.5, 0, 0], [0, .8, 0]);
      this.shelters.push({ x0: a, x1: b, z0: c, z1: d, floor: y + .45, id: 'bus' }); this.busP = [x, y, z];
      this.spots.push({ kind: 'part', lm: 'bus', p: [x + 4.2, y + .46, z + .2] }, { kind: 'part', lm: 'bus', p: [x + .1, y + .46, z + .85] }, { kind: 'flare', p: [x + 2.1, y + .86, z - .8] }); this.note(1, x - 1.55, y + .86, z - .8, .4);
    });
    /* --- menara radio --- */
    J.push(() => {
      const [x, z] = this.LM.menara, y = this.H(x, z), M = T('logam', x, z), C = T('beton', x, z); M.col(.55, .2, .16, 0); const H = 17, w = (h) => 1.5 * (1 - h / H * .75); for (let h = 0; h < H; h += 2) { const a = w(h), b = w(h + 2), P = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; if (h === 8) M.col(.6, .58, .55, 0); for (let k = 0; k < 4; k++) { const p = P[k], q = P[(k + 1) % 4]; M.cyl([x + p[0] * a, y + h, z + p[1] * a], [x + p[0] * b, y + h + 2, z + p[1] * b], .055, .05, 5, 1, 1); M.cyl([x + p[0] * a, y + h, z + p[1] * a], [x + q[0] * b, y + h + 2, z + q[1] * b], .028, .028, 4, 1, 1); M.cyl([x + p[0] * a, y + h, z + p[1] * a], [x + q[0] * a, y + h, z + q[1] * a], .028, .028, 4, 1, 1); } }
      for (const [i, j] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { C.col(1, 1, 1, 0); C.box(x + i * 1.5, y - .2, z + j * 1.5, .6, .45, .6, .5); this.addC(x + i * 1.5, z + j * 1.5, .36, false); } this.towerTop = [x, y + H + .3, z];
      C.box(x - 4.4, y - .1, z + 1.5, 1.8, 1.9, 1.5, .5); this.box(x - 5.3, x - 3.5, z + .75, z + 2.25); M.col(.4, .42, .4, 0); M.box(x - 3.44, y + .3, z + 1.5, .06, 1.2, .8, 1); const q = T('stiker', x, z); q.col(1, 1, 1, 0); this.decal(q, 0, [x - 3.4, y + .4, z + 2.1], [0, 0, -1.2], [0, 1.2, 0]); this.bones(x + 3.4, z - 2.4, r, 9, 1);
      this.spots.push({ kind: 'part', lm: 'menara', p: [x - .1, y + .04, z + .2] }, { kind: 'part', lm: 'menara', p: [x - 4.4, y + .03, z + 2.9] }, { kind: 'flare', p: [x + 1.7, y + .27, z - 1.4] }); this.note(2, x - 4.2, y + 1.81, z + 1.5, 0);
      this.culvert(x - 6, z - 6.5, .5, r);
    });
    /* --- pagar jebol --- */
    J.push(() => {
      const [x, z] = this.LM.pagar, M = T('logam', x, z), C = T('beton', x, z); for (let i = -4; i < 5; i++) { const px = x - 4 + Math.abs(i) * .3, pz = z + i * 3.1, br = Math.abs(i) < 1.5, y = this.H(px, pz); C.col(.9, .9, .88, 0); if (br) { C.cyl([px, y - .2, pz], [px + 1.1, y + 1.0, pz + .5], .22, .19, 7, 1, 1, true); C.cyl([px + 1.6, y + .15, pz + .3], [px + 5.2, y + .35, pz + 1.0 * i], .2, .2, 7, 1, 3, true); this.addC(px + .3, pz, .4, false); } else { C.cyl([px, y - .3, pz], [px, y + 5.5, pz], .22, .18, 8, 1, 5, true); this.addC(px, pz, .3); }
        if (i < 4) { const nx = x - 4 + Math.abs(i + 1) * .3, nz = z + (i + 1) * 3.1, ny = this.H(nx, nz), b2 = br || Math.abs(i + 1) < 1.5; for (let k = 0; k < 8; k++) { M.col(.42, .4, .38, 0); const h = .5 + k * .64; if (b2) { if (k % 2) continue; const s = Math.abs(i) < 1.5 ? 1 : 0; M.cyl(s ? [nx, ny + h, nz] : [px, y + h, pz], [px + 1.5 + r() * 2.6, y + .1 + r() * .9, pz + 1.5 + (r() - .5) * 2], .014, .014, 3, 1, 1); } else M.cyl([px, y + h, pz], [nx, ny + h, nz], .014, .014, 3, 1, 1); } if (!b2) this.box(Math.min(px, nx) - .1, Math.max(px, nx) + .1, pz, nz, false); } }
      this.sparkP = [x - 2.2, this.H(x, z) + 1.1, z + 2.6]; const y = this.H(x, z); this.sign(x + 3.2, z + 4.5, .6, 3); const q = T('stiker', x, z); q.col(1, 1, 1, 0); this.decal(q, 6, [x - .6, y + .05, z + 1], [0, 0, -2], [2, 0, 0]); this.decal(q, 0, [x + 1.6, y + .05, z - 1], [1.7, 0, 0], [0, 0, -1.7]); this.ribcage(x + 3, z - 4.2, .7, .9);
      this.spots.push({ kind: 'part', lm: 'pagar', p: [x + 2.6, y + .04, z - 3.0] }, { kind: 'part', lm: 'pagar', p: [x + .4, y + .04, z + 3.8] }, { kind: 'flare', p: [x + 3.4, y + .02, z + 1.0] }); this.note(3, x + 2.0, y + .05, z - .4, 2); this.culvert(x + 7.5, z + 6.5, 2.2, r);
    });
    /* --- sarang --- */
    J.push(() => {
      const [x, z] = this.LM.sarang, y = this.H(x, z), K = T('kulit', x, z), D = T('daun', x, z), B2 = T('tulang', x, z); K.col(.75, .68, .6, 0); for (let i = 0; i < 90; i++) { const a = r() * TAU, d = 2.5 + (r() - .5) * 1.1, h = r() * .75 * (1 - Math.abs(d - 2.5) / .7), q = a + 1.57 + (r() - .5) * .9, l = .7 + r() * .9, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; K.cyl([px - Math.cos(q) * l / 2, y + h, pz - Math.sin(q) * l / 2], [px + Math.cos(q) * l / 2, y + h + (r() - .5) * .3, pz + Math.sin(q) * l / 2], .04 + r() * .05, .025, 4, .5, 1); }
      for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r() * 2.2; D.col(.5, .42, .28, 0); this.frond(D, x + Math.cos(a) * d, y + .08, z + Math.sin(a) * d, r() * TAU, 1.1, .7, .15, .3, 0, 0, 2); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = .95 + (i % 2) * .4, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; B2.col(.52, .50, .42, 0); if (i === 2 || i === 5) { for (let k = 0; k < 7; k++) { const g = k / 7 * TAU; B2.cyl([px + Math.cos(g) * .17, y + .05, pz + Math.sin(g) * .17], [px + Math.cos(g) * .2, y + .2 + r() * .22, pz + Math.sin(g) * .2], .08, .012, 4, 1, 1); } } else B2.sphere(px, y + .27, pz, .21, 12, 1.5, 1.45); }
      this.addC(x, z, .01, false); this.ribcage(x + 5, z + 2.6, 2.1, 1.25); this.bones(x - 3.8, z + 3, r, 16, 1.3); this.bones(x + 1.6, z + 4.6, r, 12, 1); this.skullman(x - 1.7, y + .05, z + 4.2, 1.2); this.skullman(x - 3.4, y + .08, z + 2.5, .4); const q = T('stiker', x, z); q.col(1, 1, 1, 0); this.decal(q, 0, [x - 3, y + .05, z + 5], [2.4, 0, 0], [0, 0, -2.4]); this.decal(q, 6, [x + 2.4, y + .05, z + 6.6], [2, 0, 0], [0, 0, -2]);
      this.spots.push({ kind: 'part', lm: 'sarang', p: [x, y + .1, z] }, { kind: 'flare', p: [x - 4.5, y + .03, z + 4.6] }); this.note(4, x - 1.3, y + .06, z + 4.5, .9); this.culvert(x - 8.5, z + 6, 1.1, r);
    });
    J.push(() => { this.culvert(9, -8, .2, r); });
    return J;
  },
  /* pipa beton: tempat T-Rex tidak bisa menjangkau */
  culvert(x, z, yaw, r) { const g = this.geo('beton', x, z), y = this.H(x, z) + .95, c = Math.cos(yaw), s = Math.sin(yaw), L = 2.9; g.col(.95, .95, .92, 0); const a = [x - c * L, y, z - s * L], b = [x + c * L, y, z + s * L]; g.cyl(a, b, 1.32, 1.32, 16, 4, 3); const i0 = g.i.length, n0 = g.n; g.col(.5, .5, .48, 0); g.cyl(b, a, 1.14, 1.14, 16, 4, 3); for (let i = i0; i < g.i.length; i += 3) { const t = g.i[i + 1]; g.i[i + 1] = g.i[i + 2]; g.i[i + 2] = t; } for (let k = n0; k < g.n; k++) { g.v[k * 15 + 3] *= -1; g.v[k * 15 + 4] *= -1; g.v[k * 15 + 5] *= -1; }
    for (const [e, d] of [[a, -1], [b, 1]]) for (let i = 0; i < 16; i++) { const p = i / 16 * TAU, q = (i + 1) / 16 * TAU, V = (t, R) => [e[0] - s * Math.cos(t) * R, e[1] + Math.sin(t) * R, e[2] + c * Math.cos(t) * R], A = V(p, 1.14), B2 = V(p, 1.32), C = V(q, 1.32), D = V(q, 1.14), n = g.n; g.col(1, 1, .97, 0); for (const v of [A, B2, C, D]) g.vert(v[0], v[1], v[2], c * d, 0, s * d, -s, 0, c, v[2], v[1]); d < 0 ? g.i.push(n, n + 2, n + 1, n, n + 3, n + 2) : g.i.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    for (let t = -L; t <= L; t += .5) for (const w of [1, -1]) this.addC(x + c * t - s * w * 1.42, z + s * t + c * w * 1.42, .3, false); this.shelters.push({ x, z, c, s, L, id: 'pipa', floor: y - 1.05 }); },
  sign(x, z, yaw, id) { const g = this.geo('kayu', x, z), q = this.geo('stiker', x, z), y = this.H(x, z), c = Math.cos(yaw), s = Math.sin(yaw); g.col(.7, .66, .6, 0); g.at(x, y, z, yaw, 1); g.box(0, -.2, -.5, .09, 2.1, .09, 1); g.box(0, -.2, .5, .09, 2.1, .09, 1); g.box(.05, .95, 0, .04, .95, 1.4, 1); g.id(); q.at(x, y, z, yaw, 1); q.col(1, 1, 1, 0); this.decal(q, id, [.075, .72, .66], [0, 0, -1.32], [0, 1.4, 0]); q.id(); this.addC(x, z, .3, false); },
  shelterAt(x, z) { for (const s of this.shelters) { if (s.c !== undefined) { const dx = x - s.x, dz = z - s.z, u = dx * s.c + dz * s.s, w = -dx * s.s + dz * s.c; if (Math.abs(u) < s.L - .25 && Math.abs(w) < 1.15) return s; } else if (x > s.x0 + .15 && x < s.x1 - .15 && z > s.z0 && z < s.z1) return s; } return null; },
  shelters: [],
  floorAt(x, z) { const h = this.H(x, z), s = this.shelterAt(x, z); if (s && s.floor !== undefined) return Math.max(h, s.floor); return h; },

  /* -------------------- JALAN PELARIAN (x mulai 600) -------------------- */
  X0: 600, RL: 1420, obst: [],
  roadZ(x) { const u = x - this.X0, k = smooth(20, 140, u) * smooth(this.RL + 20, this.RL - 120, u); return k * (Math.sin(u * .0125) * 20 + Math.sin(u * .031 + 1) * 7); },
  roadA(x) { return Math.atan2(this.roadZ(x + 1) - this.roadZ(x - 1), 2); },
  roadH(x, z) { const d = Math.abs(z - this.roadZ(x)), u = Math.sin(x * .021) * 1.1 + Math.sin(x * .057) * .4; return u + (this.n(x, z, .4) - .5) * .12 + (smooth(4.2, 15, d) * (1.2 + 3.6 * this.n(x, z, .06)) + smooth(14, 34, d) * 5) * smooth(this.X0 + this.RL + 2, this.X0 + this.RL - 6, x); },
  roadJobs() {
    const J = [], r = RNG(404), C = this.CH; J.push(() => { this.zone = 'jalan'; }); const N0 = Math.ceil((this.RL + 100) / C), of = [-34, -24, -16, -11, -7.5, -5.2, -3.6, -1.8, 0, 1.8, 3.6, 5.2, 7.5, 11, 16, 24, 34];
    for (let q = -3; q < N0; q += 4) J.push(() => { for (let k = q; k < Math.min(N0, q + 4); k++) {
      const xs = this.X0 + k * C, g = this.geo('tanah', xs + 1, 1), m = this.geo('lumpur', xs + 1, 1), b = g.n, w = of.length, st = 4;
      for (let i = 0; i <= C; i += st) for (let j = 0; j < w; j++) { const x = xs + i, z = this.roadZ(x) + of[j], h = this.roadH(x, z), nx = this.roadH(x - 1, z) - this.roadH(x + 1, z), nz = this.roadH(x, z - 1) - this.roadH(x, z + 1), l = 1 / Math.sqrt(nx * nx + nz * nz + 4), t = .7 + this.n(x, z, .3) * .5; g.c = [t, t * 1.03, t * .95, 0]; g.vert(x, h - (Math.abs(of[j]) < 4 ? .08 : 0), z, nx * l, 2 * l, nz * l, 2 * l, -nx * l, 0, x * .32, -z * .32); }
      const n = C / st; for (let i = 0; i < n; i++) for (let j = 0; j < w - 1; j++) { const a = b + i * w + j; g.i.push(a, a + 1, a + w + 1, a, a + w + 1, a + w); }
      const b2 = m.n, ro = [-4, -3.2, -1.6, 0, 1.6, 3.2, 4]; for (let i = 0; i <= C; i += 2) for (let j = 0; j < 7; j++) { const x = xs + i, z = this.roadZ(x) + ro[j], e = j === 0 || j === 6 ? .55 : 1; m.c = [1.0 * e, .95 * e, .9 * e, 0]; m.vert(x, this.roadH(x, z) + (e < 1 ? -.05 : .02), z, 0, 1, 0, 1, 0, 0, x * .25, -ro[j] * .25); }
      for (let i = 0; i < C / 2; i++) for (let j = 0; j < 6; j++) { const a = b2 + i * 7 + j; m.i.push(a, a + 1, a + 8, a, a + 8, a + 7); }
      for (let i = 0; i < 13; i++) { const x = xs + r() * C, s = r() > .5 ? 1 : -1, z = this.roadZ(x) + s * (6 + Math.pow(r(), 1.4) * 21); if (x < this.X0 + this.RL - 4) this.tree(x, z, r, true); } for (let i = 0; i < 22; i++) { const x = xs + r() * C, z = this.roadZ(x) + (r() > .5 ? 1 : -1) * (4.7 + r() * 11); if (x < this.X0 + this.RL - 3) this.fern(x, z, .8 + r() * .8, r); } for (let i = 0; i < 16; i++) { const x = xs + r() * C, z = this.roadZ(x) + (r() > .5 ? 1 : -1) * (4.3 + r() * 6); if (x < this.X0 + this.RL - 3) this.grass(x, z, .6 + r() * .6, r); }
      if (k % 4 === 1) { const x = xs + 3, z = this.roadZ(x) + 5; this.sign(x, z, Math.PI, [2, 3, 7][(k >> 2) % 3]); }
    } });
    /* rintangan: selalu ada celah >= 3 m */
    J.push(() => { let x = 105, last = 0; while (x < this.RL - 95) { const X = this.X0 + x, z0 = this.roadZ(X), t = r(), s = r() > .5 ? 1 : -1, g = this.geo('kulit', X, z0), b = this.geo('beton', X, z0), y = this.roadH(X, z0);
      if (t < .5) { g.col(.8, .75, .68, 0); const A = [X - .3, y + .32, z0 + s * 6], B2 = [X + .4, y + .42, z0 + s * .25]; g.cyl(A, B2, .42, .34, 9, 2, 3, true); for (let i = 0; i < 4; i++) { const f = r(), p = [lerp(A[0], B2[0], f), y + .5, lerp(A[2], B2[2], f)]; g.cyl(p, [p[0] + (r() - .5), p[1] + .8 + r() * .5, p[2] + (r() - .5)], .08, .02, 5, .5, 1); } this.obst.push({ x: X, z0: Math.min(A[2], B2[2]), z1: Math.max(A[2], B2[2]), r: .5, k: 'batang' }); }
      else if (t < .8) { const z = z0 + s * r() * 2.2; b.col(.7, .72, .68, 0); b.sphere(X, y + .3, z, .85, 9, 2, .8); b.sphere(X + .7, y + .1, z + .5, .5, 8, 2, .8); this.obst.push({ x: X, z0: z - .6, z1: z + .7, r: .8, k: 'batu' }); }
      else { this.zone = 'jalan'; const L = this.geo('logam', X, z0), z = z0 + s * 1.9; L.at(X, y, z, .4 * s, 1); L.col(.3, .32, .3, 0); L.box(0, .1, 0, 3.6, .7, 1.6, .5); L.box(-.2, .8, 0, 1.8, .6, 1.4, .5); L.id(); this.obst.push({ x: X, z0: z - .8, z1: z + .8, r: 1.7, k: 'bangkai' }); }
      last = s; x += lerp(46, 30, x / this.RL) + r() * 20; } });
    /* gerbang & terowongan */
    J.push(() => { const X = this.X0 + this.RL, z = this.roadZ(X), y = this.roadH(X, z), C2 = this.geo('beton', X, z), M = this.geo('logam', X, z); this.gateP = [X, y, z]; C2.col(.9, .9, .86, 0); C2.box(X + 1.5, y - 1, z - 14, 3, 11, 19, .3); C2.box(X + 1.5, y - 1, z + 14, 3, 11, 19, .3); C2.box(X + 1.5, y + 5.2, z, 3, 4.8, 9.2, .3); for (const s of [1, -1]) for (let q = 0; q < 4; q++) C2.box(X + 14 + q * 23, y - 1, z + s * 5.2, 23, 7, 1.4, .3); for (let q = 0; q < 4; q++) C2.box(X + 14 + q * 23, y + 5.2, z, 23, .6, 11, .3); C2.box(X + 95, y - 1, z, 1, 7, 11, .3); const E = this.geo('nyala', X, z); E.col(1, .25, .1, 0); for (const s of [1, -1]) E.sphere(X - .2, y + 5.6, z + s * 3.6, .18, 8, 1); E.col(.9, .85, .7, 0); for (let i = 0; i < 4; i++) E.box(X + 6 + i * 7, y + 5.05, z, 1.2, .08, .2, 1); const q = this.geo('stiker', X, z); q.col(1, 1, 1, 0); this.decal(q, 3, [X - .02, y + 5.9, z - 1.6], [0, 0, 3.2], [0, 3.2, 0]); });
    return J;
  },
  finalize(R) { const a = []; for (const g of this.chunks.values()) { if (!g.n || g.done) continue; g.done = 1; a.push(() => { const m = R.add(g, g.mat); m.zone = g.zone; if (g.mat === 'daun') m.maxD = 34; if (g.mat === 'stiker') m.maxD = 24; m.hide = g.zone !== 'hutan'; g.v = g.i = null; }); } return a; },
  show(R, zone) { for (const m of R.stat) m.hide = m.zone !== zone; },
  /* objek kecil yang bisa diambil */
  partMesh(R, id) {
    const g = {}, mk = (m) => g[m] || (g[m] = new Geo()), L = mk('logam');
    if (id === 'aki') { L.col(.09, .09, .1, 0); L.box(0, 0, 0, .34, .22, .2, 2); L.col(.55, .1, .08, 0); L.cyl([.1, .22, 0], [.1, .27, 0], .022, .022, 7, 1, 1, true); L.col(.6, .6, .6, 0); L.cyl([-.1, .22, 0], [-.1, .27, 0], .022, .022, 7, 1, 1, true); L.col(.85, .7, .1, 0); L.box(0, .06, .101, .22, .09, .004, 1); }
    else if (id === 'bensin') { L.col(.60, .07, .05, 0); L.box(0, 0, 0, .34, .42, .16, 1.5); L.cyl([.12, .42, 0], [.17, .5, 0], .03, .025, 8, 1, 1, true); L.box(-.05, .42, 0, .18, .05, .04, 1); L.box(0, .1, .082, .22, .2, .01, 1); }
    else if (id === 'busi') { L.col(.75, .72, .66, 0); for (let i = 0; i < 4; i++) { const z = -.09 + i * .06; L.cyl([-.05, .03, z], [.03, .03, z], .012, .012, 7, 1, 1, true); L.cyl([.0, .03, z], [.02, .03, z], .02, .02, 6, 1, 1, true); } L.col(.25, .3, .2, 0); L.box(0, 0, 0, .2, .015, .28, 1); }
    else if (id === 'kunci') { L.col(.95, .85, .5, 0); L.cyl([0, .05, 0], [.11, .05, .0], .009, .009, 6, 1, 1, true); L.box(.09, .02, 0, .03, .03, .01, 1); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = (i + 1) / 10 * TAU; L.cyl([-.04 + Math.cos(a) * .04, .05 + Math.sin(a) * .04, 0], [-.04 + Math.cos(b) * .04, .05 + Math.sin(b) * .04, 0], .009, .009, 5, 1, 1); } L.col(.6, .08, .06, 0); L.box(-.13, .02, 0, .08, .05, .02, 1); }
    else if (id === 'suar') { L.col(.75, .10, .06, 0); L.cyl([-.13, .025, 0], [.1, .025, 0], .022, .022, 8, 1, 1, true); L.col(.8, .75, .6, 0); L.cyl([.1, .025, 0], [.14, .025, 0], .024, .024, 8, 1, 1, true); }
    else if (id === 'catatan') { const s = mk('stiker'); s.col(1, 1, 1, 0); this.decal(s, 4, [-.17, .012, .17], [.34, 0, 0], [0, 0, -.34]); }
    return R.mesh(Object.entries(g).filter(e => e[1].n).map(([m, q]) => [q, m]));
  },
  cockpit(R) {
    const g = {}, mk = (m) => g[m] || (g[m] = new Geo()), L = mk('logam'), D = mk('kain'); L.col(.40, .34, .20, 0); L.box(1.35, .72, 0, 1.3, .28, 1.5, .6); L.box(1.4, 1.0, 0, .9, .035, .5, .6); L.col(.2, .17, .11, 0); L.box(1.3, .85, .85, 1.2, .1, .3, .6); L.box(1.3, .85, -.85, 1.2, .1, .3, .6);
    D.col(.16, .15, .15, 0); D.box(.60, .78, 0, .22, .30, 1.6, 1); L.col(.07, .07, .07, 0); for (const s of [1, -1]) L.cyl([.68, 1.05, .80 * s], [.38, 1.82, .76 * s], .035, .035, 6, 1, 1); L.cyl([.38, 1.82, -.76], [.38, 1.82, .76], .04, .04, 6, 1, 1); L.cyl([.67, 1.08, -.8], [.67, 1.08, .8], .022, .022, 6, 1, 1);
    const E = mk('nyala'); E.col(.018, .032, .018, 0); E.cyl([.50, .98, -.36], [.485, .98, -.36], .055, .055, 10, 1, 1, true); E.cyl([.50, .98, -.20], [.485, .98, -.20], .04, .04, 10, 1, 1, true); return R.mesh(Object.entries(g).map(([m, q]) => [q, m]));
  },
  wheel(R) { const g = new Geo(); g.col(.13, .12, .12, 0); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, b = (i + 1) / 18 * TAU, P = (t) => [0, Math.cos(t) * .185, Math.sin(t) * .185]; g.cyl(P(a), P(b), .016, .016, 6, 1, 1); } for (const a of [0, 2.1, -2.1]) g.cyl([0, 0, 0], [0, -Math.cos(a) * .18, Math.sin(a) * .18], .016, .012, 5, 1, 1); g.sphere(0, 0, 0, .04, 8, 1); return R.mesh([[g, 'logam']]); },
  gateMesh(R) { const g = new Geo(); g.col(.45, .44, .42, 0); g.box(0, 0, 0, .3, 5.4, 9, .4); g.col(.65, .52, .12, 0); for (let i = 0; i < 5; i++) g.box(-.18, .6 + i, 0, .08, .16, 8.8, .5); return R.mesh([[g, 'logam']]); }
};
