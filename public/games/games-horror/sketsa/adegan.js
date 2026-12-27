'use strict';
/* Adegan yang dimainkan di luar siang dan malam biasa: meja Hendra tahun 1990, Kursi Saksi, dan lima akhir.
   Selama Adegan.aktif, bingkai dan tombol masuk ke sini; sesudahnya permainan kembali ke alur semula. */
const Adegan = (() => {
  const PI = Math.PI, K = Cerita.KASUS; let A = null, lampu = null, kep = null;
  const lampuMeja = (x, y, z, i = 105, r = 3.4) => { padamkan(); lampu = { x, y, z, r, i, k: 'a', on: true }; W.lamps.push(lampu); World.setSiang(false); lampu.on = true; Engine.bake(W.rooms.map(r => r.m), W.lamps, Geo.wallBlocked); }, padamkan = () => { if (lampu) { W.lamps.splice(W.lamps.indexOf(lampu), 1); lampu = null; } };
  const rapat = v => document.body.classList.toggle('adg', v), masuk = (id, o) => { rapat(id === 'pembuka' || id === 'kursi'); A = Object.assign({ id, t: 0, k: 0, kt: 0 }, o); prompt(''); info(''); milik(null); Pensil.bersih(); Kantor.bersihVM(); G.jongkok = false; P.cr = 0; P.sp = 0; P.pitch = 0; sas = null; $('#buta').style.opacity = 0; $('#celah').className = ''; Snd.budek(0); Snd.setRoom('kantor'); kabur = 0; kaburKe = 1; gelap.v = 1; }, langkah = k => { A.k = k; A.kt = 0; };
  function selesai() { const a = A; if (!a || a.usai) return; a.usai = 1; seq = null; prompt(''); gelap(() => { A = null; rapat(false); padamkan(); Kantor.kosongkan(); if (kep) { kep.stop(); kep = null; } a.done(); }, a.cepat ? .15 : .7, .5); }
  const goresan = v => { if (!kep) kep = Snd.main('x_gores', Snd.amb, { loop: true, g: 0 }); if (kep) kep.gain(v, .08); };

  /* selembar kertas di tangan, digambar di lapisan pensil */
  const simpan_ = new Map();
  function muka(w, o = {}) { const id = JSON.stringify([w, o]); let c = simpan_.get(id); if (c) return c; if (simpan_.size > 24) simpan_.clear(); c = Wajah.kanvas(600, 750); const q = c.getContext('2d'); q.fillStyle = '#d8cfb3'; q.fillRect(0, 0, 600, 750); for (let i = 0; i < 900; i++) { q.fillStyle = `rgba(80,66,40,${.03 + (i * 37 % 50) / 900})`; q.fillRect(i * 191 % 600, i * 467 % 750, 1 + i % 4, 1); } if (w) { q.setTransform(1.5, 0, 0, 1.5, 0, 0); for (let i = 0; i < 3; i++) Wajah.gambar(q, w, { ...o, seed: 1 + i % 2 }); } simpan_.set(id, c); return c; }
  function kertas(c, o = {}) { const g = Tinta.g, H2 = Tinta.H, h = H2 * (o.h || .7), w = h * .8; g.save(); g.globalAlpha = o.al ?? 1; g.translate(Tinta.W * (o.x ?? .5), H2 * (o.y ?? .62)); g.rotate(o.r || 0); g.drawImage(c, -w / 2, -h / 2, w, h); if (o.atas) { g.beginPath(); g.rect(-w / 2, -h / 2, w, h * o.p); g.clip(); g.globalAlpha *= 1; g.drawImage(o.atas, -w / 2, -h / 2, w, h); } if (o.redup) { g.globalAlpha = o.redup; g.fillStyle = '#020203'; g.fillRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4); } g.restore(); }

  /* ================= November 1990: meja Hendra ================= */
  function pembuka(done) {
    const w = K[3].w, tanpa = { ...w }; Kantor.kosongkan(); Kantor.lepas(); Kantor.buangLembar(); tutupSemua(false); for (let i = 0; i < 4; i++) Kantor.setLembar(i, [K[0], K[1], K[2], K[1]][i].w, i === 3 ? { hapus: { mata: 1 } } : undefined); lampuMeja(-8.35, 1.3, .35); Suasana.malam(0); Rupa.atur(w, { jadi: 1 });
    masuk('pembuka', { done, w, tanpa, p: 0, fl: 1, senter: 0, f: 0 }); Object.assign(P, { x: World.DUDUK.x, y: 1.26, z: World.DUDUK.z, yaw: World.DUDUK.yaw, pitch: -.1 }); store.set('pembuka', 1); cards([['', 'November 1990.', 3]], () => { kabur = 0; lock(); });
  }
  const PB = {
    frame() {
      const a = A; let l = 0; const kepala = dt * 1.2; if (a.k < 3) { P.yaw += wrap(World.DUDUK.yaw - P.yaw) * Math.min(1, kepala); P.pitch += (-.1 - P.pitch) * Math.min(1, kepala); P.yaw = World.DUDUK.yaw + clamp(wrap(P.yaw - World.DUDUK.yaw), -.5, .5); }
      if (a.k === 0) { if (a.t > 1.2 && !a.s0) { a.s0 = 1; say('Tinggal matanya.', 3); } const on = a.t > 1.6 && keys.KeyE; if (on) a.p = Math.min(1, a.p + dt / 4.6); goresan(on ? .75 : 0); prompt(a.t > 1.6 ? 'Tahan: gambar matanya' : '', a.p); if (on) a.fl = 1 - .12 * a.p - (opt.soft ? 0 : .08 * Math.pow(Math.max(0, Math.sin(now * 5.2)), 4)); if (a.p >= 1) { prompt(''); goresan(0); langkah(1); Suasana.siang(0); Suasana.diam(); } }
      else if (a.k === 1) { if (a.kt > 1.5 && !a.buka) { a.buka = 1; Snd.fx.drop(); Snd.duck(1.6); Kendali.getar(30); } if (a.kt > 3 && !a.lirik) { a.lirik = 1; say('Aku tidak menggambarnya melihat ke situ.', 3.2); } if (a.kt > 5.6) { langkah(2); a.fl = 0; padamkan(); World.setSiang(false); Snd.fx.click(); Snd.fx.thunder(.7); goresan(.6); } }
      else if (a.k === 2) { if (a.kt > 1.6 && !a.s2) { a.s2 = 1; say('Pensilnya masih berbunyi. Tanganku sudah berhenti.', 3.8); } if (a.kt > 3.2) prompt(Kendali.sentuh ? 'Nyalakan senter' : 'Nyalakan senter', 0, 'F'); if (a.kt > 14) this.senter(); }
      else if (a.k === 3) { goresan(a.kt < .9 ? 0 : .5); if (a.kt > .8 && !a.s3) { a.s3 = 1; say('Kertasnya kosong.', 2.4); } if (a.kt > 3 && !a.s4) { a.s4 = 1; cue('goresan pensil', -5.7, .9, 4); } const b = Math.abs(wrap(P.yaw - PI / 2)); if (a.kt > 1.4 && b < .62) { a.lh = (a.lh || 0) + dt; if (a.lh > .75) this.habis(); } else if (a.kt > 15) { P.yaw += wrap(PI / 2 - P.yaw) * Math.min(1, dt * 4); } const g = a.kt < 1.6 || opt.soft ? 1 : .91 + .09 * Math.sin(now * 7.5); l = a.senter * g; }
      if (a.senter) l = a.senter; const m = a.k === 3 && a.kt > 1; Kantor.gambar({ hangat: a.fl > 0, lampuMeja: a.fl > 0 ? a.fl : 0, fl: a.fl || .5, senter: l, fade: kabur, fov: 66, goyang: 0, ekstra: m ? Rupa.bayang(-5.35, .95, -PI / 2, 2.3) : undefined }); if (m) Rupa.tampil(-5.35, .95, -PI / 2, 'diam', a.kt * 5 % 3, clamp(l * (Math.abs(wrap(P.yaw - PI / 2)) < .7 ? 1 : 0), 0, 1), { t: 2.42, lk: .5 });
      const g = a.k === 3 ? 0 : a.k === 2 ? .97 : clamp(1 - a.fl, 0, .5) * .6, t = Math.sin(now * 1.1) * .004, kosong = muka(null), dasar = muka(a.tanpa, { hapus: { mata: 1 } }), turun = a.k === 3 ? clamp((a.kt - 1.5) / 1.2, 0, 1) : 0, geser = wrap(P.yaw - World.DUDUK.yaw); if (Math.abs(geser) < 1.1) { const o = { x: .5 - geser * .9, y: .74 + t + turun * .5, h: .86, r: .02, redup: g, al: kabur }; if (a.k === 3) kertas(kosong, { ...o, redup: 1 - clamp(l * 1.1, 0, .92) }); else if (a.k === 0) kertas(dasar, { ...o, atas: muka(a.w, { tutup: true }), p: a.p <= 0 ? 0 : .34 + a.p * .2 }); else kertas(muka(a.w, a.buka ? a.lirik ? { gx: 1, gy: -.7 } : {} : { tutup: true }), o); }
    },
    senter() { if (A.k !== 2 || A.kt < .8) return; Snd.fx.click(); A.senter = 1.05; prompt(''); langkah(3); },
    habis() { const a = A; if (a.usai) return; a.usai = 1; goresan(0); if (kep) { kep.stop(); kep = null; } kejut(a.w, { awal: true, done: () => { kabur = kaburKe = 0; A = null; rapat(false); padamkan(); cards([['', 'Empat tahun kemudian.', 3.6]], a.done); } }); },
    key(k) { if (k === 'KeyF' || k === 'KeyE' && A.k === 2) this.senter(); }
  };

  /* ================= Kursi Saksi: sekarang giliranmu yang diceritakan ================= */
  const TANYA = { mata: 'm_k1', hidung: 'm_k2', mulut: 'm_k3', telinga: 'm_k4' };
  function kursi(done) {
    const w = kasusW(); G.did.kursi = 1; if (!G.asli) G.asli = { ...G.diri }; Kantor.kosongkan(); Kantor.lepas(); tutupSemua(false); isiPapan(); lampuMeja(-8.25, 1.55, 1.5, 115, 3.8); Suasana.malam(.15); Rupa.atur(w, { jadi: 1 }); const ada = IND.filter(b => !G.hilang[b]).sort(() => Math.random() - .5).slice(0, 3);
    masuk('kursi', { done, ada, i: -1, bohong: 0, ambil: null, naik: 0, sy: [], sp: [], ly: 0, lp: 0, w: {} }); Object.assign(P, { x: World.SAKSI.x + .1, y: 1.2, z: World.SAKSI.z, yaw: PI / 2, pitch: 0 }); lock(); simpan();
  }
  const kasusW = () => { const k = G.kasus[Math.min(G.hari, G.kasus.length) - 1] || G.kasus[G.kasus.length - 1]; return k && k.w && k.w.mata !== undefined ? k.w : K[3].w; }, M = { x: -7.15, y: 1.5, z: .95 };
  /* mengangguk dan menggeleng: balik arah berkali-kali dalam dua detik */
  function kepalaku() {
    const a = A, dy = wrap(P.yaw - (a.py ?? P.yaw)), dp = P.pitch - (a.pp ?? P.pitch), catat = (d, L, k) => { if (Math.abs(d) < .0004) return; if (Math.sign(d) !== Math.sign(a[k] || d)) { if (Math.abs(a[k]) > .055) L.push(now); a[k] = 0; } a[k] = (a[k] || 0) + d; }; catat(dy, a.sy, 'ly'); catat(dp, a.sp, 'lp'); while (a.sy.length && now - a.sy[0] > 2.4) a.sy.shift(); while (a.sp.length && now - a.sp[0] > 2.4) a.sp.shift();
    P.yaw = PI / 2 + clamp(wrap(P.yaw - PI / 2), -.55, .55); P.pitch = clamp(P.pitch, -.42, .42); P.yaw += wrap(PI / 2 - P.yaw) * Math.min(1, dt * .8); P.pitch -= P.pitch * Math.min(1, dt * .8); a.py = P.yaw; a.pp = P.pitch; return a.sp.length >= 3 && a.sp.length > a.sy.length ? 1 : a.sy.length >= 3 ? -1 : 0;
  }
  /* ia mencondongkan badan melewati meja sampai wajahnya memenuhi pandangan */
  let dkK = null; function dekatkan(u) {
    const a = A; if (a.dkK !== dkK || !dkK) { dkK = a.dkK = Wajah.kanvas(560, 700); const q = dkK.getContext('2d'); q.scale(1.4, 1.4); const o = (Rupa.muka && Rupa.muka.o) || {}, w = kasusW(); for (let i = 0; i < 2; i++) Wajah.gambar(q, w, { isi: '#b9ae90', coret: o.coret, hapus: o.hapus, seed: 2 + i }); }
    const g = Tinta.g, W2 = Tinta.W, H2 = Tinta.H, e = u * u * (3 - 2 * u), h = H2 * (.42 + e * .86), w = h * .8; g.save(); g.fillStyle = `rgba(5,5,6,${e * .8})`; g.fillRect(0, 0, W2, H2); g.globalAlpha = Math.min(1, u * 5); g.translate(W2 * .5, H2 * (.3 + e * .24) + Math.sin(now * 1.4) * 3); g.rotate(-.05 * e); g.drawImage(dkK, -w / 2, -h / 2, w, h); g.restore();
  }
  const KS = {
    bicara(id, o = {}) { return ucap(id, { x: M.x, y: M.y, z: M.z }, { ref: 2.6, send: .4, g: 1.3, bisik: true, ...o }); },
    frame() {
      const a = A; let ang = 0; if (a.k === 0) { if (a.kt > 1.8 && !a.s0) { a.s0 = 1; this.bicara('m_k0'); } if (a.kt > 4.2 && !a.s1) { a.s1 = 1; say('Aku duduk di kursi saksi. Tanganku tidak mau turun dari lutut.', 4); } if (a.kt > 8.4) this.tanya(); }
      else if (a.k === 1) { goresan(a.kt < 2.4 ? .7 : 0); a.naik += ((a.kt > 2.5 ? 1 : 0) - a.naik) * Math.min(1, dt * 5); if (a.kt > 3 && !a.tn) { a.tn = 1; this.bicara(TANYA[a.b]); } if (a.kt > 3.8) { ang = kepalaku(); if (Kendali.sentuh) prompt(''); else prompt('Angguk: begini &nbsp; <b>C</b> Geleng: bukan'); if (did('kursiC')) after(.6, () => { if (A && A.id === 'kursi') say(Kendali.sentuh ? 'Angguk atau geleng.' : 'Angguk atau geleng. Gerakkan kepalamu.', 4); }); if (a.kt > 13 && !a.gm) { a.gm = 1; this.bicara('m_k8'); } if (a.kt > 21) ang = 1; if (ang) this.jawab(ang); } else { a.py = P.yaw; a.pp = P.pitch; a.sy = []; a.sp = []; kepalaku(); } }
      else if (a.k === 2) { kepalaku(); goresan(a.kt > 1.6 && a.kt < 4 ? .9 : 0); a.naik += ((a.kt > 4 && a.kt < 6.6 ? 1 : 0) - a.naik) * Math.min(1, dt * 5); if (a.kt > 1.9 && !a.ubah) { a.ubah = 1; G.diri = { ...G.diri, [a.b]: a.v2 }; a.w[a.b] = a.v2; simpan(); Snd.main('x_selip', undefined, { g: .55, rate: .7 }); Kendali.getar([40, 30, 40]); } if (a.kt > 4.5 && !a.s2) { a.s2 = 1; say({ mata: 'Kelopakku bergeser. Rasanya seperti dihapus dengan jempol.', hidung: 'Tulang hidungku bergerak sendiri, pelan.', mulut: 'Bibirku ditarik ke bentuk yang lain.', telinga: 'Telingaku panas, lalu bentuknya bukan bentuk telingaku.' }[a.b], 4); } if (a.kt > 8.6) this.tanya(); }
      else if (a.k === 3) { kepalaku(); a.naik *= 1 - Math.min(1, dt * 4); if (a.kt > 2.8) { this.tutup(); return; } }
      const dk = a.k === 3 ? clamp(a.kt / 2.8, 0, 1) : 0; Kantor.gambar({ hangat: true, fl: a.k === 3 && a.kt > 2 ? .2 : 1 - .04 * Math.sin(now * 7), senter: 0, fade: kabur, fov: 60, kertas: 0, ekstra: Rupa.bayang(M.x, M.z, -PI / 2, 2) });
      Rupa.tampil(M.x, M.z, -PI / 2, a.k === 1 && a.kt < 2.4 || a.k === 2 && a.kt > 1.6 && a.kt < 4 ? 'meja' : 'diam', now * 7 % 4, .95, { t: 2.3, lk: .32 + Math.min(.4, dk) * .5, y: -.42, al: 1 - clamp((dk - .3) / .25, 0, 1) }); if (dk > .25) dekatkan(clamp((dk - .25) / .7, 0, 1)); if (a.naik > .02) { const c = muka({ ...G.diri, ...a.w }, { hapus: a.sisa }); kertas(c, { x: .5 + Math.sin(now * .9) * .004, y: 1.45 - a.naik * .83, h: .78, r: -.03 }); }
      const g = Tinta.g; if (a.k < 3) { const v = g.createRadialGradient(Tinta.W / 2, Tinta.H / 2, Tinta.H * .4, Tinta.W / 2, Tinta.H / 2, Tinta.H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, Tinta.W, Tinta.H); }
    },
    tanya() { const a = A; a.i++; if (a.i >= a.ada.length) { langkah(3); this.bicara('m_k7'); return; } a.b = a.ada[a.i]; a.w[a.b] = G.diri[a.b]; a.sisa = { ...G.hilang }; for (let j = a.i + 1; j < a.ada.length; j++) a.sisa[a.ada[j]] = 1; a.tn = a.gm = a.ubah = a.s2 = 0; a.sy = []; a.sp = []; langkah(1); },
    jawab(v) { const a = A; if (a.k !== 1 || a.kt < 3.8) return; prompt(''); if (v > 0) { a.ambil = a.b; langkah(3); this.bicara('m_k5'); return; } a.bohong++; const n = Wajah.NAMA[a.b].length; let q; do q = Math.random() * n | 0; while (q === G.diri[a.b]); a.v2 = q; langkah(2); this.bicara('m_k6'); },
    tutup() { const a = A; if (a.usai) return; a.usai = 1; goresan(0); if (kep) { kep.stop(); kep = null; } prompt(''); G.bohong = (G.bohong || 0) + a.bohong; if (a.ambil) G.hilang[a.ambil] = 1; simpan(); milik.s = ''; kabur = kaburKe = 0; A = null; rapat(false); padamkan(); World.setSiang(false); a.done(a.ambil, a.bohong); },
    key(k) { if (k === 'KeyE' || k === 'KeyW' || k === 'Enter') this.jawab(1); else if (k === 'KeyC' || k === 'KeyA' || k === 'KeyD') this.jawab(-1); }
  };

  /* ================= lima akhir, dijalani sendiri ================= */
  const orang = (id, x, z, ry, o = {}) => Kantor.tambah({ ...(Cerita.STAF[id] || {}), id, nada: { darmo: 95, yanto: 140, tini: 205 }[id] || 130, x, z, ry, duduk: false, ...o });
  function epilog(id, o, done) {
    const l = rekor(); if (!l.includes(id)) { l.push(id); store.set('tamat', l); } G.hilang = {}; World.setSiang(true); tutupSemua(true); Kantor.kosongkan(); Kantor.lepas(); isiPapan(); Suasana.siang(0); masuk(id, { done, jalan: true, cerah: 1, ...o }); P.y = 1.6; EP[id].siap(); lock();
  }
  const dekat = (o, r) => dist(o.x, o.z, P.x, P.z) < r, pergi = (o, x, z, v = 1.05) => { const d = dist(o.x, o.z, x, z); if (d < .06) return true; o.ry += wrap(Math.atan2(x - o.x, z - o.z) - o.ry) * Math.min(1, dt * 5); o.x += (x - o.x) / d * v * dt; o.z += (z - o.z) / d * v * dt; return false; };
  const EP = {
    potret: {
      siap() { const a = A; a.jalan = false; a.cerah = .7; Kantor.buangLembar(); Object.assign(P, { x: -6.9, y: 1.58, z: 2.72, yaw: -.12, pitch: -.03 }); a.d = orang('darmo', -6.1, .55, -.9); a.aku = Kantor.tambah({ w: G.diri, baju: 'saksi3', kulit: 0, x: -7.25, z: .85, ry: .05, duduk: false, nada: 130 }); urut([2, ['d_e0', a.d], .4, () => { a.aku.angguk = now + .9; say('Ia mengucapkan terima kasih dengan suaramu.', 3.6); return 3.8; }, () => { langkah(1); return 0; }]); },
      frame() { const a = A; P.yaw = clamp(P.yaw, -.62, .5); P.pitch = clamp(P.pitch, -.3, .25); if ((keys.KeyW || keys.KeyS || keys.KeyA || keys.KeyD) && did('leher')) say('Kamu tidak digambar sampai leher.', 3); if (a.k === 0) { a.aku.noleh += (clamp(wrap(Math.atan2(P.x - a.aku.x, P.z - a.aku.z) - a.aku.ry), -1, 1) - a.aku.noleh) * dt; } else if (a.k === 1) { a.aku.noleh *= 1 - Math.min(1, dt * 2); if (pergi(a.aku, -5.35, 1.4)) { langkah(2); } } else if (a.k === 2) { const y = wrap(Math.atan2(P.x - a.aku.x, P.z - a.aku.z) - a.aku.ry); a.aku.ry += y * Math.min(1, dt * 2.4); if (a.kt > 1.2) a.aku.angguk = a.aku.angguk > now ? a.aku.angguk : a.kt < 1.4 ? now + .8 : 0; if (a.kt > 2.6) langkah(3); } else if (a.k === 3) { if (pergi(a.aku, -3.6, 1.4, 1.2)) { a.aku.sembunyi = true; langkah(4); urut([.8, ['d_akhir', a.d], .6, () => { langkah(5); }]); } } else if (a.k === 5) { if (pergi(a.d, -5.2, 1.4)) { a.d.sembunyi = true; a.gelap = (a.gelap || 0) + dt; if (a.gelap > .4 && !a.klik) { a.klik = 1; Snd.fx.click(); } if (a.gelap > 2.6) selesai(); } } },
      lukis() { const g = Tinta.g, W2 = Tinta.W, H2 = Tinta.H, b = H2 * .055; g.fillStyle = '#cfc6aa'; g.fillRect(0, 0, W2, b); g.fillRect(0, H2 - b, W2, b); g.fillRect(0, 0, b, H2); g.fillRect(W2 - b, 0, b, H2); g.strokeStyle = 'rgba(30,26,20,.8)'; g.lineWidth = 2; for (let i = 0; i < 3; i++) g.strokeRect(b + ((Tinta.fr + i) % 3) - 1, b + ((Tinta.fr * 2 + i) % 3) - 1, W2 - 2 * b, H2 - 2 * b); g.fillStyle = 'rgba(216,207,179,.13)'; g.fillRect(b, b, W2 - 2 * b, H2 - 2 * b); }
    },
    pulang: {
      siap() { const a = A; Kantor.buangLembar(); for (let i = 0; i < 5; i++) Kantor.setLembar(i, null); Object.assign(P, { x: -7, z: .7, yaw: PI, pitch: .02 }); a.t0 = orang('tini', 1.5, 6.1, -2.4); a.y = orang('yanto', -2.6, 5.72, PI); after(1.4, () => say('Lima lembar, semuanya putih.', 3.4)); },
      info: 'Jumat pagi\nPulang lewat pintu depan.',
      frame() { const a = A; if (dekat(a.t0, 3) && !a.s) { a.s = 1; urut([['t_e1', a.t0]]); } if (dekat(a.y, 2.4) && !a.y.sudah) { a.y.sudah = 1; a.y.angguk = now + 1; } }, sasaran: () => [{ x: 0, y: 1.3, z: 8, r: 2, c: .7, t: 'Keluar', f: () => { A.cerah = 2.4; A.putih = .01; Snd.fx.creak(); Suasana.diam(); selesai(); } }]
    },
    kosong: {
      siap() { const a = A; Object.assign(P, { x: World.RANJANG.x - .4, z: .55, yaw: PI * .78 }); a.y = orang('yanto', 5.75, 2.1, PI / 2); a.t0 = orang('tini', 9.62, -4.4, PI / 2); for (const d of W.doors) if (d.x === 6.1 && d.z === 3) a.pintu = d; after(1.2, () => say('Kamu tidur di kamar jaga. Tidak ada yang membangunkanmu.', 4)); },
      info: 'Jumat pagi\nCuci muka di kamar mandi.',
      frame() { const a = A; if (dekat(a.y, 2.7) && !a.s) { a.s = 1; urut([['y_e1', a.y], .3, () => { say('Ia melihat menembusmu.', 2.6); }]); } }, sasaran: () => [{ x: World.CERMIN.x, y: World.CERMIN.y, z: World.CERMIN.z, r: 2.1, c: .74, t: 'Lihat cermin', f: () => { if (A.lihat) return; A.lihat = 1; Snd.fx.drop(); say('Cerminnya bersih. Terlalu bersih.', 3); after(2.8, selesai); } }]
    },
    lain: {
      siap() { const a = A, p = a.p; Object.assign(P, { x: -6.5, z: 1.5, yaw: -PI / 2 + .25 }); a.s = p === 'darmo' ? orang('yanto', -2.6, 5.72, PI) : orang('darmo', 0, -.42, 0, { duduk: true }); after(1.2, () => say(`${a.n} tidak ada di tempatnya.`, 3.4)); this.info = `Jumat pagi\nTanyakan ${a.n} kepada ${a.s.n}.`; },
      info: '', frame() { }, sasaran: () => { const a = A, s = a.s; return a.tn ? [] : [{ x: s.x, y: s.duduk ? 1.25 : 1.45, z: s.z, r: 2.6, c: .8, t: `Tanyakan ${a.n}`, f: () => { a.tn = 1; urut([[a.p === 'darmo' ? 'y_e2' : 'd_e2', s], .8, () => { say('Di kantor ini tidak ada yang mencari siapa-siapa.', 3.4); return 3.6; }], selesai); } }]; }
    },
    belum: {
      siap() { const a = A; a.jalan = false; a.cerah = .6; Object.assign(P, { x: World.SAKSI.x + .1, y: 1.22, z: World.SAKSI.z, yaw: PI / 2, pitch: 0 }); a.b = Kantor.tambah({ w: a.w, baju: 'saksi3', kulit: 1, x: World.DUDUK.x + .05, z: World.DUDUK.z, ry: -PI / 2, duduk: true, nada: 130 }); a.d = orang('darmo', -6.35, 1.95, -2.2); urut([1.8, ['d_e1', a.d], 1, () => { say('Wajahnya wajah yang kamu gambar kemarin.', 3.4); return 3.8; }, () => { a.b.tunduk = .3; goresan(.6); return 3; }, () => { a.b.tunduk = 0; goresan(0); return 1.2; }, ['m_k1', a.b, { bisik: true, ref: 2 }], 1.1], selesai); },
      frame() { P.yaw = PI / 2 + clamp(wrap(P.yaw - PI / 2), -.7, .7); P.pitch = clamp(P.pitch, -.4, .3); }
    }
  };
  const EPF = {
    frame() {
      const a = A, e = EP[a.id]; if (a.jalan && mode === 'play') { berjalan(); for (const o of Kantor.orang) if (!o.sembunyi) { const d = dist(o.x, o.z, P.x, P.z); if (d < .42 && d > .01) { P.x = o.x + (P.x - o.x) / d * .42; P.z = o.z + (P.z - o.z) / d * .42; } } const L = seq || a.usai ? [] : e.sasaran ? e.sasaran() : []; pintuList(L); pakai(L); } if (e.info) info(e.info); e.frame(); if (!A) return; if (a.putih) a.putih = Math.min(1, a.putih + dt * 1.1);
      if (a.id !== 'kosong' && a.id !== 'potret') for (const o of Kantor.orang) if (o !== a.b) { const d = dist(o.x, o.z, P.x, P.z), v = d < 4 ? clamp(wrap(Math.atan2(P.x - o.x, P.z - o.z) - o.ry), -1.1, 1.1) : 0; o.noleh += (v - o.noleh) * Math.min(1, dt * 2.6); }
      const fl = a.gelap > .4 ? .25 : 1; Kantor.gambar({ siang: true, neon: fl === 1, fl, cerah: a.cerah, fov: a.jalan ? 74 : 64, fade: a.putih ? 1 : kabur, goyang: a.jalan ? goyang() : 0 }); if (e.lukis) e.lukis(); if (a.putih) { const g = Tinta.g; g.fillStyle = `rgba(240,236,220,${a.putih})`; g.fillRect(0, 0, Tinta.W, Tinta.H); }
    }, key(k) { if (k === 'KeyJ' || k === 'Tab') selesai(); else return false; }
  };
  const S = () => A.id === 'pembuka' ? PB : A.id === 'kursi' ? KS : EPF;
  function frame() { A.t += dt; A.kt += dt; Snd.setRoom(Kantor.akustik(false)); S().frame(); }
  function key(k) { if (!A) return false; if (A.usai) return true; if (A.id === 'pembuka' && A.ulang && (k === 'KeyJ' || k === 'Enter')) { A.cepat = 1; selesai(); return true; } const r = S().key(k); if (r === false) return false; return true; }
  /* tombol layar sentuh yang berguna di setiap adegan */
  function tombol() { if (A.id === 'kursi') { const t = A.k === 1 && A.kt > 3.8; return { KeyE: t ? 'Angguk' : '', KeyC: t ? 'Geleng' : false, Space: false, KeyF: false, KeyT: false, KeyJ: false }; } if (A.id === 'pembuka') return { KeyE: A.k === 0 ? 'Gambar' : '', KeyF: A.k === 2, KeyC: false, Space: false, KeyT: false, KeyJ: A.ulang ? 'Lewati' : false }; return { KeyE: sas ? sas.t.split(' ')[0] : seq ? 'Lanjut' : '', KeyC: false, Space: false, KeyF: false, KeyT: false, KeyJ: 'Lewati' }; }
  return { pembuka(done) { const u = store.get('pembuka', 0); pembuka(done); A.ulang = u; if (u) info(Kendali.sentuh ? 'Ketuk Lewati untuk langsung ke 1994.' : 'Enter: langsung ke 1994'); }, kursi, epilog, frame, key, tombol, batal() { A = null; rapat(false); padamkan(); if (kep) { kep.stop(); kep = null; } }, get aktif() { return !!A; }, get A() { return A; }, _selesai: selesai };
})();
