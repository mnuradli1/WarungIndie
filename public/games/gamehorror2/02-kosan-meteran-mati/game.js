/* ============================================================================
   KOSAN 02:00: METERAN MATI — 10x Loop Artisanal First-Person Corridor Engine
   Loop 1: 1-point perspective damp Indonesian kosan corridor, doors 01..06,
           bovenlicht louvers, hanging jemuran laundry, PLN meter box, dust
   Loop 2: 2-frame 6 FPS uncanny pocong/kuntilanak/shadow portraits + door fingers
   Loop 3: Dual-cone flashlight, fluorescent ballast flicker, dark adaptation,
           emissive crimson PLN LED, Bayer 4x4 dither & RGB chromatic aberration
   Loop 4: Zero-emoji tactile mobile thumb deck + physical 4-MCB breaker panel
   Loop 5: Spatial 3D HRTF audio via KosanAudio + HorrorAudioPro
   Loop 6: Stealth tension (torch ON vs OFF + crouch), breath gasp, behind-you
           stalking during breaker repair, peripheral shadow fake-outs
   Loop 7: Lowercase Indonesian lore scraps + 3 unlockable endings (kosan02_memory_v1)
   Loop 8: 0.35s vacuum dread-beat + camera-snap 3-frame lunging jumpscare & Dawn
   ============================================================================ */
