'use strict';
/* ============================================================================
   JANGAN PADAM
   Alur: judul -> sangkar jatuh -> 4 panel -> derek -> lori di lorong miring ->
   permukaan saat fajar. Lima Troodon berburu sebagai kawanan: satu memancing
   di depan, sisanya memutar. Posisi mereka tidak pernah dipalsukan.
   ========================================================================== */
const $ = (i) => document.getElementById(i), rand = (a, b) => a + Math.random() * (b - a), pickOf = (a) => a[Math.random() * a.length | 0];
const CFG = Object.assign({ q: 'auto', v: .6, s: 1, b: 1, f: false }, (() => { try { return JSON.parse(localStorage.jpadam || '{}'); } catch (e) { return {}; } })());
/* simpanan rusak tidak boleh menggagalkan permainan */
if (!/^(auto|[0-7])$/.test(CFG.q)) CFG.q = 'auto'; for (const [k, a, b, d] of [['v', 0, 1, .6], ['s', .2, 3, 1], ['b', .5, 2, 1]]) if (!(CFG[k] >= a && CFG[k] <= b)) CFG[k] = d;
const saveCfg = () => { try { localStorage.jpadam = JSON.stringify(CFG); } catch (e) { } };
const calm = () => CFG.f ? .3 : 1;
const NOTES = [
  'PAPAN MANDOR, LUBANG 9\n\nLampu kepala tidak boleh padam. Kalau padam, goyangkan sampai apinya hidup lagi, lalu diam sebentar dan dengarkan.\n\nMereka tidak masuk ke cahaya.\n\nJangan tanya siapa mereka.',
  'Karto melihat sepasang mata di ujung galeri, dan ia terus menyorotinya. Tidak ada yang salah dengan itu.\n\nYang mengambil Karto datang dari belakang.\n\nSejak hari itu kami berjalan berdua, punggung ketemu punggung.',
  'KODE PIPA\n\nSatu ketukan: bahaya.\nDua ketukan: minta air.\nTiga ketukan: kami masih hidup.\n\nKemarin regu Samin mengetuk tiga kali. Enam orang pergi menolong.\n\nRegu Samin sudah mati sejak Selasa.',
  'CATATAN JURU LISTRIK\n\nKabelnya putus lagi. Bekas gigitan, kecil dan rapi. Kalau satu sektor padam, naikkan lagi tuasnya di panel.\n\nBerdirilah di bawah bohlam kalau terluka. Tetapi jangan terlalu lama. Mereka memperhatikan di mana kita suka berdiri.',
  'SUAR MAGNESIUM, SISA 6 BATANG\n\nPertama kali kubakar, mereka lari sampai tidak terdengar. Kali kelima, mereka cuma mundur beberapa langkah dan menunggu apinya habis.\n\nLempar sekali, bakar di tangan sekali. Jangan biarkan mereka hafal.',
  'Yang besar tidak punya mata lagi. Kulitnya sudah menutup di situ. Cahaya tidak ada gunanya.\n\nKalau yang kecil-kecil mendadak pergi dan tanah bergetar, berdirilah diam. Jangan lari.\n\nIa mendengar pasir di bawah sepatumu.',
  'UNTUK SIAPA PUN YANG TURUN\n\nKami empat puluh satu orang. Perusahaan mengunci sangkar dari atas supaya mereka tidak ikut naik.\n\nMasih ada lori di lorong miring. Dereknya butuh keempat sektor. Suar terakhir kusimpan di dalam lori. Kalau yang besar mengaum, lemparkan ke mulutnya.\n\nTinggal aku dan satu lampu. Lampunya mulai kecil.'
];
const TIPS = {
  back: 'Yang mengambilmu datang dari belakang. Menolehlah setiap beberapa langkah.', dark: 'Lampumu padam atau redup saat mereka dekat. Tahan R untuk menyalakannya, lalu sorot sekelilingmu.',
  run: 'Lari membuat mereka mengejar dan membuat api lampumu goyah. Berjalanlah, dan menoleh.', hurt: 'Satu gigitan bisa kamu lalui, dua tidak. Berdirilah di bawah bohlam yang menyala sampai napasmu tenang.',
  induk: 'Ia tidak melihat. Ia mendengar. Berdiri diam sampai langkahnya hilang.', ride: 'Sorot yang paling dekat dengan lori. Suar yang dilempar menahan mereka beberapa detik.', mouth: 'Tunggu ia mengaum, arahkan pandangan ke mulutnya, lalu lempar suar.'
};
const G = window.G = { st: 'load', t: 0, dt: 0, fear: 0, shake: 0, sched: [], stats: { deaths: 0, time: 0 }, dbg: { stop: false, speed: 1, god: false }, li: 0, eye: 1.62, parts: [], fl: [], items: [] };
let R, D, P, T = [], I = null, Q = null, DIR = null, MEM = null, S = window.Snd || Snd;
const EYE = 1.62, LOW = .98, RAD = .3, CARB = 150;
const after = (s, f) => G.sched.push({ t: s, f });

/* ============================ KAPUR ======================================== */
/* huruf garis tunggal di kisi 4x6, digores seperti kapur di papan tambang */
const HURUF = { A: '0,6 2,0 4,6|.8,3.9 3.2,3.9', B: '0,0 0,6|0,0 2.6,0 3.6,1 3.4,2.4 2.4,3 0,3|2.4,3 4,3.7 4,5.2 2.8,6 0,6', C: '4,1 3,0 1.2,0 0,1.6 0,4.4 1.2,6 3,6 4,5', D: '0,0 0,6|0,0 2.2,0 4,1.8 4,4.2 2.2,6 0,6', E: '4,0 0,0 0,6 4,6|0,3 3,3', F: '4,0 0,0 0,6|0,3 3,3', G: '4,1 3,0 1.2,0 0,1.6 0,4.4 1.2,6 3,6 4,5 4,3.4 2.4,3.4', H: '0,0 0,6|4,0 4,6|0,3 4,3', I: '.6,0 .6,6', J: '4,0 4,4.6 3,6 1.2,6 0,4.8', K: '0,0 0,6|4,0 0,3.4|1.3,2.5 4,6', L: '0,0 0,6 4,6', M: '0,6 .3,0 2,3.6 3.7,0 4,6', N: '0,6 0,0 4,6 4,0', O: '2,0 .6,.7 0,2.4 0,3.8 .7,5.4 2,6 3.4,5.4 4,3.8 4,2.2 3.3,.6 2,0', P: '0,6 0,0 2.8,0 4,1 4,2.4 2.8,3.4 0,3.4', Q: '2,0 .6,.7 0,2.4 0,3.8 .7,5.4 2,6 3.4,5.4 4,3.8 4,2.2 3.3,.6 2,0|2.6,4.4 4.2,6.4', R: '0,6 0,0 2.8,0 4,1 4,2.4 2.8,3.4 0,3.4|2,3.4 4,6', S: '4,1 3,0 1,0 0,1.2 .6,2.6 3.4,3.4 4,4.8 3,6 1,6 0,5', T: '0,0 4,0|2,0 2,6', U: '0,0 0,4.6 1,6 3,6 4,4.6 4,0', V: '0,0 2,6 4,0', W: '0,0 .8,6 2,2.4 3.2,6 4,0', X: '0,0 4,6|4,0 0,6', Y: '0,0 2,3 4,0|2,3 2,6', Z: '0,0 4,0 0,6 4,6', 1: '.4,1.2 1.4,0 1.4,6', 2: '0,1.4 1,0 3,0 4,1.4 3.4,3 0,6 4,6', 3: '0,.6 1.4,0 3.4,.4 3.6,2 2,2.9 4,3.9 3.8,5.4 2,6 0,5.3', 4: '3,6 3,0 0,4.2 4,4.2', 9: '3.8,2.4 2,3.5 .3,2.6 .3,.8 2,0 3.8,1 3.8,3 2.4,6' };
function gores(x, pts, w, c, rnd) { // satu goresan kapur: butiran tak rata
  x.fillStyle = c; for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.max(1, hyp(bx - ax, by - ay)), n = Math.ceil(l * 1.5), nx = -(by - ay) / l, ny = (bx - ax) / l; for (let k = 0; k < n; k++) { const t = k / n, px = ax + (bx - ax) * t, py = ay + (by - ay) * t, wob = (N.vn(px * .06 + 9, py * .06 + 5, 64) - .5) * w * .5; for (let q = 0; q < 3; q++) { const o = (rnd() - .5) * w + wob; if (N.vn((px + nx * o) * .55, (py + ny * o) * .55, 256) < .3) continue; x.globalAlpha = .35 + rnd() * .5; x.fillRect(px + nx * o, py + ny * o, 1.1 + rnd(), 1.1 + rnd()); } } } x.globalAlpha = 1;
}
function kapur(x, s, X, Y, h, c, seed) { const u = h / 6, rnd = RNG(seed || 5); for (const ch of s) { if (ch === ' ') { X += u * 3.2; continue; } const d = HURUF[ch]; if (!d) continue; for (const l of d.split('|')) gores(x, l.split(' ').map(p => { const [a, b] = p.split(',').map(Number); return [X + a * u * .92 + (rnd() - .5) * u * .28, Y + b * u + (rnd() - .5) * u * .28]; }), h * .105, c || '#ddd6c4', rnd); X += u * (ch === 'I' ? 2 : ch === '1' ? 2.8 : 5.1); } return X; }
const lebar = (s, h) => { let w = 0; for (const ch of s) w += h / 6 * (ch === ' ' ? 3.2 : ch === 'I' ? 2 : ch === '1' ? 2.8 : 5.1); return w; };
function turus(x, n, X, Y, h, red) { const rnd = RNG(77), g = h * .3; for (let i = 0; i < n; i++) { const k = i % 5, b = (i / 5 | 0) * g * 5.6, c = red && i >= red ? '#c4391f' : '#cfc7b3'; if (k < 4) gores(x, [[X + b + k * g + rnd() * 2, Y + rnd() * 3], [X + b + k * g - 1 + rnd() * 3, Y + h - rnd() * 3]], h * .085, c, rnd); else gores(x, [[X + b - g * .7, Y + h * .72], [X + b + g * 3.7, Y + h * .24]], h * .085, c, rnd); } }
const lebarT = (n, h) => { const g = h * .3, k = (n - 1) % 5; return ((n - 1) / 5 | 0) * g * 5.6 + (k < 4 ? k : 3.7) * g; };
const ctx2 = (id) => { const c = $(id), x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); return x; };
function papan() {
  let x = ctx2('kT'); kapur(x, 'JANGAN', 6, 8, 66, '#ddd6c4', 3); kapur(x, 'PADAM', 6, 92, 66, '#f2b83c', 8); turus(x, 41, 8, 168, 20);
  for (const c of document.querySelectorAll('[data-k]')) kapur(c.getContext('2d'), c.dataset.k, 3, 5, c.height - 14, '#ddd6c4', 4);
}

/* ============================ TEKS ========================================= */
let subT = 0, objT = 0;
function sub(t, s) { $('sub').textContent = t; $('sub').style.opacity = 1; subT = s || 4; }
function obj(t, s) { if (t) $('obj').lastElementChild.textContent = t; $('obj').style.opacity = 1; objT = s || 8; $('turus').style.display = P.on ? 'block' : 'none'; if (P.on) turus(ctx2('turus'), P.on, 14, 6, 30); }
function screen(n) { for (const e of document.querySelectorAll('.scr')) e.classList.toggle('on', e.id === n); $('hud').style.display = n ? 'none' : 'block'; if (n) { $('map').style.display = 'none'; $('vein').style.opacity = 0; } }
function black(v, s) { const b = $('black'); b.style.transition = `opacity ${s || 0}s linear`; b.style.opacity = v; }
function gauge() {
  const x = ctx2('gauge'), c = '#cfc7b3', k = P.fuel, low = k < .2, rnd = RNG(12); gores(x, [[16, 82], [44, 82], [40, 58], [20, 58], [16, 82]], 3, c, rnd); if (P.on_) { const h = (P.dim ? 14 : 30) * (.5 + .5 * Math.min(1, k * 3)); gores(x, [[30, 56], [23, 56 - h * .5], [30, 56 - h], [37, 56 - h * .5], [30, 56]], 4, low ? '#d8662a' : '#f2b83c', rnd); }
  const n = Math.ceil(k * 10); for (let i = 0; i < 10; i++) { x.globalAlpha = 1; if (i < n) gores(x, [[60 + i * 9, 80], [61 + i * 9, 62]], 3.4, low ? '#d8662a' : '#f2b83c', rnd); else { x.globalAlpha = .28; x.fillStyle = c; x.fillRect(60 + i * 9, 78, 3, 2); } } x.globalAlpha = 1;
  for (let i = 0; i < P.cans; i++) gores(x, [[62 + i * 17, 52], [62 + i * 17, 38], [73 + i * 17, 38], [73 + i * 17, 52], [62 + i * 17, 52]], 2.2, c, rnd); for (let i = 0; i < P.flares; i++) { gores(x, [[168 + i * 14, 82], [172 + i * 14, 58]], 4, '#c4552f', rnd); gores(x, [[172 + i * 14, 57], [173 + i * 14, 52]], 2, c, rnd); }
}

/* ============================ NAVIGASI ===================================== */
/* kisi setengah meter dari Level.collide; biaya bisa dibentuk per ekor supaya
   mereka memilih jalan memutar, menghindari cahaya dan sorotan */
const Nav = (() => {
  const g = .5; let w, h, ok, lit, use, cost, from, stamp, gen = 0, heap = new Int32Array(1 << 17), key = new Float32Array(1 << 17), hn = 0, edge;
  const DX = [1, -1, 0, 0, 1, 1, -1, -1], DZ = [0, 0, 1, -1, 1, -1, 1, -1];
  const push = (i, k) => { let c = hn++; while (c > 0) { const p = (c - 1) >> 1; if (key[p] <= k) break; key[c] = key[p]; heap[c] = heap[p]; c = p; } key[c] = k; heap[c] = i; };
  const pop = () => { const r = heap[0], k = key[--hn], v = heap[hn]; let c = 0; for (; ;) { let q = c * 2 + 1; if (q >= hn) break; if (q + 1 < hn && key[q + 1] < key[q]) q++; if (key[q] >= k) break; key[c] = key[q]; heap[c] = heap[q]; c = q; } key[c] = k; heap[c] = v; return r; };
  const id = (x, z) => { const i = Math.floor(x / g), j = Math.floor(z / g); return i < 0 || j < 0 || i >= w || j >= h ? -1 : j * w + i; }, X = (i) => (i % w + .5) * g, Z = (i) => ((i / w | 0) + .5) * g;
  function build() {
    w = Math.ceil(Level.W * Level.CELL / g); h = Math.ceil(Level.H * Level.CELL / g); const n = w * h; ok = new Uint8Array(n); lit = new Float32Array(n); use = new Float32Array(n); cost = new Float32Array(n); from = new Int32Array(n); stamp = new Int32Array(n); edge = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const x = X(i), z = Z(i); if (Level.solid(Math.floor(x / Level.CELL), Math.floor(z / Level.CELL))) continue; const q = Level.collide(x, z, .29); ok[i] = hyp(q[0] - x, q[1] - z) < .05 ? 1 : 0; }
    /* hanya bagian yang tersambung dengan sangkar */
    const s = near(D.spawn.x, D.spawn.z), seen = new Uint8Array(n), st = [s]; seen[s] = 1; while (st.length) { const a = st.pop(); for (let k = 0; k < 4; k++) { const b = a + DX[k] + DZ[k] * w; if (b >= 0 && b < n && ok[b] && !seen[b]) { seen[b] = 1; st.push(b); } } } ok = seen; for (let i = 0; i < n; i++) if (ok[i]) for (let k = 0; k < 8; k++) if (!ok[i + DX[k] + DZ[k] * w]) { edge[i] = 1; break; }
  }
  function near(x, z, m) { let b = -1, bd = 1e9; const i0 = Math.floor(x / g), j0 = Math.floor(z / g); for (let r = 0; r <= (m || 8); r++) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const a = i0 + i, c = j0 + j; if (a < 0 || c < 0 || a >= w || c >= h) continue; const k = c * w + a; if (!ok[k]) continue; const d = hyp(X(k) - x, Z(k) - z); if (d < bd) { bd = d; b = k; } } if (b >= 0 && bd < r * g) break; } return b; }
  /* fn(i,x,z) = biaya tambahan per langkah; stop(i,c) = selesai lebih awal */
  function flood(s, goal, fn, max, visit) {
    gen++; hn = 0; cost[s] = 0; from[s] = -1; stamp[s] = gen; const gx = goal >= 0 ? X(goal) : 0, gz = goal >= 0 ? Z(goal) : 0, hh = (i) => goal >= 0 ? hyp(X(i) - gx, Z(i) - gz) : 0, done = new Set(); push(s, hh(s)); let n = 0;
    while (hn && n < max) { const a = pop(); if (done.has(a)) continue; done.add(a); n++; if (a === goal) return true; if (visit && visit(a, cost[a])) return a; const ax = a % w; for (let k = 0; k < 8; k++) { const b = a + DX[k] + DZ[k] * w, bx = ax + DX[k]; if (bx < 0 || bx >= w || !ok[b]) continue; if (k > 3 && !(ok[a + DX[k]] && ok[a + DZ[k] * w])) continue; const c = cost[a] + (k > 3 ? .707 : .5) + (edge[b] ? .22 : 0) + (fn ? fn(b, X(b), Z(b)) * .5 : 0); if (stamp[b] !== gen || c < cost[b]) { stamp[b] = gen; cost[b] = c; from[b] = a; if (hn < 131000) push(b, c + hh(b)); } } } return false;
  }
  const trace = (e) => { const p = []; let l = 0, q = null; for (let i = e; i >= 0; i = from[i]) { const v = [X(i), Z(i)]; if (q) l += hyp(v[0] - q[0], v[1] - q[1]); q = v; p.unshift(v); } p.len = l; return p; };
  function path(x0, z0, x1, z1, fn) { const s = near(x0, z0), e = near(x1, z1); if (s < 0 || e < 0) return null; return flood(s, e, fn, 60000) === true ? trace(e) : null; }
  function clear(x0, z0, x1, z1, dark) { const n = Math.ceil(hyp(x1 - x0, z1 - z0) / .24); for (let i = 1; i <= n; i++) { const k = id(lerp(x0, x1, i / n), lerp(z0, z1, i / n)); if (k < 0 || !ok[k] || dark && lit[k] > .28) return false; } return true; }
  function relight() { for (let i = 0; i < ok.length; i++) if (ok[i]) lit[i] = Level.lit(X(i), Z(i)); }
  const mark = (p, v) => { if (p) for (const q of p) { const i = id(q[0], q[1]); if (i >= 0) { use[i] = Math.max(0, use[i] + v); if (use[i] < .01) use[i] = 0; } } };
  return { build, near, path, flood, trace, clear, relight, mark, id, X, Z, ok: (i) => i >= 0 && ok[i] === 1, lit: (x, z) => { const i = id(x, z); return i < 0 ? 0 : lit[i]; }, litI: (i) => lit[i], useI: (i) => use[i], costI: (i) => cost[i], get n() { return ok.length; }, get w() { return w; }, okA: () => ok };
})();

/* ============================ PEMAIN ======================================= */
function newPlayer() { const s = D.spawn; return { x: s.x, z: s.z, yaw: s.yaw, pitch: 0, h: EYE, vx: 0, vz: 0, sta: 1, wind: false, fuel: .62, dim: false, on_: false, cans: 0, flares: 1, on: 0, crouch: false, bob: 0, stepAcc: 0, still: 0, room: '', lean: 0, hurt: false, heal: 0, gust: 0, rT: 0, noise: 0, lit: 0, hand: 0, sp: 0, slow: 0 }; }
const pd = (x, z) => hyp(P.x - x, P.z - z), losP = (x, z) => Level.los(x, z, P.x, P.z), stage = () => P.on;
const viewA = (x, z) => Math.abs(angDiff(P.yaw, Math.atan2(z - P.z, x - P.x)));
/* seberapa kuat lampu kepala mengenai titik (0..1) */
function lampAt(x, y, z) {
  if (G.li < .3) return 0; const L = R.light, dx = x - L.p[0], dy = y - L.p[1], dz = z - L.p[2], l = Math.hypot(dx, dy, dz), rg = P.dim ? 5 : 14; if (l > rg) return 0; if (l < .4) return 1;
  const c = (dx * L.d[0] + dy * L.d[1] + dz * L.d[2]) / l, k = smooth(.74, .84, c) * smooth(rg, rg * .75, l) * Math.min(1, G.li * 1.6); return k > .02 && (G.st === 'ride' || losP(x, z)) ? k : 0;
}
const flareR = (kind) => 7 * clamp(1 - .15 * Math.max(0, MEM[kind] - 1), .42, 1);
function flareAt(x, z) { let k = 0; if (P.hand > 0) { const d = pd(x, z), r = P.handR; if (d < r && losP(x, z)) k = 1; } for (const f of G.fl) if (f.land || f.p[1] < 1.6) { const d = hyp(f.p[0] - x, f.p[2] - z); if (d < f.r && Level.los(f.p[0], f.p[2], x, z)) k = Math.max(k, smooth(f.r, f.r * .7, d)); } return k; }

