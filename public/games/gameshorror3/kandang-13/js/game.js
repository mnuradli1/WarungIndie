'use strict';
/* ============================================================================
   KANDANG 13 - alur permainan, pemain, AI raptor, sutradara ketegangan
   ========================================================================== */
const $ = (i) => document.getElementById(i);
const CFG = Object.assign({ q: 'auto', v: .6, s: 1, b: 1, f: false }, (() => { try { return JSON.parse(localStorage.k13 || '{}'); } catch (e) { return {}; } })());
const saveCfg = () => { try { localStorage.k13 = JSON.stringify(CFG); } catch (e) { } };
const NOTES = [
  'CATATAN SHIFT, 02.10\n\nSubjek 13 tidak tidur lagi. Ia berdiri di depan kaca sejak tengah malam dan meniru bunyi kunci pintu.\n\nBukan suara mirip. Bunyi yang sama persis.',
  'UNTUK TIM PEMELIHARAAN\n\nPenglihatannya buruk dalam gelap kalau kita diam. Telinganya tidak. Kaca pecah di ujung lorong cukup untuk memancingnya pergi.\n\nJangan lari kecuali terpaksa.',
  'LAPORAN INSIDEN\n\nBudi bersembunyi di loker. Raptor itu berdiri di depan pintunya empat menit penuh, menunggu ia mengambil napas.\n\nKalau ia mengendus, tahan napasmu.',
  'PROSEDUR DAYA DARURAT\n\n1. Pasang empat sekring di panel ruang generator.\n2. Putar engkol sampai mesin menyala.\n3. Lift lobi akan aktif.\n\nMesinnya sangat bising. Pastikan jalur ke lift sudah kamu hafal.',
  'SURAT TIDAK TERKIRIM\n\nDin, mereka bilang kandang itu dikunci dari luar. Aku yang menguncinya. Aku ingat betul.\n\nTadi pagi gerendelnya sudah terbuka, dan ada bekas cakar di sisi dalam gagangnya.',
  'HALAMAN TERAKHIR\n\nKami menghitungnya dari suara langkah. Satu ekor. Selalu satu ekor.\n\nMalam ini aku mendengar dua langkah yang tidak seirama.'
];
const TIPS = { chase: 'Saat dikejar, tutup pintu di belakangmu. Ia butuh beberapa detik untuk mendobrak.', locker: 'Ia melihatmu masuk. Putus pandangannya dulu, baru bersembunyi.', breath: 'Saat ia mengendus di depan loker, tahan Spasi. Lepas untuk mengambil napas ketika ia menjauh.', noise: 'Lari terdengar sampai jauh. Jongkok hampir tidak bersuara.' };

const G = window.G = { st: 'load', t: 0, dt: 0, fear: 0, shake: 0, flick: 1, sched: [], stats: { deaths: 0, time: 0 }, seen: new Set() };
let R, D, P, A;
const E = 1.62, CR = .98, RAD = .3;
const after = (s, f) => G.sched.push({ t: s, f });
const calm = () => CFG.f ? .35 : 1;

/* ---------- teks ---------- */
let subT = 0, objT = 0;
function sub(t, s) { $('sub').textContent = Sentuh.t(t); $('sub').style.opacity = 1; subT = s || 4; }
function obj(t, s) { if (t) $('obj').textContent = Sentuh.t(t); $('obj').style.opacity = 1; objT = s || 7; }
function screen(n) { for (const e of document.querySelectorAll('.scr')) e.classList.toggle('on', e.id === n); if (n !== 'load') $('load').style.display = 'none'; $('hud').style.display = n ? 'none' : 'block'; }

/* ---------- pemain ---------- */
function newPlayer() { const s = D.spawn; return { x: s.x, z: s.z, yaw: s.yaw, pitch: 0, h: E, vx: 0, vz: 0, sta: 1, wind: false, bat: 1, light: true, crouch: false, bob: 0, stepAcc: 0, bottles: 1, spare: 0, fuses: 0, placed: 0, lock: null, lockT: 0, breath: 1, hold: false, gasp: 0, hidT: 99, hides: 0, still: 0, room: '', lean: 0 }; }
function blocked(x, z, r) {
  const c = Level.CELL, cx = Math.floor(x / c), cz = Math.floor(z / c); let hit = false, o = [x, z];
  const push = (x0, z0, x1, z1) => {
    const nx = clamp(o[0], x0, x1), nz = clamp(o[1], z0, z1), dx = o[0] - nx, dz = o[1] - nz, d = dx * dx + dz * dz; if (d >= r * r) return; hit = true;
    if (d > 1e-8) { const l = Math.sqrt(d), k = (r - l) / l; o[0] += dx * k; o[1] += dz * k; } else { const m = [o[0] - x0, x1 - o[0], o[1] - z0, z1 - o[1]], i = m.indexOf(Math.min(...m)); if (i === 0) o[0] = x0 - r; else if (i === 1) o[0] = x1 + r; else if (i === 2) o[1] = z0 - r; else o[1] = z1 + r; }
  };
  for (let k = 0; k < 2; k++) {
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (Level.solid(cx + i, cz + j)) push((cx + i) * c, (cz + j) * c, (cx + i + 1) * c, (cz + j + 1) * c);
    for (const b of Level.boxes) if (o[0] > b[0] - 1 && o[0] < b[2] + 1 && o[1] > b[1] - 1 && o[1] < b[3] + 1) push(b[0], b[1], b[2], b[3]);
    for (const d of D.doors) if (d.open < .7 && Math.abs(d.x - o[0]) < 2.5 && Math.abs(d.z - o[1]) < 2.5) { const w = c / 2, t = .12; d.axis === 'x' ? push(d.x - t, d.z - w, d.x + t, d.z + w) : push(d.x - w, d.z - t, d.x + w, d.z + t); }
    if (G.elev < .6) { const e = D.elevator; if (e.box) push(...e.box); }
  }
  return [o[0], o[1], hit];
}
const pd = (x, z) => hyp(P.x - x, P.z - z);
const losP = (x, z) => Level.los(x, z, P.x, P.z);

/* ---------- pencarian jalur ---------- */
function findPath(x0, z0, x1, z1) {
  const c = Level.CELL, W = Level.W, H = Level.H, s = Math.floor(z0 / c) * W + Math.floor(x0 / c); let gx = Math.floor(x1 / c), gz = Math.floor(z1 / c);
  if (!Level.path(gx, gz)) { let b = 1e9, bx = gx, bz = gz; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (Level.path(gx + i, gz + j) && i * i + j * j < b) { b = i * i + j * j; bx = gx + i; bz = gz + j; } gx = bx; gz = bz; }
  const g = gz * W + gx, cost = new Float32Array(W * H).fill(1e9), from = new Int16Array(W * H).fill(-1), open = [s]; cost[s] = 0;
  while (open.length) {
    let bi = 0, bf = 1e9; for (let i = 0; i < open.length; i++) { const n = open[i], f = cost[n] + hyp(n % W - gx, (n / W | 0) - gz); if (f < bf) { bf = f; bi = i; } }
    const n = open[bi]; open[bi] = open[open.length - 1]; open.pop(); if (n === g) break; const x = n % W, z = n / W | 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      if (!i && !j || !Level.path(x + i, z + j) || i && j && !(Level.path(x + i, z) && Level.path(x, z + j) && !doorAt(x + i, z + j) && !doorAt(x, z))) continue;
      const m = (z + j) * W + x + i, d = doorAt(x + i, z + j), k = cost[n] + (i && j ? 1.414 : 1) + (d && d.open < .5 ? 2.5 : 0); if (k < cost[m]) { if (cost[m] > 1e8) open.push(m); cost[m] = k; from[m] = n; }
    }
  }
  if (from[g] < 0 && g !== s) return null; const p = []; for (let n = g; n !== s && n >= 0; n = from[n]) p.unshift([(n % W + .5) * c, ((n / W | 0) + .5) * c]); p.len = cost[g] * c; return p;
}
const doorAt = (cx, cz) => { for (const d of D.doors) if (d.cx === cx && d.cz === cz) return d; return null; };

/* ============================ RAPTOR ======================================= */
/* Aturan rasa takut: menace naik saat ia dekat, lalu ia sengaja pergi (jeda).
   Ia tidak pernah diberi posisi pasti pemain, hanya daerah perkiraan. */
