/* ============================================================================
   ALAS ROBAN 01:00 — game.js (10x Loop Artisanal Midnight Driving Horror)
   Loop 1: 240x380 pixelated cockpit, wet curving Pantura road, teak forest,
           Beringin shrines, weathered signs, wipers, glowing vintage dash
   Loop 2: 2-frame 6 FPS chiaroscuro portraits (kuntilanak/pocong/genderuwo/
           corpse/shadow) on roadside, crossing road & inside Rearview Mirror
   Loop 3: Per-pixel dual-cone halogen headlight + Bayer 4x4 dithering +
           RGB chromatic aberration + dark adaptation via HorrorArtisanal
   Loop 4: Zero-emoji tactile cockpit deck, canvas drag, Gyro & Mic sensors
   Loop 5: Binaural engine/rain/wiper/gravel/klakson/gamelan/HRTF whispers
   Loop 6: Penyeberang Putih stall, Backseat Mirror stare limit, Klakson
           "permisi" at cursed bends, Phantom Oncoming Truck & fake-outs
   Loop 7: Natural lowercase Indonesian GPS/radio logs & 4 unlockable endings
   Loop 8: 0.35s vacuum dread-beat + camera-snap 3-frame lunging jumpscare
   ============================================================================ */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'alas_roban_v1';
  var TARGET_KM = 10.0;
  var BASE_TITLE = 'ALAS ROBAN 01:00 — Jalur Pantura Lama';
  var LANES = [-0.72, 0, 0.72];

  var VW = 240;
  var VH = 380;
  var HORIZON_Y = 144;
  var ROAD_BOTTOM_Y = 252;

  var Audio = global.AlasRobanAudio;
  var Art = global.HorrorArtisanal;
  var FX = global.HorrorFX;
  var mic = (global.HorrorMic && typeof global.HorrorMic.create === 'function')
    ? global.HorrorMic.create()
    : null;
  var gyro = (global.HorrorGyro && typeof global.HorrorGyro.create === 'function')
    ? global.HorrorGyro.create({ maxDeg: 26, deadzone: 2.0, smooth: 0.24 })
    : null;

  // ==================== DOM REFERENCES ====================
  var $ = function (id) { return document.getElementById(id); };
  var dom = {
    shell: $('phone-shell'),
    canvas: $('drive-canvas'),
    edgeTop: $('edge-top'),
    edgeLeft: $('edge-left'),
    edgeRight: $('edge-right'),

    hudTop: $('hud-top'),
    hudKm: $('hud-km'),
    hudSpeed: $('hud-speed'),
    hudHardBadge: $('hud-hard-badge'),
    hudMicDot: $('hud-mic-dot'),
    hudBeamTag: $('hud-beam-tag'),
    btnMute: $('btn-mute'),
    icoSoundOn: $('ico-sound-on'),
    icoSoundOff: $('ico-sound-off'),
    btnHelp: $('btn-help'),
    kmBar: $('km-bar'),
    hullBar: $('hull-bar'),
    sanityBar: $('sanity-bar'),
    btnGyroRecenter: $('btn-gyro-recenter'),

    stageBanner: $('stage-banner'),
    mirrorAlert: $('mirror-alert'),
    btnStarter: $('btn-starter'),
    starterLabel: $('starter-label'),

    controlDeck: $('control-deck'),
    tickerDot: $('ticker-dot'),
    driveStatusText: $('drive-status-text'),
    liveClockHud: $('live-clock-hud'),
    btnSteerLeft: $('btn-steer-left'),
    btnSteerRight: $('btn-steer-right'),
    btnHorn: $('btn-horn'),
    hornSub: $('horn-sub'),
    btnHighbeam: $('btn-highbeam'),
    highbeamKicker: $('highbeam-kicker'),
    highbeamLabel: $('highbeam-label'),
    btnMirror: $('btn-mirror'),
    mirrorSub: $('mirror-sub'),
    btnCabinLight: $('btn-cabin-light'),
    cabinKicker: $('cabin-kicker'),
    cabinLabel: $('cabin-label'),

    screenStart: $('screen-start'),
    clockChip: $('clock-chip'),
    returningMsg: $('returning-msg'),
    startStats: $('start-stats'),
    btnHardMode: $('btn-hard-mode'),
    hardModeState: $('hard-mode-state'),
    btnMicToggle: $('btn-mic-toggle'),
    micToggleLabel: $('mic-toggle-label'),
    btnGyroToggle: $('btn-gyro-toggle'),
    gyroToggleLabel: $('gyro-toggle-label'),
    btnStart: $('btn-start'),

    modalHelp: $('modal-help'),
    btnResume: $('btn-resume'),
    btnQuitStart: $('btn-quit-start'),

    screenGameover: $('screen-gameover'),
    gameoverKicker: $('gameover-kicker'),
    gameoverTitle: $('gameover-title'),
    gameoverReason: $('gameover-reason'),
    gameoverTip: $('gameover-tip'),
    gameoverSummary: $('gameover-summary'),
    btnRetry: $('btn-retry'),

    screenVictory: $('screen-victory'),
    victoryKicker: $('victory-kicker'),
    victoryTitle: $('victory-title'),
    victoryReason: $('victory-reason'),
    victoryNoteHead: $('victory-note-head'),
    victoryNoteBody: $('victory-note-body'),
    victoryEndingsBar: $('victory-endings-bar'),
    victorySummary: $('victory-summary'),
    btnReplay: $('btn-replay')
  };

  var ctx = dom.canvas ? dom.canvas.getContext('2d', { alpha: false }) : null;
  if (dom.canvas) {
    dom.canvas.width = VW;
    dom.canvas.height = VH;
  }

  // Offscreen scene buffer + output ImageData for HorrorArtisanal.renderNightPass
  var sceneCanvas = document.createElement('canvas');
  sceneCanvas.width = VW;
  sceneCanvas.height = VH;
  var sctx = sceneCanvas.getContext('2d', { alpha: false, willReadFrequently: true });
  var outImg = ctx ? ctx.createImageData(VW, VH) : null;

  // Baked procedural textures & ghost portraits
  var dashTex = null;
  var signTex = null;
  var fogMotes = null;
  var portraits = {};

  function initArtisanalAssets() {
    if (!Art) return;
    dashTex = Art.bakeSurface(VW, VH - ROAD_BOTTOM_Y, 'bunker_concrete', 41);
    signTex = Art.bakeSurface(44, 22, 'morgue_steel', 73);
    fogMotes = Art.createDustMotes(26, VW, ROAD_BOTTOM_Y);

    var kinds = ['kuntilanak', 'pocong', 'genderuwo', 'corpse', 'shadow'];
    for (var i = 0; i < kinds.length; i++) {
      var k = kinds[i];
      portraits[k] = [
        Art.bakePortrait(k, 0, { w: 72, h: 94 }),
        Art.bakePortrait(k, 1, { w: 72, h: 94 })
      ];
    }
  }

  // ==================== PERSISTENT SAVE ====================
  function loadSave() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        return {
          wins: p.wins || 0,
          kliwonWins: p.kliwonWins || p.hardWins || 0,
          hardWins: p.hardWins || p.kliwonWins || 0,
          deaths: p.deaths || 0,
          bestKm: p.bestKm || 0,
          banishedTotal: p.banishedTotal || 0,
          penyeberangTotal: p.penyeberangTotal || 0,
          courtesyHonks: p.courtesyHonks || 0,
          lastOutcome: p.lastOutcome || '',
          endings: Array.isArray(p.endings) ? p.endings : []
        };
      }
    } catch (e) {}
    return {
      wins: 0, kliwonWins: 0, hardWins: 0, deaths: 0, bestKm: 0,
      banishedTotal: 0, penyeberangTotal: 0, courtesyHonks: 0,
      lastOutcome: '', endings: []
    };
  }

  function writeSave(s) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) {}
  }

  var save = loadSave();

  // ==================== CURSED BENDS & LORE ====================
  var CURSED_BENDS = [
    { km: 2.5, id: 'beringin', name: 'pohon beringin tua', sign: 'BERINGIN', side: -1, ghost: 'kuntilanak' },
    { km: 5.5, id: 'tikungan', name: 'tikungan maut', sign: 'AWAS RAWAN', side: 1, ghost: 'genderuwo' },
    { km: 8.2, id: 'jembatan', name: 'jembatan tua batang', sign: 'JEMBATAN', side: -1, ghost: 'pocong' }
  ];

  var GPS_WHISPERS = [
    'belok kiri 200 m... putar balik sekarang.',
    'sinyal gps terputus. terus jalan, jangan menepi.',
    'jarak ke pantura tidak berubah sejak tadi.',
    'ada sesuatu mengetuk kaca samping belakang.',
    'suhu luar 17°c. embun menebal di spion.',
    'jangan berhenti kalau ada yang melambai di pinggir.'
  ];

  var ENDINGS_META = [
    { id: 'pantura', label: 'I. Lampu Pantura' },
    { id: 'bersih',  label: 'II. Tata Krama' },
    { id: 'senyap',  label: 'III. Tanpa Menoleh' },
    { id: 'kliwon',  label: 'IV. Jumat Kliwon' }
  ];

  // ==================== GAME STATE ====================
  var state = {
    mode: 'start', // 'start' | 'playing' | 'paused' | 'dread' | 'scare' | 'gameover' | 'victory'
    hardMode: false,
    t: 0,
    elapsed: 0,
    km: 0,
    lastMilestoneKm: 0,

    // Car physics & cabin systems
    carX: 0,
    steerAngle: 0,
    speedKmh: 58,
    speedNorm: 1.0,
    hull: 100,
    sanity: 100,
    highBeam: false,
    mirrorHeld: false,
    mirrorZoom: 0,
    cabinFlash: 0,
    cabinCooldown: 0,
    hornFlash: 0,
    hornCooldown: 0,
    hitFlash: 0,
    lightningFlash: 0,
    darkBlind: 0,
    roadCurve: 0,
    roadCurveTarget: 0,
    curveTimer: 4.5,
    roadScroll: 0,
    shoulderAmt: 0,

    // Wipers
    wiperPhase: 0,
    lastWiperDir: 1,

    // Input flags
    steerLeft: false,
    steerRight: false,
    dragActive: false,
    dragPointerId: null,
    dragLastX: 0,

    // World objects
    obstacles: [],
    nextObstacleTimer: 2.5,
    scenery: [],
    roadsideGhosts: [],
    nextRoadsideGhostTimer: 8.5,
    rainDrops: [],

    // Cursed Bend courtesy horn tracker
    bendIndex: 0,
    activeBend: null, // { km, id, name, sign, side, ghost, z, honored, resolved }
    bendsHonored: 0,
    bendsIgnored: 0,

    // Catch-22 #1: Penyeberang Putih + Stall
    crosser: {
      active: false, z: 1.0, x: -1.1, dir: 1,
      kind: 'kuntilanak', grace: 0, stalledByMe: false
    },
    nextCrosserTimer: 16,
    stalled: false,
    stallTimer: 0,
    stallMaxTime: 6.6,
    crankCount: 0,

    // Catch-22 #2: Backseat Passenger
    backseat: {
      active: false, kind: 'kuntilanak',
      patience: 11.5, maxPatience: 11.5,
      stareTime: 0, seenInMirror: false, breathTimer: 0, groaned: false
    },
    nextBackseatTimer: 22,

    // Phantom Oncoming Truck
    truck: {
      active: false, z: 1.0, laneIdx: 1, laneX: 0,
      hornPlayed: false, passed: false, hit: false
    },
    nextTruckTimer: 34,

    // Psychological peripheral side-window flash & fake-outs
    sidePeek: { active: false, side: -1, timer: 0, dur: 0.45 },
    nextSidePeekTimer: 19,
    falseCueTimer: 13,
    lightningTimer: 17,
    gpsWhisperTimer: 15,
    bannerTimer: 0,

    // Dread-beat & 3-frame lunging scare state
    dreadTimer: 0,
    scareTimer: 0,
    scareDuration: 0.78,
    pendingOver: null,

    // Run telemetry
    hazardsDodged: 0,
    hazardsHit: 0,
    penyeberangPassed: 0,
    backseatBanished: 0,
    stallsCount: 0,
    stallsRecovered: 0,
    trucksDodged: 0,
    firstCrosserTipShown: false,
    firstBackseatTipShown: false
  };

  var rafId = null;
  var lastFrameMs = 0;
  var clockInterval = null;
  var edgeTimers = { left: null, right: null };

  // ==================== UTILITIES ====================
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function formatRealClock() {
    var d = new Date();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function triggerShake(hard) {
    if (!dom.shell) return;
    dom.shell.classList.remove('shake-soft', 'shake-hard');
    void dom.shell.offsetWidth;
    dom.shell.classList.add(hard ? 'shake-hard' : 'shake-soft');
    if (Audio) Audio.vibrate(hard ? [55, 35, 90] : 26);
  }

  function triggerGlare(amt) {
    state.darkBlind = Math.min(0.85, Math.max(state.darkBlind, amt || 0.45));
  }

  function showCaption(msg, variant, durationSec) {
    if (!dom.stageBanner) return;
    dom.stageBanner.textContent = msg;
    dom.stageBanner.className = 'stage-caption' + (variant ? ' ' + variant : '');
    dom.stageBanner.hidden = false;
    state.bannerTimer = durationSec || 3.4;
  }

  function hideCaption() {
    if (!dom.stageBanner) return;
    dom.stageBanner.hidden = true;
    state.bannerTimer = 0;
  }

  function setTicker(msg, danger) {
    if (dom.driveStatusText) dom.driveStatusText.textContent = msg;
    if (dom.tickerDot) dom.tickerDot.classList.toggle('danger', !!danger);
  }

  function clearEdgeTimers() {
    if (edgeTimers.left) { clearTimeout(edgeTimers.left); edgeTimers.left = null; }
    if (edgeTimers.right) { clearTimeout(edgeTimers.right); edgeTimers.right = null; }
    if (dom.edgeLeft) dom.edgeLeft.classList.remove('active');
    if (dom.edgeRight) dom.edgeRight.classList.remove('active');
  }

  function flashEdge(side) {
    var key = side < 0 ? 'left' : 'right';
    var el = side < 0 ? dom.edgeLeft : dom.edgeRight;
    if (!el) return;
    if (edgeTimers[key]) { clearTimeout(edgeTimers[key]); edgeTimers[key] = null; }
    el.classList.add('active');
    edgeTimers[key] = setTimeout(function () {
      edgeTimers[key] = null;
      el.classList.remove('active');
    }, 520);
  }

  function updateClockUI() {
    var realStr = formatRealClock();
    if (dom.clockChip) dom.clockChip.textContent = realStr + ' WIB';
    if (dom.liveClockHud) dom.liveClockHud.textContent = realStr;
  }

  function updateStartMetaUI() {
    if (dom.startStats) {
      dom.startStats.textContent =
        'arsip jalur: ' + save.wins + ' lolos \u2022 ' +
        save.endings.length + '/4 akhir \u2022 rekor km ' + save.bestKm.toFixed(1);
    }
    if (!dom.returningMsg) return;
    var h = new Date().getHours();
    var msg = '';
    if (save.lastOutcome === 'backseat') {
      msg = 'kaca spion tengah masih berembun dari perjalanan tadi. jangan tatap terlalu lama.';
    } else if (save.lastOutcome === 'stall') {
      msg = 'aki mobil ini melemah setelah mogok di depan sosok putih tadi. matikan lampu jauh lebih cepat.';
    } else if (save.lastOutcome === 'truck') {
      msg = 'lampu truk tadi tidak pernah tampak di spion belakang.';
    } else if (save.lastOutcome === 'crash') {
      msg = 'bumper depan masih penyok dari km ' + save.bestKm.toFixed(1) + '. hutan ini mengingat mobilmu.';
    } else if (save.wins > 0) {
      msg = 'sudah ' + save.wins + ' kali keluar dari alas roban. kenapa masuk lagi pukul ' + formatRealClock() + '?';
    } else if (h >= 0 && h < 5) {
      msg = 'pukul ' + formatRealClock() + ' wib. jalur hutan jati paling sunyi di jam seperti ini.';
    }
    if (msg) {
      dom.returningMsg.textContent = msg;
      dom.returningMsg.hidden = false;
    } else {
      dom.returningMsg.hidden = true;
    }
  }

  // ==================== SCENERY & RAIN INIT ====================
  function initScenery() {
    state.scenery = [];
    for (var i = 0; i < 24; i++) {
      state.scenery.push({
        z: i / 24,
        side: i % 2 === 0 ? -1 : 1,
        kind: (i % 4 === 0) ? 'teak' : 'pine',
        height: 0.78 + Math.random() * 0.56,
        offset: 1.15 + Math.random() * 0.52
      });
    }
    state.rainDrops = [];
    for (var r = 0; r < 46; r++) {
      state.rainDrops.push({
        x: Math.random() * VW,
        y: Math.random() * ROAD_BOTTOM_Y,
        len: 7 + Math.random() * 11,
        spd: 230 + Math.random() * 170
      });
    }
  }

  // ==================== RESET & START RUN ====================
  function resetRunState() {
    var hard = state.hardMode;
    state.t = 0;
    state.elapsed = 0;
    state.km = 0;
    state.lastMilestoneKm = 0;
    state.carX = 0;
    state.steerAngle = 0;
    state.speedKmh = 58;
    state.speedNorm = 1.0;
    state.hull = 100;
    state.sanity = 100;
    state.highBeam = false;
    state.mirrorHeld = false;
    state.mirrorZoom = 0;
    state.cabinFlash = 0;
    state.cabinCooldown = 0;
    state.hornFlash = 0;
    state.hornCooldown = 0;
    state.hitFlash = 0;
    state.lightningFlash = 0;
    state.darkBlind = 0;
    state.roadCurve = 0;
    state.roadCurveTarget = 0;
    state.curveTimer = 4.2;
    state.roadScroll = 0;
    state.shoulderAmt = 0;
    state.wiperPhase = 0;
    state.lastWiperDir = 1;

    state.steerLeft = false;
    state.steerRight = false;
    state.dragActive = false;
    state.dragPointerId = null;

    state.obstacles = [];
    state.nextObstacleTimer = 2.6;
    state.roadsideGhosts = [];
    state.nextRoadsideGhostTimer = 8.5;

    state.bendIndex = 0;
    state.activeBend = null;
    state.bendsHonored = 0;
    state.bendsIgnored = 0;

    state.crosser = {
      active: false, z: 1.0, x: -1.1, dir: 1,
      kind: 'kuntilanak', grace: 0, stalledByMe: false
    };
    state.nextCrosserTimer = hard ? 13.5 : 16.5;
    state.stalled = false;
    state.stallTimer = 0;
    state.stallMaxTime = hard ? 5.2 : 6.6;
    state.crankCount = 0;

    state.backseat = {
      active: false, kind: 'kuntilanak',
      patience: hard ? 8.8 : 11.8, maxPatience: hard ? 8.8 : 11.8,
      stareTime: 0, seenInMirror: false, breathTimer: 0, groaned: false
    };
    state.nextBackseatTimer = hard ? 18 : 23;

    state.truck = {
      active: false, z: 1.0, laneIdx: 1, laneX: 0,
      hornPlayed: false, passed: false, hit: false
    };
    state.nextTruckTimer = hard ? 28 : 38;

    state.sidePeek = { active: false, side: -1, timer: 0, dur: 0.45 };
    state.nextSidePeekTimer = 17;
    state.falseCueTimer = 13;
    state.lightningTimer = 16;
    state.gpsWhisperTimer = 14;
    state.bannerTimer = 0;

    state.dreadTimer = 0;
    state.scareTimer = 0;
    state.pendingOver = null;

    state.hazardsDodged = 0;
    state.hazardsHit = 0;
    state.penyeberangPassed = 0;
    state.backseatBanished = 0;
    state.stallsCount = 0;
    state.stallsRecovered = 0;
    state.trucksDodged = 0;
    state.firstCrosserTipShown = false;
    state.firstBackseatTipShown = false;

    initScenery();
    clearEdgeTimers();
    hideCaption();

    if (dom.shell) dom.shell.classList.remove('shake-soft', 'shake-hard');
    if (dom.edgeTop) { dom.edgeTop.classList.remove('pulse', 'active', 'amber'); }
    if (dom.btnStarter) dom.btnStarter.hidden = true;
    if (dom.mirrorAlert) dom.mirrorAlert.hidden = true;
    if (dom.modalHelp) dom.modalHelp.hidden = true;
    if (dom.screenGameover) dom.screenGameover.scrollTop = 0;
    if (dom.screenVictory) dom.screenVictory.scrollTop = 0;
    var shareModal = document.getElementById('horror-share-modal');
    if (shareModal) shareModal.classList.remove('open');
    if (dom.hudHardBadge) dom.hudHardBadge.hidden = !hard;
    if (dom.hudMicDot) dom.hudMicDot.hidden = !(mic && mic.isEnabled());
    if (dom.btnGyroRecenter) dom.btnGyroRecenter.hidden = !(gyro && gyro.isEnabled());

    syncSystemButtonsUI();
    updateHudUI();
  }

  function showGameplayChrome(visible) {
    if (dom.hudTop) dom.hudTop.hidden = !visible;
    if (dom.controlDeck) dom.controlDeck.hidden = !visible;
    if (!visible && dom.btnGyroRecenter) dom.btnGyroRecenter.hidden = true;
  }

  function startGame() {
    if (Audio) {
      Audio.setPaused(false);
      Audio.unlock();
    }
    resetRunState();
    state.mode = 'playing';
    lastFrameMs = performance.now();
    document.title = 'KM 0.0 — ALAS ROBAN 01:00';

    if (dom.screenStart) dom.screenStart.hidden = true;
    if (dom.screenGameover) dom.screenGameover.hidden = true;
    if (dom.screenVictory) dom.screenVictory.hidden = true;
    showGameplayChrome(true);

    if (Audio) {
      Audio.playStarterCrank(3, true);
      Audio.startDriveLoop();
    }

    showCaption('01:00 wib. gerimis turun di jalur hutan jati alas roban.', '', 4.0);
    setTicker('geser kaca depan untuk belok • klakson di tikungan keramat.', false);
  }

  function pauseGame(showModal) {
    if (state.mode !== 'playing') return;
    state.mode = 'paused';
    state.steerLeft = false;
    state.steerRight = false;
    state.mirrorHeld = false;
    state.dragActive = false;
    state.dragPointerId = null;
    syncSystemButtonsUI();
    if (Audio) {
      Audio.updateDrive(0, 0.2, 0, true, 0);
      Audio.setPaused(true);
    }
    if (showModal && dom.modalHelp) dom.modalHelp.hidden = false;
  }

  function resumeGame() {
    if (state.mode !== 'paused') return;
    state.mode = 'playing';
    if (dom.modalHelp) dom.modalHelp.hidden = true;
    if (Audio) Audio.setPaused(false);
    lastFrameMs = performance.now();
  }

  function quitToStart() {
    state.mode = 'start';
    clearEdgeTimers();
    if (Audio) {
      Audio.setPaused(false);
      Audio.stopDriveLoop();
    }
    if (dom.modalHelp) dom.modalHelp.hidden = true;
    if (dom.screenGameover) dom.screenGameover.hidden = true;
    if (dom.screenVictory) dom.screenVictory.hidden = true;
    if (dom.edgeTop) dom.edgeTop.classList.remove('pulse', 'active', 'amber');
    if (dom.btnStarter) dom.btnStarter.hidden = true;
    if (dom.mirrorAlert) dom.mirrorAlert.hidden = true;
    hideCaption();
    showGameplayChrome(false);
    document.title = BASE_TITLE;
    updateStartMetaUI();
    if (dom.screenStart) dom.screenStart.hidden = false;
  }

  // ==================== PLAYER ACTIONS ====================
  function triggerHorn() {
    if (state.mode !== 'playing' || state.stalled || state.hornCooldown > 0) return;
    state.hornCooldown = 0.65;
    state.hornFlash = 1.0;

    var bend = state.activeBend;
    var isDouble = !!(bend && !bend.honored);
    if (Audio) Audio.playHorn(isDouble);
    if (Audio) Audio.vibrate(isDouble ? [28, 45, 28] : 22);

    if (bend && !bend.honored && bend.z < 0.96 && bend.z > 0.06) {
      bend.honored = true;
      state.bendsHonored += 1;
      state.sanity = clamp(state.sanity + 6, 0, 100);
      if (dom.edgeTop && !state.backseat.active) {
        dom.edgeTop.classList.remove('pulse', 'amber');
      }
      showCaption('klakson dua kali di ' + bend.name + '. kabut sedikit membuka.', 'safe', 3.0);
      setTicker('permisi, numpang lewat... jalur kembali tenang.', false);
    } else if (state.crosser.active) {
      // Honking at Penyeberang Putih spooks/angers it slightly
      setTicker('klakson bergema di hutan. sosok putih itu tidak menyingkir.', true);
    } else {
      setTicker('gema klakson memantul dari batang-batang jati.', false);
    }
    syncSystemButtonsUI();
  }

  function toggleHighBeam() {
    if (state.mode !== 'playing' || state.stalled) return;
    state.highBeam = !state.highBeam;
    if (Audio) Audio.playBeamToggle(state.highBeam);
    if (state.highBeam) triggerGlare(0.18);
    syncSystemButtonsUI();
    updateHudUI();
    if (!state.highBeam && (state.crosser.active || state.truck.active)) {
      setTicker('lampu dekat aktif — tahan kemudi, biarkan ia melintas.', false);
    } else {
      setTicker(state.highBeam
        ? 'lampu jauh menyala — lubang terlihat jelas, waspada penyeberang.'
        : 'lampu dekat — aman untuk melintas, jarak pandang terbatas.', false);
    }
  }

  function setMirrorHeld(held) {
    if (state.mode !== 'playing') {
      state.mirrorHeld = false;
      syncSystemButtonsUI();
      return;
    }
    state.mirrorHeld = !!held;
    syncSystemButtonsUI();
  }

  function triggerStarterCrank() {
    if (state.mode !== 'playing' || !state.stalled) return;
    state.crankCount += 1;
    var ignited = state.crankCount >= 3;
    if (Audio) Audio.playStarterCrank(state.crankCount, ignited);
    triggerShake(ignited);

    if (ignited) {
      state.stalled = false;
      state.crankCount = 0;
      state.stallsRecovered += 1;
      state.speedNorm = 0.72;
      state.crosser.active = false;
      state.crosser.stalledByMe = false;
      if (dom.btnStarter) dom.btnStarter.hidden = true;
      triggerGlare(0.45);
      showCaption('mesin menyala kembali. injak gas, tinggalkan tempat ini.', 'safe', 2.8);
      setTicker('mesin hidup lagi. jangan sorot penyeberang dengan lampu jauh.', false);
    } else {
      if (dom.starterLabel) {
        dom.starterLabel.textContent = 'STARTER MESIN (' + state.crankCount + '/3)';
      }
      setTicker('mesin batuk-batuk... putar kunci starter lagi (' + state.crankCount + '/3).', true);
    }
    syncSystemButtonsUI();
    updateHudUI();
  }

  function triggerCabinLight() {
    if (state.mode !== 'playing') return;
    if (state.stalled) {
      triggerStarterCrank();
      return;
    }
    if (state.cabinCooldown > 0) return;

    state.cabinFlash = 1.0;
    state.cabinCooldown = 1.1;

    if (state.backseat.active && (state.mirrorHeld || state.backseat.seenInMirror)) {
      state.backseat.active = false;
      state.backseat.stareTime = 0;
      state.backseat.seenInMirror = false;
      state.backseatBanished += 1;
      state.sanity = clamp(state.sanity + 8, 0, 100);
      if (dom.edgeTop) dom.edgeTop.classList.remove('pulse', 'amber');
      if (dom.mirrorAlert) dom.mirrorAlert.hidden = true;
      if (Audio) Audio.playCabinLight(true);
      triggerGlare(0.38);
      showCaption('lampu kabin menyala. kursi belakang kembali kosong.', 'safe', 3.0);
      setTicker('napas dingin di belakang tengkuk menghilang.', false);
    } else if (state.backseat.active) {
      if (Audio) Audio.playCabinLight(false);
      triggerGlare(0.55);
      showCaption('intip spion tengah dulu untuk memastikan siapa di belakang.', 'danger', 2.8);
      setTicker('cahaya kabin memantul di kaca depan.', true);
    } else {
      if (Audio) Audio.playCabinLight(false);
      triggerGlare(0.58);
      setTicker('kursi belakang kosong. lampu kabin sempat menyilaukan kaca.', false);
    }

    syncSystemButtonsUI();
  }

  function syncSystemButtonsUI() {
    var bendCue = !!(state.activeBend && !state.activeBend.honored && !state.stalled);
    if (dom.btnHorn) {
      dom.btnHorn.classList.toggle('active', state.hornFlash > 0.15);
      dom.btnHorn.classList.toggle('cue', bendCue);
    }
    if (dom.hornSub) {
      dom.hornSub.textContent = bendCue ? 'bunyikan!' : 'permisi';
    }
    if (dom.btnHighbeam) {
      dom.btnHighbeam.classList.toggle('active', state.highBeam && !state.stalled);
      dom.btnHighbeam.setAttribute('aria-pressed', state.highBeam ? 'true' : 'false');
    }
    if (dom.highbeamKicker) {
      dom.highbeamKicker.textContent = state.highBeam ? 'jauh' : 'dekat';
    }
    if (dom.btnMirror) {
      dom.btnMirror.classList.toggle('active', state.mirrorHeld);
      dom.btnMirror.classList.toggle('alert', state.backseat.active && !state.mirrorHeld);
      dom.btnMirror.setAttribute('aria-pressed', state.mirrorHeld ? 'true' : 'false');
    }
    if (dom.mirrorSub) {
      dom.mirrorSub.textContent = state.backseat.active ? 'cek!' : 'tahan';
    }
    if (dom.btnCabinLight) {
      dom.btnCabinLight.classList.toggle('active', state.cabinFlash > 0.15);
      dom.btnCabinLight.classList.toggle('urgent', state.stalled || (state.backseat.active && (state.mirrorHeld || state.backseat.seenInMirror)));
      if (dom.cabinLabel) dom.cabinLabel.textContent = state.stalled ? 'STARTER' : 'KABIN';
      if (dom.cabinKicker) dom.cabinKicker.textContent = state.stalled ? (state.crankCount + '/3') : 'usir';
    }
    if (dom.btnSteerLeft) dom.btnSteerLeft.classList.toggle('pressed', state.steerLeft);
    if (dom.btnSteerRight) dom.btnSteerRight.classList.toggle('pressed', state.steerRight);
  }

  // ==================== SPAWNERS & THREAT LOGIC ====================
  function spawnObstacle() {
    var laneIdx = Math.floor(Math.random() * 3);
    for (var i = 0; i < state.obstacles.length; i++) {
      if (state.obstacles[i].z > 0.70 && state.obstacles[i].laneIdx === laneIdx) {
        laneIdx = (laneIdx + 1) % 3;
        break;
      }
    }
    var isLog = Math.random() < (state.km > 3 ? 0.45 : 0.30);
    state.obstacles.push({
      z: 1.0,
      laneIdx: laneIdx,
      laneX: LANES[laneIdx],
      kind: isLog ? 'log' : 'pothole',
      hit: false
    });
  }

  function spawnRoadsideGhost(forcedSide, forcedKind) {
    var side = forcedSide || (Math.random() < 0.5 ? -1 : 1);
    var kinds = ['pocong', 'kuntilanak', 'genderuwo'];
    var kind = forcedKind || kinds[Math.floor(Math.random() * kinds.length)];
    state.roadsideGhosts.push({
      z: 0.98,
      side: side,
      kind: kind,
      chimePlayed: false
    });
  }

  function spawnCursedBend(meta) {
    state.activeBend = {
      km: meta.km,
      id: meta.id,
      name: meta.name,
      sign: meta.sign,
      side: meta.side,
      ghost: meta.ghost,
      z: 0.98,
      honored: false,
      resolved: false
    };
    if (Audio) Audio.playRoadsideGamelan(meta.side);
    flashEdge(meta.side);
    if (dom.edgeTop && !state.backseat.active) {
      dom.edgeTop.classList.add('amber', 'pulse');
    }
    showCaption(meta.name + ' di depan. bunyikan klakson sebagai tanda permisi.', '', 4.0);
    setTicker('tikungan keramat: tekan klakson sebelum melewati tanda.', true);
    syncSystemButtonsUI();
  }

  function spawnCrosser() {
    if (state.stalled || state.crosser.active || state.truck.active) return;
    var dir = Math.random() < 0.5 ? 1 : -1;
    state.crosser.active = true;
    state.crosser.z = 0.94;
    state.crosser.x = dir > 0 ? -1.15 : 1.15;
    state.crosser.dir = dir;
    state.crosser.kind = Math.random() < 0.55 ? 'kuntilanak' : 'pocong';
    state.crosser.grace = state.hardMode ? 1.35 : 1.70;
    state.crosser.stalledByMe = false;

    if (Audio) Audio.playVacuumSilence(2.0);
    flashEdge(dir > 0 ? -1 : 1);

    if (!state.firstCrosserTipShown) {
      state.firstCrosserTipShown = true;
      showCaption('jangkrik mendadak diam. sosok putih menyeberang — matikan lampu jauh.', 'danger', 3.8);
    } else {
      showCaption('kabut membeku. penyeberang putih melintas di depan.', 'danger', 3.0);
    }
    setTicker('pantangan: jangan sorot penyeberang dengan lampu jauh.', true);
  }

  function spawnPhantomTruck() {
    if (state.stalled || state.crosser.active || state.truck.active || state.activeBend) return;
    var laneIdx = Math.floor(Math.random() * 3);
    state.truck.active = true;
    state.truck.z = 1.0;
    state.truck.laneIdx = laneIdx;
    state.truck.laneX = LANES[laneIdx];
    state.truck.hornPlayed = false;
    state.truck.passed = false;
    state.truck.hit = false;

    showCaption('lampu truk besar dari arah berlawanan. menyingkir dari lajurnya.', 'danger', 3.0);
    setTicker('sorot silau di depan — pindah lajur & turunkan lampu jauh.', true);
  }

  function triggerStallByCrosser() {
    state.stalled = true;
    state.stallsCount += 1;
    state.highBeam = false;
    state.stallMaxTime = state.hardMode ? 5.2 : 6.6;
    state.stallTimer = state.stallMaxTime;
    state.crankCount = 0;
    state.crosser.stalledByMe = true;
    state.crosser.x = clamp(state.carX * 0.4, -0.35, 0.35);
    state.obstacles = [];

    if (Audio) {
      Audio.playEngineStall();
      Audio.playKuntilanakLaugh(0, -0.4);
    }
    triggerGlare(0.72);
    triggerShake(true);

    if (dom.btnStarter) dom.btnStarter.hidden = false;
    if (dom.starterLabel) dom.starterLabel.textContent = 'STARTER MESIN (0/3)';
    showCaption('lampu jauh menyorotnya. mesin mati total — putar starter 3x.', 'danger', 4.5);
    setTicker('mesin mogok! ketuk starter sebelum ia sampai di kaca.', true);
    syncSystemButtonsUI();
  }

  function spawnBackseatPassenger(forcedReason) {
    if (state.backseat.active || state.stalled) return;
    var hard = state.hardMode;
    var kinds = ['kuntilanak', 'corpse', 'shadow'];
    state.backseat.active = true;
    state.backseat.kind = kinds[Math.floor(Math.random() * kinds.length)];
    state.backseat.maxPatience = hard ? 8.8 : 11.8;
    state.backseat.patience = state.backseat.maxPatience;
    state.backseat.stareTime = 0;
    state.backseat.seenInMirror = false;
    state.backseat.breathTimer = 2.9;
    state.backseat.groaned = false;

    if (dom.edgeTop) {
      dom.edgeTop.classList.remove('amber');
      dom.edgeTop.classList.add('pulse');
    }
    if (Audio) Audio.playBackseatBreath(0.92);
    triggerShake(false);

    if (forcedReason) {
      showCaption(forcedReason, 'danger', 3.6);
    } else if (!state.firstBackseatTipShown) {
      state.firstBackseatTipShown = true;
      showCaption('napas dingin tepat di belakang jok. tahan spion lalu tekan kabin.', 'danger', 4.2);
    } else {
      showCaption('ada yang ikut duduk di kursi belakang. cek spion tengah.', 'danger', 3.2);
    }
    setTicker('tahan spion tengah lalu tekan kabin untuk mengusirnya.', true);
    syncSystemButtonsUI();
  }

  // ==================== LOOP 8: DREAD-BEAT + 3-FRAME JUMPSCARE ====================
  function triggerGameOver(causeKey, title, reason, tip, ghostKind) {
    if (state.mode === 'dread' || state.mode === 'scare' || state.mode === 'gameover' || state.mode === 'victory') return;
    state.mode = 'dread';
    state.dreadTimer = 0.35; // 0.35s vacuum-silence dread-beat!
    state.scareTimer = 0;
    state.steerLeft = false;
    state.steerRight = false;
    state.pendingOver = {
      causeKey: causeKey,
      title: title,
      reason: reason,
      tip: tip,
      ghostKind: ghostKind || 'kuntilanak'
    };

    // Camera-snap toward threat during dread-beat
    if (causeKey === 'backseat') {
      state.mirrorHeld = true;
      state.mirrorZoom = 1.0;
    } else {
      state.mirrorHeld = false;
      state.mirrorZoom = 0;
    }

    clearEdgeTimers();
    if (Audio) {
      Audio.playVacuumSilence(0.45);
      Audio.updateDrive(0, 0.05, 1.0, true, 0);
    }
    if (dom.edgeTop) dom.edgeTop.classList.remove('pulse', 'amber');
    if (dom.modalHelp) dom.modalHelp.hidden = true;
    if (dom.btnStarter) dom.btnStarter.hidden = true;
    if (dom.mirrorAlert) dom.mirrorAlert.hidden = true;
    hideCaption();
    showGameplayChrome(false);
  }

  function finishGameOver() {
    var info = state.pendingOver || {
      causeKey: 'crash',
      title: 'MOBIL DITEMUKAN KOSONG',
      reason: 'warga hanya menemukan mobil dengan wiper masih menyala di pinggir hutan.',
      tip: 'jaga kemudi dan perhatikan lampu jauh serta spion tengah.',
      ghostKind: 'kuntilanak'
    };

    state.mode = 'gameover';
    if (Audio) Audio.stopDriveLoop();
    showGameplayChrome(false);

    save.deaths += 1;
    if (state.km > save.bestKm) save.bestKm = Number(state.km.toFixed(1));
    save.banishedTotal += state.backseatBanished;
    save.penyeberangTotal += state.penyeberangPassed;
    save.courtesyHonks += state.bendsHonored;
    save.lastOutcome = info.causeKey;
    writeSave(save);

    document.title = 'TERHENTI DI KM ' + state.km.toFixed(1) + ' — ALAS ROBAN';
    if (dom.gameoverKicker) dom.gameoverKicker.textContent = formatRealClock() + ' WIB \u2014 KM ' + state.km.toFixed(1);
    if (dom.gameoverTitle) dom.gameoverTitle.textContent = info.title;
    if (dom.gameoverReason) dom.gameoverReason.textContent = info.reason;
    if (dom.gameoverTip) dom.gameoverTip.textContent = info.tip;
    if (dom.gameoverSummary) {
      dom.gameoverSummary.innerHTML =
        '<div class="sum-box"><span class="sum-k">JARAK</span><span class="sum-v">KM ' + state.km.toFixed(1) + ' / 10</span></div>' +
        '<div class="sum-box"><span class="sum-k">JALUR</span><span class="sum-v">' + (state.hardMode ? 'KLIWON' : 'NORMAL') + '</span></div>' +
        '<div class="sum-box"><span class="sum-k">KLAKSON PERMISI</span><span class="sum-v">' + state.bendsHonored + '/3</span></div>' +
        '<div class="sum-box"><span class="sum-k">SOSOK DIUSIR</span><span class="sum-v">' + state.backseatBanished + 'x</span></div>';
    }
    if (dom.screenGameover) dom.screenGameover.hidden = false;
  }

  function unlockEnding(id) {
    if (save.endings.indexOf(id) === -1) save.endings.push(id);
  }

  function triggerVictory() {
    if (state.mode === 'victory' || state.mode === 'dread' || state.mode === 'scare') return;
    state.mode = 'victory';
    state.km = TARGET_KM;
    clearEdgeTimers();
    if (Audio) {
      Audio.stopDriveLoop();
      Audio.playVictoryDawn();
    }
    if (dom.edgeTop) dom.edgeTop.classList.remove('pulse', 'amber');
    if (dom.modalHelp) dom.modalHelp.hidden = true;
    if (dom.btnStarter) dom.btnStarter.hidden = true;
    if (dom.mirrorAlert) dom.mirrorAlert.hidden = true;
    hideCaption();
    showGameplayChrome(false);

    // Determine earned endings
    unlockEnding('pantura');
    var primaryEnding = 'pantura';
    if (state.hardMode) {
      unlockEnding('kliwon');
      primaryEnding = 'kliwon';
    } else if (state.bendsHonored >= CURSED_BENDS.length && state.stallsCount === 0) {
      unlockEnding('bersih');
      primaryEnding = 'bersih';
    } else if (state.hull >= 85 && state.sanity >= 85) {
      unlockEnding('senyap');
      primaryEnding = 'senyap';
    }

    save.wins += 1;
    if (state.hardMode) {
      save.kliwonWins += 1;
      save.hardWins = save.kliwonWins;
    }
    save.bestKm = TARGET_KM;
    save.banishedTotal += state.backseatBanished;
    save.penyeberangTotal += state.penyeberangPassed;
    save.courtesyHonks += state.bendsHonored;
    save.lastOutcome = 'win';
    writeSave(save);

    var titleMap = {
      pantura: 'LAMPU PANTURA',
      bersih:  'PENJAGA TATA KRAMA',
      senyap:  'TANPA MENOLEH',
      kliwon:  'SUBUH DI BATANG'
    };
    var reasonMap = {
      pantura: 'lampu jalan oranye pantura akhirnya memecah kabut hutan jati. kamu menepi di depan warung kopi terang dengan tangan masih gemetar di kemudi.',
      bersih:  'mesin tidak pernah mati sekalipun, dan setiap tikungan keramat kamu hormati dengan klakson. gerbang pantura terbuka tanpa ada yang mengikutimu keluar.',
      senyap:  'mobil melaju stabil menembus kabut paling rapat. bahkan saat embun menebal di spion tengah, kamu tidak pernah melepaskan pandangan dari garis kuning aspal.',
      kliwon:  'malam jumat kliwon di alas roban berhasil kamu tembus. saat keluar dari pepohonan jati, jam dasbor mendadak melompat dari 01:00 ke 04:32.'
    };
    var noteMap = {
      pantura: '"kopi hitamnya, mas. tadi pas parkir, pintu belakang kayaknya kebuka sendiri ya? karpetnya basah bekas tapak kaki."',
      bersih:  '"dari batang ya, mas? untung tadi di pohon beringin mas bunyiin klakson. kalau nggak, biasanya ada yang ikut duduk sampai sini."',
      senyap:  '"mobilnya masih mulus banget habis lewat jalur lama jam segini. istirahat dulu, mas — kabut di belakang tadi gelap sekali."',
      kliwon:  '"lho, mas baru turun dari alas roban? jalur lama itu ditutup sejak jam dua belas malam tadi..."'
    };

    document.title = 'KELUAR ALAS ROBAN — ' + titleMap[primaryEnding];
    if (dom.victoryKicker) dom.victoryKicker.textContent = 'KM 10.0 \u2014 GERBANG PANTURA BATANG';
    if (dom.victoryTitle) dom.victoryTitle.textContent = titleMap[primaryEnding];
    if (dom.victoryReason) dom.victoryReason.textContent = reasonMap[primaryEnding];
    if (dom.victoryNoteHead) dom.victoryNoteHead.textContent = 'warung kopi pantura \u2022 ' + (primaryEnding === 'kliwon' ? '04:32' : formatRealClock());
    if (dom.victoryNoteBody) dom.victoryNoteBody.textContent = noteMap[primaryEnding];

    if (dom.victoryEndingsBar) {
      dom.victoryEndingsBar.innerHTML = ENDINGS_META.map(function (em) {
        var ok = save.endings.indexOf(em.id) !== -1;
        return '<span class="ending-pill' + (ok ? ' unlocked' : '') + '">' + (ok ? em.label : '???') + '</span>';
      }).join('');
    }

    if (dom.victorySummary) {
      dom.victorySummary.innerHTML =
        '<div class="sum-box"><span class="sum-k">BODI MOBIL</span><span class="sum-v">' + Math.round(state.hull) + '%</span></div>' +
        '<div class="sum-box"><span class="sum-k">NYALI</span><span class="sum-v">' + Math.round(state.sanity) + '%</span></div>' +
        '<div class="sum-box"><span class="sum-k">KLAKSON PERMISI</span><span class="sum-v">' + state.bendsHonored + '/3</span></div>' +
        '<div class="sum-box"><span class="sum-k">SOSOK DIUSIR</span><span class="sum-v">' + state.backseatBanished + 'x</span></div>';
    }
    if (dom.screenVictory) dom.screenVictory.hidden = false;
    renderScene();
  }

  // ==================== UPDATE: IDLE START BACKGROUND ====================
  function updateStartIdle(dt) {
    state.t += dt;
    state.wiperPhase += dt * 1.9;
    state.roadCurve = Math.sin(state.t * 0.28) * 0.25;
    for (var r = 0; r < state.rainDrops.length; r++) {
      var rd = state.rainDrops[r];
      rd.y += rd.spd * dt * 0.65;
      rd.x -= 22 * dt;
      if (rd.y > ROAD_BOTTOM_Y) { rd.y = -8; rd.x = Math.random() * (VW + 28); }
      if (rd.x < -12) rd.x += VW + 28;
    }
  }

  // ==================== UPDATE: PLAYING LOOP ====================
  function updatePlaying(dt) {
    state.t += dt;
    state.elapsed += dt;
    var hard = state.hardMode;
    var progress = clamp(state.km / TARGET_KM, 0, 1);

    // 1. Timers & glare decay
    if (state.bannerTimer > 0) {
      state.bannerTimer -= dt;
      if (state.bannerTimer <= 0) hideCaption();
    }
    if (state.cabinFlash > 0) state.cabinFlash = Math.max(0, state.cabinFlash - dt * 1.5);
    if (state.cabinCooldown > 0) state.cabinCooldown = Math.max(0, state.cabinCooldown - dt);
    if (state.hornFlash > 0) state.hornFlash = Math.max(0, state.hornFlash - dt * 2.2);
    if (state.hornCooldown > 0) state.hornCooldown = Math.max(0, state.hornCooldown - dt);
    if (state.hitFlash > 0) state.hitFlash = Math.max(0, state.hitFlash - dt * 2.2);
    if (state.lightningFlash > 0) state.lightningFlash = Math.max(0, state.lightningFlash - dt * 2.7);
    if (state.darkBlind > 0) state.darkBlind = Math.max(0, state.darkBlind - dt * 0.65);

    // 2. Smooth Rearview Mirror zoom
    var mirrorTarget = state.mirrorHeld ? 1 : 0;
    state.mirrorZoom += (mirrorTarget - state.mirrorZoom) * Math.min(1, dt * 11);

    // 3. Steering (buttons + drag + optional gyro)
    var steerDir = (state.steerRight ? 1 : 0) - (state.steerLeft ? 1 : 0);
    if (!state.stalled) {
      if (gyro && gyro.isEnabled() && steerDir === 0 && !state.dragActive) {
        var gs = gyro.getState();
        if (gs && gs.hasEvent) {
          state.carX = lerp(state.carX, clamp(gs.normX * 1.15, -1.04, 1.04), Math.min(1, dt * 6));
          steerDir = clamp(gs.normX, -1, 1);
        }
      } else {
        var steerSpeed = hard ? 1.86 : 1.72;
        state.carX = clamp(state.carX + steerDir * steerSpeed * dt, -1.04, 1.04);
      }
    }
    var targetWheel = steerDir * 0.68;
    state.steerAngle += (targetWheel - state.steerAngle) * Math.min(1, dt * 9);

    // Muddy road shoulder gravel feedback
    state.shoulderAmt = clamp((Math.abs(state.carX) - 0.86) / 0.18, 0, 1);
    if (state.shoulderAmt > 0.3 && !state.stalled) {
      state.hull = Math.max(1, state.hull - dt * 1.6 * state.shoulderAmt);
    }

    // 4. Speed & KM progression (KM 0 -> 10 in ~190s)
    if (state.stalled) {
      state.speedNorm = Math.max(0, state.speedNorm - dt * 1.65);
    } else {
      var targetSpeedNorm = 1.0 - (1 - state.hull / 100) * 0.14 - state.shoulderAmt * 0.12;
      state.speedNorm += (targetSpeedNorm - state.speedNorm) * Math.min(1, dt * 1.8);
    }
    state.speedKmh = Math.round(state.speedNorm * (hard ? 64 : 59));

    var kmPerSec = (hard ? 0.055 : 0.0525) * state.speedNorm;
    state.km = Math.min(TARGET_KM, state.km + kmPerSec * dt);
    state.roadScroll += state.speedNorm * dt * 2.9;

    // Trigger scripted cursed bends
    if (state.bendIndex < CURSED_BENDS.length && !state.activeBend && !state.stalled) {
      var nextBend = CURSED_BENDS[state.bendIndex];
      if (state.km >= nextBend.km - 0.14) {
        state.bendIndex += 1;
        spawnCursedBend(nextBend);
      }
    }

    // Integer KM milestones
    var wholeKm = Math.floor(state.km);
    if (wholeKm > state.lastMilestoneKm && wholeKm < TARGET_KM) {
      state.lastMilestoneKm = wholeKm;
      document.title = 'KM ' + wholeKm + '.0 — ALAS ROBAN 01:00';
      if (wholeKm === 3) {
        if (Audio) Audio.playRoadsideGamelan(-1);
        showCaption('km 03. kabut turun ke aspal. gamelan terdengar tipis dari balik jati.', '', 3.6);
      } else if (wholeKm === 6) {
        if (Audio) Audio.playRoadsideGamelan(1);
        showCaption('km 06. hujan makin deras. wiper hampir tak sanggup menyapu.', '', 3.6);
      } else if (wholeKm === 9) {
        if (Audio) Audio.playRoadsideGamelan(-1);
        showCaption('km 09. cahaya oranye pantura mulai tampak di ujung kabut.', 'safe', 3.8);
      }
    }

    if (state.km >= TARGET_KM) {
      triggerVictory();
      return;
    }

    // Dynamic road curve
    state.curveTimer -= dt;
    if (state.curveTimer <= 0) {
      state.curveTimer = 3.8 + Math.random() * 4.4;
      var maxC = 0.56 + progress * 0.44;
      state.roadCurveTarget = (Math.random() * 2 - 1) * maxC;
    }
    state.roadCurve += (state.roadCurveTarget - state.roadCurve) * Math.min(1, dt * 0.85);

    // 5. Windshield wipers + stick-slip swish
    if (!state.stalled) {
      var wiperRate = 2.5 + progress * 0.72;
      state.wiperPhase += dt * wiperRate;
      var dirNow = Math.cos(state.wiperPhase) >= 0 ? 1 : -1;
      if (dirNow !== state.lastWiperDir) {
        state.lastWiperDir = dirNow;
        if (Audio) Audio.playWiperSwish(dirNow);
      }
    }

    // 6. Scenery & rain scroll
    for (var s = 0; s < state.scenery.length; s++) {
      var sc = state.scenery[s];
      sc.z -= dt * 0.58 * state.speedNorm;
      if (sc.z <= 0.01) {
        sc.z += 1.0;
        sc.height = 0.78 + Math.random() * 0.56;
        sc.offset = 1.15 + Math.random() * 0.55;
      }
    }
    for (var r = 0; r < state.rainDrops.length; r++) {
      var rd = state.rainDrops[r];
      rd.y += rd.spd * dt * (0.65 + state.speedNorm * 0.55);
      rd.x += (-24 - state.roadCurve * 30) * dt;
      if (rd.y > ROAD_BOTTOM_Y) {
        rd.y = -10;
        rd.x = Math.random() * (VW + 30);
      }
      if (rd.x < -16) rd.x += VW + 30;
    }

    // Update active Cursed Bend (Beringin / Tikungan Maut / Jembatan Tua)
    if (state.activeBend) {
      var ab = state.activeBend;
      ab.z -= dt * 0.16 * Math.max(0.25, state.speedNorm);
      if (ab.z <= 0.04) {
        if (!ab.honored) {
          state.bendsIgnored += 1;
          state.sanity = Math.max(0, state.sanity - (hard ? 16 : 11));
          if (Audio) Audio.playKuntilanakLaugh(ab.side, -0.2);
          triggerShake(false);
          if (!state.backseat.active) {
            spawnBackseatPassenger('kamu lupa klakson di ' + ab.name + '. sesuatu ikut naik ke jok belakang.');
          } else {
            showCaption('kamu melewati ' + ab.name + ' tanpa klakson. dingin menusuk kabin.', 'danger', 3.4);
          }
          if (state.sanity <= 0) {
            triggerGameOver(
              'backseat',
              'MELANGGAR TATA KRAMA JALUR',
              'di km ' + state.km.toFixed(1) + ' tepat setelah ' + ab.name + ', kemudi terasa berat ditarik dari belakang.',
              'bunyikan klakson saat melewati pohon beringin, tikungan maut, dan jembatan tua.',
              ab.ghost
            );
            return;
          }
        }
        if (dom.edgeTop && !state.backseat.active) {
          dom.edgeTop.classList.remove('pulse', 'amber');
        }
        state.activeBend = null;
        syncSystemButtonsUI();
      }
    }

    // 7. Obstacles (Potholes & Fallen Teak Logs)
    if (!state.stalled && !state.crosser.active && !state.truck.active) {
      state.nextObstacleTimer -= dt;
      if (state.nextObstacleTimer <= 0 && state.km < 9.7) {
        spawnObstacle();
        var baseGap = hard ? 1.85 : 2.38;
        state.nextObstacleTimer = Math.max(1.08, baseGap - progress * 0.6) + Math.random() * 0.72;
      }
    }

    var obsSpeed = (hard ? 0.46 : 0.39) * (1 + progress * 0.22) * state.speedNorm;
    for (var i = state.obstacles.length - 1; i >= 0; i--) {
      var ob = state.obstacles[i];
      ob.z -= dt * obsSpeed;
      if (!ob.hit && ob.z <= 0.11 && ob.z >= 0.01) {
        if (Math.abs(state.carX - ob.laneX) < 0.42) {
          ob.hit = true;
          state.hazardsHit += 1;
          var dmg = ob.kind === 'log' ? (hard ? 26 : 20) : (hard ? 20 : 15);
          state.hull = Math.max(0, state.hull - dmg);
          state.speedNorm = Math.max(0.32, state.speedNorm - 0.42);
          state.hitFlash = 1.0;
          if (Audio) Audio.playPotholeHit(ob.kind === 'log');
          triggerShake(true);
          showCaption(
            ob.kind === 'log' ? 'brak. menabrak batang jati tumbang di tengah lajur.' : 'dug. roda menghantam lubang banjir alas roban.',
            'danger', 2.0
          );
          if (state.hull <= 0) {
            triggerGameOver(
              'crash',
              'TERPEROSOK KE JURANG',
              'ban pecah dan as roda patah di km ' + state.km.toFixed(1) + '. pagi harinya warga hanya menemukan mobil terbalik dengan wiper masih bergerak.',
              'nyalakan lampu jauh untuk melihat lubang lebih dini, lalu matikan saat penyeberang melintas.',
              'pocong'
            );
            return;
          }
        }
      }
      if (ob.z <= -0.05) {
        if (!ob.hit) state.hazardsDodged += 1;
        state.obstacles.splice(i, 1);
      }
    }

    // 8. Roadside Ghosts
    if (!state.stalled) {
      state.nextRoadsideGhostTimer -= dt;
      if (state.nextRoadsideGhostTimer <= 0 && state.km > 0.7 && state.km < 9.5) {
        spawnRoadsideGhost();
        state.nextRoadsideGhostTimer = (hard ? 8.5 : 11.5) + Math.random() * 8.0;
      }
    }
    for (var g = state.roadsideGhosts.length - 1; g >= 0; g--) {
      var rg = state.roadsideGhosts[g];
      rg.z -= dt * 0.42 * state.speedNorm;
      if (!rg.chimePlayed && rg.z < 0.62) {
        rg.chimePlayed = true;
        if (Audio) Audio.playRoadsideGamelan(rg.side);
        flashEdge(rg.side);
      }
      if (rg.z <= 0.02) {
        state.roadsideGhosts.splice(g, 1);
      }
    }

    // 9. Phantom Oncoming Truck
    if (!state.stalled && !state.truck.active && !state.crosser.active && !state.activeBend) {
      state.nextTruckTimer -= dt;
      if (state.nextTruckTimer <= 0 && state.km > 3.2 && state.km < 8.8) {
        spawnPhantomTruck();
        state.nextTruckTimer = (hard ? 32 : 46) + Math.random() * 14;
      }
    } else if (state.truck.active) {
      var trk = state.truck;
      trk.z -= dt * (hard ? 0.42 : 0.35) * Math.max(0.5, state.speedNorm);
      if (!trk.hornPlayed && trk.z < 0.72) {
        trk.hornPlayed = true;
        if (Audio) Audio.playPhantomTruckHorn(trk.laneX);
      }
      if (!trk.hit && trk.z <= 0.14 && trk.z >= 0.02) {
        var sameLane = Math.abs(state.carX - trk.laneX) < 0.46;
        if (sameLane || state.highBeam) {
          trk.hit = true;
          var tDmg = sameLane ? (hard ? 34 : 26) : 10;
          var tSan = sameLane ? 18 : 14;
          state.hull = Math.max(0, state.hull - tDmg);
          state.sanity = Math.max(0, state.sanity - tSan);
          state.hitFlash = 1.0;
          triggerGlare(0.75);
          if (Audio) Audio.playPotholeHit(true);
          triggerShake(true);
          showCaption(
            sameLane ? 'truk hantu menghantam kabin lalu lenyap begitu saja.' : 'lampu jauhmu menyilaukan balik. kemudi oleng.',
            'danger', 3.0
          );
          if (state.hull <= 0 || state.sanity <= 0) {
            triggerGameOver(
              'truck',
              'TRUK TANPA PENGEMUDI',
              'sorot lampu kuning membutakan kaca depan di km ' + state.km.toFixed(1) + '. saat kabut menipis, hanya ada aspal kosong.',
              'pindah dari lajur truk hantu dan matikan lampu jauh sebelum ia melintas.',
              'shadow'
            );
            return;
          }
        }
      }
      if (trk.z <= -0.04) {
        if (!trk.hit) {
          state.trucksDodged += 1;
          showCaption('truk tadi melintas... tapi spion belakang kosong.', '', 2.8);
          setTicker('tidak ada lampu merah truk di spion belakang.', false);
        }
        trk.active = false;
      }
    }

    // 10. Catch-22 #1: Penyeberang Putih + Engine Stall
    if (!state.stalled) {
      if (!state.crosser.active) {
        state.nextCrosserTimer -= dt;
        if (state.nextCrosserTimer <= 0 && state.km > 1.2 && state.km < 9.5 && !state.backseat.active && !state.truck.active) {
          spawnCrosser();
          state.nextCrosserTimer = (hard ? 18 : 24) + Math.random() * 9;
        }
      } else {
        var cr = state.crosser;
        cr.z -= dt * (hard ? 0.24 : 0.20) * Math.max(0.35, state.speedNorm);
        cr.x += cr.dir * dt * (hard ? 0.56 : 0.46);
        if (cr.grace > 0) cr.grace -= dt;

        if (state.highBeam && cr.grace <= 0 && cr.z < 0.78 && cr.z > 0.14 && Math.abs(cr.x) < 0.92) {
          triggerStallByCrosser();
        } else if (cr.z <= 0.08 || Math.abs(cr.x) > 1.45) {
          cr.active = false;
          state.penyeberangPassed += 1;
          state.sanity = clamp(state.sanity + 4, 0, 100);
          showCaption('penyeberang putih berlalu masuk kabut. mesin tetap menyala.', 'safe', 2.4);
          setTicker('selamat melewati penyeberang putih.', false);
        }
      }
    } else {
      state.stallTimer -= dt;
      var stallProg = 1 - clamp(state.stallTimer / state.stallMaxTime, 0, 1);
      state.crosser.z = lerp(0.55, 0.06, stallProg);
      state.crosser.x = lerp(state.crosser.x, 0, dt * 1.4);

      if (state.stallTimer <= 0) {
        triggerGameOver(
          'stall',
          'MESIN TAK MENYALA LAGI',
          'kegelapan menelan kabin di km ' + state.km.toFixed(1) + '. kaca depan retak dari luar saat wajah pucat itu menempel tepat di depanmu.',
          'matikan lampu jauh begitu jangkrik diam. jika mogok, ketuk starter 3x cepat.',
          state.crosser.kind
        );
        return;
      }
    }

    // 11. Catch-22 #2: Backseat Passenger & Rearview Mirror Stare Limit
    if (!state.backseat.active) {
      if (!state.stalled && !state.crosser.active) {
        state.nextBackseatTimer -= dt;
        if (state.nextBackseatTimer <= 0 && state.km > 1.7 && state.km < 9.4) {
          spawnBackseatPassenger();
          state.nextBackseatTimer = (hard ? 17 : 23) + Math.random() * 9;
        }
      }
      if (dom.mirrorAlert) dom.mirrorAlert.hidden = true;
    } else {
      var bs = state.backseat;
      bs.patience -= dt;
      bs.breathTimer -= dt;
      if (bs.breathTimer <= 0) {
        bs.breathTimer = 3.0;
        if (Audio) Audio.playBackseatBreath(0.84 + (1 - bs.patience / bs.maxPatience) * 0.3);
      }

      if (state.mirrorZoom > 0.56) {
        bs.seenInMirror = true;
        bs.stareTime += dt;
        if (dom.mirrorAlert) {
          dom.mirrorAlert.hidden = false;
          var rem = Math.max(0, 2.5 - bs.stareTime);
          dom.mirrorAlert.textContent = bs.stareTime > 1.35
            ? 'jangan tatap — tekan kabin sekarang (' + rem.toFixed(1) + 'd)'
            : 'ada di jok belakang — tekan kabin untuk mengusir';
        }
        if (bs.stareTime >= 1.35 && !bs.groaned) {
          bs.groaned = true;
          if (Audio) Audio.playBackseatGroan();
          triggerShake(false);
        }
        if (bs.stareTime >= 2.5) {
          var shock = hard ? 52 : 38;
          state.sanity = Math.max(0, state.sanity - shock);
          bs.active = false;
          bs.stareTime = 0;
          bs.seenInMirror = false;
          if (dom.edgeTop) dom.edgeTop.classList.remove('pulse', 'amber');
          if (dom.mirrorAlert) dom.mirrorAlert.hidden = true;
          if (Audio) Audio.playScare();
          triggerShake(true);
          triggerGlare(0.68);
          showCaption('kamu menatapnya terlalu lama. ia menerjang ke spion tengah.', 'danger', 3.2);
          if (state.sanity <= 0) {
            triggerGameOver(
              'backseat',
              'PENUMPANG GELAP',
              'tatapanmu terkunci di spion tengah di km ' + state.km.toFixed(1) + '. dua tangan dingin menutup matamu dari jok belakang.',
              'tahan spion sebentar saja lalu langsung tekan kabin sebelum 2,5 detik.',
              bs.kind
            );
            return;
          }
          syncSystemButtonsUI();
        }
      } else {
        bs.stareTime = Math.max(0, bs.stareTime - dt * 1.5);
        if (dom.mirrorAlert) dom.mirrorAlert.hidden = true;
      }

      if (bs.active && bs.patience <= 0) {
        var drain = hard ? 56 : 44;
        state.sanity = Math.max(0, state.sanity - drain);
        bs.active = false;
        bs.seenInMirror = false;
        if (dom.edgeTop) dom.edgeTop.classList.remove('pulse', 'amber');
        if (dom.mirrorAlert) dom.mirrorAlert.hidden = true;
        if (Audio) Audio.playScare();
        triggerShake(true);
        showCaption('tangan dingin mencengkeram bahumu dari jok belakang.', 'danger', 3.2);
        if (state.sanity <= 0) {
          triggerGameOver(
            'backseat',
            'TIDAK MENYETIR SENDIRIAN',
            'sosok di jok belakang membisikkan namamu di km ' + state.km.toFixed(1) + '. mobil ditemukan menyala di bahu jalan tanpa pengemudi.',
            'begitu napas dingin terdengar, segera tahan spion lalu tekan kabin.',
            bs.kind
          );
          return;
        }
        syncSystemButtonsUI();
      }
    }

    // 12. Opt-in HorrorMic: gasping while threatened spikes panic
    if (mic && mic.isEnabled()) {
      var sample = mic.sample(dt);
      if (dom.hudMicDot) {
        dom.hudMicDot.classList.toggle('hot', sample.level > 0.35 || sample.spiked);
      }
      if (sample.spiked && (state.backseat.active || state.stalled)) {
        state.sanity = Math.max(0, state.sanity - (hard ? 12 : 8));
        if (state.backseat.active) {
          state.backseat.patience = Math.max(1.2, state.backseat.patience - 2.1);
        }
        if (Audio) Audio.playBackseatGroan();
        triggerShake(false);
        showCaption('suaramu terdengar jelas di kabin. sesuatu di belakang menoleh.', 'danger', 2.4);
        if (state.sanity <= 0) {
          triggerGameOver(
            'backseat',
            'TERDENGAR DI KABIN',
            'tarikan napasmu memancing penumpang gelap di km ' + state.km.toFixed(1) + '.',
            'tahan suaramu saat mikrofon kabin aktif.',
            'kuntilanak'
          );
          return;
        }
      }
    }

    // 13. Psychological peripheral fake-outs, side-window peeks, GPS whispers, lightning
    state.falseCueTimer -= dt;
    if (state.falseCueTimer <= 0 && !state.stalled) {
      state.falseCueTimer = (hard ? 11 : 16) + Math.random() * 11;
      if (Audio) Audio.playFalseCue();
    }

    state.nextSidePeekTimer -= dt;
    if (state.nextSidePeekTimer <= 0 && !state.stalled && state.mirrorZoom < 0.25 && state.km > 1.5) {
      state.nextSidePeekTimer = 18 + Math.random() * 16;
      state.sidePeek.active = true;
      state.sidePeek.side = Math.random() < 0.5 ? -1 : 1;
      state.sidePeek.timer = 0.42;
      state.sidePeek.dur = 0.42;
    }
    if (state.sidePeek.active) {
      state.sidePeek.timer -= dt;
      if (state.sidePeek.timer <= 0) state.sidePeek.active = false;
    }

    state.gpsWhisperTimer -= dt;
    if (state.gpsWhisperTimer <= 0 && !state.stalled && !state.backseat.active && !state.crosser.active) {
      state.gpsWhisperTimer = 16 + Math.random() * 12;
      var line = GPS_WHISPERS[Math.floor(Math.random() * GPS_WHISPERS.length)];
      setTicker('gps: ' + line, false);
    }

    state.lightningTimer -= dt;
    if (state.lightningTimer <= 0 && state.km > 1.8) {
      state.lightningTimer = 16 + Math.random() * 17;
      state.lightningFlash = 1.0;
      if (Audio) Audio.playThunder();
      triggerGlare(0.24);
    }

    var tension = computeTension();
    if (Audio) {
      var rainLvl = 0.45 + progress * 0.45;
      Audio.updateDrive(state.speedNorm, rainLvl, tension, state.stalled, state.shoulderAmt);
    }

    updateHudUI();
  }

  function computeTension() {
    var progress = clamp(state.km / TARGET_KM, 0, 1);
    return clamp(
      progress * 0.26 +
      (1 - state.sanity / 100) * 0.42 +
      (state.stalled ? 0.56 : 0) +
      (state.backseat.active ? 0.36 : 0) +
      (state.crosser.active ? 0.30 : 0) +
      (state.truck.active ? 0.32 : 0),
      0, 1
    );
  }

  function updateHudUI() {
    if (dom.hudKm) dom.hudKm.textContent = 'KM ' + state.km.toFixed(1);
    if (dom.kmBar) dom.kmBar.style.width = ((state.km / TARGET_KM) * 100).toFixed(1) + '%';
    if (dom.hudSpeed) dom.hudSpeed.textContent = state.speedKmh + ' km/j';

    var hullInt = Math.round(state.hull);
    if (dom.hullBar) {
      dom.hullBar.style.width = hullInt + '%';
      dom.hullBar.classList.toggle('low', hullInt <= 35);
    }

    var sanInt = Math.round(state.sanity);
    if (dom.sanityBar) {
      dom.sanityBar.style.width = sanInt + '%';
      dom.sanityBar.classList.toggle('low', sanInt <= 35);
    }

    if (dom.hudBeamTag) {
      dom.hudBeamTag.classList.remove('high', 'stalled');
      if (state.stalled) {
        dom.hudBeamTag.classList.add('stalled');
        dom.hudBeamTag.textContent = 'MOGOK';
      } else if (state.highBeam) {
        dom.hudBeamTag.classList.add('high');
        dom.hudBeamTag.textContent = 'JAUH';
      } else {
        dom.hudBeamTag.textContent = 'DEKAT';
      }
    }
  }

  // ==================== PERSPECTIVE PROJECTION ====================
  function projectZ(z) {
    var p = 1 - clamp(z, 0, 1);
    var persp = Math.pow(p, 1.82);
    var y = HORIZON_Y + (ROAD_BOTTOM_Y - HORIZON_Y) * persp;
    var halfW = 10 + 114 * persp;
    var centerX = VW * 0.5 - state.carX * 64 * persp + state.roadCurve * (1 - persp) * (1 - persp) * 44;
    return { y: y, halfW: halfW, cx: centerX, scale: 0.14 + 0.86 * persp, persp: persp };
  }

  function drawEntityPortrait(gctx, kind, cx, bottomY, scale, alpha, t, twitchBoost) {
    var set = portraits[kind] || portraits.kuntilanak;
    if (!set) return;
    var f = Math.floor(t * 6) % 2;
    var img = set[f];
    var dw = img.width * scale;
    var dh = img.height * scale;
    var jx = twitchBoost ? (Math.random() - 0.5) * twitchBoost : 0;
    var jy = twitchBoost ? (Math.random() - 0.5) * twitchBoost * 0.6 : 0;

    gctx.save();
    gctx.globalAlpha = clamp(alpha, 0, 1);
    gctx.drawImage(img, (cx - dw * 0.5 + jx) | 0, (bottomY - dh + jy) | 0, dw | 0, dh | 0);
    gctx.restore();
  }

  // ==================== RENDER PIPELINE (240x380 + BAYER NIGHT PASS) ====================
  function renderScene() {
    if (!ctx || !sctx) return;
    var t = state.t;

    // Lunging 3-frame jumpscare takes over full frame directly!
    if (state.mode === 'scare') {
      var prog = clamp(state.scareTimer / state.scareDuration, 0, 1);
      var arch = (state.pendingOver && state.pendingOver.ghostKind) || 'kuntilanak';
      if (Art && Art.drawLungingScare) {
        Art.drawLungingScare(ctx, VW, VH, arch, prog);
      } else {
        ctx.fillStyle = '#120305';
        ctx.fillRect(0, 0, VW, VH);
      }
      return;
    }

    var progress = clamp(state.km / TARGET_KM, 0, 1);
    var tension = state.mode === 'start' ? 0.15 : computeTension();
    var hazardPulse = state.stalled ? (Math.sin(t * 10) > 0 ? 1 : 0.12) : 0;
    var beamReach = state.stalled ? (0.24 + hazardPulse * 0.14) : (state.highBeam ? 0.98 : 0.62);

    sctx.save();
    var bumpY = (state.stalled || state.mode === 'start')
      ? Math.sin(t * 14) * 0.25
      : Math.sin(t * 26) * (0.55 + state.shoulderAmt * 1.4) * state.speedNorm;
    sctx.translate(0, bumpY);

    // 1. NIGHT SKY & MISTY TEAK HORIZON
    var skyG = sctx.createLinearGradient(0, 0, 0, HORIZON_Y + 10);
    if (state.lightningFlash > 0.12) {
      skyG.addColorStop(0, '#5a6d74');
      skyG.addColorStop(1, '#2c3d3a');
    } else {
      skyG.addColorStop(0, '#070c0a');
      skyG.addColorStop(0.6, '#14201c');
      skyG.addColorStop(1, progress > 0.92 ? '#5c3c18' : '#24342d');
    }
    sctx.fillStyle = skyG;
    sctx.fillRect(0, 0, VW, HORIZON_Y + 14);

    // Distant orange Pantura streetlamps glowing at KM >= 9.0
    if (progress > 0.90) {
      var exitGlow = clamp((progress - 0.90) / 0.10, 0, 1);
      var vp = projectZ(1.0);
      var exG = sctx.createRadialGradient(vp.cx, HORIZON_Y - 2, 3, vp.cx, HORIZON_Y, 68 * exitGlow + 14);
      exG.addColorStop(0, 'rgba(255, 198, 102, ' + (0.85 * exitGlow).toFixed(2) + ')');
      exG.addColorStop(0.5, 'rgba(225, 134, 48, ' + (0.42 * exitGlow).toFixed(2) + ')');
      exG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sctx.fillStyle = exG;
      sctx.fillRect(0, 50, VW, 120);
    }

    // Jagged teak-forest skyline silhouette
    sctx.fillStyle = state.lightningFlash > 0.25 ? '#202e29' : '#09100c';
    sctx.beginPath();
    sctx.moveTo(0, HORIZON_Y + 2);
    for (var tx = 0; tx <= VW; tx += 8) {
      var hTree = 14 + Math.abs(Math.sin(tx * 0.16 + state.roadCurve * 1.5)) * 22 + ((tx % 16 === 0) ? 7 : 0);
      sctx.lineTo(tx, HORIZON_Y - hTree);
    }
    sctx.lineTo(VW, HORIZON_Y + 2);
    sctx.closePath();
    sctx.fill();

    // 2. WET FOREST GROUND & CURVING PANTURA ASPHALT
    sctx.fillStyle = '#0c130f';
    sctx.fillRect(0, HORIZON_Y, VW, ROAD_BOTTOM_Y - HORIZON_Y + 8);

    var SEGMENTS = 22;
    for (var seg = SEGMENTS; seg >= 1; seg--) {
      var zFar = seg / SEGMENTS;
      var zNear = (seg - 1) / SEGMENTS;
      var pFar = projectZ(zFar);
      var pNear = projectZ(zNear);

      var lightAmt = clamp(1 - (zFar / Math.max(0.22, beamReach)), 0, 1);
      if (state.lightningFlash > 0.2) lightAmt = Math.max(lightAmt, state.lightningFlash * 0.75);

      var baseShade = 22 + lightAmt * (state.highBeam ? 56 : 48);
      // Wet puddle reflection streaks
      var puddle = Math.sin(zFar * 22 + state.roadScroll * 2.4) > 0.58 ? 9 : 0;
      var rC = clamp(Math.round(baseShade + puddle + (state.stalled ? hazardPulse * 42 : 0)), 0, 255);
      var gC = clamp(Math.round(baseShade * 1.02 + puddle + (state.stalled ? hazardPulse * 18 : 0)), 0, 255);
      var bC = clamp(Math.round(baseShade * (state.highBeam ? 1.08 : 0.92) + puddle), 0, 255);

      sctx.fillStyle = 'rgb(' + rC + ',' + gC + ',' + bC + ')';
      sctx.beginPath();
      sctx.moveTo(pFar.cx - pFar.halfW, pFar.y);
      sctx.lineTo(pFar.cx + pFar.halfW, pFar.y);
      sctx.lineTo(pNear.cx + pNear.halfW, pNear.y + 1);
      sctx.lineTo(pNear.cx - pNear.halfW, pNear.y + 1);
      sctx.closePath();
      sctx.fill();

      // Road edge white shoulder lines
      if (lightAmt > 0.06) {
        sctx.strokeStyle = 'rgba(218, 224, 212, ' + (lightAmt * 0.62).toFixed(2) + ')';
        sctx.lineWidth = Math.max(1, pNear.scale * 2.0);
        sctx.beginPath();
        sctx.moveTo(pFar.cx - pFar.halfW * 0.93, pFar.y);
        sctx.lineTo(pNear.cx - pNear.halfW * 0.93, pNear.y);
        sctx.moveTo(pFar.cx + pFar.halfW * 0.93, pFar.y);
        sctx.lineTo(pNear.cx + pNear.halfW * 0.93, pNear.y);
        sctx.stroke();

        // Pantura yellow dashed lane dividers
        var dashBand = Math.floor(zFar * 7 + state.roadScroll * 1.8);
        if (dashBand % 2 === 0) {
          sctx.strokeStyle = 'rgba(244, 212, 126, ' + (lightAmt * 0.78).toFixed(2) + ')';
          sctx.lineWidth = Math.max(1, pNear.scale * 1.8);
          sctx.beginPath();
          sctx.moveTo(pFar.cx - pFar.halfW * 0.34, pFar.y);
          sctx.lineTo(pNear.cx - pNear.halfW * 0.34, pNear.y);
          sctx.moveTo(pFar.cx + pFar.halfW * 0.34, pFar.y);
          sctx.lineTo(pNear.cx + pNear.halfW * 0.34, pNear.y);
          sctx.stroke();
        }
      }
    }

    // 3. SILHOUETTED TEAK TREES & KM MARKERS
    var sortedScenery = state.scenery.slice().sort(function (a, b) { return b.z - a.z; });
    for (var si = 0; si < sortedScenery.length; si++) {
      var tr = sortedScenery[si];
      var pt = projectZ(tr.z);
      var txPos = pt.cx + tr.side * pt.halfW * tr.offset;
      var trunkH = 74 * pt.scale * tr.height;
      var trunkW = Math.max(2, 8.5 * pt.scale);

      sctx.fillStyle = '#0c120e';
      sctx.fillRect((txPos - trunkW * 0.5) | 0, (pt.y - trunkH) | 0, trunkW | 0, (trunkH + 4) | 0);
      // Canopy
      sctx.beginPath();
      sctx.moveTo(txPos, pt.y - trunkH - 26 * pt.scale);
      sctx.lineTo(txPos - 20 * pt.scale, pt.y - trunkH * 0.42);
      sctx.lineTo(txPos + 20 * pt.scale, pt.y - trunkH * 0.42);
      sctx.closePath();
      sctx.fill();

      // Headlight edge rim on teak trunk
      var hl = clamp(1 - tr.z / Math.max(0.22, beamReach), 0, 1);
      if (hl > 0.16 && !state.stalled) {
        sctx.fillStyle = 'rgba(225, 206, 152, ' + (hl * 0.42).toFixed(2) + ')';
        sctx.fillRect((txPos - tr.side * trunkW * 0.5) | 0, (pt.y - trunkH * 0.7) | 0, Math.max(1, (trunkW * 0.3) | 0), (trunkH * 0.7) | 0);
      }
    }

    // Cursed Bend Monument (Pohon Beringin / Weathered AWAS Sign / Jembatan Posts)
    if (state.activeBend) {
      drawCursedBendProp(state.activeBend, t);
    }

    // Roadside Concrete KM Post every 0.5 KM
    var kmFrac = (state.km * 2) % 1;
    var postZ = 1 - kmFrac;
    if (postZ > 0.05 && postZ < 0.90 && state.mode !== 'start') {
      var pp = projectZ(postZ);
      var pxPost = pp.cx + pp.halfW * 1.07;
      var ph = 20 * pp.scale;
      var pw = 9 * pp.scale;
      sctx.fillStyle = '#c8cec2';
      sctx.fillRect((pxPost - pw * 0.5) | 0, (pp.y - ph) | 0, pw | 0, ph | 0);
      sctx.fillStyle = '#b82c32';
      sctx.fillRect((pxPost - pw * 0.5) | 0, (pp.y - ph) | 0, pw | 0, Math.max(2, (ph * 0.32) | 0));
    }

    // 4. ROAD HAZARDS (Flooded Potholes & Fallen Wet Teak Logs)
    var sortedObs = state.obstacles.slice().sort(function (a, b) { return b.z - a.z; });
    for (var oi = 0; oi < sortedObs.length; oi++) {
      var ob = sortedObs[oi];
      var po = projectZ(ob.z);
      var ox = po.cx + ob.laneX * po.halfW * 0.86;
      var vis = state.stalled
        ? clamp(1 - ob.z / 0.30, 0, 0.45)
        : (state.highBeam
          ? clamp((0.98 - ob.z) * 2.2, 0.22, 1)
          : clamp((0.68 - ob.z) * 2.6, 0, 1));
      if (state.lightningFlash > 0.3) vis = Math.max(vis, 0.65);
      if (vis <= 0.04) continue;

      sctx.save();
      sctx.globalAlpha = vis;
      if (ob.kind === 'pothole') {
        var rx = 19 * po.scale;
        var ry = 7 * po.scale;
        sctx.fillStyle = '#9b9684';
        sctx.beginPath();
        sctx.ellipse(ox, po.y, rx * 1.15, ry * 1.24, 0, 0, Math.PI * 2);
        sctx.fill();
        sctx.fillStyle = '#080b0c';
        sctx.beginPath();
        sctx.ellipse(ox, po.y + 1, rx, ry, 0, 0, Math.PI * 2);
        sctx.fill();
        sctx.strokeStyle = 'rgba(210, 232, 236, 0.65)';
        sctx.lineWidth = Math.max(1, po.scale * 1.2);
        sctx.beginPath();
        sctx.ellipse(ox - rx * 0.12, po.y - ry * 0.14, rx * 0.46, ry * 0.32, 0, 0, Math.PI);
        sctx.stroke();
      } else {
        var lw = 42 * po.scale;
        var lh = 11 * po.scale;
        // Grounding drop shadow under fallen teak log
        sctx.fillStyle = 'rgba(2, 4, 3, 0.72)';
        sctx.beginPath();
        sctx.ellipse(ox, po.y + 1, lw * 0.56, Math.max(2, lh * 0.36), 0, 0, Math.PI * 2);
        sctx.fill();
        sctx.fillStyle = '#4a3522';
        sctx.fillRect((ox - lw * 0.5) | 0, (po.y - lh) | 0, lw | 0, lh | 0);
        sctx.fillStyle = '#b4946c';
        sctx.fillRect((ox - lw * 0.46) | 0, (po.y - lh + 1) | 0, (lw * 0.92) | 0, Math.max(1, (lh * 0.26) | 0));
        sctx.fillStyle = '#1d140c';
        sctx.fillRect((ox - lw * 0.16) | 0, (po.y - lh * 0.55) | 0, (lw * 0.30) | 0, Math.max(1, (lh * 0.22) | 0));
      }
      sctx.restore();
    }

    // 5. ROADSIDE APPARITIONS (2-Frame 6 FPS Chiaroscuro Portraits!)
    for (var gi = 0; gi < state.roadsideGhosts.length; gi++) {
      var gh = state.roadsideGhosts[gi];
      var pg = projectZ(gh.z);
      var gx = pg.cx + gh.side * pg.halfW * 1.12;
      var gVis = clamp(1 - gh.z / (state.highBeam ? 0.98 : 0.76), 0.14, 0.96);
      // Ground contact shadow
      sctx.fillStyle = 'rgba(2, 4, 3, ' + (gVis * 0.55).toFixed(2) + ')';
      sctx.beginPath();
      sctx.ellipse(gx, pg.y + 3 * pg.scale, 14 * pg.scale, 4 * pg.scale, 0, 0, Math.PI * 2);
      sctx.fill();
      drawEntityPortrait(sctx, gh.kind, gx, pg.y + 4 * pg.scale, pg.scale * 0.72, gVis, t, 0.8);
    }

    // 6. PHANTOM ONCOMING TRUCK HEADLIGHTS
    var truckEmissive = null;
    if (state.truck.active) {
      var trk = state.truck;
      var pk = projectZ(trk.z);
      var txp = pk.cx + trk.laneX * pk.halfW * 0.84;
      var tw = 46 * pk.scale;
      var th = 54 * pk.scale;
      // Dark truck cab silhouette
      sctx.fillStyle = '#0a0d0b';
      sctx.fillRect((txp - tw * 0.5) | 0, (pk.y - th) | 0, tw | 0, th | 0);
      // Blinding twin yellow headlights
      var hlRad = Math.max(2.5, 6.5 * pk.scale);
      var hlY = pk.y - th * 0.26;
      var hlSep = tw * 0.34;
      sctx.fillStyle = '#fff5cc';
      sctx.beginPath();
      sctx.arc(txp - hlSep, hlY, hlRad, 0, Math.PI * 2);
      sctx.arc(txp + hlSep, hlY, hlRad, 0, Math.PI * 2);
      sctx.fill();
      var glG = sctx.createRadialGradient(txp, hlY, hlRad, txp, hlY, tw * 1.25);
      glG.addColorStop(0, 'rgba(255, 224, 130, 0.65)');
      glG.addColorStop(1, 'rgba(255, 196, 80, 0)');
      sctx.fillStyle = glG;
      sctx.beginPath();
      sctx.arc(txp, hlY, tw * 1.25, 0, Math.PI * 2);
      sctx.fill();
      truckEmissive = {
        x: Math.max(0, (txp - tw) | 0),
        y: Math.max(0, (hlY - tw * 0.6) | 0),
        w: (tw * 2) | 0,
        h: (tw * 1.2) | 0,
        boost: 1.2
      };
    }

    // 7. SIGNATURE CATCH-22 #1: PENYEBERANG PUTIH
    if (state.crosser.active) {
      var cr = state.crosser;
      var pc = projectZ(cr.z);
      var cxPos = pc.cx + cr.x * pc.halfW * 0.94;
      var cScale = pc.scale * (state.stalled ? 1.22 : 0.84);
      var cVis = state.stalled ? 1.0 : clamp(0.62 + (1 - cr.z) * 0.45, 0.55, 0.98);

      // Soft radial fog halo (no harsh square emissive box!)
      var cHalo = sctx.createRadialGradient(cxPos, pc.y - 34 * cScale, 3, cxPos, pc.y - 34 * cScale, 36 * cScale);
      cHalo.addColorStop(0, state.stalled ? 'rgba(210, 38, 48, 0.42)' : 'rgba(186, 208, 200, 0.28)');
      cHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sctx.fillStyle = cHalo;
      sctx.beginPath();
      sctx.arc(cxPos, pc.y - 34 * cScale, 36 * cScale, 0, Math.PI * 2);
      sctx.fill();

      // Grounding puddle contact shadow beneath Penyeberang Putih
      sctx.fillStyle = 'rgba(2, 4, 3, ' + (cVis * 0.62).toFixed(2) + ')';
      sctx.beginPath();
      sctx.ellipse(cxPos, pc.y + 4 * cScale, 18 * cScale, 5 * cScale, 0, 0, Math.PI * 2);
      sctx.fill();

      drawEntityPortrait(sctx, cr.kind, cxPos, pc.y + 6 * cScale, cScale, cVis, t, state.stalled ? 2.4 : 0.9);
    }

    // 8. ROLLING ALAS ROBAN MIST & VOLUMETRIC FOG MOTES
    var mistDensity = (state.hardMode ? 0.34 : 0.24) + progress * 0.14;
    var mistG = sctx.createLinearGradient(0, HORIZON_Y - 26, 0, HORIZON_Y + 44);
    mistG.addColorStop(0, 'rgba(30, 44, 38, 0)');
    mistG.addColorStop(0.5, 'rgba(54, 72, 64, ' + mistDensity.toFixed(2) + ')');
    mistG.addColorStop(1, 'rgba(18, 28, 24, 0)');
    sctx.fillStyle = mistG;
    sctx.fillRect(0, HORIZON_Y - 26, VW, 70);

    if (Art && fogMotes) {
      Art.updateAndDrawDust(sctx, fogMotes, 0.016, t, VW, ROAD_BOTTOM_Y, 'rgba(196, 206, 198, 0.42)');
    }

    // Rain streaks across windshield
    sctx.strokeStyle = 'rgba(202, 222, 214, 0.34)';
    sctx.lineWidth = 1;
    sctx.beginPath();
    for (var ri = 0; ri < state.rainDrops.length; ri++) {
      var rdp = state.rainDrops[ri];
      sctx.moveTo(rdp.x, rdp.y);
      sctx.lineTo(rdp.x - 2.5, rdp.y + rdp.len);
    }
    sctx.stroke();

    // Sweeping dual windshield wipers
    var sweep = Math.sin(state.wiperPhase);
    var wiperAngle = -Math.PI * 0.5 + sweep * 0.90;
    drawWiper(sctx, 76, ROAD_BOTTOM_Y + 4, 96, wiperAngle);
    drawWiper(sctx, 174, ROAD_BOTTOM_Y + 4, 94, wiperAngle);

    // Psychological peripheral side-window peek outside A-pillar!
    if (state.sidePeek.active && state.mirrorZoom < 0.25) {
      var spAlpha = Math.sin((state.sidePeek.timer / state.sidePeek.dur) * Math.PI) * 0.85;
      var spX = state.sidePeek.side < 0 ? 8 : (VW - 8);
      drawEntityPortrait(sctx, 'shadow', spX, 178, 0.68, spAlpha, t, 1.5);
    }

    // 9. CAR INTERIOR: ROOF, A-PILLARS, HOOD, DASHBOARD & STEERING WHEEL
    drawCarInterior(sctx, t);

    // 10. SPION TENGAH (REARVIEW MIRROR — Normal OR Zoomed Hold!)
    var mirrorBox = drawRearviewMirror(sctx, t);

    // 11. CABIN DOME LIGHT FLASH & IMPACT FLASH
    if (state.cabinFlash > 0.02) {
      var cf = state.cabinFlash;
      var cabG = sctx.createRadialGradient(VW * 0.5, 42, 8, VW * 0.5, VH * 0.42, VW * 0.9);
      cabG.addColorStop(0, 'rgba(255, 226, 152, ' + (cf * 0.72).toFixed(2) + ')');
      cabG.addColorStop(1, 'rgba(255, 192, 92, ' + (cf * 0.22).toFixed(2) + ')');
      sctx.fillStyle = cabG;
      sctx.fillRect(0, 0, VW, VH);
    }
    if (state.hitFlash > 0.02) {
      sctx.fillStyle = 'rgba(200, 22, 32, ' + (state.hitFlash * 0.42).toFixed(2) + ')';
      sctx.fillRect(0, 0, VW, VH);
    }

    sctx.restore();

    // 12. HORROR-ARTISANAL PER-PIXEL NIGHT PASS (Dual-Cone Halogen + Bayer 4x4 + RGB CA)
    if (Art && outImg) {
      var emissive = [
        // Warm vintage amber instrument cluster
        { x: 46, y: ROAD_BOTTOM_Y + 6, w: 148, h: 48, boost: state.stalled ? 0.55 : 0.72 },
        // Rearview mirror glass
        mirrorBox
      ];
      if (truckEmissive) emissive.push(truckEmissive);

      var beamCx = VW * 0.5 - state.carX * 18 + state.roadCurve * 24;
      var beamCy = state.highBeam ? 174 : 206;
      var beamRadius = state.stalled ? (56 + hazardPulse * 24) : (state.highBeam ? 148 : 108);
      var beamPower = state.stalled
        ? (0.28 + hazardPulse * 0.32)
        : (state.highBeam ? 1.24 : 1.14) + state.cabinFlash * 0.40;
      var ambient = state.stalled
        ? 0.14
        : (state.mode === 'start' ? 0.28 : 0.24) + state.cabinFlash * 0.35 + (progress > 0.90 ? (progress - 0.90) * 1.4 : 0);

      var stareRatio = state.backseat.active ? clamp(state.backseat.stareTime / 2.5, 0, 1) : 0;
      var caShift = (state.mode === 'dread' || state.stalled || stareRatio > 0.55 || state.hitFlash > 0.3)
        ? 2
        : ((tension > 0.42 || state.backseat.active || state.crosser.active) ? 1 : 0);

      Art.renderNightPass(sctx, ctx, outImg, {
        mode: state.highBeam ? 'flashlight' : 'candle',
        beamCx: beamCx,
        beamCy: beamCy,
        beamRadius: beamRadius,
        beamPower: beamPower,
        ambient: ambient,
        flash: state.lightningFlash * 0.85,
        darkBlind: state.darkBlind,
        panic: Math.max(tension, stareRatio),
        chromaShift: caShift,
        time: t,
        emissiveBoxes: emissive
      });
    } else {
      ctx.drawImage(sceneCanvas, 0, 0);
    }

    // Crisp diegetic 2005 dashcam corner OSD drawn cleanly after Bayer pass
    if (state.mode === 'playing' || state.mode === 'dread') {
      ctx.save();
      ctx.font = 'bold 7px "Courier New", monospace';
      var blinkRec = (Math.floor(t * 2) % 2 === 0);
      ctx.fillStyle = blinkRec ? 'rgba(218, 52, 58, 0.88)' : 'rgba(130, 32, 36, 0.45)';
      ctx.fillRect(8, 35, 3, 3);
      ctx.fillStyle = 'rgba(214, 212, 202, 0.62)';
      ctx.fillText('REC 01:00', 14, 39);
      ctx.restore();
    }
  }

  function drawCursedBendProp(bend, t) {
    var p = projectZ(bend.z);
    var bx = p.cx + bend.side * p.halfW * 1.08;
    var sc = p.scale;

    if (bend.id === 'beringin') {
      // Sacred giant Pohon Beringin with hanging aerial roots & red kain offering
      var th = 88 * sc;
      var tw = 16 * sc;
      sctx.fillStyle = '#090e0a';
      sctx.fillRect((bx - tw * 0.5) | 0, (p.y - th) | 0, tw | 0, (th + 4) | 0);
      // Wide banyan canopy
      sctx.beginPath();
      sctx.ellipse(bx, p.y - th * 0.88, 34 * sc, 18 * sc, 0, 0, Math.PI * 2);
      sctx.fill();
      // Hanging roots
      sctx.strokeStyle = '#182018';
      sctx.lineWidth = Math.max(1, 1.4 * sc);
      for (var r = -2; r <= 2; r++) {
        sctx.beginPath();
        sctx.moveTo(bx + r * 9 * sc, p.y - th * 0.72);
        sctx.lineTo(bx + r * 10 * sc, p.y - th * 0.16);
        sctx.stroke();
      }
      // Red offering cloth wrapped around trunk
      sctx.fillStyle = '#9c1c22';
      sctx.fillRect((bx - tw * 0.58) | 0, (p.y - th * 0.34) | 0, (tw * 1.16) | 0, Math.max(2, (5 * sc) | 0));
    } else if (bend.id === 'jembatan') {
      // Old stone bridge parapets on both sides of road
      var pw = 10 * sc;
      var ph = 24 * sc;
      sctx.fillStyle = '#6c7066';
      sctx.fillRect((p.cx - p.halfW * 1.05 - pw) | 0, (p.y - ph) | 0, pw | 0, ph | 0);
      sctx.fillRect((p.cx + p.halfW * 1.05) | 0, (p.y - ph) | 0, pw | 0, ph | 0);
      sctx.fillStyle = '#b42b30';
      sctx.fillRect((p.cx - p.halfW * 1.05 - pw) | 0, (p.y - ph) | 0, pw | 0, Math.max(2, (4 * sc) | 0));
      sctx.fillRect((p.cx + p.halfW * 1.05) | 0, (p.y - ph) | 0, pw | 0, Math.max(2, (4 * sc) | 0));
    }

    // Weathered Indonesian roadside yellow/black warning sign
    var sx = p.cx - bend.side * p.halfW * 1.08;
    var sw = 28 * sc;
    var sh = 14 * sc;
    var poleH = 34 * sc;
    sctx.fillStyle = '#3b3e3a';
    sctx.fillRect((sx - 1) | 0, (p.y - poleH) | 0, Math.max(1, (2 * sc) | 0), poleH | 0);
    if (signTex) {
      sctx.drawImage(signTex, (sx - sw * 0.5) | 0, (p.y - poleH - sh) | 0, sw | 0, sh | 0);
    }
    sctx.fillStyle = 'rgba(208, 168, 56, 0.78)';
    sctx.fillRect((sx - sw * 0.44) | 0, (p.y - poleH - sh * 0.88) | 0, (sw * 0.88) | 0, (sh * 0.76) | 0);
    if (sc > 0.45) {
      sctx.fillStyle = '#111';
      sctx.font = 'bold ' + Math.max(5, Math.round(5.5 * sc)) + 'px monospace';
      sctx.textAlign = 'center';
      sctx.fillText(bend.sign, sx, p.y - poleH - sh * 0.35);
      sctx.textAlign = 'left';
    }

    // Guardian apparition standing near the monument until honored!
    if (!bend.honored) {
      drawEntityPortrait(sctx, bend.ghost, bx, p.y + 4 * sc, sc * 0.82, clamp(0.35 + (1 - bend.z) * 0.65, 0.3, 0.95), t, 1.0);
    }
  }

  function drawWiper(gctx, px, py, len, angle) {
    var ex = px + Math.cos(angle) * len;
    var ey = py + Math.sin(angle) * len;
    gctx.save();
    gctx.strokeStyle = '#080b0a';
    gctx.lineWidth = 2.6;
    gctx.lineCap = 'round';
    gctx.beginPath();
    gctx.moveTo(px, py);
    gctx.lineTo(ex, ey);
    gctx.stroke();
    gctx.strokeStyle = 'rgba(165, 180, 174, 0.25)';
    gctx.lineWidth = 1;
    gctx.beginPath();
    gctx.moveTo(px + Math.cos(angle) * (len * 0.25), py + Math.sin(angle) * (len * 0.25));
    gctx.lineTo(ex, ey);
    gctx.stroke();
    gctx.restore();
  }

  function drawCarInterior(gctx, t) {
    // Car hood curve at base of windshield
    var hoodG = gctx.createLinearGradient(0, ROAD_BOTTOM_Y - 10, 0, ROAD_BOTTOM_Y + 8);
    hoodG.addColorStop(0, '#18201c');
    hoodG.addColorStop(1, '#080b0a');
    gctx.fillStyle = hoodG;
    gctx.beginPath();
    gctx.moveTo(10, ROAD_BOTTOM_Y + 4);
    gctx.quadraticCurveTo(VW * 0.5, ROAD_BOTTOM_Y - 10, VW - 10, ROAD_BOTTOM_Y + 4);
    gctx.lineTo(VW, ROAD_BOTTOM_Y + 10);
    gctx.lineTo(0, ROAD_BOTTOM_Y + 10);
    gctx.closePath();
    gctx.fill();

    // Roof liner & A-pillars (leaving thin dark side-window slivers)
    gctx.fillStyle = '#070908';
    gctx.fillRect(0, 0, VW, 26);

    gctx.beginPath();
    gctx.moveTo(12, 24);
    gctx.lineTo(24, 24);
    gctx.lineTo(14, ROAD_BOTTOM_Y + 4);
    gctx.lineTo(4, ROAD_BOTTOM_Y + 4);
    gctx.closePath();
    gctx.fill();

    gctx.beginPath();
    gctx.moveTo(VW - 12, 24);
    gctx.lineTo(VW - 24, 24);
    gctx.lineTo(VW - 14, ROAD_BOTTOM_Y + 4);
    gctx.lineTo(VW - 4, ROAD_BOTTOM_Y + 4);
    gctx.closePath();
    gctx.fill();

    // Dashboard vinyl body (y = 252 .. 380)
    var dashY = ROAD_BOTTOM_Y;
    if (dashTex) {
      gctx.save();
      gctx.globalAlpha = 0.45;
      gctx.drawImage(dashTex, 0, dashY);
      gctx.restore();
    }
    var dashG = gctx.createLinearGradient(0, dashY, 0, VH);
    dashG.addColorStop(0, 'rgba(20, 24, 22, 0.85)');
    dashG.addColorStop(0.28, 'rgba(11, 13, 12, 0.94)');
    dashG.addColorStop(1, 'rgba(4, 5, 5, 1)');
    gctx.fillStyle = dashG;
    gctx.fillRect(0, dashY, VW, VH - dashY);

    // Top vinyl edge sheen
    gctx.strokeStyle = 'rgba(148, 162, 150, 0.24)';
    gctx.lineWidth = 1;
    gctx.beginPath();
    gctx.moveTo(0, dashY + 1);
    gctx.lineTo(VW, dashY + 1);
    gctx.stroke();

    // Vintage 1990s Instrument Cluster (y = 258 .. 308 — visible above control deck!)
    var cx = VW * 0.5;
    gctx.fillStyle = '#070908';
    gctx.fillRect(cx - 72, dashY + 6, 144, 50);
    gctx.strokeStyle = 'rgba(218, 162, 74, 0.34)';
    gctx.lineWidth = 1;
    gctx.strokeRect(cx - 72, dashY + 6, 144, 50);

    // Left Analog Speedometer Dial
    var gx = cx - 38;
    var gy = dashY + 34;
    gctx.strokeStyle = 'rgba(224, 168, 76, 0.52)';
    gctx.lineWidth = 1.5;
    gctx.beginPath();
    gctx.arc(gx, gy, 17, Math.PI * 0.85, Math.PI * 2.15);
    gctx.stroke();

    // Dial ticks
    gctx.fillStyle = 'rgba(232, 190, 110, 0.55)';
    for (var tk = 0; tk <= 5; tk++) {
      var ta = Math.PI * 0.88 + (tk / 5) * Math.PI * 1.24;
      gctx.fillRect((gx + Math.cos(ta) * 14) | 0, (gy + Math.sin(ta) * 14) | 0, 1, 1);
    }

    var needleA = Math.PI * 0.88 + clamp(state.speedKmh / 100, 0, 1) * Math.PI * 1.22;
    gctx.strokeStyle = '#ff5248';
    gctx.lineWidth = 1.5;
    gctx.beginPath();
    gctx.moveTo(gx, gy);
    gctx.lineTo(gx + Math.cos(needleA) * 13, gy + Math.sin(needleA) * 13);
    gctx.stroke();

    // Indicator LEDs: High Beam (blue), Stall (blinking red), Klakson/Bend (amber)
    gctx.fillStyle = (state.highBeam && !state.stalled) ? '#78c0ff' : 'rgba(60, 90, 120, 0.25)';
    gctx.beginPath();
    gctx.arc(cx + 2, dashY + 18, 3.2, 0, Math.PI * 2);
    gctx.fill();

    var stallBlink = state.stalled && (Math.sin(t * 14) > 0);
    gctx.fillStyle = stallBlink ? '#ff3342' : 'rgba(110, 30, 36, 0.24)';
    gctx.beginPath();
    gctx.arc(cx + 16, dashY + 18, 3.2, 0, Math.PI * 2);
    gctx.fill();

    var bendBlink = !!(state.activeBend && !state.activeBend.honored && Math.sin(t * 9) > 0);
    gctx.fillStyle = (bendBlink || state.hornFlash > 0.2) ? '#f0b854' : 'rgba(115, 86, 36, 0.24)';
    gctx.beginPath();
    gctx.arc(cx + 30, dashY + 18, 3.2, 0, Math.PI * 2);
    gctx.fill();

    // Glowing Amber Digital Odometer + Speed (clear of steering rim!)
    gctx.font = 'bold 9px "Courier New", monospace';
    gctx.fillStyle = state.stalled ? '#ff6470' : '#ebba60';
    gctx.fillText('KM ' + state.km.toFixed(1), cx - 2, dashY + 35);
    gctx.font = '7px "Courier New", monospace';
    gctx.fillStyle = '#9aa89e';
    gctx.fillText(state.stalled ? 'MOGOK!' : (state.speedKmh + ' KM/J'), cx - 2, dashY + 46);

    // Steering wheel upper rim arc positioned cleanly BELOW the odometer cluster!
    gctx.save();
    gctx.translate(cx, dashY + 114);
    gctx.rotate(state.steerAngle);
    gctx.strokeStyle = '#1b201d';
    gctx.lineWidth = 9;
    gctx.beginPath();
    gctx.arc(0, 0, 56, Math.PI * 1.15, Math.PI * 1.85);
    gctx.stroke();

    gctx.strokeStyle = 'rgba(182, 194, 186, 0.16)';
    gctx.lineWidth = 1;
    gctx.beginPath();
    gctx.arc(0, 0, 60, Math.PI * 1.18, Math.PI * 1.82);
    gctx.stroke();

    // Top center alignment stripe
    gctx.strokeStyle = '#cf9642';
    gctx.lineWidth = 2;
    gctx.beginPath();
    gctx.moveTo(0, -52);
    gctx.lineTo(0, -60);
    gctx.stroke();
    gctx.restore();
  }

  function drawRearviewMirror(gctx, t) {
    var z = state.mirrorZoom;

    if (z > 0.04) {
      gctx.fillStyle = 'rgba(2, 4, 3, ' + (z * 0.62).toFixed(2) + ')';
      gctx.fillRect(0, 0, VW, ROAD_BOTTOM_Y);
    }

    var mw = lerp(88, 192, z);
    var mh = lerp(24, 92, z);
    var mx = (VW - mw) * 0.5;
    var my = lerp(38, 66, z);

    // Mounting stalk from roof
    if (z < 0.72) {
      gctx.fillStyle = '#0a0d0c';
      gctx.fillRect((VW * 0.5 - 3) | 0, 22, 6, Math.max(4, (my - 20) | 0));
    }

    gctx.save();
    var stareRatio = state.backseat.active ? clamp(state.backseat.stareTime / 2.5, 0, 1) : 0;
    var dangerGlow = state.backseat.active && (z > 0.45 ? stareRatio : 0.35);

    gctx.fillStyle = '#0c100e';
    gctx.strokeStyle = dangerGlow > 0.38
      ? 'rgba(235, 58, 70, ' + clamp(0.5 + dangerGlow * 0.5, 0, 1).toFixed(2) + ')'
      : 'rgba(136, 152, 142, 0.48)';
    gctx.lineWidth = lerp(1.5, 2.5, z);
    gctx.fillRect((mx - 3) | 0, (my - 3) | 0, (mw + 6) | 0, (mh + 6) | 0);
    gctx.strokeRect((mx - 3) | 0, (my - 3) | 0, (mw + 6) | 0, (mh + 6) | 0);

    // Clip mirror glass
    gctx.beginPath();
    gctx.rect(mx, my, mw, mh);
    gctx.clip();

    // Rear cabin dark glass backdrop
    var mirG = gctx.createLinearGradient(0, my, 0, my + mh);
    mirG.addColorStop(0, state.cabinFlash > 0.1 ? '#6e5224' : '#182420');
    mirG.addColorStop(0.55, state.cabinFlash > 0.1 ? '#382a12' : '#0b120f');
    mirG.addColorStop(1, '#040605');
    gctx.fillStyle = mirG;
    gctx.fillRect(mx, my, mw, mh);

    // Rear window silhouette
    gctx.fillStyle = state.lightningFlash > 0.25 ? 'rgba(98, 122, 124, 0.6)' : 'rgba(28, 42, 36, 0.65)';
    gctx.fillRect(mx + mw * 0.10, my + mh * 0.14, mw * 0.80, mh * 0.44);

    // Rear bench headrest silhouettes
    gctx.fillStyle = '#050706';
    gctx.fillRect(mx + mw * 0.12, my + mh * 0.64, mw * 0.24, mh * 0.42);
    gctx.fillRect(mx + mw * 0.64, my + mh * 0.64, mw * 0.24, mh * 0.42);

    // Occasional eerie start-screen mirror flicker (subtle atmosphere!)
    var startTease = (state.mode === 'start' && Math.sin(t * 0.45) > 0.88);

    // Backseat Passenger inside mirror (2-frame 6 FPS anatomical chiaroscuro!)
    if (state.backseat.active || startTease) {
      var kind = state.backseat.active ? state.backseat.kind : 'kuntilanak';
      var gScale = lerp(0.32, 0.96 + stareRatio * 0.34, z);
      var gBottomY = my + mh * lerp(1.16, 1.08 - stareRatio * 0.06, z);
      var gVis = state.backseat.active
        ? (z > 0.18 ? clamp(0.58 + z * 0.42, 0, 1) : 0.48)
        : 0.28;
      drawEntityPortrait(gctx, kind, VW * 0.5, gBottomY, gScale, gVis, t, state.backseat.active ? (0.6 + stareRatio * 2.2) : 0.4);

      // Red stare-limit bar along bottom of zoomed mirror
      if (state.backseat.active && z > 0.5) {
        gctx.fillStyle = 'rgba(245, 44, 58, 0.85)';
        gctx.fillRect(mx, my + mh - 3, mw * stareRatio, 3);
      }
    }

    // Subtle glass diagonal reflection
    gctx.strokeStyle = 'rgba(210, 230, 224, 0.09)';
    gctx.lineWidth = lerp(4, 10, z);
    gctx.beginPath();
    gctx.moveTo(mx + mw * 0.18, my - 6);
    gctx.lineTo(mx + mw * 0.02, my + mh + 6);
    gctx.stroke();

    gctx.restore();

    return {
      x: Math.max(0, (mx - 2) | 0),
      y: Math.max(0, (my - 2) | 0),
      w: (mw + 4) | 0,
      h: (mh + 4) | 0,
      boost: (z > 0.2 || state.backseat.active || state.cabinFlash > 0.1) ? 0.72 : 0.36
    };
  }

  // ==================== MASTER RAF LOOP (RUNS AT 60 FPS) ====================
  function loop(nowMs) {
    var dt = (nowMs - lastFrameMs) * 0.001;
    lastFrameMs = nowMs;
    if (dt < 0) dt = 0;
    if (dt > 0.05) dt = 0.05;

    if (state.mode === 'start') {
      updateStartIdle(dt);
      renderScene();
    } else if (state.mode === 'playing') {
      updatePlaying(dt);
      if (state.mode === 'playing' || state.mode === 'dread') {
        renderScene();
      }
    } else if (state.mode === 'dread') {
      state.t += dt;
      state.dreadTimer -= dt;
      renderScene();
      if (state.dreadTimer <= 0) {
        state.mode = 'scare';
        state.scareTimer = 0;
        if (Audio) {
          Audio.playScare();
          Audio.vibrate([120, 40, 160, 40, 210]);
        }
        triggerShake(true);
      }
    } else if (state.mode === 'scare') {
      state.t += dt;
      state.scareTimer += dt;
      renderScene();
      if (state.scareTimer >= state.scareDuration) {
        finishGameOver();
      }
    }

    rafId = requestAnimationFrame(loop);
  }

  // ==================== CONTROLS & EVENT BINDINGS ====================
  function bindHoldButton(el, onDown, onUp) {
    if (!el) return;
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      onDown();
    });
    var release = function (e) {
      if (e) e.preventDefault();
      onUp();
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', release);
  }

  function syncMuteIcons(isMuted) {
    if (dom.icoSoundOn) dom.icoSoundOn.hidden = !!isMuted;
    if (dom.icoSoundOff) dom.icoSoundOff.hidden = !isMuted;
  }

  function wireEvents() {
    if (dom.btnHardMode) {
      dom.btnHardMode.addEventListener('click', function () {
        state.hardMode = !state.hardMode;
        dom.btnHardMode.setAttribute('aria-pressed', state.hardMode ? 'true' : 'false');
        if (dom.hardModeState) dom.hardModeState.textContent = state.hardMode ? 'Kliwon: Aktif' : 'Kliwon: Mati';
      });
    }

    if (dom.btnMicToggle) {
      dom.btnMicToggle.addEventListener('click', function () {
        if (!mic) return;
        if (mic.isEnabled()) {
          mic.disable();
          dom.btnMicToggle.setAttribute('aria-pressed', 'false');
          if (dom.micToggleLabel) dom.micToggleLabel.textContent = 'Mic: Mati';
        } else {
          if (dom.micToggleLabel) dom.micToggleLabel.textContent = 'Mic: ...';
          mic.enable().then(function (res) {
            if (res && res.ok) {
              dom.btnMicToggle.setAttribute('aria-pressed', 'true');
              if (dom.micToggleLabel) dom.micToggleLabel.textContent = 'Mic: Aktif';
            } else {
              dom.btnMicToggle.setAttribute('aria-pressed', 'false');
              if (dom.micToggleLabel) dom.micToggleLabel.textContent = 'Mic: Gagal';
            }
          });
        }
      });
    }

    if (dom.btnGyroToggle) {
      dom.btnGyroToggle.addEventListener('click', function () {
        if (!gyro) return;
        if (gyro.isEnabled()) {
          gyro.disable();
          dom.btnGyroToggle.setAttribute('aria-pressed', 'false');
          if (dom.gyroToggleLabel) dom.gyroToggleLabel.textContent = 'Gyro: Mati';
        } else {
          gyro.enable().then(function (res) {
            if (res && res.ok) {
              dom.btnGyroToggle.setAttribute('aria-pressed', 'true');
              if (dom.gyroToggleLabel) dom.gyroToggleLabel.textContent = 'Gyro: Aktif';
            } else {
              dom.btnGyroToggle.setAttribute('aria-pressed', 'false');
              if (dom.gyroToggleLabel) dom.gyroToggleLabel.textContent = 'Gyro: N/A';
            }
          });
        }
      });
    }

    if (dom.btnGyroRecenter) {
      dom.btnGyroRecenter.addEventListener('click', function () {
        if (gyro) gyro.recenter();
      });
    }

    if (dom.btnStart) dom.btnStart.addEventListener('click', startGame);
    if (dom.btnRetry) dom.btnRetry.addEventListener('click', startGame);
    if (dom.btnReplay) dom.btnReplay.addEventListener('click', startGame);

    if (dom.btnMute) {
      dom.btnMute.addEventListener('click', function () {
        if (!Audio) return;
        var next = !Audio.isMuted();
        Audio.setMuted(next);
        syncMuteIcons(next);
      });
    }

    if (dom.btnHelp) {
      dom.btnHelp.addEventListener('click', function () {
        if (state.mode === 'playing') pauseGame(true);
        else if (state.mode === 'paused') resumeGame();
      });
    }
    if (dom.btnResume) dom.btnResume.addEventListener('click', resumeGame);
    if (dom.btnQuitStart) dom.btnQuitStart.addEventListener('click', quitToStart);

    // Steering hold buttons with setPointerCapture
    bindHoldButton(
      dom.btnSteerLeft,
      function () { state.steerLeft = true; syncSystemButtonsUI(); },
      function () { state.steerLeft = false; syncSystemButtonsUI(); }
    );
    bindHoldButton(
      dom.btnSteerRight,
      function () { state.steerRight = true; syncSystemButtonsUI(); },
      function () { state.steerRight = false; syncSystemButtonsUI(); }
    );

    // Smooth canvas drag steering
    if (dom.canvas) {
      dom.canvas.addEventListener('pointerdown', function (e) {
        if (state.mode !== 'playing' || state.stalled) return;
        e.preventDefault();
        state.dragActive = true;
        state.dragPointerId = e.pointerId;
        state.dragLastX = e.clientX;
        try { dom.canvas.setPointerCapture(e.pointerId); } catch (err) {}
      });
      dom.canvas.addEventListener('pointermove', function (e) {
        if (!state.dragActive || e.pointerId !== state.dragPointerId || state.mode !== 'playing' || state.stalled) return;
        var dx = e.clientX - state.dragLastX;
        state.dragLastX = e.clientX;
        var rect = dom.canvas.getBoundingClientRect();
        var normDelta = dx / Math.max(120, rect.width * 0.42);
        state.carX = clamp(state.carX + normDelta, -1.04, 1.04);
        state.steerAngle = clamp(normDelta * 8, -0.75, 0.75);
      });
      var endDrag = function (e) {
        if (state.dragActive && (!e || e.pointerId === state.dragPointerId)) {
          state.dragActive = false;
          state.dragPointerId = null;
        }
      };
      dom.canvas.addEventListener('pointerup', endDrag);
      dom.canvas.addEventListener('pointercancel', endDrag);
      dom.canvas.addEventListener('lostpointercapture', endDrag);
    }

    // Instant tactile tap + keyboard/programmatic click parity (zero double-fire)
    function bindTapButton(el, fn) {
      if (!el) return;
      var lastPtrMs = 0;
      el.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        lastPtrMs = performance.now();
        fn();
      });
      el.addEventListener('click', function (e) {
        if (performance.now() - lastPtrMs < 400) return;
        e.preventDefault();
        fn();
      });
    }

    // Car system switches
    bindTapButton(dom.btnHorn, triggerHorn);
    bindTapButton(dom.btnHighbeam, toggleHighBeam);
    bindHoldButton(
      dom.btnMirror,
      function () { setMirrorHeld(true); },
      function () { setMirrorHeld(false); }
    );
    bindTapButton(dom.btnCabinLight, triggerCabinLight);
    bindTapButton(dom.btnStarter, triggerStarterCrank);

    // Release stuck holds if window loses focus
    global.addEventListener('blur', function () {
      state.steerLeft = false;
      state.steerRight = false;
      state.mirrorHeld = false;
      state.dragActive = false;
      state.dragPointerId = null;
      syncSystemButtonsUI();
    });

    // Desktop keyboard support
    global.addEventListener('keydown', function (e) {
      if (state.mode !== 'playing' && state.mode !== 'paused') return;
      var k = e.key.toLowerCase();
      if (k === 'escape' || k === '?') {
        e.preventDefault();
        if (state.mode === 'playing') pauseGame(true);
        else if (state.mode === 'paused') resumeGame();
        return;
      }
      if (state.mode !== 'playing') return;
      if (k === 'a' || k === 'arrowleft') {
        state.steerLeft = true; syncSystemButtonsUI();
      } else if (k === 'd' || k === 'arrowright') {
        state.steerRight = true; syncSystemButtonsUI();
      } else if (k === 'h') {
        if (!e.repeat) triggerHorn();
      } else if (k === 'f') {
        if (!e.repeat) toggleHighBeam();
      } else if (k === 'w' || k === 'arrowup' || k === 'shift') {
        setMirrorHeld(true);
      } else if (k === ' ' || k === 'e') {
        e.preventDefault();
        if (!e.repeat) {
          if (state.stalled) triggerStarterCrank();
          else triggerCabinLight();
        }
      } else if (k === 'm') {
        if (!e.repeat && dom.btnMute) dom.btnMute.click();
      }
    });

    global.addEventListener('keyup', function (e) {
      var k = e.key.toLowerCase();
      if (k === 'a' || k === 'arrowleft') {
        state.steerLeft = false; syncSystemButtonsUI();
      } else if (k === 'd' || k === 'arrowright') {
        state.steerRight = false; syncSystemButtonsUI();
      } else if (k === 'w' || k === 'arrowup' || k === 'shift') {
        setMirrorHeld(false);
      }
    });

    // Meta-horror visibility reaction
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (state.mode === 'playing') {
          pauseGame(true);
          document.title = 'jangan pejamkan mata di alas roban...';
        }
      } else {
        if (state.mode === 'paused') {
          document.title = 'KM ' + state.km.toFixed(1) + ' — ALAS ROBAN 01:00';
          showCaption('kamu sempat memejamkan mata. kabut di depan terasa makin rapat.', 'danger', 3.4);
        }
      }
    });

    // WarungIndie iframe bridge
    if (global.WarungIndieSDK && global.WarungIndieSDK.onParentCommand) {
      global.WarungIndieSDK.onParentCommand('mute', function (isMuted) {
        if (Audio) Audio.setMuted(isMuted);
        syncMuteIcons(isMuted);
      });
      global.WarungIndieSDK.onParentCommand('pause', function (shouldPause) {
        if (shouldPause) {
          if (state.mode === 'playing') pauseGame(true);
          else if (Audio) Audio.setPaused(true);
        } else {
          if (state.mode === 'paused') resumeGame();
          else if (Audio) Audio.setPaused(false);
        }
      });
    }
  }

  // ==================== BOOTSTRAP ====================
  function boot() {
    initArtisanalAssets();
    initScenery();
    updateClockUI();
    updateStartMetaUI();
    wireEvents();

    if (clockInterval) clearInterval(clockInterval);
    clockInterval = setInterval(updateClockUI, 15000);

    if (global.HorrorShare && typeof global.HorrorShare.attachAuto === 'function') {
      global.HorrorShare.attachAuto({
        title: 'ALAS ROBAN 01:00',
        code: 'ARSIP #14',
        ghostKind: 'kuntilanak',
        storageKey: STORAGE_KEY
      });
    }

    // Start live 60 FPS loop immediately so cockpit rains behind Start Veil
    lastFrameMs = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  // Read-only / QA state inspection hook for automated headless testing
  global.__ALAS_ROBAN_QA = {
    getState: function () { return state; },
    stageMirrorEntity: function () {
      if (state.mode !== 'playing') return;
      state.backseat.active = true;
      state.backseat.kind = 'kuntilanak';
      state.backseat.patience = 10;
      state.backseat.stareTime = 0.85;
      state.mirrorHeld = true;
      state.mirrorZoom = 1.0;
      syncSystemButtonsUI();
    },
    stageFogBend: function () {
      if (state.mode !== 'playing') return;
      state.mirrorHeld = false;
      state.mirrorZoom = 0;
      state.backseat.active = false;
      state.km = 2.48;
      state.highBeam = true;
      state.roadCurve = 0.52;
      spawnCursedBend(CURSED_BENDS[0]);
      state.activeBend.z = 0.42;
      state.crosser.active = true;
      state.crosser.z = 0.52;
      state.crosser.x = -0.18;
      state.crosser.kind = 'pocong';
      state.crosser.grace = 2.0;
      syncSystemButtonsUI();
    },
    stageScare: function () {
      if (state.mode !== 'playing') return;
      hideCaption();
      showGameplayChrome(false);
      if (dom.edgeTop) dom.edgeTop.classList.remove('pulse', 'amber');
      if (dom.mirrorAlert) dom.mirrorAlert.hidden = true;
      state.mode = 'scare';
      state.scareTimer = 0.42;
      state.pendingOver = {
        causeKey: 'backseat',
        title: 'PENUMPANG GELAP',
        reason: 'tatapanmu terkunci di spion tengah di km 3.4.',
        tip: 'tahan spion sebentar saja lalu langsung tekan kabin.',
        ghostKind: 'kuntilanak'
      };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
