'use strict';
/* ============================================================================
   AIR HITAM - alur permainan, pemain, otak Spinosaurus, sutradara, antarmuka

   Dua aturan yang dipegang seluruh berkas ini:
   - S.up  : kepalanya di atas air. Ia MELIHAT. Pemain di bawah air tidak terlihat.
   - !S.up : kepalanya di bawah air. Ia MERABA getaran (P.vib). Diam = tidak ada.
   Tidak ada pengetahuan lain yang diberikan kepadanya, dan bunyinya selalu
   berasal dari posisinya yang sebenarnya.
   ========================================================================== */
const $ = (i) => document.getElementById(i), rand = (a, b) => a + Math.random() * (b - a);
const CFG = Object.assign({ q: 'auto', v: .6, s: 1, b: 1, f: false }, (() => { try { return JSON.parse(localStorage.airhitam || '{}'); } catch (e) { return {}; } })());
const saveCfg = () => { try { localStorage.airhitam = JSON.stringify(CFG); } catch (e) { } };
const STAGE = [.35, .95, 1.55, 2.15], NV = 3;
const NOTES = [
  ['Buku jaga, 12 November', 'Saringan air nomor dua tersumbat lagi. Kami angkat dengan derek. Isinya keramba ikan Pak Salim, masih utuh, tapi ikannya habis.\n\nJaringnya tidak putus. Jaringnya digigit.'],
  ['Untuk regu malam', 'Kalau punggungnya di atas air, ia memakai mata.\n\nWawan menyelam di bawah tangga dan ia lewat begitu saja, satu meter di atas kepalanya. Jadi kalau ia melihatmu, masuklah ke air.\n\nAku tahu bagaimana kedengarannya.'],
  ['Untuk regu malam, lagi', 'Kalau airnya kosong, jangan percaya. Ia di bawah, dan ia meraba. Riak dari satu langkah saja cukup.\n\nBerhenti. Tunggu. Ia harus naik mengambil napas, dan embusannya pasti terdengar.'],
  ['Gudang', 'Kaleng cat kosong jangan dibuang.\n\nLempar yang jauh ke air waktu ia menyelam. Ia mendatangi guncangan yang paling baru, bukan yang paling dekat.\n\nIni pernah menyelamatkan tanganku yang kiri.'],
  ['Ditulis dengan pensil', 'Moncongnya muncul tepat di depanku. Matanya terbuka, tapi berselaput, seperti kaca berembun. Ia sedang mencium, bukan melihat.\n\nAku tidak bergerak. Rasanya satu jam. Arlojiku bilang sebelas detik.'],
  ['Halaman terakhir', 'Kalau turbin habis, naikkan airnya dan berenanglah ke pintu cerobong. Tidak ada jalan lain ke atas.\n\nYang masuk lewat terowongan cuma satu. Itu sudah kuhitung.\n\nYang belum kuhitung yang tinggal di waduk.']
];
const TIPS = {
  see: ['Ia melihatmu', 'Saat punggung dan matanya di atas air, ia mencari dengan mata. Menyelamlah sebelum ia sampai, atau putuskan pandangannya.'],
  feel: ['Ia merasakanmu', 'Saat ia menyelam, setiap gerakan di air sampai kepadanya. Berhentilah total, atau naik ke tempat kering.'],
  peek: ['Kamu bergerak', 'Kalau hanya moncongnya yang muncul, ia sedang mencium. Tetap diam sampai ia tenggelam lagi.'],
  edge: ['Terlalu dekat ke air', 'Tempat kering hanya aman bila jauh dari tepi. Lehernya menjangkau hampir tiga meter.'],
  drown: ['Kehabisan napas', 'Napasmu cukup untuk empat belas detik. Garis di bawah layar memendek bersamanya.'],
  final: ['Ditarik kembali', 'Air bergolak sebelum ia melompat, dan ia mengincar tempatmu saat itu. Lepaskan palang, menjauh, lalu kembali.'],
  water: ['Air menyusulmu', 'Di menara, tetaplah di atas permukaan. Palang boleh ditinggal sebentar, putarannya tidak hilang.']
};

const G = window.G = { st: 'load', t: 0, dt: 0, fear: 0, shake: 0, sched: [], stats: {}, dbg: { stop: false, god: false, speed: 1 }, loops: {}, items: [], shots: [], parts: [], log: [], taught: {}, stage: 0 };
let R, D, P, S;
const RAD = .3, STAND = 1.62, CROUCH = .98, BREATH = 14;
const after = (s, f) => G.sched.push({ t: s, f });
const calm = () => CFG.f ? .3 : 1;
const arr = (o) => !o ? [] : Array.isArray(o) ? o : [o];
const W = () => Level.water;
const xy = (q) => !q ? null : q.x === undefined ? q : [q.x, q.z];
const mmss = (s) => Math.floor(s / 60) + '.' + String(Math.floor(s % 60)).padStart(2, '0');
const note = (e, x) => { if (G.log.length < 6000) G.log.push([+(G.stats.time || 0).toFixed(1), e, x]); };

/* ============================ TEKS & HUD =================================== */
let subT = 0, objT = 0;
function sub(t, s) { $('sub').textContent = t; $('sub').style.opacity = 1; subT = s || 4; }
function obj(t, small, s) { if (t) { $('obj').textContent = t; if (small) { const e = document.createElement('small'); e.textContent = small; $('obj').append(e); } } $('obj').style.opacity = 1; objT = s || 8; }
function teach(id, t, s) { if (G.taught[id]) return; G.taught[id] = 1; sub(t, s || 4.5); }
function screen(n) { for (const e of document.querySelectorAll('.scr')) e.classList.toggle('on', e.id === n); $('load').style.display = n === 'load' ? 'flex' : 'none'; $('hud').style.display = n ? 'none' : 'block'; }
function hudInv() { const b = Math.ceil(P.bat * 100); $('inv').innerHTML = `<span><b>${P.cans}</b>kaleng</span><span><b style="${b <= 15 ? 'color:#e0ab1b' : ''}">${b}%</b>senter</span>`; }
/* mistar duga: tinggi air bangunan dan tinggi matamu pada mistar yang sama */
function drawGauge() {
  const c = $('gauge'), x = c.getContext('2d'), w = c.width, h = c.height, lo = P.tower ? P.ey - 7 : -2.4, hi = P.tower ? P.ey + 4 : 4.2, y = (v) => h - (v - lo) / (hi - lo) * h; x.clearRect(0, 0, w, h);
  x.fillStyle = 'rgba(4,12,13,.55)'; x.fillRect(0, 0, 26, h); const wy = clamp(y(W()), 0, h); x.fillStyle = 'rgba(46,112,106,.75)'; x.fillRect(0, wy, 26, h - wy); x.fillStyle = 'rgba(195,216,210,.8)'; x.fillRect(0, wy, 30, 1.5);
  x.font = '700 12px "DIN Condensed","Avenir Next Condensed","Arial Narrow",sans-serif'; for (let i = Math.ceil(lo * 5); i < hi * 5; i++) { const v = i / 5, k = i % 5 === 0; x.fillStyle = k ? 'rgba(195,216,210,.9)' : 'rgba(195,216,210,.4)'; x.fillRect(0, y(v), k ? 11 : 6, 1); if (k) x.fillText(v, 14, y(v) + 4); }
  if (!P.tower) for (let i = G.stage + 1; i < 4; i++) { x.fillStyle = 'rgba(224,171,27,.55)'; for (let q = 0; q < 26; q += 6) x.fillRect(q, y(STAGE[i]), 3, 1.5); }
  const e = clamp(y(P.ey), 4, h - 4); x.fillStyle = '#e0ab1b'; x.beginPath(); x.moveTo(30, e); x.lineTo(40, e - 5); x.lineTo(40, e + 5); x.fill();
}
/* garis air di bawah layar: panjangnya napas, riaknya getaran yang kamu buat */
function drawWave() {
  const c = $('wave'), x = c.getContext('2d'), w = c.width, h = c.height; x.clearRect(0, 0, w, h); const a = P.breath < .995 || P.under ? 1 : P.wet ? .65 : .16;
  const L = (w / 2 - 4) * P.breath, v = P.vib, low = P.breath < .32; x.strokeStyle = low ? `rgba(224,171,27,${a})` : `rgba(195,216,210,${a})`; x.lineWidth = 2; x.beginPath();
  for (let i = -L; i <= L; i += 2) { const e = 1 - Math.pow(Math.abs(i) / (L + 1), 4), y = h / 2 + (Math.sin(i * .13 - G.t * 9) * 13 * v + Math.sin(i * .31 + G.t * 13) * 5 * v * v) * e; i === -L ? x.moveTo(w / 2 + i, y) : x.lineTo(w / 2 + i, y); } x.stroke();
}

/* ============================ PEMAIN ======================================= */
function newPlayer(s) {
  s = s || D.spawn; const f = Level.floor(s.x, s.z, s.y);
  const p = { x: s.x, z: s.z, y: f, yaw: s.yaw || 0, pitch: 0, h: STAND, ey: f + STAND, vx: 0, vz: 0, vy: 0, mode: 'walk', under: false, wet: false, breath: 1, choke: 0, sta: 1, wind: false, bat: 1, light: true, crouch: false, cans: 0, bob: 0, stroke: 0, acc: 0, vib: 0, pulse: 0, still: 0, roll: 0, climb: null, tower: false, dep: 0, zone: '', sump: 0, drip: 0, dive: 0 };
  if (W() - f > 1.3) { p.mode = 'swim'; p.ey = W() + .13; p.y = p.ey - 1.5; } return p;
}
const pd = (x, z) => hyp(P.x - x, P.z - z);
/* di lorong rendah garis pandang bawaan masuk ke langit-langit; pada jarak dekat cukup air terbuka di antaranya */
const losP = (x, z) => P.tower || Level.los(x, z, P.x, P.z) || hyp(x - P.x, z - P.z) < 3.4 && swimLine(x, z, P.x, P.z);
/* pandangan mata: dari matanya di atas air ke mata pemain */
const losE = () => P.tower ? true : Level.los(S.x, S.z, P.x, P.z, W() + .75, Math.max(P.ey, W() + .1));
const FL = (x, z) => Level.floor(x, z, Level.mode ? P.y : undefined), CL = (x, z) => Level.ceil(x, z, Level.mode ? P.y : undefined);
/* permukaan air setempat: di kantong udara lebih rendah daripada di luar */
const PW = () => Level.mode || !Level.surfaceAt ? W() : Level.surfaceAt(P.x, P.z);

/* satu langkah mendatar; true bila bergeser */
function tryStep(nx, nz) {
  const w = PW(), q = Level.collide(nx, nz, RAD, P.mode === 'walk' ? P.y : P.mode === 'swim' ? w - 1.45 : P.ey - .5, P.mode === 'dive' ? undefined : Math.max(P.mode === 'walk' ? P.y + 1.15 : -9, P.dep > .2 ? w + .2 : -9)); nx = q[0]; nz = q[1]; const dx = nx - P.x, dz = nz - P.z, d = hyp(dx, dz); if (d < 1e-5) return false;
  const c0 = FL(P.x, P.z);
  for (const lead of [0, RAD]) {
    const x = nx + dx / d * lead, z = nz + dz / d * lead, f = FL(x, z), c = CL(x, z);
    if (P.mode === 'dive') {
      if (c - f < .6) return false; if (c - .16 < P.ey - .1) { P.push = -1; return false; }
      if (f + .32 > P.ey + .1) { if (f + .32 < w - .3) P.push = 1; return false; }
    } else {
      const sw = P.mode === 'swim', base = sw ? c0 : P.y;
      if (c < w + .19 && w > f) return false;
      if (c - Math.max(f, sw ? w - 1 : f) < 1.15) return false;
      if (sw ? f > w - 1.05 && f - c0 > .3 : f - base > .56) { if (P.dep > .9 && f <= w + .56) startClimb(nx + dx / d * .55, nz + dz / d * .55, f); return false; }
    }
  }
  P.x = nx; P.z = nz; return true;
}
function startClimb(x, z, f) { const q = Level.collide(x, z, RAD, f), f2 = FL(q[0], q[1]); if (Math.abs(f2 - f) > .5) return; P.climb = { t: 0, x0: P.x, z0: P.z, e0: P.ey, x1: q[0], z1: q[1], y1: f2 }; Snd.play('splash_small', { vol: .5 }); P.pulse = Math.max(P.pulse, .35); }

