'use strict';
/* Semua bunyi disintesis langsung di browser. Tidak ada berkas audio. */
const Snd = (() => {
  /* STUDIO_MASTER_EQ_V1 */
  let ambDuck = null, duckVoiceEnd = 0;
  function duckVoice(dur, delay = 0) {
    if (!c || !ambDuck || !(dur > 0.14)) return;
    const t0 = now() + Math.max(0, delay), tEnd = t0 + Math.min(dur, 12);
    duckVoiceEnd = Math.max(duckVoiceEnd, tEnd);
    const g = ambDuck.gain;
    try {
      if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t0);
      else { g.cancelScheduledValues(t0); g.setValueAtTime(Math.max(0.001, g.value), t0); }
      g.setTargetAtTime(0.62, t0, 0.055);
      g.setTargetAtTime(1.0, duckVoiceEnd, 0.24);
    } catch (e) { }
  }
  let c, master, gate, comp, revSend, revKamar, revTamu, wetKamar, wetTamu, roomKind = 'kamar', dry, amb, ambHp, nb, vol = 0.8, hrtf = true, lx = 1e9, lz = 0, ly = 0;
  let wantPause = false, suspTimer = null;
  const R = (a, b) => a + Math.random() * (b - a);
  function makeIR(sec, damp, pow, gain, taps) {
    const sr = c.sampleRate, len = Math.max(1, sr * sec | 0), ir = c.createBuffer(2, len, sr);
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k); let l = 0;
      for (let i = 0; i < len; i++) {
        l += (Math.random() * 2 - 1 - l) * damp;
        d[i] = l * Math.pow(1 - i / len, pow) * gain;
      }
      for (const [ms, amp] of taps) {
        const idx = Math.min(len - 1, (sr * (ms + k * 1.3) / 1000) | 0);
        d[idx] += amp * (k ? -1 : 1);
      }
    }
    return ir;
  }
  function init() {
    if (c) { resume(); return; }
    try { c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { c = undefined; return; }
    master = c.createGain(); master.gain.value = vol;
    gate = c.createGain(); gate.gain.value = 1;
    comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 16; comp.attack.value = 0.002; comp.release.value = 0.2;
    const cap = c.createGain(); cap.gain.value = 0.85;
    master.connect(gate); const _eqL = c.createBiquadFilter(); _eqL.type = 'lowshelf'; _eqL.frequency.value = 78; _eqL.gain.value = 1.6; const _eqM = c.createBiquadFilter(); _eqM.type = 'peaking'; _eqM.frequency.value = 2750; _eqM.Q.value = 0.9; _eqM.gain.value = 1.5; const _eqH = c.createBiquadFilter(); _eqH.type = 'lowpass'; _eqH.frequency.value = 15800; _eqH.Q.value = 0.55; gate.connect(_eqL); _eqL.connect(_eqM); _eqM.connect(_eqH); _eqH.connect(comp); comp.connect(cap); cap.connect(c.destination);
    dry = c.createGain(); dry.connect(master);
    /* highpass 62 Hz pada jalur suasana agar tidak menggumpal atau pecah di speaker ponsel */
    amb = c.createGain();
    ambHp = c.createBiquadFilter(); ambHp.type = 'highpass'; ambHp.frequency.value = 62; ambHp.Q.value = 0.7;
    ambDuck = c.createGain(); ambDuck.gain.value = 1; amb.connect(ambDuck); ambDuck.connect(ambHp); ambHp.connect(dry);
    /* dua ruang gema sejajar untuk peralihan halus: kamar tidur sempit berbalut selimut ('kamar') vs ruang tamu / teras dingin ('tamu') */
    revSend = c.createGain(); revSend.gain.value = 1;
    revKamar = c.createConvolver();
    const lpK = c.createBiquadFilter(); lpK.type = 'lowpass'; lpK.frequency.value = 1750; lpK.Q.value = 0.65;
    wetKamar = c.createGain();
    revKamar.buffer = makeIR(0.42, 0.28, 4.2, 0.72, [[6, 0.22], [11, -0.16], [17, 0.11]]);
    revSend.connect(revKamar); revKamar.connect(lpK); lpK.connect(wetKamar); wetKamar.connect(master);
    revTamu = c.createConvolver();
    const hpT = c.createBiquadFilter(); hpT.type = 'highpass'; hpT.frequency.value = 180; hpT.Q.value = 0.55;
    const lpT = c.createBiquadFilter(); lpT.type = 'lowpass'; lpT.frequency.value = 4600; lpT.Q.value = 0.55;
    wetTamu = c.createGain();
    revTamu.buffer = makeIR(1.65, 0.50, 2.85, 0.74, [[21, 0.22], [36, -0.18], [56, 0.15], [82, -0.10]]);
    revSend.connect(revTamu); revTamu.connect(hpT); hpT.connect(lpT); lpT.connect(wetTamu); wetTamu.connect(master);
    applyRoom(roomKind, true);
    nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    muatRekaman();
  }
  const now = () => c.currentTime;
  const disc = (...ns) => { for (const n of ns) if (n) try { n.disconnect(); } catch (e) { } };
  /* kirim perubahan hanya bila berarti; antrean lama dibuang agar tidak menumpuk */
  function glide(p, v, t) { if (p._v !== undefined && Math.abs(p._v - v) <= Math.max(0.004, Math.abs(p._v) * 0.02) && !(v === 0 && p._v !== 0)) return; p._v = v; const n = now(); if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(n); else { const q = p.value; p.cancelScheduledValues(n); p.setValueAtTime(q, n); } p.setTargetAtTime(v, n, t); }
  function setVol(v) { vol = v; if (c && master) glide(master.gain, v, 0.04); }
  /* jeda dan lanjut tanpa bunyi klik */
  function suspend() {
    if (!c) return;
    wantPause = true;
    if (suspTimer) { clearTimeout(suspTimer); suspTimer = null; }
    if (gate) {
      const t = now();
      gate.gain.cancelScheduledValues(t);
      gate.gain.setValueAtTime(Math.max(0.0001, gate.gain.value), t);
      gate.gain.linearRampToValueAtTime(0.0001, t + 0.045);
    }
    suspTimer = setTimeout(() => {
      suspTimer = null;
      if (wantPause && c && c.state === 'running') {
        try { c.suspend().catch(() => { }); } catch (e) { }
      }
    }, 55);
  }
  function resume() {
    if (!c) return;
    wantPause = false;
    if (suspTimer) { clearTimeout(suspTimer); suspTimer = null; }
    const naik = () => {
      if (wantPause || !c || !gate) return;
      const t = now();
      gate.gain.cancelScheduledValues(t);
      gate.gain.setValueAtTime(Math.max(0.0001, gate.gain.value), t);
      gate.gain.linearRampToValueAtTime(1, t + 0.055);
    };
    try {
      const p = c.resume();
      if (p && p.then) p.then(naik, () => { }); else naik();
    } catch (e) { naik(); }
  }
  /* peralihan akustik halus: 'kamar' (dekat & kering di balik selimut) vs 'tamu' (gaung dingin ruang tamu / teras) */
  function applyRoom(kind, imm) {
    const k = kind === 'tamu' ? 'tamu' : 'kamar';
    roomKind = k;
    if (!c || !wetKamar || !wetTamu) return;
    const wK = k === 'tamu' ? 0.08 : 0.36;
    const wT = k === 'tamu' ? 0.56 : 0.05;
    if (imm) {
      wetKamar.gain.value = wK; wetKamar.gain._v = wK;
      wetTamu.gain.value = wT; wetTamu.gain._v = wT;
    } else {
      glide(wetKamar.gain, wK, 0.24);
      glide(wetTamu.gain, wT, 0.24);
    }
  }
  function setRoom(kind) {
    const k = kind === 'tamu' ? 'tamu' : 'kamar';
    if (k === roomKind && c) return;
    applyRoom(k, false);
  }
  function out(node, send = 0.4) {
    node.connect(dry);
    let sg = null;
    if (send && revSend) { sg = c.createGain(); sg.gain.value = send; node.connect(sg); sg.connect(revSend); }
    return sg;
  }
  /* sumber bunyi di dunia; .muffle(0..1) meredam di balik tembok */
  function at(x, y, z, o = {}) {
    const inp = c.createGain(), lp = c.createBiquadFilter(), p = c.createPanner();
    lp.type = 'lowpass'; lp.frequency.value = 18000;
    p.panningModel = hrtf && o.hrtf !== false ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 1.2; p.rolloffFactor = o.roll || 1.1;
    inp.gain.value = o.g ?? 1; inp.connect(lp); lp.connect(p);
    const sg = out(p, o.send ?? 0.45);
    const s = {
      in: inp, move(X, Y, Z) { if (s.X !== undefined && Math.abs(s.X - X) + Math.abs(s.Z - Z) < 0.03) return; s.X = X; s.Z = Z; if (p.positionX) { p.positionX.value = X; p.positionY.value = Y; p.positionZ.value = Z; } else p.setPosition(X, Y, Z); },
      muffle(k) { glide(lp.frequency, 18000 * Math.pow(0.03, k), 0.12); },
      gain(v) { glide(inp.gain, v, 0.1); },
      kill() { setTimeout(() => disc(inp, lp, p, sg), 200); }
    };
    s.move(x, y, z); return s;
  }
  function once(x, y, z, o, life = 4) { const s = at(x, y, z, o); setTimeout(() => s.kill(), life * 1000); return s.in; }
  function listen(cam) {
    if (!c || (Math.abs(cam.x - lx) + Math.abs(cam.z - lz) + Math.abs(cam.yaw - ly) < 0.012)) return; lx = cam.x; lz = cam.z; ly = cam.yaw; const l = c.listener, fx = Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    if (l.positionX) { l.positionX.value = cam.x; l.positionY.value = cam.y; l.positionZ.value = cam.z; l.forwardX.value = fx; l.forwardY.value = 0; l.forwardZ.value = fz; l.upY.value = 1; l.upX.value = 0; l.upZ.value = 0; }
    else { l.setPosition(cam.x, cam.y, cam.z); l.setOrientation(fx, 0, fz, 0, 1, 0); }
  }
  function bus(life = 8, send = 0.35) {
    const g = c.createGain();
    const sg = out(g, send);
    const tm = setTimeout(() => disc(g, sg), life * 1000);
    g._kill = () => { clearTimeout(tm); disc(g, sg); };
    return g;
  }
  /* jalur pengeras suara ponsel: bandpass 340–3100 Hz + desis statis tipis */
  function phoneBus(dur = 6, stat = 0.028) {
    const t = now(), inp = c.createGain(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), pk = c.createBiquadFilter(), og = c.createGain();
    hp.type = 'highpass'; hp.frequency.value = 340; hp.Q.value = 0.8;
    lp.type = 'lowpass'; lp.frequency.value = 3100; lp.Q.value = 0.9;
    pk.type = 'peaking'; pk.frequency.value = 1450; pk.Q.value = 1.4; pk.gain.value = 4.5;
    og.gain.value = 0.92;
    inp.connect(hp); hp.connect(lp); lp.connect(pk); pk.connect(og);
    const sg = out(og, 0.22);
    const extra = [];
    if (stat > 0) {
      const s = c.createBufferSource(), bf = c.createBiquadFilter(), bg = c.createGain();
      s.buffer = nb; s.loop = true; bf.type = 'bandpass'; bf.frequency.value = 1850; bf.Q.value = 1.1;
      bg.gain.setValueAtTime(0.0001, t);
      bg.gain.linearRampToValueAtTime(stat, t + 0.08);
      bg.gain.setValueAtTime(stat, t + Math.max(0.15, dur - 0.12));
      bg.gain.linearRampToValueAtTime(0.0001, t + dur + 0.08);
      s.connect(bf); bf.connect(bg); bg.connect(inp);
      s.start(t, Math.random()); s.stop(t + dur + 0.12);
      extra.push(s, bf, bg);
    }
    let dead = false;
    const stop = () => {
      if (dead) return; dead = true;
      clearTimeout(tm);
      try {
        const n = now();
        og.gain.cancelScheduledValues(n);
        og.gain.setValueAtTime(Math.max(0.0001, og.gain.value), n);
        og.gain.linearRampToValueAtTime(0.0001, n + 0.04);
      } catch (e) { }
      setTimeout(() => {
        for (const x of extra) if (x && x.stop) try { x.stop(); } catch (e) { }
        disc(inp, hp, lp, pk, og, sg, ...extra);
      }, 60);
    };
    const tm = setTimeout(stop, (dur + 0.45) * 1000);
    return { in: inp, stop };
  }
  function noise(o) {
    const t = now() + (o.t || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    const ownBus = !o.to, dest = o.to || bus((o.t || 0) + (o.d || 0.2) + 1.8, o.send ?? 0.32);
    s.buffer = nb; s.loop = true; s.playbackRate.value = o.rate || 1;
    f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 800, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + o.d);
    f.Q.value = o.q || 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g || 0.3, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(f); f.connect(g); g.connect(dest);
    s.onended = () => { disc(s, f, g); if (ownBus && dest._kill) setTimeout(dest._kill, 1500); };
    s.start(t, Math.random()); s.stop(t + o.d + 0.05);
    if (o.bag) o.bag.push(s);
    return s;
  }
  function tone(o) {
    const t = now() + (o.t || 0), s = c.createOscillator(), g = c.createGain();
    const ownBus = !o.to, dest = o.to || bus((o.t || 0) + (o.d || 0.2) + 1.8, o.send ?? 0.32);
    s.type = o.type || 'sine';
    s.frequency.setValueAtTime(o.f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + o.d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g || 0.2, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(g); g.connect(dest);
    s.onended = () => { disc(s, g); if (ownBus && dest._kill) setTimeout(dest._kill, 1500); };
    s.start(t); s.stop(t + o.d + 0.05);
    if (o.bag) o.bag.push(s);
    return s;
  }
  /* lapisan suasana terus-menerus */
  function loop(kind, to) {
    const g = c.createGain(); g.gain.value = 0; g.connect(to || amb);
    const srcs = [], all = [g];
    const osc = (type, f, gg, dest = g) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f; a.gain.value = gg; o.connect(a); a.connect(dest); o.start(); srcs.push(o); all.push(o, a); return [o, a]; };
    const ns = (type, f, q, gg, dest = g) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.value = gg; s.connect(b); b.connect(a); a.connect(dest); s.start(); srcs.push(s); all.push(s, b, a); return [b, a]; };
    if (kind === 'crickets') {
      for (const [f, r] of [[4300, 17], [4750, 13], [3900, 21]]) { const [, a] = osc('sine', f, 0); const l = c.createOscillator(), lg = c.createGain(), l2 = c.createOscillator(), g2 = c.createGain(); l.type = 'square'; l.frequency.value = r; lg.gain.value = 0.012; l2.frequency.value = R(0.3, 0.7); g2.gain.value = 0.009; l.connect(lg); lg.connect(a.gain); l2.connect(g2); g2.connect(lg.gain); l.start(); l2.start(); srcs.push(l, l2); all.push(l, lg, l2, g2); }
      ns('bandpass', 5200, 2, 0.012);
    } else if (kind === 'drone') {
      osc('sawtooth', 41, 0.10); osc('sawtooth', 43.4, 0.10); osc('sine', 66, 0.20); const [b] = ns('lowpass', 150, 1, 0.65);
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.07; lg.gain.value = 55; l.connect(lg); lg.connect(b.frequency); l.start(); srcs.push(l); all.push(l, lg);
    } else if (kind === 'room') {
      /* dengung kamar gelap: udara malam sunyi + trafo lampu kecil yang nyaris tak terdengar */
      ns('bandpass', 240, 0.7, 0.12);
      ns('bandpass', 920, 1.3, 0.022);
      osc('sine', 100, 0.018);
      osc('triangle', 150, 0.007);
    } else if (kind === 'hum') { osc('triangle', 50, 0.16); osc('sine', 100, 0.09); osc('sine', 200, 0.03); }
    else if (kind === 'wind') { const [b] = ns('bandpass', 380, 1.2, 0.35); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.11; lg.gain.value = 200; l.connect(lg); lg.connect(b.frequency); l.start(); srcs.push(l); all.push(l, lg); }
    else if (kind === 'fear') { osc('sawtooth', 311, 0.035); osc('sawtooth', 329, 0.035); osc('sawtooth', 466, 0.022); osc('sine', 73, 0.3); const l = c.createOscillator(), lg = c.createGain(), a = c.createGain(); a.gain.value = 0.5; osc('sawtooth', 620, 0.02, a); a.connect(g); l.frequency.value = 68; lg.gain.value = 0.5; l.connect(lg); lg.connect(a.gain); l.start(); srcs.push(l); all.push(l, lg, a); }
    else if (kind === 'breath') { const [, a] = ns('bandpass', 700, 1.4, 0); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.42; lg.gain.value = 0.5; l.connect(lg); lg.connect(a.gain); l.start(); srcs.push(l); all.push(l, lg); }
    else if (kind === 'rain') { ns('highpass', 1900, 0.5, 0.16); ns('bandpass', 700, 0.6, 0.14); ns('lowpass', 240, 0.7, 0.2); }
    else if (kind === 'static') { const [b] = ns('bandpass', 1700, 1.5, 0.12); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.9; lg.gain.value = 700; l.connect(lg); lg.connect(b.frequency); l.start(); srcs.push(l); all.push(l, lg); osc('sine', 1180, 0.006); }
    else if (kind === 'hiss') { ns('highpass', 2600, 0.7, 0.05); ns('bandpass', 900, 1, 0.05); }
    return {
      set(v, t = 0.6) { glide(g.gain, v, t); },
      stop() {
        try { glide(g.gain, 0, 0.1); } catch (e) { }
        setTimeout(() => { srcs.forEach(n => { try { n.stop(); } catch (e) { } }); disc(...all); }, 500);
      }
    };
  }
  /* senyap mendadak: seluruh suasana hilang sekejap, lalu merayap kembali */
  function duck(s = 2) { if (!c || !amb) return; const t = now(), g = amb.gain; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.linearRampToValueAtTime(0.0001, t + 0.12); g.setValueAtTime(0.0001, t + s); g.linearRampToValueAtTime(1, t + s + 2.5); }
  /* musik yang bereaksi pada rasa terancam: gong sumbang, gong terbalik, dan gesekan dawai yang memanjat */
  const SL = [1, 1.148, 1.321, 1.513, 1.743];
  function gong(f, g, rev, to) { if (!c) return; [[1, 1], [2.03, 0.5], [2.74, 0.42], [4.11, 0.2], [5.43, 0.13]].forEach(([k, a]) => tone({ f: f * k * R(0.995, 1.006), f2: f * k * 0.992, a: rev ? 2.4 : 0.006, d: rev ? 2.75 : 5.5 / Math.sqrt(k), g: g * a, to })); }
  function score() {
    let n = 3, u = 6, lv = 0;
    return { tick(dt, k) { if (!c) return;
      lv += (k - lv) * Math.min(1, dt * 1.5); n -= dt; u -= dt;
      if (n < 0) { n = R(7, 15) - lv * 5; const f = 82 * SL[Math.random() * 5 | 0] * (Math.random() < 0.3 ? 2 : 1); gong(f, 0.05 + lv * 0.05, Math.random() < 0.3 + lv * 0.4); if (lv > 0.3) gong(f * 1.06, 0.045 * lv, false); }
      if (u < 0) { u = 2.1; if (lv > 0.25) for (let i = 0; i < 3; i++) { const f = R(180, 240) * (1 + lv) * SL[i]; tone({ type: 'sawtooth', f, f2: f * (1.03 + lv * 0.09), a: 1.1, d: 2.6, g: 0.012 + lv * 0.022 }); } }
    } };
  }
  /* suara manusia semu: huruf vokal pada teks menentukan bentuk bunyinya */
  const FM = { a: [780, 1300, 2600], i: [300, 2250, 3000], u: [330, 820, 2300], e: [500, 1800, 2550], o: [480, 930, 2400] };
  const KS = { t: [3600, 0.03], d: [2600, 0.02], k: [1900, 0.035], g: [1500, 0.025], p: [800, 0.03], b: [500, 0.025], c: [3900, 0.06], j: [3000, 0.05], s: [5600, 0.1], h: [1300, 0.07], f: [4600, 0.07] }, NG = { m: 1, n: 1, l: 1, r: 1, y: 1, w: 1 };
  function voice(text, pitch, to, o = {}) {
    if (!c) return 0.5;
    const step = o.step || 0.15, z = o.size || 1, G = (o.g || 0.5) * (o.whisper ? 1.55 : 1.28), T0 = now() + Math.max(0, o.t || 0) + 0.01, max = o.max || 36;
    const N = (text.match(/[aiueo]/gi) || ['a']).length, n = Math.min(max, N);
    const ownBus = !to, dest = to || bus(Math.max(4, n * step * 1.5 + 2.5), 0.32);
    const s = c.createOscillator(), vg = c.createGain(), br = c.createBufferSource(), bg = c.createGain(), e = c.createGain();
    const kf = c.createBiquadFilter(), kg = c.createGain(), vb = c.createOscillator(), vh = c.createGain();
    const jt = c.createBufferSource(), jl = c.createBiquadFilter(), jg = c.createGain();
    const clean = [s, vg, br, bg, e, kf, kg, vb, vh, jt, jl, jg];
    jt.buffer = nb; jt.loop = true; jl.type = 'lowpass'; jl.frequency.value = 11; jg.gain.value = pitch * 0.55; jt.connect(jl); jl.connect(jg); jg.connect(s.frequency);
    s.type = 'sawtooth'; br.buffer = nb; br.loop = true; bg.gain.value = (o.breath ?? 0.08) * (o.whisper ? 1.35 : 0.85); vg.gain.value = o.whisper ? 0 : 1;
    e.gain.setValueAtTime(0.0001, T0); vb.frequency.value = 5.3; vh.gain.value = pitch * 0.014; vb.connect(vh); vh.connect(s.frequency);
    s.connect(vg); br.connect(bg);
    const F = [0, 1, 2].map(q => {
      const b = c.createBiquadFilter(), a = c.createGain();
      b.type = 'bandpass'; b.Q.value = [6, 9, 10][q]; a.gain.value = [1.5, 1.1, 0.5][q];
      vg.connect(b); bg.connect(b); b.connect(a); a.connect(e); clean.push(b, a);
      return b.frequency;
    });
    e.connect(dest); kf.type = 'bandpass'; kf.Q.value = 1.4; kg.gain.setValueAtTime(0.0001, T0); br.connect(kf); kf.connect(kg); kg.connect(dest);
    let t = T0, i = 0, lv = 0; const lvl = (v, at) => { e.gain.linearRampToValueAtTime(Math.max(0.0001, v), at); lv = v; };
    s.frequency.setValueAtTime(Math.max(25, pitch), T0);
    for (const ch of text.toLowerCase()) {
      if (i >= n) break;
      if (FM[ch]) {
        const last = i === n - 1, d = step * (last ? 2.1 : R(0.75, 1.15)), p = Math.max(25, pitch * (1 + 0.11 * Math.sin(i * 1.7) - 0.15 * i / n) * R(0.98, 1.02));
        F.forEach((f, q) => f.setTargetAtTime(FM[ch][q] * z, t, 0.022));
        s.frequency.linearRampToValueAtTime(p, t + d * 0.35);
        s.frequency.linearRampToValueAtTime(Math.max(25, p * (last ? (o.fall || 0.93) : 0.985)), t + d);
        lvl(G * R(0.85, 1), t + Math.min(0.04, d * 0.3)); lvl(G * 0.7, t + d * 0.75); if (last) lvl(0, t + d);
        t += d * 0.8; i++;
      } else if (KS[ch]) {
        const [f, d] = KS[ch]; lvl(G * 0.04, t + 0.018); kf.frequency.setValueAtTime(f * Math.sqrt(z), t + 0.018);
        kg.gain.setValueAtTime(0.0001, t + 0.018); kg.gain.linearRampToValueAtTime(G * (d > 0.05 ? 0.3 : 0.55), t + 0.024); kg.gain.linearRampToValueAtTime(0.0001, t + 0.02 + d);
        t += 0.02 + d * 0.8;
      } else if (NG[ch]) { F[0].setTargetAtTime(260 * z, t, 0.012); lvl(G * (ch === 'r' ? 0.2 : 0.42), t + 0.025); t += 0.045; }
      else if (/[.,?!…]/.test(ch)) { lvl(0, t + 0.05); t += ch === ',' ? 0.16 : 0.28; }
      else if (ch === ' ' && lv) { lvl(G * 0.3, t + 0.02); t += 0.025; }
    }
    lvl(0, t + step); const end = t + step + 0.1;
    s.onended = () => clean.forEach(nd => { try { nd.disconnect(); } catch (x) { } });
    for (const q of [s, br, vb, jt]) { q.start(T0, ...(q.buffer ? [Math.random() * 1.9] : [])); q.stop(end); }
    if (o.bag) o.bag.push(s, br, vb, jt);
    const dur = end - T0;
    
    if (ownBus && dest._kill) setTimeout(dest._kill, (dur + (o.t || 0) + 1.8) * 1000);
    return dur;
  }
  const larik = {};
  function rakit(k, len, f) { if (!larik[k]) { const r = 22050, b = c.createBuffer(1, len * r | 0, r), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = f(i / r); larik[k] = b; } return larik[k]; }
  function putar(b, o = {}) {
    if (!b) return null; const t = now() + (o.t || 0), s = c.createBufferSource(), g = c.createGain(); let z = g, sg = null; s.buffer = b; s.playbackRate.value = o.rate || 1; g.gain.value = o.g ?? .3; s.connect(g);
    if (o.pan && c.createStereoPanner) { z = c.createStereoPanner(); z.pan.value = o.pan; g.connect(z); } if (o.to) z.connect(o.to); else sg = out(z, o.send ?? .35); s.start(t); s.onended = () => disc(s, g, z, sg);
    return { redam(d = 0) { g.gain.setTargetAtTime(.0001, now() + d, .035); } };
  }
  const fx = {
    step(run, wood) { noise({ f: wood ? 260 : 420, q: 0.9, d: 0.11, g: run ? 0.34 : 0.15 }); noise({ f: 1800, d: 0.04, g: run ? 0.07 : 0.03 }); tone({ f: 88, f2: 52, d: 0.09, g: run ? 0.22 : 0.09 }); },
    click() { noise({ f: 3200, q: 2, d: 0.03, g: 0.22, send: 0.12 }); noise({ f: 1700, q: 2, d: 0.03, g: 0.16, t: 0.045, send: 0.12 }); },
    keyTap(soft = false) { noise({ f: soft ? 2100 : 2800, q: 3.2, d: 0.022, g: soft ? 0.065 : 0.12, send: 0.06 }); tone({ f: soft ? 420 : 540, f2: 260, d: 0.018, g: soft ? 0.02 : 0.035, send: 0.04 }); },
    clock(to, g = 0.065) { noise({ f: 2450, q: 6, a: 0.001, d: 0.028, g, to, send: 0.25 }); tone({ f: 980, f2: 640, a: 0.001, d: 0.02, g: g * 0.45, to, send: 0.2 }); },
    door(to) { for (let i = 0; i < 9; i++) tone({ type: 'sawtooth', f: R(170, 260) + i * 14, f2: R(130, 200), d: 0.13, g: 0.05, t: i * 0.075 + R(0, 0.03), to }); noise({ f: 190, d: 0.35, g: 0.6, t: 0.85, to }); tone({ f: 70, f2: 38, d: 0.3, g: 0.45, t: 0.85, to }); },
    drag(to, g = 0.55) { g *= 2.6; noise({ type: 'lowpass', f: 900, f2: 340, a: 0.2, d: 0.85, g, to }); noise({ f: 2500, f2: 1300, a: 0.25, d: 0.7, g: g * 0.22, to }); for (let i = 0; i < 3; i++) tone({ f: R(700, 1200), f2: R(300, 500), d: 0.05, g: 0.05, t: 0.5 + R(0, 0.45), to }); },
    knock(to, n = 3, gap = 0.42) { for (let i = 0; i < n; i++) { noise({ f: 210, q: 1.6, d: 0.13, g: 1.1, t: i * gap, to }); tone({ f: 120, f2: 70, d: 0.12, g: 0.5, t: i * gap, to }); } },
    tick(to, back) { noise({ f: back ? 1500 : 2700, q: 5, a: back ? 0.05 : 0.001, d: 0.06, g: 0.34, to, send: 0.08 }); },
    creak(to) { let f = R(210, 300); for (let i = 0; i < 12; i++) tone({ type: 'sawtooth', f: f + Math.sin(i / 2) * 40, d: 0.05, g: 0.2, t: i * 0.05, to }); },
    heart(g = 0.5) { tone({ f: 62, f2: 36, d: 0.16, g }); tone({ f: 54, f2: 32, d: 0.2, g: g * 0.75, t: 0.2 }); },
    whistle(to) { [780, 930, 880, 700].forEach((f, i) => tone({ f, f2: f * 0.97, d: 0.55, a: 0.08, g: 0.16, t: i * 0.5, to })); },
    sting(k = 1) { [98, 103.8, 147, 311, 329].forEach(f => tone({ type: 'sawtooth', f, d: 1.7, g: 0.10 * k })); noise({ f: 500, f2: 120, d: 1.1, g: 0.55 * k }); },
    drop() { tone({ f: 110, f2: 27, d: 2.2, g: 0.5 }); },
    scream(k = 1) {
      const t = now(), a = c.createGain(), m = c.createOscillator(), mg = c.createGain(), b = bus(4.5, 0.35); a.gain.value = 0.5; m.frequency.value = 72; mg.gain.value = 0.5; m.connect(mg); mg.connect(a.gain); a.connect(b); m.start(t); m.stop(t + 1.6);
      const sh = c.createWaveShaper(), cv = new Float32Array(257), sg = c.createGain(); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 5); } sh.curve = cv; sg.gain.value = 0.4 * k; sh.connect(sg); sg.connect(b);
      setTimeout(() => { disc(m, mg, a, sh, sg); if (b._kill) b._kill(); }, 3500);
      for (const p of [390, 415, 588]) voice('aeaa', p * R(0.95, 1.05), sh, { step: 0.36, g: 0.55, breath: 0.7, fall: R(0.6, 1.25), size: 1.15 });
      [610, 655, 912, 1290].forEach(f => tone({ type: 'sawtooth', f, f2: f * R(0.55, 0.8), a: 0.01, d: 1.45, g: 0.32 * k, to: a })); noise({ f: 1700, f2: 600, q: 0.5, d: 1.35, g: 0.9 * k, to: a }); tone({ f: 80, f2: 28, d: 1.2, g: 0.8 * k });
    },
    thunder(far = 0.5) { const s = once(R(-9, 9), 8, -14, { ref: 6, send: 0.7 }, 7); noise({ type: 'lowpass', f: 700 - far * 450, f2: 60, a: 0.02 + far * 0.3, d: 3.6, g: 1.5 - far * 0.6, to: s }); noise({ type: 'lowpass', f: 160, f2: 40, a: 0.5, d: 5, g: 1.1, t: 0.3, to: s }); },
    hum(to) { [0, 2, 1, 3, 2, 1, 0, 1, 0].forEach((i, k) => { const f = 262 * SL[i]; tone({ type: 'triangle', f, f2: f * 0.985, a: 0.12, d: 0.78, g: 0.5, t: k * 0.62, to }); tone({ f: f * 2.01, a: 0.12, d: 0.6, g: 0.1, t: k * 0.62, to }); }); },
    kentongan(to, g = 0.8) { tone({ type: 'triangle', f: 415, f2: 385, d: 0.24, g, to }); tone({ f: 830, d: 0.09, g: g * 0.4, to }); noise({ f: 1200, q: 2, d: 0.05, g: g * 0.6, to }); },
    paper() { for (let i = 0; i < 5; i++) noise({ f: R(2500, 5200), d: 0.08, g: 0.08, t: i * 0.04 }); }
  };
  /* rekaman suara (rekaman.js base64 atau streaming MP3 dist/); mendukung tunda (t), laju (rate), balik (mundur), dan bag */
  const buf = {}, muatPend = {}, bal = {};
  function decodeRaw(k, ab) {
    if (!c || !ab) return;
    c.decodeAudioData(ab, q => { buf[k] = q; delete muatPend[k]; }, () => { delete muatPend[k]; });
  }
  function muatSatu(k) {
    if (!c || buf[k] || muatPend[k]) return;
    if (typeof REKAMAN !== 'undefined' && REKAMAN[k]) {
      muatPend[k] = 1;
      try {
        const b = atob(REKAMAN[k].split(',').pop()), u = new Uint8Array(b.length);
        for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
        decodeRaw(k, u.buffer);
      } catch (e) { delete muatPend[k]; }
    } else if (window.REKAMAN_URL && Array.isArray(window.REKAMAN_LIST) && window.REKAMAN_LIST.includes(k)) {
      muatPend[k] = 1;
      fetch(window.REKAMAN_URL + k + '.mp3')
        .then(r => r.ok ? r.arrayBuffer() : null)
        .then(ab => ab ? decodeRaw(k, ab) : delete muatPend[k])
        .catch(() => { delete muatPend[k]; });
    }
  }
  function muatRekaman() {
    if (!c) return;
    const keys = typeof REKAMAN !== 'undefined' ? Object.keys(REKAMAN) : (Array.isArray(window.REKAMAN_LIST) ? window.REKAMAN_LIST.slice() : []);
    if (!keys.length) return;
    if (typeof REKAMAN !== 'undefined') { for (const k of keys) muatSatu(k); return; }
    let idx = 0;
    const next = () => {
      if (!c || idx >= keys.length) return;
      const k = keys[idx++];
      if (buf[k] || muatPend[k]) { next(); return; }
      muatPend[k] = 1;
      fetch(window.REKAMAN_URL + k + '.mp3')
        .then(r => r.ok ? r.arrayBuffer() : null)
        .then(ab => ab ? new Promise(ok => c.decodeAudioData(ab, q => { buf[k] = q; delete muatPend[k]; ok(); }, () => { delete muatPend[k]; ok(); })) : (delete muatPend[k]))
        .catch(() => { delete muatPend[k]; })
        .finally(next);
    };
    for (let w = 0; w < 3; w++) next();
  }
  function rekam(k, to, g = 1, o = {}) {
    if (!c) return 0;
    if (!buf[k]) { muatSatu(k); return 0; }
    let b = buf[k];
    if (o.balik) {
      if (!bal[k]) {
        const d = c.createBuffer(b.numberOfChannels, b.length, b.sampleRate);
        for (let ch = 0; ch < b.numberOfChannels; ch++) {
          const x = b.getChannelData(ch), y = d.getChannelData(ch);
          for (let i = 0; i < x.length; i++) y[i] = x[x.length - 1 - i];
        }
        bal[k] = d;
      }
      b = bal[k];
    }
    const s = c.createBufferSource(), v = c.createGain(), t0 = now() + Math.max(0, o.t || 0), rate = o.rate || 1;
    s.buffer = b; s.playbackRate.value = rate; v.gain.value = g; s.connect(v);
    let sg = null; if (to) v.connect(to); else sg = out(v, o.send ?? 0.28);
    s.onended = () => disc(s, v, sg);
    s.start(t0);
    if (o.bag) o.bag.push(s);
    const _vd = b.duration / rate; duckVoice(_vd, o.t || 0); return _vd;
  }
  
  /* STUDIO_ADAPTIVE_MUSIC_V1 */
  const musik = (() => {
    let mode = 'off', timer = 0, step = 0, busM = null, droneO = null, droneG = null, intensity = 0;
    const NOTES = [233.1,261.6,311.1,349.2,392];
    const ROOT = 116.5;
    const TEMPO = 3.2;
    const SEQ = [0, 2, 4, 2, 1, 3, 2, 0];
    function ensureBus() {
      if (!c || busM) return !!busM;
      busM = c.createGain(); busM.gain.value = 0.0001;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 0.5;
      busM.connect(lp);
      lp.connect(ambDuck || dry);
      if (typeof revBus !== 'undefined' && revBus) { const rs = c.createGain(); rs.gain.value = 0.55; lp.connect(rs); rs.connect(revBus); }
      else if (typeof rev !== 'undefined' && rev && rev.connect) { try { const rs = c.createGain(); rs.gain.value = 0.45; lp.connect(rs); rs.connect(rev); } catch(e) {} }
      return true;
    }
    function strike(f, dur, amp, det = 0) {
      if (!c || !busM || c.state !== 'running') return;
      const t = now();
      try {
        const o1 = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
        o1.type = 'sine'; o2.type = 'sine';
        o1.frequency.setValueAtTime(f, t);
        o2.frequency.setValueAtTime(f * (2.0), t);
        if (det) o1.detune.value = det;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.045);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        const g2 = c.createGain(); g2.gain.value = 0.22;
        o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(busM);
        o1.onended = () => { try { o1.disconnect(); o2.disconnect(); g2.disconnect(); g.disconnect(); } catch (e) { } };
        o1.start(t); o2.start(t); o1.stop(t + dur + 0.08); o2.stop(t + dur + 0.08);
      } catch (e) { }
    }
    function tick() {
      if (mode === 'off' || !c) return;
      if (c.state === 'running' && busM) {
        const idx = SEQ[step % SEQ.length];
        const f = NOTES[idx % NOTES.length] * (mode === 'end' ? 0.5 : 1);
        const det = mode === 'tense' ? (step % 2 ? -14 : 11) : (step % 3 === 0 ? -4 : 0);
        const amp = mode === 'title' ? 0.085 : mode === 'end' ? 0.095 : mode === 'tense' ? (0.045 + intensity * 0.05) : 0.04;
        strike(f, TEMPO * 1.45, amp, det);
        if (step % 4 === 0) strike(ROOT, TEMPO * 2.4, amp * 0.85, 0);
        if (mode === 'tense' && intensity > 0.45 && step % 2 === 1) strike(ROOT * 1.06, TEMPO * 1.2, amp * 0.65, -8);
        step++;
      }
      const nextMs = Math.round(TEMPO * (mode === 'tense' ? Math.max(0.55, 0.95 - intensity * 0.35) : 1) * 1000);
      timer = setTimeout(tick, nextMs);
    }
    function set(m = 'title', lvl = 0.5) {
      intensity = Math.max(0, Math.min(1, lvl));
      if (m === mode && busM) {
        if (c) busM.gain.setTargetAtTime(m === 'off' ? 0.0001 : (m === 'title' || m === 'end' ? 0.92 : 0.42 + intensity * 0.5), now(), 0.35);
        return;
      }
      mode = m; clearTimeout(timer);
      if (mode === 'off') {
        if (c && busM) busM.gain.setTargetAtTime(0.0001, now(), 0.35);
        return;
      }
      if (!ensureBus()) return;
      busM.gain.setTargetAtTime(mode === 'title' || mode === 'end' ? 0.92 : 0.45 + intensity * 0.45, now(), 0.45);
      tick();
    }
    return { set, get mode() { return mode; } };
  })();
  function ui(kind = 'click') {
    if (!c || c.state !== 'running') return;
    const t = now();
    const isHov = kind === 'hover', isBack = kind === 'back';
    const g = isHov ? 0.038 : isBack ? 0.068 : 0.085;
    const f = isHov ? 4100 : isBack ? 2106 : 2700;
    try {
      const s = c.createBufferSource(), fl = c.createBiquadFilter(), gn = c.createGain();
      s.buffer = nb; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = 3.4;
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.linearRampToValueAtTime(g, t + 0.002);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);
      s.connect(fl); fl.connect(gn); gn.connect(dry);
      s.onended = () => { try { s.disconnect(); fl.disconnect(); gn.disconnect(); } catch (e) { } };
      s.start(t, Math.random()); s.stop(t + 0.038);
      if (!isHov) {
        const o = c.createOscillator(), og = c.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(isBack ? 384 : 480, t);
        o.frequency.exponentialRampToValueAtTime(264, t + 0.038);
        og.gain.setValueAtTime(0.0001, t);
        og.gain.linearRampToValueAtTime(g * 0.65, t + 0.002);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        o.connect(og); og.connect(dry);
        o.onended = () => { try { o.disconnect(); og.disconnect(); } catch (e) { } };
        o.start(t); o.stop(t + 0.05);
      }
    } catch (e) { }
  }
  const api = { ui, musik,  init, now, setVol, setRoom, get room() { return roomKind; }, duck, score, gong, SL, at, once, listen, loop, phoneBus, noise, tone, voice, rekam, rakit, putar, fx, R, get ready() { return !!c; }, set hrtf(v) { hrtf = v; }, suspend, resume };
  /* tanpa perangkat suara gim tetap jalan, hanya bisu */
  const nol = { in: null, move() { }, muffle() { }, gain() { }, kill() { } }, diam = { now: () => 0, at: () => nol, once: () => null, loop: () => ({ set() { }, stop() { } }), phoneBus: () => ({ in: null, stop() { } }), voice: () => 1.8, rekam: () => 0, rakit: () => null, putar: () => null };
  const jaga = (o, k) => { const f = o[k]; o[k] = (...a) => c ? f(...a) : diam[k] ? diam[k]() : undefined; };
  for (const k of ['now', 'duck', 'gong', 'at', 'once', 'listen', 'loop', 'phoneBus', 'noise', 'tone', 'voice', 'rekam', 'rakit', 'putar']) jaga(api, k);
  for (const k in fx) jaga(fx, k);
  return api;
})();