function newRaptor(rig, sk) { return { x: 0, z: 0, yaw: 0, st: 'off', path: null, pi: 0, spd: 0, want: 0, ph: 0, aware: 0, menace: 0, relief: 0, t: 0, lost: 0, last: null, jaw: 0, jawT: 0, hy: 0, hp: 0, crouch: 0, call: 6, stepP: 0, rep: 0, rig, sk, sniff: 0, sus: 0, door: null, doorT: 0, kill: 0, tail: 0, glow: 1, neck: 0, stuck: 0, checks: [] }; }
function aSay(n, o) { Snd.play(n, Object.assign({ pos: [A.x, 1.6, A.z], ref: 3, reverb: .35, muffle: losP(A.x, A.z) ? 0 : .6 }, o)); }
function aGo(x, z) { A.path = findPath(A.x, A.z, x, z); A.pi = 0; A.rep = .3; return A.path; }
function aSet(s) { if (A.st === s) return; A.st = s; A.t = 0; A.door = null; }
function noise(x, z, r, why) {
  G.noise = Math.max(G.noise || 0, r / 14); if (A.st === 'off' || A.st === 'kill' || A.st === 'script') return; const d = hyp(A.x - x, A.z - z) * (Level.los(A.x, A.z, x, z) ? 1 : 1.35); if (d > r) return;
  if (A.st === 'chase' || A.st === 'enrage') { if (why !== 'bait') return; if (losP(A.x, A.z)) return; }
  if (A.st === 'retreat' && r < 12) return; const e = clamp(d * .18, 0, 2.5), a = Math.random() * TAU; A.aware = Math.min(.9, A.aware + .3 * (1 - d / r) + .1);
  A.last = [x + Math.cos(a) * e, z + Math.sin(a) * e]; if (A.st !== 'investigate' || A.t > 1) { if (A.st !== 'investigate') { aSay('raptor_call', { vol: .8 }); A.jawT = .5; } A.st = ''; aSet('investigate'); aGo(...A.last); G.why = 'noise'; }
}
function aSee(dt) {
  const d = pd(A.x, A.z), a = Math.abs(angDiff(A.yaw + A.hy * .8, Math.atan2(P.z - A.z, P.x - A.x))); A.see = false;
  if (P.lock || G.st !== 'play') { A.aware = Math.max(0, A.aware - dt * .12); return; }
  const lum = Level.light(P.x, P.z), lit = Math.max(lum[0], lum[3]); let rng = 6.5 + lit * 7 + (P.light && P.bat > 0 ? 6 : 0); if (P.crouch) rng *= .62; if (P.still > 1.2 && !P.light) rng *= .65;
  rng *= G.ease || 1; if (d < rng && (a < 1.15 || d < 1.6) && losP(A.x, A.z)) { A.see = true; const k = 1 - d / rng; A.aware += dt * (.35 + k * k * 3.2) * (a < .5 ? 1.3 : .7); A.last = [P.x, P.z]; } else A.aware = Math.max(0, A.aware - dt * .14);
  A.aware = Math.min(A.aware, 1.2);
}
function aMove(dt) {
  A.spd = damp(A.spd, A.want, A.want > A.spd ? 4 : 7, dt); if (!A.path || A.pi >= A.path.length) { A.want = 0; return true; }
  while (A.pi + 1 < A.path.length && Level.los(A.x, A.z, ...A.path[A.pi + 1]) && clearWay(A.path[A.pi + 1])) A.pi++;
  const [tx, tz] = A.path[A.pi], dx = tx - A.x, dz = tz - A.z, d = hyp(dx, dz); if (d < .45) { A.pi++; return A.pi >= A.path.length; }
  const c = Level.CELL, dr = doorAt(Math.floor((A.x + dx / d * 1.3) / c), Math.floor((A.z + dz / d * 1.3) / c));
  if (dr && dr.open < .7 && !dr.moving) {
    A.want = 0; A.spd *= .5; A.doorT -= dt; if (A.door !== dr) { A.door = dr; A.doorT = A.st === 'chase' ? .5 : .9; A.hits = A.st === 'enrage' ? 6 : A.st === 'chase' ? 4 : 1; }
    if (A.doorT <= 0) { if (--A.hits > 0) { Snd.play('door_hit', { pos: [dr.x, 1.3, dr.z], ref: 4, vol: 1, reverb: .5 }); G.shake = Math.max(G.shake, .35 * smooth(14, 2, pd(dr.x, dr.z))); A.doorT = .8; A.jawT = .5; } else { moveDoor(dr, 1, A.st === 'chase'); A.door = null; } } return false;
  }
  const ty = Math.atan2(dz, dx), da = angDiff(A.yaw, ty); A.yaw += clamp(da, -dt * (A.want > 3 ? 6.5 : 3.6), dt * (A.want > 3 ? 6.5 : 3.6)); const f = A.spd * Math.max(.12, Math.cos(clamp(da, -1.5, 1.5)));
  A.x += Math.cos(A.yaw) * f * dt; A.z += Math.sin(A.yaw) * f * dt; const q = blocked(A.x, A.z, .42); if (hyp(q[0] - A.x, q[1] - A.z) > .001) A.stuck += dt; else A.stuck = Math.max(0, A.stuck - dt); A.x = q[0]; A.z = q[1];
  if (A.stuck > .9) { A.stuck = 0; const cc = [(Math.floor(A.x / c) + .5) * c, (Math.floor(A.z / c) + .5) * c]; A.x = lerp(A.x, cc[0], .5); A.z = lerp(A.z, cc[1], .5); if (A.path.length) aGo(...A.path[A.path.length - 1]); }
  return false;
}
/* saat jeda, bunyi ventilasi menandai posisi aslinya */
function ventSound() { let v = null, m = 12; for (const q of D.vents) { const d = hyp(q.x - A.x, q.z - A.z); if (d < m) { m = d; v = q; } } if (v) Snd.play('vent', { pos: [v.x, v.y, v.z], vol: .9, ref: 4, reverb: .4 }); }
function clearWay(p) { const d = hyp(p[0] - A.x, p[1] - A.z), n = Math.ceil(d / .5); for (let i = 1; i <= n; i++) { const x = lerp(A.x, p[0], i / n), z = lerp(A.z, p[1], i / n), q = blocked(x, z, .4); if (q[2]) return false; } return true; }
function patrolPoint() {
  const w = D.patrol.slice(), heat = clamp(.25 + P.fuses * .12 + P.placed * .12 + G.stats.time / 1500, 0, .85); let best = w[0], bs = -1e9;
  for (const p of w) { const d = pd(p.x, p.z), da = hyp(p.x - A.x, p.z - A.z); if (da < 5) continue; const s = Math.random() * 14 - Math.abs(d - lerp(22, 9, heat)) * (A.relief > 0 ? -.8 : 1); if (s > bs) { bs = s; best = p; } } return best;
}
function chase() { if (A.st === 'chase' || G.st !== 'play') return; aSet('chase'); A.lost = 0; A.rep = 0; A.aware = 1.2; aSay('raptor_screech', { vol: 1.2, ref: 6 }); if (pd(A.x, A.z) < 9) Snd.play('sting', { vol: .7 }); A.jawT = 1.1; G.why = 'chase'; G.chases = (G.chases || 0) + 1; G.shake = Math.max(G.shake, .3); }
function updRaptor(dt) {
  if (A.st === 'off') return; A.t += dt; const d = pd(A.x, A.z), see = losP(A.x, A.z); aSee(dt);
  /* anggaran ancaman */
  const near = d < 12 ? (1 - d / 12) : 0; A.menace += dt * (near * (see ? .055 : .03) + (A.st === 'chase' ? .02 : 0) - .006); A.menace = clamp(A.menace, 0, 1.2); if (A.relief > 0) A.relief -= dt;
  const hunting = A.st === 'chase' || A.st === 'enrage' || A.st === 'kill' || A.st === 'script';
  if (!hunting && A.aware >= 1) chase(); else if (!hunting && A.see && A.aware > .4 && A.st !== 'stare') { aSet('stare'); aSay('raptor_growl', { vol: .8 }); }
  if (!hunting && !G.power && A.menace > 1 && A.st !== 'retreat' && !P.lock) { aSet('retreat'); A.relief = 28 + Math.random() * 22; let b = null, m = -1; for (const p of D.patrol) { const q = pd(p.x, p.z); if (q > m) { m = q; b = p; } } aGo(b.x, b.z); aSay('raptor_bark', { vol: .8 }); }
  const idleCall = () => { A.call -= dt; if (A.call < 0) { A.call = 7 + Math.random() * 16; if (Math.random() < .7) { aSay(Math.random() < .75 ? 'raptor_call' : 'raptor_growl', { vol: .75, ref: 4 }); A.jawT = .4; } } };
  switch (A.st) {
    case 'patrol': A.want = 1.55 + P.placed * .1; if (!A.path || aMove(dt)) { A.wait = (A.wait || 0) - dt; if (A.wait < 0) { A.wait = 1.5 + Math.random() * 4; const p = patrolPoint(); aGo(p.x, p.z); } } idleCall(); A.hyT = Math.sin(G.t * .7) * .7; A.crouchT = .1; break;
    case 'retreat': A.vt = (A.vt || 2) - dt; if (A.vt < 0) { A.vt = 5 + Math.random() * 7; ventSound(); } A.want = 3; if (!A.path || aMove(dt)) { A.menace = Math.max(0, A.menace - dt * .12); if (A.menace < .1 && A.relief <= 0) aSet('patrol'); } A.menace = Math.max(0, A.menace - dt * .02); A.crouchT = 0; break;
    case 'stare': A.want = 0; A.spd = damp(A.spd, 0, 8, dt); A.yaw += clamp(angDiff(A.yaw, Math.atan2(A.last[1] - A.z, A.last[0] - A.x)), -dt * 2.4, dt * 2.4); A.crouchT = .45; A.jawT = Math.max(A.jawT, .1); if (!A.see && A.t > 1.4) { aSet('investigate'); aGo(...A.last); } break;
    case 'investigate': A.want = 2.3; A.crouchT = .3; if (!A.path || aMove(dt)) { aSet('search'); A.checks = pickChecks(); } idleCall(); break;
    case 'search': {
      A.crouchT = .3; if (A.go) { A.want = 1.7; if (aMove(dt)) { A.go = false; A.t = 0; A.sniff = 0; } }
      else {
        A.want = 0; A.spd = damp(A.spd, 0, 8, dt); const L = A.cur; if (L) A.yaw += clamp(angDiff(A.yaw, Math.atan2(L.z - A.z, L.x - A.x)), -dt * 2.5, dt * 2.5); A.hyT = L ? 0 : Math.sin(A.t * 1.8) * .9;
        if (A.sniff === 0 && A.t > .5) { A.sniff = 1; aSay('raptor_sniff', { vol: 1.1, ref: 2.5 }); } if (A.sniff === 1 && A.t > 2.2) { A.sniff = 2; if (L) aSay('raptor_sniff', { vol: 1.1, ref: 2.5 }); } A.hp = damp(A.hp, L ? -.1 : -.5, 3, dt);
        if (A.t > (L ? 4.2 : 2.6)) { if (A.checks.length) { A.cur = A.checks.shift(); const c = A.cur; aGo(c.x + Math.cos(c.yaw) * 1.25, c.z + Math.sin(c.yaw) * 1.25); A.go = true; } else { A.cur = null; aSet('patrol'); A.wait = 0; } }
      }
      if (P.lock && d < 3.1) hideCheck(dt, A.cur && A.cur.id === P.lock.id); break;
    }
    case 'enrage': case 'chase': {
      A.want = A.st === 'enrage' ? 4.3 : A.t < .75 && d > 2.2 ? 0 : 5.1; A.crouchT = 0; if (A.stun > 0) { A.stun -= dt; A.want = 0; A.spd *= .8; A.jawT = .3; A.hyT = Math.sin(G.t * 9) * .5; break; } A.rep -= dt; if (A.see || d < 2.5 && see && !P.lock) { A.lost = 0; A.last = [P.x, P.z]; } else A.lost += dt;
      if (A.st === 'enrage' || A.lost < .9) { if (!P.lock) A.last = [P.x, P.z]; } if (A.rep <= 0) aGo(...A.last); const done = aMove(dt);
      A.call -= dt; if (A.call < 0) { A.call = 1.6 + Math.random() * 2; aSay(Math.random() < .5 ? 'raptor_bark' : 'raptor_growl', { vol: 1 }); A.jawT = .6; }
      if (d < 1.35 && see && !P.lock && !(A.stun > 0)) return startKill(G.why || 'chase');
      if (P.lock && P.hidT < 1.1 && A.lost < 2.2) { G.why = 'locker'; if (d < 1.7) return startKill('locker'); aGo(P.lock.x + Math.cos(P.lock.yaw), P.lock.z + Math.sin(P.lock.yaw)); A.last = [P.lock.x + Math.cos(P.lock.yaw), P.lock.z + Math.sin(P.lock.yaw)]; A.lost = 1; }
      else if (A.st === 'chase' && (A.lost > 3.6 || done && A.lost > 1.2)) { aSet('search'); A.checks = pickChecks(); A.cur = null; A.go = false; A.sniff = 0; A.aware = .5; } break;
    }
    case 'script': A.want = A.sspd || 3; if (aMove(dt) || A.t > 9) { const f = A.onEnd; aSet(A.next || 'patrol'); A.path = null; if (f) { A.onEnd = null; f(); } } break;
    case 'kill': break;
  }
}
function pickChecks() { const n = P.hides > 2 ? 3 : 2, l = D.lockers.map((k, i) => (k.id = i, k)).filter(k => hyp(k.x - A.x, k.z - A.z) < 13).sort((a, b) => hyp(a.x - A.x, a.z - A.z) - hyp(b.x - A.x, b.z - A.z)); return l.filter((k, i) => i < n && (i === 0 || Math.random() < .7)); }
function hideCheck(dt, mine) {
  if (P.hold && P.breath > 0) A.sus = Math.max(0, A.sus - dt * .25); else A.sus += dt * (mine ? .55 : .22); if (P.gasp > 0) A.sus += dt * 1.6; if (P.light) A.sus += dt * .8;
  if (A.sus > .55 && !A.warn) { A.warn = true; aSay('raptor_growl', { vol: 1.1 }); A.jawT = .8; } if (A.sus > 1) { A.sus = 0; startKill('breath'); }
}
function animRaptor(dt) {
  if (A.st === 'off') { A.sk.hide = true; return; } A.sk.hide = false; const g = A.g, run = smooth(2.4, 4.6, A.spd), st = lerp(g.stride[0], g.stride[1], run); A.ph += A.spd * dt / st;
  const h = Math.floor(A.ph * 2); if (h !== A.stepP && A.spd > .3) { A.stepP = h; const d = pd(A.x, A.z); aSay('raptor_step', { vol: .45 + run * .6, ref: 3.2 }); if (d < 6) G.shake = Math.max(G.shake, .05 + run * .12 * (1 - d / 6)); }
  A.jawT -= dt; A.jaw = damp(A.jaw, A.st === 'kill' ? A.jawK : A.jawT > 0 ? .55 : A.st === 'chase' ? .28 : .06 + .04 * Math.sin(G.t * 2), 11, dt); A.crouch = damp(A.crouch, A.crouchT || 0, 3, dt); if (A.st !== 'search') A.hp = damp(A.hp, 0, 3, dt);
  let hy = A.hyT || 0; if ((A.see || A.st === 'stare' || A.st === 'chase') && A.last) hy = clamp(angDiff(A.yaw, Math.atan2(A.last[1] - A.z, A.last[0] - A.x)), -1.1, 1.1); A.hy = damp(A.hy, hy, 5, dt); A.tw = (A.tw || 0) - dt; if (A.tw < 0) { A.tw = 1 + Math.random() * 4; A.tilt = Math.random() < .4 ? (Math.random() - .5) * .9 : 0; } A.tl = damp(A.tl || 0, A.st === 'kill' ? 0 : A.tilt || 0, 9, dt);
  A.rig.animate({ phase: A.ph, move: smooth(.1, .9, A.spd), run, t: G.t, hy: A.hy, hp: A.hp, jaw: A.jaw, crouch: A.crouch, tail: Math.sin(G.t * .6) * .1, tilt: A.tl, arm: A.st === 'kill' ? .9 : run * .25, neck: A.neck, br: 2.4, lean: A.lean || 0 });
  if (A.st === 'kill' && A.aim && G.st === 'kill') { const m = A.rig.point(6, A.mouth), q = Math.cos(A.yaw), w = Math.sin(A.yaw); A.x = A.aim[0] - (q * m[0] - w * m[2]); A.z = A.aim[2] - (w * m[0] + q * m[2]); A.y = A.aim[1] - m[1]; } else A.y = 0;
  A.sk.m = M4.trs(A.x, A.y, A.z, A.yaw); A.sk.bones = A.rig.out; A.sk.c = [A.x, 1.2, A.z]; const l = Level.light(A.x, A.z), e = R.env; A.sk.amb = [l[0] * l[0] * .9 * e.emg + l[3] * l[3] * e.fluor[0], l[1] * l[1] * .9 * e.emg + l[3] * l[3] * e.fluor[1], l[2] * l[2] * .9 * e.emg + l[3] * l[3] * e.fluor[2], 0];
  /* pantulan mata: menyala saat senter mengenainya */
  A.eyeW = []; const L = R.light, f = [Math.cos(A.yaw), Math.sin(A.yaw)]; let shine = 0;
  for (const q of A.eyes) { const p = A.rig.point(6, q), m = A.sk.m, w = [m[0] * p[0] + m[8] * p[2] + m[12], p[1] + m[13], m[2] * p[0] + m[10] * p[2] + m[14]]; const v = [w[0] - L.p[0], w[1] - L.p[1], w[2] - L.p[2]], l2 = Math.hypot(...v), c = (v[0] * L.d[0] + v[1] * L.d[1] + v[2] * L.d[2]) / l2, fc = -(f[0] * v[0] + f[1] * v[2]) / l2; const s = smooth(.86, .97, c) * smooth(-.1, .5, fc) * Math.min(L.c[0], 1.4); shine = Math.max(shine, s); A.eyeW.push([w, s, fc]); }
  A.sk.glow = .12 + shine * .9;
}