(function () {
  'use strict';

  var HA = window.HorrorArtisanal;
  var Audio = window.KosanAudio;
  var STORAGE_KEY = 'kosan02_memory_v1';

  var VW = 240;
  var VH = 380;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // ==========================================================================
  // DOM REFERENCES
  // ==========================================================================
  var $ = function (id) { return document.getElementById(id); };
  var elShell         = $('phone-shell');
  var canvas          = $('game-canvas');
  var ctx             = canvas.getContext('2d', { alpha: false });

  var elEdgeLeft      = $('edge-left');
  var elEdgeRight     = $('edge-right');
  var elEdgeTop       = $('edge-top');
  var elEdgeBottom    = $('edge-bottom');

  var elHudTop        = $('hud-top');
  var elHudClock      = $('hud-clock');
  var elHudZone       = $('hud-zone');
  var elHudMicDot     = $('hud-mic-dot');
  var elHudKwh        = $('hud-kwh');
  var elHudKwhVal     = $('hud-kwh-val');
  var elHudBpm        = $('hud-bpm');
  var btnMute         = $('btn-mute');
  var icoSoundOn      = $('ico-sound-on');
  var icoSoundOff     = $('ico-sound-off');
  var btnNotes        = $('btn-notes');
  var elNotesBadge    = $('notes-count-badge');

  var elCorridorStrip = $('corridor-strip');
  var elStripDir      = $('strip-dir');
  var elStripPos      = $('strip-pos');
  var elStripTrip     = $('strip-trip');

  var elBreathStrip   = $('breath-strip');
  var elBreathFill    = $('breath-fill');
  var btnGyroCenter   = $('btn-gyro-recenter');
  var elRoomCaption   = $('room-caption');
  var elCrouchCaption = $('crouch-caption');

  var btnContext      = $('btn-context');
  var elCtxLabel      = $('ctx-label');

  var elCorridorDeck  = $('corridor-deck');
  var btnStep         = $('btn-step');
  var elStepMain      = $('step-main');
  var elStepSub       = $('step-sub');
  var btnTurn         = $('btn-turn');
  var elTurnSub       = $('turn-sub');
  var btnTorch        = $('btn-torch');
  var elTorchSub      = $('torch-sub');
  var btnCrouch       = $('btn-crouch');
  var elCrouchSub     = $('crouch-sub');

  // Meter Box Panel
  var elPanelMeter    = $('panel-meter');
  var elMeterLedDot   = $('meter-led-dot');
  var elMeterStatus   = $('meter-lcd-status');
  var elMeterNum      = $('meter-lcd-num');
  var elMeterHint     = $('meter-lcd-hint');
  var mcbButtons      = document.querySelectorAll('.mcb-unit');
  var btnTokenHold    = $('btn-token-hold');
  var elTokenHoldFill = $('token-hold-fill');
  var elTokenHoldLbl  = $('token-hold-lbl');
  var elBehindWarn    = $('meter-behind-warn');
  var elBehindText    = $('meter-behind-text');
  var btnMeterClose   = $('btn-meter-close');
  var btnMeterPeek    = $('btn-meter-peek');

  // Start / Modals / Endings
  var elStartScreen   = $('screen-start');
  var btnNightmare    = $('btn-nightmare-toggle');
  var elNightmareLbl  = $('nightmare-chip-lbl');
  var btnMicToggle    = $('btn-mic-toggle');
  var elMicLbl        = $('mic-chip-lbl');
  var btnGyroToggle   = $('btn-gyro-toggle');
  var elGyroLbl       = $('gyro-chip-lbl');
  var elRealClock     = $('real-clock-label');
  var elRetMemory     = $('returning-memory');
  var btnStart        = $('btn-start');

  var elModalNotes    = $('modal-notes');
  var btnCloseNotes   = $('btn-close-notes');
  var elLoreArchive   = $('lore-archive-list');

  var elModalLore     = $('modal-lore');
  var elLoreTag       = $('lore-modal-tag');
  var elLoreTitle     = $('lore-modal-title');
  var elLoreBody      = $('lore-modal-body');
  var elLoreSign      = $('lore-modal-sign');
  var btnCloseLore    = $('btn-close-lore');

  var elGameOver      = $('screen-gameover');
  var elGoTime        = $('gameover-time');
  var elGoCause       = $('gameover-cause');
  var elGoTip         = $('gameover-tip');
  var elGoStats       = $('gameover-stats');
  var btnRetry        = $('btn-retry');

  var elVictory       = $('screen-victory');
  var elVicBadge      = $('victory-badge');
  var elVicTitle      = $('victory-title');
  var elVicEpilogue   = $('victory-epilogue');
  var elVicNoteHead   = $('victory-note-head');
  var elVicNoteBody   = $('victory-note-body');
  var elVicEndings    = $('victory-endings-bar');
  var elVicStats      = $('victory-stats');
  var btnPlayAgain    = $('btn-play-again');

  // ==========================================================================
  // PERSISTENT MEMORY (PRESERVES kosan02_memory_v1 FOR HUB MEDALS & EPILOGUE)
  // ==========================================================================
  function loadMeta() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (!Array.isArray(p.endings)) p.endings = [];
        if (!Array.isArray(p.loreFound)) p.loreFound = [];
        return p;
      }
    } catch (e) {}
    return { wins: 0, nightmareWins: 0, deaths: 0, runs: 0, lastCause: '', endings: [], loreFound: [] };
  }

  function saveMeta(m) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(m)); } catch (e) {}
  }

  var meta = loadMeta();
  var micSensor = window.HorrorMic ? window.HorrorMic.create() : null;
  var gyroSensor = window.HorrorGyro ? window.HorrorGyro.create({ maxDeg: 28, smooth: 0.22 }) : null;

  // ==========================================================================
  // PROCEDURAL TEXTURES & MULTI-FRAME PORTRAITS (LOOPS 1 & 2)
  // ==========================================================================
  var sceneCanvas = document.createElement('canvas');
  sceneCanvas.width = VW;
  sceneCanvas.height = VH;
  var sceneCtx = sceneCanvas.getContext('2d', { willReadFrequently: true });
  var outImg = ctx.createImageData(VW, VH);

  var texPlaster = HA.bakeSurface(128, 128, 'plaster', 17);
  var texTile    = HA.bakeSurface(128, 128, 'hospital_tile', 41);
  var texWood    = HA.bakeSurface(96, 128, 'wood', 73);
  var texSteel   = HA.bakeSurface(96, 96, 'morgue_steel', 99);
  var texCeil    = HA.bakeSurface(128, 96, 'bunker_concrete', 131);

  var portraits = {
    pocong:     [HA.bakePortrait('pocong', 0), HA.bakePortrait('pocong', 1), HA.bakePortrait('pocong', 2)],
    kuntilanak: [HA.bakePortrait('kuntilanak', 0), HA.bakePortrait('kuntilanak', 1), HA.bakePortrait('kuntilanak', 2)],
    shadow:     [HA.bakePortrait('shadow', 0), HA.bakePortrait('shadow', 1)]
  };

  var dustMotes = HA.createDustMotes(26, VW, VH);

  // ==========================================================================
  // CORRIDOR ARCHITECTURE & LORE DATA (LOOPS 1 & 7)
  // depth: 0.0 (Kamar 04) -> 5.0 (Panel PLN dead end)
  // ==========================================================================
  var DOORS = [
    { side: -1, z: 0.35, num: '04', color: '#465448', owned: true },
    { side:  1, z: 1.05, num: '03', color: '#54473c', sandals: true },
    { side: -1, z: 2.15, num: '05', color: '#423c38', cursed: true },
    { side:  1, z: 2.65, num: '02', color: '#4f463d' },
    { side: -1, z: 3.65, num: '06', color: '#4b443b' },
    { side:  1, z: 4.05, num: '01', color: '#49423a' },
    { side: -1, z: 4.55, num: 'KM', color: '#394a52', wet: true }
  ];

  var LORE_SCRAPS = [
    {
      id: 'note1',
      z: 0.65,
      side: -1,
      tag: 'SOBEKAN 1/3 • DEPAN PINTU 04',
      title: 'kertas terselip di kusen 04',
      body: 'kalau jam dua meteran bunyi tit.. tit.. jangan nunggu sampai padam total.\n\njalannya pelan saja. kalau dengar bunyi telapak basah di belakangmu, langsung matikan senter lalu jongkok. dia cuma mengejar yang menyorot mukanya.',
      sign: '— raka, penghuni kamar 04 (okt)'
    },
    {
      id: 'note2',
      z: 2.35,
      side: -1,
      tag: 'SOBEKAN 2/3 • DEKAT JEMURAN 05',
      title: 'nota laundri basah dekat kamar 05',
      body: 'kamar 05 digembok dari luar sejak nadia tidak pernah pulang dua tahun lalu.\n\ntapi tiap malam jam 02:00 pintunya selalu celah sedikit, dan bajuku di jemuran sering bergeser sendiri seperti ada yang berdiri di baliknya.',
      sign: '— catatan tanpa nama'
    },
    {
      id: 'note3',
      z: 4.25,
      side: 1,
      tag: 'SOBEKAN 3/3 • BAWAH PIPA PANEL PLN',
      title: 'kwitansi token yang diremas',
      body: 'ibu kos bilang kabel kamar 05 masih nyambung ke panel utama kita.\n\nmcb paling kanan itu (c04 • km 05) selalu naik sendiri tiap malam. kalau kau berani menurunkan sakelar kamar 05 di padam terakhir sebelum lari pulang... mungkin besok malam meterannya takkan bunyi lagi.',
      sign: '— raka (malam terakhir sebelum pindah)'
    }
  ];

  // ==========================================================================
  // GAME STATE
  // ==========================================================================
  var state = {
    phase: 'start', // 'start' | 'playing' | 'paused' | 'dread' | 'scare' | 'gameover' | 'victory'
    time: 0,
    nightTime: 0,        // 0..150 in-game minutes (02:00 -> 04:30)
    nightmare: false,

    // Player corridor kinematics
    depth: 0.15,         // 0.0 (Kamar 04) .. 5.0 (PLN Panel)
    facing: 1,           // +1 toward PLN (depth 5), -1 toward Kamar 04 (depth 0)
    turnAnim: 0,         // 0..1 whip-pan transition
    walkPhase: 0,
    stepTimer: 0,
    crouched: false,
    crouchAmt: 0,        // 0..1 visual smooth camera drop
    breath: 100,
    breathExhausted: false,

    // Aiming & Lighting
    torchOn: true,
    aimX: 0.5,           // 0..1 normalized screen aim
    aimY: 0.48,
    targetAimX: 0.5,
    targetAimY: 0.48,
    darkBlind: 0,        // dark adaptation temporary blindness
    fluoPower: 0.7,      // overhead fluorescent tube glow
    fluoFlicker: 0,
    lightning: 0,
    nextLightningAt: 16,
    nextFakeoutAt: 14,

    // Power & Trip Progression (3 trips across the night)
    tripStage: 1,        // 1, 2, 3
    tripNeedReturn: false, // true after fixing panel -> walk back to Kamar 04!
    kwh: 38,             // 0..100%
    powerOut: false,
    meterOpen: false,
    mcb: [false, false, false, true], // 0:Utama, 1:Lorong, 2:KM04, 3:KM05 (cursed)
    tokenHoldProg: 0,
    tokenHoldStep: 0,
    meterBeepTimer: 0.4,
    cutKamar05Final: false,

    // Lore & Stats
    loreFound: { note1: false, note2: false, note3: false },
    tripsFixed: 0,
    stealthEscapes: 0,

    // Stalker AI ("Penghuni Kamar 05")
    stalker: {
      state: 'dormant', // 'dormant' | 'door_peek' | 'stalking' | 'passing' | 'retreating' | 'lunge'
      archetype: 'pocong', // 'pocong' | 'kuntilanak'
      depth: 2.15,
      sideOffset: 0,     // -0.32 left door .. 0 center .. +0.32 right
      timer: 9,
      stepTimer: 0.6,
      glareTime: 0,
      behindWarned: false,
      door05Crack: 0.05  // 0..1 how wide door 05 is ajar
    },

    // Peripheral shadow fakeout
    fakeout: {
      active: false,
      depth: 3.4,
      xOff: 0,
      life: 0
    },

    // Dread / Scare / Dawn choreography
    bpm: 68,
    panic: 0,
    dreadTimer: 0,
    scareTimer: 0,
    scareArchetype: 'pocong',
    deathCause: '',
    deathTip: '',
    captionText: '',
    captionTimer: 0,
    captionDanger: false,
    dawnAmt: 0
  };

  // Controls held
  var holdStep = false;
  var holdCrouch = false;
  var holdToken = false;
  var keys = {};
  var dragAim = { active: false, pointerId: null, lastX: 0, lastY: 0 };
  var parentPaused = false;
  var lastFrameDt = 0.016;

  // ==========================================================================
  // HELPERS: CLOCK, SHAKE, CAPTIONS, ENDINGS
  // ==========================================================================
  function formatClock(mins) {
    var total = 120 + Math.floor(clamp(mins, 0, 150));
    var h = Math.floor(total / 60);
    var m = total % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  function triggerShake(kind) {
    var cls = kind === 'hard' ? 'shake-hard' : 'shake-mild';
    elShell.classList.remove('shake-mild', 'shake-hard');
    void elShell.offsetWidth;
    elShell.classList.add(cls);
  }
  if (Audio && Audio.setShakeCallback) Audio.setShakeCallback(triggerShake);

  function showCaption(text, dur, isDanger) {
    state.captionText = text;
    state.captionTimer = dur || 3.4;
    state.captionDanger = !!isDanger;
    elRoomCaption.textContent = text;
    elRoomCaption.classList.toggle('danger', !!isDanger);
    elRoomCaption.hidden = false;
  }

  function loreCount() {
    var n = 0;
    if (state.loreFound.note1) n++;
    if (state.loreFound.note2) n++;
    if (state.loreFound.note3) n++;
    return n;
  }

  function getZoneLabel() {
    if (state.meterOpen) return 'PANEL PLN';
    if (state.depth < 0.85) return 'DEPAN KM 04';
    if (state.depth < 1.85) return 'LORONG KM 03';
    if (state.depth < 2.95) return 'DEPAN KM 05';
    if (state.depth < 3.95) return 'JEMURAN KM 06';
    if (state.depth < 4.65) return 'KAMAR MANDI';
    return 'UJUNG PANEL PLN';
  }

  // ==========================================================================
  // START SCREEN REAL-TIME CLOCK & RETURNING PLAYER MEMORY
  // ==========================================================================
  function refreshStartMeta() {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, '0');
    var mm = String(now.getMinutes()).padStart(2, '0');
    elRealClock.textContent = hh + ':' + mm + ' WIB • LORONG LT. 2';

    if (meta.deaths > 0 || meta.wins > 0) {
      elRetMemory.hidden = false;
      if (meta.wins > 0 && meta.endings.length >= 2) {
        elRetMemory.textContent = 'meteran itu masih berbunyi di ujung lorong, meski kau sudah tahu soal kamar 05.';
      } else if (meta.deaths > 0) {
        elRetMemory.textContent = 'sentermu pernah padam di lorong ini (' + meta.deaths + 'x). pintu 05 masih sedikit terbuka.';
      } else {
        elRetMemory.textContent = 'subuh kemarin kau lolos. tapi malam ini tokennya turun lebih cepat.';
      }
    } else {
      elRetMemory.hidden = true;
    }
  }
  refreshStartMeta();

  // ==========================================================================
  // MUTE & SENSOR CONTROLS
  // ==========================================================================
  function syncMuteUI() {
    var isM = Audio.isMuted();
    icoSoundOn.hidden = isM;
    icoSoundOff.hidden = !isM;
  }
  syncMuteUI();

  btnMute.addEventListener('click', function () {
    Audio.ensure();
    Audio.toggleMute();
    syncMuteUI();
  });

  if (window.WarungIndieSDK && window.WarungIndieSDK.onParentCommand) {
    window.WarungIndieSDK.onParentCommand('mute', function (isMuted) {
      Audio.setMuted(!!isMuted);
      syncMuteUI();
    });
    window.WarungIndieSDK.onParentCommand('pause', function (isPaused) {
      if (isPaused) {
        if (state.phase === 'playing') {
          parentPaused = true;
          state.phase = 'paused';
          holdStep = false; holdCrouch = false; holdToken = false;
          keys = {};
          btnStep.classList.remove('held');
          btnCrouch.classList.remove('held');
          Audio.setPaused(true);
        }
      } else if (parentPaused && state.phase === 'paused' && elModalNotes.hidden && elModalLore.hidden) {
        parentPaused = false;
        state.phase = 'playing';
        Audio.setPaused(false);
      }
    });
  }

  btnNightmare.addEventListener('click', function () {
    state.nightmare = !state.nightmare;
    btnNightmare.setAttribute('aria-pressed', state.nightmare ? 'true' : 'false');
    btnNightmare.classList.toggle('hard-on', state.nightmare);
    elNightmareLbl.textContent = state.nightmare ? 'Malam Ke-2' : 'Normal';
  });

  btnMicToggle.addEventListener('click', function () {
    if (!micSensor) return;
    if (micSensor.isEnabled()) {
      micSensor.disable();
      btnMicToggle.classList.remove('active');
      btnMicToggle.setAttribute('aria-pressed', 'false');
      elMicLbl.textContent = 'Mic';
      elHudMicDot.hidden = true;
      return;
    }
    elMicLbl.textContent = '...';
    micSensor.enable().then(function (res) {
      if (res && res.ok) {
        btnMicToggle.classList.add('active');
        btnMicToggle.setAttribute('aria-pressed', 'true');
        elMicLbl.textContent = 'Mic ON';
      } else {
        btnMicToggle.classList.remove('active');
        elMicLbl.textContent = 'Mic Off';
      }
    });
  });

  btnGyroToggle.addEventListener('click', function () {
    if (!gyroSensor) return;
    if (gyroSensor.isEnabled()) {
      gyroSensor.disable();
      btnGyroToggle.classList.remove('active');
      btnGyroToggle.setAttribute('aria-pressed', 'false');
      elGyroLbl.textContent = 'Gyro';
      btnGyroCenter.hidden = true;
      return;
    }
    gyroSensor.enable().then(function (res) {
      if (res && res.ok) {
        btnGyroToggle.classList.add('active');
        btnGyroToggle.setAttribute('aria-pressed', 'true');
        elGyroLbl.textContent = 'Gyro ON';
      } else {
        btnGyroToggle.classList.remove('active');
        elGyroLbl.textContent = 'Gyro Off';
      }
    });
  });

  btnGyroCenter.addEventListener('click', function () {
    if (gyroSensor && gyroSensor.recenter) gyroSensor.recenter();
  });

  // ==========================================================================
  // TRIP CONFIGURATION & MCB BREAKER PANEL LOGIC (LOOPS 4 & 6)
  // ==========================================================================
  function setupTrip(stageNum) {
    state.tripStage = stageNum;
    state.tripNeedReturn = false;
    state.tokenHoldProg = 0;
    state.tokenHoldStep = 0;

    if (stageNum === 1) {
      state.kwh = state.nightmare ? 24 : 36;
      state.mcb = [false, true, false, true]; // Utama & KM 04 tripped, KM 05 glowing ON
      state.fluoPower = state.nightmare ? 0.25 : 0.65;
    } else if (stageNum === 2) {
      state.kwh = state.nightmare ? 20 : 28;
      state.mcb = [false, false, false, true]; // All 3 tripped, KM 05 drawing power!
      state.fluoPower = 0.12;
      Audio.playPowerTrip();
    } else {
      state.kwh = state.nightmare ? 16 : 22;
      state.mcb = [false, false, false, true]; // Final blackout trip!
      state.fluoPower = 0.0;
      Audio.playPowerTrip();
    }
    state.powerOut = false;
    syncMeterPanelUI();
  }

  function mainBreakersUp() {
    return state.mcb[0] && state.mcb[1] && state.mcb[2];
  }

  function syncMeterPanelUI() {
    var allMain = mainBreakersUp();
    var kwhDisp = (state.kwh * 0.12).toFixed(1);
    elMeterNum.textContent = (state.powerOut ? '00.0' : (kwhDisp.length < 4 ? '0' + kwhDisp : kwhDisp)) + ' kWh';

    var restored = state.tripNeedReturn;
    elMeterLedDot.classList.toggle('ok', restored);
    elMeterStatus.classList.toggle('ok', restored);
    elMeterNum.classList.toggle('ok', restored);

    if (restored) {
      elMeterStatus.textContent = 'TOKEN TERISI';
      elMeterHint.textContent = 'listrik kembali stabil. segera kembali ke kamar 04.';
      btnTokenHold.disabled = true;
      elTokenHoldLbl.textContent = 'TOKEN SUDAH TERISI';
    } else if (!allMain) {
      elMeterStatus.textContent = state.powerOut ? 'PADAM TOTAL' : 'MCB TURUN';
      elMeterHint.textContent = state.mcb[3] && state.tripStage >= 2
        ? 'naikkan mcb utama, lorong & km 04. (km 05 menyedot arus...)'
        : 'naikkan mcb yang turun terlebih dahulu.';
      btnTokenHold.disabled = true;
      elTokenHoldLbl.textContent = 'NAIKKAN MCB DULU';
    } else {
      elMeterStatus.textContent = state.powerOut ? 'DARURAT 0 kWh' : 'KREDIT KRITIS';
      elMeterHint.textContent = state.tripStage === 3 && !state.mcb[3]
        ? 'jalur kamar 05 terputus. tahan untuk isi token darurat.'
        : 'tahan tombol token sambil dengarkan suara di belakangmu.';
      btnTokenHold.disabled = false;
      elTokenHoldLbl.textContent = 'TAHAN: INPUT TOKEN DARURAT';
    }

    elTokenHoldFill.style.width = Math.round(state.tokenHoldProg * 100) + '%';

    for (var i = 0; i < mcbButtons.length; i++) {
      var btn = mcbButtons[i];
      var idx = parseInt(btn.getAttribute('data-mcb'), 10);
      var isOn = !!state.mcb[idx];
      btn.classList.toggle('on', isOn);
      btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      var stEl = btn.querySelector('.mcb-state');
      if (stEl) stEl.textContent = isOn ? 'ON' : 'OFF';
    }
  }

  function openMeterPanel() {
    if (state.phase !== 'playing' || state.meterOpen) return;
    state.meterOpen = true;
    holdStep = false;
    holdCrouch = false;
    state.crouched = false;
    Audio.setCrouched(false);
    elPanelMeter.hidden = false;
    elCorridorDeck.hidden = true;
    btnContext.hidden = true;
    Audio.playMcbFlip(false, false);
    syncMeterPanelUI();

    // Opening the panel makes noise — stalker may begin creeping behind you!
    if (state.stalker.state === 'dormant' && !state.tripNeedReturn) {
      state.stalker.state = 'stalking';
      state.stalker.archetype = state.tripStage === 2 ? 'kuntilanak' : 'pocong';
      state.stalker.depth = state.tripStage === 1 ? 0.95 : 1.45;
      state.stalker.sideOffset = 0;
      state.stalker.timer = state.nightmare ? 12 : 10;
      state.stalker.stepTimer = 0.85;
      state.stalker.behindWarned = false;
    }
  }

  function closeMeterPanel(turnBack) {
    if (!state.meterOpen) return;
    state.meterOpen = false;
    holdToken = false;
    elPanelMeter.hidden = true;
    elCorridorDeck.hidden = false;
    if (turnBack) {
      doTurnAround();
    }
  }

  for (var mi = 0; mi < mcbButtons.length; mi++) {
    mcbButtons[mi].addEventListener('click', function () {
      if (state.phase !== 'playing' || !state.meterOpen) return;
      var idx = parseInt(this.getAttribute('data-mcb'), 10);
      // Once token is filled, lock main MCBs UP so UI stays consistent (still allow cutting KM 05 on Trip 3)
      if (state.tripNeedReturn && idx < 3) return;
      state.mcb[idx] = !state.mcb[idx];
      Audio.playMcbFlip(state.mcb[idx], idx === 3);

      // Flipping cursed Kamar 05 breaker OFF causes an eerie reaction in corridor!
      if (idx === 3 && !state.mcb[3]) {
        if (state.tripStage < 3) {
          showCaption('sakelar kamar 05 baru kuturunkan... terdengar ketukan dari arah belakang.', 3.2, true);
          Audio.playDoorKnock(-0.6, 3, 0.72);
          // On Trip 1-2, it stubbornly snaps back ON later unless done at Trip 3
        } else {
          state.cutKamar05Final = true;
          showCaption('jalur kamar 05 terputus. seluruh lorong mendadak senyap...', 3.4, false);
          Audio.triggerVacuumSilence(2.2);
        }
      }
      syncMeterPanelUI();
    });
  }

  btnTokenHold.addEventListener('pointerdown', function (e) {
    if (btnTokenHold.disabled || state.phase !== 'playing') return;
    e.preventDefault();
    holdToken = true;
    if (btnTokenHold.setPointerCapture) {
      try { btnTokenHold.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });
  function releaseTokenHold() { holdToken = false; }
  btnTokenHold.addEventListener('pointerup', releaseTokenHold);
  btnTokenHold.addEventListener('pointercancel', releaseTokenHold);
  btnTokenHold.addEventListener('lostpointercapture', releaseTokenHold);

  btnMeterClose.addEventListener('click', function () { closeMeterPanel(false); });
  btnMeterPeek.addEventListener('click', function () { closeMeterPanel(true); });

  // ==========================================================================
  // NOTES & LORE MODALS
  // ==========================================================================
  function renderLoreArchive() {
    elLoreArchive.innerHTML = '';
    var foundAny = false;
    for (var i = 0; i < LORE_SCRAPS.length; i++) {
      var sc = LORE_SCRAPS[i];
      if (!state.loreFound[sc.id]) continue;
      foundAny = true;
      var div = document.createElement('div');
      div.className = 'lore-entry';
      div.innerHTML = '<strong>' + sc.tag + '</strong>' + sc.body.replace(/\n\n/g, ' ');
      elLoreArchive.appendChild(div);
    }
    if (!foundAny) {
      var empty = document.createElement('div');
      empty.className = 'lore-entry';
      empty.textContent = 'belum ada sobekan catatan ditemukan di lorong (0/3).';
      elLoreArchive.appendChild(empty);
    }
  }

  function openNotesModal() {
    if (state.phase !== 'playing') return;
    state.phase = 'paused';
    Audio.setPaused(true);
    holdStep = false; holdCrouch = false; holdToken = false;
    renderLoreArchive();
    elModalNotes.hidden = false;
  }

  function closeNotesModal() {
    if (state.phase !== 'paused') return;
    elModalNotes.hidden = true;
    state.phase = 'playing';
    Audio.setPaused(false);
  }

  function openLoreScrap(scrap) {
    state.loreFound[scrap.id] = true;
    if (meta.loreFound.indexOf(scrap.id) === -1) {
      meta.loreFound.push(scrap.id);
      saveMeta(meta);
    }
    Audio.playPaperRustle();
    var c = loreCount();
    elNotesBadge.textContent = String(c);
    elNotesBadge.hidden = false;

    state.phase = 'paused';
    Audio.setPaused(true);
    holdStep = false; holdCrouch = false; holdToken = false;

    elLoreTag.textContent = scrap.tag;
    elLoreTitle.textContent = scrap.title;
    elLoreBody.textContent = scrap.body;
    elLoreSign.textContent = scrap.sign;
    elModalLore.hidden = false;
  }

  function closeLoreScrap() {
    if (state.phase !== 'paused') return;
    elModalLore.hidden = true;
    state.phase = 'playing';
    Audio.setPaused(false);
  }

  btnNotes.addEventListener('click', openNotesModal);
  btnCloseNotes.addEventListener('click', closeNotesModal);
  btnCloseLore.addEventListener('click', closeLoreScrap);

  // ==========================================================================
  // CORRIDOR CONTROLS (MOBILE THUMB + POINTER CAPTURE + DESKTOP KEYBOARD)
  // ==========================================================================
  function doTurnAround() {
    if (state.phase !== 'playing' || state.meterOpen) return;
    state.facing = state.facing === 1 ? -1 : 1;
    state.turnAnim = 1.0;
    Audio.playTurnRustle();
    btnTurn.classList.toggle('back', state.facing === -1);
    elStepMain.textContent = state.facing === 1 ? 'MAJU' : 'PULANG';
    elTurnSub.textContent = state.facing === 1 ? 'cek belakang' : 'hadap pln';
  }

  function toggleTorch() {
    if (state.phase !== 'playing' || state.meterOpen) return;
    state.torchOn = !state.torchOn;
    Audio.playFlashClick(state.torchOn);
    if (!state.torchOn) {
      state.darkBlind = 0.85; // realistic dark adaptation!
    } else {
      state.darkBlind = 0;
    }
    syncTorchUI();
  }

  function syncTorchUI() {
    btnTorch.classList.toggle('active', state.torchOn);
    elTorchSub.textContent = state.torchOn ? 'nyala' : 'mati';
  }

  function setStepHeld(down, e) {
    if (e) e.preventDefault();
    if (state.phase !== 'playing' || state.meterOpen) return;
    Audio.ensure();
    holdStep = down;
    btnStep.classList.toggle('held', down);
    if (down && e && e.pointerId != null && btnStep.setPointerCapture) {
      try { btnStep.setPointerCapture(e.pointerId); } catch (err) {}
    }
  }
  btnStep.addEventListener('pointerdown', function (e) { setStepHeld(true, e); });
  btnStep.addEventListener('pointerup', function (e) { setStepHeld(false, e); });
  btnStep.addEventListener('pointercancel', function (e) { setStepHeld(false, e); });
  btnStep.addEventListener('lostpointercapture', function (e) { setStepHeld(false, e); });

  function setCrouchHeld(down, e) {
    if (e) e.preventDefault();
    if (state.phase !== 'playing' || state.meterOpen) return;
    Audio.ensure();
    holdCrouch = down;
    btnCrouch.classList.toggle('held', down);
    if (down && e && e.pointerId != null && btnCrouch.setPointerCapture) {
      try { btnCrouch.setPointerCapture(e.pointerId); } catch (err) {}
    }
  }
  btnCrouch.addEventListener('pointerdown', function (e) { setCrouchHeld(true, e); });
  btnCrouch.addEventListener('pointerup', function (e) { setCrouchHeld(false, e); });
  btnCrouch.addEventListener('pointercancel', function (e) { setCrouchHeld(false, e); });
  btnCrouch.addEventListener('lostpointercapture', function (e) { setCrouchHeld(false, e); });

  btnTurn.addEventListener('click', function () {
    Audio.ensure();
    doTurnAround();
  });

  btnTorch.addEventListener('click', function () {
    Audio.ensure();
    toggleTorch();
  });

  // Canvas drag aims flashlight smoothly
  canvas.addEventListener('pointerdown', function (e) {
    if (state.phase !== 'playing' || state.meterOpen) return;
    e.preventDefault();
    Audio.ensure();
    dragAim.active = true;
    dragAim.pointerId = e.pointerId;
    dragAim.lastX = e.clientX;
    dragAim.lastY = e.clientY;
    var rect = canvas.getBoundingClientRect();
    state.targetAimX = clamp((e.clientX - rect.left) / rect.width, 0.12, 0.88);
    state.targetAimY = clamp((e.clientY - rect.top) / rect.height, 0.15, 0.78);
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });

  canvas.addEventListener('pointermove', function (e) {
    if (state.phase !== 'playing' || state.meterOpen) return;
    if (dragAim.active && e.pointerId === dragAim.pointerId) {
      e.preventDefault();
      var rect = canvas.getBoundingClientRect();
      state.targetAimX = clamp((e.clientX - rect.left) / rect.width, 0.10, 0.90);
      state.targetAimY = clamp((e.clientY - rect.top) / rect.height, 0.14, 0.80);
    } else if (e.pointerType === 'mouse') {
      var r = canvas.getBoundingClientRect();
      state.targetAimX = clamp((e.clientX - r.left) / r.width, 0.12, 0.88);
      state.targetAimY = clamp((e.clientY - r.top) / r.height, 0.15, 0.78);
    }
  });

  function endCanvasDrag(e) {
    if (dragAim.active && (e.pointerId == null || e.pointerId === dragAim.pointerId)) {
      dragAim.active = false;
      dragAim.pointerId = null;
    }
  }
  canvas.addEventListener('pointerup', endCanvasDrag);
  canvas.addEventListener('pointercancel', endCanvasDrag);
  canvas.addEventListener('lostpointercapture', endCanvasDrag);

  // Context action button
  var activeContext = null;
  function updateContextAction() {
    if (state.phase !== 'playing' || state.meterOpen || state.crouched) {
      activeContext = null;
      btnContext.hidden = true;
      return;
    }

    // 1. At PLN Meter Panel (depth >= 4.45 & facing forward)
    if (state.depth >= 4.42 && state.facing === 1) {
      activeContext = { kind: 'meter' };
      elCtxLabel.textContent = state.tripNeedReturn ? 'CEK PANEL METERAN PLN' : 'BUKA PANEL METERAN PLN';
      btnContext.className = 'context-bar' + (!state.tripNeedReturn ? ' urgent' : '');
      btnContext.hidden = false;
      return;
    }

    // 2. Back at Kamar 04 after repairing panel (depth <= 0.55)
    if (state.depth <= 0.55 && state.tripNeedReturn) {
      activeContext = { kind: 'room04' };
      elCtxLabel.textContent = state.tripStage >= 3 ? 'MASUK KAMAR 04 — KUNCI PINTU' : 'MASUK KAMAR 04 & ISTIRAHAT';
      btnContext.className = 'context-bar safe';
      btnContext.hidden = false;
      return;
    }

    // 3. Nearby unread lore scrap (when torch is ON)
    if (state.torchOn) {
      for (var i = 0; i < LORE_SCRAPS.length; i++) {
        var sc = LORE_SCRAPS[i];
        if (!state.loreFound[sc.id] && Math.abs(state.depth - sc.z) < 0.42) {
          activeContext = { kind: 'lore', scrap: sc };
          elCtxLabel.textContent = 'AMBIL SOBEKAN CATATAN (' + (loreCount() + 1) + '/3)';
          btnContext.className = 'context-bar';
          btnContext.hidden = false;
          return;
        }
      }
    }

    activeContext = null;
    btnContext.hidden = true;
  }

  btnContext.addEventListener('click', function () {
    if (!activeContext || state.phase !== 'playing') return;
    Audio.ensure();
    if (activeContext.kind === 'meter') {
      openMeterPanel();
    } else if (activeContext.kind === 'lore') {
      openLoreScrap(activeContext.scrap);
    } else if (activeContext.kind === 'room04') {
      completeCurrentTripAtRoom04();
    }
  });

  function completeCurrentTripAtRoom04() {
    Audio.playMcbFlip(true, false);
    if (state.tripStage >= 3) {
      triggerVictory();
      return;
    }
    var nextStage = state.tripStage + 1;
    state.nightTime = nextStage === 2 ? 48 : 102; // 02:48 / 03:42
    state.facing = 1;
    btnTurn.classList.remove('back');
    elStepMain.textContent = 'MAJU';
    elTurnSub.textContent = 'cek belakang';

    setupTrip(nextStage);

    // Reset stalker for escalated round
    state.stalker.state = 'dormant';
    state.stalker.depth = 2.15;
    state.stalker.timer = state.nightmare ? 5.5 : 8.5;
    state.stalker.door05Crack = nextStage === 2 ? 0.35 : 0.65;

    if (nextStage === 2) {
      showCaption('02:48. lampu lorong baru saja padam lagi... pintu kamar 05 terbuka lebih lebar.', 4.4, true);
      Audio.playDoorCreak(-0.7);
    } else {
      showCaption('03:42. padam total. satu kali lagi sampai subuh... jangan berhenti di dekat kamar 05.', 4.6, true);
      Audio.playDoorKnock(-0.75, 3, 0.9);
    }
  }

  // Desktop keyboard convenience
  window.addEventListener('keydown', function (e) {
    keys[e.code] = true;
    if (state.phase === 'playing') {
      if (e.code === 'KeyF') toggleTorch();
      if (e.code === 'KeyQ' || e.code === 'KeyS' || e.code === 'ArrowDown') {
        if (!e.repeat) doTurnAround();
      }
      if ((e.code === 'KeyE' || e.code === 'Space') && activeContext && !state.meterOpen) {
        e.preventDefault();
        btnContext.click();
      }
    }
    if (e.code === 'Escape') {
      if (state.meterOpen) closeMeterPanel(false);
      else if (!elModalNotes.hidden) closeNotesModal();
      else if (!elModalLore.hidden) closeLoreScrap();
    }
  });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });

  window.addEventListener('blur', function () {
    holdStep = false; holdCrouch = false; holdToken = false;
    keys = {};
    btnStep.classList.remove('held');
    btnCrouch.classList.remove('held');
  });

  // ==========================================================================
  // DREAD-BEAT -> LUNGING JUMPSCARE -> GAME OVER & VICTORY (LOOP 8)
  // ==========================================================================
  function triggerDreadAndScare(archetype, cause, tip) {
    if (state.phase !== 'playing') return;
    closeMeterPanel(false);
    holdStep = false; holdCrouch = false; holdToken = false;
    state.crouched = false;
    Audio.setCrouched(false);

    state.phase = 'dread';
    state.dreadTimer = 0.35; // Exact 0.35s vacuum dread-beat!
    state.scareTimer = 0;
    state.scareArchetype = archetype || 'pocong';
    state.deathCause = cause;
    state.deathTip = tip;

    // Camera snap toward threat!
    var relD = (state.stalker.depth - state.depth) * state.facing;
    if (relD < 0) {
      state.facing = -state.facing;
      state.turnAnim = 0.65;
    }
    // Pull entity into dread-beat focal range so 0.35s vacuum beat reveals it right in the beam
    if (Math.abs(state.stalker.depth - state.depth) > 1.15) {
      state.stalker.depth = clamp(state.depth + state.facing * 0.92, 0.25, 4.75);
    }
    state.stalker.sideOffset = 0;
    state.torchOn = true;
    state.darkBlind = 0;
    state.aimX = 0.5;
    state.aimY = 0.44;
    state.panic = 1.0;

    elHudTop.hidden = true;
    elCorridorStrip.hidden = true;
    elBreathStrip.hidden = true;
    elCorridorDeck.hidden = true;
    btnContext.hidden = true;
    btnGyroCenter.hidden = true;
    elRoomCaption.hidden = true;
    elCrouchCaption.hidden = true;
    elBehindWarn.hidden = true;
    elModalNotes.hidden = true;
    elModalLore.hidden = true;
    elEdgeLeft.classList.remove('active');
    elEdgeRight.classList.remove('active');
    elEdgeTop.classList.remove('active');
    elEdgeBottom.classList.remove('active');

    Audio.playDreadBeat();
  }

  function finishGameOver() {
    state.phase = 'gameover';
    Audio.stopAmbience();
    meta.deaths = (meta.deaths || 0) + 1;
    meta.lastCause = state.deathCause;
    saveMeta(meta);

    elGoTime.textContent = formatClock(state.nightTime) + ' WIB — ' + getZoneLabel();
    elGoCause.textContent = state.deathCause;
    elGoTip.textContent = state.deathTip;
    elGoStats.textContent = 'panel diperbaiki: ' + state.tripsFixed + '/3  •  catatan: ' + loreCount() + '/3  •  lolos sembunyi: ' + state.stealthEscapes + 'x';
    elGameOver.hidden = false;
  }

  function triggerVictory() {
    state.phase = 'victory';
    state.dawnAmt = 1.0;
    state.nightTime = 150; // 04:30
    closeMeterPanel(false);

    elHudTop.hidden = true;
    elCorridorStrip.hidden = true;
    elBreathStrip.hidden = true;
    elCorridorDeck.hidden = true;
    btnContext.hidden = true;
    btnGyroCenter.hidden = true;
    elRoomCaption.hidden = true;
    elCrouchCaption.hidden = true;
    elBehindWarn.hidden = true;
    elModalNotes.hidden = true;
    elModalLore.hidden = true;
    elEdgeLeft.classList.remove('active');
    elEdgeRight.classList.remove('active');
    elEdgeTop.classList.remove('active');
    elEdgeBottom.classList.remove('active');

    Audio.stopAmbience();
    Audio.playDawn();

    // Determine Ending A / B / C
    var endingId = 'normal';
    var endingTitle = 'LISTRIK MENYALA';
    var endingBadge = '04:30 WIB — ENDING A';
    var epilogue = 'pintu kamar 04 terkunci rapat. di balik bovenlicht, langit biru subuh perlahan merembes masuk. bunyi tit.. tit.. dari ujung lorong akhirnya berhenti.';
    var noteHead = 'ibu kos • 04:36';
    var noteBody = 'nak, tadi ibu cek lorong atas mau nyapu. kok gembok kamar 05 kebuka lagi ya? padahal kamarnya kan kosong... kamu nggak keluar malam-malam kan?';

    if (state.nightmare) {
      endingId = 'nightmare';
      endingTitle = 'MALAM KEDUA SELESAI';
      endingBadge = '04:30 WIB — ENDING C (MALAM KEDUA)';
      epilogue = 'dalam gelap tanpa lampu lorong, kau berhasil menipu penghuni kamar 05 hingga fajar pecah. ubin keramik di depan pintumu masih basah oleh jejak telapak kaki yang berhenti tepat di ambang.';
      noteHead = 'catatan di bawah pintu • 04:32';
      noteBody = 'selamat pagi. besok malam jangan matikan sentermu terlalu lama. aku suka melihatmu di depan panel.';
    } else if (loreCount() >= 3 && state.cutKamar05Final) {
      endingId = 'true';
      endingTitle = 'KABEL KAMAR 05';
      endingBadge = '04:30 WIB — ENDING B (RAHASIA)';
      epilogue = 'saat sakelar c04 kamar 05 kau turunkan di padam terakhir, udara dingin di lorong langsung lenyap. tak ada lagi tarikan arus dari kamar kosong itu — dan tak ada lagi ketukan dari balik pintunya.';
      noteHead = 'arsip catatan • nadia (km 05)';
      noteBody = 'terima kasih sudah mematikan lampunya. dua tahun ini tidak ada yang berani memutus jalur kamar 05. malam ini lorong akhirnya benar-benar sepi.';
    }

    meta.wins = (meta.wins || 0) + 1;
    if (state.nightmare) meta.nightmareWins = (meta.nightmareWins || 0) + 1;
    if (meta.endings.indexOf(endingId) === -1) meta.endings.push(endingId);
    saveMeta(meta);

    elVicBadge.textContent = endingBadge;
    elVicTitle.textContent = endingTitle;
    elVicEpilogue.textContent = epilogue;
    elVicNoteHead.textContent = noteHead;
    elVicNoteBody.textContent = noteBody;

    var allEndings = [
      { id: 'normal', lbl: 'A: Listrik Menyala' },
      { id: 'true', lbl: 'B: Kabel Kamar 05' },
      { id: 'nightmare', lbl: 'C: Malam Kedua' }
    ];
    elVicEndings.innerHTML = '';
    for (var i = 0; i < allEndings.length; i++) {
      var sp = document.createElement('span');
      sp.className = 'ending-pill' + (meta.endings.indexOf(allEndings[i].id) !== -1 ? ' unlocked' : '');
      sp.textContent = allEndings[i].lbl;
      elVicEndings.appendChild(sp);
    }

    elVicStats.textContent = 'panel pln: 3/3  •  catatan: ' + loreCount() + '/3  •  lolos sembunyi: ' + state.stealthEscapes + 'x';
    elVictory.hidden = false;
  }

  // ==========================================================================
  // START / RESET GAME
  // ==========================================================================
  function startGame() {
    Audio.ensure();
    Audio.stopAmbience();
    Audio.setPaused(false);
    Audio.setCrouched(false);
    Audio.startAmbience();
    Audio.playFlashClick(true);

    meta.runs = (meta.runs || 0) + 1;
    saveMeta(meta);

    parentPaused = false;
    activeContext = null;
    keys = {};
    dragAim.active = false;
    dragAim.pointerId = null;

    state.phase = 'playing';
    state.nightTime = 0;
    state.depth = 0.15;
    state.facing = 1;
    state.turnAnim = 0;
    state.walkPhase = 0;
    state.stepTimer = 0;
    state.crouched = false;
    state.crouchAmt = 0;
    state.breath = 100;
    state.breathExhausted = false;

    state.torchOn = true;
    state.aimX = 0.5;
    state.aimY = 0.48;
    state.targetAimX = 0.5;
    state.targetAimY = 0.48;
    state.darkBlind = 0;
    state.lightning = 0;
    state.nextLightningAt = state.time + 12 + Math.random() * 10;
    state.nextFakeoutAt = state.time + 11 + Math.random() * 8;

    state.meterOpen = false;
    state.meterBeepTimer = 0.8;
    state.cutKamar05Final = false;
    state.loreFound = { note1: false, note2: false, note3: false };
    state.tripsFixed = 0;
    state.stealthEscapes = 0;
    state.dawnAmt = 0;
    state.bpm = 68;
    state.panic = 0;
    state.dreadTimer = 0;
    state.scareTimer = 0;
    state.captionTimer = 0;
    state.captionText = '';

    state.stalker = {
      state: 'dormant',
      archetype: 'pocong',
      depth: 2.15,
      sideOffset: -0.28,
      timer: state.nightmare ? 7 : 11,
      stepTimer: 0.7,
      glareTime: 0,
      behindWarned: false,
      door05Crack: 0.10
    };

    state.fakeout.active = false;
    holdStep = false; holdCrouch = false; holdToken = false;

    setupTrip(1);

    elShell.classList.remove('shake-mild', 'shake-hard');
    elStartScreen.hidden = true;
    elGameOver.hidden = true;
    elVictory.hidden = true;
    elModalNotes.hidden = true;
    elModalLore.hidden = true;
    elPanelMeter.hidden = true;
    elBreathStrip.hidden = true;
    elCrouchCaption.hidden = true;
    btnContext.hidden = true;
    elBehindWarn.hidden = true;
    elEdgeLeft.classList.remove('active');
    elEdgeRight.classList.remove('active');
    elEdgeTop.classList.remove('active');
    elEdgeBottom.classList.remove('active');
    btnStep.classList.remove('held');
    btnCrouch.classList.remove('held', 'urgent');

    elHudTop.hidden = false;
    elCorridorStrip.hidden = false;
    elCorridorDeck.hidden = false;
    elNotesBadge.hidden = true;
    elHudMicDot.hidden = !(micSensor && micSensor.isEnabled());
    btnGyroCenter.hidden = !(gyroSensor && gyroSensor.isEnabled());

    btnTurn.classList.remove('back');
    elStepMain.textContent = 'MAJU';
    elTurnSub.textContent = 'cek belakang';
    syncTorchUI();

    showCaption(
      state.nightmare
        ? '02:00. malam kedua. lampu lorong mati total dan meteran sudah menjerit di ujung.'
        : '02:00. meteran pln di ujung lorong bunyi tit.. tit.. aku harus keluar memeriksa panelnya.',
      4.6,
      state.nightmare
    );
  }

  btnStart.addEventListener('click', startGame);
  btnRetry.addEventListener('click', startGame);
  btnPlayAgain.addEventListener('click', startGame);

  // ==========================================================================
  // UPDATE LOOP (GAMEPLAY, AI, AUDIO FOLEY, STEALTH, BREAKER PUZZLE)
  // ==========================================================================
  function update(dt) {
    state.time += dt;

    // Live start screen subtle corridor atmosphere
    if (state.phase === 'start') {
      state.aimX = 0.5 + Math.sin(state.time * 0.42) * 0.08;
      state.aimY = 0.48 + Math.cos(state.time * 0.31) * 0.04;
      state.fluoPower = 0.38;
      state.fluoFlicker = Math.random() < 0.03 ? 0.0 : (Math.random() < 0.08 ? 0.3 : 1.0);
      if (state.time > state.nextLightningAt) {
        state.lightning = 0.8;
        state.nextLightningAt = state.time + 14 + Math.random() * 12;
      }
      state.lightning = Math.max(0, state.lightning - dt * 2.2);
      return;
    }

    if (state.phase === 'paused' || state.phase === 'gameover' || state.phase === 'victory') {
      return;
    }

    // 0.35s Vacuum Dread-Beat before Jumpscare
    if (state.phase === 'dread') {
      state.dreadTimer -= dt;
      state.turnAnim = Math.max(0, state.turnAnim - dt * 4.0);
      if (state.dreadTimer <= 0) {
        state.phase = 'scare';
        state.scareTimer = 0.92;
        Audio.playJumpscare();
      }
      return;
    }

    // 3-Frame Lunging Jumpscare
    if (state.phase === 'scare') {
      state.scareTimer -= dt;
      if (state.scareTimer <= 0) {
        finishGameOver();
      }
      return;
    }

    // ---- PLAYING STATE ----
    // Gentle time progression within each trip segment
    var segMax = state.tripStage === 1 ? 46 : (state.tripStage === 2 ? 100 : 149);
    if (state.nightTime < segMax) {
      state.nightTime = Math.min(segMax, state.nightTime + dt * 0.55);
    }

    // Smooth aim + optional gyro tilt
    if (gyroSensor && gyroSensor.isEnabled()) {
      var g = gyroSensor.sample();
      state.targetAimX = clamp(0.5 + g.x * 0.38, 0.10, 0.90);
      state.targetAimY = clamp(0.46 + g.y * 0.28, 0.16, 0.78);
    }
    state.aimX = lerp(state.aimX, state.targetAimX, Math.min(1, dt * 10));
    state.aimY = lerp(state.aimY, state.targetAimY, Math.min(1, dt * 10));
    state.turnAnim = Math.max(0, state.turnAnim - dt * 4.5);

    // Dark adaptation recovery
    if (!state.torchOn && state.darkBlind > 0) {
      state.darkBlind = Math.max(0, state.darkBlind - dt * 0.36);
    }

    // Fluorescent ballast flicker
    if (state.fluoPower > 0.05 && !state.powerOut) {
      if (Math.random() < dt * (state.tripStage >= 2 ? 3.5 : 1.4)) {
        state.fluoFlicker = Math.random() < 0.45 ? 0.0 : 0.35;
        if (Math.random() < 0.35) Audio.playBallastBuzz();
      } else {
        state.fluoFlicker = lerp(state.fluoFlicker, 1.0, Math.min(1, dt * 8));
      }
      Audio.setFluorescentHum(state.fluoPower * state.fluoFlicker);
    } else {
      state.fluoFlicker = 0;
      Audio.setFluorescentHum(0);
    }

    // Lightning flashes through corridor end-window
    if (state.time > state.nextLightningAt) {
      state.lightning = 0.95;
      state.nextLightningAt = state.time + 18 + Math.random() * 18;
      Audio.playThunder();
    }
    state.lightning = Math.max(0, state.lightning - dt * 2.4);

    // Crouch & Breath mechanics
    var wantCrouch = (holdCrouch || keys.ShiftLeft || keys.ShiftRight || keys.KeyC) && !state.meterOpen;
    if (wantCrouch && !state.breathExhausted) {
      if (!state.crouched) {
        state.crouched = true;
        Audio.setCrouched(true);
      }
      state.breath = Math.max(0, state.breath - dt * (state.nightmare ? 14.5 : 11.5));
      if (state.breath <= 0) {
        state.breathExhausted = true;
        state.crouched = false;
        Audio.setCrouched(false);
        Audio.playGasp();
        showCaption('napasmu habis... suara tarikan napasmu bergema di lorong.', 2.8, true);
        // Gasp alerts stalker!
        if (state.stalker.state === 'stalking' || state.stalker.state === 'passing') {
          state.stalker.glareTime += 0.9;
        }
      }
    } else {
      if (state.crouched) {
        state.crouched = false;
        Audio.setCrouched(false);
      }
      state.breath = Math.min(100, state.breath + dt * 19);
      if (state.breathExhausted && state.breath >= 35) state.breathExhausted = false;
    }
    state.crouchAmt = lerp(state.crouchAmt, state.crouched ? 1.0 : 0.0, Math.min(1, dt * 9));
    elCrouchCaption.hidden = !state.crouched;
    elBreathStrip.hidden = !state.crouched && state.breath > 96;
    elBreathFill.style.width = Math.round(state.breath) + '%';
    elBreathFill.classList.toggle('low', state.breath < 32);

    // Optional Microphone noise check
    var micSpiked = false;
    if (micSensor && micSensor.isEnabled()) {
      var mLvl = micSensor.sample();
      elHudMicDot.hidden = false;
      elHudMicDot.classList.toggle('hot', mLvl > 0.24);
      if (mLvl > 0.30) micSpiked = true;
    }

    // Walking along the corridor
    var walking = (holdStep || keys.KeyW || keys.ArrowUp) && !state.crouched && !state.meterOpen;
    if (walking) {
      var speed = state.torchOn ? 0.92 : 0.66;
      var nextD = clamp(state.depth + state.facing * speed * dt, 0.05, 4.95);
      if (Math.abs(nextD - state.depth) > 0.0005) {
        state.depth = nextD;
        state.walkPhase += dt * (state.torchOn ? 8.2 : 6.4);
        state.stepTimer -= dt;
        if (state.stepTimer <= 0) {
          state.stepTimer = state.torchOn ? 0.44 : 0.56;
          var wetFloor = state.depth > 3.9 && state.depth < 4.7;
          Audio.playPlayerStep(wetFloor);
        }
      }
    } else {
      state.stepTimer = Math.min(state.stepTimer, 0.12);
    }

    // PLN Token Drain & Beeping ("tit... tit...")
    if (!state.tripNeedReturn) {
      var drainBase = state.nightmare ? 1.35 : 0.88;
      var drainMul = state.mcb[3] ? 1.32 : 0.82; // Cursed Kamar 05 drains faster!
      state.kwh = Math.max(0, state.kwh - dt * drainBase * drainMul);
      if (state.kwh <= 0 && !state.powerOut) {
        state.powerOut = true;
        state.fluoPower = 0;
        Audio.playPowerTrip();
        showCaption('listrik padam total! segera isi token di ujung lorong!', 3.6, true);
      }

      // Iconic distant PLN meter piezo beep!
      state.meterBeepTimer -= dt;
      if (state.meterBeepTimer <= 0) {
        var critical = state.kwh < 18 || state.powerOut;
        state.meterBeepTimer = critical ? 1.15 : 2.35;
        var distToMeter = clamp((5.0 - state.depth) / 5.0, 0, 1);
        var behind = state.facing === -1;
        Audio.playMeterBeep(distToMeter, behind, critical);
      }
    }

    // Meter Panel Token Hold Progress
    if (state.meterOpen && holdToken && !btnTokenHold.disabled && !state.tripNeedReturn) {
      var fillSpeed = state.nightmare ? 0.25 : 0.30; // ~3.3s hold
      state.tokenHoldProg = clamp(state.tokenHoldProg + dt * fillSpeed, 0, 1);
      var stepNow = Math.floor(state.tokenHoldProg * 8);
      if (stepNow > state.tokenHoldStep) {
        state.tokenHoldStep = stepNow;
        Audio.playTokenKey(stepNow);
      }
      if (state.tokenHoldProg >= 1.0) {
        // Trip fixed!
        state.kwh = 88;
        state.powerOut = false;
        state.tripNeedReturn = true;
        state.tripsFixed++;
        state.fluoPower = state.tripStage === 1 ? 0.72 : (state.tripStage === 2 ? 0.38 : 0.22);
        holdToken = false;
        Audio.playPowerRestore();
        syncMeterPanelUI();
        showCaption('token masuk! sekarang balik dan masuk ke kamar 04!', 3.6, false);

        // Stalker shifts back toward Kamar 05 corridor ambush on your way home!
        if (state.stalker.state === 'stalking' && Math.abs(state.stalker.depth - state.depth) < 1.3) {
          state.stalker.state = 'retreating';
          state.stalker.timer = 2.6;
        }
      } else {
        elTokenHoldFill.style.width = Math.round(state.tokenHoldProg * 100) + '%';
      }
    } else if (state.meterOpen && !holdToken && state.tokenHoldProg > 0 && !state.tripNeedReturn) {
      state.tokenHoldProg = Math.max(0, state.tokenHoldProg - dt * 0.22);
      elTokenHoldFill.style.width = Math.round(state.tokenHoldProg * 100) + '%';
    }

    // Peripheral shadow fake-outs (psychological dread)
    if (!state.fakeout.active && state.time > state.nextFakeoutAt && state.stalker.state === 'dormant') {
      state.nextFakeoutAt = state.time + 15 + Math.random() * 14;
      state.fakeout.active = true;
      state.fakeout.depth = clamp(state.depth + state.facing * 2.1, 0.8, 4.4);
      state.fakeout.xOff = (Math.random() > 0.5 ? 1 : -1) * 0.28;
      state.fakeout.life = 0.65;
      if (Math.random() < 0.6) Audio.playFalseCue('whisper');
      else Audio.playDoorCreak(-0.6);
    }
    if (state.fakeout.active) {
      state.fakeout.life -= dt;
      state.fakeout.xOff *= (1 - dt * 2.5);
      if (state.fakeout.life <= 0) state.fakeout.active = false;
    }

    // ---- STALKER AI (LOOP 6) ----
    updateStalker(dt, walking, micSpiked);

    // ---- HUD, BPM, EDGE CUES & CAPTIONS ----
    var stDist = Math.abs(state.stalker.depth - state.depth);
    var stActive = state.stalker.state !== 'dormant';
    var threat01 = stActive ? clamp(1 - stDist / 3.4, 0, 1) : 0;
    if (state.powerOut) threat01 = Math.max(threat01, 0.45);
    state.panic = lerp(state.panic, threat01, Math.min(1, dt * 4));
    state.bpm = Math.round(68 + state.panic * 88 + (state.crouched ? 10 : 0));
    Audio.setBpm(state.bpm);

    // Edge cues & behind-you meter warning
    var relD = (state.stalker.depth - state.depth) * state.facing;
    var stalkerBehindClose = stActive && relD < 0 && stDist < 2.2;
    var stalkerAheadClose = stActive && relD >= 0 && stDist < 2.2;
    elEdgeBottom.classList.toggle('active', stalkerBehindClose);
    elEdgeTop.classList.toggle('active', stalkerAheadClose && !state.crouched);
    elEdgeLeft.classList.toggle('active', state.stalker.state === 'door_peek' && Math.abs(state.depth - 2.15) < 1.5);
    elEdgeRight.classList.toggle('active', state.fakeout.active && state.fakeout.xOff > 0);

    btnCrouch.classList.toggle('urgent', stActive && stDist < 1.75 && !state.crouched && state.torchOn);

    // Behind-you warning inside Meter Panel!
    if (state.meterOpen) {
      if (stActive && stDist < 2.4) {
        elBehindWarn.hidden = false;
        elBehindText.textContent = stDist < 1.15
          ? 'napas dingin tepat di tengkukmu — tutup & sembunyi!'
          : 'suara telapak basah makin dekat di belakangmu...';
      } else {
        elBehindWarn.hidden = true;
      }
      if (state.kwh <= 25 || state.powerOut) syncMeterPanelUI();
    }

    // Top HUD updates
    elHudClock.textContent = formatClock(state.nightTime);
    elHudZone.textContent = getZoneLabel();
    elHudKwhVal.textContent = Math.round(state.kwh) + '%';
    elHudKwh.classList.toggle('low', state.kwh < 25 || state.powerOut);
    elHudBpm.textContent = String(state.bpm);
    elHudBpm.classList.toggle('high', state.bpm > 116);

    elStripDir.textContent = state.facing === 1 ? 'ARAH: PANEL PLN' : 'ARAH: KAMAR 04';
    elStripDir.classList.toggle('back', state.facing === -1);
    elStripPos.style.left = Math.round((state.depth / 5.0) * 100) + '%';
    elStripTrip.textContent = state.tripNeedReturn
      ? 'KEMBALI KE KM 04'
      : 'PADAM ' + state.tripStage + '/3';

    if (state.captionTimer > 0) {
      state.captionTimer -= dt;
      if (state.captionTimer <= 0) elRoomCaption.hidden = true;
    }

    updateContextAction();
  }

  function updateStalker(dt, playerWalking, micSpiked) {
    var st = state.stalker;
    var dist = Math.abs(st.depth - state.depth);
    var relD = (st.depth - state.depth) * state.facing; // >0 ahead, <0 behind
    var playerHidden = state.crouched && !state.torchOn && !micSpiked;

    if (st.state === 'dormant') {
      st.timer -= dt;
      st.door05Crack = lerp(st.door05Crack, state.tripStage >= 2 ? 0.35 : 0.12, dt * 1.5);
      if (st.timer <= 0) {
        // Choose between door_peek at Kamar 05 OR corridor stalking
        if (Math.abs(state.depth - 2.15) > 0.7 && Math.random() < 0.45) {
          st.state = 'door_peek';
          st.archetype = 'kuntilanak';
          st.depth = 2.15;
          st.sideOffset = -0.30;
          st.timer = state.nightmare ? 9.5 : 12.0;
          st.glareTime = 0;
          Audio.playDoorCreak(-0.7);
          Audio.playDoorKnock(-0.7, 3, 0.78);
          showCaption('pintu kamar 05 berderit terbuka sedikit...', 3.2, true);
        } else {
          st.state = 'stalking';
          st.archetype = (state.tripStage === 2 && Math.random() < 0.4) ? 'kuntilanak' : 'pocong';
          // Spawn at opposite side of corridor from player
          st.depth = state.depth > 2.5 ? 0.75 : 4.15;
          st.sideOffset = 0;
          st.timer = state.nightmare ? 14 : 11;
          st.stepTimer = 0.55;
          st.glareTime = 0;
          Audio.triggerVacuumSilence(2.4);
          Audio.playVocal('whisper_close', (Math.random() - 0.5) * 0.8, 0, -0.8);
          showCaption('jangkrik mendadak berhenti... ada langkah basah di lorong.', 3.4, true);
        }
      }
      return;
    }

    if (st.state === 'door_peek') {
      st.door05Crack = lerp(st.door05Crack, 0.58, dt * 2.5);
      st.timer -= dt;

      // Check if player shines flashlight directly at Kamar 05 doorway peek
      var lookingAtDoor = relD > 0.2 && relD < 2.6 && state.torchOn && !state.crouched && state.aimX < 0.52;
      if (lookingAtDoor) {
        st.glareTime += dt;
        if (st.glareTime > 1.55) {
          triggerDreadAndScare(
            'kuntilanak',
            'kau menyorot celah pintu kamar 05 terlalu lama. sosok di baliknya menarikmu masuk.',
            'tip: jika pintu kamar 05 terbuka sedikit, matikan senter dan lewati pelan.'
          );
          return;
        }
      } else {
        st.glareTime = Math.max(0, st.glareTime - dt * 0.8);
      }

      // If player walks right past door 05 with flashlight ON while it's peeking -> steps out!
      if (dist < 0.55 && state.torchOn && !state.crouched) {
        st.state = 'stalking';
        st.sideOffset = 0;
        st.timer = 9;
        Audio.playVocal('distant_sob', -0.6, 0, -0.3);
        showCaption('sesuatu keluar dari kamar 05! matikan senter & sembunyi!', 3.0, true);
        return;
      }

      if (st.timer <= 0) {
        st.state = 'dormant';
        st.timer = state.nightmare ? 7 : 12;
        Audio.playDoorCreak(-0.6);
      }
      return;
    }

    if (st.state === 'stalking') {
      st.timer -= dt;
      var dirToPlayer = state.depth > st.depth ? 1 : -1;
      var moveSpeed = state.nightmare ? 0.58 : 0.44;
      if (state.powerOut) moveSpeed *= 1.25;
      if (state.torchOn && !state.crouched) moveSpeed *= 1.18;
      if (playerHidden) moveSpeed *= 0.42;

      st.depth = clamp(st.depth + dirToPlayer * moveSpeed * dt, 0.25, 4.75);

      // Spatial wet footsteps!
      st.stepTimer -= dt;
      if (st.stepTimer <= 0) {
        st.stepTimer = playerHidden ? 0.92 : (state.nightmare ? 0.58 : 0.72);
        var behind = relD < 0;
        var panX = st.sideOffset * 1.6 + (Math.random() - 0.5) * 0.22;
        Audio.playStalkerStep(panX, clamp(dist / 4.2, 0, 1), behind);
      }

      // Shining flashlight right at stalker's face provokes lunge!
      var beamOnEntity = relD > 0.15 && relD < 3.2 && state.torchOn && !state.crouched && Math.abs(state.aimX - 0.5) < 0.26;
      if (beamOnEntity) {
        st.glareTime += dt;
        if (st.glareTime > 0.65 && st.glareTime < 0.85) {
          Audio.playVocal('guttural_groan', 0, 0, -0.4);
          showCaption('jangan sorot wajahnya! matikan senter!', 2.2, true);
        }
        if (st.glareTime > (state.nightmare ? 1.25 : 1.55)) {
          triggerDreadAndScare(
            st.archetype,
            'cahaya sentermu bertahan terlalu lama di wajahnya. dalam sekejap ia sudah di depanmu.',
            'tip: matikan senter lalu tahan SEMBUNYI saat sosoknya muncul di lorong.'
          );
          return;
        }
      } else {
        st.glareTime = Math.max(0, st.glareTime - dt * 0.9);
      }

      // Close proximity check!
      if (dist < 0.62) {
        if (playerHidden) {
          // Terrifying close pass — player survives!
          st.state = 'passing';
          st.timer = 2.6;
          Audio.playVocal('whisper_close', (Math.random() > 0.5 ? 0.7 : -0.7), 0.1, 0.35);
          showCaption('bau tanah basah melintas tepat di sebelahmu... tahan napas...', 2.6, false);
        } else {
          var causeTxt = state.meterOpen
            ? 'kau terlalu lama di panel meteran tanpa menoleh. tangan dingin mencengkeram bahumu dari belakang.'
            : (micSpiked
              ? 'suara napas dari mikrofonmu terdengar jelas di lorong yang sunyi.'
              : (state.torchOn
                ? 'sentermu menyala saat ia mendekat. ia langsung menerjang dari balik gelap.'
                : 'kau masih berdiri saat langkah basah itu tiba tepat di hadapanmu.'));
          triggerDreadAndScare(
            st.archetype,
            causeTxt,
            'tip: dengarkan langkah basah (termasuk saat membuka panel pln), matikan senter & tahan SEMBUNYI.'
          );
          return;
        }
      }

      // If player stayed stealthily hidden and timer expires -> retreats!
      if (st.timer <= 0 && playerHidden) {
        st.state = 'retreating';
        st.timer = 3.2;
        state.stealthEscapes++;
        showCaption('langkah basah itu perlahan menjauh ke arah kamar 05...', 2.8, false);
      }
      return;
    }

    if (st.state === 'passing') {
      st.timer -= dt;
      // If player breaks cover (turns on torch or stands up) while it's right next to them -> instant lunge!
      if (!playerHidden && dist < 0.85) {
        triggerDreadAndScare(
          st.archetype,
          'kau bergerak terlalu cepat sebelum ia benar-benar menjauh.',
          'tip: tetap tahan SEMBUNYI dengan senter mati sampai langkahnya pergi.'
        );
        return;
      }
      if (st.timer <= 0) {
        st.state = 'retreating';
        st.timer = 3.0;
        state.stealthEscapes++;
        showCaption('suasana kembali sepi. ia menjauh.', 2.4, false);
      }
      return;
    }

    if (st.state === 'retreating') {
      st.timer -= dt;
      var awayDir = Math.abs(st.depth - state.depth) < 0.35
        ? (state.depth > 2.5 ? -1 : 1)
        : (st.depth >= state.depth ? 1 : -1);
      st.depth = clamp(st.depth + awayDir * 0.65 * dt, 0.25, 4.75);
      st.stepTimer -= dt;
      if (st.stepTimer <= 0) {
        st.stepTimer = 0.72;
        Audio.playStalkerStep(0, clamp(dist / 4.2, 0, 1), relD < 0);
      }
      if (st.timer <= 0) {
        st.state = 'dormant';
        st.timer = state.nightmare ? 7.5 : 11.5;
      }
    }
  }

  // ==========================================================================
  // LOOP 1-3: FIRST-PERSON PERSPECTIVE CORRIDOR RENDERER (240 x 380)
  // ==========================================================================
  function projectCorridorRect(relZ, vpX, vpY) {
    // Returns screen rectangle of corridor cross-section at distance relZ > 0
    var scale = 1.0 / (relZ * 0.68 + 0.42);
    var halfW = VW * 0.56 * scale;
    var topH  = VH * 0.46 * scale;
    var botH  = VH * 0.54 * scale;
    return {
      x1: vpX - halfW,
      x2: vpX + halfW,
      y1: vpY - topH,
      y2: vpY + botH,
      scale: scale
    };
  }

  function renderCorridorScene(emissiveBoxes) {
    var g = sceneCtx;
    g.fillStyle = '#07080a';
    g.fillRect(0, 0, VW, VH);

    // Camera vanishing point with aim parallax, walk bob, crouch drop & turn whip
    var bobX = Math.sin(state.walkPhase) * 3.0 * (1 - state.crouchAmt);
    var bobY = Math.abs(Math.cos(state.walkPhase)) * 3.8 * (1 - state.crouchAmt);
    var whipX = state.turnAnim > 0 ? Math.sin(state.turnAnim * Math.PI) * 44 * state.facing : 0;
    var vpX = VW * 0.5 + (0.5 - state.aimX) * 28 + bobX + whipX;
    var vpY = VH * 0.45 + (0.48 - state.aimY) * 18 + bobY + state.crouchAmt * 38;

    // Far end distance from player in current facing direction
    var farDepth = state.facing === 1 ? (5.45 - state.depth) : (state.depth + 0.75);
    farDepth = clamp(farDepth, 0.55, 6.2);

    var nearR = projectCorridorRect(0.02, vpX, vpY);
    var farR  = projectCorridorRect(farDepth, vpX, vpY);

    // 1. CEILING (stained asbestos with perspective panels)
    g.save();
    g.beginPath();
    g.moveTo(nearR.x1, nearR.y1);
    g.lineTo(nearR.x2, nearR.y1);
    g.lineTo(farR.x2, farR.y1);
    g.lineTo(farR.x1, farR.y1);
    g.closePath();
    g.clip();
    g.drawImage(texCeil, 0, 0, VW, Math.max(10, farR.y1 + 20));
    // Perspective depth shade
    var ceilGrad = g.createLinearGradient(0, 0, 0, farR.y1);
    ceilGrad.addColorStop(0, 'rgba(6, 7, 9, 0.25)');
    ceilGrad.addColorStop(1, 'rgba(2, 3, 4, 0.85)');
    g.fillStyle = ceilGrad;
    g.fillRect(0, 0, VW, farR.y1 + 4);
    g.restore();

    // 2. CERAMIC FLOOR (perspective tile grid + damp reflections)
    g.save();
    g.beginPath();
    g.moveTo(farR.x1, farR.y2);
    g.lineTo(farR.x2, farR.y2);
    g.lineTo(nearR.x2, nearR.y2);
    g.lineTo(nearR.x1, nearR.y2);
    g.closePath();
    g.clip();
    g.drawImage(texTile, 0, farR.y2 - 2, VW, VH - farR.y2 + 6);
    var floorGrad = g.createLinearGradient(0, farR.y2, 0, VH);
    floorGrad.addColorStop(0, 'rgba(2, 3, 4, 0.88)');
    floorGrad.addColorStop(0.55, 'rgba(10, 14, 15, 0.42)');
    floorGrad.addColorStop(1, 'rgba(8, 10, 12, 0.18)');
    g.fillStyle = floorGrad;
    g.fillRect(0, farR.y2 - 2, VW, VH - farR.y2 + 6);

    // Perspective ceramic tile grout lines
    g.strokeStyle = 'rgba(10, 12, 14, 0.58)';
    g.lineWidth = 1;
    for (var fi = -2; fi <= 2; fi++) {
      var frac = (fi + 2.5) / 5.0;
      g.beginPath();
      g.moveTo(lerp(farR.x1, farR.x2, frac), farR.y2);
      g.lineTo(lerp(nearR.x1, nearR.x2, frac), nearR.y2);
      g.stroke();
    }
    var startZ = Math.floor(state.depth * 2) * 0.5;
    for (var zi = 0; zi < 12; zi++) {
      var worldZ = state.facing === 1 ? (startZ + zi * 0.5) : (startZ - zi * 0.5);
      var rZ = (worldZ - state.depth) * state.facing;
      if (rZ <= 0.08 || rZ >= farDepth) continue;
      var rr = projectCorridorRect(rZ, vpX, vpY);
      g.beginPath();
      g.moveTo(rr.x1, rr.y2);
      g.lineTo(rr.x2, rr.y2);
      g.stroke();
    }

    // Wet water seepage puddle outside shared bathroom (depth 4.35..4.75)
    var bathRel = (4.52 - state.depth) * state.facing;
    if (bathRel > 0.15 && bathRel < farDepth - 0.1) {
      var br = projectCorridorRect(bathRel, vpX, vpY);
      var pW = (br.x2 - br.x1) * 0.45;
      var pX = state.facing === 1 ? br.x1 + pW * 0.55 : br.x2 - pW * 0.55;
      g.fillStyle = 'rgba(72, 102, 114, 0.36)';
      g.beginPath();
      g.ellipse(pX, br.y2, pW * 0.55, Math.max(2, 8 * br.scale), 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    // 3. LEFT & RIGHT DAMP PLASTER WALLS
    for (var side = -1; side <= 1; side += 2) {
      g.save();
      g.beginPath();
      if (side === -1) {
        g.moveTo(nearR.x1, nearR.y1);
        g.lineTo(farR.x1, farR.y1);
        g.lineTo(farR.x1, farR.y2);
        g.lineTo(nearR.x1, nearR.y2);
      } else {
        g.moveTo(farR.x2, farR.y1);
        g.lineTo(nearR.x2, nearR.y1);
        g.lineTo(nearR.x2, nearR.y2);
        g.lineTo(farR.x2, farR.y2);
      }
      g.closePath();
      g.clip();
      g.drawImage(texPlaster, side === -1 ? 0 : farR.x2 - 2, 0, side === -1 ? farR.x1 + 4 : VW - farR.x2 + 4, VH);

      // Horizontal depth shadow gradient + lower wall damp rising stain
      var wGrad = side === -1
        ? g.createLinearGradient(0, 0, farR.x1, 0)
        : g.createLinearGradient(VW, 0, farR.x2, 0);
      wGrad.addColorStop(0, 'rgba(8, 10, 9, 0.12)');
      wGrad.addColorStop(1, 'rgba(2, 3, 4, 0.88)');
      g.fillStyle = wGrad;
      g.fillRect(0, 0, VW, VH);

      // Exposed white-gray PVC electrical conduit pipe along upper wall leading to PLN panel!
      g.strokeStyle = 'rgba(138, 146, 142, 0.45)';
      g.lineWidth = 2;
      g.beginPath();
      if (side === -1) {
        g.moveTo(nearR.x1, lerp(nearR.y1, nearR.y2, 0.12));
        g.lineTo(farR.x1, lerp(farR.y1, farR.y2, 0.12));
      } else {
        g.moveTo(nearR.x2, lerp(nearR.y1, nearR.y2, 0.14));
        g.lineTo(farR.x2, lerp(farR.y1, farR.y2, 0.14));
      }
      g.stroke();
      g.restore();
    }

    // 4. END WALL (PLN METER BOX ahead OR LOCKED ENTRANCE GRILLE behind)
    g.save();
    g.fillStyle = '#121514';
    g.fillRect(farR.x1, farR.y1, farR.x2 - farR.x1, farR.y2 - farR.y1);
    g.drawImage(texPlaster, farR.x1, farR.y1, farR.x2 - farR.x1, farR.y2 - farR.y1);
    g.fillStyle = 'rgba(3, 4, 5, ' + clamp(0.46 + farDepth * 0.11, 0.36, 0.86).toFixed(2) + ')';
    g.fillRect(farR.x1, farR.y1, farR.x2 - farR.x1, farR.y2 - farR.y1);

    var ewW = farR.x2 - farR.x1;
    var ewH = farR.y2 - farR.y1;

    if (state.facing === 1) {
      // Barred high corridor rain window above PLN meter box
      var winX = farR.x1 + ewW * 0.22;
      var winY = farR.y1 + ewH * 0.08;
      var winW = ewW * 0.56;
      var winH = ewH * 0.19;
      g.fillStyle = state.lightning > 0.15
        ? 'rgba(175, 205, 232, ' + (0.35 + state.lightning * 0.55).toFixed(2) + ')'
        : (state.dawnAmt > 0.1 ? '#3c5264' : '#0b1018');
      g.fillRect(winX, winY, winW, winH);
      // Iron tralis bars
      g.strokeStyle = '#141618';
      g.lineWidth = Math.max(1, 1.5 * farR.scale);
      for (var tb = 1; tb <= 3; tb++) {
        var bx = winX + (winW * tb) / 4;
        g.beginPath(); g.moveTo(bx, winY); g.lineTo(bx, winY + winH); g.stroke();
      }
      g.strokeRect(winX, winY, winW, winH);

      // Conduit pipes descending into PLN box
      g.strokeStyle = '#484f52';
      g.lineWidth = Math.max(1.2, 2.2 * farR.scale);
      g.beginPath();
      g.moveTo(farR.x1 + ewW * 0.42, farR.y1);
      g.lineTo(farR.x1 + ewW * 0.42, farR.y1 + ewH * 0.36);
      g.moveTo(farR.x1 + ewW * 0.58, farR.y1);
      g.lineTo(farR.x1 + ewW * 0.58, farR.y1 + ewH * 0.36);
      g.stroke();

      // Physical Rusted PLN Meter / MCB Breaker Box with wall shadow & rust weathering!
      var mbW = ewW * 0.42;
      var mbH = ewH * 0.33;
      var mbX = farR.x1 + (ewW - mbW) * 0.5;
      var mbY = farR.y1 + ewH * 0.36;
      // Drop shadow behind steel box
      g.fillStyle = 'rgba(0, 0, 0, 0.55)';
      g.fillRect(mbX + 2, mbY + 3, mbW + 2, mbH + 3);
      g.drawImage(texSteel, mbX, mbY, mbW, mbH);
      // Grime & rust darkening overlay so steel blends authentically into damp kosan wall
      g.fillStyle = 'rgba(18, 16, 14, 0.42)';
      g.fillRect(mbX, mbY, mbW, mbH);
      g.fillStyle = 'rgba(72, 34, 18, 0.28)';
      g.fillRect(mbX, mbY + mbH * 0.72, mbW, mbH * 0.28);
      g.strokeStyle = '#1b1f22';
      g.lineWidth = Math.max(1, 1.4 * farR.scale);
      g.strokeRect(mbX, mbY, mbW, mbH);

      // LCD readout window on box
      var lcdX = mbX + mbW * 0.16;
      var lcdY = mbY + mbH * 0.16;
      var lcdW = mbW * 0.68;
      var lcdH = mbH * 0.22;
      var isCrit = !state.tripNeedReturn;
      g.fillStyle = isCrit ? '#260809' : '#0b2015';
      g.fillRect(lcdX, lcdY, lcdW, lcdH);

      // Blinking Crimson / Green PLN LED with soft radial halo & tight emissive diode!
      var ledBlinkOn = !isCrit || (Math.floor(state.time * (state.kwh < 20 ? 3.2 : 1.7)) % 2 === 0);
      var ledX = mbX + mbW * 0.24;
      var ledY = mbY + mbH * 0.27;
      var ledR = Math.max(1.3, 2.0 * farR.scale);
      if (ledBlinkOn) {
        var halo = g.createRadialGradient(ledX, ledY, 0, ledX, ledY, ledR * 4.2);
        halo.addColorStop(0, isCrit ? 'rgba(255, 48, 56, 0.65)' : 'rgba(78, 224, 138, 0.55)');
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.fillStyle = halo;
        g.beginPath();
        g.arc(ledX, ledY, ledR * 4.2, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = isCrit ? '#ff343e' : '#58e894';
        g.fillRect(ledX - ledR, ledY - ledR, ledR * 2, ledR * 2);
        emissiveBoxes.push({
          x: Math.floor(ledX - ledR),
          y: Math.floor(ledY - ledR),
          w: Math.max(2, Math.ceil(ledR * 2)),
          h: Math.max(2, Math.ceil(ledR * 2)),
          boost: isCrit ? 1.15 : 0.78
        });
      }

      // 4 miniature MCB levers visible on the box
      for (var bi = 0; bi < 4; bi++) {
        var bx2 = mbX + mbW * (0.15 + bi * 0.19);
        var by2 = mbY + mbH * 0.56;
        g.fillStyle = '#0e1012';
        g.fillRect(bx2, by2, mbW * 0.13, mbH * 0.24);
        g.fillStyle = state.mcb[bi] ? (bi === 3 ? '#c8343c' : '#5aa278') : '#525860';
        g.fillRect(bx2 + 1, by2 + (state.mcb[bi] ? 1 : mbH * 0.12), Math.max(2, mbW * 0.13 - 2), mbH * 0.10);
      }
    } else {
      // Facing back: Iron stairwell security grille behind Kamar 04
      var grX = farR.x1 + ewW * 0.14;
      var grY = farR.y1 + ewH * 0.12;
      var grW = ewW * 0.72;
      var grH = ewH * 0.88;
      g.fillStyle = state.lightning > 0.15 ? '#5b7288' : '#080b10';
      g.fillRect(grX, grY, grW, grH);
      g.strokeStyle = '#25292e';
      g.lineWidth = Math.max(1.2, 2.0 * farR.scale);
      for (var gb = 0; gb <= 5; gb++) {
        var gx = grX + (grW * gb) / 5;
        g.beginPath(); g.moveTo(gx, grY); g.lineTo(gx, grY + grH); g.stroke();
      }
      g.strokeRect(grX, grY, grW, grH);
    }
    g.restore();

    // 5. COLLECT DEPTH-SORTED CORRIDOR PROPS (DOORS, FLUORESCENT TUBES, JEMURAN, LORE, ENTITIES)
    var drawables = [];

    // Numbered Kosan Doors (01..06 & KM)
    for (var di = 0; di < DOORS.length; di++) {
      var dr = DOORS[di];
      var rZ1 = (dr.z - 0.24 - state.depth) * state.facing;
      var rZ2 = (dr.z + 0.24 - state.depth) * state.facing;
      var zNear = Math.min(rZ1, rZ2);
      var zFar  = Math.max(rZ1, rZ2);
      if (zFar <= 0.10 || zNear >= farDepth) continue;
      drawables.push({ z: (zNear + zFar) * 0.5, kind: 'door', door: dr, zNear: Math.max(0.08, zNear), zFar: Math.min(farDepth, zFar) });
    }

    // Overhead Fluorescent TL Tubes (depth 1.65 & 3.55)
    var tubes = [1.65, 3.55];
    for (var ti = 0; ti < tubes.length; ti++) {
      var trZ = (tubes[ti] - state.depth) * state.facing;
      if (trZ > 0.22 && trZ < farDepth - 0.1) {
        drawables.push({ z: trZ, kind: 'tube' });
      }
    }

    // Hanging Damp Laundry Rack ("Jemuran") near Kamar 05 (depth 2.85, right side)
    var jemZ = (2.85 - state.depth) * state.facing;
    if (jemZ > 0.25 && jemZ < farDepth - 0.1) {
      drawables.push({ z: jemZ, kind: 'jemuran' });
    }

    // Unread crumpled Lore Scraps along corridor walls
    for (var li = 0; li < LORE_SCRAPS.length; li++) {
      var sc = LORE_SCRAPS[li];
      if (state.loreFound[sc.id]) continue;
      var lZ = (sc.z - state.depth) * state.facing;
      if (lZ > 0.16 && lZ < farDepth - 0.1) {
        drawables.push({ z: lZ, kind: 'lore', scrap: sc });
      }
    }

    // Peripheral Fakeout Shadow
    if (state.fakeout.active) {
      var fZ = (state.fakeout.depth - state.depth) * state.facing;
      if (fZ > 0.35 && fZ < farDepth - 0.05) {
        drawables.push({ z: fZ, kind: 'fakeout' });
      }
    }

    // Primary Uncanny Stalker Entity (2-frame 6 FPS stutter!)
    var st = state.stalker;
    if (st.state !== 'dormant') {
      var sZ = (st.depth - state.depth) * state.facing;
      if (sZ > 0.18 && sZ < farDepth) {
        drawables.push({ z: sZ, kind: 'stalker' });
      }
    }

    // Sort painter's algorithm far-to-near
    drawables.sort(function (a, b) { return b.z - a.z; });

    for (var k = 0; k < drawables.length; k++) {
      var item = drawables[k];
      if (item.kind === 'door') {
        drawPerspectiveDoor(g, item, vpX, vpY, emissiveBoxes);
      } else if (item.kind === 'tube') {
        drawOverheadTube(g, item.z, vpX, vpY, emissiveBoxes);
      } else if (item.kind === 'jemuran') {
        drawJemuranRack(g, item.z, vpX, vpY);
      } else if (item.kind === 'lore') {
        drawLorePaper(g, item.z, item.scrap, vpX, vpY);
      } else if (item.kind === 'fakeout') {
        drawFakeoutShadow(g, item.z, vpX, vpY);
      } else if (item.kind === 'stalker') {
        drawStalkerEntity(g, item.z, vpX, vpY);
      }
    }

    // 6. VOLUMETRIC DUST MOTES IN CORRIDOR AIR (freeze cleanly while paused!)
    HA.updateAndDrawDust(g, dustMotes, state.phase === 'paused' ? 0 : lastFrameDt, state.time, VW, VH, 'rgba(204, 198, 184, 0.44)');

    // 7. SUBTLE HANDHELD FLASHLIGHT RIM / VIGNETTE FOREGROUND WHEN CROUCHED
    if (state.crouchAmt > 0.05) {
      g.fillStyle = 'rgba(2, 3, 5, ' + (state.crouchAmt * 0.45).toFixed(2) + ')';
      g.fillRect(0, 0, VW, Math.floor(VH * 0.18 * state.crouchAmt));
    }
  }

  function drawPerspectiveDoor(g, item, vpX, vpY, emissiveBoxes) {
    var dr = item.door;
    var screenSide = dr.side * state.facing; // -1 left wall, +1 right wall
    var rNear = projectCorridorRect(item.zNear, vpX, vpY);
    var rFar  = projectCorridorRect(item.zFar, vpX, vpY);

    var xN = screenSide === -1 ? rNear.x1 : rNear.x2;
    var xF = screenSide === -1 ? rFar.x1  : rFar.x2;

    var topN = lerp(rNear.y1, rNear.y2, 0.16);
    var topF = lerp(rFar.y1,  rFar.y2,  0.16);
    var botN = rNear.y2;
    var botF = rFar.y2;

    // Door body trapezoid
    g.save();
    g.beginPath();
    g.moveTo(xN, topN);
    g.lineTo(xF, topF);
    g.lineTo(xF, botF);
    g.lineTo(xN, botN);
    g.closePath();
    g.fillStyle = dr.color;
    g.fill();
    g.clip();
    g.drawImage(texWood, Math.min(xN, xF), Math.min(topN, topF), Math.abs(xF - xN) + 2, Math.max(botN, botF) - Math.min(topN, topF) + 2);
    g.fillStyle = 'rgba(6, 7, 8, ' + clamp(0.28 + item.z * 0.11, 0.22, 0.82).toFixed(2) + ')';
    g.fillRect(Math.min(xN, xF) - 2, Math.min(topN, topF) - 2, Math.abs(xF - xN) + 4, Math.max(botN, botF) - Math.min(topN, topF) + 4);
    g.restore();

    // Door frame outline
    g.strokeStyle = '#181412';
    g.lineWidth = Math.max(1, 1.4 * rFar.scale);
    g.beginPath();
    g.moveTo(xN, topN); g.lineTo(xF, topF); g.lineTo(xF, botF); g.lineTo(xN, botN); g.closePath();
    g.stroke();

    // Wooden bovenlicht ventilation louver above door!
    var bovTopN = lerp(rNear.y1, rNear.y2, 0.06);
    var bovTopF = lerp(rFar.y1,  rFar.y2,  0.06);
    g.fillStyle = '#090a0c';
    g.beginPath();
    g.moveTo(xN, bovTopN); g.lineTo(xF, bovTopF); g.lineTo(xF, topF); g.lineTo(xN, topN); g.closePath();
    g.fill();
    g.strokeStyle = '#2a241e';
    g.stroke();

    // Kamar 05 ajar black crack + eerie peeking fingers when cracked!
    if (dr.cursed && state.stalker.door05Crack > 0.08) {
      var crackAmt = state.stalker.door05Crack;
      var cX1 = lerp(xF, xN, 0.12);
      var cX2 = lerp(xF, xN, 0.12 + crackAmt * 0.28);
      g.fillStyle = '#010102';
      g.beginPath();
      g.moveTo(cX1, lerp(topF, topN, 0.12));
      g.lineTo(cX2, lerp(topF, topN, 0.12 + crackAmt * 0.28));
      g.lineTo(cX2, lerp(botF, botN, 0.12 + crackAmt * 0.28));
      g.lineTo(cX1, lerp(botF, botN, 0.12));
      g.closePath();
      g.fill();

      // Articulated pale fingers gripping door edge during door_peek!
      if (state.stalker.state === 'door_peek') {
        var fMidY = lerp(topF, botF, 0.48);
        g.fillStyle = '#b4aca0';
        for (var fi = 0; fi < 4; fi++) {
          g.fillRect(cX2 - 1, fMidY + fi * 2.6 * rFar.scale, Math.max(2, 4 * rFar.scale), Math.max(1, 1.5 * rFar.scale));
        }
      }
    }

    // Subtle safe-room under-door warm glow on Kamar 04 when returning home!
    if (dr.owned && state.tripNeedReturn) {
      g.strokeStyle = 'rgba(128, 210, 158, 0.72)';
      g.lineWidth = Math.max(1.5, 2.4 * rFar.scale);
      g.beginPath();
      g.moveTo(xN, botN - 1);
      g.lineTo(xF, botF - 1);
      g.stroke();
    }

    // Stenciled white room number plaque (04, 05, etc.)
    var midX = (xN + xF) * 0.5;
    var numY = lerp((topN + topF) * 0.5, (botN + botF) * 0.5, 0.22);
    if (Math.abs(xF - xN) > 6) {
      g.fillStyle = dr.owned ? 'rgba(130, 168, 138, 0.72)' : 'rgba(196, 190, 176, 0.62)';
      g.font = 'bold ' + Math.max(6, Math.round(9 * rFar.scale)) + 'px monospace';
      g.textAlign = 'center';
      g.fillText(dr.num, midX, numY);
    }

    // Pair of blue sandal jepit outside Kamar 03
    if (dr.sandals && Math.abs(xF - xN) > 8) {
      g.fillStyle = '#365872';
      var sx = screenSide === 1 ? midX - 8 * rFar.scale : midX + 8 * rFar.scale;
      var sy = (botN + botF) * 0.5;
      g.fillRect(sx - 3, sy - 2, 5 * rFar.scale, 2.5 * rFar.scale);
      g.fillRect(sx + 2, sy - 1, 5 * rFar.scale, 2.5 * rFar.scale);
    }
  }

  function drawOverheadTube(g, relZ, vpX, vpY, emissiveBoxes) {
    var r = projectCorridorRect(relZ, vpX, vpY);
    var w = (r.x2 - r.x1) * 0.42;
    var h = Math.max(2, 4 * r.scale);
    var x = (r.x1 + r.x2 - w) * 0.5;
    var y = r.y1 + 2;

    var lit = state.fluoPower * state.fluoFlicker;
    g.fillStyle = '#24292c';
    g.fillRect(x - 2, y - 1, w + 4, h + 2);
    g.fillStyle = lit > 0.15 ? 'rgba(205, 232, 238, ' + clamp(0.35 + lit * 0.65, 0.35, 1).toFixed(2) + ')' : '#2a3034';
    g.fillRect(x, y, w, h);

    if (lit > 0.15) {
      // Only push emissive glow if stalker is not standing right in front of the fixture
      var stAhead = state.stalker.state !== 'dormant' && ((state.stalker.depth - state.depth) * state.facing) > 0.18;
      var stCloser = stAhead && ((state.stalker.depth - state.depth) * state.facing) < relZ;
      if (!stCloser) {
        emissiveBoxes.push({
          x: Math.floor(x),
          y: Math.floor(y),
          w: Math.max(2, Math.ceil(w)),
          h: Math.max(2, Math.ceil(h)),
          boost: lit * 0.72
        });
      }
    }
  }

  function drawJemuranRack(g, relZ, vpX, vpY) {
    var r = projectCorridorRect(relZ, vpX, vpY);
    var side = state.facing === 1 ? 1 : -1;
    var rackW = (r.x2 - r.x1) * 0.26;
    var rackH = (r.y2 - r.y1) * 0.54;
    var rx = side === 1 ? (r.x2 - rackW - 2) : (r.x1 + 2);
    var ry = r.y2 - rackH;

    // Weathered dark aluminum frame
    g.strokeStyle = '#30353a';
    g.lineWidth = Math.max(1, 1.2 * r.scale);
    g.strokeRect(rx, ry, rackW, rackH);

    // Hanging damp shirt & faded towel swaying slightly (looks uncannily like a figure!)
    var sway = Math.sin(state.time * 1.4) * 1.6 * r.scale;
    g.fillStyle = '#14181d';
    g.beginPath();
    g.moveTo(rx + rackW * 0.14, ry + 2);
    g.lineTo(rx + rackW * 0.82, ry + 2);
    g.lineTo(rx + rackW * 0.86 + sway, ry + rackH * 0.80);
    g.lineTo(rx + rackW * 0.12 + sway, ry + rackH * 0.76);
    g.closePath();
    g.fill();

    // Subtle fabric crease folds
    g.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    g.beginPath();
    g.moveTo(rx + rackW * 0.34, ry + 4);
    g.lineTo(rx + rackW * 0.30 + sway * 0.7, ry + rackH * 0.75);
    g.stroke();

    g.fillStyle = '#362c28';
    g.fillRect(rx + rackW * 0.44 + sway * 0.5, ry + 2, rackW * 0.26, rackH * 0.52);
  }

  function drawLorePaper(g, relZ, scrap, vpX, vpY) {
    var r = projectCorridorRect(relZ, vpX, vpY);
    var screenSide = scrap.side * state.facing;
    var px = screenSide === -1 ? (r.x1 + 4 * r.scale) : (r.x2 - 11 * r.scale);
    var py = lerp(r.y1, r.y2, 0.54);
    var pw = Math.max(4, 8 * r.scale);
    var ph = Math.max(5, 11 * r.scale);

    g.save();
    g.translate(px + pw * 0.5, py + ph * 0.5);
    g.rotate(screenSide === -1 ? -0.14 : 0.12);
    g.fillStyle = '#d8c89e';
    g.fillRect(-pw * 0.5, -ph * 0.5, pw, ph);
    // Tiny piece of masking tape at top
    g.fillStyle = '#9e8f68';
    g.fillRect(-pw * 0.25, -ph * 0.5 - 1, pw * 0.5, 2);
    g.fillStyle = '#423628';
    g.fillRect(-pw * 0.35, -ph * 0.2, pw * 0.7, 1);
    g.fillRect(-pw * 0.35, ph * 0.08, pw * 0.55, 1);
    g.restore();
  }

  function drawFakeoutShadow(g, relZ, vpX, vpY) {
    var r = projectCorridorRect(relZ, vpX, vpY);
    var sp = portraits.shadow[Math.floor(state.time * 6) % 2];
    var bodyH = (r.y2 - r.y1) * 0.68;
    var headH = bodyH * 0.36;
    var headW = headH * (sp.width / sp.height);
    var cx = (r.x1 + r.x2) * 0.5 + (r.x2 - r.x1) * state.fakeout.xOff;
    g.save();
    g.globalAlpha = clamp(state.fakeout.life * 1.4, 0, 0.75);
    g.fillStyle = '#040406';
    g.beginPath();
    g.moveTo(cx - headW * 0.42, r.y2 - bodyH + headH * 0.7);
    g.lineTo(cx + headW * 0.42, r.y2 - bodyH + headH * 0.7);
    g.lineTo(cx + headW * 0.55, r.y2);
    g.lineTo(cx - headW * 0.55, r.y2);
    g.closePath();
    g.fill();
    g.drawImage(sp, cx - headW * 0.5, r.y2 - bodyH, headW, headH);
    g.restore();
  }

  function drawStalkerEntity(g, relZ, vpX, vpY) {
    var st = state.stalker;
    var r = projectCorridorRect(relZ, vpX, vpY);
    var isPocong = st.archetype === 'pocong';
    var set = portraits[st.archetype] || portraits.pocong;

    // 2-frame 6 FPS uncanny stutter (frame 1 twitch rises with glare/proximity!)
    var frameIdx = (Math.floor(state.time * 6) % 2 === 1 && (st.glareTime > 0.25 || relZ < 2.2)) ? 1 : 0;
    if (st.glareTime > 0.9) frameIdx = 2;
    var sp = set[frameIdx] || set[0];

    var corrH = r.y2 - r.y1;
    var fullH = corrH * (st.state === 'door_peek' ? 0.68 : 0.74);
    var headH = fullH * 0.38; // Anatomically grounded head/bust proportion!
    var headW = headH * (sp.width / sp.height);

    var screenSideOff = st.sideOffset * state.facing;
    var cx = (r.x1 + r.x2) * 0.5 + (r.x2 - r.x1) * screenSideOff;
    var jitterX = (st.glareTime > 0.2 || frameIdx > 0) ? (Math.random() - 0.5) * 2.8 : 0;
    var feetY = r.y2;
    var headTopY = feetY - fullH;

    // Dark shadow pool beneath standing entity on wet ceramic tiles
    g.fillStyle = 'rgba(0, 0, 0, 0.76)';
    g.beginPath();
    g.ellipse(cx, feetY, headW * 0.62, Math.max(2, 6 * r.scale), 0, 0, Math.PI * 2);
    g.fill();

    // Full-body standing anatomy (textured soiled kafan shroud seamlessly joined at neck tie!)
    var shoulderY = headTopY + headH * 0.68;
    if (isPocong) {
      var neckW = headW * 0.30;
      var shW = headW * 0.42;
      var waistW = headW * 0.31;
      var ankleW = headW * 0.23;
      g.save();
      g.beginPath();
      g.moveTo(cx - neckW + jitterX * 0.4, shoulderY);
      g.lineTo(cx + neckW + jitterX * 0.4, shoulderY);
      g.lineTo(cx + shW, lerp(shoulderY, feetY, 0.13));
      g.lineTo(cx + shW * 0.96, lerp(shoulderY, feetY, 0.32));
      g.lineTo(cx + waistW, lerp(shoulderY, feetY, 0.52));
      g.lineTo(cx + shW * 0.78, lerp(shoulderY, feetY, 0.76));
      g.lineTo(cx + ankleW, feetY - 2);
      g.lineTo(cx - ankleW, feetY - 2);
      g.lineTo(cx - shW * 0.78, lerp(shoulderY, feetY, 0.76));
      g.lineTo(cx - waistW, lerp(shoulderY, feetY, 0.52));
      g.lineTo(cx - shW * 0.96, lerp(shoulderY, feetY, 0.32));
      g.lineTo(cx - shW, lerp(shoulderY, feetY, 0.13));
      g.closePath();
      g.clip();

      // Gritty per-pixel soiled cotton grain matching the upper portrait!
      g.drawImage(texPlaster, cx - shW * 1.2, shoulderY - 4, shW * 2.4, feetY - shoulderY + 6);
      var bodyShade = g.createLinearGradient(cx - shW * 1.05, shoulderY, cx + shW * 1.05, shoulderY);
      bodyShade.addColorStop(0, 'rgba(8, 7, 6, 0.92)');
      bodyShade.addColorStop(0.24, 'rgba(66, 60, 48, 0.54)');
      bodyShade.addColorStop(0.50, 'rgba(86, 80, 66, 0.42)');
      bodyShade.addColorStop(0.78, 'rgba(24, 21, 17, 0.72)');
      bodyShade.addColorStop(1, 'rgba(6, 5, 4, 0.95)');
      g.fillStyle = bodyShade;
      g.fillRect(cx - shW * 1.3, shoulderY - 4, shW * 2.6, feetY - shoulderY + 8);

      // Vertical damp soil shading from floor upward
      var soilGrad = g.createLinearGradient(0, shoulderY, 0, feetY);
      soilGrad.addColorStop(0, 'rgba(10, 9, 7, 0.36)');
      soilGrad.addColorStop(0.18, 'rgba(0, 0, 0, 0)');
      soilGrad.addColorStop(0.78, 'rgba(18, 13, 9, 0.35)');
      soilGrad.addColorStop(1, 'rgba(8, 6, 4, 0.80)');
      g.fillStyle = soilGrad;
      g.fillRect(cx - shW * 1.3, shoulderY - 4, shW * 2.6, feetY - shoulderY + 8);

      // Organic vertical fabric crease shadows
      g.strokeStyle = 'rgba(12, 10, 8, 0.48)';
      g.lineWidth = Math.max(1, 1.2 * r.scale);
      g.beginPath();
      g.moveTo(cx - shW * 0.28, shoulderY + 5); g.lineTo(cx - ankleW * 0.42, feetY - 4);
      g.moveTo(cx + shW * 0.18, shoulderY + 6); g.lineTo(cx + ankleW * 0.30, feetY - 4);
      g.stroke();

      // Waist & ankle burial shroud rope ties (pinched softly into folds)
      g.fillStyle = '#0e0c08';
      var tie1Y = lerp(shoulderY, feetY, 0.52);
      var tie2Y = lerp(shoulderY, feetY, 0.86);
      g.fillRect(cx - shW * 1.1, tie1Y - 1.5, shW * 2.2, Math.max(1.8, 2.8 * r.scale));
      g.fillRect(cx - shW * 1.1, tie2Y - 1.5, shW * 2.2, Math.max(1.6, 2.5 * r.scale));
      g.restore();
    } else {
      // Kuntilanak pale soiled daster gown
      var gW = headW * 0.52;
      var hemW = headW * 0.82;
      g.save();
      g.beginPath();
      g.moveTo(cx - gW + jitterX * 0.3, shoulderY);
      g.lineTo(cx + gW + jitterX * 0.3, shoulderY);
      g.lineTo(cx + hemW, feetY - 1);
      g.lineTo(cx - hemW, feetY - 1);
      g.closePath();
      g.clip();
      g.drawImage(texPlaster, cx - hemW, shoulderY, hemW * 2, feetY - shoulderY);
      g.fillStyle = 'rgba(14, 16, 18, 0.62)';
      g.fillRect(cx - hemW, shoulderY, hemW * 2, feetY - shoulderY);
      g.restore();
    }

    // Draw articulated Chiaroscuro head/bust (crop cleanly right at neck rope tie so seam is seamless!)
    g.save();
    if (isPocong) {
      var srcH = Math.floor(sp.height * 0.72);
      var dstH = headH * 0.72;
      g.drawImage(sp, 0, 0, sp.width, srcH, cx - headW * 0.5 + jitterX, headTopY, headW, dstH);
      // Subtle grime glaze so flashlight hotspot preserves skull hollowness instead of blowing out white
      var faceDim = g.createRadialGradient(
        cx + jitterX, headTopY + dstH * 0.52, headW * 0.08,
        cx + jitterX, headTopY + dstH * 0.52, headW * 0.42
      );
      faceDim.addColorStop(0, 'rgba(34, 28, 22, 0.26)');
      faceDim.addColorStop(0.7, 'rgba(20, 17, 13, 0.34)');
      faceDim.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = faceDim;
      g.fillRect(cx - headW * 0.5 + jitterX, headTopY, headW, dstH);
      // Single pinched dark burial rope tie cleanly binding neck to shroud collar
      g.fillStyle = '#0e0c08';
      g.fillRect(cx - headW * 0.31 + jitterX * 0.5, headTopY + dstH - 2, headW * 0.62, Math.max(2, 2.8 * r.scale));
    } else {
      g.drawImage(sp, cx - headW * 0.5 + jitterX, headTopY, headW, headH);
    }
    g.restore();
  }

  // ==========================================================================
  // RENDER FRAME (WITH BAYER 4x4 NIGHT PASS & 3-FRAME LUNGING SCARE)
  // ==========================================================================
  function render() {
    if (state.phase === 'scare') {
      var prog = clamp(1 - state.scareTimer / 0.92, 0, 1);
      HA.drawLungingScare(ctx, VW, VH, state.scareArchetype, prog);
      return;
    }

    var emissiveBoxes = [];
    renderCorridorScene(emissiveBoxes);

    // Hand tremor scales with BPM panic
    var tremor = state.panic * 2.4;
    var beamCx = state.aimX * VW + (Math.random() - 0.5) * tremor;
    var beamCy = state.aimY * VH + (Math.random() - 0.5) * tremor;

    var torchActive = state.torchOn && !state.crouched;
    var beamPow = torchActive
      ? (1.12 - state.panic * 0.10 - (state.powerOut ? 0.12 : 0))
      : 0.0;

    var fluoAmb = state.fluoPower * state.fluoFlicker * 0.24;
    var baseAmb = state.phase === 'start'
      ? (0.14 + fluoAmb + state.lightning * 0.45)
      : (0.045 + fluoAmb + state.lightning * 0.55 + state.dawnAmt * 0.42);

    var chroma = state.phase === 'dread'
      ? 3
      : (state.panic > 0.62 ? 2 : (state.panic > 0.35 ? 1 : 0));

    HA.renderNightPass(sceneCtx, ctx, outImg, {
      mode: 'flashlight',
      beamCx: beamCx,
      beamCy: beamCy,
      beamRadius: state.phase === 'start' ? 135 : (torchActive ? 148 : 80),
      beamPower: state.phase === 'start' ? 0.55 : beamPow,
      ambient: baseAmb,
      flash: state.lightning * 0.42,
      darkBlind: state.darkBlind,
      panic: state.phase === 'dread' ? 1.0 : state.panic,
      eyelidAmt: state.crouchAmt * 0.16,
      time: state.time,
      chromaShift: chroma,
      emissiveBoxes: emissiveBoxes
    });
  }

  // ==========================================================================
  // READ-ONLY / QA DEBUG BRIDGE (FOR AUTOMATED VERIFICATION ONLY)
  // ==========================================================================
  window.__kosan02QA = {
    getState: function () {
      return {
        phase: state.phase,
        depth: Number(state.depth.toFixed(2)),
        facing: state.facing,
        kwh: Math.round(state.kwh),
        tripStage: state.tripStage,
        meterOpen: state.meterOpen,
        torchOn: state.torchOn,
        crouched: state.crouched,
        stalkerState: state.stalker.state,
        stalkerDepth: Number(state.stalker.depth.toFixed(2)),
        bpm: state.bpm
      };
    },
    stageCorridorEntity: function () {
      if (state.phase !== 'playing') return;
      closeMeterPanel(false);
      state.depth = 1.1;
      state.facing = 1;
      state.torchOn = true;
      state.crouched = false;
      state.aimX = 0.5;
      state.aimY = 0.46;
      state.targetAimX = 0.5;
      state.targetAimY = 0.46;
      state.stalker.state = 'stalking';
      state.stalker.archetype = 'pocong';
      state.stalker.depth = 2.45;
      state.stalker.sideOffset = 0;
      state.stalker.glareTime = 0.45;
      state.stalker.door05Crack = 0.55;
      showCaption('sosok kain kafan berdiri diam di depan kamar 05...', 4.0, true);
    },
    stageMeterBox: function () {
      if (state.phase !== 'playing') return;
      state.depth = 4.85;
      state.facing = 1;
      state.stalker.state = 'stalking';
      state.stalker.depth = 3.1;
      openMeterPanel();
    },
    stageScare: function () {
      if (state.phase !== 'playing') return;
      triggerDreadAndScare(
        'pocong',
        'cahaya sentermu bertahan terlalu lama di wajahnya. dalam sekejap ia sudah di depanmu.',
        'tip: matikan senter lalu tahan SEMBUNYI saat sosoknya muncul di lorong.'
      );
      // Fast-forward dread beat slightly for screenshot capture when needed
      state.phase = 'scare';
      state.scareTimer = 0.52;
    },
    triggerVictoryTest: function () {
      if (state.phase !== 'playing') return;
      state.tripStage = 3;
      state.tripsFixed = 3;
      state.tripNeedReturn = true;
      state.depth = 0.25;
      state.facing = -1;
      triggerVictory();
    }
  };

  // ==========================================================================
  // MAIN 60 FPS RAF LOOP
  // ==========================================================================
  var lastTs = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    lastFrameDt = dt;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