function updPlayer(dt) {
  const k = Input.k, h = Input.hit, s = .0021 * CFG.s, w = PW();
  P.yaw += Input.dx * s; P.pitch = clamp(P.pitch - Input.dy * s, -1.42, 1.42); P.lintel = Math.max(0, (P.lintel || 0) - dt); P.push = 0;
  if (h.KeyF) { P.light = !P.light; Snd.play('click', { vol: .6 }); }
  if (P.light && P.bat > 0) { const b = P.bat; P.bat = Math.max(0, b - dt / 430); if (Math.ceil(b * 100) !== Math.ceil(P.bat * 100)) hudInv(); if (P.bat < .15) teach('bat', 'Senterku mulai lemah. F untuk memadamkannya.', 4); }
  if (h.KeyC || h.ControlLeft) P.crouch = !P.crouch;
  const F = FL(P.x, P.z); P.dep = w - F; P.wet = P.dep > .1 && P.y < w - .08;
  if (P.climb) return climb(dt);
  let mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), mz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0); const l = hyp(mx, mz), mv = l > 0; if (l > 1) { mx /= l; mz /= l; }
  const run = (k.ShiftLeft || k.ShiftRight) && mv && !P.wind; if (run) P.crouch = false; const slow = P.crouch;
  if (run) { P.sta -= dt / 7; if (P.sta <= 0) { P.sta = 0; P.wind = true; if (!P.under) Snd.play('breath_scared', { vol: .7 }); } } else { P.sta = Math.min(1, P.sta + dt / 6); if (P.sta > .35) P.wind = false; }
  const c = Math.cos(P.yaw), n = Math.sin(P.yaw);

  /* --- pilih cara bergerak --- */
  const canDive = P.dep > .82 && P.choke < 1.6;
  if (P.mode !== 'dive' && k.Space && canDive && P.y < w - .5) { P.mode = 'dive'; P.vy = -1.9; P.dive = 0; if (P.ey > w) { Snd.play('dive_p', { vol: .6 }); P.pulse = Math.max(P.pulse, .22); Water.ripple(P.x, P.z, .5, 2.4); } note('dive'); }
  else if (P.mode !== 'dive' && h.Space && P.wet && P.dep <= .82) sub('Terlalu dangkal untuk menyelam.', 2);
  if (P.mode === 'walk' && P.dep > 1.32 && P.y < w - 1.2) { P.mode = 'swim'; teach('swim', 'Tahan Spasi untuk menyelam.', 4); } else if (P.mode === 'swim' && P.dep < 1.2) { P.mode = 'walk'; P.y = F; P.h = P.ey - F; }

  let sp, vt = 0;
  if (P.mode === 'dive') {
    P.dive += dt; sp = run ? 2.5 : slow ? .8 : 1.55; const cp = Math.cos(P.pitch), sy = Math.sin(P.pitch), fx = (c * cp * mz - n * mx) * sp, fz = (n * cp * mz + c * mx) * sp;
    P.vx = damp(P.vx, fx, 3.2, dt); P.vz = damp(P.vz, fz, 3.2, dt); let vy = sy * mz * sp; const hold = k.Space && P.choke < 1.6;
    if (hold) { if (!mv || P.ey > w - .55) vy += clamp((w - .85 - P.ey) * 1.5, -1.5, .1); } else vy = 1.35;
    P.vy = damp(P.vy, vy, 4, dt); vt = run ? 1 : mv ? (slow ? .1 : .36) : 0;
  } else if (P.mode === 'swim') { sp = run ? 2.6 : slow ? .85 : 1.65; if (mz < 0) sp *= .7; P.vx = damp(P.vx, (c * mz - n * mx) * sp, 2.6, dt); P.vz = damp(P.vz, (n * mz + c * mx) * sp, 2.6, dt); vt = run ? 1 : mv ? (slow ? .1 : .5) : 0; }
  else {
    const wd = clamp(P.dep / 1.25, 0, 1), dr = (P.wet ? lerp(1, .56, Math.sqrt(wd)) : 1) * (P.tower ? .78 : 1); sp = (slow ? 1.25 : run ? 4.3 : 2.45) * dr * (mz < 0 ? .75 : 1); const a = P.wet ? lerp(11, 4.5, wd) : 11; P.vx = damp(P.vx, (c * mz - n * mx) * sp, a, dt); P.vz = damp(P.vz, (n * mz + c * mx) * sp, a, dt);
    vt = P.wet ? (run ? 1 : mv ? (slow ? .1 : .5) : 0) * (.55 + .45 * smooth(.1, .7, P.dep)) : 0;
  }
  /* --- geser, meluncur di dinding --- */
  const ox = P.x, oz = P.z, sx = P.vx * dt, sz = P.vz * dt; if (hyp(sx, sz) > 1e-5 && !tryStep(P.x + sx, P.z + sz) && !P.climb) { if (!(Math.abs(sx) > 1e-5 && tryStep(P.x + sx, P.z)) && !P.climb && Math.abs(sz) > 1e-5) tryStep(P.x, P.z + sz); }
  const mvd = hyp(P.x - ox, P.z - oz); if (mvd < hyp(sx, sz) * .3) { P.vx *= .6; P.vz *= .6; if (!P.climb) vt *= .5; }

  /* --- tegak --- */
  const f = FL(P.x, P.z), cl = CL(P.x, P.z), was = P.under;
  if (P.mode === 'dive') {
    if (P.push) P.vy = P.push * 2; const hold = k.Space && P.choke < 1.6, top = Math.min(hold ? w - .3 : 99, cl - .16), lo = f + .32; P.ey += P.vy * dt; if (P.ey > top) { P.ey = Math.max(top, P.ey - 3 * dt); if (P.vy > 0) P.vy = 0; } if (P.ey < lo) { P.ey = Math.min(lo, P.ey + 3 * dt); if (P.vy < 0) P.vy = 0; }
    P.sump = cl < w + .1 ? P.sump + dt : 0; P.y = P.ey - .5;
    if (!hold && P.ey >= w - .02 && cl > w + .28) { P.mode = w - f > 1.25 ? 'swim' : 'walk'; P.y = P.mode === 'walk' ? f : P.ey - 1.5; P.h = P.ey - f; }
  } else if (P.mode === 'swim') { P.vy = 0; const t = Math.min(w + .13 + Math.sin(G.t * 1.7) * .022, cl - .16); P.ey = damp(P.ey, t, P.ey < w ? 5 : 3.4, dt); P.y = Math.max(P.ey - 1.5, f); }
  else {
    if (P.y > f + .03) { P.vy -= 13 * dt; const wasDry = P.y > w; P.y = Math.max(f, P.y + P.vy * dt); if (wasDry && P.y < w && w - f > .5) { const e = clamp(-P.vy / 6, .2, 1); Snd.play(e > .5 ? 'splash_big' : 'splash_small', { vol: .5 + e * .4 }); P.pulse = Math.max(P.pulse, .5 + e * .5); Water.ripple(P.x, P.z, .6 + e, 4); } if (P.y <= f) { if (P.vy < -4) G.shake = Math.max(G.shake, .25); P.vy = 0; } } else { P.y = Math.abs(f - P.y) > .02 ? damp(P.y, f, 14, dt) : f; P.vy = 0; }
    let t = P.crouch ? CROUCH : STAND; t = Math.min(t, cl - f - .13); if (P.crouch) t = Math.max(t, Math.min(P.dep + .14, STAND)); P.h = damp(P.h, t, P.h < .6 ? 4 : 8, dt); P.ey = P.y + P.h; if (P.dep > .4 && P.ey < w + .06 && cl > w + .2 && P.y < w) { P.ey = Math.max(P.ey, w + .05); P.h = P.ey - P.y; }
  }
  /* --- di bawah air? napas --- */
  P.under = P.ey < w - .015; if (was !== P.under) surfaceCross();
  if (P.under) {
    P.breath = Math.max(0, P.breath - dt / BREATH * (run ? 1.35 : 1)); G.stats.under += dt; if (P.breath <= 0) { if (!P.choke) { Snd.play('bubbles', { vol: 1 }); teach('air', 'Udara!', 2); } P.choke += dt; if (P.choke > 3.4 && !G.dbg.god) return startKill('drown'); }
    P.bubT = (P.bubT || 0) - dt; if (P.bubT < 0) { P.bubT = rand(1.6, 3.4) * (.5 + P.breath); Snd.play('bubbles', { vol: .22 }); for (let i = 0; i < 6; i++) G.parts.push(bubble(P.x + c * .3 + rand(-.1, .1), P.ey - .15, P.z + n * .3 + rand(-.1, .1))); }
  } else { P.breath = Math.min(1, P.breath + dt / 4); P.choke = 0; }

  /* --- getaran, bunyi, riak --- */
  P.pulse = Math.max(0, P.pulse - dt * 1.4); const tv = Math.max(P.wet || P.under ? vt : 0, P.pulse); P.vib = damp(P.vib, tv, tv > P.vib ? 9 : 5, dt); if (P.vib < .012) P.vib = 0;
  P.still = P.vib < .08 ? P.still + dt : 0; P.acc += mvd; P.bob += mvd * (P.mode === 'walk' ? 2 : 1.4); P.stroke += dt * (mv && P.mode !== 'walk' ? (run ? 3.6 : slow ? 1.4 : 2.3) : .7);
  if (P.mode === 'walk') { const sl = run ? 1.5 : slow ? .95 : 1.15; if (P.acc > sl) { P.acc = 0; if (P.wet) { Snd.play('wade', { vol: slow ? .14 : run ? .75 : .42 }); Water.ripple(P.x, P.z, slow ? .15 : run ? .8 : .45, slow ? 1 : 2.4); } else Snd.play(P.tower || f > .3 ? 'step_metal' : 'step_hard', { vol: slow ? .1 : run ? .6 : .32, reverb: .4 }); } }
  else if (mv && P.acc > (run ? 1.5 : 1.35)) { P.acc = 0; Snd.play('swim', { vol: P.under ? .25 : slow ? .12 : run ? .7 : .4 }); if (!P.under) Water.ripple(P.x, P.z, slow ? .12 : run ? .9 : .4, 2.6); }
  if (!P.under && P.wet && mvd / dt > .5) Water.wake(P.x, P.z, Math.atan2(P.vz, P.vx), mvd / dt);
  P.roll = damp(P.roll, mx * -.02 + (P.mode === 'walk' ? 0 : Math.sin(P.stroke * 2) * (P.under ? .02 : .032) * (mv ? 1 : .5)), 4, dt); P.drip = Math.max(0, P.drip - dt);
  if (mv && P.mode !== 'dive' && P.dep > .8) { const a = Math.atan2(P.vz, P.vx), x = P.x + Math.cos(a) * .75, z = P.z + Math.sin(a) * .75; if (FL(x, z) < w - .8 && CL(x, z) < w + .19 && CL(x, z) > -50) P.lintel += dt * 2; } if (P.lintel > .5 && P.mode !== 'dive') teach('sump', 'Lorong ini tergenang sampai langit-langit. Aku harus menyelam.', 4.5);
  if (h.Mouse0 || h.KeyG) throwCan(); useItems(dt);
}
/* naik ke tepi: tubuh basah yang berat, tangan dulu baru badan */
function climb(dt) {
  const q = P.climb; q.t += dt / .95; const a = smooth(0, .55, q.t), b = smooth(.35, 1, q.t); P.ey = lerp(q.e0, q.y1 + 1.0, a); P.x = lerp(q.x0, q.x1, b); P.z = lerp(q.z0, q.z1, b); P.pitch = damp(P.pitch, clamp(P.pitch, -.5, .35), 5, dt); P.roll = Math.sin(q.t * Math.PI) * .07; const was = P.under; P.under = P.ey < PW() - .015; if (was !== P.under) surfaceCross();
  P.pulse = 0; P.vib = damp(P.vib, q.t < .5 ? .35 : 0, 6, dt); P.still = 0; if (q.t >= 1) { P.climb = null; P.mode = 'walk'; P.y = q.y1; P.h = P.ey - P.y; P.vx = P.vz = P.vy = 0; P.wet = P.y < W() - .08; }
}
function surfaceCross() { if (P.under) return; P.drip = 2.2; Snd.play('surface_p', { vol: P.breath < .4 ? .9 : .4 }); if (P.breath < .3) P.pulse = Math.max(P.pulse, .4); Water.ripple(P.x, P.z, .5, 2); }
function bubble(x, y, z) { return { k: 'b', p: [x, y, z], v: [rand(-.1, .1), rand(.5, 1), rand(-.1, .1)], l: 3, s: rand(.006, .02) }; }

