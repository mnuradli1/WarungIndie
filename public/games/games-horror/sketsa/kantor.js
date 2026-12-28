'use strict';
/* Menggambar kantor: ruang yang terlihat, pintu, lampu dinamis, orang, lembar di papan, senter genggam, dan suasana hujan. */
const Kantor = (() => {
  const T = Art.T, PI = Math.PI, D = {}; let W, lembar = [], hiasan = [], tampak = [], inV = () => true, kilat = 0, JD = [];
  const DARURAT = [[-4.1, 2.65, -2.1], [0, 2.65, -2.1], [4.1, 2.65, -2.1], [-4.1, 2.65, 1.0], [4.1, 2.65, 1.0], [0, 2.65, 4.4]];
  const GEMA_LORONG = new Set(['Lorong utara', 'Lorong barat', 'Lorong timur', 'Sel', 'Kamar mandi', 'Ruang depan']);
  const lampu = (x, z, y = 1) => E.lampAt(x, y, z, W.lamps, Geo.wallBlocked);
  function siap() { W = World.S; Object.assign(D, W.dyn); D.jS.kaca = D.jM.kaca = D.jK.kaca = true; JD = W.jendela.map(j => { const [a, b] = j.p, X = Math.abs(a[0] - b[0]) < .01, r = j.r, bid = X ? a[0] : a[2], lu = Math.sign(bid - (X ? (r.x0 + r.x1) / 2 : (r.z0 + r.z1) / 2)); return { r, X, bid, lu, teng: X ? (a[2] + b[2]) / 2 : (a[0] + b[0]) / 2, sep: Math.abs(X ? a[2] - b[2] : a[0] - b[0]) / 2 }; }); D.badanKosong = World.tubuh('kosong', true, 0); D.kepalaKosong = World.kepala(Art.tanpa(), { kepala: 0, rambut: 0, telinga: 1 }, 2); }
  /* akustik ruang untuk gema dinamis Snd.setRoom */
  function akustik(sembunyi) { if (sembunyi) return 'sembunyi'; const r = Geo.inRoom(P.x, P.z); return !r || GEMA_LORONG.has(r.n) ? 'lorong' : 'kantor'; }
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
  /* lampu titik berwarna dinamis (maksimal 4): lampu meja leher angsa, rembesan badai jendela, bohlam darurat merah lorong */
  function lampuTitik(o, kl) {
    const out = [];
    const flk = (opt.soft ? .025 : .065) * Math.sin(now * 3.1) + (opt.soft ? .015 : .045) * Math.sin(now * 5.7);
    if (o.lampuMeja !== 0 && inV(-8.5, .25) && dist(cam.x, cam.z, -8.5, .25) < 11) {
      if (o.siang) out.push({ x: -8.5, y: 1.15, z: .25, r: 2.8, i: .32 * (o.fl ?? 1), rgb: [1, .72, .38] });
      else if (o.hangat) out.push({ x: -8.5, y: 1.18, z: .25, r: 3.9, i: Math.max(0, (1.02 + flk) * (o.fl ?? 1)), rgb: [1, .68, .3] });
      else out.push({ x: -8.5, y: 1.15, z: .25, r: 3.3, i: Math.max(0, (.56 + flk) * (o.lampuMeja ?? 1)), rgb: [1, .64, .28] });
    }
    if (!o.siang && !o.kering && JD.length) {
      const pr = Geo.inRoom(cam.x, cam.z); let b = null, q = 1e9;
      for (const j of JD) {
        if (!tampak.includes(j.r)) continue;
        const wx = j.X ? j.bid : j.teng, wz = j.X ? j.teng : j.bid, e = dist(cam.x, cam.z, wx, wz) + (j.r === pr ? 0 : 4);
        if (e < q) { q = e; b = j; }
      }
      if (b && q < 12) {
        const wx = b.X ? b.bid - b.lu * .34 : b.teng, wz = b.X ? b.teng : b.bid - b.lu * .34;
        const ki = .2 + kl * (opt.soft ? .72 : 1.45);
        out.push({ x: wx, y: 1.68, z: wz, r: 4.4 + kl * 3.8, i: ki, rgb: [.56 + kl * .16, .72 + kl * .14, 1] });
      }
    }
    const bh = o.bahaya ?? o.dekat ?? 0;
    if (!o.siang && bh > .16) {
      const ax = o.bahayaX ?? cam.x, az = o.bahayaZ ?? cam.z; let bp = null, bd = 1e9;
      for (const p of DARURAT) {
        if (!inV(p[0], p[2])) continue;
        const d = dist(ax, az, p[0], p[2]) + dist(cam.x, cam.z, p[0], p[2]) * .45;
        if (d < bd && dist(cam.x, cam.z, p[0], p[2]) < 14) { bd = d; bp = p; }
      }
      if (bp) {
        const dn = clamp((bh - .14) / .86, 0, 1);
        const pulsa = opt.soft ? .86 + .14 * Math.sin(now * 4.5) : .74 + .26 * Math.sin(now * 6.8);
        out.push({ x: bp[0], y: bp[1], z: bp[2], r: 4.2 + dn * 2.3, i: dn * (opt.soft ? .56 : .94) * pulsa, rgb: [1, .16, .12] });
      }
    }
    if (o.ptLights) for (const q of o.ptLights) if (out.length < 4) out.push(q);
    return out;
  }

  /* ---------- satu bingkai ---------- */
  let camRoll = 0, camFov = 74;
  function gambar(o) {
    const beku = !!o.pratinjau; if (!beku) terakhir = o;
    const sk = opt.shake ? (opt.soft ? .5 : 1) : 0;
    const bebas = !beku && mode === 'play' && !o.fov;
    if (bebas) {
      const targetRoll = (opt.shake ? -(P.strafe || 0) * .0192 * (opt.soft ? .5 : 1) : 0) + (o.roll || 0);
      camRoll += (targetRoll - camRoll) * Math.min(1, dt * 8.5);
      const dk = o.bahaya ?? o.dekat ?? 0;
      const lariF = P.lari && (P.gerak || 0) > 2.2 ? (opt.soft ? 1.5 : 3.1) : 0;
      const jongF = -(P.cr || 0) * (opt.soft ? 1.0 : 2.0);
      const takutF = -dk * (opt.soft ? .9 : 1.9);
      const napF = sk ? Math.sin(now * (1.35 + dk * 1.05)) * (.32 + dk * .34) * sk : 0;
      const tgtFov = clamp(74 + lariF + jongF + takutF + napF, 68.5, 77.6);
      camFov += (tgtFov - camFov) * Math.min(1, dt * 5.2);
    } else if (!beku) {
      camRoll += ((o.roll || 0) - camRoll) * Math.min(1, dt * 10);
      const deskBreath = mode === 'gambar' && sk ? Math.sin(now * 1.25) * .22 * sk : 0;
      camFov = (o.fov || 74) + deskBreath;
    }
    cam.x = P.x; cam.y = P.y + (o.goyang || 0); cam.z = P.z; cam.yaw = P.yaw + (o.yaw || 0); cam.pitch = P.pitch + (o.pitch || 0); cam.roll = Math.abs(camRoll) < .0002 ? 0 : camRoll;
    const fov = beku ? (o.fov || camFov || 74) : camFov;
    if (gambar.f === undefined || Math.abs(fov - gambar.f) > (bebas ? .09 : .02)) { gambar.f = fov; E.setFov(fov); }
    E.begin(); const half = Math.atan((E.W / 2) / Math.max(1, E.foc)) + Math.abs(cam.pitch) * .7 + .06; tampak = Geo.visible(cam.x, cam.z, cam.yaw, half); inV = (x, z) => tampak.some(r => x > r.x0 - .2 && x < r.x1 + .2 && z > r.z0 - .2 && z < r.z1 + .2); for (const r of tampak) E.draw(r.m);
    for (const d of W.doors) { if (!inV(d.x, d.z)) continue; const L = d.ax === 'x'; if (d.gerbang) { const l = o.siang ? 70 : 20; E.draw(D.depan, { x: d.x, z: d.z - .05, lamp: l }); continue; } if (!d.leaf) continue; const lx = d.x + (L ? 0 : P.x > d.x ? .3 : -.3), lz = d.z + (L ? (P.z > d.z ? .3 : -.3) : 0), k = d.w / 1.1; E.draw(d.jeruji ? D.jer : D.daun, { x: L ? d.x - d.w / 2 : d.x, z: L ? d.z : d.z - d.w / 2, ry: (L ? 0 : -PI / 2) - d.sw * (d.balik ? -1.7 : 1.7) + (d.getar || 0) * Math.sin(now * 60) * .012, lamp: Math.max(7, lampu(lx, lz)), warp: (a, b, c) => [a * k, b, c] }); }
    for (const l of W.lamps) if (l.k === 'n' && inV(l.x, l.z)) E.draw(o.neon ? D.neon : D.neonM, { x: l.x, y: l.y + .16, z: l.z, lamp: o.neon ? undefined : 24, ry: 0 });
    E.draw(kilat > .3 ? D.jK : o.siang ? D.jS : D.jM); if (inV(World.TELEPON.x, World.TELEPON.z)) E.draw(D.telp, { x: World.TELEPON.x, y: World.TELEPON.y + (o.telp ? Math.abs(Math.sin(now * 50)) * .012 : 0), z: World.TELEPON.z, lamp: lampu(World.TELEPON.x, World.TELEPON.z, 1.4) });
    if (inV(-6.9, 2.5)) for (let i = 0; i < 5; i++) if (lembar[i]) { const t = tempat(i); E.draw(lembar[i], { x: t.x, y: t.y, z: t.z, lamp: Math.max(9, lampu(t.x, t.z - .3, 1.5)), warp: (a, b, c) => [a + b * t.a, b, c - Math.max(0, .3 - b) * .06 * (1 + Math.sin(now * .9 + i) * .4)] }); }
    for (const h of hiasan) if ((!h.kapan || h.kapan()) && inV(h.x, h.z)) E.draw(h.m, { x: h.x, y: h.y, z: h.z, ry: h.ry, s: h.s, lamp: h.lamp ?? Math.max(9, lampu(h.x, h.z, h.y + .2)), warp: h.warp });
    for (const p of orang) if (!p.sembunyi && inV(p.x, p.z)) gambarOrang(p, beku); if (o.kosong) for (const k of o.kosong) if (inV(k.x, k.z)) gambarKosong(k); if (!beku) kilat = Math.max(0, kilat - dt * 1.15);
    const kl = kilat * kilat * (opt.soft ? .4 : 1);
    const ptLights = lampuTitik(o, kl);
    const cerah = o.cerah || 0, jendela = o.siang ? (kl > .05 ? luar(kl * .9, [1.2, 1.35, 1.6], 1.5, 2.8, .9) : luar(.3 + cerah * .75, [1.05 + cerah * .5, 1.06 + cerah * .28, .98], 3.6, 3.1, 1.2)) : luar(kl * (o.kilatK ?? .72), [1.05, 1.3, 1.75], 1.5, 2.05, 1), ka = jendela ? .4 : 1;
    if (o.siang) E.resolve({ jendela, ptLights, ao: .38, kertas: o.kertas, flash: 0, amb: [.34 + kl * .12, .35 + kl * .12, .33 + kl * .12], lampRGB: [1.62, 1.58, 1.36], lampK: (o.fl ?? 1), fog: [74, 78, 76], fogK: .006, grain: 7, gray: .34, tint: [1.02, 1, .92], vig: .35, fade: o.fade });
    else E.resolve({ jendela, ptLights, ekstra: o.ekstra, kertas: o.kertas, flash: o.senter || 0, flashRGB: o.flashRGB || [1, .94, .8], amb: [.055 + kl * .3 * ka, .066 + kl * .34 * ka, .085 + kl * .4 * ka], lampRGB: o.neon ? [1.32, 1.3, 1.12] : o.hangat ? [1.5, 1.18, .74] : [1.1 + kl * 4 * ka, 1.35 + kl * 4.4 * ka, 1.9 + kl * 5 * ka], lampK: o.fl ?? 1, fog: [2, 3, 4], fogK: .022, grain: 7 + (o.dekat || 0) * 12, mx: P.mx, my: P.my, gray: .42, tint: o.tint, vig: .5 + (o.dekat || 0) * .35, fade: o.fade, tear: opt.soft ? 0 : o.tear || 0 });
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

  /* ---------- senter genggam (#vm): kuningan & baja tua tahun 1994 (pegas inersia 2-orde) ---------- */
  let vm = null, vg = null, vmOn = 1, vmPrev = true, vmVis = false;
  const vmS = { x: 0, vx: 0, y: 0, vy: 0, r: 0, vr: 0, kick: 0, vkick: 0, y0: 0, p0: 0, siap: false };
  const rr = (g, x, y, w, h, r) => { if (g.roundRect) { g.beginPath(); g.roundRect(x, y, w, h, r); } else { g.beginPath(); g.rect(x, y, w, h); } };
  function siapVM() { if (!vm) { vm = document.getElementById('vm'); if (vm) vg = vm.getContext('2d'); } return !!vg; }
  function bersihVM() { vmS.siap = false; vmS.x = vmS.vx = vmS.y = vmS.vy = vmS.r = vmS.vr = vmS.kick = vmS.vkick = 0; if (!vmVis || !vg || !vm) return; vg.clearRect(0, 0, vm.width, vm.height); vmVis = false; }
  function senterVM(o) {
    if (!siapVM()) return;
    if (!o || !o.tampil) { bersihVM(); return; }
    let w, h;
    if (innerWidth >= innerHeight) { w = Math.min(960, Math.max(480, innerWidth)); h = Math.max(240, Math.round(w * innerHeight / Math.max(1, innerWidth))); }
    else { h = Math.min(960, Math.max(480, innerHeight)); w = Math.max(240, Math.round(h * innerWidth / Math.max(1, innerHeight))); }
    if (vm.width !== w || vm.height !== h) { vm.width = w; vm.height = h; }
    vg.clearRect(0, 0, w, h); vmVis = true;
    const nyala = !!o.nyala;
    if (nyala !== vmPrev) {
      vmPrev = nyala;
      vmS.vkick += nyala ? 14 : 10.5;
      if (typeof Kendali !== 'undefined' && Kendali.getar) Kendali.getar(14, { dur: 38, weak: .3, strong: .12 });
    }
    const hDt = Math.min(.04, dt || .016), sk = opt.shake ? (opt.soft ? .52 : 1) : 0;
    if (!vmS.siap) { vmS.y0 = P.yaw; vmS.p0 = P.pitch; vmS.siap = true; }
    const dYaw = wrap(P.yaw - vmS.y0), dPitch = P.pitch - vmS.p0;
    vmS.y0 = P.yaw; vmS.p0 = P.pitch;
    /* pegas redaman orde-2: turn-lag belokan + miring strafe + tendangan sakelar */
    vmS.vx += clamp(-dYaw * 640, -180, 180) * sk;
    vmS.vy += clamp(dPitch * 480, -140, 140) * sk;
    vmS.vr += clamp(-dYaw * 4.2 - (P.strafe || 0) * .16, -2.5, 2.5) * sk;
    const kSp = 135, cSp = 18.5;
    vmS.vx += (-kSp * vmS.x - cSp * vmS.vx) * hDt; vmS.x = clamp(vmS.x + vmS.vx * hDt, -34, 34);
    vmS.vy += (-kSp * vmS.y - cSp * vmS.vy) * hDt; vmS.y = clamp(vmS.y + vmS.vy * hDt, -26, 26);
    vmS.vr += (-120 * vmS.r - 17 * vmS.vr) * hDt; vmS.r = clamp(vmS.r + vmS.vr * hDt, -.14, .14);
    vmS.vkick += (-210 * vmS.kick - 21 * vmS.vkick) * hDt; vmS.kick = clamp(vmS.kick + vmS.vkick * hDt, -.35, 1.35);
    vmOn += ((nyala ? 1 : 0) - vmOn) * Math.min(1, hDt * 14);
    const sc = Math.min(w, h) / 640, gerak = Math.min(1, (o.gerak || 0) / 2.2), dekat = o.dekat || 0;
    /* ayunan langkah angka-8 (Lissajous) + ayunan napas yang mengikuti ketegangan */
    const ph = (o.goy || 0) * .76;
    const bobX = sk ? Math.sin(ph) * 8.5 * gerak * sk : 0;
    const bobY = sk ? (Math.sin(ph * 2) * 5.2 - Math.abs(Math.sin(ph)) * 3.8) * gerak * sk : 0;
    const napF = lerp(1.55, 2.85, dekat);
    const napX = sk ? Math.sin(now * napF * .5) * (1.8 + dekat * 2.2) * sk : 0;
    const napY = sk ? Math.sin(now * napF) * (2.6 + dekat * 3.4) * sk : 0;
    const tr = opt.shake && !opt.soft && dekat > .12 ? Math.pow(dekat, 1.3) * 3.8 : 0;
    const jx = tr ? Math.sin(now * 41) * tr + Math.cos(now * 29) * tr * .5 : 0;
    const jy = tr ? Math.cos(now * 37) * tr : 0;
    const swayX = (vmS.x - (P.strafe || 0) * 6 * sk) * sc, swayY = (vmS.y + (P.cr || 0) * 24) * sc;
    const kickOff = vmS.kick * (opt.soft ? 4.5 : 8.5);
    const bx = w * (w < h ? .86 : .825) + (bobX + napX + jx + kickOff * .45) * sc + swayX;
    const by = h * (w < h ? .95 : .935) + (bobY + napY + jy + kickOff) * sc + swayY;
    const ang = -.62 + (sk ? Math.sin(ph) * .026 * gerak * sk : 0) + vmS.r - vmS.kick * .055;
    const fl = (o.fl ?? 1) * (o.redup ? .62 : 1), glow = vmOn * fl;
    vg.save(); vg.globalAlpha = clamp(o.fade ?? 1, 0, 1); vg.translate(bx, by); vg.rotate(ang); vg.scale(sc, sc);
    /* sorot redup keluar dari ujung lensa saat menyala */
    if (glow > .02) {
      const gr = vg.createRadialGradient(-170, -18, 6, -245, -36, 170);
      gr.addColorStop(0, o.redup ? `rgba(255,204,132,${.34 * glow})` : `rgba(255,240,196,${.44 * glow})`);
      gr.addColorStop(.45, o.redup ? `rgba(220,164,92,${.12 * glow})` : `rgba(235,222,180,${.14 * glow})`);
      gr.addColorStop(1, 'rgba(235,222,180,0)');
      vg.fillStyle = gr; vg.beginPath(); vg.moveTo(-148, -32); vg.lineTo(-330, -120); vg.lineTo(-300, 62); vg.lineTo(-148, 22); vg.closePath(); vg.fill();
    }
    /* gagang baja silinder */
    const bodyG = vg.createLinearGradient(0, -24, 0, 26);
    bodyG.addColorStop(0, '#1f2124'); bodyG.addColorStop(.28, '#5a5f64'); bodyG.addColorStop(.48, '#7a7e82'); bodyG.addColorStop(.78, '#282a2e'); bodyG.addColorStop(1, '#111214');
    vg.fillStyle = bodyG; rr(vg, -108, -22, 240, 44, 7); vg.fill();
    /* pola gerigi pegangan */
    vg.strokeStyle = 'rgba(12,13,15,.48)'; vg.lineWidth = 1.6;
    for (let x = -52; x <= 74; x += 8) { vg.beginPath(); vg.moveTo(x, -20); vg.lineTo(x + 7, 20); vg.stroke(); }
    vg.strokeStyle = 'rgba(210,214,218,.12)'; vg.lineWidth = 1;
    for (let x = -48; x <= 74; x += 8) { vg.beginPath(); vg.moveTo(x, 19); vg.lineTo(x + 7, -19); vg.stroke(); }
    /* leher & kepala kuningan */
    const kunG = vg.createLinearGradient(0, -34, 0, 34);
    kunG.addColorStop(0, '#463414'); kunG.addColorStop(.26, '#a8843f'); kunG.addColorStop(.46, '#d9bb73'); kunG.addColorStop(.76, '#694e20'); kunG.addColorStop(1, '#261b0a');
    vg.fillStyle = kunG; vg.fillRect(-114, -24, 14, 48);
    vg.beginPath(); vg.moveTo(-114, -24); vg.lineTo(-154, -34); vg.lineTo(-158, -32); vg.lineTo(-158, 32); vg.lineTo(-154, 34); vg.lineTo(-114, 24); vg.closePath(); vg.fill();
    /* cincin ujung & tepian kaca reflektor */
    vg.fillStyle = '#2d210e'; vg.fillRect(-162, -33, 6, 66);
    vg.fillStyle = glow > .05 ? (o.redup ? `rgba(255,212,140,${.45 + .5 * glow})` : `rgba(255,246,214,${.5 + .5 * glow})`) : '#3a3e42';
    vg.beginPath(); vg.ellipse(-161, 0, 4.5, 29, 0, 0, PI * 2); vg.fill();
    /* saklar geser jempol */
    vg.fillStyle = '#18191c'; rr(vg, -94, -27, 46, 11, 3); vg.fill();
    const sx = lerp(-66, -88, vmOn);
    vg.fillStyle = '#8b6e35'; rr(vg, sx, -29.5, 16, 12, 2); vg.fill();
    vg.strokeStyle = 'rgba(255,244,210,.22)'; vg.lineWidth = 1; vg.strokeRect(-114, -24, 14, 48);
    vg.restore();
  }

  /* ---------- suasana hidup: debu dalam sorot malam & garis hujan siang ---------- */
  const DEBU = Array.from({ length: 34 }, (_, i) => ({ x: ((i * 73) % 100) / 100, y: ((i * 41 + 17) % 100) / 100, vx: ((i % 7) - 3) * .004, vy: .007 + (i % 5) * .0035, sz: 1 + (i % 3) * .65, ph: i * 1.7 }));
  function debuMalam(L, dekat) {
    if (L < .05) return; const g = Tinta.g, W2 = Tinta.W, H2 = Tinta.H; if (!g || !W2) return;
    const cx = W2 * (.5 - (P.mx || 0) * .8), cy = H2 * (.5 - (P.my || 0) * .8), rad = Math.min(W2, H2) * .42;
    g.save();
    for (const d of DEBU) {
      d.x = (d.x + (d.vx - (P.mx || 0) * .25) * dt + 1) % 1;
      d.y = (d.y + (d.vy - (P.my || 0) * .2) * dt + 1) % 1;
      const px = d.x * W2 + Math.sin(now * .9 + d.ph) * 6, py = d.y * H2 + Math.cos(now * .7 + d.ph) * 4;
      const k = 1 - Math.hypot(px - cx, py - cy) / rad;
      if (k <= .04) continue;
      const al = k * k * Math.min(1, L) * (.22 + .14 * Math.sin(now * 2.1 + d.ph)) * (1 + (dekat || 0) * .35);
      g.fillStyle = `rgba(238,226,194,${al.toFixed(3)})`;
      g.beginPath(); g.arc(px, py, d.sz * W2 / 960, 0, PI * 2); g.fill();
    }
    g.restore();
  }
  const HUJAN = Array.from({ length: 40 }, (_, i) => ({ x: ((i * 61 + 13) % 100) / 100, y: ((i * 29 + 7) % 100) / 100, sp: .55 + (i % 5) * .14, len: 16 + (i % 4) * 7, a: .06 + (i % 3) * .028 }));
  function hujanSiang(sketsa) {
    const g = Tinta.g, W2 = Tinta.W, H2 = Tinta.H; if (!g || !W2) return;
    const r = Geo.inRoom(P.x, P.z);
    if (!sketsa && !(r && JD.some(j => j.r === r))) return;
    const maksX = sketsa && innerWidth > innerHeight ? .47 : 1;
    g.save(); g.lineWidth = Math.max(.8, W2 / 1100);
    for (const h of HUJAN) {
      h.y = (h.y + h.sp * dt) % 1; h.x = (h.x - h.sp * .14 * dt + 1) % 1;
      if (h.x > maksX) continue;
      const x = h.x * W2, y = h.y * H2, l = h.len * H2 / 720;
      g.strokeStyle = `rgba(204,214,218,${(h.a * (sketsa ? 1.15 : .7)).toFixed(3)})`;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * .18, y + l); g.stroke();
    }
    g.restore();
  }

  return { siap, akustik, tambah, kosongkan, orang, setLembar, buangLembar, tempat, pasang, lepas, gambar, pratinjau, terang, rusuk, lampu, senterVM, bersihVM, debuMalam, hujanSiang, petir(k = 1) { kilat = Math.max(kilat, Math.min(1, k)); if (typeof Kendali !== 'undefined' && Kendali.getar) Kendali.getar(Math.round(32 * k), { dur: 145, weak: .2 * k, strong: .46 * k }); }, get tampak() { return tampak; }, inV: (x, z) => inV(x, z) };
})();
