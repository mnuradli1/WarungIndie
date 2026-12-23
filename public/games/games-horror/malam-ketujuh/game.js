'use strict';
const $ = s => document.querySelector(s), E = Engine, cam = E.cam, R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b, c, d) => Math.hypot(a - c, b - d), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('m7_' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('m7_' + k, JSON.stringify(v)); } catch (e) { } } };
const opt = Object.assign({ vol: .8, sens: 1, bright: 1, q: 'auto', cap: true, soft: false, shake: true, hrtf: true, dif: 1 }, store.get('opt', {}));

const RULES = [
  'Kalau terdengar kain basah diseret, padamkan senter dan diam. Itu Tamu. Jangan ditatap. Biarkan ia lewat.',
  'Kalau namamu dipanggil dari luar, jangan melangkah sampai suaranya berhenti.',
  'Lewat malam kedua, jangan sorotkan senter ke cermin.',
  'Kalau kursi goyang Nenek bergerak sendiri, pandangi terus sampai ia diam.',
  'Pintu yang sedang diketuk jangan dibuka.'
];
let G = { mode: 'menu', t: 0 }, W = null, keys = {}, P, tamu, ev, amb = {}, locked = false, drag = false, dt = 0;

/* ---------- teks ---------- */
let capT = 0;
function say(t, sound, d) { const c = $('#cap'); if (sound && !opt.cap) return; c.textContent = sound ? '[' + t + ']' : t; c.className = sound ? 's' : ''; c.style.opacity = 1; capT = d || Math.max(2.6, t.length * .065); }
function show(id, on) { $(id).classList.toggle('on', on); }

/* ---------- alur malam ---------- */
/* tingkat kesulitan: Santai, Biasa, Kelam
   peka: kepekaan Tamu; kejar: kecepatan lari; jeda: detik sebelum ia berlari; lihat: jarak ia masih tahu lemarimu; nyawa: batas tertangkap; endus: harus tahan napas saat ia lewat di sampingmu */
const TK = [{ peka: .55, kejar: 1.8, jeda: 2.2, lihat: 2, nyawa: 5 }, { peka: 1, kejar: 2.3, jeda: 1.4, lihat: 3.4, nyawa: 3 }, { peka: 1.35, kejar: 2.7, jeda: .9, lihat: 4.5, nyawa: 3, endus: 1 }], tk = () => TK[G.dif ?? 1];
function save() { if (G.jenis !== 'cerita') return; const o = {}; for (const k of ['night', 'mistakes', 'caught', 'anger', 'plan', 'used', 'found', 'lost', 'hist', 'name', 'an', 'dif', 'rt5', 'kafan', 'sdh', 'bohong', 'jebak', 'jm', 'jenis']) o[k] = G[k]; store.set('save', G.night > 1 ? o : null); }
function newGame(sv, jenis = 'cerita') {
  Snd.init(); Snd.hrtf = opt.hrtf; Snd.setVol(opt.vol);
  const first = !store.get('done', false), mid = first ? [true, Math.random() < .5, true, false] : [true, true, false, Math.random() < .5].sort(() => Math.random() - .5);
  G = { mode: 'play', t: 0, night: 1, mistakes: 0, caught: 0, anger: 0, plan: [false, ...mid, true, false], used: [], found: [], name: ($('#nm').value.trim() || 'Cucu'), lost: [], flash: true, dif: opt.dif, jenis, bohong: [], jebak: 0 };
  if (first) G.plan[1] = true; else if (jenis === 'cerita') { G.plan[0] = Math.random() < .5; G.bohong = [0, 1, 2, 3, 4].sort(() => Math.random() - .5).slice(0, 2); } if (jenis !== 'cerita') Cerita.siapkan(); const cont = sv && sv.night > 1; if (cont) Object.assign(G, sv);
  store.set('name', $('#nm').value.trim());
  if (!amb.drone) for (const k of ['drone', 'crickets', 'wind', 'fear', 'hum']) amb[k] = Snd.loop(k);
  if (!G.tamuSnd) G.tamuSnd = Snd.at(0, 0, -50, { ref: 1.1, roll: 1.25 });
  show('#menu', false); show('#pause', false); $('#hud').classList.add('show', 'on');
  lock(); if (cont) card('Malam ' + G.night, 'Kamu kembali. Rumah ini sudah menunggu.', () => G.rt5 ? Cerita.mulai() : startNight(false)); else if (jenis !== 'cerita') card(jenis === 'harian' ? 'Tantangan harian' : 'Tanpa akhir', jenis === 'harian' ? 'Tujuh putaran. Hari ini semua orang mendapat rumah yang sama.' : 'Terus sampai rumah ini menang.', () => startNight(true)); else if (!first) card('Malam 1', store.get('ends', []).some(k => k !== 'tamu') ? 'Kamu sudah pernah keluar dari sini. Rumah ini belum lupa.\nMalam ini pun boleh jadi sudah berubah.' : 'Kamu kembali dengan nama yang sama. Malam ini pun boleh jadi sudah berubah.', () => startNight(true), 4600); else card('Malam 1', 'Hafalkan rumah ini. Senter: F. Baca kertas di dinding.', () => startNight(true));
}
function pickAnom(has) {
  if (!has) return null; const dark = G.night === 6, halus = x => !x[3] || G.jenis === 'tanpa' ? !x[3] || G.babak > 5 : G.dif === 2; let a = World.ANOM.filter(x => !G.used.includes(x[0]) && halus(x) && !(dark && x[2])); if (!a.length) { G.used = []; a = World.ANOM.filter(x => halus(x) && !(dark && x[2])); }
  const x = a[Math.random() * a.length | 0][0]; G.used.push(x); return x;
}
function startNight(fresh) {
  G.rite = 0; if (fresh) G.an = G.jenis === 'cerita' ? pickAnom(G.plan[G.night - 1]) : Cerita.pilih();
  G.dark = G.night === 6; W = World.build(G.an, G.night, G.mistakes, G.dark);
  P = { x: 0, z: -.8, yaw: 0, pitch: 0, v: 0, bob: 0, st: 1, hide: null, step: 0 }; G.mode = 'play'; G.nt = 0; G.flash = true; G.fl = 1; G.door = null; G.far = false; G.sway = 0; G.tear = 0; G.lampK = 1; G.quiet = 0; G.near = 0;
  tamu = { st: 'sepi', x: 0, z: 9, ry: 0, det: 0, cool: 0, vis: 0, head: 0 };
  ev = { call: null, chair: null, knock: null, mirror: 0, spawnAt: plan(), did: {}, rockA: 0, rockV: 0, final: 0, next: R(9, 16), distant: G.night >= 2 && G.night !== 4 ? R(12, 26) : 1e9 };
  G.surat = Cerita.letak(); $('#ngt').textContent = G.jenis === 'cerita' ? 'Malam ' + G.night : 'Putaran ' + (G.babak + 1); for (const k in amb) amb[k].set(0, .1);
  amb.drone.set(.32 + G.night * .035, 2); amb.crickets.set(G.night === 5 ? .25 : 1, 2); amb.wind.set(.14, 2); $('#fade').style.opacity = 0;
  if (G.night === 7) say('Ada baris baru di kertas pamali. Dan sebuah buku di samping pintu.', false, 5); if (G.night === 3 && G.bohong.length) say('Tulisan di kertas pamali agak berbeda malam ini.', false, 5);
  lampSet(); E.setAtt(1.2 - G.night * .045, .012); Hor.reset(); P.air = 1; P.leak = 0; save();
}
/* kapan Tamu datang pada malam ini; null berarti menunggu pelanggaran */
function plan() { const n = G.night, a = G.anger; if (n === 7) return null; if (G.dif === 2 && n > 1) return { corner: Math.random() < .5, t: R(16, 34) }; if (a >= 2) return { corner: true, t: R(16, 40) / (1 + a * .15) }; if (n === 1) return null; if (n === 4 || n === 6) return { corner: true, t: R(30, 50) }; if (a > 0 && n >= 3) return { corner: Math.random() < .5, t: R(24, 50) / (1 + a * .3) }; return null; }
function card(h, p, fn, ms = 3000) { G.mode = 'card'; $('#card h2').textContent = h; $('#card p').textContent = p; show('#card', true); $('#slat').style.display = 'none'; $('#pr').textContent = ''; $('#cap').style.opacity = 0; for (const k in amb) amb[k].set(0, .2); G.next = { t: ms / 1000, fn: () => { show('#card', false); fn(); } }; }
function decide(back) {
  const wrong = G.an ? !back : back; if (G.jenis !== 'cerita') return Cerita.putus(wrong); const a = World.ANOM.find(x => x[0] === G.an);
  if (!wrong) {
    if (a && !G.found.includes(a[0])) { G.found.push(a[0]); const s = store.get('seen', []); if (!s.includes(a[0])) { s.push(a[0]); store.set('seen', s); } }
    G.night++; if (G.night === 6 && !G.sdh) { G.sdh = 1; G.rt5 = 1; return card('Pukul 03.00', 'Kamu terbangun di lorong.\nDari kamar yang terkunci, terdengar kain digeser.', Cerita.mulai, 4600); } const lines = ['', '', 'Rumah mengenalimu.', 'Tidurmu tidak nyenyak.', 'Ada yang ikut menghitung.', 'Jangan percaya ingatanmu.', 'Listrik padam sejak magrib.', 'Malam terakhir.'];
    card('Malam ' + G.night, lines[G.night], () => startNight(true));
  } else {
    G.mistakes++; G.anger++; G.plan[G.night - 1] = Math.random() < .6;
    card('Rumah ingat', (G.an ? 'Ada yang berubah, dan kamu melewatinya.' : 'Tidak ada yang berubah. Kamu berbalik karena takut.') + '\n' + (G.mistakes <= 4 ? 'Satu lampu tidak akan menyala lagi.' : 'Tamu semakin dekat.'), () => startNight(true), 4600);
  }
}
function violate(why) { G.anger++; say(why, false, 4); Snd.fx.sting(.55); G.tear = .7; G.flick = .9; if (tamu.st === 'sepi') sign(R(3, 6)); else tamu.det = Math.min(1, tamu.det + .5); }

