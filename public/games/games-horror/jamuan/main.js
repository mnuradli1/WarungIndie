/* JAMUAN - pemain, kendali, antarmuka, simpanan, dan putaran utama */
'use strict';
const URL_UJI = new URLSearchParams(location.search).has('uji');
/* HP atau tablet dikenali dari penunjuk utamanya: jari, bukan tetikus. Dipakai untuk memilih grafis ringan dan tampilan awal.
   Tombol di layar sendiri mengikuti apa yang sedang dipakai: disentuh muncul, papan ketik atau tetikus menghilang. */
const HP = matchMedia('(pointer: coarse)').matches || URL_UJI && new URLSearchParams(location.search).has('sentuh');
const disentuh = () => KENDALI.alat === 'sentuh';
let R3, ADEGAN, KAM, D, K, N, T, PS, P, A, J, JS;

/* ---------- simpanan ---------- */
const GUDANG = (() => {
  const mem = Object.create(null);
  return {
    ambil(k, d) {
      const kl = 'jamuan_' + k;
      try { const v = localStorage.getItem(kl); if (v) return Object.assign(d, JSON.parse(v)); } catch (e) { /* penyimpanan diblokir: pakai memori sesi */ }
      if (mem[kl]) try { return Object.assign(d, JSON.parse(mem[kl])); } catch (e) { /* */ }
      return d;
    },
    simpan(k, v) {
      const kl = 'jamuan_' + k, s = JSON.stringify(v);
      mem[kl] = s;
      try { localStorage.setItem(kl, s); } catch (e) { /* penyimpanan ditutup/penuh: tetap tersimpan di memori sesi */ }
    },
  };
})();
const ATUR = GUDANG.ambil('atur', { suara: 80, peka: 50, terang: 50, mutu: 'otomatis', pasca: true, ukuranTeks: 'sedang', tigaD: true, teks: true, lembut: false, guncang: 100, petunjuk: 'otomatis', hitung: 'otomatis', tekan: false, balikY: false, getar: true, tegak: false });
Object.defineProperty(ATUR, 'goyang', { get() { return this.guncang > 0; }, set(v) { this.guncang = typeof v === 'number' ? jepit(v, 0, 100) : (v ? 100 : 0); }, enumerable: false, configurable: true });
const terapUkuranTeks = () => { document.documentElement.dataset.teks = ATUR.ukuranTeks || 'sedang'; };
terapUkuranTeks();

/* kode tanggal lokal YYYYMMDD & benih deterministik untuk Jamuan Harian */
function kodeHarian(tgl = new Date()) {
  const y = tgl.getFullYear(), m = String(tgl.getMonth() + 1).padStart(2, '0'), d = String(tgl.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}
function bijiHarian(kode) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < kode.length; i++) { h ^= kode.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
/* pemeriksaan baca-saja lintas gim (Dalang Terakhir & Sketsa) untuk selipan arsip */
function cekLintasGim() {
  const ada = k => {
    try {
      const r = localStorage.getItem(k); if (!r) return false;
      const p = JSON.parse(r);
      if (Array.isArray(p)) return p.length > 0;
      if (p && typeof p === 'object') return Object.keys(p).length > 0;
      return !!p;
    } catch (e) { return false; }
  };
  return { dalang: ada('dt_akhir'), sketsa: ada('sk_tamat') };
}
function teksLintasGim() {
  const l = cekLintasGim();
  if (l.dalang && l.sketsa) return 'Di lipatan surat Nara terselip catatan kelir dan goresan pensil lama: “Di mana pun panggung atau buku gambar ditutup, ada empat puluh kursi yang selalu menunggu satu tamu lagi.”';
  if (l.dalang) return 'Di lipatan surat Nara tertulis coretan samar soal panggung bayangan: “Empat puluh kursi yang selalu menunggu satu tamu lagi — bahkan yang duduk di balik kelir pun pernah dihitungnya.”';
  if (l.sketsa) return 'Di pinggir surat Nara ada goresan pensil tipis yang bukan tulisannya: “Empat puluh kursi yang selalu menunggu satu tamu lagi, dengan wajah-wajah yang digambar ulang setiap siang.”';
  return '';
}
const MUT_NAMA = { mutKetat: 'Tanpa Jendela Intip', mutSatu: 'Satu Tatapan Berlebih', mutPeka: 'Tamu Lebih Peka' };
const OB_TEKS = [
  '',
  'Amati tamu di depanmu lalu tirukan gerakannya',
  'Saat semua menunduk, kamu punya 3 detik untuk mengintip atau mencari adikmu',
  'Jangan biarkan sepuluh kepala menoleh bersamaan',
];

/* ---------- pemain ---------- */
class Pemain {
  constructor() { Object.assign(this, { x: 0, z: 8.58, bx: 0, bz: 8.58, s: 0, k: -1, yawBadan: PI, yaw: 0, pitch: -.1, berdiri: 0, mauBerdiri: false, tunduk: 0, tekanTunduk: false, tegang: 0, pucat: 0, gemetar: 0, transit: null, jalan: false, bekuJalan: false, hadapSasar: null, kelopak: 0, kelopakSasar: 0, titikTangan: new V3(), tujuLihat: null, cine: null, langkahKaki: 0, vx: 0, vz: 0, _t: false, _ap: null, _ps: 0, w: 0, _bank: 0, _fovOff: 0, _sr: { y: 0, vy: 0, p: 0, vp: 0, r: 0, vr: 0, ly: 0, vly: 0, lp: 0, vlp: 0, yaw: 0, pitch: -.1, init: false } }); }
  hentakPostur(dp = 0, dy = 0, dr = 0) {
    const s = this._sr; if (!s) return;
    const k = (ATUR.guncang / 100) * (ATUR.lembut ? .42 : 1);
    if (k <= 0) return;
    s.vp += dp * k; s.vy += dy * k; s.vr += dr * k;
  }
  get pitchMata() { return this.pitch; }
  letak(s, k) { return s === 0 ? { x: 0, z: 8.58, yaw: PI } : { x: s * .985, z: 7.6 - k * .8, yaw: -s * PI / 2 }; }
  dudukDi(s, k) { const t = K.tamu.find(q => q.s === s && q.k === k); if (t) K.pindahkan(t, 0, -1); const l = this.letak(s, k); Object.assign(this, { s, k, x: l.x, z: l.z, yawBadan: l.yaw, yaw: sudutPendek(l.yaw + PI), pitch: -.12, jalan: false, berdiri: 0, mauBerdiri: false, transit: null, cine: null, hadapSasar: null, tujuLihat: null, tekanTunduk: false }); G.kursi = { s, k }; D.kartuKe(this); this.bawah = null; }
  mulaiJalan(x, z, yaw) { Object.assign(this, { x, z, yaw, pitch: -.02, jalan: true, berdiri: 1, mauBerdiri: true, bekuJalan: false, transit: null, cine: null, tunduk: 0, tekanTunduk: false, tegang: 0 }); }
  putar(dx, dy) { if (this.cine) return; this.yaw = sudutPendek(this.yaw - dx); this.pitch = jepit(this.pitch - dy, -1.36, 1.05); if (!this.jalan && !this.bawah) { const d = sudutPendek(this.yaw - this.yawBadan - PI); this.yaw = sudutPendek(this.yawBadan + PI + jepit(d, -2.35, 2.35)); } }
  lihatKe(x, y, z, lama = .6) { const o = this.bawah ? KAM.position : { x: this.bx, z: this.bz }, dx = x - o.x, dz = z - o.z; this.tujuLihat = { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(y - KAM.position.y, Math.hypot(dx, dz)), u: 0, lama, y0: this.yaw, p0: this.pitch }; }
  sorot(p, l, lama) { this.cine = { p: new V3(p.x, p.y, p.z), l: new V3(l.x, l.y, l.z), u: 0, lama, p0: KAM.position.clone(), l0: new V3(0, 0, -1).applyQuaternion(KAM.quaternion).multiplyScalar(2).add(KAM.position) }; }
  langkah(dt) {
    this.w += dt; const w = this.w;
    if (this.jalan) this._jalan(dt);
    if (this.transit) { const t = this.transit; t.u = Math.min(1, t.u + dt / t.lama); const e = halus(0, 1, t.u); this.x = campur(t.x0, t.x1, e); this.z = campur(t.z0, t.z1, e); this.yawBadan = t.y0 + sudutPendek(t.y1 - t.y0) * halus(.35, 1, t.u); this.yaw = sudutPendek(this.yaw + sudutPendek(this.yawBadan + PI - this.yaw) * (1 - Math.exp(-9 * dt))); if (t.u >= 1) { this.x = t.x1; this.z = t.z1; this.yawBadan = t.y1; this.transit = null; this.pitch = this.tekanTunduk ? -1.0 : -.12; } }
    else if (!this.jalan) { const l = this.letak(this.s, this.k); const s = this.hadapSasar !== null ? this.hadapSasar : l.yaw; const d = sudutPendek(s - this.yawBadan); if (Math.abs(d) > .001) this.yawBadan += d * (1 - Math.exp(-4 * dt)); }
    this.berdiri = dekati(this.berdiri, this.mauBerdiri || this.jalan ? 1 : 0, 6, dt); this.tunduk = dekati(this.tunduk, this.tekanTunduk ? 1 : 0, this.tekanTunduk ? 7 : 9, dt);
    if (this.tekanTunduk !== this._t) { this._t = this.tekanTunduk; if (this._t) { this._ps = Math.max(this.pitch, -.35); this._ap = { ke: -1.03, u: 0 }; T.main('tunduk'); } else { this._ap = { ke: this._ps, u: 0 }; if (T.pose === 'tunduk') T.main('meja'); } }
    if (this._ap) { this._ap.u += dt; this.pitch = dekati(this.pitch, this._ap.ke, this._ap.u < 0 ? 9 : 13, dt); if (this._ap.u > .42) this._ap = null; }
    if (this.tujuLihat) { const t = this.tujuLihat; t.u = Math.min(1, t.u + dt / t.lama); const e = halus(0, 1, t.u); this.yaw = sudutPendek(t.y0 + sudutPendek(t.yaw - t.y0) * e); this.pitch = campur(t.p0, t.pitch, e); if (t.u >= 1) this.tujuLihat = null; }
    const n = A.jumlahTatap / A.batas; this.tegang = dekati(this.tegang, jepit(n * .8 + (A.nyonyaDekat(2.2) ? .22 : 0)), .55, dt); this.gemetar = this.tegang * 1.2 + (A.tubuh ? 3.4 : 0); this.pucat = dekati(this.pucat, jepit(A.telan / A.S.batasTelan), 1, dt); this.kelopak = dekati(this.kelopak, this.kelopakSasar, this.kelopakSasar ? 16 : 6, dt);
    const fx = Math.sin(this.yawBadan), fz = Math.cos(this.yawBadan), b = this.jalan ? 0 : this.berdiri; const yb = !this.jalan && !this.transit && this.hadapSasar !== null ? this.letak(this.s, this.k).yaw : this.yawBadan; this.mx = dekati(this.mx || 0, -Math.sin(yb) * .34 * b, 9, dt); this.mz = dekati(this.mz || 0, -Math.cos(yb) * .34 * b, 9, dt); if (this.jalan) this.mx = this.mz = 0; this.bx = this.x + this.mx; this.bz = this.z + this.mz; this.titikTangan.set(this.bx + fx * .32, .82, this.bz + fz * .32);
    /* pegas postur & napas (orde-2 teredam kritis, selaras tegang & telan, patuh ATUR.guncang/lembut) */
    const skG = (ATUR.guncang / 100) * (ATUR.lembut ? .45 : 1), hdt = Math.min(dt, .05), sr = this._sr;
    if (!sr.init) { sr.yaw = this.yaw; sr.pitch = this.pitch; sr.init = true; }
    const dYaw = jepit(sudutPendek(this.yaw - sr.yaw), -.35, .35), dPitch = jepit(this.pitch - sr.pitch, -.28, .28);
    sr.yaw = this.yaw; sr.pitch = this.pitch;
    const tly = jepit(dYaw / Math.max(.008, hdt) * .022, -.09, .09) * skG;
    const tlp = jepit(dPitch / Math.max(.008, hdt) * .018, -.07, .07) * skG;
    const kP = 92, dP = 18.5, kL = 118, dL = 20.5;
    sr.vy += (-sr.y * kP - sr.vy * dP) * hdt; sr.y = jepit(sr.y + sr.vy * hdt, -.035, .035);
    sr.vp += (-sr.p * kP - sr.vp * dP) * hdt; sr.p = jepit(sr.p + sr.vp * hdt, -.06, .06);
    sr.vr += (-sr.r * kP - sr.vr * dP) * hdt; sr.r = jepit(sr.r + sr.vr * hdt, -.05, .05);
    sr.vly += ((tly - sr.ly) * kL - sr.vly * dL) * hdt; sr.ly = jepit(sr.ly + sr.vly * hdt, -.12, .12);
    sr.vlp += ((tlp - sr.lp) * kL - sr.vlp * dL) * hdt; sr.lp = jepit(sr.lp + sr.vlp * hdt, -.10, .10);
    /* kamera: strafe banking saat berjalan + napas FOV & postur meja */
    const strafeT = this.jalan && !this.bekuJalan ? jepit(KENDALI.gerakX, -1, 1) * -.0192 * skG : 0;
    this._bank = dekati(this._bank || 0, strafeT, 8.5, hdt);
    const c = KAM; if (this.cine) { const q = this.cine; q.u = Math.min(1, q.u + dt / Math.max(.01, q.lama)); const e = halus(0, 1, q.u); c.position.lerpVectors(q.p0, q.p, e); const l = Pemain._l || (Pemain._l = new V3()); l.lerpVectors(q.l0, q.l, e); c.lookAt(l); this._fovOff = dekati(this._fovOff || 0, 0, 5, hdt); }
    else if (this.bawah) { const q = this.bawah; q.u = dekati(q.u, q.naik ? 0 : 1, 5, dt); c.position.set(campur(this.bx, q.x, q.u), campur(1.1, .40, q.u) + Math.sin(w * 1.7) * .004 * (ATUR.guncang / 100), campur(this.bz, q.z, q.u)); c.rotation.set(this.pitch, this.yaw, Math.sin(w * .8) * .01 * skG, 'YXZ'); this._fovOff = dekati(this._fovOff || 0, -1.2 * skG, 4.5, hdt); if (q.naik && q.u < .06) { this.bawah = null; } }
    else {
      const lajuNapas = 1.38 + this.tegang * 1.55;
      const ampNapas = (.0036 + this.tegang * .0038 + Math.min(A.telan, 6) * .00045) * skG;
      const napasY = Math.sin(w * lajuNapas) * ampNapas;
      const napasP = Math.cos(w * lajuNapas) * (.0026 + this.tegang * .0042) * skG;
      const napasR = Math.sin(w * (.58 + this.tegang * .52)) * (.0038 + this.tegang * .0048 + Math.min(A.telan, 6) * .0008) * skG;
      const beratTelan = Math.min(A.telan, 6) * .0045 * (1 - this.berdiri) * (this.jalan ? 0 : 1);
      let y = campur(1.16, 1.57, this.berdiri) - this.tunduk * .16 - beratTelan; let maju = .03 + this.tunduk * .15; if (this.transit) { const m = Math.sin(this.transit.u * PI); y -= m * (this.transit.y0 !== this.transit.y1 ? .74 : .22); }
      const gc = G.goyang * ATUR.guncang / 100 * (ATUR.lembut ? .4 : 1), gm = this.gemetar * ATUR.guncang / 100; const lk = this.jalan ? Math.sin(this.langkahKaki * PI) : 0;
      c.position.set(this.bx + fx * maju * (this.jalan ? 0 : 1) + Math.sin(w * 41) * .012 * gc, y + napasY + sr.y + Math.abs(lk) * .028 * (ATUR.guncang > 0 ? 1 : 0) + Math.sin(w * 53) * .014 * gc, this.bz + fz * maju * (this.jalan ? 0 : 1));
      c.rotation.set(this.pitch + napasP + sr.p + Math.sin(w * 37) * .012 * gc + Math.sin(w * 23) * .0012 * gm, this.yaw + Math.sin(w * 31) * .012 * gc, this._bank + sr.r + napasR + Math.sin(w * 29) * .02 * gc + lk * .004 * skG, 'YXZ');
      const lajuJ = this.jalan ? Math.min(1, Math.hypot(this.vx, this.vz) / 2.05) : 0;
      const fovT = (lajuJ * .95 - this.tegang * 2.35 - Math.min(A.telan, 6) * .22 + (ATUR.guncang > 0 && !ATUR.lembut ? Math.sin(w * lajuNapas) * (.18 + this.tegang * .42) : 0)) * (ATUR.lembut ? .5 : 1);
      this._fovOff = dekati(this._fovOff || 0, fovT, 4.2, hdt);
    }
    if (c._baseFov) {
      const fSasar = jepit(c._baseFov + (this._fovOff || 0), 48, 86);
      if (Math.abs(c.fov - fSasar) > .025) { c.fov = fSasar; c.updateProjectionMatrix(); }
    }
    c.updateMatrixWorld(); if (!this.cine) K.targetPemain.set(c.position.x, c.position.y - .03, c.position.z);
  }
  _jalan(dt) {
    let mx = KENDALI.gerakX, mz = KENDALI.gerakZ; if (this.bekuJalan) mx = mz = 0; const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; } const s = Math.sin(this.yaw), c = Math.cos(this.yaw), v = 2.05; const tx = (mx * c + mz * s) * v, tz = (-mx * s + mz * c) * v; this.vx = dekati(this.vx, tx, 9, dt); this.vz = dekati(this.vz, tz, 9, dt); let x = this.x + this.vx * dt, z = this.z + this.vz * dt;
    x = jepit(x, -5.9, 6.1); z = jepit(z, -13.3, 20); /* meja beserta kursinya */ const L = 1.55, a = -8.7, b = 9.15; if (Math.abs(x) < L && z > a && z < b) { const dx = L - Math.abs(x), dz = Math.min(z - a, b - z); if (dx < dz) x = Math.sign(x || 1) * L; else z = z - a < b - z ? a : b; } if (N.ada) { const dx = x - N.pos.x, dz = z - N.pos.z, d = Math.hypot(dx, dz); if (d < .7) { x = N.pos.x + dx / d * .7; z = N.pos.z + dz / d * .7; } }
    const g = Math.hypot(x - this.x, z - this.z); this.x = x; this.z = z; const q = this.langkahKaki; this.langkahKaki += g / .72; if (Math.floor(q) !== Math.floor(this.langkahKaki)) BUNYI.langkah({ keras: .55 }); this.yawBadan = this.yaw + PI;
  }
}

