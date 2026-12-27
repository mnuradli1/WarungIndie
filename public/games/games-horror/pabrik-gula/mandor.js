'use strict';
/* Mandor: satu pemburu yang hanya tahu apa yang ia lihat, dengar, dan temukan.
   Ia tidak pernah berpindah tempat secara ajaib, dan catatannya tentang pemain hanya bertambah dari bukti. */
const TY = { loker: 'loker', meja: 'kolong meja', karung: 'tumpukan karung', tong: 'tong tetes', lori: 'lori tebu' };
const Mandor = (() => {
  const V = { patroli: 1.35, selidik: 1.95, kejar: 3.85, serah: 1.25 };
  let F = null, FH = null; // F: peta ke tujuannya, FH: jarak dari dirinya untuk pendengaran
  const AWAL = [[-15.4, -8], [10, -9], [10, -1], [-6, -4.6]], fresh = (p = pick(AWAL)) => ({ x: p[0], z: p[1], ry: 0, st: 'patroli', t: 0, gx: p[0], gz: p[1], plan: [], sus: 0, men: 0, lost: 0, lx: 0, lz: 0, hx: 0, hz: 0, wait: 9, bob: 0, foot: 0, tap: 0, v: 0, look: 0, forced: null, h: null, loud: 0, calm: 40, vox: 0, stuns: 0, dist: 99, dt: 0, last: [], seen: false, mundur: 0, pintu: 0, from: null, ing: {}, pt: 0, pc: 0, hum: null, ht: R(14, 30), sapu: 0, reda: 0, dariKejar: false, gelap: 0, tipuBaut: 0, balikGelapT: 0, ambush: false, kembali: null });
  const cerdas = () => G && G.mut && G.mut.cerdas ? 1 : 0;
  const mem = () => G.mem, bobot = h => (mem()[h.ty] || 0) + (mem()['@' + h.id] || 0) * 1.3;
  const belajar = (h, n, why) => { const k = n * dif().ajar * (cerdas() ? 1.45 : 1); mem()[h.ty] = Math.min(6, (mem()[h.ty] || 0) + k); mem()['@' + h.id] = Math.min(4, (mem()['@' + h.id] || 0) + k); if (why && !G.log.includes(why)) { G.log.push(why); if (G.log.length > 9) G.log.shift(); } };
  const src = (m, o = {}, l = 4, y = 1.6) => Snd.once(m.x, y, m.z, { ref: 2.2, ...o }, l);
  const vis = m => dist(m.x, m.z, P.x, P.z) < 16 && !Geo.blocked(m.x, m.z, P.x, P.z, 1.5);
  function bicara(m, t, p = 82, force) { if (!force && now < m.vox) return; m.vox = now + 7; const s = src(m, { ref: 3, send: .6 }, 6, 1.9); const rk = /Siapa yang absen pulang/i.test(t) ? 'm_ayah' : /Pintu ini tadi tertutup/i.test(t) ? 'm_pintu_buka' : /Pintu ini tadi terbuka/i.test(t) ? 'm_pintu_tutup' : /Baut lagi/i.test(t) ? 'm_baut' : /Belum jam pulang|Kembali kerja|Kamu terlambat/i.test(t) ? 'm_belum_pulang' : /Keluar|Kursimu|hitung sampai tiga/i.test(t) ? 'm_keluar' : /Lanjutkan pekerjaanmu/i.test(t) ? 'm_lanjut' : /absen|Nomor absen/i.test(t) ? 'm_absen' : /Siapa di situ|luar jam kerja/i.test(t) ? 'm_siapa' : 'm_kerja'; if (!Snd.rekam(rk, s, 1.05)) Snd.voice(t, p, s, { step: .17, g: 1.1, breath: .7, size: .82, fall: .8 }); cue('“' + t + '”', m.x, m.z, 3, 2); }
  function goal(m, x, z) { if (F && dist(x, z, m.gx, m.gz) < .3) return; m.gx = x; m.gz = z; F = Geo.flow(F, x, z); }
  const inJet = (x, z) => G.jet.some(j => j.on && x > j.x0 - .1 && x < j.x1 + .1 && z > j.z0 && z < j.z1);

  /* mematikan lentera sementara untuk menyergap balik secara adil (selalu terdengar klik penutup & derit sepatu) */
  function snuff(m, dur) {
    if (!m || G.dead || m.st === 'serah') return;
    m.gelap = Math.max(m.gelap || 0, dur || R(7.5, 11));
    m.ambush = true;
    m.balikGelapT = now + (cerdas() ? 18 : 26);
    hentiHum(m, false);
    const s = src(m, { ref: 3.4, send: .65 }, 2.6, 1.35);
    Snd.fx.tutupLentera(s, .85);
    if (dist(m.x, m.z, P.x, P.z) < 20) cue('lentera ditutup', m.x, m.z, 2.8, 2);
    if (!G.log.includes('gelap')) { G.log.push('gelap'); if (G.log.length > 9) G.log.shift(); }
  }
  function bukaLentera(m, diam) {
    if (!m || !(m.gelap > 0)) return;
    m.gelap = 0; m.ambush = false;
    if (!diam && dist(m.x, m.z, P.x, P.z) < 18) {
      Snd.fx.bukaLentera(src(m, { ref: 3, send: .6 }, 2.2, 1.35), .68);
      if (dist(m.x, m.z, P.x, P.z) < 14) cue('lentera dinyalakan lagi', m.x, m.z, 2.2, 1);
    }
  }

  /* melangkah di peta jalan; benar bila sampai */
  function walk(m, v) {
    m.v = 0; if (dist(m.x, m.z, m.gx, m.gz) < .4) return true; if (m.pintu > 0) { m.pintu -= dt; return false; }
    const n = Geo.next(F, m.x, m.z, 2); if (!n) return true; const d = dist(n[0], n[1], m.x, m.z); if (d < .05) return true;
    const dx = (n[0] - m.x) / d, dz = (n[1] - m.z) / d; for (const p of W.doors) if (p.leaf && !p.open && !p.lock && dist(p.x, p.z, m.x, m.z) < 1.15 && Geo.hit(m.x, m.z, m.x + dx * 1.3, m.z + dz * 1.3, p.seg)) { m.ing[W.doors.indexOf(p)] = true; pintu(p, true, m); m.pintu = m.st === 'kejar' ? .3 : .75; return false; }
    if (G.jet.length && inJet(m.x + dx * .6, m.z + dz * .6)) { if (m.st !== 'kejar') return false; if (!inJet(m.x, m.z)) { stun(m, 2.6); return false; } }
    turn(m, Math.atan2(dx, dz), m.st === 'kejar' ? 9 : 4.5); const s = Math.min(d, v * dt); m.x += dx * s; m.z += dz * s; m.v = v; m.bob += s; m.foot += s;
    if (m.foot > (m.st === 'kejar' ? 1.25 : m.gelap > 0 ? .95 : .82)) { m.foot = 0; langkah(m); } return false;
  }
  function langkah(m) {
    const d = dist(m.x, m.z, P.x, P.z); if (d > 24) return;
    const run = m.st === 'kejar', gelap = m.gelap > 0 && !run;
    const s = src(m, { ref: run ? 3.2 : gelap ? 2.1 : 2.4, send: gelap ? .42 : .5 }, 1.6, .1), w = Geo.wallBlocked(m.x, m.z, P.x, P.z) ? .7 : 1;
    if (gelap) {
      Snd.fx.sepatuPelan(s, .72 * w);
      if (d < 11.5 && !G.dead && now > (m.cu || 0) && !vis(m)) {
        m.cu = now + (d < 5.5 ? 2.0 : 3.6);
        cue(d < 5.5 ? 'derit sepatu pelan, sangat dekat' : 'derit sepatu pelan di gelap', m.x, m.z, 2.2, 2);
      }
      return;
    }
    m.tap ^= 1; Snd.noise({ f: 170, q: 1, d: .16, g: (run ? 1.5 : 1.05) * w, to: s }); Snd.tone({ f: 62, f2: 34, d: .17, g: .9 * w, to: s }); Snd.noise({ f: 900, f2: 2100, q: 2.5, a: .09, d: .2, g: .42 * w, t: .13, to: s }); if (m.tap) Snd.fx.tongkat(s, (run ? .5 : .36) * w); else if (Math.random() < .35) for (let i = 0; i < 3; i++) Snd.tone({ f: R(2600, 4200), d: .06, g: .09, t: .1 + i * .05, to: s }); if (d < 16 && !G.dead && now > (m.cu || 0) && !vis(m)) { m.cu = now + (d < 6 ? 2.2 : 4.8); cue(run ? 'langkah berat berlari' : d < 6 ? 'langkah lengket & denting lentera, dekat' : 'langkah berat yang lengket', m.x, m.z, 2.2, run || d < 6 ? 2 : 1); }
  }
  const turn = (m, a, k) => { m.ry += clamp(wrap(a - m.ry), -k * dt, k * dt); };

  /* ---------- senandung: hanya saat berkeliling, dan terputus begitu ia mendengar sesuatu ---------- */
  function hentiHum(m, kaget) { if (!m.hum) return; Snd.putus(m.hum.s.in); m.hum.s.kill(); m.hum = null; m.ht = R(30, 55); if (kaget && m.dist < 20) { cue('senandungnya terputus', m.x, m.z, 3, 2); Snd.duck(1.6); } }
  function senandung(m) {
    const santai = (m.st === 'patroli' || m.st === 'mundur') && m.sus < .3 && !(m.gelap > 0); if (m.hum) { m.hum.t += dt; const q = Snd.jalurDi(m.x, m.z); m.hum.s.move(q[0], 1.8, q[1]); m.hum.s.muffle(q[2]); if (!santai) hentiHum(m, true); else if (m.hum.t > 5.4) { m.hum.s.kill(); m.hum = null; m.ht = R(26, 50); } return; }
    if (!santai || G.mill > 0 || G.ganti) return; m.ht -= dt; if (m.ht < 0) { m.ht = R(26, 50); if (m.dist > 24) return; const s = Snd.at(m.x, 1.8, m.z, { ref: 2.6, send: .8, g: .55 }); Snd.fx.hum(s.in, 131, .54); m.hum = { s, t: 0 }; cue('ia bersenandung lagu giling', m.x, m.z, 3, 1); }
  }
  /* ---------- pintu: ia ingat keadaan terakhir yang ia lihat sendiri ---------- */
  function lihatPintu(m) {
    m.pc -= dt; if (m.pc > 0) return; m.pc = .3; if (m.st !== 'patroli' && m.st !== 'mundur' && m.st !== 'sisir') return;
    W.doors.forEach((d, i) => { if (!d.leaf || d.gerbang) return; const q = dist(d.x, d.z, m.x, m.z); if (q > 8.5 || q < .3 || Math.abs(wrap(Math.atan2(d.x - m.x, d.z - m.z) - m.ry - m.look)) > 1) return; const nx = d.ax === 'x' ? 0 : Math.sign(m.x - d.x) * .3, nz = d.ax === 'x' ? Math.sign(m.z - d.z) * .3 : 0; if (Geo.blocked(m.x, m.z, d.x + nx, d.z + nz, 1.5)) return;
      const dulu = !!m.ing[i]; if (dulu === d.open) return; m.ing[i] = d.open; if (now < m.pt || m.st === 'sisir') return; m.pt = now + 26; let x = d.x - nx * 6, z = d.z - nz * 6; if (!Geo.free(x, z)) { x = d.x - nx * 3; z = d.z - nz * 3; }
      m.st = 'selidik'; m.t = 0; m.loud = 5; m.h = null; m.plan = []; m.lx = x; m.lz = z; m.wait = 1.1; m.sus = Math.max(m.sus, .2); goal(m, x, z); if (!G.log.includes('pintu')) G.log.push('pintu'); bicara(m, d.open ? 'Pintu ini tadi tertutup' : 'Pintu ini tadi terbuka', 80, true); });
  }

  /* ---------- indra ---------- */
  function lihat(m) {
    if (G.hid || G.dead || m.st === 'pusing') return 0; const d = dist(m.x, m.z, P.x, P.z), cr = P.cr > .5, a = Math.abs(wrap(Math.atan2(P.x - m.x, P.z - m.z) - m.ry - m.look));
    if (a > (d < 3.2 ? 1.35 : .92)) return 0; const jauh = (4.6 + 9.5 * G.terang + (G.sen ? 5 : 0)) * (cr ? .72 : 1) * (m.gelap > 0 ? .88 : 1); if (d > jauh || Geo.blocked(m.x, m.z, P.x, P.z, cr ? .82 : 1.4)) return 0; return clamp(1.15 - d / jauh, .08, 1);
  }
  /* jarak bunyi mengikuti lorong, bukan menembus tembok */
  function dengar(x, z, r, k) {
    const m = G.m; if (!m || G.dead || m.st === 'pusing' || m.st === 'serah') return; r *= dif().dengar * (G.vari === '2' ? 1.25 : 1) * (cerdas() ? 1.15 : 1) * (G.mill > 0 && k !== 'giling' ? .45 : 1); if (dist(x, z, m.x, m.z) > r) return; FH = Geo.flow(FH, m.x, m.z); const d = Geo.far(FH, x, z); if (d > r) return;
    if (m.st === 'kejar') { if (k === 'langkah') { m.lx = x; m.lz = z; m.lost = Math.min(m.lost, 1); } return; } if (m.st === 'selidik' && r < m.loud * .6 && m.t < 6) return; if (m.st === 'buka') return;
    let balikLempar = false;
    if (k === 'lempar') {
      G.umpan++; m.tipuBaut = (m.tipuBaut || 0) + 1;
      const batasTipu = cerdas() ? 1 : 2;
      if (m.tipuBaut >= batasTipu && G.lem) {
        if (!G.log.includes('lempar')) { G.log.push('lempar'); if (G.log.length > 9) G.log.shift(); }
        if (now > (m.balikGelapT || 0) && Math.random() < (cerdas() ? .85 : Math.min(.85, .5 + .18 * (m.tipuBaut - 2)))) {
          /* pura-pura mengecek baut, lalu memadamkan lentera dan diam-diam berbalik ke arah pelempar */
          m.kembali = { x: G.lem.x, z: G.lem.z };
        } else if (G.umpan > 3 && Math.random() < Math.min(.8, .2 * (G.umpan - 2))) {
          x = G.lem.x; z = G.lem.z; balikLempar = true;
        }
      }
    }
    const e = d * .09; m.loud = r; m.st = 'selidik'; m.t = 0; m.t2 = 0; m.lx = x + R(-e, e); m.lz = z + R(-e, e); if (!Geo.free(m.lx, m.lz)) { m.lx = x; m.lz = z; } m.sus = Math.max(m.sus, .3); m.h = null; goal(m, m.lx, m.lz); m.wait = .55; bicara(m, balikLempar ? 'Baut lagi? Aku tahu arahnya' : pick(['Siapa di situ', 'Ada yang di luar jam kerja', 'Nomor absenmu berapa']), 82, balikLempar);
  }

  /* ---------- tujuan patroli: arah umum dari pengawas, tidak pernah posisi pasti ---------- */
  function ronda(m) {
    const pr = Geo.inRoom(P.x, P.z), near = m.reda <= 0 && m.calm > (G.kunci ? 22 : 42) / (dif().sus * (cerdas() ? 1.15 : 1)); let L = W.rooms.filter(r => !m.last.includes(r));
    if (near && pr) { const a = pr.doors.map(d => d.rooms[0] === pr ? d.rooms[1] : d.rooms[0]).filter(Boolean).concat(pr); L = a.filter(r => L.includes(r)); if (!L.length) L = a; m.calm = 12; }
    else if ((m.men > .6 || m.reda > 0) && pr) L = L.filter(r => dist((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, P.x, P.z) > 13.5);
    const r = pick(L.length ? L : W.rooms); m.last.push(r); if (m.last.length > 4) m.last.shift(); m.plan = []; for (let i = 0; i < 2; i++) { const p = titik(r); if (p) m.plan.push(p); }
    for (const h of W.hides) if (h.room === r) { const b = bobot(h); if (Math.random() < Math.min(.85, .07 + .14 * b + Math.min(.16, (now - (G.cek[h.id] || G.t0)) / 1500))) m.plan.push({ h }); } /* makin lama tidak diperiksa, makin mungkin */ m.plan = m.plan.slice(0, 4);
  }
  function titik(r) { for (let i = 0; i < 24; i++) { const x = R(r.x0 + .6, r.x1 - .6), z = R(r.z0 + .6, r.z1 - .6); if (Geo.free(x, z)) return { x, z }; } return null; }
  function sisir(m, dariKejar = false) { // memeriksa sekitar tempat terakhir pemain terlihat atau terdengar
    m.st = 'sisir'; m.t = 0; m.dariKejar = !!dariKejar; m.plan = []; FH = Geo.flow(FH, m.lx, m.lz); const l = W.hides.map(h => ({ h, d: Geo.far(FH, h.ex, h.ez) })).filter(q => q.d < 9.5).map(q => ({ h: q.h, s: bobot(q.h) * 1.5 - q.d * .22 + R(0, 1.6) })).sort((a, b) => b.s - a.s), n = Math.min(l.length, 1 + (l[0] && bobot(l[0].h) > 1.4 ? 1 : 0) + (Math.random() < .5 * dif().ajar * (cerdas() ? 1.3 : 1) ? 1 : 0));
    if (m.forced) m.plan.push({ h: m.forced, sure: true }); for (let i = 0; i < n; i++) if (l[i].h !== m.forced) m.plan.push({ h: l[i].h }); const r = Geo.inRoom(m.lx, m.lz); if (r) { const p = titik(r); if (p) m.plan.push(p); } m.forced = null;
  }
  function stun(m, t) { bukaLentera(m, true); m.st = 'pusing'; m.t = 0; m.dur = Math.max(2.4, t - m.stuns * .7); m.stuns++; m.sus = 0; m.kembali = null; const s = src(m, { ref: 3 }, 4); if (!Snd.rekam('m_raung', s, 1.1)) Snd.voice('uaaao', 95, s, { step: .4, g: 1.2, breath: 1, size: .8 }); cue('ia meraung kepanasan', m.x, m.z, 2.6, 2); }
  function mulaiKejar(m) { if (m.st === 'kejar') return; bukaLentera(m, true); m.st = 'kejar'; m.t = 0; m.lost = 0; m.h = null; m.pintu = 0; m.reda = 0; m.kembali = null; G.kejar++; Snd.duck(.55); Snd.fx.sting(opt.soft ? .3 : .8); Snd.fx.peluit(src(m, { ref: 4, send: .75 }, 3, 1.8), opt.soft ? .32 : .78); cue('peluit mandor: ia melihatmu!', m.x, m.z, 2.6, 2); after(.45, () => { if (G && !G.dead && m.st === 'kejar') bicara(m, pick(['Belum jam pulang', 'Kembali kerja', 'Kamu terlambat']), 92, true); }); G.tear = opt.soft ? .2 : .7; if (did('lari')) after(1, () => say('Lari. Putuskan pandangannya, tutup pintu, baru sembunyi.', 4)); }

  function upd(m) {
    m.t += dt; m.reda = Math.max(0, (m.reda || 0) - dt);
    if (m.gelap > 0) { m.gelap -= dt; if (m.gelap <= 0) bukaLentera(m, false); }
    const d = dist(m.x, m.z, P.x, P.z), q = lihat(m); senandung(m); lihatPintu(m); m.look *= 1 - Math.min(1, dt * 3); m.dist = d;
    if (q > 0) { m.sus = Math.min(1, m.sus + dt * (.28 + 1.75 * q) * dif().sus * (cerdas() ? 1.2 : 1) * (d < 1.8 ? 4 : 1)); const l = dist(m.lx, m.lz, P.x, P.z) || 1; m.hx = (P.x - m.lx) / l; m.hz = (P.z - m.lz) / l; m.lx = P.x; m.lz = P.z; m.seen = true; } else { m.seen = false; m.sus = Math.max(m.st === 'selidik' || m.st === 'sisir' ? .2 : 0, m.sus - dt * .16); }
    // napas pemain di tempat sembunyi terdengar dari dekat
    if (G.hid && !G.tahan && d < 1.45 && m.st !== 'kejar' && m.st !== 'buka' && m.st !== 'pusing' && m.st !== 'serah' && !(G.mill > 0)) { G.bocor += dt; if (G.bocor > 1.25) { G.bocor = 0; m.h = G.hid; m.sure = true; m.st2 = m.st; m.st = 'buka'; m.t = 0; m.wait = 0; m.ry = Math.atan2(G.hid.x - m.x, G.hid.z - m.z); cue('ia mendengar napasmu', null, null, 2.2, 2); } } else G.bocor = Math.max(0, G.bocor - dt);
    // rasa terancam: setelah cukup lama menekan, ia benar-benar pergi
    m.men = clamp(m.men + (m.st === 'kejar' ? dt / 26 : d < 9 ? dt / 60 : -dt / 70) * (m.men > 0 || d < 9 ? 1 : 0) / dif().sus, 0, 1.2); if (d > 11) m.calm += dt; else m.calm = 0;
    if (m.st === 'serah') { bukaLentera(m, true); goal(m, P.x, P.z); if (d > 1.35) walk(m, V.serah); else { m.v = 0; turn(m, Math.atan2(P.x - m.x, P.z - m.z), 3); } return; }
    if (m.st !== 'kejar' && m.st !== 'pusing' && m.sus >= 1) mulaiKejar(m);
    const v = dif().laju * (G.kunci ? 1.07 : 1) * (cerdas() ? 1.04 : 1);
    if (m.st === 'pusing') { m.v = 0; m.ry += Math.sin(m.t * 7) * dt * 2; if (m.t > m.dur) { m.st = 'selidik'; m.t = 0; m.t2 = 0; m.loud = 9; m.wait = .4; goal(m, m.lx, m.lz); } }
    else if (m.st === 'kejar') {
      if (m.seen) m.lost = 0; else m.lost += dt; if (m.lost < .7 && !G.hid) { m.lx = P.x; m.lz = P.z; } const gx = m.lx + (m.lost > 1 ? m.hx * 1.6 : 0), gz = m.lz + (m.lost > 1 ? m.hz * 1.6 : 0); if (now > (m.re || 0) || dist(m.gx, m.gz, m.x, m.z) < .5) { m.re = now + .22; const f = Geo.free(gx, gz); goal(m, f ? gx : m.lx, f ? gz : m.lz); }
      const ar = m.seen && d < 2.4 && !Geo.wallBlocked(m.x, m.z, P.x, P.z); if (ar) { turn(m, Math.atan2(P.x - m.x, P.z - m.z), 9); const s = Math.min(d, V.kejar * v * dt); m.x += (P.x - m.x) / (d || 1) * s; m.z += (P.z - m.z) / (d || 1) * s; m.v = V.kejar; m.bob += s; m.foot += s; if (m.foot > 1.25) { m.foot = 0; langkah(m); } } const sampai = ar ? false : walk(m, V.kejar * v);
      if (d < .98 && !G.hid && !Geo.blocked(m.x, m.z, P.x, P.z, 1.9)) return die('ketahuan');
      if (m.forced && G.hid === m.forced && dist(m.x, m.z, m.forced.ex, m.forced.ez) < 1.4) { m.st = 'buka'; m.t = 0; m.h = m.forced; m.sure = true; m.forced = null; return; }
      if (!m.seen && (sampai && m.lost > 1 || m.lost > 7)) { if (G.hid && dist(G.hid.ex, G.hid.ez, m.lx, m.lz) < 7) belajar(G.hid, .5, 'hilang:' + G.hid.ty); sisir(m, true); bicara(m, pick(['Keluar', 'Kursimu masih hangat', 'Aku hitung sampai tiga']), 80); }
    }
    else if (m.st === 'selidik') {
      if (m.wait > 0) { m.wait -= dt; m.v = 0; turn(m, Math.atan2(m.lx - m.x, m.lz - m.z), 3.5); }
      else {
        if (m.seen) goal(m, m.lx, m.lz);
        if (m.t > 20 || walk(m, V.selidik * v)) {
          if (m.kembali) {
            /* selesai berpura-pura memeriksa baut -> matikan lentera dan menyergap balik ke arah pelempar */
            const kb = m.kembali; m.kembali = null; m.t2 = 0;
            snuff(m, R(8, 11.5));
            m.lx = kb.x; m.lz = kb.z;
            sisir(m, false);
            if (Geo.free(kb.x, kb.z)) m.plan.unshift({ x: kb.x, z: kb.z, cepat: true, balik: true });
            m.wait = .65;
            return;
          }
          if (!m.t2) { Snd.fx.tongkat(src(m, { ref: 2.2 }, 2, .2), .6); if (d < 12) cue('ia berhenti menyimak, lentera berdenting', m.x, m.z, 2.2, 1); }
          m.t2 = (m.t2 || 0) + dt; m.look = Math.sin(m.t2 * 2.1) * 1.15;
          if (m.t2 > 2.3) { m.t2 = 0; sisir(m, false); }
        }
      }
    }
    else if (m.st === 'buka') bukaan(m);
    else { // patroli, sisir, mundur
      if (m.st === 'sisir' && m.t > 36) { if (m.dariKejar) { m.reda = Math.max(m.reda, R(18, 28) / dif().sus); m.calm = 0; m.dariKejar = false; } m.st = 'patroli'; m.plan = []; m.h = null; }
      if (m.men >= 1 && m.st !== 'mundur') { bukaLentera(m, true); m.st = 'mundur'; m.t = 0; m.h = null; m.men = .25; m.calm = 0; m.reda = Math.max(m.reda, 20); const L = W.rooms.map(r => ({ r, d: dist((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, P.x, P.z) })).sort((a, b) => b.d - a.d), p = titik(L[Math.random() * 3 | 0].r); m.plan = [p]; m.wait = 0; bicara(m, 'Lanjutkan pekerjaanmu', 78, true); }
      if (m.wait > 0) { m.wait -= dt; m.v = 0; m.look = Math.sin(now * (m.sapu ? 2.6 : 1.3)) * (m.sapu ? .5 : 1); if (m.h && m.wait <= 0) { m.st2 = m.st; m.st = 'buka'; m.t = 0; } return; }
      const p = m.plan[0]; if (!p) { if (m.st === 'mundur') { if (m.t < 34) { m.wait = 5; return; } } if (m.st === 'sisir' && m.dariKejar) { m.reda = Math.max(m.reda, R(18, 28) / dif().sus); m.calm = 0; m.dariKejar = false; } m.st = 'patroli'; ronda(m); return; }
      const h = p.h; goal(m, h ? h.ex : p.x, h ? h.ez : p.z);
      const spWalk = m.gelap > 0 ? V.patroli * .96 : (m.st === 'sisir' ? V.selidik * .92 : m.st === 'mundur' ? 1.8 : G.kunci ? 1.6 : V.patroli);
      if (walk(m, spWalk * v)) {
        m.plan.shift();
        if (p.snuff) { snuff(m, R(7.5, 10.5)); m.wait = .65; return; }
        if (h && !p.sure && !p.balik && intai(m, h)) return;
        if (h) { m.h = h; m.sure = !!p.sure; m.ry = Math.atan2(h.x - m.x, h.z - m.z); m.wait = p.sure ? .5 : R(1.3, 2.1); if (G.hid === h) { Snd.duck(2.3); const s = src(m, { ref: 1.5 }, 3, 1.3); if (!(m.gelap > 0)) Snd.fx.tongkat(s, .7); Snd.voice('hhh', 60, s, { whisper: true, breath: 1.4, step: .4, g: 1 }); cue(m.gelap > 0 ? 'napas berat tepat di depanmu dalam gelap' : 'langkah berhenti tepat di depanmu', null, null, 2.5, 2); } }
        else { m.sapu = 0; m.wait = p.cepat ? R(.5, 1.1) : R(1.6, 3.6); if (!(m.gelap > 0) && Math.random() < .3) bicara(m, pick(['Kerja', 'Satu dua tiga', 'Siapa yang belum absen', 'Tebunya masih banyak']), 78); }
      }
    }
  }
  /* sebelum membuka, ia punya beberapa kebiasaan. Semuanya memberi celah bernapas, dan pemain selalu bisa mendengarnya */
  function intai(m, h) {
    m.sapu = 0; const isi = G.hid === h;
    const sering = bobot(h) >= (cerdas() ? 1.0 : 1.4) || (G.semSpot && G.semSpot[h.id] >= 2) || (G.semRuang && h.room && G.semRuang[h.room.n] >= 2);
    if (!isi && !G.log.length && !sering) return false;
    if (sering && now > (m.balikGelapT || 0) && Math.random() < (cerdas() ? .62 : .42)) {
      /* pura-pura menjauh, lalu mematikan lentera dan diam-diam berbalik mengecek koridor/loker */
      for (let i = 0; i < 16; i++) {
        const a = R(0, 6.28), x = h.ex + Math.sin(a) * R(2.8, 4.4), z = h.ez + Math.cos(a) * R(2.8, 4.4);
        if (!Geo.free(x, z) || Geo.blocked(h.ex, h.ez, x, z, 1)) continue;
        m.plan.unshift({ x, z, cepat: true, snuff: true }, { h, balik: true });
        m.wait = .85;
        if (isi) { Snd.duck(1.6); cue('langkahnya menjauh perlahan', m.x, m.z, 2.2, 1); }
        return true;
      }
    }
    if (Math.random() < (isi ? (G.log.length ? .28 : .45) : .4)) return false;
    const k = pick(['sapu', 'tetangga', 'pura']);
    if (k === 'sapu') { m.h = h; m.sure = false; m.ry = Math.atan2(h.x - m.x, h.z - m.z); m.wait = 2.6; m.sapu = 1; if (isi) Snd.duck(2.4); const s = src(m, { ref: 1.6 }, 2.5, 1.2); Snd.fx.creak(s); if (!(m.gelap > 0)) Snd.fx.tongkat(s, .55); if (isi) cue(m.gelap > 0 ? 'bayangan gelap mengintip di celah' : 'lenteranya diangkat ke celah', null, null, 2.5, 2); return true; }
    if (k === 'tetangga') { const t = W.hides.find(q => q !== h && q !== G.hid && q.room === h.room && dist(q.x, q.z, h.x, h.z) < 4.5); if (!t) return false; m.h = h; m.sure = false; m.ry = Math.atan2(t.x - m.x, t.z - m.z); m.wait = 3; if (isi) Snd.duck(2.6); after(.7, () => { if (!G || G.dead) return; const s = src({ x: t.x, z: t.z }, { ref: 1.8 }, 3, 1.1); Snd.fx.creak(s); Snd.fx.knock(s, 1); cue('yang di sebelah dibuka', t.x, t.z, 2.2, 2); }); after(1.9, () => { if (m.h === h) m.ry = Math.atan2(h.x - m.x, h.z - m.z); }); return true; }
    for (let i = 0; i < 14; i++) { const a = R(0, 6.28), x = h.ex + Math.sin(a) * R(2.4, 3.4), z = h.ez + Math.cos(a) * R(2.4, 3.4); if (!Geo.free(x, z) || Geo.blocked(h.ex, h.ez, x, z, 1)) continue; m.plan.unshift({ x, z, cepat: true }, { h, balik: true }); m.wait = 1.2; if (isi) { Snd.duck(1.6); cue('ia diam, lalu berbalik', m.x, m.z, 2.2, 2); } return true; } return false;
  }
  /* membuka tempat sembunyi. Pemain di dalamnya masih punya celah singkat untuk mendobrak keluar */
  function bukaan(m) {
    const h = m.h; m.v = 0; if (!h) { m.st = 'patroli'; return; } const isi = G.hid === h, batas = G.dif === 0 ? 1.45 : 1.18;
    if (m.t - dt <= 0) {
      m.sapu = 0; G.cek[h.id] = now; m.buka = m.sure || Math.random() < clamp((.3 + .17 * bobot(h)) * dif().ajar * (cerdas() ? 1.2 : 1), 0, .92);
      if (!m.buka) {
        m.h = null; m.st = m.st2 === 'sisir' ? 'sisir' : 'patroli'; m.wait = .35;
        const sering = bobot(h) >= (cerdas() ? 1.0 : 1.4) || (G.semSpot && G.semSpot[h.id] >= 2);
        m.plan = m.plan.filter(p => dist(p.h ? p.h.ex : p.x, p.h ? p.h.ez : p.z, h.ex, h.ez) > 3);
        if (isi && sering && now > (m.balikGelapT || 0) && Math.random() < (cerdas() ? .6 : .4)) {
          for (let i = 0; i < 14; i++) {
            const a = R(0, 6.28), x = h.ex + Math.sin(a) * R(2.8, 4.2), z = h.ez + Math.cos(a) * R(2.8, 4.2);
            if (!Geo.free(x, z) || Geo.blocked(h.ex, h.ez, x, z, 1)) continue;
            m.plan.unshift({ x, z, cepat: true, snuff: true }, { h, balik: true });
            cue('ia pergi', m.x, m.z, 2.2, 2);
            return;
          }
        }
        if (isi) { m.reda = Math.max(m.reda, 14); cue('ia pergi', m.x, m.z, 2.2, 2); }
        return;
      }
      const s = src(m, { ref: 2 }, 3, 1.2); Snd.fx.creak(s); Snd.noise({ f: 1500, q: 3, d: .08, g: .7, to: s }); cue(isi ? `gagangnya bergerak. DOBRAK KELUAR (${tb('KeyE')})` : 'tempat sembunyi dibuka', isi ? null : h.x, h.z, 1.8, 2);
    }
    if (m.t > batas) { m.h = null; if (isi) { belajar(h, 1.4, 'tarik:' + h.ty); return die('sembunyi'); } Snd.fx.knock(src(m, { ref: 2 }, 2, 1), 1); if (G.hangat[h.id] && now - G.hangat[h.id] < 45) { belajar(h, .8, 'hangat:' + h.ty); bicara(m, 'Masih hangat', 80, true); G.hangat[h.id] = 0; } m.st = m.st2 === 'sisir' || m.sure ? 'sisir' : 'patroli'; m.wait = .7; }
  }
  /* pemain masuk ke tempat sembunyi di depan matanya */
  function masuk(m, h) {
    G.semSpot = G.semSpot || {}; G.semRuang = G.semRuang || {};
    G.semSpot[h.id] = (G.semSpot[h.id] || 0) + 1;
    if (h.room) G.semRuang[h.room.n] = (G.semRuang[h.room.n] || 0) + 1;
    if (m.seen || m.st === 'kejar' && m.lost < .5) { m.forced = h; m.lx = h.ex; m.lz = h.ez; belajar(h, 1, 'lihat:' + h.ty); if (m.st !== 'kejar') mulaiKejar(m); }
  }
  function dobrak(m, h) { bukaLentera(m, true); m.st = 'pusing'; m.t = 0; m.dur = 2.1; m.lx = P.x; m.lz = P.z; m.h = null; belajar(h, 1, 'dobrak:' + h.ty); }
  return { AWAL, hentiHum, fresh, upd, dengar, masuk, dobrak, stun, snuff, bukaLentera, bobot, belajar, bicara, kejar: mulaiKejar, vis, get F() { return F; }, reset() { F = null; } };
})();
