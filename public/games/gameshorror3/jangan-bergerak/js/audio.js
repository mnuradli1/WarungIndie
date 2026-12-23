'use strict';
/* ============================================================================
   SUARA - semua bunyi disintesis dari kode, tanpa file aset, tanpa library.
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
  /* o: loop, g gain, rv reverb, ref/max jarak, amb masuk bus ambience, pr prioritas, pv acak nada */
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
  def('breath_calm', 'b', 2, (v, R) => { const y = buf(3); add(y, inh(1.15, R, .55), .02); add(y, exh(1.5, R, .8), 1.32); return fin(y, .8); }, { g: .6, rv: 0, pv: .03 });
  def('breath_scared', 'b', 3, (v, R) => {
    const y = buf(1.16), k = rr(R, .9, 1.1), tr = { ro: .6, rf: [0, 9, 1, 13], ir: .7 };
    add(y, inh(.44 * k, R, .9, tr), .01); add(y, exh(.52, R, 1, Object.assign({ f0: [0, rr(R, 260, 330), 1, 200], vo: v === 1 ? .1 : .035, jit: .08, sub: .3 }, tr)), .52); return fin(y, .85);
  }, { g: .55, rv: 0, pv: .05 });
  def('gasp', 'b', 2, (v, R) => fin(add(buf(.95), inh(.55, R, 1, { f0: [0, 320, .5, 540, 1, 470], vo: [0, .05, .4, .22, 1, .05], jit: .07, sub: .4, amp: [0, 0, .1, .7, .5, 1, .82, .7, .9, 0, 1, 0], ir: .4 }), .005), .88, .002, .05), { g: .42, rv: 0 });
  function lub(d, at, g) { thump(d, at, 135, 66, .025, .055, g, 3); thump(d, at + .004, 260, 150, .02, .03, g * .45, 1.5); }
  def('_lub', 'b', 1, () => { const y = buf(.42); lub(y, .003, 1); return fin(lp(y, 600)); }, {});
  def('heartbeat', 'b', 1, () => { const y = buf(.72); lub(y, .003, 1); lub(y, .27, .62); return fin(lp(y, 600)); }, { g: .6, rv: 0, pv: .01 });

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
  }, { g: 1, rv: .22, pr: 9, pv: .02 });
  def('whoosh', 'b', 2, (v, R) => { const y = noise(.62, R); bq(y, 'bp', v ? [0, 250, .25, 1500, .62, 300] : [0, 350, .32, 2400, .62, 420], 1.3); return fin(shape(y, [0, 0, .12, .25, .28, 1, .42, .4, .62, 0])); }, { g: .6 });
  def('pickup', 'b', 1, (v, R) => { const y = buf(.5); burst(y, R, .003, .014, .5, 'bp', 1900, 1); burst(y, R, .07, .02, .4, 'bp', 1200, 1.2); modes(y, .075, [[1310, .07, 1], [2090, .06, .7], [3370, .04, .4]], .5); burst(y, R, .1, .05, .16, 'hp', 2600, .7, false, .03); return fin(y); }, { g: .5, rv: .05 });
  def('ui', 'b', 1, (v, R) => { const y = buf(.14); modes(y, .002, [[520, .02, 1], [790, .014, .6]], 1); burst(y, R, .002, .004, .25, 'hp', 2500); return fin(y); }, { g: .45, rv: 0, pv: .01 });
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

  /* ================================ RAPTOR ================================ */
  /* derik tenggorokan: denyut 15-60 Hz, tiap denyut = klik dengan resonansi mulut bergerak */
  const CALL = [
    { d: 1.15, f: [0, 17, .35, 31, .7, 52, 1, 24], m: [0, 620, .6, 1050, 1, 560], a: [0, 0, .06, .6, .5, 1, .85, .7, 1, 0] },
    { d: .85, f: [0, 58, .3, 40, .75, 22, 1, 13], m: [0, 1150, .5, 760, 1, 520], a: [0, 0, .04, 1, .6, .75, 1, 0] },
    { d: 1.5, f: [0, 26, .3, 44, .36, 30, .42, 12, .5, 34, .85, 66, 1, 40], m: [0, 560, .3, 900, .5, 640, 1, 1350], a: [0, 0, .05, .7, .33, .8, .38, .02, .48, .02, .53, .8, .9, 1, 1, 0] },
    { d: .55, f: [0, 24, 1, 47], m: [0, 700, 1, 1200], a: [0, 0, .08, 1, .7, .8, 1, 0] }];
  def('raptor_call', 'r', 4, (v, R) => {
    const c = CALL[v], up = (p, k) => p.map((x, i) => i & 1 ? x * k : x);
    const y = voice({ dur: c.d, f0: c.f, oq: .07, jit: .16, shim: .35, sub: [0, .1, .6, .55, 1, .3], br: .1, wan: .12, F: [[c.m, 9, 1], [up(c.m, 2.15), 10, .9], [up(c.m, 3.7), 9, .55], [245, 5, .8], [5600, 4, .25]], amp: c.a, drive: 3, ir: .35, bias: .05 }, R);
    const b = voice({ dur: c.d, f0: 60, vo: 0, br: 1, F: [[up(c.m, 1.1), 3, 1], [2600, 3, .5]], amp: c.a, ro: .8, rf: c.f, drive: 1, bias: 0 }, R);
    add(nrm(y), nrm(b), 0, .1); return fin(echo(y, [[.031, .16], [.067, .1]], 3000), .93, .002, .05);
  }, { g: .75, rv: .4, ref: 3, max: 70, pr: 5, pv: .06 });
  def('raptor_bark', 'r', 3, (v, R) => { // gonggongan berongga: resonansi sempit rendah, dengan lubang di tengah
    const one = (d, k) => {
      const y = voice({ dur: d, f0: [0, 150 * k, .07, 250 * k, .07, 430 * k, .3, 390 * k, .3, 265 * k, .7, 190 * k, 1, 95 * k], sub: [0, .1, .3, .3, .35, .8, 1, .9], ch: [0, .1, .3, .15, .5, .6, 1, .8], jit: .05, br: [0, .5, .1, .15, 1, .7], F: [[[0, 380, .15, 640, .5, 520, 1, 330], 8, 1.2], [[0, 900, .2, 1420, 1, 1000], 7, .55], [[0, 2700, 1, 2300], 5, .3], [190, 4, .6]], amp: [0, 0, .025, 1, .3, .85, .45, .45, .7, .25, 1, 0], ro: [0, .2, .3, .5, 1, .8], rf: [0, 105, 1, 48], drive: 3.5, ir: .3 }, R);
      nrm(y); burst(y, R, .001, .004, .5, 'bp', 1500, 1.5); return y;
    };
    const y = buf(v === 1 ? .95 : .62); if (v === 1) { add(y, one(.3, 1.05), 0, .85); add(y, one(.48, .92), .36); } else add(y, one(v ? .56 : .46, v ? .84 : 1), 0);
    rasp(y, [0, 0, .12, .25, .4, .7, 1, .85], [0, 84, 1, 41], R); return fin(echo(y, [[.024, .15], [.055, .1]], 1800), .95, .002, .04);
  }, { g: .9, rv: .4, ref: 4, max: 90, pr: 6, pv: .05 });
  const SCR = [
    { d: 1.5, f: [0, 480, .06, 1150, .16, 1500, .16, 2150, .4, 1980, .4, 1240, .55, 1650, .55, 2350, .75, 1800, 1, 620], c: [0, .1, .16, .25, .4, .9, .55, .5, .8, 1, 1, .9] },
    { d: 1.1, f: [0, 900, .1, 1900, .35, 2300, .35, 1500, .7, 1350, .7, 820, 1, 480], c: [0, .3, .35, .5, .7, 1, 1, 1] },
    { d: 1.85, f: [0, 380, .12, 760, .12, 1420, .3, 1700, .3, 980, .42, 1100, .42, 2050, .7, 2250, .7, 1400, 1, 540], c: [0, .5, .12, .2, .3, .85, .45, .3, .7, 1, 1, .8] }];
  def('raptor_screech', 'r', 3, (v, R) => {
    const s = SCR[v], d = s.d;
    const a = voice({ dur: d, f0: s.f, ch: s.c, sub: [0, .2, .3, .8, 1, .5], jit: .04, shim: .3, br: [0, .3, .5, .5, 1, .9], F: [[[0, 1300, .2, 2300, .6, 1900, 1, 1100], 4, 1], [[0, 2700, .3, 3700, 1, 2500], 5, .9], [[0, 5000, .4, 6200, 1, 4300], 4, .6], [820, 3, .35]], amp: [0, 0, .03, .8, .2, 1, .7, .9, .85, .5, 1, 0], ro: [0, .35, .3, .75, .6, .55, 1, .9], rf: [0, 120, .4, 78, .7, 104, 1, 46], drive: 5, ir: .4 }, R);
    const b = voice({ dur: d, f0: [0, 190, .2, 330, .5, 280, .5, 370, 1, 130], ch: .7, sub: .8, br: .3, F: [[[0, 500, .3, 850, 1, 450], 4, 1], [1500, 4, .6]], amp: [0, 0, .06, 1, .7, .7, 1, 0], ro: .7, rf: 62, drive: 4 }, R);
    const t = voice({ dur: d, f0: 100, vo: 0, br: 1, F: [[[0, 2600, .4, 4400, 1, 2200], 1.5, 1], [7000, 2, .6]], amp: [0, 0, .1, .5, .4, 1, .8, .7, 1, 0], ro: .9, rf: [0, 60, .5, 140, 1, 38], drive: 2, bias: 0, ir: .8 }, R);
    add(add(nrm(a), nrm(b), 0, .42), nrm(t), 0, .33); return fin(echo(rasp(sat(a, 1.2), [0, .3, .2, .75, .6, .65, 1, .9], [0, 98, .35, 72, .6, 88, 1, 44], R), [[.029, .1], [.073, .07]], 3200), .97, .002, .06);
  }, { g: 1, rv: .4, ref: 5, max: 130, pr: 9, pv: .05 });
  def('raptor_growl', 'r', 3, (v, R) => {
    const d = [2, 1.5, 2.5][v], k = [1, 1.18, .86][v];
    const y = voice({ dur: d, f0: [0, 46 * k, .3, 66 * k, .55, 58 * k, .55, 78 * k, .8, 60 * k, 1, 38 * k], sub: [0, .3, .5, .8, 1, .5], ch: [0, .2, .5, .5, .8, .25, 1, .6], jit: .08, shim: .35, oq: .45, br: [0, .5, .5, .25, 1, .7], F: [[[0, 260, .5, 430, 1, 280], 5, .9], [[0, 780, .5, 1180, 1, 820], 6, 1.7], [[0, 1900, .6, 2500, 1, 1800], 6, 1.7], [140, 3, .25]], amp: [0, 0, .15, .6, .4, .85, .6, 1, .85, .6, 1, 0], ro: [0, .45, .55, .7, 1, .5], rf: [0, 31, .5, 41, 1, 33], drive: 4, ir: .5 }, R);
    return fin(y, .92, .004, .1);
  }, { g: .75, rv: .3, ref: 3, max: 45, pr: 6, pv: .05 });
  function sniffs(R, sec, times, F, amp, o) { const y = buf(sec); for (const t of times) add(y, nrm(voice(Object.assign({ dur: t[1], f0: 70, vo: 0, br: 1, F, amp, drive: 1.5, bias: 0, ir: .5 }, o), R)), t[0], t[2]); return y; }
  def('raptor_sniff', 'r', 3, (v, R) => {
    const T = [[[.01, .19, .7], [.25, .16, .8], [.46, .42, 1]], [[.01, .3, 1], [.4, .13, .6], [.56, .12, .7], [.71, .14, .8]], [[.01, .13, .7], [.17, .13, .8], [.33, .13, .9], [.49, .55, 1]]][v];
    const y = sniffs(R, 1.1, T, [[[0, 780, 1, 1150], 6, .8], [[0, 1700, .7, 2700, 1, 2900], 7, 1], [[0, 4200, 1, 5200], 5, .5]], [0, 0, .2, .5, .65, 1, .88, .6, 1, 0], { ro: .55, rf: [0, 38, 1, 62] });
    for (const t of T) burst(y, R, t[0] + t[1] * .95, .003, .22, 'bp', rr(R, 1400, 2400), 4); return fin(y, .9, .003, .05);
  }, { g: .6, rv: .22, ref: 2, max: 28, pr: 5, pv: .06 });
  def('raptor_step', 'r', 4, (v, R) => { // cakar sabit mengetuk beton, lalu telapak
    const y = buf(.34), k = rr(R, .85, 1.2), tap = (t, g) => { modes(y, t, sc([[1650, .012, 1], [2900, .009, .9], [4700, .006, .6]], k * rr(R, .93, 1.07)), 1.1 * g); burst(y, R, t, .002, .6 * g, 'hp', 2200); };
    tap(.003, 1); tap(rr(R, .024, .034), .55); if (v & 1) tap(rr(R, .05, .065), .35); thump(y, .03, 150, 80, .02, .035, .6, 1.5); burst(y, R, .05, .025, .12, 'bp', 2600, .8, false, .015); return fin(sat(y, 1.8));
  }, { g: .5, rv: .35, ref: 2.5, max: 40, pr: 4, pv: .08 });

  /* ---------- laboratorium ---------- */
  def('door_open', 'r', 1, (v, R) => { const y = buf(1.9); bang(y, R, .003, 1.7, .25, .5); burst(y, R, .1, .12, .35, 'hp', 2500, .7, false, .03); const c = voice({ dur: 1.35, f0: [0, 32, .4, 58, .8, 44, 1, 70], oq: .3, jit: .2, shim: .4, br: .9, F: [[330, 10, 1], [790, 14, .8], [1520, 16, .5], [2600, 6, .3]], amp: [0, 0, .1, .7, .7, 1, .92, .5, 1, 0], drive: 1.6, ir: .6 }, R); add(y, nrm(c), .16, .5); bang(y, R, 1.48, 1.2, .3, .75); return fin(sat(y, 1.8), .92, .001, .08); }, { g: .65, rv: .35, max: 60, pr: 3 });
  def('door_slam', 'r', 1, (v, R) => { const y = buf(1.9); thump(y, .002, 130, 44, .03, .16, 1, 3); bang(y, R, .003, .7, 1, 1); bang(y, R, .075, 1.8, .3, .35); burst(y, R, .02, .1, .3, 'lp', 1200, .7); return fin(sat(y, 3), .96, .001, .2); }, { g: .95, rv: .45, ref: 5, max: 110, pr: 5 });
  def('door_hit', 'r', 3, (v, R) => { const y = buf(1.2); thump(y, .002, 120, 52, .025, .09, 1, 3); bang(y, R, .003, rr(R, .85, 1), .55, .8); for (let i = 0; i < 6; i++) modes(y, .04 + i * rr(R, .03, .045), sc([[540, .03, 1], [1270, .03, .8], [2480, .02, .6]], rr(R, .9, 1.15)), .4 * Math.pow(.72, i)); if (v) burst(y, R, .16, .09, .25, 'bp', 3300, 2.5, false, .03); return fin(sat(y, 2.6), .95, .001, .1); }, { g: .95, rv: .4, ref: 4, max: 80, pr: 6, pv: .06 });
  def('locker', 'r', 1, (v, R) => { const y = buf(1), L = [[186, .1, 1], [412, .13, .9], [655, .11, .8], [1120, .09, .6], [1910, .06, .5], [3050, .04, .3]]; modes(y, .003, sc(L, 1.4, .4), .6); burst(y, R, .003, .006, .5, 'bp', 2400, 1); const c = voice({ dur: .35, f0: [0, 70, 1, 130], oq: .2, jit: .2, F: [[900, 14, 1], [1750, 16, .8]], amp: [0, 0, .3, .8, 1, 0], ir: .6 }, R); add(y, nrm(c), .1, .2); modes(y, .47, L, 1.2); burst(y, R, .47, .01, .7, 'lp', 3500); thump(y, .47, 140, 80, .02, .04, .5, 1.5); return fin(sat(y, 1.8), .92, .001, .08); }, { g: .6, rv: .25, pr: 3 });
  def('vent', 'r', 2, (v, R) => { const y = buf(1.7); let t = .01; while (t < 1.25) { const g = rr(R, .35, 1), k = rr(R, .85, 1.2); modes(y, t, sc([[74, .16, 1], [128, .2, 1], [203, .17, .8], [377, .1, .5], [690, .06, .4]], k), 1.1 * g); burst(y, R, t, .01, .3 * g, 'bp', 1800, 1); modes(y, t + .03, sc([[2100, .012, 1], [3500, .009, .7]], k), .3 * g); t += rr(R, .1, v ? .32 : .2); } return fin(sat(y, 2), .92, .002, .12); }, { g: .7, rv: .4, max: 45, pr: 4 });
  def('alarm', 'r', 1, (v, R) => { // sapuan 450-610 Hz selama 1 detik = 530 siklus bulat
    const y = buf(2), n = y.length; for (let i = 0; i < n; i++) { const t = (i % SR) / SR, p = 450 * t + 80 * t * t, q = p % 1; y[i] = (q < .5 ? .7 : -.7) + (q * 2 - 1) * .5; } bq(y, 'bp', 1100, .7, true); sat(y, 2.5);
    for (let i = 0; i < n; i++) { const t = (i % SR) / SR; y[i] *= Math.min(1, t * 60) * (t > .8 ? Math.max(0, 1 - (t - .8) * 12) : 1); } add(y, y.slice(), .061, .22, true); return finL(y, .85);
  }, { loop: 1, g: .7, rv: .3, ref: 6, max: 120, pr: 3 });
  /* mesin periodik: letupan di posisi tetap, difilter melingkar */
  function motor(sec, fires, R, o) {
    const y = buf(sec), T = sec / fires, cyl = Array.from({ length: o.cyl }, () => rr(R, 1 - o.un, 1));
    for (let i = 0; i < fires; i++) { const b = decay(noise(T * 1.4, R), T * .22, .001), at = (i + (R() - .5) * .05) * T, a = cyl[i % o.cyl] * rr(R, .85, 1); add(y, b, at, a * 1.3, true); thump(y, at, o.f * 1.7, o.f, T * .15, T * .35, a, 0, true); }
    const out = new Float32Array(y.length); for (const m of o.F) add(out, nrm(bq(y.slice(), 'bp', m[0], m[1], true)), 0, m[2]); return sat(out, o.dr);
  }
  const GEN = { cyl: 4, un: .3, f: 75, dr: 2.2, F: [[88, 2, .5], [265, 2.5, 1], [640, 3, .9], [1500, 2, .55]] };
  def('generator', 'r', 1, (v, R) => { const y = nrm(motor(3, 78, R, GEN)); add(y, nrm(tones(3, [[50, 1, 6], [104, .5, 4], [417, .12, 2]], R, 3)), 0, .35); add(y, loopN(3, R, 'bp', 2600, 1), 0, .1); return finL(y); }, { loop: 1, g: .5, rv: .2, ref: 3, max: 50, pr: 2 });
  def('generator_start', 'r', 1, (v, R) => {
    const f = [0, 5, .12, 8, .35, 8.5, .42, 6, .5, 13, .7, 22, .82, 29, 1, 26], y = voice({ dur: 4.2, f0: f, oq: .3, jit: .07, shim: .35, br: .5, F: [[88, 2, 1], [210, 2.5, .9], [520, 3, .6], [1450, 2, .35]], amp: [0, 0, .02, .6, .4, .6, .5, 1, .9, .8, 1, 0], drive: 3.5, ir: .3 }, R);
    const w = voice({ dur: 1.8, f0: [0, 120, .15, 390, .5, 420, .6, 370, .9, 430, 1, 200], jit: .01, shim: .05, F: [[800, 3, 1], [1700, 4, .6]], amp: [0, 0, .06, 1, .9, .8, 1, 0], ro: .6, rf: 8.4, ir: .1 }, R); nrm(y); add(y, nrm(w), 0, .3); burst(y, R, .003, .02, .6, 'bp', 1500, 1); return fin(y, .92, .002, .5);
  }, { g: .7, rv: .25, ref: 4, max: 60, pr: 4, pv: .01 });
  def('elevator', 'r', 1, (v, R) => { const y = nrm(tones(4, [[58, 1, 5], [59.5, .6, 4], [233, .25, 3], [466.5, .12, 2]], R, 4)); add(y, loopN(4, R, 'bp', 420, 1.2), 0, .4); for (let i = 0; i < 4; i++) { modes(y, i + .3, sc(STEEL, 1.5, .3), .5, true); burst(y, R, i + .3, .01, .15, 'bp', 1500, 1, true); } return finL(sat(y, 1.6)); }, { loop: 1, g: .35, rv: .2, ref: 4, pr: 2 });
  def('fluor_buzz', 'r', 1, (v, R) => { const y = nrm(tones(3, [[100, 1, 9], [200, .5, 6], [1200, .1, 3]], R, 2)); hp(y, 220, true); nrm(y); add(y, loopN(3, R, 'hp', 4200), 0, .06); for (let i = 0; i < 9; i++) burst(y, R, R() * 3, .004, rr(R, .15, .5), 'bp', rr(R, 1800, 4200), 1.5, true); return finL(sat(y, 1.6)); }, { loop: 1, g: .2, rv: .1, ref: 1.5, max: 14, amb: 1, pr: 0 });
  def('amb_lab', 'r', 1, (v, R) => { // ventilasi, dengung gedung, dentang jauh
    const y = loopN(8, R, 'bp', [0, 190, 2.5, 240, 5, 170, 8, 190], .9); add(y, loopN(8, R, 'lp', 90), 0, .6); add(y, loopN(8, R, 'bp', 1900, .8), 0, .07); add(y, nrm(tones(8, [[50, 1, 4], [75.4, .4, 3], [118.6, .2, 2]], R, 4)), 0, .5);
    const c = buf(2.6); bang(c, R, .01, .6, 1.2, 1); bq(c, 'lp', 420, .7); add(y, nrm(shape(c, [0, 1, 2, .6, 2.6, 0])), 4.6, .5, true);
    const m = voice({ dur: 1.7, f0: [0, 31, .5, 47, 1, 28], oq: .2, jit: .2, F: [[310, 12, 1], [560, 14, .6]], amp: [0, 0, .4, 1, 1, 0], ir: .6 }, R); add(y, nrm(m), 1.4, .16, true); return finL(sat(y, 1.3));
  }, { loop: 1, g: .22, rv: 0, amb: 1, pr: 4 });
  def('power_down', 'r', 1, (v, R) => { const y = voice({ dur: 2.8, f0: [0, 120, .1, 116, .45, 62, .8, 26, 1, 12], jit: .01, shim: .05, F: [[[0, 700, .5, 330, 1, 110], 2, 1], [[0, 1900, .6, 600, 1, 200], 3, .5], [120, 2, .8]], amp: [0, .9, .1, 1, .6, .7, 1, 0], drive: 2.5, ir: .1 }, R); nrm(y); add(y, y.slice(), .006, .4); bang(y, R, .003, 1.1, .5, .8); bang(y, R, .34, .75, .8, .45); return fin(sat(y, 1.8), .94, .002, .2); }, { g: .85, rv: .35, ref: 6, max: 200, pr: 6, pv: .01 });
  def('radio_static', 'r', 1, (v, R) => {
    const y = loopN(5, R, 'bp', 1700, .6), w = nrm(lp(noise(5, R), 5, true)); for (let i = 0; i < y.length; i++) y[i] *= .5 + .5 * Math.abs(w[i]); for (let i = 0; i < 40; i++) burst(y, R, R() * 5, .003, rr(R, .1, .6), 'bp', rr(R, 900, 3500), 1.5, true);
    const s = voice({ dur: 1.8, f0: [0, 108, .4, 92, .6, 118, 1, 80], sub: .4, br: .5, F: [[[0, 500, .15, 750, .3, 380, .5, 640, .7, 420, 1, 520], 7, 1], [[0, 1200, .15, 1500, .3, 2100, .5, 1100, .7, 1800, 1, 1300], 8, .9], [2700, 6, .5]], amp: [0, 0, .06, 1, .16, .1, .24, .9, .4, .2, .5, 1, .62, .05, .72, .8, .9, .5, 1, 0] }, R); bq(s, 'hp', 600, .7); add(y, nrm(s), 2.1, .3, true); return finL(sat(y, 1.5));
  }, { loop: 1, g: .3, rv: .08, ref: 1.5, max: 22, amb: 1 });

  /* ================================= T-REX ================================= */
  const REX = [
    { d: 3.5, b: [0, 52, .08, 74, .16, 118, .16, 156, .38, 170, .38, 128, .55, 142, .7, 100, .7, 72, .88, 54, 1, 38], h: [0, 300, .14, 430, .14, 640, .3, 780, .3, 540, .45, 690, .45, 880, .62, 610, .8, 380, 1, 260] },
    { d: 3.4, b: [0, 60, .1, 132, .1, 182, .3, 160, .42, 188, .42, 118, .62, 126, .62, 84, .85, 58, 1, 36], h: [0, 420, .1, 800, .26, 690, .26, 960, .44, 740, .44, 520, .65, 590, .85, 340, 1, 240] }];
  def('rex_roar', 'x', 2, (v, R) => {
    const s = REX[v], d = s.d, y = buf(d + .5), env = [0, 0, .05, .35, .13, .7, .2, 1, .45, .95, .62, .8, .72, .55, .86, .32, 1, 0];
    /* a: gemuruh dada, energi dijaga di 60-200 Hz supaya speaker laptop tetap bunyi */
    const a = voice({ dur: d, f0: [0, 27, .2, 36, .5, 41, .5, 34, .8, 29, 1, 22], sub: .5, ch: [0, .2, .4, .5, 1, .4], jit: .1, shim: .3, oq: .4, br: .4, F: [[[0, 74, .4, 98, 1, 70], 2, 1.2], [[0, 135, .4, 178, 1, 120], 3, 1], [310, 3, .35]], amp: [0, 0, .06, .8, .3, 1, .7, .9, .9, .6, 1, 0], ro: .35, rf: [0, 31, 1, 24], drive: 5, ir: .3 }, R);
    /* b: lenguhan tengah, mulut membuka lalu menutup */
    const b = voice({ dur: d, f0: s.b, sub: [0, .4, .15, .3, .38, .85, .7, .6, 1, .9], ch: [0, .1, .16, .25, .38, .7, .55, .35, .7, .85, 1, .6], jit: .05, shim: .25, br: [0, .4, .3, .3, 1, .8], F: [[[0, 210, .2, 520, .5, 610, .75, 380, 1, 210], 4, 1.1], [[0, 640, .2, 1180, .5, 1320, .75, 880, 1, 620], 5, 1.6], [[0, 1700, .3, 2350, 1, 1600], 5, 1.3], [165, 3, .4]], amp: env, ro: [0, .3, .2, .6, .5, .45, .72, .75, 1, .8], rf: [0, 34, .2, 58, .45, 72, .7, 44, 1, 30], drive: 5, ir: .4 }, R);
    /* c: sobekan tinggi yang pecah-pecah */
    const c = voice({ dur: d, f0: s.h, sub: [0, .3, .4, .9, 1, .6], ch: [0, .5, .3, .7, .45, 1, 1, 1], jit: .06, shim: .4, br: [0, .5, .5, .7, 1, 1], F: [[[0, 1100, .25, 1750, .6, 1500, 1, 900], 4, 1], [[0, 2300, .3, 3300, 1, 2000], 5, .9], [5100, 4, .5]], amp: [0, 0, .1, .1, .17, .9, .3, 1, .36, .6, .46, 1, .62, .7, .74, .15, 1, 0], ro: [0, .5, .3, .85, 1, .9], rf: [0, 90, .3, 66, .5, 112, 1, 48], drive: 5, ir: .8 }, R);
    const e = voice({ dur: d, f0: 40, vo: 0, br: 1, F: [[[0, 500, .4, 1000, 1, 380], 1.5, 1], [2400, 1.5, .4]], amp: [0, 0, .1, .4, .3, .6, .7, .8, .88, .6, 1, 0], ro: .6, rf: [0, 30, .6, 37, 1, 26], drive: 1.5, bias: 0 }, R);
    add(y, nrm(a), 0, .6); add(y, nrm(b), 0, 1); add(y, nrm(c), 0, .55); add(y, nrm(e), 0, .28); sat(y, 2.4, .08); rasp(y, [0, .35, .15, .65, .4, .5, .7, .8, .88, .6, 1, .4], [0, 33, .18, 57, .42, 66, .65, 43, .88, 31, 1, 30], R);
    return fin(echo(y, [[.11, .2], [.19, .16], [.31, .12], [.45, .08]], 1100), .97, .004, .3);
  }, { g: 1, rv: .35, ref: 14, max: 320, pr: 10, pv: .03 });
  def('rex_growl', 'x', 3, (v, R) => {
    const d = [2.6, 2, 3.1][v], k = [1, 1.2, .85][v];
    const y = voice({ dur: d, f0: [0, 27 * k, .3, 39 * k, .5, 34 * k, .5, 46 * k, .8, 35 * k, 1, 23 * k], sub: [0, .3, .5, .8, 1, .4], ch: [0, .2, .4, .45, .7, .7, 1, .3], jit: .09, shim: .35, oq: .4, br: [0, .5, .5, .3, 1, .8], F: [[[0, 92, .5, 125, 1, 88], 2.5, .6], [[0, 210, .5, 330, 1, 220], 4, 1], [[0, 560, .5, 790, 1, 520], 5, 1.5], [[0, 1400, .6, 1900, 1, 1300], 5, 1.3]], amp: [0, 0, .18, .7, .45, .85, .6, 1, .85, .6, 1, 0], ro: [0, .4, .5, .65, 1, .5], rf: [0, 32, .5, 47, 1, 33], drive: 5, ir: .55 }, R);
    return fin(y, .94, .005, .15);
  }, { g: .9, rv: .22, ref: 7, max: 110, pr: 8, pv: .04 });
  def('rex_sniff', 'x', 3, (v, R) => {
    const T = [[[.02, .75, 1], [.9, .4, .7]], [[.02, .34, .7], [.42, .36, .85], [.86, .85, 1]], [[.02, 1.2, 1]]][v];
    const y = sniffs(R, [1.45, 1.85, 1.35][v], T, [[[0, 190, 1, 290], 4, 1], [[0, 480, 1, 760], 5, .9], [[0, 1150, 1, 1900], 5, .6], [3100, 3, .25]], [0, 0, .15, .5, .6, 1, .86, .8, 1, 0], { vo: .25, f0: [0, 30, 1, 44], jit: .15, ro: .65, rf: [0, 31, 1, 46], drive: 2.2 });
    for (const t of T) burst(y, R, t[0] + t[1] * .97, .012, .3, 'bp', rr(R, 350, 600), 3); return fin(y, .92, .005, .08);
  }, { g: .8, rv: .1, ref: 4, max: 50, pr: 7, pv: .05 });
  def('rex_breath', 'x', 2, (v, R) => {
    const y = buf(3.5), k = v ? .88 : 1;
    const i = voice({ dur: 1.25, f0: 30, vo: .15, jit: .2, br: 1, F: [[[0, 260 * k, 1, 390 * k], 4, 1], [[0, 700, 1, 980], 4, .7], [1900, 3, .3]], amp: [0, 0, .3, .5, .75, 1, 1, 0], ro: .45, rf: 33, drive: 2 }, R);
    const o = voice({ dur: 1.95, f0: [0, 34 * k, .3, 42 * k, 1, 24 * k], vo: [0, .5, .3, 1, 1, .7], sub: .6, ch: .3, jit: .12, br: [0, 1, 1, .8], F: [[[0, 130, 1, 95], 2.5, 1], [[0, 340 * k, 1, 220 * k], 4, 1], [[0, 820, 1, 520], 4, .5]], amp: [0, 0, .12, 1, .45, .7, 1, 0], ro: .6, rf: [0, 36, 1, 30], drive: 3, ir: .4 }, R);
    add(y, nrm(i), .01, .55); add(y, nrm(o), 1.4, 1); return fin(y, .92, .005, .12);
  }, { g: .75, rv: .08, ref: 4, max: 45, pr: 7, pv: .03 });
  def('rex_step', 'x', 4, (v, R) => { // hentakan: sub 45-95 Hz bersaturasi + tanah basah
    const y = buf(1.35); thump(y, .004, rr(R, 125, 145), rr(R, 50, 58), .05, .17, 1, 4); thump(y, .004, 230, 105, .03, .07, .5, 2); burst(y, R, .004, .035, .5, 'lp', 700, .8, false, .003); thump(y, rr(R, .1, .13), 95, 56, .03, .08, .35, 2);
    burst(y, R, .05, .12, .22, 'bp', rr(R, 260, 420), 1, false, .03); for (let i = 0; i < 7; i++) burst(y, R, rr(R, .08, .6), .008, rr(R, .03, .12), 'bp', rr(R, 700, 2400), 2); return fin(sat(y, 2.2), .96, .002, .2);
  }, { g: 1, rv: .18, ref: 9, max: 160, pr: 8, pv: .06 });
  def('rex_snap', 'x', 2, (v, R) => { const y = buf(.75); burst(y, R, .003, .006, 1, 'bp', 1900, .8); modes(y, .003, [[310, .03, 1], [640, .025, .9], [1180, .02, .7], [2050, .012, .5]], 1.3); thump(y, .003, 210, 70, .02, .07, 1, 3); burst(y, R, .02, .03, .4, 'bp', 700, 1.5); const g = voice({ dur: .45, f0: [0, 70, 1, 34], sub: .7, ch: .6, br: .8, F: [[260, 4, 1], [720, 4, .7]], amp: [0, 0, .15, 1, 1, 0], ro: .6, rf: 45 }, R); add(y, nrm(g), .08, .35); return fin(sat(y, 2.5), .97, .001, .06); }, { g: 1, rv: .15, ref: 6, max: 80, pr: 9 });

  /* ---------- badai dan hutan ---------- */
  function rumble(sec, R, cut, lumps, g) { const y = noise(sec, R), w = lp(lp(noise(sec, R), lumps), lumps); nrm(w); bq(y, 'lp', cut, .8); lp(y, cut[1] * 1.5); hp(y, 38); nrm(y); for (let i = 0; i < y.length; i++) y[i] *= .25 + 1.6 * Math.abs(w[i]); return gain(y, g || 1); }
  def('thunder_near', 'x', 2, (v, R) => {
    const y = rumble(5, R, [0, 1500, .5, 520, 1.6, 230, 5, 100], 3.5); shape(y, [0, 0, .04, 1, .8, .85, 2, .5, 3.6, .22, 5, 0]);
    let t = v ? .002 : .06; if (!v) for (let i = 0; i < 9; i++) burst(y, R, rr(R, 0, .06), .003, rr(R, .1, .4), 'hp', 2800); // sobekan awal lalu retakan
    for (let i = 0; i < 15; i++) { const g = 1.5 * Math.pow(.86, i); burst(y, R, t, rr(R, .006, .03), g, 'lp', rr(R, 2500, 8000) * Math.pow(.93, i), .7); t += rr(R, .008, .055); }
    thump(y, v ? .004 : .064, 110, 42, .08, .4, 1.3, 3); return fin(sat(y, 3.2), .97, .001, .5);
  }, { g: 1, rv: .2, ref: 60, max: 900, pr: 6, pv: .05 });
  def('thunder_far', 'x', 2, (v, R) => fin(sat(shape(rumble(6, R, v ? [0, 150, 1, 260, 6, 85] : [0, 230, 2, 160, 6, 80], 2.2), v ? [0, 0, .9, .5, 1.8, 1, 3.4, .5, 6, 0] : [0, 0, .25, 1, 1.4, .5, 2.2, .75, 6, 0]), 2), .92, .01, .6), { g: .55, rv: 0, ref: 60, max: 900, pr: 2, pv: .08 });
  function drops(d, R, cnt, sec, g) { for (let i = 0; i < cnt; i++) { const f = rr(R, 900, 5200), n = 160 + R() * 260 | 0, k = SR * rr(R, .0012, .004), a = g * Math.pow(R(), 2.5), w = PI2 * f / SR; let j = R() * d.length | 0; for (let q = 0; q < n; q++) { d[j] += Math.sin(w * q * (1 + q * .0006)) * Math.exp(-q / k) * a; if (++j === d.length) j = 0; } } }
  def('rain', 'x', 1, (v, R) => { const y = loopN(6, R, 'bp', 2300, .45); add(y, loopN(6, R, 'lp', 420), 0, .45); add(y, loopN(6, R, 'hp', 4800), 0, .3); nrm(y); const w = nrm(lp(noise(6, R), 1.5, true)); for (let i = 0; i < y.length; i++) y[i] *= .8 + .25 * w[i]; drops(y, R, 900, 6, 1.1); return finL(sat(y, 1.4)); }, { loop: 1, g: .28, rv: 0, amb: 1, pr: 5 });
  def('wind', 'x', 1, (v, R) => { // embusan + siulan sela dahan
    const y = loopN(8, R, 'bp', [0, 260, 1.6, 520, 3, 300, 4.8, 680, 6.4, 340, 8, 260], 1.6), h = loopN(8, R, 'bp', [0, 620, 1.7, 1050, 3.1, 700, 4.7, 1320, 6.5, 760, 8, 620], 16);
    shape(y, [0, .35, 1.6, .85, 3, .4, 4.8, 1, 6.4, .45, 8, .35]); shape(h, [0, .1, 1.7, .7, 3, .1, 4.8, 1, 6.2, .15, 8, .1]); add(y, h, 0, .3); add(y, loopN(8, R, 'lp', 130), 0, .4); return finL(y);
  }, { loop: 1, g: .28, rv: 0, amb: 1, pr: 4 });
  def('jungle_night', 'x', 1, (v, R) => {
    const L = 8, y = gain(loopN(L, R, 'bp', 520, .5), .05), n = y.length;
    const bug = (f, rate, t0, len, g) => { const s = buf(len), w = PI2 * f / SR; for (let i = 0; i < s.length; i++) { const u = i / s.length, q = (i / SR * rate) % 1; s[i] = Math.sin(w * i) * (q < .55 ? Math.sin(Math.PI * q / .55) : 0) * Math.sin(Math.PI * u) * g; } add(y, s, t0, 1, true); };
    for (let i = 0; i < 9; i++) bug(3900, 28, i * L / 9 + rr(R, 0, .1), .3, .12); for (let i = 0; i < 5; i++) bug(4850, 46, rr(R, 0, L), .7, .06); bug(5700, 62, 2.2, 3, .05); bug(2850, 17, 5.4, 1.4, .06);
    for (const t of [1.1, 1.62, 5.9]) add(y, nrm(voice({ dur: .28, f0: [0, 88, 1, 112], oq: .3, jit: .05, F: [[540, 8, 1], [1150, 9, .5]], amp: [0, 0, .2, 1, .8, .7, 1, 0] }, R)), t, .1, true); // katak
    const far = (o, t, g) => { const s = nrm(voice(o, R)), b = buf(o.dur + .8); add(b, s, 0); lp(lp(b, 1100), 1500); echo(b, [[.17, .45], [.29, .32], [.46, .22], [.66, .12]], 800); add(y, nrm(shape(b, [0, 1, o.dur, 1, o.dur + .8, 0])), t, g, true); };
    far({ dur: 1.1, f0: [0, 340, .3, 620, .3, 470, 1, 250], ch: .3, sub: .5, br: .2, F: [[700, 5, 1], [1400, 5, .6]], ro: .4, rf: 40 }, 3.3, .2);
    far({ dur: 1.5, f0: [0, 95, .5, 130, 1, 80], ch: .3, sub: .6, br: .3, F: [[280, 4, 1], [620, 5, .5]], ro: .4, rf: 32 }, 6.6, .17); return finL(y);
  }, { loop: 1, g: .3, rv: 0, amb: 1, pr: 4 });
  def('twig', 'x', 3, (v, R) => { const y = buf(.32); let t = .002; for (let i = 0; i < 2 + v; i++) { const g = i ? rr(R, .25, .6) : 1; burst(y, R, t, .0025, g, 'hp', 1300); modes(y, t, [[rr(R, 700, 950), .012, 1], [rr(R, 1500, 1900), .009, .9], [rr(R, 2700, 3400), .006, .6]], 1.3 * g); t += rr(R, .012, .05); } burst(y, R, .02, .03, .15, 'bp', 2800, .8); return fin(sat(y, 2.5), .95, .0008, .05); }, { g: .6, rv: .15, max: 50, pr: 4, pv: .1 });
  def('flare_burn', 'x', 1, (v, R) => { const y = loopN(4, R, 'bp', 3300, .6), w = nrm(lp(noise(4, R), 28, true)); for (let i = 0; i < y.length; i++) y[i] *= .45 + .8 * Math.abs(w[i]); add(y, loopN(4, R, 'bp', 320, 1), 0, .4); for (let i = 0; i < 46; i++) burst(y, R, R() * 4, rr(R, .002, .007), rr(R, .1, .6), 'bp', rr(R, 1200, 5000), 1.2, true); return finL(sat(y, 1.6)); }, { loop: 1, g: .3, rv: .05, max: 35, pr: 3 });

  /* ---------- jip ---------- */
  def('engine_crank', 'x', 2, (v, R) => { // starter meraung, mesin batuk
    const d = v ? 2.2 : 2.7, y = voice({ dur: d, f0: [0, 6, .1, 10, .7, 9, .85, 7, 1, 4], oq: .4, jit: .09, shim: .3, br: .7, F: [[95, 2, 1], [240, 3, .8], [700, 3, .4]], amp: [0, 0, .03, .8, .82, .7, .9, .3, 1, 0], drive: 3 }, R);
    const w = voice({ dur: d, f0: [0, 90, .07, 255, .4, 240, .8, 225, .9, 130, 1, 60], jit: .015, shim: .1, wan: .1, F: [[[0, 500, .1, 980, .85, 900, 1, 300], 3, 1], [2100, 4, .6], [3600, 4, .3]], amp: [0, 0, .04, 1, .84, .8, 1, 0], ro: .65, rf: [0, 6, .1, 10, .7, 9, 1, 5], ir: .15 }, R);
    nrm(y); add(y, nrm(w), 0, .55); burst(y, R, .003, .012, .6, 'bp', 1600, 1); if (v) for (const t of [1.1, 1.45, 1.62]) { thump(y, t, 120, 60, .03, .07, .7, 2); burst(y, R, t, .05, .4, 'lp', 900); } return fin(y, .92, .002, .08);
  }, { g: .65, rv: .08, ref: 4, max: 70, pr: 5, pv: .02 });
  def('engine', 'x', 1, (v, R) => { const y = nrm(motor(2, 88, R, { cyl: 8, un: .4, f: 82, dr: 2.6, F: [[92, 2, .5], [255, 2.5, 1], [520, 3, .95], [1350, 1.5, .55]] })); add(y, loopN(2, R, 'bp', 2100, 1), 0, .07); add(y, nrm(tones(2, [[176, 1, 4], [308, .5, 3]], R, 2)), 0, .1); return finL(y); }, { loop: 1, g: .4, rv: .03, ref: 5, max: 90, pr: 6 });
  def('crash', 'x', 1, (v, R) => { const y = buf(2.7); thump(y, .002, 150, 42, .04, .2, 1.2, 4); burst(y, R, .002, .08, 1, 'lp', 3500, .7); bang(y, R, .004, .7, .8, 1); bang(y, R, .13, 1.1, .5, .7); bang(y, R, .34, .85, .5, .5); shards(y, R, .06, 1.6, 34, .5); const c = voice({ dur: .9, f0: [0, 150, .4, 90, 1, 45], oq: .3, jit: .25, shim: .5, br: .7, F: [[620, 9, 1], [1400, 11, .9], [2750, 9, .6]], amp: [0, 0, .1, 1, 1, 0], ir: .8 }, R); add(y, nrm(c), .1, .5); for (let i = 0; i < 6; i++) bang(y, R, rr(R, .6, 1.9), rr(R, 1.3, 2.3), .25, rr(R, .05, .2)); return fin(sat(y, 3.4), .97, .001, .2); }, { g: 1, rv: .2, ref: 8, max: 160, pr: 9, pv: .02 });
  def('mud_skid', 'x', 1, (v, R) => { const y = noise(1.8, R); bq(y, 'bp', [0, 900, .5, 650, 1.8, 260], 1); shape(y, [0, 0, .06, 1, .9, .7, 1.8, 0]); nrm(y); const t = voice({ dur: 1.5, f0: [0, 70, .4, 52, 1, 24], jit: .35, shim: .6, br: .8, F: [[210, 3, 1], [560, 4, .7]], amp: [0, 0, .06, 1, 1, 0], ir: .8, ro: .5, rf: 34 }, R); add(y, nrm(t), 0, .7); for (let i = 0; i < 26; i++) burst(y, R, rr(R, .05, 1.5), rr(R, .005, .02), rr(R, .08, .4), 'bp', rr(R, 400, 1900), 2); return fin(sat(y, 1.8), .92, .003, .15); }, { g: .65, rv: .05, ref: 5, max: 70, pr: 4 });
  def('tree_fall', 'x', 1, (v, R) => {
    const y = buf(4.6); let t = .01, dt = .3; while (t < 1.9) { const g = rr(R, .35, .9); burst(y, R, t, rr(R, .003, .012), g, 'bp', rr(R, 900, 2600), .8); modes(y, t, [[rr(R, 260, 380), .03, 1], [rr(R, 700, 1000), .02, .8]], g); t += dt * rr(R, .5, 1.3); dt *= .85; if (dt < .035) dt = .035; }
    const c = voice({ dur: 2.3, f0: [0, 16, .4, 30, .8, 62, 1, 90], oq: .25, jit: .25, shim: .5, br: .15, F: [[240, 10, 1], [530, 12, .9], [1180, 12, .5]], amp: [0, 0, .15, .5, .8, 1, 1, 0], ir: .7 }, R); add(y, nrm(c), .1, .55);
    const w = noise(1.6, R); bq(w, 'bp', [0, 700, 1.1, 2200, 1.6, 1200], .7); shape(w, [0, 0, .9, .6, 1.15, 1, 1.6, 0]); add(y, nrm(w), 1.4, .6); thump(y, 2.6, 130, 44, .06, .28, 1.5, 4); burst(y, R, 2.6, .16, .9, 'lp', 1100, .7, false, .004); thump(y, 2.93, 100, 50, .04, .12, .5, 3);
    for (let i = 0; i < 24; i++) burst(y, R, 2.6 + Math.pow(R(), 1.6) * 1.5, rr(R, .004, .02), rr(R, .05, .3), 'bp', rr(R, 900, 3800), 1); return fin(sat(y, 2.6), .96, .003, .3);
  }, { g: .95, rv: .2, ref: 10, max: 180, pr: 7, pv: .03 });

  /* ============================== PEMUTARAN ============================== */
  const DATA = {}; let theme = 'raptor';
  function jobs(set) {
    theme = set === 'rex' ? 'rex' : 'raptor'; const want = theme === 'rex' ? 'x' : 'r', out = [];
    for (const k in DEF) { const d = DEF[k]; if (d.set !== 'b' && d.set !== want) continue; const a = DATA[k] || (DATA[k] = []); for (let v = 0; v < d.n; v++) { let h = 7 + v * 7919; for (let i = 0; i < k.length; i++) h = Math.imul(h, 31) + k.charCodeAt(i) | 0; const fn = () => { if (!a[v]) a[v] = d.fn(v, RNG(h)); }; fn.label = k + (d.n > 1 ? ':' + v : ''); out.push(fn); } }
    if (ctx) safe(() => { rev.buffer = impulse(ctx); }); return out; // gema ikut lokasi
  }
  /* 20 suara di kolam + 3 lapisan ketegangan + detak jantung = sekitar 24 */
  const MAXV = 20, NUL = Object.freeze({ stop() { }, set() { }, alive: false });
  let ctx = null, master, sfx, amb, rev, ambRv, vol = 1, V = [], LP = [0, 0, 0], last = {}, tn = null, tx = 0, hb = 0;
  const now = () => ctx.currentTime, safe = (f, d) => { try { return f(); } catch (e) { return d; } }, quiet = (p) => { if (p && p.catch) p.catch(() => { }); };
  const to = (p, v, tc) => p.setTargetAtTime(v, now(), tc);

  function init() {
    if (ctx) { resume(); return; }
    let c = null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; c = new AC({ latencyHint: 'interactive' });
      const m = c.createGain(), li = c.createDynamicsCompressor(), post = c.createGain(), a = c.createGain(), s = c.createGain(), r = c.createConvolver(), ar = c.createGain();
      m.gain.value = vol; li.threshold.value = -9; li.knee.value = 6; li.ratio.value = 18; li.attack.value = .002; li.release.value = .22; post.gain.value = .95; // meredam gain otomatis kompresor
      r.normalize = false; r.buffer = impulse(c); r.connect(m); ar.connect(r); a.connect(m); s.connect(m); m.connect(li); li.connect(post); post.connect(c.destination);
      ctx = c; master = m; amb = a; sfx = s; rev = r; ambRv = ar; resume(); for (const v of V.slice()) upd(v);
    } catch (e) { ctx = null; if (c && c.close) safe(() => quiet(c.close())); }
  }
  /* gema: lab = beton panjang agak logam, hutan = pendek, gelap, renggang */
  function impulse(c) {
    const lab = theme === 'raptor', sr = c.sampleRate, n = sr * (lab ? 1.5 : 1) | 0, b = c.createBuffer(2, n, sr), k0 = lab ? .55 : .3;
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch), R = RNG(51 + ch * 13); let s = 0, e = 0;
      for (let i = 0; i < n; i++) { const t = i / n, k = k0 * Math.exp(-3.2 * t) + .02; s += ((R() * 2 - 1) - s) * k; d[i] = s * Math.exp(-(lab ? 6 : 7) * t) * Math.min(1, i / (sr * .006)) * (1 - t); }
      for (let i = 0; i < (lab ? 9 : 5); i++) d[sr * (lab ? rr(R, .008, .09) : rr(R, .05, .3)) | 0] += (R() < .5 ? -1 : 1) * rr(R, .3, .7) * (lab ? 1 : .5);
      for (let i = 0; i < n; i++) e += d[i] * d[i]; const g = .42 / Math.sqrt(e); for (let i = 0; i < n; i++) d[i] *= g;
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
    v.lv = v.vol * v.def.g * (1 - .35 * v.muf); v.score = v.lv * v.at * (1 + v.def.pr) + (v.loop ? .15 : 0);
  }
  const cut = (v) => 10500 * Math.exp(-3.5 * v.muf) / (1 + v.d / 90);
  function pan3(n, p) { if (n.positionX) { n.positionX.value = p[0]; n.positionY.value = p[1]; n.positionZ.value = p[2]; } else n.setPosition(p[0], p[1], p[2]); }
  function real(v) { // bangun node untuk satu suara
    const b = abuf(v.name, v.vi); if (!b) return false; const c = ctx, t = now() + v.delay, s = v.src = c.createBufferSource(); s.buffer = b; s.playbackRate.value = v.rate; s.loop = v.loop;
    const g = v.gn = c.createGain(), bus = v.def.amb ? amb : sfx; let o = s; v.fl = null; v.pn = null; v.sn = null;
    if (v.pos || v.muf > 0 || v.loop) { const f = v.fl = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .5; f.frequency.value = v.fc = cut(v); o.connect(f); o = f; }
    o.connect(g); v.gv = v.lv * v.at; if (v.loop) { g.gain.value = 0; to(g.gain, v.gv, .06); } else g.gain.value = v.gv;
    if (v.pos) { const p = v.pn = c.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'linear'; p.rolloffFactor = 0; pan3(p, v.pos); g.connect(p); p.connect(bus); } else g.connect(bus);
    if (v.rv > .01) { const q = v.sn = c.createGain(); q.gain.value = sendG(v); g.connect(q); q.connect(v.def.amb ? ambRv : rev); }
    s.onended = () => { drop(v, s); }; if (v.loop) s.start(t, Math.random() * b.duration); else s.start(t); v.delay = 0; v.on = true; return true;
  }
  const sendG = (v) => v.rv * Math.min(3, 1 / Math.sqrt(Math.max(v.at, .05))) * (1 + v.muf * .6); // makin jauh makin basah
  function drop(v, s) { if (v.src !== s) return; cutN(v); if (!v.loop) { v.dead = true; V = V.filter(q => q !== v); } }
  function cutN(v) { for (const k of ['src', 'fl', 'gn', 'pn', 'sn']) if (v[k]) { safe(() => v[k].disconnect()); v[k] = null; } v.on = false; }
  function hush(v, fade) { // pudarkan lalu lepaskan node
    if (!v.on) return; const t = now(), n = { src: v.src, fl: v.fl, gn: v.gn, pn: v.pn, sn: v.sn }; v.src = v.fl = v.gn = v.pn = v.sn = null; v.on = false; n.src.onended = () => cutN(n);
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
        if (v.dead || !p) return; if (p.vol !== undefined) v.vol = +p.vol || 0; if (p.muffle !== undefined) { v.muf = clamp(p.muffle, 0, 1); if (v.on && !v.fl && v.muf > 0) { const f = v.fl = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .5; f.frequency.value = v.fc = cut(v); v.src.disconnect(); v.src.connect(f); f.connect(v.gn); } }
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
  function suspend() { if (ctx) safe(() => quiet(ctx.suspend())); }
  function resume() { if (ctx) safe(() => { if (ctx.state !== 'running') quiet(ctx.resume()); }); }

  function thud(t, g, r) { const b = abuf('_lub', 0); if (!b) return; const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = b; s.playbackRate.value = r; a.gain.value = g; s.connect(a); a.connect(sfx); s.onended = () => { s.disconnect(); a.disconnect(); }; s.start(t); }
  function heart(bpm, v) {
    if (!ctx || ctx.state === 'suspended') return; if (!(v > .005)) { hb = 0; return; }
    safe(() => { const t = now(), T = 60 / clamp(bpm || 60, 30, 220); if (hb < t - .3) hb = t + .02; if (hb > t + T + .12) hb = t + T; if (hb < t + .1) { const at = Math.max(t, hb); thud(at, v * .55, 1 + (Math.random() - .5) * .03); thud(at + Math.min(.31, T * .36), v * .34, 1.18); hb = at + T; } });
  }
  function tension(x) {
    x = clamp(+x || 0, 0, 1); if (!ctx) return; if (!tn && x < .01) return;
    safe(() => {
      if (!tn) { const L = {}; for (const k of ['_tlow', '_tmid', '_thigh']) { const b = abuf(k, 0); if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(amb); s.start(0, Math.random() * b.duration); L[k] = { s, g }; } tn = L; tx = -1; }
      if (Math.abs(x - tx) < .006 && !(x === 0 && tx !== 0) && !(x === 1 && tx !== 1)) return; const tc = x > tx ? .7 : 1.6; tx = x;
      to(tn._tlow.g.gain, .2 * smooth(0, .4, x), tc); to(tn._tmid.g.gain, .17 * smooth(.28, .75, x), tc); to(tn._thigh.g.gain, .2 * smooth(.6, 1, x), tc); to(tn._tmid.s.playbackRate, 1 + .09 * x, tc); to(tn._thigh.s.playbackRate, .94 + .12 * x, tc);
    });
  }
  return { jobs, init, listener, play, loop, volume, duck, suspend, resume, heart, tension, _data: DATA, _def: DEF, _stat: () => ({ ctx, voices: V.length, active: active() }) };
})();
