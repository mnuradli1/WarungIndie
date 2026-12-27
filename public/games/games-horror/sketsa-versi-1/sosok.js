'use strict';
/* Otak sosok itu. Ia cuma tahu apa yang ditangkap indra yang kamu gambar dengan benar. Ia tidak pernah
   muncul mendadak di dekat pemain, dan setelah cukup lama menekan ia selalu menarik diri. */
const Sosok = (() => {
  const V = { ronda: 1.22, curiga: 1.78, lacak: 1.95, cari: 1.6, kejar: 3.02, mundur: 2, raba: 1.5 }, PI = Math.PI;
  let m = null, F = null, FH = null, sg = null, lg = null, lk = null, tjNode = null, bt = 0;
  const acakTitik = r => { for (let i = 0; i < 24; i++) { const x = R(r.x0 + .5, r.x1 - .5), z = R(r.z0 + .5, r.z1 - .5); if (Geo.free(x, z)) return { x, z }; } return { x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2 }; }, pusat = r => [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2];
  const src = (o = {}, l = 4, y = 1.5) => Snd.once(m.x, y, m.z, { ref: 2.2, ...o }, l), goal = (x, z) => { if (F && dist(x, z, m.gx, m.gz) < .25) return; m.gx = x; m.gz = z; F = Geo.flow(F, x, z); }, turn = (a, k) => { m.ry += clamp(wrap(a - m.ry), -k * dt, k * dt); };
  /* malam awal lebih lunak, malam akhir lebih tajam */
  const NAIK = [.7, .84, .93, .98, 1], cepat = () => dif().laju * (.55 + .45 * NAIK[G.hari - 1]) * (m.murka ? 1.08 : 1), dgr = k => dif().indra * NAIK[G.hari - 1] * (m.murka ? 1.15 : 1) * (k || 1);
  const favHide = () => (G && G.hari >= 2 && N.adapt && N.adapt.favId && N.adapt.favCount >= 2) ? W.hides.find(h => h.id === N.adapt.favId) || null : null;

  function buat(o) { hening(); m = { x: o.x, z: o.z, ry: o.ry || 0, st: 'lahir', t: 0, gx: 1e9, gz: 0, plan: [], sus: 0, lost: 0, lx: o.x, lz: o.z, v: 0, bob: 0, look: 0, men: 0, calm: 0, wait: 0, d: 99, los: false, indra: o.indra, w: o.w, murka: false, selip: 0, sd: null, pg: R(16, 28), sebab: null, cu: 0, last: [], bocor: 0, tulisDi: null, hs: null, mt: 0, hd: 0, tj: 0, capT: 0, pr0: 0, favCd: 0, sprintCue: 0 }; F = null; m.raba = !IND.some(b => o.indra[b]); return m; }
  function hening() { if (sg) { if (lg) lg.stop(); if (lk) lk.stop(); if (tjNode && tjNode._lepas) { const t = tjNode; setTimeout(() => t._lepas(), 700); } sg.kill(); sg = lg = lk = tjNode = null; } }
  function bersuara() {
    if (!sg) { sg = Snd.at(m.x, 1.3, m.z, { ref: 2.3, roll: 1.2, send: .3 }); tjNode = Snd.tajam(sg.in); lg = Snd.main('x_gores', tjNode, { loop: true, g: 0 }); lk = Snd.main('x_kalap', sg.in, { loop: true, g: 0, rate: 1.05 }); } sg.move(m.x, 1.3, m.z); sg.muffle(m.los ? 0 : m.d < 4 ? .24 : .36); const diam = m.lihatT > 0 || m.st === 'curiga' && m.wait > 0, dkt = clamp(1 - m.d / 9, 0, 1);
    const h = m.st === 'lahir' ? .9 : diam ? 0 : m.st === 'kejar' || m.murka && m.st !== 'mundur' ? .12 : m.st === 'panggil' ? 0 : m.st === 'periksa' ? .55 : m.v > 0 || m.st === 'tulis' ? 1.9 : .9, k = m.st === 'kejar' ? 1.25 : m.murka ? .6 : 0;
    if (lg) { lg.gain(h, diam ? .04 : .2); lg.rate(.86 + dkt * .34 + (m.st === 'periksa' ? -.25 : 0)); }
    if (lk) { lk.gain(k, .15); }
    if (!lg || (k > .1 && !lk)) { bt -= dt; if (bt < 0 && h + k > .05) { bt = k ? .11 : .24; Snd.noise({ f: R(2400, 4200), q: 1.4, a: .03, d: k ? .1 : .2, g: .5 * ((!lg ? h : 0) + (!lk ? k : 0)), to: sg.in }); } }
    if (m.st !== 'lahir' && !diam) {
      m.capT -= dt;
      if (m.capT <= 0 && m.d < 12) {
        if (m.st === 'kejar') { m.capT = 1.65; bunyi('langkah cepat mengejar', m.x, m.z, 1.4); }
        else if (m.st === 'tulis' || (m.nulis != null && m.wait > 0)) { m.capT = 3.4; bunyi('pensil menggores dinding', m.x, m.z, 2.2); }
        else if (m.v > 0 && m.d < 10.5) { m.capT = 2.8; bunyi(m.d < 4.5 ? 'gesekan kertas dekat' : 'gesekan pensil di lorong', m.x, m.z, 2.0); }
      }
    }
  }

  /* ---------- berjalan; pintu tertutup dilewati lewat celah bawahnya ---------- */
  function jalan(v) {
    m.v = 0; if (dist(m.x, m.z, m.gx, m.gz) < .42) return true; const n = Geo.next(F, m.x, m.z, 2); if (!n) return true; const d = dist(n[0], n[1], m.x, m.z); if (d < .04) return true; const dx = (n[0] - m.x) / d, dz = (n[1] - m.z) / d;
    for (const p of W.doors) if (p.leaf && !p.open && !p.lock && dist(p.x, p.z, m.x, m.z) < 1.2 && Geo.hit(m.x, m.z, m.x + dx * 1.25, m.z + dz * 1.25, p.seg)) { selip(p); return false; }
    turn(Math.atan2(dx, dz), m.st === 'kejar' ? 9 : 4.2); const s = Math.min(d, v * dt); m.x += dx * s; m.z += dz * s; m.v = v; m.bob += s; m.kk = (m.kk || 0) + s; if (m.kk > (m.st === 'kejar' ? 1.1 : .75)) { m.kk = 0; if (m.d < 16) { const q = src({ ref: 1.7 }, 1.2, .1); Snd.noise({ f: R(3200, 5200), q: .8, a: .012, d: .1, g: m.st === 'kejar' ? .5 : .22, to: q }); if (m.st === 'kejar') Snd.noise({ f: 700, d: .08, g: .5, to: q }); } } return false;
  }
  function selip(p) {
    const L = p.ax === 'x', sd = L ? Math.sign(m.z - p.z) || 1 : Math.sign(m.x - p.x) || 1; m.selip = m.lama = (m.st === 'kejar' ? 1.45 : 2.5) / (m.murka ? 1.25 : 1); m.sd = { p, a: [m.x, m.z], b: L ? [p.x, p.z - sd * .62] : [p.x - sd * .62, p.z] }; const q = Snd.once(p.x, .2, p.z, { ref: 2 }, 5); Snd.main('x_selip', q, { g: 1.1, rate: m.st === 'kejar' ? 1.5 : 1 }) || Snd.fx.drag(q, .3); if (m.d < 12) bunyi('kertas diselipkan di bawah pintu', p.x, p.z, 2.6);
    if (m.indra.mulut && m.st !== 'kejar' && m.d < 8 && Math.random() < .5) { m.selip += 2.2; m.lama += 2.2; m.sd.tunda = 2.2; Snd.fx.knock(Snd.once(p.x, 1.2, p.z, { ref: 2.4 }, 4), 3); p.getar = 1; bunyi('ketukan di pintu', p.x, p.z, 2.4); }
  }
  function tickSelip() { m.selip -= dt; const u = clamp((m.lama - (m.sd.tunda || 0) - m.selip) / (m.lama - (m.sd.tunda || 0)), 0, 1); m.v = 0; m.rata = u < .4 ? 1 - u / .4 : u > .62 ? (u - .62) / .38 : 0; const k = clamp((u - .4) / .22, 0, 1), s = m.sd; m.x = lerp(s.a[0], s.b[0], k); m.z = lerp(s.a[1], s.b[1], k); if (u > .02 && u < .98) s.p.getar = Math.max(s.p.getar || 0, .3); turn(Math.atan2(s.b[0] - s.a[0], s.b[1] - s.a[1]), 6); if (m.selip <= 0) { m.rata = 1; m.sd = null; } }

  /* ---------- indra ---------- */
  function lihat() {
    if (!m.indra.mata || N.hid) return 0; const cr = P.cr > .5, a = Math.abs(wrap(Math.atan2(P.x - m.x, P.z - m.z) - m.ry - m.look)), jauh = (N.senter ? 9.5 : 3.1) * (cr ? .74 : 1) * dgr(); if (m.d > jauh || Geo.blocked(m.x, m.z, P.x, P.z, cr ? .85 : 1.4)) return 0; const sorot = N.senter && m.d < 7.5 && Kantor.terang(m.x, 1.3, m.z, true) > .5; if (a > (m.d < 2.2 ? 1.35 : .95) && !sorot) return 0; return clamp(1.12 - m.d / jauh, .1, 1);
  }
  /* bunyi menjalar lewat lorong, bukan menembus tembok */
  function dengar(x, z, r, k) {
    if (!m || !m.indra.telinga || N.usai || ['lahir', 'mundur', 'periksa'].includes(m.st)) return;
    const sprintAdapt = !!(G && G.hari >= 2 && N.adapt && N.adapt.sprintBias > 0 && k === 'langkah' && r >= 10);
    r *= dgr() * (sprintAdapt ? 1 + .15 * N.adapt.sprintBias : 1);
    if (dist(x, z, m.x, m.z) > r) return; FH = Geo.flow(FH, m.x, m.z); const d = Geo.far(FH, x, z) * (Geo.blocked(m.x, m.z, x, z, 1.2) ? 1.12 : 1); if (d > r) return;
    if (m.st === 'kejar') { m.lx = x; m.lz = z; m.lost = Math.min(m.lost, .4); return; } if (m.st === 'panggil') { gerakSaatDipanggil(); return; } if (k === 'langkah' && (d < 2.1 || m.st === 'curiga' && d < r * .5 && m.t > 1.1)) return kejar('telinga'); if (k === 'hapus' && d < 2.4) return kejar('telinga');
    if (m.st === 'curiga' && m.t < 1.2) return; const e = d * .08; curiga(x + R(-e, e), z + R(-e, e), 'telinga');
    if (sprintAdapt) { m.wait = .42; if (!m.sprintCue) { m.sprintCue = 1; bunyi('langkah berlarimu langsung dikenali', m.x, m.z, 2.4); } }
  }
  function curiga(x, z, s) { if (!Geo.free(x, z)) { const k = Geo.inRoom(x, z); if (!k) return; } const lama = m.st; m.st = 'curiga'; m.t = 0; m.lx = x; m.lz = z; m.wait = .55; m.t2 = 0; m.sebab = s; m.hs = null; goal(x, z); if (lama !== 'curiga' && m.d < 14 && now > m.cu) { m.cu = now + 5; bunyi('pensilnya berhenti sebentar', m.x, m.z, 2); } }
  function kejar(s) { if (m.st === 'kejar' || m.st === 'mundur') return; m.st = 'kejar'; m.t = 0; m.lost = 0; m.sebab = s; m.lx = P.x; m.lz = P.z; m.hs = null; m.re = 0; N.kejar++; Snd.fx.sting(opt.soft ? .25 : .7); if (opt.shake) N.guncang = .5; bunyi(HUB[s] || 'ia menemukanmu', m.x, m.z, 2.6); if (did('lari')) after(1.4, () => say('Lari. Belok, tutup pintu, lalu sembunyi.', 4)); }
  const HUB = { mata: 'ia melihatmu', telinga: 'ia mendengarmu', hidung: 'ia mencium jarimu', mulut: 'kamu menjawabnya' };

  /* jejak grafit: ia menyusuri titik yang makin baru */
  function endus() { if (!m.indra.hidung || m.st === 'lacak' || m.st === 'kejar' || now < (m.puas || 0)) return false; const J = N.jejak; for (let i = J.length - 1; i >= 0; i--) { const p = J[i]; if (now - p.t > 48) break; if (dist(p.x, p.z, m.x, m.z) < 1.35 && !Geo.wallBlocked(m.x, m.z, p.x, p.z)) { m.st = 'lacak'; m.t = 0; m.ij = p.n; m.hs = null; Snd.voice('hhh', 90, src({ ref: 2 }), { whisper: true, breath: 1.2, step: .3, g: .8 }); bunyi('ia mengendus lantai', m.x, m.z, 2.6); if (did('endus')) after(1.4, () => say('Ia mengikuti grafit di jarimu. Cuci tangan di dapur atau kamar mandi.', 4.5)); return true; } } return false; }

  /* ---------- memanggil dengan suara orang lain ---------- */
  function panggil() {
    const L = N.tiruan, id = 'm_' + L[(N.ip = (N.ip ?? -1) + 1) % L.length]; m.st0 = m.st; m.st = 'panggil'; m.t = 0; m.v = 0; m.px = P.x; m.pz = P.z; m.ps = N.senter; m.ph = N.hid; m.jawab = false; const k = id.split('_')[1][0]; Snd.duck(2.5); m.dur = ucap(N.khusus && N.khusus[N.ip % N.khusus.length] || id, { x: m.x, y: 1.5, z: m.z }, { ref: 3.6, send: .5, g: 1.35, rate: k === 's' ? .94 : .97, bisik: k === 's', nada: 130, lapis: true }); bunyi('suara memanggil', m.x, m.z, 2.6);
    N.dipanggil = (N.dipanggil || 0) + 1; if (did('panggil1')) after(.9, () => tahanTeks('Itu bukan suaranya. Jangan bergerak.'));
  }
  const tahanTeks = t => { info(t); N.tahanInfo = now + 4; };
  function gerakSaatDipanggil() { if (m.st !== 'panggil' || m.jawab || m.t < .7) return; m.jawab = true; m.st = 'ronda'; if (m.d < 7.5 && !N.hid) kejar('mulut'); else { curiga(P.x, P.z, 'mulut'); m.sus = .6; bunyi('ia mendengar jawabanmu', m.x, m.z, 2.4); } m.pg = R(38, 58); }

  /* ---------- memilih tujuan ---------- */
  function ronda() {
    const fh = favHide();
    if (fh && now > (m.favCd || 0) && m.men < .5 && m.d > 4.5 && Math.random() < .32) {
      m.favCd = now + 52;
      m.plan = [{ x: fh.ex, z: fh.ez, h: fh, adapt: true }];
      bunyi('gesekan pensil mengarah ke tempat biasa', m.x, m.z, 2.5);
      if (did('adapt_hid')) after(.7, () => say('Ia seperti mengingat tempat persembunyianmu.', 3.8));
      return;
    }
    const pr = Geo.inRoom(P.x, P.z), dekat = m.calm > (N.t > 420 ? 14 : 30) / dif().indra; let L = W.rooms.filter(r => !m.last.includes(r)); if (dekat && pr) { const a = pr.doors.map(d => d.rooms[0] === pr ? d.rooms[1] : d.rooms[0]).filter(Boolean); L = a.length ? a : L; m.calm = 8; } else if (m.men > .55) L = L.filter(r => dist(...pusat(r), P.x, P.z) > 9); else if (Math.random() < .55) { const g = N.gor.filter(q => !q.hapus).map(q => Geo.inRoom(q.x + q.nx * .6, q.z + q.nz * .6)).filter(r => r && L.includes(r)); if (g.length) L = g; }
    const r = pick(L.length ? L : W.rooms); m.last.push(r); if (m.last.length > 4) m.last.shift(); m.plan = [acakTitik(r)]; if (Math.random() < .5) m.plan.push(acakTitik(r)); const g = N.gor.find(q => !q.hapus && !q.cermin && Geo.inRoom(q.x + q.nx * .6, q.z + q.nz * .6) === r); if (g && Math.random() < .6) m.plan.push({ x: g.x + g.nx * .75, z: g.z + g.nz * .75, tulis: Math.atan2(-g.nx, -g.nz) });
  }
  function cari() {
    m.st = 'cari'; m.t = 0; FH = Geo.flow(FH, m.lx, m.lz);
    const l = W.hides.map(h => ({ h, d: Geo.far(FH, h.ex, h.ez) + R(0, 5) })).filter(q => q.d < 8.5).sort((a, b) => a.d - b.d);
    m.plan = l.slice(0, N.t > 300 || opt.dif > 1 ? 2 : 1).map(q => ({ x: q.h.ex, z: q.h.ez, h: q.h }));
    const fh = favHide();
    if (fh && now > (m.favCd || 0) && m.paksa !== fh && Geo.far(FH, fh.ex, fh.ez) < 13 && !m.plan.some(q => q.h === fh)) {
      m.favCd = now + 48;
      m.plan.unshift({ x: fh.ex, z: fh.ez, h: fh, adapt: true });
      if (m.d < 15) bunyi('gesekan pensil mengarah ke tempat biasa', m.x, m.z, 2.5);
    }
    if (m.paksa) { m.plan.unshift({ x: m.paksa.ex, z: m.paksa.ez, h: m.paksa, yakin: true }); }
    const r = Geo.inRoom(m.lx, m.lz); if (r) m.plan.push(acakTitik(r)); m.paksa = null;
  }
  /* pemain masuk tempat sembunyi: ketahuan kalau ia sedang melihat */
  function masuk(h) { if (m.indra.mata && (m.st === 'kejar' && m.t > .4 && m.los && m.lost < .2 && m.d < 7 || lihat0() > 0) || m.raba && m.d < 2.6 && m.los) { m.paksa = h; m.lx = h.ex; m.lz = h.ez; if (did('lihatmasuk')) say('Ia melihatmu masuk.', 2.4); } }
  const lihat0 = () => m.los && m.d < 6 && Math.abs(wrap(Math.atan2(P.x - m.x, P.z - m.z) - m.ry)) < .95 ? 1 : 0;

  function upd() {
    if (!m || N.usai) return; m.t += dt; m.d = dist(m.x, m.z, P.x, P.z); m.los = !Geo.blocked(m.x, m.z, P.x, P.z, 1.45); m.look *= 1 - Math.min(1, dt * 3); bersuara(); if (m.st === 'lahir') { m.v = 0; return; } if (m.selip > 0) { tickSelip(); return; }
    const L = cepat(), q = lihat(), aktif = m.st !== 'mundur'; if (q > 0) { const s0 = m.sus; m.sus = Math.min(1, m.sus + dt * (.17 + .85 * q) * dgr() * (m.d < 1.9 ? 3 : 1)); m.lx = P.x; m.lz = P.z; if (s0 < .22 && m.sus >= .22 && ['ronda', 'cari', 'curiga', 'lacak'].includes(m.st) && now > (m.tl || 0)) { m.tl = now + 7; m.lihatT = .9; bunyi('pensilnya berhenti. Ia menoleh', m.x, m.z, 2.2); if (did('toleh')) say(N.senter ? 'Ia melihat cahayamu. Matikan lampunya, menjauh dari pandangannya.' : 'Ia menoleh. Menjauh dari pandangannya.', 4); } } else m.sus = Math.max(0, m.sus - dt * .22);
    if (aktif && !N.hid && m.d < .82 && m.los) return Malam.tertangkap(m.st === 'kejar' ? m.sebab : m.indra.mata ? 'mata' : m.indra.telinga ? 'telinga' : m.indra.hidung ? 'hidung' : 'mulut');
    if (aktif && m.st !== 'kejar' && m.st !== 'periksa' && m.sus >= 1) kejar('mata'); m.men = clamp(m.men + (m.st === 'kejar' ? dt / 24 : m.d < 7 ? dt / 55 : -dt / 60), 0, 1.2); if (m.d > 9) m.calm += dt; else m.calm = 0;
    if (m.men >= 1 && !m.murka && m.st !== 'mundur' && m.st !== 'periksa' && m.st !== 'panggil') { usir(24); if (m.d < 14) bunyi('goresannya menjauh', m.x, m.z, 2.6); }
    if (m.indra.mulut && !m.murka && ['ronda', 'cari', 'curiga'].includes(m.st)) { m.pg -= dt; if (m.pg < 0) { if (m.d > 3 && m.d < 13 && !(m.los && m.d < 6)) return panggil(); m.pg = 3; } }
    if (m.lihatT > 0 && ['ronda', 'cari', 'curiga', 'lacak'].includes(m.st)) { m.lihatT -= dt; m.v = 0; turn(Math.atan2(m.lx - m.x, m.lz - m.z), 2.6); return; }
    if (['ronda', 'cari', 'curiga'].includes(m.st)) { m.tj -= dt; if (m.tj < 0) { m.tj = .3; if (endus()) return; } }
    if (m.raba && aktif) return meraba(L);

    if (m.st === 'kejar') {
      if (m.t < .95) { m.v = 0; turn(Math.atan2(P.x - m.x, P.z - m.z), 8); return; } const tahu = q > 0 || !N.hid && m.los && m.d < 2.1; if (tahu) { m.lost = 0; m.lx = P.x; m.lz = P.z; } else m.lost += dt; if (m.lost < .55 && !N.hid) { m.lx = P.x; m.lz = P.z; }
      if (!tahu && m.indra.hidung && N.grafit > 0 && !N.hid && m.d < 6) { const J = N.jejak[N.jejak.length - 1]; if (J && now - J.t < 2.5) { m.lx = J.x; m.lz = J.z; m.lost = Math.min(m.lost, 1.4); } }
      if (now > m.re || dist(m.gx, m.gz, m.x, m.z) < .5) { m.re = now + .2; goal(m.lx, m.lz); } if (m.los && m.d < 2.2 && !Geo.wallBlocked(m.x, m.z, P.x, P.z) && !N.hid) { turn(Math.atan2(P.x - m.x, P.z - m.z), 9); const s = Math.min(m.d, V.kejar * L * dt); m.x += (P.x - m.x) / (m.d || 1) * s; m.z += (P.z - m.z) / (m.d || 1) * s; m.v = V.kejar; m.bob += s; return; } const tiba = jalan(V.kejar * L);
      if (m.paksa && N.hid === m.paksa && dist(m.x, m.z, m.paksa.ex, m.paksa.ez) < 1) { m.hs = m.paksa; m.paksa = null; m.yakin = true; m.st = 'periksa'; m.t = 0; m.pr0 = 0; return; } if (m.lost > 1 && tiba || m.lost > 6) { cari(); bunyi('ia kehilangan jejakmu', m.x, m.z, 2.4); } return;
    }
    if (m.st === 'curiga') { if (m.wait > 0) { m.wait -= dt; m.v = 0; turn(Math.atan2(m.lx - m.x, m.lz - m.z), 3.5); return; } if (jalan(V.curiga * L)) { m.t2 += dt; m.look = Math.sin(m.t2 * 2.3) * 1.1; if (m.t2 > 2) cari(); } return; }
    if (m.st === 'lacak') { const J = N.jejak, i = J.findIndex(p => p.n >= m.ij); if (i < 0) { cari(); return; } let p = J[i]; if (dist(p.x, p.z, m.x, m.z) < .5) { const n = J[i + 1]; if (!n) { m.lx = p.x; m.lz = p.z; if (N.hid && dist(N.hid.ex, N.hid.ez, p.x, p.z) < 1.8) { m.hs = N.hid; m.yakin = false; m.st = 'periksa'; m.t = 0; m.pr0 = 0; } else if (m.d < 3.4 && m.los) kejar('hidung'); else if (now - p.t > 3) cari(); return; } m.ij = n.n; p = n; } goal(p.x, p.z); if (jalan(V.lacak * L)) m.ij++; if (m.d < 2.3 && m.los && !N.hid && N.grafit > 0) kejar('hidung'); return; }
    if (m.st === 'panggil') { m.v = 0; turn(Math.atan2(P.x - m.x, P.z - m.z), 1.2); if (m.t > .7 && (dist(P.x, P.z, m.px, m.pz) > .4 || N.senter !== m.ps || N.hid !== m.ph)) return gerakSaatDipanggil(); if (m.t > Math.max(3.2, m.dur + 1.1)) { m.pg = R(34, 52); m.st = 'ronda'; m.plan = []; m.men = Math.max(m.men, .6); m.calm = 0; bunyi('ia tidak mendapat jawaban', m.x, m.z, 2.4); if (did('diam')) say('Ia pergi mencari di tempat lain.', 3); } return; }
    if (m.st === 'periksa') return periksa();
    if (m.st === 'tulis') { m.v = 0; const g = m.tulisDi; turn(g.a, 5); if (m.t > g.lama) { m.st = 'ronda'; m.tulisDi = null; return; } if (g.jebak && m.los && (m.d < 2.9 || N.senter && m.d < 5 && Kantor.terang(m.x, 1.4, m.z, true) > .55 && (m.st2 = (m.st2 || 0) + dt) > 1.3)) { m.st = 'berbalik'; m.t = 0; ucap('m_s4', { x: m.x, y: 1.6, z: m.z }, { ref: 3, g: 1.4, bisik: true, lapis: true }); bunyi('bisikan tajam di dekatmu', m.x, m.z, 2.4); Snd.duck(3); } return; }
    if (m.st === 'berbalik') { m.v = 0; if (m.t > 2) { turn(Math.atan2(P.x - m.x, P.z - m.z), 2.4); } if (m.t > 3.2) { m.tulisDi = null; m.st = 'ronda'; kejar(m.indra.mata ? 'mata' : 'telinga'); } return; }
    /* ronda, cari, mundur */
    if (m.st === 'cari' && m.t > 32) { m.st = 'ronda'; m.plan = []; } if (m.st === 'mundur' && m.t > m.lamaM) { m.st = 'ronda'; m.plan = []; m.men = .2; } if (m.wait > 0) { m.wait -= dt; m.v = 0; if (m.nulis !== undefined && m.nulis !== null) turn(m.nulis, 5); else m.look = Math.sin(now * 1.3) * .95; return; } m.nulis = null;
    const p = m.plan[0]; if (!p) { if (m.st === 'mundur') { m.wait = 2; return; } m.st = 'ronda'; ronda(); return; } goal(p.x, p.z);
    if (jalan((m.st === 'mundur' ? V.mundur : m.st === 'cari' ? V.cari : V.ronda) * L * (m.murka ? 1.25 : 1))) { m.plan.shift(); if (p.h) { m.hs = p.h; m.yakin = !!p.yakin; m.st = 'periksa'; m.t = 0; m.pr0 = 0; return; } if (p.tulis !== undefined) { m.nulis = p.tulis; m.wait = R(4, 8); } else m.wait = m.murka ? .4 : R(1.1, 3); }
  }
  /* di depan tempat sembunyi: hasilnya ditentukan aturan indra, bukan dadu */
  function periksa() {
    const h = m.hs; m.v = 0; if (!h) { m.st = 'ronda'; return; } const isi = N.hid === h; turn(Math.atan2(h.x - m.x, h.z - m.z), 5);
    if (!m.pr0) { m.pr0 = 1; m.bocor = 0; m.en = 0; m.bis = 0; if (isi) { bunyi('ia berhenti di depanmu', m.x, m.z, 2.6); N.intip = now; if (did('napas') && m.indra.telinga) say('Tahan Spasi. Ia mendengar napasmu.', 3); } }
    if (isi) { if (m.yakin && m.t > 1.1) return Malam.tertangkap(m.indra.mata || m.raba ? 'mata' : m.sebab || 'mata'); if (m.indra.telinga && !N.tahan) { m.bocor += dt; if (m.bocor > 1.8) return Malam.tertangkap('telinga'); } if (m.indra.hidung && N.grafit > dif().bau) { if (m.t > .8 && !m.en) { m.en = 1; bunyi('ia mengendus jarimu', m.x, m.z, 2.2); Snd.voice('hhh', 90, src({ ref: 2 }), { whisper: true, breath: 1.2, step: .3, g: .8 }); } if (m.t > 2.8) return Malam.tertangkap('hidung'); } if (m.indra.mulut && !m.bis && m.t > 1.2) { m.bis = now; ucap(pick(['m_s1', 'm_s2', 'm_s3']), { x: m.x, y: 1.2, z: m.z }, { ref: 1.4, g: 1, bisik: true, lapis: true }); bunyi('bisikan di depanmu', m.x, m.z, 2.2); } }
    if (m.t > (isi ? 4.4 : 2)) { if (h === favHide()) m.favCd = now + 50; m.st = 'cari'; m.hs = null; m.bis = 0; m.pr0 = 0; m.wait = .3; m.lx = m.x; m.lz = m.z; if (isi) { /* sekali diperiksa dan lolos, ia sungguh pergi: jejak lama dianggap habis dan tempat itu dibiarkan sebentar */ const L = W.rooms.filter(r => dist(...pusat(r), m.x, m.z) > 6); m.plan = [acakTitik(pick(L.length ? L : W.rooms))]; m.wait = 0; m.st = 'ronda'; m.puas = now + 16; N.jejak.length = 0; m.men = Math.max(m.men, .75); bunyi('ia pergi', m.x, m.z, 2.4); } }
  }
  /* kertas tanpa wajah: tidak punya indra apa pun, ia hanya berjalan dan meraba */
  function meraba(L) { if (m.st === 'periksa') return periksa(); if (m.st === 'kejar') m.st = 'ronda'; m.rb = (m.rb || 0) - dt; if (m.rb < 0 || dist(m.x, m.z, m.gx, m.gz) < .5) { m.rb = R(6, 10); const a = R(0, 6.28), r = R(0, 3.4), x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r; if (Geo.free(x, z)) goal(x, z); else goal(P.x, P.z); if (N.hid && m.d < 3 && Math.random() < .35) { m.hs = N.hid; m.yakin = false; m.st = 'periksa'; m.t = 0; m.pr0 = 0; return; } } jalan((m.los && m.d < 3.4 && !N.hid ? 2.15 : V.raba) * L); }
  function usir(t) { const r = W.rooms.map(q => ({ q, d: dist(...pusat(q), P.x, P.z) })).sort((a, b) => b.d - a.d)[Math.random() * 3 | 0].q; m.st = 'mundur'; m.t = 0; m.lamaM = t; m.plan = [acakTitik(r)]; m.wait = 0; m.sus = 0; m.hs = null; m.men = .2; m.selip = 0; m.rata = 1; m.nulis = null; m.tulisDi = null; }
  function rasa(x, z) { if (!m || ['kejar', 'lahir', 'mundur', 'tulis', 'berbalik'].includes(m.st)) return; after(R(1.6, 2.8), () => { if (m && !N.usai && !['kejar', 'mundur', 'panggil', 'periksa'].includes(m.st)) { curiga(x, z, 'telinga'); m.wait = .3; } }); }
  function marah() { m.murka = true; m.men = 0; if (m.st !== 'kejar') { m.st = 'ronda'; m.plan = []; } }
  /* saat murka ia mendapat kabar kasar tentang ruanganmu */
  function kabar() { if (m.murka && m.st === 'ronda') { m.kb = (m.kb || 0) - dt; if (m.kb < 0) { m.kb = R(6, 10); const r = Geo.inRoom(P.x, P.z); if (r) { m.plan = [acakTitik(r)]; m.wait = 0; } } } }

  /* ---------- menggambar ---------- */
  function gambar(senter) {
    if (!m || m.st === 'lahir' && !m.tampak) return 0; if (!Kantor.inV(m.x, m.z)) return 0; const v = m.v > 0, j = m.st === 'kejar' && m.t > .55 ? 'kejar' : v ? 'jalan' : m.st === 'tulis' || m.st === 'berbalik' && m.t < 2 || m.nulis != null && m.wait > 0 ? 'tulis' : 'diam', f = j === 'kejar' ? m.bob * 3.1 : j === 'jalan' ? m.bob * 4.2 : now * (j === 'tulis' ? 5 : 2.6), t = Kantor.terang(m.x, 1.35, m.z, senter); m.lit = t; const d = m.d, al = clamp((t > .3 ? 1.5 : 1.12) - d / (t > .3 ? 22 : 12), .06, 1) * (m.al ?? 1), rt = m.rata ?? 1, dx = d < 3.5 && m.st === 'kejar' && !opt.soft && opt.shake ? R(-.006, .006) : 0;
    return Rupa.tampil(m.x, m.z, m.ry + m.look * .3, j, f, t, { t: 2.2 * Math.max(.05, rt), al, dx }) || 0;
  }
  return { buat, upd, dengar, gambar, masuk, usir, marah, rasa, kabar, kejar, curiga, hening, acakTitik, get m() { return m; }, buang() { hening(); m = null; } };
})();
