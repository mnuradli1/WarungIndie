'use strict';
/* ============================================================================
   TROODON dan INDUK  (butuh engine.js dan theropod.js)

   buildTroodon(q)  q=1 biasa, q=2 ringan   -> {skin,J,eyes,mouth,gait,ts,r}
   buildInduk(q)    bentuk sama, 26 tulang yang sama, blind:true (tanpa mata)
   troodonVarian(def,i)  i=0..4 -> {skin,gait,s,ts}: warna, noda, dan mata lain
                    tanpa memahat ulang. Pakai s sebagai skala di M4.trs.
   troodonTexture(R,size)  kulit keriput berpori, untuk keduanya

   glow skin        0 sampai .02 saat biasa (pupil hitam), 1 sampai 2 saat mata memantul

   troodonPose(rig,o), semua boleh dikosongkan:
     t, phase, move, run, crouch, hy, hp, jaw, tail, neck, tilt, roll, lean, arm
     seed    angka per ekor supaya gerak kecilnya tidak serempak
     stare   0..1 kepala miring patah-patah, tubuh diam
     freeze  0..1 membeku: napas dan ayunan berhenti, hanya jari berkedut
     flinch  0..1 berpaling dari cahaya, tangan menutupi mata; flinchS = +1/-1 arah
     climb   0..1 menempel di dinding. Pada 1 bidang dinding ada di x = gait.wallX
             di depan titik asal, kaki sekitar gait.wallY di atasnya
     bite    0..1 seberapa jauh menerkam (0 biasa, 1 leher terulur, rahang lebar)
     reach   0..1 kedua tangan terulur ke depan (membuka, meraih, mencabut kabel)
     rear    0..1 dada menegak
   Khusus Induk:
     listen  0..1 berhenti, lubang telinga diarahkan ke hy
     roar    0..1 leher terulur dan rahang terbuka penuh
   ========================================================================== */

/* tabung halus lewat titik kendali {p,r,b:[tulang..],w:[bobot..]} */
function troTube(sk, ctl, seg, sub, color, x) {
  const P = [], n = ctl.length, g = (i) => ctl[clamp(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < sub; k++) {
    const f = k / sub, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), cr = (u, v, w, z) => .5 * (2 * v + (w - u) * f + (2 * u - 5 * v + 4 * w - z) * f * f + (3 * v - u - 3 * w + z) * f * f * f), W = {};
    b.b.forEach((q, j) => W[q] = (W[q] || 0) + (b.w ? b.w[j] : 1) * (1 - f)); if (f) c.b.forEach((q, j) => W[q] = (W[q] || 0) + (c.w ? c.w[j] : 1) * f);
    P.push({ p: [0, 1, 2].map(j => cr(a.p[j], b.p[j], c.p[j], d.p[j])), r: lerp(b.r, c.r, f), W });
  }
  const e = g(n - 1), W = {}; e.b.forEach((q, j) => W[q] = e.w ? e.w[j] : 1); P.push({ p: e.p, r: e.r, W });
  const base = sk.count, m = P.length; let u = null;
  for (let i = 0; i < m; i++) {
    const A = P[Math.max(i - 1, 0)].p, C = P[Math.min(i + 1, m - 1)].p, d = norm3([C[0] - A[0], C[1] - A[1], C[2] - A[2]]);
    if (!u) u = Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; u = norm3(cross3(cross3(d, u), d)); const w = cross3(d, u), q = P[i], s = Object.keys(q.W).map(Number).sort((a, b) => q.W[b] - q.W[a]).slice(0, 3), t = s.reduce((a, b) => a + q.W[b], 0);
    for (let k = 0; k <= seg; k++) { const a = k / seg * TAU, ca = Math.cos(a), sa = Math.sin(a), N3 = [u[0] * ca + w[0] * sa, u[1] * ca + w[1] * sa, u[2] * ca + w[2] * sa], p = [q.p[0] + N3[0] * q.r, q.p[1] + N3[1] * q.r, q.p[2] + N3[2] * q.r], c = color(p, N3, 1, i / (m - 1)); sk.v(p, N3, [c[0], c[1], c[2], c[7] === undefined ? .92 : c[7]], [c[3], 0, x || 0, c[5] === undefined ? 1 : c[5]], s, s.map(b => q.W[b] / t)); }
  }
  const S = seg + 1; for (let i = 0; i < m - 1; i++) for (let k = 0; k < seg; k++) { const a = base + i * S + k; sk.i.push(a, a + 1, a + S + 1, a, a + S + 1, a + S); }
}
/* duri murah bersisi tiga: gigi dan cakar kecil. two = dua ruas supaya bisa melengkung */
function troThorn(sk, p, dir, bend, len, rad, bone, c0, c1, x, two) {
  let d = norm3(dir), u = norm3(cross3(Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0], d)); const base = sk.count, R = two ? 2 : 1; let q = p;
  for (let r = 0; r < R; r++) {
    const t = r / R, w = cross3(d, u), rr = rad * (1 - t * .55), cc = c0.map((v, i) => lerp(v, c1[i], Math.min(t * 1.3, 1))); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU, n = [0, 1, 2].map(i => u[i] * Math.cos(a) + w[i] * Math.sin(a)); sk.v([q[0] + n[0] * rr, q[1] + n[1] * rr, q[2] + n[2] * rr], n, [cc[0], cc[1], cc[2], r ? 1 : .5], x, [bone], [1]); }
    q = [0, 1, 2].map(i => q[i] + d[i] * len / R); d = norm3([0, 1, 2].map(i => d[i] + bend[i] / R)); u = norm3(cross3(cross3(d, u), d));
  }
  const tip = sk.v(q, d, [c1[0], c1[1], c1[2], 1], x, [bone], [1]);
  if (two) for (let k = 0; k < 3; k++) { const a = base + k, b = base + (k + 1) % 3; sk.i.push(a, b, b + 3, a, b + 3, a + 3); }
  const o = base + (R - 1) * 3; for (let k = 0; k < 3; k++) sk.i.push(o + k, o + (k + 1) % 3, tip);
}
/* sehelai bulu basah: pita meruncing dua sisi. b,w = tulang pangkal */
function troFeather(sk, p, dir, nr, len, wid, droop, b, w, c0, c1, gl, tw, lo) {
  let d = norm3(dir), s = norm3(cross3(d, nr)); s = norm3([0, 1, 2].map(i => s[i] + nr[i] * (tw || 0))); const base = sk.count, X = [gl, 0, .5, .45]; let q = p.slice();
  const R = lo ? 1 : 2; for (let r = 0; r < R; r++) { const t = r / R, ww = wid * (r ? .8 : .55), c = c0.map((v, i) => lerp(v, c1[i], t)), n = norm3([0, 1, 2].map(i => nr[i] + d[i] * .3)); for (const k of [-1, 1]) sk.v([0, 1, 2].map(i => q[i] + s[i] * ww * k), norm3([0, 1, 2].map(i => n[i] + s[i] * k * .5)), [c[0], c[1], c[2], r ? 1 : .45], X, b, w); q = [0, 1, 2].map(i => q[i] + d[i] * len / R); d = norm3([d[0] + droop[0] / R, d[1] + droop[1] / R, d[2] + droop[2] / R]); }
  sk.v(q, nr, [c1[0], c1[1], c1[2], 1], X, b, w); const f = (a, b2, c) => sk.i.push(a, b2, c, a, c, b2);
  if (!lo) { f(base, base + 1, base + 3); f(base, base + 3, base + 2); } const o = base + (R - 1) * 2; f(o, o + 1, o + 2);
}
/* bulu rapat: satu segitiga pipih, pangkal gelap ujung abu, bertumpuk seperti genting */
function troScale(sk, p, d, n, len, wid, b, w, c0, c1, gl, jit) {
  d = norm3(d); const s = norm3(cross3(d, n)), X = [gl, 0, .5, .5], nr = norm3([0, 1, 2].map(i => n[i] + s[i] * jit - d[i] * .25)), A = [0, 1, 2].map(i => p[i] + n[i] * .002 + s[i] * wid), C = [0, 1, 2].map(i => p[i] + n[i] * .002 - s[i] * wid), T = [0, 1, 2].map(i => p[i] + d[i] * len + n[i] * len * .16);
  const a = sk.v(A, nr, [...c0, .5], X, b, w), c = sk.v(C, nr, [...c0, .5], X, b, w), t = sk.v(T, n, [...c1, 1], X, b, w); sk.i.push(a, t, c);
}
/* mata hewan malam: pupil melebar hampir penuh, iris tinggal cincin tipis kusam, urat darah di pinggir.
   Normal pupil sengaja dibalik dan ao-nya 0: senter tidak bisa menerangi dasarnya sehingga tetap hitam,
   sedangkan glow (tidak memakai normal) menyala penuh dari pupil seperti mata kucing. */
