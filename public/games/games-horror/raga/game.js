'use strict';
/* Raga: sore (menata rumah) dan pagi (mencari bukti). Malam, kaset, dan akhir ada di malam.js. */
const D = Dunia.D, PI = Math.PI, HR = ['', 'pertama', 'kedua', 'ketiga', 'keempat', 'kelima'];
let W, S = null, st = null, fase = '', F = {}, bawa = null, asal = null, garap = null, garapT = 0, langkahS = 0, kiri = 0, tm = 0, gucang = 0, kedipL = 1, LOOP = {}, cerminT = 0;
const lid = { v: 0, t: 0, k: 6 }; /* kelopak: 0 terbuka, 1 tertutup */
const FX = { gray: 0, vig: .3, tint: null, fade: 1, tear: 0, fov: 72, lampK: 1 };

/* ---------- suara ---------- */
const SFX = { garuk: .5, derit: .32, tutup: .6, gedor: .9, dorong: .6, laci: .4, kaleng: .55, lonceng: .5, napas: .3, tidur: .3, kejut: .85, hantam: .9, telepon: .5, kaset: .4, pisau: .5, kursi: .5, ayam: .4, kunci: .5, gembok: .6, bisik: .3, tepung: .3, tali: .35, langkah1: .22, langkah2: .22, langkah3: .22, langkah4: .22, lb1: .5, lb2: .5, lb3: .5, lt1: .42, lt2: .42, lt3: .42, air: .55, kain: .5, gas: .6, gagang: .6 };
const CAD = { garuk: t => Snd.fx.drag(t, .3), derit: t => Snd.fx.creak(t), tutup: t => Snd.fx.knock(t, 1), gedor: t => Snd.fx.knock(t, 5, .24), dorong: t => Snd.fx.drag(t), laci: t => Snd.fx.drag(t, .25), kaleng: t => Snd.fx.tick(t), lonceng: t => [0, .1, .24].forEach(q => Snd.tone({ f: 2100 + q * 900, d: .5, g: .2, t: q, to: t })), kejut: () => Snd.fx.sting(1), hantam: t => { Snd.fx.knock(t, 1); Snd.fx.drop(); }, telepon: t => { for (let i = 0; i < 14; i++) Snd.tone({ f: i & 1 ? 1180 : 940, d: .07, g: .2, t: i * .06, to: t }); }, kunci: t => Snd.fx.click(t), gembok: t => Snd.fx.click(t), kursi: t => Snd.fx.drag(t, .3), pisau: t => Snd.fx.knock(t, 1), kaset: () => Snd.fx.click(), langkah1: () => Snd.fx.step(false), langkah2: () => Snd.fx.step(false), langkah3: () => Snd.fx.step(false), langkah4: () => Snd.fx.step(false) };
CAD.gagang = CAD.gembok; CAD.air = t => Snd.noise({ f: 900, f2: 1700, d: .7, a: .1, g: .3, to: t }); CAD.kain = t => Snd.noise({ f: 1500, d: .4, a: .08, g: .2, to: t }); CAD.gas = t => { Snd.fx.click(t); Snd.noise({ f: 500, d: 1.6, a: .1, g: .3, to: t }); };
const GETAR = {
  gedor: { p: [40, 70, 45, 70, 60], h: { dur: 220, weak: .45, strong: .82 } },
  hantam: { p: [170], h: { dur: 210, weak: .62, strong: .98 } },
  kejut: { p: [80, 40, 160], h: { dur: 240, weak: .72, strong: .92 } },
  dorong: { p: [30], h: { dur: 85, weak: .26, strong: .48 } },
  kaset: { p: 24, h: { dur: 52, weak: .34, strong: .26 } },
  kunci: { p: 16, h: { dur: 34, weak: .26, strong: .12 } },
  gembok: { p: 26, h: { dur: 56, weak: .32, strong: .42 } },
  gagang: { p: 20, h: { dur: 44, weak: .28, strong: .24 } },
  tutup: { p: 24, h: { dur: 62, weak: .24, strong: .42 } },
  derit: { p: 14, h: { dur: 46, weak: .18, strong: .08 } },
  garuk: { p: 18, h: { dur: 58, weak: .24, strong: .08 } },
  telepon: { p: [24, 48, 24], h: { dur: 110, weak: .34, strong: .14 } }
};
/* bunyi di dunia; tanpa posisi berarti di kepala pemain. o.t: tunda (detik) */
function bunyi(k, x, z, o = {}) { if (!Snd.ready) return { stop() { }, set() { }, d: 1 }; if (o.t) { const t = o.t; after(t, () => bunyi(k, x, z, { ...o, t: 0 })); return; } const gt = GETAR[k]; if (gt && opt.getar && !(opt.soft && k === 'kejut') && (x === undefined || x === null || dist(x, z, P.x, P.z) < 5.5)) Kendali.getar(gt.p, gt.h); const g = (o.g ?? 1) * (SFX[k] || .5), to = x === undefined || x === null ? null : Snd.once(x, o.y ?? 1, z, { ref: o.ref || 1.4, send: o.send ?? .5 }, (Snd.lama(k) || 2) / (o.rate || 1) + 2.5); if (Snd.ada(k)) return Snd.main(k, { ...o, g, to, rate: o.rate || 1 }); (CAD[k] || (() => { }))(to || undefined); return { stop() { }, set() { }, d: 1 }; }
/* kalimat bersuara: teks dipecah per kalimat dan dibagi menurut panjangnya */
let ucap = null;
function bicara(k, o = {}) {
  hentiBicara(); const t = SUARA[k], d = Snd.lama(k) / (o.rate || 1), q = t.match(/[^.!?]+[.!?]+/g) || [t], n = q.reduce((a, s) => a + s.length + 7, 0), kls = o.kelas ?? k[0], me = ucap = { k, sisa: d, h: null, id: Math.random() }; let w = 0;
  const to = o.x === undefined ? null : Snd.once(o.x, o.y ?? 1.5, o.z, { ref: o.ref || 1.5, send: o.send ?? .4 }, d + 2); if (Snd.ada(k) && Snd.ready) me.h = Snd.main(k, { ...o, g: o.g ?? .9, to }); else Snd.voice(t, k[0] === 'h' ? 105 : k[0] === 'g' ? 130 : 210, to || undefined, { whisper: k[0] === 'r', step: d / Math.max(4, Math.min(28, t.length / 2.4)), g: .3 });
  for (const s of q) { const l = (s.length + 7) / n * d; after(w, () => { if (ucap === me && !o.bisu) say((o.nama === false ? '' : '') + s.trim(), l + .25, kls); }); w += l; } after(d, () => { if (ucap === me) { ucap = null; if (o.lalu) o.lalu(); } }); return d;
}
function hentiBicara() { if (ucap) { if (ucap.h) ucap.h.stop(.2); ucap = null; say('', .1); } }
/* latar: l_* bergulir dan bersilang halus */
function latar(k, g = .5) { for (const q in LOOP) if (q !== k) { LOOP[q].set(0, .8); const l = LOOP[q]; setTimeout(() => l.stop(), 2600); delete LOOP[q]; } if (k && !LOOP[k] && Snd.ready) LOOP[k] = Snd.main(k, { loop: true, g, a: 1.6, suasana: true }); else if (k && LOOP[k]) LOOP[k].set(g, .8); }

/* suara rumah: jam, keran, kulkas, dan radio tetangga, selalu dari tempatnya masing-masing.
   Dengan mata tertutup pun telinga tahu tubuhmu sedang di ruang mana. */
const SR = { jamD: [1.55, 1.8, -.35, .75], tetes: [2.9, .9, 1.75, .5], kulkas: [-.35, .9, -4.85, .7], radio: [5.2, 1.2, 7.3, .85] }; let RS = {}, rsT = 0;
function suaraRumah(mau, t = .5) {
  for (const k in RS) if (!mau || !mau[k]) { const q = RS[k]; q.m.stop(t); setTimeout(() => q.s.kill(), t * 1000 + 300); delete RS[k]; } if (!mau || !Snd.ready) return; rsT = 0;
  for (const k in mau) { const q = SR[k]; if (!Snd.ada(k)) continue; if (RS[k]) { RS[k].m.set(mau[k] * q[3], t); continue; } const s = Snd.at(q[0], q[1], q[2], { ref: 1.2, hrtf: false, send: .2 }); RS[k] = { s, m: Snd.main(k, { loop: true, g: mau[k] * q[3], a: 1.2, to: s.in }) }; }
}
function ruangAudio(x = P.x, z = P.z) {
  if (!W) return;
  const k = (Geo.inRoom(x, z) || {}).k;
  Snd.setRoom(k === 'mandi' || k === 'dapur' ? 'ubin' : (k === 'kamar' || k === 'gudang' || k === 'belakang') ? 'kamar' : 'tamu');
}
function dengarRumah() { if ((rsT -= dt) > 0) return; rsT = .2; ruangAudio(); for (const k in RS) { const q = SR[k]; RS[k].s.muffle(k === 'radio' ? (P.z > 6.4 ? .3 : pintuW('depan').open ? .42 : .56) : Geo.blocked(P.x, P.z, q[0], q[2], 1.95) ? .42 : 0); } }