/* ---------- kendali ---------- */
const KENDALI = {
  gerakX: 0, gerakZ: 0, tekan: new Set(), kunci: false, alat: HP ? 'sentuh' : 'papan',
  peta: { KeyS: 'tunduk', Space: 'suap', KeyW: 'minum', KeyA: 'tepuk', KeyD: 'tawa', KeyQ: 'berdiri' },
  ganti(a) {
    if (this.alat === a) return; const dulu = this.alat; this.alat = a; document.body.dataset.alat = a; UI.segarkanTombol(); $('sentuh').classList.toggle('on', a === 'sentuh' && (G.sedangMain || G.mode === 'akhir'));
    if (dulu === 'sentuh') { this.stik.x = this.stik.y = 0; $('kenop').style.transform = ''; for (const b of document.querySelectorAll('.ts.tkn')) b.classList.remove('tkn'); }
    if (a === 'sentuh' && document.pointerLockElement) { G.abaikanKunci = true; document.exitPointerLock(); setTimeout(() => { G.abaikanKunci = false; }, 300); }
  },
  turun(j) { if (P.jalan) return; if (j === 'tunduk' && ATUR.tekan) { if (P.tekanTunduk) { A.lepas('tunduk'); return; } } if (this.tekan.has(j)) return; this.tekan.add(j); const im = { suap: [-.16, -.05, .04], minum: [.14, .035, -.05], tepuk: [-.09, .05, .09], tawa: [.18, .06, .06], tunduk: [-.32, -.12, 0], berdiri: [.12, .08, 0] }[j]; if (im && P.hentakPostur) P.hentakPostur(...im); A.tekan(j); },
  naik(j) { this.tekan.delete(j); if (j === 'tunduk' && ATUR.tekan) return; if (P.jalan) return; A.lepas(j); },
  aksiTurun(k) { if (P.jalan || P.bawah || G.aksiAdegan) { G.tahanE = k === 'E'; return; } A.mulaiAksi(k); this.tahanAksi = k; }, aksiNaik(k) { if (k === 'E') G.tahanE = false; if (this.tahanAksi === k) { this.tahanAksi = null; A.batalAksi(); } },
  lepasSemua() { for (const j of [...this.tekan]) this.naik(j); this.tekan.clear(); if (P && P.tekanTunduk) A.lepas('tunduk'); this.wasd = {}; this.pad = {}; this.stik.x = this.stik.y = 0; this.gerakX = this.gerakZ = 0; if ($('kenop')) $('kenop').style.transform = ''; for (const b of document.querySelectorAll('.ts.tkn')) b.classList.remove('tkn'); if (this._lepasSentuh) this._lepasSentuh(); hentiGetarPad(); G.tahanE = false; this.tahanAksi = null; if (A) A.batalAksi(); }, wasd: {}, stik: { x: 0, y: 0 }, pad: {},
  judulPergi() { if (G.sedangMain || G.mode === 'jeda') return G.hidangan === 5 ? 'Mereka menunggumu bergerak.' : (A && A.jumlahTatap >= 6 ? 'Semua kepala menoleh padamu.' : 'Empat puluh kepala menoleh.'); return 'Jamuan — kursimu masih kosong.'; },
  pasang() {
    addEventListener('keydown', e => {
      if (e.target.matches && e.target.matches('input,select')) return; if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && G.sedangMain) e.preventDefault(); if (e.repeat) return; if (this.peta[e.code] || /^(Key[EFCP]|Arrow\w+|Escape|Tab|Enter|Digit[1-3])$/.test(e.code)) this.ganti('papan');
      if (UI.suratTerbuka) { if (['Space', 'Enter', 'KeyE', 'Escape'].includes(e.code)) { e.preventDefault(); UI.suratTerbuka(); } return; }
      if (e.code === 'Escape' && ['menu', 'jeda'].includes(G.mode) && $(G.mode).querySelector('.hal[data-h="utama"]').hidden) { UI.hal(G.mode, 'utama'); return; }
      if (e.code === 'Escape' || e.code === 'KeyP') { if (G.sedangMain) G.jeda(); else if (G.mode === 'jeda') G.lanjut(); return; } if (!G.sedangMain) return; if (e.code === 'Tab' || e.code === 'KeyC') { G.jeda(true); return; }
      const d = /^(Digit|Numpad)([1-3])$/.exec(e.code); if (d) { UI.pilihKe(+d[2] - 1); return; } this.wasd[e.code] = 1; if (e.code === 'KeyE') this.aksiTurun('E'); else if (e.code === 'KeyF') this.aksiTurun('F'); else if (this.peta[e.code]) this.turun(this.peta[e.code]);
    });
    addEventListener('keyup', e => { delete this.wasd[e.code]; if (e.code === 'KeyE') this.aksiNaik('E'); else if (e.code === 'KeyF') this.aksiNaik('F'); else if (this.peta[e.code] && P) this.naik(this.peta[e.code]); });
    const cv = $('cv'); /* setelah sentuhan, peramban mengirim tetikus tiruan; yang dipercaya hanya jenis penunjuk aslinya */
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || e.pointerType === 'pen') this.ganti('sentuh'); else if (e.pointerType === 'mouse' && disentuh() && !(URL_UJI && HP)) this.ganti('papan'); }, true); addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && disentuh() && !(URL_UJI && HP) && Math.abs(e.movementX) + Math.abs(e.movementY) > 3) this.ganti('papan'); }, true);
    cv.addEventListener('mousedown', e => { if (!G.sedangMain || disentuh()) return; if (!this.kunci) { this.mintaKunci(); if (!this.gagalKunci) return; } if (e.button === 0) this.aksiTurun('E'); }); addEventListener('mouseup', e => { if (e.button === 0) this.aksiNaik('E'); }); cv.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('pointerlockchange', () => { this.kunci = document.pointerLockElement === cv; if (!this.kunci) { if (P) this.lepasSemua(); if (G.sedangMain && !URL_UJI && !G.abaikanKunci && !disentuh()) G.jeda(); } }); document.addEventListener('pointerlockerror', () => { this.gagalKunci = true; });
    addEventListener('mousemove', e => { G.kx = e.clientX / innerWidth; G.ky = e.clientY / innerHeight; if (!G.sedangMain || !(this.kunci || this.gagalKunci)) return; if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return; this.lihat(e.movementX * .0021, e.movementY * .0021); });
    addEventListener('blur', () => { if (P) this.lepasSemua(); if (G.sedangMain && !URL_UJI && !disentuh()) G.jeda(); }); addEventListener('pagehide', () => { if (P) this.lepasSemua(); G.catatKeluar && G.catatKeluar(); LAYAR.lepasJaga(); BUNYI.jeda(); }); for (const j of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(j, () => { if (G.mode !== 'jeda' && !document.hidden) BUNYI.lanjut(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (P) this.lepasSemua(); if (G.sedangMain && !URL_UJI) G.jeda(); LAYAR.lepasJaga(); BUNYI.jeda(); document.title = this.judulPergi(); } else { document.title = 'Jamuan'; if (G.mode !== 'jeda') { BUNYI.lanjut(); if (G.sedangMain) LAYAR.terjaga(); } } });
    addEventListener('gamepadconnected', () => this.ganti('gamepad'));
    addEventListener('gamepaddisconnected', () => { hentiGetarPad(); if (P) this.lepasSemua(); });
    this._sentuh();
  },
  mintaKunci() { if (disentuh()) { LAYAR.siapHP(); return; } LAYAR.terjaga(); if (URL_UJI) return; const cv = $('cv'); try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => { this.gagalKunci = true; }); } catch (e) { this.gagalKunci = true; } },
  lihat(dx, dy) { const s = .35 + ATUR.peka / 50 * .75; dx *= s; dy *= s * (ATUR.balikY ? -1 : 1); if (A.bekukan) A.gerakMata(Math.hypot(dx, dy), G.dt || .016); P.putar(dx, dy); },
  _sentuh() {
    const st = $('stik'), kn = $('kenop'); let idS = null, idL = null, lx = 0, ly = 0; const cv = $('cv'), jariBtn = new Map();
    this._lepasSentuh = () => { idS = null; idL = null; jariBtn.clear(); };
    st.addEventListener('pointerdown', e => { idS = e.pointerId; try { st.setPointerCapture(idS); } catch (x) { /* */ } gs(e); }); const gs = e => { const r = st.getBoundingClientRect(), a = r.width / 2; let x = (e.clientX - r.left - a) / a, y = (e.clientY - r.top - a) / a; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.stik.x = x; this.stik.y = y; kn.style.transform = `translate(${x * a * .55}px,${y * a * .55}px)`; }; st.addEventListener('pointermove', e => { if (e.pointerId === idS) gs(e); }); const ls = e => { if (e.pointerId === idS) { idS = null; this.stik.x = this.stik.y = 0; kn.style.transform = ''; } }; st.addEventListener('pointerup', ls); st.addEventListener('pointercancel', ls);
    cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || !G.sedangMain || idL !== null) return; idL = e.pointerId; lx = e.clientX; ly = e.clientY; }); cv.addEventListener('pointermove', e => { if (e.pointerId !== idL) return; const sk = innerHeight > innerWidth ? .0054 : .0044, dx = jepit(e.clientX - lx, -90, 90), dy = jepit(e.clientY - ly, -90, 90); this.lihat(dx * sk, dy * sk); lx = e.clientX; ly = e.clientY; }); const ll = e => { if (e.pointerId === idL) idL = null; }; cv.addEventListener('pointerup', ll); cv.addEventListener('pointercancel', ll);
    for (const b of document.querySelectorAll('[data-g]')) { const j = b.dataset.g; const tr = e => { e.preventDefault(); if (jariBtn.has(b)) return; jariBtn.set(b, e.pointerId); b.classList.add('tkn'); getar(9, { dur: 18, w: .14, s: .04 }); try { b.setPointerCapture(e.pointerId); } catch (x) { /* */ } if (j === 'E' || j === 'F') this.aksiTurun(j); else this.turun(j); }, nk = e => { if (jariBtn.get(b) !== e.pointerId) return; e.preventDefault(); jariBtn.delete(b); b.classList.remove('tkn'); if (j === 'E' || j === 'F') this.aksiNaik(j); else this.naik(j); }; b.addEventListener('pointerdown', tr); b.addEventListener('pointerup', nk); b.addEventListener('pointercancel', nk); b.addEventListener('lostpointercapture', nk); b.addEventListener('contextmenu', e => e.preventDefault()); } $('tJeda').addEventListener('click', () => G.jeda());
  },
  langkah(dt) {
    const w = this.wasd; let x = (w.KeyD ? 1 : 0) - (w.KeyA ? 1 : 0), z = (w.KeyS ? 1 : 0) - (w.KeyW ? 1 : 0); x += this.stik.x; z += this.stik.y; const px = (w.ArrowRight ? 1 : 0) - (w.ArrowLeft ? 1 : 0), py = (w.ArrowDown ? 1 : 0) - (w.ArrowUp ? 1 : 0); if (px || py) this.lihat(px * dt * 1.5, py * dt * 1.1);
    const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(g => g && g.connected && g.buttons.length > 11) : null;
    if (gp) {
      /* deadzone radial 0.14 + kurva kubik konsol untuk kamera stik kanan */
      const L = kurvaStik(gp.axes[0] || 0, gp.axes[1] || 0, false);
      const R = kurvaStik(gp.axes[2] || 0, gp.axes[3] || 0, true);
      x += L[0]; z += L[1];
      if (R[0] || R[1]) { this.ganti('gamepad'); this.lihat(R[0] * dt * 2.55, R[1] * dt * 1.9); }
      const b = i => gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > .4); const pt = { 6: 'tunduk', 7: 'tunduk', 0: 'suap', 3: 'minum', 2: 'tepuk', 1: 'tawa', 12: 'berdiri' };
      if (Math.abs(L[1]) > .55) { if (!this._pk || performance.now() - this._pk > 260) { this._pk = performance.now(); this.padMenu(L[1] > 0 ? 13 : 12); } } else this._pk = 0;
      for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 9, 12, 13, 14, 15]) { const kini = b(i), dulu = this.pad[i]; if (kini && !dulu) { this.ganti('gamepad'); if (this.padMenu(i)) { this.pad[i] = kini; continue; } if (i === 9) { G.jeda(); } else if (UI.pilihan && [14, 12, 15].includes(i)) UI.pilihKe({ 14: 0, 12: 1, 15: 2 }[i]); else if (i === 5) this.aksiTurun('E'); else if (i === 4) this.aksiTurun('F'); else if (pt[i]) this.turun(pt[i]); if (i === 0 && P.jalan) this.aksiTurun('E'); } if (!kini && dulu) { if (i === 5) this.aksiNaik('E'); else if (i === 4) this.aksiNaik('F'); else if (pt[i]) this.naik(pt[i]); if (i === 0) this.aksiNaik('E'); } this.pad[i] = kini; }
    }
    this.gerakX = x; this.gerakZ = z;
  },
};
/* menu dengan gamepad: arah memindah pilihan, A menekan, B kembali */
KENDALI.padMenu = function (i) {
  const id = ['surat', 'akhir', 'jeda', 'menu'].find(q => $(q).classList.contains('on')); if (!id) return false;
  const l = [...$(id).querySelectorAll('button,select,input')].filter(e => !e.disabled && e.offsetParent !== null); if (!l.length) return true;
  let n = l.indexOf(document.activeElement); const e = l[n]; const kabar = () => { for (const j of ['input', 'change']) e.dispatchEvent(new Event(j, { bubbles: true })); };
  if (i === 12 || i === 13) { n = n < 0 ? 0 : (n + (i === 13 ? 1 : l.length - 1)) % l.length; l[n].focus(); l[n].scrollIntoView({ block: 'nearest' }); }
  else if ((i === 14 || i === 15) && e) { const a = i === 15 ? 1 : -1; if (e.tagName === 'SELECT') { e.selectedIndex = jepit(e.selectedIndex + a, 0, e.options.length - 1); kabar(); } else if (e.type === 'range') { e.value = +e.value + a * (e.max - e.min) / 20; kabar(); } else KENDALI.padMenu(i === 15 ? 13 : 12); }
  else if (i === 0) { if (!e) l[0].focus(); else if (e.tagName !== 'SELECT' && e.type !== 'range') e.click(); }
  else if (i === 1 || i === 9) { const h = $(id).querySelector('.hal[data-h="utama"]'); if (h && h.hidden) UI.hal(id, 'utama'); else if (id === 'jeda') G.lanjut(); }
  return true;
};
const NAMA_TOMBOL = { papan: { S: 'S', Spasi: 'Spasi', W: 'W', A: 'A', D: 'D', Q: 'Q', E: 'E', F: 'F' }, sentuh: { S: 'Tunduk', Spasi: 'Suap', W: 'Minum', A: 'Tepuk', D: 'Tertawa', Q: 'Berdiri', E: 'Aksi', F: 'Pindah' }, gamepad: { S: 'LT', Spasi: 'A', W: 'Y', A: 'X', D: 'B', Q: 'D-pad atas', E: 'RB', F: 'LB' } };
const tombol = h => h.replace(/<kbd>([^<]+)<\/kbd>/g, (m, a) => `<kbd>${NAMA_TOMBOL[KENDALI.alat][a] || a}</kbd>`);

