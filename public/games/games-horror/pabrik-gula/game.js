'use strict';
/* Musim Giling: menyalakan kembali pabrik gula mati, di bawah pengawasan seorang mandor yang belajar. */
const RULE = [{ sus: .68, dengar: .8, laju: .9, ajar: .7, max: 6, baut: 4, batuk: 42 }, { sus: 1, dengar: 1, laju: 1, ajar: 1, max: 4, baut: 3, batuk: 27 }, { sus: 1.3, dengar: 1.18, laju: 1.06, ajar: 1.35, max: 3, baut: 2, batuk: 20 }];
const NO = '0417'; let G = null, W = null, D = null, amb = {}; const dif = () => RULE[G.dif], did = k => !G.did.includes(k) && (G.did.push(k), true);
const src = (x, z, o, l = 4, y = 1.4) => Snd.once(x, y, z, o || { ref: 1.8 }, l), ahead = (d, s = 0) => [P.x + Math.sin(P.yaw) * d + Math.cos(P.yaw) * s, P.z - Math.cos(P.yaw) * d + Math.sin(P.yaw) * s], room = () => { const r = Geo.inRoom(P.x, P.z); return r ? r.n : ''; };
const KART = { k1: ['Kartu 0102, Warsini', 'Bagian timbang. Masuk 06.00. Kolom pulang kosong.\nDi baliknya: “Mandor bilang giling tidak boleh berhenti, walaupun ada tangan yang ikut masuk.”'], k2: ['Kartu 0233, Pardi', 'Laboratorium. Masuk 14.00. Kolom pulang kosong.\nDi baliknya: “Contoh tetes hari ini berwarna merah. Disuruh tulis: normal.”'], k3: ['Kartu 0308, Yanto', 'Gudang gula. Masuk 22.00. Kolom pulang kosong.\nDi baliknya: “Semua yang tidak pulang dicatat sebagai mangkir.”'], k4: ['Kartu 0355, Sutris', 'Ketel. Masuk 22.00. Kolom pulang kosong.\nDi baliknya: “Pak Mandor turun sendiri ke tangki tetes menolong kami. Ia yang paling akhir masih memanggil nama.”'], k5: ['Kartu 0001, Mandor Karsa', 'Masuk 06.00, musim giling 1997. Kolom pulang kosong.\nIni tulisan tangan Ayah.\nDi baliknya: “Kalau semua sudah absen pulang, aku juga boleh pulang.”'] };
/* orang yang diabsenkan pulang meninggalkan sesuatu yang berguna */
const JASA = { k1: ['Warsini', 'Terdengar timbangan berhenti berayun. Engsel semua pintu tidak lagi berderit.'], k2: ['Pardi', 'Tabung-tabung kaca di laboratorium berhenti beradu. Kisi di atas kolam tetes terasa kokoh.'], k3: ['Yanto', 'Karung di gudang gula berhenti bergeser. Ada tiga baut di kotak kartunya.'], k4: ['Sutris', 'Ketel menarik napas panjang. Pipa-pipa bocor berhenti menyembur.'] }, pulang = k => G.absen.includes(k);
/* catatan mandor tentang pemain, ditulis dari yang benar-benar ia temukan */
const CATAT = { lihat: t => `Kulihat ia masuk ${t}.`, tarik: t => `Kutarik ia dari ${t}. Ia masih kaget.`, hangat: t => `Ada ${t} yang masih hangat. Ia suka di situ.`, hilang: t => `Hilang di dekat ${t}. Lain kali periksa.`, dobrak: t => `Mendobrak keluar dari ${t}. Tanganku kena pintu.`, lempar: () => 'Bunyi baut itu cuma umpan. Cari pelemparnya.', pintu: () => 'Ia tidak mengembalikan pintu seperti semula. Ikuti pintunya.', batuk: t => `Terdengar batuk dari ${t}.`, gelap: () => 'Ia mengandalkan sinar lenteraku. Sesekali kututup supaya ia lengah.' };