function troEye(sk, p, dir, r, bone, S, lo, sd) {
  const d = norm3(dir), u = norm3(cross3([0, 1, 0], d)), w = cross3(d, u), at = (a, b) => { const sa = Math.sin(a), ca = Math.cos(a), cb = Math.cos(b), sb = Math.sin(b); return [0, 1, 2].map(i => d[i] * ca + u[i] * sa * cb + w[i] * sa * sb); }, W = S + 1, PA = .69, base = sk.count;
  const pr = lo ? [0, PA] : [0, .30, .56, PA], ir = lo ? [PA, 1.0, 1.34] : [PA, .86, 1.03, 1.36], tie = (b, n) => { for (let j = 0; j < n - 1; j++) for (let k = 0; k < S; k++) { const a = b + j * W + k; if (j || b !== base) sk.i.push(a, a + W + 1, a + 1); sk.i.push(a, a + W, a + W + 1); } };
  const g = lo ? .36 : .50; for (const a of pr) for (let k = 0; k <= S; k++) { const n = at(a, k / S * TAU), e = lerp(1, .72, a / PA); sk.v([0, 1, 2].map(i => p[i] + n[i] * r), n.map(v => -v), [g * e, g * .96 * e, g * .60 * e, 0], [0, 1, 0, 0], [bone], [1]); }
  tie(base, pr.length); const b2 = sk.count;
  ir.forEach((a, j) => { for (let k = 0; k <= S; k++) { const n = at(a, k / S * TAU), f = .7 + .5 * troHash(k % S, 7 + j), t = j / (ir.length - 1), v = troHash(k % S, 19) > .55 ? 1 : 0, c = t < .3 ? [.52 * f, .39 * f, .13 * f] : t < .5 ? [.42 * f, .29 * f, .10 * f] : t < .9 ? [.13 * f, .08 * f, .04 * f] : v ? [.42, .06, .05] : [.40, .29, .24]; sk.v([0, 1, 2].map(i => p[i] + n[i] * r), n, [c[0], c[1], c[2], 1], [1, t < .3 ? .22 : 0, 0, 0], [bone], [1]); } });
  tie(b2, ir.length);
  /* kilap basah kecil di atas pupil */
  const hb = Math.PI / 2 - sd * .75, hn = at(.40, hb), q = lo ? 3 : 5, c0 = sk.v([0, 1, 2].map(i => p[i] + hn[i] * r * 1.012), hn, [.86, .88, .90, 1], [1, 0, 0, 0], [bone], [1]); for (let k = 0; k < q; k++) { const a = k / q * TAU, m = norm3([0, 1, 2].map(i => hn[i] + (u[i] * Math.cos(a) + w[i] * Math.sin(a) * .7) * .085)); sk.v([0, 1, 2].map(i => p[i] + m[i] * r * 1.012), m, [.55, .57, .60, 1], [1, 0, 0, 0], [bone], [1]); }
  for (let k = 0; k < q; k++) sk.i.push(c0, c0 + 1 + k, c0 + 1 + (k + 1) % q);
}
/* kelopak: cangkang kulit di atas bola mata, sisi dalam lebih rendah sehingga tatapannya dingin */
function troLid(sk, p, dir, r, bone, S, sd, col) {
  const d = norm3(dir), u = norm3(cross3([0, 1, 0], d)), w = cross3(d, u), base = sk.count, RG = [[0, 1.0], [.05, 1.10], [.24, 1.16], [.62, 1.03]];
  for (let j = 0; j < 4; j++) for (let k = 0; k <= S; k++) {
    const b = k / S * TAU, cb = Math.cos(b) * sd, sb = Math.sin(b), a0 = (sb > .01 ? Math.min(1.12, Math.asin(Math.min(1, (.50 - .17 * cb) / sb))) : 1.12 + sb * .16) + (troHash(k % S, 3) - .5) * .04, a = a0 + RG[j][0], q = r * RG[j][1], sa = Math.sin(a), ca = Math.cos(a), n = [0, 1, 2].map(i => d[i] * ca + u[i] * sa * Math.cos(b) + w[i] * sa * sb), m = j ? n : norm3([0, 1, 2].map(i => d[i] - n[i] * .3)), c = col(j / 3, p);
    sk.v([0, 1, 2].map(i => p[i] + n[i] * q), m, [c[0], c[1], c[2], j ? .9 : .55], [c[3], 0, .75, .8], [bone], [1]);
  }
  const W = S + 1; for (let j = 0; j < 3; j++) for (let k = 0; k < S; k++) { const a = base + j * W + k; sk.i.push(a, a + W + 1, a + 1, a, a + W, a + W + 1); }
}
/* selaput kerongkongan: terentang dari langit mulut (kepala) ke dasar rahang, menutup pandangan ke leher */
function troThroat(sk, h, H, K, x0, y0, x1, y1, z, dep) {
  const base = sk.count, C = 5, R = 5; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const t = r / (R - 1), u = c / (C - 1) * 2 - 1, m = Math.sin(t * Math.PI), d = (1 - u * u); sk.v(h(lerp(x0, x1, t) - dep * (m * .7 + d * .5), lerp(y0, y1, t), z * u), [.6, .5 - t, -u * .5], [.20 - .12 * m * d, .03, .035, .35 + .5 * Math.abs(u)], [0, 0, .5, .5], [H, K], [1 - t, t]); }
  for (let r = 0; r < R - 1; r++) for (let c = 0; c < C - 1; c++) { const a = base + r * C + c; sk.i.push(a, a + 1, a + C + 1, a, a + C + 1, a + C, a, a + C + 1, a + 1, a, a + C, a + C + 1); }
}
const troSides = (J) => { for (let i = 0; i < 4; i++) J[16 + i] = [J[12 + i][0], J[12 + i][1], -J[12 + i][2]]; for (let i = 0; i < 3; i++) J[23 + i] = [J[20 + i][0], J[20 + i][1], -J[20 + i][2]]; return J; };
const troFlip = b => b >= 20 && b < 23 ? b + 3 : b >= 12 && b < 16 ? b + 4 : b;

/* kulit gua: keriput halus searah, pori merinding, urat tipis */
function troodonTexture(R, size) {
  const B0 = new Uint8Array(size * size * 4), H = new Float32Array(size * size), G = new Float32Array(size * size);
  for (let y = 0, k = 0; y < size; y++) for (let x = 0; x < size; x++, k++) {
    const u = x / size, v = y / size, a = N.fbm(u, v, 5, 3), b = N.fbm(u, v + .37, 5, 3), wr = Math.abs(N.fbm(u + a * .10, v + b * .16, 10, 4) - .5) * 2, w2 = Math.abs(N.fbm(u + .5, v, 22, 3) - .5) * 2, w = N.worley((u + a * .04) * 34, (v + b * .04) * 34, 34), pore = smooth(.42, .05, w.f1), m = smooth(.40, .60, a);
    H[k] = clamp(.18 + smooth(0, .16, wr) * .42 + smooth(0, .22, w2) * .16 + pore * lerp(.10, .30, m) - .04 * N.vn(u * 128, v * 128, 128), 0, 1); G[k] = .35 + .65 * N.fbm(u + .2, v + .6, 7, 4);
  }
  R.nrm(B0, H, size, size, 3.0); for (let k = 0; k < size * size; k++) { B0[k * 4 + 2] = H[k] * 255; B0[k * 4 + 3] = clamp(G[k], 0, 1) * 255; } return R.tex(B0, size, size);
}