/* ============================ SPINOSAURUS ================================== */
/* S.x,S.z = kepala. Badan terseret di belakangnya seperti gandengan (S.L meter). */
function newSpino(o) {
  return Object.assign({ rig: o.rig, sk: o.sk, sail: o.sail, def: o.def, L: o.L }, { x: 0, z: 0, y: 0, yaw: 0, st: 'off', t: 0, up: false, k: 0, peek: 0, rear: 0, spd: 0, want: 0, ph: 0, path: null, pi: 0, rep: 0, aware: 0, see: false, last: null, lost: 0, menace: 0, relief: 0, mt: 14, call: 8, wait: 0, jaw: 0, jawT: 0, hy: 0, hyT: 0, hp: 0, roll: 0, tail: 0, neck: 0, sx: 0, sz: 0, slow: 0, eyeW: [], peekCd: 60, overCd: 25, aim: null, pull: 0, macet: 0, macetMax: 0, wk: 0, sw: 1, sub: 1 });
}
const sD = () => hyp(S.x - P.x, S.z - P.z);
const sHunt = () => S.st === 'rush' || S.st === 'lunge' || S.st === 'kill';
function sSay(n, o) { const y = S.up || S.k > .5 ? W() + .4 : W() - .8; G.sign = 0; return Snd.play(n, Object.assign({ pos: [S.x, y, S.z], ref: 3.5, reverb: .4, muffle: losP(S.x, S.z) ? 0 : .5 }, o)); }
function sSet(st) { if (S.st === st) return; note('st', st + ' ' + sD().toFixed(0) + (S.up ? ' atas' : ' bawah')); S.st = st; S.t = 0; }
/* peralihan selalu bertanda: embusan napas saat muncul, gelegak saat menyelam */
function sUp(v) {
  if (S.up === v) return; if (v && lowRoof()) { S.mt = 1.5; return; } S.up = v; S.mt = v ? rand(12, 19) : rand(14, 23);
  if (v) { sSay('spino_breath', { vol: .95, ref: 5 }); Water.ripple(S.x, S.z, 1.2, 5); after(.7, () => mist(12, 1)); }
  else { sSay('dive', { vol: .9, ref: 4.5 }); Water.ripple(S.x, S.z, 1, 4); for (let i = 0; i < 10; i++) after(i * .18, () => G.parts.push(foam(S.x + rand(-.5, .5), S.z + rand(-.5, .5)))); }
}
function nosePos() { const m = S.sk.m, p = S.rig.point(6, (S.def.nose || [S.def.mouth])[0]); return [m[0] * p[0] + m[8] * p[2] + m[12], p[1] + m[13], m[2] * p[0] + m[10] * p[2] + m[14]]; }
function mist(n, f) { const q = nosePos(), c = Math.cos(S.yaw), s = Math.sin(S.yaw), y = Math.max(q[1], W() + .08); for (let i = 0; i < n; i++) G.parts.push({ k: 'm', p: [q[0], y, q[2]], v: [c * rand(.1, .8) * f + rand(-.3, .3), rand(.5, 1.6) * f, s * rand(.1, .8) * f + rand(-.3, .3)], l: rand(.8, 1.5), s: rand(.1, .28) }); }
const foam = (x, z) => ({ k: 'f', p: [x, W() + .02, z], v: [0, 0, 0], l: rand(.5, 1.1), s: rand(.03, .08) });
function splash(x, z, n) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), r = rand(.5, 2.6); G.parts.push({ k: 's', p: [x + Math.cos(a) * .5, W() + .05, z + Math.sin(a) * .5], v: [Math.cos(a) * r, rand(2, 6), Math.sin(a) * r], l: rand(.6, 1.2), s: rand(.012, .04) }); } }
const lowRoof = () => !P.tower && Level.ceil(S.x, S.z) < W() + 1;
const nearSwim = (x, z) => xy(Level.near('swim', x, z));
function sGo(x, z) { S.rep = .5; let p = Level.route(S.x, S.z, x, z, 'swim'); if (!p) { const q = nearSwim(x, z); if (q) p = Level.route(S.x, S.z, q[0], q[1], 'swim'); } S.path = p; S.pi = 0; return p; }
function clearSwim(x0, z0, x1, z1) { const d = hyp(x1 - x0, z1 - z0), n = Math.ceil(d / .45), nx = -(z1 - z0) / (d || 1) * .5, nz = (x1 - x0) / (d || 1) * .5; if (d > 14) return false; for (let i = 1; i <= n; i++) { const a = i / n, x = lerp(x0, x1, a), z = lerp(z0, z1, a); if (!Level.swimmable(x, z) || !Level.swimmable(x + nx, z + nz) || !Level.swimmable(x - nx, z - nz)) return false; } return true; }
const swimLine = (x0, z0, x1, z1) => { const n = Math.ceil(hyp(x1 - x0, z1 - z0) / .2); for (let i = 1; i <= n; i++) if (!Level.swimmable(lerp(x0, x1, i / n), lerp(z0, z1, i / n))) return false; return true; };
/* berenang mengikuti jalur; true bila sampai */
function sMove(dt) {
  if (!S.path || S.pi >= S.path.length) { S.want = 0; S.spd = damp(S.spd, 0, 3, dt); return true; }
  S.look = (S.look || 0) - dt; if (S.look < 0) { S.look = .12; for (let i = Math.min(S.path.length - 1, S.pi + 4); i > S.pi; i--) if (clearSwim(S.x, S.z, S.path[i][0], S.path[i][1])) { S.pi = i; break; } }
  const t = S.path[S.pi], dx = t[0] - S.x, dz = t[1] - S.z, d = hyp(dx, dz), nx1 = S.path[S.pi + 1]; if (d < .35 || nx1 && d < .7 && swimLine(S.x, S.z, nx1[0], nx1[1])) { S.pi++; return S.pi >= S.path.length; }
  const ty = Math.atan2(dz, dx), da = angDiff(S.yaw, ty), fast = S.want > 3.5, turn = Math.abs(da) > 1.9; S.spd = damp(S.spd, S.want * (turn ? .35 : Math.max(.45, Math.cos(da))), S.want > S.spd ? 2.4 : 3.5, dt);
  const hx = S.x - Math.cos(S.yaw) * S.L, hz = S.z - Math.sin(S.yaw) * S.L, v = Math.min(S.spd * dt, d), nx = S.x + dx / d * v, nz = S.z + dz / d * v; if (Level.swimmable(nx, nz) || !Level.swimmable(S.x, S.z)) { S.x = nx; S.z = nz; } else if (Level.swimmable(nx, S.z)) S.x = nx; else if (Level.swimmable(S.x, nz)) S.z = nz;
  if (!turn) S.yaw = Math.atan2(S.z - hz, S.x - hx); const rt = (fast ? 2.3 : 1.25) + (turn ? .9 : 0), d2 = angDiff(S.yaw, ty); S.yaw += clamp(d2, -rt * dt, rt * dt); S.bend = damp(S.bend || 0, clamp(-da * .5, -.6, .6), 3, dt); return false;
}
/* pengawas macet: ingin bergerak tetapi tidak berpindah */
function sWatch(dt) {
  if (S.want > .4 && S.path && S.pi < S.path.length) { S.slow += dt; if (hyp(S.x - S.sx, S.z - S.sz) > .5) { S.sx = S.x; S.sz = S.z; S.slow = 0; S.fix = 0; } } else { S.slow = 0; S.sx = S.x; S.sz = S.z; } S.macetMax = Math.max(S.macetMax, S.slow);
  if (S.slow > 1.6 * (1 + (S.fix || 0) * .5)) { S.fix = (S.fix || 0) + 1; S.macet++; note('macet', S.st + ' ' + S.x.toFixed(1) + ',' + S.z.toFixed(1)); const q = nearSwim(S.x + rand(-1, 1) * S.fix, S.z + rand(-1, 1) * S.fix); if (q) { S.x = lerp(S.x, q[0], .6); S.z = lerp(S.z, q[1], .6); } const e = S.path[S.path.length - 1]; if (S.fix > 1 || !sGo(e[0], e[1])) { const n = farNode(6, 40); if (n) sGo(n.x, n.z); } }
}
const nodes = () => D.swimNodes.filter(n => Level.swimmable(n.x, n.z));
function farNode(a, b) { const all = nodes(), l = all.filter(n => { const d = hyp(n.x - S.x, n.z - S.z); return d > a && d < b; }), m = l.length ? l : all; return m[Math.random() * m.length | 0]; }
/* pilih titik jelajah: makin tinggi tahap, makin dekat ke daerah pemain */
function patrolNode() {
  const want = lerp(14, 6, clamp(G.stage / 3 + (G.sign > 35 ? .5 : 0), 0, 1)); let b = null, bs = -1e9;
  for (const n of nodes()) { const d = pd(n.x, n.z), e = hyp(n.x - S.x, n.z - S.z); if (e < 4) continue; const s = rand(0, 9) - Math.abs(d - want) * (S.relief > 0 ? -.8 : 1) - (n === S.node ? 6 : 0) - (n === S.node0 ? 3 : 0); if (s > bs) { bs = s; b = n; } } S.node0 = S.node; S.node = b; return b || farNode(3, 99);
}
/* guncangan di air selain gerakan pemain: kaleng, katup */
function thump(x, z, r, kind) {
  if (!['patrol', 'leave', 'stare', 'probe', 'search', 'hover', 'rush', 'peekgo'].includes(S.st)) return; const d = hyp(S.x - x, S.z - z) * (Level.los(S.x, S.z, x, z) ? 1 : 1.25); if (d > r) return;
  if (kind === 'can') { if (S.st === 'rush' && (S.up || sD() < 5)) return; if (S.up) { S.turn = [x, z]; S.turnT = 1.8; return; } S.aware = .5; S.last = [x, z]; S.lure = 9; note('umpan', d.toFixed(0)); S.st = ''; sSet('probe'); sGo(x, z); return; }
  if (S.st === 'rush' || S.st === 'hover' || S.st === 'leave' && d > 12) return; S.aware = Math.min(.8, S.aware + .2 * (1 - d / r) + .06); S.last = [x, z]; if (S.aware > .4 && S.st !== 'probe' && S.st !== 'stare') { sSet('probe'); sGo(x, z); }
}
const reach = () => P.y <= W() + 1.35;
function sSense(dt) {
  const d = sD(), los = S.k > .55 ? losE() : losP(S.x, S.z), ease = G.ease || 1, dull = S.st === 'leave' ? .45 : 1; S.see = false; S.feel = false; if (G.st !== 'play') return;
  if (S.k > .55 && S.st !== 'peek') {
    const a = Math.abs(angDiff(S.yaw + S.hy * .9, Math.atan2(P.z - S.z, P.x - S.x))), li = Level.light(P.x, P.ey, P.z), lit = clamp(Math.max(li[0], li[3]) * 1.2, 0, 1); const rng = (8.5 + lit * 5 + (P.light && P.bat > 0 ? 6 : 0)) * (P.crouch && P.still > .4 ? .75 : 1) * ease * dull;
    if (!P.under) { if (los && d < rng && (a < 1.2 || d < 2)) { const q = 1 - d / rng; S.see = true; S.aware += dt * (.34 + 1.7 * q * q) * (a < .6 ? 1.2 : .75); S.last = [P.x, P.z]; } else S.aware = Math.max(0, S.aware - dt * .22); }
    else { /* cahaya senter tembus ke atas: ia mendekat untuk melihat, tetapi tidak menerkam */ if (los && P.light && P.bat > 0 && d < 7 && W() - P.ey < 1.6 && S.aware < .62) { S.aware += dt * .3; S.glow = [P.x, P.z]; teach('glow', 'Cahaya senterku tembus ke atas. Matikan dengan F.', 4); } S.aware = Math.max(0, S.aware - dt * (S.aware > .62 ? .8 : .12)); }
  } else if (S.k < .45 || S.st === 'peek') {
    const r = 21 * P.vib * ease * dull * (los ? 1 : .6); if (P.vib > .06 && d < r) { S.feel = true; S.aware += dt * (.3 + 1.6 * (1 - d / r)); S.last = [P.x, P.z]; } else S.aware = Math.max(0, S.aware - dt * (S.st === 'rush' ? .55 : .2));
  }
  S.aware = Math.min(S.aware, 1.25); if (d < G.stats.near && P.wet && !S.see && !S.feel && !sHunt()) G.stats.near = d;
}
function rush() {
  if (S.st === 'rush' || S.st === 'lunge' || G.st !== 'play') return; S.why = S.up ? 'see' : 'feel'; if (!S.last) S.last = [P.x, P.z]; sSet('rush'); S.jam = 0; S.lost = 0; S.wind = .75; S.rep = 0; S.aware = 1.2; G.stats.hunts++;
  if (S.up) { sSay('spino_bellow', { vol: 1.2, ref: 8 }); S.jawT = 1.3; teach('seen', 'Ia melihatku. Ke bawah air!', 3); } else { sSay('spino_sub', { vol: 1.2, ref: 7 }); teach('felt', 'Airnya bergerak ke arahku. Berhenti!', 3); }
  if (sD() < 10) Snd.play('sting', { vol: .5 }); G.shake = Math.max(G.shake, .25);
}
function leave(why) { sSet('leave'); S.relief = rand(25, 36); S.menace = 0; S.aware = 0; sUp(false); let b = null, m = -1; for (const n of nodes()) { const d = pd(n.x, n.z) + rand(0, 6); if (d > m) { m = d; b = n; } } if (b) sGo(b.x, b.z); note('jeda', why); }
function updSpino(dt) {
  if (S.st === 'off') return; S.t += dt; if (S.st === 'tower') return updTowerSpino(dt); if (S.st === 'kill') return;
  const d = sD(), los = losP(S.x, S.z); if (S.up && lowRoof() && S.st !== 'lunge') sUp(false); sSense(dt); S.k = damp(S.k, S.up ? 1 : 0, S.up ? 1.7 : 1.5, dt); S.peekCd -= dt; S.overCd -= dt; if (S.relief > 0) S.relief -= dt; if (S.lure > 0) S.lure -= dt; if (S.st !== 'lunge') { S.rear = damp(S.rear, 0, 3, dt); S.pull = 0; }
  const near = d < 13 ? 1 - d / 13 : 0; S.menace = clamp(S.menace + dt * (near * (los ? .05 : .025) + (S.st === 'rush' ? .03 : 0) - .005), 0, 1.3);
  const free = ['patrol', 'probe', 'search', 'leave', 'hover', 'stare'].includes(S.st);
  if (free && S.aware >= 1 && !(S.up && !S.see)) { if (S.st !== 'hover') return rush(); }
  if (free && S.up && S.see && S.aware > .4 && S.st !== 'stare' && S.st !== 'hover') { sSet('stare'); sSay('spino_growl', { vol: .75 }); }
  if (free && !S.up && S.feel && S.aware > .4 && S.st !== 'probe') { sSet('probe'); sGo(...S.last); sSay('spino_sub', { vol: .7, ref: 5 }); }
  if (free && S.menace > 1 && S.st !== 'leave' && S.aware < .35) leave('anggaran');
  switch (S.st) {
    case 'patrol': {
      S.want = S.up ? 1.75 : 2.3; if (sMove(dt)) { S.wait -= dt; if (S.wait < 0) { S.wait = rand(.5, 2.5); const n = patrolNode(); if (n) sGo(n.x, n.z); } }
      S.mt -= dt; if (S.mt < 0) sUp(!S.up); idle(dt); S.hyT = S.up ? Math.sin(G.t * .55) * .75 : 0; if (S.turnT > 0) { S.turnT -= dt; S.hyT = clamp(angDiff(S.yaw, Math.atan2(S.turn[1] - S.z, S.turn[0] - S.x)), -1.1, 1.1); } scenes(d, los); break;
    }
    case 'leave': S.want = 3.1; sMove(dt); S.mt -= dt; if (S.relief <= 0) { sSet('patrol'); S.wait = 0; S.path = null; } else if (S.t > 9 && S.mt < 0) sUp(!S.up); if (S.t > 5) idle(dt); S.hyT = 0; break;
    case 'stare': halt(dt); S.jawT = Math.max(S.jawT, .1); faceTo(S.last, dt, 1.5); if (!S.see) { S.lost += dt; if (S.lost > 1.1) { S.lost = 0; sSet('probe'); sGo(...S.last); } } else S.lost = 0; break;
    case 'probe': S.want = S.lure > 0 ? 4.4 : S.up ? 2.3 : 2.9; S.hyT = S.up ? Math.sin(S.t * 1.3) * .5 : 0; if (S.up && S.glow) { S.last = S.glow; S.glow = null; if ((S.rep -= .02) < 0) sGo(...S.last); } if ((S.feel || S.see) && (S.rep -= dt) < 0) sGo(...S.last); if (sMove(dt) || S.t > 14) { sSet('search'); S.was = S.up; } break;
    case 'search': search(dt); break;
    case 'hover': hover(dt, d); break;
    case 'rush': runRush(dt, d, los); break;
    case 'lunge': lunge(dt, d); break;
    case 'peekgo': S.want = 2.4; if (P.vib > .15 || P.under || S.t > 9) { sSet('patrol'); break; } if (sMove(dt)) { sSet('peek'); S.p0 = 0; S.yaw = Math.atan2(P.z - S.z, P.x - S.x); } break;
    case 'peek': peek(dt); break;
    case 'script': S.want = S.sspd || 2.2; if (S.win) { /* di seberang jendela ia berhenti, tegak pelan, dan menoleh */ const w0 = S.win, near0 = Math.abs(S.x - w0.ex) < 1; if (!w0.t && near0) w0.t = .001; if (w0.t && w0.t < 8) { const t = w0.t += dt; halt(dt); faceTo([P.x, P.z], dt, .9); const e = smooth(.6, 3.4, t) * (1 - smooth(5.8, 7.6, t)); S.rear = e; S.lift = 1.5 * e; if (t > 3.3 && !w0.b) { w0.b = 1; flash(.95, false); } if (t > 4.6 && !w0.s) { w0.s = 1; sub('Itu bukan kayu.', 3); } if (t > 7 && !w0.d) { w0.d = 1; sSay('splash_big', { vol: .7, ref: 7 }); Water.ripple(S.x, S.z, 1.4, 6); } break; } } if (sMove(dt) || S.t > 28) { const f = S.onEnd; S.onEnd = null; sSet('patrol'); S.wait = 0; if (f) f(); } break;
  }
  sWatch(dt); if (S.up && los && d < 24) G.sign = 0;
}
function halt(dt) { S.want = 0; S.spd = damp(S.spd, 0, 3, dt); S.path = null; }
function faceTo(p, dt, r) { const a = angDiff(S.yaw, Math.atan2(p[1] - S.z, p[0] - S.x)); S.yaw += clamp(a, -r * dt, r * dt); S.hyT = clamp(a, -1, 1); S.bend = damp(S.bend || 0, clamp(-a * .4, -.5, .5), 2, dt); }
/* tanda kehadiran berkala, selalu dari tempatnya berada */
function idle(dt) { S.call -= dt * (G.sign > 45 ? 3 : 1); if (S.call > 0) return; S.call = rand(12, 26); if (S.up) { const r = Math.random(); sSay(r < .5 ? 'spino_breath' : r < .8 ? 'spino_growl' : 'spino_bellow', { vol: .7, ref: 6 }); if (r < .5) mist(8, .9); else S.jawT = .7; } else { sSay(Math.random() < .5 ? 'spino_sub' : 'bubbles', { vol: .75, ref: 5 }); for (let i = 0; i < 9; i++) after(i * .15, () => G.parts.push(foam(S.x + rand(-.35, .35), S.z + rand(-.35, .35)))); Water.ripple(S.x, S.z, .55, 3); } }
/* adegan khas, muncul dari keadaan yang memang sedang terjadi */
function scenes(d) {
  if (G.st !== 'play' || S.relief > 0) return;
  if (P.under && P.dive > .8 && P.breath > .45 && S.overCd < 0 && d > 4 && d < 15 && W() - FL(P.x, P.z) > 1.9) { /* tubuhnya lewat di atas */
    const a = Math.atan2(P.z - S.z, P.x - S.x), q = nearSwim(P.x + Math.cos(a) * 7, P.z + Math.sin(a) * 7), p = q && Level.route(S.x, S.z, P.x, P.z, 'swim'), p2 = p && Level.route(P.x, P.z, q[0], q[1], 'swim'); if (p2) { S.path = p.concat(p2); S.pi = 0; S.overCd = 95; if (!S.up) sUp(true); S.mt = 14; S.wait = 2; sSay('spino_sub', { vol: 1, ref: 6 }); note('adegan', 'lewat di atas'); G.stats.over++; }
  }
  if (!S.up && S.k < .2 && S.peekCd < 0 && P.wet && !P.under && P.still > 1.3 && P.dep > .85 && d < 13 && d > 2.5) { const c = Math.cos(P.yaw), n = Math.sin(P.yaw), x = P.x + c * 2.05 - n * .5, z = P.z + n * 2.05 + c * .5; if (Level.swimmable(x, z) && losP(x, z) && sGo(x, z)) { S.peekCd = 150; sSet('peekgo'); note('adegan', 'moncong datang'); } }
}
/* kepala muncul pelan tanpa suara tepat di depan pemain yang diam */
function peek(dt) {
  halt(dt); const t = S.t; faceTo([P.x, P.z], dt, .8); S.hyT = 0; S.peek = damp(S.peek, t < 7.4 ? 1 : 0, t < 7.4 ? 1.1 : 1.6, dt); G.sign = 0;
  if (!S.p0) { S.p0 = 1; Snd.duck(.95, 8); G.stats.peek++; } if (t > 4.2 && S.p0 === 1) { S.p0 = 2; sSay('spino_breath', { vol: .55, ref: 2.2 }); mist(14, .5); after(.5, () => mist(8, .4)); }
  if (S.aware > .5 && S.feel) { if (S.peek > .3) { S.why = 'peek'; sSet('lunge'); } else sSet('patrol'); return; }
  if (t > 9.6) { S.peek = 0; leave('selesai mencium'); teach('peekok', 'Ia pergi. Jangan buru-buru.', 3.5); }
}
function wander(x, z, r) { if (S.path && S.pi < S.path.length) return; const a = rand(0, TAU), q = nearSwim(x + Math.cos(a) * r, z + Math.sin(a) * r); if (q) sGo(q[0], q[1]); }
function search(dt) {
  const t = S.t; S.peek = damp(S.peek, 0, 3, dt); if (S.was) { /* tadinya melihat: mencari dengan mata, lalu menyelam dan mendengarkan */
    if (t < 4.6) { S.want = .9; S.hyT = Math.sin(t * 1.7) * 1.05; wander(S.x, S.z, 3); sMove(dt); }
    else if (S.up) { sUp(false); S.t = 4.7; teach('sunk', 'Ia menyelam. Sekarang jangan bergerak.', 4); } else { S.want = .7; S.hyT = 0; sMove(dt); if (t > 10) { sSet('patrol'); S.wait = 0; S.mt = rand(6, 12); } }
  } else { S.want = 1.1; S.hyT = 0; wander(S.last[0], S.last[1], 2.6); sMove(dt); if (Math.floor(t / 1.7) !== Math.floor((t - dt) / 1.7)) Water.ripple(S.x, S.z, .5, 2.4); if (t > (S.lure > 0 ? 9 : 6)) { sSet('patrol'); S.wait = 0; S.mt = rand(2, 7); } }
}
/* melihat tetapi tidak terjangkau: menunggu di tepi */
function hover(dt, d) {
  if (!S.up) sUp(true); S.rep -= dt; if (S.rep < 0) { S.rep = 1.2; const q = nearSwim(P.x, P.z); if (q && hyp(q[0] - S.x, q[1] - S.z) > .8) sGo(q[0], q[1]); } S.want = d > 3 ? 2 : 0; if (S.want) { if (sMove(dt)) faceTo([P.x, P.z], dt, 1.4); } else { halt(dt); faceTo(S.see ? [P.x, P.z] : S.last, dt, 1.4); } S.call -= dt * 3; if (S.call < 0) { S.call = rand(9, 18); sSay('spino_growl', { vol: .9 }); S.jawT = .8; }
  if (S.see && S.t > 1 && d < 3.3 && reach()) { S.why = 'edge'; sSet('lunge'); return; } if (S.see && d < 6 && S.t > 2.4 && !S.snap) { S.snap = 1; S.why = 'edge'; sSet('lunge'); return; } if (S.t > (S.snap ? 7 : 11) || !S.see && S.t > 4) { S.snap = 0; leave('tak terjangkau'); }
}
function runRush(dt, d, los) {
  S.wind -= dt; S.want = S.wind > 0 ? .5 : (S.up ? 5.2 : 4.9); S.hyT = 0; S.jawT = Math.max(S.jawT, .12); S.call -= dt; if (S.call < 0) { S.call = rand(2, 4); sSay(S.up ? 'spino_growl' : 'spino_sub', { vol: 1 }); }
  if (S.up ? S.see : S.feel) { S.lost = 0; S.last = [P.x, P.z]; } else S.lost += dt; S.rep -= dt; if (S.rep <= 0) { sGo(...S.last); S.rep = .35; } const done = sMove(dt);
  const fresh = S.lost < .35, atLast = hyp(S.last[0] - P.x, S.last[1] - P.z) < 1.1; if (S.wind <= 0 && d < 3.2 && los && reach() && (fresh || !S.up && atLast && S.lost < .9)) { sSet('lunge'); return; }
  if (S.see && done && d > 2.5) { S.snap = 0; return sSet('hover'); }
  /* sudah di ujung jalur tetapi mangsanya tak terjangkau: jangan diam di tempat */
  S.jam = done || S.want > 1 && S.slow > .9 ? (S.jam || 0) + dt : Math.max(0, (S.jam || 0) - dt * .4); if (S.jam > 1) { S.jam = 0; S.was = S.up; sSet('search'); S.aware = Math.min(S.aware, .3); return; }
  if (S.lost > .9 && (done || d < 3) || S.lost > 4 || S.t > 16) { S.was = S.up; sSet('search'); S.aware = Math.min(S.aware, .3); note('lolos', S.why); G.stats.escapes++; }
}
function lunge(dt, d) {
  if (!S.bit) { S.bit = 1; sSay('spino_lunge', { vol: 1.3, ref: 8 }); Water.ripple(S.x, S.z, 1.8, 6); G.shake = Math.max(G.shake, .7 * smooth(14, 3, d)); splash(S.x, S.z, 26); S.up = true; }
  const t = S.t; S.k = damp(S.k, 1, 8, dt); S.peek = damp(S.peek, 0, 8, dt); S.rear = .55 * (t < .9 ? smooth(0, .4, t) : 1 - smooth(1, 1.7, t)); S.jawT = .3; S.arm = .6 * smooth(0, .3, t) * (1 - smooth(.9, 1.5, t)); faceTo([P.x, P.z], dt, t < .45 ? 5 : .6); halt(dt); if (t < .45) S.pullTo = [P.x, P.ey - .1, P.z]; S.pull = smooth(.18, .46, t) * (1 - smooth(.8, 1.5, t));
  if (S.bit === 1 && t > .45) { S.bit = 2; const deep = P.under && S.why === 'see' && P.dive > .35; if (d < 3.3 && reach() && losP(S.x, S.z) && !deep && !G.dbg.god) { S.bit = 0; return startKill(S.why === 'see' && !P.wet && !P.under ? 'edge' : S.why); } sSay('spino_snap', { vol: 1.2, ref: 6 }); S.jawT = 0; note('meleset', d.toFixed(1)); }
  if (t > 1.8) { S.bit = 0; S.rear = 0; S.pull = 0; Water.ripple(S.x, S.z, 1.6, 6); sSay('splash_big', { vol: 1, ref: 6 }); if (S.snap) { sSet('hover'); S.t = 3; } else { S.was = true; S.last = [P.x, P.z]; sSet('search'); S.aware = .3; } }
}

