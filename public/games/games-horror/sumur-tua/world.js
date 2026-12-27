'use strict';
/* Lorong di bawah sumur. Peta berupa huruf, satu petak 2 meter. Hanya lapisan yang sedang dijelajahi yang dibangun.
   S tali turun, E lubang ke bawah, o minyak, k korek, T obor, n halaman, c linggis, v pintu air, K kendi, A altar,
   p lubang separuh petak, w air dangkal, W air dalam, D jeruji, P mata air, Y Bapak, R cincin, b tulang. */
const World = (() => {
  const T = Art.T, B = Engine.Builder, C = 2, F = {}, M = {}; let W = null;
  const mk = f => { const q = new B(); f(q); return q.build(); };
  const MAPS = [null, `
#####################
#S..T#...n#......o###
###..#.##.#.####.#..#
#n...#.#..#.#..#.#.##
#.##.#.#.##.#.c..#.k#
#.##...#.........##.#
#.#####.#.####.#....#
#....o#.#.#..#.####.#
####.##.#.#T.......##
##...#..#.####.###..#
#..#...##......#.#.##
#.##.#.#.####.##.#..#
#.b..#...#..E..T.##.#
####...#######.....o#
#####################`, `
#######################
#S.T.#.....wwwww#....o#
###..#.###.w###w#.###.#
#n...w.#v#.w#k#ww.#...#
#.####w#.#ww#.#.#w#.#.#
#.#..www..w##.#.#w..#.#
#.#.##w####....ww####.#
#....#wwww#.##.#w#..T.#
####.#.##wwwW#.#w#.####
#o...#.#.#.WWW.#ww...##
#.####T#.#.#W#.####.#.#
#......#...#D#....#.#.#
###.##.###.#E#.##.#.#k#
#...#....#.###..#...#.#
#.#.#.##.......##.###.#
#.#b..#o..##.#..v.....#
#######################`, `
#########################
#S..#....#K...#.....#..o#
#..T#....#....#.###.#...#
#...#....p....#.#n#...#.#
##.##.##.#.p..#.#.###.#.#
#..........#.##.....p.#.#
#.####.###.#....###.#...#
#.#..#.#...#.##.#...##.##
#...k#.#.###..#.#.#.....#
###.##.#.#A...#...#.###.#
#......#..E...T.###.#K..#
#.####.##.......#.....p.#
#.#K.#..#.##p####.###.#.#
#.#..p..#..#....#.#o#.###
#.#..####.#####.#.#...T.#
#n......#.......p....k..#
#########################`, `
###################
#####....b..#######
####..........#####
###....PPP.....####
#S.....PPP.Y....###
#.T...PPPPP......##
###....PPP......###
####......#....####
######.####..######
######...##.#######
########.R#########
###################`].map(m => m && m.trim().split('\n'));
  /* tinggi, kekasaran dinding, kabut, kedalaman */
  const INFO = [null, { h: 2.15, a: .2, d: 12, t: '1' }, { h: 2.2, a: .15, d: 27, t: '2' }, { h: 2.6, a: .02, d: 44, t: '3' }, { h: 3.5, a: .34, d: 61, t: '4' }];
  const hash = (i, j, k = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];

  /* ---------- perabot ---------- */
  function props() {
    M.arrow = mk(q => q.quad([-.3, 0, .42], [.3, 0, .42], [.3, 0, -.42], [-.3, 0, -.42], T.arrow, { ds: true }));
    M.can = mk(q => { q.lathe(0, 0, [[.001, 0], [.09, 0], [.09, .2], [.05, .24], [.03, .29], [.001, .29]], 8, T.can, { ds: true }); });
    M.match = mk(q => q.box(0, 0, 0, .16, .05, .1, T.box)); M.paper = mk(q => q.quad([-.11, .02, .15], [.11, .02, .15], [.11, .035, -.15], [-.11, .02, -.15], T.paper, { ds: true }));
    M.crow = mk(q => { q.limb(-.4, .05, 0, .4, .05, .08, .02, .02, 5, T.iron); q.limb(.4, .05, .08, .47, .13, .1, .02, .012, 5, T.iron); });
    M.torch = mk(q => { q.box(0, 1.2, -.04, .1, .22, .05, T.iron); q.limb(0, 1.24, 0, 0, 1.62, .12, .03, .045, 6, T.wood); q.ball(0, 1.66, .13, .06, .07, .06, 7, 5, T.dark); });
    M.flame = mk(q => q.quad([-.11, 0, 0], [.11, 0, 0], [.11, .44, 0], [-.11, .44, 0], T.flame, { ds: true, em: 245 }));
    M.kendi = mk(q => { q.lathe(0, 0, [[.07, 0], [.15, .1], [.16, .2], [.09, .3], [.04, .36], [.06, .43], [.001, .43]], 10, T.clay, { ds: true }); q.limb(.13, .2, 0, .24, .32, 0, .03, .015, 5, T.clay); });
    M.valve = mk(q => { q.limb(0, 0, 0, 0, .95, 0, .1, .08, 8, T.iron); q.box(0, 0, 0, .5, .14, .5, T.dark); q.limb(0, .9, -.6, 0, .9, 0, .1, .1, 8, T.iron); });
    M.wheel = mk(q => { for (let i = 0; i < 10; i++) { const a = i * .6283, b = a + .6283; q.limb(Math.cos(a) * .27, Math.sin(a) * .27, 0, Math.cos(b) * .27, Math.sin(b) * .27, 0, .028, .028, 5, T.brass); } for (const a of [.3, 1.35, 2.4]) q.limb(Math.cos(a) * .27, Math.sin(a) * .27, 0, -Math.cos(a) * .27, -Math.sin(a) * .27, 0, .016, .016, 4, T.brass); });
    M.grate = mk(q => { for (let i = 0; i < 8; i++) q.limb(-.95 + i * .27, -.2, 0, -.95 + i * .27, 2.3, 0, .03, .03, 5, T.iron); for (const y of [.3, 1.1, 1.9]) q.box(0, y, 0, 2.1, .06, .05, T.iron); });
    M.altar = mk(q => { q.box(0, 0, 0, 1.8, .5, 1.3, T.w3, { rep: .5 }); q.box(0, .5, 0, 1.95, .12, 1.45, T.f3, { rep: .5 }); for (const x of [-.55, 0, .55]) q.lathe(x, 0, [[.17, .625], [.13, .64], [.001, .63]], 8, T.dark, { ds: true }); });
    M.hole = mk(q => { q.quad([-.62, .035, .62], [.62, .035, .62], [.62, .035, -.62], [-.62, .035, -.62], T.black, { ds: true }); for (const [x, z, w, d] of [[0, -.7, 1.6, .2], [0, .7, 1.6, .2], [-.7, 0, .2, 1.3], [.7, 0, .2, 1.3]]) q.box(x, 0, z, w, .13, d, T.w3, { rep: .5 }); });
    M.planks = mk(q => { for (let i = 0; i < 5; i++) q.box(-.6 + i * .3, .13, 0, .27, .05, 1.7, T.wood); q.box(0, .18, -.5, 1.5, .05, .16, T.wood); q.box(0, .18, .5, 1.5, .05, .16, T.wood); }); M.lid = mk(q => q.box(0, .13, 0, 1.6, .14, 1.6, T.f3, { rep: .5 }));
    M.bones = mk(q => { q.ball(.1, .1, .1, .1, .11, .13, 9, 7, T.skull); for (let i = 0; i < 7; i++) { const a = i * 1.3; q.limb(Math.cos(a) * .15 - .2, .04, Math.sin(a) * .3, Math.cos(a) * .4 - .2, .05, Math.sin(a) * .5, .02, .024, 5, T.bone); } });
    /* kerangka Bapak: duduk bersandar, talinya putus di pinggang */
    M.father = mk(q => { q.lathe(0, 0, [[.16, .1], [.17, .4], [.14, .62], [.04, .7]], 8, T.shirt, { ds: true, sz: .7 }); for (const k of [-1, 1]) { q.limb(k * .09, .12, 0, k * .16, .34, .4, .06, .035, 6, T.sarong); q.limb(k * .16, .34, .4, k * .17, .03, .7, .026, .02, 5, T.bone); q.limb(k * .17, .58, 0, k * .27, .3, .12, .035, .022, 5, T.shirt); q.limb(k * .27, .3, .12, k * .2, .08, .32, .018, .016, 5, T.bone); } q.ball(.03, .82, .04, .1, .13, .115, 11, 9, T.skull); q.limb(.15, .2, .1, .5, .03, .3, .018, .018, 5, T.rope); });
    M.ring = mk(q => { for (let i = 0; i < 8; i++) { const a = i * .785, b = a + .785; q.limb(Math.cos(a) * .035, .1, Math.sin(a) * .035, Math.cos(b) * .035, .1, Math.sin(b) * .035, .008, .008, 4, T.gold, { em: 210 }); } });
    M.bucket = mk(q => { q.lathe(0, 0, [[.13, 0], [.17, .3]], 9, T.wood, { ds: true }); q.lathe(0, 0, [[.175, .22], [.18, .27]], 9, T.iron, { ds: true }); q.limb(-.17, .3, 0, 0, .46, 0, .01, .01, 4, T.iron); q.limb(.17, .3, 0, 0, .46, 0, .01, .01, 4, T.iron); });
    M.shovel = mk(q => { q.limb(0, 0, 0, .1, 1.3, -.5, .022, .02, 5, T.wood); q.box(0, 0, 0, .2, .26, .03, T.iron); });
    M.lantern = mk(q => { q.lathe(0, 0, [[.075, 0], [.075, .035], [.05, .045]], 8, T.brass, { ds: true }); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .78; q.limb(Math.cos(a) * .06, .04, Math.sin(a) * .06, Math.cos(a) * .05, .2, Math.sin(a) * .05, .005, .005, 4, T.brass); } q.lathe(0, 0, [[.066, .19], [.04, .235], [.02, .25]], 8, T.brass, { ds: true }); q.limb(-.06, .2, 0, 0, .33, 0, .005, .005, 4, T.iron); q.limb(.06, .2, 0, 0, .33, 0, .005, .005, 4, T.iron); });
    M.lflame = mk(q => q.quad([-.022, .05, 0], [.022, .05, 0], [.022, .16, 0], [-.022, .16, 0], T.flame, { ds: true, em: 250 })); /* tangan yang menggenggam gantungan: lengan baju, punggung tangan, empat jari melingkar, ibu jari */
    M.hand = mk(q => { q.limb(.3, -.3, .34, .09, .22, .09, .062, .05, 9, T.sleeve, { n: 3 }); q.limb(.1, .2, .1, .03, .32, .03, .03, .026, 8, T.arm); q.ball(.012, .345, .012, .034, .026, .04, 9, 6, T.arm); for (let i = 0; i < 4; i++) { const z = -.03 + i * .018; q.limb(.02, .362, z + .012, -.026, .356, z, .0095, .0088, 6, T.arm, { n: 2 }); q.limb(-.026, .356, z, -.02, .33, z, .0088, .0075, 6, T.arm, { n: 2 }); } q.limb(.03, .335, -.012, -.004, .322, -.038, .011, .008, 6, T.arm, { n: 2 }); });
    M.ropeH = mk(q => { q.limb(0, 0, 0, 0, 0, -1, .012, .012, 5, T.rope); }); const fist = (q, t, s) => { q.limb(-.14, -.3, .32, -.03, -.06, .07, s ? .06 : .036, s ? .048 : .03, 9, s || t, { n: 3 }); q.limb(-.035, -.07, .08, 0, -.005, .01, .029, .027, 8, t); q.ball(0, .004, -.012, .034, .034, .046, 9, 6, t); for (let i = 0; i < 4; i++) { const z = -.045 + i * .019; q.limb(-.012, .036, z, .034, .022, z, .01, .0095, 6, t, { n: 2 }); q.limb(.034, .022, z, .03, -.02, z, .0095, .008, 6, t, { n: 2 }); } }; M.fist = mk(q => fist(q, T.arm, T.sleeve));
    /* tangan lain: lengan panjang dari gelap, kuku tebal */
    M.fistX = mk(q => { q.limb(-.62, -.3, -2.3, -.42, -.22, -1, .05, .036, 8, T.skin, { n: 4 }); q.limb(-.42, -.22, -1, -.2, -.02, -.4, .036, .03, 8, T.skin); q.limb(-.2, -.02, -.4, -.02, .01, -.03, .03, .022, 8, T.skin); q.ball(0, .01, 0, .034, .036, .055, 9, 6, T.skin); for (let i = 0; i < 4; i++) { const z = -.045 + i * .026; q.limb(-.01, .045, z, .045, .03, z + .01, .011, .01, 6, T.skin, { n: 2 }); q.limb(.045, .03, z + .01, .036, -.045, z + .015, .01, .006, 6, T.skin, { n: 2 }); } });
    M.shade = mk(q => q.quad([-.5, .045, 0], [.5, .045, 0], [.5, .045, 1], [-.5, .045, 1], T.shade, { ds: true })); M.blob = mk(q => q.quad([-.5, .04, .5], [.5, .04, .5], [.5, .04, -.5], [-.5, .04, -.5], T.blob, { ds: true })); M.foot = mk(q => q.quad([-.2, .05, .28], [.2, .05, .28], [.2, .05, -.28], [-.2, .05, -.28], T.foot, { ds: true }));
    /* sumur untuk adegan naik dan turun: cincin tanah lalu batu bata di atas */
    M.ringS = mk(q => q.lathe(0, 0, [[1.18, 0], [1.24, .8], [1.14, 1.6], [1.22, 2.4], [1.18, 3.2], [1.22, 4]], 12, T.w1, { ds: true, ru: 4, rv: 2 })); M.ringB = mk(q => q.lathe(0, 0, [[1.2, 0], [1.2, 2], [1.2, 4]], 12, T.w3, { ds: true, ru: 4, rv: 2 }));
    M.mouth = mk(q => q.lathe(0, 0, [[.001, 0], [1.2, 0]], 14, T.day, { ds: true, em: 215 })); M.bottom = mk(q => q.lathe(0, 0, [[.001, 0], [1.24, 0]], 12, T.black, { ds: true })); M.ropeV = mk(q => q.limb(0, 0, 0, 0, 8, 0, .022, .022, 6, T.rope));
    M.bubble = mk(q => q.ball(0, 0, 0, .024, .026, .024, 5, 4, T.pool, { em: 205 }));
  }

  /* ---------- sosok ---------- */
  function figures() {
    const claw = (q, x, y, z, t) => { q.ball(x, y, z, .05, .07, .045, 6, 4, t); for (let i = 0; i < 4; i++) { const a = x + (i - 1.5) * .026, b = x + (i - 1.5) * .046; q.limb(a, y - .04, z, b, y - .18, z + .06, .015, .011, 6, t, { n: 3, b: -.15 }); q.limb(b, y - .18, z + .06, b, y - .33, z + .045, .012, .003, 5, t); } };
    F.haus = mk(q => {
      q.lathe(0, 0, [[.1, .92, -.12], [.15, 1.02, -.12], [.11, 1.22, -.08], [.19, 1.5, .02], [.21, 1.68, .1], [.13, 1.82, .16], [.06, 1.88, .2]], 11, T.rib, { ds: true, sz: .72 });
      for (const k of [-1, 1]) { q.limb(k * .1, 1, -.12, k * .2, .55, .14, .075, .05, 7, T.skin); q.limb(k * .2, .55, .14, k * .17, .05, -.06, .045, .03, 6, T.skin); q.box(k * .17, 0, .05, .09, .05, .34, T.skin); q.limb(k * .2, 1.7, .1, k * .38, 1.12, .04, .05, .034, 6, T.skin); q.limb(k * .38, 1.12, .04, k * .34, .46, .26, .034, .022, 6, T.skin); claw(q, k * .34, .4, .26, T.skin); }
      q.limb(0, 1.82, .16, 0, 1.94, .34, .055, .05, 7, T.skin);
      for (let i = 0; i < 6; i++) q.limb(0, 1.1 + i * .12, -.2 + i * .035, 0, 1.13 + i * .12, -.29 + i * .035, .026, .006, 4, T.skin);
    });
    const hair = (q, n, l, r, w) => { for (let i = 0; i < n; i++) { const a = Math.PI * (.42 + i / (n - 1) * 1.16); q.at(Math.sin(a) * r, 0, Math.cos(a) * r, a); q.quad([-w, -l, .02], [w, -l, .02], [w * .7, .1, 0], [-w * .7, .1, 0], T.hair, { ds: true }); } q.at(0, 0, 0); };
    F.hausH = mk(q => { q.ball(0, 0, 0, .11, .2, .13, 14, 12, T.haus); hair(q, 6, .42, .1, .05); }); F.hausO = mk(q => { q.ball(0, -.04, 0, .125, .26, .14, 16, 14, T.hausO); hair(q, 6, .42, .11, .05); });
    const legs = q => { q.lathe(0, 0, [[.2, .12], [.19, .5], [.17, .92]], 10, T.sarong, { ds: true, sz: .75 }); for (const k of [-1, 1]) { q.limb(k * .09, .2, 0, k * .09, .05, 0, .045, .04, 6, T.arm); q.box(k * .09, 0, .05, .09, .06, .24, T.arm); } };
    const head = (t, wide) => mk(q => { q.ball(0, wide ? -.02 : 0, 0, .1, wide ? .19 : .135, .115, 14, 11, t); q.ball(0, .035, -.025, .108, .12, .108, 9, 6, T.hairS); });
    F.bapak = mk(q => { legs(q); q.lathe(0, 0, [[.17, .86], [.19, 1.1], [.21, 1.32], [.17, 1.43], [.06, 1.5]], 10, T.shirt, { ds: true, sz: .7 }); q.limb(0, 1.44, 0, 0, 1.56, .01, .05, .05, 6, T.arm); for (const k of [-1, 1]) { q.limb(k * .2, 1.39, 0, k * .25, 1.08, .02, .06, .046, 6, T.shirt); q.limb(k * .25, 1.08, .02, k * .24, .78, .08, .036, .028, 6, T.arm); q.ball(k * .24, .73, .09, .04, .06, .04, 6, 4, T.arm); } });
    F.bapakD = mk(q => { q.lathe(0, 0, [[.34, .02], [.36, .16], [.24, .34], [.19, .46]], 10, T.sarong, { ds: true, sz: .95 }); q.lathe(0, 0, [[.18, .36], [.19, .6], [.21, .84], [.17, .95], [.06, 1.02]], 10, T.shirt, { ds: true, sz: .7 }); q.limb(0, .96, 0, 0, 1.08, .02, .05, .05, 6, T.arm); for (const k of [-1, 1]) { q.limb(k * .2, .9, 0, k * .27, .6, .1, .06, .046, 6, T.shirt); q.limb(k * .27, .6, .1, k * .14, .38, .34, .036, .028, 6, T.arm); } });
    F.bapakH = head(T.bapak); F.bapakX = head(T.bapakX, 1); F.skull = head(T.skull);
    F.ibu = mk(q => { q.lathe(0, 0, [[.24, .02], [.2, .5], [.16, .96]], 10, T.sarong, { ds: true, sz: .8 }); q.lathe(0, 0, [[.18, .88], [.15, 1.06], [.19, 1.3], [.05, 1.46]], 10, T.kebaya, { ds: true, sz: .72 }); q.ball(0, 1.58, 0, .1, .135, .11, 9, 7, T.hairS); for (let i = 0; i < 12; i++) { const a = i * .5236; q.at(Math.sin(a) * .09, 1.56, Math.cos(a) * .09, a); q.quad([-.05, -.72, .03], [.05, -.72, .03], [.045, .1, 0], [-.045, .1, 0], T.hair, { ds: true }); } q.at(0, 0, 0); for (const k of [-1, 1]) q.limb(k * .18, 1.32, 0, k * .22, .74, .04, .05, .03, 6, T.kebaya); });
    /* tangan yang muncul dari air */
    F.hands = mk(q => { for (const [x, z, h, a] of [[-.5, .2, .5, .2], [.35, .5, .62, -.2], [.1, -.4, .55, .1], [-.2, .7, .42, 0], [.6, -.2, .48, -.3]]) { q.limb(x, -.4, z, x + a, h, z, .05, .032, 6, T.skin); for (let i = 0; i < 4; i++) q.limb(x + a + (i - 1.5) * .02, h, z, x + a + (i - 1.5) * .05, h + .2, z + .03, .013, .005, 4, T.skin); } });
  }

  /* ---------- membangun satu lapisan ---------- */
  function build(l) {
    const g = MAPS[l], I = INFO[l], w = g[0].length, h = g.length, H = I.h, amp = I.a, t = I.t, wall = T['w' + t], floor = T['f' + t], ceil = T['c' + t];
    const S = { l, w, h, H, info: I, chunks: [], items: [], torch: [], arrow: [], open: { D: false }, lv: 0, junc: [] }; W = S;
    const at = (i, j) => j < 0 || i < 0 || j >= h || i >= w ? '#' : g[j][i], solid = (i, j) => { const c = at(i, j); return c === '#' || c === 'P' || c === 'A' || (c === 'D' && !S.open.D); };
    S.at = at; S.solid = solid; const rock = (i, j) => at(i, j) === '#';
    const nb = (i, j) => DIR.filter(d => !rock(i + d[0], j + d[1]));
    S.half = (i, j) => { const x = !rock(i + 1, j) && !rock(i - 1, j); return x ? 'z' : 'x'; };
    S.pit = (x, z) => { const i = Math.round(x / C), j = Math.round(z / C); if (at(i, j) !== 'p') return 0; const u = S.half(i, j) === 'x' ? x - i * C : z - j * C; return u < -.03 ? 1 : 0; };
    /* cari lokasi pintu air dan jeruji untuk pipa penuntun di lapisan 2 */
    const pipes = [];
    if (l === 2) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (at(i, j) === 'v' || at(i, j) === 'D') pipes.push([i, j]);
    /* geseran dinding: fungsi letak, jadi tepi antarpetak tetap rapat */
    const wob = p => { for (let k = 0; k < p.length; k += 3) { const x = p[k], y = p[k + 1], z = p[k + 2], n = (a, b, c, d) => Math.sin(x * a + z * b + y * c + d) * .6 + Math.sin(x * b * 1.7 - z * a * 1.3 + y * 1.9 + d * 2) * .4, f = y < .1 ? .3 : 1; p[k] += n(2.1, 1.3, 1.7, 0) * amp * f; p[k + 2] += n(1.1, 2.3, 1.4, 2) * amp * f; p[k + 1] += n(1.7, 1.9, 0, 4) * amp * (y < .1 ? .16 : y > H - .1 ? .9 : .1); } };
    const CH = 4;
    for (let cj = 0; cj < h; cj += CH) for (let ci = 0; ci < w; ci += CH) {
      const q = new B(), d = new B(); let any = 0;
      for (let j = cj; j < Math.min(h, cj + CH); j++) for (let i = ci; i < Math.min(w, ci + CH); i++) {
        const c = at(i, j); if (c === '#') continue; any = 1; const x = i * C, z = j * C, x0 = x - 1, x1 = x + 1, z0 = z - 1, z1 = z + 1, u0 = i * .5, v0 = j * .5, r = hash(i, j), deep = c === 'W' ? -1.5 : c === 'P' ? -.5 : 0;
        const fq = (ax, bx, az, bz, y) => q.quad([ax, y, bz], [bx, y, bz], [bx, y, az], [ax, y, az], floor, { nu: 2, nv: 2, u0: ax / 4, u1: bx / 4, v0: az / 4, v1: bz / 4 });
        if (c === 'p') { const hx = S.half(i, j) === 'x', y = -2.4; if (hx) { fq(x, x1, z0, z1, 0); d.quad([x0, y, z1], [x0, y, z0], [x0, 0, z0], [x0, 0, z1], T.pit); d.quad([x, y, z0], [x, y, z1], [x, 0, z1], [x, 0, z0], T.pit); d.quad([x0, y, z0], [x, y, z0], [x, 0, z0], [x0, 0, z0], T.pit); d.quad([x, y, z1], [x0, y, z1], [x0, 0, z1], [x, 0, z1], T.pit); d.quad([x0, y, z1], [x, y, z1], [x, y, z0], [x0, y, z0], T.black); for (let k = 0; k < 4; k++) d.box(x - .05 + hash(i, j, k) * .1, 0, z0 + .25 + k * .5, .16, .05, .4, T.f3); }
          else { fq(x0, x1, z, z1, 0); d.quad([x0, y, z0], [x1, y, z0], [x1, 0, z0], [x0, 0, z0], T.pit); d.quad([x1, y, z], [x0, y, z], [x0, 0, z], [x1, 0, z], T.pit); d.quad([x0, y, z], [x0, y, z0], [x0, 0, z0], [x0, 0, z], T.pit); d.quad([x1, y, z0], [x1, y, z], [x1, 0, z], [x1, 0, z0], T.pit); d.quad([x0, y, z], [x1, y, z], [x1, y, z0], [x0, y, z0], T.black); for (let k = 0; k < 4; k++) d.box(x0 + .25 + k * .5, 0, z - .05 + hash(i, j, k) * .1, .4, .05, .16, T.f3); } }
        else fq(x0, x1, z0, z1, deep);
        if (c !== 'S') q.quad([x0, H, z0], [x1, H, z0], [x1, H, z1], [x0, H, z1], ceil, { nu: 2, nv: 2, u0, u1: u0 + .5, v0, v1: v0 + .5 });
        const sides = [[0, -1, [x0, z0], [x1, z0], u0], [0, 1, [x1, z1], [x0, z1], u0], [-1, 0, [x0, z1], [x0, z0], v0], [1, 0, [x1, z0], [x1, z1], v0]];
        for (const [a, b, p, s, u] of sides) {
          if (rock(i + a, j + b)) q.quad([p[0], 0, p[1]], [s[0], 0, s[1]], [s[0], H, s[1]], [p[0], H, p[1]], wall, { nu: 2, nv: 2, u0: u, u1: u + .5 });
          if (deep) { const n = at(i + a, j + b); if (n !== c) q.quad([p[0], deep, p[1]], [s[0], deep, s[1]], [s[0], 0, s[1]], [p[0], 0, p[1]], wall, { nu: 2, u0: u, u1: u + .5 }); }
          if (c === 'S') d.quad([p[0], H - .1, p[1]], [s[0], H - .1, s[1]], [s[0], H + 5, s[1]], [p[0], H + 5, p[1]], T.w1, { nv: 3, v1: 2 });
        }
        if (c === 'S') { d.limb(x, .1, z, x, H + 5, z, .022, .022, 6, T.rope); d.quad([x0, H + 5, z0], [x1, H + 5, z0], [x1, H + 5, z1], [x0, H + 5, z1], l === 1 ? T.day : T.black, l === 1 ? { em: 204 } : {}); }
        const ns = nb(i, j), cx = ns.length === 2 && ns[0][0] + ns[1][0] === 0 && ns[0][1] + ns[1][1] === 0, plain = c === '.' || c === 'w';
        /* penyangga kayu, akar, pipa air, pilar bata, dan penanda halus di persimpangan */
        if (l < 3 && cx && plain && r < .38) { const al = ns[0][0] !== 0; for (const k of [-1, 1]) al ? d.limb(x, -.05, z + k * .8, x + (r - .2) * .4, H, z + k * .74, .075, .07, 6, T.wood) : d.limb(x + k * .8, -.05, z, x + k * .74, H, z + (r - .2) * .4, .075, .07, 6, T.wood); al ? d.box(x, H - .17, z, .16, .14, 1.9, T.wood) : d.box(x, H - .17, z, 1.9, .14, .16, T.wood); }
        if (l === 1 && plain && ns.length >= 3 && r < .62) {
          /* tiang sudut dengan papan kecil bergoresan kapur Bapak sebagai penanda simpang */
          const w0 = DIR.find(e => rock(i + e[0], j + e[1]));
          if (w0) { const px = x + w0[0] * .72, pz = z + w0[1] * .72, ang = Math.atan2(-w0[0], -w0[1]); d.limb(px, -.05, pz, px, H, pz, .07, .065, 6, T.wood); d.at(px - w0[0] * .08, 1.24, pz - w0[1] * .08, ang); d.quad([-.16, -.16, 0], [.16, -.16, 0], [.16, .16, 0], [-.16, .16, 0], T.mark, { ds: true }); d.at(0, 0, 0); }
        }
        if (l === 2 && cx && plain && pipes.some(([pi, pj]) => Math.abs(pi - i) + Math.abs(pj - j) <= 5)) {
          /* pipa besi berkarat di langit-langit mengarah dekat pintu air & jeruji */
          const al = ns[0][0] !== 0;
          if (al) d.limb(x - 1, H - .22, z - .56, x + 1, H - .22, z - .56, .06, .06, 6, T.pipe);
          else d.limb(x - .56, H - .22, z - 1, x - .56, H - .22, z + 1, .06, .06, 6, T.pipe);
        }
        if (l < 3 && plain && r > .6 && r < .85) { const n = 1 + (r * 10 | 0) % 3; for (let k = 0; k < n; k++) { const a = hash(i, j, k + 3) * 6, X = x + (hash(i, j, k) - .5) * 1.2, Z = z + (hash(j, i, k) - .5) * 1.2, L = .25 + hash(i, j, k + 9) * .45; d.quad([X - Math.cos(a) * .2, H + .1 - L, Z - Math.sin(a) * .2], [X + Math.cos(a) * .2, H + .1 - L, Z + Math.sin(a) * .2], [X + Math.cos(a) * .2, H + .12, Z + Math.sin(a) * .2], [X - Math.cos(a) * .2, H + .12, Z - Math.sin(a) * .2], T.root, { ds: true }); } }
        if (l === 4 && c === '.' && r > .48) { const X = x + (r - .7) * 2, Z = z + (hash(j, i) - .5); d.lathe(X, Z, [[.02, H - .55 - r], [.1, H - .3], [.24, H + .35]], 7, T.w4, { ds: true }); if (r > .78 && ns.length > 3) d.lathe(X, Z, [[.2, -.05], [.09, .25], [.01, .52]], 7, T.w4, { ds: true }); }
        if (l === 3 && plain && ns.length < 4 && r < .28) { d.box(x + .7, 0, z + (ns.some(n => n[0] === 1) ? .72 : 0), .3, H, .3, T.w3, { rep: .5 }); if (cx && r < .12) d.box(x, H - .22, z, ns[0][0] !== 0 ? .26 : 1.92, .22, ns[0][0] !== 0 ? 1.92 : .26, T.w3, { rep: .5 }); }
        if (l === 3 && plain && ns.length >= 3 && r > .72) {
          /* coretan kapur samar di dinding bata yang rata */
          const w0 = DIR.find(e => rock(i + e[0], j + e[1]));
          if (w0) { d.at(x + w0[0] * .94, 1.32, z + w0[1] * .94, Math.atan2(-w0[0], -w0[1])); d.quad([-.22, -.22, 0], [.22, -.22, 0], [.22, .22, 0], [-.22, .22, 0], T.mark, { ds: true }); d.at(0, 0, 0); }
        }
        if (c === 'b') { d.at(x, 0, z, r * 6); d.ball(.1, .1, .1, .1, .11, .13, 9, 7, T.skull); for (let k = 0; k < 7; k++) { const a = k * 1.3; d.limb(Math.cos(a) * .15 - .2, .04, Math.sin(a) * .3, Math.cos(a) * .4 - .2, .05, Math.sin(a) * .5, .02, .024, 5, T.bone); } d.at(0, 0, 0); }
        /* benda */
        const id = l + '-' + i + '-' + j, wd = DIR.findIndex(e => rock(i + e[0], j + e[1])), e = wd < 0 ? [0, 0] : DIR[wd], jt = { id, k: c, i, j, x, z, y: 0 };
        if ('oknc'.includes(c)) S.items.push({ ...jt, x: x + e[0] * .5, z: z + e[1] * .5, ry: r * 6 });
        if (c === 'T') { const f = Math.atan2(-e[0], -e[1]); S.torch.push({ ...jt, x: x + e[0] * .8, z: z + e[1] * .8, ry: f, lit: 0, fx: x + e[0] * .67, fz: z + e[1] * .67 }); }
        if (c === 'v') S.items.push({ ...jt, ry: wd < 0 ? 0 : Math.atan2(-e[0], -e[1]), a: 0 }); if (c === 'K') S.items.push({ ...jt }); if (c === 'R') { S.items.push({ ...jt, x: x + .1, z: z + .5, y: .02 }); S.father = { x: x + .55, z: z - .1, ry: -1.9 }; }
        if (c === 'S') S.S = jt; if (c === 'E') S.E = jt; if (c === 'A') S.A = jt; if (c === 'D') S.D = jt; if (c === 'Y') S.Y = jt; if (c === 'P') (S.P = S.P || []).push([x, z]);
        if (c === '.' && (ns.length > 2 || (hash(i, j, 5) < .16 && ns.length === 2))) S.junc.push([i, j]);
      }
      if (!any) continue; wob(q.p); for (const b of [q, d]) if (b.p.length) S.chunks.push(b.build());
    }
    if (l === 1) {
      const q = new B();
      q.at(S.S.x + .6, 0, S.S.z + .5); q.lathe(0, 0, [[.13, 0], [.17, .3]], 9, T.wood, { ds: true });
      q.at(S.S.x + 2.3, 0, S.S.z - .7, .4); q.limb(0, 0, 0, .1, 1.3, -.25, .022, .02, 5, T.wood); q.box(0, 0, 0, .2, .26, .03, T.iron);
      /* papan bekas galian Bapak bersandar dekat lubang turun */
      if (S.E) { q.at(S.E.x - .82, 0, S.E.z - .52, .35); q.box(0, 0, 0, .24, .05, .95, T.wood); q.at(S.E.x + .78, 0, S.E.z + .48, -.6); q.box(0, 0, 0, .22, .04, .7, T.wood); }
      q.at(0, 0, 0); S.chunks.push(q.build());
    }
    if (S.A) {
      const q = new B(); q.at(S.A.x, 0, S.A.z);
      q.box(0, 0, 0, 1.8, .5, 1.3, T.w3, { rep: .5 }); q.box(0, .5, 0, 1.95, .12, 1.45, T.f3, { rep: .5 });
      for (const x of [-.55, 0, .55]) q.lathe(x, 0, [[.17, .625], [.001, .63]], 8, T.dark, { ds: true });
      /* dua pilar bata mengapit altar agar ruang altar mudah dikenali */
      for (const sx of [-1.05, 1.05]) q.box(sx, 0, -.75, .28, H, .28, T.w3, { rep: .5 });
      S.chunks.push(q.build());
    }
    if (l === 4) {
      /* serpihan tali putus samar menuju celah selatan tempat Bapak sebenarnya berada */
      const q = new B();
      q.limb(6 * C - .18, .03, 7 * C + .1, 6 * C + .12, .03, 7 * C + .85, .016, .014, 5, T.rope);
      q.limb(6 * C + .08, .03, 8 * C - .4, 6 * C - .15, .03, 8 * C + .55, .016, .014, 5, T.rope);
      S.chunks.push(q.build());
    }
    /* air: satu lembar per petak, digambar bergoyang */
    const wt = (cs, m) => { const q = new B(); let n = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (cs.includes(at(i, j))) { n++; const x = i * C, z = j * C; q.quad([x - 1.05, 0, z + 1.05], [x + 1.05, 0, z + 1.05], [x + 1.05, 0, z - 1.05], [x - 1.05, 0, z - 1.05], m, { ds: true, nu: 2, nv: 2 }); } return n ? q.build() : null; };
    S.water = wt('wW', T.water); S.deep = wt('W', T.water); S.pool = wt('P', T.pool);
    S.lamps = () => { const L = S.torch.filter(o => o.lit > 0).map(o => ({ x: o.fx, y: 1.7, z: o.fz, r: 7.5, i: 1.5, on: true })); if (l === 1) L.push({ x: S.S.x, y: 3, z: S.S.z, r: 5, i: .8, on: true }); if (S.pool) L.push({ x: S.P[4][0], y: .7, z: S.P[4][1], r: 10, i: .95, on: true }); return L; };
    S.los = (ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, n = Math.ceil(Math.hypot(dx, dz) / .3); for (let k = 1; k < n; k++) { const i = Math.round((ax + dx * k / n) / C), j = Math.round((az + dz * k / n) / C), c = at(i, j); if (c === '#') return false; } return true; };
    const blk = (x, z, lx, lz) => { const d = Math.hypot(lx - x, lz - z) || 1, k = Math.min(1, .4 / d); return !S.los(x + (lx - x) * k, z + (lz - z) * k, lx, lz); };
    S.bake = () => { S.L = S.lamps(); Engine.bake(S.chunks, S.L, blk); }; S.lampAt = (x, z) => Engine.lampAt(x, 1.1, z, S.L, blk);
    S.fl = (x, z) => at(Math.round(x / C), Math.round(z / C)) === 'W' ? -1.5 : 0;
    /* medan jarak dari satu petak */
    S.field = (i, j, sol = solid) => { const D = new Int16Array(w * h).fill(-1), Q = [j * w + i]; D[Q[0]] = 0; for (let k = 0; k < Q.length; k++) { const n = Q[k], a = n % w, b = n / w | 0; for (const [x, z] of DIR) { const m = (b + z) * w + a + x; if (a + x < 0 || a + x >= w || b + z < 0 || b + z >= h || D[m] >= 0 || sol(a + x, b + z)) continue; D[m] = D[n] + 1; Q.push(m); } } return D; };
    S.next = (D, i, j) => { let b = null, q = D[j * w + i]; if (q < 0) q = 1e6; for (const [x, z] of DIR) { const v = D[(j + z) * w + i + x]; if (v >= 0 && v < q) { q = v; b = [i + x, j + z]; } } return b; };
    S.cell = (x, z) => [Math.round(x / C), Math.round(z / C)];
    S.cells = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!solid(i, j) && !'pSW'.includes(at(i, j))) S.cells.push([i, j]);
    S.bake(); return S;
  }
  return { F, M, C, MAPS, INFO, build, make() { props(); figures(); }, hash, get W() { return W; } };
})();
