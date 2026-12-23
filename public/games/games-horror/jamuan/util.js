/* JAMUAN - alat dasar: matematika, acak berbiji, dan penjadwal adegan */
'use strict';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4;
const PI = Math.PI, TAU = PI * 2;
const jepit = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const campur = (a, b, t) => a + (b - a) * t;
const halus = (a, b, x) => { const t = jepit((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const gaus = (x, s) => Math.exp(-(x * x) / (2 * s * s));
/* mendekati sasaran dengan laju tetap, tidak tergantung jumlah gambar per detik */
const dekati = (a, b, laju, dt) => b + (a - b) * Math.exp(-laju * dt);
const sudutPendek = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };

function pengacak(biji) {
  let s = biji >>> 0;
  const f = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.antara = (a, b) => a + (b - a) * f();
  f.bulat = (a, b) => Math.floor(f.antara(a, b + 1));
  f.pilih = d => d[Math.floor(f() * d.length)];
  f.kocok = d => { const r = d.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  return f;
}

/* ---------- Penjadwal adegan ----------
   Setiap adegan adalah generator.  yield angka = tunggu sekian detik;
   yield fungsi = tunggu sampai fungsi bernilai benar; yield kosong = tunggu satu langkah.
   Karena memakai waktu permainan, jeda dan percepatan uji berjalan sama persis. */
class Penjadwal {
  constructor() { this.t = 0; this.daftar = []; }
  jalan(gen, nama = '') { const j = { gen, tunggu: 0, sampai: null, selesai: false, nama }; this.daftar.push(j); this._maju(j, 0); return j; }
  nanti(dt, f) { return this.jalan((function* () { yield dt; f(); })(), 'nanti'); }
  henti(j) { if (j) { j.selesai = true; try { j.gen.return(); } catch (e) { /* generator sedang berjalan */ } } }
  /* satu adegan yang galat tidak boleh membekukan seluruh permainan */
  _cek(j) { try { return j.sampai(); } catch (e) { this._galat(j, e); return false; } }
  _galat(j, e) { j.selesai = true; console.error('adegan ' + (j.nama || '?') + ': ' + (e && e.stack || e)); if (Penjadwal.padaGalat) Penjadwal.padaGalat(j); }
  bersih() { for (const j of this.daftar) j.selesai = true; this.daftar = []; }
  _maju(j) {
    for (let n = 0; n < 200; n++) {
      if (j.selesai) return;
      let r; try { r = j.gen.next(); } catch (e) { this._galat(j, e); return; }
      if (r.done) { j.selesai = true; return; }
      const v = r.value;
      if (typeof v === 'number') { j.tunggu += v; if (j.tunggu > 0) return; }
      else if (typeof v === 'function') { j.sampai = v; if (!this._cek(j)) return; j.sampai = null; }
      else return;
    }
  }
  langkah(dt) {
    this.t += dt;
    const d = this.daftar.slice();
    for (const j of d) {
      if (j.selesai) continue;
      if (j.sampai) { if (!this._cek(j)) continue; j.sampai = null; j.tunggu = 0; this._maju(j); continue; }
      if (j.tunggu > 0) { j.tunggu -= dt; if (j.tunggu > 0) continue; }
      this._maju(j);
      if (!j.selesai && j.tunggu < 0) j.tunggu = Math.max(j.tunggu, -0.2);
    }
    this.daftar = this.daftar.filter(j => !j.selesai);
  }
}

const $ = id => document.getElementById(id);
const buat = (tag, kelas, teks) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (teks !== undefined) e.textContent = teks; return e; };

/* gabungkan beberapa geometri menjadi satu (posisi, normal, uv, warna, indeks) */
function gabungGeo(daftar) {
  let nv = 0, ni = 0; const punyaUv = daftar.some(g => g.attributes.uv), punyaWarna = daftar.some(g => g.attributes.color);
  for (const g of daftar) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), uv = punyaUv ? new Float32Array(nv * 2) : null, w = punyaWarna ? new Float32Array(nv * 3).fill(1) : null, idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let ov = 0, oi = 0;
  for (const g of daftar) {
    if (!g.attributes.normal) g.computeVertexNormals();
    p.set(g.attributes.position.array, ov * 3); n.set(g.attributes.normal.array, ov * 3);
    if (uv && g.attributes.uv) uv.set(g.attributes.uv.array, ov * 2);
    if (w && g.attributes.color) w.set(g.attributes.color.array, ov * 3);
    const c = g.attributes.position.count;
    if (g.index) { for (let i = 0; i < g.index.count; i++) idx[oi + i] = g.index.array[i] + ov; oi += g.index.count; }
    else { for (let i = 0; i < c; i++) idx[oi + i] = ov + i; oi += c; }
    ov += c;
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.BufferAttribute(p, 3)); r.setAttribute('normal', new THREE.BufferAttribute(n, 3));
  if (uv) r.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (w) r.setAttribute('color', new THREE.BufferAttribute(w, 3));
  r.setIndex(new THREE.BufferAttribute(idx, 1));
  return r;
}
/* warnai seluruh titik sebuah geometri */
function warnaiGeo(g, r, gg, b) { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = r; a[i * 3 + 1] = gg; a[i * 3 + 2] = b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
const geserGeo = (g, x, y, z) => (g.translate(x, y, z), g);

/* permukaan putar dari daftar cincin elips: {y, w, d, x?, z?} */
function cincinGeo(cincin, seg, tutup = true) {
  const p = [], uv = [], idx = [], n = cincin.length;
  for (let i = 0; i < n; i++) { const c = cincin[i]; for (let j = 0; j <= seg; j++) { const a = j / seg * TAU; const e = c.e || 1; let sx = Math.sin(a), cz = Math.cos(a); if (e !== 1) { sx = Math.sign(sx) * Math.abs(sx) ** e; cz = Math.sign(cz) * Math.abs(cz) ** e; } p.push((c.x || 0) + sx * c.w, c.y, (c.z || 0) + cz * c.d); uv.push(j / seg * 2, c.v !== undefined ? c.v : c.y * 2); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  if (tutup) for (const [i, balik] of [[0, true], [n - 1, false]]) { const c = cincin[i], o = p.length / 3; p.push(c.x || 0, c.y, c.z || 0); uv.push(.5, .5); for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j; balik ? idx.push(o, a + 1, a) : idx.push(o, a, a + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  /* rapikan normal di sambungan kolom pertama dan terakhir */
  const N = g.attributes.normal; for (let i = 0; i < n; i++) { const a = i * (seg + 1), b = a + seg; const x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
