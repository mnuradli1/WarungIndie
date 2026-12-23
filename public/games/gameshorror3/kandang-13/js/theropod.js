'use strict';
/* ============================================================================
   GENERATOR THEROPODA
   Tubuh dipahat sebagai medan jarak (SDF) lalu diubah jadi mesh (surface nets),
   diberi 26 tulang, warna, AO, gigi, mata, cakar, liur. Animasi kaki pakai IK.
   ========================================================================== */
class Field {
  constructor(mn, mx, c) {
    this.o = mn; this.c = c; this.nx = Math.ceil((mx[0] - mn[0]) / c) + 1; this.ny = Math.ceil((mx[1] - mn[1]) / c) + 1; this.nz = Math.ceil((mx[2] - mn[2]) / c) + 1;
    this.d = new Float32Array(this.nx * this.ny * this.nz).fill(9);
  }
  each(mn, mx, f) {
    const { o, c, nx, ny, nz, d } = this, R = (v, a, n) => clamp(Math.floor((v - o[a]) / c), 0, n - 1);
    const x0 = R(mn[0], 0, nx), x1 = R(mx[0] + c, 0, nx), y0 = R(mn[1], 1, ny), y1 = R(mx[1] + c, 1, ny), z0 = R(mn[2], 2, nz), z1 = R(mx[2] + c, 2, nz);
    for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) { let i = (z * ny + y) * nx + x0; for (let x = x0; x <= x1; x++, i++) d[i] = f(o[0] + x * c, o[1] + y * c, o[2] + z * c, d[i]); }
  }
  prim(p) {
    const m = p.k + this.c * 5, r = Math.max(p.r1, p.r2) + m, a = p.a, b = p.b, k = p.k;
    this.each([Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.min(a[2], b[2]) - r], [Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, Math.max(a[2], b[2]) + r], (x, y, z, o) => {
      const d = primD(p, x, y, z);
      if (p.sub) { const h = Math.max(k - Math.abs(o + d), 0) / k; return Math.max(o, -d) + h * h * k * .25; }
      const h = Math.max(k - Math.abs(o - d), 0) / k; return Math.min(o, d) - h * h * k * .25;
    });
  }
  at(x, y, z) {
    const { o, c, nx, ny, nz, d } = this; x = clamp((x - o[0]) / c, 0, nx - 1.001); y = clamp((y - o[1]) / c, 0, ny - 1.001); z = clamp((z - o[2]) / c, 0, nz - 1.001);
    const xi = x | 0, yi = y | 0, zi = z | 0, fx = x - xi, fy = y - yi, fz = z - zi, i = (zi * ny + yi) * nx + xi, s = nx, t = nx * ny, l = (a, b, f) => a + (b - a) * f;
    return l(l(l(d[i], d[i + 1], fx), l(d[i + s], d[i + s + 1], fx), fy), l(l(d[i + t], d[i + t + 1], fx), l(d[i + t + s], d[i + t + s + 1], fx), fy), fz);
  }
  mesh() {
    const { o, c, nx, ny, nz, d } = this, P = [], I = [], id = new Int32Array(d.length).fill(-1), t = nx * ny, co = [0, 1, nx, nx + 1, t, t + 1, t + nx, t + nx + 1];
    const E = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      const i = (z * ny + y) * nx + x; let m = 0; for (let k = 0; k < 8; k++) if (d[i + co[k]] < 0) m |= 1 << k;
      if (m === 0 || m === 255) continue; let sx = 0, sy = 0, sz = 0, n = 0;
      for (let e = 0; e < 24; e += 2) {
        const a = E[e], b = E[e + 1]; if ((m >> a & 1) === (m >> b & 1)) continue; const da = d[i + co[a]], f = da / (da - d[i + co[b]]);
        sx += (a & 1) + ((b & 1) - (a & 1)) * f; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * f; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * f; n++;
      }
      id[i] = P.length / 3; P.push(o[0] + (x + sx / n) * c, o[1] + (y + sy / n) * c, o[2] + (z + sz / n) * c);
    }
    const q = (a, b, e, f, fl) => { if (a < 0 || b < 0 || e < 0 || f < 0) return; fl ? I.push(a, e, b, a, f, e) : I.push(a, b, e, a, e, f); };
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const i = (z * ny + y) * nx + x, s = d[i] < 0;
      if (s !== d[i + 1] < 0) q(id[i], id[i - nx], id[i - nx - t], id[i - t], !s);
      if (s !== d[i + nx] < 0) q(id[i], id[i - t], id[i - t - 1], id[i - 1], !s);
      if (s !== d[i + t] < 0) q(id[i], id[i - 1], id[i - 1 - nx], id[i - nx], !s);
    }
    return { P, I };
  }
}
function primD(p, x, y, z) {
  const a = p.a, b = p.b, bx = b[0] - a[0], by = (b[1] - a[1]), bz = (b[2] - a[2]), L = bx * bx + by * by + bz * bz;
  const px = x - a[0], py = y - a[1], pz = z - a[2], h = L > 1e-9 ? clamp((px * bx + py * by + pz * bz) / L, 0, 1) : 0;
  const dx = px - bx * h, dy = (py - by * h) * p.sy, dz = (pz - bz * h) * p.sz; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.r1 + (p.r2 - p.r1) * h);
}
const B = { root: 0, sp1: 1, chest: 2, nk1: 3, nk2: 4, nk3: 5, head: 6, jaw: 7, t1: 8, t2: 9, t3: 10, t4: 11, th: 12, sh: 13, me: 14, ft: 15, ua: 20, fa: 21, ha: 22 };
const PARENT = [-1, 0, 1, 2, 3, 4, 5, 6, 0, 8, 9, 10, 0, 12, 13, 14, 0, 16, 17, 18, 2, 20, 21, 2, 23, 24];