/* ---------- antarmuka ---------- */
const UI = {
  aksi: null, uAksi: 0, _pk: 0, _kt: 0, _bn: 0, _kr: 0, _nl: 0, dBunyi: [], cIsy: null, pilihan: null, tatapan: -1, batasTatap: -1, hit: 0, _bantu: null, pakai: {}, _jnd: false, _jndT: 0,
  teks(e, s) { if (e._s !== s) { e._s = s; e.textContent = s; } }, html(e, s) { if (e._s !== s) { e._s = s; e.innerHTML = s; } },
  pikir(t, d = 3) { this.teks($('pikir'), t); $('pikir').classList.add('on'); this._pk = d; if (t && t.length > 14 && !/^(Bukan itu|Tambah)/.test(t)) G.catat('pikir', 'Pikiran', t); }, kata(n, t, d = 3) { this.html($('kata'), `<b>${n}</b> ${t}`); $('kata').classList.add('on'); this._kt = d; G.catat('dialog', n, t); },
  bantuan(h, d = 5, alt) { if (alt && KENDALI.alat !== 'papan') h = alt; this._bantu = h; this.html($('bantu'), tombol(h)); $('bantu').classList.add('on'); this._bn = d; }, tutupBantuan() { this._bn = 0; $('bantu').classList.remove('on'); }, segarkanTombol() { this.isiCara(); if (this._bantu) this.html($('bantu'), tombol(this._bantu)); this._pr = ''; },
  bunyi(t, pos, d = 1.5, tunda = 0) { if (!ATUR.teks) return; if (tunda) { J.nanti(tunda, () => this.bunyi(t, pos, d)); return; } if (this.dBunyi.some(b => b.t === t && b.d > .4)) return; if (this.dBunyi.length > 2) { this.dBunyi[0].e.remove(); this.dBunyi.shift(); } const e = buat('div', 'by'); const p = pos ? { x: pos.x, z: pos.z } : null; e.innerHTML = (p ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2l6 14-6-4-6 4z" fill="currentColor"/></svg>' : '') + `<span>[${t}]</span>`; $('bunyi').appendChild(e); this.dBunyi.push({ t, e, d, p, a: e.querySelector('svg') }); },
  tujuan(t) { if (t) this.teks($('tujuan'), t); $('tujuan').classList.toggle('on', !!t); }, kartu(a, b, c, d) { this.teks($('kNo'), a); this.teks($('kNama'), b); this.teks($('kSub'), c); $('kartu').classList.add('on'); this._kr = d; },
  hitam(v, d = 1) { this.fh = { v, l: 1 / Math.max(.01, d) }; }, putih(v, d = 1) { this.fp = { v, l: 1 / Math.max(.01, d) }; }, nh: 0, np: 0, fh: null, fp: null,
  kemajuan(p, nama = '', telan = false) { const b = $('maju'), mt = $('majuTeks'); b.style.opacity = p > 0 ? 1 : 0; b.classList.toggle('telan', !!telan); b.firstElementChild.style.transform = `scaleX(${jepit(p)})`; if (mt) { mt.classList.toggle('on', p > 0 && !!nama); if (p > 0 && nama) this.teks(mt, nama); } },
  lengan() { const n = A.lengan; $('lengan').classList.toggle('on', n > 0 || A.kenal.has('suap')); [...$('lengan').querySelectorAll('i')].forEach((e, i) => e.classList.toggle('isi', i < n)); $('lengan').classList.toggle('penuh', n >= MAKS_LENGAN); $('lengan').setAttribute('aria-label', `Isi lengan baju ${n} dari ${MAKS_LENGAN}`); },
  segarkanTatap() { this.tatapan = -1; this.batasTatap = -1; },
  nilai(s) { const isy = $('isyarat'); if (isy && isy.classList.contains('on')) isy.dataset.hasil = s === 'tepat' ? 'tepat' : 'salah'; const t = { tepat: 'Sama', telat: 'Terlambat', salah: 'Salah', dini: 'Terlalu cepat', lewat: 'Tertinggal', ketahuan: 'Ketahuan', sendiri: 'Tanganmu bergerak sendiri' }[s]; if (s === 'tepat' && G.hidangan > 1 && !A.skor) return; const e = $('nilai'); this.teks(e, t || ''); e.dataset.s = s; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); if (s !== 'tepat') { this.sebab = 1; J.nanti(.02, () => { this.teks($('sebab'), A.sebab ? A.sebab.charAt(0).toUpperCase() + A.sebab.slice(1) + '.' : ''); $('sebab').classList.add('on'); this._nl = 2.4; }); } },
  kilasTatap() { const e = $('tatap'); e.classList.remove('kilas'); void e.offsetWidth; e.classList.add('kilas'); },
  pakaiPetunjuk(c) { if (ATUR.petunjuk === 'selalu') return true; if (ATUR.petunjuk === 'tidak') return false; if (G.kes === 'santai') return true; const n = this.pakai[c.jenis] = (this.pakai[c.jenis] || 0) + 1; return n <= (G.kes === 'biasa' ? 3 : 1); },
  isyarat(c) { if (!this.pakaiPetunjuk(c)) return; if (this.cIsy && c.o.rantai) { this.antreIsy.push(c); return; } this.antreIsy = []; this._tampilIsyarat(c); }, antreIsy: [],
  _tampilIsyarat(c) { this.cIsy = c; c.t0 = K.waktu; const nm = c.jenis === 'bangun' ? 'Bangun: lepas <kbd>S</kbd>' : c.jenis === 'berdiri' ? (c.o.duduk ? 'Duduk' : 'Berdiri') + ' <kbd>Q</kbd>' : `${GERAK[c.jenis].nama} <kbd>${GERAK[c.jenis].tombol}</kbd>`; this.html($('isyNama'), tombol(nm).replace(/^(\S+) <kbd>\1<\/kbd>$/, '$1')); const isy = $('isyarat'); delete isy.dataset.hasil; isy.classList.add('on'); isy.classList.remove('buka'); },
  /* tombol sentuh: yang belum dipelajari disembunyikan, yang sedang diminta menyala */
  tombolSentuh() { const m = this.cIsy ? (this.cIsy.jenis === 'bangun' ? '' : this.cIsy.jenis) : A.tagih ? 'suap' : '', b = P.tekanTunduk && !P.jalan; const ak = A.pilihanAksi(), genting = !!(ak && ['genggam', 'bantu', 'undang'].includes(ak.id)), jnd = !!A.jendelaTunduk; const s = ['tunduk', 'suap', 'minum', 'tepuk', 'tawa', 'berdiri'].map(j => (A.kenal.has(j) || j === m || j === 'berdiri' && A.bolehBerdiri || A.isyarat.some(c => c.jenis === j) ? j : '')).join() + m + b + P.mauBerdiri + P.jalan + genting + jnd; if (s === this._ts) return; this._ts = s; for (const e of document.querySelectorAll('.ts[data-g]')) { const j = e.dataset.g; if (j === 'E' || j === 'F') continue; e.classList.toggle('sembunyi', !s.split(',').some(q => q.startsWith(j)) && j !== m); e.classList.toggle('minta', j === m); } $('tE').classList.toggle('minta', genting); $('tE').classList.toggle('jendela', jnd && !genting); $('tF').classList.toggle('jendela', jnd); document.body.classList.toggle('menunduk', b); document.body.classList.toggle('jalan', P.jalan); this.teks($('tBerdiri'), P.mauBerdiri ? 'Duduk' : 'Berdiri'); },
  pilih(tanya, opsi) { const p = this.pilihan = { hasil: null, teks: '', opsi }; this.teks($('pTanya'), tanya); const d = $('pOpsi'); d.innerHTML = ''; opsi.forEach((o, i) => { const b = buat('button'); b.innerHTML = `<kbd>${KENDALI.alat === 'gamepad' ? ['kiri', 'atas', 'kanan'][i] : i + 1}</kbd> ${o}`; b.addEventListener('click', () => this.pilihKe(i)); d.appendChild(b); }); $('pilih').classList.add('on'); return p; }, pilihKe(i) { const p = this.pilihan; if (!p || i >= p.opsi.length) return; p.hasil = i; p.teks = p.opsi[i]; this.tutupPilih(); BUNYI.klik(); }, tutupPilih() { this.pilihan = null; $('pilih').classList.remove('on'); },
  hitungan(h) { this.hit = h; const e = $('hitungan'); e.classList.toggle('on', h > 0); e.classList.toggle('gawat', h >= 35); if (h) this.teks(e, h); }, skor(s) { $('skor').classList.add('on'); this.html($('skor'), `<b>${s.n}</b> ${s.beruntun > 1 ? 'beruntun ' + s.beruntun : ''}`); },
  petunjuk(p) { this.teks($('ptJudul'), p.judul); this.teks($('ptTeks'), p.teks); $('pt').classList.add('on'); this._pt = 7; },
  bersih() { for (const i of ['pikir', 'kata', 'bantu', 'kartu', 'isyarat', 'pilih', 'hitungan', 'skor', 'pt', 'sebab', 'lengan', 'tujuan', 'jendela', 'ob']) if ($(i)) $(i).classList.remove('on'); delete $('isyarat').dataset.hasil; $('jendela').classList.remove('intip'); $('hitungan').classList.remove('gawat'); $('tujuan')._s = null; this.dBunyi.forEach(b => b.e.remove()); this.dBunyi = []; this.pilihan = null; this.aksi = null; this.cIsy = null; this.antreIsy = []; this._bantu = null; this._jnd = false; this._jndT = 0; this.kemajuan(0); this.fh = this.fp = null; this.nh = this.np = 0; },
  langkah(dt) {
    for (const [v, i] of [['_pk', 'pikir'], ['_kt', 'kata'], ['_bn', 'bantu'], ['_kr', 'kartu'], ['_nl', 'sebab'], ['_pt', 'pt']]) if (this[v] > 0) { this[v] -= dt; if (this[v] <= 0) { $(i).classList.remove('on'); if (i === 'bantu') this._bantu = null; } }
    for (let i = this.dBunyi.length - 1; i >= 0; i--) { const b = this.dBunyi[i]; b.d -= dt; if (b.d <= 0) { b.e.remove(); this.dBunyi.splice(i, 1); } else if (b.a && b.p) { const dx = b.p.x - KAM.position.x, dz = b.p.z - KAM.position.z; b.a.style.transform = `rotate(${(-sudutPendek(Math.atan2(-dx, -dz) - P.yaw)).toFixed(2)}rad)`; } }
    for (const [f, n, k] of [['fh', 'nh', 'uHitam'], ['fp', 'np', 'uPutih']]) { const q = this[f]; if (q) { const s = q.l * dt; this[n] = this[n] < q.v ? Math.min(q.v, this[n] + s) : Math.max(q.v, this[n] - s); if (this[n] === q.v) this[f] = null; } PS.u[k].value = this[n]; }
    const main = G.mode === 'main' && !A.kelebihan; const n = A.jumlahTatap, bt = A.batas, lihat = main && (ATUR.hitung === 'selalu' || ATUR.hitung === 'otomatis' && (G.kes === 'santai' || A.skor || G.kes === 'biasa' && G.hidangan < 3)) && (n > 0 || G.kes === 'santai'); $('tatap').classList.toggle('on', lihat); if (n !== this.tatapan || bt !== this.batasTatap) { this.tatapan = n; this.batasTatap = bt; this.teks($('tN'), n); this.teks($('tB'), bt); $('tatap').classList.toggle('gawat', n >= bt * .66); }
    const c = this.cIsy; if (c) { const w = K.waktu; if (c.status !== 'tunggu' && w > c.t + .1 || w > c.t + c.lebar || c.status === 'batal') { this.cIsy = null; $('isyarat').classList.remove('on'); delete $('isyarat').dataset.hasil; const q = this.antreIsy.shift(); if (q && q.status === 'tunggu') this._tampilIsyarat(q); } else { const u = jepit((w - c.t0) / Math.max(.1, c.t - c.t0)); $('isyTitik').style.left = (u * 100).toFixed(1) + '%'; $('isyarat').classList.toggle('buka', w > c.t - .12); } }
    let pr = ''; const fa = P.jalan ? this.aksi : G.aksiAdegan || (P.bawah ? G.aksiKolong : null); let adaE = false, jndAksi = false, jndTampil = false;
    if (fa) { const a = fa(); adaE = !!a; if (a) { pr = `<kbd>E</kbd> ${a.nama}`; if (G.tahanE) { this.uAksi += dt; this.kemajuan(this.uAksi / a.lama, a.nama); if (this.uAksi >= a.lama) { this.uAksi = 0; this.kemajuan(0); G.tahanE = false; a.f(); } } else if (this.uAksi) { this.uAksi = 0; this.kemajuan(0); } } else if (this.uAksi) { this.uAksi = 0; this.kemajuan(0); } }
    else if (main && A.aktif && !P.transit) {
      const a = A.pilihanAksi(), b = A.pilihanPindah(); const ditunggu = (a && ['buang', 'baca', 'bisik'].includes(a.id) || b) && !A.cermin && A.nyonyaDekat(2.6);
      if (ditunggu || A.terlarang && (a || b)) pr = '<span>Jangan sekarang. Ia di belakangmu.</span>';
      else { if (a) pr += `<span>Tahan <kbd>E</kbd> ${a.nama}</span>`; if (b) pr += `<span>Tahan <kbd>F</kbd> ${b.nama}</span>`; }
      adaE = !!a; document.body.classList.toggle('adaF', !!b);
      jndAksi = !!(A.jendelaTunduk && !ditunggu && !A.terlarang && (a || b));
      jndTampil = !!(A.jendelaTunduk && !ditunggu && !A.terlarang && (jndAksi || !G.mut.mutKetat));
      if (!A.aksi) { const ts = P.tekanTunduk ? 0 : A.tahanSuapU; if (ts > .22) this.kemajuan(ts, 'Tahan untuk menelan — tenangkan 4 tatapan', true); else if (this._tsBar) this.kemajuan(0); this._tsBar = ts > .22; }
    } else { document.body.classList.remove('adaF'); if (this._tsBar) { this._tsBar = false; this.kemajuan(0); } }
    if (jndTampil !== this._jnd) { this._jnd = jndTampil; this._jndT = 0; if (jndTampil) getar([12, 36, 16], { dur: 64, w: .30, s: .18 }); }
    const jndEl = $('jendela');
    jndEl.classList.toggle('on', jndTampil);
    if (jndTampil) {
      this._jndT += dt;
      const bIntip = G.mut.mutKetat ? (A.nyonyaDekat() ? .24 : .40) : (A.nyonyaDekat() ? .55 : .95);
      const mengintip = A.tIntip > .08;
      const rasio = mengintip ? jepit(1 - A.tIntip / Math.max(.1, bIntip)) : jepit(1 - this._jndT / 3.0);
      jndEl.classList.toggle('intip', mengintip);
      const jt = $('jendelaTeks'), jb = $('jendelaBar');
      if (jt) this.teks(jt, mengintip ? 'Mengintip — tunduk lagi sebelum ketahuan' : jndAksi ? 'Semua menunduk — celah aman untuk aksi' : 'Semua menunduk — celah singkat (3 dtk)');
      if (jb && jb.firstElementChild) jb.firstElementChild.style.transform = `scaleX(${rasio.toFixed(3)})`;
    } else {
      jndEl.classList.remove('intip');
    }
    $('tanya').classList.toggle('jendela', jndAksi);
    document.body.classList.toggle('adaE', adaE); if (pr !== this._pr) { this._pr = pr; $('tanya').innerHTML = tombol(pr); }
    $('titik').classList.toggle('on', P.jalan || !!P.bawah || !!A.pilihTamu); if (disentuh()) this.tombolSentuh();
  },
};

/* ---------- alur permainan ---------- */
const G = {
  mode: 'muat', kes: 'biasa', hidangan: 0, petunjuk: new Set(), arsip: [], wirya: '', senyap: 0, goyang: 0, jadiTamu: false, kursi: { s: 0, k: -1 }, kx: .5, ky: .5, tahanE: false, korban: null, waktuMain: 0,
  gerakLemah: null, jejakGerak: {}, harian: null, sudahHid2: false, ob: { aktif: false, tahap: 0, t: 0 },
  simpanan: GUDANG.ambil('simpan', { intro: 0, lanjut: null, akhir: {}, rekor: {}, kes: 'biasa', mut: { mutKetat: false, mutSatu: false, mutPeka: false }, ob: 0, terakhirKeluar: null, harianRekor: {} }),
  get mut() { if (!this.simpanan.mut) this.simpanan.mut = { mutKetat: false, mutSatu: false, mutPeka: false }; return this.simpanan.mut; },
  get sedangMain() { return ['main', 'jalan', 'akhir'].includes(this.mode); },
  setOb(teks) { const e = $('ob'); if (!e) return; UI.teks(e, teks || ''); e.classList.toggle('on', !!teks); },
  mulaiOb() { if (this.simpanan.ob || (A && A.skor)) return; this.ob = { aktif: true, tahap: 1, t: 0 }; this.setOb(OB_TEKS[1]); },
  _keOb(t) { if (t > 3) { this.selesaiOb(); return; } this.ob.tahap = t; this.ob.t = 0; this.setOb(OB_TEKS[t]); },
  obCek(apa) {
    if (!this.ob.aktif) return;
    if (this.ob.tahap === 1 && apa === 'tiru') this._keOb(2);
    else if (this.ob.tahap === 2 && (apa === 'intip' || apa === 'tundukAksi' || apa === 'bangun')) this._keOb(3);
    else if (this.ob.tahap === 3 && (apa === 'tenang' || (apa === 'tiru' && this.ob.t > 1.5))) this.selesaiOb();
  },
  obLangkah(dt) {
    if (!this.ob.aktif || this.mode !== 'main' || (A && A.kelebihan)) return;
    this.ob.t += dt;
    if (this.ob.tahap === 1 && (this.ob.t >= 11 || (A && A.sedangTunduk && P && P.tekanTunduk && this.ob.t >= 2.2))) this._keOb(2);
    else if (this.ob.tahap === 2 && (this.ob.t >= 10 || (A && A.jumlahTatap >= 1 && this.ob.t >= 4))) this._keOb(3);
    else if (this.ob.tahap === 3 && this.ob.t >= 9) this.selesaiOb();
  },
  selesaiOb() { this.ob = { aktif: false, tahap: 0, t: 0 }; this.setOb(''); if (!this.simpanan.ob) { this.simpanan.ob = 1; GUDANG.simpan('simpan', this.simpanan); } },
  catatKeluar() {
    const md = this.mode === 'jeda' ? this.sebelum : this.mode;
    if (!['main', 'jalan'].includes(md) || (A && A.skor)) return;
    const h = this.hidangan;
    if (h >= 1 && h <= 6) {
      this.simpanan.terakhirKeluar = { n: h, nama: (NASKAH.hidangan[h] && NASKAH.hidangan[h].nama) || ('Hidangan ' + h), w: Math.round(this.waktuMain), t: Date.now() };
      GUDANG.simpan('simpan', this.simpanan);
    }
  },
  catat(jenis, judul, teks) { if (!teks) return; const t = teks.trim(); if (!t) return; const akhir = this.arsip[this.arsip.length - 1]; if (akhir && akhir.t === t && akhir.j === judul) return; this.arsip.push({ k: jenis, j: judul, t }); if (this.arsip.length > 32) this.arsip.shift(); },
  simpanKe(n) { if (n < 1) return; /* selalu sisakan ruang untuk salah sekali lagi, supaya simpanan tidak pernah buntu */ this.simpanan.lanjut = { n, kes: this.kes, s: P.s, k: P.k, telan: Math.min(A.telan, A.S.batasTelan - 3), petunjuk: [...this.petunjuk], arsip: this.arsip.slice(-24), wirya: this.wirya, tari: this.tari, benang: this.nBenang || 0, stat: A.stat, lebih: A.jumlahKelebihan, w: Math.round(this.waktuMain) }; GUDANG.simpan('simpan', this.simpanan); },
  dapatPetunjuk(id) { const p = NASKAH.petunjuk[id]; if (!p) return; if (!this.petunjuk.has(id)) { this.petunjuk.add(id); this.catat('petunjuk', 'Petunjuk: ' + p.judul, p.teks); BUNYI.kertas({ keras: .6 }); UI.petunjuk(p); this.simpanan.lanjut && (this.simpanan.lanjut.petunjuk = [...this.petunjuk]); GUDANG.simpan('simpan', this.simpanan); } },
  /* adegan yang galat dimulai lagi dari simpanan, bukan macet */
  pulih(nama) {
    if (nama === 'disuapi') { A.kelebihan = false; A.bersihTatap(); P.kelopakSasar = 0; G.senyap = 0; lepasPundak(); return; }
    if (!['pembuka', 'hidangan', 'tanpaAkhir', 'akhir'].includes(nama)) return; if (this._pulih && Date.now() - this._pulih < 20000) { this.keMenu(); return; } this._pulih = Date.now();
    setTimeout(() => { if (nama === 'hidangan' && this.simpanan.lanjut) this.lanjutkan(); else this.keMenu(); }, 60);
  },
  kelebihan() { if (A.kelebihan) return; J.jalan(disuapi(), 'disuapi'); },
  bersihkan() { J.bersih(); JS.bersih(); UI.bersih(); A.reset(); A.kenal.clear(); K.ulang(); N.sembunyi = false; D.keliling.visible = false; D.keliling.scale.setScalar(1); D.keliling.children[0].visible = D.isiKeliling.visible = true; if (this.simpanan.terakhir === 'tamu41') { const t = K.diKursi(-1, 0); if (t) K.dandani(t, { kain: BAJUMU }); } this.petunjuk.clear(); this.arsip = []; this.wirya = this.tari = ''; this.nBenang = 0; this.tBelum = -99; this.tanpaLalat = false; this.aksiAdegan = null; this.gerakLemah = null; this.jejakGerak = {}; this.harian = null; this.sudahHid2 = false; this._kenangSudah = false; this.ob = { aktif: false, tahap: 0, t: 0 }; this.setOb(''); pasangBenang(); T.gelang.visible = false; this.senyap = 0; this.goyang = 0; this.jadiTamu = false; this.korban = null; this.aksiKolong = null; P.bawah = null; D.uKain.uAngin.value = 1; D.kartuKe(P); this.waktuMain = 0; UI.pakai = {}; Object.assign(P, { tegang: 0, pucat: 0, kelopak: 0, kelopakSasar: 0, cine: null, transit: null, tekanTunduk: false, _t: false, _ap: null, hadapSasar: null, _bank: 0, _fovOff: 0 }); if (P._sr) Object.assign(P._sr, { y: 0, vy: 0, p: 0, vp: 0, r: 0, vr: 0, ly: 0, vly: 0, lp: 0, vlp: 0, init: false }); if (T && T.g) T.g.position.set(0, 0, 0); N.ada = true; N.tahan = 0; N.tDuduk = N.duduk = 0; N.tAngkat = N.angkat = 0; N.lihat = null; N.hadap = null; N.tKy = 0; N.sasaranTangan = null; N.tBungkuk = 0; N.bayang(true); N.masukJalur(Nyonya.param(0, 99)); N.pose = 'ting'; D.aturRupa(0, 0); D.aturHidangan(0); D.aturCuaca(0, true); D.keliling.visible = false; this.tanganBawah.visible = false; for (let i = 0; i < 4; i++) D.uKain.uSil.value[i].set(0, 0, 0, 0); for (const p of D.dPiring) { p.isi = p.gisi = 1; } D._perluPiring = true; for (const t of K.tamu) { t.kebal = 0; t.tolak = 0; t.rtSasar = 0; t.gemetar = 0; t.pucat = 1; t.geser.set(0, 0, 0); t.lajuKepala = 0; } T.tampak(true); T.main('meja'); },
  mulaiAudio() { BUNYI.aturTigaD(ATUR.tigaD); BUNYI.aturLembut(ATUR.lembut); BUNYI.aturVolume(ATUR.suara / 100); BUNYI.mulai(); BUNYI.lanjut(); },
  baru() { this.mulaiAudio(); this.kes = this.simpanan.kes; UI.surat(() => { this.tutupMenu(); this.bersihkan(); UI.nh = 1; JS.jalan(pembuka(), 'pembuka'); KENDALI.mintaKunci(); }, 'Berangkat'); },
  lanjutkan(n) { const s = this.simpanan.lanjut; if (!s) return; this.mulaiAudio(); this.kes = s.kes; this.tutupMenu(); this.bersihkan(); A.telan = s.telan; A.stat = Object.assign(A.stat, s.stat); A.jumlahKelebihan = s.lebih || 0; s.petunjuk.forEach(p => this.petunjuk.add(p)); if (Array.isArray(s.arsip)) this.arsip = s.arsip.slice(-32); this.waktuMain = s.w || 0; this.wirya = s.wirya; if (s.wirya === 'hilang') { K.wirya.hidup = false; K.wirya.pucat = .9; } this.tari = s.tari || ''; this.nBenang = s.benang || 0; if (s.tari === 'hilang') { K.tari.hidup = false; K.tari.pucat = .9; } P.dudukDi(s.s, s.k); UI.nh = 1; UI.hitam(0, 1.4); UI.lengan(); const mulaiN = n || s.n; if (mulaiN > 1 && this.simpanan.terakhirKeluar) { const klr = this.simpanan.terakhirKeluar; this._kenangSudah = true; J.nanti(4.1, () => { if (this.mode !== 'main') return; suaraDari('h_lama', N.kepalaDunia, { keras: 1.15, dekat: 4 }); UI.kata('Nyonya Rumah', 'Kamu kembali lagi. Piringmu belum kusingkirkan.', 3.4); this.catat('kejadian', 'Kursi yang diingat', `Nyonya mengenali kamu pernah pergi di hidangan ${klr.nama || klr.n}.`); }); } JS.jalan(mulaiHidangan(mulaiN), 'hidangan'); KENDALI.mintaKunci(); },
  tanpaAkhir() { this.mulaiAudio(); this.kes = this.simpanan.kes; this.tutupMenu(); this.bersihkan(); P.dudukDi(0, -1); UI.nh = 1; UI.hitam(0, 1.2); UI.lengan(); JS.jalan(tanpaAkhir(), 'tanpaAkhir'); KENDALI.mintaKunci(); },
  mulaiHarian(tanpa = false, kode = kodeHarian()) {
    this.mulaiAudio(); this.kes = this.simpanan.kes; this.tutupMenu(); this.bersihkan();
    const biji = bijiHarian(kode + (tanpa ? '_t' : '_c')), rng = pengacak(biji);
    const urutan = [1, ...rng.kocok([2, 3, 4]), 5, 6];
    const kursiHidup = K.acakKursiHidup(rng);
    this.harian = { kode, biji, rng, tanpa: !!tanpa, urutan, kursiHidup };
    P.dudukDi(0, -1); UI.nh = 1; UI.hitam(0, 1.2); UI.lengan();
    JS.jalan(tanpa ? tanpaAkhir() : mulaiHidangan(1, 0), tanpa ? 'tanpaAkhir' : 'hidangan');
    KENDALI.mintaKunci();
  },
  akhir(id) { if (this.mode === 'akhir') return; this.mode = 'akhir'; $('sentuh').classList.add('sinema'); JS.bersih(); A.aktif = false; A.isyarat = []; A.cermin = null; A.kelebihan = false; A.bolehBerdiri = false; A.batalAksi(); A.bersihTatap(); N.tBungkuk = 0; UI.tutupBantuan(); UI.tujuan(''); UI.hitungan(0); this.setOb(''); P.tekanTunduk = false; if (A.skor) { this.selesaiTanpaAkhir(); return; } const h = id === 'lain' && this.korban ? { wirya: 'Wirya', tari: 'Tari', karsa: 'Mbah Karsa' }[this.korban.nama] : ''; JS.jalan((function* () { yield* adeganAkhir(id); G.layarAkhir(id, h); })(), 'akhir'); },
  layarAkhir(id, nm) { this.mode = 'selesai'; $('sentuh').classList.remove('on'); LAYAR.lepasJaga(); const a = NASKAH.akhir[id]; this.simpanan.akhir[id] = (this.simpanan.akhir[id] || 0) + 1; this.simpanan.terakhir = id; this.simpanan.terakhirKeluar = null; if (this.harian) { if (!this.simpanan.harianRekor) this.simpanan.harianRekor = {}; this.simpanan.harianRekor[this.harian.kode] = id; } GUDANG.simpan('simpan', this.simpanan); this.lepasKunci(); BUNYI.hentiSemua(2); BUNYI.lagu(.45); UI.bersih(); UI.nh = id === 'duduk' ? 0 : 1; UI.np = id === 'duduk' ? 1 : 0; const s = A.stat, dpt = Object.keys(this.simpanan.akhir).length, mAkt = Object.keys(MUT_NAMA).filter(k => this.mut[k]).map(k => MUT_NAMA[k]); UI.html($('aHuruf'), `Akhir ${a.huruf}, ${dpt} dari 6 ditemukan` + (this.harian ? ` · Harian ${this.harian.kode}` : '')); UI.teks($('aNama'), a.nama); $('aTeks').innerHTML = a.teks.map(t => `<p>${t.replace('{nama}', id === 'lain' && this.korban ? a.khusus[this.korban.nama] : nm)}</p>`).join(''); const stDaftar = [['Gerakan yang sama', s.tepat], ['Salah atau tertinggal', s.salah + s.telat], ['Nasi yang tertelan', A.telan], ['Tatapan terbanyak', s.puncak], ['Petunjuk', this.petunjuk.size + ' dari 5'], ['Lama bermain', Math.max(1, Math.round(this.waktuMain / 60)) + ' menit']]; if (mAkt.length) stDaftar.push(['Tantangan aktif', mAkt.length + ' aktif']); $('aStat').innerHTML = stDaftar.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); $('aSisa').innerHTML = Object.entries(NASKAH.akhir).filter(([k]) => !this.simpanan.akhir[k]).slice(0, 3).map(([, v]) => `<li>${v.isyarat}</li>`).join(''); $('aSisaK').hidden = !$('aSisa').innerHTML; { const l = this.simpanan.lanjut, kalah = id === 'tamu41'; $('bUlang').hidden = this.harian ? false : (!l || !(kalah || l.n === 6)); if (this.harian) { UI.teks($('bUlang'), 'Ulangi Jamuan Harian'); $('bUlang').dataset.apa = 'harian'; } else { if (l) UI.teks($('bUlang'), l.n === 6 ? 'Ulangi hidangan penutup' : 'Ulangi hidangan ' + NASKAH.hidangan[l.n].nama); $('bUlang').dataset.apa = 'hidangan'; } $('bRingan').hidden = !(!this.harian && kalah && l && this.kes !== 'santai'); } $('akhir').classList.toggle('terang', id === 'duduk'); buka('akhir'); },
  selesaiTanpaAkhir() { this.mode = 'selesai'; $('sentuh').classList.remove('on'); LAYAR.lepasJaga(); const s = A.skor || { n: 0, terbaik: 0 }, hr = this.harian, r = hr ? (this.simpanan.harianRekor || (this.simpanan.harianRekor = {})) : this.simpanan.rekor, kl = hr ? hr.kode + '_t' : this.kes, lama = r[kl] || 0, baru = s.n > lama; if (baru) { r[kl] = s.n; GUDANG.simpan('simpan', this.simpanan); } this.lepasKunci(); BUNYI.hentiSemua(2); JS.bersih(); UI.bersih(); UI.nh = 1; UI.teks($('aHuruf'), (hr ? `Jamuan Harian ${hr.kode}, ` : 'Tanpa Akhir, ') + SULIT[this.kes].nama); UI.teks($('aNama'), s.n + (baru ? ', rekor baru' : '')); $('aTeks').innerHTML = `<p>${baru ? 'Belum ada tamu yang bertahan selama ini.' : 'Rekormu ' + lama + '.'} Beruntun terpanjang ${s.terbaik}.</p>`; $('aStat').innerHTML = ''; $('aSisaK').hidden = true; $('bUlang').hidden = false; $('bRingan').hidden = true; $('bUlang').dataset.apa = hr ? 'harianTanpa' : 'tanpa'; UI.teks($('bUlang'), 'Main lagi'); $('akhir').classList.remove('terang'); buka('akhir'); },
  lepasKunci() { this.abaikanKunci = true; if (document.pointerLockElement) document.exitPointerLock(); setTimeout(() => { this.abaikanKunci = false; }, 300); KENDALI.lepasSemua(); },
  jeda(cat) { if (!this.sedangMain) return; this.sebelum = this.mode; this.mode = 'jeda'; this.tJeda = performance.now(); this.lepasKunci(); LAYAR.lepasJaga(); BUNYI.jeda(); UI.isiCatatan(); UI.hal('jeda', 'utama'); buka('jeda'); if (cat) $('jCat').scrollIntoView(); }, lanjut() { if (this.mode !== 'jeda') return; tutup('jeda'); this.mode = this.sebelum; if (this.mode === 'main' && this.hidangan >= 3 && performance.now() - this.tJeda > 5000 && !A.kelebihan) { const t = SERAM.tamuDekat(2.6).find(q => !q.nama && !q.tatap); if (t) { t.lihat = K.targetPemain; t.lajuKepala = 60; t.tSenyum = 1; J.nanti(.1, () => { t.lajuKepala = 0; }); J.nanti(3, () => { t.lihat = null; t.tSenyum = 0; }); } } BUNYI.lanjut(); KENDALI.mintaKunci(); this.tAkhir = 0; },
  keMenu() { this.catatKeluar(); for (const i of ['jeda', 'akhir']) tutup(i); LAYAR.lepasJaga(); BUNYI.lanjut(); BUNYI.hentiSemua(.6); this.bersihkan(); this.menu(); }, tutupMenu() { tutup('menu'); document.body.classList.remove('dimenu'); $('hud').classList.add('on'); $('sentuh').classList.toggle('on', disentuh()); $('sentuh').classList.remove('sinema'); },
  menu() { this.mode = 'menu'; LAYAR.lepasJaga(); LAYAR.periksa(); A.reset(); A.aktif = false; P.dudukDi(0, -1); T.tampak(false); K.makan = true; $('hud').classList.remove('on'); $('sentuh').classList.remove('on'); document.body.classList.add('dimenu'); UI.isiMenu(); buka('menu'); for (const t of K.tamu) if (!t.hidup) t.tatapMenu = Math.random() < .3; },
};
UI.surat = function (f, tb) { const s = $('surat'); $('suratIsi').innerHTML = NASKAH.surat.map(t => `<p>${t}</p>`).join('') + `<p class="ttd">${G.simpanan.terakhir === 'nara' ? '····' : NASKAH.suratTtd}</p>`; UI.teks($('suratKaki'), G.simpanan.terakhir === 'lain' ? NASKAH.suratKakiLain : NASKAH.suratKaki); $('bSurat').textContent = tb; buka('surat'); if (!disentuh()) $('bSurat').focus(); if (BUNYI.siap) BUNYI.kertas({ keras: .6 }); UI.suratTerbuka = () => { UI.suratTerbuka = null; tutup('surat'); f(); }; };
/* daftar tombol di halaman cara bermain mengikuti alat yang sedang dipakai */
UI.isiCara = function () {
  const al = KENDALI.alat, n = NAMA_TOMBOL[al], l = [['S', 'Tunduk. Tahan sampai kursi berderit'], ['Spasi', 'Suap. Tekan sebentar untuk berpura-pura, tahan untuk menelan'], ['W', 'Minum'], ['A', 'Tepuk tangan'], ['D', 'Tertawa'], ['Q', 'Berdiri atau duduk'], ['E', 'Aksi rahasia. Tahan'], ['F', 'Pindah ke kursi kosong. Tahan selagi semua menunduk'], ['C', 'Catatan dan surat Nara'], ['Esc', 'Jeda']];
  if (al !== 'papan') { l.pop(); l.pop(); l.push([al === 'gamepad' ? 'Start' : 'II', 'Jeda, catatan, dan surat Nara']); }
  const tiru = { W: 'Saat mereka minum', A: 'Saat mereka bertepuk tangan', D: 'Saat mereka tertawa', S: 'Tahan sampai kursi berderit', Spasi: 'Tekan sebentar untuk berpura-pura, tahan untuk menelan', Q: 'Berdiri dari kursi, atau duduk lagi' };
  for (const e of document.querySelectorAll('.kunci')) e.innerHTML = l.map(([k, t]) => `<kbd>${n[k] || k}</kbd><span>${al === 'sentuh' && tiru[k] || t}</span>`).join('');
};
UI.isiAkhirDaftar = function () {
  const s = G.simpanan.akhir || {}, e = $('mAkhir'); if (!e) return;
  const es = v => String(v).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  e.innerHTML = Object.entries(NASKAH.akhir).map(([id, a]) => {
    const n = s[id] || 0;
    if (n) return `<li class="buka"><b>Akhir ${a.huruf} — ${es(a.nama)}</b><small>Ditemukan ${n} kali. ${es(a.isyarat)}</small></li>`;
    return `<li><b>Akhir ${a.huruf} — Belum ditemukan</b><small>Isyarat: ${es(a.isyarat)}</small></li>`;
  }).join('');
};
UI.isiMenu = function () {
  this.isiCara(); this.isiAkhirDaftar(); $('bTanpa').hidden = !Object.keys(G.simpanan.akhir).length;
  const s = G.simpanan, l = s.lanjut, kd = kodeHarian();
  $('bLanjut').hidden = !l; $('bBaru').className = l ? 'lain' : '';
  if (l) $('bLanjut').textContent = `Lanjutkan: ${NASKAH.hidangan[l.n].nama}`;
  if ($('bHari')) UI.teks($('bHari'), `Jamuan Harian · ${kd}`);
  $('kes').value = s.kes;
  /* sinkronisasi Mode Tantangan */
  const m = G.mut, nMut = Object.keys(MUT_NAMA).filter(k => m[k]).length;
  for (const k of Object.keys(MUT_NAMA)) { const el = $(k); if (el) el.checked = !!m[k]; }
  if ($('tantAktif')) UI.teks($('tantAktif'), nMut ? `(${nMut} aktif)` : '');
  /* memori lintas sesi di kartu undangan */
  const km = $('mKenang');
  if (km) {
    let tk = '';
    if (s.terakhirKeluar && s.terakhirKeluar.nama) tk = `Kursimu masih hangat sejak kamu pergi di hidangan ${s.terakhirKeluar.nama}.`;
    else if (Object.keys(s.akhir || {}).length) tk = 'Taplak ini masih menyimpan bekas cangkirmu dari jamuan sebelumnya.';
    km.hidden = !tk; UI.teks(km, tk);
  }
  const n = Object.keys(s.akhir).length; if ($('bAkhirDaftar')) UI.teks($('bAkhirDaftar'), `Daftar akhir (${n}/6)`);
  const hrTamat = s.harianRekor && s.harianRekor[kd];
  UI.teks($('mRekor'), (n ? `Akhir ditemukan ${n} dari 6. ` : '') + (s.rekor[s.kes] ? `Rekor Tanpa Akhir ${s.rekor[s.kes]}. ` : '') + (hrTamat ? `Harian ${kd} selesai.` : ''));
};
UI.isiCatatan = function () {
  const es = v => String(v).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const d = G.petunjuk;
  const gKn = [...A.kenal].map(j => GERAK[j] ? GERAK[j].nama : j).join(', ');
  const tln = A.telan === 0 ? 'Belum menelan apa pun.' : A.telan < 3 ? `Sudah menelan ${A.telan} suap.` : `Sudah menelan ${A.telan} suap — tanganmu mulai mengikuti mereka sendiri.`;
  const mAkt = Object.keys(MUT_NAMA).filter(k => G.mut[k]).map(k => MUT_NAMA[k]);
  const infoTamb = (G.harian ? `Jamuan Harian ${G.harian.kode}. ` : '') + (mAkt.length ? `Tantangan: ${mAkt.join(', ')}. ` : '');
  if ($('jKeadaan')) UI.teks($('jKeadaan'), infoTamb + (gKn ? `Gerakan dikenal: ${gKn}. ` : '') + tln);
  const item = d.size ? [...d].map(i => `<li><b>${es(NASKAH.petunjuk[i].judul)}</b> ${es(NASKAH.petunjuk[i].teks)}</li>`) : ['<li>Belum ada. Perhatikan bisikan dan tulisan selama menunduk.</li>'];
  if (G.simpanan.terakhirKeluar || Object.keys(G.simpanan.akhir || {}).length) item.push('<li><b>Catatan meja</b> Bekas jari di tepi piringmu sudah ada bahkan sebelum kamu duduk.</li>');
  const lintas = teksLintasGim();
  if (lintas) item.push(`<li><b>Sobekan arsip</b> <em>${es(lintas)}</em></li>`);
  $('jDaftar').innerHTML = item.join('');
  if ($('jArsip')) $('jArsip').innerHTML = G.arsip.length ? G.arsip.slice().reverse().map(a => `<li><b>${es(a.j)}</b>${a.k === 'pikir' || a.k === 'rasa' ? `<em>${es(a.t)}</em>` : es(a.t)}</li>`).join('') : '<li><em>Belum ada percakapan atau kejadian yang tercatat.</em></li>';
  $('jSurat').innerHTML = NASKAH.surat.map(t => `<p>${t}</p>`).join('') + (lintas ? `<p class="kecil"><em>${es(lintas)}</em></p>` : '');
};
const buka = i => { $(i).classList.add('on'); const b = $(i).querySelector('button:not([hidden])'); if (b && !disentuh()) b.focus({ preventScroll: true }); }, tutup = i => $(i).classList.remove('on');

