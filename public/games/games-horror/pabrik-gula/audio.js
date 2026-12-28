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
  let c, revBus, revL, revP, revO, wetL, wetP, wetO, roomKind = 'pabrik', roomScale = 1, jalur = null, master, comp, dry, amb, ambHp, ambLp, nb, vol = 0.8, hrtf = true, lx = 1e9, lz = 0, ly = 0, jeda = false, suspTok = 0;
  const R = (a, b) => a + Math.random() * (b - a);
  function init() {
    if (c) { resume(); return; }
    try { c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { c = undefined; return; }
    master = c.createGain(); master.gain.value = vol;
    comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 16; comp.attack.value = 0.002; comp.release.value = 0.2;
    const cap = c.createGain(); cap.gain.value = 0.85;
    const _eqL = c.createBiquadFilter(); _eqL.type = 'lowshelf'; _eqL.frequency.value = 78; _eqL.gain.value = 1.6; const _eqM = c.createBiquadFilter(); _eqM.type = 'peaking'; _eqM.frequency.value = 2750; _eqM.Q.value = 0.9; _eqM.gain.value = 1.5; const _eqH = c.createBiquadFilter(); _eqH.type = 'lowpass'; _eqH.frequency.value = 15800; _eqH.Q.value = 0.55; master.connect(_eqL); _eqL.connect(_eqM); _eqM.connect(_eqH); _eqH.connect(comp); comp.connect(cap); cap.connect(c.destination);
    dry = c.createGain(); dry.connect(master);
    amb = c.createGain();
    ambHp = c.createBiquadFilter(); ambHp.type = 'highpass'; ambHp.frequency.value = 62; ambHp.Q.value = 0.7;
    ambLp = c.createBiquadFilter(); ambLp.type = 'lowpass'; ambLp.frequency.value = 18000; ambLp.Q.value = 0.5;
    ambDuck = c.createGain(); ambDuck.gain.value = 1; amb.connect(ambDuck); ambDuck.connect(ambHp); ambHp.connect(ambLp); ambLp.connect(dry);
    /* tiga profil akustik paralel agar perpindahan ruang mulus tanpa klik:
       'loker' (kotak seng sempit), 'pabrik' (aula besi & bata bergema panjang), 'luar' (halaman malam terbuka) */
    const sr = c.sampleRate;
    revBus = c.createGain(); revBus.gain.value = 1;
    const mkRev = (sec, fn) => {
      const len = Math.max(128, (sr * sec) | 0), ir = c.createBuffer(2, len, sr);
      for (let k = 0; k < 2; k++) fn(ir.getChannelData(k), len, sr, k);
      const cv = c.createConvolver(), wg = c.createGain();
      cv.buffer = ir; wg.gain.value = 0.0001;
      revBus.connect(cv); cv.connect(wg); wg.connect(master);
      return [cv, wg];
    };
    [revL, wetL] = mkRev(0.38, (d, len, s, k) => {
      let l = 0; const modes = [215, 355, 585, 895];
      for (let i = 0; i < len; i++) {
        const t = i / s; l += (Math.random() * 2 - 1 - l) * 0.62;
        d[i] = l * Math.exp(-t * 11.5) * 0.52;
      }
      modes.forEach((f, m) => {
        const g = 0.045 / (1 + m * 0.45), q = f * (1 + k * 0.006);
        for (let i = 0; i < len; i++) d[i] += Math.sin(i / s * 6.2832 * q) * g * Math.exp(-i / s * (7.5 + m * 2.2));
      });
    });
    [revP, wetP] = mkRev(2.65, (d, len, s, k) => {
      let l = 0; const truss = [118, 198, 315];
      for (let i = 0; i < len; i++) {
        const t = i / s; l += (Math.random() * 2 - 1 - l) * 0.34;
        d[i] = l * Math.exp(-t * 1.75) * 0.58 * Math.min(1, t * 14);
      }
      truss.forEach((f, m) => {
        const g = 0.022 / (1 + m * 0.5), q = f * (1 + k * 0.005);
        for (let i = 0; i < len; i++) d[i] += Math.sin(i / s * 6.2832 * q) * g * Math.exp(-i / s * (2.4 + m * 0.9));
      });
      [0.068, 0.145, 0.25, 0.41, 0.62].forEach((tm, m) => {
        const o = ((tm + k * 0.011) * s) | 0; let q = 0;
        for (let i = 0; i < 850 && o + i < len; i++) { q += (Math.random() * 2 - 1 - q) * 0.36; d[o + i] += q * (1 - i / 850) * (0.48 - m * 0.07); }
      });
    });
    [revO, wetO] = mkRev(0.72, (d, len, s, k) => {
      let l = 0;
      for (let i = 0; i < len; i++) {
        const t = i / s; l += (Math.random() * 2 - 1 - l) * 0.22;
        d[i] = l * Math.exp(-t * 5.8) * 0.22;
      }
      [0.19, 0.37].forEach((tm, m) => {
        const o = ((tm + k * 0.016) * s) | 0; let q = 0;
        for (let i = 0; i < 700 && o + i < len; i++) { q += (Math.random() * 2 - 1 - q) * 0.28; d[o + i] += q * (1 - i / 700) * (0.34 - m * 0.12); }
      });
    });
    nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyRoom(roomKind, 0.05);
    muatRekaman();
  }
  const now = () => c.currentTime;
  /* kirim perubahan hanya bila berarti; antrean lama dibuang agar tidak menumpuk */
  function glide(p, v, t) { if (p._v !== undefined && Math.abs(p._v - v) <= Math.max(0.004, Math.abs(p._v) * 0.02) && !(v === 0 && p._v !== 0)) return; p._v = v; const n = now(); if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(n); else { const q = p.value; p.cancelScheduledValues(n); p.setValueAtTime(q, n); } p.setTargetAtTime(v, n, t); }
  function setVol(v) { vol = v; if (c && !jeda) { const t = now(); master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(v, t, 0.05); } }
  function suspend() {
    if (!c || jeda) return;
    jeda = true; const tok = ++suspTok, t = now();
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
    master.gain.linearRampToValueAtTime(0.0001, t + 0.045);
    setTimeout(() => { if (c && jeda && tok === suspTok) c.suspend().catch(() => { }); }, 55);
  }
  function resume() {
    if (!c) return;
    jeda = false; suspTok++;
    const naik = () => {
      if (!c || jeda) return;
      const t = now();
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
      master.gain.linearRampToValueAtTime(Math.max(0.0001, vol), t + 0.08);
    };
    const p = c.resume();
    if (p && p.then) p.then(naik, () => { }); else naik();
  }
  function applyRoom(kind, t = 0.25) {
    if (!c || !wetL || !wetP || !wetO) return;
    const isL = kind === 'loker', isO = kind === 'luar', isP = !isL && !isO;
    glide(wetL.gain, isL ? 0.36 : 0.0001, t);
    glide(wetP.gain, isP ? 0.64 * roomScale : 0.0001, t);
    glide(wetO.gain, isO ? 0.28 : 0.0001, t);
    if (dry) glide(dry.gain, isL ? 1.08 : isO ? 1.03 : 1.0, t);
    if (ambLp) glide(ambLp.frequency, isL ? 3200 : 18000, t);
  }
  /* ganti akustik ruang secara mulus: 'loker' (sembunyi sempit), 'pabrik' (aula bergema), 'luar' (halaman malam) */
  function setRoom(kind, scale = 1) {
    const k = kind === 'loker' || kind === 'luar' ? kind : 'pabrik';
    const sc = Math.max(0.55, Math.min(1.15, scale || 1));
    if (k === roomKind && Math.abs(sc - roomScale) < 0.04) return;
    roomKind = k; roomScale = sc;
    applyRoom(k, 0.25);
  }
  /* kompatibilitas lama: 0 sempit, 1 lorong, 2 aula besar */
  function ruang(k) { setRoom(k === 0 ? 'loker' : 'pabrik', k === 1 ? 0.78 : 1); }
  function out(node, send = 0.4) { node.connect(dry); let sg = null; if (send) { sg = c.createGain(); sg.gain.value = send; node.connect(sg); sg.connect(revBus); } return sg; }
  /* sumber bunyi di dunia; .muffle(0..1) meredam di balik tembok */
  function at(x, y, z, o = {}) {
    const inp = c.createGain(), lp = c.createBiquadFilter(), p = c.createPanner();
    lp.type = 'lowpass'; lp.frequency.value = 18000;
    p.panningModel = hrtf && o.hrtf !== false ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 1.2; p.rolloffFactor = o.roll || 1.1;
    inp.gain.value = o.g ?? 1; inp.connect(lp); lp.connect(p); const sg = out(p, o.send ?? 0.45);
    const s = {
      in: inp, move(X, Y, Z) { if (s.X !== undefined && Math.abs(s.X - X) + Math.abs(s.Z - Z) < 0.03) return; s.X = X; s.Z = Z; if (p.positionX) { p.positionX.value = X; p.positionY.value = Y; p.positionZ.value = Z; } else p.setPosition(X, Y, Z); },
      muffle(k) { glide(lp.frequency, 18000 * Math.pow(0.03, k), 0.12); },
      redam(k) { lp.frequency.value = 18000 * Math.pow(0.03, k); lp.frequency._v = undefined; },
      gain(v) { glide(inp.gain, v, 0.1); }, kill() { setTimeout(() => { try { inp.disconnect(); lp.disconnect(); p.disconnect(); if (sg) sg.disconnect(); } catch (e) { } }, 200); }
    };
    s.move(x, y, z); return s;
  }
  function once(x, y, z, o, life = 4) { let m = 0; if (jalur && !(o && o.lurus)) { const q = jalur(x, z); x = q[0]; z = q[1]; m = q[2]; } const s = at(x, y, z, o); if (m > 0.02) s.redam(m); setTimeout(() => s.kill(), life * 1000); return s.in; }
  function listen(cam) {
    if (!c || (Math.abs(cam.x - lx) + Math.abs(cam.z - lz) + Math.abs(cam.yaw - ly) < 0.012)) return; lx = cam.x; lz = cam.z; ly = cam.yaw; const l = c.listener, fx = Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    if (l.positionX) { l.positionX.value = cam.x; l.positionY.value = cam.y; l.positionZ.value = cam.z; l.forwardX.value = fx; l.forwardY.value = 0; l.forwardZ.value = fz; l.upY.value = 1; l.upX.value = 0; l.upZ.value = 0; }
    else { l.setPosition(cam.x, cam.y, cam.z); l.setOrientation(fx, 0, fz, 0, 1, 0); }
  }
  const bus = () => { const g = c.createGain(), sg = out(g, 0.35); setTimeout(() => { try { g.disconnect(); if (sg) sg.disconnect(); } catch (e) { } }, 12000); return g; };
  function noise(o) {
    const t = now() + (o.t || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = nb; s.loop = true; s.playbackRate.value = o.rate || 1; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 800, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.d); f.Q.value = o.q || 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g || 0.3, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(f); f.connect(g); g.connect(o.to || bus()); s.onended = () => { try { s.disconnect(); f.disconnect(); g.disconnect(); } catch (e) { } }; s.start(t, Math.random()); s.stop(t + o.d + 0.05);
  }
  function tone(o) {
    const t = now() + (o.t || 0), s = c.createOscillator(), g = c.createGain(); s.type = o.type || 'sine';
    s.frequency.setValueAtTime(o.f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g || 0.2, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(g); g.connect(o.to || bus()); s.onended = () => { try { s.disconnect(); g.disconnect(); } catch (e) { } }; s.start(t); s.stop(t + o.d + 0.05);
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
    return { set(v, t = 0.6) { glide(g.gain, v, t); }, stop() { g.gain.setTargetAtTime(0, now(), 0.1); setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch (e) { } }); semua.forEach(n => { try { n.disconnect(); } catch (e) { } }); }, 600); } };
  }
  /* senyap mendadak: seluruh suasana hilang sekejap, lalu merayap kembali */
  function duck(s = 2) { if (!c) return; const t = now(), g = amb.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + 0.12); g.setValueAtTime(0.0001, t + s); g.linearRampToValueAtTime(1, t + s + 2.5); }
  /* musik yang bereaksi pada rasa terancam: gong sumbang, gong terbalik, dan gesekan dawai yang memanjat */
  const SL = [1, 1.148, 1.321, 1.513, 1.743];
  function gong(f, g, rev, to) { if (!c) return; [[1, 1], [2.03, 0.5], [2.74, 0.42], [4.11, 0.2], [5.43, 0.13]].forEach(([k, a]) => tone({ f: f * k * R(0.995, 1.006), f2: f * k * 0.992, a: rev ? 2.4 : 0.006, d: rev ? 2.75 : 5.5 / Math.sqrt(k), g: g * a, to })); }
  function score() {
    let n = 3, u = 6, lv = 0;
    return { get lv() { return lv; }, tick(dt, k, bisu) { if (!c) return; if (bisu) { lv *= 1 - Math.min(1, dt * 2); n = Math.max(n, 4); u = Math.max(u, 3); return; }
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
    const dest = to || bus();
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
      const t = now(), a = c.createGain(), m = c.createOscillator(), mg = c.createGain(), b = bus(); a.gain.value = 0.5; m.frequency.value = 72; mg.gain.value = 0.5; m.connect(mg); mg.connect(a.gain); a.connect(b); m.start(t); m.stop(t + 1.6);
      const sh = c.createWaveShaper(), cv = new Float32Array(257), sg = c.createGain(); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 5); } sh.curve = cv; sg.gain.value = 0.4 * k; sh.connect(sg); sg.connect(b); setTimeout(() => { sh.disconnect(); sg.disconnect(); }, 4000);
      for (const p of [390, 415, 588]) voice('aeaa', p * R(0.95, 1.05), sh, { step: 0.36, g: 0.55, breath: 0.7, fall: R(0.6, 1.25), size: 1.15 });
      [610, 655, 912, 1290].forEach(f => tone({ type: 'sawtooth', f, f2: f * R(0.55, 0.8), a: 0.01, d: 1.45, g: 0.32 * k, to: a })); noise({ f: 1700, f2: 600, q: 0.5, d: 1.35, g: 0.9 * k, to: a }); tone({ f: 80, f2: 28, d: 1.2, g: 0.8 * k });
    },
    thunder(far = 0.5) { const s = once(R(-9, 9), 8, -14, { ref: 6, send: 0.7 }, 7); noise({ type: 'lowpass', f: 700 - far * 450, f2: 60, a: 0.02 + far * 0.3, d: 3.6, g: 1.5 - far * 0.6, to: s }); noise({ type: 'lowpass', f: 160, f2: 40, a: 0.5, d: 5, g: 1.1, t: 0.3, to: s }); },
    hum(to, f0 = 262, st = 0.62) { [0, 2, 1, 3, 2, 1, 0, 1, 0].forEach((i, k) => { const f = f0 * SL[i]; tone({ type: 'triangle', f, f2: f * 0.985, a: 0.12, d: st * 1.25, g: 0.5, t: k * st, to }); tone({ f: f * 2.01, a: 0.12, d: st, g: 0.1, t: k * st, to }); }); },
    hirup(to, d = 0.42, g = 1) { noise({ f: 700, f2: 2600, q: 1.4, a: d * 0.85, d: d + 0.03, g: 1.1 * g, to }); },
    kentongan(to, g = 0.8) { tone({ type: 'triangle', f: 415, f2: 385, d: 0.24, g, to }); tone({ f: 830, d: 0.09, g: g * 0.4, to }); noise({ f: 1200, q: 2, d: 0.05, g: g * 0.6, to }); },
    /* derit besi tua & ketel uap yang bergema di ruang pabrik */
    ketel(to, g = 0.75) { const f0 = R(68, 86); tone({ type: 'sawtooth', f: f0, f2: f0 * 0.84, a: 0.45, d: 3.1, g: 0.12 * g, to }); tone({ type: 'triangle', f: f0 * 1.52, f2: f0 * 1.38, a: 0.35, d: 2.6, g: 0.09 * g, to }); tone({ f: f0 * 2.71, f2: f0 * 2.48, a: 0.2, d: 1.9, g: 0.05 * g, to }); noise({ f: 240, f2: 110, q: 2.8, a: 0.35, d: 2.7, g: 0.42 * g, to }); },
    /* desis katup uap ritmis dari pipa atas */
    uapPelan(to, g = 0.55) { noise({ type: 'highpass', f: 2400, f2: 1400, q: 0.9, a: 0.25, d: 1.45, g: 0.55 * g, to }); noise({ f: 980, f2: 520, q: 1.6, a: 0.18, d: 1.1, g: 0.32 * g, to }); },
    /* peluit kuningan mandor pabrik (getar kelereng pendek yang tajam) */
    peluit(to, g = 0.65) { const t = now(), dst = to || bus(), a = c.createGain(), l = c.createOscillator(), lg = c.createGain(); a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(0.22 * g, t + 0.03); a.gain.setValueAtTime(0.22 * g, t + 0.52); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.72); l.frequency.value = 34; lg.gain.value = 0.09 * g; l.connect(lg); lg.connect(a.gain); a.connect(dst); l.start(t); l.stop(t + 0.78); l.onended = () => { try { l.disconnect(); lg.disconnect(); a.disconnect(); } catch (e) { } }; tone({ f: 2420, f2: 2340, a: 0.02, d: 0.68, g: 0.55, to: a }); tone({ f: 2575, f2: 2490, a: 0.02, d: 0.65, g: 0.3, to: a }); noise({ f: 3400, q: 3.2, a: 0.02, d: 0.65, g: 0.38 * g, to: dst }); },
    /* ketukan ujung tongkat besi / cincin lentera di lantai atau pintu loker */
    tongkat(to, g = 0.65) { tone({ f: 1820, f2: 1710, d: 0.14, g: 0.16 * g, to }); tone({ f: 2940, f2: 2780, d: 0.09, g: 0.11 * g, to }); noise({ f: 1450, q: 3.5, d: 0.045, g: 0.5 * g, to }); },
    /* klik penutup seng lentera saat Mandor menyergap dalam gelap */
    tutupLentera(to, g = 0.78) { noise({ f: 2950, q: 4.5, d: 0.032, g: 0.55 * g, to }); tone({ f: 1680, f2: 1420, d: 0.065, g: 0.22 * g, to }); noise({ f: 1950, f2: 900, q: 2.2, d: 0.055, g: 0.42 * g, t: 0.045, to }); noise({ type: 'highpass', f: 2200, f2: 850, a: 0.02, d: 0.22, g: 0.24 * g, t: 0.065, to }); },
    /* penutup lentera dibuka lagi dengan desis nyala minyak */
    bukaLentera(to, g = 0.65) { noise({ f: 2600, q: 4, d: 0.03, g: 0.44 * g, to }); tone({ f: 1420, f2: 1760, d: 0.07, g: 0.16 * g, to }); noise({ type: 'bandpass', f: 1100, f2: 2300, q: 1.2, a: 0.03, d: 0.26, g: 0.3 * g, t: 0.04, to }); },
    /* derit sepatu kulit basah pelan saat Mandor berbalik tanpa lentera */
    sepatuPelan(to, g = 0.55) { noise({ f: 220, q: 1.2, d: 0.13, g: 0.65 * g, to }); tone({ f: 74, f2: 46, d: 0.12, g: 0.42 * g, to }); tone({ type: 'sawtooth', f: R(310, 390), f2: R(240, 290), a: 0.03, d: 0.14, g: 0.09 * g, t: 0.04, to }); noise({ f: 1150, f2: 1900, q: 2.8, a: 0.05, d: 0.15, g: 0.24 * g, t: 0.09, to }); },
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
    s.buffer = buf[k]; s.playbackRate.value = rate; v.gain.value = g; s.connect(v);
    let sg = null; if (to) v.connect(to); else sg = out(v, o.send ?? 0.35);
    s.onended = () => { try { s.disconnect(); v.disconnect(); if (sg) sg.disconnect(); } catch (e) { } };
    s.start(t0);
    const _vd = buf[k].duration / rate; duckVoice(_vd, o.t || 0); return _vd;
  }
  const putus = n => { if (c && n && n.gain) { const t = now(); n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(0, t, 0.015); } };
  
  /* STUDIO_ADAPTIVE_MUSIC_V1 */
  const musik = (() => {
    let mode = 'off', timer = 0, step = 0, busM = null, droneO = null, droneG = null, intensity = 0;
    const NOTES = [164.8,174.6,220,246.9,261.6];
    const ROOT = 82.4;
    const TEMPO = 3.4;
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
    const f = isHov ? 2200 : isBack ? 764 : 980;
    try {
      const s = c.createBufferSource(), fl = c.createBiquadFilter(), gn = c.createGain();
      s.buffer = nb; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = 2;
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.linearRampToValueAtTime(g, t + 0.002);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
      s.connect(fl); fl.connect(gn); gn.connect(dry);
      s.onended = () => { try { s.disconnect(); fl.disconnect(); gn.disconnect(); } catch (e) { } };
      s.start(t, Math.random()); s.stop(t + 0.056);
      if (!isHov) {
        const o = c.createOscillator(), og = c.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(isBack ? 116 : 145, t);
        o.frequency.exponentialRampToValueAtTime(80, t + 0.038);
        og.gain.setValueAtTime(0.0001, t);
        og.gain.linearRampToValueAtTime(g * 0.65, t + 0.002);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        o.connect(og); og.connect(dry);
        o.onended = () => { try { o.disconnect(); og.disconnect(); } catch (e) { } };
        o.start(t); o.stop(t + 0.05);
      }
    } catch (e) { }
  }
  const api = { ui, musik,  putus, jalurDi: (x, z) => jalur ? jalur(x, z) : [x, z, 0], ruang, setRoom, get room() { return roomKind; }, set jalur(f) { jalur = f; }, init, now, setVol, duck, score, gong, SL, at, once, listen, loop, noise, tone, voice, rekam, fx, R, get ready() { return !!c; }, set hrtf(v) { hrtf = v; }, suspend, resume };
  /* tanpa perangkat suara gim tetap jalan, hanya bisu */
  const nol = { in: null, move() { }, muffle() { }, redam() { }, gain() { }, kill() { } }, diam = { now: () => 0, at: () => nol, once: () => null, loop: () => ({ set() { }, stop() { } }), voice: () => 1, rekam: () => 0 };
  const jaga = (o, k) => { const f = o[k]; o[k] = (...a) => c ? f(...a) : diam[k] ? diam[k]() : undefined; };
  for (const k of ['now', 'duck', 'gong', 'at', 'once', 'listen', 'loop', 'noise', 'tone', 'voice', 'rekam']) jaga(api, k);
  for (const k in fx) jaga(fx, k);
  return api;
})();
