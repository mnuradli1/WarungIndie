'use strict';
/* Sutradara teror. Memilih kapan rumah diam dan kapan ia bergerak, tanpa mengulang adegan yang sama berdekatan.
   Aturan adil: semua penampakan di sini bersifat sementara dan tidak pernah dihitung sebagai kejanggalan. */
const Hor = (() => {
  let H = { q: [] }, ap = null;
  const later = (t, fn) => H.q.push({ t, fn });
  const fwd = () => [Math.sin(P.yaw), -Math.cos(P.yaw)], north = c => Math.cos(P.yaw) > c;
  const free = (x, z) => !World.blocked(P.x, P.z, x, z);
  const dip = (a = .06, f = .1) => { G.lampK = a; G.fl = f; G.flick = .5; };
  const hush = s => { amb.crickets.set(0, .15); amb.wind.set(0, .2); later(s, () => { if (tamu.st === 'sepi') { amb.crickets.set(.8, 3); amb.wind.set(.14, 2); } }); };
  function poof() { dip(); ap = null; }
  function lamps(on) { W.lamps.forEach((l, i) => l.on = on(i)); E.bake(W.meshes, W.lamps, World.blocked); }
  const thud = (x, y, z, g = .8) => { const s = Snd.once(x, y, z, { ref: 2 }); Snd.noise({ f: 130, d: .16, g, to: s }); Snd.tone({ f: 74, f2: 44, d: .14, g: g * .7, to: s }); };

  const S = {
    langit: { n: 1, ok: () => P.z < -4, run() { hush(5); for (let i = 0; i < 10; i++) later(i * .19, () => thud(0, 3.1, P.z + 6 - i * .66, .55)); later(2.9, () => thud(P.x, 3.1, P.z, 1.2)); say('sesuatu berlari di atas plafon, lalu berhenti tepat di atasmu', true, 4); } },
    dalam: { n: 1, ok: () => W.hides.some(h => dist(P.x, P.z, h.x, h.z) < 2.4), run() { const h = W.hides.find(h => dist(P.x, P.z, h.x, h.z) < 2.4), s = Snd.once(h.x, 1, h.z, { ref: 1.2 }, 6); hush(5); for (let i = 0; i < 4; i++) Snd.noise({ f: 2200 + i * 200, f2: 900, q: 3, a: .1, d: .5, g: .35, t: i * .55, to: s }); later(2.7, () => thud(h.x, 1, h.z, 1.3)); say('kuku menggaruk dari dalam lemari', true, 3.4); } },
    bisik: { n: 2, ok: () => P.v > .2, run() { const k = Math.random() < .5 ? -1 : 1, s = Snd.once(P.x + Math.cos(P.yaw) * k * .35, 1.62, P.z + Math.sin(P.yaw) * k * .35, { ref: .6, send: .1 }, 5); hush(4); Snd.voice(['jangan pulang dulu', 'dia di belakangmu', 'hitung lagi lampunya', 'kamu sudah lama di sini'][Math.random() * 4 | 0], 90, s, { whisper: true, breath: 1.3, step: .13, g: .85 }); say(`bisikan di telinga ${k < 0 ? 'kiri' : 'kanan'}mu`, true, 3); } },
    gema: { n: 2, ok: () => P.v > .8, run() { H.echo = 11; H.steps = 0; H.still = 0; } },
    ujung: { n: 2, ok: () => P.z < -4.7 && P.z > -7.4 && Math.abs(P.x) < .9 && north(.85), run() { dip(.12, .15); hush(6); later(.3, () => ap = { k: 'ujung', x: .1, z: -13.7, ry: 0, t: 0, seen: 0 }); } },
    intip: { n: 2, ok: () => P.z < -4.6 && P.z > -6.4 && north(.85), run() { hush(6); ap = { k: 'intip', x: -1.75, z: -8.78, ry: .3, t: 0, seen: 0, s: 0, tilt: -.5 }; Snd.fx.creak(Snd.once(-1.3, 1.6, -8.8, { ref: 1.5 })); } },
    belakang: { n: 3, ok: () => P.v > .8 && behind(1.9), run() { hush(9); const b = behind(1.9); ap = { k: 'belakang', x: b[0], z: b[1], ry: 0, t: 0, seen: 0 }; Snd.voice('haaa', 70, Snd.once(b[0], 1.7, b[1], { ref: 1.1 }), { whisper: true, breath: 1.5, step: .7, g: .9 }); say('napas di tengkukmu', true, 3); } },
    padam: { n: 3, dark: 1, ok: () => P.z < -5 && P.z > -12.5 && W.lamps.filter(l => l.on).length > 1, run() {
      H.lock = 8.5; const was = W.lamps.map(l => l.on), ord = [3, 2, 4, 1, 0].filter(i => was[i]); hush(9); say('lampu padam satu per satu', true, 3);
      ord.forEach((i, k) => later(.2 + k * .85, () => { const cur = W.lamps.map(l => l.on); cur[i] = false; lamps(j => cur[j]); thud(W.lamps[i].x, 2.3, W.lamps[i].z, 1.1); Snd.noise({ f: 3400, q: 3, d: .05, g: .5, to: Snd.once(W.lamps[i].x, 2.3, W.lamps[i].z, { ref: 2 }) }); }));
      const e = .2 + ord.length * .85; later(e + .6, () => Snd.fx.drag(Snd.once(P.x, .2, P.z - 4, { ref: 1.6 }), 1)); later(e + 1.7, () => Snd.fx.drag(Snd.once(P.x, .2, P.z - 2, { ref: 1.6 }), 1));
      later(e + 3, () => { lamps(j => was[j]); G.lampK = 1; const f = [[0, -1], [0, 1]].map(d => [0, P.z + d[1] * 2.1]).find(p => free(p[0], p[1]) && Math.sin(P.yaw) * (p[0] - P.x) - Math.cos(P.yaw) * (p[1] - P.z) > .6); if (f) { ap = { k: 'kilat', x: f[0], z: f[1], ry: Math.atan2(P.x - f[0], P.z - f[1]), t: 0, seen: 0 }; Snd.fx.sting(opt.soft ? .4 : 1.1); G.tear = .8; } else Snd.fx.heart(.6); }); } },
    senandung: { n: 2, ok: () => P.z < -4.8 && P.z > -8 || P.z < -10.2 && P.x < 1.5, run() { H.hum = 6.2; Snd.duck(5); Snd.fx.hum(Snd.once(-4, 1, -8.3, { ref: 1.7 }, 8)); say('seseorang bersenandung dari kamar Nenek', true, 4); } },
    molor: { n: 4, ok: () => P.v > .8 && (P.z < -5 && P.z > -9.5 && north(.85) || P.x > 1.5 && P.x < W.XE - 4 && Math.sin(P.yaw) > .85), run() { H.fov = 6; Snd.duck(4); Snd.gong(52, .3, true); say('lorong ini terasa memanjang', true, 3); } },
    lintas: { n: 4, ok: () => P.z < -6 && P.z > -11 && north(.9), run() { hush(5); ap = { k: 'lintas', x: -.8, z: -13.95, ry: Math.PI / 2, t: 0, seen: 0, crawl: 1 }; for (let i = 0; i < 9; i++) later(i * .075, () => thud(-.8 + i * .3, .1, -13.95, .7)); Snd.voice('iii', 330, Snd.once(0, .6, -13.9, { ref: 2.4 }), { breath: 1, step: .2, g: .5 }); } },
    jari: { n: 2, ok: () => P.z < -4.8 && P.z > -7 && north(.86), run() { hush(6); ap = { k: 'jari', x: -.93, z: -8.52, ry: 0, t: 0, seen: 0, s: 0 }; Snd.fx.creak(Snd.once(-1, 1.4, -8.6, { ref: 1.4 })); } },
    senter: { n: 5, ok: () => G.flash && Math.abs(P.x) < 1 && P.z < -5 && front(1.25), run() { G.fd = 2.8; Snd.fx.click(); hush(6); say('Senternya mati.', false, 2.4); later(1.2, () => Snd.fx.drag(Snd.once(P.x + fwd()[0] * 3, .3, P.z + fwd()[1] * 3, { ref: 1.6 }), .8)); later(2.8, () => { const f = front(1.2); if (!f || G.mode !== 'play') return; G.fl = 1; ap = { k: 'kilat', x: f[0], z: f[1], ry: -P.yaw, t: 0, seen: 0, jaw: 1 }; Snd.fx.sting(opt.soft ? .5 : 1.4); G.tear = .9; }); } }
  };
  function behind(d) { const [x, z] = fwd(), p = [P.x - x * d, P.z - z * d]; return free(p[0] - x * .3, p[1] - z * .3) ? p : null; }
  function front(d) { const [x, z] = fwd(), p = [P.x + x * d, P.z + z * d]; return free(p[0] + x * .3, p[1] + z * .3) ? p : null; }

  function reset() { const n = G.night; H = { q: [], next: n === 1 ? R(20, 28) : R(8, 14), left: [0, 2, 3, 3, 4, 4, 4, 3][n] + G.dif - 1, echo: 0, lock: 0, steps: 0, still: 0 }; ap = null; G.fd = 0; G.hist = G.hist || []; }
  function step(run) { if (H.echo > 0) { H.steps++; const b = behind(2.3); if (b) later(run ? .16 : .27, () => { const s = Snd.once(b[0], .1, b[1], { ref: 1.1 }, 2); Snd.noise({ f: 360, d: .13, g: .55, to: s }); Snd.noise({ f: 1500, d: .06, g: .12, to: s }); }); } }
  function updAp() {
    const a = ap, d = dist(a.x, a.z, P.x, P.z), see = free(a.x, a.z), lk = see && looking(a.x, a.z, .72); a.t += dt; if (lk) a.seen += dt;
    if (a.k !== 'intip' && a.k !== 'lintas' && a.k !== 'jari') a.ry = Math.atan2(P.x - a.x, P.z - a.z);
    if (a.k === 'ujung') { if (lk && !a.told) { a.told = 1; Snd.tone({ f: 58, f2: 41, d: 3, g: .5 }); amb.fear.set(.16, .4); } if (d < 5.6 || a.seen > 2.8) poof(); else if (a.t > 13) ap = null; }
    else if (a.k === 'intip') { const lit = lk && G.flash && looking(a.x, a.z, .96) && a.s > .8; a.off = a.off || lit && a.seen > 1.1 || d < 2.7 || a.t > 7; a.s = clamp(a.s + (a.off ? -dt * 6 : dt * .6), 0, 1); a.x = -1.75 + a.s * .72; if (a.off && !a.told) { a.told = 1; thud(-1.6, .2, -8.9, .8); } if (a.off && a.s <= 0) { ap = null; } }
    else if (a.k === 'jari') { const n = a.s * 4 | 0; a.off = a.off || d < 1.9 || a.seen > 3.2 || a.t > 8; a.s = clamp(a.s + (a.off ? -dt * 7 : dt * .5), 0, 1); if ((a.s * 4 | 0) !== n && !a.off) Snd.noise({ f: 2400, d: .03, g: .2, to: Snd.once(-1, 1.4, -8.5, { ref: 1.2 }, 1) }); if (a.off && a.s <= 0) { thud(-1.6, 1, -8.9, .5); ap = null; } }
    else if (a.k === 'belakang') { if (!a.hit) { const b = behind(1.9); if (b && !looking(a.x, a.z, .3)) { a.x = b[0]; a.z = b[1]; } if (looking(a.x, a.z, .5)) { a.hit = .01; Snd.fx.sting(opt.soft ? .4 : 1.1); G.tear = .7; } else if (a.t > 8) { ap = null; Snd.voice('haaa', 60, null, { whisper: true, breath: .7, step: .5, g: .3 }); } } else { a.hit += dt; if (a.hit > .5) poof(); } }
    else if (a.k === 'lintas') { a.x += dt * 4.4; if (a.x > 2.3) ap = null; }
    else if (a.t > .5) poof();
  }
  function tick() {
    for (let i = H.q.length - 1; i >= 0; i--) { const e = H.q[i]; e.t -= dt; if (e.t <= 0) { H.q.splice(i, 1); e.fn(); } }
    if (H.fov > 0) { H.fov -= dt; H.fv = Math.sin(clamp(H.fov / 6, 0, 1) * Math.PI); }
    H.lock = Math.max(0, H.lock - dt); if (G.fd > 0) G.fd -= dt; if (ap) updAp();
    if (H.echo > 0) { H.echo -= dt; H.still = P.v < .1 ? H.still + dt : 0; if (H.steps > 4 && H.still > .5) { H.echo = 0; [0, .42, .9].forEach((t, i) => later(t, () => { const b = behind(1.8 - i * .5) || [P.x, P.z]; thud(b[0], .1, b[1], .6 + i * .15); })); say('satu langkah lagi, setelah kamu berhenti', true, 3); } }
    const calm = tamu.st === 'sepi' && !ap && !H.lock && !H.q.length && !P.hide && !G.door && !ev.call && !ev.knock && !(ev.chair && ev.chair.on);
    if (!calm) return; H.next -= dt; if (H.next > 0 || H.left <= 0) return;
    const c = Object.keys(S).filter(k => { const s = S[k]; return s.n <= G.night && !(s.dark && G.dark) && !G.hist.slice(-6).includes(k) && s.ok(); }); if (!c.length) { H.next = .4; return; }
    // adegan yang belum pernah muncul dan yang baru terbuka didahulukan
    c.sort((a, b) => (G.hist.includes(a) - G.hist.includes(b)) || S[b].n - S[a].n); const k = c[Math.random() < .65 ? 0 : Math.random() * c.length | 0]; G.hist.push(k); H.left--; H.next = R(12, 21); if (S[k].n > 1) Snd.duck(1.6); S[k].run();
  }
  return { get fov() { return H.fov > 0 ? H.fv : 0; }, reset, tick, step, S, force(k) { S[k].run(); }, get busy() { return !!ap || H.lock > 0; }, get ap() { return ap; }, clear() { ap = null; H.q = []; } };
})();
