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
  // The shoulder and the first broken line bound each outer lane at
  // 0.93 and 0.34 road widths. Its centre is 0.635, or 0.72 in car space.
  var ROAD_SCALE = .635 / .72;
  var CAMERA_TRAVEL = ROAD_SCALE * 124;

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
    lanes: $('lane-glass'),
    pin: $('lane-glass').lastElementChild,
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

  var ctx = dom.canvas ? dom.canvas.getContext('2d', {alpha:false}) : null;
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
  if (ctx && window.HorrorArtisanal && window.HorrorArtisanal.fitCamera) {
    window.HorrorArtisanal.fitCamera(sctx, ctx, outImg);
  }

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
    { id: 'senyap',  label: 'III. Tetap di Jalur' },
    { id: 'kliwon',  label: 'IV. Jumat Kliwon' },
    { id:'nota', label:'V. Nota Ayah' }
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
    if (dom.clockChip) dom.clockChip.textContent = 'JAM TANGAN ' + realStr;
    if (dom.liveClockHud) dom.liveClockHud.textContent = realStr;
  }

  function updateStartMetaUI() {
    if (dom.startStats) {
      dom.startStats.textContent =
        'arsip jalur: ' + save.wins + ' lolos \u2022 ' +
        save.endings.length + '/5 akhir \u2022 rekor km ' + save.bestKm.toFixed(1);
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
      msg = 'Jam di dasbor masih 01.00. Dari tadi, jarum detiknya cuma bergerak mundur.';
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
    state.nightmare = !!window.Malam?.nightmare;
    state.plus = !!window.Malam?.plus;
    state.convoy={wave:0,dwell:[0,0,0],total:state.plus?4:3,active:false,done:false,hits:0,clear:0};
    state.memory = { seats:[0,0,0], shifts:0, errors:0, echoes:0, trace:0, last:-1 };
    $('seat-bank').hidden = true;
    state.service = null;
    $('winch').hidden=true;
    state.vehicle = { fuel:state.nightmare ? 53 : hard ? 61 : window.Malam?.easy ? 88 : 70, tire:false, lamp:false,
      stops:[], receipts:[], visitedGhost:false, repairs:0, lastGauge:'' };
    $('garage').hidden = true;
    $('service-stop').hidden = true;
    state.pads={down:false,heat:0,burnt:false,step:0,missed:0,warning:false,ghost:0};
    state.engine = { low:false, temp:72, fog:0, climb:-1, overheated:false, damage:0, cleared:0, lastReadout:'' };
    state.lastMilestoneKm = 0;
    state.carX = 0;
    state.studLane = 1;
    state.steerAngle = 0;
    state.speedKmh = 58;
    state.speedNorm = 1.0;
    state.hull = 100;
    state.sanity = 100;
    state.highBeam = false;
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
    state.axlePhase = 0;state.tirePulse = 0;
    state.lastWiperDir = 1;

    resetDriver();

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
    window.Malam?.begin();
    window.Malam?.voice?.();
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
    updateGearGauge();

    if (Audio) {
      Audio.playStarterCrank(3, true);
      Audio.startDriveLoop();
    }

    showCaption('01.00 WIB. Jarum jam Ayah mundur lagi.', '', 3.6);
    setTicker('geser kaca untuk belok • klakson saat tanda muncul', false);
  }

  function pauseGame(showModal) {
    if (state.mode !== 'playing') return;
    state.mode = 'paused';
    resetDriver();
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
    window.Malam?.end();
    state.service = null;
    $('garage').hidden = true;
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
    state.hornCooldown = (state.activeBend && state.hardMode && !state.activeBend.firstHorn) ? 0.18 : 0.65;
    state.hornFlash = 1.0;

    var bend = state.activeBend;
    var isDouble = !!(bend && !bend.honored && !state.hardMode);
    if (Audio) Audio.playHorn(isDouble);
    if (Audio) Audio.vibrate(isDouble ? [28, 45, 28] : 22);

    if (bend && !bend.honored && bend.z > 0.04) {
      if (state.hardMode && !bend.firstHorn) {
        bend.firstHorn = true;
        showCaption('ada yang membalas dari jurang. klakson sekali lagi!', 'danger', 2.5);
        syncSystemButtonsUI();
        return;
      }
      bend.honored = true;
      state.bendsHonored += 1;
      window.Malam?.reply?.(3,-.18);
      state.sanity = clamp(state.sanity + 6, 0, 100);
      if (dom.edgeTop && !state.backseat.active) {
        dom.edgeTop.classList.remove('pulse', 'amber');
      }
      showCaption('izin lewat di ' + bend.name + '. kabut sedikit membuka.', 'safe', 3.0);
      setTicker({
        beringin: 'dari balik akar, suara kecil menjawab “monggo, pak.”',
        tikungan: 'peta menunjukkan dua kendaraan. keduanya memakai pelatmu.',
        jembatan: 'di seberang jembatan anak itu melambai. bajunya kering.'
      }[bend.id], false);
    } else if (state.truck.active && !state.truck.hit && state.truck.z>.14) {
      var truck=state.truck;
      if(state.highBeam)setTicker('Turunkan lampu dulu. Dia silau.', true);
      else if(!truck.hornPlayed)setTicker('Tunggu klakson dari truk, lalu balas.', false);
      else if(!truck.answered){
        truck.answered=true;
        truck.braking=1.1;
        showCaption('Truk itu mengerem. Keluar dari lajur '+['kiri','tengah','kanan'][truck.laneIdx]+'!', 'safe',1.6);
        setTicker('Jaga lampu dekat sampai truk lewat.',false);
      }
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

  var seatNames = ['kiri','tengah','kanan'];
  // Hold and drag on the physical glass, or tap it with another finger
  // while the mirror button or W is down. A plain glance spends no light.
  var glassGrip=null,glassTap=null;
  function clearGlass(){
    glassGrip=glassTap=null;
    state.glassSeat=-1;
  }
  function mirrorArea(){
    const view=global.AlasRoban3D;
    if(view?.live)return view.mirrorBounds();
    const r=dom.canvas.getBoundingClientRect(),z=state.mirrorZoom;
    const w=lerp(88,192,z)*r.width/VW,h=lerp(24,92,z)*r.height/VH;
    return {x:r.left+r.width*.5,y:r.top+lerp(38,66,z)*r.height/VH+h*.5,w,h:Math.max(40,h)};
  }
  function insideGlass(e,r){
    return !!r&&r.w>0&&Math.abs(e.clientX-r.x)<=r.w*.5&&Math.abs(e.clientY-r.y)<=r.h*.5;
  }
  function glassTarget(e,r){
    const b=state.backseat;
    if(!insideGlass(e,r)||state.mode!=='playing'||state.stalled||state.service||
      !state.mirrorHeld||!b.active||!b.seenInMirror||b.slide>0||state.cabinCooldown>0)return -1;
    return clamp(1+Math.round((e.clientX-r.x)/(.26*r.w)),0,2);
  }

  function shiftPassenger() {
    var b = state.backseat;
    if (!b.active || b.slide > 0 || b.receipt) return;
    // Hide in the least recently searched part of the rear bench.
    var options = [0,1,2].filter(function (i) {return i !== b.seat;});
    var ranks = state.memory.seats;
    if (ranks[options[0]] === ranks[options[1]] && Math.random() < .5) options.reverse();
    b.from = b.seat;
    b.seat = options.sort(function (a,c) {return ranks[a]-ranks[c];})[0];
    b.slide = .48;
    state.glassSeat=-1;glassTap=null;
    b.focus = 0;
    b.seenInMirror = false;
    b.shiftAfter = 1.15;
    state.memory.shifts++;
    b.moves++;
    Audio?.playSeatDrag?.(b.from,b.seat);
  }

  // The first glance pins her to the seat only until you look again.
  // One shared cue drives the lean in the mirror and the lamp selector.
  function aboutToSlip(b){
    return b.active && !b.receipt && !b.moves && b.patience>2 && state.mirrorHeld &&
      b.seenInMirror ? clamp((b.focus-b.shiftAfter+.42)/.42,0,1) : 0;
  }
  function syncSeats() {
    var b = state.backseat;
    var bank = $('seat-bank');
    if (!b.active || state.mode !== 'playing' || state.stalled) {
      if (!bank.hidden) bank.hidden = true;
      return;
    }
    if (bank.hidden) bank.hidden = false;
    var label = b.slide > 0 ? 'Dia pindah. Lihat lagi.' : state.cabinCooldown > 0 ?
      'Lampu mengisi ulang…' : b.seenInMirror ? 'Ketuk wajah di kaca atau pilih lampu jok.' : 'Tahan spion untuk mencari wajah.';
    if(b.receipt && b.seenInMirror && state.cabinCooldown<=0) label='Bon menahannya di jok '+seatNames[b.seat]+'. Sorot sekarang!';
    if(b.slide>0)label='Dia bergeser. Tunggu wajahnya.';
    else if(state.cabinCooldown>0)label='Lampu siap dalam '+(Math.ceil(state.cabinCooldown*10)/10).toFixed(1)+' dtk';
    else if(aboutToSlip(b)>0)label='Mau pindah! Lepas spion, sorot '+seatNames[b.seat]+'.';
    else if(b.seenInMirror && !state.mirrorHeld)label='Jok '+(b.seat+1)+' • '+seatNames[b.seat]+'. Sorot tanpa mengintip lagi.';
    else if(b.locks>1)label='Dua sorotan • '+label;
    if(b.patience<3)label=Math.ceil(Math.max(0,b.patience))+' dtk • '+
      (b.slide>0?'Dia pindah!':state.cabinCooldown>0?'Isi lampu '+(Math.ceil(state.cabinCooldown*10)/10).toFixed(1)+' dtk':
      b.seenInMirror?'Sorot '+seatNames[b.seat]+'!':'Cari di spion!');
    if(state.glassSeat>=0&&state.mirrorHeld&&b.seenInMirror&&b.slide<=0)
      label='Lepas untuk sorot jok '+seatNames[state.glassSeat]+'. Geser keluar untuk batal.';
    if ($('seat-cue').textContent !== label) $('seat-cue').textContent = label;
    var locked = b.slide>0 || state.cabinCooldown>0 || !b.seenInMirror;
    if (b.locked !== locked) {
      b.locked = locked;
      bank.querySelectorAll('button').forEach(function (button) {button.disabled=locked;});
    }
  }

  function setMirrorHeld(held) {
    if(!held)clearGlass();
    if (state.mode !== 'playing') {
      state.mirrorHeld = false;
      syncSystemButtonsUI();
      return;
    }
    var b = state.backseat;
    if (held && !state.mirrorHeld && b.active && b.seenInMirror && b.moves<2 && b.patience>2) shiftPassenger();
    state.mirrorHeld = !!held;
    syncSystemButtonsUI();
  }

  function triggerStarterCrank() {
    if (state.mode !== 'playing' || !state.stalled) return;
    state.crankCount += 1;
    var ignited = state.crankCount >= 3;
    // Each engine cough interrupts the approach. Three distinct cranks
    // still start the engine instantly, even during a recoil.
    state.crankRespite=ignited?0:.34;
    if (Audio) Audio.playStarterCrank(state.crankCount, ignited);
    triggerShake(ignited);

    if (ignited) {
      state.stalled = false;
      state.crankCount = 0;
      state.stallsRecovered += 1;
      window.Malam?.reply?.(2,-.65);
      state.speedNorm = 0.72;
      state.crosser.active = false;
      state.crosser.stalledByMe = false;
      if (dom.btnStarter) dom.btnStarter.hidden = true;
      triggerGlare(0.45);
      showCaption('mesin menyala kembali. injak gas, tinggalkan tempat ini.', 'safe', 2.8);
      setTicker('mesin hidup lagi. jangan sorot penyeberang dengan lampu jauh.', false);
    } else {
      if (dom.starterLabel) {
        dom.starterLabel.textContent = 'STARTER ' + state.crankCount + '/3 • ' + Math.ceil(state.stallTimer) + ' dtk';
      }
      setTicker(state.crankCount===1?'Dia tersentak. Putar kunci dua kali lagi!':'Mesin hampir hidup. Sekali lagi!',true);
    }
    syncSystemButtonsUI();
    updateHudUI();
  }

  function triggerCabinLight(seat) {
    if (state.mode !== 'playing') return;
    if (state.stalled) {
      triggerStarterCrank();
      return;
    }
    if (state.cabinCooldown > 0) return;

    var b = state.backseat;
    if (b.active && seat == null) {
      showCaption('Pilih lampu jok 1, 2 atau 3 sesuai letak wajah di spion.', 'danger', 2);
      return;
    }
    if (seat != null && (!b.active || !b.seenInMirror || b.slide>0)) return;
    state.cabinFlash = 1.0;
    state.cabinCooldown = 1.1;
    if (b.active) {
      state.memory.seats[seat]++;
      state.memory.last = seat;
      if (seat !== b.seat || --b.locks > 0) {
        var wrong = seat !== b.seat;
        if (wrong) {
          state.memory.errors++;
          b.patience = Math.max(.1,b.patience-1.5);
        }
        if (Audio) Audio.playCabinLight(!wrong);
        shiftPassenger();
        showCaption(wrong ? 'Kain jok masih dingin. Kau salah menyorot.' : b.receipt?'Bayangannya lepas. Sorot lagi di jok yang sama!':'Bayangannya lepas. Cari tubuh aslinya!', 'danger', 2);
        syncSeats();
        return;
      }
    }

    if (b.active && b.seenInMirror) {
      state.glassSeat=-1;glassTap=null;
      state.backseat.active = false;
      state.backseat.stareTime = 0;
      state.backseat.seenInMirror = false;
      state.backseatBanished += 1;
      window.Malam?.reply?.(1,(b.seat-1)*.7);
      state.sanity = clamp(state.sanity + 8, 0, 100);
      if (dom.edgeTop) dom.edgeTop.classList.remove('pulse', 'amber');
      if (dom.mirrorAlert) dom.mirrorAlert.hidden = true;
      if (Audio) Audio.playCabinLight(true);
      triggerGlare(0.38);
      showCaption('lampu kabin menyala. kursi belakang kembali kosong.', 'safe', 3.0);
      setTicker('napas dingin di belakang tengkuk menghilang.', false);

    } else {
      if (Audio) Audio.playCabinLight(false);
      triggerGlare(0.58);
      setTicker('kursi belakang kosong. lampu kabin sempat menyilaukan kaca.', false);
    }

    syncSystemButtonsUI();
  }

  function syncSystemButtonsUI() {
    syncSeats();
    var bendCue = !!(state.activeBend && !state.activeBend.honored && !state.stalled);
    if (dom.btnHorn) {
      dom.btnHorn.classList.toggle('active', state.hornFlash > 0.15);
      dom.btnHorn.classList.toggle('cue', bendCue);
    }
    if (dom.hornSub) {
      dom.hornSub.textContent = bendCue ? (state.activeBend.firstHorn ? 'sekali lagi!' : state.hardMode ? 'tekan 2×' : 'bunyikan!') : 'permisi';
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
    showCaption(meta.name + (state.hardMode ? ' • klakson dua kali sebelum lewat.' : ' di depan. bunyikan klakson sebagai tanda permisi.'), '', 4.0);
    setTicker(state.hardMode ? 'tekan klakson dua kali sebelum lewat.' : 'tekan klakson sebelum melewati tanda.', true);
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
    state.crosser.grace = state.hardMode ? 1.35 : window.Malam?.easy ? 2.45 : 1.70;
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
    state.truck.answered=false;
    state.truck.braking=0;
    state.truck.passed = false;
    state.truck.hit = false;

    showCaption('lampu truk besar dari arah berlawanan. menyingkir dari lajurnya.', 'danger', 3.0);
    setTicker('sorot silau di depan — pindah lajur & turunkan lampu jauh.', true);
  }

  function triggerStallByCrosser() {
    state.stalled = true;
    resetDriver();
    state.stallsCount += 1;
    state.highBeam = false;
    state.stallMaxTime = state.hardMode ? 5.2 : 6.6;
    state.stallTimer = state.stallMaxTime;
    state.lastStarterSeconds = 0;
    state.crankCount = 0;
    state.crosser.stalledByMe = true;
    state.crankRespite=0;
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
    var seat = Math.floor(Math.random()*3);
    if (seat===state.memory.last) seat=(seat+1)%3;
    Object.assign(state.backseat,{seat:seat, from:seat, slide:0, focus:0, moves:0, receipt:false,
      locks:state.plus ? 2:1, locked:null, shiftAfter:1.28-.38*(window.Malam?.pressure||0)});
    state.backseat.kind = kinds[Math.floor(Math.random() * kinds.length)];
    // A corpse stays wedged in its seat. A shadow slips away quickly.
    state.backseat.shiftAfter += state.backseat.kind==='corpse' ? .52 : state.backseat.kind==='shadow' ? -.16 : 0;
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
    if (Audio) Audio.playBackseatBreath(0.92,seat);
    triggerShake(false);

    if (forcedReason) {
      showCaption(forcedReason, 'danger', 3.6);
    } else if (!state.firstBackseatTipShown) {
      state.firstBackseatTipShown = true;
      showCaption('Tahan spion. Pilih lampu sesuai letak wajah.', 'danger', 4.2);
    } else {
      showCaption('ada yang ikut duduk di kursi belakang. cek spion tengah.', 'danger', 3.2);
    }
    setTicker('Intip spion. Sorot jok 1, 2 atau 3.', true);
    syncSystemButtonsUI();
  }

  // ==================== LOOP 8: DREAD-BEAT + 3-FRAME JUMPSCARE ====================
  function triggerGameOver(causeKey, title, reason, tip, ghostKind) {
    if (state.mode === 'dread' || state.mode === 'scare' || state.mode === 'gameover' || state.mode === 'victory') return;
    state.mode = 'dread';
    state.dreadTimer = 0.35; // 0.35s vacuum-silence dread-beat!
    state.scareTimer = 0;
    resetDriver();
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
    window.Malam?.end();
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
    if (dom.gameoverReason) {
      dom.gameoverReason.textContent = info.reason;
      if(state.vehicle.aji!==undefined)dom.gameoverReason.textContent+=state.vehicle.aji
        ? ' Mas Aji menelepon derek. “Iya, Pak. Di tikungan yang sama dengan bapaknya.”'
        : ' Dari bawah jok terdengar suara montir itu. “Gantian, Mas. Sekarang kaki siapa yang kejepit?”';
    }
    if (dom.gameoverTip) dom.gameoverTip.textContent = info.tip;
    if (dom.gameoverSummary) {
      dom.gameoverSummary.innerHTML =
        '<div class="sum-box"><span class="sum-k">JARAK</span><span class="sum-v">KM ' + state.km.toFixed(1) + ' / 10</span></div>' +
        '<div class="sum-box"><span class="sum-k">JALUR</span><span class="sum-v">' + (window.Malam?.easy ? 'MUDAH' : state.hardMode ? 'KLIWON' : 'NORMAL') + '</span></div>' +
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
    window.Malam?.end();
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

    if (state.vehicle.receipts.length >= 3 && !state.vehicle.visitedGhost) {
      unlockEnding('nota');
      primaryEnding = 'nota';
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
      nota:'NOTA TERAKHIR AYAH',
      pantura: 'LAMPU PANTURA',
      bersih:  'PENJAGA TATA KRAMA',
      senyap:  'TETAP DI JALUR',
      kliwon:  'SUBUH DI BATANG'
    };
    var reasonMap = {
      nota:'Di depan bengkel pertama di Pantura, Ayah duduk di atas ban bekas. Kemejanya masih basah oleh gerimis malam ia hilang. Di tangannya ada dua gelas kopi.',
      pantura: 'lampu jalan oranye pantura akhirnya memecah kabut hutan jati. kamu menepi di depan warung kopi terang dengan tangan masih gemetar di kemudi.',
      bersih:  'mesin tidak pernah mati sekalipun, dan setiap tikungan keramat kamu hormati dengan klakson. gerbang pantura terbuka tanpa ada yang mengikutimu keluar.',
      senyap:  'tanganmu masih mantap di setir. mesin berdengung pelan. '+(state.backseatBanished ?
        'jok belakang sudah kosong. di kaca, bekas jari muncul satu per satu dari sisi dalam.' :
        'garis kuning di aspal berakhir di gerbang. satu garis lagi terus memanjang di kaca depan, digores kuku dari dalam.'),
      kliwon:  'malam jumat kliwon di alas roban berhasil kamu tembus. saat keluar dari pepohonan jati, jam dasbor mendadak melompat dari 01:00 ke 04:32.'
    };
    var noteMap = {
      nota:'“Sekarang sudah besar, ya. Dulu maunya susu.” Di kursi penumpang terselip nota terakhir, dibayar lunas sebelum kamu lahir.',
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
    if (dom.victoryNoteBody) dom.victoryNoteBody.textContent = noteMap[primaryEnding] +
      (state.engine.damage ? ' Bengkel menemukan ' + state.engine.damage + ' bekas jari hangus di tutup radiator.' :
        ' Tiga tanjakan terlewati tanpa mesin mendidih. Tiga sidik tangan masih membekas di sisi dalam kaca.');

    if(dom.victoryNoteBody && state.pads?.step===3)dom.victoryNoteBody.textContent+=state.pads.missed?
      ' Di kolong mobil ada bekas kuku sepanjang kampas rem.':' Tiga rambu tadi sudah dicabut sejak kecelakaan Ayah.';
    if(dom.victoryNoteBody && state.convoy.done)dom.victoryNoteBody.textContent+=state.vehicle.aji ?
      ' Mas Aji menunjukkan foto bengkel. Aku masih kecil, duduk di bahu Ayah. “Dulu bapakmu juga berhenti buat saya, Mas.”' :
      ' Sopir derek menemukan sepatu Mas Aji. Di dalamnya ada kartu bengkel bertulisan Ayah. “Ji, kalau anakku lewat, tolong temani.”';
    if(dom.victoryNoteBody && state.convoy.done)dom.victoryNoteBody.textContent+=state.convoy.hits ?
      ' Di kaca spion, seorang sopir tanpa wajah masih melambai.' :
      ' Di laci dasbor ada karcis tol. Semua mobil di iringan tadi membayar atas nama Ayah.';
    if (dom.victoryNoteBody && state.memory.shifts) dom.victoryNoteBody.textContent += state.memory.errors ?
      ' Ada bekas kuku di jok yang tadi salah kau sorot.' : ' Tiga sabuk pengaman terkunci sendiri.';
    if(dom.victoryNoteBody && state.vehicle.letter)dom.victoryNoteBody.textContent+=
      ' Waktu jeriken kubalik, ada foto kecil terselip di alasnya. Ayah di angkringan dekat makam. Jam di dinding menunjuk pukul dua.';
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
  var grades = [[.55,1.30],[3.45,4.30],[6.60,7.65]];

  var descents=[1.47,4.44,7.94];
  function pedal(held) {
    if(!state.pads)return;
    state.pads.down=!!held && state.mode==='playing' && !state.stalled && !state.service;
    var button = $('btn-brake');
    if (button.getAttribute('aria-pressed') !== String(state.pads.down))
      button.setAttribute('aria-pressed',String(state.pads.down));
  }
  function updatePads(dt) {
    var p=state.pads;
    if(state.stalled)pedal(false);
    p.ghost=Math.max(0,p.ghost-dt);
    p.heat=clamp(p.heat+dt*(p.down&&!p.burnt?(state.engine.low?9:13):-18),0,100);
    if(p.heat>=100&&!p.burnt) {
      p.burnt=true;
      showCaption('Kampas panas. Rem blong sampai suhu turun. Lepas pedal!','danger',3);
    }
    if(p.burnt&&p.heat<=26&&!p.down){
      p.burnt=false;
      if(p.warning)showCaption('Kampas sudah dingin. Tahan rem lagi sampai rambu lewat.','safe',2);
    }
    var gap=descents[p.step]-state.km;
    p.distance=gap>0 ? gap*1000 : 0;
    if(!p.warning && gap<.13){
      p.warning=true;
      p.limit=state.plus?[35,32,34][p.step]:38;
      showCaption('Turunan licin. Tahan REM sampai rambu lewat • maksimal '+p.limit+' km/jam.','danger',3.8);
    }
    if(p.warning&&gap<=0) {
      p.step++;p.warning=false;
      if(state.speedKmh>p.limit) {
        p.missed++;
        state.hull=Math.max(0,state.hull-13);state.engine.fog=.94;p.ghost=3.6;
        triggerShake(true);
        showCaption('Selip! Sesuatu dari bawah mobil mengembuskan napas ke kaca.','danger',3.1);
        if(!state.hull)return triggerGameOver('crash','PAGAR PEMBATAS','Gerimis turun dari dalam atap. Mobilmu tersangkut di pohon jati.','Tahan rem saat batas laju muncul. Lepas setelah rambu agar kampas dingin.','corpse');
      } else {
        state.sanity=Math.min(100,state.sanity+5);
        showCaption('Lolos turunan. Lepas rem. +5 tenang.','safe',2.2);
      }
    }
    var safe=p.warning&&state.speedKmh<=p.limit&&!p.burnt;
    var cooling=Math.ceil(Math.max(0,p.heat-26)/18);
    var key=[Math.round(p.heat),p.burnt,p.warning,p.down,safe,cooling].join('/');
    if(key===p.last)return;
    p.last=key;
    var b=$('btn-brake');
    b.style.setProperty('--heat',Math.round(p.heat)+'%');
    b.classList.toggle('warning',p.warning||p.burnt);
    b.classList.toggle('safe-limit',safe);
    var status=p.burnt?(p.down?'LEPAS':'Tunggu '+cooling+' dtk'):p.warning?(safe?'JAGA ≤ ':'≤ ')+p.limit:Math.round(p.heat)+'% panas';
    $('pad-temp').textContent=status;
    b.setAttribute('aria-label',p.burnt?(p.down?'Lepas rem':'Dinginkan rem '+cooling+' detik'):p.warning?'Tahan rem sampai rambu, maksimal '+p.limit+' kilometer per jam':'Tahan rem. Kampas '+Math.round(p.heat)+' persen panas');
  }

  function drawDescent(g,t) {
    var p=state.pads;
    if(!p||state.mode!=='playing')return;
    if(p.warning) {
      var progress=clamp(1-(descents[p.step]-state.km)/.13,0,1);
      g.save();g.translate(168+progress*42,127+progress*61);
      g.scale(.6+progress*.8,.6+progress*.8);
      g.fillStyle='#908369';g.fillRect(-2,3,4,42);
      g.fillStyle='#dcbb80';g.strokeStyle='#923a24';g.lineWidth=3;
      g.beginPath();g.arc(0,0,14,0,Math.PI*2);g.fill();g.stroke();
      g.fillStyle='#151611';g.font='bold 13px monospace';g.textAlign='center';g.fillText(p.limit,0,4);g.restore();
      g.save();
      var safe=state.speedKmh<=p.limit&&!p.burnt;
      var cue=p.burnt?(p.down?'LEPAS':'DINGINKAN'):safe?'JAGA':'REM';
      g.fillStyle='#080c10ed';g.fillRect(38,99,164,22);
      g.fillStyle=safe?'#a6dfb0':'#ffb887';g.font='bold 10px monospace';g.textAlign='center';
      g.fillText(cue+' '+state.speedKmh+'/'+p.limit+' • '+Math.ceil(130*(1-progress))+' m',120,111);
      // Remaining distance contracts toward the final reflector at the bend.
      g.fillStyle='#45403b';g.fillRect(44,115,152,3);
      g.fillStyle=safe?'#71bc88':'#ee854e';g.fillRect(44,115,152*(1-progress),3);
      g.fillStyle='#f4d69b';g.fillRect(43,114,2,5);g.restore();
    }
    if(p.ghost>0){
      g.save();g.translate(120,76+Math.sin(t*4)*5);g.rotate(Math.PI);
      drawEntityPortrait(g,'corpse',0,32,1.22,.55*Math.min(1,p.ghost),t,1);
      g.restore();
    }
  }

  function toggleGear() {
    if (state.mode !== 'playing' || state.stalled || state.service) return;
    var e = state.engine;
    e.low = !e.low;
    Audio?.playWorkshop?.('gear',e.low);
    updateGearGauge();
  }

  function updateGearGauge() {
    var e = state.engine;
    var advice = state.stalled ? 'MOGOK' : e.climb >= 0 ? (e.low ? 'MENDAKI' : 'GANTI 2 ↑') :
      (e.low ? 'GANTI D' : e.fog > .1 ? 'KIPAS' : roadTouch.matches ? 'GIGI D/2' : 'GIGI • G');
    if(!state.stalled && state.pads?.warning)advice=e.low?'TAHAN 2':'2 • REM';
    if (e.low && e.fog > .72) advice = 'EMBUN • D';
    var readout = (e.low ? '2' : 'D') + ' ' + Math.round(e.temp) + '°C';
    if (readout + advice === e.lastReadout) return;
    e.lastReadout = readout + advice;
    $('btn-gear').setAttribute('aria-label', 'Ganti gigi. Sekarang ' + readout + ', ' + advice);
    $('gear-mode').textContent = readout;
    $('gear-tip').textContent = advice;
    $('btn-gear').setAttribute('aria-pressed', String(e.low));
    $('btn-gear').classList.toggle('hot', e.temp > 94 || (e.low && e.fog > .72));
  }

  function updateEngine(dt) {
    var e = state.engine;
    var grade = grades.findIndex(function (g) { return state.km >= g[0] && state.km < g[1]; });
    if (grade !== e.climb) {
      if (grade < 0) {
        if (!e.overheated) {
          e.cleared++;
          state.sanity = Math.min(100, state.sanity + 6);
        }
        if (e.low && !state.activeBend) showCaption('puncak. kembali ke D untuk mengusir embun.', 'safe', 3);
      } else {
        e.overheated = false;
        if (!e.low && !state.activeBend) showCaption('tanjakan! ketuk tuas (G) ke gigi 2 sebelum 112°C.', 'danger', 4);
      }
      e.climb = grade;
    }
    var load = state.stalled ? -4 : grade < 0 ? -5 : e.low ? -2.5 : state.hardMode ? 5.7 : 4.7;
    e.temp = clamp(e.temp + dt * load, 72, 112);
    e.fog = clamp(e.fog + dt * (e.low ? .033 : -.16), 0, 1);
    if (!e.overheated && e.temp >= 112) {
      e.overheated = true;
      e.damage++;
      state.hull = Math.max(0, state.hull - 16);
      e.low = true;
      state.nextBackseatTimer = Math.min(state.nextBackseatTimer, 5);
      showCaption('radiator mendidih • bodi −16%. ada yang meniup tengkukmu.', 'danger', 3);
      if (!state.hull) triggerGameOver('radiator','RADIATOR PECAH',
        'uap memenuhi kabin. tangan dari belakang menutup kedua matamu.',
        'pakai gigi 2 saat mendaki. kembali ke D di puncak untuk membersihkan kaca.', 'shadow');
    }
    updateGearGauge();
  }

  var roadside = [
    {km:1.52, name:'Warung Bu Tin', clue:'Di depan warung ada sepatu sopir. Talinya masih bergerak.',
      note:'Nota 01 • Dua kopi, satu dibungkus. Ayah selalu membelikanmu susu, bukan kopi.'},
    {km:4.49, name:'Tambal ban', clue:'Kompresornya hidup sendiri. Jejak oli berhenti di samping pintu belakang.',
      note:'Nota 02 • “Ban pecah di jalur lama. Titip mobil. Saya jalan kaki menjemput anak.”'},
    {km:5.93, name:'Kios solar', clue:'Di kaca etalase, penjaga kios berdiri tepat di belakangmu.',
      note:'Nota 03 • Nomor polisi mobilmu. Tanggalnya persis malam Ayah menghilang.'},
    {km:8.78, name:'Gardu terakhir', clue:'Lampu gardu berkedip. Ada yang mengetuk bagian dalam tangki.',
      note:'Nota 04 • “Kalau dia datang mencari saya, suruh jalan terus. Jangan berhenti lagi.”'}
  ];

  function currentStop() {
    return roadside.find(function (s) {
      return state.km >= s.km && state.km < s.km + .62 && !state.vehicle.stops.includes(s.km);
    });
  }

  function canPark() {
    return !state.stalled && !state.truck.active && !state.crosser.active &&
      !state.backseat.active && !state.activeBend;
  }

  function syncVehicle() {
    var v = state.vehicle;
    if (!v) return;
    var station = currentStop();
    var next = roadside.find(function (s) { return s.km > state.km; });
    var open = !!station && canPark() && !state.service;
    state.nextMarker = station||next||null;
    var key = [Math.ceil(v.fuel),v.lamp,v.tire,station?.km,next?.km,open].join('/');
    if (key === v.lastGauge) return;
    v.lastGauge = key;
    $('fuel-gauge').textContent = 'BBM ' + Math.ceil(v.fuel) + '%';
    $('fuel-gauge').classList.toggle('bad',v.fuel <= 23);
    $('parts-gauge').textContent = (v.tire ? 'BAN BOCOR' : 'BAN ✓') + (v.lamp ? ' • LAMPU ×' : ' • LAMPU ✓');
    $('parts-gauge').classList.toggle('bad',v.tire || v.lamp);
    $('station-distance').textContent = station && !state.service ? open ? 'MAMPIR ↓' : 'BELUM AMAN' :
      next ? 'ISI KM ' + next.km.toFixed(1) : 'PANTURA';
    $('service-stop').hidden = !open;
    if (open) $('service-stop').textContent = 'MAMPIR • ' + station.name + ' [B]';
  }

  function parkCar() {
    var station = currentStop();
    if (state.mode !== 'playing' || state.service || !station || !canPark()) return;
    var seconds = state.nightmare ? 12 : state.hardMode ? 16 : 21;
    state.service = { station:station, time:seconds, limit:seconds, pumps:0, read:false };
    state.vehicle.stops.push(station.km);
    resetDriver();
    state.speedKmh = 0;
    state.speedNorm = 0;
    hideCaption();
    $('garage').hidden = false;
    $('garage-note').textContent = station.clue + ' Pergi sebelum langkah itu sampai.';
    tickGarage(0);
    updateHudUI();
  }

  function leaveStop(caught) {
    var v = state.vehicle;
    state.service = null;
    $('garage').hidden = true;
    state.speedNorm = .48;
    state.engine.temp = 72;
    state.engine.fog = 0;
    if (caught) {
      v.visitedGhost = true;
      state.sanity = Math.max(0,state.sanity - (state.nightmare ? 24 : 14));
      if (state.sanity <= 0) {
        triggerGameOver('warung','KURSI KEDUA',
          'Kau menemukan bekas dudukmu di kursi sebelah. Dari balik kemudi, sosok itu menatapmu.',
          'Di tempat singgah, perhitungkan waktu servis dan segera pergi.', 'corpse');
        return;
      }
      spawnBackseatPassenger('Terlambat. Ada yang masuk. Intip spion dan pilih lampu jok!');
    } else {
      showCaption('Pintu terkunci. Mesin kembali dingin.', 'safe', 2.2);
    }
    updateHudUI();
  }

  function garageJob(job) {
    var s = state.service, v = state.vehicle;
    if (!s || state.mode !== 'playing' || s.wreck) return;
    if (job === 'leave') return leaveStop(false);
    if (job === 'pump' && s.pumps < 2 && v.fuel < 100) {
      s.pumps++;
      Audio?.playWorkshop?.('pump');
      v.fuel = Math.min(100,v.fuel + 20);
      $('garage-note').textContent = s.pumps === 2 ? 'Jeriken kosong. Di dasarnya ada seikat rambut.' : 'Bensin masuk. Masih ada satu jeriken.';
      tickGarage(3);
    } else if (job === 'fix' && (v.lamp || v.tire || state.hull < 100)) {
      v.lamp = v.tire = false;
      v.repairs++;
      Audio?.playWorkshop?.('fix');
      state.hull = Math.min(100,state.hull + 22);
      $('garage-note').textContent = 'Ban dan lampu beres. Bodi pulih 22%. Ada cincin kawin di kolong mesin.';
      tickGarage(4);
    } else if (job === 'log' && !s.read) {
      s.read = true;
      v.receipts.push(s.station.km);
      Audio?.playWorkshop?.('log');
      $('garage-note').textContent = s.station.note;
      tickGarage(2);
    }
  }

  function inspectWreck() {
    var h=state.convoy.memory||1;
    var limit=window.Malam?.cut?state.nightmare?34:56:24;
    state.service={station:{name:'Bangkai pikap'},limit:limit,time:limit,
      wreck:true,stage:window.Malam?.cut?'search':'choice',found:[],level:0,age:0,miss:0,
      learned:h>1||!!window.Malam?.haunted,
      line:window.Malam?.haunted?'Bau arang angkringan. Ada nama Pak Slamet di bungkus nasi. ':
        h>1?'“Mereka tahu lajur yang selalu Mas pilih.” ':
        state.convoy.hits?'Pikap yang menabrakmu tadi terjungkal. ':'Nomor pikap di jurang sama dengan mobil Ayah. '};
    resetDriver();state.speedNorm=0;state.speedKmh=0;
    hideCaption();
    $('garage').hidden=false;$('winch').hidden=false;
    showWinch();tickGarage(0);
  }

  var cardDigits='714',lockKeys=['1','4','7'];
  function showWinch(focusIndex) {
    var s=state.service,box=$('winch-actions'),labels;
    if(s.stage==='search') {
      labels=['Bak pikap','Kabin','Tiang pembatas'];
      $('garage-note').textContent=s.line+' “Saya Aji, montir. Kaki saya kejepit.” Cari pengait, kunci dan tambatan.';
    } else if(s.stage==='pull') {
      labels=['Tarik sekarang','Lepas kabel'];
      $('garage-note').textContent=s.line+' Tarik saat jarum di pita kuning '+s.goal+'–'+(s.goal+24)+'. Kait terkunci '+s.level+'/3.';
    } else if(s.stage==='lock'){
      labels=lockKeys.concat('Kembali');
      $('garage-note').textContent=(s.hint||'Tulisan Ayah. “Ji, baca nomor derek dari kanan ke kiri.”')+
        '  '+(s.entry||'').padEnd(3,'_').split('').join(' ');
    } else {
      var low=state.vehicle.fuel<=12;
      labels=[low?'Derek • BBM kurang':'Derek • −12% BBM','Baca kartu nama','Tinggalkan pikap'];
      if(s.card&&!s.opened)labels.push('Buka boks BBM');
      $('garage-note').textContent=s.line+(s.opened?'':low?(s.card?' Buka boks untuk mengambil bensin.':' Bensin kurang. Periksa kartu Aji.'):
        s.card?' Ada jeriken di boks belakang.':' “Tarik saya, Mas. Bensinnya cukup buat turun gunung?”');
    }
    $('winch').dataset.stage=s.stage;
    $('tow-card').hidden=!s.card;
    $('tow-card').classList.toggle('open',!!s.opened);
    $('winch-gauge').hidden=s.stage!=='pull';
    $('winch-gauge').style.setProperty('--notch',(s.goal||0)+'%');
    box.replaceChildren();
    labels.forEach(function(label,i){
      var b=document.createElement('button');b.type='button';b.dataset.hook=i;
      b.textContent=label;
      b.disabled=(s.stage==='search'&&s.found.includes(i))||(s.stage==='choice'&&i===0&&state.vehicle.fuel<=12);
      b.onclick=function(e){winchAction(s,i,e.detail===0);};
      box.appendChild(b);
    });
    if(focusIndex!=null){
      var next=box.children[focusIndex];
      (next&&!next.disabled?next:box.querySelector('button:enabled'))?.focus({preventScroll:true});
    }
  }

  function winchAction(s,i,keyboard) {
    if(state.service!==s||state.mode!=='playing')return;
    if(s.stage==='search'){
      if(s.found.includes(i))return;
      if(i===1&&!s.found.includes(0))s.line='Kaca kabin macet. Periksa bak dulu.';
      else {
        s.found.push(i);
        s.line=['Kau mengambil pengait dan palu darurat.','Kaca samping pecah. Kau meraih kunci di antara serpihan.','Tali baja melilit tiang pembatas. Ada darah di simpulnya.'][i];
        if(i===1){s.broken=true;if(Audio)Audio.playPotholeHit(false);}
        else Audio?.playWorkshop?.('hook');
        if(s.found.length===3){
          s.stage='pull';s.goal=22+Math.floor(Math.random()*29);s.age=0;
          s.line='Kabel mulai tegang.';
        }
      }
    }else if(s.stage==='pull'){
      if(i===1)return leaveWreck(false);
      if(s.needle<s.goal||s.needle>s.goal+24) {
        s.time-=4;s.miss++;s.line='Baja selip. −4 detik.';
        Audio?.playWorkshop?.('slip');
      }else{
        Audio?.playWorkshop?.('pull',s.level);
        s.level++;s.goal=s.goal<36?54:16;
        s.line=s.learned?'Tangan pucat menyentak kabel. Jarum berbalik arah.':'As roda terangkat.';
        if(s.level===3){s.stage='choice';s.line='Mas Aji merangkak ke pintu. ';}
      }
    }else if(s.stage==='lock'){
      if(i===3){
        s.stage='choice';
        s.line='Kututup lagi gemboknya.';
      }else{
        s.entry+=lockKeys[i];
        Audio?.playWorkshop?.('hook');
        if(s.entry.length===3){
          if(s.entry===cardDigits.split('').reverse().join('')){
            s.stage='choice';s.opened=true;
            var tank=state.vehicle;
            var added=Math.min(28,100-tank.fuel);
            tank.fuel+=added;tank.letter=true;
            s.line='Di jeriken tertulis nama kecilku. “Buat pulang,” kata Aji.'+
              (added>=1?' BBM +'+Math.floor(added)+'%.':' Tangki penuh.');
            Audio?.playWorkshop?.('pump');
            updateHudUI();
          }else{
            s.time-=2;s.entry='';
            s.hint='Gembok macet. −2 dtk. “Mulai dari 4, Mas. Terus mundur.”';
            Audio?.playWorkshop?.('slip');triggerShake(false);
          }
        }
      }
    }else if(i===3 && s.card && !s.opened){
      s.stage='lock';s.entry='';s.hint='';
    }else if(i===1) {
      s.card=true;
      Audio?.playWorkshop?.('log');
      s.line='Di balik kartu Aji ada tulisan Ayah. “Titip anak saya kalau lewat.”';
    }else{
      if(i===0&&state.vehicle.fuel<=12)return;
      return leaveWreck(i===0);
    }
    showWinch(keyboard ? i : null);
    tickGarage(0);
  }

  function leaveWreck(saved) {
    var v=state.vehicle;
    v.aji=saved;
    window.Malam?.fate?.(saved);
    if(saved) {
      v.fuel=Math.max(.1,v.fuel-12);
      v.tire=false;v.lamp=false;
      state.hull=Math.min(100,state.hull+10);
    }else {
      state.nextBackseatTimer=2;
      state.sanity=Math.max(1,state.sanity-7);
    }
    $('winch').hidden=true;
    leaveStop(false);
    showCaption(saved?'“Sudah saya betulkan ban sama lampunya, Mas.”':'Di jok belakang, ada yang memutar kunci pas.',saved?'safe':'danger',3);
  }

  function tickGarage(dt) {
    var s = state.service, v = state.vehicle;
    s.time -= dt;
    if (s.time <= 0) return s.wreck?leaveWreck(false):leaveStop(true);
    if(s.wreck && s.stage==='pull'){
      s.age+=dt;
      var n=(1-Math.cos(s.age*(state.nightmare?2.3:1.68)))*50;
      s.needle=Math.round(s.learned && s.level%2 ? 100-n : n);
      $('winch-pointer').style.left=s.needle+'%';
      $('winch-number').textContent=s.needle;
    }
    var sec = Math.ceil(s.time);
    if (s.sec !== sec) {
      s.sec = sec;
      $('garage-clock').textContent = s.station.name + ' • ' + sec + ' dtk sebelum disusul';
      $('garage-trace').firstElementChild.style.width = sec/s.limit*100 + '%';
      document.querySelector('[data-job=pump]').disabled = s.pumps >= 2 || v.fuel >= 100;
      document.querySelector('[data-job=fix]').disabled = !v.tire && !v.lamp && state.hull >= 100;
      document.querySelector('[data-job=log]').disabled = s.read;
      updateHudUI();
    }
  }

  function drawWreck(s) {
    var g=ctx,t=state.t;
    g.save();
    var sky=g.createLinearGradient(0,0,0,235);
    sky.addColorStop(0,'#030b0f');sky.addColorStop(.64,'#46636a');sky.addColorStop(1,'#080b0a');
    g.fillStyle=sky;g.fillRect(0,0,VW,VH);
    for(var j=0;j<33;j++){
      g.fillStyle=j%2?'#0b191dcc':'#132427aa';g.fillRect((j*73)%243,0,2+j%5,130+(j*37)%72);
    }
    var lift=s.level*11;
    drawEntityPortrait(g,'corpse',180,166,.9+Math.sin(t*3)*.08,.63,t,1);
    g.save();g.translate(115,164-lift);g.rotate(.34-lift*.01);
    g.fillStyle='#1c1513';g.fillRect(-79,-30,160,58);
    g.fillStyle='#7d3926';g.fillRect(-77,-28,149,25);
    g.fillStyle='#2d3738';g.fillRect(-67,-71,77,50);
    g.fillStyle=s.broken?'#0d1517':'#647d78';g.fillRect(-59,-64,61,34);
    g.fillStyle='#86715a';g.fillRect(-33,-48,12,21);
    g.fillStyle='#241b11';g.fillRect(-35,-52,15,7);
    if(s.broken){
      for(var f=0;f<14;f++){
        g.fillStyle='#d4ede1';g.fillRect(-59+f*4,-63,2,f*7%11);
      }
    }
    for(var i=-1;i<=1;i+=2){
      g.fillStyle='#060809';g.beginPath();g.arc(i*48,22,20,0,7);g.fill();
      g.fillStyle='#4b4845';g.beginPath();g.arc(i*48,22,9,0,7);g.fill();
    }
    g.restore();
    g.fillStyle='#8e7760';g.fillRect(17,92,8,128);
    if(s.found.includes(2)){
      g.strokeStyle='#c7bb92';g.lineWidth=2;
      g.beginPath();g.moveTo(19,104);g.quadraticCurveTo(57,135+Math.sin(t*6)*4,95,162-lift);g.stroke();
    }
    g.fillStyle='#bee0eb55';
    for(var r=0;r<55;r++)g.fillRect(r*47%240,(r*61+t*85)%243,.6,6+r%5);
    g.restore();
  }

  function drawGarage() {
    if(state.service.wreck)return drawWreck(state.service);
    var s = state.service, approach = 1-s.time/s.limit;
    ctx.save();
    var light = ctx.createRadialGradient(115,90,4,115,100,142);
    light.addColorStop(0,'#947848'); light.addColorStop(.45,'#534124');light.addColorStop(1,'#090a08');
    ctx.fillStyle=light;ctx.fillRect(0,0,VW,VH);
    for (var line=0;line<30;line++){
      ctx.fillStyle='#1c100977';ctx.fillRect(line*9,0,2,244);
      ctx.fillStyle='#b5a37233';ctx.fillRect(line*9+2,0,1,245);
    }
    ctx.fillStyle='#100c0a';ctx.fillRect(0,44,VW,24);ctx.fillRect(18,81,105,102);
    ctx.fillStyle='#d7b674';ctx.font='bold 12px monospace';ctx.textAlign='center';
    ctx.fillText(s.station.name.toUpperCase(),120,61);
    ctx.fillStyle='#f8e2a8';ctx.fillRect(86,71,67,3);
    ctx.fillStyle='#272420';ctx.fillRect(27,88,88,90);
    ctx.fillStyle='#0d0a08';ctx.fillRect(137,77,80,156);
    ctx.fillStyle='#090806';ctx.fillRect(142,78,10,156);
    ctx.fillStyle='#321e13';ctx.fillRect(209,79,5,153);
    ctx.fillStyle='#bc894d';ctx.fillRect(210,81,1,128);
    for(var j=0;j<3;j++){
      ctx.fillStyle='#120d08';ctx.fillRect(22,111+32*j,99,5);
      for(var i=0;i<7;i++) {
        var x=31+i*12, y=93+j*32+(i*7)%6;
        ctx.fillStyle=i%2?'#563e1d':'#423d25';ctx.fillRect(x,y,8,111+j*32-y);ctx.fillRect(x+2,y-4,4,6);
        ctx.fillStyle='#a48150';ctx.fillRect(x,y+5,8,5);ctx.fillStyle='#beac7955';ctx.fillRect(x+1,y,1,12);
      }
    }
    // Worn service bay. The mechanic stays outside until the last seconds.
    if (s.station.km === 4.49) {
      ctx.fillStyle='#191612';ctx.fillRect(24,83,94,97);
      for (var tire=0;tire<3;tire++) {
        var tx=42+tire*27, ty=150-tire%2*36;
        ctx.strokeStyle='#060608';ctx.lineWidth=12;ctx.beginPath();ctx.arc(tx,ty,17,0,6.29);ctx.stroke();
        ctx.strokeStyle='#74604c';ctx.lineWidth=1;ctx.beginPath();ctx.arc(tx,ty,21,3.1,5.8);ctx.stroke();
      }
    }
    if (s.station.km === 8.78) {
      ctx.fillStyle='#100e0d';ctx.fillRect(26,84,93,96);
      for(var bar=0;bar<7;bar++){
        ctx.fillStyle='#3a3430';ctx.fillRect(28+bar*14,84,3,96);
      }
      ctx.fillStyle='#968775';ctx.fillRect(46,119,56,24);
      ctx.fillStyle='#5b220f';ctx.font='bold 9px monospace';ctx.fillText('DITUTUP',74,134);
    }
    var center = 178-approach*32;
    ctx.fillStyle='#191617';ctx.beginPath();ctx.ellipse(center,193+approach*15,20+approach*32,39,-.1,0,6.29);ctx.fill();
    drawEntityPortrait(ctx,'corpse',center,169+approach*49,.63+approach*1.5,.45+approach*.55,state.t,1);
    ctx.fillStyle='#181312';ctx.fillRect(0,183,123,14);
    ctx.fillStyle='#be955e';ctx.fillRect(3,183,119,1);
    for(var streak=0;streak<70;streak++){
      ctx.fillStyle=streak%3?'#a8b2ae33':'#969c9444';
      ctx.fillRect((streak*61)%240,(streak*37+state.t*(60+streak))%220,.6,2+streak%7);
    }
    var falloff = ctx.createRadialGradient(115,82,38,115,105,156);
    falloff.addColorStop(0,'#00000000');falloff.addColorStop(1,'#05090699');
    ctx.fillStyle=falloff;ctx.fillRect(0,0,VW,214);
    ctx.fillStyle='#0b0c0b';ctx.fillRect(0,214,VW,200);
    ctx.fillStyle='#94643c';ctx.fillRect(0,213,VW,2);
    ctx.restore();
  }

  function convoyWave(c) {
    var lanes=[0,1,2].filter(function(i){return Math.abs(LANES[i]-state.carX)>.38 && i!==c.gap;});
    if(!lanes.length)lanes=[0,1,2].filter(function(i){return i!==c.gap;});
    c.gap=lanes[Math.floor(Math.random()*lanes.length)];
    c.wave++;
    c.age=0;c.z=1;c.checked=false;c.active=true;
    c.duration=state.nightmare?2.35:state.hardMode?2.75:3.35;
    c.switched=false;
    showCaption('Iringan '+c.wave+'/'+c.total+' • lampu dekat. Ambil lajur kosong di '+['kiri','tengah','kanan'][c.gap]+'.','danger',c.duration);
    if(Audio)Audio.playPhantomTruckHorn(-LANES[c.gap]);
  }

  function updateConvoy(dt) {
    var c=state.convoy;
    if(c.done || state.km<6.7 || state.stalled || state.crosser.active || state.backseat.active || state.truck.active || state.obstacles.length)return;
    if(!c.active){
      var favorite=c.dwell.indexOf(Math.max.apply(null,c.dwell));
      c.memory=window.Malam?.habit?.('lajur'+favorite)||1;
      convoyWave(c);
    }
    c.age+=dt;
    c.z=1-c.age/c.duration;
    // In NG+ the driver copies the steering wheel once, early in the approach.
    if((state.plus || c.memory>1) && !c.switched && c.z<.8) {
      c.switched=true;
      if(Math.abs(state.carX-LANES[c.gap])<.46) {
        c.gap=(c.gap+1+Math.floor(Math.random()*2))%3;
        showCaption('Mereka ikut belok! Pindah ke '+['kiri','tengah','kanan'][c.gap]+'. Lampu dekat.','danger',c.duration*.8);
      }
    }
    if(c.z<.13 && !c.checked) {
      c.checked=true;
      if(Math.abs(state.carX-LANES[c.gap])>.39 || state.highBeam){
        c.hits++;
        state.hull=Math.max(0,state.hull-14);
        state.sanity=Math.max(0,state.sanity-10);
        state.hitFlash=.8;
        triggerShake(true);
        if(Audio)Audio.playPotholeHit(true);
        if(!state.hull||!state.sanity) return triggerGameOver('truck','SOPIR KETUJUH',
          'Iringan berhenti. Dari balik kaca mobil paling belakang, kau melihat tanganmu sendiri melambai.',
          'Gunakan lampu dekat. Pilih celah kosong saat iringan lewat. Di NG+ mereka bisa ikut berbelok.','shadow');
      } else c.clear++;
    }
    if(c.z<-.06) {
      if(c.wave<c.total) return convoyWave(c);
      c.active=false;c.done=true;
      // Release queued encounters gradually as the last headlights pass.
      state.nextObstacleTimer=Math.max(1.8,state.nextObstacleTimer);
      state.nextBackseatTimer=Math.max(4,state.nextBackseatTimer);
      state.nextTruckTimer=Math.max(8,state.nextTruckTimer);
      state.nextCrosserTimer=Math.max(11,state.nextCrosserTimer);
      if(!c.hits)state.sanity=Math.min(100,state.sanity+10);
      showCaption(c.hits?'Ada cap tangan di dalam kaca. Mereka ingat wajahmu.':'Semua pelat sama. Nomor mobil Ayah. +10 tenang.',c.hits?'danger':'safe',3.5);
    }
  }

  function drawConvoy(g,c,t) {
    if(!c?.active)return;
    var z=clamp(c.z,0,1),p=projectZ(z);
    for(var i=0;i<3;i++){
      if(i===c.gap)continue;
      g.save();g.translate(laneProjection(p,LANES[i]),p.y);
      g.scale(p.scale,p.scale);
      var wet=g.createLinearGradient(0,-6,0,52);
      wet.addColorStop(0,'#f2d18caa');wet.addColorStop(1,'#bf892800');
      g.fillStyle=wet;g.fillRect(-28,-5,13,53);g.fillRect(15,-5,13,53);
      g.fillStyle='#0a1010';g.fillRect(-34,-55,68,51);g.fillRect(-30,-9,10,13);g.fillRect(20,-9,10,13);
      g.fillStyle=i===1?'#743c32':'#394344';g.fillRect(-32,-56,64,5);g.fillRect(-35,-21,70,14);
      g.fillStyle='#49716f';g.fillRect(-29,-50,58,28);
      g.fillStyle='#132528';g.fillRect(-29,-47,58,25);
      // The head turns toward the player's lane but has no facial features.
      g.save();g.translate(-12,-24);
      var turn=clamp(state.carX-LANES[i],-1,1);
      g.fillStyle='#736b5d';g.fillRect(-4,-12,8,13);
      g.translate(turn*3,-14+Math.sin(t*5+i));g.rotate(turn*.4);
      var mask=g.createRadialGradient(2,-2,1,0,0,11);
      mask.addColorStop(0,'#fff5d6');mask.addColorStop(.7,'#c5ab93');mask.addColorStop(1,'#69584a');
      g.fillStyle=mask;g.beginPath();g.ellipse(0,0,7,10,0,0,7);g.fill();
      g.restore();
      g.strokeStyle='#171917';g.lineWidth=2;g.beginPath();g.arc(-12,-21,8,Math.PI,Math.PI*2);g.stroke();
      g.save();g.translate(-5,-24);g.rotate(Math.sin(t*3+i)*.35);
      g.fillStyle='#cdb197';g.fillRect(-2,-7,4,8);g.translate(0,-8);g.rotate(-.3+Math.cos(t*4)*.35);
      g.fillRect(-3,-4,6,6);
      for(var f=-2;f<=2;f++){g.fillRect(f*1.6-1,-9+Math.abs(f),1,6);}
      g.restore();
      g.fillStyle='#101414';g.fillRect(1,-50,2,28);g.fillRect(-17,-19,34,11);
      g.fillStyle='#d8cea9';g.font='bold 6px monospace';g.textAlign='center';g.fillText('H 0100 A',0,-11);
      for(var d=-1;d<=1;d+=2) {
        g.fillStyle='#ffefae';g.fillRect(22*d-6,-17,12,6);
        g.fillStyle='#151718';g.fillRect(35*d-4,-39,8,9);
        g.fillStyle='#8ca197';g.fillRect(26*d,-49,1,24);
      }
      g.restore();
    }
  }

  function updatePlaying(dt) {
    state.t += dt;
    state.elapsed += dt;
    state.memory.trace = Math.max(0,state.memory.trace-dt);
    if (state.service) {
      // Tyres stop, the engine settles and the rain stays audible. The same
      // clock times each sole on the ground and the knock on the cab glass.
      var visit=state.service;
      Audio?.updateDrive(0,.42+state.km*.037,.25+.58*(1-visit.time/visit.limit),false,0);
      if(!visit.wreck){
        var r=clamp(1-visit.time/visit.limit,0,1);
        visit.walked=(.36*r+.64*r*r)*5.36;
        var step=Math.floor(visit.walked/.67+.5);
        if(step && step!==(visit.step||0)){
          Audio?.playWorkshop?.('approach',step);
          visit.step=step;
        }
      }else if(!visit.broken && visit.stage!=='pull'){
        var tap=Math.floor((visit.limit-visit.time+.9)/3.98);
        if(tap>0&&tap!==visit.tap){visit.tap=tap;Audio?.playWorkshop?.('glass',tap)}
      }
      return tickGarage(dt);
    }
    if(state.convoy.done && state.vehicle.aji===undefined)return inspectWreck();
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
    if (!steerDir && !state.dragActive && window.NightStick) steerDir = window.NightStick.x;
    if (!state.stalled) {
      if (gyro && gyro.isEnabled() && steerDir === 0 && !state.dragActive) {
        if (gyro.hasSignal()) {
          state.carX = lerp(state.carX, clamp(gyro.getNormX() * 1.15, -1.04, 1.04), Math.min(1, dt * 6));
          steerDir = clamp(gyro.getNormX(), -1, 1);
        }
      } else {
        var steerSpeed = (hard ? 1.86 : 1.72) * (state.vehicle.tire ? .72 : 1);
        state.carX = clamp(state.carX + steerDir * steerSpeed * dt, -1.04, 1.04);
        if(!steerDir&&!state.dragActive){
          var nearest=LANES[state.carX<-.36?0:state.carX>.36?2:1];
          var drift=nearest-state.carX;
          if(Math.abs(drift)<.115)state.carX=Math.abs(drift)<.004?nearest:lerp(state.carX,nearest,Math.min(1,dt*11));
        }
      }
      // Hysteresis prevents a chattering gyro from firing the seam sound.
      var line=state.carX<-.395?0:state.carX>.395?2:Math.abs(state.carX)<.325?1:state.studLane;
      if(line!==state.studLane){
        Audio?.playRoadStud?.(line>state.studLane?1:-1,state.speedKmh);
        state.studLane=line;
      }
    }
    var targetWheel = steerDir * 0.68;
    state.steerAngle += (targetWheel - state.steerAngle) * Math.min(1, dt * 9);

    if(state.km<6.35)state.convoy.dwell[state.carX<-.36?0:state.carX>.36?2:1]+=dt;

    // Muddy road shoulder gravel feedback
    state.shoulderAmt = clamp((Math.abs(state.carX) - 0.86) / 0.18, 0, 1);
    if (state.shoulderAmt > 0.3 && !state.stalled) {
      state.hull = Math.max(1, state.hull - dt * 1.6 * state.shoulderAmt);
    }

    updateEngine(dt);
    if(state.mode==='playing')updatePads(dt);
    if (state.mode !== 'playing') return;

    // 4. Speed & KM progression (KM 0 -> 10 in ~190s)
    if (state.stalled) {
      state.speedNorm = Math.max(0, state.speedNorm - dt * 1.65);
    } else {
      var targetSpeedNorm = 1.0 - (1 - state.hull / 100) * 0.14 - state.shoulderAmt * 0.12;
      if (state.engine.low) targetSpeedNorm *= .78;
      if (state.vehicle.tire) targetSpeedNorm *= .9;
      if(state.pads.down&&!state.pads.burnt)targetSpeedNorm*=.46;
      state.speedNorm += (targetSpeedNorm - state.speedNorm) * Math.min(1, dt * 1.8);
    }
    state.speedKmh = Math.round(state.speedNorm * (hard ? 64 : 59));
    // A flat hits once per wheel revolution. Share its phase with the
    // steering column, tyre resonance and chassis. No extra input force.
    state.axlePhase=(state.axlePhase+dt*state.speedKmh/(3.6*1.94))%1;
    state.tirePulse=state.vehicle.tire&&!state.stalled?
      Math.pow(Math.max(0,Math.cos(2*Math.PI*state.axlePhase)),4)*state.speedNorm:0;

    var kmPerSec = (hard ? 0.055 : 0.0525) * state.speedNorm;
    var consumption = (state.nightmare ? 10.6 : hard ? 9.5 : 8.7) + (state.vehicle.tire ? 2.5 : 0) + (state.engine.low ? .65 : 0);
    state.vehicle.fuel = Math.max(0,state.vehicle.fuel - kmPerSec * dt * consumption);
    if (!state.vehicle.fuel) {
      triggerGameOver('fuel','JERIKEN KOSONG','Mesin batuk dua kali. Di luar, sepasang kaki telanjang berhenti tepat di samping pintu.',
        'Lihat penunjuk ISI KM. Mampir dan isi dua jeriken jika perlu. Ban bocor membuat bensin boros.', 'shadow');
      return;
    }
    state.km = Math.min(TARGET_KM, state.km + kmPerSec * dt);
    var reserve=state.km>=6.35 && !state.convoy.done;
    updateConvoy(dt);
    if(state.mode!=='playing')return;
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
        showCaption('KM 03. Dari balik jati, suara gamelan makin dekat.', '', 3.6);
      } else if (wholeKm === 6) {
        if (Audio) Audio.playRoadsideGamelan(1);
        showCaption('KM 06. Air mulai masuk lewat karet kaca.', '', 3.6);
      } else if (wholeKm === 9) {
        if (Audio) Audio.playRoadsideGamelan(-1);
        showCaption('KM 09. Lampu Pantura sudah kelihatan. Tinggal satu kilometer.', 'safe', 3.8);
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
      if (!reserve && state.nextObstacleTimer <= 0 && state.km < 9.7) {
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
          if (ob.kind === 'log') state.vehicle.lamp = true;
          else state.vehicle.tire = true;
          var dmg = ob.kind === 'log' ? (hard ? 26 : 20) : (hard ? 20 : 15);
          state.hull = Math.max(0, state.hull - dmg);
          state.speedNorm = Math.max(0.32, state.speedNorm - 0.42);
          state.hitFlash = 1.0;
          if (Audio) Audio.playPotholeHit(ob.kind === 'log');
          triggerShake(true);
          showCaption(
            ob.kind === 'log' ? 'Batang jati menghantam lampu kanan. Cari bengkel.' : 'Ada lubang di genangan tadi. Ban bocor, bensin lebih boros.',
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
      if (!reserve && state.nextTruckTimer <= 0 && state.km > 3.2 && !currentStop() && state.km < 8.8) {
        spawnPhantomTruck();
        state.nextTruckTimer = (hard ? 32 : 46) + Math.random() * 14;
      }
    } else if (state.truck.active) {
      var trk = state.truck;
      // A courteous answer buys time to steer. Flashing the high beam
      // breaks the truce and a second honk cannot renew it.
      trk.braking=state.highBeam?0:Math.max(0,(trk.braking||0)-dt);
      trk.z -= dt * (hard ? 0.42 : 0.35) * Math.max(0.5, state.speedNorm)*(trk.braking>0?.38:1);
      if (!trk.hornPlayed && trk.z < 0.72) {
        trk.hornPlayed = true;
        if (Audio) Audio.playPhantomTruckHorn(trk.laneX);
        setTicker('Lampu dekat + balas klakson supaya truk mengerem.',true);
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
        if (!reserve && state.nextCrosserTimer <= 0 && state.km > 2.14 && !currentStop() && state.km < 9.5 && !state.backseat.active && !state.truck.active) {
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
      var respite=Math.min(dt,state.crankRespite||0);
      state.crankRespite=Math.max(0,(state.crankRespite||0)-dt);
      state.stallTimer -= dt-respite;
      var stallProg = 1 - clamp(state.stallTimer / state.stallMaxTime, 0, 1);
      var secondsLeft = Math.ceil(state.stallTimer);
      if (dom.starterLabel && state.lastStarterSeconds !== secondsLeft) {
        state.lastStarterSeconds = secondsLeft;
        readout(dom.starterLabel, 'STARTER ' + state.crankCount + '/3 • ' + secondsLeft + ' dtk');
      }
      var flinch=roadMotion.matches||global.NightOptions?.still?0:
        Math.sin(Math.PI*state.crankRespite/.34);
      state.crosser.z = lerp(0.55, 0.06, stallProg)+flinch*.064;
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
        state.nextBackseatTimer -= dt * (1 + Math.max(0, state.engine.fog - .48) * 2.4);
        if (!reserve && state.nextBackseatTimer <= 0 && state.km > 2.14 && !currentStop() && state.km < 9.4) {
          spawnBackseatPassenger();
          state.nextBackseatTimer = (hard ? 17 : 23) + Math.random() * 9;
        }
      }
      if (dom.mirrorAlert && !dom.mirrorAlert.hidden) dom.mirrorAlert.hidden = true;
    } else if (state.stalled) {
      // The seat switches are locked until ignition. Don't spend the
      // passenger's reaction window while the driver cannot defend.
      syncSeats();
      if(dom.mirrorAlert && !dom.mirrorAlert.hidden) dom.mirrorAlert.hidden=true;
    } else {
      var bs = state.backseat;
      var beforeTick=Math.ceil(bs.patience);
      bs.patience -= dt;
      if(Math.ceil(bs.patience)!==beforeTick && bs.patience>0)Audio?.clockTick?.(Math.ceil(bs.patience));
      bs.slide = Math.max(0,(bs.slide||0)-dt);
      if (state.mirrorHeld && state.mirrorZoom > .56 && !bs.slide) {
        bs.focus += dt;
        if (bs.focus >= .18 && !bs.seenInMirror) {
          bs.seenInMirror=true;
          window.WarungIndieSDK?.achieve?.('ar-backseat');
          if(global.Malam?.carry==='bon pertama' && global.Malam.useCarry()) {
            bs.receipt=true;
            showCaption('Bon warung menempel di spion. Dia tak bisa pindah jok.', '', 2.6);
          }
        }
        if (bs.focus>bs.shiftAfter && bs.moves<1 && bs.patience>2) shiftPassenger();
      }
      syncSeats();
      bs.breathTimer -= dt;
      if (bs.breathTimer <= 0) {
        bs.breathTimer = 3.0;
        if (Audio) Audio.playBackseatBreath(0.84 + (1 - bs.patience / bs.maxPatience) * 0.3,bs.seat);
      }

      if (state.mirrorHeld && state.mirrorZoom > 0.56) {
        bs.stareTime += dt;
        if (dom.mirrorAlert) {
          if (dom.mirrorAlert.hidden) dom.mirrorAlert.hidden = false;
          var rem = Math.max(0, 2.5 - bs.stareTime);
          readout(dom.mirrorAlert, bs.stareTime > 1.35
            ? 'Lepas spion • ' + rem.toFixed(1) + ' dtk'
            : bs.slide > 0 ? 'Dia merangkak ke jok lain.' : bs.seenInMirror ?
              'Sorot ' + seatNames[bs.seat] + ' • ' + (bs.seat+1) : 'Cari wajahnya…');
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
          if (dom.mirrorAlert && !dom.mirrorAlert.hidden) dom.mirrorAlert.hidden = true;
          if (Audio) Audio.playScare();
          triggerShake(true);
          triggerGlare(0.68);
          showCaption('kamu menatapnya terlalu lama. ia menerjang ke spion tengah.', 'danger', 3.2);
          if (state.sanity <= 0) {
            triggerGameOver(
              'backseat',
              'PENUMPANG GELAP',
              'tatapanmu terkunci di spion tengah di km ' + state.km.toFixed(1) + '. dua tangan dingin menutup matamu dari jok belakang.',
              'Ingat letak wajah dan sorot joknya. Lepas spion sebelum 2,5 detik.',
              bs.kind
            );
            return;
          }
          syncSystemButtonsUI();
        }
      } else {
        bs.stareTime = Math.max(0, bs.stareTime - dt * 1.5);
        if (dom.mirrorAlert && !dom.mirrorAlert.hidden) dom.mirrorAlert.hidden = true;
      }

      if (bs.active && bs.patience <= 0) {
        var drain = hard ? 56 : 44;
        state.sanity = Math.max(0, state.sanity - drain);
        bs.active = false;
        bs.seenInMirror = false;
        if (dom.edgeTop) dom.edgeTop.classList.remove('pulse', 'amber');
        if (dom.mirrorAlert && !dom.mirrorAlert.hidden) dom.mirrorAlert.hidden = true;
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
      Audio.updateDrive(state.speedNorm, rainLvl, tension, state.stalled, state.shoulderAmt,
        state.engine.low, state.tirePulse, state.pads.down&&!state.pads.burnt, state.pads.heat);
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

  function readout(element, text) {
    if (element && element.textContent !== text) element.textContent = text;
  }

  var litLanes=['','',''];
  var places=['kiri','tengah','kanan'];
  var laneSigns={truck:'lampu kembar',pothole:'lubang',log:'batang jati'};
  var lastPin=-1, lastName='';
  function litObstacle(z){
    var light=state.stalled?clamp(1-z/.30,0,.45):state.highBeam?
      clamp((.98-z)*2.2,.22,1):clamp((.68-z)*2.6,0,1);
    return state.lightningFlash>.3?Math.max(light,.65):light;
  }
  function updateLaneGlass(){
    var pin=Math.max(5,Math.min(95,Math.round(50+state.carX*100/2.16)));
    if(pin!==lastPin){
      lastPin=pin;
      dom.pin.style.left=pin+'%';
    }
    dom.pin.classList.toggle('rough',Math.abs(state.carX)>.914);
    litLanes[0]=litLanes[1]=litLanes[2]='';
    // Only mark what can be seen through the windshield. No future hazards
    // or cue while facing the mirror. High beams still grant more notice.
    if(!state.stalled&&!state.service&&state.mirrorZoom<.5){
      for(var j=state.obstacles.length-1;j>=0;j--){
        var ob=state.obstacles[j];
        if(!ob.hit&&ob.z>=.01&&litObstacle(ob.z)>=(state.hardMode?.6:.26))
          litLanes[ob.laneIdx]=ob.kind;
      }
      var trk=state.truck,c=state.convoy;
      if(trk.active&&!trk.hit&&trk.z>.02&&trk.z<.76)litLanes[trk.laneIdx]='truck';
      if(c?.active&&!c.checked)for(var i=0;i<3;i++)if(c.gap!==i)litLanes[i]='truck';
    }
    var name='Mobil di '+(Math.abs(state.carX)>.914?'bahu jalan ':'')+places[state.carX<-.36?0:state.carX>.36?2:1];
    for(var k=0;k<3;k++){
      var mark=litLanes[k],cell=dom.lanes.children[k];
      if(cell.className!==mark)cell.className=mark;
      if(mark)name+='. '+laneSigns[mark]+' di '+places[k];
    }
    if(lastName!==name){dom.lanes.setAttribute('aria-label',name);lastName=name;}
  }
  function updateHudUI() {
    syncVehicle();
    updateLaneGlass();
    readout(dom.hudKm, 'KM ' + state.km.toFixed(1));
    if (dom.kmBar) dom.kmBar.style.width = ((state.km / TARGET_KM) * 100).toFixed(1) + '%';
    readout(dom.hudSpeed, state.speedKmh + ' km/j');
    window.Malam?.gauge?.(dom.hudSpeed, state.speedKmh/120);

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
      dom.hudBeamTag.classList.toggle('stalled', !!state.stalled);
      dom.hudBeamTag.classList.toggle('high', !state.stalled && !!state.highBeam);
      readout(dom.hudBeamTag, state.stalled ? 'MOGOK' : state.highBeam ? 'JAUH' : 'DEKAT');
    }
  }

  // ==================== PERSPECTIVE PROJECTION ====================
  function laneProjection(p,x){return p.cx+x*p.halfW*ROAD_SCALE;}
  function projectZ(z) {
    var p = 1 - clamp(z, 0, 1);
    var persp = Math.pow(p, 1.82);
    var y = HORIZON_Y + (ROAD_BOTTOM_Y - HORIZON_Y) * persp;
    var halfW = 10 + 114 * persp;
    var centerX = VW * 0.5 - state.carX * CAMERA_TRAVEL * persp + state.roadCurve * (1 - persp) * (1 - persp) * 44;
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
  // Cached teak silhouettes. The pale edge always faces the headlights.
  var teakCache = [];
  function teakSprite(variant) {
    if (teakCache[variant]) return teakCache[variant];
    var tree = document.createElement('canvas');
    tree.width = 112; tree.height = 176;
    var g = tree.getContext('2d');
    var seed = variant + 69;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function fork(x, y, len, angle, w, level) {
      var endX = x + Math.sin(angle) * len;
      var endY = y - Math.cos(angle) * len;
      var bend = (rnd() - .5) * len * .28;
      g.strokeStyle = '#080e10';
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo((x + endX) * .5 + bend, (y + endY) * .5, endX, endY);
      g.stroke();
      if (level > 1) {
        g.strokeStyle = level > 3 ? '#525443' : '#25342f';
        g.lineWidth = w * .16;
        g.beginPath();
        g.moveTo(x-w*.4,y);
        g.quadraticCurveTo((x+endX)*.5+bend-w*.4,(y+endY)*.5,endX-w*.4,endY);
        g.stroke();
      }
      if (level) {
        fork(endX, endY, len * .73, angle + (rnd()-.5)*.62, w*.72, level-1);
        fork(endX, endY, len * .67, angle + (rnd()>.52 ? 1:-1)*(.38+rnd()*.66), w*.48, level-1);
      } else {
        for (var i=0;i<17;i++) {
          g.fillStyle = rnd() < .7 ? '#090f12' : '#141f1d';
          g.beginPath();
          g.ellipse(endX + rnd()*17-8, endY + rnd()*16-7, 1+rnd()*3, 1+rnd()*2, rnd()*3, 0, 6.29);
          g.fill();
        }
      }
    }
    fork(56,175,53,(rnd()-.5)*.29,11,5);
    for (var root=0;root<36;root++) {
      g.strokeStyle = rnd()<.78 ? '#0b1213' : '#434839';
      g.beginPath();
      g.moveTo(38+rnd()*40,175);
      g.lineTo(20+rnd()*72,175-rnd()*18);
      g.stroke();
    }
    return teakCache[variant] = tree;
  }

  // The shroud trails the crossing figure. The mirror and windshield lunge
  // still use the full portrait for close encounters.
  var roadTouch=global.matchMedia('(pointer:coarse)');
  var roadMotion=global.matchMedia('(prefers-reduced-motion: reduce)');
  function drawRoadFigure(kind, x, y, size, alpha, t, crossing) {
    sctx.save();
    sctx.translate(x,y);
    sctx.scale(size,size);
    sctx.globalAlpha=alpha;
    var still=roadMotion.matches||global.NightOptions?.still;
    var heading=crossing?crossing.dir:1;
    // Use distance across the road instead of the dashboard clock. Roadside
    // apparitions stay planted while the approaching car changes perspective.
    var cycle=!crossing||still?0:Math.abs(crossing.x+1.15*heading)*2.95;
    var step = Math.sin(cycle*6.283);
    sctx.scale(heading,1);
    var bound = kind === 'pocong';
    if (bound) {
      var jump=cycle%1;
      var lift=4*jump*(1-jump);
      sctx.translate(0,-lift*13);
      sctx.rotate(step*.113);
    }
    else {
      sctx.lineCap='round';
      for(var foot=-1;foot<=1;foot+=2) {
        var stride=(cycle+(foot<0?.5:0))%1;
        var swing=Math.max(0,stride*2-1);
        var ankle=crossing?12-stride*48+swing*swing*(3-2*swing)*48:foot*6;
        var ground=foot*-1.3-Math.sin(swing*Math.PI)*8;
        var knee=ankle*.5+Math.sin(swing*Math.PI)*8;
        sctx.fillStyle='rgba(4,4,4,.65)';sctx.beginPath();
        sctx.ellipse(ankle+3,0,8,2,0,0,6.283);sctx.fill();
        sctx.beginPath();
        sctx.moveTo(foot*3,-39);
        sctx.lineTo(knee,-21+ground*.55);
        sctx.lineTo(ankle,ground-3);
        sctx.lineTo(ankle+5,ground-1);
        sctx.strokeStyle=foot===1?'#373536':'#69594c';sctx.lineWidth=5;sctx.stroke();
        sctx.strokeStyle='#96867a';sctx.lineWidth=1;sctx.stroke();
      }
      sctx.translate(0,-7-step*step*2);
      sctx.rotate(step*.045);
    }
    var white = kind==='kuntilanak' || kind==='pocong';
    var linen=sctx.createLinearGradient(-16,0,13,0);
    linen.addColorStop(0,white?'#475557':'#171820');
    linen.addColorStop(.28,white?'#8a908b':'#343a39');
    linen.addColorStop(.62,white?'#595f5d':'#17191c');
    linen.addColorStop(1,white?'#313e3b':'#05070a');
    var wind = Math.sin(t*2.7)*3 + step*2;
    sctx.fillStyle=linen;sctx.beginPath();sctx.moveTo(-4,-78);
    sctx.bezierCurveTo(-21,-78,-9,-44,-21+wind,-2);
    sctx.lineTo(-7+wind,-4);sctx.lineTo(0+wind,0);sctx.lineTo(16+wind,-3);
    sctx.bezierCurveTo(7,-34,23,-75,4,-78);sctx.fill();
    sctx.strokeStyle='rgba(8,13,18,.49)';sctx.lineWidth=1.3;
    for(var fold=-2;fold<=2;fold++){
      sctx.beginPath();sctx.moveTo(fold*3,-60);
      sctx.quadraticCurveTo(5+fold*2,-38,wind+fold*5,-6);
      sctx.stroke();
    }
    if (kind==='pocong') {
      sctx.fillStyle='#303638';sctx.fillRect(-13,-51,26,3);
      sctx.fillRect(-14,-12,24,2);
    }
    if (!bound) {
      for(var arm=-1;arm<=1;arm+=2) {
        var hand = arm*(14+Math.cos(cycle*6.283)*(crossing?10:0));
        var wrist = -32-Math.abs(step)*5;
        sctx.beginPath();
        sctx.moveTo(arm*8,-72);
        sctx.lineTo(arm*12+(hand-arm*14)*.42,-55);
        sctx.lineTo(hand,wrist);
        sctx.lineWidth=7;
        sctx.strokeStyle=white?'#646962':'#1a1b1b';
        sctx.stroke();
        sctx.strokeStyle='#928476';
        sctx.lineWidth=1.25;
        for(var finger=0;finger<4;finger++) {
          var root=hand+(finger-1.5)*1.4;
          sctx.beginPath();sctx.moveTo(root,wrist);
          sctx.quadraticCurveTo(root+step*2,wrist+5,root+step*3-arm*2,wrist+10-Math.abs(finger-1.5)*2);
          sctx.stroke();
        }
      }
    }
    sctx.translate(wind*.4,-64);sctx.rotate(step*-.072);
    drawEntityPortrait(sctx,kind,0,5,.47,alpha,t,still?0:.22);
    sctx.restore();
  }

  // Tiny damp fibres and oxidised spots stay anchored to the stretched skin.
  function roadMottle(g,ox,oy,w,h,n){
    for(var i=0;i<n;i++){
      g.fillStyle=i%4?'#311f28a3':'#ebefdcac';
      g.fillRect(ox+w*((i*71)%101)/101,oy+h*((i*53)%97)/97,.65+i%3*.35,.85+i%4*.35);
    }
  }

  function drawShroud(g,focus,knotted){
    var linen=g.createLinearGradient(-40,0,41,0);
    linen.addColorStop(0,'#25282a');linen.addColorStop(.21,'#94796b');linen.addColorStop(.34,'#42373b');
    linen.addColorStop(.55,'#a59d88');linen.addColorStop(.72,'#64504b');linen.addColorStop(1,'#3d3339');
    g.fillStyle=linen;g.beginPath();g.moveTo(-35,5);
    g.bezierCurveTo(-44,-26,-25,-18,-10,-34);g.lineTo(11,-33);
    g.bezierCurveTo(40,-15,36,-21,34,10);g.lineTo(40,74);g.lineTo(-42,74);g.closePath();g.fill();
    var shadow=g.createLinearGradient(0,-24,0,45);
    shadow.addColorStop(0,'#170d14fc');shadow.addColorStop(.4,'#130f1633');shadow.addColorStop(1,'#060505');
    g.fillStyle=shadow;g.fill();
    for(var fold=-5;fold<=5;fold++){
      var x=fold*6;
      g.beginPath();g.moveTo(x*.6,-16+Math.abs(fold)*1.6);
      g.bezierCurveTo(x*.64+4,-3,x*1.26-3,11,x*1.16,54);
      g.quadraticCurveTo(x*1.4+3,10,x*.6,-16);g.fillStyle=fold%2?'#e5d9c249':'#1e1314ba';g.fill();
    }
    roadMottle(g,-28,-11,56,45,94);
    if(knotted){
      for(var strip=0;strip<2;strip++){
        g.beginPath();g.moveTo(-33,-12+strip*7);g.quadraticCurveTo(0,2+focus*4,33,-9-strip*6);
        g.strokeStyle='#35272a';g.lineWidth=5;g.stroke();
        g.lineWidth=1;g.strokeStyle='#ad9077';g.stroke();
      }
    }else{
      g.beginPath();g.moveTo(-17,-18);g.quadraticCurveTo(-2,8,21,-19);
      g.lineWidth=4;g.strokeStyle='#2e2023';g.stroke();g.lineWidth=.75;g.strokeStyle='#716c67';g.stroke();
      g.beginPath();g.moveTo(-19,-19);g.quadraticCurveTo(-2,11,20,-16);
      g.setLineDash([.7,1.7]);g.strokeStyle='#968678';g.stroke();g.setLineDash([]);
      for(var i=0;i<4;i++){
        g.fillStyle='#281d21';g.beginPath();g.ellipse(i-1,1+i*9,1.7,2,.2,0,6.29);g.fill();
        g.fillStyle='#bfb9a1';g.fillRect(i-2,i*9,1,1);
      }
    }
  }

  // The soaked sleeve hangs from a raised deltoid. Keep the elbow inside
  // the cuff and turn the entire forearm around it as the heel lands.
  function pressWindshield(g,side,reach,flinch,edge){
    var x=46+reach*(side<0?4:7), y=-17-reach*(side>0?24:39)+flinch*9;
    var ex=42+reach*3,ey=12-reach*(side<0?14:5)+flinch*3;
    var length=Math.hypot(x-ex,y+8-ey);
    g.save();g.scale(side,1);
    var sleeve=g.createLinearGradient(17,0,54,0);
    sleeve.addColorStop(0,'#443d41');sleeve.addColorStop(.28,'#857d76');sleeve.addColorStop(.4,'#8b7364');
    sleeve.addColorStop(.59,'#493e40');sleeve.addColorStop(.84,'#635f55');sleeve.addColorStop(1,'#415560');
    g.fillStyle=sleeve;g.beginPath();g.moveTo(16,-19);
    g.bezierCurveTo(30,-16,36,-34-reach*7,49,ey-6);
    g.lineTo(55,ey+29);g.lineTo(49,ey+24);g.lineTo(48,ey+36);
    g.lineTo(43,ey+28);g.lineTo(38,ey+37);g.lineTo(35,ey+26);
    g.lineTo(29,ey+31);g.quadraticCurveTo(37,ey,16,-19);g.fill();
    for(var i=0;i<6;i++){
      g.beginPath();g.moveTo(22+i*3,-18-Math.sin(i*.65)*3);
      g.quadraticCurveTo(42+i*1.3,ey+2,30+i*4.3,ey+31-i%3*3);
      g.strokeStyle=i%2?'#fff6db4a':'#1e151b84';g.lineWidth=i%2?.8:1.5;g.stroke();
    }
    g.save();g.translate(ex,ey);g.rotate(Math.atan2(x-ex,ey-y-8));
    g.scale(1,length/44);
    var bone=g.createLinearGradient(-10,0,10,0);
    bone.addColorStop(0,'#452f35');bone.addColorStop(.23,'#7a594e');bone.addColorStop(.39,'#958a7a');
    bone.addColorStop(.49,'#897364');bone.addColorStop(.77,'#564242');bone.addColorStop(1,'#787e79');
    g.fillStyle=bone;g.beginPath();g.moveTo(-5,-48);
    g.bezierCurveTo(-3,-34,-12,-20,-9,-4);g.quadraticCurveTo(-2,12,8,1);
    g.bezierCurveTo(14,-16,4,-33,5,-48);g.closePath();g.fill();
    g.lineWidth=.8;g.strokeStyle='#321a21bb';g.stroke();
    for(var j=-2;j<=2;j++){
      g.beginPath();g.moveTo(j*1.5,-43);g.quadraticCurveTo(j*3,-30,j*3.6,-10+j*3);
      g.strokeStyle=j%2?'#483734a8':'#ffe6bd85';g.stroke();
    }
    roadMottle(g,-5,-40,10,39,53);
    g.beginPath();g.moveTo(6,-36);g.quadraticCurveTo(11,-4,4,-2);
    g.lineWidth=.95;g.strokeStyle='rgba(244,130,94,'+edge+')';g.stroke();
    // A sodden cuff wraps the elbow. The torn lower edge covers the joint.
    var cuff=g.createLinearGradient(-10,0,10,0);
    cuff.addColorStop(0,'#352930');cuff.addColorStop(.32,'#998474');cuff.addColorStop(.67,'#615350');cuff.addColorStop(1,'#2d2425');
    g.fillStyle=cuff;g.beginPath();g.moveTo(-10,-11);g.quadraticCurveTo(-3,-4,10,-10);
    g.lineTo(12,9);g.lineTo(7,6);g.lineTo(3,13);g.lineTo(2,7);g.lineTo(-10,10);g.fill();
    for(var hem=0;hem<4;hem++){
      g.beginPath();g.moveTo(-10,-12+hem*4);
      g.quadraticCurveTo(-4,-5+hem*5,10,-10+hem*4);
      g.strokeStyle=hem===1?'#b8a590a8':'#211920dc';g.lineWidth=hem===1?.85:1.8;g.stroke();
    }
    g.restore();
    g.translate(x,y);g.rotate(.1+side*.19+flinch*.18);
    if(reach>.75){
      var haze=g.createRadialGradient(0,-6,4,0,-6,29);
      haze.addColorStop(0,'rgba(191,223,220,'+((reach-.75)*1.7)+')');haze.addColorStop(1,'#bccdce00');
      g.fillStyle=haze;g.fillRect(-30,-36,60,60);
    }
    var skin=g.createLinearGradient(-11,-4,11,6);
    skin.addColorStop(0,'#92766a');skin.addColorStop(.32,'#b69f80');skin.addColorStop(.68,'#905d51');skin.addColorStop(1,'#a59887');
    g.fillStyle=skin;g.beginPath();g.moveTo(-4,11);g.quadraticCurveTo(-13,4,-10,-11);
    g.quadraticCurveTo(0,-15,10,-9);g.quadraticCurveTo(11,4,4,11);g.fill();
    g.strokeStyle='#543434';g.beginPath();g.moveTo(-9,-2);g.quadraticCurveTo(-1,-1,-2,7);
    g.moveTo(-7,-5);g.quadraticCurveTo(2,0,8,-4);g.moveTo(-4,8);g.lineTo(4,8);g.stroke();
    roadMottle(g,-7,-9,14,16,29);
    for(var digit=-1;digit<4;digit++){
      var thumb=digit<0,root=thumb?-7:digit*5-7.4;
      g.save();g.translate(root,thumb?3:-9+Math.abs(digit-1));
      g.rotate(thumb?-1.14+reach*.27:(digit-1.35)*(.1+reach*.15)+side*.05*digit);
      if(reach>.82 && !thumb){
        g.strokeStyle='rgba(211,236,233,'+((reach-.82)*1.2)+')';
        g.lineWidth=1.8;g.beginPath();g.moveTo(0,-17+Math.abs(digit-1)*3);
        g.quadraticCurveTo(-1,-11,-1,-5+flinch*4);g.stroke();
      }
      g.scale(thumb?1.3:1-digit*.05,(thumb?.84:1-Math.abs(digit-1)*.16)*(.6+.4*reach));
      var pad=g.createLinearGradient(-2.5,0,2.5,0);
      pad.addColorStop(0,'#513534');pad.addColorStop(.42,'#b3ab99');pad.addColorStop(.74,'#af8576');pad.addColorStop(1,'#674c49');
      g.fillStyle=pad;g.beginPath();g.moveTo(-2.6,2);g.lineTo(-2,-7);g.lineTo(-2.5,-10);g.lineTo(-2,-18);
      g.bezierCurveTo(-2,-23,2,-23,2,-18);g.lineTo(1.6,-13);g.lineTo(2.4,-10);g.lineTo(2,0);g.fill();
      g.fillStyle='#6e3f3c';g.fillRect(-2,-10,3.8,1);g.fillRect(-1.6,-15,3,.8);
      g.fillStyle=reach>.9?'#dec6a8':'#a18e78';g.beginPath();g.ellipse(0,-18,1.55,2.4,.2,0,6.29);g.fill();
      g.restore();
    }
    g.restore();
  }

  // A stalled car leaves the hazard lamps as the only side light.
  // Her hands find the windshield at different heights before she leans in.
  // The shrouded passenger instead strains against two knotted bindings.
  function drawGlassVisitor(g,cr,cx,y,k,t,alpha){
    var still=roadMotion.matches||global.NightOptions?.still;
    var contact=clamp((.34-cr.z)/.25,0,1);
    var flinch=still?0:Math.sin(Math.PI*(state.crankRespite||0)/.34);
    var focus=still?.55:contact;
    var edge=still?.68:.53+.32*Math.sin(t*10);
    g.save();g.translate(cx,y);g.scale(k,k);
    drawShroud(g,focus,cr.kind==='pocong');
    g.save();g.translate(0,-14-flinch*6);
    g.rotate(-.17*focus+flinch*.2);
    drawEntityPortrait(g,cr.kind,0,9,.68+.24*focus,alpha,t,0);
    g.restore();
    if(cr.kind!=='pocong'){
      for(var side=-1;side<=1;side+=2){
        pressWindshield(g,side,clamp(focus*1.5-(side>0?.36:0),0,1),flinch,edge);
      }
    }
    if(cr.kind!=='pocong'){
      for(var lock=-7;lock<=7;lock++){
        var sign=lock<0?-1:1,root=sign*19+lock*1.1;
        g.beginPath();g.moveTo(root,-42);
        g.bezierCurveTo(root+sign*10,-19,root-sign*7+Math.sin(lock*3)*5,0,root-sign*(11+Math.cos(lock*2)*8)+flinch*5,8+Math.abs(lock)*3);
        g.lineWidth=.55+Math.abs(lock%4)*.9;g.strokeStyle=lock%6?'#090908dc':'#534137a3';g.stroke();
      }
    }
    var rim=g.createRadialGradient(0,-34,3,0,-34,53);
    rim.addColorStop(0,'#ffbe8b00');rim.addColorStop(.66,'#ed704544');rim.addColorStop(1,'#b5301700');
    g.globalAlpha=edge*alpha;g.fillStyle=rim;g.fillRect(-54,-88,108,108);
    g.restore();
  }

  // The oncoming truck dips its cab as the engine brakes. The paired
  // reflections shorten directly beneath the lamps on the wet asphalt.
  function drawTruckBody(g,x,y,scale,braking){
    var dip=braking>0?Math.sin(Math.PI*braking/1.1):0;
    if(roadMotion.matches||global.NightOptions?.still)dip=braking>0?.6:0;
    g.save();g.translate(x,y);g.scale(scale,scale);
    g.fillStyle='#020605ce';g.beginPath();g.ellipse(0,-1,29,4,0,0,6.29);g.fill();
    for(var side=-1;side<=1;side+=2){
      g.save();g.scale(side,1);
      g.fillStyle='#080a09';g.fillRect(13,-14,8,14);
      var len=45-dip*22;
      var reflection=g.createLinearGradient(0,0,0,len);
      reflection.addColorStop(0,'#ffe59e99');reflection.addColorStop(1,'#cc9b4800');
      g.fillStyle=reflection;
      for(var i=0;i<15;i++){
        var span=5+Math.sin(i*18+side)*2+i*.44;
        g.fillRect(15-span+i*.48,i*len/15,span*2,1.8);
      }
      g.restore();
    }
    g.translate(0,3*dip);
    var paint=g.createLinearGradient(-23,0,23,0);
    paint.addColorStop(0,'#0d1818');paint.addColorStop(.13,'#506659');
    paint.addColorStop(.55,'#243630');paint.addColorStop(.95,'#486055');paint.addColorStop(1,'#111b17');
    g.fillStyle=paint;g.beginPath();g.moveTo(-23,-7);g.lineTo(-23,-52);
    g.quadraticCurveTo(-23,-56,-19,-56);g.lineTo(19,-56);
    g.quadraticCurveTo(23,-56,23,-52);g.lineTo(23,-7);g.fill();
    g.fillStyle='#342c1d';g.fillRect(-24,-55,48,4);
    g.fillStyle='#090f0d';g.fillRect(-21,-50,42,19);
    g.fillStyle='#263730';g.fillRect(-1,-50,2,19);
    for(var d=-1;d<=1;d+=2){
      g.save();g.scale(d,1);
      g.fillStyle='#34403b';g.fillRect(6,-39,8,7);
      g.fillStyle='#8cb5ac4a';g.beginPath();g.moveTo(2,-49);g.lineTo(18,-49);
      g.lineTo(3,-34);g.fill();
      g.strokeStyle='#101715';g.lineWidth=1.5;g.beginPath();
      g.moveTo(4,-32);g.lineTo(16,-40);g.moveTo(21,-47);g.lineTo(27,-45);g.lineTo(27,-37);g.stroke();
      g.fillStyle='#41534a';g.fillRect(26,-42,4,8);
      g.fillStyle=braking>0?'#ff9d20':'#9b5534';g.fillRect(14,-54,6,2.6);
      g.fillRect(18,-27,4,3);
      g.restore();
    }
    g.fillStyle='#aa8860';g.fillRect(-21,-29,42,2);
    g.fillStyle='#101312';g.fillRect(-10,-23,20,14);
    g.fillStyle='#88907c';
    for(var slat=0;slat<4;slat++)g.fillRect(-9,-22+slat*3,18,1);
    g.fillStyle='#121611';g.fillRect(-24,-9,48,5);
    g.fillStyle='#cc9443';g.fillRect(-6,-8,12,4);
    // Local glare on each sealed beam avoids a rectangular patch of
    // overexposed road and keeps the cab, mirrors and windshield legible.
    for(var lamp=-1;lamp<=1;lamp+=2){
      var cx=lamp*16,cy=-15;
      var halo=g.createRadialGradient(cx,cy,2,cx,cy,34);
      halo.addColorStop(0,'#fff9b9');halo.addColorStop(.17,'#ffdc7ca1');
      halo.addColorStop(.55,'#ffaa402e');halo.addColorStop(1,'#ffc46600');
      g.fillStyle=halo;g.fillRect(cx-34,cy-34,68,68);
      g.fillStyle='#fff6c6';g.beginPath();
      g.arc(cx,cy,Math.max(5,1.8/scale),0,6.29);g.fill();
    }
    g.restore();
  }

  // At a given projected depth the road centre is a quadratic in screen Y.
  // A tapered ribbon through the same curve matches the positions used by
  // collision cues and roadside sprites. The dashes can move sub-segment.
  function roadRibbon(g, lane, radius, from, to) {
    var a = Math.pow(1 - from, 1.82), b = Math.pow(1 - to, 1.82);
    var bend = state.roadCurve * 44;
    var left = VW * .5 + 10 * lane;
    var slope = 114 * lane - state.carX * CAMERA_TRAVEL;
    var x0 = left + slope*a + bend*(1-a)*(1-a);
    var x1 = left + slope*b + bend*(1-b)*(1-b);
    var xc = (x0+x1-bend*(a-b)*(a-b))*.5;
    var y0 = HORIZON_Y + (ROAD_BOTTOM_Y - HORIZON_Y)*a;
    var y1 = HORIZON_Y + (ROAD_BOTTOM_Y - HORIZON_Y)*b;
    var r0 = radius*(10+114*a), r1 = radius*(10+114*b), rc = (r0+r1)*.5;
    g.moveTo(x0-r0, y0);
    g.quadraticCurveTo(xc-rc,(y0+y1)*.5,x1-r1,y1);
    g.lineTo(x1+r1, y1);
    g.quadraticCurveTo(xc+rc,(y0+y1)*.5,x0+r0,y0);
    g.closePath();
  }

  var treeline;
  function drawTreeline(g, gap) {
    if (!treeline) {
      treeline = document.createElement('canvas');
      treeline.width = 232;
      treeline.height = 108;
      var ink = treeline.getContext('2d');
      ink.globalAlpha = .72;
      for (var i = 0; i < 18; i++) {
        var x = 116 + (i%2 ? 1 : -1)*(9 + 9*(i>>1));
        var h = 23 + (i*137%27) + i*3;
        ink.drawImage(teakSprite(i%5), x-h*.3,108-h,h*.6,h);
      }
    }
    g.drawImage(treeline, gap-116,HORIZON_Y-108);
  }

  function drawAsphalt(g, beamReach, hazardPulse) {
    var surface = g.createLinearGradient(0,HORIZON_Y,0,ROAD_BOTTOM_Y);
    var white = g.createLinearGradient(0,HORIZON_Y,0,ROAD_BOTTOM_Y);
    var amber = g.createLinearGradient(0,HORIZON_Y,0,ROAD_BOTTOM_Y);
    var warning = state.stalled ? hazardPulse : 0;
    var flash = state.lightningFlash > .2 ? state.lightningFlash*.75 : 0;
    var reach = Math.max(.22,beamReach);
    var scroll = state.roadScroll*.20;
    for (var step = 0; step <= 16; step++) {
      var z = step/16, pos = Math.pow(1-z,1.82);
      var light = Math.max(flash,1-z/reach);
      var shade = 22 + light*(state.highBeam ? 56 : 48);
      var wet = 2*Math.sin((z + scroll)*19);
      surface.addColorStop(pos,'rgb(' + Math.round(shade+wet+warning*42) + ',' +
        Math.round(shade*1.02+wet+warning*18) + ',' + Math.round(shade*(state.highBeam ? 1.08 : .92)+wet) + ')');
      if (!(step%2)) {
        white.addColorStop(pos,'rgba(218,224,212,'+(light*.69).toFixed(2)+')');
        amber.addColorStop(pos,'rgba(244,212,126,'+(light*.87).toFixed(2)+')');
      }
    }
    g.fillStyle = surface;
    g.beginPath();
    roadRibbon(g,0,1,0,1);
    g.fill();
    g.fillStyle = white;
    g.beginPath();
    roadRibbon(g,-.93,.009,0,1);
    roadRibbon(g,.93,.009,0,1);
    g.fill();
    g.fillStyle = amber;
    g.beginPath();
    for (var at = -(scroll%(2/7)); at < 1; at += 2/7) {
      var start = Math.max(0,at), end = Math.min(1,at + 1/7);
      if (start >= end) continue;
      roadRibbon(g,-.34,.008,start,end);
      roadRibbon(g,.34,.008,start,end);
    }
    g.fill();
  }

  // All edge fractures, grain and rain reflections are baked once. Keep the
  // very small moving ripple separate so the puddle stays in the asphalt.
  var hazardArt={};
  function bakeRoadHazard(log){
    var art=document.createElement('canvas');
    art.width=224;art.height=144;
    var g=art.getContext('2d');
    g.scale(4,4);g.translate(28,21);
    function path(color,w,line){
      var p=new Path2D(line);
      if(!w){g.fillStyle=color;g.fill(p);return}
      g.lineWidth=w;g.strokeStyle=color;g.stroke(p);
    }
    if(log){
      g.fillStyle='#0c0d0bd9';
      g.beginPath();g.ellipse(0,1,24,4,.06,0,6.29);g.fill();
      var shine=g.createLinearGradient(0,1,0,9);
      shine.addColorStop(0,'#be8b5666');shine.addColorStop(1,'#75492b00');
      g.fillStyle=shine;
      for(var wet=0;wet<13;wet++)g.fillRect(-20+wet*3.2,2,.8+wet%3,5+wet%5);
      g.rotate(.074);
      path('#301e12',0,'M-8 -8L-16 -19L-10 -17L-3 -8ZM6 -7L13 -17L20 -18L15 -16L12 -11L18 -12L11 -8Z');
      path('#e8be81',.85,'M-15 -18L-11 -17L-4 -9M8 -10L14 -17L18 -18');
      var bark=g.createLinearGradient(0,-12,0,1);
      ['#493822','#bd8856','#795337','#3a2415','#170f0b'].forEach(function(c,i){bark.addColorStop(i*.25,c)});
      path(bark,0,'M-23 -9L-20 -9L-22 -12L2 -11L18 -12L20 -.5L2 1L-19 0L-22 -3L-18 -4Z');
      g.lineCap='round';
      for(var j=0;j<44;j++){
        var x=-19+j*19%31,y=-10+j*13%10;
        g.strokeStyle=j%4?(j%2?'#24160d98':'#c5874588'):'#ffcf7980';
        g.lineWidth=.32+(j%4)*.12;g.beginPath();g.moveTo(x,y);
        g.quadraticCurveTo(x+3,y-.86,x+4+j%6,y-.32);g.stroke();
      }
      path('#ffdba3',.54,'M-18 -10L-4 -10M2 -10L14 -11M-14 -7L-11 -7');
      path('#798243',1.6,'M-18 -11L-10 -11M-2 -10L4 -10');
      path('#45321b',1.2,'M-4 -6Q1 -11 5 -6Q1 -4 -4 -6');
      g.translate(18,-6);
      g.fillStyle='#e4b371';g.beginPath();g.ellipse(0,0,4.4,6.2,0,0,6.29);g.fill();
      for(var ring=1;ring<=4;ring++){
        g.lineWidth=ring===4?1.6:.36;g.strokeStyle=ring===4?'#351b0c':'#82451a';
        g.beginPath();g.ellipse(-.2,.1,ring,ring*1.5,.1,0,6.29);g.stroke();
      }
      path('#5c3018',.9,'M-3 -4L-.5 -.5L-1 1M0 2L1 5');
    }else{
      path('#181915',.95,'M-15 -3L-22 -10L-26 -9M-16 4L-21 6L-24 10M19 -4L20 -8L26 -10M12 5L20 10L24 9M5 -6L11 -11');
      var rim='M-22 -1L-19 -5L-13 -6L-6 -9L1 -8L6 -10L14 -8L17 -5L23 -2L21 3L16 4L13 8L4 7L-2 9L-12 7L-18 4Z';
      path('#060e13',0,rim);
      path('#888982',2.1,rim);
      path('#d2d7c6',.75,'M-21 0L-18 -4L-11 -5M-12 6L-2 8L4 6M14 6L18 3L20 3');
      g.clip(new Path2D(rim));
      var rain=g.createLinearGradient(0,-5,0,8);
      rain.addColorStop(0,'#0b1012');rain.addColorStop(1,'#475458');
      g.fillStyle=rain;g.fillRect(-24,-2,48,12);
      for(var k=0;k<22;k++){
        g.fillStyle=k%4?'#030b10bd':'#e6d3a55c';
        g.fillRect(k%2?-8+k*k%10:9+k%4,-2+(k*7%14)*.8,1+k%4,.52);
      }
      path('#bacfd6',.75,'M-13 -2Q-11 1 -4 -1M2 4Q9 5 11 3M-16 2L-13 3');
    }
    return art;
  }
  function paintRoadHazard(g,kind,x,y,scale,t,alpha){
    var pic=hazardArt[kind]||(hazardArt[kind]=bakeRoadHazard(kind==='log'));
    g.save();g.globalAlpha=alpha;
    g.translate(x,y);g.scale(scale,scale);
    g.drawImage(pic,-28,-21,56,36);
    if(kind==='pothole'&&scale>.24){
      for(var j=0;j<2;j++){
        var age=(t*1.84+j*.5)%1;
        g.strokeStyle='#d6eaf0';g.globalAlpha=alpha*(1-age)*.85;
        g.lineWidth=.9;g.beginPath();
        g.ellipse(j?6:-8,j?-1:2,.8+8*age,.5+2.45*age,.02,.52,5.97);
        g.stroke();
      }
    }
    g.restore();
  }

  function renderScene() {
    state.mirrorSlip = aboutToSlip(state.backseat);
    if (window.AlasRoban3D?.present(dom.canvas, state)) return;
    if (document.body.classList.contains('hd-full')) document.body.classList.remove('hd-full', 'night-wide');
    if (state.service && state.mode === 'playing') return drawGarage();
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

    // A gap in the canopy follows the vanishing point.
    var gap = projectZ(1).cx;
    var fog = sctx.createRadialGradient(gap, HORIZON_Y-6, 4, gap, HORIZON_Y, 84);
    fog.addColorStop(0, progress > .90 ? '#d08b50' : '#72918b');
    fog.addColorStop(.46, '#354e4f');
    fog.addColorStop(1, 'rgba(15,28,30,0)');
    sctx.fillStyle = fog;
    sctx.fillRect(0,0,VW,HORIZON_Y);
    drawTreeline(sctx,gap);

    // 2. WET FOREST GROUND & CURVING PANTURA ASPHALT
    sctx.fillStyle = '#0c130f';
    sctx.fillRect(0, HORIZON_Y, VW, ROAD_BOTTOM_Y - HORIZON_Y + 8);
    drawAsphalt(sctx,beamReach,hazardPulse);

    // Oil-black wheel ruts and broken reflections in standing water.
    sctx.save();
    for (var rn = 0; rn < 124; rn++) {
      var rz = (100 + rn*.618034 - state.roadScroll*.20 % 1) % 1;
      var rp = projectZ(rz);
      var rx = ((rn*61)%123)/64 - .95;
      var inRut = Math.abs(Math.abs(rx)-.52)<.11;
      sctx.fillStyle = inRut ? 'rgba(3,7,12,.35)' :
        (rn%4 ? 'rgba(9,17,22,.27)' : 'rgba(186,207,206,.28)');
      sctx.fillRect(rp.cx+rx*rp.halfW, rp.y, (rn%7+2)*rp.scale, 1+rp.scale*.8);
    }
    for (var stake=0;stake<7;stake++) {
      var zStake = (2 + stake/7 - state.roadScroll*.20%1)%1;
      var sp = projectZ(zStake);
      for (var dir=-1;dir<=1;dir+=2) {
        var sx = sp.cx + dir*sp.halfW*1.04;
        sctx.fillStyle = '#78796a';
        sctx.fillRect(sx-2*sp.scale,sp.y-19*sp.scale,4*sp.scale,19*sp.scale);
        sctx.fillStyle = '#13181a';
        sctx.fillRect(sx-2*sp.scale,sp.y-17*sp.scale,4*sp.scale,8*sp.scale);
        sctx.fillStyle = dir > 0 ? '#ff7953' : '#ecc994';
        sctx.fillRect(sx-2*sp.scale,sp.y-15*sp.scale,4*sp.scale,Math.max(1,3*sp.scale));
      }
    }
    sctx.restore();

    // 3. SILHOUETTED TEAK TREES & KM MARKERS
    var sortedScenery = state.scenery.slice().sort(function (a, b) { return b.z - a.z; });
    for (var si = 0; si < sortedScenery.length; si++) {
      var tr = sortedScenery[si];
      var pt = projectZ(tr.z);
      var txPos = pt.cx + tr.side * pt.halfW * tr.offset;
      var trunkH = 178 * pt.scale * tr.height;
      if (txPos < -trunkH*.33 || txPos > VW+trunkH*.33) continue;
      sctx.save();
      sctx.translate(txPos,pt.y+2);
      sctx.scale(tr.side,1);
      sctx.globalAlpha = .99 - tr.z * .22;
      sctx.drawImage(teakSprite(Math.floor(tr.height*97)%5),-trunkH*.32,-trunkH,trunkH*.64,trunkH);
      sctx.restore();
    }

    // A roadside tyre repair shelter, projected with the shoulder stakes.
    // The shutters are open only on the last stretch out of the forest.
    var layBy=(state.roadScroll*.20+.18)%5;
    if(layBy<1){
      var bay=projectZ(1-layBy);
      sctx.save();
      sctx.translate(bay.cx-bay.halfW*1.14,bay.y);
      sctx.scale(bay.scale,bay.scale);
      sctx.globalAlpha=.42+beamReach*.55;
      sctx.fillStyle='#0b1010';sctx.fillRect(-78,-65,75,66);
      sctx.fillStyle=progress>.92?'#9e6337':'#36423b';sctx.fillRect(-71,-45,61,44);
      if(progress<=.92){
        sctx.fillStyle='#16221e';
        for(var rib=-43;rib<0;rib+=5)sctx.fillRect(-71,rib,61,2);
      }
      sctx.fillStyle='#121716';sctx.fillRect(-84,-73,87,10);
      for(var roof=-83;roof<2;roof+=7){
        sctx.fillStyle='#535749';sctx.fillRect(roof,-73,5,3);
      }
      sctx.fillStyle='#c3ae76';sctx.fillRect(-75,-65,71,16);
      sctx.fillStyle='#492619';sctx.font='bold 11px monospace';sctx.textAlign='center';
      sctx.fillText('TAMBAL BAN',-40,-53);
      sctx.fillStyle=progress>.92?'#ffe290':'#583827';sctx.fillRect(-30,-48,17,3);
      for(var tyre=0;tyre<2;tyre++){
        sctx.strokeStyle='#090c0c';sctx.lineWidth=6;sctx.beginPath();
        sctx.arc(-60+tyre*21,-11,10,0,6.29);sctx.stroke();
        sctx.strokeStyle='#6f7766';sctx.lineWidth=1;sctx.beginPath();
        sctx.arc(-60+tyre*21,-11,12,3.4,5.3);sctx.stroke();
      }
      sctx.restore();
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
    // Every obstacle moves at the same rate and spawns at the far end.
    for (var oi = state.obstacles.length - 1; oi >= 0; oi--) {
      var ob = state.obstacles[oi];
      var po = projectZ(ob.z);
      var ox = laneProjection(po,ob.laneX);
      var vis = litObstacle(ob.z);
      if (vis <= 0.04) continue;
      paintRoadHazard(sctx,ob.kind,ox,po.y,po.scale,t,vis);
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
      drawRoadFigure(gh.kind, gx, pg.y + 4 * pg.scale, pg.scale * 0.88, gVis, t);
    }

    // 6. PHANTOM ONCOMING TRUCK HEADLIGHTS
    if (state.truck.active) {
      var trk = state.truck;
      var pk = projectZ(trk.z);
      var txp = laneProjection(pk,trk.laneX);
      drawTruckBody(sctx,txp,pk.y,pk.scale,trk.braking);
    }

    drawConvoy(sctx,state.convoy,t);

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

      if (state.stalled && cr.z < .34) {
        var closeUp=clamp((.34-cr.z)/.075,0,1);
        if(closeUp<1)drawRoadFigure(cr.kind,cxPos,pc.y+4*cScale,cScale,cVis*(1-closeUp),t,cr);
        sctx.save();sctx.globalAlpha=closeUp;
        drawGlassVisitor(sctx,cr,cxPos,pc.y,cScale,t,closeUp);sctx.restore();
        // A hairline fracture spreads from the impact while the engine is dead.
        var split = Math.max(0,(.28-cr.z)/.22);
        sctx.strokeStyle='rgba(197,215,216,.54)';
        sctx.lineWidth=.65;
        for(var crack=0;crack<8;crack++){
          var angle=crack*.785;
          var reach=(36+(crack*13)%70)*split;
          var eye=pc.y-46*cScale;
          sctx.beginPath();
          sctx.moveTo(cxPos,eye);
          sctx.lineTo(cxPos+Math.cos(angle+.18)*reach*.6,eye+Math.sin(angle+.18)*reach*.6);
          sctx.lineTo(cxPos+Math.cos(angle)*reach,eye+Math.sin(angle)*reach);
          sctx.stroke();
        }
      } else {
        drawRoadFigure(cr.kind, cxPos, pc.y + 4 * cScale, cScale, cVis, t,cr);
      }
    }

    // 8. ROLLING ALAS ROBAN MIST & VOLUMETRIC FOG MOTES
    var mistDensity = (state.hardMode ? 0.43 : 0.32) + progress * 0.14;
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

    // Raindrops bead at the edges left untouched by the wiper blades.
    sctx.save();
    for(var bead=0;bead<59;bead++){
      var dropX=18+(bead*117)%207,dropY=38+(bead*19+t*(bead%5+1)*1.3)%164;
      if(dropX>44&&dropX<202&&dropY>130)continue;
      sctx.fillStyle='rgba(5,9,13,.48)';
      sctx.beginPath();sctx.ellipse(dropX,dropY,1.3,1.8+bead%2,.24,0,6.29);sctx.fill();
      sctx.fillStyle='rgba(195,207,194,.39)';sctx.fillRect(dropX,dropY-1,1,1);
    }
    sctx.restore();
    if (state.engine && state.engine.fog > .01) {
      // Condensation grows from the pillars inward but keeps the driving line readable.
      var dew = state.engine.fog;
      sctx.save();
      sctx.globalAlpha = dew;
      var mist = sctx.createRadialGradient(120,151,32,120,151,125);
      mist.addColorStop(0,'rgba(152,176,188,.02)');
      mist.addColorStop(1,'rgba(190,206,204,.72)');
      sctx.fillStyle = mist;
      sctx.fillRect(0,24,VW,ROAD_BOTTOM_Y-24);
      if (dew > .42) {
        sctx.globalAlpha = Math.min(.6,(dew-.42)*1.5);
        sctx.translate(40,101+Math.pow(dew,2)*38);
        sctx.rotate(-.37);
        sctx.fillStyle = '#203037';
        sctx.beginPath(); sctx.ellipse(0,0,12,16,.1,0,6.29); sctx.fill();
        for (var finger=0;finger<5;finger++) {
          sctx.beginPath();
          sctx.ellipse((finger-2)*6,[-18,-26,-29,-25,-7][finger],2,[9,12,15,12,8][finger],(finger-2)*.19,0,6.29);
          sctx.fill();
        }
      }
      sctx.restore();
    }
    sctx.save();drawDescent(sctx,t);sctx.restore();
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

    // A faded family photograph sways from the mirror mount. A passenger
    // appears in the picture whenever something settles on the rear bench.
    if(state.mirrorZoom<.68){
      sctx.save();sctx.globalAlpha=1-state.mirrorZoom/.68;
      sctx.translate(151,52);sctx.rotate(-state.steerAngle*.31+Math.sin(t*3.45)*.09+state.roadCurve*.09);
      sctx.strokeStyle='#211814';sctx.lineWidth=.9;
      sctx.beginPath();sctx.moveTo(-6,0);sctx.lineTo(0,31);sctx.lineTo(4,0);sctx.stroke();
      for(var bead=0;bead<9;bead++){
        sctx.fillStyle=bead%3===1?'#b79357':'#71402b';
        sctx.beginPath();sctx.arc(4-bead*.5,bead*3+7,1.36,0,6.29);sctx.fill();
      }
      sctx.fillStyle='#171616';sctx.fillRect(-11,32,25,29);
      sctx.fillStyle='#b1a282';sctx.fillRect(-12,30,24,29);
      sctx.fillStyle='#78958c';sctx.fillRect(-10,32,20,20);
      sctx.fillStyle='#5e4630';sctx.fillRect(-10,35,20,2);
      sctx.fillStyle='#242d29';sctx.fillRect(-10,37,20,15);
      sctx.fillStyle='#372723';sctx.font='italic bold 4px serif';sctx.textAlign='center';sctx.fillText('Bapak',-2,57);
      sctx.strokeStyle='#efe5cb66';sctx.lineWidth=.7;sctx.beginPath();
      sctx.moveTo(-11,41);sctx.lineTo(-1,44);sctx.lineTo(11,39);sctx.stroke();
      for (var family=-1;family<=1;family++) {
        if(family===0&&!state.backseat.active)continue;
        var px=family*6,py=family===1?45:40;
        sctx.fillStyle=family===0?'#0a0909':family<0?'#374847':'#ab8256';
        sctx.beginPath();sctx.moveTo(px-4,52);sctx.lineTo(px-4,py+5);
        sctx.quadraticCurveTo(px,py,px+4,py+5);sctx.lineTo(px+4,52);sctx.fill();
        sctx.fillStyle='#191514';sctx.beginPath();sctx.ellipse(px,py,3,4,.15,0,6.29);sctx.fill();
        sctx.fillStyle=family===0?'#ecdfb9':'#d6a275';
        sctx.beginPath();sctx.ellipse(px,py+.8,2,2.7,.1,0,6.29);sctx.fill();
        sctx.fillStyle='#261813';sctx.fillRect(px-2,py,4,.8);
        if(family<0){sctx.fillRect(px-3,py-5,6,2.5);sctx.fillRect(px-1,py+2,3,.8);}
      }
      sctx.restore();
    }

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

      var atGlass=state.stalled && state.crosser.active ? clamp((.34-state.crosser.z)/.095,0,1) : 0;
      var beamCx = VW * 0.5 - state.carX * 18 + state.roadCurve * 24;
      var beamCy = state.highBeam ? 174 : 206;
      var beamRadius = state.stalled ? (56 + hazardPulse * 24) : (state.highBeam ? 148 : 108);
      var beamPower = state.stalled
        ? (0.28 + hazardPulse * 0.32)
        : (state.highBeam ? 1.24 : 1.14) + state.cabinFlash * 0.40;
      if (state.vehicle?.lamp && state.mode === 'playing') {
        beamPower *= .76;
        beamRadius *= .86;
        beamCx -= 19;
      }
      var ambient = state.stalled
        ? 0.14
        : (state.mode === 'start' ? 0.42 : 0.36) + state.cabinFlash * 0.35 + (progress > 0.90 ? (progress - 0.90) * 1.4 : 0);

      if(atGlass>0){
        // Residual dashboard light returns from the damp cloth even between blinks.
        beamCy+=(185-beamCy)*atGlass;
        beamRadius+=(114-beamRadius)*atGlass;
        beamPower+=atGlass*(.30-hazardPulse*.24);
        ambient+=.13*atGlass;
      }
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
        chromaShift: atGlass>.55 ? 1 : caShift,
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

  var binnacle;
  function buildBinnacle(){
    var c=document.createElement('canvas');c.width=VW*2;c.height=132;
    var b=c.getContext('2d');b.scale(2,2);
    function rib(x,y,w,h,r,ink){
      b.beginPath();b.roundRect(x,y,w,h,r);b.fillStyle=ink;b.fill();
    }
    function metal(y,h,colors){
      var r=b.createLinearGradient(0,y,0,y+h);
      colors.forEach((v,i)=>r.addColorStop(i/(colors.length-1),v));return r;
    }
    var rim=metal(7,48,['#554a3b','#151815','#826244','#302018','#0b0d0d']);
    rib(0,1,VW,60,2,metal(0,60,['#6a6051','#282724','#161917','#0c0d0c']));
    for(var i=0;i<320;i++){
      b.fillStyle=i%3?'#0b08075e':'#a3946f3b';b.fillRect(i*19%239,i*i*13%59,1+i%3,.6);
    }
    // Recessed air vents inside the old vinyl cowl.
    for(var x of [3,199]){
      rib(x,12,38,30,5,'#575249');rib(x+1,13,36,28,4,'#0f100e');
      for(var j=0;j<5;j++)rib(x+3,16+j*5,32,2.7,1,metal(16+j*5,3,['#777565','#1e1d1b','#363731']));
      rib(x+18,13,2,28,1,'#191916');rib(x+13,22,12,4,1,'#615645');
    }
    rib(40,2,160,63,19,metal(2,60,['#625b49','#222522','#070909','#241e19']));
    rib(43,4,154,60,17,'#08090a');
    rib(46,6,148,54,15,rim);rib(47,7,146,52,14,'#080807');
    for(var spec of [[82,34,26,22],[174,31,18,12]]){
      var [cx,cy,size,tick]=spec;
      rib(cx-size,cy-size,size*2,size*2,size,rim);
      var dial=b.createRadialGradient(cx,cy,1,cx,cy,size);
      dial.addColorStop(0,'#181714');dial.addColorStop(.73,'#382717');dial.addColorStop(1,'#0b0908');
      rib(cx-size+2,cy-size+2,size*2-4,size*2-4,size-2,dial);
      for(var k=0;k<=tick;k++){
        b.save();b.translate(cx,cy);b.rotate((k/tick-.5)*(tick===12?2.12:3.85));
        b.fillStyle=k>tick*.83?'#b54e28':'#dcc59b';b.fillRect(-.44,3-size,.85,k%2?1.7:3.5);b.restore();
      }
    }
    rib(112,25,44,13,2,'#493720');rib(113,26,42,11,2,'#160f09');
    for(var u of [122,136,150]){rib(u-5,13,10,10,5,'#413627');rib(u-4,14,8,8,4,'#0a0806');}
    return c;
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
    // Narrow worn vinyl seams stay within the existing A-pillars.
    for(var side of [-1,1]){
      gctx.save();gctx.translate(side===1?0:VW,0);gctx.scale(side,1);
      gctx.strokeStyle=state.lightningFlash>.25?'#4d5958':'#272d29';gctx.lineWidth=1;
      gctx.beginPath();gctx.moveTo(22,25);gctx.lineTo(12,ROAD_BOTTOM_Y);gctx.stroke();
      gctx.fillStyle='#30322c';gctx.fillRect(17,65,3,2);gctx.fillRect(11,208,3,2);
      gctx.restore();
    }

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
    if(!binnacle)binnacle=buildBinnacle();
    gctx.drawImage(binnacle,0,dashY,VW,66);
    if(global.RobanClock&&!state.service)gctx.drawImage(global.RobanClock(state),VW-45,dashY+5,32,32);

    // Mechanical fuel gauge with a reserve band. Slight float movement
    // follows the moving car; the warning lamp uses the actual tank level.
    var tank=state.vehicle?.fuel ?? 70;
    gctx.save();gctx.translate(cx+54,dashY+31);
    gctx.lineWidth=2;gctx.strokeStyle='#967044';
    gctx.beginPath();gctx.arc(0,0,12,3.65,5.77);gctx.stroke();
    gctx.strokeStyle='#ef432b';gctx.beginPath();gctx.arc(0,0,12,3.65,4.14);gctx.stroke();
    gctx.font='bold 6px monospace';gctx.textAlign='center';gctx.textBaseline='alphabetic';
    gctx.fillStyle='#e5b770';gctx.fillText('E',-10,1);gctx.fillText('F',10,1);
    gctx.fillStyle=tank<=23?'#ff4930':'#947242';gctx.fillText('BBM',0,10);
    var floatAngle=3.65+2.12*clamp(tank/100+.018*Math.sin(t*3.2)*state.speedKmh/100,0,1);
    gctx.rotate(floatAngle);gctx.fillStyle='#feae50';gctx.fillRect(0,-.65,11,1.3);
    gctx.fillStyle='#9e7650';gctx.fillRect(-2,-2,4,4);
    gctx.restore();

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
    gctx.fillStyle='#c0995f';gctx.beginPath();gctx.arc(gx,gy,2.8,0,6.29);gctx.fill();
    gctx.fillStyle='#271d19';gctx.beginPath();gctx.arc(gx,gy,1.8,0,6.29);gctx.fill();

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

    // Rearward road projection with paired reflectors receding from the bumper.
    gctx.save();
    gctx.translate(mx+mw*.5,my+mh*.35);
    gctx.scale(mw/192,mh/92);
    gctx.beginPath();gctx.rect(-76,-18,152,39);gctx.clip();
    gctx.fillStyle='#343b37';gctx.beginPath();gctx.moveTo(-42,22);gctx.lineTo(-3,0);
    gctx.lineTo(3,0);gctx.lineTo(42,22);gctx.fill();
    for(var post=0;post<6;post++) {
      var depth=(2+post/6-state.roadScroll*.24%1)%1;
      for(var hand=-1;hand<=1;hand+=2){
        var postX=hand*(6+depth*51);
        gctx.fillStyle='#151d1a';gctx.fillRect(postX,-17,depth*4+1,17+depth*19);
        gctx.fillStyle='#c95c40';gctx.fillRect(postX,depth*16,2,1.2);
      }
    }
    gctx.fillStyle='rgba(12,10,14,.44)';
    for(var heater=-16;heater<20;heater+=7)gctx.fillRect(-76,heater,152,.6);
    gctx.restore();
    // Condensation creeps inward from the edges as eye contact persists.
    if (state.backseat.active && z > 0.42) {
      var mistW = mw * (0.08 + stareRatio * 0.34);
      for (var side = 0; side < 2; side++) {
        var sideX = side ? mx + mw : mx;
        var inward = side ? -1 : 1;
        var mist = gctx.createLinearGradient(sideX, my, sideX + inward * mistW, my);
        mist.addColorStop(0, 'rgba(186,212,203,.56)');
        mist.addColorStop(1, 'rgba(132,166,158,0)');
        gctx.fillStyle = mist;
        gctx.fillRect(sideX, my, inward * mistW, mh);
        gctx.fillStyle = 'rgba(205,236,217,.45)';
        for (var drop = 0; drop < 8; drop++) {
          var dripY = my + (drop * 31 + t * (5 + drop)) % mh;
          gctx.fillRect(sideX + inward * mistW * (0.12 + (drop * 7 % 9) * 0.08), dripY, 1, 2 + drop % 4);
        }
      }
    }

    if (state.memory?.trace>0) {
      gctx.save();gctx.globalAlpha=.34*Math.sin(Math.PI*state.memory.trace/2.2);
      gctx.fillStyle='#c8b7ad';gctx.font='bold 10px monospace';gctx.textAlign='center';
      gctx.translate(mx+mw/2,my+mh*.62);gctx.scale(-1,1);
      gctx.fillText(state.memory.errors?'SALAH JOK':'AYAH',0,0);gctx.restore();
    }
    // Rear bench headrest silhouettes
    var passenger=state.backseat;
    var transfer=passenger.active?clamp(1-(passenger.slide||0)/.48,0,1):1;
    var recoil=roadMotion.matches||global.NightOptions?.still?0:Math.sin(transfer*Math.PI);
    for(var cushion=0;cushion<3;cushion++){
      var shift=passenger.active?(cushion===passenger.from?-recoil:
        cushion===passenger.seat?transfer*recoil*1.7:0):0;
      var seatTop=my+mh*((cushion===1?.8:.64)+shift*.081);
      var seatLeft=mx+mw*(.12+.26*cushion);
      gctx.fillStyle=shift?'#3f3730':'#272b29';gctx.beginPath();
      gctx.roundRect(seatLeft,seatTop,mw*.24,mh*.42,mh*.085);gctx.fill();
      gctx.fillStyle='#0a0d0c';gctx.beginPath();
      gctx.roundRect(seatLeft+1,seatTop+1,mw*.24-2,mh*.42,mh*.08);gctx.fill();
      if(z>.18){
        gctx.fillStyle='#272724';
        gctx.fillRect(seatLeft+mw*.04,seatTop+mh*.07,.8,mh*.3);
        gctx.fillRect(seatLeft+mw*.20,seatTop+mh*.07,.8,mh*.3);
      }
      gctx.strokeStyle=shift?'#706651':'#2a2e28';gctx.lineWidth=1;
      gctx.beginPath();gctx.moveTo(seatLeft,seatTop+2);
      gctx.quadraticCurveTo(seatLeft+mw*.12,seatTop-4+mh*shift*.12,seatLeft+mw*.24,seatTop+2);gctx.stroke();
    }

    // Occasional eerie start-screen mirror flicker (subtle atmosphere!)
    var startTease = (state.mode === 'start' && Math.sin(t * 0.45) > 0.88);

    // Backseat Passenger inside mirror (2-frame 6 FPS anatomical chiaroscuro!)
    if (state.backseat.active || startTease) {
      var kind = state.backseat.active ? state.backseat.kind : 'kuntilanak';
      var b = state.backseat;
      var slide = Math.max(0,b.slide||0)/.48;
      var steady=roadMotion.matches||global.NightOptions?.still;
      var bend = steady?0:Math.sin(Math.PI*slide);
      var direction=slide?Math.sign(b.seat-b.from):0;
      var offset = b.active ? lerp(b.seat??1,b.from??1,slide*slide*(3-2*slide))-1 : 0;
      var headX = VW*.5+offset*mw*.26;
      var reach=b.active ? clamp(1-b.patience/3,0,1) : 0;
      var ready=steady?0:aboutToSlip(b);
      var gScale = lerp(.32,.89+stareRatio*.34,z)+reach*.14;
      var gBottomY = my + mh * lerp(1.16, 1.08 - stareRatio * 0.06, z);
      var gVis = state.backseat.active
        ? (z > 0.18 ? clamp(0.58 + z * 0.42, 0, 1) : 0.48)
        : 0.28;
      if (slide>0) {
        gctx.save();
        gctx.strokeStyle='rgba(196,204,187,.4)';
        for(var drag=0;drag<4;drag++){
          gctx.beginPath();gctx.moveTo(VW*.5+(b.from-1)*mw*.26,my+mh*(.35+drag*.055));
          gctx.quadraticCurveTo(headX,my+mh*.66,headX+2,my+mh*(.44+drag*.06));gctx.stroke();
        }
        gctx.restore();
      }
      gctx.save();gctx.translate(headX,gBottomY+bend*mh*.24);
      gctx.rotate(bend*Math.sign(b.seat-b.from||0)*.31+(b.seat===2?-1:1)*ready*.28);
      drawEntityPortrait(gctx,kind,0,0,gScale,gVis,t,b.active?.6+stareRatio*2.2:.4);
      gctx.restore();

      // Fingers curl over the front headrests on prolonged eye contact.
      if (z>.28) {
        gctx.save();
        gctx.translate(headX,my+mh*(.65+bend*.18));
        gctx.scale(mw/192,mh/92);
        for(var arm=-1;arm<=1;arm+=2){
          // The leading hand grips the next headrest while the other
          // stays planted until the passenger's weight crosses the seat.
          var leading=arm===direction;
          var grip=clamp((1-slide-(leading?0:.39))/.61,0,1);
          var handTravel=direction&&!steady?(b.seat-b.from)*.26*192*
            (grip*grip*(3-2*grip)-(1-slide*slide*(3-2*slide))):0;
          var release=steady?0:Math.sin(grip*Math.PI);
          gctx.save();gctx.translate(handTravel,0);gctx.scale(arm,1);gctx.translate(47,2-release*11);
          gctx.rotate(-release*.38);
          var amount=stareRatio*10+(steady?0:Math.sin(t*4)*1.5)+reach*9-ready*5-release*3;
          gctx.fillStyle='#292526';gctx.beginPath();gctx.ellipse(0,-1,11,4,-.1,0,6.29);gctx.fill();
          for(var f=0;f<4;f++){
            var root=f*5-8, len=Math.max(3,8+amount+(f===2?4:0)-release*f);
            gctx.beginPath();gctx.moveTo(root,-3);gctx.quadraticCurveTo(root-3,3,root-2,len);
            gctx.lineCap='round';gctx.lineWidth=3.8;gctx.strokeStyle='#514136';gctx.stroke();
            gctx.lineWidth=1;gctx.strokeStyle='#a48668';gctx.stroke();
            gctx.fillStyle='#9c8d7a';gctx.fillRect(root-3,len-2,2,4);
          }
          gctx.restore();
        }
        gctx.restore();
      }

      if(b.active && b.receipt){
        gctx.save();gctx.translate(headX,my+mh*.74);gctx.rotate(-.12);
        gctx.fillStyle='#e6cd93';gctx.fillRect(-9,-3,18,14);
        gctx.fillStyle='#453228';gctx.fillRect(-6,0,12,1);gctx.fillRect(-6,3,7,1);gctx.fillRect(-6,6,8,1);
        gctx.strokeStyle='#9e2920';gctx.lineWidth=1;gctx.beginPath();gctx.arc(5,5,3,0,Math.PI*2);gctx.stroke();
        gctx.restore();
      }

      if(b.active&&b.seenInMirror&&state.glassSeat>=0&&state.mirrorHeld){
        const targetX=VW*.5+(state.glassSeat-1)*mw*.26;
        gctx.strokeStyle='#ffda8b';gctx.lineWidth=1.1;
        gctx.strokeRect(targetX-.123*mw,my+3,.246*mw,mh-9);
        gctx.fillStyle='#ffda8b';gctx.fillRect(targetX-6,my+3,12,2);
      }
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
    if (window.Malam?.frame && !window.Malam.frame(nowMs)) { rafId = requestAnimationFrame(loop); return; }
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
  // Keep keyboard, button, gamepad and glass contacts independent. The
  // last release ends the action, even when two keys steer the same way.
  const driverHolds = new Map();
  const driverButtons = new Map();
  function resetDriver(){
    driverHolds.clear();
    clearGlass();pedal(false);
    state.steerLeft=state.steerRight=state.mirrorHeld=state.dragActive=false;
    state.dragPointerId=null;
    syncSystemButtonsUI();
  }
  function holdDriver(el,source){
    if(state.mode!=='playing'||state.stalled||state.service||el.disabled||driverHolds.has(source))return;
    driverHolds.set(source,el);
    driverButtons.get(el).onDown();
  }
  function releaseDriver(source){
    const el=driverHolds.get(source);
    if(!el)return;
    driverHolds.delete(source);
    for(const held of driverHolds.values())if(el===held)return;
    driverButtons.get(el).onUp();
  }
  function bindHoldButton(el, onDown, onUp) {
    if (!el) return;
    driverButtons.set(el,{onDown,onUp});
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      holdDriver(el,e.pointerId);
    });
    const release=e=>{if(driverHolds.get(e.pointerId)===el)releaseDriver(e.pointerId);};
    for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,release);
    el.addEventListener('blur',()=>{
      for(const key of ['enter',' '])if(driverHolds.get(key)===el)releaseDriver(key);
    });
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

    bindHoldButton($('btn-brake'),()=>pedal(true),()=>pedal(false));
    $('btn-brake').onclick=e=>{if(e.detail===0)pedal(!state.pads.down);};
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

    // A thumb can hold the real rear-view mirror while another steers.
    if (dom.canvas) {
      dom.canvas.addEventListener('pointerdown', function (e) {
        if (state.mode !== 'playing' || state.stalled || state.service) return;
        e.preventDefault();
        var glass=mirrorArea();
        if(insideGlass(e,glass)){
          if(glassTap!=null)return;
          if(state.mirrorHeld){
            const target=glassTarget(e,glass);
            if(target<0)return;
            glassTap=e.pointerId;
            state.glassSeat=target;
          }else{
            clearGlass();
            glassGrip={id:e.pointerId,x:e.clientX,y:e.clientY};
            holdDriver(dom.btnMirror,e.pointerId);
          }
          try{dom.canvas.setPointerCapture(e.pointerId);}catch(err){}
          return;
        }
        if(state.dragActive)return;
        state.dragActive = true;
        state.dragPointerId = e.pointerId;
        state.dragLastX = e.clientX;
        try { dom.canvas.setPointerCapture(e.pointerId); } catch (err) {}
      });
      dom.canvas.addEventListener('pointermove', function (e) {
        if(e.pointerId===glassTap || (e.pointerId===glassGrip?.id && glassTap==null)){
          const moved=e.pointerId===glassTap||Math.hypot(e.clientX-glassGrip.x,e.clientY-glassGrip.y)>11;
          state.glassSeat=moved?glassTarget(e,mirrorArea()):-1;
          return;
        }
        if (!state.dragActive || e.pointerId !== state.dragPointerId || state.mode !== 'playing' || state.stalled) return;
        var dx = e.clientX - state.dragLastX;
        state.dragLastX = e.clientX;
        var rect = dom.canvas.getBoundingClientRect();
        var normDelta = dx / Math.max(120, rect.width * 0.42);
        state.carX = clamp(state.carX + normDelta, -1.04, 1.04);
        state.steerAngle = clamp(normDelta * 8, -0.75, 0.75);
      });
      var endDrag = function (e) {
        if(e.pointerId===glassGrip?.id||e.pointerId===glassTap){
          const grip=e.pointerId===glassGrip?.id;
          // A moving visitor, lost capture, pause or a finger outside the
          // mirror cancels the aim. Never light a seat by guessing.
          const selected=state.glassSeat;
          const valid=e.type==='pointerup'&&selected>=0&&(!grip||glassTap==null)&&
            glassTarget(e,mirrorArea())===selected;
          state.glassSeat=-1;
          if(grip){clearGlass();releaseDriver(e.pointerId);}
          else glassTap=null;
          if(valid)triggerCabinLight(selected);
        }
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
      el.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        fn();
      });
      el.addEventListener('click', function (e) {
        if (e.detail !== 0) return;
        e.preventDefault();
        fn();
      });
    }

    // Car system switches
    bindTapButton(dom.btnHorn, triggerHorn);
    $('btn-gear').addEventListener('click', toggleGear);
    $('service-stop').onclick = parkCar;
    document.querySelectorAll('[data-job]').forEach(function (btn) {
      btn.onclick = function () { garageJob(btn.dataset.job); };
    });
    bindTapButton(dom.btnHighbeam, toggleHighBeam);
    bindHoldButton(
      dom.btnMirror,
      function () { setMirrorHeld(true); },
      function () { setMirrorHeld(false); }
    );
    bindTapButton(dom.btnCabinLight, triggerCabinLight);
    document.querySelectorAll('[data-seat]').forEach(function (button) {
      button.onclick = function () {triggerCabinLight(Number(button.dataset.seat));};
    });
    bindTapButton(dom.btnStarter, triggerStarterCrank);

    global.addEventListener('blur', resetDriver);

    const shortcuts=new Map([
      ['a',dom.btnSteerLeft],['arrowleft',dom.btnSteerLeft],
      ['d',dom.btnSteerRight],['arrowright',dom.btnSteerRight],
      ['w',dom.btnMirror],['arrowup',dom.btnMirror],['shift',dom.btnMirror],
      ['s',$('btn-brake')],['arrowdown',$('btn-brake')]
    ]);
    global.addEventListener('keydown', function (e) {
      if (state.mode !== 'playing' && state.mode !== 'paused') return;
      if(e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented||e.target?.matches?.('input,select,textarea,[contenteditable]'))return;
      const k=e.key.toLowerCase();
      if (k === 'escape' || k === '?') {
        e.preventDefault();
        if(e.repeat)return;
        if (state.mode === 'playing') pauseGame(true);
        else resumeGame();
        return;
      }
      if(state.mode!=='playing')return;
      // Native buttons (including the garage, starter and light switches)
      // must keep their own Space/Enter action when reached through Tab.
      if((k===' '||k==='enter')&&e.target?.matches?.('button,a[href]')){
        if(e.repeat)e.preventDefault();
        else if(driverButtons.has(e.target)){
          e.preventDefault();holdDriver(e.target,k);
        }
        return;
      }
      if(shortcuts.has(k)){
        e.preventDefault();
        if(!e.repeat)holdDriver(shortcuts.get(k),k);
        return;
      }
      if(e.repeat)return;
      if(k==='b'){
        if(state.service)garageJob('leave');
        else parkCar();
        return;
      }
      if(state.service)return;
      if(['1','2','3'].includes(k)&&!state.stalled)triggerCabinLight(Number(k)-1);
      else if(k==='g')toggleGear();
      else if(k==='h')triggerHorn();
      else if(k==='f')toggleHighBeam();
      else if(k===' '||k==='e'){
        e.preventDefault();
        if(state.stalled)triggerStarterCrank();
        else triggerCabinLight();
      }else if(k==='m'&&dom.btnMute)dom.btnMute.click();
    });
    global.addEventListener('keyup',e=>releaseDriver(e.key.toLowerCase()),true);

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
      var ownsParentPause = false;
      global.WarungIndieSDK.onParentCommand('pause', function (shouldPause) {
        if (shouldPause === ownsParentPause || (shouldPause && state.mode === 'paused')) return;
        ownsParentPause = shouldPause;
        if (shouldPause && state.mode === 'playing') pauseGame(true);
        else if (!shouldPause && state.mode === 'paused') resumeGame();
        else if (Audio) Audio.setPaused(shouldPause);
      });
    }
  }

  // ==================== BOOTSTRAP ====================
  function boot() {
    window.Malam?.dialogueWhen?.(()=>state.mode==='playing' && !state.service &&
      !state.stalled && !state.truck.active && !state.crosser.active && !state.backseat.active &&
      !state.convoy?.active && !state.pads?.warning && !state.mirrorHeld &&
      (!state.activeBend || state.activeBend.honored) && !state.obstacles.length);
    window.Malam?.incident?.(function (event) {
      if (state.mode!=='playing' || state.service || state.stalled) return;
      if(event.rare && state.pads){state.pads.ghost=2.6;state.engine.fog=Math.max(state.engine.fog,.58);}
      state.memory.echoes++;
      state.memory.trace = 2.2;
      if (event.rare && state.backseat.active && !state.backseat.seenInMirror && state.backseat.moves===0) shiftPassenger();
      if (!state.backseat.active && event.phase>2) state.nextBackseatTimer = Math.max(4,state.nextBackseatTimer-2);
    });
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
