'use strict';
/* Menggambar kantor: ruang yang terlihat, pintu, lampu, orang, lembar di papan, lalu lapisan pensil di atasnya. */
const Kantor = (() => {
  const T = Art.T, PI = Math.PI, D = {}; let W, lembar = [], hiasan = [], tampak = [], inV = () => true, kilat = 0, JD = [];
  const lampu = (x, z, y = 1) => E.lampAt(x, y, z, W.lamps, Geo.wallBlocked);
  function siap() { W = World.S; Object.assign(D, W.dyn); D.jS.kaca = D.jM.kaca = D.jK.kaca = true; JD = W.jendela.map(j => { const [a, b] = j.p, X = Math.abs(a[0] - b[0]) < .01, r = j.r, bid = X ? a[0] : a[2], lu = Math.sign(bid - (X ? (r.x0 + r.x1) / 2 : (r.z0 + r.z1) / 2)); return { r, X, bid, lu, teng: X ? (a[2] + b[2]) / 2 : (a[0] + b[0]) / 2, sep: Math.abs(X ? a[2] - b[2] : a[0] - b[0]) / 2 }; }); D.badanKosong = World.tubuh('kosong', true, 0); D.kepalaKosong = World.kepala(Art.tanpa(), { kepala: 0, rambut: 0, telinga: 1 }, 2); }
  /* ---------- orang ---------- */
  const orang = [];
  function tambah(o) { o.k = {}; const mk = (n, x) => { o.k[n] = World.kepala(Art.wajahOrang(o.w, { kulit: o.kulit, uban: o.uban, hapus: o.hapus, tutup: o.buta, ...x }), o.w, o.kulit, o.uban); }; mk('a', {}); mk('b', { bicara: true }); mk('c', { tutup: true }); mk('l', { gx: -1, gy: .3 }); o.badan = World.tubuh(o.baju, o.duduk, o.kulit); o.bicara = 0; o.gemetar = 0; o.kedip = 2; o.noleh = 0; o.angguk = 0; o.geleng = 0; o.lirik = 0; orang.push(o); return o; }
  const kosongkan = () => { orang.length = 0; };
  let terakhir = null;
  function gambarOrang(o, beku) {
    const s = o.duduk ? 1 : .93, g = o.gemetar, jx = g ? Math.sin(now * 43 + o.x) * .0045 * g : 0, jz = g ? Math.cos(now * 37) * .004 * g : 0, l = Math.max(10, lampu(o.x, o.z)) * (o.terang || 1), nf = Math.sin(now * 1.5 + o.x) * .006;
    E.draw(o.badan, { x: o.x + jx, z: o.z + jz, ry: o.ry, s, lamp: l, warp: (a, b, c) => { const u = b > (o.duduk ? .5 : 1) ? 1 : 0; return [a * (1 + u * nf * 2), b + u * nf + (u && g ? Math.sin(now * 51 + a * 9) * .002 * g : 0), c + u * nf]; } });
    if (!beku) { o.kedip -= dt; if (o.kedip < -.13) o.kedip = R(1.6, 5) / (1 + g * .5); } const bic = o.bicara > now && !(o.hapus && o.hapus.mulut), mt = Math.sin(now * 19) + Math.sin(now * 31.7) > .1, tx = o.k[bic && mt ? 'b' : o.kedip < 0 ? 'c' : o.lirik > now ? 'l' : 'a'];
    let ry = o.ry + o.noleh; if (o.geleng > now) ry += Math.sin((o.geleng - now) * 13) * .22; let nd = (o.tunduk || 0) + (o.angguk > now ? Math.sin((o.angguk - now) * 11) * .13 : 0) + (bic ? Math.sin(now * 6.1) * .025 : 0) + g * .04 * Math.sin(now * 29); const c = Math.cos(nd), q = Math.sin(nd), y = ((o.duduk ? .44 : .92) + .855) * s + nf;
    E.draw(tx, { x: o.x + jx * 1.8 + Math.sin(o.ry) * .015, y, z: o.z + jz * 1.8 + Math.cos(o.ry) * .015, ry, s: s * 1.13, lamp: l * 1.15, warp: (a, b, d) => { const B = b + .15; return [a, B * c - d * q - .15, B * q + d * c]; } });
  }
  /* orang salah tangkap: duduk di kursi, wajahnya rata */
  function gambarKosong(k) { const l = Math.max(7, lampu(k.x, k.z)), n = k.tunduk || .35, c = Math.cos(n), q = Math.sin(n); E.draw(D.badanKosong, { x: k.x, z: k.z, ry: k.ry, lamp: l }); E.draw(D.kepalaKosong, { x: k.x + Math.sin(k.ry) * .03, y: 1.27, z: k.z + Math.cos(k.ry) * .03, ry: k.ry + (k.noleh || 0), s: 1.06, lamp: l * 1.1, warp: (a, b, d) => { const B = b + .15; return [a, B * c - d * q - .15, B * q + d * c]; } }); }
  /* ---------- lembar di papan: lima tempat ---------- */
  const tempat = i => ({ x: World.PAPAN.x + 1.02 - i * .51, y: World.PAPAN.y + .28 + (i % 2) * .05, z: World.PAPAN.z - .03, a: (i * 37 % 7 - 3) * .012 });
  function setLembar(i, w, o) { const t = Art.lembar(w, o); lembar[i] = World.mk(q => q.quad([.22, 0, 0], [-.22, 0, 0], [-.22, .55, 0], [.22, .55, 0], t, { ds: true })); }
  const buangLembar = () => { lembar = []; };
  /* hiasan bebas: {m, x,y,z,ry,s,lamp, kapan()} */
  const pasang = h => { hiasan.push(h); return h; }, lepas = () => { hiasan = []; };

  /* cahaya dari luar: d jarak sumber dari kaca, g geser ke samping. Sumbernya selalu di atas ambang jendela supaya plafon tidak ikut terang */
  function luar(k, rgb, d, y, g) { if (k < .01) return null; const pr = Geo.inRoom(P.x, P.z); let b = null, q = 1e9; for (const j of JD) { if (!tampak.includes(j.r)) continue; const e = dist(P.x, P.z, j.X ? j.bid : j.teng, j.X ? j.teng : j.bid) + (j.r === pr ? 0 : 6); if (e < q) { q = e; b = j; } } if (!b || q > 15) return null; const s = b.bid + b.lu * d, t = b.teng + g, x = b.X ? s : t, z = b.X ? t : s, tx = b.X ? b.bid : b.teng, tz = b.X ? b.teng : b.bid; return { x, y, z, yaw: Math.atan2(tx - x, -(tz - z)), pitch: Math.atan2(1.6 - y, Math.hypot(tx - x, tz - z)), f: 112 / (b.sep / d * 1.45), k, rgb, bid: b.bid, teng: b.teng, sep: b.sep, sb: b.X ? 0 : 1 }; }

  /* ---------- satu bingkai ---------- */
  function gambar(o) {
    const beku = !!o.pratinjau; if (!beku) terakhir = o;
    cam.x = P.x; cam.y = P.y + (o.goyang || 0); cam.z = P.z; cam.yaw = P.yaw + (o.yaw || 0); cam.pitch = P.pitch + (o.pitch || 0); cam.roll = o.roll || 0; const fov = o.fov || 74; if (fov !== gambar.f) { gambar.f = fov; E.setFov(fov); }
    E.begin(); const half = Math.atan((E.W / 2) / Math.max(1, E.foc)) + Math.abs(cam.pitch) * .7 + .06; tampak = Geo.visible(cam.x, cam.z, cam.yaw, half); inV = (x, z) => tampak.some(r => x > r.x0 - .2 && x < r.x1 + .2 && z > r.z0 - .2 && z < r.z1 + .2); for (const r of tampak) E.draw(r.m);
    for (const d of W.doors) { if (!inV(d.x, d.z)) continue; const L = d.ax === 'x'; if (d.gerbang) { const l = o.siang ? 70 : 20; E.draw(D.depan, { x: d.x, z: d.z - .05, lamp: l }); continue; } if (!d.leaf) continue; const lx = d.x + (L ? 0 : P.x > d.x ? .3 : -.3), lz = d.z + (L ? (P.z > d.z ? .3 : -.3) : 0), k = d.w / 1.1; E.draw(d.jeruji ? D.jer : D.daun, { x: L ? d.x - d.w / 2 : d.x, z: L ? d.z : d.z - d.w / 2, ry: (L ? 0 : -PI / 2) - d.sw * (d.balik ? -1.7 : 1.7) + (d.getar || 0) * Math.sin(now * 60) * .012, lamp: Math.max(7, lampu(lx, lz)), warp: (a, b, c) => [a * k, b, c] }); }
    for (const l of W.lamps) if (l.k === 'n' && inV(l.x, l.z)) E.draw(o.neon ? D.neon : D.neonM, { x: l.x, y: l.y + .16, z: l.z, lamp: o.neon ? undefined : 24, ry: 0 });
    E.draw(kilat > .3 ? D.jK : o.siang ? D.jS : D.jM); if (inV(World.TELEPON.x, World.TELEPON.z)) E.draw(D.telp, { x: World.TELEPON.x, y: World.TELEPON.y + (o.telp ? Math.abs(Math.sin(now * 50)) * .012 : 0), z: World.TELEPON.z, lamp: lampu(World.TELEPON.x, World.TELEPON.z, 1.4) });
    if (inV(-6.9, 2.5)) for (let i = 0; i < 5; i++) if (lembar[i]) { const t = tempat(i); E.draw(lembar[i], { x: t.x, y: t.y, z: t.z, lamp: Math.max(9, lampu(t.x, t.z - .3, 1.5)), warp: (a, b, c) => [a + b * t.a, b, c - Math.max(0, .3 - b) * .06 * (1 + Math.sin(now * .9 + i) * .4)] }); }
    for (const h of hiasan) if ((!h.kapan || h.kapan()) && inV(h.x, h.z)) E.draw(h.m, { x: h.x, y: h.y, z: h.z, ry: h.ry, s: h.s, lamp: h.lamp ?? Math.max(9, lampu(h.x, h.z, h.y + .2)), warp: h.warp });
    for (const p of orang) if (!p.sembunyi && inV(p.x, p.z)) gambarOrang(p, beku); if (o.kosong) for (const k of o.kosong) if (inV(k.x, k.z)) gambarKosong(k); if (!beku) kilat = Math.max(0, kilat - dt * 1.25);
    const kl = kilat * kilat * (opt.soft ? .4 : 1);
    const cerah = o.cerah || 0, jendela = o.siang ? (kl > .05 ? luar(kl * .9, [1.2, 1.35, 1.6], 1.5, 2.8, .9) : luar(.3 + cerah * .75, [1.05 + cerah * .5, 1.06 + cerah * .28, .98], 3.6, 3.1, 1.2)) : luar(kl * (o.kilatK ?? .72), [1.05, 1.3, 1.75], 1.5, 2.05, 1), ka = jendela ? .4 : 1;
    if (o.siang) E.resolve({ jendela, ao: .38, kertas: o.kertas, flash: 0, amb: [.34 + kl * .12, .35 + kl * .12, .33 + kl * .12], lampRGB: [1.62, 1.58, 1.36], lampK: (o.fl ?? 1), fog: [74, 78, 76], fogK: .006, grain: 7, gray: .34, tint: [1.02, 1, .92], vig: .35, fade: o.fade });
    else E.resolve({ jendela, ekstra: o.ekstra, kertas: o.kertas, flash: o.senter || 0, flashRGB: [1, .94, .8], amb: [.055 + kl * .3 * ka, .066 + kl * .34 * ka, .085 + kl * .4 * ka], lampRGB: o.neon ? [1.32, 1.3, 1.12] : o.hangat ? [1.5, 1.18, .74] : [1.1 + kl * 4 * ka, 1.35 + kl * 4.4 * ka, 1.9 + kl * 5 * ka], lampK: o.fl ?? 1, fog: [2, 3, 4], fogK: .022, grain: 7 + (o.dekat || 0) * 12, mx: P.mx, my: P.my, gray: .42, tint: o.tint, vig: .5 + (o.dekat || 0) * .35, fade: o.fade, tear: opt.soft ? 0 : o.tear || 0 });
    if (!beku) Tinta.mulai(dt);
  }
  function pratinjau() { if (terakhir && W) gambar({ ...terakhir, pratinjau: true }); }
  /* seberapa terang satu titik: kena senter pemain, atau lampu ruangan */
  function terang(x, y, z, senter) { let t = lampu(x, z, y) / 100 + kilat * .8; if (senter) { const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, d = Math.hypot(dx, dy, dz) || 1, cp = Math.cos(cam.pitch), c = (dx * Math.sin(cam.yaw) * cp + dy * Math.sin(cam.pitch) - dz * Math.cos(cam.yaw) * cp) / d; t += clamp((c - .83) / .1, 0, 1) * 1.5 / (1 + d * d * .035); } return clamp(t, 0, 1.4); }
  /* rusuk perabot yang mulai "digambar ulang": sumber = [{x,z,r,k}] */
  function rusuk(sumber, senter) {
    if (!sumber.length) return; let n = 0; const L = W.rusuk; for (let i = 0; i < L.length && n < 260; i++) {
      const [a, b, r, d] = L[i]; if (r ? !tampak.includes(r) : !(d && inV(d.x, d.z))) continue; const mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2; let k = 0; for (const s of sumber) { const q = s.k * (1 - Math.hypot(mx - s.x, mz - s.z) / s.r); if (q > k) k = q; } if (k <= .02) continue; n++;
      const t = terang(mx, (a[1] + b[1]) / 2, mz, senter), al = Math.min(.95, k * 1.3); Tinta.ruas(a, b, 1.7 + k, al * (t > .42 ? .95 : .62), t > .42 ? '14,12,10' : '176,170,156', i, { jit: 1 + k * 1.6 }); if (k > .5) Tinta.ruas(a, b, 1.1, al * .5, t > .42 ? '14,12,10' : '176,170,156', i + 311, { jit: 3.2 });
    }
  }
  return { siap, tambah, kosongkan, orang, setLembar, buangLembar, tempat, pasang, lepas, gambar, pratinjau, terang, rusuk, lampu, petir() { kilat = 1; }, get tampak() { return tampak; }, inV: (x, z) => inV(x, z) };
})();