/* ---------- serangan ---------- */
function startKill(why) {
  if (G.st !== 'play' || A.st === 'kill') return; G.st = 'kill'; G.kt = 0; G.why = why; aSet('kill'); if (P.lock) { $('slat').style.display = 'none'; Snd.play('locker', { vol: 1 }); } Snd.duck(.9, .25); Snd.stopAmb && Snd.stopAmb();
  G.k = { yaw: P.yaw, pitch: P.pitch, a: Math.atan2(A.z - P.z, A.x - P.x) }; A.jawK = .15; A.spd = 0; $('hud').style.display = 'none';
}
function updKill(dt) {
  const k = G.k, t = G.kt += dt, c = P.lock ? P.lock.yaw : k.a; k.a = c; P.light = true; P.bat = Math.max(P.bat, .3); const e = P.lock ? [P.lock.x, P.lock.z] : [P.x, P.z];
  k.yaw += angDiff(k.yaw, c) * Math.min(1, dt * 13); k.pitch = damp(k.pitch, .06, 9, dt); P.yaw = k.yaw; P.pitch = k.pitch;
  const lunge = smooth(.42, .58, t), sh = t > .58 ? Math.sin(t * 43) : 0, ds = lerp(1.0, .27, lunge) + sh * .02; A.yaw = c + Math.PI + sh * .05; A.hyT = 0; A.hy = 0; A.tl = t > .58 ? Math.sin(t * 29) * .13 : .32 * (1 - lunge); A.neck = -.1; A.hp = lerp(-.05, -.02, lunge); A.crouch = .3; A.jawK = t < .4 ? .07 : .62 + sh * .06; A.lean = 0;
  A.aim = [e[0] + Math.cos(c) * ds, G.eye - lerp(.08, .02, lunge), e[1] + Math.sin(c) * ds];
  if (t > .40 && !k.s) { k.s = 1; Snd.play('raptor_screech', { vol: 1.5 }); Snd.play('sting', { vol: 1.2 }); G.shake = 1.3; } if (t > 1.02 && !k.b) { k.b = 1; Snd.play('door_hit', { vol: 1 }); Snd.play('whoosh', { vol: 1 }); R.post.red = .85; }
  R.post.glitch = t > .42 && t < .52 || t > 1.02 ? .28 * calm() : 0; R.post.fade = t > 1.18 ? 0 : 1; if (t > 2.6) { G.st = 'dead'; G.stats.deaths++; G.ease = G.stats.deaths > 1 ? .85 : 1; Input.unlock(); $('dTip').textContent = Sentuh.t(TIPS[G.why] || TIPS.noise); screen('dead'); Snd.tension(0); Snd.heart(60, 0); }
}

