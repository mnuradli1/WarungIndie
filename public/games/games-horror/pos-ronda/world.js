'use strict';
const World = (() => {
  const T = Art.T, B = Engine.Builder; let S = null;
  const LAMP = { x: .95, y: 2.35, z: -.75, i: 1.25, r: 9.5, on: true };
  const HOUSES = [[9.5, -7.5], [12.5, -3.2], [9.2, 1.2], [13.5, 4.6], [17, -7], [18, .4], [9.8, 7.2], [17.5, 7.5]];
  /* jalur pendekatan: 0 kebun bambu (kiri), 1 kuburan (belakang), 2 atap (atas/depan) */
  const LANES = [[[-9.6, -2.6], [-7.3, 1.1], [-5.3, -1.2], [-3.5, .5], [-2.25, -.25]], [[-1.6, 11], [1.3, 8], [-.9, 5.4], [.6, 3.6], [0, 2.25]], [[-1, -1], [-.9, -.2], [.4, -.5], [-.55, -1.95], [.05, -1.5]]];
  /* jalan setapak ke gubuk penggali kubur; hanya dibangun untuk pukul 03.00 */
  const JALUR = [[0, 2.6], [-2.4, 7], [2.3, 11.5], [-2.2, 16], [1, 20.4], [0, 23.6]], NISAN = [.95, 8.5], GUBUK = { x: 0, y: 2.1, z: 24.6, i: .95, r: 6.5, on: true }; let nis = null, nisN = '';
  const keJalur = (x, z) => { let m = 1e9; for (let i = 1; i < JALUR.length; i++) { const [a, b] = JALUR[i - 1], [c, d] = JALUR[i], l = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l)); m = Math.min(m, Math.hypot(a + (c - a) * t - x, b + (d - b) * t - z)); } return m; };
  function build(dark, jalan = 0, nama = '', openGate = false) {
    S = { meshes: [], dyn: {}, LANES, LAMP, batu: [[-1.1, .9, 1.35], [0, .8, 1.35], [1.1, .9, 1.35]], lamps: jalan ? jalan === 2 ? [LAMP, GUBUK] : [GUBUK] : [LAMP] }; let b = new B(); const out = []; const cut = () => { out.push(b); b = new B(); };
    const ground = (x0, z0, x1, z1, t, step, y = 0, rep = 2.4) => { const w = x1 - x0, d = z1 - z0; b.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], t, { nu: Math.ceil(w / step), nv: Math.ceil(d / step), u0: x0 / rep, u1: x1 / rep, v0: z0 / rep, v1: z1 / rep }); };
    ground(-5, -6, 5, 5, T.grass, 1); cut(); ground(-28, -6, -5, 14, T.grass, 5); cut(); ground(5, -12, 28, 14, T.grass, 5); cut(); ground(-28, -34, 28, -6, T.grass, 7); cut(); ground(-5, 5, 5, 20, T.grass, 3); cut();
    ground(-1.7, -7, 1.7, -1.6, T.road, .85, .008); cut(); ground(-1.7, -34, 1.7, -7, T.road, 3, .008); cut(); ground(1.7, -3.4, 8, -1.6, T.road, 1.2, .008); ground(8, -3.6, 24, -1.4, T.road, 4, .008); cut();
    // pos: panggung, tiang, meja, gedek, atap, jadwal ronda, gelas blirik, radio
    b.box(0, 0, .1, 3.1, .4, 2.5, T.wood, { rep: .8 }); for (const x of [-1.45, 1.45]) for (const z of [-1.05, 1.25]) b.box(x, .4, z, .1, 2.3, .1, T.dark);
    b.box(0, .98, -.92, 2.8, .05, .42, T.wood); for (const x of [-1.2, 1.2]) b.box(x, .4, -.92, .07, .58, .07, T.dark);
    b.box(-1.03, .4, 1.27, .8, 2, .04, T.anyam, { rep: 1.6 }); b.box(1.03, .4, 1.27, .8, 2, .04, T.anyam, { rep: 1.6 }); b.box(0, .4, 1.27, 1.28, .62, .04, T.anyam, { rep: 1.6 }); b.box(0, 1.02, 1.27, 1.34, .05, .1, T.dark);
    /* papan jadwal ronda di dinding gedek belakang */
    b.box(-1.03, 1.45, 1.23, .48, .54, .025, { k: T.jadwal, s: T.dark });
    b.quad([-1.9, 2.55, -1.6], [1.9, 2.55, -1.6], [1.9, 3.15, .1], [-1.9, 3.15, .1], T.roof, { ds: true, nu: 4, nv: 2 }); b.quad([1.9, 2.55, 1.8], [-1.9, 2.55, 1.8], [-1.9, 3.15, .1], [1.9, 3.15, .1], T.roof, { ds: true, nu: 4, nv: 2 }); b.box(0, 2.62, -1.05, 3.1, .07, .07, T.dark);
    /* pengait petromaks dan balok gantung kentongan */
    b.box(.95, 2.55, -.75, .02, .22, .02, T.black); b.box(-.95, 2.48, -.85, .28, .04, .04, T.dark);
    b.at(.05, 1.032, -.9, .12); b.quad([-.17, 0, .12], [.17, 0, .12], [.17, 0, -.12], [-.17, 0, -.12], T.bookT); b.at(0, 0, 0);
    b.lathe(.5, -.92, [[.046, 1.03], [.05, 1.11], [.046, 1.13]], 8, T.mug, { ds: true });
    b.box(-.95, 1.03, -.98, .34, .2, .13, { f: T.radio, s: T.dark });
    // tiang portal + pemberat
    b.box(-1.75, 0, -2.9, .16, 1.15, .16, T.wood); b.box(-1.95, 0, -2.9, .24, .32, .24, T.stone); b.box(1.75, 0, -2.9, .16, 1.05, .16, T.wood);
    // pagar kuburan di belakang pos: tertutup jam 00-02, terbuka mulai jam 03.00
    const buka = openGate || jalan > 0;
    for (const x of [-2.4, -1.15, 1.15, 2.4]) b.box(x, 0, 4.6, .1, 1.15, .1, T.dark);
    b.box(-1.78, .35, 4.6, 1.25, .07, .05, T.wood); b.box(-1.78, .82, 4.6, 1.25, .07, .05, T.wood);
    b.box(1.78, .35, 4.6, 1.25, .07, .05, T.wood); b.box(1.78, .82, 4.6, 1.25, .07, .05, T.wood);
    if (!buka) {
      b.box(0, .35, 4.6, 2.25, .06, .04, T.wood); b.box(0, .82, 4.6, 2.25, .06, .04, T.wood);
      for (const x of [-.7, -.25, .25, .7]) b.box(x, .15, 4.6, .05, .9, .04, T.dark);
    } else {
      b.at(1.15, 0, 4.6, 1.12);
      b.box(-.6, .35, 0, 1.15, .06, .04, T.wood); b.box(-.6, .82, 0, 1.15, .06, .04, T.wood);
      for (const x of [-.95, -.55, -.18]) b.box(x, .15, 0, .05, .9, .04, T.dark);
      b.at(0, 0, 0);
    }
    cut();
    // kebun bambu
    const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), rr = (a, c) => a + rnd() * (c - a);
    const clump = (x, z, h) => { for (let k = 0; k < 2; k++) { const a = rr(0, 3.1); b.at(x, 0, z, a); b.quad([-.62, 0, 0], [.62, 0, 0], [.75, h, .3], [-.5, h, .3], T.bam, { ds: true, v1: 1.6 }); b.quad([-1.4, h * .62, .1], [1.4, h * .62, .1], [1.7, h * 1.12, .5], [-1.6, h * 1.12, .5], T.leaf, { ds: true }); } b.at(0, 0, 0); };
    for (let i = 0; i < 25; i++) { const x = rr(-12, -4.4), z = rr(-9, 6.5); if (LANES[0].some(l => Math.hypot(l[0] - x, l[1] - z) < 1.05)) continue; clump(x, z, rr(3.6, 5.4)); if (i % 9 === 8) cut(); } cut();
    for (let i = 0; i < 12; i++) clump((i % 2 ? 1 : -1) * rr(3.4, 7), rr(-22, -7.5), rr(3.2, 5)); cut();
    // kuburan di belakang
    for (let i = 0; i < 11; i++) { const x = rr(-5.5, 5.5), z = rr(5.2, 13); if (LANES[1].some(l => Math.hypot(l[0] - x, l[1] - z) < .8) || jalan && (keJalur(x, z) < 1 || Math.hypot(x - NISAN[0], z - NISAN[1]) < 1.6)) continue; S.batu.push([x, z - .35, .5], [x, z + .35, .5]); b.at(x, 0, z, rr(-.12, .12)); b.box(0, 0, 0, .55, .16, 1.25, T.stone); b.box(0, .1, -.58, .24, .52, .07, T.stone); b.box(0, .1, .58, .2, .4, .07, T.stone); b.at(0, 0, 0); } clump(-6.5, 9, 4.6); clump(6.2, 11, 4.4); cut();
    if (jalan) {
      ground(-28, 5, 28, 38, T.grass, 4, -.02); cut(); for (let i = 1; i < JALUR.length; i++) { const [x0, z0] = JALUR[i - 1], [x1, z1] = JALUR[i], l = Math.hypot(x1 - x0, z1 - z0); b.at(x0, .012 + i * .001, z0, Math.atan2(x1 - x0, z1 - z0)); b.quad([.42, 0, -.2], [-.42, 0, -.2], [-.42, 0, l + .2], [.42, 0, l + .2], T.road, { nv: Math.ceil(l), v1: l / 2.4, u1: .4 }); b.at(0, 0, 0); } cut();
      for (let i = 0, k = 0; i < 90 && k < 30; i++) { const x = rr(-6.4, 6.4), z = rr(6, 23.5); if (keJalur(x, z) < 1 || Math.hypot(x - NISAN[0], z - NISAN[1]) < 1.6 || Math.hypot(x - 3.9, z - 15) < 1.6 || S.batu.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.25)) continue; k++; b.at(x, 0, z, rr(-.2, .2)); const t = rr(.4, .8); b.box(0, 0, 0, .55, .16, 1.25, T.stone); b.box(0, .1, -.58, .26, t, .07, T.stone); b.box(0, .1, .58, .2, t * .7, .07, T.stone); b.at(0, 0, 0); S.batu.push([x, z - .35, .5], [x, z + .35, .5]); if (k % 8 === 7) cut(); } cut();
      // nisan baru, pohon besar, gubuk
      if (nisN !== nama) { nisN = nama; nis = Art.X(64, 64, g => { g.fillStyle = '#8d8a80'; g.fillRect(0, 0, 64, 64); Art.speck(g, 64, 64, 200, .2); g.fillStyle = '#14110e'; g.textAlign = 'center'; let p = 17; do g.font = 'bold ' + p-- + 'px serif'; while (p > 7 && g.measureText(nama).width > 58); g.fillText(nama, 32, 30); g.fillRect(14, 38, 36, 1); g.font = '9px serif'; g.fillText('Penjaga', 32, 50); }); }
      const [nx, nz] = NISAN; b.at(nx, 0, nz, -.5); b.ball(0, .02, .75, .42, .2, .8, 9, 5, T.road); b.box(0, 0, 0, .52, .72, .08, { f: nis, k: nis, s: T.stone }); b.at(0, 0, 0); S.batu.push([nx, nz, .5], [nx - .35, nz + .65, .5]);
      b.limb(3.9, 0, 15, 3.7, 3.4, 15.1, .62, .38, 9, T.dark); for (const [a, c, e] of [[2.2, 4.6, 14.2], [5.4, 4.9, 15.6], [3.9, 5.4, 16.4], [4.4, 4.7, 13.3]]) b.limb(3.7, 3.2, 15.1, a, c, e, .24, .09, 6, T.dark); for (let i = 0; i < 9; i++) { const a = i * .7, r = .6 + (i % 3) * .5; b.at(3.8 + Math.sin(a) * r, 0, 15 + Math.cos(a) * r, a); b.quad([-1.3, 2.1 + (i % 3) * .4, 0], [1.3, 2.1 + (i % 3) * .4, 0], [1.6, 5.2, .3], [-1.6, 5.2, .3], T.leaf, { ds: true }); } b.at(0, 0, 0); S.batu.push([3.9, 15, .95]); cut();
      b.at(0, 0, 26.2, Math.PI); b.box(0, 0, 0, 3, 2.1, 2.2, T.anyam, { rep: 1.2 }); b.box(0, 0, 1.1, .8, 1.75, .05, T.dark); b.quad([-1.8, 2, 1.7], [1.8, 2, 1.7], [1.8, 2.9, 0], [-1.8, 2.9, 0], T.roof, { ds: true, nu: 3 }); b.at(0, 0, 0); b.ball(0, 2.1, 24.6, .06, .08, .06, 7, 5, T.lamp, { em: 240 }); for (const x of [-1.2, 1.25]) b.limb(x, 0, 24.95, x + .1, 1.4, 25.05, .025, .025, 4, T.wood); b.box(-1.15, 0, 24.75, .26, .36, .05, T.metal); for (const [x, z] of [[-6.4, 12], [-6.6, 18], [6.5, 20], [-5.8, 23.5], [6, 25]]) clump(x, z, 4.4); cut();
    }
    // rumah warga; yang padam tidak menyala lagi
    HOUSES.forEach(([x, z], i) => { const off = i >= 8 - dark, w = 2.7; b.at(x, 0, z, -Math.PI / 2 + (i % 3 - 1) * .13); b.box(0, 0, 0, w, 1.9, 2.4, T.house); b.quad([-1.65, 1.8, 1.5], [1.65, 1.8, 1.5], [1.65, 2.75, 0], [-1.65, 2.75, 0], T.roof, { ds: true }); b.quad([1.65, 1.8, -1.5], [-1.65, 1.8, -1.5], [-1.65, 2.75, 0], [1.65, 2.75, 0], T.roof, { ds: true }); for (const k of [-1, 1]) b.quad([k * .8 - .27, .8, 1.215], [k * .8 + .27, .8, 1.215], [k * .8 + .27, 1.42, 1.215], [k * .8 - .27, 1.42, 1.215], off ? T.winO : T.win, off ? {} : { em: 235 }); b.box(0, 0, 1.21, .5, 1.45, .03, T.dark); b.at(0, 0, 0); if (i % 3 === 2) cut(); }); cut();
    S.meshes = out.map(o => o.build()); Engine.bake(S.meshes, S.lamps, null);
    const mk = f => { const q = new B(); f(q); return q.build(); }, D = S.dyn;
    D.pole = mk(q => q.box(1.75, -.04, 0, 3.6, .08, .08, T.pole));
    const lamp = t => mk(q => { q.lathe(0, 0, [[.09, -.2], [.1, -.12], [.05, -.1]], 9, T.metal, { ds: true }); q.lathe(0, 0, [[.05, -.1], [.062, -.02], [.05, .06]], 9, t, t === T.lamp ? { em: 250 } : {}); q.lathe(0, 0, [[.17, .06], [.05, .13], [.03, .17]], 9, T.metal, { ds: true }); q.box(0, .16, 0, .01, .22, .01, T.black); });
    if (jalan) D.jeriken = mk(q => { const m = Art.flat(150, 44, 30, .2); q.box(0, 0, 0, .34, .4, .2, m); q.box(-.06, .4, 0, .2, .05, .05, T.dark); q.lathe(.11, 0, [[.035, .4], [.035, .47], [.001, .475]], 6, T.metal); });
    D.lampA = lamp(T.lamp); D.lampB = lamp(T.lampO);
    D.kent = mk(q => { q.lathe(0, 0, [[.001, -.3], [.085, -.29], [.1, -.05], [.09, .24], [.001, .27]], 9, T.wood); q.box(0, -.2, .092, .028, .36, .02, T.black); q.box(0, .26, 0, .01, .2, .01, T.black); });
    D.shadow = mk(q => q.quad([-.42, 0, 0], [.42, 0, 0], [.6, 0, -2.1], [-.6, 0, -2.1], T.shadow, { ds: true, v0: 0, v1: 1 }));
    D.laron = mk(q => q.quad([-.032, -.018, 0], [.032, -.018, 0], [.032, .018, 0], [-.032, .018, 0], T.laron, { ds: true, em: 215 }));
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
  let jari; /* jari yang merambat di tiang pos */
  function jariMesh() { if (jari) return jari; return jari = [0, 1, 2, 3].map(i => { const q = new B(), y = -i * .055; q.limb(-.12, y, .02, .02, y + .012, .06, .017, .014, 5, T.mSkin); q.limb(.02, y + .012, .06, .11, y - .012, .02, .014, .005, 5, T.mSkin); return q.build(); }); }
  return { build, monster, jariMesh, LAMP, LANES, JALUR, NISAN, HOUSES, GUBUK };
})();