/* ---------- kurva stik konsol, layar, dan getar dual-rumble ---------- */
const DZ_STIK = .14;
function kurvaStik(x, y, kubik) {
  const m = Math.hypot(x, y);
  if (m <= DZ_STIK) return [0, 0];
  const n = Math.min(1, (m - DZ_STIK) / (1 - DZ_STIK));
  const g = kubik ? (n * n * n * .82 + n * .18) : (n * n * .35 + n * .65);
  return [(x / m) * g, (y / m) * g];
}
function hentiGetarPad() {
  if (!navigator.getGamepads) return;
  try {
    for (const gp of navigator.getGamepads()) {
      const va = gp && gp.connected && gp.vibrationActuator;
      if (va && typeof va.reset === 'function') va.reset().catch(() => { });
      else if (va && typeof va.playEffect === 'function') va.playEffect('dual-rumble', { startDelay: 0, duration: 0, weakMagnitude: 0, strongMagnitude: 0 }).catch(() => { });
    }
  } catch (e) { /* tidak didukung */ }
}
function getar(p, h) {
  if (!ATUR.getar || ATUR.lembut) return;
  if (HP && navigator.vibrate && p) { try { navigator.vibrate(p); } catch (e) { /* tidak didukung */ } }
  if (!navigator.getGamepads) return;
  const dur = h && h.dur ? h.dur : (Array.isArray(p) ? p.reduce((a, b) => a + b, 0) : (typeof p === 'number' ? p : 40));
  const weak = h && h.w !== undefined ? h.w : jepit(dur / 140, .14, .62);
  const strong = h && h.s !== undefined ? h.s : jepit(dur / 180, .06, .58);
  try {
    for (const gp of navigator.getGamepads()) {
      const va = gp && gp.connected && gp.vibrationActuator;
      if (!va || typeof va.playEffect !== 'function') continue;
      va.playEffect('dual-rumble', { startDelay: 0, duration: jepit(Math.round(dur), 16, 450), weakMagnitude: jepit(weak, 0, 1), strongMagnitude: jepit(strong, 0, 1) }).catch(() => { });
    }
  } catch (e) { /* tidak didukung */ }
}
const LAYAR = {
  tahan: false, jaga: null, _mintaJaga: false, get sedangPenuh() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }, get bisaPenuh() { const d = document.documentElement; return !!(d.requestFullscreen || d.webkitRequestFullscreen); },
  penuh(v) { const d = document.documentElement; try { if (!v) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return Promise.resolve(); } const f = d.requestFullscreen || d.webkitRequestFullscreen; if (!f) return Promise.resolve(); return Promise.resolve(f.call(d, { navigationUI: 'hide' })).then(() => HP && screen.orientation && screen.orientation.lock ? screen.orientation.lock('landscape') : 0).catch(() => { }); } catch (e) { return Promise.resolve(); } },
  get tegakKini() { return innerHeight > innerWidth * 1.05; },
  /* dipanggil dari ketukan pemain saat mulai atau lanjut main */
  siapHP() { if (!HP) return; if (!URL_UJI && !this.sedangPenuh) this.penuh(true); this.terjaga(); setTimeout(() => this.periksa(), 700); },
  terjaga() { if (!navigator.wakeLock || document.hidden || this.jaga || this._mintaJaga || !G.sedangMain) return; this._mintaJaga = true; navigator.wakeLock.request('screen').then(w => { this._mintaJaga = false; if (!G.sedangMain || document.hidden) { try { w.release(); } catch (e) { /* */ } return; } this.jaga = w; w.addEventListener('release', () => { if (this.jaga === w) this.jaga = null; }); }).catch(() => { this._mintaJaga = false; }); },
  lepasJaga() { if (!this.jaga) return; const w = this.jaga; this.jaga = null; try { w.release().catch(() => { }); } catch (e) { /* */ } },
  periksa() { const v = HP && this.tegakKini && !ATUR.tegak && G.sedangMain; this.tahan = v; $('putar').classList.toggle('on', v); if (v) KENDALI.lepasSemua(); },
  pasang() { addEventListener('resize', () => this.periksa()); $('bTegak').addEventListener('click', () => { ATUR.tegak = true; GUDANG.simpan('atur', ATUR); this.periksa(); });
    if (navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch (e) { /* */ }
    /* getar menemani bunyi & irama gerak meja yang terasa di badan */
    const petaGetar = [
      ['jantung', [16, 110, 12], { dur: 65, w: .18, s: .44 }],
      ['hentak', [130, 40, 68], { dur: 225, w: .62, s: .88 }],
      ['salah', 52, { dur: 112, w: .44, s: .56 }, [-.18, -.06, .12]],
      ['telan', [20, 42, 46], { dur: 108, w: .22, s: .48 }, [-.24, -.09, 0]],
      ['suap', 12, { dur: 30, w: .18, s: .08 }],
      ['minum', [12, 62, 14], { dur: 56, w: .20, s: .14 }],
      ['kunyahBareng', 18, { dur: 48, w: .26, s: .24 }],
      ['leher', 16, { dur: 44, w: .28, s: .16 }],
      ['tunduk', 18, { dur: 58, w: .16, s: .22 }],
      ['tepuk', 14, { dur: 28, w: .34, s: .18 }],
      ['ting', 10, { dur: 26, w: .24, s: .06 }],
    ];
    for (const [n, p, h, im] of petaGetar) {
      const a = BUNYI[n]; if (typeof a !== 'function') continue;
      BUNYI[n] = (...args) => {
        if (G.mode === 'main' || G.mode === 'akhir') {
          getar(p, h);
          if (im && P && P.hentakPostur) P.hentakPostur(...im);
        }
        return a(...args);
      };
    } },
};

