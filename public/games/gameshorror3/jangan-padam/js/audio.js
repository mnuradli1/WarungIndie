'use strict';
/* ============================================================================
   SUARA - semua bunyi disintesis dari kode, tanpa file aset, tanpa library.
   Dipakai dua game (berkas identik): set 'spino' = AIR HITAM, set 'troodon' = JANGAN PADAM.
   Bagian 1: perkakas DSP   Bagian 2: resep bunyi   Bagian 3: pemutaran WebAudio
   Render tidak butuh AudioContext, jadi bisa dicicil saat loading.
   ========================================================================== */
const Snd = (() => {
  const SR = 22050, BLK = 32, PI2 = Math.PI * 2;

  /* ---------- derau bersama ---------- */
  const WM = (1 << 17) - 1; let WN = null;
  function white() {
    if (WN) return WN; const r = RNG(90210); WN = new Float32Array(WM + 1);
    for (let i = 0; i <= WM; i++) WN[i] = r() * 2 - 1; return WN;
  }
  const buf = (sec) => new Float32Array(Math.max(8, Math.round(sec * SR)));
  function noise(sec, R) { const w = white(), y = buf(sec); let k = R() * WM | 0; for (let i = 0; i < y.length; i++) y[i] = w[k = (k + 1) & WM]; return y; }
  const rr = (R, a, b) => a + (b - a) * R();

  /* Titik-titik [t,v,t,v..] jadi fungsi; dua titik dengan t sama = lompatan mendadak. t harus maju. */
  function pw(p) {
    if (typeof p === 'number') return () => p;
    let i = 0; const L = p.length - 4;
    return (u) => {
      while (i < L && u >= p[i + 2]) i += 2;
      const a = p[i], b = p[i + 2];
      return u <= a ? p[i + 1] : u >= b ? p[i + 3] : p[i + 1] + (p[i + 3] - p[i + 1]) * (u - a) / (b - a);
    };
  }

  /* ---------- operasi buffer (circ = melingkar, dipakai loop supaya sambungan mulus) ---------- */
  function peak(y) { let m = 1e-9; for (let i = 0; i < y.length; i++) { const a = y[i] < 0 ? -y[i] : y[i]; if (a > m) m = a; } return m; }
  function gain(y, g) { for (let i = 0; i < y.length; i++) y[i] *= g; return y; }
  const nrm = (y, p) => gain(y, (p || 1) / peak(y));
  function add(d, s, at, g, circ) {
    let k = Math.round(at * SR); const n = d.length; if (g === undefined) g = 1;
    if (circ) { k = ((k % n) + n) % n; for (let i = 0; i < s.length; i++) { d[k] += s[i] * g; if (++k === n) k = 0; } }
    else { const e = Math.min(s.length, n - k); for (let i = Math.max(0, -k); i < e; i++) d[k + i] += s[i] * g; }
    return d;
  }
  function shape(y, pts) { // amplop linear, titik dalam detik
    const f = pw(pts); let a = f(0);
    for (let i = 0; i < y.length; i += BLK) { const b = f((i + BLK) / SR), s = (b - a) / BLK, e = Math.min(BLK, y.length - i); for (let j = 0; j < e; j++) y[i + j] *= a + s * j; a = b; }
    return y;
  }
  function lp(y, f, circ) {
    const k = 1 - Math.exp(-PI2 * f / SR); let s = 0; const n = y.length;
    if (circ) for (let i = Math.max(0, n - 9000); i < n; i++) s += (y[i] - s) * k;
    for (let i = 0; i < n; i++) { s += (y[i] - s) * k; y[i] = s; } return y;
  }
  function hp(y, f, circ) {
    const k = 1 - Math.exp(-PI2 * f / SR); let s = 0; const n = y.length;
    if (circ) for (let p = 0; p < 2; p++) for (let i = 0; i < n; i++) s += (y[i] - s) * k;
    for (let i = 0; i < n; i++) { s += (y[i] - s) * k; y[i] -= s; } return y;
  }
  function bq(y, type, f, q, circ) { // biquad, f boleh berupa titik (detik)
    const F = pw(f), n = y.length; let b0 = 0, b1 = 0, b2 = 0, a1 = 0, a2 = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    const co = (fr) => {
      const w = PI2 * clamp(fr, 12, SR * .47) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q), ia = 1 / (1 + al); a1 = -2 * c * ia; a2 = (1 - al) * ia;
      if (type === 'bp') { b0 = al * ia; b1 = 0; b2 = -b0; } else if (type === 'lp') { b1 = (1 - c) * ia; b0 = b2 = b1 / 2; } else { b1 = -(1 + c) * ia; b0 = b2 = -b1 / 2; }
    };
    const run = (i0, i1, wr) => { for (let i = i0; i < i1; i++) { const x = y[i], o = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = o; if (wr) y[i] = o; } };
    const stat = typeof f === 'number';
    if (circ) { co(stat ? f : f[f.length - 1]); run(Math.max(0, n - 12000), n, false); }
    if (stat) { co(f); run(0, n, true); } else for (let i = 0; i < n; i += BLK) { co(F(i / SR)); run(i, Math.min(n, i + BLK), true); }
    return y;
  }
  function sat(y, d, bias) { // saturasi lembut relatif ke puncak
    const g = d / peak(y), b = bias || 0, o = b / (1 + b);
    for (let i = 0; i < y.length; i++) { const x = y[i] * g + b; y[i] = x / (1 + (x < 0 ? -x : x)) - o; } return y;
  }
  function decay(y, tau, atk) { // serangan singkat lalu luruh eksponensial
    const k = Math.exp(-1 / (tau * SR)), a = Math.max(1, (atk || .0008) * SR); let e = 1;
    for (let i = 0; i < y.length; i++) { y[i] *= i < a ? e * i / a : e; e *= k; } return y;
  }
  /* letupan derau: tau luruh, jenis filter, frekuensi, q */
  function burst(d, R, at, tau, g, type, f, q, circ, atk) { const y = decay(noise(Math.min(tau * 6.5, 3), R), tau, atk); if (type) bq(y, type, f, q || .8); return add(d, nrm(y), at, g, circ); }
  function thump(d, at, f0, f1, tp, tau, g, dr, circ) { // sinus jatuh = pukulan berat
    const y = buf(Math.min(tau * 6.5, 3)), kp = Math.exp(-1 / (tp * SR)); let p = 0, e = 1;
    for (let i = 0; i < y.length; i++) { p += PI2 * (f1 + (f0 - f1) * e) / SR; e *= kp; y[i] = Math.sin(p); }
    if (dr) sat(y, dr, .15); return add(d, nrm(decay(y, tau, .002)), at, g, circ);
  }
  function modes(d, at, list, g, circ) { // resonator luruh [frek, tau, gain]
    let mx = 0, sg = 0; for (const m of list) { mx = Math.max(mx, m[1]); sg += m[2]; } const y = buf(Math.min(mx * 6, 3)), n = y.length;
    for (const m of list) {
      if (m[0] > SR * .47) continue; const w = PI2 * m[0] / SR, r = Math.exp(-1 / (m[1] * SR)), c = 2 * r * Math.cos(w), r2 = r * r; let y1 = 0, y2 = 0, x = Math.sin(w) * m[2] / sg; const e = Math.min(n, m[1] * 7 * SR | 0);
      for (let i = 0; i < e; i++) { const o = x + c * y1 - r2 * y2; x = 0; y2 = y1; y1 = o; y[i] += o; }
    }
    return add(d, y, at, g === undefined ? 1 : g, circ);
  }
  function echo(y, taps, f) { const s = lp(y.slice(), f || 2500); for (const t of taps) add(y, s, t[0], t[1]); return y; }
  /* tahap akhir: buang DC, pudar tepi, normalkan */
  function fin(y, p, fi, fo) {
    hp(y, 16); const n = y.length, a = (fi || .002) * SR | 0, b = Math.min(n >> 1, (fo || .02) * SR | 0);
    for (let i = 0; i < a; i++) y[i] *= i / a; for (let i = 0; i < b; i++) { const t = i / b; y[n - 1 - i] *= t * t * (3 - 2 * t); }
    return nrm(y, p || .92);
  }
  const finL = (y, p) => nrm(hp(y, 16, true), p || .85);

  /* ---------- SUARA MAKHLUK ----------
     Denyut glotis per siklus (jitter, shimmer, subharmonik, kekacauan logistik) + turbulensi,
     lewat formant bergerak, saturasi, lalu modulasi kasar 30-150 Hz. Semua titik memakai u = 0..1. */
  function voice(o, R) {
    const w = white(), n = Math.round(o.dur * SR), y = new Float32Array(n), K = o.F.length;
    const f0 = pw(o.f0), vo = pw(o.vo === undefined ? 1 : o.vo), br = pw(o.br || 0), ch = pw(o.ch || 0), su = pw(o.sub || 0);
    const Ff = o.F.map(a => pw(a[0])), Fq = o.F.map(a => a[1]), Fg = o.F.map(a => a[2]);
    const oq = o.oq || .6, jit = o.jit === undefined ? .03 : o.jit, shim = o.shim === undefined ? .15 : o.shim, dir = o.dir || 0, tl = o.tilt ? 1 - Math.exp(-PI2 * o.tilt / SR) : 1;
    const B = new Float64Array(K), A1 = new Float64Array(K), A2 = new Float64Array(K), Y1 = new Float64Array(K), Y2 = new Float64Array(K);
    let ph = .999, per = 1, amp = 1, odd = 0, x = .2 + .6 * R(), g = 0, x1 = 0, x2 = 0, wk = R() * WM | 0, f = 0, v = 0, b = 0, c = 0, s = 0, wd = 0;
    for (let i = 0; i < n; i++) {
      if ((i & 31) === 0) {
        const u = i / n; wd += (R() - .5) * .3 - wd * .06; f = f0(u) * (1 + wd * (o.wan === undefined ? .06 : o.wan)) / SR; v = vo(u); b = br(u); c = ch(u); s = su(u);
        for (let k = 0; k < K; k++) { const q = PI2 * clamp(Ff[k](u) * (1 + wd * .04), 20, 10200) / SR, al = Math.sin(q) / (2 * Fq[k]), ia = 1 / (1 + al); B[k] = al * ia * Fg[k]; A1[k] = -2 * Math.cos(q) * ia; A2[k] = (1 - al) * ia; }
      }
      ph += f * per;
      if (ph >= 1) {
        ph -= 1; if (ph >= 1) ph = 0; odd ^= 1; x = 3.97 * x * (1 - x); if (x < .001 || x > .999) x = .37;
        per = 1 + jit * (R() * 2 - 1) + c * (x - .5) * .95 + (odd ? s * .1 : -s * .1); if (per < .3) per = .3;
        amp = (1 + shim * (R() * 2 - 1)) * (odd ? 1 : 1 - s * .75) * (1 - c * .6 * x);
      }
      const t = ph / oq; let fl = 0, d = 0; if (t < 1) { fl = t * t * (1 - t) * 6.75; d = (2 * t - 3 * t * t) * 2; }
      g += (d * amp - g) * tl;
      const e = g * v + w[wk = (wk + 1) & WM] * b * (.35 + .65 * fl); let sum = e * dir; const dx = e - x2; x2 = x1; x1 = e;
      for (let k = 0; k < K; k++) { const z = B[k] * dx - A1[k] * Y1[k] - A2[k] * Y2[k]; Y2[k] = Y1[k]; Y1[k] = z; sum += z; }
      y[i] = sum;
    }
    sat(y, o.drive || 2.5, o.bias === undefined ? .12 : o.bias);
    /* amplop tak rata + kekasaran */
    const am = pw(o.amp || [0, 0, .05, 1, .8, .8, 1, 0]), ro = pw(o.ro || 0), rf = pw(o.rf || 70), ir = o.ir === undefined ? .25 : o.ir;
    let a = 0, da = 0, rp = R(), fw = 0, rs = 0, rv = 0, rj = 1;
    for (let i = 0; i < n; i++) {
      if ((i & 31) === 0) { const u = i / n; fw += (R() - .5) * .5 - fw * .05; a += da * 32; const u2 = Math.min(1, u + 32 / n); da = (Math.max(0, am(u2) * (1 + ir * fw)) - a) / 32; rs = rf(u) / SR; rv = ro(u); }
      rp += rs * rj; if (rp >= 1) { rp -= 1; rj = 1 + (R() - .5) * .35; } const t = rp < .5 ? 2 * rp : 2 - 2 * rp;
      y[i] *= (a + da * (i & 31)) * (1 - rv * t * t * (3 - 2 * t));
    }
    return y;
  }

  /* modulasi kasar bersama: menyatukan lapisan jadi satu tenggorokan (titik dalam u = 0..1) */
  function rasp(y, dep, frq, R) {
    const D = pw(dep), F = pw(frq), n = y.length; let p = R(), j = 1, d = 0, f = 0, k = 1;
    for (let i = 0; i < n; i++) {
      if ((i & 31) === 0) { d = D(i / n); f = F(i / n) / SR; } p += f * j; if (p >= 1) { p -= 1; j = 1 + (R() - .5) * .4; k = .7 + .3 * R(); }
      const t = p < .3 ? p / .3 : (1 - p) / .7; y[i] *= 1 - d * k * (1 - t * t * (3 - 2 * t)); // buka cepat, tutup lambat
    }
    return y;
  }

  /* ============================ RESEP BUNYI ============================ */
  const DEF = {};
  /* uw: penguatan saat telinga di dalam air (bunyi yang merambat lewat air/beton); self: tubuh pemain, tidak ikut teredam under()
     o: loop, g gain, rv reverb, ref/max jarak, amb masuk bus ambience, pr prioritas, pv acak nada */
  const def = (name, set, n, fn, o) => { DEF[name] = Object.assign({ name, set, n, fn, g: .6, rv: .12, ref: 2.5, max: 45, pr: 1, pv: .04 }, o); };
  const sc = (l, k, t) => l.map(m => [m[0] * k, m[1] * (t || 1), m[2]]);

  /* ---------- pemain ---------- */
  function boot(R, y, at, g) {
    thump(y, at, rr(R, 170, 210), rr(R, 75, 95), .012, .03, .8 * g, 1.5);
    burst(y, R, at, .006, .55 * g, 'bp', rr(R, 1500, 2300), 1);
    burst(y, R, at + rr(R, .035, .06), .022, .28 * g, 'bp', rr(R, 700, 1300), .8, false, .008);
  }
  def('step_hard', 'b', 4, (v, R) => { const y = buf(.3); boot(R, y, .004, 1); burst(y, R, .02, .035, .1, 'hp', 3000, .7, false, .015); return fin(y); }, { g: .85, rv: .14, pv: .07 });
  def('step_metal', 'b', 4, (v, R) => {
    const y = buf(.62), k = rr(R, .92, 1.1); boot(R, y, .004, .8);
    modes(y, .004, sc([[212, .09, 1], [347, .12, .9], [538, .1, .8], [811, .13, .55], [1290, .08, .5], [2110, .05, .35], [3380, .03, .25]], k), .9);
    modes(y, rr(R, .05, .075), sc([[640, .04, 1], [1480, .03, .7], [2760, .02, .5]], k), .3); return fin(sat(y, 1.4));
  }, { g: .75, rv: .2, pv: .06 });
  def('step_mud', 'b', 4, (v, R) => {
    const y = buf(.46); thump(y, .003, 120, 58, .02, .035, .7, 1.2); burst(y, R, .003, .03, .6, 'lp', 900, .8, false, .004);
    const q = voice({ dur: .3, f0: [0, rr(R, 60, 90), 1, rr(R, 150, 220)], vo: .7, br: 1.2, jit: .4, shim: .6, F: [[[0, 420, 1, rr(R, 900, 1300)], 5, 1], [[0, 900, 1, 2100], 4, .6]], amp: [0, 0, .2, .4, .55, 1, .75, .5, 1, 0], drive: 2, ir: .9 }, R);
    add(y, nrm(q), .07, .55); burst(y, R, rr(R, .2, .26), .009, .3, 'bp', rr(R, 900, 1500), 3); return fin(y);
  }, { g: .85, rv: .05, pv: .08 });

  const inh = (dur, R, a, o) => voice(Object.assign({ dur, f0: 180, vo: 0, br: 1, F: [[[0, 700, 1, 950], 3, .8], [[0, 1500, 1, 1900], 4, 1], [[0, 2700, 1, 3300], 4, .7], [5200, 2, .3]], amp: [0, 0, .25, .5 * a, .7, a, .9, .5 * a, 1, 0], drive: 1.2, bias: 0, ir: .2 }, o), R);
  const exh = (dur, R, a, o) => voice(Object.assign({ dur, f0: 120, vo: 0, br: 1, F: [[[0, 620, 1, 430], 3, 1], [[0, 1250, 1, 1000], 4, .8], [[0, 2500, 1, 2200], 4, .4]], amp: [0, 0, .12, a, .4, .6 * a, 1, 0], drive: 1.2, bias: 0, ir: .2 }, o), R);
  def('breath_calm', 'b', 2, (v, R) => { const y = buf(3); add(y, inh(1.15, R, .55), .02); add(y, exh(1.5, R, .8), 1.32); return fin(y, .8); }, { self: 1, g: .6, rv: 0, pv: .03 });
  def('breath_scared', 'b', 3, (v, R) => {
    const y = buf(1.16), k = rr(R, .9, 1.1), tr = { ro: .6, rf: [0, 9, 1, 13], ir: .7 };
    add(y, inh(.44 * k, R, .9, tr), .01); add(y, exh(.52, R, 1, Object.assign({ f0: [0, rr(R, 260, 330), 1, 200], vo: v === 1 ? .1 : .035, jit: .08, sub: .3 }, tr)), .52); return fin(y, .85);
  }, { self: 1, g: .55, rv: 0, pv: .05 });
  def('gasp', 'b', 2, (v, R) => fin(add(buf(.95), inh(.55, R, 1, { f0: [0, 320, .5, 540, 1, 470], vo: [0, .05, .4, .22, 1, .05], jit: .07, sub: .4, amp: [0, 0, .1, .7, .5, 1, .82, .7, .9, 0, 1, 0], ir: .4 }), .005), .88, .002, .05), { self: 1, g: .42, rv: 0 });
  function lub(d, at, g) { thump(d, at, 135, 66, .025, .055, g, 3); thump(d, at + .004, 260, 150, .02, .03, g * .45, 1.5); }
  def('_lub', 'b', 1, () => { const y = buf(.42); lub(y, .003, 1); return fin(lp(y, 600)); }, {});
  def('heartbeat', 'b', 1, () => { const y = buf(.72); lub(y, .003, 1); lub(y, .27, .62); return fin(lp(y, 600)); }, { self: 1, g: .6, rv: 0, pv: .01 });

  /* ---------- kejutan dan antarmuka ---------- */
  def('sting', 'b', 2, (v, R) => {
    const y = buf(2.6), n = y.length, base = v ? [98, 104, 233, 247, 466, 698, 740, 1109, 1480, 1568] : [87, 92, 196, 277, 415, 554, 587, 932, 1245, 1319], s = new Float32Array(n);
    for (const f of base) { // gugus gesek disonan yang meleset naik
      let p = R(), k = 0, wob = 0; const g = 1 / Math.sqrt(f / 90), up = rr(R, .02, .09);
      for (let i = 0; i < n; i++) { if ((i & 31) === 0) { wob += (R() - .5) * .012 - wob * .08; k = f * (1 - up * Math.exp(-i / 1500) + wob + .025 * i / n) / SR; } p += k; if (p > 1) p -= 1; s[i] += (p * 2 - 1) * g; }
    }
    bq(s, 'lp', [0, 7500, .3, 5000, 2.6, 700], .8); sat(s, 5); shape(s, [0, 0, .006, 1, .35, .8, 1, .38, 2.55, 0]);
    const t = voice({ dur: 1.5, f0: [0, 640, .1, 1500, .3, 1320, .3, 1750, 1, 700], ch: [0, .5, 1, .9], sub: .6, br: .5, F: [[2100, 3, 1], [[0, 3000, 1, 2200], 4, 1], [4700, 3, .7]], amp: [0, 0, .01, 1, .3, .6, 1, 0], ro: .7, rf: [0, 95, 1, 60], drive: 4 }, R);
    add(y, nrm(s), .004, .8); add(y, nrm(t), .004, .55); thump(y, .002, 160, 38, .05, .3, 1, 3); burst(y, R, .002, .05, .9, 'lp', 5000, .7);
    modes(y, .003, [[311, .7, 1], [523, .6, .8], [877, .5, .7], [1433, .4, .5], [2290, .3, .4]], .5); return fin(sat(y, 2.6), .97, .0015, .1);
  }, { self: 1, g: 1, rv: .22, pr: 9, pv: .02 });
  def('whoosh', 'b', 2, (v, R) => { const y = noise(.62, R); bq(y, 'bp', v ? [0, 250, .25, 1500, .62, 300] : [0, 350, .32, 2400, .62, 420], 1.3); return fin(shape(y, [0, 0, .12, .25, .28, 1, .42, .4, .62, 0])); }, { g: .6 });
  def('pickup', 'b', 1, (v, R) => { const y = buf(.5); burst(y, R, .003, .014, .5, 'bp', 1900, 1); burst(y, R, .07, .02, .4, 'bp', 1200, 1.2); modes(y, .075, [[1310, .07, 1], [2090, .06, .7], [3370, .04, .4]], .5); burst(y, R, .1, .05, .16, 'hp', 2600, .7, false, .03); return fin(y); }, { g: .5, rv: .05 });
  def('ui', 'b', 1, (v, R) => { const y = buf(.14); modes(y, .002, [[520, .02, 1], [790, .014, .6]], 1); burst(y, R, .002, .004, .25, 'hp', 2500); return fin(y); }, { self: 1, g: .45, rv: 0, pv: .01 });
  def('click', 'b', 1, (v, R) => { const y = buf(.1); burst(y, R, .002, .0025, 1, 'bp', 3200, 1.2); burst(y, R, .021, .004, .7, 'bp', 2100, 1.4); modes(y, .021, [[980, .009, 1]], .4); return fin(y, .9, .001, .02); }, { g: .5, rv: .04, pv: .02 });
  def('throw', 'b', 1, (v, R) => { const y = noise(.42, R); bq(y, 'bp', [0, 500, .13, 1700, .42, 600], 1.6); shape(y, [0, 0, .06, .3, .13, 1, .22, .3, .42, 0]); burst(y, R, .02, .03, .35, 'lp', 700, .7, false, .01); return fin(y); }, { g: .55 });
  function shards(d, R, at, sp, cnt, g, circ) { for (let i = 0; i < cnt; i++) { const f = rr(R, 1900, 7600), t = at + Math.pow(R(), 1.8) * sp; modes(d, t, [[f, rr(R, .015, .06), 1], [f * rr(R, 1.4, 1.8), .02, .6], [f * rr(R, 2.1, 2.7), .012, .3]], g * rr(R, .25, 1) * (1 - .7 * (t - at) / sp), circ); } }
  def('glass', 'b', 2, (v, R) => { const y = buf(1.25); burst(y, R, .002, .012, 1, 'hp', 1800, .7); burst(y, R, .004, .06, .5, 'bp', 4600, .8); modes(y, .003, [[1140, .02, 1], [2380, .04, .9], [3920, .05, .8], [5210, .04, .6]], .8); shards(y, R, .03, .85, 34, .85); return fin(sat(y, 1.6)); }, { g: .75, rv: .25, max: 70, pr: 3 });
  const STEEL = [[93, .32, .9], [147, .4, 1], [231, .42, .9], [318, .38, .8], [467, .34, .7], [689, .3, .6], [1013, .24, .5], [1487, .18, .4], [2230, .12, .3], [3310, .07, .2]];
  const bang = (y, R, at, k, t, g) => { modes(y, at, STEEL.map(m => [m[0] * k * rr(R, .97, 1.03), m[1] * t, m[2]]), 1.5 * g); burst(y, R, at, .012, .8 * g, 'lp', 3800, .7); thump(y, at, 150 * k, 62 * k, .02, .09, .8 * g, 2); };
  def('metal_bang', 'b', 3, (v, R) => { const y = buf(1.9); bang(y, R, .003, [1, .82, 1.25][v], 1, 1); if (v) bang(y, R, .003 + rr(R, .09, .16), 1.3, .5, .3); return fin(sat(y, 2.5), .94, .001, .2); }, { g: .8, rv: .35, ref: 4, max: 80, pr: 3 });
  def('creak', 'b', 3, (v, R) => { // gesekan lengket-lepas pada logam/kayu tua
    const d = [1.5, 1.1, 1.9][v], k = [1, 1.3, .78][v];
    return fin(voice({ dur: d, f0: [[0, 34, .25, 72, .5, 48, .5, 85, .8, 120, 1, 60], [0, 90, .4, 45, .6, 110, 1, 150], [0, 24, .5, 40, .7, 70, 1, 32]][v], oq: .25, jit: .22, shim: .5, br: .12, F: [[[0, 480 * k, 1, 560 * k], 14, 1], [[0, 1130 * k, 1, 1260 * k], 18, 1], [[0, 1900 * k, 1, 2230 * k], 20, .8], [3350 * k, 16, .5]], amp: [0, 0, .1, .5, .35, 1, .5, .35, .8, .9, 1, 0], drive: 1.6, ir: .8 }, R), .88, .004, .08);
  }, { g: .42, rv: .35, pv: .1, max: 50 });
  def('drip', 'b', 4, (v, R) => { // gelembung: nada naik cepat
    const y = buf(.5), f = rr(R, 620, 1250), n = SR * .11 | 0, s = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { p += PI2 * f * (1 + 1.1 * (i / n)) / SR; s[i] = Math.sin(p) * Math.exp(-i / (SR * .017)) * Math.min(1, i / 25); }
    burst(y, R, .002, .002, .35, 'hp', 2400); add(y, s, .012, 1); if (v & 1) add(y, s, rr(R, .05, .08), .35); echo(y, [[.083, .3], [.151, .19], [.236, .1]], 1800); return fin(y, .85, .002, .08);
  }, { g: .28, rv: .5, pv: .14, amb: 1, pr: 0, max: 30 });

  /* ---------- drone dan lapisan ketegangan (loop, frekuensi dibulatkan ke kelipatan 1/durasi) ---------- */
  function tones(sec, list, R, lfoMax) { // [frek, gain, jumlah harmonik]
    const y = buf(sec), n = y.length, S = 4096, sn = tones.t || (tones.t = Float32Array.from({ length: S }, (_, i) => Math.sin(PI2 * i / S)));
    for (const [f, g, H] of list) for (let h = 1; h <= (H || 1); h++) {
      const c = Math.round(f * h * n / SR), st = c / n * S, l = (1 + R() * lfoMax | 0) / n * S, dp = rr(R, .3, .75); let p = R() * S, q = R() * S; const a = g / h;
      let e = a * (1 - dp * (.5 + .5 * sn[q & 4095]));
      for (let i = 0; i < n; i += 64) { const m = Math.min(64, n - i); q += l * m; const e1 = a * (1 - dp * (.5 + .5 * sn[q & 4095])), de = (e1 - e) / m; for (let j = i; j < i + m; j++) { y[j] += sn[p & 4095] * e; e += de; p += st; if (p >= S) p -= S; } e = e1; }
    }
    return y;
  }
  const loopN = (sec, R, type, f, q) => nrm(bq(noise(sec, R), type, f, q || .7, true));
  def('amb_drone', 'b', 1, (v, R) => { const y = nrm(tones(8, [[43.5, 1, 4], [46.1, .7, 4], [65.4, .6, 3], [92.7, .35, 2], [138.8, .2, 2], [196.2, .1, 1]], R, 4)); add(y, loopN(8, R, 'bp', [0, 140, 3, 260, 5.5, 110, 8, 140], 1.2), 0, .5); add(y, loopN(8, R, 'lp', 75), 0, .5); return finL(sat(y, 1.6)); }, { loop: 1, g: .18, rv: 0, amb: 1 });
  def('_press', 'b', 1, (v, R) => { const y = nrm(tones(6, [[58, 1, 3], [61.5, .8, 3], [87, .4, 2]], R, 3)); add(y, loopN(6, R, 'lp', 210), 0, .8); add(y, loopN(6, R, 'bp', 520, 5), 0, .1); return finL(sat(y, 1.4)); }, { loop: 1 }); // tekanan di telinga
  def('_tlow', 'b', 1, (v, R) => { const y = nrm(tones(6, [[41.2, 1, 5], [43.7, .9, 5], [61.7, .6, 4], [82.6, .5, 3], [87.4, .45, 3]], R, 3)); add(y, loopN(6, R, 'lp', 160), 0, .35); return finL(sat(y, 2.2)); }, { loop: 1 });
  def('_tmid', 'b', 1, (v, R) => finL(sat(lp(tones(6, [[174.6, .8, 4], [185.8, .8, 4], [196.9, .7, 4], [207.5, .6, 3], [262.3, .45, 3], [277.6, .45, 3], [293.1, .35, 3], [370.2, .3, 2], [392.6, .3, 2]], R, 9), 1500, true), 2)), { loop: 1 });
  def('_thigh', 'b', 1, (v, R) => { // senar digesek kasar: gergaji + derau busur lewat resonator sempit
    const y = buf(5), n = y.length;
    for (const f of [1108, 1174, 1245, 1661, 1760, 2217]) {
      const s = noise(5, R), c = Math.round(f * n / SR) / n, w = noise(5, R); lp(w, 9, true); nrm(w); let p = R();
      for (let i = 0; i < n; i++) { p += c; if (p > 1) p -= 1; const a = .55 + w[i]; s[i] = (s[i] * .8 + p * 1.6 - .8) * (a > 0 ? a : 0); }
      add(y, nrm(bq(s.slice(), 'bp', f, 26, true)), 0, 1, true); add(y, nrm(bq(s, 'bp', f * 2.01, 30, true)), 0, .4, true);
    }
    return finL(sat(y, 2.2));
  }, { loop: 1 });

  /* ================================= AIR ================================= */
  /* gelembung (Minnaert): sinus pendek yang nadanya naik; besar = rendah dan panjang */
  function bub(d, at, f, tau, up, g, circ) {
    const n = Math.min(SR, tau * 6.5 * SR) | 0, s = new Float32Array(n), k = Math.exp(-1 / (tau * SR)), a = SR * Math.min(.012, .7 / f), w = PI2 * f / SR, u = up / n; let p = 0, e = g;
    for (let i = 0; i < n; i++) { p += w * (1 + u * i); s[i] = Math.sin(p) * (i < a ? e * i / a : e); e *= k; } return add(d, s, at, 1, circ);
  }
  function boil(d, R, t0, t1, cnt, fa, fb, g, pow, circ) { // awan gelembung; pow > 1 = padat di awal lalu menipis
    for (let i = 0; i < cnt; i++) { const f = fa * Math.pow(fb / fa, R()); bub(d, t0 + (t1 - t0) * Math.pow(R(), pow || 1), f, clamp(rr(R, 8, 15) / f, .004, .08), rr(R, .15, 1), g * rr(R, .25, 1) * Math.pow(fa / f, .4), circ); }
  }
  const dribble = (d, R, t0, t1, cnt, g, circ) => { for (let i = 0; i < cnt; i++) bub(d, t0 + (t1 - t0) * Math.pow(R(), 1.5), rr(R, 1100, 4200), rr(R, .003, .009), rr(R, .1, .8), g * rr(R, .2, 1), circ); };
  function splash(d, R, at, z, g, circ) { // z 0 kecil .. 1 besar
    thump(d, at, 180 - 60 * z, 74 - 26 * z, .03 + .03 * z, .04 + .11 * z, g * (.3 + .5 * z), 1.5, circ);
    burst(d, R, at, .028 + .1 * z, g * .8, 'bp', 1500 - 850 * z, .6, circ, .004 + .012 * z);
    burst(d, R, at + .02 + .05 * z, .06 + .2 * z, g * .32, 'hp', 2600, .7, circ, .02 + .05 * z);
    boil(d, R, at + .02, at + .25 + .7 * z, 9 + 24 * z | 0, 300 - 170 * z, 1900, g * .45, 1.6, circ);
  }
  const air = (F, amp, o, R) => nrm(voice(Object.assign({ f0: 60, vo: 0, br: 1, F, amp, drive: 1.6, bias: 0, ir: .5 }, o), R)); // turbulensi murni

  /* ============================== SPINOSAURUS ==============================
     Di ATAS air: napas, serak, basah, terang. Di BAWAH air: hanya tekanan, dengung dan denyut, tanpa nada tinggi. */
  def('spino_breath', 's', 2, (v, R) => { // muncul pelan: embusan panjang yang membesar lewat tabung moncong, lalu tarikan serak
    const y = buf(4.2), k = v ? .9 : 1;
    add(y, nrm(voice({ dur: 2.3, f0: [0, 36 * k, .3, 34, 1, 24], vo: [0, .15, .3, .4, 1, .4], sub: .6, jit: .15, br: 1, F: [[[0, 165 * k, .3, 205 * k, 1, 118], 5, 2.2], [[0, 480 * k, .3, 620 * k, 1, 390], 5, 1.5], [[0, 1000, .25, 1500, 1, 700], 1.8, .34], [4600, 1.2, .07]], amp: [0, 0, .08, .25, .24, 1, .45, .6, .75, .3, 1, 0], ro: [0, .5, .25, .6, 1, .85], rf: [0, 41, .3, 35, 1, 26], drive: 2.4, ir: .35 }, R)), .01, 1);
    boil(y, R, .02, 1.2, 28, 130, 1200, .26, 1.1); dribble(y, R, .3, 3, 40, .12);
    add(y, nrm(voice({ dur: 1.45, f0: [0, 30, 1, 43], vo: .3, jit: .2, sub: .5, br: 1, F: [[[0, 165, 1, 260], 6, 1.1], [[0, 500, 1, 780], 6, 1], [[0, 1450, 1, 2200], 4, .5]], amp: [0, 0, .35, .6, .8, 1, .95, .5, 1, 0], ro: .65, rf: [0, 29, 1, 38], drive: 2, bias: 0, ir: .5 }, R)), 2.55, .42);
    return fin(echo(y, [[.13, .1], [.29, .07]], 1400), .94, .01, .12);
  }, { g: 0.8, rv: .4, ref: 5, max: 75, pr: 8, pv: .04 });
  const BEL = [
    { d: 4, b: [0, 44, .1, 62, .22, 88, .45, 94, .45, 70, .62, 82, .8, 58, 1, 33], h: [0, 170, .12, 262, .3, 352, .45, 372, .45, 248, .65, 296, .85, 196, 1, 110] },
    { d: 3.6, b: [0, 70, .08, 98, .3, 84, .3, 58, .4, 66, .55, 104, .72, 92, .72, 61, 1, 30], h: [0, 280, .1, 392, .3, 330, .3, 220, .5, 415, .72, 350, .72, 233, 1, 120] }];
  def('spino_bellow', 's', 2, (v, R) => { // lenguhan buaya lewat tabung panjang: berongga, dada bergetar di 18-24 Hz, air di kerongkongan
    const s = BEL[v], d = s.d, y = buf(d + .5), env = [0, 0, .06, .4, .18, .85, .3, 1, .5, .9, .7, .75, .86, .35, 1, 0];
    const a = voice({ dur: d, f0: [0, 19, .3, 24, .6, 22, 1, 15], sub: .3, jit: .06, shim: .2, oq: .35, br: .3, F: [[[0, 68, .4, 92, 1, 62], 2.2, 1.1], [[0, 128, .4, 158, 1, 112], 4, 1.2], [255, 5, .5]], amp: [0, 0, .05, .7, .25, 1, .75, .9, .92, .5, 1, 0], drive: 4.5, ir: .25 }, R);
    const b = voice({ dur: d, f0: s.b, sub: [0, .3, .3, .5, .5, .9, 1, .8], ch: [0, .1, .3, .2, .46, .75, .6, .4, 1, .7], jit: .05, shim: .25, oq: .5, br: [0, .4, .4, .25, 1, .7], F: [[[0, 170, .25, 265, .55, 290, 1, 160], 9, 1.3], [[0, 430, .25, 610, .55, 660, 1, 400], 10, 1.5], [[0, 1010, .3, 1390, 1, 900], 8, .8], [2300, 4, .3]], amp: env, ro: [0, .35, .25, .55, .5, .7, 1, .85], rf: [0, 31, .25, 44, .5, 58, .75, 39, 1, 27], drive: 4.5, ir: .35 }, R);
    const c = voice({ dur: d, f0: s.h, sub: .8, ch: [0, .4, .4, .7, .5, 1, 1, .9], jit: .05, shim: .35, br: .6, F: [[[0, 560, .3, 780, 1, 480], 7, 1], [[0, 1500, .3, 2050, 1, 1300], 5, .8], [3400, 4, .4]], amp: [0, 0, .14, .2, .28, 1, .46, .9, .52, 1, .7, .45, .85, .1, 1, 0], ro: [0, .5, .4, .85, 1, .9], rf: [0, 62, .4, 88, .6, 70, 1, 36], drive: 4, ir: .7 }, R);
    const w = air([[[0, 420, .4, 760, 1, 300], 4, 1], [[0, 1100, .4, 1700, 1, 800], 4, .7]], [0, 0, .1, .7, .5, .6, .8, 1, .93, .7, 1, 0], { dur: d, ro: .95, rf: [0, 17, .5, 26, 1, 11], ir: .9 }, R);
    add(y, nrm(a), 0, .55); add(y, nrm(b), 0, 1); add(y, nrm(c), 0, .52); add(y, w, 0, .22); boil(y, R, d * .6, d * .98, 16, 130, 600, .16, .8);
    sat(y, 3.2, .08); rasp(y, [0, .3, .2, .5, .45, .6, .75, .75, 1, .5], [0, 31, .25, 42, .5, 53, .75, 37, 1, 30], R); return fin(echo(y, [[.17, .22], [.31, .17], [.47, .11]], 900), .97, .005, .3);
  }, { g: 1, rv: .55, ref: 11, max: 260, pr: 10, uw: 0.6, pv: .03 });
  def('spino_growl', 's', 3, (v, R) => { // denyut terpisah seperti kayu dipukul di dalam tong basah
    const d = [2.6, 2, 3.2][v], k = [1, 1.2, .84][v];
    const y = voice({ dur: d, f0: [0, 24 * k, .25, 38 * k, .5, 31 * k, .5, 43 * k, .8, 33 * k, 1, 19 * k], sub: [0, .2, .5, .6, 1, .4], ch: [0, .1, .5, .45, 1, .3], jit: .09, shim: .4, oq: .2, br: [0, .3, .5, .2, 1, .5], F: [[[0, 118, .5, 158, 1, 108], 5, .7], [[0, 265 * k, .5, 385 * k, 1, 250 * k], 9, 1.2], [[0, 720, .5, 980, 1, 680], 9, 1.2], [[0, 1650, .5, 2150, 1, 1500], 7, .8]], amp: [0, 0, .15, .7, .4, .85, .6, 1, .85, .65, 1, 0], ro: [0, .3, .5, .5, 1, .4], rf: [0, 33, .5, 46, 1, 31], drive: 4, ir: .5 }, R);
    nrm(y); add(y, air([[[0, 340, 1, 620], 5, 1], [1300, 4, .5]], [0, 0, .3, .7, .7, 1, 1, 0], { dur: d, ro: .95, rf: [0, 12, .6, 19, 1, 8], ir: 1 }, R), 0, .16); return fin(y, .94, .005, .15);
  }, { g: .95, rv: .35, ref: 5, max: 80, pr: 8, uw: 0.6, pv: .04 });
  def('spino_sub', 's', 1, (v, R) => { // terasa di dada: layangan 3,5 Hz, getar 18 Hz, tiga kayuhan ekor per putaran
    const L = 8, y = nrm(tones(L, [[61.5, 1, 4], [65, .9, 4], [41, .7, 5], [92.2, .5, 2], [98.1, .4, 2]], R, 3)), n = y.length, w = loopN(L, R, 'bp', 150, .9), sw = PI2 * 3 / n, fl = PI2 * 144 / n;
    for (let i = 0; i < n; i++) { const s = .5 + .5 * Math.sin(sw * i), m = .32 + .68 * s * s; y[i] = (y[i] * (.68 + .32 * Math.sin(fl * i)) + w[i] * .5 * s * s) * m; }
    boil(y, R, 0, L, 9, 62, 150, .3, 1, true); return finL(sat(bq(y, 'lp', 340, .7, true), 2));
  }, { loop: 1, g: 0.7, rv: .05, ref: 5, max: 38, pr: 7, uw: 1.9 });
  def('spino_snap', 's', 2, (v, R) => { // rahang panjang: katupan kosong, gigi beradu berurutan, air terlempar
    const y = buf(1); burst(y, R, .003, .005, 1, 'bp', 1700, .8); modes(y, .003, sc([[236, .05, 1], [505, .035, 1], [930, .024, .8], [1720, .014, .55]], v ? .9 : 1), 2.1); thump(y, .003, 190, 62, .02, .07, .55, 3);
    for (let i = 1; i < 6; i++) { const t = .006 + i * rr(R, .009, .014); modes(y, t, [[rr(R, 1500, 2300), .009, 1], [rr(R, 2700, 3900), .006, .8]], .5 * Math.pow(.75, i)); }
    burst(y, R, .03, .06, .32, 'bp', 950, .7, false, .01); dribble(y, R, .05, .7, 16, .12); add(y, nrm(voice({ dur: .55, f0: [0, 58, 1, 26], sub: .7, ch: .5, br: .7, oq: .3, F: [[180, 7, 1], [470, 8, .9], [1100, 6, .5]], amp: [0, 0, .15, 1, 1, 0], ro: .6, rf: 38 }, R)), .1, .4);
    return fin(sat(y, 2.4), .97, .001, .08);
  }, { g: 1, rv: .4, ref: 6, max: 90, pr: 9, pv: .05 });
  def('spino_lunge', 's', 2, (v, R) => { // air meledak, lalu suaranya sudah di atasmu
    const y = buf(2.9), w = noise(2.4, R), n = noise(2.4, R); bq(w, 'lp', [0, 500, .09, 4200, .5, 1500, 2.4, 260], .7); shape(w, [0, 0, .05, 1, .3, .7, 1, .22, 2.4, 0]); bq(n, 'hp', 2200, .7); shape(n, [0, 0, .08, .25, .2, 1, .8, .3, 2.4, 0]);
    add(y, nrm(w), .004, .9); add(y, nrm(n), .004, .24); thump(y, .004, 140, 40, .05, .22, 1.1, 3.5); boil(y, R, .02, 1.1, 36, 95, 1100, .32, 1.5); dribble(y, R, .5, 2.7, 60, .16);
    const g = voice({ dur: 1.75, f0: v ? [0, 90, .1, 165, .35, 140, .35, 92, .7, 78, 1, 38] : [0, 64, .12, 128, .4, 150, .4, 100, .75, 84, 1, 40], sub: [0, .4, .4, .9, 1, .8], ch: [0, .4, .3, .5, .45, 1, 1, .8], jit: .06, shim: .3, br: .5, F: [[[0, 190, .2, 350, 1, 190], 7, 1.1], [[0, 520, .2, 820, 1, 470], 7, 1.5], [[0, 1300, .2, 1900, 1, 1100], 5, 1.1], [3300, 4, .5]], amp: [0, 0, .06, 1, .5, .9, .8, .4, 1, 0], ro: [0, .5, .3, .8, 1, .85], rf: [0, 48, .3, 72, .6, 55, 1, 34], drive: 5, ir: .4 }, R);
    add(y, rasp(nrm(g), .55, [0, 44, .4, 61, 1, 35], R), .09, 1); return fin(sat(y, 2.8), .97, .002, .3);
  }, { g: 1, rv: .45, ref: 9, max: 160, pr: 10, pv: .03 });
  def('spino_step', 's', 4, (v, R) => { // tapak basah seberat mobil, cakar menggaruk beton
    const y = buf(1.2); thump(y, .004, rr(R, 120, 145), rr(R, 48, 57), .04, .13, 1, 4); burst(y, R, .004, .03, .45, 'lp', 900, .8, false, .003); burst(y, R, .03, .07, .34, 'bp', rr(R, 800, 1300), .7, false, .02);
    for (let i = 0; i < 3; i++) { const t = rr(R, .02, .07) + i * .022; modes(y, t, [[rr(R, 900, 1300), .012, 1], [rr(R, 2000, 2900), .008, .8]], .3); } burst(y, R, .16, .06, .15, 'bp', rr(R, 2100, 3000), 2.5, false, .04); boil(y, R, .05, .4, 7, 240, 1100, .16, 1.4); dribble(y, R, .15, 1, 9, .1);
    return fin(sat(y, 2.2), .96, .002, .15);
  }, { g: .95, rv: .4, ref: 7, max: 110, pr: 8, pv: .06 });
  def('dive', 's', 2, (v, R) => { // gemericik yang menipis menjadi sunyi; tiga gelembung terakhir makin jarang
    const y = buf(4.2), w = noise(1.5, R); bq(w, 'bp', [0, 1100, .4, 520, 1.5, 190], .7); shape(w, [0, 0, .1, 1, .45, .6, 1.5, 0]); add(y, nrm(w), .005, .55);
    add(y, nrm(voice({ dur: 1.9, f0: [0, 15, .4, 10, 1, 4.5], oq: .55, jit: .35, shim: .55, br: .7, F: [[[0, 420, .3, 480, 1, 150], 5, 1], [[0, 980, 1, 380], 5, .55]], amp: [0, 0, .08, 1, .5, .7, 1, 0], drive: 2, ir: .8 }, R)), .06, .5);
    boil(y, R, .02, 1.3, 46, 260, 1700, .5, 1.6); boil(y, R, .25, 2.2, 26, 95, 520, .6, 1.5); bq(y, 'lp', [0, 6500, .5, 2600, 1.4, 900, 2.4, 420, 4.2, 300], .7);
    const p = peak(y); [[2.36, 128, .34], [2.86, 104, .24], [3.62, 84, .17]].forEach(b => bub(y, b[0] + (v ? .06 : 0), b[1], .055, .9, p * b[2])); return fin(y, .92, .003, .1);
  }, { g: 0.9, rv: .3, ref: 6, max: 75, pr: 8, pv: .03 });

  /* ---------- pemain di air ---------- */
  def('surface_p', 's', 2, (v, R) => { // memecah permukaan, tersedak udara
    const y = buf(2.5), k = v ? 1.08 : 1; splash(y, R, .004, .4, .75); dribble(y, R, .1, 1.7, 34, .14);
    add(y, nrm(inh(.62, R, 1, { f0: [0, 250 * k, .5, 440 * k, 1, 390 * k], vo: [0, .08, .4, .3, 1, .08], jit: .09, sub: .5, amp: [0, 0, .08, .8, .5, 1, .85, .8, 1, 0], ir: .4, ro: .35, rf: 28 })), .13, 1);
    add(y, nrm(exh(.4, R, 1, { f0: [0, 210, 1, 130], vo: .35, jit: .15, ch: .4, ro: .6, rf: 24 })), .86, .42); add(y, nrm(inh(.5, R, .9, { ro: .4, rf: 13 })), 1.36, .5); add(y, nrm(exh(.55, R, 1, { ro: .3, rf: 10 })), 1.92, .38); return fin(y, .92, .002, .06);
  }, { g: 0.6, rv: .1, pr: 8, pv: .03 });
  def('dive_p', 's', 2, (v, R) => { const y = buf(1.5); splash(y, R, .004, .5, .9); boil(y, R, .1, 1.1, 24, 160, 900, .5, 1.4); thump(y, .05, 95, 52, .05, .16, .7, 1.5); bq(y, 'lp', [0, 7000, .1, 4500, .3, 700, 1.5, 320], .8); return fin(y, .92, .002, .15); }, { g: .75, rv: .04, pr: 7, self: 1 });
  def('bubbles', 's', 3, (v, R) => { const y = buf(1.5), N = [20, 12, 28][v]; boil(y, R, .005, [1, .65, 1.2][v], N, 190, 950, .7, 1.5); add(y, nrm(voice({ dur: .7, f0: [0, 19, 1, 9], oq: .5, jit: .4, shim: .6, br: .4, F: [[[0, 330, 1, 560], 5, 1]], amp: [0, 0, .1, 1, .7, .5, 1, 0], drive: 1.5, ir: .8 }, R)), .005, .22); return fin(lp(y, 2600), .9, .002, .08); }, { g: 0.75, rv: .03, ref: 2, max: 30, pr: 4, pv: .1, self: 1 });
  def('swim', 's', 3, (v, R) => { const y = buf(1.05), w = noise(.95, R); bq(w, 'bp', [0, 260, .3, 620, .95, 240], 1); shape(w, [0, 0, .12, .4, .3, 1, .55, .5, .95, 0]); add(y, nrm(w), .004, .8); boil(y, R, .2, .85, 8, 230, 1000, .28, 1.2); return fin(y, .88, .003, .08); }, { g: .5, rv: .03, ref: 2, max: 30, pr: 3, pv: .1, self: 1 });
  def('wade', 's', 4, (v, R) => { const y = buf(.85); burst(y, R, .004, .035, .5, 'bp', rr(R, 650, 950), .7, false, .02); thump(y, .01, 120, 62, .03, .05, .5, 1.2); const w = noise(.55, R); bq(w, 'bp', [0, 480, .22, rr(R, 1200, 1700), .55, 600], .9); shape(w, [0, 0, .16, 1, .3, .5, .55, 0]); add(y, nrm(w), .08, .6); boil(y, R, .08, .5, 9, 320, 1500, .36, 1.3); dribble(y, R, .25, .75, 7, .12); return fin(y, .92, .003, .06); }, { g: .6, rv: .16, ref: 2, max: 28, pr: 2, pv: .08 });
  def('splash_small', 's', 3, (v, R) => { const y = buf(.75); splash(y, R, .003, rr(R, .05, .18), 1); dribble(y, R, .12, .65, 7, .14); return fin(y, .92, .001, .06); }, { g: 0.9, rv: .3, ref: 3, max: 50, pr: 4, pv: .1 });
  def('splash_big', 's', 2, (v, R) => { const y = buf(2.3); splash(y, R, .004, 1, 1); burst(y, R, .12, .2, .5, 'lp', 700, .7, false, .06); if (v) splash(y, R, .3, .5, .4); dribble(y, R, .3, 2.1, 46, .16); return fin(sat(y, 1.8), .95, .002, .2); }, { g: .9, rv: .42, ref: 5, max: 90, pr: 6, pv: .05 });
  def('can_float', 's', 2, (v, R) => { const y = buf(1.9), C = [[352, .06, 1], [815, .07, .9], [1490, .05, .6], [2620, .03, .4]], tk = (t, k, g) => { modes(y, t, sc(C, k), 1.3 * g); burst(y, R, t, .003, .4 * g, 'bp', 2300, 1); }; tk(.003, 1, 1); splash(y, R, .05, .16, .8); bub(y, .16, 175, .06, .7, .5); tk(.52, .86, .3); tk(.93, .84, .17); tk(1.31, .85, .1); boil(y, R, .2, 1.2, 8, 260, 800, .16, 1.4); return fin(sat(y, 1.4), .92, .001, .1); }, { g: 0.9, rv: .4, ref: 4, max: 60, pr: 6, pv: .06 });
  def('drown', 's', 1, (v, R) => { // jeritan teredam, udara habis, jantung melambat, berhenti
    const y = buf(5), s = buf(2.2); add(s, nrm(voice({ dur: 1.1, f0: [0, 290, .2, 410, .6, 370, 1, 220], ch: .3, sub: .4, br: .3, F: [[520, 4, 1], [980, 4, .7]], amp: [0, 0, .1, 1, .8, .7, 1, 0], ro: .6, rf: 21, drive: 2.5 }, R)), .05, 1); add(s, nrm(voice({ dur: .6, f0: [0, 240, .4, 300, 1, 150], ch: .5, br: .4, F: [[430, 4, 1], [800, 4, .6]], ro: .7, rf: 14 }, R)), 1.45, .5); lp(lp(s, 620), 800); add(y, nrm(s), 0, .75);
    boil(y, R, .02, 1.3, 38, 150, 1100, .55, 1.1); boil(y, R, 1.4, 2.2, 14, 130, 700, .42, 1.2); boil(y, R, 2.6, 3.1, 5, 120, 380, .3); bub(y, 3.75, 110, .06, .8, .16);
    [[.15, .9], [.62, .95], [1.15, 1], [1.78, 1], [2.55, .95], [3.5, .8]].forEach(h => lub(y, h[0], h[1] * .75)); const w = noise(5, R); bq(w, 'lp', [0, 300, 5, 90], .7); add(y, nrm(shape(w, [0, 0, .3, 1, 3, .7, 4.8, 0, 5, 0])), 0, .3); return fin(sat(lp(y, 2200), 1.5), .94, .004, .3);
  }, { g: .9, rv: .04, pr: 9, pv: .01, self: 1 });

  /* ---------- bendungan ---------- */
  function groan(R, d, f, k, amp) { return nrm(voice({ dur: d, f0: f, oq: .3, jit: .12, shim: .35, br: .1, wan: .15, F: [[[0, 132 * k, 1, 148 * k], 14, 1], [[0, 296 * k, .5, 338 * k, 1, 305 * k], 18, 1.2], [[0, 545 * k, 1, 610 * k], 20, .9], [1010 * k, 16, .45]], amp: amp || [0, 0, .2, .7, .45, 1, .6, .5, .8, .85, 1, 0], drive: 1.8, ir: .6 }, R)); }
  def('valve_turn', 's', 1, (v, R) => { // dua tarikan berderit per putaran, gigi ulir, air mendesis di pipa
    const L = 3.2, y = gain(loopN(L, R, 'bp', 2300, .7), .1); add(y, loopN(L, R, 'bp', 340, 1.2), 0, .14);
    [[.05, 1.35, 1], [1.7, 1.2, 1.13]].forEach(([t, d, k]) => add(y, nrm(voice({ dur: d, f0: [0, 38 * k, .3, 66 * k, .5, 54 * k, .7, 92 * k, 1, 71 * k], oq: .22, jit: .2, shim: .45, br: .15, F: [[[0, 430 * k, 1, 520 * k], 14, 1], [[0, 1050 * k, .6, 1290 * k, 1, 1180 * k], 18, 1.1], [[0, 2150 * k, 1, 2480 * k], 18, .6]], amp: [0, 0, .12, .7, .4, 1, .55, .4, .8, 1, 1, 0], drive: 1.8, ir: .7 }, R)), t, .6, true));
    for (let i = 0; i < 8; i++) { modes(y, i * .4 + .02, [[620, .03, 1], [1430, .02, .7]], .22, true); burst(y, R, i * .4 + .02, .008, .12, 'lp', 1800, .7, true); } return finL(sat(y, 1.5));
  }, { loop: 1, g: .5, rv: .3, ref: 3, max: 60, pr: 6, uw: 0.4 });
  def('valve_done', 's', 1, (v, R) => { const y = buf(3.2); bang(y, R, .003, .72, .9, 1); bang(y, R, .19, 1.15, .4, .4); const w = noise(2.8, R); bq(w, 'bp', [0, 300, .5, 1100, 1.4, 700, 2.8, 380], .8); shape(w, [0, 0, .5, 1, 1.5, .6, 2.8, 0]); add(y, nrm(w), .3, .55); boil(y, R, .45, 2.8, 34, 90, 700, .3, 1.2); add(y, groan(R, 1.7, [0, 28, .5, 46, 1, 24], .9), 1, .3); return fin(sat(y, 2), .95, .001, .3); }, { g: .9, rv: .5, ref: 5, max: 110, pr: 7, pv: .02 });
  def('water_rise', 's', 1, (v, R) => { // seluruh gedung menelan air
    const y = rumble(6, R, [0, 170, 1.6, 420, 4, 300, 6, 130], 5); shape(y, [0, 0, 1.2, .8, 2.4, 1, 4.2, .7, 6, 0]); const w = noise(6, R); bq(w, 'bp', [0, 300, 2, 950, 4, 700, 6, 300], .6); shape(w, [0, 0, 1.6, .7, 2.8, 1, 4.4, .5, 6, 0]); add(y, nrm(w), 0, .38);
    add(y, nrm(voice({ dur: 4.4, f0: [0, 6, .4, 11, 1, 5], oq: .5, jit: .35, shim: .6, br: .8, F: [[[0, 210, .5, 420, 1, 180], 5, 1], [[0, 620, .5, 980, 1, 500], 5, .5]], amp: [0, 0, .3, 1, .7, .8, 1, 0], ir: .8 }, R)), .9, .45); boil(y, R, .8, 5.4, 60, 75, 620, .42); add(y, groan(R, 2.6, [0, 19, .4, 34, .7, 27, 1, 15], .7), .5, .45); add(y, groan(R, 2.2, [0, 26, .5, 41, 1, 20], .85), 3.2, .32); return fin(sat(y, 2), .95, .02, .8);
  }, { g: .95, rv: .2, ref: 12, max: 260, pr: 8, uw: 0.8, pv: .01 });
  def('water_flow', 's', 1, (v, R) => { const L = 5, y = loopN(L, R, 'bp', 620, .5), w = nrm(lp(noise(L, R), 6, true)); add(y, loopN(L, R, 'bp', 2100, .6), 0, .4); add(y, loopN(L, R, 'lp', 170), 0, .6); for (let i = 0; i < y.length; i++) y[i] *= .75 + .4 * w[i]; boil(y, R, 0, L, 110, 170, 1300, .42, 1, true); return finL(sat(y, 1.4)); }, { loop: 1, g: .4, rv: .2, ref: 3, max: 45, pr: 3, uw: 0.6 });
  def('water_lap', 's', 1, (v, R) => { // riak menepuk beton, tidak pernah serempak
    const L = 8, y = gain(loopN(L, R, 'bp', 420, .6), .07); for (const [t, g, f] of [[.2, 1, 520], [1.35, .6, 700], [2.2, .85, 460], [3.7, .5, 780], [4.4, 1, 560], [5.9, .7, 640], [6.8, .55, 480]]) { const s = noise(.95, R); bq(s, 'bp', [0, f * .7, .3, f * 1.5, .95, f * .6], 1.1); shape(s, [0, 0, .28, 1, .5, .45, .95, 0]); add(y, nrm(s), t, .5 * g, true); boil(y, R, t + .18, t + .75, 5, 300, 1100, .32 * g, 1.3, true); if (g > .8) thump(y, t + .24, 130, 72, .03, .06, .3, 1, true); }
    return finL(y);
  }, { loop: 1, g: .3, rv: .25, ref: 3, max: 40, amb: 1, pr: 2 });
  def('amb_dam', 's', 1, (v, R) => { // turbin yang masih mendengung, beton menahan waduk, tetes jauh di aula
    const L = 8, y = nrm(tones(L, [[50, 1, 5], [37.6, .8, 5], [53.4, .5, 3], [75.2, .4, 3], [112.5, .22, 2]], R, 4)); add(y, loopN(L, R, 'bp', [0, 150, 2.5, 280, 5.4, 130, 8, 150], 1), 0, .5); add(y, loopN(L, R, 'lp', 85), 0, .5); add(y, loopN(L, R, 'bp', 1300, .7), 0, .035);
    const g = groan(R, 2.6, [0, 17, .5, 29, 1, 14], .62); bq(g, 'lp', 520, .7); add(y, nrm(g), 1.1, .4, true); const c = buf(2.6); bang(c, R, .01, .5, 1.3, 1); bq(c, 'lp', 340, .7); add(y, nrm(shape(c, [0, 1, 2, .5, 2.6, 0])), 5.1, .45, true);
    for (const [t, f] of [[.6, 980], [2.9, 760], [4.3, 1130], [7.1, 850]]) for (const e of [[0, .1], [.11, .05], [.27, .032], [.46, .018]]) bub(y, t + e[0], f, .018, 1, e[1], true); return finL(sat(y, 1.4));
  }, { loop: 1, g: .14, rv: 0, amb: 1, pr: 5 });
  def('pipe_groan', 's', 3, (v, R) => { const d = [2.6, 2, 3.4][v], y = buf(d + .7); add(y, groan(R, d, [[0, 21, .3, 44, .5, 33, .5, 52, 1, 25], [0, 56, .4, 35, .7, 62, 1, 40], [0, 15, .4, 27, .6, 22, .85, 39, 1, 18]][v], [1, 1.25, .78][v]), 0, 1); if (v === 1) bang(y, R, d * .85, 1.2, .5, .35); return fin(echo(y, [[.14, .3], [.27, .22], [.43, .14]], 900), .9, .006, .2); }, { g: .55, rv: .55, ref: 6, max: 110, pr: 4, uw: 0.8, pv: .08 });
  def('chain', 's', 2, (v, R) => { const y = buf(1.5); let t = .004; for (let i = 0; i < 20 && t < 1.1; i++) { const k = rr(R, .85, 1.2), g = rr(R, .3, 1) * (1 - t * .6); modes(y, t, sc([[690, .035, .8], [1720, .05, 1], [2950, .04, .8], [4600, .025, .5]], k), g); burst(y, R, t, .002, .3 * g, 'hp', 2500); t += rr(R, .018, v ? .11 : .075); } return fin(sat(y, 1.6), .9, .001, .1); }, { g: 0.4, rv: .45, ref: 3, max: 60, pr: 3, pv: .07 });
  def('hatch', 's', 1, (v, R) => { const y = buf(3.2); add(y, nrm(voice({ dur: 1.35, f0: [0, 30, .4, 58, .7, 47, 1, 82], oq: .25, jit: .2, shim: .45, br: .2, F: [[310, 12, 1], [[0, 760, 1, 900], 15, 1], [1840, 15, .6]], amp: [0, 0, .15, .7, .7, 1, 1, 0], drive: 1.8, ir: .7 }, R)), .12, .45); bang(y, R, .003, 1.6, .3, .45); thump(y, 1.5, 125, 42, .035, .16, .6, 3); bang(y, R, 1.5, .8, 1.1, 1.5); bang(y, R, 1.66, 1.4, .4, .3); return fin(sat(y, 2.4), .96, .001, .25); }, { g: .9, rv: .55, ref: 5, max: 120, pr: 6, pv: .02 });
  /* ---------- badai di puncak bendungan ---------- */
  function rumble(sec, R, cut, lumps, g) { const y = noise(sec, R), w = lp(lp(noise(sec, R), lumps), lumps); nrm(w); bq(y, 'lp', cut, .8); lp(y, cut[1] * 1.5); hp(y, 38); nrm(y); for (let i = 0; i < y.length; i++) y[i] *= .25 + 1.6 * Math.abs(w[i]); return gain(y, g || 1); }
  def('thunder_near', 's', 2, (v, R) => {
    const y = rumble(5, R, [0, 1500, .5, 520, 1.6, 230, 5, 100], 3.5); shape(y, [0, 0, .04, 1, .8, .85, 2, .5, 3.6, .22, 5, 0]);
    let t = v ? .002 : .06; if (!v) for (let i = 0; i < 9; i++) burst(y, R, rr(R, 0, .06), .003, rr(R, .1, .4), 'hp', 2800); // sobekan awal lalu retakan
    for (let i = 0; i < 15; i++) { const g = 1.5 * Math.pow(.86, i); burst(y, R, t, rr(R, .006, .03), g, 'lp', rr(R, 2500, 8000) * Math.pow(.93, i), .7); t += rr(R, .008, .055); }
    thump(y, v ? .004 : .064, 110, 42, .08, .4, 1.3, 3); return fin(sat(y, 3.2), .97, .001, .5);
  }, { g: 1, rv: .2, ref: 60, max: 900, pr: 6, pv: .05 });
  def('thunder_far', 's', 2, (v, R) => fin(sat(shape(rumble(6, R, v ? [0, 150, 1, 260, 6, 85] : [0, 230, 2, 160, 6, 80], 2.2), v ? [0, 0, .9, .5, 1.8, 1, 3.4, .5, 6, 0] : [0, 0, .25, 1, 1.4, .5, 2.2, .75, 6, 0]), 2), .92, .01, .6), { g: .55, rv: 0, ref: 60, max: 900, pr: 2, pv: .08 });
  function drops(d, R, cnt, sec, g) { for (let i = 0; i < cnt; i++) { const f = rr(R, 900, 5200), n = 160 + R() * 260 | 0, k = SR * rr(R, .0012, .004), a = g * Math.pow(R(), 2.5), w = PI2 * f / SR; let j = R() * d.length | 0; for (let q = 0; q < n; q++) { d[j] += Math.sin(w * q * (1 + q * .0006)) * Math.exp(-q / k) * a; if (++j === d.length) j = 0; } } }
  def('rain', 's', 1, (v, R) => { const y = loopN(6, R, 'bp', 2300, .45); add(y, loopN(6, R, 'lp', 420), 0, .45); add(y, loopN(6, R, 'hp', 4800), 0, .3); nrm(y); const w = nrm(lp(noise(6, R), 1.5, true)); for (let i = 0; i < y.length; i++) y[i] *= .8 + .25 * w[i]; drops(y, R, 900, 6, 1.1); return finL(sat(y, 1.4)); }, { loop: 1, g: .28, rv: 0, amb: 1, pr: 5 });
  def('wind', 's', 1, (v, R) => { // embusan + siulan sela dahan
    const y = loopN(8, R, 'bp', [0, 260, 1.6, 520, 3, 300, 4.8, 680, 6.4, 340, 8, 260], 1.6), h = loopN(8, R, 'bp', [0, 620, 1.7, 1050, 3.1, 700, 4.7, 1320, 6.5, 760, 8, 620], 16);
    shape(y, [0, .35, 1.6, .85, 3, .4, 4.8, 1, 6.4, .45, 8, .35]); shape(h, [0, .1, 1.7, .7, 3, .1, 4.8, 1, 6.2, .15, 8, .1]); add(y, h, 0, .3); add(y, loopN(8, R, 'lp', 130), 0, .4); return finL(y);
  }, { loop: 1, g: .28, rv: 0, amb: 1, pr: 4 });
  /* mesin periodik: letupan di posisi tetap, difilter melingkar */
  function motor(sec, fires, R, o) {
    const y = buf(sec), T = sec / fires, cyl = Array.from({ length: o.cyl }, () => rr(R, 1 - o.un, 1));
    for (let i = 0; i < fires; i++) { const b = decay(noise(T * 1.4, R), T * .22, .001), at = (i + (R() - .5) * .05) * T, a = cyl[i % o.cyl] * rr(R, .85, 1); add(y, b, at, a * 1.3, true); thump(y, at, o.f * 1.7, o.f, T * .15, T * .35, a, 0, true); }
    const out = new Float32Array(y.length); for (const m of o.F) add(out, nrm(bq(y.slice(), 'bp', m[0], m[1], true)), 0, m[2]); return sat(out, o.dr);
  }
  const GEN = { cyl: 4, un: .3, f: 75, dr: 2.2, F: [[88, 2, .5], [265, 2.5, 1], [640, 3, .9], [1500, 2, .55]] };
  def('generator', 's', 1, (v, R) => { const y = nrm(motor(3, 78, R, GEN)); add(y, nrm(tones(3, [[50, 1, 6], [104, .5, 4], [417, .12, 2]], R, 3)), 0, .35); add(y, loopN(3, R, 'bp', 2600, 1), 0, .1); return finL(y); }, { loop: 1, g: .5, rv: .2, ref: 3, max: 50, pr: 2 });
  def('door_slam', 's', 1, (v, R) => { const y = buf(1.9); thump(y, .002, 130, 44, .03, .16, 1, 3); bang(y, R, .003, .7, 1, 1); bang(y, R, .075, 1.8, .3, .35); burst(y, R, .02, .1, .3, 'lp', 1200, .7); return fin(sat(y, 3), .96, .001, .2); }, { g: .95, rv: .45, ref: 5, max: 110, pr: 5 });
  def('alarm', 's', 1, (v, R) => { // sapuan 450-610 Hz selama 1 detik = 530 siklus bulat
    const y = buf(2), n = y.length; for (let i = 0; i < n; i++) { const t = (i % SR) / SR, p = 450 * t + 80 * t * t, q = p % 1; y[i] = (q < .5 ? .7 : -.7) + (q * 2 - 1) * .5; } bq(y, 'bp', 1100, .7, true); sat(y, 2.5);
    for (let i = 0; i < n; i++) { const t = (i % SR) / SR; y[i] *= Math.min(1, t * 60) * (t > .8 ? Math.max(0, 1 - (t - .8) * 12) : 1); } add(y, y.slice(), .061, .22, true); return finL(y, .85);
  }, { loop: 1, g: .45, rv: .3, ref: 6, max: 120, pr: 3 });
  def('radio_static', 's', 1, (v, R) => {
    const y = loopN(5, R, 'bp', 1700, .6), w = nrm(lp(noise(5, R), 5, true)); for (let i = 0; i < y.length; i++) y[i] *= .5 + .5 * Math.abs(w[i]); for (let i = 0; i < 40; i++) burst(y, R, R() * 5, .003, rr(R, .1, .6), 'bp', rr(R, 900, 3500), 1.5, true);
    const s = voice({ dur: 1.8, f0: [0, 108, .4, 92, .6, 118, 1, 80], sub: .4, br: .5, F: [[[0, 500, .15, 750, .3, 380, .5, 640, .7, 420, 1, 520], 7, 1], [[0, 1200, .15, 1500, .3, 2100, .5, 1100, .7, 1800, 1, 1300], 8, .9], [2700, 6, .5]], amp: [0, 0, .06, 1, .16, .1, .24, .9, .4, .2, .5, 1, .62, .05, .72, .8, .9, .5, 1, 0] }, R); bq(s, 'hp', 600, .7); add(y, nrm(s), 2.1, .3, true); return finL(sat(y, 1.5));
  }, { loop: 1, g: .3, rv: .08, ref: 1.5, max: 22, amb: 1 });

  /* =============================== TROODON ===============================
     Klik disusun seperti suku kata: vokal berganti, nada kalimat naik (bertanya) atau turun (menjawab). */
  const VOW = { a: [1010, 1640, 3500], o: [610, 1080, 3100], i: [450, 2900, 4300], e: [690, 2350, 3700], u: [420, 830, 2900] };
  function syl(d, R, at, w, k, g, circ) { // satu suku kata: decak lidah, rongga mulut, sedikit tenggorokan
    const f = VOW[w]; burst(d, R, at, .0018, .55 * g, 'bp', f[2] * k, 1, circ); modes(d, at, [[f[0] * k, .016, 1], [f[1] * k, .011, .9], [f[2] * k, .006, .45]], 1.7 * g, circ);
    add(d, nrm(voice({ dur: .085, f0: [0, 128 * k, 1, 74 * k], oq: .16, jit: .12, br: .15, F: [[f[0] * k, 7, 1], [f[1] * k, 8, .8]], amp: [0, 0, .08, 1, 1, 0], drive: 2, ir: .3 }, R)), at + .004, .33 * g, circ);
  }
  const SAY = [ // [detik, vokal, nada, keras]
    [[0, 'a', 1.08, 1], [.16, 'e', 1, .8], [.31, 'o', .92, .9], [.6, 'u', .8, .7]],
    [[0, 'o', .9, .8], [.12, 'a', .95, .7], [.29, 'e', 1.08, .9], [.41, 'i', 1.24, 1]],
    [[0, 'i', 1.1, .8], [.07, 'i', 1.12, .9], [.4, 'o', .86, 1]],
    [[0, 'e', 1, .6], [.11, 'o', .95, .7], [.2, 'e', 1.02, .5], [.34, 'a', 1.06, .9], [.41, 'u', .9, .6], [.59, 'i', 1.12, .7], [.67, 'o', .88, .8]]];
  def('tro_click', 't', 4, (v, R) => { const y = buf(1.05), k = rr(R, .94, 1.06); for (const s of SAY[v]) syl(y, R, .004 + s[0], s[1], s[2] * k, s[3]); return fin(sat(y, 1.5), .92, .001, .05); }, { g: 0.7, rv: .3, ref: 2.5, max: 45, pr: 6, pv: .06 });
  const CHP = [{ d: .22, f: [0, 780, .5, 1340, 1, 1900] }, { d: .34, f: [0, 1650, .3, 1180, .45, 1220, 1, 1980] }, { d: .17, f: [0, 1420, 1, 880] }, { d: .46, f: [0, 940, .2, 1500, .4, 1060, .6, 1620, .8, 1130, 1, 760] }];
  const chp = (v, R) => nrm(voice({ dur: CHP[v].d, f0: CHP[v].f, sub: [0, .1, 1, .7], ch: [0, .05, .6, .15, 1, .8], jit: .025, br: .25, F: [[[0, 1300, .5, 1900, 1, 1500], 4, 1], [3300, 4, .6], [720, 3, .4]], amp: [0, 0, .1, 1, .7, .8, 1, 0], ro: [0, .2, 1, .75], rf: [0, 74, 1, 46], drive: 2.5, ir: .3 }, R));
  def('tro_chirp', 't', 4, (v, R) => { const y = buf(.62); add(y, chp(v, R), .003); syl(y, R, CHP[v].d + .05, 'o', .95, .35); return fin(y, .9, .002, .04); }, { g: .4, rv: .3, ref: 2.5, max: 50, pr: 6, pv: .08 });
  def('tro_hiss', 't', 3, (v, R) => { // desis serak, udara dan tenggorokan kering
    const d = [1.2, .85, 1.6][v], y = air([[[0, 2300, .3, 3900, 1, 2600], 2, 1], [[0, 5200, .3, 7000, 1, 4800], 2.5, .8], [1250, 3, .4]], [0, 0, .06, 1, .5, .75, .8, .85, 1, 0], { dur: d, ro: [0, .3, .4, .7, 1, .9], rf: [0, 88, .5, 52, 1, 33], ir: .4 }, R);
    add(y, nrm(voice({ dur: d, f0: [0, 62, .4, 48, 1, 31], oq: .12, jit: .2, shim: .4, F: [[620, 7, 1], [1480, 8, .9]], amp: [0, 0, .1, .8, .7, 1, 1, 0], drive: 2.5 }, R)), 0, .38); return fin(y, .92, .002, .08);
  }, { g: .55, rv: .22, ref: 2.5, max: 40, pr: 7, pv: .06 });
  def('tro_yelp', 't', 2, (v, R) => { const y = buf(.8), one = (d, k, a, g) => add(y, nrm(voice({ dur: d, f0: [0, 900 * k, .12, 2050 * k, .3, 1750 * k, .3, 1240 * k, 1, 520 * k], ch: [0, .1, .3, .3, .32, .9, 1, .6], sub: .5, br: .35, F: [[[0, 1500, .2, 2500, 1, 1200], 3, 1], [4100, 4, .6], [800, 3, .4]], amp: [0, 0, .06, 1, .4, .7, 1, 0], ro: [0, .1, .3, .75, 1, .8], rf: [0, 90, 1, 52], drive: 3 }, R)), a, g); one(.42, v ? .88 : 1, .003, 1); if (v) one(.2, 1.1, .47, .5); return fin(y, .94, .001, .05); }, { g: .6, rv: .3, ref: 4, max: 70, pr: 8, pv: .07 });
  def('tro_bite', 't', 2, (v, R) => { // katup kecil, daging, geraman di telinga
    const y = buf(.95); burst(y, R, .003, .003, 1, 'bp', 2600, .9); modes(y, .003, [[720, .016, 1], [1580, .011, .8], [2900, .007, .6]], 1.2); thump(y, .006, 170, 72, .02, .06, .8, 2);
    const w = air([[[0, 420, 1, 1100], 4, 1], [[0, 1500, 1, 2600], 4, .6]], [0, 0, .1, 1, .5, .5, .7, .9, 1, 0], { dur: .5, ro: .9, rf: [0, 55, 1, 24], ir: 1 }, R); add(y, w, .03, .5); add(y, nrm(voice({ dur: .75, f0: [0, 210, .2, 330, .5, 270, 1, 120], ch: .8, sub: .7, br: .5, F: [[[0, 700, .3, 1150, 1, 640], 5, 1], [2400, 5, .9], [4300, 4, .4]], amp: [0, 0, .1, 1, .7, .7, 1, 0], ro: .8, rf: [0, 74, 1, 42], drive: 4 }, R)), .06, .75);
    if (v) { burst(y, R, .34, .004, .6, 'bp', 2100, 1); modes(y, .34, [[650, .014, 1], [1400, .01, .8]], .8); } return fin(sat(y, 2), .96, .001, .06);
  }, { g: .85, rv: .12, ref: 3, max: 40, pr: 9, pv: .05 });
  function claw(d, R, t, g, circ) { const k = rr(R, .8, 1.25); modes(d, t, sc([[1950, .008, 1], [3300, .006, .9], [5200, .004, .6]], k), 1.2 * g, circ); burst(d, R, t, .0016, .5 * g, 'hp', 2400, .7, circ); burst(d, R, t + .006, .012, .22 * g, 'bp', 1500 * k, .8, circ, .003); }
  def('tro_step', 't', 4, (v, R) => { const y = buf(.24); claw(y, R, .003, 1); claw(y, R, rr(R, .014, .022), .6); if (v & 1) claw(y, R, rr(R, .04, .055), .3); thump(y, .012, 190, 105, .015, .018, .4, 1); return fin(y, .9, .0008, .04); }, { g: 0.42, rv: .28, ref: 2, max: 26, pr: 3, pv: .1 });
  function scurry(d, R, at, dur, r0, r1, g, circ) { let t = 0; while (t < dur) { const u = t / dur; claw(d, R, at + t, g * rr(R, .55, 1), circ); if (R() < .5) claw(d, R, at + t + .013, g * .35, circ); if (R() < .35) burst(d, R, at + t + .02, .014, .2 * g, 'bp', rr(R, 2000, 3600), 1, circ, .004); t += rr(R, .9, 1.1) / (r0 + (r1 - r0) * u); } }
  def('tro_scurry', 't', 3, (v, R) => { // lari, lalu berhenti mendadak: yang menakutkan adalah berhentinya
    const y = buf([1.5, 1.1, 1.9][v]); if (v === 2) { scurry(y, R, .003, .55, 12, 17, .7); scurry(y, R, .95, .7, 14, 19, 1); } else scurry(y, R, .003, v ? .8 : 1.2, v ? 17 : 11, v ? 13 : 19, 1); for (let i = 0; i < 5; i++) burst(y, R, rr(R, .1, 1), .006, .14, 'bp', rr(R, 1200, 2600), 2); return fin(sat(y, 1.4), .9, .001, .06);
  }, { g: .5, rv: .32, ref: 3, max: 50, pr: 6, pv: .07 });
  def('tro_many', 't', 1, (v, R) => { // kawanan berunding jauh di lorong: tanya, jawab, diam bersama
    const L = 10, y = buf(L); for (const [t, s, k, g] of [[.2, 1, 1, .9], [1, 2, .84, .7], [1.7, 0, 1.12, .55], [2.1, 3, .95, .8], [3.3, 1, 1.2, .6], [3.9, 0, .8, 1], [6.3, 2, 1.05, .5], [7, 1, .88, .8], [7.7, 3, 1.1, .6], [8.6, 0, .92, .85]]) for (const q of SAY[s]) syl(y, R, t + q[0], q[1], q[2] * k, q[3] * g, true);
    for (const [t, c, g] of [[.75, 0, .3], [2.95, 3, .26], [4.6, 1, .3], [8.2, 2, .3]]) add(y, chp(c, R), t, g, true); scurry(y, R, 5, .5, 11, 15, .4, true); lp(y, 1900, true); hp(y, 260, true); const s = lp(y.slice(), 1100, true); for (const e of [[.071, .5], [.133, .38], [.214, .26], [.33, .16]]) add(y, s, e[0], e[1], true); add(y, loopN(L, R, 'lp', 140), 0, .05); return finL(sat(y, 1.6));
  }, { loop: 1, g: .4, rv: .3, ref: 5, max: 70, pr: 5 });

  /* tiga ketukan pada pipa: jarak dan kerasnya PERSIS sama. Manusia tidak bisa setepat itu. */
  const PIPE = [[196, .5, 1], [541, .4, .85], [1058, .24, .6], [1752, .13, .45], [2610, .07, .3], [399, .32, .3]];
  const tok = (d, R, at, k, g) => { modes(d, at, sc(PIPE, k), 1.5 * g); burst(d, R, at, .003, .5 * g, 'bp', 2300, .9); thump(d, at, 180, 98, .01, .03, .35 * g, 1); };
  def('knock3', 't', 2, (v, R) => { const T = v ? .78 : .66, s = buf(2.4), y = buf(2 * T + 2.5); tok(s, R, .003, v ? .92 : 1, 1); for (let i = 0; i < 3; i++) add(y, s, i * T, 1); if (v) { const c = air([[[0, 2900, 1, 4300], 8, 1], [1700, 8, .5]], [0, 0, .3, 1, 1, 0], { dur: .35, ro: .9, rf: [0, 60, 1, 34] }, R); add(y, c, 2 * T + 1.05, .045); } return fin(sat(y, 1.3), .92, .001, .25); }, { g: .65, rv: .4, ref: 6, max: 110, pr: 8, pv: 0 }); // v1: kuku tergelincir samar di akhir = petunjuk
  def('knock1', 't', 1, (v, R) => { const y = buf(2.4); tok(y, R, .003, 1, 1); return fin(sat(y, 1.3), .92, .001, .25); }, { g: .65, rv: .4, ref: 6, max: 110, pr: 6, pv: 0 });

  /* ================================= INDUK ================================= */
  function phlegm(d, R, t0, t1, cnt, g) { for (let i = 0; i < cnt; i++) { const t = rr(R, t0, t1), f = rr(R, 190, 760); bub(d, t, f, rr(R, .006, .02), rr(R, .3, 1.6), g * rr(R, .2, 1)); burst(d, R, t, .002, .3 * g * R(), 'bp', rr(R, 1200, 2800), 2); } }
  def('induk_moan', 't', 2, (v, R) => { // hampir seperti ibu yang memanggil nama: vokal u-o-a-u, dua pita suara yang meleset
    const d = v ? 3.4 : 4, y = buf(d + .5), M = v ? [0, 86, .15, 104, .4, 98, .4, 129, .7, 117, 1, 62] : [0, 66, .2, 93, .45, 110, .75, 88, 1, 52], F = [[[0, 310, .3, 470, .5, 690, .75, 440, 1, 290], 8, 1.2], [[0, 690, .3, 890, .5, 1120, .75, 800, 1, 640], 9, .9], [[0, 2300, .5, 2550, 1, 2200], 7, .4], [150, 4, .4]];
    const one = (k, o) => nrm(voice(Object.assign({ dur: d, f0: M.map((x, i) => i & 1 ? x * k : x), jit: .035, shim: .2, sub: [0, .1, .5, .35, 1, .9], ch: [0, 0, .6, .1, .85, .6, 1, .8], br: [0, .6, .3, .25, .8, .5, 1, 1], F, amp: [0, 0, .12, .5, .35, .9, .5, 1, .75, .7, 1, 0], ro: [0, .15, .4, .3, .8, .6, 1, .85], rf: [0, 34, .5, 41, 1, 27], drive: 2.6, ir: .4, wan: .14 }, o), R));
    add(y, one(1), 0, 1); add(y, one(1.044, { br: .2 }), .05, .5); add(y, one(.5, { sub: .6 }), 0, .4); phlegm(y, R, d * .55, d, 26, .13); return fin(echo(y, [[.09, .18], [.19, .12]], 1000), .93, .01, .25);
  }, { g: .85, rv: .35, ref: 9, max: 170, pr: 8, pv: .03 });
  const IND = [
    { d: 3.3, b: [0, 74, .08, 128, .2, 176, .34, 168, .34, 246, .5, 222, .5, 118, .7, 134, .7, 82, 1, 41], h: [0, 420, .1, 930, .24, 1210, .34, 1080, .34, 1690, .5, 1420, .5, 760, .75, 610, 1, 320] },
    { d: 2.8, b: [0, 150, .1, 238, .28, 214, .28, 126, .42, 142, .42, 201, .6, 160, .8, 88, 1, 44], h: [0, 980, .12, 1580, .28, 1400, .28, 820, .42, 900, .42, 1500, .65, 1050, 1, 380] }];
  def('induk_roar', 't', 2, (v, R) => { // mulut robek: jeritan, dada, dan udara yang bocor dari pipi berjalan sendiri-sendiri
    const s = IND[v], d = s.d, y = buf(d + .3), env = [0, 0, .04, .7, .15, 1, .45, .95, .7, .75, .88, .4, 1, 0];
    const a = voice({ dur: d, f0: [0, 31, .3, 44, .6, 37, 1, 21], sub: .6, ch: .5, jit: .12, shim: .35, br: .4, F: [[[0, 88, .4, 118, 1, 76], 2.5, 1], [[0, 190, .4, 260, 1, 170], 4, 1.1]], amp: env, drive: 5, ir: .3 }, R);
    const b = voice({ dur: d, f0: s.b, sub: [0, .4, .35, .9, 1, .8], ch: [0, .3, .3, .6, .36, 1, .6, .7, 1, 1], jit: .08, shim: .35, br: .5, F: [[[0, 420, .2, 860, .5, 940, 1, 390], 4, 1.1], [[0, 980, .2, 1580, .5, 1720, 1, 900], 5, 1.4], [[0, 2300, .3, 2900, 1, 2100], 5, 1]], amp: env, ro: [0, .4, .2, .7, .5, .6, .7, .85, 1, .9], rf: [0, 52, .25, 78, .5, 94, .75, 58, 1, 33], drive: 5.5, ir: .5 }, R);
    const c = voice({ dur: d, f0: s.h, sub: .8, ch: [0, .6, .3, .9, 1, 1], jit: .05, shim: .4, br: .7, F: [[[0, 1500, .3, 2500, 1, 1200], 4, 1], [3900, 5, .8]], amp: [0, 0, .06, .5, .2, 1, .33, .5, .36, 1, .52, .8, .6, .2, .8, .5, 1, 0], ro: .85, rf: [0, 110, .4, 73, 1, 45], drive: 5, ir: .9 }, R);
    const l = air([[[0, 1700, .4, 3300, 1, 1500], 6, 1], [[0, 640, 1, 480], 4, .6]], [0, 0, .1, .6, .5, .7, .75, 1, .92, .8, 1, 0], { dur: d, ro: .8, rf: [0, 38, .6, 61, 1, 19], ir: .9 }, R);
    add(y, nrm(a), 0, .65); add(y, nrm(b), 0, 1); add(y, nrm(c), 0, .5); add(y, l, 0, .3); phlegm(y, R, d * .7, d, 20, .16); sat(y, 2.6, .1); rasp(y, [0, .4, .2, .65, .5, .55, .75, .85, 1, .6], [0, 41, .2, 67, .45, 82, .7, 47, 1, 31], R); return fin(echo(y, [[.05, .14], [.11, .1]], 1500), .97, .003, .2);
  }, { g: 1, rv: .32, ref: 10, max: 220, pr: 10, pv: .03 });
  def('induk_breath', 't', 2, (v, R) => { // paru-paru penuh lendir: tarikan tersendat, embusan mendidih, lalu satu telan
    const y = buf(4.1), k = v ? .9 : 1, i = nrm(voice({ dur: 1.55, f0: [0, 38, 1, 52], vo: .3, jit: .25, sub: .5, br: 1, F: [[[0, 300 * k, 1, 440 * k], 5, 1], [[0, 880, 1, 1240], 6, .9], [[0, 2300, 1, 2900], 4, .4]], amp: [0, 0, .2, .5, .36, .75, .42, .25, .5, .8, .85, 1, 1, 0], ro: .75, rf: [0, 27, .6, 41, 1, 33], drive: 2.2, bias: 0, ir: .8 }, R));
    const o = nrm(voice({ dur: 1.9, f0: [0, 58 * k, .3, 66 * k, 1, 33 * k], vo: [0, .4, .3, .8, 1, .5], sub: .7, ch: .5, jit: .15, br: 1, F: [[[0, 240, 1, 165], 4, 1], [[0, 610 * k, 1, 420 * k], 5, 1], [[0, 1500, 1, 1050], 4, .5]], amp: [0, 0, .1, 1, .5, .75, .85, .5, 1, 0], ro: [0, .5, 1, .9], rf: [0, 34, .6, 24, 1, 13], drive: 2.8, ir: .6 }, R));
    add(y, i, .01, .6); add(y, o, 1.75, 1); phlegm(y, R, .3, 1.5, 26, .3); phlegm(y, R, 1.9, 3.6, 62, .42); bub(y, 3.72, 240, .02, 1.6, .3); burst(y, R, 3.75, .006, .2, 'bp', 1500, 2); return fin(y, .92, .005, .08);
  }, { g: .8, rv: .15, ref: 4, max: 55, pr: 8, pv: .03 });
  def('induk_step', 't', 4, (v, R) => { // telapak datar, tulang berderak, jari terseret di kerikil
    const y = buf(1.1); thump(y, .004, rr(R, 125, 150), rr(R, 52, 60), .035, .1, 1, 3.5); burst(y, R, .004, .02, .5, 'lp', 1100, .8, false, .002); for (let i = 0; i < 9; i++) burst(y, R, rr(R, .01, .16), rr(R, .003, .008), rr(R, .1, .35), 'bp', rr(R, 1400, 4200), 1.2); for (let i = 0; i < 2 + (v & 1); i++) modes(y, rr(R, .06, .2), [[rr(R, 480, 760), .012, 1], [rr(R, 1300, 1900), .008, .8]], .4);
    if (v > 1) { const s = noise(.5, R); bq(s, 'bp', [0, 1900, .5, 1100], 1); shape(s, [0, 0, .15, 1, .35, .6, .5, 0]); add(y, nrm(s), .4, .16); } return fin(sat(y, 2.2), .96, .001, .12);
  }, { g: .9, rv: .25, ref: 6, max: 90, pr: 8, pv: .06 });

  /* ---------- penambang ---------- */
  const grit = (d, R, at, dur, cnt, g) => { for (let i = 0; i < cnt; i++) burst(d, R, at + dur * R(), rr(R, .0015, .006), g * rr(R, .2, 1), 'bp', rr(R, 1300, 5200), 1.2); };
  def('gravel', 't', 4, (v, R) => { const y = buf(.42); thump(y, .003, rr(R, 150, 185), 82, .014, .028, .6, 1.2); burst(y, R, .003, .018, .5, 'bp', rr(R, 900, 1400), .8, false, .002); grit(y, R, .004, .09, 13, .55); burst(y, R, rr(R, .11, .14), .025, .32, 'bp', rr(R, 1500, 2300), .8, false, .01); grit(y, R, .12, .12, 8, .28); return fin(y, .92, .001, .05); }, { g: .6, rv: .16, ref: 2, max: 28, pr: 2, pv: .08 });
  def('carbide_hiss', 't', 1, (v, R) => { const L = 4, y = loopN(L, R, 'bp', 5600, .8), w = nrm(lp(noise(L, R), 11, true)); for (let i = 0; i < y.length; i++) y[i] *= .8 + .28 * w[i]; add(y, loopN(L, R, 'bp', 460, 1.4), 0, .22); for (let i = 0; i < 12; i++) burst(y, R, R() * L, .003, rr(R, .08, .3), 'bp', rr(R, 900, 2600), 1.5, true); return finL(y); }, { loop: 1, g: .07, rv: 0, ref: 1.5, max: 12, pr: 4 });
  def('carbide_light', 't', 1, (v, R) => { const y = buf(1.5); for (const t of [.004, .24]) { const s = noise(.13, R); bq(s, 'bp', [0, 3000, .13, 5200], 1.4); shape(s, [0, 0, .02, 1, .13, 0]); add(y, nrm(s), t, .6); for (let i = 0; i < 9; i++) burst(y, R, t + i * .013, .0015, .4, 'hp', 2600); } thump(y, .42, 210, 84, .03, .045, .8, 1.5); burst(y, R, .42, .05, .7, 'bp', 700, .7, false, .006); const h = noise(1, R); bq(h, 'bp', 5000, .8); shape(h, [0, 0, .05, 1, .3, .35, 1, 0]); add(y, nrm(h), .44, .3); return fin(y, .92, .001, .2); }, { g: 0.65, rv: .15, pr: 6, pv: .03 });
  def('carbide_out', 't', 1, (v, R) => { const y = buf(1.7); let t = .004, dt = .05; while (t < .8) { burst(y, R, t, rr(R, .008, .02), rr(R, .3, .8), 'bp', rr(R, 480, 900), .9); burst(y, R, t, .012, .25, 'hp', 3500); t += dt * rr(R, .6, 1.5); dt *= 1.25; } thump(y, .86, 190, 70, .02, .05, .6, 1.5); burst(y, R, .86, .02, .8, 'bp', 900, .8); const h = noise(.75, R); bq(h, 'bp', [0, 4200, .75, 1500], 1); shape(h, [0, 1, .15, .4, .75, 0]); add(y, nrm(h), .88, .22); return fin(y, .92, .001, .1); }, { g: 0.8, rv: .2, pr: 8, pv: .02 });
  def('flare_strike', 't', 1, (v, R) => { const y = buf(1.9), s = noise(.16, R), w = noise(1.6, R); bq(s, 'bp', [0, 2200, .16, 4200], 1.3); shape(s, [0, 0, .03, 1, .16, .2]); add(y, nrm(s), .004, .6); bq(w, 'bp', [0, 700, .16, 3600, .6, 3000, 1.6, 2600], .6); shape(w, [0, 0, .07, 1, .3, .7, 1.6, 0]); add(y, nrm(w), .15, 1); thump(y, .16, 170, 62, .04, .09, .8, 2); burst(y, R, .16, .09, .5, 'lp', 600, .7, false, .01); grit(y, R, .2, 1.2, 40, .4); return fin(sat(y, 1.8), .95, .001, .3); }, { g: 0.5, rv: .25, ref: 4, max: 60, pr: 8, pv: .03 });
  def('drag', 't', 2, (v, R) => { // tubuh diseret, tersangkut, diseret lagi
    const y = buf(3); for (const [t, d, g] of v ? [[.01, .7, .9], [.9, .5, .7], [1.6, 1.1, 1]] : [[.01, 1, 1], [1.2, .6, .8], [2, .8, .7]]) { const s = noise(d, R); bq(s, 'bp', [0, 420, d * .5, 780, d, 350], .7); shape(s, [0, 0, d * .25, 1, d * .7, .7, d, 0]); add(y, nrm(s), t, .7 * g); grit(y, R, t, d, 34 * d | 0, .4 * g); thump(y, t + .03, 130, 66, .03, .06, .5 * g, 1.5); } return fin(sat(y, 1.5), .92, .003, .1);
  }, { g: 0.36, rv: .22, ref: 3.5, max: 45, pr: 7, pv: .05 });
  def('cloth_tear', 't', 2, (v, R) => { const y = buf(.75); let t = .003, dt = .014; while (t < .5) { burst(y, R, t, rr(R, .002, .005), rr(R, .4, 1), 'bp', rr(R, 1500, 3600), .8); t += dt * rr(R, .6, 1.4); dt *= .975; } const s = noise(.55, R); bq(s, 'bp', [0, 1300, .55, 3100], .8); shape(s, [0, 0, .1, .6, .45, 1, .55, 0]); add(y, nrm(s), .003, .35); return fin(y, .92, .001, .06); }, { g: .5, rv: .1, ref: 2.5, max: 25, pr: 6, pv: .06 });

  /* ---------- listrik dan mesin tambang ---------- */
  const embers = (d, R) => { for (let i = 0; i < 9; i++) modes(d, rr(R, .15, .8), [[rr(R, 3200, 6800), .006, 1]], rr(R, .03, .12)); }; // bara jatuh
  def('spark', 'st', 3, (v, R) => { const y = buf(.95); for (const [t, d] of [[[.003, .16], [.3, .07]], [[.003, .07], [.12, .2], [.55, .05]], [[.003, .32]]][v]) { let q = 0; while (q < d) { burst(y, R, t + q, rr(R, .0012, .004), rr(R, .3, 1) * (1 - .6 * q / d), 'hp', rr(R, 1400, 3200)); q += .01 * (R() < .3 ? rr(R, .2, .6) : rr(R, .85, 1.15)); } } burst(y, R, .003, .008, .7, 'bp', 1100, 1); embers(y, R); return fin(sat(y, 2.2), .92, .0008, .08); }, { g: .5, rv: .28, ref: 3, max: 55, pr: 6, pv: .08 });
  def('bulb_buzz', 't', 1, (v, R) => { const y = nrm(tones(3, [[100, 1, 8], [50, .5, 3], [200, .5, 5]], R, 2)); hp(y, 170, true); nrm(y); add(y, loopN(3, R, 'hp', 4600), 0, .035); for (let i = 0; i < 4; i++) burst(y, R, R() * 3, .003, rr(R, .1, .3), 'bp', rr(R, 2400, 4800), 1.5, true); return finL(sat(y, 1.4)); }, { loop: 1, g: .14, rv: .08, ref: 1.5, max: 13, pr: 1 });
  def('panel_throw', 'st', 1, (v, R) => { const y = buf(1.6); burst(y, R, .003, .004, .5, 'bp', 1800, 1); const c = voice({ dur: .2, f0: [0, 60, 1, 120], oq: .2, jit: .2, F: [[700, 12, 1], [1600, 14, .7]], amp: [0, 0, .3, 1, 1, 0] }, R); add(y, nrm(c), .02, .22); bang(y, R, .22, 1.3, .35, 1); thump(y, .22, 150, 64, .02, .07, .9, 2.5); for (let i = 0; i < 9; i++) burst(y, R, .23 + i * .01, .002, .6 * Math.pow(.8, i), 'hp', 2200); modes(y, .26, [[100, .3, 1], [200, .25, .8], [300, .2, .5], [600, .1, .3]], .5); return fin(sat(y, 2), .95, .001, .15); }, { g: .8, rv: .3, ref: 4, max: 70, pr: 6, pv: .02 });
  def('power_up', 'st', 1, (v, R) => { const y = buf(3.6); add(y, nrm(voice({ dur: 3.5, f0: [0, 11, .2, 34, .5, 78, .75, 99, 1, 100], jit: .008, shim: .05, br: .1, F: [[[0, 130, .6, 320, 1, 300], 2, 1], [[0, 380, .6, 1050, 1, 900], 3, .6], [120, 2, .7]], amp: [0, 0, .1, .5, .5, 1, .72, .8, 1, 0], drive: 2.5, ir: .1 }, R)), 0, .75); for (const t of [.3, .95, 1.5, 1.95]) { bang(y, R, t, rr(R, 1.4, 1.9), .25, .6); for (let i = 0; i < 3; i++) modes(y, t + .04 + i * rr(R, .03, .07), [[rr(R, 2900, 5200), .03, 1], [rr(R, 5400, 7600), .015, .5]], .16); } return fin(sat(y, 1.8), .94, .003, .5); }, { g: .75, rv: .3, ref: 8, max: 160, pr: 7, pv: .01 });
  def('power_die', 'st', 1, (v, R) => { const y = buf(3.2); add(y, nrm(voice({ dur: 2.9, f0: [0, 100, .08, 97, .4, 54, .75, 23, 1, 9], jit: .012, shim: .06, F: [[[0, 620, .5, 300, 1, 100], 2, 1], [[0, 1700, .5, 600, 1, 220], 3, .5], [115, 2, .8]], amp: [0, .9, .1, 1, .6, .7, 1, 0], drive: 2.5, ir: .1 }, R)), .02, .9); burst(y, R, .003, .012, .8, 'hp', 1500); bang(y, R, .003, 1.3, .4, .7); bang(y, R, .5, .85, .6, .35); for (let i = 0; i < 7; i++) modes(y, .3 + Math.pow(R(), 1.4) * 2.3, [[rr(R, 2600, 4800), .02, 1]], .13); return fin(sat(y, 1.8), .94, .002, .25); }, { g: .8, rv: .32, ref: 8, max: 170, pr: 7, pv: .01 });
  def('winch', 't', 1, (v, R) => { const L = 4, y = nrm(motor(L, 100, R, { cyl: 5, un: .3, f: 78, dr: 2.2, F: [[84, 2, .5], [240, 2.5, 1], [590, 3, .7], [1400, 2, .4]] })); add(y, nrm(tones(L, [[147, 1, 5], [311, .5, 3], [623, .3, 2]], R, 5)), 0, .35); for (let i = 0; i < 16; i++) { modes(y, i * .25 + .02, sc([[480, .03, 1], [1150, .03, .9], [2300, .02, .6]], i & 1 ? .95 : 1), .4, true); burst(y, R, i * .25 + .02, .004, .2, 'bp', 2100, 1, true); } add(y, nrm(voice({ dur: 1.2, f0: [0, 46, .5, 71, 1, 52], oq: .25, jit: .2, F: [[690, 14, 1], [1540, 16, .7]], amp: [0, 0, .4, 1, 1, 0], ir: .7 }, R)), 1.7, .22, true); return finL(sat(y, 1.5)); }, { loop: 1, g: .5, rv: .25, ref: 5, max: 90, pr: 6 });
  def('cart_roll', 't', 1, (v, R) => { // rate = laju; sambungan rel dak-dak, dak-dak
    const L = 2.4, y = loopN(L, R, 'bp', 190, .8), w = nrm(lp(noise(L, R), 22, true)); add(y, loopN(L, R, 'bp', 760, 1), 0, .4); for (let i = 0; i < y.length; i++) y[i] *= .7 + .5 * w[i]; for (const [t, g] of [[.05, 1], [.17, .8], [1.25, 1], [1.37, .85]]) { thump(y, t, 150, 72, .015, .05, .9 * g, 2, true); modes(y, t, STEEL.map(m => [m[0] * 1.9, m[1] * .25, m[2]]), .9 * g, true); burst(y, R, t, .006, .35 * g, 'bp', 1900, 1, true); }
    add(y, nrm(voice({ dur: .9, f0: [0, 210, .4, 260, 1, 190], oq: .3, jit: .08, shim: .4, br: .3, F: [[1850, 18, 1], [3100, 18, .7]], amp: [0, 0, .4, 1, 1, 0], ro: .5, rf: 34, ir: .9 }, R)), .3, .16, true); grit(y, R, 0, L - .05, 26, .16); return finL(sat(y, 1.7));
  }, { loop: 1, g: .5, rv: .22, ref: 4, max: 80, pr: 7 });
  def('timber_creak', 't', 3, (v, R) => { // kayu penyangga menahan gunung
    const d = [1.9, 1.3, 2.5][v], k = [1, 1.28, .8][v], y = buf(d + .3); add(y, nrm(voice({ dur: d, f0: [[0, 13, .4, 27, .6, 19, 1, 38], [0, 40, .5, 24, 1, 55], [0, 9, .3, 16, .55, 12, .8, 31, 1, 20]][v], oq: .16, jit: .3, shim: .6, br: .08, F: [[[0, 205 * k, 1, 240 * k], 9, 1], [[0, 470 * k, 1, 560 * k], 11, 1.1], [[0, 1020 * k, 1, 1180 * k], 11, .8], [2100 * k, 9, .4]], amp: [0, 0, .12, .5, .4, 1, .55, .3, .8, .95, 1, 0], drive: 2, ir: .8 }, R)), 0, 1); if (v !== 1) { const t = d * .86; burst(y, R, t, .003, .8, 'bp', 1500, .8); modes(y, t, [[330, .025, 1], [860, .015, .9], [1900, .008, .6]], 1); } return fin(sat(y, 1.4), .9, .004, .1);
  }, { g: .5, rv: .3, ref: 4, max: 60, pr: 4, pv: .08 });
  def('rockfall', 't', 1, (v, R) => { const y = rumble(4, R, [0, 900, .6, 420, 2, 200, 4, 100], 6); shape(y, [0, 0, .12, 1, 1, .7, 2.4, .2, 4, 0]); gain(y, .8); for (let i = 0; i < 26; i++) { const u = Math.pow(R(), 1.5), t = .02 + u * 2.9, g = rr(R, .3, 1) * (1 - .7 * u), f = rr(R, 260, 900); thump(y, t, f * .5, f * .22, .012, rr(R, .02, .07), .7 * g, 2); modes(y, t, [[f, .018, 1], [f * 2.3, .012, .9], [f * 4.1, .007, .6]], .9 * g); burst(y, R, t, .004, .3 * g, 'bp', 2400, 1); } grit(y, R, .3, 3.2, 70, .22); return fin(sat(y, 2.4), .96, .002, .5); }, { g: .95, rv: .35, ref: 8, max: 150, pr: 7, pv: .03 });
  def('amb_mine', 't', 1, (v, R) => { // udara mati yang bergerak sendiri, gunung bergumam, satu ketukan yang mungkin bukan apa-apa
    const L = 10, y = loopN(L, R, 'bp', [0, 120, 3, 210, 6, 105, 8.5, 175, 10, 120], 1.3); add(y, nrm(tones(L, [[43.6, 1, 5], [46.2, .8, 5], [69.3, .4, 3], [92.4, .25, 2]], R, 3)), 0, .6); add(y, loopN(L, R, 'bp', [0, 540, 4, 760, 7, 480, 10, 540], 9), 0, .09);
    const c = noise(2.4, R); bq(c, 'lp', 130, .8); shape(c, [0, 0, .4, 1, 1.2, .5, 2.4, 0]); add(y, nrm(c), 3.4, .5, true); const t = buf(1.5); burst(t, R, .003, .004, .6, 'bp', 1200, 1); modes(t, .003, [[196, .3, 1], [541, .2, .7]], 1); bq(t, 'lp', 480, .7); add(y, nrm(t), 7.6, .09, true); for (let i = 0; i < 7; i++) burst(y, R, rr(R, 1, 2.6), .004, rr(R, .01, .035), 'bp', rr(R, 1200, 2600), 2, true); return finL(sat(y, 1.4));
  }, { loop: 1, g: .16, rv: 0, amb: 1, pr: 5 });
  def('water_drop', 't', 3, (v, R) => { const y = buf(.3), f = [820, 1080, 640][v]; burst(y, R, .002, .0016, .5, 'hp', 2200); bub(y, .009, f, .013, 1.3, 1); if (v === 1) bub(y, .07, f * 1.3, .008, 1, .3); return fin(y, .85, .001, .06); }, { g: .26, rv: .35, ref: 2, max: 28, amb: 1, pr: 0, pv: .14 });
  def('birds_dawn', 't', 1, (v, R) => { // kebun saat fajar: merdu, dengan lubang sunyi yang terlalu panjang
    const L = 12, y = gain(loopN(L, R, 'bp', 480, .6), .05), nt = (t, f0, f1, d, g, tr) => { const n = d * SR | 0, s = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { const u = i / n, x = i / SR; p += PI2 * (f0 + (f1 - f0) * u + (tr ? Math.sin(PI2 * tr * x) * f0 * .05 : 0)) / SR; s[i] = (Math.sin(p) + .12 * Math.sin(2 * p)) * Math.sin(Math.PI * Math.sqrt(u)) * g; } for (const e of [[0, 1], [.12, .16], [.23, .1]]) add(y, s, t + e[0], e[1], true); };
    for (const t of [.3, 2.5, 5.1]) { const k = rr(R, .95, 1.06); nt(t, 2300 * k, 2900 * k, .11, .3); nt(t + .15, 2700 * k, 2200 * k, .13, .34); nt(t + .33, 3200 * k, 2600 * k, .1, .28); nt(t + .47, 2450 * k, 3100 * k, .2, .32, 26); }
    for (const t of [1.4, 4.2, 6.6]) for (let i = 0; i < 6; i++) nt(t + i * .085, 4700 - i * 130, 4200 - i * 130, .05, .13); for (const t of [3.3, 6]) [[0, .16], [.24, .3], [.62, .2]].forEach(q => nt(t + q[0], 560, 520, q[1], .28, 18)); for (const t of [.9, 11.3]) nt(t, 1500, 1900, .34, .1, 9); return finL(y);
  }, { loop: 1, g: 0.22, rv: .12, amb: 1, pr: 4 });
  def('cage_fall', 't', 1, (v, R) => { // kabel putus, sangkar jatuh makin cepat, hantaman, lalu besi yang masih bernapas
    const y = buf(6.2), H = 3; burst(y, R, .003, .006, 1, 'bp', 1600, .8); bang(y, R, .003, 1.5, .4, .7); add(y, nrm(voice({ dur: .9, f0: [0, 330, .1, 180, 1, 52], jit: .05, sub: .5, F: [[700, 9, 1], [1900, 11, .8], [3400, 10, .5]], amp: [0, 1, .2, .6, 1, 0], ro: .5, rf: 31 }, R)), .01, .4);
    const w = noise(H, R); bq(w, 'bp', [0, 260, 1.5, 700, H, 1700], .8); shape(w, [0, 0, .5, .15, 2, .55, H - .02, 1, H, 0]); add(y, nrm(w), .1, .6); let t = .35, dt = .3; while (t < H) { const u = t / H; bang(y, R, t, rr(R, 1, 1.8), .22, .15 + .4 * u); t += dt * rr(R, .7, 1.3); dt *= .87; if (dt < .06) dt = .06; }
    add(y, nrm(voice({ dur: 2.4, f0: [0, 90, .5, 210, 1, 430], ch: .3, jit: .12, shim: .4, br: .5, F: [[[0, 900, 1, 1700], 9, 1], [[0, 2200, 1, 3500], 9, .8]], amp: [0, 0, .5, .4, .97, 1, 1, 0], ro: .7, rf: [0, 38, 1, 92], ir: .8 }, R)), .7, .5);
    thump(y, H + .1, 150, 38, .05, .3, 1.8, 4); burst(y, R, H + .1, .1, 1.4, 'lp', 3000, .7); bang(y, R, H + .1, .6, 1.1, 1.5); bang(y, R, H + .22, 1.1, .5, .8); bang(y, R, H + .5, .9, .5, .45); shards(y, R, H + .15, 1.4, 22, .4); grit(y, R, H + .2, 2, 50, .25);
    add(y, nrm(voice({ dur: 1.5, f0: [0, 44, .5, 26, 1, 17], oq: .22, jit: .25, shim: .5, F: [[330, 13, 1], [840, 15, .8]], amp: [0, 0, .2, 1, .6, .4, 1, 0], ir: .8 }, R)), 4.4, .2); return fin(sat(y, 3), .97, .001, .4);
  }, { g: 1, rv: .22, ref: 10, max: 200, pr: 10, pv: 0 });
  def('flare_burn', 't', 1, (v, R) => { const y = loopN(4, R, 'bp', 3300, .6), w = nrm(lp(noise(4, R), 28, true)); for (let i = 0; i < y.length; i++) y[i] *= .45 + .8 * Math.abs(w[i]); add(y, loopN(4, R, 'bp', 320, 1), 0, .4); for (let i = 0; i < 46; i++) burst(y, R, R() * 4, rr(R, .002, .007), rr(R, .1, .6), 'bp', rr(R, 1200, 5000), 1.2, true); return finL(sat(y, 1.6)); }, { loop: 1, g: .3, rv: .05, max: 35, pr: 3 });

  /* ============================== PEMUTARAN ============================== */
  const DATA = {}; let theme = 'spino';
  function jobs(set) {
    theme = set === 'troodon' ? 'troodon' : 'spino'; const want = theme[0], out = [];
    for (const k in DEF) { const d = DEF[k]; if (d.set !== 'b' && d.set.indexOf(want) < 0) continue; const a = DATA[k] || (DATA[k] = []); for (let v = 0; v < d.n; v++) { let h = 7 + v * 7919; for (let i = 0; i < k.length; i++) h = Math.imul(h, 31) + k.charCodeAt(i) | 0; const fn = () => { if (!a[v]) a[v] = d.fn(v, RNG(h)); }; fn.label = k + (d.n > 1 ? ':' + v : ''); out.push(fn); } }
    if (ctx) safe(() => { rev.buffer = impulse(ctx); }); return out; // gema ikut lokasi
  }
  /* 20 suara di kolam + 3 lapisan ketegangan + detak jantung = sekitar 24 */
  const MAXV = 20, NUL = Object.freeze({ stop() { }, set() { }, alive: false });
  let ctx = null, master, sfx, amb, rev, ambRv, own, wet = null, uk = 0, press = null, vol = 1, V = [], LP = [0, 0, 0], last = {}, tn = null, tx = 0, hb = 0;
  const now = () => ctx.currentTime, safe = (f, d) => { try { return f(); } catch (e) { return d; } }, quiet = (p) => { if (p && p.catch) p.catch(() => { }); };
  const to = (p, v, tc) => p.setTargetAtTime(v, now(), tc);

  function init() {
    if (ctx) { resume(); return; }
    let c = null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; c = new AC({ latencyHint: 'interactive' });
      const m = c.createGain(), li = c.createDynamicsCompressor(), post = c.createGain(), a = c.createGain(), s = c.createGain(), r = c.createConvolver(), ar = c.createGain(), o = c.createGain();
      /* dunia -> dua lowpass -> (stereo + mono) -> master; bunyi tubuh pemain (own) lewat jalan sendiri */
      const f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), st = c.createGain(), mo = c.createGain(); f1.type = f2.type = 'lowpass'; f1.Q.value = f2.Q.value = -1; f1.frequency.value = f2.frequency.value = OPEN; mo.gain.value = 0; mo.channelCount = 1; mo.channelCountMode = 'explicit'; f1.connect(f2); f2.connect(st); f2.connect(mo); st.connect(m); mo.connect(m); o.connect(m);
      m.gain.value = vol; li.threshold.value = -9; li.knee.value = 6; li.ratio.value = 18; li.attack.value = .002; li.release.value = .22; post.gain.value = .95 / 1.6; // meredam gain otomatis kompresor
      const lim = c.createWaveShaper(), cv = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 1.6, q = Math.abs(x); cv[i] = q < .78 ? x : Math.sign(x) * (.78 + .2 * Math.tanh((q - .78) / .2)); } lim.curve = cv; // pagar terakhir: lurus sampai .78, lalu melengkung, tak pernah lewat .98
      r.normalize = false; r.buffer = impulse(c); r.connect(f1); ar.connect(r); a.connect(f1); s.connect(f1); m.connect(li); li.connect(post); post.connect(lim); lim.connect(c.destination);
      ctx = c; master = m; amb = a; sfx = s; rev = r; ambRv = ar; own = o; wet = { f1, f2, st, mo }; press = null; resume(); if (uk) dip(.01); for (const v of V.slice()) upd(v);
    } catch (e) { ctx = null; if (c && c.close) safe(() => quiet(c.close())); }
  }
  /* gema: aula beton basah = panjang, pantulan terlambat dan tersebar; lorong batu = rapat, gelap, cepat habis */
  function impulse(c) {
    const hall = theme === 'spino', sr = c.sampleRate, n = sr * (hall ? 2.9 : .6) | 0, b = c.createBuffer(2, n, sr), k0 = hall ? .62 : .42, pre = sr * (hall ? .022 : .002) | 0;
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch), R = RNG(51 + ch * 13); let s = 0, e = 0;
      for (let i = pre; i < n; i++) { const t = (i - pre) / n; s += ((R() * 2 - 1) - s) * (k0 * Math.exp(-(hall ? 4.2 : 3) * t) + .025); d[i] = s * Math.exp(-(hall ? 5.6 : 7.5) * t) * Math.min(1, (i - pre) / (sr * (hall ? .03 : .003))) * (1 - t); }
      for (let i = 0; i < (hall ? 8 : 12); i++) d[sr * (hall ? rr(R, .025, .21) : rr(R, .002, .028)) | 0] += (R() < .5 ? -1 : 1) * rr(R, .3, .7) * (hall ? .8 : 1);
      for (let i = 0; i < n; i++) e += d[i] * d[i]; const g = (hall ? .46 : .36) / Math.sqrt(e); for (let i = 0; i < n; i++) d[i] *= g;
    }
    return b;
  }
  function abuf(name, v) { // Float32Array -> AudioBuffer saat pertama dipakai, lalu array mentah dilepas
    const a = DATA[name], y = a && a[v]; if (!y) return null; if (!(y instanceof Float32Array)) return y;
    const b = ctx.createBuffer(1, y.length, SR); b.getChannelData(0).set(y); a[v] = b; return b;
  }
  function pick(name) { const d = DEF[name], a = DATA[name]; if (!d || !a) return -1; const ok = []; for (let i = 0; i < d.n; i++) if (a[i]) ok.push(i); if (!ok.length) return -1; let v = ok[Math.random() * ok.length | 0]; if (v === last[name] && ok.length > 1) v = ok[(ok.indexOf(v) + 1) % ok.length]; return last[name] = v; }

  /* jarak: ref/d (invers) lalu memudar habis antara 70% dan 100% max */
  function calc(v) {
    v.d = 0; v.at = 1; if (v.pos) { const x = v.pos[0] - LP[0], y = v.pos[1] - LP[1], z = v.pos[2] - LP[2], d = v.d = Math.sqrt(x * x + y * y + z * z); v.at = (d <= v.ref ? 1 : v.ref / d) * (1 - smooth(v.max * .7, v.max, d)); }
    v.lv = v.vol * v.def.g * (1 - .35 * v.muf) * (1 + (v.def.uw || 0) * uk); v.score = v.lv * v.at * (1 + v.def.pr) + (v.loop ? .15 : 0);
  }
  const cut = (v) => 10500 * Math.exp(-3.5 * v.muf) / (1 + v.d / 90);
  function pan3(n, p) { if (n.positionX) { n.positionX.value = p[0]; n.positionY.value = p[1]; n.positionZ.value = p[2]; } else n.setPosition(p[0], p[1], p[2]); }
  function real(v) { // bangun node untuk satu suara
    const b = abuf(v.name, v.vi); if (!b) return false; const c = ctx, t = now() + v.delay, s = v.src = c.createBufferSource(); s.buffer = b; s.playbackRate.value = v.rate; s.loop = v.loop;
    const g = v.gn = c.createGain(), bus = v.def.self && !v.pos ? own : v.def.amb ? amb : sfx; let o = s; v.fl = null; v.en = null; v.pn = null; v.sn = null;
    if (v.pos || v.muf > 0 || v.loop) { const f = v.fl = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .5; f.frequency.value = v.fc = cut(v); o.connect(f); o = f; }
    if (v.def.loop && !v.loop) { const q = v.en = c.createGain(), D = b.duration / v.rate; q.gain.value = 0; q.gain.setTargetAtTime(1, t, .06); q.gain.setTargetAtTime(0, t + Math.max(.1, D - .5), .09); o.connect(q); o = q; } // bahan loop diputar sekali: pudarkan tepinya
    o.connect(g); v.gv = v.lv * v.at; if (v.loop) { g.gain.value = 0; to(g.gain, v.gv, .06); } else g.gain.value = v.gv;
    if (v.pos) { const p = v.pn = c.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'linear'; p.rolloffFactor = 0; pan3(p, v.pos); g.connect(p); p.connect(bus); } else g.connect(bus);
    if (v.rv > .01) { const q = v.sn = c.createGain(); q.gain.value = sendG(v); g.connect(q); q.connect(v.def.amb ? ambRv : rev); }
    s.onended = () => { drop(v, s); }; if (v.loop) s.start(t, Math.random() * b.duration); else s.start(t); v.delay = 0; v.on = true; return true;
  }
  const sendG = (v) => v.rv * Math.min(3, 1 / Math.sqrt(Math.max(v.at, .05))) * (1 + v.muf * .6); // makin jauh makin basah
  function drop(v, s) { if (v.src !== s) return; cutN(v); if (!v.loop) { v.dead = true; V = V.filter(q => q !== v); } }
  function cutN(v) { for (const k of ['src', 'fl', 'en', 'gn', 'pn', 'sn']) if (v[k]) { safe(() => v[k].disconnect()); v[k] = null; } v.on = false; }
  function hush(v, fade) { // pudarkan lalu lepaskan node
    if (!v.on) return; const t = now(), n = { src: v.src, fl: v.fl, en: v.en, gn: v.gn, pn: v.pn, sn: v.sn }; v.src = v.fl = v.en = v.gn = v.pn = v.sn = null; v.on = false; n.src.onended = () => cutN(n);
    safe(() => { n.gn.gain.setTargetAtTime(0, t, Math.max(.004, fade / 4)); n.src.stop(t + fade * 1.3 + .02); });
  }
  const active = () => { let n = 0; for (const v of V) if (v.on) n++; return n; };
  function room(v) { // cari tempat; buang yang paling tidak penting
    if (active() < MAXV) return true; let w = null; for (const q of V) if (q.on && (!w || q.score < w.score)) w = q; if (!w || w.score >= v.score) return false;
    hush(w, .03); if (!w.loop) { w.dead = true; V = V.filter(q => q !== w); } return true;
  }
  function upd(v) { // terapkan posisi, jarak, redaman; loop yang tak terdengar ditidurkan (virtual)
    if (v.dead) return; const g0 = v.gv; calc(v); const g = v.lv * v.at;
    if (v.loop) { if (v.on && g < .0006) { hush(v, .15); return; } if (!v.on) { if (g > .0012 && pick(v.name) >= 0 && room(v)) real(v); return; } }
    if (!v.on) return; if (Math.abs(g - g0) > .004 * Math.max(.05, g0) || (g === 0 && g0 > 0)) { v.gv = g; to(v.gn.gain, g, .04); if (v.sn) to(v.sn.gain, sendG(v), .08); }
    if (v.fl) { const f = cut(v); if (Math.abs(f - v.fc) > v.fc * .02) { v.fc = f; to(v.fl.frequency, f, .06); } }
  }
  function make(name, o, loop) {
    const d = DEF[name]; if (!d) return NUL; o = o || {};
    const v = { name, def: d, loop, vi: 0, pos: o.pos ? [o.pos[0], o.pos[1], o.pos[2]] : null, vol: o.vol === undefined ? 1 : +o.vol || 0, rate: clamp(o.rate || 1, .1, 8), muf: clamp(o.muffle || 0, 0, 1), rv: o.reverb === undefined ? d.rv : +o.reverb || 0, delay: Math.max(0, o.delay || 0), ref: o.ref || d.ref, max: o.max || d.max, on: false, dead: false };
    if (!loop) v.rate *= 1 + (Math.random() * 2 - 1) * d.pv;
    const k = pick(name); if (!loop && (!ctx || k < 0)) return NUL; v.vi = Math.max(0, k); calc(v);
    if (!loop) { if (v.lv * v.at < .0008 || !room(v) || !real(v)) return NUL; } V.push(v); if (loop && ctx) upd(v);
    return {
      stop(f) { safe(() => { if (v.dead) return; v.dead = true; V = V.filter(q => q !== v); if (ctx) hush(v, f === undefined ? .06 : Math.max(0, f)); }); },
      set(p) { safe(() => {
        if (v.dead || !p) return; if (p.vol !== undefined) v.vol = +p.vol || 0; if (p.muffle !== undefined) { v.muf = clamp(p.muffle, 0, 1); if (v.on && !v.fl && v.muf > 0) { const f = v.fl = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .5; f.frequency.value = v.fc = cut(v); v.src.disconnect(); v.src.connect(f); f.connect(v.en || v.gn); } }
        if (p.rate !== undefined) { v.rate = clamp(p.rate, .1, 8); if (v.on) to(v.src.playbackRate, v.rate, .03); } if (p.pos && v.pos) { v.pos[0] = p.pos[0]; v.pos[1] = p.pos[1]; v.pos[2] = p.pos[2]; if (v.pn) pan3(v.pn, v.pos); } if (ctx) upd(v);
      }); },
      get alive() { return !v.dead; }
    };
  }
  const play = (name, o) => safe(() => make(name, o, false), NUL), loop = (name, o) => safe(() => make(name, o, true), NUL);

  function listener(p, f) {
    LP[0] = p[0]; LP[1] = p[1]; LP[2] = p[2]; if (!ctx) return;
    safe(() => { const l = ctx.listener; if (l.positionX) { l.positionX.value = p[0]; l.positionY.value = p[1]; l.positionZ.value = p[2]; l.forwardX.value = f[0]; l.forwardY.value = f[1]; l.forwardZ.value = f[2]; l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0; } else { l.setPosition(p[0], p[1], p[2]); l.setOrientation(f[0], f[1], f[2], 0, 1, 0); } for (const v of V.slice()) upd(v); });
  }
  function volume(v) { vol = clamp(+v || 0, 0, 1.5); if (ctx) safe(() => to(master.gain, vol, .03)); }
  function duck(amount, sec) { // 1 = ambience dan ketegangan hilang total, lalu merayap kembali
    if (!ctx) return; safe(() => { const t = now(), a = 1 - clamp(amount === undefined ? 1 : amount, 0, 1); for (const g of [amb.gain, ambRv.gain]) { g.cancelScheduledValues(t); g.setTargetAtTime(a, t, .04); g.setTargetAtTime(1, t + (sec || 1), .7); } });
  }
  /* kepala di dalam air: k 0..1, boleh dipanggil tiap frame. Dunia jadi gelap dan menyempit, tekanan mendengung, jantung maju. */
  const OPEN = 19000;
  function under(k) { k = clamp(+k || 0, 0, 1); if (k === uk || (Math.abs(k - uk) < .008 && k > 0 && k < 1)) return; const up = k < uk; uk = k; if (ctx) safe(() => dip(up ? .05 : .035)); }
  function dip(tc) {
    const f = OPEN * Math.pow(330 / OPEN, Math.pow(uk, .7)), g = 1 - .48 * uk, a = .4 * uk; to(wet.f1.frequency, f, tc); to(wet.f2.frequency, Math.min(OPEN, f * 1.25), tc); to(wet.st.gain, g * (1 - a), tc); to(wet.mo.gain, g * a, tc);
    if (!press && uk > .01) { const b = abuf('_press', 0); if (b) { const s = ctx.createBufferSource(), q = ctx.createGain(); s.buffer = b; s.loop = true; q.gain.value = 0; s.connect(q); q.connect(own); s.start(0, Math.random() * b.duration); press = q; } } if (press) to(press.gain, .13 * uk, .12);
  }
  function suspend() { if (ctx) safe(() => quiet(ctx.suspend())); }
  function resume() { if (ctx) safe(() => { if (ctx.state !== 'running') quiet(ctx.resume()); }); }

  function thud(t, g, r) { const b = abuf('_lub', 0); if (!b) return; const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = b; s.playbackRate.value = r; a.gain.value = g; s.connect(a); a.connect(own); s.onended = () => { s.disconnect(); a.disconnect(); }; s.start(t); }
  function heart(bpm, v) {
    if (!ctx || ctx.state === 'suspended') return; if (!(v > .005)) { hb = 0; return; }
    safe(() => { const t = now(), T = 60 / clamp(bpm || 60, 30, 220); if (hb < t - .3) hb = t + .02; if (hb > t + T + .12) hb = t + T; if (hb < t + .1) { const at = Math.max(t, hb); v *= 1 + .7 * uk; thud(at, v * .55, 1 + (Math.random() - .5) * .03); thud(at + Math.min(.31, T * .36), v * .34, 1.18); hb = at + T; } });
  }
  function tension(x) {
    x = clamp(+x || 0, 0, 1); if (!ctx) return; if (!tn && x < .01) return;
    safe(() => {
      if (!tn) { const L = {}; for (const k of ['_tlow', '_tmid', '_thigh']) { const b = abuf(k, 0); if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(amb); s.start(0, Math.random() * b.duration); L[k] = { s, g }; } tn = L; tx = -1; }
      if (Math.abs(x - tx) < .006 && !(x === 0 && tx !== 0) && !(x === 1 && tx !== 1)) return; const tc = x > tx ? .7 : 1.6; tx = x;
      to(tn._tlow.g.gain, .2 * smooth(0, .4, x), tc); to(tn._tmid.g.gain, .17 * smooth(.28, .75, x), tc); to(tn._thigh.g.gain, .2 * smooth(.6, 1, x), tc); to(tn._tmid.s.playbackRate, 1 + .09 * x, tc); to(tn._thigh.s.playbackRate, .94 + .12 * x, tc);
    });
  }
  return { jobs, init, under, listener, play, loop, volume, duck, suspend, resume, heart, tension, _data: DATA, _def: DEF, _stat: () => ({ ctx, voices: V.length, active: active() }) };
})();