/* ============================== TROODON ==================================== */
function buildTroodon(q) {
  q = q || 1; const lo = q > 1.45, HX = .70, HY = 1.20, J = troSides([[0, .80, 0], [.11, .82, 0], [.30, .83, 0], [.47, .90, 0], [.575, .985, 0], [.632, 1.085, 0], [HX, HY, 0], [HX + .012, HY - .026, 0], [-.12, .81, 0], [-.38, .82, 0], [-.68, .80, 0], [-1.0, .77, 0], [0, .75, .085], [.18, .50, .11], [-.07, .27, .11], [.04, .035, .11], 0, 0, 0, 0, [.43, .79, .085], [.29, .665, .13], [.435, .56, .135], 0, 0, 0]);
  const sk = new Skin(), rnd = RNG(31), nz = (p, f) => N.n3(p[0] * f + 40, p[1] * f + 40, p[2] * f + 40), cq = 1 + (q - 1) * .62;
  /* kulit telanjang: pucat kelabu, urat ungu, debu batu bara di lipatan */
  const bare = (p, n, ao) => { const a = nz(p, 14), b = nz(p, 38), v = smooth(.60, .72, nz(p, 24)) * .6; let c = [.60 + a * .10, .55 + a * .08, .52 + a * .06]; c = [c[0] - v * .10, c[1] - v * .17, c[2] - v * .06]; const s = smooth(.42, .66, nz(p, 9)) * .55; c = c.map((x, i) => lerp(x, [.20, .19, .19][i], s) * (.45 + .55 * ao)); return [c[0], c[1], c[2], .40 + b * .3, 0, 1]; };
  /* badan di bawah bulu: hitam arang, kusut */
  const coat = (p, n, ao) => { const a = nz([p[0] * .5, p[1], p[2]], 30), b = bare(p, n, ao), be = smooth(-.35, -.85, n[1]) * smooth(.62, .70, p[1]) * .7; const c = [.10 + a * .10, .092 + a * .10, .098 + a * .095].map(x => x * (.45 + .55 * ao)); return [lerp(c[0], b[0], be), lerp(c[1], b[1], be), lerp(c[2], b[2], be), .10 + a * .12, 0, .9]; };
  let L = primList(); L.P(0, [-.10, .80, 0], [.10, .815, 0], .078, .086, .04, 1.2); L.P(1, [.10, .815, 0], [.30, .83, 0], .078, .112, .05, 1.2); L.P(2, [.30, .83, 0], [.47, .895, 0], .114, .062, .05, 1.2); L.P(8, [-.10, .81, 0], [-.40, .82, 0], .066, .036, .04, 1.1);
  L.S(12, 4, [0, .78, .062], [.165, .52, .105], .088, .038, .05, 1.2); L.S(12, 4, [-.06, .755, .06], [.07, .60, .09], .060, .030, .04); L.S(2, 0, [.38, .85, .055], [.43, .79, .080], .055, .034, .04); L.P(2, [.42, .80, 0], [.50, .90, 0], .04, .03, .05);
  vertebrae(L.l, [{ bone: 0, a: [-.10, .80, 0], b: [.10, .815, 0], r1: .078, r2: .086 }, { bone: 1, a: [.10, .815, 0], b: [.30, .83, 0], r1: .08, r2: .112 }], .05, .014, .018);
  sk.organ(L.l, .032 * (1 + (q - 1) * .42), .026, coat, { disp: (x, y, z) => .010 * Math.sin((x + (y - .8) * .5) * TAU / .058) * smooth(.12, .2, x) * smooth(.44, .36, x) * smooth(.04, .07, Math.abs(z)) + (N.n3(x * 18, y * 46, z * 46) - .5) * .016 });
  const bodyEnd = sk.count;
  /* leher dan ekor sebagai tabung */
  troTube(sk, [{ p: [.40, .86, 0], r: .066, b: [2] }, { p: [.49, .915, 0], r: .052, b: [2, 3], w: [.4, .6] }, { p: [.568, .978, 0], r: .036, b: [3, 4], w: [.5, .5] }, { p: [.608, 1.035, 0], r: .030, b: [4] }, { p: [.640, 1.095, 0], r: .029, b: [4, 5], w: [.5, .5] }, { p: [.664, 1.150, 0], r: .033, b: [5] }, { p: [.705, 1.212, 0], r: .038, b: [5, 6], w: [.25, .75] }], lo ? 6 : 9, lo ? 1 : 2, coat, .25);
  const neckEnd = sk.count;
  troTube(sk, [{ p: [-.30, .818, 0], r: .044, b: [8] }, { p: [-.40, .82, 0], r: .037, b: [8, 9], w: [.5, .5] }, { p: [-.54, .812, 0], r: .030, b: [9] }, { p: [-.69, .80, 0], r: .024, b: [9, 10], w: [.5, .5] }, { p: [-.85, .785, 0], r: .018, b: [10] }, { p: [-1.0, .77, 0], r: .013, b: [10, 11], w: [.5, .5] }, { p: [-1.16, .76, 0], r: .009, b: [11] }, { p: [-1.34, .765, 0], r: .002, b: [11] }], lo ? 5 : 7, lo ? 1 : 2, coat, .25);
  const tailEnd = sk.count;
  /* --- kepala --- */
  const h = (x, y, z) => [HX + x, HY + y, z], H = B.head, K = B.jaw, EC = [.090, .016, .0290], ER = .0290; L = primList();
  L.P(H, h(-.022, .012, 0), h(.035, .030, 0), .048, .056, .03, .98); L.P(H, h(.035, .026, 0), h(.125, .004, 0), .046, .031, .025, 1.1); L.P(H, h(.12, .002, 0), h(.245, -.010, 0), .0285, .0135, .02, 1.15);
  L.S(H, 0, h(.022, .060, .036), h(.122, .046, .030), .0125, .0105, .010); L.S(H, 0, h(.122, .046, .028), h(.158, .010, .021), .0100, .007, .010); L.S(H, 0, h(-.01, -.018, .034), h(.085, -.022, .036), .019, .0095, .014); L.S(H, 0, h(.08, -.021, .034), h(.24, -.021, .008), .0095, .0075, .010); L.P(H, h(-.03, .03, 0), h(-.055, .0, 0), .036, .03, .03);
  for (let i = 0; i < 5; i++) L.P(H, h(.145 + i * .02, .028 - i * .0042, 0), h(.15 + i * .02, .028 - i * .0042, 0), .005, .004, .006);
  L.S(H, 0, h(.046, .048, .040), h(.050, -.014, .044), .0135, .0130, .012); L.X(h(EC[0] + .010, EC[1], EC[2] + .017), .0325, .008); L.X(h(.232, .004, .014), .0052, .004, 1, 1, h(.220, .006, .013)); L.X(h(-.002, .012, .054), .008, .008); L.X(h(.165, .006, .036), .014, .014, 1, 1, h(.19, .003, .032));
  const lip = (x) => HY - .0275 + .016 * smooth(.13, .02, x - HX) + .0035 * Math.sin((x - HX) * 60), cell = .0096 * (1 + (q - 1) * .85);
  const face = (up) => (p, n, ao) => {
    const x = p[0] - HX, y = p[1] - HY, z = Math.abs(p[2]); let c = bare([p[0] * 1.8, p[1] * 1.8, p[2] * 1.8], n, ao);
    const de = Math.sqrt((x - EC[0]) ** 2 + (y - EC[1]) ** 2 + (z - EC[2]) ** 2), rim = smooth(ER + .010, ER + .001, de), hol = smooth(ER + .030, ER + .004, de), tear = smooth(.012, .002, Math.abs(z - .026 - (x - .1) * .05)) * smooth(.02, .0, y) * smooth(.085, .10, x) * smooth(.15, .11, x); /* kelopak merah lembap, bekas air mata */
    const back = smooth(.045, -.02, x - y * .5) * smooth(.0, .5, n[1] + .35); c = [lerp(c[0], .13, back * .9), lerp(c[1], .12, back * .9), lerp(c[2], .125, back * .9), c[3], 0, 1];
    c = [lerp(c[0], .15, hol * .85), lerp(c[1], .09, hol * .85), lerp(c[2], .10, hol * .85), c[3], 0, 1]; c = [lerp(c[0], .24, rim * .9), lerp(c[1], .055, rim * .9), lerp(c[2], .06, rim * .9), lerp(c[3], 1, rim), 0, 1]; const t2 = tear * .7; c = [lerp(c[0], .22, t2), lerp(c[1], .08, t2), lerp(c[2], .08, t2), lerp(c[3], 1, t2), 0, 1];
    const g = smooth(.011, .001, Math.abs(p[1] - lip(p[0]))) * smooth(.02, .05, x), bl = smooth(.46, .60, nz(p, 40)) * smooth(.07, .18, x) * smooth(-.004, -.022, y) * .85, ns = smooth(.185, .225, x) * smooth(-.02, -.004, y); c = [lerp(c[0], .19, bl), lerp(c[1], .028, bl), lerp(c[2], .025, bl), lerp(c[3], .95, bl), 0, 1]; c = [lerp(c[0], .12, ns), lerp(c[1], .105, ns), lerp(c[2], .105, ns), lerp(c[3], .8, ns), 0, 1]; c = [lerp(c[0], .30, g * .85), lerp(c[1], .09, g * .85), lerp(c[2], .09, g * .85), lerp(c[3], .95, g), 0, 1];
    const inn = (up ? smooth(-.5, -.9, n[1]) * smooth(lip(p[0]) + .010, lip(p[0]) + .001, p[1]) : smooth(.5, .85, n[1]) * smooth(.024, .012, z - .012 * (1 - x * 3))) * smooth(-.01, .03, x), dk = lerp(.3, 1, smooth(0, .2, x)); return [lerp(c[0], .28 * dk, inn), lerp(c[1], .07 * dk, inn), lerp(c[2], .08 * dk, inn), lerp(c[3], 1, inn), 0, lerp(1, .3, inn)];
  };
  const hd = (x, y, z) => (N.n3(x * 90, y * 90, z * 90) - .5) * .0035;
  sk.organ(L.l, cell, .01, face(1), { cut: (x, y, z) => lip(x) - y, cutK: .006, disp: hd, z: .5 });
  L = primList(); L.S(K, 0, h(.0, -.040, .034), h(.12, -.044, .024), .0145, .0115, .010); L.S(K, 0, h(.12, -.044, .024), h(.235, -.034, .007), .0115, .0085, .010); L.P(K, h(.04, -.047, 0), h(.20, -.041, 0), .011, .009, .02, .5);
  sk.organ(L.l, cell * 1.2, .01, face(0), { cut: (x, y, z) => y - lip(x) + .0025, cutK: .005, disp: hd, z: .5 });
  troThroat(sk, h, H, K, .040, -.012, .040, -.046, .033, .022);
  if (!lo) troTube(sk, [{ p: h(.03, -.037, 0), r: .010, b: [K] }, { p: h(.10, -.030, 0), r: .010, b: [K] }, { p: h(.17, -.028, 0), r: .007, b: [K] }, { p: h(.205, -.030, 0), r: .001, b: [K] }], 5, 1, () => [.26, .07, .085, .95, 0, .4], .5);
  /* gigi jarum tak beraturan yang tetap terlihat saat mulut tertutup */
  const GX = [.9, 0, 0, .1], G0 = [.28, .13, .08], G1 = [.80, .74, .58], row = (t) => { const x = lerp(.045, .243, t); return [x, lip(HX + x) - HY, t < .4 ? lerp(.036, .029, t * 2.5) : lerp(.029, .005, Math.pow((t - .4) / .6, 1.2))]; }, nt = lo ? 7 : 13;
  for (let i = 0; i < nt; i++) for (const s of [1, -1]) {
    const t = (i + .3 + rnd() * .4) / nt, a = row(t), l = (.011 + .013 * Math.sin(t * Math.PI * .95) * (.4 + rnd())) * (lo ? 1.3 : 1); troThorn(sk, h(a[0], a[1] + .004, a[2] * s), [-.12, -1, s * .30], [-.3, 0, -s * .2], l + .004, .0026 + l * .07, H, G0, G1, GX, !lo);
    if (i < nt - 1) { const u = (i + .7 + rnd() * .3) / nt, b = row(u), k = (.010 + .011 * Math.sin(u * Math.PI) * (.4 + rnd())) * (lo ? 1.3 : 1); troThorn(sk, h(b[0], b[1] - .008, b[2] * s * .92), [0, 1, s * .22], [-.3, 0, 0], k + .003, .0024 + k * .07, K, G0, G1, GX, !lo); }
  }
  for (let i = 0; i < (lo ? 0 : 5); i++) { const a = row(.3 + rnd() * .65), s = rnd() > .5 ? 1 : -1; troThorn(sk, h(a[0], a[1] - .002, a[2] * s), [0, -1, 0], [0, 0, 0], .018 + rnd() * .045, .0012, H, [.5, .45, .43], [.6, .56, .53], [1, .03, 0, 0]); }
  const eye0 = sk.count; for (const s of [1, -1]) troEye(sk, h(EC[0], EC[1], EC[2] * s), [.84, .0, .54 * s], ER, H, lo ? 10 : 18, lo, s); const eye1 = sk.count; for (const s of [1, -1]) troLid(sk, h(EC[0], EC[1], EC[2] * s), [.84, .0, .54 * s], ER, H, lo ? 10 : 18, s, (t) => [lerp(.26, .20, t), lerp(.055, .13, t), lerp(.055, .13, t), lerp(1, .45, t)]);
  /* --- satu sisi tungkai, lalu dicerminkan --- */
  const v0 = sk.count, i0 = sk.i.length, sg = lo ? 5 : 7, F = B.ft;
  const limb = (p, n) => { const c = bare(p, n, 1), d = smooth(.16, .02, p[1]) * .55, bl = smooth(.5, .66, nz(p, 26)) * (p[0] > .5 ? 1 : 0), up = smooth(.42, .52, p[1]) * (p[0] < .25 ? 1 : smooth(.60, .74, p[1])), k = coat(p, n, 1); let r = [0, 1, 2].map(i => lerp(c[i] * (1 - d), k[i], up)); r = [lerp(r[0], .24, bl * .8), lerp(r[1], .03, bl * .8), lerp(r[2], .03, bl * .8)]; return [r[0], r[1], r[2], lerp(c[3], .95, bl), 0, 1]; };
  troTube(sk, [{ p: [.13, .56, .10], r: .046, b: [12] }, { p: [.178, .50, .11], r: .040, b: [12, 13], w: [.5, .5] }, { p: [.115, .435, .112], r: .035, b: [13] }, { p: [.02, .35, .11], r: .021, b: [13] }, { p: [-.066, .272, .11], r: .0205, b: [13, 14], w: [.5, .5] }, { p: [-.03, .19, .11], r: .0135, b: [14] }, { p: [.012, .10, .11], r: .0135, b: [14] }, { p: [.042, .042, .11], r: .019, b: [14, F], w: [.4, .6] }, { p: [.062, .030, .11], r: .014, b: [F] }], sg, lo ? 1 : 2, limb, .5);
  const toes = [[.165, .140], [.180, .104]], C0 = [.05, .045, .045], C1 = [.24, .21, .18], CX = [.95, 0, 0, .1];
  for (const [x, z] of toes) { troTube(sk, [{ p: [.045, .032, .11], r: .015, b: [F] }, { p: [.095, .036, lerp(.11, z, .5)], r: .0095, b: [F] }, { p: [.125, .022, lerp(.11, z, .8)], r: .0115, b: [F] }, { p: [x, .012, z], r: .006, b: [F] }], lo ? 4 : 5, 1, limb, .5); troThorn(sk, [x - .004, .012, z], [1, .25, 0], [0, -1.2, 0], .040, .0062, F, C0, C1, CX, true); }
  troTube(sk, [{ p: [.045, .035, .10], r: .012, b: [F] }, { p: [.075, .058, .082], r: .010, b: [F] }, { p: [.088, .070, .078], r: .008, b: [F] }], 4, 1, limb, .5); troThorn(sk, [.082, .066, .078], [.5, 1, -.1], [1.9, -2.2, 0], .085, .0095, F, C0, C1, CX, true);
  /* lengan kurus, tangan dengan buku jari menonjol: dua jari panjang dan satu ibu jari */
  troTube(sk, [{ p: [.425, .80, .072], r: .038, b: [2, 20], w: [.6, .4] }, { p: [.385, .755, .10], r: .027, b: [20] }, { p: [.29, .665, .13], r: .021, b: [20, 21], w: [.5, .5] }, { p: [.35, .625, .134], r: .0185, b: [21] }, { p: [.43, .563, .135], r: .0135, b: [21, 22], w: [.5, .5] }, { p: [.455, .545, .135], r: .017, b: [22] }, { p: [.482, .525, .135], r: .013, b: [22] }], sg, lo ? 1 : 2, limb, .5);
  const fing = [[[.468, .535, .142], [.515, .528, .156], [.560, .500, .160], [.588, .455, .156]], [[.472, .530, .130], [.525, .520, .134], [.572, .486, .136], [.592, .438, .134]], [[.452, .538, .122], [.478, .515, .100], [.510, .488, .096]]];
  fing.forEach((f, i) => { const n = f.length, c = []; f.forEach((p, k) => { c.push({ p, r: [.0095, .0092, .0082, .0055][k], b: [22] }); if (k && k < n - 1 && !lo) c.push({ p: p.map((v, j) => lerp(v, f[k + 1][j], .5)), r: .0058, b: [22] }); }); troTube(sk, c, lo ? 4 : 5, 1, limb, .5); const e = f[n - 1], d = norm3(e.map((v, j) => v - f[n - 2][j])); troThorn(sk, e, [d[0] + .15, d[1], d[2]], [-.55, -.35, 0], i === 2 ? .034 : .046, .0055, 22, C0, C1, CX, true); });
  /* --- bulu: disemai dari vertex kulit supaya selalu menempel --- */
  const j3 = (k) => (rnd() - .5) * k;
  const seed = (from, to, num, f) => { const nn = lo ? Math.round(num * .16) : num; for (let i = 0; i < nn; i++) { const v = from + Math.floor(rnd() * (to - from)), p = sk.p.slice(v * 3, v * 3 + 3), n = sk.n.slice(v * 3, v * 3 + 3), a = f(p, n); if (!a) continue; const g = .10 + rnd() * .10, e = rnd() < .22 ? .40 : .22 + rnd() * .06; troFeather(sk, [0, 1, 2].map(j => p[j] - n[j] * .006), a.d, n, a.l * (lo ? 1.35 : 1), a.w * (lo ? 1.9 : 1), a.g || [0, -.35, 0], sk.b.slice(v * 4, v * 4 + 3), sk.w.slice(v * 4, v * 4 + 3), [g, g * .95, g], [e, e * .95, e * .93], .85, j3(1.4), lo || !a.big); } };
  const Z = () => rnd() < .34;
  const shingle = (from, to, num, f) => { for (let i = 0; i < num; i++) { const v = from + Math.floor((i + rnd()) / num * (to - from)), p = sk.p.slice(v * 3, v * 3 + 3), n = sk.n.slice(v * 3, v * 3 + 3), a = f(p, n); if (!a) continue; const g = .07 + rnd() * .06, e = .17 + rnd() * rnd() * .34, m = lo ? 1.55 : 1; troScale(sk, p, a.d, n, a.l * m, a.w * m, sk.b.slice(v * 4, v * 4 + 3), sk.w.slice(v * 4, v * 4 + 3), [g, g * .95, g * .97], [e, e * .94, e * .92], .5 + rnd() * .35, j3(1.1)); } };
  const plume = () => {
    shingle(0, bodyEnd, lo ? 90 : 480, (p, n) => { if (n[1] < -.75 && p[1] > .6) return null; const lg = smooth(.72, .62, p[1]), sh = smooth(.2, .45, p[0]); return { d: [lerp(-1, -.5, lg) + n[0] * .4 + j3(.5), lerp(-.18, -1, lg) + n[1] * .3 + j3(.35), n[2] * .3 + j3(.5)], l: lerp(.055, .080, sh) * lerp(1, .7, lg) * (.7 + rnd() * .6), w: lerp(.0135, .009, lg) * (.8 + rnd() * .5) }; });
    shingle(bodyEnd, neckEnd, lo ? 45 : 250, (p, n) => ({ d: [-.5 + n[0] * .4 + j3(.4), -.75 + j3(.3), n[2] * .4 + j3(.4)], l: .050 * (.7 + rnd() * .6), w: .0095 * (.8 + rnd() * .5) }));
    shingle(neckEnd, tailEnd, lo ? 40 : 170, (p, n) => ({ d: [-1, n[1] * .25 + j3(.25), n[2] * .35 + j3(.3)], l: .075 * (.7 + rnd() * .6), w: .0095 * (.8 + rnd() * .5) }));
    seed(0, bodyEnd, 150, (p, n) => { if (n[1] < -.45 || rnd() > .55 + .5 * n[1]) return null; const sh = smooth(.25, .45, p[0]); return { d: [-1 + n[0] * .5 + j3(.5), n[1] * lerp(.38, .62, sh) - .12 + j3(.4), n[2] * .55 + j3(.5)], l: lerp(.060, .105, sh) * (.6 + rnd() * .8), w: .0070 + rnd() * .006, big: Z() }; });
    seed(bodyEnd, neckEnd, 120, (p, n) => { const up = smooth(-.6, .5, -n[0] + n[1] * .4); if (rnd() > .25 + up) return null; return { d: [-.55 + n[0] * .7 + j3(.5), -.62 + n[1] * .5 + j3(.3), n[2] * .8 + j3(.5)], l: (.05 + up * .05) * (.6 + rnd() * .8), w: .0056 + rnd() * .005, g: [-.1, -.6, 0], big: Z() }; });
    seed(neckEnd, tailEnd, 105, (p, n) => { const e = smooth(-.4, -1.2, p[0]); return { d: [-1, n[1] * .3 + j3(.3) - .05, n[2] * lerp(.45, .8, e) + j3(.3)], l: lerp(.05, .13, e) * (.6 + rnd() * .7), w: .0055 + rnd() * .005, big: Z() }; });
    /* jambul basah di belakang kepala, menjuntai seperti rambut */
    for (let i = 0; i < (lo ? 9 : 34); i++) { const s = j3(2), y = rnd(), p = h(-.028 - .02 * y, .062 - .05 * y - Math.abs(s) * .012, s * .034), n = norm3([-.7, .55, s]), g = .08 + rnd() * .08, e = .2 + rnd() * .16; troFeather(sk, p, [-.8 + j3(.5), .35 - y * .5 + j3(.4), s * .55], n, (.05 + rnd() * .075) * (lo ? 1.2 : 1), (.0045 + rnd() * .003) * (lo ? 1.8 : 1), [-.1, -1.5, 0], [H], [1], [g, g, g], [e, e, e * .97], .9, j3(1.2), lo || i % 2); }
  };
  /* bulu lengan panjang yang compang-camping */
  for (let i = 0, m = lo ? 4 : 11; i < m; i++) { const t = i / m, a = J[21], b = J[22], p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - .012, lerp(a[2], b[2], t) + .008]; troFeather(sk, p, [-.85 + j3(.3), -.45 + j3(.4), .35 + j3(.4)], [0, .3, 1], .07 + rnd() * .07, .0062 * (lo ? 1.7 : 1), [-.2, -.5, 0], [21], [1], [.10, .10, .10], [.30, .28, .27], .85, j3(.8), lo); }
  sk.mirror(v0, i0, troFlip); plume(); sk.eyeV = [eye0, eye1];
  return { skin: sk, J, eyes: [h(EC[0] + .026, EC[1], .057), h(EC[0] + .026, EC[1], -.057)], mouth: h(.2, -.03, 0), gait: { head: 1.20, bob: .014, crouch: .24, duty: [.6, .34], stride: [.95, 2.3], lift: .12, idle: .07, wallX: .52, wallY: .95 }, ts: 4.6, r: 1.6 };
}
/* lima ekor yang berbeda dari satu pahatan: warna, noda darah, satu mata buta */
function troodonVarian(def, i) {
  const V = [[1, [1, 1, 1], 1, 0], [.93, [.86, .84, .86], 1, 0], [1.08, [1.12, 1.06, 1.0], 1, 1], [.88, [1.0, .90, .86], .96, 0], [1.02, [.72, .72, .76], 1.05, 2]][((i | 0) % 5 + 5) % 5], a = def.skin, s = Object.assign(new Skin(), a), c = s.c = a.c.slice(), x = s.x = a.x.slice(), nn = s.n = a.n.slice(), [e0, e1] = a.eyeV, mid = (e0 + e1) >> 1;
  for (let v = 0; v < a.count; v++) { const k = v * 4; if (v >= e0 && v < e1) { if (V[3] === 1 && v >= mid) { if (!c[k + 3]) { c[k + 3] = 1; x[k] = 1; for (let j = 0; j < 3; j++) nn[v * 3 + j] *= -1; } x[k + 1] = 0; for (let j = 0; j < 3; j++) c[k + j] = c[k + j] * .3 + [.44, .45, .47][j]; } continue; } const p = N.n3(a.p[v * 3] * 9 + i * 7, a.p[v * 3 + 1] * 9, a.p[v * 3 + 2] * 9), b = V[3] === 2 ? smooth(.52, .66, p) * smooth(.1, .5, a.p[v * 3]) * .8 : 0; for (let j = 0; j < 3; j++) c[k + j] = clamp(lerp(c[k + j] * V[1][j] * (.86 + p * .28), [.25, .03, .03][j], b), 0, 1); if (b) x[k] = lerp(x[k], .95, b); }
  return { skin: s, gait: Object.assign({}, def.gait, { head: def.gait.head * V[2] }), s: V[0], ts: def.ts * (1 + ((i * 3) % 5 - 2) * .05) };
}