/* ---------- mutu gambar ---------- */
const MUTU = {
  skala: 1, rata: 16, n: 0, _tUbah: 0, get tingkat() { return ATUR.mutu === 'otomatis' ? (HP ? 'rendah' : 'sedang') : ATUR.mutu; },
  terap() { const w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1, t = this.tingkat; const dasar = { rendah: Math.min(dpr, HP ? 1.25 : .85), sedang: Math.min(dpr, HP ? 1.35 : 1.15), tinggi: Math.min(dpr, HP ? 1.5 : 1.7) }[t]; const s = dasar * this.skala; const pw = Math.max(320, Math.round(w * s)), ph = Math.max(200, Math.round(h * s)); R3.setSize(pw, ph, false); PS.setEfek(ATUR.pasca !== false); PS.ukuran(pw, ph, { rendah: 0, sedang: 4, tinggi: 4 }[t]); const u = { rendah: 1024, sedang: 2048, tinggi: 3072 }[t]; const m = D.matahari.shadow; if (m.mapSize.x !== u) { m.mapSize.set(u, u); if (m.map) { m.map.dispose(); m.map = null; } } KAM.aspect = w / h; const baseFov = KAM.aspect >= 1.2 ? 55 : jepit(2 * Math.atan(Math.tan(.62) / KAM.aspect) * 180 / PI, 58, 82); KAM._baseFov = baseFov; KAM.fov = baseFov; KAM.updateProjectionMatrix(); },
  ukur(ms) { if (ATUR.mutu !== 'otomatis' || ms > 200 || (P && (P.transit || P.cine))) return; this.rata = campur(this.rata, ms, .035); const skrg = performance.now(); if (skrg - this._tUbah < 4500) return; if (++this.n < 120) return; if (this.rata > 24 && this.skala > .55) { this.skala = Math.max(.55, this.skala * .85); this.n = 0; this._tUbah = skrg; this.terap(); } else if (this.rata < 11.5 && this.skala < 1 && this.n >= 240) { this.skala = Math.min(1, this.skala * 1.12); this.n = 0; this._tUbah = skrg; this.terap(); } },
};

