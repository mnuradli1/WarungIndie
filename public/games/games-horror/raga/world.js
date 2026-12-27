'use strict';
/* Rumah petak, perabot, benda yang bisa dipindah, dan tubuh manusia bertulang. */
const Dunia = (() => {
  const T = Art.T, PI = Math.PI, mk = f => { const b = new Engine.Builder(); f(b); return b.build(); };
  const D = {}; let W = null, waktu = '', lampMemo = new Map();

  /* ---------- tempat menyembunyikan ----------
     x,y,z: titik benda; px,pz: tempat ragamu berdiri; mnt: menit yang dihabiskan ragamu bila ia tahu tempatnya */
  const TEMPAT = {
    gantungan: { n: 'gantungan kunci', di: 'di gantungan sebelah pintu', r: 'rd', x: -1.35, y: 1.42, z: 6.4, px: -1.4, pz: 5.9, mnt: 3, untuk: 'kunci' },
    blok: { n: 'blok pisau', di: 'di blok pisau, dapur', r: 'dapur', x: -2.2, y: .98, z: -5.15, px: -2.2, pz: -4.5, mnt: 3, untuk: 'pisau' },
    bufet: { n: 'laci bufet', di: 'di laci bufet, ruang depan', r: 'rd', x: 2.98, y: .62, z: 3.15, px: 2.5, pz: 3.15, mnt: 6 },
    sofa: { n: 'bawah bantal kursi tamu', di: 'di bawah bantal kursi tamu', r: 'rd', x: -2.8, y: .52, z: 4.3, px: -2.1, pz: 3.3, mnt: 6 },
    kasur: { n: 'bawah kasur', di: 'di bawah kasur', r: 'kamar', x: -1.62, y: .38, z: -.35, px: -1.2, pz: .15, mnt: 5 },
    lemari: { n: 'atas lemari', di: 'di atas lemari', r: 'kamar', x: -2.3, y: 1.98, z: 2.1, px: -2.3, pz: 1.5, mnt: 10 },
    panci: { n: 'panci di kompor', di: 'di dalam panci, dapur', r: 'dapur', x: -1.5, y: 1.0, z: -5.15, px: -1.5, pz: -4.5, mnt: 6 },
    bak: { n: 'dasar bak mandi', di: 'di dasar bak mandi', r: 'mandi', x: 2.98, y: .74, z: 1.98, px: 2.4, pz: 1.5, mnt: 9 }
  };
  /* jenis khusus: ragamu tahu cara, tetapi tidak tahu tepatnya */
  const KALENG = [-2.35, -1.6, -.85].map(z => ({ x: 3.2, y: 1.06, z })), KARUNG = [2.1, 2.62, 3.14].map(x => ({ x, y: .3, z: -2.88 }));
  const ES = { x: -.35, y: 1.28, z: -4.95, px: -.9, pz: -4.6 }, KOMPOR = { x: -1.5, y: .9, z: -5.15, px: -1.5, pz: -4.5 }, GAS = { x: -1.05, y: .4, z: -4.72 };
  const ZONA = { kamar: [1, 1.4, 'depan pintu kamar'], rd: [1, 3.1, 'mulut lorong'], depan: [-2.2, 5.75, 'depan pintu depan'], dapur: [-.45, -3.4, 'pintu dapur'], gudang: [2.42, -1.6, 'pintu gudang'], mandi: [2.42, 1, 'pintu kamar mandi'], belakang: [1, -4.72, 'depan pintu belakang'] };
  const RUANG = { rd: 'Ruang depan', kamar: 'Kamar', lorong: 'Lorong', mandi: 'Kamar mandi', gudang: 'Gudang', dapur: 'Dapur', teras: 'Teras', belakang: 'Kamar belakang' };
  const TIDUR = { x: -2.45, y: .5, z: -.8 };

  /* ---------- rumah ---------- */
  function buat() {
    Art.buat();
    const s = W = { rooms: [], walls: [], solids: [], doors: [], lamps: [] };
    const door = (id, x, z, ax, w, tex, o = {}) => { const d = Geo.door(x, z, ax, w, { id, tex, h: 2.1, ayun: o.ayun || 1.55, ...o }); s.doors.push(d); W[id] = d; return d; };
    s.P = {}; const P = s.P;
    P.depan = door('depan', -2.2, 6.5, 'x', .95, T.pintuD, { ayun: 1.5 }); P.kamar = door('kamar', .2, 1.4, 'z', .9, T.pintuB, { ayun: 1.5 }); P.mandi = door('mandi', 1.8, 1, 'z', .9, T.pintuM, { ayun: -1.5 }); P.gudang = door('gudang', 1.8, -1.6, 'z', .9, T.pintuG, { ayun: -1.5 });
    P.belakang = door('belakang', 1, -5.5, 'x', .95, null, { ayun: 1.4, lock: true });
    s.doors.push(Geo.door(1, 2.5, 'x', 1.2, { leaf: false, h: 2.2 }), Geo.door(.2, -3.4, 'z', 1.1, { leaf: false, h: 2.2 }));
    const room = (k, o) => { const r = { k, n: RUANG[k], h: 2.7, jamb: T.kusen, ceil: T.plafon, ...o }; s.rooms.push(r); s[k + 'R'] = r; return Geo.room(s, r); };
    const b = {
      rd: room('rd', { x0: -3.5, z0: 2.5, x1: 3.5, z1: 6.5, wall: T.wRD, floor: T.fRD, tile: 1 }), kamar: room('kamar', { x0: -3.5, z0: -1.5, x1: .2, z1: 2.5, wall: T.wKamar, floor: T.fKamar, tile: 1 }),
      lorong: room('lorong', { x0: .2, z0: -5.5, x1: 1.8, z1: 2.5, wall: T.wLorong, floor: T.fLorong, tile: 1 }), mandi: room('mandi', { x0: 1.8, z0: 0, x1: 3.5, z1: 2.5, wall: T.wMandi, floor: T.fMandi, tile: 1.4 }),
      gudang: room('gudang', { x0: 1.8, z0: -3.2, x1: 3.5, z1: 0, wall: T.wGudang, floor: T.fGudang }), dapur: room('dapur', { x0: -3.5, z0: -5.5, x1: .2, z1: -1.5, wall: T.wDapur, floor: T.fDapur }),
      belakang: room('belakang', { x0: -.8, z0: -8.6, x1: 3.5, z1: -5.5, wall: T.wBelakang, floor: T.fBelakang }), teras: room('teras', { x0: -3.5, z0: 6.5, x1: 3.5, z1: 9.2, wall: T.wLuar, floor: T.fTeras, buka: 'sbt', ceil: T.triplek })
    };
    const solid = (x, z, w, d, h) => s.solids.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, h]);
    const kotak = (q, x, z, w, h, d, t, y = 0, o) => { q.box(x, y, z, w, h, d, t, o); if (!y) solid(x, z, w, d, h); };
    const meja = (q, x, z, w, d, h, t = T.kayu, k = T.gelap) => { q.box(x, h - .05, z, w, .05, d, t); for (const i of [-1, 1]) for (const j of [-1, 1]) q.box(x + i * (w / 2 - .05), 0, z + j * (d / 2 - .05), .055, h - .05, .055, k); solid(x, z, w, d, h); };
    const gbr = (q, x, y, z, w, h, t, a, o = {}) => { q.at(x, y, z, a); q.quad([-w / 2, -h / 2, .014], [w / 2, -h / 2, .014], [w / 2, h / 2, .014], [-w / 2, h / 2, .014], t, o); q.at(0, 0, 0); };
    const kabel = (q, a, c) => q.limb(...a, ...c, .009, .009, 3, T.putih);
    /* bingkai jendela dan tirai; gambar jendelanya terpisah karena berganti waktu */
    s.jendela = [[1.5, 1.45, 6.43, PI, 1.5, 1.1, 'rd'], [1.5, 1.45, 6.57, 0, 1.5, 1.1, 'teras'], [-3.43, 1.45, 1.2, PI / 2, 1.2, 1.1, 'kamar'], [-3.43, 1.5, -3.5, PI / 2, 1, .8, 'dapur']];
    const tirai = (q, x, z, a, w, t) => { q.at(x, 0, z, a); q.box(0, 2.08, .1, w + .5, .035, .035, T.gelap); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) q.quad([k * (w / 2 + .12) - .13 + i * .085, .72, .08 + (i & 1) * .05], [k * (w / 2 + .12) - .045 + i * .085, .72, .08 + (i + 1 & 1) * .05], [k * (w / 2 + .12) - .05 + i * .08, 2.1, .08 + (i + 1 & 1) * .04], [k * (w / 2 + .12) - .13 + i * .08, 2.1, .08 + (i & 1) * .04], t, { ds: true }); q.at(0, 0, 0); };

    { /* ruang depan */
      const q = b.rd; q.at(-2.98, 0, 4.3, PI / 2); q.box(0, .1, 0, 1.75, .28, .72, T.rotan); q.box(0, .38, -.32, 1.75, .5, .1, T.rotan); for (const k of [-1, 1]) q.box(k * .85, .1, 0, .08, .5, .72, T.gelap); q.box(0, 0, 0, 1.6, .1, .6, T.gelap); q.box(.42, .38, .04, .78, .1, .58, T.bantal); q.at(0, 0, 0); solid(-2.98, 4.3, .72, 1.78, .8);
      meja(q, -1.75, 4.3, .55, .95, .42); q.box(-1.75, .42, 4.1, .2, .02, .28, T.kertas); q.lathe(-1.72, 4.55, [[.04, .42], [.05, .44], [.055, .52]], 8, T.putih, { ds: true });
      kotak(q, 3.18, 4.95, .5, .5, 1.3, { s: T.gelap, l: T.bufet }); q.box(3.2, .5, 4.95, .44, .5, .62, { l: T.tv, s: T.hitam }); q.box(3.2, .5, 5.42, .4, .1, .3, { l: T.vcr, s: T.hitam }); s.layar = [2.975, .77, 4.95 - .055, -PI / 2];
      kotak(q, 3.2, 3.15, .52, .85, .95, { s: T.gelap, l: T.bufet, t: T.kayu }); q.box(3.25, .85, 3.32, .1, .22, .16, T.foto[0]); q.lathe(3.22, 2.92, [[.05, .85], [.08, .92], [.035, 1.04], [.05, 1.08]], 8, T.wMandi, { ds: true });
      meja(q, .02, 2.8, .44, .42, .7, T.gelap); q.box(.02, .7, 2.78, .24, .09, .2, T.telepon); q.box(.02, .79, 2.76, .2, .03, .08, T.telepon); q.box(.02, .82, 2.76, .27, .045, .06, T.telepon); q.at(.02, .79, 2.86); q.quad([-.065, -.03, .035], [.065, -.03, .035], [.065, .02, -.045], [-.065, .02, -.045], T.dial, { ds: true }); q.at(0, 0, 0); q.box(.17, .7, 2.9, .1, .035, .08, T.hitam); q.quad([-.17, .703, 2.96], [-.05, .703, 2.96], [-.05, .703, 2.89], [-.17, .703, 2.89], T.stiker);
      kabel(q, [.02, .74, 2.68], [.02, .74, 2.58]); kabel(q, [.02, .74, 2.585], [.02, 2.36, 2.585]); kabel(q, [.02, 2.36, 2.585], [.28, 2.36, 2.585]);
      gbr(q, -1.2, 1.6, 2.57, .5, .5, T.foto[1], 0); gbr(q, -2.3, 1.55, 2.57, .42, .5, T.foto[0], 0); gbr(q, 2.4, 1.65, 2.57, .5, .56, T.kalender, 0); gbr(q, -3.43, 1.6, 5.5, .5, .5, T.foto[2], PI / 2);
      q.box(-1.35, 1.5, 6.42, .34, .09, .04, T.kayu); for (const k of [-.1, 0, .1]) q.box(-1.35 + k, 1.46, 6.39, .012, .04, .04, T.kuning); tirai(q, 1.5, 6.42, PI, 1.5, T.tirai);
      q.lathe(-3.1, 2.95, [[.16, 0], [.2, .1], [.22, .34]], 9, T.pot, { ds: true }); for (const a of [0, 1.1, 2.2]) { q.at(-3.1, .3, 2.95, a); q.quad([-.45, 0, 0], [.45, 0, 0], [.45, .95, 0], [-.45, .95, 0], T.pohon, { ds: true }); } q.at(0, 0, 0); solid(-3.1, 2.95, .42, .42, 1);
      q.quad([-2.75, .012, 5.05], [-.75, .012, 5.05], [-.75, .012, 3.55], [-2.75, .012, 3.55], T.selimut, {}); q.box(-2.2, .0, 6.12, .7, .02, .4, T.bantal);
    }
    { /* kamar */
      const q = b.kamar; q.box(-2.5, 0, -.8, 1.92, .26, 1.3, T.gelap); q.box(-2.5, .26, -.8, 1.88, .2, 1.26, T.sprei); q.box(-3.44, 0, -.8, .06, .95, 1.36, T.gelapT); q.box(-3.12, .46, -.8, .42, .1, .72, T.bantalP); q.at(-1.95, .46, -.72, .08); q.box(0, 0, 0, .8, .055, 1.2, T.selimut); q.at(0, 0, 0); solid(-2.5, -.8, 1.92, 1.34, .5);
      kotak(q, -2.3, 2.2, 1.25, 1.92, .52, { s: T.gelapT, k: T.lemari }); kotak(q, -1.25, -1.24, .42, .48, .42, { s: T.kayu, f: T.bufet }); q.box(-1.25, .48, -1.28, .13, .11, .07, T.merah); q.box(-1.25, .5, -1.243, .1, .07, .005, T.putih);
      gbr(q, -.7, 1.55, -1.43, .5, .62, T.foto[2], 0); tirai(q, -3.42, 1.2, PI / 2, 1.2, T.tiraiD); q.quad([-1.4, .012, 1.35], [-.1, .012, 1.35], [-.1, .012, .1], [-1.4, .012, .1], T.bantal, {}); for (const x of [-.55, -.35]) q.box(x, 0, 2.3, .1, .05, .26, T.hitam); q.at(-.06, 0, -.9, -PI / 2); q.quad([-.3, 1.05, 0], [.3, 1.05, 0], [.3, 1.85, 0], [-.3, 1.85, 0], T.kaos, { ds: true }); q.box(0, 1.85, .02, .7, .04, .04, T.gelap); q.at(0, 0, 0);
    }
    { /* lorong */
      const q = b.lorong; kabel(q, [.28, 2.36, 2.43], [.28, 2.36, -5.42]); kabel(q, [.28, 2.36, -5.42], [.42, 2.36, -5.42]); kabel(q, [.42, 2.36, -5.42], [.42, .03, -5.42]); kabel(q, [.42, .025, -5.42], [.72, .02, -5.46]); gbr(q, .27, 1.55, -1.1, .46, .46, T.foto[1], PI / 2); kotak(q, 1.62, 2.12, .3, .34, .6, T.rotan);
      for (const x of [.42, 1.58]) q.box(x, 0, -5.44, .09, 2.2, .05, T.kusen); q.box(1, 2.1, -5.44, 1.25, .1, .05, T.kusen);
    }
    { /* kamar mandi */
      const q = b.mandi; q.box(3.03, 0, 1.98, .9, .78, .92, T.wMandi, { rep: .7 }); q.quad([2.66, .785, 2.36], [3.4, .785, 2.36], [3.4, .785, 1.6], [2.66, .785, 1.6], T.air); solid(3.03, 1.98, .9, .92, .8); q.box(3.3, .72, .95, .36, .12, .46, T.putih); q.box(3.36, 0, .95, .1, .72, .1, T.besi); solid(3.32, .95, .36, .46, .8);
      q.box(2.5, 0, .3, .42, .14, .56, T.putih); q.quad([2.4, .145, .5], [2.6, .145, .5], [2.6, .145, .12], [2.4, .145, .12], T.hitam); solid(2.5, .3, .42, .56, .2); q.lathe(2.05, 2.2, [[.11, 0], [.14, .24]], 8, T.wMandi, { ds: true }); q.box(3.44, 1.12, .95, .03, .78, .62, T.gelap);
    }
    { /* gudang */
      const q = b.gudang; const r = q; for (const y of [.35, 1, 1.65]) r.box(3.26, y, -1.6, .4, .04, 2.3, T.kayu); for (const z of [-2.72, -1.6, -.48]) for (const x of [3.09, 3.43]) r.box(x, 0, z, .05, 1.95, .05, T.gelap); solid(3.26, -1.6, .42, 2.35, 1.7); r.box(3.3, .39, -2.2, .26, .3, .5, T.triplek); r.box(3.3, .39, -1.4, .26, .22, .4, T.karat); r.box(3.3, 1.69, -1.9, .28, .26, .6, T.triplek); r.box(3.28, 1.69, -.9, .24, .2, .34, T.wDapur); r.lathe(3.26, -.62, [[.1, .39], [.12, .62]], 8, T.besi, { ds: true });
      r.at(2.1, 0, -.2, -.1); r.limb(0, .02, 0, .1, 1.5, .1, .018, .015, 5, T.kayu); r.lathe(0, 0, [[.14, 0], [.05, .28]], 7, T.rotan, { ds: true }); r.at(0, 0, 0); for (const x of [2.2, 2.6]) r.box(x, 1.6, -.03, .02, .02, .06, T.besi);
    }
    { /* dapur */
      const q = b.dapur; kotak(q, -2.28, -5.2, 2.35, .84, .58, { s: T.wDapur, f: T.bufet, t: T.kayu }); q.box(-2.95, .82, -5.18, .52, .03, .4, T.besi); q.box(-2.95, .85, -5.4, .03, .25, .03, T.besi); q.box(-2.95, 1.08, -5.33, .03, .03, .16, T.besi); q.box(-1.5, .84, -5.18, .62, .1, .4, { f: T.kompor, s: T.enamel, t: T.enamel }); for (const k of [-.15, .15]) q.quad([-1.5 + k - .13, .945, -5.05], [-1.5 + k + .13, .945, -5.05], [-1.5 + k + .13, .945, -5.31], [-1.5 + k - .13, .945, -5.31], T.tungku);
      q.box(-2.2, .84, -5.2, .12, .2, .16, T.gelap); q.box(-2.55, .84, -5.1, .3, .02, .2, T.kayu); kotak(q, -.35, -5.16, .64, 1.5, .62, { s: T.enamel, f: T.kulkas }); meja(q, -2.3, -2.35, 1.2, .72, .75); q.lathe(GAS.x, GAS.z, [[.13, 0], [.15, .08], [.15, .34], [.07, .44], [.05, .5]], 10, T.hijauG || (T.hijauG = Art.X(16, 16, (g) => { g.fillStyle = '#5f8a52'; g.fillRect(0, 0, 16, 16); })), { ds: true }); q.limb(GAS.x, .48, GAS.z, -1.2, .8, -5, .012, .012, 4, T.hitam);
      q.box(-3.42, 1.35, -4.7, .12, .04, 1.1, T.kayu); for (let i = 0; i < 4; i++) q.lathe(-3.38, -5.05 + i * .24, [[.04, 1.39], [.055, 1.5]], 7, i % 2 ? T.putih : T.wMandi, { ds: true }); gbr(q, -1.1, 1.65, -1.57, .5, .56, T.kalender, PI); for (let i = 0; i < 3; i++) { q.box(-2.6 + i * .3, 1.62, -5.42, .02, .22, .03, T.besi); q.lathe(-2.6 + i * .3, -5.38, [[.06, 1.44], [.075, 1.56]], 8, T.besi, { ds: true, sz: .5 }); } q.box(-2.3, 1.84, -5.43, .95, .03, .03, T.kayu);
    }
    { /* kamar belakang: hampir kosong; ujung kabel telepon ada di sini */
      const q = b.belakang; q.at(2.6, 0, -7.9, -.5); q.box(0, .42, 0, .44, .04, .42, T.gelap); q.box(0, .46, -.19, .44, .5, .04, T.gelap); for (const i of [-1, 1]) for (const j of [-1, 1]) q.box(i * .18, 0, j * .17, .04, .42, .04, T.gelap); q.at(0, 0, 0); q.box(.55, 0, -7.6, .24, .09, .2, T.telepon); q.box(.55, .09, -7.62, .27, .045, .06, T.telepon); kabel(q, [.72, .02, -5.56], [.6, .02, -7.5]); q.quad([-.6, .015, -6.6], [.8, .015, -6.6], [.8, .015, -7.9], [-.6, .015, -7.9], T.karung, {});
    }
    { /* teras dan gang */
      const q = b.teras; q.box(-3.44, 0, 7.85, .12, .8, 2.7, T.wLuar); solid(-3.44, 7.85, .12, 2.7, .8); q.box(3.44, 0, 7.85, .12, .8, 2.7, T.wLuar); solid(3.44, 7.85, .12, 2.7, .8); q.box(1.2, 0, 9.14, 4.6, .8, .12, T.wLuar); solid(1.2, 9.14, 4.6, .12, .8); q.box(-3.1, 0, 9.14, .7, .8, .12, T.wLuar); for (let i = 0; i < 9; i++) q.box(-2.7 + i * .2, .05, 9.14, .03, .95, .03, T.besi); q.box(-1.9, .9, 9.14, 1.8, .04, .04, T.besi); solid(-2, 9.14, 1.9, .12, 1);
      for (const x of [-3.4, 3.4]) q.box(x, .8, 9.1, .12, 1.9, .12, T.putih); kotak(q, .9, 6.9, 1.5, .42, .42, T.kayu); q.box(.9, .42, 6.74, 1.5, .4, .06, T.kayu); for (const [x, z] of [[-3.1, 8.7], [2.9, 8.75], [2.3, 8.8]]) { q.lathe(x, z, [[.14, 0], [.17, .12], [.19, .3]], 8, T.pot, { ds: true }); for (const a of [.3, 1.8]) { q.at(x, .26, z, a); q.quad([-.38, 0, 0], [.38, 0, 0], [.38, .8, 0], [-.38, .8, 0], T.pohon, { ds: true }); } q.at(0, 0, 0); }
      kabel(q, [-.4, 2.6, 6.6], [-.38, 1.35, 6.64]); kabel(q, [-.38, 1.35, 6.64], [-.3, 1.22, 6.72]); /* ujung kabel telepon yang putus */ q.box(-1.45, 1.35, 6.56, .16, .24, .04, T.kertas);
      s.luar = mk(o => { o.quad([-16, -.1, 15], [16, -.1, 15], [16, -.1, 9.2], [-16, -.1, 9.2], T.jalan, { nu: 8, nv: 2, u1: 14, v1: 3 }); o.quad([3.5, -.05, 9.2], [16, -.05, 9.2], [16, -.05, 5], [3.5, -.05, 5], T.fTeras, { nu: 4, nv: 2, u1: 6, v1: 2 }); o.quad([5.6, -.1, 10], [5.6, -.1, 4], [5.6, 2.9, 4], [5.6, 2.9, 10], T.rumahTini, { nu: 4, nv: 2, ds: true }); for (const [x, u] of [[-9, 0], [-1, .5], [7, .2]]) o.quad([x + 7, -.1, 15], [x, -.1, 15], [x, 2.7, 15], [x + 7, 2.7, 15], T.wLuar, { nu: 4, nv: 2, u0: u, u1: u + 3 }); o.box(-6.5, -.1, 10.4, .16, 6, .16, T.besi); });
    }
    Geo.finish(s); s.solids.push([-9, -9, -8, -8, 1]); /* tempat kursi yang bisa berpindah */ s.iKursi = s.solids.length - 1;
    Geo.grid(s, -4, -9, 4, 9.6, .2); s.nav = null; benda(); manusia();
    s.lampu = [['rd', .2, 2.55, 4.6], ['kamar', -1.6, 2.55, .6], ['lorong', 1, 2.55, -1.6], ['dapur', -1.6, 2.55, -3.5], ['mandi', 2.6, 2.55, 1.2], ['gudang', 2.5, 2.5, -1.6], ['teras', -.8, 2.55, 7.6]]; return s;
  }

  /* ---------- benda ---------- */
  function benda() {
    const jl = (w, e) => mk(q => q.quad([-.5, -.5, 0], [.5, -.5, 0], [.5, .5, 0], [-.5, .5, 0], T.jendela[w], { em: e })); D.jendela = {}; for (const [w, e] of [['sore', 150], ['malam', 60], ['pagi', 235]]) D.jendela[w] = W.jendela.map(([x, y, z, a, lw, h]) => mk(q => { q.at(x, y, z, a); q.quad([-lw / 2, -h / 2, .012], [lw / 2, -h / 2, .012], [lw / 2, h / 2, .012], [-lw / 2, h / 2, .012], T.jendela[w], { em: e }); }));
    const daun = (t, w, k) => mk(q => { q.box(w / 2, .02, 0, w - .02, 2.06, .045, { f: t, k: t, s: T.gelapT }, k ? {} : {}); });
    for (const d of W.doors) if (d.leaf && d.tex) d.m = daun(d.tex, d.w); D.pintuX = T.pintuX.map(t => daun(t, .95));
    D.lampu = mk(q => { q.box(0, .06, 0, .015, .2, .015, T.hitam); q.lathe(0, 0, [[.19, .02], [.05, .12]], 9, T.besi, { ds: true }); q.ball(0, 0, 0, .06, .075, .06, 7, 5, T.lampu, { em: 252 }); }); D.lampuM = mk(q => { q.box(0, .06, 0, .015, .2, .015, T.hitam); q.lathe(0, 0, [[.19, .02], [.05, .12]], 9, T.besi, { ds: true }); q.ball(0, 0, 0, .055, .07, .055, 7, 5, T.lampuM); });
    D.kunci = mk(q => { q.lathe(0, 0, [[.028, -.006], [.034, 0], [.028, .006]], 9, T.kuning, { ds: true }); for (const [a, l] of [[-.22, .13], [.12, .15], [.42, .11]]) { q.at(0, 0, 0, a); q.box(0, -.004, l / 2 + .03, .014, .008, l, T.kuning); q.box(.012, -.004, l + .01, .022, .008, .024, T.kuning); q.box(0, -.005, .035, .036, .01, .03, T.kuning); } }); D.pisau = mk(q => { q.box(0, 0, .09, .022, .024, .13, T.gelap); q.quad([-.002, -.012, .02], [-.002, -.012, -.2], [-.002, .03, -.13], [-.002, .034, .02], T.bilah, { ds: true }); });
    D.kunciG = mk(q => { q.lathe(0, 0, [[.03, -.006], [.036, 0], [.03, .006]], 9, T.kuning, { ds: true }); q.box(-.012, -.15, 0, .014, .14, .008, T.kuning); q.box(.016, -.17, .004, .014, .16, .008, T.kuning); q.box(.027, -.165, .004, .022, .024, .008, T.kuning); }); D.pisauG = mk(q => { q.box(0, 0, 0, .03, .13, .022, T.gelap); q.box(0, -.03, 0, .028, .03, .006, T.bilah); });
    D.kursi = mk(q => { q.box(0, .43, 0, .42, .04, .42, T.kayu); q.box(0, .74, -.19, .42, .2, .035, T.kayu); for (const i of [-1, 1]) { q.box(i * .18, .47, -.19, .04, .42, .035, T.gelap); for (const j of [-1, 1]) q.box(i * .18, 0, j * .18, .042, .43, .042, T.gelap); } });
    D.kamera = mk(q => { for (const a of [.5, 2.6, 4.7]) q.limb(Math.sin(a) * .3, 0, Math.cos(a) * .3, 0, 1.12, 0, .012, .014, 4, T.besi); q.box(0, 1.12, 0, .1, .13, .24, T.kamera); q.limb(0, 1.19, .12, 0, 1.19, .2, .045, .05, 8, T.kamera); q.quad([-.045, 1.145, .202], [.045, 1.145, .202], [.045, 1.235, .202], [-.045, 1.235, .202], T.lensa, { em: 22 }); q.box(.06, 1.2, .1, .012, .012, .012, T.merah, { em: 250 }); q.box(-.07, 1.13, -.05, .02, .1, .12, T.hitam); });
    D.kameraK = mk(q => { q.box(0, 0, 0, .1, .13, .24, T.kamera); q.limb(0, .07, .12, 0, .07, .2, .045, .05, 8, T.kamera); q.quad([-.045, .025, .202], [.045, .025, .202], [.045, .115, .202], [-.045, .115, .202], T.lensa); });
    D.karungT = mk(q => { q.box(-.11, 0, 0, .06, .24, .16, T.tepungKrg); q.box(0, 0, 0, .2, .26, .12, { f: T.tepungKrg, k: T.tepungKrg, s: T.putih }); }); D.lonceng = mk(q => { q.limb(-.09, .02, 0, .09, .02, 0, .006, .006, 4, T.merahK || (T.merahK = Art.X(8, 8, g => { g.fillStyle = '#9a2c22'; g.fillRect(0, 0, 8, 8); }))); for (let i = 0; i < 4; i++) q.lathe(-.075 + i * .05, 0, [[.024, -.075 - (i & 1) * .03], [.017, -.045 - (i & 1) * .03], [.004, -.03 - (i & 1) * .03]], 7, T.kuning, { ds: true }); });
    D.kaleng = mk(q => q.lathe(0, 0, [[.13, 0], [.13, .16]], 12, T.kaleng, { ds: true, ru: 2 })); D.tutup = mk(q => { q.lathe(0, 0, [[.134, -.02], [.134, .012]], 12, T.tutup, { ds: true }); q.quad([-.1, .013, .1], [.1, .013, .1], [.1, .013, -.1], [-.1, .013, -.1], T.tutup, { ds: true }); }); D.karung = mk(q => { q.lathe(0, 0, [[.2, 0], [.24, .12], [.22, .42], [.1, .56], [.13, .64]], 10, T.karung, { ds: true, wob: .05 }); }); D.karungB = mk(q => { q.at(0, .13, 0, .3); q.ball(0, 0, .1, .26, .14, .36, 9, 5, T.karung); for (let i = 0; i < 9; i++) q.box(Math.sin(i * 2.1) * .3, -.12, .4 + Math.cos(i * 1.7) * .16, .06, .05, .05, T.hitam); });
    D.tali = mk(q => { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, c = (i + 1) / 12 * PI * 2; for (const [r, z] of [[.15, 0], [.13, .025]]) q.limb(Math.cos(a) * r, Math.sin(a) * r * 1.3, z, Math.cos(c) * r, Math.sin(c) * r * 1.3, z, .013, .013, 4, T.tali); } }); D.taliRj = mk(q => { q.limb(0, .5, .66, .35, .47, .4, .014, .014, 4, T.tali); q.limb(.35, .47, .4, .3, .47, .1, .014, .014, 4, T.tali); q.lathe(0, .66, [[.045, .42], [.05, .5], [.045, .56]], 7, T.tali, { ds: true }); }); D.taliPt = mk(q => { q.limb(0, .01, 0, .4, .01, .2, .014, .014, 4, T.tali); q.limb(.4, .01, .2, .55, .01, -.1, .014, .014, 4, T.tali); });
    D.panci = mk(q => { q.lathe(0, 0, [[.13, 0], [.15, .03], [.15, .17]], 12, T.besi, { ds: true }); q.box(.19, .13, 0, .09, .02, .03, T.hitam); q.box(-.19, .13, 0, .09, .02, .03, T.hitam); }); D.tutupP = mk(q => { q.lathe(0, 0, [[.156, 0], [.09, .03], [.01, .045]], 12, T.besi, { ds: true }); q.ball(0, .06, 0, .022, .02, .022, 6, 4, T.hitam); }); D.gelas = mk(q => { q.lathe(0, 0, [[.035, 0], [.042, .11]], 9, T.es, { ds: true }); q.quad([-.03, .09, .03], [.03, .09, .03], [.03, .09, -.03], [-.03, .09, -.03], T.es); }); D.pintuK = mk(q => q.box(.3, .98, 0, .62, .5, .05, { s: T.enamel, k: T.enamel, f: T.enamel }));
    D.laci = mk(q => { q.box(0, 0, .0, .34, .13, .4, { s: T.kayu, l: T.bufet, t: T.hitam }); }); D.bantalJ = mk(q => { q.at(0, 0, 0, .7); q.box(0, 0, 0, .74, .1, .56, T.bantal); }); D.genang = mk(q => q.quad([-.4, 0, .4], [.4, 0, .4], [.4, 0, -.4], [-.4, 0, -.4], T.air)); D.kasurG = mk(q => { q.at(0, 0, 0, .13); q.box(0, 0, 0, 1.0, .06, 1.24, T.sprei); });
    D.kertas = mk(q => q.quad([-.1, 0, .14], [.1, 0, .14], [.1, 0, -.14], [-.1, 0, -.14], T.kertas, { em: 60, ds: true })); D.sandal = mk(q => { for (const k of [-1, 1]) { q.at(k * .07, 0, k * .02, k * .1); q.box(0, 0, 0, .085, .025, .24, T.sandal); q.limb(-.035, .025, .02, 0, .06, .04, .008, .008, 4, T.hitam); q.limb(.035, .025, .02, 0, .06, .04, .008, .008, 4, T.hitam); } });
    D.tepung = mk(q => q.quad([-.62, .008, .62], [.62, .008, .62], [.62, .008, -.62], [-.62, .008, -.62], T.tepung, {})); D.pesan = mk(q => q.quad([-.52, .012, .26], [.52, .012, .26], [.52, .012, -.26], [-.52, .012, -.26], T.pesan, {})); D.jam = T.jam.map(t => mk(q => q.quad([-.17, -.17, 0], [.17, -.17, 0], [.17, .17, 0], [-.17, .17, 0], t, {})));
    D.layar = mk(q => q.quad([-.2, -.18, 0], [.2, -.18, 0], [.2, .18, 0], [-.2, .18, 0], T.layarN = Art.X(32, 32, (g) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = 90 + Math.random() * 120 | 0; g.fillStyle = `rgb(${v * .7 | 0},${v * .85 | 0},${v})`; g.fillRect(x, y, 1, 1); } }), { em: 150 })); D.cermin = mk(q => q.quad([-.27, -.35, 0], [.27, -.35, 0], [.27, .35, 0], [-.27, .35, 0], T.cermin, { em: 58, u0: 1, u1: 0 }));
    D.darahQ = mk(q => q.quad([-.16, 0, .16], [.16, 0, .16], [.16, 0, -.16], [-.16, 0, -.16], T.darah, {})); D.kertasG = mk(q => q.quad([-.1, -.14, 0], [.1, -.14, 0], [.1, .14, 0], [-.1, .14, 0], T.kertas, { em: 60, ds: true }));
    /* rembesan di sekitar pintu belakang, tiga tahap */
    D.rembes = [1, 2, 3].map(n => mk(q => { const s = .5 + n * .42; for (const x of [.38, 1.62]) q.quad([x - s * .5, 0, -5.415], [x + s * .5, 0, -5.415], [x + s * .5, s * 1.35, -5.415], [x - s * .5, s * 1.35, -5.415], T.rembes); q.quad([.35, .009, -5.45], [1.65, .009, -5.45], [1.65, .009, -5.45 + s * .9], [.35, .009, -5.45 + s * .9].map(v => v), T.rembes, { ds: true, v0: 1, v1: 0 }); if (n > 1) { q.quad([.282, 0, -5.45 + s * 1.2], [.282, 0, -5.45], [.282, s * 1.1, -5.45], [.282, s * 1.1, -5.45 + s * 1.2], T.rembes, { ds: true }); q.quad([1.718, 0, -5.45], [1.718, 0, -5.45 + s * 1.2], [1.718, s * 1.1, -5.45 + s * 1.2], [1.718, s * 1.1, -5.45], T.rembes, { ds: true }); } if (n > 2) q.quad([.25, 2.69, -5.4], [1.75, 2.69, -5.4], [1.75, 2.69, -3.6], [.25, 2.69, -3.6], T.rembes, { ds: true }); }));
    /* yang di belakang pintu */
    const jari = (q, n, l) => { for (let i = 0; i < n; i++) { const y = i * .055, m = l * (1 - Math.abs(i - 1.4) * .12); q.limb(0, y, 0, .05, y + .02, m * .45, .017, .014, 5, T.tamu); q.limb(.05, y + .02, m * .45, .035, y - .02, m, .014, .009, 5, T.tamu); q.limb(.035, y - .02, m, .03, y - .035, m + .04, .009, .003, 4, T.kuku); } }; D.jari = mk(q => jari(q, 4, .3)); D.jariB = mk(q => { q.at(0, 0, 0); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .07; q.limb(x, .015, -.05, x * 1.2, .05, .12, .017, .013, 5, T.tamu); q.limb(x * 1.2, .05, .12, x * 1.3, .012, .26 - Math.abs(i - 1.5) * .02, .013, .007, 5, T.tamu); q.limb(x * 1.3, .012, .25, x * 1.32, .008, .3, .007, .002, 4, T.kuku); } });
    D.mataT = mk(q => q.quad([-.17, -.085, 0], [.17, -.085, 0], [.17, .085, 0], [-.17, .085, 0], T.mataT, { em: 74 })); D.gelapQ = mk(q => q.quad([-.7, 0, 0], [.7, 0, 0], [.7, 2.2, 0], [-.7, 2.2, 0], T.hitam, { em: 2 })); D.jejak = null; D.bayang = mk(q => q.quad([-.5, 0, .5], [.5, 0, .5], [.5, 0, -.5], [-.5, 0, -.5], T.bayang, {}));
  }

  /* ---------- tubuh bertulang ---------- */
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  function kali(A, B) { const o = new Array(12); for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]; o[9 + r] = A[r * 3] * B[9] + A[r * 3 + 1] * B[10] + A[r * 3 + 2] * B[11] + A[9 + r]; } return o; }
  /* sendi: geser lalu putar yaw, pitch (positif = ke depan/angkat), roll */
  function sendi(P, x, y, z, rx = 0, ry = 0, rz = 0) { const a = -rx, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(ry), sb = Math.sin(ry), cc = Math.cos(rz), sc = Math.sin(rz); return kali(P, [cb * cc + sb * sa * sc, -cb * sc + sb * sa * cc, sb * ca, ca * sc, ca * cc, -sa, -sb * cc + cb * sa * sc, sb * sc + cb * sa * cc, cb * ca, x, y, z]); }
  function manusia() {
    /* wajah berpahat: rongga mata, tulang pipi, hidung, dagu; uv tetap memakai tata letak tekstur wajah */
    const TH = [-2, -1.5, -1.1, -.82, -.61, -.4, -.22, -.1, 0, .1, .22, .4, .61, .82, 1.1, 1.5, 2], VV = [1, .95, .87, .80, .74, .70, .66, .63, .585, .555, .50, .44, .40, .355, .28, .16, .02], ex = (x, s) => Math.exp(-(x * x) / (s * s));
    const pahat = (q, f) => q.kisi(TH.length - 1, VV.length - 1, (i, j) => { const th = TH[i], v = VV[j], t = Math.abs(th), s = Math.pow(Math.max(0, Math.sin(v * PI)), .8), turun = clamp((v - .6) / .34, 0, 1);
      const hd = v < .56 ? Math.pow(clamp((v - .38) / .175, 0, 1), 1.2) : clamp(1 - (v - .555) / .03, 0, 1);
      const r = 1 + .23 * ex(th, .15) * hd - .11 * ex(t - .57, .24) * ex(v - .425, .05) + .045 * ex(t - .6, .15) * ex(v - .42, .028) + .04 * ex(v - .352, .035) * ex(t, 1.0) + .05 * ex(t - .85, .3) * ex(v - .53, .06) - .08 * ex(t - .85, .3) * ex(v - .68, .08) + .04 * ex(th, .26) * ex(v - .65, .03) - .03 * ex(th, .25) * ex(v - .705, .018) + .10 * ex(th, .3) * ex(v - .79, .06);
      return [Math.sin(th) * s * .1 * r * (1 - .24 * turun), .11 + Math.cos(v * PI) * .138, .012 + Math.cos(th) * s * .113 * r * (1 - .06 * turun), th / PI / 2 + .5, v]; }, f, {});
    const poni = (q, n, y1, lb) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2.5, y = y1 + (i * 7 % 3) * .012; q.at(0, 0, 0, a); q.quad([-lb, y, .122], [lb, y, .122], [lb * .8, .235, .075], [-lb * .8, .235, .075], T.rambutP, { ds: true, v0: .3 }); } q.at(0, 0, 0); };
    const kepala = (f, rb, o = {}) => mk(q => { pahat(q, f); q.ball(0, .10, -.012, .094, .13, .098, 10, 7, o.botak ? f : rb); if (o.botak !== true) { q.ball(0, .148, -.026, .107, .118, .104, 12, 8, rb); q.ball(0, .212, .012, .084, .042, .078, 10, 5, rb); if (o.poni) poni(q, 9, .165, .034); } if (o.lain) o.lain(q); });
    const lengan = (t, sk, r = 1, l = 1) => [mk(q => { q.ball(0, .004, 0, .06 * r, .052, .06 * r, 8, 5, t); q.limb(0, .02, 0, 0, -.17 * l, 0, .058 * r, .054 * r, 7, t); q.limb(0, -.16 * l, 0, 0, -.28 * l, 0, .042 * r, .036 * r, 7, sk); }), mk(q => { q.limb(0, .01, 0, 0, -.24 * l, 0, .036 * r, .024 * r, 7, sk); q.ball(0, -.27 * l, .006, .032, .045, .018, 7, 5, sk); for (let i = 0; i < 4; i++) q.limb((i - 1.5) * .016, -.3 * l, .006, (i - 1.5) * .021, -.375 * l + Math.abs(i - 1.3) * .012, .014, .0085, .005, 4, sk); q.limb(.026, -.26 * l, .012, .042, -.31 * l, .03, .009, .005, 4, sk); })];
    const kaki = (t, sk) => [mk(q => q.limb(0, .04, 0, 0, -.42, 0, .082, .058, 8, t)), mk(q => { q.limb(0, .02, 0, 0, -.2, 0, .056, .05, 7, t); q.limb(0, -.18, 0, 0, -.41, 0, .042, .03, 7, sk); q.ball(0, -.425, .055, .036, .028, .105, 7, 5, sk); })];
    const badan = (t, bw, r = 1) => mk(q => { q.lathe(0, 0, [[.13, -.12], [.158, -.05], [.15, .04]], 10, bw, { sz: .7, ds: true }); const B = [[.158 * r, .1 * r, -.03], [.143 * r, .088 * r, .12], [.165 * r, .106 * r, .30], [.188 * r, .1 * r, .42], [.196 * r, .084 * r, .475], [.15 * r, .07 * r, .528], [.075, .062, .556], [.05, .05, .566]]; q.kisi(14, B.length - 1, (i, j) => { const [a, b, y] = B[j], h = (i / 14 - .5) * PI * 2, lipat = 1 + .02 * Math.sin(h * 7 + j * 1.3); return [Math.sin(h) * a * lipat, y, Math.cos(h) * b * lipat, i / 14 * 2, 1 - (y + .03) / .6]; }, t, { ds: true }); q.limb(0, .53, 0, 0, .64, .008, .046, .043, 7, r < 1 ? T.kulitR : r > 1.1 ? T.kulitT : T.kulit); });
    const panjang = (n, l) => q => {
      /* tirai rambut: satu kisi rapat, belah tengah, lalu beberapa helai lepas di depan wajah */
      const R = [[.262, .01, .02], [.243, .062, .05], [.19, .108, .15], [.10, .121, .235], [-.06, .127, .262], [-.24, .124, .255], [-l + .03, .108, .27]];
      q.kisi(20, R.length - 1, (i, j) => { const [y, r, b] = R[R.length - 1 - j], a = PI * (b + (2 - 2 * b) * i / 20), w = 1 + .045 * Math.sin(i * 2.4 + j) + (i & 1 ? .02 : 0); return [Math.sin(a) * r * w, y - (j === 0 ? (i * 5 % 4) * .035 : 0), Math.cos(a) * r * w * 1.04 - .004, i / 20 * 4, 1 - j / (R.length - 1)]; }, T.rambutP, { ds: true });
      const helai = (a, lb, y1, r) => { q.at(0, 0, 0, a); q.quad([-lb, .10, r], [lb, .10, r], [lb, .225, .075], [-lb, .225, .075], T.rambut, { ds: true }); q.quad([-lb * .3, y1, r - .004], [lb * .5, y1, r - .004], [lb, .10, r], [-lb, .10, r], T.rambutP, { ds: true, u1: .4, v0: .4 }); q.at(0, 0, 0); }; helai(.60, .011, -.16, .124); helai(.47, .006, -.05, .128); helai(-.66, .008, -.2, .122);
    };
    const [uR, fR] = lengan(T.kaos, T.kulit), [tR, sR] = kaki(T.celana, T.kulit); D.raga = { badan: badan(T.kaos, T.celana), kepala: T.mR.map(f => kepala(f, T.rambut, { poni: 1 })), u: uR, f: fR, t: tR, s: sR };
    const [uM, fM] = lengan(T.kebaya, T.kulitR, .8, 1.12); D.ratmi = { badan: badan(T.kebaya, T.jarik, .9), kepala: T.mRt.map(f => kepala(f, T.rambut, { lain: panjang(11, .62) })), u: uM, f: fM, rok: mk(q => q.lathe(0, 0, [[.17, -.84], [.165, -.5], [.17, -.2], [.16, .02]], 12, T.jarik, { sz: .78, ds: true, wob: .04, ru: 2 })) };
    const [uT, fT] = lengan(T.daster, T.kulitT, 1.15, .95); D.tini = { badan: badan(T.daster, T.daster, 1.25), kepala: [T.mT2, T.mT].map(f => kepala(f, T.kerudung, { lain: q => { q.lathe(0, -.02, [[.2, -.16], [.13, -.02], [.1, .04]], 10, T.kerudung, { ds: true }); } })), u: uT, f: fT, rok: mk(q => q.lathe(0, 0, [[.26, -.78], [.22, -.3], [.19, .05]], 11, T.daster, { sz: .8, ds: true })) };
    D.tangan = [-1, 1].map(k => mk(q => { q.limb(0, -.02, .3, 0, 0, 0, .034, .025, 8, T.kulit); q.ball(0, .004, -.045, .036, .019, .05, 8, 5, T.kulit); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .02; q.limb(x, .008, -.085, x * 1.1, -.004, -.135 + Math.abs(i - 1.4) * .008, .01, .0085, 5, T.kulit); q.limb(x * 1.1, -.004, -.135 + Math.abs(i - 1.4) * .008, x * 1.05, -.03, -.15, .0085, .006, 5, T.kulit); } q.limb(-k * .034, .005, -.03, -k * .055, -.004, -.075, .012, .008, 5, T.kulit); })); D.tanganR = mk(q => { q.limb(0, -.02, .4, 0, 0, 0, .03, .022, 7, T.kulitR); q.ball(0, .004, -.04, .034, .017, .05, 8, 5, T.kulitR); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .018; q.limb(x, .006, -.08, x * 1.1, -.01, -.15, .009, .007, 5, T.kulitR); q.limb(x * 1.1, -.01, -.15, x, -.05, -.16, .007, .004, 5, T.kulitR); } });
  }
  /* sikap: rx positif = ke depan. ph: fasa langkah; ayun: lebar langkah */
  const SIKAP = {
    jalan: { kepala: [.42, 0, 0], ayun: .34, u: [.05, .05], uz: [.1, .1], f: [.22, .22], badan: .05 }, diam: { kepala: [.38, 0, .06], ayun: 0, u: [.02, .02], uz: [.08, .08], f: [.12, .12], badan: .03 }, kamera: { kepala: [-.02, 0, .03], ayun: 0, u: [0, 0], uz: [.08, .08], f: [.1, .1], badan: 0 },
    geledah: { kepala: [.5, 0, 0], ayun: 0, u: [.95, .8], uz: [.12, .05], f: [.5, .75], badan: .3 }, tahan: { kepala: [.32, .3, 0], ayun: 0, u: [1.35, 1.4], uz: [.12, .1], f: [.25, .2], badan: .3, th: [.35, -.35], sh: [.2, .3], turun: .06 }, sandar: { kepala: [.45, 0, .08], ayun: 0, u: [-.3, -.3], uz: [.35, .35], f: [.35, .35], badan: -.16, th: [.5, .42], sh: [.35, .3], turun: .1 },
    duduk: { kepala: [.7, 0, .14], ayun: 0, u: [.55, .5], uz: [.1, .1], f: [.5, .5], badan: .22, th: [1.5, 1.42], sh: [1.35, 1.3], turun: .74 }, gandeng: { kepala: [.4, 0, .05], ayun: .34, u: [.42, .05], uz: [.3, .08], f: [.3, .2], badan: .05 }, gandengK: { kepala: [.34, .1, 0], ayun: .2, u: [.05, .42], uz: [.08, .32], f: [.2, .25], badan: .06 },
    bungkuk: { kepala: [.05, 0, .12], ayun: 0, u: [.3, .5], uz: [.1, .1], f: [.4, .6], badan: .5 }, tidur: { kepala: [.05, .3, 0], ayun: 0, u: [-.06, -.04], uz: [.12, .16], f: [.02, .06], badan: 0, th: [.04, .12], sh: [.05, .2] }, dekat: { kepala: [.02, 0, .1], ayun: 0, u: [.1, .1], uz: [.08, .08], f: [.2, .2], badan: .12 }, lambai: { kepala: [0, 0, 0], ayun: 0, u: [.1, 2.2], uz: [.1, .35], f: [.3, .7], badan: 0 }, terima: { kepala: [.1, 0, 0], ayun: 0, u: [.7, .75], uz: [.05, .05], f: [.8, .8], badan: .05 }
  };
  const ANT = { E: null };
  function orang(jenis, o) {
    const m = D[jenis], s = typeof o.sikap === 'string' ? SIKAP[o.sikap] : o.sikap, ph = o.ph || 0, ay = (s.ayun || 0) * (o.ayun ?? 1), g = o.goyang ?? Math.sin((o.t || 0) * 1.1) * .02, lamp = o.lamp, al = o.alpha, tinggi = m.rok && jenis === 'ratmi' ? .9 : .87;
    const gambar = (msh, M) => Engine.draw(msh, al === undefined ? { m: M, lamp } : { m: M, lamp, alpha: al });
    let root = sendi(I, o.x, o.y || 0, o.z, 0, o.yawM); if (o.rebah) root = kali(kali(root, sendi(I, 0, 0, 0, PI / 2 * o.rebah, 0, 0)), sendi(I, 0, -.86, 0, 0, 0, 0));
    const pinggul = sendi(root, 0, tinggi - (s.turun || 0) - Math.abs(Math.sin(ph)) * ay * .05, 0, 0, Math.sin(ph) * ay * .12, 0), bd = sendi(pinggul, 0, 0, 0, -s.badan - g * .5, 0, g); gambar(m.badan, bd);
    const kp = o.kepala || [0, 0, 0]; gambar(m.kepala[o.muka || 0], sendi(bd, 0, .6, .01, s.badan * .6 - s.kepala[0] - kp[0], s.kepala[1] + kp[1], s.kepala[2] + kp[2] + g));
    for (const i of [0, 1]) { const k = i ? 1 : -1, a = Math.sin(ph + (i ? PI : 0)) * ay * .7, ua = sendi(bd, k * .175, .47, 0, s.u[i] + s.badan + a, 0, k * s.uz[i]); gambar(m.u, ua); const fa = sendi(ua, 0, -.28 * (jenis === 'ratmi' ? 1.12 : 1), 0, s.f[i] + Math.max(0, a) * .4, 0, 0); gambar(m.f, fa); if (o.bawa && o.bawa[i]) bawa(o.bawa[i], fa, lamp, al); }
    if (m.rok) gambar(m.rok, sendi(pinggul, 0, 0, 0, Math.sin(ph) * ay * .1, 0, 0)); else for (const i of [0, 1]) { const k = i ? 1 : -1, w = Math.sin(ph + (i ? 0 : PI)), th = sendi(pinggul, k * .082, -.03, 0, (s.th ? s.th[i] : 0) + w * ay, 0, k * .03); gambar(m.t, th); gambar(m.s, sendi(th, 0, -.42, 0, -((s.sh ? s.sh[i] : 0) + Math.max(0, -Math.cos(ph + (i ? 0 : PI))) * ay * 1.5), 0, 0)); }
  }
  function bawa(k, fa, lamp, alpha) { const p = { kunci: ['kunci', [0, -.34, .03, 1.2, 0, 0]], pisau: ['pisau', [0, -.31, .06, .2, PI, 0]], kamera: ['kameraK', [0, -.34, .06, 0, 0, 0]] }[k]; if (!p) return; const o = { m: sendi(fa, ...p[1]), lamp }; if (alpha !== undefined) o.alpha = alpha; Engine.draw(D[p[0]], o); }

  /* ---------- cahaya ---------- */
  function siapkan(w, lorong = false, tini = false, ir = false) {
    const k = w + lorong + tini + ir; if (k === waktu) return pintuCahaya(); waktu = k; W.kmr = !W.P.kamar || W.P.kamar.open; W.waktu = w; const L = W.lamps = [];
    const add = (x, y, z, i, r) => L.push({ x, y, z, i, r, on: true });
    W.nyala = {}; if (w === 'sore') for (const [n, x, y, z] of W.lampu) { W.nyala[n] = true; add(x, y - .15, z, n === 'gudang' ? .75 : n === 'lorong' ? .85 : n === 'teras' ? 1 : 1.25, n === 'rd' ? 7 : 5.6); }
    if (w === 'malam') { if (lorong) { W.nyala.lorong = true; add(1, 2.4, -1.6, .8, 6); } if (ir) { add(1, 2.3, 1.7, .5, 4.6); add(1, 2.1, -4, .3, 2.8); } else { add(1.45, .7, -3.2, .62, 3.4); add(1.4, .7, 1.35, .5, 3.2); } add(-2.7, 1.6, 1.1, .95, 4); add(1.5, 1.5, 5.8, .85, 4.6); add(-2.7, 1.6, -3.5, .55, 3.2); add(0, 3, 9.5, .7, 7); if (tini) { add(4.6, 2, 7.6, 1.2, 7); add(1.5, 1.6, 5.6, 1, 5); W.nyala.teras = true; } }
    if (w === 'pagi') { add(1.5, 1.6, 5.7, 1.7, 7.5); add(-2.6, 1.6, 1.2, 1.6, 5.4); add(-2.6, 1.7, -3.5, 1.5, 5.4); add(0, 4, 10, 2, 12); add(1, 2, 2.9, .7, 5); add(.5, 1.7, -3.4, .6, 4); add(2.9, 2.3, 1.4, .55, 3); add(-1.9, 1.4, 6.2, .8, 4); }
    const t0 = performance.now(); for (const r of W.rooms) masakRuang(r, w, L, ir); W.tMasak = performance.now() - t0;
    Engine.bake(W.rooms.map(r => r.m).concat(W.luar), L, Geo.wallBlocked); lampMemo.clear(); if (D.jejak) Engine.bake(D.jejak, L, Geo.wallBlocked);
  }
  /* pintu kamar menahan berkas cahaya: lorong dimasak ulang sendirian */
  function pintuCahaya() { const o = !W.P.kamar || W.P.kamar.open; if (!waktu || o === W.kmr || waktu.endsWith('true')) return; W.kmr = o; const r = W.rooms.find(q => q.k === 'lorong'); masakRuang(r, W.waktu, W.lamps, false); }
  /* cahaya satu titik: lampu + bayangan perabot + sudut gelap (AO) */
  const NADAK = { sore: { amb: [.17, .14, .14], lamp: [1.75, 1.32, .86] }, malam: { amb: [.105, .122, .165], lamp: [1.12, 1.32, 1.82] }, pagi: { amb: [.24, .25, .26], lamp: [1.35, 1.3, 1.2] } };
  const SURYA = { sore: { d: { rd: [-.42, -.26, -.82], kamar: [.96, -.25, .045], dapur: [.96, -.24, .05] }, rgb: [285, 104, 34], p: 170 }, malam: { d: { rd: [-.42, -.55, -.7], kamar: [.96, -.30, .045], dapur: [.96, -.27, .05] }, rgb: [84, 116, 178], p: 95 }, pagi: { d: { rd: [-.3, -.62, -.66], kamar: [.8, -.5, -.2], dapur: [.8, -.5, .2] }, rgb: [250, 230, 185], p: 185 } };
  const JENDELA = { rd: [2, 6.5, .75, 2.25, .9, 2.0], kamar: [0, -3.5, .6, 1.8, .9, 2.0], dapur: [0, -3.5, -4, -3, 1.1, 1.9] }, TEMBUS = { rd: ['rd'], kamar: ['kamar'], dapur: ['dapur'], lorong: ['dapur', 'kamar'] };
  function kenaKotak(K, x, y, z, dx, dy, dz) { /* ruas (0..1) memotong salah satu kotak? */
    const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9);
    for (let i = 0; i < K.length; i++) { const b = K[i]; let a = (b[0] - x) * ix, c = (b[3] - x) * ix, lo = a < c ? a : c, hi = a < c ? c : a; a = (b[1] - y) * iy; c = (b[4] - y) * iy; if (a > c) { const t = a; a = c; c = t; } if (a > lo) lo = a; if (c < hi) hi = c; if (lo > hi) continue; a = (b[2] - z) * iz; c = (b[5] - z) * iz; if (a > c) { const t = a; a = c; c = t; } if (a > lo) lo = a; if (c < hi) hi = c; if (lo <= hi && hi > .004 && lo < .97) return true; }
    return false;
  }
  function masakRuang(r, w, L, ir) {
    const n = NADAK[w], S = SURYA[w], JJ = ir ? [] : (TEMBUS[r.k] || []).filter(k => !(r.k === 'lorong' && k === 'kamar' && W.P.kamar && !W.P.kamar.open)).map(k => ({ J: JENDELA[k], d: S.d[k], K: W.rooms.find(q => q.k === k).kk.filter(b => b[4] - b[1] > .03) })), K = r.kk.filter(b => b[4] - b[1] > .03 || b[3] - b[0] > .3), KL = K.concat(...W.rooms.map(q => q.lintel)), dekat = L.filter(l => l.x > r.x0 - l.r && l.x < r.x1 + l.r && l.z > r.z0 - l.r && l.z < r.z1 + l.r), buka = r.k === 'teras';
    const terang = (x, y, z, N, o) => {
      let s = 0; for (const l of dekat) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > l.r * l.r) continue; const nd0 = dx * N[0] + dy * N[1] + dz * N[2], d = Math.sqrt(d2) || .01; if (Geo.wallBlocked(x, z, l.x, l.z)) continue; const e = 1 - d / l.r, nd = nd0 / d; let q = l.i * 100 * Math.max(.1, nd) * e * e / (1 + d2 * .18); if (q > .8 && kenaKotak(KL, x, y, z, dx, dy, dz)) q *= .16; s += q; }
      /* AO: jarak ke dinding, lantai, langit-langit, dan perabot terdekat */
      let ao = 1; const k = (d, a, b) => { if (d < b * 4) ao *= 1 - a * Math.exp(-d / b); }; if (!N[1]) { k(y, .5, .16); k(2.7 - y, .35, .2); } if (!buka) { if (!N[0]) { k(x - r.x0, .42, .22); k(r.x1 - x, .42, .22); } if (!N[2]) { k(z - r.z0, .42, .22); k(r.z1 - z, .42, .22); } }
      let mk = 9; for (const b of K) { const dx = Math.max(b[0] - x, 0, x - b[3]), dy = Math.max(b[1] - y, 0, y - b[4]), dz = Math.max(b[2] - z, 0, z - b[5]), d = dx * dx + dy * dy + dz * dz; if (d < mk) mk = d; } mk = Math.sqrt(mk); if (mk < .5) ao *= 1 - .62 * Math.exp(-mk / .11);
      const g = s * (.35 + .65 * ao); o[0] = g * n.lamp[0]; o[1] = g * n.lamp[1]; o[2] = g * n.lamp[2]; o[3] = ao; o[4] = 1;
      if (ir) { o[0] = 70 * ao * n.lamp[0]; o[1] = 70 * ao * n.lamp[1]; o[2] = 70 * ao * n.lamp[2]; return; }
      for (let i = 0; i < JJ.length; i++) { const { J, d, K: Kj } = JJ[i], p = J[0] === 0 ? (x - J[1]) / d[0] : (z - J[1]) / d[2], hx = x - d[0] * p, hz = z - d[2] * p; o[4 + i] = p > 0 && (Geo.wallBlocked(x, z, J[0] === 0 ? hx + .12 : hx, J[0] === 0 ? hz : hz - .12) || kenaKotak(r.k === 'lorong' ? K.concat(Kj, r.lintel) : K, x, y, z, -d[0] * p, -d[1] * p, -d[2] * p)) ? 0 : 1; }
    };
    for (const q of r.sf) {
      let m = null; const F = [];
      for (const { J, d } of JJ) { const nd = -(q.n[0] * d[0] + q.n[1] * d[1] + q.n[2] * d[2]); if (nd < .05) { F.push(() => 0); continue; }
        const f = (s, t) => { const x = q.o[0] + q.u[0] * s + q.v[0] * t, y = q.o[1] + q.u[1] * s + q.v[1] * t, z = q.o[2] + q.u[2] * s + q.v[2] * t, p = J[0] === 0 ? (x - J[1]) / d[0] : (z - J[1]) / d[2]; return [(J[0] === 0 ? z - d[2] * p : x - d[0] * p), y - d[1] * p, p]; };
        const a = f(0, 0), b = f(1, 0), c = f(0, 1), lebar = J[3] - J[2], tinggi = J[5] - J[4], I = Math.min(1, .35 + nd);
        F.push((s, t) => { const p = a[2] + (b[2] - a[2]) * s + (c[2] - a[2]) * t; if (p <= 0) return 0; const u = (a[0] + (b[0] - a[0]) * s + (c[0] - a[0]) * t - J[2]) / lebar, v = (a[1] + (b[1] - a[1]) * s + (c[1] - a[1]) * t - J[4]) / tinggi; if (u < .05 || u > .95 || v < .05 || v > .95) return 0; const uu = u * 64; if (Math.abs(uu - 32) < 2.4 || Math.abs(v - .5) < .035) return 0; if ((uu + 55) % 12 < 2.2) return 0; const e = Math.min(1, (u - .05) * 14, (.95 - u) * 14, (v - .05) * 14, (.95 - v) * 14); return e * I; }); }
      if (F.length) m = { rgb: S.rgb, puncak: S.p, nilai: F };
      Engine.masak(q, terang, n.amb, n.lamp, m); for (const i of q.g.idx) r.k3.lamp[i] = q.L;
    }
  }
  const lampu = (x, y, z) => Engine.lampAt(x, y, z, W.lamps, Geo.wallBlocked);
  function arah(x, y, z, paksa) {
    let sx = 0, sy = 0, sz = 0, s = 0; for (const l of W.lamps) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > l.r * l.r || Geo.wallBlocked(x, z, l.x, l.z)) continue; const d = Math.sqrt(d2) || .01, e = 1 - d / l.r, q = l.i * 100 * e * e / (1 + d2 * .18); s += q; sx += dx / d * q; sy += dy / d * q; sz += dz / d * q; }
    const n = Math.hypot(sx, sy, sz); if (paksa !== undefined && paksa > 60) { /* wajah dekat: cahaya samping dari sisi kamera */ const c = Engine.cam, cy = Math.cos(c.yaw), sq = Math.sin(c.yaw); return [-cy * .74 - sq * .42, .52, -sq * .74 + cy * .42, paksa * .07, paksa * .92]; } if (n < .5) { sx = .3; sy = .9; sz = .3; } else { sx /= n; sy /= n; sz /= n; } const t = paksa ?? Math.max(W.waktu === 'malam' ? 20 : 0, s), f = s > 1 ? Math.min(1, n / s) : .5; return [sx, sy, sz, t * (.10 + .42 * (1 - f)), t * (.55 + .75 * f)];
  }
  const noda = (x, z, sx, k, ry = 0) => Engine.draw(D.bayang, { x, y: .014, z, s: sx, ry, lamp: k });
  function lampuB(x, y, z) { const k = (x * 20 | 0) + ',' + (y * 10 | 0) + ',' + (z * 20 | 0); let v = lampMemo.get(k); if (v === undefined) { if (lampMemo.size > 500) lampMemo.clear(); lampMemo.set(k, v = lampu(x, y + .05, z)); } return v; }

  /* jejak kaki pada tepung: [{x,z,a,k(iri),j:'raga'|'ratmi',p(utih)}] */
  function jejak(list) { if (!list || !list.length) { D.jejak = null; return; } const b = new Map(); for (const f of list) { const t = f.j === 'ratmi' ? (f.k ? T.jejakRK : T.jejakR) : f.p ? (f.k ? T.jejakPK : T.jejakP) : f.k ? T.jejakK : T.jejak; let q = b.get(t); if (!q) b.set(t, q = new Engine.Builder()); q.at(f.x, .013 + (f.j === 'ratmi' ? .001 : 0), f.z, -f.a); q.quad([-.14, 0, .14], [.14, 0, .14], [.14, 0, -.14], [-.14, 0, -.14], t, {}); } D.jejak = [...b.values()].map(q => q.build()); Engine.bake(D.jejak, W.lamps, Geo.wallBlocked); }

  /* ---------- menggambar rumah ----------
     a: { pintu:{id:0..1}, benda:[[mesh,x,y,z,ry,s,em?]], orang:[[jenis,opsi]], rembes:0..3, rusak:0..3, jam, jejak, layar } */
  function gambar(a, half) {
    const c = Engine.cam; for (const d of W.doors) if (d.leaf) d.sw = a.pintu[d.id] || 0; const v = Geo.visible(c.x, c.z, c.yaw, (half || Math.atan(Math.tan(Engine.fov * PI / 360) * Engine.W / Engine.H)) + .12), kl = n => v.some(r => r.k === n);
    for (const r of v) { Engine.draw(r.k3, null); Engine.draw(r.m, null); } if (kl('teras')) Engine.draw(W.luar, null);
    W.jendela.forEach((j, i) => { if (kl(j[6])) Engine.draw(D.jendela[W.waktu][i], { lamp: 0 }); });
    for (const [n, x, y, z] of W.lampu) if (kl(n)) Engine.draw(W.nyala[n] ? D.lampu : D.lampuM, { x, y, z, lamp: 40 });
    for (const d of W.doors) { if (!d.leaf || !d.rooms.some(r => v.includes(r))) continue; const m = d.id === 'belakang' ? D.pintuX[a.rusak || 0] : d.m, g = (a.goyang && d.id === 'belakang' ? a.goyang : 0), q = d.sw * d.ayun + g; const lx = d.x + (d.rooms[0].k === 'teras' ? 0 : 0); if (d.ax === 'x') Engine.draw(m, { x: d.x - d.w / 2, z: d.z, ry: q, lamp: lampuB(lx, 1.2, d.z + (c.z > d.z ? .25 : -.25)) }); else Engine.draw(m, { x: d.x, z: d.z + d.w / 2, ry: PI / 2 + q, lamp: lampuB(d.x + (c.x > d.x ? .25 : -.25), 1.2, d.z) }); }
    if (kl('lorong')) { if (a.rembes) Engine.draw(D.rembes[a.rembes - 1], { lamp: lampuB(1, 1, -5) }); Engine.draw(D.jam[a.jam || 0], { x: 1.725, y: 1.8, z: -.35, ry: -PI / 2, lamp: lampuB(1.5, 1.8, -.35) }); }
    if (kl('rd') && a.layar) Engine.draw(D.layar, { x: W.layar[0] - .012, y: W.layar[1], z: W.layar[2], ry: W.layar[3], lamp: 0 }); if (kl('mandi')) Engine.draw(D.cermin, { x: 3.418, y: 1.5, z: .95, ry: -PI / 2, lamp: 0 });
    if (a.jejak && D.jejak) for (const m of D.jejak) Engine.draw(m, null);
    for (const [m, x, y, z, ry, s, alpha] of a.benda) { const r = Geo.inRoom(x, z); if (r && !v.includes(r)) continue; const o = { x, y, z, ry: ry || 0, s: s || 1, lamp: lampuB(x, y, z) }; if (alpha !== undefined) o.alpha = alpha; if (m === 'kursi' || m === 'kamera' || m === 'karung' || m === 'karungB') noda(x, z, m === 'kursi' ? .85 : .8, 190, ry); Engine.draw(typeof m === 'string' ? D[m] : m, o); }
    for (const [j, o] of a.orang) { const r = Geo.inRoom(o.x, o.z); if (r && !v.includes(r)) continue; const A = arah(o.x, 1.35, o.z, o.lampAsli ?? (o.lamp && o.lamp.length ? undefined : o.lamp)); if (!(o.lamp && o.lamp.length)) o.lampAsli = o.lamp; o.lamp = A; o.yawM = PI - o.yaw; if (!o.rebah && !o.y) { noda(o.x - A[0] * .1, o.z - A[2] * .1, 1.15, 230); noda(o.x, o.z, .55, 200); } orang(j, o); }
    return v;
  }
  /* tangan pemain: x kanan, y atas, z ke arah pemain */
  function akarMata() { const c = Engine.cam, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch); return [cy, -sy * sp, -sy * cp, 0, cp, -sp, sy, cy * sp, cy * cp, c.x, c.y, c.z]; }
  function tangan(kiri, x, y, z, rx, ry, rz, lamp, benda) { const c = Engine.cam; if (!lamp.length) lamp = arah(c.x, c.y, c.z, lamp); const M = sendi(akarMata(), x, y, z, rx, ry, rz); Engine.draw(kiri === 2 ? D.tanganR : D.tangan[kiri ? 0 : 1], { m: M, lamp }); if (benda) { const p = { kunci: [D.kunci, [0, -.03, -.13, 0, PI, .5]], pisau: [D.pisau, [0, .01, -.12, 0, 0, 0]], kamera: [D.kameraK, [-.1, -.02, -.12, 0, PI, 0]], tepung: [D.karungT, [-.12, -.12, -.1, 0, .3, 0]], lonceng: [D.lonceng, [0, -.02, -.12, 0, 0, 0]], tali: [D.tali, [-.05, -.06, -.12, 0, .4, 0]], kursi: [D.kursi, [-.32, -.75, -.5, 0, 2.7, 0]], sandal: [D.sandal, [-.04, 0, -.16, .2, 0, 0]] }[benda]; if (p) Engine.draw(p[0], { m: kali(M, sendi(I, ...p[1])), lamp }); } }
  function kursi(x, z) { const h = .21; W.solids[W.iKursi] = x === null ? [-9, -9, -8, -8, 1] : [x - h, z - h, x + h, z + h, .5]; }
  return { arah, D, T, TEMPAT, KALENG, KARUNG, ES, KOMPOR, GAS, ZONA, RUANG, TIDUR, SIKAP, buat, siapkan, pintuCahaya, gambar, orang, tangan, jejak, lampu, lampuB, kursi, sendi, kali, akarMata, I, get W() { return W; } };
})();