function light(dt) { // lampu karbit: nyala, redup, padam, digoyang
  const k = Input.k, h = Input.hit; if (h.KeyF && P.on_) { P.dim = !P.dim; Snd.play('click', { vol: .4 }); if (P.dim) P.gust = 0; }
  if (P.on_) { const o = P.fuel; P.fuel = Math.max(0, P.fuel - dt / CARB * (P.dim ? .24 : 1)); if (o > .2 && P.fuel <= .2 && !G.tFuel) { G.tFuel = 1; sub(P.cans ? 'Apinya mengecil. Tahan R untuk mengisi karbit.' : 'Karbitnya hampir habis. Redupkan dengan F.', 5); } if (P.fuel <= 0) { snuff(); sub(P.cans ? 'Habis. Tahan R untuk mengisi dan menyalakan lagi.' : 'Karbit habis. Goyangkan dengan R, masih ada sisa gas.', 5); } }
  const need = !P.on_ || P.cans > 0 && P.fuel < .55; if (k.KeyR && need) {
    const a = P.rT; P.rT += dt; P.slow = .2; if (Math.floor(a / .48) !== Math.floor(P.rT / .48)) { Snd.play('spark', { vol: .35 }); if (!P.on_) { G.spk = .1; G.spkN = (G.spkN || 0) + 1; } }
    if (P.rT >= 2) { P.rT = 0; if (P.cans > 0 && P.fuel < .55) { P.cans--; P.fuel = Math.min(1, P.fuel + .65); G.tFuel = 0; } else if (P.fuel < .05) P.fuel = .058; if (!P.on_) relight(); gaugeT = 0; }
  } else P.rT = Math.max(0, P.rT - dt * 2);
  if (G.spk > 0) G.spk -= dt;
}
let gaugeT = 0;
function relight() { if ($('sub').textContent.startsWith('Lampumu padam.')) subT = Math.min(subT, .05); P.on_ = true; P.gust = 0; Snd.play('carbide_light', { vol: .9 }); G.litT = G.t; if (G.onLight) { const f = G.onLight; G.onLight = null; f(); } }
function snuff(why) { if (!P.on_) return; P.on_ = false; P.rT = 0; G.spkN = 0; G.snT = G.t; Snd.play('carbide_out', { vol: .9 }); gaugeT = 0; }

function useFlare(throwIt) {
  if (P.flares < 1 || P.hand > 0 && !throwIt) return; if (Q && Q.end) return; P.flares--; gaugeT = 0; Snd.play('flare_strike', { vol: .9 });
  if (throwIt) { MEM.throw++; const v = dirOf(P.yaw, P.pitch + .14), e = eyePos(), f = { p: [e[0] + v[0] * .4, e[1] - .1, e[2] + v[2] * .4], v: [v[0] * 11, v[1] * 11 + 1, v[2] * 11], t: 12, r: flareR('throw'), land: false, a: 0, dyn: { mesh: Level.meshes.flare, m: M4.id(), c: [0, 0, 0], r: .4, noShadow: true, mul: [1, .7, .5, 1] } }; f.snd = Snd.loop('flare_burn', { pos: f.p, vol: .8, ref: 3 }); G.fl.push(f); R.dyn.push(f.dyn); if (Q) rideThrow(f, v); }
  else { MEM.hand++; P.hand = 4; P.handR = flareR('hand'); P.hs = Snd.loop('flare_burn', { vol: .7 }); for (const A of T) if (A.on && !A.hid && pd(A.x, A.z) < P.handR && losP(A.x, A.z)) flee(A, true); if (Q) for (const A of T) if (Q.s - A.rs < P.handR) A.fall = 1.6; }
  if (MEM.throw + MEM.hand === 4 && !G.tFl) { G.tFl = 1; after(3, () => sub('Mereka tidak lari sejauh tadi.', 4)); }
}
const eyePos = () => Q ? Q.eye : [P.x, G.eye, P.z];
function updFlares(dt) {
  if (P.hand > 0) { P.hand -= dt; if (P.hand <= 0 && P.hs) { P.hs.stop(.3); P.hs = null; } }
  for (const f of G.fl) {
    f.t -= dt; if (!f.land) { f.v[1] -= 11 * dt; f.a += dt * 11; const n = [f.p[0] + f.v[0] * dt, f.p[1] + f.v[1] * dt, f.p[2] + f.v[2] * dt]; if (Q) { f.p = n; if (f.fly) f.fly(f, dt); else if (f.p[1] < Q.floor(f)) { f.land = true; f.p[1] = Q.floor(f) + .05; } } else { const q = Level.collide(n[0], n[2], .07); if (q[2] || !Level.los(f.p[0], f.p[2], q[0], q[1])) { f.v[0] *= -.25; f.v[2] *= -.25; n[0] = f.p[0]; n[2] = f.p[2]; } if (n[1] < .05) { n[1] = .05; f.land = true; Snd.play('knock1', { pos: n, vol: .35 }); } if (n[1] > 2.4) { n[1] = 2.4; f.v[1] = -1; } f.p = n; } f.snd.set({ pos: f.p }); }
    f.dyn.m = M4.trs(f.p[0], f.p[1], f.p[2], f.a, 1); f.dyn.c = f.p; if (f.t < 1.5) f.snd.set({ vol: .8 * f.t / 1.5 }); if (Math.random() < dt * 34) G.parts.push({ p: f.p.slice(), v: [rand(-1.2, 1.2), rand(.4, 2.2), rand(-1.2, 1.2)], l: rand(.2, .5), s: .012, c: [1.3, 1.1, .9], u: 0, g: 5 });
    if (f.t <= 0) { f.snd.stop(.2); f.dyn.hide = true; const i = R.dyn.indexOf(f.dyn); if (i >= 0) R.dyn.splice(i, 1); }
  } G.fl = G.fl.filter(f => f.t > 0);
}
function look(dt) { const s = .0021 * CFG.s; P.yaw += Input.dx * s; P.pitch = clamp(P.pitch - Input.dy * s, -1.3, 1.3); }
function updPlayer(dt) {
  const k = Input.k, h = Input.hit; look(dt); light(dt); P.slow = Math.max(0, P.slow - dt); if (h.KeyC || h.ControlLeft) P.crouch = !P.crouch;
  let mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), mz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0); const l = hyp(mx, mz); if (l > 1) { mx /= l; mz /= l; } if (G.lockMove) mx = mz = 0;
  const low = Level.height(P.x + P.vx * .25, P.z + P.vz * .25) < 1.75 || Level.height(P.x, P.z) < 1.75, run = (k.ShiftLeft || k.ShiftRight) && mz > 0 && !P.wind && !low; if (run) P.crouch = false; const cr = P.crouch || low; P.run = run && l > 0;
  const sp = (cr ? 1.3 : run ? 4.6 : 2.5) * (mz < 0 ? .75 : 1) * (P.slow > 0 ? .55 : 1) * (P.hurt ? .9 : 1); if (P.run) { P.sta -= dt / 6.5; if (P.sta <= 0) { P.wind = true; P.sta = 0; Snd.play('breath_scared', { vol: .7 }); } } else { P.sta = Math.min(1, P.sta + dt / (l ? 9 : 6)); if (P.sta > .4) P.wind = false; }
  const c = Math.cos(P.yaw), n = Math.sin(P.yaw); P.vx = damp(P.vx, (c * mz - n * mx) * sp, 10, dt); P.vz = damp(P.vz, (n * mz + c * mx) * sp, 10, dt); const q = Level.collide(P.x + P.vx * dt, P.z + P.vz * dt, RAD), mv = hyp(q[0] - P.x, q[1] - P.z); P.x = q[0]; P.z = q[1]; P.sp = damp(P.sp, mv / Math.max(dt, .001), 10, dt); P.still = mv < .003 ? P.still + dt : 0;
  P.h = damp(P.h, low ? .78 : cr ? LOW : EYE, 9, dt); P.bob += mv * (cr ? 2.1 : run ? 1.75 : 2.05); P.lean = damp(P.lean, mx * -.012, 6, dt); P.stepAcc += mv; const sl = cr ? 1.1 : run ? 1.55 : 1.2; if (P.stepAcc > sl) { P.stepAcc = 0; Snd.play('gravel', { vol: cr ? .16 : run ? .95 : .55, reverb: .25 }); P.noise = Math.max(P.noise, cr ? .1 : run ? 1 : .5); if (P.hurt) G.parts.push({ p: [P.x, P.h * .6, P.z], v: [0, 0, 0], l: .8, s: .012, c: [.25, .01, .01], u: 0, g: 9 }); } P.noise = Math.max(0, P.noise - dt * .8);
  /* lari membuat api goyah lalu padam */
  P.gust = clamp(P.gust + (P.run && P.on_ && !P.dim ? dt : -dt * .7), 0, 6); if (P.gust >= 5.4) { snuff('run'); sub('Angin dari larimu memadamkan api. Tahan R.', 4); G.runOut = 1; }
  P.lit = Level.lit(P.x, P.z); if (P.lit > .4 && P.still > .5) MEM.pool += dt; else MEM.pool = Math.max(0, MEM.pool - dt * .4);
  if (P.hurt && P.lit > .35) { P.heal += dt / 16; if (P.heal >= 1) { P.hurt = false; P.heal = 0; sub('Napasmu tenang lagi.', 3); } }
  if (h.KeyG || h.Mouse0 && Input.locked) useFlare(true); if (h.KeyQ || h.Mouse2 && Input.locked) useFlare(false);
  const it = G.lockMove ? null : items(), pr = $('prompt'); if (it) { pr.style.display = 'block'; if (G.pt_ !== it.txt) { G.pt_ = it.txt; pr.firstElementChild.innerHTML = '<b>E</b>' + it.txt; } if (it.hold) { if (k.KeyE && G.hid === it.id) G.hv += dt; else { G.hv = 0; G.hid = it.id; } pr.lastElementChild.style.width = clamp(G.hv / it.hold, 0, 1) * 100 + '%'; if (G.hv > it.hold) { G.hv = 0; G.hid = ''; it.f(); } } else { pr.lastElementChild.style.width = 0; if (h.KeyE) it.f(); } } else if (P.rT > .05 || (!P.on_ || P.cans > 0 && P.fuel < .2) && G.t - (G.snT || 0) > .6) { pr.style.display = 'block'; const t = P.cans > 0 && P.fuel < .55 ? 'Tahan: isi karbit' + (P.on_ ? '' : ' dan nyalakan') : 'Tahan: goyangkan lampu'; if (G.pt_ !== t) { G.pt_ = t; pr.firstElementChild.innerHTML = '<b>R</b>' + t; } pr.lastElementChild.style.width = clamp(P.rT / 2, 0, 1) * 100 + '%'; } else { pr.style.display = 'none'; G.hv = 0; G.pt_ = ''; }
}
function items() {
  let b = null, bs = 0; const v = dirOf(P.yaw, P.pitch), add = (x, y, z, r, txt, f, hold, id) => { const dx = x - P.x, dy = y - G.eye, dz = z - P.z, d = Math.hypot(dx, dy, dz); if (d > r) return; const c = (dx * v[0] + dy * v[1] + dz * v[2]) / d; if (c < .78 && d > .6) return; const s = c * 2 - d * .3 + 3; if (s > bs) { bs = s; b = { txt, f, hold, id: id || txt + (x * 9 | 0) + (z * 9 | 0) }; } };
  for (const q of G.items) if (!q.got) add(q.x, q.y, q.z, 2.1, q.k === 'can' && P.cans >= 5 ? 'Karbit (saku penuh)' : q.k === 'flare' && P.flares >= 3 ? 'Suar (sudah tiga)' : q.txt, () => take(q));
  D.panels.forEach((p, i) => { if (G.sec[i] !== 1) add(p.x, p.y === undefined ? 1.3 : p.y, p.z, 2.2, G.thrown[i] ? 'Tahan: naikkan tuas lagi' : 'Tahan: naikkan tuas', () => throwPanel(i), 1.3, 'p' + i); }); const w = D.winch; if (P.on >= 4 && !G.winch) add(w.x, w.y || 1.2, w.z, 2.4, 'Tahan: putar derek', startWinch, 2, 'w'); if (G.winch === 2) { const c = D.cart; add(c.x, .9, c.z, 2.8, 'Naik ke lori', startRide); } return b;
}
function take(q) {
  if (q.k === 'can') { if (P.cans >= 5) return; P.cans++; Snd.play('pickup', { vol: .7 }); if (!G.tCan) { G.tCan = 1; sub('Karbit. Tahan R untuk mengisi lampu.', 4); } } else if (q.k === 'flare') { if (P.flares >= 3) return; P.flares++; Snd.play('pickup', { vol: .7 }); if (!G.tFla) { G.tFla = 1; sub('Suar magnesium. G melempar, Q membakar di tangan.', 5); } }
  else { Snd.play('paper', { vol: .8 }); G.read = (G.read || 0) + 1; $('paper').firstElementChild.innerHTML = ''; $('paper').firstElementChild.textContent = NOTES[q.n]; const s = document.createElement('small'); s.textContent = `Catatan ${q.n + 1} dari ${NOTES.length}. Tekan E untuk menyimpan.`; $('paper').firstElementChild.appendChild(s); G.st = 'paper'; G.pn = q.n; $('paper').classList.add('on'); $('prompt').style.display = 'none'; }
  q.got = true; q.dyn.hide = true; gaugeT = 0;
}

/* ============================ KAWANAN ====================================== */
/* Tiap ekor hanya mendekat bila tak kena cahaya. Keberanian (nerve) naik saat
   ia dekat, gelap, dan kamu membelakanginya; satu sorotan mengembalikannya ke nol. */
