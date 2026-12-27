/* JAMUAN - aturan main: gelombang gerakan, penilaian, tatapan, menelan, dan tindakan rahasia */
'use strict';
const GERAK = {
  tunduk: { nama: 'Tunduk', tombol: 'S', tahan: true }, suap: { nama: 'Suap', tombol: 'Spasi' }, minum: { nama: 'Minum', tombol: 'W' },
  tepuk: { nama: 'Tepuk', tombol: 'A' }, tawa: { nama: 'Tertawa', tombol: 'D' }, berdiri: { nama: 'Berdiri', tombol: 'Q' },
};
const SULIT = {
  santai: { nama: 'Santai', lebar: 1.55, batas: 16, rambat: 0, beda: .5, batasTelan: 11, sorot: true },
  biasa: { nama: 'Biasa', lebar: 1.2, batas: 12, rambat: 11, beda: 1, batasTelan: 9, sorot: false },
  kelam: { nama: 'Kelam', lebar: .88, batas: 9, rambat: 7, beda: 1.35, batasTelan: 6, sorot: false },
};
const MAKS_LENGAN = 3;

class Aturan {
  constructor() { this.isyarat = []; this.kenal = new Set(); this.reset(); }
  reset() {
    Object.assign(this, { ubahS: null, isyarat: [], telan: 0, lengan: 0, aktif: false, cermin: null, bekukan: null, tundukPemain: false, tMakan: -9, tRambat: 0, kelebihan: false, kosong: null, sedangTunduk: null, pilihTamu: null, catatan: null, bisik: null, aksi: null, uAksi: 0, tIntip: 0, tahanSuap: null, bantu: null, larang: null, cepat: 1, kurangiLebar: 0, skor: null, tirusendiri: 0, tundukKini: null, jumlahKelebihan: 0, larangSampai: 0, tahanGel: 0, tagih: 0, adegan: null, tubuh: null, tTubuh: 0, abaikan: null, tKetahuan: -9, jedaRambat: false, sunyiTatap: false, jendelaTunduk: false, pernah: this.pernah || {} });
    this.stat = { tepat: 0, telat: 0, salah: 0, telan: 0, puncak: 0, buang: 0, pindah: 0, kelebihan: 0 };
  }
  get S() { return this.ubahS || SULIT[G.kes]; }
  get mut() { return (typeof G !== 'undefined' && G.mut) || {}; }
  get lebar() { return Math.max(.48, this.S.lebar - this.kurangiLebar - (this.mut.mutPeka ? .16 : 0) + Math.min(.3, this.telan * .05)); }
  get jumlahTatap() { let n = 0; for (const t of K.tamu) if (t.ada && t.tatap) n++; return n; }
  get batas() { return Math.max(5, this.S.batas - (this.mut.mutSatu ? 2 : 0)); }
  get batasSunyi() { const b = this.batas; return this.mut.mutSatu ? Math.min(7, Math.max(4, b - 2)) : Math.min(10, Math.max(6, b - 2)); }
  get tahanSuapU() { return this.tahanSuap !== null ? jepit((K.waktu - this.tahanSuap) / .55) : 0; }
  get isyAktif() { const w = K.waktu, c = this.isyarat.find(q => q.status === 'tunggu' && q.jenis !== 'bangun' && w > q.t - .95 && w < q.t + q.lebar); return c ? c.jenis : ''; }
  /* ---------- adaptif: melacak gerakan yang terakhir gagal atau paling lama diragukan pemain ---------- */
  catatReaksi(jenis, status, ragu = 0) {
    if (typeof G === 'undefined' || !['suap', 'minum', 'tepuk', 'tawa', 'tunduk', 'berdiri'].includes(jenis)) return;
    if (!G.jejakGerak) G.jejakGerak = {};
    const j = G.jejakGerak[jenis] || (G.jejakGerak[jenis] = { salah: 0, telat: 0, ragu: 0, maksRagu: 0, wSalah: -99 });
    if (status === 'lewat' || status === 'salah' || status === 'dini') {
      j.salah++; j.wSalah = K.waktu; j.maksRagu = Math.max(j.maksRagu, 1); G.gerakLemah = jenis;
    } else if (status === 'telat') {
      j.telat++; j.ragu = Math.max(j.ragu, ragu); j.maksRagu = Math.max(j.maksRagu, ragu);
      const wL = G.gerakLemah && G.jejakGerak[G.gerakLemah] ? G.jejakGerak[G.gerakLemah].wSalah : -99;
      if (!G.gerakLemah || K.waktu - wL > 14) G.gerakLemah = jenis;
    } else if (status === 'tepat') {
      if (ragu > 0) { j.ragu = j.ragu ? campur(j.ragu, ragu, .45) : ragu; j.maksRagu = Math.max(j.maksRagu, ragu); }
      const adaGagal = Object.values(G.jejakGerak).some(x => x.salah > 0 || x.telat > 0);
      if (!adaGagal) {
        let terlama = null, maks = .28;
        for (const [k, v] of Object.entries(G.jejakGerak)) if (v.maksRagu > maks) { maks = v.maksRagu; terlama = k; }
        if (terlama) G.gerakLemah = terlama;
      }
    }
  }
  /* ---------- tatapan ---------- */
  jarakKursi(t) { return Math.hypot(t.x - P.x, t.z - P.z); }
  tambahTatap(n, sebab = '') {
    if (this.kelebihan || G.mode === 'akhir') return; n = Math.max(1, Math.round(n * this.S.beda));
    const c = K.tamu.filter(t => t.ada && !t.tatap && !t.hidup && !t.kebal).sort((a, b) => this.jarakKursi(a) - this.jarakKursi(b));
    for (let i = 0; i < n && i < c.length; i++) { const t = c[i]; J.nanti(i * .07 + Math.random() * .12, () => { if (!this.kelebihan) { t.tatap = 1; t.lajuKepala = 2.2 + Math.random() * 4.5; if (i === 0) { BUNYI.leher({ pos: t.kepala, keras: .9 }); UI.bunyi(n >= 3 ? 'beberapa leher berderak menoleh' : 'leher berderak menoleh', t.kepala, 1.8); } } }); }
    this.tRambat = 0; P.tegang = Math.min(1, P.tegang + .16 * n); this.sebab = sebab; UI.kilasTatap(n);
  }
  kurangTatap(n) { const c = K.tamu.filter(t => t.ada && t.tatap && !t.kebal).sort((a, b) => this.jarakKursi(b) - this.jarakKursi(a)); for (let i = 0; i < n && i < c.length; i++) { const t = c[i]; J.nanti(i * .1, () => { t.tatap = 0; t.lajuKepala = 0; }); } if (c.length && G.obCek) G.obCek('tenang'); }
  bersihTatap() { for (const t of K.tamu) { t.tatap = 0; t.lajuKepala = 0; t.pecah = 0; } }
  /* ---------- gelombang ----------
     Nyonya mendentingkan gelas, seorang tamu mulai, lalu gerakan menjalar kursi demi kursi. */
  gelombang(jenis, o = {}) {
    const kP = P.k, asal = o.asal === undefined ? 19 : o.asal, per = (o.per || .072) / this.cepat, mulai = K.waktu + (o.mulai === undefined ? .55 : o.mulai) / this.cepat;
    if (o.ting !== 0) { const p = N.kepalaDunia; const np = N.pose; N.pose = 'ting'; N.ting(); J.nanti(.09, () => BUNYI.ting({ pos: p, keras: .95 })); J.nanti(1.1, () => { if (N.pose === 'ting') N.pose = np === 'ting' ? 'ting' : np; }); UI.bunyi('denting gelas', p, 1.1); }
    const kapan = k => mulai + Math.abs(k - asal) * per;
    for (const t of K.tamu) { if (!t.ada || t.tolak) continue; const w = kapan(t.k) + (t.s === P.s ? 0 : .015); if (jenis === 'berdiri') K.gerak(t, o.duduk ? 'duduk' : 'berdiri', w); else K.gerak(t, jenis, w, { dur: o.dur || undefined }); }
    const c = { jenis, t: kapan(kP), status: 'tunggu', lebar: o.lebar || this.lebar, o, mulai }; this.isyarat.push(c); if (jenis === 'tunduk') this.sedangTunduk = c; this._bunyiGelombang(jenis, kapan, o, c);
    if (!this.kenal.has(jenis)) { c.baru = true; } UI.isyarat(c); return c;
  }
  _bunyiGelombang(jenis, kapan, o, c) {
    if (jenis === 'tepuk') { for (const t of K.tamu) if (t.ada && t.i % 3 === 0 && !t.tolak) J.nanti(Math.max(0, kapan(t.k) + .26 - K.waktu), () => BUNYI.tepuk({ pos: t.kepala, keras: .34 })); }
    else if (jenis === 'tawa') { const d = c.t - K.waktu, putus = G.hidangan > 2 || !!this.skor, habis = c.t + 2.2; if (putus) J.nanti(Math.max(0, habis - K.waktu), () => { if (G.senyap) return; G.senyap = .9; J.nanti(1, () => { if (G.senyap === .9) G.senyap = 0; }); }); for (const [kk, k, l] of [['tawa', 14, .55], ['tawa2', 7, .6], ['tawa', 1, .5]]) { const t = K.tamu.find(q => q.ada && Math.abs(q.k - k) < 2); if (t) J.nanti(Math.max(0, kapan(k) - K.waktu), () => BUNYI.main(kk, { pos: t.kepala.clone(), keras: l, dekat: 3, jauh: .6, laju: .94 + Math.random() * .12, lama: putus ? Math.max(.4, habis - K.waktu) : 2.3, potong: putus })); } UI.bunyi('semua tertawa bersamaan', null, 1.6, Math.max(0, d - .3)); }
    else if (jenis === 'berdiri') { J.nanti(Math.max(0, (kapan(10) - K.waktu)), () => BUNYI.main('kursi', { keras: .85 })); UI.bunyi('empat puluh kursi bergeser', null, 1.6, .6); }
    else if (jenis === 'tunduk') { for (const t of K.tamu) if (t.ada && t.i % 5 === 0) J.nanti(Math.max(0, kapan(t.k) - K.waktu), () => BUNYI.tunduk({ pos: t.kepala, keras: .5 })); }
  }
  /* akhir tundukan: kursi berderit dulu, lalu semua bangun */
  bangunkan(o = {}) {
    const mulai = K.waktu + (o.mulai || .62), per = .012; J.nanti(.04, () => { BUNYI.derit({ pos: K.tamu[8].kepala, keras: .9 }); UI.bunyi('kursi berderit — semua akan bangun', K.tamu[8].kepala, 1.5); }); for (const t of K.tamu) if (t.ada) K.gerak(t, 'bangun', mulai + (19 - t.k) * per + Math.random() * .1);
    const c = { jenis: 'bangun', t: mulai + .22, status: 'tunggu', lebar: this.lebar + .15, o }; this.isyarat.push(c); this.sedangTunduk = null; if (this.tundukKini) this.tundukKini.selesai = c; UI.isyarat(c); return c;
  }
  /* ---------- masukan pemain ---------- */
  tekan(jenis) {
    if (this.adegan) { this.adegan(jenis, true); return; }
    if (!this.aktif || this.kelebihan) return;
    if (this.bekukan) { if (jenis !== 'tunduk' || !P.tekanTunduk) this._langgarBeku(2); }
    if (this.abaikan && this.abaikan.j === jenis && K.waktu < this.abaikan.t) return; /* tubuhmu baru saja melakukannya sendiri */
    if (jenis === 'suap') { this.tahanSuap = K.waktu; return; }
    if (jenis === 'tunduk') { P.tekanTunduk = true; BUNYI.tunduk({ keras: .8 }); this._nilai('tunduk'); return; }
    if (jenis === 'berdiri') { P.mauBerdiri = !P.mauBerdiri; BUNYI.kursiGeser({ keras: .5 }); this._nilai('berdiri'); return; }
    if (P.tekanTunduk) return;
    T.main(jenis); if (jenis === 'tepuk') J.nanti(.12, () => BUNYI.tepuk({ keras: .7 })); if (jenis === 'tawa') BUNYI.tawaSendiri(); if (jenis === 'minum') { J.nanti(.5, () => BUNYI.minum({ keras: .5 })); const d = D.dataPiring(P.s, P.k); if (d) { d.gisi = Math.max(.15, d.gisi - .14); } }
    this._nilai(jenis);
  }
  lepas(jenis) {
    if (this.adegan) { this.adegan(jenis, false); return; }
    if (!this.aktif || this.kelebihan) { P.tekanTunduk = false; this.tahanSuap = null; return; }
    if (jenis === 'suap') { if (this.tahanSuap === null) return; const d = K.waktu - this.tahanSuap; this.tahanSuap = null; if (d < .55) this._suap(false); return; }
    if (jenis === 'tunduk') { if (!P.tekanTunduk) return; P.tekanTunduk = false; this.batalAksi(); this._lepasTunduk(); }
  }
  _suap(telan) {
    if (P.tekanTunduk) return; const d = D.dataPiring(P.s, P.k); T.main(telan ? 'telan' : 'suap'); BUNYI.suap({ keras: .8 }); if (d) { d.isi = Math.max(0, d.isi - .06); if (d.isi < .08) d.isi = 1; D._perluPiring = true; }
    if (telan) { J.nanti(.75, () => this.menelan(1)); }
    else { this.lengan++; if (this.lengan > MAKS_LENGAN) { this.lengan = MAKS_LENGAN; this.tambahTatap(2, 'nasi tumpah dari lengan bajumu'); UI.pikir('Lenganku penuh. Nasinya jatuh.', 2.4); BUNYI.salah(); } else if (this.lengan === MAKS_LENGAN) UI.pikir('Lengan bajuku penuh. Harus dibuang saat mereka menunduk.', 3); UI.lengan(); }
    const mata = telan ? null : this.pengawasTangan(); if (mata) this._ketahuan(mata);
    const c = this._cari('suap'); if (c) this._nilai('suap'); else if (this._cari()) this._nilai('suap'); else if (K.waktu - this.tMakan > 2.0) { this.tMakan = K.waktu; if (!telan) this.kurangTatap(1); if (this.cermin) this.cermin.tiru('suap'); }
  }
  /* siapa yang bisa melihat tanganmu: penatap dari dekat, atau Nyonya di belakang kursimu */
  pengawasTangan() { if (this.cermin || this.kebal || this.kelebihan || (G.hidangan < 2 && !this.skor)) return null; const rN = this.mut.mutPeka ? 2.55 : 2.1, rT = this.mut.mutPeka ? 2.75 : 2.05; if (this.nyonyaDekat(rN)) return N; return K.tamu.find(t => t.ada && t.tatap && !t.hidup && this.jarakKursi(t) < rT) || null; }
  _ketahuan(q) {
    if (K.waktu - this.tKetahuan < 2.4) return; this.tKetahuan = K.waktu; const ny = q === N; J.nanti(.35, () => { this.tambahTatap(ny ? 4 : 3, ny ? 'Nyonya melihat nasinya masuk ke lengan bajumu' : 'ada yang melihat nasinya masuk ke lengan bajumu'); BUNYI.salah(); UI.nilai('ketahuan'); }); this.stat.ketahuan = (this.stat.ketahuan || 0) + 1;
    if (!this.pernah.ketahuan) { this.pernah.ketahuan = 1; UI.bantuan('Yang menatapmu dari dekat juga melihat <b>tanganmu</b>. Selama diawasi, nasi yang disembunyikan akan ketahuan. Telan sungguhan, atau tenangkan mereka dulu.', 8); }
  }
  /* makin banyak menelan, makin banyak gerakan yang bukan milikmu lagi */
  milikMereka(j) { return this.telan >= ({ tepuk: 3, minum: 4, tawa: 5, suap: 6 }[j] || 99); }
  mauSendiri(d = 1.15) {
    const w = K.waktu; if (this.tubuh || w < this.tTubuh || P.tekanTunduk || this.kelebihan || P.transit || !this.aktif) return; const c = ['tepuk', 'minum', 'tawa', 'suap'].filter(j => this.milikMereka(j)); if (!c.length) return;
    this.tTubuh = w + 7; this.tubuh = { j: pilihAcak(c), t: w + d }; BUNYI.jantung(.8); if (!this.pernah.tubuh) { this.pernah.tubuh = 1; this.tubuh.t += 1.2; UI.bantuan('Tanganmu mau bergerak sendiri. <b>Tahan <kbd>E</kbd></b> untuk menggenggamnya.', 4); }
  }
  _sendiri(j) { this.abaikan = null; if (j === 'suap') { this.tahanSuap = null; this._suap(true); } else this.tekan(j); this.abaikan = { j, t: K.waktu + 1 }; this.sebab = 'tubuhmu menirukan mereka sendiri'; UI.nilai('sendiri'); if (!this._tahuTiru) { this._tahuTiru = true; UI.pikir('Aku tidak menyuruh tanganku melakukan itu.', 3.4); G.catat && G.catat('aturan', 'Tubuh ikut meniru', 'Karena sudah menelan beberapa suap, tanganku mulai menirukan gerakan mereka sendiri.'); } }
  menelan(n = 1, paksa = false) {
    this.telan += n; this.stat.telan += n; BUNYI.telan({ keras: 1 }); UI.bunyi(paksa ? 'kamu dipaksa menelan nasi' : 'kamu menelan suapan nasi', null, 1.8); if (!paksa) { this.kurangTatap(4); this.lengan = Math.max(0, this.lengan - 1); UI.lengan(); }
    G.telanPernah = true; const teks = ['Rasanya seperti nasi biasa. Hangat.', 'Tadi aku lapar? Aku tidak ingat.', 'Suara tonggeret jadi pelan sekali.', 'Tanganku. Warnanya kenapa begini?', 'Aku lupa datang ke sini mau apa.', 'Enak. Enak sekali.', 'Namaku siapa, ya?', 'Tambah.', 'Tambah.', 'Tambah.']; const ps = teks[Math.min(teks.length - 1, this.telan - 1)]; UI.pikir(ps, 3.4); if (this.telan === 1 || this.telan === 3 || this.telan === 5) G.catat && G.catat('rasa', 'Suapan ke-' + this.telan, ps);
    if (this.telan >= this.S.batasTelan) G.jadiTamu = true;
  }
  /* cari isyarat yang sedang terbuka */
  _cari(jenis) { const w = K.waktu; return this.isyarat.find(c => c.status === 'tunggu' && (!jenis || c.jenis === jenis) && c.jenis !== 'bangun' && w > c.t - .55 && w < c.t + c.lebar); }
  _nilai(jenis) {
    if (jenis === 'suap') { this.tMakan = K.waktu; } const w = K.waktu;
    if (this.cermin) { this.cermin.tiru(jenis); return; }
    const c = this._cari(jenis);
    if (c) { const d = w - c.t, ragu = jepit(d / Math.max(.1, c.lebar), 0, 1); this.kenal.add(jenis); if (d > c.lebar * .62) { c.status = 'telat'; this.stat.telat++; this.catatReaksi(jenis, 'telat', ragu); this.tambahTatap(1, 'kamu terlambat'); UI.nilai('telat'); } else { c.status = 'tepat'; this.stat.tepat++; this.catatReaksi(jenis, 'tepat', ragu); this.kurangTatap(2); UI.nilai('tepat'); if (this.skor) this.skor.tambah(); if (G.obCek) G.obCek('tiru', jenis); } if (jenis === 'tunduk') this.tundukKini = c; return; }
    const lain = this._cari(); if (lain) { this.stat.salah++; this.catatReaksi(lain.jenis, 'salah', 1); this.tambahTatap(3, `mereka ${this.kataKerja(lain.jenis)}, kamu ${this.kataKerja(jenis)}`); UI.nilai('salah'); BUNYI.salah(); return; }
    const nanti = this.isyarat.find(q => q.status === 'tunggu' && q.jenis === jenis && q.t > w); if (nanti) { nanti.status = 'dini'; this.stat.salah++; this.catatReaksi(jenis, 'dini', 1); this.tambahTatap(2, 'kamu bergerak lebih dulu'); UI.nilai('dini'); BUNYI.salah(); if (jenis === 'tunduk') this.tundukKini = nanti; return; }
    if (jenis === 'tunduk' && ((this.tundukKini && !this.tundukKini.selesai) || (this.sedangTunduk && w > this.sedangTunduk.t))) { this.tundukKini = this.tundukKini || this.sedangTunduk; return; } /* kembali menunduk, atau menyusul yang lain */
    if (jenis === 'berdiri' && this.bolehBerdiri) return;
    if (jenis !== 'suap') { this.stat.salah++; this.tambahTatap(jenis === 'tawa' || jenis === 'berdiri' ? 3 : 2, `tidak ada yang ${this.kataKerja(jenis)} selain kamu`); UI.nilai('salah'); BUNYI.salah(); }
  }
  kataKerja(j) { return { tunduk: 'menunduk', suap: 'menyuap', minum: 'minum', tepuk: 'bertepuk', tawa: 'tertawa', berdiri: 'berdiri', bangun: 'bangun' }[j] || j; }
  _lepasTunduk() {
    if (this.cermin) { this.cermin.tiru('bangun'); return; } const w = K.waktu, c = this.isyarat.find(q => q.jenis === 'bangun' && q.status === 'tunggu');
    if (c) { if (w > c.t - .5) { const d = w - c.t, ragu = jepit(d / Math.max(.1, c.lebar), 0, 1); if (d > c.lebar * .7) { c.status = 'telat'; this.stat.telat++; this.catatReaksi('tunduk', 'telat', ragu); this.tambahTatap(1, 'kamu bangun paling akhir'); UI.nilai('telat'); } else { c.status = 'tepat'; this.stat.tepat++; this.catatReaksi('tunduk', 'tepat', ragu); this.kurangTatap(1); UI.nilai('tepat'); if (this.skor) this.skor.tambah(); if (G.obCek) G.obCek('bangun'); } this.tundukKini = null; return; } }
    if (this.tundukKini && this.tundukKini.status !== 'lewat') { const dekatN = this.nyonyaDekat(); this.stat.salah++; this.catatReaksi('tunduk', 'salah', 1); this.tambahTatap(dekatN ? 6 : 3, 'kamu mengangkat kepala terlalu cepat'); UI.nilai('salah'); BUNYI.salah(); if (dekatN) this.ditegur(); }
  }
  nyonyaDekat(r = 2.1) { return N.ada && Math.hypot(N.pos.x - P.x, N.pos.z - P.z) < r; }
  ditegur() { if (this._tTegur && K.waktu - this._tTegur < 6) return; this._tTegur = K.waktu; BUNYI.main('h_kenapa', { pos: N.kepalaDunia.clone(), keras: 1, orang: 1, dekat: 1.2 }); UI.kata('Nyonya', 'Kenapa… tidak dimakan?', 2.8); }
  /* ---------- tindakan rahasia (hanya saat semua menunduk) ---------- */
  semuaTunduk() { let n = 0, m = 0; for (const t of K.tamu) if (t.ada) { m++; if (t.aksi && t.aksi.nama === 'tunduk' && t.pt > .25) n++; } return n > m * .7; }
  pilihanAksi() { if (G.tanganBawah && G.tanganBawah.visible) return null; if (this.tubuh && !P.tekanTunduk) return { id: 'genggam', nama: 'Genggam tanganmu', lama: .3, f: () => { this.tubuh = null; } }; if (this.bantu) return { id: 'bantu', nama: this.bantu.nama, lama: this.bantu.lama || .55, f: this.bantu.f }; if (this.pilihTamu) return this.pilihTamu; const tr = P.tekanTunduk || (this.cermin && this.semuaTunduk()); if (!tr) return null; if (this.catatan) return { id: 'baca', nama: 'Baca', lama: .8 }; if (this.bisik) return { id: 'bisik', nama: 'Berbisik', lama: 1.0 }; if (this.lengan > 0) return { id: 'buang', nama: 'Buang isi lengan', lama: 1.15 }; return null; }
  pilihanPindah() { if (!this.kosong) return null; const tr = this.cermin ? this.semuaTunduk() : P.tekanTunduk; return tr ? { id: 'pindah', nama: 'Pindah ke kursi kosong', lama: this.cermin ? .95 : 1.9 } : null; }
  get terlarang() { return K.waktu < (this.larangSampai || 0); }
  mulaiAksi(yang) { if (!this.aktif || this.kelebihan || P.transit || this.terlarang) return; const a = yang === 'F' ? this.pilihanPindah() : this.pilihanAksi(); if (!a) return; this.aksi = a; this.aksiTombol = yang; this.uAksi = 0; if (a.id === 'buang') { T.main('buang'); BUNYI.desir && BUNYI.desir(); UI.bunyi('nasi jatuh dari lengan baju', null, 1.5); } else if (a.id === 'pindah') T.main('pindah'); else if (a.id === 'baca') { T.main('baca'); BUNYI.kertas({ keras: .5 }); } else if (a.id === 'genggam') T.main('genggam'); }
  batalAksi() { if (this.aksi) { this.aksi = null; this.uAksi = 0; if (P.tekanTunduk) T.main('tunduk'); else T.main('meja'); UI.kemajuan(0); } }
  _jalanAksi(dt) {
    const a = this.aksi; if (!a) return; const masih = this.aksiTombol === 'F' ? this.pilihanPindah() : this.pilihanAksi(); if (!masih || masih.id !== a.id) { this.batalAksi(); return; }
    this.uAksi += dt; UI.kemajuan(this.uAksi / a.lama, a.nama);
    if (['buang', 'pindah', 'baca', 'bisik'].includes(a.id) && this.nyonyaDekat(1.95) && !this.cermin) { this.batalAksi(); this.larangSampai = K.waktu + 5; this.tambahTatap(4, 'Nyonya berdiri tepat di belakangmu'); BUNYI.salah(); this.ditegur(); return; }
    if (this.uAksi < a.lama) return; this.aksi = null; this.uAksi = 0; UI.kemajuan(0); if (P.tekanTunduk) T.main('tunduk'); else T.main('meja');
    if (a.id === 'buang') { this.lengan = 0; this.stat.buang++; UI.lengan(); if (G.obCek) G.obCek('tundukAksi'); if (this.padaBuang) this.padaBuang(); else { BUNYI.suap({ keras: .5 }); J.nanti(.5, () => BUNYI.main('kunyah', { pos: new V3(P.x + Math.sin(P.yawBadan) * .5, .2, P.z + Math.cos(P.yawBadan) * .5), keras: .55, lama: 1.6 })); UI.bunyi('sesuatu mengunyah di bawah meja', null, 2, .5); } }
    else if (a.id === 'pindah') this.pindah(this.kosong);
    else if (a.id === 'baca') { const c = this.catatan; this.catatan = null; G.dapatPetunjuk(c); if (G.obCek) G.obCek('tundukAksi'); }
    else if (a.id === 'bisik') { const f = this.bisik; this.bisik = null; f(); }
    else if (a.f) a.f();
  }
  /* pindah kursi: tamu yang tadi duduk di sana akan muncul di kursi lamamu */
  pindah(ks) {
    const lama = { s: P.s, k: P.k }, t = ks.tamu; this.kosong = null; this.stat.pindah++; const x0 = P.x, z0 = P.z, y0 = P.yawBadan; P.s = ks.s; P.k = ks.k; const tj = P.letak(ks.s, ks.k); P.transit = { u: 0, lama: 1.15, x0, z0, y0, x1: tj.x, z1: tj.z, y1: tj.yaw }; BUNYI.kursiGeser({ keras: .4 }); for (let i = 0; i < 4; i++) J.nanti(.15 + i * .2, () => BUNYI.langkah({ keras: .5 }));
    if (t) { K.pindahkan(t, lama.s, lama.k); J.nanti(1.0, () => { t.ada = true; t.tatap = 0; t.aksi = this.cermin ? null : { nama: 'tunduk', t0: K.waktu, dur: 9999 }; }); }
    G.kursi = { s: P.s, k: P.k }; J.nanti(1.2, () => D.kartuKe(P)); UI.pikir(ks.pesan || 'Lebih dekat ke Nara.', 2.6); if (this.padaPindah) this.padaPindah(ks);
  }
  tawarkan(s, k, pesan) { if (P.s === s && P.k === k) return null; const t = K.diKursi(s, k); if (t) { if (t.nama) return null; t.ada = false; t.tatap = 0; } else { const h = K.tamu.find(q => !q.ada && q.s === s && q.k === k); if (!h) return null; this.kosong = { s, k, tamu: h, pesan }; return this.kosong; } this.kosong = { s, k, tamu: t, pesan }; return this.kosong; }
  tarikTawaran() { const c = this.kosong; this.kosong = null; if (c && c.tamu && !c.tamu.ada) c.tamu.ada = true; }
  /* ---------- saat semua membeku ---------- */
  mulaiBeku() { this.bekukan = { t: K.waktu + .7, tLanggar: 0 }; for (const t of K.tamu) if (!t.hidup) t.beku = true; else t.diam = true; K.makanSebelum = K.makan; K.makan = false; }
  akhiriBeku() { this.bekukan = null; for (const t of K.tamu) { t.beku = false; t.diam = false; } K.makan = true; }
  _langgarBeku(n) { const b = this.bekukan; if (!b || K.waktu < b.t || K.waktu - b.tLanggar < .8) return; b.tLanggar = K.waktu; this.stat.salah++; this.tambahTatap(n, 'semua diam, kamu bergerak'); UI.nilai('salah'); BUNYI.salah(); for (const t of K.tamu) if (t.tatap) t.beku = false; }
  gerakMata(rad, dt) { if (this.bekukan && K.waktu > this.bekukan.t && rad / Math.max(dt, .001) > .85) { this.bekukan.a = (this.bekukan.a || 0) + dt; if (this.bekukan.a > .14) { this.bekukan.a = 0; this._langgarBeku(2); } } }
  /* ---------- tiap langkah ---------- */
  langkah(dt) {
    const w = K.waktu; if (!this.aktif) { return; }
    if (this.tahanSuap !== null && w - this.tahanSuap >= .55) { this.tahanSuap = null; this._suap(true); }
    for (const c of this.isyarat) if (c.status === 'tunggu' && w > c.t + c.lebar) {
      if (c.jenis === 'tunduk' && P.tekanTunduk) { c.status = 'tepat'; this.tundukKini = c; continue; }
      if (c.jenis === 'bangun') { if (!P.tekanTunduk) { c.status = 'tepat'; continue; } c.status = 'lewat'; this.stat.salah++; this.catatReaksi('tunduk', 'lewat', 1); this.tambahTatap(3, 'semua sudah bangun, kamu masih menunduk'); UI.nilai('lewat'); BUNYI.salah(); this.tundukKini = null; continue; }
      c.status = 'lewat'; this.stat.salah++; this.catatReaksi(c.jenis, 'lewat', 1); this.tambahTatap(3, `semua ${this.kataKerja(c.jenis)}, kamu tidak`); UI.nilai('lewat'); BUNYI.salah(); if (this.skor) this.skor.putus(); if (c.jenis === 'tunduk') this.tundukKini = null;
    }
    /* tubuh yang sudah terlalu banyak menelan ikut bergerak dengan sendirinya */
    if (this.telan >= 3 && !this.cermin && !this.bekukan) for (const c of this.isyarat) if (c.status === 'tunggu' && !c.dicoba && w > c.t + .12) { c.dicoba = true; if (this.milikMereka(c.jenis) && !P.tekanTunduk && !P.transit && this.tahanSuap === null) this._sendiri(c.jenis); }
    if (this.tubuh && w > this.tubuh.t) { const b = this.tubuh; this.tubuh = null; if (this.aksi && this.aksi.id === 'genggam') this.batalAksi(); if (!P.tekanTunduk && !P.transit && !this.bekukan) this._sendiri(b.j); }
    /* yang menatap dari dekat menunduk sedikit: ia melihat tanganmu */
    K.titikTangan = !this.cermin && (this.tagih || this.isyarat.some(c => c.status === 'tunggu' && c.jenis === 'suap')) ? P.titikTangan : null;
    if (this.isyarat.length > 24) this.isyarat = this.isyarat.filter(c => c.status === 'tunggu' || w - c.t < 6);
    /* jendela tunduk: saat 40 tamu menunduk bersamaan, ada celah singkat untuk bertindak atau mengintip */
    const semuaT = this.semuaTunduk();
    this.jendelaTunduk = !!(P.tekanTunduk && P.tunduk > .78 && semuaT && !this.cermin && !this.nyonyaDekat(2.1));
    /* mengintip saat menunduk: sekilas masih mungkin, terlalu lama ketahuan (lebih ketat dengan mutKetat) */
    const batasPitch = this.mut.mutKetat ? -.62 : -.50;
    if (P.tekanTunduk && P.tunduk > .85 && !this.cermin && this.tundukKini && P.pitchMata > batasPitch) { this.tIntip += dt; if (this.tIntip > .12 && G.obCek) G.obCek('intip'); const bIntip = this.mut.mutKetat ? (this.nyonyaDekat() ? .24 : .40) : (this.nyonyaDekat() ? .55 : .95); if (this.tIntip > .32) P.tegang = Math.min(1, P.tegang + dt * .24); if (this.tIntip > bIntip) { this.tIntip = 0; this.tambahTatap(this.nyonyaDekat() ? 4 : 1, 'kamu mengintip terlalu lama'); UI.nilai('salah'); if (this.nyonyaDekat()) this.ditegur(); } } else this.tIntip = Math.max(0, this.tIntip - dt * 1.4);
    /* kecurigaan menular bila dibiarkan (lebih cepat dengan mutPeka) */
    const rbt = this.mut.mutPeka ? Math.max(4, (this.S.rambat || 14) * .72) : this.S.rambat;
    if (rbt && !this.bekukan && !this.cermin && !this.jedaRambat) { const n = this.jumlahTatap; if (n >= 3) { this.tRambat += dt; if (this.tRambat > rbt) { this.tRambat = 0; this.tambahTatap(1, 'bisik-bisik menular'); } } else this.tRambat = 0; }
    if (this.cermin) this.cermin.langkah(dt); this._jalanAksi(dt); const n = this.jumlahTatap;
    K.tekananTatap = jepit((n - 2) / Math.max(1, this.batas - 2), 0, 1);
    if (n >= this.batasSunyi && !this.sunyiTatap && !this.kelebihan && G.mode === 'main') { this.sunyiTatap = true; BUNYI.serempakHenti(); UI.bunyi('suara makan berhenti total', null, 2.8); G.catat && G.catat('bunyi', 'Meja mendadak senyap', 'Begitu banyak kepala menoleh kepadamu. Bunyi piring dan kunyahan lenyap seketika.'); }
    else if (n < Math.max(3, this.batasSunyi - 2)) this.sunyiTatap = false;
    if (!this.kelebihan) this.stat.puncak = Math.max(this.stat.puncak, Math.min(n, this.batas)); if (n >= this.batas && !this.kelebihan && !this.kebal) G.kelebihan();
    if (G.jadiTamu && !this.kelebihan && G.mode === 'main') { G.jadiTamu = false; G.akhir('tamu41'); }
  }
}