/* kumpulan vertex kulit: 32 byte per vertex */
class Skin {
  constructor() { this.p = []; this.n = []; this.c = []; this.x = []; this.b = []; this.w = []; this.i = []; this.count = 0; }
  v(p, n, c, x, b, w) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.c.push(c[0], c[1], c[2], c[3] === undefined ? 1 : c[3]); this.x.push(x[0], x[1], x[2], x[3]); this.b.push(b[0], b[1] || 0, b[2] || 0, 0); this.w.push(w[0], w[1] || 0, w[2] || 0, 0); return this.count++; }
  /* kerucut melengkung: gigi, cakar, duri, liur */
  spike(p, dir, bend, len, rad, bone, c0, c1, x, seg, rings) {
    seg = seg || 6; rings = rings || 4; let d = norm3(dir); const s = Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let u = norm3(cross3(s, d)), q = p.slice(); const base = this.count, st = len / rings;
    for (let r = 0; r <= rings; r++) {
      const t = r / rings, R = rad * Math.pow(1 - t, .75) + rad * .02, w = cross3(d, u);
      for (let k = 0; k <= seg; k++) { const a = k / seg * TAU, ca = Math.cos(a), sa = Math.sin(a), n = [u[0] * ca + w[0] * sa, u[1] * ca + w[1] * sa, u[2] * ca + w[2] * sa]; this.v([q[0] + n[0] * R, q[1] + n[1] * R, q[2] + n[2] * R], n, [lerp(c0[0], c1[0], t), lerp(c0[1], c1[1], t), lerp(c0[2], c1[2], t), lerp(.35, 1, smooth(0, .5, t))], x, [bone], [1]); }
      q = [q[0] + d[0] * st, q[1] + d[1] * st, q[2] + d[2] * st]; d = norm3([d[0] + bend[0] / rings, d[1] + bend[1] / rings, d[2] + bend[2] / rings]); u = norm3(cross3(cross3(d, u), d));
    }
    const W = seg + 1; for (let r = 0; r < rings; r++) for (let k = 0; k < seg; k++) { const a = base + r * W + k; this.i.push(a, a + 1, a + W + 1, a, a + W + 1, a + W); }
  }
  /* bola mata dengan pupil celah */
  eye(p, dir, r, bone, iris, slit) {
    const d = norm3(dir), u = norm3(cross3([0, 1, 0], d)), w = cross3(d, u), base = this.count, S = 20, Rg = 9;
    for (let j = 0; j <= Rg; j++) for (let k = 0; k <= S; k++) {
      const a = j / Rg * 1.75, b = k / S * TAU, sa = Math.sin(a), ca = Math.cos(a), x = sa * Math.cos(b), y = sa * Math.sin(b), n = [d[0] * ca + u[0] * x + w[0] * y, d[1] * ca + u[1] * x + w[1] * y, d[2] * ca + u[2] * x + w[2] * y];
      const pup = smooth(slit * 1.5, slit * .7, Math.abs(x) + y * y * slit * 2.2), rim = smooth(.62, .82, sa * (a > 1.57 ? 2 : 1)), f = .55 + .45 * N.vn(b * 6, a * 3, 64);
      const e = (1 - pup) * (1 - rim); this.v([p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r], n, [lerp(iris[0] * f * (1 - pup), .10, rim), lerp(iris[1] * f * (1 - pup), .05, rim), lerp(iris[2] * f * (1 - pup), .04, rim), 1], [1, e, 0, 0], [bone], [1]);
    }
    const W = S + 1; for (let j = 0; j < Rg; j++) for (let k = 0; k < S; k++) { const a = base + j * W + k; this.i.push(a, a + W + 1, a + 1, a, a + W, a + W + 1); }
  }
  /* bagian organik dari daftar prim */
  organ(prims, cell, soft, color, o) {
    o = o || {}; const mn = [9e9, 9e9, 9e9], mx = [-9e9, -9e9, -9e9], M = cell * 7;
    for (const p of prims) if (!p.sub) for (let a = 0; a < 3; a++) { const r = Math.max(p.r1, p.r2) + M; mn[a] = Math.min(mn[a], p.a[a] - r, p.b[a] - r); mx[a] = Math.max(mx[a], p.a[a] + r, p.b[a] + r); }
    const f = new Field(mn, mx, cell); for (const p of prims) f.prim(p);
    if (o.cut) f.each(mn, mx, (x, y, z, d) => { const h = o.cut(x, y, z), k = o.cutK || cell * 2, t = Math.max(k - Math.abs(d - h), 0) / k; return Math.max(d, h) + t * t * k * .25; });
    if (o.disp) f.each(mn, mx, (x, y, z, d) => Math.abs(d) < cell * 5 ? d + o.disp(x, y, z) : d);
    const { P, I } = f.mesh(), base = this.count, bp = prims.filter(p => !p.sub && p.bone !== undefined), e = cell * .9;
    for (let i = 0; i < P.length; i += 3) {
      const x = P[i], y = P[i + 1], z = P[i + 2]; let n = [f.at(x + e, y, z) - f.at(x - e, y, z), f.at(x, y + e, z) - f.at(x, y - e, z), f.at(x, y, z + e) - f.at(x, y, z - e)]; n = norm3(n);
      let ao = 0; for (const h of [2, 4, 7]) ao += clamp(f.at(x + n[0] * h * cell, y + n[1] * h * cell, z + n[2] * h * cell) / (h * cell), 0, 1); ao = Math.pow(clamp(ao / 3, 0, 1), 1.5);
      let dm = 1e9; const W = {}; const ds = bp.map(p => { const d = primD(p, x, y, z); if (d < dm) dm = d; return d; });
      for (let k = 0; k < bp.length; k++) { const w = Math.exp(-(ds[k] - dm) / soft); if (w > .02 && w > (W[bp[k].bone] || 0)) W[bp[k].bone] = w; }
      const s = Object.keys(W).map(Number).sort((a, b) => W[b] - W[a]).slice(0, 3), t = s.reduce((a, b) => a + W[b], 0), c = color([x, y, z], n, ao);
      this.v([x, y, z], n, [c[0], c[1], c[2], ao * (c[7] === undefined ? 1 : c[7])], [c[3], c[4] || 0, o.z || 0, c[5] === undefined ? 1 : c[5]], s, s.map(b => W[b] / t));
    }
    for (const k of I) this.i.push(base + k);
  }
  /* cerminkan rentang vertex ke sisi lain (z -> -z), tulang digeser */
  mirror(v0, i0, map) {
    const v1 = this.count, i1 = this.i.length; for (let k = v0; k < v1; k++) { const a = k * 3, b = k * 4; this.v([this.p[a], this.p[a + 1], -this.p[a + 2]], [this.n[a], this.n[a + 1], -this.n[a + 2]], this.c.slice(b, b + 4), this.x.slice(b, b + 4), [map(this.b[b]), map(this.b[b + 1]), map(this.b[b + 2])], this.w.slice(b, b + 3)); }
    for (let k = i0; k < i1; k += 3) this.i.push(this.i[k] - v0 + v1, this.i[k + 2] - v0 + v1, this.i[k + 1] - v0 + v1);
  }
  build(gl) {
    const n = this.count, ab = new ArrayBuffer(n * 32), f = new Float32Array(ab), s = new Int8Array(ab), u = new Uint8Array(ab), Q = (x) => clamp(Math.round(x * 255), 0, 255); if (n > 65535) console.error('dino terlalu besar', n);
    for (let i = 0; i < n; i++) {
      const o = i * 32; for (let a = 0; a < 3; a++) { f[i * 8 + a] = this.p[i * 3 + a]; s[o + 12 + a] = clamp(Math.round(this.n[i * 3 + a] * 127), -127, 127); }
      for (let a = 0; a < 4; a++) { u[o + 16 + a] = Q(this.c[i * 4 + a]); u[o + 20 + a] = Q(this.x[i * 4 + a]); u[o + 24 + a] = this.b[i * 4 + a]; }
      const w0 = Q(this.w[i * 4]), w1 = Q(this.w[i * 4 + 1]); u[o + 28] = w0; u[o + 29] = Math.min(w1, 255 - w0); u[o + 30] = 255 - w0 - u[o + 29]; if (!this.w[i * 4 + 2] && u[o + 30]) { u[o + 28] += u[o + 30]; u[o + 30] = 0; }
    }
    const vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, ab, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(this.i), gl.STATIC_DRAW);
    return { vb, ib, count: this.i.length, verts: n };
  }
}
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm3 = (a) => { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/* ---------- kerangka + animasi ---------- */
class Rig {
  constructor(J, g) {
    this.J = J; this.g = g; this.rot = new Float32Array(78); this.out = new Float32Array(312); this.W = PARENT.map(() => new Float32Array(12)); this.off = [0, 0, 0];
    const L = this.L = {}, h = J[12], k = J[13], a = J[14], t = J[15], ds = (p, q) => hyp(p[0] - q[0], p[1] - q[1]), an = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
    L.a = ds(h, k); L.b = ds(k, a); L.c = ds(a, t); L.ra = an(h, k); L.rb = an(k, a); L.rc = an(a, t); this.pose();
  }
  set(b, rx, ry, rz) { this.rot[b * 3] = rx; this.rot[b * 3 + 1] = ry; this.rot[b * 3 + 2] = rz; }
  pose() {
    const { J, rot, W, out } = this;
    for (let b = 0; b < 26; b++) {
      const cx = Math.cos(rot[b * 3]), sx = Math.sin(rot[b * 3]), cy = Math.cos(rot[b * 3 + 1]), sy = Math.sin(rot[b * 3 + 1]), cz = Math.cos(rot[b * 3 + 2]), sz = Math.sin(rot[b * 3 + 2]);
      const l = [cy * cz, -cy * sz * cx - sy * sx, cy * sz * sx - sy * cx, sz, cz * cx, -cz * sx, sy * cz, -sy * sz * cx + cy * sx, sy * sz * sx + cy * cx], w = W[b], p = PARENT[b], j = J[b];
      if (p < 0) { for (let r = 0; r < 3; r++) { w[r * 4] = l[r * 3]; w[r * 4 + 1] = l[r * 3 + 1]; w[r * 4 + 2] = l[r * 3 + 2]; w[r * 4 + 3] = j[r] + this.off[r]; } }
      else { const P = W[p], q = J[p], dx = j[0] - q[0], dy = j[1] - q[1], dz = j[2] - q[2]; for (let r = 0; r < 3; r++) { const a = P[r * 4], c = P[r * 4 + 1], d = P[r * 4 + 2]; w[r * 4] = a * l[0] + c * l[3] + d * l[6]; w[r * 4 + 1] = a * l[1] + c * l[4] + d * l[7]; w[r * 4 + 2] = a * l[2] + c * l[5] + d * l[8]; w[r * 4 + 3] = a * dx + c * dy + d * dz + P[r * 4 + 3]; } }
      if (b === 6 && this.g.head) for (let r = 0; r < 3; r++) { w[r * 4] *= this.g.head; w[r * 4 + 1] *= this.g.head; w[r * 4 + 2] *= this.g.head; }
    }
    const O = out;
    for (let b = 0; b < 26; b++) for (let r = 0; r < 3; r++) { const w = W[b], j = J[b], k = b * 12 + r * 4; O[k] = w[r * 4]; O[k + 1] = w[r * 4 + 1]; O[k + 2] = w[r * 4 + 2]; O[k + 3] = w[r * 4 + 3] - (w[r * 4] * j[0] + w[r * 4 + 1] * j[1] + w[r * 4 + 2] * j[2]); }
  }
  /* titik pose diam pada tulang b -> ruang model */
  point(b, p) { const O = this.out, k = b * 12, f = (r) => O[k + r * 4] * p[0] + O[k + r * 4 + 1] * p[1] + O[k + r * 4 + 2] * p[2] + O[k + r * 4 + 3]; return [f(0), f(1), f(2)]; }
  leg(side, fx, fy, al, toe, splay) {
    const L = this.L, J = this.J, b = side ? 16 : 12, rp = this.rot[2], c = Math.cos(rp), s = Math.sin(rp), x = fx - J[0][0] - this.off[0], y = fy - J[0][1] - this.off[1], X = x * c + y * s + J[0][0], Y = -x * s + y * c + J[0][1]; al -= rp;
    const h = J[12], ax = X + Math.cos(al) * L.c, ay = Y + Math.sin(al) * L.c; let dx = ax - h[0], dy = ay - h[1], D = clamp(hyp(dx, dy), Math.abs(L.a - L.b) + .01, (L.a + L.b) * .998);
    const be = Math.atan2(dy, dx), A = be + Math.acos(clamp((L.a * L.a + D * D - L.b * L.b) / (2 * L.a * D), -1, 1)), kx = h[0] + Math.cos(A) * L.a, ky = h[1] + Math.sin(A) * L.a, nx = h[0] + Math.cos(be) * D, ny = h[1] + Math.sin(be) * D;
    const r1 = A - L.ra, r2 = Math.atan2(ny - ky, nx - kx) - L.rb, r3 = Math.atan2(Y - ny, X - nx) - L.rc;
    this.set(b, 0, splay || 0, r1); this.set(b + 1, 0, 0, r2 - r1); this.set(b + 2, 0, 0, r3 - r2); this.set(b + 3, 0, 0, toe - rp - r3);
  }
  /* o: phase, move 0..1, run 0..1, t, hy, hp (arah kepala), jaw, crouch, tail, arm, lean, roll, breath */
  animate(o) {
    const g = this.g, ph = o.phase, mv = o.move, run = o.run, t = o.t, S = Math.sin, br = S(t * (o.br || 1.6)) * (o.breath === undefined ? 1 : o.breath), J = this.J;
    const bob = S(ph * TAU * 2) * g.bob * mv * (1 + run), sway = S(ph * TAU);
    this.off = [0, bob - g.crouch * o.crouch - g.bob * run * 1.5, sway * g.bob * .5 * mv];
    this.rot.fill(0); const lean = (o.lean || 0) - run * .10;
    this.set(0, sway * .035 * mv + (o.roll || 0), sway * -.05 * mv, lean + br * .006);
    this.set(1, 0, sway * .04 * mv, br * .012 + S(ph * TAU * 2 + .5) * .02 * mv); this.set(2, 0, sway * .04 * mv, br * .014 - lean * .4);
    const nod = S(ph * TAU * 2 + 1.1) * .035 * mv, hy = o.hy || 0, hp = o.hp || 0, up = (o.neck || 0) - o.crouch * .16 - run * .16;
    this.set(3, 0, hy * .28 - sway * .03 * mv, up * .5 + nod + hp * .15); this.set(4, 0, hy * .3, up * .5 - nod + hp * .15); this.set(5, 0, hy * .22, -up * .35 + hp * .2);
    this.set(6, o.tilt || 0, hy * .2, -up * .65 - lean * .6 + hp * .5 - nod * .6); this.set(7, 0, o.jawSide || 0, -(o.jaw || 0));
    const tl = o.tail || 0; for (let i = 0; i < 4; i++) { const w = S(t * 1.1 - i * .75) * .05 + S(ph * TAU - i * .8) * .07 * mv; this.set(8 + i, 0, w * (1 + i * .35) + tl * (.3 + i * .12), -.03 + S(t * .8 - i * .6) * .02 - lean * .25 + run * .02 + (i > 1 ? .04 : 0)); }
    const a = o.arm || 0, aw = S(ph * TAU * 2) * .12 * mv; for (let s = 0; s < 2; s++) { const b = 20 + s * 3, q = s ? -1 : 1, tw = S(t * 2.3 + s * 2) * .05; this.set(b, 0, q * a * .25, a * .9 + aw + tw); this.set(b + 1, 0, q * -a * .2, a * .5 - .15 + tw * 2); this.set(b + 2, q * .15, 0, a * .3 + S(t * 3.1 + s) * .08); }
    const du = lerp(g.duty[0], g.duty[1], run), st = lerp(g.stride[0], g.stride[1], run), tr = st * du, H = J[15];
    for (let s = 0; s < 2; s++) {
      const p = ((ph + s * .5) % 1 + 1) % 1; let x, y = 0, al, toe = 0;
      if (p < du) { const k = p / du; x = tr * (.5 - k); al = lerp(2.05, 1.25, k * k); toe = -smooth(.72, 1, k) * .75; y = smooth(.72, 1, k) * g.lift * .22; }
      else { const k = (p - du) / (1 - du), e = smooth(0, 1, k); x = tr * (e - .5); y = Math.sin(k * Math.PI) * g.lift * (1 + run * .8) + (1 - k) * (1 - k) * g.lift * .22; al = lerp(1.25, 2.05, k) + Math.sin(k * Math.PI) * .75; toe = lerp(-.75, .18, smooth(0, .75, k)) * (1 - smooth(.8, 1, k)); }
      const r = this.L.rc + Math.PI, id = s ? -g.idle : g.idle; this.leg(s, H[0] + lerp(id, x, mv), H[1] + y * mv, lerp(r + (s ? .06 : -.05), al, mv), toe * mv);
    }
    this.pose();
  }
}
/* daftar prim ringkas */
function primList() {
  const l = []; const P = (bone, a, b, r1, r2, k, sz, sy) => { const p = { bone, a, b, r1, r2, k: k || .05, sz: sz || 1, sy: sy || 1 }; l.push(p); return p; };
  const S = (bone, off, a, b, r1, r2, k, sz, sy) => { P(bone, a, b, r1, r2, k, sz, sy); return P(bone + off, [a[0], a[1], -a[2]], [b[0], b[1], -b[2]], r1, r2, k, sz, sy); };
  const X = (a, r, k, sz, sy, b) => { l.push({ sub: 1, a, b: b || a, r1: r, r2: r, k: k || .01, sz: sz || 1, sy: sy || 1 }); l.push({ sub: 1, a: [a[0], a[1], -a[2]], b: b ? [b[0], b[1], -b[2]] : [a[0], a[1], -a[2]], r1: r, r2: r, k: k || .01, sz: sz || 1, sy: sy || 1 }); };
  return { l, P, S, X };
}
/* tulang belakang menonjol sepanjang punggung */
function vertebrae(L, list, gap, r, k) { for (const p of list) { const n = Math.max(1, Math.round(Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]) / gap)), dx = p.b[0] - p.a[0], dy = p.b[1] - p.a[1], l = hyp(dx, dy), s = dx < 0 ? -1 : 1, ux = -dy / l * s, uy = dx / l * s; for (let i = 0; i < n; i++) { const t = (i + .5) / n, R = lerp(p.r1, p.r2, t) * .97, c = [p.a[0] + dx * t + ux * R, p.a[1] + dy * t + uy * R, 0]; L.push({ bone: p.bone, a: c, b: [c[0] - r * .6 * s, c[1] + r * .5, 0], r1: r, r2: r * .6, k, sz: 1.5, sy: 1 }); } } }

