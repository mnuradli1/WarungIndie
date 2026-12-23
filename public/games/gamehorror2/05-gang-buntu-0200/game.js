/* ============================================================================
   GANG BUNTU 02:00 — Artisanal First-Person Indonesian Alleyway Stalker
   240x380 Pixelated Night-Camera Renderer + HorrorArtisanal NightPass & Portraits
   Pure Vanilla JS • Zero External Assets • 60 FPS Portrait Mobile-First
   ============================================================================ */
(function () {
  'use strict';

  var HA = window.HorrorArtisanal;
  var W = 240;
  var H = 380;
  var TOTAL_DIST = 160; // meters (8 blocks x 20m = Gang 0..8)
  var BLOCK_LEN = 20;
  var TARGET_GANG = 8;
  var MAX_NYALI = 3;
  var SAVE_KEY = 'gang_buntu_0200_v1';

  // ==================== 15 ICONIC ALLEY ANOMALIES (CODEX) ====================
  var ANOMALIES = [
    { id: 'footsteps', name: 'Langkah Tertinggal', codexNote: 'Setiap kali berhenti melangkah, masih terdengar satu tapak kaki basah menyusul 0.6 detik di belakang.' },
    { id: 'pocong', name: 'Sosok Kafan Bawah Lampu', codexNote: 'Sosok terbungkus kain kafan kotor berdiri kaku tepat di bawah lampu sodium yang berkedip.' },
    { id: 'wallhead', name: 'Kepala Atas Tembok', codexNote: 'Wajah pucat berambut panjang basah mengintip diam dari balik batas tembok beton kiri.' },
    { id: 'eyes', name: 'Celah Pintu Warung', codexNote: 'Papan penutup warung kayu sedikit renggang dengan sepasang mata dingin mengawasi dari dalam.' },
    { id: 'laundry', name: 'Jemuran Berbekas Tangan', codexNote: 'Kain putih di tali jemuran bergoyang kencang tanpa angin dengan noda telapak tangan merah gelap.' },
    { id: 'poster', name: 'Selebaran Darah', codexNote: 'Kertas kontrakan di tembok kanan berubah menjadi tulisan merah basah: jangan menoleh.' },
    { id: 'blood', name: 'Tetesan Kanopi Seng', codexNote: 'Air hujan yang menetes dari kanopi seng berkarat berubah pekat merah gelap di sepanjang tembok.' },
    { id: 'redsky', name: 'Langit Memerah', codexNote: 'Celah langit sempit di atas Gang Melati memerah seperti bara saat hujan masih turun.' },
    { id: 'gamelan', name: 'Pelog dari Rumah Kosong', codexNote: 'Dentingan gamelan pelog sumbang merembes pelan dari balik pintu kayu yang tergembok rapat.' },
    { id: 'bakso', name: 'Gerobak Kosong 02:00', codexNote: 'Gerobak bakso tanpa penjual berdiri di pinggir gang disertai bunyi sendok beradu mangkok.' },
    { id: 'greenlamp', name: 'Lampu Hijau Keramat', codexNote: 'Bohlam lampu gang berubah hijau pekat dan memantul dingin di permukaan genangan aspal.' },
    { id: 'chalk', name: 'Coretan Kapur Pulang', codexNote: 'Tulisan kapur putih "pulang" dicoret berulang dan terburu-buru di dinding beton lembap.' },
    { id: 'deadend', name: 'Tembok Buntu Mendadak', codexNote: 'Ujung gang tertutup tembok bata mentah sebelum lenyap lagi saat lampu senter dimatikan.' },
    { id: 'longstrobe', name: 'Senter Korslet di Lorong', codexNote: 'Lampu senter HP meredup dan berkedip liar sementara ujung gang terasa menjauh kembali.' },
    { id: 'reverse_whisper', name: 'Bisikan Terbalik', codexNote: 'Tarikan napas dan bisikan terputar mundur mendekat tepat di belakang daun telinga lalu putus.' }
  ];

  // ==================== DOM REFERENCES ====================
  var shellEl = document.getElementById('phone-shell');
  var stageWrap = document.getElementById('stage-wrap');
  var canvas = document.getElementById('alley-canvas');
  var mainCtx = canvas.getContext('2d', { alpha: false });
  var outImg = mainCtx.createImageData(W, H);

  // Offscreen scene canvas rendered cleanly before HorrorArtisanal.renderNightPass
  var sceneCanvas = document.createElement('canvas');
  sceneCanvas.width = W;
  sceneCanvas.height = H;
  var sctx = sceneCanvas.getContext('2d', { alpha: false, willReadFrequently: true });

  var screenStart = document.getElementById('screen-start');
  var screenGameover = document.getElementById('screen-gameover');
  var screenVictory = document.getElementById('screen-victory');
  var hudTop = document.getElementById('hud-top');
  var controlDeck = document.getElementById('control-deck');

  var edgeLeft = document.getElementById('edge-left');
  var edgeRight = document.getElementById('edge-right');
  var edgeRear = document.getElementById('edge-rear');
  var edgeTop = document.getElementById('edge-top');

  var startRealClock = document.getElementById('start-real-clock');
  var returningMemoryEl = document.getElementById('returning-memory');
  var startBestEl = document.getElementById('start-best');

  var hudClock = document.getElementById('hud-clock');
  var hudMicDot = document.getElementById('hud-mic-dot');
  var hudGang = document.getElementById('hud-gang');
  var hudDist = document.getElementById('hud-dist');
  var hudBpm = document.getElementById('hud-bpm');
  var hudNyali = document.getElementById('hud-nyali');
  var hudBreathBar = document.getElementById('hud-breath-bar');
  var viewBadge = document.getElementById('view-badge');
  var alleyCaption = document.getElementById('alley-caption');
  var gangFlash = document.getElementById('gang-flash');
  var gangFlashTitle = document.getElementById('gang-flash-title');
  var gangFlashSub = document.getElementById('gang-flash-sub');

  var btnStart = document.getElementById('btn-start');
  var btnRetry = document.getElementById('btn-retry');
  var btnPlayAgain = document.getElementById('btn-play-again');
  var btnMute = document.getElementById('btn-mute');
  var icoSoundOn = document.getElementById('ico-sound-on');
  var icoSoundOff = document.getElementById('ico-sound-off');
  var btnCodexStart = document.getElementById('btn-codex-start');
  var btnCodexHud = document.getElementById('btn-codex-hud');
  var btnCodexWin = document.getElementById('btn-codex-win');
  var btnCodexClose = document.getElementById('btn-codex-close');
  var modalCodex = document.getElementById('modal-codex');
  var codexListEl = document.getElementById('codex-list');
  var codexCountEl = document.getElementById('codex-count');
  var codexBarFillEl = document.getElementById('codex-bar-fill');
  var codexBtnCountStart = document.getElementById('codex-btn-count-start');
  var codexBtnCountWin = document.getElementById('codex-btn-count-win');

  var btnMicToggle = document.getElementById('btn-mic-toggle');
  var micChipLbl = document.getElementById('mic-chip-lbl');
  var btnGyroToggle = document.getElementById('btn-gyro-toggle');
  var gyroChipLbl = document.getElementById('gyro-chip-lbl');
  var btnGyroRecenter = document.getElementById('btn-gyro-recenter');

  var btnWalk = document.getElementById('btn-walk');
  var walkSub = document.getElementById('walk-sub');
  var btnLookback = document.getElementById('btn-lookback');
  var btnHold = document.getElementById('btn-hold');
  var holdSub = document.getElementById('hold-sub');
  var btnTorch = document.getElementById('btn-torch');
  var torchSub = document.getElementById('torch-sub');

  // ==================== SHARED HORROR ENGINES ====================
  var mic = (window.HorrorMic && window.HorrorMic.create) ? window.HorrorMic.create() : null;
  var gyro = (window.HorrorGyro && window.HorrorGyro.create) ? window.HorrorGyro.create() : null;

  // ==================== PROCEDURAL ASSETS (BAKED ONCE AT BOOT) ====================
  var assets = {
    wallLeft: null,
    wallRight: null,
    shutter: null,
    brick: null,
    portraits: {},
    dustMotes: null
  };

  function bakeWallSurface(seed) {
    var c = HA.bakeSurface(128, 128, 'bunker_concrete', seed);
    var g = c.getContext('2d');
    var img = g.getImageData(0, 0, 128, 128);
    var d = img.data;
    for (var y = 0; y < 128; y++) {
      for (var x = 0; x < 128; x++) {
        var idx = (y * 128 + x) * 4;
        // Creeping dark green-black kampung moss near bottom
        var mossLine = 84 + Math.sin(x * 0.12 + seed) * 10 + (HA.vnoise(x * 0.08, seed) - 0.5) * 16;
        if (y > mossLine) {
          var m = Math.min(1, (y - mossLine) / 28);
          d[idx] = Math.max(8, d[idx] * (1 - m * 0.58));
          d[idx + 1] = Math.max(12, d[idx + 1] * (1 - m * 0.34));
          d[idx + 2] = Math.max(8, d[idx + 2] * (1 - m * 0.56));
        }
        // Rain seepage vertical dark streaks
        var streak = HA.vnoise(x * 0.25 + seed, 1.3);
        if (streak > 0.68 && y < 110 * streak) {
          d[idx] *= 0.78;
          d[idx + 1] *= 0.79;
          d[idx + 2] *= 0.80;
        }
        // Subtle horizontal plaster joints
        if (y === 42 || y === 84) {
          d[idx] *= 0.65;
          d[idx + 1] *= 0.65;
          d[idx + 2] *= 0.65;
        }
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function bakeShutterSurface() {
    var c = HA.bakeSurface(64, 96, 'wood', 47);
    var g = c.getContext('2d');
    // Vertical wooden warung planks + crossbars
    g.fillStyle = 'rgba(12, 8, 6, 0.52)';
    for (var x = 8; x < 64; x += 8) g.fillRect(x, 0, 1, 96);
    g.fillStyle = 'rgba(28, 18, 12, 0.8)';
    g.fillRect(0, 18, 64, 6);
    g.fillRect(0, 68, 64, 6);
    // Padlock hardware
    g.fillStyle = '#4c3e32';
    g.fillRect(28, 44, 8, 10);
    g.fillStyle = '#14100e';
    g.fillRect(30, 48, 4, 4);
    return c;
  }

  function bakeBrickSurface() {
    var c = document.createElement('canvas');
    c.width = 96; c.height = 96;
    var g = c.getContext('2d');
    g.fillStyle = '#2d2622';
    g.fillRect(0, 0, 96, 96);
    for (var row = 0; row < 12; row++) {
      var off = (row % 2) * 8;
      for (var col = -1; col < 7; col++) {
        var n = HA.hash2(col + 10, row + 10);
        var r = Math.round(78 + n * 34);
        var gr = Math.round(34 + n * 16);
        var b = Math.round(26 + n * 12);
        g.fillStyle = 'rgb(' + r + ',' + gr + ',' + b + ')';
        g.fillRect(col * 16 + off + 1, row * 8 + 1, 14, 6);
      }
    }
    g.fillStyle = 'rgba(162, 22, 24, 0.78)';
    g.font = 'bold 13px monospace';
    g.textAlign = 'center';
    g.fillText('BUNTU', 48, 52);
    return c;
  }

  function initAssets() {
    assets.wallLeft = bakeWallSurface(17);
    assets.wallRight = bakeWallSurface(53);
    assets.shutter = bakeShutterSurface();
    assets.brick = bakeBrickSurface();
    assets.dustMotes = HA.createDustMotes(26, W, H);

    // Pre-bake 2-frame uncanny portraits for 6 FPS stutter
    var kinds = ['shadow', 'old_woman', 'pocong', 'kuntilanak'];
    for (var i = 0; i < kinds.length; i++) {
      var k = kinds[i];
      assets.portraits[k] = [
        HA.bakePortrait(k, 0, { w: 96, h: 124 }),
        HA.bakePortrait(k, 1, { w: 96, h: 124 })
      ];
    }
    // Pre-bake closeup frames so jumpscare has zero stutter
    HA.bakePortrait('old_woman', 0, { w: 160, h: 200 });
    HA.bakePortrait('old_woman', 1, { w: 160, h: 200 });
    HA.bakePortrait('old_woman', 2, { w: 160, h: 200 });
    HA.bakePortrait('pocong', 2, { w: 160, h: 200 });
    HA.bakePortrait('kuntilanak', 2, { w: 160, h: 200 });
  }

  // ==================== PERSISTENCE (HUB-COMPATIBLE!) ====================
  var saveData = {
    visits: 0,
    bestGang: 0,
    escapes: 0,
    resets: 0,
    totalResets: 0,
    anomaliesSeen: [],
    discovered: [],
    endings: []
  };

  function loadSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          saveData.visits = p.visits || 0;
          saveData.bestGang = p.bestGang || 0;
          saveData.escapes = p.escapes || 0;
          saveData.resets = p.resets || p.totalResets || 0;
          saveData.totalResets = saveData.resets;
          var seen = Array.isArray(p.anomaliesSeen) ? p.anomaliesSeen : [];
          var disc = Array.isArray(p.discovered) ? p.discovered : [];
          var merged = seen.slice();
          for (var i = 0; i < disc.length; i++) {
            if (merged.indexOf(disc[i]) === -1) merged.push(disc[i]);
          }
          saveData.anomaliesSeen = merged;
          saveData.discovered = merged.slice();
          saveData.endings = Array.isArray(p.endings) ? p.endings : [];
        }
      }
    } catch (e) {}
    saveData.visits++;
    persistSave();
  }

  function persistSave() {
    saveData.totalResets = saveData.resets;
    saveData.deaths = saveData.resets;
    saveData.discovered = saveData.anomaliesSeen.slice();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData)); } catch (e) {}
  }

  function recordAnomaly(id) {
    if (!id) return;
    if (state.runAnomalies.indexOf(id) === -1) state.runAnomalies.push(id);
    if (saveData.anomaliesSeen.indexOf(id) === -1) {
      saveData.anomaliesSeen.push(id);
      persistSave();
      updateCodexBadges();
    }
  }

  function updateCodexBadges() {
    var n = saveData.anomaliesSeen.length;
    if (codexBtnCountStart) codexBtnCountStart.textContent = String(n);
    if (codexBtnCountWin) codexBtnCountWin.textContent = String(n);
  }

  function renderCodex() {
    var seen = saveData.anomaliesSeen.length;
    var total = ANOMALIES.length;
    codexCountEl.textContent = seen + ' / ' + total + ' Terungkap';
    codexBarFillEl.style.width = Math.round((seen / total) * 100) + '%';
    var html = '';
    for (var i = 0; i < total; i++) {
      var a = ANOMALIES[i];
      var found = saveData.anomaliesSeen.indexOf(a.id) !== -1;
      var num = String(i + 1).padStart(2, '0');
      html += '<div class="codex-item ' + (found ? 'discovered' : 'locked') + '">';
      html += '<div class="codex-item-top"><span class="codex-name">' + (found ? a.name : '---') + '</span>';
      html += '<span class="codex-num">ARSIP #' + num + '</span></div>';
      html += '<p class="codex-note">' + (found ? a.codexNote : 'Belum ditemui di Gang Melati.') + '</p></div>';
    }
    codexListEl.innerHTML = html;
  }

  function openCodex() {
    renderCodex();
    modalCodex.hidden = false;
  }

  function closeCodex() {
    modalCodex.hidden = true;
  }

  function getRealTimeStr() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function formatDuration(sec) {
    var s = Math.max(0, Math.floor(sec));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function updateStartMetaUI() {
    var rt = getRealTimeStr();
    startRealClock.textContent = rt + ' WIB';
    updateCodexBadges();
    if (startBestEl) {
      startBestEl.textContent = saveData.escapes > 0
        ? ('Lolos: ' + saveData.escapes + 'x')
        : ('Terjauh: Gang ' + saveData.bestGang + '/8');
    }

    var msg = '';
    if (saveData.escapes > 0) {
      msg = 'kamu sudah ' + saveData.escapes + ' kali sampai ke jalan raya. tapi pukul ' + rt + ' ini kakimu masuk lagi.';
    } else if (saveData.resets > 0) {
      msg = 'sudah ' + saveData.resets + ' kali kamu tertinggal di gang ini. terjauhmu baru gang ' + saveData.bestGang + '.';
    } else if (new Date().getHours() < 5) {
      msg = 'sudah pukul ' + rt + '. hujan di luar gang belum juga reda.';
    }
    if (msg) {
      returningMemoryEl.textContent = msg;
      returningMemoryEl.hidden = false;
    } else {
      returningMemoryEl.hidden = true;
    }
  }

  // ==================== GAME STATE ====================
  var runTimers = [];
  function addRunTimeout(fn, ms) {
    var id = setTimeout(function () {
      var idx = runTimers.indexOf(id);
      if (idx !== -1) runTimers.splice(idx, 1);
      fn();
    }, ms);
    runTimers.push(id);
    return id;
  }
  function clearRunTimers() {
    for (var i = 0; i < runTimers.length; i++) {
      clearTimeout(runTimers[i]);
    }
    runTimers.length = 0;
  }

  var state = {
    mode: 'start', // 'start' | 'playing' | 'dread' | 'scare' | 'gameover' | 'victory'
    paused: false,
    elapsed: 0,
    runStart: 0,
    dist: 0,           // 0 .. 160m
    gang: 0,           // 0 .. 8
    bestGangRun: 0,
    nyali: MAX_NYALI,
    mistakes: 0,
    breath: 100,       // 0 .. 100
    gaspLock: 0,
    bpm: 72,
    runAnomalies: [],

    // View & flashlight
    torchOn: true,
    torchFlicker: 1.0,
    torchGlitchTimer: 0,
    darkBlind: 0,
    panX: 0,           // -1 .. +1 horizontal flashlight aim
    lookBack: false,
    lookBackBlend: 0,  // 0 = forward, 1 = backward
    lookBackHoldTime: 0,
    lookBackStallCd: 0,
    everCaughtStare: false,

    // Walking & trailing footsteps
    walking: false,
    holdingBreath: false,
    walkPhase: 0,
    stepDistAcc: 0,
    stepSide: 1,
    wasWalking: false,
    trailingSteps: [], // [{ t: sec, dist: m, drag: bool }]
    trailCaptionShown: false,

    // Stalker AI ("Penguntit di Belakang")
    stalkerDist: 14.0,     // meters behind player (1.5m = fatal!)
    stalkerPhase: 'tail',  // 'tail' | 'hunt_warn' | 'hunt_pass' | 'retreat'
    stalkerTimer: 0,
    huntCooldown: 14.0,
    huntSafeTime: 0,
    huntStepTimer: 0,
    stalkerVisibleSide: 0,

    // Front alley anomaly & fake-out events
    blockEvents: [],       // generated per Gang 1..7
    activeFront: null,     // { kind, zDist, side, resolved, calmTime, warned }
    activeBlockAnom: null, // visual alley anomaly active in current Gang block
    fakeCat: null,         // { zDist, x, vx }
    coatSpots: [],         // world Z positions of neighbor's hanging raincoat fake-outs

    // Atmosphere timers
    lightning: 0,
    lightningTimer: 11.0,
    thunderDelay: 0,
    tokekTimer: 9.0,
    dogTimer: 19.0,
    dripTimer: 4.5,
    heartbeatTimer: 0,
    anomAudioTimer: 0,
    captionTimer: 0,
    gangFlashTimer: 0,
    hitInvuln: 0,

    // Scare choreography (0.35s dread-beat + 0.75s 3-frame lunge)
    dreadTimer: 0,
    scareTimer: 0,
    scareArchetype: 'old_woman',
    scareReason: '',
    scareTip: '',
    scareFromBehind: true,

    // Mic & Gyro
    micAlertCd: 0,
    micHotTimer: 0
  };

  var input = {
    walk: false,
    lookBack: false,
    holdBreath: false,
    panLeft: false,
    panRight: false
  };

  // ==================== CAPTION & HUD HELPERS ====================
  function showCaption(text, dread, dur) {
    alleyCaption.textContent = text;
    alleyCaption.classList.toggle('dread', !!dread);
    alleyCaption.hidden = false;
    state.captionTimer = dur || 3.4;
  }

  function showGangMarker(gangNum) {
    var rem = Math.max(0, Math.round(TOTAL_DIST - state.dist));
    gangFlashTitle.textContent = gangNum >= TARGET_GANG ? 'GERBANG JALAN RAYA' : ('GANG ' + gangNum);
    gangFlashSub.textContent = gangNum >= TARGET_GANG ? 'lampu jalan sudah dekat' : ('sisa ' + rem + ' meter lagi');
    gangFlash.hidden = false;
    state.gangFlashTimer = 2.2;
  }

  function syncMuteUI() {
    var m = window.GangAudio && window.GangAudio.isMuted();
    icoSoundOn.hidden = m;
    icoSoundOff.hidden = !m;
  }

  function syncNyaliUI() {
    var pips = hudNyali.querySelectorAll('.pip');
    for (var i = 0; i < pips.length; i++) {
      pips[i].classList.remove('on', 'low');
      if (i < state.nyali) {
        pips[i].classList.add(state.nyali === 1 ? 'low' : 'on');
      }
    }
  }

  function syncTorchUI() {
    btnTorch.classList.toggle('active', state.torchOn);
    btnTorch.setAttribute('aria-pressed', state.torchOn ? 'true' : 'false');
    torchSub.textContent = state.torchOn ? 'nyala' : 'mati';
  }

  // ==================== RUN GENERATOR (BLOCKS 1..7 + FAKE-OUTS) ====================
  function buildAlleySchedule() {
    // Visual/audio atmospheric anomalies distributed across Gang 1..7 (all 15 anomalies obtainable!)
    var atmosPool = ['poster', 'eyes', 'blood', 'laundry', 'redsky', 'gamelan', 'bakso', 'greenlamp', 'chalk', 'longstrobe', 'reverse_whisper'];
    for (var i = atmosPool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = atmosPool[i]; atmosPool[i] = atmosPool[j]; atmosPool[j] = tmp;
    }

    // Front hazard encounters placed on specific Gang blocks (always fair & distinct!)
    var hazardBlocks = [
      { gang: 2, kind: 'wallhead', archetype: 'kuntilanak', side: -1 },
      { gang: 4, kind: 'pocong', archetype: 'pocong', side: 0 },
      { gang: 6, kind: 'deadend', archetype: 'old_woman', side: 0 },
      { gang: 7, kind: 'pocong', archetype: 'pocong', side: 0 }
    ];

    state.blockEvents = [];
    for (var g = 0; g <= TARGET_GANG; g++) {
      var haz = null;
      for (var h = 0; h < hazardBlocks.length; h++) {
        if (hazardBlocks[h].gang === g) { haz = hazardBlocks[h]; break; }
      }
      state.blockEvents.push({
        gang: g,
        atmos: (g >= 1 && g <= 7) ? atmosPool[(g - 1) % atmosPool.length] : null,
        hazard: haz ? { kind: haz.kind, archetype: haz.archetype, side: haz.side, spawned: false } : null,
        catTriggered: false,
        atmosLogged: false
      });
    }

    // Harmless hanging raincoat fake-outs so shadowy silhouettes keep you guessing
    state.coatSpots = [26, 68, 114];
  }

  function clearEdgeCues() {
    edgeLeft.classList.remove('active');
    edgeRight.classList.remove('active');
    edgeRear.classList.remove('active');
    edgeTop.classList.remove('active');
  }

  function releaseAllInputs() {
    input.walk = false;
    input.lookBack = false;
    input.holdBreath = false;
    input.panLeft = false;
    input.panRight = false;
    dragId = null;
    clearButtonStates();
  }

  function setPaused(isPaused) {
    state.paused = !!isPaused;
    if (state.paused) {
      releaseAllInputs();
    }
    if (window.GangAudio && window.GangAudio.setPaused) {
      window.GangAudio.setPaused(state.paused);
    }
  }

  function startNewRun() {
    clearRunTimers();
    window.GangAudio.init();
    window.GangAudio.resume();
    if (window.GangAudio.resetRun) {
      window.GangAudio.resetRun();
    } else {
      window.GangAudio.setDawnAmbience(false);
      window.GangAudio.setCricketsSilent(false);
      window.GangAudio.setTension(0.14);
      window.GangAudio.setRoadProximity(0);
    }

    state.mode = 'playing';
    state.paused = false;
    state.runStart = performance.now();
    state.dist = 0;
    state.gang = 0;
    state.bestGangRun = 0;
    state.nyali = MAX_NYALI;
    state.mistakes = 0;
    state.breath = 100;
    state.gaspLock = 0;
    state.bpm = 72;
    state.runAnomalies = [];

    state.torchOn = true;
    state.torchFlicker = 1.0;
    state.torchGlitchTimer = 0;
    state.darkBlind = 0.25;
    state.panX = 0;
    state.lookBack = false;
    state.lookBackBlend = 0;
    state.lookBackHoldTime = 0;
    state.lookBackStallCd = 0;
    state.everCaughtStare = false;

    state.walking = false;
    state.holdingBreath = false;
    state.walkPhase = 0;
    state.stepDistAcc = 0;
    state.wasWalking = false;
    state.trailingSteps = [];
    state.trailCaptionShown = false;

    state.stalkerDist = 14.5;
    state.stalkerPhase = 'tail';
    state.stalkerTimer = 0;
    state.huntCooldown = 16.0;
    state.huntSafeTime = 0;
    state.huntStepTimer = 0;
    state.stalkerVisibleSide = 0;

    state.activeFront = null;
    state.activeBlockAnom = null;
    state.fakeCat = null;
    state.hitInvuln = 0;
    state.lightning = 0;
    state.lightningTimer = 10.0;
    state.thunderDelay = 0;
    state.tokekTimer = 7.5;
    state.dogTimer = 17.0;
    state.dripTimer = 3.2;
    state.heartbeatTimer = 0;
    state.anomAudioTimer = 0;
    state.captionTimer = 0;
    state.gangFlashTimer = 0;
    state.dreadTimer = 0;
    state.scareTimer = 0;
    state.scareReason = '';
    state.scareTip = '';
    state.micAlertCd = 0;
    state.micHotTimer = 0;

    releaseAllInputs();
    clearEdgeCues();
    buildAlleySchedule();

    screenStart.hidden = true;
    screenGameover.hidden = true;
    screenVictory.hidden = true;
    modalCodex.hidden = true;
    hudTop.hidden = false;
    controlDeck.hidden = false;
    viewBadge.hidden = true;
    alleyCaption.hidden = true;
    gangFlash.hidden = true;
    if (btnGyroRecenter) btnGyroRecenter.hidden = !(gyro && gyro.isEnabled());
    if (hudClock) hudClock.textContent = '02:00';
    if (walkSub) walkSub.textContent = 'tahan untuk melangkah';
    if (holdSub) holdSub.textContent = 'diam';

    syncNyaliUI();
    syncTorchUI();
    syncMuteUI();
    updateHudDisplay();
    showCaption('gang melati harusnya cuma seratus enam puluh meter. jalan pelan aja.', false, 4.2);
  }

  function clearButtonStates() {
    btnWalk.classList.remove('held');
    btnLookback.classList.remove('held');
    btnHold.classList.remove('held', 'urgent');
    btnTorch.classList.remove('urgent');
  }

  // ==================== ACTIONS (TORCH, HIT, SCARE, VICTORY) ====================
  function toggleTorch() {
    if (state.mode !== 'playing') return;
    window.GangAudio.resume();
    state.torchOn = !state.torchOn;
    state.darkBlind = state.torchOn ? 0.14 : 0.42;
    window.GangAudio.playTorchClick(state.torchOn);
    window.GangAudio.vibrate(10, null, false);
    syncTorchUI();
  }

  function triggerCloseCallOrScare(archetype, reason, tip, fromBehind) {
    if (state.mode !== 'playing' || state.hitInvuln > 0) return;
    state.mistakes++;
    state.everCaughtStare = true;

    if (state.nyali > 1) {
      // Non-fatal violent close-call: phone glitches, alley pulls you back 12m!
      state.nyali--;
      state.hitInvuln = 3.2;
      syncNyaliUI();
      window.GangAudio.playHitStinger();
      window.GangAudio.playVocalHorror(fromBehind ? 'guttural_groan' : 'whisper_close', 0, 0, fromBehind ? 0.4 : -0.4, 0.92);
      window.GangAudio.vibrate([50, 35, 95], shellEl, true);

      // Spatial Gang Buntu loop-back distortion!
      state.dist = Math.max(0, state.dist - 12);
      state.gang = Math.min(TARGET_GANG, Math.floor(state.dist / BLOCK_LEN));
      state.stalkerDist = 11.5;
      state.stalkerPhase = 'tail';
      state.huntCooldown = 14.0;
      state.activeFront = null;
      state.torchGlitchTimer = 1.6;
      state.darkBlind = 0.65;
      state.lookBack = false;
      input.lookBack = false;
      btnLookback.classList.remove('held');

      showCaption(reason + ' gangnya terasa mundur lagi.', true, 4.2);
      return;
    }

    // FATAL: 0.35s Dread-Beat -> Camera-Snap -> 0.75s 3-Frame Lunging Scare!
    clearRunTimers();
    state.nyali = 0;
    syncNyaliUI();
    state.mode = 'dread';
    state.dreadTimer = 0.35;
    state.scareTimer = 0;
    state.scareArchetype = archetype || 'old_woman';
    state.scareReason = reason;
    state.scareTip = tip;
    state.scareFromBehind = !!fromBehind;
    if (fromBehind) state.lookBackBlend = 1.0;

    hudTop.hidden = true;
    controlDeck.hidden = true;
    viewBadge.hidden = true;
    alleyCaption.hidden = true;
    gangFlash.hidden = true;
    modalCodex.hidden = true;
    if (btnGyroRecenter) btnGyroRecenter.hidden = true;
    clearEdgeCues();
    releaseAllInputs();

    window.GangAudio.playDreadBeat();
    window.GangAudio.vibrate(45, shellEl, false);
  }

  function finishGameOver() {
    clearRunTimers();
    state.mode = 'gameover';
    clearEdgeCues();
    releaseAllInputs();
    saveData.resets++;
    if (state.bestGangRun > saveData.bestGang) saveData.bestGang = state.bestGangRun;
    persistSave();

    var rem = Math.max(0, Math.round(TOTAL_DIST - state.dist));
    var dur = (performance.now() - state.runStart) / 1000;
    document.getElementById('gameover-kicker').textContent = getRealTimeStr() + ' WIB — GANG ' + state.gang;
    document.getElementById('gameover-desc').textContent = state.scareReason || 'sentermu padam sebelum sampai ke jalan raya.';
    document.getElementById('gameover-tip').textContent = state.scareTip || 'kalau suasana mendadak sunyi dan langkah di belakang berhenti, matikan senter dan tahan napas sampai suaranya lewat.';
    document.getElementById('go-dist').textContent = rem + 'm';
    document.getElementById('go-best-gang').textContent = 'GANG ' + state.bestGangRun;
    document.getElementById('go-anomalies').textContent = saveData.anomaliesSeen.length + ' / ' + ANOMALIES.length;
    document.getElementById('go-time').textContent = formatDuration(dur);

    screenGameover.hidden = false;
  }

  function triggerVictory() {
    clearRunTimers();
    state.mode = 'victory';
    state.gang = TARGET_GANG;
    state.bestGangRun = TARGET_GANG;
    saveData.escapes++;
    saveData.bestGang = TARGET_GANG;

    // Determine Ending ID (3 replayable endings!)
    var endingId = 'jalan_raya';
    var title = 'SAMPAI DI JALAN RAYA';
    var desc = 'lampu jalan aspal menyambut wajahmu. bau kopi warung dan suara motor pagi terdengar nyata. saat kamu menoleh sekali lagi, plang gang melati sudah tidak ada.';
    var noteHead = 'ENDING 1/3 • JALAN RAYA';
    var epi = 'pukul 04:31. air hujan di sepatu masih dingin, tapi langkah di belakang akhirnya berhenti ikut.';

    if (saveData.anomaliesSeen.length >= 6 || state.runAnomalies.length >= 5) {
      endingId = 'arsip_lengkap';
      title = 'SAKSI GANG MELATI';
      desc = 'kamu keluar menembus kabut subuh dengan catatan penuh di kepala. di pos ronda seberang jalan, kertas lama menyebut gang ini mengarah ke kosan bu ratna.';
      noteHead = 'ENDING 3/3 • ARSIP TERHUBUNG';
      epi = 'di sobekan kertas dekat gerbang tertulis samar: "kalau masih dengar gamelan, jangan masuk kamar 07."';
    } else if (state.mistakes === 0 && !state.everCaughtStare) {
      endingId = 'tanpa_menoleh';
      title = 'PANTANGAN TERJAGA';
      desc = 'kamu melangkah keluar ke aspal jalan raya tanpa sekali pun tertangkap oleh yang membuntuti. tanganmu gemetar saat membuka layar HP.';
      noteHead = 'ENDING 2/3 • TANPA TERKEJAR';
      epi = 'di galeri HP tersimpan satu foto baru pukul 02:14 — diambil dari jarak setengah meter tepat di belakang bahumu.';
    }

    if (saveData.endings.indexOf(endingId) === -1) saveData.endings.push(endingId);
    persistSave();
    updateCodexBadges();

    window.GangAudio.playVictoryDawn();
    hudTop.hidden = true;
    controlDeck.hidden = true;
    viewBadge.hidden = true;
    alleyCaption.hidden = true;
    gangFlash.hidden = true;
    modalCodex.hidden = true;
    if (btnGyroRecenter) btnGyroRecenter.hidden = true;
    clearEdgeCues();
    releaseAllInputs();

    var dur = (performance.now() - state.runStart) / 1000;
    document.getElementById('victory-kicker').textContent = '04:31 WIB — JALAN RAYA';
    document.getElementById('victory-title').textContent = title;
    document.getElementById('victory-desc').textContent = desc;
    document.getElementById('victory-note-head').textContent = noteHead;
    document.getElementById('victory-epilogue').textContent = epi;
    document.getElementById('win-mistakes').textContent = String(state.mistakes);
    document.getElementById('win-anomalies').textContent = saveData.anomaliesSeen.length + ' / ' + ANOMALIES.length;
    document.getElementById('win-time').textContent = formatDuration(dur);
    document.getElementById('win-escapes').textContent = saveData.escapes + 'x';

    // Ending chips
    var allEnds = [
      { id: 'jalan_raya', label: 'Jalan Raya' },
      { id: 'tanpa_menoleh', label: 'Pantangan' },
      { id: 'arsip_lengkap', label: 'Saksi Arsip' }
    ];
    var bar = document.getElementById('victory-endings-bar');
    bar.innerHTML = '';
    for (var i = 0; i < allEnds.length; i++) {
      var chip = document.createElement('span');
      var got = saveData.endings.indexOf(allEnds[i].id) !== -1;
      chip.className = 'ending-chip' + (got ? ' got' : '');
      chip.textContent = (got ? '[OK] ' : '') + allEnds[i].label;
      bar.appendChild(chip);
    }

    screenVictory.hidden = false;
  }

  // ==================== UPDATE SIMULATION ====================
  function computeTension() {
    if (state.mode !== 'playing') return 0.12;
    var prog = state.dist / TOTAL_DIST;
    var t = 0.14 + prog * 0.28;
    if (state.stalkerDist < 8) t += (8 - state.stalkerDist) * 0.065;
    if (state.stalkerPhase === 'hunt_warn' || state.stalkerPhase === 'hunt_pass') t += 0.34;
    if (state.activeFront && !state.activeFront.resolved) t += 0.24;
    if (state.nyali === 1) t += 0.16;
    return HA.clamp(t, 0, 1);
  }

  function updateHudDisplay() {
    var rem = Math.max(0, Math.round(TOTAL_DIST - state.dist));
    hudGang.textContent = 'GANG ' + state.gang + '/' + TARGET_GANG;
    hudDist.textContent = rem + 'm';
    if (hudClock) {
      // Diegetic alley time creeps from 02:00 toward 04:30 as player nears Jalan Raya
      var mins = Math.floor(HA.clamp(state.dist / TOTAL_DIST, 0, 1) * 150);
      var hh = 2 + Math.floor(mins / 60);
      var mm = mins % 60;
      hudClock.textContent = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
    }
    hudBpm.textContent = Math.round(state.bpm) + ' BPM';
    hudBpm.classList.toggle('high', state.bpm >= 112);

    hudBreathBar.style.width = Math.round(state.breath) + '%';
    hudBreathBar.classList.toggle('low', state.breath < 28);

    // Tactile sub-labels for instant feedback
    var blockedByFront = !!(state.activeFront && !state.activeFront.resolved && state.activeFront.zDist < 3.6);
    if (walkSub) {
      walkSub.textContent = blockedByFront ? 'terhalang' : (state.walking ? 'melangkah...' : 'tahan untuk melangkah');
    }
    if (holdSub) {
      holdSub.textContent = state.gaspLock > 0 ? 'terengah...' : (state.holdingBreath ? 'tahan...' : 'diam');
    }

    // Subtle edge cues
    var huntUrgent = (state.stalkerPhase === 'hunt_warn' || state.stalkerPhase === 'hunt_pass');
    var rearClose = state.stalkerDist < 5.5 || huntUrgent;
    edgeRear.classList.toggle('active', rearClose && !state.lookBack);
    edgeTop.classList.toggle('active', !!(state.activeFront && !state.activeFront.resolved && state.activeFront.zDist < 9));
    edgeLeft.classList.toggle('active', !!(state.activeFront && state.activeFront.side < 0 && !state.activeFront.resolved));
    edgeRight.classList.toggle('active', !!(state.activeFront && state.activeFront.side > 0 && !state.activeFront.resolved));

    btnHold.classList.toggle('urgent', huntUrgent && !state.holdingBreath);
    btnTorch.classList.toggle('urgent', huntUrgent && state.torchOn);

    if (state.lookBackBlend > 0.55) {
      viewBadge.textContent = 'MENOLEH BELAKANG';
      viewBadge.classList.remove('calm');
      viewBadge.hidden = false;
    } else if (state.holdingBreath) {
      viewBadge.textContent = 'TAHAN NAPAS';
      viewBadge.classList.add('calm');
      viewBadge.hidden = false;
    } else {
      viewBadge.hidden = true;
    }
  }

  function updateGame(dt) {
    state.elapsed += dt;

    // Start-screen idle live alley animation
    if (state.mode === 'start') {
      state.walkPhase += dt * 0.9;
      state.panX = Math.sin(state.elapsed * 0.32) * 0.22;
      state.lightningTimer -= dt;
      if (state.lightningTimer <= 0) {
        state.lightning = 0.72;
        state.lightningTimer = 9 + Math.random() * 10;
      }
      state.lightning = Math.max(0, state.lightning - dt * 3.8);
      return;
    }

    // 0.35s Dread-Beat choreography
    if (state.mode === 'dread') {
      state.dreadTimer -= dt;
      if (state.dreadTimer <= 0) {
        state.mode = 'scare';
        state.scareTimer = 0.78;
        window.GangAudio.playScare();
        window.GangAudio.vibrate([70, 30, 140, 30, 120], shellEl, true);
      }
      return;
    }

    // 0.78s 3-Frame Lunging Jumpscare
    if (state.mode === 'scare') {
      state.scareTimer -= dt;
      if (state.scareTimer <= 0) {
        finishGameOver();
      }
      return;
    }

    if (state.mode !== 'playing') return;

    if (state.hitInvuln > 0) state.hitInvuln = Math.max(0, state.hitInvuln - dt);
    if (state.gaspLock > 0) state.gaspLock = Math.max(0, state.gaspLock - dt);
    if (state.lookBackStallCd > 0) state.lookBackStallCd = Math.max(0, state.lookBackStallCd - dt);
    if (state.darkBlind > 0) state.darkBlind = Math.max(0, state.darkBlind - dt * 0.55);
    if (state.micAlertCd > 0) state.micAlertCd = Math.max(0, state.micAlertCd - dt);

    // Caption & gang flash fade timers
    if (state.captionTimer > 0) {
      state.captionTimer -= dt;
      if (state.captionTimer <= 0) alleyCaption.hidden = true;
    }
    if (state.gangFlashTimer > 0) {
      state.gangFlashTimer -= dt;
      if (state.gangFlashTimer <= 0) gangFlash.hidden = true;
    }

    // Gyroscope & keyboard horizontal flashlight pan
    if (gyro && gyro.isEnabled()) {
      var gDelta = gyro.readDelta();
      state.panX = HA.clamp(state.panX + gDelta * 0.045, -1, 1);
    }
    if (input.panLeft) state.panX = HA.clamp(state.panX - dt * 1.9, -1, 1);
    if (input.panRight) state.panX = HA.clamp(state.panX + dt * 1.9, -1, 1);

    // Look-back smooth 180° shoulder sweep
    var wantLookBack = input.lookBack;
    if (wantLookBack !== state.lookBack) {
      state.lookBack = wantLookBack;
      window.GangAudio.playTurnRustle();
    }
    var lbTarget = state.lookBack ? 1 : 0;
    state.lookBackBlend += (lbTarget - state.lookBackBlend) * Math.min(1, dt * 12);

    // Holding breath
    var canHold = input.holdBreath && state.gaspLock <= 0 && !state.lookBack;
    if (canHold && !state.holdingBreath) {
      window.GangAudio.playBreathHold();
    }
    state.holdingBreath = canHold;
    if (state.holdingBreath) {
      state.breath = Math.max(0, state.breath - dt * 21.5);
      if (state.breath <= 0.5) {
        state.holdingBreath = false;
        state.gaspLock = 2.0;
        window.GangAudio.playBreathGasp();
        showCaption('napasku habis... terengah.', true, 2.2);
        if (state.stalkerPhase === 'hunt_pass') {
          triggerCloseCallOrScare('old_woman', 'suara napasmu terdengar tepat di sampingnya.', 'lepas tahan napas sebelum habis, atau atur napas sebelum lampu berkedip.', true);
          return;
        }
      }
    } else {
      state.breath = Math.min(100, state.breath + dt * 26);
    }

    // Walking forward (cannot walk while looking back or holding breath)
    var blockedByFront = state.activeFront && !state.activeFront.resolved && state.activeFront.zDist < 3.6;
    state.walking = input.walk && !state.lookBack && !state.holdingBreath && !blockedByFront;

    if (state.walking) {
      var speed = state.torchOn ? 2.45 : 1.78;
      if (state.activeBlockAnom === 'longstrobe') speed *= 0.72;
      state.dist += speed * dt;
      state.walkPhase += dt * (state.torchOn ? 7.2 : 5.6);
      state.stepDistAcc += speed * dt;
      if (state.stepDistAcc >= 1.12) {
        state.stepDistAcc -= 1.12;
        state.stepSide = -state.stepSide;
        var inPuddle = (Math.floor(state.dist) % 5 === 0) || (Math.floor(state.dist) % 7 === 0);
        window.GangAudio.playStep(inPuddle, state.stepSide);
        // Schedule stalker mirror step slightly behind you
        if (state.dist > 8 && state.stalkerPhase === 'tail' && Math.random() < 0.72) {
          state.trailingSteps.push({
            t: 0.24 + Math.random() * 0.14,
            dist: state.stalkerDist,
            drag: state.stalkerDist < 7.0
          });
        }
      }
    } else if (state.wasWalking) {
      // SIGNATURE INDONESIAN ALLEY TERROR:
      // 1-2 wet footsteps echo 0.35s & 0.65s AFTER you stop walking!
      if (state.dist > 10 && state.stalkerPhase === 'tail') {
        state.trailingSteps.push({ t: 0.34, dist: state.stalkerDist, drag: true });
        if (state.stalkerDist < 9.5) {
          state.trailingSteps.push({ t: 0.66, dist: Math.max(2.5, state.stalkerDist - 0.7), drag: true });
        }
        recordAnomaly('footsteps');
        if (!state.trailCaptionShown) {
          state.trailCaptionShown = true;
          showCaption('tadi aku sudah berhenti. tapi masih ada satu langkah lagi di belakang.', true, 4.0);
        }
      }
    }
    state.wasWalking = state.walking;

    // Drain scheduled trailing footsteps
    for (var ts = state.trailingSteps.length - 1; ts >= 0; ts--) {
      state.trailingSteps[ts].t -= dt;
      if (state.trailingSteps[ts].t <= 0) {
        var ev = state.trailingSteps.splice(ts, 1)[0];
        window.GangAudio.playStalkerStep(ev.dist, state.lookBackBlend > 0.5, ev.drag);
      }
    }

    // Check victory (reached Gerbang Jalan Raya at 160m!)
    if (state.dist >= TOTAL_DIST) {
      triggerVictory();
      return;
    }

    // Distant highway hum fades in during final 35m
    window.GangAudio.setRoadProximity(HA.clamp((state.dist - 120) / 40, 0, 1));

    // Block transition (GANG 0..8)
    var newGang = Math.min(TARGET_GANG, Math.floor(state.dist / BLOCK_LEN));
    if (newGang !== state.gang) {
      var advanced = newGang > state.gang;
      state.gang = newGang;
      if (state.gang > state.bestGangRun) state.bestGangRun = state.gang;
      if (advanced) {
        showGangMarker(state.gang);
        onEnterBlock(state.gang);
      }
    }

    // Active block atmospheric anomaly cues
    updateBlockAnomalies(dt);

    // Front hazard encounter logic
    updateFrontEncounter(dt);

    // Stalker AI (Tail / Look-Back / Hunt Pause)
    updateStalkerAI(dt);

    // Opt-in Microphone check (loud noise during stealth exposes you!)
    if (mic && mic.isEnabled()) {
      var lvl = mic.getLevel ? mic.getLevel() : 0;
      if (lvl > 0.24) {
        state.micHotTimer = 0.28;
        if (state.micAlertCd <= 0 && (state.stalkerPhase === 'hunt_pass' || state.stalkerPhase === 'hunt_warn')) {
          state.micAlertCd = 3.5;
          triggerCloseCallOrScare('old_woman', 'suaramu terdengar jelas di gang yang sunyi.', 'tahan suara saat mode mikrofon aktif dan suasana mendadak sunyi.', true);
          return;
        }
      }
      if (state.micHotTimer > 0) state.micHotTimer -= dt;
      hudMicDot.hidden = false;
      hudMicDot.classList.toggle('hot', state.micHotTimer > 0);
    } else {
      hudMicDot.hidden = true;
    }

    // Flashlight flicker & sodium streetlamp hum
    var nearestLampDist = Math.abs(((state.dist + 9) % 18) - 9);
    var lampProx = HA.clamp(1 - nearestLampDist / 8, 0, 1);
    var sputter = (state.stalkerPhase === 'hunt_warn' || state.activeBlockAnom === 'longstrobe') && Math.random() < dt * 2.4;
    window.GangAudio.setLampHum(lampProx, sputter);

    if (state.torchGlitchTimer > 0) {
      state.torchGlitchTimer -= dt;
      state.torchFlicker = Math.random() < 0.45 ? 0.18 : 0.88;
    } else if (state.activeBlockAnom === 'longstrobe' || state.stalkerPhase === 'hunt_warn') {
      state.torchFlicker = Math.sin(state.elapsed * 31) > 0.35 ? 0.92 : 0.34;
    } else {
      state.torchFlicker = 0.96 + Math.sin(state.elapsed * 9.5) * 0.04;
    }

    // Ambient Indonesian night realism (lightning, tokek, distant dog, drips)
    updateAmbienceTimers(dt);

    // Dynamic BPM & heartbeat
    var tens = computeTension();
    window.GangAudio.setTension(tens);
    var targetBpm = 68 + tens * 74 + (state.holdingBreath ? 14 : 0);
    state.bpm += (targetBpm - state.bpm) * Math.min(1, dt * 3.0);
    if (tens > 0.48) {
      state.heartbeatTimer -= dt;
      if (state.heartbeatTimer <= 0) {
        window.GangAudio.playHeartbeat(tens);
        state.heartbeatTimer = Math.max(0.42, 60 / state.bpm);
      }
    }

    updateHudDisplay();
  }

  function onEnterBlock(g) {
    var ev = state.blockEvents[g];
    if (!ev) return;
    state.activeBlockAnom = ev.atmos;
    state.anomAudioTimer = 1.6;

    if (ev.atmos && !ev.atmosLogged) {
      ev.atmosLogged = true;
      recordAnomaly(ev.atmos);
      var captions = {
        poster: 'kertas kontrakan di dinding kanan... tulisannya bukan nomor telepon.',
        eyes: 'papan warung di sebelah kiri sedikit terbuka.',
        blood: 'tetesan dari kanopi seng warnanya gelap sekali.',
        laundry: 'jemuran itu bergoyang sendiri padahal anginnya mati.',
        redsky: 'langit di atas gang kelihatan kemerahan.',
        gamelan: 'ada suara gamelan pelan dari balik pintu yang digembok.',
        bakso: 'gerobak bakso di tengah gang kosong. tidak ada orangnya.',
        greenlamp: 'lampu tiang di depan berubah hijau.',
        chalk: 'ada tulisan kapur di tembok: pulang.',
        longstrobe: 'lampu senterku berkedip liar... ujung gangnya kelihatan makin jauh.',
        reverse_whisper: 'barusan ada suara napas di belakang telinga.'
      };
      if (captions[ev.atmos]) showCaption(captions[ev.atmos], true, 3.6);
    }

    // Spawn block hazard encounter ahead if scheduled
    if (ev.hazard && !ev.hazard.spawned) {
      ev.hazard.spawned = true;
      state.activeFront = {
        kind: ev.hazard.kind,
        archetype: ev.hazard.archetype,
        side: ev.hazard.side,
        zDist: 13.5,
        resolved: false,
        calmTime: 0,
        warned: false
      };
      recordAnomaly(ev.hazard.kind);
    }

    // Harmless stray cat fake-out at Gang 1 or Gang 5!
    if ((g === 1 || g === 5) && !ev.catTriggered) {
      ev.catTriggered = true;
      state.fakeCat = { zDist: 9.5, x: -0.95, vx: 1.55 };
      window.GangAudio.playCatSplash(-0.4);
      addRunTimeout(function () {
        if (state.mode === 'playing') showCaption('cuma kucing liar lewat genangan.', false, 2.5);
      }, 650);
    }
  }

  function updateBlockAnomalies(dt) {
    // Fake cat dash
    if (state.fakeCat) {
      state.fakeCat.x += state.fakeCat.vx * dt;
      if (state.walking) state.fakeCat.zDist -= 2.2 * dt;
      if (state.fakeCat.x > 1.35 || state.fakeCat.zDist < 1.2) state.fakeCat = null;
    }

    // Subtle raincoat fake-out caption when walking past one
    for (var i = 0; i < state.coatSpots.length; i++) {
      var dz = state.coatSpots[i] - state.dist;
      if (dz > 2.2 && dz < 3.0 && state.torchOn && !state.lookBack) {
        state.coatSpots[i] = -999; // trigger once
        showCaption('cuma jas hujan tetangga di jemuran. bukan siapa-siapa.', false, 2.8);
      }
    }

    // Block anomaly spatial audio cues
    if (!state.activeBlockAnom) return;
    state.anomAudioTimer -= dt;
    if (state.anomAudioTimer <= 0) {
      if (state.activeBlockAnom === 'gamelan') {
        window.GangAudio.playPelogNote(-0.85, 0.14);
        state.anomAudioTimer = 2.6 + Math.random() * 1.4;
      } else if (state.activeBlockAnom === 'bakso') {
        window.GangAudio.playBaksoChime(0.4, 0.13);
        state.anomAudioTimer = 3.8 + Math.random() * 1.6;
      } else if (state.activeBlockAnom === 'eyes') {
        window.GangAudio.playDoorCreak(-0.9);
        state.anomAudioTimer = 5.5;
      } else if (state.activeBlockAnom === 'reverse_whisper') {
        window.GangAudio.playReverseSwell(Math.random() < 0.5 ? -0.8 : 0.8);
        state.anomAudioTimer = 5.2;
      } else {
        state.anomAudioTimer = 99;
      }
    }
  }

  function updateFrontEncounter(dt) {
    var f = state.activeFront;
    if (!f || f.resolved) return;

    if (state.walking) {
      f.zDist -= (state.torchOn ? 2.45 : 1.78) * dt;
    }

    if (f.zDist < 10.5 && !f.warned) {
      f.warned = true;
      window.GangAudio.setCricketsSilent(true);
      if (f.kind === 'pocong') {
        window.GangAudio.playVocalHorror('distant_sob', 0, 0, -0.9, 0.72);
        showCaption('ada yang berdiri di bawah lampu depan. matikan senter, tahan napas.', true, 4.0);
      } else if (f.kind === 'wallhead') {
        window.GangAudio.playVocalHorror('whisper_close', -0.9, 0.4, -0.5, 0.75);
        showCaption('jangan sorot ke atas tembok kiri. diam sebentar sampai hilang.', true, 3.8);
      } else if (f.kind === 'deadend') {
        window.GangAudio.playLampSputter();
        showCaption('ujung gangnya buntu... padahal tadi tembus. matikan senter, tahan napas.', true, 4.0);
      }
    }

    // Resolution: Turn flashlight OFF and hold breath (or stay completely still in the dark)
    if (!state.torchOn && state.holdingBreath && f.zDist < 11.5) {
      f.calmTime += dt;
      if (f.calmTime >= 1.65) {
        f.resolved = true;
        state.activeFront = null;
        window.GangAudio.setCricketsSilent(false);
        showCaption('sudah tidak ada. jalan lagi.', false, 2.6);
        return;
      }
    } else {
      f.calmTime = Math.max(0, f.calmTime - dt * 0.6);
    }

    // Hazard: walking too close with flashlight ON provokes lunge!
    if (f.zDist < 3.9 && state.torchOn && !state.holdingBreath) {
      var msg = f.kind === 'pocong'
        ? 'kamu menyorot wajah kafan itu terlalu dekat.'
        : (f.kind === 'wallhead'
          ? 'sosok di atas tembok kiri melompat turun tepat di depanmu.'
          : 'dinding buntu itu tidak terbuka karena sentermu terus menyala.');
      var tip = 'saat ada sosok atau jalan buntu di depan, matikan senter lalu tahan napas sebentar sampai hilang.';
      triggerCloseCallOrScare(f.archetype, msg, tip, false);
    }
  }

  function updateStalkerAI(dt) {
    // No hunts in Gang 0 safe intro or last 12m sprint to the main road
    var safeZone = state.dist < 14 || state.dist > TOTAL_DIST - 12;

    if (state.stalkerPhase === 'tail') {
      // Stalker slowly creeps closer if you stand around with flashlight ON, or steadily tails you
      if (!safeZone) {
        var creepRate = state.walking ? 0.16 : (state.torchOn ? 0.42 : 0.08);
        if (state.holdingBreath && !state.torchOn) creepRate = -0.25;
        state.stalkerDist = HA.clamp(state.stalkerDist - creepRate * dt, 2.4, 15.0);
      }

      // Looking back logic
      if (state.lookBackBlend > 0.65) {
        state.lookBackHoldTime += dt;
        // Brief glance with flashlight ON stalls stalker slightly
        if (state.torchOn && state.lookBackHoldTime > 0.25 && state.lookBackStallCd <= 0 && state.stalkerDist > 3.8) {
          state.stalkerDist = Math.min(13.5, state.stalkerDist + 2.2);
          state.lookBackStallCd = 5.5;
          showCaption('dia berhenti begitu kena senter. jangan tatap lama-lama.', false, 2.6);
        }
        // Staring too long (>2.1s) or glancing when right behind you provokes attack!
        if (state.lookBackHoldTime > 2.15 && !safeZone) {
          triggerCloseCallOrScare('old_woman', 'kamu menoleh terlalu lama. dia sudah tepat di depan wajahmu.', 'toleh belakang sekilas saja untuk cek jarak, lalu cepat hadap depan lagi.', true);
          return;
        }
      } else {
        state.lookBackHoldTime = Math.max(0, state.lookBackHoldTime - dt * 2.0);
      }

      // Trigger Hunt Pause ("Langkahnya Berhenti") periodically
      if (!safeZone && (!state.activeFront || state.activeFront.resolved)) {
        state.huntCooldown -= dt;
        if (state.huntCooldown <= 0 || state.stalkerDist <= 3.6) {
          state.stalkerPhase = 'hunt_warn';
          state.stalkerTimer = 2.2; // fair 2.2s reaction window
          state.huntSafeTime = 0;
          state.huntStepTimer = 0.4;
          window.GangAudio.setCricketsSilent(true);
          window.GangAudio.triggerVacuumSilence(2.2);
          window.GangAudio.playVocalHorror('whisper_close', Math.random() < 0.5 ? -0.9 : 0.9, 0.1, 0.75, 0.92);
          showCaption('suasana mendadak sunyi. langkahnya berhenti. matikan senter, tahan napas.', true, 3.8);
          recordAnomaly('reverse_whisper');
        }
      }
    } else if (state.stalkerPhase === 'hunt_warn') {
      state.stalkerTimer -= dt;
      if (state.lookBackBlend > 0.7 && state.stalkerTimer < 1.5) {
        triggerCloseCallOrScare('old_woman', 'kamu menoleh saat dia sudah berhenti tepat di belakang tengkukmu.', 'jangan menoleh saat suasana mendadak sunyi. matikan senter dan tahan napas.', true);
        return;
      }
      if (state.stalkerTimer <= 0) {
        state.stalkerPhase = 'hunt_pass';
        state.stalkerTimer = 2.6;
        state.huntStepTimer = 0.15;
      }
    } else if (state.stalkerPhase === 'hunt_pass') {
      state.stalkerTimer -= dt;
      state.huntStepTimer -= dt;
      if (state.huntStepTimer <= 0) {
        // Heavy wet dragging footsteps shuffling right past your shoulder!
        window.GangAudio.playStalkerStep(1.4 + state.stalkerTimer * 0.4, false, true);
        state.huntStepTimer = 0.62;
      }

      var hiddenSafe = !state.walking && !state.torchOn && state.holdingBreath && state.lookBackBlend < 0.35;
      if (hiddenSafe) {
        state.huntSafeTime += dt;
      } else if (state.stalkerTimer < 2.25) {
        var why = state.walking
          ? 'kamu lari saat langkah di belakangmu berhenti.'
          : (state.torchOn
            ? 'senter HP-mu masih menyala saat dia lewat di sampingmu.'
            : (state.lookBackBlend >= 0.35
              ? 'kamu menoleh saat dia berdiri sejengkal di belakangmu.'
              : 'deru napasmu menarik perhatiannya di dalam gelap.'));
        triggerCloseCallOrScare('old_woman', why, 'saat sunyi mendadak dan lampu berkedip: berhenti berjalan, matikan SENTER, lalu tahan TAHAN NAPAS sampai suaranya lewat.', true);
        return;
      }

      if (state.stalkerTimer <= 0) {
        state.stalkerPhase = 'tail';
        state.stalkerDist = 12.0;
        state.huntCooldown = 19.0 + Math.random() * 6.0;
        window.GangAudio.setCricketsSilent(false);
        showCaption('langkahnya menjauh... aman buat jalan lagi.', false, 2.8);
      }
    }
  }

  function updateAmbienceTimers(dt) {
    // Distant sheet lightning
    state.lightningTimer -= dt;
    if (state.lightningTimer <= 0) {
      state.lightning = 0.85;
      state.thunderDelay = 0.8 + Math.random() * 0.9;
      state.lightningTimer = 14 + Math.random() * 14;
    }
    state.lightning = Math.max(0, state.lightning - dt * 4.2);
    if (state.thunderDelay > 0) {
      state.thunderDelay -= dt;
      if (state.thunderDelay <= 0) window.GangAudio.playThunderRumble();
    }

    // Authentic Indonesian midnight tokek call
    state.tokekTimer -= dt;
    if (state.tokekTimer <= 0) {
      if (state.stalkerPhase === 'tail') {
        window.GangAudio.playTokek(Math.random() < 0.5 ? -1.2 : 1.2);
      }
      state.tokekTimer = 15 + Math.random() * 14;
    }

    // Distant stray dog howl
    state.dogTimer -= dt;
    if (state.dogTimer <= 0) {
      if (state.stalkerPhase === 'tail' && state.gang >= 2) {
        window.GangAudio.playDogHowl(Math.random() < 0.5 ? -0.8 : 0.8);
      }
      state.dogTimer = 24 + Math.random() * 16;
    }

    // Gutter water drips
    state.dripTimer -= dt;
    if (state.dripTimer <= 0) {
      window.GangAudio.playWaterDrip((Math.random() - 0.5) * 1.4);
      state.dripTimer = 3.2 + Math.random() * 4.5;
    }
  }

  // ==================== FIRST-PERSON ALLEYWAY RENDERER (240x380) ====================
  function drawAlleyScene() {
    var t = state.elapsed;
    var lookingBack = state.lookBackBlend > 0.5;
    var bobY = state.walking ? Math.sin(state.walkPhase * 2) * 3.8 : Math.sin(t * 1.4) * 0.9;
    var bobX = state.walking ? Math.cos(state.walkPhase) * 2.6 : 0;

    // Smooth shoulder turn horizontal sweep
    var turnSwing = Math.sin(state.lookBackBlend * Math.PI) * 34;
    var vpX = W * 0.5 - state.panX * 28 + bobX + turnSwing;
    var vpY = H * 0.44 + bobY;

    var dawnAmt = HA.clamp((state.dist - 122) / 38, 0, 1);
    if (lookingBack) dawnAmt *= 0.25;
    var isRedSky = state.activeBlockAnom === 'redsky';
    var isGreenLamp = state.activeBlockAnom === 'greenlamp';
    var isBlood = state.activeBlockAnom === 'blood';

    // 1. NARROW RAIN-DARK SKY STRIP ABOVE ALLEYWAY
    var skyGrad = sctx.createLinearGradient(0, 0, 0, vpY + 8);
    if (isRedSky) {
      skyGrad.addColorStop(0, '#1e0608');
      skyGrad.addColorStop(1, '#4c1414');
    } else if (dawnAmt > 0.05) {
      skyGrad.addColorStop(0, 'rgb(' + Math.round(14 + dawnAmt * 38) + ',' + Math.round(18 + dawnAmt * 46) + ',' + Math.round(28 + dawnAmt * 56) + ')');
      skyGrad.addColorStop(1, 'rgb(' + Math.round(24 + dawnAmt * 110) + ',' + Math.round(26 + dawnAmt * 84) + ',' + Math.round(34 + dawnAmt * 54) + ')');
    } else {
      skyGrad.addColorStop(0, '#070a10');
      skyGrad.addColorStop(1, '#141922');
    }
    sctx.fillStyle = skyGrad;
    sctx.fillRect(0, 0, W, vpY + 12);

    // 2. WET RAIN-SLICKED ASPHALT ROAD FLOOR
    var floorGrad = sctx.createLinearGradient(0, vpY, 0, H);
    floorGrad.addColorStop(0, isRedSky ? '#1a0a0c' : '#101318');
    floorGrad.addColorStop(0.45, '#191d22');
    floorGrad.addColorStop(1, '#262b30');
    sctx.fillStyle = floorGrad;
    sctx.fillRect(0, vpY, W, H - vpY);

    // Collect emissive streetlight/gate boxes for HorrorArtisanal.renderNightPass
    var emissiveBoxes = [];

    // 3. PERSPECTIVE CONVERGING KAMPUNG WALLS, WARUNG SHUTTERS, TIN CANOPIES & PUDDLES
    // Draw from far (20m) to near (0.8m) in discrete alley bays (each bay = 4m)
    var bayLen = 4.0;
    var scrollDist = lookingBack ? -state.dist : state.dist;
    var baseBay = Math.floor(scrollDist / bayLen);
    var frac = ((scrollDist % bayLen) + bayLen) % bayLen;

    // Perspective helper: maps (alleyX in [-1..+1], alleyY in [-1..+1], zDist in meters) -> screen (sx, sy)
    function proj(ax, ay, z) {
      var zz = Math.max(0.45, z);
      var scale = 192 / zz;
      return {
        x: vpX + ax * scale * 0.72,
        y: vpY + ay * scale * 0.92,
        s: scale
      };
    }

    // Draw distant vanishing alley fog glow or main road exit archway
    if (!lookingBack && TOTAL_DIST - state.dist < 34) {
      var gateZ = Math.max(2.2, TOTAL_DIST - state.dist);
      var gTL = proj(-0.95, -0.82, gateZ);
      var gBR = proj(0.95, 0.85, gateZ);
      var gw = gBR.x - gTL.x;
      var gh = gBR.y - gTL.y;
      var gGrad = sctx.createRadialGradient(vpX, vpY, 2, vpX, vpY, Math.max(22, gw * 0.85));
      gGrad.addColorStop(0, 'rgba(255, 226, 162, 0.95)');
      gGrad.addColorStop(0.55, 'rgba(205, 152, 86, 0.42)');
      gGrad.addColorStop(1, 'rgba(30, 26, 22, 0)');
      sctx.fillStyle = gGrad;
      sctx.fillRect(gTL.x - 16, gTL.y - 16, gw + 32, gh + 32);
      // Green Indonesian gang portal arch header
      sctx.fillStyle = '#245238';
      sctx.fillRect(gTL.x, gTL.y, gw, Math.max(4, gh * 0.14));
    }

    // Draw alley bays far -> near
    for (var b = 5; b >= 0; b--) {
      var zFar = (b + 1) * bayLen - frac + 0.5;
      var zNear = b * bayLen - frac + 0.5;
      if (zFar <= 0.6) continue;
      if (zNear < 0.52) zNear = 0.52;

      var worldIdx = baseBay + b;
      var fog = HA.clamp(1.0 - (zNear / 22), 0.14, 1.0);

      // Wall corners (left & right)
      var lFarT = proj(-1, -1.05, zFar), lFarB = proj(-1, 0.92, zFar);
      var lNearT = proj(-1, -1.05, zNear), lNearB = proj(-1, 0.92, zNear);
      var rFarT = proj(1, -1.05, zFar), rFarB = proj(1, 0.92, zFar);
      var rNearT = proj(1, -1.05, zNear), rNearB = proj(1, 0.92, zNear);

      // Left concrete wall quad clipped + textured
      sctx.save();
      sctx.beginPath();
      sctx.moveTo(lNearT.x, lNearT.y);
      sctx.lineTo(lFarT.x, lFarT.y);
      sctx.lineTo(lFarB.x, lFarB.y);
      sctx.lineTo(lNearB.x, lNearB.y);
      sctx.closePath();
      sctx.clip();
      var lMinX = Math.min(lNearT.x, lFarT.x);
      var lMaxX = Math.max(lNearT.x, lFarT.x);
      var lMinY = Math.min(lNearT.y, lFarT.y);
      var lMaxY = Math.max(lNearB.y, lFarB.y);
      sctx.drawImage(assets.wallLeft, lMinX, lMinY, Math.max(1, lMaxX - lMinX), Math.max(1, lMaxY - lMinY));

      // Warung closed wooden shutter on alternating left bays
      if ((Math.abs(worldIdx) % 2) === 0) {
        var sw = (lMaxX - lMinX) * 0.58;
        var sh = (lMaxY - lMinY) * 0.64;
        var sx = lMinX + (lMaxX - lMinX) * 0.22;
        var sy = lMaxY - sh;
        sctx.drawImage(assets.shutter, sx, sy, Math.max(1, sw), Math.max(1, sh));

        // Anomaly #4: Eyes peering from cracked shutter!
        if (!lookingBack && state.activeBlockAnom === 'eyes' && b === 2) {
          sctx.fillStyle = '#030304';
          sctx.fillRect(sx + sw * 0.72, sy + sh * 0.14, Math.max(2, sw * 0.16), sh * 0.72);
          sctx.fillStyle = '#f2f0d4';
          sctx.fillRect(sx + sw * 0.76, sy + sh * 0.34, 2, 1);
          sctx.fillRect(sx + sw * 0.82, sy + sh * 0.34, 2, 1);
        }
        // Anomaly #9: Warm eerie pelog glow leaking under shutter
        if (!lookingBack && state.activeBlockAnom === 'gamelan' && b === 2) {
          sctx.fillStyle = 'rgba(218, 178, 72, 0.85)';
          sctx.fillRect(sx + 1, lMaxY - 3, Math.max(4, sw - 2), 3);
        }
      }

      // Anomaly #12: White chalk "pulang" scrawl on left wall
      if (!lookingBack && state.activeBlockAnom === 'chalk' && b === 1) {
        sctx.fillStyle = 'rgba(232, 234, 228, 0.75)';
        sctx.font = 'bold 9px monospace';
        sctx.fillText('pulang', lMinX + (lMaxX - lMinX) * 0.25, (lMinY + lMaxY) * 0.52);
      }

      // Anomaly #7: Dark crimson drips down wall under zinc roof
      if (isBlood) {
        sctx.fillStyle = 'rgba(135, 14, 18, 0.62)';
        for (var dx = 0; dx < 5; dx++) {
          var rx = lMinX + ((dx + 0.3) / 5) * (lMaxX - lMinX);
          sctx.fillRect(rx, lMinY, 2, (lMaxY - lMinY) * (0.35 + (dx % 3) * 0.18));
        }
      }

      // Depth fog darkening on left wall
      sctx.fillStyle = 'rgba(4, 6, 8, ' + (1 - fog) * 0.82 + ')';
      sctx.fillRect(lMinX, lMinY, lMaxX - lMinX + 1, lMaxY - lMinY + 1);
      sctx.restore();

      // Right concrete wall quad clipped + textured
      sctx.save();
      sctx.beginPath();
      sctx.moveTo(rNearT.x, rNearT.y);
      sctx.lineTo(rFarT.x, rFarT.y);
      sctx.lineTo(rFarB.x, rFarB.y);
      sctx.lineTo(rNearB.x, rNearB.y);
      sctx.closePath();
      sctx.clip();
      var rMinX = Math.min(rNearT.x, rFarT.x);
      var rMaxX = Math.max(rNearT.x, rFarT.x);
      var rMinY = Math.min(rNearT.y, rFarT.y);
      var rMaxY = Math.max(rNearB.y, rFarB.y);
      sctx.drawImage(assets.wallRight, rMinX, rMinY, Math.max(1, rMaxX - rMinX), Math.max(1, rMaxY - rMinY));

      // Blue-white RT/RW enamel Gang plaque on right wall every 3 bays (weathered damp albedo)
      if ((Math.abs(worldIdx) % 3) === 1 && b <= 2) {
        var pw = Math.max(4, (rMaxX - rMinX) * 0.28);
        var ph = Math.max(4, (rMaxY - rMinY) * 0.11);
        var px = rMinX + (rMaxX - rMinX) * 0.34;
        var py = rMinY + (rMaxY - rMinY) * 0.30;
        sctx.fillStyle = '#6c7370';
        sctx.fillRect(px, py, pw, ph);
        sctx.fillStyle = '#1b3a5e';
        sctx.fillRect(px + 1, py + 1, Math.max(1, pw - 2), Math.max(2, ph * 0.44));
      }

      // Paper flyer ("DIKONTRAKKAN" or crimson smeared during 'poster' anomaly)
      if ((Math.abs(worldIdx) % 3) === 2 && b <= 2) {
        var fw = Math.max(4, (rMaxX - rMinX) * 0.22);
        var fh = Math.max(5, (rMaxY - rMinY) * 0.16);
        var fx = rMinX + (rMaxX - rMinX) * 0.38;
        var fy = rMinY + (rMaxY - rMinY) * 0.37;
        sctx.fillStyle = (state.activeBlockAnom === 'poster') ? '#8c1e1c' : '#857d6e';
        sctx.fillRect(fx, fy, fw, fh);
        if (state.activeBlockAnom === 'poster') {
          sctx.fillStyle = '#4a080a';
          sctx.fillRect(fx + 1, fy + fh, 2, fh * 0.4);
        }
      }

      if (isBlood) {
        sctx.fillStyle = 'rgba(135, 14, 18, 0.58)';
        for (var dx2 = 0; dx2 < 4; dx2++) {
          var rx2 = rMinX + ((dx2 + 0.4) / 4) * (rMaxX - rMinX);
          sctx.fillRect(rx2, rMinY, 2, (rMaxY - rMinY) * (0.3 + (dx2 % 2) * 0.25));
        }
      }

      sctx.fillStyle = 'rgba(4, 6, 8, ' + (1 - fog) * 0.82 + ')';
      sctx.fillRect(rMinX, rMinY, rMaxX - rMinX + 1, rMaxY - rMinY + 1);
      sctx.restore();

      // Wall base curbside gutter line (got beton)
      sctx.strokeStyle = 'rgba(10, 12, 14, 0.85)';
      sctx.lineWidth = 2;
      sctx.beginPath();
      sctx.moveTo(lNearB.x, lNearB.y); sctx.lineTo(lFarB.x, lFarB.y);
      sctx.moveTo(rNearB.x, rNearB.y); sctx.lineTo(rFarB.x, rFarB.y);
      sctx.stroke();

      // Corrugated rusted tin roof eaves (kanopi seng) jutting slightly over alley
      var lRoofIn = proj(-0.68, -1.02, zNear), lRoofInF = proj(-0.68, -1.02, zFar);
      var rRoofIn = proj(0.68, -1.02, zNear), rRoofInF = proj(0.68, -1.02, zFar);
      sctx.fillStyle = '#1f2328';
      sctx.beginPath();
      sctx.moveTo(lNearT.x, lNearT.y); sctx.lineTo(lRoofIn.x, lRoofIn.y);
      sctx.lineTo(lRoofInF.x, lRoofInF.y); sctx.lineTo(lFarT.x, lFarT.y);
      sctx.closePath(); sctx.fill();

      sctx.beginPath();
      sctx.moveTo(rNearT.x, rNearT.y); sctx.lineTo(rRoofIn.x, rRoofIn.y);
      sctx.lineTo(rRoofInF.x, rRoofInF.y); sctx.lineTo(rFarT.x, rFarT.y);
      sctx.closePath(); sctx.fill();

      // Sagging black PLN electric cables overhead every bay
      var cableSway = Math.sin(t * 1.8 + worldIdx) * 2.2;
      sctx.strokeStyle = 'rgba(8, 9, 12, 0.92)';
      sctx.lineWidth = Math.max(1, 2.2 / Math.max(1, zNear * 0.45));
      sctx.beginPath();
      sctx.moveTo(lFarT.x, lFarT.y + 3);
      sctx.quadraticCurveTo(vpX, (lFarT.y + rFarT.y) * 0.5 + 10 + cableSway, rFarT.x, rFarT.y + 3);
      sctx.stroke();

      // SODIUM STREETLAMPS + SPECULAR WET PUDDLE REFLECTIONS (every 3rd bay)
      var isLampBay = ((Math.abs(worldIdx) % 3) === 0);
      if (isLampBay) {
        var zLamp = (zNear + zFar) * 0.5;
        var lampSide = (Math.abs(worldIdx) % 6 === 0) ? -1 : 1;
        var lp = proj(lampSide * 0.62, -0.82, zLamp);
        var wallMount = proj(lampSide * 0.98, -0.78, zLamp);

        var lampFlicker = 0.88 + Math.sin(t * 21 + worldIdx) * 0.08;
        if (state.stalkerPhase === 'hunt_warn' && b <= 2) {
          lampFlicker = Math.sin(t * 42) > 0.2 ? 0.82 : 0.14;
        }

        // Lamp bracket pole
        sctx.strokeStyle = '#2a2d32';
        sctx.lineWidth = Math.max(1, 2.5 / Math.max(1, zLamp * 0.35));
        sctx.beginPath();
        sctx.moveTo(wallMount.x, wallMount.y);
        sctx.lineTo(lp.x, lp.y);
        sctx.stroke();

        // Conical volumetric sodium (or keramat green) light halo — smooth radial falloff, ZERO square boxes!
        var haloR = HA.clamp(190 / zLamp, 16, 86);
        sctx.save();
        sctx.globalCompositeOperation = 'lighter';
        var hGrad = sctx.createRadialGradient(lp.x, lp.y, 1, lp.x, lp.y, haloR);
        if (isGreenLamp) {
          hGrad.addColorStop(0, 'rgba(220, 255, 228, ' + (0.95 * lampFlicker) + ')');
          hGrad.addColorStop(0.22, 'rgba(84, 224, 132, ' + (0.52 * lampFlicker) + ')');
          hGrad.addColorStop(0.58, 'rgba(26, 96, 52, ' + (0.18 * lampFlicker) + ')');
          hGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
          hGrad.addColorStop(0, 'rgba(255, 244, 200, ' + (0.96 * lampFlicker) + ')');
          hGrad.addColorStop(0.22, 'rgba(242, 178, 76, ' + (0.54 * lampFlicker) + ')');
          hGrad.addColorStop(0.58, 'rgba(116, 68, 22, ' + (0.18 * lampFlicker) + ')');
          hGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }
        sctx.fillStyle = hGrad;
        sctx.beginPath();
        sctx.arc(lp.x, lp.y, haloR, 0, Math.PI * 2);
        sctx.fill();

        // Wet Asphalt Specular Puddle Reflection directly underneath the streetlamp!
        var pud = proj(lampSide * 0.16, 0.90, zLamp);
        var pudW = HA.clamp(98 / zLamp, 12, 66);
        var pudH = HA.clamp(34 / zLamp, 5, 24);
        var pGrad = sctx.createRadialGradient(pud.x, pud.y, 1, pud.x, pud.y, pudW);
        if (isGreenLamp) {
          pGrad.addColorStop(0, 'rgba(130, 248, 162, ' + (0.48 * lampFlicker) + ')');
          pGrad.addColorStop(0.48, 'rgba(42, 134, 72, ' + (0.20 * lampFlicker) + ')');
          pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
          pGrad.addColorStop(0, 'rgba(252, 204, 114, ' + (0.46 * lampFlicker) + ')');
          pGrad.addColorStop(0.48, 'rgba(148, 96, 36, ' + (0.18 * lampFlicker) + ')');
          pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }
        sctx.save();
        sctx.translate(pud.x, pud.y);
        sctx.scale(1, pudH / Math.max(1, pudW));
        sctx.fillStyle = pGrad;
        sctx.beginPath();
        sctx.arc(0, 0, pudW, 0, Math.PI * 2);
        sctx.fill();
        // Soft elongated wet-asphalt specular shimmer (feathered ellipse, zero hard rect!)
        var shGrad = sctx.createRadialGradient(0, 0, 1, 0, 0, pudW * 0.42);
        shGrad.addColorStop(0, isGreenLamp
          ? ('rgba(155, 250, 185, ' + (0.34 * lampFlicker) + ')')
          : ('rgba(255, 224, 148, ' + (0.32 * lampFlicker) + ')'));
        shGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        sctx.fillStyle = shGrad;
        sctx.beginPath();
        sctx.ellipse(0, pudW * 0.08, pudW * 0.22, pudW * 0.45, 0, 0, Math.PI * 2);
        sctx.fill();
        // Raindrop ripple ring inside puddle
        var rip = ((t * 1.8 + worldIdx * 0.7) % 1);
        sctx.strokeStyle = 'rgba(255, 232, 180, ' + ((1 - rip) * 0.32) + ')';
        sctx.lineWidth = 1;
        sctx.beginPath();
        sctx.arc(Math.sin(worldIdx) * 8, 0, rip * pudW * 0.45, 0, Math.PI * 2);
        sctx.stroke();
        sctx.restore();
        sctx.restore();
      }

      // Hanging Jemuran Laundry Line (every 4th bay, violent sway + palm print during 'laundry' anomaly)
      if ((Math.abs(worldIdx) % 4) === 2 && b >= 1 && b <= 3) {
        var zLaun = (zNear + zFar) * 0.5;
        var lcL = proj(-0.92, -0.58, zLaun);
        var lcR = proj(0.92, -0.58, zLaun);
        var isAnomLaun = (state.activeBlockAnom === 'laundry' && !lookingBack);
        var sway = Math.sin(t * (isAnomLaun ? 8.5 : 1.9) + worldIdx) * (isAnomLaun ? 8 : 2);
        sctx.strokeStyle = '#20242a';
        sctx.lineWidth = 1;
        sctx.beginPath();
        sctx.moveTo(lcL.x, lcL.y);
        sctx.lineTo(lcR.x, lcR.y);
        sctx.stroke();

        var clothW = (lcR.x - lcL.x) * 0.30;
        var clothH = clothW * 1.25;
        var clothX = (lcL.x + lcR.x) * 0.5 - clothW * 0.5;
        var cShade = Math.round(52 + fog * 68);
        sctx.fillStyle = 'rgb(' + cShade + ',' + Math.round(cShade * 1.03) + ',' + Math.round(cShade * 1.06) + ')';
        sctx.beginPath();
        sctx.moveTo(clothX, lcL.y);
        sctx.lineTo(clothX + clothW, lcL.y);
        sctx.lineTo(clothX + clothW + sway, lcL.y + clothH);
        sctx.lineTo(clothX + sway, lcL.y + clothH);
        sctx.closePath();
        sctx.fill();
        if (isAnomLaun) {
          sctx.fillStyle = 'rgba(138, 18, 22, ' + (0.45 + fog * 0.4) + ')';
          sctx.fillRect(clothX + clothW * 0.35 + sway * 0.4, lcL.y + clothH * 0.38, Math.max(3, clothW * 0.28), Math.max(4, clothH * 0.25));
        }
      }

      // Unmanned Bakso Cart silhouette during 'bakso' anomaly
      if (!lookingBack && state.activeBlockAnom === 'bakso' && b === 2) {
        var zBak = (zNear + zFar) * 0.5;
        var bp = proj(0.42, 0.88, zBak);
        var bh = HA.clamp(120 / zBak, 18, 72);
        var bw = bh * 0.72;
        sctx.fillStyle = '#2b241e';
        sctx.fillRect(bp.x - bw * 0.5, bp.y - bh, bw, bh);
        sctx.fillStyle = '#48524a';
        sctx.fillRect(bp.x - bw * 0.42, bp.y - bh * 0.82, bw * 0.84, bh * 0.34);
        // White porcelain bowl on cart
        sctx.fillStyle = '#d6dad4';
        sctx.fillRect(bp.x - bw * 0.14, bp.y - bh * 0.46, Math.max(4, bw * 0.24), Math.max(3, bh * 0.1));
      }
    }

    // 4. HARMLESS FAKE-OUTS: HANGING NEIGHBOR RAINCOAT & DARTING STRAY CAT
    if (!lookingBack) {
      for (var c = 0; c < state.coatSpots.length; c++) {
        var zCoat = state.coatSpots[c] - state.dist;
        if (zCoat > 1.8 && zCoat < 16) {
          var cp = proj(0.68, 0.82, zCoat);
          var ch = HA.clamp(135 / zCoat, 16, 86);
          var cw = ch * 0.36;
          // Suspicious human-sized silhouette hanging on bamboo rack!
          sctx.fillStyle = '#2d2b22';
          sctx.beginPath();
          sctx.moveTo(cp.x - cw * 0.35, cp.y - ch);
          sctx.lineTo(cp.x + cw * 0.35, cp.y - ch);
          sctx.lineTo(cp.x + cw * 0.55, cp.y - ch * 0.18);
          sctx.lineTo(cp.x - cw * 0.55, cp.y - ch * 0.18);
          sctx.closePath();
          sctx.fill();
          // Hood droop
          sctx.fillStyle = '#22201a';
          sctx.fillRect(cp.x - cw * 0.22, cp.y - ch - cw * 0.25, cw * 0.44, cw * 0.3);
        }
      }

      if (state.fakeCat) {
        var catP = proj(state.fakeCat.x, 0.88, state.fakeCat.zDist);
        var catS = HA.clamp(38 / state.fakeCat.zDist, 6, 22);
        sctx.fillStyle = '#07080a';
        sctx.fillRect(catP.x - catS * 0.5, catP.y - catS * 0.45, catS, catS * 0.45);
        sctx.fillRect(catP.x + catS * 0.35, catP.y - catS * 0.72, catS * 0.35, catS * 0.35);
        // Tiny reflective cat eyes
        sctx.fillStyle = '#d4e89a';
        sctx.fillRect(catP.x + catS * 0.52, catP.y - catS * 0.62, 2, 1);
      }
    }

    // 5. MULTI-FRAME FULL-HEIGHT UNCANNY ENTITIES (6 FPS 2-FRAME STUTTER!)
    var animFrame = (Math.floor(t * 6) & 1); // 6 FPS uncanny stop-motion stutter!

    // Helper: Draws a full-height standing Indonesian apparition with grounded body + wet puddle reflection
    function drawStandingEntity(arch, footX, footY, totalH, alpha) {
      var spList = assets.portraits[arch] || assets.portraits.shadow;
      var sp = spList[animFrame];
      var isPocong = arch === 'pocong';
      var bodyW = totalH * (isPocong ? 0.28 : 0.34);

      sctx.save();
      sctx.globalAlpha = alpha;

      // Ground contact shadow + faint inverted wet-asphalt reflection
      sctx.fillStyle = 'rgba(0, 0, 0, 0.74)';
      sctx.beginPath();
      sctx.ellipse(footX, footY, bodyW * 0.68, Math.max(3, bodyW * 0.18), 0, 0, Math.PI * 2);
      sctx.fill();

      var refGrad = sctx.createLinearGradient(0, footY, 0, footY + totalH * 0.38);
      refGrad.addColorStop(0, isPocong ? 'rgba(155, 148, 128, 0.22)' : 'rgba(6, 7, 10, 0.44)');
      refGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sctx.fillStyle = refGrad;
      sctx.fillRect(footX - bodyW * 0.34, footY + 1, bodyW * 0.68, totalH * 0.36);

      if (isPocong) {
        // Tall full-body grave-soiled burial shroud (kain kafan) tapering to bound ankles
        var shroudGrad = sctx.createLinearGradient(footX - bodyW * 0.5, footY - totalH, footX + bodyW * 0.5, footY);
        shroudGrad.addColorStop(0, '#c2baa2');
        shroudGrad.addColorStop(0.45, '#9d957f');
        shroudGrad.addColorStop(0.82, '#6c6556');
        shroudGrad.addColorStop(1, '#3d3930');
        sctx.fillStyle = shroudGrad;
        sctx.beginPath();
        sctx.moveTo(footX - bodyW * 0.48, footY - totalH * 0.62);
        sctx.lineTo(footX + bodyW * 0.48, footY - totalH * 0.62);
        sctx.lineTo(footX + bodyW * 0.34, footY - totalH * 0.14);
        sctx.lineTo(footX + bodyW * 0.20, footY);
        sctx.lineTo(footX - bodyW * 0.20, footY);
        sctx.lineTo(footX - bodyW * 0.34, footY - totalH * 0.14);
        sctx.closePath();
        sctx.fill();

        // Dark vertical linen crease & horizontal cloth rope ties (tali pocong pinggang & kaki)
        sctx.fillStyle = 'rgba(26, 22, 18, 0.55)';
        sctx.fillRect(footX - 1, footY - totalH * 0.60, 2, totalH * 0.56);
        sctx.fillRect(footX - bodyW * 0.41, footY - totalH * 0.42, bodyW * 0.82, Math.max(2, totalH * 0.025));
        sctx.fillRect(footX - bodyW * 0.29, footY - totalH * 0.14, bodyW * 0.58, Math.max(2, totalH * 0.025));

        // Chiaroscuro multi-frame shrouded head & shoulders perched seamlessly atop body
        var headH = totalH * 0.46;
        var headW = headH * (sp.width / sp.height);
        sctx.drawImage(sp, footX - headW * 0.5, footY - totalH, headW, headH);
      } else {
        // Tall gaunt rain-soaked dark silhouette / torn long dress down to wet asphalt
        var gownGrad = sctx.createLinearGradient(footX, footY - totalH * 0.68, footX, footY);
        gownGrad.addColorStop(0, '#0a0b0e');
        gownGrad.addColorStop(0.65, '#121318');
        gownGrad.addColorStop(1, '#050608');
        sctx.fillStyle = gownGrad;
        sctx.beginPath();
        sctx.moveTo(footX - bodyW * 0.44, footY - totalH * 0.64);
        sctx.lineTo(footX + bodyW * 0.44, footY - totalH * 0.64);
        sctx.lineTo(footX + bodyW * 0.56, footY);
        sctx.lineTo(footX - bodyW * 0.56, footY);
        sctx.closePath();
        sctx.fill();

        // Hanging gaunt arms along sides
        sctx.strokeStyle = 'rgba(18, 19, 24, 0.9)';
        sctx.lineWidth = Math.max(2, bodyW * 0.14);
        sctx.beginPath();
        sctx.moveTo(footX - bodyW * 0.42, footY - totalH * 0.60);
        sctx.lineTo(footX - bodyW * 0.54, footY - totalH * 0.24);
        sctx.moveTo(footX + bodyW * 0.42, footY - totalH * 0.60);
        sctx.lineTo(footX + bodyW * 0.54, footY - totalH * 0.24);
        sctx.stroke();

        // Chiaroscuro multi-frame uncanny face & wet hair seamlessly atop tall shoulders
        var pH = totalH * 0.44;
        var pW = pH * (sp.width / sp.height);
        sctx.drawImage(sp, footX - pW * 0.5, footY - totalH, pW, pH);
      }

      sctx.restore();
    }

    // A. Start-screen tall distant silhouette standing beneath wet alley mist
    if (state.mode === 'start') {
      var stVis = (Math.sin(t * 0.7) > 0.25 || state.lightning > 0.2) ? 0.84 : 0.34;
      var stP = proj(0.05, 0.90, 11.2);
      drawStandingEntity('shadow', stP.x, stP.y, 112, stVis);
    }

    // B. Front Alley Hazard (when looking forward)
    if (!lookingBack && state.activeFront && !state.activeFront.resolved && state.mode === 'playing') {
      var f = state.activeFront;
      var fz = Math.max(1.8, f.zDist);
      if (f.kind === 'deadend') {
        var bTL = proj(-1.02, -1.04, fz);
        var bBR = proj(1.02, 0.94, fz);
        sctx.drawImage(assets.brick, bTL.x, bTL.y, bBR.x - bTL.x, bBR.y - bTL.y);
      } else if (f.kind === 'wallhead') {
        var whSp = (assets.portraits.kuntilanak || assets.portraits.old_woman)[animFrame];
        var whP = proj(-0.74, -0.35, fz);
        var whH = HA.clamp(140 / fz, 26, 160);
        var whW = whH * (whSp.width / whSp.height);
        var whFade = HA.clamp(1.0 - f.calmTime * 0.55, 0.15, 1.0);
        sctx.save();
        sctx.globalAlpha = whFade;
        // Grounding shadow & pale gripping fingers clinging to left concrete wall crest
        sctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        sctx.beginPath();
        sctx.ellipse(whP.x, whP.y - 1, whW * 0.44, Math.max(3, whH * 0.08), 0, 0, Math.PI * 2);
        sctx.fill();
        sctx.drawImage(whSp, whP.x - whW * 0.5, whP.y - whH, whW, whH);
        sctx.fillStyle = 'rgba(176, 174, 162, 0.72)';
        for (var fi = -1; fi <= 1; fi++) {
          sctx.fillRect(whP.x + whW * 0.22 + fi * 2.5, whP.y - 3, 1.5, Math.max(3, whH * 0.07));
        }
        sctx.restore();
      } else {
        var fp = proj(0.0, 0.91, fz);
        var fh = HA.clamp(290 / fz, 34, 245);
        var fFade = HA.clamp(1.0 - f.calmTime * 0.55, 0.15, 1.0);
        drawStandingEntity(f.archetype || 'pocong', fp.x, fp.y, fh, fFade);
      }
    }

    // C. THE STALKER BEHIND YOU (visible when holding TOLEH BELAKANG!)
    if (lookingBack && state.mode !== 'start') {
      var sDist = (state.stalkerPhase === 'hunt_pass' || state.stalkerPhase === 'hunt_warn')
        ? 2.4
        : Math.max(2.2, state.stalkerDist);
      var arch = sDist < 6.2 ? 'old_woman' : 'shadow';
      var stalkX = Math.sin(t * 0.9) * 0.05;
      var spPt = proj(stalkX, 0.92, sDist);
      var sh = HA.clamp(310 / sDist, 38, 265);
      var jx = (sDist < 5.0) ? (Math.random() - 0.5) * 2.2 : 0;
      drawStandingEntity(arch, spPt.x + jx, spPt.y, sh, 0.96);
    }

    // 6. VOLUMETRIC FALLING RAIN STREAKS & DRIFTING ALLEY MIST/DUST MOTES
    sctx.strokeStyle = 'rgba(178, 194, 212, 0.24)';
    sctx.lineWidth = 1;
    var rTick = t * 240;
    sctx.beginPath();
    for (var r = 0; r < 24; r++) {
      var rx = ((r * 37 + rTick * 0.25) % W);
      var ry = ((r * 61 + rTick * (1.2 + (r % 3) * 0.3)) % H);
      sctx.moveTo(rx, ry);
      sctx.lineTo(rx - 2, ry + 11);
    }
    sctx.stroke();

    HA.updateAndDrawDust(sctx, assets.dustMotes, 1 / 60, t, W, H, 'rgba(204, 198, 184, 0.34)');

    return {
      vpX: vpX,
      vpY: vpY,
      emissiveBoxes: emissiveBoxes,
      dawnAmt: dawnAmt
    };
  }

  function renderFrame() {
    // 3-Frame Lunging Jumpscare directly on main canvas!
    if (state.mode === 'scare') {
      var prog = 1.0 - HA.clamp(state.scareTimer / 0.78, 0, 1);
      HA.drawLungingScare(mainCtx, W, H, state.scareArchetype, prog);
      return;
    }

    var sceneInfo = drawAlleyScene();
    var t = state.elapsed;
    var tens = computeTension();

    // Handheld phone flashlight center & power
    var beamCx = W * 0.5 + state.panX * 36 + (state.walking ? Math.cos(state.walkPhase) * 6 : Math.sin(t * 1.1) * 3);
    var beamCy = H * 0.47 + (state.walking ? Math.sin(state.walkPhase * 2) * 5 : Math.cos(t * 0.9) * 2);
    var beamPower = state.mode === 'start'
      ? 0.85
      : (state.torchOn ? 1.24 * state.torchFlicker : 0.05);
    var ambient = state.mode === 'start'
      ? 0.22
      : (0.14 + sceneInfo.dawnAmt * 0.56 + (state.torchOn ? 0.04 : 0));

    // Dread-beat snaps flashlight sputter right on the entity!
    if (state.mode === 'dread') {
      beamPower = state.dreadTimer > 0.18 ? 1.65 : 0.10;
      ambient = 0.06;
    }

    var eyelid = state.holdingBreath ? 0.18 : 0;
    var chroma = (state.torchGlitchTimer > 0 || state.stalkerPhase === 'hunt_pass' || tens > 0.72) ? 2 : (tens > 0.45 ? 1 : 0);

    HA.renderNightPass(sctx, mainCtx, outImg, {
      mode: 'flashlight',
      beamCx: beamCx,
      beamCy: beamCy,
      beamRadius: state.torchOn ? 148 : 96,
      beamPower: beamPower,
      ambient: ambient,
      flash: state.lightning,
      darkBlind: state.darkBlind,
      panic: tens,
      eyelidAmt: eyelid,
      time: t,
      chromaShift: chroma,
      emissiveBoxes: sceneInfo.emissiveBoxes
    });
  }

  // ==================== INPUTS (setPointerCapture ON ALL HOLD BUTTONS!) ====================
  function bindHoldControl(btn, key, onDownExtra) {
    var activeId = null;
    function down(e) {
      if (state.mode !== 'playing') return;
      e.preventDefault();
      window.GangAudio.resume();
      activeId = e.pointerId;
      if (btn.setPointerCapture) {
        try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      }
      input[key] = true;
      btn.classList.add('held');
      window.GangAudio.vibrate(8, null, false);
      if (onDownExtra) onDownExtra();
    }
    function up(e) {
      if (activeId !== null && e.pointerId !== undefined && e.pointerId !== activeId) return;
      activeId = null;
      input[key] = false;
      btn.classList.remove('held');
    }
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('lostpointercapture', up);
  }

  bindHoldControl(btnWalk, 'walk');
  bindHoldControl(btnLookback, 'lookBack');
  bindHoldControl(btnHold, 'holdBreath');

  btnTorch.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    toggleTorch();
  });

  // Canvas drag to aim handheld flashlight + double-tap to toggle flashlight
  var dragId = null, dragLastX = 0, dragStartX = 0, dragStartY = 0, lastTap = 0;
  stageWrap.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button') || state.mode !== 'playing') return;
    e.preventDefault();
    window.GangAudio.resume();
    dragId = e.pointerId;
    dragLastX = e.clientX;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    if (stageWrap.setPointerCapture) {
      try { stageWrap.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });
  stageWrap.addEventListener('pointermove', function (e) {
    if (dragId === null || e.pointerId !== dragId || state.mode !== 'playing') return;
    var dx = e.clientX - dragLastX;
    dragLastX = e.clientX;
    state.panX = HA.clamp(state.panX + dx * 0.008, -1, 1);
  });
  function endStageDrag(e) {
    if (dragId === null || e.pointerId !== dragId) return;
    dragId = null;
    if (Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) < 14) {
      var now = Date.now();
      if (now - lastTap < 320) {
        toggleTorch();
        lastTap = 0;
      } else {
        lastTap = now;
      }
    }
  }
  stageWrap.addEventListener('pointerup', endStageDrag);
  stageWrap.addEventListener('pointercancel', endStageDrag);

  // Desktop keyboard controls
  window.addEventListener('keydown', function (e) {
    if (state.mode !== 'playing') return;
    var k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') { input.walk = true; btnWalk.classList.add('held'); }
    else if (k === 's' || e.key === 'ArrowDown' || k === 'q') { input.lookBack = true; btnLookback.classList.add('held'); }
    else if (k === 'shift' || e.code === 'Space') { e.preventDefault(); input.holdBreath = true; btnHold.classList.add('held'); }
    else if (k === 'a' || e.key === 'ArrowLeft') { input.panLeft = true; }
    else if (k === 'd' || e.key === 'ArrowRight') { input.panRight = true; }
    else if (k === 'f' && !e.repeat) { toggleTorch(); }
    else if (k === 'm' && !e.repeat) { window.GangAudio.toggleMute(); syncMuteUI(); }
  });
  window.addEventListener('keyup', function (e) {
    var k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') { input.walk = false; btnWalk.classList.remove('held'); }
    else if (k === 's' || e.key === 'ArrowDown' || k === 'q') { input.lookBack = false; btnLookback.classList.remove('held'); }
    else if (k === 'shift' || e.code === 'Space') { input.holdBreath = false; btnHold.classList.remove('held'); }
    else if (k === 'a' || e.key === 'ArrowLeft') { input.panLeft = false; }
    else if (k === 'd' || e.key === 'ArrowRight') { input.panRight = false; }
  });

  // UI Buttons
  btnStart.addEventListener('click', startNewRun);
  btnRetry.addEventListener('click', startNewRun);
  btnPlayAgain.addEventListener('click', startNewRun);
  btnMute.addEventListener('click', function () {
    window.GangAudio.init();
    window.GangAudio.toggleMute();
    syncMuteUI();
  });

  if (btnCodexStart) btnCodexStart.addEventListener('click', openCodex);
  if (btnCodexHud) btnCodexHud.addEventListener('click', openCodex);
  if (btnCodexWin) btnCodexWin.addEventListener('click', openCodex);
  if (btnCodexClose) btnCodexClose.addEventListener('click', closeCodex);
  modalCodex.addEventListener('click', function (e) { if (e.target === modalCodex) closeCodex(); });

  // Opt-in Microphone toggle (no emojis!)
  if (btnMicToggle) {
    btnMicToggle.addEventListener('click', function () {
      if (!mic || !mic.isSupported()) {
        micChipLbl.textContent = 'Mic: N/A';
        btnMicToggle.classList.add('denied');
        return;
      }
      if (mic.isEnabled()) {
        mic.disable();
        micChipLbl.textContent = 'Mic: Mati';
        btnMicToggle.setAttribute('aria-pressed', 'false');
        btnMicToggle.classList.remove('active', 'denied');
        return;
      }
      micChipLbl.textContent = 'Mic: ...';
      mic.enable().then(function (res) {
        if (res && res.ok) {
          micChipLbl.textContent = 'Mic: Aktif';
          btnMicToggle.setAttribute('aria-pressed', 'true');
          btnMicToggle.classList.add('active');
          btnMicToggle.classList.remove('denied');
        } else {
          micChipLbl.textContent = 'Mic: Ditolak';
          btnMicToggle.setAttribute('aria-pressed', 'false');
          btnMicToggle.classList.remove('active');
          btnMicToggle.classList.add('denied');
        }
      });
    });
  }

  // Opt-in Gyroscope toggle (no emojis!)
  if (btnGyroToggle) {
    btnGyroToggle.addEventListener('click', function () {
      if (!gyro || !gyro.isSupported()) {
        gyroChipLbl.textContent = 'Gyro: N/A';
        btnGyroToggle.classList.add('denied');
        return;
      }
      if (gyro.isEnabled()) {
        gyro.disable();
        gyroChipLbl.textContent = 'Gyro: Mati';
        btnGyroToggle.setAttribute('aria-pressed', 'false');
        btnGyroToggle.classList.remove('active', 'denied');
        btnGyroRecenter.hidden = true;
        return;
      }
      gyroChipLbl.textContent = 'Gyro: ...';
      gyro.enable().then(function (res) {
        if (res && res.ok) {
          gyroChipLbl.textContent = 'Gyro: Aktif';
          btnGyroToggle.setAttribute('aria-pressed', 'true');
          btnGyroToggle.classList.add('active');
          btnGyroToggle.classList.remove('denied');
          btnGyroRecenter.hidden = false;
        } else {
          gyroChipLbl.textContent = 'Gyro: Ditolak';
          btnGyroToggle.setAttribute('aria-pressed', 'false');
          btnGyroToggle.classList.remove('active');
          btnGyroToggle.classList.add('denied');
        }
      });
    });
  }

  if (btnGyroRecenter) {
    btnGyroRecenter.addEventListener('click', function () {
      state.panX = 0;
    });
  }

  // Release stuck controls on window blur
  window.addEventListener('blur', function () {
    releaseAllInputs();
  });

  // Tab-switch meta-horror + clean audio suspend/resume
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      releaseAllInputs();
      if (window.GangAudio && window.GangAudio.setPaused) window.GangAudio.setPaused(true);
      document.title = state.mode === 'playing' ? 'langkahnya berhenti...' : 'GANG BUNTU 02:00';
    } else {
      document.title = 'GANG BUNTU 02:00 — Gang Melati';
      if (!state.paused && window.GangAudio && window.GangAudio.setPaused) {
        window.GangAudio.setPaused(false);
      }
      if (state.mode === 'playing' && !state.paused) {
        window.GangAudio.resume();
        window.GangAudio.playVocalHorror('whisper_close', 0.85, 0, 0.7, 0.75);
        state.torchGlitchTimer = 1.2;
        showCaption('kamu sempat berpaling dari layar. di sini waktunya tetap 02:00.', true, 3.5);
      }
    }
  });

  // ==================== MAIN 60 FPS LOOP ====================
  var lastNow = performance.now();
  function loop(now) {
    var dt = Math.max(0, Math.min(0.05, (now - lastNow) / 1000));
    lastNow = now;
    if (!document.hidden && !state.paused && modalCodex.hidden) {
      updateGame(dt);
      renderFrame();
    }
    requestAnimationFrame(loop);
  }

  // Verification hook for headless QA (read-only state + deterministic preview helpers)
  window.__G05 = {
    getState: function () {
      return {
        mode: state.mode,
        dist: state.dist,
        gang: state.gang,
        nyali: state.nyali,
        stalkerDist: state.stalkerDist,
        stalkerPhase: state.stalkerPhase,
        torchOn: state.torchOn,
        lookBack: state.lookBack,
        anomaliesCount: saveData.anomaliesSeen.length
      };
    },
    previewLookbackEntity: function () {
      if (state.mode !== 'playing') startNewRun();
      state.dist = 48;
      state.gang = 2;
      state.stalkerDist = 4.2;
      state.torchOn = true;
      input.lookBack = true;
      state.lookBack = true;
      state.lookBackBlend = 1.0;
      btnLookback.classList.add('held');
      showCaption('dia berdiri di bawah lampu belakang. jangan tatap lama-lama.', true, 5.0);
    },
    previewFrontEntity: function () {
      if (state.mode !== 'playing') startNewRun();
      state.dist = 82;
      state.gang = 4;
      state.lookBack = false;
      input.lookBack = false;
      state.lookBackBlend = 0;
      state.activeFront = { kind: 'pocong', archetype: 'pocong', side: 0, zDist: 6.2, resolved: false, calmTime: 0, warned: true };
      showCaption('ada yang berdiri di bawah lampu depan. matikan senter, tahan napas.', true, 5.0);
    },
    previewScare: function () {
      if (state.mode !== 'playing') startNewRun();
      state.nyali = 1;
      state.mode = 'scare';
      state.scareTimer = 0.55;
      state.scareArchetype = 'old_woman';
      state.scareReason = 'kamu menoleh terlalu lama saat langkah di belakang berhenti.';
      state.scareTip = 'saat suasana mendadak sunyi, matikan senter dan tahan napas sampai suaranya lewat.';
      hudTop.hidden = true;
      controlDeck.hidden = true;
      viewBadge.hidden = true;
      alleyCaption.hidden = true;
      renderFrame();
    },
    previewVictory: function () {
      if (state.mode !== 'playing') startNewRun();
      state.dist = TOTAL_DIST;
      triggerVictory();
    }
  };

  // ==================== BOOT ====================
  loadSave();
  initAssets();
  updateStartMetaUI();
  syncMuteUI();
  if (window.WarungIndieSDK && window.WarungIndieSDK.onParentCommand) {
    window.WarungIndieSDK.onParentCommand('mute', function (isMuted) {
      if (window.GangAudio && window.GangAudio.setMuted) {
        window.GangAudio.setMuted(isMuted, false);
        syncMuteUI();
      }
    });
    window.WarungIndieSDK.onParentCommand('pause', function (isPaused) {
      setPaused(isPaused);
    });
  }
  if (window.HorrorShare && window.HorrorShare.attachAuto) {
    window.HorrorShare.attachAuto({
      title: 'GANG BUNTU 02:00',
      code: 'ARSIP #05',
      ghostKind: 'pocong',
      storageKey: SAVE_KEY
    });
  }
  setInterval(function () {
    if (state.mode === 'start') {
      startRealClock.textContent = getRealTimeStr() + ' WIB';
    }
  }, 15000);

  requestAnimationFrame(loop);
})();
