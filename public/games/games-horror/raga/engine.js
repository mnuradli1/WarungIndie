'use strict';
/* Mesin 3D perangkat lunak. Semua piksel dihitung CPU, jadi tidak butuh GPU / WebGL.
   Koordinat: x kanan, y atas, yaw 0 menghadap -z. Satuan meter. */
const Engine = (() => {
  const NEAR = 0.07;
  let il = 0, ph = 0, dz = 8; // il: hanya separuh baris dihitung tiap bingkai
  let W = 0, H = 0, FOC = 1, fov = 72;
  let canvas, g2, img, out, col, zb, lit, vg, mask, MW, MH, colAng;
  const tone = new Uint8Array(1024), attF = new Float32Array(1024), fogT = new Float32Array(1024);
  const noise = new Int8Array(8192);
  for (let i = 0; i < noise.length; i++) noise[i] = (Math.random() * 2 - 1) * 127;
  const BAY = [0, 4, 1, 5, 6, 2, 7, 3, 1, 5, 0, 4, 7, 3, 6, 2];
  const cam = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0, roll: 0 };
  let fx, fy, fz, rx, ry, rz, ux, uy, uz;
  const stats = { tris: 0, ms: 0 }, rek = [];
  let ZO = false, noRek = false, SZ = null, terang = 1, attReach = 1, attFog = 0, paksaCPU = false, lastGPU = false;

  function init(cv) { canvas = cv; g2 = cv.getContext('2d', { alpha: false }); setTone(1); setAtt(1, 0.0); }

  function resize(w, h) {
    W = w; H = h; canvas.width = W; canvas.height = H;
    img = g2.createImageData(W, H);
    out = new Uint32Array(img.data.buffer);
    col = new Uint32Array(W * H); zb = new Float32Array(W * H); lit = new Uint16Array(W * H); vg = new Float32Array(W * H);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const a = x / W * 2 - 1, b = y / H * 2 - 1, d = (a * a + b * b) * 0.62; vg[i] = Math.min(1, d * d * 1.15); }
    MW = (W * 1.5) | 0; MH = (H * 1.5) | 0; mask = new Float32Array(MW * MH);
    shade(); setFov(fov);
  }
  function shade() {
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const d = Math.hypot(x - MW / 2, y - MH / 2) / H;
      if (mk === 'lentera') { const b = (y - MH / 2) / H; mask[y * MW + x] = Math.max(0.16, 1.02 - d * d * 0.95 + b * 0.16); continue; }
      if (mk === 'ir') { mask[y * MW + x] = Math.max(0.1, 1 - d * d * 1.05); continue; }
      let v = d < 0.2 ? 1 : d < 0.5 ? 1 - (d - 0.2) / 0.3 * 0.72 : d < 0.72 ? 0.28 * (1 - (d - 0.5) / 0.22) : 0;
      v += 0.09 * Math.exp(-Math.pow((d - 0.43) / 0.03, 2));
      mask[y * MW + x] = v + 0.025;
    }
  }
  /* bentuk cahaya pemain: 'senter' menyorot, 'lentera' menyebar, 'ir' lampu kamera */
  let mk = 'senter'; function setMask(k) { mk = k; if (W) shade(); }
  function setFov(f) {
    fov = f; FOC = (H / 2) / Math.tan(f * Math.PI / 360); if (W < H) FOC = Math.min(FOC, W / 2 / Math.tan(f * .8 * Math.PI / 360));
    colAng = new Float32Array(W);
    for (let x = 0; x < W; x++) colAng[x] = Math.atan((x - W / 2) / FOC);
  }
  function setTone(b) {
    terang = b;
    for (let i = 0; i < 1024; i++) {
      const v = Math.pow(Math.min(1, i / 300), 1 / (0.92 + 0.28 * b)) * 262 * (0.86 + 0.14 * b);
      tone[i] = Math.min(255, v);
    }
  }
  /* reach: jangkauan senter; fog: kepadatan kabut per meter */
  function setAtt(reach, fog) {
    attReach = reach || 1; attFog = fog || 0;
    for (let i = 0; i < 1024; i++) {
      const z = i / 16;
      attF[i] = 1.55 / (1 + 0.10 * z / attReach + 0.075 * z * z / (attReach * attReach));
      fogT[i] = 1 - Math.exp(-z * attFog);
    }
  }

  /* ---------- tekstur ---------- */
  function tex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    draw(g, w, h);
    return fromCanvas(c, g);
  }
  function fromCanvas(c, g) {
    const w = c.width, h = c.height;
    let d = new Uint32Array(g.getImageData(0, 0, w, h).data.buffer.slice(0)), cut = false;
    for (let i = 0; i < d.length; i++) if ((d[i] >>> 24) < 128) { d[i] = 0; cut = true; } else d[i] |= 0xff000000;
    const mips = [{ d, w, h, sh: Math.log2(w) | 0 }];
    let mw = w, mh = h;
    while (mw > 8 && mh > 8) {
      const nw = mw >> 1, nh = mh >> 1, n = new Uint32Array(nw * nh);
      for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
        let r = 0, gg = 0, b = 0, k = 0;
        for (let q = 0; q < 4; q++) {
          const p = d[(y * 2 + (q >> 1)) * mw + x * 2 + (q & 1)];
          if (p >>> 24) { r += p & 255; gg += p >> 8 & 255; b += p >> 16 & 255; k++; }
        }
        n[y * nw + x] = k >= 2 ? (0xff000000 | (b / k) << 16 | (gg / k) << 8 | (r / k)) >>> 0 : 0;
      }
      mips.push({ d: n, w: nw, h: nh, sh: Math.log2(nw) | 0 });
      d = n; mw = nw; mh = nh;
    }
    return { mips, cut, w, h, canvas: c };
  }

  /* ---------- kulit cahaya: tekstur unik per permukaan, cahaya dimasak ke dalam texel ---------- */
  const p2 = n => { let k = 8; while (k < n) k <<= 1; return k; };
  /* q: {o,u,v (vektor satuan), lu,lv (meter), n, src, du,dv (texel sumber per meter), su,sv (geser texel)} */
  function kulit(q) {
    const w = q.w = Math.max(8, Math.round(q.lu * q.du)), h = q.h = Math.max(8, Math.round(q.lv * q.dv)), W2 = p2(w), H2 = p2(h), mips = []; let a = W2, b = H2;
    for (;;) { mips.push({ d: new Uint32Array(a * b).fill(0xff000000), w: a, h: b, sh: Math.log2(a) | 0 }); if (a <= 8 || b <= 8) break; a >>= 1; b >>= 1; }
    q.tex = { mips, cut: false, w: W2, h: H2 }; q.ku = w / W2 / q.lu; q.kv = h / H2 / q.lv; return q;
  }
  /* terang(p,n,out): cahaya rgb (persen) dan AO di out[3]; matahari(q): fungsi texel atau null */
  const LX = .1;
  function masak(q, terang, amb, lamp, matahari) {
    const nx = Math.max(2, Math.ceil(q.lu / LX) + 1), ny = Math.max(2, Math.ceil(q.lv / LX) + 1), G = new Float32Array(nx * ny * 6), o = [0, 0, 0, 1, 1, 1], B = new Float32Array(nx * ny * 6);
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k += 6) { const s = Math.min(q.lu - .015, Math.max(.015, i / (nx - 1) * q.lu)), t = Math.min(q.lv - .015, Math.max(.015, j / (ny - 1) * q.lv)); terang(q.o[0] + q.u[0] * s + q.v[0] * t + q.n[0] * .01, q.o[1] + q.u[1] * s + q.v[1] * t + q.n[1] * .01, q.o[2] + q.u[2] * s + q.v[2] * t + q.n[2] * .01, q.n, o); G[k] = o[0]; G[k + 1] = o[1]; G[k + 2] = o[2]; G[k + 3] = o[3]; G[k + 4] = o[4]; G[k + 5] = o[5]; }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (let c = 0; c < 6; c++) { let s = 0, n = 0; for (let y = Math.max(0, j - 1); y <= Math.min(ny - 1, j + 1); y++) for (let x = Math.max(0, i - 1); x <= Math.min(nx - 1, i + 1); x++) { const b = (x === i ? 2 : 1) * (y === j ? 2 : 1); s += G[(y * nx + x) * 6 + c] * b; n += b; } B[(j * nx + i) * 6 + c] = s / n; }
    let mx = 4; for (let k = 0; k < B.length; k += 6) for (let c = 0; c < 3; c++) mx = Math.max(mx, B[k + c] / lamp[c]); if (matahari) mx = Math.max(mx, matahari.puncak); q.L = mx = Math.min(195, mx);
    const S = q.src.mips[0], m = q.tex.mips[0], d = m.d, sw = S.w - 1, sh = S.h - 1, dn = [0, 1, 2].map(c => 1 / (amb[c] + mx * lamp[c] / 100));
    for (let y = 0; y < q.h; y++) { const fy = y / (q.h - 1) * (ny - 1), j = Math.min(ny - 2, fy | 0), ty = fy - j, sy = ((y + q.sv) & sh) * S.w;
      for (let x = 0; x < q.w; x++) { const fx = x / (q.w - 1) * (nx - 1), i = Math.min(nx - 2, fx | 0), tx = fx - i, k = (j * nx + i) * 6, a = (1 - tx) * (1 - ty), b = tx * (1 - ty), c = (1 - tx) * ty, e = tx * ty, k2 = k + nx * 6, f = n => B[k + n] * a + B[k + 6 + n] * b + B[k2 + n] * c + B[k2 + 6 + n] * e;
        let r = f(0), g = f(1), l = f(2); const ao = f(3); if (matahari) { const su = x / q.w * q.lu, sv = y / q.h * q.lv; let z = matahari.nilai[0](su, sv); if (z > 0) z *= f(4); if (matahari.nilai[1]) { const z1 = matahari.nilai[1](su, sv); if (z1 > 0) z += z1 * f(5); } if (z > 0) { r += matahari.rgb[0] * z; g += matahari.rgb[1] * z; l += matahari.rgb[2] * z; } }
        const p = S.d[sy + ((x + q.su) & sw)], R = (p & 255) * (amb[0] * ao + r / 100) * dn[0], Gn = (p >> 8 & 255) * (amb[1] * ao + g / 100) * dn[1], Bl = (p >> 16 & 255) * (amb[2] * ao + l / 100) * dn[2];
        d[y * m.w + x] = 0xff000000 | (Bl > 255 ? 255 : Bl) << 16 | (Gn > 255 ? 255 : Gn) << 8 | (R > 255 ? 255 : R); } }
    /* isi tepi sisa agar mip tidak menyedot hitam */
    for (let y = 0; y < q.h; y++) for (let x = q.w; x < m.w; x++) d[y * m.w + x] = d[y * m.w + (x > (m.w + q.w) / 2 ? 0 : q.w - 1)]; for (let y = q.h; y < m.h; y++) d.copyWithin(y * m.w, (y > (m.h + q.h) / 2 ? 0 : q.h - 1) * m.w, ((y > (m.h + q.h) / 2 ? 0 : q.h - 1) + 1) * m.w);
    for (let l = 1; l < q.tex.mips.length; l++) { const A = q.tex.mips[l - 1], M = q.tex.mips[l]; for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { const i = y * 2 * A.w + x * 2, a = A.d[i], b = A.d[i + 1], c = A.d[i + A.w], e = A.d[i + A.w + 1]; M.d[y * M.w + x] = 0xff000000 | ((a & 0xff00ff) + (b & 0xff00ff) + (c & 0xff00ff) + (e & 0xff00ff) >>> 2 & 0xff00ff) | ((a >> 8 & 255) + (b >> 8 & 255) + (c >> 8 & 255) + (e >> 8 & 255) >> 2) << 8; } }
  }

  /* ---------- pembangun mesh ---------- */
  class Builder {
    constructor() { this.p = []; this.n = []; this.t = []; this.groups = new Map(); this.kk = []; this.at(0, 0, 0, 0); }
    kotakDunia(x0, y0, z0, x1, y1, z1) { const c = Math.abs(this.ca), s = Math.abs(this.sa), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2, X = mx * this.ca + mz * this.sa + this.ox, Z = -mx * this.sa + mz * this.ca + this.oz, a = hx * c + hz * s, b = hx * s + hz * c; this.kk.push([X - a, y0 + this.oy, Z - b, X + a, y1 + this.oy, Z + b]); }
    at(x, y, z, a = 0) { this.ox = x; this.oy = y; this.oz = z; this.ca = Math.cos(a); this.sa = Math.sin(a); return this; }
    vert(x, y, z, nx, ny, nz, u, v) {
      const c = this.ca, s = this.sa;
      this.p.push(x * c + z * s + this.ox, y + this.oy, -x * s + z * c + this.oz);
      this.n.push(nx * c + nz * s, ny, -nx * s + nz * c);
      this.t.push(u, v);
      return this.p.length / 3 - 1;
    }
    grp(tex, o) {
      const k = (o && o.em ? o.em : 0) + (o && o.ds ? 1000 : 0);
      let m = this.groups.get(tex); if (!m) this.groups.set(tex, m = new Map());
      let g = m.get(k); if (!g) m.set(k, g = { tex, em: o && o.em || 0, ds: !!(o && o.ds), idx: [] });
      return g.idx;
    }
    /* a kiri-bawah, b kanan-bawah, c kanan-atas, d kiri-atas (dilihat dari depan) */
    quad(a, b, c, d, tex, o = {}) {
      const nu = o.nu || 1, nv = o.nv || 1, u0 = o.u0 || 0, v0 = o.v0 || 0, u1 = o.u1 ?? 1, v1 = o.v1 ?? 1;
      const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      let nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0];
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const base = this.p.length / 3, idx = this.grp(tex, o);
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const s = i / nu, t = j / nv, q = k => (a[k] * (1 - s) + b[k] * s) * (1 - t) + (d[k] * (1 - s) + c[k] * s) * t;
        this.vert(q(0), q(1), q(2), nx, ny, nz, u0 + (u1 - u0) * s, v1 + (v0 - v1) * t);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const k = base + j * (nu + 1) + i; idx.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1);
      }
      return this;
    }
    /* kotak: pusat-bawah di (x,y,z). tex tunggal atau {f,k,l,r,t,b} */
    box(x, y, z, w, h, d, tex, o = {}) {
      const X = w / 2, Z = d / 2, s = tex.mips ? null : tex, T = k => s ? (s[k] || s.s) : tex;
      const x0 = x - X, x1 = x + X, y1 = y + h, z0 = z - Z, z1 = z + Z, r = o.rep || 0; this.kotakDunia(x0, y, z0, x1, y1, z1);
      const q = (a, b, c, dd, k, lu, lv) => { const m = T(k); if (m) this.quad(a, b, c, dd, m, r ? { ...o, u1: lu * r, v1: lv * r } : o); };
      q([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], 'f', w, h);
      q([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], 'k', w, h);
      q([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], 'r', d, h);
      q([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], 'l', d, h);
      q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 't', w, d);
      if (y > 0.02 || this.oy > 0.02) q([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], 'b', w, d);
      return this;
    }
    /* permukaan putar; prof = [[jari2, y, geserZ?], ...] dari bawah ke atas; depan (+z) di u=0.5 */
    lathe(x, z, prof, seg, tex, o = {}) {
      const sx = o.sx || 1, sz = o.sz || 1, base = this.p.length / 3, idx = this.grp(tex, o), m = prof.length; { const q = Math.max(...prof.map(p => p[0])) * .8, ys = prof.map(p => p[1]); this.kotakDunia(x - q * sx, Math.min(...ys), z - q * sz, x + q * sx, Math.max(...ys), z + q * sz); }
      for (let j = 0; j < m; j++) {
        const pa = prof[Math.max(0, j - 1)], pb = prof[Math.min(m - 1, j + 1)];
        const dy = pb[1] - pa[1], dr = pb[0] - pa[0], L = Math.hypot(dy, dr) || 1;
        for (let i = 0; i <= seg; i++) {
          const a = (i / seg - 0.5) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), rr = prof[j][0] * (o.wob ? 1 + o.wob * Math.sin(a * 5 + j) : 1);
          this.vert(x + s * rr * sx, prof[j][1], z + c * rr * sz + (prof[j][2] || 0), s * dy / L, -dr / L, c * dy / L,
            i / seg * (o.ru || 1), (1 - j / (m - 1)) * (o.rv || 1));
        }
      }
      for (let j = 0; j < m - 1; j++) for (let i = 0; i < seg; i++) {
        const k = base + j * (seg + 1) + i; idx.push(k, k + 1, k + seg + 2, k, k + seg + 2, k + seg + 1);
      }
      return this;
    }
    ball(x, y, z, a, b, c, su, sv, tex, o = {}) {
      const base = this.p.length / 3, idx = this.grp(tex, o);
      for (let j = 0; j <= sv; j++) for (let i = 0; i <= su; i++) {
        const t = (j / sv) * Math.PI, p = (i / su - 0.5) * Math.PI * 2, s = Math.sin(t);
        const nx = s * Math.sin(p), ny = -Math.cos(t), nz = s * Math.cos(p);
        this.vert(x + nx * a, y + ny * b, z + nz * c, nx, ny, nz, i / su, 1 - j / sv);
      }
      for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) {
        const k = base + j * (su + 1) + i; idx.push(k, k + 1, k + su + 2, k, k + su + 2, k + su + 1);
      }
      return this;
    }
    /* kisi bebas: f(i,j) -> [x,y,z,u,v]; normal dihitung dari bentuknya */
    kisi(n, m, f, tex, o = {}) {
      const base = this.p.length / 3, idx = this.grp(tex, o), P = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) P.push(f(i, j)); const at = (i, j) => P[Math.max(0, Math.min(m, j)) * (n + 1) + Math.max(0, Math.min(n, i))];
      for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = at(i - 1, j), b = at(i + 1, j), c = at(i, j - 1), d = at(i, j + 1), ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], fx = d[0] - c[0], fy = d[1] - c[1], fz = d[2] - c[2]; let nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx; const l = Math.hypot(nx, ny, nz) || 1, q = at(i, j); this.vert(q[0], q[1], q[2], nx / l, ny / l, nz / l, q[3], q[4]); }
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = base + j * (n + 1) + i; idx.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1); } return this;
    }
    limb(ax, ay, az, bx, by, bz, r1, r2, seg, tex, o = {}) {
      const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz) || 1, wx = dx / L, wy = dy / L, wz = dz / L;
      let px = Math.abs(wy) < 0.9 ? -wz : 1, py = 0, pz = Math.abs(wy) < 0.9 ? wx : 0;
      const pd = px * wx + pz * wz; px -= wx * pd; py -= wy * pd; pz -= wz * pd;
      const pl = Math.hypot(px, py, pz); px /= pl; py /= pl; pz /= pl;
      const qx = wy * pz - wz * py, qy = wz * px - wx * pz, qz = wx * py - wy * px;
      const base = this.p.length / 3, idx = this.grp(tex, { ...o, ds: true });
      for (let j = 0; j < 2; j++) for (let i = 0; i <= seg; i++) {
        const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), r = j ? r2 : r1;
        const nx = px * c + qx * s, ny = py * c + qy * s, nz = pz * c + qz * s;
        this.vert((j ? bx : ax) + nx * r, (j ? by : ay) + ny * r, (j ? bz : az) + nz * r, nx, ny, nz, i / seg, j ? 0 : 1);
      }
      for (let i = 0; i < seg; i++) { const k = base + i; idx.push(k, k + 1, k + seg + 2, k, k + seg + 2, k + seg + 1); }
      return this;
    }
    build() {
      const pos = new Float32Array(this.p), n = pos.length / 3, groups = [];
      for (const m of this.groups.values()) for (const g of m.values())
        groups.push({ tex: g.tex, em: g.em, ds: g.ds, idx: new Uint32Array(g.idx) });
      let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (let i = 0; i < pos.length; i++) { const k = i % 3; if (pos[i] < a[k]) a[k] = pos[i]; if (pos[i] > b[k]) b[k] = pos[i]; }
      const c = a.map((v, i) => (v + b[i]) / 2);
      return { n, pos, nor: new Float32Array(this.n), uv: new Float32Array(this.t), lamp: new Float32Array(n), groups, c, r: Math.hypot(b[0] - c[0], b[1] - c[1], b[2] - c[2]) };
    }
  }

  /* ---------- transformasi + rasterisasi ---------- */
  let cap = 0, X, Y, Z, SX, SY, IZ, SL, SF;
  function need(n) {
    if (n <= cap) return; cap = n + 512;
    [X, Y, Z, SX, SY, IZ, SL, SF] = Array.from({ length: 8 }, () => new Float32Array(cap));
  }
  /* simpan=true: hanya arah kamera yang dihitung ulang (untuk tangan pemain), kedalaman tetap */
  function begin(simpan) {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    fx = sy * cp; fy = sp; fz = -cy * cp; rx = cy; ry = 0; rz = sy;
    ux = -sy * sp; uy = cp; uz = cy * sp;
    if (cam.roll) {
      const c = Math.cos(cam.roll), s = Math.sin(cam.roll), a = rx, b = ry, d = rz;
      rx = a * c + ux * s; ry = b * c + uy * s; rz = d * c + uz * s;
      ux = ux * c - a * s; uy = uy * c - b * s; uz = uz * c - d * s;
    }
    if (simpan) { noRek = true; return; }
    noRek = false; zb.fill(0); if (!ZO) { stats.tris = 0; rek.length = 0; if (il) ph ^= 1; }
  }
  const T = new Float64Array(21), P = new Float64Array(8 * 7), Q = new Float64Array(8 * 7);

  /* inst: {x,y,z,ry,s,lamp,warp,alpha} atau {m:[9 putaran, 3 geser],lamp,alpha} untuk tulang; null untuk mesh statis yang sudah dipanggang */
  function draw(m, inst) {
    if (!ZO && !noRek) rek.push([m, inst]);
    let ox = 0, oy = 0, oz = 0, c = 1, s = 0, sc = 1, lampK = null, warp = null, M = null, A = null; dz = 8;
    if (inst) {
      if (ZO && (inst.tanpaBayang || (inst.alpha !== undefined && inst.alpha < 0.35))) return;
      ox = inst.x || 0; oy = inst.y || 0; oz = inst.z || 0; sc = inst.s || 1; c = Math.cos(inst.ry || 0); s = Math.sin(inst.ry || 0);
      lampK = inst.lamp; if (lampK && lampK.length) { A = lampK; lampK = A[3]; } warp = inst.warp || null; M = inst.m || null; if (inst.alpha !== undefined) { dz = Math.round(inst.alpha * 8); if (dz < 1) return; }
    }
    const mc = m.c; let wx, wy, wz;
    if (M) { wx = M[0] * mc[0] + M[1] * mc[1] + M[2] * mc[2] + M[9] - cam.x; wy = M[3] * mc[0] + M[4] * mc[1] + M[5] * mc[2] + M[10] - cam.y; wz = M[6] * mc[0] + M[7] * mc[1] + M[8] * mc[2] + M[11] - cam.z; }
    else { wx = (mc[0] * c + mc[2] * s) * sc + ox - cam.x; wy = mc[1] * sc + oy - cam.y; wz = (-mc[0] * s + mc[2] * c) * sc + oz - cam.z; }
    const R = m.r * sc + (warp ? 0.4 : 0), cz = wx * fx + wy * fy + wz * fz;
    if (cz < -R) return;
    const hx = W / 2 / FOC, hy = H / 2 / FOC;
    if (Math.abs(wx * rx + wy * ry + wz * rz) > (cz) * hx + R * Math.sqrt(1 + hx * hx)) return;
    if (Math.abs(wx * ux + wy * uy + wz * uz) > (cz) * hy + R * Math.sqrt(1 + hy * hy)) return;
    const n = m.n, p = m.pos, N = m.nor; need(n);
    const HW = W / 2, HH = H / 2;
    for (let i = 0, k = 0; i < n; i++, k += 3) {
      let x = p[k], y = p[k + 1], z = p[k + 2], nx = N[k], ny = N[k + 1], nz = N[k + 2];
      if (M) {
        const a = M[0] * x + M[1] * y + M[2] * z + M[9], b = M[3] * x + M[4] * y + M[5] * z + M[10]; z = M[6] * x + M[7] * y + M[8] * z + M[11]; x = a; y = b;
        const e = M[0] * nx + M[1] * ny + M[2] * nz, f = M[3] * nx + M[4] * ny + M[5] * nz; nz = M[6] * nx + M[7] * ny + M[8] * nz; nx = e; ny = f;
      } else if (inst) {
        if (warp) { const q = warp(x, y, z); x = q[0]; y = q[1]; z = q[2]; }
        const a = x * c + z * s, b = -x * s + z * c; x = a * sc + ox; y = y * sc + oy; z = b * sc + oz;
        const e = nx * c + nz * s; nz = -nx * s + nz * c; nx = e;
      }
      x -= cam.x; y -= cam.y; z -= cam.z;
      if (!ZO) {
        const d = Math.sqrt(x * x + y * y + z * z) || 1, dot = -(nx * x + ny * y + nz * z) / d;
        SF[i] = 60 + 180 * (dot < 0 ? -dot * 0.8 : dot);
        if (A) { const t = (nx * A[0] + ny * A[1] + nz * A[2]) * .85 + .15; SL[i] = A[3] * (.8 + .2 * ny) + (t > 0 ? A[4] * t : 0); } else SL[i] = lampK === null || lampK === undefined ? m.lamp[i] : lampK * (0.75 + 0.35 * ny);
      }
      const zz = x * fx + y * fy + z * fz;
      X[i] = x * rx + y * ry + z * rz; Y[i] = x * ux + y * uy + z * uz; Z[i] = zz;
      if (zz > NEAR) { const iz = 1 / zz; IZ[i] = iz; SX[i] = HW + X[i] * FOC * iz; SY[i] = HH - Y[i] * FOC * iz; }
    }
    const uv = m.uv;
    for (const g of m.groups) {
      const idx = g.idx, em = g.em, ds = g.ds, tx = g.tex;
      for (let t = 0; t < idx.length; t += 3) {
        const a = idx[t], b = idx[t + 1], d = idx[t + 2];
        const ia = Z[a] > NEAR, ib = Z[b] > NEAR, id = Z[d] > NEAR;
        if (ia && ib && id) {
          const x0 = SX[a], x1 = SX[b], x2 = SX[d], y0 = SY[a], y1 = SY[b], y2 = SY[d];
          if ((x0 < 0 && x1 < 0 && x2 < 0) || (x0 > W && x1 > W && x2 > W) || (y0 < 0 && y1 < 0 && y2 < 0) || (y0 > H && y1 > H && y2 > H)) continue;
          const ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
          if (ar >= 0 && !ds) continue;
          put(0, a, uv, em); put(7, b, uv, em); put(14, d, uv, em);
          fill(tx, Math.abs(ar), uvArea(uv, a, b, d, tx));
        } else if (ia || ib || id) clip(a, b, d, uv, em, ds, tx);
      }
    }
  }
  function uvArea(uv, a, b, c, t) {
    const u = uv[a * 2], v = uv[a * 2 + 1];
    return Math.abs((uv[b * 2] - u) * (uv[c * 2 + 1] - v) - (uv[c * 2] - u) * (uv[b * 2 + 1] - v)) * t.w * t.h;
  }
  function put(o, i, uv, em) {
    const iz = IZ[i];
    T[o] = SX[i]; T[o + 1] = SY[i]; T[o + 2] = iz; T[o + 3] = uv[i * 2] * iz; T[o + 4] = uv[i * 2 + 1] * iz;
    T[o + 5] = (em ? em : SL[i]) * iz; T[o + 6] = (em ? 0 : SF[i]) * iz;
  }
  function clip(a, b, c, uv, em, ds, tx) {
    const I = [a, b, c]; let k = 0;
    for (let e = 0; e < 3; e++) {
      const i = I[e], j = I[(e + 1) % 3], zi = Z[i], zj = Z[j];
      if (zi > NEAR) { set(k++, X[i], Y[i], zi, uv[i * 2], uv[i * 2 + 1], em || SL[i], em ? 0 : SF[i]); }
      if ((zi > NEAR) !== (zj > NEAR)) {
        const t = (NEAR + 1e-4 - zi) / (zj - zi), L = (p, q) => p + (q - p) * t;
        set(k++, L(X[i], X[j]), L(Y[i], Y[j]), NEAR + 1e-4, L(uv[i * 2], uv[j * 2]), L(uv[i * 2 + 1], uv[j * 2 + 1]), em || L(SL[i], SL[j]), em ? 0 : L(SF[i], SF[j]));
      }
    }
    for (let q = 1; q < k - 1; q++) {
      const s = [0, q, q + 1];
      for (let v = 0; v < 3; v++) for (let w = 0; w < 7; w++) T[v * 7 + w] = P[s[v] * 7 + w];
      const ar = (T[7] - T[0]) * (T[15] - T[1]) - (T[14] - T[0]) * (T[8] - T[1]);
      if (ar >= 0 && !ds) continue;
      fill(tx, 1e9, 1);
    }
  }
  function set(k, x, y, z, u, v, l, f) {
    const o = k * 7, iz = 1 / z;
    P[o] = W / 2 + x * FOC * iz; P[o + 1] = H / 2 - y * FOC * iz; P[o + 2] = iz; P[o + 3] = u * iz; P[o + 4] = v * iz; P[o + 5] = l * iz; P[o + 6] = f * iz;
  }
  function fill(tx, sa, ta) {
    let a = 0, b = 7, c = 14, t;
    if (T[b + 1] < T[a + 1]) { t = a; a = b; b = t; }
    if (T[c + 1] < T[a + 1]) { t = a; a = c; c = t; }
    if (T[c + 1] < T[b + 1]) { t = b; b = c; c = t; }
    const ax = T[a], ay = T[a + 1], bx = T[b], by = T[b + 1], cx = T[c], cy = T[c + 1];
    let y0 = Math.ceil(ay), y1 = Math.ceil(cy) - 1; if (y0 < 0) y0 = 0; if (y1 >= H) y1 = H - 1; if (y0 > y1) return;
    const e1x = bx - ax, e1y = by - ay, e2x = cx - ax, e2y = cy - ay, det = e1x * e2y - e2x * e1y;
    if (det < 1e-5 && det > -1e-5) return;
    stats.tris++;
    let lv = 0, ratio = ta / sa; while (ratio > 2.2 && lv < tx.mips.length - 1) { ratio /= 4; lv++; }
    if (ZO) {
      if (tx.bayang) return;
      const inv = 1 / det, z0 = T[a + 2], dz1 = T[b + 2] - z0, dz2 = T[c + 2] - z0, zx = (dz1 * e2y - dz2 * e1y) * inv, zy = (dz2 * e1x - dz1 * e2x) * inv;
      const sAC = e2x / e2y, sAB = e1y > 0 ? e1x / e1y : 0, sBC = cy - by > 0 ? (cx - bx) / (cy - by) : 0;
      const cut = tx.cut, mp = tx.mips[lv], td = mp.d, mu = mp.w - 1, mv = mp.h - 1, sh = mp.sh;
      let u0, uxx, uyy, v0, vx, vy;
      if (cut) {
        u0 = T[a + 3] * mp.w; const du1 = T[b + 3] * mp.w - u0, du2 = T[c + 3] * mp.w - u0; uxx = (du1 * e2y - du2 * e1y) * inv; uyy = (du2 * e1x - du1 * e2x) * inv;
        v0 = T[a + 4] * mp.h; const dv1 = T[b + 4] * mp.h - v0, dv2 = T[c + 4] * mp.h - v0; vx = (dv1 * e2y - dv2 * e1y) * inv; vy = (dv2 * e1x - dv1 * e2x) * inv;
      }
      for (let y = y0; y <= y1; y++) {
        let xl = ax + sAC * (y - ay), xr = y < by ? ax + sAB * (y - ay) : bx + sBC * (y - by);
        if (xl > xr) { const q = xl; xl = xr; xr = q; }
        let x0 = Math.ceil(xl), x1 = Math.ceil(xr) - 1; if (x0 < 0) x0 = 0; if (x1 >= W) x1 = W - 1; if (x0 > x1) continue;
        let iz = z0 + zx * (x0 - ax) + zy * (y - ay);
        if (!cut) { for (let i = y * W + x0, q = y * W + x1; i <= q; i++, iz += zx) { if (iz > zb[i]) zb[i] = iz; } }
        else { for (let x = x0; x <= x1; x++, iz += zx) { const i = y * W + x; if (iz > zb[i]) { const z = 1 / iz, u = (u0 + uxx * (x - ax) + uyy * (y - ay)) * z, v = (v0 + vx * (x - ax) + vy * (y - ay)) * z; if (td[((v & mv) << sh) | (u & mu)] !== 0) zb[i] = iz; } } }
      }
      return;
    }
    const mp = tx.mips[lv], td = mp.d, mu = mp.w - 1, mv = mp.h - 1, sh = mp.sh, tw = mp.w, th = mp.h;
    const inv = 1 / det;
    const z0 = T[a + 2], dz1 = T[b + 2] - z0, dz2 = T[c + 2] - z0, zx = (dz1 * e2y - dz2 * e1y) * inv, zy = (dz2 * e1x - dz1 * e2x) * inv;
    const u0 = T[a + 3] * tw, du1 = T[b + 3] * tw - u0, du2 = T[c + 3] * tw - u0, uxx = (du1 * e2y - du2 * e1y) * inv, uyy = (du2 * e1x - du1 * e2x) * inv;
    const v0 = T[a + 4] * th, dv1 = T[b + 4] * th - v0, dv2 = T[c + 4] * th - v0, vx = (dv1 * e2y - dv2 * e1y) * inv, vy = (dv2 * e1x - dv1 * e2x) * inv;
    const l0 = T[a + 5], dl1 = T[b + 5] - l0, dl2 = T[c + 5] - l0, lx = (dl1 * e2y - dl2 * e1y) * inv, ly = (dl2 * e1x - dl1 * e2x) * inv;
    const f0 = T[a + 6], df1 = T[b + 6] - f0, df2 = T[c + 6] - f0, ffx = (df1 * e2y - df2 * e1y) * inv, ffy = (df2 * e1x - df1 * e2x) * inv;
    const sAC = e2x / e2y, sAB = e1y > 0 ? e1x / e1y : 0, sBC = cy - by > 0 ? (cx - bx) / (cy - by) : 0;
    if (il && (y0 & 1) !== ph) y0++;
    for (let y = y0; y <= y1; y += 1 + il) {
      let xl = ax + sAC * (y - ay), xr = y < by ? ax + sAB * (y - ay) : bx + sBC * (y - by);
      if (xl > xr) { const q = xl; xl = xr; xr = q; }
      let x0 = Math.ceil(xl), x1 = Math.ceil(xr) - 1; if (x0 < 0) x0 = 0; if (x1 >= W) x1 = W - 1; if (x0 > x1) continue;
      const px = x0 - ax, py = y - ay;
      let iz = z0 + zx * px + zy * py, u = u0 + uxx * px + uyy * py, v = v0 + vx * px + vy * py, l = l0 + lx * px + ly * py, f = f0 + ffx * px + ffy * py;
      if (tx.bayang) { for (let i = y * W + x0, e = y * W + x1; i <= e; i++) { if (iz >= zb[i]) { const z = 1 / iz, k = td[(((v * z) & mv) << sh) | ((u * z) & mu)] & 255, q0 = 256 - (k * l * z / 300 | 0), q = q0 < 0 ? 0 : q0, p = col[i]; if (q < 255) col[i] = 0xff000000 | ((p & 0xff00ff) * q >>> 8 & 0xff00ff) | ((p >>> 8 & 255) * q >>> 8) << 8; } iz += zx; u += uxx; v += vx; l += lx; } continue; }
      for (let i = y * W + x0, e = y * W + x1; i <= e; i++) {
        if (iz > zb[i]) {
          const z = 1 / iz, p = td[(((v * z) & mv) << sh) | ((u * z) & mu)];
          if (p !== 0) {
            let L = l * z, F = f * z; L = L < 0 ? 0 : L > 255 ? 255 : L; F = F < 0 ? 0 : F > 255 ? 255 : F;
            if (dz > 7 || BAY[(y & 3) << 2 | (i - y * W) & 3] < dz) { col[i] = p; zb[i] = iz; lit[i] = (L << 8) | F; }
          }
        }
        iz += zx; u += uxx; v += vx; l += lx; f += ffx;
      }
    }
  }

  const LR = new Float32Array(256), LG = new Float32Array(256), LB = new Float32Array(256), TR = new Int32Array(1024), TG = new Int32Array(1024), TB = new Int32Array(1024), GN = new Float32Array(8192 + 1024); let VV = null, vvK = -1;
  const lpX = new Float32Array(4), lpY = new Float32Array(4), lpZ = new Float32Array(4), lpR2 = new Float32Array(4), lpIR = new Float32Array(4), lpCr = new Float32Array(4), lpCg = new Float32Array(4), lpCb = new Float32Array(4);
  function selesaiCepat(o, ar, ag, ab, lr, lg, lb, lk, gk, tr, tg, tb, vig, sk, hor) {
    for (let i = 0; i < 256; i++) { const L = i >= 200 ? i * .01 : i * lk; LR[i] = (ar + L * lr) * tr; LG[i] = (ag + L * lg) * tg; LB[i] = (ab + L * lb) * tb; } for (let i = 0; i < 1024; i++) { const t = tone[i] & 0xfc; TR[i] = t; TG[i] = t << 8; TB[i] = 0xff000000 | t << 16; }
    if (!VV || VV.length !== W * H || vvK !== vig) { vvK = vig; VV = new Float32Array(W * H); for (let i = 0; i < W * H; i++) VV[i] = 1 - vig * vg[i]; }
    const sky = o.sky, V = VV, [gr, gg, gb] = o.fog;
    for (let y = il ? ph : 0; y < H; y += 1 + il) {
      let i = y * W, nz = (Math.random() * 7000) | 0; const by = (y & 3) << 2, b0 = BAY[by] * .7, b1 = BAY[by | 1] * .7, b2 = BAY[by | 2] * .7, b3 = BAY[by | 3] * .7;
      for (let x = 0; x < W; x++, i++, nz++) {
        const gn = noise[nz] * gk + ((x & 2) ? (x & 1) ? b3 : b2 : (x & 1) ? b1 : b0); let c, r, g, b;
        if (zb[i] === 0) { const v1 = V[i]; if (sky) { const s = sky.mips[0], u = ((colAng[x] + cam.yaw) * 0.15915494 * s.w) & (s.w - 1); let v = ((y - hor) / FOC * 0.62 + 1) * s.h | 0; v = v < 0 ? 0 : v >= s.h ? s.h - 1 : v; const p = s.d[(v << s.sh) | u]; r = (p & 255) * sk * tr * v1; g = (p >> 8 & 255) * sk * tg * v1; b = (p >> 16 & 255) * sk * tb * v1; } else { r = gr * tr * v1; g = gg * tg * v1; b = gb * tb * v1; } }
        else { c = col[i]; const L = lit[i] >> 8, v = V[i]; r = (c & 255) * LR[L] * v; g = (c >> 8 & 255) * LG[L] * v; b = (c >> 16 & 255) * LB[L] * v; }
        let R = (r + gn) | 0, G = (g + gn) | 0, B = (b + gn) | 0; if (R < 0) R = 0; else if (R > 1023) R = 1023; if (G < 0) G = 0; else if (G > 1023) G = 1023; if (B < 0) B = 0; else if (B > 1023) B = 1023;
        out[i] = TB[B] | TG[G] | TR[R];
      }
    }
  }

  /* ---------- pencahayaan akhir ----------
     o: flash, flashRGB, amb, lampRGB, lampK, fog, grain, mx,my (geser senter), sky, fade, tint, vhs, ptLights, cpu, tanpaTampil */
  function resolve(o) {
    if (!o.cpu && typeof Sinar !== 'undefined') {
      if (Sinar.hidup && !il && !paksaCPU) {
        const maskM = mk === 'ir' ? 2 : mk === 'lentera' ? 1 : 0;
        if (Sinar.resolve(o, { W, H, foc: FOC, col, zb, lit, rek, bayang, terang, reach: attReach, fogD: attFog, maskM, yaw: cam.yaw, pitch: cam.pitch, cam: [cam.x, cam.y, cam.z], rx: [rx, ry, rz], ux: [ux, uy, uz], fx: [fx, fy, fz] })) { lastGPU = true; return; }
      }
      Sinar.mati();
    }
    lastGPU = false;
    const fl = (o.flash || 0) / 256, [fr, fg, fb] = o.flashRGB || [1, 0.96, 0.84], [ar, ag, ab] = o.amb, [lr, lg, lb] = o.lampRGB;
    const lk = (o.lampK ?? 1) / 100, [gr, gg, gb] = o.fog, gk = (o.grain ?? 9) / 127, fade = o.fade ?? 1, vig = o.vig || 0, ds = o.gray || 0, sk = o.skyK || 1;
    const tr = (o.tint ? o.tint[0] : 1) * fade, tg = (o.tint ? o.tint[1] : 1) * fade, tb = (o.tint ? o.tint[2] : 1) * fade;
    const lim = (MW - W) >> 1, limy = (MH - H) >> 1;
    const mx = lim + Math.max(-lim, Math.min(lim, (o.mx || 0) * H | 0)), my = limy + Math.max(-limy, Math.min(limy, (o.my || 0) * H | 0));
    let nz = (Math.random() * 8192) | 0; const sky = o.sky;
    const hor = H / 2 + Math.tan(cam.pitch) * FOC, fogD = o.fogD ?? attFog, vhs = o.vhs ? (typeof o.vhs === 'number' ? o.vhs : 1) : 0;
    let ptN = 0;
    if (o.ptLights && o.ptLights.length) {
      for (let i = 0; i < o.ptLights.length && ptN < 4; i++) {
        const l = o.ptLights[i]; if (!l || !(l.r > 0.01) || !((l.i ?? 1) > 0.001)) continue;
        const dx = l.x - cam.x, dy = l.y - cam.y, dz = l.z - cam.z, cz = dx * fx + dy * fy + dz * fz;
        if (cz < -l.r) continue;
        lpX[ptN] = dx * rx + dy * ry + dz * rz; lpY[ptN] = dx * ux + dy * uy + dz * uz; lpZ[ptN] = cz;
        lpR2[ptN] = l.r * l.r; lpIR[ptN] = 1 / l.r;
        const li = (l.i ?? 1) * 0.85, rgb = l.rgb || [1, 1, 1];
        lpCr[ptN] = rgb[0] * li; lpCg[ptN] = rgb[1] * li; lpCb[ptN] = rgb[2] * li;
        ptN++;
      }
    }
    const HW = W * 0.5, HH = H * 0.5, iFOC = 1 / FOC;
    const cepat = !o.flash && ds < .02 && !fogD && !vhs && !ptN && !globalThis.LAMBAT; if (cepat) selesaiCepat(o, ar, ag, ab, lr, lg, lb, lk, gk, tr, tg, tb, vig, sk, hor);
    else for (let y = il ? ph : 0, i = y * W; y < H; y += 1 + il, i += il * W) {
      let mi = (y + my) * MW + mx; const by = (y & 3) << 2, sl = vhs && (y & 1) ? 1 - 0.08 * vhs : 1, nyC = (HH - y) * iFOC;
      for (let x = 0; x < W; x++, i++, mi++) {
        const iz = zb[i]; let r, g, b;
        nz = (nz + 1) & 8191; const gn = noise[nz] * gk + BAY[by | (x & 3)] * 0.7;
        if (iz === 0) {
          if (sky) {
            const s = sky.mips[0], u = ((colAng[x] + cam.yaw) * 0.15915494 * s.w) & (s.w - 1);
            let v = ((y - hor) / FOC * 0.62 + 1) * s.h | 0; v = v < 0 ? 0 : v >= s.h ? s.h - 1 : v;
            const p = s.d[(v << s.sh) | u]; r = (p & 255) * sk; g = (p >> 8 & 255) * sk; b = (p >> 16 & 255) * sk;
          } else { r = gr; g = gg; b = gb; }
        } else {
          const z = 1 / iz; let zi = (16 * z) | 0; if (zi > 1023) zi = 1023;
          const c = col[i], q = lit[i], lq = q >> 8, L = lq >= 200 ? lq * 0.01 : lq * lk, /* >=200: menyala sendiri */ F = mask[mi] * (q & 255) * attF[zi] * fl;
          let pr = 0, pg = 0, pb = 0;
          if (ptN && lq < 200) {
            const vx = (x - HW) * iFOC * z, vy = nyC * z;
            for (let qk = 0; qk < ptN; qk++) {
              const dx = lpX[qk] - vx, dy = lpY[qk] - vy, dz = lpZ[qk] - z, d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < lpR2[qk]) {
                const e = 1 - Math.sqrt(d2) * lpIR[qk], att = e * e / (1 + d2 * 0.42);
                pr += lpCr[qk] * att; pg += lpCg[qk] * att; pb += lpCb[qk] * att;
              }
            }
          }
          const k = o.fogD !== undefined ? 1 - Math.exp(-z * o.fogD) : fogT[zi], ik = 1 - k;
          r = (c & 255) * (ar + L * lr + pr + F * fr) * ik + gr * k;
          g = (c >> 8 & 255) * (ag + L * lg + pg + F * fg) * ik + gg * k;
          b = (c >> 16 & 255) * (ab + L * lb + pb + F * fb) * ik + gb * k;
        }
        if (ds) { const m = r * 0.35 + g * 0.5 + b * 0.15; r += (m - r) * ds; g += (m - g) * ds; b += (m - b) * ds; }
        const vv = (1 - vig * vg[i]) * sl; r = r * tr * vv + gn; g = g * tg * vv + gn; b = b * tb * vv + gn;
        r = r < 0 ? 0 : r > 1023 ? 1023 : r; g = g < 0 ? 0 : g > 1023 ? 1023 : g; b = b < 0 ? 0 : b > 1023 ? 1023 : b;
        out[i] = 0xff000000 | (tone[b | 0] & 0xfc) << 16 | (tone[g | 0] & 0xfc) << 8 | (tone[r | 0] & 0xfc);
      }
    }
    if (o.rain) { // garis hujan, lebih terang di dalam sorot senter
      const n = (W * o.rain * 0.9) | 0, L = Math.max(3, H / 16 | 0);
      for (let k = 0; k < n; k++) { const x = (Math.random() * W) | 0, y = (Math.random() * (H - L)) | 0, q = 12 + 50 * mask[(y + my) * MW + x + mx] * (o.flash || 0), l = L * (0.5 + Math.random() * 0.8) | 0;
        for (let j = 0; j < l; j++) { const i = Math.min(H - 1, y + j) * W + x, p = out[i], r = Math.min(255, (p & 255) + q), g = Math.min(255, (p >> 8 & 255) + q), b = Math.min(255, (p >> 16 & 255) + q * 1.15); out[i] = 0xff000000 | b << 16 | g << 8 | r; } }
    }
    if (o.tear > 0.01) { // robekan garis ala pita rusak
      const n = (o.tear * 7) | 0;
      for (let k = 0; k < n; k++) {
        const y = (Math.random() * H) | 0, h = 1 + (Math.random() * 5 | 0), d = ((Math.random() - 0.5) * W * 0.16 * o.tear) | 0;
        for (let q = y; q < Math.min(H, y + h); q++) { const s = out.slice(q * W, q * W + W); for (let x = 0; x < W; x++) out[q * W + x] = s[Math.max(0, Math.min(W - 1, x + d))]; }
      }
    }
    if (!o.tanpaTampil) g2.putImageData(img, 0, 0);
  }

  /* peta bayangan lampu kamera/senter: hanya kedalaman dari titik yang digeser sedikit dari lensa */
  function bayang(list, ox, oy, sw, shh, fw) {
    if (!SZ || SZ.length !== sw * shh) SZ = new Float32Array(sw * shh);
    const k = [W, H, FOC, zb, cam.x, cam.y, cam.z, stats.tris, noRek];
    W = sw; H = shh; FOC = fw; zb = SZ; SZ.fill(0);
    cam.x += rx * ox + ux * oy; cam.y += ry * ox + uy * oy; cam.z += rz * ox + uz * oy;
    ZO = true; noRek = true;
    for (let i = 0; i < list.length; i++) draw(list[i][0], list[i][1]);
    ZO = false;
    [W, H, FOC, zb, cam.x, cam.y, cam.z, stats.tris, noRek] = k;
    return SZ;
  }

  /* salin bingkai terakhir ke sebuah tekstur (dipakai layar monitor / cermin di dalam ruangan) */
  function snap(t, k = 1) {
    if (lastGPU && typeof Sinar !== 'undefined' && Sinar.baca) Sinar.baca(out);
    for (const m of t.mips) for (let y = 0, i = 0; y < m.h; y++) { const o = ((y + 0.5) / m.h * H | 0) * W; for (let x = 0; x < m.w; x++, i++) { const p = out[o + ((x + 0.5) / m.w * W | 0)]; m.d[i] = 0xff000000 | ((p >> 16 & 255) * k) << 16 | ((p >> 8 & 255) * k) << 8 | ((p & 255) * k); } }
  }

  /* ---------- lampu panggang ---------- */
  function bake(meshes, lamps, blocked) {
    for (const m of meshes) for (let i = 0; i < m.n; i++) {
      const k = i * 3; m.lamp[i] = lampAt(m.pos[k] + m.nor[k] * 0.04, m.pos[k + 1] + m.nor[k + 1] * 0.04, m.pos[k + 2] + m.nor[k + 2] * 0.04, lamps, blocked, m.nor[k], m.nor[k + 1], m.nor[k + 2]);
    }
  }
  function lampAt(x, y, z, lamps, blocked, nx, ny, nz) {
    let s = 0;
    for (const l of lamps) {
      if (!l.on) continue;
      const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > l.r * l.r) continue;
      if (blocked && blocked(x, z, l.x, l.z)) continue;
      const d = Math.sqrt(d2) || 0.01, nd = nx === undefined ? 0.7 : Math.max(0.12, (dx * nx + dy * ny + dz * nz) / d), e = 1 - d / l.r;
      s += l.i * 100 * nd * e * e / (1 + d2 * 0.18);
    }
    return Math.min(195, s);
  }

  /* resolusi menyesuaikan kemampuan komputer */
  const TIERS = [180, 240, 320, 400, 480, 640];
  /* DESKTOP_480_TIER */ const quality = { mode: 'auto', tier: (typeof matchMedia === "function" && matchMedia("(pointer:coarse)").matches ? 2 : 4), ceil: 5, acc: 0, ms: 0, n: 0 };
  function fit() {
    if (!canvas) return;
    const w = TIERS[quality.tier], asp = Math.max(.42, Math.min(2.4, innerWidth / Math.max(1, innerHeight)));
    if (asp < 1) resize(Math.max(90, Math.round(w * .9 * asp)), Math.round(w * .9)); /* HP tegak */ else resize(w, Math.max(100, Math.round(w / asp)));
  }
  let tenang = 0, sejakNaik = 99, tunggu = 8;
  function tune(dt, ms) {
    stats.ms = stats.ms * 0.95 + ms * 0.05;
    if (quality.mode !== 'auto' || dt > 0.25) return;
    quality.acc += dt; quality.ms += ms; quality.n++;
    if (quality.n < 80 && !(quality.acc > 0.9 && quality.n > 10 && quality.ms > 20 * quality.n)) return; // sangat lambat: turunkan segera
    const nn = quality.n, f = quality.acc / nn * 1000, w = quality.ms / nn; quality.acc = quality.ms = quality.n = 0;
    if (quality.tier === 0 && w > 19 && !il) il = 1; else if (il && w < 6) { il = 0; quality.ceil = 0; }
    /* turun bila berat: turunkan mutu cahaya GPU dulu, baru resolusi; setelah tenang baru coba naik lagi */
    const lama = f * nn / 1000; tenang += lama; sejakNaik += lama; const naik = TIERS[quality.tier + 1] / TIERS[quality.tier] || 9;
    if (f > 25 && w < 12 && typeof Sinar !== 'undefined' && Sinar.turun()) { tenang = 0; return; }
    if ((w > 15 || (f > 27 && w > 9) || (f > 30 && typeof Sinar !== 'undefined' && Sinar.hidup)) && quality.tier > 0) {
      if (typeof Sinar !== 'undefined' && Sinar.turun()) { tenang = 0; return; }
      if (sejakNaik < 8) tunggu = Math.min(240, tunggu * 3); quality.tier--; quality.ceil = quality.tier; tenang = 0; fit();
    }
    else if (f < 19 && w * naik * naik < 11 && quality.tier < 4) { if (quality.tier >= quality.ceil) { if (tenang < tunggu) return; quality.ceil++; } quality.tier++; tenang = sejakNaik = 0; fit(); }
  }
  function setQuality(q) {
    quality.mode = q; quality.ceil = 5; il = q === 'darurat' ? 1 : 0;
    if (typeof Sinar !== 'undefined' && Sinar.resetMutu && (q === 'auto' || q === 'sedang' || q === 'tinggi')) Sinar.resetMutu();
    quality.tier = q === 'kentang' || q === 'darurat' ? 0 : q === 'ringan' ? 1 : q === 'sedang' ? 3 : q === 'tinggi' ? 5 : (typeof matchMedia === "function" && matchMedia("(pointer:coarse)").matches ? 2 : 4); fit();
  }
  return { kulit, masak, get il() { return il; }, get paksaCPU() { return paksaCPU; }, set paksaCPU(v) { paksaCPU = !!v; }, get mk() { return mk; }, init, resize, snap, setMask, get fov() { return fov; }, setFov, setTone, setAtt, tex, Builder, begin, draw, resolve, bake, lampAt, cam, stats, quality, fit, tune, setQuality, get W() { return W; }, get H() { return H; } };
})();
