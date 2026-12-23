'use strict';
/* Sistem wajah: tujuh bagian yang bisa dirangkai, semuanya digambar garis demi garis seperti pensil.
   Ruang gambar 400 x 500. Gambar yang sama dipakai di kertas pemain, di papan, dan di kepala sosok malam hari. */
const Wajah = (() => {
  const W = 400, H = 500, SK = matchMedia('(pointer: coarse)').matches ? 1 : 1.5, TAU = Math.PI * 2;
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* ---------- daftar bagian ---------- */
  const BAGIAN = ['kepala', 'rambut', 'mata', 'hidung', 'mulut', 'telinga', 'tanda'];
  const INDRA = ['mata', 'telinga', 'hidung', 'mulut'];
  const NAMA = {
    kepala: ['Lonjong', 'Bulat', 'Persegi', 'Lancip', 'Tirus', 'Berat di bawah'],
    rambut: ['Cepak', 'Klimis', 'Gondrong', 'Keriting', 'Botak depan', 'Belah tengah', 'Cepol', 'Poni'],
    mata: ['Sipit', 'Melotot', 'Sayu', 'Cekung', 'Rapat', 'Berjauhan'],
    hidung: ['Pesek', 'Mancung', 'Bengkok', 'Bulat', 'Panjang', 'Mendongak'],
    mulut: ['Tipis', 'Tebal', 'Miring', 'Senyum', 'Turun', 'Menganga'],
    telinga: ['Caplang', 'Kecil', 'Cuping panjang', 'Lancip', 'Sobek', 'Lebar'],
    tanda: ['Tidak ada', 'Tahi lalat', 'Bekas luka', 'Kumis', 'Kacamata', 'Keriput']
  };
  const POTONG = { kepala: [70, 50, 260, 400], rambut: [50, 20, 300, 430], mata: [108, 180, 184, 100], hidung: [140, 205, 120, 120], mulut: [120, 312, 160, 90], telinga: [55, 185, 290, 160], tanda: [95, 175, 210, 220] };

  /* ---------- pensil ---------- */
  let serat = null;
  function butir() { // serat kertas: pola bintik yang memakan garis
    if (serat) return serat; const c = kanvas(256, 256), g = c.getContext('2d'), d = g.createImageData(256, 256), r = rng(7);
    for (let i = 0; i < d.data.length; i += 4) { const v = r(); d.data[i + 3] = v < .5 ? 0 : (v - .5) * 330; } g.putImageData(d, 0, 0); return serat = c;
  }
  const lengkung = (p, n = 7) => { // Catmull-Rom
    if (p.length < 3) { const o = []; for (let i = 0; i <= n; i++) o.push([p[0][0] + (p[1][0] - p[0][0]) * i / n, p[0][1] + (p[1][1] - p[0][1]) * i / n]); return o; }
    const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3), .5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)]); } } o.push(p[p.length - 1]); return o;
  };
  class Pensil {
    constructor(g, seed = 1, o = {}) { this.g = g; this.r = rng(seed * 7919 + 13); this.ink = o.ink || '26,24,23'; this.rec = o.rec || null; this.k = o.k || 1; g.lineCap = g.lineJoin = 'round'; }
    j(a) { return (this.r() * 2 - 1) * a; }
    /* satu garis: beberapa goresan tipis yang tidak persis menumpuk */
    garis(pts, w = 2, a = .8, o = {}) {
      const g = this.g, p = o.lurus ? pts : lengkung(pts, o.n || 7), n = p.length, pas = o.pas || 3, am = o.am ?? .9; if (this.rec && !o.diam) for (let i = 0; i < n; i += 4) this.rec.push(p[i][0], p[i][1]);
      for (let q = 0; q < pas; q++) {
        const ox = this.j(am), oy = this.j(am), f1 = this.r() * 6, f2 = this.r() * 6; let px = 0, py = 0; const st = 3;
        for (let i = 0; i < n; i += st) {
          const e = Math.min(n - 1, i + st), t = (i + e) / 2 / (n - 1 || 1), tp = o.rata ? 1 : Math.min(1, .3 + 2.6 * Math.min(t, 1 - t)), pr = .72 + .28 * Math.sin(t * 9 + f1); g.beginPath();
          for (let k = i; k <= e; k++) { const u = k / 6; px = p[k][0] + ox + Math.sin(u + f1) * am * .5; py = p[k][1] + oy + Math.cos(u * .8 + f2) * am * .5; k === i ? g.moveTo(px, py) : g.lineTo(px, py); }
          g.lineWidth = Math.max(.35, w * tp * pr * (q ? .62 : .9)); g.strokeStyle = `rgba(${this.ink},${a * (q ? .42 : .72)})`; g.stroke();
        }
      } return this;
    }
    /* arsiran sejajar di dalam bidang; ujungnya tidak rata */
    arsir(poly, sudut, jarak, w = 1, a = .4, o = {}) {
      const c = Math.cos(sudut), s = Math.sin(sudut), q = poly.map(p => [p[0] * c + p[1] * s, -p[0] * s + p[1] * c]); let y0 = 1e9, y1 = -1e9; for (const p of q) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      for (let y = y0 + this.r() * jarak; y < y1; y += jarak * (.7 + this.r() * .6)) {
        const x = []; for (let i = 0; i < q.length; i++) { const A = q[i], B = q[(i + 1) % q.length]; if ((A[1] > y) !== (B[1] > y)) x.push(A[0] + (y - A[1]) / (B[1] - A[1]) * (B[0] - A[0])); } x.sort((m, n) => m - n);
        for (let i = 0; i + 1 < x.length; i += 2) { const L = x[i + 1] - x[i]; if (L < 2) continue; const m = (o.lepas ?? .12) * L, a0 = x[i] + this.r() * m - m * .3, b0 = x[i + 1] - this.r() * m + m * .3, md = (a0 + b0) / 2, bow = (o.bow || 0) * L + this.j(.6), P = (u, v) => [u * c - v * s, u * s + v * c]; this.garis([P(a0, y), P(md, y + bow), P(b0, y + this.j(.8))], w, a * (.7 + this.r() * .5), { pas: 1, am: .4, n: 5, diam: o.diam }); }
      } return this;
    }
    asap(x, y, rx, ry, a) { const g = this.g; g.save(); g.translate(x, y); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, rx); q.addColorStop(0, `rgba(${this.ink},${a})`); q.addColorStop(.6, `rgba(${this.ink},${a * .45})`); q.addColorStop(1, `rgba(${this.ink},0)`); g.fillStyle = q; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); return this; }
    isi(poly, a) { const g = this.g; g.fillStyle = `rgba(${this.ink},${a})`; g.beginPath(); poly.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); return this; }
    /* rambut: berkas garis dari kurva A menuju kurva B */
    helai(A, B, n, w, a, o = {}) { const at = (c, t) => { const f = t * (c.length - 1), i = Math.min(c.length - 2, f | 0), u = f - i; return [c[i][0] + (c[i + 1][0] - c[i][0]) * u, c[i][1] + (c[i + 1][1] - c[i][1]) * u]; }; const M = o.tengah; for (let i = 0; i < n; i++) { const t = clamp((i + this.r()) / n, 0, 1), p = at(A, t), q = at(B, clamp(t + this.j(o.acak ?? .04), 0, 1)), l = 1 - this.r() * (o.potong ?? .25), e = [p[0] + (q[0] - p[0]) * l, p[1] + (q[1] - p[1]) * l], m = M ? at(M, t) : [(p[0] + e[0]) / 2 + this.j(3), (p[1] + e[1]) / 2 + this.j(3)]; this.garis([p, [m[0] + this.j(2), m[1] + this.j(2)], e], w * (.5 + this.r() * .8), a * (.5 + this.r() * .7), { pas: 1, am: .3, n: 8, diam: i % 3 }); } return this; }
    akhir(k = .3) { const g = this.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = k; g.fillStyle = g.createPattern(butir(), 'repeat'); g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
  }

  /* ---------- kepala ---------- */
  /* t pelipis, c tulang pipi, j rahang, d dagu (setengah lebar), y dagu */
  const KP = [[86, 91, 73, 30, 434], [97, 108, 95, 46, 408], [95, 99, 99, 62, 416], [106, 99, 64, 14, 432], [88, 97, 61, 27, 438], [78, 95, 112, 60, 414]];
  function kontur(v) { const [t, c, j, d, y] = KP[v]; const kn = [[200 + t * .72, 88], [200 + t, 150], [200 + t * 1.02, 195], [200 + c, 250], [200 + (c * .55 + j * .45), 300], [200 + j, y - 78], [200 + (j + d) / 2 + (v === 2 ? 14 : 2), y - 30], [200 + d, y - 6], [200, y]]; const kr = kn.map(p => [400 - p[0], p[1]]).reverse(); return { kn, kr, atas: [[200 - t * .72, 88], [200 - t * .38, 70], [200, 64], [200 + t * .38, 70], [200 + t * .72, 88]], c, t, j, d, y }; }
  const polyKepala = v => { const k = kontur(v); return lengkung([...k.atas, ...k.kn.slice(1), ...k.kr.slice(1), k.atas[0]], 6); };
  function kepala(p, v) {
    const k = kontur(v), y = k.y; p.garis(k.atas, 1.3, .32); p.garis(k.kn, 2.4, .85); p.garis(k.kr, 2.6, .9);
    // bayangan sisi kiri wajah, bawah tulang pipi, dan leher
    const s = k.kr.slice(1, 8), dalam = s.map((q, i) => [q[0] + [12, 26, 30, 26, 24, 20, 12][i], q[1]]).reverse(); p.arsir([...s, ...dalam], -1.05, 5.4, 1, .34); p.arsir([...s.slice(0, 5), ...dalam.slice(2)], -.6, 7, .9, .22);
    p.g.save(); p.g.beginPath(); polyKepala(v).forEach((q, i) => i ? p.g.lineTo(...q) : p.g.moveTo(...q)); p.g.clip(); p.asap(200 - k.c, 250, 44, 150, .3); p.asap(200 + k.c + 6, 280, 26, 120, .2); p.asap(200, y + 6, 70, 34, .3); p.g.restore();
    const cek = v === 4 ? 1 : v === 0 || v === 3 ? .45 : .2; for (const m of [-1, 1]) { const X = u => 200 + m * u; p.arsir([[X(k.c - 8), 278], [X(k.c - 34), 296], [X(k.j * .62), 352], [X(k.j - 4), 344]], m * 1.1, 5, 1, .42 * cek + .08); if (cek > .8) { p.asap(X(k.c - 34), 318, 19, 36, .36); p.garis([[X(k.c - 6), 272], [X(k.c - 30), 290], [X(k.c - 40), 318]], 1.5, .5); } }
    p.garis([[200 - k.d * .5, y - 16], [200, y - 11], [200 + k.d * .5, y - 16]], 1.1, .32); p.asap(200, y - 24, 18, 7, .16);
    for (const m of [-1, 1]) p.garis([[200 + m * (k.j * .62), y - 34], [200 + m * (k.j * .58), y + 24], [200 + m * (k.j * .7), y + 58]], 1.8, .6); p.arsir([[200 - k.j * .58, y - 22], [200, y + 4], [200 + k.j * .58, y - 22], [200 + k.j * .5, y + 40], [200 - k.j * .5, y + 40]], -.5, 4.6, 1.1, .46); p.arsir([[200 - k.j * .55, y - 18], [200, y + 3], [200 + k.j * .55, y - 18], [200 + k.j * .3, y + 14], [200 - k.j * .3, y + 14]], .7, 5, 1, .4);
    p.garis([[150, 150], [200, 144], [250, 150]], .8, .14);
  }

  /* ---------- rambut ---------- */
  function rambut(p, v, kv = 0) {
    const [t] = KP[kv], T = t * 1.02, L = 200 - T, X = 200 + T, puncak = [[L - 2, 172], [L + 2, 120], [200 - t * .6, 74], [200, 56], [200 + t * .6, 74], [X - 2, 120], [X + 2, 172]], alis = (a, b, c) => [[L + 4, a], [200 - t * .55, b], [200, c], [200 + t * .55, b], [X - 4, a]];
    if (v === 0) { const g = alis(168, 122, 112); p.isi(lengkung([...puncak, ...g.slice().reverse()], 6), .42); p.helai(puncak, g, 230, 1.5, .85, { potong: .5 }); for (let i = 0; i < 90; i++) { const a = Math.PI * (1 + p.r()), q = [200 + Math.cos(a) * (T + 1), 158 + Math.sin(a) * 100]; if (q[1] < 170) p.garis([q, [q[0] + Math.cos(a) * 6 + p.j(2), q[1] + Math.sin(a) * 6]], 1.1, .7, { pas: 1, n: 2, diam: 1 }); } }
    if (v === 1) { const g = [[L + 4, 178], [200 - t * .72, 128], [200 - t * .3, 100], [200 + t * .4, 112], [X - 8, 142], [X - 2, 182]], a = [[L - 5, 170], [L - 2, 116], [200 - t * .62, 66], [200 + 4, 44], [200 + t * .7, 62], [X + 4, 112], [X + 5, 176]]; p.isi(lengkung([...a, ...g.slice().reverse()], 6), .72); const bel = [[200 - t * .42, 62], [200 - t * .34, 80], [200 - t * .3, 100]]; p.helai([[200 - t * .42, 60], [200 - t * .36, 78], [200 - t * .3, 98]], [[X + 4, 116], [X + 2, 146], [X - 2, 180]], 85, 1.8, .95, { tengah: [[200 + t * .3, 48], [200 + t * .35, 76], [200 + t * .4, 108]], potong: .1 }); p.helai([[200 - t * .42, 60], [200 - t * .34, 90]], [[L - 4, 118], [L + 2, 176]], 42, 1.7, .9, { potong: .1 }); p.g.save(); p.g.globalCompositeOperation = 'destination-out'; p.garis(bel, 2.6, .9); p.garis([[200, 66], [200 + t * .4, 70], [200 + t * .78, 104]], 3.4, .5, { am: 2 }); p.garis([[200 + 6, 78], [200 + t * .42, 84], [200 + t * .74, 116]], 2, .4, { am: 2 }); p.g.restore(); p.garis(g, 1.6, .7); }
    if (v === 2 || v === 5) { // rambut panjang: ujungnya compang-camping, bukan terpotong rata
      const K = Math.max(T, KP[kv][1] - 2), lep = v === 2, luar = lep ? 20 : 15, bw = lep ? 396 : 440, dl = lep ? 12 : 13;
      for (const m of [-1, 1]) { const x = u => 200 + m * u, md = [[x(K * .6), 146], [x(K - 1), 180], [x(K + luar - 3), 214]], ujung = []; for (let i = 0; i <= 9; i++) ujung.push([x(K + luar + 2 - (luar + dl + 2) * i / 9), bw - 34 + (i % 2 ? 34 : -14) + p.j(12)]);
        p.isi([...lengkung([[x(0), 54], [x(T * .6), 60], [x(T + 8), 116], [x(K + luar), 220], [x(K + luar + 2), bw - 60]], 6), ...ujung, ...lengkung([[x(K - dl), bw - 60], [x(K - 4), 260], [x(K - 4), 196], [x(T * .62), 126], [x(3), 84]], 6)], .74);
        p.helai([[x(4), 58], [x(T * .6), 66], [x(T + 6), 118]], [[x(K - dl), bw - 6], [x(K + 4), bw + 14], [x(K + luar), bw - 6]], 110, 1.9, .95, { tengah: md, potong: .14, acak: .1 });
        if (lep) { p.helai([[x(T * .1), 66], [x(T * .45), 84]], [[x(T * .3), 214], [x(T * .66), 306]], 13, 1.4, .8, { potong: .35, acak: .4 }); p.helai([[x(T * .5), 90], [x(T * .8), 110]], [[x(T * .72), 300], [x(K - 4), 372]], 12, 1.5, .85, { potong: .2, acak: .3 }); }
        p.g.save(); p.g.globalCompositeOperation = 'destination-out'; p.garis([[x(T * .4), 74], [x(T + 1), 134], [x(K + 5), 230]], 3, .4, { am: 3 }); p.garis([[x(T * .55), 72], [x(T + 5), 140], [x(K + 9), 300]], 2, .3, { am: 3 }); p.g.restore(); } p.garis([[200, 54], [200 + p.j(1), 88]], 1.2, .6); }
    if (v === 3) { const a = lengkung([[L - 14, 190], [L - 20, 130], [200 - t * .8, 56], [200, 26], [200 + t * .8, 56], [X + 20, 130], [X + 14, 190], [X - 6, 178], [X - 10, 142], [200 + t * .5, 116], [200, 108], [200 - t * .5, 116], [L + 10, 142], [L + 6, 178]], 6); p.isi(a, .66); for (let i = 0; i < 430; i++) { const an = Math.PI * (.93 + 1.14 * p.r()), rr = .66 + .52 * Math.sqrt(p.r()), x = 200 + Math.cos(an) * (T + 8) * rr * 1.06, y = 162 + Math.sin(an) * 122 * rr; if (y > 192 || (y > 118 && Math.abs(x - 200) < T - 22)) continue; const q = 4 + p.r() * 6, s = p.r() * 6, c = []; for (let k = 0; k < 7; k++) c.push([x + Math.cos(s + k * .9) * q, y + Math.sin(s + k * .9) * q * .9]); p.garis(c, 1.5, .8, { pas: 1, n: 3, diam: i % 4 }); } }
    if (v === 4) { for (const m of [-1, 1]) { const x = u => 200 + m * u; p.isi(lengkung([[x(T + 5), 122], [x(T - 8), 112], [x(T - 18), 140], [x(T - 12), 186], [x(T + 4), 214], [x(T + 7), 160]], 5), .5); p.helai([[x(T - 14), 112], [x(T - 18), 140], [x(T - 12), 182]], [[x(T + 6), 126], [x(T + 8), 164], [x(T + 4), 214]], 46, 1.4, .8, { potong: .15 }); } p.helai([[200 - t * .5, 80], [200 + t * .3, 68]], [[200 - t * .2, 66], [200 + t * .8, 104]], 11, .9, .5, { potong: .2 }); p.garis([[200 - t * .5, 112], [200, 106], [200 + t * .5, 112]], .8, .25); p.asap(200 + 14, 96, 30, 12, .1); }
    if (v === 6) { const g = alis(170, 116, 104); p.isi(lengkung([[178, 40], [186, 16], [214, 14], [226, 38], [214, 56], [188, 56]], 6), .72); for (let i = 0; i < 16; i++) p.garis([[180 + i * 2.6, 48 - p.r() * 10], [200 + p.j(12), 20 + p.r() * 10], [222 - i * 1.4, 46]], 1.4, .8, { pas: 1, diam: 1 }); p.isi(lengkung([...puncak, ...g.slice().reverse()], 6), .6); p.helai(g, [[196, 56], [200, 52], [204, 56]], 130, 1.6, .9, { tengah: [[L + 2, 118], [200 - t * .5, 84], [200, 78], [200 + t * .5, 84], [X - 2, 118]], potong: .08 }); p.garis(g, 1.4, .6); }
    if (v === 7) { const b = [[L - 2, 204], [L + 16, 206], [200 - t * .4, 200], [200, 204], [200 + t * .4, 199], [X - 16, 206], [X + 2, 204]]; p.isi(lengkung([[L - 10, 300], [L - 10, 140], [200 - t * .6, 62], [200, 44], [200 + t * .6, 62], [X + 10, 140], [X + 10, 300], [X - 6, 296], [X - 10, 206], [200, 200], [L + 10, 206], [L + 6, 296]], 6), .66); p.helai([[200 - t * .5, 58], [200, 48], [200 + t * .5, 58]], b, 130, 1.8, .92, { tengah: [[L + 6, 120], [200 - t * .3, 120], [200 + t * .3, 120], [X - 6, 120]], potong: .1 }); for (const m of [-1, 1]) p.helai([[200 + m * (T - 4), 130], [200 + m * (T + 6), 150]], [[200 + m * (T - 6), 300], [200 + m * (T + 11), 304]], 26, 1.7, .9, { potong: .1 }); }
  }

  /* ---------- mata ---------- */
  const MT = [ // jarak, lebar, buka atas, buka bawah, miring ujung luar, iris, alis naik, tebal alis
    { d: 44, w: 44, u: 6, l: 3.5, t: -5, i: 8, by: 26, bt: 3.6, bm: -3 }, { d: 46, w: 48, u: 19, l: 15, t: 0, i: 8.5, by: 38, bt: 2.4, bm: -7 }, { d: 45, w: 48, u: 11, l: 7, t: 11, i: 10, by: 27, bt: 3.2, bm: 8 }, { d: 44, w: 42, u: 11, l: 8, t: 2, i: 9, by: 25, bt: 3.4, bm: 2 }, { d: 29, w: 33, u: 9, l: 6, t: 0, i: 8, by: 22, bt: 5, bm: -4 }, { d: 59, w: 42, u: 12, l: 8, t: -2, i: 9.5, by: 30, bt: 2.4, bm: 1 }];
  function mata(p, v, o = {}) {
    const m = MT[v], y0 = 238, gx = o.gx || 0, gy = o.gy || 0, buta = o.tutup;
    for (const s of [-1, 1]) {
      const cx = 200 + s * m.d, inX = cx - s * m.w / 2, ouX = cx + s * m.w / 2, iy = y0 + 2, oy = y0 + m.t;
      if (v === 3) { p.asap(cx, y0 + 4, 40, 32, .62); p.asap(cx, y0 + 12, 30, 20, .4); } else p.asap(cx - s * 4, y0 - m.u - 5, m.w * .62, 11, .24);
      const at = lengkung([[inX, iy], [cx - s * m.w * .24, y0 - m.u * .86], [cx + s * m.w * .06, y0 - m.u], [cx + s * m.w * .32, y0 - m.u * .62 + m.t * .5], [ouX, oy]], 6), bw = lengkung([[inX, iy], [cx - s * m.w * .16, y0 + m.l * .8], [cx + s * m.w * .18, y0 + m.l + m.t * .3], [ouX, oy]], 6);
      if (buta) { p.garis(bw, 2.4, .85); for (let i = 0; i < 7; i++) { const q = bw[2 + i * 2]; if (q) p.garis([q, [q[0] + s * 1.5, q[1] + 5]], 1, .6, { pas: 1, n: 2 }); } }
      else {
        const g = p.g; g.save(); g.beginPath(); at.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); bw.slice().reverse().forEach(q => g.lineTo(...q)); g.closePath(); g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .92; g.fill(); g.restore(); g.clip();
        const ix = cx + gx * m.w * .27 + (v === 5 ? s * 2 : 0), jy = y0 + (v === 1 ? 1 : -.5) + gy * 5; p.asap(cx, y0 - m.u + 2, m.w * .6, 7, .42);
        g.fillStyle = `rgba(${p.ink},.62)`; g.beginPath(); g.arc(ix, jy, m.i, 0, TAU); g.fill(); g.strokeStyle = `rgba(${p.ink},.95)`; g.lineWidth = 1.8; g.stroke(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + p.j(.1); p.garis([[ix + Math.cos(a) * m.i * .4, jy + Math.sin(a) * m.i * .4], [ix + Math.cos(a) * m.i, jy + Math.sin(a) * m.i]], .8, .5, { pas: 1, n: 2, diam: 1 }); }
        g.fillStyle = `rgba(${p.ink},1)`; g.beginPath(); g.arc(ix, jy, m.i * (v === 1 ? .3 : .52), 0, TAU); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(ix - 2.6, jy - 3, 1.9, 0, TAU); g.fill(); g.restore();
        if (v === 1) for (let i = 0; i < 6; i++) { const a = (s > 0 ? Math.PI : 0) + p.j(1.1); p.garis([[cx + Math.cos(a) * 21, y0 + 2 + Math.sin(a) * 9], [cx + Math.cos(a) * 14, y0 + 2 + Math.sin(a) * 7 + p.j(2)]], .5, .5, { pas: 1, n: 3, diam: 1 }); }
        p.garis(at, 3.1, .95, { n: 1, lurus: 1 }); p.garis(bw, 1.5, .62, { lurus: 1 }); for (let i = 0; i < 9; i++) { const q = at[8 + i * 2]; if (q) p.garis([q, [q[0] + s * (1.5 + i * .5), q[1] - 5 - p.r() * 2]], 1, .62, { pas: 1, n: 2, diam: 1 }); }
        p.garis(at.map(q => [q[0], q[1] - (v === 0 ? 4 : 6.5)]).slice(4, -2), 1.1, .42, { lurus: 1 });
      }
      if (v === 2 || v === 3) for (let i = 0; i < (v === 3 ? 4 : 2); i++) p.garis([[inX + s * 2, y0 + m.l + 7 + i * 5], [cx, y0 + m.l + 14 + i * 6], [ouX - s * 3, y0 + m.l + 7 + m.t * .7 + i * 5]], 1.2, .48 - i * .07);
      if (v === 3) p.arsir([[inX, y0 + 12], [cx, y0 + 22], [ouX, y0 + 13], [ouX - s * 4, y0 + 30], [cx, y0 + 38], [inX + s * 4, y0 + 28]], s * .9, 3.6, 1, .5);
      // alis
      const A = [[inX - s * 2, y0 - m.by + 3 + m.bm * -.5], [cx, y0 - m.by - 5], [ouX + s * 3, y0 - m.by + 3 + m.bm]]; p.helai(A, A.map(q => [q[0] + s * 8, q[1] - 6]), 34, m.bt * .55, .85, { potong: .3 }); p.garis(A, m.bt, .5);
    }
    if (v === 4) { p.garis([[196, 218], [195, 230], [197, 238]], 1.4, .55); p.garis([[204, 218], [205, 230], [203, 238]], 1.4, .5); }
  }

  /* ---------- hidung ---------- */
  function hidung(p, v) {
    const lub = (x, y, a, b, r = 0) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = `rgba(${p.ink},.9)`; g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, TAU); g.fill(); g.restore(); if (p.rec) p.rec.push(x, y); p.garis([[x - a, y + b * .4], [x, y - b], [x + a, y + b * .4]], 1.1, .6); };
    const D = [{ w: 33, y: 300, br: 9, tip: 13 }, { w: 18, y: 306, br: 5, tip: 6 }, { w: 22, y: 306, br: 8, tip: 9 }, { w: 34, y: 304, br: 9, tip: 21 }, { w: 21, y: 326, br: 7, tip: 9 }, { w: 24, y: 294, br: 7, tip: 11 }][v], w = D.w, y = D.y;
    if (v === 2) { p.garis([[208, 222], [213, 246], [222, 262], [206, 282], [204, y - 8]], 2.2, .82); p.garis([[193, 226], [197, 250], [206, 264], [194, 284]], 1.2, .42); p.arsir([[193, 226], [198, 252], [206, 264], [192, 288], [184, 260]], -1, 4, 1, .46); p.asap(214, 262, 11, 9, .3); }
    else { p.garis([[200 + D.br, 222], [200 + D.br * .8, 250], [200 + D.br * 1.1, y - 26]], v === 1 ? 2.1 : 1.3, v === 0 || v === 3 ? .28 : .6); p.arsir([[200 - D.br, 226], [200 - D.br * .6, y - 30], [200 - D.br * 1.5, y - 14], [200 - D.br * 2.6, y - 20], [200 - D.br * 2, 240]], -1.1, 4.4, 1, v === 0 ? .24 : .42); }
    const ox = v === 2 ? -3 : 0;
    p.garis([[200 - w + ox, y - 4], [200 - w - 2 + ox, y - 13], [200 - w * .72 + ox, y - 22]], 1.8, .72); p.garis([[200 + w + ox, y - 4], [200 + w + 2 + ox, y - 13], [200 + w * .72 + ox, y - 22]], 1.8, .72);
    if (v === 5) { lub(200 - w * .42, y - 3, 7.6, 6.2, .35); lub(200 + w * .42, y - 3, 7.6, 6.2, -.35); p.garis([[200 - w, y - 4], [200 - w * .5, y + 5], [200, y + 6], [200 + w * .5, y + 5], [200 + w, y - 4]], 1.9, .8); p.garis([[190, y - 24], [200, y - 28], [210, y - 24]], 1.5, .5); }
    else { lub(200 - w * .52 + ox, y - 1, w * .23, 3.4, .25); lub(200 + w * .52 + ox, y - 1, w * .23, 3.4, -.25); p.garis([[200 - w + ox, y - 4], [200 - w * .6 + ox, y + 2], [200 - w * .25 + ox, y + (v === 4 ? 9 : 4)], [200 + ox, y + (v === 4 ? 14 : 7)], [200 + w * .25 + ox, y + (v === 4 ? 9 : 4)], [200 + w * .6 + ox, y + 2], [200 + w + ox, y - 4]], 2, .85); }
    if (v === 3) { p.garis([[182, y - 6], [180, y - 22], [200, y - 33], [220, y - 22], [218, y - 6]], 1.3, .45); p.asap(200, y - 2, 25, 11, .34); p.arsir([[184, y - 6], [200, y + 6], [216, y - 6], [210, y - 13], [190, y - 13]], .4, 3.6, 1, .4); }
    p.asap(200 + ox, y + 8, w * .95, 7, .3); p.arsir([[200 - w * .8 + ox, y + 5], [200 + w * .8 + ox, y + 5], [200 + w * .4 + ox, y + 14], [200 - w * .4 + ox, y + 14]], .3, 3.8, .9, .32);
  }

  /* ---------- mulut ---------- */
  function mulut(p, v, o = {}) {
    const y = 354, g = p.g;
    if (v === 0) { p.garis([[158, y], [180, y - 1.5], [200, y + .5], [222, y - 1.5], [242, y]], 2.8, .95); p.garis([[172, y - 6], [192, y - 9], [200, y - 7.5], [208, y - 9], [228, y - 6]], 1, .32); p.garis([[180, y + 10], [200, y + 13], [220, y + 10]], 1.2, .4); p.asap(200, y + 17, 24, 5, .22); for (const s of [-1, 1]) p.garis([[200 + s * 44, y - 4], [200 + s * 47, y + 3]], 1.4, .55); }
    if (v === 1) { const a = lengkung([[152, y], [174, y - 14], [192, y - 20], [200, y - 16], [208, y - 20], [226, y - 14], [248, y]], 6), b = lengkung([[248, y], [228, y + 17], [200, y + 23], [172, y + 17], [152, y]], 6); p.garis(a, 2, .8, { lurus: 1 }); p.garis(b, 2, .8, { lurus: 1 }); p.garis([[152, y], [178, y + 1], [200, y - 2], [222, y + 1], [248, y]], 2.8, .95); p.arsir([...a, [226, y - 1], [200, y - 2], [174, y - 1]], 1.4, 3.2, 1, .55); p.arsir([[156, y + 2], [200, y + 1], [244, y + 2], ...b], 1.7, 4, 1, .4); p.asap(200, y + 29, 30, 6, .3); }
    if (v === 2) { p.garis([[156, y + 10], [180, y + 5], [202, y + 1], [226, y - 9], [250, y - 20]], 3, .95); p.garis([[176, y - 3], [196, y - 8], [214, y - 12], [236, y - 22]], 1.3, .42); p.garis([[176, y + 17], [200, y + 16], [226, y + 5]], 1.5, .5); p.garis([[250, y - 22], [258, y - 32], [260, y - 44]], 1.8, .62); p.garis([[246, y - 12], [257, y - 20], [263, y - 32]], 1, .4); p.asap(251, y - 20, 9, 9, .4); p.asap(198, y + 21, 24, 5, .24); }
    if (v === 3) { const at = lengkung([[126, y - 24], [156, y - 8], [200, y - 3], [244, y - 8], [274, y - 24]], 7), bw = lengkung([[274, y - 24], [246, y + 14], [200, y + 27], [154, y + 14], [126, y - 24]], 7); p.isi([...at, ...bw], .92); g.save(); g.beginPath(); [...at, ...bw].forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.clip(); g.globalCompositeOperation = 'destination-out'; for (let i = -7; i <= 7; i++) { const x = 200 + i * 10.2 + p.j(.8), c = Math.abs(i) / 7, yy = y - 4 - c * c * 15; g.globalAlpha = .93; g.fillRect(x - 4.5, yy, 9, 12 - c * 3 + p.j(1)); g.fillRect(x - 4.2 + p.j(1), yy + 15 + (1 - c) * 5, 8.4, 12); } g.restore(); p.garis(at, 2.6, .95, { lurus: 1 }); p.garis(bw, 2.8, .95, { lurus: 1 }); for (const s of [-1, 1]) { p.garis([[200 + s * 72, y - 34], [200 + s * 79, y - 22], [200 + s * 75, y - 10]], 1.9, .7); p.garis([[200 + s * 42, y - 48], [200 + s * 70, y - 38], [200 + s * 86, y - 12]], 1.3, .5); } p.asap(200, y + 33, 34, 7, .3); }
    if (v === 4) { p.garis([[154, y + 13], [172, y + 1], [200, y - 5], [228, y + 1], [246, y + 13]], 3, .95); p.garis([[176, y - 9], [192, y - 14], [200, y - 12], [208, y - 14], [224, y - 9]], 1.1, .4); p.garis([[178, y + 10], [200, y + 7], [222, y + 10]], 1.4, .45); for (const s of [-1, 1]) { p.garis([[200 + s * 47, y + 10], [200 + s * 53, y + 24], [200 + s * 50, y + 36]], 1.7, .62); p.asap(200 + s * 48, y + 16, 8, 8, .34); } p.asap(200, y + 17, 26, 6, .24); }
    if (v === 5) { const a = lengkung([[164, y - 2], [180, y - 18], [200, y - 21], [220, y - 18], [236, y - 2], [232, y + 24], [200, y + 38], [168, y + 24], [164, y - 2]], 6); p.isi(a, .95); g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .9; for (const [x, w, h] of [[176, 9, 11], [190, 8, 14], [214, 10, 12]]) { g.beginPath(); g.moveTo(x - w / 2, y - 18); g.lineTo(x + w / 2, y - 18); g.lineTo(x + w * .3, y - 18 + h); g.lineTo(x - w * .34, y - 17 + h); g.fill(); } for (const [x, w, h] of [[184, 8, 10], [206, 9, 9], [221, 7, 8]]) g.fillRect(x - w / 2, y + 30 - h, w, h); g.restore(); p.garis(a, 2.6, .92, { lurus: 1 }); p.garis([[158, y - 16], [150, y + 8], [156, y + 34]], 1.4, .5); p.garis([[242, y - 16], [250, y + 8], [244, y + 34]], 1.4, .5); p.asap(200, y + 44, 30, 7, .32); }
  }

  /* ---------- telinga ---------- */
  function telinga(p, v, kv = 0) {
    const c = KP[kv][1], S = [{ w: 40, h: 74, o: 10 }, { w: 17, h: 44, o: -4 }, { w: 24, h: 66, o: 0, lob: 40 }, { w: 27, h: 66, o: 2, tip: 24 }, { w: 27, h: 68, o: 2 }, { w: 36, h: 96, o: 2 }][v];
    for (const s of [-1, 1]) {
      const x = 200 + s * (c - 3), y = 212, w = S.w, h = S.h, X = u => x + s * u, sobek = v === 4 && s < 0;
      let a = [[X(0), y + 8], [X(w * .5 + S.o), y - 8 - (S.tip || 0) * .5], [X(w + S.o), y + h * .16], [X(w * .86 + S.o * .8), y + h * .5], [X(w * .5), y + h * .84], [X(w * .32), y + h + (S.lob || 0)], [X(0), y + h * .92]]; if (S.tip) a = [[X(0), y + 6], [X(w * .5), y - 10], [X(w * 1.05), y - S.tip - 6], [X(w), y + 18], [X(w * .8), y + h * .52], [X(w * .42), y + h * .88], [X(0), y + h * .92]];
      if (S.lob) a = [[X(0), y + 6], [X(w * .6), y - 8], [X(w), y + 14], [X(w * .8), y + 42], [X(w * .72), y + 66], [X(w * .8), y + 92], [X(w * .4), y + h + S.lob], [X(w * .05), y + 88], [X(0), y + 66]];
      const L = lengkung(a, 6); p.g.save(); p.g.globalCompositeOperation = 'destination-out'; p.g.beginPath(); L.forEach((q, i) => i ? p.g.lineTo(...q) : p.g.moveTo(...q)); p.g.fill(); p.g.restore();
      if (sobek) { p.garis([[X(0), y + 6], [X(w * .5), y - 8], [X(w * .8), y + 2], [X(w * .55), y + 14], [X(w * .9), y + 20], [X(w * .4), y + 32], [X(w * .82), y + 42], [X(w * .5), y + h * .84], [X(w * .2), y + h], [X(0), y + h * .9]], 2.4, .9, { n: 3 }); p.arsir([[X(w * .5), y - 6], [X(w * .8), y + 2], [X(w * .9), y + 20], [X(w * .82), y + 42], [X(w * .3), y + 40], [X(w * .25), y + 8]], s * .7, 3, 1.1, .7); p.asap(X(w * .6), y + 20, 15, 20, .4); continue; }
      p.garis(L, 2.3, .88, { lurus: 1 }); p.garis([[X(w * .18), y + 12], [X(w * .55 + S.o * .6), y + 3], [X(w * .74 + S.o * .7), y + h * .22], [X(w * .58 + S.o * .4), y + h * .5]], 1.3, .55); p.garis([[X(w * .12), y + h * .32], [X(w * .4), y + h * .42], [X(w * .26), y + h * .66]], 1.4, .6); p.asap(X(w * .28), y + h * .46, w * .34, h * .16, .5); p.arsir([[X(2), y + 14], [X(w * .5), y + 10], [X(w * .55), y + h * .55], [X(3), y + h * .7]], s * 1.2, 4.4, .9, .34);
      if (S.lob) p.arsir([[X(3), y + 68], [X(w * .66), y + 66], [X(w * .72), y + 92], [X(w * .4), y + h + S.lob - 5], [X(3), y + 86]], s * 1.3, 4.5, .9, .3);
    }
  }

  /* ---------- tanda khusus ---------- */
  function tanda(p, v, kv = 0) {
    const c = KP[kv][1];
    if (v === 1) { const g = p.g; for (const [x, y, r] of [[252, 318, 5.6], [257, 313, 1.4]]) { g.fillStyle = `rgba(${p.ink},.95)`; g.beginPath(); g.ellipse(x, y, r, r * .9, .3, 0, TAU); g.fill(); } for (let i = 0; i < 9; i++) if (p.rec) p.rec.push(252 + p.j(5), 318 + p.j(5)); p.asap(252, 320, 13, 11, .4); p.garis([[252, 314], [256, 304], [262, 298]], .8, .7, { pas: 1 }); }
    if (v === 2) { const s = [[146, 186], [152, 214], [148, 246], [140, 282], [146, 312], [138, 338]]; p.garis(s, 3, .9); p.garis(s.map(q => [q[0] + 5, q[1] + 1]), 1.3, .5); for (let i = 0; i < 9; i++) { const y = 194 + i * 16, x = [147, 151, 150, 148, 144, 141, 143, 145, 141][i]; p.garis([[x - 9, y + p.j(2)], [x + 10, y + 3 + p.j(2)]], 1.4, .72, { n: 3 }); } p.asap(147, 262, 13, 74, .28); }
    if (v === 3) { for (const s of [-1, 1]) { p.isi(lengkung([[200 + s * 2, 322], [200 + s * 24, 324], [200 + s * 52, 344], [200 + s * 30, 340], [200 + s * 3, 340]], 5), .5); p.helai([[200 + s * 2, 319], [200 + s * 20, 320], [200 + s * 34, 326]], [[200 + s * 6, 341], [200 + s * 36, 342], [200 + s * 57, 349]], 46, 1.7, .95, { potong: .1 }); } }
    if (v === 4) { for (const s of [-1, 1]) { const x = 200 + s * 46, o = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU; o.push([x + Math.cos(a) * 35 * (1 + .06 * Math.cos(4 * a)), 240 + Math.sin(a) * 28]); } p.garis(o, 3.4, .95, { lurus: 1, rata: 1 }); p.garis([[200 + s * 80, 232], [200 + s * (c - 2), 224]], 2.8, .9); p.garis([[x - 18, 224], [x - 6, 216]], 1.2, .35); p.garis([[x - 20, 236], [x + 4, 217]], 1.2, .28); } p.garis([[189, 236], [200, 230], [211, 236]], 3, .95); }
    if (v === 5) { for (let i = 0; i < 4; i++) p.garis([[150 + i * 3, 148 + i * 13], [178, 142 + i * 13], [200, 146 + i * 13], [224, 141 + i * 13], [250 - i * 3, 148 + i * 13]], 1.5, .55); for (const s of [-1, 1]) { const x = u => 200 + s * u; p.garis([[x(30), 296], [x(46), 318], [x(53), 346], [x(50), 372]], 2, .7); p.garis([[x(40), 302], [x(58), 326], [x(62), 352]], 1.1, .4); for (let i = 0; i < 4; i++) p.garis([[x(70), 236 + i * 6], [x(88), 228 + i * 11]], 1.1, .5, { n: 4 }); for (let i = 0; i < 3; i++) p.garis([[x(c - 34 + i * 9), 300 + i * 6], [x(c - 30 + i * 8), 330], [x(c - 40 + i * 8), 356 - i * 4]], 1, .38); } p.arsir([[150, 146], [250, 146], [246, 194], [154, 194]], .1, 9, .8, .2); }
  }
  const GAMBAR = { kepala, rambut, mata, hidung, mulut, telinga, tanda };

  /* ---------- lapisan (disimpan agar tidak digambar ulang) ---------- */
  const simpan = new Map();
  function lapis(b, v, kv = 0, seed = 1, o = {}) {
    if (b === 'kepala' || b === 'mata' || b === 'hidung' || b === 'mulut') kv = 0; const id = [b, v, kv, seed, o.gx || 0, o.gy || 0, o.tutup ? 1 : 0].join(); let c = simpan.get(id); if (c) return c;
    if (simpan.size > 84) simpan.delete(simpan.keys().next().value); c = kanvas(W * SK, H * SK); const cg = c.getContext('2d'); cg.scale(SK, SK); const p = new Pensil(cg, seed * 31 + v * 7 + b.length, { rec: [] }); GAMBAR[b](p, v, b === 'mata' || b === 'mulut' ? o : kv); p.akhir(.3); c.titik = p.rec; simpan.set(id, c); return c;
  }
  const URUT = ['telinga', 'kepala', 'tanda', 'hidung', 'mulut', 'mata', 'rambut'];
  /* w: {kepala:0,...}; bagian bernilai null tidak digambar. o: hapus {mata:1}, coret {mata:1}, isi warna kertas */
  function gambar(g, w, o = {}) {
    const kv = w.kepala ?? 0, seed = o.seed || 1; if (o.isi) { g.fillStyle = o.isi; g.beginPath(); polyKepala(kv).forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); const k = kontur(kv); g.fillRect(200 - k.j * .62, k.y - 40, k.j * 1.24, 96); }
    for (const b of URUT) { if (w[b] === undefined || w[b] === null || (o.hapus && o.hapus[b])) continue; if (b === 'tanda' && w[b] === 4) continue; g.drawImage(lapis(b, w[b], kv, seed, o), 0, 0, W, H); }
    if (w.tanda === 4 && !(o.hapus && o.hapus.tanda)) g.drawImage(lapis('tanda', 4, kv, seed, o), 0, 0, W, H); if (o.coret) for (const b in o.coret) if (o.coret[b]) coretan(g, b, kv, seed);
  }
  /* bagian yang digambar salah: dicoret habis, tidak berfungsi */
  function coretan(g, b, kv, seed) {
    const p = new Pensil(g, seed * 17 + b.length), c = KP[kv][1], T = { mata: [[154, 240, 40, 22], [246, 240, 40, 22]], telinga: [[200 - c - 8, 246, 22, 36], [200 + c + 8, 246, 22, 36]], hidung: [[200, 288, 34, 32]], mulut: [[200, 354, 62, 24]] }[b];
    for (const [x, y, rx, ry] of T) for (let k = 0; k < 3; k++) { const q = []; for (let i = 0; i < 26; i++) q.push([x + (i % 2 ? 1 : -1) * rx * (.72 + p.r() * .4), y - ry + ry * 2 * i / 25 + p.j(5)]); p.garis(q, 3, .92, { pas: 1, n: 4 }); }
  }
  function sampul(b, v, kv, w, h) { const c = kanvas(w, h), g = c.getContext('2d'), [x, y, a, d] = POTONG[b], s = Math.min(w / a, h / d); g.translate((w - a * s) / 2, (h - d * s) / 2); g.scale(s, s); g.translate(-x, -y); if (b !== 'kepala') { g.globalAlpha = .16; g.drawImage(lapis('kepala', kv), 0, 0, W, H); g.globalAlpha = 1; } g.drawImage(lapis(b, v, kv), 0, 0, W, H); return c; }
  const cocok = (a, b) => BAGIAN.reduce((n, k) => n + (a[k] === b[k] ? 1 : 0), 0);
  return { W, H, BAGIAN, INDRA, NAMA, POTONG, URUT, Pensil, rng, kanvas, lengkung, lapis, gambar, coretan, sampul, polyKepala, kontur, cocok, bersih() { simpan.clear(); } };
})();
