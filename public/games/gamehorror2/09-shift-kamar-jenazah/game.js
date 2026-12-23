/* =========================================================
   SHIFT KAMAR JENAZAH — RS MELATI
   Core Game Engine, Deduction Loop, Peripheral Horror & 2D Canvas
   Zero external dependencies. 60 FPS Potato-Phone Ready.
   ========================================================= */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'kamar_jenazah_v1';
  var Audio = global.MorgueAudio;
  var FX = global.HorrorFX || null;
  var proAudio = (Audio && Audio.pro)
    ? Audio.pro
    : (global.HorrorAudioPro && typeof global.HorrorAudioPro.create === 'function'
      ? global.HorrorAudioPro.create('morgue')
      : null);
  var darkAdapt = FX ? FX.createDarkAdaptation() : null;
  var peripheral = FX ? FX.createPeripheralController() : null;

  // ==================== PERSISTENT SAVE ====================
  var defaultSave = {
    wins: 0,
    hardWins: 0,
    deaths: 0,
    casesSolved: 0,
    muted: false
  };

  function loadSave() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, defaultSave);
      var parsed = JSON.parse(raw);
      return Object.assign({}, defaultSave, parsed);
    } catch (e) {
      return Object.assign({}, defaultSave);
    }
  }

  function persistSave(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  var saveData = loadSave();

  // ==================== DATA POOLS ====================
  var CASE_POOL = [
    { name: 'Tn. Suryadi', age: 62, code: 'RM-2409-11', cause: 'Gagal Jantung', tod: '22:40 WIB' },
    { name: 'Ny. Kartini', age: 54, code: 'RM-2409-14', cause: 'Komplikasi Paru', tod: '23:15 WIB' },
    { name: 'Sdr. Bagas P.', age: 29, code: 'RM-2409-18', cause: 'Kecelakaan Tunggal', tod: '23:50 WIB' },
    { name: 'Nn. Ratna W.', age: 33, code: 'RM-2409-21', cause: 'Tenggelam Sungai', tod: '21:30 WIB' },
    { name: 'Tn. Hendrawan', age: 47, code: 'RM-2409-25', cause: 'Hipotermia Berat', tod: '00:10 WIB' },
    { name: 'Mr. X (Tanpa ID)', age: '±40', code: 'RM-2409-27', cause: 'Ditemukan di Kebun', tod: '00:25 WIB' },
    { name: 'Ny. Sumiyati', age: 68, code: 'RM-2409-30', cause: 'Stroke Hemoragik', tod: '22:05 WIB' },
    { name: 'Sdr. Dimas R.', age: 24, code: 'RM-2409-33', cause: 'Keracunan Akut', tod: '23:42 WIB' },
    { name: 'Mrs. X (Tanpa ID)', age: '±30', code: 'RM-2409-36', cause: 'Kecelakaan Kereta', tod: '00:18 WIB' },
    { name: 'Tn. Wahyudi', age: 58, code: 'RM-2409-41', cause: 'Infeksi Sepsis', tod: '21:55 WIB' }
  ];

  // 6 Randomized Anomaly Clue Types
  var ANOMALY_DEFS = {
    temp_drop: {
      id: 'temp_drop',
      category: 'tag',
      shortTitle: 'Suhu Anjlok 4.2°C',
      logText: 'ANOMALI! Termometer anjlok ke 4.2°C — uap beku keluar dari balik kain kafan!',
      clipText: 'ANOMALI SUHU: 4.2°C (membeku tidak wajar + uap dingin).'
    },
    blood_tag: {
      id: 'blood_tag',
      category: 'tag',
      shortTitle: 'Label Darah & Jam Wafat Ganjil',
      logText: 'ANOMALI! Label jempol basah bercak darah segar — jam wafat berubah "04:00 WIB (BELUM SELESAI)"!',
      clipText: 'ANOMALI LABEL: Cap darah segar, jam wafat tertulis "04:00 WIB".'
    },
    breathing: {
      id: 'breathing',
      category: 'cloth',
      shortTitle: 'Kafan Naik-Turun Bernapas',
      logText: 'ANOMALI! Kain kafan bagian dada naik-turun pelan... terdengar desah napas basah di baliknya!',
      clipText: 'ANOMALI KAFAN: Dada ikut naik-turun perlahan seperti bernapas.'
    },
    pale_finger: {
      id: 'pale_finger',
      category: 'cloth',
      shortTitle: 'Jari Pucat Bergeser 1 cm',
      logText: 'ANOMALI! Ujung jari pucat kaku menyembul 1 cm dari lipatan kafan dan menunjuk tepat ke arahmu!',
      clipText: 'ANOMALI KAFAN: Jari pucat keluar 1 cm dari lipatan dan bergerak.'
    },
    grave_dirt: {
      id: 'grave_dirt',
      category: 'cloth',
      shortTitle: 'Tanah Kuburan Basah & Melati',
      logText: 'ANOMALI! Rembesan tanah kuburan hitam basah & kelopak melati layu merembes dari punggung jenazah!',
      clipText: 'ANOMALI KAFAN: Noda tanah kuburan basah & kelopak melati busuk.'
    },
    kamper_recoil: {
      id: 'kamper_recoil',
      category: 'incense',
      shortTitle: 'Kafan Mengejang Kena Kamper',
      logText: 'ANOMALI! Saat diperciki kamper & air bunga, kain kafan mengejang keras disertai desis parau!',
      clipText: 'ANOMALI KAMPER: Kain bergetar keras & mendesis bau anyir saat diperciki.'
    }
  };

  var TABLE_LABELS = ['MEJA A', 'MEJA B', 'MEJA C'];

  // ==================== DOM REFERENCES ====================
  var el = {
    frame: document.getElementById('phone-frame'),
    flash: document.getElementById('flash-overlay'),
    radarLeft: document.getElementById('radar-left'),
    radarRight: document.getElementById('radar-right'),
    radarTop: document.getElementById('radar-top'),

    // Screens
    screenStart: document.getElementById('screen-start'),
    screenGame: document.getElementById('screen-game'),
    screenGameOver: document.getElementById('screen-gameover'),
    screenVictory: document.getElementById('screen-victory'),

    // Start elements
    realClockBadge: document.getElementById('real-clock-badge'),
    returningMemory: document.getElementById('returning-memory'),
    statsMini: document.getElementById('stats-mini'),
    btnHardMode: document.getElementById('btn-hard-mode'),
    btnStart: document.getElementById('btn-start'),

    // HUD
    hudClock: document.getElementById('hud-clock'),
    hudModeTag: document.getElementById('hud-mode-tag'),
    hudSanityVal: document.getElementById('hud-sanity-val'),
    hudSanityBar: document.getElementById('hud-sanity-bar'),
    hudCluesBadge: document.getElementById('hud-clues-badge'),
    btnMute: document.getElementById('btn-mute'),
    btnHelp: document.getElementById('btn-help'),
    btnClipboard: document.getElementById('btn-clipboard'),
    tabBtns: [
      document.getElementById('tab-table-0'),
      document.getElementById('tab-table-1'),
      document.getElementById('tab-table-2')
    ],
    tabPips: [
      document.getElementById('pips-0'),
      document.getElementById('pips-1'),
      document.getElementById('pips-2')
    ],

    // Viewport
    canvas: document.getElementById('morgue-canvas'),
    bannerTableCode: document.getElementById('banner-table-code'),
    bannerBodyName: document.getElementById('banner-body-name'),
    bannerTemp: document.getElementById('banner-temp'),
    threatBanner: document.getElementById('threat-banner'),
    inspectWrap: document.getElementById('inspect-progress-wrap'),
    inspectLabel: document.getElementById('inspect-progress-label'),
    inspectFill: document.getElementById('inspect-progress-fill'),
    logBox: document.getElementById('log-box'),
    logText: document.getElementById('log-text'),

    // Tools
    btnTag: document.getElementById('btn-tool-tag'),
    btnCloth: document.getElementById('btn-tool-cloth'),
    btnIncense: document.getElementById('btn-tool-incense'),
    btnSeal: document.getElementById('btn-tool-seal'),
    subTag: document.getElementById('sub-tool-tag'),
    subCloth: document.getElementById('sub-tool-cloth'),
    subIncense: document.getElementById('sub-tool-incense'),
    subSeal: document.getElementById('sub-tool-seal'),
    incenseCdBar: document.getElementById('incense-cd-bar'),

    // Modals
    modalClipboard: document.getElementById('modal-clipboard'),
    btnCloseClipboard: document.getElementById('btn-close-clipboard'),
    clipClueCount: document.getElementById('clip-clue-count'),
    clipStatusHint: document.getElementById('clip-status-hint'),
    clipboardCards: document.getElementById('clipboard-cards'),
    clipboardSmudge: document.getElementById('clipboard-smudge'),

    modalSeal: document.getElementById('modal-seal'),
    btnCloseSeal: document.getElementById('btn-close-seal'),
    sealOptions: document.getElementById('seal-options'),
    btnConfirmSeal: document.getElementById('btn-confirm-seal'),

    modalHelp: document.getElementById('modal-help'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    btnResume: document.getElementById('btn-resume'),

    // End screens
    gameoverTitle: document.getElementById('gameover-title'),
    gameoverReason: document.getElementById('gameover-reason'),
    gameoverTruth: document.getElementById('gameover-truth'),
    btnRetry: document.getElementById('btn-retry'),

    victoryDesc: document.getElementById('victory-desc'),
    victoryReport: document.getElementById('victory-report'),
    btnReplay: document.getElementById('btn-replay')
  };

  var ctx = el.canvas.getContext('2d');

  // ==================== GAME STATE ====================
  var state = {
    phase: 'start', // 'start' | 'playing' | 'climax_win' | 'climax_fail' | 'gameover' | 'victory'
    hardMode: false,
    paused: false,
    clipboardOpen: false,
    sealOpen: false,

    elapsed: 0,
    shiftMinutes: 0, // 0 = 01:00, 180 = 04:00
    sanity: 100,
    activeTable: 0,
    possessedIndex: 0,
    bodies: [],
    discoveredClues: [], // array of anomaly IDs found on possessed body
    selectedSealTarget: -1,

    // Active inspection animation
    inspectAction: null, // { type: 'tag'|'cloth', table, elapsed, duration }
    incenseCooldown: 0,
    incenseMaxCooldown: 4.0,
    incenseFxTimer: 0,
    recoilFxTimer: 0,

    // Peripheral horror system
    threat: null, // { type: 'locker_left'|'locker_right'|'ceiling'|'situp', age, maxAge, pan, flinched }
    nextThreatTimer: 9.5,
    silenceTelegraphTimer: 0,
    pendingThreatType: null,
    situpDropFx: 0, // brief animation when background figure slams flat
    lockerLeftOpen: 0,
    lockerRightOpen: 0,

    // Atmosphere & particles
    neonBrightness: 1,
    neonFlickerTimer: 2.5,
    neonBlackoutTimer: 0,
    nextBlackoutTimer: 16.0,
    falseCueTimer: 11.0,
    possessedStirTimer: 0,
    tension: 0.08,
    heartbeatTimer: 1.2,
    breathCycle: 0,
    particles: [],
    mistMotes: [],

    // Climax animation
    climaxTimer: 0,
    climaxDuration: 3.2,
    climaxReason: '',

    // Meta-horror
    lastTabSwitchLog: 0,
    banishedCount: 0
  };

  // ==================== UTILITY FUNCTIONS ====================
  function fillRoundRect(c, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad);
    c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad);
    c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y);
    c.closePath();
    c.fill();
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function formatShiftClock(mins) {
    var total = 60 + Math.floor(Math.max(0, Math.min(180, mins)));
    var hh = Math.floor(total / 60);
    var mm = total % 60;
    return pad2(hh) + ':' + pad2(mm);
  }

  function updateRealClock() {
    var d = new Date();
    el.realClockBadge.textContent = pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ' WIB';
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = copy[i];
      copy[i] = copy[j];
      copy[j] = t;
    }
    return copy;
  }

  function flashScreen(type, durationMs) {
    el.flash.className = 'flash-overlay flash-' + type;
    setTimeout(function () {
      el.flash.className = 'flash-overlay';
    }, durationMs || 180);
  }

  function setLog(text, style) {
    el.logText.textContent = text;
    el.logBox.className = 'log-box' + (style ? ' log-' + style : '');
  }

  function switchScreen(name) {
    el.screenStart.classList.toggle('active', name === 'start');
    el.screenGame.classList.toggle('active', name === 'game');
    el.screenGameOver.classList.toggle('active', name === 'gameover');
    el.screenVictory.classList.toggle('active', name === 'victory');
  }

  function updateStartMemory() {
    var msg = '';
    var d = new Date();
    var hr = d.getHours();
    if (saveData.deaths > 0 && saveData.wins === 0) {
      msg = 'Catatan RS Melati: ' + saveData.deaths + ' petugas sebelumnya gagal keluar dari Ruang Pemulasaraan. Salah satu loker masih terbuka sedikit.';
    } else if (saveData.wins > 0) {
      msg = 'Selamat datang kembali. Kamu sudah menyegel ' + saveData.casesSolved + ' jenazah berisi' +
        (saveData.hardWins > 0 ? ' (' + saveData.hardWins + 'x Malam Jumat)' : '') +
        '. Jam HP-mu menunjukkan ' + pad2(hr) + ':' + pad2(d.getMinutes()) + ' — ruang dingin sudah menunggumu.';
    } else if (hr >= 22 || hr < 5) {
      msg = 'Jam menunjukkan ' + pad2(hr) + ':' + pad2(d.getMinutes()) + ' WIB. Malam yang tepat untuk jaga di Ruang Pemulasaraan.';
    }

    if (msg) {
      el.returningMemory.textContent = msg;
      el.returningMemory.classList.remove('hidden');
    } else {
      el.returningMemory.classList.add('hidden');
    }

    if (saveData.wins > 0 || saveData.deaths > 0) {
      el.statsMini.textContent = 'Tersegel: ' + saveData.wins + ' • Gagal: ' + saveData.deaths;
    } else {
      el.statsMini.textContent = '';
    }
  }

  function syncMuteUI() {
    var muted = Audio.getMuted();
    el.btnMute.textContent = muted ? '🔇' : '🔊';
    el.btnMute.setAttribute('aria-label', muted ? 'Nyalakan Suara' : 'Bisukan Suara');
  }

  function syncHardModeUI() {
    el.btnHardMode.classList.toggle('hard-active', state.hardMode);
    el.btnHardMode.setAttribute('aria-pressed', state.hardMode ? 'true' : 'false');
    el.btnHardMode.querySelector('.mode-label').textContent = state.hardMode
      ? 'MODE: SHIFT MALAM JUMAT (HARD)'
      : 'MODE: SHIFT BIASA';
    el.btnHardMode.querySelector('.mode-sub').textContent = state.hardMode
      ? 'Gangguan agresif & waktu cepat'
      : 'Ketuk untuk Shift Malam Jumat';
  }

  // ==================== CANVAS SIZING (<= 360px CAP) ====================
  var CW = 340;
  var CH = 400;

  function resizeCanvas() {
    var rect = el.canvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    // Cap logical resolution width at 340px (DPR <= 1) for locked 60 FPS on potato phones
    CW = Math.min(340, Math.max(260, Math.round(rect.width)));
    CH = Math.min(460, Math.max(280, Math.round((rect.height / rect.width) * CW)));
    el.canvas.width = CW;
    el.canvas.height = CH;
  }

  function initMistMotes() {
    state.mistMotes = [];
    for (var i = 0; i < 24; i++) {
      state.mistMotes.push({
        x: Math.random() * CW,
        y: Math.random() * CH,
        r: 1 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 7,
        vy: -3 - Math.random() * 6,
        alpha: 0.08 + Math.random() * 0.18
      });
    }
  }

  // ==================== NEW SHIFT SETUP ====================
  function generateShift() {
    var picked = shuffle(CASE_POOL).slice(0, 3);
    state.possessedIndex = Math.floor(Math.random() * 3);

    // Pick 3 randomized anomalies for the possessed body (covering Tag, Cloth, Kamper)
    var tagPool = ['temp_drop', 'blood_tag'];
    var clothPool = ['breathing', 'pale_finger', 'grave_dirt'];
    var chosenTagAnomaly = tagPool[Math.floor(Math.random() * tagPool.length)];
    var chosenClothAnomaly = clothPool[Math.floor(Math.random() * clothPool.length)];
    var chosenIncenseAnomaly = 'kamper_recoil';

    state.bodies = picked.map(function (c, idx) {
      var isPossessed = idx === state.possessedIndex;
      var normalTemp = (14.4 + Math.random() * 4.1).toFixed(1);
      var dispTemp = normalTemp;
      if (isPossessed && chosenTagAnomaly === 'temp_drop') {
        dispTemp = '4.2';
      } else if (isPossessed && chosenTagAnomaly === 'blood_tag') {
        dispTemp = (12.8 + Math.random() * 1.4).toFixed(1);
      }

      return {
        index: idx,
        tableLabel: TABLE_LABELS[idx],
        name: c.name,
        age: c.age,
        code: c.code,
        cause: c.cause,
        tod: (isPossessed && chosenTagAnomaly === 'blood_tag') ? '04:00 WIB (BELUM SELESAI)' : c.tod,
        temp: dispTemp,
        isPossessed: isPossessed,
        tagAnomaly: isPossessed ? chosenTagAnomaly : null,
        clothAnomaly: isPossessed ? chosenClothAnomaly : null,
        incenseAnomaly: isPossessed ? chosenIncenseAnomaly : null,
        checkedTag: false,
        checkedCloth: false,
        checkedIncense: false,
        anomaliesFound: [] // list of anomaly IDs discovered on this table
      };
    });

    state.phase = 'playing';
    state.paused = false;
    state.clipboardOpen = false;
    state.sealOpen = false;
    state.elapsed = 0;
    state.shiftMinutes = 0;
    state.sanity = 100;
    state.activeTable = 0;
    state.discoveredClues = [];
    state.selectedSealTarget = -1;
    state.inspectAction = null;
    state.incenseCooldown = 0;
    state.incenseMaxCooldown = state.hardMode ? 5.2 : 3.9;
    state.incenseFxTimer = 0;
    state.recoilFxTimer = 0;
    state.threat = null;
    state.pendingThreatType = null;
    state.silenceTelegraphTimer = 0;
    state.nextThreatTimer = state.hardMode ? 7.5 : 11.5;
    state.situpDropFx = 0;
    state.lockerLeftOpen = 0;
    state.lockerRightOpen = 0;
    state.neonBrightness = 1;
    state.neonFlickerTimer = 2.0;
    state.neonBlackoutTimer = 0;
    state.nextBlackoutTimer = state.hardMode ? 11.5 : 17.5;
    state.falseCueTimer = state.hardMode ? 8.5 : 13.0;
    state.possessedStirTimer = 0;
    state.tension = 0.08;
    state.heartbeatTimer = 1.4;
    state.breathCycle = 0;
    state.particles = [];
    state.banishedCount = 0;
    if (peripheral) peripheral.reset();

    el.hudModeTag.classList.toggle('hidden', !state.hardMode);
    el.modalClipboard.classList.add('hidden');
    el.modalSeal.classList.add('hidden');
    el.modalHelp.classList.add('hidden');
    el.clipboardSmudge.classList.add('hidden');
    el.threatBanner.classList.add('hidden');
    el.inspectWrap.classList.add('hidden');
    clearRadars();

    switchScreen('game');
    resizeCanvas();
    initMistMotes();
    refreshAllUI();

    setLog('Shift 01:00 dimulai. Satu dari tiga jenazah ini BERISI. Periksa label suhu, kain kafan, & reaksi kamper.', null);
    document.title = '01:00 — Ruang Pemulasaraan';
    Audio.unlock();
    Audio.setDreadLevel(0.1);
    if (proAudio) {
      proAudio.setInfrasound(0.1);
    }
    Audio.playTrayClink();
  }

  // ==================== UI SYNC ====================
  function clearRadars() {
    el.radarLeft.className = 'audio-radar radar-left';
    el.radarRight.className = 'audio-radar radar-right';
    el.radarTop.className = 'audio-radar radar-top';
  }

  function updateRadars() {
    clearRadars();
    if (!state.threat) return;
    var t = state.threat.type;
    if (t === 'locker_left') {
      el.radarLeft.classList.add('active');
    } else if (t === 'locker_right') {
      el.radarRight.classList.add('active');
    } else if (t === 'ceiling') {
      el.radarTop.classList.add('active');
    } else if (t === 'situp') {
      el.radarRight.classList.add('active', 'cold');
    }
  }

  function refreshAllUI() {
    var body = state.bodies[state.activeTable];
    if (!body) return;

    // Clock & Sanity
    el.hudClock.textContent = formatShiftClock(state.shiftMinutes);
    var s = Math.max(0, Math.round(state.sanity));
    el.hudSanityVal.textContent = s + '%';
    el.hudSanityBar.style.width = s + '%';
    el.hudSanityBar.className = 'sanity-bar' + (s <= 30 ? ' danger' : s <= 60 ? ' warn' : '');

    // Clue count
    var clueCount = state.discoveredClues.length;
    el.hudCluesBadge.textContent = clueCount + '/3';

    // Table tabs & pips
    for (var i = 0; i < 3; i++) {
      var b = state.bodies[i];
      var btn = el.tabBtns[i];
      btn.classList.toggle('active', i === state.activeTable);
      btn.classList.toggle('has-anomaly', b.anomaliesFound.length > 0);

      var p1 = b.checkedTag ? (b.tagAnomaly ? '!' : '✓') : '•';
      var p2 = b.checkedCloth ? (b.clothAnomaly ? '!' : '✓') : '•';
      var p3 = b.checkedIncense ? (b.incenseAnomaly ? '!' : '✓') : '•';
      el.tabPips[i].textContent = p1 + p2 + p3;
    }

    // Active table banner
    el.bannerTableCode.textContent = body.tableLabel;
    el.bannerBodyName.textContent = body.checkedTag
      ? body.name + ' (' + body.code + ')'
      : 'Identitas belum diperiksa';

    el.bannerTemp.className = 'banner-temp';
    if (!body.checkedTag) {
      el.bannerTemp.textContent = '--.-°C';
    } else {
      el.bannerTemp.textContent = body.temp + '°C';
      if (body.tagAnomaly === 'temp_drop') {
        el.bannerTemp.classList.add('cold-anomaly');
      } else if (body.tagAnomaly === 'blood_tag') {
        el.bannerTemp.classList.add('blood-anomaly');
      }
    }

    // Tool buttons state
    var busy = !!state.inspectAction || state.phase !== 'playing';
    el.btnTag.disabled = busy;
    el.btnCloth.disabled = busy;
    el.btnIncense.disabled = busy || state.incenseCooldown > 0;

    el.btnTag.className = 'tool-btn' + (body.checkedTag ? (body.tagAnomaly ? ' done-anomaly' : ' done-ok') : '');
    el.subTag.textContent = body.checkedTag
      ? (body.tagAnomaly ? 'ANOMALI DITEMUKAN!' : body.temp + '°C • Wajar')
      : 'Termometer IR';

    el.btnCloth.className = 'tool-btn' + (body.checkedCloth ? (body.clothAnomaly ? ' done-anomaly' : ' done-ok') : '');
    el.subCloth.textContent = body.checkedCloth
      ? (body.clothAnomaly ? 'ANOMALI DITEMUKAN!' : 'Kafan tenang')
      : 'Cek lipatan';

    var threatActive = !!state.threat;
    el.btnIncense.className = 'tool-btn tool-incense' + (threatActive && state.incenseCooldown <= 0 ? ' urgent' : '');
    if (state.incenseCooldown > 0) {
      el.subIncense.textContent = 'Siap ' + state.incenseCooldown.toFixed(1) + 'd';
      var pct = Math.min(100, (state.incenseCooldown / state.incenseMaxCooldown) * 100);
      el.incenseCdBar.style.width = pct + '%';
    } else {
      el.incenseCdBar.style.width = '0%';
      if (threatActive) {
        el.subIncense.textContent = 'USIR GANGGUAN!';
      } else if (body.checkedIncense) {
        el.subIncense.textContent = body.incenseAnomaly ? 'REAKSI GANJIL!' : 'Tenangkan ruang';
      } else {
        el.subIncense.textContent = 'Usir / Uji Reaksi';
      }
    }

    // Seal button
    var canSeal = clueCount >= 2 && !busy;
    el.btnSeal.className = 'tool-btn tool-seal' + (clueCount < 2 ? ' locked' : '');
    el.btnSeal.disabled = busy;
    el.subSeal.textContent = clueCount < 2
      ? 'Butuh ' + (2 - clueCount) + ' bukti lagi'
      : (clueCount >= 3 ? '3/3 Bukti — Siap Segel!' : '2/3 Bukti — Bisa Segel');

    // Threat banner
    if (state.threat) {
      el.threatBanner.classList.remove('hidden');
      if (state.threat.type === 'locker_left') {
        el.threatBanner.textContent = '⚠ LOKER KIRI TERBUKA — ADA YANG MENGINTIP!';
      } else if (state.threat.type === 'locker_right') {
        el.threatBanner.textContent = '⚠ LOKER KANAN BERDERIT — JARI MENAHAN PINTU!';
      } else if (state.threat.type === 'ceiling') {
        el.threatBanner.textContent = '⚠ PANTULAN NEON DI ATAS — SEGERA PERCIKKAN KAMPER!';
      } else if (state.threat.type === 'situp') {
        el.threatBanner.textContent = '⚠ SOSOK DI SUDUT RUANG DUDUK SETENGAH BADAN!';
      }
    } else {
      el.threatBanner.classList.add('hidden');
    }

    updateRadars();
    if (state.clipboardOpen) {
      renderClipboard();
    }
  }

  // ==================== CLIPBOARD & SEAL MODALS ====================
  function renderClipboard() {
    var count = state.discoveredClues.length;
    el.clipClueCount.textContent = count + ' / 3';
    el.clipStatusHint.textContent = count >= 2
      ? 'Siap Tandai & Segel!'
      : 'Kumpulkan min. 2 bukti';

    var html = '';
    for (var i = 0; i < 3; i++) {
      var b = state.bodies[i];
      var hasAnom = b.anomaliesFound.length > 0;
      html += '<div class="clip-card' + (hasAnom ? ' suspect' : '') + '">';
      html += '<div class="clip-card-head">';
      html += '<strong>' + b.tableLabel + (b.checkedTag ? ' — ' + b.name : ' — [Belum Cek Label]') + '</strong>';
      html += '<button type="button" class="btn-jump-table" data-jump="' + i + '">Buka</button>';
      html += '</div>';

      if (b.checkedTag) {
        html += '<div class="clip-meta-line">No: ' + b.code + ' • Usia: ' + b.age + ' • ' + b.cause + ' • Wafat: ' + b.tod + '</div>';
      }

      html += '<ul class="clip-findings">';
      // Tag finding
      if (!b.checkedTag) {
        html += '<li class="pending">• Label &amp; Suhu: Belum diperiksa</li>';
      } else if (b.tagAnomaly) {
        html += '<li class="anomaly">• ' + ANOMALY_DEFS[b.tagAnomaly].clipText + '</li>';
      } else {
        html += '<li class="normal">• Label &amp; Suhu: ' + b.temp + '°C (Wajar, catatan sesuai)</li>';
      }

      // Cloth finding
      if (!b.checkedCloth) {
        html += '<li class="pending">• Kain Kafan: Belum diperiksa</li>';
      } else if (b.clothAnomaly) {
        html += '<li class="anomaly">• ' + ANOMALY_DEFS[b.clothAnomaly].clipText + '</li>';
      } else {
        html += '<li class="normal">• Kain Kafan: Kering, kaku, tidak ada pergerakan.</li>';
      }

      // Incense finding
      if (!b.checkedIncense) {
        html += '<li class="pending">• Uji Kamper &amp; Air Bunga: Belum diuji</li>';
      } else if (b.incenseAnomaly) {
        html += '<li class="anomaly">• ' + ANOMALY_DEFS[b.incenseAnomaly].clipText + '</li>';
      } else {
        html += '<li class="normal">• Uji Kamper: Aroma tenang, jenazah tidak bereaksi.</li>';
      }
      html += '</ul></div>';
    }
    el.clipboardCards.innerHTML = html;

    // Bind jump buttons
    var jumps = el.clipboardCards.querySelectorAll('[data-jump]');
    for (var j = 0; j < jumps.length; j++) {
      jumps[j].addEventListener('click', function () {
        var idx = parseInt(this.getAttribute('data-jump'), 10);
        closeClipboard();
        selectTable(idx);
      });
    }

    // Peripheral horror smudge when threat active while viewing clipboard
    el.clipboardSmudge.classList.toggle('hidden', !state.threat);
  }

  function openClipboard() {
    if (state.phase !== 'playing' || state.paused) return;
    state.clipboardOpen = true;
    renderClipboard();
    el.modalClipboard.classList.remove('hidden');
    Audio.playClothRustle();
  }

  function closeClipboard() {
    state.clipboardOpen = false;
    el.modalClipboard.classList.add('hidden');
    // Peripheral creepiness: if situp was lurking, drop it flat right when clipboard closes!
    if (state.threat && state.threat.type === 'situp') {
      dismissSitup();
    }
  }

  function openSealModal() {
    if (state.phase !== 'playing' || state.paused) return;
    if (state.discoveredClues.length < 2) {
      setLog('Belum cukup bukti! Kumpulkan minimal 2 bukti anomali sebelum menyegel jenazah.', 'amber');
      Audio.playTrayClink();
      return;
    }

    state.sealOpen = true;
    // Default select the table with the most anomalies found, or activeTable
    var bestIdx = state.activeTable;
    var bestAnom = -1;
    for (var i = 0; i < 3; i++) {
      if (state.bodies[i].anomaliesFound.length > bestAnom) {
        bestAnom = state.bodies[i].anomaliesFound.length;
        bestIdx = i;
      }
    }
    state.selectedSealTarget = bestIdx;
    renderSealOptions();
    el.modalSeal.classList.remove('hidden');
    Audio.playPelogChime(false, 0);
  }

  function renderSealOptions() {
    var html = '';
    for (var i = 0; i < 3; i++) {
      var b = state.bodies[i];
      var anomCount = b.anomaliesFound.length;
      var selected = i === state.selectedSealTarget;
      html += '<button type="button" class="seal-opt-btn' + (selected ? ' selected' : '') + '" data-seal-idx="' + i + '">';
      html += '<div class="seal-opt-main">';
      html += '<strong>' + b.tableLabel + ' — ' + (b.checkedTag ? b.name : 'Belum Cek Label') + '</strong>';
      html += '<span>' + (anomCount > 0 ? anomCount + ' bukti anomali tercatat' : 'Tidak ada bukti anomali') + '</span>';
      html += '</div>';
      html += '<span class="seal-opt-badge' + (anomCount > 0 ? ' hot' : '') + '">' + anomCount + ' BUKTI</span>';
      html += '</button>';
    }
    el.sealOptions.innerHTML = html;
    el.btnConfirmSeal.disabled = state.selectedSealTarget < 0;

    var btns = el.sealOptions.querySelectorAll('[data-seal-idx]');
    for (var k = 0; k < btns.length; k++) {
      btns[k].addEventListener('click', function () {
        state.selectedSealTarget = parseInt(this.getAttribute('data-seal-idx'), 10);
        Audio.playTrayClink();
        renderSealOptions();
      });
    }
  }

  function closeSealModal() {
    state.sealOpen = false;
    el.modalSeal.classList.add('hidden');
  }

  function triggerFailClimax(reason, durationSec) {
    state.phase = 'climax_fail';
    state.climaxTimer = 0;
    state.climaxDuration = durationSec || 1.65;
    state.climaxReason = reason;
    Audio.playJumpscareStinger();
    if (proAudio) {
      proAudio.playVocalHorror('shriek_scare', 0, 0.08, -0.22, 1.12);
    }
    if (FX) {
      FX.triggerCinematicScare({ kind: 'morgue_face', durationMs: 920 });
    }
    if (darkAdapt) {
      darkAdapt.triggerFlash(0.88);
    }
    Audio.vibrate([120, 40, 220, 40, 260], el.frame, 'lg');
    flashScreen('red', 420);
  }

  function confirmFinalSeal() {
    if (state.selectedSealTarget < 0 || state.phase !== 'playing') return;
    var chosen = state.selectedSealTarget;
    closeSealModal();
    closeClipboard();
    state.activeTable = chosen;
    state.threat = null;
    clearRadars();
    el.threatBanner.classList.add('hidden');

    if (chosen === state.possessedIndex) {
      // VICTORY CLIMAX! Vacuum silence sucks room dead quiet right as prayer begins
      state.phase = 'climax_win';
      state.climaxTimer = 0;
      state.climaxDuration = 3.2;
      state.possessedStirTimer = 1.6;
      setLog('DOA PENUTUP DIBACAKAN... Kain kafan ' + TABLE_LABELS[chosen] + ' mengejang lalu tenang selamanya!', 'amber');
      document.title = 'MENYEGEL JENAZAH...';
      if (proAudio) {
        proAudio.triggerVacuumSilence(1.4, Audio.getAmbientGain ? Audio.getAmbientGain() : null);
        proAudio.playVocalHorror('guttural_groan', 0, -0.1, -0.35, 0.85);
      }
      Audio.playBanishmentChord();
      if (darkAdapt) {
        darkAdapt.triggerFlash(0.75);
      }
      Audio.vibrate([60, 40, 120], el.frame, 'md');
      flashScreen('gold', 380);
      spawnParticles(CW * 0.5, CH * 0.62, 34, 'gold');
    } else {
      // WRONG BODY -> TERRIFYING WAKE-UP SCARE!
      setLog('SALAH SEGEL! Lampu padam... dari arah ' + TABLE_LABELS[state.possessedIndex] + ' terdengar kain kafan robek!', 'anomaly');
      document.title = 'IA BANGUN.';
      triggerFailClimax(
        'Kamu menyegel ' + TABLE_LABELS[chosen] + ' yang tidak bersalah. Entitas di ' +
        TABLE_LABELS[state.possessedIndex] + ' terbangun tepat di belakang punggungmu.',
        1.65
      );
    }
    refreshAllUI();
  }

  // ==================== ROUTINE ACTIONS ====================
  function selectTable(idx) {
    if (state.phase !== 'playing' || state.paused || state.inspectAction) return;
    if (idx === state.activeTable) return;
    state.activeTable = idx;
    Audio.playTrayClink();

    // Peripheral horror reaction: if background sit-up was active, it slams flat the instant you react!
    if (state.threat && state.threat.type === 'situp') {
      dismissSitup();
    }

    var b = state.bodies[idx];
    setLog('Berpindah ke ' + b.tableLabel + (b.checkedTag ? ' (' + b.name + ').' : '. Kain kafan dingin di bawah cahaya neon.'), null);
    refreshAllUI();
  }

  function startInspect(type) {
    if (state.phase !== 'playing' || state.paused || state.inspectAction) return;
    var dur = type === 'tag' ? 0.85 : 1.15;
    state.inspectAction = {
      type: type,
      table: state.activeTable,
      elapsed: 0,
      duration: dur
    };
    el.inspectWrap.classList.remove('hidden');
    el.inspectLabel.textContent = type === 'tag' ? 'MEMINDAI LABEL & SUHU IR...' : 'MEMERIKSA LIPATAN KAIN KAFAN...';
    el.inspectFill.style.width = '0%';

    if (type === 'tag') {
      Audio.playGloveSnap();
    } else {
      Audio.playClothRustle();
    }
    refreshAllUI();
  }

  function recordAnomaly(body, anomalyId) {
    if (body.anomaliesFound.indexOf(anomalyId) === -1) {
      body.anomaliesFound.push(anomalyId);
    }
    if (state.discoveredClues.indexOf(anomalyId) === -1) {
      state.discoveredClues.push(anomalyId);
    }
  }

  function finishInspect(action) {
    var body = state.bodies[action.table];
    el.inspectWrap.classList.add('hidden');
    state.inspectAction = null;

    if (action.type === 'tag') {
      body.checkedTag = true;
      if (body.tagAnomaly) {
        recordAnomaly(body, body.tagAnomaly);
        var def = ANOMALY_DEFS[body.tagAnomaly];
        Audio.playThermometerBeep(true);
        Audio.playPelogChime(true, 0);
        if (proAudio) {
          var wSide = Math.random() < 0.5 ? -0.95 : 0.95;
          proAudio.playVocalHorror('whisper_close', wSide, 0.12, 0.72, 0.85);
        }
        Audio.vibrate([40, 30, 80], el.frame, 'sm');
        flashScreen(body.tagAnomaly === 'temp_drop' ? 'cold' : 'red', 220);
        setLog(def.logText, 'anomaly');
      } else {
        Audio.playThermometerBeep(false);
        var extra = state.hardMode && Math.random() < 0.35
          ? ' (Terdengar tetesan air pipa — suhu tetap wajar.)'
          : ' (Catatan & suhu normal.)';
        setLog(body.tableLabel + ': ' + body.name + ', ' + body.temp + '°C, wafat ' + body.tod + '.' + extra, null);
      }
    } else if (action.type === 'cloth') {
      body.checkedCloth = true;
      if (body.clothAnomaly) {
        recordAnomaly(body, body.clothAnomaly);
        state.possessedStirTimer = 1.65;
        var cdef = ANOMALY_DEFS[body.clothAnomaly];
        Audio.playWetBreath(0);
        if (proAudio) {
          var vType = body.clothAnomaly === 'breathing' ? 'guttural_groan' : 'whisper_close';
          proAudio.playVocalHorror(vType, 0, -0.15, -0.32, 0.92);
        }
        Audio.vibrate([55, 35, 95], el.frame, 'md');
        flashScreen('red', 200);
        setLog(cdef.logText, 'anomaly');
      } else {
        Audio.playClothRustle();
        if (proAudio && state.tension > 0.45 && Math.random() < 0.35) {
          proAudio.playVocalHorror('distant_sob', Math.random() < 0.5 ? -1.8 : 1.8, 0.1, 1.4, 0.55);
        }
        setLog(body.tableLabel + ': Lipatan kain kafan kering, kaku, dan tidak menunjukkan pergerakan.', null);
      }
    }

    refreshAllUI();
  }

  function useKamperAndFlowerWater() {
    if (state.phase !== 'playing' || state.paused || state.inspectAction || state.incenseCooldown > 0) return;

    state.incenseCooldown = state.incenseMaxCooldown;
    state.incenseFxTimer = 1.4;
    var body = state.bodies[state.activeTable];

    // Priority 1: Banish active peripheral haunting!
    if (state.threat) {
      var tType = state.threat.type;
      state.threat = null;
      state.banishedCount++;
      state.sanity = Math.min(100, state.sanity + (state.hardMode ? 7 : 10));
      clearRadars();
      Audio.playKamperSprinkle(true);
      Audio.vibrate(35, el.frame, 'sm');
      flashScreen('cold', 180);
      spawnParticles(CW * 0.5, CH * 0.42, 26, 'kamper');

      if (tType === 'locker_left' || tType === 'locker_right') {
        Audio.playLockerBang(tType === 'locker_left' ? -0.75 : 0.75);
        if (proAudio) {
          proAudio.playVocalHorror('guttural_groan', tType === 'locker_left' ? -1.3 : 1.3, 0.05, -0.5, 0.72);
        }
        setLog('Percikan air bunga & kamper memaksa pintu loker terbanting menutup! Ruang kembali dingin tenang.', 'amber');
      } else if (tType === 'ceiling') {
        if (darkAdapt) darkAdapt.triggerFlash(0.55);
        setLog('Aroma kamper membubung ke neon — bayangan pantulan di langit-langit lenyap seketika.', 'amber');
      } else {
        state.situpDropFx = 0.5;
        setLog('Sosok di sudut ruang roboh mendatar begitu bau kamper & melati menyebar!', 'amber');
      }
      refreshAllUI();
      return;
    }

    // Priority 2: Test active mortuary table body with Kamper & Air Bunga
    body.checkedIncense = true;
    spawnParticles(CW * 0.5, CH * 0.64, 22, 'kamper');

    if (body.incenseAnomaly) {
      recordAnomaly(body, body.incenseAnomaly);
      state.recoilFxTimer = 1.6;
      state.possessedStirTimer = 2.0;
      Audio.playKamperSprinkle(false);
      Audio.playWetBreath(0);
      Audio.playPelogChime(true, 0);
      if (proAudio) {
        proAudio.playVocalHorror('guttural_groan', 0, -0.1, -0.28, 0.98);
      }
      Audio.vibrate([50, 30, 110], el.frame, 'md');
      flashScreen('red', 230);
      spawnParticles(CW * 0.5, CH * 0.64, 18, 'smoke');
      setLog(ANOMALY_DEFS[body.incenseAnomaly].logText, 'anomaly');
    } else {
      state.sanity = Math.min(100, state.sanity + 3);
      Audio.playKamperSprinkle(false);
      setLog(body.tableLabel + ': Bau kamper & melati menenangkan ruang. Jenazah ini tidak menunjukkan reaksi ganjil.', null);
    }

    refreshAllUI();
  }

  function dismissSitup() {
    if (!state.threat || state.threat.type !== 'situp') return;
    state.threat = null;
    state.situpDropFx = 0.55;
    clearRadars();
    Audio.playClothRustle();
    setLog('Begitu matamu menoleh, sosok kain kafan di sudut belakang langsung roboh mendatar... seperti tak pernah bergerak.', 'amber');
    refreshAllUI();
  }

  // Direct canvas tap interaction (flinch/dismiss peripheral horror)
  function handleCanvasTap(ev) {
    if (state.phase !== 'playing' || state.paused) return;
    if (!state.threat) return;

    if (state.threat.type === 'situp') {
      dismissSitup();
      return;
    }

    if (!state.threat.flinched) {
      state.threat.flinched = true;
      Audio.playWhisper(state.threat.pan);
      Audio.vibrate(25, el.frame, 'sm');
      setLog('Ia mundur sejenak ke bayangan, tapi belum pergi! Tekan KAMPER & AIR BUNGA untuk mengusirnya!', 'anomaly');
    }
  }

  // ==================== PERIPHERAL HORROR DIRECTOR ====================
  function scheduleNextThreat() {
    var progress = state.shiftMinutes / 180; // 0 -> 1
    var baseMin = state.hardMode ? 9.5 : 13.5;
    var baseMax = state.hardMode ? 14.5 : 20.0;
    var accel = 1 - progress * 0.34;
    state.nextThreatTimer = (baseMin + Math.random() * (baseMax - baseMin)) * accel;
  }

  function spawnPeripheralThreat(type) {
    var pan = type === 'locker_left' ? -0.85 : type === 'locker_right' ? 0.85 : 0;
    state.threat = {
      type: type,
      age: 0,
      maxAge: type === 'situp' ? 8.5 : (state.hardMode ? 11.5 : 14.5),
      pan: pan,
      flinched: false
    };

    if (type === 'locker_left' || type === 'locker_right') {
      Audio.playLockerBang(pan);
      Audio.playWhisper(pan);
      if (proAudio) {
        proAudio.playVocalHorror('whisper_close', pan * 1.25, 0.1, 0.25, 0.92);
        proAudio.playSpatialKnock(pan * 1.4, 0.0, -0.45, 2, 0.8);
      }
      Audio.vibrate([45, 30, 70], el.frame, 'sm');
      setLog(
        type === 'locker_left'
          ? 'BRAK! Pintu loker dingin di KIRI terbuka perlahan... sepasang mata pucat mengintip!'
          : 'KREEEK! Pintu loker baja di KANAN berderit — jari pucat menahan celah pintu!',
        'anomaly'
      );
      document.title = 'LOKER TERBUKA — RS Melati';
    } else if (type === 'ceiling') {
      Audio.pulseNeonBuzz(1);
      Audio.playPelogChime(true, 0);
      state.neonBlackoutTimer = 0.28;
      if (proAudio) {
        proAudio.playVocalHorror('distant_sob', 0, 1.5, -0.2, 0.88);
      }
      Audio.vibrate(40, el.frame, 'sm');
      setLog('Lampu neon berkedip liar! Ada bayangan menatap terbalik dari pantulan langit-langit!', 'anomaly');
      document.title = 'LIHAT KE ATAS — RS Melati';
    } else if (type === 'situp') {
      Audio.playWetBreath(0.65);
      if (proAudio) {
        proAudio.playVocalHorror('distant_sob', 1.25, -0.05, 0.78, 0.76);
      }
      setLog('Di ujung penglihatanmu... kain kafan di meja belakang perlahan duduk setengah badan.', 'amber');
    }

    refreshAllUI();
  }

  // ==================== PARTICLES ====================
  function spawnParticles(x, y, count, kind) {
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 16 + Math.random() * 52;
      state.particles.push({
        x: x + (Math.random() - 0.5) * 36,
        y: y + (Math.random() - 0.5) * 20,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (kind === 'smoke' ? 24 : 18),
        life: 0.7 + Math.random() * 0.9,
        maxLife: 1.5,
        size: 2 + Math.random() * 3.5,
        kind: kind
      });
    }
  }

  // ==================== ENDINGS ====================
  function triggerGameOver(title, reason) {
    state.phase = 'gameover';
    saveData.deaths++;
    persistSave(saveData);
    Audio.setDreadLevel(0.2);

    var trueBody = state.bodies[state.possessedIndex];
    el.gameoverTitle.textContent = title;
    el.gameoverReason.textContent = reason;

    var anomList = [
      ANOMALY_DEFS[trueBody.tagAnomaly].shortTitle,
      ANOMALY_DEFS[trueBody.clothAnomaly].shortTitle,
      ANOMALY_DEFS[trueBody.incenseAnomaly].shortTitle
    ];

    el.gameoverTruth.innerHTML =
      '<strong>JENAZAH YANG SEBENARNYA BERISI:</strong> ' + trueBody.tableLabel + ' (' + trueBody.name + ')' +
      '<ul>' +
      '<li>' + anomList[0] + '</li>' +
      '<li>' + anomList[1] + '</li>' +
      '<li>' + anomList[2] + '</li>' +
      '</ul>';

    document.title = 'SHIFT TERHENTI — RS Melati';
    switchScreen('gameover');
    updateStartMemory();
  }

  function triggerVictory() {
    state.phase = 'victory';
    saveData.wins++;
    saveData.casesSolved++;
    if (state.hardMode) saveData.hardWins++;
    persistSave(saveData);
    Audio.setDreadLevel(0);

    var trueBody = state.bodies[state.possessedIndex];
    el.victoryDesc.textContent = 'Entitas yang menumpangi ' + trueBody.tableLabel + ' (' + trueBody.name +
      ') berhasil disegel sebelum pukul 04:00 WIB. Ruang pemulasaraan kembali hening.';

    el.victoryReport.innerHTML =
      '<strong>LAPORAN SHIFT SELESAI' + (state.hardMode ? ' (MALAM JUMAT)' : '') + '</strong>' +
      '<ul>' +
      '<li>Waktu Segel: <strong>' + formatShiftClock(state.shiftMinutes) + ' WIB</strong></li>' +
      '<li>Bukti Anomali Terkumpul: <strong>' + state.discoveredClues.length + ' / 3</strong></li>' +
      '<li>Sisa Kewarasan: <strong>' + Math.round(state.sanity) + '%</strong></li>' +
      '<li>Gangguan Diusir: <strong>' + state.banishedCount + ' kali</strong></li>' +
      '</ul>';

    document.title = '04:00 SUBUH — Shift Selesai';
    switchScreen('victory');
    updateStartMemory();
  }

  // ==================== MAIN UPDATE LOOP ====================
  function update(dt) {
    state.elapsed += dt;
    state.breathCycle += dt;

    // Update ambient mist motes
    for (var m = 0; m < state.mistMotes.length; m++) {
      var mote = state.mistMotes[m];
      mote.x += mote.vx * dt;
      mote.y += mote.vy * dt;
      if (mote.y < -8) {
        mote.y = CH + 6;
        mote.x = Math.random() * CW;
      }
      if (mote.x < -8) mote.x = CW + 6;
      if (mote.x > CW + 8) mote.x = -6;
    }

    // Update FX particles
    for (var p = state.particles.length - 1; p >= 0; p--) {
      var pt = state.particles[p];
      pt.life -= dt;
      if (pt.life <= 0) {
        state.particles.splice(p, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.96;
    }

    if (state.incenseFxTimer > 0) state.incenseFxTimer = Math.max(0, state.incenseFxTimer - dt);
    if (state.recoilFxTimer > 0) state.recoilFxTimer = Math.max(0, state.recoilFxTimer - dt);
    if (state.situpDropFx > 0) state.situpDropFx = Math.max(0, state.situpDropFx - dt);
    if (state.possessedStirTimer > 0) state.possessedStirTimer = Math.max(0, state.possessedStirTimer - dt);
    if (darkAdapt) darkAdapt.update(dt);

    // Climax win sequence
    if (state.phase === 'climax_win') {
      state.climaxTimer += dt;
      if (Math.random() < 0.35) {
        spawnParticles(CW * 0.5, CH * 0.62, 2, 'gold');
      }
      if (state.climaxTimer >= state.climaxDuration) {
        triggerVictory();
      }
      return;
    }

    // Climax fail wake-up scare sequence
    if (state.phase === 'climax_fail') {
      state.climaxTimer += dt;
      if (state.climaxTimer >= state.climaxDuration) {
        triggerGameOver('IA TERBANGUN', state.climaxReason);
      }
      return;
    }

    if (state.phase !== 'playing' || state.paused) return;

    // 1. Shift Clock (01:00 -> 04:00 = 180 in-game mins)
    var prevMin = Math.floor(state.shiftMinutes);
    var minRate = state.hardMode ? 1.06 : 0.84;
    state.shiftMinutes += dt * minRate;
    var curMin = Math.floor(state.shiftMinutes);

    if (curMin !== prevMin) {
      el.hudClock.textContent = formatShiftClock(state.shiftMinutes);
      if (!state.threat) {
        document.title = formatShiftClock(state.shiftMinutes) + ' — Ruang Pemulasaraan';
      }
      if (curMin === 150) {
        setLog('Pukul 03:30 WIB! Waktu hampir habis — segera tentukan dan segel jenazah yang berisi!', 'amber');
        Audio.playPelogChime(true, 0);
      }
    }

    if (state.shiftMinutes >= 180) {
      triggerFailClimax(
        'Pukul 04:00 tiba sebelum jenazah yang berisi sempat disegel. Lampu ruang pemulasaraan mati total.',
        1.5
      );
      return;
    }

    // 2. Cooldowns & Active Inspection
    if (state.incenseCooldown > 0) {
      state.incenseCooldown = Math.max(0, state.incenseCooldown - dt);
      refreshAllUI();
    }

    if (state.inspectAction) {
      state.inspectAction.elapsed += dt;
      var pct = Math.min(100, (state.inspectAction.elapsed / state.inspectAction.duration) * 100);
      el.inspectFill.style.width = pct + '%';
      if (state.inspectAction.elapsed >= state.inspectAction.duration) {
        finishInspect(state.inspectAction);
      }
    }

    // 3. Locker animation interpolation
    var targetLeft = (state.threat && state.threat.type === 'locker_left') ? 1 : 0;
    var targetRight = (state.threat && state.threat.type === 'locker_right') ? 1 : 0;
    state.lockerLeftOpen += (targetLeft - state.lockerLeftOpen) * Math.min(1, dt * 5.5);
    state.lockerRightOpen += (targetRight - state.lockerRightOpen) * Math.min(1, dt * 5.5);

    // 4. Neon flicker + violent blackout & dark adaptation snap-back
    if (state.neonBlackoutTimer > 0) {
      state.neonBlackoutTimer -= dt;
      state.neonBrightness = 0.04;
      if (state.neonBlackoutTimer <= 0) {
        state.neonBrightness = 1.15;
        Audio.pulseNeonBuzz(0.95);
        if (darkAdapt) darkAdapt.triggerFlash(0.76);
      }
    } else {
      state.nextBlackoutTimer -= dt * (0.85 + state.tension * 0.75);
      if (state.nextBlackoutTimer <= 0 && !state.inspectAction) {
        state.neonBlackoutTimer = 0.22 + Math.random() * 0.24;
        state.nextBlackoutTimer = (state.hardMode ? 12 : 18) + Math.random() * 14;
        Audio.pulseNeonBuzz(0.8);
      }

      state.neonFlickerTimer -= dt;
      if (state.neonFlickerTimer <= 0) {
        var ceilingHot = state.threat && state.threat.type === 'ceiling';
        state.neonFlickerTimer = ceilingHot ? (0.07 + Math.random() * 0.14) : (1.1 + Math.random() * 3.1);
        if (ceilingHot || Math.random() < (state.hardMode ? 0.58 : 0.38)) {
          var prevB = state.neonBrightness;
          state.neonBrightness = ceilingHot ? (0.14 + Math.random() * 0.86) : (0.56 + Math.random() * 0.44);
          if (ceilingHot || state.neonBrightness < 0.7) {
            Audio.pulseNeonBuzz(ceilingHot ? 0.88 : 0.28);
          }
          if (ceilingHot && prevB < 0.32 && state.neonBrightness > 0.82 && darkAdapt) {
            darkAdapt.triggerFlash(0.48);
          }
        } else {
          state.neonBrightness = 1;
        }
      } else {
        state.neonBrightness += (1 - state.neonBrightness) * Math.min(1, dt * 6);
      }
    }

    // 5. Peripheral Horror Director + 1.4s Vacuum Silence Telegraph
    if (state.silenceTelegraphTimer > 0) {
      state.silenceTelegraphTimer -= dt;
      if (state.silenceTelegraphTimer <= 0 && state.pendingThreatType) {
        var nextType = state.pendingThreatType;
        state.pendingThreatType = null;
        spawnPeripheralThreat(nextType);
      }
    } else if (!state.threat) {
      state.nextThreatTimer -= dt;
      if (state.nextThreatTimer <= 0) {
        var pool = ['locker_left', 'locker_right', 'ceiling', 'situp'];
        var pickedThreat = pool[Math.floor(Math.random() * pool.length)];
        if (pickedThreat === 'situp') {
          spawnPeripheralThreat('situp');
        } else {
          // 1.4s Vacuum silence telegraph right before locker slam / ceiling scare!
          Audio.triggerDeadSilence(1.4);
          if (proAudio) {
            proAudio.triggerVacuumSilence(1.4, Audio.getAmbientGain ? Audio.getAmbientGain() : null);
          }
          state.pendingThreatType = pickedThreat;
          state.silenceTelegraphTimer = 1.4;
        }
        scheduleNextThreat();
      }
    } else {
      // Active threat drains sanity steadily (fair telegraphing!)
      state.threat.age += dt;
      var drainBase = state.threat.type === 'situp' ? 2.6 : (state.hardMode ? 5.6 : 4.2);
      if (state.threat.flinched) drainBase *= 0.5;
      state.sanity -= drainBase * dt;

      if (state.threat.age >= state.threat.maxAge) {
        // Threat retreats on its own after a final chill hit
        var retreatPan = state.threat.pan;
        state.threat = null;
        state.sanity -= state.hardMode ? 10 : 7;
        clearRadars();
        Audio.playWhisper(retreatPan);
        if (proAudio) {
          proAudio.playVocalHorror('whisper_close', retreatPan * 0.9, 0.1, 0.85, 0.96);
        }
        Audio.vibrate([60, 40, 60], el.frame, 'md');
        flashScreen('red', 240);
        setLog('Bisikan dingin menembus tengkukmu sebelum ruangan mendadak sunyi lagi...', 'anomaly');
        refreshAllUI();
      }
    }

    // 5b. Periodic 3D False Acoustic Cues behind you in the cold morgue
    if (!state.threat && state.silenceTelegraphTimer <= 0) {
      state.falseCueTimer -= dt;
      if (state.falseCueTimer <= 0) {
        state.falseCueTimer = (state.hardMode ? 8.5 : 13.0) + Math.random() * 9.5;
        if (proAudio) {
          var cues = ['handle', 'step_behind', 'creak'];
          var chosenCue = cues[Math.floor(Math.random() * cues.length)];
          proAudio.playFalseCue(chosenCue);
          if (state.tension > 0.5 && Math.random() < 0.35) {
            proAudio.playVocalHorror('distant_sob', Math.random() < 0.5 ? -1.6 : 1.6, 0.1, 1.3, 0.45);
          }
        }
      }
    }

    // Gentle ambient dread drain when standing near possessed body or on Hard Mode
    var activeBody = state.bodies[state.activeTable];
    var passiveDrain = state.hardMode ? 0.34 : 0.16;
    if (activeBody && activeBody.isPossessed) passiveDrain += 0.18;
    state.sanity -= passiveDrain * dt;

    // Update Sanity bar, Tension, Peripheral Controller & Infrasound Dread Audio
    var sClamp = Math.max(0, Math.min(100, state.sanity));
    el.hudSanityVal.textContent = Math.round(sClamp) + '%';
    el.hudSanityBar.style.width = sClamp + '%';
    el.hudSanityBar.className = 'sanity-bar' + (sClamp <= 30 ? ' danger' : sClamp <= 60 ? ' warn' : '');

    var dread = Math.min(1, (100 - sClamp) / 100 * 0.78 + (state.threat ? 0.35 : 0) + (activeBody && activeBody.isPossessed ? 0.1 : 0));
    state.tension = dread;
    Audio.setDreadLevel(dread);
    if (proAudio) {
      proAudio.setInfrasound(dread);
    }

    if (peripheral) {
      var lookSide = state.activeTable === 0 ? -1 : state.activeTable === 2 ? 1 : 0;
      peripheral.update(dt, dread, lookSide);
    }

    // Heartbeat synced with tension
    if (dread > 0.28) {
      state.heartbeatTimer -= dt;
      if (state.heartbeatTimer <= 0) {
        Audio.playHeartbeat(dread);
        state.heartbeatTimer = Math.max(0.55, 1.35 - dread * 0.72);
      }
    }

    // Check Sanity 0 -> Game Over
    if (state.sanity <= 0) {
      state.sanity = 0;
      triggerFailClimax(
        'Kewarasanmu runtuh di Ruang Pemulasaraan. Bisikan dari balik loker mengambil alih kesadaranmu.',
        1.5
      );
    }
  }

  // ==================== 2D CANVAS RENDERING (CHIAROSCURO ANALOG MORGUE) ====================
  function render() {
    if (state.phase === 'start') return;

    var w = CW;
    var h = CH;
    var b = state.bodies[state.activeTable];
    var bright = Math.max(0.04, state.neonBrightness);
    var t = state.elapsed;
    var ut6 = FX ? FX.uncannyTime(t, 6) : t;

    var failMode = state.phase === 'climax_fail';
    var winMode = state.phase === 'climax_win';
    var wallH = h * 0.63;

    ctx.save();

    // 1. Filthy Clinical Green-Blue Morgue Wall & Damp Concrete Floor
    var bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    if (failMode) {
      bgGrad.addColorStop(0, '#160305');
      bgGrad.addColorStop(0.6, '#0a0203');
      bgGrad.addColorStop(1, '#030101');
    } else if (winMode) {
      var winProg = Math.min(1, state.climaxTimer / state.climaxDuration);
      bgGrad.addColorStop(0, 'rgb(' + Math.round(11 + winProg * 42) + ',' + Math.round(24 + winProg * 34) + ',' + Math.round(26 + winProg * 14) + ')');
      bgGrad.addColorStop(0.64, '#071113');
      bgGrad.addColorStop(1, '#040809');
    } else {
      bgGrad.addColorStop(0, '#0c1c20');
      bgGrad.addColorStop(0.38, '#081418');
      bgGrad.addColorStop(0.63, '#050d10');
      bgGrad.addColorStop(1, '#020506');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Apply tiled clinical grunge + damp plaster blotches onto morgue wall
    if (FX) {
      FX.applyGrunge(ctx, 0, 0, w, wallH, 'tile', 0.52 * Math.min(1, 0.35 + bright * 0.65), 41);
      FX.applyGrunge(ctx, 0, 0, w, wallH, 'plaster', 0.38, 77);
      // Gritty wet floor texture
      FX.applyGrunge(ctx, 0, wallH, w, h - wallH, 'plaster', 0.42, 91);
    }

    // Subtle vertical seepage & rust water streaks down the freezing tiled wall
    ctx.fillStyle = 'rgba(2, 6, 7, 0.42)';
    for (var st = 0; st < 7; st++) {
      var sx = ((st * 53 + 19) % (w - 24)) + 12;
      var sh = 38 + ((st * 29) % 78);
      ctx.fillRect(sx, 8, 2 + (st % 2), sh);
      ctx.fillStyle = 'rgba(42, 22, 14, 0.16)';
      ctx.fillRect(sx - 1, 14, 4, sh * 0.65);
      ctx.fillStyle = 'rgba(2, 6, 7, 0.42)';
    }

    // Oxidized dado molding & wet floor baseboard seam
    ctx.fillStyle = '#091012';
    ctx.fillRect(0, wallH - 3, w, 6);
    if (FX) {
      FX.applyGrunge(ctx, 0, wallH - 3, w, 6, 'rust', 0.55, 211);
    }

    // Floor mortuary drainage grate & wet specular reflection beneath gurney
    var drainX = w * 0.5 - 22;
    var drainY = h * 0.87;
    ctx.fillStyle = '#020405';
    ctx.fillRect(drainX, drainY, 44, 12);
    ctx.strokeStyle = 'rgba(72, 96, 98, 0.25)';
    ctx.lineWidth = 1;
    for (var gx = drainX + 4; gx < drainX + 42; gx += 6) {
      ctx.beginPath();
      ctx.moveTo(gx, drainY + 1);
      ctx.lineTo(gx, drainY + 11);
      ctx.stroke();
    }

    // Wet neon puddle sheen on floor
    if (!failMode && bright > 0.12) {
      var puddle = ctx.createRadialGradient(w * 0.5, h * 0.84, 8, w * 0.5, h * 0.84, w * 0.44);
      puddle.addColorStop(0, 'rgba(116, 188, 178, ' + (0.09 * bright).toFixed(3) + ')');
      puddle.addColorStop(0.55, 'rgba(54, 102, 100, ' + (0.04 * bright).toFixed(3) + ')');
      puddle.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = puddle;
      ctx.fillRect(0, wallH, w, h - wallH);
    }

    // 2. Overhead Aging Industrial Fluorescent Tube & Chiaroscuro Cone
    var tubeW = w * 0.56;
    var tubeX = (w - tubeW) * 0.5;
    var tubeY = 14;

    // Rusted industrial reflector hood
    ctx.fillStyle = '#121b1e';
    ctx.fillRect(tubeX - 10, tubeY - 5, tubeW + 20, 14);
    if (FX) {
      FX.applyGrunge(ctx, tubeX - 10, tubeY - 5, tubeW + 20, 14, 'rust', 0.55, 19);
    }
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.lineWidth = 1;
    ctx.strokeRect(tubeX - 10, tubeY - 5, tubeW + 20, 14);

    // Flickering sickly cold phosphor tube (darkens at burnt ends)
    var tubeGrad = ctx.createLinearGradient(tubeX, tubeY, tubeX + tubeW, tubeY);
    if (failMode) {
      tubeGrad.addColorStop(0, 'rgba(90, 12, 18, 0.35)');
      tubeGrad.addColorStop(0.5, 'rgba(210, 32, 42, 0.55)');
      tubeGrad.addColorStop(1, 'rgba(90, 12, 18, 0.35)');
    } else {
      tubeGrad.addColorStop(0, 'rgba(72, 92, 88, ' + (0.45 * bright).toFixed(2) + ')');
      tubeGrad.addColorStop(0.14, 'rgba(198, 242, 232, ' + (0.9 * bright).toFixed(2) + ')');
      tubeGrad.addColorStop(0.86, 'rgba(198, 242, 232, ' + (0.9 * bright).toFixed(2) + ')');
      tubeGrad.addColorStop(1, 'rgba(65, 84, 80, ' + (0.4 * bright).toFixed(2) + ')');
    }
    ctx.fillStyle = tubeGrad;
    ctx.fillRect(tubeX, tubeY, tubeW, 5);

    // Volumetric chiaroscuro light cone (bright center, suffocating shadows at sides)
    if (!failMode && bright > 0.08) {
      var coneGrad = ctx.createLinearGradient(0, tubeY, 0, h * 0.88);
      coneGrad.addColorStop(0, 'rgba(150, 224, 212, ' + (0.18 * bright).toFixed(3) + ')');
      coneGrad.addColorStop(0.45, 'rgba(84, 152, 146, ' + (0.065 * bright).toFixed(3) + ')');
      coneGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(tubeX, tubeY + 5);
      ctx.lineTo(tubeX + tubeW, tubeY + 5);
      ctx.lineTo(w * 0.94, h * 0.88);
      ctx.lineTo(w * 0.06, h * 0.88);
      ctx.closePath();
      ctx.fill();
    }

    // Heavy chiaroscuro side falloff shadows (drowns left & right walls)
    var sideShadowL = ctx.createLinearGradient(0, 0, w * 0.34, 0);
    sideShadowL.addColorStop(0, 'rgba(0, 0, 0, ' + (0.78 - bright * 0.14).toFixed(2) + ')');
    sideShadowL.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sideShadowL;
    ctx.fillRect(0, 0, w * 0.34, h);

    var sideShadowR = ctx.createLinearGradient(w, 0, w * 0.66, 0);
    sideShadowR.addColorStop(0, 'rgba(0, 0, 0, ' + (0.78 - bright * 0.14).toFixed(2) + ')');
    sideShadowR.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sideShadowR;
    ctx.fillRect(w * 0.66, 0, w * 0.34, h);

    // Ceiling reflection apparition (6 FPS uncanny upside-down entity!)
    if (state.threat && state.threat.type === 'ceiling') {
      var cVis = 0.68 + Math.sin(ut6 * 11) * 0.22;
      if (FX) {
        FX.drawChiaroscuroGhost(ctx, w * 0.5, 48, 0.86, 'upside_down', t, cVis, {
          fps: 6,
          scream: true,
          jitter: 1.7,
          eyeColor: 'rgba(232, 248, 244, 0.92)'
        });
      }
    }

    // 3. Bank of 6 Rusted Cold-Storage Lockers (L-01 .. L-06)
    var lockerTop = h * 0.175;
    var lockerH = h * 0.145;
    var lockerGap = 7;
    var lockerW = (w - 36 - lockerGap * 2) / 3;
    var startX = 18;

    // Recessed dark mortuary locker cabinet housing shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.66)';
    ctx.fillRect(startX - 5, lockerTop - 5, w - 26, lockerH * 2 + 17);

    for (var row = 0; row < 2; row++) {
      for (var col = 0; col < 3; col++) {
        var lx = startX + col * (lockerW + lockerGap);
        var ly = lockerTop + row * (lockerH + 7);
        var lockerNum = row * 3 + col + 1;

        var isLeftTarget = row === 1 && col === 0;
        var isRightTarget = row === 1 && col === 2;
        var openAmt = isLeftTarget ? state.lockerLeftOpen : isRightTarget ? state.lockerRightOpen : 0;

        // Pitch-black freezing interior cavity
        ctx.fillStyle = '#010203';
        ctx.fillRect(lx, ly, lockerW, lockerH);

        // Peeking Chiaroscuro Ghost inside cracked-open locker (6 FPS uncanny stutter!)
        if (openAmt > 0.08) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(lx, ly, lockerW, lockerH);
          ctx.clip();

          // Chilled frost fog spilling out of cavity
          var fogG = ctx.createRadialGradient(
            isLeftTarget ? lx + lockerW - 10 : lx + 10,
            ly + lockerH * 0.55,
            2,
            isLeftTarget ? lx + lockerW - 10 : lx + 10,
            ly + lockerH * 0.55,
            lockerW * 0.65
          );
          fogG.addColorStop(0, 'rgba(142, 206, 204, ' + (0.22 * openAmt).toFixed(2) + ')');
          fogG.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = fogG;
          ctx.fillRect(lx, ly, lockerW, lockerH);

          var faceX = isLeftTarget ? lx + lockerW - 13 : lx + 13;
          var faceY = ly + lockerH * 0.54;
          if (FX) {
            FX.drawChiaroscuroGhost(
              ctx,
              faceX,
              faceY,
              0.56 + openAmt * 0.24,
              isLeftTarget ? 'peeker_face' : 'morgue_face',
              t,
              Math.min(0.95, openAmt * 1.15),
              {
                fps: 6,
                hands: true,
                scream: state.threat && state.threat.age > 5.5,
                tilt: isLeftTarget ? 0.22 : -0.22,
                jitter: 1.4,
                eyeColor: 'rgba(225, 240, 236, 0.88)'
              }
            );
          }
          ctx.restore();
        }

        // Weathered Cold-Steel Door with Rust Grunge & Condensation
        var doorShift = openAmt * (isLeftTarget ? -24 : 24);
        var dx = lx + doorShift;

        ctx.save();
        ctx.beginPath();
        ctx.rect(dx, ly, lockerW, lockerH);
        ctx.clip();

        var lGrad = ctx.createLinearGradient(dx, ly, dx + lockerW, ly + lockerH);
        lGrad.addColorStop(0, '#27363b');
        lGrad.addColorStop(0.45, '#192428');
        lGrad.addColorStop(1, '#0d1417');
        ctx.fillStyle = lGrad;
        ctx.fillRect(dx, ly, lockerW, lockerH);

        // Apply procedural rust & corroded steel grime onto every locker door
        if (FX) {
          FX.applyGrunge(ctx, dx, ly, lockerW, lockerH, 'rust', 0.52, 100 + lockerNum * 17);
          FX.applyGrunge(ctx, dx, ly, lockerW, lockerH, 'plaster', 0.24, 210 + lockerNum * 11);
        }

        // Dark bottom grime & frost condensation drip
        var seamG = ctx.createLinearGradient(dx, ly + lockerH - 14, dx, ly + lockerH);
        seamG.addColorStop(0, 'rgba(0, 0, 0, 0)');
        seamG.addColorStop(1, 'rgba(2, 4, 5, 0.72)');
        ctx.fillStyle = seamG;
        ctx.fillRect(dx, ly + lockerH - 14, lockerW, 14);

        // Recessed specular bevel & corner rivets
        ctx.strokeStyle = 'rgba(148, 200, 194, ' + (0.18 * bright).toFixed(2) + ')';
        ctx.lineWidth = 1;
        ctx.strokeRect(dx + 0.5, ly + 0.5, lockerW - 1, lockerH - 1);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(dx + 3, ly + 3, 2, 2);
        ctx.fillRect(dx + lockerW - 5, ly + 3, 2, 2);
        ctx.fillRect(dx + 3, ly + lockerH - 5, 2, 2);
        ctx.fillRect(dx + lockerW - 5, ly + lockerH - 5, 2, 2);

        // Heavy oxidized steel handle with drop shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(dx + lockerW - 9, ly + lockerH * 0.34 + 2, 4, lockerH * 0.32);
        ctx.fillStyle = '#485a60';
        ctx.fillRect(dx + lockerW - 11, ly + lockerH * 0.34, 3.5, lockerH * 0.3);
        ctx.fillStyle = 'rgba(185, 224, 218, ' + (0.28 * bright).toFixed(2) + ')';
        ctx.fillRect(dx + lockerW - 11, ly + lockerH * 0.34, 1, lockerH * 0.3);

        // Worn stenciled locker code
        ctx.fillStyle = 'rgba(182, 214, 208, ' + (0.36 * Math.min(1, 0.35 + bright)).toFixed(2) + ')';
        ctx.font = 'bold 8px monospace';
        ctx.fillText('L-0' + lockerNum, dx + 6, ly + 13);

        ctx.restore();
      }
    }

    // 4. Background Corner Gurney & Sitting Shrouded Figure (6 FPS Pocong!)
    var situpActive = state.threat && state.threat.type === 'situp';
    if (situpActive || state.situpDropFx > 0) {
      var sitAngle = situpActive
        ? Math.min(1, state.threat.age * 0.68)
        : (state.situpDropFx / 0.55) * 0.45;

      ctx.save();
      ctx.translate(w - 54, h * 0.53);
      // Distant shadowed rusted gurney corner
      ctx.fillStyle = 'rgba(10, 16, 18, 0.94)';
      ctx.fillRect(-38, 6, 82, 9);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(-30, 15, 6, 26);

      // Sitting shrouded entity rendered via Chiaroscuro 6 FPS Pocong
      if (FX) {
        FX.drawChiaroscuroGhost(ctx, -2, -26 + (1 - sitAngle) * 18, 0.64, 'pocong', t, 0.62 + sitAngle * 0.34, {
          fps: 6,
          tilt: -0.18 - sitAngle * 0.28,
          scream: sitAngle > 0.72,
          jitter: 1.3
        });
      }
      ctx.restore();
    }

    // 5. Foreground Stainless Steel Mortuary Gurney (MEJA A / B / C) with Rust Grunge
    var tableY = h * 0.68;
    var tableW = w * 0.84;
    var tableX = (w - tableW) * 0.5;
    var tableH = 28;

    // Deep suffocating shadow pooled beneath gurney
    var floorSh = ctx.createRadialGradient(w * 0.5, tableY + 64, 18, w * 0.5, tableY + 64, tableW * 0.54);
    floorSh.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
    floorSh.addColorStop(0.7, 'rgba(0, 0, 0, 0.56)');
    floorSh.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = floorSh;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, tableY + 64, tableW * 0.54, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rusted Steel Legs & Cross-Brace (clipped rust grunge!)
    ctx.save();
    ctx.beginPath();
    ctx.rect(tableX + 22, tableY + tableH, 12, 48);
    ctx.rect(tableX + tableW - 34, tableY + tableH, 12, 48);
    ctx.rect(tableX + 22, tableY + tableH + 22, tableW - 44, 6);
    ctx.clip();

    var legGrad = ctx.createLinearGradient(tableX + 22, tableY + tableH, tableX + 34, tableY + tableH);
    legGrad.addColorStop(0, '#141d20');
    legGrad.addColorStop(0.45, '#33444a');
    legGrad.addColorStop(1, '#0d1416');
    ctx.fillStyle = legGrad;
    ctx.fillRect(tableX + 22, tableY + tableH, 12, 48);
    ctx.fillRect(tableX + tableW - 34, tableY + tableH, 12, 48);
    ctx.fillStyle = '#243237';
    ctx.fillRect(tableX + 22, tableY + tableH + 22, tableW - 44, 6);

    if (FX) {
      FX.applyGrunge(ctx, tableX + 18, tableY + tableH, tableW - 36, 52, 'rust', 0.62, 303);
    }
    ctx.restore();

    // Heavy rubber caster wheels
    ctx.fillStyle = '#090c0d';
    ctx.beginPath();
    ctx.arc(tableX + 28, tableY + tableH + 49, 5, 0, Math.PI * 2);
    ctx.arc(tableX + tableW - 28, tableY + tableH + 49, 5, 0, Math.PI * 2);
    ctx.fill();

    // Gurney Brushed & Corroded Stainless Steel Deck
    ctx.save();
    ctx.beginPath();
    ctx.rect(tableX, tableY, tableW, tableH);
    ctx.clip();

    var steelGrad = ctx.createLinearGradient(tableX, tableY, tableX, tableY + tableH);
    steelGrad.addColorStop(0, '#5a6e74');
    steelGrad.addColorStop(0.28, '#38484e');
    steelGrad.addColorStop(0.75, '#1d282c');
    steelGrad.addColorStop(1, '#0c1214');
    ctx.fillStyle = steelGrad;
    ctx.fillRect(tableX, tableY, tableW, tableH);

    // Rust & fluid grime across stainless steel table edges
    if (FX) {
      FX.applyGrunge(ctx, tableX, tableY, tableW, tableH, 'rust', 0.34, 317);
      FX.applyGrunge(ctx, tableX, tableY, tableW, tableH, 'plaster', 0.24, 331);
    }

    // Recessed fluid drainage trough line
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(tableX + 8, tableY + 3, tableW - 16, 2);
    ctx.fillStyle = 'rgba(176, 224, 218, ' + (0.24 * bright).toFixed(2) + ')';
    ctx.fillRect(tableX + 8, tableY + 5, tableW - 16, 1);

    // Top specular highlight under flickering neon
    ctx.strokeStyle = 'rgba(175, 226, 218, ' + (0.28 * bright).toFixed(2) + ')';
    ctx.lineWidth = 1;
    ctx.strokeRect(tableX + 0.5, tableY + 0.5, tableW - 1, tableH - 1);
    ctx.restore();

    // Weathered riveted table stencil plate
    ctx.fillStyle = 'rgba(6, 12, 14, 0.85)';
    ctx.fillRect(w * 0.5 - 35, tableY + 8, 70, 14);
    ctx.strokeStyle = 'rgba(136, 198, 190, 0.25)';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(w * 0.5 - 35, tableY + 8, 70, 14);
    ctx.fillStyle = 'rgba(162, 224, 214, ' + (0.78 * Math.min(1, 0.4 + bright * 0.6)).toFixed(2) + ')';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(b ? b.tableLabel : 'MEJA', w * 0.5, tableY + 18);
    ctx.textAlign = 'left';

    // 6. SHROUDED BODY (KAIN KAFAN) — Fabric Grunge + Stained Folds + 6 FPS Stir
    if (b) {
      drawShroudedBody(b, w, tableY, bright, failMode, winMode, t, ut6);
    }

    // 7. Interactive Tool Overlays
    if (state.inspectAction) {
      var prog = state.inspectAction.elapsed / state.inspectAction.duration;
      if (state.inspectAction.type === 'tag') {
        var lxPos = tableX + 30 + prog * (tableW - 60);
        var lyPos = tableY - 22;
        ctx.strokeStyle = 'rgba(255, 52, 62, 0.42)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h);
        ctx.lineTo(lxPos, lyPos);
        ctx.stroke();

        var dotG = ctx.createRadialGradient(lxPos, lyPos, 1, lxPos, lyPos, 14);
        dotG.addColorStop(0, 'rgba(255, 65, 75, 0.95)');
        dotG.addColorStop(0.4, 'rgba(255, 40, 52, 0.35)');
        dotG.addColorStop(1, 'rgba(255, 40, 52, 0)');
        ctx.fillStyle = dotG;
        ctx.beginPath();
        ctx.arc(lxPos, lyPos, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 95, 105, 0.72)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(lxPos, lyPos, 10, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        var cxSpot = w * 0.48 + Math.sin(prog * Math.PI * 2) * 26;
        var cySpot = tableY - 24;
        var spot = ctx.createRadialGradient(cxSpot, cySpot, 4, cxSpot, cySpot, 52);
        spot.addColorStop(0, 'rgba(195, 245, 236, 0.3)');
        spot.addColorStop(0.55, 'rgba(120, 195, 188, 0.1)');
        spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = spot;
        ctx.beginPath();
        ctx.arc(cxSpot, cySpot, 52, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 8. Victory Golden Seal Mandala Climax
    if (winMode) {
      var wp = Math.min(1, state.climaxTimer / state.climaxDuration);
      ctx.save();
      ctx.translate(w * 0.5, tableY - 26);
      ctx.rotate(t * 0.75);
      ctx.strokeStyle = 'rgba(245, 212, 138, ' + (0.85 * (1 - wp * 0.35)).toFixed(2) + ')';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 26 + wp * 58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 14 + wp * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 9. Game Over Wake-Up Entity Lunge (6 FPS Chiaroscuro Morgue Face!)
    if (failMode && FX) {
      var fp = Math.min(1, state.climaxTimer / 0.55);
      FX.drawChiaroscuroGhost(ctx, w * 0.5, h * 0.48, 1.45 + fp * 1.4, 'morgue_face', t, 1, {
        fps: 6,
        scream: true,
        hands: true,
        jitter: 2.8,
        eyeColor: '#ff2b3a'
      });
    }

    // 10. Silent 0.35s Peripheral Edge Peek ("Did I just see that?!")
    if (peripheral && !failMode && !winMode) {
      peripheral.draw(ctx, w, h, t);
    }

    // 11. Cold Condensation Motes & Active FX Particles
    for (var i = 0; i < state.mistMotes.length; i++) {
      var mt = state.mistMotes[i];
      ctx.fillStyle = 'rgba(175, 224, 218, ' + (mt.alpha * bright).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(mt.x, mt.y, mt.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (var k = 0; k < state.particles.length; k++) {
      var pt = state.particles[k];
      var a = Math.max(0, pt.life / pt.maxLife);
      if (pt.kind === 'gold') {
        ctx.fillStyle = 'rgba(248, 214, 134, ' + a.toFixed(2) + ')';
      } else if (pt.kind === 'kamper') {
        ctx.fillStyle = 'rgba(175, 245, 232, ' + a.toFixed(2) + ')';
      } else {
        ctx.fillStyle = 'rgba(16, 12, 14, ' + (a * 0.85).toFixed(2) + ')';
      }
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 12. Dark Adaptation Glare / Post-Flash Blindness
    if (darkAdapt) {
      darkAdapt.draw(ctx, w, h);
    }

    // 13. Analog VHS Chiaroscuro Post-Pass (Grain, Scanlines, Vignette, Chromatic Tear)
    if (FX) {
      FX.drawPostFX(ctx, w, h, t, failMode ? 1.0 : state.tension, 'vhs');
    }

    ctx.restore();
  }

  function traceShroudPath(c, cx, tableY, breathOffset) {
    c.beginPath();
    // Foot base right
    c.moveTo(cx + 108, tableY);
    // Feet ridge
    c.quadraticCurveTo(cx + 104, tableY - 26, cx + 88, tableY - 28);
    // Shins & knees dip
    c.quadraticCurveTo(cx + 58, tableY - 21, cx + 38, tableY - 30 - breathOffset * 0.25);
    c.quadraticCurveTo(cx + 22, tableY - 33 - breathOffset * 0.45, cx + 6, tableY - 36 - breathOffset * 0.65);
    // Chest / folded forearms peak
    c.quadraticCurveTo(cx - 22, tableY - 56 - breathOffset, cx - 54, tableY - 40 - breathOffset * 0.4);
    // Neck constriction dip
    c.quadraticCurveTo(cx - 67, tableY - 32, cx - 75, tableY - 47);
    // Shrouded head & brow + tali pocong top tuft
    c.quadraticCurveTo(cx - 94, tableY - 57, cx - 107, tableY - 35);
    c.lineTo(cx - 118, tableY - 31);
    c.lineTo(cx - 111, tableY - 23);
    c.quadraticCurveTo(cx - 115, tableY - 12, cx - 105, tableY);
    c.closePath();
  }

  function drawShroudedBody(b, w, tableY, bright, failMode, winMode, t, ut6) {
    if (failMode) return;

    var cx = w * 0.5;
    var shudderX = 0;
    var shudderY = 0;
    var stirActive = state.recoilFxTimer > 0 || state.possessedStirTimer > 0 || (winMode && state.climaxTimer < 1.8);
    if (stirActive) {
      // Uncanny 6 FPS stop-motion body convulsion!
      shudderX = Math.sin(ut6 * 43.1) * 3.8 + Math.cos(ut6 * 29.3) * 1.6;
      shudderY = Math.cos(ut6 * 37.7) * 2.1;
    } else if (b.isPossessed && state.sanity < 50 && Math.sin(ut6 * 5.7) > 0.88) {
      // Subtle involuntary possessed micro-twitch at 6 FPS
      shudderX = Math.sin(ut6 * 71.3) * 1.4;
    }

    // Subtle breathing rise on chest if possessed & breathing anomaly
    var breathOffset = 0;
    if (b.clothAnomaly === 'breathing') {
      var amp = b.checkedCloth ? 5.2 : 1.9;
      breathOffset = Math.sin(state.breathCycle * 1.65) * amp;
    }

    ctx.save();
    ctx.translate(shudderX, shudderY);

    // Cold frost vapor aura if 4.2°C anomaly discovered
    if (b.checkedTag && b.tagAnomaly === 'temp_drop') {
      var frost = ctx.createRadialGradient(cx, tableY - 22, 12, cx, tableY - 22, 122);
      frost.addColorStop(0, 'rgba(126, 232, 248, 0.25)');
      frost.addColorStop(0.55, 'rgba(72, 152, 172, 0.1)');
      frost.addColorStop(1, 'rgba(126, 232, 248, 0)');
      ctx.fillStyle = frost;
      ctx.beginPath();
      ctx.ellipse(cx, tableY - 22, 124, 52, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Contact shadow cast by corpse onto steel gurney surface
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.beginPath();
    ctx.ellipse(cx - 2, tableY + 1, 108, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // --- CLIPPED PHOTOREALISTIC KAIN KAFAN LAYER ---
    ctx.save();
    traceShroudPath(ctx, cx, tableY, breathOffset);
    ctx.clip();

    // 1. Chiaroscuro base shroud lighting (sickly cold top highlight -> deep damp shadow base)
    var clothGrad = ctx.createLinearGradient(cx, tableY - 58, cx, tableY + 3);
    clothGrad.addColorStop(0, 'rgba(198, 198, 186, ' + (0.94 * Math.min(1, 0.22 + bright * 0.78)).toFixed(2) + ')');
    clothGrad.addColorStop(0.42, 'rgba(136, 142, 136, ' + (0.95 * Math.min(1, 0.2 + bright * 0.8)).toFixed(2) + ')');
    clothGrad.addColorStop(0.78, 'rgba(66, 74, 73, ' + (0.96 * Math.min(1, 0.2 + bright * 0.8)).toFixed(2) + ')');
    clothGrad.addColorStop(1, 'rgba(18, 24, 25, 0.98)');
    ctx.fillStyle = clothGrad;
    ctx.fillRect(cx - 126, tableY - 68, 252, 74);

    // 2. Clipped woven linen 'fabric' grunge + damp yellowed mold blotches
    if (FX) {
      FX.applyGrunge(ctx, cx - 126, tableY - 68, 252, 74, 'fabric', 0.66, 505 + b.index * 19);
      FX.applyGrunge(ctx, cx - 126, tableY - 68, 252, 74, 'plaster', 0.34, 611 + b.index * 23);
    }

    // 3. Damp dark stains & body-contour chiaroscuro hollows (eye sockets under linen, neck & waist valleys)
    var hollows = [
      { x: cx - 88, y: tableY - 38, rx: 10, ry: 7, a: 0.44 },  // face socket shadow under cloth
      { x: cx - 68, y: tableY - 26, rx: 14, ry: 12, a: 0.48 }, // neck hollow
      { x: cx - 4,  y: tableY - 20, rx: 28, ry: 11, a: 0.42 }, // torso drapery trough
      { x: cx + 52, y: tableY - 14, rx: 32, ry: 9,  a: 0.46 }, // leg crease shadow
      { x: cx - 16, y: tableY - 6,  rx: 76, ry: 8,  a: 0.52 }  // damp underside edge
    ];
    for (var hi = 0; hi < hollows.length; hi++) {
      var hl = hollows[hi];
      var hg = ctx.createRadialGradient(hl.x, hl.y, 1, hl.x, hl.y, hl.rx);
      hg.addColorStop(0, 'rgba(8, 12, 12, ' + hl.a + ')');
      hg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.ellipse(hl.x, hl.y, hl.rx, hl.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Stained damp drapery fold crevices (multi-pass soft shadows)
    ctx.strokeStyle = 'rgba(12, 18, 18, 0.56)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - 58, tableY - 35);
    ctx.quadraticCurveTo(cx - 18, tableY - 22, cx + 38, tableY - 16);
    ctx.moveTo(cx - 46, tableY - 16);
    ctx.quadraticCurveTo(cx + 8, tableY - 9, cx + 82, tableY - 8);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(218, 224, 214, ' + (0.16 * bright).toFixed(2) + ')';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx - 56, tableY - 38);
    ctx.quadraticCurveTo(cx - 18, tableY - 26, cx + 36, tableY - 20);
    ctx.stroke();

    // 5. Possessed Body Stir: uncanny 6 FPS ghostly face straining UP beneath damp shroud!
    if (b.isPossessed && FX && (state.recoilFxTimer > 0 || state.possessedStirTimer > 0)) {
      var pressAlpha = Math.min(0.76, Math.max(state.recoilFxTimer, state.possessedStirTimer) * 0.52);
      FX.drawChiaroscuroGhost(ctx, cx - 86, tableY - 34, 0.42, 'morgue_face', t, pressAlpha, {
        fps: 6,
        scream: true,
        jitter: 1.8,
        tilt: -0.22,
        eyeColor: 'rgba(220, 238, 234, 0.72)'
      });
    }

    // 6. Anomaly visual: Wet Grave Dirt & Wilted Jasmine Petals (soaked into fabric)
    if (b.checkedCloth && b.clothAnomaly === 'grave_dirt') {
      var dirtG = ctx.createRadialGradient(cx - 16, tableY - 10, 4, cx - 16, tableY - 10, 46);
      dirtG.addColorStop(0, 'rgba(22, 14, 9, 0.92)');
      dirtG.addColorStop(0.65, 'rgba(34, 22, 14, 0.68)');
      dirtG.addColorStop(1, 'rgba(34, 22, 14, 0)');
      ctx.fillStyle = dirtG;
      ctx.beginPath();
      ctx.ellipse(cx - 16, tableY - 10, 46, 15, -0.06, 0, Math.PI * 2);
      ctx.fill();

      // Clotted soil crumbs & bruised wilted melati petals
      ctx.fillStyle = 'rgba(16, 10, 7, 0.9)';
      ctx.fillRect(cx - 30, tableY - 12, 6, 4);
      ctx.fillRect(cx - 6, tableY - 9, 8, 4);
      ctx.fillRect(cx - 18, tableY - 17, 5, 3);
      ctx.fillStyle = 'rgba(188, 174, 134, 0.82)';
      ctx.fillRect(cx - 33, tableY - 10, 4.5, 2.2);
      ctx.fillRect(cx - 8, tableY - 6, 5, 2.2);
      ctx.fillRect(cx + 8, tableY - 11, 4, 2);
    }

    ctx.restore(); // end shroud clip

    // Dark outline shadow rim separating corpse from dark background
    traceShroudPath(ctx, cx, tableY, breathOffset);
    ctx.strokeStyle = 'rgba(4, 8, 9, 0.72)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Tali Pocong (stained knotted shroud bindings with drop shadows)
    var ties = [cx - 104, cx - 68, cx + 4, cx + 82];
    var tieHeights = [20, 31, 34, 23];
    for (var ti = 0; ti < ties.length; ti++) {
      // Cast shadow under tie cord
      ctx.strokeStyle = 'rgba(6, 10, 10, 0.68)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ties[ti] + 1.5, tableY);
      ctx.quadraticCurveTo(ties[ti] - 2, tableY - tieHeights[ti] * 0.55, ties[ti] + 3.5, tableY - tieHeights[ti]);
      ctx.stroke();

      // Soiled linen rope cord
      ctx.strokeStyle = 'rgba(138, 136, 122, ' + (0.88 * Math.min(1, 0.3 + bright * 0.7)).toFixed(2) + ')';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ties[ti], tableY);
      ctx.quadraticCurveTo(ties[ti] - 3, tableY - tieHeights[ti] * 0.55, ties[ti] + 2, tableY - tieHeights[ti]);
      ctx.stroke();
    }

    // Anomaly visual: Cadaverous Pale Crooked Finger emerging 1 cm from fold (6 FPS uncanny twitch!)
    if (b.checkedCloth && b.clothAnomaly === 'pale_finger') {
      var twitch = Math.sin(ut6 * 9.5) > 0.55 ? 2.8 : 0;
      ctx.strokeStyle = 'rgba(10, 14, 14, 0.7)';
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 6, tableY - 16);
      ctx.lineTo(cx - 1, tableY - 5 + twitch);
      ctx.lineTo(cx + 4, tableY + 3 + twitch);
      ctx.stroke();

      ctx.strokeStyle = '#9aa8a4';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cx - 6, tableY - 16);
      ctx.lineTo(cx - 2, tableY - 6 + twitch);
      ctx.lineTo(cx + 3, tableY + 2 + twitch);
      ctx.stroke();

      // Darkened cyanotic fingernail
      ctx.fillStyle = '#242228';
      ctx.beginPath();
      ctx.arc(cx + 3.2, tableY + 2.4 + twitch, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hanging Damp Toe-Tag (right foot end, subtle sway)
    var sway = Math.sin(t * 1.4) * 3.0;
    var tagAnchorX = cx + 98;
    var tagAnchorY = tableY - 10;
    ctx.strokeStyle = 'rgba(165, 162, 148, 0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tagAnchorX, tagAnchorY);
    ctx.lineTo(tagAnchorX + sway, tagAnchorY + 22);
    ctx.stroke();

    ctx.save();
    ctx.translate(tagAnchorX + sway, tagAnchorY + 22);
    ctx.rotate(sway * 0.03);
    ctx.fillStyle = '#bdb6a2';
    ctx.fillRect(-10, 0, 20, 26);
    if (FX) {
      FX.applyGrunge(ctx, -10, 0, 20, 26, 'plaster', 0.42, 707);
    }
    ctx.strokeStyle = 'rgba(30, 28, 24, 0.55)';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(-10, 0, 20, 26);
    ctx.fillStyle = '#363b39';
    ctx.fillRect(-7, 6, 14, 1.8);
    ctx.fillRect(-7, 11, 11, 1.8);
    ctx.fillRect(-7, 16, 13, 1.8);

    // Wet crimson arterial smear on toe-tag if blood_tag anomaly discovered
    if (b.checkedTag && b.tagAnomaly === 'blood_tag') {
      ctx.fillStyle = 'rgba(138, 12, 18, 0.88)';
      ctx.beginPath();
      ctx.ellipse(2, 15, 6.5, 8, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(92, 6, 10, 0.9)';
      ctx.fillRect(3, 21, 2, 5);
    }
    ctx.restore();

    ctx.restore();
  }

  // ==================== ANIMATION LOOP (dt <= 0.05) ====================
  var lastTime = 0;

  function tick(ts) {
    if (!lastTime) lastTime = ts;
    var dt = (ts - lastTime) / 1000;
    lastTime = ts;
    if (dt > 0.05) dt = 0.05;
    if (dt < 0) dt = 0;

    update(dt);
    render();
    global.requestAnimationFrame(tick);
  }

  // ==================== META-HORROR: VISIBILITY CHANGE ====================
  document.addEventListener('visibilitychange', function () {
    if (state.phase !== 'playing' || state.paused) return;

    if (document.hidden) {
      document.title = Math.random() < 0.5 ? 'JANGAN TINGGALKAN MEJA...' : 'LOKER 04 TERBUKA';
      state.lastTabSwitchLog = Date.now();
    } else {
      document.title = formatShiftClock(state.shiftMinutes) + ' — Ruang Pemulasaraan';
      if (Date.now() - state.lastTabSwitchLog > 1200) {
        state.sanity = Math.max(8, state.sanity - 4);
        Audio.playWetBreath(0);
        Audio.pulseNeonBuzz(0.7);
        if (proAudio) {
          proAudio.playVocalHorror('whisper_close', Math.random() < 0.5 ? -0.9 : 0.9, 0.1, 0.82, 0.9);
        }
        if (darkAdapt) {
          darkAdapt.triggerFlash(0.42);
        }
        flashScreen('cold', 180);
        setLog('Kamu baru saja menoleh keluar layar... salah satu kain kafan di ruang ini tadi bergeser.', 'anomaly');
        refreshAllUI();
      }
    }
  });

  // ==================== EVENT LISTENERS ====================
  el.btnHardMode.addEventListener('click', function () {
    state.hardMode = !state.hardMode;
    syncHardModeUI();
  });

  el.btnStart.addEventListener('click', function () {
    Audio.unlock();
    generateShift();
  });

  el.btnRetry.addEventListener('click', function () {
    Audio.unlock();
    generateShift();
  });

  el.btnReplay.addEventListener('click', function () {
    Audio.unlock();
    generateShift();
  });

  el.btnMute.addEventListener('click', function () {
    Audio.unlock();
    var next = !Audio.getMuted();
    Audio.setMuted(next);
    saveData.muted = next;
    persistSave(saveData);
    syncMuteUI();
  });

  // Help / Pause Modal
  el.btnHelp.addEventListener('click', function () {
    if (state.phase !== 'playing') return;
    state.paused = true;
    el.modalHelp.classList.remove('hidden');
  });

  function closeHelp() {
    state.paused = false;
    el.modalHelp.classList.add('hidden');
  }
  el.btnCloseHelp.addEventListener('click', closeHelp);
  el.btnResume.addEventListener('click', closeHelp);

  // Table switcher tabs
  for (var ti = 0; ti < 3; ti++) {
    (function (index) {
      el.tabBtns[index].addEventListener('click', function () {
        selectTable(index);
      });
    })(ti);
  }

  // Clipboard modal
  el.btnClipboard.addEventListener('click', openClipboard);
  el.btnCloseClipboard.addEventListener('click', closeClipboard);

  // Seal modal
  el.btnSeal.addEventListener('click', openSealModal);
  el.btnCloseSeal.addEventListener('click', closeSealModal);
  el.btnConfirmSeal.addEventListener('click', confirmFinalSeal);

  // Bottom Inspection Tools
  el.btnTag.addEventListener('click', function () {
    startInspect('tag');
  });
  el.btnCloth.addEventListener('click', function () {
    startInspect('cloth');
  });
  el.btnIncense.addEventListener('click', useKamperAndFlowerWater);

  // Canvas direct interaction
  el.canvas.addEventListener('pointerdown', handleCanvasTap);

  // Resize handling
  window.addEventListener('resize', resizeCanvas);

  // ==================== BOOTSTRAP ====================
  Audio.setMuted(!!saveData.muted);
  syncMuteUI();
  syncHardModeUI();
  updateRealClock();
  updateStartMemory();
  setInterval(updateRealClock, 15000);
  global.requestAnimationFrame(tick);
})(window);