/* ---------- suara latar mengikuti keadaan ---------- */
const LATAR = { tL: 0, tJ: 0, tD: 1.4, langkah(dt) { if (!BUNYI.siap) return; const n = A.jumlahTatap / A.batas, snT = A.sunyiTatap ? 1 : 0, sp = 1 - Math.max(G.senyap, snT * .88), hid = ['main', 'jalan', 'akhir', 'menu'].includes(G.mode) ? 1 : 0; const so = 1 - D.sore * .7; BUNYI.putar('tonggeret', { keras: .42 * sp * hid * so * (1 - .35 * n) * (1 - .06 * A.telan), halus: G.senyap || snT ? .02 : .5, laju: 1 - .17 * (G.suram || 0) }); BUNYI.putar('dasar', { keras: 1.5 * (G.suram || 0) * sp * hid, halus: G.senyap ? .05 : 1.2 }); BUNYI.putar('makan', { pos: this.pm || (this.pm = new V3()).set(P.x * .3, .9, P.z - 2.6 * (P.s ? 0 : 1)), keras: snT ? 0 : 1.1 * (K.makan ? 1 : 0) * hid * jepit(1 - n * .9) * (1 - .75 * (K.serempak || 0)), dekat: 3, halus: snT ? .015 : .12 }); this.pm.set(P.x * .3, .9, P.z - 2.6 * (P.s ? 0 : 1)); BUNYI.putar('kain', { keras: .3 * hid * (1 - .82 * Math.max(G.senyap, snT * .8)), halus: snT ? .04 : .4 });
    /* denting porselen kecil yang sporadis dari 40 tamu makan, langsung putus total ketika hening */
    if (K.makan && !snT && G.senyap < .3 && (G.mode === 'main' || G.mode === 'menu')) { this.tD -= dt; if (this.tD <= 0) { this.tD = .7 + Math.random() * 1.9; const c = K.tamu.filter(t => t.ada && !t.tatap); if (c.length) { const t = c[Math.floor(Math.random() * c.length)]; BUNYI.denting({ pos: { x: t.x * .72, y: MEJA.t + .05, z: t.z }, keras: .38 * (1 - n * .6) }); } } }
    if (N.ada) { const h = N.kepalaDunia; if (!A.bekukan || N.pos.z > -9) BUNYI.putar('lalat', { pos: h, keras: (G.tanpaLalat ? 0 : 1.5) * hid, dekat: .9, jauh: 1.1 }); if (N.lj > .12) { this.tL -= dt * N.lj; if (this.tL <= 0) { this.tL = .62; BUNYI.langkahNyonya({ pos: new V3(h.x, .1, h.z), keras: 1.2 }); } } } else if (!A.bekukan) BUNYI.putar('lalat', { keras: 0 }); BUNYI.telinga(G.mode === 'main' || G.mode === 'akhir' ? halus(.25, .95, P.tunduk) : 0);
    /* ruang akustik dinamis: halaman terbuka vs tunduk pengap vs vakum kering (Hidangan 5 cermin / hening total) */
    const modeRuang = G.mode === 'main' && (A.cermin || K.ikut || G.senyap >= .85 || A.sunyiTatap || A.bekukan) ? 'sunyi' : ((G.mode === 'main' || G.mode === 'akhir') && (P.tunduk > .55 || P.bawah) ? 'tunduk' : 'halaman');
    BUNYI.aturRuang(modeRuang);
    { const w = K.waktu, f = (w % 4.6) / 4.6, s = Math.sin(w * 8.5) > .5; if (s && !this.sK && f > .5 && K.makan && !snT && (K.serempak || 0) > .3 && G.mode === 'main') BUNYI.kunyahBareng(.75 * K.serempak * (1 - .6 * G.senyap), P.x * .3, P.z); this.sK = s; }
    if (G.mode === 'main') { const takut = N.ada && A.nyonyaDekat(1.5); this.tN = (this.tN || 0) - dt; if (takut) { this.nTahan = 1; this.tN = Math.max(this.tN, .5); } else if (this.nTahan) { this.nTahan = 0; this.tN = 2.4; BUNYI.napasku(.8, true); } else if (this.tN <= 0) { const k = Math.max(P.tunduk * .75, jepit((P.tegang - .3) * 1.1)); this.tN = campur(3.7, 2.2, P.tegang); if (k > .12) BUNYI.napasku(k); } }
    if (P.tegang > .42 && G.mode === 'main') { this.tJ -= dt; if (this.tJ <= 0) { this.tJ = campur(1.05, .55, P.tegang); BUNYI.jantung(campur(.25, .95, P.tegang)); } } } };

