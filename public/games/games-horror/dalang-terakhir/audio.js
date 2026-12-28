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
  let c, master, gate, comp, revIn, revP, revK, wetP, wetK, kelirLP, dry, amb, ambHP, defBus, nb, vol = 0.8, hrtf = true, lx = 1e9, lz = 0, ly = 0;
  let susp = false, suspT = 0, roomKind = 'pendopo';
  const R = (a, b) => a + Math.random() * (b - a);
  const disc = (...ns) => { for (const n of ns) if (n) try { n.disconnect(); } catch (e) { } };

  /* membangun impuls ruang: pendopo terbuka hangat vs balik kelir yang sempit dan pengap */
  function buatIR(dur, pow, damp, early, gain) {
    const sr = c.sampleRate, len = Math.max(1, sr * dur | 0), ir = c.createBuffer(2, len, sr);
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k);
      let l = 0;
      for (let i = 0; i < len; i++) {
        l += (Math.random() * 2 - 1 - l) * damp;
        d[i] = l * Math.pow(1 - i / len, pow) * gain;
      }
      for (const [ms, amp] of early) {
        const idx = Math.min(len - 1, Math.max(0, ((ms + (k ? 2.4 : 0)) * sr / 1000) | 0));
        d[idx] += amp * (k ? -0.92 : 1);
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
    /* tapis lolos-tinggi 62 Hz pada lapisan suasana agar dengung rendah tidak keruh di pelantang kecil */
    amb = c.createGain();
    ambHP = c.createBiquadFilter(); ambHP.type = 'highpass'; ambHP.frequency.value = 62; ambHP.Q.value = 0.7;
    ambDuck = c.createGain(); ambDuck.gain.value = 1; amb.connect(ambDuck); ambDuck.connect(ambHP); ambHP.connect(dry);
    /* dua ruang akustik sejajar untuk transisi halus tanpa bunyi klik */
    revIn = c.createGain();
    revP = c.createConvolver(); wetP = c.createGain();
    revP.buffer = buatIR(1.85, 2.45, 0.44, [[18, 0.28], [36, 0.2], [61, 0.14], [94, 0.09]], 0.74);
    revIn.connect(revP); revP.connect(wetP); wetP.connect(master);

    revK = c.createConvolver(); kelirLP = c.createBiquadFilter(); wetK = c.createGain();
    kelirLP.type = 'lowpass'; kelirLP.frequency.value = 2300; kelirLP.Q.value = 0.65;
    revK.buffer = buatIR(0.34, 4.6, 0.22, [[6, 0.34], [13, 0.2], [22, 0.12]], 0.46);
    revIn.connect(revK); revK.connect(kelirLP); kelirLP.connect(wetK); wetK.connect(master);

    wetP.gain.value = roomKind === 'kelir' ? 0.03 : 0.52;
    wetK.gain.value = roomKind === 'kelir' ? 0.26 : 0.0001;
    defBus = c.createGain(); out(defBus, 0.35);
    nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    susp = false;
    muatRekaman();
  }

  const now = () => c.currentTime;
  const hold = (p, t) => { if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { const q = p.value; p.cancelScheduledValues(t); p.setValueAtTime(q, t); } };

  /* kirim perubahan hanya bila berarti; antrean lama dibuang agar tidak menumpuk */
  function glide(p, v, t) {
    if (p._v !== undefined && Math.abs(p._v - v) <= Math.max(0.004, Math.abs(p._v) * 0.02) && !(v === 0 && p._v !== 0)) return;
    p._v = v; const n = now(); hold(p, n); p.setTargetAtTime(v, n, t);
  }
  function setVol(v) { vol = v; if (c) { const t = now(); hold(master.gain, t); master.gain.setTargetAtTime(v, t, 0.04); } }
  function setRoom(kind, t = 0.42) {
    const k = kind === 'kelir' ? 'kelir' : 'pendopo';
    roomKind = k;
    if (!c || !wetP || !wetK) return;
    const tc = Math.max(0.08, t);
    glide(wetP.gain, k === 'kelir' ? 0.03 : 0.52, tc);
    glide(wetK.gain, k === 'kelir' ? 0.26 : 0.0001, tc);
  }
  function out(node, send = 0.4) {
    node.connect(dry);
    if (send) { const g = c.createGain(); g.gain.value = send; node.connect(g); g.connect(revIn); return g; }
    return null;
  }

  /* jeda dan lanjut tanpa bunyi klik */
  function suspend() {
    if (!c) return;
    susp = true; clearTimeout(suspT);
    const t = now(); hold(gate.gain, t);
    gate.gain.linearRampToValueAtTime(0.0001, t + 0.045);
    suspT = setTimeout(() => { if (susp && c && c.state === 'running') { try { c.suspend().catch(() => { }); } catch (e) { } } }, 55);
  }
  function resume() {
    if (!c) return;
    susp = false; clearTimeout(suspT);
    try { if (c.state !== 'running') { const p = c.resume(); if (p && p.catch) p.catch(() => { }); } } catch (e) { }
    const t = now(); hold(gate.gain, t);
    gate.gain.setValueAtTime(Math.max(0.0001, gate.gain.value), t);
    gate.gain.linearRampToValueAtTime(1, t + 0.055);
  }

  /* sumber bunyi di dunia; .muffle(0..1) meredam di balik tembok */
  function at(x, y, z, o = {}) {
    const inp = c.createGain(), lp = c.createBiquadFilter(), p = c.createPanner();
    lp.type = 'lowpass'; lp.frequency.value = 18000;
    p.panningModel = hrtf && o.hrtf !== false ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 1.2; p.rolloffFactor = o.roll || 1.1;
    inp.gain.value = o.g ?? 1; inp.connect(lp); lp.connect(p); const sg = out(p, o.send ?? 0.45);
    const s = {
      in: inp,
      move(X, Y, Z) { if (s.X !== undefined && Math.abs(s.X - X) + Math.abs(s.Z - Z) < 0.03) return; s.X = X; s.Z = Z; if (p.positionX) { p.positionX.value = X; p.positionY.value = Y; p.positionZ.value = Z; } else p.setPosition(X, Y, Z); },
      muffle(k) { glide(lp.frequency, 18000 * Math.pow(0.03, k), 0.12); },
      gain(v) { glide(inp.gain, v, 0.1); },
      kill() { setTimeout(() => disc(inp, lp, p, sg), 220); }
    };
    s.move(x, y, z); return s;
  }
  function once(x, y, z, o, life = 4) { const s = at(x, y, z, o); setTimeout(() => s.kill(), life * 1000); return s.in; }
  function listen(cam) {
    if (!c || (Math.abs(cam.x - lx) + Math.abs(cam.z - lz) + Math.abs(cam.yaw - ly) < 0.012)) return;
    lx = cam.x; lz = cam.z; ly = cam.yaw; const l = c.listener, fx = Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    if (l.positionX) { l.positionX.value = cam.x; l.positionY.value = cam.y; l.positionZ.value = cam.z; l.forwardX.value = fx; l.forwardY.value = 0; l.forwardZ.value = fz; l.upY.value = 1; l.upX.value = 0; l.upZ.value = 0; }
    else { l.setPosition(cam.x, cam.y, cam.z); l.setOrientation(fx, 0, fz, 0, 1, 0); }
  }

  function noise(o) {
    const t = now() + Math.max(0, o.t || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    let p = null;
    s.buffer = nb; s.loop = true; s.playbackRate.value = o.rate || 1;
    f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 800, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + o.d);
    f.Q.value = o.q || 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g || 0.3, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(f); f.connect(g);
    if (o.pan && c.createStereoPanner) { p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); p.connect(o.to || defBus); }
    else g.connect(o.to || defBus);
    s.onended = () => disc(s, f, g, p);
    s.start(t, Math.random()); s.stop(t + o.d + 0.05);
  }
  function tone(o) {
    const t = now() + Math.max(0, o.t || 0), s = c.createOscillator(), g = c.createGain();
    s.type = o.type || 'sine'; s.frequency.setValueAtTime(o.f, t);
    if (o.f2) s.frequency.exponentialRampToValueAtTime(Math.max(15, o.f2), t + o.d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g || 0.2, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(g); g.connect(o.to || defBus);
    s.onended = () => disc(s, g);
    s.start(t); s.stop(t + o.d + 0.05);
  }

  /* lapisan suasana terus-menerus */
  function loop(kind, to) {
    const g = c.createGain(); g.gain.value = 0; g.connect(to || amb);
    const srcs = [], all = [g];
    const osc = (type, f, gg, dest = g) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f; a.gain.value = gg; o.connect(a); a.connect(dest); o.start(); srcs.push(o); all.push(o, a); return [o, a]; };
    const ns = (type, f, q, gg, dest = g) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.value = gg; s.connect(b); b.connect(a); a.connect(dest); s.start(); srcs.push(s); all.push(s, b, a); return [b, a]; };
    const lfo = (f, gg, param, type = 'sine') => { const l = c.createOscillator(), lg = c.createGain(); l.type = type; l.frequency.value = f; lg.gain.value = gg; l.connect(lg); lg.connect(param); l.start(); srcs.push(l); all.push(l, lg); return [l, lg]; };
    if (kind === 'crickets') {
      for (const [f, r] of [[4300, 17], [4750, 13], [3900, 21]]) { const [, a] = osc('sine', f, 0); const [, lg] = lfo(r, 0.012, a.gain, 'square'); lfo(R(0.3, 0.7), 0.009, lg.gain); }
      ns('bandpass', 5200, 2, 0.012);
    } else if (kind === 'drone') {
      osc('sawtooth', 65, 0.08); osc('sawtooth', 67.2, 0.08); osc('sine', 96, 0.15); const [b] = ns('lowpass', 155, 1, 0.58);
      lfo(0.07, 55, b.frequency);
    } else if (kind === 'hum') { osc('triangle', 68, 0.14); osc('sine', 136, 0.08); osc('sine', 204, 0.03); }
    else if (kind === 'wind') { const [b] = ns('bandpass', 380, 1.2, 0.35); lfo(0.11, 190, b.frequency); }
    else if (kind === 'fear') {
      osc('sawtooth', 311, 0.032); osc('sawtooth', 329, 0.032); osc('sawtooth', 466, 0.02); osc('sine', 73, 0.24);
      const a = c.createGain(); a.gain.value = 0.5; osc('sawtooth', 620, 0.018, a); a.connect(g); all.push(a); lfo(68, 0.45, a.gain);
    } else if (kind === 'breath') { const [, a] = ns('bandpass', 700, 1.4, 0); lfo(0.42, 0.5, a.gain); }
    else if (kind === 'whisper') {
      /* bisikan dan helaan napas penonton di balik kelir */
      const [b1, a1] = ns('bandpass', 470, 3.2, 0.16);
      const [b2, a2] = ns('bandpass', 1240, 4.0, 0.10);
      lfo(0.19, 110, b1.frequency); lfo(0.27, 260, b2.frequency);
      lfo(0.23, 0.09, a1.gain); lfo(0.34, 0.06, a2.gain);
    } else if (kind === 'rain') { ns('highpass', 1900, 0.5, 0.16); ns('bandpass', 700, 0.6, 0.14); ns('lowpass', 240, 0.7, 0.2); }
    else if (kind === 'static') { const [b] = ns('bandpass', 1700, 1.5, 0.12); lfo(0.9, 700, b.frequency); osc('sine', 1180, 0.006); }
    else if (kind === 'hiss') { ns('highpass', 2600, 0.7, 0.05); ns('bandpass', 900, 1, 0.05); }
    return {
      set(v, t = 0.6) { glide(g.gain, v, t); },
      stop() {
        const t = now(); hold(g.gain, t); g.gain.setTargetAtTime(0, t, 0.1);
        setTimeout(() => { srcs.forEach(n => { try { n.stop(); } catch (e) { } }); disc(...all); }, 550);
      }
    };
  }

  /* senyap mendadak: seluruh suasana hilang sekejap, lalu merayap kembali */
  function duck(s = 2) {
    if (!c) return;
    const t = now(), g = amb.gain; hold(g, t);
    g.linearRampToValueAtTime(0.0001, t + 0.12);
    g.setValueAtTime(0.0001, t + s);
    g.linearRampToValueAtTime(1, t + s + 2.4);
  }
  function unduck() {
    if (!c) return;
    const t = now(), g = amb.gain; hold(g, t);
    g.linearRampToValueAtTime(1, t + 0.25);
  }

  /* musik yang bereaksi pada rasa terancam: gong sumbang, gong terbalik, dan gesekan dawai yang memanjat */
  const SL = [1, 1.148, 1.321, 1.513, 1.743];
  function gong(f, g, rev, to) {
    if (!c) return;
    [[1, 1], [1.026, 0.35], [2.03, 0.45], [2.74, 0.36], [4.11, 0.18], [5.43, 0.11]].forEach(([k, a]) =>
      tone({ f: f * k * R(0.996, 1.005), f2: f * k * 0.992, a: rev ? 2.4 : 0.01, d: rev ? 2.75 : 5.6 / Math.sqrt(k), g: g * a, to })
    );
  }
  function score() {
    let n = 3, u = 6, lv = 0;
    return {
      tick(dt, k) {
        if (!c) return;
        lv += (k - lv) * Math.min(1, dt * 1.5); n -= dt; u -= dt;
        if (n < 0) { n = R(7, 15) - lv * 5; const f = 82 * SL[Math.random() * 5 | 0] * (Math.random() < 0.3 ? 2 : 1); gong(f, 0.05 + lv * 0.05, Math.random() < 0.3 + lv * 0.4); if (lv > 0.3) gong(f * 1.06, 0.045 * lv, false); }
        if (u < 0) { u = 2.1; if (lv > 0.25) for (let i = 0; i < 3; i++) { const f = R(180, 240) * (1 + lv) * SL[i]; tone({ type: 'sawtooth', f, f2: f * (1.03 + lv * 0.09), a: 1.1, d: 2.6, g: 0.012 + lv * 0.022 }); } }
      }
    };
  }

  /* suara manusia semu: huruf vokal pada teks menentukan bentuk bunyinya */
  const FM = { a: [780, 1300, 2600], i: [300, 2250, 3000], u: [330, 820, 2300], e: [500, 1800, 2550], o: [480, 930, 2400] };
  const KS = { t: [3600, 0.03], d: [2600, 0.02], k: [1900, 0.035], g: [1500, 0.025], p: [800, 0.03], b: [500, 0.025], c: [3900, 0.06], j: [3000, 0.05], s: [5600, 0.1], h: [1300, 0.07], f: [4600, 0.07] }, NG = { m: 1, n: 1, l: 1, r: 1, y: 1, w: 1 };
  function voice(text, pitch, to, o = {}) {
    if (!c) return 0.5;
    const step = o.step || 0.15, z = o.size || 1, G = (o.g || 0.5) * (o.whisper ? 1.55 : 1.28), T0 = now() + Math.max(0, o.t || 0) + 0.01, max = o.max || 36;
    const N = (text.match(/[aiueo]/gi) || ['a']).length, n = Math.min(max, N);
    const dest = to || defBus;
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
    
    const dur = end - T0;
    
    
    return dur;
  }

  const larik = {};
  function rakit(k, len, f) {
    if (!larik[k]) { const r = 22050, b = c.createBuffer(1, len * r | 0, r), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = f(i / r); larik[k] = b; }
    return larik[k];
  }
  function putar(b, o = {}) {
    if (!b) return null;
    const t = now() + Math.max(0, o.t || 0), s = c.createBufferSource(), g = c.createGain();
    let z = g, sg = null;
    s.buffer = b; s.playbackRate.value = o.rate || 1; g.gain.value = o.g ?? .3; s.connect(g);
    if (o.pan && c.createStereoPanner) { z = c.createStereoPanner(); z.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(z); }
    if (o.to) z.connect(o.to); else sg = out(z, o.send ?? .35);
    s.onended = () => disc(s, g, z, sg);
    s.start(t);
    return { redam(d = 0) { const nt = now() + Math.max(0, d); hold(g.gain, nt); g.gain.setTargetAtTime(.0001, nt, .035); } };
  }

  const fx = {
    step(run, wood) { noise({ f: wood ? 260 : 420, q: 0.9, d: 0.11, g: run ? 0.34 : 0.15 }); noise({ f: 1800, d: 0.04, g: run ? 0.07 : 0.03 }); tone({ f: 88, f2: 52, d: 0.09, g: run ? 0.22 : 0.09 }); },
    click() { noise({ f: 3200, q: 2, d: 0.03, g: 0.22 }); noise({ f: 1700, q: 2, d: 0.03, g: 0.16, t: 0.045 }); },
    door(to) { for (let i = 0; i < 9; i++) tone({ type: 'sawtooth', f: R(170, 260) + i * 14, f2: R(130, 200), d: 0.13, g: 0.05, t: i * 0.075 + R(0, 0.03), to }); noise({ f: 190, d: 0.35, g: 0.6, t: 0.85, to }); tone({ f: 70, f2: 38, d: 0.3, g: 0.45, t: 0.85, to }); },
    drag(to, g = 0.55) { g *= 2.6; noise({ type: 'lowpass', f: 900, f2: 340, a: 0.2, d: 0.85, g, to }); noise({ f: 2500, f2: 1300, a: 0.25, d: 0.7, g: g * 0.22, to }); for (let i = 0; i < 3; i++) tone({ f: R(700, 1200), f2: R(300, 500), d: 0.05, g: 0.05, t: 0.5 + R(0, 0.45), to }); },
    knock(to, n = 3, gap = 0.42) { for (let i = 0; i < n; i++) { noise({ f: 210, q: 1.6, d: 0.13, g: 1.1, t: i * gap, to }); tone({ f: 120, f2: 70, d: 0.12, g: 0.5, t: i * gap, to }); } },
    tick(to, back) { noise({ f: back ? 1500 : 2700, q: 5, a: back ? 0.05 : 0.001, d: 0.06, g: 0.4, to }); },
    creak(to) { let f = R(210, 300); for (let i = 0; i < 12; i++) tone({ type: 'sawtooth', f: f + Math.sin(i / 2) * 40, d: 0.05, g: 0.2, t: i * 0.05, to }); },
    heart(g = 0.5) { tone({ f: 68, f2: 38, d: 0.16, g }); tone({ f: 58, f2: 34, d: 0.2, g: g * 0.75, t: 0.2 }); },
    whistle(to) { [780, 930, 880, 700].forEach((f, i) => tone({ f, f2: f * 0.97, d: 0.55, a: 0.08, g: 0.16, t: i * 0.5, to })); },
    sting(k = 1) { [98, 103.8, 147, 311, 329].forEach(f => tone({ type: 'sawtooth', f, d: 1.7, g: 0.10 * k })); noise({ f: 500, f2: 120, d: 1.1, g: 0.55 * k }); },
    drop() { tone({ f: 110, f2: 27, d: 2.2, g: 0.5 }); },
    scream(k = 1) {
      const t = now(), a = c.createGain(), m = c.createOscillator(), mg = c.createGain();
      a.gain.value = 0.5; m.frequency.value = 72; mg.gain.value = 0.5; m.connect(mg); mg.connect(a.gain); a.connect(defBus);
      const sh = c.createWaveShaper(), cv = new Float32Array(257), sg = c.createGain();
      for (let i = 0; i < 257; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 5); }
      sh.curve = cv; sg.gain.value = 0.4 * k; sh.connect(sg); sg.connect(defBus);
      m.onended = () => setTimeout(() => disc(a, m, mg, sh, sg), 900);
      m.start(t); m.stop(t + 1.6);
      for (const p of [390, 415, 588]) voice('aeaa', p * R(0.95, 1.05), sh, { step: 0.36, g: 0.55, breath: 0.7, fall: R(0.6, 1.25), size: 1.15 });
      [610, 655, 912, 1290].forEach(f => tone({ type: 'sawtooth', f, f2: f * R(0.55, 0.8), a: 0.01, d: 1.45, g: 0.32 * k, to: a }));
      noise({ f: 1700, f2: 600, q: 0.5, d: 1.35, g: 0.9 * k, to: a });
      tone({ f: 80, f2: 28, d: 1.2, g: 0.8 * k });
    },
    thunder(far = 0.5) { const s = once(R(-9, 9), 8, -14, { ref: 6, send: 0.7 }, 7); noise({ type: 'lowpass', f: 700 - far * 450, f2: 60, a: 0.02 + far * 0.3, d: 3.6, g: 1.5 - far * 0.6, to: s }); noise({ type: 'lowpass', f: 160, f2: 40, a: 0.5, d: 5, g: 1.1, t: 0.3, to: s }); },
    hum(to) { [0, 2, 1, 3, 2, 1, 0, 1, 0].forEach((i, k) => { const f = 262 * SL[i]; tone({ type: 'triangle', f, f2: f * 0.985, a: 0.12, d: 0.78, g: 0.5, t: k * 0.62, to }); tone({ f: f * 2.01, a: 0.12, d: 0.6, g: 0.1, t: k * 0.62, to }); }); },
    kentongan(to, g = 0.8) { tone({ type: 'triangle', f: 415, f2: 385, d: 0.24, g, to }); tone({ f: 830, d: 0.09, g: g * 0.4, to }); noise({ f: 1200, q: 2, d: 0.05, g: g * 0.6, to }); },
    paper() { for (let i = 0; i < 5; i++) noise({ f: R(2500, 5200), d: 0.08, g: 0.08, t: i * 0.04 }); }
  };

  /* rekaman suara (rekaman.js base64 atau streaming MP3 dist/) */
  const buf = {}, muatPend = {};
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
    const s = c.createBufferSource(), v = c.createGain(), t0 = now() + Math.max(0, o.t || 0), rate = o.rate || 1;
    let z = v, sg = null;
    s.buffer = buf[k]; s.playbackRate.value = rate; v.gain.value = g; s.connect(v);
    if (o.pan && c.createStereoPanner) { z = c.createStereoPanner(); z.pan.value = Math.max(-1, Math.min(1, o.pan)); v.connect(z); }
    if (to) z.connect(to); else sg = out(z, o.send ?? 0.35);
    s.onended = () => disc(s, v, z, sg);
    s.start(t0);
    const _vd = buf[k].duration / rate; duckVoice(_vd, o.t || 0); return _vd;
  }

  
  /* STUDIO_ADAPTIVE_MUSIC_V1 */
  const musik = (() => {
    let mode = 'off', timer = 0, step = 0, busM = null, droneO = null, droneG = null, intensity = 0;
    const NOTES = [220,246.9,293.7,329.6,392];
    const ROOT = 110;
    const TEMPO = 2.5;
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
        o1.type = 'triangle'; o2.type = 'sine';
        o1.frequency.setValueAtTime(f, t);
        o2.frequency.setValueAtTime(f * (2.008), t);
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
    const f = isHov ? 2700 : isBack ? 967 : 1240;
    try {
      const s = c.createBufferSource(), fl = c.createBiquadFilter(), gn = c.createGain();
      s.buffer = nb; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = 2.6;
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.linearRampToValueAtTime(g, t + 0.002);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      s.connect(fl); fl.connect(gn); gn.connect(dry);
      s.onended = () => { try { s.disconnect(); fl.disconnect(); gn.disconnect(); } catch (e) { } };
      s.start(t, Math.random()); s.stop(t + 0.050);
      if (!isHov) {
        const o = c.createOscillator(), og = c.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(isBack ? 180 : 225, t);
        o.frequency.exponentialRampToValueAtTime(124, t + 0.038);
        og.gain.setValueAtTime(0.0001, t);
        og.gain.linearRampToValueAtTime(g * 0.65, t + 0.002);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        o.connect(og); og.connect(dry);
        o.onended = () => { try { o.disconnect(); og.disconnect(); } catch (e) { } };
        o.start(t); o.stop(t + 0.05);
      }
    } catch (e) { }
  }
  const api = { ui, musik, 
    init, now, setVol, setRoom, duck, unduck, score, gong, SL, at, once, listen, loop, noise, tone, voice, rekam, rakit, putar, fx, R,
    get ready() { return !!c; },
    get running() { return !!(c && c.state === 'running' && !susp); },
    get room() { return roomKind; },
    set hrtf(v) { hrtf = v; },
    suspend, resume
  };
  /* tanpa perangkat suara gim tetap jalan, hanya bisu */
  const nol = { in: null, move() { }, muffle() { }, gain() { }, kill() { } };
  const diam = { now: () => 0, at: () => nol, once: () => null, loop: () => ({ set() { }, stop() { } }), voice: () => 1, rekam: () => 0, rakit: () => null, putar: () => null };
  const jaga = (o, k) => { const f = o[k]; o[k] = (...a) => c ? f(...a) : diam[k] ? diam[k]() : undefined; };
  for (const k of ['now', 'duck', 'unduck', 'gong', 'at', 'once', 'listen', 'loop', 'noise', 'tone', 'voice', 'rekam', 'rakit', 'putar']) jaga(api, k);
  for (const k in fx) jaga(fx, k);
  return api;
})();
