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
  let c, master, gate, comp, rev, wet, revIn, wetIn, dry, amb, far, farOut, extGain, extLp, nb, vol = 0.8, hrtf = true, lx = 1e9, lz = 0, ly = 0, bis = null, telp = null;
  let paused = false, suspTimer = 0, roomKind = 'luar', bajaMode = false;
  const buang = [];
  const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];

  function init() {
    if (c) { resume(); return; }
    try { c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { c = undefined; return; }
    master = c.createGain(); master.gain.value = vol;
    gate = c.createGain(); gate.gain.value = 1;
    /* pembatas: kompresor lalu pemotong halus, supaya puncak tidak pernah melewati 0,9 */
    comp = c.createDynamicsCompressor(); comp.threshold.value = -9; comp.knee.value = 8; comp.ratio.value = 12; comp.attack.value = 0.002; comp.release.value = 0.18;
    const cap = c.createWaveShaper(), cv = new Float32Array(1025);
    for (let i = 0; i < 1025; i++) { const x = (i - 512) / 512 * 1.6; cv[i] = 0.9 * Math.tanh(x); }
    cap.curve = cv;
    const pre = c.createGain(); pre.gain.value = 0.62;
    master.connect(gate); const _eqL = c.createBiquadFilter(); _eqL.type = 'lowshelf'; _eqL.frequency.value = 78; _eqL.gain.value = 1.6; const _eqM = c.createBiquadFilter(); _eqM.type = 'peaking'; _eqM.frequency.value = 2750; _eqM.Q.value = 0.9; _eqM.gain.value = 1.5; const _eqH = c.createBiquadFilter(); _eqH.type = 'lowpass'; _eqH.frequency.value = 15800; _eqH.Q.value = 0.55; gate.connect(_eqL); _eqL.connect(_eqM); _eqM.connect(_eqH); _eqH.connect(comp); comp.connect(pre); pre.connect(cap); cap.connect(c.destination);

    dry = c.createGain(); dry.gain.value = 1.7; dry.connect(master);
    /* latar lewat tapis lolos-tinggi 62 Hz supaya tidak membuat speaker HP bergetar keruh dan memberi ruang detak jantung */
    amb = c.createGain(); amb.gain.value = 0.62;
    const ambHp = c.createBiquadFilter(); ambHp.type = 'highpass'; ambHp.frequency.value = 62; ambHp.Q.value = 0.6;
    ambDuck = c.createGain(); ambDuck.gain.value = 1; amb.connect(ambDuck); ambDuck.connect(ambHp); ambHp.connect(master);
    /* jalur alam luar (jangkrik, katak, angin, daun) teredam halus saat masuk ke dalam rumah kayu */
    extGain = c.createGain(); extGain.gain.value = 1;
    extLp = c.createBiquadFilter(); extLp.type = 'lowpass'; extLp.frequency.value = 16000; extLp.Q.value = 0.7;
    extGain.connect(extLp); extLp.connect(amb);

    /* ruang: kampung terbuka memantul jauh; dalam rumah kayu lebih sempit & hangat */
    const baja = typeof GAME !== 'undefined' && GAME.ruang === 'baja';
    bajaMode = baja;
    rev = c.createConvolver(); wet = c.createGain(); wet.gain.value = baja ? 1.0 : 0.8; rev.connect(wet); wet.connect(master);
    const sr = c.sampleRate, len = sr * (baja ? 1.1 : 1.5) | 0, ir = c.createBuffer(2, len, sr), modes = [182, 263, 417, 611, 769, 1130, 1580];
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k); let l = 0;
      for (let i = 0; i < len; i++) {
        const t = i / sr, w = Math.random() * 2 - 1;
        if (baja) { l += (w - l) * 0.6; d[i] = l * Math.exp(-t * 7) * 0.8; }
        else { l += (w - l) * 0.3; d[i] = l * Math.exp(-t * 3.4) * 0.34 * Math.min(1, t * 12); }
      }
      if (baja) modes.forEach((f, m) => { const g = 0.05 / (1 + m * 0.35), q = f * (1 + k * 0.004); for (let i = 0; i < len; i++) d[i] += Math.sin(i / sr * 6.2832 * q) * g * Math.exp(-i / sr * (3 + m)); });
      else [0.11, 0.19, 0.31, 0.47].forEach((t, m) => { const o = (t + k * 0.013) * sr | 0; let q = 0; for (let i = 0; i < 900 && o + i < len; i++) { q += (Math.random() * 2 - 1 - q) * 0.35; d[o + i] += q * (1 - i / 900) * (0.9 - m * 0.18); } });
    }
    rev.buffer = ir;

    /* pantulan ruang dalam rumah kayu/anyaman: dekat, rapat, resonansi kayu hangat */
    revIn = c.createConvolver(); wetIn = c.createGain(); wetIn.gain.value = 0; revIn.connect(wetIn); wetIn.connect(master);
    const lenIn = (sr * 0.62) | 0, irIn = c.createBuffer(2, lenIn, sr), woodM = [195, 345, 560, 820];
    for (let k = 0; k < 2; k++) {
      const d = irIn.getChannelData(k); let l = 0;
      for (let i = 0; i < lenIn; i++) {
        const t = i / sr, w = Math.random() * 2 - 1;
        l += (w - l) * 0.42;
        d[i] = l * Math.exp(-t * 7.8) * 0.44 * Math.min(1, t * 50);
      }
      [0.008, 0.017, 0.029, 0.044, 0.068].forEach((t, m) => {
        const o = ((t + k * 0.0028) * sr) | 0; let q = 0;
        for (let i = 0; i < 260 && o + i < lenIn; i++) {
          q += (Math.random() * 2 - 1 - q) * 0.48;
          d[o + i] += q * (1 - i / 260) * (0.72 - m * 0.11);
        }
      });
      woodM.forEach((f, m) => {
        const g = 0.036 / (1 + m * 0.45), q = f * (1 + k * 0.006);
        for (let i = 0; i < lenIn; i++) d[i] += Math.sin(i / sr * 6.2832 * q) * g * Math.exp(-i / sr * (8.5 + m * 2.2));
      });
    }
    revIn.buffer = irIn;

    /* lorong/gema kampung: pantulan panjang dari dua jalur tunda */
    far = c.createGain();
    farOut = c.createGain(); farOut.gain.value = 1; farOut.connect(master);
    const da = c.createDelay(1), db = c.createDelay(1), fa = c.createBiquadFilter(), fb = c.createBiquadFilter(), ga = c.createGain(), gb = c.createGain();
    const pa = c.createStereoPanner ? c.createStereoPanner() : c.createGain(), pb = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
    da.delayTime.value = baja ? 0.23 : 0.36; db.delayTime.value = baja ? 0.37 : 0.52;
    fa.type = fb.type = 'lowpass'; fa.frequency.value = baja ? 850 : 1500; fb.frequency.value = baja ? 600 : 1000;
    ga.gain.value = gb.gain.value = baja ? 0.62 : 0.3;
    if (pa.pan) { pa.pan.value = -0.7; pb.pan.value = 0.7; }
    far.connect(da); da.connect(fa); fa.connect(ga); ga.connect(db); db.connect(fb); fb.connect(gb); gb.connect(da);
    fa.connect(pa); fb.connect(pb); pa.connect(farOut); pb.connect(farOut);

    nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (roomKind !== 'luar') { const rk = roomKind; roomKind = 'luar'; setRoom(rk); }
    muatRekaman();
  }

  const now = () => c ? c.currentTime : 0;
  /* bersih-bersih memakai jam bunyi, jadi ikut berhenti saat jeda */
  const nanti = (s, f) => { if (c) buang.push([now() + s, f]); };
  const sapu = setInterval(() => {
    if (!c || !buang.length) return;
    const n = now();
    for (let i = buang.length - 1; i >= 0; i--) if (buang[i][0] <= n) {
      const fn = buang.splice(i, 1)[0][1];
      try { fn(); } catch (e) { }
    }
  }, 500);
  if (sapu && sapu.unref) sapu.unref();

  /* kirim perubahan hanya bila berarti; antrean lama dibuang agar tidak menumpuk */
  function glide(p, v, t) {
    if (!c || !p) return;
    if (p._v !== undefined && Math.abs(p._v - v) <= Math.max(0.004, Math.abs(p._v) * 0.02) && !(v === 0 && p._v !== 0)) return;
    p._v = v; const n = now();
    if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(n);
    else { const q = p.value; p.cancelScheduledValues(n); p.setValueAtTime(q, n); }
    p.setTargetAtTime(v, n, t);
  }
  function setVol(v) { vol = v; if (c && master) glide(master.gain, v, 0.05); }

  /* jeda dan lanjut tanpa bunyi "klik" */
  function suspend() {
    if (!c || paused) return;
    paused = true;
    clearTimeout(suspTimer);
    const n = now(), g = gate.gain;
    try {
      g.cancelScheduledValues(n);
      g.setValueAtTime(Math.max(0.0001, g.value), n);
      g.linearRampToValueAtTime(0.0001, n + 0.045);
    } catch (e) { }
    suspTimer = setTimeout(() => { if (paused && c && c.state === 'running') c.suspend().catch(() => { }); }, 55);
  }
  function resume() {
    if (!c) return;
    paused = false;
    clearTimeout(suspTimer);
    const up = () => {
      if (paused || !c || !gate) return;
      const n = now(), g = gate.gain;
      try {
        g.cancelScheduledValues(n);
        g.setValueAtTime(Math.max(0.0001, g.value), n);
        g.linearRampToValueAtTime(1, n + 0.06);
      } catch (e) { }
    };
    if (c.state === 'suspended') {
      const p = c.resume();
      if (p && p.then) p.then(up, () => { }); else up();
    } else up();
  }

  function setRoom(kind) {
    const k = kind === 'dalam' ? 'dalam' : 'luar';
    if (k === roomKind && c) return;
    roomKind = k;
    if (!c || !wet || !wetIn) return;
    const dalam = k === 'dalam';
    glide(wet.gain, dalam ? 0.14 : (bajaMode ? 1.0 : 0.8), 0.32);
    glide(wetIn.gain, dalam ? 0.94 : 0.0, 0.32);
    if (farOut) glide(farOut.gain, dalam ? 0.24 : 1.0, 0.32);
    if (extLp) glide(extLp.frequency, dalam ? 1280 : 16000, 0.32);
    if (extGain) glide(extGain.gain, dalam ? 0.52 : 1.0, 0.32);
  }

  function out(node, send = 0.4) {
    node.connect(dry);
    let sg = null;
    if (send) {
      sg = c.createGain(); sg.gain.value = send; node.connect(sg);
      sg.connect(rev);
      if (revIn) sg.connect(revIn);
    }
    return sg;
  }

  /* latar menyingkir sebentar supaya bunyi penting berdiri sendiri */
  function duck(k = 0.8, hold = 0.6) {
    if (!c || !amb) return;
    const n = now(), g = amb.gain;
    g.cancelScheduledValues(n);
    g.setValueAtTime(Math.max(0.0001, g.value), n);
    g.setTargetAtTime(Math.max(0.0001, 0.62 * (1 - k)), n, 0.03);
    g.setTargetAtTime(0.62, n + hold, 0.85);
  }

  /* mempertegas gesekan dan arah datang bunyi (2–5 kHz penting untuk HRTF depan/belakang) */
  function tajam(to, hp = 360, db = 8) {
    if (!c) return null;
    const h = c.createBiquadFilter(), s = c.createBiquadFilter();
    h.type = 'highpass'; h.frequency.value = hp;
    s.type = 'highshelf'; s.frequency.value = 2100; s.gain.value = db;
    h.connect(s); s.connect(to || bus());
    nanti(4.5, () => { try { h.disconnect(); s.disconnect(); } catch (e) { } });
    return h;
  }

  /* sumber bunyi di dunia; .muffle(0..1) meredam di balik tembok */
  const nolSrc = { in: null, move() { }, muffle() { }, gain() { }, kill() { } };
  function at(x, y, z, o = {}) {
    if (!c) return nolSrc;
    const inp = c.createGain(), lp = c.createBiquadFilter(), p = c.createPanner();
    lp.type = 'lowpass'; lp.frequency.value = 18000;
    p.panningModel = hrtf && o.hrtf !== false ? 'HRTF' : 'equalpower';
    p.distanceModel = 'inverse'; p.refDistance = o.ref || 1.2; p.rolloffFactor = o.roll || 1.1;
    inp.gain.value = o.g ?? 1; inp.connect(lp); lp.connect(p);
    if (o.muf) lp.frequency.value = 18000 * Math.pow(0.03, o.muf);
    const sendAmt = (o.send ?? 0.45) * (lx < 1e8 ? Math.min(1.5, 0.75 + Math.hypot(x - lx, z - lz) * 0.03) : 1);
    const rvGain = out(p, sendAmt);
    let farGain = null;
    if (o.far) { farGain = c.createGain(); farGain.gain.value = o.far; lp.connect(farGain); farGain.connect(far); }
    const s = {
      in: inp,
      move(X, Y, Z) {
        if (s.X !== undefined && Math.abs(s.X - X) + Math.abs(s.Z - Z) < 0.03) return;
        s.X = X; s.Z = Z;
        if (p.positionX) { p.positionX.value = X; p.positionY.value = Y; p.positionZ.value = Z; }
        else p.setPosition(X, Y, Z);
      },
      muffle(k) { glide(lp.frequency, 18000 * Math.pow(0.03, k), 0.12); },
      gain(v) { glide(inp.gain, v, 0.1); },
      kill() {
        try { inp.disconnect(); lp.disconnect(); p.disconnect(); if (rvGain) rvGain.disconnect(); if (farGain) farGain.disconnect(); } catch (e) { }
      }
    };
    s.move(x, y, z); return s;
  }
  function once(x, y, z, o, life = 4) {
    if (!c) return null;
    const s = at(x, y, z, o); nanti(life + 0.35, () => s.kill()); return s.in;
  }
  function listen(cam) {
    if (!c || (Math.abs(cam.x - lx) + Math.abs(cam.z - lz) + Math.abs(cam.yaw - ly) < 0.012)) return;
    lx = cam.x; lz = cam.z; ly = cam.yaw;
    const l = c.listener, fx = Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    if (l.positionX) { l.positionX.value = cam.x; l.positionY.value = cam.y; l.positionZ.value = cam.z; l.forwardX.value = fx; l.forwardY.value = 0; l.forwardZ.value = fz; l.upY.value = 1; l.upX.value = 0; l.upZ.value = 0; }
    else { l.setPosition(cam.x, cam.y, cam.z); l.setOrientation(fx, 0, fz, 0, 1, 0); }
  }
  const bus = () => { if (!bis) { bis = c.createGain(); out(bis, 0.35); } return bis; };

  function noise(o) {
    if (!c) return;
    const t = now() + (o.t || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = nb; s.loop = true; s.playbackRate.value = o.rate || 1;
    f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 800, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + o.d);
    f.Q.value = o.q || 0.8;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(o.g || 0.3, t + (o.a || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(f); f.connect(g); g.connect(o.to || bus());
    s.onended = () => { try { s.disconnect(); f.disconnect(); g.disconnect(); } catch (e) { } };
    s.start(t, Math.random()); s.stop(t + o.d + 0.05);
  }
  function tone(o) {
    if (!c) return;
    const t = now() + (o.t || 0), s = c.createOscillator(), g = c.createGain();
    s.type = o.type || 'sine';
    s.frequency.setValueAtTime(o.f, t);
    if (o.f2) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + o.d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(o.g || 0.2, t + (o.a || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(g); g.connect(o.to || bus());
    s.onended = () => { try { s.disconnect(); g.disconnect(); } catch (e) { } };
    s.start(t); s.stop(t + o.d + 0.05);
  }

  /* lapisan suasana terus-menerus */
  const nolLoop = { set() { }, rate() { }, stop() { } };
  function loop(kind, to) {
    if (!c) return nolLoop;
    const g = c.createGain(); g.gain.value = 0;
    const dest = to || ((kind === 'wind' || kind === 'daun') && extGain ? extGain : amb);
    g.connect(dest);
    const nodes = [], all = [g]; let rate = null;
    const osc = (type, f, gg, dest = g) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f; a.gain.value = gg; o.connect(a); a.connect(dest); o.start(); nodes.push(o); all.push(o, a); return [o, a]; };
    const ns = (type, f, q, gg, dest = g) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.value = gg; s.connect(b); b.connect(a); a.connect(dest); s.start(0, Math.random() * 2); nodes.push(s); all.push(s, b, a); return [b, a]; };
    if (kind === 'drone') {
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300; f.Q.value = 3; f.connect(g); all.push(f);
      osc('sawtooth', 55, 0.09, f); osc('sawtooth', 58.4, 0.09, f); osc('sawtooth', 82.1, 0.05, f); osc('sine', 41, 0.16);
      const [b] = ns('lowpass', 210, 1, 0.42);
      const l3 = c.createOscillator(), g3 = c.createGain(); l3.frequency.value = 0.045; g3.gain.value = 150; l3.connect(g3); g3.connect(f.frequency); l3.start(); nodes.push(l3); all.push(l3, g3);
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.07; lg.gain.value = 60; l.connect(lg); lg.connect(b.frequency); l.start(); nodes.push(l); all.push(l, lg);
    } else if (kind === 'hum') { osc('triangle', 50, 0.16); osc('sine', 100, 0.09); osc('sine', 200, 0.03); }
    else if (kind === 'wind') {
      const [b] = ns('bandpass', 380, 1.2, 0.35);
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.11; lg.gain.value = 200; l.connect(lg); lg.connect(b.frequency); l.start(); nodes.push(l); all.push(l, lg);
    } else if (kind === 'daun') {
      /* gemerisik daun pisang & bambu malam yang berhembus pelan dari kiri dan kanan */
      for (const [panV, freq, lfoF] of [[-0.65, 1650, 0.09], [0.65, 2150, 0.13]]) {
        const p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
        if (p.pan) p.pan.value = panV;
        p.connect(g); all.push(p);
        const [b, a] = ns('bandpass', freq, 1.6, 0.11, p);
        const l = c.createOscillator(), lg = c.createGain(), l2 = c.createOscillator(), lg2 = c.createGain();
        l.frequency.value = lfoF; lg.gain.value = 0.085; l.connect(lg); lg.connect(a.gain); l.start();
        l2.frequency.value = lfoF * 1.43; lg2.gain.value = 420; l2.connect(lg2); lg2.connect(b.frequency); l2.start();
        nodes.push(l, l2); all.push(l, lg, l2, lg2);
      }
    } else if (kind === 'fear') {
      osc('sawtooth', 311, 0.013); osc('sawtooth', 329, 0.013); osc('sine', 73, 0.3); osc('triangle', 147, 0.05);
      const l = c.createOscillator(), lg = c.createGain(), a = c.createGain(); a.gain.value = 0.5;
      osc('sawtooth', 620, 0.009, a); a.connect(g); l.frequency.value = 68; lg.gain.value = 0.5; l.connect(lg); lg.connect(a.gain); l.start(); nodes.push(l); all.push(l, lg, a);
    } else if (kind === 'breath') {
      const [, a] = ns('bandpass', 700, 1.4, 0.24);
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.42; lg.gain.value = 0.24; l.connect(lg); lg.connect(a.gain); l.start(); nodes.push(l); all.push(l, lg);
    } else if (kind === 'lorong') {
      for (const [f, q, a, h] of [[92, 14, 1.5, 0.05], [147, 18, 1.1, 0.083], [233, 22, 0.7, 0.037]]) {
        const [b, g2] = ns('bandpass', f, q, a), l = c.createOscillator(), lg = c.createGain(), l2 = c.createOscillator(), lh = c.createGain();
        l.frequency.value = h; lg.gain.value = a * 0.8; l.connect(lg); lg.connect(g2.gain);
        l2.frequency.value = h * 1.7; lh.gain.value = f * 0.05; l2.connect(lh); lh.connect(b.frequency);
        l.start(); l2.start(); nodes.push(l, l2); all.push(l, lg, l2, lh);
      }
    } else if (kind === 'hiss') { ns('highpass', 2600, 0.7, 0.05); ns('bandpass', 900, 1, 0.05); }
    return {
      set(v, t = 0.6) { glide(g.gain, v, t); },
      rate(v) { if (rate) rate(v); },
      stop() {
        glide(g.gain, 0, 0.1);
        nanti(0.65, () => {
          nodes.forEach(n => { try { n.stop(); } catch (e) { } });
          all.forEach(n => { try { n.disconnect(); } catch (e) { } });
        });
      }
    };
  }

  /* jangkrik mengelilingi pendengar dari enam arah. hole(arah) membungkam satu arah: di sana ada yang lewat */
  const nolSer = { set() { }, hole() { }, stop() { } };
  function serangga(jenis) {
    if (!c) return nolSer;
    const g = c.createGain(); g.gain.value = 0; g.connect(extGain || amb);
    const sr = c.sampleRate, k6 = [], bufs = [5, 7, 9].map((s, q) => {
      const b = c.createBuffer(1, sr * s | 0, sr), d = b.getChannelData(0); let t = R(0, 0.4);
      if (jenis === 'katak') while (t < s - 0.6) {
        const f = [290, 410, 335][q] * R(0.95, 1.05), n = 3 + Math.random() * 5 | 0;
        for (let i = 0; i < n; i++) {
          const o = (t + i * 0.13) * sr | 0, L = 0.075 * sr | 0;
          for (let m = 0; m < L && o + m < d.length; m++) {
            const u = m / L, x = m / sr * 6.2832 * f * (1 + 0.06 * Math.sin(u * 3));
            d[o + m] += (Math.sin(x) + 0.6 * Math.sin(x * 2) + 0.35 * Math.sin(x * 3)) * Math.sin(u * 3.1416) * (0.6 + 0.4 * Math.sin(m / sr * 6.2832 * 62)) * 0.08;
          }
        }
        t += n * 0.13 + R(0.5, 1.8);
      } else {
        const f = [4300, 4720, 3920][q];
        while (t < s - 0.3) {
          const n = 3 + (Math.random() * 3 | 0), v = R(0.7, 1);
          for (let i = 0; i < n; i++) {
            const o = (t + i * 0.03) * sr | 0, L = 0.017 * sr | 0;
            for (let m = 0; m < L && o + m < d.length; m++) d[o + m] += Math.sin(m / sr * 6.2832 * f) * Math.pow(Math.sin(m / L * 3.1416), 2) * 0.08 * v;
          }
          t += n * 0.03 + R(0.16, 0.5);
        }
      }
      return b;
    });
    const N = jenis === 'katak' ? 3 : 6;
    for (let i = 0; i < N; i++) {
      const s = c.createBufferSource(), a = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
      s.buffer = bufs[i % 3]; s.loop = true; s.playbackRate.value = 0.97 + i * 0.013;
      s.connect(a); a.connect(p); p.connect(g); s.start(0, i * 0.8);
      k6.push({ s, a, p, r: i * 6.2832 / N });
    }
    return {
      set(v, t = 0.6) { glide(g.gain, v, t); },
      hole(yaw, arah, fokus) {
        for (const q of k6) {
          const w = fokus !== undefined ? fokus + (q.r - 2.1) * 0.12 : q.r, rel = w - yaw;
          if (q.p.pan) glide(q.p.pan, Math.sin(rel) * 0.85, 0.06);
          const e = arah === null ? 9 : Math.abs(Math.atan2(Math.sin(w - arah), Math.cos(w - arah)));
          glide(q.a.gain, (e < 0.95 ? 0 : e < 1.5 ? 0.35 : 1) * (Math.cos(rel) < -0.3 ? 0.72 : 1), 0.12);
        }
      },
      stop() {
        glide(g.gain, 0, 0.1);
        nanti(0.55, () => { k6.forEach(q => { try { q.s.stop(); q.s.disconnect(); q.a.disconnect(); q.p.disconnect(); } catch (e) { } }); try { g.disconnect(); } catch (e) { } });
      }
    };
  }

  /* bilah logam bernada pelog; dua bilah nyaris sama supaya berombak */
  const PELOG = [175, 187.6, 204.5, 239.1, 257.7, 275.4, 303, 345];
  function saron(n, to, g = 0.3, t = 0) {
    if (!c) return;
    const f = PELOG[n % PELOG.length] * 2;
    for (const [m, k, d] of [[1, 1, 1.5], [1.009, 0.6, 1.3], [2.76, 0.32, 0.6], [5.4, 0.13, 0.22]]) tone({ f: f * m, d, g: g * k, t, to });
  }
  function kawat(to) {
    if (!c) return null;
    const a = c.createBiquadFilter(), w = c.createWaveShaper(), b = c.createBiquadFilter(), p = c.createBiquadFilter(), g = c.createGain();
    a.type = 'highpass'; a.frequency.value = 380;
    if (!telp) { telp = new Float32Array(257); for (let i = 0; i < 257; i++) telp[i] = Math.tanh((i - 128) / 128 * 3.2) * 0.8; }
    w.curve = telp; b.type = 'lowpass'; b.frequency.value = 2900; p.type = 'peaking'; p.frequency.value = 1400; p.gain.value = 6; g.gain.value = 0.62;
    a.connect(w); w.connect(b); b.connect(p); p.connect(g); g.connect(to || bus()); return a;
  }

  /* suara manusia semu: satu pita suara melewati tiga rongga yang bergeser mengikuti huruf */
  const FM = { a: [780, 1300, 2600], i: [300, 2250, 3000], u: [330, 820, 2300], e: [500, 1800, 2550], o: [480, 930, 2400] };
  const KS = { t: [3600, 0.03], d: [2600, 0.02], k: [1900, 0.035], g: [1500, 0.025], p: [800, 0.03], b: [500, 0.025], c: [3900, 0.06], j: [3000, 0.05], s: [5600, 0.1], h: [1300, 0.07], f: [4600, 0.07] }, NG = { m: 1, n: 1, l: 1, r: 1, y: 1, w: 1 };
  function voice(text, pitch, to, o = {}) {
    if (!c) return 0.5;
    const step = o.step || 0.15, z = o.size || 1, G = (o.g || 0.5) * (o.whisper ? 1.5 : 1.25), T0 = now() + (o.t || 0) + 0.01, max = o.max || 40;
    const N = (text.match(/[aiueo]/gi) || ['a']).length, n = Math.min(max, N); to = to || bus();
    const s = c.createOscillator(), vg = c.createGain(), br = c.createBufferSource(), bg = c.createGain(), e = c.createGain();
    const kf = c.createBiquadFilter(), kg = c.createGain(), vb = c.createOscillator(), vh = c.createGain();
    const jt = c.createBufferSource(), jl = c.createBiquadFilter(), jg = c.createGain();
    const clean = [s, vg, br, bg, e, kf, kg, vb, vh, jt, jl, jg];
    jt.buffer = nb; jt.loop = true; jl.type = 'lowpass'; jl.frequency.value = 11; jg.gain.value = pitch * 0.55; jt.connect(jl); jl.connect(jg); jg.connect(s.frequency);
    s.type = 'sawtooth'; br.buffer = nb; br.loop = true; bg.gain.value = (o.breath ?? 0.08) * (o.whisper ? 1.3 : 0.8); vg.gain.value = o.whisper ? 0 : 1;
    e.gain.setValueAtTime(0, T0); vb.frequency.value = 5.3; vh.gain.value = pitch * 0.014; vb.connect(vh); vh.connect(s.frequency);
    s.connect(vg); br.connect(bg);
    const F = [0, 1, 2].map(q => {
      const b = c.createBiquadFilter(), a = c.createGain();
      b.type = 'bandpass'; b.Q.value = [6, 9, 10][q]; a.gain.value = [1.5, 1.1, 0.5][q];
      vg.connect(b); bg.connect(b); b.connect(a); a.connect(e); clean.push(b, a);
      return b.frequency;
    });
    e.connect(to); kf.type = 'bandpass'; kf.Q.value = 1.4; kg.gain.setValueAtTime(0, T0); br.connect(kf); kf.connect(kg); kg.connect(to);
    let t = T0, i = 0, lv = 0; const lvl = (v, at) => { e.gain.linearRampToValueAtTime(v, at); lv = v; }; s.frequency.setValueAtTime(pitch, T0);
    for (const ch of text.toLowerCase()) {
      if (i >= n) break;
      if (FM[ch]) {
        const last = i === n - 1, d = step * (last ? 2.1 : R(0.75, 1.15)), p = pitch * (1 + 0.11 * Math.sin(i * 1.7) - 0.15 * i / n) * R(0.98, 1.02);
        F.forEach((f, q) => f.setTargetAtTime(FM[ch][q] * z, t, 0.022));
        s.frequency.linearRampToValueAtTime(p, t + d * 0.35);
        s.frequency.linearRampToValueAtTime(p * (last ? (o.fall || 0.93) : 0.985), t + d);
        lvl(G * R(0.85, 1), t + Math.min(0.04, d * 0.3)); lvl(G * 0.7, t + d * 0.75); if (last) lvl(0, t + d);
        t += d * 0.8; i++;
      } else if (KS[ch]) {
        const [f, d] = KS[ch]; lvl(G * 0.04, t + 0.018); kf.frequency.setValueAtTime(f * Math.sqrt(z), t + 0.018);
        kg.gain.setValueAtTime(0, t + 0.018); kg.gain.linearRampToValueAtTime(G * (d > 0.05 ? 0.3 : 0.55), t + 0.024); kg.gain.linearRampToValueAtTime(0, t + 0.02 + d);
        t += 0.02 + d * 0.8;
      } else if (NG[ch]) { F[0].setTargetAtTime(260 * z, t, 0.012); lvl(G * (ch === 'r' ? 0.2 : 0.42), t + 0.025); t += 0.045; }
      else if (/[.,?!…]/.test(ch)) { lvl(0, t + 0.05); t += ch === ',' ? 0.16 : 0.28; }
      else if (ch === ' ' && lv) { lvl(G * 0.3, t + 0.02); t += 0.025; }
    }
    lvl(0, t + step); const end = t + step + 0.1;
    for (const q of [s, br, vb, jt]) { q.start(T0, ...(q.buffer ? [Math.random() * 1.9] : [])); q.stop(end); }
    nanti(end - now() + 0.25, () => clean.forEach(node => { try { node.disconnect(); } catch (e) { } }));
    return end - T0;
  }

  const fx = {
    step(run, wood) { noise({ f: wood ? 260 : 420, q: 0.9, d: 0.11, g: run ? 0.34 : 0.15 }); noise({ f: 1800, d: 0.04, g: run ? 0.07 : 0.03 }); tone({ f: 88, f2: 52, d: 0.09, g: run ? 0.22 : 0.09 }); },
    click() { noise({ f: 3200, q: 2, d: 0.03, g: 0.22 }); noise({ f: 1700, q: 2, d: 0.03, g: 0.16, t: 0.045 }); },
    door(to) { for (let i = 0; i < 9; i++) tone({ type: 'sawtooth', f: R(170, 260) + i * 14, f2: R(130, 200), d: 0.13, g: 0.05, t: i * 0.075 + R(0, 0.03), to }); noise({ f: 190, d: 0.35, g: 0.6, t: 0.85, to }); tone({ f: 70, f2: 38, d: 0.3, g: 0.45, t: 0.85, to }); },
    drag(to, g = 0.55) { noise({ type: 'lowpass', f: 900, f2: 340, a: 0.2, d: 0.85, g, to }); noise({ f: 2500, f2: 1300, a: 0.25, d: 0.7, g: g * 0.22, to }); for (let i = 0; i < 3; i++) tone({ f: R(700, 1200), f2: R(300, 500), d: 0.05, g: 0.05, t: 0.5 + R(0, 0.45), to }); },
    knock(to, n = 3, gap = 0.42) { for (let i = 0; i < n; i++) { noise({ f: 210, q: 1.6, d: 0.13, g: 1.1, t: i * gap, to }); tone({ f: 120, f2: 70, d: 0.12, g: 0.5, t: i * gap, to }); } },
    tick(to, back) { noise({ f: back ? 1500 : 2700, q: 5, a: back ? 0.05 : 0.001, d: 0.06, g: 0.4, to }); },
    creak(to) { let f = R(210, 300); for (let i = 0; i < 12; i++) tone({ type: 'sawtooth', f: f + Math.sin(i / 2) * 40, d: 0.05, g: 0.09, t: i * 0.05, to }); },
    /* derit batang bambu & kayu rumah kampung kosong di malam hari */
    bambu(to, g = 0.45) {
      const f = R(265, 340);
      tone({ type: 'triangle', f, f2: f * 0.94, d: 0.16, g: g * 0.55, to });
      tone({ type: 'sine', f: f * 1.92, f2: f * 1.84, d: 0.09, g: g * 0.26, to });
      noise({ f: 1900, q: 2.2, d: 0.045, g: g * 0.45, to });
      if (Math.random() < 0.65) {
        const dt2 = R(0.18, 0.34);
        tone({ type: 'triangle', f: f * 1.08, f2: f * 1.02, d: 0.13, g: g * 0.35, t: dt2, to });
        noise({ f: 2200, q: 2, d: 0.04, g: g * 0.3, t: dt2, to });
      }
    },
    kayu(to, g = 0.4) {
      const f = R(135, 195);
      for (let i = 0; i < 7; i++) tone({ type: 'sawtooth', f: f + i * 9 + R(-6, 6), f2: f * 0.88, d: 0.09, g: g * 0.08, t: i * 0.065, to });
      noise({ f: 780, q: 1.8, a: 0.04, d: 0.38, g: g * 0.25, to });
    },
    burung(to, g = 0.22) {
      /* burung malam jauh bernada pelog sendu */
      const f = pick([690, 750, 818]);
      tone({ f, f2: f * 0.91, a: 0.07, d: 0.48, g, to });
      tone({ f: f * 0.85, f2: f * 0.78, a: 0.08, d: 0.62, g: g * 0.78, t: 0.56, to });
    },
    /* hentakan kaku jerami & kayu saat tiba-tiba berhenti ditatap */
    snap(to, g = 0.7) {
      noise({ f: 3400, f2: 1400, q: 1.3, a: 0.004, d: 0.14, g: g * 0.9, to });
      tone({ type: 'triangle', f: 240, f2: 115, d: 0.08, g: g * 0.55, to });
    },
    /* bisikan napas dingin tipis di dekat telinga */
    bisik(to, g = 0.55) {
      noise({ f: 3100, f2: 2200, q: 2.4, a: 0.06, d: 0.42, g: g * 0.55, to });
      noise({ f: 4800, f2: 3600, q: 3, a: 0.08, d: 0.32, g: g * 0.3, t: 0.06, to });
    },
    heart(g = 0.5) { tone({ f: 62, f2: 36, d: 0.16, g }); tone({ f: 54, f2: 32, d: 0.2, g: g * 0.75, t: 0.2 }); },
    whistle(to) { [780, 930, 880, 700].forEach((f, i) => tone({ f, f2: f * 0.97, d: 0.55, a: 0.08, g: 0.16, t: i * 0.5, to })); },
    /* gugus nada yang akarnya berganti, jadi dua kejutan tidak pernah berbunyi sama */
    sting(k = 1) {
      if (!c) return;
      duck(0.9, 0.9);
      const r = pick([92, 98, 104, 110]), b = bus(), f = c.createBiquadFilter(), t = now();
      f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(420, t + 1.5);
      const g = c.createGain(); g.gain.value = 1.9; f.connect(g); g.connect(b);
      for (const m of [1, 1.06, 2.97, 3.18, 5.65, 6.02]) tone({ type: 'sawtooth', f: r * m * 1.03, f2: r * m * R(0.94, 1), d: 1.9, g: 0.26 * k, to: f });
      noise({ f: 3400, f2: 500, q: 0.6, d: 0.5, g: 0.9 * k, to: b });
      tone({ f: 120, f2: 34, d: 0.9, g: 0.9 * k, to: b });
      nanti(2.2, () => { try { f.disconnect(); g.disconnect(); } catch (e) { } });
    },
    drop() { tone({ f: 110, f2: 27, d: 2.2, g: 0.5 }); },
    /* jeritan: dua pita suara yang pecah, didorong lewat rongga mulut */
    scream(k = 1, p0) {
      if (!c) return;
      duck(0.95, 1.1);
      const t = now(), b = bus(), am = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      const p = p0 ? p0 * R(0.94, 1.06) : R(480, 620), up = R(1.25, 1.6), d = 1.5;
      const clean = [am, l, lg];
      am.gain.value = 0.6; l.frequency.setValueAtTime(R(55, 78), t); l.frequency.linearRampToValueAtTime(38, t + d);
      lg.gain.value = 0.45; l.connect(lg); lg.connect(am.gain); am.connect(b); l.start(t); l.stop(t + d);
      const e = c.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(1.7 * k, t + 0.03);
      e.gain.setValueAtTime(1.5 * k, t + 0.55); e.gain.exponentialRampToValueAtTime(0.0001, t + d); e.connect(am); clean.push(e);
      const F = [[950, 3, 1.3], [1750, 4, 1.2], [3100, 4, 0.9]].map(([f, q, g]) => {
        const x = c.createBiquadFilter(), a = c.createGain();
        x.type = 'bandpass'; x.frequency.setValueAtTime(f, t); x.frequency.linearRampToValueAtTime(f * 0.72, t + d);
        x.Q.value = q; a.gain.value = g; x.connect(a); a.connect(e); clean.push(x, a); return x;
      });
      for (const m of [1, 1.034, 1.52]) {
        const s = c.createOscillator(); s.type = 'sawtooth';
        s.frequency.setValueAtTime(p * m * 0.8, t); s.frequency.exponentialRampToValueAtTime(p * m * up, t + 0.14);
        s.frequency.setTargetAtTime(p * m * 0.6, t + 0.5, 0.5); F.forEach(x => s.connect(x)); s.start(t); s.stop(t + d); clean.push(s);
      }
      noise({ type: 'highpass', f: 2200, a: 0.02, d: 1.1, g: 0.5 * k, to: am });
      tone({ f: 88, f2: 30, d: 0.9, g: 0.9 * k, to: b });
      nanti(d + 0.4, () => clean.forEach(node => { try { node.disconnect(); } catch (e2) { } }));
    },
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
    s.buffer = buf[k]; s.playbackRate.value = rate; v.gain.value = g; s.connect(v);
    let sg = null; if (to) v.connect(to); else sg = out(v, o.send ?? 0.35);
    s.onended = () => { try { s.disconnect(); v.disconnect(); if (sg) sg.disconnect(); } catch (e) { } };
    s.start(t0);
    const _vd = buf[k].duration / rate; duckVoice(_vd, o.t || 0); return _vd;
  }

  
  /* STUDIO_ADAPTIVE_MUSIC_V1 */
  const musik = (() => {
    let mode = 'off', timer = 0, step = 0, busM = null, droneO = null, droneG = null, intensity = 0;
    const NOTES = [220,233.1,293.7,329.6,349.2];
    const ROOT = 110;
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
    const f = isHov ? 2800 : isBack ? 1030 : 1320;
    try {
      const s = c.createBufferSource(), fl = c.createBiquadFilter(), gn = c.createGain();
      s.buffer = nb; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = 2.4;
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.linearRampToValueAtTime(g, t + 0.002);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      s.connect(fl); fl.connect(gn); gn.connect(dry);
      s.onended = () => { try { s.disconnect(); fl.disconnect(); gn.disconnect(); } catch (e) { } };
      s.start(t, Math.random()); s.stop(t + 0.050);
      if (!isHov) {
        const o = c.createOscillator(), og = c.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(isBack ? 152 : 190, t);
        o.frequency.exponentialRampToValueAtTime(105, t + 0.038);
        og.gain.setValueAtTime(0.0001, t);
        og.gain.linearRampToValueAtTime(g * 0.65, t + 0.002);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        o.connect(og); og.connect(dry);
        o.onended = () => { try { o.disconnect(); og.disconnect(); } catch (e) { } };
        o.start(t); o.stop(t + 0.05);
      }
    } catch (e) { }
  }
  return { ui, musik, 
    init, now, setVol, setRoom, at, once, listen, loop, serangga, saron, kawat, tajam, PELOG, noise, tone, voice, rekam, duck, fx, R,
    get ready() { return !!c; },
    get room() { return roomKind; },
    set hrtf(v) { hrtf = v; },
    suspend, resume
  };
})();
