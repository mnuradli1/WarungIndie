/* ============================================================================
   SHIFT KAMAR JENAZAH — RSUD MELATI (10x Loop Artisanal Horror Engine)
   Loop 1: 240x360 cold mortuary tile/steel locker wall + close-up autopsy tray
   Loop 2: 2-frame 6 FPS uncanny corpse/pocong portraits & prying locker fingers
   Loop 3: Dual-cone flashlight, flickering neon, Bayer 4x4 dither, RGB chroma
   Loop 4: Zero-emoji tactile mobile UI, 01-06 locker plates, setPointerCapture
   Loop 5: HRTF 3D mortuary reverb, rail screech, nail scrape, wet inhale, drips
   Loop 6: Forensic inspection, KUNCI PAKSA brace struggle, condensation fake-outs
   Loop 7: Lowercase Indonesian forensic notes, Pak Danu handover log, 3 endings
   Loop 8: 0.35s vacuum dread-beat + 3-frame lunging jumpscare + dawn subuh payoff
   ============================================================================ */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'kamar_jenazah_v1';
  var Audio = global.MorgueAudio;
  var Art = global.HorrorArtisanal;
  var proAudio = (Audio && Audio.pro) ? Audio.pro : null;

  var VW = 240;
  var VH = 360;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  // ==================== PERSISTENT SAVE (HUB-COMPATIBLE) ====================
  var defaultSave = {
    wins: 0,
    hardWins: 0,
    deaths: 0,
    casesSolved: 0,
    muted: false,
    endings: []
  };

  function loadSave() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, defaultSave, { endings: [] });
      var parsed = JSON.parse(raw);
      var merged = Object.assign({}, defaultSave, parsed);
      if (!Array.isArray(merged.endings)) merged.endings = [];
      return merged;
    } catch (e) {
      return Object.assign({}, defaultSave, { endings: [] });
    }
  }

  function persistSave(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  var saveData = loadSave();

  // ==================== DATA POOLS (AUTHENTIC INDONESIAN RSUD) ====================
  var CASE_POOL = [
    { name: 'tn. suryadi', age: 62, code: 'rm-2409-11', cause: 'gagal jantung', tod: '22:40 wib' },
    { name: 'ny. kartini', age: 54, code: 'rm-2409-14', cause: 'komplikasi paru', tod: '23:15 wib' },
    { name: 'sdr. bagas p.', age: 29, code: 'rm-2409-18', cause: 'kecelakaan tunggal', tod: '23:50 wib' },
    { name: 'nn. ratna w.', age: 33, code: 'rm-2409-21', cause: 'tenggelam sungai', tod: '21:30 wib' },
    { name: 'tn. hendrawan', age: 47, code: 'rm-2409-25', cause: 'hipotermia berat', tod: '00:05 wib' },
    { name: 'mr. x (tanpa id)', age: '±40', code: 'rm-2409-27', cause: 'ditemukan di kebun', tod: '23:55 wib' },
    { name: 'ny. sumiyati', age: 68, code: 'rm-2409-30', cause: 'stroke hemoragik', tod: '22:05 wib' },
    { name: 'sdr. dimas r.', age: 24, code: 'rm-2409-33', cause: 'keracunan akut', tod: '23:42 wib' },
    { name: 'mrs. x (tanpa id)', age: '±30', code: 'rm-2409-36', cause: 'kecelakaan kereta', tod: '00:12 wib' },
    { name: 'tn. wahyudi', age: 58, code: 'rm-2409-41', cause: 'infeksi sepsis', tod: '21:55 wib' }
  ];

  var ANOMALY_DEFS = {
    temp_spike: {
      id: 'temp_spike',
      clipText: 'suhu anomali: +2.6°c — uap napas mengembun di termometer.'
    },
    temp_freeze: {
      id: 'temp_freeze',
      clipText: 'suhu anjlok: -11.4°c — bunga es mengeras dari dalam kain kafan.'
    },
    blood_tag: {
      id: 'blood_tag',
      clipText: 'label kaki basah darah — jam wafat berubah "05:00 wib (belum selesai)".'
    },
    eyes_open: {
      id: 'eyes_open',
      clipText: 'kafan tersingkap: kelopak matanya bergerak membuka & menatap lurus.'
    },
    wet_breath: {
      id: 'wet_breath',
      clipText: 'kafan tersingkap: dada naik-turun perlahan disertai tarikan napas basah.'
    },
    kamper_recoil: {
      id: 'kamper_recoil',
      clipText: 'uji kamper: tubuh di balik kain mengejang keras dan mendesis pelan.'
    }
  };

  var HANDOVER_LOGS = [
    { time: 0, text: '00:00 — semua enam loker sudah kukunci sebelum pulang. suhu stabil di -4.2°c. jangan biarkan lampu mati terlalu lama.' },
    { time: 30, text: 'catatan tambahan: salah satu loker di daftar tertulis kosong. kalau terdengar tetesan air di wastafel, itu cuma kran tua. bedakan dengan suara kuku menggaruk baja.' },
    { time: 90, text: 'kalau loker mulai digedor dari dalam, jangan buka. pilih nomor lokernya lalu tahan kunci paksa sampai grendel masuk penuh.' },
    { time: 160, text: 'jam 02:40 kemarin aku sempat melihat mata jenazah bergerak waktu menyingkap kafan. aku tidak sempat lapor ke kepala jaga.', red: true }
  ];

  // ==================== DOM REFERENCES ====================
  var $ = function (id) { return document.getElementById(id); };
  var elShell        = $('phone-shell');
  var canvas         = $('morgue-canvas');
  var ctx            = canvas.getContext('2d', { alpha: false });
  var elEdgeLeft     = $('edge-left');
  var elEdgeRight    = $('edge-right');
  var elEdgeTop      = $('edge-top');
  var elFlashOverlay = $('flash-overlay');

  var elHudTop       = $('hud-top');
  var elHudClock     = $('hud-clock');
  var elHudZone      = $('hud-zone');
  var elHudTemp      = $('hud-temp');
  var elMicDot       = $('mic-live-dot');
  var elHudCalm      = $('hud-calm');
  var btnDossier     = $('btn-dossier');
  var elHudClues     = $('hud-clues-count');
  var btnMute        = $('btn-mute');
  var icoSoundOn     = $('ico-sound-on');
  var icoSoundOff    = $('ico-sound-off');
  var btnPause       = $('btn-pause');

  var elInspectStrip = $('inspect-strip');
  var elInspectCode  = $('inspect-code');
  var elInspectName  = $('inspect-name');
  var elInspectStat  = $('inspect-status');
  var elThreatStrip  = $('threat-strip');
  var elThreatText   = $('threat-text');
  var elScanWrap     = $('scan-bar-wrap');
  var elScanLabel    = $('scan-bar-label');
  var elScanFill     = $('scan-bar-fill');
  var btnGyroCenter  = $('btn-gyro-recenter');
  var elRoomCaption  = $('room-caption');

  var elMorgueDeck   = $('morgue-deck');
  var lockerTabs     = document.querySelectorAll('.locker-tab');
  var btnToggleDraw  = $('btn-toggle-drawer');
  var icoDrawerOpen  = $('ico-drawer-open');
  var icoDrawerClose = $('ico-drawer-close');
  var lblDrawerMain  = $('lbl-drawer-main');
  var lblDrawerSub   = $('lbl-drawer-sub');

  var btnInspectVit  = $('btn-inspect-vital');
  var lblVitalMain   = $('lbl-vital-main');
  var lblVitalSub    = $('lbl-vital-sub');
  var btnBraceLock   = $('btn-brace-lock');
  var lblBraceMain   = $('lbl-brace-main');
  var lblBraceSub    = $('lbl-brace-sub');
  var elBraceBar     = $('brace-bar');

  var btnKamper      = $('btn-kamper');
  var lblKamperMain  = $('lbl-kamper-main');
  var lblKamperSub   = $('lbl-kamper-sub');
  var elKamperCd     = $('kamper-cd-bar');
  var btnSeal        = $('btn-seal');
  var lblSealMain    = $('lbl-seal-main');
  var lblSealSub     = $('lbl-seal-sub');

  var elScreenStart  = $('screen-start');
  var elRealClock    = $('real-clock-label');
  var elReturnMem    = $('returning-memory');
  var btnMicToggle   = $('btn-mic-toggle');
  var elMicChipLbl   = $('mic-chip-lbl');
  var btnGyroToggle  = $('btn-gyro-toggle');
  var elGyroChipLbl  = $('gyro-chip-lbl');
  var btnModeToggle  = $('btn-mode-toggle');
  var elModeLabel    = $('mode-label');
  var elModeSub      = $('mode-sub');
  var btnStart       = $('btn-start');
  var elStartStats   = $('start-stats');

  var elModalDossier = $('modal-dossier');
  var btnCloseDos    = $('btn-close-dossier');
  var cpTabs         = document.querySelectorAll('.cp-tab');
  var elPanelLockers = $('dpanel-lockers');
  var elPanelHand    = $('dpanel-handover');
  var elHandoverDot  = $('handover-dot');
  var elClipCount    = $('clip-clue-count');
  var elClipHint     = $('clip-status-hint');
  var elDossierList  = $('dossier-list');
  var elHandoverList = $('handover-notes');
  var elDosSmudge    = $('dossier-smudge');

  var elModalSeal    = $('modal-seal');
  var btnCloseSeal   = $('btn-close-seal');
  var elSealOptions  = $('seal-options');
  var btnConfirmSeal = $('btn-confirm-seal');

  var elModalPause   = $('modal-pause');
  var btnResume      = $('btn-resume');
  var btnResumeMain  = $('btn-resume-main');

  var elOverlayMeta  = $('overlay-meta');
  var elMetaMsg      = $('meta-message');
  var btnMetaDismiss = $('btn-meta-dismiss');

  var elScreenOver   = $('screen-gameover');
  var elOverKicker   = $('gameover-kicker');
  var elOverTitle    = $('gameover-title');
  var elOverReason   = $('gameover-reason');
  var elOverTruth    = $('gameover-truth');
  var elOverTip      = $('gameover-tip');
  var elOverStats    = $('gameover-stats');
  var btnRetry       = $('btn-retry');

  var elScreenWin    = $('screen-victory');
  var elWinKicker    = $('victory-kicker');
  var elWinTitle     = $('victory-title');
  var elWinDesc      = $('victory-desc');
  var elWinReport    = $('victory-report');
  var elWinEndings   = $('victory-endings-bar');
  var elWinStats     = $('victory-stats');
  var btnReplay      = $('btn-replay');

  // ==================== OPTIONAL SENSORS (MIC + GYRO) ====================
  var micSensor = (global.HorrorMic && typeof global.HorrorMic.create === 'function')
    ? global.HorrorMic.create() : null;
  var gyroSensor = (global.HorrorGyro && typeof global.HorrorGyro.create === 'function')
    ? global.HorrorGyro.create({ maxDeg: 32, smooth: 0.2 }) : null;

  // ==================== PRE-BAKED PROCEDURAL ASSETS (60 FPS LOCK) ====================
  var srcCanvas = document.createElement('canvas');
  srcCanvas.width = VW;
  srcCanvas.height = VH;
  var srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  var outImg = ctx.createImageData(VW, VH);

  var texTile    = Art.bakeSurface(VW, VH, 'hospital_tile', 9);
  var texSteel   = Art.bakeSurface(140, 120, 'morgue_steel', 17);
  var texPlaster = Art.bakeSurface(VW, 78, 'plaster', 29);

  var portraitCorpse = [
    Art.bakePortrait('corpse', 0, { w: 104, h: 132 }),
    Art.bakePortrait('corpse', 1, { w: 104, h: 132 })
  ];
  var portraitPocong = [
    Art.bakePortrait('pocong', 0, { w: 104, h: 132 }),
    Art.bakePortrait('pocong', 1, { w: 104, h: 132 })
  ];
  var portraitShadow = [
    Art.bakePortrait('shadow', 0, { w: 80, h: 104 }),
    Art.bakePortrait('shadow', 1, { w: 80, h: 104 })
  ];

  var frostMotes = Art.createDustMotes(28, VW, VH);

  // Locker grid geometry on 240x360 canvas (3 columns x 2 rows)
  var LOCKER_RECTS = [
    { x: 20,  y: 92,  w: 62, h: 68, pan: -0.78 }, // 01
    { x: 89,  y: 92,  w: 62, h: 68, pan:  0.00 }, // 02
    { x: 158, y: 92,  w: 62, h: 68, pan:  0.78 }, // 03
    { x: 20,  y: 168, w: 62, h: 68, pan: -0.78 }, // 04
    { x: 89,  y: 168, w: 62, h: 68, pan:  0.00 }, // 05
    { x: 158, y: 168, w: 62, h: 68, pan:  0.78 }  // 06
  ];

  // ==================== GAME STATE ====================
  var state = {
    phase: 'start', // 'start' | 'playing' | 'climax_dread' | 'climax_scare' | 'climax_win' | 'gameover' | 'victory'
    hardMode: false,
    paused: false,
    dossierOpen: false,
    dossierTab: 'lockers',
    sealOpen: false,

    time: 0,
    shiftMinutes: 0, // 0 = 00:00, 300 = 05:00
    calm: 100,
    roomTemp: -4.2,

    activeLocker: 0,
    viewMode: 'wall', // 'wall' | 'inspect'
    drawerAnim: 0,    // 0 closed -> 1 open
    shroudPeel: 0,    // 0 covered -> 1 peeled back

    lockers: [],
    possessedIdx: 3,
    emptyIdx: 0,
    discoveredClues: [],
    foundDanuBadge: false,
    selectedSealIdx: -1,

    // Pointer / Flashlight aim
    beamX: VW * 0.5,
    beamY: VH * 0.48,
    targetBeamX: VW * 0.5,
    targetBeamY: VH * 0.48,
    flashAmt: 0,
    darkBlind: 0,

    // Active inspection scan
    scanAction: null, // { type: 'vital'|'shroud', lockerIdx, elapsed, duration }
    kamperCd: 0,
    kamperMaxCd: 3.8,
    recoilTimer: 0,
    corpseWakeTimer: 0,  // danger timer when staring at waking possessed corpse!
    corpseEyeOpen: false,

    // Locker Banging Threat + KUNCI PAKSA Hold Struggle
    bang: null, // { lockerIdx, stage: 'scrape'|'bang', age, maxAge, lastBangAt }
    nextBangTimer: 11.0,
    bracing: false,
    bracePointerId: null,
    braceProgress: 0,
    braceSoundTimer: 0,
    bracesDone: 0,

    // Atmosphere, drips, flicker & false alarms
    neonLevel: 1.0,
    neonFlickerTimer: 3.0,
    blackoutTimer: 0,
    nextBlackoutTimer: 18.0,
    sinkDripTimer: 3.4,
    dripDropY: -1,
    falseAlarmTimer: 13.0,
    heartbeatTimer: 1.4,
    captionTimer: 0,
    breathPuffs: [],

    // Climax / Jumpscare Choreography
    climaxTimer: 0,
    climaxDuration: 0.35,
    scareArchetype: 'corpse',
    failTitle: 'SHIFT TERHENTI',
    failReason: '',
    failKind: 'generic',
    winEndingId: 'tersegel',

    // Meta-horror tab switch
    lastHiddenAt: 0
  };

  var flashTimer = null;

  // ==================== HELPERS ====================
  function formatShiftClock(mins) {
    var total = Math.floor(clamp(mins, 0, 300));
    var hh = Math.floor(total / 60);
    var mm = total % 60;
    return pad2(hh) + ':' + pad2(mm);
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function setCaption(text, tone, dur) {
    elRoomCaption.textContent = text;
    elRoomCaption.className = 'room-caption' + (tone ? ' ' + tone : '');
    elRoomCaption.hidden = !text;
    state.captionTimer = dur || 6.5;
  }

  function flashScreen(kind, ms) {
    if (flashTimer) {
      clearTimeout(flashTimer);
      flashTimer = null;
    }
    elFlashOverlay.className = 'flash-overlay flash-' + kind;
    flashTimer = setTimeout(function () {
      elFlashOverlay.className = 'flash-overlay';
      flashTimer = null;
    }, ms || 160);
  }

  function updateRealClock() {
    var d = new Date();
    elRealClock.textContent = '00:00 — 05:00 WIB  •  SEKARANG ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function updateStartMemory() {
    var msg = '';
    if (saveData.wins > 0) {
      msg = 'catatan rsud: ' + saveData.casesSolved + ' kasus tersegel (' + saveData.endings.length + '/3 ending). loker 04 masih dingin.';
    } else if (saveData.deaths > 0) {
      msg = saveData.deaths + ' petugas shift malam sebelumnya tidak pernah mengisi absen pukul 05:00.';
    } else {
      var hr = new Date().getHours();
      if (hr >= 22 || hr < 5) {
        msg = 'pukul ' + pad2(hr) + ':' + pad2(new Date().getMinutes()) + ' wib. suara kompresor ruang dingin terdengar jelas malam ini.';
      }
    }
    elReturnMem.textContent = msg;
    elReturnMem.hidden = !msg;

    if (saveData.wins > 0 || saveData.deaths > 0) {
      elStartStats.textContent = 'selesai: ' + saveData.wins + ' • gagal: ' + saveData.deaths + ' • ending: ' + saveData.endings.length + '/3';
    }
  }

  function syncMuteUI() {
    var m = Audio.getMuted();
    icoSoundOn.hidden = m;
    icoSoundOff.hidden = !m;
    btnMute.setAttribute('aria-label', m ? 'Nyalakan Suara' : 'Bisukan Suara');
  }

  function syncModeUI() {
    btnModeToggle.classList.toggle('hard-active', state.hardMode);
    btnModeToggle.setAttribute('aria-pressed', state.hardMode ? 'true' : 'false');
    elModeLabel.textContent = state.hardMode ? 'MALAM JUMAT (HARD)' : 'SHIFT BIASA';
    elModeSub.textContent = state.hardMode ? 'gedoran agresif & suhu labil' : 'ketuk untuk malam jumat';
  }

  // ==================== NEW SHIFT GENERATION ====================
  function generateShift() {
    var cases = shuffle(CASE_POOL).slice(0, 5);
    // Pick 1 empty locker (often Locker 04 or random among 0..5) and 1 possessed occupied locker
    state.emptyIdx = Math.random() < 0.45 ? 3 : Math.floor(Math.random() * 6);
    var occupiedIndices = [];
    for (var i = 0; i < 6; i++) {
      if (i !== state.emptyIdx) occupiedIndices.push(i);
    }
    // Slight weighting toward Locker 04 if it's occupied, otherwise fair random
    var posIdx = occupiedIndices[Math.floor(Math.random() * occupiedIndices.length)];
    if (occupiedIndices.indexOf(3) !== -1 && Math.random() < 0.35) posIdx = 3;
    state.possessedIdx = posIdx;

    var tagAnoms = ['temp_spike', 'temp_freeze', 'blood_tag'];
    var shroudAnoms = ['eyes_open', 'wet_breath'];
    var chosenTag = tagAnoms[Math.floor(Math.random() * tagAnoms.length)];
    var chosenShroud = shroudAnoms[Math.floor(Math.random() * shroudAnoms.length)];
    var chosenArchetype = Math.random() < 0.42 ? 'pocong' : 'corpse';

    state.lockers = [];
    var cPtr = 0;
    for (var idx = 0; idx < 6; idx++) {
      var isEmpty = idx === state.emptyIdx;
      var isPoss = idx === state.possessedIdx;
      if (isEmpty) {
        state.lockers.push({
          idx: idx,
          code: '0' + (idx + 1),
          isEmpty: true,
          isPossessed: false,
          name: 'kosong (tidak terisi)',
          rm: '—',
          age: '—',
          cause: 'loker cadangan',
          tod: '—',
          temp: -4.2,
          archetype: 'corpse',
          tagAnomaly: null,
          shroudAnomaly: null,
          kamperAnomaly: null,
          checkedTag: false,
          checkedShroud: false,
          checkedKamper: false,
          anomaliesFound: []
        });
      } else {
        var c = cases[cPtr++];
        var baseTemp = Number((-4.6 + Math.random() * 1.4).toFixed(1));
        var dispTemp = baseTemp;
        if (isPoss && chosenTag === 'temp_spike') dispTemp = 2.6;
        else if (isPoss && chosenTag === 'temp_freeze') dispTemp = -11.4;

        state.lockers.push({
          idx: idx,
          code: '0' + (idx + 1),
          isEmpty: false,
          isPossessed: isPoss,
          name: c.name,
          rm: c.code,
          age: c.age,
          cause: c.cause,
          tod: (isPoss && chosenTag === 'blood_tag') ? '05:00 wib (belum selesai)' : c.tod,
          temp: dispTemp,
          archetype: isPoss ? chosenArchetype : (idx % 2 === 0 ? 'corpse' : 'pocong'),
          tagAnomaly: isPoss ? chosenTag : null,
          shroudAnomaly: isPoss ? chosenShroud : null,
          kamperAnomaly: isPoss ? 'kamper_recoil' : null,
          checkedTag: false,
          checkedShroud: false,
          checkedKamper: false,
          anomaliesFound: []
        });
      }
    }

    // Clean reset of all timers, held states, overlays, and audio buses
    if (flashTimer) {
      clearTimeout(flashTimer);
      flashTimer = null;
    }
    stopBrace();
    clearEdges();
    elFlashOverlay.className = 'flash-overlay';
    elShell.classList.remove('shake-sm', 'shake-md', 'shake-lg');
    elScanFill.style.width = '0%';
    elBraceBar.style.width = '0%';
    elKamperCd.style.width = '0%';

    state.phase = 'playing';
    state.paused = false;
    state.dossierOpen = false;
    state.dossierTab = 'lockers';
    state.sealOpen = false;
    state.shiftMinutes = 0;
    state.calm = 100;
    state.roomTemp = -4.2;
    state.activeLocker = 0;
    state.viewMode = 'wall';
    state.drawerAnim = 0;
    state.shroudPeel = 0;
    state.discoveredClues = [];
    state.foundDanuBadge = false;
    state.selectedSealIdx = -1;
    state.scanAction = null;
    state.kamperCd = 0;
    state.kamperMaxCd = state.hardMode ? 4.8 : 3.6;
    state.recoilTimer = 0;
    state.corpseWakeTimer = 0;
    state.corpseEyeOpen = false;
    state.bang = null;
    state.nextBangTimer = state.hardMode ? 10.5 : 15.0;
    state.bracing = false;
    state.bracePointerId = null;
    state.braceProgress = 0;
    state.braceSoundTimer = 0;
    state.bracesDone = 0;
    state.neonLevel = 1.0;
    state.neonFlickerTimer = 3.0;
    state.blackoutTimer = 0;
    state.nextBlackoutTimer = state.hardMode ? 14.0 : 20.0;
    state.sinkDripTimer = 3.4;
    state.dripDropY = -1;
    state.falseAlarmTimer = state.hardMode ? 10.0 : 14.5;
    state.heartbeatTimer = 1.4;
    state.captionTimer = 0;
    state.climaxTimer = 0;
    state.failKind = 'generic';
    state.lastHiddenAt = 0;
    state.breathPuffs = [];
    state.flashAmt = 0;
    state.darkBlind = 0;

    // Reset dossier tab UI cleanly
    for (var dtb = 0; dtb < cpTabs.length; dtb++) {
      cpTabs[dtb].classList.toggle('active', cpTabs[dtb].getAttribute('data-dtab') === 'lockers');
    }
    elPanelLockers.hidden = false;
    elPanelHand.hidden = true;
    elHandoverDot.hidden = true;

    // Show gameplay UI, hide veils/modals
    elScreenStart.hidden = true;
    elScreenOver.hidden = true;
    elScreenWin.hidden = true;
    elModalDossier.hidden = true;
    elModalSeal.hidden = true;
    elModalPause.hidden = true;
    elOverlayMeta.hidden = true;
    elHudTop.hidden = false;
    elMorgueDeck.hidden = false;
    elScanWrap.hidden = true;
    elThreatStrip.hidden = true;
    elInspectStrip.hidden = true;
    btnGyroCenter.hidden = !(gyroSensor && gyroSensor.isEnabled());
    elMicDot.hidden = !(micSensor && micSensor.isEnabled());

    aimBeamAtLocker(0);
    refreshUI();
    setCaption('shift 00:00 dimulai. satu dari enam loker ini belum benar-benar dingin.', null, 7.0);
    document.title = '00:00 — Kamar Jenazah';

    Audio.unlock();
    Audio.resetForNewShift();
    Audio.setDreadLevel(0.08);
    Audio.playSteelTap();
  }

  function aimBeamAtLocker(idx) {
    var r = LOCKER_RECTS[idx] || LOCKER_RECTS[0];
    state.targetBeamX = r.x + r.w * 0.5;
    state.targetBeamY = r.y + r.h * 0.5;
  }

  // ==================== UI SYNC ====================
  function clearEdges() {
    elEdgeLeft.className = 'edge-cue edge-left';
    elEdgeRight.className = 'edge-cue edge-right';
    elEdgeTop.className = 'edge-cue edge-top';
  }

  function refreshUI() {
    if (state.phase !== 'playing') return;
    var lk = state.lockers[state.activeLocker];
    if (!lk) return;

    elHudClock.textContent = formatShiftClock(state.shiftMinutes);
    elHudZone.textContent = (state.viewMode === 'inspect' ? 'MEJA ' : 'LOKER ') + lk.code;

    // Digital room thermostat display
    var tVal = state.roomTemp.toFixed(1) + '°C';
    elHudTemp.textContent = tVal;
    elHudTemp.className = 'hud-temp' +
      (state.roomTemp > -1.0 ? ' hot' : state.roomTemp < -8.0 ? ' freeze' : '');

    var calmPct = Math.max(0, Math.round(state.calm));
    elHudCalm.textContent = calmPct + '%';
    elHudCalm.className = 'hud-calm' + (calmPct <= 35 ? ' low' : '');

    var clueN = state.discoveredClues.length;
    elHudClues.textContent = clueN + '/3';
    btnDossier.classList.toggle('has-clues', clueN > 0);

    // 6 Locker Plates
    for (var i = 0; i < 6; i++) {
      var item = state.lockers[i];
      var tab = lockerTabs[i];
      var pipEl = $('lpip-' + i);
      var isBanging = state.bang && state.bang.lockerIdx === i;
      tab.classList.toggle('active', i === state.activeLocker);
      tab.classList.toggle('has-anomaly', item.anomaliesFound.length > 0);
      tab.classList.toggle('banging', !!isBanging);

      if (item.isEmpty && item.checkedTag) {
        pipEl.textContent = state.foundDanuBadge ? 'id!' : 'kos';
      } else {
        var p1 = item.checkedTag ? (item.tagAnomaly ? '!' : 'v') : '.';
        var p2 = item.checkedShroud ? (item.shroudAnomaly ? '!' : 'v') : '.';
        var p3 = item.checkedKamper ? (item.kamperAnomaly ? '!' : 'v') : '.';
        pipEl.textContent = isBanging ? '!!!' : (p1 + p2 + p3);
      }
    }

    // Open vs Wall View controls
    var isOpen = state.viewMode === 'inspect';
    var busy = !!state.scanAction;

    elInspectStrip.hidden = !isOpen;
    if (isOpen) {
      elInspectCode.textContent = 'LOKER ' + lk.code;
      elInspectName.textContent = lk.isEmpty
        ? 'laci kosong (cadangan)'
        : (lk.checkedTag ? lk.name + ' (' + lk.rm + ')' : 'label belum diperiksa');
      var waking = state.corpseEyeOpen && lk.isPossessed;
      elInspectStat.textContent = waking
        ? (state.shroudPeel > 0.35 ? 'MATA BERGERAK' : 'KAFAN MENGEJANG')
        : (lk.checkedShroud ? 'KAFAN TERSINGKAP' : 'TERBUKA');
      elInspectStat.className = 'inspect-status' + (waking ? ' alert' : '');
    }

    // Button 1: Open / Close Locker
    icoDrawerOpen.hidden = isOpen;
    icoDrawerClose.hidden = !isOpen;
    lblDrawerMain.textContent = isOpen ? 'TUTUP LOKER' : 'BUKA LOKER';
    var wakingUrgent = isOpen && state.corpseEyeOpen && lk.isPossessed;
    lblDrawerSub.textContent = wakingUrgent
      ? 'tutup sekarang!'
      : (isOpen ? 'dorong laci ' + lk.code : 'tarik laci ' + lk.code);
    btnToggleDraw.classList.toggle('urgent-close', wakingUrgent);
    btnToggleDraw.disabled = busy;

    // Context Buttons 2 & 3
    btnInspectVit.hidden = !isOpen;
    btnKamper.hidden = !isOpen;
    btnBraceLock.hidden = isOpen;
    btnSeal.hidden = isOpen;

    if (isOpen) {
      // Inspect Vital / Peel Shroud
      btnInspectVit.disabled = busy;
      if (lk.isEmpty) {
        lblVitalMain.textContent = 'CEK LACI';
        lblVitalSub.textContent = lk.checkedTag ? 'sudah dicek' : 'periksa sudut';
        btnInspectVit.className = 'tac-btn tac-cold' + (lk.checkedTag ? ' done-ok' : '');
      } else if (!lk.checkedTag) {
        lblVitalMain.textContent = 'CEK LABEL';
        lblVitalSub.textContent = 'suhu & tanda';
        btnInspectVit.className = 'tac-btn tac-cold';
      } else {
        lblVitalMain.textContent = state.shroudPeel > 0.5 ? 'TUTUP KAFAN' : 'SINGKAP KAFAN';
        lblVitalSub.textContent = lk.checkedShroud
          ? (lk.shroudAnomaly ? 'anomali!' : 'wajah tenang')
          : 'periksa wajah';
        btnInspectVit.className = 'tac-btn tac-cold' +
          (lk.checkedShroud ? (lk.shroudAnomaly ? ' done-anomaly' : ' done-ok') : '');
      }

      // Uji Kamper
      btnKamper.disabled = busy || state.kamperCd > 0 || lk.isEmpty;
      lblKamperMain.textContent = 'UJI KAMPER';
      if (state.kamperCd > 0) {
        lblKamperSub.textContent = state.kamperCd.toFixed(1) + 'd';
        elKamperCd.style.width = clamp((state.kamperCd / state.kamperMaxCd) * 100, 0, 100) + '%';
      } else {
        elKamperCd.style.width = '0%';
        lblKamperSub.textContent = lk.isEmpty
          ? 'laci kosong'
          : (lk.checkedKamper ? (lk.kamperAnomaly ? 'mengejang!' : 'tenang') : 'air melati');
      }
      btnKamper.className = 'tac-btn tac-herb' + (lk.checkedKamper && lk.kamperAnomaly ? ' done-anomaly' : '');
    } else {
      // Wall View: KUNCI PAKSA (Hold) + SEGEL
      var bangHere = state.bang && state.bang.lockerIdx === state.activeLocker;
      var bangOther = state.bang && state.bang.lockerIdx !== state.activeLocker;
      btnBraceLock.disabled = false;
      btnBraceLock.className = 'tac-btn tac-brace' +
        (bangHere ? ' urgent' : '') + (state.bracing ? ' held' : '');
      lblBraceMain.textContent = state.bracing ? 'MENAHAN...' : 'KUNCI PAKSA';
      lblBraceSub.textContent = bangHere
        ? 'tahan grendel!'
        : (bangOther ? 'ke loker 0' + (state.bang.lockerIdx + 1) : 'dengar / tahan');
      elBraceBar.style.width = Math.round(state.braceProgress * 100) + '%';

      // Seal Button
      var readySeal = clueN >= 2;
      btnSeal.className = 'tac-btn tac-seal' + (readySeal ? '' : ' locked');
      lblSealMain.textContent = 'SEGEL';
      lblSealSub.textContent = readySeal ? (clueN + '/3 siap') : ('butuh ' + (2 - clueN) + ' bukti');
    }

    // Threat Strip & Directional Edge Cues
    clearEdges();
    if (state.bang) {
      var bCode = '0' + (state.bang.lockerIdx + 1);
      var bPan = LOCKER_RECTS[state.bang.lockerIdx].pan;
      elThreatStrip.hidden = false;
      elThreatText.textContent = state.bang.stage === 'scrape'
        ? 'suara kuku menggaruk dari dalam loker ' + bCode
        : 'loker ' + bCode + ' digedor keras — pilih & tahan kunci paksa';
      if (bPan < -0.2) elEdgeLeft.classList.add('active');
      else if (bPan > 0.2) elEdgeRight.classList.add('active');
      else elEdgeTop.classList.add('active');
    } else if (state.viewMode === 'inspect' && state.corpseEyeOpen && lk.isPossessed) {
      elThreatStrip.hidden = false;
      elThreatText.textContent = state.shroudPeel > 0.35
        ? 'matanya terbuka. segera tutup loker ' + lk.code + '.'
        : 'kain kafan mengejang keras! segera tutup loker ' + lk.code + '.';
      elEdgeTop.classList.add('active');
    } else {
      elThreatStrip.hidden = true;
    }

    if (state.dossierOpen) renderDossier();
  }

  // ==================== LOCKER INTERACTIONS ====================
  function selectLocker(idx) {
    if (state.phase !== 'playing' || state.paused || state.scanAction) return;
    if (idx < 0 || idx > 5) return;
    if (state.viewMode === 'inspect' && idx !== state.activeLocker) {
      closeDrawer(true);
    }
    state.activeLocker = idx;
    state.braceProgress = 0;
    aimBeamAtLocker(idx);
    Audio.playSteelTap();
    refreshUI();
  }

  function openDrawer() {
    if (state.phase !== 'playing' || state.paused || state.scanAction) return;
    var lk = state.lockers[state.activeLocker];
    // Opening a locker that is actively banging is lethal!
    if (state.bang && state.bang.lockerIdx === state.activeLocker && state.bang.stage === 'bang') {
      Audio.playDrawerSlide(true, LOCKER_RECTS[state.activeLocker].pan);
      triggerDreadJump(
        'LOKER ' + lk.code + ' TERBUKA PAKSA',
        'kamu menarik laci ' + lk.code + ' saat sesuatu sedang menggedor dari dalam.',
        lk.archetype,
        'open_bang'
      );
      return;
    }

    // Resolve scraping state cleanly if player opens the scraping locker before banging begins
    var caughtScraping = state.bang && state.bang.lockerIdx === state.activeLocker && state.bang.stage === 'scrape';
    if (caughtScraping) {
      state.bang = null;
      state.nextBangTimer = (state.hardMode ? 11.0 : 15.5) + Math.random() * 5;
    }

    state.viewMode = 'inspect';
    state.drawerAnim = 0.05;
    state.shroudPeel = lk.checkedShroud ? 0.15 : 0;
    state.corpseWakeTimer = 0;
    state.corpseEyeOpen = false;
    state.targetBeamX = VW * 0.5;
    state.targetBeamY = VH * 0.44;
    Audio.playDrawerSlide(true, LOCKER_RECTS[state.activeLocker].pan);

    if (caughtScraping && lk.isPossessed) {
      state.corpseEyeOpen = true;
      state.corpseWakeTimer = 0.01;
      state.recoilTimer = 1.1;
      Audio.playWetInhale(0);
      Audio.vibrate([35, 25, 65], elShell, 'sm');
      setCaption('kamu menarik loker ' + lk.code + ' saat kuku menggaruk — kain kafannya bergerak! segera tutup loker.', 'anomaly', 6.0);
    } else if (caughtScraping) {
      setCaption('laci ' + lk.code + ' ditarik cepat. tidak ada apa-apa selain embun dingin. suara garukan tadi berpindah.', null, 5.5);
    } else if (lk.isEmpty) {
      setCaption('laci ' + lk.code + ' terasa ringan. hanya bunga es tipis di atas baja.', null, 5.5);
    } else {
      setCaption('laci ' + lk.code + ' ditarik keluar. bau formalin dan dingin menusuk.', null, 5.5);
    }
    refreshUI();
  }

  function closeDrawer(silent) {
    if (state.viewMode !== 'inspect') return;
    var lk = state.lockers[state.activeLocker];
    state.viewMode = 'wall';
    state.shroudPeel = 0;
    state.corpseWakeTimer = 0;
    state.corpseEyeOpen = false;
    state.scanAction = null;
    elScanWrap.hidden = true;
    aimBeamAtLocker(state.activeLocker);
    if (!silent) {
      Audio.playDrawerSlide(false, LOCKER_RECTS[state.activeLocker].pan);
      setCaption('laci ' + lk.code + ' didorong kembali ke dinding pendingin.', null, 4.0);
    }
    refreshUI();
  }

  function recordAnomaly(lk, anomId) {
    if (lk.anomaliesFound.indexOf(anomId) === -1) lk.anomaliesFound.push(anomId);
    if (state.discoveredClues.indexOf(anomId) === -1) state.discoveredClues.push(anomId);
  }

  function startVitalOrShroud() {
    if (state.phase !== 'playing' || state.paused || state.scanAction || state.viewMode !== 'inspect') return;
    var lk = state.lockers[state.activeLocker];

    // If shroud already peeled, toggle cover back cleanly
    if (!lk.isEmpty && lk.checkedTag && state.shroudPeel > 0.5) {
      state.shroudPeel = 0;
      state.corpseEyeOpen = false;
      state.corpseWakeTimer = 0;
      Audio.playClothPeel();
      setCaption('kain kafan dirapikan kembali menutupi wajahnya.', null, 4.0);
      refreshUI();
      return;
    }

    var type = (lk.isEmpty || !lk.checkedTag) ? 'vital' : 'shroud';
    state.scanAction = {
      type: type,
      lockerIdx: state.activeLocker,
      elapsed: 0,
      duration: type === 'vital' ? 0.78 : 0.95
    };
    elScanWrap.hidden = false;
    elScanLabel.textContent = lk.isEmpty
      ? 'memeriksa sudut laci kosong...'
      : (type === 'vital' ? 'memindai suhu & membaca label kaki...' : 'menyingkap kain kafan bagian wajah...');
    elScanFill.style.width = '0%';
    if (type === 'vital') Audio.playGloveSnap();
    else Audio.playClothPeel();
    refreshUI();
  }

  function finishScan(act) {
    var lk = state.lockers[act.lockerIdx];
    elScanWrap.hidden = true;
    state.scanAction = null;

    if (lk.isEmpty) {
      lk.checkedTag = true;
      if (!state.foundDanuBadge) {
        state.foundDanuBadge = true;
        elHandoverDot.hidden = false;
        Audio.playPelogChime(true, 0);
        setCaption('di sudut belakang laci ' + lk.code + ' ada kartu tanda pengenal milik pak danu. masih basah.', 'anomaly', 7.5);
      } else {
        Audio.playSteelTap();
        setCaption('laci ' + lk.code + ' kosong. hanya bekas goresan halus di bagian dalam pintu.', null, 5.0);
      }
      refreshUI();
      return;
    }

    if (act.type === 'vital') {
      lk.checkedTag = true;
      if (lk.tagAnomaly) {
        recordAnomaly(lk, lk.tagAnomaly);
        Audio.playThermometerClick(true);
        Audio.playPelogChime(true, 0);
        if (proAudio) proAudio.playVocalHorror('whisper_close', Math.random() < 0.5 ? -0.9 : 0.9, 0.1, 0.7, 0.82);
        Audio.vibrate([35, 25, 70], elShell, 'sm');
        flashScreen(lk.tagAnomaly === 'blood_tag' ? 'red' : 'cold', 200);
        state.roomTemp = lk.temp;
        if (lk.tagAnomaly === 'temp_spike') {
          setCaption('suhu naik ke +2.6°c. kaca termometer langsung berembun seperti terkena napas.', 'anomaly', 7.0);
        } else if (lk.tagAnomaly === 'temp_freeze') {
          setCaption('termometer anjlok ke -11.4°c. bunga es merambat cepat keluar dari lipatan kafan.', 'anomaly', 7.0);
        } else {
          setCaption('label kaki ' + lk.name + ' basah darah. jam wafat tercetak "05:00 wib (belum selesai)".', 'anomaly', 7.0);
        }
      } else {
        Audio.playThermometerClick(false);
        setCaption('loker ' + lk.code + ': ' + lk.name + ', ' + lk.temp.toFixed(1) + '°c, wafat ' + lk.tod + '. normal.', null, 5.5);
      }
    } else if (act.type === 'shroud') {
      lk.checkedShroud = true;
      state.shroudPeel = 1.0;
      if (lk.shroudAnomaly) {
        recordAnomaly(lk, lk.shroudAnomaly);
        state.corpseEyeOpen = true;
        state.corpseWakeTimer = 0.01;
        state.calm = Math.max(8, state.calm - 10);
        Audio.playWetInhale(0);
        if (proAudio) proAudio.playVocalHorror('guttural_groan', 0, -0.1, -0.25, 0.92);
        Audio.vibrate([45, 30, 85], elShell, 'md');
        flashScreen('red', 180);
        if (lk.shroudAnomaly === 'eyes_open') {
          setCaption('kelopak matanya terbuka pelan dan menatap lurus ke senter. segera tutup loker.', 'anomaly', 7.0);
        } else {
          setCaption('terdengar tarikan napas basah dari tenggorokannya. uap dingin keluar dari mulutnya.', 'anomaly', 7.0);
        }
      } else {
        Audio.playClothPeel();
        setCaption('wajah ' + lk.name + ' pucat dan diam. tidak ada tanda napas.', null, 5.0);
      }
    }
    refreshUI();
  }

  function useKamper() {
    if (state.phase !== 'playing' || state.paused || state.scanAction || state.kamperCd > 0 || state.viewMode !== 'inspect') return;
    var lk = state.lockers[state.activeLocker];
    if (lk.isEmpty) return;

    var wasChecked = lk.checkedKamper;
    state.kamperCd = state.kamperMaxCd;
    lk.checkedKamper = true;

    if (lk.kamperAnomaly) {
      recordAnomaly(lk, lk.kamperAnomaly);
      state.recoilTimer = 1.65;
      state.corpseEyeOpen = true;
      state.corpseWakeTimer = Math.max(state.corpseWakeTimer, 0.5);
      Audio.playKamperSprinkle(false);
      Audio.playWetInhale(0);
      Audio.playPelogChime(true, 0);
      if (proAudio) proAudio.playVocalHorror('guttural_groan', 0, -0.12, -0.22, 0.95);
      Audio.vibrate([45, 25, 95], elShell, 'md');
      flashScreen('red', 200);
      setCaption('saat terkena air kamper dan melati, kain kafan mengejang keras disertai desis parau. segera tutup loker.', 'anomaly', 7.0);
    } else {
      if (!wasChecked) state.calm = Math.min(100, state.calm + 4);
      Audio.playKamperSprinkle(false);
      setCaption(
        wasChecked
          ? 'aroma kamper masih tersisa di kain kafan. jenazah tetap diam.'
          : 'aroma kamper dan melati menyebar tenang. tidak ada reaksi dari jenazah.',
        'calm',
        5.0
      );
    }
    refreshUI();
  }

  // ==================== KUNCI PAKSA (HOLD WITH setPointerCapture) ====================
  function startBrace(ev) {
    if (state.phase !== 'playing' || state.paused || state.viewMode !== 'wall') return;
    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
    Audio.unlock();
    if (ev && ev.pointerId !== undefined && btnBraceLock.setPointerCapture) {
      try { btnBraceLock.setPointerCapture(ev.pointerId); } catch (e) {}
      state.bracePointerId = ev.pointerId;
    }
    if (state.bracing) return;
    state.bracing = true;
    state.braceSoundTimer = 0;

    var bangHere = state.bang && state.bang.lockerIdx === state.activeLocker;
    if (bangHere) {
      Audio.playBraceStrain(LOCKER_RECTS[state.activeLocker].pan);
      setCaption('tahan terus grendel loker 0' + (state.activeLocker + 1) + ' sampai terkunci penuh...', 'anomaly', 3.0);
    } else {
      // Listening closely to steel door!
      Audio.playSteelTap();
      var lk = state.lockers[state.activeLocker];
      if (lk.isPossessed && Math.random() < 0.72) {
        Audio.playWetInhale(LOCKER_RECTS[state.activeLocker].pan);
        setCaption('menempelkan telinga ke baja loker ' + lk.code + '... terdengar napas sangat pelan di balik pintu.', 'anomaly', 5.0);
      } else {
        setCaption('loker ' + lk.code + ' terasa dingin dan sunyi di balik pintu baja.', null, 3.8);
      }
    }
    refreshUI();
  }

  function stopBrace() {
    if (!state.bracing) return;
    if (state.bracePointerId !== null && btnBraceLock.releasePointerCapture) {
      try { btnBraceLock.releasePointerCapture(state.bracePointerId); } catch (e) {}
    }
    state.bracing = false;
    state.bracePointerId = null;
    refreshUI();
  }

  // ==================== CLIPBOARD DOSSIER & SEAL MODALS ====================
  function renderDossier() {
    var clueN = state.discoveredClues.length;
    elClipCount.textContent = clueN + ' / 3';
    elClipHint.textContent = clueN >= 2 ? 'siap disegel' : 'kumpulkan min. 2 bukti';

    var html = '';
    for (var i = 0; i < 6; i++) {
      var lk = state.lockers[i];
      var susp = lk.anomaliesFound.length > 0;
      html += '<div class="dos-card' + (susp ? ' suspect' : '') + '">';
      html += '<div class="dos-head">';
      html += '<span>LOKER ' + lk.code + ' — ' + (lk.isEmpty ? 'KOSONG' : (lk.checkedTag ? lk.name : '[belum dicek]')) + '</span>';
      html += '<button type="button" class="dos-jump" data-jump="' + i + '">pilih</button>';
      html += '</div>';

      if (!lk.isEmpty && lk.checkedTag) {
        html += '<div class="dos-meta">' + lk.rm + ' • usia ' + lk.age + ' • ' + lk.cause + ' • wafat ' + lk.tod + '</div>';
      }

      html += '<ul class="dos-lines">';
      if (lk.isEmpty) {
        html += '<li class="' + (lk.checkedTag ? (state.foundDanuBadge ? 'anom' : 'ok') : 'pend') + '">' +
          (lk.checkedTag ? (state.foundDanuBadge ? 'ditemukan kartu pengenal pak danu yang basah di sudut dalam.' : 'laci kosong sesuai arsip.') : 'belum diperiksa.') +
          '</li>';
      } else {
        html += '<li class="' + (!lk.checkedTag ? 'pend' : lk.tagAnomaly ? 'anom' : 'ok') + '">' +
          (!lk.checkedTag ? 'label & suhu: belum dicek' : (lk.tagAnomaly ? ANOMALY_DEFS[lk.tagAnomaly].clipText : 'suhu ' + lk.temp.toFixed(1) + '°c, label sesuai')) +
          '</li>';
        html += '<li class="' + (!lk.checkedShroud ? 'pend' : lk.shroudAnomaly ? 'anom' : 'ok') + '">' +
          (!lk.checkedShroud ? 'kain kafan: belum disingkap' : (lk.shroudAnomaly ? ANOMALY_DEFS[lk.shroudAnomaly].clipText : 'wajah tenang, tidak bernapas')) +
          '</li>';
        html += '<li class="' + (!lk.checkedKamper ? 'pend' : lk.kamperAnomaly ? 'anom' : 'ok') + '">' +
          (!lk.checkedKamper ? 'uji kamper: belum diuji' : (lk.kamperAnomaly ? ANOMALY_DEFS[lk.kamperAnomaly].clipText : 'tidak ada reaksi')) +
          '</li>';
      }
      html += '</ul></div>';
    }
    elDossierList.innerHTML = html;

    var jumps = elDossierList.querySelectorAll('[data-jump]');
    for (var j = 0; j < jumps.length; j++) {
      jumps[j].addEventListener('click', function () {
        var target = parseInt(this.getAttribute('data-jump'), 10);
        closeDossier();
        selectLocker(target);
      });
    }

    // Handover Log Notes
    var hHtml = '';
    for (var k = 0; k < HANDOVER_LOGS.length; k++) {
      var entry = HANDOVER_LOGS[k];
      if (state.shiftMinutes >= entry.time) {
        hHtml += '<li' + (entry.red ? ' class="red-ink"' : '') + '>' + entry.text + '</li>';
      }
    }
    if (state.foundDanuBadge) {
      hHtml += '<li class="red-ink">catatan di balik kartu pengenal pak danu (ditemukan di loker 0' + (state.emptyIdx + 1) + '): "aku tidak pulang. aku ditarik masuk waktu mengunci loker yang salah. segel yang suhu dan matanya berubah sebelum 05:00."</li>';
    }
    elHandoverList.innerHTML = hHtml;

    elDosSmudge.hidden = !state.bang;
  }

  function openDossier() {
    if (state.phase !== 'playing' || state.paused) return;
    state.dossierOpen = true;
    renderDossier();
    elModalDossier.hidden = false;
    Audio.playPaperFlip();
  }

  function closeDossier() {
    state.dossierOpen = false;
    elModalDossier.hidden = true;
  }

  function openSealModal() {
    if (state.phase !== 'playing' || state.paused) return;
    if (state.discoveredClues.length < 2) {
      setCaption('belum cukup bukti. kumpulkan minimal dua bukti anomali sebelum menyegel loker.', null, 5.0);
      Audio.playSteelTap();
      return;
    }
    state.sealOpen = true;
    var bestIdx = -1;
    var bestAnom = -1;
    for (var i = 0; i < 6; i++) {
      if (!state.lockers[i].isEmpty && state.lockers[i].anomaliesFound.length > bestAnom) {
        bestAnom = state.lockers[i].anomaliesFound.length;
        bestIdx = i;
      }
    }
    state.selectedSealIdx = bestIdx;
    renderSealOptions();
    elModalSeal.hidden = false;
    Audio.playPelogChime(false, 0);
  }

  function renderSealOptions() {
    var html = '';
    for (var i = 0; i < 6; i++) {
      var lk = state.lockers[i];
      if (lk.isEmpty) continue;
      var cnt = lk.anomaliesFound.length;
      var sel = i === state.selectedSealIdx;
      html += '<button type="button" class="seal-opt' + (sel ? ' selected' : '') + '" data-seal="' + i + '">';
      html += '<div class="seal-opt-info">';
      html += '<strong>LOKER ' + lk.code + ' — ' + (lk.checkedTag ? lk.name : 'belum dicek') + '</strong>';
      html += '<span>' + (cnt > 0 ? cnt + ' bukti anomali tercatat' : 'belum ada anomali') + '</span>';
      html += '</div>';
      html += '<span class="seal-opt-badge' + (cnt > 0 ? ' hot' : '') + '">' + cnt + ' BUKTI</span>';
      html += '</button>';
    }
    elSealOptions.innerHTML = html;
    btnConfirmSeal.disabled = state.selectedSealIdx < 0;

    var opts = elSealOptions.querySelectorAll('[data-seal]');
    for (var k = 0; k < opts.length; k++) {
      opts[k].addEventListener('click', function () {
        state.selectedSealIdx = parseInt(this.getAttribute('data-seal'), 10);
        Audio.playSteelTap();
        renderSealOptions();
      });
    }
  }

  function closeSealModal() {
    state.sealOpen = false;
    elModalSeal.hidden = true;
  }

  function confirmSeal() {
    if (state.selectedSealIdx < 0 || state.phase !== 'playing') return;
    var chosen = state.selectedSealIdx;
    closeSealModal();
    closeDossier();
    state.bang = null;
    clearEdges();
    elThreatStrip.hidden = true;

    if (chosen === state.possessedIdx) {
      var endingId = (state.foundDanuBadge && state.discoveredClues.length >= 3) ? 'arsip_04' : 'tersegel';
      startVictoryClimax(endingId);
    } else {
      var trueLk = state.lockers[state.possessedIdx];
      var chosenLk = state.lockers[chosen];
      triggerDreadJump(
        'SALAH SEGEL LOKER',
        'kamu menyegel loker ' + chosenLk.code + ' yang tenang. di belakangmu, pintu loker ' + trueLk.code + ' terbuka sendiri.',
        trueLk.archetype,
        'wrong_seal'
      );
    }
  }

  // ==================== DREAD-BEAT (0.35s) + 3-FRAME LUNGING JUMPSCARE ====================
  function triggerDreadJump(title, reason, archetype, failKind) {
    if (state.phase === 'climax_dread' || state.phase === 'climax_scare' || state.phase === 'gameover') return;
    closeDossier();
    closeSealModal();
    stopBrace();
    elHudTop.hidden = true;
    elMorgueDeck.hidden = true;
    elInspectStrip.hidden = true;
    elThreatStrip.hidden = true;
    elScanWrap.hidden = true;
    elRoomCaption.hidden = true;
    btnGyroCenter.hidden = true;
    elOverlayMeta.hidden = true;
    elModalPause.hidden = true;
    clearEdges();

    // Camera-snap flashlight straight onto the threat focal point during dread-beat!
    if (state.viewMode === 'inspect') {
      state.beamX = state.targetBeamX = VW * 0.5;
      state.beamY = state.targetBeamY = 136;
    } else {
      var snapIdx = state.bang ? state.bang.lockerIdx : state.possessedIdx;
      var sr = LOCKER_RECTS[snapIdx] || LOCKER_RECTS[0];
      state.beamX = state.targetBeamX = sr.x + sr.w * 0.5;
      state.beamY = state.targetBeamY = sr.y + sr.h * 0.5;
    }

    state.phase = 'climax_dread';
    state.climaxTimer = 0;
    state.climaxDuration = 0.36; // Exact 0.35s vacuum dread-beat!
    state.scareArchetype = archetype || 'corpse';
    state.failTitle = title;
    state.failReason = reason;
    state.failKind = failKind || 'generic';

    Audio.triggerDreadBeat(0.36);
    document.title = 'ia bangun.';
  }

  function startVictoryClimax(endingId) {
    closeDossier();
    closeSealModal();
    stopBrace();
    elInspectStrip.hidden = true;
    elThreatStrip.hidden = true;
    elScanWrap.hidden = true;
    btnGyroCenter.hidden = true;
    elOverlayMeta.hidden = true;
    elModalPause.hidden = true;
    clearEdges();

    state.phase = 'climax_win';
    state.climaxTimer = 0;
    state.climaxDuration = 2.6;
    state.winEndingId = endingId;
    state.viewMode = 'wall';
    state.activeLocker = state.possessedIdx;
    aimBeamAtLocker(state.possessedIdx);

    Audio.playLatchLock(0);
    Audio.playDawnChord();
    Audio.vibrate([45, 35, 95], elShell, 'sm');
    flashScreen('gold', 340);
    setCaption(
      endingId === 'subuh_sunyi'
        ? 'adzan subuh terdengar samar dari luar rumah sakit. ruang dingin perlahan tenang.'
        : 'grendel loker 0' + (state.possessedIdx + 1) + ' terkunci rapat. suara dari dalam berhenti selamanya.',
      'calm',
      4.0
    );
    document.title = '05:00 — Subuh';
  }

  function showGameOverScreen() {
    state.phase = 'gameover';
    saveData.deaths++;
    persistSave(saveData);
    Audio.setDreadLevel(0.15);

    var trueLk = state.lockers[state.possessedIdx];
    var tipMap = {
      open_bang: 'catatan jaga: jangan pernah membuka loker yang sedang digedor. pilih nomor lokernya lalu tahan kunci paksa.',
      bang_breach: 'catatan jaga: begitu terdengar garukan kuku atau gedoran, segera pindah ke loker tersebut dan tahan kunci paksa sampai penuh.',
      stare: 'catatan jaga: saat mata jenazah bergerak atau kain kafan mengejang, langsung tekan tutup loker sebelum ia bangun.',
      wrong_seal: 'catatan jaga: cocokkan minimal 2 bukti anomali (suhu/label, kafan, kamper) di loker yang sama sebelum menyegel.',
      calm: 'catatan jaga: hentikan gedoran loker secepatnya dan gunakan uji kamper pada jenazah normal untuk menjaga napas tetap tenang.'
    };

    elOverKicker.textContent = formatShiftClock(state.shiftMinutes) + ' WIB — RSUD MELATI';
    elOverTitle.textContent = state.failTitle;
    elOverReason.textContent = state.failReason;
    elOverTruth.innerHTML =
      '<div><strong>JENAZAH BERISI:</strong> LOKER ' + trueLk.code + ' — ' + trueLk.name + ' (' + trueLk.rm + ')</div>' +
      '<div><strong>BUKTI TERKUMPUL:</strong> ' + state.discoveredClues.length + ' / 3 anomali</div>' +
      '<div><strong>LOKER DIGEDOR DITAHAN:</strong> ' + state.bracesDone + 'x</div>';
    elOverTip.textContent = tipMap[state.failKind] || tipMap.bang_breach;
    elOverStats.textContent = 'shift tuntas: ' + saveData.wins + ' • gagal: ' + saveData.deaths;

    elScreenOver.hidden = false;
    updateStartMemory();
  }

  function showVictoryScreen() {
    state.phase = 'victory';
    saveData.wins++;
    if (state.winEndingId !== 'subuh_sunyi') saveData.casesSolved++;
    if (state.hardMode) saveData.hardWins++;
    if (saveData.endings.indexOf(state.winEndingId) === -1) {
      saveData.endings.push(state.winEndingId);
    }
    persistSave(saveData);
    Audio.setDreadLevel(0.05);

    var trueLk = state.lockers[state.possessedIdx];
    var titleMap = {
      tersegel: 'LOKER TERSEGEL',
      arsip_04: 'ARSIP PAK DANU',
      subuh_sunyi: 'SUBUH YANG SUNYI'
    };
    var descMap = {
      tersegel: 'loker ' + trueLk.code + ' berhasil disegel sebelum pukul 05:00. saat petugas shift pagi masuk, termometer kembali stabil di -4.2°c.',
      arsip_04: 'kartu pengenal pak danu kau serahkan bersama berkas loker ' + trueLk.code + '. ruang pendingin akhirnya dikosongkan pagi itu.',
      subuh_sunyi: 'kamu bertahan menahan pintu baja hingga adzan subuh berkumandang. saat petugas pagi membuka loker ' + trueLk.code + ', laci di dalamnya kosong dan basah.'
    };

    var kickerMap = {
      tersegel: formatShiftClock(state.shiftMinutes) + ' WIB — LOKER TERKUNCI',
      arsip_04: formatShiftClock(state.shiftMinutes) + ' WIB — ARSIP RSUD MELATI',
      subuh_sunyi: '05:00 WIB — ADZAN SUBUH'
    };
    elWinKicker.textContent = kickerMap[state.winEndingId] || (formatShiftClock(state.shiftMinutes) + ' WIB — RSUD MELATI');
    elWinTitle.textContent = titleMap[state.winEndingId] || 'SHIFT SELESAI';
    elWinDesc.textContent = descMap[state.winEndingId] || descMap.tersegel;

    elWinReport.innerHTML =
      '<div><strong>KASUS:</strong> LOKER ' + trueLk.code + ' — ' + trueLk.name + '</div>' +
      '<div><strong>BUKTI ANOMALI:</strong> ' + state.discoveredClues.length + ' / 3 • <strong>KETENANGAN:</strong> ' + Math.round(state.calm) + '%</div>' +
      '<div><strong>MODE:</strong> ' + (state.hardMode ? 'malam jumat (hard)' : 'shift biasa') + ' • <strong>KUNCI PAKSA:</strong> ' + state.bracesDone + 'x</div>';

    var endDefs = [
      { id: 'tersegel', lbl: 'TERSEGEL' },
      { id: 'arsip_04', lbl: 'ARSIP 04' },
      { id: 'subuh_sunyi', lbl: 'SUBUH SUNYI' }
    ];
    var eHtml = '';
    for (var i = 0; i < endDefs.length; i++) {
      var got = saveData.endings.indexOf(endDefs[i].id) !== -1;
      eHtml += '<span class="ending-chip' + (got ? ' got' : '') + '">' + (got ? '+ ' : '- ') + endDefs[i].lbl + '</span>';
    }
    elWinEndings.innerHTML = eHtml;
    elWinStats.textContent = 'shift selesai: ' + saveData.wins + ' • ending: ' + saveData.endings.length + '/3';

    elHudTop.hidden = true;
    elMorgueDeck.hidden = true;
    elRoomCaption.hidden = true;
    elScreenWin.hidden = false;
    updateStartMemory();
  }

  // ==================== UPDATE LOOP (dt <= 0.05) ====================
  function update(dt) {
    state.time += dt;

    // Gentle idle living mortuary animation on start screen
    if (state.phase === 'start') {
      state.beamX = VW * 0.5 + Math.sin(state.time * 0.45) * 34;
      state.beamY = VH * 0.44 + Math.cos(state.time * 0.35) * 22;
      state.neonFlickerTimer -= dt;
      if (state.neonFlickerTimer <= 0) {
        state.neonFlickerTimer = 2.6 + Math.random() * 4.2;
        state.neonLevel = 0.55 + Math.random() * 0.3;
      } else {
        state.neonLevel = lerp(state.neonLevel, 1.0, dt * 6);
      }
      updateDrip(dt, false);
      return;
    }

    if (state.phase === 'climax_dread') {
      state.climaxTimer += dt;
      state.neonLevel = 0.08;
      if (state.climaxTimer >= state.climaxDuration) {
        state.phase = 'climax_scare';
        state.climaxTimer = 0;
        state.climaxDuration = 0.92;
        Audio.playJumpscareStinger();
        Audio.vibrate([120, 40, 220, 40, 240], elShell, 'lg');
      }
      return;
    }

    if (state.phase === 'climax_scare') {
      state.climaxTimer += dt;
      if (state.climaxTimer >= state.climaxDuration) {
        showGameOverScreen();
      }
      return;
    }

    if (state.phase === 'climax_win') {
      state.climaxTimer += dt;
      state.neonLevel = lerp(state.neonLevel, 1.25, dt * 1.5);
      if (state.climaxTimer >= state.climaxDuration) {
        showVictoryScreen();
      }
      return;
    }

    if (state.phase !== 'playing' || state.paused) return;

    // Shift clock progression (00:00 -> 05:00 = 300 minutes over ~3.8 min normal, ~3.0 min hard)
    var rate = state.hardMode ? 1.62 : 1.28;
    state.shiftMinutes += dt * rate;
    if (state.shiftMinutes >= 300) {
      state.shiftMinutes = 300;
      startVictoryClimax('subuh_sunyi');
      return;
    }

    // Gyroscope & smooth flashlight aim
    if (gyroSensor && gyroSensor.hasSignal()) {
      state.targetBeamX = clamp(VW * 0.5 + gyroSensor.getNormX() * 88, 24, VW - 24);
      state.targetBeamY = clamp(VH * 0.45 + gyroSensor.getNormY() * 76, 40, VH - 60);
    }
    state.beamX = lerp(state.beamX, state.targetBeamX, dt * 9);
    state.beamY = lerp(state.beamY, state.targetBeamY, dt * 9);

    // Optional Microphone Terror Sensor
    if (micSensor && micSensor.isEnabled()) {
      var ms = micSensor.sample(dt);
      elMicDot.hidden = false;
      elMicDot.classList.toggle('hot', ms.level > 0.42);
      if (ms.spiked && !state.bang) {
        state.nextBangTimer = Math.min(state.nextBangTimer, 1.2);
        setCaption('suara napasmu memantul di keramik... sesuatu di dalam loker merespons.', 'anomaly', 4.5);
      }
    }

    // Smooth animations
    state.drawerAnim = lerp(state.drawerAnim, state.viewMode === 'inspect' ? 1 : 0, dt * 8);
    if (state.kamperCd > 0) state.kamperCd = Math.max(0, state.kamperCd - dt);
    if (state.recoilTimer > 0) state.recoilTimer = Math.max(0, state.recoilTimer - dt);
    if (state.flashAmt > 0) state.flashAmt = Math.max(0, state.flashAmt - dt * 3.0);
    if (state.darkBlind > 0) state.darkBlind = Math.max(0, state.darkBlind - dt * 1.4);

    if (state.captionTimer > 0) {
      state.captionTimer -= dt;
      if (state.captionTimer <= 0) elRoomCaption.hidden = true;
    }

    // Scan progress
    if (state.scanAction) {
      state.scanAction.elapsed += dt;
      var p = clamp(state.scanAction.elapsed / state.scanAction.duration, 0, 1);
      elScanFill.style.width = Math.round(p * 100) + '%';
      if (p >= 1) finishScan(state.scanAction);
    }

    // Waking corpse stare danger when shroud is peeled back on possessed cadaver
    var curLk = state.lockers[state.activeLocker];
    if (state.viewMode === 'inspect' && state.corpseEyeOpen && curLk && curLk.isPossessed) {
      state.corpseWakeTimer += dt;
      state.calm = Math.max(0, state.calm - dt * 5.2);
      // Spawn visible cold breath puffs!
      if (Math.random() < dt * 4.5) {
        state.breathPuffs.push({ x: VW * 0.5 + (Math.random() - 0.5) * 14, y: 182, vy: -14 - Math.random() * 10, a: 0.72 });
      }
      var maxStare = state.hardMode ? 4.4 : 5.8;
      if (state.corpseWakeTimer >= maxStare) {
        triggerDreadJump(
          'TERLALU LAMA MENATAP',
          'kamu tidak segera menutup loker ' + curLk.code + ' saat sesuatu di dalamnya bangun.',
          curLk.archetype,
          'stare'
        );
        return;
      }
    } else if (state.viewMode === 'inspect' && curLk && curLk.checkedTag && curLk.tagAnomaly === 'temp_spike') {
      // Subtle eerie warm breath condensation rising off +2.6C cadaver
      if (Math.random() < dt * 2.1) {
        state.breathPuffs.push({ x: VW * 0.5 + (Math.random() - 0.5) * 16, y: 158, vy: -11 - Math.random() * 7, a: 0.48 });
      }
    }

    // Update breath puffs
    for (var bp = state.breathPuffs.length - 1; bp >= 0; bp--) {
      var pf = state.breathPuffs[bp];
      pf.y += pf.vy * dt;
      pf.a -= dt * 0.62;
      if (pf.a <= 0) state.breathPuffs.splice(bp, 1);
    }

    // Room thermostat drift (spikes when banging or possessed active!)
    var targetTemp = -4.2;
    if (state.bang) targetTemp = state.bang.stage === 'bang' ? 1.4 : -2.1;
    else if (state.viewMode === 'inspect' && curLk && curLk.checkedTag) targetTemp = curLk.temp;
    state.roomTemp = lerp(state.roomTemp, targetTemp, dt * 1.4);

    // Fluorescent flicker & brief blackout
    state.neonFlickerTimer -= dt;
    if (state.neonFlickerTimer <= 0) {
      state.neonFlickerTimer = (state.bang ? 0.5 : 2.2) + Math.random() * 3.4;
      state.neonLevel = 0.42 + Math.random() * 0.35;
      if (Math.random() < 0.45) Audio.playRelayFlicker(0.45);
    } else if (state.blackoutTimer <= 0) {
      state.neonLevel = lerp(state.neonLevel, 1.0, dt * 6);
    }

    state.nextBlackoutTimer -= dt;
    if (state.nextBlackoutTimer <= 0 && !state.bang) {
      state.blackoutTimer = 1.6 + Math.random() * 1.4;
      state.nextBlackoutTimer = (state.hardMode ? 14 : 21) + Math.random() * 9;
      state.darkBlind = 0.55;
      Audio.playRelayFlicker(0.95);
    }
    if (state.blackoutTimer > 0) {
      state.blackoutTimer -= dt;
      state.neonLevel = 0.08;
    }

    // Sink water drips & False Alarm condensation knocks
    updateDrip(dt, true);
    state.falseAlarmTimer -= dt;
    if (state.falseAlarmTimer <= 0 && !state.bang) {
      state.falseAlarmTimer = (state.hardMode ? 10 : 15) + Math.random() * 10;
      if (proAudio) proAudio.playFalseCue(Math.random() < 0.5 ? 'handle' : 'step_behind');
      Audio.playSinkDrip(Math.random() < 0.5 ? -0.6 : 0.7);
      if (Math.random() < 0.45) {
        setCaption('terdengar bunyi pipa pendingin berdetak di sudut ruang. bukan dari loker.', null, 4.2);
      }
    }

    // Locker Banging Director
    if (!state.bang) {
      state.nextBangTimer -= dt;
      if (state.nextBangTimer <= 0) {
        // Pick a closed locker (prefer possessed locker 55%, else any other closed locker)
        var candidate = state.possessedIdx;
        if ((state.viewMode === 'inspect' && state.activeLocker === candidate) || Math.random() < 0.45) {
          var pool = [];
          for (var li = 0; li < 6; li++) {
            if (state.viewMode === 'inspect' && li === state.activeLocker) continue;
            pool.push(li);
          }
          candidate = pool[Math.floor(Math.random() * pool.length)];
        }
        state.bang = {
          lockerIdx: candidate,
          stage: 'scrape',
          age: 0,
          maxAge: state.hardMode ? 11.8 : 15.2,
          lastBangAt: 0
        };
        Audio.playNailScrape(LOCKER_RECTS[candidate].pan);
        if (proAudio) proAudio.playVocalHorror('whisper_close', LOCKER_RECTS[candidate].pan * 1.1, 0, -0.3, 0.78);
        setCaption('terdengar kuku menggaruk baja dari dalam loker 0' + (candidate + 1) + '...', 'anomaly', 5.0);
        refreshUI();
      }
    } else {
      var b = state.bang;
      b.age += dt;
      var pan = LOCKER_RECTS[b.lockerIdx].pan;
      if (b.stage === 'scrape' && b.age >= 2.6) {
        b.stage = 'bang';
        b.lastBangAt = b.age;
        Audio.playLockerBang(pan, 1.0);
        Audio.vibrate([45, 30, 75], elShell, 'md');
        setCaption('brak! loker 0' + (b.lockerIdx + 1) + ' digedor dari dalam. pilih loker itu lalu tahan kunci paksa!', 'anomaly', 6.0);
        refreshUI();
      } else if (b.stage === 'bang' && b.age - b.lastBangAt >= (state.hardMode ? 1.8 : 2.3)) {
        b.lastBangAt = b.age;
        Audio.playLockerBang(pan, 0.95);
        Audio.vibrate(35, elShell, 'sm');
      }

      // Calm drains while banging persists
      state.calm = Math.max(0, state.calm - dt * (b.stage === 'bang' ? 3.8 : 1.4));

      // Bracing progress when player holds KUNCI PAKSA on the banging locker!
      if (state.bracing && state.viewMode === 'wall' && state.activeLocker === b.lockerIdx) {
        var fillRate = state.hardMode ? 0.66 : 0.78;
        state.braceProgress = clamp(state.braceProgress + dt * fillRate, 0, 1);
        b.age = Math.max(2.6, b.age - dt * 0.65); // Bracing buys you time!
        state.braceSoundTimer -= dt;
        if (state.braceSoundTimer <= 0) {
          state.braceSoundTimer = 0.34;
          Audio.playBraceStrain(pan);
          Audio.vibrate(20, elShell, 'sm');
        }
        elBraceBar.style.width = Math.round(state.braceProgress * 100) + '%';

        if (state.braceProgress >= 1) {
          var lockedCode = '0' + (b.lockerIdx + 1);
          state.bang = null;
          state.braceProgress = 0;
          state.bracesDone++;
          stopBrace();
          state.calm = Math.min(100, state.calm + 8);
          state.nextBangTimer = (state.hardMode ? 11.5 : 16.5) + Math.random() * 6;
          Audio.playLatchLock(pan);
          flashScreen('cold', 150);
          setCaption('grendel loker ' + lockedCode + ' terkunci paksa. gedoran dari dalam berhenti.', 'calm', 5.0);
          refreshUI();
        }
      } else if (state.braceProgress > 0) {
        state.braceProgress = Math.max(0, state.braceProgress - dt * 0.55);
      }

      // If banging isn't stopped in time -> locker bursts open!
      if (state.bang && b.age >= b.maxAge) {
        var bLk = state.lockers[b.lockerIdx];
        triggerDreadJump(
          'LOKER TERBUKA PAKSA',
          'grendel loker ' + bLk.code + ' jebol sebelum sempat kamu tahan.',
          bLk.archetype,
          'bang_breach'
        );
        return;
      }
    }

    // Calm collapse check
    if (state.calm <= 0) {
      triggerDreadJump(
        'KEWARASAN RUNTUH',
        'dingin dan suara dari dalam loker membuatmu kehilangan kendali.',
        state.lockers[state.possessedIdx].archetype,
        'calm'
      );
      return;
    }

    // Dread & Heartbeat
    var panic = clamp((100 - state.calm) / 100 + (state.bang ? 0.35 : 0) + (state.corpseEyeOpen ? 0.35 : 0), 0, 1);
    Audio.setDreadLevel(panic);
    if (panic > 0.36) {
      state.heartbeatTimer -= dt;
      if (state.heartbeatTimer <= 0) {
        state.heartbeatTimer = lerp(1.15, 0.48, panic);
        Audio.playHeartbeat(panic);
      }
    }

    // Periodic lightweight UI sync
    if (((state.time * 10) | 0) !== (((state.time - dt) * 10) | 0)) {
      refreshUI();
    }
  }

  function updateDrip(dt, playSfx) {
    state.sinkDripTimer -= dt;
    if (state.sinkDripTimer <= 0) {
      state.sinkDripTimer = 2.8 + Math.random() * 3.8;
      state.dripDropY = 258;
    }
    if (state.dripDropY > 0) {
      state.dripDropY += dt * 76;
      if (state.dripDropY >= 294) {
        state.dripDropY = -1;
        if (playSfx) Audio.playSinkDrip(0.72);
      }
    }
  }

  // ==================== PROCEDURAL MORTUARY RENDERER (240x360) ====================
  function render() {
    var t = state.time;
    var ut6 = Math.floor(t * 6) / 6; // 6 FPS uncanny stop-motion clock!

    // Jumpscare 3-frame lunge renderer
    if (state.phase === 'climax_scare') {
      var prog = clamp(state.climaxTimer / state.climaxDuration, 0, 1);
      Art.drawLungingScare(ctx, VW, VH, state.scareArchetype, prog);
      return;
    }

    // 1. Draw raw lit scene into offscreen srcCtx (240x360)
    srcCtx.fillStyle = '#091113';
    srcCtx.fillRect(0, 0, VW, VH);

    var emissiveBoxes = [];

    if (state.viewMode === 'inspect' && state.phase !== 'start') {
      drawInspectView(srcCtx, t, ut6, emissiveBoxes);
    } else {
      drawWallView(srcCtx, t, ut6, emissiveBoxes);
    }

    // Cold floating frost / dust motes
    Art.updateAndDrawDust(srcCtx, frostMotes, 0.016, t, VW, VH, 'rgba(182, 224, 228, 0.45)');

    // 2. Route through HorrorArtisanal Per-Pixel Night-Pass (Bayer 4x4 + Flashlight + RGB Chroma!)
    var panic = state.phase === 'playing'
      ? clamp((100 - state.calm) / 100 + (state.bang ? 0.34 : 0) + (state.corpseEyeOpen ? 0.32 : 0), 0, 1)
      : 0.15;

    var amb = state.phase === 'climax_dread'
      ? 0.07
      : state.phase === 'climax_win'
        ? 0.42 + (state.climaxTimer / state.climaxDuration) * 0.48
        : (0.20 + state.neonLevel * 0.24);

    var beamPow = state.phase === 'climax_dread' ? 0.42 : (state.blackoutTimer > 0 ? 1.15 : 0.96);

    Art.renderNightPass(srcCtx, ctx, outImg, {
      mode: 'flashlight',
      beamCx: state.beamX,
      beamCy: state.beamY,
      beamRadius: state.viewMode === 'inspect' ? 142 : 126,
      beamPower: beamPow,
      ambient: amb,
      flash: state.flashAmt,
      darkBlind: state.darkBlind,
      panic: panic,
      chromaShift: panic > 0.62 ? 2 : (panic > 0.36 ? 1 : 0),
      time: t,
      emissiveBoxes: emissiveBoxes
    });
  }

  // -------------------- VIEW A: MORTUARY FREEZER WALL (LOKER 01-06) --------------------
  function drawWallView(c, t, ut6, emissiveBoxes) {
    // Tiled mortuary back wall + damp ceiling plaster
    c.drawImage(texTile, 0, 0);
    c.drawImage(texPlaster, 0, 0, VW, 52, 0, 0, VW, 52);

    // Subtle perspective ceiling border & fluorescent tube fixture
    c.fillStyle = '#182426';
    c.fillRect(0, 48, VW, 4);

    // Flickering cold blue-green fluorescent ceiling strip
    var tubeOn = state.neonLevel > 0.25 && state.phase !== 'climax_dread';
    c.fillStyle = '#253336';
    c.fillRect(62, 18, 116, 9);
    if (tubeOn) {
      c.fillStyle = state.phase === 'climax_win' ? '#e8e2c8' : '#b8ece6';
      c.fillRect(66, 21, 108, 4);
      emissiveBoxes.push({ x: 64, y: 19, w: 112, h: 8, boost: 0.72 * state.neonLevel });
    } else {
      c.fillStyle = '#2a383a';
      c.fillRect(66, 21, 108, 4);
    }

    // High frosted transom window (faint cold night sky glow; warms at subuh victory!)
    c.fillStyle = state.phase === 'climax_win' ? '#58787e' : '#18282c';
    c.fillRect(16, 56, 76, 22);
    c.fillStyle = state.phase === 'climax_win' ? 'rgba(220, 214, 180, 0.28)' : 'rgba(116, 178, 188, 0.14)';
    c.fillRect(18, 58, 72, 9);
    c.strokeStyle = '#384c50';
    c.lineWidth = 1;
    c.strokeRect(16.5, 56.5, 75, 21);
    // Frosted window mullions
    c.fillStyle = '#1e2c2f';
    c.fillRect(41, 56, 2, 22);
    c.fillRect(66, 56, 2, 22);

    // Wall-mounted Digital Freezer Thermostat Box (top right above lockers)
    c.fillStyle = '#141c1e';
    c.fillRect(156, 55, 64, 24);
    c.strokeStyle = '#3c4c4f';
    c.strokeRect(156.5, 55.5, 63, 23);
    // Digital LED readout
    var tempHot = state.roomTemp > -1.0;
    c.fillStyle = '#05090a';
    c.fillRect(160, 59, 56, 16);
    c.font = 'bold 10px "Courier New", monospace';
    c.fillStyle = tempHot ? '#ff4652' : '#7ae4ec';
    c.fillText(state.roomTemp.toFixed(1) + 'C', 166, 70);
    emissiveBoxes.push({ x: 159, y: 58, w: 58, h: 18, boost: 0.65 });

    // Stainless-steel cold storage bank recess frame
    c.fillStyle = '#0c1315';
    c.fillRect(14, 86, 212, 158);
    c.strokeStyle = '#334447';
    c.strokeRect(14.5, 86.5, 211, 157);

    // Draw 6 Brushed Stainless-Steel Cold-Storage Lockers (01..06)
    for (var i = 0; i < 6; i++) {
      var r = LOCKER_RECTS[i];
      var lk = state.lockers[i];
      var isSel = i === state.activeLocker && state.phase === 'playing';
      var isBang = state.bang && state.bang.lockerIdx === i;

      var jx = 0, jy = 0;
      if (isBang && state.bang.stage === 'bang') {
        jx = Math.sin(ut6 * 67 + i) * 2.2;
        jy = Math.cos(ut6 * 53 + i) * 1.4;
      } else if (isBang && state.bang.stage === 'scrape') {
        jx = Math.sin(ut6 * 31) * 0.8;
      }

      var rx = (r.x + jx) | 0;
      var ry = (r.y + jy) | 0;

      // Dark interior gap behind banging locker door!
      if (isBang) {
        c.fillStyle = '#020304';
        c.fillRect(r.x, r.y, r.w, r.h);
        // Uncanny shadow eyes peering through slight crack!
        if (state.bang.stage === 'bang') {
          c.drawImage(portraitShadow[Math.floor(ut6 * 2) & 1], 14, 16, 48, 52, r.x + 8, r.y + 8, r.w - 16, r.h - 16);
        }
      }

      // Steel panel surface (slightly ajar when banging)
      var ajar = isBang ? (state.bang.stage === 'bang' ? 5 : 2) : 0;
      c.drawImage(texSteel, (i % 3) * 20, (i > 2 ? 32 : 0), 62, 68, rx - ajar, ry, r.w, r.h);

      // Bevel highlights & frosty condensation streaks
      var isSealedWin = state.phase === 'climax_win' && i === state.possessedIdx;
      c.strokeStyle = isBang ? '#a62630' : (isSealedWin ? '#e6cc8a' : (isSel ? '#7ad4dc' : '#4a5c5f'));
      c.lineWidth = (isSel || isBang || isSealedWin) ? 1.5 : 1;
      c.strokeRect(rx - ajar + 0.5, ry + 0.5, r.w - 1, r.h - 1);
      if (isSealedWin) {
        emissiveBoxes.push({ x: rx, y: ry, w: r.w, h: r.h, boost: 0.45 });
      }

      // Frosty condensation top rim
      c.fillStyle = 'rgba(186, 224, 230, 0.14)';
      c.fillRect(rx - ajar + 2, ry + 2, r.w - 4, 8);

      // Locker Number Stencil & Nameplate Slot
      c.fillStyle = '#10181a';
      c.fillRect(rx - ajar + 6, ry + 7, 22, 12);
      c.font = 'bold 9px "Courier New", monospace';
      c.fillStyle = isBang ? '#ff646e' : (isSel ? '#9ae8f0' : '#b2c4c1');
      c.fillText('0' + (i + 1), rx - ajar + 11, ry + 16);

      // Clinical paper card slot
      c.fillStyle = lk && lk.checkedTag ? '#c4bca6' : '#586464';
      c.fillRect(rx - ajar + 32, ry + 8, 22, 10);
      if (lk && lk.anomaliesFound.length > 0) {
        c.fillStyle = '#9e1c24';
        c.fillRect(rx - ajar + 34, ry + 11, 16, 3);
      }

      // Heavy Industrial Chrome Latch Handle (right side of door)
      c.fillStyle = '#253133';
      c.fillRect(rx - ajar + r.w - 12, ry + 26, 7, 22);
      c.fillStyle = isBang ? '#c44a54' : '#7b8f91';
      c.fillRect(rx - ajar + r.w - 10, ry + 28, 3, 18);

      // Articulated crooked pale fingers prying the right seam when banging!
      if (isBang && state.bang.stage === 'bang') {
        var fX = r.x + r.w - 4;
        var fY = r.y + 30 + Math.sin(ut6 * 14) * 2;
        c.fillStyle = '#070a0b';
        c.fillRect(fX - 2, fY - 1, 7, 16);
        c.fillStyle = '#a4b4b0';
        c.fillRect(fX - 1, fY, 5, 3);
        c.fillRect(fX - 2, fY + 4, 6, 3);
        c.fillRect(fX - 1, fY + 8, 5, 3);
        c.fillStyle = '#232026'; // cyanotic nails
        c.fillRect(fX - 1, fY, 2, 2);
        c.fillRect(fX - 2, fY + 4, 2, 2);
      }

      // Subtle green/red inspection LED dot
      if (lk && (lk.checkedTag || lk.anomaliesFound.length > 0)) {
        c.fillStyle = lk.anomaliesFound.length > 0 ? '#e03440' : '#4fa896';
        c.fillRect(rx - ajar + 7, ry + r.h - 9, 3, 3);
      }
    }

    // Damp stainless-steel drainage floor & corner sink (right)
    c.fillStyle = '#152022';
    c.fillRect(0, 248, VW, VH - 248);
    // Floor tile grid lines
    c.strokeStyle = 'rgba(8, 13, 14, 0.55)';
    c.lineWidth = 1;
    for (var fx = 0; fx < VW; fx += 24) {
      c.beginPath(); c.moveTo(fx, 248); c.lineTo(fx - 18, VH); c.stroke();
    }
    for (var fy = 264; fy < VH; fy += 22) {
      c.beginPath(); c.moveTo(0, fy); c.lineTo(VW, fy); c.stroke();
    }

    // Corner Stainless Sink & Dripping Pipe (right mid-lower)
    c.fillStyle = '#2a393b';
    c.fillRect(194, 250, 42, 46);
    c.fillStyle = '#485c5e';
    c.fillRect(196, 252, 38, 8);
    c.fillStyle = '#6c8284';
    c.fillRect(212, 244, 4, 10);
    // Falling animated water droplet
    if (state.dripDropY > 0) {
      c.fillStyle = '#9be8f0';
      c.fillRect(213, state.dripDropY | 0, 2, 4);
    }

    // Foreground Draped Stainless-Steel Autopsy Trolley Silhouette
    c.fillStyle = '#0e1618';
    c.fillRect(18, 286, 152, 8);
    c.fillStyle = '#3b4c4f';
    c.fillRect(20, 286, 148, 3);
    c.fillStyle = '#1c282b';
    c.fillRect(30, 294, 5, 58);
    c.fillRect(154, 294, 5, 58);
    // Folded white mortuary sheet resting on foreground trolley
    c.fillStyle = '#8b9692';
    c.fillRect(32, 278, 96, 8);
    c.fillStyle = '#606d6a';
    c.fillRect(36, 282, 88, 4);
  }

  // -------------------- VIEW B: CLOSE-UP OPEN DRAWER / AUTOPSY TRAY --------------------
  function drawInspectView(c, t, ut6, emissiveBoxes) {
    var lk = state.lockers[state.activeLocker];
    var slideOff = (1 - state.drawerAnim) * 44;

    // Dark mortuary room backdrop behind open tray
    c.drawImage(texTile, 0, 0);
    c.fillStyle = 'rgba(4, 9, 10, 0.72)';
    c.fillRect(0, 0, VW, VH);

    // Cold steel locker cavity tunnel at top
    c.fillStyle = '#060a0b';
    c.fillRect(24, 34, 192, 60);
    c.strokeStyle = '#334447';
    c.strokeRect(24.5, 34.5, 191, 59);

    // Stainless-steel freezer drawer tray extending forward in perspective
    c.save();
    c.translate(0, slideOff);

    // Steel rails
    c.fillStyle = '#3b4d50';
    c.fillRect(26, 68, 8, 240);
    c.fillRect(206, 68, 8, 240);

    // Main brushed steel cadaver tray
    c.drawImage(texSteel, 0, 0, 140, 120, 34, 66, 172, 250);
    c.strokeStyle = '#6d8285';
    c.strokeRect(34.5, 66.5, 171, 249);

    // Frosty condensation pools on metal tray
    c.fillStyle = 'rgba(170, 224, 232, 0.14)';
    c.fillRect(38, 72, 164, 14);
    c.fillRect(42, 270, 156, 36);

    if (lk.isEmpty) {
      // Empty frosty tray + Pak Danu's dropped RSUD ID badge in upper corner!
      c.fillStyle = 'rgba(12, 20, 22, 0.45)';
      c.fillRect(50, 96, 140, 180);
      // Scratch marks inside empty steel tray
      c.strokeStyle = 'rgba(165, 192, 196, 0.35)';
      c.lineWidth = 1;
      for (var s = 0; s < 4; s++) {
        c.beginPath();
        c.moveTo(74 + s * 6, 118);
        c.lineTo(70 + s * 7, 164);
        c.stroke();
      }
      // Dropped hospital ID card (Danu)
      c.fillStyle = '#c8c2b0';
      c.fillRect(142, 108, 24, 32);
      c.fillStyle = '#26383a';
      c.fillRect(146, 112, 16, 12);
      c.fillStyle = '#8e1c24';
      c.fillRect(145, 128, 18, 3);
      c.fillStyle = '#4a5250';
      c.fillRect(145, 134, 14, 2);
      c.restore();
      return;
    }

    // --- SHROUDED CADAVER ON STAINLESS TRAY ---
    var convulseX = 0;
    var convulseY = 0;
    if (state.recoilTimer > 0) {
      convulseX = Math.sin(ut6 * 54) * 3.5;
      convulseY = Math.cos(ut6 * 42) * 2.0;
    } else if (lk.isPossessed && state.corpseEyeOpen && Math.sin(ut6 * 9) > 0.7) {
      convulseX = Math.sin(ut6 * 61) * 1.4;
    }

    var breath = (lk.isPossessed && lk.shroudAnomaly === 'wet_breath')
      ? Math.sin(t * 2.1) * (lk.checkedShroud ? 3.2 : 1.1)
      : 0;

    c.save();
    c.translate(convulseX, convulseY);

    // Soft organic elliptical contact shadow on cold steel (no boxy hard rect!)
    var shG = c.createRadialGradient(120, 194, 18, 120, 194, 88);
    shG.addColorStop(0, 'rgba(3, 6, 7, 0.86)');
    shG.addColorStop(0.7, 'rgba(3, 6, 7, 0.52)');
    shG.addColorStop(1, 'rgba(3, 6, 7, 0)');
    c.fillStyle = shG;
    c.beginPath();
    c.ellipse(120, 194, 68, 110, 0, 0, Math.PI * 2);
    c.fill();

    // 1. Upper Face / Head Area: Either Covered by White Kafan OR Peeled Back to Reveal 2-Frame Chiaroscuro Portrait!
    if (state.shroudPeel > 0.35) {
      // Exposed cadaver portrait (2-frame 6 FPS stutter!)
      var sprites = lk.archetype === 'pocong' ? portraitPocong : portraitCorpse;
      var frameIdx = 0;
      if (lk.isPossessed && state.corpseEyeOpen) {
        // Uncanny eyes snapping open / head cocking at irregular 6 FPS rhythm!
        frameIdx = (Math.sin(ut6 * 5.2) > -0.25 || state.corpseWakeTimer > 2.2) ? 1 : 0;
      }
      var sp = sprites[frameIdx];
      c.drawImage(sp, (VW - 104) * 0.5, 76, 104, 132);

      // Subtle glowing pinpoint iris glare when possessed eyes snap open!
      if (lk.isPossessed && state.corpseEyeOpen && frameIdx === 1) {
        c.fillStyle = '#d8f4f0';
        c.fillRect(108, 128, 2, 2);
        c.fillRect(128, 127, 2, 2);
        emissiveBoxes.push({ x: 105, y: 124, w: 28, h: 9, boost: 0.48 });
      }

      // Organic Folded-Down Damp White Shroud Collar & Anatomical Draped Torso (no boxy drum!)
      c.save();
      c.beginPath();
      c.moveTo(82, 194 - breath);
      c.quadraticCurveTo(100, 186 - breath, 120, 196 - breath);
      c.quadraticCurveTo(140, 186 - breath, 158, 194 - breath);
      c.quadraticCurveTo(176, 206 - breath * 0.6, 175, 232);
      c.quadraticCurveTo(174, 266, 166, 294);
      c.lineTo(74, 294);
      c.quadraticCurveTo(66, 266, 65, 232);
      c.quadraticCurveTo(64, 206 - breath * 0.6, 82, 194 - breath);
      c.closePath();
      c.clip();

      // Base soiled linen gradient (cylindrical torso shading)
      var linG = c.createLinearGradient(62, 190, 178, 190);
      linG.addColorStop(0, '#3a4442');
      linG.addColorStop(0.22, '#838d87');
      linG.addColorStop(0.50, '#adb6af');
      linG.addColorStop(0.78, '#7c8680');
      linG.addColorStop(1, '#343d3b');
      c.fillStyle = linG;
      c.fillRect(60, 184 - breath, 120, 114 + breath);

      // Subtle organic fabric mottling via pre-baked plaster surface
      c.globalAlpha = 0.24;
      c.drawImage(texPlaster, 20, 0, 128, 78, 60, 186 - breath, 120, 112 + breath);
      c.globalAlpha = 1.0;

      // Soft cast shadow beneath turned-down V-drape collar
      c.fillStyle = 'rgba(10, 16, 16, 0.56)';
      c.beginPath();
      c.moveTo(74, 202 - breath);
      c.quadraticCurveTo(120, 217 - breath, 166, 202 - breath);
      c.lineTo(168, 210 - breath);
      c.quadraticCurveTo(120, 224 - breath, 72, 210 - breath);
      c.closePath();
      c.fill();

      // Folded linen collar rim highlight
      c.fillStyle = 'rgba(214, 222, 214, 0.30)';
      c.beginPath();
      c.moveTo(80, 193 - breath);
      c.quadraticCurveTo(120, 205 - breath, 160, 193 - breath);
      c.lineTo(164, 202 - breath);
      c.quadraticCurveTo(120, 215 - breath, 76, 202 - breath);
      c.closePath();
      c.fill();

      // Curved organic drapery creases across chest & abdomen
      c.strokeStyle = 'rgba(20, 28, 28, 0.44)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(70, 228 - breath * 0.5);
      c.quadraticCurveTo(120, 239 - breath * 0.5, 170, 226 - breath * 0.5);
      c.moveTo(72, 260);
      c.quadraticCurveTo(120, 269, 168, 258);
      c.stroke();

      // Curved draped linen tie cord (tali kafan) across waist
      c.strokeStyle = 'rgba(48, 54, 50, 0.82)';
      c.lineWidth = 3.5;
      c.beginPath();
      c.moveTo(65, 244 - breath * 0.3);
      c.quadraticCurveTo(120, 251 - breath * 0.3, 175, 244 - breath * 0.3);
      c.stroke();
      c.restore();
    } else {
      // Fully Draped White Kain Kafan Shroud over Head & Body (cylindrical linen shading + folds!)
      c.save();
      c.beginPath();
      c.moveTo(92, 88);
      c.quadraticCurveTo(120, 74, 148, 88);
      c.lineTo(176, 142 - breath);
      c.lineTo(172, 294);
      c.lineTo(68, 294);
      c.lineTo(64, 142 - breath);
      c.closePath();
      c.clip();

      var kafG = c.createLinearGradient(62, 160, 178, 160);
      kafG.addColorStop(0, '#4a5452');
      kafG.addColorStop(0.24, '#929b95');
      kafG.addColorStop(0.50, '#bcc4bd');
      kafG.addColorStop(0.76, '#89928c');
      kafG.addColorStop(1, '#3e4846');
      c.fillStyle = kafG;
      c.fillRect(60, 72, 120, 226);

      // Subtle organic linen mottling via pre-baked plaster surface
      c.globalAlpha = 0.22;
      c.drawImage(texPlaster, 10, 0, 128, 78, 60, 74, 120, 110);
      c.drawImage(texPlaster, 40, 0, 128, 78, 60, 184, 120, 112);
      c.globalAlpha = 1.0;

      // Chiaroscuro face & chest contour shadows beneath damp linen
      var fg = c.createRadialGradient(120, 124, 6, 120, 124, 34);
      fg.addColorStop(0, 'rgba(18, 26, 26, 0.50)');
      fg.addColorStop(1, 'rgba(18, 26, 26, 0)');
      c.fillStyle = fg;
      c.fillRect(82, 90, 76, 68);

      // Subtle brow/nose ridge highlight under shroud
      c.fillStyle = 'rgba(226, 234, 228, 0.28)';
      c.fillRect(117, 106, 6, 24);
      // Hollow orbital dips beneath fabric
      c.fillStyle = 'rgba(14, 20, 20, 0.45)';
      c.fillRect(104, 114, 10, 6);
      c.fillRect(126, 114, 10, 6);

      // Curved drapery creases across draped torso
      c.strokeStyle = 'rgba(20, 28, 28, 0.42)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(70, 182 - breath * 0.6);
      c.quadraticCurveTo(120, 192 - breath * 0.6, 170, 180 - breath * 0.6);
      c.moveTo(70, 242);
      c.quadraticCurveTo(120, 250, 170, 240);
      c.stroke();

      // Kafan tie cords (tali pocong)
      c.fillStyle = 'rgba(56, 62, 58, 0.82)';
      c.fillRect(86, 150, 68, 4);
      c.fillRect(68, 214 - breath * 0.5, 104, 4);
      c.fillRect(72, 272, 96, 4);
      c.restore();
    }

    // Organic radial frost aura + rime crystals if temp_freeze anomaly found (no ugly box!)
    if (lk.checkedTag && lk.tagAnomaly === 'temp_freeze') {
      var frG = c.createRadialGradient(120, 190, 16, 120, 190, 96);
      frG.addColorStop(0, 'rgba(156, 236, 248, 0.24)');
      frG.addColorStop(0.65, 'rgba(120, 214, 236, 0.14)');
      frG.addColorStop(1, 'rgba(120, 214, 236, 0)');
      c.fillStyle = frG;
      c.beginPath();
      c.ellipse(120, 190, 72, 114, 0, 0, Math.PI * 2);
      c.fill();

      // Crisp frost crystal speckles along shroud edges
      c.fillStyle = 'rgba(206, 246, 255, 0.45)';
      var frostPts = [[74,148],[164,154],[69,198],[170,206],[75,252],[165,248],[96,94],[144,96]];
      for (var fi = 0; fi < frostPts.length; fi++) {
        c.fillRect(frostPts[fi][0], frostPts[fi][1], 3, 2);
        c.fillRect(frostPts[fi][0] + 1, frostPts[fi][1] - 1, 1, 4);
      }
    }

    // Breath fog puffs drifting off waking corpse
    for (var p = 0; p < state.breathPuffs.length; p++) {
      var pf = state.breathPuffs[p];
      c.fillStyle = 'rgba(205, 236, 240, ' + clamp(pf.a, 0, 0.7).toFixed(2) + ')';
      c.fillRect(pf.x | 0, pf.y | 0, 5, 4);
    }

    // Swaying Damp Toe-Tag tied near lower right edge of tray (visible above bottom deck!)
    var sway = Math.sin(t * 1.6) * 2.5;
    c.strokeStyle = '#9aa092';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(156, 256);
    c.lineTo(164 + sway, 270);
    c.stroke();
    c.fillStyle = '#c8c0a8';
    c.fillRect((154 + sway) | 0, 270, 22, 16);
    c.fillStyle = '#2d3533';
    c.fillRect((157 + sway) | 0, 274, 16, 2);
    c.fillRect((157 + sway) | 0, 278, 12, 2);
    if (lk.checkedTag && lk.tagAnomaly === 'blood_tag') {
      c.fillStyle = '#9c1620';
      c.fillRect((160 + sway) | 0, 275, 12, 9);
    }

    c.restore(); // end convulse
    c.restore(); // end slideOff
  }

  // ==================== CANVAS POINTER INTERACTION ====================
  function canvasCoords(ev) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * VW,
      y: ((ev.clientY - rect.top) / rect.height) * VH
    };
  }

  canvas.addEventListener('pointerdown', function (ev) {
    if (state.phase !== 'playing' || state.paused) return;
    Audio.unlock();
    var pt = canvasCoords(ev);
    state.targetBeamX = clamp(pt.x, 16, VW - 16);
    state.targetBeamY = clamp(pt.y, 24, VH - 36);

    // Direct tap on Locker 01-06 in Wall View selects it (or opens if already selected & not banging)
    if (state.viewMode === 'wall') {
      for (var i = 0; i < 6; i++) {
        var r = LOCKER_RECTS[i];
        if (pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h) {
          if (state.activeLocker === i && !(state.bang && state.bang.lockerIdx === i)) {
            openDrawer();
          } else {
            selectLocker(i);
          }
          return;
        }
      }
    }
  });

  canvas.addEventListener('pointermove', function (ev) {
    if (state.phase !== 'playing' || state.paused) return;
    if (ev.buttons === 0 && ev.pointerType === 'mouse') return;
    var pt = canvasCoords(ev);
    state.targetBeamX = clamp(pt.x, 16, VW - 16);
    state.targetBeamY = clamp(pt.y, 24, VH - 36);
  });

  // ==================== SENSOR TOGGLES ====================
  btnMicToggle.addEventListener('click', function () {
    if (!micSensor) return;
    if (micSensor.isEnabled()) {
      micSensor.disable();
      btnMicToggle.classList.remove('active');
      btnMicToggle.setAttribute('aria-pressed', 'false');
      elMicChipLbl.textContent = 'Mic: Mati';
      elMicDot.hidden = true;
    } else {
      micSensor.enable().then(function (res) {
        if (res.ok) {
          btnMicToggle.classList.add('active');
          btnMicToggle.classList.remove('denied');
          btnMicToggle.setAttribute('aria-pressed', 'true');
          elMicChipLbl.textContent = 'Mic: Aktif';
        } else {
          btnMicToggle.classList.add('denied');
          elMicChipLbl.textContent = 'Mic: Ditolak';
        }
      }).catch(function () {
        btnMicToggle.classList.add('denied');
        elMicChipLbl.textContent = 'Mic: Ditolak';
      });
    }
  });

  btnGyroToggle.addEventListener('click', function () {
    if (!gyroSensor) return;
    if (gyroSensor.isEnabled()) {
      gyroSensor.disable();
      btnGyroToggle.classList.remove('active');
      btnGyroToggle.setAttribute('aria-pressed', 'false');
      elGyroChipLbl.textContent = 'Gyro: Mati';
      btnGyroCenter.hidden = true;
    } else {
      gyroSensor.enable().then(function (res) {
        if (res.ok) {
          btnGyroToggle.classList.add('active');
          btnGyroToggle.classList.remove('denied');
          btnGyroToggle.setAttribute('aria-pressed', 'true');
          elGyroChipLbl.textContent = 'Gyro: Aktif';
          btnGyroCenter.hidden = false;
        } else {
          btnGyroToggle.classList.add('denied');
          elGyroChipLbl.textContent = 'Gyro: Off';
        }
      }).catch(function () {
        btnGyroToggle.classList.add('denied');
        elGyroChipLbl.textContent = 'Gyro: Off';
      });
    }
  });

  btnGyroCenter.addEventListener('click', function () {
    if (gyroSensor) gyroSensor.recenter();
  });

  // ==================== EVENT BINDINGS ====================
  btnModeToggle.addEventListener('click', function () {
    state.hardMode = !state.hardMode;
    syncModeUI();
  });

  btnStart.addEventListener('click', generateShift);
  btnRetry.addEventListener('click', generateShift);
  btnReplay.addEventListener('click', generateShift);

  function setMuteState(muted) {
    Audio.setMuted(!!muted);
    saveData.muted = !!muted;
    persistSave(saveData);
    syncMuteUI();
  }

  btnMute.addEventListener('click', function () {
    Audio.unlock();
    setMuteState(!Audio.getMuted());
  });

  function setPauseState(paused) {
    state.paused = !!paused;
    if (state.paused) {
      stopBrace();
      Audio.setPaused(true);
      if (state.phase === 'playing') elModalPause.hidden = false;
    } else {
      Audio.setPaused(false);
      elModalPause.hidden = true;
    }
  }

  btnPause.addEventListener('click', function () {
    if (state.phase !== 'playing') return;
    setPauseState(true);
  });

  function resumeShift() {
    setPauseState(false);
  }
  btnResume.addEventListener('click', resumeShift);
  btnResumeMain.addEventListener('click', resumeShift);

  // Locker 01-06 tabs
  for (var tIdx = 0; tIdx < lockerTabs.length; tIdx++) {
    (function (idx) {
      lockerTabs[idx].addEventListener('click', function () {
        selectLocker(idx);
      });
    })(tIdx);
  }

  // Primary Action Deck
  btnToggleDraw.addEventListener('click', function () {
    if (state.viewMode === 'inspect') closeDrawer(false);
    else openDrawer();
  });

  btnInspectVit.addEventListener('click', startVitalOrShroud);
  btnKamper.addEventListener('click', useKamper);
  btnSeal.addEventListener('click', openSealModal);

  // KUNCI PAKSA Hold-Button with setPointerCapture + lostpointercapture
  btnBraceLock.addEventListener('pointerdown', startBrace);
  btnBraceLock.addEventListener('pointerup', stopBrace);
  btnBraceLock.addEventListener('pointercancel', stopBrace);
  btnBraceLock.addEventListener('lostpointercapture', stopBrace);
  btnBraceLock.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  global.addEventListener('blur', stopBrace);

  // Clipboard Dossier Modal
  btnDossier.addEventListener('click', openDossier);
  btnCloseDos.addEventListener('click', closeDossier);
  for (var ct = 0; ct < cpTabs.length; ct++) {
    cpTabs[ct].addEventListener('click', function () {
      var tab = this.getAttribute('data-dtab');
      state.dossierTab = tab;
      for (var x = 0; x < cpTabs.length; x++) {
        cpTabs[x].classList.toggle('active', cpTabs[x].getAttribute('data-dtab') === tab);
      }
      elPanelLockers.hidden = tab !== 'lockers';
      elPanelHand.hidden = tab !== 'handover';
      if (tab === 'handover') elHandoverDot.hidden = true;
      Audio.playPaperFlip();
    });
  }

  // Seal Modal
  btnCloseSeal.addEventListener('click', closeSealModal);
  btnConfirmSeal.addEventListener('click', confirmSeal);

  // Tab-Switch Meta-Horror
  document.addEventListener('visibilitychange', function () {
    if (state.phase !== 'playing' || state.paused) return;
    if (document.hidden) {
      stopBrace();
      document.title = 'loker 0' + (state.possessedIdx + 1) + ' terbuka.';
      state.lastHiddenAt = Date.now();
    } else {
      document.title = formatShiftClock(state.shiftMinutes) + ' — Kamar Jenazah';
      if (Date.now() - state.lastHiddenAt > 1200) {
        state.calm = Math.max(10, state.calm - 5);
        Audio.playWetInhale(0);
        if (proAudio) proAudio.playVocalHorror('whisper_close', 0.85, 0.1, 0.7, 0.85);
        elMetaMsg.textContent = 'kamu sempat keluar dari layar. salah satu pintu loker tadi bergetar sendiri.';
        elOverlayMeta.hidden = false;
        refreshUI();
      }
    }
  });
  btnMetaDismiss.addEventListener('click', function () {
    elOverlayMeta.hidden = true;
  });

  // Full keyboard parity (1-6 lockers, Space open/close, E vital/kafan, K kamper, F hold brace, S segel, B dossier, M mute, P pause)
  document.addEventListener('keydown', function (ev) {
    if (state.phase !== 'playing') return;
    var k = ev.key;
    if (k === 'p' || k === 'P') {
      setPauseState(!state.paused);
      return;
    }
    if (k === 'm' || k === 'M') {
      Audio.unlock();
      setMuteState(!Audio.getMuted());
      return;
    }
    if (k === 'Escape') {
      if (state.paused) setPauseState(false);
      else if (state.dossierOpen) closeDossier();
      else if (state.sealOpen) closeSealModal();
      else if (state.viewMode === 'inspect') closeDrawer(false);
      return;
    }
    if (state.paused) return;
    if (k >= '1' && k <= '6') {
      selectLocker(parseInt(k, 10) - 1);
    } else if (k === 'b' || k === 'B') {
      if (state.dossierOpen) closeDossier(); else openDossier();
    } else if (state.dossierOpen || state.sealOpen) {
      return;
    } else if (k === ' ' || k === 'Enter') {
      ev.preventDefault();
      if (state.viewMode === 'inspect') closeDrawer(false);
      else openDrawer();
    } else if (k === 'e' || k === 'E' || k === 'v' || k === 'V') {
      if (state.viewMode === 'inspect') startVitalOrShroud();
    } else if (k === 'k' || k === 'K') {
      if (state.viewMode === 'inspect') useKamper();
    } else if (k === 'f' || k === 'F') {
      if (!ev.repeat && state.viewMode === 'wall') startBrace();
    } else if (k === 's' || k === 'S') {
      if (state.viewMode === 'wall') openSealModal();
    }
  });

  document.addEventListener('keyup', function (ev) {
    if (ev.key === 'f' || ev.key === 'F') {
      stopBrace();
    }
  });

  // WarungIndieSDK parent iframe mute & pause hooks
  if (global.WarungIndieSDK && typeof global.WarungIndieSDK.onParentCommand === 'function') {
    global.WarungIndieSDK.onParentCommand('mute', function (muted) {
      setMuteState(muted);
    });
    global.WarungIndieSDK.onParentCommand('pause', function (paused) {
      setPauseState(paused);
    });
  }

  // ==================== ANIMATION LOOP ====================
  var lastTs = 0;
  function frame(ts) {
    if (!lastTs) lastTs = ts;
    var dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (dt > 0.05) dt = 0.05;
    if (dt < 0) dt = 0;

    update(dt);
    render();
    global.requestAnimationFrame(frame);
  }

  // ==================== BOOTSTRAP ====================
  Audio.setMuted(!!saveData.muted);
  syncMuteUI();
  syncModeUI();
  updateRealClock();
  updateStartMemory();
  setInterval(updateRealClock, 15000);

  if (global.HorrorShare && typeof global.HorrorShare.attachAuto === 'function') {
    global.HorrorShare.attachAuto({
      title: 'SHIFT KAMAR JENAZAH',
      code: 'ARSIP #09',
      ghostKind: 'morgue_face',
      storageKey: STORAGE_KEY
    });
  }

  global.requestAnimationFrame(frame);
})(window);