/* ---------- tantangan harian, mutator, memori lintas-sesi & arsip lintas-gim ---------- */
function hariIni() { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function fmtHari(n) { const s = String(n); return s.length === 8 ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}` : s; }
function buatRng(seed) { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function aktifMut() { return { tanpaBaut: !!opt.mutTanpaBaut, cerdas: !!opt.mutCerdas, satu: !!opt.mutSatu }; }
const maxNyawa = () => G && G.mut && G.mut.satu ? 1 : dif().max;
function labelMut(m) {
  if (!m) return [];
  const a = [];
  if (m.tanpaBaut) a.push('Tanpa Baut Pengalih');
  if (m.cerdas) a.push('Mandor Lebih Cerdas');
  if (m.satu) a.push('Satu Nyawa');
  return a;
}
function cekLintas() {
  let ls = false, st = false;
  try { const v = localStorage.getItem('ls_ends'); if (v) { const a = JSON.parse(v); ls = Array.isArray(a) && a.length > 0; } } catch (e) { }
  try { const v = localStorage.getItem('st_ends'); if (v) { const a = JSON.parse(v); st = Array.isArray(a) && a.length > 0; } } catch (e) { }
  return { ls, st };
}
function teksBaca(b) {
  let isi = b[6];
  if (b[0] === 'utang') {
    const x = cekLintas();
    if (x.ls || x.st) {
      isi += `\nSelipan sobekan koran lokal di halaman belakang: “Kabar jalur selatan — Lori Baja L-7 yang tak kembali dari terowongan selatan masih dicari petugas langsir.${x.st ? ' Di kampung sebelah, air sumur tua pun dilaporkan berbau manis.' : ''}”`;
    }
  }
  return isi;
}
function catatanBalik() {
  const out = [];
  const q = G && G.prevQuit !== undefined ? G.prevQuit : store.get('lastQuit', null);
  const e = store.get('ends', []);
  if (q && q.room) out.push(`Log pos jaga: Pekerja ${NO} terakhir meninggalkan pos di ${q.room} (Shift ${q.shift || 1}) tanpa absen keluar.`);
  if (e.includes('ayah')) out.push('Catatan absen lama: Kartu 0001 pernah berdenting pulang, namun asap cerobong kembali naik.');
  else if (e.includes('pengganti')) out.push('Catatan loker: Ada jas putih kedua yang masih lembap tergantung di ruang loker.');
  else if (e.includes('keluar')) out.push('Catatan gerbang: Kunci gerbang sempat hilang malam lalu. Pekerja yang sama kembali masuk.');
  else if (e.includes('malam')) out.push(`Catatan mesin: Kartu ${NO} penuh lubang dari shift sebelumnya, namun masih diterima mesin.`);
  const x = cekLintas();
  if (x.ls || x.st) out.push('Arsip dinas rel: Lori Baja L-7 yang tak kembali dari terowongan selatan sempat mengangkut tebu untuk Merta Legi.');
  return out;
}

/* ---------- bunyi khas ---------- */
const fx = {
  sirene(to) { Snd.tone({ type: 'sawtooth', f: 180, f2: 392, a: 1.2, d: 5, g: .5, to }); Snd.tone({ type: 'sawtooth', f: 181, f2: 396, a: 1.2, d: 5, g: .4, to }); Snd.noise({ f: 600, f2: 900, a: 1, d: 5, g: .4, to }); }, uap(to, d = 2.2) { Snd.noise({ type: 'highpass', f: 1800, a: .05, d, g: 1.3, to }); Snd.noise({ f: 700, q: .7, a: .05, d: d * .9, g: .9, to }); }, desis(to) { Snd.noise({ type: 'highpass', f: 4200, a: .7, d: .95, g: .45, to }); },
  katup(to) { Snd.tone({ type: 'sawtooth', f: R(300, 360), f2: R(220, 280), a: .05, d: .34, g: .22, to }); Snd.noise({ f: 1300, q: 5, a: .05, d: .3, g: .5, to }); }, bel(to) { for (let i = 0; i < 14; i++) { Snd.tone({ f: 1240, d: .12, g: .4, t: i * .09, to }); Snd.tone({ f: 2010, d: .1, g: .2, t: i * .09, to }); } }, cetak(to) { Snd.noise({ f: 900, d: .07, g: .9, to }); Snd.tone({ f: 1560, d: .5, g: .3, t: .09, to }); }, denting(to) { Snd.tone({ f: 2350, f2: 2280, d: .4, g: .5, to }); Snd.tone({ f: 3710, d: .22, g: .25, to }); Snd.noise({ f: 3000, d: .05, g: .8, to }); for (let i = 1; i < 4; i++) Snd.tone({ f: 2350 + i * 90, d: .14, g: .3 / i, t: i * .16, to }); },
  tarik(g = .3) { Snd.noise({ f: 900, f2: 1500, q: 1, a: .3, d: .5, g }); }, lepas() { Snd.noise({ f: 1300, f2: 500, q: .8, a: .05, d: .8, g: .55 }); }, senter() { Snd.noise({ f: 2800, q: 3, d: .025, g: .3 }); }, pecah(to) { Snd.fx.creak(to); for (let i = 0; i < 6; i++) Snd.noise({ f: R(300, 1600), d: .15, g: .9, t: i * .05, to }); }, giling(to) { Snd.noise({ type: 'lowpass', f: 420, a: .3, d: 2.6, g: 1.6, to }); for (let i = 0; i < 7; i++) Snd.noise({ f: R(900, 2100), q: 2, d: .1, g: .9, t: i * .2, to }); }
};
function pa(t, d = 4) { const s = src(clamp(P.x + R(-3, 3), -19, 19), clamp(P.z - 5, -15, 15), { ref: 4, send: 1 }, 9, 3); Snd.noise({ f: 1800, q: 1, a: .1, d: 1.2 + t.length * .07, g: .14, to: s }); const rk = /terlambat|kembali ke pos/i.test(t) ? 'pa_terlambat' : /Shift dua|Selamat bekerja/i.test(t) ? 'pa_shift2' : /Shift tiga|Siapkan giling/i.test(t) ? 'pa_shift3' : /Ganti shift|mau ke mana/i.test(t) ? 'pa_ganti' : /Warsini|Mangkir|Kurang satu/i.test(t) ? 'pa_mangkir' : null; if (!rk || !Snd.rekam(rk, s, .95)) Snd.voice(t, 118, s, { step: .15, g: .55, breath: .5, size: 1.25, fall: .96 }); say('Pengeras suara: “' + t + '”', d); }

/* ---------- mulai dan simpan ---------- */
const SAVE = ['dif', 'pil', 'sek', 'listrik', 'katup', 'kunci', 'kartu', 'baut', 'took', 'deaths', 'how', 'mem', 'log', 'did', 'time', 'umpan', 'kejar', 'giling', 'last', 'acak', 'absen', 'gembok', 'vari', 'mut', 'daily', 'mSpawn', 'semSpot', 'semRuang'];
function fresh(cfg) {
  const mut = aktifMut(), daily = cfg && cfg.daily ? hariIni() : 0;
  let pil, acak, mSpawn;
  if (daily) {
    const rng = buatRng(daily ^ 0x51a7);
    pil = World.SEK.map(a => a[(rng() * a.length) | 0][0]);
    acak = daily;
    mSpawn = (rng() * Mandor.AWAL.length) | 0;
  } else {
    pil = World.SEK.map(a => pick(a)[0]);
    acak = 1 + Math.random() * 1e6 | 0;
    mSpawn = Math.random() * Mandor.AWAL.length | 0;
  }
  return { dif: opt.dif, pil, sek: [], listrik: false, katup: [], kunci: false, kartu: [], baut: mut.tanpaBaut ? 0 : RULE[opt.dif].baut, took: [], deaths: 0, how: [], mem: {}, log: [], did: [], time: 0, umpan: 0, kejar: 0, giling: false, acak, absen: [], gembok: 0, vari: opt.vari || '0', mut, daily, mSpawn, semSpot: {}, semRuang: {} };
}
function saveGame() { const s = {}; for (const k of SAVE) s[k] = G[k]; store.set('save', JSON.parse(JSON.stringify(s))); }
H.start = (cont, cfg) => {
  const s = cont && store.get(cont === 'pilih' ? 'pilih' : 'save', null);
  const prevQuit = store.get('lastQuit', null), ends = store.get('ends', []);
  G = Object.assign(fresh(cfg), s || {});
  if (!G.mut) G.mut = { tanpaBaut: false, cerdas: false, satu: false };
  if (!G.semSpot) G.semSpot = {};
  if (!G.semRuang) G.semRuang = {};
  G.prevQuit = prevQuit;
  if (s && s.acak === undefined) G.acak = 0; const mj = s && s.mj; delete G.mj; World.acak(G.acak);
  if (!amb.drone) for (const k of ['drone', 'wind', 'fear', 'hum', 'crickets', 'hiss', 'breath']) amb[k] = Snd.loop(k);
  reset();
  if (s) { if (mj) lanjutKejar(mj); say((mj && mj.aktif ? 'Ia masih mencarimu. ' : 'Kamu kembali. ') + goal(), 5); if (G.kunci) after(7, ganti); return; }
  store.set('visits', store.get('visits', 0) + 1);
  store.del('save');
  const ml = labelMut(G.mut);
  const tag = (G.daily ? `Tantangan Harian ${fmtHari(G.daily)}. ` : '') + (ml.length ? `Aturan: ${ml.join(', ')}. ` : '');
  const kembali = prevQuit && prevQuit.room ? `Catatan shift menyebut kamu sempat meninggalkan pos di ${prevQuit.room}. ` : ends.length ? 'Asap cerobong naik lagi, seolah kamu belum benar-benar pulang. ' : '';
  cards([['', 'Musim giling 1997, Ayah berangkat kerja ke PG Merta Legi dan tidak pernah absen pulang.\nKartunya masih di mesin. Besoknya pabrik ditutup. Tidak ada yang mau bilang kenapa.'], ['', 'Dua puluh tujuh tahun kemudian, cerobongnya berasap lagi.\nKamu datang untuk membawa kartu Ayah pulang.'], ['', `Gerbang menutup sendiri di belakangmu. Di papan absen ada kartu baru, tintanya masih basah.\nNomor ${NO}. Namamu.`]], () => {
    say(tag + kembali + 'Kuncinya pasti di dalam. Kartu Ayah juga. Ada lima orang yang belum absen pulang.', 5.5);
    after(6, () => say(`${tb('KeyJ')} untuk daftar tugas dan denah. ${tb('KeyC')} untuk jongkok, ${tb('KeyF')} untuk senter.`, 6));
    after(16, () => pa(prevQuit && prevQuit.room ? `Nomor ${NO.split('').join(' ')} kembali ke pos` : `Nomor ${NO.split('').join(' ')} terlambat`));
  });
};
/* keluar ke menu tidak menghapus pengejaran, dan menyimpan catatan pos terakhir */
H.quit = () => {
  const m = G && G.m;
  if (!G || !m || G.dead || G.end || mode === 'menu') return;
  store.set('lastQuit', { room: room() || 'Ruang loker', shift: SHIFT(), hid: !!G.hid, time: Math.floor(G.time || 0), t: Date.now() });
  const s = store.get('save', null);
  if (!s) return;
  s.mj = { x: m.x, z: m.z, men: m.men, aktif: ['kejar', 'buka', 'selidik', 'sisir'].includes(m.st), ing: m.ing };
  store.set('save', s);
};
addEventListener('pagehide', () => { if (mode === 'play' || mode === 'pause') H.quit(); });
function lanjutKejar(j) { const m = G.m; if (Geo.free(j.x, j.z) && dist(j.x, j.z, P.x, P.z) > 9) { m.x = j.x; m.z = j.z; } m.men = Math.min(.8, j.men || 0); if (j.ing) m.ing = j.ing; if (j.aktif) { m.wait = 6; m.lx = P.x; m.lz = P.z; m.plan = [{ x: -1.5, z: 11.4 }, { x: 2, z: 7.4 }]; m.st = 'sisir'; } }
let mileT = 0;
function milestone(sub, title, dur = 3.4) {
  const el = $('#mile'); if (!el) return;
  el.querySelector('small').textContent = sub;
  el.querySelector('b').textContent = title;
  el.classList.add('on');
  mileT = dur;
}
function clearMile() { mileT = 0; const el = $('#mile'); if (el) el.classList.remove('on'); }
function reset() {
  if (G.m) Mandor.hentiHum(G.m); Sutradara.reset(); clearMile();
  const mw = $('#mWarn'); if (mw) mw.className = '';
  Object.assign(P, { x: -4.6, z: 10.4, yaw: Math.PI * .5, pitch: 0, sp: 0, bob: 0, step: 0, st: 1, v: 0, cr: 0, y: 1.62 }); Mandor.reset();
  const mp = G.mSpawn !== undefined ? Mandor.AWAL[G.mSpawn % Mandor.AWAL.length] : undefined;
  Object.assign(G, { m: Mandor.fresh(mp), hid: null, hk: 0, cro: false, sen: false, tahan: false, nap: 1, sesak: 0, bocor: 0, terang: 0, hangat: {}, mill: 0, mt: 0, jet: [], spr: World.SEMPROT.map(() => 0), dead: null, end: null, hold: 0, ek: false, tear: 0, near: 0, hb: 0, lem: null, buka: 0, retak: 0, panas: 0, serah: null, scT: R(24, 34), besiT: R(14, 24), uapT: R(9, 17), fl: 1, flT: 3, bol: [], dol: null, dolT: R(30, 50), hidT: 0, roda: 0, keras: 0, cek: {}, t0: now, ganti: null, kap: 1, gatal: 0, btT: 0, wr: 0, redup: {}, vz: 0, vmSen: 0, vmClick: 0, vmThrow: 0, obDone: G.obDone || { sen: false, cro: false, hid: false, lem: false } });
  for (const d of W.doors) { d.open = false; d.sw = 0; if (d.gerbang) d.lock = true; } nyala(); Geo.regrid(); suasana(1); Snd.setRoom('pabrik', .75); $('#tt').style.transform = 'translateY(-105%)'; $('#uap').style.opacity = 0; hudS = ''; mk = null; obText = ''; resetFeel();
}
function nyala() { W.lamps.forEach(l => l.on = l.dar || G.listrik); for (const r of W.rooms) panggang(r); }
function panggang(r) { E.bake([r.m], W.lamps, Geo.wallBlocked); r.m.base.set(r.m.lamp); r.lit = false; }
const SHIFT = () => !G.listrik ? 1 : G.katup.length < 3 ? 2 : 3;
function suasana(t) { amb.drone.set(.2, t); amb.wind.set(.1, t); amb.hum.set(G.listrik ? .3 : 0, t); amb.crickets.set(.05, t); amb.hiss.set(G.katup.length * .25, t); amb.fear.set(0, .4); amb.breath.set(0, .2); }
function goal() { if (!G.listrik) return G.sek.length < 3 ? `Cari sekring untuk panel listrik (${G.sek.length} dari 3).` : 'Pasang ketiga sekring di ruang listrik.'; if (G.katup.length < 3) return `Buka tiga katup uap: ketel, rumah tetes, gudang gula (${G.katup.length} dari 3).`; if (!G.kunci) return G.giling ? 'Kunci gerbang keluar di meja umpan gilingan. Ambil saat rol berhenti.' : 'Kunci gerbang tersangkut di rol. Jalankan gilingan dengan tuasnya.'; return G.gembok ? `Buka gerbang di halaman lori (gembok ${G.gembok} dari 3 terbuka).` : 'Buka gerbang di halaman lori, lalu lari.'; }

/* ---------- bunyi yang dibuat pemain ---------- */
function bising(x, z, r, k) { G.keras = Math.max(G.keras, clamp(r / 12, 0, 1)); Mandor.dengar(x, z, r, k); }
function lempar() { if (G.hid || G.baut < 1 || G.lem && G.lem.t > 0) { if (G.baut < 1 && !G.hid) say(G.mut && G.mut.tanpaBaut ? 'Tantangan aktif: tanpa baut pengalih.' : 'Tidak ada baut.', 1.6); return; } G.baut--; G.vmThrow = 1; vmPhys.kickL.v += 16; Kendali.rumble(.18, .12, 45); if (G.obDone) G.obDone.lem = true; let d = .4; while (d < 8.5) { const p = ahead(d + .25); if (Geo.blocked(P.x, P.z, p[0], p[1], 1.2) || !Geo.inRoom(p[0], p[1])) break; d += .25; } const p = ahead(d); G.lem = { x: P.x, z: P.z, tx: p[0], tz: p[1], t: .25 + d * .07 }; Snd.noise({ f: 500, f2: 1100, d: .18, g: .16 }); }
function pintu(d, on, by) { d.open = on; const s = src(d.x, d.z, { ref: by ? 2.4 : 1.6 }, 3); if (by || !pulang('k1')) Snd.fx.creak(s); Snd.noise({ f: 200, d: .22, g: by ? 1 : .6, t: on ? .1 : .35, to: s }); if (!by || dist(d.x, d.z, P.x, P.z) < 8.5) { addShock(by ? .26 : .16, -.007, .008); Kendali.rumble(by ? .25 : .18, by ? .46 : .32, by ? 95 : 70); } if (by && dist(d.x, d.z, P.x, P.z) < 15) cue('pintu dibuka', d.x, d.z); if (!by) bising(P.x, P.z, (on ? 5 : 4) * (pulang('k1') ? .4 : 1), 'pintu'); }

/* ---------- sembunyi ---------- */
function masuk(h) { G.hid = h; G.hidT = 0; G.gatal = 0; G.btT = 0; G.hk = 0; G.hx = P.x; G.hz = P.z; G.sen = false; G.hy = P.y; if (G.obDone) G.obDone.hid = true; Kendali.rumble(.16, .24, 55); Snd.setRoom('loker'); Snd.noise({ f: 700, d: .25, g: .3 }); if (h.ty === 'loker') Snd.fx.creak(src(h.x, h.z, { ref: .9 })); bising(h.ex, h.ez, 2.6, 'masuk'); Mandor.masuk(G.m, h); if (did('sembunyi')) say(`Tahan ${tb('Space')} untuk menahan napas saat ia dekat. ${tb('KeyE')} untuk keluar.`, 5); }
function keluar() { const h = G.hid; if (G.hk < .6) return; G.hid = null; P.x = h.ex; P.z = h.ez; P.yaw = h.yaw; P.pitch = 0; G.hangat[h.id] = now; Snd.noise({ f: 700, d: .2, g: .3 }); const m = G.m, batas = G.dif === 0 ? 1.45 : 1.18; if (m.st === 'buka' && m.h === h && m.t < batas) { Snd.fx.knock(null, 1); G.tear = opt.soft ? .2 : .6; addShock(.78, -.026, .022); Kendali.rumble(.65, .82, 160); Mandor.dobrak(m, h); say('Kamu mendobrak keluar. Lari!', 2.4); bising(P.x, P.z, 9, 'dobrak'); return; } bising(P.x, P.z, 2.6, 'keluar'); if (G.hidT > 9 && m.dist > 13 && !G.dol && did('boneka')) { const p = ahead(1.7); if (Geo.free(p[0], p[1])) { G.dol = { x: p[0], z: p[1], t: 0, k: 1 }; Snd.duck(3); Snd.fx.drop(); } else G.did.pop(); } }

/* ---------- interaksi ---------- */
const SX = {}; for (const a of World.SEK) for (const s of a) SX[s[0]] = s;
function targets() {
  if (G.hid) return []; const L = [], m = G.m; if (G.serah) { if (m.st === 'serah' && m.dist < 1.75) L.push({ x: m.x, y: 1.5, z: m.z, r: 2.4, c: .3, hold: 2.4, t: 'Ulurkan kartu', f: () => ending('ayah') }); return L; }
  for (const h of W.hides) L.push({ x: h.x, y: h.ty === 'loker' ? 1.2 : .8, z: h.z, r: h.ty === 'lori' ? 2.1 : 1.75, c: .72, t: Mandor.bobot(h) >= 1 && G.vari !== '1' ? 'Sembunyi · Kapur' : 'Sembunyi', f: () => masuk(h) });
  for (const d of W.doors) if (d.leaf && !d.gerbang) L.push({ x: d.x, y: 1.2, z: d.z, r: 1.7, c: d.open ? .9 : .8, t: d.open ? 'Tutup' : 'Buka', f: () => { if (d.open && dist(d.x, d.z, P.x, P.z) < .45) return; pintu(d, !d.open); } });
  for (const i of G.pil) if (!G.sek.includes(i)) { const s = SX[i]; L.push({ x: s[1], y: s[2] + .05, z: s[3], r: 1.8, c: .84, pri: .14, t: 'Sekring', f: () => { G.sek.push(i); Snd.fx.click(); say(G.sek.length < 3 ? `Sekring. Kurang ${3 - G.sek.length} lagi.` : 'Tiga sekring. Sekarang ke ruang listrik.', 3); saveGame(); if (G.sek.length === 1) after(5, () => { pa('Satu dua tiga. Kurang satu', 4); }); } }); }
  if (!(G.mut && G.mut.tanpaBaut)) for (const b of World.BAUT) if (!G.took.includes(b[0])) L.push({ x: b[1], y: b[2] + .05, z: b[3], r: 1.7, c: .86, pri: .1, t: `Baut +${b[4]}`, f: () => { G.took.push(b[0]); G.baut = Math.min(8, G.baut + b[4]); Snd.fx.click(); if (did('baut')) say(`Baut. Lempar dengan ${alat === 'kb' ? 'Q / G' : tb('KeyG')} untuk memancing telinganya.`, 4); saveGame(); } });
  for (const k of World.KARTU) if (!G.kartu.includes(k[0])) L.push({ x: k[1], y: k[2] + .12, z: k[3], r: 1.8, c: .84, pri: .14, t: 'Kartu absen', f: () => { G.kartu.push(k[0]); saveGame(); const c = KART[k[0]]; cerita.push([c[0], c[1]]); read(`<h3>${c[0]}</h3><p>${c[1].replace(/\n/g, '<br><br>')}</p><small>Kartu absen ${G.kartu.length} dari 5. Absenkan ia pulang di mesin ruang loker. ${tutup()}</small>`); } });
  if (!G.listrik) L.push({ x: -5, y: 1.3, z: -15.3, r: 2, c: .8, hold: G.sek.length > 2 ? 3 : 0, t: G.sek.length > 2 ? 'Pasang sekring' : `Panel ${G.sek.length}/3`, tk: 6, f: () => { if (G.sek.length < 3) return say('Tiga rumah sekring, kosong semua.', 2.5); listrik(); } });
  World.KATUP.forEach((k, i) => { if (!G.katup.includes(i)) L.push({ x: k.x, y: k.y, z: k.z, r: 1.9, c: .8, hold: G.listrik ? 4 : 0, tk: 9, kt: 1, t: G.listrik ? 'Putar katup' : 'Katup uap', f: () => { if (!G.listrik) return say('Pompa belum hidup. Listrik dulu.', 2.5); katup(i); } }); });
  if (G.katup.length > 2) World.SEMPROT.forEach((s, i) => L.push({ x: s.x, y: 1.3, z: s.z, r: 1.7, c: .8, t: G.spr[i] > 0 ? 'Tunggu uap' : 'Sembur uap', f: () => { if (G.spr[i] > 0) return Snd.fx.click(); semprot(i); } }));
  for (const b of World.BACA) L.push({ x: b[1], y: b[2] + .1, z: b[3], r: 1.8, c: .88, t: 'Baca', f: () => { const isi = teksBaca(b); if (!cerita.some(q => q[0] === b[5])) cerita.push([b[5], isi]); read(`<h3>${b[5]}</h3><p>${isi.replace(/\n/g, '<br><br>')}</p><small>${tutup()}</small>`); } });
  if (G.katup.length > 2 && !G.kunci) { L.push({ x: 5.3, y: 1.2, z: 2.4, r: 1.8, c: .78, t: G.mill > 0 ? 'Hentikan' : 'Jalankan', f: () => { if (G.mill > 0) { G.mill = 0; say('Rol berhenti.', 2); Snd.fx.click(); Kendali.rumble(.18, .12, 45); } else giling(); } }); if (G.giling) L.push({ x: -5.5, y: .95, z: -.4, r: 1.9, c: .78, pri: .1, hold: 1.4, t: G.mill > 0 ? 'Raih · Bahaya' : 'Ambil kunci', f: () => { if (G.mill > 0) return die('giling'); G.kunci = true; vmPhys.kickL.v -= 10; Kendali.rumble(.2, .28, 65); Snd.fx.click(); saveGame(); store.set('pilih', store.get('save', null)); milestone('Kunci Gerbang', 'Menuju halaman lori untuk membuka gerbang', 3.8); say('Kunci gerbang. Halaman lori, sekarang.', 4); after(2.5, () => { pa(`Nomor ${NO.split('').join(' ')} mau ke mana`); G.m.calm = 99; }); after(7, ganti); } }); }
  const gb = W.doors.find(q => q.gerbang); if (gb && !gb.open) L.push({ x: -14, y: 1.3, z: 15.9, r: 1.9, c: .8, hold: G.kunci ? 2.1 : 0, tk: 16, t: G.kunci ? `Gembok ${Math.min(3, G.gembok + 1)}/3` : 'Gerbang', f: () => { if (!G.kunci) return say('Gemboknya sebesar kepalan. Kuncinya di dalam pabrik.', 3); if (G.gembok > 2) G.gembok = 2; G.gembok++; saveGame(); Snd.fx.click(); vmPhys.kickL.v += 11; addShock(.24, -.009, .009); Kendali.rumble(.28, .48, 95); fx.denting(src(-14, 15.9, { ref: 2 })); if (G.gembok < 3) { milestone('Gerbang Halaman Lori', `Gembok ${G.gembok} dari 3 terbuka`, 2.8); return say(['Satu. Dua lagi.', 'Satu lagi.'][G.gembok - 1], 2); } const d = W.doors.find(q => q.gerbang); d.lock = false; d.open = true; Geo.regrid(); Snd.fx.door(src(-14, 16, { ref: 4 })); if (G.ganti) { G.ganti = null; G.mill = 0; } Snd.duck(3.4); after(1.7, () => { Snd.fx.whistle(src(G.m.x, G.m.z, { ref: 6, send: .9 }, 5, 1.8)); cue('peluit panjang', G.m.x, G.m.z, 3, 2); }); milestone('Gerbang Terbuka', 'Jalan keluar terbuka — lari!', 3.8); say('Terbuka. Lari!', 3); bising(-14, 15, 22, 'gerbang'); } });
  L.push({ x: 4, y: .95, z: 13.2, r: 1.9, c: .86, pri: .08, t: 'Buku mandor', f: buku }); L.push({ x: -.75, y: 1.2, z: 10.9, r: 1.8, c: .8, t: 'Simpan', f: () => { saveGame(); fx.cetak(); say(G.m.st === 'kejar' ? 'Tercatat.' : 'Tersimpan. ' + goal(), 3); } });
  const an = G.kartu.find(k => k !== 'k5' && !pulang(k)); if (an) L.push({ x: -.75, y: .8, z: 10.2, r: 1.8, c: .82, pri: .06, hold: 1.5, t: 'Absenkan', f: () => absenkan(an) });
  else if (G.kartu.length > 4) { const siap = G.listrik && G.giling; L.push({ x: -.75, y: .8, z: 10.2, r: 1.8, c: .82, pri: .06, hold: siap ? 2 : 0, t: siap ? 'Absen Ayah' : 'Kartu Ayah', f: () => { if (!siap) return say('Mesin menolak. Mandor tidak pulang sebelum giling selesai. Gilingannya harus jalan dulu.', 5); panggil(); } }); }
  if (G.kunci) L.push({ x: -.75, y: 1.55, z: 10.3, r: 1.8, c: .85, pri: .04, hold: 2.6, t: 'Absen masuk', f: tawar });
  return L;
}
function absenkan(k) { G.absen.push(k); const tanpaBaut = !!(G.mut && G.mut.tanpaBaut); if (k === 'k3' && !tanpaBaut) G.baut = Math.min(9, G.baut + 3); if (k === 'k4') G.jet = G.jet.filter(j => j.man); saveGame(); fx.cetak(src(-.5, 10.6, { ref: 2 })); bising(P.x, P.z, 5, 'absen'); const n = JASA[k][0], jasa = k === 'k3' && tanpaBaut ? 'Karung di gudang gula berhenti bergeser. Kotak bautnya kosong malam ini.' : JASA[k][1]; milestone(`Kartu Absen ${G.absen.length} / 4`, `${n} absen pulang`, 3.4); after(1, () => { Snd.voice(n + ' pulang', 150, src(P.x + R(-1.5, 1.5), P.z + 1.5, { ref: 1.2, send: .7 }, 5), { whisper: true, breath: 1.2, step: .2, g: .7 }); say(`${n} pulang. ${jasa}`, 6); }); after(7.5, () => say(G.absen.length < 4 ? `Kurang ${4 - G.absen.length} orang, dan Ayah.` : 'Tinggal kartu Ayah.', 3)); }
/* Karsa menawarkan jabatannya dulu; baru kartu kedua yang benar-benar diterima mesin */
function tawar() { if (!did('tawar')) return ending('pengganti'); saveGame(); fx.cetak(); const t = ['Tawaran', 'Suaranya datang dari pengeras suara, pelan, tanpa dengung.\n“Kakiku capek, Nak. Harus ada yang jalan keliling, kalau tidak mesinnya memilih sendiri. Kalau kamu yang pegang lenteranya, aku boleh duduk.”\nMesin absen memuntahkan kartumu. Masukkan sekali lagi kalau kamu mau.']; cerita.push(t); read(`<h3>${t[0]}</h3><p>${t[1].replace(/\n/g, '<br><br>')}</p><small>${tutup()}</small>`); }
/* puncak: ganti shift. Lampu padam ruang demi ruang di belakang pemain dan mesin hidup sendiri. Mandor tetap berjalan kaki seperti biasa */
function ganti() {
  if (G.ganti || G.serah || G.dead || G.end || W.doors.find(d => d.gerbang).open) return; const f = Geo.flow(null, -14, 14.5), q = r => { const l = r.doors[0], x = (r.x0 + r.x1) / 2, z = (r.z0 + r.z1) / 2; const d = Geo.far(f, x, z); return d > 900 ? Geo.far(f, l.x, l.z) : d; }; G.ganti = { t: 0, n: 5, f, antre: W.rooms.map(r => [r, q(r)]).sort((a, b) => b[1] - a[1]) };
  G.mill = 999; G.mt = 0; fx.sirene(src(0, 0, { ref: 9, send: 1 }, 8, 5)); addShock(.45, -.016, .014); Kendali.rumble(.38, .62, 130); cue('sirene ganti shift', 0, 0, 4, 2); amb.drone.set(.8, 2); amb.hum.set(.7, 2); G.tear = opt.soft ? .15 : .4; after(3.5, () => pa('Ganti shift. Yang lama jangan pulang', 5)); after(9, () => say('Gilingannya jalan sendiri. Lampunya padam di belakangku. Ke gerbang.', 5));
}
function updGanti() {
  const g = G.ganti; g.t += dt; G.mill = 999; g.n -= dt; if (g.n > 0) return; g.n = 4.6; const dp = Geo.far(g.f, P.x, P.z), sini = Geo.inRoom(P.x, P.z), i = g.antre.findIndex(a => a[1] > dp + 3 && a[0] !== sini); if (i < 0) return; const r = g.antre.splice(i, 1)[0][0], di = (x, z) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1;
  let ada = 0; for (const l of W.lamps) if (l.on && di(l.x, l.z) && l.k !== 'bulan' && l.k !== 'luar' && l.k !== 'api') { l.on = false; ada = 1; } if (!ada) { g.n = .4; return; } G.redup[r.n] = 1; panggang(r); r.doors.forEach((d, k) => { const o = d.rooms[0] === r ? d.rooms[1] : d.rooms[0]; if (o) after(.05 * (k + 1), () => panggang(o)); });
  const x = (r.x0 + r.x1) / 2, z = (r.z0 + r.z1) / 2, s = src(x, z, { ref: 5, send: .8 }, 3, 3); Snd.noise({ f: 140, q: 1, d: .3, g: 1.3, to: s }); Snd.tone({ f: 70, f2: 30, d: .8, g: .8, to: s }); cue('lampu padam: ' + r.n.toLowerCase(), x, z, 2.4, 1);
}
function buku() { const l = G.log.map(k => { const [a, b] = k.split(':'); return CATAT[a] ? CATAT[a](TY[b] || '') : ''; }).filter(Boolean), t = Object.keys(TY).sort((a, b) => (G.mem[b] || 0) - (G.mem[a] || 0)), f = G.mem[t[0]] > .8 ? `Paling sering: ${TY[t[0]]}. Periksa itu dulu.` : 'Belum tahu ia suka sembunyi di mana.', cb = catatanBalik(); read(`<h3>Buku mandor, halaman terakhir</h3><p>Pekerja nomor ${NO}.</p><ul>${l.length ? l.map(q => `<li>${q}</li>`).join('') : '<li>Baru masuk. Belum ada catatan.</li>'}</ul><p><b>${f}</b></p>${cb.length ? `<p>${cb.map(q => `<i>${q}</i>`).join('<br>')}</p>` : ''}<small>Tintanya masih basah. ${tutup()}</small>`); did('buku'); }
function listrik() { G.listrik = true; saveGame(); nyala(); suasana(2); G.tear = opt.soft ? .15 : .4; Snd.fx.click(); addShock(.48, -.018, .015); Kendali.rumble(.42, .65, 130); milestone('Shift 2 Aktif', 'Listrik pabrik menyala', 3.8); after(.5, () => { fx.sirene(src(0, 0, { ref: 9, send: 1 }, 8, 5)); cue('sirene pabrik', 0, 0, 4, 2); }); say('Lampu menyala. Semua orang juga bisa melihatku sekarang.', 4.5); after(18, () => pa('Shift dua. Naikkan uap', 4)); bising(P.x, P.z, 26, 'sirene'); after(9, () => pa('Selamat bekerja', 4)); after(14, () => say(goal(), 5)); }
function katup(i) { G.katup.push(i); saveGame(); fx.uap(src(P.x, P.z, { ref: 2 }, 5)); addShock(.34, -.012, .01); Kendali.rumble(.32, .56, 115); amb.hiss.set(G.katup.length * .25, 1); if (G.katup.length < 3) { milestone('Ketel Uap', `Katup uap ${G.katup.length} dari 3 terbuka`, 3.2); say(`Uap mengalir. Kurang ${3 - G.katup.length} katup.`, 3); } else { milestone('Shift 3 · Tekanan Penuh', 'Semua katup uap terbuka — siapkan gilingan', 3.8); say('Tekanan penuh. Pipa tua mulai bocor, dan semburannya bisa kupakai.', 5); after(6, () => { pa('Shift tiga. Siapkan giling', 4); }); after(11, () => say(goal(), 5)); } }
function semprot(i) { const s = World.SEMPROT[i]; G.spr[i] = 38; G.jet.push({ x0: s.cx - s.r, x1: s.cx + s.r, z0: s.cz - 2, z1: s.cz + 2, t: 2.4, on: true, man: true, d: 0 }); fx.uap(src(s.cx, s.cz, { ref: 3 }, 4), 2.5); addShock(.32, -.012, .01); Kendali.rumble(.35, .52, 110); cue('semburan uap', s.cx, s.cz, 2.2, 1); bising(s.cx, s.cz, 9, 'uap'); const m = G.m; if (Math.abs(m.x - s.cx) < s.r + .4 && Math.abs(m.z - s.cz) < 2.3) Mandor.stun(m, 6.5); }
function giling() { G.mill = 95; G.mt = 0; Snd.fx.click(); addShock(.44, -.015, .014); Kendali.rumble(.4, .65, 130); after(.6, () => { fx.giling(src(-.5, -.4, { ref: 6 }, 5)); cue('gilingan berderu keras', -.5, -.4, 2.6, 1); }); bising(5, 2, 40, 'giling'); say('Bisingnya menutupi langkahku. Langkahnya juga.', 4); amb.drone.set(.9, 1.5); amb.hum.set(.8, 1.5); }
function panggil() { G.serah = { x: P.x, z: P.z, t: 0, w: 0 }; G.sen = false; saveGame(); if (G.ganti) { G.ganti = null; } G.mill = 0; fx.cetak(); fx.bel(src(-.5, 10.6, { ref: 3 })); G.jet = []; const m = G.m; m.st = 'serah'; m.sus = 0; m.men = 0; m.h = null; Mandor.reset(); Snd.duck(4); say('Belnya berbunyi. Itu langkah Ayah.', 3.5); after(4, () => say('Diam di tempat. Jangan nyalakan senter. Jangan lari.', 6)); after(9, () => Mandor.bicara(m, 'Siapa yang absen pulang', 74, true)); }

/* ---------- penampakan saat ia jauh; bunyi langkah palsu tidak pernah dipakai ---------- */
const SC = {
  lori() { const p = [-14, 2]; if (dist(p[0], p[1], P.x, P.z) > 16) return; const s = src(p[0], p[1], { ref: 2.6 }, 6, .2); for (let i = 0; i < 9; i++) Snd.noise({ f: 480, q: 2, d: .1, g: .8 * (1 - i / 10), t: i * .24, to: s }); Snd.fx.creak(s); cue('lori bergeser sendiri', p[0], p[1]); return 1; },
  lampu() { if (!G.listrik) return; G.gl = 2.6; Snd.noise({ f: 100, q: 4, d: .5, g: .5 }); after(3, () => say('Tadi, waktu gelap, bayangannya ada dua.', 3.5)); return 1; },
  telepon() { if (dist(4, 13, P.x, P.z) < 5) return; const s = src(4, 13, { ref: 3.2 }, 9); for (let k = 0; k < 3; k++) for (let i = 0; i < 12; i++) Snd.tone({ f: i % 2 ? 1180 : 1420, d: .07, g: .35, t: k * 2 + i * .07, to: s }); cue('telepon di kantor', 4, 13, 4); after(5.6, () => { cue('telepon diangkat', 4, 13); }); bising(4, 12, 22, 'telepon'); return 1; },
  tangan() { const s = Math.random() < .5 ? 1 : -1, p = ahead(-.3, s * .5); Snd.duck(5); after(1.8, () => { const st = src(p[0], p[1], { ref: .6, send: .1 }, 5, 1.6); if (!Snd.rekam('bisik_pulang', st, .95)) Snd.voice('pulang nak', 120, st, { whisper: true, breath: 1.3, step: .18, g: .8 }); cue('bisikan: “pulang, Nak”'); }); return 1; },
  loker() { const h = W.hides.find(h => h.ty === 'loker' && dist(h.x, h.z, P.x, P.z) < 6 && dist(h.x, h.z, P.x, P.z) > 1.5); if (!h) return; const s = src(h.x, h.z, { ref: 1.6 }, 5); Snd.fx.knock(s, 3, .5); addShock(.24, -.009, .009); Kendali.rumble(.25, .55, 110); cue('ketukan dari dalam loker', h.x, h.z, 3, 1); after(3.4, () => { if (!G || G.dead) return; Snd.fx.scream && Snd.noise({ f: 300, d: .3, g: opt.soft ? .65 : 1.2, to: s }); G.tear = opt.soft ? .1 : .3; addShock(.42, -.016, .014); Kendali.rumble(.5, .68, 130); }); return 1; },
  absen() { pa('Warsini. Pardi. Yanto. Sutris. Mangkir'); return 1; }, tetesan() { const p = ahead(.6); const s = src(p[0], p[1], { ref: .8 }, 6, 2.4); for (let i = 0; i < 5; i++) Snd.tone({ f: 900 - i * 60, f2: 300, d: .08, g: .5, t: i * .9, to: s }); cue('tetesan kental dari langit-langit'); after(5, () => { if (G.m.dist > 12) say('Manis. Seperti gula yang gosong.', 3); }); return 1; }
};
const DOL = [[-6.6, 9.9], [6.6, 9.8], [18.8, 7], [-7.2, -7.2], [7.2, -6.7], [9, 5.2], [-9.2, 5.2], [-19, -6.6], [18.9, -10], [0, -10.6], [-1.6, 6.6], [-9.2, 6.8], [12.9, -5.2]];
function tenang() {
  const m = G.m, bisa = () => m.dist > 11 && (m.st === 'patroli' || m.st === 'mundur') && !G.hid && !G.serah && !G.ganti; G.scT -= dt; if (G.scT < 0 && bisa() && Sutradara.boleh()) { G.scT = R(32, 62); Sutradara.kejut(() => { if (!bisa()) return; let l = Object.keys(SC).filter(k => !G.did.includes(k)); if (!l.length || Math.random() < .3) l = ['lori', 'lampu', 'loker', 'tetesan'].filter(k => G.did.includes(k)).concat(l); l.sort(() => Math.random() - .5); for (const k of l) if (SC[k]()) { did(k); break; } }); }
  // sepasang boneka pengantin tebu: berpindah hanya saat tidak dilihat
  if (G.dol) { const d = G.dol, q = dist(d.x, d.z, P.x, P.z), tampak = q < 14 && Math.abs(wrap(Math.atan2(d.x - P.x, -(d.z - P.z)) - P.yaw)) < 1 && !Geo.wallBlocked(P.x, P.z, d.x, d.z); d.t += dt; if (tampak) d.lihat = 1; if (!tampak && d.lihat && d.t > 6) { G.dol = null; G.dolT = R(18, 40); if (q < 4) { Snd.noise({ f: 2400, d: .3, g: .12 }); cue('daun tebu bergesek', d.x, d.z); } } }
  else { G.dolT -= dt; if (G.dolT < 0) { G.dolT = 3; const l = DOL.filter(p => { const q = dist(p[0], p[1], P.x, P.z); return q > 5 && q < 13 && Geo.wallBlocked(P.x, P.z, p[0], p[1]); }); if (l.length) { const p = pick(l); G.dol = { x: p[0], z: p[1], t: 0 }; } } }
}

/* ---------- uap bocor ---------- */
function uap() {
  for (const j of G.jet) if (j.man) j.t -= dt; G.jet = G.jet.filter(j => j.man ? j.t > 0 : true); if (G.katup.length > 2 && !G.serah && !pulang('k4')) { if (!G.jet.some(j => !j.man)) World.BOCOR.forEach((b, i) => G.jet.push({ ...b, i, on: false, w: b.o })); }
  for (const j of G.jet) if (!j.man) { j.w += dt; const c = j.w % 7.4, on = c > 5, aba = c > 4; if (aba && !j.aba) { const s = src((j.x0 + j.x1) / 2, (j.z0 + j.z1) / 2, { ref: 1.8 }, 2); fx.desis(s); if (dist((j.x0 + j.x1) / 2, (j.z0 + j.z1) / 2, P.x, P.z) < 5) cue('desis meninggi, menjauh', (j.x0 + j.x1) / 2, (j.z0 + j.z1) / 2, 1.3); } if (on && !j.on) fx.uap(src((j.x0 + j.x1) / 2, (j.z0 + j.z1) / 2, { ref: 2 }, 3.5), 2.3); j.on = on; j.aba = aba; }
  const kena = !G.hid && G.jet.some(j => j.on && P.x > j.x0 && P.x < j.x1 && P.z > j.z0 && P.z < j.z1); G.panas = clamp(G.panas + (kena ? dt / .8 : -dt / 2), 0, 1); $('#uap').style.opacity = (G.panas * (opt.soft ? .6 : .85)).toFixed(2); if (kena && !G.pk) { G.pk = 1; say('Panas!', 1.2); } if (!kena) G.pk = 0; if (G.panas >= 1) die('uap');
}
/* kisi lapuk di atas kolam tetes: jongkok aman, berjalan tegak membuatnya patah */
function kisi() { const di = P.x > 13.3 && P.x < 14.7 && P.z > -12.9 && P.z < -9.1; if (di && !G.di && P.cr < .5) if (!pulang('k2')) cue(`kisi melengkung. JONGKOK (${tb('KeyC')})`, null, null, 1.6); G.di = di; if (!di) { G.retak = Math.max(0, G.retak - dt * .3); return; } if (P.cr < .6 && !pulang('k2')) { const a = G.retak; G.retak += dt * (P.v > 3 ? 1.5 : P.v > .5 ? .62 : .3); if ((a * 5 | 0) !== (G.retak * 5 | 0)) { Snd.fx.creak(src(P.x, P.z, { ref: 1 }, 2, .1)); bising(P.x, P.z, 6, 'kisi'); } } if (G.retak >= 1) die('tetes'); }

/* ---------- mati, bangun, tamat ---------- */
const WAKE = { ketahuan: 'Ada bekas tangan lengket di kerahmu.', sembunyi: 'Pintu loker di seberangmu diberi tanda silang kapur.', giling: 'Lengan bajumu koyak sampai siku. Tanganmu masih ada. Kamu menghitung jarinya dua kali.', tetes: 'Kamu batuk. Yang keluar hitam dan manis.', uap: 'Kulitmu melepuh, dan tidak ada yang bertanya kenapa.' };
function die(k) {
  if (G.dead || G.end) return; clearMile(); const mw = $('#mWarn'); if (mw) mw.className = '';
  const h = G.hid, m = G.m; G.dead = { k, t: 0, h, mx: m.x, mz: m.z }; G.deaths++; if (!G.how.includes(k)) G.how.push(k); G.mill = k === 'giling' ? G.mill : 0; saveGame(); jobs = []; prompt(''); G.serah = null; Mandor.hentiHum(m); $('#cap').style.opacity = $('#snd').style.opacity = 0; $('#celah').className = ''; amb.breath.set(0, .1); amb.fear.set(1, .03); addShock(1, -.04, .028); Kendali.rumble(.7, .9, 180); const s = opt.soft ? .3 : 1;
  if (k === 'ketahuan' || k === 'sembunyi') { P.yaw = h ? h.yaw : Math.atan2(m.x - P.x, -(m.z - P.z)); P.pitch = 0; if (k === 'sembunyi') Snd.fx.knock(null, 1); after(k === 'sembunyi' ? .55 : .25, () => { Snd.fx.scream(s); if (!Snd.rekam('m_kerja', null, 1)) Snd.voice('kerja', 70, null, { step: .5, g: 1, breath: 1, size: .8 }); }); } else if (k === 'giling') { fx.giling(null); after(.5, () => Snd.fx.scream(s)); } else if (k === 'tetes') { fx.pecah(null); after(.35, () => { Snd.noise({ type: 'lowpass', f: 500, d: 1, g: 1 }); }); after(1.2, () => Snd.voice('uuu', 90, null, { step: .5, g: .6, breath: .6 })); } else { fx.uap(null, 2.4); after(.3, () => Snd.fx.scream(s * .8)); }
}
function bangun() {
  const k = G.dead.k, mx = maxNyawa(); if (G.deaths >= mx) return ending('malam'); const n = mx - G.deaths; if (!(G.mut && G.mut.tanpaBaut)) G.baut = Math.max(G.baut, 1); saveGame();
  cards([['Shift diulang', `Kamu terbangun di bangku ruang loker. ${WAKE[k]}\nDi kartu absenmu bertambah satu lubang: ${'● '.repeat(G.deaths)}${'○ '.repeat(n)}${n === 1 ? '\n\nTinggal satu kolom kosong.' : ''}\n\nIa ingat di mana ia menemukanmu.`, 6.5, () => fx.cetak(), 1]], () => { reset(); say(goal(), 5); if (G.kunci) after(8, ganti); });
}
const ENDS = {
  keluar: () => [['', 'Kamu lari di antara batang tebu sampai paru-parumu terbakar.\nDi belakang, sirene pabrik berbunyi: tanda ganti shift.'], ['', 'Pagi harinya pabrik itu kembali jadi bangunan kosong. Kunci gerbangnya masih di sakumu.'], ['', 'Setiap malam pukul sepuluh, ada yang berdiri di ujung gang.\nTopinya putih. Ia melihat jam tangannya.'], ['Mangkir', 'Akhir 1 dari 4']],
  ayah: () => [['', 'Tangannya lengket dan gemetar. Ia membaca kartu itu lama sekali.\nMandor Karsa. Masuk pukul enam. Pulang: kosong.'], ['', '“Sudah semua?” tanyanya.\nKamu memasukkan lima kartu, satu per satu. Lima denting.\n“Sudah semua, Yah.”'], ['', 'Ia melepas topinya. Di bawah tetes yang mengering, matanya mata Ayah.\nIa bersenandung lagu giling itu, kali ini sampai nada terakhir.\nPeluitnya berbunyi panjang, lalu semua mesin di pabrik itu berhenti.'], ['', 'Kamu keluar lewat gerbang yang terbuka. Di kartumu, kolom pulang sudah terisi, dengan tulisan tangannya.'], ['Jam pulang', 'Akhir 2 dari 4']],
  malam: () => [['', 'Tidak ada lagi kolom kosong di kartumu.'], ['', 'Tanganmu tahu sendiri cara mengumpankan tebu. Kakimu tahu kapan harus berdiri.\nDi sebelahmu, orang-orang lain bekerja tanpa menoleh.'], ['', 'Di pengeras suara, Mandor membaca nama yang tidak pulang malam ini.\nNamamu yang terakhir.'], ['Shift malam', 'Akhir 3 dari 4']],
  pengganti: () => [['', `Mesin itu menggigit kartumu. Nomor ${NO}. Masuk.`], ['', 'Langkah berat di lorong berhenti. Terdengar sesuatu yang besar duduk, lalu mengembuskan napas untuk pertama kalinya sejak 1997.\nIa sudah punya pengganti.'], ['', 'Jas putihnya pas di badanmu. Lenteranya masih menyala.\nMalam ini, di luar gerbang, ada anak muda yang melihat asap dari cerobong.'], ['Mandor baru', 'Akhir 4 dari 4']]
};
function ending(k) {
  if (G.end) return; G.end = k; jobs = []; prompt(''); clearMile(); const mw = $('#mWarn'); if (mw) mw.className = ''; $('#celah').className = ''; $('#uap').style.opacity = 0; clearVM(); setOb(''); for (const a in amb) amb[a].set(0, .8); const e = store.get('ends', []); if (!e.includes(k)) { e.push(k); store.set('ends', e); } if (G.daily && k !== 'malam') { const hd = store.get('hariDone', []); if (!hd.includes(G.daily)) { hd.push(G.daily); store.set('hariDone', hd); } } if (k === 'malam') { const s = store.get('save', null); if (s) { s.deaths = Math.max(0, maxNyawa() - (G.mut && G.mut.satu ? 1 : 2)); store.set('save', s); } } else store.del('save');
  const l = ENDS[k](), z = l[l.length - 1]; l[0][3] = () => k === 'keluar' ? fx.sirene(src(P.x, P.z - 14, { ref: 5, send: 1 }, 7)) : k === 'ayah' ? Snd.gong(131, .2) : k === 'malam' ? fx.cetak() : fx.cetak(); l[l.length - 2][3] = () => k === 'ayah' ? (Snd.gong(196, .2), Snd.fx.hum(null, 131, .54)) : Snd.fx.drop(); if (k === 'ayah') l[1][3] = () => { for (let i = 0; i < 5; i++) Snd.tone({ f: 1560, d: .5, g: .25, t: i * .5 }); };
  const ml = labelMut(G.mut), ex = (G.daily ? `\nTantangan Harian ${fmtHari(G.daily)}.` : '') + (ml.length ? `\nMode Tantangan: ${ml.join(', ')}.` : '');
  z[1] += `\n\nKartu absen ${G.kartu.length} dari 5. Dikejar ${G.kejar} kali, mati ${G.deaths} kali. ${Math.floor(G.time / 60)} menit.${ex}${k === 'malam' ? '\nPilih Lanjutkan untuk mencoba lagi dengan semua tugas yang sudah selesai.' : k !== 'ayah' && G.kartu.length < 5 ? '\nMasih ada kartu orang yang belum absen pulang.' : ''}`; z[2] = 12; z[4] = 1; cards(l, toMenu);
}

/* ---------- catatan ---------- */
function notes() {
  const c = (on, t) => `<li class="${on ? 'done' : ''}"><span class="cb">${on ? '✓' : '○'}</span><span>${t}</span></li>`;
  const ml = labelMut(G.mut), cb = catatanBalik();
  const hdr = (G.daily ? `<p><b>Tantangan Harian ${fmtHari(G.daily)}</b></p>` : '') + (ml.length ? `<p><i>Tantangan aktif: ${ml.join(', ')}.</i></p>` : '');
  const gbOpen = !!(W.doors.find(q => q.gerbang) && W.doors.find(q => q.gerbang).open);
  read(`<div class="sc-head"><span>PG Merta Legi — Kartu Shift Malam</span><span class="sc-stamp">No. ${NO} · Shift ${SHIFT()}/3</span></div><div id="two"><div><h3>${goal()}</h3>${hdr}<ul class="chk">${c(G.sek.length > 2, `Sekring listrik: ${G.sek.length} / 3`)}${c(G.listrik, 'Pasang sekring di ruang listrik')}${c(G.katup.length > 2, `Katup uap ketel: ${G.katup.length} / 3`)}${c(G.kunci, 'Jalankan gilingan, ambil kunci gerbang')}${c(gbOpen, `Buka gerbang halaman lori (${G.gembok}/3 gembok)`)}</ul><p><b>Lima pekerja belum absen pulang.</b> Kartu: <b>${G.kartu.length}/5</b> · Diabsenkan: <b>${G.absen.length}/5</b> · Baut: <b>${G.baut}</b></p><ul><li>Ia mendengar langkah lari dari jauh. Jongkok hampir tidak terdengar.</li><li>Ia mengingat jenis tempat sembunyi. Ganti-ganti, dan hindari yang bertanda kapur.</li><li>Kalau gagang pintu bergerak, dobrak keluar.</li>${G.katup.length > 2 ? '<li>Roda merah kecil menyemburkan uap. Pancing ia masuk ke jalurnya.</li>' : ''}<li>Ia ingat pintu mana yang tadi tertutup. Tutup lagi di belakangmu.</li><li>Bila kamu sering melempar baut atau mengulang loker, ia bisa mematikan lentera dan berbalik diam-diam. Dengarkan klik penutupnya.</li><li>Terlalu lama di satu tempat membuatmu batuk.</li><li>Bukunya ada di kantor. Isinya tentang kamu.</li></ul>${cb.length ? `<p><i>${cb.join('<br>')}</i></p>` : ''}</div><canvas id="map" width="430" height="350"></canvas></div><small>${tutup()}</small>`, arsip());
  const g = $('#map').getContext('2d'), q = v => 215 + v * 10.4, y = v => 175 + v * 10.4; g.strokeStyle = g.fillStyle = '#23201a'; g.lineWidth = 2; g.font = '11px "Arial Narrow",Arial,sans-serif'; g.textAlign = 'center'; for (const r of W.rooms) { g.strokeRect(q(r.x0), y(r.z0), (r.x1 - r.x0) * 10.4, (r.z1 - r.z0) * 10.4); g.fillText(r.n, q((r.x0 + r.x1) / 2), y(r.z0) + 14); } for (const d of W.doors) { g.strokeStyle = d.gerbang ? '#8e2417' : '#d5cba9'; g.lineWidth = 5; g.beginPath(); g.moveTo(q(d.seg[0]), y(d.seg[1])); g.lineTo(q(d.seg[2]), y(d.seg[3])); g.stroke(); }
  const t = (x, z, s) => { g.fillStyle = '#8e2417'; g.font = 'bold 19px Arial'; g.fillText(s, q(x), y(z) + 7); }; if (!G.listrik) { t(-5, -14.6, '!'); if (G.sek.length < 3) for (const i of G.pil) if (!G.sek.includes(i)) { const r = Geo.inRoom(SX[i][1], SX[i][3]); t((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, '?'); } } else if (G.katup.length < 3) World.KATUP.forEach((k, i) => !G.katup.includes(i) && t(k.x, k.z, '!')); else if (!G.kunci) t(-1, 0, '!'); else t(-14, 15, '!'); g.save(); g.translate(q(P.x), y(P.z)); g.rotate(P.yaw); g.beginPath(); g.moveTo(0, -8); g.lineTo(5, 6); g.lineTo(-5, 6); g.fill(); g.restore();
}
H.key = c => {
  if (G.dead) { if (G.dead.t > .8) G.dead.t = Math.max(G.dead.t, 2.86); return; } if (G.end) return; if (G.hid) { if (c === 'KeyE') keluar(); return; }
  if (c === 'KeyC') { G.cro = !G.cro; if (G.obDone) G.obDone.cro = true; Snd.noise({ f: 500, d: .1, g: .08 }); }
  else if (c === 'KeyF') { G.sen = !G.sen; G.vmClick = 1; vmPhys.kick.v += G.sen ? -13 : 10; addShock(.05, G.sen ? -.003 : .002, 0); Kendali.rumble(.15, .05, 35); if (G.obDone) G.obDone.sen = true; fx.senter(); }
  else if (c === 'KeyG' || c === 'KeyQ' || c === 'Mouse0') lempar();
  else if (c === 'KeyJ') notes();
  else if (c === 'KeyE') { const t = aim(targets()); if (t && !t.hold) t.f(); G.ek = true; }
};
H.up = c => { if (G && c === 'KeyE') G.ek = false; };

/* ---------- gambar ---------- */
function mandor(x, z, ry, o = {}) {
  const c = Math.cos(ry), s = Math.sin(ry), dir = [s, c], rim = o.rim ?? 30, pal = 6, y = o.y || 0, w = o.w || 0, amp = o.v ? (o.v > 3 ? .42 : .24) : 0, L = o.lamp ?? 26, lean = o.lean || 0, sw = Math.sin(w), up = o.arm || 0, bd = (a, b, d) => { const k = Math.max(0, b - .9); return [a + Math.sin(w * .5) * .03 * k, b - k * k * lean * .35, d + k * k * lean]; };
  E.draw(D.kaki, { x, y, z, ry, dir, rim, pal, lamp: L * .8, warp: (a, b, d) => { const p = a > 0 ? sw : -sw, q = 1 - Math.min(1, b / .95); return [a, b + Math.max(0, p) * .08 * q * (amp ? 1 : 0), d + p * amp * q]; } }); E.draw(D.jas, { x, y, z, ry, dir, rim, pal, lamp: L, warp: (a, b, d) => { if (a < -.24 && b < 1.74 && up) { const r = 1.74 - b; return bd(a * (1 - up * .3), 1.74 - r * Math.cos(up * 1.5), d + r * Math.sin(up * 1.5)); } return bd(a, b, a < -.24 ? d + sw * amp * (1.7 - b) * .8 : d); } }); E.draw(D.lenganL, { x, y, z, ry, dir, rim, pal, lamp: L * 1.3, warp: (a, b, d) => up && !o.lentera ? bd(a * (1 - up * .3), b + up * .32, d + up * .14) : bd(a, b, d) });
  const hy = 2.06 - lean * .42, hf = 1.3 * lean + .02, ti = o.tilt || 0, no = o.nod || 0; E.draw(o.buka ? D.hMandorB : D.hMandor, { x: x + s * hf, y: y + hy, z: z + c * hf, ry: ry + (o.look || 0), dir, rim, pal, lamp: L * 1.25, warp: (a, b, d) => { const cp = Math.cos(no), sp = Math.sin(no), B = b * cp - d * sp, C = b * sp + d * cp, ct = Math.cos(ti), st = Math.sin(ti); return [a * ct - B * st, a * st + B * ct, C]; } });
  if (o.lentera !== false) {
    const gelap = o.lentera === 'gelap', lx = .42, lz = .62 + lean * .1;
    E.draw(gelap ? D.lenteraGelap : D.lentera, { x: x + lx * c + lz * s, y: y + 1.16, z: z - lx * s + lz * c, ry, pal, lamp: gelap ? 14 : 90, warp: (a, b, d) => [a + Math.sin(w * .5) * .12 * b, b, d + Math.cos(w * .5) * .1 * b] });
  }
}
/* ---------- fisika pegas kamera & senter/kunci pabrik (Loop 5 & 6) ---------- */
function springStep(s, target, omega, zeta, d) {
  const step = Math.min(d, .05), sub = step > .025 ? 2 : 1, h = step / sub;
  const w2 = omega * omega, c = 2 * zeta * omega;
  for (let i = 0; i < sub; i++) {
    const a = w2 * (target - s.p) - c * s.v;
    s.v += a * h; s.p += s.v * h;
  }
  return s.p;
}
const vmPhys = {
  sx: { p: 0, v: 0 }, sy: { p: 0, v: 0 }, sr: { p: 0, v: 0 }, kick: { p: 0, v: 0 },
  lx: { p: 0, v: 0 }, ly: { p: 0, v: 0 }, kickL: { p: 0, v: 0 },
  yaw0: 0, pitch0: 0, hasPrev: false, walkBlend: 0, sprintBlend: 0, breathPh: 0,
  tintR: 185, tintG: 175, tintB: 155
};
const camFeel = {
  roll: 0, turnVel: 0, fov: 74, sentFov: 0, sentW: 0,
  dip: { p: 0, v: 0 }, shock: 0, shockP: 0, shockR: 0, shockPh: 0,
  prevMandorSt: 'patroli', prevMandorBuka: false
};
function resetFeel() {
  vmPhys.sx.p = vmPhys.sx.v = vmPhys.sy.p = vmPhys.sy.v = vmPhys.sr.p = vmPhys.sr.v = vmPhys.kick.p = vmPhys.kick.v = 0;
  vmPhys.lx.p = vmPhys.lx.v = vmPhys.ly.p = vmPhys.ly.v = vmPhys.kickL.p = vmPhys.kickL.v = 0;
  vmPhys.hasPrev = false; vmPhys.walkBlend = 0; vmPhys.sprintBlend = 0;
  camFeel.roll = camFeel.turnVel = camFeel.shock = camFeel.shockP = camFeel.shockR = 0;
  camFeel.dip.p = camFeel.dip.v = 0; camFeel.fov = 74; camFeel.sentFov = 0; camFeel.sentW = 0;
  camFeel.prevMandorSt = 'patroli'; camFeel.prevMandorBuka = false;
}
function addShock(mag, pitchKick = 0, rollKick = 0) {
  if (!opt.shake) return;
  const k = opt.soft ? .32 : 1;
  camFeel.shock = Math.min(1, camFeel.shock + mag * k);
  camFeel.shockP = clamp(camFeel.shockP + pitchKick * k, -.05, .05);
  camFeel.shockR = clamp(camFeel.shockR + rollKick * k, -.032, .032);
}
function setCamFov(tar, instant) {
  camFeel.fov = instant ? tar : camFeel.fov + (tar - camFeel.fov) * Math.min(1, dt * 7.5);
  if (instant || camFeel.sentW !== E.W || Math.abs(camFeel.fov - camFeel.sentFov) > .04) {
    camFeel.sentFov = camFeel.fov; camFeel.sentW = E.W;
    E.setFov(camFeel.fov);
  }
}
function updFeel(m, run = false) {
  const rawDYaw = vmPhys.hasPrev ? wrap(P.yaw - vmPhys.yaw0) : 0;
  const rawDPitch = vmPhys.hasPrev ? (P.pitch - vmPhys.pitch0) : 0;
  const jump = !vmPhys.hasPrev || Math.abs(rawDYaw) > 1.2 || Math.abs(rawDPitch) > 1.0;
  vmPhys.yaw0 = P.yaw; vmPhys.pitch0 = P.pitch; vmPhys.hasPrev = true;
  const dyaw = jump ? 0 : rawDYaw, dpitch = jump ? 0 : rawDPitch;
  const invDt = 1 / Math.max(.008, dt);
  const yawVel = clamp(dyaw * invDt, -6.5, 6.5), pitchVel = clamp(dpitch * invDt, -4.5, 4.5);
  const dread = clamp((G.near || 0) + (m.st === 'kejar' ? .45 : 0), 0, 1);
  const fatigue = clamp(1 - (P.st ?? 1), 0, 1);
  const str = G.hid ? 0 : (P.strafe || 0);
  vmPhys.walkBlend += (clamp((P.v || 0) / 2.1, 0, 1.45) - vmPhys.walkBlend) * Math.min(1, dt * 8.5);
  vmPhys.sprintBlend += ((run && !G.cro && P.v > 2.6 ? 1 : 0) - vmPhys.sprintBlend) * Math.min(1, dt * 7);
  vmPhys.breathPh += dt * (1.35 + dread * 1.45 + fatigue * 1.15) * (G.tahan ? .3 : 1);
  /* pegas kanan (senter besi berat) & kiri (kunci kuningan / baut lebih ringan) */
  springStep(vmPhys.sx, clamp(-yawVel * .17 - str * .28, -1.1, 1.1), 13.0, .72, dt);
  springStep(vmPhys.sy, clamp(-pitchVel * .19, -1.0, 1.0), 13.5, .75, dt);
  springStep(vmPhys.sr, clamp(-yawVel * .14 - str * .34, -1.0, 1.0), 12.0, .70, dt);
  springStep(vmPhys.kick, 0, 24.0, .56, dt);
  springStep(vmPhys.lx, clamp(-yawVel * .14 - str * .24, -1.1, 1.1), 15.5, .66, dt);
  springStep(vmPhys.ly, clamp(-pitchVel * .17, -1.0, 1.0), 16.0, .68, dt);
  springStep(vmPhys.kickL, 0, 20.0, .52, dt);
  if (opt.shake && !G.hid) {
    camFeel.turnVel += (yawVel - camFeel.turnVel) * Math.min(1, dt * 11);
    const tarRoll = clamp(-str * .0175 - clamp(camFeel.turnVel * .003, -.0085, .0085), -.0192, .0192);
    camFeel.roll += (tarRoll - camFeel.roll) * Math.min(1, dt * 9.5);
    springStep(camFeel.dip, 0, 15.0, .82, dt);
  } else {
    camFeel.turnVel = 0; camFeel.roll = 0; camFeel.dip.p = camFeel.dip.v = 0;
    if (!opt.shake) camFeel.shock = camFeel.shockP = camFeel.shockR = 0;
  }
  camFeel.shock *= Math.exp(-dt * 5.8); if (camFeel.shock < .002) camFeel.shock = 0;
  camFeel.shockP *= Math.exp(-dt * 7.5); camFeel.shockR *= Math.exp(-dt * 6.5);
  camFeel.shockPh += dt * 13.2; // 2.1 Hz (< 3 Hz)
  /* deteksi kejutan Mandor dari mandor.js (awal kejar & gagang loker dibuka) */
  if (m.st === 'kejar' && camFeel.prevMandorSt !== 'kejar') {
    addShock(.85, -.03, (Math.random() < .5 ? -1 : 1) * .022);
    Kendali.rumble(.7, .9, 180);
  }
  const bukaAku = !!(m.st === 'buka' && m.h === G.hid && m.buka);
  if (bukaAku && !camFeel.prevMandorBuka) {
    addShock(.65, -.022, .02);
    Kendali.rumble(.7, .9, 180);
  }
  camFeel.prevMandorSt = m.st; camFeel.prevMandorBuka = bukaAku;
  /* suhu warna ambient pada tangan (Ketel bara, Lab neon hijau, Halaman bulan dingin, Lentera Mandor, Senter) */
  const r0 = Geo.inRoom(P.x, P.z), luar = r0 && !r0.ceil, pal = r0 ? r0.pal || 0 : 0;
  let trR = luar ? 142 : pal === 1 ? 228 : pal === 3 ? 124 : G.listrik ? 204 : 184;
  let trG = luar ? 176 : pal === 1 ? 138 : pal === 3 ? 214 : G.listrik ? 192 : 158;
  let trB = luar ? 218 : pal === 1 ? 78 : pal === 3 ? 162 : G.listrik ? 156 : 122;
  if (!(m.gelap > 0) && m.dist < 6.5) {
    const mk2 = clamp(1 - m.dist / 6.5, 0, 1) * .72;
    trR += (248 - trR) * mk2; trG += (166 - trG) * mk2; trB += (86 - trB) * mk2;
  }
  if (G.sen) { trR += (238 - trR) * .35; trG += (224 - trG) * .35; trB += (186 - trB) * .35; }
  const ck = Math.min(1, dt * 5.5);
  vmPhys.tintR += (trR - vmPhys.tintR) * ck;
  vmPhys.tintG += (trG - vmPhys.tintG) * ck;
  vmPhys.tintB += (trB - vmPhys.tintB) * ck;
}
let mk = null; function lensa() { const m = G.dead ? 2 : G.hid ? 3 : 0; if (m === mk) return; mk = m; setCamFov(m === 3 ? 58 : m === 2 ? 64 : 74, true); E.setAtt(m === 2 ? 1.2 : 1, m === 2 ? .06 : .038); }
let hudS = ''; function hud() {
  const m = G.m;
  const st = !G.listrik ? [1, G.sek.length, 3, 'S1'] : G.katup.length < 3 ? [2, G.katup.length, 3, 'S2'] : !G.kunci ? [3, G.giling ? 1 : 0, 1, 'S3'] : [4, G.gembok, 3, 'G'];
  const key = `${st.join('/')}|${G.sen ? 1 : 0}|${P.cr > .5 ? 1 : 0}|${G.baut}|${G.kunci ? 1 : 0}`;
  if (key !== hudS) {
    hudS = key;
    let pips = '';
    for (let i = 0; i < st[2]; i++) pips += `<i class="gpip${i < st[1] ? ' on' : ''}"></i>`;
    const bolt = '<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><polygon points="6,1 10.5,3.5 10.5,8.5 6,11 1.5,8.5 1.5,3.5"/><circle cx="6" cy="6" r="1.5"/></svg>';
    const kIcon = G.kunci ? '<svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="#f5d27e" stroke-width="1.2" aria-hidden="true"><circle cx="4.5" cy="7" r="2.6"/><path d="M7.1 7H13M10.5 7v2.2M12.5 7v1.8"/></svg>' : '';
    $('#info').innerHTML = `<span>${st[3]}</span><span class="gpips" aria-hidden="true">${pips}</span><span>${st[1]}/${st[2]}</span><span class="gsep">·</span><span class="gico" aria-label="Baut ${G.baut}">${bolt}${G.baut}</span>${kIcon}<i class="gdot${G.sen ? ' lit' : ''}" aria-hidden="true"></i>`;
  }
  $('#ter').style.width = (G.hid ? 0 : clamp(G.terang + (G.sen ? .35 : 0), 0, 1) * 100).toFixed(0) + '%';
  $('#ker').style.width = (G.keras * 100).toFixed(0) + '%';
  const s = G.serah || G.dead ? 0 : m.st === 'kejar' ? 1 : m.sus; G.vz -= dt; if (G.vz <= 0) { G.vz = .15; G.lihatM = !G.hid && Mandor.vis(m); }
  const e = $('#sus'), tag = $('#susTag'), mw = $('#mWarn');
  e.style.opacity = s > .06 ? 1 : 0;
  if (s > .06) {
    e.className = m.st === 'kejar' ? 'k' : '';
    $('#sus i').style.width = (s * 100).toFixed(0) + '%';
    $('#sus b').style.opacity = G.lihatM ? 1 : 0;
    $('#sus b').style.transform = `rotate(${(wrap(Math.atan2(m.x - P.x, -(m.z - P.z)) - P.yaw) * 57.3).toFixed(0)}deg)`;
    if (tag) tag.textContent = m.st === 'kejar' ? 'DIBURU' : (m.gelap > 0 && G.near > .25) ? 'PADAM' : m.st === 'selidik' || m.st === 'sisir' ? 'MENCARI' : 'CURIGA';
  } else if (tag) tag.textContent = '';
  if (mw) {
    if (G.dead || G.serah || mode !== 'play') mw.className = '';
    else if (m.st === 'kejar') mw.className = opt.soft ? 'chase soft' : 'chase';
    else if (m.gelap > 0 && G.near > .28) mw.className = 'dark';
    else if (G.near > .36 || (m.st === 'buka' && m.h === G.hid)) mw.className = 'warm';
    else mw.className = '';
  }
  if (mileT > 0 && (mileT -= dt) <= 0) clearMile();
  $('#celah').className = G.hid && G.hk > .5 && !G.dead ? G.hid.ty : ''; const u = $('#nap'); u.style.opacity = G.hid || G.nap < .98 ? 1 : 0; u.style.setProperty('--nap', clamp(G.nap, 0, 1).toFixed(3)); $('#nap i').style.width = (G.nap * 100).toFixed(0) + '%'; $('#nap').className = G.gatal > 0 ? 'gt' : '';
}
/* cahaya lentera ikut menerangi ruang tempat Mandor berada, jadi sinarnya terlihat lebih dulu dari orangnya */
function lentera(vis, lx, lz, off) {
  if (off) { for (const r of W.rooms) if (r.lit) { r.m.lamp.set(r.m.base); r.lit = false; } return; }
  const here = Geo.inRoom(lx, lz);
  for (const r of W.rooms) { let on = r === here; if (!on && here) for (const d of r.doors) if (d.rooms.includes(here) && (!d.leaf || d.open) && dist(d.x, d.z, lx, lz) < 2.4) on = true; if (!on || !vis.includes(r)) { if (r.lit) { r.m.lamp.set(r.m.base); r.lit = false; } continue; } r.lit = true; const p = r.m.pos, L = r.m.lamp, B = r.m.base, N = r.m.nor, k = 44 * (1 + Math.sin(now * 6.4) * .05); for (let i = 0, j = 0; i < r.m.n; i++, j += 3) { const a = lx - p[j], b = 1.15 - p[j + 1], c = lz - p[j + 2], q = a * a + b * b + c * c; if (q > 42) { L[i] = B[i]; continue; } const d = Math.sqrt(q) || .1, e = 1 - d / 6.5; L[i] = B[i] + k * Math.max(.1, (a * N[j] + b * N[j + 1] + c * N[j + 2]) / d) * e * e / (1 + q * .12); } }
}
/* warna cahaya per ruang; ruang tempat Mandor berada ikut menghangat oleh lenteranya (padam saat penyergapan gelap) */
const PAL = { mati: [{ lamp: [2.6, 1.8, 1] }, { lamp: [3.1, 1.45, .5], amb: [.203, .162, .135] }, { lamp: [1.35, 1.9, 2.7], amb: [.142, .189, .250] }, { lamp: [1.8, 2.3, 1.7], amb: [.155, .196, .162] }, { lamp: [2.6, 1.7, .9], amb: [.176, .176, .176] }, { lamp: [2.5, 1.6, .7], amb: [.176, .169, .135] }, { lamp: [2.9, 1.95, .95] }], nyala: [{ lamp: [2.5, 2.2, 1.45] }, { lamp: [3, 1.7, .75], amb: [.203, .162, .135] }, { lamp: [2.1, 2.1, 1.8], amb: [.142, .189, .236] }, { lamp: [1.9, 2.5, 1.9], amb: [.155, .196, .162] }, { lamp: [2.6, 1.95, 1.1] }, { lamp: [2.5, 1.8, .85], amb: [.176, .169, .135] }, { lamp: [2.9, 2, 1.05] }] }, HANGAT = [3, 1.85, .8];
E.palAt = (x, z) => { const r = Geo.inRoom(x, z); return r ? r.pal || 0 : 0; };
function palet(m, d = dt) { const l = PAL[G.listrik && !G.ganti ? 'nyala' : 'mati'], r = Geo.inRoom(m.x, m.z), i = r && !G.dead && !(m.gelap > 0) ? r.pal || 0 : -1; G.hg = G.hg || [0, 0, 0, 0, 0, 0, 0]; return l.map((p, k) => { const w = G.hg[k] += ((k === i ? .6 : 0) - G.hg[k]) * Math.min(1, d * 1.6); return { amb: p.amb, lamp: p.lamp.map((v, j) => v + (HANGAT[j] - v) * w) }; }); }

/* ---------- lampu titik dinamis berwarna (maks 4 ke WebGL2 & fallback CPU) ---------- */
function roomVisOrAdj(vis, rName, px, pz, maxDoor) {
  const rm = W.rooms.find(r => r.n === rName);
  if (!rm) return false;
  if (vis.includes(rm)) return true;
  for (const d of rm.doors) {
    if (d.leaf && !d.open && !d.sw) continue;
    const o = d.rooms[0] === rm ? d.rooms[1] : d.rooms[0];
    if (o && vis.includes(o) && dist(d.x, d.z, px, pz) < maxDoor) return true;
  }
  return false;
}
function buildPtLights(vis, m, q) {
  const pts = [];
  /* 1. Lentera minyak Mandor yang berayun — padam total saat penyergapan gelap (m.gelap > 0) */
  if (!q && !(m.gelap > 0)) {
    const mRm = Geo.inRoom(m.x, m.z);
    let spill = mRm && vis.includes(mRm);
    if (!spill && mRm) {
      for (const d of mRm.doors) {
        if (d.leaf && !d.open && !d.sw) continue;
        const o = d.rooms[0] === mRm ? d.rooms[1] : d.rooms[0];
        if (o && vis.includes(o) && dist(d.x, d.z, m.x, m.z) < 5.4) { spill = true; break; }
      }
    }
    if (spill) {
      const w = m.bob * (m.v > 3 ? 4.2 : 5), ln = m.ln || .05, s = Math.sin(m.ry), c = Math.cos(m.ry);
      const lx = m.x + (.42 + Math.sin(w * .5) * .06) * c + (.62 + ln * .1 + Math.cos(w * .5) * .04) * s;
      const lz = m.z - (.42 + Math.sin(w * .5) * .06) * s + (.62 + ln * .1 + Math.cos(w * .5) * .04) * c;
      const ly = (m.sapu ? 1.46 : 1.04) + Math.cos(w * .5) * .04;
      /* kedipan minyak lambat (< 1.5 Hz) */
      const flk = 1 + Math.sin(now * 5.2) * .07 + Math.sin(now * 8.1) * .04;
      pts.push([lx, ly, lz, 2.75 * flk, 1.24 * flk, .3 * flk, m.sapu ? 7.6 : 6.8]);
    }
  } else if (q && (q.k === 'ketahuan' || q.k === 'sembunyi')) {
    pts.push([cam.x + Math.sin(P.yaw) * .8, 1.2, cam.z - Math.cos(P.yaw) * .8, 2.2, .95, .24, 5.2]);
  }
  const cand = [];
  const addCand = (x, y, z, r, g, b, rad) => cand.push({ d: dist(cam.x, cam.z, x, z), l: [x, y, z, r, g, b, rad] });
  /* 2. Bara tungku ruang Ketel (berdenyut organik < 1.5 Hz di dinding bata hangus) */
  if (roomVisOrAdj(vis, 'Ketel', -15.5, -9.8, 6.5)) {
    const fx0 = cam.x < -15.5 ? -17 : -14;
    const p = (.84 + .16 * Math.sin(now * 2.9) + .08 * Math.sin(now * 4.7)) * (1 + G.katup.length * .1);
    addCand(fx0, .68, -9.62, 2.65 * p, .72 * p, .14 * p, 7.8);
  }
  /* 3. Neon hijau zamrud Laboratorium */
  if (roomVisOrAdj(vis, 'Laboratorium', 14, 10.6, 6.2)) {
    if (G.listrik && !G.redup['Laboratorium']) {
      const flL = (.94 + .06 * Math.sin(now * 3.1)) * G.fl;
      addCand(14.0, 2.75, 10.6, .38 * flL, 1.72 * flL, .92 * flL, 8.2);
    } else {
      addCand(9.6, 2.45, 7.6, .28, .88, .48, 4.4);
    }
  }
  /* 4. Lampu panel listrik / gerbang ambar / mesin giling / meja kantor */
  if (roomVisOrAdj(vis, 'Ruang listrik', -5, -14.8, 5.5)) {
    if (G.listrik && !G.redup['Ruang listrik']) {
      const p = .92 + .08 * Math.sin(now * 3.6);
      addCand(-5.0, 1.85, -14.8, 2.15 * p, 1.38 * p, .42 * p, 6.2);
    } else {
      const p = .86 + .14 * Math.sin(now * 2.4);
      addCand(-5.0, 1.65, -15.0, 1.55 * p, .26 * p, .14 * p, 4.4);
    }
  }
  if (roomVisOrAdj(vis, 'Halaman lori', -14, 15, 6.5)) {
    const k = G.kunci ? 1.18 : .86, p = .94 + .06 * Math.sin(now * 2.6);
    addCand(-14.0, 3.35, 15.0, 2.05 * k * p, 1.28 * k * p, .44 * k * p, 7.8);
  }
  if (G.mill > 0 && roomVisOrAdj(vis, 'Gilingan', -.5, -.4, 6)) {
    const pm = .88 + .12 * Math.sin(now * 4.2);
    addCand(-.5, 2.2, -.4, 1.95 * pm, 1.12 * pm, .36 * pm, 7.4);
  }
  if (!G.redup['Kantor'] && roomVisOrAdj(vis, 'Kantor', 2.9, 13.2, 4.5)) {
    addCand(2.9, 1.38, 13.2, 1.62, 1.08, .44, 5.0);
  }
  cand.sort((a, b) => a.d - b.d);
  for (let i = 0; i < cand.length && pts.length < 4; i++) pts.push(cand[i].l);
  return pts;
}

/* ---------- viewmodel tangan (senter industri + baut/kunci) & atmosfer partikel pabrik ---------- */
let vmCv = null, vmG = null;
const EMBERS = Array.from({ length: 24 }, (_, i) => ({ x: -19.2 + ((i * 3.7) % 10.2), y: .25 + (i * .19) % 4.0, z: -15.2 + ((i * 5.3) % 8.4), s: .32 + (i % 5) * .09, ph: i * 1.7 }));
const MOTES = Array.from({ length: 28 }, (_, i) => ({ ox: ((i * 2.13) % 7.2) - 3.6, oy: ((i * 1.37) % 3.2) - 1.2, oz: ((i * 3.11) % 7.2) - 3.6, s: .08 + (i % 4) * .04, ph: i * 2.3 }));
function initVM() {
  if (vmG) return true;
  vmCv = $('#vm');
  if (!vmCv) return false;
  try { vmG = vmCv.getContext('2d'); } catch (e) { vmG = null; }
  return !!vmG;
}
function clearVM() { if (initVM()) vmG.clearRect(0, 0, vmCv.width, vmCv.height); }
function drawVMItem(g, W, H, m, rd) {
  const shk = opt.shake ? 1 : 0;
  const swMul = opt.shake ? 1 : .2, brMul = opt.shake ? 1 : .25, kickMul = opt.shake ? 1 : .45;
  G.vmSen = lerp(G.vmSen || 0, G.sen ? 1 : 0, Math.min(1, rd * 11));
  G.vmClick = Math.max(0, (G.vmClick || 0) - rd * 7);
  G.vmThrow = Math.max(0, (G.vmThrow || 0) - rd * 3.6);
  const wAmp = vmPhys.walkBlend * (1 - P.cr * .45) * shk, sp = vmPhys.sprintBlend;
  const bobX = Math.sin(P.bob * 3.5) * (7.2 + sp * 4.2) * wAmp;
  const bobY = (-Math.cos(P.bob * 7.0 - .35) * .5 + .5) * (7.8 + sp * 4.8) * wAmp;
  const swayX = vmPhys.sx.p * 16 * swMul, swayY = vmPhys.sy.p * 13 * swMul;
  const lSwayX = vmPhys.lx.p * 14 * swMul, lSwayY = vmPhys.ly.p * 11 * swMul;
  const dread = clamp((G.near || 0) + (m.st === 'kejar' ? .45 : 0), 0, 1);
  const fatigue = clamp(1 - (P.st ?? 1), 0, 1);
  const brAmp = (1.6 + dread * 1.6 + fatigue * 1.5) * brMul;
  const brX = Math.cos(vmPhys.breathPh * .5) * brAmp * .42, breath = Math.sin(vmPhys.breathPh) * brAmp;
  const trm = (m.st === 'kejar' ? 1 : Math.max(0, (G.near - .25) * 1.3)) * shk * (opt.soft ? .4 : 1);
  const tx = Math.sin(now * 37.3) * 1.7 * trm, ty = Math.cos(now * 43.1) * 1.3 * trm;
  const lit = clamp(.3 + G.terang * .72 + (G.sen ? .38 : 0), .26, 1.15);
  const tR = vmPhys.tintR / 185, tG = vmPhys.tintG / 175, tB = vmPhys.tintB / 155;
  const tintC = (r, gg, b) => `rgb(${clamp((r * lit * (.58 + .42 * tR)) | 0, 0, 255)},${clamp((gg * lit * (.58 + .42 * tG)) | 0, 0, 255)},${clamp((b * lit * (.58 + .42 * tB)) | 0, 0, 255)})`;
  const sentuh = document.documentElement.classList.contains('sentuh');
  /* --- kanan bawah: senter industri tua (1997) --- */
  {
    const raise = G.vmSen, cr = P.cr * 9;
    const kickY = vmPhys.kick.p * 9 * kickMul;
    const bx = W * .82 + bobX + brX + swayX + tx + (1 - raise) * 14 - sp * 6 * shk;
    const by = H * (1.03 - raise * .08) + bobY + swayY + breath + cr + ty + kickY + sp * 7 * shk;
    g.save();
    g.translate(bx, by);
    g.rotate(-.42 + (1 - raise) * .22 + vmPhys.sr.p * .14 * swMul + Math.sin(P.bob * 3.5) * .022 * wAmp + P.cr * .06 - sp * .07 * shk + vmPhys.kick.p * .05 * kickMul);
    if (G.sen) {
      const rg = g.createRadialGradient(-22, -62, 2, -26, -68, 56);
      rg.addColorStop(0, 'rgba(255,232,168,0.22)');
      rg.addColorStop(.55, 'rgba(255,205,120,0.07)');
      rg.addColorStop(1, 'rgba(255,190,100,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(-24, -64, 56, 0, 6.283); g.fill();
    }
    /* gagang karet/besi berulir */
    const body = tintC;
    g.fillStyle = body(38, 46, 40);
    g.fillRect(-13, -46, 26, 76);
    g.fillStyle = body(22, 26, 23);
    g.fillRect(3, -46, 10, 76);
    g.fillStyle = body(74, 82, 72);
    g.fillRect(-11, -46, 4, 72);
    /* rusuk pegangan karet */
    g.fillStyle = body(18, 22, 19);
    for (let y = -18; y < 20; y += 6) g.fillRect(-13, y, 26, 2.2);
    /* sakelar geser merah pudar */
    g.fillStyle = body(148, 42, 30);
    g.fillRect(-4, -30 + (1 - raise) * 5, 8, 11);
    g.fillStyle = body(92, 26, 18);
    g.fillRect(-4, -23 + (1 - raise) * 5, 8, 4);
    /* kepala senter melebar + ring kuningan aus */
    g.fillStyle = body(52, 58, 50);
    g.beginPath(); g.moveTo(-14, -44); g.lineTo(14, -44); g.lineTo(20, -64); g.lineTo(-20, -64); g.closePath(); g.fill();
    g.fillStyle = body(166, 134, 68);
    g.fillRect(-21, -67, 42, 5);
    g.fillStyle = G.sen ? '#fff1c2' : body(68, 74, 70);
    g.fillRect(-17, -69, 34, 3);
    g.restore();
  }
  /* --- kiri bawah: kunci gerbang kuningan dan/atau baut besi --- */
  if (G.kunci || G.baut > 0) {
    const dip = Math.sin(G.vmThrow * Math.PI) * 34 + vmPhys.kickL.p * 11 * kickMul;
    const lx = W * (sentuh ? .29 : .17) - bobX * .82 + brX * .7 + lSwayX - tx + sp * 5 * shk;
    const ly = H * (sentuh ? .98 : 1.01) + bobY * .85 + lSwayY + breath + P.cr * 7 + ty + dip + sp * 6 * shk;
    const col = tintC;
    g.save();
    g.globalAlpha = sentuh ? .78 : .94;
    g.translate(lx, ly);
    if (G.kunci) {
      g.save();
      g.rotate(.36 + vmPhys.sr.p * .11 * swMul - Math.sin(P.bob * 3.5) * .024 * wAmp + vmPhys.kickL.p * .04 * kickMul);
      /* kepala cincin kunci kuningan berat */
      g.strokeStyle = col(196, 158, 74); g.lineWidth = 5;
      g.beginPath(); g.ellipse(0, -14, 12, 15, 0, 0, 6.283); g.stroke();
      g.strokeStyle = col(110, 84, 34); g.lineWidth = 2;
      g.beginPath(); g.ellipse(1.5, -14, 10, 13, 0, 0, 6.283); g.stroke();
      /* batang kunci + gigi gerbang */
      g.fillStyle = col(184, 146, 68);
      g.fillRect(-3.5, -56, 7, 30);
      g.fillStyle = col(230, 198, 114);
      g.fillRect(-3, -56, 2.2, 28);
      g.fillStyle = col(172, 134, 60);
      g.fillRect(3, -55, 11, 5);
      g.fillRect(3, -46, 8, 4.5);
      g.fillRect(3, -38, 10, 4);
      g.restore();
    }
    if (G.baut > 0) {
      g.save();
      if (G.kunci) { g.translate(28, 10); g.scale(.78, .78); }
      g.rotate(.48 + vmPhys.sr.p * .12 * swMul - Math.sin(P.bob * 3.5) * .026 * wAmp + vmPhys.kickL.p * .06 * kickMul);
      /* kepala baut segi enam berkarat */
      g.fillStyle = col(96, 100, 96);
      g.fillRect(-10, -44, 20, 11);
      g.fillStyle = col(138, 140, 132);
      g.fillRect(-9, -44, 6, 10);
      g.fillStyle = col(118, 66, 36);
      g.fillRect(3, -41, 6, 6);
      /* ring washer + batang ulir */
      g.fillStyle = col(74, 78, 74);
      g.fillRect(-12, -33, 24, 3.5);
      g.fillStyle = col(84, 88, 84);
      g.fillRect(-5.5, -29.5, 11, 34);
      g.fillStyle = col(36, 38, 36);
      for (let y = -26; y < 2; y += 4.5) g.fillRect(-5.5, y, 11, 1.5);
      g.restore();
    }
    g.restore();
  }
}
function renderVM(beku, vis) {
  if (!initVM()) return;
  const cw = vmCv.clientWidth || 384, ch = vmCv.clientHeight || 216;
  const tw = 384, th = Math.max(140, Math.min(384, Math.round(tw * ch / Math.max(1, cw))));
  if (vmCv.width !== tw || vmCv.height !== th) { vmCv.width = tw; vmCv.height = th; }
  const g = vmG;
  g.clearRect(0, 0, tw, th);
  if (mode !== 'play' || G.dead || G.end) return;
  const rd = beku ? 0 : dt;
  /* --- Lapisan 1: partikel atmosfer pabrik (bara ketel & debu ampas/uap dalam 3D) --- */
  const bs = E.basis, focV = E.foc * th / Math.max(1, E.H);
  const hw = tw * .5, hh = th * .5;
  const rx = bs[0], ry = bs[1], rz = bs[2], ux = bs[3], uy = bs[4], uz = bs[5], fx = bs[6], fy = bs[7], fz = bs[8];
  const proj = (x, y, z) => {
    const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
    const cz = dx * fx + dy * fy + dz * fz;
    if (cz < .28 || cz > 13) return null;
    const sx = hw + (dx * rx + dy * ry + dz * rz) * focV / cz;
    const sy = hh - (dx * ux + dy * uy + dz * uz) * focV / cz;
    if (sx < -6 || sx > tw + 6 || sy < -6 || sy > th + 6) return null;
    return [sx, sy, cz];
  };
  const ketelVis = roomVisOrAdj(vis, 'Ketel', -15, -10.5, 5.5);
  if (ketelVis) {
    for (const p of EMBERS) {
      if (!beku) {
        p.y += p.s * (1 + G.katup.length * .18) * rd;
        if (p.y > 4.35) p.y = .28 + (p.y - 4.35);
      }
      const ex = p.x + Math.sin(now * .9 + p.ph) * .35, ez = p.z + Math.cos(now * .75 + p.ph) * .35;
      const pr = proj(ex, p.y, ez);
      if (!pr) continue;
      const fade = clamp(1 - pr[2] / 12, .12, 1) * (1 - clamp((p.y - 3.6) / .8, 0, 1)) * (G.hid ? .5 : 1);
      const sz = clamp(2.8 / pr[2] * 2.2, 1.2, 3.2);
      g.fillStyle = `rgba(255,148,46,${(fade * .78).toFixed(2)})`;
      g.fillRect(pr[0] - sz * .5, pr[1] - sz * .5, sz, sz);
      g.fillStyle = `rgba(255,224,132,${(fade * .9).toFixed(2)})`;
      g.fillRect(pr[0] - sz * .25, pr[1] - sz * .25, sz * .5, sz * .5);
    }
  }
  const r0 = Geo.inRoom(cam.x, cam.z);
  const hallAktif = r0 && r0.ceil;
  if (hallAktif) {
    const boost = .55 + G.katup.length * .14 + (G.mill > 0 ? .28 : 0);
    const wrap7 = v => ((v % 7.2) + 10.8) % 7.2 - 3.6;
    for (const p of MOTES) {
      if (!beku) p.oy = ((p.oy + p.s * boost * rd + 1.4) % 3.2) - 1.4;
      const wx = cam.x + wrap7(p.ox - cam.x + Math.sin(now * .45 + p.ph) * .22);
      const wz = cam.z + wrap7(p.oz - cam.z + Math.cos(now * .38 + p.ph) * .22);
      const wy = clamp(cam.y + p.oy, .18, (r0.h || 3.4) - .2);
      const pr = proj(wx, wy, wz);
      if (!pr || pr[2] > 7.5) continue;
      const cd = Math.hypot((pr[0] - hw) / th, (pr[1] - hh) / th);
      const inBeam = G.sen && cd < .42 ? (1 - cd / .42) * .55 : 0;
      const a = (.09 + inBeam) * clamp(1 - pr[2] / 7.5, 0, 1) * (G.hid ? .45 : 1);
      if (a < .03) continue;
      const sz = clamp(2.2 / pr[2] * 1.4, 1, 2.4);
      g.fillStyle = r0.pal === 1 ? `rgba(232,190,142,${a.toFixed(2)})` : r0.pal === 3 ? `rgba(195,232,210,${a.toFixed(2)})` : `rgba(220,214,192,${a.toFixed(2)})`;
      g.fillRect(pr[0], pr[1], sz, sz);
    }
  }
  /* --- Lapisan 2: senter + baut/kunci di tangan (sembunyi saat masuk loker/kolong) --- */
  if (!G.hid) drawVMItem(g, tw, th, G.m, rd);
}

/* ---------- pengenalan singkat 1 baris di menit pertama ---------- */
let obText = '';
function setOb(t) {
  if (t === obText) return;
  obText = t;
  const el = $('#ob');
  if (!el) return;
  el.textContent = t;
  el.style.opacity = t ? 1 : 0;
}
function updOnboarding() {
  if (store.get('ob', false) || mode !== 'play' || G.dead || G.end) { setOb(''); return; }
  const d = G.obDone || (G.obDone = { sen: false, cro: false, hid: false, lem: false });
  const tanpaBaut = !!(G.mut && G.mut.tanpaBaut) || G.baut < 1;
  if (tanpaBaut) d.lem = true;
  if (G.time >= 60 || (d.sen && d.cro && d.hid && d.lem)) {
    store.set('ob', true);
    setOb('');
    return;
  }
  const m = G.m, bahaya = m.st === 'kejar' || m.sus > .25 || m.dist < 11;
  let txt = '';
  if (bahaya && !d.hid) txt = alat === 'kb' ? 'E · Sembunyi' : `${tb('KeyE')} · Sembunyi`;
  else if (!d.sen) txt = alat === 'kb' ? 'F · Senter' : `${tb('KeyF')} · Senter`;
  else if (!d.cro) txt = alat === 'kb' ? 'C · Jongkok' : `${tb('KeyC')} · Jongkok`;
  else if (!d.hid) txt = alat === 'kb' ? 'E · Sembunyi' : `${tb('KeyE')} · Sembunyi`;
  else if (!d.lem) txt = alat === 'kb' ? 'Q · Lempar baut' : `${tb('KeyG')} · Lempar baut`;
  setOb(txt);
}

function render(beku = false) {
  const rd = beku ? 0 : dt;
  lensa(); const q = G.dead, b = opt.shake ? 1 : 0, m = G.m;
  const dipY = b && !G.hid ? clamp(camFeel.dip.p, -.032, .012) : 0;
  const shockOsc = b ? Math.sin(camFeel.shockPh) * camFeel.shock : 0;
  if (!q && mode === 'play') {
    const tarFov = G.hid
      ? 58 - (G.tahan ? 3.5 : 0)
      : 74 + vmPhys.sprintBlend * 5.5 - P.cr * 3.0 - (G.tahan ? 3.2 : 0) - (G.near || 0) * 3.5;
    setCamFov(tarFov, beku);
  }
  cam.x = P.x; cam.z = P.z;
  cam.y = P.y + (Math.sin(P.bob * 7) * .019 * vmPhys.walkBlend * (1 - P.cr * .5) + Math.sin(vmPhys.breathPh) * .005 + dipY) * b;
  cam.yaw = P.yaw + shockOsc * .008 * b;
  cam.pitch = P.pitch + (camFeel.shockP + shockOsc * .005) * b;
  cam.roll = b ? (camFeel.roll + camFeel.shockR + shockOsc * .016) : 0;
  let fade = 1;
  if (G.hid && !q) { const h = G.hid, k = clamp(G.hk * 1.8, 0, 1); cam.x = lerp(G.hx, h.x, k); cam.z = lerp(G.hz, h.z, k); cam.y = lerp(G.hy, h.y, k) + Math.sin(vmPhys.breathPh) * .007 * b; } if (q) fade = adegan(q, b);
  E.begin(); const half = Math.atan(E.W / 2 / E.foc) + Math.abs(cam.pitch) * .7 + .06, vis = Geo.visible(cam.x, cam.z, cam.yaw, half); const fwx = Math.sin(m.ry), fwz = Math.cos(m.ry), mGelap = !q && m.gelap > 0;
  if (q && (q.k === 'ketahuan' || q.k === 'sembunyi')) lentera(vis, cam.x + Math.sin(P.yaw) * .8, cam.z - Math.cos(P.yaw) * .8, false);
  else lentera(vis, m.x + fwx * .5, m.z + fwz * .5, mGelap);
  for (const r of vis) E.draw(r.m);
  const lm = (x, z, y = 1) => { let v = E.lampAt(x, y, z, W.lamps, Geo.wallBlocked); if (!mGelap) { const d = dist(x, z, m.x, m.z); if (d < 5 && d > .3 && !Geo.wallBlocked(x, z, m.x, m.z)) v += 28 * (1 - d / 5) * (1 - d / 5); } return v; }, inV = (x, z) => vis.some(r => x > r.x0 - .25 && x < r.x1 + .25 && z > r.z0 - .25 && z < r.z1 + .25), nr = (x, z, f = 14) => dist(x, z, cam.x, cam.z) < f && inV(x, z);
  for (const d of W.doors) { const L = d.ax === 'x'; if (d.gerbang) { if (nr(d.x, d.z - .3, 24)) for (const k of [-1, 1]) E.draw(D.gate, { x: d.x + k * 1.5, z: d.z, ry: k > 0 ? Math.PI + d.sw * 1.3 : -d.sw * 1.3, lamp: 34 }); continue; } if (!d.leaf || !nr(d.x, d.z, 20)) continue; const side = L ? (P.z > d.z ? .3 : -.3) : (P.x > d.x ? .3 : -.3); E.draw(D.leaf, { x: L ? d.x - .6 : d.x, z: L ? d.z : d.z - .6, ry: (L ? 0 : -Math.PI / 2) - d.sw * 1.65, lamp: lm(d.x + (L ? 0 : side), d.z + (L ? side : 0)) }); }
  for (const l of W.lamps) if (l.k !== 'api' && l.k !== 'meja' && l.k !== 'bulan' && nr(l.x, l.z, 18)) E.draw(l.k === 'merah' ? D.bulbR : l.on && G.fl > .4 ? D.bulb : D.bulbO, { x: l.x, y: l.y, z: l.z, lamp: 30, tanpaBayang: true });
  for (const i of G.pil) if (!G.sek.includes(i)) { const s = SX[i]; if (nr(s[1], s[3])) E.draw(D.sek, { x: s[1], y: s[2], z: s[3], ry: .5 }); }
  if (!(G.mut && G.mut.tanpaBaut)) for (const s of World.BAUT) if (!G.took.includes(s[0]) && nr(s[1], s[3])) E.draw(D.baut, { x: s[1], y: s[2], z: s[3] });
  for (const k of World.KARTU) if (!G.kartu.includes(k[0]) && nr(k[1], k[3])) E.draw(D.kartu, { x: k[1], y: k[2], z: k[3], ry: Math.atan2(cam.x - k[1], cam.z - k[3]), tanpaBayang: true }); if (G.lem && G.lem.t < 0 && nr(G.lem.tx, G.lem.tz, 8)) E.draw(D.baut, { x: G.lem.tx, y: .02, z: G.lem.tz });
  World.KATUP.forEach((k, i) => { if (nr(k.x + Math.sin(k.a) * .3, k.z + Math.cos(k.a) * .3)) { E.draw(D.pipa, { x: k.x, y: 0, z: k.z, ry: k.a, lamp: 14 }); E.draw(D.katup, { x: k.x, y: k.y, z: k.z, ry: k.a, lamp: lm(k.x + Math.sin(k.a) * .3, k.z + Math.cos(k.a) * .3, 1.3), warp: putar(G.katup.includes(i) ? 2 : (G.kt === i ? G.hold * 7 : 0)) }); E.draw(G.katup.includes(i) ? D.lampuH : D.lampu, { x: k.x + Math.sin(k.a) * .06, y: k.y + .42, z: k.z + Math.cos(k.a) * .06, tanpaBayang: true }); } }); World.SEMPROT.forEach((k, i) => { if (G.katup.length > 2 && nr(k.x + Math.sin(k.a) * .3, k.z + Math.cos(k.a) * .3)) { E.draw(D.katup, { x: k.x, y: 1.3, z: k.z, ry: k.a, s: .7, lamp: lm(k.x + Math.sin(k.a) * .3, k.z + Math.cos(k.a) * .3, 1.3), warp: putar(G.spr[i] > 0 ? G.spr[i] * .2 : 0) }); E.draw(G.spr[i] > 0 ? D.lampu : D.lampuH, { x: k.x + Math.sin(k.a) * .06, y: 1.62, z: k.z + Math.cos(k.a) * .06, tanpaBayang: true }); } });
  if (nr(-.5, -.4, 22)) { const la = lm(-.5, -2.4, 2); for (const x of [-3.2, -.4, 2.4]) [[-.48, 1.32], [.48, 1.32], [0, 2.18]].forEach((r, i) => rol(x + r[0], r[1], -1.66, G.roda * (i === 2 ? -1 : 1), la)); E.draw(D.tuas, { x: 5.3, y: 1, z: 2.4, lamp: 40, warp: (a, y, z) => [a, y * .9, z + y * (G.mill > 0 ? .6 : -.6)] }); if (G.giling && !G.kunci) E.draw(D.kunci, { x: -5.5, y: .84, z: -.4, ry: .7 }); } if (nr(7.8, -2.4, 20)) for (const [z, y, s, k] of [[-2.4, 2.6, 3, 1], [-.5, 3.6, 1.8, -1.7]]) E.draw(D.gigi, { x: 7.7, y, z, s, ry: -Math.PI / 2, lamp: lm(7.3, z, y), warp: putar(G.roda * .4 * k) });
  if (nr(4, 13.2)) E.draw(D.buku, { x: 4, y: .9, z: 13.2, ry: .2, lamp: 40 }); for (const h of W.hides) if (G.vari !== '1' && Mandor.bobot(h) >= 1 && h !== G.hid && nr(h.ex, h.ez, 9)) { const f = { loker: .33, meja: .47, karung: .5, tong: .56, lori: .68 }[h.ty]; E.draw(D.kapur, { x: h.x + Math.sin(h.r) * f, y: h.ty === 'loker' ? 1.05 : h.ty === 'meja' ? .4 : .55, z: h.z + Math.cos(h.r) * f, ry: h.r, tanpaBayang: true }); }
  for (const j of G.jet) if (j.on || j.aba) { const X = (j.x0 + j.x1) / 2, Z = (j.z0 + j.z1) / 2; if (!nr(X, Z, 18)) continue; const n = j.on ? (j.man ? 7 : 5) : 1; for (let i = 0; i < n; i++) { const t = (now * 1.1 + i / n) % 1, a = i * 2.4; E.draw(D.uap, { x: X + Math.sin(a) * (j.x1 - j.x0) * .3, y: .3 + t * 2.1, z: Z + Math.cos(a) * (j.z1 - j.z0) * .32, s: j.on ? .9 + t * 1.5 : .5, ry: Math.atan2(cam.x - X, cam.z - Z), alpha: j.on ? .75 * (1 - t * .7) : .3, lamp: 34, tanpaBayang: true }); } }
  if (G.dol && nr(G.dol.x, G.dol.z, 16)) { const d = G.dol, a = Math.atan2(cam.x - d.x, cam.z - d.z), l = Math.max(9, lm(d.x, d.z)), c = Math.cos(a) * .3, s = Math.sin(a) * .3; E.draw(D.putri, { x: d.x + c, z: d.z - s, ry: a, lamp: l, warp: (x, y, z) => y > 1.1 ? [x + (y - 1.1) * .25, y, z] : [x, y, z] }); E.draw(D.putra, { x: d.x - c, z: d.z + s, ry: a, lamp: l, warp: (x, y, z) => y > 1.1 ? [x - (y - 1.1) * .25, y, z] : [x, y, z] }); }
  if (!q && nr(m.x, m.z, 30)) { let ln = m.st === 'kejar' ? .16 : .05; for (const d of W.doors) if (dist(d.x, d.z, m.x, m.z) < .9) ln = Math.max(ln, .3); if (m.st === 'buka') ln = .3; m.ln = lerp(m.ln || .05, ln, Math.min(1, rd * 6)); mandor(m.x, m.z, m.ry, { w: m.bob * (m.v > 3 ? 4.2 : 5), v: m.v, lean: m.ln, look: m.look, arm: m.st === 'kejar' ? .85 : m.st === 'buka' ? 1 : m.st === 'pusing' ? .5 : 0, buka: m.st === 'kejar' && m.dist < 6, lentera: mGelap ? 'gelap' : true, tilt: m.st === 'serah' ? .12 : Math.sin(now * .7) * .08 + (m.st === 'pusing' ? Math.sin(now * 9) * .4 : 0), lamp: mGelap ? 15 : 26 }); }
  for (const x of [-6, 4]) if (nr(x, 4, 24)) E.shaft(x, 4, 1.25, .5, [150, 185, 225]);
  if (!q && dist(m.x, m.z, cam.x, cam.z) < 17) { const s = Math.sin(m.ry), c = Math.cos(m.ry); if (!mGelap) E.shadow({ x: m.x + s * .64 + c * .42, y: 1.16, z: m.z + c * .64 - s * .42 }, m.x, m.z, .3, 2.2, .74, 8, .35); E.shadow({ x: m.x, y: 3, z: m.z }, m.x, m.z, .5, 2, .6, .5); }
  if (G.dol && dist(G.dol.x, G.dol.z, cam.x, cam.z) < 10) E.shadow({ x: G.dol.x, y: 3, z: G.dol.z }, G.dol.x, G.dol.z, .55, 1, .5, .55);
  if (q) adegan2(q); const n = G.near, gl = G.gl > 0 && Math.sin(G.gl * 9) > -.2 ? .1 : 1, r0 = Geo.inRoom(cam.x, cam.z), luar = r0 && !r0.ceil, senter = !q && G.sen;
  const ptLights = buildPtLights(vis, m, q);
  G._ptLights = ptLights;
  E.resolve({ flash: q ? (q.k === 'giling' ? 1.5 : .7) : G.sen ? 2.1 : .5, senter, flashRGB: G.sen ? [1, .95, .8] : [.62, .74, .85], amb: q ? [.12, .1, .08] : luar ? [.24, .28, .33] : [.165, .175, .18], lampRGB: G.listrik ? [2.5, 2.2, 1.45] : [2.6, 1.8, 1], pal: q ? [{ lamp: HANGAT }, { lamp: HANGAT }, { lamp: HANGAT }, { lamp: HANGAT }, { lamp: HANGAT }, { lamp: HANGAT }, { lamp: [2.9, 2, 1.05] }] : palet(m, rd), lampK: G.fl * gl, fog: q ? [3, 2, 1] : luar ? [12, 16, 22] : [10, 12, 13], sky: Art.T.sky, skyK: 1, ao: q ? .42 : G.hid ? .64 : .56, vol: senter ? (luar ? .28 : .32 + G.katup.length * .05 + (G.mill > 0 ? .06 : 0)) : 0, volRGB: luar ? [.72, .82, .94] : r0 && r0.pal === 1 ? [1.05, .78, .5] : [1, .9, .7], ptLights, time: now, grain: 8 + n * 13, mx: P.mx, my: P.my, gray: .28 + n * .2, tint: [1.04, 1, .86], vig: G.hid ? .9 : .45 + n * .3, fade, tear: G.tear });
  renderVM(beku, vis);
}
H.redraw = () => { if (G && W) render(true); };
const putar = a => { const c = Math.cos(a), s = Math.sin(a); return (x, y, z) => [x * c - y * s, x * s + y * c, z]; };
function rol(x, y, z, a, l) { const c = Math.cos(a), s = Math.sin(a); E.draw(D.rol, { x, y, z, lamp: l, warp: (p, q, r) => [p * c - r * s, p * s + r * c, q] }); }

/* ---------- adegan mati ---------- */
function adegan(q, b) {
  const s = opt.soft ? .2 : 1; if (q.k === 'ketahuan' || q.k === 'sembunyi') { if (q.h) { cam.x = q.h.x; cam.z = q.h.z; cam.y = q.h.y + .2; } cam.y = lerp(cam.y, 1.78, clamp(q.t * 1.6, 0, 1)); cam.roll = Math.sin(q.t * 27) * .035 * s * b; }
  else if (q.k === 'giling') { cam.x = lerp(-7.6, -5.8, clamp(q.t / 2, 0, 1)); cam.z = -.4; cam.y = 1.35; cam.yaw = Math.PI / 2; cam.pitch = -.02; cam.roll = -clamp(q.t * .2, 0, .4); }
  else if (q.k === 'tetes') { cam.x = 14; cam.z = -11; cam.y = Math.max(.16, 1.1 - q.t * 1.3); cam.yaw = P.yaw = 0; cam.pitch = clamp(q.t * .5, 0, .62); } else cam.roll = Math.sin(q.t * 8) * .1 * b;
  if (q.k === 'uap') $('#uap').style.opacity = clamp(.85 + q.t * .1, 0, .95) * clamp((2.6 - q.t) / .5, 0, 1); if (q.k !== 'uap') $('#tt').style.transform = `translateY(${(-105 + clamp((q.t - (q.k === 'tetes' ? .9 : 1.5)) / 1.1, 0, 1) * 107).toFixed(1)}%)`; return clamp((2.8 - q.t) / .3, 0, 1);
}
function adegan2(q) {
  const t = q.t, j = opt.soft ? .003 : .011, x = R(-j, j), y = R(-j, j); if (q.k === 'ketahuan' || q.k === 'sembunyi') { if (q.k === 'sembunyi' && t < .5) return; const d = 1.12 - Math.min(.42, Math.max(0, t - .4) * .55), a = P.yaw; mandor(cam.x + Math.sin(a) * d + x, cam.z - Math.cos(a) * d + y, -a, { w: t * 3, lean: .12, arm: .95 + Math.min(.12, t * .1), buka: t > .45, lentera: false, lamp: 34, tilt: Math.min(.4, t * .16) * (q.k === 'sembunyi' ? -1 : 1), nod: .1, y: cam.y - 2.03 }); }
  else if (q.k === 'tetes') mandor(14, -13.1, 0, { w: 0, lean: .2, lamp: 26, tilt: .25 }); else if (q.k === 'giling' && t > .9) mandor(-3.4, -3.1, -Math.PI * .4, { lamp: 26, tilt: .2 });
}

/* ---------- putaran ---------- */
H.frame = () => {
  if (mode === 'menu') {
    P.x = -3; P.z = 5; P.y = 1.6;
    if (opt.shake) {
      P.yaw = -.2 + Math.sin(now * .11) * .16;
      P.pitch = .05 + Math.sin(now * .08) * .014;
    } else {
      P.yaw = -.2; P.pitch = .05;
    }
    G.roda += dt * .5; const m = G.m; if (m.menu) { m.x += dt * .55; m.v = 1; m.bob += dt * .55; m.dist = 9; if (m.x > 9) m.x = -14; } render(); return;
  }
  G.time += dt; G.tear = Math.max(0, G.tear - dt * 1.6); G.keras = Math.max(0, G.keras - dt * 1.4); if (G.dead) { const q = G.dead; q.t += dt; if (q.k === 'giling') G.roda += dt * 4; if (q.t < .7) G.tear = Math.max(G.tear, opt.soft ? .05 : .3); render(); hud(); if (q.t > 2.85) bangun(); return; }
  const m = G.m; P.cr = clamp(P.cr + (G.cro ? dt : -dt) * 4.5, 0, 1); P.y = lerp(1.62, .95, P.cr);
  let runNow = false;
  if (G.hid) { const h = G.hid; G.hk += dt; G.hidT += dt; sesak(); P.x = h.x; P.z = h.z; P.y = h.y; P.v = 0; P.sp = 0; walkInput(0, 0); P.strafe = 0; P.sp = 0; const a = clamp(wrap(P.yaw - h.yaw), -.62, .62); P.yaw = G.hk < .5 ? P.yaw + wrap(h.yaw - P.yaw) * Math.min(1, dt * 9) : h.yaw + a; P.pitch = clamp(P.pitch, -.35, .35); }
  else { const ox = P.x, oz = P.z, run = (keys.ShiftLeft || keys.ShiftRight) && P.st > .04; runNow = run; if (run && G.cro && keys.KeyW) G.cro = false; const l = walkInput(P.cr > .5 ? 1.05 : 2.1, run && !G.cro ? 4.1 : 0); P.st = clamp(P.st + (run && l ? -dt / 6.5 : dt / 7), 0, 1); if (P.st <= .04) { keys.ShiftLeft = keys.ShiftRight = false; if (!G.ng) { G.ng = 1; fx.lepas(); } } else if (P.st > .3) G.ng = 0; Geo.collide(P, .28); const s = dist(ox, oz, P.x, P.z); P.v = s / dt; P.bob += s; P.step += s; if (P.step > (run ? 1.15 : .78)) { P.step = 0; const r = Geo.inRoom(P.x, P.z), cr = P.cr > .5; if (!cr) Snd.fx.step(run, r && r.floor === Art.T.ampas); else Snd.noise({ f: 300, d: .08, g: .05 }); if (opt.shake) camFeel.dip.v -= cr ? .08 : run ? .34 : .19; vmPhys.sy.v += cr ? .45 : run ? 2.2 : 1.0; vmPhys.ly.v += cr ? .4 : run ? 1.9 : .85; bising(P.x, P.z, cr ? .9 : run ? 11.5 : 4.6, 'langkah'); } }
  // napas
  G.tahan = !!keys.Space && G.sesak <= 0 && G.nap > 0; if (G.tahan) { G.nap -= dt / 9; if (G.nap <= 0) { G.nap = 0; G.sesak = 2.2; fx.lepas(); bising(P.x, P.z, 2.6, 'napas'); cue('napasmu lepas'); } } else G.nap = Math.min(1, G.nap + dt / 5); G.kap = G.hid ? clamp(1 - (G.hidT - dif().batuk) / 70, .45, 1) : Math.min(1, G.kap + dt / 6); G.nap = Math.min(G.kap, G.nap); G.sesak = Math.max(0, G.sesak - dt); if (G.tahan !== G.tl) { G.tl = G.tahan; if (G.tahan) fx.tarik(.25); }
  for (const d of W.doors) { const t = d.open ? 1 : 0; d.sw += clamp(t - d.sw, -dt * 2.6, dt * (d.gerbang ? .8 : 2.6)); } for (let i = 0; i < 3; i++) if (G.spr[i] > 0) G.spr[i] -= dt;
  if (G.lem && G.lem.t > 0) { G.lem.t -= dt; if (G.lem.t <= 0) { const l = G.lem; fx.denting(src(l.tx, l.tz, { ref: 2.4 }, 3, .1)); if (dist(l.tx, l.tz, P.x, P.z) < 10) Kendali.rumble(.14, .22, 55); bising(l.tx, l.tz, 10.5, 'lempar'); l.t = -1; } }
  if (G.mill > 0) { G.mill -= dt; G.mt += dt; G.roda += dt * 3.2; G.mn = (G.mn || 0) - dt; if (G.mn < 0) { G.mn = .62; const s = src(-.5, -.4, { ref: 4.5 }, 1.4); Snd.noise({ type: 'lowpass', f: 320, d: .4, g: 1.4, to: s }); Snd.tone({ f: 58, f2: 40, d: .35, g: .8, to: s }); Snd.tone({ type: 'triangle', f: 118, f2: 88, d: .28, g: .34, t: .16, to: s }); Snd.noise({ f: 1500, q: 3, d: .07, g: .5, t: .3, to: s }); } if (!G.giling && !G.ganti && G.mt > 22) { G.giling = true; saveGame(); const s = src(-5.5, -.4, { ref: 4 }); Snd.tone({ f: 1900, d: .6, g: .7, to: s }); cue('logam jatuh ke meja umpan', -5.5, -.4, 3, 2); milestone('Gilingan Selesai', 'Kunci gerbang terlepas di meja umpan', 3.6); after(1.2, () => say('Itu kuncinya. Matikan rol dulu sebelum meraihnya.', 4)); } if (G.mill <= 0) { G.mill = 0; suasana(1.5); } } else if (G.mn) { G.mn = 0; suasana(1.5); }
  suasanaPabrik();
  G.terang = clamp((E.lampAt(P.x, 1, P.z, W.lamps, Geo.wallBlocked) * (G.gl > 0 ? .3 : 1) + (!(m.gelap > 0) && dist(P.x, P.z, m.x, m.z) < 4 ? 14 : 0)) / 46, 0, 1); uap(); if (G.dead) return; kisi(); if (G.dead) return;
  if (G.ganti) updGanti(); if (G.serah) serah(); if (G.dead || G.end) return; Mandor.upd(m); if (G.dead || mode !== 'play') return; if (!G.serah) tenang();
  if (P.z > 15.75 && W.doors.find(d => d.gerbang).open) return ending('keluar');
  // suasana mengikuti ancaman; jantung mengikuti jarak lewat lorong, bukan radar menembus tembok
  const dj = m.st === 'kejar' || G.lihatM ? m.dist : Math.max(m.dist, Jalur.far(m.x, m.z)); Sutradara.tick(G.serah || G.mill > 0 && m.st !== 'kejar' ? 0 : m.st === 'kejar' ? 1 : Math.max(m.sus * .75, clamp(1 - dj / 11, 0, .6) * (G.hid ? 1.2 : 1)));
  /* gema akustik dinamis: loker sempit vs aula pabrik bergema vs halaman malam terbuka */
  {
    const r = Geo.inRoom(P.x, P.z);
    if (G.hid) Snd.setRoom('loker');
    else if (r && !r.ceil) Snd.setRoom('luar');
    else if (r) { const a = (r.x1 - r.x0) * (r.z1 - r.z0); Snd.setRoom('pabrik', a < 60 ? .72 : a < 115 ? .88 : 1.06); }
  }
  G.near += (clamp(1.25 - dj / 9, 0, 1) * (m.st === 'kejar' ? 1 : .75) - G.near) * Math.min(1, dt * 2.5); amb.fear.set(m.st === 'kejar' ? .85 : G.serah ? 0 : G.near * G.near * .55, .3); amb.breath.set(G.hid && !G.tahan ? .28 : 0, .15); if (G.near > .3 || G.serah) { G.hb -= dt; if (G.hb < 0) { G.hb = 1.15 - G.near * .55; Snd.fx.heart(.15 + G.near * .5); if (G.near > .38) Kendali.rumble(.18 + G.near * .14, .32 + G.near * .28, 105); } }
  updFeel(m, runNow);
  if (G.gl > 0) G.gl -= dt; G.flT -= dt; if (G.flT < 0) { G.flT = R(3, 9); G.fd = .5; } G.fd = Math.max(0, (G.fd || 0) - dt); G.fl = 1 - (G.fd > .2 ? .22 : 0) * (opt.soft ? .4 : 1);
  if (!keys.KeyE) G.ek = false;
  Snd.listen({ x: P.x, y: P.y, z: P.z, yaw: P.yaw }); const t = G.hid ? null : aim(targets()); G.kt = -1; if (t && t.hold && keys.KeyE && G.ek) { if (t.kt) G.kt = World.KATUP.findIndex(k => k.x === t.x && k.z === t.z); if (t.gb && G.buka > G.hold) G.hold = G.buka; G.hold += dt / t.hold; G.bt = (G.bt || 0) - dt; if (t.tk && G.bt < 0) { G.bt = 1.1; fx.katup(src(t.x, t.z, { ref: 1.6 }, 1.5)); bising(P.x, P.z, t.tk, 'kerja'); } if (t.gb) G.buka = G.hold; if (G.hold >= 1) { G.hold = 0; G.ek = false; prompt(''); t.f(); return; } } else G.hold = 0; prompt(G.hid ? (m.st === 'buka' && m.h === G.hid && m.buka ? 'Dobrak' : 'Keluar') : t ? t.t : '', G.hold); updOnboarding(); hud(); render();
};
/* suasana pabrik gula tua: derit rangka besi ketel dan desis ritmis pipa uap bertekanan */
const SUARA_BESI = [[-15.5, -11.5, 'besi ketel berderit berat'], [-.5, -.4, 'rangka gilingan berderit'], [15, -11, 'tangki tetes berderit pelan']];
const SUARA_UAP = [[-11.6, -11.8], [0, -9.6], [12, -5.9], [-9.9, -3.2], [19.5, -11]];
function suasanaPabrik() {
  if (G.dead || G.end || G.serah) return;
  G.besiT -= dt;
  if (G.besiT < 0) {
    G.besiT = R(18, 34);
    if (G.m.st !== 'kejar') {
      const p = pick(SUARA_BESI), d = dist(p[0], p[1], P.x, P.z);
      Snd.fx.ketel(src(p[0], p[1], { ref: 5, send: .85 }, 5, 3), .65);
      if (d < 22) cue(p[2], p[0], p[1], 2.4, 0);
    }
  }
  if (G.katup.length > 0 && G.mill <= 0) {
    G.uapT -= dt;
    if (G.uapT < 0) {
      G.uapT = R(10, 17) - G.katup.length * 1.4;
      const p = pick(SUARA_UAP), d = dist(p[0], p[1], P.x, P.z);
      Snd.fx.uapPelan(src(p[0], p[1], { ref: 3.4, send: .65 }, 3, 3.1), .42 + G.katup.length * .12);
      if (d < 13 && G.m.st !== 'kejar') cue('pipa uap mendesis pelan', p[0], p[1], 2, 0);
    }
  }
}
/* bersembunyi terlalu lama: napas memendek, lalu batuk. Selalu ada peringatan lima detik, dan menahan napas menundanya */
function sesak() {
  if (G.hidT < dif().batuk || G.dead) return; G.btT -= dt; if (G.gatal <= 0) { if (G.btT < 0) { G.gatal = 5; cue(`tenggorokanmu gatal. Tahan ${tb('Space')}, atau keluar`, null, null, 4); } return; }
  G.gatal -= dt; if (G.gatal > 0) return; if (G.tahan && G.nap > .3) { G.nap -= .3; G.btT = R(6, 9); return; } G.btT = R(15, 23); const h = G.hid; for (let i = 0; i < 3; i++) { Snd.noise({ f: 620, f2: 300, q: .9, a: .01, d: .2, g: .9, t: i * .26 }); Snd.tone({ type: 'sawtooth', f: 150, f2: 95, d: .16, g: .22, t: i * .26 }); } cue('kamu terbatuk'); const m = G.m, s0 = m.st; Mandor.dengar(h.ex, h.ez, 7, 'batuk'); if (m.st !== s0 && m.st === 'selidik') { const l = 'batuk:' + h.ty; if (!G.log.includes(l)) { G.log.push(l); if (G.log.length > 9) G.log.shift(); } }
}
function serah() { const s = G.serah, m = G.m; s.t += dt; if (dist(s.x, s.z, P.x, P.z) > 1.1 || s.t > 3 && G.sen || keys.ShiftLeft && P.v > 2.5) { G.serah = null; G.sen = false; m.lx = P.x; m.lz = P.z; Mandor.kejar(m); after(2, () => say('Ia belum siap pulang. Absenkan lagi nanti.', 4)); return; } if (m.dist < 1.75) { s.w += dt; if (did('dekat')) { Snd.duck(4); say('Ia menunggu. Ulurkan kartunya.', 4); } if (s.w > 9) { die('ketahuan'); } } }
H.menu = () => { opt.dif = +$('#dif').value; if (G && G.m) Mandor.hentiHum(G.m); clearMile(); const mw = $('#mWarn'); if (mw) mw.className = ''; G = fresh(); World.acak(0); G.listrik = true; G.katup = [0, 1, 2]; if (!amb.drone) { const n = { set() { } }; for (const k of ['drone', 'wind', 'fear', 'hum', 'crickets', 'hiss', 'breath']) amb[k] = n; reset(); amb = {}; } else { reset(); for (const a in amb) amb[a].set(a === 'drone' ? .15 : a === 'wind' ? .12 : 0, .5); } G.katup = []; Object.assign(G.m, { x: -12, z: -2.9, ry: Math.PI / 2, menu: true, dist: 9 }); clearVM(); setOb(''); hudS = ''; $('#info').innerHTML = ''; $('#celah').className = ''; $('#sus').style.opacity = $('#nap').style.opacity = 0; };
Art.make(); W = World.build(); D = W.dyn; boot();