/* ---------- pose dan gambar makhluk ---------- */
function animSpino(dt) {
  const sk = S.sk; if (S.st === 'off' || S.hidden) { sk.hide = S.sail.hide = true; return; } sk.hide = S.sail.hide = false; const def = S.def, w = W();
  S.ph += S.spd * dt / 3.5 + dt * .07; S.jawT -= dt; const jt = S.jawK !== undefined ? S.jawK : S.jawT > 0 ? (S.st === 'lunge' ? .95 : .5) : S.st === 'rush' ? .25 : S.st === 'peek' ? .01 : .05 + .03 * Math.sin(G.t * 1.6); S.jaw = damp(S.jaw, jt, S.jawK !== undefined || S.st === 'lunge' ? 22 : 9, dt); S.hy = damp(S.hy, clamp(S.hyT || 0, -1.1, 1.1), 3.2, dt); S.tail = damp(S.tail, (S.bend || 0), 5, dt);
  const cy = Math.cos(S.yaw), sy = Math.sin(S.yaw), f = P.tower ? -99 : Level.floor(S.x - cy * S.L * .7, S.z - sy * S.L * .7), dep = w - f; if (S.st !== 'tower' && S.st !== 'kill') { S.aim = null; S.jawK = undefined; S.tiltT = 0; S.hpT = 0; if (S.st !== 'lunge') S.arm = 0; } S.sw = damp(S.sw, S.st === 'tower' || S.aim ? 1 : smooth(1.15, 1.5, dep), 3, dt); const shallow = 1 - S.sw, under = 1 - S.k;
  spinoPose(S.rig, { t: G.t, phase: S.ph, move: clamp(S.spd / 2.2, 0, 1), run: smooth(3, 5, S.spd), swim: S.sw, crouch: shallow, dive: under * S.sw * (1 - S.peek), rear: S.rear, peek: S.peek * S.sw, arm: S.arm || 0, fold: Math.max(under * S.sw, S.peek, S.fold = damp(S.fold || 0, !P.tower && S.st !== 'title' && Math.min(Level.ceil(S.x - cy * S.L * .6, S.z - sy * S.L * .6), Level.ceil(S.x - cy * S.L, S.z - sy * S.L)) < w + 1.9 ? 1 : 0, 3, dt)), jaw: S.jaw, hy: S.hy, hp: (S.hpT || 0) - shallow * under * .55, neck: (S.neckT || 0) - shallow * under * .5, tail: S.tail, roll: S.roll, tilt: S.tiltT || 0 });
  let rx, ry, rz;
  if (S.aim) { const m = S.rig.point(6, def.mouth); rx = S.aim[0] - (cy * m[0] - sy * m[2]); rz = S.aim[2] - (sy * m[0] + cy * m[2]); ry = S.aim[1] - m[1]; }
  else {
    const H = S.rig.point(6, def.J[6]); rx = S.x - (cy * H[0] - sy * H[2]); rz = S.z - (sy * H[0] + cy * H[2]); const y1 = w + lerp(def.surfY, def.peekY, S.peek * (1 - S.k)), y0 = Math.max(f - def.belly, w + def.diveY - 1.1); ry = lerp(f, lerp(Math.min(y0, y1), y1, smooth(0, 1, Math.max(S.k, S.peek))) + Math.sin(G.t * 1.1) * .03, S.sw) + (S.st === 'script' ? S.lift || 0 : 0);
    if (S.pull > 0) { const m = S.rig.point(6, def.mouth), d = [S.pullTo[0] - (rx + cy * m[0] - sy * m[2]), S.pullTo[1] - (ry + m[1]), S.pullTo[2] - (rz + sy * m[0] + cy * m[2])], l = hyp(d[0], d[2]), q = Math.min(1, 2.3 / Math.max(l, .01)) * S.pull; rx += d[0] * q; rz += d[2] * q; ry += clamp(d[1], -1, 2.6) * S.pull; }
  }
  S.y = ry; sk.m = M4.trs(rx, ry, rz, S.yaw); sk.bones = S.rig.out; sk.c = [rx + cy * .6, ry + 2.4, rz + sy * .6]; const sl = S.sail; sl.m = sk.m; sl.c = sk.c; sl.bones = S.rig.sail;
  const dm = hyp(S.x - P.x, S.z - P.z), M = (G.fine = dm < (G.fine ? 7.5 : 6.5) && R.level > 1) ? G.near : G.far; sk.mesh = M.body; sl.mesh = M.sail; const l = Level.light(S.x, w + .6, S.z), e = R.env, fa = (G.fill || 0) * .55; sk.amb = sl.amb = [fa * .85 + l[0] * l[0] * .8 * e.emg + l[3] * l[3] * e.fluor[0], fa + l[1] * l[1] * .8 * e.emg + l[3] * l[3] * e.fluor[1], fa * .95 + l[2] * l[2] * .8 * e.emg + l[3] * l[3] * e.fluor[2], 0]; { const q = .05 * (G.li || 0) * smooth(24, 9, dm); sl.amb = sk.amb.map((v, i) => i < 3 ? v + q : 0); if (S.st === 'kill' || S.st === 'tower' && S.arm) sk.amb = sl.amb = sk.amb.map((v, i) => i < 3 ? v + .05 : v); /* wajahnya harus terbaca */ }
  /* pantulan mata */
  S.eyeW = []; const L = R.light; let sh = 0; for (const q of def.eyes) { const p = S.rig.point(6, q), m = sk.m, x = [m[0] * p[0] + m[8] * p[2] + m[12], p[1] + m[13], m[2] * p[0] + m[10] * p[2] + m[14]], v = [x[0] - L.p[0], x[1] - L.p[1], x[2] - L.p[2]], d = Math.hypot(...v) || 1, a = (v[0] * L.d[0] + v[1] * L.d[1] + v[2] * L.d[2]) / d, fc = -(cy * v[0] + sy * v[2]) / d, s = smooth(.84, .97, a) * smooth(-.25, .45, fc) * Math.min(L.c[0] * .6, 1.3); sh = Math.max(sh, s); S.eyeW.push([x, s, fc]); } sk.glow = S.st === 'peek' ? .05 : .08 + sh * .8;
  /* jejak air */
  S.wk -= dt; if (S.st !== 'tower' && S.st !== 'title' && S.spd > .6 && (S.k > .3 || dep < 1.4 || S.st === 'rush')) { Water.wake(S.x, S.z, S.yaw, S.spd); if (S.wk < 0) { S.wk = S.st === 'rush' ? .35 : .9; Water.ripple(S.x, S.z, .25 + S.spd * .12, 2 + S.spd * .4); } }
}

/* ============================ KEMATIAN ===================================== */
function startKill(why) {
  if (G.st !== 'play' || G.dbg.god) return; note('MATI', why); G.st = 'kill'; Snd.duck(.9, 3); $('hud').style.display = 'none'; P.climb = null;
  const drown = why === 'drown', a = drown ? P.yaw : Math.atan2(S.z - P.z, S.x - P.x); let q = null; if (!drown && !P.tower) { q = [S.x, S.z]; if (hyp(q[0] - P.x, q[1] - P.z) < .5) q = [P.x, P.z]; }
  G.k = { why, t: 0, a, x: P.x, y: P.ey, z: P.z, to: q || (P.tower ? [D.shaft.cx, D.shaft.cz] : [P.x, P.z]) }; if (drown) return;
  S.st = 'kill'; S.pull = 0; S.rear = .5; S.k = 1; S.up = true; S.peek = 0; S.spd = 0; P.light = true; P.bat = Math.max(P.bat, .3); Snd.play('spino_lunge', { vol: 1.2 }); G.shake = .8; splash(P.x + Math.cos(a) * 1.4, P.z + Math.sin(a) * 1.4, 40);
}
/* 1) rahangnya memenuhi pandangan  2) kamu ditarik ke bawah air dan diputar  3) permukaan menjauh */
function updKill(dt) {
  const k = G.k, t = k.t += dt, w = W(); P.under = P.ey < w - .015;
  if (k.why === 'drown') {
    P.pitch = damp(P.pitch, .95, 1.4, dt); P.ey = Math.max(FL(P.x, P.z) + .3, P.ey - dt * .28); P.roll = damp(P.roll, .35, .6, dt); R.post.vig = 1.1 + t * .8; R.post.fade = 1 - smooth(1.2, 3.1, t); if (!k.s) { k.s = 1; Snd.play('drown', { vol: 1 }); } if (t > .4 && Math.random() < dt * 12) G.parts.push(bubble(P.x + rand(-.15, .15), P.ey - .1, P.z + rand(-.15, .15))); if (t > 3.4) dead(); return;
  }
  const lun = smooth(.38, .57, t), sh = t > .5 ? Math.sin(t * 41) : 0, drag = smooth(.72, 2.2, t), f = P.tower ? w - 4 : FL(k.to[0], k.to[1]), low = Math.max(f + .45, w - 1.9);
  if (t < .72) { P.yaw += angDiff(P.yaw, k.a) * Math.min(1, dt * 15); P.pitch = damp(P.pitch, .04, 11, dt); }
  else { P.yaw = k.a + Math.sin(t * 5.3) * .16; P.pitch = damp(P.pitch, .5, 3, dt); P.x = lerp(k.x, k.to[0], drag); P.z = lerp(k.z, k.to[1], drag); P.ey = lerp(k.y, low, smooth(.72, 1.5, t)); P.roll = (CFG.f ? .25 : 2.1) * Math.sin(smooth(.8, 2.9, t) * Math.PI * 1.1); }
  const ds = t < .72 ? lerp(1.75, .3, lun) + sh * .03 : .95 + Math.sin(t * 17) * .07, py = t < .72 ? lerp(.6, .12, lun) : .42; S.yaw = k.a + Math.PI + sh * .05 + (t < .72 ? lerp(.8, .14, lun) : .14); S.hyT = 0; S.hy = 0; S.neckT = 0; S.hpT = t < .72 ? lerp(.1, .45, lun) : .1; S.tiltT = t > .5 ? Math.sin(t * 23) * .10 : .12; S.arm = .6; S.rear = damp(S.rear, t < .72 ? .5 : .25, 4, dt); S.jawK = t < .1 ? .12 : t < .66 ? lerp(.6, .9, lun) : .34 + Math.sin(t * 15) * .16; S.k = t < .8 ? 1 : 0;
  S.aim = [P.x + Math.cos(k.a) * ds, P.ey + py, P.z + Math.sin(k.a) * ds];
  if (t > .34 && !k.s) { k.s = 1; Snd.play('spino_bellow', { vol: 1.3 }); Snd.play('sting', { vol: 1 }); G.shake = 1.2; } if (t > .66 && !k.b) { k.b = 1; Snd.play('spino_snap', { vol: 1.4 }); Snd.play('splash_big', { vol: 1.2 }); R.post.red = .8; G.shake = 1.1; } if (t > 1.05 && !k.d) { k.d = 1; Snd.play('drown', { vol: 1 }); Snd.heart(130, .9); }
  if (P.under && Math.random() < dt * 60) for (let i = 0; i < 3; i++) G.parts.push(bubble(P.x + Math.cos(k.a) * rand(.2, 1.4) + rand(-.6, .6), P.ey + rand(-.6, .5), P.z + Math.sin(k.a) * rand(.2, 1.4) + rand(-.6, .6)));
  if (t > .8) R.post.red = damp(R.post.red, .22, 2, dt); R.post.vig = .8 + smooth(1.6, 3, t) * 1.4; R.post.fade = 1 - smooth(2.3, 3.05, t); if (t > 1.1 && (Input.hit.Space || Input.hit.KeyE || Input.hit.Mouse0) || t > 3.3) dead();
}
function dead() {
  const w = G.k.why, q = TIPS[w] || TIPS.feel; G.st = 'dead'; G.stats.deaths++; G.stats.why[w] = (G.stats.why[w] || 0) + 1; G.ease = G.stats.deaths > 1 ? .85 : 1; R.post.fade = 0; Input.unlock(); $('dH').textContent = q[0]; $('dTip').textContent = q[1]; $('bRetry').textContent = P.tower ? 'Coba lagi dari menara' : G.stage ? 'Coba lagi, katup tetap terbuka' : 'Coba lagi'; screen('dead'); Snd.tension(0); Snd.heart(60, 0); LVS('under', 0); stopLoop('valve');
}

