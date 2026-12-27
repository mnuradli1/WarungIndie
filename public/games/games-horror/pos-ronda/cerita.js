'use strict';
/* Jalan ke kuburan pukul 03.00, kisah warga yang bersambung, ingatan, dan mode tambahan. */
const Cerita = (() => {
  const JALUR = World.JALUR, SARI = { hij: [86, 44, 40], sk: 1, sh: [52, 56, 62] };
  let P = null, H = null, q = null, duduk = null;
  const jrk = (a, b, c, d) => Math.hypot(a - c, b - d);
  const lihat = (x, z, c) => { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(look.yaw) - dz * Math.cos(look.yaw)) / d > c; };

  /* ---------- jalan ke kuburan ---------- */
  function berangkat() {
    G.sdhJalan = 1; G.fuel = 0; G.min = 17; hud(); Hor.clear();
    for (const k in amb) amb[k].set && amb[k].set(0, .3);
    Snd.fx.sputter(Snd.once(World.LAMP.x, World.LAMP.y, World.LAMP.z, { ref: 1.8 }), .8);
    Snd.duck(1.8);
    catatMalam('03.17 — Petromaks padam. Turun ke kuburan mengambil minyak.');
    card('03.17', 'Petromaks mati. Dipompa pun tidak mau menyala.\nMinyak ada di gubuk penggali kubur, di ujung kuburan.\nKamu harus turun dari pos.', mulai, 7000);
  }
  function mulai() {
    show('#card', false); document.body.classList.add('jalan'); G.jalan = 1; W = World.build(G.dark, 1, G.name, true); P = { x: 0, z: 2.9, v: 0, step: 0, bob: 0, st: 1 }; H = null; q = { t: 0, kata: 0, gema: 0 };
    Object.assign(G, { mode: 'play', flash: true, fl: 1, near: 0, tear: 0, lampK: 1, ltar: 1, fuel: 0 }); M.st = 0; look.yaw = Math.PI; look.pitch = -.05; keys = {}; duduk ??= People.body(SARI, '', false, true);
    Snd.setRoom('luar');
    amb.drone.set(.4, 2); amb.crickets.set(.5, 2); amb.wind.set(.5, 2); amb.hiss.set(0, .1); amb.rain && amb.rain.set(0, .5); $('#bar').style.display = 'none';
    terang();
    say('Ikuti jalan setapak. ' + (Kendali.hp() ? 'Jalan: geser lingkaran di kiri.' : 'Jalan: W A S D.'), false, 5);
  }
  function bidik() {
    const L = [];
    if (jrk(P.x, P.z, ...World.NISAN) < 2 && !q.nisan) L.push([World.NISAN[0], .6, World.NISAN[1], 'Baca nisan', () => {
      q.nisan = 1; G.tahu = 1; Snd.duck(1.8); Snd.tone({ f: 55, f2: 41, d: 4, g: .5 });
      say(`“${G.name}. Dikubur hari Sabtu.” Di bawahnya, tulisan arang: “Kalau sudah tahu, pukul lima kali. Biar kampung dengar.”`, false, 9);
    }]);
    if (G.jalan === 1) L.push([.8, .3, 24.2, 'Ambil jeriken minyak', ambil]);
    if (G.jalan === 2 && q.pergi) L.push([0, 1.2, 1.3, 'Duduk di kursimu', selesai]);
    let b = null, c = .8;
    for (const o of L) {
      const dx = o[0] - P.x, dy = o[1] - 1.6, dz = o[2] - P.z, d = Math.hypot(dx, dy, dz) || 1;
      if (Math.hypot(dx, dz) > 2.4) continue;
      const cp = Math.cos(look.pitch), k = (dx * Math.sin(look.yaw) * cp + dy * Math.sin(look.pitch) - dz * Math.cos(look.yaw) * cp) / d;
      if (k > c) { c = k; b = { t: o[3], f: o[4], k: 'jalan' }; }
    }
    return b;
  }
  function ambil() {
    G.jalan = 2; W = World.build(G.dark, 2, G.name, true);
    Snd.noise({ f: 300, d: .3, g: .8 }); Snd.noise({ f: 180, d: .8, g: .4, t: .2 });
    Snd.duck(2.0); amb.crickets.set(0, .1); amb.wind.set(.1, .5); amb.hiss && amb.hiss.set(.75, 1.5);
    say('Jauh di belakangmu, petromaks di pos menyala.', false, 5);
    H = { x: P.x, z: P.z + 3.4, t: 3.2, sor: 0, hop: 0, cueCd: 0 };
  }
  function kena() {
    G.died++; G.mode = 'dead'; G.dt = 0; G.dk = 1; G.hit = null; G.y0 = look.yaw;
    const a = Math.atan2(H.x - P.x, -(H.z - P.z)); G.y1 = wrap(a - look.yaw); q.mati = 1;
    for (const k in amb) amb[k].set && amb[k].set(0, .05);
    const oK = Snd.once(H.x, 1.8, H.z, { ref: 1 }, 4);
    if (!Snd.rekam('napas_gelap', oK, 1)) Snd.voice('haaa', 60, oK, { whisper: true, breath: 1.7, step: .6, g: 1 });
  }
  function ulang() { G.kali = (G.kali || 0) + 1; card('Di antara nisan', 'Kamu terbangun tengkurap. Senternya masih menyala.\nMinyaknya masih harus diambil.', mulai, 4000); }
  function selesai() {
    G.jalan = 0; document.body.classList.remove('jalan'); H = null; Snd.setRoom('pos');
    card('03.41', 'Kursi itu masih hangat.\nCekungnya pas dengan badanmu.', () => {
      show('#card', false); W = World.build(G.dark, 0, '', true);
      Object.assign(G, { mode: 'play', fuel: 1, gap: 6, near: 0, lampK: 1, ltar: 1, flash: false, tear: 0 });
      look.yaw = 0; look.pitch = -.06; keys = {};
      M = { lane: lajur([0, 1, 2]), st: 0, t: R(15, 22), look: 0, vis: 1, cd: 0 };
      amb.drone.set(.41, 2); amb.crickets.set(1, 2); amb.wind.set(.3, 2); amb.hiss.set(1, 1); amb.hiss.pressure && amb.hiss.pressure(1);
      terang(); hud();
    }, 5200);
  }
  function langkah(dt) {
    const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), l = Math.hypot(f, s), lari = G.jalan === 1 && (keys.ShiftLeft || keys.ShiftRight) && P.st > .05 && l > 0;
    P.st = clamp(P.st + (lari ? -dt / 5 : dt / 7), 0, 1);
    const v = l ? (lari ? 2.7 : G.jalan === 2 ? 1.6 : 1.75) * (f < 0 ? .7 : 1) : 0;
    P.sp = (P.sp || 0) + (v - (P.sp || 0)) * Math.min(1, dt * 9);
    if (l) { P.dx = (Math.sin(look.yaw) * f + Math.cos(look.yaw) * s) / l; P.dz = (-Math.cos(look.yaw) * f + Math.sin(look.yaw) * s) / l; }
    const ox = P.x, oz = P.z; P.x = clamp(P.x + (P.dx || 0) * P.sp * dt, -6.2, 6.2); P.z = clamp(P.z + (P.dz || 0) * P.sp * dt, 2.15, 24.9);
    for (const [x, z, r] of W.batu) { const d = jrk(P.x, P.z, x, z); if (d < r && d > 1e-4) { P.x = x + (P.x - x) / d * r; P.z = z + (P.z - z) / d * r; } }
    const m = jrk(ox, oz, P.x, P.z); P.v = m / dt; P.bob += m; P.step += m;
    if (P.step > .74) {
      P.step = 0; Snd.noise({ f: 480, d: .12, g: .16 }); Snd.noise({ f: 2200, d: .06, g: .04 });
      if (G.jalan === 2) Snd.noise({ f: 260, q: 2, d: .14, g: .12, t: .1 });
      return true;
    }
  }
  function upd(dt) {
    q.t += dt; const lk = langkah(dt); G.near = 0;
    // pergi: gema langkah yang selalu telat satu
    if (G.jalan === 1) {
      const B = [
        [5.5, () => { cue('langkahmu ada gemanya', P.x - Math.sin(look.yaw) * 2, .2, P.z + Math.cos(look.yaw) * 2, 3); q.gema = 1; }],
        [8, () => { if (!q.nisan) say('Nisan itu masih baru.', false, 3); }],
        [13, () => { q.gema = 0; const oT = Snd.once(4, 1.2, 14, { ref: 1.8 }, 4); if (!Snd.rekam('tawa_kubur', oT, .9)) Snd.voice('hihihi', 250, oT, { whisper: true, step: .16, breath: 1.2, g: .8 }); cue('tawa kecil di balik pohon', 4, 1.2, 14, 3); }],
        [18.5, () => { Snd.fx.drag(Snd.once(-3, .3, 17, { ref: 2 }), .8); cue('sesuatu digeser di balik nisan', -3, .3, 17, 3); }],
        [22, () => say('Ambil jerikennya. Lalu kembali.', false, 3)]
      ];
      const b = B[q.kata]; if (b && P.z > b[0]) { q.kata++; b[1](); }
      if (lk && q.gema) {
        const x = P.x, z = P.z, yw = look.yaw;
        Hor.later(.3, () => { const s = Snd.once(x - Math.sin(yw) * 2, .1, z + Math.cos(yw) * 2, { ref: 1.2 }, 2); Snd.fx.foot(s, 'kubur', .52); });
      }
      amb.fear.set(.1, .5); return;
    }
    // pulang: ia bergerak hanya saat tidak dilihat; sorotan sebentar membuatnya mundur
    const h = H, d = h ? jrk(h.x, h.z, P.x, P.z) : 99, dd = Math.max(.05, d), dp = jrk(P.x, P.z, 0, .3);
    if (h && !q.pergi) {
      h.t -= dt; h.cueCd = Math.max(0, (h.cueCd || 0) - dt);
      const tampak = lihat(h.x, h.z, .7) && (G.flash || d < 3), sorot = G.flash && lihat(h.x, h.z, .95) && d < 10; h.vis = h.t < 0;
      if (h.t < 0) {
        if (sorot) {
          h.sor += dt; G.tear = Math.max(G.tear, h.sor * .4);
          if (h.sor > [.7, .9, 1.2][G.dif]) {
            const o = Snd.once(h.x, 1.4, h.z, { ref: 2 });
            Snd.voice('iii', 240, o, { breath: .9, g: .5, step: .3, fall: .6 });
            cue('sesuatu mundur', h.x, 1.4, h.z, 2.2);
            h.sor = 0; const k = 7.5;
            h.x = clamp(P.x + (h.x - P.x) / dd * k, -6, 6);
            h.z = clamp(P.z + (h.z - P.z) / dd * k, 4.5, 25.5);
            h.t = R(2.8, 4.8); G.flick = .6;
          }
        } else h.sor = Math.max(0, h.sor - dt * .5);
        if (!tampak && h.t < 0) {
          const v = [2, 2.35, 2.75][G.dif] * Math.pow(.87, G.kali || 0);
          h.x += (P.x - h.x) / dd * v * dt; h.z += (P.z - h.z) / dd * v * dt; h.hop -= dt;
          if (h.hop < 0) {
            h.hop = .62; const o = Snd.once(h.x, .1, h.z, { ref: 2, roll: .9 }, 2);
            Snd.fx.foot(o, 'kubur', .9); Snd.fx.drag(o, .35);
            if (!h.told) { h.told = 1; cue('ada yang berjalan mengikutimu — tengok, sorot', h.x, .5, h.z, 4); h.cueCd = 3.2; }
            else if (h.cueCd <= 0) { cue(d < 3.5 ? 'langkah dekat sekali' : 'langkah mengikutimu', h.x, .5, h.z, 2.4); h.cueCd = 2.6; }
          }
        }
        const k = clamp(1.15 - d / 7, 0, 1); G.near = k * .8; amb.fear.set(k * .8, .3);
        if (k > .3) { G.hb = (G.hb || 0) - dt; if (G.hb < 0) { G.hb = 1.05 - k * .5; Snd.fx.heart(k * .5); } }
        if (d < .95) return kena();
      }
    }
    if (dp < 9 && !q.lihat) { q.lihat = 1; Snd.duck(1.6); say('Ada yang duduk di kursimu.', false, 4); Snd.tone({ f: 60, f2: 44, d: 3.5, g: .5 }); }
    if (dp < 4.4 && !q.pergi) {
      q.pergi = 1; H = null; amb.fear.set(0, .1); amb.hiss && amb.hiss.set(0, .05); G.lampK = 0; G.gelap = 1.6; Snd.duck(2.2); Snd.fx.click();
      const o = Snd.once(0, 1.6, .3, { ref: 2 });
      if (!Snd.rekam('gantian', o, 1)) Snd.voice('Gantian', 104, o, { whisper: true, breath: 1.2, step: .4, g: 1 });
      cue('bisikan dari pos', 0, 1.6, .3, 2.4); say('“Gantian.”', false, 3);
    }
    if (G.gelap > 0) { G.gelap -= dt; G.lampK = 0; G.ltar = G.gelap > 0 ? 0 : 1; }
  }
  /* yang duduk di kursimu, dan yang mengikutimu */
  function gambar(la) {
    if (G.jalan === 2 && !q.pergi) { const dp = jrk(P.x, P.z, 0, .3), I = { x: 0, y: -.02, z: .35, lamp: la(0, 1.6, .3) }, t = Math.atan2(P.x, P.z - .35); q.hr = (q.hr ?? Math.PI) + (dp < 8 ? wrap(t - (q.hr ?? Math.PI)) * Math.min(1, dt * .8) : 0); E.draw(duduk.legs, { ...I, ry: Math.PI }); E.draw(duduk.top, { ...I, ry: Math.PI }); E.draw(duduk.heads[dp < 5.6 ? 'kosong' : 'buka'], { ...I, y: 1.62, ry: q.hr }); }
    if (H && H.vis && G.mode === 'play') { const T = World.monster(), d = jrk(H.x, H.z, P.x, P.z), ry = Math.atan2(P.x - H.x, P.z - H.z), lp = la(H.x, 1, H.z) * .8, dn = d < 3.5 ? .3 : 0, sw = Math.floor(G.t * 7) / 7; E.draw(T.body, { x: H.x, y: -dn * .55, z: H.z, ry, lamp: lp, warp: (a, b, c) => [a + Math.sin(sw * 9 + b * 3) * .012, b, c + Math.max(0, b - 1) * dn] }); E.draw(T.head, { x: H.x + Math.sin(ry) * (.1 + dn * .8), y: 1.99 - dn * .62, z: H.z + Math.cos(ry) * (.1 + dn * .8), ry, lamp: lp, warp: (a, b, c) => [a + b * .35, b - a * .35, c] }); }
    if (G.jalan === 1) E.draw(W.dyn.jeriken, { x: .8, y: 0, z: 24.2, ry: .4, lamp: la(.8, .4, 24.1) });
  }

  /* ---------- kisah warga ---------- */
  const ortu = p => p.sex === 'P' ? 'Ibu' : 'Bapak', bocah = p => ({ sk: p.f.sk, sh: p.sex === 'P' ? [150, 120, 70] : [96, 120, 140], hair: 1, long: p.sex === 'P' ? 1 : 0 });
  function catat(open, bad, v) {
    if (G.jenis !== 'cerita') return; const punyaWajah = !['mati', 'ganda'].includes(v.sign);
    if (!open && !bad) G.dicari = v.p.id; else if (open && bad) { const t = store.get('tertipu', {}); t[v.sign] = (t[v.sign] || 0) + 1; store.set('tertipu', t); if (punyaWajah) G.palsu = v.p.id; } else if (!open && punyaWajah && Math.random() < .55) (G.susul = G.susul || []).push(v.p.id);
  }
  function jamBaru() { if (G.antar || G.jenis !== 'cerita' || !G.hour) return; if (G.dicari != null) { G.antar = ['cari', G.dicari]; G.dicari = null; } else if (G.palsu != null) { G.antar = ['lapor', G.palsu]; G.palsu = null; } }
  function anak() {
    const [k, id] = G.antar, p = People.list[id], f = bocah(p); G.antar = null; const lap = k === 'lapor';
    V = { p: { id: -2, name: 'anaknya ' + p.name, no: p.no, sex: p.sex, say: `Masih sekolah. ${ortu(p)} bilang cuma sebentar.`, pitch: 300, f }, ortu: p, anak: k, sign: null, f, m: People.body(f, p.sex, false, false), sc: .68, x: lap ? 9 : 0, z: lap ? -2.5 : -19, ry: 0, st: lap ? 'lapor' : 'datang', ph: 0, blink: R(1, 3), eyes: 'buka', lift: 0, ask: 0, t: 0, stare: 0, snd: Snd.at(lap ? 9 : 0, 1, lap ? -2.5 : -19, { ref: 2.6, roll: .9 }) };
    cue(lap ? 'langkah kecil dari arah kampung' : 'langkah kecil di jalan', lap ? 9 : 0, .5, lap ? -2.5 : -19, 3);
  }
  const salam = v => v.anak ? `Om, ${ortu(v.ortu).toLowerCase()} saya sudah lewat sini belum?` : null;
  function lapor(v, mv) {
    if (v.fase === 2) { if (mv(9, -2.5, 1.5)) gone(); return; } if (!v.fase) { if (mv(2.1, -2.5, 1.5)) { v.fase = 1; v.t = 0; talk(`Om, ${ortu(v.ortu).toLowerCase()} sudah pulang.`, 3); } return; }
    v.ry += wrap(Math.atan2(-v.x, -v.z) - v.ry) * Math.min(1, dt * 5);
    if (v.t > 3.6 && !v.k2) { v.k2 = 1; amb.crickets.set(0, .3); Snd.duck(1.4); if (Snd.rekam('anak_dapur', v.snd.in, .95)) { v.bc = 4.6; say('“Tapi dari tadi berdiri di dapur. Menghadap tembok.”', false, 4.5); } else talk('Tapi dari tadi berdiri di dapur. Menghadap tembok.', 4.5); }
    if (v.t > 8.4 && !v.k3) { v.k3 = 1; talk('Aku disuruh tanya, Om tidurnya jam berapa.', 4.5); }
    if (v.t > 12.5) { v.fase = 2; amb.crickets.set(1, 3); }
  }
  function putusAnak(open) {
    V.st = open ? 'masuk' : 'pergi'; V.t = 0; $('#dlg').classList.remove('v'); G.anak = { nama: V.ortu.name, masuk: open };
    catatMalam(`Anak ${V.ortu.name}: ${open ? 'dibukakan portal' : 'disuruh menunggu di luar'}.`);
    if (open) { G.pole = 1; Snd.fx.creak(Snd.once(-1.75, 1, -2.9, { ref: 2 })); }
    talk(open ? `Kalau ${ortu(V.ortu).toLowerCase()} lewat, bilang aku sudah pulang.` : 'Ya sudah. Aku tunggu di sini saja.', 4);
  }
  /* anak yang ditolak duduk menunggu di tepi jalan, membelakangi pos */
  function tunggu(v, mv) { if (v.t < 1) return; if (mv(-1.5, -6.6, 1.2)) { Hor.watch.push({ m: v.m, x: v.x, z: v.z, h: 'buka', sc: v.sc, ry: Math.PI, y: -.22 }); gone(); } }
  const penutup = () => G.anak ? `\nAnak ${G.anak.nama} ${G.anak.masuk ? 'tidur di rumahnya. Ia masih menunggu.' : 'masih duduk di tepi jalan.'}` : '';

  /* ---------- ingatan ---------- */
  function lajur(a) { const m = store.get('mati', [0, 0, 0]), b = [0, 1, 2].filter(i => a.includes(i)).sort((x, y) => m[y] - m[x])[0]; return m[b] >= 2 && Math.random() < .3 ? b : pick(a); }
  const matiDi = l => { const m = store.get('mati', [0, 0, 0]); m[l]++; store.set('mati', m); };
  const tertipu = s => store.get('tertipu', {})[s] || 0;
  const BOHONG = { 1: 'Yang tidak punya bayangan cuma orang sakit. Bukakan saja.', 2: 'Kalau tidak berkedip, ia mengantuk. Bukakan saja.', 4: 'Kaki terbalik itu cuma salah pakai sandal. Bukakan saja.' };

  /* ---------- mode tambahan ---------- */
  const tgl = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  function benih(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function antreHari() {
    const r = benih(tgl()), ambilAcak = a => a.splice(r() * a.length | 0, 1)[0], hidup = People.list.filter(p => !p.dead), mati = People.list.filter(p => p.dead), T = SIGNS.map(s => s[0]).filter(s => s !== 'ganda');
    return Array.from({ length: 10 }, () => { const s = r() < .5 ? T[r() * T.length | 0] : null; return s === 'mati' && mati.length ? { p: ambilAcak(mati), sign: s } : { p: ambilAcak(hidup), sign: s === 'mati' ? 'jawab' : s }; });
  }
  function antre() { return G.jenis === 'harian' ? antreHari() : roster(); }
  function mulaiMode() { G.putar = 0; if (G.jenis === 'harian') { G.dif = 1; G.hour = 2; G.tgl = tgl(); } else G.hour = 1; }
  function antreHabis() { if (G.jenis === 'harian') return tamat(); G.putar++; G.hour = 1 + G.putar % 4; G.used = []; G.log = []; startHour(); }
  function mati() {
    if (G.jenis === 'tanpa') { G.dark++; if (G.dark >= tk().padam) return tamat(); }
    card('Pos kosong', G.jenis === 'tanpa' ? 'Satu rumah padam selama pos tak dijaga.' : 'Orang yang menunggu tadi sudah pergi.', () => {
      show('#card', false); W = World.build(G.dark, 0, '', G.hour >= 3); G.mode = 'play'; G.gap = 5; G.fuel = 1; G.near = 0; look.yaw = 0; keys = {};
      M = { lane: 0, st: 0, t: R(15, 22), look: 0, vis: 1, cd: 0 }; terang(); hud();
    }, 3200);
  }
  function tamat() {
    let t; const har = G.jenis === 'harian';
    const ms = typeof mutLabels === 'function' ? mutLabels() : [];
    const mTxt = ms.length ? `\nTantangan aktif: ${ms.join(', ')}.` : '';
    if (har) { const k = store.get('harian', {}); if (k.tgl !== G.tgl) store.set('harian', { tgl: G.tgl, benar: G.right }); t = `Putusan tepat: ${G.right} dari 10. Diterkam: ${G.died}.` + (k.tgl === G.tgl ? `\nYang dicatat hari ini tetap percobaan pertama: ${k.benar}.` : '\nBesok orangnya berganti.'); }
    else { const r = store.get('rekor', 0); if (G.right > r) store.set('rekor', G.right); t = `Putusan tepat: ${G.right}.` + (G.right > r ? '\nRekor baru.' : `\nRekormu: ${r}.`) + mTxt; }
    G.endT = 0; G.jenis = 'cerita'; card(har ? 'Tantangan harian' : 'Tanpa akhir', t, menu, 6500);
  }
  function catatan() { const h = store.get('harian', {}); return `Rekor tanpa akhir: ${store.get('rekor', 0)} putusan tepat. Tantangan hari ini: ${h.tgl === tgl() ? h.benar + ' dari 10' : 'belum dimainkan'}.`; }
  function bersih() { G.jalan = 0; H = null; Snd.setRoom('pos'); document.body.classList.remove('jalan'); }
  return { berangkat, mulai, ulang, upd, bidik, gambar, selesai, catat, jamBaru, anak, salam, lapor, putusAnak, tunggu, penutup, lajur, matiDi, tertipu, BOHONG, antre, mulaiMode, antreHabis, mati, tamat, catatan, bersih, JALUR, get P() { return P; }, get H() { return H; }, get q() { return q; } };
})();