/* ---------- Tamu ---------- */
const NODE = () => [[0, -.7], [0, -4.5], [0, -9], [.15, -13.85], [5, -14.15], [W.XE - .7, -14], [-1.1, -9], [-2.9, -9.6]];
const LINK = [[1], [0, 2], [1, 3, 6], [2, 4], [3, 5], [4], [2, 7], [6]];
function route(a, b) { const q = [[a]], s = new Set([a]); while (q.length) { const p = q.shift(), l = p[p.length - 1]; if (l === b) return p; for (const n of LINK[l]) if (!s.has(n)) { s.add(n); q.push([...p, n]); } } return [a]; }
function nearest(x, z) { const N = NODE(); let b = 0, d = 1e9; N.forEach((n, i) => { const e = dist(x, z, n[0], n[1]) + (World.blocked(x, z, n[0], n[1]) ? 8 : 0); if (e < d) { d = e; b = i; } }); return b; }
function sign(t) { tamu.st = 'tanda'; tamu.t = t; tamu.from = null; tamu.jbk = Cerita.jebakan(); if (tamu.jbk !== null) tamu.t = R(13, 18); amb.crickets.set(0, .5); amb.wind.set(.05, 1); }
function spawn() {
  const N = NODE(), jauh = [0, 5].filter(i => dist(P.x, P.z, N[i][0], N[i][1]) > 6); let ok = jauh.filter(i => World.blocked(P.x, P.z, N[i][0], N[i][1]));
  // dari sudut lorong kedua ujung terlihat; ia tetap datang dari ujung yang gelap atau tidak ditatap
  if (!ok.length) ok = jauh.filter(i => !G.flash || P.hide || !looking(N[i][0], N[i][1], .8)); if (!ok.length) return false;
  ok.sort((a, b) => dist(P.x, P.z, N[b][0], N[b][1]) - dist(P.x, P.z, N[a][0], N[a][1])); const f = ok[0];
  Object.assign(tamu, { st: 'intai', x: N[f][0], z: N[f][1], from: f, to: f ? 0 : 5, det: 0, t: 0, wait: 1.5, dragT: 0, paused: false, vis: 1, life: 0 }); const hint = nearest(P.x, P.z);
  tamu.path = hint >= 6 && Math.random() < .8 ? [...route(f, 7), ...route(7, tamu.to).slice(1)] : route(f, tamu.to); return true;
}
function los() { return !World.blocked(tamu.x, tamu.z, P.x, P.z); }
function looking(x, z, c = .93) { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(P.yaw) - dz * Math.cos(P.yaw)) / d > c; }
function go(x, z, v) { const d = dist(tamu.x, tamu.z, x, z), s = Math.min(d, v * dt); if (d > .01) { tamu.x += (x - tamu.x) / d * s; tamu.z += (z - tamu.z) / d * s; const a = Math.atan2(x - tamu.x, z - tamu.z); if (d > .05) tamu.ry += wrap(a - tamu.ry) * Math.min(1, dt * 5); } return d < .12; }
function updTamu() {
  const t = tamu; if (t.st === 'sepi') { t.cool -= dt; amb.fear.set(0, .8); return; }
  const d = dist(t.x, t.z, P.x, P.z), see = t.st !== 'tanda' && los(), moving = P.v > .3;
  if (t.st === 'tanda') {
    if (t.jbk !== null) { const h = W.hides[t.jbk], d = dist(P.x, P.z, h.x, h.z); t.nf = (t.nf || 0) - dt; if (d < 4.6 && t.nf < 0) { t.nf = 1.7; Snd.voice('hau', 55, Snd.once(h.x, 1.3, h.z, { ref: 1.3 }, 3), { whisper: true, breath: 1.7, step: .5, g: 1 }); if (!t.tj) { t.tj = 1; say('ada napas di dalam lemari', true, 3.5); } } }
    t.t -= dt; t.snd = (t.snd || 0) - dt; if (t.snd < 0) { t.snd = 2.6; const N = NODE(), i = dist(P.x, P.z, N[0][0], N[0][1]) > dist(P.x, P.z, N[5][0], N[5][1]) ? 0 : 5; Snd.fx.drag(Snd.once(N[i][0], .2, N[i][1] + (i ? 0 : 2), { ref: 1.6 }), .7); if (!t.told) { say('kain basah diseret', true); t.told = 1; } }
    if (t.t < 0 && t.jbk !== null) { const h = W.hides[t.jbk]; t.jbk = null; t.tj = 0; Snd.fx.creak(Snd.once(h.x, 1, h.z, { ref: 2 })); say('Lemari itu terbuka sendiri. Sudah kosong.', false, 3.5); t.x = 0; t.z = 9; vanish(); if (G.dif) { t.cool = G.dif === 2 ? 4 : 14; if (G.night < 7) ev.spawnAt = { corner: false, t: G.nt + (G.dif === 2 ? R(5, 10) : R(16, 26)) }; } return; }
    if (t.t < 0) { if (!spawn()) t.t = 1.5; } return;
  }
  // bunyi khas selalu berasal dari posisi sebenarnya
  G.tamuSnd.move(t.x, .3, t.z); G.tamuSnd.muffle(see ? 0 : .55);
  const N = NODE(); t.life += dt; t.dragT -= dt; const walk = !t.paused;
  if (walk && t.dragT < 0) { t.dragT = t.st === 'buru' ? .42 : 1.25; Snd.fx.drag(G.tamuSnd.in, t.st === 'buru' ? 1 : .75); }
  let k = t.st === 'buru' ? 1 : clamp(1.15 - d / 11, 0, 1) * (see ? 1 : .55);
  G.near = k; amb.fear.set(k * k * .85, .3); if (k > .35) { G.hb = (G.hb || 0) - dt; if (G.hb < 0) { G.hb = 1.05 - k * .55; Snd.fx.heart(k * .6); } }
  if (d < 2.4 && Math.random() < dt * .7) Snd.voice('aaauu', 58, G.tamuSnd.in, { whisper: true, breath: 1.4, step: .4, g: .8 });

  if (t.peer > 0) return peer(t);
  if (P.hide && P.unseen && !t.sniff && d < 2.5 && t.st !== 'mundur') { t.sniff = 1; t.peer = R(3.4, 4.8); P.leak = 0; amb.crickets.set(0, .1); Snd.fx.creak(G.tamuSnd.in); return; }
  if (t.st === 'intai') {
    let g = -.22; const light = G.flash && !P.hide;
    if (P.hide) g = G.flash ? .5 : -.5;
    else { if (see && d < 11 && light) g = .55 + (11 - d) * .07; else if (light && d < 4) g = .3; if (moving && d < 7) g = Math.max(g, 0) + (P.run ? 1 : .38) * (see ? 1 : .5); if (see && !light && d < 7 && looking(t.x, t.z, .9)) g = Math.max(g, 0) + .3; }
    t.det = clamp(t.det + g * dt * (g > 0 ? tk().peka : 1), 0, 1);
    if (t.det > .55 && !t.warn) { t.warn = 1; t.paused = true; t.wait = 1.1; Snd.voice('aaa', 52, G.tamuSnd.in, { breath: .8, g: .8 }); say('Ia berhenti', true); }
    if (t.det >= 1 || t.ketahuan) { t.ketahuan = 0; t.st = 'buru'; t.t = 0; t.lostT = 0; t.paused = false; Snd.fx.sting(opt.soft ? .4 : 1); G.tear = 1; say('Ia melihatmu', false, 2); return; }
    if (t.cium > 0) { t.cium -= dt; const hold = keys.Space && P.air > 0; P.holding = hold && t.cium > 0; P.air = clamp(P.air + (hold ? -dt / 6 : dt / 3), 0, 1); if (!hold && (P.leak += dt) > 1.3) { t.cium = 0; t.ketahuan = 1; P.holding = false; return; } }
    if (t.wait > 0) { t.wait -= dt; t.paused = true; if (see || d < 2) t.head = wrap(Math.atan2(P.x - t.x, P.z - t.z) - t.ry); if (t.wait <= 0) { t.paused = false; } return; }
    t.head *= .95; t.paused = false;
    if (d < 1.7 && !t.sniff) { t.sniff = 1; t.wait = R(2, 4); if (tk().endus && !P.hide) { t.cium = t.wait; P.leak = 0; Snd.voice('hau', 55, G.tamuSnd.in, { whisper: true, breath: 1.7, step: .5, g: 1 }); say('Ia mengendus', true, 2); } return; } // berhenti di samping pemain
    const n = N[t.path[0]]; if (go(n[0], n[1], .95 + Math.min(.35, G.anger * .06))) { t.path.shift(); if (!t.path.length) return leave(); t.wait = Math.random() < .5 ? R(.6, 2) : 0; }
  } else if (t.st === 'buru') {
    t.t += dt; const hid = P.hide && t.t - P.hideAt > 0 && P.unseen; t.head = 0;
    let gx = P.x, gz = P.z;
    if (!see) { const a = nearest(t.x, t.z), b = nearest(P.x, P.z), r = route(a, b); const i = dist(t.x, t.z, N[r[0]][0], N[r[0]][1]) < .35 || (r.length > 1 && !World.blocked(t.x, t.z, N[r[1]][0], N[r[1]][1])) ? 1 : 0; const n = N[r[Math.min(i, r.length - 1)]]; gx = n[0]; gz = n[1]; }
    if (hid) { t.lostT += dt * 1.4; t.paused = t.lostT > 1.5; if (!t.paused) go(gx, gz, 1.6); }
    else { t.paused = false; go(gx, gz, t.t < tk().jeda ? .5 : tk().kejar + Math.min(.3, G.anger * .05)); if (!see && !G.flash && P.v < .3) t.lostT += dt; else if (!see) t.lostT += dt * .35; else t.lostT = 0; if (d < .85 && t.t > tk().jeda) return caught(); }
    if (t.lostT > 4 || t.t > 26) { say('Ia kehilangan jejakmu', false, 3); leave(); }
  } else if (t.st === 'mundur') {
    t.paused = false; const n = N[t.path[0]]; if (n && go(n[0], n[1], 1.6)) t.path.shift();
    if (!t.path.length || (!see && t.life > 2.5)) vanish();
  }
}
/* ia berhenti di depan lemari dan mendekatkan wajah; pemain harus menahan napas */
function peer(t) {
  const h = P.hide, k = h && (h.ry ? -1 : 1); if (!h) { t.peer = 0; t.st = 'buru'; t.t = 1; return; }
  t.paused = go(h.x, h.z + k * 1.16, 1.5); t.head = 0; if (!t.paused) return; t.ry += wrap((h.ry ? 0 : Math.PI) - t.ry) * Math.min(1, dt * 6); t.lean = Math.min(1, (t.lean || 0) + dt * 1.1); t.peer -= dt;
  const hold = keys.Space && P.air > 0; P.holding = hold; P.air = clamp(P.air + (hold ? -dt / 6 : dt / 3), 0, 1); if (!hold && t.lean > .5) P.leak += dt;
  t.br = (t.br || 0) - dt; if (t.br < 0) { t.br = 1.5; Snd.voice('hau', 55, G.tamuSnd.in, { whisper: true, breath: 1.7, step: .5, g: 1 }); }
  if (P.leak > (G.peered ? .75 : 1.5)) return caught();
  if (t.peer <= 0) { G.peered = 1; t.lean = 0; P.holding = false; leave(); say('Ia pergi. Kamu boleh bernapas.', false, 3); }
}
function leave() { const i = nearest(tamu.x, tamu.z), e = tamu.st === 'intai' ? tamu.to : (dist(P.x, P.z, 0, 0) > dist(P.x, P.z, W.XE, -14) ? 0 : 5); tamu.path = route(i, e); tamu.st = 'mundur'; tamu.life = 0; tamu.det = 0; if (tamu.path.length < 2) vanish(); }
function vanish() { if (los() && !World.blocked(tamu.x, tamu.z, P.x, P.z)) { G.flick = .7; G.tear = .5; } tamu.st = 'sepi'; tamu.vis = 0; tamu.told = tamu.warn = tamu.sniff = tamu.cium = tamu.ketahuan = tamu.peer = tamu.lean = 0; tamu.cool = R(30, 45); G.near = 0; amb.crickets.set(.8, 3); amb.wind.set(.14, 2); ev.spawnAt = G.anger > 1 && G.night < 7 ? { corner: false, t: G.nt + R(32, 55) } : null; }
const DIE = [1.6, 3.5, 3.7];
function shriek() { amb.fear.set(1, .02); Snd.fx.scream(opt.soft ? .35 : 1); G.tear = opt.soft ? .2 : 1; G.hit = G.dt; }
function caught() {
  G.dk = Math.min(2, G.caught); G.caught++; G.mode = 'dead'; G.dt = 0; G.hit = 0; Hor.clear(); tamu.peer = tamu.cium = tamu.lean = 0;
  if (G.dk) Snd.duck(3.4); if (G.dk === 0) shriek(); else { G.hit = null; amb.fear.set(0, .05); for (const k in amb) amb[k].set(0, .05); if (G.dk === 1) { Snd.noise({ f: 160, d: .5, g: 1.2 }); Snd.tone({ f: 90, f2: 30, d: .6, g: .9 }); Snd.fx.drag(null, .9); } else Snd.fx.click(); } $('#slat').style.display = 'none'; P.hide = null;
}

