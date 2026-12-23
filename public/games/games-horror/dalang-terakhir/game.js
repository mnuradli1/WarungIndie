'use strict';
/* Pertunjukan: ketukan, lakon, bayangan liar, minyak lampu, dan penonton di balik kelir. */
const CFG = [{ win: .25, liar: 11, minyak: 1.05, luput: 6.5, noda: 4, cepat: .92 }, { win: .19, liar: 9, minyak: 1.3, luput: 9, noda: 3, cepat: 1 }, { win: .15, liar: 7, minyak: 1.6, luput: 11, noda: 3, cepat: 1.1 }];
const W = 960, HH = 400, LT = 372, SLOT = [92, 232, 728, 868], ARAH = { '>': 'maju', '<': 'mundur', '^': 'angkat', 'v': 'tunduk', '*': 'dhog' };
const PANAH = { '>': 'M4 9h9V4l8 8-8 8v-5H4z', '<': 'M20 9h-9V4l-8 8 8 8v-5h9z', '^': 'M9 20v-9H4l8-8 8 8h-5v9z', 'v': 'M9 4v9H4l8 8 8-8h-5V4z', '*': 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16z' };
let G = null, S = null, cx, wkt = 0, amb = null, fr = 0, lampu = 1, redup = 0, tawaT = 0, bisu = 0, wajah = null, kepala = null, sk = 1, res = 0, sela = 17, pukul = [0, 0, 0, 0], bersama = 0, menatapT = 0;
const Z = () => CFG[G.dif], bab = () => BABAK[LAKON[G.ad].b], beat = () => S.t / S.T, tahap = () => clamp(G.resah / 24 + LAKON[G.ad].b * .45 + (G.ad === 7 ? .8 : 0), 0, 4.99);
const aft = (t, f) => jobs.push({ t: now + t, f });

/* ---------- gamelan ---------- */
const NADA = [1, 1.148, 1.321, 1.513, 1.743], fq = (n, o = 1) => 226 * NADA[((n % 5) + 5) % 5] * o * (1 + (Math.random() - .5) * sumbang());
const sumbang = () => G ? .004 + LAKON[G.ad].b * .012 + G.resah / 100 * .06 : .004;
const GM = {
  saron(n, g = .16, t = 0, o = 2) { const f = fq(n, o); Snd.tone({ f, d: 1.1, g, t }); Snd.tone({ f: f * 2.72, d: .4, g: g * .32, t }); Snd.tone({ f: f * 5.1, d: .1, g: g * .2, t }); },
  bonang(n, g = .07, t = 0) { const f = fq(n, 4); Snd.tone({ type: 'triangle', f, d: .5, g, t }); Snd.tone({ f: f * 1.51, d: .2, g: g * .4, t }); },
  kenong(n, t = 0) { const f = fq(n, 2); Snd.tone({ f, d: 1.7, g: .14, t }); Snd.tone({ f: f * 1.5, d: .7, g: .06, t }); },
  gong(g = .42, t = 0, f = 57) { [[1, 1], [1.02, .7], [2.01, .4], [2.74, .22], [4.1, .1]].forEach(([k, a]) => Snd.tone({ f: f * k, f2: f * k * .985, a: .012, d: 5 / Math.sqrt(k), g: g * a, t })); },
  dung(t = 0, g = .5) { Snd.tone({ f: 118, f2: 62, d: .26, g, t }); Snd.noise({ f: 300, d: .04, g: g * .4, t }); }, tak(t = 0, g = .3) { Snd.noise({ f: 1500, q: 1.5, d: .06, g, t }); Snd.tone({ f: 330, f2: 240, d: .07, g: g * .5, t }); },
  dhog(g = .9) { Snd.noise({ f: 240, q: 1.4, d: .12, g }); Snd.tone({ f: 170, f2: 92, d: .13, g: g * .7 }); Snd.noise({ f: 1900, d: .025, g: g * .4 }); }, kecrek() { for (let i = 0; i < 3; i++) Snd.noise({ type: 'highpass', f: 4200, d: .07, g: .12, t: i * .035 }); }
};
/* satu ketukan dijadwalkan sedikit lebih awal supaya tepat walau gambar tersendat */
function bunyi(b, t) {
  if (bisu > 0 || S.mode === 'akhir') return; const A = bab().bal, bl = Math.floor(b / 8), i = ((b % 8) + 8) % 8, n = A[((bl % 2) + 2) % 2][i], th = tahap(), h = S.T / 2;
  if (b < 0) { i % 2 ? GM.tak(t) : GM.dung(t); return; }
  if (!(th > 3 && Math.random() < .18)) GM.saron(n, .15, t); if (LAKON[G.ad].b && th < 4) GM.saron(n, .05, t + h, 4); GM.bonang(n, .06, t); GM.bonang(n + 1, .045, t + h); if (i === 3) GM.kenong(n, t); if (i === 7) { GM.kenong(n, t); if (bl % 2 || th > 2.5) GM.gong(.4, t, th > 3.4 ? 53.5 : 57); }
  i % 2 ? GM.tak(t, .16) : GM.dung(t, .26); if (i === 5) GM.dung(t + h, .2); if (i === 0 && bl % 2 === 0 && th > .8 && Math.random() < .6) Snd.voice('aaaooo', 392 * NADA[n % 5] / 2, null, { g: .1, step: S.T * .8, breath: .12, fall: 1.02 });
}
function tawa(n = 12, d = 1.6) { tawaT = d; cue('penonton tertawa'); for (let i = 0; i < n; i++) Snd.voice('hahaha', R(90, 260), null, { g: .12, step: .13, t: R(0, .5), breath: .4, max: 5 + Math.random() * 5 | 0 }); }

/* ---------- penggerak wayang ---------- */
const DIAM = { dx: 0, miring: 0, a1: 1.12, b1: .78, a2: 1.92, b2: 1.72, dy: 0 }, GERAK = { '>': { dx: 34, miring: .08, a1: .35, b1: .05, a2: 2.5, b2: 2.3, dy: 0 }, '<': { dx: -34, miring: -.12, a1: 1.8, b1: 1.2, a2: 1.5, b2: .9, dy: 0 }, '^': { dx: 4, miring: -.07, a1: -.95, b1: -1.25, a2: 2.0, b2: 1.8, dy: 0 }, 'v': { dx: 6, miring: .46, a1: 1.05, b1: .35, a2: 1.0, b2: .3, dy: 8 }, '*': { dx: 0, miring: .03, a1: .9, b1: .5, a2: 2.1, b2: 1.9, dy: -7 } };
const buatW = (id, x, s, hadap) => ({ id, x, s, hadap, p: Object.assign({}, DIAM), tj: DIAM, th: 0, k: 12, ph: Math.random() * 9 });
function pose(w, d, lama = .5, k = 12) { w.tj = GERAK[d]; w.th = lama; w.k = k; }
function gerakkan(w) { if ((w.th -= dt) <= 0) w.tj = DIAM; const q = 1 - Math.exp(-dt * (w.th > 0 ? w.k : 5)); for (const i in DIAM) w.p[i] += (w.tj[i] - w.p[i]) * q; }
const bob = () => S && S.mode === 'main' && bisu <= 0 ? -Math.abs(Math.sin(beat() * Math.PI)) * 3 : 0;
function lukisW(g, w, o = {}) { const p = w.p, h = w.hadap; Way.gambar(g, w.id, Object.assign({ x: w.x + p.dx * h * w.s, y: LT + p.dy + (o.dy ?? bob()), s: w.s, hadap: h, miring: p.miring, a1: p.a1 + Math.sin(wkt * 1.4 + w.ph) * .03, b1: p.b1, a2: p.a2, b2: p.b2 }, o)); }

/* ---------- adegan ---------- */
function adegan(i) {
  G.ad = i; simpan(); const a = LAKON[i], T = 60 / (BABAK[a.b].bpm * Z().cepat); S = { t: -4 * T, T, mode: 'kartu', kt: 0, li: -1, by: -5, L: a.l.map(urai), liar: [], jl: [], kunci: 0, mt: 0, lp: 0, fl: 0, bersih: 1, rasuk: null };
  S.ev = S.L.flatMap((l, j) => l.ev.map(e => Object.assign(e, { t: (j * 8 + e.b - 1) * T, j }))); if (G.dif === 0) S.ev = S.ev.filter((e, k) => { const p = S.ev[k - 1]; if (p && !e.f && !p.f && e.j === p.j && e.b - p.b === 1) { e.st = 9; return false; } return true; });
  S.w = buatW(a.main, a.lawan ? 390 : 470, .94, 1); S.v = a.lawan ? buatW(a.lawan, 575, .94, -1) : null; S.sisi = a.sisi.map((id, k) => buatW(id, SLOT[k], .6, k < 2 ? 1 : -1));
  /* bayangan liar datang pada baris yang acak, tidak pernah dua sekaligus */
  const n = a.liar, L = a.l.length, st = Math.max(1, (L - 1) / Math.max(1, n)); for (let k = 0; k < n; k++) S.jl.push(((1 + k * st + R(0, st * .45)) * 8 + R(0, 3)) * T); lirik(-1); hudUI();
  const t = TOKOH[a.main], br = i % 3 === 0 ? BABAK[a.b].n + ', ' + BABAK[a.b].w : ''; kartu(a.j, (br ? br + '\n\n' : '') + `Kamu memainkan ${t.n}.\n${t.p}`, 'Tekan apa saja untuk memulai. Gamelan tidak menunggu lama.', 11, () => { S.mode = 'main'; GM.kecrek(); });
  if (i % 3 === 0) GM.gong(.5); Snd.voice('oooo', 130, null, { g: .16, step: .9, breath: .1 });
}
let KT = null;
function kartu(j, isi, k, t, done) { KT = { t, a: 0, done }; $('#kartu h2').textContent = j; $('#kartu .ki').textContent = isi; $('#kartu .kc').textContent = k; show('#kartu', true); show('#hud', false); }
function tutupKartu() { const d = KT.done; KT = null; show('#kartu', false); show('#hud', true); d(); }
function selesaiAdegan() {
  const i = G.ad; S.mode = 'antar'; bisu = 0; GM.gong(.5); const dpt = S.bersih && i > 0 && G.lembar.length < 3; if (dpt) G.lembar.push(i);
  G.resah = Math.max(DASAR[Math.min(8, i + 1)], G.resah - 10); if (G.noda && (S.bersih || i % 3 === 2)) { G.noda--; aft(.8, () => cue('rasa dingin di tanganmu berkurang')); } G.minyak = Math.min(100, G.minyak + 18); const lanjut = () => adegan(i + 1);
  const isi = () => dpt ? kartu('Dari dalam kotak wayang', LEMBAR[G.lembar.length - 1], 'Tekan apa saja', 16, lanjut) : lanjut(); aft(1.6, () => i === 5 ? diam(isi) : isi());
}
/* dua kepala: jangan sentuh apa pun */
function diam(done) { S.mode = 'diam'; show('#hud', true); lirik(-2); $('#lirik').textContent = 'Jeda pathet. Gamelan berhenti sendiri.'; $('#lirik2').textContent = 'Jangan bergerak sampai lampunya terang lagi.'; Snd.duck(12); bisu = 12; kepala = { t: 0, L: 10.5, done, gagal: 0 }; }

/* ---------- penilaian ---------- */
const saat = () => S.t - opt.geser / 1000 + (GAME.henti ? 0 : clamp((performance.now() - fr) / 1000, 0, .05)), lebar = () => Z().win * (opt.longgar ? 1.45 : 1);
/* makin dekat subuh penonton makin sulit ditenangkan */
const DASAR = [0, 4, 8, 14, 20, 26, 34, 42, 46], naik = n => { G.resah = clamp(G.resah + n, Math.min(G.resah, DASAR[G.ad]), 100); };
function tekan(d) {
  if (KT) { if (KT.a > .6) tutupKartu(); return; } if (!S) return; if (S.mode === 'diam') return kepala && !kepala.gagal && kepala.t > 1.2 && gagalDiam(); if (S.mode !== "main" || S.tahan > 0) return; if (S.pilih) { if (d === '<') putus('tancep'); if (d === '>') putus('pulang'); return; }
  S.idle = 0; if (S.rasuk) { if (d === '*') { S.rasuk.n++; GM.dhog(.7); if (S.rasuk.n >= S.rasuk.butuh) lepas(); } return; } if (S.kunci > 0) return;
  const t = saat(), w = lebar(); let b = null, m = w; for (const e of S.ev) if (!e.st) { const q = Math.abs(e.t - t); if (q < m) { m = q; b = e; } }
  pose(S.w, d, S.T * .9, 16); d === '*' ? GM.dhog() : GM.kecrek();
  if (!b) { S.liarT = (S.liarT || 0) + 1; naik(S.liarT > 3 ? 2 : .8); return; }
  if (b.d !== d) { if (b.f) { naik(1); return; } b.st = 2; luput(b); return; }
  if (b.f) { b.st = 2; ikut(b); return; } b.st = 1; G.tepat++; S.mt = 0; naik(-1); tandai(b); if (m < w * .4) naik(-.5);
}
function luput(e) { S.mt++; S.lp++; S.bersih = S.lp <= 2 ? S.bersih : 0; G.luput++; naik(Z().luput); tandai(e); GM.saron(Math.random() * 5 | 0, .12, 0, 1.06); if (S.mt === 4) cue('gamelan mulai ragu, penonton bergeser maju'); if (S.mt >= 9) henti(); }
function ikut(e) { G.ikut++; S.bersih = 0; naik(9); tandai(e); Snd.duck(1.6); redup = .55; Snd.gong(61, .3, false); cue('penonton menarik napas bersamaan'); menatapT = 2.4; if (G.ikut % 2 === 0) noda('kamu mengucapkan kata mereka'); }
function noda(t) { G.noda++; hudUI(); if (G.noda >= Z().noda) return tamatNanti('digerakkan'); cue(t); aft(.9, () => { if (!S || S.mode !== 'main' || S.pilih) return; const n = S.t; S.rasuk = { n: 0, butuh: [5, 7, 8][G.dif], t: S.T * 8 }; for (const e of S.ev) if (!e.st && e.t > n && e.t < n + S.T * 9) { e.st = 9; tandai(e); } Snd.fx.creak(null); $('#lirik2').innerHTML = ''; }); }
function lepas() { S.rasuk = null; cue('tanganmu kembali menjadi milikmu'); naik(-4); lirik(S.li); }
function kayon(k) {
  if (KT || !S || S.mode !== 'main' || S.pilih || pukul[k] > 0) return; pukul[k] = 1.3; GM.dhog(1); GM.tak(.05, .5); if (opt.shake) goyang(); const l = S.liar.find(x => x.k === k);
  if (l) { l.mati = 1; G.segel++; naik(-5); Snd.noise({ f: 1400, f2: 300, d: .7, g: .4 }); Snd.voice('aaa', 210, null, { g: .28, step: .2, fall: .5, breath: .8 }); cue('sesuatu tersentak di balik kayon'); S.liar = S.liar.filter(x => x !== l); } else { naik(8); S.bersih = 0; cue('penonton mendesis: wayang itu tidak bersalah'); Snd.noise({ type: 'highpass', f: 3000, a: .2, d: 1.2, g: .2 }); }
}
function isiMinyak() { if (KT || !S || S.mode !== 'main' || S.kunci > 0 || S.pilih) return; S.kunci = S.T * .9; G.minyak = Math.min(100, G.minyak + 27); Snd.noise({ f: 700, f2: 1500, a: .05, d: .4, g: .2 }); S.idle = 0; }
function henti() { if (S.mode === 'akhir') return; cue('gamelan berhenti'); tamatNanti('senyap'); }
function gagalDiam() { kepala.gagal = 1; wajah = { t: 0, L: opt.soft ? .9 : 1.2, k: .6 }; teriak(); naik(24); if (G.resah >= 100) return tamatNanti('robek'); }
const teriak = () => { Snd.fx.scream(opt.soft ? .3 : 1); goyang(); }, goyang = () => { if (!opt.shake || opt.soft) return; const c = $('#cv'); c.classList.remove('goyang'); void c.offsetWidth; c.classList.add('goyang'); };

/* ---------- akhir ---------- */
function mintaPilih() { S.pilih = { t: 26 }; bisu = 0; const ok = G.lembar.length >= 2, [a, b] = $$('#pilih button'); a.textContent = '← Jaka Wening menikam Kala Murka'; b.textContent = ok ? '→ Jaka Wening memberikan nyala itu kepada mereka' : '→ (tulisan di sobekan ini tidak lengkap)'; b.disabled = !ok; show('#pilih', true); lirik(-2); $('#lirik').textContent = 'Halaman terakhir ada dua. Yang satu ditulis dengan tinta lebih baru.'; $('#lirik2').textContent = 'Penonton menunggu.'; if (H.kb) a.focus(); }
function putus(p) {
  if (!S.pilih || p === 'pulang' && G.lembar.length < 2) return; show('#pilih', false); if (document.activeElement) document.activeElement.blur(); S.pilih = null; S.mode = 'akhir'; Snd.duck(6);
  if (p === 'pulang') { pose(S.w, '^', 9, 3); S.nyala = .01; GM.gong(.5); for (let i = 0; i < 8; i++) aft(1 + i * .8, () => GM.saron([1, 2, 1, 0, 3, 2, 1, 0][i], .12)); aft(9, () => tamat('pulang')); }
  else { pose(S.w, '>', 3, 18); GM.gong(.6); aft(.3, () => { S.v.jatuh = .01; Snd.voice('aaaaa', 80, null, { g: .5, step: .3, fall: .7 }); }); const g = G.noda >= 2 || G.ikut >= 4; aft(4.5, () => { if (g) { S.w.tj = DIAM; menatapT = 9; cue('tepuk tangan, lambat, semuanya bersamaan'); for (let i = 0; i < 6; i++) aft(i * .7, () => Snd.noise({ f: 1100, d: .09, g: .7 })); } }); aft(g ? 9.5 : 6.5, () => tamat(g ? 'pengganti' : 'tancep')); }
}
function tamatNanti(id) {
  if (S.mode === 'akhir') return; S.mode = 'akhir'; S.rasuk = null; show('#henti', false); show('#pilih', false); jobs = []; bisu = 99; Snd.duck(8);
  if (id === 'padam') { cue('lampu padam'); aft(3.2, () => { wajah = { t: 0, L: 1.3, k: 1 }; teriak(); }); aft(4.6, () => tamat(id)); }
  else if (id === 'senyap') { S.berdiri = .01; aft(1.6, () => cue('ratusan orang berdiri bersamaan')); aft(5, () => { wajah = { t: 0, L: 1.3, k: 1 }; teriak(); }); aft(6.4, () => tamat(id)); }
  else if (id === 'digerakkan') { cue('tanganmu terangkat sendiri'); S.tarik = 1; aft(4, () => { wajah = { t: 0, L: 1.2, k: 1 }; teriak(); }); aft(5.4, () => tamat(id)); }
  else { cue('kain kelir robek'); S.sobek = .01; Snd.noise({ f: 2600, f2: 900, a: .3, d: 1.8, g: .5 }); aft(2.2, () => { wajah = { t: 0, L: 1.3, k: 1 }; teriak(); }); aft(3.6, () => tamat(id)); }
}
function tamat(id) {
  const A = store.get('akhir', []); if (!A.includes(id)) { A.push(id); store.set('akhir', A); } const sv = store.get('save', null), ulang = sv && ['robek', 'padam', 'digerakkan', 'senyap'].includes(id); if (ulang) { sv.resah = Math.min(sv.resah, DASAR[sv.ad] + 8); sv.noda = Math.min(sv.noda, 1); sv.minyak = Math.max(sv.minyak, 80); store.set('save', sv); } else store.del('save'); H.hasil = id; const g = G, n = g.tepat + g.luput; henti0(); toMenu(); $('#pEnd h2').textContent = AKHIR[id][0]; $('#pEnd p').textContent = AKHIR[id][1]; $('#pEnd p.warn').textContent = `Gerak tepat: ${g.tepat} dari ${n}. Kata palsu yang kamu ikuti: ${g.ikut}. Bayangan yang kamu segel: ${g.segel}. Sobekan catatan: ${g.lembar.length} dari 3. Akhir ditemukan: ${A.length} dari 7.` + (ulang ? ` Kamu bisa mengulang dari adegan “${LAKON[sv.ad].j}” lewat menu.` : ''); tab('pEnd'); GM.gong(.4, 0, id === 'pulang' ? 76 : 50);
}
function henti0() { KT = kepala = wajah = null; S = null; bisu = 0; for (const i of ['#kartu', '#hud', '#henti', '#pilih', '#jd']) show(i, false); if (amb) for (const k in amb) amb[k].set(0, 1); }
const simpan = () => store.set('save', G);

/* ---------- lirik dan bilah ---------- */
const B = $('#bilah'), svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PANAH[d]}"/></svg>`; for (let i = 0; i < 8; i++) B.append(document.createElement('div'));
/* menjelang subuh kata palsu tampak sama dengan yang asli, kecuali pada tingkat Santai */
const tampak = e => e.f && (LAKON[G.ad].b < 2 || G.dif === 0);
function isiBaris(el, l) { el.innerHTML = ''; if (!l) return; for (const p of l.pot) { if (typeof p === 'string') { el.append(p); continue; } const b = document.createElement('b'); b.textContent = p.w; if (tampak(p)) b.className = 'f'; if (el.id === 'lirik') p.el = b; el.append(b); } }
function lirik(i) { S.li = i; const l = S.L[i], n = S.L[i + 1]; if (i > -2) { isiBaris($('#lirik'), l || null); isiBaris($('#lirik2'), n || null); } const c = B.children; for (let k = 0; k < 8; k++) { c[k].className = ''; c[k].innerHTML = ''; } if (l) for (const e of l.ev) { if (e.st === 9) continue; const d = c[e.b - 1]; d.innerHTML = svg(e.d); d.className = 'p' + (tampak(e) ? ' f' : ''); e.bl = d; if (e.st) tandai(e); } S.kini = -1; }
function tandai(e) { const k = e.st === 1 ? 'ok' : e.st === 2 ? 'no' : e.st === 3 ? 'ok' : ''; if (e.st === 9) { if (e.bl && e.j === S.li) e.bl.innerHTML = ''; return; } if (e.el) { e.el.classList.remove('ok', 'no'); k && e.el.classList.add(k); } if (e.bl && e.j === S.li) k && e.bl.classList.add(k); }
let hT = 0;
function hudUI() { if (!G) return; $('#minyak u').style.transform = `scaleX(${(G.minyak / 100).toFixed(2)})`; $('#minyak').classList.toggle('rendah', G.minyak < 30); $('#minyak').style.opacity = S && S.kunci > 0 ? .5 : 1; const n = Z().noda, t = ['Tanganmu milikmu', 'Tanganmu dingin', 'Tanganmu bergerak sendiri', 'Tanganmu hampir lepas'][Math.min(3, G.noda)] + (G.noda ? ` (${G.noda} dari ${n})` : ''); if ($('#noda').textContent !== t) $('#noda').textContent = t; }

