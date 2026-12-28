'use strict';
/* Mesin 3D perangkat lunak. Semua piksel dihitung CPU, jadi tidak butuh GPU / WebGL.
   Koordinat: x kanan, y atas, yaw 0 menghadap -z. Satuan meter. */
const Engine = (() => {
  const NEAR = 0.07;
  let il = 0, ph = 0, dz = 8, PA = 0, lrt = 0, palAt = null; // il: hanya separuh baris dihitung tiap bingkai
  let W = 0, H = 0, FOC = 1, fov = 72;
  let canvas, g2, img, out, col, zb, lit, vg, mask, MW, MH, colAng;
  const tone = new Uint8Array(1024), attF = new Float32Array(1024), fogT = new Float32Array(1024);
  const noise = new Int8Array(8192);
  const HS = new Uint8Array(4096); for (let i = 0; i < 4096; i++) HS[i] = 1 + Math.random() * 254; /* pola emulsi mengelupas */
  for (let i = 0; i < noise.length; i++) noise[i] = (Math.random() * 2 - 1) * 127;
  const BAY = [0, 4, 1, 5, 6, 2, 7, 3, 1, 5, 0, 4, 7, 3, 6, 2];
  const cam = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0, roll: 0 };
  let fx, fy, fz, rx, ry, rz, ux, uy, uz;
  const stats = { tris: 0, ms: 0 }, rek = [];
  let ZO = false, SZ = null, terang = 1, attReach = 1, attFog = 0, paksaCPU = false; // ZO: hanya kedalaman untuk peta bayangan senter

  function init(cv) { canvas = cv; g2 = cv.getContext('2d', { alpha: false }); setTone(1); setAtt(1, 0.0); }

  function resize(w, h) {
    W = w; H = h; canvas.width = W; canvas.height = H;
    img = g2.createImageData(W, H);
    out = new Uint32Array(img.data.buffer);
    col = new Uint32Array(W * H); zb = new Float32Array(W * H); lit = new Uint32Array(W * H); vg = new Float32Array(W * H);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const a = x / W * 2 - 1, b = y / H * 2 - 1, d = (a * a + b * b) * 0.62; vg[i] = Math.min(1, d * d * 1.15); }
    MW = (W * 1.5) | 0; MH = (H * 1.5) | 0; mask = new Float32Array(MW * MH);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const d = Math.hypot(x - MW / 2, y - MH / 2) / H;
      let v = d < 0.2 ? 1 : d < 0.5 ? 1 - (d - 0.2) / 0.3 * 0.72 : d < 0.72 ? 0.28 * (1 - (d - 0.5) / 0.22) : 0;
      v += 0.09 * Math.exp(-Math.pow((d - 0.43) / 0.03, 2));
      mask[y * MW + x] = v + 0.025;
    }
    setFov(fov);
  }
  function setFov(f) {
    fov = f; FOC = (H / 2) / Math.tan(f * Math.PI / 360);
    if (W < H) FOC = Math.min(FOC, W / 2 / Math.tan(f * 0.8 * Math.PI / 360));
    colAng = new Float32Array(W);
    for (let x = 0; x < W; x++) colAng[x] = Math.atan((x - W / 2) / FOC);
  }
  function setTone(b) {
    terang = b;
    for (let i = 0; i < 1024; i++) {
      const v = Math.pow(Math.min(1, i / 300), 1 / (0.92 + 0.28 * b)) * 262 * (0.86 + 0.14 * b);
      tone[i] = Math.min(255, v);
    }
    for (let i = 0; i < 1088; i++) { const v = tone[i < 64 ? 0 : i - 64] & 0xfc; TR[i] = v; TG[i] = v << 8; TB[i] = v << 16; }
  }
  /* reach: jangkauan senter; fog: kepadatan kabut per meter */
  function setAtt(reach, fog) {
    attReach = reach; attFog = fog;
    for (let i = 0; i < 1024; i++) {
      const z = i / 16;
      attF[i] = 1.55 / (1 + 0.10 * z / reach + 0.075 * z * z / (reach * reach));
      fogT[i] = 1 - Math.exp(-z * fog);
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

  /* ---------- pembangun mesh ---------- */
  class Builder {
    constructor() { this.p = []; this.n = []; this.t = []; this.groups = new Map(); this.at(0, 0, 0, 0); }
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
      const x0 = x - X, x1 = x + X, y1 = y + h, z0 = z - Z, z1 = z + Z, r = o.rep || 0;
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
      const sx = o.sx || 1, sz = o.sz || 1, base = this.p.length / 3, idx = this.grp(tex, o), m = prof.length;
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
  function begin() {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    fx = sy * cp; fy = sp; fz = -cy * cp; rx = cy; ry = 0; rz = sy;
    ux = -sy * sp; uy = cp; uz = cy * sp;
    if (cam.roll) {
      const c = Math.cos(cam.roll), s = Math.sin(cam.roll), a = rx, b = ry, d = rz;
      rx = a * c + ux * s; ry = b * c + uy * s; rz = d * c + uz * s;
      ux = ux * c - a * s; uy = uy * c - b * s; uz = uz * c - d * s;
    }
    zb.fill(0); if (!ZO) { stats.tris = 0; rek.length = 0; if (il) ph ^= 1; }
  }
  const T = new Float64Array(21), P = new Float64Array(8 * 7), Q = new Float64Array(8 * 7);

  /* inst: {x,y,z,ry,s,lamp,warp} atau null untuk mesh statis yang sudah dipanggang */
  function draw(m, inst) {
    if (!ZO) rek.push([m, inst]);
    let ox = 0, oy = 0, oz = 0, c = 1, s = 0, sc = 1, lampK = null, warp = null, rim = 0, ex = 0, ez = 0; dz = 8; lrt = 0; PA = (m.pal || 0) << 16;
    if (inst) {
      ox = inst.x || 0; oy = inst.y || 0; oz = inst.z || 0; sc = inst.s || 1; c = Math.cos(inst.ry || 0); s = Math.sin(inst.ry || 0);
      lampK = inst.lamp; warp = inst.warp || null;
      if (ZO && (inst.tanpaBayang || (inst.alpha !== undefined && inst.alpha < 0.55))) return;
      if (inst.alpha !== undefined) { dz = Math.round(inst.alpha * 8); if (dz < 1) return; } /* arwah/uap: titik-titik tembus pandang */ lrt = (inst.larut || 0) * 256; if (lrt > 254) return; rim = inst.rim || 0; if (inst.dir) { ex = inst.dir[0]; ez = inst.dir[1]; } PA = (inst.pal !== undefined ? inst.pal : palAt ? palAt(ox, oz) : 0) << 16;
    }
    const mc = m.c, wx = (mc[0] * c + mc[2] * s) * sc + ox - cam.x, wy = mc[1] * sc + oy - cam.y, wz = (-mc[0] * s + mc[2] * c) * sc + oz - cam.z;
    const R = m.r * sc + (warp ? 0.4 : 0), cz = wx * fx + wy * fy + wz * fz;
    if (cz < -R) return;
    const hx = W / 2 / FOC, hy = H / 2 / FOC;
    if (Math.abs(wx * rx + wy * ry + wz * rz) > (cz) * hx + R * Math.sqrt(1 + hx * hx)) return;
    if (Math.abs(wx * ux + wy * uy + wz * uz) > (cz) * hy + R * Math.sqrt(1 + hy * hy)) return;
    const n = m.n, p = m.pos, N = m.nor; need(n);
    const HW = W / 2, HH = H / 2;
    for (let i = 0, k = 0; i < n; i++, k += 3) {
      let x = p[k], y = p[k + 1], z = p[k + 2], nx = N[k], ny = N[k + 1], nz = N[k + 2];
      if (inst) {
        if (warp) { const q = warp(x, y, z); x = q[0]; y = q[1]; z = q[2]; }
        const a = x * c + z * s, b = -x * s + z * c; x = a * sc + ox; y = y * sc + oy; z = b * sc + oz;
        const e = nx * c + nz * s; nz = -nx * s + nz * c; nx = e;
      }
      x -= cam.x; y -= cam.y; z -= cam.z;
      const d = Math.sqrt(x * x + y * y + z * z) || 1, dot = -(nx * x + ny * y + nz * z) / d;
      SF[i] = 60 + 180 * (dot < 0 ? -dot * 0.8 : dot);
      SL[i] = lampK === null || lampK === undefined ? m.lamp[i] : lampK * (0.75 + 0.35 * ny) * (ex || ez ? 0.5 + 0.75 * Math.max(0, nx * ex + nz * ez) : 1) + (rim ? rim * (1 - Math.abs(dot)) * (1 - Math.abs(dot)) : 0);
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
      const inv = 1 / det, z0 = T[a + 2], dz1 = T[b + 2] - z0, dz2 = T[c + 2] - z0, zx = (dz1 * e2y - dz2 * e1y) * inv, zy = (dz2 * e1x - dz1 * e2x) * inv;
      const sAC = e2x / e2y, sAB = e1y > 0 ? e1x / e1y : 0, sBC = cy - by > 0 ? (cx - bx) / (cy - by) : 0;
      const cut = tx.cut, mp = tx.mips[lv], td = mp.d, mu = mp.w - 1, mv = mp.h - 1, sh = mp.sh;
      let u0 = 0, uxx = 0, uyy = 0, v0 = 0, vx = 0, vy = 0;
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
        else {
          let u = u0 + uxx * (x0 - ax) + uyy * (y - ay), v = v0 + vx * (x0 - ax) + vy * (y - ay);
          for (let i = y * W + x0, q = y * W + x1; i <= q; i++, iz += zx, u += uxx, v += vx) {
            if (iz > zb[i]) { const z = 1 / iz; if (td[(((v * z) & mv) << sh) | ((u * z) & mu)] !== 0) zb[i] = iz; }
          }
        }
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
      for (let i = y * W + x0, e = y * W + x1; i <= e; i++) {
        if (iz > zb[i]) {
          const z = 1 / iz, p = td[(((v * z) & mv) << sh) | ((u * z) & mu)];
          if (p !== 0) {
            let L = l * z, F = f * z; L = L < 0 ? 0 : L > 255 ? 255 : L; F = F < 0 ? 0 : F > 255 ? 255 : F;
            if (lrt > 0) { const h = HS[((v * z >> 1) & 63) << 6 | (u * z >> 1) & 63]; if (h >= lrt) { zb[i] = iz; if (h < lrt + 22) { col[i] = 0xff5a9cff; lit[i] = 230 << 8; } else { col[i] = p; lit[i] = PA | (L << 8) | F; } } }
            else if (dz > 7 || BAY[(y & 3) << 2 | (i - y * W) & 3] < dz) { col[i] = p; zb[i] = iz; lit[i] = PA | (L << 8) | F; }
          }
        }
        iz += zx; u += uxx; v += vx; l += lx; f += ffx;
      }
    }
  }

  /* ---------- pencahayaan akhir ----------
     o: flash, flashRGB, amb, lampRGB, lampK, fog, grain, mx,my (geser senter), sky, fade, tint, ptLights */
  const NP = 16, LT = new Float32Array(NP * 256 * 3), TR = new Uint32Array(1088), TG = new Uint32Array(1088), TB = new Uint32Array(1088);
  const ptX = new Float32Array(4), ptY = new Float32Array(4), ptZ = new Float32Array(4), ptR = new Float32Array(4), ptG = new Float32Array(4), ptB = new Float32Array(4), ptRad = new Float32Array(4), ptRad2 = new Float32Array(4);
  /* peta bayangan senter: kamera yang sama, digeser ke posisi tangan (di dalam radius tabrakan), hanya kedalaman */
  function bayang(list, ox, oy, sw, shh, fw) {
    if (!SZ || SZ.length !== sw * shh) SZ = new Float32Array(sw * shh);
    const k = [W, H, FOC, zb, cam.x, cam.y, cam.z, stats.tris];
    W = sw; H = shh; FOC = fw; zb = SZ; SZ.fill(0);
    cam.x += rx * ox + ux * oy; cam.y += ry * ox + uy * oy; cam.z += rz * ox + uz * oy;
    ZO = true; for (const [m, i] of list) draw(m, i); ZO = false;
    [W, H, FOC, zb, cam.x, cam.y, cam.z, stats.tris] = k;
    return SZ;
  }
  function resolve(o) {
    if (typeof Sinar !== 'undefined') {
      if (Sinar.hidup && !il && !paksaCPU && !(o.sisa > 0.02) && !o.rain) {
        if (Sinar.resolve(o, { W, H, foc: FOC, col, zb, lit, rek, bayang, terang, attReach, attFog, cam: [cam.x, cam.y, cam.z], basis: [rx, ry, rz, ux, uy, uz, fx, fy, fz] })) return;
      }
      Sinar.mati();
    }
    const fl = o.flash / 256, [fr, fg, fb] = o.flashRGB || [1, 0.96, 0.84], lk = (o.lampK ?? 1) / 100, [gr, gg, gb] = o.fog, gk = (o.grain ?? 9) / 127, fade = o.fade ?? 1, vig = o.vig || 0, ds = o.gray || 0, dn = 1 - ds, sk = o.skyK || 1;
    const tr = (o.tint ? o.tint[0] : 1) * fade, tg = (o.tint ? o.tint[1] : 1) * fade, tb = (o.tint ? o.tint[2] : 1) * fade;
    let ptN = 0;
    if (o.ptLights && o.ptLights.length) {
      for (let i = 0; i < o.ptLights.length && ptN < 4; i++) {
        const L = o.ptLights[i]; if (!L || !(L[6] > 0)) continue;
        ptX[ptN] = L[0]; ptY[ptN] = L[1]; ptZ[ptN] = L[2];
        ptR[ptN] = L[3] * 0.85; ptG[ptN] = L[4] * 0.85; ptB[ptN] = L[5] * 0.85;
        ptRad[ptN] = L[6]; ptRad2[ptN] = L[6] * L[6]; ptN++;
      }
    }
    /* tabel cahaya per warna ruang: satu bacaan per piksel, tanpa cabang */
    const pl = o.pal || [{}], bk = o.kilat || 0; for (let p = 0; p < pl.length; p++) { const A = pl[p].amb || o.amb, C = pl[p].lamp || o.lampRGB; for (let q = 0, t = p * 768; q < 256; q++, t += 3) { const L = q >= 200 ? q * 0.01 : q * lk; /* >=200: menyala sendiri */ LT[t] = A[0] + L * C[0] + bk; LT[t + 1] = A[1] + L * C[1] + bk; LT[t + 2] = A[2] + L * C[2] + bk; } }
    const lim = (MW - W) >> 1, limy = (MH - H) >> 1;
    const mx = lim + Math.max(-lim, Math.min(lim, (o.mx || 0) * H | 0)), my = limy + Math.max(-limy, Math.min(limy, (o.my || 0) * H | 0));
    let nz = (Math.random() * 8192) | 0; const sky = o.sky;
    const hor = H / 2 + Math.tan(cam.pitch) * FOC, HW = W / 2, HH = H / 2, iFoc = 1 / FOC;
    for (let y = il ? ph : 0, i = y * W; y < H; y += 1 + il, i += il * W) {
      let mi = (y + my) * MW + mx; const by = (y & 3) << 2;
      const vpY = (HH - y) * iFoc, ax = fx + ux * vpY, ay = fy + uy * vpY, az = fz + uz * vpY;
      for (let x = 0; x < W; x++, i++, mi++) {
        const iz = zb[i]; let r, g, b;
        nz = (nz + 1) & 8191; const gn = noise[nz] * gk + BAY[by | (x & 3)] * 0.7 + 64;
        if (iz === 0) {
          if (sky) {
            const s = sky.mips[0], u = ((colAng[x] + cam.yaw) * 0.15915494 * s.w) & (s.w - 1);
            let v = ((y - hor) / FOC * 0.62 + 1) * s.h | 0; v = v < 0 ? 0 : v >= s.h ? s.h - 1 : v;
            const p = s.d[(v << s.sh) | u]; r = (p & 255) * sk; g = (p >> 8 & 255) * sk; b = (p >> 16 & 255) * sk;
          } else { r = gr; g = gg; b = gb; }
        } else {
          const z = 1 / iz;
          let zi = (16 * z) | 0; if (zi > 1023) zi = 1023;
          const c = col[i], q = lit[i], t = (q >> 8) * 3, F = mask[mi] * (q & 255) * attF[zi] * fl, k = fogT[zi], ik = 1 - k;
          let pr = 0, pg = 0, pb = 0;
          if (ptN && (q >> 8 & 255) < 200) {
            const vpX = (x - HW) * iFoc, wx = cam.x + (ax + rx * vpX) * z, wy = cam.y + (ay + ry * vpX) * z, wz = cam.z + (az + rz * vpX) * z;
            for (let j = 0; j < ptN; j++) {
              const dx = ptX[j] - wx, dy = ptY[j] - wy, dz = ptZ[j] - wz, d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < ptRad2[j]) { const u = 1 - Math.sqrt(d2) / ptRad[j], w = u * u / (1 + d2 * 0.34); pr += ptR[j] * w; pg += ptG[j] * w; pb += ptB[j] * w; }
            }
          }
          r = (c & 255) * (LT[t] + F * fr + pr) * ik + gr * k;
          g = (c >> 8 & 255) * (LT[t + 1] + F * fg + pg) * ik + gg * k;
          b = (c >> 16 & 255) * (LT[t + 2] + F * fb + pb) * ik + gb * k;
        }
        const m = (r * 0.35 + g * 0.5 + b * 0.15) * ds, vv = 1 - vig * vg[i];
        r = (r * dn + m) * tr * vv + gn; g = (g * dn + m) * tg * vv + gn; b = (b * dn + m) * tb * vv + gn;
        out[i] = 0xff000000 | TB[b > 1087 ? 1087 : b | 0] | TG[g > 1087 ? 1087 : g | 0] | TR[r > 1087 ? 1087 : r | 0];
      }
    }
    if (o.sisa > 0.02 && sis && sis.length === out.length) { // bekas di retina: bagian yang tadi terang kini gelap
      const k = o.sisa * 0.8; for (let i = 0; i < out.length; i++) { const d = sis[i] * k; if (d < 4) continue; const p = out[i], r = (p & 255) - d, g = (p >> 8 & 255) - d * 0.8, b = (p >> 16 & 255) - d * 0.55; out[i] = 0xff000000 | (b < 0 ? 0 : b) << 16 | (g < 0 ? 0 : g) << 8 | (r < 0 ? 0 : r); }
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
    g2.putImageData(img, 0, 0);
  }

  let sis = null; /* simpan terangnya gambar saat ini untuk bekas di mata */
  function rekam() { if (!sis || sis.length !== out.length) sis = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) { const p = out[i]; sis[i] = ((p & 255) * 3 + (p >> 8 & 255) * 4 + (p >> 16 & 255)) >> 3; } }
  /* bayangan satu tiang tegak (x,z, tinggi h, jari-jari r) dari sumber cahaya l: menggelapkan piksel di belakangnya */
  function shadow(l, x, z, r, h, k, reach, rf = 1) {
    if (quality.tier < 1 || il) return; const HW = W / 2, HH = H / 2, dx = x - l.x, dz = z - l.z, D2 = dx * dx + dz * dz, D = Math.sqrt(D2), R2 = reach * reach, k8 = 1 - k; // kasar 2x2
    const cz = (l.x - cam.x) * fx + (l.y - cam.y) * fy + (l.z - cam.z) * fz; if (cz < -reach) return;
    let x0 = 0, x1 = W, y0 = 0, y1 = H; if (cz > reach) { const s = FOC / (cz - reach * 0.7), X = HW + ((l.x - cam.x) * rx + (l.y - cam.y) * ry + (l.z - cam.z) * rz) * FOC / cz, Y = HH - ((l.x - cam.x) * ux + (l.y - cam.y) * uy + (l.z - cam.z) * uz) * FOC / cz; x0 = Math.max(0, X - reach * s) & ~1; x1 = Math.min(W, X + reach * s); y0 = Math.max(0, Y - reach * s) & ~1; y1 = Math.min(H, Y + reach * s); }
    for (let py = y0; py < y1; py += 2) { const v = (HH - py - 1) / FOC, ax = fx + ux * v, ay = fy + uy * v, az = fz + uz * v;
      for (let px = x0; px < x1; px += 2) { const i = py * W + px, iz = zb[i]; if (iz === 0) continue; const q = 1 / iz, u = (px + 1 - HW) / FOC, wx = cam.x + (ax + rx * u) * q - l.x, wz = cam.z + (az + rz * u) * q - l.z, wy = cam.y + (ay + ry * u) * q, d2 = wx * wx + wz * wz; if (d2 > R2) continue;
        let e, t; if (D < 0.05) { e = Math.sqrt(d2); t = 0.5; if (wy > 0.12) continue; } else { t = (wx * dx + wz * dz) / (d2 || 1e-6); if (t <= 0 || t > 1) continue; const cx = wx * t - dx, cz2 = wz * t - dz; e = Math.sqrt(cx * cx + cz2 * cz2); const gx = wx - dx, gz = wz - dz; if (gx * gx + gz * gz < 0.36 && wy > 0.1) continue; if (l.y + (wy - l.y) * t > h) continue; }
        if (e > r) continue; const g = e < r * 0.6 ? k8 : k8 + k * (e - r * 0.6) / (r * 0.4);
        for (let j = 0; j < 4; j++) { const n = i + (j & 1) + (j > 1 ? W : 0), c = lit[n]; if (n < lit.length && (c >> 8 & 255) < 200) lit[n] = (c & 0xff0000) | ((c >> 8 & 255) * g) << 8 | (rf ? (c & 255) * (1 - (1 - g) * rf) : c & 255); } } }
  }

  /* berkas cahaya tegak (sinar bulan dari atap bolong): warna piksel di belakangnya ditarik ke warna berkas */
  function shaft(x, z, r, k, c) {
    if (quality.tier < 1 || il) return; const dx = x - cam.x, dz = z - cam.z, HW = W / 2, HH = H / 2, D = dx * fx + dz * fz; if (D < -r) return; let x0 = 0, x1 = W; if (D > r * 1.5) { const X = HW + (dx * rx + dz * rz) * FOC / D, q = r * 1.3 * FOC / (D - r); x0 = Math.max(0, X - q) & ~1; x1 = Math.min(W, X + q); }
    const [cr, cg, cb] = c; for (let py = 0; py < H - 1; py += 2) { const v = (HH - py - 1) / FOC, ax = fx + ux * v, az = fz + uz * v; for (let px = x0; px < x1; px += 2) { const u = (px + 1 - HW) / FOC, a = ax + rx * u, b = az + rz * u, m = a * a + b * b, t = (dx * a + dz * b) / m; if (t < 0.1) continue; const e = Math.abs(dx * b - dz * a) / Math.sqrt(m); if (e >= r) continue; const i = py * W + px; if (zb[i] * t > 1) continue;
      const w = k * (1 - e / r) * Math.min(1, t / 2), n = 1 - w; for (let j = 0; j < 4; j++) { const q = i + (j & 1) + (j > 1 ? W : 0), p = col[q], l = lit[q]; if (zb[q] === 0) continue; col[q] = 0xff000000 | ((p >> 16 & 255) * n + cb * w) << 16 | ((p >> 8 & 255) * n + cg * w) << 8 | ((p & 255) * n + cr * w); const L = (l >> 8 & 255); if (L < 170) lit[q] = (l & 0xff00ff) | Math.min(180, L + 46 * w) << 8; } } }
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
  /* DESKTOP_480_TIER */ const quality = { mode: 'auto', tier: (typeof matchMedia === "function" && matchMedia("(pointer:coarse)").matches ? 2 : 4), ceil: 5, awal: 2, simpan: null };
  function fit() {
    if (!canvas) return;
    const w = TIERS[quality.tier], cw = canvas.clientWidth || innerWidth, ch = Math.max(1, canvas.clientHeight || innerHeight);
    const asp = Math.max(0.42, Math.min(2.4, cw / ch));
    if (asp < 1) resize(Math.max(90, Math.round(w * 0.9 * asp)), Math.round(w * 0.9)); /* HP tegak */
    else resize(w, Math.max(100, Math.round(w / asp)));
  }
  /* kalibrasi cepat lalu pemantauan anti-goyang: turunkan mutu GPU dulu sebelum menurunkan resolusi, dan makin hati-hati menaikkan jika pernah gagal */
  const tms = [], tfr = []; let buang = 3, kal = true, tenang = 0, sejakNaik = 99, tunggu = 8;
  const tengah = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
  const ganti = t => { quality.tier = t; buang = 3; tms.length = tfr.length = 0; fit(); if (quality.simpan) quality.simpan(t, quality.ceil); };
  function tune(dt, ms) {
    stats.ms = stats.ms * 0.95 + ms * 0.05;
    if (quality.mode !== 'auto' || dt > 0.25) return;
    if (buang > 0) { buang--; return; }
    tenang += dt; sejakNaik += dt;
    tms.push(ms); tfr.push(dt * 1000);
    if (tms.length < (kal ? 8 : 60)) return;
    const w = tengah(tms), f = tengah(tfr), t = quality.tier;
    tms.length = tfr.length = 0;
    if (t === 0 && w > 19 && !il) { il = 1; return; }
    if (il && w < 6) { il = 0; quality.ceil = 0; }
    if (f > 25 && w < 11 && typeof Sinar !== 'undefined' && Sinar.turun()) { tenang = 0; buang = 3; return; }
    if (w > 15 || (f > 27 && w > 9) || (f > 32 && typeof Sinar !== 'undefined' && Sinar.hidup)) {
      if (t > 0) {
        if (sejakNaik < 8) tunggu = Math.min(240, tunggu * 3);
        let n = t - 1;
        while (n > 0 && w * (0.3 + 0.7 * TIERS[n] * TIERS[n] / (TIERS[t] * TIERS[t])) > 11) n--;
        quality.ceil = Math.min(quality.ceil, t - 1, n + 1);
        tenang = 0; ganti(n);
      } else kal = false;
    } else if (w < 5 && f < 19 && t < 4) {
      const naik = TIERS[t + 1] / TIERS[t];
      if (w * naik * naik < 11) {
        if (t >= quality.ceil) { if (tenang < tunggu) { kal = false; return; } quality.ceil++; }
        tenang = sejakNaik = 0; ganti(t + 1);
      } else kal = false;
    } else kal = false;
  }
  function setQuality(q) {
    quality.mode = q; quality.ceil = 5; kal = true; buang = 3; tenang = 0; sejakNaik = 99; tunggu = 8; tms.length = tfr.length = 0; il = q === 'darurat' ? 1 : 0;
    if (typeof Sinar !== 'undefined') Sinar.X.mutu = q === 'kentang' || q === 'darurat' ? 0 : q === 'ringan' ? 1 : 2;
    quality.tier = q === 'kentang' || q === 'darurat' ? 0 : q === 'ringan' ? 1 : q === 'sedang' ? 3 : q === 'tinggi' ? 5 : quality.awal; fit();
  }
  return { set paksaCPU(v) { paksaCPU = v; }, get il() { return il; }, get foc() { return FOC; }, get basis() { return [rx, ry, rz, ux, uy, uz, fx, fy, fz]; }, init, resize, setFov, setTone, setAtt, tex, Builder, begin, draw, resolve, shadow, shaft, rekam, set palAt(f) { palAt = f; }, bake, lampAt, cam, stats, quality, fit, tune, setQuality, get W() { return W; }, get H() { return H; } };
})();