/* =============================== INDUK ===================================== */
function buildInduk(q) {
  q = q || 1; const lo = q > 1.45, HX = 1.80, HY = 2.16, J = troSides([[0, 1.70, 0], [.28, 1.80, 0], [.72, 1.84, 0], [1.12, 1.80, 0], [1.42, 1.86, 0], [1.64, 2.02, 0], [HX, HY, 0], [HX + .0, HY - .10, 0], [-.25, 1.70, 0], [-.8, 1.66, 0], [-1.4, 1.55, 0], [-2.0, 1.45, 0], [0, 1.60, .19], [.40, 1.06, .25], [-.14, .57, .25], [.08, .08, .25], 0, 0, 0, 0, [1.02, 1.64, .22], [.80, 1.26, .33], [1.10, .97, .35], 0, 0, 0]);
  const sk = new Skin(), rnd = RNG(93), nz = (p, f) => N.n3(p[0] * f + 60, p[1] * f + 60, p[2] * f + 60), cq = 1 + (q - 1) * .72, j3 = (k) => (rnd() - .5) * k;
  /* luka bakar meleleh di sisi kanan dan punggung */
  const burn = (p) => { const f = smooth(1.12, 1.36, p[0]); return smooth(.58, .68, nz(p, 2.3) + clamp(p[2] * .45, -.12, .10) - .05) * (1 - f) + f * smooth(.44, .62, nz(p, 5.5)) * smooth(.015, .075, p[2] + (nz(p, 11) - .5) * .06) * smooth(1.98, 2.12, p[1]) * (p[0] > 1.6 ? 1 : .5); };
  const col = (p, n, ao) => {
    const a = nz(p, 6), b = nz(p, 17), bu = burn(p), v = smooth(.58, .70, nz(p, 9)) * .7, be = smooth(.1, -.8, n[1]); let c = [.50 + a * .12, .455 + a * .10, .435 + a * .08]; c = [c[0] - v * .10, c[1] - v * .16, c[2] - v * .06]; c = c.map((x, i) => lerp(x, [.60, .50, .47][i], be * .4));
    const s = smooth(.42, .62, nz(p, 3.6)) * .6; c = c.map((x, i) => lerp(x, [.17, .16, .165][i], s)); const w = nz(p, 24); c = c.map((x, i) => lerp(x, [[.34, .15, .12], [.17, .06, .055]][w > .5 ? 0 : 1][i] * (.8 + w * .4), bu * .88)); const m = smooth(.7, .1, p[1]) * .5; c = c.map((x, i) => lerp(x, [.10, .095, .095][i], m) * (.40 + .60 * ao)); return [c[0], c[1], c[2], lerp(.52 + b * .25, .92, bu), 0, 1];
  };
  let L = primList(); const T = [L.P(0, [-.22, 1.70, 0], [.25, 1.78, 0], .19, .21, .1, 1.2), L.P(1, [.25, 1.78, 0], [.72, 1.84, 0], .185, .275, .12, 1.15), L.P(2, [.72, 1.84, 0], [1.12, 1.80, 0], .28, .165, .12, 1.15), L.P(3, [1.12, 1.80, 0], [1.42, 1.86, 0], .145, .105, .08, 1.1), L.P(4, [1.42, 1.86, 0], [1.64, 2.02, 0], .105, .09, .06, 1.1), L.P(5, [1.64, 2.02, 0], [HX - .045, HY + .010, 0], .09, .088, .06, 1.05)];
  const TT = [L.P(8, [-.22, 1.70, 0], [-.8, 1.66, 0], .165, .098, .08, 1.15), L.P(9, [-.8, 1.66, 0], [-1.4, 1.55, 0], .098, .062, .05, 1.1), L.P(10, [-1.4, 1.55, 0], [-2.0, 1.45, 0], .062, .036, .04)];
  L.S(12, 4, [0, 1.66, .14], [.37, 1.10, .235], .185, .085, .10, 1.15); L.S(12, 4, [-.12, 1.6, .13], [.16, 1.25, .2], .12, .06, .08); L.S(0, 0, [-.16, 1.83, .10], [.12, 1.90, .16], .035, .045, .035); L.S(2, 0, [.80, 2.04, .11], [1.04, 1.72, .22], .035, .070, .05); L.S(2, 0, [.95, 1.74, .16], [1.02, 1.64, .21], .11, .075, .06);
  L.S(3, 0, [1.02, 1.90, .10], [1.42, 1.95, .075], .034, .026, .03); L.S(4, 0, [1.42, 1.95, .075], [1.76, 2.20, .07], .026, .028, .03); L.S(3, 0, [1.10, 1.68, .08], [1.52, 1.84, .06], .022, .018, .04); L.S(5, 0, [1.52, 1.84, .06], [1.80, 2.04, .08], .018, .024, .04);
  L.P(1, [.30, 1.56, 0], [.66, 1.50, 0], .055, .06, .12, 1.6); L.P(3, [1.04, 1.60, 0], [1.38, 1.71, 0], .045, .035, .10, 2.4); L.P(5, [1.50, 1.80, 0], [1.72, 1.95, 0], .035, .03, .07, 2.4); /* kulit kendur menggantung */
  vertebrae(L.l, T.concat(TT), .118, .036, .026); for (let i = 0; i < 7; i++) { const x = .30 + i * .125; L.P(x < .7 ? 1 : 2, [x, 2.02 + Math.sin(i * .5) * .06, 0], [x - .05, 2.14 + Math.sin(i * .5) * .08, 0], .026, .016, .03, 1.3); }
  const neckIn = (p, n, ao) => { const c = col(p, n, ao), k = smooth(1.70, 1.76, p[0]) * smooth(2.17, 2.12, p[1]); return [lerp(c[0], .09, k), lerp(c[1], .02, k), lerp(c[2], .02, k), c[3], 0, 1]; };
  sk.organ(L.l, .044 * cq, .075, neckIn, { disp: (x, y, z) => { const m = smooth(.30, .45, x) * smooth(1.08, .95, x) * smooth(.08, .15, Math.abs(z)) * smooth(2.06, 1.98, y) * smooth(1.52, 1.62, y); return m * .034 * Math.sin((x + (y - 1.8) * .35) * TAU / .150) + (N.n3(x * 13, y * 13, z * 13) - .5) * .030 + burn([x, y, z]) * (N.n3(x * 34, y * 22, z * 34) - .5) * .030; } });
  const bodyEnd = sk.count;
  troTube(sk, [{ p: [-1.75, 1.49, 0], r: .046, b: [10] }, { p: [-2.0, 1.45, 0], r: .035, b: [10, 11], w: [.5, .5] }, { p: [-2.25, 1.43, 0], r: .024, b: [11] }, { p: [-2.45, 1.435, 0], r: .017, b: [11] }, { p: [-2.66, 1.46, 0], r: .003, b: [11] }], lo ? 6 : 10, lo ? 1 : 2, col, 0);
  /* --- kepala tanpa mata --- */
  const h = (x, y, z) => [HX + x, HY + y, z], H = B.head, K = B.jaw, EC = [.245, .085, .100]; L = primList();
  L.P(H, h(-.06, .02, 0), h(.13, .055, 0), .125, .138, .06, 1.02); L.P(H, h(.12, .05, 0), h(.42, .0, 0), .130, .078, .06, 1.08); L.P(H, h(.42, .0, 0), h(.72, -.03, 0), .078, .042, .05, 1.1);
  L.S(H, 0, h(.10, .165, .082), h(.34, .135, .086), .032, .028, .03); L.S(H, 0, h(.33, .115, .080), h(.62, .030, .035), .022, .014, .03); L.S(H, 0, h(-.03, -.030, .100), h(.30, -.045, .098), .045, .024, .035); L.S(H, 0, h(.28, -.055, .092), h(.70, -.055, .022), .024, .019, .025);
  L.X(h(EC[0], EC[1] - .004, EC[2] + .062), .070, .030); L.S(H, 0, h(EC[0] - .010, EC[1] - .006, .070), h(EC[0] + .012, EC[1] - .006, .068), .050, .048, .010); /* bola mata tua di balik kulit */
  L.X(h(-.055, .045, .140), .034, .022, 1, 1, h(-.075, .04, .105)); L.S(H, 0, h(-.105, .085, .110), h(-.02, .100, .128), .014, .018, .018); L.S(H, 0, h(-.02, .100, .128), h(-.005, .03, .130), .016, .012, .018); /* lubang telinga membesar */
  L.X(h(.685, .006, .036), .013, .01, 1, 1, h(.655, .012, .034)); L.X(h(.47, .01, .09), .032, .03, 1, 1, h(.56, .0, .075));
  for (let i = 0; i < 8; i++) L.P(H, h(.36 + i * .042, .088 - i * .0115 + (i % 2) * .008, j3(.02)), h(.37 + i * .042, .09 - i * .0115, 0), .014, .012, .014);
  /* garis mulut robek sampai ke belakang mata */
  const lip = (x) => HY - .078 + .055 * smooth(.26, -.04, x - HX) + .012 * Math.sin((x - HX) * 17 + .6) * smooth(-.02, .15, x - HX), cell = .0168 * cq;
  const face = (up) => (p, n, ao) => {
    const x = p[0] - HX, y = p[1] - HY, z = Math.abs(p[2]); let c = col(p, n, ao);
    const de = hyp(x - EC[0], y - EC[1]) / .072, sk0 = up * smooth(1.15, .75, de) * smooth(.05, .075, z), seam = sk0 * smooth(.010, .003, Math.abs(y - EC[1] + .010 - Math.cos((x - EC[0]) * 24) * .008)), vv = sk0 * smooth(.50, .62, nz(p, 32));
    c = [lerp(c[0], .52, sk0 * .75), lerp(c[1], .32, sk0 * .75), lerp(c[2], .31, sk0 * .75), lerp(c[3], .85, sk0), 0, 1]; c = [lerp(c[0], .34, vv * .6), lerp(c[1], .10, vv * .7), lerp(c[2], .15, vv * .6), c[3], 0, 1]; c = [lerp(c[0], .16, seam * .9), lerp(c[1], .05, seam * .9), lerp(c[2], .05, seam * .9), c[3], 0, 1];
    const ear = up * smooth(.075, .035, Math.sqrt((x + .058) ** 2 + (y - .045) ** 2 + (z - .115) ** 2)); c = [lerp(c[0], .22, ear), lerp(c[1], .05, ear), lerp(c[2], .06, ear), lerp(c[3], 1, ear), 0, 1];
    const g = smooth(.024, .003, Math.abs(p[1] - lip(p[0]))) * smooth(-.10, -.02, x), tr = smooth(.32, .10, x) * smooth(.050, .012, Math.abs(p[1] - lip(p[0]))) * smooth(-.12, -.03, x), bl = smooth(.48, .62, nz(p, 14)) * smooth(.15, .45, x) * smooth(.0, -.08, y) * .9;
    c = [lerp(c[0], .24, bl), lerp(c[1], .03, bl), lerp(c[2], .028, bl), lerp(c[3], .95, bl), 0, 1]; const k = Math.max(g * .9, tr); c = [lerp(c[0], .36, k), lerp(c[1], .075, k), lerp(c[2], .075, k), lerp(c[3], 1, k), 0, 1];
    const inn = (up ? smooth(-.45, -.85, n[1]) * smooth(lip(p[0]) + .035, lip(p[0]) + .004, p[1]) : smooth(.45, .85, n[1]) * smooth(.06, .02, z - .055 * (1 - x))) * smooth(-.06, .05, x), dk = lerp(.18, 1, smooth(.0, .6, x)), rd = .5 + .5 * Math.sin(x * 130); return [lerp(c[0], (.27 + rd * .09) * dk, inn), lerp(c[1], (.055 + rd * .03) * dk, inn), lerp(c[2], (.065 + rd * .03) * dk, inn), lerp(c[3], 1, inn), 0, lerp(1, .3, inn)];
  };
  const hd = (x, y, z) => (N.n3(x * 32, y * 32, z * 32) - .5) * .012 + (N.n3(x * 80, y * 80, z * 80) - .5) * .005;
  sk.organ(L.l, cell, .03, face(1), { cut: (x, y, z) => lip(x) - y, cutK: .014, disp: hd, z: .25 });
  L = primList(); L.S(K, 0, h(-.03, -.115, .105), h(.32, -.140, .080), .046, .036, .03); L.S(K, 0, h(.32, -.140, .080), h(.69, -.095, .018), .036, .026, .03); L.P(K, h(.08, -.150, 0), h(.58, -.128, 0), .032, .026, .06, .45);
  sk.organ(L.l, cell, .03, face(0), { cut: (x, y, z) => y - lip(x) + .010, cutK: .012, disp: hd, z: .25 });
  /* kerongkongan gelap supaya leher tidak terlihat dari dalam mulut */
  troThroat(sk, h, H, K, .15, -.020, .13, -.150, .108, .07);
  const TG = (p) => { const a = nz(p, 40); return [.24 + a * .12, .06, .075, 1, 0, .6]; }; troTube(sk, [{ p: h(.02, -.125, 0), r: .034, b: [K] }, { p: h(.22, -.105, .0), r: .036, b: [K] }, { p: h(.42, -.092, .008), r: .028, b: [K] }, { p: h(.56, -.088, .012), r: .018, b: [K] }, { p: h(.63, -.095, .012), r: .002, b: [K] }], lo ? 5 : 8, lo ? 1 : 2, TG, .5);
  /* gigi berlapis, panjang tak keruan */
  const GX = [.9, 0, 0, .12], G0 = [.24, .10, .06], G1 = [.74, .67, .50], row = (t) => { const x = lerp(-.01, .715, t); return [x, lip(HX + x) - HY, t < .45 ? lerp(.104, .082, t / .45) : lerp(.082, .012, Math.pow((t - .45) / .55, 1.25))]; }, nt = lo ? 12 : 21;
  const tooth = (p, d, b, l, r, bn) => lo ? troThorn(sk, p, d, b, l, r * 1.15, bn, G0, G1, GX, true) : sk.spike(p, d, b, l * 1.12, r, bn, G0, G1, GX, 5, 3);
  for (let i = 0; i < nt; i++) for (const s of [1, -1]) {
    const t = (i + .2 + rnd() * .6) / nt, a = row(t), big = rnd() < .18 ? 1.7 : 1, l = (.030 + .045 * Math.sin(clamp(t * 1.05, 0, 1) * Math.PI * .92) * (.4 + rnd() * .8)) * big; tooth(h(a[0], a[1] + .012, a[2] * s), [-.1 + j3(.35), -1, s * (.22 + rnd() * .25)], [-.4, 0, -s * .25], l, .0065 + l * .075, H);
    const u = (i + .7 + rnd() * .5) / (nt + .6), b = row(u), k = (.028 + .040 * Math.sin(u * Math.PI) * (.4 + rnd() * .8)) * (rnd() < .15 ? 1.6 : 1); tooth(h(b[0], b[1] - .024, b[2] * s * .93), [j3(.35), 1, s * (.18 + rnd() * .22)], [-.4, 0, 0], k, .006 + k * .075, K);
    if (!lo && i % 2) { const e = row(.15 + .7 * rnd()); tooth(h(e[0], e[1] + .014, e[2] * s * .72), [j3(.4), -1, 0], [-.3, 0, 0], .02 + rnd() * .025, .006, H); }
  }
  /* daging pipi yang robek: tegang antara rahang atas dan bawah saat menganga */
  const fl = [.40, .085, .085], fd = [.20, .035, .04];
  for (const s of [1, -1]) {
    const cols = [], xs = [-.075, -.045, -.012, .025]; xs.forEach((x, c) => { const y = lip(HX + x) - HY, z = (.112 + c * .003) * s, a = []; [0, .33, .67, 1].forEach((t, r) => { const pinch = Math.sin(t * Math.PI), w = 1 - t; a.push(sk.v(h(x - c * pinch * .018, y + lerp(.030, -.045, t), z * (1 - pinch * .10)), [.2, 0, s], [lerp(fl[0], fd[0], pinch), fl[1], fl[2], 1], [1, 0, .25, .8], [H, K], [w, t])); }); cols.push(a); });
    for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) { const a = cols[c][r], b = cols[c + 1][r], d = cols[c][r + 1], e = cols[c + 1][r + 1]; sk.i.push(a, b, e, a, e, d, a, e, b, a, d, e); }
    for (let i = 0; i < (lo ? 3 : 8); i++) { const x = .03 + i / (lo ? 3 : 8) * .24 + rnd() * .02, y = lip(HX + x) - HY, z = lerp(.108, .098, i / 8) * s, x2 = x + j3(.05), r = .0035 + rnd() * .005; troTube(sk, [{ p: h(x, y + .03, z), r: r * 1.7, b: [H] }, { p: h(x, y + .006, z * 1.03), r: r, b: [H, K], w: [.75, .25] }, { p: h((x + x2) / 2, y - .012, z * 1.0), r: r * .55, b: [H, K], w: [.5, .5] }, { p: h(x2, y - .03, z * .98), r: r, b: [H, K], w: [.25, .75] }, { p: h(x2, y - .055, z * .94), r: r * 1.7, b: [K] }], 4, 1, () => [fl[0] * .9, fl[1], fl[2], 1, 0, .4], .5); }
  }
  for (let i = 0; i < (lo ? 4 : 14); i++) { const a = row(.1 + rnd() * .85), s = rnd() > .5 ? 1 : -1; troThorn(sk, h(a[0], a[1] - .006, a[2] * s), [0, -1, 0], [0, 0, 0], .06 + rnd() * .16, .0030, i % 3 ? H : K, [.48, .42, .40], [.60, .55, .52], [1, .02, 0, 0]); }
  /* --- tungkai --- */
  const v0 = sk.count, i0 = sk.i.length, F = B.ft, sg = lo ? 6 : 10, sb = lo ? 1 : 2, limb = (p, n) => { const c = col(p, n, 1), bl = p[0] > 1.1 ? smooth(.46, .62, nz(p, 9)) * .85 : 0; return [lerp(c[0], .22, bl), lerp(c[1], .03, bl), lerp(c[2], .03, bl), lerp(c[3], .95, bl), 0, 1]; };
  troTube(sk, [{ p: [.28, 1.24, .21], r: .10, b: [12] }, { p: [.395, 1.07, .25], r: .092, b: [12, 13], w: [.5, .5] }, { p: [.27, .93, .252], r: .080, b: [13] }, { p: [.06, .75, .25], r: .046, b: [13] }, { p: [-.135, .575, .25], r: .054, b: [13, 14], w: [.5, .5] }, { p: [-.07, .42, .25], r: .034, b: [14] }, { p: [.02, .22, .25], r: .034, b: [14] }, { p: [.085, .095, .25], r: .046, b: [14, F], w: [.4, .6] }, { p: [.13, .070, .25], r: .036, b: [F] }], sg, sb, limb, .25);
  const C0 = [.045, .04, .04], C1 = [.24, .20, .16], CX = [.95, 0, 0, .1], claw = (p, d, b, l, r, bn) => lo ? troThorn(sk, p, d, b, l, r, bn, C0, C1, CX, true) : sk.spike(p, d, b, l * 1.1, r, bn, C0, C1, CX, 6, 5);
  for (const [x, z] of [[.36, .345], [.41, .25], [.33, .165]]) { troTube(sk, [{ p: [.09, .07, .25], r: .036, b: [F] }, { p: [lerp(.09, x, .42), .082, lerp(.25, z, .55)], r: .024, b: [F] }, { p: [lerp(.09, x, .68), .052, lerp(.25, z, .8)], r: .028, b: [F] }, { p: [x, .028, z], r: .014, b: [F] }], lo ? 5 : 7, sb, limb, .25); claw([x - .01, .028, z], [1, .25, (z - .25) * .5], [0, -1.1, 0], .115, .016, F); }
  troTube(sk, [{ p: [1.00, 1.70, .19], r: .098, b: [2, 20], w: [.6, .4] }, { p: [.93, 1.50, .27], r: .062, b: [20] }, { p: [.80, 1.265, .33], r: .054, b: [20, 21], w: [.5, .5] }, { p: [.93, 1.13, .342], r: .044, b: [21] }, { p: [1.09, .98, .35], r: .032, b: [21, 22], w: [.5, .5] }, { p: [1.14, .935, .35], r: .040, b: [22] }, { p: [1.19, .89, .35], r: .030, b: [22] }], sg, sb, limb, .25);
  /* jari sangat panjang untuk meraba dinding */
  const fing = [[[1.17, .91, .375], [1.29, .86, .405], [1.41, .77, .415], [1.48, .64, .405]], [[1.18, .90, .350], [1.31, .84, .355], [1.44, .74, .360], [1.51, .59, .355]], [[1.15, .91, .325], [1.24, .83, .285], [1.33, .74, .270], [1.37, .64, .270]]];
  for (const f of fing) { const c = []; f.forEach((p, k) => { c.push({ p, r: [.023, .0235, .0205, .012][k], b: [22] }); if (k < 3) c.push({ p: p.map((v, j) => lerp(v, f[k + 1][j], .5)), r: .0135, b: [22] }); }); troTube(sk, c, lo ? 4 : 7, 1, limb, .25); const d = norm3(f[3].map((v, j) => v - f[2][j])); claw(f[3], [d[0] + .1, d[1], d[2]], [-.55, -.25, 0], .13, .0125, 22); }
  sk.mirror(v0, i0, troFlip);
  /* ruas tulang patah menembus punggung, dan serpihan kulit yang menggantung */
  for (let i = 0; i < 8; i++) { const x = .22 + i * .118, y = 2.02 + Math.sin(i * .5 - .3) * .055 - (i > 6 ? .05 : 0), p = [x, y, j3(.03)], l = .13 + rnd() * .09, D = [-.55 + j3(.5), 1, j3(.4)]; if (lo) troThorn(sk, p, D, [-.3, 0, 0], l, .024, x < .5 ? 1 : 2, [.24, .06, .05], [.66, .60, .48], [.6, 0, .25, .5], true); else sk.spike(p, D, [-.35, 0, j3(.3)], l, .024, x < .5 ? 1 : 2, [.24, .06, .05], [.68, .62, .50], [.6, 0, .25, .5], 6, 4); }
  for (let i = 0, k = 0; i < 900 && k < (lo ? 10 : 34); i++) { const v = Math.floor(rnd() * bodyEnd), p = sk.p.slice(v * 3, v * 3 + 3), n = sk.n.slice(v * 3, v * 3 + 3); if (n[1] > -.55 || p[0] < -.3) continue; k++; const e = rnd() * .12, g = rnd() < .4; troFeather(sk, p.map((x, j) => x - n[j] * .015), [-.3 + j3(.8), -1, j3(.6)], norm3([j3(1), -.1, j3(2)]), .07 + rnd() * .20, .014 + rnd() * .020, [j3(.4), -.6, 0], sk.b.slice(v * 4, v * 4 + 3), sk.w.slice(v * 4, v * 4 + 3), g ? [.30, .09, .08] : [.42 + e, .37 + e, .35 + e], g ? [.16, .04, .04] : [.30 + e, .20 + e, .19 + e], .7, 0, false); }
  /* sisa bulu rontok, jarang dan panjang */
  const nn = lo ? 50 : 230; for (let i = 0; i < nn; i++) { const v = Math.floor(rnd() * bodyEnd), p = sk.p.slice(v * 3, v * 3 + 3), n = sk.n.slice(v * 3, v * 3 + 3); if (n[1] < -.1 || nz(p, 2.6) < .50 || burn(p) > .4) { continue; } const g = .09 + rnd() * .07, e = .22 + rnd() * .16; troFeather(sk, p.map((x, j) => x - n[j] * .012), [-1 + j3(.6), n[1] * .55 - .30 + j3(.3), n[2] * .75 + j3(.4)], n, .10 + rnd() * .15, .010 + rnd() * .008, [0, -1.3, 0], sk.b.slice(v * 4, v * 4 + 3), sk.w.slice(v * 4, v * 4 + 3), [g, g, g], [e, e, e * .96], .85, j3(.7), lo); }
  return { skin: sk, J, eyes: [h(EC[0], EC[1], .125), h(EC[0], EC[1], -.125)], mouth: h(.45, -.09, 0), blind: true, gait: { induk: true, head: 1.12, bob: .045, crouch: .55, duty: [.64, .40], stride: [2.0, 4.6], lift: .26, idle: .20, wallX: 1.1, wallY: 2 }, ts: 1.9, r: 3.4 };
}

