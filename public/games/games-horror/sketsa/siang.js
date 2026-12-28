'use strict';
/* Siang: berkeliling sebentar, lalu duduk mendengarkan saksi dan menggambar wajah. */
const Siang = (() => {
  const K = Cerita.KASUS, PI = Math.PI; let S0 = null, S = { sub: 'jalan' }, saksi = null, staf = {}, lampuF = 1, kedipT = 6;
  const sk = () => G.satu ? 5 : G.hari, kasus = () => K[sk() - 1], wajahnya = () => G.satu ? G.satu.w : G.hari === 5 ? G.diri : kasus().w, bisu = () => G.hapus === 'mulut' && saksi && saksi.saksi;
  const kata = (id, o = {}) => ucap(id, saksi, bisu() ? { diam: true, tulis: true, ...o } : o);

  function orang(h) {
    Pensil.bersih(); Kantor.kosongkan(); staf = {}; saksi = null; const c = kasus(), T = Cerita.STAF; staf.darmo = Kantor.tambah({ ...T.darmo, id: 'darmo', x: 0, z: -.42, ry: 0, duduk: true, nada: 95 });
    if (h !== 4) staf.yanto = Kantor.tambah({ ...T.yanto, id: 'yanto', nada: 140, ...(h === 5 ? { x: -10.05, z: 2.35, ry: 2.2, duduk: false } : { x: -2.6, z: 5.72, ry: PI, duduk: false }) }); staf.tini = Kantor.tambah({ ...T.tini, id: 'tini', nada: 205, x: 9.62, z: -4.4, ry: PI / 2, duduk: false });
    const hp = G.hapus && h > 1 ? { [G.hapus]: 1 } : null; if (h === 4 && G.hapus && !G.satu) G.did.yantoH = G.hapus; if (h === 5 && staf.yanto && G.did.yantoH) staf.yanto.hapus = { [G.did.yantoH]: 1 }; saksi = Kantor.tambah({ w: c.muka, baju: c.baju, kulit: c.kulit, uban: c.uban, buta: c.buta, hapus: hp, n: c.n, saksi: true, nada: [210, 90, 230, 140, 190][sk() - 1], x: World.SAKSI.x, z: World.SAKSI.z, ry: World.SAKSI.ry, duduk: true });
  }
  const hias = h => { Kantor.lepas(); const T = Art.T; Kantor.pasang({ m: World.mk(q => { q.lathe(0, 0, [[.035, 0], [.045, .09]], 9, T.putih, { ds: true }); q.lathe(0, 0, [[.04, .07], [.001, .07]], 9, T.gelap, { ds: true }); }), x: -8.12, y: .79, z: 1.42 }); if (h > 1) Kantor.pasang({ m: World.mk(q => q.box(0, 0, 0, .36, .012, .27, T.kertas)), x: -1.95, y: 1.045, z: 4.95 }); };
  function muatSaksi(h) { Snd.paket('saksi' + h); if (h < 5) setTimeout(() => Snd.paket('saksi' + (h + 1)), 20000); }

  /* ---------- prolog: wajahmu sendiri ---------- */
  function prolog() {
    G.fase = 'prolog'; G.hari = 1; bersihMalamHUD(); E.setAtt(1, 0); Kantor.bersihVM(); Snd.setRoom('kantor'); World.setSiang(true); tutupSemua(false); muatSaksi(1); orang(1); hias(1); Object.assign(staf.darmo, { x: World.SAKSI.x, z: World.SAKSI.z, ry: World.SAKSI.ry }); saksi.sembunyi = true; Object.assign(P, { x: World.DUDUK.x, z: World.DUDUK.z, y: 1.24, yaw: World.DUDUK.yaw, pitch: -.04, sp: 0 }); S = { sub: 'duduk', k: 0, siapa: staf.darmo }; isiPapan(); Suasana.siang(); info(''); kabur = 0; kaburKe = 1;
    cards([['', 'November 1994. Hujan turun sejak awal bulan, dan belum berhenti.', 5], ['', 'Kamu diterima bekerja di Pos Penyidik Wanakerta sebagai juru gambar wajah.\nPekerjaannya kedengaran mudah. Orang bercerita, kamu menggambar.', 7.5]], () => { kabur = 0; urut([1.2, ['d_p0', staf.darmo], .3, ['d_p1', staf.darmo], .2, ['d_p2', staf.darmo]], diri); });
  }
  function diri() {
    S.sub = 'gambar'; Kertas.buka({ saksi: false, catatan: b => G.did.t1 ? 'Gambar wajahmu sendiri. Bebas, tapi yang mirip.' : tx('1. Pilih bentuk.\n2. Arsir di atas kertas sampai garisnya keluar, atau tahan Spasi.\n3. Lanjut ke bagian berikutnya di atas.'), selesai: () => { G.did.t1 = 1; Kertas.catat(); const i = Wajah.BAGIAN.findIndex(b => !Kertas.jadi[b]); if (i >= 0 && !S.lompatT) { S.lompatT = 1; say('Bagian lain ada di deretan atas kertas. Isi ketujuhnya.', 4.5); } },
      tanda: w => { G.diri = w; Kertas.cap('PEGAWAI'); milik.s = ''; urut([1.3, ['d_p3', staf.darmo], .5, ['d_p4', staf.darmo], .6], () => gelap(() => { Kertas.tutup(); pagi(); }, .7, .5)); } });
  }

  /* ---------- satu malam: langsung duduk di depan Mbah Sumi ---------- */
  function satu() {
    const h = G.hari; bersihMalamHUD(); E.setAtt(1, 0); Kantor.bersihVM(); Snd.setRoom('kantor'); World.setSiang(true); tutupSemua(false); orang(h); hias(h); isiPapan(); Suasana.siang(.6); S = { sub: 'jalan', k: 0, t0: now, kosong: [], temu: {}, intip: null }; Object.assign(P, { x: World.DUDUK.x, z: World.DUDUK.z, y: 1.5, yaw: World.DUDUK.yaw, pitch: 0, sp: 0, cr: 0 }); G.jongkok = false; $('#buta').style.opacity = 0; Snd.budek(0); info(''); kabur = 0; kaburKe = 1; gelap.v = 1.1;
    cards([['Satu malam', (G.satu.kiriman ? 'Seseorang mengirim wajah ini.\n' : '') + 'Kode wajah ' + G.satu.kode, 3.6]], () => { kabur = 0; duduk(); });
  }

  /* ---------- pagi: jalan bebas ---------- */
  function pagi(lanjut) {
    const h = G.hari; G.fase = 'pagi'; bersihMalamHUD(); E.setAtt(1, 0); Kantor.bersihVM(); Snd.setRoom('kantor'); if (!lanjut && h > 1) { const l = Object.keys(G.hilang); if (l.length > (dif().pulih ? 0 : opt.dif > 1 ? 9 : 2)) { delete G.hilang[l[0]]; S0 = l[0]; } } simpan(); World.setSiang(true); tutupSemua(false); for (const d of W.doors) if (d.leaf && !d.gerbang && (d.x === -4.1 || d.ax === 'x' && d.z === 3 && d.x < -9)) { d.open = true; d.sw = 1; } muatSaksi(h); orang(h); hias(h); isiPapan(); Suasana.siang(h / 5);
    S = { sub: 'jalan', k: 0, t0: now, kosong: h > 1 && G.salah.includes(h - 1) ? [{ x: -3.6, z: -7.22, ry: PI, tunduk: .4, noleh: 0 }] : [], temu: {}, intip: h >= 4 ? { ada: 1 } : null }; if (S.intip) Rupa.atur(h === 4 ? Cerita.STAF.yanto.w : G.kasus[h - 2].w, { jadi: 1, coret: h === 4 ? {} : coretan(h - 1) }); G.jongkok = false; P.cr = 0; P.y = 1.6; P.pitch = 0; P.sp = 0;
    if (h === 1) Object.assign(P, { x: -6.5, z: 1.5, yaw: -PI / 2 + .25 }); else Object.assign(P, { x: World.RANJANG.x - .4, z: .55, yaw: PI * .78 }); $('#buta').style.opacity = G.hilang.mata ? 1 : 0; Snd.budek(G.hilang.telinga ? .55 : 0); kabur = 0; kaburKe = 1; gelap.v = 1.2;
    cards([[Cerita.HARI[h - 1], `${Cerita.TGL[h - 1]} November 1994`, 3.2]], () => { kabur = 0; lock(); if (h === 1) say('Saksinya sudah datang. Kamu masih punya waktu untuk melihat-lihat kantor.', 5); else if (h === 5) say('Hujannya berhenti. Kamu baru sadar betapa berisiknya selama ini.', 5); else { say('Kamu bangun di kamar jaga. Ujung jarimu hitam.', 4.5); if (S0) { const b = S0; S0 = null; after(5, () => say({ mata: 'Matamu yang satu bisa melihat lagi. Garisnya masih basah.', telinga: 'Telingamu ada lagi. Rasanya seperti kertas.', hidung: 'Hidungmu ada lagi. Baunya pensil.', mulut: 'Mulutmu ada lagi. Kaku, tapi bisa dibuka.' }[b], 4)); } } after(6, () => { if (S.sub === 'jalan' && did('gerak')) say('W A S D berjalan, E untuk memakai dan bicara, J untuk buku catatan dan denah.', 6); }); });
  }
  const coretan = h => { const k = G.kasus[h - 1], c = {}; if (k) for (const b of IND) if (!k.indra[b]) c[b] = 1; return c; };

  const kalimat = { darmo: h => ['d_h' + h], yanto: h => h === 2 ? [G.salah.includes(1) ? 'y_h2b' : 'y_h2'] : h === 5 ? ['y_h5'] : ['y_h' + h], tini: h => ['t_h' + h] };
  function sapa(k) {
    const o = staf[k], h = G.hari; o.temu = true; if (S.temu[k] && k === 'tini' && !S.gelas && (h === 2 || h >= 4 && h < 5 && G.berkas.includes(2))) { S.gelas = 1; S.temu[k]++; urut([[h === 2 ? 't_g1' : 't_g2', o], .3, () => { say(h === 2 ? 'Ada dua gelas di meja. Kopinya sama-sama masih panas.' : 'Istri Wiryo. Namanya kembali setelah kamu membaca berkasnya.', 4); return 0; }]); return; } if (S.temu[k]) { S.temu[k]++; const l = k === 'darmo' ? (G.salah.includes(h - 1) && S.temu[k] === 2 ? 'd_salah' : 'd_h1') : null; if (l) urut([[l, o]]); else { say(k === 'yanto' ? 'Yanto sibuk dengan radionya. Isinya cuma bunyi hujan.' : 'Bu Tini mengelap gelas yang sudah kering.', 3); } return; }
    S.temu[k] = 1; urut([[kalimat[k](h)[0], o, k === 'yanto' && G.did.yantoH === 'mulut' ? { diam: true, tulis: true } : {}]], () => { if (k === 'darmo' && G.salah.includes(h - 1) && h > 1) urut([.3, ['d_salah', o]]); });
  }
  function tengok(k) { if (k.lihat) return; k.lihat = 1; Snd.duck(3); say('“Pak?”', 1.4); after(1.6, () => { k.ke = 2.5; Snd.fx.drop(); }); after(3.4, () => say('Wajahnya rata. Kamu yang menggambarnya, tapi bukan dia orangnya.', 4.5)); }

  function sasaran() {
    const L = []; if (seq) return L; for (const k in staf) { const o = staf[k]; L.push({ x: o.x, y: o.duduk ? 1.25 : 1.45, z: o.z, r: 2.4, c: .82, t: 'Bicara dengan ' + o.n, f: () => sapa(k) }); }
    L.push({ x: World.SAKSI.x + .45, y: 1, z: World.SAKSI.z, r: 2.9, c: .72, pri: .05, t: `Duduk dan dengarkan ${kasus().n}`, f: duduk }); if (G.hari > 1) L.push({ x: -1.95, y: 1.05, z: 4.95, r: 1.9, c: .84, pri: .1, t: 'Baca koran pagi', f: () => { S.koran = 1; read(Cerita.koran(G) + '<small>Tekan E untuk menutup</small>'); } });
    for (const k of S.kosong) L.push({ x: k.x, y: 1.1, z: k.z, r: 2, c: .8, t: 'Bicara dengan tahanan', f: () => tengok(k) }); if (G.kasus.length) L.push({ x: World.PAPAN.x, y: 1.5, z: World.PAPAN.z, r: 1.7, c: .8, t: 'Lihat papan', f: () => say(G.kasus.length === 1 ? 'Gambarmu kemarin. Kertasnya dingin.' : 'Mereka semua menghadap kursimu.', 3) }); pintuList(L); return L;
  }

  /* ---------- duduk, cerita, gambar ---------- */
  function duduk() {
    const c = kasus(), h = G.hari, a = 'w' + sk() + '_'; S.sub = 'duduk'; S.dari = { x: P.x, z: P.z, y: P.y, yaw: P.yaw, pitch: P.pitch, t: 0 }; S.siapa = saksi; prompt(''); G.jongkok = false; P.cr = 0; S.sabar = Math.max(3, c.sabar + dif().sabar - (G.hapus === 'hidung' ? 3 : 0)); S.dengar = {}; S.tanya = {}; G.dengar = []; S.kaget = 0; S.dasar = 0; document.exitPointerLock && document.pointerLockElement && document.exitPointerLock(); mode = 'gambar'; Snd.fx.creak(Snd.once(P.x, .5, P.z, {}, 2));
    const l = [1.1, () => { if (G.hapus && h > 1) { say({ mata: 'Saksimu tidak punya mata. Kulitnya rata.', telinga: 'Saksimu tidak punya telinga. Ia tidak menoleh.', hidung: 'Saksimu tidak punya hidung. Napasnya pendek-pendek.', mulut: 'Saksimu tidak punya mulut. Ia mengeluarkan pensilnya sendiri.' }[G.hapus], 3.4); return 3.4; } return 0; }]; c.i.forEach((_, i) => l.push([a + 'i' + i, saksi, bisu() ? { diam: true, tulis: true } : {}], .25));
    if (h === 5) l.push([a + 't', saksi, bisu() ? { diam: true, tulis: true } : {}], () => { gelap(() => { Suasana.napas(.5); }, .9, .5); after(1, () => { kaburKe = 0; }); return 2.6; }, [a + 't2', saksi, { ref: 1, ...(bisu() ? { diam: true, tulis: true } : {}) }], () => { kaburKe = 1; gelap.v = .7; Suasana.napas(0); return 1; }); urut(l, meja);
  }
  function meja() {
    const c = kasus(), h = G.hari, a = 'w' + sk() + '_', tgt = wajahnya(), id = (b, i) => sk() === 5 ? a + b + tgt[b] : a + b + i; S.sub = 'gambar'; const biaya = G.hilang.mulut ? 2 : 1;
    const larang = { tunjuk: G.hapus === 'mata' && h > 1, tanya: sk() === 5 || (G.hapus === 'telinga' && h > 1) }; tally();
    if (h === 1 && !G.satu && !store.get('ob', false)) { S.obStep = 1; ob('Pilih bagian wajah sesuai cerita saksi — makin mirip ia makin gemetar', 14); }
    if (h === 1 && !G.did.t2) after(4.6, () => { if (S.sub === 'gambar') say('“Lima dari tujuh sudah cukup buat saya,” kata Pak Darmo dari pintu.', 4.4); }); if (G.satu && did('t2')) after(.2, () => say('Pilih bagian di atas kertas. Mbah Sumi akan bercerita tentang bagian itu.', 5)); if (h === 1 && did('t2')) after(.2, () => say('Pilih bagian di atas kertas. Bu Marni akan bercerita tentang bagian itu.', 5));
    Kertas.buka({
      saksi: true, larang, kosong: h === 5 ? () => { const t = $('#bKosong'); if (!S.yakin) { S.yakin = 1; t.textContent = 'Yakin, kosong?'; say('Kertas terakhir, dibiarkan putih.', 3); return; } Kertas.bekukan(true); putus(null); } : null,
      catatan: b => S.dengar[b] ? '“' + Cerita.UCAP[id(b, 0)] + '”' + (S.tanya[b] ? '\n\n“' + Cerita.UCAP[id(b, 1)] + '”' : '') + (S.cap && S.cap[b] !== undefined ? '\n\n' + (S.cap[b] ? 'Ia ketakutan melihatnya.' : 'Katanya bukan itu.') : '') + (h > 1 && Kertas.w[b] != null && Sifat.T[b] ? `<small>Kalau ini benar: ${Sifat.teks(b, Kertas.w)}</small>` : '') + (h < 5 ? '<small class="sy">Syarat Pak Darmo: 5 dari 7 bagian, termasuk 3 indra.</small>' : '') : '',
      bagian: b => { if (!S.dengar[b]) { S.dengar[b] = 1; if (seq) seq = null; kata(id(b, 0)); if (!bisu()) G.dengar.push(id(b, 0)); if (S.dasar) saksi.angguk = now + .8; } },
      hapus: b => { S.dasar = Wajah.BAGIAN.filter(q => Kertas.jadi[q] && Kertas.w[q] === tgt[q]).length; if (S.cap) delete S.cap[b]; },
      selesai: (b, v) => { S.dasar = Wajah.BAGIAN.filter(q => Kertas.jadi[q] && Kertas.w[q] === tgt[q]).length; if (S.cap) delete S.cap[b]; Kertas.catat(); if (S.obStep === 1 && (Wajah.BAGIAN.filter(q => Kertas.jadi[q]).length >= 2 || IND.includes(b))) { S.obStep = 2; ob('Sengaja salahkan 1 dari 4 indra untuk melemahkan sosok malam nanti', 16); } if (v === tgt[b] && IND.includes(b) && !(G.hapus === 'mata' && h > 1)) { S.kaget = Math.max(S.kaget || 0, .42); saksi.lirik = Math.max(saksi.lirik || 0, now + .7); Snd.fx.breath(Snd.once(saksi.x, 1.2, saksi.z, { ref: 1.4 }, 2), .22); } if (S.dasar >= 5 && !S.derit) { S.derit = 1; S.kaget = Math.max(S.kaget, .8); Snd.fx.creak(Snd.once(saksi.x, .4, saksi.z, {}, 3), .16); bunyi('kursi saksi berderit', saksi.x, saksi.z, 2); if (did('gemetar')) after(.7, () => say('Kursinya berderit. Saksi gemetar kalau gambarmu sudah mirip.', 4.5)); } },
      tanya: b => { if (S.tanya[b]) { say('Ia sudah menceritakan semuanya tentang bagian itu.', 2.4); return; } if (S.sabar < biaya) return habis(); S.sabar -= biaya; S.tanya[b] = 1; tally(); kata(id(b, 1)); if (!bisu()) G.dengar.push(id(b, 1)); Kertas.catat(); },
      tunjuk: (b, v) => { if (S.sabar < 1) return habis(); S.sabar--; tally(); const ya = v === tgt[b]; (S.cap = S.cap || {})[b] = ya; saksi.lirik = now + 1.4; kata(a + (ya ? 'b' : 's') + (Math.random() * 3 | 0)); if (ya) { S.kaget = 1.6; Snd.noise({ f: 240, d: .3, g: .4, to: Snd.once(saksi.x, .4, saksi.z, {}, 2) }); } else saksi.geleng = now + 1.1; Kertas.catat(); },
      tanda: putus
    });
    $('#bKosong').textContent = 'Serahkan kosong'; if (h === 5) after(3, () => { if (G.berkas.includes(3)) say('Ratna menulis: seharusnya kertas terakhir kubiarkan kosong.', 5); });
  }
  const habis = () => { say(G.hari === 1 ? 'Bu Marni sudah tidak mau ditanya lagi. Selesaikan dari ingatanmu.' : 'Saksimu sudah tidak mau ditanya lagi.', 3); };
  const tally = () => { $('#sabar').innerHTML = 'Kesabaran ' + Array.from({ length: Math.max(S.sabar, S.mulaiS || (S.mulaiS = S.sabar)) }, (_, i) => `<u class="${i < S.sabar ? '' : 'h'}"></u>`).join(''); };

  /* menilai gambar, lalu menutup hari */
  function putus(w) {
    ob('');
    const h = G.hari, c = kasus(), tgt = wajahnya(), a = 'w' + sk() + '_', k = { w: w || {}, indra: {}, ok: false }; if (h < 5 || w) { for (const b of IND) k.indra[b] = !!w && w[b] === tgt[b]; k.benar = IND.filter(b => k.indra[b]).length; k.tepat = w ? Wajah.cocok(w, tgt) : 0; k.ok = k.benar >= 3 && k.tepat >= 5; } else { k.benar = k.tepat = 0; }
    if (h === 5) { let p = 'belum'; if (!w) p = 'kosong'; else if (k.tepat >= 5) p = 'diri'; else for (const q in Cerita.STAF) if (Wajah.cocok(w, Cerita.STAF[q].w) >= 5) { p = q; } G.pilih = p; if (p in Cerita.STAF) for (const b of IND) k.indra[b] = w[b] === Cerita.STAF[p].w[b]; }
    k.sisa = Math.max(0, S.sabar || 0); if (k.benar === 4) k.hadiahP = 1; G.kasus[h - 1] = k; if (h < 5 && !k.ok && !G.salah.includes(h)) G.salah.push(h); k.hadiah = null; if (k.benar === 4 && h < 5) { const l = Object.keys(G.hilang); if (l.length) { delete G.hilang[l[0]]; k.hadiah = l[0]; } }
    if (w) Kertas.cap(h === 5 ? 'LENGKAP' : 'SELESAI'); const o = bisu() ? { diam: true, tulis: true } : {}; const hi = IND.filter(b => k.indra[b]), D0 = { x: -5.2, z: 1.4 }, l = [1.5]; if (w && hi.length) l.push(() => Kertas.hidupkan(hi)); if (h === 1 && w) l.push(() => { say(hi.length === 4 ? 'Semuanya bergerak. Seperti baru bangun.' : hi.length ? 'Yang meleset diam saja. Yang benar bergerak.' : 'Tidak ada yang bergerak.', 3.6); return 3.6; }); if (G.satu) l.push([k.ok ? 'd_ok' : 'd_kurang', D0], .5); else if (h < 5) l.push([a + 't', saksi, o], .4, [k.ok ? 'd_ok' : 'd_kurang', D0], .5); if (h === 4 && !G.satu) l.push(['y_kode', saksi, o], .3); else l.push(['d_akhir', { x: -5.2, z: 1.4 }], .8);
    urut(l, () => gelap(() => { Kertas.tutup(); $('#sabar').innerHTML = ''; Malam.mulai(false); }, .9, .5));
  }

  /* ---------- tiap bingkai ---------- */
  function frame() {
    const h = G.hari; let yaw = 0, pitch = 0, fov = 74; kedipT -= dt; if (kedipT < 0) { kedipT = R(5, 16) / (1 + h * .3); S.kd = 1.1; } if (S.kd > 0) { S.kd -= dt; lampuF = 1 - .2 * Math.sin(clamp(1 - S.kd / 1.1, 0, 1) * PI) ** 2; } else lampuF = 1;
    if (S.sub === 'jalan') {
      if (mode === 'play') { berjalan(); for (const o of Kantor.orang) if (!o.sembunyi) { const d = dist(o.x, o.z, P.x, P.z); if (d < .42 && d > .01) { P.x = o.x + (P.x - o.x) / d * .42; P.z = o.z + (P.z - o.z) / d * .42; } } pakai(sasaran()); } info(`${Cerita.HARI[h - 1]}, ${Cerita.TGL[h - 1]} November\n${kasus().n} menunggu di ruang gambar.`); milik(Object.keys(G.hilang).length ? { indra: {}, w: null } : null);
      for (const o of Kantor.orang) { const d = dist(o.x, o.z, P.x, P.z), a = d < 3.6 ? clamp(wrap(Math.atan2(P.x - o.x, P.z - o.z) - o.ry), -1.15, 1.15) : 0; if (o.buta) { o.noleh += (a * .5 - o.noleh) * Math.min(1, dt * 1.2); continue; } o.noleh += (a - o.noleh) * Math.min(1, dt * 3); if (d < 2.6 && o.temu && !o.duduk) { const q = wrap(Math.atan2(P.x - o.x, P.z - o.z) - o.ry); if (Math.abs(q) > .9) o.ry += q * Math.min(1, dt * 2); } }
      for (const k of S.kosong) if (k.ke) k.noleh += (k.ke - k.noleh) * Math.min(1, dt * .9); mataPapan(); intip();
    } else {
      info(''); const d = S.dari; if (d && d.t < 1) { d.t = Math.min(1, d.t + dt / .9); const u = d.t * d.t * (3 - 2 * d.t); P.x = lerp(d.x, World.DUDUK.x, u); P.z = lerp(d.z, World.DUDUK.z, u); P.y = lerp(d.y, 1.24, u); P.yaw = d.yaw + wrap(World.DUDUK.yaw - d.yaw) * u; P.pitch = lerp(d.pitch, -.04, u); }
      S.k += ((S.sub === 'gambar' ? 1 : 0) - S.k) * Math.min(1, dt * 3); const ld = innerWidth > innerHeight; const bc = saksi && S.siapa === saksi && saksi.bicara > now; S.zm = (S.zm || 0) + ((bc ? 1 : 0) - (S.zm || 0)) * Math.min(1, dt * (bc ? 1.5 : .9)); fov = lerp(lerp(62, 44, S.zm), ld ? lerp(46, 31, S.zm) : lerp(56, 40, S.zm), S.k); const th = Math.tan(fov * PI / 360), tv = ld ? th : Math.min(.95, E.H / (2 * Math.max(1, E.foc))); yaw = (ld ? Math.atan(.54 * th * innerWidth / innerHeight) : 0) * S.k; pitch = (ld ? .015 : .03 - Math.atan(.58 * tv)) * S.k + S.zm * .03; prompt(''); const o = S.siapa; S.kaget = Math.max(0, (S.kaget || 0) - dt * .55); if (o) { const t = o === saksi ? ((S.dasar || 0) >= 7 ? .3 : S.dasar >= 5 ? .17 : S.dasar >= 3 ? .07 : 0) + S.kaget : 0; o.gemetar += (t - o.gemetar) * Math.min(1, dt * 6); o.noleh *= 1 - Math.min(1, dt * 2); o.tunduk = S.sub === 'gambar' && o.lirik < now && o.bicara < now && Math.sin(now * .31) > .2 ? .16 : 0; } for (const q of Kantor.orang) if (q !== o && dist(q.x, q.z, P.x, P.z) < 5) q.noleh += (clamp(wrap(Math.atan2(P.x - q.x, P.z - q.z) - q.ry), -1.1, 1.1) - q.noleh) * dt * 2;
      if (S.sub === 'gambar' && o === saksi && (S.dasar || 0) >= 4 && saksi.bicara < now) { S.resah = (S.resah ?? R(8, 13)) - dt; if (S.resah < 0) { S.resah = R(11, 18); if (Math.random() < .5) { Snd.fx.creak(Snd.once(saksi.x, .4, saksi.z, { ref: 1.4 }, 2), .1); bunyi('kursi saksi berderit', saksi.x, saksi.z, 1.8); } else { Snd.fx.breath(Snd.once(saksi.x, 1.25, saksi.z, { ref: 1.3 }, 2), .2); bunyi('napas saksi gemetar', saksi.x, saksi.z, 1.8); } } }
      if (S.sub === 'gambar' && h > 1 && Kertas.jadi.mata) { S.lt = (S.lt || 0) - dt; if (S.lt < 0) { S.lt = R(1.4, 4.5); const p = Math.random(); Kertas.lirik(p < .35 ? -1 : p < .5 ? 1 : 0, p < .6 ? 0 : .5); } }
      if (S.sub === 'gambar') { S.pt = (S.pt || R(30, 50)) - dt; if (S.pt < 0) { S.pt = R(45, 80); if (h < 5) { Snd.fx.thunder(R(.4, .9)); Kantor.petir(); } } }
    }
    Snd.setRoom(Kantor.akustik(false));
    Kantor.gambar({ siang: true, neon: true, fl: lampuF, yaw, pitch, fov, fade: kabur, goyang: S.sub === 'jalan' ? goyang() : 0, kosong: S.kosong });
    if (h < 5 || G.satu) Kantor.hujanSiang(S.sub === 'gambar' || S.sub === 'duduk');
    if (S.intip && S.intip.t > 0) { const k = S.intip; Rupa.tampil(k.x, k.z, k.ry, 'diam', now * 3 % 3, .75, { al: clamp(k.t * 3, 0, 1) }); }
  }
  /* sejak hari ketiga, mata di papan berpindah saat tidak dilihat */
  function mataPapan() { if (G.hari < 3) return; S.mt = (S.mt || 0) - dt; if (S.mt > 0) return; S.mt = .4; if (dist(P.x, P.z, World.PAPAN.x, World.PAPAN.z) > 6) return; const a = Math.abs(wrap(Math.atan2(World.PAPAN.x - P.x, -(World.PAPAN.z - P.z)) - P.yaw)); if (a < 1.35) return; const gx = P.x > World.PAPAN.x + .4 ? -1 : P.x < World.PAPAN.x - .4 ? 1 : 0; if (gx === S.gx) return; S.gx = gx; G.kasus.forEach((k, i) => Kantor.setLembar(i, k.w, { hapus: k.hapus, gx, gy: 0 })); }
  /* sekali saja, di ujung lorong */
  function intip() { const k = S.intip; if (!k || k.usai) return; if (!k.t) { if (kosongRuang() === 'Lorong utara' && Math.abs(P.x) < 10 && now - S.t0 > 6) { const ka = Math.sin(P.yaw) > 0; if (Math.abs(Math.sin(P.yaw)) < .9) return; k.x = ka ? 10.2 : -10.2; if (Math.abs(k.x - P.x) < 9) return; k.z = -2.1; k.ry = ka ? -PI / 2 : PI / 2; k.t = 1.5; Snd.duck(2.4); } } else { k.t -= dt; k.ry += dt * 1.25; if (k.t <= 0) { k.usai = 1; if (G.hari === 4) after(.6, () => say('Yanto? Ia berbelok, dan dari samping ia tidak ada.', 3.6)); } } }
  function bukuS() { if (S.sub !== 'jalan') return; const h = G.hari, k = G.kasus[h - 2]; buku(`<h3>Buku catatan</h3><p class="tg">${Cerita.HARI[h - 1]}, ${Cerita.TGL[h - 1]} November 1994</p><p class="tl">Saksi hari ini: ${kasus().n}, ${kasus().k}. Ruang gambar.</p>` + (k ? `<p>Gambar kemarin ${k.ok ? 'tepat' : 'meleset'}: ${k.tepat} dari 7 bagian cocok.</p>` : '') + (G.berkas.length < 4 ? `<p>Ada juru gambar sebelum kamu. Berkas mereka masih tersimpan di kantor ini, dan cuma bisa diambil malam hari: ${G.berkas.length} dari 4.</p>` : ''), [[-8, 1]]); }
  return { prolog, pagi, satu, frame, buku: bukuS, key: () => false, coretan, get S() { return S; }, get saksi() { return saksi; }, _putus: putus, _duduk: duduk };
})();
