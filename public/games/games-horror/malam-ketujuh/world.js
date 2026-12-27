'use strict';
/* Rumah dibangun ulang setiap malam dari parameter, sehingga kejanggalan hanya perlu mengubah angka. */
const World = (() => {
  const T = Art.T, B = Engine.Builder, HT = 2.9;
  /* id, keterangan untuk layar akhir, dikecualikan saat lampu mati, halus (Kelam / tanpa akhir) */
  const ANOM = [
    ['sandal', 'Sepasang sandal basah bertambah di dekat pintu'], ['tatap', 'Semua foto menatapmu'], ['jam', 'Jam dinding berputar mundur'],
    ['pintu', 'Ada satu pintu yang seharusnya tidak ada'], ['kafan', 'Kain kafan terlipat di kursi tamu'], ['kalender', 'Kalender menunjuk malam ke-40'],
    ['lukisan', 'Orang di lukisan sudah mendekat'], ['jejak', 'Jejak kaki basah di langit-langit'], ['rambut', 'Rambut menjuntai dari langit-langit'],
    ['lemari', 'Ada yang mengintip dari celah lemari'], ['merah', 'Lampu sudut menyala merah', 1], ['ayun', 'Lampu berayun tanpa angin', 1],
    ['panjang', 'Lorong kedua lebih panjang'], ['wajah', 'Noda dinding membentuk wajah'], ['pintumerah', 'Pintu dapur berwarna merah'],
    ['jendela', 'Seseorang berdiri di luar jendela'], ['kursi', 'Kursi goyang menghadap tembok'], ['bunga', 'Bunga di meja menghitam'],
    ['ranjang', 'Ada yang berbaring di ranjang Nenek'], ['terbalik', 'Foto Nenek terpasang terbalik'], ['meja', 'Kursi tamu naik ke atas meja'],
    // halus: hanya di Kelam dan mode tanpa akhir yang sudah jauh
    ['fotohilang', 'Satu foto di lorong hilang', 0, 1], ['jammati', 'Jarum detik jam dinding berhenti', 0, 1], ['vas', 'Vas di meja tamu hilang', 0, 1], ['tikar', 'Tikar di lorong kedua hilang', 0, 1], ['lampurendah', 'Satu lampu menggantung lebih rendah', 1, 1]
  ];
  const LAMPS = [[0, -2.3, .62], [0, -8.4, .5], [0, -13.7, .55], [5.2, -14, .5], [-3.4, -9, .32]];
  let S = {};
  function segHit(ax, az, bx, bz, s) {
    const rx = bx - ax, rz = bz - az, sx = s[2] - s[0], sz = s[3] - s[1], d = rx * sz - rz * sx; if (Math.abs(d) < 1e-9) return false;
    const t = ((s[0] - ax) * sz - (s[1] - az) * sx) / d, u = ((s[0] - ax) * rz - (s[1] - az) * rx) / d; return t > 0.001 && t < 0.999 && u >= 0 && u <= 1;
  }
  const blocked = (ax, az, bx, bz) => { for (const s of S.walls) if (segHit(ax, az, bx, bz, s)) return true; return false; };

  function build(an, night, mistakes, blackout, buka) {
    const L = an === 'panjang' ? 13.5 : 9, XE = 1 + L; S = { walls: [], solids: [], meshes: [], dyn: {}, L, XE, an, lamps: [] };
    let b = new B(); const chunks = []; const cut = () => { chunks.push(b); b = new B(); };
    const wt = an === 'wajah' ? T.wallF : T.wall;
    const W = (ax, az, bx, bz, h0 = 0, tex = wt) => {
      const l = Math.hypot(bx - ax, bz - az), o = { u1: l / HT, v0: 0, v1: 1 - h0 / HT, nu: Math.max(1, Math.round(l / .8)), nv: h0 ? 1 : 4 };
      b.quad([ax, h0, az], [bx, h0, bz], [bx, HT, bz], [ax, HT, az], tex, o); if (!h0) S.walls.push([ax, az, bx, bz]);
    };
    const F = (x0, z0, x1, z1) => {
      const w = x1 - x0, d = z1 - z0, o = { nu: Math.max(1, Math.round(w / .8)), nv: Math.max(1, Math.round(d / .8)) };
      b.quad([x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0], T.floor, { ...o, u0: x0, u1: x1, v0: z0, v1: z1 });
      b.quad([x0, HT, z0], [x1, HT, z0], [x1, HT, z1], [x0, HT, z1], T.ceil, { ...o, u1: w / 1.4, v1: d / 1.4 });
    };
    /* bidang di dinding: arah 0 menghadap +z, 1 menghadap -x, 2 menghadap -z, 3 menghadap +x */
    const RY = [0, -Math.PI / 2, Math.PI, Math.PI / 2];
    const pic = (x, y, z, dir, w, h, tex, o = {}) => { b.at(x, y, z, RY[dir]); const e = o.off || .03, f = o.flip; b.quad([-w / 2, -h / 2, e], [w / 2, -h / 2, e], [w / 2, h / 2, e], [-w / 2, h / 2, e], tex, f ? { v0: 1, v1: 0, u0: 1, u1: 0 } : o); if (!o.thin) { b.box(0, -h / 2 - .02, .005, w + .04, h + .04, .04, T.dark); } b.at(0, 0, 0); };
    const solid = (x, z, w, d) => S.solids.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
    /* kusen tipis di pintu untuk tangkapan bayangan senter & kedalaman arsitektur */
    const trim = (x, z, dir) => { b.at(x, 0, z, RY[dir]); b.box(-.52, 0, .02, .07, 2.16, .06, T.dark); b.box(.52, 0, .02, .07, 2.16, .06, T.dark); b.box(0, 2.09, .02, 1.12, .08, .06, T.dark); b.at(0, 0, 0); };

    // ruang tamu
    F(-2, -4.5, 2, 0); W(2, 0, .5, 0); W(-.5, 0, -2, 0); W(.5, 0, -.5, 0, 2.1); W(-2, 0, -2, -4.5); W(-2, -4.5, -1, -4.5); W(1, -4.5, 2, -4.5); W(2, -4.5, 2, 0); S.walls.push([.5, 0, -.5, 0]);
    trim(0, -.01, 2);
    /* ambalan kayu kecil di sebelah pintu depan: kosong malam 1-6, ditempati buku tamu pada malam ke-7 */
    b.box(-1.15, .94, -.16, .5, .04, .32, T.wood); b.box(-1.33, .82, -.06, .04, .12, .12, T.dark); b.box(-.97, .82, -.06, .04, .12, .12, T.dark);
    pic(-1.5, 1.55, -4.5, 0, .5, .62, T.paper, { thin: 1 }); pic(1.5, 1.6, -4.5, 0, .84, .46, an === 'lukisan' ? T.paintN : T.paint);
    pic(2, 1.6, -2.6, 1, .5, .55, an === 'kalender' ? T.cal40 : T.cal[Math.min(6, night - 1)], { thin: 1 });
    const chair = (x, z, a, y = 0) => { b.at(x, y, z, a); b.box(0, .4, 0, .52, .08, .5, T.red); b.box(0, .48, -.22, .52, .5, .07, T.wood); for (const [i, k] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box(i * .22, 0, k * .2, .05, .42, .05, T.dark); b.at(0, 0, 0); };
    const up = an === 'meja'; chair(up ? -1.35 : -1.5, up ? -2.4 : -3.4, up ? .4 : 0, up ? .5 : 0); chair(-1.5, -1.4, Math.PI); solid(-1.5, -1.4, .6, .6); if (!up) solid(-1.5, -3.4, .6, .6);
    b.box(-1.45, .44, -2.4, .8, .05, .8, T.wood); for (const i of [-1, 1]) for (const k of [-1, 1]) b.box(-1.45 + i * .34, 0, -2.4 + k * .34, .05, .44, .05, T.dark); solid(-1.45, -2.4, .85, .85);
    if (!up && an !== 'vas') { b.lathe(-1.45, -2.4, [[.001, .49], [.08, .49], [.1, .53], [.1, .62], [.06, .66], [.001, .66]], 7, T.vase); }
    if (an === 'kafan') { b.box(-1.5, .48, -1.36, .44, .13, .34, T.shroud); b.box(-1.5, .61, -1.36, .38, .05, .28, T.shroud); }
    b.quad([.75, .006, -.12], [1.9, .006, -.12], [1.9, .006, -.95], [.75, .006, -.95], T.batik, { u1: 1 });
    const sandal = (x, z, t, a) => { for (const k of [-1, 1]) { b.at(x + k * .07, 0, z, a); b.box(0, .008, 0, .1, .03, .27, t); b.box(0, .038, -.05, .1, .025, .03, T.black); } b.at(0, 0, 0); };
    sandal(.95, -.55, T.sand1, .1); sandal(1.28, -.5, T.sand2, -.08); sandal(1.6, -.56, T.sand3, .05);
    if (an === 'sandal') { sandal(.72, -1.35, T.sandW, 2.7); b.quad([.3, .009, -.95], [1.15, .009, -.95], [1.15, .009, -1.8], [.3, .009, -1.8], T.wet); }
    cut();
    // lorong 1
    F(-1, -9, 1, -4.5); F(-1, -13, 1, -9);
    W(-1, -4.5, -1, -8.5); W(-1, -8.5, -1, -9.5, 2.1); W(-1, -9.5, -1, -11.2); W(-1, -11.2, -1, -12.2, 2.1); W(-1, -12.2, -1, -13); if (!buka) S.walls.push([-1, -11.2, -1, -12.2]); W(1, -13, 1, -4.5);
    trim(-1, -9, 3); trim(-1, -11.7, 3);
    for (let i = 0; i < 5; i++) if (an !== 'fotohilang' || i !== 3) pic(1, 1.55 + (i % 2) * .08, -5.7 - i * 1.15, 1, .46, .46, an === 'tatap' ? T.photoS[i] : T.photo[i]);
    pic(1, 1.55, -12.2, 1, .8, .95, an === 'jendela' ? T.winF : T.win, { em: 0 });
    pic(-1, 1.85, -6.5, 3, .44, .44, T.clock, { thin: 1, off: .05 });
    if (an === 'jejak') for (let i = 0; i < 4; i++) { const z = -6 - i * 1.6; b.quad([-.4, HT - .015, z - .9], [.4, HT - .015, z - .9], [.4, HT - .015, z], [-.4, HT - .015, z], T.feet); }
    if (an === 'rambut') { for (let i = 0; i < 4; i++) { b.at(-.35, 0, -10.8, i * .8); b.quad([-.3, 1.35, 0], [.3, 1.35, 0], [.3, HT, 0], [-.3, HT, 0], T.hair, { ds: true }); } b.at(0, 0, 0); }
    for (let i = 0; i < Math.min(4, mistakes); i++) pic(-1, 1.2, [-5.4, -7.3, -10.5, -12.6][i], 3, .7, .8, T.handp, { thin: 1, off: .012 });
    cut();
    // kamar Nenek
    F(-5, -11, -1.15, -7); b.quad([-1.15, 0, -8.5], [-1, 0, -8.5], [-1, 0, -9.5], [-1.15, 0, -9.5], T.dark); b.quad([-1.15, 2.1, -9.5], [-1, 2.1, -9.5], [-1, 2.1, -8.5], [-1.15, 2.1, -8.5], T.dark);
    W(-1.15, -11, -1.15, -9.5); W(-1.15, -9.5, -1.15, -8.5, 2.1); W(-1.15, -8.5, -1.15, -7); W(-1.15, -7, -5, -7); W(-5, -7, -5, -11); W(-5, -11, -1.15, -11); W(-1, -8.5, -1.15, -8.5); W(-1.15, -9.5, -1, -9.5);
    b.box(-4.05, 0, -8.3, 1.8, .4, 1.5, T.dark); b.box(-4.05, .4, -8.3, 1.76, .16, 1.46, T.sheet); b.box(-4.95, .3, -8.3, .08, .95, 1.5, T.wood); b.box(-4.65, .56, -8.3, .4, .12, .9, T.shroud); solid(-4.05, -8.3, 1.85, 1.55);
    if (an === 'ranjang') { b.ball(-4.6, .78, -8.3, .17, .17, .16, 7, 5, T.shroud); b.ball(-3.95, .68, -8.3, .62, .24, .3, 8, 5, T.shroud); b.ball(-3.3, .72, -8.3, .1, .2, .2, 6, 4, T.shroud); }
    wardrobe(-2.4, -10.68, 0, false); pic(-5, 1.7, -10, 3, .5, .5, T.photoE); cut();
    // sudut + lorong 2
    F(-1, -15, 1, -13); F(1, -15, XE, -13); W(-1, -13, -1, -15); W(-1, -15, XE, -15); W(XE, -13, 1, -13); W(XE, -15, XE, -14.5); W(XE, -13.5, XE, -13); W(XE, -14.5, XE, -13.5, 2.1); S.walls.push([XE, -14.5, XE, -13.5]);
    trim(XE - .01, -14, 1);
    /* meja foto Nenek + taplak batik & cawan kuningan bunga melati */
    b.box(2.7, 0, -14.79, .9, .78, .38, T.wood); b.box(2.7, .78, -14.79, .62, .012, .28, T.batik);
    b.lathe(2.96, -14.76, [[.001, .792], [.055, .792], [.072, .815], [.05, .825], [.001, .81]], 8, T.brass, { ds: true });
    solid(2.7, -14.79, .95, .42); pic(2.7, 1.5, -15, 0, .5, .56, T.nenek, { flip: an === 'terbalik' });
    b.lathe(2.7, -14.78, [[.001, .792], [.06, .792], [.09, .86], [.07, .98], [.045, 1.03], [.055, 1.05]], 8, T.vase, { ds: true });
    for (let i = 0; i < 6; i++) { const a = i * 1.05, r = .11, x = 2.7 + Math.sin(a) * r, z = -14.78 + Math.cos(a) * r * .6, y = 1.2 + (i % 3) * .05 - (an === 'bunga' ? .12 : 0); b.limb(2.7, 1.03, -14.78, x, y, z, .008, .006, 3, T.leaf); b.ball(x, y, z, .045, .04, .045, 5, 4, an === 'bunga' ? T.wilt : T.flower); }
    pic(6.1, 1.5, -15, 0, .7, 1, T.mirror); wardrobe(4.6, -13.32, 2, an === 'lemari');
    if (an === 'pintu') { b.at(8.2, 0, -14.985, 0); b.box(0, 0, 0, 1.08, 2.16, .06, T.dark); b.quad([-.48, 0, .035], [.48, 0, .035], [.48, 2.08, .035], [-.48, 2.08, .035], T.doorX); b.at(0, 0, 0); }
    if (an !== 'tikar') b.quad([1.6, .006, -13.62], [3.9, .006, -13.62], [3.9, .006, -14.38], [1.6, .006, -14.38], T.batik, { u1: 3 }); cut();
    // kamar yang terkunci: hanya dibangun saat terbuka
    if (buka) {
      F(-5, -14.9, -1.15, -11.1); W(-1.15, -14.9, -1.15, -12.2); W(-1.15, -12.2, -1.15, -11.2, 2.1); W(-1.15, -11.2, -1.15, -11.1); W(-1.15, -11.1, -5, -11.1); W(-5, -11.1, -5, -14.9); W(-5, -14.9, -1.15, -14.9); W(-1, -11.2, -1.15, -11.2); W(-1.15, -12.2, -1, -12.2);
      b.quad([-1.15, 0, -11.2], [-1, 0, -11.2], [-1, 0, -12.2], [-1.15, 0, -12.2], T.dark); b.quad([-1.15, 2.1, -12.2], [-1, 2.1, -12.2], [-1, 2.1, -11.2], [-1.15, 2.1, -11.2], T.dark);
      b.box(-3.7, .52, -13.1, .92, .07, 2.15, T.wood); for (const i of [-1, 1]) for (const k of [-1, 1]) b.box(-3.7 + i * .38, 0, -13.1 + k * .95, .07, .52, .07, T.dark); solid(-3.7, -13.1, .95, 2.2);
      b.lathe(-4.6, -14.4, [[.16, 0], [.2, .3], [.17, .34]], 9, T.vase, { ds: true }); b.box(-2.1, 0, -14.6, .36, .5, .36, T.dark);
      b.lathe(-2.1, -14.6, [[.001, .5], [.08, .5], [.09, .515], [.032, .515]], 7, T.brass);
      b.lathe(-2.1, -14.6, [[.03, .515], [.028, .65], [.001, .66]], 6, T.sheet); solid(-2.1, -14.6, .4, .4); pic(-5, 1.6, -13.1, 3, .84, .46, T.photoE); cut();
    }

    function wardrobe(x, z, dir, peek) {
      b.at(x, 0, z, RY[dir]); b.box(0, 0, 0, 1.15, 2.05, .58, T.wood); const g = peek ? .1 : .008;
      for (const k of [-1, 1]) b.box(k * (.27 + g / 2), .1, .3, .53 - g / 2, 1.85, .03, T.dark); b.box(-.06 - g / 2, 1, .32, .025, .12, .03, T.brass); b.box(.06 + g / 2, 1, .32, .025, .12, .03, T.brass);
      if (peek) b.quad([-.2, 1.2, .294], [.2, 1.2, .294], [.2, 1.7, .294], [-.2, 1.7, .294], T.eyes, { em: 26 }); b.at(0, 0, 0); solid(x, z, 1.2, .62);
    }
    S.hides = [{ x: -2.4, z: -10.68, ry: 0, out: [-2.4, -9.9], yaw: Math.PI }, { x: 4.6, z: -13.32, ry: Math.PI, out: [4.6, -14.05], yaw: 0 }];
    S.meshes = chunks.map(c => c.build());
    // lampu
    const dead = [1, 3, 4, 2, 0].slice(0, Math.min(4, mistakes));
    LAMPS.forEach((l, i) => S.lamps.push({ x: l[0], y: 2.35, z: l[1], i: l[2] * (1.42 - night * .1), r: 6.2, on: !blackout && !dead.includes(i), red: an === 'merah' && i === 2 }));
    if (buka) S.lamps.push({ x: -2.1, y: .85, z: -14.45, i: .62, r: 5.5, on: true, lilin: 1 });
    Engine.bake(S.meshes, S.lamps, blocked);
    // benda bergerak
    const mk = f => { const q = new B(); f(q); return q.build(); };
    const D = S.dyn;
    const dr = t => mk(q => { q.box(.5, 0, 0, .98, 2.08, .05, { f: t, k: t, s: T.dark }); });
    D.front = dr(T.doorF); D.kit = dr(an === 'pintumerah' ? T.doorR : T.doorK);
    D.hour = mk(q => q.box(0, 0, 0, .025, .11, .01, T.hand)); D.min = mk(q => q.box(0, 0, 0, .016, .165, .01, T.hand)); D.sec = mk(q => q.box(0, 0, 0, .01, .17, .008, T.red));
    D.bulb = mk(q => { q.box(0, -.02, 0, .012, .5, .012, T.black); q.lathe(0, 0, [[.17, -.09], [.13, -.03], [.03, .03]], 8, T.dark, { ds: true }); q.ball(0, -.1, 0, .055, .07, .055, 7, 5, T.lamp, { em: 210 }); });
    D.bulbR = mk(q => { q.box(0, -.02, 0, .012, .5, .012, T.black); q.lathe(0, 0, [[.17, -.09], [.13, -.03], [.03, .03]], 8, T.dark, { ds: true }); q.ball(0, -.1, 0, .06, .08, .06, 7, 5, T.lampR, { em: 250 }); });
    D.bulbO = mk(q => { q.box(0, -.02, 0, .012, .5, .012, T.black); q.lathe(0, 0, [[.17, -.09], [.13, -.03], [.03, .03]], 8, T.dark, { ds: true }); q.ball(0, -.1, 0, .055, .07, .055, 7, 5, T.lampOff); });
    D.rock = mk(q => { q.box(0, .42, 0, .5, .05, .48, T.wood); q.box(0, .47, -.24, .5, .72, .04, T.wood); for (const k of [-1, 1]) { q.box(k * .25, .47, 0, .05, .26, .42, T.dark); q.box(k * .24, .06, -.18, .04, .4, .04, T.dark); q.box(k * .24, .06, .18, .04, .4, .04, T.dark); q.box(k * .24, .015, 0, .04, .05, .85, T.dark); } q.box(0, .47, .02, .42, .03, .36, T.batik); });
    D.kunci = dr(T.doorF); D.surat = mk(q => q.quad([-.13, 0, .1], [.13, 0, .1], [.13, 0, -.1], [-.13, 0, -.1], T.paper, { em: 150, ds: true }));
    if (night === 7) D.buku = mk(q => { q.box(0, -.02, 0, .36, .05, .24, T.red); q.quad([-.16, .036, .1], [.16, .036, .1], [.16, .036, -.1], [-.16, .036, -.1], T.paper, { em: 90 }); });
    if (buka) {
      D.api = mk(q => q.ball(0, 0, 0, .018, .05, .018, 5, 4, T.lamp, { em: 250 }));
      D.mayat = mk(q => { q.ball(0, .13, .1, .25, .14, .62, 10, 7, T.shroud); q.ball(0, .11, .62, .17, .1, .32, 8, 5, T.shroud); for (const k of [-1, 1]) { q.limb(k * .07, .1, .7, k * .08, .1, .98, .045, .035, 6, T.tSkin); q.ball(k * .085, .16, 1, .04, .09, .035, 6, 5, T.tSkin); } q.box(0, .02, -.8, .3, .06, .26, T.sheet); });
      D.kafan = [mk(q => { q.ball(0, .13, .9, .19, .16, .24, 8, 6, T.shroud); q.box(0, .1, .72, .3, .1, .03, T.sheet); }), mk(q => { q.ball(0, .15, .05, .29, .17, .55, 10, 7, T.shroud); q.box(0, .24, .05, .5, .06, .04, T.sheet); }), mk(q => { q.ball(0, .16, -.8, .17, .19, .22, 9, 7, T.shroud); q.box(0, .1, -1.02, .1, .1, .1, T.shroud); })];
      const kp = t => mk(q => { q.ball(0, 0, 0, .115, .16, .13, 12, 9, t); q.ball(0, .05, -.03, .122, .135, .12, 9, 6, T.sheet); }); D.wajah = kp(T.jenazah); D.wajahB = kp(T.jenazahB);
    }
    S.rock = { x: -.42, z: -14.4, ry: an === 'kursi' ? Math.PI + .8 : .8 }; S.solids.push([-.75, -14.75, -.1, -14.05]);
    return S;
  }
  let tamu;
  function tamuMesh() {
    if (tamu) return tamu; const q = new B();
    q.lathe(0, 0, [[.46, 0], [.4, .12], [.31, .5], [.25, .95], [.2, 1.25], [.25, 1.55], [.24, 1.72], [.1, 1.84], [.07, 1.9]], 12, T.tCloth, { wob: .09, sz: .8, ds: true, ru: 2 });
    for (const k of [-1, 1]) {
      q.limb(k * .24, 1.66, 0, k * .33, 1.18, .05, .055, .045, 6, T.tCloth); q.limb(k * .33, 1.18, .05, k * .3, .72, .13, .036, .026, 6, T.tSkin);
      for (let i = 0; i < 4; i++) q.limb(k * .3 + (i - 1.5) * .022, .73, .13, k * .3 + (i - 1.5) * .034, .47 + Math.abs(i - 1.5) * .02, .17, .012, .005, 4, T.tSkin);
    }
    q.quad([-.36, .012, -.1], [.36, .012, -.1], [.2, .012, -1.5], [-.2, .012, -1.5], T.tCloth, { ds: true });
    const h = new B(); h.ball(0, 0, 0, .125, .185, .14, 14, 10, T.tFace);
    for (let i = 0; i < 7; i++) { const a = Math.PI * (.32 + i * .227); h.at(Math.sin(a) * .115, 0, Math.cos(a) * .11, a); h.quad([-.09, -.72 + (i % 3) * .1, .035], [.09, -.72 + (i % 3) * .1, .035], [.07, .14, .0], [-.07, .14, .0], T.hair, { ds: true }); }
    h.at(0, 0, 0); h.ball(0, .06, -.025, .135, .15, .135, 10, 6, T.black);
    return tamu = { body: q.build(), head: h.build() };
  }
  /* Nenek berdiri dalam kafan, dan jari-jari yang merambat */
  let nenek, jari;
  function nenekMesh() {
    if (nenek) return nenek; const q = new B(); q.lathe(0, 0, [[.16, 0], [.22, .15], [.24, .7], [.27, 1.1], [.25, 1.35], [.15, 1.47], [.19, 1.6], [.17, 1.78], [.05, 1.9], [.1, 2.0]], 11, T.shroud, { wob: .06, sz: .75, ds: true, ru: 2 });
    for (const y of [.3, .85, 1.45]) q.lathe(0, 0, [[.255 - Math.abs(y - .85) * .08, y], [.255 - Math.abs(y - .85) * .08, y + .04]], 9, T.sheet, { sz: .8, ds: true }); const h = new B(); h.ball(0, 0, 0, .135, .185, .15, 13, 9, T.jenazahB); h.ball(0, .075, -.022, .15, .15, .155, 11, 7, T.shroud); return nenek = { body: q.build(), head: h.build() };
  }
  function jariMesh() { if (jari) return jari; jari = [0, 1, 2, 3].map(i => { const q = new B(), y = -i * .052; q.limb(-.1, y, 0, .02, y + .012, .03, .017, .014, 5, T.tSkin); q.limb(.02, y + .012, .03, .1, y - .012, .012, .014, .006, 5, T.tSkin); return q.build(); }); return jari; }
  return { build, blocked, ANOM, tamuMesh, nenekMesh, jariMesh, get S() { return S; } };
})();