/* =============================== GERAK ===================================== */
const troHash = (k, s) => { const x = Math.sin(k * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
/* nilai -1..1 yang diam lalu melompat, seperti leher burung */
const troSnap = (t, s, rate, quick) => { const u = t * rate + s * 5.31, k = Math.floor(u), f = smooth(0, quick * rate, u - k); return lerp(troHash(k - 1, s), troHash(k, s), f) * 2 - 1; };
function troLegs(rig, ph, mv, run, th, lift) {
  const g = rig.g, du = lerp(g.duty[0], g.duty[1], run), tr = lerp(g.stride[0], g.stride[1], run) * du, H = rig.J[15], c = Math.cos(th), s0 = Math.sin(th), up = smooth(0, 1, th / 1.5708);
  for (let s = 0; s < 2; s++) {
    const p = ((ph + s * .5) % 1 + 1) % 1; let x, y = 0, al, toe = 0;
    if (p < du) { const k = p / du; x = tr * (.5 - k); al = lerp(2.05, 1.25, k * k); toe = -smooth(.72, 1, k) * .75; y = smooth(.72, 1, k) * g.lift * .22; }
    else { const k = (p - du) / (1 - du), e = smooth(0, 1, k); x = tr * (e - .5); y = Math.sin(k * Math.PI) * g.lift * (1 + run * .8) + (1 - k) * (1 - k) * g.lift * .22; al = lerp(1.25, 2.05, k) + Math.sin(k * Math.PI) * .75; toe = lerp(-.75, .18, smooth(0, .75, k)) * (1 - smooth(.8, 1, k)); }
    const r = rig.L.rc + Math.PI, id = (s ? -1 : 1) * g.idle * (1 + up), fx = H[0] + lerp(id, x, mv) * (1 - up * .35), fy = H[1] + y * mv;
    rig.leg(s, g.wallX * up + fx * c - fy * s0, g.wallY * up + fx * s0 + fy * c + lift, lerp(r + (s ? .06 : -.05), al, mv) + th, toe * mv + th, (s ? -1 : 1) * .30 * up);
  }
}
function troodonPose(rig, o) {
  const g = rig.g, V = (k) => { const v = o[k]; return v === undefined || v !== v ? 0 : v; }, S = Math.sin, sd = V('seed'), t = V('t'), T = t + sd * 3.71, ph = V('phase'), run = clamp(V('run'), 0, 1), cr = clamp(V('crouch'), 0, 1);
  let mv = clamp(V('move'), 0, 1), hy = V('hy'), hp = V('hp'), jaw = V('jaw'), tilt = V('tilt'), lean = V('lean'), ext = run * .45 + cr * .35 - V('neck'), arm = V('arm'), droop = 0; const J = rig.J, tl = V('tail'), W = ph * TAU; rig.rot.fill(0);
  if (g.induk) {
    const li = clamp(V('listen'), 0, 1) * (1 - run), ro = clamp(V('roar'), 0, 1), bi = clamp(V('bite'), 0, 1), re = clamp(V('rear'), 0, 1), fz = 1 - Math.max(li * .85, V('freeze')), br = S(T * 1.25) * fz + S(T * 6.3) * .25 * li, sh = Math.max(ro, smooth(.55, 1, jaw)), qk = S(t * 47) * .012 * sh, es = hy >= 0 ? 1 : -1;
    jaw = clamp(Math.max(jaw, ro, bi * .9) + (.05 + S(T * 1.25 + .6) * .025) * fz + li * (.10 + S(T * 9) * .008), 0, .98);
    /* kepala meraba udara kiri kanan saat berjalan; saat mendengar telinga yang menghadap */
    const cast = S(T * .9) * .28 * mv * (1 - run) * (1 - sh); hy = lerp(hy + cast, clamp(hy, -1.2, 1.2) - es * 1.15, li); tilt += li * (es * .55 + troSnap(T, 3, .45, .16) * .22) + S(T * .7) * .07 * fz;
    ext += ro * .55 + bi * .8 - li * .25 + run * .25; lean += re * .55 - bi * .16 - run * .05 + ro * .05; const bob = S(W * 2) * g.bob * mv * (1 + run * 1.2), sway = S(W);
    rig.off = [bi * .25 + ro * .10, bob - g.crouch * (cr * .8 + run * .22 + li * .10) + re * .10, sway * .05 * mv];
    rig.set(0, sway * .055 * mv + V('roll'), sway * -.07 * mv, lean + br * .010); rig.set(1, sway * .02 * mv, sway * .06 * mv, br * .018 + S(W * 2 + .5) * .035 * mv + re * .10); rig.set(2, -sway * .05 * mv, sway * .05 * mv, br * .022 - lean * .30 + qk);
    const nod = S(W * 2 + 1.1) * .045 * mv; rig.set(3, tilt * .10, hy * .28, -.30 * ext + nod + hp * .18 + br * .01); rig.set(4, tilt * .15, hy * .26, -.22 * ext - nod + hp * .16 + qk); rig.set(5, tilt * .25, hy * .22, -.05 * ext + hp * .18 - li * .06);
    rig.set(6, tilt * .5 + qk * 2, hy * .24 + qk, .50 * ext - lean * .65 - .06 + hp * .48 + ro * .22 + sh * .12 - nod * .5); rig.set(7, 0, S(T * 3.1) * .02 * sh, -jaw);
    for (let i = 0; i < 4; i++) rig.set(8 + i, 0, S(T * .7 - i * .8) * .05 * fz * (1 + i * .3) + S(W - i * .8) * .09 * mv + tl * (.3 + i * .12), -.02 + S(T * .5 - i * .6) * .018 * fz - lean * .25 + (i > 1 ? .05 : 0) + run * .05);
    /* tangan panjang meraba ke depan bergantian */
    for (let s = 0; s < 2; s++) { const b = 20 + s * 3, z = s ? -1 : 1, w = S(W + (s ? 0 : Math.PI)), tp = S(T * 1.7 + s * 2.4), rc = clamp(Math.max(arm, V('reach'), bi, ro * .55), 0, 1), fe = mv * (1 - run) * .55 + li * .30; rig.set(b, z * .05 * fz, z * (.10 * fe + .22 * ro + .06 * tp * fe), fe * (.75 + .30 * w) + run * (.75 + w * .85) + rc * 1.45 + tp * .03 * fz); rig.set(b + 1, 0, z * -.10 * rc, fe * (.25 + .18 * tp) + run * (.20 - w * .45) + rc * -.30); rig.set(b + 2, z * tp * .10 * fz, 0, fe * (.55 - .2 * w) + rc * .55 + run * .35 + troSnap(T, 11 + s, 1.6, .08) * .10); }
    troLegs(rig, ph, mv, run, 0, 0); rig.pose(); return rig;
  }
  /* ---- Troodon ---- */
  const st = clamp(V('stare'), 0, 1), fr = clamp(V('freeze'), 0, 1), fl = clamp(V('flinch'), 0, 1), cl = clamp(V('climb'), 0, 1), bi = clamp(V('bite'), 0, 1), rc = clamp(Math.max(V('reach'), arm), 0, 1), re = clamp(V('rear'), 0, 1), fz = (1 - fr) * (1 - st * .7), fs = o.flinchS || (Math.floor(sd * 7.3) % 2 ? -1 : 1), th = cl * Math.PI / 2;
  const sn = (st * 1 + (1 - st) * .16 * (1 - run)) * (1 - fr) * (1 - fl) * (1 - bi); tilt += troSnap(T, 1 + sd, .85, .07) * .95 * sn; hy += troSnap(T + .13, 2 + sd, 1.15, .06) * .22 * sn; hp += troSnap(T + .29, 3 + sd, .95, .07) * .16 * sn;
  const br = S(T * 3.4) * fz * (1 + run), pant = Math.max(0, S(T * 9)) * run * .10; jaw = clamp(Math.max(jaw, bi * .80, fl * .22) + pant, 0, .95);
  /* leher maju mundur seperti ayam saat berjalan */
  const pk = (() => { const k = ((ph * 2) % 1 + 1) % 1; return (k < .65 ? lerp(-1, 1, smooth(0, 1, k / .65)) : lerp(1, -1, smooth(0, 1, (k - .65) / .35))) * mv * (1 - run); })();
  ext += pk * .16 + bi * 1.05 - fl * .30 - re * .3 - st * .06 + cl * .55; lean += -run * .07 - bi * .20 + fl * .05 + re * .5 + rc * .10; const crc = cr * (1 - cl) + fl * .55 + bi * .15 + cl * (1.62 + S(W * 2) * .10 * mv), sway = S(W), bob = S(W * 2) * g.bob * mv * (1 + run);
  const yy = J[0][1] + bob - g.crouch * crc - g.bob * run * 1.6, xx = bi * .14 - fl * .10, c = Math.cos(th), s0 = Math.sin(th), up = smooth(0, 1, cl);
  rig.off = [g.wallX * up + xx * c - yy * s0 - J[0][0], g.wallY * up + xx * s0 + yy * c - J[0][1], sway * g.bob * .6 * mv]; if (cl <= 0) rig.off[1] = yy - J[0][1];
  rig.set(0, sway * .05 * mv + V('roll') + fs * -.10 * fl, sway * -.06 * mv + fs * .22 * fl, th + lean + br * .006); rig.set(1, 0, sway * .06 * mv + fs * .12 * fl + S(W) * .16 * cl * mv, br * .014 + S(W * 2 + .5) * (.03 + run * .05) * mv - fl * .10 - cl * .10); rig.set(2, 0, sway * .05 * mv + fs * .14 * fl, br * .018 - lean * .35);
  const ny = hy * (1 - fl * .7) + fs * .80 * fl, np = hp - fl * .55; rig.set(3, tilt * .08, ny * .28 - sway * .03 * mv, -.60 * ext + np * .15); rig.set(4, tilt * .12, ny * .28, -.27 * ext + np * .16); rig.set(5, tilt * .25, ny * .22, -.05 * ext + np * .20);
  rig.set(6, tilt * .55 + fs * .35 * fl, ny * .22, .90 * ext - lean * .60 + np * .49 - pk * .02); rig.set(7, 0, S(T * 2.1) * .02 * jaw, -jaw);
  /* ekor kaku; ujungnya bergerak pelan saat menatap, seperti kucing */
  for (let i = 0; i < 4; i++) rig.set(8 + i, 0, S(T * (1.1 + st * .8) - i * .75) * (.05 * fz + .07 * st * (i / 3) * (1 - fr)) * (1 + i * .35) + S(W - i * .8) * (.08 + run * .05) * mv + tl * (.3 + i * .12) + fs * .16 * fl, .02 + S(T * .8 - i * .6) * .02 * fz - lean * .30 + fl * .10 - cl * .30 + (i > 1 ? .04 : 0));
  /* tangan: terlipat di dada dengan jari bergerak-gerak; menutupi mata saat disorot */
  for (let s = 0; s < 2; s++) {
    const b = 20 + s * 3, z = s ? -1 : 1, w = S(W + (s ? 0 : Math.PI)), tw = troSnap(T, 20 + s + sd, 2.1, .06), sh = z === fs ? 1 : .86, grab = cl * (1 - fl);
    rig.set(b, z * (.10 * fl), fl * fs * (z === fs ? .15 : .62) + z * (.16 * grab + .10 * run), (.18 + w * .12 * mv + run * .25) * (1 - grab) + rc * 1.95 + fl * 2.38 * sh + bi * 1.70 + grab * (1.95 + w * .42 * mv) + S(T * 2.3 + s * 2) * .03 * fz);
    rig.set(b + 1, 0, -z * .10 * rc, (.20 + w * .10 * mv) * (1 - grab) + rc * -1.72 - fl * .95 + bi * -1.35 + grab * (-2.05 - w * .20 * mv) + tw * .05 * (1 - fr));
    rig.set(b + 2, z * (tw * .22 + .15 * rc), z * tw * .10, .15 + tw * (.22 - fr * .10) - rc * .10 + fl * .30 + bi * .35 + grab * (.30 - w * .25 * mv));
  }
  troLegs(rig, ph, mv * (1 - fl * .3), run, th, 0); rig.pose(); return rig;
}