/* ============================ INTERAKSI ==================================== */
function moveDoor(d, to, slam) { if (d.moving) return; d.moving = true; d.to = to; d.spd = slam ? 7 : 1.7; Snd.play(slam ? 'door_slam' : 'door_open', { pos: [d.x, 1.3, d.z], ref: 3, vol: slam ? 1.1 : .7, reverb: .4 }); }
function items() {
  const o = [], add = (x, y, z, r, txt, f, hold) => { const dx = x - P.x, dy = y - G.eye, dz = z - P.z, d = Math.hypot(dx, dy, dz); if (d > r) return; const v = dirOf(P.yaw, P.pitch), c = (dx * v[0] + dy * v[1] + dz * v[2]) / d; if (c < .80 && d > .7) return; o.push({ s: c * 2 - d * .3, txt, f, hold, id: txt + (x | 0) + (z | 0) }); };
  for (const q of G.items) if (!q.got) add(q.x, q.y, q.z, 2.1, q.txt, () => take(q));
  for (const d of D.doors) if (!d.moving) add(d.x, 1.3, d.z, 2.4, d.open > .5 ? 'E  Tutup pintu' : 'E  Buka pintu', () => { moveDoor(d, d.open > .5 ? 0 : 1); noise(d.x, d.z, 5.5); });
  for (const l of D.lockers) add(l.x, 1.4, l.z, 2.1, 'E  Sembunyi', () => enterLocker(l)); const p = D.panel;
  if (P.fuses > 0) add(p.x, p.y, p.z, 2.3, `Tahan E  Pasang sekring (${P.placed}/4)`, () => { P.fuses--; P.placed++; Snd.play('metal_bang', { vol: .5, pos: [p.x, p.y, p.z] }); Snd.play('click', { vol: 1 }); noise(p.x, p.z, 6); if (P.placed === 4) { obj('Putar engkol generator'); sub('Sekring terakhir. Mesin ini akan terdengar sampai ke seluruh lantai.', 5); } hud(); }, 1.1);
  else if (P.placed < 4) add(p.x, p.y, p.z, 2.3, `Panel sekring  ${P.placed}/4`, () => { obj(`Cari sekring (${P.placed + P.fuses}/4)`); });
  const g = D.generator; if (P.placed === 4 && !G.power) add(g.x, 1, g.z, 2.7, 'Tahan E  Putar engkol', startPower, 5.5);
  const e = D.elevator; if (G.power && G.pt > 20 && !G.called) add(e.x, 1.3, e.z, 3.2, 'E  Panggil lift', callLift); return o.sort((a, b) => b.s - a.s)[0];
}
function take(q) {
  q.got = true; if (q.dyn) q.dyn.hide = true; Snd.play('pickup', { vol: .7 }); noise(P.x, P.z, 2.5);
  if (q.k === 'fuse') { P.fuses++; q.done = true; const n = P.fuses + P.placed; obj(n < 4 ? `Cari sekring (${n}/4)` : 'Bawa sekring ke ruang generator'); onFuse(n); } else if (q.k === 'bottle') { P.bottles = Math.min(2, P.bottles + 1); if (!G.tB) { G.tB = 1; sub('Botol kaca. Klik kiri untuk melempar dan memancingnya.', 4); } } else if (q.k === 'bat') { P.bat = Math.min(1, P.bat + .55); sub('Baterai senter terisi.', 2.5); }
  else { G.st = 'paper'; $('paper').firstElementChild.innerHTML = ''; $('paper').firstElementChild.textContent = NOTES[q.n]; const s = document.createElement('small'); s.textContent = Sentuh.t('E untuk menutup'); $('paper').firstElementChild.append(s); $('paper').classList.add('on'); G.read = (G.read || 0) + 1; } hud();
}
function hud() { $('inv').innerHTML = `Sekring ${P.fuses + P.placed}/4<br>Botol ${P.bottles}<br>Baterai ${Math.ceil(P.bat * 100)}%`; }
function enterLocker(l) { P.lock = l; P.lockT = 0; P.hidT = 0; P.hides++; P.lockYaw = P.yaw; P.from = [P.x, P.z]; A.sus = 0; A.warn = false; P.crouch = false; $('prompt').style.display = 'none'; Snd.play('locker', { vol: .8 }); noise(l.x, l.z, 4); if (!G.tL) { G.tL = 1; after(1, () => sub('Tahan Spasi untuk menahan napas saat ia mendekat. E untuk keluar.', 5)); } }
function leaveLocker() { const l = P.lock; P.lock = null; P.x = l.x + Math.cos(l.yaw) * .95; P.z = l.z + Math.sin(l.yaw) * .95; P.yaw = l.yaw + P.pk; $('slat').style.display = 'none'; Snd.play('locker', { vol: .6 }); noise(l.x, l.z, 4); }
function throwB() { if (P.bottles < 1 || P.lock) return; P.bottles--; hud(); const v = dirOf(P.yaw, P.pitch + .16); G.shots.push({ p: [P.x + v[0] * .4, G.eye - .1, P.z + v[2] * .4], v: [v[0] * 12, v[1] * 12 + 1, v[2] * 12], a: 0, dyn: G.bottleDyn }); G.bottleDyn.hide = false; Snd.play('throw', { vol: .6 }); }
function updShots(dt) {
  for (const s of G.shots) { s.v[1] -= 12 * dt; const n = [s.p[0] + s.v[0] * dt, s.p[1] + s.v[1] * dt, s.p[2] + s.v[2] * dt], c = Level.CELL; s.a += dt * 9; const h = Level.solid(Math.floor(n[0] / c), Math.floor(n[2] / c)) || !Level.los(s.p[0], s.p[2], n[0], n[2]) || n[1] < .06 || n[1] > Level.WALL;
    if (A.st !== 'off' && A.st !== 'script' && hyp(n[0] - A.x, n[2] - A.z) < .8 && n[1] < 2.1) { s.hitA = true; A.stun = 2.2; A.aware = 1.2; if (A.st !== 'chase' && A.st !== 'enrage') { A.st = 'chase'; A.t = 1; A.lost = 0; } A.last = [P.x, P.z]; aSay('raptor_bark', { vol: 1.2 }); }
    if (h || s.hitA) { s.dead = true; s.dyn.hide = true; Snd.play('glass', { pos: s.p, vol: 1.1, ref: 5, reverb: .5 }); if (!s.hitA) noise(s.p[0], s.p[2], 17, 'bait'); for (let i = 0; i < 14; i++) G.parts.push({ p: s.p.slice(), v: [(Math.random() - .5) * 3, Math.random() * 2.5, (Math.random() - .5) * 3], l: .7, s: .02, c: [.5, .7, .6], u: 0, g: 7 }); } else { s.p = n; s.dyn.m = M4.trs(n[0], n[1], n[2], s.a, 1); s.dyn.c = n; } } G.shots = G.shots.filter(s => !s.dead);
}

