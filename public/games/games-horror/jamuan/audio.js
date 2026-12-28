/* JAMUAN - mesin suara. Rekaman (suara.js) dipakai bila ada; tanpa itu, semua suara dibuat lewat kode. */
'use strict';
const BUNYI = (() => {
  /* STUDIO_MASTER_EQ_V1 */
  let alamDuck = null, duckVoiceEnd = 0;
  let C = null, induk, kompresor, musik, efek, alam, suaraOrang, ruang, ruangHalaman, ruangTunduk, gHalaman, gTunduk, ruangKini = 'halaman', siap = false, volume = .8, tigaD = true, lembut = false, sedangJeda = false, jedaTimer = null; const buf = {}, putaran = {}; let ujung = null;
  const ada = typeof SUARA !== 'undefined';
  const R = Math.random;
  function lepas(n) { try { n && n.disconnect(); } catch (e) { /* sudah terlepas */ } }
  function pasangLepas(s, daftar, indukG) {
    if (indukG && indukG._simpul) indukG._ref = (indukG._ref || 0) + 1;
    s.onended = () => {
      lepas(s);
      for (const n of daftar) lepas(n);
      if (indukG && indukG._simpul && --indukG._ref <= 0) { for (const n of indukG._simpul) lepas(n); indukG._simpul = null; }
    };
  }
  function derau(d, warna = 0) { const n = Math.floor(C.sampleRate * d), b = C.createBuffer(1, n, C.sampleRate), a = b.getChannelData(0); let p = 0; for (let i = 0; i < n; i++) { const w = R() * 2 - 1; if (warna === 1) { p = p * .985 + w * .15; a[i] = p; } else if (warna === 2) { p = (p + .02 * w) / 1.02; a[i] = p * 3.2; } else { a[i] = w; } } return b; }
  /* base64 dibuka sedikit demi sedikit selagi menu tampil, atau streaming MP3 (dist) agar layar pertama muncul seketika */
  const mentah = {}, binSedang = {};
  const bukaKlip = k => { if (!mentah[k]) { const s = atob(SUARA[k].split(',')[1]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); mentah[k] = u.buffer; } return mentah[k]; };
  const dekodeKlip = (k, ab) => { if (!C || !ab || buf[k]) return; try { C.decodeAudioData(ab.slice(0), b => { buf[k] = ['tonggeret', 'makan', 'lalat', 'kain'].includes(k) ? jahit(b) : b; }, () => { }); } catch (e) { /* pakai suara buatan */ } };
  let binJalan = false, binSelesai = 0;
  function muatBinSemua() {
    const urlBase = window.SUARA_URL, daftar = window.SUARA_LIST;
    if (binJalan || !urlBase || !Array.isArray(daftar) || !daftar.length) return;
    binJalan = true;
    const prio = ['tonggeret', 'makan', 'lalat', 'kain', 'musik', 'tawa', 'tawa2', 'jerit', 'kesiap', 'kursi', 'tepuk', 'kunyah', 'endus'];
    const antre = [...prio.filter(k => daftar.includes(k)), ...daftar.filter(k => !prio.includes(k))];
    let idx = 0;
    const total = antre.length;
    const tarik = () => {
      if (idx >= total) { if (window.Warung) window.Warung.toast('Rekaman suara siap.', true); return; }
      const k = antre[idx++];
      if (mentah[k] || buf[k] || binSedang[k]) { binSelesai++; tarik(); return; }
      binSedang[k] = true;
      fetch(urlBase + k + '.mp3')
        .then(r => r.ok ? r.arrayBuffer() : null)
        .then(ab => {
          binSelesai++;
          if (ab) { mentah[k] = ab; if (C) dekodeKlip(k, ab); }
          if (C && window.Warung && binSelesai < total && binSelesai % 8 === 0) {
            window.Warung.toast(`Memuat suara… ${Math.round(binSelesai / total * 100)}%`);
          }
        })
        .catch(() => { binSelesai++; })
        .finally(() => { delete binSedang[k]; tarik(); });
    };
    for (let w = 0; w < 4; w++) tarik();
  }
  function siapkan() {
    if (window.SUARA_URL && Array.isArray(window.SUARA_LIST)) { muatBinSemua(); return; }
    if (!ada) return;
    const n = Object.keys(SUARA);
    (function lagi() { if (C) return; const t = performance.now(); while (n.length && performance.now() - t < 5) { try { bukaKlip(n.pop()); } catch (e) { /* */ } } if (n.length) setTimeout(lagi, 30); })();
  }
  function buatIR(dur, jenis) {
    const sr = C.sampleRate, n = Math.max(64, Math.floor(sr * dur)), b = C.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const a = b.getChannelData(c);
      let lp = 0;
      const pantul = jenis === 'tunduk'
        ? [[.004 + c * .0012, .55], [.009 + c * .0016, -.42], [.016 + c * .002, .32], [.024 + c * .0018, -.22]]
        : [[.018 + c * .0035, .44], [.037 + c * .0045, -.31], [.063 + c * .005, .22], [.094 + c * .006, -.15]];
      for (let i = 0; i < n; i++) {
        const t = i / sr, w = R() * 2 - 1;
        if (jenis === 'tunduk') {
          lp = lp * .82 + w * .18;
          a[i] = lp * Math.exp(-t * 16.5) * (t < .002 ? 0 : 1) * .72;
        } else {
          lp = lp * .22 + w * .78;
          a[i] = lp * Math.exp(-t * 6.8) * (t < .012 ? 0 : 1) * .52;
        }
      }
      for (const [dt, amp] of pantul) { const idx = Math.floor(dt * sr); if (idx < n) a[idx] += amp; }
    }
    return b;
  }
  function aturRuang(mode = 'halaman', lama = .28, paksa = false) {
    const m = mode === 'tunduk' || mode === 'sunyi' ? mode : 'halaman';
    if (!paksa && m === ruangKini) return;
    ruangKini = m;
    if (!C || !gHalaman || !gTunduk) return;
    const t = C.currentTime, tau = Math.max(.02, lama / 3);
    const vH = m === 'halaman' ? .25 : m === 'tunduk' ? .028 : .0001;
    const vT = m === 'tunduk' ? .36 : .0001;
    gHalaman.gain.setTargetAtTime(vH, t, tau);
    gTunduk.gain.setTargetAtTime(vT, t, tau);
  }
  function mulai() {
    if (C) { lanjut(); return; }
    const K = window.AudioContext || window.webkitAudioContext; if (!K) return; C = new K();
    induk = C.createGain(); induk.gain.value = volume; kompresor = C.createDynamicsCompressor(); kompresor.threshold.value = -14; kompresor.knee.value = 10; kompresor.ratio.value = 12; kompresor.attack.value = .003; kompresor.release.value = .22; const batas = C.createWaveShaper(); { const k = new Float32Array(1025); for (let i = 0; i <= 1024; i++) { const x = i / 512 - 1; k[i] = Math.tanh(x * 1.15) * .86; } batas.curve = k; } const _eqL = C.createBiquadFilter(); _eqL.type = 'lowshelf'; _eqL.frequency.value = 78; _eqL.gain.value = 1.5; const _eqM = C.createBiquadFilter(); _eqM.type = 'peaking'; _eqM.frequency.value = 2750; _eqM.Q.value = 0.9; _eqM.gain.value = 1.5; const _eqH = C.createBiquadFilter(); _eqH.type = 'lowpass'; _eqH.frequency.value = 15800; _eqH.Q.value = 0.55; induk.connect(_eqL); _eqL.connect(_eqM); _eqM.connect(_eqH); _eqH.connect(kompresor); kompresor.connect(batas); batas.connect(C.destination); ujung = batas;
    const g = v => { const q = C.createGain(); q.gain.value = v; q.connect(induk); return q; }; musik = g(.7); efek = g(1);
    /* dua jalur ini teredam saat pemain menunduk; jalur alam dipotong di 62 Hz supaya pengeras suara HP tetap bersih */
    const gs = hpHz => { const f = C.createBiquadFilter(), q = C.createGain(); f.type = 'lowpass'; f.frequency.value = 20000; f.Q.value = .4; if (hpHz) { const hp = C.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = hpHz; hp.Q.value = .707; alamDuck = C.createGain(); alamDuck.gain.value = 1; q.connect(alamDuck); alamDuck.connect(hp); hp.connect(f); q._hp = hp; } else { q.connect(f); } f.connect(induk); q._f = f; return q; };
    alam = gs(62); suaraOrang = gs(0);
    /* dua konvolver ruang: halaman siang terbuka vs kolong/tunduk yang pengap, atau kering total saat sunyi */
    ruang = C.createGain(); ruang.gain.value = 1;
    ruangHalaman = C.createConvolver(); ruangHalaman.buffer = buatIR(1.05, 'halaman');
    gHalaman = C.createGain(); gHalaman.gain.value = .25;
    ruang.connect(ruangHalaman); ruangHalaman.connect(gHalaman); gHalaman.connect(induk);
    ruangTunduk = C.createConvolver(); ruangTunduk.buffer = buatIR(.28, 'tunduk');
    const fTunduk = C.createBiquadFilter(); fTunduk.type = 'lowpass'; fTunduk.frequency.value = 1350; fTunduk.Q.value = .6;
    gTunduk = C.createGain(); gTunduk.gain.value = .0001;
    ruang.connect(ruangTunduk); ruangTunduk.connect(fTunduk); fTunduk.connect(gTunduk); gTunduk.connect(induk);
    aturRuang(ruangKini, .02, true);
    buf.putih = derau(2); buf.coklat = derau(3, 2); buf.merah = derau(3, 1);
    if (ada) for (const k in SUARA) { try { C.decodeAudioData(bukaKlip(k), b => { buf[k] = ['tonggeret', 'makan', 'lalat', 'kain'].includes(k) ? jahit(b) : b; }, () => { }); } catch (e) { /* pakai suara buatan */ } }
    else if (window.SUARA_URL && Array.isArray(window.SUARA_LIST)) { for (const k in mentah) dekodeKlip(k, mentah[k]); muatBinSemua(); }
    siap = true; sedangJeda = false;
  }
  /* sambung ujung ke awal supaya putaran tidak terdengar */
  function jahit(b) { const sr = b.sampleRate, a = b.getChannelData(0), buang = Math.floor(sr * .06), sil = Math.floor(sr * .8), n = b.length - buang * 2 - sil, o = C.createBuffer(1, n, sr), h = o.getChannelData(0); for (let i = 0; i < n; i++) h[i] = a[buang + i]; for (let i = 0; i < sil; i++) { const t = i / sil; h[i] = a[buang + i] * Math.sqrt(t) + a[buang + n + i] * Math.sqrt(1 - t); } return o; }
  /* titik keluar suara: berposisi atau rata */
  function keluar(o, bus, tetap = false) {
    const g = C.createGain(); g.gain.value = o.keras === undefined ? 1 : o.keras; let akhir = g; const simpul = [g];
    if (o.redam) { const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.redam; g.connect(f); akhir = f; simpul.push(f); }
    if (o.pos) { const p = C.createPanner(); p.panningModel = tigaD && !(bus === alam && typeof HP !== 'undefined' && HP) ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = o.dekat || 1.6; p.rolloffFactor = o.jauh === undefined ? 1 : o.jauh; letak(p, o.pos); akhir.connect(p); p.connect(bus); if (o.gema !== 0) p.connect(ruang); g._p = p; simpul.push(p); } else { akhir.connect(bus); if (o.gema) akhir.connect(ruang); }
    if (!tetap) g._simpul = simpul;
    return g;
  }
  function letak(p, v) { if (!isFinite(v.x + v.y + v.z)) return; if (p.positionX) { const t = C.currentTime; p.positionX.setTargetAtTime(v.x, t, .03); p.positionY.setTargetAtTime(v.y, t, .03); p.positionZ.setTargetAtTime(v.z, t, .03); } else p.setPosition(v.x, v.y, v.z); }
  function pendengar(k) { if (!C) return; const l = C.listener, e = k.matrixWorld.elements, p = k.position; const fx = -e[8], fy = -e[9], fz = -e[10], ux = e[4], uy = e[5], uz = e[6]; if (l.positionX) { const t = C.currentTime; const s = (a, v) => a.setTargetAtTime(v, t, .02); s(l.positionX, p.x); s(l.positionY, p.y); s(l.positionZ, p.z); s(l.forwardX, fx); s(l.forwardY, fy); s(l.forwardZ, fz); s(l.upX, ux); s(l.upY, uy); s(l.upZ, uz); } else { l.setPosition(p.x, p.y, p.z); l.setOrientation(fx, fy, fz, ux, uy, uz); } }
  function main(k, o = {}) { if (!siap) return null; const b = buf[k]; if (!b) { if (gantian[k]) gantian[k](o); return null; } const s = C.createBufferSource(); s.buffer = b; s.playbackRate.value = o.laju || 1; const bus = o.bus === 'musik' ? musik : o.orang ? suaraOrang : efek; const sk = lembut && (k === 'jerit' || k === 'kesiap') ? .6 : 1; const keras = (o.keras === undefined ? 1 : o.keras) * sk; const g = keluar({ ...o, keras }, bus); s.connect(g); pasangLepas(s, [], g); const t = C.currentTime + (o.tunda || 0); if (o.masuk) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(keras, t + o.masuk); } s.start(t, o.dari || 0); if (o.orang && alamDuck && b.duration > 0.18) { const tEnd = t + Math.min(b.duration / (o.laju || 1), 12); duckVoiceEnd = Math.max(duckVoiceEnd, tEnd); try { const gD = alamDuck.gain; if (gD.cancelAndHoldAtTime) gD.cancelAndHoldAtTime(t); else { gD.cancelScheduledValues(t); gD.setValueAtTime(Math.max(0.001, gD.value), t); } gD.setTargetAtTime(0.65, t, 0.06); gD.setTargetAtTime(1.0, duckVoiceEnd, 0.25); } catch (e) { } } if (o.lama) { g.gain.setValueAtTime(keras, t + o.lama - (o.potong ? .006 : .08)); g.gain.linearRampToValueAtTime(0, t + o.lama); s.stop(t + o.lama + .02); } return { s, g, stop(d = .1) { try { g.gain.cancelScheduledValues(C.currentTime); g.gain.setTargetAtTime(0, C.currentTime, d / 3); s.stop(C.currentTime + d + .1); } catch (e) { /* sudah berhenti */ } }, pindah(v) { if (g._p) letak(g._p, v); }, lamaKlip: b.duration / (o.laju || 1) }; }
  const lamaKlip = k => buf[k] ? buf[k].duration : 1.6;
  /* ---- suara buatan ---- */
  function nada(f, t0, d, o = {}) { const s = C.createOscillator(); s.type = o.jenis || 'sine'; s.frequency.setValueAtTime(f, t0); if (o.ke) s.frequency.exponentialRampToValueAtTime(o.ke, t0 + d); const g = C.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(o.k || .2, t0 + (o.masuk || .004)); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); s.connect(g); g.connect(o.ke2); pasangLepas(s, [g], o.ke2); s.start(t0); s.stop(t0 + d + .05); }
  function desis(t0, d, o) { const s = C.createBufferSource(); s.buffer = buf[o.warna || 'putih']; s.loop = true; const f = C.createBiquadFilter(); f.type = o.jenis || 'bandpass'; f.frequency.setValueAtTime(o.f, t0); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t0 + d); f.Q.value = o.q || 1; const g = C.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(o.k, t0 + (o.masuk || .005)); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); s.connect(f); f.connect(g); g.connect(o.ke2); pasangLepas(s, [f, g], o.ke2); s.start(t0, R() * 1.5); s.stop(t0 + d + .05); }
  const B = {
    /* sendok pada gelas: isyarat utama permainan */
    ting(o = {}) { if (!siap) return; const g = keluar({ dekat: 9, jauh: .5, ...o }, efek), t = C.currentTime + (o.tunda || 0), a = o.nada || 1; [[2093, .34, 1.5], [3320, .20, 1.0], [5270, .13, .6], [7480, .07, .35], [2101, .16, 1.7]].forEach(([f, k, d]) => nada(f * a, t, d, { k: k * .7, ke2: g, masuk: .001 })); desis(t, .025, { f: 6500, k: .3, ke2: g }); },
    denting(o = {}) { if (!siap) return; const g = keluar({ dekat: 1.1, jauh: 1.4, gema: 0, ...o }, alam), t = C.currentTime + (o.tunda || 0), f = 1500 + R() * 2600; nada(f, t, .09 + R() * .1, { k: .11, ke2: g, masuk: .001 }); nada(f * 2.76, t, .05, { k: .05, ke2: g, masuk: .001 }); desis(t, .012, { f: 5200, k: .12, ke2: g }); },
    derit(o = {}) { if (!siap) return; const g = keluar({ dekat: 2, ...o }, efek), t = C.currentTime + (o.tunda || 0), n = 7 + Math.floor(R() * 4), f = 260 + R() * 120; for (let i = 0; i < n; i++) { const q = t + i * (.030 + R() * .02); nada(f * (1 + i * .035), q, .05, { jenis: 'sawtooth', k: .055, ke2: g }); desis(q, .03, { f: f * 5, q: 5, k: .09, ke2: g }); } },
    /* leher yang memutar: kain bergeser, lalu beberapa ruas berbunyi pelan */
    leher(o = {}) { if (!siap) return; const g = keluar({ dekat: 1.4, ...o }, efek), t = C.currentTime; desis(t, .32, { f: 1500, f2: 700, q: .8, k: .06, ke2: g, masuk: .1 }); const n = 2 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { const q = t + .08 + i * (.05 + R() * .05); desis(q, .018, { f: 900 + R() * 900, q: 3, k: .34, ke2: g, masuk: .001 }); nada(150 + R() * 60, q, .03, { k: .16, ke2: g, masuk: .001 }); } },
    tunduk(o = {}) { if (!siap) return; const g = keluar({ ...o }, efek), t = C.currentTime; desis(t, .42, { f: 900, f2: 420, q: .7, k: .10, ke2: g, masuk: .08 }); },
    desir(o = {}) { if (!siap) return; const g = keluar({ keras: .55, ...o }, efek), t = C.currentTime; desis(t, .36, { f: 1800, f2: 950, q: 1.1, k: .14, ke2: g, masuk: .05 }); for (let i = 0; i < 5; i++) desis(t + .12 + i * .065, .04, { f: 2800 + R() * 1400, q: 2.2, k: .08, ke2: g, masuk: .003 }); },
    serempakHenti(o = {}) { if (!siap) return; const g = keluar({ keras: lembut ? .38 : .65, ...o }, efek), t = C.currentTime; nada(1940, t, .06, { k: .09, ke2: g, masuk: .001 }); nada(74, t + .02, .34, { ke: 42, jenis: 'triangle', k: .32, ke2: g, masuk: .008 }); },
    suap(o = {}) { if (!siap) return; const g = keluar({ ...o }, efek), t = C.currentTime; desis(t, .1, { f: 2600, k: .07, ke2: g }); nada(900, t + .02, .06, { k: .04, ke2: g }); desis(t + .42, .12, { f: 700, q: 2, k: .10, ke2: g }); },
    telan(o = {}) { if (!siap) return; const g = keluar({ ...o }, efek), t = C.currentTime + (o.tunda || 0); nada(190, t, .16, { ke: 85, k: .34, ke2: g, masuk: .02 }); desis(t + .05, .16, { f: 420, f2: 160, q: 3, k: .26, ke2: g, masuk: .03 }); nada(110, t + .16, .22, { ke: 60, k: .26, ke2: g, masuk: .03 }); },
    minum(o = {}) { if (!siap) return; for (let i = 0; i < 3; i++) B.telan({ keras: .34, tunda: .14 + i * .26 }); const g = keluar({ ...o }, efek), t = C.currentTime; for (let i = 0; i < 3; i++) nada(240 + i * 20, t + .16 + i * .26, .12, { ke: 120, k: .14, ke2: g, masuk: .02 }); },
    tepuk(o = {}) { if (!siap) return; const g = keluar({ ...o }, efek), t = C.currentTime; desis(t, .09, { f: 1500, q: .8, k: .5, ke2: g, masuk: .001 }); desis(t, .03, { f: 3800, k: .3, ke2: g, masuk: .001 }); },
    tawaSendiri(o = {}) { if (!siap) return; const g = keluar({ keras: .5, ...o }, efek), t = C.currentTime; for (let i = 0; i < 5; i++) { const q = t + i * .155; nada(205 - i * 6, q, .1, { ke: 165, jenis: 'sawtooth', k: .05, ke2: g, masuk: .015 }); desis(q, .1, { f: 1050, q: 3.5, k: .22, ke2: g, masuk: .015 }); desis(q, .09, { f: 2500, q: 4, k: .08, ke2: g, masuk: .015 }); } },
    kursiGeser(o = {}) { if (!siap) return; const g = keluar({ ...o }, efek), t = C.currentTime; for (let i = 0; i < 16; i++) desis(t + i * .028, .05, { f: 300 + R() * 260, q: 4, k: .15, ke2: g }); },
    langkah(o = {}) { if (!siap) return; const g = keluar({ ...o }, efek), t = C.currentTime; desis(t, .09, { f: 340, q: .8, k: .30, ke2: g }); desis(t + .03, .13, { f: 2300, q: .6, k: .06, ke2: g }); },
    langkahNyonya(o = {}) { if (!siap) return; const g = keluar({ dekat: 1.5, ...o }, efek), t = C.currentTime; desis(t, .34, { f: 620, f2: 1300, q: .8, k: .16, ke2: g, masuk: .12 }); desis(t + .12, .08, { f: 210, q: 1, k: .16, ke2: g }); },
    jantung(k = 1) { if (!siap) return; const g = keluar({ keras: k }, efek), t = C.currentTime; nada(58, t, .14, { ke: 40, k: .52, ke2: g, masuk: .012 }); nada(52, t + .17, .16, { ke: 36, k: .36, ke2: g, masuk: .012 }); },
    napas(o = {}) { if (!siap) return; const g = keluar({ ...o }, efek), t = C.currentTime; desis(t, .9, { f: 700, f2: 1500, q: 1.4, k: .13, ke2: g, masuk: .45 }); desis(t + 1.1, 1.3, { f: 1100, f2: 420, q: 1.2, k: .11, ke2: g, masuk: .3 }); },
    /* napas pemain sendiri, terdengar dari dalam kepala */
    napasku(k = 1, lepasN) { if (!siap) return; const g = keluar({ keras: k }, efek), t = C.currentTime; if (!lepasN) desis(t, .8, { f: 520, f2: 980, q: 1.1, k: .10, ke2: g, masuk: .5 }); desis(t + (lepasN ? 0 : 1.0), lepasN ? 1.5 : 1.1, { f: lepasN ? 900 : 760, f2: 300, q: .9, k: lepasN ? .17 : .12, ke2: g, masuk: .22 }); },
    /* empat puluh rahang menutup pada saat yang sama */
    kunyahBareng(k = 1, x = 0, z = 0) { if (!siap) return; const t = C.currentTime; for (const [dx, dz, v] of [[-.7, -1.2, 1], [.7, -2.2, .8], [0, 1.5, .7]]) { const g = keluar({ pos: { x: x + dx, y: 1.0, z: z + dz }, keras: k * v, dekat: 2 }, efek); desis(t, .10, { f: 620, f2: 300, q: 1.3, k: .34, ke2: g, masuk: .012 }); desis(t + .015, .05, { f: 2300, q: .9, k: .07, ke2: g }); desis(t + .16, .08, { f: 430, q: 2, k: .16, ke2: g, masuk: .02 }); } },
    dengung(o = {}) { if (!siap) return; const d = o.lama || 5, g = keluar({ keras: .5, ...o }, efek), t = C.currentTime; for (const f of [41, 43.6, 61.9]) nada(f, t, d, { jenis: 'triangle', k: .26, ke2: g, masuk: d * .4 }); desis(t, d, { f: 130, q: .7, k: .2, warna: 'coklat', ke2: g, masuk: d * .5 }); },
    hentak(o = {}) { if (!siap) return; const k = (o.keras === undefined ? 1 : o.keras) * (lembut ? .35 : 1), g = keluar({ ...o, keras: k }, efek), t = C.currentTime; nada(70, t, 1.6, { ke: 26, k: .85, ke2: g, masuk: .002 }); for (const f of [311, 329, 466, 494, 701, 741]) nada(f, t, 1.1, { jenis: 'sawtooth', k: .05, ke2: g, masuk: .004 }); desis(t, .5, { f: 1800, f2: 300, k: .32, ke2: g, masuk: .002 }); },
    gesek(o = {}) { if (!siap) return; const g = keluar({ keras: .4, ...o }, efek), t = C.currentTime, d = o.lama || 2.4; for (const f of [1244, 1318, 1865]) nada(f, t, d, { jenis: 'sawtooth', k: .028, ke2: g, masuk: d * .7, ke: f * 1.06 }); },
    lonceng(o = {}) { if (!siap) return; const g = keluar({ gema: 1, ...o }, efek), t = C.currentTime; [[392, .16, 3], [784, .08, 2], [1041, .06, 1.6], [523, .12, 2.6]].forEach(([f, k, d]) => nada(f, t, d, { k, ke2: g })); },
    /* senandung Nara. Nada terakhirnya selalu kurang satu, sampai akhirnya ada yang duduk. */
    nina(o = {}) { if (!siap) return; const g = keluar({ gema: 1, ...o }, suaraOrang), t = C.currentTime; const n = [[392, .5], [440, .5], [523.3, .95], [440, .5], [329.6, 1.1]]; if (o.tamat) n.push([392, 2.4]); let q = t; for (const [f, d] of n) { const s = C.createOscillator(), v = C.createOscillator(), vg = C.createGain(), a = C.createGain(), l = C.createBiquadFilter(); s.type = 'triangle'; s.frequency.setValueAtTime(f * .985, q); s.frequency.linearRampToValueAtTime(f, q + .09); v.frequency.value = 5.1; vg.gain.value = f * .006; v.connect(vg); vg.connect(s.frequency); l.type = 'lowpass'; l.frequency.value = 900; a.gain.setValueAtTime(0, q); a.gain.linearRampToValueAtTime(.16, q + .07); a.gain.setValueAtTime(.15, q + d * .7); a.gain.linearRampToValueAtTime(0, q + d); s.connect(l); l.connect(a); a.connect(g); pasangLepas(s, [v, vg, l, a], g); s.start(q); v.start(q); s.stop(q + d + .02); v.stop(q + d + .02); q += d; } desis(t, q - t, { f: 1100, q: .8, k: .012, ke2: g, masuk: .2 }); },
    kertas(o = {}) { if (!siap) return; const g = keluar({ ...o }, efek), t = C.currentTime; for (let i = 0; i < 6; i++) desis(t + i * .045 * (1 + R()), .06, { f: 3000 + R() * 3000, q: .7, k: .11, ke2: g }); },
    pecah(o = {}) { if (!siap) return; const k = (o.keras === undefined ? 1 : o.keras) * (lembut ? .55 : 1), g = keluar({ ...o, keras: k }, efek), t = C.currentTime; desis(t, .16, { f: 5200, q: .5, k: .7, ke2: g, masuk: .001 }); for (let i = 0; i < 16; i++) nada(2200 + R() * 5200, t + R() * .3, .08 + R() * .2, { k: .1, ke2: g, masuk: .001 }); },
    klik(o = {}) { if (!siap) return; const g = keluar({ keras: .5, ...o }, efek), t = C.currentTime; nada(1400, t, .05, { k: .08, ke2: g }); },
    benar() { if (!siap) return; const g = keluar({ keras: .32 }, efek), t = C.currentTime; nada(660, t, .16, { k: .08, ke2: g }); nada(990, t + .03, .2, { k: .05, ke2: g }); },
    salah() { if (!siap) return; const g = keluar({ keras: lembut ? .42 : .6 }, efek), t = C.currentTime; nada(92, t, .38, { ke: 70, jenis: 'triangle', k: .5, ke2: g }); nada(97.5, t, .38, { ke: 72, jenis: 'triangle', k: .4, ke2: g }); },
  };
  /* pengganti bila rekaman tidak ada */
  const kata = (f, n, o) => { const g = keluar({ orang: 1, ...o }, suaraOrang), t = C.currentTime + (o.tunda || 0); for (let i = 0; i < n; i++) { const q = t + i * .19; desis(q, .17, { f: f * (3 + R() * 2.4), q: 5, k: .30, ke2: g, masuk: .04 }); desis(q, .15, { f: f * (8 + R() * 4), q: 6, k: .13, ke2: g, masuk: .04 }); } };
  const gantian = { tawa(o) { for (let j = 0; j < 9; j++) setTimeout(() => B.tawaSendiri({ ...o, keras: .3 }), R() * 220); }, tawa2(o) { gantian.tawa(o); }, jerit(o) { const g = keluar({ ...o, keras: (o.keras === undefined ? 1 : o.keras) * (lembut ? .45 : 1) }, efek), t = C.currentTime; for (let i = 0; i < 9; i++) nada(620 + R() * 700, t, 1.5, { jenis: 'sawtooth', k: .06, ke2: g, ke: 500 + R() * 900, masuk: .03 }); desis(t, 1.4, { f: 2200, q: .8, k: .3, ke2: g, masuk: .03 }); }, kesiap(o) { const g = keluar({ ...o, keras: (o.keras === undefined ? 1 : o.keras) * (lembut ? .5 : 1) }, efek); desis(C.currentTime, .6, { f: 900, f2: 2600, q: .9, k: .5, ke2: g, masuk: .35 }); }, kursi(o) { for (let i = 0; i < 6; i++) B.kursiGeser({ ...o, tunda: 0 }); }, tepuk(o) { B.tepuk(o); }, kunyah(o) { for (let i = 0; i < 6; i++) { const g = keluar(o, efek); desis(C.currentTime + i * .5, .12, { f: 800, q: 2, k: .3, ke2: g, masuk: .03 }); } }, endus(o) { const g = keluar(o, efek); for (let i = 0; i < 4; i++) desis(C.currentTime + i * 1.4, .8, { f: 1100, f2: 2400, q: 1.6, k: .22, ke2: g, masuk: .4 }); }, musik() { } };
  for (const [k, f, n] of [['h_suapi', 230, 8], ['h_lega', 230, 2], ['r_malah', 290, 9], ['r_galak', 290, 4], ['r_ikat', 290, 11], ['r_kapten', 290, 10], ['r_dekat', 290, 6], ['k_nanti', 120, 14], ['k_beres', 120, 11], ['w_istri', 130, 14], ['t_jangan', 250, 6], ['t_saja', 250, 13], ['h_silakan', 230, 6], ['h_kenapa', 230, 7], ['h_buka', 230, 5], ['h_nambah', 230, 2], ['h_enak', 230, 3], ['h_kurang', 230, 6], ['h_siapa', 230, 6], ['h_untuk', 230, 4], ['h_makasih', 230, 4], ['h_satu', 230, 5], ['h_mulai', 230, 7], ['h_lama', 230, 8], ['h_belum', 230, 6], ['n38', 230, 8], ['n40', 230, 4], ['r_sini', 290, 5], ['r_enak', 290, 6], ['r_lama', 290, 6], ['r_kak', 290, 1], ['r_pulang', 290, 3], ['r_gumam', 290, 9], ['w_jangan', 130, 8], ['w_nangis', 130, 12], ['w_makasih', 130, 4], ['t_kedip', 250, 10], ['t_belakang', 250, 7], ['t_hidup', 250, 6], ['k_duduk', 120, 12], ['k_ajak', 120, 9], ['d1', 210, 5], ['d2', 140, 5], ['d3', 230, 5], ['d4', 180, 5]]) gantian[k] = o => kata(f, n, o); for (let i = 1; i <= 6; i++) gantian['n' + i] = o => kata(230, 2, o);
  /* ---- suara berputar ---- */
  function putar(k, o = {}) { if (!siap) return; let p = putaran[k]; if (!p) { let sumber = buf[k]; const s = C.createBufferSource(); if (!sumber) { sumber = buf[k === 'lalat' || k === 'tonggeret' ? 'putih' : 'coklat']; } s.buffer = sumber; s.loop = true; const asli = !!buf[k]; let akhir = s, fil = null; if (!asli) { fil = C.createBiquadFilter(); fil.type = 'bandpass'; fil.frequency.value = { tonggeret: 5200, lalat: 240, kain: 500, makan: 1800, dasar: 92 }[k] || 800; fil.Q.value = k === 'lalat' ? 12 : 4; s.connect(fil); akhir = fil; } const g = keluar({ ...o, keras: 0 }, alam, true); akhir.connect(g); s.start(C.currentTime, R() * Math.min(4, sumber.duration * .5)); p = putaran[k] = { s, g, fil, k: 0, asli }; } if (o.pos && p.g._p) letak(p.g._p, o.pos); if (o.keras !== undefined) p.g.gain.setTargetAtTime(o.keras, C.currentTime, o.halus === undefined ? .25 : o.halus); if (o.laju) p.s.playbackRate.setTargetAtTime(o.laju, C.currentTime, .3); return p; }
  function hentiSemua(d = .4) { if (!C) return; for (const k in putaran) { const p = putaran[k]; p.g.gain.setTargetAtTime(0, C.currentTime, d / 3); p.s.onended = () => { lepas(p.s); lepas(p.fil); lepas(p.g); lepas(p.g._p); }; try { p.s.stop(C.currentTime + d + .2); } catch (e) { lepas(p.s); lepas(p.fil); lepas(p.g); lepas(p.g._p); } delete putaran[k]; } if (musikKini) { musikKini.stop(d); musikKini = null; } }
  let musikKini = null; function lagu(keras = .5, o = {}) { if (musikKini) musikKini.stop(1.5); musikKini = keras ? main('musik', { bus: 'musik', keras, masuk: 2, gema: 1, ...o }) : null; return musikKini; }
  /* jeda dan lanjut memakai turun-naik halus supaya tidak pernah terdengar letupan klik */
  function jeda() {
    if (!C || sedangJeda) return; sedangJeda = true; clearTimeout(jedaTimer);
    try { const t = C.currentTime; induk.gain.cancelScheduledValues(t); induk.gain.setValueAtTime(Math.max(.0001, induk.gain.value), t); induk.gain.linearRampToValueAtTime(.0001, t + .035); } catch (e) { /* */ }
    jedaTimer = setTimeout(() => { jedaTimer = null; if (sedangJeda && C && C.state === 'running') C.suspend().catch(() => { }); }, 48);
  }
  function lanjut() {
    if (!C) return; sedangJeda = false; clearTimeout(jedaTimer); jedaTimer = null;
    const naik = () => { try { const t = C.currentTime; induk.gain.cancelScheduledValues(t); induk.gain.setValueAtTime(Math.max(.0001, induk.gain.value), t); induk.gain.linearRampToValueAtTime(volume, t + .055); } catch (e) { /* */ } };
    if (C.state !== 'running' && C.state !== 'closed') C.resume().then(naik).catch(() => { }); else naik();
  }
  /* STUDIO_ADAPTIVE_MUSIC_V1 */
  const musikAdaptif = (() => {
    let mode = 'off', timer = 0, step = 0, lvl = 0;
    const NOTES = [220, 246.9, 293.7, 329.6, 392.0];
    function tick() {
      if (mode === 'off' || !siap || !C) return;
      if (C.state === 'running') {
        const t = C.currentTime, f = NOTES[step % NOTES.length] * (mode === 'tense' ? 0.985 : 1);
        const g = keluar({ keras: mode === 'title' ? 0.055 : 0.032 + lvl * 0.03, gema: 0.7 }, musik);
        nada(f, t, 2.8, { jenis: 'triangle', k: 0.55, ke2: g, masuk: 0.08 });
        nada(f * 2.006, t, 1.9, { jenis: 'sine', k: 0.14, ke2: g, masuk: 0.08 });
        step++;
      }
      timer = setTimeout(tick, Math.round((mode === 'tense' ? 2100 : 3200)));
    }
    return {
      set(m = 'title', k = 0.4) {
        lvl = Math.max(0, Math.min(1, k));
        if (m === mode) return;
        mode = m; clearTimeout(timer);
        if (m !== 'off') tick();
      },
      get mode() { return mode; }
    };
  })();
  function ui(kind = 'click') { if (!siap || !C || C.state !== 'running') return; const t = C.currentTime, hov = kind === 'hover', back = kind === 'back'; const k = hov ? .04 : back ? .07 : .09; const g = keluar({ keras: k, gema: .15 }, efek); nada(hov ? 1850 : back ? 1050 : 1420, t, hov ? .024 : .042, { ke: hov ? 1500 : 760, k: .5, ke2: g, masuk: .002 }); desis(t, .022, { f: hov ? 3800 : 2400, q: 2.5, k: .35, ke2: g, masuk: .002 }); }
  Object.assign(B, { ui, musikAdaptif,  mulai, siapkan, main, putar, hentiSemua, lagu, pendengar, lamaKlip, aturRuang, aturVolume(v) { volume = v; if (C && !sedangJeda) induk.gain.setTargetAtTime(v, C.currentTime, .05); }, aturTigaD(v) { tigaD = v; }, aturLembut(v) { lembut = v; }, telinga(u) { if (!C) return; const t = C.currentTime; alam._f.frequency.setTargetAtTime(20000 * Math.pow(.034, u), t, .09); suaraOrang._f.frequency.setTargetAtTime(20000 * Math.pow(.15, u), t, .09); }, jeda, lanjut, bisu(v, d = .05) { if (!C) return; for (const b of [alam]) b.gain.setTargetAtTime(v ? 0 : 1, C.currentTime, d); }, punya: k => !!buf[k] });
  /* dipasang terpisah: Object.assign akan membekukan nilainya */
  Object.defineProperties(B, { siap: { get: () => siap }, lembut: { get: () => lembut }, ctx: { get: () => C }, ujung: { get: () => ujung }, ruangKini: { get: () => ruangKini } }); return B;
})();
