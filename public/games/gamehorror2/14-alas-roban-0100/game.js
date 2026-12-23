/* ============================================================================
   ALAS ROBAN 01:00 — game.js
   First-Person Indonesian Night Driving & Rearview Mirror Horror
   Mobile-First 9:16 • 60 FPS Canvas 2D (<=360px) • Zero External Deps
   ============================================================================ */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'alas_roban_v1';
  var TARGET_KM = 10.0;
  var BASE_TITLE = 'ALAS ROBAN 01:00 — Jalur Hutan Malam';
  var LANES = [-0.72, 0, 0.72];

  var Audio = global.AlasRobanAudio;
  var FX = global.HorrorFX;
  var mic = (global.HorrorMic && typeof global.HorrorMic.create === 'function')
    ? global.HorrorMic.create()
    : null;
  var darkAdapt = (FX && FX.createDarkAdaptation) ? FX.createDarkAdaptation() : null;
  var peripheral = (FX && FX.createPeripheralController) ? FX.createPeripheralController() : null;

  // ==================== DOM REFERENCES ====================
  var $ = function (id) { return document.getElementById(id); };
  var dom = {
    shell: $('phone-shell'),
    radarTop: $('radar-top'),
    radarLeft: $('radar-left'),
    radarRight: $('radar-right'),

    screenStart: $('screen-start'),
    screenGame: $('screen-game'),
    screenGameover: $('screen-gameover'),
    screenVictory: $('screen-victory'),

    clockChip: $('clock-chip'),
    returningMsg: $('returning-msg'),
    startStats: $('start-stats'),
    btnHardMode: $('btn-hard-mode'),
    hardModeState: $('hard-mode-state'),
    btnMicToggle: $('btn-mic-toggle'),
    micToggleLabel: $('mic-toggle-label'),
    btnStart: $('btn-start'),

    hudKm: $('hud-km'),
    hudHardBadge: $('hud-hard-badge'),
    hudMicPill: $('hud-mic-pill'),
    hudMicDot: $('hud-mic-dot'),
    btnMute: $('btn-mute'),
    muteIcon: $('mute-icon'),
    btnHelp: $('btn-help'),
    kmBar: $('km-bar'),
    hudSpeed: $('hud-speed'),
    hullVal: $('hull-val'),
    hullBar: $('hull-bar'),
    sanityVal: $('sanity-val'),
    sanityBar: $('sanity-bar'),
    beamPill: $('beam-pill'),
    beamStatus: $('beam-status'),

    canvas: $('drive-canvas'),
    stageBanner: $('stage-banner'),
    mirrorAlert: $('mirror-alert'),
    mirrorAlertText: $('mirror-alert-text'),
    btnStarter: $('btn-starter'),
    starterLabel: $('starter-label'),

    driveStatusText: $('drive-status-text'),
    liveClockHud: $('live-clock-hud'),
    btnSteerLeft: $('btn-steer-left'),
    btnSteerRight: $('btn-steer-right'),
    btnHighbeam: $('btn-highbeam'),
    highbeamKicker: $('highbeam-kicker'),
    highbeamLabel: $('highbeam-label'),
    btnMirror: $('btn-mirror'),
    btnCabinLight: $('btn-cabin-light'),
    cabinKicker: $('cabin-kicker'),
    cabinLabel: $('cabin-label'),

    modalHelp: $('modal-help'),
    btnResume: $('btn-resume'),
    btnQuitStart: $('btn-quit-start'),

    gameoverTitle: $('gameover-title'),
    gameoverReason: $('gameover-reason'),
    gameoverSummary: $('gameover-summary'),
    btnRetry: $('btn-retry'),

    victoryTitle: $('victory-title'),
    victoryReason: $('victory-reason'),
    victorySummary: $('victory-summary'),
    btnReplay: $('btn-replay')
  };

  var ctx = dom.canvas ? dom.canvas.getContext('2d', { alpha: false }) : null;
  var W = 360;
  var H = 430;
  if (dom.canvas) {
    dom.canvas.width = W;
    dom.canvas.height = H;
  }

  // ==================== PERSISTENT SAVE ====================
  function loadSave() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        return {
          wins: parsed.wins || 0,
          kliwonWins: parsed.kliwonWins || 0,
          deaths: parsed.deaths || 0,
          bestKm: parsed.bestKm || 0,
          banishedTotal: parsed.banishedTotal || 0,
          penyeberangTotal: parsed.penyeberangTotal || 0,
          lastOutcome: parsed.lastOutcome || ''
        };
      }
    } catch (e) {}
    return {
      wins: 0, kliwonWins: 0, deaths: 0, bestKm: 0,
      banishedTotal: 0, penyeberangTotal: 0, lastOutcome: ''
    };
  }

  function writeSave(s) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) {}
  }

  var save = loadSave();

  // ==================== GAME STATE ====================
  var state = {
    mode: 'start', // 'start' | 'playing' | 'paused' | 'ending' | 'gameover' | 'victory'
    hardMode: false,
    t: 0,
    elapsed: 0,
    km: 0,
    lastMilestoneKm: 0,

    // Car physics & systems
    carX: 0,            // -1.0 .. +1.0 across road
    steerAngle: 0,      // visual steering wheel rotation
    speedKmh: 58,
    speedNorm: 1.0,
    hull: 100,
    sanity: 100,
    highBeam: false,
    mirrorHeld: false,
    mirrorZoom: 0,      // 0 .. 1 smooth interpolation
    cabinFlash: 0,      // 0 .. 1 interior light flash
    cabinCooldown: 0,
    hitFlash: 0,        // red impact overlay
    lightningFlash: 0,
    roadCurve: 0,
    roadCurveTarget: 0,
    curveTimer: 4,
    roadScroll: 0,

    // Wipers
    wiperPhase: 0,
    lastWiperDir: 1,

    // Input flags
    steerLeft: false,
    steerRight: false,
    dragActive: false,
    dragPointerId: null,
    dragLastX: 0,

    // Obstacles, roadside scenery & ghosts
    obstacles: [],
    nextObstacleTimer: 2.2,
    scenery: [],
    roadsideGhosts: [],
    nextRoadsideGhostTimer: 9.5,
    rainDrops: [],

    // Catch-22 #1: Penyeberang Putih + Stall
    crosser: {
      active: false,
      z: 1.0,
      x: -1.1,
      dir: 1,
      kind: 'kuntilanak',
      grace: 0,
      stalledByMe: false
    },
    nextCrosserTimer: 16,
    stalled: false,
    stallTimer: 0,
    stallMaxTime: 6.5,
    crankCount: 0,

    // Catch-22 #2: Backseat Passenger
    backseat: {
      active: false,
      kind: 'peeker_face',
      patience: 11.5,
      maxPatience: 11.5,
      stareTime: 0,
      seenInMirror: false,
      breathTimer: 0,
      groaned: false
    },
    nextBackseatTimer: 24,

    // Atmospheric false cues & lightning
    falseCueTimer: 14,
    lightningTimer: 19,
    bannerTimer: 0,

    // Run stats
    hazardsDodged: 0,
    hazardsHit: 0,
    penyeberangPassed: 0,
    backseatBanished: 0,
    stallsRecovered: 0,
    firstCrosserTipShown: false,
    firstBackseatTipShown: false
  };

  var rafId = null;
  var lastFrameMs = 0;
  var clockInterval = null;

  // ==================== UTILITIES ====================
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatRealClock() {
    var d = new Date();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function triggerShake(hard) {
    if (!dom.shell) return;
    dom.shell.classList.remove('shake-soft', 'shake-hard');
    void dom.shell.offsetWidth;
    dom.shell.classList.add(hard ? 'shake-hard' : 'shake-soft');
    if (Audio) Audio.vibrate(hard ? [55, 35, 90] : 28);
  }

  function showBanner(msg, variant, durationSec) {
    if (!dom.stageBanner) return;
    dom.stageBanner.textContent = msg;
    dom.stageBanner.className = 'stage-banner' + (variant ? ' ' + variant : '');
    state.bannerTimer = durationSec || 3.4;
  }

  function hideBanner() {
    if (!dom.stageBanner) return;
    dom.stageBanner.classList.add('hidden');
    state.bannerTimer = 0;
  }

  function setStatusLine(msg) {
    if (dom.driveStatusText) dom.driveStatusText.textContent = msg;
  }

  function flashSideRadar(side) {
    var el = side < 0 ? dom.radarLeft : dom.radarRight;
    if (!el) return;
    el.classList.add('flash');
    setTimeout(function () { el.classList.remove('flash'); }, 520);
  }

  function updateClockUI() {
    var realStr = formatRealClock();
    if (dom.clockChip) dom.clockChip.textContent = realStr + ' WIB';
    if (dom.liveClockHud) dom.liveClockHud.textContent = realStr;
  }

  function updateStartMetaUI() {
    if (dom.startStats) {
      dom.startStats.textContent =
        'Arsip Jalur: ' + save.wins + ' Lolos \u2022 ' +
        save.deaths + ' Kecelakaan \u2022 Rekor KM ' + save.bestKm.toFixed(1);
    }
    if (!dom.returningMsg) return;
    var h = new Date().getHours();
    var msg = '';
    if (save.lastOutcome === 'backseat') {
      msg = 'Spion tengah masih menyisakan bekas napas dari perjalananmu sebelumnya. Jangan menatapnya terlalu lama kali ini.';
    } else if (save.lastOutcome === 'stall') {
      msg = 'Aki mobil ini masih lemah setelah mogok di depan sosok putih tadi. Matikan Lampu Jauh sebelum terlambat.';
    } else if (save.lastOutcome === 'crash') {
      msg = 'Bumper depan masih penyok dari kecelakaan di KM ' + save.bestKm.toFixed(1) + '. Hutan Alas Roban tidak melupakanmu.';
    } else if (save.wins > 0) {
      msg = 'Kau sudah ' + save.wins + ' kali lolos dari Alas Roban. Tapi kenapa kau kembali menyetir di jam ' + formatRealClock() + ' WIB?';
    } else if (h >= 0 && h < 5) {
      msg = 'Jam lokalmu menunjuk ' + formatRealClock() + ' WIB. Jalur Alas Roban paling sunyi di jam seperti ini...';
    }
    if (msg) {
      dom.returningMsg.textContent = msg;
      dom.returningMsg.classList.remove('hidden');
    } else {
      dom.returningMsg.classList.add('hidden');
    }
  }

  function showScreen(target) {
    var list = [dom.screenStart, dom.screenGame, dom.screenGameover, dom.screenVictory];
    for (var i = 0; i < list.length; i++) {
      if (list[i]) list[i].classList.remove('active');
    }
    if (target) target.classList.add('active');
  }

  // ==================== SCENERY & RAIN INIT ====================
  function initScenery() {
    state.scenery = [];
    for (var i = 0; i < 22; i++) {
      state.scenery.push({
        z: i / 22,
        side: i % 2 === 0 ? -1 : 1,
        kind: (i % 5 === 0) ? 'teak' : 'pine',
        height: 0.8 + Math.random() * 0.55,
        offset: 1.18 + Math.random() * 0.55
      });
    }
    state.rainDrops = [];
    for (var r = 0; r < 52; r++) {
      state.rainDrops.push({
        x: Math.random() * W,
        y: Math.random() * 340,
        len: 8 + Math.random() * 14,
        spd: 310 + Math.random() * 210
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
    state.hitFlash = 0;
    state.lightningFlash = 0;
    state.roadCurve = 0;
    state.roadCurveTarget = 0;
    state.curveTimer = 4.5;
    state.roadScroll = 0;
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

    state.crosser = {
      active: false, z: 1.0, x: -1.1, dir: 1,
      kind: 'kuntilanak', grace: 0, stalledByMe: false
    };
    state.nextCrosserTimer = hard ? 13 : 16;
    state.stalled = false;
    state.stallTimer = 0;
    state.stallMaxTime = hard ? 5.0 : 6.6;
    state.crankCount = 0;

    state.backseat = {
      active: false, kind: 'peeker_face',
      patience: hard ? 8.5 : 11.5, maxPatience: hard ? 8.5 : 11.5,
      stareTime: 0, seenInMirror: false, breathTimer: 0, groaned: false
    };
    state.nextBackseatTimer = hard ? 17 : 22;

    state.falseCueTimer = 14;
    state.lightningTimer = 18;
    state.bannerTimer = 0;

    state.hazardsDodged = 0;
    state.hazardsHit = 0;
    state.penyeberangPassed = 0;
    state.backseatBanished = 0;
    state.stallsRecovered = 0;
    state.firstCrosserTipShown = false;
    state.firstBackseatTipShown = false;

    initScenery();
    if (peripheral) peripheral.reset();

    if (dom.radarTop) dom.radarTop.classList.remove('pulse');
    if (dom.radarLeft) dom.radarLeft.classList.remove('flash');
    if (dom.radarRight) dom.radarRight.classList.remove('flash');
    if (dom.btnStarter) dom.btnStarter.classList.add('hidden');
    if (dom.mirrorAlert) dom.mirrorAlert.classList.add('hidden');
    if (dom.modalHelp) dom.modalHelp.classList.add('hidden');
    if (dom.hudHardBadge) dom.hudHardBadge.classList.toggle('hidden', !hard);
    if (dom.hudMicPill) dom.hudMicPill.classList.toggle('hidden', !(mic && mic.isEnabled()));

    syncSystemButtonsUI();
    updateHudUI();
  }

  function startGame() {
    if (Audio) Audio.unlock();
    resetRunState();
    state.mode = 'playing';
    document.title = 'KM 0.0 — ALAS ROBAN 01:00';
    showScreen(dom.screenGame);

    if (Audio) {
      Audio.playStarterCrank(3, true);
      Audio.startDriveLoop();
    }

    showBanner('01:00 WIB \u2022 Memasuki jalur hutan Alas Roban. Hindari lubang & jaga nyali.', '', 4.0);
    setStatusLine('Gunakan Lampu Jauh untuk melihat lubang, matikan saat sosok putih melintas.');

    lastFrameMs = performance.now();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function pauseGame(showModal) {
    if (state.mode !== 'playing') return;
    state.mode = 'paused';
    state.steerLeft = false;
    state.steerRight = false;
    state.mirrorHeld = false;
    syncSystemButtonsUI();
    if (Audio) Audio.updateDrive(0, 0.2, 0, true);
    if (showModal && dom.modalHelp) dom.modalHelp.classList.remove('hidden');
  }

  function resumeGame() {
    if (state.mode !== 'paused') return;
    state.mode = 'playing';
    if (dom.modalHelp) dom.modalHelp.classList.add('hidden');
    lastFrameMs = performance.now();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function quitToStart() {
    state.mode = 'start';
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (Audio) Audio.stopDriveLoop();
    if (dom.modalHelp) dom.modalHelp.classList.add('hidden');
    if (dom.radarTop) dom.radarTop.classList.remove('pulse');
    document.title = BASE_TITLE;
    updateStartMetaUI();
    showScreen(dom.screenStart);
  }

  // ==================== PLAYER ACTIONS ====================
  function toggleHighBeam() {
    if (state.mode !== 'playing' || state.stalled) return;
    state.highBeam = !state.highBeam;
    if (Audio) Audio.playBeamToggle(state.highBeam);
    if (darkAdapt && state.highBeam) darkAdapt.triggerFlash(0.28);
    syncSystemButtonsUI();
    setStatusLine(state.highBeam
      ? 'Lampu Jauh AKTIF \u2014 lubang terlihat jelas, waspada Penyeberang Putih!'
      : 'Lampu Dekat \u2014 aman dari Penyeberang Putih, tapi jarak pandang pendek.');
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
      if (dom.btnStarter) dom.btnStarter.classList.add('hidden');
      if (darkAdapt) darkAdapt.triggerFlash(0.55);
      showBanner('MESIN MENYALA KEMBALI! Gas penuh tinggalkan sosok itu!', 'safe', 2.8);
      setStatusLine('Mesin hidup lagi! Tetap waspada di jalur berkabut.');
      syncSystemButtonsUI();
    } else {
      if (dom.starterLabel) {
        dom.starterLabel.textContent = '\uD83D\uDD11 STARTER MESIN (' + state.crankCount + '/3)';
      }
      setStatusLine('Mesin batuk-batuk... ketuk STARTER lagi! (' + state.crankCount + '/3)');
    }
  }

  function triggerCabinLight() {
    if (state.mode !== 'playing') return;
    // Also act as starter crank if engine is stalled so player never gets stuck!
    if (state.stalled) {
      triggerStarterCrank();
      return;
    }
    if (state.cabinCooldown > 0) return;

    state.cabinFlash = 1.0;
    state.cabinCooldown = 1.1;

    if (state.backseat.active && (state.mirrorHeld || state.backseat.seenInMirror)) {
      // Banish backseat passenger cleanly!
      state.backseat.active = false;
      state.backseat.stareTime = 0;
      state.backseat.seenInMirror = false;
      state.backseatBanished += 1;
      state.sanity = clamp(state.sanity + 8, 0, 100);
      if (dom.radarTop) dom.radarTop.classList.remove('pulse');
      if (dom.mirrorAlert) dom.mirrorAlert.classList.add('hidden');
      if (Audio) Audio.playCabinLight(true);
      if (darkAdapt) darkAdapt.triggerFlash(0.45);
      showBanner('Cahaya lampu kabin & doa mengusir penumpang gelap di kursi belakang!', 'safe', 3.0);
      setStatusLine('Kursi belakang kembali kosong... fokus ke jalanan depan.');
    } else if (state.backseat.active) {
      // Player hasn't checked mirror yet — glare only, hint to peek mirror!
      if (Audio) Audio.playCabinLight(false);
      if (darkAdapt) darkAdapt.triggerFlash(0.58);
      showBanner('Intip SPION TENGAH dulu untuk memastikan wujud di kursi belakang!', 'danger', 2.6);
      setStatusLine('Cahaya kabin menyilaukan kaca depan!');
    } else {
      // Empty cabin — brief blinding glare on windshield
      if (Audio) Audio.playCabinLight(false);
      if (darkAdapt) darkAdapt.triggerFlash(0.62);
      setStatusLine('Kursi belakang kosong... lampu kabin sempat menyilaukan kaca depan.');
    }

    syncSystemButtonsUI();
  }

  function syncSystemButtonsUI() {
    if (dom.btnHighbeam) {
      dom.btnHighbeam.classList.toggle('active', state.highBeam && !state.stalled);
      dom.btnHighbeam.setAttribute('aria-pressed', state.highBeam ? 'true' : 'false');
    }
    if (dom.highbeamKicker) {
      dom.highbeamKicker.textContent = state.highBeam ? 'AKTIF (JAUH)' : 'LAMPU DEKAT';
    }
    if (dom.highbeamLabel) {
      dom.highbeamLabel.textContent = state.highBeam ? 'MATIKAN JAUH' : 'LAMPU JAUH';
    }
    if (dom.btnMirror) {
      dom.btnMirror.classList.toggle('active', state.mirrorHeld);
      dom.btnMirror.classList.toggle('alert', state.backseat.active && !state.mirrorHeld);
      dom.btnMirror.setAttribute('aria-pressed', state.mirrorHeld ? 'true' : 'false');
    }
    if (dom.btnCabinLight) {
      dom.btnCabinLight.classList.toggle('active', state.cabinFlash > 0.15);
      dom.btnCabinLight.classList.toggle('urgent', state.stalled || (state.backseat.active && (state.mirrorHeld || state.backseat.seenInMirror)));
      if (dom.cabinKicker) dom.cabinKicker.textContent = state.stalled ? 'MESIN MOGOK' : 'USIR / DOA';
      if (dom.cabinLabel) dom.cabinLabel.textContent = state.stalled ? 'STARTER (' + state.crankCount + '/3)' : 'LAMPU KABIN';
    }
    if (dom.btnSteerLeft) dom.btnSteerLeft.classList.toggle('pressed', state.steerLeft);
    if (dom.btnSteerRight) dom.btnSteerRight.classList.toggle('pressed', state.steerRight);
  }

  // ==================== SPAWNERS & THREAT LOGIC ====================
  function spawnObstacle() {
    var laneIdx = Math.floor(Math.random() * 3);
    // Avoid impossible triple wall right on top of another obstacle
    var recentSame = false;
    for (var i = 0; i < state.obstacles.length; i++) {
      if (state.obstacles[i].z > 0.72 && state.obstacles[i].laneIdx === laneIdx) {
        recentSame = true;
      }
    }
    if (recentSame) laneIdx = (laneIdx + 1) % 3;

    var isLog = Math.random() < (state.km > 3 ? 0.45 : 0.3);
    state.obstacles.push({
      z: 1.0,
      laneIdx: laneIdx,
      laneX: LANES[laneIdx],
      kind: isLog ? 'log' : 'pothole',
      hit: false,
      passed: false
    });
  }

  function spawnRoadsideGhost() {
    var side = Math.random() < 0.5 ? -1 : 1;
    var kind = Math.random() < 0.52 ? 'pocong' : 'kuntilanak';
    state.roadsideGhosts.push({
      z: 0.98,
      side: side,
      kind: kind,
      chimePlayed: false
    });
  }

  function spawnCrosser() {
    if (state.stalled || state.crosser.active) return;
    var dir = Math.random() < 0.5 ? 1 : -1;
    state.crosser.active = true;
    state.crosser.z = 0.94;
    state.crosser.x = dir > 0 ? -1.15 : 1.15;
    state.crosser.dir = dir;
    state.crosser.kind = Math.random() < 0.55 ? 'kuntilanak' : 'pocong';
    state.crosser.grace = state.hardMode ? 1.35 : 1.65;
    state.crosser.stalledByMe = false;

    if (Audio) Audio.playVacuumSilence(2.0);
    flashSideRadar(dir > 0 ? -1 : 1);

    if (!state.firstCrosserTipShown) {
      state.firstCrosserTipShown = true;
      showBanner('Jangkrik mendadak diam... PENYEBERANG PUTIH di depan! MATIKAN LAMPU JAUH!', 'danger', 3.8);
    } else {
      showBanner('Kabut membeku... sosok putih menyeberangi jalan! Matikan Lampu Jauh!', 'danger', 3.0);
    }
    setStatusLine('PANTANGAN: Jangan sorot Penyeberang Putih dengan Lampu Jauh!');
  }

  function triggerStallByCrosser() {
    state.stalled = true;
    state.highBeam = false;
    state.stallMaxTime = state.hardMode ? 5.0 : 6.5;
    state.stallTimer = state.stallMaxTime;
    state.crankCount = 0;
    state.crosser.stalledByMe = true;
    state.crosser.x = clamp(state.carX * 0.4, -0.35, 0.35);

    // Clear active obstacles so player isn't hit unfairly upon restart
    state.obstacles = [];

    if (Audio) {
      Audio.playEngineStall();
      Audio.playKuntilanakLaugh(0, -0.4);
    }
    if (darkAdapt) darkAdapt.triggerFlash(0.82);
    triggerShake(true);

    if (dom.btnStarter) dom.btnStarter.classList.remove('hidden');
    if (dom.starterLabel) dom.starterLabel.textContent = '\uD83D\uDD11 STARTER MESIN (0/3)';
    showBanner('LAMPU JAUH MENYOROTNYA! MESIN MOGOK \u2014 KETUK STARTER 3\u00D7 CEPAT!', 'danger', 4.5);
    setStatusLine('MESIN MATI! Ketuk STARTER 3\u00D7 sebelum sosok itu mencapai kaca!');
    syncSystemButtonsUI();
  }

  function spawnBackseatPassenger() {
    if (state.backseat.active || state.stalled) return;
    var hard = state.hardMode;
    state.backseat.active = true;
    state.backseat.kind = Math.random() < 0.5 ? 'peeker_face' : 'kuntilanak';
    state.backseat.maxPatience = hard ? 8.6 : 11.8;
    state.backseat.patience = state.backseat.maxPatience;
    state.backseat.stareTime = 0;
    state.backseat.seenInMirror = false;
    state.backseat.breathTimer = 2.9;
    state.backseat.groaned = false;

    if (dom.radarTop) dom.radarTop.classList.add('pulse');
    if (Audio) Audio.playBackseatBreath(0.9);
    triggerShake(false);

    if (!state.firstBackseatTipShown) {
      state.firstBackseatTipShown = true;
      showBanner('Napas dingin tepat di belakang jok... TAHAN SPION lalu tekan LAMPU KABIN!', 'danger', 4.2);
    } else {
      showBanner('Ada yang ikut duduk di kursi belakang... cek SPION TENGAH!', 'danger', 3.0);
    }
    setStatusLine('RADAR MERAH ATAS: Tahan SPION TENGAH lalu tekan LAMPU KABIN / DOA!');
    syncSystemButtonsUI();
  }

  // ==================== ENDINGS ====================
  function triggerGameOver(causeKey, title, reason, ghostKind) {
    if (state.mode === 'ending' || state.mode === 'gameover' || state.mode === 'victory') return;
    state.mode = 'ending';
    state.steerLeft = false;
    state.steerRight = false;
    state.mirrorHeld = false;
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (Audio) {
      Audio.stopDriveLoop();
      Audio.playScare();
      Audio.vibrate([120, 40, 160, 40, 220]);
    }
    if (dom.radarTop) dom.radarTop.classList.remove('pulse');
    if (dom.btnStarter) dom.btnStarter.classList.add('hidden');
    if (dom.mirrorAlert) dom.mirrorAlert.classList.add('hidden');

    save.deaths += 1;
    if (state.km > save.bestKm) save.bestKm = Number(state.km.toFixed(1));
    save.banishedTotal += state.backseatBanished;
    save.penyeberangTotal += state.penyeberangPassed;
    save.lastOutcome = causeKey;
    writeSave(save);

    function showOver() {
      state.mode = 'gameover';
      document.title = 'TEWAS DI KM ' + state.km.toFixed(1) + ' — ALAS ROBAN';
      if (dom.gameoverTitle) dom.gameoverTitle.textContent = title;
      if (dom.gameoverReason) dom.gameoverReason.textContent = reason;
      if (dom.gameoverSummary) {
        dom.gameoverSummary.innerHTML =
          '<div class="sum-box"><span class="sum-k">JARAK TERCAPAI</span><span class="sum-v">KM ' + state.km.toFixed(1) + ' / 10</span></div>' +
          '<div class="sum-box"><span class="sum-k">MODE JALUR</span><span class="sum-v">' + (state.hardMode ? 'KLIWON' : 'NORMAL') + '</span></div>' +
          '<div class="sum-box"><span class="sum-k">SOSOK DIUSIR</span><span class="sum-v">' + state.backseatBanished + 'x</span></div>' +
          '<div class="sum-box"><span class="sum-k">PENYEBERANG</span><span class="sum-v">' + state.penyeberangPassed + 'x LOLOS</span></div>';
      }
      showScreen(dom.screenGameover);
    }

    if (FX && typeof FX.triggerCinematicScare === 'function') {
      FX.triggerCinematicScare({
        kind: ghostKind || 'kuntilanak',
        durationMs: 840,
        onDone: showOver
      });
    } else {
      showOver();
    }
  }

  function triggerVictory() {
    if (state.mode === 'ending' || state.mode === 'victory') return;
    state.mode = 'victory';
    state.km = TARGET_KM;
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (Audio) {
      Audio.stopDriveLoop();
      Audio.playVictoryDawn();
    }
    if (dom.radarTop) dom.radarTop.classList.remove('pulse');
    if (dom.btnStarter) dom.btnStarter.classList.add('hidden');
    if (dom.mirrorAlert) dom.mirrorAlert.classList.add('hidden');

    save.wins += 1;
    if (state.hardMode) save.kliwonWins += 1;
    save.bestKm = TARGET_KM;
    save.banishedTotal += state.backseatBanished;
    save.penyeberangTotal += state.penyeberangPassed;
    save.lastOutcome = 'win';
    writeSave(save);

    document.title = 'SELAMAT — KELUAR ALAS ROBAN';
    if (dom.victorySummary) {
      dom.victorySummary.innerHTML =
        '<div class="sum-box"><span class="sum-k">KONDISI MOBIL</span><span class="sum-v">' + Math.round(state.hull) + '%</span></div>' +
        '<div class="sum-box"><span class="sum-k">KEWARASAN</span><span class="sum-v">' + Math.round(state.sanity) + '%</span></div>' +
        '<div class="sum-box"><span class="sum-k">SOSOK DIUSIR</span><span class="sum-v">' + state.backseatBanished + 'x</span></div>' +
        '<div class="sum-box"><span class="sum-k">PENYEBERANG</span><span class="sum-v">' + state.penyeberangPassed + 'x LOLOS</span></div>';
    }
    showScreen(dom.screenVictory);
  }

  // ==================== MAIN UPDATE LOOP ====================
  function update(dt) {
    state.t += dt;
    state.elapsed += dt;
    var hard = state.hardMode;
    var progress = clamp(state.km / TARGET_KM, 0, 1);

    // 1. Banner & flash timers
    if (state.bannerTimer > 0) {
      state.bannerTimer -= dt;
      if (state.bannerTimer <= 0) hideBanner();
    }
    if (state.cabinFlash > 0) state.cabinFlash = Math.max(0, state.cabinFlash - dt * 1.45);
    if (state.cabinCooldown > 0) state.cabinCooldown = Math.max(0, state.cabinCooldown - dt);
    if (state.hitFlash > 0) state.hitFlash = Math.max(0, state.hitFlash - dt * 2.2);
    if (state.lightningFlash > 0) state.lightningFlash = Math.max(0, state.lightningFlash - dt * 2.8);
    if (darkAdapt) darkAdapt.update(dt);

    // 2. Smooth Rearview Mirror zoom interpolation
    var mirrorTarget = state.mirrorHeld ? 1 : 0;
    state.mirrorZoom += (mirrorTarget - state.mirrorZoom) * Math.min(1, dt * 11);

    // 3. Steering physics (buttons + drag + keyboard)
    var steerDir = (state.steerRight ? 1 : 0) - (state.steerLeft ? 1 : 0);
    if (!state.stalled) {
      var steerSpeed = hard ? 1.85 : 1.72;
      state.carX = clamp(state.carX + steerDir * steerSpeed * dt, -1.04, 1.04);
    }
    var targetWheel = steerDir * 0.65;
    state.steerAngle += (targetWheel - state.steerAngle) * Math.min(1, dt * 9);

    // 4. Road curvature & speed
    if (state.stalled) {
      state.speedNorm = Math.max(0, state.speedNorm - dt * 1.6);
    } else {
      var targetSpeedNorm = 1.0 - (1 - state.hull / 100) * 0.14;
      state.speedNorm += (targetSpeedNorm - state.speedNorm) * Math.min(1, dt * 1.8);
    }
    state.speedKmh = Math.round(state.speedNorm * (hard ? 64 : 59));

    // Distance progression: KM 0 -> 10 in ~192s (~3.2 mins real-time)
    var kmPerSec = (hard ? 0.055 : 0.0521) * state.speedNorm;
    state.km = Math.min(TARGET_KM, state.km + kmPerSec * dt);
    state.roadScroll += state.speedNorm * dt * 2.9;

    // Milestone flavor events every integer KM
    var wholeKm = Math.floor(state.km);
    if (wholeKm > state.lastMilestoneKm && wholeKm < TARGET_KM) {
      state.lastMilestoneKm = wholeKm;
      document.title = 'KM ' + wholeKm + '.0 — ALAS ROBAN 01:00';
      if (wholeKm === 3) {
        if (Audio) Audio.playRoadsideGamelan(-1);
        showBanner('KM 3 \u2022 Tanjakan Kabut Pekat. Suara gamelan samar dari dalam hutan jati...', '', 3.6);
      } else if (wholeKm === 6) {
        if (Audio) Audio.playRoadsideGamelan(1);
        showBanner('KM 6 \u2022 Tikungan Maut & Pohon Keramat. Hujan makin deras!', '', 3.6);
      } else if (wholeKm === 9) {
        if (Audio) Audio.playRoadsideGamelan(-1);
        showBanner('KM 9 \u2022 1 kilometer lagi menuju Gerbang Pantura! Jangan lengah!', 'safe', 3.8);
      }
    }

    if (state.km >= TARGET_KM) {
      triggerVictory();
      return;
    }

    // Dynamic road curve
    state.curveTimer -= dt;
    if (state.curveTimer <= 0) {
      state.curveTimer = 3.8 + Math.random() * 4.5;
      var maxC = 0.55 + progress * 0.45;
      state.roadCurveTarget = (Math.random() * 2 - 1) * maxC;
    }
    state.roadCurve += (state.roadCurveTarget - state.roadCurve) * Math.min(1, dt * 0.85);

    // 5. Windshield wipers animation + rubber swish audio
    if (!state.stalled) {
      var wiperRate = 2.6 + progress * 0.7;
      state.wiperPhase += dt * wiperRate;
      var dirNow = Math.cos(state.wiperPhase) >= 0 ? 1 : -1;
      if (dirNow !== state.lastWiperDir) {
        state.lastWiperDir = dirNow;
        if (Audio) Audio.playWiperSwish(dirNow);
      }
    }

    // 6. Scenery scroll
    for (var s = 0; s < state.scenery.length; s++) {
      var sc = state.scenery[s];
      sc.z -= dt * 0.58 * state.speedNorm;
      if (sc.z <= 0.01) {
        sc.z += 1.0;
        sc.height = 0.78 + Math.random() * 0.58;
        sc.offset = 1.15 + Math.random() * 0.6;
      }
    }

    // Rain animation
    for (var r = 0; r < state.rainDrops.length; r++) {
      var rd = state.rainDrops[r];
      rd.y += rd.spd * dt * (0.65 + state.speedNorm * 0.55);
      rd.x += (-28 - state.roadCurve * 35) * dt;
      if (rd.y > 346) {
        rd.y = -12;
        rd.x = Math.random() * (W + 40);
      }
      if (rd.x < -20) rd.x += W + 40;
    }

    // 7. Obstacles (Potholes & Fallen Logs)
    if (!state.stalled && !state.crosser.active) {
      state.nextObstacleTimer -= dt;
      if (state.nextObstacleTimer <= 0 && state.km < 9.75) {
        spawnObstacle();
        var baseGap = hard ? 1.85 : 2.35;
        state.nextObstacleTimer = Math.max(1.05, baseGap - progress * 0.62) + Math.random() * 0.75;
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
          showBanner(
            ob.kind === 'log' ? 'BRAK! Menabrak batang jati tumbang!' : 'DUG! Terperosok lubang dalam Alas Roban!',
            'danger', 2.0
          );
          if (state.hull <= 0) {
            triggerGameOver(
              'crash',
              'MOBIL TERPEROSOK KE JURANG',
              'Ban pecah dan as roda patah di KM ' + state.km.toFixed(1) + '. Warga pagi harinya hanya menemukan mobilmu terbalik dengan mesin masih berasap dan pintu kemudi terbuka.',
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

    // 8. Roadside Ghosts (Pocong / Kuntilanak under trees)
    if (!state.stalled) {
      state.nextRoadsideGhostTimer -= dt;
      if (state.nextRoadsideGhostTimer <= 0 && state.km > 0.7 && state.km < 9.6) {
        spawnRoadsideGhost();
        state.nextRoadsideGhostTimer = (hard ? 8.5 : 11.5) + Math.random() * 8.0;
      }
    }
    for (var g = state.roadsideGhosts.length - 1; g >= 0; g--) {
      var rg = state.roadsideGhosts[g];
      rg.z -= dt * 0.42 * state.speedNorm;
      if (!rg.chimePlayed && rg.z < 0.6) {
        rg.chimePlayed = true;
        if (Audio) Audio.playRoadsideGamelan(rg.side);
        flashSideRadar(rg.side);
      }
      if (rg.z <= 0.02) {
        state.roadsideGhosts.splice(g, 1);
      }
    }

    // 9. Catch-22 #1: Penyeberang Putih + Engine Stall
    if (!state.stalled) {
      if (!state.crosser.active) {
        state.nextCrosserTimer -= dt;
        if (state.nextCrosserTimer <= 0 && state.km > 1.2 && state.km < 9.55 && !state.backseat.active) {
          spawnCrosser();
          state.nextCrosserTimer = (hard ? 18 : 24) + Math.random() * 9;
        }
      } else {
        var cr = state.crosser;
        cr.z -= dt * (hard ? 0.24 : 0.20) * Math.max(0.35, state.speedNorm);
        cr.x += cr.dir * dt * (hard ? 0.56 : 0.46);
        if (cr.grace > 0) cr.grace -= dt;

        // Check if player keeps High-Beam ON after fair grace telegraph
        if (state.highBeam && cr.grace <= 0 && cr.z < 0.78 && cr.z > 0.14 && Math.abs(cr.x) < 0.92) {
          triggerStallByCrosser();
        } else if (cr.z <= 0.08 || Math.abs(cr.x) > 1.45) {
          cr.active = false;
          state.penyeberangPassed += 1;
          state.sanity = clamp(state.sanity + 4, 0, 100);
          showBanner('Penyeberang Putih berlalu di balik kabut... mesin tetap aman.', 'safe', 2.4);
          setStatusLine('Selamat melewati Penyeberang Putih.');
        }
      }
    } else {
      // Stalled countdown! Penyeberang Putih lurches toward windshield
      state.stallTimer -= dt;
      var stallProg = 1 - clamp(state.stallTimer / state.stallMaxTime, 0, 1);
      state.crosser.z = lerp(0.55, 0.06, stallProg);
      state.crosser.x = lerp(state.crosser.x, 0, dt * 1.4);

      if (state.stallTimer <= 0) {
        triggerGameOver(
          'stall',
          'MESIN TAK PERNAH MENYALA LAGI',
          'Kegelapan menelan kabin di KM ' + state.km.toFixed(1) + '. Kaca depan retak dari luar saat sosok putih itu menempelkan wajahnya tepat di hadapanmu.',
          state.crosser.kind
        );
        return;
      }
    }

    // 10. Catch-22 #2: Backseat Passenger & Rearview Mirror Stare Limit
    if (!state.backseat.active) {
      if (!state.stalled && !state.crosser.active) {
        state.nextBackseatTimer -= dt;
        if (state.nextBackseatTimer <= 0 && state.km > 1.7 && state.km < 9.5) {
          spawnBackseatPassenger();
          state.nextBackseatTimer = (hard ? 17 : 23) + Math.random() * 9;
        }
      }
      if (dom.mirrorAlert) dom.mirrorAlert.classList.add('hidden');
    } else {
      var bs = state.backseat;
      bs.patience -= dt;
      bs.breathTimer -= dt;
      if (bs.breathTimer <= 0) {
        bs.breathTimer = 3.0;
        if (Audio) Audio.playBackseatBreath(0.82 + (1 - bs.patience / bs.maxPatience) * 0.3);
      }

      if (state.mirrorZoom > 0.58) {
        bs.seenInMirror = true;
        bs.stareTime += dt;
        if (dom.mirrorAlert) {
          dom.mirrorAlert.classList.remove('hidden');
          if (dom.mirrorAlertText) {
            var rem = Math.max(0, 2.5 - bs.stareTime);
            dom.mirrorAlertText.textContent = bs.stareTime > 1.35
              ? 'JANGAN TATAP! TEKAN LAMPU KABIN! (' + rem.toFixed(1) + 'd)'
              : 'SOSOK DI BELAKANG \u2014 TEKAN LAMPU KABIN / DOA!';
          }
        }
        if (bs.stareTime >= 1.35 && !bs.groaned) {
          bs.groaned = true;
          if (Audio) Audio.playBackseatGroan();
          triggerShake(false);
        }
        // PANTANGAN: Staring > 2.5s without banishing!
        if (bs.stareTime >= 2.5) {
          var shock = hard ? 52 : 38;
          state.sanity = Math.max(0, state.sanity - shock);
          bs.active = false;
          bs.stareTime = 0;
          bs.seenInMirror = false;
          if (dom.radarTop) dom.radarTop.classList.remove('pulse');
          if (dom.mirrorAlert) dom.mirrorAlert.classList.add('hidden');
          if (Audio) Audio.playScare();
          triggerShake(true);
          if (darkAdapt) darkAdapt.triggerFlash(0.72);
          showBanner('KAU MENATAPNYA TERLALU LAMA! Ia menerjang ke spion tengah!', 'danger', 3.2);
          if (state.sanity <= 0) {
            triggerGameOver(
              'backseat',
              'PENUMPANG GELAP MENGAMBIL ALIH',
              'Tatapanmu terkunci di spion tengah di KM ' + state.km.toFixed(1) + '. Dua tangan dingin menutup matamu dari kursi belakang saat kemudi berbelok ke pepohonan.',
              bs.kind
            );
            return;
          }
          syncSystemButtonsUI();
        }
      } else {
        bs.stareTime = Math.max(0, bs.stareTime - dt * 1.5);
        if (dom.mirrorAlert) dom.mirrorAlert.classList.add('hidden');
      }

      // Ignored backseat passenger too long!
      if (bs.active && bs.patience <= 0) {
        var drain = hard ? 56 : 44;
        state.sanity = Math.max(0, state.sanity - drain);
        bs.active = false;
        bs.seenInMirror = false;
        if (dom.radarTop) dom.radarTop.classList.remove('pulse');
        if (dom.mirrorAlert) dom.mirrorAlert.classList.add('hidden');
        if (Audio) Audio.playScare();
        triggerShake(true);
        showBanner('Tangan dingin mencengkeram bahumu dari kursi belakang!', 'danger', 3.2);
        if (state.sanity <= 0) {
          triggerGameOver(
            'backseat',
            'KAU TIDAK MENYETIR SENDIRIAN',
            'Sosok di kursi belakang membisikkan namamu tepat di telinga di KM ' + state.km.toFixed(1) + '. Mobil ditemukan menyala di pinggir hutan tanpa pengemudi.',
            bs.kind
          );
          return;
        }
        syncSystemButtonsUI();
      }
    }

    // 11. Opt-in HorrorMic: gasping while backseat passenger or stall spikes panic!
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
        showBanner('Suaramu tertangkap mikrofon kabin... sesuatu di belakang menoleh!', 'danger', 2.4);
        if (state.sanity <= 0) {
          triggerGameOver(
            'backseat',
            'NAPASMU MENUNJUKKAN KETAKUTANMU',
            'Teriakanmu di dalam kabin memancing penumpang gelap di KM ' + state.km.toFixed(1) + '.',
            'kuntilanak'
          );
          return;
        }
      }
    }

    // 12. Atmospheric false cues, distant lightning & peripheral side-window apparitions
    state.falseCueTimer -= dt;
    if (state.falseCueTimer <= 0 && !state.stalled) {
      state.falseCueTimer = (hard ? 11 : 16) + Math.random() * 11;
      if (Audio) Audio.playFalseCue();
    }

    state.lightningTimer -= dt;
    if (state.lightningTimer <= 0 && state.km > 2.2) {
      state.lightningTimer = 17 + Math.random() * 18;
      state.lightningFlash = 1.0;
      if (Audio) Audio.playThunder();
      if (darkAdapt) darkAdapt.triggerFlash(0.32);
    }

    // Compute live tension 0..1
    var tension = clamp(
      progress * 0.28 +
      (1 - state.sanity / 100) * 0.42 +
      (state.stalled ? 0.55 : 0) +
      (state.backseat.active ? 0.38 : 0) +
      (state.crosser.active ? 0.32 : 0),
      0, 1
    );

    if (peripheral) {
      peripheral.update(dt, tension, steerDir);
    }

    if (Audio) {
      var rainLvl = 0.45 + progress * 0.45;
      Audio.updateDrive(state.speedNorm, rainLvl, tension, state.stalled);
    }

    updateHudUI();
  }

  function updateHudUI() {
    if (dom.hudKm) dom.hudKm.textContent = 'KM ' + state.km.toFixed(1) + ' / ' + TARGET_KM.toFixed(1);
    if (dom.kmBar) dom.kmBar.style.width = ((state.km / TARGET_KM) * 100).toFixed(1) + '%';
    if (dom.hudSpeed) dom.hudSpeed.textContent = state.speedKmh + ' KM/J';

    var hullInt = Math.round(state.hull);
    if (dom.hullVal) dom.hullVal.textContent = hullInt + '%';
    if (dom.hullBar) {
      dom.hullBar.style.width = hullInt + '%';
      dom.hullBar.classList.toggle('low', hullInt <= 35);
    }

    var sanInt = Math.round(state.sanity);
    if (dom.sanityVal) dom.sanityVal.textContent = sanInt + '%';
    if (dom.sanityBar) {
      dom.sanityBar.style.width = sanInt + '%';
      dom.sanityBar.classList.toggle('low', sanInt <= 35);
    }

    if (dom.beamPill && dom.beamStatus) {
      dom.beamPill.classList.remove('low', 'high', 'stalled');
      if (state.stalled) {
        dom.beamPill.classList.add('stalled');
        dom.beamStatus.textContent = 'MOGOK';
      } else if (state.highBeam) {
        dom.beamPill.classList.add('high');
        dom.beamStatus.textContent = 'JAUH';
      } else {
        dom.beamPill.classList.add('low');
        dom.beamStatus.textContent = 'DEKAT';
      }
    }
  }

  // ==================== PERSPECTIVE PROJECTION HELPERS ====================
  var HORIZON_Y = 186;
  var ROAD_BOTTOM_Y = 344;

  function projectZ(z) {
    // Nonlinear depth curve so objects accelerate convincingly as they near bumper
    var p = 1 - clamp(z, 0, 1);
    var persp = Math.pow(p, 1.85);
    var y = HORIZON_Y + (ROAD_BOTTOM_Y - HORIZON_Y) * persp;
    var halfW = 14 + 162 * persp;
    var centerX = W * 0.5 - state.carX * 92 * persp + state.roadCurve * (1 - persp) * (1 - persp) * 64;
    return { y: y, halfW: halfW, cx: centerX, scale: 0.12 + 0.88 * persp, persp: persp };
  }

  // ==================== RENDER PIPELINE (60 FPS CANVAS 2D) ====================
  function render() {
    if (!ctx) return;
    var t = state.t;
    var progress = clamp(state.km / TARGET_KM, 0, 1);
    var tension = clamp(
      progress * 0.25 +
      (1 - state.sanity / 100) * 0.45 +
      (state.stalled ? 0.55 : 0) +
      (state.backseat.active ? 0.35 : 0),
      0, 1
    );

    ctx.save();

    // Subtle bumpy engine & wet asphalt vibration
    var bumpY = state.stalled ? 0 : Math.sin(t * 28) * 0.65 * state.speedNorm;
    ctx.translate(0, bumpY);

    // 1. NIGHT SKY & MISTY HORIZON
    var skyG = ctx.createLinearGradient(0, 0, 0, HORIZON_Y + 14);
    var litSky = state.lightningFlash * 0.38;
    skyG.addColorStop(0, litSky > 0.05 ? 'rgba(62,78,86,1)' : '#020403');
    skyG.addColorStop(0.65, litSky > 0.05 ? 'rgba(42,56,58,1)' : '#060c0a');
    skyG.addColorStop(1, progress > 0.94 ? '#2b1e10' : '#0d1713');
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, W, HORIZON_Y + 20);

    // Distant Pantura exit orange streetlamps at KM >= 9.3!
    if (progress > 0.92) {
      var exitGlow = clamp((progress - 0.92) / 0.08, 0, 1);
      var vp = projectZ(1.0);
      var exG = ctx.createRadialGradient(vp.cx, HORIZON_Y - 4, 4, vp.cx, HORIZON_Y, 96 * exitGlow + 20);
      exG.addColorStop(0, 'rgba(255, 186, 86, ' + (0.68 * exitGlow).toFixed(2) + ')');
      exG.addColorStop(0.5, 'rgba(220, 120, 42, ' + (0.28 * exitGlow).toFixed(2) + ')');
      exG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = exG;
      ctx.fillRect(0, 60, W, 150);
    }

    // Distant jagged pine/teak forest treeline silhouette
    ctx.fillStyle = state.lightningFlash > 0.25 ? '#101a17' : '#040806';
    ctx.beginPath();
    ctx.moveTo(0, HORIZON_Y + 2);
    for (var tx = 0; tx <= W; tx += 12) {
      var hTree = 16 + Math.abs(Math.sin(tx * 0.11 + state.roadCurve * 1.4)) * 28 + ((tx % 24 === 0) ? 10 : 0);
      ctx.lineTo(tx, HORIZON_Y - hTree);
    }
    ctx.lineTo(W, HORIZON_Y + 2);
    ctx.closePath();
    ctx.fill();

    // 2. GROUND & WET CURVING ASPHALT ROAD (Segmented strips for crisp curves)
    ctx.fillStyle = '#040705';
    ctx.fillRect(0, HORIZON_Y, W, ROAD_BOTTOM_Y - HORIZON_Y + 8);

    var SEGMENTS = 22;
    var hazardPulse = state.stalled ? (Math.sin(t * 10) > 0 ? 1 : 0.15) : 0;
    var beamReach = state.stalled ? (0.22 + hazardPulse * 0.14) : (state.highBeam ? 0.96 : 0.56);

    for (var seg = SEGMENTS; seg >= 1; seg--) {
      var zFar = seg / SEGMENTS;
      var zNear = (seg - 1) / SEGMENTS;
      var pFar = projectZ(zFar);
      var pNear = projectZ(zNear);

      // Lighting intensity at this depth
      var lightAmt = clamp(1 - (zFar / Math.max(0.18, beamReach)), 0, 1);
      if (state.lightningFlash > 0.2) lightAmt = Math.max(lightAmt, state.lightningFlash * 0.65);

      var shade = Math.round(9 + lightAmt * (state.highBeam ? 44 : 30));
      var rC = state.stalled ? Math.round(shade + hazardPulse * 24) : shade;
      var gC = state.stalled ? Math.round(shade * 0.72 + hazardPulse * 10) : Math.round(shade * 1.04);
      var bC = Math.round(shade * (state.highBeam ? 1.12 : 0.95));

      // Wet asphalt polygon
      ctx.fillStyle = 'rgb(' + rC + ',' + gC + ',' + bC + ')';
      ctx.beginPath();
      ctx.moveTo(pFar.cx - pFar.halfW, pFar.y);
      ctx.lineTo(pFar.cx + pFar.halfW, pFar.y);
      ctx.lineTo(pNear.cx + pNear.halfW, pNear.y + 1);
      ctx.lineTo(pNear.cx - pNear.halfW, pNear.y + 1);
      ctx.closePath();
      ctx.fill();

      // Road shoulder white/muddy edge lines
      if (lightAmt > 0.08) {
        ctx.strokeStyle = 'rgba(195, 206, 198, ' + (lightAmt * 0.42).toFixed(2) + ')';
        ctx.lineWidth = Math.max(1, pNear.scale * 2.5);
        ctx.beginPath();
        ctx.moveTo(pFar.cx - pFar.halfW * 0.93, pFar.y);
        ctx.lineTo(pNear.cx - pNear.halfW * 0.93, pNear.y);
        ctx.moveTo(pFar.cx + pFar.halfW * 0.93, pFar.y);
        ctx.lineTo(pNear.cx + pNear.halfW * 0.93, pNear.y);
        ctx.stroke();

        // Dashed center-lane divider markings (2 dividers for 3 lanes!)
        var dashBand = Math.floor((zFar * 7 + state.roadScroll * 1.8));
        if (dashBand % 2 === 0) {
          ctx.strokeStyle = 'rgba(232, 214, 152, ' + (lightAmt * 0.56).toFixed(2) + ')';
          ctx.lineWidth = Math.max(1, pNear.scale * 2.2);
          ctx.beginPath();
          // Left lane divider (-0.34) & Right lane divider (+0.34)
          ctx.moveTo(pFar.cx - pFar.halfW * 0.34, pFar.y);
          ctx.lineTo(pNear.cx - pNear.halfW * 0.34, pNear.y);
          ctx.moveTo(pFar.cx + pFar.halfW * 0.34, pFar.y);
          ctx.lineTo(pNear.cx + pNear.halfW * 0.34, pNear.y);
          ctx.stroke();
        }
      }
    }

    // 3. ROADSIDE PINE/TEAK TREES & KM MARKERS (sorted far to near)
    var sortedScenery = state.scenery.slice().sort(function (a, b) { return b.z - a.z; });
    for (var si = 0; si < sortedScenery.length; si++) {
      var tr = sortedScenery[si];
      var pt = projectZ(tr.z);
      var txPos = pt.cx + tr.side * pt.halfW * tr.offset;
      var trunkH = 98 * pt.scale * tr.height;
      var trunkW = Math.max(2, 11 * pt.scale);
      var treeAlpha = clamp(1 - tr.z * 0.85, 0.14, 0.96);

      ctx.save();
      ctx.globalAlpha = treeAlpha;
      // Tree trunk
      ctx.fillStyle = '#050806';
      ctx.fillRect(txPos - trunkW * 0.5, pt.y - trunkH, trunkW, trunkH + 6);
      // Pine / teak canopy
      ctx.beginPath();
      ctx.moveTo(txPos, pt.y - trunkH - 36 * pt.scale);
      ctx.lineTo(txPos - 26 * pt.scale, pt.y - trunkH * 0.42);
      ctx.lineTo(txPos + 26 * pt.scale, pt.y - trunkH * 0.42);
      ctx.closePath();
      ctx.fill();

      // Subtle rim highlight from headlights
      var hl = clamp(1 - tr.z / Math.max(0.2, beamReach), 0, 1);
      if (hl > 0.18 && !state.stalled) {
        ctx.fillStyle = 'rgba(218, 214, 174, ' + (hl * 0.18).toFixed(2) + ')';
        ctx.fillRect(txPos - tr.side * trunkW * 0.5, pt.y - trunkH * 0.72, Math.max(1.5, trunkW * 0.32), trunkH * 0.72);
      }
      ctx.restore();
    }

    // Roadside KM Post passing every 0.5 KM
    var kmFrac = (state.km * 2) % 1;
    var postZ = 1 - kmFrac;
    if (postZ > 0.04 && postZ < 0.92) {
      var pp = projectZ(postZ);
      var pxPost = pp.cx + pp.halfW * 1.07;
      var ph = 26 * pp.scale;
      var pw = 11 * pp.scale;
      var postVis = clamp(1 - postZ / Math.max(0.25, beamReach + 0.18), 0.12, 0.95);
      ctx.save();
      ctx.globalAlpha = postVis;
      ctx.fillStyle = '#c8cec4';
      ctx.fillRect(pxPost - pw * 0.5, pp.y - ph, pw, ph);
      ctx.fillStyle = '#c9383c';
      ctx.fillRect(pxPost - pw * 0.5, pp.y - ph, pw, ph * 0.32);
      if (pp.scale > 0.42) {
        ctx.fillStyle = '#111';
        ctx.font = 'bold ' + Math.max(7, Math.round(7.5 * pp.scale)) + 'px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('KM' + Math.min(10, Math.ceil(state.km)), pxPost, pp.y - ph * 0.25);
      }
      ctx.restore();
    }

    // 4. ROAD HAZARDS (Potholes & Fallen Teak Logs)
    var sortedObs = state.obstacles.slice().sort(function (a, b) { return b.z - a.z; });
    for (var oi = 0; oi < sortedObs.length; oi++) {
      var ob = sortedObs[oi];
      var po = projectZ(ob.z);
      var ox = po.cx + ob.laneX * po.halfW * 0.86;
      var vis = state.stalled
        ? clamp(1 - ob.z / 0.28, 0, 0.35)
        : (state.highBeam
          ? clamp((0.98 - ob.z) * 2.2, 0.15, 1)
          : clamp((0.64 - ob.z) * 2.8, 0, 1));
      if (state.lightningFlash > 0.35) vis = Math.max(vis, 0.55);
      if (vis <= 0.04) continue;

      ctx.save();
      ctx.globalAlpha = vis;
      if (ob.kind === 'pothole') {
        var rx = 27 * po.scale;
        var ry = 10 * po.scale;
        // Cracked rim
        ctx.fillStyle = 'rgba(136, 132, 118, 0.55)';
        ctx.beginPath();
        ctx.ellipse(ox, po.y, rx * 1.15, ry * 1.24, 0, 0, Math.PI * 2);
        ctx.fill();
        // Deep flooded dark crater
        ctx.fillStyle = '#040607';
        ctx.beginPath();
        ctx.ellipse(ox, po.y + 1, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        // Wet reflective water glint
        ctx.strokeStyle = 'rgba(195, 224, 232, 0.45)';
        ctx.lineWidth = Math.max(1, po.scale * 1.4);
        ctx.beginPath();
        ctx.ellipse(ox - rx * 0.14, po.y - ry * 0.15, rx * 0.48, ry * 0.34, 0, 0, Math.PI);
        ctx.stroke();
      } else {
        // Fallen wet teak log across lane
        var lw = 56 * po.scale;
        var lh = 15 * po.scale;
        ctx.fillStyle = '#2c2016';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(ox - lw * 0.5, po.y - lh, lw, lh, 4 * po.scale) : ctx.rect(ox - lw * 0.5, po.y - lh, lw, lh);
        ctx.fill();
        // Pale top highlight & bark cracks
        ctx.fillStyle = 'rgba(182, 152, 114, 0.52)';
        ctx.fillRect(ox - lw * 0.46, po.y - lh + 1, lw * 0.92, Math.max(1.5, lh * 0.24));
        ctx.fillStyle = '#120c08';
        ctx.fillRect(ox - lw * 0.15, po.y - lh * 0.6, lw * 0.28, Math.max(1, lh * 0.2));
      }
      ctx.restore();
    }

    // 5. ROADSIDE HORRORS (Pocong / Kuntilanak standing under trees at 6 FPS)
    for (var gi = 0; gi < state.roadsideGhosts.length; gi++) {
      var gh = state.roadsideGhosts[gi];
      var pg = projectZ(gh.z);
      var gx = pg.cx + gh.side * pg.halfW * 1.14;
      var gVis = clamp(1 - gh.z / (state.highBeam ? 0.98 : 0.72), 0.08, 0.92);
      if (FX && FX.drawChiaroscuroGhost) {
        FX.drawChiaroscuroGhost(ctx, gx, pg.y - 34 * pg.scale, pg.scale * 0.92, gh.kind, t, gVis, {
          fps: 6,
          jitter: 0.7
        });
      }
    }

    // 6. SIGNATURE CATCH-22 #1: PENYEBERANG PUTIH
    if (state.crosser.active) {
      var cr = state.crosser;
      var pc = projectZ(cr.z);
      var cxPos = pc.cx + cr.x * pc.halfW * 0.95;
      var cScale = pc.scale * (state.stalled ? 1.55 : 1.08);
      var cVis = state.stalled ? 0.98 : clamp(0.45 + (1 - cr.z) * 0.65, 0.42, 0.98);

      // Eerie pale fog halo around Penyeberang Putih so it reads clearly even in Low Beam!
      var cHalo = ctx.createRadialGradient(cxPos, pc.y - 36 * cScale, 4, cxPos, pc.y - 36 * cScale, 52 * cScale);
      cHalo.addColorStop(0, state.stalled ? 'rgba(210, 42, 54, 0.34)' : 'rgba(216, 232, 224, 0.32)');
      cHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cHalo;
      ctx.beginPath();
      ctx.arc(cxPos, pc.y - 36 * cScale, 52 * cScale, 0, Math.PI * 2);
      ctx.fill();

      if (FX && FX.drawChiaroscuroGhost) {
        FX.drawChiaroscuroGhost(ctx, cxPos, pc.y - 36 * cScale, cScale, cr.kind, t, cVis, {
          fps: 6,
          scream: state.stalled,
          hands: state.stalled,
          eyeColor: state.stalled ? '#ff2c3c' : '#e4f4ee',
          jitter: state.stalled ? 1.9 : 0.8
        });
      }
    }

    // 7. HEADLIGHT VOLUMETRIC CONE & FOREST MIST
    if (!state.stalled) {
      var coneH = state.highBeam ? 198 : 118;
      var coneTopY = ROAD_BOTTOM_Y - coneH;
      var beamG = ctx.createRadialGradient(W * 0.5, ROAD_BOTTOM_Y + 12, 14, W * 0.5, ROAD_BOTTOM_Y - coneH * 0.35, state.highBeam ? 235 : 155);
      beamG.addColorStop(0, state.highBeam ? 'rgba(232, 240, 255, 0.25)' : 'rgba(248, 228, 172, 0.20)');
      beamG.addColorStop(0.55, state.highBeam ? 'rgba(182, 212, 238, 0.11)' : 'rgba(212, 194, 140, 0.08)');
      beamG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = beamG;
      ctx.beginPath();
      ctx.moveTo(26, ROAD_BOTTOM_Y);
      ctx.lineTo(W * 0.5 - (state.highBeam ? 135 : 95), coneTopY);
      ctx.lineTo(W * 0.5 + (state.highBeam ? 135 : 95), coneTopY);
      ctx.lineTo(W - 26, ROAD_BOTTOM_Y);
      ctx.closePath();
      ctx.fill();
    } else {
      // Suffocating stall darkness + weak blinking amber hazard light
      ctx.fillStyle = 'rgba(1, 2, 3, ' + (0.68 - hazardPulse * 0.18).toFixed(2) + ')';
      ctx.fillRect(0, 0, W, ROAD_BOTTOM_Y);
      if (hazardPulse > 0.5) {
        var hazG = ctx.createRadialGradient(W * 0.5, ROAD_BOTTOM_Y, 8, W * 0.5, ROAD_BOTTOM_Y - 30, 140);
        hazG.addColorStop(0, 'rgba(255, 138, 36, 0.22)');
        hazG.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = hazG;
        ctx.fillRect(0, 180, W, 170);
      }
    }

    // Rolling Alas Roban mist band near horizon
    var mistDensity = (state.hardMode ? 0.36 : 0.25) + progress * 0.16;
    var mistG = ctx.createLinearGradient(0, HORIZON_Y - 36, 0, HORIZON_Y + 62);
    mistG.addColorStop(0, 'rgba(16, 26, 22, 0)');
    mistG.addColorStop(0.5, 'rgba(24, 38, 33, ' + mistDensity.toFixed(2) + ')');
    mistG.addColorStop(1, 'rgba(10, 18, 15, 0)');
    ctx.fillStyle = mistG;
    ctx.fillRect(0, HORIZON_Y - 36, W, 98);

    // 8. RAIN STREAKS & ANIMATED WINDSHIELD WIPERS
    ctx.strokeStyle = 'rgba(196, 220, 212, 0.26)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var ri = 0; ri < state.rainDrops.length; ri++) {
      var rdp = state.rainDrops[ri];
      ctx.moveTo(rdp.x, rdp.y);
      ctx.lineTo(rdp.x - 3, rdp.y + rdp.len);
    }
    ctx.stroke();

    // Dual animated windshield wipers
    var sweep = Math.sin(state.wiperPhase); // -1 .. +1
    var wiperAngle = -Math.PI * 0.5 + sweep * 0.92;
    drawWiper(118, ROAD_BOTTOM_Y + 4, 134, wiperAngle);
    drawWiper(256, ROAD_BOTTOM_Y + 4, 132, wiperAngle);

    // Subtle grunge on wet glass/fog
    if (FX && FX.applyGrunge) {
      FX.applyGrunge(ctx, 0, 0, W, ROAD_BOTTOM_Y, 'plaster', 0.12, 19);
    }

    // 9. CAR INTERIOR: ROOF VISOR, A-PILLARS, HOOD & DASHBOARD
    drawCarInterior(t);

    // 10. SPION TENGAH (REARVIEW MIRROR — Normal OR Zoomed Hold!)
    drawRearviewMirror(t);

    // 11. CABIN DOME LIGHT FLASH & HIT FLASH
    if (state.cabinFlash > 0.02) {
      var cf = state.cabinFlash;
      var cabG = ctx.createRadialGradient(W * 0.5, 60, 12, W * 0.5, H * 0.45, W * 0.85);
      cabG.addColorStop(0, 'rgba(255, 226, 152, ' + (cf * 0.62).toFixed(2) + ')');
      cabG.addColorStop(1, 'rgba(255, 192, 92, ' + (cf * 0.18).toFixed(2) + ')');
      ctx.fillStyle = cabG;
      ctx.fillRect(0, 0, W, H);
    }

    if (state.hitFlash > 0.02) {
      ctx.fillStyle = 'rgba(185, 18, 28, ' + (state.hitFlash * 0.38).toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();

    // 12. SHARED HORROR-FX POST LAYERS
    if (darkAdapt) {
      darkAdapt.draw(ctx, W, H);
    }
    if (peripheral && state.mirrorZoom < 0.35) {
      peripheral.draw(ctx, W, H, t);
    }
    if (FX && FX.drawPostFX) {
      FX.drawPostFX(ctx, W, H, t, tension, 'bodycam');
    }

    // Subtle dashcam timestamp stamp in top-left corner of canvas
    ctx.save();
    ctx.font = 'bold 9px "Courier New", monospace';
    ctx.fillStyle = 'rgba(225, 232, 224, 0.55)';
    ctx.fillText('REC \u2022 ALAS ROBAN 01:00 \u2022 KM ' + state.km.toFixed(1), 12, 16);
    ctx.restore();
  }

  function drawWiper(px, py, len, angle) {
    var ex = px + Math.cos(angle) * len;
    var ey = py + Math.sin(angle) * len;
    ctx.save();
    ctx.strokeStyle = '#090c0b';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Rubber blade sheen
    ctx.strokeStyle = 'rgba(160, 178, 170, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + Math.cos(angle) * (len * 0.25), py + Math.sin(angle) * (len * 0.25));
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.restore();
  }

  function drawCarInterior(t) {
    // Car hood edge peeking at base of windshield
    var hoodG = ctx.createLinearGradient(0, ROAD_BOTTOM_Y - 12, 0, ROAD_BOTTOM_Y + 12);
    hoodG.addColorStop(0, '#0c1110');
    hoodG.addColorStop(1, '#040605');
    ctx.fillStyle = hoodG;
    ctx.beginPath();
    ctx.moveTo(18, ROAD_BOTTOM_Y + 6);
    ctx.quadraticCurveTo(W * 0.5, ROAD_BOTTOM_Y - 14, W - 18, ROAD_BOTTOM_Y + 6);
    ctx.lineTo(W, ROAD_BOTTOM_Y + 16);
    ctx.lineTo(0, ROAD_BOTTOM_Y + 16);
    ctx.closePath();
    ctx.fill();

    // Top roof lining
    ctx.fillStyle = '#050706';
    ctx.fillRect(0, 0, W, 24);

    // Left & Right A-Pillars (leaving thin dark side-window slivers at outer edges!)
    ctx.fillStyle = '#060807';
    ctx.beginPath();
    ctx.moveTo(16, 22);
    ctx.lineTo(34, 22);
    ctx.lineTo(20, ROAD_BOTTOM_Y + 6);
    ctx.lineTo(6, ROAD_BOTTOM_Y + 6);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W - 16, 22);
    ctx.lineTo(W - 34, 22);
    ctx.lineTo(W - 20, ROAD_BOTTOM_Y + 6);
    ctx.lineTo(W - 6, ROAD_BOTTOM_Y + 6);
    ctx.closePath();
    ctx.fill();

    // Dashboard body (y = 342 .. 430)
    var dashY = 342;
    var dashG = ctx.createLinearGradient(0, dashY, 0, H);
    dashG.addColorStop(0, '#141917');
    dashG.addColorStop(0.22, '#0c100e');
    dashG.addColorStop(1, '#050706');
    ctx.fillStyle = dashG;
    ctx.fillRect(0, dashY, W, H - dashY);

    if (FX && FX.applyGrunge) {
      FX.applyGrunge(ctx, 0, dashY, W, H - dashY, 'plaster', 0.28, 77);
    }

    // Dashboard top ridge line
    ctx.strokeStyle = 'rgba(130, 152, 138, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, dashY + 1);
    ctx.lineTo(W, dashY + 1);
    ctx.stroke();

    // Instrument cluster (left-center vintage speedometer + warning LEDs)
    var cx = W * 0.5;
    var cy = 388;
    ctx.fillStyle = '#040605';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(cx - 86, dashY + 10, 172, 66, 12) : ctx.rect(cx - 86, dashY + 10, 172, 66);
    ctx.fill();
    ctx.strokeStyle = 'rgba(230, 164, 66, 0.24)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Analog speedometer gauge (left dial)
    var gx = cx - 42;
    var gy = dashY + 46;
    ctx.strokeStyle = 'rgba(230, 164, 66, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gx, gy, 22, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();

    var needleA = Math.PI * 0.88 + clamp(state.speedKmh / 100, 0, 1) * Math.PI * 1.22;
    ctx.strokeStyle = '#ff5449';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + Math.cos(needleA) * 18, gy + Math.sin(needleA) * 18);
    ctx.stroke();

    // Center indicator lamps: High Beam (blue), Engine Stall (blinking red), Cabin (amber)
    // High beam indicator
    ctx.fillStyle = (state.highBeam && !state.stalled) ? '#64b2ff' : 'rgba(60, 90, 120, 0.22)';
    ctx.beginPath();
    ctx.arc(cx + 8, dashY + 26, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Check engine / stall warning LED
    var stallBlink = state.stalled && (Math.sin(t * 14) > 0);
    ctx.fillStyle = stallBlink ? '#ff3344' : 'rgba(110, 30, 36, 0.22)';
    ctx.beginPath();
    ctx.arc(cx + 26, dashY + 26, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Trip odometer readout
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.fillStyle = state.stalled ? '#ff6470' : '#e8b354';
    ctx.fillText('KM ' + state.km.toFixed(1), cx + 2, dashY + 52);
    ctx.font = '9px "Courier New", monospace';
    ctx.fillStyle = '#7e9185';
    ctx.fillText(state.stalled ? 'MOGOK!' : (state.speedKmh + ' KM/J'), cx + 2, dashY + 65);

    // Steering wheel top arc (rotates with steerAngle!)
    ctx.save();
    ctx.translate(cx, H + 34);
    ctx.rotate(state.steerAngle);
    ctx.strokeStyle = '#191f1c';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(0, 0, 74, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(180, 196, 186, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 79, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Center spoke mark
    ctx.strokeStyle = '#d89b3e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.lineTo(0, -79);
    ctx.stroke();
    ctx.restore();
  }

  function drawRearviewMirror(t) {
    var z = state.mirrorZoom; // 0 (normal top mirror) -> 1 (zoomed close-up!)

    // Dim windshield slightly when player is focusing on the rearview mirror
    if (z > 0.04) {
      ctx.fillStyle = 'rgba(2, 4, 3, ' + (z * 0.56).toFixed(2) + ')';
      ctx.fillRect(0, 0, W, ROAD_BOTTOM_Y);
    }

    var mw = lerp(118, 286, z);
    var mh = lerp(34, 134, z);
    var mx = (W - mw) * 0.5;
    var my = lerp(26, 78, z);

    // Mirror mounting stalk
    if (z < 0.7) {
      ctx.fillStyle = '#090c0b';
      ctx.fillRect(W * 0.5 - 5, 14, 10, my - 12);
    }

    ctx.save();
    // Mirror outer housing
    var dangerGlow = state.backseat.active && (z > 0.45 ? (state.backseat.stareTime / 2.5) : 0.35);
    ctx.fillStyle = '#0c100e';
    ctx.strokeStyle = dangerGlow > 0.4
      ? 'rgba(235, 58, 70, ' + clamp(0.45 + dangerGlow * 0.55, 0, 1).toFixed(2) + ')'
      : 'rgba(130, 150, 140, 0.42)';
    ctx.lineWidth = lerp(2, 3.5, z);
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(mx - 4, my - 4, mw + 8, mh + 8, lerp(6, 12, z));
    } else {
      ctx.rect(mx - 4, my - 4, mw + 8, mh + 8);
    }
    ctx.fill();
    ctx.stroke();

    // Clip inside mirror glass
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(mx, my, mw, mh, lerp(4, 8, z));
    } else {
      ctx.rect(mx, my, mw, mh);
    }
    ctx.clip();

    // Interior backseat dark glass reflection
    var mirG = ctx.createLinearGradient(0, my, 0, my + mh);
    mirG.addColorStop(0, state.cabinFlash > 0.1 ? '#4d3c1e' : '#0b1210');
    mirG.addColorStop(0.55, state.cabinFlash > 0.1 ? '#291f0e' : '#050807');
    mirG.addColorStop(1, '#020303');
    ctx.fillStyle = mirG;
    ctx.fillRect(mx, my, mw, mh);

    // Rear windshield glass silhouette inside mirror
    ctx.fillStyle = state.lightningFlash > 0.25 ? 'rgba(65, 84, 86, 0.45)' : 'rgba(14, 24, 20, 0.55)';
    ctx.fillRect(mx + mw * 0.1, my + mh * 0.14, mw * 0.8, mh * 0.44);

    // Rear bench headrest silhouettes
    ctx.fillStyle = '#040605';
    ctx.fillRect(mx + mw * 0.12, my + mh * 0.64, mw * 0.26, mh * 0.4);
    ctx.fillRect(mx + mw * 0.62, my + mh * 0.64, mw * 0.26, mh * 0.4);

    // Backseat Passenger inside mirror!
    if (state.backseat.active) {
      var stareRatio = clamp(state.backseat.stareTime / 2.5, 0, 1);
      var ghostScale = lerp(0.32, 1.38 + stareRatio * 0.42, z);
      var ghostY = my + mh * lerp(0.68, 0.62 - stareRatio * 0.08, z);
      var ghostVis = z > 0.18 ? clamp(0.45 + z * 0.55, 0, 1) : 0.36;

      if (FX && FX.drawChiaroscuroGhost) {
        FX.drawChiaroscuroGhost(ctx, W * 0.5, ghostY, ghostScale, state.backseat.kind, t, ghostVis, {
          fps: 6,
          scream: stareRatio > 0.52,
          hands: stareRatio > 0.35,
          eyeColor: stareRatio > 0.5 ? '#ff2a38' : '#d6ece6',
          jitter: 0.7 + stareRatio * 2.2
        });
      }

      // Red stare-limit danger meter along bottom edge of zoomed mirror
      if (z > 0.5) {
        ctx.fillStyle = 'rgba(255, 42, 58, 0.78)';
        ctx.fillRect(mx, my + mh - 4, mw * stareRatio, 4);
      }
    }

    // Subtle glass sheen diagonal streak
    ctx.strokeStyle = 'rgba(210, 232, 224, 0.08)';
    ctx.lineWidth = lerp(6, 14, z);
    ctx.beginPath();
    ctx.moveTo(mx + mw * 0.18, my - 10);
    ctx.lineTo(mx + mw * 0.02, my + mh + 10);
    ctx.stroke();

    ctx.restore();
  }

  // ==================== RAF LOOP ====================
  function loop(nowMs) {
    if (state.mode !== 'playing') return;
    var dt = (nowMs - lastFrameMs) * 0.001;
    lastFrameMs = nowMs;
    if (dt < 0) dt = 0;
    if (dt > 0.05) dt = 0.05; // Strict dt <= 0.05 clamp for potato phones & tab resume

    update(dt);
    if (state.mode === 'playing') {
      render();
      rafId = requestAnimationFrame(loop);
    }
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

  function wireEvents() {
    // Start Screen toggles
    if (dom.btnHardMode) {
      dom.btnHardMode.addEventListener('click', function () {
        state.hardMode = !state.hardMode;
        dom.btnHardMode.setAttribute('aria-pressed', state.hardMode ? 'true' : 'false');
        if (dom.hardModeState) dom.hardModeState.textContent = state.hardMode ? 'AKTIF' : 'MATI';
      });
    }

    if (dom.btnMicToggle) {
      dom.btnMicToggle.addEventListener('click', function () {
        if (!mic) return;
        if (mic.isEnabled()) {
          mic.disable();
          dom.btnMicToggle.setAttribute('aria-pressed', 'false');
          if (dom.micToggleLabel) dom.micToggleLabel.textContent = '\uD83C\uDF99\uFE0F SENSOR MIKROFON KABIN: MATI (OPSIONAL)';
        } else {
          if (dom.micToggleLabel) dom.micToggleLabel.textContent = '\uD83C\uDF99\uFE0F MENGHUBUNGKAN MIKROFON...';
          mic.enable().then(function (res) {
            if (res && res.ok) {
              dom.btnMicToggle.setAttribute('aria-pressed', 'true');
              if (dom.micToggleLabel) dom.micToggleLabel.textContent = '\uD83C\uDF99\uFE0F SENSOR MIKROFON KABIN: AKTIF (JANGAN TERIAK!)';
            } else {
              dom.btnMicToggle.setAttribute('aria-pressed', 'false');
              if (dom.micToggleLabel) dom.micToggleLabel.textContent = '\uD83C\uDF99\uFE0F MIKROFON DITOLAK / TIDAK DIDUKUNG';
            }
          });
        }
      });
    }

    if (dom.btnStart) dom.btnStart.addEventListener('click', startGame);
    if (dom.btnRetry) dom.btnRetry.addEventListener('click', startGame);
    if (dom.btnReplay) dom.btnReplay.addEventListener('click', startGame);

    // HUD buttons
    if (dom.btnMute) {
      dom.btnMute.addEventListener('click', function () {
        if (!Audio) return;
        var next = !Audio.isMuted();
        Audio.setMuted(next);
        if (dom.muteIcon) dom.muteIcon.textContent = next ? '\uD83D\uDD07' : '\uD83D\uDD0A';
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

    // Steering hold buttons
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
    }

    // Car system buttons
    if (dom.btnHighbeam) {
      dom.btnHighbeam.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        toggleHighBeam();
      });
    }
    bindHoldButton(
      dom.btnMirror,
      function () { setMirrorHeld(true); },
      function () { setMirrorHeld(false); }
    );
    if (dom.btnCabinLight) {
      dom.btnCabinLight.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        triggerCabinLight();
      });
    }
    if (dom.btnStarter) {
      dom.btnStarter.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        triggerStarterCrank();
      });
    }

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

    // Meta-Horror visibilitychange reaction
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (state.mode === 'playing') {
          pauseGame(true);
          document.title = 'Jangan pejamkan mata di Alas Roban...';
        }
      } else {
        if (state.mode === 'paused') {
          document.title = 'KM ' + state.km.toFixed(1) + ' — ALAS ROBAN 01:00';
          showBanner('Kau sempat memejamkan mata... kabut di depan terasa makin rapat.', 'danger', 3.4);
        }
      }
    });

    // WarungIndie iframe bridge commands
    if (global.WarungIndieSDK && global.WarungIndieSDK.onParentCommand) {
      global.WarungIndieSDK.onParentCommand('mute', function (isMuted) {
        if (Audio) Audio.setMuted(isMuted);
        if (dom.muteIcon) dom.muteIcon.textContent = isMuted ? '\uD83D\uDD07' : '\uD83D\uDD0A';
      });
      global.WarungIndieSDK.onParentCommand('pause', function (shouldPause) {
        if (shouldPause && state.mode === 'playing') pauseGame(true);
        else if (!shouldPause && state.mode === 'paused') resumeGame();
      });
    }
  }

  // ==================== BOOTSTRAP ====================
  function boot() {
    updateClockUI();
    updateStartMetaUI();
    wireEvents();

    if (clockInterval) clearInterval(clockInterval);
    clockInterval = setInterval(updateClockUI, 15000);

    // Attach Sertifikat Nyali PNG share button to Game Over & Victory screens
    if (global.HorrorShare && typeof global.HorrorShare.attachAuto === 'function') {
      global.HorrorShare.attachAuto({
        title: 'ALAS ROBAN 01:00',
        code: 'ARSIP #14',
        ghostKind: 'kuntilanak',
        storageKey: STORAGE_KEY
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