/* ============================ ALUR CERITA ================================== */
function onFuse(n) {
  if (n === 1) { after(1.2, () => { G.dark = 1.6; Snd.play('power_down', { vol: .6 }); }); after(3.4, () => { Snd.play('metal_bang', { pos: [D.raptorSpawn.x, 1, D.raptorSpawn.z], vol: 1.2, ref: 9, reverb: .8 }); sub('Ada yang keluar dari kandangnya.', 4); }); after(7, () => release()); }
  else if (n === 2) after(6, () => { if (A.st === 'patrol' || A.st === 'retreat') { A.menace *= .4; A.relief = 0; aSet('patrol'); A.path = null; A.wait = 0; } }); else if (n === 3) { Snd.duck(.97, 4); after(4.2, () => { if (A.st === 'off' || A.st === 'chase' || A.st === 'kill') return; let b = null, m = 0; for (const p of D.patrol) { const d = pd(p.x, p.z); if (d > m && d < 32) { m = d; b = p; } } if (b && pd(A.x, A.z) > 14) { A.x = b.x; A.z = b.z; } A.menace = 0; A.relief = 0; aSay('raptor_bark', { vol: 1.2, ref: 9 }); aSet('investigate'); aGo(P.x + Math.random() * 6 - 3, P.z + Math.random() * 6 - 3); }); } else if (n === 4) sub('Empat. Sekarang ke generator.', 4);
}
function release() {
  /* penampakan pertama: melintas di ujung lorong, bukan menyerang */
  let best = null, bs = 1e9; for (const p of D.patrol) { const d = pd(p.x, p.z); if (d < 8 || d > 24) continue; const s = Math.abs(d - 13) + (losP(p.x, p.z) ? 0 : 1.5); if (s < bs) { bs = s; best = p; } } best = best || D.raptorSpawn;
  A.x = best.x; A.z = best.z; aSet('script'); A.sspd = 4.2; let far = D.patrol[0], m = 0; for (const p of D.patrol) { const d = pd(p.x, p.z); if (d > m) { m = d; far = p; } } aGo(far.x, far.z); A.next = 'patrol'; A.relief = 22; A.call = 3; Snd.play('raptor_step', { pos: [A.x, 0, A.z], ref: 6, vol: 1 }); after(1.1, () => aSay('raptor_call', { vol: 1.2, ref: 7 }));
}
function startPower() {
  G.power = 1; G.pt = 0; Snd.play('generator_start', { pos: [D.generator.x, 1, D.generator.z], vol: 1.2, ref: 6 }); sub('Mesin perlu dua puluh detik. Ia pasti mendengarnya.', 5); obj('Bertahan sampai mesin panas', 18); after(20, () => { G.lGen = Snd.loop('generator', { pos: [D.generator.x, 1, D.generator.z], vol: .9, ref: 5, reverb: .3 }); G.lAl = Snd.loop('alarm', { vol: .28 }); G.alarm = true; sub('Daya kembali. Lari ke lift.', 4); obj('Lari ke lift di lobi', 30); });
  after(5, () => noise(D.generator.x, D.generator.z, 90)); after(25, () => { if (!G.called) rage(); });
}
/* babak akhir: ia datang dari sisi terjauh, terdengar dulu, lalu mendobrak pintu */
function rage() {
  if (G.st !== 'play' || A.st === 'chase' && losP(A.x, A.z)) return; let b = null, m = 1e9; for (const p of D.patrol) { const d = pd(p.x, p.z); if (d < 22 || losP(p.x, p.z)) continue; const q = findPath(p.x, p.z, P.x, P.z); if (q && Math.abs(q.len - 50) < m) { m = Math.abs(q.len - 50); b = p; } }
  if (b && !(losP(A.x, A.z) && pd(A.x, A.z) < 20)) { A.x = b.x; A.z = b.z; } A.last = [P.x, P.z]; A.path = null; A.menace = 0; A.aware = .3; G.why = 'chase'; aSet('enrage'); A.t = 0; A.rep = 0; aSay('raptor_screech', { vol: 1.4, ref: 12 });
}
function callLift() { G.called = 1; G.lt = 0; Snd.play('ui', { vol: 1 }); G.lLift = Snd.loop('elevator', { pos: [D.elevator.x, 3, D.elevator.z], vol: .8, ref: 4 }); obj('Tutup pintu lobi. Lift tiba sebentar lagi', 11); rage(); }
function updStory(dt) {
  if (G.power) G.pt += dt; if (G.called) {
    const o = G.lt; G.lt += dt; 
    if (G.lt > 11 && G.elev < 1 && !G.shut) { if (!G.ding) { G.ding = 1; Snd.play('ui', { vol: 1.2 }); Snd.play('door_open', { pos: [D.elevator.x, 1.3, D.elevator.z], vol: 1 }); sub('Masuk.', 2); } G.elev = Math.min(1, G.elev + dt * .8); Level.setElevator(G.elev); }
    const e = D.elevator, inside = e.inside ? P.x > e.inside[0] && P.x < e.inside[2] && P.z > e.inside[1] && P.z < e.inside[3] : pd(e.x, e.z) < 1; if (G.elev > .9 && inside && !G.shut) { G.shut = 1; G.st = 'lift'; G.et = 0; $('hud').style.display = 'none'; $('prompt').style.display = 'none'; Snd.play('door_open', { vol: 1 }); }
  }
}
/* akhir: pintu menutup, raptor menerjang celahnya */
function updLift(dt) {
  const e = D.elevator, t = G.et += dt; const out = e.yaw; P.yaw += angDiff(P.yaw, out) * Math.min(1, dt * 5); P.pitch = damp(P.pitch, 0, 4, dt); const c = e.center || [e.x, e.z]; P.x = damp(P.x, c[0], 3, dt); P.z = damp(P.z, c[1], 3, dt); G.elev = clamp(1 - (t - .3) * .42, 0, 1); if (t > 2 && t < 2.7) G.elev = Math.max(G.elev, .32); else if (t >= 2.7) G.elev = clamp(.32 - (t - 2.7) * 1.1, 0, 1); Level.setElevator(G.elev);
  if (t < 3.1) { A.st = 'kill'; const ds = t < 1.5 ? lerp(11, 2.7, smooth(.2, 1.5, t)) : lerp(2.7, 2.36, smooth(1.7, 1.9, t)) + (t > 2.35 ? (t - 2.35) * 3.2 : 0); A.x = P.x + Math.cos(out) * ds; A.z = P.z + Math.sin(out) * ds; A.yaw = out + Math.PI; A.spd = t < 1.5 ? 5 : 0; A.hy = 0; A.neck = -.2; A.hp = -.08; A.tl = t > 1.7 ? Math.sin(t * 27) * .12 : 0; A.jawK = t > 1.6 ? .62 : .2; if (t > 1.75 && !G.lk) { G.lk = 1; Snd.play('raptor_screech', { vol: 1.4 }); Snd.play('metal_bang', { vol: 1.2 }); G.shake = 1.1; } } else { A.st = 'off'; }
  if (t > 3.3 && !G.lq) { G.lq = 1; Snd.play('door_slam', { vol: .8 }); for (const l of [G.lAl, G.lGen]) l && l.stop && l.stop(1.5); Snd.duck(.8, 6); G.alarm = false; } if (t > 7.5 && !G.lr) { G.lr = 1; Snd.play('raptor_step', { vol: .9, pos: [P.x, 3.5, P.z] }); } if (t > 8.6 && G.lr === 1) { G.lr = 2; Snd.play('raptor_step', { vol: 1, pos: [P.x + .3, 3.5, P.z] }); Snd.play('creak', { vol: .8 }); G.shake = .3; } if (t > 8.9) P.pitch = damp(P.pitch, .9, 9, dt); if (t > 10.6 && G.lr === 2) { G.lr = 3; Snd.play('raptor_call', { vol: 1.3 }); }
  if (t > 11.8) { R.post.fade = 0; if (!G.lz) { G.lz = 1; Snd.play('raptor_screech', { vol: 1.2 }); } } if (t > 14) { G.st = 'win'; Input.unlock(); Snd.tension(0); if (G.lLift && G.lLift.stop) G.lLift.stop(.4); $('wH').textContent = 'LIFT SAMPAI DI ATAS'; const m = Math.floor(G.stats.time / 60), s = String(Math.floor(G.stats.time % 60)).padStart(2, '0'); $('wT').textContent = `Tim penyelamat membuka pintunya pukul 05.40. Waktu bertahan ${m}.${s}, ditemukan ${G.stats.deaths} kali, ${G.read || 0} dari ${NOTES.length} catatan terbaca. Catatan terakhir benar: selalu ada dua.`; screen('win'); }
}
/* kejadian kecil tak terduga; hanya saat raptor jauh */
function updAmbient(dt) {
  G.amb -= dt; if (G.amb > 0) return; G.amb = 12 + Math.random() * 33; if (A.st === 'chase' || A.st === 'enrage' || pd(A.x, A.z) < 11 && A.st !== 'off') return; const a = P.yaw + Math.PI + (Math.random() - .5) * 1.8, near = (d) => [P.x + Math.cos(a) * d, 1.4, P.z + Math.sin(a) * d]; let k; do k = Math.random() * 7 | 0; while (k === G.la); G.la = k;
  if (k === 0) Snd.play('metal_bang', { pos: near(14), vol: .7, ref: 5, muffle: .6, reverb: .8 }); else if (k === 1) Snd.play('creak', { pos: near(6), vol: .6, reverb: .5 }); else if (k === 2) Snd.play('creak', { pos: near(11), vol: .7, ref: 4, muffle: .4, reverb: .8 }); else if (k === 3) { G.dark = .5 + Math.random(); } else if (k === 4) Snd.play('drip', { pos: near(3), vol: .8, reverb: .7 }); else if (k === 5) Snd.play('metal_bang', { pos: near(20), vol: .5, ref: 7, muffle: .8, reverb: 1 }); else if ((G.quiet = (G.quiet || 0) + 1) <= 3) Snd.duck(.95, 4);
}