/* ---------- satu langkah dunia, terpisah dari menggambar ---------- */
function langkahDunia(dt) {
  G.dt = dt; if (G.mode === 'main' || G.mode === 'akhir' || G.mode === 'jalan') G.waktuMain += dt;
  J.langkah(dt); if (!A.kelebihan) JS.langkah(dt); A.langkah(dt); G.obLangkah(dt);
  if (G.mode === 'menu' || G.mode === 'muat') langkahMenu(dt); else P.langkah(dt);
  K.langkah(dt); N.langkah(dt);
  T.langkah(dt, { x: P.bx, z: P.bz, yawBadan: P.yawBadan, berdiri: P.berdiri, tunduk: P.tunduk, jalan: P.jalan, transit: !!P.transit, pucat: P.pucat, gemetar: P.gemetar * ATUR.guncang / 100, guncang: ATUR.guncang / 100, lembut: ATUR.lembut, telan: A.telan, isyAktif: A.isyAktif, tubuhAktif: A.tubuh ? A.tubuh.j : '', makanMeja: K.makan && !A.cermin });
  /* ayunan napas halus tubuh & respons irama sendok di meja saat duduk (gelas tetap terkunci) */
  if (T && T.g) {
    const skG = (ATUR.guncang / 100) * (ATUR.lembut ? .45 : 1);
    const dudukTenang = G.mode === 'main' && !P.jalan && !P.transit && !T.pegangGelas && P.berdiri < .35 && skG > 0;
    const dyTubuh = dudukTenang ? (Math.sin(P.w * (1.38 + P.tegang * 1.55)) * (.0022 + P.tegang * .0022) + (P._sr ? P._sr.y * .22 : 0)) * skG : 0;
    T.g.position.set(0, jepit(dyTubuh, -.0045, .0045), 0);
    T.g.updateMatrixWorld();
    if (T.sendok && T.sendok.visible && dudukTenang && P._sr) {
      const m = T.sendok.matrix, e = m.elements;
      e[13] -= T.g.position.y;
      const gMeja = (P._sr.p * .018 + Math.sin(P.w * 2.1) * .0008 * Math.min(A.telan, 6)) * skG;
      e[12] += gMeja * Math.cos(P.yawBadan);
      e[14] -= gMeja * Math.sin(P.yawBadan);
      T.sendok.updateMatrixWorld(true);
    }
  }
  D.kursiIkut(K, P); D.langkah(dt, Math.max(G.senyap, A.sunyiTatap ? 1 : 0, A.bekukan ? 1 : 0)); G.goyang = Math.max(0, G.goyang - dt * 1.5);
}
function langkahMenu(dt) { const w = K.waktu, sk = (ATUR.guncang / 100) * (ATUR.lembut ? .45 : 1); if (KAM._baseFov && Math.abs(KAM.fov - KAM._baseFov) > .025) { KAM.fov = KAM._baseFov; KAM.updateProjectionMatrix(); } KAM.position.set(1.05 + Math.sin(w * .11) * .12 * sk, 1.52 + Math.sin(w * .17) * .03 * sk, 10.15 + Math.sin(w * .08) * .06 * sk); const tx = 1.05 + (innerWidth > 900 ? 1.05 : 0), l = Pemain._l || (Pemain._l = new V3()); l.set(tx, 1.18, 6); KAM.lookAt(l); KAM.updateMatrixWorld(); const v = G._v || (G._v = new V3()); v.set(G.kx * 2 - 1, 1 - G.ky * 2, .5).unproject(KAM).sub(KAM.position).normalize(); const jr = 2.6; K.targetPemain.lerp(v.multiplyScalar(jr).add(KAM.position), 1 - Math.exp(-6 * dt)); for (const t of K.tamu) t.tatap = t.tatapMenu ? 1 : 0; P.tegang = 0; P.kelopak = 0; P.bx = P.x; P.bz = P.z; }
let hitungBayang = 0;
function gambar() {
  K.gambar(KAM); for (const t of K.tamu) { if (t.gelas && t.ada && t.mTangan) { D.gelasDiTangan(t.s, t.k, t.mTangan); t._pg = 1; } else if (t._pg) { t._pg = 0; D.gelasDiTangan(t.s, t.k, null); } } if (G.mode !== 'menu') { if (T.pegangGelas) { T.t[1].updateMatrixWorld(); D.gelasDiTangan(P.s, P.k, T.t[1].matrix); T._pg = 1; } else if (T._pg) { T._pg = 0; D.gelasDiTangan(P.s, P.k, null); } }
  const u = PS.u; u.uTelan.value = P.pucat; { const v = G.mode === 'menu' ? 0 : G.mode === 'jalan' ? 0 : G.suramSasar || 0; G.suram = dekati(G.suram || 0, v, .28, G.dt || .016); u.uSuram.value = G.suram; D.aturKabut(G.suram * .8); if (D.warnaAkhir) u.uRona.value.set(...D.warnaAkhir); } u.uTegang.value = P.tegang; u.uTatap.value = dekati(u.uTatap.value, G.mode === 'main' ? jepit(A.jumlahTatap / A.batas) : 0, 2.2, G.dt || .016); u.uLembut.value = ATUR.lembut ? 1 : 0; u.uKelopak.value = P.kelopak; u.uTerang.value = .62 + ATUR.terang / 50 * .38; u.uBisu.value = dekati(u.uBisu.value, A.kelebihan ? .8 : Math.max(G.senyap, A.sunyiTatap ? .65 : 0) * .25, 4, G.dt || .016); u.uSore.value = D.sore; u.uTekan.value = dekati(u.uTekan.value, P.tegang > .6 ? P.tegang : 0, 2, G.dt || .016);
  const sunyiPanas = Math.max(G.senyap, A.sunyiTatap ? 1 : 0, A.bekukan ? 1 : 0);
  if (ATUR.lembut || ATUR.pasca === false) { u.uPanas.value = 0; }
  else {
    const panasTarget = sunyiPanas >= .72 ? 0 : (1 - D.sore * .72) * (1 - jepit(sunyiPanas / .72, 0, 1));
    u.uPanas.value = dekati(u.uPanas.value, panasTarget, sunyiPanas >= .72 ? 14 : 3, G.dt || .016);
    if (u.uPanas.value < .001 && panasTarget === 0) u.uPanas.value = 0;
  }
  u.uWaktuPanas.value = D.waktuPanas % 200;
  if (MUTU.tingkat === 'rendah') { R3.shadowMap.autoUpdate = false; if (hitungBayang++ % 3 === 0) R3.shadowMap.needsUpdate = true; } else R3.shadowMap.autoUpdate = true; PS.gambar(ADEGAN, KAM, K.waktu, D.waktuPanas); BUNYI.pendengar(KAM);
}
let terakhir = 0; function putaran(t) { requestAnimationFrame(putaran); const ms = terakhir ? t - terakhir : 16; terakhir = t; if (document.hidden) return; let dt = Math.min(.1, ms / 1000); KENDALI.langkah(dt); if (G.mode === 'jeda' || LAYAR.tahan) { return; } if (G.mode !== 'selesai') { while (dt > 0) { const s = Math.min(dt, 1 / 30); langkahDunia(s); dt -= s; } } LATAR.langkah(Math.min(.1, ms / 1000)); UI.langkah(Math.min(.1, ms / 1000)); gambar(); MUTU.ukur(ms); }