/* ============================ BENDA ======================================== */
const LV = (n, ...a) => Level[n] ? Level[n](...a) : undefined, LVS = (n, ...a) => Snd[n] ? Snd[n](...a) : undefined;
function stopLoop(n) { const l = G.loops[n]; if (l) { l.stop(.25); G.loops[n] = null; } }
function pick() {
  const o = [], v = dirOf(P.yaw, P.pitch), add = (x, y, z, r, txt, f, hold, prog) => { const dx = x - P.x, dy = y - P.ey, dz = z - P.z, d = Math.hypot(dx, dy, dz) || .01; if (d > r) return; const c = (dx * v[0] + dy * v[1] + dz * v[2]) / d; if (c < .78 && d > .75) return; if (d > 1.3 && !P.tower && !Level.los(P.x, P.z, x - dx / d * .35, z - dz / d * .35)) return; o.push({ s: c * 2 - d * .3, txt, f, hold, prog }); };
  for (const q of G.items) if (!q.got) add(q.x, q.y + .05, q.z, 2.2, q.txt, () => take(q));
  if (!P.tower) {
    D.valves.forEach((q, i) => { const s = G.valve[i]; if (!s.done) add(q.x, q.y, q.z, 2.3, s.p > 0 ? 'Teruskan memutar' : 'Tahan untuk membuka katup', null, 'v' + i, s.p); }); const e = D.exitDoor; if (G.stage === NV) add(e.x, e.y + 1.1, e.z, 2.6, 'Tahan untuk membuka pintu cerobong', null, 'x', G.exitP);
  } else { D.landings.forEach((q, i) => { if (G.land[i] < 1) add(q.box ? (q.box[0] + q.box[2]) / 2 : q.x, q.y + 1.1, q.box ? (q.box[1] + q.box[3]) / 2 : q.z, 2.3, G.land[i] > 0 ? 'Teruskan memutar palang' : 'Tahan untuk memutar palang', null, 'l' + i, G.land[i]); }); const h = D.shaft.exit; if (h && G.land.every(q => q >= 1)) add(h.x, h.y, h.z, 2.6, 'Tahan untuk mendorong palka', null, 'h', G.hatch); }
  return o.sort((a, b) => b.s - a.s)[0];
}
function useItems(dt) {
  const it = pick(), pr = $('prompt'), id = it ? it.txt : ''; G.it = it; let turning = false; if (it) {
    if (G.prId !== id) { G.prId = id; pr.firstElementChild.innerHTML = `<b>E</b>${it.txt}`; } pr.style.display = 'block'; pr.lastElementChild.style.visibility = it.hold ? 'visible' : 'hidden'; pr.lastElementChild.style.setProperty('--p', (it.prog || 0).toFixed(3));
    if (it.hold) { if (Input.k.KeyE) { turning = true; turn(it.hold, dt); } } else if (Input.hit.KeyE) it.f();
  } else { pr.style.display = 'none'; G.prId = ''; }
  if (turning && G.st === 'play') { if (!G.loops.valve) G.loops.valve = Snd.loop('valve_turn', { vol: .8, reverb: .4 }); } else if (G.loops.valve) stopLoop('valve');
}
/* katup, pintu, dan palang: bisa dilepas kapan saja, putarannya tersimpan */
function turn(id, dt) {
  P.vx *= .8; P.vz *= .8; G.sq = (G.sq || 0) - dt; const beat = G.sq < 0; if (beat) G.sq = .85; const i = +id[1];
  if (id[0] === 'v') { const s = G.valve[i], q = D.valves[i]; s.p = Math.min(1, s.p + dt / 9); LV('setValve', i, s.p * TAU * 2.5); if (P.wet) P.pulse = Math.max(P.pulse, .5); if (beat) { thump(q.x, q.z, 27, 'valve'); Water.ripple(q.x, q.z, .4, 3); G.shake = Math.max(G.shake, .08); } if (s.p >= 1) { s.done = true; valveDone(i); } }
  else if (id === 'x') { G.exitP = Math.min(1, G.exitP + dt / 3.2); if (beat) thump(D.exitDoor.x, D.exitDoor.z, 16, 'valve'); LV('setExit', G.exitP * .15); if (G.exitP >= 1) toTower(); }
  else if (id[0] === 'l') { if (!G.tw['g' + i]) { G.tw['g' + i] = 1; if (G.tw.ph === 'wait') G.tw.cd = Math.min(G.tw.cd, 1.8); } G.land[i] = Math.min(1, G.land[i] + dt / 6.5); if (beat) G.shake = Math.max(G.shake, .06); LV('setLanding', i, G.land[i] * .3); if (G.land[i] >= 1) { LV('setLanding', i, 1); Snd.play('hatch', { vol: 1 }); note('palang', i); const z = i === D.landings.length - 1; obj(z ? 'Naik ke palka di puncak' : 'Terus naik', '', 6); sub(z ? 'Palang terakhir. Ke atas!' : 'Satu lagi di atas.', 3); } }
  else if (id === 'h') { G.hatch = Math.min(1, G.hatch + dt / 2.2); if (G.hatch >= 1) toTop(); }
}
function take(q) {
  if (q.k === 'can') { if (P.cans >= 3) return sub('Tanganku hanya muat tiga kaleng.', 2); P.cans++; teach('can', 'Kaleng cat kosong. Klik kiri untuk melemparnya ke air.', 4.5); } else if (q.k === 'bat') { P.bat = Math.min(1, P.bat + .5); sub('Baterai terpasang.', 2.2); }
  q.got = true; if (q.dyn) q.dyn.hide = true; Snd.play('pickup', { vol: .7 }); if (q.k === 'note') { G.read[q.n] = 1; paper(q.n); } hudInv();
}
function paper(n) { G.st = 'paper'; const b = $('paper').firstElementChild; b.innerHTML = ''; const h = document.createElement('h3'), s = document.createElement('small'); h.textContent = NOTES[n][0]; s.textContent = 'E untuk menutup'; b.append(h, document.createTextNode(NOTES[n][1]), s); $('paper').classList.add('on'); note('catatan', n); }
function throwCan() {
  if (P.cans < 1 || P.climb) return; if (P.under) return sub('Tidak bisa melempar di dalam air.', 2); P.cans--; hudInv(); G.stats.cans++; const v = dirOf(P.yaw, P.pitch + .14), dyn = { mesh: Level.meshes.can, m: M4.id(), c: [0, 0, 0], r: .3, noShadow: true, mul: [.5, .5, .5, .5] }; R.dyn.push(dyn);
  G.shots.push({ p: [P.x + v[0] * .4, P.ey - .1, P.z + v[2] * .4], v: [v[0] * 11, v[1] * 11 + 1, v[2] * 11], a: 0, dyn }); Snd.play('throw', { vol: .6 });
}
function updShots(dt) {
  for (const s of G.shots) {
    if (s.float) { s.l -= dt; s.p[1] = W() + .02 + Math.sin(G.t * 2 + s.a) * .02; s.dyn.m = M4.trs(s.p[0], s.p[1] - .06, s.p[2], s.a + G.t * .2); s.dyn.c = s.p; if (s.l < 0) { s.dead = true; dropCan(s); } continue; }
    s.v[1] -= 11 * dt; const n = s.p.map((v, i) => v + s.v[i] * dt); s.a += dt * 9; const f = FL(n[0], n[2]), w = W();
    if (!Level.los(s.p[0], s.p[2], n[0], n[2]) || f > n[1] + .4) { s.v[0] *= -.25; s.v[2] *= -.25; Snd.play('metal_bang', { pos: s.p, vol: .35, ref: 3 }); if ((s.bn = (s.bn || 0) + 1) > 6) { s.dead = true; dropCan(s); } continue; }
    s.p = n; s.dyn.m = M4.trs(n[0], n[1], n[2], s.a); s.dyn.c = n;
    if (w - f > .1 && n[1] < w) { s.float = 1; s.l = 10; Snd.play('can_float', { pos: n, vol: 1, ref: 5, reverb: .5 }); Water.ripple(n[0], n[2], 1, 5); splash(n[0], n[2], 10); thump(n[0], n[2], 24, 'can'); } else if (n[1] < f + .02) { s.dead = true; s.p[1] = f; Snd.play('metal_bang', { pos: n, vol: .5, ref: 4, reverb: .6 }); dropCan(s); }
  } G.shots = G.shots.filter(s => !s.dead);
}
function dropCan(s) { const f = FL(s.p[0], s.p[2]), y = Math.max(f, W() - .06); s.dyn.m = M4.trs(s.p[0], y, s.p[2], s.a); G.items.push({ k: 'can', txt: 'Ambil kaleng', x: s.p[0], y, z: s.p[2], dyn: s.dyn, fl: f < W() - .05, a: s.a }); }

/* ============================ ALUR ========================================= */
function valveDone(i) {
  G.stage++; stopLoop('valve'); note('KATUP', i); Snd.play('valve_done', { vol: 1 }); G.shake = Math.max(G.shake, .5); G.riseT = 7.6; after(1.1, () => { Snd.play('water_rise', { vol: 1.1 }); Snd.duck(.5, 5); }); after(.6, () => { G.dark = 1.7; });
  const n = G.stage; after(2.6, () => sub(['', 'Air naik ke lantai aula. Sekarang ia tidak lagi terkurung di kanal.', 'Setengah aula tenggelam. Tempat keringnya tinggal sedikit.', 'Itu katup terakhir. Pintu cerobong sudah terjangkau.'][n], 5)); after(8, () => obj(n < NV ? `Buka katup (${n}/3)` : 'Berenang ke pintu cerobong', n < NV ? '' : 'Di dinding timur aula turbin, di atas panggung', 10));
  /* ia menyusul ke daerah yang baru tergenang; kedatangannya terdengar dari jauh */
  after(9, () => { if (S.st === 'off') firstSight(true); if (sHunt() || G.st !== 'play') return; S.relief = 0; S.menace = Math.min(S.menace, .35); if (S.st === 'leave' || S.st === 'patrol') { sSet('patrol'); S.path = null; S.wait = 0; S.node = null; if (!S.up) sUp(true); S.mt = 12; sSay('spino_bellow', { vol: 1.1, ref: 11 }); S.jawT = 1; } });
}
function updWater(dt) {
  if (P.tower || G.st === 'top') return; const to = STAGE[G.stage], w = W();
  if (w < to - .0005) { if (G.riseT > 0) G.riseT -= dt; if (G.riseT < 6) { Level.setWater(Math.min(to, w + dt * .027)); G.rising = 1; if (!G.loops.flow) G.loops.flow = Snd.loop('water_flow', { vol: .55 }); if (Math.random() < dt * 2) Water.ripple(P.x + rand(-6, 6), P.z + rand(-6, 6), rand(.2, .5), 3); } } else if (G.rising) { G.rising = 0; stopLoop('flow'); }
}
/* penampakan pertama: layar punggung memotong air di kejauhan, tanpa suara selain air */
function firstSight(force) {
  if (S.st !== 'off') return true; const v = dirOf(P.yaw, 0); let b = null, bs = -1e9; const sc = D.scares && D.scares.first, c = nodes().map(n => [n.x, n.z]); if (sc && Level.swimmable(sc.ex, sc.ez)) c.push([sc.ex, sc.ez]);
  for (const n of c) { const d = pd(n[0], n[1]); if (d < 8 || d > 26) continue; const l = losP(n[0], n[1]); if (!l && !force) continue; const a = ((n[0] - P.x) * v[0] + (n[1] - P.z) * v[2]) / d; if (a < .55 && !force) continue; const s = a * 6 - Math.abs(d - 14) * .5 + (l ? 5 : 0); if (s > bs) { bs = s; b = n; } }
  if (!b) { if (!force) return false; b = c.sort((p, q) => pd(q[0], q[1]) - pd(p[0], p[1]))[0]; if (!b) return false; }
  let far = null, fs = -1; for (const n of nodes()) { const r = hyp(n.x - b[0], n.z - b[1]); if (r < 6 || pd(n.x, n.z) < 7) continue; const q = (losP(n.x, n.z) ? 8 : 0) + Math.min(r, 16) + rand(0, 2); if (q > fs) { fs = q; far = n; } }
  if (sc && pd(sc.x, sc.z) < 5) for (const g of [[-7, 13], [7, -13]]) if (Level.swimmable(sc.ex + g[0], sc.ez) && Level.swimmable(sc.ex + g[1], sc.ez)) { const u = [sc.ex + g[0] * .6, sc.ez]; b = Level.swimmable(...u) ? u : [sc.ex + g[0], sc.ez]; far = { x: sc.ex + g[1], z: sc.ez }; S.win = { ex: sc.ex, t: 0 }; break; }
  S.x = b[0]; S.z = b[1]; S.up = true; S.k = 1; sSet('script'); S.sspd = 1.5; S.aware = 0; if (far) { S.yaw = Math.atan2(far.z - b[1], far.x - b[0]); sGo(far.x, far.z); } S.onEnd = () => { sUp(false); S.relief = 14; S.mt = 16; }; S.call = 9; G.sign = 0; note('adegan', 'penampakan pertama'); Snd.duck(.8, 6); after(1.6, () => sSay('spino_sub', { vol: .9, ref: 8 })); if (!S.win) after(4.2, () => { if (G.st === 'play') sub('Itu bukan kayu.', 3); }); after(9.5, () => S.st !== 'off' && S.up && sSay('spino_breath', { vol: 1, ref: 8 })); return true;
}
function updStory(dt) {
  const t = G.stats.time, z = P.tower ? 'Cerobong surja' : Level.zoneAt(P.x, P.z) || ''; if (S.st === 'off' && !P.tower) { G.fsT -= dt; if (G.fsT < 0) { G.fsT = .5; const c = D.scares && D.scares.first; if (c && t > 9 && pd(c.x, c.z) < 1.9 && Math.abs(angDiff(P.yaw, c.yaw)) < .8 || t > 85) firstSight(true); else if (t > 30 && z !== G.zone0) firstSight(false); } }
  if (!G.told && (t > 26 || z !== G.zone0 && t > 9)) { G.told = 1; sub('Pintu cerobong tiga meter di atas lantai aula, dan tangganya sudah hanyut. Airnya harus kunaikkan sendiri.', 6.5); after(3, () => obj('Buka 3 katup untuk menaikkan air', 'Tab atau M membuka denah', 12)); }
  G.safeT -= dt; if (G.safeT < 0) { G.safeT = 1; if (!P.tower && P.mode === 'walk' && !P.wet && P.y > W() + .1 && (S.st === 'off' || sD() > 9)) G.safe = { x: P.x, z: P.z, yaw: P.yaw }; }
  if (z !== P.zone) { P.zone = z; if (z) { $('room').textContent = z; $('room').style.opacity = 1; clearTimeout(G.rt); G.rt = setTimeout(() => $('room').style.opacity = 0, 3500); } }
}
/* bunyi bangunan di sela-sela; hanya saat makhluk itu jauh */
function updAmbient(dt) {
  G.amb -= dt; if (G.amb > 0) return; G.amb = rand(12, 38); if (sHunt() || S.st === 'peek' || S.st !== 'off' && sD() < 10) return; const a = P.yaw + Math.PI + rand(-1.1, 1.1), at = (d) => [P.x + Math.cos(a) * d, 2.4, P.z + Math.sin(a) * d]; let k; do k = Math.random() * 7 | 0; while (k === G.la); G.la = k;
  if (k === 0) Snd.play('pipe_groan', { pos: at(12), vol: .8, ref: 6, reverb: .8 }); else if (k === 1) Snd.play('chain', { pos: at(7), vol: .5, reverb: .6 }); else if (k === 2) Snd.play('creak', { pos: at(9), vol: .7, ref: 4, muffle: .3, reverb: .8 }); else if (k === 3) G.dark = rand(.5, 1.3); else if (k === 4) Snd.play('drip', { pos: at(3), vol: .8, reverb: .7 }); else if (k === 5) Snd.play('metal_bang', { pos: at(18), vol: .5, ref: 7, muffle: .7, reverb: 1 }); else if ((G.quiet = (G.quiet || 0) + 1) <= 3) Snd.duck(.95, 5);
}