/* ============================ PEMAIN TIAP FRAME ============================= */
function updPlayer(dt) {
  const k = Input.k, h = Input.hit; P.hidT += dt; if (P.gasp > 0) P.gasp -= dt; P.hold = !!k.Space && P.breath > 0 && !P.wind2; if (P.hold) { P.breath -= dt / 8.5; if (P.breath <= 0) { P.wind2 = 1; P.gasp = 1.3; Snd.play('gasp', { vol: .9 }); noise(P.x, P.z, 7); } } else { P.breath = Math.min(1, P.breath + dt / 5); if (P.breath > .45) P.wind2 = 0; }
  if (h.KeyF) { P.light = !P.light; Snd.play('click', { vol: .6 }); } if (P.light) { const b = P.bat; P.bat = Math.max(0, P.bat - dt / 460); if (Math.ceil(b * 100) !== Math.ceil(P.bat * 100)) hud(); }
  const s = .0021 * CFG.s; if (P.lock) {
    P.lockT += dt; const l = P.lock, q = smooth(0, .45, P.lockT); P.pk = clamp((P.pk || 0) + Input.dx * s, -.75, .75); P.pitch = clamp(P.pitch - Input.dy * s, -.45, .4); if (P.lockT < .1) P.pk = 0; P.yaw = P.lockT < .5 ? P.yaw + angDiff(P.yaw, l.yaw) * Math.min(1, dt * 12) : l.yaw + P.pk; P.x = lerp(P.from[0], l.x, q); P.z = lerp(P.from[1], l.z, q); P.h = damp(P.h, E - .05, 8, dt); if (P.lockT > .3) { $('slat').style.display = 'block'; if (P.lockT < .5) P.light = false; } if (h.KeyE && P.lockT > .6) leaveLocker(); return;
  }
  P.yaw += Input.dx * s; P.pitch = clamp(P.pitch - Input.dy * s, -1.35, 1.35); if (h.KeyC || h.ControlLeft) P.crouch = !P.crouch; let mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), mz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0); const l = hyp(mx, mz); if (l > 1) { mx /= l; mz /= l; }
  const run = (k.ShiftLeft || k.ShiftRight) && mz > 0 && !P.wind; if (run) P.crouch = false; const sp = (P.crouch ? 1.35 : run ? 4.75 : 2.55) * (mz < 0 ? .75 : 1); if (run && l) { P.sta -= dt / 7; if (P.sta <= 0) { P.wind = true; P.sta = 0; Snd.play('breath_scared', { vol: .7 }); } } else { P.sta = Math.min(1, P.sta + dt / (l ? 9 : 6)); if (P.sta > .35) P.wind = false; }
  const c = Math.cos(P.yaw), n = Math.sin(P.yaw), tx = (c * mz - n * mx) * sp, tz = (n * mz + c * mx) * sp; P.vx = damp(P.vx, tx, 11, dt); P.vz = damp(P.vz, tz, 11, dt); const q = blocked(P.x + P.vx * dt, P.z + P.vz * dt, RAD), mvd = hyp(q[0] - P.x, q[1] - P.z); P.x = q[0]; P.z = q[1]; P.still = mvd < .002 ? P.still + dt : 0;
  P.h = damp(P.h, P.crouch ? CR : E, 9, dt); P.bob += mvd * (P.crouch ? 2.1 : run ? 1.75 : 2.05); P.lean = damp(P.lean, mx * -.012, 6, dt); P.stepAcc += mvd; const sl = P.crouch ? 1.1 : run ? 1.55 : 1.2; if (P.stepAcc > sl) { P.stepAcc = 0; const fl = Level.floorAt ? Level.floorAt(P.x, P.z) : 'step_hard'; Snd.play(fl, { vol: P.crouch ? .12 : run ? .75 : .38, reverb: .2 }); noise(P.x, P.z, P.crouch ? 1.4 : run ? 12.5 : 4.6, 'step'); }
  if (h.Mouse0) throwB(); const it = items(), pr = $('prompt'); if (it) { pr.style.display = 'block'; pr.firstElementChild.textContent = Sentuh.t(it.txt); if (it.hold) { if (k.KeyE && G.hid === it.id) { G.hv += dt; if (it.txt.includes('engkol') && (G.crk = (G.crk || 0) - dt) < 0) { G.crk = .7; Snd.play('creak', { vol: .8 }); noise(P.x, P.z, 9); } } else { G.hv = 0; G.hid = it.id; } pr.lastElementChild.style.width = clamp(G.hv / it.hold, 0, 1) * 100 + '%'; if (G.hv > it.hold) { G.hv = 0; it.f(); } } else { pr.lastElementChild.style.width = 0; if (h.KeyE) it.f(); } } else { pr.style.display = 'none'; G.hv = 0; }
}
function updRoom() {
  const c = Level.CELL, cx = Math.floor(P.x / c), cz = Math.floor(P.z / c); for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if (!Level.solid(cx + i, cz + j) && losP((cx + i + .5) * c, (cz + j + .5) * c)) G.seen.add((cz + j) * Level.W + cx + i);
  const r = D.rooms.find(q => P.x >= q.x0 && P.x <= q.x1 && P.z >= q.z0 && P.z <= q.z1), n = r ? r.name : ''; if (n !== P.room) { P.room = n; if (n) { $('room').textContent = n; $('room').style.opacity = 1; clearTimeout(G.rt); G.rt = setTimeout(() => $('room').style.opacity = 0, 3500); } }
}
function drawMap() {
  const m = $('map'), x = m.getContext('2d'), W = Level.W, s = Math.min(m.width / W, m.height / Level.H); x.clearRect(0, 0, m.width, m.height); for (const k of G.seen) { x.fillStyle = '#26332a'; x.fillRect((k % W) * s, (k / W | 0) * s, s + .5, s + .5); } for (const d of D.doors) if (G.seen.has(d.cz * W + d.cx)) { x.fillStyle = '#7a5b2a'; x.fillRect(d.cx * s + 3, d.cz * s + 3, s - 6, s - 6); }
  x.textAlign = 'center'; x.font = '13px Courier New'; x.fillStyle = '#93a596'; const cl = Level.CELL; for (const q of D.rooms) { const r = { name: q.name, x0: q.x0 / cl, x1: q.x1 / cl - 1, z0: q.z0 / cl, z1: q.z1 / cl - 1 }; let n = 0; for (let j = r.z0; j <= r.z1; j++) for (let i = r.x0; i <= r.x1; i++) if (G.seen.has(j * W + i)) n++; if (n > 1) x.fillText(r.name, (r.x0 + r.x1 + 1) / 2 * s, (r.z0 + r.z1 + 1) / 2 * s); } x.save(); x.translate(P.x / Level.CELL * s, P.z / Level.CELL * s); x.rotate(P.yaw); x.fillStyle = '#d8372b'; x.beginPath(); x.moveTo(9, 0); x.lineTo(-6, 6); x.lineTo(-6, -6); x.fill(); x.restore();
}

