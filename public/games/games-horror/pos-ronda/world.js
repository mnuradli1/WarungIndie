'use strict';
const World = (() => {
  const T = Art.T, B = Engine.Builder, R = Art.R; let S = null;
  const LAMP = { x: .95, y: 2.35, z: -.75, i: 1.25, r: 9.5, on: true };
  const HOUSES = [[9.5, -7.5], [12.5, -3.2], [9.2, 1.2], [13.5, 4.6], [17, -7], [18, .4], [9.8, 7.2], [17.5, 7.5]];
  /* jalur pendekatan: 0 kebun bambu (kiri), 1 kuburan (belakang) */
  const LANES = [[[-9.6, -2.6], [-7.3, 1.1], [-5.3, -1.2], [-3.5, .5], [-2.25, -.25]], [[-1.6, 11], [1.3, 8], [-.9, 5.4], [.6, 3.6], [0, 2.25]], [[-1, -1], [-.9, -.2], [.4, -.5], [-.55, -1.95], [.05, -1.5]]];
  function build(dark) {
    S = { meshes: [], dyn: {}, LANES, LAMP }; let b = new B(); const out = []; const cut = () => { out.push(b); b = new B(); };
    const ground = (x0, z0, x1, z1, t, step, y = 0, rep = 2.4) => { const w = x1 - x0, d = z1 - z0; b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], t, { nu: Math.ceil(w / step), nv: Math.ceil(d / step), u0: x0 / rep, u1: x1 / rep, v0: z0 / rep, v1: z1 / rep }); };
    ground(-5, -6, 5, 5, T.grass, 1); cut(); ground(-28, -6, -5, 14, T.grass, 5); cut(); ground(5, -12, 28, 14, T.grass, 5); cut(); ground(-28, -34, 28, -6, T.grass, 7); cut(); ground(-5, 5, 5, 20, T.grass, 3); cut();
    ground(-1.7, -7, 1.7, -1.6, T.road, .85, .008); cut(); ground(-1.7, -34, 1.7, -7, T.road, 3, .008); cut(); ground(1.7, -3.4, 8, -1.6, T.road, 1.2, .008); ground(8, -3.6, 24, -1.4, T.road, 4, .008); cut();
    // pos: panggung, tiang, meja, atap
    b.box(0, 0, .1, 3.1, .4, 2.5, T.wood, { rep: .8 }); for (const x of [-1.45, 1.45]) for (const z of [-1.05, 1.25]) b.box(x, .4, z, .1, 2.3, .1, T.dark);
    b.box(0, .98, -.92, 2.8, .05, .42, T.wood); for (const x of [-1.2, 1.2]) b.box(x, .4, -.92, .07, .58, .07, T.dark);
    b.box(-1.03, .4, 1.27, .8, 2, .04, T.anyam, { rep: 1.6 }); b.box(1.03, .4, 1.27, .8, 2, .04, T.anyam, { rep: 1.6 }); b.box(0, .4, 1.27, 1.28, .62, .04, T.anyam, { rep: 1.6 }); b.box(0, 1.02, 1.27, 1.34, .05, .1, T.dark);
    b.quad([-1.9, 2.55, -1.6], [1.9, 2.55, -1.6], [1.9, 3.15, .1], [-1.9, 3.15, .1], T.roof, { ds: true, nu: 4, nv: 2 }); b.quad([1.9, 2.55, 1.8], [-1.9, 2.55, 1.8], [-1.9, 3.15, .1], [1.9, 3.15, .1], T.roof, { ds: true, nu: 4, nv: 2 }); b.box(0, 2.62, -1.05, 3.1, .07, .07, T.dark);
    b.at(.05, 1.032, -.9, .12); b.quad([-.17, 0, .12], [.17, 0, .12], [.17, 0, -.12], [-.17, 0, -.12], T.bookT); b.at(0, 0, 0); b.lathe(.5, -.92, [[.045, 1.03], [.05, 1.1], [.045, 1.12]], 8, T.metal, { ds: true });
    b.box(-.95, 1.03, -.98, .34, .2, .13, { f: T.radio, s: T.dark });
    // tiang portal
    b.box(-1.75, 0, -2.9, .16, 1.15, .16, T.wood); b.box(1.75, 0, -2.9, .16, 1.05, .16, T.wood); cut();
    // kebun bambu
    const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), rr = (a, c) => a + rnd() * (c - a);
    const clump = (x, z, h) => { for (let k = 0; k < 2; k++) { const a = rr(0, 3.1); b.at(x, 0, z, a); b.quad([-.62, 0, 0], [.62, 0, 0], [.75, h, .3], [-.5, h, .3], T.bam, { ds: true, v1: 1.6 }); b.quad([-1.4, h * .62, .1], [1.4, h * .62, .1], [1.7, h * 1.12, .5], [-1.6, h * 1.12, .5], T.leaf, { ds: true }); } b.at(0, 0, 0); };
    for (let i = 0; i < 25; i++) { const x = rr(-12, -4.4), z = rr(-9, 6.5); if (LANES[0].some(l => Math.hypot(l[0] - x, l[1] - z) < 1.05)) continue; clump(x, z, rr(3.6, 5.4)); if (i % 9 === 8) cut(); } cut();
    for (let i = 0; i < 12; i++) clump((i % 2 ? 1 : -1) * rr(3.4, 7), rr(-22, -7.5), rr(3.2, 5)); cut();
    // kuburan di belakang
    for (let i = 0; i < 11; i++) { const x = rr(-5.5, 5.5), z = rr(5, 13); if (LANES[1].some(l => Math.hypot(l[0] - x, l[1] - z) < .8)) continue; b.at(x, 0, z, rr(-.12, .12)); b.box(0, 0, 0, .55, .16, 1.25, T.stone); b.box(0, .1, -.58, .24, .52, .07, T.stone); b.box(0, .1, .58, .2, .4, .07, T.stone); b.at(0, 0, 0); } clump(-6.5, 9, 4.6); clump(6.2, 11, 4.4); cut();
    // rumah warga; yang padam tidak menyala lagi
    HOUSES.forEach(([x, z], i) => { const off = i >= 8 - dark, w = 2.7; b.at(x, 0, z, -Math.PI / 2 + (i % 3 - 1) * .13); b.box(0, 0, 0, w, 1.9, 2.4, T.house); b.quad([-1.65, 1.8, 1.5], [1.65, 1.8, 1.5], [1.65, 2.75, 0], [-1.65, 2.75, 0], T.roof, { ds: true }); b.quad([1.65, 1.8, -1.5], [-1.65, 1.8, -1.5], [-1.65, 2.75, 0], [1.65, 2.75, 0], T.roof, { ds: true }); for (const k of [-1, 1]) b.quad([k * .8 - .27, .8, 1.215], [k * .8 + .27, .8, 1.215], [k * .8 + .27, 1.42, 1.215], [k * .8 - .27, 1.42, 1.215], off ? T.winO : T.win, off ? {} : { em: 235 }); b.box(0, 0, 1.21, .5, 1.45, .03, T.dark); b.at(0, 0, 0); if (i % 3 === 2) cut(); }); cut();
    S.meshes = out.map(o => o.build()); Engine.bake(S.meshes, [LAMP], null);
    const mk = f => { const q = new B(); f(q); return q.build(); }, D = S.dyn;
    D.pole = mk(q => q.box(1.75, -.04, 0, 3.6, .08, .08, T.pole));
    const lamp = t => mk(q => { q.lathe(0, 0, [[.09, -.2], [.1, -.12], [.05, -.1]], 9, T.metal, { ds: true }); q.lathe(0, 0, [[.05, -.1], [.062, -.02], [.05, .06]], 9, t, t === T.lamp ? { em: 250 } : {}); q.lathe(0, 0, [[.17, .06], [.05, .13], [.03, .17]], 9, T.metal, { ds: true }); q.box(0, .16, 0, .01, .22, .01, T.black); });
    D.lampA = lamp(T.lamp); D.lampB = lamp(T.lampO);
    D.kent = mk(q => { q.lathe(0, 0, [[.001, -.3], [.085, -.29], [.1, -.05], [.09, .24], [.001, .27]], 9, T.wood); q.box(0, -.2, .092, .028, .36, .02, T.black); q.box(0, .26, 0, .01, .2, .01, T.black); });
    D.shadow = mk(q => q.quad([-.42, 0, 0], [.42, 0, 0], [.6, 0, -2.1], [-.6, 0, -2.1], T.shadow, { ds: true, v0: 0, v1: 1 }));
    return S;
  }
  let mon;
  function monster() {
    if (mon) return mon; const q = new B(), K = T.mSkin;
    q.lathe(0, 0, [[.1, .95], [.14, 1.05], [.115, 1.3], [.17, 1.6], [.2, 1.78], [.06, 1.88]], 10, K, { sz: .6, ds: true });
    for (const k of [-1, 1]) { q.limb(k * .08, 1, 0, k * .15, .52, .11, .06, .042, 6, K); q.limb(k * .15, .52, .11, k * .13, .04, -.02, .042, .028, 6, K); q.box(k * .13, 0, .07, .08, .05, .28, K); q.limb(k * .2, 1.76, 0, k * .36, 1.16, .1, .045, .034, 6, K); q.limb(k * .36, 1.16, .1, k * .27, .5, .24, .034, .022, 6, K); for (let i = 0; i < 4; i++) q.limb(k * .27 + (i - 1.5) * .02, .5, .24, k * .27 + (i - 1.5) * .042, .24, .31, .011, .004, 4, K); }
    const head = tx => { const h = new B(); h.ball(0, 0, 0, .135, .19, .14, 14, 10, tx); for (let i = 0; i < 7; i++) { const a = Math.PI * (.4 + i * .2); h.at(Math.sin(a) * .115, 0, Math.cos(a) * .11, a); h.quad([-.08, -.5 + (i % 3) * .1, .035], [.08, -.5 + (i % 3) * .1, .035], [.07, .15, 0], [-.07, .15, 0], T.hair, { ds: true }); } h.at(0, 0, 0); h.ball(0, .06, -.03, .138, .155, .132, 10, 6, T.black); return h.build(); };
    const g = new B(); for (let i = 0; i < 8; i++) { const a = i * .785; g.at(Math.sin(a) * .1, 0, Math.cos(a) * .1 - .05, a); g.quad([-.07, -.95 + (i % 3) * .14, .02], [.07, -.95 + (i % 3) * .14, .02], [.06, -.1, 0], [-.06, -.1, 0], T.hair, { ds: true }); }
    return mon = { body: q.build(), head: head(T.mFace), headO: head(T.mFaceO), hang: g.build() };
  }
  return { build, monster, LAMP, LANES };
})();