/* ---------- kejadian pamali ---------- */
function updEvents() {
  const n = G.night, e = ev, far = P.z < -12; if (far) G.far = true;
  if (e.spawnAt && tamu.st === 'sepi' && !Hor.busy && tamu.cool <= 0 && ((e.spawnAt.corner && far) || G.nt > e.spawnAt.t)) { e.spawnAt = null; sign(R(3, 9) / (1 + G.anger * .35)); }
  if (G.nt > e.distant && tamu.st === 'sepi') { e.distant = 1e9; Snd.fx.drag(Snd.once(R(-1, 1), .3, 4, { ref: 2 }), .5); say('kain diseret, jauh', true); }
  const busy = e.call || (e.chair && e.chair.on) || tamu.st !== 'sepi' || e.knock || Hor.busy;
  // panggilan nama
  if (!e.did.call && n >= 2 && n < 7 && P.z < -6.2 && !busy && G.nt > 6) { e.did.call = 1; if (n === 2 || Math.random() < .55) e.call = { t: 0, n: 2 + (Math.random() * 3 | 0), nx: .1, grace: 1.2, moved: 0 }; }
  if (e.call) {
    const c = e.call; c.t += dt; c.nx -= dt; c.grace -= dt;
    if (c.nx < 0) { if (c.n-- > 0) { const s = Snd.once(5, 1.4, -8, { ref: 2.4 }, 6); if (!Snd.rekam('panggil', s, .9)) Snd.voice(G.name + ' ' + (c.n % 2 ? 'sini' : ''), 172, s, { step: .3, size: 1.12, g: .75, breath: .25 }); say('“' + G.name + (c.n % 2 ? '… sini, Nak…”' : '…”'), false, 2.8); c.nx = R(3, 5.6); } else { e.call = null; say('suaranya berhenti', true, 2); } }
    if (e.call && c.grace < 0 && P.v > .4) c.moved += dt; if (e.call && c.moved > .45) { e.call = null; violate('Kamu melangkah saat dipanggil.'); }
  }
  // cermin
  if (n >= 3 && G.flash && dist(P.x, P.z, 6.1, -14.9) < 3.4 && looking(6.1, -14.95, .955) && P.x > 1) { e.mirror += dt; G.tear = Math.max(G.tear, e.mirror * .5); if (e.mirror > .9 && !e.did.mir) { e.did.mir = 1; violate('Bayanganmu di cermin tidak ikut memegang senter.'); } } else e.mirror = Math.max(0, e.mirror - dt);
  // kursi goyang
  const cs = !World.blocked(P.x, P.z, W.rock.x, W.rock.z) && dist(P.x, P.z, W.rock.x, W.rock.z) < 8;
  if (!e.did.chair && n >= 4 && n < 7 && cs && !busy && G.nt > 8) { e.did.chair = 1; if (n === 4 || Math.random() < .5) { e.chair = { on: true, t: R(5, 9), away: -1.6, c: 0 }; say('kayu berderit', true); } }
  if (e.chair && e.chair.on) {
    const c = e.chair; c.c -= dt; e.rockA = Math.sin(G.t * 3.4) * .19; if (c.c < 0) { c.c = .92; Snd.fx.creak(Snd.once(W.rock.x, .5, W.rock.z, { ref: 1.6 })); }
    if (cs && looking(W.rock.x, W.rock.z, .8)) { c.t -= dt; c.away = Math.min(0, c.away); } else c.away += dt;
    if (c.t < 0) { c.on = false; say('kursi itu diam', true, 2); } else if (c.away > 1.5) { c.on = false; violate('Kamu membelakangi kursi Nenek.'); }
  } else e.rockA *= 1 - Math.min(1, dt * 3);
  // ketukan di pintu
  const kd = dist(P.x, P.z, W.XE, -14) < 2.6 ? 'kit' : (G.far && dist(P.x, P.z, 0, 0) < 2.6 ? 'front' : null);
  if (kd && !e.did.knock && n >= 5 && n < 7 && !busy) { e.did.knock = 1; if (n === 5 || Math.random() < .5) e.knock = { d: kd, n: 2 + (Math.random() * 3 | 0), nx: .2 }; }
  if (e.knock) { const k = e.knock; k.nx -= dt; if (k.nx < 0) { if (k.n-- > 0) { const p = k.d === 'kit' ? [W.XE + .2, -14] : [0, .2]; Snd.fx.knock(Snd.once(p[0], 1.2, p[1], { ref: 2 }), 3); say('tiga ketukan', true, 1.8); k.nx = R(2.6, 5.5); } else e.knock = null; } }
  // malam ketujuh
  if (n === 7) {
    e.final -= dt; if (G.nt > 7 && e.final < 0) { e.final = R(4.5, 7.5); e.fn = (e.fn || 0) + 1; const s = Snd.once(0, 1.2, .25, { ref: 3.4, roll: .7 }, 7); Snd.fx.knock(s, 3); if (e.fn % 2 === 0) { const l = ['Bukakan. Di luar dingin.', 'Aku sudah tujuh malam di sini.', G.name + '. Itu tertulis di kertas.', 'Kamu anak yang patuh.'][(e.fn / 2 - 1) % 4]; if (!Snd.rekam('ketuk' + ((e.fn / 2 - 1) % 4 + 1), s, 1)) Snd.voice(l, 96, s, { step: .2, g: .9, breath: .3, t: 1.4 }); setTimeout(() => G.mode === 'play' && say('“' + l + '”', false, 4), 1300); } else say('ketukan di pintu depan', true, 2); }
  }
  // bunyi acak
  e.next -= dt; if (e.next < 0) { e.next = R(9, 22); const a = Math.random(), s = Snd.once(P.x + R(-6, 6), 2.6, P.z + R(-6, 6), { ref: 1.6 }); if (a < .4) Snd.fx.creak(s); else if (a < .65) Snd.noise({ f: 300, d: .18, g: .5, to: s }); else if (a < .8 && n > 2) Snd.fx.whistle(Snd.once(9, 1.5, -6, { ref: 1.8 })); else Snd.tone({ f: 1900, f2: 1500, d: .05, g: .3, to: s }); }
  e.tick = (e.tick || 0) - dt; if (e.tick < 0) { e.tick = 1; G.sec = (G.sec || 0) + (G.an === 'jam' ? -1 : G.an === 'jammati' ? 0 : 1); if (G.an !== 'jammati' && dist(P.x, P.z, -1, -6.5) < 6) Snd.fx.tick(Snd.once(-1, 1.85, -6.5, { ref: .7, hrtf: false }, 1), G.an === 'jam'); }
}