/* ============================ MENARA ======================================= */
function cut(f) { G.st = 'fade'; G.cut = { t: 0, f }; }
function toTower(cp, again) {
  Snd.play('hatch', { vol: 1 }); cut(() => {
    const h = D.shaft, e = cp && Level.stairPos ? Level.stairPos(D.landings[0].s - .6) : h.enter; stopLoop('valve'); stopLoop('flow'); LV('finale', true); G.st = 'play'; Object.assign(P, { tower: true, climb: null, x: e.x, y: e.y, z: e.z, yaw: e.yaw || 0, pitch: 0, mode: 'walk', vx: 0, vz: 0, vy: 0, h: STAND, ey: e.y + STAND, under: false, wet: false, breath: 1, choke: 0, light: true, crouch: false, vib: 0, pulse: 0 }); P.bat = Math.max(P.bat, .35);
    const l0 = again && G.land || []; /* putaran palang tersimpan, sama seperti katup */ G.land = D.landings.map((_, i) => cp && i === 0 ? 1 : l0[i] || 0); D.landings.forEach((_, i) => LV('setLanding', i, G.land[i] >= 1 ? 1 : G.land[i] * .3)); G.hatch = 0; G.cp = cp ? 1 : 0; Level.setWater(e.y - (cp ? 4.6 : 3.2)); Object.assign(S, { hidden: false, st: 'tower', x: h.cx, z: h.cz, up: false, k: 0, peek: 0, aware: 0, pull: 0, tiltT: 0, hpT: 0, jawK: undefined, arm: 0 }); G.tw = { t: 0, ph: 'wait', cd: 6.5, n: 0, wet: 0 }; G.sched = []; G.parts = []; G.fadeIn = 1.4; G.lyaw = undefined;
    G.loops.flow = Snd.loop('water_flow', { vol: .8 }); note('MENARA'); obj('Naik', 'Dua palang menahan jalan ke puncak', 9); after(1.2, () => { sub('Air menjebol pintunya. Ia mengikuti airnya.', 4); Snd.play('water_rise', { vol: 1 }); G.shake = .6; });
  });
}
function updTower(dt) {
  const w = W(), gap = P.y - w, T = G.tw; T.t += dt; const r = T.t < 3 ? .5 : gap > 7 ? 1.25 : gap > 4.6 ? .75 : gap > 2.4 ? .34 : .13; Level.setWater(w + r * dt); if (P.wet || P.under) { T.wet += dt; if (T.wet > 2.4) { T.wet = 0; return startKill('water'); } } else T.wet = Math.max(0, T.wet - dt);
  if (G.land[0] >= 1 && P.y > D.landings[0].y - .6) G.cp = 1; if (Math.random() < dt * 3) Water.ripple(D.shaft.cx + rand(-1.5, 1.5), D.shaft.cz + rand(-1.5, 1.5), .5, 3);
}
/* di menara: menunggu di lubang tengah, air bergolak, lalu melompat ke tempatmu saat tanda itu dimulai */
function updTowerSpino(dt) {
  const T = G.tw, h = D.shaft, w = W(), c = [h.cx, h.cz], up = P.ey - w; T.pt = (T.pt || 0) + dt; S.want = 0; S.spd = 1; S.x = c[0]; S.z = c[1]; S.sw = 1; const face = Math.atan2(P.z - c[1], P.x - c[0]), go = (p) => { T.ph = p; T.pt = 0; }; if (T.ph !== 'leap') S.yaw += clamp(angDiff(S.yaw, face), -1.6 * dt, 1.6 * dt);
  if (T.ph === 'wait') { /* kepala menengadah di permukaan, lalu turun */
    const look = T.cd < 5.5 && T.cd > 2; S.k = damp(S.k, look ? 1 : 0, 1.6, dt); S.up = look; S.rear = .9; S.arm = 0; S.hpT = 0; S.jawK = undefined; S.aim = [c[0], w - lerp(2.6, -.25, S.k), c[1]]; T.cd -= dt * (up < 9 ? 1 : .35); if (look && !T.b) { T.b = 1; sSay('spino_breath', { vol: 1, ref: 7 }); after(.6, () => mist(12, 1.2)); } if (T.cd < 0) { if (up < 10 && G.st === 'play') { go('tell'); T.b = 0; sSay('spino_sub', { vol: 1.4, ref: 9 }); Snd.play('bubbles', { pos: [c[0], w, c[1]], vol: 1, ref: 7 }); } else T.cd = 1.5; }
  } else if (T.ph === 'tell') { S.k = damp(S.k, 0, 4, dt); S.up = false; S.aim = [c[0], w - 2.8, c[1]]; if (T.pt < .2) T.tg = [P.x, P.ey - .1, P.z]; if (Math.random() < dt * 40) G.parts.push(foam(c[0] + rand(-1.3, 1.3), c[1] + rand(-1.3, 1.3))); if (Math.random() < dt * 9) Water.ripple(c[0] + rand(-.7, .7), c[1] + rand(-.7, .7), .9, 3); if (T.pt > 1.3) { go('leap'); T.hit = 0; T.n++; sSay('spino_lunge', { vol: 1.4, ref: 12 }); splash(c[0], c[1], 60); Water.ripple(c[0], c[1], 2, 7); G.shake = Math.max(G.shake, .8); S.yaw = Math.atan2(T.tg[2] - c[1], T.tg[0] - c[0]); note('lompat', T.n); } }
  else if (T.ph === 'leap') {
    const t = T.pt, b = smooth(.95, 1.75, t), g = T.tg, q = smooth(0, .34, t) * (1 - b), j = t > .34 && t < 1 ? Math.sin(t * 31) * .06 : 0; S.k = 1; S.up = true; S.rear = 1; S.arm = .7; S.hpT = .35 * (1 - b); S.jawK = t < .3 ? .75 : .25 + .5 * Math.abs(Math.sin(t * 9)); S.aim = [lerp(c[0], g[0], q) + j, lerp(w - 2.6, g[1], q), lerp(c[1], g[2], q) + j]; S.tiltT = j * 2;
    if (!T.hit && t > .3) { T.hit = 1; Snd.play('metal_bang', { pos: g, vol: 1.2, ref: 6 }); sSay('spino_snap', { vol: 1.3, ref: 8, pos: g }); G.shake = Math.max(G.shake, 1); if (hyp(P.x - g[0], P.z - g[2]) < 1.65 && Math.abs(P.ey - g[1]) < 1.7) return startKill('final'); note('lolos', 'menara'); }
    if (t > 1.6 && T.hit === 1) { T.hit = 2; sSay('splash_big', { vol: 1.2, ref: 8 }); splash(c[0], c[1], 40); Water.ripple(c[0], c[1], 2, 7); } if (t > 1.8) { go('wait'); S.jawK = undefined; S.k = 0; S.tiltT = 0; T.cd = Math.max(5.6, 9 - T.n * .6) + rand(0, 1.5); }
  }
}

/* ============================ PUNCAK BENDUNGAN ============================= */
function toTop() {
  stopLoop('valve'); Snd.play('hatch', { vol: 1.2 }); cut(() => {
    const q = D.top; for (const n of ['flow', 'dam', 'lap']) stopLoop(n); LV('finale', false); LV('outside', true); G.st = 'top'; G.tp = { t: 0, look: 0, n: 0 }; Object.assign(P, { tower: false, climb: null, x: q.x, z: q.z, y: q.y, ey: q.y + STAND, h: STAND, yaw: q.yaw || 0, pitch: 0, mode: 'walk', vx: 0, vz: 0, vy: 0, under: false, wet: false, breath: 1, light: true, vib: 0 }); P.bat = Math.max(P.bat, .3); Level.setWater(q.water === undefined ? q.y - 3 : q.water); S.st = 'off'; S.aim = null; S.jawK = undefined; G.sched = []; G.parts = []; G.fadeIn = 2; G.lyaw = undefined; G.fear = .2;
    G.loops.rain = Snd.loop('rain', { vol: .6 }); G.loops.wind = Snd.loop('wind', { vol: .5 }); note('PUNCAK'); for (const n of ['gauge', 'wave', 'inv', 'prompt']) $(n).style.visibility = 'hidden'; after(2.2, () => sub('Udara. Hujan.', 3.4)); setSails();
  });
}
/* kawanan di waduk: satu mesh ringan, dua rangka, banyak salinan */
function setSails() {
  const l = (D.sails || []).slice().sort((a, b) => hyp(a.x - D.top.x, a.z - D.top.z) - hyp(b.x - D.top.x, b.z - D.top.z)).slice(0, R.level < 3 ? 2 : 4), M = G.far; G.herd = l.map((q, i) => { const m = M4.trs(q.x, W() + S.def.surfY, q.z, q.yaw || 0), r = G.farRig[i % 2], c = [q.x, W(), q.z], o = (mesh, src, bones, glow) => ({ mesh, lo: mesh, tex: src.tex, ts: src.ts, m, bones, glow, wet: 1, amb: [0, 0, 0, 0], c, r: 8, hide: false }); return { q, b: o(M.body, S.sk, r.out, .3), s: o(M.sail, S.sail, r.sail, 0), up: 0 }; }); R.skins = [S.sk, S.sail, ...G.herd.flatMap(h => [h.b, h.s])];
}
function flash(p, near) { Water.bolt = rand(-.7, .7); G.fl2 = { t: 0, p: CFG.f ? .35 : p }; after(near ? .9 : 2, () => Snd.play(near ? 'thunder_near' : 'thunder_far', { vol: near ? 1 : .7 })); }
function updTop(dt) {
  const T = G.tp, q = D.top, H = G.herd; T.t += dt; const look = q.look || (H.length ? [H.reduce((a, h) => a + h.q.x, 0) / H.length, H.reduce((a, h) => a + h.q.z, 0) / H.length] : [P.x + Math.cos(q.yaw || 0) * 20, P.z + Math.sin(q.yaw || 0) * 20]);
  if (!T.look) { updPlayer(dt); if (T.t > 3 && T.n === 0) { T.n = 1; flash(.5); } if (T.t > 5 && !T.o) { T.o = 1; obj('Lihat ke waduk', '', 8); } if (T.t > 6 && Math.abs(angDiff(P.yaw, Math.atan2(look[1] - P.z, look[0] - P.x))) < .6 || T.t > 17) T.look = .001; }
  else {
    T.look += dt; P.yaw += angDiff(P.yaw, Math.atan2(look[1] - P.z, look[0] - P.x)) * Math.min(1, dt * 1.6); P.pitch = damp(P.pitch, -.09, 1.6, dt); P.vx = P.vz = 0; const l = T.look, ev = (t, f) => { if (l >= t && !T['e' + t]) { T['e' + t] = 1; f(); } }, call = (h, v, r) => h && Snd.play('spino_bellow', { pos: [h.q.x, W(), h.q.z], vol: v, ref: 14, reverb: .8, rate: r });
    ev(1.4, () => { flash(1, true); Snd.play('spino_breath', { pos: [look[0], W(), look[1]], vol: 1.2, ref: 12 }); }); ev(4.4, () => sub('Yang masuk cuma satu.', 3)); ev(6.2, () => { flash(.9); call(H[0], 1.2, 1); }); ev(8.2, () => call(H[H.length - 1], 1, .86)); ev(9.6, () => { flash(1, true); T.sink = 1; }); ev(11.6, () => { Snd.duck(1, 6); for (const n of ['rain', 'wind']) G.loops[n] && G.loops[n].set({ vol: .12 }); sub('Lalu semuanya menyelam. Ke arah retakan.', 4); }); R.post.fade = 1 - smooth(14.4, 16.2, l); if (l > 17) win();
  }
  H.forEach((h, i) => { const q = h.q, x = q.px === undefined ? q.x : q.px, z = q.pz === undefined ? q.z : q.pz; h.up = damp(h.up, T.sink ? 1 : 0, .8 - i * .06, dt); h.b.m = h.s.m = M4.trs(x, W() + S.def.surfY - h.up * 2.4 + Math.sin(G.t * .7 + i) * .04, z, q.py === undefined ? q.yaw || 0 : q.py); h.b.c = h.s.c = [x, W(), z]; }); if (T.sink) for (const q of D.sails) if (q.dyn) { T.sk2 = (T.sk2 || 0) + dt * .02; q.dyn.m = M4.mul(M4.trs(0, -T.sk2 * 6, 0, 0), q.dyn.m); } G.farRig.forEach((r, i) => spinoPose(r, { t: G.t + i * 3.1, phase: G.t * .22 + i * .4, move: .3, swim: 1, dive: 0, jaw: .04, hy: i ? -.4 : .35, run: 0, rear: 0, peek: 0 }));
}
function win() {
  G.st = 'win'; note('MENANG'); Input.unlock(); Snd.tension(0); Snd.heart(60, 0); for (const n of Object.keys(G.loops)) stopLoop(n); const s = G.stats; $('wH').textContent = 'Air sampai di hilir'; $('wT').textContent = (s.deaths ? 'Mereka menemukanmu di mercu bendungan saat subuh, basah dan tidak mau turun.' : 'Mereka menemukanmu di mercu bendungan saat subuh, tanpa satu goresan pun.') + ' Pukul lima lewat sepuluh retakannya melebar. Sejak itu tidak ada lagi yang memancing di Karang Hitam.';
  const c = [[mmss(s.time), 'waktu bertahan'], [s.deaths, 'kali ditarik ke air'], [Math.round(s.under) + ' dtk', 'di bawah permukaan'], [Object.keys(G.read).length + '/' + NOTES.length, 'catatan terbaca'], [s.hunts, 'kali diburu'], [s.escapes, 'kali lolos'], [s.cans, 'kaleng dilempar'], [s.near < 90 ? s.near.toFixed(1).replace('.', ',') + ' m' : '-', 'terdekat tanpa ketahuan']]; $('wS').innerHTML = c.map(q => `<div><b>${q[0]}</b><span>${q[1]}</span></div>`).join(''); screen('win');
}

