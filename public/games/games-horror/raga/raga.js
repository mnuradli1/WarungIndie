'use strict';
/* Ragamu. Setiap malam dihitung satu kali, menit demi menit, dari cara kamu menata rumah.
   Kaset, intipan, bunyi, jejak tepung, dan pertanyaan pagi semuanya membaca hasil hitungan yang sama.
   Waktu dalam menit sejak 23.00. */
const Raga = (() => {
  const JAM = 197, FAJAR = 360, KEC = 2, PINTU = [1, -4.72], RANJANG = [-1.2, -.05], MULAI = [0, 120, 74, 86, 66, 183], D = Dunia, TP = Dunia.TEMPAT;
  const jamT = t => { const m = Math.round(t) + 23 * 60; return String((m / 60 | 0) % 24).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };
  function acak(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const salin = o => JSON.parse(JSON.stringify(o));

  /* keadaan rumah pada pagi pertama */
  const rumahBaru = () => ({ kunci: { di: 'gantungan' }, pisau: { di: 'blok' }, kursi: { x: -2.3, z: -3.05, a: 0 }, kamera: null, kaleng: [0, 0, 0], plester: false, karung: [0, 0, 0], buka: {}, tepung: [], lonceng: [], tali: 'gudang', gas: true, es: 0, pasang: {}, janji: false, pesan: null, lampu: false, pintu: {}, bekas: {}, sandal: 'gudang' });

  /* ---------- jalur ---------- */
  let F = null;
  function bebas(a, b) { const n = Math.ceil(dist(a[0], a[1], b[0], b[1]) / .09); for (let i = 1; i <= n; i++) if (!Geo.free(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n))) return false; return true; }
  function jalur(a, b) {
    F = Geo.flow(F, b[0], b[1]); const p = [a.slice()]; let q = a.slice(), k = 0; while (k++ < 260) { const n = Geo.next(F, q[0], q[1], 1); if (!n || dist(n[0], n[1], q[0], q[1]) < .01) break; p.push(q = n); } p.push(b.slice());
    const o = [p[0]]; let i = 0; while (i < p.length - 1) { let j = Math.min(p.length - 1, i + 34); while (j > i + 1 && !bebas(p[i], p[j])) j--; o.push(p[i = j]); } return o;
  }
  const panjang = p => { let l = 0; for (let i = 1; i < p.length; i++) l += dist(...p[i - 1], ...p[i]); return l; };
  function titik(p, s) { for (let i = 1; i < p.length; i++) { const l = dist(...p[i - 1], ...p[i]); if (s <= l || i === p.length - 1) { const k = l ? clamp(s / l, 0, 1) : 0; return { x: lerp(p[i - 1][0], p[i][0], k), z: lerp(p[i - 1][1], p[i][1], k), yaw: Math.atan2(p[i][0] - p[i - 1][0], -(p[i][1] - p[i - 1][1])) }; } s -= l; } }

  /* di mana sebuah benda, dan berapa menit untuk mendapatkannya bila tahu persis */
  const HAFAL = [1, .6, .4, .3], hafal = (st, d) => Math.min(3, ((st.hafal || {})[d] || 0) + (st.bocor === d ? 1 : 0));
  function letak(st, b) { const L = letak0(st, b); if (b !== 'kursi') { L.h = hafal(st, st[b].di); if (L.h && L.m) L.m = Math.max(2, Math.round(L.m * HAFAL[L.h])); } return L; }
  function letak0(st, b) {
    if (b === 'kursi') return { p: [st.kursi.x, st.kursi.z], m: 3, teras: st.kursi.z > 6.5, j: 'kursi' }; const d = st[b].di;
    if (d === 'kaleng') return { p: [2.62, -1.6], j: 'kaleng', m: 28 }; if (d === 'karung') return { p: [2.5, -2.2], j: 'karung', m: 25 }; if (d === 'es') return { p: [D.ES.px, D.ES.pz], j: 'es', m: st.gas ? 40 : 120 }; if (d === 'tini') return { p: [2.75, 7.3], j: 'tini', m: 55, teras: true }; if (d === 'genggam') return { p: RANJANG, j: 'genggam', m: 0 };
    if (d === 'lantai') return { p: [st[b].x, st[b].z], j: 'lantai', m: 2, teras: st[b].z > 6.5 }; return { p: [TP[d].px, TP[d].pz], j: 'tempat', m: TP[d].mnt, id: d };
  }
  const BUTUH = h => h === 1 ? ['kunci'] : h === 2 ? ['kunci', 'pisau'] : ['kunci', 'pisau', 'kursi'];

  /* ---------- satu malam ---------- */
  function malam(h, awal, benih, o = {}) {
    const r = acak(benih * 131 + h * 977), st = salin(awal), seg = [], kej = [], bawa = [], pas = Object.assign({}, st.pasang), H = { h, seg, kej, awal: salin(awal), dapat: [], gagal: [], buka: 0, luka: 0, urut: [], keluar: false };
    D.kursi(st.kursi.z > -9 && !pas.kursi ? st.kursi.x : null, st.kursi.z); Geo.regrid();
    let t = 0, pos = RANJANG.slice(), habis = false; const lonceng = new Set(st.lonceng), RT = h >= 3;
    const K = (j, a = {}) => { const e = { t, j, x: pos[0], z: pos[1], ...a }; kej.push(e); return e; }, S = (b, j, a) => { if (b <= t) return; seg.push({ a: t, b, j, bawa: bawa.slice(), rt: RT && j !== 'tidur', ...a }); t = b; };
    const pulang = () => h === 1 && !H.kePintu ? JAM : JAM - panjang(jalur(pos, PINTU)) / KEC - 1;
    function kerja(m, ket, a = {}) { const b = pulang(), n = a.bebas ? m : Math.min(m, Math.max(0, b - t)), sel = n >= m - .01; S(t + n, 'kerja', { x: pos[0], z: pos[1], sikap: 'geledah', ket, ...a }); if (!sel) habis = true; return sel; }
    function jalan(x, z, ket, a = {}) {
      const p = jalur(pos, [x, z]), L = panjang(p); if (L < .15) return true; let s0 = 0; /* lonceng di ambang yang dilewati harus dilepas dulu */
      const temu = []; for (const n of lonceng) { const c = D.ZONA[n]; for (let s = 0; s <= L; s += .15) { const q = titik(p, s); if (dist(q.x, q.z, c[0], c[1]) < .55) { temu.push([s, n]); break; } } } temu.sort((q, w) => q[0] - w[0]);
      const potong = (s1) => { if (s1 - s0 < .02) return; S(t + (s1 - s0) / (a.kec || KEC), 'jalan', { p, s0, s1, ket, ...a }); const q = titik(p, s1); pos = [q.x, q.z]; s0 = s1; };
      for (const [s, n] of temu) { potong(s); K('lonceng', { zona: n }); lonceng.delete(n); S(t + 9, 'kerja', { x: pos[0], z: pos[1], sikap: 'geledah', yaw: titik(p, s).yaw, ket: 'melepas lonceng di ' + D.ZONA[n][2] }); K('lepas', { zona: n }); } potong(L); pos = [x, z]; return true;
    }
    const hadap = (x, z) => Math.atan2(x - pos[0], -(z - pos[1]));
    /* keluar ke teras hanya bila kunci ada di tangan, atau pintu memang tidak bisa dikunci karena kuncinya di luar */
    const bisaTeras = () => bawa.includes('kunci') || pas.kunci || st.kunci.di === 'tini' || h === 5;
    function keTeras(x, z, ket) { jalan(-2.2, 5.95, ket); if (!st.pintu.depan) { kerja(2, 'membuka pintu depan', { yaw: Math.PI, sikap: 'geledah' }); K('pintu', { d: 'depan', b: 1 }); st.pintu.depan = 1; } jalan(x, z, ket); }
    function ambil(b) {
      const L = letak(st, b), nama = { kunci: 'kunci', pisau: 'pisau', kursi: 'kursi' }[b]; H.urut.push(L.j === 'tempat' ? L.id : L.j);
      const dapat = () => { if (b !== 'kursi') bawa.push(b); else bawa.push('kursi'); H.dapat.push(b); K('ambil', { b }); return true; };
      if (L.j === 'genggam') return dapat(); if (L.teras) keTeras(...L.p, 'pergi ke teras'); else jalan(...L.p, 'mencari ' + nama);
      if (L.j === 'kaleng') { const ur = [0, 1, 2].sort(() => r() - .5), isi = r() * 3 | 0; for (const i of ur) { const k = D.KALENG[i]; K('garap', { apa: 'kaleng' }); if (!kerja(L.m + (st.plester ? 14 : 0), 'membuka kaleng ' + (st.plester ? 'berplester' : 'biskuit'), { yaw: hadap(k.x, k.z), apa: 'kaleng' })) return false; K('buka', { apa: 'kaleng', i }); H.buka++; if (i === isi) return dapat(); } }
      else if (L.j === 'karung') { const ur = [0, 1, 2].sort(() => r() - .5), isi = r() * 3 | 0; for (const i of ur) { const k = D.KARUNG[i]; K('garap', { apa: 'karung' }); if (!kerja(L.m, 'membongkar karung arang', { yaw: hadap(k.x, k.z), apa: 'karung' })) return false; K('buka', { apa: 'karung', i }); H.buka++; if (i === isi) return dapat(); } }
      else if (L.j === 'es') { kerja(2, 'membuka kulkas', { yaw: hadap(D.ES.x, D.ES.z), apa: 'kulkas' }); K('buka', { apa: 'kulkas' }); if (st.gas) { jalan(D.KOMPOR.px, D.KOMPOR.pz, 'membawa gelas es'); K('kompor'); if (!kerja(L.m - 2, 'mencairkan es di atas kompor, dengan tangan telanjang', { yaw: 0, apa: 'kompor' })) return false; H.luka++; H.sebab = 'kompor'; } else if (!kerja(L.m - 2, 'menggenggam gelas es sampai cair', { sikap: 'diam', yaw: 0, apa: 'es' })) return false; K('buka', { apa: 'es' }); return dapat(); }
      else if (L.j === 'tini') { K('tini', { d: st.janji ? 0 : 1, b }); const ok = kerja(st.janji ? 40 : Math.max(8, L.m - 5), st.janji ? 'memohon di jendela Bu Tini' : 'mengetuk jendela Bu Tini', { sikap: 'diam', yaw: Math.PI / 2, apa: 'tini' }); if (st.janji) { H.ditolak = true; return false; } if (!ok) return false; return dapat(); }
      else if (L.j === 'kursi') { if (!kerja(3, 'mengangkat kursi', { yaw: hadap(...L.p) })) return false; return dapat(); }
      else { K('garap', { apa: 'tempat', id: L.id }); if (!kerja(L.m, 'mengambil ' + nama + (L.id ? ' ' + TP[L.id].di : ' di lantai'), { yaw: L.id ? hadap(TP[L.id].x, TP[L.id].z) : 0, apa: 'tempat', id: L.id })) return false; if (L.id) K('buka', { apa: L.id }); return dapat(); }
      return false;
    }
    /* ---- mulai ---- */
    S(MULAI[h], 'tidur', { x: D.TIDUR.x, z: D.TIDUR.z }); K('bangun');
    if (st.tali === 'ranjang') { K('garap', { apa: 'tali' }); kerja(45, 'melepas simpul tali, pelan-pelan', { sikap: 'duduk', yaw: Math.PI / 2, apa: 'tali' }); K('tali'); }
    const perlu = BUTUH(h).filter(b => !pas[b]);
    while (perlu.length && !habis) {
      const nilai = perlu.map(b => { const L = letak(st, b); if (L.teras && !bisaTeras()) return [1e4, b]; const n = L.j === 'kaleng' || L.j === 'karung' ? 2 : 1; return [panjang(jalur(pos, L.teras ? [-2.2, 5.95] : L.p)) / KEC + (L.m + (L.j === 'kaleng' && st.plester ? 14 : 0)) * n, b]; }).sort((q, w) => q[0] - w[0]);
      const [c, b] = nilai[0]; if (c >= 1e4) { H.gagal.push(...perlu.splice(0)); break; } perlu.splice(perlu.indexOf(b), 1); if (!ambil(b)) H.gagal.push(b);
    } H.gagal.push(...perlu);
    if (h === 1 && bawa.includes('kunci')) { /* malam pertama: kabur */
      keTeras(-1.4, 7.6, 'pergi ke pintu depan'); H.keluar = true; K('diluar'); if (t < JAM) S(JAM, 'diam', { x: pos[0], z: pos[1], yaw: Math.PI * .82, sikap: 'diam', ket: 'berdiri di teras' }); K('jam217'); S(FAJAR, 'diam', { x: pos[0], z: pos[1], yaw: Math.PI * .82, sikap: 'diam', ket: 'berdiri di teras sampai pagi, menghadap jalan' });
      H.hold = 100;
    } else {
      jalan(...PINTU, 'pergi ke pintu belakang'); H.tiba = t; K('tiba');
      for (const b of ['kunci', 'pisau', 'kursi']) if (bawa.includes(b) && h > 1) { S(t + 3, 'kerja', { x: pos[0], z: pos[1], yaw: 0, sikap: 'geledah', apa: 'pasang', ket: { kunci: 'mengunci pintu belakang dari sisi lorong', pisau: 'menancapkan pisau di selot yang patah', kursi: 'mengganjal gagang pintu dengan kursi' }[b] }); bawa.splice(bawa.indexOf(b), 1); pas[b] = true; K('pasang', { b }); }
      if (t < JAM) S(JAM, 'diam', { x: pos[0], z: pos[1], yaw: 0, sikap: 'diam', ket: 'berdiri di depan pintu belakang, menunggu' }); K('jam217');
      const kosong = h > 1 && !pas.kunci && !pas.pisau && !pas.kursi; if (kosong) { H.luka++; H.sebab = H.sebab || 'pintu'; H.paksa = true; K('paksa'); }
      H.hold = (h === 1 ? 60 : h === 2 ? 45 : 25) + (h > 1 ? (pas.kunci ? 25 : 0) + (pas.pisau ? 30 : 0) + (h > 2 && pas.kursi ? 20 : 0) : 0);
      if (!kosong && h > 2 && H.hold < 60) { H.luka++; H.sebab = H.sebab || 'pintu'; H.paksa = true; K('paksa'); }
      const jaga = (b, ket = h < 4 ? (kosong ? 'berdiri di pintu belakang, bahunya menekan kayu' : 'berdiri di pintu belakang, kedua tangannya menempel di kayu') : kosong ? 'menahan pintu dengan tangan dan bahu' : 'menahan pintu') => S(b, 'jaga', { x: PINTU[0], z: PINTU[1], yaw: 0, sikap: 'tahan', ket });
      if (h === 2) { /* sesudah kamu dituntun pulang ke ranjang, ia bangun lagi dan menghadap kamera */
        jaga(240); K('sadar'); jalan(...RANJANG, 'kembali ke ranjang', { kec: 1.6 }); S(t + 8, 'tidur', { x: D.TIDUR.x, z: D.TIDUR.z }); const k = st.kamera;
        if (k) {
          let T2 = null;
          for (const d0 of [.95, .68, .45]) {
            const f = [k.x + Math.sin(k.a) * d0, k.z - Math.cos(k.a) * d0];
            if (Geo.snap(...f) >= 0 && Geo.free(...f) && !Geo.wallBlocked(k.x, k.z, f[0], f[1])) { T2 = f; break; }
          }
          if (!T2) { const T = titik(jalur([k.x, k.z], RANJANG), .45); T2 = [T.x, T.z]; }
          pos = RANJANG.slice(); jalan(...T2, 'mendatangi kamera'); K('kamera'); S(Math.max(t + 40, 330), 'bicara', { x: pos[0], z: pos[1], yaw: hadap(k.x, k.z), sikap: 'kamera', ket: 'berdiri menghadap kamera, bibirnya bergerak' }); K('angkat'); bawa.push('kamera'); S(t + 2, 'kerja', { x: pos[0], z: pos[1], yaw: hadap(k.x, k.z), sikap: 'geledah', ket: 'mengangkat kamera' }); jalan(1, -2.45, 'membawa kamera ke lorong'); bawa.pop(); K('taruh', { cam: { x: 1, z: -2.45, a: 0 } }); jalan(...PINTU, 'kembali ke pintu belakang');
        }
        else { pos = RANJANG.slice(); jalan(...PINTU, 'kembali ke pintu belakang'); } jaga(FAJAR);
      } else if (h === 3) { /* ronde kedua: seseorang menuntunnya */
        jaga(262); jalan(...RANJANG, 'kembali ke ranjang'); S(t + 10, 'tidur', { x: D.TIDUR.x, z: D.TIDUR.z }); K('tuntun'); pos = RANJANG.slice(); for (const q of TUNTUN) jalan(...q, 'berjalan, tangannya digandeng', { gandeng: true }); jaga(FAJAR, 'berdiri di pintu belakang, tidak sendirian');
      } else if (h === 4) { jaga(230); K('sadar'); jaga(FAJAR); } else jaga(FAJAR);
    }
    H.pas = pas; H.akhir = keadaan(H, FAJAR); H.jejak = jejak(H); return H;
  }
  const TUNTUN = [[-.45, 1.4], [1, 1.6], [1, 3.3], [-.6, 3.5], [1, 3.1], [1, -.6], [1, -3.3], [-.8, -3.4], [-1.5, -3.3], [-.5, -3.4], [.7, -3.8], [1, -4.72]];

  /* ---------- keadaan rumah pada menit t: terapkan semua kejadian sebelumnya ---------- */
  function keadaan(H, t) {
    const s = salin(H.awal);
    for (const e of H.kej) { if (e.t > t) break;
      if (e.j === 'buka') { if (e.apa === 'kaleng') s.kaleng[e.i] = 1; else if (e.apa === 'karung') s.karung[e.i] = 1; else s.buka[e.apa] = 1; if (e.apa === 'es') s.es = 0; }
      else if (e.j === 'ambil') { if (e.b === 'kursi') s.kursi = { x: 0, z: -20, a: 0, bawa: 1 }; else s[e.b] = { di: 'bawa' }; } else if (e.j === 'pasang') { s.pasang[e.b] = true; if (e.b === 'kursi') s.kursi = { x: 1, z: -5.14, a: Math.PI, pasang: 1 }; else s[e.b] = { di: 'pintu' }; }
      else if (e.j === 'lonceng') s.goyang = e; else if (e.j === 'lepas') { s.lonceng = s.lonceng.filter(z => z !== e.zona); s.lepas = (s.lepas || []).concat(e.zona); } else if (e.j === 'tali') s.tali = 'putus'; else if (e.j === 'pintu') s.pintu[e.d] = e.b; else if (e.j === 'angkat') s.kamera = null; else if (e.j === 'taruh') s.kamera = { ...e.cam, pindah: 1 }; else if (e.j === 'kompor') s.bekas.kompor = 1; else if (e.j === 'paksa') s.bekas.paksa = 1;
    } return s;
  }
  /* ---------- sikap tubuh pada menit t ---------- */
  function pada(H, t) {
    const L = H.seg; let s = L[L.length - 1]; for (const g of L) if (t < g.b) { s = g; break; }
    if (s.j === 'tidur') return { j: 'tidur', x: D.TIDUR.x, y: .56, z: D.TIDUR.z, yaw: Math.PI / 2, sikap: 'tidur', rebah: 1, bawa: [], seg: s };
    if (s.j === 'jalan') { const d = clamp(lerp(s.s0, s.s1, (t - s.a) / (s.b - s.a)), 0, 1e3), q = titik(s.p, d); return { j: 'jalan', x: q.x, y: 0, z: q.z, yaw: q.yaw, sikap: s.gandeng ? 'gandengK' : 'jalan', ph: d * 5.4, bawa: s.bawa, seg: s, d }; }
    return { j: s.j, x: s.x, y: 0, z: s.z, yaw: s.yaw ?? 0, sikap: s.sikap || 'diam', bawa: s.bawa, seg: s, bicara: s.j === 'bicara' };
  }
  /* orang kedua: mulai malam ketiga ia berjalan setengah langkah di depan, menggandeng tangan kirimu */
  function pendamping(H, t) {
    const a = pada(H, t); if (H.h < 3 || a.j === 'tidur') { if (H.h >= 3 && t > 20) return { x: -2.55, z: -.02, yaw: -.15, sikap: 'bungkuk', y: 0 }; return null; }
    if (a.j === 'jalan') { const q = titik(a.seg.p, Math.min(a.d + .55, panjang(a.seg.p))); return { x: q.x - Math.cos(q.yaw) * .3, z: q.z - Math.sin(q.yaw) * .3, yaw: q.yaw, sikap: 'gandeng', ph: a.d * 5.4 + 1.2, y: 0 }; }
    if (a.j === 'jaga') return { x: 1.42, z: -4.86, yaw: -.1, sikap: 'tahan', y: 0 }; return { x: a.x - Math.cos(a.yaw) * .62, z: a.z - Math.sin(a.yaw) * .62, yaw: a.yaw + .5, sikap: 'diam', y: 0 };
  }
  /* ---------- jejak kaki di tepung ---------- */
  function jejak(H) {
    const Z = H.awal.tepung.map(n => D.ZONA[n]), o = []; if (!Z.length) return o; const di = (x, z) => Z.some(c => dist(x, z, c[0], c[1]) < .56);
    for (const [j, off] of H.h >= 3 ? [['raga', 0], ['ratmi', -.34]] : [['raga', 0]]) { let sisa = 0, k = 0, s = .2; for (const g of H.seg) { if (g.j !== 'jalan') continue; for (; s < g.s1; s += .46) { if (s < g.s0) continue; const q = titik(g.p, s); k ^= 1; const d = off + (k ? -.095 : .095), x = q.x + Math.cos(q.yaw) * d, z = q.z + Math.sin(q.yaw) * d; if (di(x, z)) { o.push({ x, z, a: q.yaw, k, j, t: lerp(g.a, g.b, (s - g.s0) / (g.s1 - g.s0)) }); sisa = 6; } else if (sisa > 0 && j === 'raga') { sisa--; o.push({ x, z, a: q.yaw, k, j, p: 1, t: lerp(g.a, g.b, (s - g.s0) / (g.s1 - g.s0)) }); } } s = .2; } }
    return o.slice(0, 150);
  }

  /* ---------- taksiran yang ditunjukkan sebelum tidur ---------- */
  function taksir(h, st) {
    const o = []; const N = { kunci: 'Kunci', pisau: 'Pisau', kursi: 'Kursi' };
    for (const b of h === 1 ? ['kunci'] : h === 2 ? ['kunci', 'pisau'] : ['kunci', 'pisau', 'kursi']) {
      if (st.pasang[b]) { o.push([N[b], { kunci: 'mengunci pintu belakang', pisau: 'mengancing selot', kursi: 'mengganjal gagang' }[b], 0, 'sudah terpasang']); continue; } const L = letak(st, b), d = b === 'kursi' ? '' : st[b].di, hf = b === 'kursi' ? '' : (st.bocor === d ? '. Suara di telepon sudah menyebut tempat ini' : '') + (((st.hafal || {})[d] || 0) ? '. Tempat ini pernah kamu pakai, tangannya sudah hafal' : '');
      if (L.j === 'kaleng') o.push([N[b], 'di salah satu dari tiga kaleng' + (st.plester ? ', diplester' : ''), (L.m + (st.plester ? 14 : 0)) * 2, 'ia tidak tahu kaleng yang mana' + hf]); else if (L.j === 'karung') o.push([N[b], 'di salah satu dari tiga karung arang', L.m * 2, 'ia tidak tahu karung yang mana' + hf]);
      else if (L.j === 'es') o.push([N[b], 'beku di dalam gelas es', L.m, (st.gas ? 'kompor masih menyala, ia bisa mencairkannya' : 'tanpa kompor, ia harus menunggu cair') + hf]); else if (L.j === 'tini') o.push([N[b], 'dititipkan ke Bu Tini', L.m, (st.janji ? 'Bu Tini sudah berjanji tidak memberikannya' : 'ia bisa memintanya, dengan suaramu') + hf]);
      else if (L.j === 'genggam') o.push([N[b], 'di genggamanmu sendiri', 0, 'ia tidak perlu mencari']); else if (b === 'kursi') o.push([N[b], 'di ' + (Geo.inRoom(st.kursi.x, st.kursi.z) || { n: 'rumah' }).n.toLowerCase(), L.m, L.teras ? 'ia butuh kunci untuk keluar' : 'ia tahu persis tempatnya']); else o.push([N[b], d === 'lantai' ? 'tergeletak di lantai' : TP[d].di, L.m, 'ia tahu persis tempatnya' + hf]);
    } return o;
  }

  /* ---------- reka ulang: satu malam dalam beberapa baris ---------- */
  function cerita(H) { const o = [], tb = (t, s) => { const l = o[o.length - 1]; if (l && l[1] === s) return; o.push([t, s]); }; for (const g of H.seg) { if (H.h === 1 && g.a >= JAM - .01) tb(g.a, 'Tidak ada yang tahu.'); else if (g.j === 'tidur') tb(g.a, g.a ? 'Kembali tidur.' : 'Tidur.'); else if (g.ket) tb(g.a, g.ket[0].toUpperCase() + g.ket.slice(1) + '.'); } return o.map(([t, s]) => [jamT(t), s]); }

  /* ---------- pertanyaan pagi: hanya yang buktinya benar-benar ada ---------- */
  function soal(H) {
    const o = [], q = (t, benar, salah, bukti) => o.push({ t, benar, salah, bukti }), st = H.akhir, aw = H.awal, h = H.h, ad = b => H.dapat.includes(b);
    const TJ = { kaleng: 'Gudang', karung: 'Gudang', es: 'Dapur', tini: 'Teras', genggam: 'Kamar' }, rg = H.urut.map(u => TJ[u] || (TP[u] ? { rd: 'Ruang depan', kamar: 'Kamar', dapur: 'Dapur', mandi: 'Kamar mandi' }[TP[u].r] : null))[0], semua = ['Gudang', 'Dapur', 'Kamar mandi', 'Ruang depan', 'Kamar', 'Teras'];
    if (h === 1) {
      q('Di mana ragamu berdiri paling lama?', H.keluar ? 'Di teras' : 'Di depan pintu belakang', ['Di ruang depan', 'Di dapur', H.keluar ? 'Di depan pintu belakang' : 'Di teras'], 'Tempat kamu terbangun tadi pagi.');
      q('Jam lorong berhenti pada pukul berapa?', '02.17', ['12.05', '03.40', '04.55'], 'Jam dinding di lorong.');
    }
    if (h === 2) { if (aw.kamera) q('Ke mana ia memindahkan kameranya sebelum pagi?', 'Menghadap pintu belakang', ['Menghadap ranjang', 'Menghadap pintu depan', 'Tidak ke mana-mana'], 'Kameranya sekarang, atau menit-menit terakhir kaset.'); if (ad('pisau')) q('Pisau itu ia pakai untuk apa?', 'Mengancing selot pintu belakang yang patah', ['Mencongkel pintu supaya terbuka', 'Melukai dirinya sendiri', 'Memotong kabel telepon'], 'Pisau itu masih tertancap di pintu belakang.'); }
    if (h === 3) { const dua = H.jejak.some(f => f.j === 'ratmi' && !f.p) && H.jejak.some(f => f.j === 'raga' && !f.p); if (dua) q('Berapa pasang kaki di atas tepung?', 'Dua pasang, berjalan berdampingan', ['Satu pasang', 'Satu pasang kaki dan bekas roda', 'Tiga pasang, saling kejar'], 'Jejak di taburan tepungmu.'); q('Kabel telepon di ruang depan itu masuk ke mana?', 'Ke bawah pintu belakang', ['Ke tiang listrik di jalan', 'Ke rumah Bu Tini', 'Ke gudang'], 'Kabel putih di sepanjang dinding lorong.'); }
    if (h === 4) { if (st.pasang.kunci) q('Kunci itu mengunci pintu belakang dari sisi mana?', 'Dari sisi lorong, supaya yang di dalam tidak keluar', ['Dari sisi dalam, supaya kamu tidak masuk', 'Dari kedua sisi', 'Kuncinya tidak dipakai'], 'Kunci yang masih menggantung di pintu belakang.'); q('Sejak kapan telepon rumah ini mati?', 'Sejak zaman Ratmi', ['Sejak semalam', 'Sejak kamu pindah', 'Tidak pernah mati'], 'Bu Tini, atau ujung kabel yang putus di teras.'); }
    if (H.gagal.length || H.dapat.length) { const N = { kunci: 'kunci', pisau: 'pisau', kursi: 'kursi' }, nm = a => a.length ? a.map(b => N[b]).join(' dan ').replace(/^./, c => c.toUpperCase()) : 'Tidak ada', b = nm(H.dapat), pl = [[], ['kunci'], ['pisau'], ['kursi'], ['kunci', 'pisau'], ['kunci', 'kursi'], ['kunci', 'pisau', 'kursi']].filter(a => h > 2 || !a.includes('kursi')).filter(a => h > 1 || !a.includes('pisau')).map(nm).filter(x => x !== b && x.split(' ').sort().join() !== b.split(' ').sort().join()); if (h === 1) q('Apakah ia menemukan kuncinya?', H.dapat.length ? 'Ya' : 'Tidak', [H.dapat.length ? 'Tidak' : 'Ya'], 'Pintu depan, dan tempat kamu menyimpan kunci.'); else q('Apa saja yang berhasil ia bawa ke pintu belakang?', b, pl.slice(0, 3), 'Lihat apa yang terpasang di pintu belakang.'); }
    if (aw.kunci.di === 'kaleng' || aw.pisau.di === 'kaleng') { const n = st.kaleng.filter(Boolean).length; q('Berapa kaleng yang ia buka?', String(n), ['0', '1', '2', '3'].filter(x => x !== String(n)), 'Kaleng-kaleng di rak gudang.'); }
    if (aw.kunci.di === 'karung' || aw.pisau.di === 'karung') { const n = st.karung.filter(Boolean).length; q('Berapa karung yang ia bongkar?', String(n), ['0', '1', '2', '3'].filter(x => x !== String(n)), 'Karung arang di gudang.'); }
    if (rg) q('Ruang mana yang ia datangi lebih dulu?', rg, semua.filter(x => x !== rg).slice(0, 3), 'Urutan bunyi semalam' + (aw.kamera ? ', atau kaset' : '') + '.');
    if (aw.tali === 'ranjang') q('Bagaimana talinya terlepas?', 'Simpulnya dibuka dengan sabar', ['Diputus dengan gigi', 'Dipotong dengan pisau', 'Ranjangnya patah'], 'Tali di samping ranjang.');
    if (o.length < 3 && h > 1 && Object.values(aw.pasang || {}).some(Boolean)) q('Apa yang tertulis dengan jari di debu pintu belakang?', 'TERIMA KASIH', ['JANGAN BUKA', 'TOLONG AKU', 'TIDUR SAJA'], 'Periksa pintu belakang pagi ini.');
    if (o.length < 3 && h === 2 && aw.kamera) q('Apa yang ia lakukan di depan lensa sebelum memindahkan kamera?', 'Berdiri diam, menggerakkan bibirnya berulang-ulang', ['Menutup lensa dengan tangan', 'Langsung mematikan kameranya', 'Duduk di lantai'], 'Putar kaset di ruang depan.');
    if (o.length < 3 && h === 3) q('Apa yang tertulis dengan jari di tepung atau lantai lorong?', 'JANGAN BANGUN', ['BUKA PINTU', 'KELUAR', 'TOLONG AKU'], 'Tulisan di tepung atau lantai lorong.');
    if (o.length < 3 && h === 4) q('Dari mana suara yang meneleponmu setiap sore sebenarnya berasal?', 'Dari balik pintu belakang', ['Dari klinik tidur di kota', 'Dari rumah Bu Tini', 'Dari gudang'], 'Ikuti kabel telepon putih di lorong, dan tanya Bu Tini.');
    return o.slice(0, 3).map(s => { const a = [s.benar, ...s.salah]; const r = acak(h * 71 + s.t.length); a.sort(() => r() - .5); if (a.every(x => /^\d$/.test(x))) a.sort(); return { t: s.t, a, b: a.indexOf(s.benar), bukti: s.bukti }; });
  }
  return { JAM, FAJAR, PINTU, RANJANG, TUNTUN, MULAI, BUTUH, jamT, rumahBaru, salin, malam, keadaan, pada, pendamping, taksir, cerita, soal, letak, titik, jalur, panjang, acak };
})();