function skinTexture(R, size) {
  const B0 = new Uint8Array(size * size * 4), H = new Float32Array(size * size), G = new Float32Array(size * size);
  for (let y = 0, k = 0; y < size; y++) for (let x = 0; x < size; x++, k++) {
    const u = x / size, v = y / size, wx = N.fbm(u, v, 6, 2) * .05, wy = N.fbm(u, v + .5, 6, 2) * .05; let w = N.worley((u + wx) * 13, (v + wy) * 13, 13); const big = smooth(.02, .30, w.f2 - w.f1), bi = w.id; w = N.worley(u * 41, v * 41, 41); const sm = smooth(.02, .36, w.f2 - w.f1), m = smooth(.42, .62, N.fbm(u, v, 5, 3));
    const wr = Math.abs(N.fbm(u, v, 9, 4) - .5) * 2; H[k] = clamp(lerp(sm * .62 + .1, big * (.55 + .35 * bi) + sm * .16, m) * smooth(0, .10, wr) + .06 * N.vn(u * 128, v * 128, 128), 0, 1); G[k] = .35 + .65 * N.fbm(u, v, 7, 4);
  }
  R.nrm(B0, H, size, size, 3.2); for (let k = 0; k < size * size; k++) { B0[k * 4 + 2] = H[k] * 255; B0[k * 4 + 3] = clamp(G[k], 0, 1) * 255; } return R.tex(B0, size, size);
}