/* ---------- kejadian naskah ---------- */
const KJ = {
  '1:3'() { bersama = 9; cue('jangkrik berhenti'); }, '2:7'() { tawa(14, 2); }, '3:3'() { redup = .5; }, '3:7'() { bisu = S.T * 3; cue('gamelan hilang tiga ketukan. teruskan'); },
  '4:1'() { bersama = 30; }, '4:2'() { tawa(16, 2.2); }, '4:4'() { bisu = S.T * 7; cue('senyap'); menatapT = 4; }, '4:6'() { tawa(22, 4.5); }, '5:3'() { Snd.fx.knock(null, 3, S.T); }, '5:6'() { menatapT = 5; redup = .4; },
  '6:7'() { S.tgn = 6; Snd.voice('aaaeee', 180, null, { whisper: true, breath: 1.2, step: .3, g: .5 }); }, '7:1'() { menatapT = 99; }, '7:3'() { show('#henti', true); cue('suara gurumu, dari tikar: berhenti saja'); Snd.voice('sudah berhenti saja', 88, null, { g: .3, step: .2, breath: .6 }); }, '7:6'() { show('#henti', false); bisu = S.T * 6; }, '8:3'() { for (const b of [2, 3, 5, 6]) aft(b * S.T, () => Snd.fx.knock(null, 1)); }
};

