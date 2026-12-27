'use strict';
/* Kampung 72 x 72 meter, dipecah jadi petak agar yang jauh tidak digambar. */
const World = (() => {
  const T = Art.T, B = Engine.Builder, CH = 12, N = 144, CS = .5, O = -36; let S = null;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, c) => a + rnd() * (c - a);
  function segHit(ax, az, bx, bz, s) {
    const rx = bx - ax, rz = bz - az, sx = s[2] - s[0], sz = s[3] - s[1], d = rx * sz - rz * sx; if (Math.abs(d) < 1e-9) return false;
    const t = ((s[0] - ax) * sz - (s[1] - az) * sx) / d, u = ((s[0] - ax) * rz - (s[1] - az) * rx) / d; return t > .001 && t < .999 && u >= 0 && u <= 1;
  }
  const blocked = (ax, az, bx, bz) => { for (const s of S.walls) if (segHit(ax, az, bx, bz, s)) return true; return false; };
  const LAMPS = [[2.6, 24.5], [-2.6, -17], [-20.5, 2.6], [20.5, -2.6], [3.4, 4.2]];

  function build() {
    seed = 11; S = { walls: [], solids: [], rooms: [], chunks: [], lamps: LAMPS.map(l => ({ x: l[0], z: l[1], y: 1.75, r: 7, i: 1.5, on: false })), decoys: [], swing: { x: 7, z: -7 } };
    const bs = new Map(), at = (x, z, a = 0, y = 0) => { const k = Math.floor((x + 36) / CH) + ',' + Math.floor((z + 36) / CH); let b = bs.get(k); if (!b) bs.set(k, b = new B()); return b.at(x, y, z, a); };
    const solid = (x, z, w, d) => S.solids.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
    const flat = (x0, z0, x1, z1, t, st, y, rep = 2.4) => { for (let z = z0; z < z1 - .01; z += st) for (let x = x0; x < x1 - .01; x += st) { const X = Math.min(x1, x + st), Z = Math.min(z1, z + st), b = at((x + X) / 2, (z + Z) / 2); b.at(0, 0, 0); b.quad([x, y, Z], [X, y, Z], [X, y, z], [x, y, z], t, { u0: x / rep, u1: X / rep, v0: z / rep, v1: Z / rep }); } };
    flat(-36, -36, 36, 36, T.grass, 3, 0); flat(-1.6, -25, 1.6, 36, T.road, 3.2, .012); flat(-33, -1.6, -1.6, 1.6, T.road, 3.2, .013); flat(1.6, -1.6, 33, 1.6, T.road, 3.2, .013); flat(-28, 14.8, -1.6, 17, T.road, 3.2, .013); flat(1.6, 12.6, 19, 14.6, T.road, 3.2, .013); flat(19, 4, 34, 25, T.mud, 3, .014);
    // beringin
    { const b = at(0, 0); b.lathe(0, 0, [[2.1, 0], [1.4, .5], [1.05, 1.6], [1.0, 3.4], [1.6, 4.9]], 11, T.bark, { wob: .12, ru: 3, ds: true }); for (let i = 0; i < 7; i++) { const a = i * .9; b.limb(Math.sin(a) * .9, .5, Math.cos(a) * .9, Math.sin(a) * 3, -.05, Math.cos(a) * 3, .3, .07, 5, T.bark); b.limb(Math.sin(a) * .7, 3.6, Math.cos(a) * .7, Math.sin(a) * 4.2, 6, Math.cos(a) * 4.2, .34, .1, 5, T.bark); }
      for (let i = 0; i < 11; i++) { const a = i * .571; b.at(Math.sin(a) * 3.1, 0, Math.cos(a) * 3.1, a); b.quad([-2, 3.7, 0], [2, 3.7, 0], [2.4, 7, .9], [-2.4, 7, .9], T.canopy, { ds: true }); if (i % 2) b.quad([-.7, 1.35, .3], [.7, 1.35, .3], [.7, 4.4, .3], [-.7, 4.4, .3], T.roots, { ds: true }); } b.at(0, 0, 0); b.quad([-4.6, 5.4, 4.6], [4.6, 5.4, 4.6], [4.6, 5.4, -4.6], [-4.6, 5.4, -4.6], T.canopy, { ds: true, u1: 2, v1: 2 });
      b.at(0, 0, 0); b.quad([-.75, 1.05, 1.36], [.75, 1.05, 1.36], [.7, 2, 1.2], [-.7, 2, 1.2], T.tally, { ds: true });
      /* kain putih pudar pengikat batang beringin dan susunan batu rendah: penanda pusat kampung */
      b.lathe(0, 0, [[1.09, 2.02], [1.07, 2.26], [1.08, 2.5]], 12, T.kain, { ds: true, ru: 3 });
      b.lathe(0, 0, [[1.82, 0], [1.82, .22], [1.62, .22], [1.6, 0]], 12, T.stone, { ds: true, ru: 5 });
      S.solids.push([-1.35, -1.35, 1.35, 1.35]); S.walls.push([-1.1, -1.1, 1.1, 1.1], [-1.1, 1.1, 1.1, -1.1]); }
    // rumah yang bisa dimasuki: dinding dengan celah pintu [sisi, geser, lebar]
    const house = (x, z, w, d, tex, doors, h = 2.7) => {
      const b = at(x, z, 0), X = w / 2, Z = d / 2, wall = (ax, az, bx, bz, h0 = 0) => { const l = Math.hypot(bx - ax, bz - az); if (l < .02) return; b.quad([ax, h0, az], [bx, h0, bz], [bx, h, bz], [ax, h, az], tex, { ds: true, nu: Math.max(1, Math.round(l / 1.4)), nv: h0 ? 1 : 2, u1: l / (tex === T.anyam ? 1.2 : 2.7), v1: (1 - h0 / h) * (tex === T.anyam ? 2.2 : 1) }); if (!h0) S.walls.push([ax + x, az + z, bx + x, bz + z]); };
      const side = (ax, az, bx, bz, s) => { const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, g = doors.filter(q => q[0] === s).map(q => [L / 2 + q[1] - q[2] / 2, L / 2 + q[1] + q[2] / 2]).sort((a, c) => a[0] - c[0]); let p = 0; for (const [a, c] of g) { wall(ax + ux * p, az + uz * p, ax + ux * a, az + uz * a); wall(ax + ux * a, az + uz * a, ax + ux * c, az + uz * c, 2.1); p = c; } wall(ax + ux * p, az + uz * p, bx, bz); };
      side(-X, Z, X, Z, 's'); side(X, -Z, -X, -Z, 'n'); side(X, Z, X, -Z, 'e'); side(-X, -Z, -X, Z, 'w');
      b.quad([-X, .016, Z], [X, .016, Z], [X, .016, -Z], [-X, .016, -Z], T.floor, { u1: w / 1.6, v1: d / 1.6, nu: Math.ceil(w / 2), nv: Math.ceil(d / 2) });
      const e = .7, y = h - .1, t = h + 1.5; b.quad([-X - e, y - .3, Z + e], [X + e, y - .3, Z + e], [X + e, t, 0], [-X - e, t, 0], T.roof, { ds: true, u1: w / 2, v1: 2, nu: 3, nv: 2 }); b.quad([X + e, y - .3, -Z - e], [-X - e, y - .3, -Z - e], [-X - e, t, 0], [X + e, t, 0], T.roof, { ds: true, u1: w / 2, v1: 2, nu: 3, nv: 2 });
      for (const k of [-X, X]) b.quad([k, h - .02, Z], [k, h - .02, -Z], [k, t - .05, 0], [k, t - .05, 0], tex === T.wall ? T.dark : tex, { ds: true, u1: 2 });
      S.rooms.push([x - X, z - Z, x + X, z + Z]); return b;
    };
    const pic = (b, x, y, z, w, h, t, a, o = {}) => { const c = Math.cos(a), s = Math.sin(a), X = w / 2, p = (u, v) => [x + u * c, y + v, z - u * s]; b.quad(p(-X, 0), p(X, 0), p(X, h), p(-X, h), t, { ds: true, ...o }); };
    // sekolah
    { const b = house(0, -29, 13, 7, T.wall, [['s', -3.6, 1.5], ['e', 1.6, 1.4], ['w', -1.4, 1.4]], 3); for (const x of [-.4, 2.4, 5]) pic(b, x, 1.1, 3.54, 1.3, 1.2, T.win, 0); pic(b, -.5, .95, -3.44, 4.2, 1.5, T.board, 0);
      pic(b, -3.6, 2.26, 3.56, 1.9, .62, T.sekSign, 0);
      for (const px of [-4.85, -2.35]) { b.box(px, 0, 4.45, .16, 2.45, .16, T.dark); solid(px, -24.55, .2, .2); }
      b.box(-3.6, 2.42, 4.0, 2.8, .12, 1.1, T.roof);
      for (let i = 0; i < 9; i++) { const x = -3.8 + (i % 3) * 3.2 + (i > 5 ? .5 : 0), z = -1.1 + (i / 3 | 0) * 1.55; b.at(x, 0, z - 29, i === 4 ? .7 : 0); b.box(0, .62, 0, 1.15, .05, .42, T.wood); for (const k of [-.5, .5]) b.box(k, 0, 0, .06, .62, .36, T.dark); b.box(0, .36, .5, 1.1, .05, .24, T.dark); b.box(0, 0, .5, .9, .36, .06, T.dark); solid(x, z - 29 + .2, 1.2, .8); } b.at(0, 0, -29); b.box(4.4, .0, -2.4, 1.5, .78, .7, T.wood); solid(4.4, -31.4, 1.5, .7); }
    // rumah Tini
    { const b = house(-15, -10, 7, 6, T.anyam, [['s', 1.2, 1.3], ['n', -1.6, 1.3]]); pic(b, -1.8, 1, 3.04, 1.1, 1.1, T.win, 0); pic(b, 1.6, 1, -3.04, 1.1, 1.1, T.win, 0); b.box(-2.4, 0, 1.2, 1.7, .45, 2.4, T.dark); b.box(-2.4, .45, 1.2, 1.6, .12, 2.3, T.white); solid(-17.4, -8.8, 1.8, 2.5); b.box(2.9, 0, -.9, .6, .75, 1.3, T.wood); pic(b, 3.44, .95, -.9, .8, 1, T.glass, -Math.PI / 2); solid(-12.1, -10.9, .7, 1.4); b.box(-.4, 0, -2.6, .9, 1.7, .5, T.dark); solid(-15.4, -12.6, 1, .6); }
    // rumah Emak
    { const b = house(15, -10, 8, 6.4, T.wall, [['s', -1.6, 1.3], ['n', 2.2, 1.3]]); pic(b, 1.7, 1, 3.24, 1.2, 1.2, T.win, 0); for (const x of [-2.4, -.2]) pic(b, x, 1, -3.24, 1.1, 1.1, T.win, 0); b.box(-3, 0, -1.6, 1.6, .4, 2.6, T.dark); b.box(-3, .4, -1.6, 1.5, .12, 2.5, T.jarik); solid(12, -11.6, 1.7, 2.7); for (const k of [-.55, .55]) b.box(2.4 + k, 0, .6, .06, .95, .8, T.dark); b.box(2.4, .42, .6, 1.1, .3, .62, T.wood); solid(17.4, -9.4, 1.3, .9); b.box(.2, 0, -2.8, 1.3, .7, .5, T.wood); solid(15.2, -12.8, 1.4, .6); for (let i = 0; i < 7; i++) pic(b, 3.96, .35 + (i % 2) * .5, -2.4 + i * .5, .34, .42, T.paper, -Math.PI / 2); }
    // warung
    { const b = house(8.5, 18.6, 5.4, 4.6, T.anyam, [['n', .9, 1.8], ['w', -.9, 1.2]], 2.5); b.box(-1.3, 0, .5, .5, .95, 2, T.wood); solid(7.2, 19.1, .6, 2); for (let i = 0; i < 3; i++) { b.box(2.45, .6 + i * .6, .3, .35, .04, 3, T.dark); for (let j = 0; j < 5; j++) b.lathe(2.42, -.8 + j * .55, [[.08, .64 + i * .6], [.09, .8 + i * .6], [.04, .9 + i * .6]], 6, j % 2 ? T.brass : T.red, { ds: true }); } solid(10.95, 18.9, .45, 3); pic(b, -1.5, 1, 2.34, 1, 1, T.win, 0);
      pic(b, -.2, 2.08, -2.35, 1.6, .52, T.warungSign, Math.PI);
      b.box(-1.6, .42, -2.95, 1.45, .07, .44, T.wood); for (const k of [-2.2, -1.0]) b.box(k, 0, -2.95, .08, .42, .38, T.dark); solid(6.9, 15.65, 1.45, .48); }
    // lumbung
    { const b = house(26, -26, 7.4, 6, T.wood, [['s', -1.5, 1.6], ['w', .8, 1.4]]); for (let i = 0; i < 4; i++) { b.box(-2 + i * 1.5, 0, -2.4, 1.3, .8 + (i % 2) * .5, .9, T.straw); solid(24 + i * 1.5, -28.4, 1.35, .95); } for (let i = 0; i < 6; i++) { b.at(29.6, 1 + (i % 3) * .55, -27.6 + i * .75, -Math.PI / 2); b.lathe(0, 0, [[.3, 0], [.02, .16]], 8, T.caping, { ds: true }); } S.decoys.push([28.4, -24.2, -2.2], [24.2, -27.2, .6], [27.2, -27.2, .1]); }
    // rumah tertutup
    S.shut = [[-9.5, 8, 5.4, 4.4, 0], [9.5, 7.4, 5, 4.4, 0], [-27, -9, 5, 5, 1], [28, -9, 5, 5, 1], [-10, -21, 5, 4.4, 0], [11, -21, 5.4, 4.4, 0], [-10, 26, 5.4, 4.6, 0], [12, 28, 5.4, 4.6, 0], [-27, 28, 5.4, 4.6, 0]];
    S.shut.forEach(([x, z, w, d], i) => { const b = house(x, z, w, d, i % 2 ? T.anyam : T.wall, []), f = z > 0 && z < 12 ? -1 : 1; pic(b, -1, 0, f * (d / 2 + .02), 1, 2.05, T.door, 0); pic(b, 1.2, 1, f * (d / 2 + .02), 1, 1, T.win, 0); });
    // pagar pendek
    for (const [x0, z0, x1, z1] of [[-19.5, -5, -15.5, -5], [-12, -5, -10, -5], [-19.5, -5, -19.5, -14], [10, -5, 11.6, -5], [15, -5, 20, -5], [20, -5, 20, -14], [19, 4, 19, 11], [19, 16.5, 19, 25], [-20, 8, -20, 13.5], [-20, 18.6, -20, 22], [-20, 22, -33, 22], [-20, 8, -33, 8]]) { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(l / 2.4); for (let i = 0; i < n; i++) { const a = [lerp(x0, x1, i / n), lerp(z0, z1, i / n)], c = [lerp(x0, x1, (i + 1) / n), lerp(z0, z1, (i + 1) / n)], b = at((a[0] + c[0]) / 2, (a[1] + c[1]) / 2); b.at(0, 0, 0); b.quad([a[0], 0, a[1]], [c[0], 0, c[1]], [c[0], 1.05, c[1]], [a[0], 1.05, a[1]], T.fence, { ds: true, u1: 2 }); } S.solids.push([Math.min(x0, x1) - .06, Math.min(z0, z1) - .06, Math.max(x0, x1) + .06, Math.max(z0, z1) + .06]); }
    // kebun pisang, kuburan, sawah
    for (let i = 0; i < 26; i++) { const x = rr(-34, -20), z = rr(-33, -16); if (S.solids.some(s => x > s[0] - .8 && x < s[2] + .8 && z > s[1] - .8 && z < s[3] + .8)) continue; const h = rr(1.7, 2.5), b = at(x, z, rr(0, 6)); b.limb(0, 0, 0, .1, h, 0, .15, .1, 6, T.reed); for (let k = 0; k < 5; k++) { b.at(x, 0, z, k * 1.257 + i); b.quad([-.32, h - .1, .05], [.32, h - .1, .05], [.34, h + .1 + (k % 2) * .4, 1.75], [-.34, h + .1 + (k % 2) * .4, 1.75], T.banana, { ds: true }); } solid(x, z, .3, .3); }
    for (let i = 0; i < 15; i++) { const x = -31.6 + (i % 5) * 2.4 + rr(-.3, .3), z = 10.4 + (i / 5 | 0) * 4 + rr(-.4, .4); if (z > 14.2 && z < 17.4 && x > -29) continue; const b = at(x, z, rr(-.12, .12)); b.box(0, 0, 0, .6, .16, 1.3, T.stone); b.box(0, .1, -.6, .26, rr(.4, .7), .08, T.stone); b.box(0, .1, .6, .2, .36, .08, T.stone); solid(x, z, .6, 1.3); }
    for (let z = 5.2; z < 24.5; z += 1.75) for (let x = 20.6; x < 33.6; x += 2.1) { if (rnd() < .28) continue; const b = at(x, z, rr(-.5, .5)), h = rr(.5, .85); b.quad([-1, 0, 0], [1, 0, 0], [1, h, .1], [-1, h, .1], T.rice, { ds: true, u1: 1.6 }); }
    S.decoys.push([24, 9, -1.2], [29.5, 13.5, -1.7], [23.4, 18.6, -1.5], [32, 5.6, -2.3], [27.4, 23.4, -2.6], [3.3, 10.4, -1.9], [-3.6, 21.6, 1.4], [-13.4, 3.4, .5], [10.6, -3.6, 2.8], [-3.4, -11.6, 1.7], [17, 10.6, -.4]);
    // sumur
    { const b = at(-12, 19.6); b.lathe(0, 0, [[.95, 0], [.95, .8], [.78, .8], [.76, .05]], 12, T.stone, { ds: true, ru: 3 }); b.lathe(0, 0, [[.001, .3], [.78, .3]], 12, T.black, { ds: true }); for (const k of [-1, 1]) b.box(k * .95, 0, 0, .12, 2.3, .12, T.dark); b.box(0, 2.2, 0, 2.2, .1, .1, T.dark); b.box(0, 1.35, .1, .012, .9, .012, T.straw); solid(-12, 19.6, 1.9, 1.9); }
    // gerbang
    { const b = at(0, 34.6); for (const k of [-1, 1]) { b.box(k * 1.9, 0, 0, .26, 3, .26, T.dark); solid(k * 1.9, 34.6, .3, .3); } b.box(0, 2.5, 0, 4.4, .16, .2, T.dark); pic(b, 0, 2.62, .02, 2.2, .85, T.sign, Math.PI); pic(b, 0, 2.62, -.02, 2.2, .85, T.sign, Math.PI); }
    // ayunan: tiang saja, dudukannya bergerak
    { const b = at(7, -7); for (const k of [-1.1, 1.1]) { b.limb(k, 0, -.7, k, 2.4, 0, .06, .05, 5, T.dark); b.limb(k, 0, .7, k, 2.4, 0, .06, .05, 5, T.dark); solid(7 + k, -7, .2, 1.4); } b.box(0, 2.36, 0, 2.4, .08, .08, T.dark); }
    // jemuran, sandal di depan pintu, tiang bendera: tanda kehidupan yang tertinggal
    for (const [x, z, a, n] of [[-6.4, 21.4, .3, 5], [15.4, -4, 0, 4], [-24.6, -6, 1.3, 5], [5.8, 28.4, -.4, 4]]) { const b = at(x, z, a); for (const k of [-2, 2]) b.limb(k, 0, 0, k, 1.95, 0, .05, .04, 5, T.dark); b.limb(-2, 1.88, 0, 0, 1.78, 0, .012, .012, 3, T.straw); b.limb(0, 1.78, 0, 2, 1.88, 0, .012, .012, 3, T.straw); for (let i = 0; i < n; i++) { const c = T.kid[(i * 3 + n) % 7], X = -1.55 + i * 3.1 / (n - 1), y = 1.8; b.quad([X - .22, y - .66, .06], [X + .22, y - .66, .02], [X + .17, y, 0], [X - .17, y, 0], c, { ds: true }); for (const k of [-1, 1]) b.quad([X + k * .16, y - .28, .03], [X + k * .38, y - .4, .06], [X + k * .32, y - .1, 0], [X + k * .16, y, 0], c, { ds: true }); } }
    S.shut.forEach(([x, z, w, d], i) => { const f = z > 0 && z < 12 ? -1 : 1, b = new B(), n = 1 + i % 3; b.at(x, 0, z, 0); for (let k = 0; k < n; k++) for (const q of [-1, 1]) b.box(-1.3 + k * .42 + q * .07, .015, f * (d / 2 + .5 + (k % 2) * .16), .08, .03, .19, k % 2 ? T.red : T.sandal); const m = b.build(); S.chunks.push({ m, x: m.c[0], z: m.c[2], r: m.r, near: 1 }); });
    { const b = at(4.6, -22); b.limb(0, 0, 0, 0, 5.2, 0, .05, .035, 6, T.metal); b.quad([0, 3.5, 0], [.12, 3.3, .9], [.05, 3.9, .8], [0, 4.1, 0], T.red, { ds: true }); b.quad([0, 2.9, 0], [.16, 2.75, .8], [.12, 3.3, .9], [0, 3.5, 0], T.white, { ds: true }); solid(4.6, -22, .2, .2); }
    // tiang pelita dengan cungkup kecil agar mudah dikenali dari jauh
    for (const l of LAMPS) {
      const b = at(l[0], l[1]);
      b.box(0, 0, 0, .12, 1.5, .12, T.dark); b.box(0, 1.5, 0, .38, .04, .38, T.wood);
      b.lathe(0, 0, [[.08, 1.54], [.1, 1.62], [.03, 1.68]], 7, T.brass, { ds: true });
      for (const sx of [-.15, .15]) for (const sz of [-.15, .15]) b.box(sx, 1.54, sz, .025, .46, .025, T.dark);
      b.lathe(0, 0, [[.28, 1.98], [.03, 2.16]], 4, T.roof, { ds: true });
      solid(l[0], l[1], .26, .26);
    }
    // papan petunjuk simpang beringin, gapura kuburan, dan patok sawah (penanda arah di gelap)
    { const b = at(-2.4, 3.8); b.box(0, 0, 0, .1, 2.1, .1, T.dark); pic(b, 0, 1.38, .06, 1.15, .58, T.papan, 0); pic(b, 0, 1.38, -.06, 1.15, .58, T.papan, Math.PI); solid(-2.4, 3.8, .24, .24); }
    for (const gz of [13.7, 18.2]) { const b = at(-20, gz); b.box(0, 0, 0, .42, 1.68, .42, T.stone); b.box(0, 1.68, 0, .56, .14, .56, T.stone); solid(-20, gz, .48, .48); }
    for (const sz of [11.3, 16.3]) { const b = at(19, sz); b.limb(0, 0, 0, .06, 2.1, 0, .06, .045, 5, T.reed); b.limb(-.25, 1.65, 0, .25, 1.72, 0, .035, .03, 4, T.reed); solid(19, sz, .22, .22); }
    // semak, bambu, pohon tepi
    const clump = (x, z, h) => { const b = at(x, z); for (let k = 0; k < 2; k++) { b.at(x, 0, z, rr(0, 3.1)); b.quad([-1, 0, 0], [1, 0, 0], [1.2, h, .3], [-.9, h, .3], T.bam, { ds: true, v1: 1.5 }); b.quad([-1.7, h * .55, .1], [1.7, h * .55, .1], [2, h * 1.1, .6], [-1.9, h * 1.1, .6], T.leaf, { ds: true }); } };
    for (let i = 0; i < 56; i++) { const s = i % 4, p = -35 + (i / 4 | 0) * 5 + rr(-1, 1), e = 35.4; if (s === 1 && Math.abs(p) < 3.4) continue; const [x, z] = s === 0 ? [p, -e] : s === 1 ? [p, e] : s === 2 ? [-e, p] : [e, p]; clump(x, z, rr(3.4, 5)); }
    for (const [x, z] of [[-5.5, 14], [5.6, 24], [-6, -6.5], [16, 4], [-15.5, 4.8], [5.4, -13.4], [-20, 27.6], [20, 29], [21, -19], [-17, -18], [16.4, 22.6], [31, -17], [-31.5, -3.4], [32, 1.8]]) { clump(x, z, rr(3, 4.4)); solid(x, z, .7, .7); }
    for (let i = 0; i < 34; i++) { const x = rr(-33, 33), z = rr(-33, 33); if (Math.abs(x) < 2.4 || Math.abs(z) < 2.4 || Math.hypot(x, z) < 5 || S.rooms.concat(S.solids).some(s => x > s[0] - 1.2 && x < s[2] + 1.2 && z > s[1] - 1.2 && z < s[3] + 1.2)) continue; const b = at(x, z, rr(0, 3)); b.quad([-.8, 0, 0], [.8, 0, 0], [.9, .8, .1], [-.9, .8, .1], T.leaf, { ds: true, v0: .1, v1: .9 }); b.quad([0, 0, .7], [0, 0, -.7], [.1, .7, -.8], [.1, .7, .8], T.leaf, { ds: true, v0: .1, v1: .9 }); }
    for (const b of bs.values()) { const m = b.build(); if (m.n) S.chunks.push({ m, x: m.c[0], z: m.c[2], r: m.r }); }
    grid(); props(); return S;
  }

  /* ---------- peta jalan untuk pengejar ---------- */
  let G, F, Q; const id = (x, z) => { const i = (x - O) / CS | 0, j = (z - O) / CS | 0; return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; };
  const cx = k => O + (k % N + .5) * CS, cz = k => O + ((k / N | 0) + .5) * CS;
  function grid() {
    G = new Uint8Array(N * N); F = new Int16Array(N * N); Q = new Int32Array(N * N);
    const mark = (x0, z0, x1, z1, f) => { for (let j = Math.max(0, (z0 - O) / CS | 0); j <= Math.min(N - 1, (z1 - O) / CS | 0); j++) for (let i = Math.max(0, (x0 - O) / CS | 0); i <= Math.min(N - 1, (x1 - O) / CS | 0); i++) if (f(O + (i + .5) * CS, O + (j + .5) * CS)) G[j * N + i] = 1; };
    for (const s of S.solids) mark(s[0] - .5, s[1] - .5, s[2] + .5, s[3] + .5, (x, z) => Math.hypot(x - clamp(x, s[0], s[2]), z - clamp(z, s[1], s[3])) < .34);
    for (const s of S.walls) mark(Math.min(s[0], s[2]) - .5, Math.min(s[1], s[3]) - .5, Math.max(s[0], s[2]) + .5, Math.max(s[1], s[3]) + .5, (x, z) => { const dx = s[2] - s[0], dz = s[3] - s[1], t = clamp(((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - s[0] - dx * t, z - s[1] - dz * t) < .36; });
    for (let i = 0; i < N; i++) for (const k of [0, 1, N - 2, N - 1]) G[k * N + i] = G[i * N + k] = 1;
  }
  function flow(x, z) { F.fill(-1); const s = id(x, z); if (s < 0) return; let h = 0, t = 0; Q[t++] = s; F[s] = 0; while (h < t) { const k = Q[h++], d = F[k] + 1; if (d > 130) break; for (const e of [1, -1, N, -N]) { const n = k + e; if (n >= 0 && n < N * N && F[n] < 0 && !G[n]) { F[n] = d; Q[t++] = n; } } } }
  const far = (x, z) => { const k = id(x, z); return k < 0 ? -1 : F[k]; };
  /* titik berikut menuju asal aliran */
  function next(x, z, n = 3) {
    let k = id(x, z); if (k < 0) return null;
    if (F[k] < 0) { let b = -1, bd = 1e9; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const q = k + j * N + i; if (F[q] >= 0 && i * i + j * j < bd) { bd = i * i + j * j; b = q; } } if (b < 0) return null; return [cx(b), cz(b)]; }
    for (let s = 0; s < n; s++) { let b = k, bv = F[k]; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = k + j * N + i; if (F[q] < 0) continue; if (i && j && (F[k + i] < 0 || F[k + j * N] < 0)) continue; if (F[q] < bv) { bv = F[q]; b = q; } } if (b === k) break; k = b; } return [cx(k), cz(k)];
  }
  const free = (x, z) => { const k = id(x, z); return k >= 0 && !G[k]; };

  /* ---------- benda bergerak dan sosok ---------- */
  const mk = f => { const q = new B(); f(q); return q.build(); };
  function props() {
    const D = S.dyn = {};
    D.seat = mk(q => { q.box(0, -1.75, 0, .6, .05, .26, T.wood); for (const k of [-.27, .27]) q.box(k, -1.75, 0, .015, 1.75, .015, T.straw); });
    D.flame = mk(q => { for (const a of [0, 1.57]) { q.at(0, 1.66, 0, a); q.quad([-.09, 0, 0], [.09, 0, 0], [.09, .22, 0], [-.09, .22, 0], T.glow, { ds: true, em: 254 }); } });
    D.kunang = mk(q => q.quad([-.042, -.042, 0], [.042, -.042, 0], [.042, .042, 0], [-.042, .042, 0], T.kunang, { ds: true, em: 235 }));
    D.ngengat = mk(q => q.quad([-.055, -.04, 0], [.055, -.04, 0], [.055, .04, 0], [-.055, .04, 0], T.ngengat, { ds: true, em: 190 }));
    D.wisp = mk(q => q.quad([-1.25, 0, 0], [1.25, 0, 0], [1.25, .58, 0], [-1.25, .58, 0], T.kabutWisp, { ds: true }));
    D.winL = mk(q => q.quad([-.5, 0, 0], [.5, 0, 0], [.5, 1, 0], [-.5, 1, 0], T.winL, { ds: true, em: 205 }));
    D.ball = mk(q => q.ball(0, .11, 0, .11, .11, .11, 8, 6, T.red)); const pad = q => q.box(0, 0, 0, .5, .03, .5, T.white, { em: 70 });
    D.item = {
      kelereng: mk(q => { pad(q); for (const [x, z] of [[0, 0], [.13, .06], [-.1, .1], [.04, -.13]]) q.ball(x, .09, z, .055, .055, .055, 7, 5, T.marble, { em: 165 }); }),
      boneka: mk(q => { pad(q); q.lathe(0, 0, [[.13, .03], [.09, .2], [.04, .27]], 7, T.doll, { em: 120, ds: true }); q.ball(0, .36, 0, .1, .11, .09, 8, 6, T.white, { em: 130 }); q.ball(0, .4, -.03, .11, .1, .09, 7, 5, T.black, { em: 40 }); for (const k of [-1, 1]) q.limb(k * .06, .22, 0, k * .2, .1, .05, .03, .025, 5, T.white, { em: 120 }); }),
      layangan: mk(q => { pad(q); q.quad([0, .04, .05], [.34, .42, -.03], [0, .86, -.12], [-.34, .42, -.03], T.kite, { ds: true, em: 140 }); }),
      cermin: mk(q => { pad(q); q.box(0, .03, 0, .06, .16, .05, T.brass, { em: 110 }); q.quad([-.13, .18, .03], [.13, .18, .03], [.13, .5, 0], [-.13, .5, 0], T.glass, { ds: true, em: 170 }); }),
      seruling: mk(q => { pad(q); q.limb(-.27, .08, .1, .27, .1, -.1, .035, .03, 6, T.reed, { em: 160 }); q.box(0, .03, 0, .1, .04, .1, T.red, { em: 130 }); }),
      lonceng: mk(q => { pad(q); q.lathe(0, 0, [[.16, .05], [.12, .13], [.1, .25], [.03, .31], [.03, .4]], 9, T.brass, { ds: true, em: 140 }); }),
      sandal: mk(q => { pad(q); for (const k of [-1, 1]) { q.box(k * .09, .03, k * .02, .11, .035, .26, T.sandal, { em: 160 }); q.box(k * .09, .06, -.04, .1, .03, .03, T.red, { em: 150 }); } }),
      baju: mk(q => { q.box(0, 0, 0, .4, .08, .34, T.kMe, { em: 130 }); q.box(0, .08, 0, .34, .04, .1, T.cap, { em: 120 }); })
    };
    D.tiang = mk(q => { q.limb(0, 0, 0, .05, 1.62, 0, .035, .03, 5, T.dark); q.limb(-.5, 1.4, 0, .5, 1.46, 0, .025, .025, 4, T.dark); for (let i = 0; i < 3; i++) q.limb(-.3 + i * .3, .02, .12 * i - .1, -.1 + i * .3, .03, .2, .02, .005, 3, T.straw); });
    D.pile = mk(q => { q.lathe(0, 0, [[.5, 0], [.36, .14], [.1, .26]], 9, T.straw, { wob: .2 }); q.at(.3, .1, .2); q.lathe(0, 0, [[.34, 0], [.02, .2]], 9, T.caping, { ds: true }); });
    // Jerami
    const jb = shirt => { const j = new B(); j.limb(0, 0, 0, 0, 1.5, 0, .04, .04, 5, T.dark); j.lathe(0, 0, [[.4, .34], [.3, .6], [.24, .95]], 9, T.jSar, { ds: true, wob: .08 }); j.lathe(0, 0, [[.25, .92], [.27, 1.2], [.25, 1.46], [.08, 1.58]], 9, shirt, { sz: .72 });
    for (let i = 0; i < 4; i++) { j.at(0, 0, 0, i * 1.57); j.quad([-.32, .08, .12], [.32, .08, .12], [.24, .5, .16], [-.24, .5, .16], T.strawEnd, { ds: true }); } j.at(0, 0, 0);
    for (const k of [-1, 1]) { j.limb(k * .2, 1.45, 0, k * .56, 1.44, 0, .09, .08, 6, shirt); j.limb(k * .56, 1.44, 0, k * .86, 1.42, 0, .08, .07, 6, shirt); j.quad([k * .84, 1.24, 0], [k * .84, 1.62, 0], [k * 1.18, 1.62, 0], [k * 1.18, 1.24, 0], T.strawEnd, { ds: true, u0: 0, u1: 1 }); j.limb(k * .84, 1.43, 0, k * 1.12, 1.4, 0, .03, .01, 4, T.straw); j.limb(k * .84, 1.43, 0, k * 1.08, 1.5, .05, .03, .01, 4, T.straw); }
    return j.build(); }; D.jBody = jb(T.jShirt); D.jBodyM = jb(T.cap); const head = f => mk(q => { q.ball(0, 0, 0, .17, .2, .16, 14, 11, f, { f: Engine.tengkorak({ mata: [.55, .3], mulut: -.5, rongga: .22, buka: f === T.jFaceD ? .3 : .1, rahang: .3, tirus: .3, miring: .14 }) }); q.lathe(0, 0, [[.44, .04], [.21, .19], [.02, .35]], 12, T.caping, { ds: true, wob: .09 }); for (let i = 0; i < 7; i++) q.limb(Math.sin(i * .9) * .1, -.16, Math.cos(i * .9) * .09, Math.sin(i * .9) * .2, -.36 - (i % 3) * .05, Math.cos(i * .9) * .17, .012, .003, 3, T.straw); q.lathe(0, 0, [[.13, -.27], [.09, -.17]], 7, T.straw, { ds: true }); }); D.jHead = head(T.jFace); D.jHeadD = head(T.jFaceD);
    // Emak
    const e = new B(); e.lathe(0, 0, [[.44, 0], [.36, .14], [.3, .6], [.26, 1]], 11, T.jarik, { ds: true, wob: .06, ru: 2 }); e.lathe(0, 0, [[.27, .96], [.23, 1.25], [.27, 1.6], [.25, 1.8], [.09, 1.94]], 11, T.kebaya, { sz: .72, ds: true });
    D.eBody = e.build(); const ea = new B(); for (const k of [-1, 1]) { ea.limb(k * .24, 1.78 - (k > 0 ? .06 : 0), 0, k * .42, 1.16, .02, .075, .05, 6, T.kebaya); ea.limb(k * .42, 1.16, .02, k * .38, .5, .16, .04, .026, 6, T.skin); for (let i = 0; i < 4; i++) ea.limb(k * .38 + (i - 1.5) * .025, .51, .16, k * .38 + (i - 1.5) * .045, .13 + Math.abs(i - 1.5) * .04, .2, .013, .005, 4, T.skin); } D.eArm = ea.build();
    const eh = (face, open) => mk(h => { h.ball(0, 0, 0, .13, .18, .14, 14, 11, face, open ? { f: Engine.tengkorak({ mata: [.55, .38], mulut: -.62, rongga: .26, buka: .34, rahang: .62, tirus: .34 }) } : {}); h.limb(0, -.1, -.02, 0, -.34, -.06, .045, .055, 6, T.skin); h.ball(0, .05, -.03, .142, .16, .14, 9, 6, T.black); const n = open ? 7 : 11; for (let i = 0; i < n; i++) { const a = open ? Math.PI * (.34 + i * .22) : i / n * Math.PI * 2; h.at(Math.sin(a) * .12, 0, Math.cos(a) * .115, a); h.quad([-.1, -.95 + (i % 3) * .12, .05], [.1, -.95 + (i % 3) * .12, .05], [.07, .16, 0], [-.07, .16, 0], T.hair, { ds: true }); } });
    D.eHead = eh(T.black, false); D.eHeadD = eh(T.eFace, true);
    D.shade = mk(q => q.quad([-.5, .02, .5], [.5, .02, .5], [.5, .02, -.5], [-.5, .02, -.5], T.shade, { ds: true }));
    // anak-anak: hide = telapak menutup mata
    const kid = (c, hide, face = T.kFace) => mk(q => { q.lathe(0, 0, [[.17, .42], [.15, .62], [.16, .82], [.05, .92]], 8, c, { sz: .75, ds: true }); for (const k of [-1, 1]) { q.limb(k * .07, .46, 0, k * .08, 0, 0, .055, .04, 5, T.kSkin); if (hide) { q.limb(k * .15, .84, 0, k * .22, .72, .14, .04, .033, 5, T.kSkin); q.limb(k * .22, .72, .14, k * .06, 1.06, .15, .033, .04, 5, T.kSkin); } else q.limb(k * .15, .84, 0, k * .2, .45, .04, .04, .03, 5, T.kSkin); } q.ball(0, 1.06, 0, .12, .14, .125, 11, 9, face, { f: Engine.tengkorak({ mata: [.58, .27], mulut: face === T.kFaceD ? -.42 : -.5, rongga: .24, buka: face === T.kFaceD ? .3 : .08, rahang: face === T.kFaceD ? .4 : .05, tirus: .2 }) }); q.ball(0, 1.1, -.025, .13, .13, .125, 8, 5, T.black); });
    D.kid = T.kid.map((c, i) => kid(c, i % 2 === 0)); D.kidH = T.kid.map(c => kid(c, true)); D.kidD = T.kid.map(c => kid(c, false, T.kFaceD)); D.kMe = kid(T.kMe, false);
    // telapak untuk kematian karena terlalu lama memejam
D.hand = mk(q => { q.ball(0, -.01, 0, .052, .075, .022, 9, 6, T.pucat); q.limb(0, -.05, 0, 0, -.42, .05, .03, .045, 7, T.pucat);
      for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .027, l = [.8, 1, .95, .72][i]; q.limb(x, .03, 0, x * 1.35, .03 + .085 * l, .012, .0145, .013, 6, T.pucat); q.limb(x * 1.35, .025 + .085 * l, .012, x * 1.5, .03 + .155 * l, -.006, .0125, .01, 6, T.pucat); q.limb(x * 1.5, .025 + .155 * l, -.006, x * 1.5, .03 + .215 * l, -.034, .01, .005, 6, T.pucat); q.limb(x * 1.5, .02 + .2 * l, -.03, x * 1.5, .03 + .25 * l, -.05, .0065, .002, 4, T.black); }
      q.limb(.035, -.02, 0, .085, .035, .006, .017, .014, 6, T.pucat); q.limb(.083, .032, .006, .1, .09, -.012, .013, .007, 6, T.pucat); });
  }
  return { build, blocked, flow, next, far, free, get S() { return S; } };
})();