/* ============================ RAPTOR MUTAN ================================= */
function buildRaptor(q) {
  const HX = 1.33, HY = 1.86, J = [[0, 1.2, 0], [.18, 1.24, 0], [.5, 1.26, 0], [.84, 1.36, 0], [1.06, 1.5, 0], [1.2, 1.69, 0], [HX, HY, 0], [HX + .015, HY - .05, 0], [-.2, 1.22, 0], [-.62, 1.22, 0], [-1.1, 1.2, 0], [-1.6, 1.17, 0], [0, 1.14, .15], [.29, .74, .19], [-.12, .42, .19], [.06, .06, .19], 0, 0, 0, 0, [.76, 1.2, .16], [.62, .98, .2], [.84, .86, .2], 0, 0, 0];
  for (let i = 0; i < 4; i++) J[16 + i] = [J[12 + i][0], J[12 + i][1], -J[12 + i][2]]; for (let i = 0; i < 3; i++) J[23 + i] = [J[20 + i][0], J[20 + i][1], -J[20 + i][2]];
  const sk = new Skin(), rnd = RNG(7), nz = (p, f) => N.n3(p[0] * f + 40, p[1] * f + 40, p[2] * f + 40);
  /* kulit pucat keabu-abuan, bekas luka, noda darah di moncong */
  const col = (p, n, ao) => {
    const a = nz(p, 5), b = nz(p, 17), st = smooth(.50, .60, nz([p[0] * 3.2, p[1] * .7, p[2] * .7], 3.6)) * smooth(-.35, .5, n[1]), be = smooth(.1, -.75, n[1]); let c = [.40 + a * .10, .385 + a * .08, .365 + a * .05];
    c = c.map((x, i) => lerp(x, [.15, .145, .155][i], st * .85)); c = c.map((x, i) => lerp(x, [.56, .47, .43][i], be * .6)); const v = smooth(.62, .72, b) * .35; c = [c[0] + v * .12, c[1] - v * .08, c[2] - v * .05];
    const sc = Math.abs(((p[0] * 1.6 + p[1] * 2.3) % .17 + .17) % .17 - .085) < .007 && nz(p, 2.2) > .60 ? 1 : 0; if (sc) c = [.50, .22, .20];
    c = c.map(x => x * (.62 + .38 * ao)); return [c[0], c[1], c[2], .42 + b * .25, 0, 1];
  };
  /* --- badan --- */
  let L = primList(); const T = [L.P(0, [-.16, 1.21, 0], [.16, 1.235, 0], .175, .19, .06, 1.3), L.P(1, [.16, 1.235, 0], [.5, 1.255, 0], .165, .215, .08, 1.18), L.P(2, [.5, 1.255, 0], [.84, 1.34, 0], .22, .155, .08, 1.18), L.P(3, [.84, 1.36, 0], [1.06, 1.5, 0], .125, .092, .07, 1.1), L.P(4, [1.06, 1.5, 0], [1.2, 1.69, 0], .09, .08, .05, 1.1), L.P(5, [1.2, 1.69, 0], [HX + .02, HY + .01, 0], .08, .082, .05, 1.1)];
  const TT = [L.P(8, [-.18, 1.22, 0], [-.62, 1.22, 0], .145, .095, .06, 1.15), L.P(9, [-.62, 1.22, 0], [-1.1, 1.2, 0], .094, .062, .04), L.P(10, [-1.1, 1.2, 0], [-1.6, 1.17, 0], .062, .04, .03), L.P(11, [-1.6, 1.17, 0], [-2.2, 1.17, 0], .04, .02, .03)];
  L.S(12, 4, [0, 1.17, .12], [.28, .75, .185], .165, .075, .07, 1.15); L.S(12, 4, [-.12, 1.13, .11], [.14, .84, .17], .10, .05, .05); L.S(13, 4, [.29, .74, .19], [-.12, .42, .19], .068, .032, .04); L.S(13, 4, [.21, .70, .19], [.05, .54, .19], .066, .036, .04);
  L.S(2, 0, [.72, 1.26, .12], [.77, 1.18, .16], .095, .06, .06); L.S(3, 0, [.88, 1.42, .055], [1.05, 1.56, .045], .028, .024, .03); L.S(4, 0, [1.05, 1.56, .045], [1.26, 1.80, .045], .024, .024, .03);
  L.P(4, [1.02, 1.36, 0], [1.2, 1.6, 0], .03, .03, .06); vertebrae(L.l, T.concat(TT.slice(0, 3)), .062, .021, .022);
  const ribs = (x, y, z) => { const m = smooth(.16, .26, x) * smooth(.88, .74, x) * smooth(.05, .10, Math.abs(z)) * smooth(1.40, 1.33, y) * smooth(1.04, 1.12, y); return m * .0105 * Math.sin((x + (y - 1.2) * .45) * TAU / .078) + (N.n3(x * 26, y * 26, z * 26) - .5) * .008 + (x < .2 && x > -.3 ? smooth(.16, .10, Math.abs(z)) * .0 : 0); };
  sk.organ(L.l, .023 * q, .035, col, { disp: ribs });
  /* --- kepala atas --- */
  const h = (x, y, z) => [HX + x, HY + y, z]; L = primList(); const H = B.head;
  L.P(H, h(-.01, .01, 0), h(.09, .035, 0), .078, .078, .03, 1.05); L.P(H, h(.08, .015, 0), h(.27, .0, 0), .072, .052, .03, 1.15); L.P(H, h(.27, .0, 0), h(.435, -.012, 0), .052, .034, .03, 1.1);
  L.S(H, 0, h(.06, .082, .050), h(.19, .056, .052), .017, .019, .012); L.S(H, 0, h(.185, .064, .040), h(.40, .022, .016), .016, .009, .014); L.S(H, 0, h(.02, -.03, .055), h(.11, -.025, .062), .036, .024, .022); L.S(H, 0, h(.10, -.035, .055), h(.27, -.034, .042), .017, .015, .012); L.S(H, 0, h(.27, -.034, .042), h(.44, -.03, .014), .015, .013, .012);
  L.S(H, 0, h(.175, .012, .062), h(.12, -.012, .068), .010, .013, .010); for (let i = 0; i < 9; i++) L.P(H, h(.17 + i * .03, .066 - i * .0062 + (i % 2) * .003, 0), h(.17 + i * .03, .068 - i * .0062, 0), .008, .008, .008);
  L.X(h(.135, .036, .075), .0275, .010); L.X(h(.418, .008, .024), .0085, .006, 1, 1, h(.402, .012, .024)); L.X(h(.255, .006, .066), .022, .022, 1, 1, h(.315, .0, .055)); L.X(h(.02, .03, .083), .010, .010);
  const lip = (x) => HY - .040 + .012 * Math.sin((x - HX) * 17) * smooth(.0, .15, x - HX), hd = (x, y, z) => (N.n3(x * 60, y * 60, z * 60) - .5) * .0052 + (N.n3(x * 150, y * 150, z * 150) - .5) * .0022;
  const mouth = (up) => (p, n, ao) => {
    const x = p[0] - HX, inn = (up ? smooth(-.55, -.9, n[1]) * smooth(lip(p[0]) + .014, lip(p[0]) + .002, p[1]) : smooth(.5, .85, n[1]) * smooth(.036, .02, Math.abs(p[2]) - .02 * (1 - x * 2))) * smooth(-.02, .05, x); let c = col([p[0] * 1.6, p[1] * 1.6, p[2] * 1.6], n, ao), g = smooth(.018, .002, Math.abs(p[1] - lip(p[0]))) * smooth(.04, .12, x);
    const bl = smooth(.50, .66, nz(p, 21)) * smooth(.12, .34, x) * smooth(.05, -.03, p[1] - HY) * .95; c = [lerp(c[0], .30, bl), lerp(c[1], .035, bl), lerp(c[2], .03, bl), lerp(c[3], .95, bl), 0, 1]; c = [lerp(c[0], .36, g * .8), lerp(c[1], .13, g * .8), lerp(c[2], .13, g * .8), lerp(c[3], .9, g), 0, 1];
    const rd = .5 + .5 * Math.sin(x * 260); return [lerp(c[0], (.40 + rd * .07) * lerp(.35, 1, smooth(.0, .34, x)), inn), lerp(c[1], (.13 + rd * .03) * lerp(.35, 1, smooth(.0, .34, x)), inn), lerp(c[2], (.13 + rd * .03) * lerp(.35, 1, smooth(.0, .34, x)), inn), lerp(c[3], 1, inn), 0, lerp(1, .25, inn)];
  };
  sk.organ(L.l, .0072 * q, .012, mouth(1), { cut: (x, y, z) => lip(x) - y, cutK: .008, disp: hd, z: .75 });
  /* --- rahang bawah --- */
  L = primList(); const K = B.jaw; L.S(K, 0, h(-.005, -.058, .056), h(.20, -.074, .044), .024, .021, .015); L.S(K, 0, h(.20, -.074, .044), h(.425, -.058, .012), .021, .016, .015); L.P(K, h(.06, -.079, 0), h(.36, -.071, 0), .017, .015, .03, .45); L.P(K, h(.40, -.064, 0), h(.43, -.062, 0), .017, .014, .01); L.S(K, 0, h(.0, -.05, .06), h(.05, -.075, .05), .03, .026, .02);
  sk.organ(L.l, .0072 * q, .012, mouth(0), { cut: (x, y, z) => y - lip(x) + .004, cutK: .008, disp: hd, z: .75 });
  L = primList(); L.P(K, h(.05, -.062, 0), h(.2, -.050, 0), .018, .017, .02, .7); L.P(K, h(.2, -.050, 0), h(.34, -.055, 0), .017, .007, .02, .8); sk.organ(L.l, .008 * q, .02, (p, n, ao) => [.38 + nz(p, 60) * .1, .13, .15, .95, 0, .4]);
  /* gigi: panjang tak beraturan, gusi gelap, ujung gading */
  const row = (t, up) => { const x = lerp(.075, .432, t), z = t < .5 ? lerp(.058, .043, t * 2) : lerp(.043, .009, Math.pow(t * 2 - 1, 1.35)); return h(x, (lip(HX + x) - HY) + (up ? .007 : -.010), z); };
  for (let i = 0; i < 15; i++) for (const s of [1, -1]) {
    const t = (i + .3 + rnd() * .3) / 15, p = row(t, 1), big = .016 + .021 * Math.sin(t * Math.PI * .95) * (.6 + rnd() * .75); if (rnd() > .06) sk.spike([p[0], p[1], p[2] * s], [-.08, -1, s * .16], [-.5, 0, -s * .12], big * 1.15, .0050 + big * .07, H, [.30, .16, .08], [.80, .74, .58], [.85, 0, 0, .12], 6, 4);
    if (i < 13) { const u = (i + .6 + rnd() * .3) / 14, r = row(u, 0), l = .012 + .015 * Math.sin(u * Math.PI) * (.6 + rnd() * .7); if (rnd() > .08) sk.spike([r[0], r[1] - .004, r[2] * s * .93], [-.05, 1, s * .10], [-.45, 0, 0], l * 1.15, .0045 + l * .07, K, [.30, .15, .08], [.78, .72, .56], [.85, 0, 0, .12], 6, 4); }
  }
  /* liur menggantung */
  for (let i = 0; i < 7; i++) { const t = .25 + rnd() * .7, p = row(t, 1), s = rnd() > .5 ? 1 : -1; sk.spike([p[0], p[1] - .01, p[2] * s], [0, -1, 0], [0, 0, 0], .03 + rnd() * .075, .0016, i % 3 ? H : K, [.55, .5, .48], [.62, .58, .55], [1, .03, 0, 0], 4, 3); }
  for (const s of [1, -1]) sk.eye(h(.135, .036, .0505 * s), [.42, .06, s], .0245, H, [.98, .62, .10], .13);
  /* duri keratin di tengkuk */
  for (let i = 0; i < 46; i++) { const t = i / 46, seg = t < .3 ? 5 : t < .6 ? 4 : t < .85 ? 3 : 2, a = J[seg], b = seg === 5 ? J[6] : J[seg + 1], f = rnd(), s = (rnd() - .5), rad = [0, 0, .17, .115, .085, .078][seg]; const x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), dx = b[0] - a[0], dy = b[1] - a[1], l = hyp(dx, dy); const nx = -dy / l, ny = dx / l; sk.spike([x + nx * rad * .95, y + ny * rad * .95, s * rad * 1.1], [nx - .9 * dx / l, ny - .5 * dy / l, s * .9], [-.4, -.15, 0], .06 + rnd() * .10, .0042, seg, [.10, .08, .08], [.30, .25, .22], [.5, 0, 0, .2], 4, 3); }
  /* --- kaki & lengan (dicerminkan) --- */
  const v0 = sk.count, i0 = sk.i.length; L = primList(); const F = B.ft; L.P(14, [-.12, .42, .19], [.055, .075, .19], .036, .029, .02); L.P(14, [-.125, .43, .19], [-.10, .40, .19], .038, .036, .02); L.P(F, [.05, .06, .19], [.09, .05, .19], .034, .032, .02, 1, 1.1);
  const toes = [[.24, .235], [.255, .175], [.14, .135]]; toes.forEach(([x, z], i) => { if (i === 2) { L.P(F, [.07, .06, .17], [.12, .095, .14], .02, .018, .015); return; } L.P(F, [.08, .05, .19], [lerp(.08, x, .55), .045, lerp(.19, z, .6)], .024, .021, .015); L.P(F, [lerp(.08, x, .55), .045, lerp(.19, z, .6)], [x, .024, z], .021, .017, .012); });
  L.P(20, J[20], J[21], .048, .032, .03); L.P(21, J[21], J[22], .033, .02, .02); L.P(22, J[22], [.89, .84, .2], .022, .02, .015); const fg = [[.99, .83, .235], [1.02, .81, .2], [.95, .79, .165]]; for (const f of fg) { L.P(22, [.88, .84, .2], [lerp(.88, f[0], .55), f[1] + .022, lerp(.2, f[2], .7)], .013, .011, .008); L.P(22, [lerp(.88, f[0], .55), f[1] + .022, lerp(.2, f[2], .7)], f, .011, .008, .006); }
  const limb = (p, n, ao) => { const c = col(p, n, ao), d = smooth(.35, .02, p[1]) * .7 + (p[0] > .85 ? .5 : 0), b = p[0] > .86 || p[1] < .1 ? smooth(.45, .62, nz(p, 14)) : 0; return [lerp(c[0] * (1 - d * .6), .26, b * .8), lerp(c[1] * (1 - d * .6), .03, b * .8), lerp(c[2] * (1 - d * .6), .03, b * .8), lerp(c[3], .95, b), 0, 1]; };
  sk.organ(L.l, .0095 * q, .014, limb, { disp: (x, y, z) => (N.n3(x * 55, y * 55, z * 55) - .5) * .004, z: .75 });
  const C0 = [.05, .04, .04], C1 = [.24, .20, .17], CX = [.95, 0, 0, .1]; sk.spike([.235, .028, .235], [1, .15, .15], [0, -1.1, 0], .062, .013, F, C0, C1, CX, 7, 5); sk.spike([.25, .028, .175], [1, .15, -.05], [0, -1.1, 0], .066, .013, F, C0, C1, CX, 7, 5); sk.spike([.115, .10, .14], [.55, 1, -.15], [1.7, -1.9, 0], .15, .016, F, C0, C1, CX, 8, 7);
  for (const f of fg) sk.spike(f, [1, .1, 0], [-.4, -1.5, 0], .085, .010, 22, C0, C1, CX, 7, 6);
  sk.mirror(v0, i0, b => b >= 20 ? b + 3 : b >= 12 ? b + 4 : b);
  return { skin: sk, J, eyes: [h(.145, .037, .074), h(.145, .037, -.074)], mouth: h(.36, -.05, 0), gait: { head: 1.12, bob: .022, crouch: .30, duty: [.6, .36], stride: [1.5, 3.3], lift: .17, idle: .12 }, ts: 2.6, r: 2.6 };
}