/* ============================ SUASANA & GAMBAR ============================= */
function updMood(dt) {
  const on = S.st !== 'off' && !S.hidden, d = on ? sD() : 99, hunt = sHunt(); let f = on ? smooth(18, 2.5, d) * .6 + (S.see ? .25 : 0) + (S.feel ? .15 : 0) + (hunt ? .55 * smooth(30, 8, d) : 0) + (S.st === 'peek' ? .35 : 0) : .05; if (P.tower) f = Math.max(f, .55); if (P.under && P.breath < .35) f = Math.max(f, .75); if (G.st === 'kill') f = 1; if (G.st === 'top') f = G.tp.look > 1.4 ? .8 : .12; f = clamp(f, 0, 1); G.fear = damp(G.fear, f, f > G.fear ? 2.4 : .28, dt);
  Snd.tension(clamp(G.fear * .9 + G.stage * .03, 0, 1)); Snd.heart(60 + G.fear * 88, smooth(.2, .85, G.fear) * .8); G.uk = damp(G.uk || 0, P.under ? 1 : 0, 14, dt); LVS('under', G.uk < .01 ? 0 : G.uk);
  G.brt = (G.brt || 0) - dt; if (G.brt < 0 && !P.under && G.st === 'play') { const low = P.breath < .85, sc = G.fear > .5 || P.wind || low; G.brt = low ? .95 : sc ? 1.5 : 4.2; Snd.play(sc ? 'breath_scared' : 'breath_calm', { vol: low ? .55 : sc ? .32 : .12 }); }
  if (G.loops.sub) G.loops.sub.set({ pos: [S.x, W() - .9, S.z], vol: on && G.st === 'play' ? (1 - S.k) * (S.st === 'peek' ? .25 : 1) : 0, muffle: losP(S.x, S.z) ? 0 : .35 });
  /* petir di jendela tinggi dan lampu darurat yang tersendat */
  const T = G.t, q = calm(), E = R.env; if (G.st === 'play' && !P.tower) { G.storm -= dt; if (G.storm < 0) { G.storm = rand(28, 70); flash(rand(.4, .9)); } } let bolt = 0; if (G.fl2) { const t = G.fl2.t += dt; bolt = G.fl2.p * (t < .09 ? 1 : t < .2 ? .15 : t < .3 ? .75 : Math.exp(-(t - .3) * 4.5) * .7); if (CFG.f) bolt = G.fl2.p * Math.sin(Math.min(1, t / 1.6) * Math.PI) * .7; if (t > 1.7) G.fl2 = null; }
  G.bolt = bolt; if (Water.outdoor) { if (G.st !== 'top') Water.flash = bolt * .5; } if (G.dark > 0) G.dark -= dt; const buzz = N.vn(T * 7, 3, 256) > .84 ? .5 : 1; G.em = damp(G.em === undefined ? 1 : G.em, G.dark > 0 ? .12 : lerp(1, buzz, q) * (.92 + .08 * Math.sin(T * 1.3)), 22, dt); E.fluor = [.028 + bolt * .8, .040 + bolt * .9, .050 + bolt]; E.emg = G.em;
  /* senter kepala: goyah oleh air, tidak oleh kehadirannya */
  let li = P.light && P.bat > 0 ? 1 : 0; if (P.bat < .15) li *= .5 + .5 * (N.vn(T * 7, 1, 256) > .4 ? 1 : 0); G.li = damp(G.li || 0, li, 28, dt); const L = R.light, v = dirOf(P.yaw, P.pitch), rx = -Math.sin(P.yaw), rz = Math.cos(P.yaw); if (G.lyaw === undefined) { G.lyaw = P.yaw; G.lpit = P.pitch; } G.lyaw += angDiff(G.lyaw, P.yaw) * Math.min(1, dt * 12); G.lpit = damp(G.lpit, P.pitch, 12, dt); const sw = Math.sin(P.bob * 1.6) * .012 + (P.under ? Math.sin(T * 1.3) * .02 : 0);
  L.p = [P.x + rx * .1 + v[0] * .06, P.ey + .13, P.z + rz * .1 + v[2] * .06]; L.d = dirOf(G.lyaw + sw, G.lpit - .03 + Math.abs(sw) * .5); const pw = (P.under ? .8 : 1) * G.li; L.c = [3.0 * pw, 3.15 * pw, 2.9 * pw]; L.cone = [.82, .95]; L.beam = .014;
  E.fogD = G.st === 'top' ? .012 : .03; E.fog = G.st === 'top' ? [.010 + bolt * .10, .015 + bolt * .12, .019 + bolt * .14] : [.0035, .0062, .0068]; E.amb = [.0085, .0135, .0145]; if (G.st === 'top' && Water.outdoor) Water.outdoor(R, null, T, bolt); R.post.exp = 1.22 * CFG.b; R.post.tint = [.94, 1.02, 1.03]; R.post.ab = .05 + G.fear * .07; if (G.st !== 'kill') { R.post.red = damp(R.post.red, 0, 3, dt); R.post.glitch = 0; R.post.vig = .8 + G.fear * .4 + (P.under ? .25 + smooth(.4, 0, P.breath) * .9 : 0) + (P.choke ? P.choke * .35 : 0); } R.post.grain = .05 + G.fear * .03;
  const K = R.pl[0], K2 = R.pl[1]; if (G.st === 'kill' && G.k.why !== 'drown') { K.p = [P.x + v[0] * .1, P.ey - .4, P.z + v[2] * .1]; K.r = 1.8; K.c = [1.5, 1.5, 1.3]; L.p = [P.x, P.ey + .06, P.z]; L.d = v; } else { /* pantulan senter dari permukaan air: memberi bentuk pada kepala yang dekat */ const a = on && d < 8 ? smooth(8, 3, d) * smooth(1.1, .5, Math.abs(angDiff(P.yaw, Math.atan2(S.z - P.z, S.x - P.x)))) * (P.under ? .35 : 1) : 0, c = Math.max((G.li || 0) * 1.9, S.st === 'peek' ? .55 : 0) * a, u = Math.min(1.3, d * .5), h = (G.fill = c, 1) / Math.max(d, .1), ux = (S.x - P.x) * h, uz = (S.z - P.z) * h; K.p = [P.x + ux * u - uz * .8, Math.max(P.ey, W()) + .5, P.z + uz * u + ux * .8]; K.r = 4; K.c = [c, c * 1.15, c * 1.08]; }
  const b = G.st === 'top' ? null : LV('beacon', P.x, P.z, T * (CFG.f ? .35 : 1)); if (b && G.dark <= 0) { K2.p = b.p; K2.r = b.r; K2.c = b.c; } else K2.c = [0, 0, 0];
  if (subT > 0 && (subT -= dt) <= 0) $('sub').style.opacity = 0; if (objT > 0 && (objT -= dt) <= 0) $('obj').style.opacity = 0; if (G.st === 'play') { drawWave(); if ((G.hg = (G.hg || 0) - dt) < 0) { G.hg = .12; drawGauge(); } }
}
function particles(dt) {
  if (!G.dust) { G.dust = []; for (let i = 0; i < 80; i++) G.dust.push([rand(-4, 4), rand(-1.6, 1.8), rand(-4, 4), rand(0, TAU)]); } const L = R.light, nm = R.level < 2 ? 24 : P.under ? 80 : 50, w = W();
  for (let i = 0; i < nm; i++) { const q = G.dust[i], x = ((q[0] - P.x) % 8 + 12) % 8 - 4 + P.x, z = ((q[2] - P.z) % 8 + 12) % 8 - 4 + P.z, y = ((q[1] - P.ey) % 3.4 + 5.1) % 3.4 - 1.7 + P.ey + Math.sin(G.t * .3 + q[3]) * .12; if (P.under !== y < w) continue; q[0] += dt * .06 * Math.sin(q[3] + G.t * .1); q[1] += dt * (P.under ? .03 : -.01); const v = [x - L.p[0], y - L.p[1], z - L.p[2]], l = Math.hypot(...v) || 1, c = (v[0] * L.d[0] + v[1] * L.d[1] + v[2] * L.d[2]) / l, a = smooth(.82, .97, c) * (G.li || 0) * (P.under ? .5 : .22) / (1 + l * .3) * smooth(.3, .9, l); if (a > .01) R.sprite([x, y, z], (P.under ? .008 : .005) + .004 * Math.sin(q[3]), 0, P.under ? [.7, .95, .85] : [.95, 1, .95], a); }
  for (const p of G.parts) {
    p.l -= dt; const lit = .18 + (G.li || 0) * .5, k = p.k; if (k === 'b') { p.p[0] += (p.v[0] + Math.sin(G.t * 7 + p.s * 900) * .12) * dt; p.p[1] += p.v[1] * dt; p.p[2] += p.v[2] * dt; if (p.p[1] > w - .02) p.l = 0; } else if (k === 'm') { for (let i = 0; i < 3; i++) { p.p[i] += p.v[i] * dt; p.v[i] *= 1 - dt * 1.8; } p.s += dt * .22; } else if (k === 's') { p.v[1] -= 9 * dt; for (let i = 0; i < 3; i++) p.p[i] += p.v[i] * dt; if (p.p[1] < w && p.v[1] < 0) { p.k = 'f'; p.v = [0, 0, 0]; p.p[1] = w + .02; p.l = Math.min(p.l, .5); } } if (p.l <= 0) continue;
    if (k === 'b') R.sprite(p.p, p.s, 3, [.75, .95, .95], .5 * lit + .12); else if (k === 'm') R.sprite(p.p, p.s, 1, [.62, .74, .74], clamp(p.l, 0, 1) * .16 * lit * 2); else R.sprite(p.p, p.s, 0, [.72, .86, .84], clamp(p.l * 2, 0, 1) * .5 * lit);
  } G.parts = G.parts.filter(p => p.l > 0).slice(-420);
  if (!S.sk.hide && S.eyeW && !P.under) for (const [e, s, fc] of S.eyeW) { if (e[1] < w + .01) continue; const d = Math.hypot(e[0] - P.x, e[1] - P.ey, e[2] - P.z), b = Math.max(s, .07 * smooth(-.1, .4, fc)); if (b > .02 && (S.st === 'script' && S.lift > .1 || losP(S.x, S.z))) R.sprite(e, (S.st === 'script' ? 1.9 : 1) * (.014 + .04 * b) * smooth(-.3, 2.2, d) + d * .0022 * b, 0, [.95, .85, .35], b * .8); }
  if (G.st === 'top') { for (let i = 0; i < 150; i++) { const a = i * 2.399, r = 1.2 + (i * .618 % 1) * 9, h = ((i * .377 - G.t * 1.9) % 1 + 1) % 1; R.sprite([P.x + Math.cos(a) * r, P.ey - 1.4 + h * 5, P.z + Math.sin(a) * r], .16, 2, [.6, .72, .78], .10 + R.env.fluor[2] * .25, .05); } }
}
/* tetes di kaca mata: ditempel di depan kamera setelah keluar dari air */
function drips(cam) {
  const a = Math.max(P.drip / 2.2, G.st === 'top' ? .25 : 0); if (a <= 0 || P.under) return; if (!G.dr) { G.dr = []; for (let i = 0; i < 26; i++) G.dr.push([rand(-1, 1), rand(-1, 1), rand(.4, 1.3), rand(.15, .9)]); } const f = dirOf(cam.yaw, cam.pitch), U = R.camU, Q = R.camR;
  for (const q of G.dr) { const y = ((q[1] - (2.2 - P.drip) * q[3] * .9 + 1.2) % 2.4 + 2.4) % 2.4 - 1.2, x = q[0] * .36 * (R.w / R.h) / 1.6, d = .4; R.sprite([cam.p[0] + f[0] * d + Q[0] * x + U[0] * y * .24, cam.p[1] + f[1] * d + Q[1] * x + U[1] * y * .24, cam.p[2] + f[2] * d + Q[2] * x + U[2] * y * .24], .0065 * q[2], 0, [.6, .8, .8], a * .16 * (.3 + (G.li || 0))); }
}
function camera() {
  const T = G.t, dt = G.dt, s = G.shake * G.shake * calm(), n = (a, b) => N.vn(T * a, b, 256) - .5, wk = P.mode === 'walk' && !P.climb, m = G.bobA = damp(G.bobA || 0, wk ? 1 : 0, 5, dt), wd = P.wet && wk ? 1.7 : 1, br = Math.sin(T * (1.4 + G.fear * 3)) * (.005 + G.fear * .007), fl = P.mode !== 'walk' ? 1 : 0;
  const y = P.ey + Math.abs(Math.sin(P.bob * 1.35)) * -.034 * m * wd + br + fl * (P.under ? Math.sin(T * .9) * .02 : Math.sin(P.stroke * 2) * .02), side = Math.sin(P.bob * 1.35) * .022 * m * wd; const ry = G.st === 'play' && !P.under && !P.climb && P.y < W() - .1 ? Math.max(y, Math.min(P.ey, (Level.surfaceAt ? Level.surfaceAt(P.x, P.z) : W()) + .05)) : y;
  return { p: [P.x - Math.sin(P.yaw) * side + n(23, 1) * s * .25, ry + n(25, 2) * s * .25, P.z + Math.cos(P.yaw) * side + n(21, 3) * s * .25], yaw: P.yaw + n(19, 4) * s * .12 + fl * Math.sin(P.stroke) * .012, pitch: P.pitch + n(18, 6) * s * .12 + fl * Math.sin(P.stroke * 2 + 1) * .010, roll: P.roll + Math.sin(P.bob * 1.35) * .006 * m * wd + n(17, 7) * s * .15, fov: 1.17 + G.fear * .04 + (P.under ? -.06 + Math.sin(T * .8) * .008 : 0) + (G.st === 'kill' && G.k.why !== 'drown' ? -.30 * smooth(.3, .6, G.k.t) : 0) };
}
function draw(cam, fx) {
  R.draws = R.tris = 0; Level.cull(cam.p[0], cam.p[2], cam.yaw); LV('tick', G.t); if (G.st === 'top') for (const h of G.herd) h.q.dyn && (h.q.dyn.hide = true); const w = W(); for (const i of G.items) { i.dyn.hide = i.got || !Level.visible(i.x, i.z); if (i.k === 'can' && !i.dyn.hide) { const y = Math.max(i.y0, w - .07); if (Math.abs(y - i.y) > .002 || y > i.y0) { i.y = y; i.dyn.m = M4.trs(i.x, y + (y > i.y0 ? Math.sin(G.t * 1.7 + i.x) * .015 : 0), i.z, i.a + (y > i.y0 ? G.t * .1 : 0)); i.dyn.c = [i.x, y, i.z]; } } }
  if (Water.env) Water.env(R, cam, cam.p[1] < w && G.uk > .4, G.uk); R.eye = cam.p; R.shadowPass(); const V = M4.view(cam.p, dirOf(cam.yaw, cam.pitch), cam.roll || 0); R.camR = [V[0], V[4], V[8]]; R.camU = [V[1], V[5], V[9]]; if (fx) fx(); R.scene(cam, 0, 0, R.w, R.h, { sky: vp => G.st === 'top' && Water.sky && Water.sky(vp, cam, G.t, G.bolt || 0), fx: vp => Water.draw(vp, cam, G.t) }); R.finish();
}
/* denah biru: ruang dari data bangunan, bagian yang tergenang saat ini diarsir */
function drawMap() {
  const m = $('map'), x = m.getContext('2d'), s = Math.min(m.width / 80, m.height / 62.5), ox = (m.width - 80 * s) / 2, q = 1.25; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, m.width, m.height); x.fillStyle = '#0c2a33'; x.fillRect(0, 0, m.width, m.height); x.strokeStyle = 'rgba(160,210,210,.07)'; for (let i = 0; i < m.width; i += 26) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, m.height); x.stroke(); } for (let i = 0; i < m.height; i += 26) { x.beginPath(); x.moveTo(0, i); x.lineTo(m.width, i); x.stroke(); } x.translate(ox, 0);
  const w = W(), F = (i, j) => { const f = Level.floor((i + .5) * q, (j + .5) * q); return f > 50 || Level.zoneAt((i + .5) * q, (j + .5) * q) === '' ? null : f; }; for (let j = 0; j < 50; j++) for (let i = 0; i < 64; i++) { const f = F(i, j); if (f === null) continue; const d = w - f, c = Level.ceil((i + .5) * q, (j + .5) * q); x.fillStyle = d <= .05 ? '#9fbdb4' : c < w + .1 ? '#123f4c' : d < .82 ? '#5d9490' : '#2b6a70'; x.fillRect(i * q * s, j * q * s, q * s + .6, q * s + .6); x.fillStyle = '#d5e6df'; if (F(i - 1, j) === null) x.fillRect(i * q * s, j * q * s, 1.6, q * s); if (F(i + 1, j) === null) x.fillRect((i + 1) * q * s, j * q * s, 1.6, q * s); if (F(i, j - 1) === null) x.fillRect(i * q * s, j * q * s, q * s, 1.6); if (F(i, j + 1) === null) x.fillRect(i * q * s, (j + 1) * q * s, q * s, 1.6); }
  x.textAlign = 'center'; x.font = '700 14px "DIN Condensed","Avenir Next Condensed","Arial Narrow",sans-serif'; const seen = {}; for (const z of D.zones) { const a = (z.x1 - z.x0) * (z.z1 - z.z0); if (!seen[z.name] || seen[z.name].a < a) seen[z.name] = { z, a }; } for (const n in seen) { const z = seen[n].z, cx = (z.x0 + z.x1) / 2 * s, cy = (z.z0 + z.z1) / 2 * s, nw = x.measureText(n).width, ww = (z.x1 - z.x0) * s, rot = ww < nw && (z.z1 - z.z0) * s > ww; x.save(); x.translate(cx, cy); if (rot) x.rotate(-Math.PI / 2); x.lineWidth = 3; x.strokeStyle = 'rgba(8,28,34,.8)'; x.strokeText(n, 0, 5); x.fillStyle = '#f0f4e8'; x.fillText(n, 0, 5); x.restore(); }
  const mark = (a, b, c, t) => { x.fillStyle = c; x.beginPath(); x.arc(a * s, b * s, 8, 0, TAU); x.fill(); x.fillStyle = '#101510'; x.fillText(t, a * s, b * s + 5); }; D.valves.forEach((v, i) => mark(v.x, v.z, G.valve[i].done ? '#6f8f86' : '#e0ab1b', i + 1)); mark(D.exitDoor.x, D.exitDoor.z, G.stage === NV ? '#f3d14a' : '#8f7d3c', 'P'); x.save(); x.translate(P.x * s, P.z * s); x.rotate(P.yaw); x.fillStyle = '#ff6a3a'; x.beginPath(); x.moveTo(12, 0); x.lineTo(-8, 7); x.lineTo(-4, 0); x.lineTo(-8, -7); x.fill(); x.restore();
  x.setTransform(1, 0, 0, 1, 0, 0); x.textAlign = 'right'; x.fillStyle = '#e0ab1b'; x.font = '700 17px "DIN Condensed","Avenir Next Condensed","Arial Narrow",sans-serif'; x.fillText('PLTA KARANG HITAM', m.width - 22, m.height - 104); x.fillStyle = '#c9dcd6'; x.font = '14px "DIN Condensed","Avenir Next Condensed","Arial Narrow",sans-serif'; ['1 2 3 katup, P pintu cerobong', 'terang: kering', 'sedang: bisa diarungi', 'gelap: harus berenang', 'paling gelap: harus menyelam'].forEach((t, i) => x.fillText(t, m.width - 22, m.height - 84 + i * 17));
}
/* judul: matanya di garis air, tepat di depan senter yang tergeletak rendah */
function titleFrame(dt) {
  const t = G.t, c = (t % 21), up = smooth(1.5, 6.5, c) * (1 - smooth(15.5, 19, c)), cx = 30.2, cz = 31.2, w = W(); P.tower = false; P.under = false; P.drip = 0; S.hidden = false; S.st = 'title'; S.up = false; S.k = 0; S.peek = up; S.x = 32.65; S.z = 30.45; S.yaw = Math.PI - .62; S.spd = 0; S.hyT = Math.sin(t * .31) * .12 + .1; S.jawT = 0; S.aim = null; P.x = cx; P.z = cz; P.ey = w + .42; G.fill = .8; animSpino(dt); S.sk.hide = S.sail.hide = up < .02;
  const L = R.light, on = (t % 13) > 12.6 || (t % 8.7) < .12 ? .2 : 1, k = lerp(1, on, calm()); L.p = [cx + .3, w + .36, cz + .9]; L.d = norm3([33.4 - L.p[0], w + .15 - L.p[1], 30.2 - L.p[2]]); L.c = [2.5 * k, 2.7 * k, 2.5 * k]; L.cone = [.84, .96]; L.beam = .016; G.li = k; G.uk = 0; const E = R.env; E.fluor = [.035, .05, .062]; E.emg = .9; E.amb = [.009, .014, .015]; E.fog = [.0035, .0062, .0068]; E.fogD = .035; R.post.red = 0; R.post.glitch = 0; R.post.fade = damp(R.post.fade, 1, 1.2, dt); R.post.vig = 1; R.post.exp = 1.25 * CFG.b; R.post.grain = .05; R.post.ab = .06; R.post.tint = [.94, 1.02, 1.03]; R.pl[0].p = [cx + 1.3, w + .8, cz + .5]; R.pl[0].r = 3.6; R.pl[0].c = [1.9 * k, 2.2 * k, 2.1 * k]; const b = LV('beacon', cx, cz, t * .5); if (b) { R.pl[1].p = b.p; R.pl[1].r = b.r; R.pl[1].c = b.c; } else R.pl[1].c = [0, 0, 0];
  if (Math.abs(c - 6.2) < dt) Water.ripple(S.x - .8, S.z + .4, .5, 3.5); if (G.snd && Math.abs(c - 9) < dt) { Snd.play('spino_breath', { pos: [S.x, w, S.z], vol: .7 }); mist(10, .5); } draw({ p: [cx, w + .42 + Math.sin(t * .8) * .025, cz], yaw: -.26 + Math.sin(t * .17) * .03, pitch: .02 + Math.sin(t * .23) * .008, roll: Math.sin(t * .37) * .012, fov: .92 }, () => particles(dt));
}