/* ---------- pemain ---------- */
function collide() {
  const r = .27; for (let it = 0; it < 2; it++) {
    for (const s of W.walls) { const dx = s[2] - s[0], dz = s[3] - s[1], l = dx * dx + dz * dz, t = clamp(((P.x - s[0]) * dx + (P.z - s[1]) * dz) / l, 0, 1), px = s[0] + dx * t, pz = s[1] + dz * t, d = dist(P.x, P.z, px, pz); if (d < r && d > 1e-5) { P.x = px + (P.x - px) / d * r; P.z = pz + (P.z - pz) / d * r; } }
    for (const b of W.solids) { const px = clamp(P.x, b[0], b[2]), pz = clamp(P.z, b[1], b[3]), d = dist(P.x, P.z, px, pz); if (d < r) { if (d > 1e-5) { P.x = px + (P.x - px) / d * r; P.z = pz + (P.z - pz) / d * r; } else { const o = [P.x - b[0], b[2] - P.x, P.z - b[1], b[3] - P.z], m = o.indexOf(Math.min(...o)); if (m === 0) P.x = b[0] - r; else if (m === 1) P.x = b[2] + r; else if (m === 2) P.z = b[1] - r; else P.z = b[3] + r; } } }
  }
}
function updPlayer() {
  const turn = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0); P.yaw += turn * dt * 2.1; P.pitch = clamp(P.pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * dt * 1.3, -1.25, 1.25);
  if (P.hide) { P.v = 0; P.yaw = clamp(wrap(P.yaw - P.hide.yaw), -.5, .5) + P.hide.yaw; P.pitch = clamp(P.pitch, -.4, .4); return; }
  let f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0); const l = Math.hypot(f, s);
  P.run = (keys.ShiftLeft || keys.ShiftRight) && l > 0 && P.st > .05; P.st = clamp(P.st + (P.run ? -dt / 5.5 : dt / 7), 0, 1); if (P.st <= .05) keys.ShiftLeft = keys.ShiftRight = false;
  const v = l ? (P.run ? 3 : 1.75) * (f < 0 ? .8 : 1) : 0; P.sp = (P.sp || 0) + (v - (P.sp || 0)) * Math.min(1, dt * 10); const ox = P.x, oz = P.z;
  if (l) { P.dx = (Math.sin(P.yaw) * f + Math.cos(P.yaw) * s) / l; P.dz = (-Math.cos(P.yaw) * f + Math.sin(P.yaw) * s) / l; }
  P.x += (P.dx || 0) * P.sp * dt; P.z += (P.dz || 0) * P.sp * dt; collide(); const m = dist(ox, oz, P.x, P.z); P.v = m / dt; P.bob += m; P.step += m;
  if (P.step > (P.run ? .95 : .72)) { P.step = 0; Snd.fx.step(P.run); Hor.step(P.run); }
}
function target() {
  if (P.hide && tamu.peer > 0) return null;
  if (G.rite) return bidik(Cerita.sasaran());
  if (P.hide) return { t: 'Keluar', f: () => { const h = P.hide; P.x = h.out[0]; P.z = h.out[1]; P.hide = null; Snd.fx.creak(); } };
  const L = [];
  L.push({ x: 0, z: 0, y: 1.1, r: 1.7, t: 'Pintu depan', f: () => openDoor('front') }); L.push({ x: W.XE, z: -14, y: 1.1, r: 1.7, t: 'Pintu dapur', f: () => openDoor('kit') });
  L.push({ x: -1.5, z: -4.5, y: 1.55, r: 2, t: 'Baca pamali', f: readPaper });
  if (G.surat >= 0) { const s = SURAT[G.surat]; L.push({ x: s.x, y: s.y, z: s.z, r: 1.9, t: 'Baca surat', f: () => Cerita.baca(G.surat) }); }
  L.push({ x: -1, z: -11.7, y: 1.1, r: 1.5, t: 'Buka', f: () => { Snd.fx.creak(); say(G.night < 3 ? 'Terkunci. Kata Paman, jangan pernah dibuka.' : G.night < 6 ? 'Terkunci. Dari sela bawahnya keluar bau kapur barus.' : G.kafan ? 'Terkunci. Di dalam sunyi.' : 'Terkunci. Ada yang mengetuk balik, pelan.'); } });
  if (G.night === 7) L.push({ x: -1.15, z: -.16, y: 1.02, r: 1.7, t: Cerita.lengkap() ? 'Coret namamu, tulis “Sari”' : 'Lihat buku tamu', f: Cerita.bukuTamu });
  for (const h of W.hides) L.push({ x: h.x, z: h.z + (h.ry ? -.3 : .3), y: 1.55, r: 1.6, t: 'Bersembunyi', f: () => { const ih = W.hides.indexOf(h); if (tamu.st === 'tanda' && tamu.jbk === ih) { G.ajar = 1; return caught(); } Cerita.sembunyi(ih); P.unseen = !(tamu.st === 'buru' && los() && dist(tamu.x, tamu.z, P.x, P.z) < tk().lihat); P.hide = h; P.hideAt = tamu.t || 0; P.x = h.x; P.z = h.z; P.yaw = h.yaw; P.pitch = 0; P.v = 0; Snd.fx.creak(); if (G.flash) toggle(); } });
  L.push({ x: 2.7, z: -15, y: 1.4, r: 1.8, t: 'Lihat', f: () => say(G.an === 'terbalik' ? 'Nenek. Siapa yang membalik fotonya?' : 'Foto Nenek. Wajahnya tenang.') });
  L.push({ x: 1.5, z: -4.5, y: 1.6, r: 1.8, t: 'Lihat', f: () => say(G.an === 'lukisan' ? 'Orang itu tadinya kecil sekali.' : 'Gunung, sawah, dan satu orang kecil di jalan.') });
  L.push({ x: 1.28, z: -.5, y: .05, r: 1.9, t: 'Lihat', f: () => say(G.an === 'sandal' ? 'Empat pasang. Yang satu masih basah.' : 'Tiga pasang sandal.') });
  L.push({ x: 2, z: -2.6, y: 1.6, r: 1.8, t: 'Lihat', f: () => say(G.an === 'kalender' ? 'Empat puluh?' : 'Malam ke-' + G.night + '.') });
  if (G.an === 'pintu') L.push({ x: 8.2, z: -15, y: 1.1, r: 1.6, t: 'Buka', f: () => { violate('Di baliknya hanya tembok. Tembok itu hangat.'); } });
  return bidik(L);
}
function bidik(L) {
  let b = null, q = .86; for (const o of L) { const dx = o.x - P.x, dz = o.z - P.z, dy = o.y - 1.6, h = Math.hypot(dx, dz); if (h > o.r) continue; const d = Math.hypot(h, dy) || 1, cp = Math.cos(P.pitch), c = (dx * Math.sin(P.yaw) * cp + dy * Math.sin(P.pitch) - dz * Math.cos(P.yaw) * cp) / d; if (c > q) { q = c; b = o; } } return b;
}
function openDoor(d) {
  if (G.door) return; const back = d === 'front';
  if (ev.knock && ev.knock.d === d) { ev.knock = null; return violate('Tidak ada siapa-siapa di luar. Sekarang ada di dalam.'); }
  if (back && !G.far && G.night < 7) return say('Lorongnya belum kuperiksa sampai ujung.');
  G.door = { d, t: 0 }; Snd.fx.door(Snd.once(back ? 0 : W.XE, 1, back ? 0 : -14, { ref: 2 })); if (tamu.st === 'buru') tamu.t = -5;
}
function toggle() { G.flash = !G.flash; Snd.fx.click(); }
function readPaper() {
  G.mode = 'read'; Snd.fx.paper(); const c = G.name.replace(/[<>&"]/g, '');
  $('#paper').innerHTML = '<h3>Pamali di rumah ini</h3><ol>' + RULES.map((r, i) => `<li class="${G.lost.includes(i) ? 'x' : ''}">${G.lost.includes(i) ? 'tulisannya luntur terkena air, tidak terbaca lagi' : G.night > 2 && G.bohong.includes(i) ? BOHONG[i] : r}</li>`).join('') + '</ol>' + (G.night === 7 ? `<div class="odd">6. Kalau yang di luar mengetuk, bukakan, ${c}.</div>` : '') + '<p style="margin-top:14px">Semua wajar: lewat dapur. Ada yang janggal: balik ke pintu depan. Yang muncul lalu hilang jangan dihitung, itu cuma ingin dilihat.</p><small><span class="kb">Tekan E untuk menutup</span><span class="tch">Ketuk untuk menutup</span></small>'; show('#read', true);
}
function lampSet() { G.bulbs = W.lamps.filter(l => !l.lilin).map(l => ({ l, a: 0 })); }

/* ---------- akhir cerita ---------- */
function ending(k) {
  G.mode = 'end'; store.set('save', null); const n = G.name, seen = store.get('seen', []).length; for (const a in amb) amb[a].set(0, 1.5); store.set('done', true); const e = store.get('ends', []); if (!e.includes(k)) { e.push(k); store.set('ends', e); } let q;
  if (k === 'patuh') q = [['', 'Kamu membuka pintu.\nDi luar tidak ada siapa-siapa. Hanya sepasang sandal basah.'], ['', '“Terima kasih, ' + n + '. Dari dulu kamu yang paling penurut.”\nSuaranya datang dari belakangmu.'], ['Dipersilakan masuk', 'Akhir 1 dari 4']];
  else if (k === 'pulang') q = [['', 'Lima pamali ditulis Nenek. Yang keenam bukan tulisannya.\nKamu keluar lewat dapur dan tidak menoleh.'], ['', 'Dari dalam rumah, ada yang memanggil.\n“' + n + '? Kok aku ditinggal?”\nItu suaramu sendiri.'], ['Selamat, barangkali', 'Akhir 2 dari 4']];
  else if (k === 'sari') q = [['', 'Kamu mencoret namamu, lalu menulis nama yang benar.\nKetukan di pintu berhenti.'], ['', '“Sari? Itu… namaku?”\nSuaranya kecil. Suara anak tujuh tahun.'], ['', 'Pintunya kamu buka. Di halaman Nenek sudah menunggu, kafannya rapi.\nIa menggandeng seseorang yang lebih kecil darinya. Tidak satu pun menoleh.'], ['Dipulangkan', 'Akhir rahasia, 4 dari 4']];
  else { store.set('guest', n); q = [['', 'Pagi harinya rumah itu kosong.\nDi buku tamu ada satu nama baru, tintanya masih basah.'], ['', n], ['Daftar tamu', 'Akhir 3 dari 4']]; }
  let i = 0; const nx = () => { if (i < q.length) { const [h, p] = q[i++]; if (i === 2 && k !== 'tamu') Snd.voice(p.split('“')[1] || p, k === 'sari' ? 300 : k === 'pulang' ? 150 : 88, null, { step: .17, g: .5, breath: .3 }); if (i === q.length) Snd.fx.drop(); card(h, p + (i === q.length ? `\n\nKejanggalan ditemukan: ${seen} dari ${World.ANOM.length}\nSalah menebak: ${G.mistakes}. Tertangkap: ${G.caught}.` : ''), nx, i === q.length ? 9000 : 6200); G.mode = 'card'; } else menu(); }; nx();
}
function menu() { G.mode = 'menu'; show('#menu', true); show('#card', false); show('#pause', false); $('#hud').classList.remove('show', 'on'); if (document.exitPointerLock) document.exitPointerLock(); for (const a in amb) amb[a].set(0, .3); if (Snd.ready) { amb.wind && amb.wind.set(.2); } record(); menuScene(); }
function record() { const sv = store.get('save', null); $('#bCont').hidden = !sv; if (sv) $('#bCont').textContent = 'Lanjutkan malam ' + sv.night; const s = store.get('seen', []).length, e = store.get('ends', []).length, g = store.get('guest', null); $('#rec').textContent = e ? `Akhir: ${e} dari 4. Surat: ${Cerita.punya().length} dari ${SURAT.length}. Kejanggalan: ${s} dari ${World.ANOM.length}.${g ? ' Tamu terakhir: ' + g + '.' : ''}` : ''; }
function menuScene() { W = World.build(null, 1, 0, false); G.night = 1; G.rite = 0; G.surat = -1; G.jenis = 'cerita'; G.an = null; G.fl = 1; G.flash = true; G.lampK = 1; G.tear = 0; G.near = 0; tamu = { st: 'sepi', vis: 0 }; ev = { rockA: 0 }; P = { x: .35, z: -5.1, yaw: -.16, pitch: -.03, bob: 0, v: 0 }; lampSet(); }

/* ---------- gambar ---------- */
function drawTamu(x, y, z, ry, lamp, o) {
  // geraknya patah-patah, delapan langkah per detik, dan kepalanya selalu terlambat menoleh
  const T = World.tamuMesh(), w = Math.floor(o.w / .375) * .375, am = o.am, tl = o.sway || 0, cr = o.crawl ? 1 : 0, j = o.jit || .002, tilt = o.tilt || 0, jaw = Math.max(o.jaw || 0, Snd.mulut() * .8);
  E.draw(T.body, { x, y, z, ry, lamp, warp: (a, b, c) => { const X = a + Math.sin(w + b * 5) * am * (2 - b) + tl * b * .15, Z = c + Math.cos(w * .8 + a * 6) * am * (1.9 - b) + (b > 1.2 ? (b - 1.2) * .22 : 0); return cr ? [X, .15 + b * .34 + Math.abs(Z) * .2, Z + b * .55 - .5] : [X, b, Z]; } });
  const f = cr ? .75 : .17, hr = ry + (o.head || 0); E.draw(T.head, { x: x + Math.sin(ry) * f + R(-j, j), y: y + (cr ? .82 : 2.0) + R(-j, j), z: z + Math.cos(ry) * f + R(-j, j), ry: hr, lamp, warp: (a, b, c) => { const B = b < -.03 && c > 0 ? b - jaw * .13 * Math.min(1, (-.03 - b) * 12) : b; return [a + B * tilt, B - a * tilt, c]; } });
}
function render() {
  const D = W.dyn, q = G.mode === 'dead';
  const bob = opt.shake ? 1 : 0; cam.x = P.x; cam.z = P.z; cam.y = 1.6 + Math.sin(P.bob * 8.6) * .022 * bob + Math.sin(G.t * 1.3) * .006; cam.yaw = P.yaw + Math.sin(P.bob * 4.3) * .004 * bob; cam.pitch = P.pitch; cam.roll = 0;
  if (P.hide) { cam.y = 1.52; cam.z += P.hide.ry ? -.37 : .37; }
  E.setFov(72 + Hor.fov * 34 - (G.near || 0) * 5);
  let qf = 1; if (q) {
    const h = G.hit === null ? -1 : G.dt - G.hit, k = G.dk === 1 ? Math.min(1, G.dt / .45) : 0; cam.pitch = .02; if (k) { cam.y = 1.6 - 1.32 * k * k; cam.roll = k * .55; cam.pitch = h < 0 ? .22 * k : .03; }
    if (h >= 0) { cam.roll += Math.sin(h * 31) * (opt.soft ? .01 : .05); cam.yaw += Math.sin(h * 43) * (opt.soft ? .005 : .025); qf = .9; } else qf = G.dk === 2 ? 0 : .45;
  }
  if (G.door) { const f = G.door.t; cam.x += Math.sin(P.yaw) * f * .35; cam.z -= Math.cos(P.yaw) * f * .35; }
  // dinding bernapas saat terancam dan pada malam-malam terakhir
  const br = opt.shake ? Math.max(G.night >= 6 ? .022 : 0, (G.near || 0) * .035) : 0, bt = G.t * 1.9, breathe = br > .004 && G.mode !== 'menu' ? { warp: (x, y, z) => { const a = Math.sin(y * 1.08) * br; return z > -13 ? [x * (1 + a * Math.sin(bt + z * .5)), y, z] : [x, y, z + (z + 14) * a * Math.sin(bt + x * .5)]; } } : undefined;
  E.begin(); for (const m of W.meshes) E.draw(m, breathe);
  const la = (x, y, z) => E.lampAt(x, y, z, W.lamps, World.blocked);
  const od = G.door ? 1 - Math.pow(1 - Math.min(1, G.door.t / .9), 2) : 0;
  E.draw(D.front, { x: -.5, z: .0, ry: G.door && G.door.d === 'front' ? -od * 1.5 : 0, lamp: la(0, 1, -.3) }); E.draw(D.kit, { x: W.XE, z: -14.5, ry: -Math.PI / 2 + (G.door && G.door.d === 'kit' ? -od * 1.5 : 0), lamp: la(W.XE - .3, 1, -14) });
  const cq = G.rite && Cerita.q; E.draw(D.kunci, { x: -1.01, z: -11.2, ry: Math.PI / 2 + (cq ? cq.ikut || !cq.tutup ? 1.25 : .7 : 0), lamp: la(-.8, 1, -11.7) });
  if (G.surat >= 0) { const s = SURAT[G.surat]; E.draw(D.surat, { x: s.x, y: s.y, z: s.z, ry: s.ry, lamp: 60 }); } if (D.buku) E.draw(D.buku, { x: -1.15, y: 1, z: -.16, lamp: la(-1.1, 1.1, -.4) });
  if (cq) { const l = la(-3.7, .9, -13.1) + 16, X = -3.7, Y = .59, Z = -13.1, nf = Math.sin(clamp((cq.naik || 0) * 3.14, 0, 3.14)) * .05; if (cq.s < 3) E.draw(D.api, { x: -2.1, y: .7, z: -14.6, lamp: 200 });
    if (!cq.ikut) { E.draw(D.mayat, { x: X, y: Y, z: Z, lamp: l, warp: (a, b, c) => [a, b + (b > .1 && Math.abs(c) < .5 ? nf : 0), c] }); E.draw(cq.mata ? D.wajahB : D.wajah, { x: X, y: Y + .15, z: Z - .8, lamp: l, warp: (a, b, c) => [a, c, -b] }); for (let i = 0; i < 3; i++) if (cq.s > i || cq.s === i && cq.h > .05) { const k = cq.s > i ? 1 : cq.h; E.draw(D.kafan[i], { x: X, y: Y, z: Z, lamp: l, warp: (a, b, c) => i === 2 ? [a, b * (.2 + k * .8), -1.05 + (c + 1.05) * k] : i === 0 ? [a, b * (.2 + k * .8), .66 + (c - .66) * k] : [a * k, b + nf, c] }); } }
    if (cq.tangan > .02 && !q) { const f = [Math.sin(P.yaw), -Math.cos(P.yaw)], J = World.jariMesh(); for (const m of J) E.draw(m, { x: P.x + f[0] * .42 + f[1] * .3, y: 1.44 - (1 - cq.tangan) * .1, z: P.z + f[1] * .42 - f[0] * .3, ry: -P.yaw + .5, s: 1.5, lamp: 70, warp: (a, b, c) => [a - (1 - cq.tangan) * .16, b * 1.1, c] }); } }
  const cl = la(-.8, 1.85, -6.5), s = G.sec || 0, th = Math.PI / 2, dial = (m, a, o) => E.draw(m, { x: -1 + o, y: 1.85, z: -6.5, ry: th, lamp: cl, warp: (x, y, z) => { const c = Math.cos(a), n = Math.sin(a); return [x * c + y * n, -x * n + y * c, z]; } });
  dial(D.hour, 5.76, .06); dial(D.min, 5.5 + s * .0017, .066); dial(D.sec, s * Math.PI / 30, .072);
  G.bulbs.forEach((b, i) => { const l = b.l, sw = G.an === 'ayun' && i === 2 ? Math.sin(G.t * 2.1) * .5 : Math.sin(G.t * .7 + i) * .012; E.draw(!l.on || G.lampK < .3 ? D.bulbO : l.red ? D.bulbR : D.bulb, { x: l.x, y: G.an === 'lampurendah' && i === 1 ? 1.95 : 2.4, z: l.z, lamp: 20, warp: (x, y, z) => { const c = Math.cos(sw), n = Math.sin(sw), Y = y - .5; return [x * c - Y * n, x * n + Y * c + .5, z]; } }); });
  const ra = ev.rockA || 0; E.draw(D.rock, { x: W.rock.x, z: W.rock.z, ry: W.rock.ry, lamp: la(W.rock.x, .6, W.rock.z), warp: (x, y, z) => { const c = Math.cos(ra), n = Math.sin(ra); return [x, y * c - z * n + Math.abs(n) * .1, y * n + z * c]; } });
  const F = [Math.sin(P.yaw), -Math.cos(P.yaw)];
  if (q) {
    const h = G.hit === null ? -1 : G.dt - G.hit;
    if (G.rite) { const d = 1.1 - Math.min(.42, h * 1.4), N = World.nenekMesh(), X = P.x + F[0] * d, Z = P.z + F[1] * d, jt = opt.soft ? .002 : .01; E.draw(N.body, { x: X, y: -.12, z: Z, ry: -P.yaw, lamp: 9 }); E.draw(N.head, { x: X - F[0] * .06 + R(-jt, jt), y: 1.6 + R(-jt, jt), z: Z - F[1] * .06, ry: -P.yaw, lamp: 12, warp: (a, b, c) => { const B = b < -.03 && c > 0 ? b - Math.min(1, h * 4) * .07 * Math.min(1, (-.03 - b) * 12) : b; return [a + B * .3, B - a * .3, c]; } }); }
    else if (G.dk === 1 && h < 0) { const k = clamp((G.dt - .9) / 1.1, 0, 1); drawTamu(P.x + F[0] * (2.3 - k * 1.2), 0, P.z + F[1] * (2.3 - k * 1.2), -P.yaw, 20, { am: .03, w: G.t * 3 }); }
    else if (h >= 0) { const d = .82 - Math.min(.25, h * 1.1), low = G.dk === 1 ? cam.y - 1.6 : 0; drawTamu(P.x + F[0] * d, low - .33, P.z + F[1] * d, -P.yaw, 22, { am: .03, w: G.t * 8, tilt: G.dk === 2 ? .5 : .12, jit: opt.soft ? .002 : .012, jaw: Math.min(1, h * 5) }); }
  } else if (tamu.vis) { const t = tamu, ln = t.lean || 0; drawTamu(t.x, -.47 * ln, t.z, t.ry, la(t.x, 1.2, t.z) + ln * 62, { am: t.paused ? .008 : .03, w: G.t * (t.st === 'buru' ? 8 : 3), sway: Math.sin(G.t * .8) * .06 * (1 - ln), head: (t.head || 0) * .9, tilt: .28 + ln * .35 }); }
  const ap = Hor.ap; if (ap && ap.k === 'jari') { const l = la(-.8, 1.3, -8.6) + 20; World.jariMesh().forEach((m, i) => { const k = clamp(ap.s * 4 - i, 0, 1); if (k > 0) E.draw(m, { x: -1.0, y: 1.42, z: -8.5, ry: 0, s: 1.9, lamp: l, warp: (a, b, c) => [a * k - (1 - k) * .1, b, c + Math.sin(G.t * 9 + i) * .004 * k] }); }); } else if (ap) drawTamu(ap.x, 0, ap.z, ap.ry, la(ap.x, 1.2, ap.z), { am: .008, w: G.t * 2, tilt: ap.tilt ?? .3, crawl: ap.crawl, jaw: ap.jaw || 0 });
  const red = G.an === 'merah', near = G.near || 0;
  E.resolve({ flash: q ? qf : G.fl, flashRGB: [1.02, .95, .8], amb: P.hide ? [.1, .11, .13] : [.066, .074, .088], lampRGB: red && P.z < -10 ? [1.15, .42, .32] : [1.12, .86, .55], lampK: q && G.dk === 2 && G.hit === null ? 0 : G.lampK, fog: [2, 2, 3], grain: 8 + near * 16, vig: .55 + near * .4 + Math.sin(G.t * 5) * near * .08, gray: q ? 0 : clamp(near * .6 + (G.night - 1) * .035, 0, .75), mx: P.mx || 0, my: (P.my || 0) + .03, fade: G.door ? clamp(1 - (G.door.t - .5) / .5, 0, 1) : q ? clamp((DIE[G.dk] - .05 - G.dt) / .3, 0, 1) : 1, tint: q && G.hit !== null ? G.rite ? [.82, .9, .98] : [1.1, .8, .75] : null, tear: G.tear });
}

/* ---------- putaran utama ---------- */
function frame(d) {
  dt = Math.min(.05, d); G.t += dt; if (capT > 0 && (capT -= dt) <= 0) $('#cap').style.opacity = 0;
  if (G.mode === 'card') { G.next.t -= Math.min(.25, d); if (G.next.t <= 0) { const f = G.next.fn; f(); } return; }
  if (G.mode === 'pause' || G.mode === 'read') return;
  if (G.mode === 'menu') { P.yaw = -.16 + Math.sin(G.t * .23) * .07; G.lampK = Math.random() < .015 ? .45 : G.lampK + (1 - G.lampK) * .2; render(); return; }
  G.tear = Math.max(0, G.tear - dt * 1.6);
  if (G.mode === 'dead') { G.dt += dt; const hitAt = [0, 2.1, 2.3][G.dk]; if (G.hit === null && G.dt > hitAt) shriek(); if (G.dk === 1 && G.dt > .9 && !G.d1) { G.d1 = 1; Snd.fx.drag(Snd.once(P.x, .2, P.z - .4, { ref: 1.4 }), 1); } if (G.dk === 2 && G.dt > .8 && !G.d1) { G.d1 = 1; Snd.voice(G.name, 74, null, { whisper: true, breath: 1.2, step: .32, g: .9 }); say(G.name + '…', false, 1.6); }
    if (G.hit !== null && G.dt - G.hit < .9) G.tear = Math.max(G.tear, opt.soft ? .1 : .5); render(); if (G.dt > DIE[G.dk]) { G.d1 = 0; G.fear = 0; if (G.rite) return Cerita.selesai(false); if (G.jenis !== 'cerita' && G.mistakes + G.caught >= tk().nyawa) return Cerita.tamat(); if (G.caught >= tk().nyawa) return ending('tamu'); const left = [0, 1, 2, 3, 4].filter(i => !G.lost.includes(i)), l = left[Math.random() * left.length | 0]; G.lost.push(l); card('Terbangun', 'Lorong yang sama. Bajumu basah.\nSatu baris di kertas pamali sudah luntur.' + (G.caught === tk().nyawa - 1 ? '\nIa tidak akan melepaskanmu sekali lagi.' : ''), () => startNight(false), 4800); } return; }
  G.nt += dt; if (G.rite) { updPlayer(); Cerita.upd(); if (G.mode !== 'play') return; } else if (G.door) { G.door.t += dt; if (G.door.t > 1.05) { const d = G.door.d; G.door = null; if (G.night === 7) return ending(d === 'front' ? 'patuh' : 'pulang'); return decide(d === 'front'); } } else { updPlayer(); updEvents(); updTamu(); if (G.mode === 'play') { Hor.tick(); (G.score = G.score || Snd.score()).tick(dt, clamp((G.near || 0) + (Hor.busy ? .5 : 0) + G.night * .04, 0, 1)); } if (G.mode !== 'play') return; }
  // senter dan lampu gemetar saat ancaman dekat, tidak pernah lebih dari 3 kedipan per detik
  G.ft = (G.ft || 0) - dt; if (G.ft < 0) { G.ft = R(.38, 1.4); const s = G.near > .45 || G.flick > 0; G.ftar = s && Math.random() < .55 ? R(.35, .6) : 1; G.ltar = s && Math.random() < .5 ? R(.4, .7) : 1; } if (G.flick > 0) G.flick -= dt;
  G.fl += ((G.flash && !(G.fd > 0) ? G.ftar ?? 1 : 0) - G.fl) * Math.min(1, dt * 16); G.lampK += ((G.ltar ?? 1) - G.lampK) * Math.min(1, dt * 9);
  P.mx = (P.mx || 0) * (1 - Math.min(1, dt * 9)); P.my = (P.my || 0) * (1 - Math.min(1, dt * 9));
  Snd.listen({ x: P.x, y: 1.6, z: P.z, yaw: P.yaw }); $('#slat').style.display = P.hide ? 'block' : 'none';
  const tg = G.door ? null : target(); G.tg = tg; const s = tamu.peer > 0 || tamu.cium > 0 ? '~' : tg ? tg.t : ''; if (s !== G.ps) { G.ps = s; $('#pr').innerHTML = s === '~' ? '<b class="n">Spasi</b>Tahan napas' : s ? '<b class="e">E</b>' + s : ''; } render();
}
let last = 0; function loop(t) { requestAnimationFrame(loop); const d = (t - last) / 1000; if (d < .0145) return; last = t; const a = performance.now(); try { Kendali.poll(Math.min(.05, d)); frame(Math.max(.001, d)); } catch (e) { console.error(e); } if (G.mode === 'play' || G.mode === 'menu') E.tune(d, performance.now() - a); }

/* ---------- masukan ---------- */
const cv = $('#cv');
function lock() { if (Kendali.hp()) return; try { const p = cv.requestPointerLock && cv.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
function pause() { if (G.mode !== 'play') return; G.mode = 'pause'; keys = {}; show('#pause', true); $('#pPause').hidden = false; $('#pSet2').hidden = true; Snd.suspend(); if (document.pointerLockElement) document.exitPointerLock(); }
function resume() { show('#pause', false); G.mode = 'play'; Snd.resume(); lock(); }
document.addEventListener('pointerlockchange', () => { const l = !!document.pointerLockElement; if (locked && !l && G.mode === 'play') pause(); locked = l; });
document.addEventListener('mousemove', e => { if (G.mode !== 'play' || !P || !(locked || drag)) return; const k = .0021 * opt.sens, x = clamp(e.movementX, -180, 180), y = clamp(e.movementY, -180, 180); P.yaw += x * k; P.pitch = clamp(P.pitch - y * k, -1.25, 1.25); P.mx = clamp((P.mx || 0) - x * .0009, -.16, .16); P.my = clamp((P.my || 0) - y * .0009, -.12, .12); });
cv.addEventListener('mousedown', () => { if (G.mode === 'play') { if (!locked) { drag = true; lock(); } } }); addEventListener('mouseup', () => drag = false);
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') { if (e.code === 'Enter' && G.mode === 'menu') newGame(); return; } if (/^(Arrow|Space|Tab)/.test(e.code) && G.mode !== 'menu' && G.mode !== 'pause') e.preventDefault(); if (e.repeat) return; keys[e.code] = true;
  if (G.mode === 'read' && (e.code === 'KeyE' || e.code === 'Escape')) { show('#read', false); G.mode = 'play'; Snd.fx.paper(); return; }
  if (G.mode === 'pause' && e.code === 'Escape') return resume(); if (G.mode !== 'play') return;
  if (e.code === 'KeyE' && !G.door) { const t = target(); if (t) t.f(); } else if (e.code === 'KeyF') { if (!P.hide) toggle(); } else if (e.code === 'Escape' || e.code === 'KeyP') pause();
});
addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { keys = {}; pause(); }); addEventListener('resize', () => E.fit()); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); document.title = document.hidden && G.mode === 'pause' ? 'Pintunya belum dikunci' : 'Malam Ketujuh'; });