let HL = []; // lubang dinding: x,z lantai di depan; ix,iz di dalam
function newTro(i, sk, rig) { return { id: i, seed: i * 7.31 + 1, sk, rig, on: false, hid: true, st: 'off', x: 0, z: 0, y: 0, yaw: 0, spd: 0, want: 0, ph: 0, stp: 0, t: 0, path: null, pi: 0, rep: 0, nerve: 0, ex: 0, lx: 0, d: 99, los: false, lit: 0, role: 'flank', hole: null, task: null, wait: 0, stk: 0, sT: 0, sx: 0, sz: 0, hold: 0, pause: 0, jaw: 0, jawT: 0, hy: 0, hp: 0, cr: 0, fl: 0, stare: 0, climb: 0, bite: 0, reach: 0, tw: 0, tilt: 0, eyeW: [], call: rand(3, 12), rs: 0, lane: 0, fall: 0 }; }
/* pemain yang terus berlari terdengar dari jauh: mereka memotong jalan */
const loud = () => G.runT > 2.4, ahead = (t) => [P.x + P.vx * t, P.z + P.vz * t];
const act = () => T.filter(A => A.on);
function aSay(A, n, o) { if (A.d < 26) DIR.sign = 0; return Snd.play(n, Object.assign({ pos: [A.x, A.y + .7, A.z], rate: n === 'tro_click' ? [.9, 1, 1.1, .95, 1.05][A.id] : 1, reverb: .4, muffle: A.hid ? .75 : A.los ? 0 : .5 }, o)); }
function aSet(A, s) { A.st = s; A.t = 0; A.hold = 0; A.sT = 0; A.stk = 0; A.sx = A.x; A.sz = A.z; }
function noPath(A) { Nav.mark(A.path, -1); A.path = null; A.pi = 0; }
function tGo(A, x, z, fn) { noPath(A); A.path = Nav.path(A.x, A.z, x, z, fn); Nav.mark(A.path, 1); return A.path; }
/* biaya jalan: hindari kolam cahaya, sorotan, tubuh pemain, dan jalur kawan */
function sneak(A) { const c = Math.cos(P.yaw), n = Math.sin(P.yaw), on = G.li > .3, rg = P.dim ? 6 : 14, lure = A.role === 'lure'; return (i, x, z) => { let k = Nav.litI(i) > .28 ? 16 : 0; const dx = x - P.x, dz = z - P.z, d = hyp(dx, dz) + .01; if (d < 2.4) k += 9; else if (on && d < rg && !lure && (dx * c + dz * n) / d > .5) k += 4; if (Nav.useI(i) > .5) k += 1.4; return k; }; }
function slot(A, dd) {
  let b = null, bs = -1e9; const blow = G.sc.k === 'blow', lure = A.role === 'lure', amb = G.amb_ && G.amb_.t > 0 ? G.amb_ : null, ox = amb ? amb.x : P.x, oz = amb ? amb.z : P.z;
  for (const r of [dd, dd + 2, dd + 4.5]) for (let k = 0; k < 12; k++) {
    const a = P.yaw + k * TAU / 12 + A.seed, i = Nav.near(ox + Math.cos(a) * r, oz + Math.sin(a) * r, 2); if (i < 0) continue; const x = Nav.X(i), z = Nav.Z(i), d = pd(x, z); if (d < 1.4) continue; const c = Math.cos(angDiff(P.yaw, Math.atan2(z - P.z, x - P.x)));
    let s = (blow ? (G.sc.ph && c > .72 ? 4 + (losP(x, z) ? 5 : -3) : -2) - (d < 2.6 ? 6 : 0) : lure ? c * 3.4 : -c * 3) - Math.abs(d - dd) * .5 - (Nav.litI(i) > .28 ? 9 : 0) - hyp(x - A.x, z - A.z) * .10; if (s + 2.9 < bs) continue; if (losP(x, z)) s += 1.6; if (lure && lampAt(x, .8, z) > .3) s -= 4; for (const B of T) if (B !== A && B.on && B.goal && hyp(B.goal[0] - x, B.goal[1] - z) < 1.6) s -= 2.5; if (A.goal && hyp(A.goal[0] - x, A.goal[1] - z) < 1.8) s += 1.3; if (s > bs) { bs = s; b = [x, z]; }
  } return b;
}
function moveTro(A, dt) {
  if (!A.path || A.pi >= A.path.length) { A.want = 0; A.spd = damp(A.spd, 0, 9, dt); return true; }
  const shy = !(A.dash > G.t) && (A.st === 'stalk' || A.st === 'chew' || A.st === 'knock' || A.st === 'rest'); if (A.hold > 1.6 && !A.los && A.d > 7) { A.dash = G.t + 3; A.hold = 0; } for (let n = 0; n < 7 && A.pi + 1 < A.path.length && Nav.clear(A.x, A.z, A.path[A.pi + 1][0], A.path[A.pi + 1][1], shy); n++) A.pi++;
  const [tx, tz] = A.path[A.pi], dx = tx - A.x, dz = tz - A.z, d = hyp(dx, dz); if (d < .3) { A.pi++; return A.pi >= A.path.length && (A.want = 0, true); }
  if (shy && A.lit < .28 && Nav.lit(tx, tz) > .28 && d < 1.3) { A.hold += dt; A.want = 0; A.spd = damp(A.spd, 0, 9, dt); A.yaw += clamp(angDiff(A.yaw, Math.atan2(P.z - A.z, P.x - A.x)), -dt * 3, dt * 3); A.sT = 0; A.sx = A.x; A.sz = A.z; return false; } A.hold = Math.max(0, A.hold - dt * .3);
  A.spd = damp(A.spd, A.want, A.want > A.spd ? 5 : 9, dt); const da = angDiff(A.yaw, Math.atan2(dz, dx)), tr = (A.want > 3 ? 10 : 6) * dt; A.yaw += clamp(da, -tr, tr); const f = A.spd * Math.max(.1, Math.cos(clamp(da, -1.5, 1.5))); let nx = A.x + Math.cos(A.yaw) * f * dt, nz = A.z + Math.sin(A.yaw) * f * dt;
  for (const B of T) if (B !== A && B.on && !B.hid) { const ex = nx - B.x, ez = nz - B.z, e = hyp(ex, ez); if (e < .62 && e > .001) { nx += ex / e * (.62 - e) * .35; nz += ez / e * (.62 - e) * .35; } }
  const q = Level.collide(nx, nz, .24); A.x = q[0]; A.z = q[1];
  A.sT += dt; if (A.sT > .8) { if (hyp(A.x - A.sx, A.z - A.sz) < .2 && A.want > .3) { const e = A.path[A.path.length - 1]; if (++A.stk === 1) tGo(A, e[0], e[1]); else { const i = Nav.near(A.x + rand(-.4, .4), A.z + rand(-.4, .4)); if (i >= 0) { A.x = lerp(A.x, Nav.X(i), .8); A.z = lerp(A.z, Nav.Z(i), .8); } tGo(A, e[0], e[1]); if (A.stk > 3) { noPath(A); A.stk = 0; } } } else A.stk = 0; A.sT = 0; A.sx = A.x; A.sz = A.z; } return false;
}
/* ---------- lubang dinding: jalan pintas mereka ---------- */
function holeFor(A, rest) {
  let b = null, bs = -1e9; for (const h of HL) { if (h === A.hole || T.some(B => B !== A && B.hole === h)) continue; const d = pd(h.x, h.z), see = losP(h.x, h.z), c = Math.cos(angDiff(P.yaw, Math.atan2(h.z - P.z, h.x - P.x))); let s = rand(0, 3) - hyp(h.x - A.x, h.z - A.z) * .06; if (rest) s += Math.min(d, 19) * .5 - Math.max(0, d - 26) * .4 - (see ? 9 : 0); else if (loud()) { const q = ahead(1.8); s += -hyp(h.x - q[0], h.z - q[1]) * .9 - (d < 3 ? 6 : 0) - (Nav.lit(h.x, h.z) > .28 ? 7 : 0); } else s += -Math.abs(d - 9.5) * .7 - (d < 5 ? 9 : 0) - (see ? c * 6 - 1 : 0) - (Nav.lit(h.x, h.z) > .28 ? 7 : 0); if (s > bs) { bs = s; b = h; } } return b;
}
function enter(A, h) { A.y = 0; noPath(A); A.hole = h; aSet(A, 'dive'); A.from = [A.x, A.z]; }
function tunnel(A, rest) { A.y = 0; const o = A.hole, b = holeFor(A, rest) || o; A.hid = true; A.rest = !!rest; A.tn = { a: [A.x, A.z], b, T: hyp(b.ix - A.x, b.iz - A.z) / (loud() ? 13 : 7.5) + (loud() ? .2 : rand(.6, 1.6)) }; A.hole = b; aSet(A, 'in'); }
function flee(A, far, quiet) {
  if (A.st === 'dive' || A.st === 'in') return; dropTask(A); A.nerve = Math.min(A.nerve, .04 + .07 * stage()); if (G.atk === A) { G.atk = null; G.atkCd = G.t + rand(4, 8); } if (A.st === 'peek') return tunnel(A, far || DIR.relief > 0); if (A.st === 'out') return enter(A, A.hole);
  aSet(A, 'flee'); A.far = far; A.goHole = null; if (!quiet) aSay(A, 'tro_scurry', { vol: .9, ref: 3.4 }); A.goal = null; noPath(A);
  const c = [], s = Nav.near(A.x, A.z); if (s < 0) return; Nav.flood(s, -1, (i, x, z) => (pd(x, z) < Math.max(2.2, A.d - .4) ? 9 : 0) + (Nav.litI(i) > .28 ? 8 : 0), 1500, (i, k) => { if (k > 1 && i % 5 === 0) c.push([i, k]); return k > (far ? 26 : 17); }); let b = -1, bs = -1e9; for (const q of c) q[2] = Math.min(pd(Nav.X(q[0]), Nav.Z(q[0])), far ? 24 : 13) - q[1] * .35 - (Nav.litI(q[0]) > .28 ? 8 : 0); c.sort((a, b) => b[2] - a[2]); for (let i = 0; i < Math.min(c.length, 40); i++) { const q = c[i], v = q[2] + (losP(Nav.X(q[0]), Nav.Z(q[0])) ? 0 : 6); if (v > bs) { bs = v; b = q[0]; } }
  for (const h of HL) { const k = c.find(q => hyp(Nav.X(q[0]) - h.x, Nav.Z(q[0]) - h.z) < .8); if (k && k[1] < 11 && Math.random() < .7 && !T.some(B => B !== A && B.hole === h)) { A.goHole = h; b = k[0]; break; } } if (b >= 0) { A.path = Nav.trace(b); A.pi = Math.min(1, A.path.length - 1); Nav.mark(A.path, 1); }
}
function dropTask(A) { const k = A.task; A.task = null; A.mute = false; if (!k) return; if (k.k === 'chew' && G.chew === k) { G.chew = null; G.chewT = G.t + (k.on ? rand(45, 70) : 14); } if (k.k === 'knock') { G.knock = null; G.knockT = G.t + rand(70, 120); } if (k.k === 'creep') { G.sc.creep = null; G.sc.creepT = G.t + 40; } }
function spawnTro(A) { A.y = 0; // selalu masuk lewat lubang yang jauh dan tak terlihat
  A.on = true; A.hid = true; A.hole = null; const b = holeFor(A, true); A.x = b.ix; A.z = b.iz; A.hole = b; A.rest = false; A.tn = { a: [A.x, A.z], b, T: rand(.5, 3) }; A.nerve = 0; A.task = null; noPath(A); aSet(A, 'in');
}
function updTro(A, dt) {
  if (!A.on) return; A.t += dt; A.d = pd(A.x, A.z); if ((G.tick + A.id) % 3 === 0) { const h = A.st === 'peek' || A.st === 'out' ? A.hole : A; A.los = !A.hid && losP(h.x, h.z); A.lit = A.hid ? 0 : Nav.lit(A.x, A.z); A.lx = A.hid ? 0 : Math.max(lampAt(h.x, .75, h.z), flareAt(h.x, h.z)); } A.ex = damp(A.ex, A.lx, A.lx > A.ex ? 16 : 5, dt);
  const hit = A.ex > .45, st = stage(), face = (k) => { A.yaw += clamp(angDiff(A.yaw, Math.atan2(P.z - A.z, P.x - A.x)), -dt * k, dt * k); }; if (hit) { DIR.sign = 0; A.seenT = G.t; }
  A.call -= dt; if (A.call < 0) { A.call = rand(6, 20); if (A.st === 'stalk' && A.role === 'lure' || A.st === 'rest') aSay(A, Math.random() < .7 ? 'tro_click' : 'tro_chirp', { vol: .7 }); }
  A.flT = 0; A.stT = 0; A.crT = .15; A.reT = 0;
  switch (A.st) {
    case 'in': { const q = A.tn, k = clamp(A.t / q.T, 0, 1); A.x = lerp(q.a[0], q.b.ix, k); A.z = lerp(q.a[1], q.b.iz, k); A.want = A.spd = 0; if (k < 1 && A.d < 14 && Math.random() < dt * .35) aSay(A, 'tro_step', { vol: .7, rate: 1.1 }); if (k >= 1 && !(A.rest && DIR.relief > 0) && !G.hush) { A.hid = false; A.rest = false; A.yaw = A.hole.yaw; A.pkx = 0; aSet(A, 'peek'); A.wait = loud() ? .15 : A.d < 13 && losP(A.hole.x, A.hole.z) ? rand(1.4, 4) : rand(.2, .7); A.pk = 0; } break; }
    case 'peek': { A.pkx = damp(A.pkx || 0, hit ? .1 : 1, hit ? 7 : 2.2, dt); const h = A.hole, k = A.pkx * .45; A.x = lerp(h.ix, h.x, k); A.z = lerp(h.iz, h.z, k); A.y = -.12; A.from = [A.x, A.z]; } A.want = A.spd = 0; A.crT = 1; A.stT = 1; if (hit) { A.flT = 1; if ((A.pk += dt) > .4) { aSay(A, 'tro_scurry', { vol: .5 }); tunnel(A, DIR.relief > 0); } } else if (DIR.relief > 0) { if (A.t > 5) tunnel(A, true); } else if (A.t > A.wait && !(!loud() && A.d < 5 && viewA(A.x, A.z) < 1) && Nav.lit(A.hole.x, A.hole.z) < .28) aSet(A, 'out'); else if (A.t > (losP(A.hole.x, A.hole.z) ? 8 : 2.2)) tunnel(A, false); break;
    case 'out': { const h = A.hole, k = smooth(0, .7, A.t); const f = A.from || [h.ix, h.iz]; A.x = lerp(f[0], h.x, k); A.z = lerp(f[1], h.z, k); A.yaw = h.yaw; A.spd = 1.8; A.y = -.12 * (1 - k); A.crT = 1 - k; if (A.t > .7) { A.hole = null; aSet(A, 'stalk'); A.rep = 0; } break; }
    case 'dive': { const h = A.hole, k = smooth(0, .45, A.t); A.yaw += angDiff(A.yaw, h.yaw + Math.PI) * Math.min(1, dt * 14); A.x = lerp(A.from[0], h.ix, k); A.z = lerp(A.from[1], h.iz, k); A.spd = 3; A.crT = .8; if (A.t > .45) tunnel(A, DIR.relief > 0 || A.far); break; }
    case 'freeze': A.want = 0; A.spd = damp(A.spd, 0, 14, dt); face(7); A.stT = 1; A.flT = smooth(.1, A.fz, A.t); if (hit) A.dk = Math.min(A.dk, 0); else A.dk += dt; if (A.t > A.fz) flee(A, false, A.d > 13); else if (A.dk > .35) { aSet(A, 'stalk'); A.rep = 0; } break;
    case 'flee': A.want = 5.6; if (moveTro(A, dt) || A.t > 6) { const h = A.goHole; A.goHole = null; if (h && hyp(A.x - h.x, A.z - h.z) < 1.4) { enter(A, h); break; } if (hit && (A.rf = (A.rf || 0) + 1) < 4) { flee(A, A.far, true); if (!A.path) { aSet(A, 'freeze'); A.fz = 1.5; A.dk = 0; } break; } A.rf = 0; aSet(A, DIR.relief > 0 ? 'rest' : 'stalk'); A.wait = 0; A.rep = 0; A.pause = rand(.6, 2.2); } break;
    case 'rest': { if (DIR.relief <= 0 && !G.hush) { aSet(A, 'stalk'); A.rep = 0; break; } A.want = 1.9; if (hit && A.d < 13) { flee(A, true); break; } if (A.hold > 4) { A.hold = 0; noPath(A); A.wait = 0; } if (moveTro(A, dt)) { const h = A.goHole; if (h && hyp(A.x - h.x, A.z - h.z) < 1.2) { A.goHole = null; enter(A, h); break; } A.wait -= dt; if (A.wait < 0) { A.wait = rand(2, 6); const q = holeFor(A, true); if (q && Math.random() < .6 && tGo(A, q.x, q.z, sneak(A))) A.goHole = q; else { const w = D.patrol.filter(p => { const d = pd(p.x, p.z); return d > 15 && d < 30; }), p = pickOf(w.length ? w : D.patrol); tGo(A, p.x, p.z, sneak(A)); A.goHole = null; } } } break; }
    case 'stalk': stalk(A, dt, hit, face, st); break;
    case 'wind': A.want = 0; A.spd = damp(A.spd, 0, 12, dt); face(9); A.crT = 1; A.jawT = .2; if (hit) { yelp(A); break; } if (P.lit > .4) { flee(A); break; } if (A.t > A.wt) { aSet(A, 'lunge'); A.jawT = 1; aSay(A, 'tro_scurry', { vol: 1, rate: 1.25 }); } break;
    case 'lunge': { A.want = 7.2; A.crT = .3; A.jawT = .3; if (hit && A.d > 1.15) { yelp(A); break; } if (P.lit > .45 && A.d > 1.2 || !A.los && A.t > .5 || A.t > 2.4) { flee(A); break; } noPath(A); A.path = [[P.x, P.z]]; moveTro(A, dt); A.path = null; if (A.d < .98) bite(A); break; }
    case 'knock': knockTick(A, dt, hit); break;
    case 'chew': chewTick(A, dt, hit); break;
    case 'creep': creepTick(A, dt); break;
    case 'boo': A.want = 0; A.spd = 0; face(9); A.stT = 1; if (A.t > .62) flee(A, true); break;
  }
}
function yelp(A) { aSay(A, 'tro_yelp', { vol: 1 }); G.fend = (G.fend || 0) + 1; MEM.spin++; flee(A, true); }
function stalk(A, dt, hit, face, st) {
  if (hit) { aSet(A, 'freeze'); A.dk = 0; A.fz = A.d < 3 ? .35 : rand(.55, 1.25); if (A.nerve > .5) aSay(A, 'tro_chirp', { vol: .8 }); A.nerve = Math.min(A.nerve, .04 + .07 * st); return; }
  if (A.lit > .3 && !(A.dash > G.t) && G.sc.k !== 'blow') { flee(A, false, true); return; } if (DIR.relief > 0) { aSet(A, 'rest'); A.wait = 0; noPath(A); return; } if (A.pause > 0) { A.pause -= dt; A.want = 0; A.spd = damp(A.spd, 0, 8, dt); face(4); A.stT = .6; return; }
  const grace = DIR.grace > G.t, back = viewA(A.x, A.z), lure = A.role === 'lure', dark = !P.on_, pool = P.lit > .35;
  if (pool || grace || A.d > 10.5) A.nerve = Math.max(0, A.nerve - dt * (pool ? .35 : .05)); else { const base = [.09, .19, .24, .28, .32][Math.min(4, st)] * (A.los ? 1 : .6) * (G.ease || 1) * (G.siege ? 1.25 : 1) * (1 + .8 * smooth(15, 100, DIR.build)) * (MEM.spin > 6 ? 1.1 : 1); A.nerve += dt * base * (back > 1.25 ? 1 : back > .85 ? .45 : .22) * (loud() ? 5 : P.run ? 2.6 : P.sp < .3 ? .85 : 1) * (dark ? 2.3 : P.dim ? 1.25 : 1) * (P.hurt ? 1.25 : 1) * (lure && !dark ? .35 : 1); }
  const blow = G.sc.k === 'blow', dd = blow ? 3.3 + A.id * .75 : lure ? (P.dim ? 6.5 : dark ? 5 : 13) : pool ? 6 : grace ? 9 : lerp(7.5, 2.6, clamp(A.nerve, 0, 1)); if (!G.intro && !G.sc.k && A.nerve >= 1 && !G.atk && G.t > (G.atkCd || 0) && A.d < 6.2 && A.los && !pool && !grace && A.lit < .28 && A.lx < .15 && !G.dbg.calm) { G.atk = A; G.winds = (G.winds || 0) + 1; aSet(A, 'wind'); A.wt = (loud() ? .4 : lerp(.95, .7, st / 4)) / (G.ease || 1); aSay(A, 'tro_hiss', { vol: 1.15, ref: 4 }); return; }
  A.rep -= dt; if (A.hold > 5) { A.hold = 0; const h = holeNear(A); if (h && tGo(A, h.x, h.z)) { const s = A.st; A.goHole = h; aSet(A, 'flee'); return; } } if (A.rep <= 0) { A.rep = loud() || blow ? .4 : rand(.7, 1.3); const q = loud() ? ahead(clamp(A.d / 9, .1, 1.3)) : null, g = q ? [q[0], q[1]] : slot(A, dd); if (g) { A.goal = g; if (hyp(g[0] - A.x, g[1] - A.z) > .5) tGo(A, g[0], g[1], sneak(A)); else noPath(A); } }
  const rl = A.path ? (A.path.length - A.pi) * .5 : 0; A.want = rl > 12 || A.d > 16 ? 5.8 : rl > 6 || A.d > 11 ? 4.6 : A.d > dd + 2 ? 3 : 1.35 + A.nerve * .9; if (A.los && A.d < 8 && !loud()) A.want = Math.min(A.want, 3.4); if (P.sp > 3.2 || loud()) A.want = Math.max(A.want, A.d > 6 ? 7 : 5.8); else if (P.sp > 1.5 && A.d > dd + .7) A.want = Math.max(A.want, 3.3); if (A.d > (loud() ? 14 : 26) && A.t > 1 && !(A.hq > G.t)) { A.hq = G.t + 6; const h = holeNear(A); if (h && tGo(A, h.x, h.z)) { A.goHole = h; aSet(A, 'flee'); A.far = false; return; } } if (moveTro(A, dt)) { face(5); A.stT = .8; } A.crT = A.d < 7 ? .5 : .2; if (A.dash > G.t) A.want = 5.5; if (blow && A.d > dd + .8 && A.path) { A.want = 5.4; A.hold = 0; }
}
function holeNear(A) { let b = null, m = 16; for (const h of HL) { const d = hyp(h.x - A.x, h.z - A.z); if (d < m && !T.some(B => B !== A && B.hole === h) && Nav.lit(h.x, h.z) < .28) { m = d; b = h; } } return b; }
function bite(A) {
  aSay(A, 'tro_bite', { vol: 1.2 }); A.biteT = .5; const why = !P.on_ || P.dim ? 'dark' : P.run ? 'run' : 'back'; if (G.dbg.god) { G.bitten = (G.bitten || 0) + 1; G.atk = null; G.atkCd = G.t + 8; flee(A, true); return; } if (P.hurt) return startKill(A, G.stats.deaths % 2 && why === 'back' ? 'hurt' : why);
  P.hurt = true; P.heal = 0; G.bitten = (G.bitten || 0) + 1; G.shake = 1.1; R.post.red = .9; Snd.play('cloth_tear', { vol: 1 }); Snd.play('sting', { vol: .7 }); Snd.play('breath_scared', { vol: 1, delay: .4 }); P.gust = Math.max(P.gust, 3.5); sub(G.tHurt ? 'Tergigit lagi. Cari cahaya bohlam.' : 'Kamu tergigit. Satu lagi dan kamu habis. Berdirilah di bawah bohlam yang menyala.', 6); G.tHurt = 1;
  for (let i = 0; i < 10; i++) G.parts.push({ p: [P.x, 1.1, P.z], v: [rand(-1.5, 1.5), rand(0, 2), rand(-1.5, 1.5)], l: .6, s: .02, c: [.5, .02, .02], u: 0, g: 8 }); P.yaw += rand(-.5, .5); P.pitch -= .25; G.atk = null; G.atkCd = G.t + 16; DIR.grace = G.t + 11; for (const B of T) if (B.on && !B.hid && B.st !== 'chew') flee(B, true, B !== A);
}
/* ---------- tiga ketukan ---------- */
function startKnock() { let b = null, bs = -1e9; for (const p of D.pipes) { const d = pd(p.x, p.z); if (d < 8 || d > 26) continue; const i = Nav.near(p.x, p.z, 4); if (i < 0 || Nav.litI(i) > .28) continue; const s = rand(0, 6) - Math.abs(d - 14) - (losP(p.x, p.z) ? 5 : 0); if (s > bs) { bs = s; b = p; } } const A = b && act().filter(A => A.st === 'stalk' && A.d > 5).sort((a, c) => hyp(a.x - b.x, a.z - b.z) - hyp(c.x - b.x, c.z - b.z))[0]; if (!A) return false; A.task = G.knock = { k: 'knock', p: b, n: 0, t: 0, A }; aSet(A, 'knock'); if (!tGo(A, b.x, b.z, sneak(A))) { dropTask(A); aSet(A, 'stalk'); return false; } return true; }
function knockTick(A, dt, hit) {
  const k = A.task; if (!k || hit) { dropTask(A); A.nerve = 0; aSet(A, 'freeze'); A.fz = .5; A.dk = 0; return; } A.want = 3; const quit = () => { dropTask(A); aSet(A, 'stalk'); A.rep = 0; }; if (!k.at) { if (moveTro(A, dt)) { if (hyp(A.x - k.p.x, A.z - k.p.z) > 2.4) return quit(); k.at = 1; k.t = .8; } else { if (k.jx === undefined || hyp(A.x - k.jx, A.z - k.jz) > .3) { k.jx = A.x; k.jz = A.z; k.jt = 0; } else k.jt += dt; if (A.t > 22 || k.jt > 2.8) quit(); } return; }
  A.want = 0; A.spd = damp(A.spd, 0, 9, dt); A.yaw += clamp(angDiff(A.yaw, Math.atan2(k.p.z - A.z, k.p.x - A.x)), -dt * 6, dt * 6); k.t -= dt; A.reT = k.kn > 0 ? .5 + .5 * Math.sin(k.kn * 14) : .2; k.kn = Math.max(0, (k.kn || 0) - dt);
  if (k.t <= 0) { if (k.n >= 3 || A.d < 5.5 || DIR.relief > 0) return quit(); k.n++; k.kn = 1.6; k.t = rand(7, 10); G.knocks = (G.knocks || 0) + 1; for (const B of T) B.call = Math.max(B.call || 0, 3); Snd.play('knock3', { pos: [k.p.x, k.p.y || 1.2, k.p.z], vol: 1, ref: 6, reverb: .7, muffle: A.los ? 0 : .3 }); DIR.sign = 0; G.amb_ = { x: k.p.x, z: k.p.z, t: 10 }; if (!G.tKn) { G.tKn = 1; after(2.4, () => sub(G.items.some(i => i.k === 'note' && i.n === 2 && i.got) ? 'Tiga ketukan. Regu Samin sudah mati sejak Selasa.' : 'Tiga ketukan pada pipa. Ada yang masih hidup?', 4.5)); } }
}
/* ---------- menggigit kabel ---------- */
function startChew(i) {
  let b = null, m = 1e9; for (const q of D.cables[i] || []) { const d = pd(q.x, q.z), n = Nav.near(q.x, q.z, 5); if (d < 7 || n < 0) continue; const s = Math.abs(d - 16) + (losP(q.x, q.z) ? 4 : 0) + (Nav.litI(n) > .28 ? 12 : 0); if (s < m) { m = s; b = q; } } if (!b) return false; const near = (q) => hyp(q.x - b.x, q.z - b.z), A = act().filter(A => A.st === 'stalk' && (A.role !== 'lure' || act().length < 3)).sort((a, c) => near(a) - near(c))[0]; if (!A) return false;
  if (!tGo(A, b.x, b.z, sneak(A))) return false; A.task = G.chew = { k: 'chew', i, p: b, t: 0, A }; aSet(A, 'chew'); return true;
}
function chewTick(A, dt, hit) {
  const k = A.task, quit = () => { dropTask(A); aSet(A, 'stalk'); A.rep = 0; }; if (!k) return aSet(A, 'stalk'); if (hit || k.on && A.d < 2.5) { if (k.on) { aSay(A, 'tro_yelp', { vol: .9 }); G.fend = (G.fend || 0) + 1; } flee(A, true); return; } if (G.sec[k.i] !== 1) return quit(); A.want = 3.4;
  if (!k.on) { if (moveTro(A, dt)) { if (hyp(A.x - k.p.x, A.z - k.p.z) > 2.6) return quit(); k.on = 1; k.t = 0; k.sp = 0; if (!G.tCh) { G.tCh = 1; after(1.6, () => sub('Lampunya berkedip. Ada yang menggigit kabel.', 5)); } } else if (A.t > 26 || A.hold > 3) quit(); return; }
  A.want = 0; A.spd = damp(A.spd, 0, 9, dt); A.yaw += clamp(angDiff(A.yaw, Math.atan2(k.p.z - A.z, k.p.x - A.x)), -dt * 6, dt * 6); A.crT = k.p.y > .9 ? 0 : .6; A.jawT = .2 + .2 * Math.sin(G.t * 12); A.reT = .8; k.t += dt; k.sp -= dt; if (k.sp < 0) { k.sp = rand(.7, 1.5); const y = k.p.y || .6; DIR.sign = 0; Snd.play('spark', { pos: [k.p.x, y, k.p.z], vol: 1, ref: 5, reverb: .5, muffle: A.los ? 0 : .35 }); G.zap = { p: [k.p.x, y, k.p.z], t: .16 }; for (let i = 0; i < 12; i++) G.parts.push({ p: [k.p.x, y, k.p.z], v: [rand(-1.6, 1.6), rand(-.5, 2), rand(-1.6, 1.6)], l: rand(.3, .7), s: .013, c: [1.4, 1.1, .6], u: 0, g: 7 }); }
  if (k.t > (MEM.pool > 20 ? 7 : 10)) { const i = k.i, B = D.sectors[i].bulbs, near = Level.setBulb && stage() >= 3 && !G.sc.bulbDone && B.filter(b => pd(b.x, b.z) < 16).length >= 2; k.on = 0; dropTask(A); G.chewT = G.t + rand(70, 100); MEM.pool = 0; if (near) { G.sc.bulbDone = 1; G.sc.bulbs = { i, t: .6, l: B.map((b, j) => [j, pd(b.x, b.z)]).sort((a, b) => b[1] - a[1]).map(q => q[0]) }; G.sec[i] = 2; G.lampT[i] = 1; } else sectorDie(i); flee(A, true, true); }
}
function sectorDie(i) { G.sec[i] = 0; G.lampT[i] = 0; Snd.play('power_die', { vol: .8 }); Level.setPanel(i, 0); G.relit = 1; G.died = (G.died || 0) + 1; after(1.4, () => { if (G.st === 'play') sub(`Sektor ${nama(D.sectors[i].name)} padam. Tuasnya bisa dinaikkan lagi.`, 5); }); }
const nama = (s) => s.toLowerCase().replace(/^sektor /, '').replace(/(^| )\w/g, c => c.toUpperCase());

