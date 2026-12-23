'use strict';
/* Denah, tabrakan, garis pandang, peta jalan, dan pemilihan ruang yang perlu digambar.
   S.walls [x0,z0,x1,z1]; S.solids [x0,z0,x1,z1,tinggi]; S.doors {x,z,ax,w,open,lock,leaf,rooms} */
const Geo = (() => {
  let S, G, N, M, O, OZ, CS;
  function hit(ax, az, bx, bz, s) {
    const rx = bx - ax, rz = bz - az, sx = s[2] - s[0], sz = s[3] - s[1], d = rx * sz - rz * sx; if (d < 1e-9 && d > -1e-9) return false;
    const t = ((s[0] - ax) * sz - (s[1] - az) * sx) / d, u = ((s[0] - ax) * rz - (s[1] - az) * rx) / d; return t > .001 && t < .999 && u >= 0 && u <= 1;
  }
  const wallBlocked = (ax, az, bx, bz) => { for (const s of S.walls) if (hit(ax, az, bx, bz, s)) return true; return false; };
  /* eye: tinggi garis pandang; benda padat yang lebih tinggi ikut menghalangi */
  function blocked(ax, az, bx, bz, eye = 1.5) {
    if (wallBlocked(ax, az, bx, bz)) return true; for (const d of S.doors) if (d.leaf && !d.open && hit(ax, az, bx, bz, d.seg)) return true;
    for (const b of S.solids) if (b[4] > eye && (hit(ax, az, bx, bz, [b[0], b[1], b[2], b[3]]) || hit(ax, az, bx, bz, [b[0], b[3], b[2], b[1]]))) return true; return false;
  }
  function collide(p, r = .3) {
    const seg = s => { if (Math.min(s[0], s[2]) > p.x + 1 || Math.max(s[0], s[2]) < p.x - 1 || Math.min(s[1], s[3]) > p.z + 1 || Math.max(s[1], s[3]) < p.z - 1) return; const dx = s[2] - s[0], dz = s[3] - s[1], t = clamp(((p.x - s[0]) * dx + (p.z - s[1]) * dz) / (dx * dx + dz * dz), 0, 1), px = s[0] + dx * t, pz = s[1] + dz * t, d = dist(p.x, p.z, px, pz); if (d < r && d > 1e-5) { p.x = px + (p.x - px) / d * r; p.z = pz + (p.z - pz) / d * r; } };
    for (let it = 0; it < 2; it++) {
      for (const b of S.solids) { if (p.x < b[0] - r || p.x > b[2] + r || p.z < b[1] - r || p.z > b[3] + r) continue; const px = clamp(p.x, b[0], b[2]), pz = clamp(p.z, b[1], b[3]), d = dist(p.x, p.z, px, pz); if (d >= r) continue; if (d > 1e-5) { p.x = px + (p.x - px) / d * r; p.z = pz + (p.z - pz) / d * r; } else { const o = [p.x - b[0], b[2] - p.x, p.z - b[1], b[3] - p.z], m = o.indexOf(Math.min(...o)); if (m === 0) p.x = b[0] - r; else if (m === 1) p.x = b[2] + r; else if (m === 2) p.z = b[1] - r; else p.z = b[3] + r; } }
      for (const s of S.walls) seg(s); for (const d of S.doors) if (d.leaf && !d.open) seg(d.seg);
    }
  }
  /* ---------- petak jalan ---------- */
  const id = (x, z) => { const i = Math.floor((x - O) / CS), j = Math.floor((z - OZ) / CS); return i < 0 || j < 0 || i >= N || j >= M ? -1 : j * N + i; }, cx = k => O + (k % N + .5) * CS, cz = k => OZ + ((k / N | 0) + .5) * CS;
  function grid(s, x0, z0, x1, z1, cs = .5) { S = s; O = x0; OZ = z0; CS = cs; N = Math.ceil((x1 - x0) / cs); M = Math.ceil((z1 - z0) / cs); regrid(); }
  function regrid() {
    G = new Uint8Array(N * M); const R = .27, near = (a, m) => clamp(a, 0, m - 1), mark = (x0, z0, x1, z1, f) => { for (let j = near(Math.floor((z0 - OZ) / CS), M); j <= near(Math.floor((z1 - OZ) / CS), M); j++) for (let i = near(Math.floor((x0 - O) / CS), N); i <= near(Math.floor((x1 - O) / CS), N); i++) if (f(O + (i + .5) * CS, OZ + (j + .5) * CS)) G[j * N + i] = 1; };
    for (const s of S.solids) mark(s[0] - .5, s[1] - .5, s[2] + .5, s[3] + .5, (x, z) => dist(x, z, clamp(x, s[0], s[2]), clamp(z, s[1], s[3])) < R);
    for (const s of S.walls.concat(S.doors.filter(d => d.lock).map(d => d.seg))) mark(Math.min(s[0], s[2]) - .5, Math.min(s[1], s[3]) - .5, Math.max(s[0], s[2]) + .5, Math.max(s[1], s[3]) + .5, (x, z) => { const dx = s[2] - s[0], dz = s[3] - s[1], t = clamp(((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz), 0, 1); return dist(x, z, s[0] + dx * t, s[1] + dz * t) < R; });
  }
  const free = (x, z) => { const k = id(x, z); return k >= 0 && !G[k]; };
  function snap(x, z) { let k = id(x, z); if (k >= 0 && !G[k]) return k; let b = -1, bd = 1e9; const i0 = Math.floor((x - O) / CS), j0 = Math.floor((z - OZ) / CS); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const a = i0 + i, c = j0 + j; if (a < 0 || c < 0 || a >= N || c >= M || G[c * N + a]) continue; const q = c * N + a, d = dist(cx(q), cz(q), x, z); if (d < bd && !wallBlocked(x, z, cx(q), cz(q))) { bd = d; b = q; } } return b; }
  const Q = []; /* F: jarak petak menuju (x,z) */
  function flow(F, x, z) { if (!F || F.length !== N * M) F = new Int16Array(N * M); F.fill(-1); const s = snap(x, z); if (s < 0) return F; let h = 0, t = 0; Q[t++] = s; F[s] = 0; while (h < t) { const k = Q[h++], d = F[k] + 1, i = k % N; for (let e = 0; e < 4; e++) { if (e === 0 && i === N - 1 || e === 1 && i === 0) continue; const n = k + (e === 0 ? 1 : e === 1 ? -1 : e === 2 ? N : -N); if (n >= 0 && n < N * M && F[n] < 0 && !G[n]) { F[n] = d; Q[t++] = n; } } } return F; }
  const far = (F, x, z) => { const k = snap(x, z); return k < 0 || F[k] < 0 ? 999 : F[k] * CS * .85; };
  function next(F, x, z, n = 3) {
    let k = snap(x, z); if (k < 0 || F[k] < 0) return null; if (k !== id(x, z)) return [cx(k), cz(k)];
    for (let s = 0; s < n; s++) { let b = k, bv = F[k]; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = k + j * N + i; if (q < 0 || q >= N * M || F[q] < 0) continue; if (i && j && (F[k + i] < 0 || F[k + j * N] < 0)) continue; if (F[q] < bv) { bv = F[q]; b = q; } } if (b === k) break; k = b; } return [cx(k), cz(k)];
  }
  /* ---------- ruang dan dinding ---------- */
  const T0 = .07;
  function room(s, r) {
    const b = new Engine.Builder(), K = r.kb = new Engine.Builder(), sf = r.sf = []; r.lintel = []; const H = r.h || 3, W = r.x1 - r.x0, D = r.z1 - r.z0, tl = r.tile || 1.6; const mkK = (o, u, v, lu, lv, n, src, du, dv, su, sv) => { const q = Engine.kulit({ o, u, v, lu, lv, n, src, du, dv, su: su | 0, sv: sv | 0, i0: 0, i1: 0 }); sf.push(q); return q; }, dl = r.floor.w / tl, kF = mkK([r.x0, 0, r.z0], [1, 0, 0], [0, 0, 1], W, D, [0, 1, 0], r.floor, dl, dl, (r.x0 + 40) * dl, (r.z0 + 40) * dl), dc = r.ceil && r.ceil.w / tl, kC = r.ceil && mkK([r.x0, H, r.z0], [1, 0, 0], [0, 0, 1], W, D, [0, -1, 0], r.ceil, dc, dc, (r.x0 + 40) * dc, (r.z0 + 40) * dc);
    for (let z = r.z0; z < r.z1 - .01; z += 2) for (let x = r.x0; x < r.x1 - .01; x += 2) { const X = Math.min(r.x1, x + 2), Z = Math.min(r.z1, z + 2), u = { u0: (x - r.x0) * kF.ku, u1: (X - r.x0) * kF.ku, v0: (z - r.z0) * kF.kv, v1: (Z - r.z0) * kF.kv }, uc = kC && { u0: (x - r.x0) * kC.ku, u1: (X - r.x0) * kC.ku, v0: (z - r.z0) * kC.kv, v1: (Z - r.z0) * kC.kv }; if (!r.hole || !r.hole(x, z)) K.quad([x, 0, Z], [X, 0, Z], [X, 0, z], [x, 0, z], kF.tex, u); if (r.ceil) K.quad([x, H, z], [X, H, z], [X, H, Z], [x, H, Z], kC.tex, { u0: uc.u0, u1: uc.u1, v0: uc.v1, v1: uc.v0 }); }
    const side = (ax, az, bx, bz, nx, nz) => {
      const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, gaps = [];
      for (const d of s.doors) { const q = (d.x - ax) * ux + (d.z - az) * uz, o = Math.abs((d.x - ax) * nx + (d.z - az) * nz); if (o < .05 && q > 0 && q < L) { gaps.push([q - d.w / 2, q + d.w / 2, d.h || 2.15, d]); if (!d.rooms.includes(r)) d.rooms.push(r); } }
      gaps.sort((a, c) => a[0] - c[0]); const pt0 = (q, y, k = T0) => [ax + ux * q + nx * k, y, az + uz * q + nz * k]; for (const [a, c, h] of gaps) { const A = pt0(a, h, 0), C = pt0(c, H, 0); r.lintel.push([Math.min(A[0], C[0]) - .05, h, Math.min(A[2], C[2]) - .05, Math.max(A[0], C[0]) + .05, H, Math.max(A[2], C[2]) + .05]); } const pt = (q, y, k = T0) => [ax + ux * q + nx * k, y, az + uz * q + nz * k], rep = r.rep || 2.7; const kW = mkK(pt0(0, H), [ux, 0, uz], [0, -1, 0], L, H, [nx, 0, nz], r.wall, r.wall.w / rep, r.wall.h / H, 0, 0);
      const pane = (a, c, y0, y1) => { if (c - a < .02 || y1 - y0 < .02) return; K.quad(pt(a, y0), pt(c, y0), pt(c, y1), pt(a, y1), kW.tex, { nu: Math.max(1, Math.round((c - a) / 1.3)), nv: y1 - y0 > 1.8 ? 2 : 1, u0: a * kW.ku, u1: c * kW.ku, v0: (H - y1) * kW.kv, v1: (H - y0) * kW.kv }); };
      let p = 0; for (const [a, c, h] of gaps) { pane(p, a, 0, H); if (p < a) s.walls.push([ax + ux * p, az + uz * p, ax + ux * a, az + uz * a]); pane(a, c, h, H); for (const e of [a, c]) b.quad(pt(e, 0, 0), pt(e, 0), pt(e, h), pt(e, h, 0), r.jamb || r.wall, { ds: true, u1: .1 }); b.quad(pt(a, h), pt(c, h), pt(c, h, 0), pt(a, h, 0), r.jamb || r.wall, { ds: true, v1: .1 }); p = c; }
      pane(p, L, 0, H); if (p < L) s.walls.push([ax + ux * p, az + uz * p, bx, bz]);
    };
    const buka = r.buka || ''; /* sisi tanpa dinding: u(tara) s(elatan) b(arat) t(imur) */
    if (!buka.includes('u')) side(r.x0, r.z0, r.x1, r.z0, 0, 1); if (!buka.includes('s')) side(r.x1, r.z1, r.x0, r.z1, 0, -1); if (!buka.includes('b')) side(r.x0, r.z1, r.x0, r.z0, 1, 0); if (!buka.includes('t')) side(r.x1, r.z0, r.x1, r.z1, -1, 0); r.b = b; return b;
  }
  const door = (x, z, ax, w, o = {}) => ({ x, z, ax, w, rooms: [], open: false, leaf: true, seg: ax === 'x' ? [x - w / 2, z, x + w / 2, z] : [x, z - w / 2, x, z + w / 2], sw: 0, ...o });
  const inRoom = (x, z) => { for (const r of S.rooms) if (x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1) return r; return null; };
  /* telusuri bukaan pintu dari ruang pemain agar ruang di balik tembok tidak ikut digambar */
  function visible(x, z, yaw, half) {
    const out = [], from = inRoom(x, z); if (!from) return S.rooms.slice(); const go = (r, lo, hi, n, via) => {
      if (!out.includes(r)) out.push(r); if (n > 7) return;
      for (const d of r.doors) { if (d === via || d.leaf && !d.open && !d.sw) continue; const o = d.rooms[0] === r ? d.rooms[1] : d.rooms[0]; if (!o) continue; if (dist(x, z, d.x, d.z) < d.w * .75) { go(o, lo, hi, n + 1, d); continue; }
        let a = wrap(Math.atan2(d.seg[0] - x, -(d.seg[1] - z)) - yaw), c = wrap(Math.atan2(d.seg[2] - x, -(d.seg[3] - z)) - yaw); if (a > c) { const t = a; a = c; c = t; } if (c - a > Math.PI) continue; const l = Math.max(lo, a), h = Math.min(hi, c); if (l < h) go(o, l, h, n + 1, d); }
    }; go(from, -half, half, 0, null); return out;
  }
  function finish(s) { for (const r of s.rooms) { r.doors = s.doors.filter(d => d.rooms.includes(r)); r.kk = r.b.kk; r.m = r.b.build(); r.k3 = r.kb.build(); r.b = r.kb = null; for (const q of r.sf) q.g = r.k3.groups.find(g => g.tex === q.tex); } }
  return { hit, blocked, wallBlocked, collide, grid, regrid, free, snap, flow, far, next, room, door, inRoom, visible, finish };
})();
