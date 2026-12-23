'use strict';
/* Semua bunyi disintesis langsung di browser. Tidak ada berkas audio. */
const Snd = (() => {
  let c, master, comp, rev, wet, dry, amb, far, nb, vol = 0.8, hrtf = true, lx = 1e9, lz = 0, ly = 0, bis = null, telp = null; const buang = [];
  const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  function init() {
    if (c) { c.resume(); return; }
    c = new (window.AudioContext || window.webkitAudioContext)();
    master = c.createGain(); master.gain.value = vol;
    /* pembatas: kompresor lalu pemotong halus, supaya puncak tidak pernah melewati 0,9 */
    comp = c.createDynamicsCompressor(); comp.threshold.value = -9; comp.knee.value = 8; comp.ratio.value = 12; comp.attack.value = 0.002; comp.release.value = 0.18;
    const cap = c.createWaveShaper(), cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = (i - 512) / 512 * 1.6; cv[i] = 0.9 * Math.tanh(x); } cap.curve = cv; const pre = c.createGain(); pre.gain.value = 0.62;
    master.connect(comp); comp.connect(pre); pre.connect(cap); cap.connect(c.destination);
    dry = c.createGain(); dry.gain.value = 1.7; dry.connect(master); amb = c.createGain(); amb.gain.value = 0.62; amb.connect(master);
    /* ruang: kabin baja berdenging pendek; kampung terbuka hanya memantul jauh */
    const baja = GAME.ruang === 'baja'; rev = c.createConvolver(); wet = c.createGain(); wet.gain.value = baja ? 1.0 : 0.8; rev.connect(wet); wet.connect(master);
    const sr = c.sampleRate, len = sr * (baja ? 1.1 : 1.5) | 0, ir = c.createBuffer(2, len, sr), modes = [182, 263, 417, 611, 769, 1130, 1580];
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k); let l = 0;
      for (let i = 0; i < len; i++) { const t = i / sr, w = Math.random() * 2 - 1; if (baja) { l += (w - l) * 0.6; d[i] = l * Math.exp(-t * 7) * 0.8; } else { l += (w - l) * 0.3; d[i] = l * Math.exp(-t * 3.4) * 0.34 * Math.min(1, t * 12); } }
      if (baja) modes.forEach((f, m) => { const g = 0.05 / (1 + m * 0.35), q = f * (1 + k * 0.004); for (let i = 0; i < len; i++) d[i] += Math.sin(i / sr * 6.2832 * q) * g * Math.exp(-i / sr * (3 + m)); });
      else [0.11, 0.19, 0.31, 0.47].forEach((t, m) => { const o = (t + k * 0.013) * sr | 0; let q = 0; for (let i = 0; i < 900; i++) { q += (Math.random() * 2 - 1 - q) * 0.35; d[o + i] += q * (1 - i / 900) * (0.9 - m * 0.18); } });
    }
    rev.buffer = ir;
    /* lorong: gema panjang murah dari dua jalur tunda */
    far = c.createGain(); const da = c.createDelay(1), db = c.createDelay(1), fa = c.createBiquadFilter(), fb = c.createBiquadFilter(), ga = c.createGain(), gb = c.createGain(), pa = c.createStereoPanner ? c.createStereoPanner() : c.createGain(), pb = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
    da.delayTime.value = baja ? 0.23 : 0.36; db.delayTime.value = baja ? 0.37 : 0.52; fa.type = fb.type = 'lowpass'; fa.frequency.value = baja ? 850 : 1500; fb.frequency.value = baja ? 600 : 1000; ga.gain.value = gb.gain.value = baja ? 0.62 : 0.3; if (pa.pan) { pa.pan.value = -0.7; pb.pan.value = 0.7; }
    far.connect(da); da.connect(fa); fa.connect(ga); ga.connect(db); db.connect(fb); fb.connect(gb); gb.connect(da); fa.connect(pa); fb.connect(pb); pa.connect(master); pb.connect(master);
    nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const now = () => c.currentTime;
  /* bersih-bersih memakai jam bunyi, jadi ikut berhenti saat jeda */
  const nanti = (s, f) => buang.push([now() + s, f]);
  setInterval(() => { if (!c || !buang.length) return; const n = now(); for (let i = buang.length - 1; i >= 0; i--) if (buang[i][0] <= n) buang.splice(i, 1)[0][1](); }, 500);
  /* kirim perubahan hanya bila berarti; antrean lama dibuang agar tidak menumpuk */
  function glide(p, v, t) { if (p._v !== undefined && Math.abs(p._v - v) <= Math.max(0.004, Math.abs(p._v) * 0.02) && !(v === 0 && p._v !== 0)) return; p._v = v; const n = now(); if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(n); else { const q = p.value; p.cancelScheduledValues(n); p.setValueAtTime(q, n); } p.setTargetAtTime(v, n, t); }
  function setVol(v) { vol = v; if (c) master.gain.setTargetAtTime(v, now(), 0.05); }
  function out(node, send = 0.4) { node.connect(dry); if (send) { const g = c.createGain(); g.gain.value = send; node.connect(g); g.connect(rev); } return node; }
  /* latar menyingkir sebentar supaya bunyi penting berdiri sendiri */
  function duck(k = 0.8, hold = 0.6) { if (!c) return; const n = now(), g = amb.gain; g.cancelScheduledValues(n); g.setTargetAtTime(0.62 * (1 - k), n, 0.03); g.setTargetAtTime(0.62, n + hold, 0.9); }
  /* sumber bunyi di dunia; .muffle(0..1) meredam di balik tembok */
  function at(x, y, z, o = {}) {
    const inp = c.createGain(), lp = c.createBiquadFilter(), p = c.createPanner();
    lp.type = 'lowpass'; lp.frequency.value = 18000;
    p.panningModel = hrtf && o.hrtf !== false ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 1.2; p.rolloffFactor = o.roll || 1.1;
    inp.gain.value = o.g ?? 1; inp.connect(lp); lp.connect(p); if (o.muf) lp.frequency.value = 18000 * Math.pow(0.03, o.muf); out(p, (o.send ?? 0.45) * (lx < 1e8 ? Math.min(1.5, 0.75 + Math.hypot(x - lx, z - lz) * 0.03) : 1)); if (o.far) { const g = c.createGain(); g.gain.value = o.far; lp.connect(g); g.connect(far); }
    const s = {
      in: inp, move(X, Y, Z) { if (s.X !== undefined && Math.abs(s.X - X) + Math.abs(s.Z - Z) < 0.03) return; s.X = X; s.Z = Z; if (p.positionX) { p.positionX.value = X; p.positionY.value = Y; p.positionZ.value = Z; } else p.setPosition(X, Y, Z); },
      muffle(k) { glide(lp.frequency, 18000 * Math.pow(0.03, k), 0.12); },
      gain(v) { glide(inp.gain, v, 0.1); }, kill() { inp.disconnect(); lp.disconnect(); p.disconnect(); }
    };
    s.move(x, y, z); return s;
  }
  function once(x, y, z, o, life = 4) { const s = at(x, y, z, o); nanti(life + 0.3, () => s.kill()); return s.in; }
  function listen(cam) {
    if (!c || (Math.abs(cam.x - lx) + Math.abs(cam.z - lz) + Math.abs(cam.yaw - ly) < 0.012)) return; lx = cam.x; lz = cam.z; ly = cam.yaw; const l = c.listener, fx = Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    if (l.positionX) { l.positionX.value = cam.x; l.positionY.value = cam.y; l.positionZ.value = cam.z; l.forwardX.value = fx; l.forwardY.value = 0; l.forwardZ.value = fz; l.upY.value = 1; l.upX.value = 0; l.upZ.value = 0; }
    else { l.setPosition(cam.x, cam.y, cam.z); l.setOrientation(fx, 0, fz, 0, 1, 0); }
  }
  const bus = () => bis || (bis = out(c.createGain(), 0.35));
  function noise(o) {
    const t = now() + (o.t || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = nb; s.loop = true; s.playbackRate.value = o.rate || 1; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 800, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.d); f.Q.value = o.q || 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g || 0.3, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(f); f.connect(g); g.connect(o.to || bus()); s.start(t, Math.random()); s.stop(t + o.d + 0.05);
  }
  function tone(o) {
    const t = now() + (o.t || 0), s = c.createOscillator(), g = c.createGain(); s.type = o.type || 'sine';
    s.frequency.setValueAtTime(o.f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g || 0.2, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(g); g.connect(o.to || bus()); s.start(t); s.stop(t + o.d + 0.05);
  }
  /* lapisan suasana terus-menerus */
  function loop(kind, to) {
    const g = c.createGain(); g.gain.value = 0; g.connect(to || amb); const nodes = []; let rate = null;
    const osc = (type, f, gg, dest = g) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f; a.gain.value = gg; o.connect(a); a.connect(dest); o.start(); nodes.push(o); return [o, a]; };
    const ns = (type, f, q, gg, dest = g) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.value = gg; s.connect(b); b.connect(a); a.connect(dest); s.start(0, Math.random() * 2); nodes.push(s); return [b, a]; };
    if (kind === 'drone') {
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300; f.Q.value = 3; f.connect(g); osc('sawtooth', 55, 0.09, f); osc('sawtooth', 58.4, 0.09, f); osc('sawtooth', 82.1, 0.05, f); osc('sine', 41, 0.16); const [b] = ns('lowpass', 210, 1, 0.42);
      const l3 = c.createOscillator(), g3 = c.createGain(); l3.frequency.value = 0.045; g3.gain.value = 150; l3.connect(g3); g3.connect(f.frequency); l3.start(); nodes.push(l3);
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.07; lg.gain.value = 60; l.connect(lg); lg.connect(b.frequency); l.start(); nodes.push(l);
    } else if (kind === 'hum') { osc('triangle', 50, 0.16); osc('sine', 100, 0.09); osc('sine', 200, 0.03); }
    else if (kind === 'wind') { const [b] = ns('bandpass', 380, 1.2, 0.35); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.11; lg.gain.value = 200; l.connect(lg); lg.connect(b.frequency); l.start(); nodes.push(l); }
    else if (kind === 'fear') { osc('sawtooth', 311, 0.013); osc('sawtooth', 329, 0.013); osc('sine', 73, 0.3); osc('triangle', 147, 0.05); const l = c.createOscillator(), lg = c.createGain(), a = c.createGain(); a.gain.value = 0.5; const [, x] = osc('sawtooth', 620, 0.009, a); a.connect(g); l.frequency.value = 68; lg.gain.value = 0.5; l.connect(lg); lg.connect(a.gain); l.start(); nodes.push(l); }
    else if (kind === 'breath') { const [, a] = ns('bandpass', 700, 1.4, 0.24); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.42; lg.gain.value = 0.24; l.connect(lg); lg.connect(a.gain); l.start(); nodes.push(l); }
    else if (kind === 'rel') { /* roda di rel: gemuruh, ketukan sambungan, dan denging */
      const [b, a] = ns('lowpass', 170, 1.2, 0.8), [b2, a2] = ns('bandpass', 420, 2.5, 0.16), [, a3] = ns('bandpass', 2300, 9, 0.02), l = c.createOscillator(), lg = c.createGain(); l.type = 'triangle'; l.frequency.value = 1; lg.gain.value = 0.35; l.connect(lg); lg.connect(a.gain); lg.connect(a2.gain); l.start(); nodes.push(l);
      rate = v => { glide(l.frequency, 0.6 + v * 0.9, 0.2); glide(b.frequency, 110 + v * 32, 0.3); glide(b2.frequency, 300 + v * 60, 0.3); glide(a3.gain, 0.006 + v * 0.007, 0.3); };
    }
    else if (kind === 'lorong') { for (const [f, q, a, h] of [[92, 14, 1.5, 0.05], [147, 18, 1.1, 0.083], [233, 22, 0.7, 0.037]]) { const [b, g2] = ns('bandpass', f, q, a), l = c.createOscillator(), lg = c.createGain(), l2 = c.createOscillator(), lh = c.createGain(); l.frequency.value = h; lg.gain.value = a * 0.8; l.connect(lg); lg.connect(g2.gain); l2.frequency.value = h * 1.7; lh.gain.value = f * 0.05; l2.connect(lh); lh.connect(b.frequency); l.start(); l2.start(); nodes.push(l, l2); } }
    else if (kind === 'badan') { /* tubuh panjang di atas baja: sisik lebar, gesek logam, tarikan pelan */
      const [, a] = ns('bandpass', 320, 1.5, 0.5), [, a2] = ns('bandpass', 1900, 6, 0.07), l = c.createOscillator(), lg = c.createGain(), l2 = c.createGain(); l.frequency.value = 0.7; lg.gain.value = 0.38; l2.gain.value = 0.05; l.connect(lg); lg.connect(a.gain); l.connect(l2); l2.connect(a2.gain); l.start(); nodes.push(l); rate = v => glide(l.frequency, v, 0.3);
    }
    else if (kind === 'hiss') { ns('highpass', 2600, 0.7, 0.05); ns('bandpass', 900, 1, 0.05); }
    return { set(v, t = 0.6) { glide(g.gain, v, t); }, rate(v) { if (rate) rate(v); }, stop() { g.gain.setTargetAtTime(0, now(), 0.1); setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch (e) { } }); g.disconnect(); }, 600); } };
  }
  /* jangkrik mengelilingi pendengar dari enam arah. hole(arah) membungkam satu arah: di sana ada yang lewat */
  function serangga(jenis) {
    const g = c.createGain(); g.gain.value = 0; g.connect(amb); const sr = c.sampleRate, k6 = [], bufs = [5, 7, 9].map((s, q) => {
      const b = c.createBuffer(1, sr * s | 0, sr), d = b.getChannelData(0); let t = R(0, 0.4);
      if (jenis === 'katak') while (t < s - 0.6) { const f = [290, 410, 335][q] * R(0.95, 1.05), n = 3 + Math.random() * 5 | 0; for (let i = 0; i < n; i++) { const o = (t + i * 0.13) * sr | 0, L = 0.075 * sr | 0; for (let m = 0; m < L; m++) { const u = m / L, x = m / sr * 6.2832 * f * (1 + 0.06 * Math.sin(u * 3)); d[o + m] += (Math.sin(x) + 0.6 * Math.sin(x * 2) + 0.35 * Math.sin(x * 3)) * Math.sin(u * 3.1416) * (0.6 + 0.4 * Math.sin(m / sr * 6.2832 * 62)) * 0.08; } } t += n * 0.13 + R(0.5, 1.8); }
      else { const f = [4300, 4720, 3920][q]; while (t < s - 0.3) { const n = 3 + (Math.random() * 3 | 0), v = R(0.7, 1); for (let i = 0; i < n; i++) { const o = (t + i * 0.03) * sr | 0, L = 0.017 * sr | 0; for (let m = 0; m < L; m++) d[o + m] += Math.sin(m / sr * 6.2832 * f) * Math.pow(Math.sin(m / L * 3.1416), 2) * 0.08 * v; } t += n * 0.03 + R(0.16, 0.5); } }
      return b; });
    const N = jenis === 'katak' ? 3 : 6; for (let i = 0; i < N; i++) { const s = c.createBufferSource(), a = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); s.buffer = bufs[i % 3]; s.loop = true; s.playbackRate.value = 0.97 + i * 0.013; s.connect(a); a.connect(p); p.connect(g); s.start(0, i * 0.8); k6.push({ a, p, r: i * 6.2832 / N }); }
    /* yaw = arah hadap; arah = sudut dunia sumber sunyi (atau null); fokus = arah asal kalau bunyinya punya tempat */
    return { set(v, t = 0.6) { glide(g.gain, v, t); }, hole(yaw, arah, fokus) { for (const q of k6) { const w = fokus !== undefined ? fokus + (q.r - 2.1) * 0.12 : q.r, rel = w - yaw; if (q.p.pan) glide(q.p.pan, Math.sin(rel) * 0.85, 0.06); const e = arah === null ? 9 : Math.abs(Math.atan2(Math.sin(w - arah), Math.cos(w - arah))); glide(q.a.gain, (e < 0.95 ? 0 : e < 1.5 ? 0.35 : 1) * (Math.cos(rel) < -0.3 ? 0.72 : 1), 0.12); } } };
  }
  /* bilah logam bernada pelog; dua bilah nyaris sama supaya berombak */
  const PELOG = [175, 187.6, 204.5, 239.1, 257.7, 275.4, 303, 345];
  function saron(n, to, g = 0.3, t = 0) { const f = PELOG[n] * 2; for (const [m, k, d] of [[1, 1, 1.5], [1.009, 0.6, 1.3], [2.76, 0.32, 0.6], [5.4, 0.13, 0.22]]) tone({ f: f * m, d, g: g * k, t, to }); }
  /* saluran telepon tua: sempit, pecah, menekan suara sampai seperti di dalam kaleng */
  function kawat(to) { const a = c.createBiquadFilter(), w = c.createWaveShaper(), b = c.createBiquadFilter(), p = c.createBiquadFilter(), g = c.createGain(); a.type = 'highpass'; a.frequency.value = 380; if (!telp) { telp = new Float32Array(257); for (let i = 0; i < 257; i++) telp[i] = Math.tanh((i - 128) / 128 * 3.2) * 0.8; } w.curve = telp; b.type = 'lowpass'; b.frequency.value = 2900; p.type = 'peaking'; p.frequency.value = 1400; p.gain.value = 6; g.gain.value = 0.62; a.connect(w); w.connect(b); b.connect(p); p.connect(g); g.connect(to || bus()); return a; }
  /* suara manusia semu: satu pita suara melewati tiga rongga yang bergeser mengikuti huruf.
     Konsonan ikut dibunyikan (letupan, desis, dengung), jadi irama katanya terasa walau tidak jelas. */
  const FM = { a: [780, 1300, 2600], i: [300, 2250, 3000], u: [330, 820, 2300], e: [500, 1800, 2550], o: [480, 930, 2400] };
  const KS = { t: [3600, 0.03], d: [2600, 0.02], k: [1900, 0.035], g: [1500, 0.025], p: [800, 0.03], b: [500, 0.025], c: [3900, 0.06], j: [3000, 0.05], s: [5600, 0.1], h: [1300, 0.07], f: [4600, 0.07] }, NG = { m: 1, n: 1, l: 1, r: 1, y: 1, w: 1 };
  function voice(text, pitch, to, o = {}) {
    const step = o.step || 0.15, z = o.size || 1, G = (o.g || 0.5) * (o.whisper ? 1.5 : 1.25), T0 = now() + (o.t || 0) + 0.01, max = o.max || 40, N = (text.match(/[aiueo]/gi) || ['a']).length, n = Math.min(max, N); to = to || bus();
    const s = c.createOscillator(), vg = c.createGain(), br = c.createBufferSource(), bg = c.createGain(), e = c.createGain(), kf = c.createBiquadFilter(), kg = c.createGain(), vb = c.createOscillator(), vh = c.createGain(), jt = c.createBufferSource(), jl = c.createBiquadFilter(), jg = c.createGain();
    /* getar tak beraturan pada pita suara: tanpa ini terdengar seperti mesin */ jt.buffer = nb; jt.loop = true; jl.type = 'lowpass'; jl.frequency.value = 11; jg.gain.value = pitch * 0.55; jt.connect(jl); jl.connect(jg); jg.connect(s.frequency);
    s.type = 'sawtooth'; br.buffer = nb; br.loop = true; bg.gain.value = (o.breath ?? 0.08) * (o.whisper ? 1.3 : 0.8); vg.gain.value = o.whisper ? 0 : 1; e.gain.setValueAtTime(0, T0); vb.frequency.value = 5.3; vh.gain.value = pitch * 0.014; vb.connect(vh); vh.connect(s.frequency);
    s.connect(vg); br.connect(bg); const F = [0, 1, 2].map(q => { const b = c.createBiquadFilter(), a = c.createGain(); b.type = 'bandpass'; b.Q.value = [6, 9, 10][q]; a.gain.value = [1.5, 1.1, 0.5][q]; vg.connect(b); bg.connect(b); b.connect(a); a.connect(e); return b.frequency; }); e.connect(to);
    kf.type = 'bandpass'; kf.Q.value = 1.4; kg.gain.setValueAtTime(0, T0); br.connect(kf); kf.connect(kg); kg.connect(to);
    let t = T0, i = 0, lv = 0; const lvl = (v, at) => { e.gain.linearRampToValueAtTime(v, at); lv = v; }; s.frequency.setValueAtTime(pitch, T0);
    for (const ch of text.toLowerCase()) {
      if (i >= n) break;
      if (FM[ch]) { const last = i === n - 1, d = step * (last ? 2.1 : R(0.75, 1.15)), p = pitch * (1 + 0.11 * Math.sin(i * 1.7) - 0.15 * i / n) * R(0.98, 1.02); F.forEach((f, q) => f.setTargetAtTime(FM[ch][q] * z, t, 0.022)); s.frequency.linearRampToValueAtTime(p, t + d * 0.35); s.frequency.linearRampToValueAtTime(p * (last ? (o.fall || 0.93) : 0.985), t + d); lvl(G * R(0.85, 1), t + Math.min(0.04, d * 0.3)); lvl(G * 0.7, t + d * 0.75); if (last) lvl(0, t + d); t += d * 0.8; i++; }
      else if (KS[ch]) { const [f, d] = KS[ch]; lvl(G * 0.04, t + 0.018); kf.frequency.setValueAtTime(f * Math.sqrt(z), t + 0.018); kg.gain.setValueAtTime(0, t + 0.018); kg.gain.linearRampToValueAtTime(G * (d > 0.05 ? 0.3 : 0.55), t + 0.024); kg.gain.linearRampToValueAtTime(0, t + 0.02 + d); t += 0.02 + d * 0.8; }
      else if (NG[ch]) { F[0].setTargetAtTime(260 * z, t, 0.012); lvl(G * (ch === 'r' ? 0.2 : 0.42), t + 0.025); t += 0.045; }
      else if (/[.,?!…]/.test(ch)) { lvl(0, t + 0.05); t += ch === ',' ? 0.16 : 0.28; } else if (ch === ' ' && lv) { lvl(G * 0.3, t + 0.02); t += 0.025; }
    }
    lvl(0, t + step); const end = t + step + 0.1; for (const q of [s, br, vb, jt]) { q.start(T0, ...(q.buffer ? [Math.random() * 1.9] : [])); q.stop(end); } return end - T0;
  }
  const fx = {
    step(run, wood) { noise({ f: wood ? 260 : 420, q: 0.9, d: 0.11, g: run ? 0.34 : 0.15 }); noise({ f: 1800, d: 0.04, g: run ? 0.07 : 0.03 }); tone({ f: 88, f2: 52, d: 0.09, g: run ? 0.22 : 0.09 }); },
    click() { noise({ f: 3200, q: 2, d: 0.03, g: 0.22 }); noise({ f: 1700, q: 2, d: 0.03, g: 0.16, t: 0.045 }); },
    door(to) { for (let i = 0; i < 9; i++) tone({ type: 'sawtooth', f: R(170, 260) + i * 14, f2: R(130, 200), d: 0.13, g: 0.05, t: i * 0.075 + R(0, 0.03), to }); noise({ f: 190, d: 0.35, g: 0.6, t: 0.85, to }); tone({ f: 70, f2: 38, d: 0.3, g: 0.45, t: 0.85, to }); },
    drag(to, g = 0.55) { noise({ type: 'lowpass', f: 900, f2: 340, a: 0.2, d: 0.85, g, to }); noise({ f: 2500, f2: 1300, a: 0.25, d: 0.7, g: g * 0.22, to }); for (let i = 0; i < 3; i++) tone({ f: R(700, 1200), f2: R(300, 500), d: 0.05, g: 0.05, t: 0.5 + R(0, 0.45), to }); },
    knock(to, n = 3, gap = 0.42) { for (let i = 0; i < n; i++) { noise({ f: 210, q: 1.6, d: 0.13, g: 1.1, t: i * gap, to }); tone({ f: 120, f2: 70, d: 0.12, g: 0.5, t: i * gap, to }); } },
    tick(to, back) { noise({ f: back ? 1500 : 2700, q: 5, a: back ? 0.05 : 0.001, d: 0.06, g: 0.4, to }); },
    creak(to) { let f = R(210, 300); for (let i = 0; i < 12; i++) tone({ type: 'sawtooth', f: f + Math.sin(i / 2) * 40, d: 0.05, g: 0.09, t: i * 0.05, to }); },
    heart(g = 0.5) { tone({ f: 62, f2: 36, d: 0.16, g }); tone({ f: 54, f2: 32, d: 0.2, g: g * 0.75, t: 0.2 }); },
    whistle(to) { [780, 930, 880, 700].forEach((f, i) => tone({ f, f2: f * 0.97, d: 0.55, a: 0.08, g: 0.16, t: i * 0.5, to })); },
    /* gugus nada yang akarnya berganti, jadi dua kejutan tidak pernah berbunyi sama */
    sting(k = 1) {
      duck(0.9, 0.9); const r = pick([92, 98, 104, 110]), b = bus(), f = c.createBiquadFilter(), t = now(); f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(420, t + 1.5); const g = c.createGain(); g.gain.value = 1.9; f.connect(g); g.connect(b);
      for (const m of [1, 1.06, 2.97, 3.18, 5.65, 6.02]) tone({ type: 'sawtooth', f: r * m * 1.03, f2: r * m * R(0.94, 1), d: 1.9, g: 0.26 * k, to: f }); noise({ f: 3400, f2: 500, q: 0.6, d: 0.5, g: 0.9 * k, to: b }); tone({ f: 120, f2: 34, d: 0.9, g: 0.9 * k, to: b });
    },
    drop() { tone({ f: 110, f2: 27, d: 2.2, g: 0.5 }); },
    /* jeritan: dua pita suara yang pecah, didorong lewat rongga mulut */
    scream(k = 1, p0) {
      duck(0.95, 1.1); const t = now(), b = bus(), am = c.createGain(), l = c.createOscillator(), lg = c.createGain(), p = p0 ? p0 * R(0.94, 1.06) : R(480, 620), up = R(1.25, 1.6), d = 1.5; am.gain.value = 0.6; l.frequency.setValueAtTime(R(55, 78), t); l.frequency.linearRampToValueAtTime(38, t + d); lg.gain.value = 0.45; l.connect(lg); lg.connect(am.gain); am.connect(b); l.start(t); l.stop(t + d);
      const e = c.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(1.7 * k, t + 0.03); e.gain.setValueAtTime(1.5 * k, t + 0.55); e.gain.exponentialRampToValueAtTime(0.0001, t + d); e.connect(am);
      const F = [[950, 3, 1.3], [1750, 4, 1.2], [3100, 4, 0.9]].map(([f, q, g]) => { const x = c.createBiquadFilter(), a = c.createGain(); x.type = 'bandpass'; x.frequency.setValueAtTime(f, t); x.frequency.linearRampToValueAtTime(f * 0.72, t + d); x.Q.value = q; a.gain.value = g; x.connect(a); a.connect(e); return x; });
      for (const m of [1, 1.034, 1.52]) { const s = c.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(p * m * 0.8, t); s.frequency.exponentialRampToValueAtTime(p * m * up, t + 0.14); s.frequency.setTargetAtTime(p * m * 0.6, t + 0.5, 0.5); F.forEach(x => s.connect(x)); s.start(t); s.stop(t + d); }
      noise({ type: 'highpass', f: 2200, a: 0.02, d: 1.1, g: 0.5 * k, to: am }); tone({ f: 88, f2: 30, d: 0.9, g: 0.9 * k, to: b });
    },
    kentongan(to, g = 0.8) { tone({ type: 'triangle', f: 415, f2: 385, d: 0.24, g, to }); tone({ f: 830, d: 0.09, g: g * 0.4, to }); noise({ f: 1200, q: 2, d: 0.05, g: g * 0.6, to }); },
    paper() { for (let i = 0; i < 5; i++) noise({ f: R(2500, 5200), d: 0.08, g: 0.08, t: i * 0.04 }); }
  };
  return { init, now, setVol, at, once, listen, loop, serangga, saron, kawat, PELOG, noise, tone, voice, duck, fx, R, get ready() { return !!c; }, set hrtf(v) { hrtf = v; }, suspend() { c && c.suspend(); }, resume() { c && c.resume(); } };
})();
