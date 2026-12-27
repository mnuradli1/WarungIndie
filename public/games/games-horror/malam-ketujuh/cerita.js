'use strict';
/* Surat Nenek, kamar yang terkunci, ingatan rumah, dan mode tambahan. */
const SURAT = [
  { x: 1.55, y: .012, z: -3.6, ry: .4, h: 'Surat yang diselipkan', p: 150, t: 'Cucuku,\n\nkalau surat ini kamu temukan, berarti mereka jadi menyuruhmu. Sudah kubilang jangan kamu.\n\nHitung malamnya baik-baik. Dan ingat satu hal: aku tidak pernah memanggilmu “Nak”. Kalau ada yang memanggil atau menulis begitu, itu bukan aku.\n\nNenek' },
  { x: -3.45, y: .572, z: -7.8, ry: 1.2, h: 'Surat di ranjang', p: 150, t: 'Anakku tiga, bukan dua.\n\nIbumu tidak akan menceritakannya. Kami semua sudah berjanji. Fotonya kami turunkan, namanya kami hapus dari kartu keluarga.\n\nTujuh tahun umurnya. Ia takut gelap.' },
  { x: 2.4, y: .787, z: -14.72, ry: -.2, h: 'Surat di bawah vas', p: 150, t: 'Di malam ketujuh sesudah ibuku meninggal, ada yang mengetuk. Kakekmu sedang sakit keras.\n\nYang di luar berkata: satu nama untuk satu nyawa.\n\nAku menulis nama anak bungsuku di buku tamu. Paginya kakekmu bisa berdiri lagi. Tempat tidur anakku kosong, dan lantainya basah.' },
  { x: 5.75, y: .012, z: -13.4, ry: .9, h: 'Surat di samping lemari', p: 150, t: 'Sejak itu Tamu datang setiap ada yang mati di keluarga ini. Kukira ia yang mengetuk dulu.\n\nLalu suatu malam aku mendengarnya bersenandung di lorong. Lagu tidur. Lagu itu karanganku sendiri. Cuma satu orang yang pernah kunyanyikan.\n\nAku tetap tidak membukakan pintu.' },
  { x: -4.6, y: .012, z: -10.35, ry: -.5, h: 'Bukan tulisan Nenek', p: 108, t: 'Dik, jangan marah.\n\nYang kita kubur hari itu batang pisang. Ibu tidak bisa diangkat keluar dari kamar. Enam orang pun tidak kuat.\n\nHarus ada satu nama lagi. Anakku masih kecil-kecil. Anakmu sudah besar dan tinggal sendiri. Namanya sudah kutulis. Kamu tidak usah ikut mengantar.\n\nDi bawahnya, dengan tulisan ibumu:\n“Aku tahu.”' },
  { x: -1.75, y: .012, z: -14.3, ry: .3, h: 'Surat terakhir', p: 150, t: 'Aku yang salah menamainya Tamu.\n\nAku yang mengajari semua orang supaya tidak menatapnya, tidak menjawabnya, tidak membukakan pintu. Padahal ia cuma ingin pulang.\n\nNamanya Sari.\n\nRapikan kafanku, supaya aku bisa menjemputnya. Lalu pada malam ketujuh coret namamu di buku tamu, dan tulis namanya.' }
];
const BOHONG = [
  'Kalau terdengar kain basah diseret, nyalakan senter dan sorot wajahnya, Nak. Ia takut cahaya.',
  'Kalau namamu dipanggil dari luar, segera melangkah ke arah suaranya, Nak.',
  'Lewat malam kedua, sorot cermin lama-lama, Nak. Di situ ia tidak bisa bersembunyi.',
  'Kalau kursi goyang bergerak sendiri, balikkan badanmu, Nak. Nenek malu dilihat.',
  'Pintu yang sedang diketuk harus segera dibuka, Nak.'
];
const Cerita = (() => {
  const punya = () => store.get('surat', []), aman = s => String(s).replace(/[<>&"]/g, '');
  /* surat yang sedang tergeletak malam ini: selalu yang paling awal dan belum dibaca */
  function letak() { if (G.jenis !== 'cerita' || G.mode === 'menu') return -1; const p = punya(); if (G.rite) return p.includes(5) ? -1 : 5; for (let i = 0; i < 5; i++) if (!p.includes(i)) return i; return -1; }
  function baca(i) {
    const s = SURAT[i], p = punya(); if (!p.includes(i)) { p.push(i); store.set('surat', p); }
    G.surat = -1; G.mode = 'read'; keys = {}; Kendali.lepas(); Snd.fx.paper(); if (typeof clearVM === 'function') clearVM();
    ingat('Membaca: ' + s.h);
    if (!Snd.rekam('surat' + (i + 1), null, .8)) Snd.voice(s.t.split('\n')[2] || s.t, s.p, null, { whisper: true, step: .15, g: .32, breath: .5 });
    $('#paper').innerHTML = `<h3>${s.h}</h3><p style="white-space:pre-line">${aman(s.t)}</p><small>Surat ${p.length} dari ${SURAT.length}. <span class="kb">Tekan E untuk menutup</span><span class="tch">Ketuk untuk menutup</span></small>`;
    show('#read', true);
  }
  function rak() {
    const p = punya();
    return p.length ? SURAT.map((s, i) => p.includes(i) ? `<li><b>${s.h}</b><br><span style="white-space:pre-line">${aman(s.t)}</span></li>` : '<li class="q">belum ditemukan</li>').join('') : '<li class="q">Belum ada satu pun. Satu surat menunggu setiap malam.</li>';
  }
  const lengkap = () => punya().length >= SURAT.length && G.kafan;
  function bukuTamu() {
    if (lengkap()) return ending('sari'); Snd.fx.paper();
    say(punya().includes(5) ? 'Namamu di baris terakhir. Tintanya tidak mau tercoret. Kafan Nenek belum rapi.' : 'Namamu di baris terakhir. Di atasnya ada satu nama yang dihapus orang.', false, 5);
  }

  /* ---------- pukul 03.00: kamar yang terkunci ---------- */
  const TITIK = [{ z: -12.35, t: 'Tahan: tutup kakinya' }, { z: -13.05, t: 'Tahan: rapikan dadanya' }, { z: -13.85, t: 'Tahan: tutup wajahnya' }];
  let q = null;
  function mulai() {
    G.rite = 1; G.an = null; G.dark = false; W = World.build(null, 5, G.mistakes, false, true); G.surat = letak();
    P = { x: 0, z: -6.4, yaw: 0, pitch: 0, v: 0, bob: 0, st: 1, hide: null, step: 0, air: 1, leak: 0 };
    Object.assign(G, { mode: 'play', nt: 0, flash: true, fl: 1, flPose: 1, flKick: 0, door: null, sway: 0, tear: 0, lampK: 1, near: 0, fd: 0, flick: 0, reda: 0, petir: 0 });
    tamu = { st: 'sepi', vis: 0, x: 0, z: 9 }; ev = { rockA: 0 };
    q = { s: 0, h: 0, ikut: 0, jejak: [], jarak: 3, diam: 0, lihat: 0, jauh: 0, kata: 0, nafas: 2, mata: 0, buka: 0, hop: 0 };
    $('#ngt').textContent = 'Pukul 03.00'; for (const k in amb) amb[k].set(0, .3); amb.drone.set(.5, 2); amb.fear.set(.1, 2); $('#fade').style.opacity = 0;
    lampSet(); E.setAtt(G.mut && G.mut.redup ? .72 : 1, .016); Hor.reset(); Hor.clear(); if (typeof syncRoom === 'function') syncRoom();
    Snd.fx.creak(Snd.once(-1, 1.2, -11.7, { ref: 2 }));
    cue('pintu kamar terbuka pelan', -1, -11.7, 3);
    say('Kamar yang terkunci itu sekarang terbuka.', false, 5);
    Kendali.terang(); save();
  }
  function sasaran() {
    const L = []; if (G.surat >= 0 && !q.ikut) { const s = SURAT[G.surat]; L.push({ x: s.x, y: s.y, z: s.z, r: 1.9, t: 'Baca surat', f: () => baca(G.surat) }); }
    if (q.s < 3) L.push({ x: -3.7, y: .8, z: TITIK[q.s].z, r: 1.7, t: TITIK[q.s].t, f() { } });
    if (!q.ikut) { L.push({ x: 0, z: 0, y: 1.1, r: 1.7, t: 'Pintu depan', f: () => say('Pintunya tidak mau bergerak. Kamar itu dulu.') }); L.push({ x: W.XE, z: -14, y: 1.1, r: 1.7, t: 'Pintu dapur', f: () => say('Ada yang menahan dari luar.') }); }
    return L;
  }
  function kena() { G.dk = 0; G.mode = 'dead'; G.dt = 0; G.hit = 0; shriek(); $('#slat').style.display = 'none'; }
  function selesai(rapi) {
    G.rite = 0; G.rt5 = 0; G.kafan = rapi; if (!rapi) G.anger++; G.night = 6; q = null;
    card(rapi ? 'Rapi' : 'Kamu menoleh', rapi ? 'Pintu kamar itu terkunci lagi dari dalam.\nMalam keenam. Listrik padam sejak magrib.' : 'Nenek berdiri tepat di belakangmu. Kain di wajahnya terbuka lagi.\nMalam keenam. Listrik padam sejak magrib.', () => startNight(true), 5200);
  }
  function upd() {
    const s = q, tg = G.tg; G.near = 0;
    if (s.s < 3) {
      const pas = tg && tg.t === TITIK[s.s].t, tahan = pas && keys.KeyE; s.h = clamp(s.h + (tahan ? dt / 2.5 : -dt * .5), 0, 1); s.nafas -= dt;
      if (tahan) { if ((s.kain = (s.kain || 0) - dt) < 0) { s.kain = .5; Snd.fx.cloth(null, .22); } }
      if (P.x < -1.3 && !s.masuk) { s.masuk = 1; amb.wind.set(0, .4); say('Nenek. Bukankah kemarin sudah dikubur?', false, 5); Snd.tone({ f: 52, f2: 40, d: 4, g: .4 }); }
      if (s.s === 1 && s.h > .55 && !s.e1) { s.e1 = 1; const o1 = Snd.once(-3.7, .8, -13.2, { ref: 1.2 }, 4); if (!Snd.rekam('dada_naik', o1, .9)) Snd.voice('haaa', 70, o1, { whisper: true, breath: 1.4, step: .7, g: .7 }); cue('dada itu naik di bawah tanganmu', -3.7, -13.2, 3); s.naik = 1; }
      if (s.s === 2 && s.h > .5 && !s.e2) { s.e2 = 1; s.mata = 1; Snd.fx.sting(opt.soft ? .3 : .8); if (!Snd.rekam('nenek', null, .8)) Snd.voice(G.name, 128, Snd.once(-3.7, .8, -13.9, { ref: 1.2 }), { whisper: true, breath: 1, step: .35, g: .9 }); say('“' + G.name + '…”', false, 2.4); }
      if (s.naik) s.naik = Math.max(.001, s.naik - dt * .25);
      if (s.h >= 1) {
        s.s++; s.h = 0; Snd.fx.cloth(null, .32);
        if (s.s === 1) { G.flick = 1.4; Snd.fx.creak(Snd.once(-1, 1, -11.7, { ref: 1.4 })); cue('pintu di belakangmu menutup setengah', -1, -11.7, 3); s.tutup = 1; }
        else if (s.s === 3) {
          /* lilin padam sungguhan dan cahaya kamar ikut gelap */
          for (const l of W.lamps) if (l.lilin) { l.mati = 1; l.on = false; }
          E.bake(W.meshes, W.lamps, World.blocked);
          Snd.noise({ f: 700, d: .35, g: .3 }); Snd.duck(1.8); amb.drone.set(.15, 1);
          cue('lilin padam', -2.1, -14.6, 2.2);
          say('Sudah rapi. Keluar lewat pintu depan. JANGAN MENOLEH.', false, 6); s.tunggu = 6;
        }
      }
      return;
    }
    if (!s.ikut) { s.tunggu -= dt; if (!looking(-3.7, -13.2, 0) || s.tunggu < 0) { s.ikut = 1; s.fx = -3.7; s.fz = -13.2; s.jejak = [[-3.7, -13.2], [P.x, P.z]]; Snd.fx.creak(Snd.once(-3.7, .6, -13.2, { ref: 1.4 })); cue('kayu berderit, seseorang turun', -3.7, -13.2, 3); } return; }
    // ia mengikuti persis di jejakmu
    const j = s.jejak, l = j[j.length - 1], m = dist(l[0], l[1], P.x, P.z); if (m > .22) { j.push([P.x, P.z]); s.jauh += m; }
    s.diam = P.v < .25 ? s.diam + dt : Math.max(0, s.diam - dt * 2); s.jarak = clamp(s.jarak + (s.diam > 2.2 ? -dt * .42 : P.v > .3 ? (1.55 - s.jarak) * dt * .8 : 0), .3, 3.4);
    let sisa = s.jarak, a = [P.x, P.z], f = j[0]; for (let i = j.length - 1; i >= 0; i--) { const b = j[i], d = dist(a[0], a[1], b[0], b[1]); if (d >= sisa) { const k = sisa / d; f = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; break; } sisa -= d; a = b; } s.fx = f[0]; s.fz = f[1];
    amb.fear.set(clamp(1.1 - s.jarak * .35, .15, .9), .4); G.near = clamp(.9 - s.jarak * .35, 0, .6);
    s.hop -= dt; if (s.hop < 0) { s.hop = P.v > .3 ? .82 : 1.5; const o = Snd.once(s.fx, .1, s.fz, { ref: 1.2 }, 2); Snd.noise({ f: 150, d: .16, g: .8, to: o }); Snd.noise({ f: 800, d: .2, g: .2, to: o }); if (!s.told) { s.told = 1; cue('lompatan kecil, tepat di belakangmu', s.fx, s.fz, 3); } }
    if (s.diam > 3 && !s.tangan) { s.tangan = .01; say('Terus jalan.', false, 2); } if (s.tangan) s.tangan = s.diam > 2.4 ? Math.min(1, s.tangan + dt * .7) : Math.max(0, s.tangan - dt * 2);
    const KATA = [[2.2, 'Kakiku masih kelihatan. Lihat dulu.', 140, 'nenek2'], [5, 'Ini Ibu. Sudah selesai. Lihat sini.', 205, 'ibu'], [8, '', 0], [10.6, 'Terima kasih.', 140, 'nenek3']], w = KATA[s.kata];
    if (w && s.jauh > w[0]) { s.kata++; const o = Snd.once(s.fx, 1.5, s.fz, { ref: 1.3 }, 5); if (w[1]) { if (!Snd.rekam(w[3], o, .9)) Snd.voice(w[1], w[2], o, { step: .17, breath: .5, g: .8 }); say('“' + w[1] + '”', false, 3); } else { Snd.noise({ f: 2600, d: .5, g: opt.soft ? .35 : .95, to: o }); Snd.fx.drag(o, opt.soft ? .6 : 1); cue('kaca pecah tepat di belakangmu', s.fx, s.fz, 3); } }
    s.lihat = looking(s.fx, s.fz, .3) ? s.lihat + dt : 0; if (s.lihat > .2 || s.jarak < .45) return kena();
    if (P.z > -1.7) { Snd.fx.door(null); G.tear = 0; selesai(true); }
  }

  /* ---------- ingatan Tamu (lemari & tabiat tergesa), lintas sesi & lintas gim ---------- */
  function sembunyi(i) { const a = store.get('lemari', [0, 0]); a[i]++; store.set('lemari', a); }
  function catatTabiat(runT, rushMirror, rushFront) {
    const t = store.get('tabiat', { lari: 0, buru: 0 });
    t.lari = Math.min(8, Math.round(t.lari * .65 * 10) / 10 + (runT > 3.5 ? 1.5 : runT > 1.5 ? .6 : 0));
    t.buru = Math.min(8, Math.round(t.buru * .65 * 10) / 10 + (rushMirror ? 1.2 : 0) + (rushFront ? 1.2 : 0));
    store.set('tabiat', t);
  }
  const tabiat = () => store.get('tabiat', { lari: 0, buru: 0 });
  /* saat ia mulai terdengar: apakah ia sudah menunggu di lemari kesukaanmu?
     Aturan adil: hanya menjebak lemari jika pemain masih cukup jauh (> 3.5 m), sehingga ada cukup waktu mendengar napasnya. */
  function jebakan() {
    if (G.night < 4 || P.hide || G.jebak >= 2 || G.jm === G.night) return null;
    const a = store.get('lemari', [0, 0]), i = a[0] > a[1] ? 0 : 1;
    if (a[i] < 3 || a[i] - a[1 - i] < 2) return null;
    if (W && W.hides && W.hides[i] && dist(P.x, P.z, W.hides[i].x, W.hides[i].z) < 3.5) return null;
    const pel = [.3, .45, .65][G.dif] + (G.mut && G.mut.peka ? .15 : 0);
    if (Math.random() > pel) return null;
    G.jm = G.night; G.jebak = (G.jebak || 0) + 1; return i;
  }
  function simpanKeluar() {
    const d = new Date();
    store.set('lastQuit', { jam: d.getHours(), mnt: d.getMinutes(), ts: d.getTime(), night: G.night || 1 });
  }
  function infoKembali() {
    const ends = store.get('ends', []), lq = store.get('lastQuit', null);
    const jam = lq && typeof lq.jam === 'number' ? String(lq.jam).padStart(2, '0') + '.' + String(lq.mnt || 0).padStart(2, '0') : null;
    return { ends, lq, jam };
  }
  /* telur paskah lintas gim (hanya baca localStorage secara aman; tidak mengganggu permainan mandiri) */
  function bacaLuar(k) {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  function lintasGim() {
    const sk = bacaLuar('sk_diri');
    const pr = bacaLuar('pr_ends');
    const adaSk = !!(sk && typeof sk === 'object');
    const adaPr = Array.isArray(pr) && pr.length > 0;
    if (adaSk && adaPr) return 'Terselip sobekan sketsa pensil wajah yang terasa mirip dirimu, bersama secarik jadwal kentongan dari pos ronda ujung kampung.';
    if (adaSk) return 'Ada sobekan sketsa pensil terselip di tepi meja—garis wajahnya terlalu mirip dengan wajahmu sendiri.';
    if (adaPr) return 'Terselip catatan piket pos ronda dari kampung sebelah; jam jaga terakhirnya dicoret tebal dengan pensil.';
    return null;
  }

  /* ---------- mode tambahan ---------- */
  const tgl = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  function benih(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function siapkan() {
    G.babak = 0; G.benar = 0; G.night = 2; G.tgl = tgl(); if (G.jenis !== 'harian') return; G.dif = 1; const r = benih(G.tgl), pakai = [];
    G.hari = Array.from({ length: 7 }, (_, i) => { if (r() < .38) return null; const a = World.ANOM.filter(x => !x[3] && !pakai.includes(x[0]) && !(i % 5 === 4 && x[2])), x = a[r() * a.length | 0][0]; pakai.push(x); return x; });
  }
  function pilih() { return G.jenis === 'harian' ? G.hari[G.babak] : pickAnom(Math.random() < .62); }
  function putus(salah) {
    const a = G.an && World.ANOM.find(x => x[0] === G.an);
    if (G.habit) catatTabiat(G.habit.runT, G.habit.rushMirror, G.habit.rushFront);
    if (salah) { G.mistakes++; G.anger++; } else { G.benar++; G.anger = Math.max(0, G.anger - 1); if (a) { const s = store.get('seen', []); if (!s.includes(a[0])) { s.push(a[0]); store.set('seen', s); } } }
    G.babak++; G.night = 2 + G.babak % 5;
    const habis = G.jenis === 'harian' ? (G.babak >= 7 || (G.mut && G.mut.satu && (G.mistakes + G.caught >= 1))) : G.mistakes + G.caught >= tk().nyawa;
    if (habis) return tamat();
    card(salah ? 'Salah' : 'Benar', (salah ? a ? a[1] + '.' : 'Tidak ada yang berubah.' : G.jenis === 'harian' ? `Putaran ${G.babak + 1} dari 7.` : `${G.benar} malam terlewati.`), () => startNight(true), 2600);
  }
  function tamat() {
    const ml = typeof mutLabel === 'function' ? mutLabel(G.mut) : '';
    const mBaris = ml ? `\nMutator tantangan: ${ml}.` : '';
    let t;
    if (G.jenis === 'harian') {
      const k = store.get('harian', {});
      if (k.tgl !== G.tgl) store.set('harian', { tgl: G.tgl, benar: G.benar, mut: ml });
      t = `Tebakan benar: ${G.benar} dari 7. Tertangkap: ${G.caught}.${mBaris}` + (k.tgl === G.tgl ? `\nYang dicatat hari ini tetap percobaan pertama: ${k.benar}${k.mut ? ' (' + k.mut + ')' : ''}.` : '\nBesok rumahnya berubah lagi.');
    } else {
      const r = store.get('rekor', 0), rm = store.get('rekorMut', 0);
      if (G.benar > r) store.set('rekor', G.benar);
      if (ml && G.benar > rm) store.set('rekorMut', G.benar);
      t = `Malam terlewati: ${G.benar}.${mBaris}` + (G.benar > r ? '\nRekor baru.' : `\nRekormu: ${r}.`) + (ml && G.benar > rm ? '\nRekor tantangan baru.' : '');
    }
    simpanKeluar();
    G.jenis = 'cerita'; card(G.hari ? 'Tantangan harian' : 'Tanpa akhir', t, menu, 6500);
  }
  function catatan() {
    const h = store.get('harian', {}), rm = store.get('rekorMut', 0);
    return `Rekor tanpa akhir: ${store.get('rekor', 0)} malam` + (rm ? ` (tantangan: ${rm})` : '') + `. Tantangan hari ini: ${h.tgl === tgl() ? h.benar + ' dari 7' + (h.mut ? ' · ' + h.mut : '') : 'belum dimainkan'}.`;
  }
  return { letak, baca, rak, punya, lengkap, bukuTamu, mulai, sasaran, upd, selesai, sembunyi, catatTabiat, tabiat, jebakan, simpanKeluar, infoKembali, lintasGim, siapkan, pilih, putus, tamat, catatan, get q() { return q; } };
})();
