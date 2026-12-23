/* ============================================================================
   KERETA TERAKHIR: GERBONG 06 — Artisanal 240x380 Night-Camera Horror Engine
   - Per-pixel procedural KAI/KRL steel carriage + volumetric dust motes
   - 2-frame 6 FPS anatomical ghost portraits (HorrorArtisanal.bakePortrait)
   - Per-pixel dual-cone fluorescent/blackout lighting + Bayer 4x4 dithering
     + RGB chromatic aberration + dark adaptation (HorrorArtisanal.renderNightPass)
   - 0.35s vacuum dread-beat + 3-frame lunging jumpscare (drawLungingScare)
   - Mobile-first 9:16 • setPointerCapture • Gyro + Mic opt-in • 3 Endings
   ============================================================================ */

(function (global) {
  'use strict';

  var W = 240;
  var H = 380;
  var STORAGE_KEY = 'kereta_06_v1';
  var DEFAULT_TITLE = 'KERETA TERAKHIR: GERBONG 06';

  var HA = global.HorrorArtisanal || null;
  var FX = global.HorrorFX || null;
  var proAudio = (global.TrainAudio && global.TrainAudio.proAudio)
    ? global.TrainAudio.proAudio
    : ((global.HorrorAudioPro && typeof global.HorrorAudioPro.create === 'function')
      ? global.HorrorAudioPro.create('train')
      : null);
  var mic = (global.HorrorMic && typeof global.HorrorMic.create === 'function')
    ? global.HorrorMic.create()
    : null;
  var gyro = (global.HorrorGyro && typeof global.HorrorGyro.create === 'function')
    ? global.HorrorGyro.create({ maxDeg: 28, deadzone: 1.5, smooth: 0.2 })
    : null;

  var PHANTOM_STATIONS = [
    'stasiun manggarai (jalur mati)',
    'stasiun kota • peron 09',
    'stasiun kali mati',
    'stasiun rawa pening',
    'stasiun tanpa nama',
    'peron buntu km 19'
  ];

  var NORMAL_LED_TEXTS = [
    'GERBONG 06 • KA MALAM 00:40 • STASIUN BERIKUTNYA: MANGGARAI',
    'LINTAS SELATAN • PERHATIKAN CELAH PERON SAAT TURUN',
    'HARAP TIDAK BERSANDAR DI PINTU PENGHUBUNG ANTAR GERBONG'
  ];

  var CURSED_LED_TEXTS = [
    'GERBONG 06 • STASIUN BERIKUTNYA: --- TIDAK TERDAFTAR ---',
    'HITUNG LAGI BAYANGAN DI KACA • SATU KURSI TIDAK KOSONG',
    'RANGKAIAN 06 DIHAPUS 1998 • SEMUA PENUMPANG SUDAH TURUN'
  ];

  var CARRIAGE_LOGS = {
    6: '00:40 — terbangun di gerbong 06. kaca basah, papan led hanya berputar antara manggarai dan stasiun kosong.',
    5: '00:52 — ada sobekan karcis tahun 1998 terselip di bawah bangku prioritas. tintanya masih lembap.',
    4: '01:08 — pengumuman masinis terdengar seperti rekaman diputar terbalik. semua penumpang menunduk diam.',
    3: '01:24 — melewati stasiun kota, tapi lampu peron mati semua. orang-orang di luar hanya berdiri menatap gerbong.',
    2: '01:41 — pintu penghubung ke lokomotif dingin sekali. bau solar bercampur tanah basah dari celah besi.',
    1: '01:55 — ruang masinis kosong. kaca depan dingin, dan rem darurat terkunci sampai terowongan terakhir lewat.'
  };

  // Three window & bench seat bays across wider 284px carriage interior (camera pans -22..+22)
  var WORLD_W = 284;
  var SEATS = [
    { x: 56,  winX: 16,  winW: 80, pan: -0.75, label: 'kursi kiri' },
    { x: 142, winX: 102, winW: 80, pan:  0.0,  label: 'kursi tengah' },
    { x: 228, winX: 188, winW: 80, pan:  0.75, label: 'kursi kanan' }
  ];

  var PASSENGER_STYLES = [
    { name: 'jaket',    coat: '#1c262c', hood: false, hijab: false, bag: true  },
    { name: 'kerudung', coat: '#241e2b', hood: false, hijab: true,  bag: true  },
    { name: 'kemeja',   coat: '#222b28', hood: false, hijab: false, bag: false },
    { name: 'hoodie',   coat: '#1d2227', hood: true,  hijab: false, bag: false }
  ];

  var ANOMALY_INFO = {
    no_reflection:    { name: 'penumpang tanpa bayangan', archetype: 'shadow' },
    hollow_grin:      { name: 'bayangan mulut menganga',  archetype: 'corpse' },
    white_eyes:       { name: 'mata putih menatap kaca',  archetype: 'old_woman' },
    pocong:           { name: 'kain kafan di kaca',       archetype: 'pocong' },
    ghost_empty_seat: { name: 'kursi kosong berisi',      archetype: 'kuntilanak' },
    twisted_head:     { name: 'kepala terbalik 180 derajat', archetype: 'old_woman' },
    whisper_lean:     { name: 'wajah menempel di kaca',   archetype: 'corpse' },
    cursed_led:       { name: 'papan led tidak terdaftar', archetype: 'shadow' },
    inverted_strap:   { name: 'pegangan gantung terbalik', archetype: 'shadow' },
    wet_footprints:   { name: 'jejak kaki basah di lantai', archetype: 'kuntilanak' }
  };

  var ENDINGS_META = [
    { id: 'fajar_selamat',  label: 'peron subuh' },
    { id: 'pengamat_jernih', label: 'saksi 1998' },
    { id: 'ekstrem_tembus', label: 'lintas ekstrem' }
  ];

  // ==================== PERSISTENCE (100% Hub Compatible) ====================
  function loadSave() {
    var base = { wins: 0, hardWins: 0, deaths: 0, bestCarriage: 6, muted: false, endings: [] };
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      var p = JSON.parse(raw);
      return {
        wins: Number(p.wins) || 0,
        hardWins: Number(p.hardWins) || 0,
        deaths: Number(p.deaths) || 0,
        bestCarriage: typeof p.bestCarriage === 'number' ? Math.max(1, Math.min(6, p.bestCarriage)) : 6,
        muted: !!p.muted,
        endings: Array.isArray(p.endings) ? p.endings.slice() : []
      };
    } catch (e) {
      return base;
    }
  }

  function writeSave(data) {
    try { global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function unlockEnding(id) {
    if (saveData.endings.indexOf(id) === -1) {
      saveData.endings.push(id);
    }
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
      'phone-shell', 'stage-wrap', 'train-canvas',
      'radar-top', 'radar-left', 'radar-right',
      'hud-top', 'hud-carriage-label', 'carriage-strip', 'hud-hard-badge',
      'tunnel-pill', 'tunnel-status', 'hud-mic-pill', 'live-clock-hud',
      'btn-mute', 'ico-sound-on', 'ico-sound-off', 'btn-help',
      'sanity-bar', 'sanity-val', 'breath-bar', 'breath-val',
      'btn-gyro-recenter', 'reflect-indicator', 'blackout-alert',
      'stage-banner', 'door-curtain', 'door-curtain-station', 'door-curtain-text',
      'control-deck', 'carriage-status-text', 'onboarding-hint',
      'btn-reflect', 'btn-reflect-label',
      'btn-duck', 'btn-duck-label',
      'btn-wait-station', 'btn-station-label', 'btn-station-sub',
      'btn-advance', 'btn-advance-label', 'btn-advance-kicker', 'ico-advance', 'ico-brake', 'brake-bar',
      'screen-start', 'clock-chip', 'returning-msg', 'start-stats',
      'btn-hard-mode', 'hard-mode-state', 'btn-mic-toggle', 'mic-toggle-label',
      'btn-gyro-toggle', 'gyro-chip-lbl', 'btn-start',
      'modal-help', 'btn-resume', 'btn-quit-start', 'log-entries',
      'screen-gameover', 'gameover-kicker', 'gameover-title', 'gameover-reason', 'gameover-tip', 'gameover-summary', 'btn-retry',
      'screen-victory', 'victory-kicker', 'victory-title', 'victory-reason',
      'victory-dispatch-head', 'victory-dispatch-body', 'victory-endings-bar', 'victory-summary', 'btn-replay'
    ];
    for (var i = 0; i < ids.length; i++) {
      dom[ids[i]] = document.getElementById(ids[i]);
    }
  }

  // ==================== PROCEDURAL SURFACES & PORTRAITS ====================
  var ctx = null;
  var offCanvas = null;
  var offCtx = null;
  var outImg = null;
  var textures = { steel: null, ceiling: null, floor: null };
  var dustMotes = [];

  function initArtisanalAssets() {
    offCanvas = document.createElement('canvas');
    offCanvas.width = W;
    offCanvas.height = H;
    offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
    outImg = ctx ? ctx.createImageData(W, H) : null;

    if (HA) {
      textures.steel = HA.bakeSurface(WORLD_W, 210, 'morgue_steel', 11);
      textures.ceiling = HA.bakeSurface(WORLD_W, 74, 'plaster', 23);
      textures.floor = HA.bakeSurface(WORLD_W, 130, 'bunker_concrete', 37);
      dustMotes = HA.createDustMotes(26, W, H);
      // Pre-warm primary ghost portrait caches (0 & 1 frames for 6 FPS stutter)
      var kinds = ['pocong', 'kuntilanak', 'old_woman', 'corpse', 'shadow'];
      for (var i = 0; i < kinds.length; i++) {
        HA.bakePortrait(kinds[i], 0, { w: 72, h: 92 });
        HA.bakePortrait(kinds[i], 1, { w: 72, h: 92 });
      }
    }
  }

  // ==================== STATE ====================
  var saveData = loadSave();
  var runId = 0;
  var pendingTimers = [];

  function scheduleRunTimer(fn, ms) {
    var myRun = runId;
    var id = setTimeout(function () {
      var idx = pendingTimers.indexOf(id);
      if (idx !== -1) pendingTimers.splice(idx, 1);
      if (myRun !== runId || state.screen !== 'game') return;
      fn();
    }, ms);
    pendingTimers.push(id);
    return id;
  }

  function clearRunTimers() {
    runId++;
    for (var i = 0; i < pendingTimers.length; i++) {
      clearTimeout(pendingTimers[i]);
    }
    pendingTimers.length = 0;
  }

  var state = {
    lastDt: 0.016,
    screen: 'start',       // 'start' | 'game' | 'gameover' | 'victory'
    paused: false,
    hardMode: false,

    carriage: 6,
    safeCarriagesGiven: 0,
    anomaliesSpotted: 0,
    entitiesExpelled: 0,
    tunnelsSurvived: 0,
    mistakesMade: 0,
    runStartTime: 0,
    discoveredLogs: [6],

    sanity: 100,
    breath: 100,
    breathLockTimer: 0,

    reflectMode: false,
    reflectBlend: 0,
    isDucking: false,
    duckBlend: 0,

    // Camera subtle pan (-22 .. +22 px inside 284px world)
    panX: 0,
    targetPanX: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragMoved: false,
    dragOriginPan: 0,

    // Tunnel blackout state
    tunnelState: 'open',   // 'open' | 'warning' | 'blackout'
    tunnelTimer: 12,
    blackoutExposure: 0,
    blackoutWhisperTimer: 0,
    blackoutSparkTimer: 0,
    sparkFlash: 0,
    darkBlind: 0,

    // Transition lock
    transitionLock: false,
    transitionKind: null,

    // Lokomotif G1
    locoPhase: 'none',     // 'none' | 'approach' | 'brake' | 'stopping'
    brakeHold: false,
    brakeProgress: 0,
    dawnGlow: 0,

    // Current carriage content
    passengers: [],
    anomalies: [],
    ledText: NORMAL_LED_TEXTS[0],
    ledScroll: 0,
    isCursedLed: false,
    invertedStrapIndex: -1,
    footprintSeatIndex: -1,

    // Visual ambiance & psychological fake-outs
    time: 0,
    trainSpeed: 1.0,
    sceneryScroll: 0,
    rainDrops: [],
    swayPhase: 0,
    lightPower: 1.0,
    flickerTimer: 0,
    tapPulse: null,
    bannerTimer: 0,
    ambientWhisperTimer: 6,
    falseCueTimer: 11,
    fakeoutWindowIdx: -1,
    fakeoutTimer: 0,
    micPenaltyCooldown: 0,
    micSpikeFlash: 0,
    tension: 0.16,
    radarLeft: 0,
    radarRight: 0,
    radarTop: 0,
    radarLeftWhisper: false,
    radarRightWhisper: false,
    radarTopDanger: false,

    // 0.35s Vacuum Dread-Beat + 3-frame Lunging Scare choreography
    scarePhase: 'none',    // 'none' | 'beat' | 'lunge'
    scareTimer: 0,
    scareArch: 'corpse',
    pendingDeathTitle: '',
    pendingDeathReason: '',
    pendingDeathTip: '',

    // Non-fatal scare flash
    jumpscareFlash: 0,
    jumpscareArch: 'shadow'
  };

  function initRain() {
    state.rainDrops = [];
    for (var i = 0; i < 38; i++) {
      state.rainDrops.push({
        x: Math.random() * WORLD_W,
        y: 88 + Math.random() * 114,
        len: 8 + Math.random() * 14,
        speed: 190 + Math.random() * 160
      });
    }
  }

  // ==================== START SCREEN PREVIEW PASSENGERS ====================
  function setupStartPreviewCarriage() {
    state.carriage = 6;
    state.tunnelState = 'open';
    state.reflectMode = false;
    state.reflectBlend = 0.25;
    state.isDucking = false;
    state.duckBlend = 0;
    state.isCursedLed = false;
    state.invertedStrapIndex = -1;
    state.footprintSeatIndex = -1;
    state.ledText = 'GERBONG 06 • KA MALAM 00:40 • STASIUN BERIKUTNYA: ---';
    state.ledScroll = 152;
    state.anomalies = [];
    state.passengers = [
      { seatIndex: 0, present: true,  style: PASSENGER_STYLES[0], headTilt: -0.06, phase: 0.4, leanAmount: 0, anomalyType: null },
      { seatIndex: 1, present: false, style: PASSENGER_STYLES[1], headTilt: 0.04,  phase: 1.8, leanAmount: 0, anomalyType: 'ghost_empty_seat' },
      { seatIndex: 2, present: true,  style: PASSENGER_STYLES[3], headTilt: 0.07,  phase: 3.1, leanAmount: 0, anomalyType: null }
    ];
  }

  // ==================== META & SENSOR UI ====================
  function updateMetaUI() {
    var clockStr = formatLocalClock();
    if (dom['clock-chip']) dom['clock-chip'].textContent = clockStr + ' WIB • KA MALAM';
    if (dom['live-clock-hud']) dom['live-clock-hud'].textContent = clockStr;

    var msgEl = dom['returning-msg'];
    if (msgEl) {
      if (saveData.wins > 0 || saveData.deaths > 0) {
        if (saveData.hardWins > 0) {
          msgEl.textContent = 'pukul ' + clockStr + ' — rangkaian ekstrem sudah kau tembus, tapi kursi 6b masih hangat.';
        } else if (saveData.wins > 0) {
          msgEl.textContent = 'pukul ' + clockStr + ' — kau kira sudah turun di subuh tadi? kereta 00:40 selalu memutar balik.';
        } else {
          msgEl.textContent = 'pukul ' + clockStr + ' — tiketmu masih di saku kondektur. terjauh: gerbong 0' + saveData.bestCarriage + '.';
        }
        msgEl.hidden = false;
      } else {
        msgEl.hidden = true;
      }
    }

    if (dom['start-stats']) {
      if (saveData.wins > 0 || saveData.deaths > 0) {
        dom['start-stats'].textContent =
          'selamat ' + saveData.wins + 'x • ekstrem ' + saveData.hardWins +
          'x • terjebak ' + saveData.deaths + 'x • ending ' + saveData.endings.length + '/' + ENDINGS_META.length;
      } else {
        dom['start-stats'].textContent = 'cek pantulan kaca • usir entitas di stasiun • tahan menunduk saat gelap';
      }
    }
  }

  function updateMuteUI() {
    if (dom['btn-mute']) dom['btn-mute'].classList.toggle('muted', !!saveData.muted);
    if (dom['ico-sound-on']) dom['ico-sound-on'].hidden = !!saveData.muted;
    if (dom['ico-sound-off']) dom['ico-sound-off'].hidden = !saveData.muted;
    if (global.TrainAudio) global.TrainAudio.setMuted(saveData.muted);
    if (proAudio) proAudio.setMuted(saveData.muted || state.paused);
  }

  function updateMicUI(statusOverride) {
    var btn = dom['btn-mic-toggle'];
    var lbl = dom['mic-toggle-label'];
    var dot = dom['hud-mic-pill'];
    var active = !!(mic && mic.isEnabled());

    if (btn) {
      btn.classList.toggle('active', active);
      btn.classList.toggle('denied', statusOverride === 'denied' || statusOverride === 'unsupported');
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    if (lbl) {
      lbl.textContent = active ? 'Mic: Aktif' : (statusOverride === 'denied' ? 'Mic: Ditolak' : 'Mic');
    }
    if (dot) {
      dot.hidden = !active;
      if (!active) dot.classList.remove('hot', 'spiked');
    }
  }

  function updateGyroUI(statusOverride) {
    var btn = dom['btn-gyro-toggle'];
    var lbl = dom['gyro-chip-lbl'];
    var rec = dom['btn-gyro-recenter'];
    var active = !!(gyro && gyro.isEnabled());

    if (btn) {
      btn.classList.toggle('active', active);
      btn.classList.toggle('denied', statusOverride === 'denied' || statusOverride === 'unsupported');
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    if (lbl) {
      lbl.textContent = active ? 'Gyro: Aktif' : (statusOverride === 'denied' ? 'Gyro: Ditolak' : 'Gyro');
    }
    if (rec) {
      rec.hidden = !(active && state.screen === 'game');
    }
  }

  function updateHardModeUI() {
    if (dom['btn-hard-mode']) {
      dom['btn-hard-mode'].classList.toggle('hard-on', state.hardMode);
      dom['btn-hard-mode'].setAttribute('aria-pressed', state.hardMode ? 'true' : 'false');
    }
    if (dom['hard-mode-state']) {
      dom['hard-mode-state'].textContent = state.hardMode ? 'Ekstrem: On' : 'Ekstrem';
    }
    if (dom['hud-hard-badge']) {
      dom['hud-hard-badge'].hidden = !state.hardMode;
    }
  }

  function showScreen(name) {
    state.screen = name;
    if (dom['screen-start']) dom['screen-start'].hidden = (name !== 'start');
    if (dom['hud-top']) dom['hud-top'].hidden = (name !== 'game' || state.scarePhase !== 'none');
    if (dom['control-deck']) dom['control-deck'].hidden = (name !== 'game' || state.scarePhase !== 'none');
    if (dom['screen-gameover']) dom['screen-gameover'].hidden = (name !== 'gameover');
    if (dom['screen-victory']) dom['screen-victory'].hidden = (name !== 'victory');
    if (dom['btn-gyro-recenter']) dom['btn-gyro-recenter'].hidden = !(name === 'game' && gyro && gyro.isEnabled());

    if (name === 'start') {
      document.title = DEFAULT_TITLE;
      setupStartPreviewCarriage();
      updateMetaUI();
    }
  }

  function renderLogEntries() {
    if (!dom['log-entries']) return;
    dom['log-entries'].innerHTML = '';
    for (var i = 0; i < state.discoveredLogs.length; i++) {
      var g = state.discoveredLogs[i];
      var text = CARRIAGE_LOGS[g];
      if (!text) continue;
      var div = document.createElement('div');
      div.className = 'cn-log-item';
      div.textContent = text;
      dom['log-entries'].appendChild(div);
    }
  }

  // ==================== BANNERS & HUD ====================
  function showBanner(text, kind, duration) {
    var el = dom['stage-banner'];
    if (!el) return;
    el.textContent = text;
    el.className = 'stage-caption' + (kind ? ' ' + kind : '');
    el.hidden = false;
    state.bannerTimer = duration || 3.2;
  }

  function hideBanner() {
    if (dom['stage-banner']) dom['stage-banner'].hidden = true;
  }

  function setStatusText(text) {
    if (dom['carriage-status-text']) dom['carriage-status-text'].textContent = text;
  }

  function updateCarriageStrip() {
    var strip = dom['carriage-strip'];
    if (strip) {
      var pips = strip.querySelectorAll('.pip');
      for (var i = 0; i < pips.length; i++) {
        var g = Number(pips[i].getAttribute('data-g'));
        pips[i].classList.remove('active', 'passed');
        if (g > state.carriage) pips[i].classList.add('passed');
        else if (g === state.carriage) pips[i].classList.add('active');
      }
    }
    if (dom['hud-carriage-label']) {
      dom['hud-carriage-label'].textContent = state.carriage === 1 ? 'LOKO 01' : 'G0' + state.carriage;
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

  function updateHUD() {
    var san = Math.max(0, Math.min(100, Math.round(state.sanity)));
    var br = Math.max(0, Math.min(100, Math.round(state.breath)));

    if (dom['sanity-val']) dom['sanity-val'].textContent = String(san);
    if (dom['sanity-bar']) {
      dom['sanity-bar'].style.width = san + '%';
      dom['sanity-bar'].classList.toggle('low', san <= 35);
    }
    if (dom['breath-val']) dom['breath-val'].textContent = String(br);
    if (dom['breath-bar']) {
      dom['breath-bar'].style.width = br + '%';
      dom['breath-bar'].classList.toggle('low', br <= 30);
    }

    var pill = dom['tunnel-pill'];
    var tStat = dom['tunnel-status'];
    if (pill && tStat) {
      pill.classList.remove('warning', 'blackout');
      if (state.tunnelState === 'blackout') {
        pill.classList.add('blackout');
        tStat.textContent = 'TEROWONGAN';
      } else if (state.tunnelState === 'warning') {
        pill.classList.add('warning');
        tStat.textContent = 'LAMPU KEDIP';
      } else {
        tStat.textContent = 'REL TERBUKA';
      }
    }

    var inScare = state.scarePhase !== 'none';
    if (state.screen === 'game') {
      if (dom['hud-top']) dom['hud-top'].hidden = inScare;
      if (dom['control-deck']) dom['control-deck'].hidden = inScare;
    }
    var lockActions = inScare || state.transitionLock || state.tunnelState === 'blackout' || state.locoPhase === 'stopping';

    if (dom['btn-reflect']) {
      dom['btn-reflect'].classList.toggle('active', state.reflectMode);
      dom['btn-reflect'].setAttribute('aria-pressed', state.reflectMode ? 'true' : 'false');
      dom['btn-reflect'].disabled = lockActions;
    }
    if (dom['btn-reflect-label']) {
      dom['btn-reflect-label'].textContent = state.reflectMode ? 'TUTUP KACA' : 'INTIP KACA';
    }
    if (dom['reflect-indicator']) {
      dom['reflect-indicator'].hidden = !(state.reflectMode && state.tunnelState !== 'blackout' && !state.isDucking && !inScare);
    }

    if (dom['btn-duck']) {
      dom['btn-duck'].classList.toggle('active', state.isDucking);
      dom['btn-duck'].classList.toggle('held', state.isDucking);
      dom['btn-duck'].setAttribute('aria-pressed', state.isDucking ? 'true' : 'false');
      var urgentDuck = (state.tunnelState === 'blackout' || state.tunnelState === 'warning') && !state.isDucking && hasActiveEntity() && !inScare;
      dom['btn-duck'].classList.toggle('urgent', urgentDuck);
      dom['btn-duck'].disabled = inScare;
    }
    if (dom['btn-duck-label']) {
      dom['btn-duck-label'].textContent = state.isDucking ? 'TAHAN NAPAS' : 'MENUNDUK';
    }

    if (dom['blackout-alert']) {
      dom['blackout-alert'].hidden = !(state.tunnelState === 'blackout' && !state.isDucking && hasActiveEntity() && !inScare);
    }

    if (state.carriage === 1) {
      if (dom['btn-wait-station']) {
        dom['btn-wait-station'].disabled = true;
        dom['btn-wait-station'].classList.remove('suggested');
      }
      if (dom['btn-station-label']) dom['btn-station-label'].textContent = 'TANPA PERON';
      if (dom['btn-station-sub']) dom['btn-station-sub'].textContent = 'lokomotif';

      var canBrake = state.locoPhase === 'brake' && !lockActions;
      if (dom['btn-advance']) {
        dom['btn-advance'].disabled = !canBrake;
        dom['btn-advance'].classList.remove('ready-safe');
        dom['btn-advance'].classList.toggle('brake-mode', canBrake);
      }
      if (dom['ico-advance']) dom['ico-advance'].hidden = true;
      if (dom['ico-brake']) dom['ico-brake'].hidden = false;
      if (dom['btn-advance-label']) dom['btn-advance-label'].textContent = canBrake ? 'TARIK REM' : 'REM TERKUNCI';
      if (dom['btn-advance-kicker']) {
        dom['btn-advance-kicker'].textContent = canBrake
          ? 'tahan ' + Math.round(state.brakeProgress) + '%'
          : 'tunggu gelap lewat';
      }
      if (dom['brake-bar']) dom['brake-bar'].style.width = state.brakeProgress + '%';
    } else {
      var spotted = hasSpottedAnomaly();
      if (dom['btn-wait-station']) {
        dom['btn-wait-station'].disabled = lockActions;
        dom['btn-wait-station'].classList.toggle('suggested', spotted && !lockActions);
      }
      if (dom['btn-station-label']) dom['btn-station-label'].textContent = spotted ? 'USIR DI STASIUN' : 'TUNGGU STASIUN';
      if (dom['btn-station-sub']) dom['btn-station-sub'].textContent = spotted ? 'turunkan entitas' : 'bila ada entitas';

      if (dom['btn-advance']) {
        dom['btn-advance'].disabled = lockActions;
        dom['btn-advance'].classList.remove('brake-mode');
        dom['btn-advance'].classList.toggle('ready-safe', state.anomalies.length === 0 && !lockActions);
      }
      if (dom['ico-advance']) dom['ico-advance'].hidden = false;
      if (dom['ico-brake']) dom['ico-brake'].hidden = true;
      if (dom['btn-advance-label']) dom['btn-advance-label'].textContent = state.carriage === 2 ? 'KE LOKOMOTIF' : 'PINDAH GERBONG';
      if (dom['btn-advance-kicker']) dom['btn-advance-kicker'].textContent = state.anomalies.length === 0 ? 'gerbong bersih' : 'bila aman';
      if (dom['brake-bar']) dom['brake-bar'].style.width = '0%';
    }

    // Subtle micro-hint on Gerbong 06 onboarding
    if (dom['onboarding-hint']) {
      if (state.carriage === 6 && !lockActions) {
        dom['onboarding-hint'].hidden = false;
        if (state.anomalies.length === 0) dom['onboarding-hint'].textContent = 'pindah gerbong ->';
        else if (hasSpottedAnomaly()) dom['onboarding-hint'].textContent = 'usir di stasiun';
        else if (state.reflectMode) dom['onboarding-hint'].textContent = 'ketuk yg aneh';
        else dom['onboarding-hint'].textContent = 'intip kaca dulu';
      } else {
        dom['onboarding-hint'].hidden = true;
      }
    }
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
    state.panX = 0;
    state.targetPanX = 0;
    state.anomalies = [];
    state.isCursedLed = false;
    state.invertedStrapIndex = -1;
    state.footprintSeatIndex = -1;
    state.ledScroll = 148;
    state.tunnelState = 'open';
    state.blackoutExposure = 0;
    state.brakeHold = false;
    state.brakeProgress = 0;
    state.dawnGlow = 0;
    state.locoPhase = 'none';
    state.fakeoutWindowIdx = -1;
    state.fakeoutTimer = 0;
    state.trainSpeed = 1.0 + (6 - num) * 0.08 + (state.hardMode ? 0.16 : 0);

    if (state.discoveredLogs.indexOf(num) === -1) {
      state.discoveredLogs.push(num);
    }
    renderLogEntries();

    if (num < saveData.bestCarriage) {
      saveData.bestCarriage = num;
      writeSave(saveData);
    }

    updateCarriageStrip();
    document.title = 'Gerbong 0' + num + ' — KA Malam 00:40';

    if (num === 1) {
      state.passengers = [];
      state.locoPhase = 'approach';
      state.ledText = 'LOKOMOTIF 01 • MASINIS TIDAK ADA • REM DARURAT TERKUNCI';
      state.tunnelTimer = state.hardMode ? 4.2 : 5.2;
      setStatusText('ruang masinis kosong. bersiap menunduk saat terowongan terakhir...');
      showBanner('lokomotif 01 — rem darurat terkunci. satu terowongan lagi di depan.', 'warn', 4.0);
      if (global.TrainAudio) global.TrainAudio.playPelogNote(4, 0);
      updateHUD();
      return;
    }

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

    var haunted = true;
    if (num === 6) {
      haunted = true;
    } else if (num === 2 && state.safeCarriagesGiven === 0) {
      haunted = false;
    } else {
      var safeChance = state.hardMode ? 0.25 : 0.34;
      haunted = Math.random() >= safeChance;
    }

    if (!haunted) {
      state.safeCarriagesGiven++;
      state.ledText = pickRandom(NORMAL_LED_TEXTS);
      state.tunnelTimer = state.hardMode ? (11 + Math.random() * 5) : (16 + Math.random() * 6);
      setStatusText('gerbong 0' + num + ' — periksa semua pantulan di kaca.');
    } else {
      var count = (state.hardMode && num <= 3 && Math.random() < 0.5) ? 2 : 1;
      spawnCarriageAnomalies(num, count);
      state.tunnelTimer = state.hardMode ? (7.2 + Math.random() * 3.8) : (10.5 + Math.random() * 5.0);
      setStatusText('gerbong 0' + num + ' — ada yang terasa ganjil di sekitar bangku...');
    }

    if (!state.isCursedLed) {
      state.ledText = pickRandom(NORMAL_LED_TEXTS);
    }

    state.ambientWhisperTimer = 4.2 + Math.random() * 4.2;
    state.falseCueTimer = 9.5 + Math.random() * 7.5;
    updateHUD();
  }

  function spawnCarriageAnomalies(carriageNum, count) {
    var seatAnomalies = ['no_reflection', 'hollow_grin', 'white_eyes', 'pocong', 'twisted_head', 'whisper_lean'];
    var envAnomalies = ['cursed_led', 'inverted_strap', 'wet_footprints'];

    var firstPool = carriageNum === 6
      ? ['hollow_grin', 'pocong', 'no_reflection', 'ghost_empty_seat']
      : seatAnomalies.concat(['ghost_empty_seat'], envAnomalies);

    var type1 = pickRandom(firstPool);
    applyAnomaly(type1);

    if (count > 1) {
      var secondPool = envAnomalies.filter(function (t) { return t !== type1; });
      if (secondPool.length > 0) applyAnomaly(pickRandom(secondPool));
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
      var sIdx = 1 + Math.floor(Math.random() * 3);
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

    var targetSeat = occupied.length > 0 ? pickRandom(occupied) : Math.floor(Math.random() * 3);
    state.passengers[targetSeat].present = true;
    state.passengers[targetSeat].anomalyType = type;
    state.anomalies.push({ type: type, seatIndex: targetSeat, strapIndex: -1, spotted: false });
  }

  // ==================== PLAYER ACTIONS ====================
  function startNewGame() {
    clearRunTimers();
    if (global.TrainAudio) {
      global.TrainAudio.cleanup();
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
    state.mistakesMade = 0;
    state.discoveredLogs = [6];
    state.transitionLock = false;
    state.transitionKind = null;
    state.dragging = false;
    state.dragMoved = false;
    state.isDucking = false;
    state.duckBlend = 0;
    state.reflectMode = false;
    state.reflectBlend = 0;
    state.brakeHold = false;
    state.brakeProgress = 0;
    state.dawnGlow = 0;
    state.locoPhase = 'none';
    state.tapPulse = null;
    state.bannerTimer = 0;
    state.fakeoutWindowIdx = -1;
    state.fakeoutTimer = 0;
    state.runStartTime = Date.now();
    state.micPenaltyCooldown = 0;
    state.micSpikeFlash = 0;
    state.tension = 0.16;
    state.radarLeft = 0;
    state.radarRight = 0;
    state.radarTop = 0;
    state.darkBlind = 0;
    state.sparkFlash = 0;
    state.jumpscareFlash = 0;
    state.scarePhase = 'none';
    state.scareTimer = 0;

    if (dom['modal-help']) dom['modal-help'].hidden = true;
    if (dom['door-curtain']) dom['door-curtain'].hidden = true;
    if (dom['blackout-alert']) dom['blackout-alert'].hidden = true;
    if (dom['reflect-indicator']) dom['reflect-indicator'].hidden = true;
    hideBanner();
    updateRadarDOM(1);

    showScreen('game');
    setupCarriage(6);
    showBanner('terbangun di gerbong 06. kereta 00:40 melaju melewati stasiun mati...', '', 3.6);
  }

  function toggleReflect() {
    if (state.screen !== 'game' || state.paused || state.transitionLock || state.tunnelState === 'blackout' || state.scarePhase !== 'none') return;
    if (state.isDucking) return;
    state.reflectMode = !state.reflectMode;
    if (global.TrainAudio) global.TrainAudio.playFocusClick(state.reflectMode);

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
    if (state.screen !== 'game' || state.paused || state.scarePhase !== 'none') {
      state.isDucking = false;
      return;
    }
    if (active && state.breathLockTimer > 0) {
      showBanner('napasmu habis... tarik napas sebentar.', 'warn', 1.2);
      return;
    }
    if (active && state.reflectMode) {
      state.reflectMode = false;
    }
    state.isDucking = !!active;
    updateHUD();
  }

  function handleCanvasTap(clientX, clientY) {
    if (state.screen !== 'game' || state.paused || state.transitionLock || state.scarePhase !== 'none') return;
    if (state.isDucking || state.tunnelState === 'blackout') return;
    if (!dom['train-canvas']) return;

    var rect = dom['train-canvas'].getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    var sx = ((clientX - rect.left) / rect.width) * W;
    var sy = ((clientY - rect.top) / rect.height) * H;
    // Convert screen X to world X inside 284px carriage
    var wx = sx + (WORLD_W - W) * 0.5 + state.panX;

    if (state.carriage === 1) {
      state.tapPulse = { x: sx, y: sy, t: 0.6, ok: true };
      if (state.locoPhase === 'approach') {
        showBanner('bayangan di kaca depan tidak bergerak... siap menunduk saat gelap.', 'warn', 2.8);
        if (global.TrainAudio) global.TrainAudio.playPelogNote(3, 0);
      }
      return;
    }

    var matched = null;
    for (var i = 0; i < state.anomalies.length; i++) {
      var a = state.anomalies[i];
      if (a.type === 'cursed_led') {
        if (sy >= 28 && sy <= 92 && wx >= 38 && wx <= 246) matched = a;
      } else if (a.type === 'inverted_strap') {
        var strapX = 42 + a.strapIndex * 50;
        if (sy >= 34 && sy <= 142 && Math.abs(wx - strapX) <= 38) matched = a;
      } else if (a.type === 'wet_footprints') {
        var fSeatX = SEATS[a.seatIndex].x;
        if ((sy >= 234 && sy <= 360) || (sy >= 120 && sy <= 290 && Math.abs(wx - fSeatX) <= 48)) {
          matched = a;
        }
      } else {
        var seatX = SEATS[a.seatIndex].x;
        if (sy >= 84 && sy <= 284 && Math.abs(wx - seatX) <= 44) {
          if (!state.reflectMode) {
            state.tapPulse = { x: sx, y: sy, t: 0.45, ok: false };
            showBanner('tekan intip kaca dulu untuk memastikan bayangannya.', 'warn', 2.2);
            if (global.TrainAudio) global.TrainAudio.playFocusClick(false);
            return;
          }
          matched = a;
        }
      }
      if (matched) break;
    }

    if (matched) {
      state.tapPulse = { x: sx, y: sy, t: 0.72, ok: true };
      if (!matched.spotted) {
        matched.spotted = true;
        state.anomaliesSpotted++;
        var info = ANOMALY_INFO[matched.type] || { name: 'anomali' };
        var pan = SEATS[matched.seatIndex] ? SEATS[matched.seatIndex].pan : 0;
        if (global.TrainAudio) {
          global.TrainAudio.playPelogNote(2, pan);
          global.TrainAudio.vibrate(45, 'light');
        }
        if (proAudio) {
          var vKind = (matched.type === 'ghost_empty_seat' || matched.type === 'hollow_grin' || matched.type === 'twisted_head')
            ? 'kuntilanak_laugh'
            : 'distant_sob';
          proAudio.playVocalHorror(vKind, pan, 0, -0.5, 0.85);
        }
        pulseSideRadar(pan, false);
        showBanner('terdeteksi: ' + info.name + '. tekan usir di stasiun.', 'danger', 3.4);
        setStatusText('entitas terkunci — tekan usir di stasiun.');
      } else {
        showBanner('sudah ditandai. tekan usir di stasiun agar ia turun.', 'warn', 2.0);
      }
      updateHUD();
      return;
    }

    state.tapPulse = { x: sx, y: sy, t: 0.42, ok: false };
    if (sy >= 84 && sy <= 284) {
      if (state.reflectMode) {
        showBanner('pantulan di kursi ini terlihat wajar...', '', 1.6);
      } else {
        showBanner('aktifkan intip kaca untuk memeriksa bayangan jendela.', '', 1.8);
      }
      if (global.TrainAudio) global.TrainAudio.playFocusClick(false);
    }
  }

  function handleWaitStation() {
    if (state.screen !== 'game' || state.paused || state.transitionLock || state.scarePhase !== 'none') return;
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

    if (dom['door-curtain']) {
      if (dom['door-curtain-station']) dom['door-curtain-station'].textContent = stationName;
      if (dom['door-curtain-text']) {
        dom['door-curtain-text'].textContent = hadEntity
          ? 'pintu terbuka... bayangan dingin melangkah keluar ke peron.'
          : 'pintu terbuka di peron gelap. angin dingin masuk ke gerbong...';
      }
      dom['door-curtain'].hidden = false;
    }

    var delay = hadEntity ? (hadSpotted ? 1300 : 1850) : 1600;
    state.trainSpeed = 0.2;
    updateHUD();

    scheduleRunTimer(function () {
      if (dom['door-curtain']) dom['door-curtain'].hidden = true;
      state.transitionLock = false;
      state.transitionKind = null;
      state.trainSpeed = 1.0 + (6 - state.carriage) * 0.08 + (state.hardMode ? 0.16 : 0);

      if (hadEntity) {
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
          showBanner('ia turun ke peron berkabut (+12 tenang). gerbong sekarang bersih.', 'safe', 3.4);
        } else {
          state.sanity = Math.max(5, state.sanity - 4);
          showBanner('sesuatu melangkah turun ke kabut. gerbong bersih — pindah sekarang.', 'safe', 3.4);
        }
        setStatusText('gerbong 0' + state.carriage + ' bersih — pindah ke depan.');
      } else {
        state.mistakesMade++;
        var dmg = state.hardMode ? 28 : 18;
        state.sanity = Math.max(0, state.sanity - dmg);
        if (global.TrainAudio) {
          global.TrainAudio.playStinger(false);
          global.TrainAudio.flashRed();
          global.TrainAudio.vibrate([80, 40, 80], 'heavy');
        }
        if (state.sanity <= 0) {
          triggerFatalScare(
            'shadow',
            'pintu terbuka bagi yang salah',
            'gerbong 0' + state.carriage + ' tadinya aman. saat kau berhenti di ' + stationName + ', sesuatu naik dan duduk tepat di sampingmu.',
            'jangan tekan tunggu stasiun jika semua pantulan kaca, led, pegangan, dan lantai normal.'
          );
          return;
        }
        spawnCarriageAnomalies(state.carriage, 1);
        showBanner('gerbong tadi aman... sesuatu baru saja naik dari peron gelap (-' + dmg + ' tenang).', 'danger', 3.8);
        setStatusText('ada penumpang baru naik — cek kaca lagi.');
      }

      updateHUD();
    }, delay);
  }

  function handleAdvance() {
    if (state.screen !== 'game' || state.paused || state.transitionLock || state.scarePhase !== 'none') return;
    if (state.tunnelState === 'blackout') return;

    if (state.carriage === 1) {
      if (state.locoPhase === 'brake') {
        state.brakeProgress = Math.min(100, state.brakeProgress + 16);
        if (global.TrainAudio) {
          global.TrainAudio.vibrate(25, 'light');
          global.TrainAudio.playLightSpark();
        }
        if (state.brakeProgress >= 100) triggerVictorySequence();
        updateHUD();
      }
      return;
    }

    if (state.anomalies.length > 0) {
      state.mistakesMade++;
      state.reflectMode = false;
      var firstArch = (ANOMALY_INFO[state.anomalies[0].type] && ANOMALY_INFO[state.anomalies[0].type].archetype) || 'corpse';

      if (state.hardMode) {
        triggerFatalScare(
          firstArch,
          'tertangkap di pintu penghubung',
          'di lintas ekstrem tidak ada kesempatan kedua. kau melangkah melewati entitas di gerbong 0' + state.carriage + ' sebelum menurunkannya.',
          'di mode ekstrem, selalu cek pantulan kaca dan usir entitas di stasiun sebelum pindah gerbong.'
        );
        return;
      }

      state.sanity = Math.max(0, state.sanity - 52);
      if (state.sanity <= 0) {
        triggerFatalScare(
          firstArch,
          'tangan dingin menahan pintu',
          'kau nekat membuka pintu penghubung saat gerbong 0' + state.carriage + ' masih berisi. pintu geser menutup kembali di belakangmu.',
          'cek pantulan semua penumpang lewat intip kaca dan usir anomali di stasiun terlebih dulu.'
        );
        return;
      }

      state.jumpscareFlash = 0.62;
      state.jumpscareArch = firstArch;
      if (global.TrainAudio) {
        global.TrainAudio.playStinger(true);
        global.TrainAudio.flashRed();
        global.TrainAudio.vibrate([120, 40, 160], 'heavy');
      }
      showBanner('pintu macet — masih ada entitas di gerbong ini (-52 tenang). usir di stasiun dulu.', 'danger', 4.0);
      setStatusText('masih ada entitas — cek kaca lalu tunggu stasiun.');
      updateHUD();
      return;
    }

    // SAFE! Advance forward
    state.reflectMode = false;
    state.isDucking = false;
    state.transitionLock = true;
    state.transitionKind = 'advance';
    var nextNum = state.carriage - 1;

    if (global.TrainAudio) {
      global.TrainAudio.playDoorSlide();
      global.TrainAudio.vibrate(35, 'light');
    }

    if (dom['door-curtain']) {
      if (dom['door-curtain-station']) {
        dom['door-curtain-station'].textContent = nextNum === 1 ? 'gerbong 01 • lokomotif' : 'sambungan antar gerbong';
      }
      if (dom['door-curtain-text']) {
        dom['door-curtain-text'].textContent = nextNum === 1
          ? 'membuka pintu besi ruang masinis...'
          : 'melangkah melewati sambungan karet menuju gerbong 0' + nextNum + '...';
      }
      dom['door-curtain'].hidden = false;
    }

    updateHUD();

    scheduleRunTimer(function () {
      if (dom['door-curtain']) dom['door-curtain'].hidden = true;
      state.transitionLock = false;
      state.transitionKind = null;
      state.sanity = Math.min(100, state.sanity + 8);
      setupCarriage(nextNum);
    }, 950);
  }

  // ==================== 0.35s DREAD-BEAT + 3-FRAME LUNGING SCARE ====================
  function triggerFatalScare(archetype, title, reason, tip) {
    if (state.screen !== 'game' || state.scarePhase !== 'none') return;
    clearRunTimers();
    state.transitionLock = false;
    state.transitionKind = null;
    state.isDucking = false;
    state.brakeHold = false;
    state.reflectMode = false;
    state.dragging = false;
    state.paused = false;

    state.scarePhase = 'beat';
    state.scareTimer = 0.35; // Exact 0.35s vacuum silence dread-beat!
    state.scareArch = archetype || 'corpse';
    state.pendingDeathTitle = title;
    state.pendingDeathReason = reason;
    state.pendingDeathTip = tip || 'perhatikan pantulan kaca, papan led, pegangan gantung, dan selalu menunduk saat terowongan padam.';

    if (dom['door-curtain']) dom['door-curtain'].hidden = true;
    if (dom['modal-help']) dom['modal-help'].hidden = true;
    if (dom['btn-gyro-recenter']) dom['btn-gyro-recenter'].hidden = true;
    if (dom['reflect-indicator']) dom['reflect-indicator'].hidden = true;
    if (dom['blackout-alert']) dom['blackout-alert'].hidden = true;
    state.radarLeft = 0;
    state.radarRight = 0;
    state.radarTop = 0;
    updateRadarDOM(1);

    if (global.TrainAudio) {
      global.TrainAudio.triggerVacuumSilence(0.36);
      global.TrainAudio.setInfrasound(1.0);
    }
    hideBanner();
    updateHUD();
  }

  function finishFatalScareToGameOver() {
    clearRunTimers();
    state.scarePhase = 'none';
    saveData.deaths++;
    writeSave(saveData);

    if (global.TrainAudio) global.TrainAudio.stopAmbience();
    document.title = 'terjebak di gerbong 0' + state.carriage;

    if (dom['gameover-kicker']) dom['gameover-kicker'].textContent = formatLocalClock() + ' WIB — GERBONG 0' + state.carriage;
    if (dom['gameover-title']) dom['gameover-title'].textContent = state.pendingDeathTitle || 'KAU TIDAK PERNAH TURUN';
    if (dom['gameover-reason']) dom['gameover-reason'].textContent = state.pendingDeathReason;
    if (dom['gameover-tip']) dom['gameover-tip'].textContent = state.pendingDeathTip;
    if (dom['gameover-summary']) {
      dom['gameover-summary'].textContent =
        'gerbong 0' + state.carriage + ' • mode ' + (state.hardMode ? 'ekstrem' : 'normal') +
        ' • anomali ditandai: ' + state.anomaliesSpotted +
        ' • terowongan: ' + state.tunnelsSurvived +
        ' • total terjebak: ' + saveData.deaths + 'x';
    }

    showScreen('gameover');
  }

  // ==================== VICTORY & 3 ENDINGS ====================
  function triggerVictorySequence() {
    if (state.locoPhase === 'stopping') return;
    clearRunTimers();
    state.locoPhase = 'stopping';
    state.brakeHold = false;
    state.brakeProgress = 100;
    state.transitionLock = true;

    if (global.TrainAudio) {
      global.TrainAudio.playEmergencyBrake();
      global.TrainAudio.vibrate([120, 50, 90, 50, 200], 'heavy');
    }

    showBanner('rem darurat tertarik penuh... roda besi berdecit menahan laju kereta.', 'safe', 2.8);
    setStatusText('04:32 wib — kereta berhenti perlahan di peron fajar...');
    updateHUD();

    scheduleRunTimer(function () {
      saveData.wins++;
      if (state.hardMode) saveData.hardWins++;
      saveData.bestCarriage = 1;

      var endingId = 'fajar_selamat';
      if (state.hardMode) {
        endingId = 'ekstrem_tembus';
      } else if (state.mistakesMade === 0 && state.sanity >= 75 && state.anomaliesSpotted >= 3) {
        endingId = 'pengamat_jernih';
      }
      unlockEnding(endingId);
      if (state.hardMode) unlockEnding('fajar_selamat');
      writeSave(saveData);

      if (global.TrainAudio) global.TrainAudio.stopAmbience();
      document.title = '04:32 WIB — Peron Subuh';

      var elapsedSec = Math.max(1, Math.round((Date.now() - state.runStartTime) / 1000));
      var mins = Math.floor(elapsedSec / 60);
      var secs = String(elapsedSec % 60).padStart(2, '0');

      if (endingId === 'ekstrem_tembus') {
        if (dom['victory-kicker']) dom['victory-kicker'].textContent = '04:32 WIB — ENDING EKSTREM';
        if (dom['victory-title']) dom['victory-title'].textContent = 'RANGKAIAN TERAKHIR BERHENTI';
        if (dom['victory-reason']) {
          dom['victory-reason'].textContent = 'kau menembus seluruh gerbong lintas ekstrem tanpa jatuh. saat pintu lokomotif terbuka, rel di belakangmu kosong — hanya kabut subuh di atas bantalan kayu basah.';
        }
        if (dom['victory-dispatch-head']) dom['victory-dispatch-head'].textContent = 'CATATAN PPKA MANGGARAI • 04:36';
        if (dom['victory-dispatch-body']) {
          dom['victory-dispatch-body'].textContent = '"jalur 9 bersih sejak 23:55. tapi kamera peron menangkap satu penumpang turun dari udara kosong sambil memegang sobekan karcis gerbong 06."';
        }
      } else if (endingId === 'pengamat_jernih') {
        if (dom['victory-kicker']) dom['victory-kicker'].textContent = '04:32 WIB — TRUE ENDING • SAKSI 1998';
        if (dom['victory-title']) dom['victory-title'].textContent = 'BUKU DINAS GERBONG 06';
        if (dom['victory-reason']) {
          dom['victory-reason'].textContent = 'kau menandai setiap kejanggalan dengan kepala dingin. di dekat tuas rem darurat kau menemukan buku dinas masinis tahun 1998 — gerbong 06 sudah dirucat setelah kecelakaan perlintasan manggarai, tapi rutenya tidak pernah benar-benar ditutup.';
        }
        if (dom['victory-dispatch-head']) dom['victory-dispatch-head'].textContent = 'ARSIP DEPO BUKIT DURI • 1998';
        if (dom['victory-dispatch-body']) {
          dom['victory-dispatch-body'].textContent = '"rangkaian krl-06 ditarik dari dinas november 1998. apabila sinyal jalur selatan berbunyi pukul 00:40, petugas dilarang menengok ke kaca gerbong terakhir."';
        }
      } else {
        if (dom['victory-kicker']) dom['victory-kicker'].textContent = '04:32 WIB — REM DARURAT AKTIF';
        if (dom['victory-title']) dom['victory-title'].textContent = 'KERETA BERHENTI DI FAJAR';
        if (dom['victory-reason']) {
          dom['victory-reason'].textContent = 'desis angin rem darurat memekakkan telinga. udara dingin subuh masuk saat pintu lokomotif terbuka di peron nyata. ketika kau menoleh, gerbong 06 sudah lenyap di balik kabut.';
        }
        if (dom['victory-dispatch-head']) dom['victory-dispatch-head'].textContent = 'PESAN MASUK • 04:34';
        if (dom['victory-dispatch-body']) {
          dom['victory-dispatch-body'].textContent = '"mas, kereta terakhir tadi malam cuma 5 gerbong kok. gerbong 06 udah lama nggak ikut rangkaian."';
        }
      }

      if (dom['victory-endings-bar']) {
        dom['victory-endings-bar'].innerHTML = '';
        for (var e = 0; e < ENDINGS_META.length; e++) {
          var em = ENDINGS_META[e];
          var chip = document.createElement('span');
          var got = saveData.endings.indexOf(em.id) !== -1;
          chip.className = 'ending-chip' + (got ? ' got' : '');
          chip.textContent = em.label;
          dom['victory-endings-bar'].appendChild(chip);
        }
      }

      if (dom['victory-summary']) {
        dom['victory-summary'].textContent =
          'waktu ' + mins + 'm ' + secs + 'd • anomali ' + state.anomaliesSpotted +
          ' • diusir ' + state.entitiesExpelled +
          ' • terowongan ' + state.tunnelsSurvived +
          ' • tenang ' + Math.round(state.sanity) + '%';
      }

      showScreen('victory');
    }, 2500);
  }

  // ==================== PAUSE / NOTEBOOK ====================
  function setPaused(flag) {
    if (state.screen !== 'game' || state.scarePhase !== 'none') return;
    state.paused = !!flag;
    if (state.paused) {
      state.isDucking = false;
      state.brakeHold = false;
      renderLogEntries();
    }
    if (dom['modal-help']) dom['modal-help'].hidden = !state.paused;
    if (global.TrainAudio) global.TrainAudio.setPaused(state.paused);
    if (proAudio) proAudio.setMuted(saveData.muted || state.paused);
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
      state.radarLeft = 0.72;
      state.radarRight = 0.72;
      state.radarLeftWhisper = !!isWhisper;
      state.radarRightWhisper = !!isWhisper;
    }
  }

  function updateRadarDOM(dt) {
    state.radarLeft = Math.max(0, state.radarLeft - dt * 1.2);
    state.radarRight = Math.max(0, state.radarRight - dt * 1.2);
    state.radarTop = Math.max(0, state.radarTop - dt * 1.15);

    if (dom['radar-left']) {
      dom['radar-left'].style.opacity = state.radarLeft.toFixed(2);
      dom['radar-left'].classList.toggle('whisper', state.radarLeftWhisper);
    }
    if (dom['radar-right']) {
      dom['radar-right'].style.opacity = state.radarRight.toFixed(2);
      dom['radar-right'].classList.toggle('whisper', state.radarRightWhisper);
    }
    if (dom['radar-top']) {
      dom['radar-top'].style.opacity = state.radarTop.toFixed(2);
      dom['radar-top'].classList.toggle('danger', state.radarTopDanger);
    }
  }

  // ==================== UPDATE LOOP ====================
  function updateRainAndAmbient(dt) {
    state.time += dt;
    state.swayPhase += dt * (2.5 * state.trainSpeed);
    state.sceneryScroll = (state.sceneryScroll + dt * 240 * state.trainSpeed) % WORLD_W;
    state.ledScroll += dt * 36;

    for (var r = 0; r < state.rainDrops.length; r++) {
      var drop = state.rainDrops[r];
      drop.x -= dt * drop.speed * Math.max(0.25, state.trainSpeed);
      drop.y += dt * 38;
      if (drop.x < -16) {
        drop.x = WORLD_W + 12;
        drop.y = 88 + Math.random() * 114;
      }
      if (drop.y > 205) drop.y = 88;
    }
  }

  function updateGame(dt) {
    // Live atmospheric carriage sway on Start Screen too!
    if (state.screen === 'start') {
      state.trainSpeed = 0.85;
      updateRainAndAmbient(dt);
      state.panX = Math.sin(state.time * 0.35) * 14;
      state.flickerTimer -= dt;
      if (state.flickerTimer <= 0) {
        state.lightPower = Math.random() < 0.18 ? (0.58 + Math.random() * 0.25) : 1.0;
        state.flickerTimer = 0.12 + Math.random() * 0.35;
      }
      return;
    }

    if (state.screen !== 'game' || state.paused) return;

    // 0.35s Dread-Beat -> 3-Frame Lunging Scare choreography
    if (state.scarePhase === 'beat') {
      state.time += dt;
      state.scareTimer -= dt;
      state.lightPower = 0;
      if (state.scareTimer <= 0) {
        state.scarePhase = 'lunge';
        state.scareTimer = 0.78;
        if (proAudio) proAudio.playVocalHorror('shriek_scare', 0, 0, -0.2, 1.0);
        if (global.TrainAudio) {
          global.TrainAudio.playStinger(true);
          global.TrainAudio.flashRed();
          global.TrainAudio.vibrate([180, 50, 220], 'heavy');
        }
      }
      return;
    }

    if (state.scarePhase === 'lunge') {
      state.time += dt;
      state.scareTimer -= dt;
      if (state.scareTimer <= 0) {
        finishFatalScareToGameOver();
      }
      return;
    }

    updateRainAndAmbient(dt);

    // Smooth gyro + drag camera pan (-22 .. +22)
    if (gyro && gyro.isEnabled() && gyro.hasSignal() && !state.dragging) {
      state.targetPanX = gyro.getNormX() * 22;
    }
    state.panX += (state.targetPanX - state.panX) * Math.min(1, dt * 7.5);

    var targetRef = (state.reflectMode && !state.isDucking && state.tunnelState !== 'blackout') ? 1 : 0;
    state.reflectBlend += (targetRef - state.reflectBlend) * Math.min(1, dt * 8.5);
    var targetDuck = state.isDucking ? 1 : 0;
    state.duckBlend += (targetDuck - state.duckBlend) * Math.min(1, dt * 10);

    if (state.darkBlind > 0) state.darkBlind = Math.max(0, state.darkBlind - dt * 0.65);
    if (state.tapPulse) {
      state.tapPulse.t -= dt;
      if (state.tapPulse.t <= 0) state.tapPulse = null;
    }
    if (state.bannerTimer > 0) {
      state.bannerTimer -= dt;
      if (state.bannerTimer <= 0) hideBanner();
    }
    if (state.jumpscareFlash > 0) {
      state.jumpscareFlash = Math.max(0, state.jumpscareFlash - dt * 1.45);
    }
    if (state.fakeoutTimer > 0) {
      state.fakeoutTimer -= dt;
      if (state.fakeoutTimer <= 0) state.fakeoutWindowIdx = -1;
    }

    // Opt-in Microphone Terror sampling
    if (state.micPenaltyCooldown > 0) state.micPenaltyCooldown -= dt;
    if (state.micSpikeFlash > 0) state.micSpikeFlash -= dt;
    if (mic && mic.isEnabled()) {
      var micSample = mic.sample(dt);
      var dot = dom['hud-mic-pill'];
      if (dot) {
        var dotScale = 1 + Math.min(0.8, micSample.level * 1.1);
        dot.style.transform = 'scale(' + dotScale.toFixed(2) + ')';
        dot.classList.toggle('hot', micSample.level > 0.42 && state.micSpikeFlash <= 0);
        dot.classList.toggle('spiked', state.micSpikeFlash > 0);
      }
      if (micSample.spiked && state.tunnelState === 'blackout' && state.isDucking && state.micPenaltyCooldown <= 0) {
        state.micPenaltyCooldown = 1.65;
        state.micSpikeFlash = 0.85;
        state.sanity = Math.max(0, state.sanity - 18);
        var micSide = Math.random() < 0.5 ? -0.65 : 0.65;
        pulseSideRadar(micSide, false);
        if (proAudio) proAudio.playVocalHorror('whisper_close', micSide, 0, 0.65, 1.0);
        if (global.TrainAudio) {
          global.TrainAudio.flashRed();
          global.TrainAudio.vibrate([70, 40, 100], 'heavy');
        }
        showBanner('ssshh... sesuatu di belakang kursimu berhenti melangkah (-18 tenang).', 'danger', 3.4);
        if (state.sanity <= 0) {
          triggerFatalScare(
            'shadow',
            'ia mendengar napasmu',
            'kau bersuara di dalam gelap terowongan gerbong 0' + state.carriage + '. tepat di belakang bangkumu, sesuatu menoleh.',
            'saat mikrofon aktif, jaga hening sepenuhnya ketika menunduk di terowongan.'
          );
          return;
        }
        updateHUD();
      }
    }

    // Victory deceleration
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
      if (Math.random() < dt * 8) state.sparkFlash = 0.28;
      if (state.brakeProgress >= 100) {
        triggerVictorySequence();
        return;
      }
      updateHUD();
    }

    // Breath
    if (state.breathLockTimer > 0) state.breathLockTimer -= dt;
    if (state.isDucking) {
      var drainRate = state.hardMode ? 16.0 : 13.0;
      state.breath = Math.max(0, state.breath - drainRate * dt);
      if (state.breath <= 0) {
        state.isDucking = false;
        state.breathLockTimer = 1.2;
        if (global.TrainAudio) {
          global.TrainAudio.playWhisper(0);
          global.TrainAudio.vibrate(60, 'light');
        }
        showBanner('napasmu habis... kepalamu terangkat sendiri.', 'danger', 1.8);
        updateHUD();
      }
    } else {
      state.breath = Math.min(100, state.breath + 26 * dt);
    }

    // Fluorescent tube flicker
    state.flickerTimer -= dt;
    var lightFlicker = false;
    if (state.tunnelState === 'blackout') {
      state.lightPower = 0;
      if (state.sparkFlash > 0) state.sparkFlash = Math.max(0, state.sparkFlash - dt * 4.2);
    } else if (state.tunnelState === 'warning') {
      lightFlicker = true;
      state.lightPower = Math.random() < 0.42 ? (0.12 + Math.random() * 0.44) : 0.92;
      state.radarTop = Math.max(state.radarTop, 0.78);
      state.radarTopDanger = false;
    } else {
      if (state.flickerTimer <= 0) {
        var glitchChance = state.anomalies.length > 0 ? 0.34 : 0.12;
        state.lightPower = Math.random() < glitchChance ? (0.50 + Math.random() * 0.30) : 1.0;
        lightFlicker = state.lightPower < 0.8;
        state.flickerTimer = 0.08 + Math.random() * 0.28;
      }
    }

    // Whisper-lean closer & slight dread while staring into haunted glass
    if (state.reflectMode && state.anomalies.length > 0 && state.tunnelState === 'open') {
      for (var i = 0; i < state.anomalies.length; i++) {
        var an = state.anomalies[i];
        if (an.type === 'whisper_lean' && state.passengers[an.seatIndex]) {
          state.passengers[an.seatIndex].leanAmount = Math.min(1, state.passengers[an.seatIndex].leanAmount + dt * 0.32);
        }
      }
      state.sanity = Math.max(10, state.sanity - (state.hardMode ? 1.5 : 0.75) * dt);
    }

    // Ambient haunted cues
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

    // Psychological peripheral fake-outs (fleeting glass knock / silhouette flash outside window)
    if (state.tunnelState === 'open' && !state.transitionLock && state.carriage > 1) {
      state.falseCueTimer -= dt;
      if (state.falseCueTimer <= 0) {
        var fIdx = Math.floor(Math.random() * 3);
        state.fakeoutWindowIdx = fIdx;
        state.fakeoutTimer = 0.42;
        var fPan = SEATS[fIdx].pan;
        if (Math.random() < 0.55 && global.TrainAudio) {
          global.TrainAudio.playGlassKnock(fPan);
        } else if (proAudio) {
          proAudio.playFalseCue(pickRandom(['step_behind', 'handle', 'creak']));
        }
        pulseSideRadar(fPan, true);
        state.falseCueTimer = state.hardMode ? (10 + Math.random() * 7) : (14 + Math.random() * 9);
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
        showBanner('memasuki terowongan... bersiap tahan menunduk.', 'warn', 2.4);
        updateHUD();
      } else if (state.tunnelState === 'warning' && state.tunnelTimer <= 0) {
        state.tunnelState = 'blackout';
        state.reflectMode = false;
        state.blackoutExposure = 0;
        state.blackoutWhisperTimer = 0.9;
        state.blackoutSparkTimer = 1.0;
        state.darkBlind = 0.72;
        state.tunnelTimer = state.carriage === 1
          ? (state.hardMode ? 5.0 : 4.5)
          : (state.hardMode ? (4.3 + Math.random() * 1.2) : (3.9 + Math.random() * 1.3));
        if (global.TrainAudio) {
          global.TrainAudio.playLightSpark();
          global.TrainAudio.triggerVacuumSilence(0.9);
          global.TrainAudio.vibrate(90, 'heavy');
        }
        updateHUD();
      } else if (state.tunnelState === 'blackout') {
        state.radarTop = Math.max(state.radarTop, 0.9);
        state.radarTopDanger = true;

        state.blackoutSparkTimer -= dt;
        if (state.blackoutSparkTimer <= 0) {
          state.sparkFlash = 0.95;
          state.darkBlind = Math.max(state.darkBlind, 0.35);
          if (global.TrainAudio) global.TrainAudio.playLightSpark();
          state.blackoutSparkTimer = 0.88 + Math.random() * 1.05;
        }

        state.blackoutWhisperTimer -= dt;
        if (state.blackoutWhisperTimer <= 0 && hasActiveEntity()) {
          var side = Math.random() < 0.5 ? -0.85 : 0.85;
          pulseSideRadar(side, state.isDucking);
          if (proAudio) proAudio.playVocalHorror('whisper_close', side, 0, 0.65, 0.95);
          else if (global.TrainAudio) global.TrainAudio.playWhisper(side);
          state.blackoutWhisperTimer = 1.2 + Math.random() * 0.9;
        }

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
              var bArch = (state.anomalies[0] && ANOMALY_INFO[state.anomalies[0].type])
                ? ANOMALY_INFO[state.anomalies[0].type].archetype : 'shadow';
              triggerFatalScare(
                bArch,
                'menatap ke dalam gelap',
                'kau tidak menunduk saat terowongan memadamkan lampu di gerbong 0' + state.carriage + '. ketika neon menyala lagi, hanya pantulan wajahmu yang tersisa di kaca.',
                'tahan tombol menunduk sejak lampu mulai berkedip sampai terowongan benar-benar lewat.'
              );
              return;
            }
          }
        } else {
          state.blackoutExposure = Math.max(0, state.blackoutExposure - dt * 1.5);
        }

        if (state.tunnelTimer <= 0) {
          state.tunnelState = 'open';
          state.tunnelsSurvived++;
          state.sparkFlash = 0.55;
          state.darkBlind = 0.55;
          if (global.TrainAudio) global.TrainAudio.playLightSpark();

          if (state.carriage === 1 && state.locoPhase === 'approach') {
            state.locoPhase = 'brake';
            state.tunnelTimer = 999;
            showBanner('terowongan lewat — sekarang tahan tombol tarik rem darurat.', 'safe', 4.5);
            setStatusText('tahan tarik rem darurat sekarang!');
            if (global.TrainAudio) global.TrainAudio.playPelogNote(5, 0);
          } else {
            state.tunnelTimer = state.hardMode ? (10 + Math.random() * 4.5) : (14.5 + Math.random() * 5.5);
            showBanner('lampu menyala lagi. kau boleh mengangkat kepala.', '', 2.2);
          }
          updateHUD();
        }
      }
    }

    var dread = Math.max(
      (100 - state.sanity) / 100,
      state.tunnelState === 'blackout' ? 0.92 : (state.tunnelState === 'warning' ? 0.62 : (state.anomalies.length > 0 ? (state.reflectMode ? 0.54 : 0.34) : 0.14))
    );
    state.tension = dread;
    if (proAudio) proAudio.setInfrasound(dread);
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

  // ==================== 240x380 ARTISANAL CARRIAGE RENDERER ====================
  function renderFrame() {
    if (!ctx || !offCtx) return;

    // 3-frame lunging jumpscare overrides canvas cleanly
    if (state.scarePhase === 'lunge' && HA) {
      var progress = 1 - Math.max(0, state.scareTimer / 0.78);
      HA.drawLungingScare(ctx, W, H, state.scareArch, progress);
      return;
    }

    // 0.35s vacuum dread-beat: sudden blackout flash with faint lurking eyes
    if (state.scarePhase === 'beat') {
      ctx.fillStyle = '#020203';
      ctx.fillRect(0, 0, W, H);
      if (HA) {
        var spBeat = HA.bakePortrait(state.scareArch, 0, { w: 96, h: 124 });
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.drawImage(spBeat, (W - 112) * 0.5, (H - 144) * 0.42, 112, 144);
        ctx.restore();
      }
      return;
    }

    // Non-fatal scare flash
    if (state.jumpscareFlash > 0.15 && HA) {
      var progF = 1 - state.jumpscareFlash / 0.62;
      HA.drawLungingScare(ctx, W, H, state.jumpscareArch, Math.min(0.65, progF));
      return;
    }

    var swayX = Math.sin(state.swayPhase) * 1.4 * state.trainSpeed;
    var swayY = Math.abs(Math.sin(state.swayPhase * 2)) * 1.0 * state.trainSpeed;
    var camOffsetX = -(WORLD_W - W) * 0.5 - state.panX + swayX;

    offCtx.save();
    offCtx.clearRect(0, 0, W, H);

    // Subtle zoom when focusing on glass reflection or crouching down
    var zoom = 1 + state.reflectBlend * 0.06;
    var camY = state.duckBlend * 54 + swayY * 0.5;
    offCtx.translate(W * 0.5, H * 0.5 + camY);
    offCtx.scale(zoom, zoom);
    offCtx.translate(-W * 0.5, -H * 0.5);

    var emissiveBoxes = [];

    if (state.carriage === 1 && state.screen === 'game') {
      renderLocomotiveOffscreen(offCtx, swayX, swayY, emissiveBoxes);
    } else {
      offCtx.save();
      offCtx.translate(camOffsetX, 0);
      renderPassengerCarriageOffscreen(offCtx, swayX, swayY, camOffsetX, emissiveBoxes);
      offCtx.restore();
    }

    offCtx.restore();

    // Transform scene emissive boxes through the exact camera zoom + camY so glow aligns pixel-perfect!
    for (var ei = 0; ei < emissiveBoxes.length; ei++) {
      var eb = emissiveBoxes[ei];
      eb.x = (eb.x - W * 0.5) * zoom + W * 0.5;
      eb.y = (eb.y - H * 0.5) * zoom + H * 0.5 + camY;
      eb.w = eb.w * zoom;
      eb.h = eb.h * zoom;
    }

    // Volumetric floating dust motes caught in cabin fluorescent cone
    if (HA && state.tunnelState !== 'blackout') {
      HA.updateAndDrawDust(offCtx, dustMotes, state.lastDt || 0.016, state.time, W, H, 'rgba(182, 218, 206, 0.44)');
    }

    // Ducking peripheral view: ragged shroud hem passing along vibrating floor
    if (state.duckBlend > 0.15 && state.tunnelState === 'blackout' && hasActiveEntity()) {
      var stepT = Math.floor(state.time * 6) / 6;
      var paceX = ((stepT * 64) % (W + 80)) - 40;
      offCtx.fillStyle = 'rgba(155, 162, 152, 0.35)';
      offCtx.fillRect(paceX - 16, 108, 32, 42);
      offCtx.fillStyle = 'rgba(20, 22, 24, 0.85)';
      offCtx.fillRect(paceX - 10, 146, 7, 10);
      offCtx.fillRect(paceX + 4, 146, 7, 10);
    }

    // Blackout stalking silhouette in aisle during electrical sparks!
    if (state.tunnelState === 'blackout' && !state.isDucking && hasActiveEntity() && state.sparkFlash > 0.08 && HA) {
      var stFrame = Math.floor(state.time * 6) % 2;
      var bArch = (state.anomalies[0] && ANOMALY_INFO[state.anomalies[0].type])
        ? ANOMALY_INFO[state.anomalies[0].type].archetype : 'shadow';
      var bSprite = HA.bakePortrait(bArch === 'shadow' ? 'corpse' : bArch, stFrame, { w: 96, h: 124 });
      var bScale = 1.38 + state.blackoutExposure * 0.34;
      var bw = bSprite.width * bScale;
      var bh = bSprite.height * bScale;
      offCtx.save();
      offCtx.globalAlpha = Math.min(0.96, 0.35 + state.sparkFlash * 0.85);
      offCtx.drawImage(bSprite, (W - bw) * 0.5, (H - bh) * 0.38, bw, bh);
      offCtx.restore();
      emissiveBoxes.push({ x: (W - bw) * 0.5 + 14, y: (H - bh) * 0.38 + 18, w: bw - 28, h: bh - 36, boost: 0.38 * state.sparkFlash });
    }

    // Tap confirmation ripple
    if (state.tapPulse) {
      var tp = state.tapPulse;
      var prog = 1 - tp.t / 0.72;
      offCtx.strokeStyle = tp.ok ? 'rgba(255, 72, 78, ' + (1 - prog) + ')' : 'rgba(148, 216, 196, ' + (1 - prog) + ')';
      offCtx.lineWidth = 1.5;
      offCtx.beginPath();
      offCtx.arc(tp.x, tp.y, 6 + prog * 18, 0, Math.PI * 2);
      offCtx.stroke();
    }

    // Per-Pixel Night-Camera / Fluorescent / Blackout Lighting + Bayer 4x4 Dithering + RGB Aberration!
    if (HA && outImg) {
      var isBlackout = state.tunnelState === 'blackout';
      var lp = state.lightPower;
      var beamCx = W * 0.5 + swayX * 2 - state.panX * 0.4;
      var beamCy = state.reflectMode ? H * 0.40 : H * 0.34;
      var beamPow = isBlackout
        ? (state.sparkFlash * 1.15)
        : (0.95 * lp + state.reflectBlend * 0.25);
      var amb = isBlackout
        ? (0.04 + state.sparkFlash * 0.24)
        : (0.20 * lp + state.dawnGlow * 0.45);
      var mode = isBlackout ? 'flashlight' : (state.reflectMode ? 'crt' : 'flashlight');
      var panicVal = Math.max(state.tension, isBlackout ? 0.78 : 0);

      HA.renderNightPass(offCtx, ctx, outImg, {
        mode: mode,
        beamCx: beamCx,
        beamCy: beamCy,
        beamRadius: state.reflectMode ? 150 : 168,
        beamPower: beamPow,
        ambient: amb,
        flash: state.sparkFlash * 0.45,
        darkBlind: state.darkBlind,
        panic: panicVal,
        eyelidAmt: state.duckBlend * 0.58,
        time: state.time,
        chromaShift: isBlackout ? 2 : (panicVal > 0.62 ? 1 : 0),
        scanlines: state.reflectMode || isBlackout,
        emissiveBoxes: emissiveBoxes
      });
    } else {
      ctx.drawImage(offCanvas, 0, 0);
    }
  }

  function renderPassengerCarriageOffscreen(g, swayX, swayY, camOffsetX, emissiveBoxes) {
    // 1. Pre-baked corroded KAI steel cabin wall + damp ceiling + ribbed floor
    if (textures.ceiling) g.drawImage(textures.ceiling, 0, 0);
    else { g.fillStyle = '#181e20'; g.fillRect(0, 0, WORLD_W, 74); }

    if (textures.steel) g.drawImage(textures.steel, 0, 68);
    else { g.fillStyle = '#1d272b'; g.fillRect(0, 68, WORLD_W, 210); }

    if (textures.floor) g.drawImage(textures.floor, 0, 266);
    else { g.fillStyle = '#14191b'; g.fillRect(0, 266, WORLD_W, 114); }

    // Tint steel walls with cold Indonesian late-night blue-slate commuter paint
    g.fillStyle = 'rgba(18, 34, 42, 0.52)';
    g.fillRect(0, 68, WORLD_W, 200);
    g.fillStyle = 'rgba(8, 12, 14, 0.58)';
    g.fillRect(0, 0, WORLD_W, 68);

    // Overhead riveted bulkhead panel seams
    g.fillStyle = 'rgba(0, 0, 0, 0.55)';
    for (var rx = 14; rx < WORLD_W; rx += 86) {
      g.fillRect(rx, 0, 2, 68);
    }

    // Flickering overhead fluorescent tube fixture (dark mercury ends)
    var lp = state.lightPower;
    g.fillStyle = '#0a0e10';
    g.fillRect(42, 22, WORLD_W - 84, 9);
    g.fillStyle = lp > 0.05 ? 'rgba(204, 245, 232, ' + (0.9 * lp) + ')' : '#182022';
    g.fillRect(50, 24, WORLD_W - 100, 5);
    g.fillStyle = 'rgba(18, 16, 12, 0.72)';
    g.fillRect(50, 24, 11, 5);
    g.fillRect(WORLD_W - 61, 24, 11, 5);

    if (lp > 0.2 && state.tunnelState !== 'blackout') {
      emissiveBoxes.push({ x: 50 + camOffsetX, y: 22, w: WORLD_W - 100, h: 10, boost: 0.7 * lp });
    }

    // 2. Red glowing LED dot-matrix route display
    var ledX = 48, ledY = 44, ledW = WORLD_W - 96, ledH = 18;
    g.fillStyle = '#07090a';
    g.fillRect(ledX, ledY, ledW, ledH);
    g.strokeStyle = state.isCursedLed ? '#d8343c' : '#3a4a4e';
    g.lineWidth = 1;
    g.strokeRect(ledX + 0.5, ledY + 0.5, ledW - 1, ledH - 1);

    g.save();
    g.beginPath();
    g.rect(ledX + 2, ledY + 2, ledW - 4, ledH - 4);
    g.clip();
    g.font = 'bold 8px "Courier New", monospace';
    g.fillStyle = state.isCursedLed
      ? (Math.sin(state.time * 16) > -0.3 ? '#ff444c' : '#801016')
      : '#ff9642';
    var lTxt = state.ledText || 'GERBONG 06 • KA MALAM 00:40';
    var lTw = Math.max(180, g.measureText(lTxt).width + 24);
    var lOff = (state.ledScroll % (lTw + ledW));
    g.fillText(lTxt, ledX + ledW - lOff, ledY + 12);
    g.restore();

    emissiveBoxes.push({
      x: ledX + camOffsetX,
      y: ledY,
      w: ledW,
      h: ledH,
      boost: state.isCursedLed ? 1.05 : 0.85
    });

    // Emergency exit red LED lamp in top-right corner
    g.fillStyle = '#ff2834';
    g.fillRect(WORLD_W - 22, 42, 7, 5);
    emissiveBoxes.push({ x: WORLD_W - 24 + camOffsetX, y: 40, w: 12, h: 10, boost: 1.0 });

    // 3. Three dark rain-streaked commuter windows + 6 FPS anatomical ghost reflections!
    for (var i = 0; i < 3; i++) {
      renderWindowAndReflection(g, SEATS[i], state.passengers[i], i, swayY);
    }

    // Steel window pillars + rust streaks + KAI priority seat sticker
    var pillars = [0, 96, 182, 268];
    for (var pi = 0; pi < pillars.length; pi++) {
      var px = pillars[pi];
      var pw = (pi === 0 || pi === 3) ? 16 : 6;
      g.fillStyle = '#182226';
      g.fillRect(px, 78, pw, 136);
      g.fillStyle = 'rgba(0, 0, 0, 0.45)';
      g.fillRect(px + pw - 1, 78, 1, 136);
      // Rust stain below sill
      g.fillStyle = 'rgba(72, 34, 18, 0.45)';
      g.fillRect(px + 1, 214, Math.max(3, pw - 2), 18);
    }

    // Authentic Indonesian commuter props on bulkhead: faded yellow KURSI PRIORITAS sticker + scratched 00:40
    g.fillStyle = 'rgba(182, 138, 42, 0.42)';
    g.fillRect(104, 217, 26, 10);
    g.fillStyle = '#121210';
    g.font = 'bold 5px monospace';
    g.fillText('PRIORITAS', 105, 224);

    g.fillStyle = 'rgba(185, 195, 190, 0.22)';
    g.font = '6px monospace';
    g.fillText('00:40', 240, 224);

    // 4. Long side economy vinyl commuter bench
    g.fillStyle = '#2d1c16';
    g.fillRect(10, 228, WORLD_W - 20, 42);
    // Soiled vinyl backrest & cushion highlight
    g.fillStyle = '#422820';
    g.fillRect(10, 228, WORLD_W - 20, 14);
    g.fillStyle = 'rgba(0, 0, 0, 0.55)';
    g.fillRect(10, 250, WORLD_W - 20, 3);
    // Corroded steel seat dividers
    g.fillStyle = '#1a2224';
    g.fillRect(98, 228, 4, 42);
    g.fillRect(184, 228, 4, 42);
    // Deep shadow beneath bench
    g.fillStyle = 'rgba(0, 0, 0, 0.78)';
    g.fillRect(8, 270, WORLD_W - 16, 14);

    // 5. Perspective steel floor ribs + crumpled paper ticket
    g.strokeStyle = 'rgba(155, 185, 180, 0.14)';
    g.lineWidth = 1;
    for (var fx = 16; fx < WORLD_W; fx += 24) {
      g.beginPath();
      g.moveTo(fx, 272);
      g.lineTo(fx + (fx - WORLD_W * 0.5) * 0.35, H);
      g.stroke();
    }

    // Crumpled KRL paper ticket on floor
    g.fillStyle = 'rgba(195, 186, 164, 0.48)';
    g.fillRect(68, 326, 7, 4);
    g.fillStyle = 'rgba(148, 36, 40, 0.55)';
    g.fillRect(70, 327, 3, 1);

    // Anomaly: Wet barefoot footprints leading to haunted seat
    if (state.footprintSeatIndex >= 0) {
      renderWetFootprints(g, state.footprintSeatIndex);
    }

    // 6. Foreground seated commuters (sink slightly into shadow when INTIP KACA is focused)
    var fgAlpha = 1 - state.reflectBlend * 0.55;
    g.save();
    g.globalAlpha = fgAlpha;
    for (var p = 0; p < 3; p++) {
      if (state.passengers[p] && state.passengers[p].present) {
        renderForegroundPassenger(g, SEATS[p].x, state.passengers[p], swayY);
      }
    }
    g.restore();

    // 7. Overhead stainless rail & 5 swaying hand-straps
    renderHandStraps(g);

    // 8. Spotted anomaly reticle brackets
    renderSpottedMarkers(g, camOffsetX, emissiveBoxes);
  }

  function renderWindowAndReflection(g, seat, passenger, idx, swayY) {
    var wx = seat.winX;
    var wy = 84;
    var ww = seat.winW;
    var wh = 128;

    // Dark rubber gasket frame
    g.fillStyle = '#090d0f';
    g.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

    g.save();
    g.beginPath();
    g.rect(wx, wy, ww, wh);
    g.clip();

    // Midnight sky & rushing tunnel/forest outside
    g.fillStyle = '#04070a';
    g.fillRect(wx, wy, ww, wh);

    var scroll = state.sceneryScroll;
    // Passing dark silhouettes of trees & concrete pillars
    g.fillStyle = '#091015';
    for (var t = -1; t < 3; t++) {
      var tx = wx + ((t * 62 - scroll * 0.9) % 186 + 186) % 186 - 38;
      g.beginPath();
      g.moveTo(tx, wy + wh);
      g.lineTo(tx + 18, wy + 46 + (t % 2) * 14);
      g.lineTo(tx + 44, wy + wh);
      g.fill();
    }

    // Flashing warm sodium station/tunnel pole lamp zipping past
    var poleX = wx + (((-scroll * 1.45 + idx * 96) % 340) + 340) % 340 - 40;
    if (poleX > wx - 8 && poleX < wx + ww + 8) {
      g.fillStyle = 'rgba(230, 166, 78, 0.25)';
      g.fillRect(poleX, wy, 3, wh);
      g.fillStyle = 'rgba(255, 214, 130, 0.72)';
      g.fillRect(poleX, wy + 24, 3, 5);
    }

    // Slanting rain streaks on glass
    g.strokeStyle = 'rgba(176, 224, 218, 0.28)';
    g.lineWidth = 1;
    for (var r = 0; r < state.rainDrops.length; r++) {
      var d = state.rainDrops[r];
      if (d.x >= wx - 10 && d.x <= wx + ww + 10) {
        g.beginPath();
        g.moveTo(d.x, d.y);
        g.lineTo(d.x - d.len * 0.6, d.y + 3);
        g.stroke();
      }
    }

    // Psychological fake-out: pale palm print / fleeting face outside glass!
    if (state.fakeoutWindowIdx === idx && state.fakeoutTimer > 0 && HA) {
      var fSp = HA.bakePortrait('shadow', 1, { w: 72, h: 92 });
      g.save();
      g.globalAlpha = Math.min(0.65, state.fakeoutTimer * 1.8);
      g.drawImage(fSp, seat.x - 32, wy + 22, 64, 82);
      g.restore();
    }

    // GLASS REFLECTION LAYER: subliminal normally, razor-clear when INTIP KACA is active!
    var refAlpha = (state.screen === 'start' ? 0.24 : 0.10) + state.reflectBlend * 0.88;
    g.save();
    g.globalAlpha = refAlpha;
    renderPassengerReflection(g, seat.x, wy, ww, wh, passenger, swayY);
    g.restore();

    // Diagonal glass sheen
    g.fillStyle = 'rgba(154, 226, 206, ' + (0.05 + state.reflectBlend * 0.08) + ')';
    g.beginPath();
    g.moveTo(wx, wy + 22);
    g.lineTo(wx + 28, wy);
    g.lineTo(wx + 42, wy);
    g.lineTo(wx, wy + 44);
    g.closePath();
    g.fill();

    g.restore();

    // Crisp aluminum trim border
    g.strokeStyle = state.reflectBlend > 0.3 ? 'rgba(158, 232, 212, 0.45)' : 'rgba(120, 152, 148, 0.24)';
    g.lineWidth = 1;
    g.strokeRect(wx + 0.5, wy + 0.5, ww - 1, wh - 1);
  }

  function renderPassengerReflection(g, cx, wy, ww, wh, p, swayY) {
    if (!p) return;
    var anom = p.anomalyType;
    var rx = cx + Math.sin(state.swayPhase + p.phase) * 1.0;
    var ry = wy + 18 + swayY * 0.4;
    var stutterFrame = Math.floor(state.time * 6) % 2;

    // 1. NO REFLECTION: seated passenger casts ZERO reflection in glass — eerie soft void halo
    if (anom === 'no_reflection') {
      var vGrad = g.createRadialGradient(rx, ry + 54, 4, rx, ry + 54, 34);
      vGrad.addColorStop(0, 'rgba(0, 0, 0, 0.54)');
      vGrad.addColorStop(0.65, 'rgba(0, 0, 0, 0.24)');
      vGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = vGrad;
      g.beginPath();
      g.arc(rx, ry + 54, 34, 0, Math.PI * 2);
      g.fill();
      return;
    }

    // 2. GHOST IN EMPTY SEAT: 6 FPS Kuntilanak portrait visible only in window reflection!
    if (anom === 'ghost_empty_seat' && HA) {
      var kSp = HA.bakePortrait('kuntilanak', stutterFrame, { w: 72, h: 92 });
      g.drawImage(kSp, rx - 34, ry + 8, 68, 88);
      return;
    }

    if (!p.present) return;

    // 3. POCONG SHROUD reflection
    if (anom === 'pocong' && HA) {
      var pSp = HA.bakePortrait('pocong', stutterFrame, { w: 72, h: 92 });
      g.drawImage(pSp, rx - 34, ry + 4, 68, 92);
      return;
    }

    // 4. HOLLOW GRIN (jaw-dropped corpse + articulated pale fingers on glass)
    if (anom === 'hollow_grin' && HA) {
      var cSp = HA.bakePortrait('corpse', stutterFrame === 1 ? 2 : 1, { w: 72, h: 92 });
      g.drawImage(cSp, rx - 35, ry + 8, 70, 90);
      drawGlassFingers(g, rx, ry + 56, 0.72);
      return;
    }

    // 5. WHITE EYES (old_woman staring unblinking with cold pinpoint catchlights)
    if (anom === 'white_eyes' && HA) {
      var wSp = HA.bakePortrait('old_woman', stutterFrame, { w: 72, h: 92 });
      g.drawImage(wSp, rx - 34, ry + 10, 68, 88);
      // Piercing white catchlight emphasis
      g.fillStyle = '#ffffff';
      g.fillRect(rx - 9, ry + 46, 2, 2);
      g.fillRect(rx + 6, ry + 46, 2, 2);
      return;
    }

    // 6. TWISTED HEAD (180° inverted upside-down old_woman hanging in glass!)
    if (anom === 'twisted_head' && HA) {
      var tSp = HA.bakePortrait('old_woman', stutterFrame, { w: 72, h: 92 });
      g.save();
      g.translate(rx, ry + 52);
      g.rotate(Math.PI + (stutterFrame ? 0.08 : -0.06));
      g.drawImage(tSp, -34, -44, 68, 88);
      g.restore();
      return;
    }

    // 7. WHISPER LEAN (corpse pressing closer to glass with warm breath fog & fingers!)
    if (anom === 'whisper_lean' && HA) {
      var fogR = 14 + p.leanAmount * 18;
      var fogG = g.createRadialGradient(rx, ry + 58, 2, rx, ry + 58, fogR);
      fogG.addColorStop(0, 'rgba(186, 224, 218, ' + (0.26 + p.leanAmount * 0.34).toFixed(2) + ')');
      fogG.addColorStop(1, 'rgba(186, 224, 218, 0)');
      g.fillStyle = fogG;
      g.fillRect(rx - fogR, ry + 58 - fogR, fogR * 2, fogR * 2);

      var lScale = 1 + p.leanAmount * 0.32;
      var lSp = HA.bakePortrait('corpse', stutterFrame, { w: 72, h: 92 });
      var lw = 68 * lScale, lh = 88 * lScale;
      g.drawImage(lSp, rx - lw * 0.5, ry + 52 - lh * 0.5, lw, lh);
      drawGlassFingers(g, rx, ry + 54, 0.85);
      return;
    }

    // NORMAL COMMUTER REFLECTION: calm, bowed nocturnal silhouette in dark window glass (no oval visor)
    g.save();
    g.translate(rx, ry + 44);

    // Slumped coat / shoulder silhouette with soft vertical fade into window sill
    var shGrad = g.createLinearGradient(0, 12, 0, 68);
    shGrad.addColorStop(0, 'rgba(110, 146, 140, 0.44)');
    shGrad.addColorStop(0.55, 'rgba(72, 102, 98, 0.34)');
    shGrad.addColorStop(1, 'rgba(24, 38, 36, 0.12)');
    g.fillStyle = shGrad;
    g.beginPath();
    g.moveTo(-22, 66);
    g.bezierCurveTo(-22, 30, -17, 17, -7, 14);
    g.lineTo(7, 14);
    g.bezierCurveTo(17, 17, 22, 30, 22, 66);
    g.closePath();
    g.fill();

    // Subtle coat collar & shoulder seam shadow
    g.fillStyle = 'rgba(8, 14, 16, 0.36)';
    g.fillRect(-2, 18, 4, 42);

    // Bowed shadowed head with natural vertical rim lighting (crown lit by overhead tube, chin shadowed)
    g.rotate(p.headTilt);
    var headW = p.style.hijab || p.style.hood ? 11.5 : 9;
    var hGrad = g.createLinearGradient(0, -14, 0, 13);
    hGrad.addColorStop(0, 'rgba(136, 174, 168, 0.48)');
    hGrad.addColorStop(0.38, 'rgba(54, 74, 72, 0.42)');
    hGrad.addColorStop(0.75, 'rgba(18, 26, 28, 0.56)');
    hGrad.addColorStop(1, 'rgba(8, 12, 14, 0.68)');
    g.fillStyle = hGrad;
    g.beginPath();
    g.moveTo(0, -13);
    g.bezierCurveTo(headW, -12, headW, 4, headW * 0.52, 12);
    g.quadraticCurveTo(0, 14.5, -headW * 0.52, 12);
    g.bezierCurveTo(-headW, 4, -headW, -12, 0, -13);
    g.closePath();
    g.fill();

    // Subtle bowed hair / hood edge on upper crown
    g.fillStyle = 'rgba(10, 16, 18, 0.52)';
    g.beginPath();
    g.ellipse(0, -6, headW * 0.86, 5.5, 0, Math.PI, Math.PI * 2);
    g.fill();

    // Faint crimson LED glint if linked to cursed_led
    if (state.isCursedLed && state.anomalies.some(function (a) { return a.type === 'cursed_led' && a.seatIndex === p.seatIndex; })) {
      g.fillStyle = '#ff3842';
      g.fillRect(-4, 0, 2, 1.5);
      g.fillRect(2, 0, 2, 1.5);
    }

    g.restore();
  }

  function drawGlassFingers(g, cx, y, alpha) {
    if (state.reflectBlend < 0.35) return;
    g.save();
    g.globalAlpha = alpha * Math.min(1, (state.reflectBlend - 0.35) * 1.6);
    // Faint condensation palm smears + tapered shadowed fingers pressed to cold glass
    var smearL = g.createRadialGradient(cx - 26, y + 6, 1, cx - 26, y + 6, 10);
    smearL.addColorStop(0, 'rgba(155, 178, 174, 0.32)');
    smearL.addColorStop(1, 'rgba(155, 178, 174, 0)');
    g.fillStyle = smearL;
    g.fillRect(cx - 36, y - 4, 20, 20);

    var smearR = g.createRadialGradient(cx + 26, y + 6, 1, cx + 26, y + 6, 10);
    smearR.addColorStop(0, 'rgba(155, 178, 174, 0.32)');
    smearR.addColorStop(1, 'rgba(155, 178, 174, 0)');
    g.fillStyle = smearR;
    g.fillRect(cx + 16, y - 4, 20, 20);

    g.fillStyle = 'rgba(138, 152, 148, 0.58)';
    var heights = [8, 11, 10, 7];
    for (var f = 0; f < 4; f++) {
      var fh = heights[f];
      g.fillRect(cx - 31 + f * 3, y + 4 - fh, 1.5, fh);
      g.fillRect(cx + 22 + f * 3, y + 4 - fh, 1.5, fh);
    }
    g.restore();
  }

  function renderForegroundPassenger(g, cx, p, swayY) {
    var breathe = Math.sin(state.time * 1.35 + p.phase) * 0.7;
    var px = cx + Math.sin(state.swayPhase + p.phase) * 1.1;
    var py = 180 + swayY * 0.5 + breathe * 0.3;

    g.save();
    g.translate(px, py);

    // Under-bench grounded shadow
    g.fillStyle = 'rgba(0, 0, 0, 0.76)';
    g.beginPath();
    g.ellipse(0, 118, 24, 6, 0, 0, Math.PI * 2);
    g.fill();

    // Trousers & commuter shoes
    g.fillStyle = '#14191e';
    g.fillRect(-13, 78, 10, 40);
    g.fillRect(3, 78, 10, 40);
    g.fillStyle = '#090b0d';
    g.fillRect(-15, 114, 12, 5);
    g.fillRect(3, 114, 12, 5);

    // Slumped coat / jacket torso with chiaroscuro fold
    g.fillStyle = p.style.coat;
    g.beginPath();
    g.moveTo(-24, 82);
    g.bezierCurveTo(-25, 48, -22, 26, -11, 20);
    g.quadraticCurveTo(0, 16, 11, 20);
    g.bezierCurveTo(22, 26, 25, 48, 24, 82);
    g.closePath();
    g.fill();

    // Center shadow crease
    g.fillStyle = 'rgba(0, 0, 0, 0.45)';
    g.fillRect(-3, 22, 6, 60);

    // Overhead fluorescent shoulder rim highlight
    g.strokeStyle = 'rgba(170, 228, 212, ' + (0.28 * state.lightPower).toFixed(2) + ')';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-20, 32);
    g.quadraticCurveTo(0, 16, 20, 32);
    g.stroke();

    // Lap commuter bag
    if (p.style.bag) {
      g.fillStyle = '#181e22';
      g.fillRect(-14, 52, 28, 22);
      g.strokeStyle = 'rgba(150, 185, 178, 0.16)';
      g.strokeRect(-14.5, 52.5, 29, 21);
    }

    // Bowed head drowned in overhead shadow
    g.save();
    g.translate(0, 2 + breathe * 0.3);
    g.rotate(p.headTilt);

    if (p.style.hijab) {
      g.fillStyle = '#251c2e';
      g.beginPath();
      g.moveTo(0, -11);
      g.bezierCurveTo(14, -9, 16, 8, 13, 22);
      g.quadraticCurveTo(0, 26, -13, 22);
      g.bezierCurveTo(-16, 8, -14, -9, 0, -11);
      g.closePath();
      g.fill();
    } else if (p.style.hood) {
      g.fillStyle = '#1a2228';
      g.beginPath();
      g.moveTo(0, -12);
      g.bezierCurveTo(15, -10, 16, 6, 12, 20);
      g.lineTo(-12, 20);
      g.bezierCurveTo(-16, 6, -15, -10, 0, -12);
      g.closePath();
      g.fill();
    }

    // Shadowed gaunt face drowned in downward overhead shadow (natural vertical gradient, no visor oval)
    var fGrad = g.createLinearGradient(0, -6, 0, 15);
    fGrad.addColorStop(0, '#07080a');
    fGrad.addColorStop(0.42, '#141517');
    fGrad.addColorStop(0.78, '#463f39');
    fGrad.addColorStop(1, '#26221e');
    g.fillStyle = fGrad;
    g.beginPath();
    g.moveTo(0, -8);
    g.bezierCurveTo(8.5, -7, 8.5, 6, 4.5, 14);
    g.quadraticCurveTo(0, 16, -4.5, 14);
    g.bezierCurveTo(-8.5, 6, -8.5, -7, 0, -8);
    g.closePath();
    g.fill();

    // Subtle nose bridge & lowered chin highlight
    g.fillStyle = 'rgba(130, 122, 114, 0.25)';
    g.fillRect(-1, 5, 2, 4);

    if (!p.style.hijab && !p.style.hood) {
      g.fillStyle = '#090b0e';
      g.beginPath();
      g.arc(0, -2, 9.5, Math.PI * 0.92, Math.PI * 2.08);
      g.fill();
    }

    g.restore();
    g.restore();
  }

  function renderHandStraps(g) {
    // Horizontal stainless steel grab pole
    g.fillStyle = '#536668';
    g.fillRect(0, 68, WORLD_W, 3);
    g.fillStyle = 'rgba(220, 248, 240, 0.35)';
    g.fillRect(0, 68, WORLD_W, 1);

    for (var i = 0; i < 5; i++) {
      var sx = 42 + i * 50;
      var inverted = (i === state.invertedStrapIndex);
      var angle = inverted
        ? Math.sin(state.time * 1.4) * 0.04
        : Math.sin(state.swayPhase * 1.05 + i * 0.65) * (0.16 * state.trainSpeed);

      g.save();
      g.translate(sx, 70);
      g.rotate(angle);
      if (inverted) {
        g.strokeStyle = '#aabcb8';
        g.lineWidth = 1.8;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -20);
        g.stroke();

        g.strokeStyle = '#dce6e2';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(0, -26, 6, 0, Math.PI * 2);
        g.stroke();

        // Dark liquid drip falling from inverted strap
        var dripY = ((state.time * 28) % 26);
        g.fillStyle = 'rgba(30, 8, 10, 0.9)';
        g.fillRect(-1, -14 + dripY, 2, 3);
      } else {
        g.strokeStyle = '#687a7a';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, 20);
        g.stroke();

        g.strokeStyle = '#9fb4b0';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(0, 26, 6, 0, Math.PI * 2);
        g.stroke();
      }
      g.restore();
    }
  }

  function renderWetFootprints(g, seatIdx) {
    var targetX = SEATS[seatIdx] ? SEATS[seatIdx].x : 142;
    var steps = [
      { x: 142 + (targetX - 142) * 0.18, y: 304, side: -1 },
      { x: 142 + (targetX - 142) * 0.48, y: 292, side:  1 },
      { x: 142 + (targetX - 142) * 0.76, y: 280, side: -1 },
      { x: targetX,                      y: 268, side:  1 }
    ];
    for (var i = 0; i < steps.length; i++) {
      var st = steps[i];
      var fx = st.x + st.side * 5;
      var puddle = g.createRadialGradient(fx, st.y, 1, fx, st.y, 11);
      puddle.addColorStop(0, 'rgba(4, 10, 12, 0.85)');
      puddle.addColorStop(1, 'rgba(4, 10, 12, 0)');
      g.fillStyle = puddle;
      g.beginPath();
      g.arc(fx, st.y, 11, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = 'rgba(6, 10, 12, 0.94)';
      g.beginPath();
      g.ellipse(fx, st.y, 4, 7.5, st.side * 0.15, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(155, 215, 208, 0.52)';
      g.lineWidth = 1;
      g.stroke();
    }
  }

  function renderSpottedMarkers(g, camOffsetX, emissiveBoxes) {
    for (var i = 0; i < state.anomalies.length; i++) {
      var a = state.anomalies[i];
      if (!a.spotted) continue;

      var mx = SEATS[a.seatIndex] ? SEATS[a.seatIndex].x : 142;
      var my = 148;
      if (a.type === 'cursed_led') { mx = 142; my = 49; }
      else if (a.type === 'inverted_strap') { mx = 42 + a.strapIndex * 50; my = 48; }
      else if (a.type === 'wet_footprints') { my = 282; }

      var pulse = 0.65 + 0.35 * Math.sin(state.time * 8);
      g.save();
      g.strokeStyle = 'rgba(255, 72, 78, ' + pulse + ')';
      g.lineWidth = 1.5;
      g.setLineDash([4, 3]);
      g.strokeRect(mx - 22, my - 18, 44, 36);
      g.setLineDash([]);
      g.fillStyle = '#ff6870';
      g.font = 'bold 7px monospace';
      g.textAlign = 'center';
      g.fillText('ANOMALI', mx, my - 21);
      g.restore();

      emissiveBoxes.push({ x: mx - 24 + camOffsetX, y: my - 28, w: 48, h: 48, boost: 0.42 });
    }
  }

  // ==================== LOKOMOTIF (GERBONG 01) 240x380 ====================
  function renderLocomotiveOffscreen(g, swayX, swayY, emissiveBoxes) {
    if (textures.steel) g.drawImage(textures.steel, -20, 0, W + 40, H);
    else { g.fillStyle = '#141a1d'; g.fillRect(0, 0, W, H); }
    g.fillStyle = 'rgba(10, 16, 18, 0.56)';
    g.fillRect(0, 0, W, H);

    // Split front locomotive windshield
    var wx = 18, wy = 56, ww = W - 36, wh = 162;
    g.save();
    g.beginPath();
    g.rect(wx, wy, ww, wh);
    g.clip();

    // Pitch-black night -> Subuh dawn glow during brake stop!
    var sky = g.createLinearGradient(0, wy, 0, wy + wh);
    if (state.dawnGlow > 0.02) {
      sky.addColorStop(0, '#1d2d44');
      sky.addColorStop(0.6, 'rgba(148, 92, 52, ' + state.dawnGlow + ')');
      sky.addColorStop(1, 'rgba(244, 184, 108, ' + state.dawnGlow + ')');
    } else {
      sky.addColorStop(0, '#020406');
      sky.addColorStop(1, '#091216');
    }
    g.fillStyle = sky;
    g.fillRect(wx, wy, ww, wh);

    var vpX = W * 0.5 + swayX * 1.4;
    var vpY = wy + 76;

    // Headlamp cone on steel tracks
    var lamp = g.createRadialGradient(vpX, vpY + 46, 6, vpX, vpY + 34, 96);
    lamp.addColorStop(0, 'rgba(255, 224, 148, 0.45)');
    lamp.addColorStop(1, 'rgba(255, 224, 148, 0)');
    g.fillStyle = lamp;
    g.fillRect(wx, wy, ww, wh);

    // Converging steel rails
    g.strokeStyle = 'rgba(190, 215, 210, 0.5)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(vpX - 6, vpY); g.lineTo(wx + 16, wy + wh);
    g.moveTo(vpX + 6, vpY); g.lineTo(wx + ww - 16, wy + wh);
    g.stroke();

    // Moving wooden sleepers
    g.strokeStyle = 'rgba(135, 152, 148, 0.3)';
    g.lineWidth = 1.5;
    for (var s = 0; s < 7; s++) {
      var frac = ((s / 7 + (state.sceneryScroll / WORLD_W)) % 1);
      var sy = vpY + frac * frac * (wh - 76);
      var half = 8 + frac * frac * 84;
      g.beginPath();
      g.moveTo(vpX - half, sy);
      g.lineTo(vpX + half, sy);
      g.stroke();
    }

    // 6 FPS Phantom Machinist face in windshield (fades as Subuh dawn breaks!)
    var ghostAlpha = (1 - state.dawnGlow) * (0.42 + state.reflectBlend * 0.52);
    if (ghostAlpha > 0.04 && HA) {
      var mFrame = Math.floor(state.time * 6) % 2;
      var mSp = HA.bakePortrait('corpse', mFrame, { w: 96, h: 124 });
      g.save();
      g.globalAlpha = ghostAlpha;
      g.drawImage(mSp, W * 0.5 - 42, wy + 24, 84, 108);
      g.restore();
    }

    g.restore();

    // Windshield steel frame & center stanchion
    g.strokeStyle = '#2c393e';
    g.lineWidth = 3;
    g.strokeRect(wx, wy, ww, wh);
    g.fillStyle = '#161e22';
    g.fillRect(W * 0.5 - 2, wy, 4, wh);

    // Locomotive Control Console
    g.fillStyle = '#151d20';
    g.fillRect(10, 224, W - 20, 146);
    g.strokeStyle = 'rgba(152, 210, 196, 0.2)';
    g.lineWidth = 1;
    g.strokeRect(10.5, 224.5, W - 21, 145);

    // Flashing red hazard lamps
    var hazardOn = Math.sin(state.time * 10) > 0;
    g.fillStyle = hazardOn ? '#ff343c' : '#4a0d10';
    g.fillRect(28, 240, 10, 8);
    g.fillRect(W - 38, 240, 10, 8);
    if (hazardOn) {
      emissiveBoxes.push({ x: 24, y: 236, w: 18, h: 16, boost: 0.9 });
      emissiveBoxes.push({ x: W - 42, y: 236, w: 18, h: 16, boost: 0.9 });
    }

    // Speedometer dial
    g.strokeStyle = '#7c9690';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(70, 278, 22, 0, Math.PI * 2);
    g.stroke();
    var needleAng = -Math.PI * 0.8 + state.trainSpeed * 1.45;
    g.strokeStyle = '#ff5c64';
    g.beginPath();
    g.moveTo(70, 278);
    g.lineTo(70 + Math.cos(needleAng) * 18, 278 + Math.sin(needleAng) * 18);
    g.stroke();

    // Emergency Brake Lever (REM DARURAT)
    var leverX = 166;
    var pullFrac = state.brakeProgress / 100;
    g.fillStyle = '#090d0f';
    g.fillRect(leverX - 14, 242, 28, 68);
    g.strokeStyle = state.locoPhase === 'brake' ? '#ff444c' : '#3d4f52';
    g.strokeRect(leverX - 14, 242, 28, 68);

    var handleY = 252 + pullFrac * 46;
    g.strokeStyle = '#9aaea9';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(leverX, 294);
    g.lineTo(leverX, handleY);
    g.stroke();

    g.fillStyle = state.locoPhase === 'brake' ? '#ff2c34' : '#632024';
    g.fillRect(leverX - 19, handleY - 5, 38, 10);
    if (state.locoPhase === 'brake') {
      emissiveBoxes.push({ x: leverX - 22, y: handleY - 8, w: 44, h: 16, boost: 0.85 });
    }
    g.fillStyle = '#dfe6e2';
    g.font = 'bold 7px monospace';
    g.textAlign = 'center';
    g.fillText('REM DARURAT', leverX, 322);
  }

  // ==================== MAIN RAF LOOP ====================
  var lastTs = 0;
  function frame(ts) {
    if (!lastTs) lastTs = ts;
    var rawDt = (ts - lastTs) / 1000;
    lastTs = ts;
    var dt = Math.min(0.05, Math.max(0, rawDt));
    state.lastDt = dt;

    updateGame(dt);
    renderFrame();
    global.requestAnimationFrame(frame);
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    if (dom['btn-hard-mode']) {
      dom['btn-hard-mode'].addEventListener('click', function () {
        state.hardMode = !state.hardMode;
        updateHardModeUI();
      });
    }

    if (dom['btn-mic-toggle']) {
      dom['btn-mic-toggle'].addEventListener('click', function () {
        if (!mic) { updateMicUI('unsupported'); return; }
        if (mic.isEnabled()) {
          mic.disable();
          updateMicUI('off');
        } else {
          if (dom['mic-toggle-label']) dom['mic-toggle-label'].textContent = 'Mic...';
          mic.enable().then(function (res) {
            updateMicUI(res && res.ok ? 'active' : (res ? res.status : 'denied'));
          });
        }
      });
    }

    if (dom['btn-gyro-toggle']) {
      dom['btn-gyro-toggle'].addEventListener('click', function () {
        if (!gyro) { updateGyroUI('unsupported'); return; }
        if (gyro.isEnabled()) {
          gyro.disable();
          updateGyroUI('off');
        } else {
          if (dom['gyro-chip-lbl']) dom['gyro-chip-lbl'].textContent = 'Gyro...';
          gyro.enable().then(function (res) {
            updateGyroUI(res && res.ok ? 'active' : (res ? res.status : 'denied'));
          });
        }
      });
    }

    if (dom['btn-gyro-recenter']) {
      dom['btn-gyro-recenter'].addEventListener('click', function () {
        if (gyro) gyro.recenter();
        state.targetPanX = 0;
      });
    }

    if (dom['btn-start']) dom['btn-start'].addEventListener('click', startNewGame);
    if (dom['btn-retry']) dom['btn-retry'].addEventListener('click', startNewGame);
    if (dom['btn-replay']) dom['btn-replay'].addEventListener('click', startNewGame);

    if (dom['btn-mute']) {
      dom['btn-mute'].addEventListener('click', function () {
        saveData.muted = !saveData.muted;
        writeSave(saveData);
        updateMuteUI();
      });
    }

    if (dom['btn-help']) dom['btn-help'].addEventListener('click', function () { setPaused(!state.paused); });
    if (dom['btn-resume']) dom['btn-resume'].addEventListener('click', function () { setPaused(false); });
    if (dom['btn-quit-start']) {
      dom['btn-quit-start'].addEventListener('click', function () {
        clearRunTimers();
        state.paused = false;
        state.transitionLock = false;
        state.transitionKind = null;
        state.isDucking = false;
        state.brakeHold = false;
        state.reflectMode = false;
        state.dragging = false;
        state.scarePhase = 'none';
        if (dom['modal-help']) dom['modal-help'].hidden = true;
        if (dom['door-curtain']) dom['door-curtain'].hidden = true;
        if (dom['reflect-indicator']) dom['reflect-indicator'].hidden = true;
        if (dom['blackout-alert']) dom['blackout-alert'].hidden = true;
        hideBanner();
        state.radarLeft = 0;
        state.radarRight = 0;
        state.radarTop = 0;
        updateRadarDOM(1);
        if (global.TrainAudio) global.TrainAudio.stopAmbience();
        showScreen('start');
      });
    }

    if (dom['btn-reflect']) dom['btn-reflect'].addEventListener('click', toggleReflect);

    // Hold Duck button with setPointerCapture + lostpointercapture so screen shake NEVER drops hold!
    if (dom['btn-duck']) {
      dom['btn-duck'].addEventListener('pointerdown', function (e) {
        e.preventDefault();
        try { dom['btn-duck'].setPointerCapture(e.pointerId); } catch (err) {}
        setDucking(true);
      });
      var duckEnd = function (e) {
        if (e && e.cancelable) e.preventDefault();
        setDucking(false);
      };
      dom['btn-duck'].addEventListener('pointerup', duckEnd);
      dom['btn-duck'].addEventListener('pointercancel', duckEnd);
      dom['btn-duck'].addEventListener('lostpointercapture', duckEnd);
    }

    // Hold Emergency Brake / Tap Advance with setPointerCapture + lostpointercapture
    if (dom['btn-advance']) {
      dom['btn-advance'].addEventListener('pointerdown', function (e) {
        if (state.carriage === 1 && state.locoPhase === 'brake') {
          try { dom['btn-advance'].setPointerCapture(e.pointerId); } catch (err) {}
          state.brakeHold = true;
        }
      });
      var advUp = function () { state.brakeHold = false; };
      dom['btn-advance'].addEventListener('pointerup', advUp);
      dom['btn-advance'].addEventListener('pointercancel', advUp);
      dom['btn-advance'].addEventListener('lostpointercapture', advUp);
      dom['btn-advance'].addEventListener('click', handleAdvance);
    }

    if (dom['btn-wait-station']) dom['btn-wait-station'].addEventListener('click', handleWaitStation);

    global.addEventListener('blur', function () {
      if (state.isDucking) setDucking(false);
      state.brakeHold = false;
      state.dragging = false;
    });

    // Canvas swipe-pan + crisp tap anomaly detection
    if (dom['train-canvas']) {
      dom['train-canvas'].addEventListener('pointerdown', function (e) {
        if (state.screen !== 'game') return;
        e.preventDefault();
        try { dom['train-canvas'].setPointerCapture(e.pointerId); } catch (err) {}
        state.dragging = true;
        state.dragMoved = false;
        state.dragStartX = e.clientX;
        state.dragStartY = e.clientY;
        state.dragOriginPan = state.targetPanX;
      });
      dom['train-canvas'].addEventListener('pointermove', function (e) {
        if (!state.dragging || state.screen !== 'game') return;
        var dx = e.clientX - state.dragStartX;
        var dy = e.clientY - state.dragStartY;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) state.dragMoved = true;
        if (state.dragMoved) {
          state.targetPanX = Math.max(-22, Math.min(22, state.dragOriginPan - dx * 0.25));
        }
      });
      var canvasUp = function (e) {
        if (!state.dragging) return;
        state.dragging = false;
        if (!state.dragMoved) {
          handleCanvasTap(e.clientX, e.clientY);
        }
      };
      dom['train-canvas'].addEventListener('pointerup', canvasUp);
      dom['train-canvas'].addEventListener('pointercancel', function () { state.dragging = false; });
      dom['train-canvas'].addEventListener('lostpointercapture', function () { state.dragging = false; });
    }

    // WarungIndie parent iframe mute/pause bridge
    if (global.WarungIndieSDK && typeof global.WarungIndieSDK.onParentCommand === 'function') {
      global.WarungIndieSDK.onParentCommand('mute', function (muted) {
        saveData.muted = !!muted;
        writeSave(saveData);
        updateMuteUI();
      });
      global.WarungIndieSDK.onParentCommand('pause', function (paused) {
        if (state.screen === 'game') {
          setPaused(!!paused);
        } else if (global.TrainAudio) {
          global.TrainAudio.setPaused(!!paused);
        }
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

      if (e.key === 'r' || e.key === 'R') toggleReflect();
      else if (e.code === 'Space' || e.key === 's' || e.key === 'S' || e.code === 'ArrowDown') {
        e.preventDefault();
        setDucking(true);
      } else if (e.key === 'a' || e.key === 'A') handleWaitStation();
      else if (e.key === 'd' || e.key === 'D' || e.code === 'Enter') {
        if (state.carriage === 1 && state.locoPhase === 'brake') state.brakeHold = true;
        handleAdvance();
      } else if (e.code === 'ArrowLeft') state.targetPanX = Math.max(-22, state.targetPanX - 11);
      else if (e.code === 'ArrowRight') state.targetPanX = Math.min(22, state.targetPanX + 11);
    });

    global.addEventListener('keyup', function (e) {
      if (e.code === 'Space' || e.key === 's' || e.key === 'S' || e.code === 'ArrowDown') setDucking(false);
      if (e.key === 'd' || e.key === 'D' || e.code === 'Enter') state.brakeHold = false;
    });

    // Meta-Horror visibilitychange reaction
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (state.screen === 'game') {
          document.title = 'dia masih duduk di sana...';
          state.isDucking = false;
          state.brakeHold = false;
          if (!state.paused && state.scarePhase === 'none') setPaused(true);
        } else {
          document.title = 'gerbong 06 menunggumu...';
        }
      } else {
        if (state.screen === 'game') {
          document.title = 'Gerbong 0' + state.carriage + ' — KA Malam 00:40';
          showBanner('saat kau memalingkan layar, seseorang pindah duduk lebih dekat...', 'danger', 3.6);
        } else {
          document.title = DEFAULT_TITLE;
        }
        updateMetaUI();
      }
    });

    setInterval(updateMetaUI, 20000);
  }

  // ==================== BOOTSTRAP ====================
  function init() {
    cacheDom();
    if (dom['train-canvas']) {
      dom['train-canvas'].width = W;
      dom['train-canvas'].height = H;
      ctx = dom['train-canvas'].getContext('2d');
    }
    initArtisanalAssets();
    initRain();
    setupStartPreviewCarriage();
    updateMuteUI();
    updateHardModeUI();
    updateMicUI('off');
    updateGyroUI('off');
    updateMetaUI();
    bindEvents();
    global.requestAnimationFrame(frame);

    // Lightweight state inspector for automated QA verification
    global.__G11 = {
      getState: function () {
        return {
          screen: state.screen,
          carriage: state.carriage,
          tunnelState: state.tunnelState,
          reflectMode: state.reflectMode,
          isDucking: state.isDucking,
          sanity: state.sanity,
          anomalies: state.anomalies.map(function (a) { return { type: a.type, seatIndex: a.seatIndex, spotted: a.spotted }; }),
          scarePhase: state.scarePhase
        };
      },
      triggerBlackoutTest: function () {
        if (state.screen !== 'game') return;
        state.tunnelState = 'blackout';
        state.tunnelTimer = 6;
        state.sparkFlash = 1.0;
        state.blackoutSparkTimer = 0.12;
        state.lightPower = 0;
        hideBanner();
        updateHUD();
      },
      triggerScareTest: function () {
        if (state.screen !== 'game') return;
        state.scarePhase = 'lunge';
        state.scareTimer = 0.52;
        state.scareArch = 'corpse';
        hideBanner();
        updateHUD();
      }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