/* ---------- penyimpanan, lintas sesi, tantangan, harian ---------- */
function punyaLuar(k) {
  try {
    const raw = localStorage.getItem(k);
    if (!raw) return false;
    const v = JSON.parse(raw);
    if (Array.isArray(v)) return v.length > 0;
    if (v && typeof v === 'object') return Object.keys(v).length > 0;
    return !!v;
  } catch (e) { return false; }
}
const mutAktif = k => !!(S && S.mut ? S.mut[k] : opt[k]);
function kodeHarian() { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function labelHarian(k = kodeHarian()) { const s = String(k); return s.slice(6, 8) + '/' + s.slice(4, 6) + '/' + s.slice(0, 4); }
function simpan(f) { S.fase = f; S.rumah = st; store.set('save', S); }
const tenagaAwal = h => Math.max(2, [0, 5, 6, 7, 7, 8][h] + (S.bonus || 0) - S.luka + (opt.dif === 0 ? 1 : opt.dif === 2 ? -1 : 0) - (mutAktif('mutTenaga') ? 1 : 0));
function baru(extra) {
  const hr = extra && extra.harian ? +extra.harian : 0;
  const mut = { mutTenaga: !!opt.mutTenaga, mutKaset: !!opt.mutKaset, mutSunyi: !!opt.mutSunyi };
  S = { hari: 1, fase: 'buka', benih: hr || (Math.random() * 1e6 | 0), harian: hr, mut, memQuit: store.get('lastQuit', null), luka: 0, tamu: 0, bonus: 0, catatan: [], mimpi: [], intip: 0, melek: 0, tini: [], hold: [], dif: opt.dif, lihat: {}, tahu: {}, hafal: {}, lawan: 0, percaya: 0 };
  if (hr) {
    const dr = Raga.acak(hr ^ 0x51a7);
    const kursiPos = [[-2.3, -3.05, 0], [-1.05, 4.1, .5], [-1.1, -3.55, .3]][dr() * 3 | 0];
    const kunciDi = ['gantungan', 'bufet', 'kasur'][dr() * 3 | 0];
    S.harianSet = { kursi: kursiPos, kunci: kunciDi, tepung: dr() < .45 ? 1 : 2 };
    S.harianKet = 'Malam Harian ' + labelHarian(hr) + ' — benih kaset ' + hr + '. Kunci bermula ' + Dunia.TEMPAT[kunciDi].di + ', tepung ' + S.harianSet.tepung + ' genggam.';
  }
  st = Raga.rumahBaru(); S.rumah = st;
}

/* ---------- pintu dan tubuh pemain ---------- */
const pintuW = id => W.P[id];
function setPintu(id, b, diam) { st.pintu[id] = b ? 1 : 0; const d = pintuW(id); d.open = !!b; if (id === 'kamar') Dunia.pintuCahaya(); if (!diam) { bunyi(b ? 'derit' : 'tutup', d.x, d.z, { rate: b ? 1.5 : 1, g: .8 }); if (b && Snd.ready) { } } }
function sinkron(langsung) { for (const id in W.P) { const d = W.P[id], t = st.pintu[id] ? 1 : 0; d.open = !!t; d.tg = t; if (langsung) d.sw = t; } Dunia.pintuCahaya(); }
function gerakPintu() { for (const id in W.P) { const d = W.P[id]; d.tg = d.open ? (d.tgV ?? 1) : 0; d.sw += (d.tg - d.sw) * Math.min(1, dt * 5); if (Math.abs(d.tg - d.sw) < .004) d.sw = d.tg; } }
const swMap = () => { const o = {}; for (const id in W.P) o[id] = W.P[id].sw; return o; };
/* bunyi langkah menurut lantainya: ubin basah, teras berpasir, atau tegel rumah */
const tapak = (x, z) => { const k = (Geo.inRoom(x, z) || {}).k, n = m => 1 + (Math.random() * m | 0); return k === 'mandi' && Snd.ada('lb1') ? 'lb' + n(3) : k === 'teras' && Snd.ada('lt1') ? 'lt' + n(3) : 'langkah' + n(4); };
function langkah(g = 1, rate = 1) { bunyi(tapak(P.x, P.z), null, null, { g, rate: rate * R(.92, 1.08) }); }
function kaki(sp, run, o = {}) { const ox = P.x, oz = P.z; walkInput(sp, keys.ShiftLeft || keys.ShiftRight ? run : 0); Geo.collide(P, .23); const d = dist(P.x, P.z, ox, oz); langkahS += d; if (langkahS > (o.jarak || .66)) { langkahS = 0; langkah(o.g ?? (P.sp > sp + .2 ? 1.3 : .8)); } P.bob = (P.bob || 0) + d * 5; return d; }
/* inersia pegas 2-orde untuk tangan, embun napas, dan umpan balik kamera */
const VM = { x: 0, vx: 0, y: 0, vy: 0, r: 0, vr: 0, kick: 0, vkick: 0, vcr: 0, vcrT: 0, y0: 0, p0: 0, siap: false, roll: 0, fov: 72 };
function resetVM() { VM.x = VM.vx = VM.y = VM.vy = VM.r = VM.vr = VM.kick = VM.vkick = VM.vcr = VM.vcrT = VM.roll = 0; VM.fov = 72; VM.y0 = P.yaw || 0; VM.p0 = P.pitch || 0; VM.siap = false; }
function hentakVM(k = .8) { VM.vkick += k * 7.5; }
function lelahDread() {
  let d = 0;
  if (fase === 'b2' && F.b2) d = Math.max(d, F.b2.v || 0);
  else if (fase === 'b4' && F.b4) d = Math.max(d, (1 - (F.b4.st ?? 1)) * .75 + (F.b4.buka || 0) * .5);
  else if (fase === 'n5' && F.n5) d = Math.max(d, .45 + (F.n5.buka || 0) * .55);
  else if (fase === 'b3' && F.b3) d = Math.max(d, .3 + (F.b3.lelah || 0) * .5);
  if (S) {
    d = Math.max(d, (S.luka || 0) * .28 + (S.hari >= 4 ? .18 : 0));
    if (fase === 'sore' && S.tenagaMax > 0) d = Math.max(d, clamp(1 - S.tenaga / S.tenagaMax, 0, 1) * .55);
  }
  return clamp(d, 0, 1);
}
function pegasVM() {
  if (!VM.siap) { VM.y0 = P.yaw; VM.p0 = P.pitch; VM.siap = true; }
  const h = Math.min(.04, dt);
  const dy = wrap(P.yaw - VM.y0), dp = P.pitch - VM.p0;
  VM.y0 = P.yaw; VM.p0 = P.pitch;
  const sk = opt.shake ? (opt.soft ? .52 : 1) : 0;
  /* impuls pegas dari kecepatan menoleh (turn-lag) & langkah miring */
  VM.vx += clamp(-dy * 42, -5.5, 5.5) * sk;
  VM.vy += clamp(-dp * 34, -4.5, 4.5) * sk;
  VM.vr += clamp(-dy * 24 - (P.strafe || 0) * .65 * h * 60, -4, 4) * sk;
  const k = 128, c = 17.5;
  VM.vx += (-k * VM.x - c * VM.vx) * h; VM.x = clamp(VM.x + VM.vx * h, -.12, .12);
  VM.vy += (-k * VM.y - c * VM.vy) * h; VM.y = clamp(VM.y + VM.vy * h, -.09, .09);
  VM.vr += (-110 * VM.r - 16 * VM.vr) * h; VM.r = clamp(VM.r + VM.vr * h, -.14, .14);
  VM.vkick += (-165 * VM.kick - 20 * VM.vkick) * h; VM.kick = clamp(VM.kick + VM.vkick * h, -.15, .42);
  if (VM.vcr > 0) VM.vcr = Math.max(0, VM.vcr - h * 4.2);
}
function mata(tinggi = 1.58) {
  pegasVM();
  const dr = lelahDread(), sk = opt.shake ? (opt.soft ? .5 : 1) : 0;
  const nap = sk ? Math.sin(now * lerp(1.55, 2.7, dr)) * (.0032 + dr * .0042) * sk : 0;
  const b = opt.shake ? Math.sin(P.bob || 0) * .018 * (opt.soft ? .55 : 1) : 0, g = opt.shake ? gucang * (opt.soft ? .45 : 1) : 0;
  cam.x = P.x; cam.y = tinggi + b + nap; cam.z = P.z; P.y = tinggi;
  cam.yaw = P.yaw + R(-1, 1) * g * .03;
  cam.pitch = P.pitch + R(-1, 1) * g * .03 + nap * .45;
  /* strafe banking (±1.1° = 0.0192 rad) + guncangan halus */
  const gerak = (fase === 'sore' || fase === 'pagi' || fase === 'b2') && !(kunciGerak > 0);
  const targetRoll = (gerak && opt.shake ? -(P.strafe || 0) * .0192 * (opt.soft ? .55 : 1) : 0) + (g ? Math.sin(now * 27) * g * .016 : 0);
  VM.roll += (targetRoll - VM.roll) * Math.min(1, dt * 8.5);
  cam.roll = Math.abs(VM.roll) < .0002 ? 0 : VM.roll;
  /* napas FOV halus untuk lari, tahan aksi, dan tegang (tanpa menyentuh mode kaset 66°) */
  if (fase !== 'kaset' && fase !== 'ksore') {
    const lariF = gerak && P.lari && (P.sp || 0) > 1.7 ? (opt.soft ? 1.4 : 2.6) : 0;
    const fokusF = garap ? -2.2 : 0;
    const tegangF = -dr * (opt.soft ? 1.1 : 2.1);
    const napF = sk ? Math.sin(now * lerp(1.3, 2.2, dr)) * (.28 + dr * .28) * sk : 0;
    const tgtFov = clamp(72 + lariF + fokusF + tegangF + napF, 67.5, 75.2);
    VM.fov += (tgtFov - VM.fov) * Math.min(1, dt * 5.2);
    if (Math.abs(VM.fov - E.fov) > .08) E.setFov(VM.fov);
  }
  gucang = Math.max(0, gucang - dt * 1.6); Snd.listen(cam);
}
function kelopak() { lid.v += clamp(lid.t - lid.v, -dt * lid.k, dt * lid.k); $('#lidA').style.transform = `translateY(${-102 + lid.v * 102}%)`; $('#lidB').style.transform = `translateY(${102 - lid.v * 102}%)`; }
function kejut(k = 1) { const s = opt.soft; bunyi('kejut', null, null, { g: s ? .32 * k : k }); gucang = Math.max(gucang, s ? .3 : 1.1); kilat = s ? 0 : .16; }
let kilat = 0, kilatA = 0; function redaKilat() { kilat = Math.max(0, kilat - dt * .5); if (kilat !== kilatA) $('#flash').style.opacity = kilatA = kilat; }

/* ---------- menggambar ---------- */
const NADA = {
  sore: { amb: [.17, .14, .14], lampRGB: [1.75, 1.32, .86], fog: [15, 11, 11], tint: [1.04, 1, .94], vig: .32, grain: 5.5 },
  malam: { amb: [.105, .122, .165], lampRGB: [1.12, 1.32, 1.82], fog: [7, 10, 16], tint: [.94, 1, 1.1], vig: .6, grain: 7 },
  pagi: { amb: [.24, .25, .26], lampRGB: [1.35, 1.3, 1.2], fog: [70, 74, 74], tint: [1, 1, .98], vig: .16, grain: 5 }
};
/* lampu titik berwarna dinamis (maks 4): pendar CRT TV, lampu malam dapur/kulkas, bulan/lampu jalan dari pintu & jendela */
function lampuDinamis(w, o) {
  if (o.ptLights !== undefined) return o.ptLights;
  if ((o.cpu && o.tanpaTampil) || (o.gray ?? FX.gray) >= .98) return null;
  const L = [], t = now, softK = opt.soft ? .45 : 1;
  const crtF = .88 + (.07 * Math.sin(t * 5.2) + .05 * Math.sin(t * 9.7)) * softK; /* <1.6 Hz aman */
  const ambF = .96 + .04 * Math.sin(t * 4.1) * softK;
  /* pendar CRT TV ruang depan saat pagi (ulasan kaset) dan siaga sore */
  if (cam.z > 1.8 && (w === 'pagi' || w === 'sore')) {
    const adaKaset = !!(S && S.sim && (S.sim.awal.kamera || adaKasetSore()));
    const iv = w === 'pagi' ? (adaKaset ? .72 : .42) : .22;
    L.push({ x: 2.55, y: .84, z: 4.9, r: 2.35, rgb: [.46, .82, 1], i: iv * crtF });
  }
  /* pendar hangat lampu malam dapur & kulkas terbuka */
  if (cam.x < 1.35 && cam.z < -.8) {
    const diDapur = cam.x <= .28;
    const lewatPintu = cam.z > -4.05 && cam.z < -2.35;
    const fadeD = diDapur ? 1 : lewatPintu ? clamp(1 - (cam.x - .28) / 1.15, .28, 1) : 0;
    if (fadeD > .05) {
      if (w === 'pagi' && st && st.buka && st.buka.kulkas && diDapur) {
        L.push({ x: -.58, y: 1.18, z: -4.52, r: 1.65, rgb: [.82, .94, 1], i: .66 });
      }
      const dI = w === 'malam' ? .58 : w === 'sore' ? .42 : .24;
      L.push({ x: -1.62, y: 1.32, z: -4.25, r: 1.78, rgb: [1, .62, .24], i: dI * ambF * fadeD });
    }
  }
  /* sinar bulan / lampu jalan pucat 03.00 & cahaya jendela depan / pintu depan */
  if (cam.z > 1.8) {
    if (w === 'malam') {
      L.push({ x: 1.45, y: 1.48, z: 5.82, r: 3.1, rgb: [.46, .68, 1], i: .60 });
      const dpTerbuka = st && st.pintu && st.pintu.depan;
      const tini5 = S && S.hari === 5;
      L.push({ x: -2.15, y: 1.52, z: 6.22, r: 2.75, rgb: tini5 ? [1, .72, .36] : [.48, .68, .98], i: tini5 ? .62 : (dpTerbuka ? .58 : .32) });
    } else if (w === 'sore') {
      L.push({ x: 1.45, y: 1.48, z: 5.82, r: 3.1, rgb: [1, .56, .26], i: .52 });
    } else if (w === 'pagi') {
      L.push({ x: 1.45, y: 1.48, z: 5.82, r: 3.1, rgb: [.96, .92, .80], i: .36 });
    }
  }
  /* rembesan cahaya dingin 03.00 di pintu belakang lorong */
  if (w === 'malam' && cam.x > .08 && cam.z < 2.6) {
    const fadeL = clamp((cam.x - .08) / .35, 0, 1);
    const pg = o.pintuGlow ?? .38;
    if (pg > .01 && fadeL > .05) {
      L.push({ x: 1, y: o.pintuY ?? .92, z: -5.18, r: 2.25, rgb: o.pintuRGB || [.38, .58, .96], i: pg * fadeL });
    }
  }
  /* sinar jendela kamar tidur */
  if (cam.x < .35 && cam.z > -1.6 && cam.z < 2.6 && L.length < 4) {
    const fadeK = clamp((.35 - cam.x) / .35, 0, 1);
    if (fadeK > .05) {
      L.push({ x: -2.85, y: 1.42, z: 1.15, r: 2.05, rgb: w === 'malam' ? [.44, .66, .98] : w === 'sore' ? [1, .56, .26] : [.96, .93, .84], i: (w === 'malam' ? .52 : w === 'sore' ? .42 : .32) * fadeK });
    }
  }
  return L.length ? L.slice(0, 4) : null;
}
let terakhir = null;
function lukis(a, w, o = {}) {
  const n = NADA[w];
  if (!o.cpu) terakhir = { a, w, o, c: { ...cam }, fov: E.fov, mk: E.mk };
  const pts = lampuDinamis(w, o);
  E.begin(); const v = Dunia.gambar(a); if (o.lagi) { E.begin(true); o.lagi(); }
  E.resolve({
    flash: o.flash || 0, flashRGB: o.flashRGB || [.8, .86, 1], amb: n.amb.map(q => q * (o.ambK || 1)),
    lampRGB: n.lampRGB, lampK: FX.lampK * (o.lampK || 1), fog: n.fog, fogD: o.fogD ?? (w === 'malam' ? .024 : 0),
    sky: Art.T.langit[w], skyK: w === 'malam' ? .8 : 1, grain: o.grain ?? n.grain, mx: 0, my: 0,
    tint: n.tint, vig: Math.max(n.vig, o.vig || 0), gray: o.gray ?? FX.gray, fade: o.fade ?? FX.fade,
    tear: o.tear || 0, vhs: o.vhs || 0, ao: o.ao ?? (w === 'malam' ? .44 : .28), vol: o.vol, shade: o.shade,
    ptLights: pts, tSeed: o.tSeed ?? now, cpu: !!o.cpu, tanpaTampil: !!o.tanpaTampil
  });
  return v;
}
const LON = { kamar: [.29, 1.97, 1.4, PI / 2], rd: [1, 2.08, 2.41, PI], depan: [-2.2, 1.97, 6.41, PI], dapur: [.29, 2.08, -3.4, PI / 2], gudang: [1.71, 1.97, -1.6, -PI / 2], mandi: [1.71, 1.97, 1, -PI / 2], belakang: [1, 1.99, -5.37, 0] };
/* terjemahkan keadaan rumah menjadi daftar benda */
function adegan(s, o = {}) {
  const b = [], h = o.hari ?? S.hari, add = (...a) => b.push(a);
  if (s.kunci.di === 'gantungan') add('kunciG', -1.35, 1.45, 6.375, PI); else if (s.kunci.di === 'pintu') add('kunciG', 1.4, 1.05, -5.43, 0); else if (s.kunci.di === 'lantai') add('kunci', s.kunci.x, .012, s.kunci.z, 1);
  if (s.pisau.di === 'blok') add('pisauG', -2.2, 1.03, -5.2, 0); else if (s.pisau.di === 'pintu') add('pisau', 1.41, 1.22, -5.36, 0); else if (s.pisau.di === 'lantai') add('pisau', s.pisau.x, .02, s.pisau.z, 1);
  if (s.kursi.z > -9) add('kursi', s.kursi.x, 0, s.kursi.z, s.kursi.a); if (s.kamera) add('kamera', s.kamera.x, 0, s.kamera.z, PI - s.kamera.a); else if (h > 1 && bawa !== 'kamera' && !o.tanpaKamera) add('kameraK', -1.75, .43, 4.52, .5);
  Dunia.KALENG.forEach((k, i) => { add('kaleng', k.x, 1.04, k.z); s.kaleng[i] ? add('tutup', k.x - .26, .02, k.z + .1 - i * .08) : add('tutup', k.x, 1.21, k.z); }); Dunia.KARUNG.forEach((k, i) => add(s.karung[i] ? 'karungB' : 'karung', k.x, 0, k.z, i * .8));
  if ((h > 0 && (o.tepungSisa ?? S.tepungSisa ?? 0) > 0) || h) if (bawa !== 'tepung') add('karungT', -2.62, .75, -2.3, .4); if (bawa !== 'lonceng') add('lonceng', 2.2, 1.6, -.065, PI); for (const z of s.lonceng) add('lonceng', ...LON[z]); for (const z of s.lepas || []) add('lonceng', Dunia.ZONA[z][0] + .3, .08, Dunia.ZONA[z][1] + .2, 1);
  if (s.tali === 'gudang' && bawa !== 'tali') add('tali', 2.6, 1.5, -.07, 0); else if (s.tali === 'ranjang') add('taliRj', -2.1, 0, -1.05, -PI / 2); else if (s.tali === 'putus') add('taliPt', -1.25, 0, -.5, .5);
  if (s.buka.bufet) add('laci', 2.78, .585, 3.15); if (s.buka.sofa) add('bantalJ', -2.15, .06, 4.95, .5); if (s.buka.kasur) add('kasurG', -2.02, .5, -.72, .1); if (s.buka.lemari) add('kaleng', -1.95, .02, 1.75, .3, .8); if (s.buka.bak) { add('genang', 2.42, .012, 1.6); add('genang', 2.2, .014, 1.35, .6, .6); }
  add('panci', -1.65, .945, -5.18); s.buka.panci ? add('tutupP', -1.12, .95, -5.12) : add('tutupP', -1.65, 1.115, -5.18); if (s.buka.kulkas) { add('pintuK', -.66, 0, -4.86, -1.9); } if (s.es && s.buka.kulkas) add('gelas', -.35, 1.05, -4.92); if (s.buka.es) add('gelas', -1.33, .945, -5.16); if (s.bekas.kompor) { add('darahQ', -1.42, .012, -4.7); add('darahQ', -1.1, .012, -4.4, 1, .6); } if (s.bekas.paksa) { add('darahQ', .9, .012, -5.0); add('darahQ', 1.2, .013, -4.8, 2, .7); }
  for (const z of s.tepung) add('tepung', Dunia.ZONA[z][0], 0, Dunia.ZONA[z][1], z.length); if (s.pesanT) add('pesan', ...s.pesanT); if (s.sandal === 'gudang') { if (bawa !== 'sandal') add('sandal', 2.02, .012, -2.35, PI / 2); } else if (s.sandal === 'teras') add('sandal', -2.2, .04, 6.98, PI);
  if (s.pesan) add('kertas', -1.25, .495, -1.1, .2); if (o.surat !== false) { if (h > 1 && !S.catatan.includes('r1')) add('kertasG', -1.28, 1.32, -1.585, PI); if (h > 2 && !S.catatan.includes('r2')) add('kertas', 3.05, .02, .86, .7); if (h > 3 && !S.catatan.includes('r3')) add('kertas', 3.14, .72, -2.2, 1.2); }
  const rm = o.rembes ?? (S.tamu > 58 ? 3 : S.tamu > 34 ? 2 : S.tamu > 12 ? 1 : 0); return { pintu: o.pintu || swMap(), benda: b, orang: o.orang || [], rembes: rm, rusak: o.rusak ?? rm, jam: o.jam ?? (S.jam217 ? 0 : S.fase === 'pagi' ? 2 : 1), jejak: o.jejak, layar: o.layar, goyang: o.goyang };
}
/* cermin kamar mandi: gambar kamar mandi dari kaca, lalu tempel ke kaca */
function cermin() {
  if (dist(P.x, P.z, 3.42, .95) > 2.1 || (Geo.inRoom(P.x, P.z) || {}).k !== 'mandi') { S.dekatCermin = 0; return; } cerminT -= dt; S.dekatCermin = (S.dekatCermin || 0) + dt; if (cerminT > 0) return; cerminT = .09;
  const h = S.hari, m = S.dekatCermin, k = [cam.x, cam.y, cam.z, cam.yaw, cam.pitch], fv = E.fov; let yaw = Math.atan2(3.42 - P.x, -(.95 - P.z)) + wrap(P.yaw - Math.atan2(3.42 - P.x, -(.95 - P.z))) * .8, muka = 3, kp = [clamp(P.pitch, -.4, .4) * -1, 0, 0];
  /* mulai hari ketiga pantulannya merem; kemudian ia punya gerakan sendiri */
  if (h >= 3 || h === 2 && fase === 'pagi') muka = 0; if (h === 4 && m > 2.4) { kp = [0, -1.1 * clamp((m - 2.4) * .8, 0, 1), 0]; if (!S.lihat.toleh && m > 3.4) { S.lihat.toleh = 1; cue('pantulanmu menoleh ke lorong'); bunyi('garuk', 1, -5.6, { g: .8 }); } } if (h === 5 && m > 1.8) { kp = [Math.max(0, Math.sin((m - 1.8) * 2.6)) * .5 * (m < 6 ? 1 : 0), 0, 0]; if (!S.lihat.angguk && m > 3) { S.lihat.angguk = 1; cue('pantulanmu mengangguk'); } }
  cam.x = 3.3; cam.y = 1.5; cam.z = .95; cam.yaw = -PI / 2; cam.pitch = 0; E.setFov(58); lukis(adegan(st, { orang: [['raga', { x: P.x, z: P.z, yaw: yaw - (yaw - Math.atan2(3.42 - P.x, -(.95 - P.z))) * 0, sikap: 'diam', muka, kepala: [-.38 + kp[0], kp[1], kp[2]], t: now }]] }), fase === 'pagi' ? 'pagi' : 'sore', { vig: .3, cpu: true, tanpaTampil: true }); E.snap(Art.T.cermin, .82); [cam.x, cam.y, cam.z, cam.yaw, cam.pitch] = k; E.setFov(fv);
}
/* getar halus tangan saat cemas/terbangun — menghormati opt.shake */
function getarTangan(k = 1) {
  if (!opt.shake || k <= 0) return [0, 0];
  const a = k * .0055;
  return [
    (Math.sin(now * 23.7) * .6 + Math.sin(now * 37.3) * .4) * a,
    (Math.cos(now * 19.3) * .6 + Math.sin(now * 31.1) * .4) * a
  ];
}
/* tangan dan benda yang dibawa — pegas inersia belok, ayunan angka-8, napas lelah/cemas, dan hentakan taktil */
function gambarTangan() {
  if (!bawa) return;
  const l = Dunia.lampuB(P.x, 1.2, P.z), dr = lelahDread(), sk = opt.shake ? (opt.soft ? .55 : 1) : 0;
  const spK = clamp((P.sp || 0) / 2.2, 0, 1);
  const figX = sk ? Math.sin((P.bob || 0) * .5) * .011 * spK : 0;
  const figY = sk ? (Math.sin(P.bob || 0) * .0075 - Math.abs(Math.sin((P.bob || 0) * .5)) * .005) * spK : 0;
  const napY = sk ? Math.sin(now * lerp(1.6, 2.6, dr)) * (.0035 + dr * .003) : 0;
  const q = garap ? Math.sin(now * 9) * .018 * (opt.shake ? 1 : .35) : 0;
  const [tx, ty] = getarTangan(dr * .85);
  const lx = VM.x * .38 + figX + tx, ly = VM.y * .34 + figY + napY + q + ty - VM.kick * .065;
  const lz = -.42 + VM.kick * .045, rr = VM.r * .45;
  Dunia.tangan(0, .2 + lx, -.2 + ly, lz, .15 + VM.y * .55 - VM.kick * .28, -.12 + VM.x * .6, rr, l, bawa);
  if (/kursi|kamera|tepung/.test(bawa)) Dunia.tangan(1, -.2 + lx * .85, -.22 + ly * .9, lz, .15 + VM.y * .55 - VM.kick * .25, .12 + VM.x * .6, rr * .8, l);
}

/* lapisan atmosfer depan (#vm): embun napas 03.00, butir debu pagi/sore, dan umpan balik mekanik pita VCR */
const ATMOS = (() => {
  let cv = null, g = null, w = 0, h = 0, debu = null, napas = [], nT = 0, ly = 0, lp = 0;
  function siap() {
    if (!cv) { cv = $('#vm'); if (!cv) return false; g = cv.getContext('2d'); }
    if (!g) return false;
    const nw = Math.max(160, Math.min(640, Math.round(innerWidth * .5)));
    const nh = Math.max(90, Math.min(360, Math.round(innerHeight * .5)));
    if (w !== nw || h !== nh) { w = cv.width = nw; h = cv.height = nh; }
    if (!debu) {
      debu = [];
      for (let i = 0; i < 26; i++) {
        debu.push({ x: Math.random(), y: Math.random(), r: .7 + Math.random() * 1.4, vx: (Math.random() - .5) * .012, vy: -.004 - Math.random() * .01, ph: Math.random() * 6.28, dep: .4 + Math.random() * .9 });
      }
    }
    return true;
  }
  function gambar() {
    if (!siap()) return;
    const vcr = fase === 'kaset' || fase === 'ksore';
    const dingin = fase === 'b2' || fase === 'b3' || fase === 'b4' || fase === 'n5' || (fase === 'malam' && lid.v < .85);
    const siang = fase === 'pagi' || fase === 'sore';
    const aktif = mode === 'play' && lid.v < .94 && (dingin || siang || (vcr && VM.vcr > .02));
    if (!aktif) { if (cv.style.display !== 'none') cv.style.display = 'none'; napas.length = 0; return; }
    if (cv.style.display !== 'block') cv.style.display = 'block';
    g.clearRect(0, 0, w, h);
    if (vcr) {
      /* garis sinkronisasi kepala pita halus saat menekan tombol VCR (aman <2 Hz, tanpa kilat cepat) */
      if (VM.vcr > .02 && !opt.soft) {
        const u = VM.vcr, yBar = ((1 - u) * .78 + .12) * h;
        const gr = g.createLinearGradient(0, yBar - 12, 0, yBar + 12);
        gr.addColorStop(0, 'rgba(210,224,230,0)');
        gr.addColorStop(.5, `rgba(218,232,238,${(u * .22).toFixed(3)})`);
        gr.addColorStop(1, 'rgba(210,224,230,0)');
        g.fillStyle = gr; g.fillRect(0, yBar - 12, w, 24);
      }
      return;
    }
    const dy = wrap(P.yaw - ly), dp = P.pitch - lp; ly = P.yaw; lp = P.pitch;
    const softK = opt.soft ? .65 : 1, lagX = VM.x * .42, lagY = VM.y * .36;
    if (dingin) {
      const tegang = lelahDread();
      nT -= dt;
      if (nT <= 0) {
        nT = lerp(3.4, 2.0, clamp(tegang, 0, 1));
        for (let i = 0; i < 2; i++) {
          napas.push({ x: .48 + lagX * .35 + (Math.random() - .5) * .08, y: .93 + lagY * .25 + i * .03, vx: (Math.random() - .5) * .035 - dy * .18 + VM.vx * .025, vy: -.085 - Math.random() * .035, r: .055 + i * .02, vr: .075 + Math.random() * .03, age: -i * .16, life: 1.85 + Math.random() * .4, a: (.085 + tegang * .045) * softK });
        }
        if (napas.length > 8) napas.splice(0, napas.length - 8);
      }
      for (let i = napas.length - 1; i >= 0; i--) {
        const p = napas[i]; p.age += dt;
        if (p.age < 0) continue;
        if (p.age >= p.life) { napas.splice(i, 1); continue; }
        const u = p.age / p.life;
        p.x += (p.vx - dy * .22) * dt; p.y += (p.vy + dp * .12) * dt; p.r += p.vr * dt;
        const al = Math.sin(u * PI) * (1 - u * .35) * p.a * (1 - lid.v);
        if (al < .003) continue;
        const cx = (p.x + lagX * .18) * w, cy = (p.y + lagY * .14) * h, rr = p.r * h;
        const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rr);
        gr.addColorStop(0, `rgba(186,212,235,${al.toFixed(3)})`);
        gr.addColorStop(.55, `rgba(154,182,210,${(al * .45).toFixed(3)})`);
        gr.addColorStop(1, 'rgba(140,168,196,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rr, 0, PI * 2); g.fill();
      }
    } else if (siang) {
      const rm = (Geo.inRoom(P.x, P.z) || {}).k;
      const dekatTV = fase === 'pagi' && rm === 'rd' && P.x > .2;
      const redup = rm === 'gudang' || rm === 'belakang' ? .32 : rm === 'mandi' ? .55 : 1;
      const rgb = dekatTV ? '176,222,240' : fase === 'pagi' ? '248,236,202' : '242,194,132';
      const baseA = (fase === 'pagi' ? .28 : .20) * redup * softK * (1 - lid.v);
      for (let i = 0; i < debu.length; i++) {
        const m = debu[i];
        m.x = (m.x + m.vx * dt - (dy * .18 - VM.vx * .018) * m.dep + 10) % 1;
        m.y = (m.y + m.vy * dt + (dp * .16 + VM.vy * .015) * m.dep + 10) % 1;
        const shimmer = .55 + .45 * Math.sin(now * 1.4 + m.ph);
        const a = baseA * shimmer * (dekatTV && m.x > .45 ? 1.25 : 1);
        if (a < .015) continue;
        g.fillStyle = `rgba(${rgb},${a.toFixed(3)})`;
        g.beginPath(); g.arc(m.x * w, m.y * h, m.r, 0, PI * 2); g.fill();
      }
    }
  }
  return { gambar };
})();

/* panduan singkat 30 detik hanya untuk permainan pertama (!store.get('ob', false)) */
const OB = { soreDone: false, pagiTape: false, pagiJurnal: false, pagiT: 0, text: '' };
function tampilOB(t) {
  if (t === OB.text) return; OB.text = t;
  const el = $('#ob'); if (!el) return;
  el.textContent = t; el.classList.toggle('on', !!t);
}
function cekOB() {
  if (store.get('ob', false) || mode !== 'play' || !S || lid.v > .45) { tampilOB(''); return; }
  if (S.hari > 1) { store.set('ob', true); tampilOB(''); return; }
  if (fase === 'sore') {
    const kAwal = (S.harianSet && S.harianSet.kunci) || 'gantungan';
    if (![kAwal, 'bawa'].includes(st.kunci.di) || st.tepung.length || st.lonceng.length) OB.soreDone = true;
    tampilOB(!OB.soreDone && S.telH === 1 ? 'Sore: tata jebakan atau acak benda sambil merem agar ragamu tak tahu' : '');
  } else if (fase === 'pagi') {
    if (S.jawab) { OB.pagiJurnal = true; store.set('ob', true); tampilOB(''); return; }
    OB.pagiT += dt;
    if (S.lihat.kaset1 || S.lihat.obPagi || OB.pagiT > 14) OB.pagiTape = true;
    if (!OB.pagiTape) tampilOB('Pagi: ikuti jejak tepung & putar kaset VHS di TV');
    else if (!OB.pagiJurnal) tampilOB(Kendali.cara === 'tc' ? 'Ketuk Jurnal untuk menjawab kesimpulan' : '[' + Kendali.nama('J') + '] Buka Jurnal untuk menjawab kesimpulan');
    else tampilOB('');
  } else tampilOB('');
}

/* ---------- aksi ---------- */
let AK = [], sasaran = null;
const A = (x, y, z, t, f, o = {}) => AK.push({ x, y, z, r: 1.55, c: .84, t, f, ...o });
function bayar(n) { if (n > S.tenaga) { say('Kamu terlalu lelah untuk itu. Tenagamu tinggal ' + S.tenaga + '.'); bunyi('napas', null, null, { g: .7 }); return false; } S.tenaga -= n; info(); return true; }
const tn = n => n ? ' (' + n + ' tenaga)' : '';
function ambilB(n) { asal = Raga.salin(st[n] || null); bawa = n; hentakVM(.85); Kendali.getar(16, { dur: 38, weak: .24, strong: .14 }); if (n === 'kunci' || n === 'pisau') { if (st.pasang[n]) { st.pasang[n] = false; } st[n] = { di: 'bawa' }; bunyi(n === 'kunci' ? 'kunci' : 'pisau', null, null, { g: n === 'pisau' ? .5 : .8 }); } else if (n === 'kursi') { st.pasang.kursi = false; st.kursi = { x: 0, z: -20, a: 0 }; Dunia.kursi(null); bunyi('kursi', null, null, { g: .7 }); } else if (n === 'kamera') { st.kamera = null; Snd.fx.click(); } else if (n === 'lonceng') bunyi('lonceng', null, null, { g: .5 }); else if (n === 'tali') bunyi('tali', null, null, { g: .6 }); else if (n === 'tepung') bunyi('tepung', null, null, { g: .7 }); else Snd.fx.click(); info(); }
function taruhB() { bawa = null; asal = null; hentakVM(.55); Kendali.getar(14, { dur: 32, weak: .18, strong: .14 }); info(); if (fase === 'sore') after(.05, () => { if (fase === 'sore' && !bawa) simpan('sore'); }); }
function kembalikan() { if (!bawa) return; const n = bawa; if (n === 'kunci' || n === 'pisau') { st[n] = asal && asal.di !== 'bawa' && asal.di !== 'pintu' ? asal : { di: n === 'kunci' ? 'gantungan' : 'blok' }; } else if (n === 'kursi') { st.kursi = asal && !asal.pasang ? asal : Raga.rumahBaru().kursi; Dunia.kursi(st.kursi.x, st.kursi.z); } else if (n === 'kamera') st.kamera = asal; say('Kamu mengembalikannya.', 1.6); taruhB(); }
const NB = { kunci: 'kunci', pisau: 'pisau', kursi: 'kursi', kamera: 'kamera', tepung: 'tepung', lonceng: 'lonceng', tali: 'tali', sandal: 'sandal' };
const depanku = d => [P.x + Math.sin(P.yaw) * d, P.z - Math.cos(P.yaw) * d];
function merem(teks, bunyiK, jadi) { /* mengacak sambil merem */ lid.t = 1; lid.k = 5; fase0 = fase; kunciGerak = 2.9; for (let i = 0; i < 4; i++) bunyi(bunyiK, null, null, { t: .5 + i * .55, g: .7, rate: R(.85, 1.15) }); after(.5, () => say('Kamu merem, dan mengacak.', 2)); after(2.9, () => { lid.t = 0; jadi(); say(teks, 4.4); }); }
let fase0 = '', kunciGerak = 0;

function aksiPintu() {
  for (const id of ['kamar', 'mandi', 'gudang']) { const d = pintuW(id); A(d.x, 1.15, d.z + (d.open ? .5 : 0), (d.open ? 'Tutup pintu ' : 'Buka pintu ') + { kamar: 'kamar', mandi: 'kamar mandi', gudang: 'gudang' }[id], () => setPintu(id, !d.open), { r: 1.35, c: .8, pri: bawa ? -.25 : -.04 }); }
}
/* ---- sore ---- */
function aksiSore() {
  const h = S.hari, b = bawa; AK = []; aksiPintu(); const dp = pintuW('depan'), TP = Dunia.TEMPAT;
  if (b === 'kunci' && !dp.open) A(-2.2, 1.1, 6.46, st.kunciD ? 'Buka kunci pintu depan' : 'Kunci pintu depan', () => { st.kunciD = !st.kunciD; bunyi('gembok', -2.2, 6.5, { g: .8 }); S.lihat.kunciD = 1; info(); }, { pri: .2 }); else A(-2.2, 1.1, 6.46, dp.open ? 'Tutup pintu depan' : st.kunciD ? 'Pintu depan terkunci' : 'Buka pintu depan', () => { if (st.kunciD) { say(st.kunci.di === 'tini' ? 'Terkunci? Tidak mungkin. Kuncinya di Bu Tini.' : 'Terkunci. Kamu butuh kuncinya untuk membuka.'); bunyi('gagang', -2.2, 6.5, { g: .6 }); } else setPintu('depan', !dp.open); }, { r: 1.4, pri: b ? -.2 : 0 });
  if (ringT !== null) A(.02, .85, 2.78, 'Angkat telepon', panggil ? angkatLain : angkat, { r: 1.7, pri: .3 }); else if (ucap && ucap.tel) A(.02, .85, 2.78, 'Tutup telepon', panggil ? tutupLain : tutupTel, { r: 2.4, c: .7 }); else if (panggil) { } else if (!b) A(.02, .85, 2.78, 'Telepon', () => { bunyi('tutup', .02, 2.78, { g: .3, rate: 1.6 }); say(h === 5 ? 'Kamu mengangkat gagangnya. Tidak ada nada. Hanya seseorang yang menahan napas.' : pick(['Tidak ada nada sambung. Hanya desis, seperti orang yang sedang menunggu giliran bicara.', 'Kamu mau menekan nomor Bu Tini. Jarimu tidak ingat nomornya.'])); }, { r: 1.4 });
  /* kunci dan pisau */
  if (b === 'kunci' || b === 'pisau') {
    for (const k in TP) { const t = TP[k]; if (t.untuk && t.untuk !== b) continue; const pulang = asal && asal.di === k || t.untuk === b, isi = st.kunci.di === k || st.pisau.di === k; if (isi) continue; const c = pulang ? 0 : 1; A(t.x, t.y, t.z, (t.untuk ? 'Kembalikan ke ' : 'Simpan ' + NB[b] + ' di ') + t.n + tn(c), () => { if (!bayar(c)) return; st[b] = { di: k }; bunyi(/bufet|blok/.test(k) ? 'laci' : k === 'panci' ? 'kaleng' : k === 'bak' ? 'air' : t.untuk ? 'kunci' : 'kain', t.x, t.z, { g: .8 }); if (!t.untuk) S.tiru = k; if (!t.untuk) say((S.hafal || {})[k] ? 'Kamu sudah pernah memakai tempat ini. Tangannya pasti ingat.' : 'Kamu ingat betul tempatnya. Berarti ia juga.', 3); taruhB(); }, { r: 1.7, c: .8, lama: t.untuk ? 0 : .7 }); }
    const kosong = !['kaleng'].includes(st.kunci.di) && !['kaleng'].includes(st.pisau.di); if (kosong) A(3.2, 1.15, -1.6, 'Masukkan ke kaleng, lalu acak sambil merem (2 tenaga)', () => { if (!bayar(2)) return; const n = b; st[n] = { di: 'kaleng' }; S.tiru = 'kaleng'; taruhB(); merem('Kamu tidak tahu kaleng yang mana. Berarti ia juga tidak.', 'kaleng', () => { }); }, { r: 1.7, c: .7, lama: .9 });
    if (h > 1 && st.kunci.di !== 'karung' && st.pisau.di !== 'karung') A(2.62, .4, -2.88, 'Masukkan ke karung arang, lalu acak sambil merem (2 tenaga)', () => { if (!bayar(2)) return; const n = b; st[n] = { di: 'karung' }; S.tiru = 'karung'; taruhB(); merem('Tiga karung, satu isinya. Tanganmu hitam semua.', 'dorong', () => { }); }, { r: 1.8, c: .7, lama: .9 });
    if (h > 2 && b === 'kunci') A(-.35, 1.25, -4.85, 'Bekukan di gelas es (2 tenaga)', () => { if (!bayar(2)) return; st.kunci = { di: 'es' }; st.es = 1; S.tiru = 'es'; bunyi('tutup', -.35, -4.9, { g: .6 }); say('Besok pagi baru cair. Kecuali ada yang memanaskannya.', 4); taruhB(); }, { r: 1.6, lama: .9 });
    /* pintu belakang: menolong ragamu lebih awal */
    if (b === 'kunci' && h > 1) A(1.35, 1.1, -5.44, 'Kunci pintu belakang dari sisi ini', () => pasang('kunci'), { r: 1.6, c: .8, lama: 1 }); if (b === 'pisau') A(1.4, 1.25, -5.44, 'Tancapkan pisau di selotnya', () => pasang('pisau'), { r: 1.6, c: .8, lama: 1 });
    if (tiniAda()) A(4.0, 1.25, 7.45, st.kunci.di === 'tini' || st.pisau.di === 'tini' ? 'Bu Tini' : 'Titipkan ' + NB[b] + ' ke Bu Tini (2 tenaga)', () => titip(b), { r: 2.3, c: .8 });
  } else if (!b) {
    if (st.kunci.di === 'gantungan') A(-1.35, 1.4, 6.4, 'Ambil kunci', () => ambilB('kunci'), { pri: .26 }); if (h > 1 && st.pisau.di === 'blok') A(-2.2, 1.03, -5.15, 'Ambil pisau', () => ambilB('pisau'), { pri: .1 }); if (st.kunci.di === 'pintu') A(1.4, 1.02, -5.43, 'Cabut kunci', () => ambilB('kunci'), { pri: .1 }); if (st.pisau.di === 'pintu') A(1.41, 1.24, -5.3, 'Cabut pisau', () => ambilB('pisau'), { pri: .12 });
    for (const n of ['kunci', 'pisau']) { const d = st[n].di, t = TP[d]; if (t && !t.untuk) A(t.x, t.y, t.z, 'Ambil lagi ' + NB[n], () => ambilB(n), { r: 1.7, c: .8 }); else if (d === 'kaleng') { A(3.2, 1.15, -1.6, 'Buka kaleng, cari ' + NB[n], () => { bunyi('kaleng', 3.2, -1.6); ambilB(n); }, { r: 1.7, c: .72, lama: 1.2 }); if (h > 1 && !st.plester) A(3.2, 1.05, -.6, 'Plester ketiga tutup kaleng (1 tenaga)', () => { if (!bayar(1)) return; st.plester = true; bunyi('tali', 3.2, -1.6, { rate: 1.5 }); say('Empat belas menit lebih lama untuk setiap kaleng.', 3); }, { r: 1.8, lama: 1 }); } else if (d === 'karung') A(2.62, .4, -2.88, 'Bongkar karung, cari ' + NB[n], () => { bunyi('dorong', 2.6, -2.8, { g: .7 }); ambilB(n); }, { r: 1.8, c: .7, lama: 1.4 }); else if (d === 'es') A(-.35, 1.25, -4.85, 'Ambil gelas es dari kulkas', () => { st.es = 0; ambilB('kunci'); asal = { di: 'gantungan' }; say('Kamu memecahkan esnya di bak cuci.', 2); }, { lama: 1.2 }); }
    if (st.kursi.z > -9 && (h > 2 || S.lihat.kursi !== 0)) A(st.kursi.x, .6, st.kursi.z, st.pasang.kursi ? 'Angkat kursi dari gagang' : 'Angkat kursi', () => ambilB('kursi'), { r: 1.4, pri: -.05 });
    if (h > 1) { if (st.kamera) A(st.kamera.x, 1.18, st.kamera.z, 'Pindahkan kamera', () => ambilB('kamera'), { pri: .05 }); else A(-1.75, .5, 4.5, 'Ambil kamera', () => ambilB('kamera'), { r: 1.6, c: .8, pri: .1 }); }
    if (S.tepungSisa > 0) A(-2.62, .9, -2.3, 'Ambil tepung (sisa ' + S.tepungSisa + ' genggam)', () => ambilB('tepung')); if (h > 1 && S.loncengSisa > 0) A(2.2, 1.55, -.07, 'Ambil lonceng (sisa ' + S.loncengSisa + ')', () => ambilB('lonceng')); if (h > 2 && st.tali === 'gudang') A(2.62, 1.5, -.07, 'Ambil tali jemuran', () => { ambilB('tali'); if (!S.lihat.gudang) { S.lihat.gudang = 1; after(1.5, () => { const p = pintuW('gudang'); if ((Geo.inRoom(P.x, P.z) || {}).k !== 'gudang' || dist(P.x, P.z, p.x, p.z) < .55) return; setPintu('gudang', 0, true); bunyi('tutup', p.x, p.z, { g: 1.7, ref: 2.4 }); cue('pintu gudang menutup sendiri', p.x, p.z); FX.lampK = .15; kedipL = 1.4; after(1.7, () => { bunyi('garuk', p.x - .3, p.z, { g: 1, ref: 2 }); cue('sesuatu lewat di lorong, menggaruk dinding', p.x - .3, p.z); }); }); } });
    if (h > 2) A(Dunia.GAS.x, .45, Dunia.GAS.z, st.gas ? 'Cabut selang gas (1 tenaga)' : 'Pasang selang gas', () => { if (st.gas && !bayar(1)) return; st.gas = !st.gas; if (st.gas) S.tenaga++; bunyi('gembok', -1.05, -4.7, { g: .5, rate: 1.3 }); info(); }, { r: 1.6, c: .8 });
    for (const z of st.lonceng) { const q = LON[z]; A(q[0], q[1] - .05, q[2], 'Lepas lonceng', () => { st.lonceng = st.lonceng.filter(k => k !== z); S.loncengSisa++; bunyi('lonceng', null, null, { g: .4 }); }, { r: 1.7 }); }
    A(-2.4, .5, -.7, h === 5 ? 'Tidur, dengan sadar' : 'Tidur', mauTidur, { r: 2, c: .72 }); if (h === 5) A(-1.25, .52, -1.2, st.pesan ? 'Ganti pesan' : 'Tulis pesan untuk ragamu', tulisPesan, { r: 1.7, c: .86, pri: .12 });
    if (st.sandal === 'gudang' && h > 3) A(2.02, .05, -2.35, S.catatan.includes('r3') || S.tini.includes('t4b') ? 'Ambil sandal Ratmi' : 'Sandal perempuan', () => { if (S.catatan.includes('r3') || S.tini.includes('t4b')) ambilB('sandal'); else say('Sandal jepit perempuan. Debunya tebal, tapi solnya masih basah.'); }, { r: 1.7 }); else if (st.sandal === 'gudang') A(2.02, .05, -2.35, 'Sandal perempuan', () => say('Sandal jepit perempuan. Bukan punyamu.'), { r: 1.7 });
    if (tiniAda()) A(4.0, 1.25, 7.45, 'Bu Tini', tiniSore, { r: 2.3, c: .8 }); surat(); periksa();
  } else if (b === 'kursi') { const [x, z] = depanku(.75); if (dist(x, z, 1, -5.1) < .75) A(1, .9, -5.4, 'Ganjal gagang pintu belakang dengan kursi', () => pasang('kursi'), { r: 2.2, c: .3, lama: .8 }); else if (Geo.free(x, z) && Geo.inRoom(x, z) && !Geo.wallBlocked(P.x, P.z, x, z)) A(x, .6, z, 'Taruh kursi di sini', () => { st.kursi = { x, z, a: -P.yaw + PI }; Dunia.kursi(x, z); bunyi('kursi', x, z, { g: .8 }); taruhB(); }, { r: 3, c: -1 }); }
  else if (b === 'kamera') { if (Geo.free(P.x, P.z)) A(...depanku(.4).flatMap((v, i) => i ? [1, v] : [v]), 'Taruh kamera di sini, menghadap ke sana', () => { let [x, z] = depanku(.28); if (Geo.wallBlocked(P.x, P.z, x, z)) { x = P.x; z = P.z; } st.kamera = { x, z, a: wrap(P.yaw) }; Snd.fx.click(); bunyi('kursi', x, z, { g: .3, rate: 1.7 }); S.lihat.kamera = 1; taruhB(); say('Lampu merahnya menyala. ' + arahKamera(), 3.4); }, { r: 3, c: -1 }); }
  else if (b === 'tepung' || b === 'lonceng') { for (const k in Dunia.ZONA) { const z = Dunia.ZONA[k], ada = b === 'tepung' ? st.tepung.includes(k) : st.lonceng.includes(k); if (ada || dist(P.x, P.z, z[0], z[1]) > 1.5) continue; if (b === 'tepung') A(z[0], .02, z[1], 'Tabur tepung di ' + z[2] + ' (1 tenaga)', () => { if (!bayar(1)) return; st.tepung.push(k); bunyi('tepung', z[0], z[1], { y: .2 }); if (--S.tepungSisa <= 0) taruhB(); }, { r: 2, c: .1, lama: .8 }); else A(LON[k][0], LON[k][1], LON[k][2], 'Gantung lonceng di ' + z[2] + ' (1 tenaga)', () => { if (!bayar(1)) return; st.lonceng.push(k); bunyi('lonceng', LON[k][0], LON[k][2]); if (--S.loncengSisa <= 0) taruhB(); }, { r: 2.2, c: .1, lama: .6 }); } }
  else if (b === 'tali') A(-2.2, .5, -.8, 'Ikat kakimu ke ranjang nanti malam (2 tenaga)', () => { if (!bayar(2)) return; st.tali = 'ranjang'; bunyi('tali', -2.2, -.8); say('Simpul yang tidak bisa dibuka sambil buru-buru. Tapi ia tidak pernah buru-buru.', 4); taruhB(); }, { r: 2.4, c: .5, lama: 1.2 });
  if (b && b !== 'kursi' && b !== 'kamera') periksa(-.34);
  if (b === 'sandal' && (dp.open || P.z > 6.5)) A(-2.2, .1, 6.75, 'Taruh sandal di depan pintu', () => { st.sandal = 'teras'; taruhB(); say('Kamu menghadapkan ujungnya ke jalan. Orang tidak bisa pulang tanpa sandal.', 4); }, { r: 2.2, c: .3 });
}
function pasang(n) { st.pasang[n] = true; if (n === 'kursi') { st.kursi = { x: 1, z: -5.14, a: PI, pasang: 1 }; Dunia.kursi(1, -5.14); } else st[n] = { di: 'pintu' }; bunyi(n === 'kunci' ? 'gembok' : n === 'pisau' ? 'pisau' : 'kursi', 1.3, -5.4); if (S.hari < 5 && S.lawanH !== S.hari) { S.lawanH = S.hari; S.lawan = (S.lawan || 0) + 1; say('Dari balik pintu, garukannya berhenti.', 3); after(2.4, () => { if (fase === 'sore' && !panggil && ringT === null && !ucap) telponLain([['hk1', 'hk2'], ['hk3'], ['hk4']][Math.min(3, S.lawan) - 1], 1.5); }); } else say({ kunci: 'Terkunci, dari sisimu.', pisau: 'Bilahnya masuk pas di lubang yang lama.', kursi: 'Sandarannya pas di bawah gagang.' }[n], 3); taruhB(); info(); }
const arahKamera = () => { const k = st.kamera, r = Geo.inRoom(k.x, k.z); return 'Kamera di ' + (r ? r.n.toLowerCase() : 'rumah') + '.'; };
/* surat Ratmi */
function surat() { const h = S.hari, a = (id, x, y, z, t, o) => { if (!S.catatan.includes(id)) A(x, y, z, t, () => { S.catatan.push(id); bukaSurat(id); }, { pri: .1, ...o }); }; if (h > 1) a('r1', -1.15, 1.42, -1.6, 'Ada kertas di balik kalender'); if (h > 2) a('r2', 3.05, .1, .86, 'Kertas di bawah bak cuci', { r: 1.8, c: .8 }); if (h > 3) a('r3', 3.14, .74, -2.2, 'Kertas di dalam kardus', { r: 1.8 }); }
function bukaSurat(id) { const c = NASKAH.catatan[id]; read('<h3>' + c[0] + '</h3><p>' + c[1] + '</p><small>Tersimpan di jurnal. Tekan E untuk menutup.</small>'); $('#paper').className = 't'; }
/* benda yang hanya bisa dilihat; teksnya berubah menurut hari */
function periksa(pri = -.06) {
  const h = S.hari, pg = fase === 'pagi', t = (x, y, z, l, f, o) => A(x, y, z, l, typeof f === 'string' ? () => say(f) : f, { pri, ...o });
  t(.42, .4, -5.4, 'Kabel putih', () => { S.lihat.kabel = 1; say(h < 3 ? 'Kabel telepon. Turun di sini, lalu masuk ke bawah pintu belakang. Mungkin dulu ada telepon kedua.' : 'Kabel teleponnya masuk ke bawah pintu belakang. Ujung yang lain ada di gagang yang kamu pegang setiap sore.', 5); }, { r: 1.5 }); t(.3, 2.3, .6, 'Kabel putih', () => { S.lihat.kabel = 1; say('Kabel telepon. Dari ruang depan ia menyusuri lorong, ke arah pintu belakang.', 4); }, { r: 2 });
  if (!bawa) t(1, 1.15, -5.45, 'Pintu belakang', () => { bunyi('garuk', 1, -5.7, { g: .55 }); say(pg ? bekasPintu() : ['', 'Terkunci. Kata pemiliknya gudang lama, jangan dibuka. Kayunya hangat.', 'Kamu tempelkan telinga. Ada yang menempelkan telinga juga dari sebelah sana.', 'Selotnya patah sejak lama, dan lubangnya dikikis sesuatu dari dalam.', 'Garukannya berhenti waktu kamu datang. Ia menunggu kamu bicara.', 'Dari baliknya terdengar gagang telepon diletakkan.'][h], 4.6); }, { r: 1.5, pri: pri - .04 });
  t(1.72, 1.8, -.35, 'Jam lorong', () => say(S.jam217 ? 'Jarumnya berhenti di 02.17. Baterainya masih penuh.' : h > 1 ? 'Kamu memutar jarumnya lagi tadi siang. Detaknya normal, seperti tidak pernah berhenti.' : 'Jam lima lewat. Sebelas malam nanti kamu harus sudah tidur.'), { r: 1.7 }); t(2.4, 1.65, 2.6, 'Kalender', h > 1 ? 'Kalender. Setiap malam yang lewat dicoret dengan tangan kiri. Kamu tidak kidal.' : 'Kalender. Enam hari terakhir dicoret dengan tangan kiri. Kamu tidak kidal.', { r: 1.6 }); t(-2.3, 1.55, 2.6, 'Foto', h < 4 ? 'Foto perempuan yang ditinggal penyewa lama. Matanya terpejam. Mungkin pas berkedip.' : 'Ini Ratmi. Ia sengaja merem waktu difoto.', { r: 1.7 });
  t(3.42, 1.5, .95, 'Cermin', () => say(h < 3 ? 'Kamu kelihatan seperti orang yang bekerja semalaman.' : 'Matamu terbuka. Mata yang di cermin tidak.', 3.4), { r: 1.3, c: .93 }); t(-.11, .73, 2.92, 'Stiker klinik', () => { const rp = punyaLuar('rp_ends'); if (rp) S.lihat.ekstensiRP = 1; const dasar = h < 4 ? 'Stiker kuning pudar: KLINIK TIDUR, dr. Halim. Bagian nomor teleponnya sudah terkelupas.' : 'Stiker KLINIK TIDUR. Nomor teleponnya sudah lama hilang, dan kabel telepon di teras pun putus.'; say(dasar + (rp ? ' Di sudut bawahnya tercetak tipis: Nomor ekstensi terhubung ke Bangsal Kamera 9.' : ''), rp ? 6.2 : 4.6); }, { r: 1.35, pri: pri - .06 }); if (pintuW('depan').open || P.z > 6.5) t(-.35, 1.25, 6.68, 'Ujung kabel', () => { S.lihat.putus = 1; say('Kabel telepon dari tiang. Putus. Bekas gigitannya sudah karatan.', 4); }, { r: 1.7 });

}
/* ---- Bu Tini ---- */
const tiniAda = () => (P.z > 6.3 || pintuW('depan').open) && (S.hari > 1 || fase === 'pagi');
const tiniOrang = () => tiniAda() ? [['tini', { x: 4.15, z: 7.45, yaw: -PI / 2 + clamp(wrap(Math.atan2(P.x - 4.15, -(P.z - 7.45)) + PI / 2), -.7, .7), sikap: ucap && ucap.k[0] === 't' ? 'lambai' : 'diam', muka: 0, kepala: [-.36, 0, 0], t: now, lamp: Dunia.lampu(3.3, 1.2, 7.4) }]] : [];
function kata(k, lalu) { S.tini.includes(k) || S.tini.push(k); bicara(k, { x: 4.1, z: 7.45, lalu, g: 1 }); }
function tiniSore() { if (ucap) return; if (S.hari === 5 && !S.tini.includes('t5')) return kata('t5'); if (S.hari === 2 && !S.lihat.tawar) { S.lihat.tawar = 1; return say('Bu Tini: "Kalau ada yang mau dititip, titip saja. Saya jarang tidur."', 4.4, 't'); } const n = ['kunci', 'pisau'].find(k => st[k].di === 'tini'); if (n) pilih('Bu Tini memegang ' + NB[n] + 'mu', '', [['Minta kembali', () => { st.janji = false; ambilB(n); asal = { di: n === 'kunci' ? 'gantungan' : 'blok' }; say('Bu Tini mengembalikannya tanpa bertanya.', 2.6, 't'); }], ...(!st.janji ? [['Minta ia berjanji tidak memberikannya, meskipun kamu yang minta (1 tenaga)', () => { if (bayar(1)) { st.janji = true; kata('tj'); } }]] : []), ['Sudah', null]], null); else say(pick(['Bu Tini: "Tidur yang cukup, Nak."', 'Bu Tini: "Kalau malam, pintu saya tidak pernah dikunci."']), 3, 't'); }
function titip(b) { if (st.kunci.di === 'tini' || st.pisau.di === 'tini') return say('Bu Tini: "Satu saja, Nak. Nanti saya yang lupa."', 3, 't'); if (!bayar(2)) return; st[b] = { di: 'tini' }; if (b === 'kunci') st.kunciD = false; taruhB(); kata('ts'); }
function tiniPagi() {
  if (ucap) return; const h = S.hari, H = S.sim, L = []; if (S.luka === 2) L.push('tl'); if (h === 1) L.push(H.keluar ? 't1' : '*Bu Tini: "Semalam ada yang mondar-mandir di rumahmu, Nak. Sampai jam dua. Habis itu diam sekali."'); if (h > 1 && H.awal.kunci.di === 'tini' || H.awal.pisau.di === 'tini') { const ps = H.awal.pisau.di === 'tini'; L.push(H.ditolak ? (ps ? 'ttp' : 'tt') : H.dapat.includes(ps ? 'pisau' : 'kunci') ? (ps ? 't2p' : 't2k') : 't2'); } if (h === 2) L.push('t2'); if (h === 3) L.push('t3'); if (h === 4) L.push('t4', 't4b');
  const sisa = L.filter(k => !S.tini.includes(k + h)); if (!sisa.length) return say('Bu Tini: "Sarapan dulu sana."', 2.6, 't'); const k = sisa[0]; S.tini.push(k + h); if (k[0] === '*') say(k.slice(1), 6, 't'); else kata(k); if (k === 't4') S.lihat.putus = 1;
}

/* ---- telepon ---- */
let ringT = null, panggil = null; /* panggil: telepon di luar jadwal { k: [kalimat], jeda } */
function telponLain(k, jeda) { panggil = { k, jeda, n: 0 }; ringT = .2; }
function angkatLain() { const p = panggil; ringT = null; bunyi('tutup', .02, 2.78, { g: .25, rate: 1.8 }); const main = i => { if (panggil !== p || fase !== 'sore') return; if (!p.k[i]) return tutupLain(); bicara(p.k[i], { saring: 'telepon', kering: true, g: 1, lalu: () => after(p.jeda || 1, () => main(i + 1)) }); if (ucap) ucap.tel = 1; }; after(.8, () => main(0)); }
function tutupLain() { panggil = null; hentiBicara(); bunyi('tutup', .02, 2.78, { g: .4, rate: 1.4 }); if (st.bocor && !S.lihat.bocor2) { S.lihat.bocor2 = 1; after(1.2, () => fase === 'sore' && say('Itu suaramu. Dan kamu tidak sedang bicara.', 4)); } info(); }
/* sore ketiga dan keempat: suaramu sendiri menyebut tempat kamu menyimpan kunci */
let bocorT = 0;
function teleponBocor() { const d = st.kunci.di, h = S.hari; if (S.lihat.bocor || h < 3 || h > 4 || S.telH !== h || bawa || ucap || panggil || ringT !== null || !SUARA['s_' + d]) { bocorT = 0; return; } bocorT += dt; if (bocorT > 9 && dist(P.x, P.z, .02, 2.78) > 1.6) { S.lihat.bocor = 1; st.bocor = d; telponLain(['s_ketemu', 's_' + d], 1.3); } }
function dering() { if (ringT === null) return; ringT -= dt; if (ringT <= 0) { if (panggil && ++panggil.n > 5) { ringT = panggil = null; return; } ringT = 6.2; bunyi('telepon', .02, 2.78, { ref: 2.4, send: .7 }); cue('telepon berdering', .02, 2.78, 3); } }
function angkat() { ringT = null; const h = S.hari; bunyi('tutup', .02, 2.78, { g: .25, rate: 1.8 }); S.lihat['tel' + h] = 1; const mulai = () => { bicara('h' + h, { saring: 'telepon', kering: true, g: .95, lalu: tutupTel }); if (ucap) ucap.tel = 1; }; after(.5, mulai); info(); }
function tutupTel() { hentiBicara(); bunyi('tutup', .02, 2.78, { g: .4, rate: 1.4 }); const h = S.hari; S.telH = h; info(); simpan('sore'); if (h === 1) { const kDi = st.kunci.di, tK = Dunia.TEMPAT[kDi]; after(1, () => say(kDi === 'gantungan' || !tK ? 'Kunci menggantung di sebelah pintu depan. Ambil dengan E.' : 'Kunci tertinggal ' + tK.di + '. Ambil dengan E.', 5)); } if (h === 2) after(2.2, () => { bunyi('gedor', 1, -5.6, { g: .35, rate: .8 }); cue('sesuatu mengetuk, sekali', 1, -5.6); }); if (h === 3) after(3, () => { S.goyangT = 1.6; bunyi('gagang', 1, -5.6, { g: 1, ref: 2 }); cue('gagang pintu diputar', 1, -5.6); }); if (h === 4) S.lihat.sosok = 0; if (h === 5) after(1.4, () => say('Kabelnya putus sejak zaman Ratmi. Kamu baru saja bicara dengan pintu belakang.', 5)); if (h === 5) after(7.5, () => fase === 'sore' && say(keadaanPintu(), 5.5)); }
/* jejak empat malam pada pintu, dalam kata-kata */
const keadaanPintu = () => S.tamu > 77 ? 'Pintu itu tinggal tipis. Malam ini semuanya harus terpasang, dan matamu tidak boleh terbuka sekali pun.' : S.tamu > 52 ? 'Empat malam ini pintunya makin aus. Kali ini semuanya harus terpasang.' : S.tamu > 26 ? 'Pintunya sudah aus, tapi masih bisa ditahan.' : 'Pintunya masih kokoh. Tangan-tangan itu merawatnya dengan baik.';

/* ---- tidur ---- */
function mauTidur() {
  if (S.telH !== S.hari) return say('Telepon itu belum kamu jawab. Deringnya tidak akan berhenti sampai kamu mengangkatnya.'); if (S.hari === 2 && !st.kamera) return say('Kameranya belum dipasang. Kamu harus melihat sendiri.'); if (S.hari === 5 && !st.pesan) return say('Tulis dulu pesan untuk ragamu, di meja samping ranjang.');
  const h = S.hari, t = Raga.taksir(h, st), N = k => Dunia.ZONA[k][2], lain = []; if (st.tali === 'ranjang') lain.push('Kakimu terikat ke ranjang: 45 menit untuk melepasnya.'); if (st.lonceng.length) lain.push('Lonceng di ' + st.lonceng.map(N).join(' dan ') + ': 9 menit untuk melepas masing-masing.'); if (st.tepung.length) lain.push('Tepung di ' + st.tepung.map(N).join(' dan ') + '.'); if (st.kamera) lain.push(arahKamera()); if (st.kunci.di !== 'tini' && !st.pasang.kunci && h < 5 && !st.kunciD) lain.push('Pintu depan akan kamu kunci sebelum tidur.'); if (S.tenaga > 0) lain.push('Tenagamu sisa ' + S.tenaga + '. Tidurmu akan lebih nyenyak.');
  const jumlah = t.reduce((a, r) => a + r[2], 0); if (S.luka === 2) lain.push('Tubuhmu sudah dua kali terluka. Sekali lagi, orang akan memanggil ambulans.'); if (h === 5) lain.push(keadaanPintu()); pilih('Yang kamu tahu, ia tahu', '<table><tr><td></td><td></td><td><small>Lama ia mencari</small></td></tr>' + t.map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '<br><small>' + r[3] + '</small></td><td>' + (r[2] ? r[2] + ' menit' : '') + '</td></tr>').join('') + '</table>' + (lain.length ? '<p>' + lain.join('\n') + '</p>' : '') + (h > 1 && h < 5 && jumlah ? '<p>Kira-kira ' + jumlah + ' menit mencari. Tadi malam semuanya berhenti pukul 02.17.</p>' : ''), [[h === 5 ? 'Tidur, dan jangan membuka mata' : 'Tidur', () => tidur()], ['Belum', null]], null);
}
function tidur() { ringT = panggil = null; if (S.hari < 5) { S.hafal = S.hafal || {}; for (const b of ['kunci', 'pisau']) { const d = st[b].di; if (!st.pasang[b] && SUARA['s_' + d]) S.hafal[d] = (S.hafal[d] || 0) + 1; } if (S.hari > 1 && Object.values(st.pasang).some(Boolean)) { S.percaya = (S.percaya || 0) + 1; S.percayaH = S.hari; } } st.kunciD = st.kunci.di !== 'tini' && !st.pasang.kunci; for (const k of ['kamar', 'mandi', 'gudang']) setPintu(k, 1, true); setPintu('depan', 0, true); S.nyenyak = S.tenaga; if (S.hari === 5 && st.pesan === 'keluar') S.keluarBisa = true; simpan('sore'); cards([['', NASKAH.tidur[S.hari], 3.6, () => { latar('l_malam', .3); bunyi('tidur', null, null, { g: .8 }); }]], () => F.malam.mulai()); }
function tulisPesan() { const a = Object.entries(NASKAH.pesan).map(([k, v]) => [v[0].replace(/"/g, ''), () => { st.pesan = k; Snd.fx.paper(); say(v[1], 4.5); info(); }]); pilih('Tulis untuk tangan yang akan membacanya sambil merem', '<p>Kertas ini diletakkan di meja samping ranjang. Apa yang kamu minta darinya malam ini?</p>', [...a, ['Nanti dulu', null]], null); }

/* ---------- HUD ---------- */
function info() {
  if (!S) return; const h = S.hari, hrTag = S.harian ? '<small>Harian ' + labelHarian(S.harian) + '</small>' : '';
  const hud = $('#hud'); if (hud) hud.dataset.fase = fase || '';
  if (fase === 'sore') { const mx = Math.max(S.tenagaMax || 0, S.tenaga); $('#info').innerHTML = '<em class="f-tag">Persiapan Sore</em><span>Hari ' + h + '</span><span>' + '<i class="p"></i>'.repeat(S.tenaga) + '<i></i>'.repeat(Math.max(0, mx - S.tenaga)) + '</span><small>tenaga</small>' + hrTag; } else if (fase === 'pagi') $('#info').innerHTML = '<em class="f-tag">Tinjauan Pagi</em><span>Hari ' + (h + 1) + '</span>' + hrTag; else $('#info').innerHTML = '';
  const L = []; let j = ''; if (fase === 'sore') { const tel = S.telH === h, kAwal = h === 1 && S.harianSet ? S.harianSet.kunci : 'gantungan', sm = k => ![(k === 'kunci' ? kAwal : 'blok'), 'gantungan', 'blok', 'bawa', 'lantai'].includes(st[k].di); j = tel ? NASKAH.suruh[h] : ''; if (!tel) L.push(['Angkat telepon di ruang depan', 0]); else if (h === 1) L.push(['Ambil kunci, kunci pintu depan', st.kunciD], ['Sembunyikan kuncinya', sm('kunci') && !st.pasang.kunci]); else if (h < 5) { if (h === 2) L.push(['Pasang kamera (di meja tamu)', !!st.kamera]); if (h === 3) L.push(['Ikat kaki ke ranjang (tali di gudang)', st.tali === 'ranjang']); L.push(['Kunci', sm('kunci')], ['Pisau', sm('pisau')]); if (h === 4) L.push(['Kursi dapur', dist(st.kursi.x, st.kursi.z, -2.3, -3.05) > .8]); } else L.push(['Kunci pintu belakang dari sisi lorong', st.pasang.kunci], ['Pisau di selotnya', st.pasang.pisau], ['Kursi di bawah gagangnya', st.pasang.kursi], ['Tulis pesan di samping ranjang', !!st.pesan]); if (tel) L.push(['Tidur', 0]); }
  if (fase === 'pagi') {
    if (mutAktif('mutSunyi')) { j = ''; L.push(['Jurnal' + Kendali.jurnal(), !!S.jawab]); }
    else { j = S.jawab ? 'Kamu tahu apa yang terjadi semalam' : 'Cari tahu apa yang ia lakukan semalam'; if (S.sim && (S.sim.awal.kamera || adaKasetSore())) L.push(['Putar kaset di ruang depan', S.lihat['kaset' + h]]); L.push(['Sapa Bu Tini di teras', S.lihat['tini' + h]], ['Jawab di jurnal' + Kendali.jurnal() + (S.jawab ? '' : (S.soal || []).map(q => '<em>' + q.t + '</em>').join('')), !!S.jawab], ['Istirahat di ranjang sampai sore', 0]); }
  }
  if (fase === 'sore' && S.telH === h && (h === 3 || h === 4)) j += '<br>Kata bibirmu: jangan kunci aku';
  $('#tugas').innerHTML = (j ? '<b>' + j + '</b>' : '') + L.map(([t, d]) => (d ? '<s>' + t + '</s>' : t)).join('<br>');
}

/* ---------- jurnal ---------- */
function denah() {
  const X = x => (x + 3.7) * 40 + 4, Z = z => (z + 5.7) * 24 + 4, r = W.rooms.filter(q => q.k !== 'belakang'), a = fase === 'pagi' ? S.sim.akhir : st, o = []; for (const q of r) o.push(`<rect x="${X(q.x0)}" y="${Z(q.z0)}" width="${(q.x1 - q.x0) * 40}" height="${(q.z1 - q.z0) * 24}" fill="${q.k === 'teras' ? 'none' : '#c4b998'}" stroke="#4a4234"${q.k === 'teras' ? ' stroke-dasharray="4 4"' : ''}/><text x="${X((q.x0 + q.x1) / 2)}" y="${q.k === 'lorong' ? Z((q.z0 + q.z1) / 2) + 4 : Z(q.z0) + 16}" font-size="12" text-anchor="middle" fill="#4a4234"${q.k === 'lorong' ? ' transform="rotate(-90 ' + X(1) + ' ' + Z(-1.5) + ')"' : ''}>${q.n}</text>`); o.push(`<rect x="${X(.5)}" y="${Z(-5.5) - 3}" width="40" height="6" fill="#94331f"/>`); const tt = (x, z, w, s) => o.push(`<circle cx="${X(x)}" cy="${Z(z)}" r="5" fill="${w}"/><text x="${X(x) + 8}" y="${Z(z) + 4}" font-size="11" fill="${w}" stroke="#c4b998" stroke-width="3" paint-order="stroke">${s}</text>`);
  if (a.kamera) tt(a.kamera.x, a.kamera.z, '#94331f', 'kamera'); for (const z of a.tepung) tt(Dunia.ZONA[z][0], Dunia.ZONA[z][1], '#7a705a', 'tepung'); for (const z of a.lonceng) tt(LON[z][0], LON[z][2], '#8a6a1c', 'lonceng'); tt(P.x, P.z, '#28486a', 'kamu'); return `<svg viewBox="0 0 300 370" role="img" aria-label="Denah rumah">${o.join('')}</svg>`;
}
/* ringkasan temuan & suara terakhir untuk membantu mencocokkan petunjuk antarpagi */
function buktiRingkas() {
  if (!S) return '';
  const b = [];
  if (S.harianKet) b.push(S.harianKet);
  if (S.jam217 || S.hari > 1) b.push('Jam lorong selalu berhenti pukul 02.17.');
  if (S.lihat.kabel) b.push('Kabel telepon putih menyusuri lorong, masuk ke bawah pintu belakang.');
  if (S.lihat.putus) b.push('Kabel telepon dari tiang jalan sudah putus sejak lama.');
  if (S.lihat.ekstensiRP) b.push('Catatan stiker klinik: Nomor ekstensi terhubung ke Bangsal Kamera 9.');
  if (S.tini && S.tini.includes('t3')) b.push('Bu Tini: penyewa lama bernama Ratmi tinggal sebelas tahun, selalu rajin tidur.');
  if (S.tini && S.tini.includes('t4')) b.push('Bu Tini: telepon rumah ini sudah mati sejak zaman Ratmi.');
  if (S.tini && S.tini.includes('t4b')) b.push('Bu Tini: sandal Ratmi masih tertinggal di gudang.');
  if (S.lihat.ksore) b.push('Kaset merekam dirimu berjalan kemarin sore dengan mata terpejam.');
  if (S.hold && S.hold.length) b.push('Daya tahan pintu belakang: ' + S.hold.map((v, i) => 'Malam ' + (i + 1) + ' (' + v + '%)').join(', ') + '.');
  const pinggir = [];
  if (fase === 'pagi' || S.hari > 1) {
    const ends = store.get('akhir', []);
    if (ends.length) pinggir.push('Coretan tanganmu sendiri di sudut kertas, padahal tak pernah kautulis: "Ini bukan pertama kalinya kamu mengontrak rumah ini."');
    else if (S.memQuit && /^(malam|b2|b3|b4|n5)$/.test(S.memQuit.fase)) pinggir.push('Di margin halaman tertulis pelan: "Terakhir kali kamu pergi di tengah malam ke-' + S.memQuit.hari + ', tapi langkahnya tetap sampai ke pintu."');
    if (punyaLuar('sk_tamat')) pinggir.push('Terselip di lipatan belakang buku: Sketsa wajah asing di meja Wanakerta.');
  }
  let h = '';
  if (b.length) h += '<h4>Catatan temuan</h4><p>' + b.map(aman).join('\n') + '</p>';
  if (pinggir.length) h += '<h4>Catatan pinggir</h4><p><em>' + pinggir.map(aman).join('\n') + '</em></p>';
  if (riwayat.length) h += '<h4>Yang baru terdengar</h4><p>' + riwayat.slice(-8).reverse().map(aman).join('\n') + '</p>';
  return h;
}
function jurnal() {
  if (fase === 'pagi' && S.hari === 1 && !store.get('ob', false)) { OB.pagiJurnal = true; store.set('ob', true); tampilOB(''); }
  const pg = fase === 'pagi', isi = () => { const c = S.catatan.map(k => '<h4>' + NASKAH.catatan[k][0] + '</h4><p>' + NASKAH.catatan[k][1].replace(/\n\n/g, '\n') + '</p>').join(''), m = S.mimpi.map(t => '<p>' + t + '</p>').join(''), tl = S.ulang ? S.ulang.map(([h, l]) => '<h4>Malam ' + HR[h] + '</h4><table>' + l.map(q => '<tr><td>' + q[0] + '</td><td>' + q[1] + '</td></tr>').join('') + '</table>').reverse().join('') : ''; read(denah() + '<h3>Jurnal</h3><div class="bf">' + (!pg ? '<h4>Yang ragamu tahu malam ini</h4><table>' + Raga.taksir(S.hari, bawa === 'kunci' || bawa === 'pisau' ? { ...st, [bawa]: { di: 'genggam' } } : bawa === 'kursi' ? { ...st, kursi: { x: P.x, z: P.z } } : st).map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + ', ' + r[3] + '</td></tr>').join('') + '</table>' : '') + (m ? '<h4>Yang mulai kamu ingat</h4>' + m : '') + buktiRingkas() + (c || '') + tl + '</div><small>Tekan E atau J untuk menutup.</small>'); $('#paper').className = ''; };
  if (pg && !S.jawab) pilih('Jurnal', '<p>' + S.soal.length + ' pertanyaan tentang semalam. Buktinya ada di rumah ini. Jawaban tidak bisa diulang, jadi cari dulu.</p><p>' + S.soal.map((q, i) => (i + 1) + '. ' + q.t).join('\n') + '</p>', [['Jawab sekarang', () => tanya(0)], ['Baca denah dan catatan', isi], ['Cari lagi', null]], null); else isi();
}
function tanya(i) { const q = S.soal[i]; if (i === 0) S.isi = []; if (!q) return nilaiJawab(); pilih(q.t, '<p>Pertanyaan ' + (i + 1) + ' dari ' + S.soal.length + '.' + (opt.dif === 0 && !mutAktif('mutSunyi') ? ' Lihat: ' + q.bukti : '') + '</p>', q.a.map((t, k) => [t, () => { S.isi[i] = k; tanya(i + 1); }])); }
function nilaiJawab() {
  const h = S.hari, n = S.soal.filter((q, i) => S.isi[i] === q.b).length; S.jawab = true; S.bonus = n === S.soal.length ? 2 : n >= S.soal.length - 1 ? 1 : 0; const c = Raga.cerita(S.sim); S.ulang = (S.ulang || []).concat([[h, c]]); let mp = NASKAH.mimpi[h]; if (h === 1) mp = S.sim.keluar ? mp.keluar : mp.tetap; const ingat = n === S.soal.length || h === 4; if (ingat) S.mimpi.push(mp[0]);
  const T = S.soal.map((q, i) => '<p><b class="' + (S.isi[i] === q.b ? 'ok">Benar. ' : 'no">Salah. ') + '</b>' + q.t + ' ' + q.a[q.b] + '.<br><small style="margin:0;display:inline">' + q.bukti + '</small></p>').join('');
  read('<h3>' + n + ' dari ' + S.soal.length + ' benar</h3>' + T + (h > 2 ? '<p>Semalam pintu belakang tertahan ' + S.hold[h - 1] + '%.' + (S.hold[h - 1] < 80 ? ' Yang di baliknya makin hapal rumah ini.' : '') + '</p>' : '') + (S.bonus ? '<p>Kamu lebih tenang. Sore nanti tenagamu bertambah ' + S.bonus + '.</p>' : '') + '<h4>Yang terjadi semalam</h4><table>' + c.map(q => '<tr><td>' + q[0] + '</td><td>' + q[1] + '</td></tr>').join('') + '</table>' + (ingat ? '<h4>Kamu ingat</h4><p>' + mp[0] + '</p>' : '') + '<small>Tekan E untuk menutup.</small>'); $('#paper').className = ''; H.lalu = () => { info(); simpan('pagi'); if (ingat && mp[1]) after(.5, () => bicara(mp[1], { g: .9 })); };
}
H.readClose = () => { $('#paper').className = ''; if (H.lalu) { const f = H.lalu; H.lalu = null; f(); } };

/* ---------- pagi ---------- */
const adaKasetSore = () => S.hari === 4 && (S.jejakS || []).length > 24;
function bekasPintu() { const p = S.sim.akhir.pasang, l = []; if (S.hari > 1 && Object.values(S.sim.awal.pasang || {}).some(Boolean)) return 'Yang kamu pasang masih di tempatnya. Di debu kayunya ada tulisan jari, miring, seperti ditulis sambil merem: TERIMA KASIH.'; if (p.kunci) l.push('kuncinya terpasang dan terputar, di sisi lorong'); if (p.pisau) l.push('pisau tertancap menembus selot yang patah'); if (p.kursi) l.push('kursi mengganjal gagangnya'); if (S.hari === 1) return 'Pintu belakang. Di kayunya ada bekas dahi yang berminyak, setinggi dahimu.'; return l.length ? l.join(', ').replace(/^./, c => c.toUpperCase()) + '. Semuanya dipasang dari sisimu.' : 'Tidak ada yang terpasang di pintu ini. Hanya bekas telapak tangan di kayunya, dan kuku yang patah.'; }
function aksiPagi() {
  AK = []; aksiPintu(); const a = S.sim.akhir, w = S.sim.awal, h = S.hari, dp = pintuW('depan'); A(-2.2, 1.1, 6.46, dp.open ? 'Tutup pintu depan' : 'Buka pintu depan', () => { if (!dp.open && st.kunciD) { st.kunciD = false; bunyi('gembok', -2.2, 6.5, { g: .8 }); say('Masih terkunci. Persis seperti kamu tinggalkan. Kamu pakai kunci cadangan di atas kusen.', 4.4); return after(1.1, () => setPintu('depan', 1)); } setPintu('depan', !dp.open); }, { r: 1.4 }); if (w.kamera || adaKasetSore()) A(3.05, .75, 4.95, S.lihat['kaset' + h] ? 'Putar kaset lagi' : 'Putar kaset semalam', () => F.kaset.mulai(), { r: 1.9, c: .8, pri: .1 }); if (tiniAda()) A(4.0, 1.25, 7.45, 'Bu Tini', () => { S.lihat['tini' + h] = 1; tiniPagi(); info(); }, { r: 2.3, c: .8, pri: .1 }); A(-2.4, .5, -.7, 'Istirahat sampai sore', () => { if (!S.jawab) return say('Kamu belum bisa tidur. Ada ' + S.soal.length + ' pertanyaan yang belum kamu jawab di jurnal' + Kendali.jurnal() + '.'); keSore(); }, { r: 2, c: .72 });
  const n = a.kaleng.filter(Boolean).length, k = a.karung.filter(Boolean).length, B = ['Tidak ada', 'Satu', 'Dua', 'Ketiga']; A(3.2, 1.12, -1.6, 'Kaleng biskuit', () => say(n ? B[n] + ' kaleng terbuka. Tutupnya diletakkan rapi di lantai.' : 'Ketiga kaleng masih tertutup.'), { r: 1.7, c: .75 }); A(2.62, .35, -2.88, 'Karung arang', () => say(k ? B[k] + ' karung dibongkar. Arangnya ditumpuk pelan-pelan, bukan dilempar.' : 'Karungnya masih utuh.'), { r: 1.8, c: .75 });
  const buka = { bufet: 'Lacinya ditarik keluar. Isinya tidak berantakan.', sofa: 'Bantalnya diangkat, dan ditaruh di lantai.', kasur: 'Kasurmu diangkat dari sisi tempat kamu tidur.', lemari: 'Barang dari atas lemari diturunkan satu-satu.', panci: 'Tutup pancinya di sebelah kompor.', bak: 'Lantainya basah. Ia merogoh sampai dasar.' }; for (const q in buka) if (a.buka[q]) { const t = Dunia.TEMPAT[q]; A(t.x, t.y, t.z, 'Periksa ' + t.n, () => say(buka[q]), { r: 1.8, c: .8 }); } if (a.buka.kulkas) A(-.35, 1.2, -4.8, 'Kulkas', () => say(a.bekas.kompor ? 'Freezernya terbuka. Gelasnya di atas kompor, dan telapak tanganmu melepuh.' : 'Freezernya terbuka. Gelasnya kosong. Dua tanganmu pucat dan kebas.', 4.4), { r: 1.7, pri: .05 });
  if (w.tali === 'ranjang') A(-1.2, .05, -.45, 'Tali', () => say('Simpulnya dibuka, bukan diputus. Satu per satu. Butuh kesabaran.'), { r: 1.8, c: .8 }); for (const z of a.lepas || []) A(Dunia.ZONA[z][0] + .3, .1, Dunia.ZONA[z][1] + .2, 'Lonceng', () => say('Ia menurunkannya dan meletakkannya di lantai, supaya tidak berbunyi.'), { r: 1.6, c: .8 });
  for (const z of w.tepung) { const q = Dunia.ZONA[z], J = S.sim.jejak.filter(f => !f.p && dist(f.x, f.z, q[0], q[1]) < .7), r = J.some(f => f.j === 'ratmi'); A(q[0], .02, q[1], 'Tepung', () => { S.lihat.obPagi = 1; say(!J.length ? 'Tepungnya utuh. Ia tidak lewat sini.' : r ? 'Dua pasang kaki, berdampingan. Yang kiri lebih kecil dan sempit, dan langkahnya setengah langkah di depan.' : 'Telapak kakimu sendiri. Jaraknya rapi, tidak terseret.', 4.6); }, { r: 1.7, c: .8, pri: -.02 }); } if (a.pesanT) A(a.pesanT[1 - 1 + 0], .02, a.pesanT[2], 'Tulisan di tepung', () => say('JANGAN BANGUN. Ditulis dengan jari, terbalik, supaya terbaca dari arahmu datang.', 5), { r: 1.8, c: .75, pri: .1 });
  if (a.kamera && a.kamera.pindah) A(a.kamera.x, 1.18, a.kamera.z, 'Kamera', () => say('Kemarin kamu tidak menaruhnya di sini. Lensanya menghadap pintu belakang.', 4), { r: 1.6 }); if (!w.pasang.pisau && a.pasang.pisau) A(1.41, 1.24, -5.3, 'Pisau di selot', () => say('Menancap menembus lubang selot yang patah. Dari sisi ini, seperti pasak.', 4), { pri: .05 }); surat(); periksa();
}
function mulaiPagi(baruBangun) {
  fase = 'pagi'; const h = S.hari; S.sim = Raga.malam(h, S.awal, S.benih); S.soal = Raga.soal(S.sim); st = Raga.salin(S.sim.akhir); if (h === 3) { const z = st.tepung[0]; st.pesanT = z ? [Dunia.ZONA[z][0] + (z === 'kamar' || z === 'rd' || z === 'belakang' ? 0 : .0), 0, Dunia.ZONA[z][1] + (z === 'belakang' ? 1.15 : -1.15), 0] : [1, 0, -2.6, 0]; S.sim.akhir.pesanT = st.pesanT; } S.jam217 = 1; if (st.pintu.depan) st.kunciD = false; bawa = null; sinkron(true); suaraRumah({ tetes: .8, kulkas: .7, radio: h < 4 ? .7 : 0 }); Dunia.siapkan('pagi'); Dunia.jejak(S.sim.jejak); Dunia.kursi(st.kursi.z > -9 ? st.kursi.x : null, st.kursi.z); const q = S.sim.keluar ? { x: -1.4, z: 7.6, yaw: PI * .82 } : { x: 1, z: -4.6, yaw: 0 }; P.x = q.x; P.z = q.z; P.yaw = q.yaw; P.pitch = -.2; resetVM(); ruangAudio(); FX.fade = 1; FX.lampK = 1; FX.gray = .12; latar('l_pagi', .4); Snd.siap('ayam', 'kaset', 't1', 't2', 't3', 't4', 't4b', 'g4', 'r1', 'g1'); if (baruBangun) { S.jawab = false; OB.pagiT = 0; lid.v = lid.t = 1; lid.k = 1.1; bunyi('ayam', -6, 12, { t: .6 }); after(1.6, () => { lid.t = 0; }); after(2.8, () => { lid.t = .8; lid.k = 3; }); after(3.3, () => { lid.t = 0; lid.k = 1.6; }); after(3.9, () => say(bangunTeks(), 6)); if (S.luka === 2) after(10.6, () => fase === 'pagi' && say('Sudah dua kali terluka. Sekali lagi, orang akan memanggil ambulans.', 4.5)); } simpan('pagi'); info(); if (S.luka >= 3) after(6, () => F.akhir.mulai('bangsal')); }
function bangunTeks() { const H = S.sim, h = S.hari; if (h === 1) return H.keluar ? 'Kamu terbangun sambil berdiri. Di teras. Pintu depan terbuka di belakangmu.' : 'Kamu terbangun sambil berdiri. Dahimu menempel di pintu belakang.'; if (H.sebab === 'kompor') return 'Kamu terbangun karena telapak tanganmu melepuh. Kamu berdiri di depan pintu belakang.'; if (H.paksa) return 'Kamu terbangun dengan bahu memar dan tiga kuku patah, di depan pintu belakang.'; return ['', '', 'Kamu terbangun sambil berdiri, dengan dua tangan di pintu belakang.', 'Kamu terbangun di depan pintu belakang. Tangan kirimu masih dingin, seperti baru dilepas orang.', 'Kamu terbangun masih menahan pintu. Dari baliknya tidak ada suara sama sekali.'][h]; }
function keSore() { lid.t = 1; lid.k = 2; kunciGerak = 1.4; after(1.1, () => { S.hari++; mulaiSore(true); }); }

/* ---------- mulai sore ---------- */
function mulaiSore(baruMulai) {
  fase = 'sore'; const h = S.hari; if (baruMulai) { const l = st, sd = l.sandal; st = Raga.rumahBaru(); st.sandal = sd; S.tenaga = S.tenagaMax = tenagaAwal(h) + (S.percayaH === h - 1 ? 1 : 0); S.tepungSisa = S.harianSet ? S.harianSet.tepung : 2; S.loncengSisa = 2; S.telH = 0; S.jawab = false; S.bonus = 0; S.jam217 = 0; S.tiru = null; st.hafal = S.hafal || {}; if (h === 1 && S.harianSet) { st.kunci = { di: S.harianSet.kunci }; st.kursi = { x: S.harianSet.kursi[0], z: S.harianSet.kursi[1], a: S.harianSet.kursi[2] }; } if (h === 4) S.jejakS = []; simpan('sore'); store.set('ulang', S); } else st = S.rumah; bawa = null; for (const n of ['kunci', 'pisau']) if (st[n].di === 'bawa') st[n] = { di: n === 'kunci' ? 'gantungan' : 'blok' }; if (st.kursi.z < -9) st.kursi = Raga.rumahBaru().kursi;
  st.pintu = { kamar: 1, mandi: h > 1 ? 1 : 0, gudang: 0, depan: 0, belakang: 0 }; sinkron(true); Dunia.siapkan('sore'); Dunia.jejak(null); Dunia.kursi(st.kursi.x, st.kursi.z); P.x = -.2; P.z = 4.6; P.yaw = .1; P.pitch = -.05; resetVM(); ruangAudio(); FX.fade = 1; FX.gray = 0; FX.lampK = 1; latar('l_sore', .38); panggil = null; suaraRumah({ jamD: 1, tetes: .8, kulkas: .8, ...(h < 5 ? { radio: 1 } : {}) }); Snd.siap('telepon', 'h' + h, 'kunci', 'gembok', 'laci', 'kaleng', 'tutup', 'derit', 'langkah1', 'langkah2', 'langkah3', 'langkah4', 'garuk', 'tepung');
  const go = () => { lid.v = 1; lid.t = 0; lid.k = 1.4; ringT = S.telH === h ? null : 2.6; info(); };
  if (baruMulai) {
    const kartuSore = [NASKAH.sore[h][0] + (h === 1 && S.harian ? ' — Harian' : ''), NASKAH.sore[h][1] + (h === 1 && S.harianKet ? '\n\n' + S.harianKet : ''), 5.5];
    cards([...(h === 1 ? NASKAH.buka : []), kartuSore], go);
  } else go();
}
F.sore = {
  frame() {
    dering(); teleponBocor(); dengarRumah(); rekamSore(); if (kunciGerak > 0) kunciGerak -= dt; else kaki(1.45, 2.5); gerakPintu(); kedip(); if (S.goyangT > 0) S.goyangT -= dt;
    if (ucap && ucap.tel && dist(P.x, P.z, .02, 2.9) > 1.9) { const d = dist(P.x, P.z, .02, 2.9); P.x = .02 + (P.x - .02) / d * 1.9; P.z = 2.9 + (P.z - 2.9) / d * 1.9; }
    aksiSore(); gunakan(); kejutSore(); mata(); cermin(); cekOB(); lukis(adegan(st, { goyang: S.goyangT > 0 ? Math.sin(now * (opt.shake ? 36 : 12)) * (opt.shake ? .008 : .002) : 0, orang: [...tiniOrang(), ...sosok(), ...ragaTidur()] }), 'sore', { lagi: gambarTangan });
  }, key: kunciUmum
};
/* kamera di meja tamu merekam sendiri pada sore keempat */
let rekT = 0;
function rekamSore() { if (S.hari !== 4 || !S.jejakS || S.jejakS.length > 520) return; if ((rekT -= dt) > 0) return; rekT = .2; const r = (Geo.inRoom(P.x, P.z) || {}).k, L = S.jejakS, a = L[L.length - 1]; if (r !== 'rd' && r !== 'lorong') { if (a) L.push(0); return; } const x = +P.x.toFixed(2), z = +P.z.toFixed(2), y = +P.yaw.toFixed(2); if (a && a[0] === x && a[1] === z && Math.abs(a[2] - y) < .1) return; L.push([x, z, y]); }
F.pagi = { frame() { dengarRumah(); if (kunciGerak > 0) kunciGerak -= dt; else kaki(1.45, 2.5); gerakPintu(); aksiPagi(); gunakan(); mata(); cermin(); cekOB(); lukis(adegan(st, { hari: S.hari, jejak: true, layar: now % 1 < .96, orang: tiniOrang() }), 'pagi', { lagi: gambarTangan }); }, key: kunciUmum };
function kunciUmum(k) { if (k === 'KeyJ') { if (!lid.t && !(kunciGerak > 0)) return jurnal(); } if (k === 'KeyQ' && bawa) return kembalikan(); if ((k === 'KeyE' || k === 'Mouse0') && sasaran && !(kunciGerak > 0)) { if (sasaran.lama) { garap = sasaran.t; garapT = 0; } else { const f = sasaran.f; sasaran = null; f(); } } }
/* benda di balik tembok tidak boleh ditawarkan */
function terhalang(o) { if (o.c < 0) return false; const a = Geo.inRoom(o.x, o.z), b = Geo.inRoom(P.x, P.z); if (a && a === b) return false; const d = dist(P.x, P.z, o.x, o.z), k = a ? 1 : Math.max(0, (d - .4) / (d || 1)); return d > .5 && Geo.wallBlocked(P.x, P.z, P.x + (o.x - P.x) * k, P.z + (o.z - P.z) * k); }
function gunakan() { sasaran = kunciGerak > 0 ? null : aim(AK, .84); for (let i = 0; sasaran && i < 5 && terhalang(sasaran); i++) { const x = sasaran; AK = AK.filter(q => q !== x); sasaran = i < 4 ? aim(AK, .84) : null; } if (garap) { if (!sasaran || sasaran.t !== garap || !(keys.KeyE || keys.Mouse0 || drag)) { garap = null; } else { garapT += dt; prompt('<i>Tahan</i> ' + sasaran.t, garapT / sasaran.lama); if (garapT >= sasaran.lama) { garap = null; const f = sasaran.f; sasaran = null; prompt(''); f(); } return; } } prompt(sasaran ? (sasaran.lama ? '<i>Tahan</i> ' : '') + sasaran.t : ''); if (!sasaran && bawa) { if (pr2 !== bawa) { pr2 = bawa; } } }
let pr2 = '';
/* lampu lorong mulai ragu setelah hari kedua — redup halus aman (<2.2 Hz, tanpa kilat cepat) */
function kedip() { const h = S.hari; if (h < 2) { FX.lampK = 1; return; } if (Math.random() < dt * (h - 1) * .045) kedipL = R(.25, .6); if (kedipL > 0) { kedipL -= dt; FX.lampK = opt.soft ? .86 + .08 * Math.sin(now * 10) : .76 + .18 * Math.sin(now * 13.2); } else FX.lampK += (1 - FX.lampK) * Math.min(1, dt * 8); }
/* sosok di ujung lorong: hanya sekali, hilang waktu dipandang lurus */
let sosokT = 0;
function sosok() { if (S.hari === 4 && S.lihat.sosok === 0 && S.telH === 4) { const r = Geo.inRoom(P.x, P.z); if (r && r.k === 'rd' && P.z < 4.4 && P.x > .3) { sosokT += dt; return [['ratmi', { x: 1, z: -4.4, yaw: PI, sikap: 'diam', muka: 0, t: now }]]; } if (r && r.k === 'lorong') { if (P.z < 1.9) { S.lihat.sosok = 1; bunyi('bisik', 1, -4.6, { g: .8 }); FX.lampK = .3; cue('bisikan', 1, -4.6); return []; } return [['ratmi', { x: 1, z: -4.4, yaw: PI, sikap: 'diam', muka: 0, t: now, alpha: clamp((P.z - 1.9) * 1.6, .15, 1) }]]; } } return []; }
/* sore terakhir: tubuhmu sudah lebih dulu berbaring di ranjang */
let ragaT = 0;
function ragaTidur() {
  if (S.hari !== 5 || S.telH !== 5 || S.lihat.raga5) { ragaT = 0; return []; } const T = Dunia.TIDUR, dx = T.x + .3 - P.x, dz = T.z - P.z, d = Math.hypot(dx, dz), lihat = d < 4 && (dx * Math.sin(P.yaw) - dz * Math.cos(P.yaw)) / (d || 1) > .74 && !Geo.wallBlocked(P.x, P.z, T.x + .3, T.z);
  if (lihat || ragaT > 0) { if (ragaT === 0) { Snd.duck(1.6); bunyi('tidur', T.x, T.z, { g: 1.4, ref: 2.4 }); cue('seseorang bernapas di ranjangmu', T.x, T.z, 2.4); } ragaT += dt; } const buka = ragaT > 2 || ragaT > .5 && d < 1.7; if (buka && ragaT < 50) { ragaT = 50; bunyi('bisik', T.x, T.z, { g: 1.1, ref: 2 }); }
  if (ragaT > 50.75) { S.lihat.raga5 = 1; FX.lampK = .04; kedipL = .7; after(.35, () => bicara('g3', { x: P.x + Math.cos(P.yaw) * .25, z: P.z + Math.sin(P.yaw) * .25, ref: 1, g: 1.1 })); after(4, () => say('Ranjangnya kosong. Bantalnya masih hangat.', 3.6)); return []; }
  return [['raga', { x: T.x, y: .56, z: T.z, yaw: PI / 2, sikap: 'tidur', rebah: 1, muka: buka ? 3 : 0, kepala: [0, buka ? -1.6 : 0, 0], t: now, lamp: Math.max(70, Dunia.lampu(T.x, 1, T.z)) }]];
}
/* tombol layar sentuh menurut adegan */
H.tombol = () => {
  const J = { Escape: 'II' }; if (fase === 'sore' || fase === 'pagi') { J.KeyE = 'Aksi'; J.KeyJ = 'Jurnal'; J.gerak = !(kunciGerak > 0); J.redup = pr.length < 2; if (bawa) J.KeyQ = 'Batal'; }
  else if (fase === 'malam') { if (M.t > 5) { J.KeyE = 'Percepat'; if (M.intip > 0) J.Space = 'Intip'; } } else if (fase === 'b2') { J.KeyE = 'Aksi'; J.gerak = true; J.redup = pr.length < 2; } else if (fase === 'b3' || fase === 'n5') J.Space = 'Merem'; else if (fase === 'b4') J.KeyE = 'Tahan'; else if (fase === 'kaset') Object.assign(J, { KeyE: 'Lompat', Space: 'Jeda', KeyQ: 'Selesai', KeyA: '\u25C0\u25C0', KeyD: '\u25B6\u25B6' }); else if (fase === 'ksore' && F.ksore.t > 3) J.KeyQ = 'Selesai';
  return J;
};
let ketuk = 14;
function kejutSore() { ketuk -= dt; if (ketuk < 0) { ketuk = R(26, 48) - S.hari * 3; if (S.telH === S.hari && dist(P.x, P.z, 1, -5.5) > 2.5) { const k = pick(['garuk', 'garuk', 'derit']); bunyi(k, 1, -5.7, { g: .5 + S.hari * .08, ref: 1.2 }); cue(k === 'garuk' ? 'garukan pelan' : 'kayu berderit', 1, -5.7); } } }

/* ---------- pengait kerangka ---------- */
H.kodeHarian = kodeHarian;
H.onQuit = () => {
  if (S && fase && fase !== 'menu' && fase !== 'akhir' && fase !== 'jeda2') {
    store.set('lastQuit', { fase, hari: S.hari || 1, t: Date.now() });
  }
};
H.refreshMenu = () => {
  const nMut = ['mutTenaga', 'mutKaset', 'mutSunyi'].filter(k => opt[k]).length;
  const bt = $('#bTant'); if (bt) bt.textContent = nMut ? 'Mode tantangan (' + nMut + ' aktif)' : 'Mode tantangan';
  const bh = $('#bHari');
  if (bh) {
    const kh = kodeHarian(), done = store.get('harianDone', {})[kh];
    bh.textContent = 'Malam harian (' + labelHarian(kh) + (done ? ' · Selesai' : '') + ')';
  }
};
H.blur = () => { garap = null; garapT = 0; resetVM(); };
H.redraw = () => {
  if (!terakhir || lid.v > .98) return;
  const q = terakhir, oc = { ...cam }, ofv = E.fov, omk = E.mk;
  Object.assign(cam, q.c); E.setFov(q.fov); E.setMask(q.mk);
  lukis(q.a, q.w, q.o);
  Object.assign(cam, oc); E.setFov(ofv); E.setMask(omk);
};
H.arsipHTML = () => {
  if (!S) return '<p class="warn">Belum ada catatan.</p>';
  const h = buktiRingkas(), m = (S.mimpi || []).length ? '<h4>Yang mulai kamu ingat</h4><p>' + S.mimpi.map(aman).join('\n\n') + '</p>' : '';
  const c = (S.catatan || []).length ? S.catatan.map(k => '<h4>' + aman(NASKAH.catatan[k][0]) + '</h4><p>' + aman(NASKAH.catatan[k][1]) + '</p>').join('') : '';
  return (h || m || c) ? h + m + c : '<p class="warn">Belum ada temuan yang tercatat.</p>';
};
H.start = (cont, extra) => { if (F.akhir && F.akhir.mus) { F.akhir.mus.stop(.3); F.akhir.mus = null; } Snd.unduck(); Snd.siap('l_sore', 'l_malam', 'l_pagi'); lid.v = lid.t = 0; resetVM(); $('#pita').style.display = 'none'; $('#jam').style.opacity = 0; $('#sadar').style.opacity = 0; $('#dot').style.display = ''; tampilOB(''); OB.soreDone = OB.pagiTape = OB.pagiJurnal = false; OB.pagiT = 0; ucap = null; panggil = null; suaraRumah(null); kunciGerak = 0; garap = null; terakhir = null; now = 0; tm = 0; ringT = null; latar(null); hentiMalam(); const d = cont && store.get('save', null); if (!d) { baru(extra); mulaiSore(true); return; } S = d; st = S.rumah; opt.dif = S.dif ?? opt.dif; if (S.fase === 'pagi') { mulaiPagi(false); } else mulaiSore(S.fase === 'buka'); };
H.frame = () => { kelopak(); redaKilat(); if (mode === 'menu') { menuLatar(); return; } if (fase === 'kaset' || fase === 'ksore') { if (VM.vcr > 0) VM.vcr = Math.max(0, VM.vcr - dt * 4.2); } const f = F[fase]; if (f) f.frame(); ATMOS.gambar(); };
H.key = k => {
  if ((fase === 'kaset' || fase === 'ksore') && /^(Space|KeyE|KeyS|KeyW|KeyA|KeyD|KeyQ|ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Mouse0)$/.test(k)) {
    VM.vcr = 1;
    Kendali.getar(16, { dur: 38, weak: .3, strong: .18 });
  }
  const f = F[fase]; if (f && f.key) f.key(k);
}; H.up = k => { const f = F[fase]; if (f && f.up) f.up(k); };
H.menu = () => {
  if (F.akhir && F.akhir.mus) { F.akhir.mus.stop(.3); F.akhir.mus = null; }
  Snd.unduck(); latar(null); suaraRumah(null); hentiMalam(); hentiBicara(); lid.v = lid.t = 0; kelopak();
  $('#pita').style.display = 'none'; $('#jam').style.opacity = 0; $('#sadar').style.opacity = 0; tampilOB('');
  FX.fade = 1; terakhir = null;
  const a = store.get('akhir', []), lq = store.get('lastQuit', null);
  $('#rec').innerHTML = a.length ? 'Akhir yang sudah kamu temukan: ' + a.length + ' dari 6. ' + a.map(k => NASKAH.akhir[k][0]).join(', ') + '.' : '';
  const mem = $('#mem');
  if (mem) {
    let mt = '';
    if (lq && /^(malam|b2|b3|b4|n5)$/.test(lq.fase)) mt = 'Kamu sempat meninggalkan rumah ini di tengah malam ke-' + (lq.hari || 1) + '. Pintunya masih mengingat.';
    else if (lq && lq.hari) mt = 'Terakhir kali kamu berhenti pada hari ke-' + lq.hari + '. Ragamu tidak ikut berhenti.';
    else if (a.length) mt = a.includes('kosong') ? 'Kamu kembali lagi. Yang di balik pintu masih hafal suaramu.' : a.includes('sebelas') ? 'Sandal itu sudah lama pergi, tetapi kamu masih kembali ke rumah ini.' : a.includes('terjaga') ? 'Kamu masih belum bisa tidur nyenyak sejak terakhir kali?' : 'Kamu kembali lagi ke kontrakan ini. Rumah ini masih ingat langkahmu.';
    mem.textContent = mt;
  }
  H.refreshMenu();
  if (!W) { W = Dunia.buat(); } S = null; st = Raga.rumahBaru(); st.pintu = { kamar: 1, depan: 0 }; Dunia.siapkan('malam', true); Dunia.jejak(null); sinkron(true); fase = 'menu'; menuT = 0;
};
/* latar menu: tubuhmu berjalan mondar-mandir di lorong, sendirian */
let menuT = 0;
function menuLatar() {
  menuT += dt; const L = 7.2, d = menuT * .62, k = d % (L * 2), z = k < L ? 2.2 - k : 2.2 - (2 * L - k);
  const dr = opt.shake ? (opt.soft ? .45 : 1) : 0;
  cam.x = 1.35 + Math.sin(menuT * .12) * .04 * dr; cam.z = 5.2 + Math.sin(menuT * .08) * .05 * dr; cam.y = 1.35 + Math.sin(menuT * .18) * .014 * dr; cam.yaw = -.22 + Math.sin(menuT * .1) * .032 * dr; cam.pitch = -.03 + Math.sin(menuT * .09) * .01 * dr; cam.roll = 0;
  S = S || { hari: 1, tamu: 40, catatan: ['r1', 'r2', 'r3'], lihat: {}, jam217: 1, fase: '' };
  const softK = opt.soft ? .38 : 1;
  const tvF = .9 + (.06 * Math.sin(menuT * 4.2) + .04 * Math.sin(menuT * 7.6)) * softK;
  const ptMenu = [
    { x: 1.45, y: 1.48, z: 5.82, r: 3.1, rgb: [.45, .66, 1], i: .52 },
    { x: 2.55, y: .84, z: 4.9, r: 2.3, rgb: [.44, .78, .98], i: .36 * tvF },
    { x: 1, y: 1.95, z: -1.6, r: 2.9, rgb: [1, .70, .34], i: .34 },
    { x: 1, y: .78, z: -5.1, r: 2.4, rgb: [.36, .56, .95], i: .56 }
  ];
  lukis(adegan(st, { hari: 1, orang: [['raga', { x: 1.02, z, yaw: k < L ? 0 : PI, sikap: 'jalan', ph: d * 5.4, muka: 0, t: menuT }]] }), 'malam', { lampK: 1.25, ambK: 1.3, ptLights: ptMenu });
  S = null;
}