/* ---------- gambar ---------- */
let LK = null, KP = null, TG = null;
function siap() {
  const c = Way.cvs(W, HH), g = c.getContext('2d'), q = g.createRadialGradient(480, 110, 20, 480, 170, 620); q.addColorStop(0, '#ffe3a6'); q.addColorStop(.22, '#f4bf6c'); q.addColorStop(.5, '#cf8436'); q.addColorStop(.8, '#6e3512'); q.addColorStop(1, '#2c1207'); g.fillStyle = q; g.fillRect(0, 0, W, HH);
  g.globalAlpha = .05; g.fillStyle = '#4a2208'; for (let x = 0; x < W; x += 3) g.fillRect(x, 0, 1, HH); for (let y = 0; y < HH; y += 3) g.fillRect(0, y, W, 1); g.globalAlpha = .1; for (const x of [250, 706]) g.fillRect(x, 0, 2, HH); for (let i = 0; i < 26; i++) { g.globalAlpha = .035; g.beginPath(); g.ellipse(Math.random() * W, Math.random() * HH, R(20, 90), R(6, 30), R(0, 3), 0, 7); g.fill(); } g.globalAlpha = 1;
  g.fillStyle = '#5e160d'; g.fillRect(0, 0, W, 13); g.fillStyle = '#b98431'; g.fillRect(0, 13, W, 2); g.fillStyle = '#7a4a14'; for (let x = 8; x < W; x += 24) { g.beginPath(); g.moveTo(x, 11); g.lineTo(x + 6, 3); g.lineTo(x + 12, 11); g.fill(); } g.fillStyle = '#2a0e07'; g.fillRect(0, 0, 14, HH); g.fillRect(W - 14, 0, 14, HH);
  const d = g.createLinearGradient(0, LT, 0, HH); d.addColorStop(0, '#5a6b2e'); d.addColorStop(.25, '#8a8a45'); d.addColorStop(.6, '#48461e'); d.addColorStop(1, '#17120a'); g.fillStyle = d; g.fillRect(0, LT, W, HH - LT); g.strokeStyle = '#2c2a1260'; for (let x = 30; x < W; x += 74) { g.beginPath(); g.ellipse(x, LT + 14, 9, 16, .3, -1.5, 1.5); g.stroke(); } LK = c;
  /* kepala penonton: 0-3 biasa, 4 memanjang, 5 menatap */
  KP = [0, 1, 2, 3, 4, 5].map(k => { const c = Way.cvs(150, 230), g = c.getContext('2d'); try { g.filter = 'blur(1.6px)'; } catch (e) { } g.fillStyle = '#1b0b04'; const y = k === 4 ? 62 : 100; Way.isi(g, [[8, 236], [14, 172], [48, 150], [102, 150], [136, 172], [142, 236]]); g.fillRect(62, y, 26, 160 - y); g.beginPath(); g.ellipse(75, y, k === 4 ? 24 : 29, k === 4 ? 40 : 36, 0, 0, 7); g.fill(); if (k === 0) { Way.isi(g, [[45, y - 6], [48, y - 40], [75, y - 48], [102, y - 40], [105, y - 6]]); } if (k === 1) { Way.isi(g, [[44, y - 4], [52, y - 36], [78, y - 42], [104, y - 28], [112, y - 2], [100, y - 14]]); } if (k === 2) { g.beginPath(); g.arc(75, y - 42, 15, 0, 7); g.fill(); } if (k === 3) { Way.isi(g, [[42, y + 40], [40, y - 20], [75, y - 46], [110, y - 20], [108, y + 40]]); } g.globalCompositeOperation = 'destination-out'; if (k > 3) for (const q of [-1, 1]) { g.beginPath(); g.arc(75 + q * 11, y - 4, k === 5 ? 4.6 : 3.6, 0, 7); g.fill(); } if (k === 5) { g.beginPath(); g.ellipse(75, y + 17, 10, 3, 0, 0, 7); g.fill(); } return c; });
  TG = Way.cvs(90, 130); { const g = TG.getContext('2d'); g.strokeStyle = g.fillStyle = '#1b0b04'; g.lineCap = 'round'; g.beginPath(); g.ellipse(45, 84, 17, 21, 0, 0, 7); g.fill(); [[-15, 26, 7], [-6, 10, 7], [5, 8, 7], [15, 18, 6]].forEach(([x, y, w]) => { g.lineWidth = w; g.beginPath(); g.moveTo(45 + x * .7, 76); g.lineTo(45 + x * 1.35, y); g.stroke(); }); g.lineWidth = 8; g.beginPath(); g.moveTo(32, 92); g.lineTo(12, 66); g.stroke(); g.lineWidth = 17; g.beginPath(); g.moveTo(45, 96); g.lineTo(47, 150); g.stroke(); }
}
function penonton(g, th) {
  const n = 9 + (th | 0) * 2, bt = S ? beat() : wkt, dkt = th >= 3 ? 1.25 : 1, up = S && S.berdiri ? Math.min(1, S.berdiri) : 0; if (S && S.berdiri) S.berdiri += dt * .5;
  for (let i = 0; i < n; i++) {
    if (S && S.nyala && i / n < (S.nyala - 1.5) / 8) continue; const f = Math.sin(i * 12.9) * .5 + .5, sama = bersama > 0 || th >= 1.4, x = 40 + (i + .5) * 880 / n + (f - .5) * 26, a = Math.sin((sama ? bt * .5 : wkt * .5 + i * 2.1) * Math.PI) * (sama ? 5 : 2), lt = tawaT > 0 ? Math.abs(Math.sin(wkt * 8 + i)) * 5 : 0;
    const tp = menatapT > 0 || th >= 2.4 && (i * 7) % 5 < th ? 5 : th >= 1.9 && i % 4 === 1 ? 4 : i % 4, s = (.5 + f * .1) * dkt * (1 + up * .35); g.save(); g.globalAlpha = Math.min(.62, .24 + th * .055 + up * .2); g.translate(x + a, LT + 18 - lt - th * 6 - up * 74); g.rotate(sama && th > 1 ? Math.sin(bt * .5 * Math.PI) * .05 : 0); g.scale(s, s * (tp === 4 ? 1.12 : 1)); if (up) { g.drawImage(KP[tp], 0, 0, 150, 196, -75, -190, 150, 196); g.drawImage(KP[tp], 0, 196, 150, 30, -75, 6, 150, 190); } else g.drawImage(KP[tp], -75, -190); g.restore();
  }
  const m = S && S.tgn > 0 ? 7 : th >= 3.2 ? 2 + (th - 3.2) * 4 | 0 : 0; for (let i = 0; i < m; i++) { const x = 70 + (i * 337 + 90) % 820, y = 330 - (i * 71 % 150) - Math.sin(wkt * .6 + i) * 6; g.save(); g.globalAlpha = .55; g.translate(x, y); g.rotate(Math.sin(i * 4) * .3); g.scale(.62, .62); g.drawImage(TG, -45, -60); g.restore(); }
}
function lukis() {
  const g = cx; g.setTransform(sk, 0, 0, sk, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(LK, 0, 0); const th = G && S ? tahap() : .3; if (S || H.hasil !== 'pulang' || $('#pEnd').hidden) lapisPenonton(g, th);
  if (S && S.w && !kepala) {
    S.sisi.forEach((w, k) => { const l = S.liar.find(x => x.k === k); if (!l) lukisW(g, w, { alfa: .8 }); });
    if (S.v) { if (S.v.jatuh) { S.v.jatuh = Math.min(1, S.v.jatuh + dt * .8); lukisW(g, S.v, { miring: -1.45 * S.v.jatuh * S.v.jatuh, dy: S.v.jatuh * 6, y: LT + 6, x: S.v.x + 60 * S.v.jatuh }); } else lukisW(g, S.v); }
    lukisW(g, S.w, S.tarik ? { a1: -1.4 + Math.sin(wkt * 5) * .2, b1: -1.7, a2: -1.8, b2: -1.4, tatap: 1, dy: -26 + Math.sin(wkt * 3) * 4 } : S.rasuk ? { tatap: 1 } : {});
    for (const l of S.liar) { const w = S.sisi[l.k], u = l.t / l.L, mj = clamp((u - .45) / .55, 0, 1), tp = l.jn, q = Math.sin(l.t * 2.3 + Math.sin(l.t * 1.1) * 2); Way.gambar(g, w.id, { x: lerp(w.x, S.w.x + (w.x < 480 ? -70 : 70), mj * mj), y: LT - (tp === 2 ? Math.min(26, l.t * 7) : 0), s: w.s * (tp === 3 ? 1 + u * .55 : 1 + mj * .35), hadap: w.hadap, miring: tp === 0 ? q * .12 : mj * .2, a1: tp === 0 ? .2 + q * 1.1 : lerp(1.12, -.1, mj), b1: tp === 0 ? -.2 + q * 1.4 : lerp(.78, -.2, mj), a2: tp === 0 ? 2 - q * .7 : 1.92, b2: tp === 0 ? 1.8 - q : 1.72, tatap: tp === 1 && l.t > .5, gapit: tp === 2 ? 0 : 1, alfa: .97 }); }
    for (let k = 0; k < 4; k++) { if (pukul[k] > 0) { const u = 1.3 - pukul[k], y = u < .13 ? lerp(-380, 0, u / .13) : 0; g.globalAlpha = clamp(pukul[k] * 3, 0, .96); g.drawImage(Way.kayon(), SLOT[k] - 84, LT - 262 + y, 168, 266); g.globalAlpha = 1; } }
  }
  if (S && S.nyala) { S.nyala += dt; g.fillStyle = '#ffdf9a'; for (let i = 0; i < 12; i++) { const u = S.nyala - 1.2 - i * .55; if (u < 0) continue; g.globalAlpha = clamp(u, 0, 1) * clamp(5 - u, 0, 1); const x = 60 + i * 76, y = 300 - u * 13; g.beginPath(); g.ellipse(x, y, 4, 7, 0, 0, 7); g.fill(); g.globalAlpha *= .25; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); } g.globalAlpha = 1; }
  if (kepala) { const k = kepala, u = k.t / k.L, q = 480; g.fillStyle = '#120703'; Way.isi(g, [[q - 210, 402], [q - 180, 320], [q - 60, 284], [q + 60, 284], [q + 180, 320], [q + 210, 402]]); g.beginPath(); g.ellipse(q, 222, 58, 74, 0, 0, 7); g.fill(); Way.isi(g, [[q - 62, 208], [q - 56, 146], [q, 130], [q + 56, 146], [q + 62, 208]]); if (u > .22) { const a = clamp((u - .22) / .55, 0, 1), y = lerp(300, 118, a), x = q + lerp(80, 128, a); g.lineWidth = 26; g.strokeStyle = '#120703'; g.lineCap = 'round'; g.beginPath(); g.moveTo(q + 150, 400); g.quadraticCurveTo(q + 215, 300, x, y + 66 + a * 16); g.stroke(); muka(x, y, 40 + a * 10, 1); } }
  /* nyala blencong dan gelap */
  const L = clamp(lampu, 0, 1), gl = clamp(.86 - L * .86 + redup * .6, 0, .97); if (gl > .01) { g.globalAlpha = gl; g.fillStyle = '#080302'; g.fillRect(0, 0, W, HH); g.globalAlpha = 1; }
  if (S && S.sobek) { S.sobek += dt * .6; g.fillStyle = '#020101'; const h = Math.min(1, S.sobek) * 350; g.beginPath(); g.moveTo(480, LT); for (let i = 0; i <= 8; i++) g.lineTo(480 - (1 - i / 8) * 95 * Math.min(1, S.sobek) + (i % 2) * 9, LT - h * i / 8); for (let i = 8; i >= 0; i--) g.lineTo(480 + (1 - i / 8) * 95 * Math.min(1, S.sobek) - (i % 2) * 7, LT - h * i / 8); g.fill(); }
  const ap = .8 + .2 * L, fy = 26; g.fillStyle = '#2b1a0a'; Way.isi(g, [[440, 8], [448, 24], [480, 32], [512, 24], [520, 8], [500, 4], [460, 4]]); if (L > .02) { g.globalAlpha = L; g.fillStyle = '#ffce6b'; g.beginPath(); g.moveTo(470, fy); g.quadraticCurveTo(468, fy + 14, 480 + Math.sin(wkt * 3.1) * 3, fy + 12 + 24 * ap * L); g.quadraticCurveTo(492, fy + 14, 490, fy); g.fill(); g.fillStyle = '#fff4d0'; g.beginPath(); g.ellipse(480, fy + 6, 5, 8 * L, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  if (S && S.mode === 'main') { const kc = g.canvas.clientWidth < 600; g.font = kc ? '30px Georgia,serif' : '15px Georgia,serif'; g.textAlign = 'center'; for (let k = 0; k < 4; k++) { const ada = G.dif === 0 && S.liar.some(l => l.k === k); g.fillStyle = ada ? '#ff7d5c' : '#e9d5a0'; g.globalAlpha = ada ? 1 : .65; g.fillText(k + 1, SLOT[k], HH - (kc ? 3 : 8)); } g.globalAlpha = 1; }
  if (wajah) { const u = clamp(wajah.t / .3, 0, 1); g.globalAlpha = 1; g.fillStyle = 'rgba(8,2,1,' + (.55 + .35 * wajah.k) + ')'; g.fillRect(0, 0, W, HH); if (!opt.soft) g.fillStyle = '#b34a1c', g.fillRect(0, 0, W, HH); muka(480, 190 + u * 6, opt.soft ? 88 : 96 + u * 62 + wajah.t * 12, 1, opt.soft); }
}
/* muka besar digambar terpisah supaya lubang mata tidak melubangi kelir */
let MK = null; function muka(x, y, r, a) { if (!MK) MK = Way.cvs(480, 480); const m = MK.getContext('2d'), s = 1.7; m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, 480, 480); Way.muka(m, 240, 200, 100); cx.globalAlpha = a; const q = r / 100; cx.drawImage(MK, x - 240 * q, y - 200 * q, 480 * q, 480 * q); cx.globalAlpha = 1; }

/* di PC lemah penonton digambar kecil dan disegarkan tiap tiga bingkai */
let PL = null, pn = 0, gn = 0;
function lapisPenonton(g, th) {
  if (!res && opt.q !== 'ringan') return penonton(g, th); if (!PL) PL = Way.cvs(W / 2, HH / 2); const d = dt;
  if (pn++ % 3 === 0) { const m = PL.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, W / 2, HH / 2); m.setTransform(.5, 0, 0, .5, 0, 0); dt = d * 3; penonton(m, th); dt = d; } g.drawImage(PL, 0, 0, W, HH);
}

