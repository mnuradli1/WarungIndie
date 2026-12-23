/* ============================================================
   KERETA TERAKHIR: GERBONG 06 — Main Game Engine & 2D Renderer
   Pure Vanilla JS, 60 FPS potato-phone ready, dt <= 0.05 clamp.
   ============================================================ */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'kereta_06_v1';
  var DEFAULT_TITLE = 'KERETA TERAKHIR: GERBONG 06';

  // Shared Chiaroscuro FX, HRTF 3D Pro Audio & Opt-In Microphone Engines
  var FX = global.HorrorFX || null;
  var proAudio = (global.TrainAudio && global.TrainAudio.proAudio)
    ? global.TrainAudio.proAudio
    : ((global.HorrorAudioPro && typeof global.HorrorAudioPro.create === 'function')
      ? global.HorrorAudioPro.create('train')
      : null);
  var darkAdapt = (FX && typeof FX.createDarkAdaptation === 'function')
    ? FX.createDarkAdaptation()
    : null;
  var peripheral = (FX && typeof FX.createPeripheralController === 'function')
    ? FX.createPeripheralController()
    : null;
  var mic = (global.HorrorMic && typeof global.HorrorMic.create === 'function')
    ? global.HorrorMic.create()
    : null;

  var PHANTOM_STATIONS = [
    'STASIUN KALI MATI',
    'STASIUN RAWA PENING',
    'STASIUN KUBURAN LAMA',
    'STASIUN TANPA NAMA',
    'STASIUN BUNTU KM 19',
    'PERON MATI 00:47'
  ];

  var NORMAL_LED_TEXTS = [
    'KA MALAM 00:47 • LINTAS SELATAN • HARAP JAGA BARANG BAWAAN',
    'GERBONG EKONOMI • DILARANG MEMBUKA PINTU SAAT KERETA BERJALAN',
    'PERJALANAN MALAM • PERHATIKAN CELAH PERON SAAT TURUN'
  ];

  var CURSED_LED_TEXTS = [
    'STASIUN BERIKUTNYA: KUBURAN • JANGAN MENOLEH KE KACA',
    'DIA DUDUK DI DEPANMU • HITUNG LAGI BAYANGANNYA',
    'GERBONG 06 TIDAK TERDAFTAR • SEMUA PENUMPANG SUDAH TURUN'
  ];

  // Seat layout in 360x400 logical canvas
  var SEATS = [
    { x: 66,  winX: 16,  winW: 100, pan: -0.75, label: 'Kursi Kiri' },
    { x: 180, winX: 130, winW: 100, pan:  0.0,  label: 'Kursi Tengah' },
    { x: 294, winX: 244, winW: 100, pan:  0.75, label: 'Kursi Kanan' }
  ];

  var PASSENGER_STYLES = [
    { name: 'jaket', coat: '#1e2c33', hood: false, hijab: false, bag: true },
    { name: 'kerudung', coat: '#2b2433', hood: false, hijab: true, bag: true },
    { name: 'kemeja', coat: '#26302b', hood: false, hijab: false, bag: false },
    { name: 'hoodie', coat: '#21262c', hood: true, hijab: false, bag: false }
  ];

  var ANOMALY_INFO = {
    no_reflection:    { name: 'Penumpang Tanpa Bayangan', target: 'seat' },
    hollow_grin:      { name: 'Senyum Robek di Kaca',     target: 'seat' },
    white_eyes:       { name: 'Mata Putih Melotot',       target: 'seat' },
    pocong:           { name: 'Bayangan Kain Kafan',      target: 'seat' },
    ghost_empty_seat: { name: 'Kursi Kosong Berhantu',    target: 'seat' },
    twisted_head:     { name: 'Kepala Terbalik di Kaca',  target: 'seat' },
    whisper_lean:     { name: 'Wajah Mendekat ke Kaca',   target: 'seat' },
    cursed_led:       { name: 'LED Stasiun Terkutuk',     target: 'led'  },
    inverted_strap:   { name: 'Pegangan Gantung Terbalik',target: 'strap'},
    wet_footprints:   { name: 'Jejak Kaki Basah',         target: 'floor'}
  };

  // ==================== PERSISTENCE ====================
  function loadSave() {
    var base = { wins: 0, hardWins: 0, deaths: 0, bestCarriage: 6, muted: false };
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      var parsed = JSON.parse(raw);
      return {
        wins: Number(parsed.wins) || 0,
        hardWins: Number(parsed.hardWins) || 0,
        deaths: Number(parsed.deaths) || 0,
        bestCarriage: typeof parsed.bestCarriage === 'number' ? Math.max(1, Math.min(6, parsed.bestCarriage)) : 6,
        muted: !!parsed.muted
      };
    } catch (e) {
      return base;
    }
  }

  function writeSave(data) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function formatLocalClock() {
    var d = new Date();
    var h = String(d.getHours()).padStart(2, '0');
    var m = String(d.getMinutes()).padStart(2, '0');
    return h + ':' + m;
  }

  // ==================== DOM CACHE ====================
  var dom = {};
  function cacheDom() {
    var ids = [
      'phone-shell', 'radar-top', 'radar-left', 'radar-right',
      'screen-start', 'screen-game', 'screen-gameover', 'screen-victory',
      'clock-chip', 'returning-msg', 'start-stats',
      'btn-hard-mode', 'hard-mode-state', 'btn-mic-toggle', 'mic-toggle-label', 'btn-start',
      'hud-carriage-label', 'hud-hard-badge', 'hud-mic-pill', 'hud-mic-dot', 'carriage-strip',
      'btn-mute', 'mute-icon', 'btn-help',
      'sanity-val', 'sanity-bar', 'breath-val', 'breath-bar',
      'tunnel-pill', 'tunnel-status',
      'train-canvas', 'stage-banner', 'onboarding-tip', 'reflect-indicator',
      'blackout-alert', 'door-curtain', 'door-curtain-text',
      'carriage-status-text', 'live-clock-hud',
      'btn-reflect', 'btn-reflect-label',
      'btn-duck', 'btn-duck-label',
      'btn-wait-station', 'btn-station-label',
      'btn-advance', 'btn-advance-kicker', 'btn-advance-label',
      'modal-help', 'btn-resume', 'btn-quit-start',
      'gameover-title', 'gameover-reason', 'gameover-summary', 'btn-retry',
      'victory-title', 'victory-reason', 'victory-summary', 'btn-replay'
    ];
    for (var i = 0; i < ids.length; i++) {
      dom[ids[i]] = document.getElementById(ids[i]);
    }
  }

  // ==================== GAME STATE ====================
  var saveData = loadSave();
  var ctx = null;

  var state = {
    screen: 'start',       // 'start' | 'game' | 'gameover' | 'victory'
    paused: false,
    hardMode: false,

    carriage: 6,           // 6 down to 1 (1 = Lokomotif)
    safeCarriagesGiven: 0, // guarantees at least 1 safe carriage in G5-G2
    anomaliesSpotted: 0,
    entitiesExpelled: 0,
    tunnelsSurvived: 0,
    runStartTime: 0,

    sanity: 100,
    breath: 100,
    breathLockTimer: 0,

    reflectMode: false,
    reflectBlend: 0,       // 0..1 smooth camera/glass focus
    isDucking: false,
    duckBlend: 0,          // 0..1 smooth crouch transition

    // Tunnel blackout state
    tunnelState: 'open',   // 'open' | 'warning' | 'blackout'
    tunnelTimer: 12,
    blackoutExposure: 0,   // time spent NOT ducking in haunted blackout
    blackoutWhisperTimer: 0,
    blackoutSparkTimer: 0,
    sparkFlash: 0,

    // Transition lock (door slide / station stop / victory brake)
    transitionLock: false,
    transitionTimer: 0,
    transitionKind: null,

    // Lokomotif G1 special state
    locoPhase: 'none',     // 'none' | 'approach' | 'brake' | 'stopping'
    brakeHold: false,
    brakeProgress: 0,      // 0..100
    dawnGlow: 0,           // 0..1

    // Current carriage content
    passengers: [],        // length 3
    anomalies: [],         // array of { type, seatIndex, strapIndex, spotted }
    ledText: '',
    ledScroll: 0,
    isCursedLed: false,
    invertedStrapIndex: -1,
    footprintSeatIndex: -1,

    // Visual ambiance & feedback timers
    time: 0,
    trainSpeed: 1.0,
    sceneryScroll: 0,
    rainDrops: [],
    swayPhase: 0,
    lightPower: 1.0,
    flickerTimer: 0,
    tapPulse: null,        // { x, y, t, ok }
    bannerTimer: 0,
    ambientWhisperTimer: 6,
    falseCueTimer: 11,
    lastLookSide: 0,
    lookSideTimer: 0,
    micPenaltyCooldown: 0,
    micSpikeFlash: 0,
    tension: 0.15,
    radarLeft: 0,
    radarRight: 0,
    radarTop: 0,
    radarLeftWhisper: false,
    radarRightWhisper: false,
    radarTopDanger: false,
    jumpscareFlash: 0
  };

  // Pre-build deterministic rain streaks (lightweight array, zero per-frame allocations)
  function initRain() {
    state.rainDrops = [];
    for (var i = 0; i < 42; i++) {
      state.rainDrops.push({
        x: Math.random() * 360,
        y: 88 + Math.random() * 140,
        len: 10 + Math.random() * 16,
        speed: 220 + Math.random() * 180
      });
    }
  }

  // ==================== START SCREEN & META ====================
  function updateMetaUI() {
    var clockStr = formatLocalClock();
    if (dom['clock-chip']) dom['clock-chip'].textContent = clockStr + ' WIB';
    if (dom['live-clock-hud']) dom['live-clock-hud'].textContent = clockStr;

    // Returning player eerie message
    var msgEl = dom['returning-msg'];
    if (msgEl) {
      if (saveData.wins > 0 || saveData.deaths > 0) {
        var text = '';
        if (saveData.wins > 0 && saveData.hardWins > 0) {
          text = 'Pukul ' + clockStr + ' — Kau sudah menaklukkan Kereta Hantu Ekstrem (' + saveData.hardWins + 'x), tapi kursi Gerbong 06 masih hangat menunggumu.';
        } else if (saveData.wins > 0) {
          text = 'Pukul ' + clockStr + ' — Kau kira sudah turun di fajar? KA Malam 00:47 selalu menjemput penumpang yang sama kembali.';
        } else {
          text = 'Pukul ' + clockStr + ' — Kondektur masih menyimpan tiketmu. Sudah ' + saveData.deaths + ' kali kau tak pernah mencapai Lokomotif (terjauh: Gerbong 0' + saveData.bestCarriage + ').';
        }
        msgEl.textContent = text;
        msgEl.classList.remove('hidden');
      } else {
        msgEl.classList.add('hidden');
      }
    }

    if (dom['start-stats']) {
      if (saveData.wins > 0 || saveData.deaths > 0) {
        dom['start-stats'].textContent =
          'Selamat: ' + saveData.wins +
          ' | Ekstrem: ' + saveData.hardWins +
          ' | Terjebak: ' + saveData.deaths +
          ' | Rekor: G0' + saveData.bestCarriage;
      } else {
        dom['start-stats'].textContent = 'Gerbong 06 \u2192 Lokomotif 01 \u2022 100% Audio Prosedural';
      }
    }
  }

  function updateMuteUI() {
    if (dom['btn-mute']) {
      dom['btn-mute'].classList.toggle('muted', !!saveData.muted);
    }
    if (dom['mute-icon']) {
      dom['mute-icon'].innerHTML = saveData.muted ? '&#128263;' : '&#128266;';
    }
    if (global.TrainAudio) {
      global.TrainAudio.setMuted(saveData.muted);
    }
    if (proAudio) {
      proAudio.setMuted(saveData.muted || state.paused);
    }
  }

  function updateMicUI(statusOverride) {
    var btn = dom['btn-mic-toggle'];
    var lbl = dom['mic-toggle-label'];
    var pill = dom['hud-mic-pill'];
    var active = !!(mic && mic.isEnabled());

    if (btn) {
      btn.classList.toggle('active', active);
      btn.classList.toggle('denied', statusOverride === 'denied' || statusOverride === 'unsupported');
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    if (lbl) {
      if (active) {
        lbl.textContent = '\uD83C\uDF99\uFE0F MODE MIKROFON: AKTIF (TAHAN SUARA!)';
      } else if (statusOverride === 'denied') {
        lbl.textContent = '\uD83C\uDF99\uFE0F MODE MIKROFON: IZIN DITOLAK';
      } else if (statusOverride === 'unsupported') {
        lbl.textContent = '\uD83C\uDF99\uFE0F MODE MIKROFON: TIDAK DIDUKUNG';
      } else {
        lbl.textContent = '\uD83C\uDF99\uFE0F MODE MIKROFON: MATI (OPSIONAL)';
      }
    }
    if (pill) {
      pill.classList.toggle('hidden', !active);
      if (!active) pill.classList.remove('hot', 'spiked');
    }
  }

  function updateHardModeUI() {
    if (dom['btn-hard-mode']) {
      dom['btn-hard-mode'].classList.toggle('active', state.hardMode);
      dom['btn-hard-mode'].setAttribute('aria-pressed', state.hardMode ? 'true' : 'false');
    }
    if (dom['hard-mode-state']) {
      dom['hard-mode-state'].textContent = state.hardMode ? 'AKTIF' : 'MATI';
    }
    if (dom['hud-hard-badge']) {
      dom['hud-hard-badge'].classList.toggle('hidden', !state.hardMode);
    }
  }

  function showScreen(name) {
    state.screen = name;
    var screens = ['start', 'game', 'gameover', 'victory'];
    for (var i = 0; i < screens.length; i++) {
      var el = dom['screen-' + screens[i]];
      if (el) el.classList.toggle('active', screens[i] === name);
    }
    if (name === 'start') {
      document.title = DEFAULT_TITLE;
      updateMetaUI();
    }
  }

  // ==================== BANNERS & HUD ====================
  function showBanner(text, kind, duration) {
    var el = dom['stage-banner'];
    if (!el) return;
    el.textContent = text;
    el.className = 'stage-banner' + (kind ? ' ' + kind : '');
    state.bannerTimer = duration || 3.2;
  }

  function hideBanner() {
    if (dom['stage-banner']) dom['stage-banner'].classList.add('hidden');
  }

  function setStatusText(text) {
    if (dom['carriage-status-text']) dom['carriage-status-text'].textContent = text;
  }

  function updateCarriageStrip() {
    var strip = dom['carriage-strip'];
    if (!strip) return;
    var nodes = strip.querySelectorAll('.strip-node');
    var lines = strip.querySelectorAll('.strip-line');
    for (var i = 0; i < nodes.length; i++) {
      var g = Number(nodes[i].getAttribute('data-g'));
      nodes[i].classList.remove('active', 'passed');
      if (g > state.carriage) {
        nodes[i].classList.add('passed');
      } else if (g === state.carriage) {
        nodes[i].classList.add('active');
      }
    }
    for (var j = 0; j < lines.length; j++) {
      // line 0 is between G6 and G5, passed when carriage <= 5
      lines[j].classList.toggle('passed', state.carriage <= (5 - j));
    }

    if (dom['hud-carriage-label']) {
      dom['hud-carriage-label'].textContent = state.carriage === 1
        ? 'GERBONG 01 • LOKOMOTIF'
        : 'GERBONG 0' + state.carriage;
    }
  }

  function updateHUD() {
    var san = Math.max(0, Math.min(100, Math.round(state.sanity)));
    var br = Math.max(0, Math.min(100, Math.round(state.breath)));

    if (dom['sanity-val']) dom['sanity-val'].textContent = san + '%';
    if (dom['sanity-bar']) {
      dom['sanity-bar'].style.width = san + '%';
      dom['sanity-bar'].classList.toggle('low', san <= 35);
    }
    if (dom['breath-val']) dom['breath-val'].textContent = br + '%';
    if (dom['breath-bar']) {
      dom['breath-bar'].style.width = br + '%';
      dom['breath-bar'].classList.toggle('low', br <= 30);
    }

    // Tunnel status pill
    var pill = dom['tunnel-pill'];
    var tStat = dom['tunnel-status'];
    if (pill && tStat) {
      pill.classList.remove('warning', 'blackout');
      if (state.tunnelState === 'blackout') {
        pill.classList.add('blackout');
        tStat.textContent = 'TEROWONGAN!';
      } else if (state.tunnelState === 'warning') {
        pill.classList.add('warning');
        tStat.textContent = 'LAMPU KEDIP';
      } else {
        tStat.textContent = 'REL TERBUKA';
      }
    }

    // Buttons state
    if (dom['btn-reflect']) {
      dom['btn-reflect'].classList.toggle('active', state.reflectMode);
      dom['btn-reflect'].setAttribute('aria-pressed', state.reflectMode ? 'true' : 'false');
      dom['btn-reflect'].disabled = state.transitionLock || state.tunnelState === 'blackout' || state.locoPhase === 'stopping';
    }
    if (dom['btn-reflect-label']) {
      dom['btn-reflect-label'].textContent = state.reflectMode ? 'TUTUP FOKUS' : 'INTIP KACA';
    }
    if (dom['reflect-indicator']) {
      var showRef = state.reflectMode && state.tunnelState !== 'blackout' && !state.isDucking;
      dom['reflect-indicator'].classList.toggle('hidden', !showRef);
    }

    if (dom['btn-duck']) {
      dom['btn-duck'].classList.toggle('active', state.isDucking);
      dom['btn-duck'].setAttribute('aria-pressed', state.isDucking ? 'true' : 'false');
      var urgentDuck = (state.tunnelState === 'blackout' || state.tunnelState === 'warning') && !state.isDucking && hasActiveEntity();
      dom['btn-duck'].classList.toggle('urgent', urgentDuck);
    }
    if (dom['btn-duck-label']) {
      dom['btn-duck-label'].textContent = state.isDucking ? 'MENAHAN NAPAS...' : 'MENUNDUK';
    }

    // Blackout overlay alert
    if (dom['blackout-alert']) {
      var showAlert = state.tunnelState === 'blackout' && !state.isDucking && hasActiveEntity();
      dom['blackout-alert'].classList.toggle('hidden', !showAlert);
    }

    // Station & Advance buttons
    var lockActions = state.transitionLock || state.tunnelState === 'blackout' || state.locoPhase === 'stopping';
    if (state.carriage === 1) {
      // Lokomotif mode
      if (dom['btn-wait-station']) {
        dom['btn-wait-station'].disabled = true;
        dom['btn-wait-station'].classList.remove('suggested');
      }
      if (dom['btn-station-label']) dom['btn-station-label'].textContent = 'TIDAK ADA PERON';

      if (dom['btn-advance']) {
        var canBrake = state.locoPhase === 'brake' && !lockActions;
        dom['btn-advance'].disabled = !canBrake;
        dom['btn-advance'].classList.toggle('brake-mode', canBrake);
      }
      if (dom['btn-advance-kicker']) {
        dom['btn-advance-kicker'].textContent = state.locoPhase === 'brake'
          ? 'TAHAN / KETUK CEPAT (' + Math.round(state.brakeProgress) + '%)'
          : 'BERTAHAN DI TEROWONGAN';
      }
      if (dom['btn-advance-label']) {
        dom['btn-advance-label'].textContent = state.locoPhase === 'brake'
          ? 'TARIK REM DARURAT!'
          : 'REM TERKUNCI';
      }
    } else {
      if (dom['btn-wait-station']) {
        dom['btn-wait-station'].disabled = lockActions;
        var spottedAny = hasSpottedAnomaly();
        dom['btn-wait-station'].classList.toggle('suggested', spottedAny && !lockActions);
      }
      if (dom['btn-station-label']) {
        dom['btn-station-label'].textContent = hasSpottedAnomaly() ? 'USIR DI STASIUN' : 'TUNGGU STASIUN';
      }
      if (dom['btn-advance']) {
        dom['btn-advance'].disabled = lockActions;
        dom['btn-advance'].classList.remove('brake-mode');
      }
      if (dom['btn-advance-kicker']) {
        dom['btn-advance-kicker'].textContent = 'GERBONG AMAN';
      }
      if (dom['btn-advance-label']) {
        dom['btn-advance-label'].textContent = state.carriage === 2 ? 'MASUK LOKOMOTIF' : 'PINDAH GERBONG';
      }
    }

    // Onboarding tip on Carriage 6
    updateOnboardingTip();
  }

  function updateOnboardingTip() {
    var tip = dom['onboarding-tip'];
    if (!tip) return;
    if (state.carriage !== 6 || state.screen !== 'game' || state.tunnelState === 'blackout' || state.transitionLock) {
      tip.classList.add('hidden');
      return;
    }
    tip.classList.remove('hidden');
    if (state.anomalies.length === 0) {
      tip.innerHTML = '<strong>Gerbong 06 sudah BERSIH!</strong> Sekarang tekan <strong>PINDAH GERBONG</strong> untuk maju ke Gerbong 05.';
    } else if (hasSpottedAnomaly()) {
      tip.innerHTML = '<strong>Anomali terkunci!</strong> Tekan <strong>USIR DI STASIUN</strong> agar ia turun di peron gelap sebelum pindah gerbong.';
    } else if (state.reflectMode) {
      tip.innerHTML = '<strong>Perhatikan kaca gelap di belakang penumpang.</strong> Ketuk penumpang/bayangan yang aneh di layar!';
    } else {
      tip.innerHTML = '<strong>Petunjuk Gerbong 06:</strong> Tekan <strong>INTIP KACA</strong> untuk mengecek bayangan penumpang di jendela.';
    }
  }

  function hasActiveEntity() {
    return state.anomalies.length > 0 || (state.carriage === 1 && state.locoPhase === 'approach');
  }

  function hasSpottedAnomaly() {
    for (var i = 0; i < state.anomalies.length; i++) {
      if (state.anomalies[i].spotted) return true;
    }
    return false;
  }

  // ==================== CARRIAGE GENERATION ====================
  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function setupCarriage(num) {
    state.carriage = num;
    state.reflectMode = false;
    state.reflectBlend = 0;
    state.isDucking = false;
    state.duckBlend = 0;
    state.anomalies = [];
    state.isCursedLed = false;
    state.invertedStrapIndex = -1;
    state.footprintSeatIndex = -1;
    state.ledScroll = 0;
    state.tunnelState = 'open';
    state.blackoutExposure = 0;
    state.brakeHold = false;
    state.brakeProgress = 0;
    state.dawnGlow = 0;
    state.locoPhase = 'none';
    state.trainSpeed = 1.0 + (6 - num) * 0.08 + (state.hardMode ? 0.16 : 0);

    // Best carriage record
    if (num < saveData.bestCarriage) {
      saveData.bestCarriage = num;
      writeSave(saveData);
    }

    updateCarriageStrip();
    document.title = 'Gerbong 0' + num + ' — KA Malam 00:47';

    // Special Lokomotif G1
    if (num === 1) {
      state.passengers = [];
      state.locoPhase = 'approach';
      state.ledText = 'LOKOMOTIF 01 • MASINIS TIDAK DITEMUKAN • REM DARURAT TERKUNCI';
      state.tunnelTimer = state.hardMode ? 4.2 : 5.2;
      setStatusText('LOKOMOTIF! Bersiap menunduk saat terowongan terakhir!');
      showBanner('GERBONG 01 (LOKOMOTIF) — Masinis hilang. Terowongan terakhir di depan!', 'warn', 4.0);
      if (global.TrainAudio) global.TrainAudio.playPelogNote(4, 0);
      updateHUD();
      return;
    }

    // Generate 3 passengers (at least 2 occupied, max 1 empty seat)
    var emptyIdx = Math.random() < 0.45 ? Math.floor(Math.random() * 3) : -1;
    state.passengers = [];
    for (var s = 0; s < 3; s++) {
      var style = PASSENGER_STYLES[(s + Math.floor(Math.random() * 4)) % PASSENGER_STYLES.length];
      state.passengers.push({
        seatIndex: s,
        present: s !== emptyIdx,
        style: style,
        headTilt: (Math.random() - 0.5) * 0.12,
        phase: Math.random() * Math.PI * 2,
        leanAmount: 0,
        anomalyType: null
      });
    }

    // Decide whether carriage is Haunted or Safe
    var haunted = true;
    if (num === 6) {
      haunted = true; // Onboarding guaranteed clear anomaly
    } else if (num === 2 && state.safeCarriagesGiven === 0) {
      haunted = false; // Guarantee at least 1 safe carriage per run
    } else {
      var safeChance = state.hardMode ? 0.25 : 0.34;
      haunted = Math.random() >= safeChance;
    }

    if (!haunted) {
      state.safeCarriagesGiven++;
      state.ledText = pickRandom(NORMAL_LED_TEXTS);
      state.tunnelTimer = state.hardMode ? (11 + Math.random() * 5) : (16 + Math.random() * 6);
      setStatusText('Gerbong 0' + num + ' — Periksa bayangan semua penumpang di kaca.');
    } else {
      // Spawn 1 anomaly (or 2 in Hard Mode G3-G2)
      var count = (state.hardMode && num <= 3 && Math.random() < 0.5) ? 2 : 1;
      spawnCarriageAnomalies(num, count);
      state.tunnelTimer = state.hardMode ? (7.2 + Math.random() * 3.8) : (10.5 + Math.random() * 5.0);
      setStatusText('Gerbong 0' + num + ' — Ada sesuatu yang terasa janggal...');
    }

    if (!state.isCursedLed) {
      state.ledText = pickRandom(NORMAL_LED_TEXTS);
    }

    state.ambientWhisperTimer = 4.0 + Math.random() * 4.5;
    state.falseCueTimer = 11.0 + Math.random() * 8.0;
    if (peripheral) peripheral.reset();
    updateHUD();
  }

  function spawnCarriageAnomalies(carriageNum, count) {
    var seatAnomalies = ['no_reflection', 'hollow_grin', 'white_eyes', 'pocong', 'twisted_head', 'whisper_lean'];
    var envAnomalies = ['cursed_led', 'inverted_strap', 'wet_footprints'];

    // First anomaly
    var firstPool = carriageNum === 6
      ? ['hollow_grin', 'pocong', 'no_reflection', 'ghost_empty_seat']
      : seatAnomalies.concat(['ghost_empty_seat'], envAnomalies);

    var type1 = pickRandom(firstPool);
    applyAnomaly(type1);

    if (count > 1) {
      var secondPool = envAnomalies.filter(function (t) { return t !== type1; });
      if (secondPool.length > 0) {
        applyAnomaly(pickRandom(secondPool));
      }
    }
  }

  function applyAnomaly(type) {
    var occupied = [];
    var emptySeats = [];
    for (var i = 0; i < 3; i++) {
      if (state.passengers[i].present && !state.passengers[i].anomalyType) occupied.push(i);
      if (!state.passengers[i].present && !state.passengers[i].anomalyType) emptySeats.push(i);
    }

    if (type === 'ghost_empty_seat') {
      var idx = emptySeats.length > 0 ? pickRandom(emptySeats) : Math.floor(Math.random() * 3);
      state.passengers[idx].present = false;
      state.passengers[idx].anomalyType = 'ghost_empty_seat';
      state.anomalies.push({ type: 'ghost_empty_seat', seatIndex: idx, strapIndex: -1, spotted: false });
      return;
    }

    if (type === 'cursed_led') {
      state.isCursedLed = true;
      state.ledText = pickRandom(CURSED_LED_TEXTS);
      var linkedSeat = occupied.length > 0 ? pickRandom(occupied) : 1;
      state.anomalies.push({ type: 'cursed_led', seatIndex: linkedSeat, strapIndex: -1, spotted: false });
      return;
    }

    if (type === 'inverted_strap') {
      var sIdx = 1 + Math.floor(Math.random() * 3); // straps 1..3 (visible central straps)
      state.invertedStrapIndex = sIdx;
      state.anomalies.push({ type: 'inverted_strap', seatIndex: Math.min(2, Math.floor(sIdx / 2)), strapIndex: sIdx, spotted: false });
      return;
    }

    if (type === 'wet_footprints') {
      var fSeat = occupied.length > 0 ? pickRandom(occupied) : 1;
      state.footprintSeatIndex = fSeat;
      state.anomalies.push({ type: 'wet_footprints', seatIndex: fSeat, strapIndex: -1, spotted: false });
      return;
    }

    // Passenger reflection anomaly
    var targetSeat = occupied.length > 0 ? pickRandom(occupied) : Math.floor(Math.random() * 3);
    state.passengers[targetSeat].present = true;
    state.passengers[targetSeat].anomalyType = type;
    state.anomalies.push({ type: type, seatIndex: targetSeat, strapIndex: -1, spotted: false });
  }

  // ==================== PLAYER ACTIONS ====================
  function startNewGame() {
    if (global.TrainAudio) {
      global.TrainAudio.init(dom['phone-shell']);
      global.TrainAudio.setMuted(saveData.muted);
      global.TrainAudio.setPaused(false);
      global.TrainAudio.startAmbience();
      global.TrainAudio.playDoorSlide();
    }
    if (proAudio) {
      proAudio.ensure(global.TrainAudio && global.TrainAudio.ctx, global.TrainAudio && global.TrainAudio.masterGain);
      proAudio.setMuted(saveData.muted);
    }

    state.paused = false;
    state.sanity = 100;
    state.breath = 100;
    state.breathLockTimer = 0;
    state.safeCarriagesGiven = 0;
    state.anomaliesSpotted = 0;
    state.entitiesExpelled = 0;
    state.tunnelsSurvived = 0;
    state.transitionLock = false;
    state.runStartTime = Date.now();
    state.micPenaltyCooldown = 0;
    state.micSpikeFlash = 0;
    state.lastLookSide = 0;
    state.lookSideTimer = 0;
    state.falseCueTimer = 12 + Math.random() * 7;
    state.tension = 0.15;
    state.radarLeft = 0;
    state.radarRight = 0;
    state.radarTop = 0;
    state.jumpscareFlash = 0;
    if (peripheral) peripheral.reset();
    updateMicUI();

    if (dom['modal-help']) dom['modal-help'].classList.add('hidden');
    if (dom['door-curtain']) dom['door-curtain'].classList.add('hidden');

    showScreen('game');
    setupCarriage(6);
    showBanner('Kau terbangun di Gerbong 06. KA Malam 00:47 melaju tanpa masinis...', '', 3.5);
  }

  function toggleReflect() {
    if (state.screen !== 'game' || state.paused || state.transitionLock || state.tunnelState === 'blackout') return;
    if (state.isDucking) return;
    state.reflectMode = !state.reflectMode;
    if (global.TrainAudio) global.TrainAudio.playFocusClick(state.reflectMode);

    // Subtle chill when entering reflection mode in haunted carriage
    if (state.reflectMode && state.anomalies.length > 0) {
      var a = state.anomalies[0];
      var pan = SEATS[a.seatIndex] ? SEATS[a.seatIndex].pan : 0;
      if (Math.random() < 0.65) {
        if (proAudio) {
          proAudio.playVocalHorror(Math.random() < 0.5 ? 'distant_sob' : 'whisper_close', pan, 0, -0.5, 0.55);
        } else if (global.TrainAudio) {
          global.TrainAudio.playWhisper(pan);
        }
      }
      pulseSideRadar(pan, true);
    }
    updateHUD();
  }

  function setDucking(active) {
    if (state.screen !== 'game' || state.paused) {
      state.isDucking = false;
      return;
    }
    if (active && state.breathLockTimer > 0) {
      showBanner('Napasmu habis! Ambil napas sejenak...', 'warn', 1.2);
      return;
    }
    if (active && state.reflectMode) {
      state.reflectMode = false;
    }
    state.isDucking = !!active;
    updateHUD();
  }

  function handleCanvasTap(clientX, clientY) {
    if (state.screen !== 'game' || state.paused || state.transitionLock) return;
    if (state.isDucking || state.tunnelState === 'blackout') return;
    if (!dom['train-canvas']) return;

    var rect = dom['train-canvas'].getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    var lx = ((clientX - rect.left) / rect.width) * 360;
    var ly = ((clientY - rect.top) / rect.height) * 400;

    // Tell peripheral apparition controller which side player just looked at
    if (lx < 120) {
      state.lastLookSide = -1;
      state.lookSideTimer = 0.55;
    } else if (lx > 240) {
      state.lastLookSide = 1;
      state.lookSideTimer = 0.55;
    }

    // Lokomotif windshield inspection
    if (state.carriage === 1) {
      state.tapPulse = { x: lx, y: ly, t: 0.6, ok: true };
      if (state.locoPhase === 'approach') {
        showBanner('Bayangan Masinis menatap dari kaca depan... Siap MENUNDUK saat gelap!', 'warn', 2.6);
        if (global.TrainAudio) global.TrainAudio.playPelogNote(3, 0);
      }
      return;
    }

    // Check if player tapped any active anomaly hitbox
    var matched = null;
    for (var i = 0; i < state.anomalies.length; i++) {
      var a = state.anomalies[i];
      if (a.type === 'cursed_led') {
        if (ly >= 26 && ly <= 88 && lx >= 50 && lx <= 310) matched = a;
      } else if (a.type === 'inverted_strap') {
        var strapX = 48 + a.strapIndex * 66;
        if (ly >= 60 && ly <= 155 && Math.abs(lx - strapX) <= 44) matched = a;
      } else if (a.type === 'wet_footprints') {
        var fSeatX = SEATS[a.seatIndex].x;
        if ((ly >= 305 && ly <= 398) || (ly >= 120 && ly <= 330 && Math.abs(lx - fSeatX) <= 56)) {
          matched = a;
        }
      } else {
        // Seat reflection anomaly
        var sx = SEATS[a.seatIndex].x;
        if (ly >= 95 && ly <= 335 && Math.abs(lx - sx) <= 58) {
          // Require reflection mode to spot reflection-only anomalies cleanly (or let them know!)
          if (!state.reflectMode) {
            state.tapPulse = { x: lx, y: ly, t: 0.45, ok: false };
            showBanner('Tekan [INTIP KACA] dulu untuk memastikan bayangannya!', 'warn', 2.2);
            if (global.TrainAudio) global.TrainAudio.playFocusClick(false);
            return;
          }
          matched = a;
        }
      }
      if (matched) break;
    }

    if (matched) {
      state.tapPulse = { x: lx, y: ly, t: 0.75, ok: true };
      if (!matched.spotted) {
        matched.spotted = true;
        state.anomaliesSpotted++;
        var info = ANOMALY_INFO[matched.type] || { name: 'Anomali' };
        var pan = SEATS[matched.seatIndex] ? SEATS[matched.seatIndex].pan : 0;
        if (global.TrainAudio) {
          global.TrainAudio.playPelogNote(2, pan);
          global.TrainAudio.vibrate(45, 'light');
        }
        if (proAudio) {
          var vocalKind = (matched.type === 'ghost_empty_seat' || matched.type === 'hollow_grin' || matched.type === 'twisted_head')
            ? 'kuntilanak_laugh'
            : 'distant_sob';
          proAudio.playVocalHorror(vocalKind, pan, 0, -0.5, 0.85);
        }
        pulseSideRadar(pan, false);
        showBanner('ANOMALI TERDETEKSI: ' + info.name + '! Tekan [USIR DI STASIUN].', 'danger', 3.4);
        setStatusText('Entitas terdeteksi — tekan USIR DI STASIUN!');
      } else {
        showBanner('Sudah ditandai! Tekan [USIR DI STASIUN] untuk menurunkannya.', 'warn', 2.0);
      }
      updateHUD();
      return;
    }

    // Tapped a normal spot
    state.tapPulse = { x: lx, y: ly, t: 0.45, ok: false };
    if (ly >= 95 && ly <= 335) {
      if (state.reflectMode) {
        showBanner('Bayangan di kursi ini tampak normal...', '', 1.6);
      } else {
        showBanner('Aktifkan [INTIP KACA] untuk melihat bayangan di jendela.', '', 1.8);
      }
      if (global.TrainAudio) global.TrainAudio.playFocusClick(false);
    }
  }

  function handleWaitStation() {
    if (state.screen !== 'game' || state.paused || state.transitionLock) return;
    if (state.tunnelState === 'blackout' || state.carriage === 1) return;

    state.reflectMode = false;
    state.isDucking = false;
    state.transitionLock = true;
    state.transitionKind = 'station';

    var hadEntity = state.anomalies.length > 0;
    var hadSpotted = hasSpottedAnomaly();
    var stationName = pickRandom(PHANTOM_STATIONS);

    if (global.TrainAudio) {
      global.TrainAudio.playStationChime(hadEntity);
      global.TrainAudio.playDoorSlide();
      global.TrainAudio.vibrate([35, 60, 40], 'light');
    }

    if (dom['door-curtain'] && dom['door-curtain-text']) {
      dom['door-curtain-text'].textContent = 'PINTU TERBUKA • ' + stationName;
      dom['door-curtain'].classList.remove('hidden');
    }

    var delay = hadEntity ? (hadSpotted ? 1350 : 1950) : 1650;
    state.trainSpeed = 0.22;
    updateHUD();

    setTimeout(function () {
      if (state.screen !== 'game') return;
      if (dom['door-curtain']) dom['door-curtain'].classList.add('hidden');
      state.transitionLock = false;
      state.transitionKind = null;
      state.trainSpeed = 1.0 + (6 - state.carriage) * 0.08 + (state.hardMode ? 0.16 : 0);

      if (hadEntity) {
        // Expel all anomalies cleanly!
        state.anomalies = [];
        state.isCursedLed = false;
        state.invertedStrapIndex = -1;
        state.footprintSeatIndex = -1;
        state.ledText = pickRandom(NORMAL_LED_TEXTS);
        for (var i = 0; i < state.passengers.length; i++) {
          if (state.passengers[i].anomalyType) {
            state.passengers[i].present = false;
            state.passengers[i].anomalyType = null;
          }
        }
        state.entitiesExpelled++;

        if (hadSpotted) {
          state.sanity = Math.min(100, state.sanity + 12);
          showBanner('Entitas melangkah turun ke peron berkabut (+12% Ketenangan). Gerbong AMAN!', 'safe', 3.4);
        } else {
          state.sanity = Math.max(5, state.sanity - 4);
          showBanner('Sesuatu turun ke kabut peron. Gerbong kini AMAN — segera PINDAH GERBONG!', 'safe', 3.4);
        }
        setStatusText('Gerbong 0' + state.carriage + ' AMAN — Tekan PINDAH GERBONG!');
      } else {
        // Carriage was already SAFE! Something boards from the dark platform!
        var dmg = state.hardMode ? 28 : 18;
        state.sanity = Math.max(0, state.sanity - dmg);
        if (global.TrainAudio) {
          global.TrainAudio.playStinger(false);
          global.TrainAudio.flashRed();
          global.TrainAudio.vibrate([80, 40, 80], 'heavy');
        }
        if (state.sanity <= 0) {
          triggerGameOver(
            'KAU MEMBUKA PINTU BAGI MEREKA',
            'Gerbong 0' + state.carriage + ' tadinya aman. Saat kau berhenti di ' + stationName + ', penumpang tak diundang naik dan langsung duduk tepat di sebelahmu.'
          );
          return;
        }
        spawnCarriageAnomalies(state.carriage, 1);
        showBanner('GERBONG TADI AMAN! Sesuatu baru saja NAIK dari peron gelap (-' + dmg + '% Ketenangan)!', 'danger', 3.8);
        setStatusText('PERINGATAN: Entitas baru naik! Periksa kaca lagi!');
      }

      updateHUD();
    }, delay);
  }

  function handleAdvance() {
    if (state.screen !== 'game' || state.paused || state.transitionLock) return;
    if (state.tunnelState === 'blackout') return;

    // Lokomotif Brake Tap boost (supports both Hold & rapid Tap!)
    if (state.carriage === 1) {
      if (state.locoPhase === 'brake') {
        state.brakeProgress = Math.min(100, state.brakeProgress + 16);
        if (global.TrainAudio) {
          global.TrainAudio.vibrate(25, 'light');
          global.TrainAudio.playLightSpark();
        }
        if (state.brakeProgress >= 100) {
          triggerVictorySequence();
        }
        updateHUD();
      }
      return;
    }

    // Check if carriage is truly SAFE
    if (state.anomalies.length > 0) {
      // Punish rushing past an active entity!
      state.reflectMode = false;
      state.jumpscareFlash = 0.65;
      if (global.TrainAudio) {
        global.TrainAudio.playStinger(true);
        global.TrainAudio.flashRed();
        global.TrainAudio.vibrate([120, 40, 160], 'heavy');
      }

      if (state.hardMode) {
        triggerGameOver(
          'TERTANGKAP DI PINTU PENGHUBUNG',
          'Di Mode Ekstrem, tak ada ampun. Kau berlari melewati entitas di Gerbong 0' + state.carriage + ' sebelum menurunkannya di stasiun.'
        );
        return;
      }

      state.sanity = Math.max(0, state.sanity - 52);
      if (state.sanity <= 0) {
        triggerGameOver(
          'TANGAN DINGIN MENAHAN PINTU',
          'Kau nekat melangkah ke gerbong depan saat masih ada entitas di Gerbong 0' + state.carriage + '. Pintu geser menutup di belakangmu... bersama mereka.'
        );
        return;
      }

      showBanner('PINTU MACET! Masih ada ENTITAS di gerbong ini (-52% Ketenangan). Tekan [TUNGGU STASIUN] dulu!', 'danger', 4.0);
      setStatusText('BAHAYA! Cek kaca dan usir entitas di stasiun dulu!');
      updateHUD();
      return;
    }

    // SAFE! Advance to next carriage
    state.reflectMode = false;
    state.isDucking = false;
    state.transitionLock = true;
    state.transitionKind = 'advance';
    var nextNum = state.carriage - 1;

    if (global.TrainAudio) {
      global.TrainAudio.playDoorSlide();
      global.TrainAudio.vibrate(35, 'light');
    }

    if (dom['door-curtain'] && dom['door-curtain-text']) {
      dom['door-curtain-text'].textContent = nextNum === 1
        ? 'MEMBUKA PINTU LOKOMOTIF (GERBONG 01)...'
        : 'MELANGKAH KE GERBONG 0' + nextNum + '...';
      dom['door-curtain'].classList.remove('hidden');
    }

    updateHUD();

    setTimeout(function () {
      if (state.screen !== 'game') return;
      if (dom['door-curtain']) dom['door-curtain'].classList.add('hidden');
      state.transitionLock = false;
      state.transitionKind = null;
      state.sanity = Math.min(100, state.sanity + 8);
      setupCarriage(nextNum);
    }, 980);
  }

  function triggerVictorySequence() {
    if (state.locoPhase === 'stopping') return;
    state.locoPhase = 'stopping';
    state.brakeHold = false;
    state.brakeProgress = 100;
    state.transitionLock = true;

    if (global.TrainAudio) {
      global.TrainAudio.playEmergencyBrake();
      global.TrainAudio.vibrate([120, 50, 90, 50, 200], 'heavy');
    }

    showBanner('REM DARURAT DITARIK! Roda besi berdecit menghentikan kereta...', 'safe', 2.8);
    setStatusText('04:32 WIB — Kereta melambat menuju fajar...');
    updateHUD();

    setTimeout(function () {
      if (state.screen !== 'game') return;
      saveData.wins++;
      if (state.hardMode) saveData.hardWins++;
      saveData.bestCarriage = 1;
      writeSave(saveData);

      if (global.TrainAudio) global.TrainAudio.stopAmbience();
      document.title = '04:32 WIB — Selamat dari Gerbong 06';

      var elapsedSec = Math.max(1, Math.round((Date.now() - state.runStartTime) / 1000));
      var mins = Math.floor(elapsedSec / 60);
      var secs = String(elapsedSec % 60).padStart(2, '0');

      if (dom['victory-title']) {
        dom['victory-title'].textContent = state.hardMode
          ? 'KERETA HANTU EKSTREM DITAKLUKKAN'
          : 'KERETA BERHENTI DI FAJAR';
      }
      if (dom['victory-summary']) {
        dom['victory-summary'].innerHTML =
          'Mode: <strong>' + (state.hardMode ? 'KERETA HANTU EKSTREM' : 'NORMAL') + '</strong><br>' +
          'Waktu Bertahan: <strong>' + mins + 'm ' + secs + 'd</strong><br>' +
          'Anomali Ditandai: <strong>' + state.anomaliesSpotted + '</strong> &bull; Entitas Diusir: <strong>' + state.entitiesExpelled + '</strong><br>' +
          'Terowongan Dilewati: <strong>' + state.tunnelsSurvived + '</strong> &bull; Ketenangan Sisa: <strong>' + Math.round(state.sanity) + '%</strong>';
      }

      showScreen('victory');
    }, 2600);
  }

  function triggerGameOver(title, reason) {
    if (state.screen !== 'game') return;
    state.transitionLock = false;
    state.isDucking = false;
    state.brakeHold = false;

    saveData.deaths++;
    writeSave(saveData);

    if (proAudio) {
      proAudio.playVocalHorror('shriek_scare', 0, 0, -0.25, 1.0);
    }
    if (FX && typeof FX.triggerCinematicScare === 'function') {
      FX.triggerCinematicScare({ kind: 'train_reflection', durationMs: 820 });
    }
    if (global.TrainAudio) {
      global.TrainAudio.playStinger(true);
      global.TrainAudio.stopAmbience();
      global.TrainAudio.vibrate([180, 60, 220], 'heavy');
    }

    document.title = 'TERJEBAK DI GERBONG 0' + state.carriage;
    if (dom['gameover-title']) dom['gameover-title'].textContent = title;
    if (dom['gameover-reason']) dom['gameover-reason'].textContent = reason;
    if (dom['gameover-summary']) {
      dom['gameover-summary'].innerHTML =
        'Terhenti di: <strong>GERBONG 0' + state.carriage + '</strong><br>' +
        'Mode: <strong>' + (state.hardMode ? 'KERETA HANTU EKSTREM' : 'NORMAL') + '</strong><br>' +
        'Anomali Ditandai: <strong>' + state.anomaliesSpotted + '</strong> &bull; Terowongan Dilewati: <strong>' + state.tunnelsSurvived + '</strong><br>' +
        'Total Terjebak: <strong>' + saveData.deaths + ' kali</strong>';
    }

    showScreen('gameover');
  }

  // ==================== PAUSE / PANTANGAN MODAL ====================
  function setPaused(flag) {
    if (state.screen !== 'game') return;
    state.paused = !!flag;
    if (state.paused) {
      state.isDucking = false;
      state.brakeHold = false;
    }
    if (dom['modal-help']) {
      dom['modal-help'].classList.toggle('hidden', !state.paused);
    }
    if (global.TrainAudio) {
      global.TrainAudio.setPaused(state.paused);
    }
    if (proAudio) {
      proAudio.setMuted(saveData.muted || state.paused);
    }
    updateHUD();
  }

  // ==================== DIRECTIONAL RADAR ====================
  function pulseSideRadar(pan, isWhisper) {
    if (pan < -0.2) {
      state.radarLeft = 1.0;
      state.radarLeftWhisper = !!isWhisper;
    } else if (pan > 0.2) {
      state.radarRight = 1.0;
      state.radarRightWhisper = !!isWhisper;
    } else {
      state.radarLeft = 0.75;
      state.radarRight = 0.75;
      state.radarLeftWhisper = !!isWhisper;
      state.radarRightWhisper = !!isWhisper;
    }
  }

  function updateRadarDOM(dt) {
    state.radarLeft = Math.max(0, state.radarLeft - dt * 1.15);
    state.radarRight = Math.max(0, state.radarRight - dt * 1.15);
    state.radarTop = Math.max(0, state.radarTop - dt * 1.1);

    if (dom['radar-left']) {
      dom['radar-left'].style.opacity = String(state.radarLeft.toFixed(2));
      dom['radar-left'].classList.toggle('whisper', state.radarLeftWhisper);
    }
    if (dom['radar-right']) {
      dom['radar-right'].style.opacity = String(state.radarRight.toFixed(2));
      dom['radar-right'].classList.toggle('whisper', state.radarRightWhisper);
    }
    if (dom['radar-top']) {
      dom['radar-top'].style.opacity = String(state.radarTop.toFixed(2));
      dom['radar-top'].classList.toggle('danger', state.radarTopDanger);
    }
  }

  // ==================== UPDATE LOOP (dt <= 0.05 CLAMPED) ====================
  function updateGame(dt) {
    if (state.screen !== 'game' || state.paused) return;

    state.time += dt;
    state.swayPhase += dt * (2.6 * state.trainSpeed);
    state.sceneryScroll = (state.sceneryScroll + dt * 310 * state.trainSpeed) % 360;
    state.ledScroll += dt * 44;

    // Rain update
    for (var r = 0; r < state.rainDrops.length; r++) {
      var drop = state.rainDrops[r];
      drop.x -= dt * drop.speed * Math.max(0.25, state.trainSpeed);
      drop.y += dt * 45;
      if (drop.x < -20) {
        drop.x = 375;
        drop.y = 88 + Math.random() * 140;
      }
      if (drop.y > 236) {
        drop.y = 88;
      }
    }

    // Smooth camera blends
    var targetRef = (state.reflectMode && !state.isDucking && state.tunnelState !== 'blackout') ? 1 : 0;
    state.reflectBlend += (targetRef - state.reflectBlend) * Math.min(1, dt * 8.5);
    var targetDuck = state.isDucking ? 1 : 0;
    state.duckBlend += (targetDuck - state.duckBlend) * Math.min(1, dt * 10);

    // Tap pulse decay
    if (state.tapPulse) {
      state.tapPulse.t -= dt;
      if (state.tapPulse.t <= 0) state.tapPulse = null;
    }

    // Banner decay
    if (state.bannerTimer > 0) {
      state.bannerTimer -= dt;
      if (state.bannerTimer <= 0) hideBanner();
    }

    // Jumpscare flash decay
    if (state.jumpscareFlash > 0) {
      state.jumpscareFlash = Math.max(0, state.jumpscareFlash - dt * 1.4);
    }

    // Dark adaptation & look-side timer updates
    if (darkAdapt) darkAdapt.update(dt);
    if (state.lookSideTimer > 0) {
      state.lookSideTimer -= dt;
      if (state.lookSideTimer <= 0) state.lastLookSide = 0;
    }

    // Opt-in Microphone Terror sampling & HUD dot feedback
    if (state.micPenaltyCooldown > 0) state.micPenaltyCooldown -= dt;
    if (state.micSpikeFlash > 0) state.micSpikeFlash -= dt;
    if (mic && mic.isEnabled()) {
      var micSample = mic.sample(dt);
      var micPill = dom['hud-mic-pill'];
      var micDot = dom['hud-mic-dot'];
      if (micDot) {
        var dotScale = 1 + Math.min(0.85, micSample.level * 1.1);
        micDot.style.transform = 'scale(' + dotScale.toFixed(2) + ')';
      }
      if (micPill) {
        micPill.classList.toggle('hot', micSample.level > 0.42 && state.micSpikeFlash <= 0);
        micPill.classList.toggle('spiked', state.micSpikeFlash > 0);
      }
      // If player gasps/makes sound while ducking during a Tunnel Blackout!
      if (micSample.spiked && state.tunnelState === 'blackout' && state.isDucking && state.micPenaltyCooldown <= 0) {
        state.micPenaltyCooldown = 1.65;
        state.micSpikeFlash = 0.85;
        state.sanity = Math.max(0, state.sanity - 18);
        var micSide = Math.random() < 0.5 ? -0.65 : 0.65;
        pulseSideRadar(micSide, false);
        if (proAudio) {
          proAudio.playVocalHorror('whisper_close', micSide, 0, 0.65, 1.0);
        }
        if (global.TrainAudio) {
          global.TrainAudio.flashRed();
          global.TrainAudio.vibrate([70, 40, 100], 'heavy');
        }
        showBanner('Ssshh... penumpang di belakangmu menoleh... (-18% Ketenangan)', 'danger', 3.4);
        if (state.sanity <= 0) {
          triggerGameOver(
            'IA MENDENGAR NAPASMU',
            'Kau terkesiap di dalam gelap terowongan Gerbong 0' + state.carriage + '. Tepat di belakang kursimu, sesuatu berhenti bernapas dan perlahan menoleh.'
          );
          return;
        }
        updateHUD();
      }
    }

    // Dawn glow & brake deceleration on victory
    if (state.locoPhase === 'stopping') {
      state.trainSpeed = Math.max(0, state.trainSpeed - dt * 0.55);
      state.dawnGlow = Math.min(1, state.dawnGlow + dt * 0.45);
      updateRadarDOM(dt);
      if (global.TrainAudio) {
        global.TrainAudio.update(dt, { inTunnel: false, isDucking: false, dread: 0, speed: state.trainSpeed });
      }
      return;
    }

    // Lokomotif continuous brake hold
    if (state.carriage === 1 && state.locoPhase === 'brake' && state.brakeHold && !state.transitionLock) {
      state.brakeProgress = Math.min(100, state.brakeProgress + dt * 62);
      if (Math.random() < dt * 8) state.sparkFlash = 0.25;
      if (state.brakeProgress >= 100) {
        triggerVictorySequence();
        return;
      }
      updateHUD();
    }

    // Breath management
    if (state.breathLockTimer > 0) {
      state.breathLockTimer -= dt;
    }
    if (state.isDucking) {
      var drainRate = state.hardMode ? 16.5 : 13.5;
      state.breath = Math.max(0, state.breath - drainRate * dt);
      if (state.breath <= 0) {
        state.isDucking = false;
        state.breathLockTimer = 1.2;
        if (global.TrainAudio) {
          global.TrainAudio.playWhisper(0);
          global.TrainAudio.vibrate(60, 'light');
        }
        showBanner('Napasmu habis! Kau terengah-engah mengangkat kepala!', 'danger', 1.8);
        updateHUD();
      }
    } else {
      state.breath = Math.min(100, state.breath + 26 * dt);
    }

    // Fluorescent light flicker physics
    state.flickerTimer -= dt;
    var lightFlicker = false;
    if (state.tunnelState === 'blackout') {
      state.lightPower = 0;
      if (state.sparkFlash > 0) state.sparkFlash = Math.max(0, state.sparkFlash - dt * 4.5);
    } else if (state.tunnelState === 'warning') {
      lightFlicker = true;
      state.lightPower = Math.random() < 0.4 ? (0.15 + Math.random() * 0.45) : 0.92;
      state.radarTop = Math.max(state.radarTop, 0.78);
      state.radarTopDanger = false;
    } else {
      if (state.flickerTimer <= 0) {
        var glitchChance = state.anomalies.length > 0 ? 0.34 : 0.12;
        state.lightPower = Math.random() < glitchChance ? (0.52 + Math.random() * 0.3) : 1.0;
        lightFlicker = state.lightPower < 0.8;
        state.flickerTimer = 0.08 + Math.random() * 0.28;
      }
    }

    // Whisper-lean animation & subtle dread if staring too long in reflection
    if (state.reflectMode && state.anomalies.length > 0 && state.tunnelState === 'open') {
      for (var i = 0; i < state.anomalies.length; i++) {
        var an = state.anomalies[i];
        if (an.type === 'whisper_lean' && state.passengers[an.seatIndex]) {
          state.passengers[an.seatIndex].leanAmount = Math.min(1, state.passengers[an.seatIndex].leanAmount + dt * 0.32);
        }
      }
      // Very gentle dread if staring continuously into haunted glass
      state.sanity = Math.max(10, state.sanity - (state.hardMode ? 1.6 : 0.8) * dt);
    }

    // Ambient haunted whispers / radar tells
    if (state.anomalies.length > 0 && state.tunnelState === 'open' && !state.transitionLock) {
      state.ambientWhisperTimer -= dt;
      if (state.ambientWhisperTimer <= 0) {
        var pickA = pickRandom(state.anomalies);
        var aPan = SEATS[pickA.seatIndex] ? SEATS[pickA.seatIndex].pan : 0;
        if (pickA.type === 'cursed_led' || pickA.type === 'inverted_strap') {
          state.radarTop = 0.85;
          state.radarTopDanger = true;
          if (global.TrainAudio) global.TrainAudio.playLightSpark();
        } else {
          pulseSideRadar(aPan, true);
          if (global.TrainAudio) global.TrainAudio.playWhisper(aPan);
        }
        state.ambientWhisperTimer = state.hardMode ? (4.0 + Math.random() * 3.5) : (6.0 + Math.random() * 4.5);
      }
    }

    // Occasional false acoustic cues behind your seat for paranoia
    if (state.tunnelState === 'open' && !state.transitionLock && state.carriage > 1) {
      state.falseCueTimer -= dt;
      if (state.falseCueTimer <= 0) {
        if (proAudio && state.tension > 0.16) {
          proAudio.playFalseCue(pickRandom(['step_behind', 'handle', 'creak']));
        }
        state.falseCueTimer = state.hardMode ? (11 + Math.random() * 8) : (15 + Math.random() * 10);
      }
    }

    // Tunnel Blackout state machine
    if (!state.transitionLock && state.locoPhase !== 'brake') {
      state.tunnelTimer -= dt;

      if (state.tunnelState === 'open' && state.tunnelTimer <= 0) {
        state.tunnelState = 'warning';
        state.tunnelTimer = state.hardMode ? 2.1 : 2.5;
        if (global.TrainAudio) {
          global.TrainAudio.playTunnelApproach();
          global.TrainAudio.vibrate([40, 60, 40], 'light');
        }
        showBanner('MEMASUKI TEROWONGAN GELAP — Siap tahan [MENUNDUK]!', 'warn', 2.4);
        updateHUD();
      } else if (state.tunnelState === 'warning' && state.tunnelTimer <= 0) {
        state.tunnelState = 'blackout';
        state.reflectMode = false;
        state.blackoutExposure = 0;
        state.blackoutWhisperTimer = 0.95;
        state.blackoutSparkTimer = 1.1;
        state.tunnelTimer = state.carriage === 1
          ? (state.hardMode ? 5.2 : 4.6)
          : (state.hardMode ? (4.4 + Math.random() * 1.3) : (4.0 + Math.random() * 1.4));
        if (darkAdapt) darkAdapt.triggerFlash(0.68);
        if (global.TrainAudio) {
          global.TrainAudio.playLightSpark();
          global.TrainAudio.triggerVacuumSilence(1.1);
          global.TrainAudio.vibrate(90, 'heavy');
        } else if (proAudio) {
          proAudio.triggerVacuumSilence(1.1);
        }
        updateHUD();
      } else if (state.tunnelState === 'blackout') {
        state.radarTop = Math.max(state.radarTop, 0.9);
        state.radarTopDanger = true;

        // Periodic sparks & pacing whispers inside blackout
        state.blackoutSparkTimer -= dt;
        if (state.blackoutSparkTimer <= 0) {
          state.sparkFlash = 0.95;
          if (darkAdapt) darkAdapt.triggerFlash(0.32);
          if (global.TrainAudio) global.TrainAudio.playLightSpark();
          state.blackoutSparkTimer = 0.9 + Math.random() * 1.1;
        }

        state.blackoutWhisperTimer -= dt;
        if (state.blackoutWhisperTimer <= 0 && hasActiveEntity()) {
          var side = Math.random() < 0.5 ? -0.85 : 0.85;
          pulseSideRadar(side, !state.isDucking ? false : true);
          if (proAudio) {
            proAudio.playVocalHorror('whisper_close', side, 0, 0.65, 0.95);
          } else if (global.TrainAudio) {
            global.TrainAudio.playWhisper(side);
          }
          state.blackoutWhisperTimer = 1.25 + Math.random() * 0.95;
        }

        // Danger check if entity is present and player refuses to duck
        if (hasActiveEntity() && !state.isDucking) {
          state.blackoutExposure += dt;
          var grace = state.hardMode ? 0.95 : 1.25;
          if (state.blackoutExposure > grace) {
            var penRate = state.hardMode ? 44 : 30;
            state.sanity = Math.max(0, state.sanity - penRate * dt);
            if (Math.random() < dt * 3.5 && global.TrainAudio) {
              global.TrainAudio.flashRed();
              global.TrainAudio.vibrate(65, 'heavy');
            }
            if (state.sanity <= 0) {
              triggerGameOver(
                'MENATAP KE DALAM GELAP',
                'Kau tidak menunduk saat terowongan memadamkan lampu di Gerbong 0' + state.carriage + '. Saat listrik menyala kembali, hanya pantulan wajahmu yang tersisa di kaca.'
              );
              return;
            }
          }
        } else {
          state.blackoutExposure = Math.max(0, state.blackoutExposure - dt * 1.5);
        }

        // Exit tunnel blackout
        if (state.tunnelTimer <= 0) {
          state.tunnelState = 'open';
          state.tunnelsSurvived++;
          state.sparkFlash = 0.6;
          if (darkAdapt) darkAdapt.triggerFlash(0.95);
          if (global.TrainAudio) global.TrainAudio.playLightSpark();

          if (state.carriage === 1 && state.locoPhase === 'approach') {
            state.locoPhase = 'brake';
            state.tunnelTimer = 999;
            showBanner('TEROWONGAN BERAKHIR! SEKARANG TAHAN [TARIK REM DARURAT!]!', 'safe', 4.5);
            setStatusText('TAHAN / KETUK [TARIK REM DARURAT!] SEKARANG!');
            if (global.TrainAudio) global.TrainAudio.playPelogNote(5, 0);
          } else {
            state.tunnelTimer = state.hardMode ? (10 + Math.random() * 4.5) : (14.5 + Math.random() * 5.5);
            showBanner('Lampu menyala kembali. Kau bisa mengangkat kepala.', '', 2.2);
          }
          updateHUD();
        }
      }
    }

    // Update continuous audio engine & peripheral apparition controller
    var dread = Math.max(
      (100 - state.sanity) / 100,
      state.tunnelState === 'blackout' ? 0.92 : (state.tunnelState === 'warning' ? 0.62 : (state.anomalies.length > 0 ? (state.reflectMode ? 0.54 : 0.36) : 0.14))
    );
    state.tension = dread;
    if (peripheral) {
      var perTension = state.reflectMode ? Math.max(0.58, dread) : dread * 0.65;
      peripheral.update(dt, perTension, state.lastLookSide);
    }
    if (proAudio) {
      proAudio.setInfrasound(dread);
    }
    if (global.TrainAudio) {
      global.TrainAudio.update(dt, {
        inTunnel: state.tunnelState === 'blackout',
        tunnelWarning: state.tunnelState === 'warning',
        lightFlicker: lightFlicker,
        isDucking: state.isDucking,
        dread: dread,
        speed: state.trainSpeed
      });
    }

    updateRadarDOM(dt);
    updateHUD();
  }

  // ==================== 2D CANVAS RENDERER (360 x 400) ====================
  function renderFrame() {
    if (!ctx || state.screen !== 'game') return;

    var W = 360;
    var H = 400;
    var swayX = Math.sin(state.swayPhase) * 2.2 * state.trainSpeed;
    var swayY = Math.abs(Math.sin(state.swayPhase * 2)) * 1.6 * state.trainSpeed;

    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // Apply subtle camera zoom during Reflection Focus or crouch shift when Ducking
    var zoom = 1 + state.reflectBlend * 0.11;
    var camY = -state.reflectBlend * 14 + state.duckBlend * 115;
    ctx.translate(W / 2 + swayX * 0.6, H / 2 + camY + swayY * 0.6);
    ctx.scale(zoom, zoom);
    ctx.translate(-W / 2, -H / 2);

    if (state.carriage === 1) {
      renderLocomotive(W, H, swayX, swayY);
    } else {
      renderPassengerCarriage(W, H, swayX, swayY);
    }

    ctx.restore();

    // Ducking floor overlay (when holding #btn-duck)
    if (state.duckBlend > 0.08) {
      renderDuckingOverlay(W, H);
    }

    // Tunnel Blackout darkness & spark silhouettes
    if (state.tunnelState === 'blackout') {
      renderBlackoutOverlay(W, H);
    }

    // Tap inspection pulse feedback
    if (state.tapPulse) {
      var p = state.tapPulse;
      var prog = 1 - p.t / 0.75;
      ctx.save();
      ctx.strokeStyle = p.ok ? 'rgba(255, 76, 76, ' + (1 - prog) + ')' : 'rgba(158, 240, 214, ' + (1 - prog) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 10 + prog * 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Jumpscare momentary phantom face overlay
    if (state.jumpscareFlash > 0) {
      renderJumpscareFlash(W, H, state.jumpscareFlash);
    }

    // Peripheral "Did I just see that?!" silent face pressing at edge of carriage glass
    if (peripheral && state.tunnelState !== 'blackout' && !state.isDucking && (state.reflectBlend > 0.12 || state.tension > 0.35)) {
      peripheral.draw(ctx, W, H, state.time);
    }

    // Reflection green-cyan vignette frame
    if (state.reflectBlend > 0.05 && state.tunnelState !== 'blackout') {
      ctx.save();
      var grd = ctx.createRadialGradient(W / 2, H / 2 - 20, 90, W / 2, H / 2, 232);
      grd.addColorStop(0, 'rgba(0,0,0,0)');
      grd.addColorStop(1, 'rgba(4, 20, 18, ' + (0.72 * state.reflectBlend) + ')');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // Human-eye dark adaptation glare & post-flash blindness
    if (darkAdapt) {
      var glare = darkAdapt.getFlash();
      var glareTint = glare > 0.01 ? 'rgba(210, 248, 236, ' + (glare * 0.82).toFixed(3) + ')' : null;
      darkAdapt.draw(ctx, W, H, glareTint);
    }

    // Flagship VHS Midnight Train post-processing pass (grain, scanlines, chromatic tear, cabin vignette)
    if (FX && typeof FX.drawPostFX === 'function') {
      var postTension = state.tunnelState === 'blackout'
        ? Math.max(0.86, state.tension)
        : Math.min(1, state.tension + (state.reflectBlend * 0.14));
      FX.drawPostFX(ctx, W, H, state.time, postTension, 'vhs');
    }
  }

  function renderPassengerCarriage(W, H, swayX, swayY) {
    var lp = state.lightPower;

    // 1. Grimy rusted midnight economy train wall base
    var wallGrad = ctx.createLinearGradient(0, 0, 0, H);
    wallGrad.addColorStop(0, '#0c1214');
    wallGrad.addColorStop(0.28, '#131c1e');
    wallGrad.addColorStop(0.62, '#101719');
    wallGrad.addColorStop(1, '#070a0b');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, W, H);

    // Worn damp plaster/paint wall grime across cabin bulkheads
    if (FX) {
      FX.applyGrunge(ctx, 0, 62, W, 252, 'plaster', 0.36, 29);
    }

    // Overhead corroded steel ceiling panel + riveted ribs
    var ceilGrad = ctx.createLinearGradient(0, 0, 0, 64);
    ceilGrad.addColorStop(0, '#070b0c');
    ceilGrad.addColorStop(1, '#10181a');
    ctx.fillStyle = ceilGrad;
    ctx.fillRect(0, 0, W, 62);
    if (FX) {
      FX.applyGrunge(ctx, 0, 0, W, 64, 'rust', 0.44, 17);
    }
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.lineWidth = 1.5;
    for (var rx = 18; rx < W; rx += 114) {
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx, 62);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(140, 210, 190, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 62);
    ctx.lineTo(W, 62);
    ctx.stroke();

    // Flickering overhead fluorescent tube with blackened burned ends & harsh downward chiaroscuro cone
    ctx.save();
    ctx.fillStyle = '#07090a';
    ctx.fillRect(36, 10, W - 72, 12);
    ctx.fillStyle = 'rgba(176, 242, 218, ' + (0.86 * lp) + ')';
    ctx.fillRect(46, 12, W - 92, 7);
    // Burned dark mercury ends of old fluorescent tube
    ctx.fillStyle = 'rgba(16, 14, 10, 0.78)';
    ctx.fillRect(46, 12, 16, 7);
    ctx.fillRect(W - 62, 12, 16, 7);
    var glow = ctx.createRadialGradient(W / 2, 16, 12, W / 2, 120, 225);
    glow.addColorStop(0, 'rgba(155, 232, 206, ' + (0.28 * lp) + ')');
    glow.addColorStop(0.45, 'rgba(98, 152, 138, ' + (0.09 * lp) + ')');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 16, W, 240);
    ctx.restore();

    // 2. Overhead Red LED Scrolling Sign
    renderLedSign(W);

    // 3. Three Dark Commuter Windows (passing midnight forest + 6 FPS CHIAROSCURO REFLECTION!)
    for (var i = 0; i < 3; i++) {
      renderWindowAndReflection(SEATS[i], state.passengers[i], i, swayX, swayY);
    }

    // Corroded steel window pillars + rust drip stains under window sills
    var pillars = [0, 118, 232, 346];
    for (var pi = 0; pi < pillars.length; pi++) {
      var px = pillars[pi];
      var pw = (pi === 0 || pi === 3) ? 14 : 10;
      ctx.fillStyle = '#0e1416';
      ctx.fillRect(px, 82, pw, 156);
      if (FX) FX.applyGrunge(ctx, px, 82, pw, 156, 'rust', 0.48, 37 + pi * 7);
      // Rust streak dripping down lower panel
      var streakG = ctx.createLinearGradient(0, 236, 0, 260);
      streakG.addColorStop(0, 'rgba(56, 24, 12, 0.55)');
      streakG.addColorStop(1, 'rgba(56, 24, 12, 0)');
      ctx.fillStyle = streakG;
      ctx.fillRect(px + 2, 236, Math.max(4, pw - 4), 24);
    }

    // 4. Lower cabin wall & worn Indonesian economy commuter bench
    ctx.fillStyle = '#0d1416';
    ctx.fillRect(0, 236, W, 80);
    if (FX) {
      FX.applyGrunge(ctx, 0, 236, W, 80, 'plaster', 0.34, 41);
    }
    // Worn soiled rust-brown economy bench cushion with fabric weave grit
    var benchGrad = ctx.createLinearGradient(0, 258, 0, 314);
    benchGrad.addColorStop(0, '#3e2214');
    benchGrad.addColorStop(0.45, '#2b160c');
    benchGrad.addColorStop(1, '#120804');
    ctx.fillStyle = benchGrad;
    ctx.fillRect(10, 258, W - 20, 54);
    if (FX) {
      FX.applyGrunge(ctx, 10, 258, W - 20, 54, 'fabric', 0.52, 43);
    }
    // Deep bench crevice & worn vinyl seam shadows
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(10, 290, W - 20, 4);
    ctx.strokeStyle = 'rgba(210, 150, 110, 0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 258, W - 20, 54);

    // Seat dividers (corroded metal armrests)
    ctx.fillStyle = '#121618';
    ctx.fillRect(122, 258, 5, 54);
    ctx.fillRect(235, 258, 5, 54);

    // Deep shadow beneath bench
    var underBench = ctx.createLinearGradient(0, 312, 0, 344);
    underBench.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
    underBench.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = underBench;
    ctx.fillRect(0, 312, W, 32);

    // 5. Ribbed corroded steel train floor
    var floorGrad = ctx.createLinearGradient(0, 314, 0, H);
    floorGrad.addColorStop(0, '#0d1214');
    floorGrad.addColorStop(1, '#050708');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 314, W, H - 314);
    if (FX) {
      FX.applyGrunge(ctx, 0, 314, W, H - 314, 'rust', 0.46, 59);
    }

    // Floor perspective steel ribs
    ctx.strokeStyle = 'rgba(130, 165, 160, 0.08)';
    ctx.lineWidth = 1;
    for (var fx = 24; fx < W; fx += 28) {
      ctx.beginPath();
      ctx.moveTo(fx, 314);
      ctx.lineTo(fx + (fx - W / 2) * 0.28, H);
      ctx.stroke();
    }

    // Anomaly: Wet barefoot tracks across the floor!
    if (state.footprintSeatIndex >= 0) {
      renderWetFootprints(state.footprintSeatIndex);
    }

    // 6. Foreground Passengers (moody chiaroscuro commuters — sink into shadow in reflection mode!)
    var fgAlpha = 1 - state.reflectBlend * 0.56;
    ctx.save();
    ctx.globalAlpha = fgAlpha;
    for (var p = 0; p < 3; p++) {
      if (state.passengers[p] && state.passengers[p].present) {
        renderForegroundPassenger(SEATS[p].x, state.passengers[p], swayX, swayY);
      }
    }
    ctx.restore();

    // 7. Overhead horizontal stainless rail + 5 swaying hand-straps
    renderHandStraps(W, swayX);

    // 8. Spotted anomaly confirmation reticles
    renderSpottedMarkers();

    // Heavy chiaroscuro cabin shadow when fluorescent tube dips
    if (lp < 0.95) {
      ctx.fillStyle = 'rgba(2, 4, 5, ' + ((1 - lp) * 0.78) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

  function renderLedSign(W) {
    var x = 66, y = 34, w = W - 132, h = 22;
    ctx.fillStyle = '#070a0b';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = state.isCursedLed ? 'rgba(224, 54, 54, 0.7)' : 'rgba(130, 170, 165, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x, y, w, h);

    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 3, y + 2, w - 6, h - 4);
    ctx.clip();

    ctx.font = 'bold 10px ui-monospace, monospace';
    ctx.fillStyle = state.isCursedLed
      ? (Math.sin(state.time * 18) > -0.3 ? '#ff3838' : '#7a0c0c')
      : '#e28836';
    var txt = state.ledText || 'KA MALAM 00:47';
    var tw = Math.max(200, txt.length * 6.5);
    var offset = (state.ledScroll % (tw + w)) - w;
    ctx.fillText(txt, x + w - offset, y + 14.5);
    ctx.restore();
  }

  function renderWindowAndReflection(seat, passenger, idx, swayX, swayY) {
    var wx = seat.winX;
    var wy = 86;
    var ww = seat.winW;
    var wh = 148;

    // Window outer frame
    ctx.fillStyle = '#0b1113';
    ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);

    ctx.save();
    ctx.beginPath();
    ctx.rect(wx, wy, ww, wh);
    ctx.clip();

    // Pitch-black midnight sky outside
    var skyGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    skyGrad.addColorStop(0, '#020508');
    skyGrad.addColorStop(1, '#071116');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(wx, wy, ww, wh);

    // Passing dark trees & electric poles outside
    var scroll = state.sceneryScroll;
    ctx.fillStyle = '#04090d';
    for (var t = -1; t < 4; t++) {
      var tx = wx + ((t * 70 - scroll * 0.85) % 210 + 210) % 210 - 50;
      ctx.beginPath();
      ctx.moveTo(tx, wy + wh);
      ctx.lineTo(tx + 24, wy + 52 + (t % 2) * 14);
      ctx.lineTo(tx + 54, wy + wh);
      ctx.fill();
    }

    // Occasional distant yellow pole light zipping past
    var poleX = wx + (((-scroll * 1.4 + idx * 110) % 420) + 420) % 420 - 60;
    if (poleX > wx - 10 && poleX < wx + ww + 10) {
      ctx.fillStyle = 'rgba(230, 170, 75, 0.22)';
      ctx.fillRect(poleX, wy, 4, wh);
      ctx.fillStyle = 'rgba(255, 210, 120, 0.55)';
      ctx.beginPath();
      ctx.arc(poleX + 2, wy + 36, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Slanting rain streaks on glass
    ctx.strokeStyle = 'rgba(170, 225, 220, 0.22)';
    ctx.lineWidth = 1;
    for (var r = 0; r < state.rainDrops.length; r++) {
      var d = state.rainDrops[r];
      if (d.x >= wx - 12 && d.x <= wx + ww + 12) {
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.7, d.y + 4);
        ctx.stroke();
      }
    }

    // ==================== GLASS REFLECTION LAYER ====================
    // Faint when normal view (0.14), razor-clear when INTIP KACA is active (0.94)!
    var refAlpha = 0.13 + state.reflectBlend * 0.82;
    ctx.save();
    ctx.globalAlpha = refAlpha;
    renderPassengerReflection(seat.x, wy + 12, passenger, swayX, swayY);
    ctx.restore();

    // Diagonal glass reflection sheen
    ctx.fillStyle = 'rgba(158, 240, 214, ' + (0.04 + state.reflectBlend * 0.08) + ')';
    ctx.beginPath();
    ctx.moveTo(wx, wy + 24);
    ctx.lineTo(wx + 38, wy);
    ctx.lineTo(wx + 58, wy);
    ctx.lineTo(wx, wy + 58);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Crisp rubber window seal border
    ctx.strokeStyle = state.reflectBlend > 0.3 ? 'rgba(158, 240, 214, 0.35)' : 'rgba(120, 155, 150, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(wx, wy, ww, wh);
  }

  function renderPassengerReflection(cx, topY, p, swayX, swayY) {
    if (!p) return;
    var anom = p.anomalyType;
    var rx = cx + Math.sin(state.swayPhase + p.phase) * 1.4;
    var ry = topY + 60 + swayY * 0.45;

    // 1. NO REFLECTION anomaly: seat occupied in cabin, glass completely empty!
    if (anom === 'no_reflection') {
      // Faint eerie dark void vignette where a reflection SHOULD be
      var voidG = ctx.createRadialGradient(rx, ry + 8, 4, rx, ry + 12, 42);
      voidG.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
      voidG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = voidG;
      ctx.beginPath();
      ctx.arc(rx, ry + 12, 42, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // 2. GHOST IN EMPTY SEAT — 6 FPS Uncanny Kuntilanak Reflection in the rain-streaked glass!
    if (anom === 'ghost_empty_seat') {
      if (FX) {
        FX.drawChiaroscuroGhost(ctx, rx, ry + 26, 0.88, 'kuntilanak', state.time, 0.96, {
          fps: 6,
          scream: true,
          eyeColor: '#ff3842',
          jitter: 1.4
        });
      }
      return;
    }

    // Normal empty seat -> no reflection
    if (!p.present) return;

    // 3. POCONG SHROUD — 6 FPS Uncanny Chiaroscuro Pocong Reflection!
    if (anom === 'pocong') {
      if (FX) {
        FX.drawChiaroscuroGhost(ctx, rx, ry + 26, 0.88, 'pocong', state.time, 0.96, {
          fps: 6,
          scream: true,
          jitter: 1.2
        });
      }
      return;
    }

    // 4. HOLLOW GRIN — 6 FPS Distorted Train Reflection with gaping hollow mouth & fingers on glass!
    if (anom === 'hollow_grin') {
      if (FX) {
        FX.drawChiaroscuroGhost(ctx, rx, ry + 14, 0.92, 'train_reflection', state.time, 0.97, {
          fps: 6,
          scream: true,
          hands: true,
          eyeColor: '#e4f7f2',
          jitter: 1.5
        });
      }
      return;
    }

    // 5. WHITE EYES — 6 FPS Neck-Snapped Peeker Face with piercing cold white pinpricks!
    if (anom === 'white_eyes') {
      if (FX) {
        FX.drawChiaroscuroGhost(ctx, rx, ry + 14, 0.88, 'peeker_face', state.time, 0.97, {
          fps: 6,
          tilt: 0.78,
          scream: false,
          eyeColor: '#ffffff',
          jitter: 1.25
        });
      }
      return;
    }

    // 6. TWISTED HEAD — 6 FPS Inverted Upside-Down Crawler hanging in the window reflection!
    if (anom === 'twisted_head') {
      if (FX) {
        FX.drawChiaroscuroGhost(ctx, rx, ry + 24, 0.90, 'upside_down', state.time, 0.97, {
          fps: 6,
          scream: true,
          eyeColor: '#d4ecff',
          jitter: 1.4
        });
      }
      return;
    }

    // 7. WHISPER LEAN — 6 FPS Uncanny Train Reflection pressing closer with breath fog on glass!
    if (anom === 'whisper_lean') {
      ctx.save();
      var fogR = 18 + p.leanAmount * 22;
      var fogG = ctx.createRadialGradient(rx, ry + 18, 2, rx, ry + 18, fogR);
      fogG.addColorStop(0, 'rgba(176, 218, 212, ' + (0.22 + p.leanAmount * 0.34).toFixed(2) + ')');
      fogG.addColorStop(1, 'rgba(176, 218, 212, 0)');
      ctx.fillStyle = fogG;
      ctx.beginPath();
      ctx.arc(rx, ry + 18, fogR, 0, Math.PI * 2);
      ctx.fill();
      if (FX) {
        FX.drawChiaroscuroGhost(ctx, rx, ry + 12, 0.86 + p.leanAmount * 0.44, 'train_reflection', state.time, 0.97, {
          fps: 6,
          scream: true,
          hands: true,
          eyeColor: '#9ef0d6',
          jitter: 1.85
        });
      }
      ctx.restore();
      return;
    }

    // NORMAL COMMUTER REFLECTION: dim, bowed chiaroscuro silhouette drowned in midnight glass shadow
    ctx.save();
    ctx.translate(rx, ry);

    // Slumped coat/shoulder reflection in dim glass
    var shG = ctx.createLinearGradient(0, 14, 0, 86);
    shG.addColorStop(0, 'rgba(120, 162, 156, 0.34)');
    shG.addColorStop(0.45, 'rgba(54, 78, 76, 0.24)');
    shG.addColorStop(1, 'rgba(8, 12, 14, 0.05)');
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.moveTo(-28, 86);
    ctx.bezierCurveTo(-28, 42, -20, 24, -8, 21);
    ctx.lineTo(8, 21);
    ctx.bezierCurveTo(20, 24, 28, 42, 28, 86);
    ctx.closePath();
    ctx.fill();

    // Bowed head silhouette (drowned in shadow — calm, downcast, NOT staring)
    ctx.save();
    ctx.rotate(p.headTilt);
    var headG = ctx.createRadialGradient(-2, -9, 2, 0, 3, 18);
    headG.addColorStop(0, 'rgba(148, 186, 178, 0.44)');
    headG.addColorStop(0.5, 'rgba(52, 68, 68, 0.34)');
    headG.addColorStop(1, 'rgba(6, 10, 12, 0.55)');
    ctx.fillStyle = headG;
    ctx.beginPath();
    if (p.style.hijab || p.style.hood) {
      ctx.moveTo(0, -16);
      ctx.bezierCurveTo(16, -15, 19, 2, 15, 21);
      ctx.lineTo(-15, 21);
      ctx.bezierCurveTo(-19, 2, -16, -15, 0, -16);
    } else {
      ctx.moveTo(0, -15);
      ctx.bezierCurveTo(12, -14, 13, 4, 8, 14);
      ctx.quadraticCurveTo(0, 18, -8, 14);
      ctx.bezierCurveTo(-13, 4, -12, -14, 0, -15);
    }
    ctx.closePath();
    ctx.fill();

    // Deep overhead brow shadow (no staring face for normal commuters)
    ctx.fillStyle = 'rgba(4, 8, 10, 0.68)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 9.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle crimson LED glint ONLY if linked to cursed_led anomaly
    if (state.isCursedLed && state.anomalies.some(function (a) { return a.type === 'cursed_led' && a.seatIndex === p.seatIndex; })) {
      ctx.fillStyle = 'rgba(255, 52, 52, 0.78)';
      ctx.fillRect(-4.5, 0.5, 1.8, 1.4);
      ctx.fillRect(2.8, 0.5, 1.8, 1.4);
    }

    ctx.restore();
    ctx.restore();
  }

  function renderForegroundPassenger(cx, p, swayX, swayY) {
    var breathe = Math.sin(state.time * 1.4 + p.phase) * 0.9;
    var px = cx + Math.sin(state.swayPhase + p.phase) * 1.8;
    var py = 186 + swayY * 0.65 + breathe * 0.35;

    ctx.save();
    ctx.translate(px, py);

    // Grounded under-seat cast shadow
    var castG = ctx.createRadialGradient(0, 168, 6, 0, 168, 36);
    castG.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
    castG.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = castG;
    ctx.beginPath();
    ctx.ellipse(0, 168, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draped shadowed trousers & worn commuter shoes
    var legGrad = ctx.createLinearGradient(0, 106, 0, 170);
    legGrad.addColorStop(0, '#12171b');
    legGrad.addColorStop(0.55, '#090c0e');
    legGrad.addColorStop(1, '#040607');
    ctx.fillStyle = legGrad;
    ctx.beginPath();
    ctx.moveTo(-19, 108); ctx.lineTo(-4, 108); ctx.lineTo(-6, 166); ctx.lineTo(-17, 166); ctx.closePath();
    ctx.moveTo(4, 108); ctx.lineTo(19, 108); ctx.lineTo(17, 166); ctx.lineTo(6, 166); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#050708';
    ctx.beginPath();
    ctx.ellipse(-11, 167, 8.5, 3.8, -0.08, 0, Math.PI * 2);
    ctx.ellipse(11, 167, 8.5, 3.8, 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Moody slumped commuter torso / coat / hijab drape with chiaroscuro gradient + fabric grunge!
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-31, 114);
    ctx.bezierCurveTo(-33, 72, -31, 42, -16, 32);
    ctx.quadraticCurveTo(0, 26, 16, 32);
    ctx.bezierCurveTo(31, 42, 33, 72, 31, 114);
    ctx.closePath();

    var coatGrad = ctx.createLinearGradient(0, 26, 0, 114);
    coatGrad.addColorStop(0, p.style.coat);
    coatGrad.addColorStop(0.45, '#11161a');
    coatGrad.addColorStop(1, '#050709');
    ctx.fillStyle = coatGrad;
    ctx.fill();

    // Clip fabric weave grunge strictly inside commuter garment!
    ctx.clip();
    if (FX) {
      FX.applyGrunge(ctx, -34, 24, 68, 94, 'fabric', 0.48, 71 + p.seatIndex * 13);
    }
    // Deep center fold & hunched chest shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.moveTo(-8, 32);
    ctx.quadraticCurveTo(0, 56, 6, 114);
    ctx.lineTo(-10, 114);
    ctx.closePath();
    ctx.fill();
    // Side arm crease shadows
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20, 48); ctx.quadraticCurveTo(-22, 82, -18, 112);
    ctx.moveTo(20, 48); ctx.quadraticCurveTo(22, 82, 18, 112);
    ctx.stroke();
    ctx.restore();

    // Cold overhead fluorescent rim highlight along slumped shoulders
    ctx.strokeStyle = 'rgba(154, 224, 202, ' + (0.22 * state.lightPower).toFixed(2) + ')';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-27, 46);
    ctx.quadraticCurveTo(0, 25, 27, 46);
    ctx.stroke();

    // Worn commuter bag hugged tightly on lap
    if (p.style.bag) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(-18, 74, 36, 30, 4) : ctx.rect(-18, 74, 36, 30);
      var bagG = ctx.createLinearGradient(0, 74, 0, 104);
      bagG.addColorStop(0, '#181e22');
      bagG.addColorStop(1, '#07090b');
      ctx.fillStyle = bagG;
      ctx.fill();
      ctx.clip();
      if (FX) FX.applyGrunge(ctx, -18, 74, 36, 30, 'fabric', 0.45, 97 + p.seatIndex);
      ctx.restore();
      ctx.strokeStyle = 'rgba(140, 185, 175, 0.12)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-18, 74, 36, 30);
      // Shadowed forearms resting across bag
      ctx.fillStyle = '#090c0e';
      ctx.fillRect(-24, 80, 11, 14);
      ctx.fillRect(13, 80, 11, 14);
    }

    // Neck cavity shadow
    ctx.fillStyle = '#030405';
    ctx.beginPath();
    ctx.ellipse(0, 29, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bowed Head Drowned in Overhead Chiaroscuro Shadow (NO cartoon ovals or two-dash eyes!)
    ctx.save();
    ctx.translate(0, 4 + breathe * 0.4);
    ctx.rotate(p.headTilt);

    if (p.style.hijab) {
      // Draped dark hijab contour with fabric grit
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.bezierCurveTo(18, -12, 22, 10, 18, 30);
      ctx.quadraticCurveTo(0, 36, -18, 30);
      ctx.bezierCurveTo(-22, 10, -18, -12, 0, -14);
      ctx.closePath();
      var hijG = ctx.createLinearGradient(0, -14, 0, 34);
      hijG.addColorStop(0, '#2a2033');
      hijG.addColorStop(0.55, '#15101c');
      hijG.addColorStop(1, '#07050a');
      ctx.fillStyle = hijG;
      ctx.fill();
      ctx.clip();
      if (FX) FX.applyGrunge(ctx, -22, -16, 44, 52, 'fabric', 0.52, 103 + p.seatIndex);
      ctx.restore();
    } else if (p.style.hood) {
      // Heavy slumped hoodie cowl casting pitch shadow over face
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.bezierCurveTo(20, -14, 22, 8, 17, 27);
      ctx.lineTo(-17, 27);
      ctx.bezierCurveTo(-22, 8, -20, -14, 0, -16);
      ctx.closePath();
      var hdG = ctx.createLinearGradient(0, -16, 0, 28);
      hdG.addColorStop(0, '#1e262c');
      hdG.addColorStop(0.55, '#0e1317');
      hdG.addColorStop(1, '#040608');
      ctx.fillStyle = hdG;
      ctx.fill();
      ctx.clip();
      if (FX) FX.applyGrunge(ctx, -22, -18, 44, 48, 'fabric', 0.5, 113 + p.seatIndex);
      ctx.restore();
    }

    // Sculpted gaunt face contour (80% drowned in downward overhead shadow!)
    var faceG = ctx.createRadialGradient(0, -4, 1, 0, 7, 17);
    faceG.addColorStop(0, 'rgba(98, 92, 84, 0.72)');
    faceG.addColorStop(0.45, 'rgba(34, 32, 30, 0.88)');
    faceG.addColorStop(1, 'rgba(4, 5, 6, 0.98)');
    ctx.fillStyle = faceG;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.bezierCurveTo(11.5, -9, 11.5, 6, 6.5, 17);
    ctx.quadraticCurveTo(0, 21, -6.5, 17);
    ctx.bezierCurveTo(-11.5, 6, -11.5, -9, 0, -10);
    ctx.closePath();
    ctx.fill();

    // Heavy overhead brow shadow concealing downcast eye sockets naturally
    var browShadow = ctx.createLinearGradient(0, -4, 0, 12);
    browShadow.addColorStop(0, 'rgba(2, 3, 4, 0.92)');
    browShadow.addColorStop(0.6, 'rgba(4, 5, 6, 0.72)');
    browShadow.addColorStop(1, 'rgba(4, 5, 6, 0.25)');
    ctx.fillStyle = browShadow;
    ctx.beginPath();
    ctx.ellipse(0, 3.5, 10.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Faint cold overhead catchlight on nose bridge & shadowed cheekbones only
    ctx.fillStyle = 'rgba(140, 152, 144, 0.16)';
    ctx.fillRect(-1, 5, 2, 5.5);

    // Messy dark hair crown if bare-headed
    if (!p.style.hijab && !p.style.hood) {
      ctx.fillStyle = '#07090b';
      ctx.beginPath();
      ctx.moveTo(-12, 2);
      ctx.bezierCurveTo(-14, -12, -6, -16, 0, -16);
      ctx.bezierCurveTo(7, -16, 14, -11, 12, 2);
      ctx.quadraticCurveTo(6, -5, 0, -4);
      ctx.quadraticCurveTo(-6, -5, -12, 2);
      ctx.closePath();
      ctx.fill();
    }

    // Faint cold fluorescent rim line on crown of bowed head
    ctx.strokeStyle = 'rgba(165, 232, 212, ' + (0.24 * state.lightPower).toFixed(2) + ')';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, -3, 12.5, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  function renderHandStraps(W, swayX) {
    // Horizontal stainless overhead grab bar
    ctx.fillStyle = '#47595a';
    ctx.fillRect(0, 68, W, 5);
    ctx.fillStyle = 'rgba(210, 250, 240, 0.25)';
    ctx.fillRect(0, 68, W, 1.5);

    for (var i = 0; i < 5; i++) {
      var sx = 48 + i * 66;
      var inverted = (i === state.invertedStrapIndex);
      var angle = inverted
        ? Math.sin(state.time * 1.4) * 0.04
        : Math.sin(state.swayPhase * 1.05 + i * 0.65) * (0.16 * state.trainSpeed);

      ctx.save();
      ctx.translate(sx, 71);
      if (inverted) {
        // ANOMALY: Hand-strap defies gravity, pointing rigid straight UP!
        ctx.rotate(angle);
        ctx.strokeStyle = '#9aaea9';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -28);
        ctx.stroke();

        ctx.strokeStyle = '#d4e2de';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -37, 9, 0, Math.PI * 2);
        ctx.stroke();

        // Dripping dark liquid from inverted strap
        var dripY = ((state.time * 36) % 34);
        ctx.fillStyle = 'rgba(18, 8, 8, 0.85)';
        ctx.beginPath();
        ctx.arc(0, -20 + dripY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.rotate(angle);
        ctx.strokeStyle = '#607372';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 26);
        ctx.stroke();

        ctx.strokeStyle = '#9bb0ac';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(0, 35, 9, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function renderWetFootprints(seatIdx) {
    var targetX = SEATS[seatIdx] ? SEATS[seatIdx].x : 180;
    ctx.save();
    var steps = [
      { x: 180 + (targetX - 180) * 0.15, y: 386, side: -1 },
      { x: 180 + (targetX - 180) * 0.42, y: 370, side: 1 },
      { x: 180 + (targetX - 180) * 0.72, y: 354, side: -1 },
      { x: targetX,                       y: 336, side: 1 }
    ];
    for (var i = 0; i < steps.length; i++) {
      var st = steps[i];
      ctx.fillStyle = 'rgba(8, 12, 13, 0.92)';
      ctx.beginPath();
      ctx.ellipse(st.x + st.side * 6, st.y, 5.5, 10, st.side * 0.15, 0, Math.PI * 2);
      ctx.fill();
      // Wet glistening edge highlight
      ctx.strokeStyle = 'rgba(130, 195, 185, 0.32)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderSpottedMarkers() {
    for (var i = 0; i < state.anomalies.length; i++) {
      var a = state.anomalies[i];
      if (!a.spotted) continue;

      var mx = SEATS[a.seatIndex] ? SEATS[a.seatIndex].x : 180;
      var my = 160;
      if (a.type === 'cursed_led') { mx = 180; my = 45; }
      else if (a.type === 'inverted_strap') { mx = 48 + a.strapIndex * 66; my = 50; }
      else if (a.type === 'wet_footprints') { my = 358; }

      var pulse = 0.65 + 0.35 * Math.sin(state.time * 8);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 72, 72, ' + pulse + ')';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(mx - 28, my - 22, 56, 44);
      ctx.setLineDash([]);
      ctx.fillStyle = '#ff6b6b';
      ctx.font = 'bold 9px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ANOMALI', mx, my - 26);
      ctx.restore();
    }
  }

  // ==================== LOKOMOTIF (GERBONG 01) RENDERER ====================
  function renderLocomotive(W, H, swayX, swayY) {
    // Corroded dark metal locomotive cab walls
    ctx.fillStyle = '#0a0e10';
    ctx.fillRect(0, 0, W, H);
    if (FX) {
      FX.applyGrunge(ctx, 0, 0, W, H, 'rust', 0.44, 67);
    }

    // Front huge windshield
    var wx = 26, wy = 44, ww = W - 52, wh = 196;
    ctx.save();
    ctx.beginPath();
    ctx.rect(wx, wy, ww, wh);
    ctx.clip();

    // Sky outside: pitch black -> warm Subuh orange-blue dawn during victory brake!
    var sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
    if (state.dawnGlow > 0.02) {
      sky.addColorStop(0, 'rgba(26, 38, 56, 1)');
      sky.addColorStop(0.65, 'rgba(135, 84, 48, ' + state.dawnGlow + ')');
      sky.addColorStop(1, 'rgba(240, 175, 102, ' + state.dawnGlow + ')');
    } else {
      sky.addColorStop(0, '#020406');
      sky.addColorStop(1, '#081014');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(wx, wy, ww, wh);

    // Rushing parallel train tracks & headlamp cone
    var vpX = W / 2 + swayX * 1.5;
    var vpY = wy + 96;

    // Headlamp yellow cone
    var lamp = ctx.createRadialGradient(vpX, vpY + 55, 8, vpX, vpY + 40, 130);
    lamp.addColorStop(0, 'rgba(255, 224, 145, 0.38)');
    lamp.addColorStop(1, 'rgba(255, 224, 145, 0)');
    ctx.fillStyle = lamp;
    ctx.fillRect(wx, wy, ww, wh);

    // Steel rails converging to vanishing point
    ctx.strokeStyle = 'rgba(185, 210, 205, 0.42)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(vpX - 8, vpY); ctx.lineTo(wx + 24, wy + wh);
    ctx.moveTo(vpX + 8, vpY); ctx.lineTo(wx + ww - 24, wy + wh);
    ctx.stroke();

    // Moving sleepers
    ctx.strokeStyle = 'rgba(130, 150, 148, 0.25)';
    ctx.lineWidth = 2;
    for (var s = 0; s < 7; s++) {
      var frac = ((s / 7 + (state.sceneryScroll / 360)) % 1);
      var sy = vpY + frac * frac * (wh - 96);
      var half = 10 + frac * frac * 125;
      ctx.beginPath();
      ctx.moveTo(vpX - half, sy);
      ctx.lineTo(vpX + half, sy);
      ctx.stroke();
    }

    // 6 FPS Uncanny Chiaroscuro Phantom Machinist Reflection in windshield (fades as dawn breaks!)
    var ghostAlpha = (1 - state.dawnGlow) * (0.34 + state.reflectBlend * 0.56);
    if (ghostAlpha > 0.04 && FX) {
      FX.drawChiaroscuroGhost(ctx, W / 2, wy + 104, 1.32, 'train_reflection', state.time, ghostAlpha, {
        fps: 6,
        scream: state.locoPhase === 'approach',
        hands: true,
        eyeColor: '#ffffff',
        jitter: 1.4
      });
      // Shadowed peaked machinist cap visor above chiaroscuro apparition
      ctx.save();
      ctx.globalAlpha = ghostAlpha * 0.85;
      ctx.fillStyle = '#05080a';
      ctx.beginPath();
      ctx.moveTo(W / 2 - 34, wy + 72);
      ctx.quadraticCurveTo(W / 2, wy + 52, W / 2 + 34, wy + 72);
      ctx.lineTo(W / 2 + 28, wy + 80);
      ctx.lineTo(W / 2 - 28, wy + 80);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // Windshield frame & corroded center stanchion
    ctx.strokeStyle = '#253135';
    ctx.lineWidth = 4;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.fillStyle = '#131a1d';
    ctx.fillRect(W / 2 - 3, wy, 6, wh);

    // Control Console Dashboard with weathered rust/plaster steel finish
    ctx.fillStyle = '#11181b';
    ctx.fillRect(10, 248, W - 20, 146);
    if (FX) {
      FX.applyGrunge(ctx, 10, 248, W - 20, 146, 'rust', 0.42, 79);
    }
    ctx.strokeStyle = 'rgba(158, 240, 214, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 248, W - 20, 146);

    // Flashing red hazard lamps
    var hazardOn = Math.sin(state.time * 10) > 0;
    ctx.fillStyle = hazardOn ? '#ff3838' : '#4a0d0d';
    ctx.beginPath();
    ctx.arc(46, 276, 8, 0, Math.PI * 2);
    ctx.arc(W - 46, 276, 8, 0, Math.PI * 2);
    ctx.fill();

    // Speedometer dial
    ctx.strokeStyle = '#6c8782';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(105, 318, 30, 0, Math.PI * 2);
    ctx.stroke();
    var needleAng = -Math.PI * 0.8 + state.trainSpeed * 1.45;
    ctx.strokeStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.moveTo(105, 318);
    ctx.lineTo(105 + Math.cos(needleAng) * 24, 318 + Math.sin(needleAng) * 24);
    ctx.stroke();

    // EMERGENCY BRAKE LEVER (REM DARURAT)
    var leverX = 248;
    var leverY = 338;
    var pullFrac = state.brakeProgress / 100;
    ctx.fillStyle = '#090d0e';
    ctx.fillRect(leverX - 18, 272, 36, 92);
    ctx.strokeStyle = state.locoPhase === 'brake' ? '#ff4444' : '#3d4f52';
    ctx.strokeRect(leverX - 18, 272, 36, 92);

    var handleY = 286 + pullFrac * 62;
    ctx.strokeStyle = '#9aaea9';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(leverX, leverY);
    ctx.lineTo(leverX, handleY);
    ctx.stroke();

    ctx.fillStyle = state.locoPhase === 'brake' ? '#ff2b2b' : '#632020';
    ctx.fillRect(leverX - 26, handleY - 8, 52, 16);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REM DARURAT', leverX, 378);
  }

  // ==================== OVERLAYS (DUCKING, BLACKOUT, JUMPSCARE) ====================
  function renderDuckingOverlay(W, H) {
    ctx.save();
    ctx.globalAlpha = state.duckBlend;

    // Dark vignette looking down at vibrating steel floor
    var g = ctx.createRadialGradient(W / 2, H * 0.72, 35, W / 2, H * 0.5, 230);
    g.addColorStop(0, 'rgba(8, 12, 14, 0.35)');
    g.addColorStop(0.55, 'rgba(3, 5, 6, 0.88)');
    g.addColorStop(1, 'rgba(1, 2, 3, 0.98)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Subtle passing ragged shroud hem & bare ankles at top peripheral edge during haunted blackout!
    if (state.tunnelState === 'blackout' && hasActiveEntity()) {
      var paceT = FX ? FX.uncannyTime(state.time, 6) : state.time;
      var paceX = ((paceT * 82) % (W + 140)) - 70;
      var hemG = ctx.createLinearGradient(paceX, 24, paceX, 100);
      hemG.addColorStop(0, 'rgba(14, 16, 18, 0.92)');
      hemG.addColorStop(0.65, 'rgba(138, 146, 140, 0.24)');
      hemG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = hemG;
      ctx.beginPath();
      ctx.moveTo(paceX - 24, 24);
      ctx.lineTo(paceX + 24, 24);
      ctx.lineTo(paceX + 18, 92);
      ctx.lineTo(paceX + 8, 86);
      ctx.lineTo(paceX - 2, 95);
      ctx.lineTo(paceX - 18, 89);
      ctx.closePath();
      ctx.fill();
    }

    // Breathing condensation pulse at bottom
    var breathPulse = 0.08 + 0.08 * Math.sin(state.time * 4.2);
    ctx.fillStyle = 'rgba(180, 225, 220, ' + breathPulse + ')';
    ctx.beginPath();
    ctx.ellipse(W / 2, H - 10, 120, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(158, 240, 214, 0.65)';
    ctx.font = 'bold 11px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MENUNDUK • TAHAN NAPAS', W / 2, H - 24);
    ctx.restore();
  }

  function renderBlackoutOverlay(W, H) {
    ctx.save();
    // Near total pitch blackness except faint emergency red lamp + spark flashes
    var darkAlpha = Math.max(0.28, 0.96 - state.sparkFlash * 0.62);
    ctx.fillStyle = 'rgba(2, 3, 4, ' + darkAlpha + ')';
    ctx.fillRect(0, 0, W, H);

    // Faint red emergency exit LED glow in upper corner
    var redGlow = ctx.createRadialGradient(W - 28, 22, 2, W - 28, 22, 85);
    redGlow.addColorStop(0, 'rgba(235, 35, 35, 0.55)');
    redGlow.addColorStop(1, 'rgba(235, 35, 35, 0)');
    ctx.fillStyle = redGlow;
    ctx.fillRect(0, 0, W, 120);

    // If NOT ducking and an entity is present, a 6 FPS Chiaroscuro phantom looms in the aisle during sparks!
    if (!state.isDucking && hasActiveEntity() && state.sparkFlash > 0.15 && FX) {
      var scale = 1.75 + state.blackoutExposure * 0.52;
      FX.drawChiaroscuroGhost(ctx, W / 2, H / 2 - 12, scale, 'shadow_tall', state.time, Math.min(0.95, state.sparkFlash * 1.15), {
        fps: 6,
        scream: true,
        eyeColor: '#ff3344',
        jitter: 2.2
      });
    }

    ctx.restore();
  }

  function renderJumpscareFlash(W, H, alpha) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.96, alpha * 1.3);
    ctx.fillStyle = '#050102';
    ctx.fillRect(0, 0, W, H);
    if (FX) {
      FX.drawChiaroscuroGhost(ctx, W / 2, H / 2 + 8, 3.0, 'train_reflection', state.time, Math.min(1, alpha * 1.35), {
        fps: 12,
        scream: true,
        hands: true,
        eyeColor: '#ff2233',
        jitter: 3.0
      });
    }
    ctx.restore();
  }

  // ==================== MAIN ANIMATION LOOP ====================
  var lastTs = 0;
  function frame(ts) {
    if (!lastTs) lastTs = ts;
    var rawDt = (ts - lastTs) / 1000;
    lastTs = ts;
    // Strict potato-phone dt <= 0.05 clamp!
    var dt = Math.min(0.05, Math.max(0, rawDt));

    updateGame(dt);
    renderFrame();
    global.requestAnimationFrame(frame);
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    // Hard Mode toggle
    if (dom['btn-hard-mode']) {
      dom['btn-hard-mode'].addEventListener('click', function () {
        state.hardMode = !state.hardMode;
        updateHardModeUI();
      });
    }

    // Opt-In Microphone Terror toggle (NEVER auto-prompts on load!)
    if (dom['btn-mic-toggle']) {
      dom['btn-mic-toggle'].addEventListener('click', function () {
        if (!mic) {
          updateMicUI('unsupported');
          return;
        }
        if (mic.isEnabled()) {
          mic.disable();
          updateMicUI('off');
        } else {
          if (dom['mic-toggle-label']) {
            dom['mic-toggle-label'].textContent = '\uD83C\uDF99\uFE0F MEMINTA IZIN MIKROFON...';
          }
          mic.enable().then(function (res) {
            updateMicUI(res && res.ok ? 'active' : (res ? res.status : 'denied'));
          });
        }
      });
    }

    // Start / Retry / Replay
    if (dom['btn-start']) dom['btn-start'].addEventListener('click', startNewGame);
    if (dom['btn-retry']) dom['btn-retry'].addEventListener('click', startNewGame);
    if (dom['btn-replay']) dom['btn-replay'].addEventListener('click', startNewGame);

    // Mute toggle (persistent)
    if (dom['btn-mute']) {
      dom['btn-mute'].addEventListener('click', function () {
        saveData.muted = !saveData.muted;
        writeSave(saveData);
        updateMuteUI();
      });
    }

    // Pause / Pantangan Modal
    if (dom['btn-help']) {
      dom['btn-help'].addEventListener('click', function () {
        setPaused(!state.paused);
      });
    }
    if (dom['btn-resume']) {
      dom['btn-resume'].addEventListener('click', function () {
        setPaused(false);
      });
    }
    if (dom['btn-quit-start']) {
      dom['btn-quit-start'].addEventListener('click', function () {
        state.paused = false;
        if (dom['modal-help']) dom['modal-help'].classList.add('hidden');
        if (global.TrainAudio) global.TrainAudio.stopAmbience();
        showScreen('start');
      });
    }

    // Reflection focus toggle
    if (dom['btn-reflect']) {
      dom['btn-reflect'].addEventListener('click', toggleReflect);
    }

    // Hold Duck button (rock-solid pointer + touch release handling)
    if (dom['btn-duck']) {
      var duckDown = function (e) {
        e.preventDefault();
        setDucking(true);
      };
      var duckUp = function (e) {
        if (e) e.preventDefault();
        setDucking(false);
      };
      dom['btn-duck'].addEventListener('pointerdown', duckDown);
      dom['btn-duck'].addEventListener('pointerup', duckUp);
      dom['btn-duck'].addEventListener('pointercancel', duckUp);
      dom['btn-duck'].addEventListener('pointerleave', duckUp);
    }

    // Global safety release for hold controls
    global.addEventListener('pointerup', function () {
      if (state.isDucking) setDucking(false);
      state.brakeHold = false;
    });
    global.addEventListener('blur', function () {
      if (state.isDucking) setDucking(false);
      state.brakeHold = false;
    });

    // Wait Station button
    if (dom['btn-wait-station']) {
      dom['btn-wait-station'].addEventListener('click', handleWaitStation);
    }

    // Advance / Emergency Brake button (supports hold on Lokomotif + click on normal)
    if (dom['btn-advance']) {
      dom['btn-advance'].addEventListener('pointerdown', function () {
        if (state.carriage === 1 && state.locoPhase === 'brake') {
          state.brakeHold = true;
        }
      });
      dom['btn-advance'].addEventListener('pointerup', function () {
        state.brakeHold = false;
      });
      dom['btn-advance'].addEventListener('pointercancel', function () {
        state.brakeHold = false;
      });
      dom['btn-advance'].addEventListener('click', handleAdvance);
    }

    // Canvas direct tap to spot anomalies
    if (dom['train-canvas']) {
      dom['train-canvas'].addEventListener('pointerdown', function (e) {
        e.preventDefault();
        handleCanvasTap(e.clientX, e.clientY);
      });
    }

    // Desktop keyboard shortcuts
    global.addEventListener('keydown', function (e) {
      if (state.screen !== 'game') return;
      if (e.repeat && e.code !== 'Space') return;

      if (e.code === 'Escape' || e.key === '?' || e.key === 'h' || e.key === 'H') {
        setPaused(!state.paused);
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        saveData.muted = !saveData.muted;
        writeSave(saveData);
        updateMuteUI();
        return;
      }
      if (state.paused) return;

      if (e.key === 'r' || e.key === 'R') {
        toggleReflect();
      } else if (e.code === 'Space' || e.key === 's' || e.key === 'S' || e.code === 'ArrowDown') {
        e.preventDefault();
        setDucking(true);
      } else if (e.key === 'a' || e.key === 'A') {
        handleWaitStation();
      } else if (e.key === 'd' || e.key === 'D' || e.code === 'Enter') {
        if (state.carriage === 1 && state.locoPhase === 'brake') {
          state.brakeHold = true;
        }
        handleAdvance();
      }
    });

    global.addEventListener('keyup', function (e) {
      if (e.code === 'Space' || e.key === 's' || e.key === 'S' || e.code === 'ArrowDown') {
        setDucking(false);
      }
      if (e.key === 'd' || e.key === 'D' || e.code === 'Enter') {
        state.brakeHold = false;
      }
    });

    // Meta-Horror: visibilitychange reaction & safe pause
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (state.screen === 'game') {
          document.title = 'DIA MASIH DUDUK DI SANA...';
          state.isDucking = false;
          state.brakeHold = false;
          if (!state.paused) {
            state.paused = true;
            if (dom['modal-help']) dom['modal-help'].classList.remove('hidden');
            if (global.TrainAudio) global.TrainAudio.setPaused(true);
            if (proAudio) proAudio.setMuted(true);
          }
        } else {
          document.title = 'Gerbong 06 menunggumu...';
        }
      } else {
        if (state.screen === 'game') {
          document.title = 'Gerbong 0' + state.carriage + ' — KA Malam 00:47';
          showBanner('Saat kau memalingkan pandangan, seseorang pindah duduk lebih dekat...', 'danger', 3.6);
        } else {
          document.title = DEFAULT_TITLE;
        }
        updateMetaUI();
      }
    });

    // Periodic local clock sync
    setInterval(updateMetaUI, 20000);
  }

  // ==================== BOOTSTRAP ====================
  function init() {
    cacheDom();
    if (dom['train-canvas']) {
      // Strictly capped logical canvas 360x400 (pixelRatio <= 1 for potato-phone 60fps)
      dom['train-canvas'].width = 360;
      dom['train-canvas'].height = 400;
      ctx = dom['train-canvas'].getContext('2d');
    }
    initRain();
    updateMuteUI();
    updateHardModeUI();
    updateMicUI('off');
    updateMetaUI();
    bindEvents();
    global.requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