/* ============================ SUTRADARA ==================================== */
function newDir() { return { relief: 0, men: 0, build: 0, sign: 0, next: rand(12, 24), roleT: 0, grace: 0 }; }
function relief(s) { DIR.relief = s || rand(17, 26); DIR.men = 0; DIR.build = 0; G.reliefs = (G.reliefs || 0) + 1; if (G.knock) { const A = G.knock.A; dropTask(A); aSet(A, 'stalk'); } for (const A of T) A.nerve = 0; }
function updDir(dt) {
  const st = stage(); G.runT = clamp((G.runT || 0) + (P.run ? dt : -dt * .25), 0, 6); const hot = loud(), n = G.scout ? Math.min(5, [1, 3, 4, 5, 5][Math.min(4, st)] + (hot ? 1 : 0)) : 0; if (hot && !G.hush && DIR.relief > 0 && P.run) { DIR.relief = 0; G.relEnd = G.t; } if (hot) G.addT = Math.min(G.addT || 0, .8); if (act().length < n && (G.addT = (G.addT || 0) - dt) < 0) { const A = T.find(A => !A.on); if (A) { spawnTro(A); G.addT = 5; } }
  DIR.sign += dt; let near = 0; for (const A of T) if (A.on && !A.hid && A.d < 9 && (A.los || A.d < 5)) near++; if (DIR.relief > 0) { DIR.relief -= dt * (P.run && G.sc.k !== 'induk' ? 6 : 1); if (G.siege) DIR.relief = 0; if (DIR.relief <= 0) G.relEnd = G.t; } else { DIR.build += dt; DIR.men += dt * (Math.min(3, near) * .016 + (G.atk ? .05 : 0) + (P.hurt ? .004 : 0)); if (!G.siege && !G.sc.k && !G.sc.creep && !G.sc.bulbs && !G.atk && !G.chew && (DIR.men > 1 && DIR.build > 38 || DIR.build > 115)) relief(); }
  DIR.roleT -= dt; if (DIR.roleT < 0) { DIR.roleT = 3.5; const l = act().filter(A => A.st === 'stalk' || A.st === 'freeze'); if (l.length > 1) l.sort((a, b) => viewA(a.x, a.z) - viewA(b.x, b.z)).forEach((A, i) => { A.role = i ? 'flank' : 'lure'; }); else if (l.length) l[0].role = st === 0 && G.stats.time < 70 ? 'lure' : 'flank'; }
  if (G.amb_) G.amb_.t -= dt;
  if (st >= 1 && !G.knock && DIR.relief <= 0 && G.t > (G.knockT || 0) && !G.sc.k && !G.siege) { if (startKnock()) G.knockT = G.t + 90; else G.knockT = G.t + 6; }
  if (!G.chew && G.t > (G.chewT || 0) && DIR.relief <= 0 && !G.sc.k && !G.sc.bulbs && !P.hurt && !G.siege) { const l = [0, 1, 2, 3].filter(i => G.sec[i] === 1).sort((a, b) => near4(b) - near4(a)); if (!(l.length && startChew(MEM.pool > 14 ? l[0] : pickOf(l)))) G.chewT = G.t + 5; }
  /* tidak ada masa kosong yang terlalu panjang: tanda dari posisi asli */
  if (DIR.sign > DIR.next) { DIR.next = rand(14, 38); const l = act().filter(A => A.d < 40).sort((a, b) => a.d - b.d)[0]; DIR.sign = 0; if (l && G.sc.k !== 'induk') aSay(l, pickOf(['tro_click', 'tro_chirp', 'tro_step', 'tro_scurry']), DIR.relief > 0 ? { vol: .8, ref: 5 } : { vol: .9, ref: 4.5 }); else ambient(); }
  G.amT -= dt; if (G.amT < 0) { G.amT = rand(13, 34); ambient(); }
}
const near4 = (i) => { let m = 0; for (const b of D.sectors[i].bulbs) m = Math.max(m, 20 - pd(b.x, b.z)); return m; };
function ambient() { let k; do k = Math.random() * 6 | 0; while (k === G.la); G.la = k; const a = P.yaw + Math.PI + rand(-1.2, 1.2), at = (d) => [P.x + Math.cos(a) * d, 1.8, P.z + Math.sin(a) * d]; if (k === 0) Snd.play('timber_creak', { pos: at(5), vol: .7, reverb: .5 }); else if (k === 1) Snd.play('water_drop', { pos: at(3), vol: .8, reverb: .7 }); else if (k === 2) Snd.play('timber_creak', { pos: at(12), vol: .8, ref: 5, reverb: .8, muffle: .4 }); else if (k === 3) Snd.play('induk_moan', { pos: [I.x, 1.5, I.z], vol: 1, ref: 14, max: 120, reverb: 1, muffle: .5 }); else if (k === 4 && (G.quiet = (G.quiet || 0) + 1) <= 3) Snd.duck(.95, 4); else Snd.play('water_drop', { pos: at(7), vol: .7, reverb: .9 }); }

/* ============================ ADEGAN KHAS ================================== */
const bigOK = () => G.big < 3 && G.stats.time - (G.lastBig || -999) > 120;
function bigHit() { G.big++; G.lastBig = G.stats.time; }
function updScenes(dt) {
  const s = G.sc, st = stage(), T0 = G.stats.time, quiet = !G.atk && !P.hurt && !G.siege && DIR.grace < G.t;
  /* 1. satu berdiri diam selangkah di belakangmu */
  if (!s.creepDone && !s.creep && !s.k && st >= 1 && bigOK() && quiet && DIR.relief <= 0 && G.t > (s.creepT || 0) && P.on_ && P.lit < .3 && P.sp > 1 && T0 > 110) { const A = act().filter(A => A.st === 'stalk' && A.d < 14 && viewA(A.x, A.z) > 1.1).sort((a, b) => a.d - b.d)[0]; if (A) { s.creep = A; A.task = { k: 'creep' }; A.near = 0; aSet(A, 'creep'); A.mute = true; A.rep = 0; noPath(A); } else s.creepT = G.t + 2; }
  /* 2. api padam; tiap percikan memperlihatkan lebih banyak mata */
  if (!s.blowDone && !s.k && !s.creep && st >= 2 && bigOK() && quiet && DIR.relief <= 0 && P.on_ && P.lit < .2) { const l = act().filter(A => !A.hid && A.d < 16 && A.st === 'stalk'); if (l.length >= 3 && !Level.bulbs.some(b => b.v > .3 && pd(b.x, b.z) < 11)) { s.k = 'blow'; s.t = 0; s.ph = 0; if (G.knock) { const A = G.knock.A; dropTask(A); aSet(A, 'stalk'); } Snd.play('timber_creak', { vol: .8 }); Snd.duck(.9, 7); } }
  if (s.k === 'blow') {
    DIR.relief = 0; for (const A of T) if (A.on && A.st === 'rest' && !A.hid) { aSet(A, 'stalk'); A.rep = 0; }
    s.t += dt; if (s.ph === 0) { P.gust = 4.2; if (s.t > 1.5) { s.ph = 1; s.t = 0; snuff('blow'); s.blowDone = 1; G.eyeMax = 0; G.onLight = () => { bigHit(); Snd.play('sting', { vol: .9 }); G.shake = .5; let n = 0; for (const A of T) if (A.on && !A.hid && A.d < 12 && A.st !== 'chew') { n++; aSet(A, 'freeze'); A.fz = rand(.7, 1.3); A.dk = -9; } act().filter(A => !A.hid).slice(0, 3).forEach((A, i) => aSay(A, 'tro_hiss', { delay: i * .13, vol: .9 })); s.k = null; G.eyeMax = 99; DIR.men = 1; DIR.build = 60; if (n > 2) after(2.5, () => sub('Tadi cuma dua.', 3)); }; } }
    else { G.eyeMax = [0, 1, 2, 4, 5][Math.min(4, G.spkN || 0)]; if (s.t > 14 && !P.on_) { s.k = null; G.eyeMax = 99; G.onLight = null; } }
  }
  /* 3. bohlam mati satu per satu ke arahmu */
  if (s.bulbs) { const q = s.bulbs; q.t -= dt; if (q.t <= 0) { q.t = q.l.length < 3 ? 1.5 : .95; const j = q.l.shift(); if (j === undefined) { s.bulbs = null; sectorDie(q.i); P.gust = Math.max(P.gust, 3.4); } else { const b = D.sectors[q.i].bulbs[j]; Level.setBulb(q.i, j, 0); DIR.sign = 0; Snd.play('spark', { pos: [b.x, b.y, b.z], vol: .7, ref: 6 }); Snd.play('knock1', { pos: [b.x, b.y, b.z], vol: .5, ref: 6 }); G.relit = 1; } } }
  /* 4. Induk melintas */
  if (!s.indukDone && !s.k && !s.creep && st >= 2 && quiet && !G.chew && !s.bulbs) { const d = pd(D.induk.x, D.induk.z); if (d < 15 && d > 3.5 && losP(D.induk.x, D.induk.z)) startInduk(); } if (s.k === 'induk') updInduk(dt);
}
function creepTick(A, dt) {
  const tx = P.x - Math.cos(P.yaw) * 1.3, tz = P.z - Math.sin(P.yaw) * 1.3, v = viewA(A.x, A.z), tr = Math.abs(angDiff(A.py === undefined ? P.yaw : A.py, P.yaw)) / Math.max(dt, 1e-4); A.py = P.yaw; A.stT = 1; A.crT = 0; if (tr > 1.1) A.tw = .3; else A.tw = (A.tw || 0) - dt;
  if (v < .85 && A.d < 3.4 && A.los && (P.on_ || A.d < 2.2)) { A.mute = false; A.task = null; G.sc.creep = null; G.sc.creepDone = 1; bigHit(); aSet(A, 'boo'); Snd.duck(1, 3); Snd.play('sting', { vol: 1.1 }); aSay(A, 'tro_hiss', { vol: 1.4, ref: 5 }); G.shake = .7; A.jawT = .5; DIR.men = 1; DIR.build = 60; return; }
  if (A.ex > .5 && A.d >= 3.4 || P.lit > .45 || !P.on_ || A.t > 50) return flee(A, false, true);
  if (A.near > 0 && A.tw > 0 && A.d < 2.1) { A.want = 0; A.spd = damp(A.spd, 0, 14, dt); A.yaw += clamp(angDiff(A.yaw, Math.atan2(P.z - A.z, P.x - A.x)), -dt * 9, dt * 9); }
  else if (hyp(tx - A.x, tz - A.z) < .45) { A.near += dt; A.want = 0; A.spd = damp(A.spd, P.sp, 8, dt); A.yaw += clamp(angDiff(A.yaw, Math.atan2(P.z - A.z, P.x - A.x)), -dt * 7, dt * 7); if (A.near > 7 && (A.ck = (A.ck || 0) - dt) < 0) { A.ck = rand(2.6, 4); Snd.play('tro_click', { pos: [A.x, 1, A.z], vol: .55, ref: 1.2, reverb: 0 }); DIR.sign = 0; } const q = Level.collide(damp(A.x, tx, 6, dt), damp(A.z, tz, 6, dt), .22); A.x = q[0]; A.z = q[1]; }
  else { A.rep -= dt; if (A.rep <= 0 || !A.path) { A.rep = .3; if (Nav.clear(A.x, A.z, tx, tz)) { noPath(A); A.path = [[tx, tz]]; } else tGo(A, tx, tz, sneak(A)); } A.want = Math.max(1.9, P.sp + 1.3); moveTro(A, dt); }
}
function startInduk() { const s = G.sc, f = D.induk.from, t = D.induk.to; s.k = 'induk'; s.t = 0; s.ph = 0; s.warn = 0; s.wT = 0; s.n0 = 0; s.stop = 0; I.x = f.x; I.z = f.z; I.to = t; I.yaw = Math.atan2(t.z - f.z, t.x - f.x); I.spd = 0; G.hush = 1; relief(45); for (const A of T) if (A.on && !A.hid) flee(A, true, A.d > 9); Snd.duck(.97, 9); }
function updInduk(dt) {
  const s = G.sc, d = pd(I.x, I.z); s.t += dt; s.wT -= dt; DIR.sign = 0; DIR.relief = Math.max(DIR.relief, 8); I.jawT = .05; I.hyT = 0; I.lisT = .4; const mv = (v) => { I.spd = damp(I.spd, v, 3, dt); I.x += Math.cos(I.yaw) * I.spd * dt; I.z += Math.sin(I.yaw) * I.spd * dt; }, at = [I.x, 2, I.z], away = hyp(I.to.x - I.x, I.to.z - I.z), mid = Math.abs((D.induk.x - I.x) * Math.cos(I.yaw) + (D.induk.z - I.z) * Math.sin(I.yaw));
  if (s.ph === 0) { I.on = false; if (s.t > s.n0 * 1.35 + 1.2) { s.n0++; Snd.play('induk_step', { pos: [I.x, 0, I.z], vol: .55 + s.n0 * .14, ref: 9, reverb: .8, muffle: .3 }); G.shake = Math.max(G.shake, .1 + s.n0 * .04); } if (s.t > 2 && !s.say) { s.say = 1; sub('Yang kecil-kecil pergi semua.', 3.5); } if (s.t > 5.4) { s.ph = 1; I.on = true; after(.6, () => sub('Jangan bergerak.', 3)); } return; }
  if (P.noise > .36 && s.wT <= 0 && s.ph < 5 && d < 20) { s.warn++; s.wT = 1.5; if (s.warn >= 3) { s.ph = 5; s.t = 0; Snd.play('induk_roar', { pos: at, vol: 1.4, ref: 9 }); G.shake = 1; } else { s.ph = 3; s.t = 0; Snd.play('induk_breath', { pos: at, vol: 1.2, ref: 7 }); if (s.warn === 2) sub('Ia mendengar langkahmu.', 3); } }
  if (s.ph === 1) { mv(1.7); if (mid < 1.5 && !s.stop) { s.stop = 1; s.ph = 2; s.t = 0; Snd.play('induk_breath', { pos: at, vol: 1.1, ref: 7, delay: .8 }); } if (away < .9 || s.t > 32) endInduk(); }
  else if (s.ph === 2) { mv(0); I.lisT = 1; I.hyT = clamp(angDiff(I.yaw, Math.atan2(P.z - I.z, P.x - I.x)), -1.1, 1.1); I.jawT = s.t > 1.5 && s.t < 3.4 ? .35 : .08; if (s.t > 4.6) { s.ph = 1; s.t = 14; } }
  else if (s.ph === 3) { I.lisT = 1; I.yaw += clamp(angDiff(I.yaw, Math.atan2(P.z - I.z, P.x - I.x)), -dt * 1.1, dt * 1.1); mv(s.warn > 1 && d > 4.5 && s.t < 2.6 ? 1.2 : 0); I.jawT = .4; if (s.t > 4.2) { s.ph = 4; s.t = 0; } }
  else if (s.ph === 4) { I.yaw += clamp(angDiff(I.yaw, Math.atan2(I.to.z - I.z, I.to.x - I.x)), -dt * 1.3, dt * 1.3); mv(s.t > 1 ? 1.7 : 0); if (away < 1 || s.t > 22) endInduk(); }
  else if (s.ph === 5) { I.jawT = .9; I.roarT = s.t < 1 ? 1 : .3; I.rep = (I.rep || 0) - dt; if (I.rep <= 0) { I.rep = .4; I.path = Nav.path(I.x, I.z, P.x, P.z); I.pi = 1; } let g = [P.x, P.z]; if (I.path && I.path.length && !Nav.clear(I.x, I.z, P.x, P.z)) { while (I.pi + 1 < I.path.length && Nav.clear(I.x, I.z, ...I.path[I.pi + 1])) I.pi++; g = I.path[Math.min(I.pi, I.path.length - 1)]; } I.yaw += clamp(angDiff(I.yaw, Math.atan2(g[1] - I.z, g[0] - I.x)), -dt * 5, dt * 5); mv(s.t < .7 ? 0 : 5.6); if (d < 2.1) { if (G.dbg.god) return endInduk(); startKill(I, 'induk'); } }
}
function endInduk() { const s = G.sc; s.k = null; s.indukDone = 1; I.on = false; I.x = D.nest.x; I.z = D.nest.z; G.hush = 0; relief(16); sub('Napasnya hilang. Tunggu sebentar lagi.', 3); }

/* ============================ PANEL DAN DEREK ============================== */
const TUJUAN = () => P.on < 4 ? (P.on ? `${4 - P.on} panel lagi. Dereknya butuh keempat sektor.` : 'Cari panel listrik. Ada empat.') : G.winch === 2 ? 'Naik ke lori di stasiun lori.' : G.winch ? 'Bertahan sampai derek siap.' : 'Putar derek di ruang mesin.';
function throwPanel(i) {
  const p = D.panels[i], first = !G.thrown[i], at = [p.x, p.y || 1.3, p.z]; G.pan[i] = { t: 0 }; Snd.play('panel_throw', { pos: at }); Snd.play('power_up', { pos: at, delay: .35 }); if (G.chew && G.chew.i === i) { const A = G.chew.A; dropTask(A); aSet(A, 'stalk'); }
  after(.45, () => { G.sec[i] = 1; G.lampT[i] = 1; G.relit = 1.3; }); if (!first) { G.chewT = Math.max(G.chewT || 0, G.t + 45); sub(`Sektor ${nama(D.sectors[i].name)} menyala lagi.`, 3); return; }
  G.thrown[i] = 1; P.on++; G.ck = i; G.chewT = G.t + (P.on === 1 ? 38 : 55); G.knockT = Math.max(G.knockT || 0, G.t + 26); { const q = G.t - (G.relEnd || 0); if (P.on === 1 || q > 40) relief(P.on === 4 ? 12 : rand(16, 24)); else if (DIR.relief < 6) DIR.relief = 6; } obj(TUJUAN(), 9);
  if (P.on === 1) after(3.5, () => sub('Di bawah bohlam mereka tidak berani mendekat. Selama bohlamnya menyala.', 6)); else if (P.on === 2) after(3, () => { sub('Jauh di bawah, ada yang ikut bangun.', 4); Snd.play('induk_moan', { pos: [D.nest.x, 1.5, D.nest.z], muffle: .4, reverb: 1, max: 140 }); G.shake = .3; }); else if (P.on === 3) after(3, () => sub('Suara cakar di balik dinding sekarang tidak berhenti.', 4)); else after(3, () => sub('Keempat sektor menyala. Ruang mesin, sekarang.', 5));
}
function startWinch() { if (G.winch) return; G.winch = 1; G.wt = 0; G.siege = 1; DIR.relief = 0; const w = D.winch; G.lW = Snd.loop('winch', { pos: [w.x, w.y || 1.2, w.z] }); sub('Derek berputar. Suaranya terdengar sampai ke bawah.', 4); obj(TUJUAN(), 8); G.atkCd = G.t + 4; for (const A of T) if (A.on && A.st === 'rest') { aSet(A, 'stalk'); A.rep = 0; } }
function updWinch(dt) {
  if (G.winch !== 1) return; const a = G.wt; G.wt += dt; for (const k of [5, 10.5]) if (a < k && G.wt >= k) { G.dip = 3; G.relit = .25; Snd.play('power_die', { vol: .5 }); after(3.1, () => { G.relit = .3; }); if (k === 5) sub('Dereknya menyedot daya. Bohlamnya meredup.', 3.5); }
  if (G.wt > 15) { G.winch = 2; if (G.lW) G.lW.stop(1.2); G.lW = null; Snd.play('metal_bang', { pos: [D.cart.x, .8, D.cart.z] }); sub('Rantainya terkait. Lorinya siap.', 4); obj(TUJUAN(), 12); }
}
function updLamps(dt) {
  if (G.dip > 0) G.dip -= dt; for (let i = 0; i < 4; i++) { const pn = G.pan[i]; if (pn && pn.t < 1) { pn.t = Math.min(1, pn.t + dt * 4); Level.setPanel(i, pn.t); }
    if (G.sc.bulbs && G.sc.bulbs.i === i) continue; const up = G.lampT[i]; G.lampV[i] = up > G.lampV[i] ? Math.min(up, G.lampV[i] + dt * 1.1) : Math.max(up, G.lampV[i] - dt * 3); let v = G.lampV[i]; if (up && v < 1) v *= N.vn(G.t * 5, i, 64) > .5 ? 1 : .35; if (v > .9 && G.chew && G.chew.on && G.chew.i === i) v *= N.vn(G.t * 5.5, 7, 64) > .56 ? lerp(1, .35, calm()) : 1; if (G.dip > 0) v *= .16 + .1 * N.vn(G.t * 4, 3, 64); if (Math.abs(v - G.lampS[i]) > .02 || v !== G.lampS[i] && (v === 0 || v === 1)) { G.lampS[i] = v; Level.setLamp(i, v); } }
  if (G.relit > 0 && (G.relit -= dt) <= 0) { G.relit = 0; Nav.relight(); shadeItems(); }
}
const encM = (v) => Math.sqrt(clamp(v, 0, 1)), mulAt = (x, z) => { const l = Level.light(x, 1, z); return [encM(l[0] / 3), encM(l[1] / 3), encM(l[2] / 3), encM(l[3])]; };
function shadeItems() { for (const q of G.items) if (!q.got) q.dyn.mul = mulAt(q.x, q.z); }