/* ---------- putaran ---------- */
function main() {
  if (S.tahan > 0) { S.tahan -= dt; return; }
  const T = S.T, a = LAKON[G.ad]; S.t += dt; const b = S.t / T; const nb = Math.floor(b + .12 / T); while (S.by < nb) { S.by++; bunyi(S.by, Math.max(0, S.by * T - S.t)); if (S.by >= 0 && S.v && S.by % 4 === 2 && !S.pilih) pose(S.v, pick(['>', '<', '^', '*']), T * 1.2, 9); }
  if (S.pilih) { S.pilih.t -= dt; if (S.pilih.t <= 0) { show('#pilih', false); S.pilih = null; henti(); } return; }
  const li = Math.floor(b / 8); if (li !== S.li && b >= 0) { if (li >= a.l.length) { if (G.ad === 8) { S.t = S.t % (T * 8); S.by = Math.floor(S.t / T); mintaPilih(); } else selesaiAdegan(); return; } lirik(li); const f = KJ[G.ad + ':' + li]; f && f(); }
  else if (b < 0 && S.li !== -1) lirik(-1); if (b < 0 && b > -3.9 && !S.pra) { S.pra = 1; isiBaris($('#lirik2'), S.L[0]); }
  if (b >= 0) { const k = Math.floor(b % 8); if (k !== S.kini) { const c = B.children; S.kini >= 0 && c[S.kini].classList.remove('kini'); c[k].classList.add('kini'); S.kini = k; } }
  const t = S.t - opt.geser / 1000, w = lebar(); for (const e of S.ev) { if (e.st || e.t > t - w) continue; if (e.f) { e.st = 3; G.tolak++; naik(-2.5); tandai(e); } else { e.st = 2; luput(e); if (!S || S.mode !== 'main') return; } }
  if (S.rasuk) { const r = S.rasuk; r.t -= dt; $('#lirik').textContent = 'Wayangmu bergerak sendiri. Rebut: ketuk dhog!'; $('#lirik2').textContent = '● '.repeat(r.n) + '○ '.repeat(Math.max(0, r.butuh - r.n)); if (Math.random() < dt * 4) pose(S.w, pick(['>', '<', '^', 'v']), .5, 7); if (r.t <= 0) { S.rasuk = null; naik(8); G.noda++; hudUI(); lirik(S.li); if (G.noda >= Z().noda) return tamatNanti('digerakkan'); cue('sebagian tanganmu tidak kembali'); } }
  /* bayangan liar */
  if (S.jl.length && S.t > S.jl[0] && !S.liar.length && !S.rasuk) { S.jl.shift(); let k; do k = Math.random() * 4 | 0; while (k === S.lk || pukul[k] > 0); S.lk = k; let jn = [0, 1, 0, 2, 3, 1][(G.urut = (G.urut || 0) + 1) % 6]; if (G.ad === 1) jn = 0; S.liar.push({ k, jn, t: 0, L: Z().liar * T }); if (G.dif < 2) cue(G.ad === 1 ? `satu wayang bergerak sendiri. tancapkan kayon di atasnya (1 sampai 4)` : 'satu bayangan bukan milikmu', 3.4); Snd.duck(.8); Snd.voice('hhh', 70, null, { whisper: true, breath: .8, step: .5, g: .3 }); }
  for (const l of S.liar) { l.t += dt; if (l.t > l.L * .6 && !l.p) { l.p = 1; Snd.fx.creak(null); cue('bayangan itu mendekati wayangmu'); } if (l.t >= l.L) { S.liar = []; naik(12); S.bersih = 0; redup = .6; Snd.fx.sting(opt.soft ? .3 : .9); noda('bayangan itu masuk ke wayangmu'); if (!S || S.mode !== 'main') return; } }
  S.kunci = Math.max(0, S.kunci - dt); if (S.tgn > 0) S.tgn -= dt; G.minyak = Math.max(0, G.minyak - dt * Z().minyak); if (G.minyak < 25 && !S.wm) { S.wm = 1; cue('api blencong mengecil: tambah minyak'); } if (G.minyak > 40) S.wm = 0;
  if (G.minyak <= 0) return tamatNanti('padam'); if (G.resah >= 100) return tamatNanti('robek'); if (G.resah > 70 && !S.wr) { S.wr = 1; cue('kain kelir menonjol ke arahmu'); } if (G.resah < 55) S.wr = 0;
}
H.frame = () => {
  const lalu = fr; fr = performance.now(); sela = lerp(sela, Math.min(120, fr - lalu), .04); wkt += dt; const pl = mode === 'play' && G;
  if (pl) {
    now += dt; runJobs(); if (mode !== 'play') return; if (KT) { KT.a += dt; KT.t -= dt; if (KT.t <= 0) tutupKartu(); } else if (S && S.mode === 'main') main(); if (mode !== 'play') return;
    if (kepala) { kepala.t += dt; const k = kepala; if (!k.b1 && k.t > 2.6) { k.b1 = 1; cue('itu bayangan kepalamu. yang di sebelahnya bukan'); Snd.voice('haaa', 58, null, { whisper: true, breath: 1.3, step: 1.1, g: .7 }); } if (!k.b2 && k.t > 6) { k.b2 = 1; Snd.fx.heart(.6); aft(1, () => Snd.fx.heart(.6)); aft(2, () => Snd.fx.heart(.6)); } if (k.gagal ? !wajah : k.t > k.L) { const d = k.done; kepala = null; bisu = 0; cue(k.gagal ? 'penonton puas melihatmu kaget' : 'ia turun lagi'); if (!k.gagal) naik(-15); S.mode = 'antar'; aft(1.8, d); } }
    if (S) { for (const w of [S.w, S.v, ...S.sisi]) w && gerakkan(w); } if (wajah && (wajah.t += dt) > wajah.L) wajah = null; for (let i = 0; i < 4; i++) pukul[i] = Math.max(0, pukul[i] - dt); bisu = Math.max(0, bisu - dt); tawaT = Math.max(0, tawaT - dt); bersama = Math.max(0, bersama - dt); menatapT = Math.max(0, menatapT - dt);
    if (amb && S) { const th = tahap(); amb.jangkrik.set(G.ad < 1 ? .5 : .1); amb.angin.set(.1); amb.takut.set(S.mode === 'diam' ? .1 : th > 3 ? (th - 3) * .06 : 0); amb.dengung.set(.04 + th * .035); } if ((hT -= dt) < 0) { hT = .2; hudUI(); }
  }
  redup = Math.max(0, redup - dt * .5); const m = G && S ? (S.mode === 'akhir' && G.minyak <= 0 ? 0 : clamp(G.minyak / 45, .25, 1)) : .9, k = kepala ? (kepala.t < 1.5 ? .55 : .62) : 1; lampu += (clamp(m * k + Math.sin(wkt * 2.3) * .02 + Math.sin(wkt * 5.1) * .015, 0, 1) - lampu) * Math.min(1, dt * 4);
  /* paling lemah: gambar berselang satu bingkai, ketukan dan tombol tetap tiap bingkai */
  if (res < 2 || (gn ^= 1)) { if (res === 2) dt *= 2; lukis(); } if (opt.q === 'auto' && !GAME.henti && sela > 25 && res < 2) { res++; ukur(); sela = 5; }
};
function ukur() { if (opt.q === 'tinggi') res = 0; const k = opt.q === 'ringan' ? .5 : [1, .6, .42][res]; if (sk === k && cx) return; sk = k; const c = $('#cv'); c.width = W * k; c.height = HH * k; cx = c.getContext('2d', { alpha: false }); }

