'use strict';
/* Sutradara teror pos ronda: tingkah peniru saat tidak dilihat, reaksi saat ditolak,
   angin bambu organik, dan selingan di antara tamu. */
const Hor = (() => {
  let q = [], watch = [], bamT = 10;
  const later = (t, fn) => q.push({ t, fn });
  const step = (x, z, g = .7, kind = 'road') => { const s = Snd.once(x, .1, z, { ref: 2.6, roll: .9 }, 2); Snd.fx.foot(s, kind, g); };
  const hush = s => { amb.crickets.set(0, .15); amb.wind.set(.03, .3); later(s, () => { amb.crickets.set(1, 3); amb.wind.set(.3, 3); }); };
  /* radio di meja: musik, mati, lalu menyala sendiri */
  let rad = { n: 0, i: 0, amp: 0, t: 0 }, bolt = { t: 1e9, k: 0, s: [] };
  const RP = [-.95, 1.13, -.95];
  function radio() {
    const h = G.hour; rad.t += dt; if (!amb.static) return; let s = h < 2 ? .22 + h * .16 : 0;
    if (h < 2) {
      rad.n -= dt;
      if (rad.n < 0) {
        rad.n = pick([.42, .42, .84, .63]);
        rad.i = clamp(rad.i + pick([-1, 1, 1, -1, 2, -2]), 0, 6);
        const f = 392 * Snd.SL[rad.i % 5] * (rad.i > 4 ? 2 : 1) * (h ? R(.965, 1) : 1);
        Snd.tone({ type: 'triangle', f, f2: f * .995, a: .01, d: .7, g: .1, to: rad.src.in });
      }
    }
    if (h === 3 && rad.t > 34 && !rad.said && !V && !G.kent) {
      rad.said = 1; hush(11); Snd.duck(2.2); rad.on = 10;
      const who = G.lost[0];
      const l = who ? `Berita duka. Telah berpulang, ${who}. Jenazahnya belum mau pulang.` : `Berita duka. Telah berpulang, ${G.name}, penjaga pos. Jenazahnya masih duduk di pos.`;
      later(1.6, () => {
        if (!Snd.rekam('radio_duka', rad.src.in, .95)) Snd.voice(l, 118, rad.src.in, { step: .115, g: .8, breath: .2, max: 40 });
        say('Radio menyala sendiri: “' + l + '”', false, 7.5);
      });
      G.gap = Math.max(G.gap, 11);
    }
    if (rad.on > 0) { rad.on -= dt; s = .8; }
    amb.static.set(s, .1);
  }
  /* desau & derak batang bambu jauh di gelap agar pos ronda terasa hidup dan tegang */
  function bambooAmb() {
    if (G.mode !== 'play' && G.mode !== 'book') return;
    if (M && M.st >= 3) return;
    bamT -= dt;
    if (bamT < 0) {
      bamT = R(12, 23);
      const bx = R(-11, -5.2), bz = R(-6, 4.5);
      const s = Snd.once(bx, R(1.8, 3.2), bz, { ref: 3.4, roll: .95, amb: true }, 3);
      Snd.fx.bamboo(s, R(.26, .46));
    }
  }
  /* hujan dan kilat; satu kilat tunggal tiap belasan detik (aman jauh di bawah 3 Hz) */
  function weather() {
    G.rain = G.hour === 2 || G.hour === 4 ? 1 : 0;
    amb.rain && amb.rain.set(G.rain * .5, 2);
    if (!G.rain) { bolt.k = 0; return; }
    bolt.t -= dt; bolt.k = Math.max(0, bolt.k - dt * (bolt.k > .5 ? 2.6 : 1.1));
    if (bolt.t < 0) {
      bolt.t = R(15, 27);
      bolt.k = opt.soft ? .42 : 1;
      const n = Math.min(7, (bolt.n = (bolt.n || 0) + 1) + (G.hour > 2 ? 2 : -1));
      bolt.s = bolt.k && n > 0 ? [[-1.4, -13], [.9, -10.5], [7.5, -6], [-.2, -8.6], [1.5, -15], [.5, -5.6], [4.2, -9]].slice(0, n) : [];
      const f = R(.2, .8);
      later(.3 + f * 1.6, () => { Snd.fx.thunder(f); cue('guntur jauh', 0, 6, -14, 2.2); });
    }
  }
  function reset() {
    q = []; watch = []; bamT = R(8, 15);
    rad = { n: 1, i: 2, t: 0, on: 0, src: rad.src || Snd.at(RP[0], RP[1], RP[2], { ref: .8, send: .15 }) };
    bolt = { t: R(9, 14), k: 0, s: [], n: 0 };
    G.inter = G.hour >= 1 ? 1 : 0;
  }

  /* dipanggil saat peniru datang */
  function cast(v) {
    if (!v.sign) return;
    const p = ['miring', 'senyum']; if (G.hour >= 1) p.push('maju', 'maju');
    /* peniru adaptif lebih tenang di awal agar tidak mencurigakan sebelum pertanyaan 2/3 */
    const chance = v.adapt ? .45 : .85;
    v.act = Math.random() < chance ? pick(p.filter(x => x !== G.lastAct)) : null;
    G.lastAct = v.act; v.maxZ = G.hour < 2 ? -3.05 : -1.62;
  }
  function adaptGreeting(v) {
    if (!v || !v.adapt || Math.random() > .55) return null;
    return pick(['Cukup nama dan nomor rumah saja, kan?', 'Tadi juga tidak banyak tanya. Cepat bukakan, ya.', 'Namanya cocok kok. Tidak usah lama-lama.']);
  }
  /* siluet sunyi dari warga yang salah kamu bukakan di sesi sebelumnya (pr_salahNama) */
  function addGhost(p) {
    if (!p || watch.some(w => w.ghost)) return;
    watch.push({ m: People.body(p.f, p.sex, false, false), x: -2.5, z: -14.8, h: 'buka', ghost: true, seen: 0, hold: 0, name: p.name });
  }
  function act(v) {
    const eye = G.mode === 'play' && aim(v.x, 1.6 + v.lift, v.z) > .93;
    v.off = eye ? 0 : (v.off || 0) + dt; v.on = eye ? (v.on || 0) + dt : 0;
    if (!v.act || v.t < 3) return;
    // mulut peniru terus bergerak setelah suaranya berhenti
    if (v.act === 'miring') {
      if (!eye) v.tilt = Math.min(1.15, (v.tilt || 0) + dt * .2);
      else if (v.tilt > .7 && !v.told) { v.told = 1; Snd.fx.creak(v.snd.in); }
    } else if (v.act === 'senyum') {
      if (v.off > 2.2) v.smile = 1;
      if (v.smile && v.on > .75) { v.smile = 0; v.act = null; Snd.duck(1.1); Snd.fx.heart(.5); }
    } else if (v.act === 'maju') {
      if (v.off > .5) { v.z = Math.min(v.maxZ, v.z + dt * .42); }
      if (eye && v.z > -3.3 && !v.told) {
        v.told = 1; hush(6); Snd.duck(1.6); Snd.tone({ f: 58, f2: 40, d: 2.6, g: .55 });
        if (v.z > -2.2) { Snd.fx.sting(opt.soft ? .25 : .8); G.tear = opt.soft ? .2 : .5; say('Ia sudah berada di dalam portal.', false, 3.2); }
      }
    }
  }
  /* cara peniru pergi setelah ditolak */
  function refuse(v) {
    G.refused = (G.refused || 0) + 1;
    const p = G.refused === 1 ? ['mundur'] : ['mundur', 'tunggui', 'tunggui', 'lari'];
    if (G.refused > 2 && !G.ran) p.push('lari', 'lari');
    v.bye = pick(p);
    if (v.bye === 'lari') { G.ran = 1; hush(5); Snd.duck(2.1); v.st = 'diam'; }
  }
  function leave(v, mv) {
    if (v.anak) return Cerita.tunggu(v, mv);
    if (v.st === 'diam') { v.smile = 1; v.ry = 0; if (v.t > 2.1) { v.st = 'lari'; Snd.fx.scream(opt.soft ? .2 : .6); } return; }
    if (v.st === 'lari') {
      v.z += dt * 8.5; v.ph += dt * 30; v.walk = 1; v.smile = 1; G.tear = opt.soft ? .15 : .7;
      if (v.z > -1.15) { G.lampK = .03; G.fl = .05; G.flick = .7; G.fuel = Math.max(.08, G.fuel - .3); G.breather = Math.max(G.breather || 0, 3.5); later(.9, () => say('Tidak ada siapa-siapa. Petromaksnya hampir padam.', false, 3.5)); gone(); }
      return;
    }
    if (v.st === 'seret') { v.x -= dt * 9 * Math.min(1, v.t * 2); v.walk = 0; if (v.x < -8) gone(); return; }
    if (v.bye === 'mundur' || v.bye === 'tunggui') {
      const far = v.bye === 'mundur' ? -19 : -11.5;
      const done = mv(v.bye === 'tunggui' ? (watch.length % 2 ? -1.1 : 1.1) * (1 + watch.length * .15) : 0, far, 1.35);
      v.ry = 0;
      if (done) { if (v.bye === 'tunggui' && watch.length < 4) watch.push({ m: v.m, x: v.x, z: v.z, h: v.sign === 'mata' ? 'kosong' : 'senyum' }); gone(); }
      return;
    }
    if (v.t > .9 && mv(0, -19, 1.6)) return gone();
    if (!v.sign && !v.self && v.z < -10.5) {
      v.st = 'seret'; v.t = 0; v.taken = 1; hush(4); Snd.duck(1.4);
      Snd.noise({ f: 900, f2: 300, a: .05, d: .7, g: opt.soft ? .65 : 1.1, to: v.snd.in });
      Snd.voice('aaaaaa', v.p.sex === 'P' ? 430 : 300, v.snd.in, { step: .16, g: opt.soft ? .55 : 1, breath: .6, fall: .7 });
      cue('sesuatu menarik orang itu ke kebun bambu', -6, 1.2, -10.5, 3.2);
      const c = G.late.find(c => c.v === v); if (c) c.t = 2.4;
    }
  }
  /* selingan: tamu tanpa tubuh */
  const INTER = {
    kosong() {
      hush(9); cue('langkah di jalan', 0, .2, -12, 2.2);
      for (let i = 0; i < 9; i++) later(i * .62, () => step(0, -14 + i * 1.15, .75, 'road'));
      later(6.2, () => {
        const s = Snd.once(0, 1.5, -3.6, { ref: 2.4 }, 5);
        if (!Snd.rekam('permisi', s, 1)) Snd.voice('Permisi.', 108, s, { step: .17, g: .8, breath: .5 });
        cue('suara di depan portal', 0, 1.5, -3.6, 2.2); say('“Permisi.”', false, 2.6);
      });
      later(9.4, () => {
        Snd.duck(1.6);
        const s = Snd.once(.1, 1.7, 1.1, { ref: 1 }, 5);
        if (!Snd.rekam('disini', s, 1)) Snd.voice('Di sini.', 74, s, { whisper: true, breath: 1.5, step: .3, g: 1 });
        cue('bisikan tepat di belakangmu', .1, 1.7, 1.1, 2.5); say('“Di sini.”', false, 2.6); G.flick = .8;
      });
      return 13.5;
    },
    atap() {
      hush(7); cue('sesuatu berjalan di atas atap', 0, 3.1, -.4, 3);
      for (let i = 0; i < 7; i++) later(i * .5, () => {
        const s = Snd.once(-1.6 + i * .5, 3, -.8 + (i % 2) * .5, { ref: 1.4 }, 2);
        Snd.fx.foot(s, 'atap', .85);
      });
      later(4.4, () => {
        Snd.noise({ f: 2600, f2: 1100, q: 3, a: .1, d: .7, g: .4, to: Snd.once(1.2, 2.8, -.4, { ref: 1.2 }, 2) });
        cue('cakaran di tepi atap', 1.2, 2.8, -.4, 2.4);
      });
      return 8.5;
    },
    hitung() {
      hush(9); const s = Snd.once(-.5, 1.5, 7, { ref: 2.6 }, 9);
      if (!Snd.rekam('hitung', s, 1)) Snd.voice('satu dua tiga empat lima enam', 260, s, { step: .34, g: .6, breath: .4, size: 1.25 });
      cue('suara anak kecil menghitung di kuburan', -.5, 1.5, 7, 3.6);
      later(5.4, () => {
        Snd.duck(1.5);
        const k = Snd.once(0, 1.2, 1.5, { ref: 1.2 }, 4);
        if (!Snd.rekam('kamu', k, 1)) Snd.voice('kamu', 250, k, { whisper: true, step: .4, breath: 1.4, g: 1, size: 1.2 });
        cue('bisikan dekat sekali', 0, 1.2, 1.5, 2.4); say('“…kamu.”', false, 2.4);
      });
      return 10.5;
    }
  };
  function interlude() {
    if (!G.inter || G.count < 1) return 0;
    const k = Object.keys(INTER).filter(x => !(G.seenInter = G.seenInter || []).includes(x));
    if (!k.length || Math.random() < .35) return 0;
    const n = pick(k); G.seenInter.push(n); G.inter = 0; return INTER[n]();
  }
  function tick() {
    if (!G.jalan) {
      radio(); bambooAmb();
      for (let i = watch.length - 1; i >= 0; i--) {
        const w = watch[i];
        if (!w.ghost) continue;
        const a = G.mode === 'play' ? aim(w.x, 1.55, w.z) : 0;
        if (a > .93 && G.flash) { w.seen = 1; w.hold = (w.hold || 0) + dt; }
        if ((w.seen && a < .8) || (w.hold || 0) > 1.8) { watch.splice(i, 1); }
      }
    }
    weather();
    for (let i = q.length - 1; i >= 0; i--) { const e = q[i]; e.t -= dt; if (e.t <= 0) { q.splice(i, 1); e.fn(); } }
  }
  return { reset, cast, adaptGreeting, addGhost, act, refuse, leave, interlude, tick, INTER, later, hush, get bolt() { return bolt; }, clear() { q = []; rad.on = 0; }, get watch() { return watch; } };
})();
