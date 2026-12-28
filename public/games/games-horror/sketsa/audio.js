'use strict';
/* Mesin bunyi. Hampir semuanya disintesis langsung di browser. Rekaman suara (berkas suara/*.js, disimpan sebagai teks)
   dipakai bila ada; tanpa rekaman pun gim tetap bersuara lewat suara tiruan. */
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
  let c, master, gate, comp, revIn, wet, dry, amb, sfx, nb, vol = 0.8, hrtf = true, lx = 1e9, lz = 0, ly = 0, jeda = false, jedaT = null;
  let curRoom = 'kantor', revWets = null;
  const ROOM_CFG = {
    sembunyi: { dur: 0.22, damp: 0.18, pow: 4.8, scale: 0.45, gain: 0.16, slap: false },
    kantor:   { dur: 0.90, damp: 0.38, pow: 3.2, scale: 0.68, gain: 0.46, slap: false },
    lorong:   { dur: 1.90, damp: 0.56, pow: 2.35, scale: 0.76, gain: 0.74, slap: true }
  };
  const R = (a, b) => a + Math.random() * (b - a);
  const putus = (...ns) => { for (const n of ns) if (n) { try { n.disconnect(); } catch (e) { } } };
  function buatIR(cfg) {
    const sr = c.sampleRate, len = Math.max(64, (sr * cfg.dur) | 0), ir = c.createBuffer(2, len, sr);
    const e1 = (sr * 0.034) | 0, e2 = (sr * 0.072) | 0;
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k); let l = 0;
      for (let i = 0; i < len; i++) {
        l += (Math.random() * 2 - 1 - l) * cfg.damp;
        let v = l * Math.pow(1 - i / len, cfg.pow) * cfg.scale;
        if (cfg.slap) {
          if (i === e1 + k * 11) v += 0.22;
          else if (i === e2 + k * 19) v += 0.14;
        }
        d[i] = v;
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
    amb = c.createGain(); { const h = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 62; h.Q.value = .6; ambDuck = c.createGain(); ambDuck.gain.value = 1; amb.connect(ambDuck); ambDuck.connect(h); h.connect(dry); }
    /* tiga ruang gema terpisah agar perpindahan akustik halus tanpa klik */
    revIn = c.createGain(); wet = c.createGain(); wet.gain.value = 1; wet.connect(master);
    revWets = {};
    for (const k in ROOM_CFG) {
      const rv = c.createConvolver(), wg = c.createGain();
      rv.buffer = buatIR(ROOM_CFG[k]);
      wg.gain.value = k === curRoom ? ROOM_CFG[k].gain : 0.0001;
      revIn.connect(rv); rv.connect(wg); wg.connect(wet);
      revWets[k] = wg;
    }
    sfx = c.createGain(); out(sfx, 0.35);
    nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function setRoom(kind) {
    if (!ROOM_CFG[kind] || kind === curRoom) return;
    curRoom = kind;
    if (!c || !revWets) return;
    for (const k in revWets) glide(revWets[k].gain, k === kind ? ROOM_CFG[k].gain : 0.0001, 0.24);
  }
  const now = () => c.currentTime;
  /* jeda dan lanjut tanpa bunyi klik */
  function suspend() {
    if (!c) return; jeda = true; clearTimeout(jedaT);
    try {
      const t = now(), g = gate.gain;
      if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { const q = g.value; g.cancelScheduledValues(t); g.setValueAtTime(q, t); }
      g.linearRampToValueAtTime(0.0001, t + 0.045);
    } catch (e) { }
    jedaT = setTimeout(() => { if (jeda && c && c.state === 'running') c.suspend().catch(() => { }); }, 60);
  }
  function resume() {
    if (!c) return; jeda = false; clearTimeout(jedaT);
    const naik = () => {
      if (jeda || !c) return;
      try {
        const t = now(), g = gate.gain;
        if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { const q = g.value; g.cancelScheduledValues(t); g.setValueAtTime(q, t); }
        g.linearRampToValueAtTime(1, t + 0.06);
      } catch (e) { }
    };
    if (c.state === 'suspended') c.resume().then(naik, () => { }); else naik();
  }
  /* kirim perubahan hanya bila berarti; antrean lama dibuang agar tidak menumpuk */
  function glide(p, v, t) { if (p._v !== undefined && Math.abs(p._v - v) <= Math.max(0.004, Math.abs(p._v) * 0.02) && !(v === 0 && p._v !== 0)) return; p._v = v; const n = now(); if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(n); else { const q = p.value; p.cancelScheduledValues(n); p.setValueAtTime(q, n); } p.setTargetAtTime(v, n, t); }
  function setVol(v) { vol = v; if (c) master.gain.setTargetAtTime(v, now(), 0.05); }
  function out(node, send = 0.4) { node.connect(dry); let rg = null; if (send) { rg = c.createGain(); rg.gain.value = send; node.connect(rg); rg.connect(revIn); } return rg; }
  /* sumber bunyi di dunia; .muffle(0..1) meredam di balik tembok */
  function at(x, y, z, o = {}) {
    const inp = c.createGain(), lp = c.createBiquadFilter(), p = c.createPanner();
    lp.type = 'lowpass'; lp.frequency.value = 18000;
    p.panningModel = hrtf && o.hrtf !== false ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 1.2; p.rolloffFactor = o.roll || 1.1;
    inp.gain.value = o.g ?? 1; inp.connect(lp); lp.connect(p); const rg = out(p, o.send ?? 0.45); let mati = false;
    const s = {
      in: inp, move(X, Y, Z) { if (mati || s.X !== undefined && Math.abs(s.X - X) + Math.abs(s.Z - Z) < 0.03) return; s.X = X; s.Z = Z; if (p.positionX) { p.positionX.value = X; p.positionY.value = Y; p.positionZ.value = Z; } else p.setPosition(X, Y, Z); },
      muffle(k) { if (!mati) glide(lp.frequency, 18000 * Math.pow(0.03, k), 0.12); },
      gain(v) { if (!mati) glide(inp.gain, v, 0.1); },
      kill() { if (mati) return; mati = true; setTimeout(() => putus(inp, lp, p, rg), 220); }
    };
    s.move(x, y, z); return s;
  }
  function once(x, y, z, o, life = 4) {
    const s = at(x, y, z, o);
    const selesai = () => { if (jeda || (c && c.state === 'suspended')) { setTimeout(selesai, 400); return; } s.kill(); };
    setTimeout(selesai, life * 1000);
    return s.in;
  }
  function listen(cam) {
    if (!c || (Math.abs(cam.x - lx) + Math.abs(cam.z - lz) + Math.abs(cam.yaw - ly) < 0.012)) return; lx = cam.x; lz = cam.z; ly = cam.yaw; const l = c.listener, fx = Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    if (l.positionX) { l.positionX.value = cam.x; l.positionY.value = cam.y; l.positionZ.value = cam.z; l.forwardX.value = fx; l.forwardY.value = 0; l.forwardZ.value = fz; l.upY.value = 1; l.upX.value = 0; l.upZ.value = 0; }
    else { l.setPosition(cam.x, cam.y, cam.z); l.setOrientation(fx, 0, fz, 0, 1, 0); }
  }
  function noise(o) {
    const t = now() + (o.t || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = nb; s.loop = true; s.playbackRate.value = o.rate || 1; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 800, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.d); f.Q.value = o.q || 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g || 0.3, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(f); f.connect(g); g.connect(o.to || sfx); s.onended = () => putus(s, f, g); s.start(t, Math.random()); s.stop(t + o.d + 0.05);
  }
  function tone(o) {
    const t = now() + (o.t || 0), s = c.createOscillator(), g = c.createGain(); s.type = o.type || 'sine';
    s.frequency.setValueAtTime(o.f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g || 0.2, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(g); g.connect(o.to || sfx); s.onended = () => putus(s, g); s.start(t); s.stop(t + o.d + 0.05);
  }
  /* lapisan suasana terus-menerus */
  function loop(kind, to) {
    const g = c.createGain(); g.gain.value = 0; g.connect(to || amb); const nodes = [], semua = [g];
    const osc = (type, f, gg, dest = g) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f; a.gain.value = gg; o.connect(a); a.connect(dest); o.start(); nodes.push(o); semua.push(o, a); return [o, a]; };
    const ns = (type, f, q, gg, dest = g) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.value = gg; s.connect(b); b.connect(a); a.connect(dest); s.start(); nodes.push(s); semua.push(s, b, a); return [b, a]; };
    if (kind === 'crickets') {
      for (const [f, r] of [[4300, 17], [4750, 13], [3900, 21]]) { const [, a] = osc('sine', f, 0); const l = c.createOscillator(), lg = c.createGain(), l2 = c.createOscillator(), g2 = c.createGain(); l.type = 'square'; l.frequency.value = r; lg.gain.value = 0.012; l2.frequency.value = R(0.3, 0.7); g2.gain.value = 0.009; l.connect(lg); lg.connect(a.gain); l2.connect(g2); g2.connect(lg.gain); l.start(); l2.start(); nodes.push(l, l2); semua.push(l, lg, l2, g2); }
      ns('bandpass', 5200, 2, 0.012);
    } else if (kind === 'drone') {
      osc('sawtooth', 41, 0.10); osc('sawtooth', 43.4, 0.10); osc('sine', 58, 0.22); const [b] = ns('lowpass', 130, 1, 0.7);
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.07; lg.gain.value = 60; l.connect(lg); lg.connect(b.frequency); l.start(); nodes.push(l); semua.push(l, lg);
    } else if (kind === 'hum') { osc('triangle', 50, 0.16); osc('sine', 100, 0.09); osc('sine', 200, 0.03); }
    else if (kind === 'wind') { const [b] = ns('bandpass', 380, 1.2, 0.35); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.11; lg.gain.value = 200; l.connect(lg); lg.connect(b.frequency); l.start(); nodes.push(l); semua.push(l, lg); }
    else if (kind === 'fear') { osc('sawtooth', 311, 0.035); osc('sawtooth', 329, 0.035); osc('sawtooth', 466, 0.022); osc('sine', 73, 0.3); const l = c.createOscillator(), lg = c.createGain(), a = c.createGain(); a.gain.value = 0.5; osc('sawtooth', 620, 0.02, a); a.connect(g); l.frequency.value = 68; lg.gain.value = 0.5; l.connect(lg); lg.connect(a.gain); l.start(); nodes.push(l); semua.push(l, lg, a); }
    else if (kind === 'breath') { const [, a] = ns('bandpass', 700, 1.4, 0); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.42; lg.gain.value = 0.5; l.connect(lg); lg.connect(a.gain); l.start(); nodes.push(l); semua.push(l, lg); }
    else if (kind === 'rain') { ns('highpass', 1900, 0.5, 0.16); ns('bandpass', 700, 0.6, 0.14); ns('lowpass', 240, 0.7, 0.2); }
    else if (kind === 'static') { const [b] = ns('bandpass', 1700, 1.5, 0.12); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.9; lg.gain.value = 700; l.connect(lg); lg.connect(b.frequency); l.start(); nodes.push(l); semua.push(l, lg); osc('sine', 1180, 0.006); }
    else if (kind === 'hiss') { ns('highpass', 2600, 0.7, 0.05); ns('bandpass', 900, 1, 0.05); }
    return { set(v, t = 0.6) { glide(g.gain, v, t); }, stop() { g.gain.setTargetAtTime(0, now(), 0.1); setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch (e) { } }); putus(...semua); }, 600); } };
  }
  /* senyap mendadak: seluruh suasana hilang sekejap, lalu merayap kembali */
  function duck(s = 2) { if (!c) return; const t = now(), g = amb.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + 0.12); g.setValueAtTime(0.0001, t + s); g.linearRampToValueAtTime(1, t + s + 2.5); }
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
  const FM = { a: [800, 1250], i: [300, 2250], u: [330, 850], e: [480, 1850], o: [500, 950] };
  function voice(text, pitch, to, o = {}) {
    const v = (text.toLowerCase().match(/[aiueo]/g) || ['a']).slice(0, o.max || 28), step = o.step || 0.15; let t = o.t || 0; const n = v.length; to = to || sfx;
    v.forEach((k, i) => {
      const T = now() + t, d = step * (i === n - 1 ? 2.4 : R(0.8, 1.2)), p = pitch * (1 + 0.12 * Math.sin(i * 1.7) - 0.14 * i / n);
      const s = c.createOscillator(), e = c.createGain(), semua = [s, e]; s.type = 'sawtooth'; s.frequency.setValueAtTime(p, T); s.frequency.linearRampToValueAtTime(p * (o.fall || 0.93), T + d);
      e.gain.setValueAtTime(0.0001, T); e.gain.linearRampToValueAtTime((o.g || 0.5) * (o.whisper ? 2.4 : 1.35), T + d * 0.25); e.gain.linearRampToValueAtTime(0.0001, T + d);
      const br = c.createBufferSource(), bg = c.createGain(); br.buffer = nb; br.loop = true; bg.gain.value = o.breath ?? 0.08; br.connect(bg); semua.push(br, bg);
      FM[k].forEach((f, q) => { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f * (o.size || 1); b.Q.value = 7; const a = c.createGain(); a.gain.value = q ? 0.5 : 1; if (!o.whisper) s.connect(b); bg.connect(b); b.connect(a); a.connect(e); semua.push(b, a); });
      e.connect(to); s.onended = () => putus(...semua); s.start(T); s.stop(T + d + 0.02); br.start(T, Math.random()); br.stop(T + d + 0.02); t += d * 0.92;
    });
    return t - (o.t || 0);
  }
  const fx = {
    step(run, wood) { noise({ f: wood ? 260 : 420, q: 0.9, d: 0.11, g: run ? 0.34 : 0.15 }); noise({ f: 1800, d: 0.04, g: run ? 0.07 : 0.03 }); tone({ f: 88, f2: 52, d: 0.09, g: run ? 0.22 : 0.09 }); },
    click() { noise({ f: 3200, q: 2, d: 0.03, g: 0.22 }); noise({ f: 1700, q: 2, d: 0.03, g: 0.16, t: 0.045 }); },
    door(to) { for (let i = 0; i < 9; i++) tone({ type: 'sawtooth', f: R(170, 260) + i * 14, f2: R(130, 200), d: 0.13, g: 0.05, t: i * 0.075 + R(0, 0.03), to }); noise({ f: 190, d: 0.35, g: 0.6, t: 0.85, to }); tone({ f: 70, f2: 38, d: 0.3, g: 0.45, t: 0.85, to }); },
    drag(to, g = 0.55) { g *= 2.6; noise({ type: 'lowpass', f: 900, f2: 340, a: 0.2, d: 0.85, g, to }); noise({ f: 2500, f2: 1300, a: 0.25, d: 0.7, g: g * 0.22, to }); for (let i = 0; i < 3; i++) tone({ f: R(700, 1200), f2: R(300, 500), d: 0.05, g: 0.05, t: 0.5 + R(0, 0.45), to }); },
    knock(to, n = 3, gap = 0.42) { for (let i = 0; i < n; i++) { noise({ f: 210, q: 1.6, d: 0.13, g: 1.1, t: i * gap, to }); tone({ f: 120, f2: 70, d: 0.12, g: 0.5, t: i * gap, to }); } },
    tick(to, back) { noise({ f: back ? 1500 : 2700, q: 5, a: back ? 0.05 : 0.001, d: 0.06, g: 0.4, to }); },
    creak(to, g = 0.2) { let f = R(210, 300); for (let i = 0; i < 12; i++) tone({ type: 'sawtooth', f: f + Math.sin(i / 2) * 40, d: 0.05, g, t: i * 0.05, to }); },
    heart(g = 0.5) { tone({ f: 62, f2: 36, d: 0.16, g }); tone({ f: 54, f2: 32, d: 0.2, g: g * 0.75, t: 0.2 }); },
    whistle(to) { [780, 930, 880, 700].forEach((f, i) => tone({ f, f2: f * 0.97, d: 0.55, a: 0.08, g: 0.16, t: i * 0.5, to })); },
    sting(k = 1) { [98, 103.8, 147, 311, 329].forEach(f => tone({ type: 'sawtooth', f, d: 1.7, g: 0.10 * k })); noise({ f: 500, f2: 120, d: 1.1, g: 0.55 * k }); },
    drop() { tone({ f: 110, f2: 27, d: 2.2, g: 0.5 }); },
    scream(k = 1) {
      const t = now(), a = c.createGain(), m = c.createOscillator(), mg = c.createGain(); a.gain.value = 0.5; m.frequency.value = 72; mg.gain.value = 0.5; m.connect(mg); mg.connect(a.gain); a.connect(sfx); m.start(t); m.stop(t + 1.6);
      const sh = c.createWaveShaper(), cv = new Float32Array(257), sg = c.createGain(); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 5); } sh.curve = cv; sg.gain.value = 0.4 * k; sh.connect(sg); sg.connect(sfx); setTimeout(() => putus(a, m, mg, sh, sg), 2400);
      for (const p of [390, 415, 588]) voice('aeaa', p * R(0.95, 1.05), sh, { step: 0.36, g: 0.55, breath: 0.7, fall: R(0.6, 1.25), size: 1.15 });
      [610, 655, 912, 1290].forEach(f => tone({ type: 'sawtooth', f, f2: f * R(0.55, 0.8), a: 0.01, d: 1.45, g: 0.32 * k, to: a })); noise({ f: 1700, f2: 600, q: 0.5, d: 1.35, g: 0.9 * k, to: a }); tone({ f: 80, f2: 28, d: 1.2, g: 0.8 * k });
    },
    thunder(far = 0.5) { const s = once(R(-9, 9), 8, -14, { ref: 6, send: 0.7 }, 7); noise({ type: 'lowpass', f: 700 - far * 450, f2: 60, a: 0.02 + far * 0.3, d: 3.6, g: 1.5 - far * 0.6, to: s }); noise({ type: 'lowpass', f: 160, f2: 40, a: 0.5, d: 5, g: 1.1, t: 0.3, to: s }); },
    hum(to) { [0, 2, 1, 3, 2, 1, 0, 1, 0].forEach((i, k) => { const f = 262 * SL[i]; tone({ type: 'triangle', f, f2: f * 0.985, a: 0.12, d: 0.78, g: 0.5, t: k * 0.62, to }); tone({ f: f * 2.01, a: 0.12, d: 0.6, g: 0.1, t: k * 0.62, to }); }); },
    kentongan(to, g = 0.8) { tone({ type: 'triangle', f: 415, f2: 385, d: 0.24, g, to }); tone({ f: 830, d: 0.09, g: g * 0.4, to }); noise({ f: 1200, q: 2, d: 0.05, g: g * 0.6, to }); },
    paper() { for (let i = 0; i < 5; i++) noise({ f: R(2500, 5200), d: 0.08, g: 0.08, t: i * 0.04 }); },
    pencil(g = 0.22) { noise({ f: R(2600, 4400), f2: R(1900, 3100), q: 1.4, a: 0.01, d: R(0.07, 0.13), g }); },
    erase(g = 0.28) { for (let i = 0; i < 4; i++) noise({ f: R(1000, 1650), f2: R(650, 950), q: 0.9, a: 0.02, d: 0.11, g: g * (1 - i * 0.12), t: i * 0.095 }); },
    breath(to, g = 0.24) { noise({ f: R(620, 880), f2: R(460, 620), q: 1.6, a: 0.14, d: 0.52, g, to }); }
  };
  /* ---------- rekaman (base64 luring atau streaming MP3 di dist) ---------- */
  const REK = window.REKAM = window.REKAM || {}, REK_BIN = window.REKAM_BIN = window.REKAM_BIN || {}, buf = {}, tunggu = {}, muat = {};
  function siapkan(id) {
    if (tunggu[id]) return tunggu[id];
    if (buf[id] || !c) return Promise.resolve(buf[id]);
    if (REK_BIN[id]) {
      const url = REK_BIN[id]; delete REK_BIN[id];
      return tunggu[id] = fetch(url).then(r => r.ok ? r.arrayBuffer() : null).then(ab => ab ? c.decodeAudioData(ab) : null).then(q => { if (q) buf[id] = q; delete tunggu[id]; return q; }, () => { delete tunggu[id]; });
    }
    if (!REK[id]) return Promise.resolve(buf[id]);
    let a;
    try { const b = atob(REK[id]); a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); } catch (e) { delete REK[id]; return Promise.resolve(); }
    delete REK[id];
    return tunggu[id] = c.decodeAudioData(a.buffer).then(q => { buf[id] = q; delete tunggu[id]; return q; }, () => { delete tunggu[id]; });
  }
  function dekodeSemua() {
    const ids = [...new Set([...Object.keys(REK), ...Object.keys(REK_BIN)])]; let i = 0;
    return new Promise(ok => {
      const lanjut = () => { const l = ids.slice(i, i + 4); i += 4; l.length ? Promise.all(l.map(siapkan)).then(lanjut) : ok(true); };
      lanjut();
    });
  }
  /* memuat satu paket rekaman: dari bundel satu berkas (SUARA_PAKET) bila ada, atau lewat tag script dari folder suara/ */
  function paket(n) {
    if (!c) return Promise.resolve(false);
    if (muat[n]) return muat[n];
    const pk = window.SUARA_PAKET;
    if (pk && pk[n]) {
      return muat[n] = new Promise(ok => {
        try { pk[n](); delete pk[n]; } catch (e) { return ok(false); }
        dekodeSemua().then(() => ok(true));
      });
    }
    return muat[n] = new Promise(ok => {
      const s = document.createElement('script'); s.src = 'suara/' + n + '.js';
      s.onload = () => { s.remove(); dekodeSemua().then(() => ok(true)); };
      s.onerror = () => { s.remove(); ok(false); };
      document.head.append(s);
    });
  }
  /* memutar rekaman; mengembalikan {stop, d, gain} atau null bila tidak ada */
  function main(id, to, o = {}) {
    const b = buf[id]; if (!b) return null;
    const s = c.createBufferSource(), g = c.createGain(), t = now() + (o.t || 0);
    s.buffer = b; s.loop = !!o.loop; s.playbackRate.value = o.rate || 1; g.gain.value = o.g ?? 1;
    s.connect(g); g.connect(to || sfx); s.onended = () => putus(s, g);
    s.start(t, o.dari || 0); if (!o.loop && b.duration > 0.25) duckVoice(b.duration / (o.rate || 1), o.t || 0);
    if (o.d) { g.gain.setValueAtTime(o.g ?? 1, t + o.d * .8); g.gain.linearRampToValueAtTime(.0001, t + o.d); s.stop(t + o.d); }
    return {
      d: b.duration / (o.rate || 1),
      stop(k = .1) { try { g.gain.setTargetAtTime(0, now(), k); s.stop(now() + k * 6); } catch (e) { putus(s, g); } },
      gain(v, k = .15) { glide(g.gain, v, k); },
      rate(v) { s.playbackRate.setTargetAtTime(v, now(), .1); }
    };
  }
  const ada = id => !!buf[id];
  /* mempertegas gesekan: buang dengung bawah, angkat bagian seraknya, supaya arah datangnya mudah ditebak telinga */
  function tajam(to, hp = 420, db = 11) { const h = c.createBiquadFilter(), s = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = hp; s.type = 'highshelf'; s.frequency.value = 1900; s.gain.value = db; h.connect(s); s.connect(to); return h; }
  /* saringan seluruh dunia: dipakai saat telingamu diambil */
  let tuli = null; function budek(k) { if (!c) return; if (!tuli) { tuli = c.createBiquadFilter(); tuli.type = 'lowpass'; tuli.frequency.value = 20000; master.disconnect(); master.connect(tuli); tuli.connect(gate); } glide(tuli.frequency, 20000 * Math.pow(.035, k), .3); }
  
  /* STUDIO_ADAPTIVE_MUSIC_V1 */
  const musik = (() => {
    let mode = 'off', timer = 0, step = 0, busM = null, droneO = null, droneG = null, intensity = 0;
    const NOTES = [196,233.1,261.6,293.7,349.2];
    const ROOT = 98;
    const TEMPO = 2.8;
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
    const f = isHov ? 4600 : isBack ? 2028 : 2600;
    try {
      const s = c.createBufferSource(), fl = c.createBiquadFilter(), gn = c.createGain();
      s.buffer = nb; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = 1.6;
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.linearRampToValueAtTime(g, t + 0.002);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.034);
      s.connect(fl); fl.connect(gn); gn.connect(dry);
      s.onended = () => { try { s.disconnect(); fl.disconnect(); gn.disconnect(); } catch (e) { } };
      s.start(t, Math.random()); s.stop(t + 0.054);
      if (!isHov) {
        const o = c.createOscillator(), og = c.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(isBack ? 160 : 200, t);
        o.frequency.exponentialRampToValueAtTime(110, t + 0.038);
        og.gain.setValueAtTime(0.0001, t);
        og.gain.linearRampToValueAtTime(g * 0.65, t + 0.002);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        o.connect(og); og.connect(dry);
        o.onended = () => { try { o.disconnect(); og.disconnect(); } catch (e) { } };
        o.start(t); o.stop(t + 0.05);
      }
    } catch (e) { }
  }
  const api = { ui, musik,  paket, main, ada, tajam, budek, setRoom, init, now, setVol, duck, score, gong, SL, at, once, listen, loop, noise, tone, voice, fx, R, get amb() { return amb; }, get ready() { return !!c; }, get room() { return curRoom; }, set hrtf(v) { hrtf = v; }, suspend, resume };
  /* tanpa perangkat suara gim tetap jalan, hanya bisu */
  const nol = { in: null, move() { }, muffle() { }, gain() { }, kill() { } }, diam = { tajam: () => null, now: () => 0, main: () => null, at: () => nol, once: () => null, loop: () => ({ set() { }, stop() { } }), voice: () => 1 };
  const jaga = (o, k) => { const f = o[k]; o[k] = (...a) => c ? f(...a) : diam[k] ? diam[k]() : undefined; };
  for (const k of ['main', 'tajam', 'now', 'duck', 'gong', 'at', 'once', 'listen', 'loop', 'noise', 'tone', 'voice']) jaga(api, k);
  for (const k in fx) jaga(fx, k);
  return api;
})();