/* ============================ TYRANNOSAURUS ================================ */
function buildRex(q) {
  const HX = 3.62, HY = 4.62, J = [[0, 3.3, 0], [.6, 3.4, 0], [1.6, 3.5, 0], [2.5, 3.72, 0], [3.0, 4.02, 0], [3.35, 4.36, 0], [HX, HY, 0], [HX + .06, HY - .26, 0], [-.6, 3.35, 0], [-1.8, 3.38, 0], [-3.1, 3.32, 0], [-4.5, 3.25, 0], [0, 3.1, .5], [.8, 2.0, .62], [-.3, 1.12, .62], [.18, .2, .62], 0, 0, 0, 0, [2.28, 3.1, .5], [2.12, 2.72, .56], [2.42, 2.56, .54], 0, 0, 0];
  for (let i = 0; i < 4; i++) J[16 + i] = [J[12 + i][0], J[12 + i][1], -J[12 + i][2]]; for (let i = 0; i < 3; i++) J[23 + i] = [J[20 + i][0], J[20 + i][1], -J[20 + i][2]];
  const sk = new Skin(), rnd = RNG(21), nz = (p, f) => N.n3(p[0] * f + 60, p[1] * f + 60, p[2] * f + 60);
  const col = (p, n, ao) => {
    const a = nz(p, 1.6), b = nz(p, 6), st = smooth(.48, .62, nz([p[0] * 2.6, p[1] * .6, p[2] * .6], 1.3)) * smooth(-.3, .6, n[1]), be = smooth(.05, -.8, n[1]); let c = [.32 + a * .10, .27 + a * .09, .21 + a * .06];
    c = c.map((x, i) => lerp(x, [.11, .10, .095][i], st * .85)); c = c.map((x, i) => lerp(x, [.46, .39, .31][i], be * .55)); const mud = smooth(1.6, .2, p[1]) * smooth(.35, .6, nz(p, 3)); c = c.map((x, i) => lerp(x, [.15, .115, .08][i], mud * .8));
    if (Math.abs(((p[0] * .5 + p[1] * .8) % .62 + .62) % .62 - .3) < .022 && nz(p, .7) > .60) c = [.45, .22, .19]; c = c.map(x => x * (.6 + .4 * ao)); return [c[0], c[1], c[2], .5 + b * .3, 0, 1];
  };
  let L = primList(); const T = [L.P(0, [-.5, 3.34, 0], [.5, 3.4, 0], .66, .74, .25, 1.25), L.P(1, [.5, 3.4, 0], [1.5, 3.42, 0], .74, .88, .25, 1.15), L.P(2, [1.5, 3.45, 0], [2.4, 3.62, 0], .88, .68, .25, 1.15), L.P(3, [2.4, 3.68, 0], [3.0, 4.02, 0], .60, .48, .2, 1.12), L.P(4, [3.0, 4.02, 0], [3.35, 4.36, 0], .48, .42, .18, 1.1), L.P(5, [3.35, 4.36, 0], [HX + .05, HY + .02, 0], .42, .38, .15, 1.1)];
  const TT = [L.P(8, [-.5, 3.36, 0], [-1.8, 3.38, 0], .60, .43, .2, 1.15), L.P(9, [-1.8, 3.38, 0], [-3.1, 3.32, 0], .43, .29, .15, 1.1), L.P(10, [-3.1, 3.32, 0], [-4.5, 3.25, 0], .29, .17, .1), L.P(11, [-4.5, 3.25, 0], [-6.3, 3.28, 0], .17, .06, .1)];
  L.S(12, 4, [0, 3.2, .42], [.78, 2.05, .6], .62, .27, .22, 1.15); L.S(12, 4, [-.4, 3.05, .4], [.4, 2.3, .56], .38, .2, .15); L.S(13, 4, J[13], J[14], .26, .13, .12); L.S(13, 4, [.6, 1.92, .62], [.15, 1.5, .62], .25, .14, .12); L.S(14, 4, J[14], J[15], .135, .13, .08); L.S(14, 4, [-.31, 1.15, .62], [-.27, 1.06, .62], .15, .15, .06);
  L.S(2, 0, [2.15, 3.3, .42], [2.28, 3.1, .5], .3, .18, .15); L.S(3, 0, [2.45, 3.9, .2], [3.0, 4.22, .2], .13, .11, .1); L.S(4, 0, [3.0, 4.22, .2], [3.5, 4.66, .2], .11, .12, .1); L.P(4, [2.75, 3.35, 0], [3.3, 4.0, 0], .16, .16, .3); vertebrae(L.l, T.concat(TT.slice(0, 3)), .2, .062, .07);
  sk.organ(L.l, .068 * q, .12, col, { disp: (x, y, z) => { const m = smooth(.4, .8, x) * smooth(2.5, 2.1, x) * smooth(.3, .5, Math.abs(z)) * smooth(4.1, 3.9, y) * smooth(2.6, 2.9, y); return m * .024 * Math.sin((x + (y - 3.3) * .4) * TAU / .27) + (N.n3(x * 7, y * 7, z * 7) - .5) * .045; } });
  const h = (x, y, z) => [HX + x, HY + y, z], H = B.head, K = B.jaw; L = primList();
  L.P(H, h(-.04, .04, 0), h(.28, .1, 0), .36, .35, .12, .95); L.P(H, h(.26, .07, 0), h(.85, .04, 0), .32, .27, .12, 1.12); L.P(H, h(.85, .04, 0), h(1.36, -.02, 0), .27, .20, .1, 1.08);
  L.S(H, 0, h(.05, -.1, .26), h(.32, -.08, .29), .19, .13, .08); L.S(H, 0, h(.33, .32, .22), h(.63, .275, .25), .08, .085, .04); L.S(H, 0, h(.56, .30, .2), h(1.22, .17, .09), .065, .045, .05); L.S(H, 0, h(.3, -.14, .27), h(.85, -.15, .21), .075, .07, .05); L.S(H, 0, h(.85, -.15, .21), h(1.44, -.13, .07), .07, .065, .05); L.S(H, 0, h(.6, .06, .28), h(.45, -.08, .31), .045, .06, .04);
  for (let i = 0; i < 13; i++) L.P(H, h(.55 + i * .068, .325 - i * .0125 + (i % 2) * .016, ((i * 7) % 3 - 1) * .03), h(.56 + i * .068, .33 - i * .0125, 0), .036, .03, .03);
  L.X(h(.50, .185, .315), .092, .035); L.X(h(1.39, .075, .115), .034, .02, 1, 1, h(1.33, .09, .115)); L.X(h(.80, .06, .30), .085, .08, 1, 1, h(.98, .04, .26)); L.X(h(.06, .1, .36), .04, .04);
  const lip = (x) => HY - .185 + .05 * Math.sin((x - HX) * 4.9 - .3) * smooth(0, .4, x - HX), hd = (x, y, z) => (N.n3(x * 17, y * 17, z * 17) - .5) * .022 + (N.n3(x * 44, y * 44, z * 44) - .5) * .009;
  const mouth = (up) => (p, n, ao) => {
    const x = p[0] - HX, inn = (up ? smooth(-.5, -.9, n[1]) * smooth(lip(p[0]) + .06, lip(p[0]) + .01, p[1]) : smooth(.45, .85, n[1]) * smooth(.10, .03, Math.abs(p[2]) - .13 * (1 - x * .55))) * smooth(-.05, .2, x), c = col(p, n, ao), g = smooth(.07, .01, Math.abs(p[1] - lip(p[0]))) * smooth(.15, .4, x), bl = smooth(.50, .64, nz(p, 6)) * smooth(.4, 1.0, x) * smooth(.15, -.1, p[1] - HY) * .9, rd = .5 + .5 * Math.sin(x * 75);
    let r = [lerp(c[0], .26, bl), lerp(c[1], .035, bl), lerp(c[2], .03, bl), lerp(c[3], .95, bl)]; r = [lerp(r[0], .30, g * .7), lerp(r[1], .12, g * .7), lerp(r[2], .11, g * .7), lerp(r[3], .9, g)]; return [lerp(r[0], (.36 + rd * .07) * lerp(.3, 1, smooth(.1, 1.1, x)), inn), lerp(r[1], (.12 + rd * .03) * lerp(.3, 1, smooth(.1, 1.1, x)), inn), lerp(r[2], (.12 + rd * .03) * lerp(.3, 1, smooth(.1, 1.1, x)), inn), lerp(r[3], 1, inn), 0, lerp(1, .3, inn)];
  };
  sk.organ(L.l, .0255 * q, .05, mouth(1), { cut: (x, y, z) => lip(x) - y, cutK: .03, disp: hd, z: .5 });
  L = primList(); L.S(K, 0, h(.02, -.27, .27), h(.7, -.33, .2), .105, .1, .06); L.S(K, 0, h(.7, -.33, .2), h(1.36, -.27, .06), .1, .078, .06); L.P(K, h(.2, -.35, 0), h(1.15, -.33, 0), .075, .07, .12, .42); L.P(K, h(1.3, -.3, 0), h(1.38, -.27, 0), .085, .07, .05); L.S(K, 0, h(.05, -.2, .28), h(.2, -.3, .25), .13, .12, .08);
  sk.organ(L.l, .0255 * q, .05, mouth(0), { cut: (x, y, z) => y - lip(x) + .015, cutK: .03, disp: hd, z: .5 });
  L = primList(); L.P(K, h(.2, -.27, 0), h(.7, -.22, 0), .08, .075, .08, .62); L.P(K, h(.7, -.22, 0), h(1.1, -.24, 0), .075, .03, .08, .7); sk.organ(L.l, .03 * q, .08, (p) => [.34 + nz(p, 16) * .1, .12, .13, .95, 0, .4]);
  const row = (t, up) => { const x = lerp(.3, 1.43, t), z = t < .5 ? lerp(.285, .205, t * 2) : lerp(.205, .04, Math.pow(t * 2 - 1, 1.5)); return h(x, (lip(HX + x) - HY) + (up ? .03 : -.035), z); };
  for (let i = 0; i < 14; i++) for (const s of [1, -1]) {
    const t = (i + .3 + rnd() * .3) / 14, p = row(t, 1), l = .075 + .125 * Math.sin(t * Math.PI * .92) * (.6 + rnd() * .7); if (rnd() > .05) sk.spike([p[0], p[1], p[2] * s], [-.05, -1, s * .12], [-.45, 0, -s * .1], l * 1.1, .019 + l * .10, H, [.26, .14, .07], [.74, .68, .52], [.85, 0, 0, .12], 8, 5);
    if (i < 12) { const u = (i + .6 + rnd() * .3) / 13, r = row(u, 0), k = .06 + .085 * Math.sin(u * Math.PI) * (.6 + rnd() * .7); sk.spike([r[0], r[1] - .015, r[2] * s * .92], [-.05, 1, s * .08], [-.4, 0, 0], k * 1.15, .018 + k * .09, K, [.26, .13, .07], [.72, .66, .5], [.85, 0, 0, .12], 8, 5); }
  }
  for (let i = 0; i < 13; i++) { const p = row(.15 + rnd() * .82, 1), s = rnd() > .5 ? 1 : -1; sk.spike([p[0], p[1] - .02, p[2] * s], [0, -1, 0], [0, 0, 0], .12 + rnd() * .34, .0055, i % 3 ? H : K, [.5, .46, .44], [.6, .56, .53], [1, .02, 0, 0], 4, 3); }
  for (const s of [1, -1]) sk.eye(h(.50, .185, .232 * s), [.42, .02, s], .082, H, [.95, .50, .08], .12);
  const v0 = sk.count, i0 = sk.i.length; L = primList(); const F = B.ft; L.P(F, [.14, .2, .62], [.3, .17, .62], .15, .14, .08, 1, 1.05); const toes = [[.86, .92], [1.0, .62], [.82, .34]]; for (const [x, z] of toes) { L.P(F, [.26, .17, .62], [lerp(.26, x, .55), .15, lerp(.62, z, .6)], .125, .105, .06); L.P(F, [lerp(.26, x, .55), .15, lerp(.62, z, .6)], [x, .09, z], .105, .078, .05); }
  L.P(20, J[20], J[21], .12, .085, .06); L.P(21, J[21], J[22], .085, .055, .05); const fg = [[2.6, 2.46, .59], [2.6, 2.46, .49]]; for (const f of fg) L.P(22, J[22], f, .05, .034, .03);
  sk.organ(L.l, .034 * q, .06, (p, n, ao) => { const c = col(p, n, ao); return [c[0], c[1], c[2], c[3], 0, 1]; }, { disp: (x, y, z) => (N.n3(x * 14, y * 14, z * 14) - .5) * .02 });
  const C0 = [.05, .045, .04], C1 = [.2, .17, .14], CX = [.9, 0, 0, .1]; for (const [x, z] of toes) sk.spike([x - .02, .10, z], [1, .2, (z - .62) * .4], [0, -1.1, 0], .24, .062, F, C0, C1, CX, 8, 5); for (const f of fg) sk.spike(f, [1, 0, 0], [-.3, -1.4, 0], .15, .024, 22, C0, C1, CX, 7, 5);
  sk.mirror(v0, i0, b => b >= 20 ? b + 3 : b >= 12 ? b + 4 : b);
  return { skin: sk, J, eyes: [h(.53, .19, .315), h(.53, .19, -.315)], mouth: h(1.2, -.2, 0), gait: { head: 1.3, bob: .07, crouch: 1.0, duty: [.62, .42], stride: [4.4, 8.4], lift: .5, idle: .35 }, ts: .72, r: 7.5 };
}