/* ============================ LORI ========================================= */
const LEN = () => D.incline.len;
/* sumbu di titik rel: maju, atas, kanan; w = dinding (-1 kiri, 1 kanan), k = seberapa menempel */
function railBase(s) { const o = Level.railPoint(s, 0, 0), a = Level.railPoint(s, 1, 0), b = Level.railPoint(s, 0, 1), S = [a[0] - o[0], a[1] - o[1], a[2] - o[2]], U = [b[0] - o[0], b[1] - o[1], b[2] - o[2]]; return { o, S, U, F: [U[1] * S[2] - U[2] * S[1], U[2] * S[0] - U[0] * S[2], U[0] * S[1] - U[1] * S[0]] }; }
function railM(s, u, v, w, k, flip, sc) {
  const b = railBase(s), a = k * 1.25 * (w || 0), c = Math.cos(a), n = Math.sin(a), g = flip ? -1 : 1, m = new Float32Array(16), q = sc || 1; m[15] = 1;
  for (let i = 0; i < 3; i++) { const Y = b.U[i] * c - b.S[i] * n, Z = b.S[i] * c + b.U[i] * n; m[i] = b.F[i] * g * q; m[4 + i] = Y * q; m[8 + i] = Z * g * q; m[12 + i] = b.o[i] + b.S[i] * u + b.U[i] * v; } return m;
}
function clearFlares() { for (const f of G.fl) { f.snd.stop(.1); const i = R.dyn.indexOf(f.dyn); if (i >= 0) R.dyn.splice(i, 1); } G.fl = []; if (P && P.hs) { P.hs.stop(.1); P.hs = null; } if (P) P.hand = 0; }
function startRide() {
  $('room').style.opacity = 0; G.rmT = 0; P.room = '';
  for (const A of T) { dropTask(A); noPath(A); } G.siege = 0; G.hush = 0; G.atk = null; G.sc.k = null; G.sc.bulbs = null; I.on = false; G.eyeMax = 99; G.onLight = null; G.rideCk = 1; clearFlares();
  Q = { s: 0, v: 0, t: 0, eye: [0, 0, 0], yr: Level.rail(0).yaw, rush: 6, ind: { st: 'wait', gap: 34, t: 0 }, hits: 0, miss: 0, fin: 0, B: D.incline.bulbs.map((b, i) => ({ s: b.s, v: 1, early: i % 2 === 1 && i > 2 })), end: 0, floor: (f) => { f.rs = railNear(f.p, Q.s - 6); return Level.railPoint(f.rs, 0, 0)[1]; } };
  Level.finale(true); D.incline.bulbs.forEach((b, i) => Level.inclineLamp(i, 1)); G.st = 'ride'; P.crouch = false; P.hurt = false; P.heal = 0; P.gust = 0; P.on_ = true; P.dim = false; P.fuel = Math.max(P.fuel, .8); P.flares = Math.max(P.flares, 4); P.yaw = Q.yr + Math.PI; P.pitch = -.12; P.h = EYE; P.run = false; P.sp = 0; gaugeT = 0; $('prompt').style.display = 'none'; G.pt_ = '';
  T.forEach((A, i) => { A.on = true; A.hid = true; A.mute = false; A.rd = 'lurk'; A.st = 'ride'; A.t = 0; A.rs = -9 - i * 2.2; A.tg = 9 + i; A.w = [0, 1, -1, 0, 1][i]; A.lane = [-.6, 0, 0, .7, 0][i]; A.k = 0; A.rx = 0; A.fall = 0; A.jawT = 0; A.reT = 0; A.front = false; A.aim = null; A.y = 0; }); I.rs = -40;
  Q.snd = Snd.loop('cart_roll', { pos: [D.cart.x, .5, D.cart.z], vol: .9 }); Q.wn = Snd.loop('winch', { pos: [D.cart.x, 1, D.cart.z], vol: .3 }); Snd.play('metal_bang', { vol: .8 }); G.shake = .5; sub('Empat suar di dalam lori. Mereka datang dari belakang.', 5); obj('Jaga lampu sampai ke atas.', 6);
}
function railNear(p, s0) { let b = s0, m = 1e9; for (let s = Math.max(0, s0 - 24); s < s0 + 26; s += .8) { const q = Level.railPoint(s, 0, 0), d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d < m) { m = d; b = s; } } return b; }
const rideAim = (s, u, v) => { const p = Level.railPoint(s, u, v), d = dirOf(P.yaw, P.pitch), e = Q.eye, x = p[0] - e[0], y = p[1] - e[1], z = p[2] - e[2], l = Math.hypot(x, y, z) || 1; return (x * d[0] + y * d[1] + z * d[2]) / l; };
function rideThrow(f, v) {
  const n = Q.ind, b = Level.rail(Q.s).d, p = I.mw && I.on ? I.mw : Level.railPoint(I.rs, 0, 2), e = Q.eye, d = [p[0] - e[0], p[1] - e[1], p[2] - e[2]], l = Math.hypot(...d), w = dirOf(P.yaw, P.pitch), c = (d[0] * w[0] + d[1] * w[1] + d[2] * w[2]) / l; for (let i = 0; i < 3; i++) f.v[i] += b[i] * Q.v; f.rs = Q.s;
  if (n.st === 'roar' && c > .93 && l < 14) { f.goal = 1; f.fly = (f, dt) => { const m = I.mw || p, x = m[0] - f.p[0], y = m[1] - f.p[1], z = m[2] - f.p[2], q = Math.hypot(x, y, z), k = Math.min(1, 15 * dt / Math.max(q, .01)); f.p = [f.p[0] + x * k, f.p[1] + y * k, f.p[2] + z * k]; if (q < .5) { f.fly = null; f.t = Math.min(f.t, 1.2); f.land = true; indukHit(); } }; } else if (n.st === 'come' || n.st === 'follow') { if (c > .9 && !G.tWait) { G.tWait = 1; sub('Tunggu ia mengaum. Mulutnya harus terbuka.', 4); } }
}
function indukHit() { const n = Q.ind; Q.hits++; n.st = 'hurt'; n.t = 0; Snd.play('tro_yelp', { pos: I.mw, rate: .4, vol: 1.6 }); Snd.play('induk_roar', { pos: I.mw, rate: .8, vol: 1.2, delay: .2 }); G.shake = .9; for (let i = 0; i < 40; i++) G.parts.push({ p: I.mw.slice(), v: [rand(-3, 3), rand(-1, 4), rand(-3, 3)], l: rand(.4, 1), s: .02, c: [1.6, 1.2, .8], u: 0, g: 6 }); if (Q.hits === 1) after(1.2, () => sub('Kena. Ia masih mengejar.', 3)); }
function updRide(dt) {
  const q = Q, n = q.ind, L = LEN(), h = Input.hit; q.t += dt; look(dt); light(dt); if (h.KeyG || h.Mouse0 && Input.locked) useFlare(true); if (h.KeyQ || h.Mouse2 && Input.locked) useFlare(false); if (P.rT > .05 || !P.on_) { $('prompt').style.display = 'block'; if (G.pt_ !== 'r') { G.pt_ = 'r'; $('prompt').firstElementChild.innerHTML = '<b>R</b>Tahan: nyalakan lampu'; } $('prompt').lastElementChild.style.width = clamp(P.rT / 2, 0, 1) * 100 + '%'; } else { $('prompt').style.display = 'none'; G.pt_ = ''; }
  let sp = 2.5; if (q.t < 2.2) sp = 0; if (q.s > 118 && !q.fin) { sp = .5; if (!q.st) { q.st = 1; sub('Dereknya tersendat.', 3); Snd.play('timber_creak', { vol: 1 }); } } if (q.s > L - 9) sp = 1.5; q.v = damp(q.v, sp, 1.4, dt); q.s += q.v * dt; const r = Level.rail(q.s); P.yaw += angDiff(q.yr, r.yaw); q.yr = r.yaw; const bump = (N.vn(G.t * 9, 2, 256) - .5) * .03 * Math.min(1, q.v);
  D.cart.dyn.m = railM(q.s, 0, bump * .4, 0, 0, false); D.cart.dyn.c = Level.railPoint(q.s, 0, .6); D.cart.dyn.mul = rideMul(q.s); q.eye = Level.railPoint(q.s - .1, 0, 1.62 + bump); P.x = q.eye[0]; P.z = q.eye[2]; q.snd.set({ pos: D.cart.dyn.c, rate: .6 + q.v * .28, vol: .35 + q.v * .25 }); q.wn.set({ pos: Level.railPoint(q.s + 9, 0, 1) });
  /* bohlam di belakang mati satu per satu; sebagian di depan mati lebih dulu */
  let lim = -99; q.B.forEach((b, i) => { if (b.v > 0 && (b.s < q.s - 6.5 || b.early && b.s < q.s + 17 || n.st !== 'wait' && !q.fin)) { if (!b.d) { b.d = 1; if (Math.abs(b.s - q.s) < 30) Snd.play('spark', { pos: D.incline.bulbs[i].p, vol: .8 }); } b.v = Math.max(0, b.v - dt * 5); Level.inclineLamp(i, b.v); } if (b.v > .5 && b.s < q.s + 3) lim = Math.max(lim, b.s); }); q.pool = q.B.some(b => b.v > .5 && Math.abs(b.s - q.s) < 5); P.lit = q.pool ? .6 : 0; if (P.hurt && q.pool) { P.heal += dt / 9; if (P.heal >= 1) { P.hurt = false; P.heal = 0; } }
  /* kawanan */
  const late = smooth(20, 100, q.s), ease = G.ease || 1, away = n.st !== 'wait' && n.st !== 'hurt' && n.st !== 'gone'; let rushing = 0; for (const A of T) if (A.rd === 'rush') rushing++; q.rush -= dt; if (q.rush < 0 && !away && !q.fin && q.s > 5 && rushing < (q.s > 40 ? 2 : 1) && !G.dbg.calm) { const l = T.filter(A => A.rd === 'lurk' && A.rs > .5); if (l.length) { const A = pickOf(l); A.rd = 'rush'; A.rx = 0; A.t = 0; A.front = false; if (q.s > 34 && (q.fr = (q.fr || 0) + 1) % 4 === 0 && !q.pool) { A.front = true; A.rs = q.s + 13; A.w = pickOf([-1, 1]); A.lane = 0; if (!q.tf) { q.tf = 1; after(.5, () => sub('Ada yang di depan.', 2.5)); } } else { A.w = pickOf([-1, 0, 1]); A.lane = A.w ? 0 : rand(-.8, .8); } aSay(A, 'tro_hiss', { vol: 1 }); } q.rush = lerp(3.3, 1.9, late) / ease; }
  for (const A of T) {
    A.t += dt; const gap = q.s - A.rs, ag = Math.abs(gap), u = A.w ? A.w * lerp(.9, 1.45, A.k) : A.lane, v = .35 + A.k * .95; A.hid = A.rs < .3 || A.rd === 'gone' && gap > 24; A.k = damp(A.k, A.w ? 1 : 0, 2.6, dt); A.uv = [u, A.k * 1.05]; A.crT = .25; A.jawT = A.rd === 'rush' ? .2 + .5 * smooth(5, 2, ag) : 0; const lit = !A.hid && P.on_ && !P.dim && ag < 12 && rideAim(A.rs, u, v) > lerp(.955, .9, smooth(3, 1.4, ag)); A.ex = lit ? 1 : 0; let vs = q.v;
    let fl = P.hand > 0 && ag < P.handR; for (const f of G.fl) if (f.land && !f.goal && Math.abs((f.rs || 0) - A.rs) < 2.4) fl = true;
    if (A.rd === 'lurk') { if (A.tg < 8 || Math.random() < dt * .3) A.tg = rand(8, 13); vs = q.v + clamp(gap - A.tg, -3, 3.4); if (lit) A.tg = Math.min(15, A.tg + dt * 3); if (away || q.fin) A.rd = 'gone'; }
    else if (A.rd === 'rush') { vs = A.front ? -1.1 : q.v + lerp(2.1, 2.9, late) * ease; if (!A.front && lim > 0 && A.rs > lim - 4) vs = Math.min(vs, 0); A.rx = lit ? A.rx + dt : Math.max(0, A.rx - dt * .7); if (A.rx > .3 || fl) { A.rd = 'fall'; A.fall = rand(1.5, 2.4); aSay(A, 'tro_yelp', { vol: .9 }); G.fend = (G.fend || 0) + 1; } else if (ag < 1.55) { if (G.dbg.god) { A.rd = 'fall'; A.fall = 2; } else rideBite(A); if (G.st !== 'ride') return; } if (A.t > 11) A.rd = 'lurk'; }
    else if (A.rd === 'fall') { A.fall -= dt; vs = A.front ? q.v * .2 - 1 : q.v - 4.2; if (A.fall <= 0 && gap > 3 || A.fall < -3) { A.rd = 'lurk'; A.front = false; A.tg = rand(9, 13); } } else if (A.rd === 'gone') { vs = q.v - 4; if (!away && !q.fin && n.st === 'hurt' && n.t > 1.5) { A.rd = 'lurk'; A.rs = Math.max(A.rs, q.s - 22); } }
    if (fl && A.rd !== 'rush' && !A.front) vs = Math.min(vs, 0); A.flT = A.rd === 'fall' && A.fall > .6 ? 1 : 0; A.spd = damp(A.spd, Math.abs(vs) + (A.front ? 1.5 : 0), 8, dt); A.back = vs < -.3 && !A.front; A.rs = clamp(A.rs + vs * dt, -14, q.s + 14); const p = Level.railPoint(Math.max(0, A.rs), u, v); A.x = p[0]; A.y = p[1] - .4; A.z = p[2]; A.d = Math.hypot(p[0] - q.eye[0], p[1] - q.eye[1], p[2] - q.eye[2]); A.los = true;
  }
  updRideInduk(dt, n); if (G.st !== 'ride') return;
  if (q.fin && !q.rk) { q.rk = 1; after(.5, () => { Snd.play('rockfall', { pos: Level.railPoint(Math.max(0, I.rs), 0, 1), vol: 1.5, ref: 12 }); G.shake = 1.4; for (let i = 0; i < 50; i++) G.parts.push({ p: Level.railPoint(I.rs + rand(-1, 3), rand(-1.6, 1.6), 2.6), v: [rand(-1, 1), rand(-1, 0), rand(-1, 1)], l: rand(.8, 1.8), s: .12, c: [.12, .1, .08], u: 1, g: 5 }); }); after(5, () => sub('Di belakangmu tidak ada apa-apa lagi.', 4)); }
  if (q.s > L - 36 && !q.sf) { q.sf = 1; Level.surface(true); G.lB = Snd.loop('birds_dawn', { vol: .15 }); } if (q.sf && G.lB) G.lB.set({ vol: .15 + .7 * smooth(L - 30, L, q.s) }); if (q.s >= L + 1.5) toSurface();
}
const rideMul = (s) => { let k = 0; for (const b of Q ? Q.B : []) { const d = Math.abs(b.s - s); if (d < 7) k = Math.max(k, b.v * (1 - d / 7) ** 2 * .8); } const e = .25 * Math.exp(-Math.max(0, LEN() - s) / 7); return [encM(e), encM(e), encM(e), encM(k)]; };
function rideBite(A) {
  aSay(A, 'tro_bite', { vol: 1.3 }); A.biteT = .5; if (P.hurt) return startKill(A, 'ride'); P.hurt = true; P.heal = 0; G.shake = 1.2; R.post.red = .9; Snd.play('cloth_tear', { vol: 1 }); Snd.play('sting', { vol: .7 }); Q.rush = 4.5; for (const B of T) if (B.rd !== 'gone') { B.rd = 'fall'; B.fall = B === A ? 2.6 : 1.6; } sub('Tergigit. Sorot yang paling dekat.', 3.5);
}
function updRideInduk(dt, n) {
  n.t += dt; const q = Q, step = () => { q.sT = (q.sT || 0) - dt; if (q.sT < 0) { q.sT = .55; Snd.play('induk_step', { pos: Level.railPoint(Math.max(0, I.rs), 0, 0), vol: 1.1 }); G.shake = Math.max(G.shake, .28 * smooth(24, 7, n.gap)); } }; I.roarT = 0; I.jawT = .12; I.shk = 0; let c = 0;
  if (n.st === 'wait') { if (q.s > 58) { n.st = 'come'; n.t = 0; n.gap = 32; Snd.duck(1, 3); Snd.play('power_die', { vol: .8 }); sub('Mereka berhenti mengejar.', 3); G.shake = .4; } I.on = false; return; }
  if (n.st === 'come') { n.gap = Math.max(9, n.gap - dt * (n.gap > 14 ? 5.2 : 3)); step(); if (n.gap <= 9.05) { n.st = 'follow'; n.t = 0; } }
  else if (n.st === 'follow') { step(); n.gap = damp(n.gap, 9, 2, dt); if (n.t > 1.6) { n.st = 'roar'; n.t = 0; Snd.play('induk_roar', { pos: Level.railPoint(I.rs, 0, 2), vol: 1.4 }); G.shake = .9; if (!G.tMouth) { G.tMouth = 1; sub('Mulutnya. Lempar suar sekarang.', 3); } } }
  else if (n.st === 'roar') { c = smooth(0, .35, n.t); I.roarT = c; I.jawT = c; n.gap = damp(n.gap, 6.8, .8, dt); if (n.t > (G.stats.deaths > 1 ? 3.9 : 3.2) && !G.fl.some(f => f.fly)) { n.st = 'snap'; n.t = 0; } }
  else if (n.st === 'snap') { I.jawT = n.t < .55 ? .95 : .1; n.gap = n.t < .6 ? damp(n.gap, 2.7, 6, dt) : damp(n.gap, 10, 1.6, dt); if (n.t > .55 && !n.sn) { n.sn = 1; q.miss++; Snd.play('metal_bang', { vol: 1.2 }); G.shake = 1.4; if (G.dbg.god) q.miss = 0; if (q.miss >= 2) return startKill(I, 'mouth'); sub('Rahangnya mengenai lori. Sekali lagi dan habis.', 3.5); } if (n.t > 2.6) { n.sn = 0; n.st = 'follow'; n.t = 0; } }
  else if (n.st === 'hurt') { I.jawT = n.t < 1.2 ? .8 : .1; I.shk = n.t < 1.6 ? 1 : 0; n.gap = Math.min(34, n.gap + dt * (n.t < 1 ? 3 : 6)); if (q.hits >= 2) { if (n.t > 1) q.fin = 1; if (n.t > 6) n.st = 'gone'; } else if (n.t > 13) { n.st = 'come'; n.t = 0; n.gap = 26; Snd.duck(1, 2); } }
  I.rs = q.s - n.gap; I.on = n.gap < 32 && I.rs > 0 && n.st !== 'gone';
}

