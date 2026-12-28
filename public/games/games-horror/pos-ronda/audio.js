'use strict';
/* Semua bunyi disintesis langsung di browser (kecuali rekaman.js dari tempel-suara.html bila diisi).
   Rantai akhir melewati kompresor & pembatas lembut agar kejutan tetap aman di telinga. */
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
  let c, master, gate, comp, rev, revPos, revLuar, wetPos, wetLuar, dry, amb, nb, vol = 0.8, hrtf = true, lx = 1e9, lz = 0, ly = 0;
  let paused = false, suspTimer = 0, roomKind = 'pos';
  const R = (a, b) => a + Math.random() * (b - a);

  function buatIR(dur, damp, pow, gain, taps, pre = 0) {
    const sr = c.sampleRate, len = Math.max(128, (sr * dur) | 0), ir = c.createBuffer(2, len, sr);
    const pN = (sr * pre) | 0;
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k); let l = 0;
      for (let i = 0; i < len; i++) {
        l += (Math.random() * 2 - 1 - l) * damp;
        d[i] = i < pN ? 0 : l * Math.pow(1 - (i - pN) / Math.max(1, len - pN), pow) * gain;
      }
      for (const [ms, amp] of taps) {
        const idx = Math.min(len - 1, Math.max(1, ((ms + k * 2.4) * 0.001 * sr) | 0));
        d[idx] += amp * (k ? -1 : 1);
      }
    }
    return ir;
  }

  function init() {
    if (c) { resume(); return; }
    try { c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { c = undefined; return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } /* iPhone: tetap berbunyi walau tombol senyap aktif */
    master = c.createGain(); master.gain.value = vol;
    gate = c.createGain(); gate.gain.value = 1;
    comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 16; comp.attack.value = 0.002; comp.release.value = 0.2;
    const cap = c.createGain(); cap.gain.value = 0.85;
    /* pembatas puncak lembut agar jeritan atau petir tidak pecah di speaker ponsel */
    const batas = c.createWaveShaper(), kv = new Float32Array(2049);
    for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1, a = Math.abs(x); kv[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.25 * Math.tanh((a - 0.7) / 0.25)); }
    batas.curve = kv;
    master.connect(gate); const _eqL = c.createBiquadFilter(); _eqL.type = 'lowshelf'; _eqL.frequency.value = 78; _eqL.gain.value = 1.6; const _eqM = c.createBiquadFilter(); _eqM.type = 'peaking'; _eqM.frequency.value = 2750; _eqM.Q.value = 0.9; _eqM.gain.value = 1.5; const _eqH = c.createBiquadFilter(); _eqH.type = 'lowpass'; _eqH.frequency.value = 15800; _eqH.Q.value = 0.55; gate.connect(_eqL); _eqL.connect(_eqM); _eqM.connect(_eqH); _eqH.connect(comp); comp.connect(cap); cap.connect(batas); batas.connect(c.destination);
    dry = c.createGain(); dry.connect(master);
    /* saringan 62 Hz pada lapisan suasana agar dengung bawah tidak keruh */
    amb = c.createGain(); { const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 62; hp.Q.value = 0.6; ambDuck = c.createGain(); ambDuck.gain.value = 1; amb.connect(ambDuck); ambDuck.connect(hp); hp.connect(dry); }
    /* dua ruang gema sejajar agar perpindahan pos kayu <-> kuburan terbuka selalu halus tanpa bunyi letup */
    rev = c.createGain(); rev.gain.value = 1;
    revPos = c.createConvolver(); revPos.buffer = buatIR(0.86, 0.28, 4.1, 0.62, [[11, 0.22], [23, 0.14], [38, 0.08]], 0.004);
    wetPos = c.createGain(); wetPos.gain.value = roomKind === 'luar' ? 0.04 : 0.44;
    rev.connect(revPos); revPos.connect(wetPos); wetPos.connect(master);
    revLuar = c.createConvolver(); revLuar.buffer = buatIR(2.25, 0.40, 2.35, 0.72, [[42, 0.12], [116, 0.09], [194, 0.06]], 0.026);
    wetLuar = c.createGain(); wetLuar.gain.value = roomKind === 'luar' ? 0.68 : 0.08;
    rev.connect(revLuar); revLuar.connect(wetLuar); wetLuar.connect(master);
    nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    muatRekaman();
  }

  function setRoom(kind) {
    roomKind = kind === 'luar' ? 'luar' : 'pos';
    if (!c || !wetPos || !wetLuar) return;
    if (roomKind === 'luar') {
      glide(wetPos.gain, 0.04, 0.55);
      glide(wetLuar.gain, 0.68, 0.65);
    } else {
      glide(wetPos.gain, 0.44, 0.55);
      glide(wetLuar.gain, 0.08, 0.55);
    }
  }

  const now = () => c.currentTime;
  /* kirim perubahan hanya bila berarti; antrean lama dibuang agar tidak menumpuk */
  function glide(p, v, t) {
    if (p._v !== undefined && Math.abs(p._v - v) <= Math.max(0.004, Math.abs(p._v) * 0.02) && !(v === 0 && p._v !== 0)) return;
    p._v = v; const n = now();
    if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(n); else { const q = p.value; p.cancelScheduledValues(n); p.setValueAtTime(q, n); }
    p.setTargetAtTime(v, n, t);
  }
  function setVol(v) { vol = v; if (c) master.gain.setTargetAtTime(v, now(), 0.05); }
  function out(node, send = 0.4, toAmb = false) {
    node.connect(toAmb ? amb : dry);
    if (send) { const g = c.createGain(); g.gain.value = send; node.connect(g); g.connect(rev); return g; }
    return null;
  }

  /* jeda & lanjut halus tanpa letupan (click-free) */
  function suspend() {
    if (!c) return;
    paused = true; clearTimeout(suspTimer);
    const t = now();
    gate.gain.cancelScheduledValues(t);
    gate.gain.setValueAtTime(Math.max(0.0001, gate.gain.value), t);
    gate.gain.linearRampToValueAtTime(0.0001, t + 0.045);
    suspTimer = setTimeout(() => { if (paused && c && c.state === 'running') c.suspend().catch(() => { }); }, 60);
  }
  function resume() {
    if (!c) return;
    paused = false; clearTimeout(suspTimer);
    const up = () => {
      if (paused || !c) return;
      const t = now();
      gate.gain.cancelScheduledValues(t);
      gate.gain.setValueAtTime(Math.max(0.0001, gate.gain.value), t);
      gate.gain.linearRampToValueAtTime(1, t + 0.065);
    };
    if (c.state === 'suspended') c.resume().then(up, () => { }); else up();
  }

  /* sumber bunyi di dunia 3D; .muffle(0..1) meredam di balik penghalang */
  function at(x, y, z, o = {}) {
    const inp = c.createGain(), lp = c.createBiquadFilter(), p = c.createPanner();
    lp.type = 'lowpass'; lp.frequency.value = 18000;
    p.panningModel = hrtf && o.hrtf !== false ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.ref || 1.2; p.rolloffFactor = o.roll || 1.1;
    inp.gain.value = o.g ?? 1; inp.connect(lp); lp.connect(p);
    const sendG = out(p, o.send ?? 0.45, !!o.amb);
    let dead = false;
    const s = {
      in: inp,
      move(X, Y, Z) {
        if (dead || (s.X !== undefined && Math.abs(s.X - X) + Math.abs(s.Z - Z) < 0.03 && Math.abs((s.Y || 0) - Y) < 0.03)) return;
        s.X = X; s.Y = Y; s.Z = Z;
        if (p.positionX) { p.positionX.value = X; p.positionY.value = Y; p.positionZ.value = Z; } else p.setPosition(X, Y, Z);
      },
      muffle(k) { if (!dead) glide(lp.frequency, 18000 * Math.pow(0.03, k), 0.12); },
      gain(v) { if (!dead) glide(inp.gain, v, 0.1); },
      kill() {
        if (dead) return; dead = true;
        try { const t = now(); inp.gain.cancelScheduledValues(t); inp.gain.setValueAtTime(Math.max(0.0001, inp.gain.value), t); inp.gain.linearRampToValueAtTime(0.0001, t + 0.04); } catch (e) { }
        setTimeout(() => { try { inp.disconnect(); lp.disconnect(); p.disconnect(); if (sendG) sendG.disconnect(); } catch (e) { } }, 90);
      }
    };
    s.move(x, y, z); return s;
  }
  function once(x, y, z, o, life = 4) { const s = at(x, y, z, o); setTimeout(() => s.kill(), life * 1000); return s.in; }

  /* rekaman suara (rekaman.js base64 atau streaming MP3 dist/); mengembalikan durasi (>0) bila terputar atau 0 bila belum siap */
  const buf = {}, muatPend = {}; let bicara = 0;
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
    let sendG = null; if (to) v.connect(to); else sendG = out(v, o.send ?? 0.35);
    s.onended = () => { try { s.disconnect(); v.disconnect(); if (sendG) sendG.disconnect(); } catch (e) { } };
    s.start(t0);
    if (o.bag) o.bag.push(s);
    const dur = buf[k].duration / rate;
    bicara = Math.max(bicara, t0 + dur);
    const _vd = dur; duckVoice(_vd, o.t || 0); return _vd;
  }
  /* seberapa terbuka mulut yang sedang bicara, 0 sampai 1 */
  function mulut() { if (!c || now() > bicara) return 0; const n = now(); return clampM(Math.abs(Math.sin(n * 13)) * 0.7 + Math.abs(Math.sin(n * 7.3)) * 0.4); }
  const clampM = v => v > 1 ? 1 : v;

  function listen(cam) {
    if (!c || (Math.abs(cam.x - lx) + Math.abs(cam.z - lz) + Math.abs(cam.yaw - ly) < 0.012)) return;
    lx = cam.x; lz = cam.z; ly = cam.yaw; const l = c.listener, fx = Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    if (l.positionX) { l.positionX.value = cam.x; l.positionY.value = cam.y; l.positionZ.value = cam.z; l.forwardX.value = fx; l.forwardY.value = 0; l.forwardZ.value = fz; l.upY.value = 1; l.upX.value = 0; l.upZ.value = 0; }
    else { l.setPosition(cam.x, cam.y, cam.z); l.setOrientation(fx, 0, fz, 0, 1, 0); }
  }

  const bus = (life = 6) => {
    const g = c.createGain(); const sg = out(g, 0.35);
    setTimeout(() => { try { g.disconnect(); if (sg) sg.disconnect(); } catch (e) { } }, life * 1000);
    return g;
  };

  function noise(o) {
    const t = now() + (o.t || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = nb; s.loop = true; s.playbackRate.value = o.rate || 1;
    f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 800, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + o.d);
    f.Q.value = o.q || 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g || 0.3, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(f); f.connect(g); g.connect(o.to || bus((o.t || 0) + o.d + 1.5));
    s.onended = () => { try { s.disconnect(); f.disconnect(); g.disconnect(); } catch (e) { } };
    s.start(t, Math.random()); s.stop(t + o.d + 0.05);
  }
  function tone(o) {
    const t = now() + (o.t || 0), s = c.createOscillator(), g = c.createGain(); s.type = o.type || 'sine';
    s.frequency.setValueAtTime(o.f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + o.d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.g || 0.2, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(g); g.connect(o.to || bus((o.t || 0) + o.d + 1.5));
    s.onended = () => { try { s.disconnect(); g.disconnect(); } catch (e) { } };
    s.start(t); s.stop(t + o.d + 0.05);
  }

  /* lapisan suasana terus-menerus */
  function loop(kind, to) {
    const g = c.createGain(); g.gain.value = 0; g.connect(to || amb);
    const srcs = [], all = [g];
    const osc = (type, f, gg, dest = g) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f; a.gain.value = gg; o.connect(a); a.connect(dest); o.start(); srcs.push(o); all.push(o, a); return [o, a]; };
    const ns = (type, f, q, gg, dest = g) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.value = gg; s.connect(b); b.connect(a); a.connect(dest); s.start(); srcs.push(s); all.push(s, b, a); return [b, a]; };
    let hissF = null, hissMod = null;
    if (kind === 'crickets') {
      for (const [f, r] of [[4300, 17], [4750, 13], [3900, 21]]) {
        const [, a] = osc('sine', f, 0); const l = c.createOscillator(), lg = c.createGain(), l2 = c.createOscillator(), g2 = c.createGain();
        l.type = 'square'; l.frequency.value = r; lg.gain.value = 0.012; l2.frequency.value = R(0.3, 0.7); g2.gain.value = 0.009;
        l.connect(lg); lg.connect(a.gain); l2.connect(g2); g2.connect(lg.gain); l.start(); l2.start(); srcs.push(l, l2); all.push(l, lg, l2, g2);
      }
      ns('bandpass', 5200, 2, 0.012);
    } else if (kind === 'drone') {
      osc('sawtooth', 41, 0.09); osc('sawtooth', 43.4, 0.09); osc('sine', 58, 0.20); const [b] = ns('lowpass', 130, 1, 0.65);
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.07; lg.gain.value = 60; l.connect(lg); lg.connect(b.frequency); l.start(); srcs.push(l); all.push(l, lg);
    } else if (kind === 'hum') { osc('triangle', 50, 0.16); osc('sine', 100, 0.09); osc('sine', 200, 0.03); }
    else if (kind === 'wind') {
      const [b] = ns('bandpass', 360, 1.3, 0.34); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.11; lg.gain.value = 210; l.connect(lg); lg.connect(b.frequency); l.start(); srcs.push(l); all.push(l, lg);
      const [b2] = ns('bandpass', 1100, 2.2, 0.045); const l2 = c.createOscillator(), lg2 = c.createGain(); l2.frequency.value = 0.17; lg2.gain.value = 340; l2.connect(lg2); lg2.connect(b2.frequency); l2.start(); srcs.push(l2); all.push(l2, lg2);
    } else if (kind === 'fear') {
      osc('sawtooth', 311, 0.035); osc('sawtooth', 329, 0.035); osc('sawtooth', 466, 0.022); osc('sine', 73, 0.3);
      const l = c.createOscillator(), lg = c.createGain(), a = c.createGain(); a.gain.value = 0.5; osc('sawtooth', 620, 0.02, a); a.connect(g);
      l.frequency.value = 68; lg.gain.value = 0.5; l.connect(lg); lg.connect(a.gain); l.start(); srcs.push(l); all.push(l, lg, a);
    } else if (kind === 'breath') {
      const [, a] = ns('bandpass', 700, 1.4, 0); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.42; lg.gain.value = 0.5; l.connect(lg); lg.connect(a.gain); l.start(); srcs.push(l); all.push(l, lg);
    } else if (kind === 'rain') { ns('highpass', 1900, 0.5, 0.16); ns('bandpass', 700, 0.6, 0.14); ns('lowpass', 240, 0.7, 0.2); }
    else if (kind === 'static') {
      const [b] = ns('bandpass', 1700, 1.5, 0.12); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.9; lg.gain.value = 700; l.connect(lg); lg.connect(b.frequency); l.start(); srcs.push(l); all.push(l, lg);
      osc('sine', 1180, 0.006);
    } else if (kind === 'hiss') {
      /* desis petromaks bertekanan: kasa pijar halus + badan hangat + getar tekanan */
      const [b1] = ns('highpass', 2700, 0.75, 0.055);
      const [b2] = ns('bandpass', 1050, 1.1, 0.048);
      ns('bandpass', 4800, 1.4, 0.024);
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 2.6; lg.gain.value = 260; l.connect(lg); lg.connect(b2.frequency); l.start();
      srcs.push(l); all.push(l, lg); hissF = b1; hissMod = l;
    }
    return {
      set(v, t = 0.6) { glide(g.gain, v, t); },
      /* tekanan petromaks (0..1): makin rendah, desis makin serak dan tersendat */
      pressure(k) {
        if (hissF) glide(hissF.frequency, 1650 + k * 1400, 0.35);
        if (hissMod) glide(hissMod.frequency, 2.2 + (1 - k) * 5.2, 0.35);
      },
      stop() {
        g.gain.setTargetAtTime(0, now(), 0.08);
        setTimeout(() => {
          srcs.forEach(n => { try { n.stop(); } catch (e) { } });
          all.forEach(n => { try { n.disconnect(); } catch (e) { } });
        }, 450);
      }
    };
  }

  /* senyap mendadak: seluruh suasana hilang sekejap, lalu merayap kembali */
  function duck(s = 2) {
    if (!c) return;
    const t = now(), g = amb.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t);
    g.linearRampToValueAtTime(0.0001, t + 0.11);
    g.setValueAtTime(0.0001, t + s);
    g.linearRampToValueAtTime(1, t + s + 2.5);
  }

  /* musik yang bereaksi pada rasa terancam: gong sumbang, gong terbalik, dan gesekan dawai yang memanjat */
  const SL = [1, 1.148, 1.321, 1.513, 1.743];
  function gong(f, g, rev, to) {
    if (!c) return;
    [[1, 1], [2.03, 0.5], [2.74, 0.42], [4.11, 0.2], [5.43, 0.13]].forEach(([k, a]) =>
      tone({ f: f * k * R(0.995, 1.006), f2: f * k * 0.992, a: rev ? 2.4 : 0.006, d: rev ? 2.75 : 5.5 / Math.sqrt(k), g: g * a, to })
    );
  }
  function score() {
    let n = 3, u = 6, lv = 0;
    return {
      tick(dt, k) {
        if (!c) return;
        lv += (k - lv) * Math.min(1, dt * 1.5); n -= dt; u -= dt;
        if (n < 0) {
          n = R(7, 15) - lv * 5;
          const f = 82 * SL[Math.random() * 5 | 0] * (Math.random() < 0.3 ? 2 : 1);
          gong(f, 0.05 + lv * 0.05, Math.random() < 0.3 + lv * 0.4);
          if (lv > 0.3) gong(f * 1.06, 0.045 * lv, false);
        }
        if (u < 0) {
          u = 2.1;
          if (lv > 0.25) for (let i = 0; i < 3; i++) {
            const f = R(180, 240) * (1 + lv) * SL[i];
            tone({ type: 'sawtooth', f, f2: f * (1.03 + lv * 0.09), a: 1.1, d: 2.6, g: 0.012 + lv * 0.022 });
          }
        }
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
    const dest = to || bus(n * step + 3.5);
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
    bicara = Math.max(bicara, end);
    
    return dur;
  }

  const fx = {
    step(run, wood) { noise({ f: wood ? 260 : 420, q: 0.9, d: 0.11, g: run ? 0.34 : 0.15 }); noise({ f: 1800, d: 0.04, g: run ? 0.07 : 0.03 }); tone({ f: 88, f2: 52, d: 0.09, g: run ? 0.22 : 0.09 }); },
    /* langkah terpisah menurut permukaan: road (kerikil), bam (daun bambu), kubur (tanah basah), atap (genteng/kayu) */
    foot(to, kind = 'road', g = 0.65) {
      if (kind === 'atap') {
        noise({ f: 220, q: 1.4, d: 0.15, g: g * 0.95, to });
        noise({ f: 1450, q: 2.2, d: 0.11, g: g * 0.26, t: 0.03, to });
        tone({ f: 140, f2: 88, d: 0.12, g: g * 0.35, to });
      } else if (kind === 'bam') {
        noise({ type: 'highpass', f: 2400, d: 0.16, g: g * 0.35, to });
        noise({ f: 1450, q: 2.4, d: 0.06, g: g * 0.65, t: 0.02, to });
        tone({ f: 340, f2: 260, d: 0.05, g: g * 0.22, to });
      } else if (kind === 'kubur') {
        noise({ type: 'lowpass', f: 460, f2: 210, d: 0.16, g: g * 0.8, to });
        noise({ f: 1900, q: 1.2, d: 0.09, g: g * 0.16, t: 0.03, to });
        tone({ f: 74, f2: 46, d: 0.11, g: g * 0.42, to });
      } else {
        noise({ f: 520, q: 0.9, d: 0.11, g: g * 0.72, to });
        noise({ f: 2200, q: 1.4, d: 0.06, g: g * 0.18, t: 0.015, to });
        tone({ f: 84, f2: 52, d: 0.09, g: g * 0.4, to });
      }
    },
    /* bambu beradu & gemerisik daun jauh di gelap */
    bamboo(to, g = 0.45) {
      const f = R(270, 390);
      noise({ type: 'highpass', f: 2500, a: 0.18, d: R(0.7, 1.3), g: g * 0.25, to });
      tone({ type: 'triangle', f, f2: f * R(0.86, 0.95), d: 0.16, g: g * 0.28, t: R(0.05, 0.2), to });
      tone({ f: f * 2.18, d: 0.08, g: g * 0.14, t: 0.12, to });
      if (Math.random() < 0.6) {
        const f2 = R(190, 260);
        for (let i = 0; i < 6; i++) tone({ type: 'sawtooth', f: f2 + Math.sin(i) * 28, d: 0.055, g: g * 0.11, t: 0.25 + i * 0.055, to });
      }
    },
    /* petromaks batuk-batuk saat tekanan minyak turun */
    sputter(to, g = 0.55) {
      for (let i = 0; i < 3; i++) {
        const dt = i * R(0.09, 0.15);
        noise({ f: R(1100, 2100), q: 1.8, a: 0.008, d: 0.09, g: g * (0.45 - i * 0.08), t: dt, to });
        tone({ f: R(160, 240), f2: 90, d: 0.08, g: g * 0.16, t: dt, to });
      }
    },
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
      if (rekam('jerit', null, k)) return;
      const t = now(), a = c.createGain(), m = c.createOscillator(), mg = c.createGain(), b = bus(4.5);
      a.gain.value = 0.5; m.frequency.value = 72; mg.gain.value = 0.5; m.connect(mg); mg.connect(a.gain); a.connect(b); m.start(t); m.stop(t + 1.6);
      const sh = c.createWaveShaper(), cv = new Float32Array(257), sg = c.createGain();
      for (let i = 0; i < 257; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 5); }
      sh.curve = cv; sg.gain.value = 0.4 * k; sh.connect(sg); sg.connect(b);
      setTimeout(() => { try { sh.disconnect(); sg.disconnect(); a.disconnect(); m.disconnect(); mg.disconnect(); } catch (e) { } }, 3800);
      for (const p of [390, 415, 588]) voice('aeaa', p * R(0.95, 1.05), sh, { step: 0.36, g: 0.55, breath: 0.7, fall: R(0.6, 1.25), size: 1.15 });
      [610, 655, 912, 1290].forEach(f => tone({ type: 'sawtooth', f, f2: f * R(0.55, 0.8), a: 0.01, d: 1.45, g: 0.32 * k, to: a }));
      noise({ f: 1700, f2: 600, q: 0.5, d: 1.35, g: 0.9 * k, to: a });
      tone({ f: 80, f2: 28, d: 1.2, g: 0.8 * k });
    },
    thunder(far = 0.5) {
      const s = once(R(-9, 9), 8, -14, { ref: 6, send: 0.7 }, 7);
      noise({ type: 'lowpass', f: 700 - far * 450, f2: 60, a: 0.02 + far * 0.3, d: 3.6, g: 1.5 - far * 0.6, to: s });
      noise({ type: 'lowpass', f: 160, f2: 40, a: 0.5, d: 5, g: 1.1, t: 0.3, to: s });
    },
    hum(to) {
      [0, 2, 1, 3, 2, 1, 0, 1, 0].forEach((i, k) => {
        const f = 262 * SL[i];
        tone({ type: 'triangle', f, f2: f * 0.985, a: 0.12, d: 0.78, g: 0.5, t: k * 0.62, to });
        tone({ f: f * 2.01, a: 0.12, d: 0.6, g: 0.1, t: k * 0.62, to });
      });
    },
    /* resonansi kentongan kayu berongga khas ronda kampung */
    kentongan(to, g = 0.8) {
      const f = R(402, 424);
      tone({ type: 'triangle', f, f2: f * 0.92, a: 0.002, d: 0.34, g: g * 0.9, to });
      tone({ type: 'sine', f: f * 1.49, f2: f * 1.42, a: 0.002, d: 0.22, g: g * 0.38, to });
      tone({ type: 'sine', f: f * 2.04, a: 0.001, d: 0.11, g: g * 0.32, to });
      noise({ f: 1280, q: 2.6, a: 0.001, d: 0.055, g: g * 0.65, to });
      noise({ f: 520, q: 3.2, a: 0.002, d: 0.12, g: g * 0.3, to });
    },
    paper() { for (let i = 0; i < 5; i++) noise({ f: R(2500, 5200), d: 0.08, g: 0.08, t: i * 0.04 }); }
  };

  
  /* STUDIO_ADAPTIVE_MUSIC_V1 */
  const musik = (() => {
    let mode = 'off', timer = 0, step = 0, busM = null, droneO = null, droneG = null, intensity = 0;
    const NOTES = [196,220,261.6,293.7,329.6,392];
    const ROOT = 98;
    const TEMPO = 3.1;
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
    const f = isHov ? 3100 : isBack ? 1154 : 1480;
    try {
      const s = c.createBufferSource(), fl = c.createBiquadFilter(), gn = c.createGain();
      s.buffer = nb; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = 2.5;
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.linearRampToValueAtTime(g, t + 0.002);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);
      s.connect(fl); fl.connect(gn); gn.connect(dry);
      s.onended = () => { try { s.disconnect(); fl.disconnect(); gn.disconnect(); } catch (e) { } };
      s.start(t, Math.random()); s.stop(t + 0.048);
      if (!isHov) {
        const o = c.createOscillator(), og = c.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(isBack ? 184 : 230, t);
        o.frequency.exponentialRampToValueAtTime(127, t + 0.038);
        og.gain.setValueAtTime(0.0001, t);
        og.gain.linearRampToValueAtTime(g * 0.65, t + 0.002);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        o.connect(og); og.connect(dry);
        o.onended = () => { try { o.disconnect(); og.disconnect(); } catch (e) { } };
        o.start(t); o.stop(t + 0.05);
      }
    } catch (e) { }
  }
  const api = { ui, musik,  init, now, setVol, setRoom, duck, score, gong, SL, at, once, listen, loop, noise, tone, voice, rekam, mulut, fx, R, get ready() { return !!c; }, get room() { return roomKind; }, set hrtf(v) { hrtf = v; }, suspend, resume };
  /* tanpa perangkat suara gim tetap jalan, hanya bisu */
  const nol = { in: null, move() { }, muffle() { }, gain() { }, kill() { } }, diam = { now: () => 0, at: () => nol, once: () => null, loop: () => ({ set() { }, pressure() { }, stop() { } }), voice: () => 1 };
  const jaga = (o, k) => { const f = o[k]; o[k] = (...a) => c ? f(...a) : diam[k] ? diam[k]() : undefined; };
  for (const k of ['now', 'duck', 'gong', 'at', 'once', 'listen', 'loop', 'noise', 'tone', 'voice']) jaga(api, k);
  for (const k in fx) jaga(fx, k);
  return api;
})();
