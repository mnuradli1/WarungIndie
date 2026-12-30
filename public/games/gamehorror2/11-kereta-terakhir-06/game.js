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
    4: '01:08 — masinis membacakan nama korban kecelakaan 1998. namaku disebut terakhir.',
    3: '01:24 — melewati stasiun kota, tapi lampu peron mati semua. orang-orang di luar hanya berdiri menatap gerbong.',
    2: '01:41 — di balik karcis ada tulisan tangan Ibu. “kali ini, tarik remnya.”',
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
    { id: 'ekstrem_tembus', label: 'lintas ekstrem' },
    { id: 'karcis_ibu', label: 'karcis ibu' },
    { id: 'surat_terakhir', label: 'surat terakhir' }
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
    HA?.fitCamera?.(offCtx,ctx,outImg);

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
    if (name !== 'game') window.Malam?.end();
    if (name !== 'game') {
      state.past=null;
      state.identity=null;
      identityPanel.hidden=true;
    }
    syncTicket();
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
      if (state.archive?.[g]) text += ' ' + state.archive[g].note;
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

  // The HUD also updates on input between frames. Compare live properties so
  // a restored screen or a temporary lock never leaves a stale cached label.
  function hudText(node, value) {
    if (node && node.textContent !== value) node.textContent = value;
  }

  function hudHidden(node, value) {
    if (node && node.hidden !== value) node.hidden = value;
  }

  function hudDisabled(node, value) {
    if (node && node.disabled !== value) node.disabled = value;
  }

  function hudPressed(node, active) {
    var pressed = active ? 'true' : 'false';
    if (node.getAttribute('aria-pressed') !== pressed) node.setAttribute('aria-pressed', pressed);
  }

  function updateHUD() {
    syncTicket();
    var san = Math.max(0, Math.min(100, Math.round(state.sanity)));
    var br = Math.max(0, Math.min(100, Math.round(state.breath)));
    hudText(dom['sanity-val'], String(san));
    hudText(dom['breath-val'], String(br));
    if (dom['sanity-bar']) {
      dom['sanity-bar'].style.width = san + '%';
      dom['sanity-bar'].classList.toggle('low', san <= 35);
    }
    if (dom['breath-bar']) {
      dom['breath-bar'].style.width = br + '%';
      dom['breath-bar'].classList.toggle('low', br <= 30);
    }

    var blackout = state.tunnelState === 'blackout';
    var warning = state.tunnelState === 'warning';
    var pill = dom['tunnel-pill'];
    if (pill) {
      pill.classList.toggle('warning', warning);
      pill.classList.toggle('blackout', blackout);
    }
    var status = warning ? 'LAMPU KEDIP' : 'REL TERBUKA';
    if (blackout) status = state.aisle?.listen>0 ?
      (state.isDucking?'DIA MENYIMAK':'TUNDUK!') : 'TEROWONGAN';
    hudText(dom['tunnel-status'], status);

    var inScare = state.scarePhase !== 'none';
    if (state.screen === 'game') {
      hudHidden(dom['hud-top'], inScare);
      hudHidden(dom['control-deck'], inScare);
    }
    var locked = inScare || state.transitionLock || blackout || state.locoPhase === 'stopping';
    var reflect = dom['btn-reflect'], duck = dom['btn-duck'];
    if (reflect) {
      reflect.classList.toggle('active', state.reflectMode);
      hudPressed(reflect, state.reflectMode);
      hudDisabled(reflect, locked);
    }
    hudText(dom['btn-reflect-label'], state.reflectMode ? 'TUTUP KACA' : 'INTIP KACA');
    hudHidden(dom['reflect-indicator'], !state.reflectMode || blackout || state.isDucking || inScare);

    var threatened = (blackout || warning) && !state.isDucking && hasActiveEntity() && !inScare;
    if (duck) {
      duck.classList.toggle('active', state.isDucking);
      duck.classList.toggle('held', state.isDucking);
      duck.classList.toggle('urgent', threatened);
      hudPressed(duck, state.isDucking);
      hudDisabled(duck, inScare);
    }
    hudText(dom['btn-duck-label'], state.isDucking ? 'TAHAN NAPAS' : 'MENUNDUK');
    hudHidden(dom['blackout-alert'], !blackout || !threatened);

    var locomotive = state.carriage === 1;
    var canBrake = locomotive && state.locoPhase === 'brake' && !locked;
    var marked = !locomotive && hasSpottedAnomaly();
    var partial = state.hardMode && marked && state.anomalies.some(function (a) { return !a.spotted; });
    var spotted = marked && !partial;
    var station = dom['btn-wait-station'], advance = dom['btn-advance'];
    hudDisabled(station, locomotive || locked);
    if (station) station.classList.toggle('suggested', spotted && !locked);
    hudDisabled(advance, locomotive ? !canBrake : locked);
    if (advance) {
      advance.classList.toggle('ready-safe', !locomotive && state.clearedAtStation && !locked);
      advance.classList.toggle('brake-mode', canBrake);
    }
    hudHidden(dom['ico-advance'], locomotive);
    hudHidden(dom['ico-brake'], !locomotive);
    if (dom['brake-bar']) dom['brake-bar'].style.width = (locomotive ? state.brakeProgress : 0) + '%';

    if (locomotive) {
      hudText(dom['btn-station-label'], 'TANPA PERON');
      hudText(dom['btn-station-sub'], 'lokomotif');
      hudText(dom['btn-advance-label'], canBrake ? 'TARIK REM' : 'REM TERKUNCI');
      hudText(dom['btn-advance-kicker'], canBrake ? 'tahan ' + Math.round(state.brakeProgress) + '%' : 'tunggu gelap lewat');
    } else {
      hudText(dom['btn-station-label'], spotted ? 'USIR DI STASIUN' : 'TUNGGU STASIUN');
      hudText(dom['btn-station-sub'], partial ? 'tandai satu lagi' : spotted ? 'turunkan entitas' : 'bila ada entitas');
      hudText(dom['btn-advance-label'], state.carriage === 2 ? 'KE LOKOMOTIF' : 'PINDAH GERBONG');
      hudText(dom['btn-advance-kicker'], state.clearedAtStation ? 'gerbong bersih' : 'bila aman');
    }

    var hint = dom['onboarding-hint'];
    hudHidden(hint, state.carriage !== 6 || locked);
    if (hint && !hint.hidden) {
      hudText(hint, !state.anomalies.length ? 'pindah gerbong →' : partial ? 'cari satu lagi' : marked ? 'usir di stasiun' :
        state.reflectMode ? 'ketuk di kaca' : 'intip kaca dulu');
    }
  }

  // ==================== CARRIAGE GENERATION ====================
  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  var ticketNames = ['A • kiri','B • tengah','C • kanan'];
  var ticketClues = [
    'satu kursi di kiri B', 'di antara A dan C', 'satu kursi di kanan B'
  ];
  var ticketCase = document.getElementById('ticket-case');
  var ticketToggle = document.getElementById('ticket-open');
  var ticketButtons = ticketCase.querySelectorAll('[data-tear]');

  var histories = {
    5: {
      year:1998, name:'Ratih', place:'Bagasi pos', labels:['Kunci','Peti','Sinyal'],
      order:[0,1,2], notes:[
        '“Saya Ratih, petugas pos. Anakku terkunci di bagasi. Ambil yang tergantung di dekat pintu itu, Mas.”',
        'Kunci itu masih hangat. “Anak saya tertidur di tempat kami menyimpan kantong surat. Buka, Mas!”',
        'Di balik tutup peti, seorang anak terbatuk. “Beri tanda ke penjaga peron. Suruh dia menghentikan kereta!”'
      ],
      alive:'Ratih turun sambil menggendong anaknya. Pada foto dinas yang tadi kosong muncul dua wajah.',
      lost:'Di ujung peron, Ratih masih mengetuk dari dalam peti. Anaknya tak pernah tercatat naik.'
    },
    3: {
      year:2008, name:'Bayu', place:'Gerbong ukur', labels:['Arsip','Telepon','Sekring'],
      order:[2,0,1], notes:[
        '“Bayu, teknisi jalur. Sepuluh tahun saya mencari Ibu. Tolong hidupkan listrik di panel itu.”',
        'Monitor menyala. “Cari berkas keberangkatan tahun 1998. Saya mau tahu siapa yang menghapus nama Ibu.”',
        'Selembar manifes memuat nomor rumah Ratih. “Coba hubungi. Kalau dia angkat, biarkan saya bicara.”'
      ],
      alive:'Bayu memutar nomor itu. Di seberang sana terdengar bunyi sendok beradu dengan cangkir.',
      lost:'Bayu mendekap gagang telepon. Dengung di ujung kabel berubah jadi derit roda kereta.'
    }
  };
  var eraOpen = document.getElementById('era-open');
  var eraControls = document.getElementById('era-controls');
  var eraObjects = document.getElementById('era-objects');
  var eraStory = document.getElementById('era-story');

  var identityPanel=document.getElementById('identity-check');
  var identityButtons=identityPanel.querySelectorAll('[data-face]');
  var identityCompare=document.getElementById('identity-compare');
  var seatLetters=['A','B','C'];
  function inspectManifest() {
    var archive=state.journey;
    var names=['Sulastri','Darto','Murni','Rizal','Laras','Kusno'];
    var start=Math.floor(Math.random()*names.length);
    var list=state.passengers.map(function(p,i) {return names[(start+i)%names.length];});
    // It sits where we last looked for Mother's ticket, then borrows the
    // identity of the passenger we most often accused.
    var thief=archive.lastTicket>=0 ? archive.lastTicket : Math.floor(Math.random()*3);
    if (archive.lastThief===thief) thief=(thief+1)%3;
    var candidates=[0,1,2].filter(function(i){return i!==thief;});
    var donor=candidates.sort(function(a,b){return archive.taps[b]-archive.taps[a];})[0];
    if (archive.taps[candidates[0]]===archive.taps[candidates[1]]) donor=pickRandom(candidates);
    var time=(state.nightmare?13:state.hardMode?18:window.Malam?.easy?36:25)-Math.round((window.Malam?.pressure||0)*3);
    state.identity={list:list,thief:thief,donor:donor,checking:false,second:false,
      time:time,elapsed:0,warning:'', snapshots:state.passengers.map(function(p){
        return Object.assign({},p,{present:true,anomalyType:null});
      })};
    archive.lastThief=thief;
    state.reflectMode=true;
    state.reflectBlend=1;
    state.targetPanX=state.panX=0;
    identityPanel.hidden=false;
    paintManifest();
    tickManifest(0);
  }

  // The last train rolls past a platform where every face is Mother's.
  function passPlatform(m) {
    m.platform=true;
    m.checking=false;
    m.elapsed=0;
    m.time=state.nightmare?11:state.hardMode?15:window.Malam?.easy?32:22;
    m.blink=pickRandom([0,1,2].filter(function(i){return i!==m.thief;}));
    m.warning='';
    m.pulse=-1;
    m.count=[0,0,0];
    paintManifest();
    if (global.TrainAudio) global.TrainAudio.playGlassKnock(0);
  }
  // Room P2. Each blade also turns its right-hand neighbour via a common rod.
  function enterYard(m) {
    var haunted=!!window.Malam?.haunted;
    var code=[0,1,2].map(function(){return Math.random()<.5?0:1;});
    var h=window.Malam?.habit?.(state.journey.checks>=2?'daftar':'ingatan')||1;
    m.yard={stage:window.Malam?.cut?'survey':'choice',seen:[],broken:false,
      target:code,blades:code.map(function(n){return 1-n;}),copy:h>=2||haunted,
      voice:haunted?'Dari ujung gang buntu, peluit menjerit dua kali. ':
        h>=2?'Ada bekas sidik jarimu di daftar yang belum kau sentuh. ':''};
    m.elapsed=0;
    m.time=(window.Malam?.cut?70:26)*(state.nightmare ? .62 : state.hardMode ? .8 : window.Malam?.easy ? 1.4 : 1);
    m.last=-1;
    paintManifest();
  }

  function signalPanel(y) {
    var signs=['KIRI','KANAN'],actions,story;
    identityCompare.hidden=true;
    if (y.stage==='survey') {
      story=y.voice+'Pak Yus terjepit di wesel. Cari tiga petunjuk di pos sinyal. '+y.seen.length+'/3';
      actions=['Ruang P2','Lemari kaca','Bawah rel'];
    } else if(y.stage==='route'){
      story=y.voice+' Atur A–B–C ke '+y.target.map(function(i){return signs[i];}).join(' / ')+
        '. Tuas juga membalik tetangga di kanannya. C bergerak sendiri.';
      actions=y.blades.map(function(n,i){return seatLetters[i]+' • '+signs[n];});
      identityCompare.hidden=false;
      identityCompare.textContent='Kunci jalur';
    } else {
      story=y.voice+'“Nak, kaki saya kejepit. Tarik rem, mereka ikut naik. Kalau jalan terus, titip rantang ini ke anak saya.”';
      actions=['Rem • −8 tenang','Periksa rel','Jalan terus'];
    }
    document.getElementById('identity-story').textContent=story;
    identityButtons.forEach(function(b,i){
      b.textContent=actions[i];b.disabled=y.stage==='survey' && y.seen.includes(i);
    });
  }

  function handleSignal(m,i) {
    var y=m.yard;
    if(y.stage==='survey') {
      if(y.seen.includes(i))return;
      if(i===1 && !y.seen.includes(2)){
        y.voice='Lemarinya terkunci. Ada linggis di bawah rel.';
      } else {
        if(i===1) {
          y.broken=true;
          if(global.TrainAudio)global.TrainAudio.playGlassKnock(0);
        }
        y.voice=['Buku jaga terbuka. Nama Pak Yus tercatat meninggal besok.',
          'Kaca pecah. Di baliknya, kartu jalur asli masih hangat.',
          'Kau mengambil linggis. Balas ketukannya terdengar dari bawah sepur.'][i];
        y.seen.push(i);
        if(y.seen.length===3)y.stage='route';
      }
    } else if(y.stage==='route') {
      if(i===3){
        if(y.blades.every(function(n,k){return n===y.target[k];})){
          y.stage='choice'; y.voice='Lampu hijau menyala. ';
        } else {
          m.time-=5;y.voice='Wesel melawan. −5 detik.';
          if(m.time<=0)return leaveYard(m,false);
        }
      } else {
        y.blades[i]^=1;
        if(i<2)y.blades[i+1]^=1;
        if(y.copy){
          y.copy=false;
          y.blades[0]^=1;
          y.voice='Tangan dari kaca membalik A. Periksa lampu sebelum mengunci.';
        }else y.voice='';
      }
    } else if(i===1) {
      y.voice='Sepatu dinasnya bergerak. Dari pengeras suara, suaramu sendiri berteriak, “Kosong!” ';
    } else return leaveYard(m,i===0);
    signalPanel(y);
  }

  function leaveYard(m,saved) {
    state.journey.yus=saved;
    state.journey.glass=m.yard.broken;
    state.journey.shadowUntil=state.time+9;
    state.journey.face=saved?m.blink:m.thief;
    window.Malam?.fate?.(saved);
    state.sanity=saved?Math.max(1,state.sanity-8):Math.min(100,state.sanity+8);
    state.journey.caught.push(m.list[m.thief]);
    state.journey.checked=state.carriage;
    state.identity=null;
    identityPanel.hidden=true;
    state.reflectMode=false;
    handleAdvance();
  }

  function drawSignalBox(g,seat,i,m) {
    var y=m.yard,x=seat.x,dir=y.blades[i]?1:-1;
    g.save();g.translate(x,84);
    g.fillStyle='#101b1e';g.fillRect(-42,0,84,128);
    g.fillStyle='#394347';
    for(var k=0;k<11;k++)g.fillRect(-24,31+k*9,48,2);
    for(var s=-1;s<=1;s+=2){
      g.strokeStyle='#b0906f';g.lineWidth=2;
      g.beginPath();g.moveTo(6*s,128);g.lineTo(6*s,73);g.lineTo(6*s+dir*27,28);g.stroke();
    }
    g.fillStyle='#08090a';g.fillRect(-8,14,16,21);
    g.fillStyle=y.blades[i]===y.target[i]?'#9fdab1':'#f56948';
    g.fillRect(-4,18,8,8);
    if(i===1){
      g.fillStyle='#9d7755';g.fillRect(-32,68,65,11);
      g.fillStyle='#151314';g.fillRect(-32,69,12,10);
      for(var j=0;j<5;j++) {
        g.save();g.translate(25+j*2,71);
        g.rotate(.15*j+Math.sin(4*m.elapsed+j)*.29);
        g.fillStyle='#b79774';g.fillRect(0,-8,2,11);g.restore();
      }
      if(y.broken){
        g.strokeStyle='#a4cace';g.lineWidth=.7;
        for(var f=0;f<9;f++){
          g.beginPath();g.moveTo(-7,48);
          g.lineTo(Math.sin(f*4)*18,48+Math.cos(f*4)*18);
          g.lineTo(Math.sin(f*4+.22)*50,48+Math.cos(f*4+.22)*52);g.stroke();
        }
      }
    }
    g.fillStyle='#ecd3a6';g.font='bold 10px monospace';g.textAlign='center';g.fillText('P2 / '+seatLetters[i],0,112);
    g.restore();
  }

  function platformScene(g,seat,idx,m) {
    if(m.yard)return drawSignalBox(g,seat,idx,m);
    var t=m.elapsed, shift=Math.max(0,1-t/2);
    var x=seat.x+shift*shift*65;
    g.save();
    g.translate(x,84);
    g.fillStyle='#18232a';g.fillRect(-114,0,156,128);
    g.fillStyle='#7d785e';g.fillRect(-114,4,156,3);
    g.fillStyle='#b9b393';g.fillRect(-32,9,64,14);
    g.fillStyle='#191920';g.textAlign='center';g.font='bold 10px monospace';
    g.fillText('PERON '+seatLetters[idx],0,20);
    for(var row=0;row<2;row++) {
      for(var i=-4;i<=2;i++) {
        var bx=i*(row?24:18)+(row?0:10);
        if (Math.abs(x+bx-seat.x)>55) continue;
        g.save();
        g.translate(bx,38+row*24+Math.sin(t*2+i)*2);
        g.scale(row?1:.72,row?1:.72);
        g.fillStyle='#080c11';
        g.beginPath();g.ellipse(0,39,15,31,0,0,7);g.fill();
        var live=row && !i && idx===m.blink;
        var blink=row && !i && ((m.pulse===1 && (live || state.plus)) || (state.plus && live && m.pulse===3));
        var stretch=live?Math.sin(t*7)*2:Math.max(0,Math.cos(t*2))*7;
        g.fillStyle='#76614e';g.fillRect(-4,-stretch,8,20+stretch);
        g.translate(0,-stretch);g.rotate(live?-.17:Math.sin(t*1.66)*.24);
        g.fillStyle='#0a0e13';g.beginPath();g.ellipse(0,0,11,17,0,0,7);g.fill();
        var skin=g.createLinearGradient(-9,0,10,0);
        skin.addColorStop(0,'#574b40');skin.addColorStop(.65,row?'#d8c9ab':'#807970');skin.addColorStop(1,'#584841');
        g.fillStyle=skin;g.beginPath();g.ellipse(0,0,9,14,0,0,7);g.fill();
        g.fillStyle='#171718';
        for(var side=-1;side<=1;side+=2) {
          g.fillRect(4*side-3,-4,6,blink?1:4);
          if(!blink){g.fillStyle='#ffedc4';g.fillRect(4*side,-3,1,1);g.fillStyle='#171718';}
        }
        g.fillRect(-1,-1,1,5);g.fillRect(-3,6,6,live?1:1+stretch*.62);
        g.restore();
      }
    }
    for(var hand=-1;hand<=1;hand+=2) {
      g.save();g.translate(hand*18,124);
      g.rotate(hand*.22+Math.sin(t*2)*.12);g.fillStyle='#8c7661';g.fillRect(-4,-24,8,30);
      g.translate(0,-26);g.rotate(-hand*.4);
      g.fillRect(-6,-12,12,15);
      for(var f=0;f<5;f++) {
        g.save();g.translate(-5+f*2.6,-10);g.rotate((f-2)*.21+Math.sin(t*3+f)*.1);
        g.fillRect(-1,-10,2,11);g.translate(0,-10);g.rotate(Math.sin(t*4+f)*.56);
        g.fillRect(-1,-6,2,7);g.restore();
      }
      g.restore();
    }
    g.restore();
  }

  function paintManifest() {
    var m=state.identity;
    if(m.yard)return signalPanel(m.yard);
    identityCompare.hidden=!!m.platform;
    if(m.platform) {
      document.getElementById('identity-story').textContent=m.warning+
        'Semua memakai wajah Ibu. Di jendela mana Ibu berkedip'+(state.plus?' dua kali':'')+'? Amati mata atau hitung kedipan di tombol.';
      identityButtons.forEach(function(b,i){
        b.disabled=m.elapsed<2.5;
        b.textContent=seatLetters[i]+' • '+m.count[i]+' kedip';
      });
      return;
    }
    document.getElementById('identity-story').textContent=m.warning + (m.checking ?
      'Daftar saat naik. Ingat urutannya sebelum kembali ke kaca.' :
      m.second ? 'Sekarang cari pemilik asli nama yang tadi dicuri.' :
      'Dua orang menjawab dengan nama yang sama. Siapa yang memakai nama orang lain?');
    identityButtons.forEach(function(button,i) {
      button.disabled=m.checking;
      button.textContent=seatLetters[i]+' • '+m.list[!m.checking && i===m.thief ? m.donor : i];
    });
    identityCompare.textContent=m.checking ? 'Kembali ke kaca' : 'Buka daftar asli';
  }

  function chooseManifest(i) {
    var m=state.identity;
    if (!m || m.checking || state.paused) return;
    if(m.yard)return handleSignal(m,i);
    state.journey.taps[i]++;
    if (m.platform && m.elapsed<2.5) return;
    if (i !== (m.platform ? m.blink : m.second ? m.donor : m.thief)) {
      state.sanity=Math.max(0,state.sanity-12);
      state.mistakesMade++;
      state.journey.falseNames++;
      m.warning='Salah orang. −12 tenang. ';
      m.shock=.65;
      if (global.TrainAudio) global.TrainAudio.playGlassKnock(SEATS[i].pan);
      if (!state.sanity) return failManifest();
      paintManifest();
    } else if (!m.platform && state.plus && !m.second) {
      m.second=true;
      m.warning='';
      paintManifest();
    } else {
      if(state.carriage===3 && !m.platform) return passPlatform(m);
      if(m.platform) {
        state.journey.platform=seatLetters[i];
        return enterYard(m);
      }
      state.journey.caught.push(m.list[m.thief]);
      state.journey.checked=state.carriage;
      state.identity=null;
      identityPanel.hidden=true;
      state.reflectMode=false;
      handleAdvance();
    }
  }

  function failManifest() {
    var platform=state.identity?.platform;
    state.identity=null;
    identityPanel.hidden=true;
    if(platform) return triggerFatalScare('old_woman','Peron tanpa ujung',
      'Pintu terbuka. Semua orang di peron serentak memanggil nama kecilmu.',
      'Lihat jumlah kedipan pada tombol. Pilih satu kedipan, atau dua jika bermain NG+.');
    triggerFatalScare('old_woman','Namamu dipinjam','Petugas memanggil namamu. Dua orang sekaligus berdiri.',
      'Bandingkan kursi A, B, C di kaca dan daftar asli. Cari penumpang yang berganti nama.');
  }

  function tickManifest(dt) {
    var m=state.identity;
    state.time+=dt;
    m.time-=dt;
    m.elapsed+=dt;
    m.shock=Math.max(0,(m.shock||0)-dt);
    if(m.yard && m.time<=0)return leaveYard(m,false);
    if(m.platform && !m.yard) {
      var cycle=(m.elapsed-1.65)%3;
      var pulse=cycle<0?0:cycle<.36?1:cycle<.85?2:cycle<1.21?3:4;
      if(m.pulse!==pulse) {
        m.pulse=pulse;
        if(pulse===1) m.count=m.count.map(function(_,i){return state.plus || m.blink===i ? 1:0;});
        if(pulse===3 && state.plus) m.count[m.blink]=2;
        paintManifest();
      }
    }
    if (m.time<=0) return failManifest();
    if (Math.ceil(m.time)!==m.last) {
      m.last=Math.ceil(m.time);
      document.getElementById('identity-clock').textContent=(m.yard?'POS WESEL':m.platform?'PERON TERAKHIR':'PEMERIKSAAN 0'+state.carriage)+' • '+m.last+' dtk';
    }
  }

  function syncHistory() {
    var record = histories[state.carriage];
    hudHidden(eraControls, !state.past || state.screen !== 'game');
    hudHidden(eraOpen, !record || !state.archive || state.screen !== 'game' || !!state.past ||
      state.tunnelState !== 'open' || state.transitionLock || state.isDucking ||
      state.scarePhase !== 'none' || !!state.archive[state.carriage]);
    if (!eraOpen.hidden && eraOpen.dataset.year !== String(record.year)) {
      eraOpen.dataset.year = record.year;
      eraOpen.textContent = 'MANIFES ' + record.year + ' • ' + record.name;
    }
  }

  function enterHistory() {
    if (state.paused || eraOpen.hidden || state.past || state.jumpscareFlash > .15) return;
    var record = histories[state.carriage];
    state.reflectMode = false;
    state.reflectBlend = 0;
    state.past = { record:record, step:0, time:state.nightmare ? 16 : state.hardMode ? 23 : window.Malam?.easy ? 48 : 34,
      order:record.labels.map(function (_,i) { return i; }), misses:0 };
    var shift = Math.floor(Math.random()*3);
    state.past.order.push.apply(state.past.order,state.past.order.splice(0,shift));
    eraStory.textContent = record.notes[0];
    eraObjects.textContent = '';
    state.past.order.forEach(function (obj,i) {
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = record.labels[obj];
      button.onclick = function () { touchEvidence(i); };
      eraObjects.appendChild(button);
    });
    syncHistory();
    tickHistory(0);
  }

  function touchEvidence(i) {
    var p = state.past;
    if (!p || state.paused || !eraObjects.children[i] || eraObjects.children[i].disabled) return;
    if (p.order[i] !== p.record.order[p.step]) {
      p.misses++;
      p.time -= state.nightmare ? 6 : 4;
      eraStory.textContent = 'Ada yang mendahuluimu. −' + (state.nightmare ? 6 : 4) + ' detik. ' + p.record.notes[p.step];
      tickHistory(0);
      return;
    }
    eraObjects.children[i].disabled = true;
    eraObjects.children[i].textContent += ' ✓';
    p.step++;
    if (p.step === 3) return finishHistory(true);
    eraStory.textContent = p.record.notes[p.step];
    if (p.record.year === 2008 && p.step === 2 && state.archive[5]?.safe)
      eraStory.textContent = 'Di manifes tertulis “Ratih dan Bayu, turun bersama”. Nomor rumahnya masih jelas. “Telepon Ibu, Mas.”';
  }

  function tickHistory(dt) {
    var p = state.past;
    p.time -= dt;
    state.time += dt;
    var sec = Math.ceil(p.time);
    if (p.shown !== sec) {
      p.shown = sec;
      document.getElementById('era-time').textContent = p.record.place + ' • ' + p.record.year + ' • ' + sec + ' dtk';
    }
    if (sec <= 0) finishHistory(false);
  }

  function finishHistory(safe) {
    var p = state.past;
    if (!p || state.paused) return;
    var record = p.record;
    var note = safe ? record.alive : record.lost;
    if (record.year === 2008 && safe) note += state.archive[5]?.safe ?
      ' “Bayu, pulanglah. Ibu sudah bikin teh.”' : ' “Nomor ini sudah tidak dipakai sejak November 1998.”';
    state.archive[state.carriage] = {safe:safe, note:note};
    state.past = null;
    if (safe) {
      state.sanity = Math.min(100,state.sanity+10);
      state.tunnelTimer += 6;
      state.anomalies.forEach(function (a) {
        if (!a.spotted) state.anomaliesSpotted++;
        a.spotted = true;
      });
      setStatusText(state.anomalies.length ? 'Jejak mereka terlihat. Usir di stasiun.' : 'Tak ada lagi yang tertinggal. Pindah gerbong.');
    } else {
      state.ticket.disturbances++;
      state.sanity = Math.max(0,state.sanity-15);
      state.fakeoutWindowIdx = 1;
      state.fakeoutTimer = 2;
      if (!state.sanity) triggerFatalScare('corpse','Namamu dicoret',note,'Ikuti kesaksian penumpang sesuai urutan.');
    }
    renderLogEntries();
    showBanner(note,safe?'safe':'danger',5);
    updateHUD();
  }

  function drawHistory(g) {
    var p = state.past, old = p.record.year === 1998;
    var flicker = .93 + Math.sin(state.time*22)*.05;
    g.save();
    g.fillStyle = '#090907';
    g.fillRect(0,0,W,H);
    g.globalAlpha = flicker;
    var light = g.createRadialGradient(120,76,2,120,130,155);
    light.addColorStop(0,old?'#936a38':'#60918e');
    light.addColorStop(1,'#100f0e');
    g.fillStyle = light;
    g.fillRect(0,0,W,H);
    for (var x=0;x<W;x+=17) {
      g.fillStyle = '#120e0c88'; g.fillRect(x,8,2,260);
      g.fillStyle = '#d7bd8744'; g.fillRect(x+2,8,1,260);
    }
    g.fillStyle='#171411';g.fillRect(14,42,212,74);
    g.fillStyle='#090d10';g.fillRect(20,47,200,64);
    for (var lamp=0;lamp<4;lamp++) {
      var lx = 20+(lamp*50+state.time*39)%184;
      g.fillStyle=old?'#e0bf76':'#78b7bc';g.fillRect(lx,58,9,2);
    }
    if (HA) {
      var face = p.face || (p.face = HA.bakePortrait(old?'kuntilanak':'corpse',0,{w:96,h:124}));
      var size = Math.min(95,36 + p.misses*13 + Math.max(0,16-p.time)*3);
      g.save();g.beginPath();g.rect(20,47,200,64);g.clip();
      g.globalAlpha = Math.min(.95,.38+p.misses*.21);
      g.drawImage(face,120-size/2+Math.sin(state.time)*5,50,size,size*1.28);
      g.restore();
    }
    g.fillStyle='#20180e';g.fillRect(0,121,W,107);
    for (var k0 = 0; k0 < 60; k0++) {
      var drop = (state.time * (3+k0%6) + k0*19)%56;
      g.fillStyle = k0%4 ? '#c6e8e71a':'#d7e7ce38';
      g.fillRect(21+(k0*131)%198,48+drop,.6,1+k0%5);
    }
    g.fillStyle='#c6a77366';g.fillRect(14,116,212,1);
    g.fillStyle='#14100f';g.fillRect(73,46,4,66);g.fillRect(165,46,4,66);
    g.fillStyle='#130e0c';g.fillRect(0,227,240,6);
    g.fillStyle='#796244';g.fillRect(0,228,240,1);
    for(var bolt=0;bolt<6;bolt++) {
      g.fillStyle='#070505';g.fillRect(4+bolt*45,117,4,3);
      g.fillStyle='#b29670';g.fillRect(5+bolt*45,117,2,1);
    }
    for(var i=0;i<3;i++){
      var left=i*80+4, id=p.order[i];
      g.save();g.translate(left,125);
      g.fillStyle=old?'#694631':'#324446';g.fillRect(0,0,72,92);
      g.fillStyle='#14171b';g.fillRect(4,6,64,59);
      g.strokeStyle=old?'#d9b270':'#98beba';g.lineWidth=2;
      if (old && id===0) {
        g.beginPath();g.arc(36,20,7,0,6.29);g.moveTo(36,27);g.lineTo(36,54);g.lineTo(44,54);g.stroke();
        g.fillStyle='#efce7e';g.fillRect(36,47,5,3);
      } else if (id===1 && old || !old && id===0) {
        for (var j=0;j<4;j++) {
          g.fillStyle=old?'#795538':'#ab916c';g.fillRect(11+j%2,18+j*10,49,9);
          g.fillStyle='#281d17';g.fillRect(17,20+j*10,13,2);
        }
        if (old) {g.fillStyle='#a19375';g.fillRect(33,18,5,40);}
      } else if (!old && id===1) {
        g.beginPath();g.arc(36,35,15,0,6.3);g.stroke();
        for(var n=0;n<10;n++){g.fillStyle='#dbcda4';g.fillRect(34+Math.sin(n*.62)*11,33+Math.cos(n*.62)*11,3,3);}
        g.lineWidth=6;g.beginPath();g.arc(36,42,27,3.6,5.86);g.stroke();
      } else if (old) {
        for (var k=0;k<3;k++) {g.fillStyle=['#c74021','#765728','#365440'][k];g.beginPath();g.arc(36,18+16*k,6,0,6.29);g.fill();}
      } else {
        for(var h=0;h<3;h++){g.strokeRect(14+h*16,19,10,33);g.fillStyle='#92783e';g.fillRect(15+h*16,24+h*5,9,10);}
      }
      var shade = g.createLinearGradient(0,0,66,85);
      shade.addColorStop(0,'#110b0788');shade.addColorStop(.44,'#cbb18d15');shade.addColorStop(1,'#06030277');
      g.fillStyle=shade;g.fillRect(0,0,72,92);
      for(var scuff=0;scuff<70;scuff++){
        g.fillStyle=scuff%3?'#13090744':'#e1c6a126';
        g.fillRect((scuff*19+i*17)%70,(scuff*11+i*5)%88,1+scuff%3,.5);
      }
      g.fillStyle='#0b0806';g.fillRect(0,0,72,2);
      g.fillStyle='#b8a07c';g.fillRect(5,66,61,.7);
      if (eraObjects.children[i].disabled) {g.fillStyle='#080805bb';g.fillRect(0,0,72,67);}
      g.fillStyle='#f8dfb3';g.textAlign='center';g.font='bold 10px monospace';
      g.fillText(p.record.labels[id],36,81);
      g.restore();
    }
    g.restore();
  }

  function syncTicket() {
    syncHistory();
    var book = state.ticket;
    var last = state.carriage === 1;
    hudHidden(ticketCase, !book || state.screen !== 'game' || state.scarePhase !== 'none' ||
      state.transitionLock || state.tunnelState !== 'open' || state.isDucking ||
      (last ? state.locoPhase !== 'brake' || book.stamps.length !== 3 || book.valid :
        state.carriage % 2 !== 0 || book.found));
    if (ticketCase.hidden) return;
    if (book.open && state.reflectMode) book.read=true;
    var key=[state.carriage,book.open,state.reflectMode,book.sequence.length,book.error,book.read].join('/');
    if (book.lastUI===key) return;
    book.lastUI=key;
    ticketToggle.textContent = book.open ? 'TUTUP KARCIS' :
      (last ? 'SUSUN KARCIS IBU' : 'KARCIS IBU ' + book.stamps.length + '/3');
    ticketToggle.setAttribute('aria-expanded', String(book.open));
    document.getElementById('ticket-tray').hidden = !book.open;
    if (!book.open) return;
    document.getElementById('departures').hidden=!book.audit;
    if(book.audit)return paintDepartures(book);
    var clue = last ? 'urutkan cap dari jam paling awal. ' + book.sequence.length + '/3' :
      state.reflectMode ? 'tulisan di embun: “' + ticketClues[book.seat] + '.” tutup kaca untuk mengambilnya.' :
      book.read ? 'ambil karcis di kursi yang ditunjukkan Ibu.' : 'intip kaca untuk membaca tulisan Ibu. tutup kaca, lalu ketuk kursi yang dimaksud.';
    document.getElementById('ticket-hint').textContent = (book.error ? 'salah • −12 tenang. ' : '') + clue;
    ticketButtons.forEach(function (button,i) {
      button.textContent = last ? book.stamps[i] : ticketNames[i];
      button.disabled = last ? book.sequence.includes(i) : state.reflectMode || !book.read;
    });
  }

  function openDepartures(book) {
    var index=Math.floor(Math.random()*3);
    var original=book.records[index], rows=book.records.map(function(p){return {...p};});
    // The duplicate borrows one detail from a different coach.
    var copy={...original};
    if(state.plus)copy.seat=seatLetters[(seatLetters.indexOf(copy.seat)+1)%3];
    else copy.time=book.records[(index+1)%3].time;
    rows.splice(Math.floor(Math.random()*4),0,copy);
    book.audit={rows:rows,copy:copy,reading:false,warning:'',rare:!!state.journey.deadClerk};
  }

  function paintDepartures(book) {
    var a=book.audit,slip=document.getElementById('dispatch-slip');
    var ledger=document.getElementById('dispatch-ledger');
    var label=function(r){return 'G0'+r.coach+' / '+r.seat+' • '+r.time;};
    document.getElementById('ticket-hint').textContent=a.reading?'Ketuk satu cap asli untuk menyematkannya di buku.':
      a.warning+'Cari gerbong yang tercatat dua kali. Coret baris yang berbeda dari salinan.';
    slip.textContent=a.reading?book.records.map(label).join(' · '):a.pin?'Cap asli • '+a.pin.station+' '+label(a.pin):
      a.rare?'Kondektur tanpa kepala menulis namamu di baris berikutnya.':'Buku keberangkatan • tinta di satu baris belum kering.';
    ledger.replaceChildren();
    (a.reading?book.records:a.rows).forEach(function(row,i){
      var btn=document.createElement('button');btn.type='button';
      if(a.reading){
        btn.dataset.stub=i;btn.textContent=row.station+'\n'+label(row);
        btn.setAttribute('aria-pressed',String(row===a.pin));
        btn.onclick=function(){
          if(state.paused||state.ticket!==book||ticketCase.hidden||!book.open||book.audit!==a||!a.reading)return;
          a.pin=row;a.reading=false;paintDepartures(book);
        };
        ledger.appendChild(btn);return;
      }
      btn.dataset.depart=i;btn.textContent=row.station+'\n'+label(row);
      if(a.rare && row===book.audit.rows[0])btn.className='red-ink';
      if(a.pin && row.coach===a.pin.coach)btn.classList.add('same-coach');
      btn.disabled=!!row.verified;
      btn.onclick=function(){
        if(state.paused||state.ticket!==book||ticketCase.hidden||!book.open||book.audit!==a||a.reading)return;
        if(row!==a.copy) {
          book.disturbances++;state.mistakesMade++;
          state.sanity=Math.max(0,state.sanity-9);
          row.verified=true;
          a.warning='Baris asli. −9 tenang. ';
          global.TrainAudio?.playGlassKnock(0);
          if(!state.sanity)return triggerFatalScare('corpse','Baris kelima','Namamu sekarang tercetak di daftar orang hilang.','Periksa gerbong, kursi dan waktu pada salinan karbon.');
          paintDepartures(book);
        }else{
          book.correction=row.station;book.audit=null;book.valid=true;book.open=false;
          state.brakeProgress=45;
          showBanner('“Ibu tidak pernah turun di '+row.station+'. Tarik remnya, Nak.”','safe',4);
        }
        updateHUD();
      };
      ledger.appendChild(btn);
    });
    var toggle=document.getElementById('carbon-copy');
    toggle.setAttribute('aria-pressed',String(a.reading));
    toggle.textContent=a.reading?'Balik ke buku':'Lihat salinan karbon';
    toggle.onclick=function(){if(state.paused||book.audit!==a)return;a.reading=!a.reading;paintDepartures(book);};
  }

  function inspectTicket(index) {
    var book = state.ticket;
    if (!book || !book.open || state.paused || ticketCase.hidden || book.audit || ticketButtons[index].disabled) return;
    var last = state.carriage === 1;
    var correct = last ? book.stamps[index] === book.times[book.sequence.length] : book.seat === index;
    if (!correct) {
      book.sequence = [];
      book.error = true;
      book.disturbances++;
      state.sanity = Math.max(0, state.sanity-12);
      state.mistakesMade++;
      state.fakeoutWindowIdx=index;
      state.fakeoutTimer=1.5;
      if (!last) state.tunnelTimer=Math.min(state.tunnelTimer,4.5);
      if (global.TrainAudio) global.TrainAudio.playStinger(false);
      if (state.sanity<=0) {
        triggerFatalScare('corpse','karcis sekali jalan','nomor kursi di karcis itu berubah menjadi tanggal kematianmu.',
          'intip kaca sebelum memilih. di lokomotif urutkan jam dari paling awal.');
      }
    } else if (last) {
      book.error=false;
      book.sequence.push(index);
      if (book.sequence.length===3) {
        openDepartures(book);
        book.lastUI=null;
        updateHUD();
        return;
      }
    } else {
      var lines = ['nama di karcis itu nama Ibu.', 'di balik karcis, tulisan tanganmu saat kecil.', '“Ibu menunggu di lokomotif.”'];
      book.found=true;
      book.open=false;
      state.journey.lastTicket=index;
      window.Malam?.reply?.(3,SEATS[index].pan);
      state.journey.taps[index]++;
      var stamp=book.order[state.carriage/2-1];
      book.stamps.push(stamp);
      book.records.push({coach:state.carriage,seat:seatLetters[index],time:stamp,
        station:['Jatinegara','Manggarai','Cikini'][book.times.indexOf(stamp)]});
      state.sanity=Math.min(100,state.sanity+8);
      state.tunnelTimer+=3;
      showBanner(book.records.at(-1).station+' '+stamp+' • '+lines[book.stamps.length-1]+' '+book.stamps.length+'/3 • +8 tenang','safe',3.8);
    }
    if (correct && global.TrainAudio) global.TrainAudio.playFocusClick(true);
    updateHUD();
  }

  function setupCarriage(num) {
    state.past = null;
    state.identity=null;
    identityPanel.hidden=true;
    if (state.ticket) {
      state.ticket.open=false;
      state.ticket.read=false;
      state.ticket.lastUI='';
      state.ticket.error=false;
      state.ticket.found=false;
      state.ticket.seat=Math.floor(Math.random()*3);
    }
    state.carriage = num;
    state.glassFocus=state.glassEcho=0;
    state.coinMark=null;
    state.clearedAtStation = false;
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
    state.aisle = null;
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
    var firstStyle = Math.floor(Math.random() * PASSENGER_STYLES.length);
    for (var s = 0; s < 3; s++) {
      var style = PASSENGER_STYLES[(s + firstStyle) % PASSENGER_STYLES.length];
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
      setStatusText(num===6 ? 'Cari yang janggal.' : 'G0' + num + ' • periksa semua pantulan.');
    } else {
      var count = state.nightmare ? 2 : (state.hardMode && num <= 3 && Math.random() < 0.5) ? 2 : 1;
      spawnCarriageAnomalies(num, count);
      state.tunnelTimer = state.hardMode ? (7.2 + Math.random() * 3.8) : (10.5 + Math.random() * 5.0);
      setStatusText(num===6 ? 'Cari yang janggal.' : 'G0' + num + ' • periksa semua pantulan.');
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
    window.Malam?.begin();
    window.Malam?.voice?.();
    state.nightmare = !!window.Malam?.nightmare;
    state.archive = {};
    state.plus=!!window.Malam?.plus;
    state.journey={lastTicket:-1,lastThief:-1,taps:[0,0,0],falseNames:0,caught:[],unchecked:[],checked:0,shadowUntil:0};
    state.past = null;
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
    var times=['00:40','01:08','01:41'];
    var order=times.slice();
    for(var k=2;k>0;k--) {
      var j=Math.floor(Math.random()*(k+1));
      var swap=order[k]; order[k]=order[j]; order[j]=swap;
    }
    state.ticket={ records:[], times:times, order:order, stamps:[], sequence:[], valid:false, disturbances:0 };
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
    showBanner('Intip kaca. Ketuk kursi yang beda di pantulan.', '', 3.6);
  }

  function overhead(a) {
    return a.type==='cursed_led' || a.type==='inverted_strap';
  }

  function anomalyPan(a) {
    if(a.type==='inverted_strap')return (a.strapIndex-2)*.5;
    if(a.type==='cursed_led')return 0;
    return SEATS[a.seatIndex].pan;
  }

  function signalAnomaly(a,whisper) {
    if(overhead(a)){state.radarTop=.85;state.radarTopDanger=true;}
    else pulseSideRadar(anomalyPan(a),whisper);
  }

  function nextInspection() {
    var next=state.anomalies.find(a=>!a.spotted);
    if(!next)return '';
    if(overhead(next))return 'Periksa papan dan pegangan.';
    if(next.type==='wet_footprints')return 'Lihat lantai di bawah kursi.';
    return 'Intip kaca. Hitung lagi penumpangnya.';
  }

  function toggleReflect() {
    if (state.screen !== 'game' || state.paused || state.transitionLock || state.tunnelState === 'blackout' || state.scarePhase !== 'none') return;
    if (state.isDucking) return;
    state.glassEcho=state.reflectMode && state.glassFocus>=1 && state.tunnelState==='open'
      ? (state.hardMode?1.3:1.9) : 0;
    state.glassFocus=0;
    state.reflectMode = !state.reflectMode;
    if(state.glassEcho)showBanner('Jejaknya masih ada. Ketuk sebelum embun hilang.', '',state.glassEcho);
    if (global.TrainAudio) global.TrainAudio.playFocusClick(state.reflectMode);

    if (state.reflectMode && state.anomalies.length > 0) {
      var a = state.anomalies.find(item=>!item.spotted);
      if(!a){updateHUD();return;}
      // Only spend the coin when a seat itself can be tapped, never on
      // a strap, the sign or a puddle sharing its horizontal coordinate.
      if (global.Malam?.carry==='koin gang' && state.tunnelState==='open') {
        var intruder=state.anomalies.find(function(item){
          return !item.spotted && !['inverted_strap','wet_footprints','cursed_led'].includes(item.type);
        });
        if (intruder && global.Malam.useCarry()) {
          state.coinMark=intruder;
          var seat=SEATS[intruder.seatIndex];
          global.TrainAudio?.playGlassKnock(seat.pan);
          showBanner('Koin di '+seat.label+'. Ketuk bayangannya.', 'safe', 3);
        }
      }
      // A sign's red glint can land on any passenger. The sound and
      // accessible radar must point at the fitting, not at that passenger.
      var pan = anomalyPan(a);
      if (Math.random() < 0.65) {
        if (proAudio) {
          proAudio.playVocalHorror(Math.random() < 0.5 ? 'distant_sob' : 'whisper_close', pan, 0, -0.5, 0.55);
        } else if (global.TrainAudio) {
          global.TrainAudio.playWhisper(pan);
        }
      }
      signalAnomaly(a,true);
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
    if (global.KeretaSet?.live && !state.past) {
      var p = global.RitualWorks.framePoint(rect,clientX,clientY,H);
      var camera = coachCamera();
      // Intersect the view ray with the glass even mid-rise from a crouch.
      var tilt=.143*state.duckBlend;
      var z=550,along=(p.y-H*.5)/(z*camera.zoom),sine=Math.sin(tilt),cosine=Math.cos(tilt);
      sy=H*.5+z*(sine+along*cosine)/(cosine-along*sine)-camera.camY/camera.zoom+111*state.duckBlend;
      sx=W*.5+(p.x-W*.5)/(camera.zoom*(cosine-along*sine))-camera.swayX;
      // The extra visible carriage doors are outside the three evidence bays.
      if (sx+state.panX < -22 || sx+state.panX > W+22) return;
    }
    if (state.identity) {
      var slot=global.KeretaSet?.live?Math.round((sx+state.panX-W*.5)/86)+1:Math.floor(sx/80);
      if (sy>=84 && sy<215) chooseManifest(Math.min(2,Math.max(0,slot)));
      return;
    }
    if (state.past) {
      if (sy >= 125 && sy <= 217) touchEvidence(Math.floor(sx/80));
      return;
    }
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

    var matched = null, marked = null;
    for (var i = 0; i < state.anomalies.length; i++) {
      var a = state.anomalies[i];
      // Prefer a new target where a strap overlaps a window. Keep the old
      // mark for feedback if nothing else is under the fingertip.
      if (a.type === 'cursed_led') {
        if (sy >= 28 && sy <= 92 && wx >= 38 && wx <= 246) matched = a;
      } else if (a.type === 'inverted_strap') {
        var strapX = 42 + a.strapIndex * 50;
        if (sy >= 34 && sy <= 142 && Math.abs(wx - strapX) <= 38) matched = a;
      } else if (a.type === 'wet_footprints') {
        var fSeatX = SEATS[a.seatIndex].x;
        if (sy >= 250 && sy <= 326 && Math.abs(wx - (142 + (fSeatX - 142) * Math.max(0, Math.min(1, (316 - sy) / 48)))) <= 37) {
          matched = a;
        }
      } else {
        var seatX = SEATS[a.seatIndex].x;
        if (sy >= 84 && sy < 250 && Math.abs(wx - seatX) <= 44) {
          // Unfocused seats all give the same response. A handle can
          // still be inspected where it crosses a closed window.
          if (!a.spotted && !state.reflectMode && !(state.glassEcho>0)) continue;
          matched = a;
        }
      }
      if (matched && matched.spotted) { marked = matched; matched = null; }
      if (matched) break;
    }

    if (!matched) matched=marked;
    if (matched) {
      state.tapPulse = { x: sx, y: sy, t: 0.72, ok: true };
      if (!matched.spotted) {
        matched.spotted = true;
        // A cold answering tap comes from the wrong side of the marked pane.
        var occupant = state.passengers[matched.seatIndex];
        if (occupant?.anomalyType===matched.type) occupant.markedAt = state.time;
        state.anomaliesSpotted++;
        var info = ANOMALY_INFO[matched.type] || { name: 'anomali' };
        var pan = anomalyPan(matched);
        if (occupant?.anomalyType && matched.type===occupant.anomalyType) window.Malam?.reply?.(1,pan);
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
        signalAnomaly(matched,false);
        var remaining = state.hardMode && nextInspection();
        showBanner(info.name + (remaining ? '. Satu lagi! '+remaining : '. Tekan Usir di Stasiun.'), 'danger', 3.4);
        setStatusText(remaining ? 'Belum semua ditandai.' : 'Entitas ditandai.');
      } else {
        var more=nextInspection();
        showBanner(more?'Cari satu lagi. '+more:'Sudah ditandai. Tekan Usir di Stasiun.', 'warn', 2);
      }
      updateHUD();
      return;
    }

    state.tapPulse = { x: sx, y: sy, t: 0.42, ok: false };
    if (sy >= 84 && sy <= 284) {
      if (state.reflectMode || state.glassEcho>0) {
        // A real commuter flinches at the knock, mirrored by the glass.
        // This is only local feedback, never a verdict on the whole car.
        var seat=SEATS.findIndex(function(item){return Math.abs(wx-item.x)<=41;});
        var person=state.passengers[seat];
        if(person && person.present && sy<250)person.knockAt=state.time;
        var glint=person?.present && sy<250 && state.anomalies.find(a=>a.type==='cursed_led' && a.seatIndex===seat);
        showBanner(glint ? (glint.spotted?'Cahaya papan yang tadi kau tandai. ':'Kilau merah dari papan di atas kaca. ')+
          (glint.spotted?nextInspection()||'Usir di stasiun.':'Periksa tulisannya.') :
          sy>=250?'Tidak ada jejak di situ. Periksa kaca dan pegangan.':
          seat<0?'Ketuk tepat di kaca kursi.':'Pantulan '+SEATS[seat].label+' wajar. Periksa tanda lain.', '', 1.8);
      } else {
        showBanner('aktifkan intip kaca untuk memeriksa bayangan jendela.', '', 1.8);
      }
      if (global.TrainAudio) global.TrainAudio.playFocusClick(false);
    }
  }

  function handleWaitStation() {
    if (state.screen !== 'game' || state.paused || state.transitionLock || state.scarePhase !== 'none') return;
    if (state.tunnelState === 'blackout' || state.carriage === 1) return;
    if (state.hardMode && (!hasSpottedAnomaly() || state.anomalies.some(function (a) { return !a.spotted; }))) {
      showBanner(hasSpottedAnomaly() ? 'Cari satu lagi. '+nextInspection() : 'ketuk semua tanda ganjil dulu. jika aman, langsung pindah.', 'warn', 2.8);
      return;
    }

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
        state.clearedAtStation = true;
        state.platformUntil = state.time + 2.3;
        state.entitiesExpelled++;

        if (hadSpotted) {
          state.sanity = Math.min(100, state.sanity + 12);
          showBanner('ia turun ke peron berkabut (+12 tenang). gerbong sekarang bersih.', 'safe', 3.4);
          window.Malam?.reply?.(2,-.42);
        } else {
          state.mistakesMade++;
          state.journey.unchecked.push('G0'+state.carriage);
          var before=Math.round(state.sanity);
          state.sanity=Math.max(1,state.sanity-12);
          var cost=before-Math.round(state.sanity);
          showBanner('Cap G0'+state.carriage+' kosong'+(cost>0?' (−'+cost+' tenang)':'')+'. Lain kali, tandai dulu.', 'warn', 3.4);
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
        state.clearedAtStation = false;
        spawnCarriageAnomalies(state.carriage, 1);
        showBanner('gerbong tadi aman... sesuatu baru saja naik dari peron gelap (-' + dmg + ' tenang).', 'danger', 3.8);
        setStatusText('ada penumpang baru naik — cek kaca lagi.');
      }

      updateHUD();
    }, delay);
  }

  function handleAdvance() {
    if (state.identity) return;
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

    if (state.journey.checked!==state.carriage &&
        (state.carriage===6 || state.carriage===3 || (state.plus && state.carriage===2))) return inspectManifest();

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
    if (dom['gameover-reason']) {
      dom['gameover-reason'].textContent = state.pendingDeathReason;
      if(state.journey.yus!==undefined)dom['gameover-reason'].textContent+=state.journey.yus
        ? ' Pak Yus memukul kaca dari peron. Di dalam gerbong, kau ikut mengangkat peluit.'
        : ' Sepanjang rel terdengar bunyi rantang beradu dengan bantalan besi.';
    }
    if (dom['gameover-tip']) dom['gameover-tip'].textContent = state.pendingDeathTip;
    if (dom['gameover-summary']) {
      dom['gameover-summary'].textContent =
        'gerbong 0' + state.carriage + ' • mode ' + (window.Malam?.easy ? 'mudah' : state.hardMode ? 'ekstrem' : 'normal') +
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
      if (state.ticket.valid) unlockEnding('karcis_ibu');
      var reunited = state.archive[5]?.safe && state.archive[3]?.safe;
      if (reunited) unlockEnding('surat_terakhir');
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

      if (state.ticket.valid) {
        dom['victory-kicker'].textContent='04:32 WIB • ARSIP RAHASIA 1998';
        dom['victory-title'].textContent='KARCIS PULANG IBU';
        dom['victory-reason'].textContent='di peron fajar, perempuan yang mengantarmu naik kereta tahun 1998 turun sambil menggenggam tiga sobekan. kali ini ia sempat menuntunmu melewati pintu.';
        dom['victory-dispatch-head'].textContent='BUKU STASIUN • 04:32';
        dom['victory-dispatch-body'].textContent='dua penumpang turun. hanya satu pasang jejak basah yang berlanjut sampai ke jalan.';
      }

      if (reunited) {
        dom['victory-kicker'].textContent = 'MANGGARAI • JALUR YANG BERUBAH';
        dom['victory-title'].textContent = 'SURAT TERAKHIR';
        dom['victory-reason'].textContent = 'Seorang teknisi menggandeng ibunya di peron. Ratih menitipkan surat yang tak pernah sempat ia antar. Di amplopnya ada namamu.';
        dom['victory-dispatch-head'].textContent = 'CAP POS • NOVEMBER 1998';
        dom['victory-dispatch-body'].textContent = state.ticket.valid ? '“Ibu tunggu di pintu keluar. Kali ini kita pulang berempat.”' : '“Kamu sudah memulangkan kami. Sekarang cari karcis ibumu.”';
      }
      if (dom['victory-dispatch-body'] && state.journey.caught.length) {
        if(state.journey.yus!==undefined)dom['victory-dispatch-body'].textContent+=state.journey.yus ?
          ' Pak Yus membagi telur dadar dengan anaknya di peron. Dari dasar rantang tertutup, peluit panjang menyuruh kereta berangkat.':
          ' Anak Pak Yus membuka rantang itu. “Lho, tadi Bapak sudah antar yang ini.” Di meja ada dua rantang dengan penyok yang sama.';
        if(state.ticket.correction)dom['victory-dispatch-body'].textContent+=' Salinan karbon dari '+state.ticket.correction+' kupulangkan ke loket. Petugasnya tak punya tangan.';
        if(state.journey.platform) dom['victory-dispatch-body'].textContent+=' Dari jendela '+state.journey.platform+' kulihat Ibu melambai di peron. Besoknya ada bekas lima jari di luar kaca kamarku.';
        var names=[...new Set(state.journey.caught)];
        dom['victory-dispatch-body'].textContent += ' Nama yang kembali ke daftar pagi itu — ' + names.join(', ') + '.';
        if(names.length<state.journey.caught.length)dom['victory-dispatch-body'].textContent+=' Satu nama tercetak lagi di balik kertas.';
      }
      if(state.journey.unchecked.length)dom['victory-dispatch-body'].textContent+=' Cap kosong di '+state.journey.unchecked.join(', ')+'. Di rekaman pintu, ada yang turun tanpa menyentuh peron.';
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
    if (state.identity && !state.paused) return tickManifest(dt);
    if (state.past && state.screen === 'game' && !state.paused) return tickHistory(dt);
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
      if (micSample.spiked && state.tunnelState === 'blackout' && state.isDucking && hasActiveEntity() && state.micPenaltyCooldown <= 0) {
        state.micPenaltyCooldown = 1.65;
        state.micSpikeFlash = 0.85;
        state.sanity = Math.max(0, state.sanity - 18);
        if(state.aisle) state.aisle.listen=1.35;
        var micSide = state.aisle?.x ?? 0;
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
      // A full breath must cover the warning and the longest tunnel.
      var drainRate = state.tunnelState==='warning' ? 3 : state.hardMode ? 16.0 : 13.0;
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
      // Each half of the overhead circuit browns out in sequence.
      state.lightPower=.24+.68*Math.min(1,Math.max(0,state.tunnelTimer/2));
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

    // A deliberate look leaves a short-lived, tappable afterimage. Dropping
    // focus stops the sanity drain. Ducking or a tunnel clears the glass.
    if(!state.reflectMode || state.isDucking || state.tunnelState!=='open')state.glassFocus=0;
    if(state.isDucking || state.tunnelState!=='open' || state.reflectMode)state.glassEcho=0;
    else state.glassEcho=Math.max(0,(state.glassEcho||0)-dt);
    if(state.reflectMode && state.carriage>1 && !state.identity && !state.past &&
       state.tunnelState==='open' && state.glassFocus<1){
      state.glassFocus=Math.min(1,state.glassFocus+dt);
      if(state.glassFocus>=1)showBanner('Tutup kaca. Embunnya bisa kamu tandai.', '',1.5);
    }
    // Whisper-lean closer & slight dread while staring into haunted glass
    if (state.reflectMode && state.anomalies.length > 0 && state.tunnelState === 'open') {
      for (var i = 0; i < state.anomalies.length; i++) {
        var an = state.anomalies[i];
        if (an.type === 'whisper_lean' && state.passengers[an.seatIndex]) {
          state.passengers[an.seatIndex].leanAmount = Math.min(1, state.passengers[an.seatIndex].leanAmount + dt * 0.32);
        }
      }
      if (state.sanity > 10) state.sanity = Math.max(10, state.sanity - (state.hardMode ? 1.5 : .75)*dt);
    }

    // Ambient haunted cues
    if (state.anomalies.length > 0 && state.tunnelState === 'open' && !state.transitionLock) {
      state.ambientWhisperTimer -= dt;
      if (state.ambientWhisperTimer <= 0) {
        var waiting=state.anomalies.filter(a=>!a.spotted);
        var pickA = pickRandom(waiting.length?waiting:state.anomalies);
        signalAnomaly(pickA,true);
        if (overhead(pickA)) {
          if (global.TrainAudio) global.TrainAudio.playLightSpark();
        } else {
          if (global.TrainAudio) global.TrainAudio.playWhisper(anomalyPan(pickA));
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
        var seat=SEATS[state.anomalies[0]?.seatIndex];
        var origin=seat?.pan || (state.tunnelsSurvived%2 ? .78 : -.78);
        state.aisle={x:origin,dir:-Math.sign(origin),listen:0,walk:0};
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
        var hunter=state.aisle;
        if(hunter && hasActiveEntity()){
          // Standing draws the conductor to the player's aisle. Duck and
          // stay quiet until it quits listening and resumes its patrol.
          hunter.listen=state.isDucking?Math.max(0,hunter.listen-dt):.62;
          var step=hunter.listen>0 ? -hunter.x*Math.min(1,dt*2.8) : hunter.dir*dt*.43;
          hunter.walk+=Math.abs(step);
          hunter.x=Math.max(-1,Math.min(1,hunter.x+step));
          if(Math.abs(hunter.x)>=1)hunter.dir=-hunter.dir;
        }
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
          var side = hunter?.x ?? 0;
          pulseSideRadar(side, state.isDucking);
          if (proAudio) proAudio.playVocalHorror('whisper_close', side, 0, 0.65, 0.95);
          else if (global.TrainAudio) global.TrainAudio.playWhisper(side);
          state.blackoutWhisperTimer = 1.2 + Math.random() * 0.9;
        }

        if (hasActiveEntity() && !state.isDucking) {
          state.blackoutExposure += dt;
          var grace = (state.nightmare ? .82 : state.hardMode ? .95 : 1.25) - Math.min(.4, state.ticket.disturbances*.12);
          // One warning per pursuit, before the conductor can take sanity.
          if(hunter && !hunter.warned && state.blackoutExposure>=grace*.45){
            hunter.warned=true;
            pulseSideRadar(hunter.x,true);
            global.TrainAudio?.vibrate?.([25,35,25],'light');
            global.TrainAudio?.playWhisper?.(hunter.x);
          }
          if (state.blackoutExposure > grace) {
            var penRate = state.hardMode ? 44 : 30;
            state.sanity = Math.max(0, state.sanity - penRate*Math.min(dt,state.blackoutExposure-grace));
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
          state.blackoutExposure = Math.max(0, state.blackoutExposure - dt * (hunter?.listen>0 ? .65 : 1.5));
          if(hunter && !state.blackoutExposure && !hunter.listen)hunter.warned=false;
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
  function coachCamera() {
    var still=global.NightOptions?.still || trainMotion.matches;
    var swayX=still?0:Math.sin(state.swayPhase)*1.4*state.trainSpeed;
    var swayY=still?0:Math.abs(Math.sin(state.swayPhase*2))*state.trainSpeed;
    return {swayX:swayX,swayY:swayY,camY:state.duckBlend*54+swayY*.5,
      zoom:1+(still?0:state.reflectBlend*.06)};
  }

  function renderCoin(g,camOffsetX,emissiveBoxes){
    var coin=state.coinMark;
    if(coin && !coin.spotted && state.reflectMode && state.tunnelState==='open' && state.anomalies.includes(coin)){
      var cx=SEATS[coin.seatIndex].x;
      g.save();
      g.translate(cx,117);
      g.fillStyle='#261908';g.fillRect(-4,-8,8,21);
      g.fillStyle='#a46c2f';g.strokeStyle='#ffe3a2';g.lineWidth=1.5;
      g.beginPath();g.arc(0,0,9,0,Math.PI*2);g.fill();g.stroke();
      g.fillStyle='#34200e';g.fillRect(-2,-2,4,4);
      g.fillStyle='#ffdb8c';g.fillRect(-5,-6,6,1);g.fillRect(3,4,2,1);
      g.restore();
      emissiveBoxes.push({x:cx+camOffsetX-10,y:107,w:20,h:20,boost:.85});
    }
  }

  function displayCoach(){
    if (!global.KeretaSet?.available) return false;
    var camera=coachCamera(),swayY=camera.swayY;
    var showInk=!!state.tapPulse || (state.carriage!==1 &&
      (state.footprintSeatIndex>=0 || state.anomalies.some(a=>a.spotted)));
    return global.KeretaSet.present(dom['train-canvas'], {
      s:state,pan:state.panX-camera.swayX,cy:camera.camY/camera.zoom,zoom:camera.zoom,
      active:hasActiveEntity(),showInk:showInk,
      archetype:ANOMALY_INFO[state.anomalies[0]?.type]?.archetype || 'shadow',
      windowGlass:function(g) {
        for(var i=0;i<3;i++)renderWindowAndReflection(g,SEATS[i],state.passengers[i],i,swayY);
        renderCoin(g,0,[]);
      },
      windshield:function(g){
        renderLocomotiveOffscreen(g,camera.swayX,swayY,[],true);
      },
      ink:function(g){
        if(state.carriage!==1){
          if(state.footprintSeatIndex>=0)renderWetFootprints(g,state.footprintSeatIndex);
          renderSpottedMarkers(g,0,[]);
        }
        var p=state.tapPulse;
        if(p){
          g.strokeStyle=p.ok?'#ff484e':'#94d8c4';g.globalAlpha=p.t/.72;g.lineWidth=1.5;
          g.beginPath();g.arc(p.x+22+state.panX,p.y,6+(1-p.t/.72)*18,0,Math.PI*2);g.stroke();
        }
      }
    });
  }

  function renderFrame() {
    if (!ctx || !offCtx) return;
    if(state.past || state.scarePhase==='lunge' || state.scarePhase==='beat' || state.jumpscareFlash>.15)
      global.KeretaSet?.hide();
    else if(displayCoach())return;
    if (state.past) return drawHistory(ctx);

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
      renderCoin(offCtx,camOffsetX,emissiveBoxes);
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
      // Map progress along the aisle to pixels on the floor. Each sole
      // holds its screen coordinate through the stance half of the step.
      var quietPose=global.NightOptions?.still||trainMotion.matches;
      var gait=quietPose?0:(state.aisle?.walk||0)*W*.39/36;
      var paceX=W*(.5+.39*(state.aisle?.x||0));
      offCtx.save();
      offCtx.translate(paceX,154);
      offCtx.scale(state.aisle?.listen?-Math.sign(state.aisle.x)||1:state.aisle?.dir||1,1);
      for(var leg=-1;leg<=1;leg+=2){
        var phase=(gait+(leg>0?.5:0))%1,swing=Math.max(0,phase*2-1);
        var foot=9-36*phase+36*swing*swing*(3-2*swing);
        var lift=Math.sin(swing*Math.PI)*6,sole=leg*2;
        offCtx.fillStyle='rgba(0,0,0,'+(.8-lift*.085)+')';
        offCtx.beginPath();offCtx.ellipse(foot+3,sole,11,2,0,0,Math.PI*2);offCtx.fill();
        offCtx.save();offCtx.lineCap='round';
        offCtx.beginPath();offCtx.moveTo(leg*3,-32);
        offCtx.lineTo(foot*.55+lift,-17-lift*.7);offCtx.lineTo(foot,sole-4-lift);
        offCtx.lineWidth=7;offCtx.strokeStyle=leg<0?'#251e1a':'#5a4941';offCtx.stroke();
        offCtx.lineWidth=1.4;offCtx.strokeStyle='#9b8870';offCtx.stroke();
        offCtx.translate(foot,sole-lift);
        offCtx.rotate(Math.sin(swing*6.28)*.32);
        offCtx.fillStyle=leg<0?'#4c3e32':'#816c59';
        offCtx.beginPath();offCtx.moveTo(-3,-5);offCtx.lineTo(2,-6);
        offCtx.quadraticCurveTo(5,-3,10,-3);offCtx.lineTo(12,0);offCtx.lineTo(-4,0);offCtx.fill();
        for(var toe=0;toe<3;toe++){offCtx.fillStyle='#beab97';offCtx.fillRect(8+toe*1.7,-2,1,1)}
        offCtx.restore();
      }
      for(var fold=-7;fold<=7;fold++){
        offCtx.fillStyle=fold%3===0?'#615f55':fold%2?'#817e71':'#a5a698';
        var hem=34+Math.sin(fold*7+gait*6.28)*3+Math.cos(fold*2)*3;
        offCtx.fillRect(fold*2,-46,2,hem);
        if(fold%3===0)offCtx.fillRect(fold*2,hem-46,1,6);
      }
      offCtx.restore();
      emissiveBoxes.push({x:paceX-22,y:108,w:44,h:48,boost:.23});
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
      var stalkX=(W-bw)*.5+W*.39*(state.aisle?.x||0);
      var rise=(H-bh)*.38;
      offCtx.translate(stalkX+bw*.5,rise+bh*.71);
      offCtx.fillStyle='#373934';offCtx.beginPath();offCtx.moveTo(-bw*.26,-4);
      offCtx.quadraticCurveTo(-bw*.87,10,-bw*.84,H);offCtx.lineTo(bw*.84,H);
      offCtx.quadraticCurveTo(bw*.87,6,bw*.26,-4);offCtx.fill();
      offCtx.strokeStyle='#79735c';offCtx.lineWidth=2;
      for(var seam=-1;seam<=1;seam+=2){
        offCtx.beginPath();offCtx.moveTo(seam*bw*.29,6);
        offCtx.lineTo(seam*bw*.35,bh*.19);offCtx.lineTo(0,bh*.45);offCtx.stroke();
      }
      offCtx.rotate(-(state.aisle?.x||0)*.21);
      offCtx.drawImage(bSprite,-bw*.5,-bh*.71,bw,bh);
      offCtx.restore();
      emissiveBoxes.push({ x: stalkX + 14, y: (H - bh) * 0.38 + 18, w: bw - 28, h: bh - 36, boost: 0.38 * state.sparkFlash });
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
        : (0.35 * lp + state.dawnGlow * 0.45);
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

  // A retired commuter car rebuilt from mismatched sections. Leave the
  // glass clear so reflections and the red sign still read independently.
  function coachTrim(){
    var c=document.createElement('canvas');c.width=WORLD_W*2;c.height=440;
    var b=c.getContext('2d');b.scale(2,2);b.translate(0,-70);
    function ramp(x,y,w,h,inks){
      var r=b.createLinearGradient(x,y,x+w,y+h);
      inks.forEach((v,i)=>r.addColorStop(i/(inks.length-1),v));return r;
    }
    function box(x,y,w,h,r,color){
      b.fillStyle=color;b.beginPath();b.roundRect(x,y,w,h,r);b.fill();
    }
    var chrome=['#192425','#708285','#c2cdbe','#505f60','#172021'];
    box(0,210,284,27,1,ramp(0,210,0,23,['#182022','#4e6064','#283437','#111619']));
    box(0,70,284,14,0,ramp(0,70,0,14,['#0b1014','#33454c','#536065','#181f21']));
    for(var x of [56,142,228]){
      b.lineWidth=4;b.strokeStyle='#090f13';b.beginPath();b.roundRect(x-40,82,80,129,6);b.stroke();
      b.lineWidth=1;b.strokeStyle='#728384';b.stroke();
      box(x-37,212,74,3,1,ramp(0,212,0,3,chrome));
      for(var side of [-1,1]){
        var u=x+side*43;
        box(u-3,77,6,150,1,ramp(u-3,0,6,0,chrome));
        for(var h of [83,88,203,214]){
          box(u-2,h,4,3,1,'#111b1b');box(u-1.5,h,2.5,1.4,.7,'#798382');
        }
      }
      // Folded seams, a faded maroon vinyl back and the rolled seat edge.
      box(x-44,227,88,46,4,'#120e0e');
      box(x-41,228,82,20,3,ramp(0,228,0,20,['#a36c51','#653832','#542624','#28191b']));
      for(var rib=-34;rib<=35;rib+=7){
        b.fillStyle='#1b131459';b.fillRect(x+rib,231,1,16);
        b.fillStyle='#e2ab7520';b.fillRect(x+rib+1,231,1,15);
      }
      box(x-42,248,84,17,4,ramp(0,248,0,17,['#251517','#764135','#996152','#68352e','#301a1b']));
      box(x-40,259,80,1,.4,'#d1956e85');
      box(x-40,266,80,4,1,ramp(0,266,0,4,chrome));
      for(var i=0;i<64;i++){
        b.fillStyle=i%3?'#21140f33':'#fbc59a50';
        b.fillRect(x-38+(i*41+x)%76,230+(i*i*11+x)%32,1+i%3,.65);
      }
      box(x-43,270,86,12,0,'#02050bd4');
      for(var k of [-1,1])box(x+33*k,271,4,14,1,ramp(x+33*k,0,4,0,['#101416','#455153','#111518']));
    }
    for(var p of [99,185]){
      if(p===99){
        box(p-14,216,28,9,.7,'#a5894e');
        b.fillStyle='#251f19';b.font='bold 5px monospace';b.textAlign='center';b.fillText('PRIORITAS',p,222);
      }else{
        box(p-12,216,24,9,.7,'#82775c');
        b.fillStyle='#422f24';b.fillRect(p-10,218,11,1);b.fillRect(p-10,221,7,1);
        b.strokeStyle='#4c3422';b.lineWidth=1.2;b.beginPath();b.arc(p+6,220,3,0,6.29);b.stroke();
        b.beginPath();b.moveTo(p+4,218);b.lineTo(p+8,222);b.stroke();
      }
      box(p-3,226,6,43,2,ramp(p-3,0,6,0,chrome));
      box(p-5,246,10,16,3,ramp(p-5,0,10,0,['#182021','#6f7471','#252628','#14181a']));
    }
    return c;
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
    g.fillStyle='#343c3e';g.fillRect(41,21,WORLD_W-82,12);
    g.fillStyle = '#0a0e10';
    g.fillRect(42, 22, WORLD_W - 84, 9);
    for(var cap of [45,141,237]){
      g.fillStyle='#606965';g.fillRect(cap,23,3,7);
      g.fillStyle='#212322';g.fillRect(cap+1,24,1,4);
    }
    var tubeW=(WORLD_W-104)*.5;
    for(var tube=0;tube<2;tube++){
      var tubeX=50+tube*(tubeW+4);
      var power=state.tunnelState==='warning'?
        Math.min(1,Math.max(0,(state.tunnelTimer-(tube?.16:1.09))/.72)):lp;
      g.fillStyle=power>.05?'rgba(204,245,232,'+(.9*power)+')':'#182022';
      g.fillRect(tubeX,24,tubeW,5);
      if(power>.05&&state.tunnelState!=='blackout'){
        emissiveBoxes.push({x:tubeX+camOffsetX,y:22,w:tubeW,h:10,boost:.7*power});
      }
    }
    g.fillStyle = 'rgba(18, 16, 12, 0.72)';
    g.fillRect(50, 24, 11, 5);
    g.fillRect(WORLD_W - 61, 24, 11, 5);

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

    if(!textures.coach)textures.coach=coachTrim();
    g.drawImage(textures.coach,0,70,WORLD_W,220);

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

    // A porter's overnight bag, buckles and punched paper labels. The
    // carriage number on the luggage reverses with the route display.
    g.save();
    g.translate(99,294);g.rotate(-.055);
    g.fillStyle='#070a0c';g.beginPath();g.ellipse(0,4,30,6,0,0,6.29);g.fill();
    g.strokeStyle='#6a4934';g.lineWidth=3;g.strokeRect(-7,-30,14,8);
    g.fillStyle='#1b1410';g.fillRect(-24,-24,48,27);
    g.fillStyle='#623d29';g.fillRect(-23,-23,44,23);
    g.fillStyle='#271b18';g.fillRect(-23,-15,44,2);
    g.fillStyle='#ad8051';g.fillRect(-21,-23,41,1);
    for(var strap=-16;strap<17;strap+=31){
      g.fillStyle='#36221b';g.fillRect(strap,-24,5,25);
      g.strokeStyle='#b89664';g.lineWidth=1;g.strokeRect(strap,-17,5,6);
      g.fillStyle='#b89664';g.fillRect(strap+2,-18,1,5);
    }
    g.rotate(.18+swayY*.015);
    g.fillStyle=state.isCursedLed?'#bd6a59':'#c1b395';
    g.fillRect(-8,-22,14,15);
    g.fillStyle='#301d1b';g.fillRect(-3,-21,2,2);
    g.font='bold 8px monospace';g.textAlign='center';
    g.fillText(state.isCursedLed?'60':'06',-1,-10);
    g.restore();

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

  // Finger grease collects moisture around the rim. Only a wrong
  // reflection leaves a palm on the inside after the glass is closed.
  function drawCondensate(g,x,y,idx,person){
    var echo=state.glassEcho||0, focus=state.glassFocus||0;
    if((echo<=0 && focus<=0)||state.identity||state.ticket?.open)return;
    var wet=echo>0?Math.min(1,echo*1.6):focus;
    var still=trainMotion.matches||global.NightOptions?.still;
    var abnormal=person?.anomalyType && echo>0;
    g.save();g.translate(x,y);
    g.globalAlpha=wet*.73;
    var fog=g.createRadialGradient(38,42,12,38,42,67);
    fog.addColorStop(0,'rgba(125,177,170,0)');fog.addColorStop(.71,'rgba(147,186,179,.12)');
    fog.addColorStop(1,'rgba(184,212,197,.58)');
    g.fillStyle=fog;g.fillRect(0,0,80,128);
    for(var bead=0;bead<18;bead++){
      var u=3+(bead*37+idx*5)%74,v=7+(bead*17+idx*19)%108;
      var run=(bead%3===1 && !still)?Math.max(0,1.9-echo)*wet*6:0;
      g.fillStyle='#243838';g.fillRect(u,v,1,1.8+run);
      g.fillStyle='#c6e4d9';g.fillRect(u-.6,v+run,.85,1.1);
    }
    if(abnormal){
      var smear=still?3:Math.max(0,(state.hardMode?1.3:1.9)-echo)*8;
      g.translate(idx===2?19:59,53+smear);g.rotate(idx===2?-.31:.31);
      g.scale(idx===2?-1:1,1);
      g.fillStyle='rgba(201,225,203,.59)';
      g.beginPath();g.moveTo(-7,-5);g.bezierCurveTo(-3,-8,7,-6,8,-4);
      g.bezierCurveTo(9,3,6,14,1,13);g.quadraticCurveTo(-7,15,-7,5);
      g.quadraticCurveTo(-17,-1,-13,-4);g.lineTo(-7,1);g.fill();
      for(var finger=-2;finger<2;finger++){
        var h=[10,14,12,8][finger+2],tip=(finger+.5)*5;
        g.beginPath();g.ellipse(tip,-6-h,1.75,3.6,finger*.16,0,6.29);g.fill();
        g.strokeStyle='#c1dac688';g.lineWidth=2.5;g.beginPath();
        g.moveTo(tip,-4-h);g.lineTo((finger+.5)*3.5,-3);g.stroke();
        g.strokeStyle='#14242588';g.lineWidth=.65;g.beginPath();
        g.moveTo(tip+1,-10-h);g.lineTo(tip+1,-11-h-smear);g.stroke();
      }
      g.strokeStyle='#223c3999';g.lineWidth=1;
      for(var crease=0;crease<3;crease++){
        g.beginPath();g.moveTo(-6,1+crease);g.quadraticCurveTo(1,-2+crease,6,4+crease*2);g.stroke();
      }
    }
    g.restore();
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
    // Sodium lamps catch the apartment blocks beyond the rails.
    var haze = g.createLinearGradient(0, wy, 0, wy+wh);
    haze.addColorStop(0,'#0f202b');haze.addColorStop(.56,'#385265');haze.addColorStop(1,'#09131d');
    g.save();g.globalAlpha=(1-state.reflectBlend*.84)*.9;
    g.fillStyle=haze;g.fillRect(wx,wy,ww,wh);
    for(var block=0;block<7;block++) {
      var buildingX=((block*57-scroll*.09)%399+399)%399-56;
      if(buildingX+54<wx||buildingX>wx+ww)continue;
      var roof=wy+28+(block*17)%57;
      g.fillStyle='#101c25';g.fillRect(buildingX,roof,54,99);
      g.fillRect(buildingX+4,roof-6,14,6);
      g.fillRect(buildingX+11,roof-17,1,17);
      for(var pane=0;pane<20;pane++) {
        if ((pane*17+block*11)%9<5)continue;
        g.fillStyle=pane%3?'#ac8052':'#698493';
        g.fillRect(buildingX+4+(pane%5)*10,roof+6+Math.floor(pane/5)*10,5,3);
      }
    }
    g.fillStyle='#091114';g.fillRect(wx,wy+84,ww,3);
    g.fillRect(wx,wy+74,ww,1);g.fillRect(wx,wy+21,ww,1);
    for(var girder=0;girder<6;girder++) {
      var girderX=((girder*62-scroll*.7)%372+372)%372;
      g.fillRect(girderX,wy+74,2,52);
    }
    g.restore();
    // Flashing warm sodium station/tunnel pole lamp zipping past
    var poleX = wx + (((-scroll * 1.45 + idx * 96) % 340) + 340) % 340 - 40;
    if (poleX > wx - 8 && poleX < wx + ww + 8) {
      var streak = g.createRadialGradient(poleX,wy+27,2,poleX,wy+27,34);
      streak.addColorStop(0,'rgba(255,167,89,.61)');
      streak.addColorStop(1,'rgba(255,143,69,0)');
      g.fillStyle=streak;g.fillRect(poleX-34,wy,68,62);
      g.fillStyle = 'rgba(230, 166, 78, 0.25)';
      g.fillRect(poleX, wy, 3, wh);
      g.fillStyle = 'rgba(255, 214, 130, 0.72)';
      g.fillRect(poleX, wy + 24, 3, 5);
    }

    // The platform stands still for one instant after a marked passenger exits.
    if (state.clearedAtStation && state.platformUntil > state.time && idx === 1) {
      g.save();
      g.globalAlpha = Math.min(1, state.platformUntil - state.time);
      g.fillStyle = '#47585a';
      g.fillRect(wx, wy + 27, ww, 101);
      g.fillStyle = '#ccbe93';
      g.fillRect(wx + 9, wy + 30, ww - 18, 13);
      g.font = 'bold 9px monospace';
      g.textAlign = 'center';
      g.fillStyle = '#131818';
      g.fillText('KA • 1998', seat.x, wy + 40);
      for (var k = 0; k < 5; k++) {
        var headX = wx + 7 + k * 16;
        var headY = wy + 54 + (k % 3) * 4;
        g.beginPath();
        g.ellipse(headX, headY, 5, 7, 0, 0, Math.PI * 2);
        g.moveTo(headX-5,headY+6);g.lineTo(headX-9,headY+16);g.lineTo(headX-7,headY+79);
        g.lineTo(headX+8,headY+80);g.lineTo(headX+9,headY+16);g.lineTo(headX+4,headY+6);
        g.fill();
        if (k === 2) {
          g.fillStyle = '#f4dfaf';
          g.fillRect(headX - 3, headY, 2, 1);
          g.fillRect(headX + 2, headY, 2, 1);
          g.fillStyle = '#131818';
        }
      }
      g.restore();
    }

    // An unlit service train passes in the opposite direction. One compartment
    // still has its work lights on and a line of people facing our window.
    if (!state.reflectMode && state.tunnelState === 'open') {
      var passX = ((state.time + (6-state.carriage)*3) % 18 - 5)*113 - 540;
      if (passX < WORLD_W && passX + 540 > 0) {
        g.save();
        g.translate(passX, 102);
        var carriageSkin = g.createLinearGradient(0,0,0,110);
        carriageSkin.addColorStop(0,'#202c31');
        carriageSkin.addColorStop(.18,'#56646a');
        carriageSkin.addColorStop(.66,'#273237');
        carriageSkin.addColorStop(1,'#091018');
        g.fillStyle=carriageSkin;g.fillRect(0,0,540,110);
        g.fillStyle='#0b141a';g.fillRect(0,8,540,3);
        g.fillStyle='#893326';g.fillRect(0,78,540,4);
        for(var bay=0;bay<6;bay++){
          var x0=bay*90+10;
          g.fillStyle='#071116';g.fillRect(x0,16,69,54);
          if (bay===2 || bay===3) {
            g.fillStyle=bay===2?'#90836a':'#728785';g.fillRect(x0+2,18,65,50);
            g.fillStyle='#dbd3ac';g.fillRect(x0+8,19,50,2);
            for(var figure=0;figure<4;figure++){
              var fx=x0+10+16*figure, fy=34+(figure*7+bay)%11;
              g.fillStyle='#0f1519';g.beginPath();g.ellipse(fx,fy,5,7,figure===2?.35:0,0,6.29);g.fill();
              g.beginPath();g.moveTo(fx-2,fy+5);g.lineTo(fx-8,fy+9);
              g.lineTo(fx-8,68);g.lineTo(fx+8,68);g.lineTo(fx+7,fy+10);g.lineTo(fx+2,fy+5);g.fill();
            }
          }
          g.fillStyle='#141c21';g.fillRect(x0+32,17,3,52);g.fillRect(x0+78,0,2,106);
          g.fillStyle='#70818a';g.fillRect(x0,70,69,1);
        }
        g.restore();
      }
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
    var m=state.identity;
    if (m) {
      if (m.platform) platformScene(g,seat,idx,m);
      else {
      var copy=!m.checking && idx===m.thief;
      var model=m.snapshots[copy ? m.donor : idx];
      var delay=copy ? .36 : 0;
      var nod=Math.sin((m.elapsed-delay)*3+model.phase);
      g.translate(seat.x,wy+60);
      g.rotate(.065*nod);
      g.translate(-seat.x,-wy-60);
      renderPassengerReflection(g,seat.x,wy,ww,wh,model,nod*3);
      g.fillStyle=['#dfba6e','#bd857c','#83c6bd','#c5a3d2'][PASSENGER_STYLES.indexOf(model.style)];
      g.fillRect(seat.x-13,wy+86,22,3);
      g.fillStyle='#efe3c7';g.textAlign='center';g.font='bold 9px monospace';
      g.fillText(m.list[copy?m.donor:idx],seat.x,wy+111);
      if (copy && HA) {
        var tear = m.shock>0 ? 1 : Math.pow(Math.max(0,nod),10)*.6;
        if (tear>.08) {
          g.globalAlpha=tear;
          var ghost=HA.bakePortrait('old_woman',1,{w:72,h:92});
          g.drawImage(ghost,seat.x-31,wy+18,62,80);
        }
      }
      }
    } else {
      if(state.glassEcho>0){
        var trace=Math.min(1,state.glassEcho*1.6);
        g.globalAlpha=trace*.23;g.fillStyle='#82beb7';
        g.fillRect(seat.x-ww*.5,wy,ww,wh);
        g.globalAlpha=Math.max(refAlpha,trace*.91);
      }
      renderPassengerReflection(g,seat.x,wy,ww,wh,passenger,swayY);
      if (state.screen==='game' && state.journey?.shadowUntil>state.time && idx===state.journey.face) {
        g.globalAlpha=.25;g.scale(1,-1);
        g.fillStyle='#c7ae84';g.font='bold 10px monospace';g.textAlign='center';
        g.fillText(state.journey.yus===false?'TUNGGU':state.journey.yus?'LARI':'BUKAN DIA',seat.x,-wy-78);
      }
    }
    g.restore();

    drawCondensate(g,wx,wy,idx,passenger);

    // The station clock is traced backwards in the fog on the correct pane.
    var book = state.ticket;
    if (book && book.open && !ticketCase.hidden && idx === book.seat && state.reflectBlend > .15) {
      g.save();
      g.translate(wx+ww*.5, wy+wh-21);
      g.rotate(-.12);
      g.scale(-1,1);
      g.globalAlpha=state.reflectBlend;
      var breath = g.createRadialGradient(0,0,1,0,0,30);
      breath.addColorStop(0,'rgba(187,211,196,.82)');
      breath.addColorStop(1,'rgba(165,199,184,0)');
      g.fillStyle=breath;
      g.fillRect(-30,-25,60,48);
      g.fillStyle='#13242b';
      g.font='italic bold 13px Georgia';
      g.textAlign='center';
      g.fillText(book.order[state.carriage/2-1],0,4);
      for (var drip=0;drip<4;drip++) {
        g.fillStyle='rgba(22,42,49,.55)';
        g.fillRect(-12+drip*7,3,1,(drip*7+state.time*2)%15);
      }
      g.restore();
    }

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
    var elapsed = state.time - (p.markedAt ?? -10);
    var strike = elapsed < .58 ? Math.pow(Math.sin(Math.PI * elapsed/.58),4) : 0;
    var rx = cx + Math.sin(state.swayPhase + p.phase) * 1.0;
    var ry = wy + 18 + swayY * 0.4;
    var stutterFrame = Math.floor(state.time * 6) % 2;

    if (strike > 0 && anom) {
      drawGlassFingers(g,rx,ry+76-strike*27,strike);
      ry -= strike*8;
    }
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
      var reach = state.reflectBlend*(.5+.5*Math.sin(state.time*1.8+p.phase));
      var advance = reach*6+strike*14;
      g.drawImage(kSp,rx-34-advance,ry+8-advance*.6,68+advance*2,88+advance*2);
      if (reach > .55) drawGlassFingers(g,rx,ry+84-reach*28,(reach-.55)*1.7);
      return;
    }

    if (!p.present) return;

    // 3. POCONG SHROUD reflection
    if (anom === 'pocong' && HA) {
      var pSp = HA.bakePortrait('pocong', stutterFrame, { w: 72, h: 92 });
      var slump = Math.pow(Math.max(0,Math.sin(state.time*2.7)),6);
      g.save();
      g.translate(rx,ry+43+slump*6);
      g.rotate(slump*.21 - strike*.22);
      g.drawImage(pSp,-34,-39,68,92);
      g.restore();
      return;
    }

    // 4. HOLLOW GRIN (jaw-dropped corpse + articulated pale fingers on glass)
    if (anom === 'hollow_grin' && HA) {
      var cSp = HA.bakePortrait('corpse', stutterFrame === 1 ? 2 : 1, { w: 72, h: 92 });
      // The passenger is motionless but the reflection inhales against the glass.
      var breathPhase = .5+.5*Math.sin(state.time*3);
      g.drawImage(cSp, rx-35-breathPhase*2,ry+8-breathPhase*5,70+breathPhase*4,90+breathPhase*5);
      var breathFog = g.createRadialGradient(rx,ry+68,1,rx,ry+68,8+breathPhase*16);
      breathFog.addColorStop(0,'rgba(193,221,229,'+(breathPhase*.33)+')');
      breathFog.addColorStop(1,'rgba(115,133,146,0)');
      g.fillStyle=breathFog;g.fillRect(rx-25,ry+43,50,50);
      drawGlassFingers(g, rx, ry + 56, 0.72);
      return;
    }

    // 5. WHITE EYES (old_woman staring unblinking with cold pinpoint catchlights)
    if (anom === 'white_eyes' && HA) {
      var wSp = HA.bakePortrait('old_woman', stutterFrame, { w: 72, h: 92 });
      g.drawImage(wSp, rx - 34, ry + 10, 68, 88);
      // Piercing white catchlight emphasis
      var glance = Math.cos(state.time*1.4)>.82 ? 1.4 : -.4;
      var blink = Math.sin(state.time*3.2)>.985;
      g.fillStyle=blink ? '#141717' : '#f2f8ec';
      g.fillRect(rx-9+glance,ry+46,2,2);
      g.fillRect(rx+6+glance,ry+46,2,2);
      return;
    }

    // 6. TWISTED HEAD (180° inverted upside-down old_woman hanging in glass!)
    if (anom === 'twisted_head' && HA) {
      var tSp = HA.bakePortrait('old_woman', stutterFrame, { w: 72, h: 92 });
      g.save();
      g.translate(rx, ry + 52);
      g.rotate(Math.PI + Math.sin(state.time*1.5)*.19 + strike*.42 + (stutterFrame ? .03 : -.04));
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
    g.rotate((p.anomalyType ? -state.reflectBlend*.23 : 0) + p.headTilt + (p.style.hood ? .16 : p.style.bag ? -.09 : 0));
    g.save();
    g.scale(-.86,.86);
    g.globalAlpha*=.45;
    showCommuterFace(g,p,0);
    g.restore();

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

    for (var side=-1;side<=1;side+=2) {
      g.save();
      g.translate(cx + side*26, y+6);
      g.scale(side,1);
      g.rotate(.16+Math.sin(state.time*2+side)*.07);
      var palm=g.createLinearGradient(-6,0,7,0);
      palm.addColorStop(0,'#1d2829'); palm.addColorStop(.62,'#788988');palm.addColorStop(1,'#283330');
      g.fillStyle=palm;g.beginPath();g.ellipse(0,4,6,10,0,0,6.29);g.fill();
      g.beginPath();g.moveTo(-4,8);g.lineTo(4,8);g.lineTo(12,62);g.lineTo(-6,62);g.fill();
      g.fillStyle='rgba(13,23,28,.73)';g.beginPath();g.moveTo(-5,13);
      g.lineTo(6,15);g.lineTo(19,66);g.lineTo(-9,66);g.fill();
      g.strokeStyle='rgba(169,188,174,.54)';g.lineWidth=.9;
      g.beginPath();g.moveTo(-5,14);g.lineTo(6,16);g.stroke();
      g.lineCap='round';
      for (var f=0;f<5;f++) {
        var bx=(f-2)*2.55;
        var bend = 1.2*Math.sin(Math.floor(state.time*7)*.45+f+side);
        var fy=[-4,-13,-16,-14,-10][f]+bend;
        var tip=bx*1.69+bend;
        g.beginPath();g.moveTo(bx,3);g.lineTo(bx*1.22,(fy+4)*.5);g.lineTo(tip,fy);
        g.strokeStyle='#263438';g.lineWidth=3.3;g.stroke();
        g.strokeStyle='#829491';g.lineWidth=1.8;g.stroke();
        g.fillStyle='#bbc6be';g.fillRect(tip-.6,fy-1,1.2,2);
        g.fillStyle='rgba(149,197,195,.24)';g.fillRect(tip-.6,fy+2,1,22);
      }
      g.restore();
    }
    g.restore();
  }

  // Faces sit in a 22-pixel pool of light. Bake the shapes just once per
  // outfit. Lids and gaze stay live, including the ordinary window reflection.
  var commuterArt=new Map();
  function commuterPortrait(style) {
    if(commuterArt.has(style))return commuterArt.get(style);
    var cap=style.name==='jaket', elder=style.name==='kemeja', scarf=style.hijab, hood=style.hood;
    var head=document.createElement('canvas'),coat=document.createElement('canvas');
    head.width=72;head.height=92;coat.width=96;coat.height=110;
    var h=head.getContext('2d');
    function form(color,path){
      h.fillStyle=color;h.fill(new Path2D(path));
    }
    function seam(color,width,path){
      h.strokeStyle=color;h.lineWidth=width;h.stroke(new Path2D(path));
    }
    function oval(x,y,w,d,col){
      h.fillStyle=col;h.beginPath();h.ellipse(x,y,w,d,0,0,6.29);h.fill();
    }
    function shade(colors){
      var f=h.createLinearGradient(-11,2,10,-3);
      colors.forEach(function(color,i){f.addColorStop(i/(colors.length-1),color)});
      return f;
    }
    h.scale(2,2);h.translate(18,16);h.lineCap='round';
    form('#62463d','M-5 9L-6 22L0 27L6 20L5 8Z');
    form('#30282a','M-6 12L6 10L5 19L-3 21Z');
    if(scarf||hood){
      form(shade(scarf?['#805669','#533347','#372937','#805e6b']:['#677880','#364654','#1a242c','#495867']),
        'M-15 23Q-18 2 -11 -8Q-7 -15 2 -14Q17 -14 15 23Q0 31 -15 23Z');
      form('#15181f','M-11 12 Q-15 -10 1 -10 Q14 -10 11 16 L2 23Z');
    }
    if(!scarf)for(var side of [-1,1]){
      oval(10*side,5,2.2,4.2,'#905f49');oval(10.5*side,5,1,2.5,'#543932');
    }
    h.save();h.scale(elder?1.05:scarf?.96:1,hood?.95:1);
    var key=shade(elder?['#92a096','#705247','#c29570','#976c51','#392f34']:
      cap?['#66827c','#624436','#c58c65','#95684d','#403335']:
      scarf?['#936d61','#805444','#c1977b','#ab7156','#513533']:
      ['#a1aaa4','#644537','#ae906f','#956c50','#383337']);
    form(key,'M-10 0Q-11 -10 0 -10Q11 -9 10 1L9 9L5 15Q0 19 -5 15L-9 10Z');
    form('#48271e70','M-9 7Q-5 10 -2 8L-5 12L-4 15L-8 11Z M8 7Q7 9 3 9L6 14L9 9Z');
    form('#eed1a55a','M1 -6L6 -4L5 0L-2 -1Z M2 7L7 5L6 8Z');
    form('#7d4737','M-1 2L-3 9L2 9L0 7Z');
    form('#f0c496','M0 3L1 7L2 8L-.8 8Z');
    seam('#3c211c',1.1,'M-2 9L-.6 9.4 M2 9L1 9.4');
    seam('#411e1e',1.25,scarf?'M-4 12Q.3 11 3 12':'M-3 12Q0 11.4 3.3 12.2');
    seam('#dba17d',.87,'M-1.7 13L1 13.2');
    seam('#4f352e',.8,'M-2 14L1 14.4');
    if(elder){
      seam('#634337',.8,'M-6 -3Q-1 -4 5 -3 M-4 -1L4 -1 M-3 9L-5 13 M3 9L5 13');
      form('#362c28','M-5 12L-4 10L0 9.7L4 10L5 13L0 11Z');
      seam('#aba291',.8,'M-2 10L-4 11 M1 10L2 11 M-2 15L0 16');
    }
    if(hood||cap||elder){
      form(elder?'#6c726f':'#12161b',elder?
        'M-11 4Q-14 -14 1 -12Q12 -12 11 5L8 -4Q2 -6 -6 -5Z':
        'M-10 5L-13 -3L-10 -2L-12 -7L-6 -10L-8 -13L-1 -11Q11 -16 12 -1L10 3L6 -5L4 -1L2 -4L-7 -1L-7 -4Z');
      seam(elder?'#b1b3a6':'#536064',1,'M-11 -3Q-8 -10 0 -10 M-8 -5L-3 -8 M3 -10L8 -7');
    }
    h.restore();
    if(scarf){
      form('#583447','M-15 12Q0 26 13 11L12 21L-8 29Z');
      seam('#c29797',1,'M-13 9Q-4 22 8 21 M-11 0Q-9 -14 4 -11');
      oval(9,19,2,2,'#af8e57');oval(9,18.5,1.1,1,'#ffe9ba');
    }else if(hood){
      seam('#c6d3cf',1,'M-11 7Q-15 13 -9 16L-5 29');
      oval(-10,8,1.7,2,'#d6dfda');
    }
    h=coat.getContext('2d');h.scale(2,2);h.translate(24,-19);
    form(shade(scarf?['#48394d','#422537','#815464','#413040']:elder?
      ['#3e524a','#304238','#637269','#25332d']:['#303d47','#252b36','#484c55','#26323a']),
      'M-20 38Q-17 19 0 19Q19 21 21 36L18 70L-18 70Z');
    if(elder){
      for(var i=25;i<69;i+=7){
        seam('#ad9a7377',1.6,'M-16 '+i+'h32');
        oval(1,i+2,.9,.9,'#e2d7b3');
      }
      for(i=-12;i<16;i+=7)seam('#1d2e33aa',2,'M'+i+' 27v39');
      form('#24372f','M5 36H13V46L9 48L5 46Z');
      seam('#a8a78c',1,'M7 33V40 M5 37H13');
    }else if(hood){
      seam('#a9ada6',.95,'M-9 25L-5 45 M9 25L7 41');
      seam('#768183',.8,'M0 25V53 M-8 53L-14 60 M8 53L14 60');
      form('#181f25','M-6 52H6V63H-6Z');
      form('#91acac','M-4 53H4V60H-4Z');
    }else if(cap){
      form('#1b252a','M-12 23L-16 31L-4 46L2 39Z');
      seam('#879792',1,'M-15 31L-3 46 M2 29L3 51 M13 37L6 39');
      seam('#796444',4,'M11 22L-10 53');
      seam('#ad997d',.8,'M9 23L-11 52');
    }else{
      for(i=0;i<4;i++)seam('#b794944d',1.5,'M-12 '+(29+i*4)+'Q-3 '+(42+i*4)+' 11 '+(28+i*4));
    }
    // Downsample once rather than rescaling both textures for each seat.
    function native(src){
      var c=document.createElement('canvas');c.width=src.width/2;c.height=src.height/2;
      c.getContext('2d').drawImage(src,0,0,c.width,c.height);
      return c;
    }
    var art={head:native(head),coat:native(coat),looks:[]};
    commuterArt.set(style,art);return art;
  }

  function showCommuterFace(dst,p,brace){
    var art=commuterPortrait(p.style);
    var calm=trainMotion.matches||global.NightOptions?.still;
    var watch=state.reflectBlend>.52?1:0;
    var blink=calm?0:Math.max(0,1-Math.abs((state.time+p.phase)%4.3-.18)/.12);
    var shut=brace>.6||blink>.46||(!calm&&state.time-(p.knockAt??-1)<.16);
    // A saccade or a blink swaps one tiny cached cel. Six states per
    // passenger at most, shared between the seat and the window pane.
    var gaze=watch?1-p.seatIndex:0;
    var index=shut?(brace>.6?1:0):watch?4+gaze:2;
    var cel=art.looks[index];
    if(cel){
      dst.drawImage(cel,-18,-16);
      return;
    }
    cel=art.looks[index]=document.createElement('canvas');
    cel.width=36;cel.height=46;
    var g=cel.getContext('2d');
    g.drawImage(art.head,0,0);g.translate(18,16);
    if(shut)watch=0;
    for(var k=-1;k<=1;k+=2){
      var x=4*k,y=4+.2*k-watch*.45;
      g.fillStyle='#472c28';g.fillRect(x-3,y-1.2,6,2.8);
      g.fillStyle='#2a1d1c';g.fillRect(x-2.8,y-3+(index===1?.8:0),5.6,1.1);
      if(!shut){
        g.fillStyle='#cebaa0';g.fillRect(x-2.1,y,4.2,1.3+watch*.5);
        g.fillStyle='#241711';g.fillRect(x-1.3+gaze,y-.25,2.6,2.1);
      }
      g.fillStyle='#bd8a68';g.fillRect(x-1.5,y+2,3,.8);
      if(p.style.name==='jaket'){
        g.strokeStyle='#40362d';g.lineWidth=1;g.strokeRect(x-3.5,y-2,7,5);
        g.fillStyle='#acb8ac';g.fillRect(x-3,y-1.8,3,.7);
      }
    }
    dst.drawImage(cel,-18,-16);
  }

  function renderForegroundPassenger(g, cx, p, swayY) {
    var breathe = Math.sin(state.time * 1.35 + p.phase) * 0.7;
    // Shoes stay on the carriage floor. Each passenger braces independently
    // when the tunnel warning sounds, then slowly peers up before daylight.
    var still=trainMotion.matches||global.NightOptions?.still;
    var px = cx, py = 180 + swayY * .5;
    var brace = state.tunnelState==='warning'
      ? Math.max(0,Math.min(1,((state.hardMode?2.1:2.5)-state.tunnelTimer-p.phase*.13)/.72))
      : state.tunnelState==='blackout'?Math.max(0,Math.min(1,state.tunnelTimer/.7)):0;
    brace=brace*brace*(3-2*brace);
    if(still){breathe=0;brace=state.tunnelState==='open'?0:1;}
    var startled=still?0:Math.max(0,1-(state.time-(p.knockAt??-1))/.78);
    var lead=p.seatIndex===0?-1:1;
    var startle=still?brace:Math.sin(brace*Math.PI)*.25+brace;
    var turn=lead*(startle*3+(still?0:Math.sin(state.swayPhase+p.phase)*.85));

    g.save();
    g.translate(px, py);

    // Under-bench grounded shadow
    g.fillStyle = 'rgba(0, 0, 0, 0.76)';
    g.beginPath();
    g.ellipse(0, 118, 24, 6, 0, 0, Math.PI * 2);
    g.fill();

    // Bent knees under a folded jacket, toes turned slightly apart.
    for (var side=-1;side<=1;side+=2) {
      g.save();g.scale(side,1);
      var fabric = g.createLinearGradient(3,0,17,0);
      fabric.addColorStop(0,'#10151d');fabric.addColorStop(.54,'#30363b');fabric.addColorStop(1,'#111720');
      g.fillStyle=fabric;g.beginPath();
      g.moveTo(0,70);g.bezierCurveTo(9,59,21,65,19,77);g.lineTo(14,114);g.lineTo(4,114);
      g.lineTo(3,89);g.closePath();g.fill();
      g.fillStyle='#4b535655';g.beginPath();g.moveTo(6,83);g.lineTo(17,80);g.lineTo(14,83);g.fill();
      g.fillStyle='#151a21';g.fillRect(4,110,11,2);
      g.fillStyle='#07090d';g.beginPath();g.ellipse(11,116,8,5,.17,0,6.29);g.fill();
      g.lineWidth=1;g.strokeStyle=p.style.hood?'#7a756b':'#494848';
      g.beginPath();g.moveTo(4,117);g.quadraticCurveTo(13,121,19,118);g.stroke();
      g.fillStyle='#615f57';g.fillRect(9,113,5,1);g.fillRect(10,115,5,.7);
      g.restore();
    }
    g.translate(0,74);
    g.rotate(still?0:Math.sin(state.swayPhase+p.phase)*.021*(1-brace));
    g.scale(1,1-brace*.125);
    g.translate(0,-74+breathe*.3);
    g.drawImage(commuterPortrait(p.style).coat,-24,19,48,55);
    g.fillStyle='#181f24';g.fillRect(-18,73,36,6);

    // Lap commuter bag
    if (p.style.bag) {
      g.fillStyle=p.style.hijab?'#31261f':'#191f24';g.beginPath();g.roundRect(-16,51,31,24,4);g.fill();
      g.fillStyle=p.style.hijab?'#614737':'#324048';g.beginPath();g.roundRect(-15,51,30,10,3);g.fill();
      g.fillStyle=p.style.hijab?'#966c47':'#78807c';g.fillRect(-13,52,23,1);
      g.fillStyle='#231b16';g.fillRect(-8,53,4,13);
      g.strokeStyle='#aa885d';g.lineWidth=1;g.strokeRect(-8,59,4,4);
      g.save();
      g.translate(8,52);g.rotate(.11);
      g.fillStyle='#494638';g.fillRect(-4,0,10,13);
      g.fillStyle='#ada886';g.fillRect(-3,1,8,10);
      g.fillStyle='#433d37';g.fillRect(-2,2,4,4);g.fillRect(-2,7,6,1);
      g.restore();
    }
    // A glance toward the watching player, chin tucked before the blackout.
    g.save();
    g.translate(turn-(p.seatIndex-1)*state.reflectBlend+lead*startled*3,2+breathe*.3+brace*3-startled*4);
    var lean=still?0:Math.sin(state.time*1.17+p.headTilt*33);
    g.rotate(p.headTilt*(1-state.reflectBlend)+lean*.038+brace*(p.phase>3?.21:-.21));
    showCommuterFace(g,p,brace);
    g.restore();
    // The aisle passenger covers their mouth. Window passengers shield
    // an ear. The other hand stays on the knee or clutches the satchel.
    for(var arm=-1;arm<=1;arm+=2){
      g.save();g.scale(arm,1);g.lineCap='round';g.lineJoin='round';
      var front=arm===lead, ear=p.seatIndex!==1;
      var raise=front?Math.max(brace,startled*.54):0;
      var arc=raise*(1-raise)*4;
      var wristX=8+(ear?6:-1)*raise+arc*9+(!front&&brace?(p.style.bag?0:7)*brace:0);
      var wristY=64-(ear?48:44)*raise-(!front&&p.style.bag?brace*11:0);
      var elbowX=19+arc*12+raise*4;
      var elbowY=51-14*raise-arc*4;
      // Sleeve contour, shadow on the jacket and a narrow tube-light rim.
      var sleeve=g.createLinearGradient(5,0,30,0);
      sleeve.addColorStop(0,'#111218');sleeve.addColorStop(.5,p.style.coat);sleeve.addColorStop(.87,'#343c42');sleeve.addColorStop(1,'#151a20');
      g.beginPath();g.moveTo(15,30);g.lineTo(elbowX,elbowY);g.lineTo(wristX,wristY);
      g.strokeStyle='#08090cbf';g.lineWidth=14;g.stroke();
      g.strokeStyle=sleeve;g.lineWidth=11;g.stroke();
      g.beginPath();g.moveTo(elbowX+4,elbowY-1);g.lineTo(wristX+4,wristY-1);
      g.strokeStyle='#a4b5ad65';g.lineWidth=.85;g.stroke();
      g.translate(wristX,wristY);g.rotate(.72+(ear?2.2:1.6)*raise);
      g.fillStyle='#13171b';g.fillRect(-5,-3,10,4);
      g.fillStyle='#998470';g.fillRect(3,-2,1.3,1.3);
      g.fillStyle='#705a4c';g.beginPath();g.ellipse(0,3,4.7,4.3,0,0,6.29);g.fill();
      for(var digit=0;digit<4;digit++){
        var root=digit*2.1-3.2;
        var tip=7+(2-Math.abs(digit-1.4))*(1+raise);
        g.beginPath();g.moveTo(root,4);g.lineTo(root*1.16,tip);
        g.lineWidth=1.7;g.strokeStyle=digit%2?'#977e68':'#b09b84';g.stroke();
      }
      g.restore();
    }
    g.restore();
  }

  var trainMotion=global.matchMedia('(prefers-reduced-motion: reduce)');
  function renderHandStraps(g) {
    // Horizontal stainless steel grab pole
    g.fillStyle = '#3a4d52';
    g.fillRect(0, 67, WORLD_W, 5);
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
      g.fillStyle='#0b1216';g.fillRect(-4,-4,8,8);
      g.fillStyle='#9eaca7';g.fillRect(-2,-4,4,6);
      g.fillStyle='#4e5959';g.fillRect(-2,-2,4,2);
      var dir=inverted?-1:1;
      g.fillStyle='#252526';g.fillRect(-2.4,dir*2,5,dir*18);
      g.fillStyle='#867365';g.fillRect(-2,dir*3,1,dir*16);
      g.strokeStyle='#111b1d';g.lineWidth=4;
      g.beginPath();g.arc(0,26*dir,6,0,6.29);g.stroke();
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
      g.fillStyle='#313435';g.fillRect(-3,dir*16,6,dir*4);
      g.fillStyle='#c1b7a3';g.fillRect(-1,dir*17,2,dir*2);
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

        // Rounded heel, offset instep and five separate wet toe marks.
        g.save();
        g.translate(fx,st.y);
        g.rotate(st.side*.15);
        g.scale(st.side,1);
        g.fillStyle='rgba(5,10,13,.96)';
        g.strokeStyle='rgba(156,222,212,.70)';
        g.lineWidth=.8;
        g.beginPath();
        g.moveTo(-3,-4);g.bezierCurveTo(-3,-8,5,-7,4,-2);
        g.bezierCurveTo(4,2,2,4,3,6);g.bezierCurveTo(2,10,-4,8,-3,5);
        g.bezierCurveTo(0,1,-3,-1,-3,-4);g.fill();g.stroke();
        for(var toe=0;toe<5;toe++){
          var r=1.14-.11*toe;
          g.beginPath();g.ellipse(-3+toe*1.76,-8+toe*toe*.16,r,r*1.32,0,0,6.29);g.fill();g.stroke();
        }
        g.restore();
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
      else if (a.type === 'wet_footprints') { mx=142+(mx-142)*.76;my=280; }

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
  function renderLocomotiveOffscreen(g, swayX, swayY, emissiveBoxes, glassOnly) {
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

    // A clerk keeps punching a ticket even after his head has vanished.
    if(state.ticket?.audit?.rare) {
      var shift=Math.sin(state.time*2.4);
      g.save();
      g.translate(76+shift*4,147);
      g.scale(state.ticket.audit.reading?1.42:1,1);
      g.fillStyle='#12191b';
      g.beginPath();g.moveTo(-27,69);g.lineTo(-26,-9);g.lineTo(-10,-14);
      g.lineTo(10,-14);g.lineTo(28,-8);g.lineTo(23,67);g.fill();
      g.fillStyle='#926644';g.fillRect(-21,-7,10,2);g.fillRect(10,-7,10,2);
      g.fillStyle='#b59978';g.fillRect(-8,-17,16,4);
      g.fillStyle='#491c1d';g.fillRect(-6,-17,12,3);
      g.fillStyle='#080b0d';g.fillRect(-17,-52+shift,33,9);g.fillRect(-19,-43+shift,39,3);
      g.fillStyle='#977c49';g.fillRect(-15,-47+shift,29,1);
      g.translate(0,24+Math.sin(state.time*4)*4);
      g.fillStyle='#c4aa7c';g.fillRect(-14,-8,28,16);
      g.fillStyle='#591419';g.fillRect(4,-4,6,6);
      for(var side=-1;side<=1;side+=2){
        g.save();g.translate(side*18,0);g.rotate(-side*shift*.25);
        for(var digit=0;digit<4;digit++){
          g.fillStyle='#806b58';g.fillRect(side<0?-4:-10,-5+digit*3,14,2);
        }
        g.restore();
      }
      g.restore();
    }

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

    if(glassOnly)return;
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
    g.save();g.translate(70,278);g.rotate(Math.PI*.7);
    for(var tick=0;tick<=20;tick++){
      g.fillStyle=tick>16?'#d74935':'#c1c4ab';
      g.fillRect(tick%5?18:15,-.6,tick%5?2:5,1.2);
      g.rotate(.08*Math.PI);
    }
    g.restore();
    g.save();g.textAlign='center';g.font='6px monospace';
    g.fillStyle='#bbbea9';g.fillText('KM/J',70,291);g.restore();
    var needleAng = Math.PI * (.7 + Math.min(1.6,state.trainSpeed));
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
    // Notched quadrant and mechanical rack. The exposed teeth track the lever.
    for(var tooth=0;tooth<=10;tooth++){
      var ty=252+tooth*4.6;
      g.fillStyle=ty<handleY?'#f2bf71':'#526465';
      g.fillRect(leverX-12,ty,5,2);g.fillRect(leverX+7,ty,5,2);
      g.fillStyle='#0b1113';g.fillRect(leverX+8,ty+1,4,1);
    }
    g.fillStyle='rgba(0,0,0,.65)';g.fillRect(leverX-18,handleY,38,9);
    g.strokeStyle = '#9aaea9';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(leverX, 294);
    g.lineTo(leverX, handleY);
    g.stroke();

    g.fillStyle = state.locoPhase === 'brake' ? '#ff2c34' : '#632024';
    g.fillRect(leverX - 19, handleY - 5, 38, 10);
    g.fillStyle='#ff967275';g.fillRect(leverX-18,handleY-4,36,2);
    g.fillStyle='#3b1216';g.fillRect(leverX-18,handleY+3,36,2);
    for(var rib=-15;rib<=15;rib+=3)g.fillRect(leverX+rib,handleY-2,1,5);
    g.fillStyle='#ceb99c';
    g.fillRect(leverX-19,handleY-4,2,7);g.fillRect(leverX+17,handleY-4,2,7);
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
    if (window.Malam?.frame && !window.Malam.frame(ts)) { requestAnimationFrame(frame); return; }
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
    window.Malam?.dialogueWhen?.(()=>state.screen==='game' && !state.paused &&
      state.carriage>1 && state.scarePhase==='none' && state.tunnelState==='open' &&
      state.tunnelTimer>3 && !state.transitionLock && !state.isDucking && !state.reflectMode &&
      !state.identity && !state.past && !state.ticket?.open && !state.ticket?.audit);
    window.Malam?.incident?.(function(event) {
      if (state.screen!=='game' || !state.journey || state.carriage===1) return;
      if(event.rare)state.journey.deadClerk=true;
      state.journey.shadowUntil=state.time+(event.rare ? 3.4 : 1.8);
      state.journey.face=event.index%3;
    });
    identityButtons.forEach(function(button,i){button.onclick=function(){chooseManifest(i);};});
    identityCompare.onclick=function(){
      if (!state.identity || state.paused) return;
      if(state.identity.yard)return handleSignal(state.identity,3);
      state.identity.checking=!state.identity.checking;
      if(state.identity.checking)state.journey.checks=(state.journey.checks||0)+1;
      paintManifest();
    };
    eraOpen.addEventListener('click', enterHistory);
    document.getElementById('era-leave').onclick = function () { finishHistory(false); };
    ticketToggle.addEventListener('click',function () {
      if (!state.ticket || ticketCase.hidden || state.paused) return;
      state.ticket.open=!state.ticket.open;
      syncTicket();
    });
    ticketButtons.forEach(function (button,index) {
      button.addEventListener('click',function () { inspectTicket(index); });
    });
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
      var ownsParentPause = false;
      global.WarungIndieSDK.onParentCommand('pause', function (paused) {
        if (paused === ownsParentPause || (paused && state.paused)) return;
        ownsParentPause = paused;
        if (state.screen === 'game') {
          if (paused) state.dragging = false;
          setPaused(paused);
        } else if (global.TrainAudio) {
          global.TrainAudio.setPaused(paused);
        }
      });
    }

    // Desktop keyboard shortcuts
    global.addEventListener('keydown', function (e) {
      if (state.screen !== 'game') return;
      if (e.repeat && e.code !== 'Space') return;
      if (e.target instanceof Node && (ticketCase.contains(e.target) || e.target === eraOpen || eraControls.contains(e.target)) && (e.code==='Enter'||e.code==='Space')) return;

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
      if (state.paused || state.past || state.identity) return;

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