/* ============================ SIKLUS ======================================= */
function setItems(keep) {
  if (!keep) { Level.reset(); G.items = []; const mk = (k, txt, q, mesh, n) => { const y = q.y === undefined ? Level.floor(q.x, q.z) : q.y, a = q.yaw === undefined ? rand(0, TAU) : q.yaw; G.items.push({ k, txt, x: q.x, y, y0: y, z: q.z, n, a, dyn: { mesh, m: M4.trs(q.x, y, q.z, a), c: [q.x, y, q.z], r: .4, noShadow: true, mul: Level.mulAt(q.x, q.z, y + .5).map(v => Math.max(v, .16)) } }); }; for (const s of D.cans) mk('can', 'Ambil kaleng', s, Level.meshes.can); for (const s of D.batteries) mk('bat', 'Ambil baterai', s, Level.meshes.battery); D.notes.slice(0, NOTES.length).forEach((s, i) => mk('note', 'Baca catatan', s, Level.meshes.note, i)); }
  R.dyn = [...D.valves, D.exitDoor, ...D.landings, ...(D.floaters || []), ...(D.sails || []), ...G.items].flatMap(o => arr(o.dyn));
}
function resetSpino() { S = window.G.S = newSpino({ rig: S.rig, sk: S.sk, sail: S.sail, def: S.def, L: S.L }); S.sk.hide = S.sail.hide = true; R.skins = [S.sk, S.sail]; }
function start(keep) {
  const o = P; for (const n of Object.keys(G.loops)) stopLoop(n); clearTimeout(G.rt); LV('finale', false); const tw = keep && o.tower; if (!keep) { G.stage = 0; G.valve = D.valves.map(() => ({ p: 0, done: false })); G.exitP = 0; G.read = {}; G.taught = {}; G.told = 0; G.ease = 1; G.quiet = 0; G.cp = 0; G.safe = null; G.log = []; G.stats = { time: 0, deaths: 0, under: 0, hunts: 0, escapes: 0, cans: 0, near: 99, peek: 0, over: 0, why: {} }; } for (const s of G.shots) if (s.dyn) dropCan(s);
  setItems(keep); Level.setWater(STAGE[G.stage]); resetSpino(); P = window.G.P = newPlayer(keep ? G.safe : null); if (keep) { P.cans = Math.max(1, o.cans); P.bat = Math.max(.4, o.bat); }
  Object.assign(G, { sched: [], shots: [], parts: [], dark: 0, fear: 0, shake: 0, amb: 16, storm: 24, rising: 0, riseT: 0, fsT: 1, safeT: 2, sign: 0, lyaw: undefined, prId: '', k: null, tp: null, fl2: null, mapOn: false, li: 0, uk: 0, herd: [] }); G.zone0 = Level.zoneAt(D.spawn.x, D.spawn.z); R.post.red = 0; R.post.fade = 0; subT = objT = 0; $('sub').style.opacity = 0; $('obj').style.opacity = 0; $('room').style.opacity = 0; $('prompt').style.display = 'none'; for (const n of ['gauge', 'wave', 'inv', 'prompt']) $(n).style.visibility = 'visible'; screen(''); hudInv(); Input.lock(); Input.end(); G.st = 'play';
  G.loops.dam = Snd.loop('amb_dam', { vol: 1 }); G.loops.lap = Snd.loop('water_lap', { vol: .5 }); G.loops.sub = Snd.loop('spino_sub', { pos: [S.x, 0, S.z], vol: 0 });
  if (tw) { toTower(G.cp, true); G.cut.t = .5; return; }
  if (keep) { G.fadeIn = 1.4; G.fade0 = 1.4; G.told = 1; const all = nodes().sort((a, b) => pd(b.x, b.z) - pd(a.x, a.z)), n = all[Math.random() * Math.min(4, all.length) | 0]; if (n && G.stats.time > 60) { S.x = n.x; S.z = n.z; sSet('patrol'); S.relief = rand(16, 24) + Math.min(2, G.stats.deaths - 1) * 9; S.mt = 9; } obj(G.stage < NV ? `Buka katup (${G.stage}/3)` : 'Berenang ke pintu cerobong', 'Tab atau M membuka denah', 9); note('ULANG'); } else intro();
}
function intro() { G.fadeIn = G.fade0 = 5; const r = Snd.loop('radio_static', { vol: .5 }); G.loops.radio = r; after(6.6, () => stopLoop('radio')); after(.6, () => sub('"Karang Hitam, angka saringan kalian hilang. Masih ada orang di situ?"', 4.4)); after(5.4, () => sub('Regu malam tidak menjawab radio sejak pukul satu. Tinggal aku.', 4.4)); after(10.5, () => obj('Lihat aula turbin dari jendela', '', 9)); after(24, () => teach('light', 'F untuk senter. C untuk bergerak pelan.', 4.5)); }
function pause() { if (G.st !== 'play' && G.st !== 'top') return; G.pst = G.st; G.st = 'pause'; G.pAt = performance.now(); Input.unlock(); Snd.suspend(); screen('pause'); }
function resume() { if (G.st !== 'pause') return; G.st = G.pst; Snd.resume(); screen(''); Input.lock(); Input.end(); }
function toTitle() { for (const n of Object.keys(G.loops)) stopLoop(n); Snd.resume(); Snd.tension(.12); Snd.heart(60, 0); LVS('under', 0); LV('finale', false); resetSpino(); Object.assign(G, { sched: [], parts: [], st: 'title', t: 0, mapOn: false }); Level.setWater(1.55); R.post.fade = 0; if (G.snd) { G.loops.dam = Snd.loop('amb_dam', { vol: .8 }); G.loops.lap = Snd.loop('water_lap', { vol: .5 }); } screen('title'); }
function step(dt) {
  G.t += dt; G.dt = dt; for (const s of G.sched) s.t -= dt; const due = G.sched.filter(s => s.t <= 0); G.sched = G.sched.filter(s => s.t > 0); for (const s of due) s.f(); G.shake = Math.max(0, G.shake - dt * 1.5); G.sign = (G.sign || 0) + dt; if (G.st === 'play' || G.st === 'top') { G.stats.time += dt; if (G.fadeIn > 0) { G.fadeIn = Math.max(0, G.fadeIn - dt); R.post.fade = 1 - smooth(0, 1, G.fadeIn / (G.fade0 || 1.4)); } else if (G.st === 'play') R.post.fade = 1; }
  if (G.st === 'play') { updPlayer(dt); if (G.st === 'play') { updWater(dt); if (P.tower) updTower(dt); updSpino(dt); } if (G.st === 'play') { updShots(dt); updStory(dt); if (!P.tower) updAmbient(dt); } } else if (G.st === 'kill') updKill(dt); else if (G.st === 'top') updTop(dt); else if (G.st === 'fade') { const c = G.cut; c.t += dt; R.post.fade = 1 - smooth(0, .7, c.t); if (c.t > .75) { G.fade0 = 1.4; c.f(); R.post.fade = 0; } }
  if (G.st !== 'top') animSpino(dt); updMood(dt);
}
function render() { const c = camera(); Snd.listener(c.p, dirOf(c.yaw, c.pitch)); draw(c, () => { particles(G.dt); drips(c); }); }
let last = 0;
function frame(now) {
  requestAnimationFrame(frame); const ms = now - last; last = now; if (G.st === 'load' || !D || G.dbg.stop) return; const dt = Math.min(ms / 1000, .05), live = ['play', 'kill', 'top', 'fade'].includes(G.st); if (G.st !== 'pause') { R.autoTick(ms); R.time = G.t; } if ((Input.hit.Tab || Input.hit.KeyM) && G.st === 'play' && !P.tower) { G.mapOn = !G.mapOn; Snd.play('ui', { vol: .4 }); } const mo = G.mapOn && G.st === 'play'; $('map').style.display = mo ? 'block' : 'none'; if (mo && (G.mt = (G.mt || 0) - dt) < 0) { G.mt = .1; drawMap(); }
  if (G.st === 'title') { G.t += dt; G.dt = dt; titleFrame(dt); } else if (live) { for (let i = 0; i < G.dbg.speed && G.st !== 'dead' && G.st !== 'win'; i++) { step(dt); if (G.dbg.speed > 1) Input.hit = {}; } if (['play', 'kill', 'top', 'fade'].includes(G.st)) render(); } else if (G.st === 'paper') { if (Input.hit.KeyE || Input.hit.Mouse0 || Input.hit.Escape || Input.hit.Space) { $('paper').classList.remove('on'); G.st = 'play'; } } Input.end();
}
/* ---------- muat ---------- */
function fail(t) { $('err').firstElementChild.textContent = t; screen('err'); }
async function boot() {
  try { R = G.R = new Renderer($('c'), false); } catch (e) { return fail(String(e.message).startsWith('WEBGL') ? 'Browser ini tidak menyediakan WebGL, jadi permainan tidak bisa berjalan. Perbarui browser atau nyalakan akselerasi perangkat keras, lalu muat ulang.' : 'Kartu grafis menolak menggambar permainan ini. Coba browser lain. (' + String(e.message).slice(0, 160) + ')'); }
  Input.init($('c')); const t0 = performance.now(); let s = 0; for (let i = 0; i < 2e5; i++) s += N.vn(i * .37, i * .11, 64); const slow = performance.now() - t0 > 22 || (navigator.hardwareConcurrency || 4) <= 2, size = slow ? 256 : 512; G.slow = slow; if (slow && !R.soft) R.setLevel(2); let d, lo, t1, t2;
  const jobs = [() => R.makeSprites(), ...Level.jobs(R, size), ...(Water.jobs ? Water.jobs(R) : []), () => { t1 = spinoTexture(R, size); }, () => { t2 = spinoSailTexture(R, size); }, () => { d = buildSpino(slow ? 1.7 : 1.3); }, () => { lo = buildSpino(2.2); G.far = { body: lo.skin.build(R.gl), sail: lo.sail.build(R.gl) }; G.farRig = [0, 1].map(() => { const r = new Rig(lo.J, lo.gait); spinoPose(r, { t: 0, swim: 1 }); return r; }); }, () => {
    const rig = new Rig(d.J, d.gait); spinoPose(rig, { t: 0 }); G.near = { body: d.skin.build(R.gl), sail: d.sail.build(R.gl) }; const sk = { mesh: G.near.body, lo: G.far.body, tex: t1, ts: d.ts, m: M4.id(), bones: rig.out, glow: .1, wet: 1, amb: [0, 0, 0, 0], r: d.r, c: [0, 0, 0], hide: true }, sail = { mesh: G.near.sail, lo: G.far.sail, tex: t2, ts: d.sailTs, m: sk.m, bones: rig.sail, glow: 0, wet: 1, amb: [0, 0, 0, 0], r: d.r, c: [0, 0, 0], hide: true }; S = window.G.S = newSpino({ rig, sk, sail, def: d, L: clamp(rig.point(6, d.J[6])[0], 1.5, 4) }); R.skins = [sk, sail]; }, ...Snd.jobs('spino')];
  const msg = ['Memeriksa pintu air', 'Air masuk dari saringan', 'Menyalakan lampu darurat', 'Ada yang bergerak di kanal']; for (let i = 0; i < jobs.length; i++) { jobs[i](); const k = (i + 1) / jobs.length; $('bar').firstElementChild.style.height = k * 100 + '%'; $('lt').textContent = msg[Math.min(3, k * 4 | 0)]; if (i % 2 === 0) await new Promise(r => setTimeout(r, 0)); }
  D = Level.data; if (!D.shaft.exit) D.shaft.exit = { x: D.shaft.cx + D.shaft.half - .1, y: D.shaft.y1 + 1.1, z: D.shaft.cz + 3 }; G.valve = D.valves.map(() => ({ p: 0, done: false })); P = window.G.P = newPlayer(); setItems(false); applyCfg(); G.ready = performance.now() - t0; toTitle(); requestAnimationFrame(t => { last = t; frame(t); });
}
function applyCfg() { Snd.volume(CFG.v); R.auto = CFG.q === 'auto'; if (!R.auto) R.setLevel(+CFG.q); else R.maxLevel = QL.length - 1; $('oQ').value = CFG.q; $('oV').value = CFG.v; $('oS').value = CFG.s; $('oB').value = CFG.b; $('oF').checked = CFG.f; saveCfg(); }
const play0 = () => { Snd.init(); G.snd = 1; }; $('bPlay').onclick = $('bNew').onclick = $('bAgain').onclick = () => { play0(); start(false); }; $('bRetry').onclick = () => start(true); $('bRes').onclick = resume; $('bQuit').onclick = $('bTitle').onclick = toTitle; for (const b of document.querySelectorAll('[data-opt]')) b.onclick = () => { play0(); $('opt').classList.add('on'); }; $('bOk').onclick = () => { $('opt').classList.remove('on'); applyCfg(); }; $('bKeys').onclick = $('bKeys2').onclick = () => $('keys').classList.add('on'); $('bKOk').onclick = () => $('keys').classList.remove('on');
for (const [i, k] of [['oV', 'v'], ['oS', 's'], ['oB', 'b']]) $(i).oninput = e => { CFG[k] = +e.target.value; if (k === 'v') Snd.volume(CFG.v); }; $('oV').onchange = () => Snd.play('ui', { vol: 1 }); $('oQ').onchange = e => { CFG.q = e.target.value; applyCfg(); }; $('oF').onchange = e => { CFG.f = e.target.checked; };
Input.onUnlock = pause; addEventListener('blur', pause); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('keydown', e => { if (e.code !== 'Escape') { if (G.st === 'dead' && (e.code === 'Enter' || e.code === 'KeyR') && !e.repeat) start(true); return; } for (const n of ['opt', 'keys']) if ($(n).classList.contains('on')) return $(n === 'opt' ? 'bOk' : 'bKOk').onclick(); if (G.st === 'play' || G.st === 'top') pause(); else if (G.st === 'pause' && performance.now() - G.pAt > 350) resume(); });
$('c').addEventListener('click', () => { if ((G.st === 'play' || G.st === 'top') && !Input.locked) Input.lock(); });
$('c').addEventListener('webglcontextlost', e => { e.preventDefault(); G.dbg.stop = true; Snd.suspend(); Input.unlock(); fail('Kartu grafis memutus gambar. Memuat ulang sebentar lagi.'); setTimeout(() => location.reload(), 1800); });
boot();