H.menu = () => { henti0(); G = null; $('#dif').value = store.get('dif', 1); const A = store.get('akhir', []); $('#rec').textContent = A.length ? 'Akhir ditemukan: ' + A.map(a => AKHIR[a][0]).join(', ') + ` (${A.length} dari 7)` : ''; const s = store.get('save', null); if (s) $('#bCont').textContent = `Lanjutkan: ${LAKON[s.ad].j}`; };
H.start = cont => {
  if (!amb) amb = { jangkrik: Snd.loop('crickets'), angin: Snd.loop('wind'), dengung: Snd.loop('drone'), takut: Snd.loop('fear') }; henti0(); redup = 0; pukul = [0, 0, 0, 0]; menatapT = bersama = tawaT = 0; show('#jd', true); const s = cont && store.get('save', null);
  if (s) { G = s; return adegan(G.ad); } const d = +$('#dif').value; store.set('dif', d); G = { v: 1, dif: d, ad: 0, resah: 0, minyak: 100, noda: 0, ikut: 0, tolak: 0, tepat: 0, luput: 0, segel: 0, lembar: [] };
  kartu('Watu Ireng', 'Setiap tahun dukuh ini menanggap satu lakon sampai subuh. Malam ini Ki Lengkara, gurumu, roboh di belakang kelir dengan wayang masih di tangan.\n\nIa sempat berbisik tiga hal. Ikuti kitab. Jangan pakai kata yang bukan dari kitab. Dan apa pun yang duduk di balik kain itu, jangan berhenti.', 'Tekan apa saja', 40, () => adegan(0));
};

