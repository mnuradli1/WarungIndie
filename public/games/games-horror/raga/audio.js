'use strict';
/* Bunyi sintesis dan pemutar rekaman tertanam. Tanpa perangkat suara, gim tetap jalan tanpa bunyi. */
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
  let c, master, comp, rev, revG, wet, dry, amb, bed, gate, nb, vol = 0.8, hrtf = true, lx = 1e9, lz = 0, ly = 0, susT = null, curRoom = 'tamu';
  const ROOM_CFG = {
    kamar: { dur: 0.42, lp: 0.28, pow: 4.5, g: 0.30, mix: 0.34, slap: null },
    ubin:  { dur: 1.48, lp: 0.72, pow: 2.35, g: 0.78, mix: 0.86, slap: [0.017, 0.036, 0.059] },
    tamu:  { dur: 1.12, lp: 0.46, pow: 3.1, g: 0.68, mix: 0.56, slap: [0.029] }
  };
  const R = (a, b) => a + Math.random() * (b - a);
  const disc = (...ns) => { for (const n of ns) if (n) try { n.disconnect(); } catch (e) { } };
  function buatIR(cfg) {
    const sr = c.sampleRate, len = Math.max(64, sr * cfg.dur | 0), ir = c.createBuffer(2, len, sr);
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k); let l = 0;
      for (let i = 0; i < len; i++) {
        l += (Math.random() * 2 - 1 - l) * cfg.lp;
        d[i] = l * Math.pow(1 - i / len, cfg.pow) * cfg.g;
      }
      if (cfg.slap) {
        for (let s = 0; s < cfg.slap.length; s++) {
          const idx = Math.min(len - 1, ((cfg.slap[s] + k * 0.004) * sr) | 0);
          d[idx] += (s % 2 ? -1 : 1) * 0.22 * cfg.g / (s + 1);
        }
      }
    }
    return ir;
  }
  function init() {
    if (c) { resume(); return; }
    try { c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { c = undefined; return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } /* iPhone: tetap berbunyi walau tombol senyap aktif */
    master = c.createGain(); master.gain.value = vol;
    comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 16; comp.attack.value = 0.002; comp.release.value = 0.2;
    const cap = c.createGain(); cap.gain.value = 0.85;
    /* pembatas puncak: lurus sampai .7, lalu melengkung dan tidak pernah lewat .95 */
    const batas = c.createWaveShaper(), kv = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1, a = Math.abs(x); kv[i] = Math.sign(x) * (a < .7 ? a : .7 + .25 * Math.tanh((a - .7) / .25)); } batas.curve = kv;
    gate = c.createGain(); gate.gain.value = 1;
    const _eqL = c.createBiquadFilter(); _eqL.type = 'lowshelf'; _eqL.frequency.value = 78; _eqL.gain.value = 1.6; const _eqM = c.createBiquadFilter(); _eqM.type = 'peaking'; _eqM.frequency.value = 2750; _eqM.Q.value = 0.9; _eqM.gain.value = 1.5; const _eqH = c.createBiquadFilter(); _eqH.type = 'lowpass'; _eqH.frequency.value = 15800; _eqH.Q.value = 0.55; master.connect(_eqL); _eqL.connect(_eqM); _eqM.connect(_eqH); _eqH.connect(comp); comp.connect(cap); cap.connect(batas); batas.connect(gate); gate.connect(c.destination);
    dry = c.createGain(); dry.connect(master);
    /* saring 62 Hz pada suasana agar dengung bawah tidak memekakkan speaker ponsel */
    const hpAmb = c.createBiquadFilter(); hpAmb.type = 'highpass'; hpAmb.frequency.value = 62; hpAmb.Q.value = 0.7;
    amb = c.createGain(); ambDuck = c.createGain(); ambDuck.gain.value = 1; amb.connect(ambDuck); ambDuck.connect(hpAmb); hpAmb.connect(dry);
    bed = c.createGain(); bed.connect(dry); /* bed: rekaman suasana */
    /* tiga gema ruang paralel (kamar/lemari rapat, ubin kamar mandi/dapur, ruang tamu/teras) berpindah halus tanpa klik */
    rev = c.createGain(); rev.gain.value = 1;
    wet = c.createGain(); wet.gain.value = 0.5; wet.connect(master);
    revG = {};
    for (const k in ROOM_CFG) {
      const cv = c.createConvolver(), g = c.createGain();
      cv.buffer = buatIR(ROOM_CFG[k]);
      g.gain.value = k === curRoom ? ROOM_CFG[k].mix : 0;
      rev.connect(cv); cv.connect(g); g.connect(wet);
      revG[k] = g;
    }
    nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function setRoom(kind) {
    const k = ROOM_CFG[kind] ? kind : 'tamu';
    if (k === curRoom && c) return;
    curRoom = k;
    if (!c || !revG) return;
    for (const r in revG) glide(revG[r].gain, r === k ? ROOM_CFG[r].mix : 0, 0.22);
  }
  const now = () => c.currentTime;
  /* kirim perubahan hanya bila berarti; antrean lama dibuang agar tidak menumpuk */
  function glide(p, v, t) { if (p._v !== undefined && Math.abs(p._v - v) <= Math.max(0.004, Math.abs(p._v) * 0.02) && !(v === 0 && p._v !== 0)) return; p._v = v; const n = now(); if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(n); else { const q = p.value; p.cancelScheduledValues(n); p.setValueAtTime(q, n); } p.setTargetAtTime(v, n, t); }
  function setVol(v) { vol = v; if (c) master.gain.setTargetAtTime(v, now(), 0.05); }
  function suspend() {
    if (!c) return;
    if (susT) { clearTimeout(susT); susT = null; }
    try {
      const t = now(); gate.gain.cancelScheduledValues(t); gate.gain.setValueAtTime(gate.gain.value, t);
      gate.gain.linearRampToValueAtTime(0.0001, t + 0.035);
    } catch (e) { }
    susT = setTimeout(() => { susT = null; try { c && c.state === 'running' && c.suspend(); } catch (e) { } }, 45);
  }
  function resume() {
    if (!c) return;
    if (susT) { clearTimeout(susT); susT = null; }
    try { if (c.state !== 'running') c.resume(); } catch (e) { }
    try {
      const t = now(); gate.gain.cancelScheduledValues(t); gate.gain.setValueAtTime(Math.max(0.0001, gate.gain.value), t);
      gate.gain.linearRampToValueAtTime(1, t + 0.045);
    } catch (e) { }
  }
  function unduck() {
    if (!c) return;
    const t = now(), rst = (n, v) => { n.gain.cancelScheduledValues(t); n.gain.setValueAtTime(n.gain.value, t); n.gain.linearRampToValueAtTime(v, t + 0.08); };
    rst(amb, 1); rst(bed, 1); rst(dry, 1); rst(wet, 0.5);
  }
  function out(node, send = 0.4) { node.connect(dry); let sg = null; if (send) { sg = c.createGain(); sg.gain.value = send; node.connect(sg); sg.connect(rev); } return sg; }
  /* sumber bunyi di dunia; .muffle(0..1) meredam di balik tembok */
  function at(x, y, z, o = {}) {
    const inp = c.createGain(), lp = c.createBiquadFilter(), p = c.createPanner();
    lp.type = 'lowpass'; lp.frequency.value = 18000;
    p.panningModel = hrtf && o.hrtf !== false ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 1.2; p.rolloffFactor = o.roll || 1.1;
    inp.gain.value = o.g ?? 1; inp.connect(lp); lp.connect(p); const sg = out(p, o.send ?? 0.45);
    const s = {
      in: inp, move(X, Y, Z) { if (s.X !== undefined && Math.abs(s.X - X) + Math.abs(s.Z - Z) < 0.03) return; s.X = X; s.Z = Z; if (p.positionX) { p.positionX.value = X; p.positionY.value = Y; p.positionZ.value = Z; } else p.setPosition(X, Y, Z); },
      muffle(k) { glide(lp.frequency, 18000 * Math.pow(0.03, k), 0.12); },
      gain(v) { glide(inp.gain, v, 0.1); }, kill() { setTimeout(() => disc(inp, lp, p, sg), 200); }
    };
    s.move(x, y, z); return s;
  }
  function once(x, y, z, o, life = 4) { const s = at(x, y, z, o); setTimeout(() => s.kill(), life * 1000); return s.in; }
  function listen(cam) {
    if (!c || (Math.abs(cam.x - lx) + Math.abs(cam.z - lz) + Math.abs(cam.yaw - ly) < 0.012)) return; lx = cam.x; lz = cam.z; ly = cam.yaw; const l = c.listener, fx = Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    if (l.positionX) { l.positionX.value = cam.x; l.positionY.value = cam.y; l.positionZ.value = cam.z; l.forwardX.value = fx; l.forwardY.value = 0; l.forwardZ.value = fz; l.upY.value = 1; l.upX.value = 0; l.upZ.value = 0; }
    else { l.setPosition(cam.x, cam.y, cam.z); l.setOrientation(fx, 0, fz, 0, 1, 0); }
  }
  const bus = () => { const g = c.createGain(), sg = out(g, 0.35); setTimeout(() => disc(g, sg), 12000); return g; };
  function noise(o) {
    const t = now() + (o.t || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = nb; s.loop = true; s.playbackRate.value = o.rate || 1; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 800, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.d); f.Q.value = o.q || 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g || 0.3, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(f); f.connect(g); g.connect(o.to || bus()); s.onended = () => disc(s, f, g); s.start(t, Math.random()); s.stop(t + o.d + 0.05);
  }
  function tone(o) {
    const t = now() + (o.t || 0), s = c.createOscillator(), g = c.createGain(); s.type = o.type || 'sine';
    s.frequency.setValueAtTime(o.f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g || 0.2, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(g); g.connect(o.to || bus()); s.onended = () => disc(s, g); s.start(t); s.stop(t + o.d + 0.05);
  }
  /* lapisan suasana terus-menerus */
  function loop(kind, to) {
    const g = c.createGain(); g.gain.value = 0; g.connect(to || amb); const nodes = [], extra = []; let motor = null;
    const osc = (type, f, gg, dest = g) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f; a.gain.value = gg; o.connect(a); a.connect(dest); o.start(); nodes.push(o); extra.push(a); return [o, a]; };
    const ns = (type, f, q, gg, dest = g) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.value = gg; s.connect(b); b.connect(a); a.connect(dest); s.start(); nodes.push(s); extra.push(b, a); return [b, a, s]; };
    if (kind === 'crickets') {
      for (const [f, r] of [[4300, 17], [4750, 13], [3900, 21]]) { const [, a] = osc('sine', f, 0); const l = c.createOscillator(), lg = c.createGain(), l2 = c.createOscillator(), g2 = c.createGain(); l.type = 'square'; l.frequency.value = r; lg.gain.value = 0.012; l2.frequency.value = R(0.3, 0.7); g2.gain.value = 0.009; l.connect(lg); lg.connect(a.gain); l2.connect(g2); g2.connect(lg.gain); l.start(); l2.start(); nodes.push(l, l2); extra.push(lg, g2); }
      ns('bandpass', 5200, 2, 0.012);
    } else if (kind === 'drone') {
      osc('sawtooth', 41, 0.10); osc('sawtooth', 43.4, 0.10); osc('sine', 58, 0.22); const [b] = ns('lowpass', 130, 1, 0.7);
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.07; lg.gain.value = 60; l.connect(lg); lg.connect(b.frequency); l.start(); nodes.push(l); extra.push(lg);
    } else if (kind === 'hum') { osc('triangle', 50, 0.16); osc('sine', 100, 0.09); osc('sine', 200, 0.03); }
    else if (kind === 'wind') { const [b] = ns('bandpass', 380, 1.2, 0.35); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.11; lg.gain.value = 200; l.connect(lg); lg.connect(b.frequency); l.start(); nodes.push(l); extra.push(lg); }
    else if (kind === 'fear') { osc('sawtooth', 311, 0.035); osc('sawtooth', 329, 0.035); osc('sawtooth', 466, 0.022); osc('sine', 73, 0.3); const l = c.createOscillator(), lg = c.createGain(), a = c.createGain(); a.gain.value = 0.5; osc('sawtooth', 620, 0.02, a); a.connect(g); l.frequency.value = 68; lg.gain.value = 0.5; l.connect(lg); lg.connect(a.gain); l.start(); nodes.push(l); extra.push(lg, a); }
    else if (kind === 'breath') { const [, a] = ns('bandpass', 700, 1.4, 0); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.42; lg.gain.value = 0.5; l.connect(lg); lg.connect(a.gain); l.start(); nodes.push(l); extra.push(lg); }
    else if (kind === 'rain') { ns('highpass', 1900, 0.5, 0.16); ns('bandpass', 700, 0.6, 0.14); ns('lowpass', 240, 0.7, 0.2); }
    else if (kind === 'static') { const [b] = ns('bandpass', 1700, 1.5, 0.12); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.9; lg.gain.value = 700; l.connect(lg); lg.connect(b.frequency); l.start(); nodes.push(l); extra.push(lg); osc('sine', 1180, 0.006); }
    else if (kind === 'hiss') { ns('highpass', 2600, 0.7, 0.05); ns('bandpass', 900, 1, 0.05); const [mo] = osc('triangle', 148, 0.014); motor = mo; }
    return {
      set(v, t = 0.6) { glide(g.gain, v, t); },
      laju(v, t = 0.12) { if (motor) glide(motor.frequency, 148 * v, t); },
      stop() { g.gain.setTargetAtTime(0, now(), 0.1); setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch (e) { } disc(n); }); extra.forEach(n => disc(n)); disc(g); }, 550); }
    };
  }
  /* senyap mendadak: seluruh suasana hilang sekejap, lalu merayap kembali */
  function redam(n, s, naik, ke = 1) { const t = now(), g = n.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + 0.1); g.setValueAtTime(0.0001, t + s); g.linearRampToValueAtTime(ke, t + s + naik); }
  /* semua: benar-benar tidak ada bunyi apa pun, termasuk rekaman yang sedang berjalan dan gemanya */
  function duck(s = 2, semua) { if (!c) return; redam(amb, s, 2.5); redam(bed, s, 2.5); if (semua) { redam(dry, s, 0.03); redam(wet, s, 0.03, 0.5); } }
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
    const v = (text.toLowerCase().match(/[aiueo]/g) || ['a']).slice(0, o.max || 28), step = o.step || 0.15; let t = o.t || 0; const n = v.length; to = to || bus();
    v.forEach((k, i) => {
      const T = now() + t, d = step * (i === n - 1 ? 2.4 : R(0.8, 1.2)), p = pitch * (1 + 0.12 * Math.sin(i * 1.7) - 0.14 * i / n);
      const s = c.createOscillator(), e = c.createGain(); s.type = 'sawtooth'; s.frequency.setValueAtTime(p, T); s.frequency.linearRampToValueAtTime(p * (o.fall || 0.93), T + d);
      e.gain.setValueAtTime(0.0001, T); e.gain.linearRampToValueAtTime((o.g || 0.5) * (o.whisper ? 2.4 : 1.35), T + d * 0.25); e.gain.linearRampToValueAtTime(0.0001, T + d);
      const br = c.createBufferSource(), bg = c.createGain(), tmp = [s, br, bg, e]; br.buffer = nb; br.loop = true; bg.gain.value = o.breath ?? 0.08; br.connect(bg);
      FM[k].forEach((f, q) => { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f * (o.size || 1); b.Q.value = 7; const a = c.createGain(); a.gain.value = q ? 0.5 : 1; if (!o.whisper) s.connect(b); bg.connect(b); b.connect(a); a.connect(e); tmp.push(b, a); });
      e.connect(to); s.onended = () => disc(...tmp); s.start(T); s.stop(T + d + 0.02); br.start(T, Math.random()); br.stop(T + d + 0.02); t += d * 0.92;
    });
    return t - (o.t || 0);
  }
  /* ---------- rekaman tertanam / streaming MP3 (dist) ----------
     dibuka saat dibutuhkan, dan yang lama dilepas lagi agar hemat memori */
  const buf = new Map(), nanti = new Map();
  const getRK = () => typeof REKAMAN !== 'undefined' ? REKAMAN : (window.REKAMAN || null);
  const getRD = () => typeof REKAMAN_D !== 'undefined' ? REKAMAN_D : (window.REKAMAN_D || {});
  const simpanBuf = (k, b) => {
    nanti.delete(k);
    if (!b) return null;
    buf.set(k, b);
    if (buf.size > 44) for (const q of buf.keys()) { if (!/^(l_|m_|langkah|lb|lt|jamD|tetes|kulkas|radio)/.test(q)) { buf.delete(q); break; } }
    return b;
  };
  function muat(k) {
    if (!c) return Promise.resolve(null);
    if (buf.has(k)) { const b = buf.get(k); buf.delete(k); buf.set(k, b); return Promise.resolve(b); }
    if (nanti.has(k)) return nanti.get(k);
    const RK = getRK(), urlBase = window.REKAMAN_URL, RD = getRD();
    if (RK && RK[k]) {
      const p = new Promise(ok => { try { const s = atob(RK[k]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); c.decodeAudioData(a.buffer, b => ok(simpanBuf(k, b)), () => ok(simpanBuf(k, null))); } catch (e) { ok(simpanBuf(k, null)); } });
      nanti.set(k, p); return p;
    }
    if (urlBase && RD[k]) {
      const p = fetch(urlBase + k + '.mp3')
        .then(r => r.ok ? r.arrayBuffer() : null)
        .then(ab => ab ? new Promise(ok => c.decodeAudioData(ab, b => ok(simpanBuf(k, b)), () => ok(simpanBuf(k, null)))) : simpanBuf(k, null))
        .catch(() => simpanBuf(k, null));
      nanti.set(k, p); return p;
    }
    return Promise.resolve(null);
  }
  const siap = (...k) => k.forEach(muat), lama = k => getRD()[k] || 2;
  /* o: to, g, rate, loop, a (masuk pelan), dari (detik), saring: 'telepon'|'tembok'|'dalam', balik */
  function main(k, o = {}) {
    const g = c.createGain(), t0 = now(), chain = [g]; let src = null, mati = false; g.gain.setValueAtTime(o.a ? .0001 : (o.g ?? 1), t0); if (o.a) g.gain.linearRampToValueAtTime(o.g ?? 1, t0 + o.a); let ujung = g; const F = (type, f, q = .7) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; ujung.connect(b); ujung = b; chain.push(b); };
    if (o.saring === 'telepon') { F('highpass', 420); F('lowpass', 2700); F('peaking', 1500, 1.2); } else if (o.saring === 'tembok') F('lowpass', o.f || 700); else if (o.saring === 'dalam') { F('lowpass', 1800); F('highpass', 90); }
    const tujuan = o.to || (o.suasana ? bed : o.kering ? dry : bus()); ujung.connect(tujuan);
    const bersihkan = () => { disc(src, ...chain); src = null; };
    const jalan = b => { if (mati || !b) { if (mati) bersihkan(); return; } src = c.createBufferSource(); src.buffer = o.balik ? balik(k, b) : b; src.playbackRate.value = o.rate || 1; src.loop = !!o.loop; if (o.loop) { src.loopStart = .03; src.loopEnd = b.duration - .03; } src.connect(g); src.start(now() + (o.t || 0), o.dari || 0); if (!o.loop && !o.suasana && b.duration > 0.25) duckVoice(b.duration / (o.rate || 1), o.t || 0); src.onended = () => setTimeout(bersihkan, 60); };
    if (buf.has(k)) jalan(buf.get(k)); else muat(k).then(jalan);
    return { d: lama(k) / (o.rate || 1), set(v, t = .3) { glide(g.gain, v, t); }, laju(v, t = .3) { if (src) glide(src.playbackRate, v, t); }, stop(t = .15) { if (mati) return; mati = true; const n = now(); g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, t / 3); setTimeout(() => { try { src && src.stop(); } catch (e) { } bersihkan(); }, t * 1000 + 80); } };
  }
  const bal = new Map(); function balik(k, b) { if (bal.has(k)) return bal.get(k); const d = c.createBuffer(1, b.length, b.sampleRate), x = b.getChannelData(0), y = d.getChannelData(0); for (let i = 0; i < x.length; i++) y[i] = x[x.length - 1 - i]; bal.set(k, d); return d; }
  const ada = k => !!(getRK()?.[k] || (window.REKAMAN_URL && getRD()[k]));
  const fx = {
    step(run, wood) { noise({ f: wood ? 260 : 420, q: 0.9, d: 0.11, g: run ? 0.34 : 0.15 }); noise({ f: 1800, d: 0.04, g: run ? 0.07 : 0.03 }); tone({ f: 88, f2: 52, d: 0.09, g: run ? 0.22 : 0.09 }); },
    click() { noise({ f: 3200, q: 2, d: 0.03, g: 0.22 }); noise({ f: 1700, q: 2, d: 0.03, g: 0.16, t: 0.045 }); },
    door(to) { for (let i = 0; i < 9; i++) tone({ type: 'sawtooth', f: R(170, 260) + i * 14, f2: R(130, 200), d: 0.13, g: 0.05, t: i * 0.075 + R(0, 0.03), to }); noise({ f: 190, d: 0.35, g: 0.6, t: 0.85, to }); tone({ f: 70, f2: 38, d: 0.3, g: 0.45, t: 0.85, to }); },
    drag(to, g = 0.55) { g *= 2.6; noise({ type: 'lowpass', f: 900, f2: 340, a: 0.2, d: 0.85, g, to }); noise({ f: 2500, f2: 1300, a: 0.25, d: 0.7, g: g * 0.22, to }); for (let i = 0; i < 3; i++) tone({ f: R(700, 1200), f2: R(300, 500), d: 0.05, g: 0.05, t: 0.5 + R(0, 0.45), to }); },
    knock(to, n = 3, gap = 0.42) { for (let i = 0; i < n; i++) { noise({ f: 210, q: 1.6, d: 0.13, g: 1.1, t: i * gap, to }); tone({ f: 120, f2: 70, d: 0.12, g: 0.5, t: i * gap, to }); } },
    tick(to, back) { noise({ f: back ? 1500 : 2700, q: 5, a: back ? 0.05 : 0.001, d: 0.06, g: 0.4, to }); },
    creak(to) { let f = R(210, 300); for (let i = 0; i < 12; i++) tone({ type: 'sawtooth', f: f + Math.sin(i / 2) * 40, d: 0.05, g: 0.2, t: i * 0.05, to }); },
    heart(g = 0.5) { tone({ f: 62, f2: 36, d: 0.16, g }); tone({ f: 54, f2: 32, d: 0.2, g: g * 0.75, t: 0.2 }); },
    whistle(to) { [780, 930, 880, 700].forEach((f, i) => tone({ f, f2: f * 0.97, d: 0.55, a: 0.08, g: 0.16, t: i * 0.5, to })); },
    sting(k = 1) { [98, 103.8, 147, 311, 329].forEach(f => tone({ type: 'sawtooth', f, d: 1.7, g: 0.10 * k })); noise({ f: 500, f2: 120, d: 1.1, g: 0.55 * k }); },
    drop() { tone({ f: 110, f2: 27, d: 2.2, g: 0.5 }); },
    scream(k = 1) {
      const t = now(), a = c.createGain(), m = c.createOscillator(), mg = c.createGain(), b = bus(); a.gain.value = 0.5; m.frequency.value = 72; mg.gain.value = 0.5; m.connect(mg); mg.connect(a.gain); a.connect(b); m.onended = () => disc(m, mg, a); m.start(t); m.stop(t + 1.6);
      const sh = c.createWaveShaper(), cv = new Float32Array(257), sg = c.createGain(); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 5); } sh.curve = cv; sg.gain.value = 0.4 * k; sh.connect(sg); sg.connect(b); setTimeout(() => disc(sh, sg), 4000);
      for (const p of [390, 415, 588]) voice('aeaa', p * R(0.95, 1.05), sh, { step: 0.36, g: 0.55, breath: 0.7, fall: R(0.6, 1.25), size: 1.15 });
      [610, 655, 912, 1290].forEach(f => tone({ type: 'sawtooth', f, f2: f * R(0.55, 0.8), a: 0.01, d: 1.45, g: 0.32 * k, to: a })); noise({ f: 1700, f2: 600, q: 0.5, d: 1.35, g: 0.9 * k, to: a }); tone({ f: 80, f2: 28, d: 1.2, g: 0.8 * k });
    },
    thunder(far = 0.5) { const s = once(R(-9, 9), 8, -14, { ref: 6, send: 0.7 }, 7); noise({ type: 'lowpass', f: 700 - far * 450, f2: 60, a: 0.02 + far * 0.3, d: 3.6, g: 1.5 - far * 0.6, to: s }); noise({ type: 'lowpass', f: 160, f2: 40, a: 0.5, d: 5, g: 1.1, t: 0.3, to: s }); },
    hum(to) { [0, 2, 1, 3, 2, 1, 0, 1, 0].forEach((i, k) => { const f = 262 * SL[i]; tone({ type: 'triangle', f, f2: f * 0.985, a: 0.12, d: 0.78, g: 0.5, t: k * 0.62, to }); tone({ f: f * 2.01, a: 0.12, d: 0.6, g: 0.1, t: k * 0.62, to }); }); },
    kentongan(to, g = 0.8) { tone({ type: 'triangle', f: 415, f2: 385, d: 0.24, g, to }); tone({ f: 830, d: 0.09, g: g * 0.4, to }); noise({ f: 1200, q: 2, d: 0.05, g: g * 0.6, to }); },
    paper() { for (let i = 0; i < 5; i++) noise({ f: R(2500, 5200), d: 0.08, g: 0.08, t: i * 0.04 }); },
    /* mekanik pemutar kaset VHS: klik tombol solenoid, gulung pita, dan gesek kepala magnetik */
    vhsBtn(kind = 'play') {
      const f1 = kind === 'pause' ? 1450 : kind === 'jump' ? 2400 : kind === 'eject' ? 920 : 1950;
      noise({ f: f1, q: 2.6, d: 0.028, g: 0.28, to: dry });
      tone({ type: 'triangle', f: kind === 'eject' ? 120 : 195, f2: 75, d: 0.048, g: 0.22, to: dry });
      noise({ f: f1 * 0.55, q: 1.8, d: 0.036, g: 0.16, t: 0.042, to: dry });
      if (kind === 'eject') tone({ type: 'sawtooth', f: 220, f2: 140, d: 0.16, g: 0.07, t: 0.06, to: dry });
    },
    vhsTrack() {
      noise({ f: 2900, f2: 1350, q: 1.2, d: 0.11, g: 0.16, to: dry });
      tone({ type: 'sawtooth', f: 340, f2: 520, d: 0.09, g: 0.05, to: dry });
    }
  };
  
  /* STUDIO_ADAPTIVE_MUSIC_V1 */
  const musik = (() => {
    let mode = 'off', timer = 0, step = 0, busM = null, droneO = null, droneG = null, intensity = 0;
    const NOTES = [207.7,233.1,261.6,311.1,349.2];
    const ROOT = 103.8;
    const TEMPO = 3;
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
    const f = isHov ? 3900 : isBack ? 1677 : 2150;
    try {
      const s = c.createBufferSource(), fl = c.createBiquadFilter(), gn = c.createGain();
      s.buffer = nb; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = 3.1;
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.linearRampToValueAtTime(g, t + 0.002);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
      s.connect(fl); fl.connect(gn); gn.connect(dry);
      s.onended = () => { try { s.disconnect(); fl.disconnect(); gn.disconnect(); } catch (e) { } };
      s.start(t, Math.random()); s.stop(t + 0.045);
      if (!isHov) {
        const o = c.createOscillator(), og = c.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(isBack ? 208 : 260, t);
        o.frequency.exponentialRampToValueAtTime(143, t + 0.038);
        og.gain.setValueAtTime(0.0001, t);
        og.gain.linearRampToValueAtTime(g * 0.65, t + 0.002);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        o.connect(og); og.connect(dry);
        o.onended = () => { try { o.disconnect(); og.disconnect(); } catch (e) { } };
        o.start(t); o.stop(t + 0.05);
      }
    } catch (e) { }
  }
  const api = { ui, musik,  init, main, siap, ada, lama, now, setVol, setRoom, duck, unduck, score, gong, SL, at, once, listen, loop, noise, tone, voice, fx, R, get ready() { return !!c; }, get room() { return curRoom; }, set hrtf(v) { hrtf = v; }, suspend, resume };
  /* tanpa perangkat suara gim tetap jalan, hanya bisu */
  const nol = { in: null, move() { }, muffle() { }, gain() { }, kill() { } }, diam = { main: () => ({ d: 2, set() { }, laju() { }, stop() { } }), siap: () => { }, now: () => 0, at: () => nol, once: () => null, loop: () => ({ set() { }, laju() { }, stop() { } }), voice: () => 1 };
  const jaga = (o, k) => { const f = o[k]; o[k] = (...a) => c ? f(...a) : diam[k] ? diam[k]() : undefined; };
  for (const k of ['main', 'siap', 'now', 'duck', 'unduck', 'gong', 'at', 'once', 'listen', 'loop', 'noise', 'tone', 'voice']) jaga(api, k);
  for (const k in fx) jaga(fx, k);
  return api;
})();