/* ============================ SUASANA & GAMBAR ============================== */
function updMood(dt) {
  const d = A.st === 'off' ? 99 : pd(A.x, A.z), hunt = A.st === 'chase' || A.st === 'enrage'; let f = smooth(17, 2, d) * .65 + (A.see ? .25 : 0) + (hunt ? .55 * smooth(30, 8, d) : 0) + (P.lock && d < 5 ? .3 : 0); if (G.st === 'kill') f = 1; if (A.st === 'off') f = .06; f = clamp(f, 0, 1); G.fear = damp(G.fear, f, f > G.fear ? 2.6 : .28, dt);
  Snd.tension(clamp(G.fear * .9 + P.placed * .03, 0, 1)); Snd.heart(62 + G.fear * 88, smooth(.18, .85, G.fear) * .85); G.brt = (G.brt || 0) - dt; if (G.brt < 0 && !P.hold && G.st === 'play') { const sc = G.fear > .45 || P.wind; G.brt = sc ? 1.35 : 3.8; Snd.play(sc ? 'breath_scared' : 'breath_calm', { vol: sc ? .4 : .14 }); }
  /* lampu */ if (G.dark > 0) G.dark -= dt; const T = G.t, fl = calm(), buzz = (N.vn(T * 7, 3, 256) > .82 ? .35 : 1), base = G.power && G.pt > 20 ? 1.2 : .5; G.fl = damp(G.fl || 0, G.dark > 0 ? .0 : base * lerp(1, buzz, fl), 25, dt); R.env.fluor = [G.fl * 1.3, G.fl * 1.5, G.fl * 1.42]; R.env.emg = (G.alarm ? lerp(.75, .35 + 1.5 * Math.pow(.5 + .5 * Math.sin(T * 4.2), 2), fl) : .85 + .15 * Math.sin(T * 1.3)) * (G.dark > 0 ? .25 : 1);
  /* senter meredup bila raptor dekat */ let li = P.light && P.bat > 0 ? 1 : 0; if (P.bat < .15) li *= .55 + .45 * (N.vn(T * 7, 1, 256) > .4 ? 1 : 0); if (d < 8 && li) li *= 1 - fl * .75 * smooth(8, 2, d) * (N.vn(T * 7, 9, 256) > .68 ? 1 : 0); if (P.lock || G.st === 'kill') li = G.st === 'kill' ? 1 : li; G.li = damp(G.li || 0, li, 30, dt);
  const v = dirOf(P.yaw, P.pitch), rx = -Math.sin(P.yaw), rz = Math.cos(P.yaw), L = R.light; G.lyaw = (G.lyaw === undefined ? P.yaw : G.lyaw) + angDiff(G.lyaw === undefined ? P.yaw : G.lyaw, P.yaw) * Math.min(1, dt * 14); G.lpit = damp(G.lpit === undefined ? P.pitch : G.lpit, P.pitch, 14, dt);
  L.p = [P.x + rx * .20 + v[0] * .08, G.eye - .2, P.z + rz * .20 + v[2] * .08]; const sw = Math.sin(P.bob * 1.6) * .012; L.d = dirOf(G.lyaw + sw - .02, G.lpit + .02 + Math.abs(sw) * .6); L.c = [3.3 * G.li, 3.1 * G.li, 2.65 * G.li]; L.cone = [.83, .955]; L.beam = .012; R.env.fogD = .035; R.env.fog = [.004, .005, .006]; R.env.amb = [.011, .0135, .016]; R.post.exp = 1.2 * CFG.b; if (G.st !== 'kill') { R.post.red = damp(R.post.red, 0, 3, dt); R.post.glitch = damp(R.post.glitch, 0, 6, dt); } R.post.vig = .8 + G.fear * .5 + (P.hold ? (1 - P.breath) * .7 : 0); R.post.grain = .05 + G.fear * .035;
  const KP = R.pl[0]; if (G.st === 'kill') { KP.p = [P.x + v[0] * .1, G.eye - .42, P.z + v[2] * .1]; KP.r = 1.7; KP.c = [1.7, 1.4, 1.1]; L.p = [P.x, G.eye + .05, P.z]; L.d = v; R.post.vig = .7; R.post.grain = .05; } else KP.c = [0, 0, 0]; const K2 = R.pl[1]; if (P.lock && G.st === 'play' && d < 9) { const u = (P.x - A.x) / Math.max(d, .1), q = (P.z - A.z) / Math.max(d, .1); K2.p = [A.x + u * 1.5 - q * .8, 2.4, A.z + q * 1.5 + u * .8]; K2.r = 3.4; K2.c = [.75, .62, .5]; } else K2.c = [0, 0, 0];
  if (subT > 0 && (subT -= dt) <= 0) $('sub').style.opacity = 0; if (objT > 0 && (objT -= dt) <= 0) $('obj').style.opacity = 0; const st = $('sta'), ho = P.hold || P.breath < .98, val = ho ? P.breath : P.sta; st.style.opacity = ho || P.sta < .98 ? 1 : 0; st.style.transform = `scaleX(${val.toFixed(3)})`; st.style.background = ho ? 'rgba(140,175,190,.8)' : 'rgba(190,190,180,.7)';
}
function particles(dt) {
  if (!G.dust) { G.dust = []; for (let i = 0; i < 70; i++) G.dust.push([Math.random() * 8 - 4, Math.random() * 2.6 + .1, Math.random() * 8 - 4, Math.random() * TAU]); } const L = R.light, nmax = R.level < 2 ? 25 : 70;
  for (let i = 0; i < nmax; i++) { const q = G.dust[i], x = ((q[0] - P.x) % 8 + 12) % 8 - 4 + P.x, z = ((q[2] - P.z) % 8 + 12) % 8 - 4 + P.z, y = q[1] + Math.sin(G.t * .3 + q[3]) * .15; q[0] += dt * .06 * Math.sin(q[3]); const v = [x - L.p[0], y - L.p[1], z - L.p[2]], l = Math.hypot(...v) || 1, c = (v[0] * L.d[0] + v[1] * L.d[1] + v[2] * L.d[2]) / l, a = smooth(.85, .97, c) * G.li * .28 / (1 + l * .3) * smooth(.3, .9, l); if (a > .01) R.sprite([x, y, z], .006 + .004 * Math.sin(q[3]), 0, [1, .95, .85], a); }
  for (const p of G.parts) { p.l -= dt; p.v[1] -= p.g * dt; for (let i = 0; i < 3; i++) p.p[i] += p.v[i] * dt; if (p.p[1] < .02) { p.p[1] = .02; p.v = [0, 0, 0]; } R.sprite(p.p, p.s, p.u, p.c, clamp(p.l * 2, 0, 1) * .6); } G.parts = G.parts.filter(p => p.l > 0);
  if (A.st !== 'off' && A.eyeW) for (const [w, s, fc] of A.eyeW) { const d = Math.hypot(w[0] - P.x, w[1] - G.eye, w[2] - P.z), b = Math.max(s, .10 * smooth(-.1, .4, fc)); if (b > .02 && losP(A.x, A.z)) R.sprite(w, (.018 + .05 * b) * smooth(-.3, 2.2, d) + d * .0022 * b, 0, [1, .55, .16], b * .85); }
  if (P.lock || G.fear > .5) return;
}
function camera() {
  const m = G.bobAmt = damp(G.bobAmt || 0, P.lock ? 0 : 1, 6, G.dt), s = G.shake * G.shake * calm(), T = G.t, br = Math.sin(T * (1.4 + G.fear * 3)) * (.006 + G.fear * .008), trem = G.fear > .5 ? (N.vn(T * 9, 5, 256) - .5) * .008 * G.fear : 0; G.eye = P.h + Math.sin(P.bob * 3.1) * .028 * m + br;
  return { p: [P.x + (N.vn(T * 23, 1, 256) - .5) * s * .25, G.eye + (N.vn(T * 25, 2, 256) - .5) * s * .25, P.z + (N.vn(T * 21, 3, 256) - .5) * s * .25], yaw: P.yaw + trem + (N.vn(T * 19, 4, 256) - .5) * s * .12, pitch: P.pitch + trem * .7 + (N.vn(T * 18, 6, 256) - .5) * s * .12, roll: P.lean + Math.sin(P.bob * 1.55) * .004 + (N.vn(T * 17, 7, 256) - .5) * s * .15, fov: 1.16 + G.fear * .05 + (G.st === 'kill' ? -.34 * smooth(.3, .6, G.kt) : 0) };
}
function draw(cam, fx) { if (Level.cull) { Level.cull(cam.p[0], cam.p[2]); for (const i of G.items) i.dyn.hide = i.got || !Level.visible(i.x, i.z); } R.eye = cam.p; R.shadowPass(); const f = cam.f || dirOf(cam.yaw, cam.pitch), V = M4.view(cam.p, f, 0); R.camR = [V[0], V[4], V[8]]; R.camU = [V[1], V[5], V[9]]; if (fx) fx(); R.scene(cam, 0, 0, R.w, R.h); R.finish(); }
function titleFrame(dt) {
  /* judul: raptor berdiri dalam gelap, senter sesekali menyala */
  const p = G.tp || (G.tp = titleSpot()), t = G.t; A.st = 'script'; A.x = p.x + Math.cos(p.yaw) * 3.1 - Math.sin(p.yaw) * .95; A.z = p.z + Math.sin(p.yaw) * 3.1 + Math.cos(p.yaw) * .95; A.yaw = p.yaw + Math.PI + .22; A.spd = 0; A.last = [p.x, p.z]; A.hyT = .12 + Math.sin(t * .4) * .14; A.see = false; A.jawT = (t % 9) > 7.4 ? .3 : 0; A.crouchT = .12; animRaptor(dt);
  const on = (t % 7.3) > 6.9 || (t % 11) < .25 ? .15 : 1, L = R.light; L.p = [p.x + Math.cos(p.yaw + 1.3) * .6, 1.1, p.z + Math.sin(p.yaw + 1.3) * .6]; const q = [A.x - L.p[0] + .1, 1.55 - L.p[1], A.z - L.p[2]]; L.d = norm3(q); const w = lerp(1, on, calm()); L.c = [2.7 * w, 2.4 * w, 2 * w]; R.env.fluor = [.05, .06, .06]; R.env.emg = .8; R.env.amb = [.008, .01, .012]; R.env.fog = [.004, .005, .006]; R.env.fogD = .05; R.post.red = 0; R.post.fade = damp(R.post.fade, 1, 1.5, dt); R.post.vig = 1; R.post.exp = 1.2 * CFG.b; R.post.glitch = 0;
  draw({ p: [p.x, 1.5, p.z], yaw: p.yaw - .04 + Math.sin(t * .23) * .02, pitch: .07, fov: .82 }, () => { for (const [e, s, fc] of A.eyeW) R.sprite(e, .02 + .035 * s, 0, [1, .55, .16], .15 + s * .5); });
}
function titleSpot() { let b = null, bs = -1; for (const p of D.patrol) for (let i = 0; i < 8; i++) { const y = i * Math.PI / 4; let n = 0; while (n < 14 && Level.los(p.x, p.z, p.x + Math.cos(y) * (n + 1), p.z + Math.sin(y) * (n + 1))) n++; const q = blocked(p.x + Math.cos(y) * 2.7, p.z + Math.sin(y) * 2.7, .6); if (!q[2] && n > bs) { bs = n; b = { x: p.x, z: p.z, yaw: y }; } } return b; }

