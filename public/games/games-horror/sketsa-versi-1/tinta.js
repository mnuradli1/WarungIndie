'use strict';
/* Lapisan pensil: garis tajam di atas dunia 3D yang buram. Semua yang digambar di sini milik si gambar, bukan milik kantor. */
const Tinta = (() => {
  let cv, g, W = 0, H = 0, sx = 1, sy = 1, fr = 0, ft = 0; const A = [0, 0, 0], B = [0, 0, 0], mk = document.createElement('canvas'), mg = mk.getContext('2d'), tmp = document.createElement('canvas'), tg = tmp.getContext('2d');
  const acak = new Float32Array(2048); for (let i = 0; i < 2048; i++) acak[i] = Math.random() * 2 - 1;
  function init(c) { cv = c; g = c.getContext('2d'); }
  function mulai(dt) {
    let w = Math.min(1280, Math.max(480, innerWidth)), h = Math.round(w * E.H / Math.max(1, E.W));
    if (h > 1280) { h = 1280; w = Math.max(240, Math.round(h * E.W / Math.max(1, E.H))); }
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    W = w; H = h; sx = W / E.W; sy = H / E.H; g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
    if (dt > 0) { ft += dt; if (ft > .125) { ft = 0; fr = (fr + 1) & 1023; } }
  }
  /* satu ruas garis di dunia; bagian yang tertutup benda lain tidak digambar */
  function ruas(a, b, w, al, col, id = 0, o = {}) {
    let ax = a[0], ay = a[1], az = a[2], bx = b[0], by = b[1], bz = b[2]; const p = E.proj(ax, ay, az, A), q = E.proj(bx, by, bz, B); if (!p && !q) return;
    if (p !== q) { const t = (.09 - A[2]) / (B[2] - A[2]), X = ax + (bx - ax) * t, Y = ay + (by - ay) * t, Z = az + (bz - az) * t; if (!p) E.proj(X, Y, Z, A); else E.proj(X, Y, Z, B); if (A[2] <= .07 || B[2] <= .07) return; }
    const x0 = A[0], y0 = A[1], x1 = B[0], y1 = B[1], i0 = 1 / A[2], i1 = 1 / B[2]; if (Math.max(x0, x1) < -20 || Math.min(x0, x1) > E.W + 20 || Math.max(y0, y1) < -20 || Math.min(y0, y1) > E.H + 20) return;
    const L = Math.hypot(x1 - x0, y1 - y0), n = o.n || Math.max(1, Math.min(14, L / 9 | 0)), tol = o.tol || 1.05; let on = false; const k = (id * 37 + fr * 101) & 1023, jw = o.jit ?? 1; g.beginPath();
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, iz = i0 + (i1 - i0) * t, v = x < 0 || y < 0 || x >= E.W || y >= E.H || E.zAt(x, y) <= iz * tol + .004, X = x * sx + acak[k + i] * jw * 1.3, Y = y * sy + acak[k + i + 512] * jw * 1.3; if (v) { on ? g.lineTo(X, Y) : g.moveTo(X, Y); on = true; } else on = false; }
    const zz = Math.min(1.6, Math.max(.35, 2.2 / (Math.min(A[2], B[2]) + .4))); g.strokeStyle = `rgba(${col},${al})`; g.lineWidth = Math.max(.6, w * zz * W / 960); g.stroke();
  }
  /* gambar pipih yang berdiri di dunia: im (kanvas), tinggi t meter, lebar dikali k (0..1) karena ia hanya selembar kertas */
  function papan(ims, x, y, z, t, k, o = {}) {
    if (!E.proj(x, y, z, A) || !E.proj(x, y + t, z, B)) return false; const iz = 1 / A[2], im0 = ims[0][0], h = (A[1] - B[1]), w = h * im0.width / im0.height * k, cx = (A[0] + B[0]) / 2, x0 = cx - w / 2 + (o.dx || 0) * h, y0 = B[1]; if (x0 > E.W || x0 + w < 0 || h < 2) return false;
    const X0 = Math.max(0, Math.floor(x0)), X1 = Math.min(E.W, Math.ceil(x0 + w)), Y0 = Math.max(0, Math.floor(y0)), Y1 = Math.min(E.H, Math.ceil(y0 + h)), mw = X1 - X0, mh = Y1 - Y0; if (mw < 1 || mh < 1) return false;
    if (mk.width < mw || mk.height < mh) { mk.width = Math.max(mk.width, mw); mk.height = Math.max(mk.height, mh); } const d = mg.createImageData(mw, mh), u = new Uint32Array(d.data.buffer); let tutup = 0; const lim = iz * 1.03 + .002; for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) if (E.zAt(X0 + i, Y0 + j) > lim) { u[j * mw + i] = 0xff000000; tutup++; } if (tutup >= mw * mh * .995) return false;
    const PX = X0 * sx, PY = Y0 * sy, PW = mw * sx, PH = mh * sy; if (tmp.width < PW || tmp.height < PH) { tmp.width = Math.max(tmp.width, Math.ceil(PW)); tmp.height = Math.max(tmp.height, Math.ceil(PH)); } tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over'; tg.globalAlpha = 1; tg.clearRect(0, 0, PW + 2, PH + 2);
    tg.save(); tg.translate(-PX, -PY); for (const [im, al] of ims) { if (al < .01) continue; tg.globalAlpha = al; if (o.balik) { tg.save(); tg.translate((x0 + w) * sx, 0); tg.scale(-1, 1); tg.drawImage(im, 0, y0 * sy, w * sx, h * sy); tg.restore(); } else tg.drawImage(im, x0 * sx, y0 * sy, w * sx, h * sy); } tg.restore(); tg.globalAlpha = 1;
    if (tutup) { mg.clearRect(0, 0, mk.width, mk.height); mg.putImageData(d, 0, 0); tg.globalCompositeOperation = 'destination-out'; tg.imageSmoothingEnabled = false; tg.drawImage(mk, 0, 0, mw, mh, 0, 0, PW, PH); tg.imageSmoothingEnabled = true; tg.globalCompositeOperation = 'source-over'; }
    g.globalAlpha = o.al ?? 1; g.drawImage(tmp, 0, 0, Math.ceil(PW), Math.ceil(PH), PX, PY, Math.ceil(PW), Math.ceil(PH)); g.globalAlpha = 1; return 1 - tutup / (mw * mh);
  }
  /* gambar yang menempel di dinding: petak-petak kecil supaya ikut perspektif. a: sudut kiri atas, u: vektor kanan, v: vektor bawah */
  function petak(im, a, u, v, al, n = 5) {
    const Q = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const s = i / n, t = j / n, o = [0, 0, 0]; if (!E.proj(a[0] + u[0] * s + v[0] * t, a[1] + u[1] * s + v[1] * t, a[2] + u[2] * s + v[2] * t, o)) return false; Q.push(o); } const w = im.width / n, h = im.height / n; let ada = 0; g.globalAlpha = al;
    const tri = (p, q, r, x0, y0, x1, y1, x2, y2) => { const X0 = p[0] * sx, Y0 = p[1] * sy, X1 = q[0] * sx, Y1 = q[1] * sy, X2 = r[0] * sx, Y2 = r[1] * sy, d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0), A1 = ((X1 - X0) * (y2 - y0) - (X2 - X0) * (y1 - y0)) / d, B1 = ((Y1 - Y0) * (y2 - y0) - (Y2 - Y0) * (y1 - y0)) / d, C1 = ((X2 - X0) * (x1 - x0) - (X1 - X0) * (x2 - x0)) / d, D1 = ((Y2 - Y0) * (x1 - x0) - (Y1 - Y0) * (x2 - x0)) / d, mx = (X0 + X1 + X2) / 3, my = (Y0 + Y1 + Y2) / 3, e = (X, Y) => { const l = Math.hypot(X - mx, Y - my) || 1; return [X + (X - mx) / l * .8, Y + (Y - my) / l * .8]; }; g.save(); g.beginPath(); g.moveTo(...e(X0, Y0)); g.lineTo(...e(X1, Y1)); g.lineTo(...e(X2, Y2)); g.clip(); g.transform(A1, B1, C1, D1, X0 - A1 * x0 - C1 * y0, Y0 - B1 * x0 - D1 * y0); g.drawImage(im, 0, 0); g.restore(); };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = Q[j * (n + 1) + i], q = Q[j * (n + 1) + i + 1], r = Q[(j + 1) * (n + 1) + i], s = Q[(j + 1) * (n + 1) + i + 1], cx = (p[0] + s[0]) / 2, cy = (p[1] + s[1]) / 2; if (cx < -40 || cy < -40 || cx > E.W + 40 || cy > E.H + 40) continue; if (cx >= 0 && cy >= 0 && cx < E.W && cy < E.H && E.zAt(cx, cy) > 2 / (p[2] + s[2]) * 1.1 + .004) continue; ada++; const x = i * w, y = j * h; tri(p, q, r, x, y, x + w, y, x, y + h); tri(s, r, q, x + w, y + h, x, y + h, x + w, y); }
    g.globalAlpha = 1; return ada > 0;
  }
  return { init, mulai, ruas, papan, petak, get g() { return g; }, get W() { return W; }, get H() { return H; }, get fr() { return fr; }, get sx() { return sx; } };
})();
