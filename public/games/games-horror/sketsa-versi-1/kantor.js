'use strict';
/* Menggambar kantor: ruang yang terlihat, pintu, lampu, orang, lembar di papan, lalu lapisan pensil di atasnya. */
const Kantor = (() => {
  const T = Art.T, PI = Math.PI, D = {}; let W, lembar = [], hiasan = [], tampak = [], inV = () => true, kilat = 0;
  const lampu = (x, z, y = 1) => E.lampAt(x, y, z, W.lamps, Geo.wallBlocked);
  function siap() { W = World.S; Object.assign(D, W.dyn); for (const k of Object.keys(D)) if (D[k] && D[k].n) D[k].m = D[k]; D.badanKosong = World.tubuh('kosong', true, 0); D.kepalaKosong = World.kepala(Art.tanpa(), { kepala: 0, rambut: 0, telinga: 1 }, 2); }
  /* ---------- orang ---------- */
  const orang = [];
  function tambah(o) { o.k = {}; const mk = (n, x) => { o.k[n] = World.kepala(Art.wajahOrang(o.w, { kulit: o.kulit, uban: o.uban, hapus: o.hapus, tutup: o.buta, ...x }), o.w, o.kulit, o.uban); }; mk('a', {}); mk('b', { bicara: true }); mk('c', { tutup: true }); mk('l', { gx: -1, gy: .3 }); o.badan = World.tubuh(o.baju, o.duduk, o.kulit); o.bicara = 0; o.gemetar = 0; o.kedip = 2; o.noleh = 0; o.angguk = 0; o.geleng = 0; o.lirik = 0; orang.push(o); return o; }
  const kosongkan = () => { orang.length = 0; };
  function gambarOrang(o) {
    const s = o.duduk ? 1 : .93, g = o.gemetar, jx = g ? Math.sin(now * 43 + o.x) * .0045 * g : 0, jz = g ? Math.cos(now * 37) * .004 * g : 0, l = Math.max(10, lampu(o.x, o.z)) * (o.terang || 1), nf = Math.sin(now * 1.5 + o.x) * .006;
    E.draw(o.badan, { x: o.x + jx, z: o.z + jz, ry: o.ry, s, lamp: l, warp: (a, b, c) => { const u = b > (o.duduk ? .5 : 1) ? 1 : 0; return [a * (1 + u * nf * 2), b + u * nf + (u && g ? Math.sin(now * 51 + a * 9) * .002 * g : 0), c + u * nf]; } });
    o.kedip -= dt; if (o.kedip < -.13) o.kedip = R(1.6, 5) / (1 + g * .5); const bic = o.bicara > now && !(o.hapus && o.hapus.mulut), mt = Math.sin(now * 19) + Math.sin(now * 31.7) > .1, tx = o.k[bic && mt ? 'b' : o.kedip < 0 ? 'c' : o.lirik > now ? 'l' : 'a'];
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

  /* ---------- suara ruang & tetes hujan jendela ---------- */
  const LORONG = new Set(['Lorong utara', 'Lorong barat', 'Lorong timur', 'Kamar mandi', 'Sel']);
  function akustik(sembunyi) {
    if (sembunyi) { Snd.setRoom('sembunyi'); return; }
    const r = W ? Geo.inRoom(P.x, P.z) : null;
    Snd.setRoom(r && LORONG.has(r.n) ? 'lorong' : 'kantor');
  }

  const PA = [0, 0, 0], PB = [0, 0, 0], PC = [0, 0, 0], PD = [0, 0, 0], PM = [0, 0, 0], PT1 = [0, 0, 0], PT2 = [0, 0, 0];
  function hujanJendela(siang) {
    if (!W || !W.jendela || !W.jendela.length) return;
    const g = Tinta.g, sx = Tinta.sx, sy = Tinta.H / Math.max(1, E.H);
    const alBase = siang ? .26 : (.18 + kilat * .22);
    const col = siang ? '205,216,216' : '152,182,216';
    for (let wi = 0; wi < W.jendela.length; wi++) {
      const j = W.jendela[wi];
      if (!tampak.includes(j.r)) continue;
      const p = j.p;
      if (!E.proj(p[0][0], p[0][1], p[0][2], PA) || !E.proj(p[1][0], p[1][1], p[1][2], PB) ||
          !E.proj(p[2][0], p[2][1], p[2][2], PC) || !E.proj(p[3][0], p[3][1], p[3][2], PD)) continue;
      const d = (PA[2] + PB[2] + PC[2] + PD[2]) * .25;
      if (d > 14 || d < .25) continue;
      const zInv = 1 / Math.max(.2, d);
      g.save();
      g.beginPath();
      g.moveTo(PA[0] * sx, PA[1] * sy); g.lineTo(PB[0] * sx, PB[1] * sy);
      g.lineTo(PC[0] * sx, PC[1] * sy); g.lineTo(PD[0] * sx, PD[1] * sy);
      g.closePath(); g.clip();
      g.lineWidth = Math.max(.8, Tinta.W / 920);
      for (let i = 0; i < 9; i++) {
        const u = ((i * .6180339 + wi * .27 + Math.sin(wi * 3 + i) * .04) % 1 + 1) % 1;
        const spd = .34 + (i % 4) * .11;
        const v0 = (now * spd + i * .37 + wi * .19) % 1.15 - .08;
        const len = .11 + (i % 3) * .05;
        const wx = p[3][0] + (p[2][0] - p[3][0]) * u;
        const wz = p[3][2] + (p[2][2] - p[3][2]) * u;
        const yTop = p[3][1] + (p[0][1] - p[3][1]) * v0;
        const yBot = p[3][1] + (p[0][1] - p[3][1]) * (v0 + len);
        if (!E.proj(wx, (yTop + yBot) * .5, wz, PM)) continue;
        if (E.zAt(PM[0], PM[1]) > zInv * 1.06 + .01) continue;
        if (!E.proj(wx, yTop, wz, PT1) || !E.proj(wx, yBot, wz, PT2)) continue;
        g.strokeStyle = `rgba(${col},${(alBase * (.55 + (i % 3) * .22) * clamp(1.2 - d / 13, .25, 1)).toFixed(3)})`;
        g.beginPath(); g.moveTo(PT1[0] * sx, PT1[1] * sy); g.lineTo(PT2[0] * sx, PT2[1] * sy); g.stroke();
      }
      g.restore();
    }
  }

  /* ---------- senter logam genggam & debu dingin di sorot cahaya (#vm) ---------- */
  let vmCv = null, vmG = null, vmAktif = false, vmKlik = 0, vmNyala = 1, vmLagX = 0, vmLagY = 0;
  const MOTES = Array.from({ length: 26 }, (_, i) => ({
    x: ((i * .381966 + .11) % 1), y: ((i * .618034 + .23) % 1),
    vx: (((i * 19) % 11) - 5) * .0032, vy: .007 + (i % 5) * .0035,
    r: .9 + (i % 4) * .48, ph: i * 1.7
  }));
  function klikSenter() { vmKlik = 1; }
  function vm(o) {
    if (!vmCv) { vmCv = document.getElementById('vm'); if (vmCv) vmG = vmCv.getContext('2d'); }
    if (!vmCv || !vmG) return;
    if (!o || !o.tampil) {
      if (vmAktif) { vmAktif = false; vmCv.style.display = 'none'; vmG.clearRect(0, 0, vmCv.width, vmCv.height); }
      return;
    }
    if (!vmAktif) { vmAktif = true; vmCv.style.display = 'block'; }
    const asp = Math.max(.42, Math.min(2.4, innerWidth / Math.max(1, innerHeight)));
    const w = Math.min(720, Math.max(320, innerWidth | 0)), h = Math.max(180, Math.round(w / asp));
    if (vmCv.width !== w || vmCv.height !== h) { vmCv.width = w; vmCv.height = h; }
    const g = vmG; g.clearRect(0, 0, w, h);
    const on = !!o.on, fl = o.fl ?? 1, redup = !!o.redup, dekat = o.dekat || 0;
    if (dt > 0) {
      vmKlik = Math.max(0, vmKlik - dt * 5.2);
      vmNyala += ((on ? 1 : 0) - vmNyala) * Math.min(1, dt * 16);
      vmLagX += (clamp(P.mx || 0, -.16, .16) - vmLagX) * Math.min(1, dt * 8);
      vmLagY += (clamp(P.my || 0, -.12, .12) - vmLagY) * Math.min(1, dt * 8);
    }
    const gerak = Math.min(1, (P.gerak || 0) / 2.2), shakeOn = !!(typeof opt !== 'undefined' && opt.shake);
    const bobX = shakeOn ? Math.sin(goy * .76) * 11 * gerak : 0;
    const bobY = shakeOn ? Math.abs(Math.cos(goy * .76)) * 9 * gerak : 0;
    const nap = Math.sin(now * 1.45) * 2.2;
    const tr = shakeOn && dekat > .06 ? Math.min(1, dekat * (o.kejar ? 1.45 : 1)) : 0;
    const tx = tr ? Math.sin(now * 41) * 2.6 * tr : 0;
    const ty = tr ? Math.cos(now * 47) * 2.1 * tr : 0;
    const dip = Math.sin(vmKlik * PI) * 14;
    const sentuh = document.body.classList.contains('sentuh');
    const sc = Math.min(w, h) / 480 * (sentuh ? .8 : 1);

    /* debu dingin melayang di dalam sorot senter */
    const beamK = vmNyala * fl * (redup ? .62 : 1);
    const bx = w * (.5 + vmLagX * .68), by = h * (.5 + vmLagY * .62), br = Math.min(w, h) * (redup ? .34 : .44);
    if (beamK > .04) {
      const lx = w * (sentuh ? .77 : .82) + bobX - vmLagX * 42 + tx;
      const ly = h * (sentuh ? .82 : .80) + bobY + nap + dip - vmLagY * 32 + ty;
      const cone = g.createLinearGradient(lx - 45 * sc, ly - 58 * sc, bx, by);
      cone.addColorStop(0, redup ? `rgba(218,184,126,${(.065 * beamK).toFixed(3)})` : `rgba(228,224,198,${(.085 * beamK).toFixed(3)})`);
      cone.addColorStop(1, 'rgba(205,216,220,0)');
      g.fillStyle = cone;
      g.beginPath();
      g.moveTo(lx - 40 * sc, ly - 72 * sc); g.lineTo(lx - 10 * sc, ly - 38 * sc);
      g.lineTo(bx + br * .46, by + br * .28); g.lineTo(bx - br * .42, by - br * .38);
      g.closePath(); g.fill();
      for (const m of MOTES) {
        if (dt > 0) {
          m.x = (m.x + (m.vx - vmLagX * .16) * dt + 1) % 1;
          m.y = (m.y + (m.vy - vmLagY * .12) * dt + 1) % 1;
        }
        const px = m.x * w, py = m.y * h, d = Math.hypot(px - bx, py - by) / br;
        if (d >= 1) continue;
        const a = (1 - d * d) * (.18 + .12 * Math.sin(now * 1.9 + m.ph)) * beamK;
        if (a < .012) continue;
        g.fillStyle = redup ? `rgba(216,204,176,${a.toFixed(3)})` : `rgba(218,226,224,${a.toFixed(3)})`;
        g.beginPath(); g.arc(px, py, Math.max(.7, m.r * sc), 0, PI * 2); g.fill();
      }
    }

    /* senter logam kantor tua di sudut kanan bawah */
    const cx = w * (sentuh ? .80 : .845) + bobX - vmLagX * 48 + tx;
    const cy = h * (sentuh ? .90 : .885) + bobY + nap + dip - vmLagY * 36 + ty;
    g.save();
    g.translate(cx, cy);
    g.scale(sc, sc);
    g.rotate(-.58 + (vmKlik ? -.05 * Math.sin(vmKlik * PI) : 0) + (shakeOn ? Math.sin(goy * .38) * .018 * gerak : 0));

    /* bayangan lembut badan senter */
    g.fillStyle = 'rgba(0,0,0,.38)';
    g.beginPath(); g.ellipse(6, 12, 34, 108, 0, 0, PI * 2); g.fill();

    /* lengan kemeja & tangan yang menggenggam */
    g.fillStyle = '#181a1b';
    g.beginPath(); g.moveTo(-24, 58); g.lineTo(30, 52); g.lineTo(52, 165); g.lineTo(-32, 165); g.closePath(); g.fill();
    g.fillStyle = '#473628';
    g.beginPath(); g.roundRect ? g.roundRect(-24, 18, 46, 56, 14) : g.rect(-24, 18, 46, 56); g.fill();

    /* tabung logam berulir */
    const body = g.createLinearGradient(-22, 0, 22, 0);
    body.addColorStop(0, '#121517'); body.addColorStop(.32, '#3a4044'); body.addColorStop(.55, '#585f63'); body.addColorStop(.82, '#222628'); body.addColorStop(1, '#0e1012');
    g.fillStyle = body;
    g.fillRect(-19, -58, 38, 134);

    /* alur pegangan logam */
    g.strokeStyle = 'rgba(0,0,0,.42)'; g.lineWidth = 1.6;
    for (let y = -18; y <= 54; y += 6) { g.beginPath(); g.moveTo(-18, y); g.lineTo(18, y); g.stroke(); }
    g.strokeStyle = 'rgba(220,224,216,.14)'; g.lineWidth = 1;
    for (let y = -17; y <= 55; y += 6) { g.beginPath(); g.moveTo(-12, y); g.lineTo(8, y); g.stroke(); }

    /* jari menggenggam tabung */
    g.fillStyle = '#3d2d20';
    for (let i = 0; i < 3; i++) {
      g.beginPath(); g.ellipse(-18, 22 + i * 15, 11, 6.5, .15, 0, PI * 2); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.stroke();
    }

    /* sakelar geser di punggung tabung */
    g.fillStyle = '#121314'; g.fillRect(-6, -34, 12, 26);
    const swY = on ? -32 : -21;
    g.fillStyle = on ? '#9c8b64' : '#4a4e50'; g.fillRect(-5, swY, 10, 11);
    g.fillStyle = 'rgba(255,248,225,.25)'; g.fillRect(-4, swY + 1, 8, 2);

    /* kepala senter melebar + cincin kuningan kusam */
    const head = g.createLinearGradient(-31, 0, 31, 0);
    head.addColorStop(0, '#141719'); head.addColorStop(.35, '#474d50'); head.addColorStop(.62, '#282d30'); head.addColorStop(1, '#0d0f11');
    g.fillStyle = head;
    g.beginPath(); g.moveTo(-19, -56); g.lineTo(-30, -84); g.lineTo(30, -84); g.lineTo(19, -56); g.closePath(); g.fill();

    /* cincin depan logam */
    const ring = g.createLinearGradient(-31, 0, 31, 0);
    ring.addColorStop(0, '#3a3222'); ring.addColorStop(.45, '#8c7a56'); ring.addColorStop(1, '#262016');
    g.fillStyle = ring;
    g.fillRect(-31, -91, 62, 8);

    /* kaca reflektor & pendar bohlam */
    g.fillStyle = beamK > .04 ? (redup ? `rgba(232,188,118,${(.4 + .52 * beamK).toFixed(3)})` : `rgba(255,242,202,${(.45 + .55 * beamK).toFixed(3)})`) : '#1b2022';
    g.beginPath(); g.ellipse(0, -91, 27, 6.5, 0, 0, PI * 2); g.fill();
    if (beamK > .04) {
      const gl = g.createRadialGradient(0, -94, 3, 0, -94, 48);
      gl.addColorStop(0, redup ? `rgba(235,186,112,${(.34 * beamK).toFixed(3)})` : `rgba(255,240,196,${(.42 * beamK).toFixed(3)})`);
      gl.addColorStop(1, 'rgba(255,235,180,0)');
      g.fillStyle = gl;
      g.beginPath(); g.arc(0, -94, 48, 0, PI * 2); g.fill();
    }
    g.restore();
  }

  /* ---------- satu bingkai ---------- */
  function gambar(o) {
    gambar.last = o;
    cam.x = P.x; cam.y = P.y + (o.goyang || 0); cam.z = P.z; cam.yaw = P.yaw + (o.yaw || 0); cam.pitch = P.pitch + (o.pitch || 0); cam.roll = o.roll || 0; const fov = o.fov || 74; if (fov !== gambar.f) { gambar.f = fov; E.setFov(fov); }
    E.begin(); const half = Math.atan(E.W / E.H * Math.tan(fov * PI / 360)) + Math.abs(cam.pitch) * .7 + .06; tampak = Geo.visible(cam.x, cam.z, cam.yaw, half); inV = (x, z) => tampak.some(r => x > r.x0 - .2 && x < r.x1 + .2 && z > r.z0 - .2 && z < r.z1 + .2); for (const r of tampak) E.draw(r.m);
    for (const d of W.doors) { if (!inV(d.x, d.z)) continue; const L = d.ax === 'x'; if (d.gerbang) { const l = o.siang ? 70 : 20; E.draw(D.depan, { x: d.x, z: d.z - .05, lamp: l }); continue; } if (!d.leaf) continue; const lx = d.x + (L ? 0 : P.x > d.x ? .3 : -.3), lz = d.z + (L ? (P.z > d.z ? .3 : -.3) : 0), k = d.w / 1.1; E.draw(d.jeruji ? D.jer : D.daun, { x: L ? d.x - d.w / 2 : d.x, z: L ? d.z : d.z - d.w / 2, ry: (L ? 0 : -PI / 2) - d.sw * (d.balik ? -1.7 : 1.7) + (d.getar || 0) * Math.sin(now * 60) * .012, lamp: Math.max(7, lampu(lx, lz)), warp: (a, b, c) => [a * k, b, c] }); }
    for (const l of W.lamps) if (l.k === 'n' && inV(l.x, l.z)) E.draw(o.neon ? D.neon : D.neonM, { x: l.x, y: l.y + .16, z: l.z, lamp: o.neon ? undefined : 24, ry: l.z < -1.2 && l.z > -3 ? 0 : 0 });
    E.draw(kilat > .3 ? D.jK : o.siang ? D.jS : D.jM); if (inV(World.TELEPON.x, World.TELEPON.z)) E.draw(D.telp, { x: World.TELEPON.x, y: World.TELEPON.y + (o.telp ? Math.abs(Math.sin(now * 50)) * .012 : 0), z: World.TELEPON.z, lamp: lampu(World.TELEPON.x, World.TELEPON.z, 1.4) });
    if (inV(-6.9, 2.5)) for (let i = 0; i < 5; i++) if (lembar[i]) { const t = tempat(i); E.draw(lembar[i], { x: t.x, y: t.y, z: t.z, lamp: Math.max(9, lampu(t.x, t.z - .3, 1.5)), warp: (a, b, c) => [a + b * t.a, b, c - Math.max(0, .3 - b) * .06 * (1 + Math.sin(now * .9 + i) * .4)] }); }
    for (const h of hiasan) if ((!h.kapan || h.kapan()) && inV(h.x, h.z)) E.draw(h.m, { x: h.x, y: h.y, z: h.z, ry: h.ry, s: h.s, lamp: h.lamp ?? Math.max(9, lampu(h.x, h.z, h.y + .2)), warp: h.warp });
    for (const p of orang) if (!p.sembunyi && inV(p.x, p.z)) gambarOrang(p); if (o.kosong) for (const k of o.kosong) if (inV(k.x, k.z)) gambarKosong(k); if (dt > 0) kilat = Math.max(0, kilat - dt * 2.4);
    const kl = kilat * kilat * (opt.soft ? .4 : 1);
    if (o.siang) E.resolve({ flash: 0, amb: [.34 + kl * .3, .35 + kl * .3, .33 + kl * .3], lampRGB: [1.62, 1.58, 1.36], lampK: (o.fl ?? 1), fog: [74, 78, 76], grain: 7, gray: .34, tint: [1.02, 1, .92], vig: .35, fade: o.fade });
    else E.resolve({ flash: o.senter || 0, flashRGB: o.redup ? [.98, .86, .66] : [1, .94, .8], amb: [.055 + kl * .3, .066 + kl * .34, .085 + kl * .4], lampRGB: o.neon ? [1.32, 1.3, 1.12] : [1.1 + kl * 4, 1.35 + kl * 4.4, 1.9 + kl * 5], lampK: o.fl ?? 1, fog: [2, 3, 4], grain: 7 + (o.dekat || 0) * 12, mx: P.mx, my: P.my, gray: .42, tint: o.tint, vig: .5 + (o.dekat || 0) * .35, fade: o.fade, tear: opt.soft ? 0 : o.tear || 0 });
    Tinta.mulai(dt);
    if (o.hujan) hujanJendela(!!o.siang);
  }
  /* seberapa terang satu titik: kena senter pemain, atau lampu ruangan */
  function terang(x, y, z, senter) { const sk = typeof senter === 'number' ? senter : (senter ? 1 : 0); let t = lampu(x, z, y) / 100 + kilat * .8; if (sk > 0) { const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, d = Math.hypot(dx, dy, dz) || 1, cp = Math.cos(cam.pitch), c = (dx * Math.sin(cam.yaw) * cp + dy * Math.sin(cam.pitch) - dz * Math.cos(cam.yaw) * cp) / d; t += clamp((c - .83) / .1, 0, 1) * 1.35 * sk / (1 + d * d * .035); } return clamp(t, 0, 1.4); }
  /* rusuk perabot yang mulai "digambar ulang": sumber = [{x,z,r,k}] */
  function rusuk(sumber, senter) {
    if (!sumber.length) return; let n = 0; const L = W.rusuk; for (let i = 0; i < L.length && n < 260; i++) {
      const [a, b, r, d] = L[i]; if (r ? !tampak.includes(r) : !(d && inV(d.x, d.z))) continue; const mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2; let k = 0; for (const s of sumber) { const q = s.k * (1 - Math.hypot(mx - s.x, mz - s.z) / s.r); if (q > k) k = q; } if (k <= .02) continue; n++;
      const t = terang(mx, (a[1] + b[1]) / 2, mz, senter), al = Math.min(.95, k * 1.3); Tinta.ruas(a, b, 1.7 + k, al * (t > .42 ? .95 : .62), t > .42 ? '14,12,10' : '176,170,156', i, { jit: 1 + k * 1.6 }); if (k > .5) Tinta.ruas(a, b, 1.1, al * .5, t > .42 ? '14,12,10' : '176,170,156', i + 311, { jit: 3.2 });
    }
  }
  return { siap, tambah, kosongkan, orang, setLembar, buangLembar, tempat, pasang, lepas, gambar, terang, rusuk, lampu, akustik, vm, klikSenter, petir() { kilat = opt.soft ? .28 : 1; }, get tampak() { return tampak; }, inV: (x, z) => inV(x, z), redraw() { if (gambar.last) gambar(gambar.last); } };
})();
