'use strict';
/* ============================================================================
   SPINOSAURUS "KARANG HITAM"
   Badan dan layar adalah DUA skin dengan matriks model yang sama:
     badan: d.skin, tulang rig.out     layar: d.sail, tulang rig.sail
   rig.sail = rig.out yang diberi geseran, sehingga layar bisa merebah (o.fold)
   dan makhluk setinggi 4 m tetap muat di air sedalam 1,55 m.
   Titik asal model = titik tanah di bawah pinggul. Tinggi akar di dunia:
     berdiri/merayap  y = lantai
     berenang         y = Level.water + d.surfY   (mata, hidung, layar di atas air)
     mengintip        y = Level.water + d.peekY   (o.peek = 1; hanya mata dan hidung)
     menyelam         y <= Level.water + d.diveY  dan  y >= lantai - d.belly
   Tanda sudut sama dengan Rig.animate: hp, neck, rear positif = ke atas.
   ========================================================================== */
const SPINO_YB = 2.38; /* garis engsel layar */

function buildSpino(q) {
  const lite = q > 1.8, HX = 3.3, HY = 2.82, J = [[0, 2, 0], [.55, 2.02, 0], [1.3, 2.0, 0], [2.05, 2.06, 0], [2.55, 2.22, 0], [2.95, 2.5, 0], [HX, HY, 0], [HX + .03, HY - .17, 0],
    [-.5, 1.98, 0], [-1.6, 1.9, 0], [-2.8, 1.82, 0], [-4.1, 1.76, 0], [0, 1.82, .38], [.36, 1.16, .60], [-.22, .62, .62], [.12, .13, .62], 0, 0, 0, 0, [1.95, 1.7, .42], [1.75, 1.14, .54], [2.15, .76, .54], 0, 0, 0];
  for (let i = 0; i < 4; i++) J[16 + i] = [J[12 + i][0], J[12 + i][1], -J[12 + i][2]]; for (let i = 0; i < 3; i++) J[23 + i] = [J[20 + i][0], J[20 + i][1], -J[20 + i][2]];
  const sk = new Skin(), sl = new Skin(), rnd = RNG(41), nz = (p, f) => N.n3(p[0] * f + 60, p[1] * f + 60, p[2] * f + 60), mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const G = (x, s) => Math.exp(-x * x / (s * s));
  /* hitam basah kehijauan, perut pucat, lumut di sisi atas, luka lama */
  const cuts = []; for (let i = 0; i < 15; i++) { const x = -2.4 + rnd() * 5.2; cuts.push([x, 1.75 + rnd() * .7, (rnd() - .5) * 1.4, .10 + rnd() * .34, i % 2 ? 1 : -1]); }
  const col = (p, n, ao) => {
    const a = nz(p, 1.7), b = nz(p, 7), f = nz(p, 19); let c = mix([.185, .205, .180], [.062, .074, .072], smooth(.42, .58, nz([p[0] * 1.5, p[1] * .8, p[2]], 1.9)) * smooth(-.5, .4, n[1])), g = .60 + b * .24;
    c = mix(c, [.36, .34, .28], smooth(.0, -.8, n[1]) * .62 * (.6 + .4 * a)); c = c.map(x => x * (.8 + .4 * f));
    const v = smooth(.60, .70, nz(p, 11)) * .4; c = [c[0] + v * .06, c[1] - v * .02, c[2] - v * .02];
    for (const [x, y, s, l, sd] of cuts) { if ((p[2] > 0) !== (sd > 0)) continue; const dx = p[0] - x, dy = p[1] - y, u = dx * Math.cos(s) + dy * Math.sin(s), w = -dx * Math.sin(s) + dy * Math.cos(s) + Math.sin(u * 14) * .012; for (let k = -1; k < 2; k++) { const d = Math.abs(w - k * .085), e = smooth(l * (1 - Math.abs(k) * .35), l * .6, Math.abs(u)); if (d < .022 && e > 0) { const m = e * smooth(.022, .008, d); c = mix(c, [.39, .215, .185], m * .85); g = lerp(g, .95, m); } } }
    const mo = smooth(.53, .66, nz(p, 3.1) * .72 + f * .28) * smooth(.05, .65, n[1]); c = mix(c, [.10 + f * .07, .125 + f * .075, .055 + f * .02], mo * (.45 + .5 * smooth(.3, .6, f))); g = lerp(g, .45, mo * .8);
    c = c.map(x => x * (.5 + .5 * ao)); return [c[0], c[1], c[2], g, 0, 1];
  };
  /* ---------------- badan, leher, ekor, paha ---------------- */
  let L = primList(); const F = B.ft, H = B.head, K = B.jaw;
  const T = [L.P(0, [-.35, 2.0, 0], [.4, 2.02, 0], .50, .55, .25, .98, .98), L.P(1, [.4, 2.02, 0], [1.2, 1.98, 0], .55, .58, .25, .97, 1), L.P(2, [1.2, 1.98, 0], [2.0, 2.04, 0], .58, .43, .25, 1, 1), L.P(3, [2.0, 2.06, 0], [2.55, 2.22, 0], .41, .33, .2, 1.05), L.P(4, [2.55, 2.22, 0], [2.95, 2.5, 0], .33, .275, .18, 1.1), L.P(5, [2.95, 2.5, 0], [HX + .02, HY, 0], .275, .235, .14, 1.08)];
  const TT = [L.P(8, [-.35, 1.98, 0], [-1.6, 1.9, 0], .47, .335, .22, 1.18), L.P(9, [-1.6, 1.9, 0], [-2.8, 1.82, 0], .335, .22, .15, 1.35), L.P(10, [-2.8, 1.82, 0], [-4.1, 1.76, 0], .22, .125, .1, 1.5), L.P(11, [-4.1, 1.76, 0], [-5.3, 1.76, 0], .125, .035, .1, 1.5)];
  const axis = T.concat(TT);
  L.S(12, 4, [0, 1.86, .34], [.35, 1.2, .585], .45, .205, .2, 1.15); L.S(12, 4, [-.3, 1.8, .3], [.18, 1.35, .53], .27, .14, .16, 1.2); L.S(13, 4, J[13], J[14], .205, .115, .1); L.S(13, 4, [.22, 1.08, .60], [-.04, .84, .61], .18, .11, .1); L.S(14, 4, J[14], J[15], .13, .12, .07); L.S(14, 4, [-.24, .66, .62], [-.19, .56, .62], .12, .12, .05);
  L.S(2, 0, [1.65, 1.92, .36], [1.92, 1.7, .42], .27, .19, .18); L.S(3, 0, [2.0, 2.3, .16], [2.55, 2.42, .15], .13, .10, .1); L.S(4, 0, [2.55, 2.42, .15], [3.0, 2.72, .13], .10, .10, .1); L.P(4, [2.45, 1.95, 0], [2.95, 2.3, 0], .16, .15, .25); L.P(5, [2.95, 2.3, 0], [3.3, 2.6, 0], .15, .15, .2);
  L.P(1, [.2, 1.88, 0], [1.5, 1.86, 0], .52, .52, .3, .92); L.S(20, 3, [1.90, 1.80, .38], [1.86, 1.50, .47], .21, .15, .14);
  vertebrae(L.l, T.slice(3).concat(TT.slice(1, 3)), .17, .042, .05);
  const cy = (x) => x < -.35 ? 1.98 + (x + .35) * .055 : x > 2 ? 2.04 + (x - 2) * .55 : 2.0;
  sk.organ(L.l, .084 * q, .13, (p, n, ao) => { const c = col(p, n, ao), k = smooth(HX - .10, HX + .0, p[0]) * smooth(.17, .12, Math.abs(p[2])) * smooth(.35, .6, n[0]) * (p[1] < HY + .1 ? 1 : 0); return [lerp(c[0], .11, k), lerp(c[1], .028, k), lerp(c[2], .025, k), lerp(c[3], 0, k), 0, lerp(1, .5, k)]; }, { disp: (x, y, z) => {
    const u = y - cy(x), az = Math.abs(z); let d = (N.n3(x * 8, y * 8, z * 8) - .5) * .04;
    if (x < 2.4 && x > -4 && u > .05) { const s = x / .19, r = az / .135, i = Math.floor(s + (Math.floor(r) & 1) * .5), fx = s + (Math.floor(r) & 1) * .5 - i - .5, fr = r - Math.floor(r) - .5; if (r < 3.2) d -= .040 * smooth(.5, .1, Math.hypot(fx, fr)) * smooth(.05, .25, u); } /* perisai buaya */
    if (u < 0) d += .013 * Math.sin(x * TAU / .135) * smooth(0, -.25, u) * smooth(.45, .2, az) * smooth(3.1, 2.7, x); /* lipatan perut */
    d += smooth(2.1, 2.35, x) * smooth(3.3, 3.1, x) * .014 * Math.sin((x * .8 - y * .55) * TAU / .15 + N.n3(x * 3, y * 3, z * 3) * 4) * smooth(.4, .0, u); /* lipatan leher */
    return d + smooth(.2, .5, x) * smooth(1.7, 1.4, x) * smooth(.25, .42, az) * .017 * Math.sin((x + u * .35) * TAU / .25); } });
  /* bobot tulang yang persis sama dengan kulit badan di titik itu */
  const bind = (p) => { let dm = 1e9; const ds = axis.map(a => { const d = primD(a, p[0], p[1], p[2]); if (d < dm) dm = d; return d; }), w = ds.map((d, i) => [axis[i].bone, Math.exp(-(d - dm) / .13)]).filter(x => x[1] > .02).sort((a, b) => b[1] - a[1]).slice(0, 3), s = w.reduce((a, b) => a + b[1], 0); return [w.map(x => x[0]), w.map(x => x[1] / s)]; };
  /* lembaran dua sisi yang tepinya dipotong mulus oleh medan f(u,v) < 0 */
  const sheet = (S, nu, nv, ev, f, th) => {
    const gv = [], key = new Map(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; gv.push([u, v, f(u, v)]); }
    const at = (u, v, k, s) => { const kk = k + (s > 0 ? 'a' : 'b'); let r = key.get(kk); if (r === undefined) { const e = ev(u, v), n = e.n, o = th * (e.t === undefined ? 1 : e.t) * s; r = S.v([e.p[0] + n[0] * o, e.p[1] + n[1] * o, e.p[2] + n[2] * o], [n[0] * s, n[1] * s, n[2] * s], e.c, e.x || [e.g, 0, e.z || 0, e.k === undefined ? 1 : e.k], e.b[0], e.b[1]); key.set(kk, r); } return r; };
    const tri = (a, b, c) => { const P = [], T3 = [a, b, c]; for (let i = 0; i < 3; i++) { const A = T3[i], C = T3[(i + 1) % 3], fa = gv[A][2], fc = gv[C][2]; if (fa < 0) P.push([gv[A][0], gv[A][1], A]); if (fa < 0 !== fc < 0) { const t = fa / (fa - fc), lo = Math.min(A, C), hi = Math.max(A, C); P.push([lerp(gv[A][0], gv[C][0], t), lerp(gv[A][1], gv[C][1], t), lo + '_' + hi]); } }
      for (let i = 1; i + 1 < P.length; i++) for (const s of [1, -1]) { const x = at(...P[0], s), y = at(...P[i], s), z = at(...P[i + 1], s); /* arah keliling disamakan dengan normal */
        const g = (k) => [S.p[k * 3], S.p[k * 3 + 1], S.p[k * 3 + 2]], A = g(x), Bb = g(y), C = g(z), nn = cross3([Bb[0] - A[0], Bb[1] - A[1], Bb[2] - A[2]], [C[0] - A[0], C[1] - A[1], C[2] - A[2]]), d = nn[0] * S.n[x * 3] + nn[1] * S.n[x * 3 + 1] + nn[2] * S.n[x * 3 + 2]; d > 0 ? S.i.push(x, y, z) : S.i.push(x, z, y); } };
    const W = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i; tri(a, a + 1, a + W + 1); tri(a, a + W + 1, a + W); }
  };
  /* batang meruncing dengan bobot dua tulang per titik */
  const rod = (S, pts, rad, seg, cf, bf, x) => {
    const base = S.count, n = pts.length; for (let r = 0; r < n; r++) { const a = pts[Math.max(0, r - 1)], b = pts[Math.min(n - 1, r + 1)], d = norm3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u = norm3(cross3(Math.abs(d[2]) < .9 ? [0, 0, 1] : [1, 0, 0], d)), w = cross3(d, u), bb = bf(r / (n - 1)); for (let k = 0; k <= seg; k++) { const h = k / seg * TAU, m = [u[0] * Math.cos(h) + w[0] * Math.sin(h), u[1] * Math.cos(h) + w[1] * Math.sin(h), u[2] * Math.cos(h) + w[2] * Math.sin(h)], R = rad(r / (n - 1)); S.v([pts[r][0] + m[0] * R, pts[r][1] + m[1] * R, pts[r][2] + m[2] * R], m, cf(r / (n - 1)), x, bb[0], bb[1]); } }
    const W = seg + 1; for (let r = 0; r + 1 < n; r++) for (let k = 0; k < seg; k++) { const a = base + r * W + k; S.i.push(a, a + 1, a + W + 1, a, a + W + 1, a + W); }
  };
  /* ---------------- layar robek ---------------- */
  const nS = 16, sp = []; for (let i = 0; i < nS; i++) { const s = i / (nS - 1), x = lerp(-1.05, 2.15, s) + (rnd() - .5) * .05, h = 1.78 * Math.pow(Math.sin(Math.PI * (s * .90 + .055)), .72) * (1 - .10 * G(s - .62, .08)) * (.95 + rnd() * .1), t = lerp(-.42, .30, s) + (rnd() - .5) * .07; sp.push({ x, h, t, z: (rnd() - .5) * .10, cut: [.80, 1, 1, .62, 1, 1, 1, 1, .84, 1, 1, 1, .58, 1, 1, .9][i] }); }
  const pt = (i, v) => { const s = sp[i]; return [s.x + Math.sin(s.t) * s.h * v + .05 * v * v * Math.sin(i * 2.1), SPINO_YB + Math.cos(s.t) * s.h * v, s.z * v * v]; };
  const tears = [[2.55, .34, .42], [5.45, .40, .66], [8.6, .22, .28], [11.6, .48, .74], [13.4, .2, .3], [7.3, .10, .42]], holes = [[3.6, .55, .20, .10], [6.5, .42, .26, .13], [9.5, .62, .22, .12], [9.9, .30, .13, .06], [4.5, .33, .12, .07], [12.6, .28, .2, .08], [7.6, .74, .14, .07], [10.5, .8, .2, .06]];
  const tn = (u, v) => (N.n3(u * 3.1, v * 9, 7) - .5), field = (u01, v) => { const u = u01 * (nS - 1), f = u - Math.floor(u); let top = .93 - .10 * 4 * f * (1 - f) + (N.n3(u * 2.7, 3, 9) - .5) * .12; for (const [a, w, d] of tears) top = Math.min(top, .95 - d * smooth(w, w * .12, Math.abs(u - a + tn(1, v) * .5)) + tn(u * 2, v) * .05); let r = v - top; for (const [a, b, ru, rv] of holes) r = Math.max(r, .06 * (1 - Math.hypot((u - a) / ru, (v - b) / rv) + tn(u * 3, v * 2) * 1.1)); return r; };
  const nu = (nS - 1) * (lite ? 2 : 4), bcache = new Map(), bAt = (x) => { const k = Math.round(x * 100); let r = bcache.get(k); if (!r) { r = bind([x, SPINO_YB, 0]); bcache.set(k, r); } return r; };
  sheet(sl, nu, lite ? 6 : 12, (u01, v) => {
    const u = u01 * (nS - 1), i = Math.min(nS - 2, Math.floor(u)), f = u - i, a = pt(i, v), b = pt(i + 1, v), bow = Math.sin(f * Math.PI) * (i & 1 ? 1 : -1) * .035 * Math.sin(Math.min(1, v * 1.4) * Math.PI), p = [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f) + bow];
    const edge = smooth(-.055, -.004, field(u01, v)), m = N.n3(p[0] * 3, p[1] * 3, 4), v2 = N.n3(p[0] * 9, p[1] * 9, 4); let c = mix([.10, .105, .095], [.27, .095, .075], smooth(.08, .75, v) * (.45 + .75 * m)); c = mix(c, [.09, .085, .08], smooth(.5, .62, N.n3(p[0] * 4, p[1] * 1.2, 9)) * .7);
    c = mix(c, [.36, .17, .13], edge * .5); c = mix(c, [.15, .24, .08], smooth(.55, .7, m * .6 + v2 * .4) * smooth(.6, .1, v) * .8); return { p, n: norm3([-Math.cos(f * Math.PI) * (i & 1 ? 1 : -1) * .22, 0, 1]), c: [c[0], c[1], c[2], .45 + .55 * smooth(0, .3, v)], g: .03, b: bAt(lerp(sp[i].x, sp[i + 1].x, f)), t: 1 - v * .6 };
  }, field, .010);
  for (let i = 0; i < nS; i++) { const m = lite ? 3 : 7, end = sp[i].cut * 1.03, P = []; for (let r = 0; r <= m; r++) P.push(pt(i, r / m * end)); const br = sp[i].cut < 1; rod(sl, P, t => lerp(.046, br ? .024 : .010, Math.pow(t, .8)) * (1 + (t > .9 && br ? .25 : 0)) * (sp[i].h > .6 ? 1 : .7) * (1 + .15 * Math.sin(t * 23 + i)), lite ? 4 : 6, t => { const c = mix([.11, .105, .095], [.40, .35, .26], smooth(.62, .95, t)), d = 1 - .35 * N.n3(t * 14, i, 3); return [c[0] * d, c[1] * d, c[2] * d, .5 + .5 * t]; }, () => bAt(sp[i].x), [lite ? .12 : .4, 0, .5, .9]); }
  /* lumut dan ganggang tergantung di layar */
  if (!lite) for (let i = 0; i < 26; i++) { const u = .5 + rnd() * (nS - 2), v = .1 + rnd() * .7; if (field(u / (nS - 1), v) > -.02) continue; const k = Math.floor(u), f = u - k, a = pt(k, v), b = pt(k + 1, v), s = rnd() > .5 ? 1 : -1, l = .10 + rnd() * .32, p = mix(a, b, f); p[2] += s * .03; rod(sl, [p, [p[0] - .02, p[1] - l * .5, p[2] + s * .02], [p[0] - .05 + rnd() * .06, p[1] - l, p[2] + s * .01]], t => lerp(.011, .002, t), 3, () => [.11, .19, .06, .8], () => bAt(lerp(sp[k].x, sp[k + 1].x, f)), [.8, 0, 0, .1]); }
  /* ---------------- sirip ekor ---------------- */
  const tl = (x) => { for (const a of TT) if (x <= a.a[0] + .001 && x >= a.b[0]) { const t = (x - a.a[0]) / (a.b[0] - a.a[0]); return [lerp(a.a[1], a.b[1], t), lerp(a.r1, a.r2, t)]; } return [1.76, .035]; };
  for (const up of [1, -1]) { const x0 = up > 0 ? -1.35 : -2.1, x1 = -5.42, h = (u) => (up > 0 ? .40 : .20) * Math.pow(Math.sin(Math.PI * clamp(u * .86 + .06, 0, 1)), .7), ff = (u, v) => { const k = u * 19, f = k - Math.floor(k); return v - (.94 - .16 * 4 * f * (1 - f) - .5 * smooth(.022, .004, Math.abs(u - (up > 0 ? .37 : .6))) - .6 * smooth(.03, .004, Math.abs(u - .78)) + (N.n3(u * 30, 2, up + 4) - .5) * .2); };
    const pp = (u, v) => { const x = lerp(x0, x1, u), [y, r] = tl(Math.max(x, -5.3)); return [x - v * h(u) * .55, y + up * (r * .72 + v * h(u)), 0]; };
    sheet(sk, lite ? 14 : 57, lite ? 2 : 4, (u, v) => { const p = pp(u, v), c = mix([.09, .10, .09], [.17, .10, .085], v * (.4 + .8 * N.n3(p[0] * 4, p[1] * 4, 2))), k = u * 19, f = k - Math.floor(k), ry = smooth(.16, .02, Math.min(f, 1 - f)); const cc = mix(c, [.19, .18, .14], ry * .5 * v); return { p, n: norm3([.10 * Math.cos(k * TAU), 0, 1]), c: [cc[0], cc[1], cc[2], .7 + .3 * v], g: .03, z: .5, k: .8, b: bind([lerp(x0, x1, u), tl(Math.max(lerp(x0, x1, u), -5.3))[0], 0]), t: 1.1 - v * .8 }; }, ff, .013); }
  /* ---------------- kepala atas ---------------- */
  const h = (x, y, z) => [HX + x, HY + y, z]; L = primList();
  L.P(H, h(-.10, .0, 0), h(.22, .035, 0), .235, .225, .1, .97); L.P(H, h(.2, .035, 0), h(.62, .0, 0), .215, .148, .1, 1.2); L.P(H, h(.62, .0, 0), h(1.24, -.04, 0), .148, .085, .08, 1.15); L.P(H, h(1.24, -.04, 0), h(1.42, -.06, 0), .085, .10, .05, 1.1); L.P(H, h(1.44, -.075, 0), h(1.57, -.095, 0), .115, .10, .05);
  L.S(H, 0, h(.3, -.09, .15), h(.95, -.095, .095), .078, .062, .05); L.S(H, 0, h(.95, -.095, .095), h(1.22, -.07, .058), .062, .042, .04); L.S(H, 0, h(1.43, -.11, .062), h(1.55, -.12, .04), .062, .055, .035); L.S(H, 0, h(-.04, -.07, .17), h(.34, -.09, .165), .125, .085, .07);
  L.S(H, 0, h(.20, .175, .125), h(.48, .165, .128), .064, .054, .04); L.S(H, 0, h(.48, .15, .11), h(1.02, .05, .05), .042, .028, .04); L.P(H, h(.40, .20, 0), h(.66, .145, 0), .045, .028, .03, 2.0);
  for (let i = 0; i < 8; i++) L.P(H, h(.36 + i * .05, .235 - i * .011 + (i % 2) * .012, 0), h(.34 + i * .05, .25 - i * .011, 0), .022, .014, .018); for (let i = 0; i < 9; i++) L.S(H, 0, h(.58 + i * .075, .118 - i * .0135, .07 - i * .004), h(.58 + i * .075, .126 - i * .0135, .07 - i * .004), .017 + (i % 3) * .004, .015, .016);
  L.S(H, 0, h(.86, .075, .045), h(.99, .052, .043), .040, .034, .03);
  L.X(h(.36, .172, .215), .058, .025); L.X(h(.915, .115, .064), .019, .012, 1, 1, h(.965, .093, .072)); L.X(h(.60, .035, .205), .05, .07, 1, 1, h(.80, .01, .17)); L.X(h(.07, .1, .27), .05, .06);
  L.S(H, 0, h(.26, .218, .176), h(.440, .204, .178), .038, .028, .014); L.X(h(.435, .170, .205), .030, .02); L.S(H, 0, h(.28, .121, .186), h(.43, .125, .178), .027, .018, .014); L.S(H, 0, h(.25, .175, .175), h(.255, .165, .175), .03, .03, .015);
  const lipf = (x) => -.135 + .03 * G(x - .08, .18) - .034 * G(x - .74, .24) + .052 * G(x - 1.265, .085) - .028 * G(x - 1.49, .09), lip = (x) => HY + lipf(x - HX), hd = (x, y, z) => (N.n3(x * 24, y * 24, z * 24) - .5) * .017 + (N.n3(x * 58, y * 58, z * 58) - .5) * .008;
  const ze = (x) => { const P = [[.0, .2], [.3, .195], [.95, .132], [1.24, .080], [1.43, .106], [1.55, .078], [1.64, .02]]; for (let i = 0; i < 6; i++) if (x <= P[i + 1][0]) return lerp(P[i][1], P[i + 1][1], clamp((x - P[i][0]) / (P[i + 1][0] - P[i][0]), 0, 1)); return .02; };
  const mouth = (up) => (p, n, ao) => {
    const x = p[0] - HX, ly = lip(p[0]), inn = (up ? smooth(-.45, -.85, n[1]) * smooth(ly + .05, ly + .008, p[1]) : smooth(.35, .8, n[1])) * smooth(ze(x) + .02, ze(x) - .012, Math.abs(p[2])) * smooth(.03, .16, x), c0 = col(p, n, ao), g = smooth(.055, .008, Math.abs(p[1] - ly)) * smooth(.1, .3, x), sn = nz(p, 9);
    let c = mix([c0[0], c0[1], c0[2]], [.36, .33, .26], smooth(.5, .75, sn) * smooth(.5, 1.2, x) * .35), gl = c0[3]; const bl = smooth(.52, .66, nz(p, 6.5)) * smooth(.5, 1.1, x) * smooth(.06, -.08, p[1] - HY) * .8; c = mix(c, [.22, .035, .03], bl); gl = lerp(gl, .97, bl); c = mix(c, [.27, .115, .10], g * .75); gl = lerp(gl, .92, g);
    if (x > .2 && x < .52 && p[1] > HY + .08 && Math.abs(p[2]) > .12) c = mix(c, [.10, .075, .06], smooth(.10, .05, Math.hypot(x - .36, p[1] - HY - .172))); /* kelopak */
    const rd = .5 + .5 * Math.sin(x * 58 + Math.abs(p[2]) * 9), dk = lerp(.22, 1, smooth(.02, .85, x)), blo = nz(p, 13); c = mix(c, [(.40 + rd * .07 - blo * .20) * dk, (.205 + rd * .06 - blo * .13) * dk, (.185 + rd * .05 - blo * .10) * dk], inn); const th = smooth(.15, .45, n[0]) * smooth(.20, .15, Math.abs(p[2])) * smooth(.42, .30, x) * (p[1] < HY + .02 ? 1 : 0); c = mix(c, [.075, .020, .018], th); return [c[0], c[1], c[2], lerp(lerp(gl, 1, inn), 0, th), 0, lerp(1, .35, Math.max(inn, th))];
  };
  const hc = .029 * q; sk.organ(L.l, hc, .04, mouth(1), { cut: (x, y, z) => lip(x) - y, cutK: .02, disp: hd, z: .5 });
  /* ---------------- rahang bawah, lidah ---------------- */
  L = primList(); L.S(K, 0, h(.0, -.21, .165), h(.7, -.255, .105), .088, .072, .05); L.S(K, 0, h(.7, -.255, .105), h(1.24, -.235, .052), .072, .056, .05); L.S(K, 0, h(1.28, -.22, .045), h(1.51, -.205, .040), .060, .054, .04); L.P(K, h(.1, -.27, 0), h(1.3, -.255, 0), .055, .045, .1, .5); L.S(K, 0, h(-.02, -.12, .175), h(.12, -.19, .17), .10, .085, .06); L.P(K, h(.02, -.33, 0), h(.55, -.32, 0), .11, .06, .13, .75);
  for (let i = 0; i < 6; i++) L.S(K, 0, h(.2 + i * .19, -.325 + i * .006, .12 - i * .013), h(.22 + i * .19, -.33 + i * .006, .12 - i * .013), .026, .022, .025);
  sk.organ(L.l, hc * 1.14, .05, mouth(0), { cut: (x, y, z) => y - lip(x) + .012, cutK: .02, disp: hd, z: .5 });
  L = primList(); L.P(K, h(.1, -.21, 0), h(.55, -.185, 0), .085, .078, .06, .8, 1.5); L.P(K, h(.55, -.185, 0), h(.98, -.205, 0), .078, .035, .06, .85, 1.5); sk.organ(L.l, (.035 * q), .06, (p, n, ao) => { const c = mix([.36, .19, .17], [.15, .10, .11], smooth(.4, .65, nz(p, 12))), d = lerp(.3, 1, smooth(.1, .8, p[0] - HX)); return [c[0] * d, c[1] * d, c[2] * d, 1, 0, .6]; }, { disp: (x, y, z) => (N.n3(x * 40, y * 40, z * 40) - .5) * .012 + .008 * G(z, .012) });
  /* pipa tenggorokan dan selaput sudut mulut yang meregang */
  const two = (w) => [[H, K], [1 - w, w]];
  for (const s of [1, -1]) sheet(sk, lite ? 3 : 8, lite ? 3 : 7, (u, v) => { const x = lerp(-.05, .50, u) - .26 * u * 4 * v * (1 - v) * .9, y = lipf(x) + lerp(.03, -.045, v); return { p: h(x, y, s * (ze(x) - .012)), n: [0, 0, s], c: [lerp(.12, .25, u), .06, .055, .8], x: [1, 0, .5, .8], b: two(v), t: 1 }; }, (u, v) => u - 1.01, .006);
  if (!lite) for (let i = 0; i < 8; i++) { const x = .34 + i * .075 + rnd() * .03, s = i & 1 ? 1 : -1, z = s * (ze(x) - .02 - rnd() * .03), a = h(x, lipf(x) + .01, z), b = h(x - .03 - rnd() * .05, lipf(x) - .03, z * .95); rod(sk, [0, .25, .5, .75, 1].map(t => mix(a, b, t)), t => .0015 + .0035 * Math.pow(Math.abs(t * 2 - 1), 3), 4, () => [.36, .33, .29, 1], t => two(t), [1, .015, 0, 0]); }
  /* ---------------- gigi kerucut saling mengunci ---------------- */
  const sg = lite ? 4 : 7, rg = lite ? 2 : 3, IV = [.66, .60, .44], RT = [.27, .16, .09];
  const nU = 20, nD = 18; for (const s of [1, -1]) {
    for (let i = 0; i < nU; i++) { const x = lerp(.33, 1.615, (i + .2 + rnd() * .35) / nU), z = ze(x) - .004, l = (.048 + .088 * G(x - .80, .24) + .105 * G(x - 1.47, .085) - .02 * G(x - 1.27, .05)) * (.65 + rnd() * .62), br = rnd() < .10; if (rnd() < .05) continue; sk.spike([HX + x, lip(HX + x) + .018, z * s], [.02 + (rnd() - .5) * .22 + G(x - 1.6, .06) * .5, -1, s * (.10 + rnd() * .20)], [-.28, 0, -s * .16], (l + .018) * (br ? .45 : 1), .009 + l * .125, H, RT, br ? [.40, .33, .22] : IV.map(c => c * (.82 + rnd() * .3)), [.88, 0, 0, .12], sg, rg); }
    for (let i = 0; i < nD; i++) { const x = lerp(.36, 1.575, (i + .65 + rnd() * .3) / nD), z = ze(x) - .012 + .014 * G(x - 1.27, .09), l = (.044 + .055 * G(x - .7, .3) + .105 * G(x - 1.29, .10) + .035 * G(x - 1.5, .08)) * (.65 + rnd() * .6); if (rnd() < .06) continue; sk.spike([HX + x, lip(HX + x) - .032, z * s], [.02 + (rnd() - .5) * .2 + G(x - 1.55, .06) * .4, 1, s * (.10 + rnd() * .18)], [-.22, 0, -s * .10], l + .02, .009 + l * .12, K, RT, IV.map(c => c * (.8 + rnd() * .3)), [.88, 0, 0, .12], sg, rg); }
  }
  /* liur dan air menggantung */
  if (!lite) for (let i = 0; i < 17; i++) { const x = .35 + rnd() * 1.2, s = rnd() > .5 ? 1 : -1, lo = i % 3 === 0; sk.spike([HX + x, lip(HX + x) - (lo ? .10 : .01), s * (ze(x) + (lo ? -.03 : .012))], [0, -1, 0], [0, 0, 0], .06 + rnd() * rnd() * .42, .0030, lo ? K : H, [.30, .30, .27], [.40, .39, .35], [1, .01, 0, 0], 4, 3); }
  /* ganggang menjuntai di moncong, rahang, dan leher */
  for (let i = 0; i < (lite ? 6 : 21); i++) { const j = i % 3, x = .1 + rnd() * 1.1, s = rnd() > .5 ? 1 : -1, l = .10 + rnd() * .30, c0 = [.10, .165, .05], c1 = [.15, .24, .07]; if (j === 0) sk.spike([HX + x, HY + .12 - x * .10, s * (.13 - x * .06)], [-.2, .15, s], [0, -3.2, -s * .4], l, .007, H, c0, c1, [.8, 0, 0, .1], 3, 5); else if (j === 1) sk.spike([HX + x, HY - .30, s * .09], [-.2, -1, s * .2], [-.5, 0, 0], l, .008, K, c0, c1, [.8, 0, 0, .1], 3, 4); else { const k = 2 + rnd() * .9; sk.spike([k, cy(k) - .24, s * .26], [-.3, -1, s * .2], [-.3, 0, 0], l * 1.3, .008, k > 2.55 ? 4 : 3, c0, c1, [.8, 0, 0, .1], 3, 4); } }
  for (const s of [1, -1]) { /* mata: selaput kuning kusam, urat darah, celah tegak, cincin gelap */
    const c0 = h(.362, .166, .150 * s), r0 = .049, d = norm3([.52, .07, s]), u = norm3(cross3([0, 1, 0], d)), w = cross3(d, u), base = sk.count, Sg = lite ? 12 : 24, Rg = lite ? 6 : 14;
    for (let j = 0; j <= Rg; j++) for (let k = 0; k <= Sg; k++) {
      const a = j / Rg * 1.6, b = k / Sg * TAU, sa = Math.sin(a), x = sa * Math.cos(b), y = sa * Math.sin(b), n = [0, 1, 2].map(i => d[i] * Math.cos(a) + u[i] * x + w[i] * y), ir = smooth(.60, .52, sa), pu = smooth(.115, .06, Math.abs(x) + y * y * .30), fb = .5 + .5 * N.vn(b * 7, a * 5, 44), ve = smooth(.62, .74, N.vn(b * 5, a * 4 + 9, 32));
      let c = mix([.30, .22, .13], [.36, .07, .045], ve * .8); c = mix(c, mix([.40, .22, .05], [.62, .53, .20], smooth(.1, .42, sa) * fb), ir); c = mix(c, [.05, .03, .02], ir * smooth(.40, .54, sa) * .8); c = mix(c, [.008, .006, .006], pu); c = c.map(q => q * (.55 + .45 * smooth(.75, -.1, y * (w[1] > 0 ? 1 : -1))));
      sk.v([c0[0] + n[0] * r0, c0[1] + n[1] * r0, c0[2] + n[2] * r0], n, [c[0], c[1], c[2], 1], [1, ir * (1 - pu) * .75, 0, 0], [H], [1]);
    }
    const W = Sg + 1; for (let j = 0; j < Rg; j++) for (let k = 0; k < Sg; k++) { const a = base + j * W + k; sk.i.push(a, a + W + 1, a + 1, a, a + W, a + W + 1); }
  }
  /* ---------------- telapak, lengan, cakar kail ---------------- */
  const v0 = sk.count, i0 = sk.i.length; L = primList(); const toes = [[.70, .92], [.84, .64], [.66, .38]];
  L.P(F, [.08, .14, .62], [.24, .12, .62], .125, .115, .06, 1, 1.05); for (const [x, z] of toes) { L.P(F, [.2, .12, .62], [lerp(.2, x, .55), .10, lerp(.62, z, .62)], .10, .082, .05); L.P(F, [lerp(.2, x, .55), .10, lerp(.62, z, .62)], [x, .062, z], .08, .056, .04); } L.P(F, [.25, .08, .62], [.52, .06, .64], .13, .21, .05, 1, 5); L.P(F, [.05, .16, .52], [.12, .07, .40], .06, .042, .04);
  L.P(20, [1.93, 1.74, .41], J[21], .20, .145, .08); L.P(20, [1.86, 1.55, .47], [1.80, 1.3, .53], .15, .10, .08); L.P(21, J[21], J[22], .155, .10, .06); L.P(21, [1.83, 1.09, .55], [1.98, .94, .55], .135, .10, .06); L.P(22, J[22], [2.32, .66, .54], .088, .085, .05, .8);
  const fg = [[2.50, .60, .39, .085, .37], [2.58, .52, .55, .068, .29], [2.52, .50, .68, .058, .24]]; for (const f of fg) { if (lite) f[3] *= 1.22; const m = [lerp(2.32, f[0], .55), lerp(.66, f[1], .3), lerp(.54, f[2], .75)]; L.P(22, [2.3, .67, .54], m, f[3], f[3] * .86, .035); L.P(22, m, [f[0], f[1], f[2]], f[3] * .88, f[3] * .66, .02); }
  sk.organ(L.l, .048 * (lite ? 1.42 : q), .05, (p, n, ao) => { const c = col(p, n, ao), d = smooth(.7, .2, p[1]) * .4; return [c[0] * (1 - d), c[1] * (1 - d), c[2] * (1 - d), c[3], 0, 1]; }, { disp: (x, y, z) => (N.n3(x * 17, y * 17, z * 17) - .5) * .026, z: .25 });
  const C0 = [.055, .05, .045], C1 = [.30, .26, .20], CX = [.95, 0, 0, .1], cs = lite ? 5 : 8, cr = lite ? 4 : 8;
  for (const [x, z] of toes) sk.spike([x - .02, .075, z], [1, .22, (z - .62) * .5], [0, -1.0, 0], .24, .046, F, C0, C1, CX, cs, lite ? 3 : 5); for (const f of fg) sk.spike([f[0] - .02, f[1] + .005, f[2]], [1, .25, 0], [-1.0, -2.7, 0], f[4] * 1.25, f[3] * .60, 22, C0, C1, CX, cs, cr);
  sk.mirror(v0, i0, b => b >= 20 ? b + 3 : b >= 12 ? b + 4 : b);
  /* tombak nelayan patah yang masih tertancap di punggung kiri */
  rod(sk, [[1.05, 2.15, -.38], [.62, 2.38, -.64], [.14, 2.60, -.88]], t => .017 - t * .002, lite ? 4 : 6, t => [.24, .16 + t * .03, .09, .9], () => [[1], [1]], [.35, 0, 0, .8]); rod(sk, [[.60, 2.39, -.65], [.56, 2.2, -.74], [.48, 1.98, -.74], [.34, 1.72, -.70]], t => .011, 4, () => [.30, .27, .19, .9], () => [[1], [1]], [.4, 0, 0, .8]);
  const top = sp.reduce((a, s, i) => s.h * s.cut > a[1] ? [i, s.h * s.cut] : a, [0, 0])[0];
  return { skin: sk, sail: sl, J, eyes: [h(.375, .172, .205), h(.375, .172, -.205)], nose: [h(.94, .115, .075), h(.94, .115, -.075)], mouth: h(1.35, -.16, 0), sailTop: pt(top, sp[top].cut), sailB: bAt(sp[top].x)[0][0], len: HX + 1.66,
    surfY: -2.62, peekY: -2.95, diveY: -2.75, belly: 1.22,
    gait: { bob: .045, crouch: .95, duty: [.68, .5], stride: [2.7, 4.8], lift: .34, idle: .30 }, ts: .95, sailTs: .42, r: 6.5 };
}

