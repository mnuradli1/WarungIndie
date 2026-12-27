'use strict';
/* Kabin lori baja L-7: 2,4 x 3,8 meter. Depan = -z. Dinding digambar dengan penyok yang bisa bertambah. */
const World = (() => {
  const T = Art.T, B = Engine.Builder, X = 1.2, Z0 = -1.9, Z1 = 1.9, H0 = 2.2; let S;
  const mk = f => { const q = new B(); f(q); return q.build(); };
  const LAMP = { x: 0, y: 1.92, z: -.25, r: 4.6, i: 1.7, on: true };
  function build() {
    S = { dents: [], sheets: { kiri: Art.carbon(), kanan: Art.carbon(), belakang: Art.carbon(), atas: Art.carbon() } }; const m = S.m = {};
    const n = { nu: 16, nv: 11 };
    m.kiri = mk(q => q.quad([-X, 0, Z1], [-X, 0, Z0], [-X, H0, Z0], [-X, H0, Z1], T.wall, { ...n, u1: 2, v1: 1.2 }));
    m.kanan = mk(q => q.quad([X, 0, Z0], [X, 0, Z1], [X, H0, Z1], [X, H0, Z0], T.wall, { ...n, u1: 2, v1: 1.2 }));
    m.depan = mk(q => q.quad([-X, 0, Z0], [X, 0, Z0], [X, H0, Z0], [-X, H0, Z0], T.wall, { ...n, u1: 1.3, v1: 1.2 }));
    m.belakang = mk(q => {
      q.quad([X, 0, Z1], [.45, 0, Z1], [.45, H0, Z1], [X, H0, Z1], T.wall, { nu: 5, nv: 11, u1: .4, v1: 1.2 });
      q.quad([-.45, 0, Z1], [-X, 0, Z1], [-X, H0, Z1], [-.45, H0, Z1], T.wall, { nu: 5, nv: 11, u1: .4, v1: 1.2 });
      q.quad([.45, 1.95, Z1], [-.45, 1.95, Z1], [-.45, H0, Z1], [.45, H0, Z1], T.wall, { u1: .5, v1: .2 });
    });
    m.atas = mk(q => q.quad([-X, H0, Z0], [X, H0, Z0], [X, H0, Z1], [-X, H0, Z1], T.roof, { nu: 11, nv: 16, u1: 1.2, v1: 2 }));
    m.lantai = mk(q => q.quad([-X, 0, Z1], [X, 0, Z1], [X, 0, Z0], [-X, 0, Z0], T.floor, { nu: 10, nv: 15, u1: 3, v1: 5 }));
    m.isi = mk(q => {
      // meja kendali
      q.quad([-X, .78, -1.36], [X, .78, -1.36], [X, .98, Z0], [-X, .98, Z0], T.panel, { nu: 6, nv: 2, u1: 2, v1: .5 });
      q.quad([-X, 0, -1.36], [X, 0, -1.36], [X, .78, -1.36], [-X, .78, -1.36], T.panel, { nu: 5, nv: 2, u1: 2, v1: .7 });
      const label = (x, y, z, w, t, a = 0) => { q.at(x, y, z, a); q.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, w / 2, 0], [-w / 2, w / 2, 0], t); q.at(0, 0, 0); };
      label(0, .6, -1.35, .24, T.lGas); label(-.68, .6, -1.35, .24, T.lWes); label(.62, .6, -1.35, .24, T.lGema);
      label(0, 1.86, -1.88, .3, T.lIntip); label(1.18, 1.75, -.2, .26, T.lRekam, -Math.PI / 2);
      label(1.18, 1.72, .72, .26, T.lUdara, -Math.PI / 2); label(-.9, 1.98, -1.88, .24, T.lNo);
      // pelat baja bekas jendela samping yang dilas mati (cerita regu pertama 1948)
      q.box(-1.19, 1.34, .72, .025, .44, .56, T.las);
      q.box(1.19, 1.28, .25, .025, .42, .48, T.las);
      // bingkai angka, gema, intip
      q.box(-.45, 1.22, -1.86, .5, .3, .07, T.dark); q.box(.55, 1.16, -1.86, .86, .48, .06, T.dark);
      q.box(0, 1.5, -1.87, .5, .07, .08, T.brass); q.box(0, 1.76, -1.87, .5, .06, .08, T.brass);
      // telepon
      q.box(-1.13, 1.2, -.85, .13, .42, .28, T.black); q.box(-1.05, 1.24, -.85, .06, .1, .18, T.brass);
      q.limb(-1.1, 1.2, -.75, -1.14, .4, -.7, .012, .012, 4, T.black);
      // rumah lampu indikator kecil (udara, telepon, patok)
      q.box(1.165, 1.665, .5, .03, .07, .07, T.dark); q.box(-1.08, 1.545, -.98, .04, .07, .07, T.dark);
      // papan kerja
      q.box(-1.18, 1.1, .1, .03, .72, .56, T.wood);
      q.at(-1.155, 0, .1, Math.PI / 2); q.quad([-.24, 1.14, 0], [.24, 1.14, 0], [.24, 1.78, 0], [-.24, 1.78, 0], T.rules);
      q.at(-1.18, 0, -.35, Math.PI / 2); q.quad([-.14, 1.2, .012], [.2, 1.2, .012], [.2, 1.7, .012], [-.14, 1.7, .012], T.map);
      q.at(0, 0, 0);
      // alat rekam: meja kecil, corong
      q.box(1.02, 0, -.3, .34, .9, .5, T.wood); q.box(1.02, .9, -.3, .3, .1, .44, T.dark);
      q.lathe(1.02, -.42, [[.09, 1], [.09, 1.025]], 10, T.brass); q.lathe(1.02, -.18, [[.09, 1], [.09, 1.025]], 10, T.brass);
      q.limb(1.08, 1.05, -.05, 1.12, 1.4, -.05, .02, .09, 8, T.brass);
      // pompa dan meteran
      q.box(1.02, 0, .72, .3, .1, .34, T.dark); q.lathe(1.02, .72, [[.08, .1], [.08, .62], [.03, .64]], 9, T.brass);
      q.box(1.18, 1.2, .72, .03, .44, .44, T.dark);
      // pipa keliling
      for (const s of [-1, 1]) { q.limb(s * 1.13, .3, -1.3, s * 1.13, .3, 1.85, .035, .035, 6, T.metal); q.limb(s * 1.12, 2.08, -1.85, s * 1.12, 2.08, 1.85, .04, .04, 6, T.brass); }
      q.limb(-1.13, .3, 1.82, 1.13, .3, 1.82, .035, .035, 6, T.metal); q.limb(1.13, .3, 1.8, 1.13, 2.08, 1.8, .035, .035, 6, T.metal);
      // bangku
      q.box(-.93, .4, 1.25, .46, .06, 1.1, T.wood); for (const z of [.78, 1.72]) q.box(-.93, 0, z, .4, .4, .06, T.dark); q.box(-1.15, .7, 1.25, .04, .4, 1.1, T.wood);
      // engsel pintu, tiang atap
      for (const y of [.3, 1.1, 1.8]) q.box(.5, y, 1.86, .1, .12, .05, T.dark);
      for (const z of [-.65, .55]) q.box(0, 2.14, z, 2.4, .07, .08, T.dark);
      q.box(-.62, 2, 1.87, .1, .1, .05, T.brass);
    });
    for (const k in m) { m[k].p0 = m[k].pos.slice(); m[k].n0 = m[k].nor.slice(); m[k].dir = SISI[k]; }
    penyok(); S.lampAt = (x, y, z) => Engine.lampAt(x, y, z, [LAMP], null);
    const D = S.d = {};
    D.door = mk(q => { q.box(-.45, .02, 0, .9, 1.92, .06, { f: T.door, k: T.door, s: T.dark }); q.quad([-.72, 1.6, -.034], [-.18, 1.6, -.034], [-.18, 1.72, -.034], [-.72, 1.72, -.034], T.lPintu, { u0: 1, u1: 0, ds: true }); });
    D.wheel = mk(q => { for (let i = 0; i < 12; i++) { const a = i * .5236, b = a + .5236; q.limb(Math.cos(a) * .19, Math.sin(a) * .19, 0, Math.cos(b) * .19, Math.sin(b) * .19, 0, .022, .022, 5, T.red); } for (let i = 0; i < 3; i++) { const a = i * 1.047; q.limb(-Math.cos(a) * .19, -Math.sin(a) * .19, 0, Math.cos(a) * .19, Math.sin(a) * .19, 0, .014, .014, 4, T.metal); } q.ball(0, 0, 0, .045, .045, .04, 6, 5, T.brass); });
    D.valve = mk(q => { for (let i = 0; i < 8; i++) { const a = i * .785, b = a + .785; q.limb(Math.cos(a) * .08, Math.sin(a) * .08, .06, Math.cos(b) * .08, Math.sin(b) * .08, .06, .014, .014, 4, T.green); } q.limb(-.08, 0, .06, .08, 0, .06, .01, .01, 4, T.metal); q.limb(0, 0, -.06, 0, 0, .07, .025, .02, 5, T.brass); });
    D.lever = mk(q => { q.limb(0, 0, 0, 0, .3, 0, .018, .014, 5, T.metal); q.ball(0, .33, 0, .045, .05, .045, 7, 5, T.red); });
    D.leverB = mk(q => { q.limb(0, 0, 0, 0, .28, 0, .018, .014, 5, T.metal); q.ball(0, .31, 0, .04, .045, .04, 7, 5, T.brass); });
    D.hammer = mk(q => { q.limb(0, 0, 0, 0, .3, 0, .014, .016, 5, T.wood); q.box(0, .28, 0, .07, .07, .17, T.metal); });
    D.lamp = mk(q => { q.box(0, -.02, 0, .01, .26, .01, T.black); q.lathe(0, 0, [[.13, -.08], [.1, 0], [.03, .04]], 8, T.dark, { ds: true }); q.ball(0, -.09, 0, .05, .065, .05, 7, 5, T.lamp, { em: 230 }); });
    D.lampO = mk(q => { q.box(0, -.02, 0, .01, .26, .01, T.black); q.lathe(0, 0, [[.13, -.08], [.1, 0], [.03, .04]], 8, T.dark, { ds: true }); q.ball(0, -.09, 0, .05, .065, .05, 7, 5, T.lampO); });
    D.lamp.tanpaBayang = D.lampO.tanpaBayang = true;
    D.hand = mk(q => { q.box(0, .04, 0, .07, .06, .24, T.black); q.ball(0, .06, -.11, .05, .04, .05, 6, 4, T.black); q.ball(0, .06, .11, .05, .04, .05, 6, 4, T.black); });
    D.reel = mk(q => { for (let i = 0; i < 3; i++) { const a = i * 2.094; q.box(Math.sin(a) * .045, 0, Math.cos(a) * .045, .03, .012, .03, T.black); } });
    D.pump = mk(q => { q.limb(0, 0, 0, 0, .3, 0, .014, .014, 5, T.metal); q.box(0, .3, 0, .06, .03, .24, T.wood); });
    D.needle = mk(q => q.quad([-.008, -.03, 0], [.008, -.03, 0], [.005, .14, 0], [-.005, .14, 0], T.needle, { ds: true, em: 205 }));
    const face = (t, w, h, o) => mk(q => q.quad([-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0], t, { ds: true, ...o }));
    D.odo = face(T.odo, .42, .21, { em: 201 }); D.echo = face(T.echo, .78, .39, { em: 201 }); D.arrow = face(T.arrow, .24, .12, { em: 201 });
    D.gauge = face(T.gauge, .4, .4, { em: 201 }); D.cover = face(T.dark, .42, .2);
    D.slit = face(T.rail, .42, .2, { em: 150 }); D.slitE = face(T.eye, .42, .2, { em: 130 });
    D.eyeB = face(T.eyeB, 1.5, .75); D.void = face(T.void, 1.2, 2.2, { em: 201 }); D.dawn = face(T.dawn, 3.4, 3.4, { em: 250 });
    D.label = face(T.red, .05, .05, { em: 220 }); D.label.tanpaBayang = true;
    D.glint = mk(q => { for (const k of [-1, 1]) q.quad([k * .042 - .006, -.006, 0], [k * .042 + .006, -.006, 0], [k * .042 + .006, .006, 0], [k * .042 - .006, .006, 0], T.glint, { ds: true, em: 200 }); });
    D.glint.tanpaBayang = true;
    D.foto = T.foto.map(t => mk(q => { q.box(0, -.13, -.012, .4, .26, .012, T.wood); q.quad([-.18, -.11, .004], [.18, -.11, .004], [.18, .11, .004], [-.18, .11, .004], t); }));
    D.tapak = face(T.tapak, .27, .27); D.tapak.tanpaBayang = true;
    D.gores = T.gores.map(t => { const g = face(t, .22, .22); g.tanpaBayang = true; return g; });
    D.sheet = {}; for (const k in S.sheets) { D.sheet[k] = face(S.sheets[k].t, .44, .44, { em: 118 }); D.sheet[k].tanpaBayang = true; }
    const arm = mk(q => { q.limb(0, 0, 0, .05, .02, -.55, .055, .042, 6, T.suit); q.limb(.05, .02, -.55, 0, 0, -1.05, .04, .028, 6, T.skin); q.ball(0, 0, -1.1, .045, .025, .06, 6, 5, T.skin); for (let i = 0; i < 4; i++) q.limb((i - 1.5) * .022, 0, -1.13, (i - 1.5) * .045, .01 - Math.abs(i - 1.5) * .01, -1.33, .013, .008, 4, T.skin); q.limb(.04, 0, -1.08, .1, .02, -1.2, .013, .009, 4, T.skin); });
    D.arm = arm;
    // penumpang duduk dan berdiri
    const head = v => q => { q.ball(0, 0, 0, [.12, .112, .13, .12][v], [.16, .175, .15, .165][v], .13, 14, 11, T.pFace, { f: Engine.tengkorak({ mata: [.55, .34], mulut: -.6, rongga: [.24, .3, .2, .27][v], buka: [.18, .3, .12, .24][v], rahang: [.2, .5, .06, .32][v], tirus: [.22, .4, .1, .3][v], miring: [0, .1, 0, -.16][v] }) }); q.lathe(0, 0, [[.135, .08], [.13, .2], [.001, .21]], 10, T.peci, { ds: true }); q.ball(0, .03, -.03, .125, .14, .12, 8, 5, T.peci); };
    D.heads = [0, 1, 2, 3].map(v => mk(head(v))); D.pHead = D.heads[0];
    D.sit = mk(q => { q.lathe(0, 0, [[.2, .45], [.18, .7], [.22, .98], [.08, 1.1]], 9, T.suit, { sz: .7, ds: true }); for (const k of [-1, 1]) { q.limb(k * .1, .5, .05, k * .12, .5, .45, .085, .07, 6, T.suit); q.limb(k * .12, .5, .45, k * .12, .04, .45, .065, .05, 6, T.suit); q.limb(k * .21, .98, 0, k * .27, .7, .12, .055, .045, 6, T.suit); q.limb(k * .27, .7, .12, k * .1, .57, .4, .04, .03, 6, T.skin); } });
    D.stand = mk(q => { q.lathe(0, 0, [[.17, .8], [.18, 1.05], [.23, 1.42], [.08, 1.54]], 9, T.suit, { sz: .7, ds: true }); for (const k of [-1, 1]) { q.limb(k * .1, .85, 0, k * .11, 0, .02, .09, .06, 6, T.suit); q.limb(k * .22, 1.42, 0, k * .3, 1.05, .05, .055, .045, 6, T.suit); q.limb(k * .3, 1.05, .05, k * .28, .72, .12, .04, .03, 6, T.skin); } });
    return S;
  }
  const SISI = { kiri: [1, 0, 0], kanan: [-1, 0, 0], depan: [0, 0, 1], belakang: [0, 0, -1], atas: [0, -1, 0] };
  /* perabot yang menghalangi cahaya lampu: [x0,y0,z0,x1,y1,z1] */
  const HALANG = [[-1.2, 0, -1.9, 1.2, .74, -1.4], [-1.14, .37, .72, -.72, .44, 1.78], [.87, 0, -.53, 1.17, .86, -.07], [.9, 0, .6, 1.1, .56, .84]];
  const teduh = (x, z, lx, lz, y, ly) => HALANG.some(b => { let a = 0, c = 1; for (const [p, d, lo, hi] of [[x, lx - x, b[0], b[3]], [y, ly - y, b[1], b[4]], [z, lz - z, b[2], b[5]]]) { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return false; continue; } let u = (lo - p) / d, v = (hi - p) / d; if (u > v) [u, v] = [v, u]; a = Math.max(a, u); c = Math.min(c, v); if (a > c) return false; } return true; });
  /* penyok: [dinding, a, b, jari2, dalam]. Bentuk, arah permukaan, dan cahayanya dihitung sekali tiap ada pukulan baru */
  const sumbu = (k, x, y, z) => [k === 'kiri' || k === 'kanan' || k === 'atas' ? z : x, k === 'atas' ? x : y];
  function penyok() {
    const m = S.m;
    for (const k in m) {
      const q = m[k], g = q.dir; if (!g) continue;
      const ds = S.dents.filter(d => d[0] === k), f = (a, b) => { let e = 0; for (const d of ds) { const w = ((a - d[1]) ** 2 + (b - d[2]) ** 2) / (d[3] * d[3]); if (w < 4) e += d[4] * Math.exp(-w * 1.6); } return e; };
      q.pos.set(q.p0); q.nor.set(q.n0);
      if (ds.length) for (let i = 0; i < q.n; i++) {
        const j = i * 3, [a, b] = sumbu(k, q.p0[j], q.p0[j + 1], q.p0[j + 2]), e = f(a, b); if (e < .002) continue;
        const da = (f(a + .02, b) - f(a - .02, b)) / .04, db = (f(a, b + .02) - f(a, b - .02)) / .04;
        const A = k === 'depan' || k === 'belakang' ? 0 : 2, C = k === 'atas' ? 0 : 1, n = [...g];
        n[A] -= da * 1.5; n[C] -= db * 1.5; const L = Math.hypot(...n);
        for (let h = 0; h < 3; h++) { q.pos[j + h] += g[h] * e; q.nor[j + h] = n[h] / L; }
      }
    }
    /* dua set cahaya, lampu berayun ke kiri dan ke kanan; tiap gambar tinggal dicampur */
    const l = Object.values(m);
    for (const [n, dx] of [['lk', -.34], ['lr', .34]]) { Engine.bake(l, [{ ...LAMP, x: dx, y: LAMP.y + .03 }], teduh); for (const q of l) q[n] = q.lamp.slice(); }
  }
  function ayun(s) { s = Math.max(0, Math.min(1, .5 + s)); for (const k in S.m) { const q = S.m[k], a = q.lk, b = q.lr, o = q.lamp; for (let i = 0; i < o.length; i++) o[i] = a[i] + (b[i] - a[i]) * s; } }
  function warp(k, push) { if (!push) return null; const g = SISI[k]; return (x, y, z) => { const [a, b] = sumbu(k, x, y, z), e = push(a, b); return [x + g[0] * e, y + g[1] * e, z + g[2] * e]; }; }
  return { build, warp, penyok, ayun, get S() { return S; } };
})();