/* ============================ SIKLUS ======================================= */
function setItems(keep) {
  const rnd = Math.random; if (!keep) {
    Level.reset(rnd); G.items = []; const mk = (k, txt, q, mesh, n) => { const o = { k, txt, x: q.x, y: q.y, z: q.z, n, dyn: { mesh, m: M4.trs(q.x, q.y, q.z, q.yaw === undefined ? rnd() * TAU : q.yaw), c: [q.x, q.y, q.z], r: .5, noShadow: true, mul: Level.light(q.x, q.z).map(v => Math.max(v, .1)) } }; G.items.push(o); return o; };
    /* 4 sekring di ruangan berbeda, tersebar jauh */ const sp = D.fuseSpots.slice().sort(() => rnd() - .5), pick = []; for (const s of sp) if (pick.length < 4 && !pick.some(p => p.room === s.room)) pick.push(s); for (const s of sp) if (pick.length < 4 && !pick.includes(s)) pick.push(s);
    for (const s of D.fuses && D.fuses.length === 4 ? D.fuses : pick) mk('fuse', 'E  Ambil sekring', s, Level.meshes.fuse); for (const s of D.bottles) mk('bottle', 'E  Ambil botol', s, Level.meshes.bottle); for (const s of D.batteries) mk('bat', 'E  Ambil baterai', s, Level.meshes.battery); D.notes.forEach((s, i) => mk('note', 'E  Baca catatan', s, Level.meshes.note, i));
  } R.dyn = D.doors.map(d => d.dyn).filter(Boolean).concat(D.elevator.dyn || [], G.items.map(i => i.dyn), [G.bottleDyn]);
}
function start(keep) {
  const o = P; for (const l of [G.lAl, G.lGen, G.lLift]) l && l.stop && l.stop(.2); setItems(keep); P = newPlayer(); Object.assign(G, { power: 0, pt: 0, called: 0, lt: 0, elev: 0, shut: 0, ding: 0, alarm: false, lk: 0, lq: 0, lr: 0, lz: 0, dark: 0, fear: 0, shake: 0, sched: [], shots: [], parts: [], amb: 14, hv: 0, noise: 0, lyaw: undefined, lpit: undefined, chases: 0, why: '' }); Level.setElevator(0); for (const d of D.doors) { d.moving = false; if (!keep) { d.open = 0; Level.setDoor(d, 0); } }
  const rig = A.rig, sk = A.sk, g = A.g, ey = A.eyes, mo = A.mouth; A = newRaptor(rig, sk); A.g = g; A.eyes = ey; A.mouth = mo; A.x = D.raptorSpawn.x; A.z = D.raptorSpawn.z; $('slat').style.display = 'none'; R.post.red = 0; R.post.glitch = 0; R.post.fade = 0; G.eye = E; screen(''); $('prompt').style.display = 'none';
  if (keep) { P.fuses = Math.min(4, o.fuses + o.placed); P.placed = 0; if (o.placed) { P.placed = o.placed; P.fuses = o.fuses; } P.bottles = Math.max(1, o.bottles); P.bat = Math.max(.5, o.bat); if (P.fuses + P.placed > 0) { aSet('patrol'); A.relief = 25; A.wait = 3; } G.fadeIn = 1.5; obj(P.placed === 4 ? 'Nyalakan generator' : `Cari sekring (${P.fuses + P.placed}/4)`); }
  else { G.stats = { deaths: 0, time: 0 }; G.seen = new Set(); G.read = 0; G.ease = 1; G.quiet = 0; G.tB = G.tL = 0; intro(); } G.st = 'play'; hud(); Input.lock(); Input.end();
  for (const l of G.loops || []) l && l.stop && l.stop(.5); G.loops = [Snd.loop('amb_lab', { vol: .5 }), Snd.loop('fluor_buzz', { vol: .5, pos: [D.spawn.x, 2.7, D.spawn.z], ref: 2 })];
}
function intro() { G.fadeIn = 6.5; G.intro = 6.5; Snd.play('power_down', { vol: .9 }); after(.8, () => sub('Teknisi malam. Panggilan darurat, lantai minus empat.', 3.4)); after(3.9, () => sub('Lift mati begitu kamu keluar. Tidak ada yang menjawab radio.', 4)); after(8.6, () => obj('Cari empat sekring untuk menghidupkan lift', 9)); after(10, () => Snd.play('raptor_call', { pos: [D.raptorSpawn.x, 1, D.raptorSpawn.z], vol: .9, ref: 9, muffle: .6, reverb: .9 })); }
function pause() { if (G.st !== 'play') return; G.st = 'pause'; G.pAt = performance.now(); Input.unlock(); Snd.suspend(); screen('pause'); }
function resume() { if (G.st !== 'pause') return; G.st = 'play'; Snd.resume(); screen(''); Input.lock(); Input.end(); }
function toTitle() { G.st = 'title'; $('slat').style.display = 'none'; for (const l of (G.loops || []).concat([G.lAl, G.lGen, G.lLift])) l && l.stop && l.stop(.3); Snd.resume(); Snd.tension(.12); Snd.heart(60, 0); screen('title'); G.sched = []; R.post.fade = 0; }
function step(dt) {
  G.t += dt; G.dt = dt; for (const s of G.sched) s.t -= dt; const due = G.sched.filter(s => s.t <= 0); G.sched = G.sched.filter(s => s.t > 0); for (const s of due) s.f(); G.shake = Math.max(0, G.shake - dt * 1.6); G.noise = Math.max(0, (G.noise || 0) - dt);
  for (const d of D.doors) if (d.moving) { const o = d.open, s = Math.sign(d.to - o); let n = o + s * d.spd * dt; if ((d.to - n) * s <= 0) { n = d.to; d.moving = false; } if (d.to < .5 && n < .75 && (Math.abs(P.x - d.x) < .75 && Math.abs(P.z - d.z) < .75 || A.st !== 'off' && hyp(A.x - d.x, A.z - d.z) < .9)) { d.to = 1; n = Math.max(o, .7); } Level.setDoor(d, n); d.open = n; }
  if (G.st === 'play') { G.stats.time += dt; if (G.fadeIn > 0) { G.fadeIn -= dt; R.post.fade = smooth(G.intro ? 4 : 1.5, 0, G.fadeIn); if (G.fadeIn <= 0) { G.intro = 0; R.post.fade = 1; } } updPlayer(dt); updRaptor(dt); if (G.st === 'play') { updShots(dt); updStory(dt); updAmbient(dt); } updRoom(); } else if (G.st === 'kill') updKill(dt); else if (G.st === 'lift') { updLift(dt); updRaptor(0); }
  animRaptor(dt); updMood(dt);
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame); const ms = now - last; last = now; if (G.st === 'load' || !D || G.dbg) return; const dt = Math.min(ms / 1000, .05); if (G.st !== 'pause') { R.autoTick(ms); R.time = G.t; } if (Input.hit.Tab) { G.mapOn = !G.mapOn; } $('map').style.display = G.mapOn && G.st === 'play' ? 'block' : 'none'; if (G.mapOn && G.st === 'play') drawMap();
  if (G.st === 'title') { G.t += dt; G.dt = dt; titleFrame(dt); } else if (G.st === 'play' || G.st === 'kill' || G.st === 'lift') { step(dt); const c = camera(); Snd.listener(c.p, dirOf(c.yaw, c.pitch)); draw(c, () => particles(dt)); } else if (G.st === 'paper') { if (Input.hit.KeyE || Input.hit.Mouse0 || Input.hit.Escape) { $('paper').classList.remove('on'); G.st = 'play'; } } Input.end();
}
/* ---------- muat ---------- */
async function boot() {
  try { R = G.R = new Renderer($('c'), false); } catch (e) { $('lt').textContent = String(e.message).startsWith('WEBGL') ? 'Browser ini tidak menyediakan WebGL. Perbarui browser atau aktifkan akselerasi perangkat keras.' : 'Kartu grafis menolak shader: ' + e.message; return; }
  Input.init($('c')); const t0 = performance.now(); let s = 0; for (let i = 0; i < 2e5; i++) s += N.vn(i * .37, i * .11, 64); const slow = performance.now() - t0 > 22 || (navigator.hardwareConcurrency || 4) <= 2, size = slow ? 256 : 512; G.slow = slow; if (slow && !R.soft) R.setLevel(2);
  const jobs = [() => R.makeSprites(), ...Level.jobs(R, size), () => { G.tex = skinTexture(R, size); }, () => { G.def = buildRaptor(slow ? 1.7 : 1.12); }, () => { if (!slow) G.lo = buildRaptor(2).skin.build(R.gl); }, () => { const d = G.def; A = newRaptor(new Rig(d.J, d.gait), { mesh: d.skin.build(R.gl), tex: G.tex, ts: d.ts, m: M4.id(), bones: null, lo: G.lo, glow: .2, wet: .9, r: d.r, c: [0, 0, 0], hide: true }); A.g = d.gait; A.eyes = d.eyes; A.mouth = d.mouth; R.skins = [A.sk]; G.def = null; }, ...Snd.jobs('raptor')];
  const msg = ['Menyalakan daya cadangan', 'Memeriksa kandang', 'Menghitung kandang yang terkunci', 'Satu kandang tidak menjawab']; for (let i = 0; i < jobs.length; i++) { jobs[i](); $('bar').firstElementChild.style.width = (i + 1) / jobs.length * 100 + '%'; $('lt').textContent = msg[Math.min(3, i / jobs.length * 4 | 0)]; await new Promise(r => setTimeout(r, 0)); }
  D = Level.data; G.bottleDyn = { mesh: Level.meshes.bottle, m: M4.id(), c: [0, 0, 0], r: .3, hide: true, noShadow: true, mul: [.4, .4, .4, .4] }; P = newPlayer(); G.eye = E; G.items = []; G.shots = []; G.parts = []; setItems(false); applyCfg(); G.ready = performance.now() - t0; toTitle(); requestAnimationFrame(t => { last = t; frame(t); });
}
function applyCfg() { Snd.volume(CFG.v); R.auto = CFG.q === 'auto'; if (!R.auto) R.setLevel(+CFG.q); else R.maxLevel = QL.length - 1; $('oQ').value = CFG.q; $('oV').value = CFG.v; $('oS').value = CFG.s; $('oB').value = CFG.b; $('oF').checked = CFG.f; saveCfg(); }
$('bPlay').onclick = () => { Snd.init(); start(false); }; $('bRes').onclick = resume; $('bQuit').onclick = toTitle; $('bRetry').onclick = () => start(true); $('bNew').onclick = $('bAgain').onclick = () => start(false); for (const b of document.querySelectorAll('[data-opt]')) b.onclick = () => $('opt').classList.add('on'); $('bOk').onclick = () => { $('opt').classList.remove('on'); applyCfg(); };
for (const [i, k] of [['oV', 'v'], ['oS', 's'], ['oB', 'b']]) $(i).oninput = e => { CFG[k] = +e.target.value; if (k === 'v') Snd.volume(CFG.v); }; $('oQ').onchange = e => { CFG.q = e.target.value; applyCfg(); }; $('oF').onchange = e => { CFG.f = e.target.checked; };
Input.onUnlock = pause; addEventListener('blur', pause); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }); addEventListener('keydown', e => { if (e.code === 'Escape') { if ($('opt').classList.contains('on')) return $('bOk').onclick(); if (G.st === 'play') pause(); else if (G.st === 'pause' && performance.now() - G.pAt > 350) resume(); } }); $('c').addEventListener('click', () => { if (G.st === 'play' && !Input.locked) Input.lock(); });
$('c').addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
boot();