/* ---------- pengaturan ---------- */
function settings(el, back) {
  el.innerHTML = ''; const row = (t, type, k, a = {}) => { const l = document.createElement('label'); l.append(t); let i; if (type === 'select') { i = document.createElement('select'); for (const [v, n] of a.o) i.add(new Option(n, v)); i.value = opt[k]; } else { i = document.createElement('input'); i.type = type; Object.assign(i, a); type === 'checkbox' ? i.checked = opt[k] : i.value = opt[k]; } i.oninput = () => { opt[k] = type === 'checkbox' ? i.checked : type === 'range' ? +i.value : i.value; store.set('opt', opt); apply(k); }; l.append(i); el.append(l); };
  row('Volume', 'range', 'vol', { min: 0, max: 1, step: .05 }); row('Kepekaan mouse', 'range', 'sens', { min: .2, max: 3, step: .1 }); row('Kecerahan', 'range', 'bright', { min: .5, max: 2.4, step: .1 });
  row('Grafis', 'select', 'q', { o: [['auto', 'Otomatis'], ['darurat', 'Paling ringan (selang-seling)'], ['kentang', 'Kentang'], ['ringan', 'Ringan'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']] });
  row('Suara 3D (matikan jika tersendat)', 'checkbox', 'hrtf'); row('Teks bunyi penting', 'checkbox', 'cap'); row('Kejutan lebih lembut', 'checkbox', 'soft'); row('Goyangan kamera', 'checkbox', 'shake');
  const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
}
function apply(k) { if (!k || k === 'vol') Snd.setVol(opt.vol); if (!k || k === 'bright') E.setTone(opt.bright); if (!k || k === 'q') E.setQuality(opt.q); if (k === 'hrtf') Snd.hrtf = opt.hrtf; }
$('#dif').value = opt.dif; $('#dif').oninput = () => { opt.dif = +$('#dif').value; store.set('opt', opt); }; $('#bFull').onclick = Kendali.full;
const tab = id => { for (const p of ['pMain', 'pHow', 'pSet', 'pCat', 'pMod']) $('#' + p).hidden = p !== id; };
$('#bPlay').onclick = () => newGame(); $('#bCont').onclick = () => newGame(store.get('save', null)); $('#bCatB').onclick = () => tab('pMain');
$('#bMod').onclick = () => { $('#mrec').textContent = Cerita.catatan(); tab('pMod'); }; $('#bModB').onclick = () => tab('pMain'); $('#bTanpa').onclick = () => { tab('pMain'); newGame(null, 'tanpa'); }; $('#bHari').onclick = () => { tab('pMain'); newGame(null, 'harian'); };
$('#bCat').onclick = () => { $('#srt').innerHTML = Cerita.rak(); const s = store.get('seen', []); $('#cat').innerHTML = World.ANOM.map(a => s.includes(a[0]) ? `<li>${a[2 - 1]}</li>` : '<li class="q">belum ditemukan</li>').join(''); tab('pCat'); };
Kendali.init({ stick: true, main: () => G.mode === 'play', look(x, y) { if (G.mode !== 'play') return; P.yaw += x * .0021 * opt.sens; P.pitch = clamp(P.pitch - y * .0021 * opt.sens, -1.25, 1.25); }, buttons: [['Aksi', 'KeyE', 'right:20px;bottom:106px', 1], ['Senter', 'KeyF', 'right:98px;bottom:62px'], ['Napas', 'Space', 'right:20px;bottom:24px', 1], ['Jeda', 'Escape', 'right:20px;top:16px']], pad: { 0: 'KeyE', 2: 'KeyF', 1: 'Space', 9: 'Escape' }, close: [['#read', 'KeyE']], mulai: ['#bPlay', '#bCont', '#bTanpa', '#bHari', '#bRes'] }); $('#bHow').onclick = () => tab('pHow'); $('#bSet').onclick = () => { settings($('#pSet'), () => tab('pMain')); tab('pSet'); }; $('[data-back]').onclick = () => tab('pMain');
$('#bRes').onclick = resume; $('#bQuit').onclick = () => { Snd.resume(); menu(); }; $('#bSet2').onclick = () => { $('#pPause').hidden = true; $('#pSet2').hidden = false; settings($('#pSet2'), () => { $('#pPause').hidden = false; $('#pSet2').hidden = true; }); };
$('#nm').value = store.get('name', '');