/* ---------- pemasangan ---------- */
/* gambar sekali semua benda, termasuk yang masih tersembunyi, supaya kemunculan pertamanya tidak tersendat */
/* semua bahan disusun kartu grafis bersamaan di latar, bukan satu per satu saat pertama kali digambar */
function susunBahan() {
  if (!R3.compileAsync || !R3.extensions.has('KHR_parallel_shader_compile')) return Promise.resolve(); const t = [];
  try { R3.setRenderTarget(PS.rt); t.push(R3.compileAsync(ADEGAN, KAM)); for (const [m, ke] of PS.daftar()) { PS.segi.material = m; R3.setRenderTarget(ke); t.push(R3.compileAsync(PS.sc, PS.kam)); } } catch (e) { /* nanti disusun saat digambar */ } R3.setRenderTarget(null);
  return Promise.race([Promise.all(t), new Promise(r => setTimeout(r, 12000))]);
}
function panaskan() { const l = []; ADEGAN.traverse(o => { if (o === ADEGAN || o.isLight || (!o.isMesh && !o.isGroup && !o.isLine && !o.isPoints && !o.isSprite)) return; l.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; }); try { gambar(); } finally { for (const [o, v, f] of l) { o.visible = v; o.frustumCulled = f; } } }
function pasangMenu() {
  const isi = [['suara', 'Volume', 'r', 0, 100], ['peka', 'Kepekaan pandangan', 'r', 5, 100], ['terang', 'Kecerahan', 'r', 0, 100], ['guncang', 'Guncangan kamera', 'r', 0, 100], ['mutu', 'Mutu gambar', 's', { otomatis: 'Otomatis', rendah: 'Rendah', sedang: 'Sedang', tinggi: 'Tinggi' }], ['pasca', 'Efek layar penuh (silau & butir)', 'c'], ['ukuranTeks', 'Ukuran teks', 's', { kecil: 'Kecil', sedang: 'Sedang', besar: 'Besar' }], ['petunjuk', 'Petunjuk gerakan', 's', { otomatis: 'Ikut kesulitan', selalu: 'Selalu', tidak: 'Tidak pernah' }], ['hitung', 'Hitungan tatapan', 's', { otomatis: 'Ikut kesulitan', selalu: 'Selalu', tidak: 'Tidak pernah' }], ['teks', 'Keterangan bunyi', 'c'], ['tigaD', 'Suara 3D untuk headphone', 'c'], ['lembut', 'Kejutan lebih lembut', 'c'], ['tekan', 'Menunduk cukup ditekan sekali', 'c'], ['balikY', 'Balik arah atas-bawah', 'c']]; if ((navigator.vibrate && HP) || 'getGamepads' in navigator) isi.push(['getar', 'Getar', 'c']);
  for (const w of document.querySelectorAll('.setelan')) for (const [k, n, j, a, b] of isi) { const l = buat('label', 'st'); l.appendChild(buat('span', '', n)); let e, ctrl; if (j === 'r') { e = buat('input'); e.type = 'range'; e.min = a; e.max = b; e.value = ATUR[k]; const o = buat('output', 'val', `${ATUR[k]}%`); o.dataset.vk = k; ctrl = buat('span', 'rng-w'); ctrl.append(e, o); } else if (j === 'c') { e = buat('input'); e.type = 'checkbox'; e.checked = ATUR[k]; ctrl = e; } else { e = buat('select'); for (const q in a) { const o = buat('option', '', a[q]); o.value = q; e.appendChild(o); } e.value = ATUR[k]; ctrl = e; } e.dataset.k = k; e.addEventListener('input', () => { ATUR[k] = j === 'c' ? e.checked : j === 'r' ? +e.value : e.value; GUDANG.simpan('atur', ATUR); document.querySelectorAll(`[data-k="${k}"]`).forEach(q => { if (q !== e) { if (j === 'c') q.checked = e.checked; else q.value = e.value; } }); if (j === 'r') document.querySelectorAll(`[data-vk="${k}"]`).forEach(o => { o.textContent = `${ATUR[k]}%`; }); BUNYI.aturVolume(ATUR.suara / 100); BUNYI.aturLembut(ATUR.lembut); BUNYI.aturTigaD(ATUR.tigaD); if (k === 'teks' && !ATUR.teks) { UI.dBunyi.forEach(x => x.e.remove()); UI.dBunyi = []; } if (k === 'ukuranTeks') terapUkuranTeks(); if (k === 'mutu' || k === 'pasca') { MUTU.skala = 1; MUTU.n = 0; MUTU.terap(); if (G.mode === 'jeda') gambar(); } if ((k === 'terang' || k === 'lembut') && G.mode === 'jeda') gambar(); }); l.appendChild(ctrl); w.appendChild(l); }
  const hal = (i, h) => { for (const e of $(i).querySelectorAll('.hal')) e.hidden = e.dataset.h !== h; $(i).querySelector('.kotak').scrollTop = 0; const b = $(i).querySelector(`.hal[data-h="${h}"] button`); if (b && !disentuh()) b.focus({ preventScroll: true }); }; UI.hal = hal;
  for (const b of document.querySelectorAll('[data-ke]')) b.addEventListener('click', () => { BUNYI.klik(); hal(b.closest('.lay').id, b.dataset.ke); });
  $('kes').addEventListener('change', e => { G.simpanan.kes = e.target.value; GUDANG.simpan('simpan', G.simpanan); UI.isiMenu(); UI.teks($('kesKet'), KET_KES[e.target.value]); }); UI.teks($('kesKet'), KET_KES[G.simpanan.kes]);
  for (const k of Object.keys(MUT_NAMA)) { const el = $(k); if (el) el.addEventListener('change', () => { G.mut[k] = el.checked; GUDANG.simpan('simpan', G.simpanan); UI.isiMenu(); }); }
  $('bBaru').addEventListener('click', () => G.baru()); $('bLanjut').addEventListener('click', () => G.lanjutkan()); if ($('bHari')) $('bHari').addEventListener('click', e => G.mulaiHarian(!!e.shiftKey)); $('bTanpa').addEventListener('click', () => G.tanpaAkhir()); $('bSurat').addEventListener('click', () => UI.suratTerbuka && UI.suratTerbuka()); $('bTerus').addEventListener('click', () => G.lanjut()); $('bMenu').addEventListener('click', () => G.keMenu()); $('bMenu2').addEventListener('click', () => G.keMenu()); $('bUlang').addEventListener('click', () => { tutup('akhir'); const apa = $('bUlang').dataset.apa; if (apa === 'tanpa') G.tanpaAkhir(); else if (apa === 'harian') G.mulaiHarian(false); else if (apa === 'harianTanpa') G.mulaiHarian(true); else G.lanjutkan(); }); $('bRingan').addEventListener('click', () => { tutup('akhir'); G.simpanan.lanjut.kes = G.simpanan.kes = 'santai'; G.lanjutkan(); });
  for (const b of document.querySelectorAll('.penuh')) b.addEventListener('click', () => LAYAR.penuh(!LAYAR.sedangPenuh)); if (!LAYAR.bisaPenuh) for (const b of document.querySelectorAll('.penuh')) b.hidden = true;
}
const KET_KES = { santai: 'Waktu meniru panjang, petunjuk selalu tampil, tatapan tidak menular.', biasa: 'Petunjuk hanya di awal. Tatapan yang dibiarkan akan menular.', kelam: 'Hampir tanpa petunjuk, waktunya sempit, dan tamu mudah curiga.' };
function mulai() {
  document.body.dataset.alat = KENDALI.alat; const cv = $('cv'); try { R3 = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: URL_UJI }); } catch (e) { $('muat').innerHTML = '<p>Peramban ini tidak bisa menampilkan gambar 3D (WebGL2). Coba aktifkan akselerasi perangkat keras, atau pakai Chrome, Edge, atau Firefox terbaru.</p>'; return; }
  R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFShadowMap; R3.toneMapping = THREE.NoToneMapping; ADEGAN = new THREE.Scene(); KAM = new THREE.PerspectiveCamera(62, 1.7, .03, 120); const mt = MUTU.tingkat === 'rendah' ? 0 : 1; D = new Dunia(ADEGAN, mt); K = new Kerumunan(ADEGAN, mt); N = new Nyonya(ADEGAN, D); T = new TubuhSendiri(ADEGAN); PS = new Pasca(R3); J = new Penjadwal(); JS = new Penjadwal(); A = new Aturan(); P = new Pemain();
  { const b = new THREE.MeshPhongMaterial({ vertexColors: true, color: 0x857d72, shininess: 20, specular: 0x222222 }), g = G.tanganBawah = new THREE.Group(); g.tangan = new THREE.Mesh(TUBUH.tangan(1, 1.5, 14, [.30, .22, .17]), b); g.lengan = new THREE.Mesh(warnaiGeo(TUBUH.ruas(.5, .023, .034, 16), 1, 1, 1), b); g.tangan.scale.setScalar(1.25); g.lengan.scale.set(1.25, 1.1, 1.25); g.tangan.castShadow = g.lengan.castShadow = true; g.add(g.tangan, g.lengan); } G.tanganBawah.visible = false; ADEGAN.add(G.tanganBawah); { const q = [[-.075, 0, .012], [-.05, .001, -.014], [-.02, .002, .008], [.002, .005, 0], [.016, .009, .012], [.006, .010, .020], [-.004, .006, .008], [.018, .002, -.006], [.05, .001, .010], [.082, 0, -.006]].map(a => new V3(...a)); G.benang = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 60, .0033, 6), new THREE.MeshPhongMaterial({ color: 0xc01414, emissive: 0x5a0606, shininess: 8 })); G.benang.visible = false; G.benang.castShadow = true; ADEGAN.add(G.benang); } MUTU.terap(); { let tn = 0; addEventListener('resize', () => { clearTimeout(tn); tn = setTimeout(() => MUTU.terap(), HP ? 160 : 0); }); } LAYAR.pasang(); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (G.sedangMain) G.jeda(); }); cv.addEventListener('webglcontextrestored', () => { D.matahari.shadow.needsUpdate = true; MUTU.terap(); gambar(); });
  Penjadwal.padaGalat = j => G.pulih(j.nama); pasangMenu(); KENDALI.pasang(); G.bersihkan(); G.menu(); for (let i = 0; i < 40; i++) langkahDunia(1 / 30);
  const siap = () => { panaskan(); gambar(); tutup('muat'); BUNYI.siapkan();
  if (URL_UJI) window.JAMUAN = { G, K, D, N, T, P, A, J, JS, UI, PS, R3, KENDALI, ATUR, MUTU, BUNYI, NASKAH, SERAM, KAM, ADEGAN, langkah: langkahDunia, gambar, ui: d => UI.langkah(d), kendali: d => KENDALI.langkah(d), latar: d => LATAR.langkah(d), Cermin, kodeHarian, bijiHarian, cekLintasGim, teksLintasGim }; else requestAnimationFrame(putaran); };
  susunBahan().then(siap, siap);
}
addEventListener('load', () => setTimeout(mulai, 30));