/* ---------------- pose ----------------
   o: t, phase, move, run, swim, dive, rear, peek, crouch, jaw, hy, hp, neck, tail, roll, tilt, lean, arm, fold, jawSide, breath
   satu putaran phase = dua langkah kaki (gait.stride meter) atau satu kibasan ekor (sekitar 3,5 m berenang) */
function spinoPose(rig, o) {
  const S = Math.sin, C = Math.cos, J = rig.J, g = rig.g, v = (k, d) => { const x = o[k]; return x === undefined || x !== x ? d || 0 : x; };
  const t = v('t'), ph = v('phase'), mv = v('move'), run = v('run'), sw = v('swim'), dv = v('dive'), rr = v('rear'), pk = v('peek'), cr = v('crouch') * (1 - sw), ld = 1 - sw, w = ph * TAU, br = S(t * (o.br || 1.1)) * v('breath', 1);
  const cw = smooth(.25, .8, cr) * (1 - rr), sway = S(w), sm = sw * (.22 + .78 * mv), arc = S(clamp(dv, 0, 1) * Math.PI) * sw * (1 - rr), hy = v('hy'), hp = v('hp');
  rig.rot.fill(0); rig.off = [0, (S(w * 2) * g.bob * mv - g.bob * run) * ld - g.crouch * cr * (1 - rr * .7) - rr * ld * .14 + br * .012 + sw * S(t * .8) * .02, sway * .07 * mv * ld];
  /* badan */
  const lean = v('lean') + rr * (.64 + .08 * sw) - arc * .20 - run * ld * .05 + pk * .03, s1 = br * .012 + rr * .10 - arc * .05, s2 = br * .010 + rr * .08 - lean * .12 * (1 - rr);
  const y0 = sway * (.055 * mv * ld + .075 * sm + .05 * cw * mv), y1 = S(w - .7) * (.05 * mv * ld + .07 * sm + .06 * cw * mv), y2 = S(w - 1.3) * (.04 * mv * ld + .05 * sm + .04 * cw * mv), roll = v('roll') + sway * .045 * mv * ld - S(w + .6) * .05 * sm;
  rig.set(0, roll, y0, lean); rig.set(1, 0, y1, s1); rig.set(2, 0, y2, s2);
  /* leher: lurus rendah saat berenang, S saat menegak, menjuntai rendah saat merayap */
  const nod = S(w * 2 + 1.1) * .03 * mv * ld, up = v('neck') - run * ld * .14 - cw * .50 - sw * (1 - rr) * lerp(.34, .72, dv) * (1 - pk) - pk * sw * .02 - lean * (1 - rr) * .5;
  const n1 = up * .42 + nod + hp * .14 + rr * .50, n2 = up * .40 - nod + hp * .15 - rr * .32, n3 = up * .18 + hp * .14 - rr * .90, hw = hy * .28, h2 = hy * .30, h3 = hy * .22;
  const cz = -(y0 + y1 + y2) * .55; rig.set(3, 0, hw + cz * .4, n1); rig.set(4, 0, h2 + cz * .3, n2); rig.set(5, 0, h3 + cz * .3, n3);
  const aim = hp - rr * .10 - arc * .28 + pk * .05 + sw * (1 - dv) * (1 - rr) * .03 + br * .008; /* sudut kepala di dunia */
  rig.set(6, v('tilt') - roll * .6, hy * .2 + (y0 + y1 + y2) * -.3, aim - (lean + s1 + s2 + n1 + n2 + n3)); rig.set(7, 0, v('jawSide'), -Math.max(-.02, v('jaw')));
  /* ekor: kibasan buaya, melebar ke ujung */
  const tl = v('tail'); for (let i = 0; i < 4; i++) rig.set(8 + i, 0, S(w - .9 - i * .95) * (.13 + i * .09) * sm + S(w - i * .8) * (.05 + i * .02) * mv * ld + S(t * .75 - i * .8) * (.035 + .02 * i) - (i ? 0 : y0) + tl * (.28 + i * .12), -.02 - lean * [.42, .28, .12, .04][i] + S(t * .6 - i * .6) * .018 + cw * (i ? .035 : -.06) + arc * .08 - rr * ld * .02 * i);
  /* kaki: tapak IK, dilipat ke belakang saat berenang */
  const du = lerp(g.duty[0], g.duty[1], run), st = lerp(g.stride[0], g.stride[1], run) * (1 - .35 * cw), tr = st * du, H = J[15];
  for (let s = 0; s < 2; s++) {
    const q = s ? -1 : 1, p = ((ph + s * .5) % 1 + 1) % 1, lf = g.lift * (1 - .45 * cw); let x, y = 0, al, toe = 0;
    if (p < du) { const k = p / du; x = tr * (.5 - k); al = lerp(2.25, 1.45, k * k); toe = -smooth(.74, 1, k) * .32; y = -S(toe) * .98; }
    else { const k = (p - du) / (1 - du), e = smooth(0, 1, k); x = tr * (e - .5); y = S(k * Math.PI) * lf * (1 + run * .6) + (1 - k) * (1 - k) * .308; al = lerp(1.45, 2.25, k) + S(k * Math.PI) * .6; toe = lerp(-.32, .15, smooth(0, .6, k)) * (1 - smooth(.8, 1, k)); }
    const r = rig.L.rc + Math.PI, id = q * g.idle * (1 + rr * .3), b = s ? 16 : 12; rig.leg(s, H[0] + lerp(id, x, mv) + rr * ld * .10, H[1] + y * mv, lerp(r, al, mv) + cw * .15, toe * mv, q * (.10 + .30 * cw + .10 * rr)); rig.rot[b * 3] = -q * (.05 + .22 * cw);
    if (sw > 0) { const kk = S(w + s * Math.PI) * (.09 + .09 * rr) * mv + S(t * 1.3 + s * 2) * .03, d = rr, R1 = lerp(-1.62, -.55, d) + kk, R2 = lerp(-.80, -.55, d) + kk * 1.3, R3 = lerp(-2.28, -1.25, d) + kk * 1.4, R4 = lerp(-2.95, -1.75, d) + kk * 1.4, k = [R1, R2 - R1, R3 - R2, R4 - R3]; for (let j = 0; j < 4; j++) { const e = (b + j) * 3; rig.rot[e] = lerp(rig.rot[e], j ? 0 : -q * .10, sw); rig.rot[e + 1] = lerp(rig.rot[e + 1], j ? 0 : q * .06, sw); rig.rot[e + 2] = lerp(rig.rot[e + 2], k[j], sw); } }
  }
  /* lengan */
  const arm = v('arm'), az = lean + s1 + s2; let plant = null;
  if (cw > .01) { rig.pose(); const Wc = rig.W[2], c2 = J[2], u = J[20], la = hyp(J[21][0] - u[0], J[21][1] - u[1]), lb = hyp(J[22][0] - J[21][0], J[22][1] - J[21][1]), ra = Math.atan2(J[21][1] - u[1], J[21][0] - u[0]), rb = Math.atan2(J[22][1] - J[21][1], J[22][0] - J[21][0]), sx = Wc[0] * (u[0] - c2[0]) + Wc[1] * (u[1] - c2[1]) + Wc[3], sy = Wc[4] * (u[0] - c2[0]) + Wc[5] * (u[1] - c2[1]) + Wc[7]; plant = [];
    for (let s = 0; s < 2; s++) { const p = ((ph + (s ? 0 : .5) + .08) % 1 + 1) % 1; let x, y = .17; if (p < du) x = tr * .8 * (.5 - p / du); else { const k = (p - du) / (1 - du); x = tr * .8 * (smooth(0, 1, k) - .5); y += S(k * Math.PI) * .20 * mv; } x = lerp(s ? -.18 : .15, x, mv) + .28; const dx = x, dy = y - sy, X = dx * C(az) + dy * S(az), Y = -dx * S(az) + dy * C(az), D = clamp(hyp(X, Y), Math.abs(la - lb) + .02, (la + lb) * .995), be = Math.atan2(Y, X), a1 = be - Math.acos(clamp((la * la + D * D - lb * lb) / (2 * la * D), -1, 1)), ex = C(a1) * la, ey = S(a1) * la, a2 = Math.atan2(S(be) * D - ey, C(be) * D - ex); plant.push([a1 - ra, a2 - rb]); } }
  for (let s = 0; s < 2; s++) {
    const b = 20 + s * 3, q = s ? -1 : 1, tw = S(t * 1.7 + s * 2) * .04, sg = S(w + s * Math.PI) * .13 * mv * ld; let a = [0, q * .04 + q * arm * .2, sg + tw + arm * .8], f = [0, 0, -.05 + sg * .5 + tw + arm * .45], hd = [0, 0, .1 + tw * 2 + arm * .2];
    const to = (A, B2, C2, k) => { for (let i = 0; i < 3; i++) { a[i] = lerp(a[i], A[i], k); f[i] = lerp(f[i], B2[i], k); hd[i] = lerp(hd[i], C2[i], k); } };
    if (plant) to([-q * .16, q * .10, plant[s][0]], [0, 0, plant[s][1] - plant[s][0]], [0, 0, .42 - plant[s][1] - az], cw);
    if (sw > 0) { const kk = S(w + s * Math.PI) * .05 * mv; to([0, q * .05, -1.06 + kk], [0, 0, -1.42 + kk], [0, 0, -.25], sw * (1 - rr)); }
    if (rr > 0) { const o2 = S(t * 3.1 + s * 1.7) * .06; to([-q * .22, q * .34, -.02 + o2 + arm * .5], [0, q * -.30, -.16 + o2 - arm * .2], [q * .25, q * -.15, -.72 - o2 * 2 + arm * .3], rr); }
    rig.set(b, a[0], a[1], a[2]); rig.set(b + 1, f[0], f[1], f[2]); rig.set(b + 2, hd[0], hd[1], hd[2]);
  }
  rig.pose();
  /* layar: geser tiap matriks di sekitar garis engsel, jadi duri merebah ke belakang tanpa robek dari badan */
  const F = rig.sail || (rig.sail = new Float32Array(312)), O = rig.out; F.set(O); const fo = clamp(o.fold === undefined ? Math.max(dv * sw, pk) : o.fold, 0, 1) * 1.46 + .03 * S(t * .7), sa = S(fo) * (1 - .26 * fo / 1.49), ca = C(fo), zz = S(t * .55) * .02 - S(w - .5) * .06 * (sm + mv * ld * .4) - v('roll') * .10, yb = SPINO_YB;
  for (const b of [0, 1, 2, 3, 8, 9]) for (let r = 0; r < 3; r++) { const k = b * 12 + r * 4, a0 = O[k], a1 = O[k + 1], a2 = O[k + 2], n = -a0 * sa + a1 * ca + a2 * zz; F[k + 1] = n; F[k + 3] = O[k + 3] + (a1 - n) * yb; }
  return rig;
}