/* ============================ PERMUKAAN ==================================== */
function toSurface() {
  Level.finale(true); Level.surface(true); $('room').style.opacity = 0; G.rmT = 0; P.room = '';
  Q.snd.stop(1.5); Q.wn.stop(1.5); Q = null; const u = D.surface; G.st = 'surface'; G.su = { t: 0, n: 0, st: 0 }; for (const A of T) { A.on = false; A.hid = true; } I.on = false; P.x = u.x + 1.2; P.z = u.z; P.yaw = u.yaw + angDiff(u.yaw, P.yaw) * .12; P.sp = 0; P.vx = P.vz = 0; P.on_ = true; G.stats.end = G.stats.time; $('prompt').style.display = 'none'; sub('Udara.', 3); $('obj').style.opacity = 0; objT = 0;
}
function updSurface(dt) {
  const s = G.su, k = Input.k, u = D.surface; s.t += dt; look(dt); let mz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? .7 : 0), mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0); const c = Math.cos(P.yaw), n = Math.sin(P.yaw); P.vx = damp(P.vx, (c * mz - n * mx) * 1.7, 6, dt); P.vz = damp(P.vz, (n * mz + c * mx) * 1.7, 6, dt); const ox = P.x, oz = P.z; P.x = clamp(P.x + P.vx * dt, u.x + .4, u.x + 15); const w = P.x < u.x + 2 ? 1.2 : 5; P.z = clamp(P.z + P.vz * dt, u.z - w, u.z + w); const mv = hyp(P.x - ox, P.z - oz); P.bob += mv * 2; P.stepAcc += mv; if (P.stepAcc > 1.1) { P.stepAcc = 0; Snd.play('gravel', { vol: .4 }); } P.h = damp(P.h, EYE, 6, dt); P.lit = 1;
  const far = P.x - u.x; if (!s.sa && s.t > 4) { s.sa = 1; sub('Tahun 1931 mereka mengunci sangkar supaya tidak ada yang ikut naik.', 5); } if (!s.st && (far > 7 && s.t > 9 || s.t > 16)) { s.st = 1; s.e = 0; I.jaw = I.roarT = 0; if (G.lB) G.lB.stop(.4); G.lB = null; Snd.duck(1, 6); }
  if (s.st) {
    s.e += dt; if (!s.go) { s.go = 1; const ax = [-1.4, 2.6, -5.2, 5.4, .8]; T.forEach((A, i) => { A.st = 'fajar'; A.on = true; A.hid = false; A.los = true; A.mute = true; A.hole = null; A.x = Math.max(u.x + 33, P.x + 25) + i * .9; A.z = u.z + ax[i] * 1.5; A.to = [Math.min(u.x + 31, P.x + 7.5 + i * 1.5), u.z + ax[i]]; A.y = u.y - .06; A.w0 = i * .45; A.crT = .3; A.stT = 0; A.nerve = 0; }); }
    for (const A of T) { A.d = pd(A.x, A.z); const dx = A.to[0] - A.x, dz = A.to[1] - A.z, l = hyp(dx, dz), go = s.e > A.w0 && l > .3; A.spd = damp(A.spd, go ? 3.4 : 0, 4, dt); if (l > .1) { A.x += dx / l * Math.min(l, A.spd * dt); A.z += dz / l * Math.min(l, A.spd * dt); } A.yaw = Math.atan2(P.z - A.z, P.x - A.x); if (!go && s.e > 3) { A.crT = 0; A.stT = 1; } }
    if (s.e > 1.2 && s.n < 1 || s.e > 3 && s.n < 2 || s.e > 4.3 && s.n < 3) { const A = T[s.n++]; Snd.play('tro_click', { pos: [A.x, u.y + 1, A.z], vol: 1.3, ref: 8 }); }
    if (s.e > 4.6 && !I.on) { I.on = true; I.st = 'fajar'; I.x = Math.max(u.x + 36, P.x + 24); I.z = u.z - 2.2; I.spd = 1.6; I.lisT = 0; I.jawT = .1; } if (I.on) { I.yaw = Math.atan2(P.z - I.z, P.x - I.x); I.spd = damp(I.spd, s.e < 8.2 ? 2.1 : 0, 3, dt); I.x += Math.cos(I.yaw) * I.spd * dt; I.z += Math.sin(I.yaw) * I.spd * dt; if (s.e > 8.2) { I.jawT = .5; I.lisT = .5; } if ((s.is = (s.is || 0) - dt) < 0 && s.e < 8.4) { s.is = 1.1; Snd.play('induk_step', { pos: [I.x, u.y, I.z], vol: .9, ref: 9 }); G.shake = Math.max(G.shake, .14); } }
    if (s.e > 7 && !s.kn) { s.kn = 1; Snd.play('knock3', { pos: [u.x - 5, u.y, u.z], vol: 1.2 }); } if (s.e > 10.2 && s.st < 2) { s.st = 2; black(1, 1.4); after(1.8, win); }
  }
}
function win() {
  G.st = 'win'; Input.unlock(); stopLoops(.6); Snd.tension(0); Snd.heart(60, 0); const t = G.stats.end || G.stats.time, m = Math.floor(t / 60), s = Math.floor(t % 60), d = G.stats.deaths, x = ctx2('kW'); kapur(x, 'SATU NAIK', (620 - lebar('SATU NAIK', 60)) / 2, 6, 60, '#f2b83c', 6); turus(x, 41, (620 - lebarT(41, 34)) / 2, 112, 34);
  $('wT').textContent = 'Empat puluh satu orang tidak pernah naik. Kamu naik, dan lorong miringnya sekarang terbuka.'; $('wS').textContent = `${m} menit ${s} detik.  ${d ? 'Mati ' + d + ' kali' : 'Tidak pernah mati'}.  Catatan ${G.read || 0} dari 7.  Kawanan diusir ${G.fend || 0} kali.`; screen('win'); black(0, .8);
}

/* ============================ SERANGAN ===================================== */
function startKill(A, why) {
  if (G.st !== 'play' && G.st !== 'ride') return; const ride = G.st === 'ride', big = A === I, e = ride ? Q.eye.slice() : [P.x, G.eye, P.z]; G.st = 'kill'; G.kt = 0; G.why = why; G.atk = null; for (const B of T) dropTask(B); noPath(A); A.hid = false; A.on = true; A.st = 'kill'; A.t = 0; if (P.hs) { P.hs.stop(.1); P.hs = null; } P.hand = 0; Snd.duck(.95, .3); $('hud').style.display = 'none'; $('map').style.display = 'none';
  let a = Math.atan2(A.z - e[2], A.x - e[0]); if (ride && big) a = Q.yr + Math.PI; const k = G.k = { A, e, ride, big, yaw: P.yaw, pitch: P.pitch, a, cam: { p: e, yaw: P.yaw, pitch: P.pitch, roll: 0, fov: 1.16 } }; let b = 0, bd = a + Math.PI; if (!ride) for (let i = 0; i < 12; i++) { const y = a + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .5; let n = 0; while (n < 5 && Level.los(e[0], e[2], e[0] + Math.cos(y) * (n + .5), e[2] + Math.sin(y) * (n + .5))) n += .5; if (n > b + .4) { b = n; bd = y; } } k.dd = bd; k.dl = Math.max(.9, Math.min(4.2, b - .5));
}
function updKill(dt) {
  const k = G.k, t = G.kt += dt, A = k.A, big = k.big, e = k.e, c = k.a; if (t > 1.6 && Object.keys(Input.hit).length) k.skip = 1; const end = k.ride || big ? 2.4 : 5.4;
  if (t < 1.12) {
    k.yaw += angDiff(k.yaw, c) * Math.min(1, dt * 16); P.yaw = k.yaw;
    /* tampak tiga perempat dulu, lalu menoleh dan menelan layar */
    const rn = smooth(0, .12, t), lu = smooth(.38, .56, t), sh = t > .56 ? Math.sin(t * 43) : Math.sin(t * 31) * .25, sd = k.sd || (k.sd = Math.random() < .5 ? -1 : 1), ds = lerp(lerp(big ? 3.4 : 2.3, big ? 1.75 : .62, rn), big ? .5 : .14, lu) + sh * .012;
    k.pitch = damp(k.pitch, big ? lerp(.05, .17, lu) : lerp(-.10, .02, lu), 12, dt); P.pitch = k.pitch; A.yaw = c + Math.PI + sd * lerp(.78, .10, lu) + sh * .03; A.hy = 0; A.hp = lerp(.16, big ? 0 : .3, lu); A.tilt = sd * .22 * (1 - lu) + sh * .06; A.jawK = lerp(t < .1 ? .2 : .6, big ? .88 : .74, lu) + sh * .04; A.bite = lerp(.25, 1, lu);
    A.aim = [e[0] + Math.cos(c) * ds - Math.sin(c) * sd * (big ? .16 : .06) * (1 - lu), e[1] - lerp(big ? -.05 : .12, big ? -.42 : -.09, lu), e[2] + Math.sin(c) * ds + Math.cos(c) * sd * (big ? .16 : .06) * (1 - lu)]; k.cam = { p: e, yaw: k.yaw, pitch: k.pitch, roll: sh * .02, fov: 1.16 - .28 * lu };
    if (t > .36 && !k.s) { k.s = 1; Snd.play(big ? 'induk_roar' : 'tro_bite', { vol: 1.5, ref: 12 }); if (!big) Snd.play('tro_hiss', { vol: 1.6, rate: .8, ref: 9 }); Snd.play('sting', { vol: 1.2 }); G.shake = 1.4; } if (t > .95 && !k.b) { k.b = 1; R.post.red = .95; Snd.play('cloth_tear', { vol: 1.2 }); Snd.play('metal_bang', { vol: .5 }); } R.post.glitch = t > .4 && t < .5 ? .25 * calm() : 0; R.post.fade = t > 1.02 ? 0 : 1;
  } else if (k.ride || big) R.post.fade = 0;
  else {
    /* tergeletak, diseret menjauh dari lampu yang masih menyala */
    if (!k.f) { k.f = 1; A.aim = null; A.y = 0; A.bite = 0; A.jawK = .1; A.tilt = 0; R.post.glitch = 0; const s = Math.sin(c), q = Math.cos(c), p = Level.collide(e[0] - Math.cos(k.dd) * .7 + s * .5, e[2] - Math.sin(k.dd) * .7 - q * .5, .25); A.x = p[0]; A.z = p[1]; A.yaw = k.dd; A.spd = 0; Snd.play('drag', { vol: 1 }); Snd.play('breath_scared', { vol: .8, rate: .8 }); let i = 0; for (const B of T) if (B !== A && B.on && B.d < 30) { const y = k.dd + Math.PI + [0, .55, -.6, 1.05, -1.1][++i] , q2 = [0, 2.3, 2.7, 2.1, 2.4][i], w = Level.collide(e[0] + Math.cos(y) * q2, e[2] + Math.sin(y) * q2, .25); B.hid = false; B.st = 'ring'; if (B.d > 9) { const g = Nav.near(lerp(B.x, w[0], .5), lerp(B.z, w[1], .5)); if (g >= 0) { B.x = Nav.X(g); B.z = Nav.Z(g); } } tGo(B, w[0], w[1]); } }
    const u = t - 1.12, m = Math.min(k.dl, .75 + Math.max(0, u - .13 * Math.sin(u * 5.2)) * .95), x = e[0] + Math.cos(k.dd) * m, z = e[2] + Math.sin(k.dd) * m; k.cam = { p: [x, .30 + .03 * Math.sin(u * 5.2), z], yaw: k.dd + Math.PI + .06 * Math.sin(u * 2.6), pitch: .13, roll: .34 - .1 * Math.sin(u * 2.6), fov: 1.12 }; R.post.fade = Math.min(smooth(0, .5, u), 1 - smooth(end - 1.9, end - 1.3, u)); R.post.red = damp(R.post.red, .06, 3.4, dt); if (u > 2 && !k.d2) { k.d2 = 1; Snd.play('drag', { vol: .9 }); Snd.play('tro_click', { pos: [e[0], .8, e[2]], vol: 1.2 }); } for (const B of T) if (B.st === 'ring') { B.want = 2.6; B.d = hyp(B.x - x, B.z - z); B.los = true; if (moveTro(B, dt)) B.yaw += clamp(angDiff(B.yaw, Math.atan2(z - B.z, x - B.x)), -dt * 5, dt * 5); B.stT = 1; } A.yaw += clamp(angDiff(A.yaw, Math.atan2(z - A.z, x - A.x)), -dt * 4, dt * 4); A.stT = 1;
  }
  if (t > end || k.skip && t > 1.6) dead();
}
function stopLoops(s) { for (const l of G.loops || []) l && l.stop && l.stop(s); G.loops = []; for (const k of ['lW', 'lB', 'lHiss', 'lBuzz']) if (G[k]) { G[k].stop(s); G[k] = null; } if (Q) { Q.snd.stop(s); Q.wn.stop(s); } if (P && P.hs) { P.hs.stop(s); P.hs = null; } for (const f of G.fl) f.snd.stop(s); }
function dead() {
  G.st = 'dead'; G.stats.deaths++; G.ease = G.stats.deaths > 1 ? .85 : 1; Input.unlock(); stopLoops(.4); R.post.fade = 0; $('dTip').textContent = TIPS[G.why] || TIPS.back; const x = ctx2('kD'), n = Math.min(60, 41 + G.stats.deaths); kapur(x, 'PADAM', (620 - lebar('PADAM', 74)) / 2, 6, 74, '#c4391f', 8); turus(x, n, Math.max(6, (620 - lebarT(n, 34)) / 2), 120, 34, 41); screen('dead'); Snd.tension(0); Snd.heart(60, 0);
}