/* ---------- kendali ---------- */
const TB = { ArrowRight: '>', KeyD: '>', ArrowLeft: '<', KeyA: '<', ArrowUp: '^', KeyW: '^', ArrowDown: 'v', KeyS: 'v', Space: '*', Enter: '*' };
H.key = c => { if (/^(Digit|Numpad)[1-4]$/.test(c)) return KT ? tekan('*') : kayon(c.slice(-1) - 1); if (c === 'KeyE') return KT ? tekan('*') : isiMinyak(); if (TB[c]) tekan(TB[c]); else if (KT) tekan('*'); };
H.pad = (k, on) => { if (!on) return; const d = { up: '^', down: 'v', left: '<', right: '>', a: '*' }[k]; if (d) tekan(d); else if (k === 'l') isiMinyak(); else if (k in { x: 1, y: 1, b: 1, r: 1 }) kayon({ x: 0, y: 1, b: 2, r: 3 }[k]); };
H.nav = () => null; H.resume = () => { if (S && S.mode === "main" && !KT) { S.tahan = 1.3; cue("bersiap, gamelan masuk lagi"); } }; H.apply = () => { document.documentElement.style.setProperty('--b', opt.besar); ukur(); };
$('#cv').addEventListener('pointerdown', e => { if (mode !== 'play') return; if (KT) return tekan('*'); const r = $('#cv').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W; let k = 0; SLOT.forEach((s, i) => { if (Math.abs(s - x) < Math.abs(SLOT[k] - x)) k = i; }); const l = S && S.liar[0], lx = l && lerp(SLOT[l.k], S.w.x + (l.k < 2 ? -70 : 70), Math.pow(clamp((l.t / l.L - .45) / .55, 0, 1), 2)); if (l && Math.abs(lx - x) < 60) k = l.k; else if (Math.abs(SLOT[k] - x) > 90) return; if (S && S.mode === 'diam') return tekan('*'); kayon(k); });
$('#kartu').onclick = () => KT && tekan('*'); $('#minyak').onclick = e => { e.currentTarget.blur(); isiMinyak(); }; $('#jd').onclick = pause; $('#henti button').onclick = () => S && S.mode === 'main' && henti(); $$('#pilih button').forEach(b => b.onclick = () => putus(b.dataset.p));
for (const d of ['<', '^', 'v', '>', '*']) { const b = document.createElement('button'); b.innerHTML = d === '*' ? 'Dhog' : svg(d); b.setAttribute('aria-label', ARAH[d]); b.addEventListener('pointerdown', e => { e.preventDefault(); tekan(d); }); $('#sentuh').append(b); }
const jari = () => document.body.classList.add('jari'); if (matchMedia('(pointer: coarse)').matches) jari(); else addEventListener('touchstart', jari, { once: true, passive: true });
siap(); ukur(); boot();