/* sisik buaya: pelat tak beraturan, kerut, pori; a = kilap basah */
function spinoTexture(R, size) {
  const B0 = new Uint8Array(size * size * 4), Hh = new Float32Array(size * size), Gg = new Float32Array(size * size);
  for (let y = 0, k = 0; y < size; y++) for (let x = 0; x < size; x++, k++) {
    const u = x / size, v = y / size, wx = N.fbm(u, v, 5, 2) * .06, wy = N.fbm(u + .3, v + .5, 5, 2) * .06; let w = N.worley((u + wx) * 12, (v + wy) * 12, 12); const e1 = smooth(.015, .22, w.f2 - w.f1), id = w.id, dome = 1 - smooth(0, .75, w.f1); w = N.worley(u * 37 + wx * 9, v * 37 + wy * 9, 37); const e2 = smooth(.02, .30, w.f2 - w.f1), d2 = 1 - smooth(.1, .8, w.f1), m = smooth(.40, .60, N.fbm(u + .7, v, 4, 3));
    const wr = Math.abs(N.fbm(u, v + .2, 8, 4) - .5) * 2, pit = smooth(.80, .90, N.vn(u * 90, v * 90, 90)); Hh[k] = clamp(lerp(e2 * (.30 + .38 * d2), e1 * (.45 + .25 * id + .28 * dome) - pit * .10, m) * smooth(0, .07, wr) + .05 * N.vn(u * 160, v * 160, 160), 0, 1); Gg[k] = .45 + .6 * N.fbm(u + .1, v + .6, 6, 4);
  }
  R.nrm(B0, Hh, size, size, 3.6); for (let k = 0; k < size * size; k++) { B0[k * 4 + 2] = Hh[k] * 255; B0[k * 4 + 3] = clamp(Gg[k], 0, 1) * 255; } return R.tex(B0, size, size);
}
/* selaput layar: urat bercabang yang menebal ke pangkal, kerut tegak, noda */
function spinoSailTexture(R, size) {
  const B0 = new Uint8Array(size * size * 4), Hh = new Float32Array(size * size), Dd = new Float32Array(size * size), Gg = new Float32Array(size * size);
  for (let y = 0, k = 0; y < size; y++) for (let x = 0; x < size; x++, k++) {
    const u = x / size, v = y / size, wx = (N.fbm(u, v, 4, 4) - .5) * .20, wy = (N.fbm(u + .4, v + .2, 4, 4) - .5) * .16;
    const a = Math.abs(((u + wx) * 9 % 1 + 1) % 1 - .5) * 2, V1 = smooth(.14, .02, a) , b = N.worley((u + wx * .8) * 14, (v + wy * .8) * 14, 14), V2 = smooth(.10, .015, b.f2 - b.f1), c = N.worley((u + wx * .4) * 34, (v + wy * .4) * 34, 34), V3 = smooth(.12, .02, c.f2 - c.f1), wr = N.fbm(u, v, 24, 2), st = N.fbm(u + .5, v + .5, 5, 4);
    const ve = Math.max(V1, V2 * .75, V3 * .35); Hh[k] = clamp(.42 + ve * .42 + (wr - .5) * .35, 0, 1); Dd[k] = clamp(.78 - ve * .52 + (st - .5) * .7, .05, 1); Gg[k] = .4 + .6 * st;
  }
  R.nrm(B0, Hh, size, size, 2.4); for (let k = 0; k < size * size; k++) { B0[k * 4 + 2] = Dd[k] * 255; B0[k * 4 + 3] = clamp(Gg[k], 0, 1) * 255; } return R.tex(B0, size, size);
}