/* ============================ RUPA KAWANAN ================================= */
/* cakar menjulur ke depan di kiri kanan bawah bingkai, bukan ke atas kepala */
function cakar(rig, b, up) { for (let s = 0; s < 2; s++) { const z = s ? -1 : 1, i = 20 + s * 3; rig.set(i, 0, z * .34, up); rig.set(i + 1, 0, z * -.12, -.45); rig.set(i + 2, 0, 0, .25 + Math.sin(G.t * 23 + s * 2) * .12); } rig.pose(); }
/* buang bulu tengkuk yang menembus kerongkongan; terlihat sebagai serpihan abu saat mulut menganga ke kamera */
function bersihMulut(k) {
  const o = [], e = k.eyeV ? k.eyeV[1] : 1e9, ax = (t, j) => (k.p[k.i[t] * 3 + j] + k.p[k.i[t + 1] * 3 + j] + k.p[k.i[t + 2] * 3 + j]) / 3;
  for (let t = 0; t < k.i.length; t += 3) { const x = ax(t, 0) - .7, y = ax(t, 1) - 1.2; if (k.i[t] >= e && x > -.05 && x < .08 && y > -.06 && y < .03 && Math.abs(ax(t, 2)) < .04) continue; o.push(k.i[t], k.i[t + 1], k.i[t + 2]); }
  k.i = o;
}
function animTro(A, dt) {
  const s = A.sk, hole = A.hole && (A.st === 'peek' || A.st === 'out') ? A.hole : A, ride = A.st === 'ride'; A.eyeW.length = 0; if (!A.on || A.hid || !ride && G.st === 'play' && (A.d > 38 || !Level.visible(hole.x, hole.z))) { s.hide = true; if (!A.on || A.hid) return; } else s.hide = false; s.mesh = A.st === 'kill' || A.dc < (Q || G.siege || G.st === 'play' && G.hi2 && G.hi2[0] !== A.id ? 4.5 : 9) && G.hi2 && G.hi2.includes(A.id) ? A.hi : s.lo;
  const g = A.g, run = smooth(2.2, 4.8, A.spd), sp = A.back ? -A.spd : A.spd; A.ph += sp * dt / (lerp(g.stride[0], g.stride[1], run) * A.s); const h = Math.floor(A.ph * 2); if (h !== A.stp) { A.stp = h; if (A.spd > .4 && !A.mute && A.d < 16 && G.st !== 'title') Snd.play('tro_step', { pos: [A.x, A.y, A.z], vol: .6 + run * .5, muffle: A.los ? 0 : .5 }); }
  A.biteT = Math.max(0, (A.biteT || 0) - dt); const kl = A.st === 'kill', bi = kl ? A.bite : A.biteT > 0 ? Math.sin(A.biteT / .5 * Math.PI) : 0, fz = A.st === 'freeze' || A.st === 'creep' && A.spd < .3 || A.st === 'boo'; A.jaw = damp(A.jaw, kl ? A.jawK || 0 : A.jawT || .03, 12, dt); A.cr = damp(A.cr, A.crT || 0, 4, dt); A.fl = damp(A.fl, A.flT || 0, 11, dt); A.stare = damp(A.stare, A.stT || 0, 5, dt); A.reach = damp(A.reach, A.reT || 0, 9, dt); A.fz_ = damp(A.fz_ || 0, fz ? 1 : 0, 14, dt); if (A.st !== 'wind' && A.st !== 'lunge' && A.st !== 'chew' && !ride && A.st !== 'boo') A.jawT = 0;
  let hy = 0, hp = 0; if (!kl && !ride && A.d < 20 && (A.los || A.st === 'chew') && A.st !== 'flee' && A.st !== 'dive') { hy = clamp(angDiff(A.yaw, Math.atan2(P.z - A.z, P.x - A.x)), A.st === 'peek' ? -.35 : -1.2, A.st === 'peek' ? .35 : 1.2); hp = clamp((G.eye - 1.1) / Math.max(A.d, 1), -.4, .5); } if (A.st === 'chew' && A.task && A.task.on) { hy *= .15; hp = -.2; } if (!kl) { A.hy = damp(A.hy, hy, 8, dt); A.hp = damp(A.hp, hp, 5, dt); }
  troodonPose(A.rig, { t: G.t, phase: A.ph, move: smooth(.12, .9, A.spd), run, crouch: A.cr, stare: A.stare, freeze: A.fz_, flinch: A.fl, bite: bi, jaw: A.jaw, hy: A.hy, hp: A.hp, tilt: kl ? A.tilt : 0, reach: A.reach, arm: 0, seed: A.id * 1.7 });
  if (kl && A.aim) { cakar(A.rig, A.bite, 1.05); const l = .055; A.kAmb = l; } else A.kAmb = 0;
  if (A.aim && kl) { const m = A.rig.point(6, A.mouth), q = Math.cos(A.yaw) * A.s, w = Math.sin(A.yaw) * A.s; A.x = A.aim[0] - (q * m[0] - w * m[2]); A.z = A.aim[2] - (w * m[0] + q * m[2]); A.y = A.aim[1] - m[1] * A.s; }
  if (ride) { s.m = railM(Math.max(0, A.rs), A.uv[0], A.uv[1], A.w, A.k, A.front, A.s); const m = rideMul(A.rs), k = m[3] * m[3] * .8, e = R.env.fluor; s.amb = [k * e[0], k * e[1], k * e[2], 0]; } else { s.m = M4.trs(A.x, A.y, A.z, A.yaw, A.s); const l = G.st === 'surface' ? [.012, .013, .014, 0] : Level.light(A.x, .9, A.z), e = R.env.fluor; s.amb = [l[0] + l[3] * e[0] + A.kAmb, l[1] + l[3] * e[1] + A.kAmb * .8, l[2] + l[3] * e[2] + A.kAmb * .6, 0]; } s.bones = A.rig.out; s.c = [s.m[12], s.m[13] + .7, s.m[14]];
  /* mata: memantulkan lampu dari jauh, nyaris hilang bila gelap */
  const L = R.light, m = s.m, dim = L.c[0], sk = G.spl || 0, W = (p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; let sh = 0; A.eyes.forEach((q, i) => { if (A.id === 2 && i === 1) return; const w = W(A.rig.point(6, q)), o = W(A.rig.point(6, [q[0] + .1, q[1], q[2] + (i ? -.12 : .12)])), f = norm3([o[0] - w[0], o[1] - w[1], o[2] - w[2]]);
    const v = [w[0] - L.p[0], w[1] - L.p[1], w[2] - L.p[2]], l = Math.hypot(...v) || 1, c = (v[0] * L.d[0] + v[1] * L.d[1] + v[2] * L.d[2]) / l, fc = -(f[0] * v[0] + f[1] * v[1] + f[2] * v[2]) / l, rf = smooth(.7, .9, c) * smooth(-.2, .45, fc) * Math.min(1.1, dim * .34) * smooth(34, 12, l), a = Math.max(rf, .07 * smooth(-.1, .4, fc) * smooth(13, 5, l), sk * smooth(0, .4, fc) * smooth(16, 6, l)); sh = Math.max(sh, rf * smooth(2, 7, l)); A.eyeW.push([w, a, l]); }); s.glow = .01 + sh * 1.7;
}
function animInduk(dt) {
  const s = I.sk; s.hide = !I.on; if (!I.on) return; const K = G.st === 'kill' && I.st === 'kill', ride = !!Q, sp = ride ? 3.2 : I.spd, run = smooth(2.6, 5, sp); I.ph += sp * dt / lerp(I.g.stride[0], I.g.stride[1], run); const h = Math.floor(I.ph * 2); if (h !== I.stp) { I.stp = h; if (!ride && I.spd > .3 && G.st === 'play') { Snd.play('induk_step', { pos: [I.x, 0, I.z], vol: 1 }); G.shake = Math.max(G.shake, .3 * smooth(16, 3, pd(I.x, I.z))); } }
  I.jaw = damp(I.jaw, K ? I.jawK || 0 : I.jawT || 0, 9, dt); I.hy = damp(I.hy, I.hyT || 0, 3, dt); I.lis = damp(I.lis, I.lisT || 0, 3, dt); I.roar = damp(I.roar, I.roarT || 0, 8, dt); troodonPose(I.rig, { t: G.t, phase: I.ph, move: smooth(.1, .8, sp), run: run * .8, jaw: I.jaw, hy: K ? 0 : I.hy, listen: ride ? 0 : I.lis, roar: K ? 0 : I.roar, bite: K ? I.bite : 0, crouch: ride ? .6 : .1, tilt: I.shk ? Math.sin(G.t * 23) * .4 : K ? I.tilt : 0, arm: ride ? .6 : 0, seed: 3 });
  if (K || ride) cakar(I.rig, I.bite, K ? .93 : .8 + Math.sin(I.ph * TAU) * .22);
  if (I.aim && K) { const m = I.rig.point(6, I.mouth), q = Math.cos(I.yaw), w = Math.sin(I.yaw); I.x = I.aim[0] - (q * m[0] - w * m[2]); I.z = I.aim[2] - (w * m[0] + q * m[2]); I.y = I.aim[1] - m[1]; s.m = M4.trs(I.x, I.y, I.z, I.yaw); } else if (ride) { s.m = railM(Math.max(0, I.rs), 0, 0, 0, 0, false); I.x = s.m[12]; I.y = s.m[13]; I.z = s.m[14]; } else { I.y = G.st === 'surface' ? D.surface.y - .1 : 0; s.m = M4.trs(I.x, I.y, I.z, I.yaw); }
  { const u = Q ? Q.eye : [P.x, 0, P.z], d = hyp(s.m[12] - u[0], s.m[14] - u[2]), pakai = K || G.st !== 'surface' && d < (Q ? 5.5 : 8) + (I.dekat ? 1 : 0); I.dekat = pakai; if (!I.hi) I.hi = s.mesh; s.mesh = pakai ? I.hi : s.lo; }
  s.bones = I.rig.out; s.c = [s.m[12], s.m[13] + 1.4, s.m[14]]; const p = I.rig.point(6, I.mouth), m = s.m; I.mw = [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; const l = K ? [.05, .04, .03, 0] : ride || G.st === 'surface' ? [0, 0, 0, 0] : Level.light(I.x, 1.4, I.z), e = R.env.fluor; s.amb = [l[0] + l[3] * e[0], l[1] + l[3] * e[1], l[2] + l[3] * e[2], 0]; s.glow = 0;
}

/* ============================ PETA ========================================= */
let mapC = null, mapT = 0; const MS = 8, MX = 8, MY = -48;
function mapNew() {
  mapC = document.createElement('canvas'); mapC.width = 900; mapC.height = 600; const x = mapC.getContext('2d'), rnd = RNG(19); x.fillStyle = '#a89b7b'; x.fillRect(0, 0, 900, 600); for (let i = 0; i < 2600; i++) { x.fillStyle = rnd() > .5 ? 'rgba(60,44,20,.05)' : 'rgba(255,240,200,.05)'; const r = 2 + rnd() * 16; x.fillRect(rnd() * 900, rnd() * 600, r, r * .6); } x.strokeStyle = 'rgba(50,36,16,.25)'; for (const l of [300, 600]) { x.beginPath(); x.moveTo(l, 0); x.lineTo(l + 3, 600); x.stroke(); } x.beginPath(); x.moveTo(0, 300); x.lineTo(900, 302); x.stroke();
  /* sketsa mandor: ruang-ruang besar saja */
  x.strokeStyle = 'rgba(48,34,16,.55)'; x.lineWidth = 1.6; const wob = () => (rnd() - .5) * 5; x.font = 'italic 14px Georgia, serif'; x.textAlign = 'center'; for (const r of D.rooms) { if (r.name === 'SARANG') continue; const a = MX + r.x0 * MS, b = MY + r.z0 * MS, c = MX + r.x1 * MS, d = MY + r.z1 * MS; for (let k = 0; k < 2; k++) { x.beginPath(); x.moveTo(a + wob(), b + wob()); x.lineTo(c + wob(), b + wob()); x.lineTo(c + wob(), d + wob()); x.lineTo(a + wob(), d + wob()); x.lineTo(a + wob(), b + wob()); x.stroke(); } x.fillStyle = 'rgba(40,28,12,.8)'; x.fillText(r.name.toLowerCase(), (a + c) / 2, b - 6); }
  G.seen = new Set();
}
function mapSee() {
  if (!mapC) return; const x = mapC.getContext('2d'), cx = Math.floor(P.x), cz = Math.floor(P.z), rg = P.on_ && !P.dim ? 7 : 4; for (let j = -rg; j <= rg; j++) for (let i = -rg; i <= rg; i++) { const a = cx + i, b = cz + j, k = b * 200 + a; if (G.seen.has(k) || i * i + j * j > rg * rg || !Nav.ok(Nav.id(a + .5, b + .5)) && !Nav.ok(Nav.id(a + .1, b + .1)) || !losP(a + .5, b + .5)) continue; G.seen.add(k); for (const o of [0, .5]) for (const q of [0, .5]) if (Nav.ok(Nav.id(a + o + .1, b + q + .1))) { const px = MX + (a + o) * MS, py = MY + (b + q) * MS; x.fillStyle = `rgba(38,28,14,${.24 + .16 * N.vn(a * 1.7 + o, b * 1.7 + q, 64)})`; x.fillRect(px, py, MS / 2, MS / 2); } }
}
function drawMap() {
  const x = $('map').getContext('2d'); x.globalAlpha = 1; x.drawImage(mapC, 0, 0); x.textAlign = 'left'; x.font = 'italic 14px Georgia, serif'; const rnd = RNG(5), sil = (px, py, r, c) => { gores(x, [[px - r, py - r], [px + r, py + r]], 3, c, rnd); gores(x, [[px + r, py - r], [px - r, py + r]], 3, c, rnd); };
  D.panels.forEach((p, i) => { const a = MX + p.x * MS, b = MY + p.z * MS; if (G.sec[i] === 1) { gores(x, [[a - 7, b], [a - 1, b + 7], [a + 9, b - 9]], 3.5, '#7d5208', rnd); } else sil(a, b, 7, '#7a1c0c'); }); if (P.on >= 4) { const w = D.winch; x.strokeStyle = '#7a1c0c'; x.lineWidth = 2.5; for (const c of [G.winch === 2 ? D.cart : w]) { x.beginPath(); x.arc(MX + c.x * MS, MY + c.z * MS, 13, 0, 6.5); x.stroke(); } }
  x.fillStyle = '#5d1408'; x.fillText('X  panel listrik', 34, 584); const a = MX + P.x * MS, b = MY + P.z * MS; x.save(); x.translate(a, b); x.rotate(P.yaw); x.fillStyle = '#7a1c0c'; x.beginPath(); x.moveTo(11, 0); x.lineTo(-7, 7); x.lineTo(-3, 0); x.lineTo(-7, -7); x.fill(); x.restore();
}
function updRoom(dt) { mapT -= dt; if (mapT < 0) { mapT = .3; mapSee(); const n = Level.zoneAt(P.x, P.z) || ''; if (n && n !== P.room) { P.room = n; $('room').textContent = n.charAt(0) + n.slice(1).toLowerCase(); $('room').style.opacity = 1; G.rmT = 4; } } if (G.rmT > 0 && (G.rmT -= dt) <= 0) $('room').style.opacity = 0; }

/* ============================ SUASANA ====================================== */
function updMood(dt) {
  const T0 = G.t, L = R.light, e = R.env, kill = G.st === 'kill', ride = !!Q && !kill, up = G.st === 'surface'; let f = .05, nd = 99; for (const A of T) if (A.on && !A.hid) { nd = Math.min(nd, A.d); f = Math.max(f, smooth(15, 3, A.d) * (A.los ? .5 : .25) + (A.st === 'wind' || A.st === 'lunge' || A.rd === 'rush' && ride ? .45 : 0)); } if (!P.on_ && !up) f += .22; if (P.hurt) f += .12; if (I.on) f = Math.max(f, .85); if (G.sc.k === 'induk') f = Math.max(f, .7); if (P.lit > .4) f *= .6; if (kill) f = 1; if (up) f = G.su.st ? .5 : 0; f = clamp(f, 0, 1); G.fear = damp(G.fear, f, f > G.fear ? 2.4 : .3, dt);
  Snd.tension(up ? 0 : clamp(G.fear * .85 + P.on * .03 + (G.siege || ride ? .2 : 0), 0, 1)); Snd.heart(62 + G.fear * 86, smooth(.2, .85, G.fear) * .85); G.brt = (G.brt || 0) - dt; if (G.brt < 0 && !kill) { const sc = G.fear > .5 || P.wind; G.brt = sc ? 1.4 : 3.9; Snd.play(sc ? 'breath_scared' : 'breath_calm', { vol: sc ? .4 : .14 }); }
  /* api karbit */
  L.reach = 15; let li = P.on_ ? P.dim ? .44 : 1 : 0; if (li) { li *= 1 - .10 * N.vn(T0 * 6, 1, 256); if (P.fuel < .2) li *= .82 - .25 * smooth(.2, 0, P.fuel) * N.vn(T0 * 5, 8, 256); if (P.gust > 1.5) li *= 1 - smooth(1.5, 5.4, P.gust) * lerp(.25, .75, N.vn(T0 * 5, 4, 256)); if (I.on && !ride && !kill) li *= .72; if (G.litT !== undefined && T0 - G.litT < .35) li *= .5 + (T0 - G.litT) * 1.4; } G.li = damp(G.li, li, 26, dt); G.spl = damp(G.spl || 0, G.spk > 0 ? lerp(.75, 1, calm()) : 0, 30, dt); const lum = Math.max(G.li, G.spl * .55), v = dirOf(P.yaw, P.pitch), rx = -Math.sin(P.yaw), rz = Math.cos(P.yaw), E0 = ride ? Q.eye : up ? [P.x, D.surface.y + G.eye, P.z] : [P.x, G.eye, P.z]; if (G.lyaw === undefined) { G.lyaw = P.yaw; G.lpit = P.pitch; } G.lyaw += angDiff(G.lyaw, P.yaw) * Math.min(1, dt * 15); G.lpit = damp(G.lpit, P.pitch, 15, dt);
  const jig = P.rT > .05 ? Math.sin(P.rT * 26) * .09 : 0, sw = Math.sin(P.bob * 1.55) * .014; L.p = [E0[0] + rx * .07 + v[0] * .10, E0[1] + .13, E0[2] + rz * .07 + v[2] * .10]; L.d = dirOf(G.lyaw + sw + jig, G.lpit - .03 + Math.abs(sw) * .5 + jig * .5); const dm = up ? .5 : 1; L.c = [6.3 * lum * dm, 4.7 * lum * dm, 2.6 * lum * dm]; L.cone = P.dim && P.on_ ? [.62, .9] : [.72, .93]; L.beam = up ? 0 : .013; L.shadow = lum > .2;
  e.fluor = [4, 2.45, 1.05]; e.emg = 1; e.fogD = .035; e.fog = [.002, .0018, .0016]; e.amb = [.0016, .0015, .0014]; const o = R.post; o.exp = 1.25 * CFG.b; o.tint = up ? [1, 1, 1] : [1.05, 1, .9]; if (Q || up) { const k = up ? 1 : smooth(LEN() - 40, LEN() - 1, Q.s), u = D.surface.env; for (let i = 0; i < 3; i++) { e.fog[i] = lerp(e.fog[i], u.fog[i], k); e.amb[i] = lerp(e.amb[i], u.amb[i], k); } e.fogD = lerp(e.fogD, u.fogD, k); }
  if (!kill) { o.red = damp(o.red, 0, 2.6, dt); o.glitch = damp(o.glitch, 0, 6, dt); } o.vig = up ? .6 : .85 + G.fear * .45 + (P.on_ ? 0 : .2); o.grain = (up ? .035 : .05) + G.fear * .03;
  /* cahaya titik: suar di tangan, suar terbakar, percikan kabel */
  const A0 = R.pl[0], A1 = R.pl[1]; A0.c = [0, 0, 0]; A1.c = [0, 0, 0]; const fk = 1 - .22 * calm() * N.vn(T0 * 7, 6, 256); if (P.hand > 0) { const k = Math.min(1, P.hand * 2) * fk; A0.p = [E0[0] + v[0] * .5 + rx * .3, E0[1] + .1, E0[2] + v[2] * .5 + rz * .3]; A0.r = 11; A0.c = [3.6 * k, 2.6 * k, 2.1 * k]; } const fs = G.fl.slice().sort((a, b) => Math.hypot(a.p[0] - E0[0], a.p[2] - E0[2]) - Math.hypot(b.p[0] - E0[0], b.p[2] - E0[2])); [A0, A1].forEach((l) => { if (l.c[0] > 0) return; const q = fs.shift(); if (!q) return; const k = Math.min(1, q.t / 1.5) * fk; l.p = [q.p[0], q.p[1] + .3, q.p[2]]; l.r = 10; l.c = [3.8 * k, 2.6 * k, 2.0 * k]; });
  if (G.zap && G.zap.t > 0) { G.zap.t -= dt; if (A1.c[0] === 0) { const k = calm(); A1.p = [G.zap.p[0], G.zap.p[1] + .2, G.zap.p[2]]; A1.r = 7; A1.c = [1.9 * k, 2.1 * k, 2.6 * k]; } }
  if (I.on && !kill && !ride && A0.c[0] === 0 && G.li < .2) { A0.p = [I.x + Math.cos(I.yaw) * 1.5, 2.4, I.z + Math.sin(I.yaw) * 1.5]; A0.r = 3.4; A0.c = [.10, .09, .07]; }
  if (kill) { const k = G.k, c = k.cam; if (G.kt < 1.12) { L.p = [k.e[0], k.e[1] + .14, k.e[2]]; L.d = dirOf(c.yaw, c.pitch); L.c = [2.5, 2.0, 1.25]; L.cone = [.72, .93]; L.shadow = false; A0.p = [k.e[0] - Math.sin(k.a) * .35, k.e[1] - .4, k.e[2] + Math.cos(k.a) * .35]; A0.r = 2.4; A0.c = [1.5, 1.1, .7]; } else if (c) { const u = G.kt - 1.12, dy = smooth(3.3, 2.7, u) * (1 - .3 * N.vn(T0 * 6, 2, 256)), p = c.p; L.p = [k.e[0], .16, k.e[2]]; L.d = norm3([-Math.cos(k.dd) + Math.sin(u * 2) * .12, .36, -Math.sin(k.dd)]); L.c = [5 * dy, 3.7 * dy, 2 * dy]; L.cone = [.5, .88]; L.shadow = dy > .1; L.beam = .03; } o.vig = .8; }
  $('vein').style.opacity = P.hurt && !kill ? .75 + .2 * Math.sin(T0 * 3) : 0; if (subT > 0 && (subT -= dt) <= 0) $('sub').style.opacity = 0; if (objT > 0 && (objT -= dt) <= 0) $('obj').style.opacity = 0; gaugeT -= dt; if (gaugeT < 0) { gaugeT = .5; const k = [Math.ceil(P.fuel * 10), P.fuel < .2, P.on_, P.dim, P.cans, P.flares].join(); if (k !== G.gk) { G.gk = k; gauge(); } } $('gauge').style.opacity = up ? 0 : 1;
  /* suara tetap */
  if (G.st === 'play' || ride) { if (!G.lHiss) G.lHiss = Snd.loop('carbide_hiss', { vol: 0 }); G.lHiss.set({ vol: G.li * .8 }); G.bzT = (G.bzT || 0) - dt; if (G.bzT < 0 && !ride) { G.bzT = .5; let b = null, m = 9; for (const q of Level.bulbs) if (q.v > .4) { const d = pd(q.x, q.z); if (d < m) { m = d; b = q; } } if (b) { if (!G.lBuzz) G.lBuzz = Snd.loop('bulb_buzz', { pos: [b.x, b.y, b.z], vol: 1 }); else G.lBuzz.set({ pos: [b.x, b.y, b.z], vol: 1 }); } else if (G.lBuzz) G.lBuzz.set({ vol: 0 }); } } else if (G.lHiss) G.lHiss.set({ vol: 0 });
}
function eyesFx() { // titik mata, dibatasi saat adegan percikan
  let l = []; const up = G.st === 'surface', kd = up || G.st === 'kill' && G.kt > 1.12 && !G.k.ride && !G.k.big; for (const A of T) if (A.on && !A.hid && A.st !== 'kill' && !(A.sk.hide && G.st === 'play')) for (const q of A.eyeW) l.push([q, A]); if (G.eyeMax < 90) { const ids = T.filter(A => A.on && !A.hid).sort((a, b) => a.d - b.d).slice(0, G.eyeMax).map(A => A.id); l = l.filter(q => ids.includes(q[1].id)); } for (let [[w, a, d]] of l) if ((a = kd ? Math.max(a, .75 * (up ? 1 : smooth(.9, 1.8, G.kt - 1.12))) : a) > .015) { R.sprite(w, .010 + .010 * a + d * .0036 * a, 0, [.8, 1, .62], Math.min(1, a) * (.35 + .6 * smooth(1.5, 6, d))); if (a > .35) R.sprite(w, (.05 + d * .008) * a, 0, [.5, .8, .35], a * .12); }
}
function particles(dt, cam) {
  if (!G.dust) { G.dust = []; for (let i = 0; i < 110; i++) G.dust.push([Math.random() * 8 - 4, Math.random() * 2.8, Math.random() * 8 - 4, Math.random() * TAU]); } const L = R.light, C = cam.p, up = G.st === 'surface', n = R.level < 2 ? 34 : 110; if (!up && L.c[0] > .1) for (let i = 0; i < n; i++) { const q = G.dust[i], x = ((q[0] - C[0]) % 8 + 12) % 8 - 4 + C[0], z = ((q[2] - C[2]) % 8 + 12) % 8 - 4 + C[2], y = ((q[1] + Math.sin(G.t * .3 + q[3]) * .15 - G.t * .03) % 2.8 + 2.8) % 2.8 + (Q ? C[1] - 1.6 : 0); q[0] += dt * .07 * Math.sin(q[3] + G.t * .1); const v = [x - L.p[0], y - L.p[1], z - L.p[2]], l = Math.hypot(...v) || 1, c = (v[0] * L.d[0] + v[1] * L.d[1] + v[2] * L.d[2]) / l, a = smooth(L.cone[0] + .06, .97, c) * L.c[0] * .05 / (1 + l * .3) * smooth(.3, 1, l); if (a > .01) R.sprite([x, y, z], .005 + .004 * Math.sin(q[3]), 0, [1, .86, .62], a); }
  for (const p of G.parts) { p.l -= dt; p.v[1] -= p.g * dt; for (let i = 0; i < 3; i++) p.p[i] += p.v[i] * dt; if (!Q && p.p[1] < .02) { p.p[1] = .02; p.v = [0, 0, 0]; } R.sprite(p.p, p.s, p.u, p.c, clamp(p.l * 2, 0, 1) * .7); } G.parts = G.parts.filter(p => p.l > 0);
  for (const f of G.fl) { const k = Math.min(1, f.t); R.sprite(f.p, .5 * k, 0, [1, .72, .5], .55 * k); R.sprite(f.p, .09, 0, [1.6, 1.5, 1.4], k); R.sprite(f.p, 1.7 * k, 0, [1, .4, .22], .10 * k); if (Math.random() < dt * 9) G.parts.push({ p: f.p.slice(), v: [rand(-.15, .15), rand(.5, .8), rand(-.15, .15)], l: 1.6, s: .2, u: 1, c: [.12, .06, .04], g: 0 }); }
  if (P.hand > 0) { const l = R.pl[0]; R.sprite(l.p, .12, 0, [1.6, 1.4, 1.2], 1); R.sprite(l.p, .7, 0, [1, .5, .3], .4); } if (G.zap && G.zap.t > 0) R.sprite(G.zap.p, .3, 0, [.8, .9, 1.2], calm()); if (G.spl > .05 && !P.on_) { const v = dirOf(P.yaw, P.pitch); R.sprite([L.p[0] + v[0] * .4, L.p[1] + .1, L.p[2] + v[2] * .4], .10, 0, [1, .8, .5], G.spl * .5); }
  if (G.st === 'kill' && G.kt > 1.12 && L.c[0] > .05) { R.sprite(L.p, .07, 0, [1, .9, .7], 1); R.sprite(L.p, .5, 0, [1, .7, .35], .3 * L.c[0] / 2.8); }
  eyesFx();
}
function camera(dt) {
  const s = G.shake * G.shake * calm(), T0 = G.t, q = (k) => (N.vn(T0 * (17 + k), k, 256) - .5) * s; if (G.st === 'kill') { const c = G.k.cam || { p: G.k.e, yaw: P.yaw, pitch: P.pitch, roll: 0, fov: 1.16 }; return { p: [c.p[0] + q(1) * .1, c.p[1] + q(2) * .08, c.p[2] + q(3) * .1], yaw: c.yaw + q(4) * .1, pitch: c.pitch + q(5) * .1, roll: (c.roll || 0) + q(6) * .1, fov: c.fov }; }
  const br = Math.sin(T0 * (1.4 + G.fear * 3)) * (.005 + G.fear * .008), tr = G.fear > .5 ? (N.vn(T0 * 9, 5, 256) - .5) * .008 * G.fear : 0; G.eye = P.h + Math.sin(P.bob * 3.1) * .026 + br - (P.hurt ? .05 : 0); const p = Q ? Q.eye : [P.x, (G.st === 'surface' ? D.surface.y : 0) + G.eye, P.z];
  return { p: [p[0] + q(1) * .25, p[1] + q(2) * .22 + (Q ? br : 0), p[2] + q(3) * .25], yaw: P.yaw + tr + q(4) * .12, pitch: P.pitch + tr * .7 + q(5) * .12, roll: P.lean + Math.sin(P.bob * 1.55) * .004 + q(6) * .15 + (P.hurt ? Math.sin(T0 * 1.7) * .012 : 0), fov: 1.18 + G.fear * .05 + (P.run ? .05 : 0) };
}
function draw(cam, fx) {
  if (!Q && G.st !== 'surface') { Level.cull(cam.p[0], cam.p[2]); for (const i of G.items) i.dyn.hide = i.got || hyp(i.x - cam.p[0], i.z - cam.p[2]) > 22 || !Level.visible(i.x, i.z); } R.eye = cam.p; R.shadowPass(); const f = cam.f || dirOf(cam.yaw, cam.pitch), V = M4.view(cam.p, f, cam.roll || 0); R.camR = [V[0], V[4], V[8]]; R.camU = [V[1], V[5], V[9]]; Level.glow(R, cam); if (fx) fx(); R.scene(cam, 0, 0, R.w, R.h); R.finish();
}

/* ============================ JUDUL ======================================== */
function titleSpot() { let b = null, bs = -1; for (const p of D.patrol) for (let i = 0; i < 16; i++) { const y = i * TAU / 16, c = Math.cos(y), s = Math.sin(y); let n = 0; while (n < 15 && Level.los(p.x, p.z, p.x + c * (n + 1), p.z + s * (n + 1))) n++; let w = 0; for (const r of [4, 7, 10]) for (const o of [-1.6, -.8, .8, 1.6]) if (r < n && Nav.ok(Nav.id(p.x + c * r - s * o, p.z + s * r + c * o))) w++; const v = Math.min(n, 13) + w * .8; if (v > bs) { bs = v; b = { x: p.x, z: p.z, yaw: y }; } } return b; }
function titleFrame(dt) {
  const p = G.tp || (G.tp = titleSpot()), t = G.t % 20, cyc = Math.floor(G.t / 20), c = Math.cos(p.yaw), s = Math.sin(p.yaw), SP = [[8.6, .5], [6.8, 1.7], [11, 1.3], [5.2, .95], [3.2, 1.55]], nr = t > 11.6 ? 1 : 0, sep = t < 2.2; let li = t < 1.8 ? 1 : t > 6.4 && t < 9.8 ? 1 : t > 13.4 && t < 15.8 ? .9 : 0; if (li && !(t > .3 && t < 1.3)) li *= 1 - .7 * calm() * (N.vn(G.t * 5, 3, 256) > .62 ? 1 : 0); G.tl = damp(G.tl || 0, li, 14, dt);
  T.forEach((A, i) => { const q = SP[i], r = q[0] - nr * (1 + i * .12) * (i === 4 ? .5 : 1.7), o = q[1] * (1 - nr * .1), e = Level.collide(p.x + c * r - s * o, p.z + s * r + c * o, .3); A.on = !sep; A.hid = sep; A.st = 'title'; A.x = e[0]; A.z = e[1]; A.y = 0; A.yaw = Math.atan2(p.z - A.z, p.x - A.x) + [.1, -.15, .2, 0, -.1][i]; A.spd = 0; A.d = r; A.los = true; A.stT = 1; A.crT = [.2, .5, 0, .35, .1][i]; A.flT = 0; A.jawT = i === 4 && t > 14.2 ? .6 : 0; A.hy = 0; });
  const L = R.light; L.p = [p.x + c * .1, 1.62, p.z + s * .1]; L.d = norm3([c - s * .16, -.09, s + c * .16]); L.c = [4.4 * G.tl, 3.5 * G.tl, 2.2 * G.tl]; L.cone = [.76, .94]; L.beam = .012; L.shadow = G.tl > .05; R.env.fluor = [4, 2.45, 1.05]; R.env.emg = 1; R.env.amb = [.0016, .0015, .0014]; R.env.fog = [.002, .0018, .0016]; R.env.fogD = .04; const o = R.post; o.red = 0; o.fade = damp(o.fade, 1, 1.5, dt); o.vig = 1; o.exp = 1.25 * CFG.b; o.glitch = 0; o.grain = .05; o.tint = [1, 1, 1]; R.pl[0].c = [0, 0, 0]; R.pl[1].c = [0, 0, 0]; P.x = p.x; P.z = p.z; G.eye = 1.5; I.on = false;
  G.hi2 = [4, 3]; for (const A of T) { A.dc = A.d; animTro(A, dt); } animInduk(dt); const cam = { p: [p.x, 1.42, p.z], yaw: p.yaw + .02 + Math.sin(G.t * .21) * .015, pitch: -.04, fov: .95 };
  draw(cam, () => { if (sep) return; const nE = t < 11.6 ? Math.floor(clamp(t - 1.75, 0, 99) / .75) : 9; T.forEach((A, i) => { const k = [2, 0, 1, 3, 4][i]; if (k >= nE) return; const b = Math.sin(G.t * .7 + i * 2.3) > .985 ? 0 : smooth(0, .3, t < 11.6 ? t - 1.75 - (k + 1) * .75 : 1); for (const [w, a, d] of A.eyeW) { const v = Math.max(a, .55 * b); R.sprite(w, .014 + .014 * v + d * .0042, 0, [.9, 1.1, .68], Math.min(1, v * 1.7) * smooth(1, 5, d + 1.5)); R.sprite(w, .022 * d, 0, [.5, .8, .35], v * .26); } }); });
  if (cyc !== G.tc) { G.tc = cyc; } G.tk = (G.tk || 4) - dt; if (G.tk < 0 && !document.hidden) { G.tk = rand(5, 9); Snd.play(pickOf(['tro_click', 'water_drop', 'timber_creak']), { pos: [p.x + c * 7, 1.2, p.z + s * 7], vol: .7, reverb: .7 }); }
}

/* ============================ SIKLUS ======================================= */
function setItems() {
  G.items = []; const mk = (k, txt, q, mesh, n) => G.items.push({ k, txt, x: q.x, y: q.y || .1, z: q.z, n, got: false, dyn: { mesh, m: M4.trs(q.x, q.y || 0, q.z, q.yaw === undefined ? Math.random() * TAU : q.yaw), c: [q.x, q.y || 0, q.z], r: .5, noShadow: true, mul: mulAt(q.x, q.z) } }); for (const s of D.carbide) mk('can', 'Ambil karbit', s, Level.meshes.carbide); for (const s of D.flares) mk('flare', 'Ambil suar', s, Level.meshes.flare); D.notes.forEach((s, i) => mk('note', 'Baca catatan', s, Level.meshes.note, i)); R.dyn = G.base.concat(G.items.map(i => i.dyn));
}
function start(keep) {
  const o = P, old = G.sc || {}, ride = keep && G.rideCk; stopLoops(.2); clearFlares(); R.dyn = keep ? G.base.concat(G.items.map(i => i.dyn)) : R.dyn; Q = null; G.k = null; black(0, 0); P = newPlayer(); G.st = 'play';
  Object.assign(G, { fear: 0, shake: 0, sched: [], parts: [], fl: [], hv: 0, hid: '', lyaw: undefined, why: '', atk: null, atkCd: 0, siege: 0, hush: 0, knock: null, chew: null, amb_: null, eyeMax: 99, onLight: null, lockMove: false, spk: 0, spkN: 0, zap: null, runT: 0, amT: 14, dip: 0, relit: 0, addT: 0, snT: -9, li: 0, tick: 0, gk: '', runOut: 0, su: null }); I.st = 'off'; I.on = false; I.aim = null; I.x = D.nest.x; I.z = D.nest.z; I.jaw = I.roar = 0; I.shk = 0; DIR = newDir();
  for (const A of T) { const n = newTro(A.id, A.sk, A.rig); n.eyes = A.eyes; n.mouth = A.mouth; n.g = A.g; n.s = A.s; n.hi = A.hi; T[A.id] = n; A.sk.hide = true; } screen(''); $('prompt').style.display = 'none'; R.post.red = 0; R.post.glitch = 0; R.post.fade = 0; G.pt_ = '';
  if (keep) {
    const s = old; G.sc = { creepDone: s.creepDone, blowDone: s.blowDone, bulbDone: s.bulbDone, indukDone: s.indukDone && G.why0 !== 'induk' }; P.on = o.on; P.cans = o.cans; P.flares = Math.max(1, o.flares); P.fuel = Math.max(.5, o.fuel); P.on_ = true; G.winch = G.winch === 2 ? 2 : 0; for (let i = 0; i < 4; i++) { const v = G.thrown[i] ? 1 : 0; G.sec[i] = v; G.lampT[i] = v; G.lampV[i] = v; G.lampS[i] = -1; G.pan[i] = null; Level.setPanel(i, v); } let b = null, m = 1e9; D.panels.forEach((p, i) => { if (!G.thrown[i]) return; const d = hyp(o.x - p.sx, o.z - p.sz); if (d < m) { m = d; b = p; } }); if (b && !ride) { const a = Math.atan2(b.sz - b.z, b.sx - b.x); P.x = b.sx; P.z = b.sz; P.yaw = a; } updLamps(0); Level.finale(false); Level.surface(false); Nav.relight(); shadeItems(); DIR.relief = 20; DIR.grace = G.t + 12; G.chewT = G.t + 45; G.knockT = G.t + 40; G.fadeIn = G.fadeL = 1.1; G.intro = 0; if (G.scout) { const n = [1, 3, 4, 5, 5][Math.min(4, P.on)]; for (let i = 0; i < n; i++) spawnTro(T[i]); for (const A of T) if (A.on) { A.rest = true; } }
    if (ride) startRide(); else obj(TUJUAN(), 7);
  } else {
    Level.reset(); D.cart.dyn.mul = mulAt(D.cart.x, D.cart.z); Object.assign(G, { stats: { deaths: 0, time: 0 }, sec: [0, 0, 0, 0], thrown: [0, 0, 0, 0], lampT: [0, 0, 0, 0], lampV: [0, 0, 0, 0], lampS: [0, 0, 0, 0], pan: [], winch: 0, rideCk: 0, scout: 0, sc: {}, big: 0, lastBig: -999, read: 0, fend: 0, ease: 1, quiet: 0, bitten: 0, winds: 0, relEnd: 0, knocks: 0, died: 0, reliefs: 0, chewT: 0, knockT: 0 }); for (const k of Object.keys(G)) if (/^t[A-Z][A-Za-z]*$/.test(k)) G[k] = 0; MEM = { hand: 0, throw: 0, pool: 0, spin: 0 }; setItems(); mapNew(); Nav.relight(); shadeItems(); intro();
  }
  gaugeT = 0; Input.lock(); Input.end(); G.loops = [Snd.loop('amb_mine', { vol: 1 }), Snd.loop('tro_many', { pos: [D.nest.x, 1, D.nest.z], vol: .7 })]; if (Q) G.loops[0].set({ vol: .6 });
}
function intro() {
  G.intro = 1; G.fadeL = 2.6; G.fadeIn = 6.4; G.lockMove = true; P.on_ = false; P.fuel = .62; P.rT = 0; Snd.play('cage_fall', { vol: .9 }); after(3.1, () => { G.shake = 1.3; }); after(4.2, () => { G.lockMove = false; G.snT = G.t; sub('Lampumu padam. Tahan R untuk menggoyangkannya.', 7); });
  G.onLight = () => {
    G.intro = 0; let b = null, bs = -1; for (let i = 0; i < 24; i++) for (const r of [14, 11.5, 9.5, 8]) { const a = P.yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / 24, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; if (!Nav.ok(Nav.id(x, z)) || !losP(x, z)) continue; const s = -Math.abs(r - 9.5) * .6 - Math.abs(angDiff(P.yaw, a)) * 5; if (s > bs || !b) { bs = s; b = [x, z]; } }
    const A = T[0]; if (b) { A.on = true; A.hid = false; A.x = b[0]; A.z = b[1]; A.yaw = Math.atan2(P.z - A.z, P.x - A.x) + .3; aSet(A, 'freeze'); A.fz = 2.1; A.dk = -9; A.d = pd(A.x, A.z); A.los = true; after(.9, () => aSay(A, 'tro_click', { vol: 1.2 })); }
    G.scout = 1; relief(16); after(3.6, () => obj(TUJUAN(), 9)); after(9, () => sub('M membuka peta. F meredupkan lampu supaya karbitnya awet.', 6)); after(26, () => { if (P.on === 0) sub('Ada yang mengikuti. Menolehlah.', 4); });
  };
}
function pause() { if (!['play', 'ride', 'surface', 'kill'].includes(G.st)) return; if (G.st === 'kill') return; G.from = G.st; G.st = 'pause'; G.pAt = performance.now(); Input.unlock(); Snd.suspend(); screen('pause'); }
function resume() { if (G.st !== 'pause') return; G.st = G.from; Snd.resume(); screen(''); Input.k = {}; Input.lock(); Input.end(); }
function toTitle() { stopLoops(.3); clearFlares(); Q = null; G.st = 'title'; G.t = 0; G.sched = []; G.parts = []; G.sc = {}; G.tp = G.tp || null; Level.reset(); for (const A of T) { A.sk.hide = true; A.aim = null; A.back = false; A.bite = 0; } I.on = false; I.st = 'off'; black(0, 0); Snd.resume(); Snd.tension(.1); Snd.heart(60, 0); screen('title'); $('paper').classList.remove('on'); R.post.fade = 0; G.loops = G.started ? [Snd.loop('amb_mine', { vol: .8 })] : []; }
function step(dt) {
  G.t += dt; G.dt = dt; G.tick++; if (G.sched.length) { for (const s of G.sched) s.t -= dt; const due = G.sched.filter(s => s.t <= 0); G.sched = G.sched.filter(s => s.t > 0); for (const s of due) s.f(); } G.shake = Math.max(0, G.shake - dt * 1.5);
  if (G.st === 'play' || G.st === 'ride' || G.st === 'surface') { G.stats.time += dt; if (G.fadeIn > 0) { G.fadeIn -= dt; R.post.fade = smooth(G.fadeL, 0, G.fadeIn); } else if (G.st !== 'kill') R.post.fade = damp(R.post.fade, 1, 4, dt); }
  if (G.st === 'play') { updPlayer(dt); if (G.st === 'play') { for (const A of T) updTro(A, dt); } if (G.st === 'play') { updDir(dt); updScenes(dt); updWinch(dt); updLamps(dt); updRoom(dt); } updFlares(dt); }
  else if (G.st === 'ride') { updRide(dt); if (Q) updFlares(dt); } else if (G.st === 'surface') updSurface(dt); else if (G.st === 'kill') { updKill(dt); if (G.st !== 'kill') return; }
  for (const A of T) A.dc = Q ? hyp(A.sk.m[12] - Q.eye[0], A.sk.m[14] - Q.eye[2]) : A.d; G.hi2 = T.filter(A => A.on && !A.hid && A.st !== 'kill').sort((a, b) => a.dc - b.dc).slice(0, I.on && I.dekat || G.st === 'kill' || G.st === 'surface' ? 0 : Q || G.siege || I.on ? 1 : 2).map(A => A.id); for (const A of T) animTro(A, dt); animInduk(dt); updMood(dt);
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame); const ms = now - last; last = now; if (G.st === 'load' || !D || G.dbg.stop) return; const dt = Math.min(ms / 1000, .05), st = G.st, h = Input.hit; if (st !== 'pause' && st !== 'dead' && st !== 'win' && st !== 'paper') R.autoTick(ms); R.time = G.t;
  if ((h.Tab || h.KeyM) && st === 'play' && !G.intro) { G.mapOn = !G.mapOn; if (G.mapOn) Snd.play('paper', { vol: .5 }); } const mp = G.mapOn && st === 'play'; $('map').style.display = mp ? 'block' : 'none'; if (mp && (G.mpT = (G.mpT || 0) - dt) < 0) { G.mpT = .12; drawMap(); }
  if (st === 'title') { G.t += dt; G.dt = dt; titleFrame(dt); } else if (st === 'play' || st === 'kill' || st === 'ride' || st === 'surface') { for (let i = 0; i < G.dbg.speed; i++) { step(dt); if (i < G.dbg.speed - 1) { Input.hit = {}; Input.dx = Input.dy = 0; } } if (['play', 'kill', 'ride', 'surface'].includes(G.st)) { const c = camera(dt); Snd.listener(c.p, dirOf(c.yaw, c.pitch)); draw(c, () => particles(dt, c)); } }
  else if (st === 'paper' && (h.KeyE || h.Mouse0 || h.Escape || G.papX)) closePaper(); Input.end();
}
function closePaper() { G.papX = 0; $('paper').classList.remove('on'); if (G.st === 'paper') G.st = 'play'; Snd.play('paper', { vol: .5 }); if (!Input.locked) Input.lock(); if (G.pn === 6 || G.pn === 5) DIR.sign = 99; }
/* ---------- muat ---------- */
async function boot() {
  const err = (m) => { $('load').classList.remove('on'); $('errP').textContent = m; $('err').classList.add('on'); }; try { R = G.R = new Renderer($('c'), false); } catch (e) { papan(); err(String(e.message).startsWith('WEBGL') ? 'Browser ini tidak menyediakan WebGL. Perbarui browser, atau aktifkan akselerasi perangkat keras di pengaturannya.' : 'Kartu grafis menolak menggambar tambang ini: ' + e.message); return; }
  Input.init($('c')); const t0 = performance.now(); let s = 0; for (let i = 0; i < 2e5; i++) s += N.vn(i * .37, i * .11, 64); const slow = performance.now() - t0 > 22 || (navigator.hardwareConcurrency || 4) <= 2, size = slow ? 256 : 512; G.slow = slow; if (slow && !R.soft) R.setLevel(2); let tex, d5, lo, ind, indL;
  const sk = (mesh, l, ts, r) => ({ mesh, lo: l, tex, ts, m: M4.id(), bones: null, glow: 0, wet: .75, r, c: [0, 0, 0], amb: [0, 0, 0, 0], hide: true });
  const jobs = [papan, () => R.makeSprites(), ...Level.jobs(R, size, slow), () => { tex = troodonTexture(R, size); }, () => { d5 = buildTroodon(slow ? 2 : 1); bersihMulut(d5.skin); }, () => { lo = buildTroodon(2).skin.build(R.gl); }];
  for (let i = 0; i < 5; i++) jobs.push(() => { const v = troodonVarian(d5, i), hi = v.skin.build(R.gl), A = newTro(i, sk(hi, lo, v.ts, d5.r), new Rig(d5.J, v.gait)); A.eyes = d5.eyes; A.mouth = d5.mouth; A.g = v.gait; A.s = v.s; A.hi = hi; T.push(A); });
  jobs.push(() => { ind = buildInduk(slow ? 2 : 1); }, () => { indL = slow ? null : buildInduk(2).skin.build(R.gl); }, () => { const m = ind.skin.build(R.gl); I = { sk: sk(m, indL || m, ind.ts, ind.r), rig: new Rig(ind.J, ind.gait), g: ind.gait, mouth: ind.mouth, on: false, x: 0, y: 0, z: 0, yaw: 0, spd: 0, ph: 0, jaw: 0, hy: 0, lis: 0, roar: 0, st: 'off', d: 99 }; R.skins = T.map(A => A.sk).concat(I.sk); }, () => { D = Level.data; HL = D.holes.map(h => ({ x: h.fx, z: h.fz, yaw: h.yaw, ix: h.ix, iz: h.iz })); Nav.build(); }, ...Snd.jobs('troodon'));
  const msg = ['Menurunkan sangkar', 'Mengisi karbit', 'Menghitung nama di papan absen', 'Empat puluh satu nama belum naik'], late = []; for (let i = 0; i < jobs.length; i++) { const a = performance.now(); try { jobs[i](); } catch (e) { console.error(e); err('Tambangnya gagal dibuka: ' + e.message); return; } late.push(Math.round(performance.now() - a)); $('bar').firstElementChild.style.width = (i + 1) / jobs.length * 100 + '%'; $('lt').textContent = msg[Math.min(3, i / jobs.length * 4 | 0)]; if (performance.now() - (G.yT || 0) > 24) { await new Promise(r => setTimeout(r, 0)); G.yT = performance.now(); } }
  G.jobMs = late; G.base = R.dyn.slice(); P = newPlayer(); MEM = { hand: 0, throw: 0, pool: 0, spin: 0 }; DIR = newDir(); Object.assign(G, { eye: EYE, sc: {}, loops: [], sec: [0, 0, 0, 0], thrown: [0, 0, 0, 0], lampT: [0, 0, 0, 0], lampV: [0, 0, 0, 0], lampS: [0, 0, 0, 0], pan: [], tick: 0, eyeMax: 99, big: 0 }); setItems(); mapNew(); applyCfg(); G.ready = performance.now() - t0; toTitle(); requestAnimationFrame(t => { last = t; frame(t); });
}
function applyCfg() { Snd.volume(CFG.v); R.auto = CFG.q === 'auto'; if (!R.auto) R.setLevel(+CFG.q); else R.maxLevel = QL.length - 1; $('oQ').value = CFG.q; $('oV').value = CFG.v; $('oS').value = CFG.s; $('oB').value = CFG.b; $('oF').checked = CFG.f; saveCfg(); }
const go = (k) => { Snd.init(); G.started = 1; start(k); }; $('bPlay').onclick = $('bNew').onclick = $('bAgain').onclick = () => go(false); $('bRetry').onclick = () => go(true); $('bRes').onclick = resume; $('bQuit').onclick = $('bQuit2').onclick = $('bQuit3').onclick = toTitle; for (const b of [$('bHow'), $('bHow2')]) b.onclick = () => $('how').classList.add('on'); document.querySelector('[data-back]').onclick = () => $('how').classList.remove('on');
for (const b of document.querySelectorAll('[data-opt]')) b.onclick = () => $('opt').classList.add('on'); $('bOk').onclick = () => { $('opt').classList.remove('on'); applyCfg(); }; for (const [i, k] of [['oV', 'v'], ['oS', 's'], ['oB', 'b']]) $(i).oninput = e => { CFG[k] = +e.target.value; if (k === 'v') Snd.volume(CFG.v); saveCfg(); }; $('oQ').onchange = e => { CFG.q = e.target.value; applyCfg(); }; $('oF').onchange = e => { CFG.f = e.target.checked; saveCfg(); };
$('paper').onclick = () => { G.papX = 1; }; Input.onUnlock = pause; addEventListener('blur', pause); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('keydown', e => { if (e.code !== 'Escape') return; if ($('opt').classList.contains('on')) return $('bOk').onclick(); if ($('how').classList.contains('on')) return $('how').classList.remove('on'); if (['play', 'ride', 'surface'].includes(G.st)) pause(); else if (G.st === 'pause' && performance.now() - G.pAt > 350) resume(); });
$('c').addEventListener('click', () => { if (['play', 'ride', 'surface'].includes(G.st) && !Input.locked) Input.lock(); }); $('c').addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
boot();
