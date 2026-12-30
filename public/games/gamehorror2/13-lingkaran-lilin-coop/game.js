/* ============================================================================
   game.js — LINGKARAN LILIN (2–6 PEMAIN, 1 HP PASS-AND-PLAY) — Game 13
   10x Loop Artisanal Horror Overhaul:
   Loop 1: Baked wood/plaster ritual room, woven tikar, brass incense, melting wax
   Loop 2: 2-frame 6 FPS uncanny entity portraits + creeping shadow fingers
   Loop 3: Per-pixel candle night-pass, Bayer 4x4 dither, RGB aberration, draft
   Loop 4: Zero-emoji diegetic veils, SVG icons, setPointerCapture hold controls
   Loop 5: Spatial 3D binaural foley, crackle, circling steps, vacuum dread-beat
   Loop 6: Interactive cold draft flame-shielding, mic/gyro tension, peripheral cues
   Loop 7: Authentic lowercase Indonesian prompts/clues + 5 replayable endings
   Loop 8: 0.35s vacuum dread-beat + 3-frame lunging jumpscare + dawn payoff
   ============================================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'lingkaran_lilin_v1';
  var ritualMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  var DEFAULT_NAMES = ['Raka', 'Ayu', 'Dimas', 'Nadia', 'Bima', 'Tari'];
  var CANDLE_NAMES = ['lilin utara (#1)', 'lilin timur (#2)', 'lilin selatan (#3)'];
  var NIGHT_CLOCKS = ['02:00 WIB', '02:44 WIB', '03:18 WIB', '03:56 WIB', '04:30 SUBUH'];
  var HOLD_DURATION_MS = 450;
  var SMOKE_THRESHOLD = .72;
  var BASE_TITLE = 'Lingkaran Lilin (2–6 Pemain) — Antologi Malam 02:00';

  var VW = 240;
  var VH = 360;

  // Authentic lowercase Indonesian folk-horror ritual whisper prompts
  var RITUAL_WHISPERS = [
    'jangan menoleh ke belakang bahu kirimu sampai giliranmu selesai.',
    'pegang ponsel dengan kedua tangan. api lilin membaca getaran jarimu.',
    'tatap teman di sebelah kananmu sejenak. perhatikan apakah ia berkedip.',
    'bau kemenyan di tengah tikar baru saja berubah amis dan dingin.',
    'jangan sebut nama aslimu keras-keras selama lilin utara masih menyala.',
    'kalau terdengar ketukan papan di belakangmu, tetap tundukkan kepala.',
    'bayangan di dinding tadi bergerak setengah detik lebih lambat dari kita.',
    'tahan napas tiga hitungan sebelum mengunci giliranmu malam ini.',
    'ada satu pasang lutut yang terasa lebih dingin dari lantai kayu ini.',
    'sebutkan satu nama dalam hati. sosok di luar kapur ikut mendengarnya.'
  ];

  var ENDINGS_META = [
    { id: 'subuh_bersih', label: 'Subuh Bersih' },
    { id: 'subuh_redup', label: 'Sisa Bara' },
    { id: 'api_padam', label: 'Lilin Padam' },
    { id: 'lingkaran_runtuh', label: 'Lingkaran Runtuh' },
    { id: 'inang_menang', label: 'Inang Berkuasa' },
    { id: 'duel_nyala', label: 'Kuku Sari' },
    { id: 'duel_bayang', label: 'Simpul Ketiga' }
  ];

  var ROLE_SVGS = {
    kesurupan: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>',
    orang_pintar: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M3 12h18"/><circle cx="12" cy="12" r="3"/></svg>',
    warga: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c2 3.5 4 6 4 9a4 4 0 0 1-8 0c0-3 2-5.5 4-9z"/><path d="M12 15v7"/></svg>'
  };

  // --------------------------------------------------------------------------
  // PERSISTENCE (localStorage: lingkaran_lilin_v1 — Hub Compatible)
  // --------------------------------------------------------------------------
  var saveData = { wins: 0, deaths: 0, gamesPlayed: 0, muted: false, endings: [] };

  function loadSave() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          saveData.wins = Number(parsed.wins) || 0;
          saveData.deaths = Number(parsed.deaths) || 0;
          saveData.gamesPlayed = Number(parsed.gamesPlayed) || 0;
          saveData.muted = !!parsed.muted;
          saveData.duelDark = parsed.duelDark === true;
          saveData.endings = Array.isArray(parsed.endings) ? parsed.endings.slice(0, 12) : [];
        }
      }
    } catch (e) {}
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (e) {}
  }

  function unlockEnding(id) {
    if (!id) return;
    if (saveData.endings.indexOf(id) === -1) {
      saveData.endings.push(id);
    }
  }

  // --------------------------------------------------------------------------
  // DOM REFERENCES
  // --------------------------------------------------------------------------
  var $ = function (id) { return document.getElementById(id); };

  var el = {
    shell: $('phone-shell'),
    canvas: $('circle-canvas'),
    draftEdge: $('draft-edge'),
    flashOverlay: $('flash-overlay'),

    hudTop: $('hud-top'),
    hudNight: $('hud-night'),
    hudPhase: $('hud-phase'),
    hudCandles: $('hud-candles'),
    hudCandlesText: $('hud-candles-text'),
    micDot: $('mic-live-dot'),
    btnHelp: $('btn-help'),
    btnMute: $('btn-mute'),
    iconSoundOn: $('icon-sound-on'),
    iconSoundOff: $('icon-sound-off'),
    whisperToast: $('whisper-toast'),

    // Start veil
    screenStart: $('screen-start'),
    btnMicToggle: $('btn-mic-toggle'),
    micChipLbl: $('mic-chip-lbl'),
    btnGyroToggle: $('btn-gyro-toggle'),
    gyroChipLbl: $('gyro-chip-lbl'),
    startClockFlavor: $('start-clock-flavor'),
    startMemoryFlavor: $('start-memory-flavor'),
    btnSoloBot: $('btn-solo-bot'),
    soloStateTag: $('solo-state-tag'),
    roleCompHint: $('role-comp-hint'),
    playerInputs: $('player-inputs'),
    btnStart: $('btn-start'),

    // Phase 1: Pass & Peek
    viewPass: $('view-pass'),
    passShield: $('pass-shield'),
    passProgress: $('pass-progress'),
    passPlayerName: $('pass-player-name'),
    btnRevealRole: $('btn-reveal-role'),
    holdFill: $('hold-fill'),
    holdHint: $('hold-hint'),
    passSecret: $('pass-secret'),
    secretPlayerTag: $('secret-player-tag'),
    secretRoleBadge: $('secret-role-badge'),
    secretRoleBox: $('secret-role-box'),
    secretRoleIcon: $('secret-role-icon'),
    secretRoleTitle: $('secret-role-title'),
    secretRoleDesc: $('secret-role-desc'),
    secretWhisperText: $('secret-whisper-text'),
    secretVisionBox: $('secret-vision-box'),
    actionPrompt: $('action-prompt'),
    actionChoices: $('action-choices'),
    targetSection: $('target-section'),
    targetPrompt: $('target-prompt'),
    targetChoices: $('target-choices'),
    btnPassNext: $('btn-pass-next'),
    passBotsWait: $('pass-bots-wait'),
    botWaitTitle: $('bot-wait-title'),
    botWaitSub: $('bot-wait-sub'),

    // Phase 2: Night Resolution
    viewNight: $('view-night'),
    nightClockTag: $('night-clock-tag'),
    draftWarningTag: $('draft-warning-tag'),
    nightCaption: $('night-caption'),
    draftControlWrap: $('draft-control-wrap'),
    flameMeter: $('flame-meter'),
    flameMeterFill: $('flame-meter-fill'),
    btnHoldFlame: $('btn-hold-flame'),
    flameSub: $('flame-sub'),
    nightClueList: $('night-clue-list'),
    btnToDiscuss: $('btn-to-discuss'),

    // Phase 3: Voting
    viewVote: $('view-vote'),
    voteEyebrow: $('vote-eyebrow'),
    voteTimer: $('vote-timer'),
    voteClueSummary: $('vote-clue-summary'),
    botChatBox: $('bot-chat-box'),
    botChatList: $('bot-chat-list'),
    suspectHint: $('suspect-hint'),
    suspectGrid: $('suspect-grid'),
    voteResultBox: $('vote-result-box'),
    voteActionBar: $('vote-action-bar'),
    voteContinueBar: $('vote-continue-bar'),
    btnConfirmVote: $('btn-confirm-vote'),
    btnSkipVote: $('btn-skip-vote'),
    btnNextNight: $('btn-next-night'),

    // Modal & Ends
    modalHelp: $('modal-help'),
    btnCloseHelp: $('btn-close-help'),
    btnResumeHelp: $('btn-resume-help'),
    btnBackSetup: $('btn-back-setup'),

    screenVictory: $('screen-victory'),
    victoryKicker: $('victory-kicker'),
    victoryTitle: $('victory-title'),
    victoryDesc: $('victory-desc'),
    victoryRoles: $('victory-roles'),
    victoryEndings: $('victory-endings'),
    victoryStats: $('victory-stats'),
    btnReplayWin: $('btn-replay-win'),
    btnSetupWin: $('btn-setup-win'),

    screenGameover: $('screen-gameover'),
    gameoverKicker: $('gameover-kicker'),
    gameoverTitle: $('gameover-title'),
    gameoverDesc: $('gameover-desc'),
    gameoverTip: $('gameover-tip'),
    gameoverRoles: $('gameover-roles'),
    gameoverEndings: $('gameover-endings'),
    gameoverStats: $('gameover-stats'),
    btnReplayOver: $('btn-replay-over'),
    btnSetupOver: $('btn-setup-over')
  };

  // --------------------------------------------------------------------------
  // RENDER SURFACES & ARTISANAL PRE-BAKED ASSETS
  // --------------------------------------------------------------------------
  var ctx = null;
  var sceneCanvas = null;
  var sceneCtx = null;
  var outImg = null;
  var bakedWood = null;
  var bakedWall = null;
  var portraits = {};
  var dustMotes = [];
  var petalSeeds = [];

  var micSensor = null;
  var gyroSensor = null;

  // --------------------------------------------------------------------------
  // GAME STATE
  // --------------------------------------------------------------------------
  var state = {
    phase: 'setup', // 'setup' | 'pass' | 'night' | 'vote' | 'scare' | 'ended'
    playerCount: 4,
    duel: null,
    soloMode: false,
    savedNames: DEFAULT_NAMES.slice(),
    players: [],
    candles: [true, true, true],
    waxHeight: [1.0, 1.0, 1.0],
    night: 1,

    // Pass phase
    passQueue: [],
    passIndex: 0,
    currentActionType: null,
    currentTarget: null,
    seerLocked: false,
    nightActions: {},

    // Night resolution & interactive draft
    resolution: null,
    nightAnimTime: 0,
    nightStage: 0, // 0: gather, 1: cold draft + looming entity, 2: climax fired, 3: done
    draftActive: false,
    draftIntensity: 0,
    draftDir: 1,
    flameShieldHeld: false,
    flameStability: 1.0,
    draftShieldSuccess: false,
    smokeParticles: [],
    incenseParticles: [],
    wardPulse: 0,
    cursePulse: 0,

    // Peripheral hallucination & visual flashes
    peripheralTimer: 4.5,
    peripheralVis: 0,
    peripheralSide: 1,
    peripheralKind: 'shadow',
    flashPower: 0,
    darkBlind: 0,
    dawnFactor: 0,

    // Jumpscare choreography (0.35s dread-beat + 0.95s 3-frame lunge)
    scareTimer: 0,
    scareArchetype: 'kuntilanak',
    scareShriekFired: false,
    scareCallback: null,

    // Voting phase
    selectedSuspectId: null,
    voteResolved: false,
    voteTimeLeft: 90,
    voteTimerAcc: 0,

    // Meta & timing
    paused: false,
    tension: 0.22,
    totalTime: 0,
    lastFrameTs: 0,
    toastTimer: null,
    tabLeftCount: 0
  };

  var runTimers = [];

  function scheduleRun(fn, ms) {
    var id = setTimeout(function () {
      var idx = runTimers.indexOf(id);
      if (idx !== -1) runTimers.splice(idx, 1);
      fn();
    }, ms);
    runTimers.push(id);
    return id;
  }

  function clearAllRunTimers() {
    for (var i = 0; i < runTimers.length; i++) {
      clearTimeout(runTimers[i]);
    }
    runTimers = [];
    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
      state.toastTimer = null;
    }
  }

  function resetHoldInputs() {
    if (holdState.rafId) {
      cancelAnimationFrame(holdState.rafId);
      holdState.rafId = 0;
    }
    holdState.active = false;
    holdState.pointerId = null;
    if (el.btnRevealRole) el.btnRevealRole.classList.remove('holding');
    if (el.holdFill) el.holdFill.style.width = '0%';

    state.flameShieldHeld = false;
    slipLeaf();
    flameOwner = null;
    if (el.btnHoldFlame) el.btnHoldFlame.classList.remove('held');

    if (window.RitualAudio) window.RitualAudio.stopHoldHum();
  }

  function clearAllTransient() {
    clearAllRunTimers();
    resetHoldInputs();
    state.scareCallback = null;
    state.scareTimer = 0;
    state.scareShriekFired = false;
    state.flashPower = 0;
    state.darkBlind = 0;
    state.wardPulse = 0;
    state.cursePulse = 0;
    if (el.whisperToast) el.whisperToast.hidden = true;
    if (el.flashOverlay) el.flashOverlay.classList.remove('flash-red', 'flash-gold');
    if (el.draftEdge) el.draftEdge.classList.remove('active', 'blood');
    if (window.RitualAudio && window.RitualAudio.stopTransient) {
      window.RitualAudio.stopTransient();
    }
  }

  var parentPause = false;
  function syncPause() {
    setPaused(parentPause || !el.modalHelp.hidden || document.hidden);
  }
  function closeHelp() {
    el.modalHelp.hidden = true;
    syncPause();
  }
  function setPaused(isPaused) {
    state.paused = !!isPaused;
    if (state.paused) resetHoldInputs();
    if (window.RitualAudio && window.RitualAudio.setPaused) {
      window.RitualAudio.setPaused(state.paused);
    }
  }

  var holdState = {
    active: false,
    pointerId: null,
    startTs: 0,
    rafId: 0
  };

  var flameOwner = null;

  // --------------------------------------------------------------------------
  // HELPERS
  // --------------------------------------------------------------------------
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function pad2(n) { return String(n).padStart(2, '0'); }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function alivePlayers() {
    return state.players.filter(function (p) { return p.alive; });
  }

  function litCandleIndices() {
    var out = [];
    for (var i = 0; i < 3; i++) {
      if (state.candles[i]) out.push(i);
    }
    return out;
  }

  function getPlayerById(id) {
    for (var i = 0; i < state.players.length; i++) {
      if (state.players[i].id === id) return state.players[i];
    }
    return null;
  }

  function getPossessedPlayer() {
    for (var i = 0; i < state.players.length; i++) {
      if (state.players[i].role === 'kesurupan') return state.players[i];
    }
    return null;
  }

  function roleLabel(role) {
    if (role === 'kesurupan') return 'YANG KESURUPAN';
    if (role === 'orang_pintar') return 'ORANG PINTAR';
    if (role === 'juru_tulis') return 'JURU TULIS';
    if (role === 'perantara') return 'PERANTARA';
    return 'PENYINTAS';
  }

  function showToast(msg, durationMs) {
    if (!el.whisperToast) return;
    el.whisperToast.textContent = msg;
    el.whisperToast.hidden = false;
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      el.whisperToast.hidden = true;
    }, durationMs || 3600);
  }

  function triggerFlash(kind) {
    state.flashPower = kind === 'gold' ? 0.45 : 0.72;
    if (!el.flashOverlay) return;
    el.flashOverlay.classList.remove('flash-red', 'flash-gold');
    void el.flashOverlay.offsetWidth;
    el.flashOverlay.classList.add(kind === 'gold' ? 'flash-gold' : 'flash-red');
    scheduleRun(function () {
      if (el.flashOverlay) el.flashOverlay.classList.remove('flash-red', 'flash-gold');
    }, 260);
  }

  function setActiveView(viewName) {
    el.viewPass.hidden = viewName !== 'pass';
    el.viewNight.hidden = viewName !== 'night';
    el.viewVote.hidden = viewName !== 'vote';
    el.hudTop.hidden = (viewName === 'none' || state.phase === 'setup' || state.phase === 'scare' || state.phase === 'ended');
  }

  function updateHUD() {
    el.hudNight.textContent = 'MALAM ' + state.night;
    var pMap = {
      setup: 'PERSIAPAN',
      pass: 'GILIRAN',
      night: 'RITUAL',
      vote: 'DISKUSI',
      scare: 'PADAM',
      ended: 'SELESAI'
    };
    el.hudPhase.textContent = state.duel && ['pass','night'].includes(state.phase)
      ? (state.phase==='night' && state.nightStage<2 ? 'DUEL SUMBU' : 'DUEL '+state.duel.score.join('–'))
      : pMap[state.phase] || 'RITUAL';

    var lit = 0;
    var dots = el.hudCandles.querySelectorAll('.candle-flame');
    for (var i = 0; i < 3; i++) {
      if (state.candles[i]) {
        lit++;
        if (dots[i]) dots[i].classList.add('lit');
      } else {
        if (dots[i]) dots[i].classList.remove('lit');
      }
    }
    el.hudCandlesText.textContent = lit + '/3';

    var baseTen = (3 - lit) * 0.27 + (state.night - 1) * 0.11;
    if (state.phase === 'night') baseTen += 0.18;
    if (state.draftActive) baseTen += 0.22;
    state.tension = clamp(baseTen, 0.2, 1.0);

    if (window.RitualAudio) {
      window.RitualAudio.setTension(state.tension);
      window.RitualAudio.setLitCandles(lit);
    }
  }

  function syncMuteUI() {
    var m = saveData.muted;
    el.iconSoundOn.hidden = m;
    el.iconSoundOff.hidden = !m;
    if (window.RitualAudio) window.RitualAudio.setMuted(m);
  }

  // --------------------------------------------------------------------------
  // ARTISANAL PROCEDURAL CANVAS SETUP (Loop 1 & 2)
  // --------------------------------------------------------------------------
  function initCanvasAssets() {
    if (!el.canvas) return;
    el.canvas.width = VW;
    el.canvas.height = VH;
    ctx = el.canvas.getContext('2d', { alpha: false });
    outImg = ctx.createImageData(VW, VH);

    sceneCanvas = document.createElement('canvas');
    sceneCanvas.width = VW;
    sceneCanvas.height = VH;
    sceneCtx = sceneCanvas.getContext('2d', { alpha: false, willReadFrequently: true });
    window.HorrorArtisanal?.fitCamera?.(sceneCtx,ctx,outImg);

    var HA = window.HorrorArtisanal;
    if (HA) {
      bakedWood = HA.bakeSurface(VW, VH, 'wood', 13);
      bakedWall = HA.bakeSurface(VW, 74, 'plaster', 31);
      function featherPortrait(kind, frame) {
        var raw = HA.bakePortrait(kind, frame, { w: 96, h: 124 });
        var fc = document.createElement('canvas');
        fc.width = raw.width;
        fc.height = raw.height;
        var fctx = fc.getContext('2d');
        fctx.drawImage(raw, 0, 0);
        fctx.globalCompositeOperation = 'destination-out';
        var fg = fctx.createLinearGradient(0, fc.height * 0.68, 0, fc.height);
        fg.addColorStop(0, 'rgba(0,0,0,0)');
        fg.addColorStop(1, 'rgba(0,0,0,1)');
        fctx.fillStyle = fg;
        fctx.fillRect(0, fc.height * 0.68, fc.width, fc.height * 0.34);
        fctx.globalCompositeOperation = 'source-over';
        return fc;
      }
      portraits.kuntilanak = [featherPortrait('kuntilanak', 0), featherPortrait('kuntilanak', 1)];
      portraits.old_woman = [featherPortrait('old_woman', 0), featherPortrait('old_woman', 1)];
      portraits.shadow = [featherPortrait('shadow', 0), featherPortrait('shadow', 1)];
      dustMotes = HA.createDustMotes(26, VW, VH);
    }

    // Scattered melati jasmine petals around the mat
    petalSeeds = [];
    for (var i = 0; i < 18; i++) {
      var ang = (i / 18) * Math.PI * 2 + (i % 3) * 0.19;
      var rad = 28 + ((i * 17) % 52);
      petalSeeds.push({
        x: Math.round(120 + Math.cos(ang) * rad),
        y: Math.round(196 + Math.sin(ang) * rad * 0.72),
        w: (i % 2) + 2,
        h: 1 + (i % 2)
      });
    }
  }

  function getCandlePos(index) {
    var cx = VW * 0.5;
    var cy = 198;
    var r = 31;
    var angle = -Math.PI * 0.5 + index * ((Math.PI * 2) / 3);
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r * 0.72
    };
  }

  function getSeatPos(index, total) {
    var cx = VW * 0.5;
    var cy = 200;
    var rx = 82;
    var ry = 58;
    var angle = -Math.PI * 0.5 + (index / Math.max(1, total)) * Math.PI * 2;
    return {
      x: cx + Math.cos(angle) * rx,
      y: cy + Math.sin(angle) * ry
    };
  }

  function spawnCandleSmoke(candleIdx, count) {
    var pos = getCandlePos(candleIdx);
    var n = count || 18;
    for (var i = 0; i < n; i++) {
      state.smokeParticles.push({
        x: pos.x + (Math.random() - 0.5) * 4,
        y: pos.y - 12,
        vx: (Math.random() - 0.5) * 9 + state.draftDir * 6,
        vy: -(12 + Math.random() * 18),
        r: 2 + Math.random() * 3.5,
        life: 1.0,
        maxLife: 1.4 + Math.random() * 1.1
      });
    }
  }

  // Draw articulated creeping shadow hand reaching across chalk line (Loop 2)
  function drawCreepingHand(g, tipX, tipY, reach01, fromLeft, shoulderX, shoulderY) {
    if (reach01 <= 0.02) return;
    g.save();
    g.globalAlpha = clamp(reach01 * 0.85, 0, 0.85);
    g.strokeStyle = '#070405';
    g.fillStyle = '#070405';
    var dir = fromLeft ? 1 : -1;
    // Load the elbow outside the circle and pivot the forearm inward.
    // The wick remains visible between the two longest fingertips.
    var bend=1-reach01;
    var baseX=tipX-dir*(31+bend*18),baseY=tipY-5-bend*38;
    var elbowX=baseX-dir*(15+11*bend),elbowY=baseY-23;
    var still=ritualMotion.matches||window.NightOptions?.still;
    var tremble=still?0:Math.sin(state.totalTime*7)*reach01;
    g.lineCap='round';g.lineJoin='round';
    g.globalAlpha=clamp(.29+reach01*.69,0,1);
    var socket=shoulderX-dir*39;
    g.beginPath();g.moveTo(socket,shoulderY-5);
    g.quadraticCurveTo(elbowX-dir*5,elbowY-19,elbowX,elbowY);
    g.lineTo(baseX,baseY);
    g.lineWidth=12;g.strokeStyle='#130e0e';g.stroke();
    var tendon=g.createLinearGradient(elbowX,elbowY,baseX,baseY);
    tendon.addColorStop(0,'#37252a');tendon.addColorStop(.7,'#64504c');tendon.addColorStop(1,'#806552');
    g.strokeStyle=tendon;g.lineWidth=7;g.stroke();
    g.beginPath();g.moveTo(socket,shoulderY-5);
    g.quadraticCurveTo(elbowX-dir*5,elbowY-19,elbowX,elbowY);
    g.lineWidth=14;g.strokeStyle='#271818';g.stroke();
    g.lineWidth=8;g.strokeStyle='#402c28';g.stroke();
    g.beginPath();g.moveTo(elbowX+dir*3,elbowY-3);g.lineTo(baseX+dir*2,baseY-3);
    g.strokeStyle='#d1a379';g.lineWidth=1.4;g.stroke();
    g.translate(baseX,baseY+tremble);g.scale(dir,1);
    g.rotate(-.9*bend);
    g.fillStyle='#4c3431';g.beginPath();g.ellipse(4,0,10,7,.13,0,6.29);g.fill();
    for(var f=0;f<5;f++){
      var root=(f-2)*2.55;
      var hook=clamp(bend*1.35+Math.abs(root)*.034,0,1);
      var joint=17+Math.sin(f*1.15)*2;
      var jointY=root*1.53-3+hook*4;
      var nail=joint+10-hook*14;
      var nailY=root*1.85+hook*7+(f>2?3:0);
      g.beginPath();g.moveTo(7,root);
      g.lineTo(joint,jointY);g.lineTo(nail,nailY);
      g.strokeStyle='#120b0c';g.lineWidth=4;g.stroke();
      g.strokeStyle=f<2?'#896b59':'#59443d';g.lineWidth=2.4;g.stroke();
      g.fillStyle='#c4b89d';g.fillRect(joint-1,jointY-1,1.7,1.6);
      g.beginPath();g.moveTo(nail,nailY);g.lineTo(nail+3-hook*5,nailY+2);
      g.lineWidth=1.3;g.strokeStyle='#ddd4bb';g.stroke();
    }
    g.restore();
  }

  // --------------------------------------------------------------------------
  // FULL-BLEED 240x360 LIVE CANDLE CIRCLE RENDERER (Loops 1–3 & 8)
  // --------------------------------------------------------------------------
  // The fibres, crushed petals and old finger marks stay fixed as the light moves.
  var offeringMat;
  function wovenMat() {
    if (offeringMat) return offeringMat;
    var c = document.createElement('canvas');
    c.width=206;c.height=154;
    var g = c.getContext('2d');
    g.translate(103,77);
    var seed=92;
    function rand(){ seed=seed*16807%2147483647; return seed/2147483647; }
    g.save();g.beginPath();g.ellipse(0,0,95,68,0,0,6.29);g.clip();
    g.fillStyle='#160f0c';g.fillRect(-100,-70,200,140);
    g.scale(1,.72);g.rotate(.46);
    for (var y=-100;y<=100;y+=3) {
      for (var x=-100;x<=100;x+=4) {
        g.fillStyle = ['#5a4432','#705442','#453632','#3a2d24'][Math.floor(rand()*4)];
        var across=(x/4+y)%2===0;
        g.fillRect(x,y,across?4:3,across?2:3);
      }
    }
    g.restore();
    for(var band=0;band<5;band++){
      g.lineWidth=band===3?3:1;g.strokeStyle=['#211314','#89543a','#37201a','#5e2822','#2d1514'][band];
      g.beginPath();g.ellipse(0,0,95-band*2,68-band*1.4,0,0,6.29);g.stroke();
    }
    for(var mark=0;mark<3;mark++){
      g.save();g.rotate(mark*2.13+.19); g.translate(76,0);g.rotate(-1.19);
      g.fillStyle='rgba(37,6,9,.7)';
      g.beginPath();g.ellipse(0,2,6,7,-.15,0,6.29);g.fill();
      for(var digit=0;digit<5;digit++){
        g.beginPath();g.ellipse((digit-2)*3,-8+Math.abs(digit-2)*2,1,9-Math.abs(digit-2)*2,(digit-2)*.18,0,6.29);g.fill();
      }
      g.restore();
    }
    for(var grain=0;grain<320;grain++){
      var theta=rand()*6.283,r=78+rand()*5;
      g.fillStyle=rand()<.73?'rgba(223,209,168,.72)':'#4e2318';
      g.fillRect(Math.sin(theta)*r,Math.cos(theta)*r*.72,1+rand()*1.7,1);
    }
    return offeringMat=c;
  }

  var offeringTray;
  // A pair of takir folded from a single banana leaf and pinned with lidi.
  // Stems and flowers have their own shadows on the mottled lower fold.
  function foldOfferings(){
    var c=document.createElement('canvas');c.width=292;c.height=200;
    var b=c.getContext('2d');b.scale(2,2);b.translate(73,46);
    function oval(x,y,w,h,a,tone){
      b.beginPath();b.ellipse(x,y,w,h,a,0,6.29);b.fillStyle=tone;b.fill();
    }
    function fold(tone,...xy){
      b.beginPath();for(var i=0;i<xy.length;i+=2)b.lineTo(xy[i],xy[i+1]);b.closePath();b.fillStyle=tone;b.fill();
    }
    for(var s of [-1,1]){
      b.save();b.translate(s*49,-23);b.rotate(-s*.37);
      oval(2,6,20,11,.1,'#100608c8');
      fold('#56632c',-18,-7,-6,-13,17,-9,18,5,12,11,-13,10);
      fold('#192514',-16,-6,13,-8,13,6,-12,7);
      for(var k=0;k<14;k++){
        b.fillStyle=k%2?'#d4b54e33':'#0c0d0799';b.fillRect(-13+2*k,-7,.7,14);
      }
      // A single rose head breaking the jasmine in the west tray.
      for(var j=0;j<9;j++){
        var x=(j*19+s*3)%23-10,y=(j*5+3)%11-5;
        var red=(j===7||j===6&&s<0),r=red?3.2:2;
        oval(x+1,y+1,r*2,r*1.6,0,'#1c0d0bbf');
        for(var i=0;i<6;i++){
          var t=i*1.047+j;
          oval(x+Math.sin(t)*r,y+Math.cos(t)*r*.78,r,r*.6,-t,
            red?(i%2?'#991e24':'#571019'):(i%2?'#f3d8a7':'#af8955'));
        }
        oval(x,y,1.2,1,0,red?'#400914':'#a96b14');
      }
      fold('#374017',-17,4,-7,7,18,4,12,12,-13,11);
      fold('#707337',-17,4,-7,7,18,4,12,6,-7,8);
      fold('#636532',-18,-7,-11,-3,-13,9);
      fold('#868545',17,-9,11,-4,12,11,18,4);
      b.fillStyle='#c69847';b.fillRect(-14,-9,1,7);b.fillRect(13,-2,1,7);
      b.restore();
    }
    b.save();b.translate(-43,31);b.rotate(.34);
    b.fillStyle='#26110c';b.fillRect(-11,-5,26,15);
    b.fillStyle='#d8b779';b.fillRect(-5,-6,20,12);
    b.fillStyle='#342013';b.fillRect(-4,-5,18,10);
    for(var q=0;q<5;q++){
      b.fillStyle='#c8995a';b.fillRect(3,-4+q*1.8,9,1);
      oval(11,-4+q*1.8,1.7,1,0,'#9c3123');
    }
    b.fillStyle='#b3884f';b.fillRect(-11,-7,18,14);
    b.fillStyle='#6a1b16';b.fillRect(-10,-6,16,12);
    fold('#dbaf71',-9,3,-4,-3,-1,1,1,-1,5,3);
    b.fillStyle='#201612';b.fillRect(-11,7,18,2);
    for(var m=0;m<2;m++){
      b.rotate(-.37);b.fillStyle='#c69b66';b.fillRect(17,3,1,13);
      b.fillStyle='#19100b';b.fillRect(16.5,2,2,4);
    }
    b.restore();return c;
  }

  function drawGuardianHand(g,side,x,y,guard,t) {
    g.save();
    g.translate(x+side*2*Math.sin(t*1.8),y);
    g.rotate(side*(.57-.38*guard));
    g.scale(side,1);
    var flesh=g.createLinearGradient(-16,0,17,0);
    flesh.addColorStop(0,'#bf8a5c'); flesh.addColorStop(.27,'#76412e');
    flesh.addColorStop(.68,'#42261f'); flesh.addColorStop(1,'#160f11');
    g.fillStyle=flesh;
    g.beginPath();g.moveTo(-8,56);g.lineTo(-8,17);g.quadraticCurveTo(-18,2,-9,-10);
    g.lineTo(9,-12);g.quadraticCurveTo(16,-3,10,16);
    g.lineTo(16,64);g.fill();
    g.lineCap='round';
    for(var f=0;f<5;f++) {
      var px=-10+f*4.9;
      var curl=Math.sin(t*2.9+f)*1.4+guard*3;
      var endX=px+(f===0?-8:-curl);
      var endY=[-10,-28,-32,-30,-23][f]+curl;
      g.beginPath();g.moveTo(px,f? -7:6);
      g.lineTo(px+(f===0?-5:1),endY*.66);g.lineTo(endX,endY);
      g.strokeStyle='#20120f';g.lineWidth=f?5.7:7;g.stroke();
      g.strokeStyle=flesh;g.lineWidth=f?4.9:6.4;g.stroke();
      g.strokeStyle='#ae7453';g.lineWidth=.8;
      g.beginPath();g.moveTo(px-2,f?-6:6);g.lineTo(px-1,endY*.66);g.lineTo(endX-1.6,endY);g.stroke();
      g.fillStyle='#ad8567';g.fillRect(endX-1.3,endY-1,2.6,3.8);
    }
    for(var vein=0;vein<3;vein++){
      g.strokeStyle='#331e18';g.lineWidth=.7;g.beginPath();g.moveTo(-6+vein*6,-5);
      g.quadraticCurveTo(vein*4-3,7,vein*2-3,17);g.stroke();
    }
    var cloth=g.createLinearGradient(-13,0,16,0);
    cloth.addColorStop(0,'#70432c');cloth.addColorStop(.17,'#3c2322');
    cloth.addColorStop(.7,'#211516');cloth.addColorStop(1,'#120e12');
    // Continue the sleeves out of the frame even during a held shield.
    g.fillStyle=cloth;g.beginPath();g.moveTo(-12,23);g.lineTo(15,24);
    g.bezierCurveTo(17,52,38,104,57,168);g.lineTo(1,169);
    g.quadraticCurveTo(-12,96,-12,23);g.fill();
    g.fillStyle='#0b080b99';
    g.beginPath();g.moveTo(-11,45);g.lineTo(16,38);g.lineTo(-10,49);g.fill();
    g.beginPath();g.moveTo(18,58);g.lineTo(-8,53);g.lineTo(18,62);g.fill();
    g.strokeStyle='#97623a';g.lineWidth=.8;
    g.beginPath();g.moveTo(-11,25);g.lineTo(14,26);g.stroke();
    for(var leaf=0;leaf<4;leaf++){
      g.fillStyle=leaf%2?'#76502c':'#512a1d';
      g.beginPath();g.ellipse(leaf*6-8,30,2,4,.72,0,6.29);g.fill();
    }
    g.fillStyle='#6f1512';g.fillRect(-9,19,21,3);
    g.fillStyle='#be8552';g.fillRect(-9,18,4,3);
    g.restore();
  }

  // Lamp oil wicks into the woven mat. The brass only catches a cool
  // reflection on the oily side. Shielding the flame stills the ripples.
  function drawOilBloom(g,cp,t){
    var wind=state.draftIntensity*(1-(state.wardPressure||0));
    var still=ritualMotion.matches||window.NightOptions?.still;
    var shift=still?0:Math.sin(t*2)*(.6+wind*2);
    g.save();g.translate(cp.x,cp.y+6);
    g.scale(cp.x<120?-1:1,1);
    var slick=g.createLinearGradient(-12,1,18,8);
    slick.addColorStop(0,'#120d0c');slick.addColorStop(.42,'#292029');
    slick.addColorStop(.58,'#32504a');slick.addColorStop(.65,'#18141c');slick.addColorStop(1,'#070708');
    g.fillStyle=slick;g.beginPath();g.moveTo(-9,1);
    g.bezierCurveTo(-16,8,-6,12,2,9);g.bezierCurveTo(13,8,9,17,21,12);
    g.bezierCurveTo(25,9,14,9,16,3);g.quadraticCurveTo(11,-3,3,2);g.fill();
    g.strokeStyle='#ba9072';g.lineWidth=.85;
    g.beginPath();g.ellipse(3,3,13,4.6,.03,.1,2.7);g.stroke();
    g.strokeStyle='#83b6ac';g.beginPath();
    g.ellipse(9,5,7+shift,2.9,.31,-1.6,1.7);g.stroke();
    for(var n=0;n<7;n++){
      var x=10+n*2.3,y=10+Math.sin(n*17)*3+n*.65;
      g.fillStyle='#130e11';g.beginPath();g.ellipse(x,y,n%2?2.4:1.7,1.6,.12,0,6.29);g.fill();
      g.fillStyle='#a4c9b2';g.fillRect(x-.3+shift*.25,y-.9,1.3,.7);
    }
    g.restore();
  }

  // Only public effects, seat numbers and chalk go on this transparent
  // sheet. The private turn, card and choices remain separate DOM views.
  var ritualMarks=null;
  function renderLiveStage(dt, fallback) {
    if (!ctx || !sceneCtx) return;
    var t = state.totalTime;
    var HA = window.HorrorArtisanal;

    // LOOP 8: 0.35s Dread-Beat + 3-Frame Lunging Jumpscare Choreography
    if (state.phase === 'scare') {
      window.LingkaranSet?.hide();
      state.scareTimer += dt;
      if (state.scareTimer < 0.35) {
        // Absolute pitch dread-beat: sudden darkness with pinpoint staring eyes
        ctx.fillStyle = '#020102';
        ctx.fillRect(0, 0, VW, VH);
        if (state.scareTimer > 0.14) {
          var eyeAlpha = (state.scareTimer - 0.14) / 0.21;
          ctx.fillStyle = 'rgba(218, 42, 48, ' + (eyeAlpha * 0.85).toFixed(2) + ')';
          ctx.fillRect(104, 148, 3, 2);
          ctx.fillRect(133, 148, 3, 2);
        }
        return;
      }

      if (!state.scareShriekFired) {
        state.scareShriekFired = true;
        if (window.RitualAudio) {
          window.RitualAudio.playShriek(0.98);
          window.RitualAudio.vibrate([160, 45, 240], true);
        }
      }

      var lungeProg = clamp((state.scareTimer - 0.35) / 0.95, 0, 1);
      if (HA && HA.drawLungingScare) {
        HA.drawLungingScare(ctx, VW, VH, state.scareArchetype || 'kuntilanak', lungeProg, {
          seats: state.players.length || state.playerCount, candles: state.candles
        });
      } else {
        ctx.fillStyle = '#180305';
        ctx.fillRect(0, 0, VW, VH);
      }

      if (lungeProg >= 1) {
        var cb = state.scareCallback;
        state.scareCallback = null;
        if (cb) cb();
      }
      return;
    }

    var g = sceneCtx;
    var litCount = litCandleIndices().length;
    var cx = VW * 0.5;
    var cy = 200;
    var room=null;
    if(!fallback && window.LingkaranSet?.available){
      if(!ritualMarks)ritualMarks=window.RitualWorks.art(VW,VH,null,2);
      g=ritualMarks;
      g.clearRect(0,0,VW,VH);
      room={t:t,points:[0,1,2].map(getCandlePos),wicks:[],marks:g.canvas,
        draft:state.draftIntensity,power:state.draftActive?.55+state.flameStability*.5:1,
        leaf:state.draftActive?(leafFastened?1:Math.min(.97,leafFill)):0,
        gesture:state.draftActive&&state.flameShieldHeld?leafSide:0,
        flash:state.flashPower,dark:state.darkBlind,dawn:state.dawnFactor};
    } else {

    // 1. Baked wooden floor + damp plaster rear wall
    if (bakedWood) {
      g.drawImage(bakedWood, 0, 0);
    } else {
      g.fillStyle = '#1d1410';
      g.fillRect(0, 0, VW, VH);
    }

    // Floorboard dark seam perspective lines
    g.strokeStyle = 'rgba(0, 0, 0, 0.44)';
    g.lineWidth = 1;
    for (var py = 76; py < VH; py += 26) {
      g.beginPath();
      g.moveTo(0, py);
      g.lineTo(VW, py);
      g.stroke();
    }

    // Rear wall plaster & wooden baseboard + slatted night window (top 74px)
    if (bakedWall) {
      g.drawImage(bakedWall, 0, 0);
    } else {
      g.fillStyle = '#1a1816';
      g.fillRect(0, 0, VW, 74);
    }
    // Baseboard shadow trim
    g.fillStyle = '#140e0b';
    g.fillRect(0, 68, VW, 6);
    g.fillStyle = 'rgba(0,0,0,0.65)';
    g.fillRect(0, 74, VW, 5);

    // Narrow louvered wooden window (bovenlicht) centered on rear wall
    var winGlow = state.dawnFactor > 0.01
      ? 'rgba(138, 178, 198, ' + (0.28 + state.dawnFactor * 0.55).toFixed(2) + ')'
      : (state.draftIntensity > 0.1
        ? 'rgba(72, 108, 148, ' + (0.18 + state.draftIntensity * 0.35).toFixed(2) + ')'
        : 'rgba(38, 46, 58, 0.25)');
    g.fillStyle = '#09090c';
    g.fillRect(76, 14, 88, 34);
    g.fillStyle = winGlow;
    for (var sy = 18; sy < 44; sy += 7) {
      g.fillRect(80, sy, 80, 3);
    }
    g.strokeStyle = '#2a201b';
    g.strokeRect(76, 14, 88, 34);

    // Three votive masks over the skirting, each lit from its own candle.
    // Its eyelids part as soon as the corresponding wick dies.
    g.save();
    for(var mask=0;mask<3;mask++){
      g.save();
      g.translate(89+mask*31,44);
      var burning=state.candles[mask];
      g.rotate((state.draftIntensity*.19+.018)*Math.sin(t*2+mask));
      g.fillStyle='#1c1510';g.fillRect(-1,-4,2,10);
      g.fillStyle='rgba(3,2,4,.66)';
      g.beginPath();g.ellipse(2,17,8,12,.1,0,6.29);g.fill();
      g.fillStyle=burning?'#b7814c':'#605c52';
      g.beginPath();g.moveTo(-8,9);g.quadraticCurveTo(0,2,8,9);
      g.bezierCurveTo(8,20,4,25,0,26);
      g.quadraticCurveTo(-8,23,-8,9);g.fill();
      g.fillStyle=burning?'#724127':'#393833';
      g.beginPath();g.moveTo(0,6);g.lineTo(8,9);g.quadraticCurveTo(8,22,0,26);g.fill();
      for(var eye=-1;eye<=1;eye+=2){
        g.fillStyle='#1e1312';
        g.beginPath();g.ellipse(eye*3.7,14,2.8,burning?.7:2.3,-eye*.24,0,6.29);g.fill();
        if(!burning){g.fillStyle='#e1cebc';g.fillRect(eye*3.7-1,13,1.5,1.5);}
      }
      g.fillStyle='#3e1611';g.fillRect(-2,20,4,1+mask);
      g.fillStyle=burning?'#eac18b':'#908876';g.fillRect(-1,14,1,4);
      g.strokeStyle=burning?'#502012':'#181210';g.lineWidth=.9;
      g.beginPath();g.moveTo(-6,10);g.quadraticCurveTo(-1,10,0,14);
      g.quadraticCurveTo(2,10,6,10);g.stroke();
      g.fillStyle='#621918';g.fillRect(-1,8,2,2);
      g.restore();
    }
    g.restore();

    // The shadows point away from each flickering flame.
    g.save();
    g.drawImage(wovenMat(),cx-103,cy-77);
    for (var pool=0;pool<3;pool++) {
      var base=getCandlePos(pool);
      var litPool=g.createRadialGradient(base.x,base.y,1,base.x,base.y,49);
      litPool.addColorStop(0,state.candles[pool]?'rgba(255,190,95,.27)':'rgba(0,0,0,.68)');
      litPool.addColorStop(1,'rgba(24,9,6,0)');
      g.fillStyle=litPool;g.fillRect(base.x-50,base.y-49,100,98);
      g.save();g.translate(base.x,base.y+6);
      g.rotate(Math.atan2(base.y-cy,base.x-cx)+Math.sin(t*6+pool)*.07);
      g.fillStyle='rgba(3,1,3,.55)';
      g.beginPath();g.moveTo(0,-5);g.lineTo(56,-10);g.lineTo(50,8);g.lineTo(0,5);g.fill();
      g.restore();
    }

    // Inner sacred triangle linking the 3 candles
    g.setLineDash([]);
    g.strokeStyle = 'rgba(196, 142, 82, 0.32)';
    var c0 = getCandlePos(0);
    var c1 = getCandlePos(1);
    var c2 = getCandlePos(2);
    g.beginPath();
    g.moveTo(c0.x, c0.y + 4);
    g.lineTo(c1.x, c1.y + 4);
    g.lineTo(c2.x, c2.y + 4);
    g.closePath();
    g.stroke();
    g.restore();

    if(!offeringTray)offeringTray=foldOfferings();
    g.drawImage(offeringTray,cx-73,cy-46,146,100);

    // A lock of hair tied around the incense dish. The loose ends curl
    // towards the cold draft, even when the flames have gone out.
    g.save();
    g.lineWidth=.7;
    for(var strand=0;strand<12;strand++){
      g.strokeStyle=strand%3?'#0b0709':'#281417';
      g.beginPath();g.moveTo(cx-2,cy+8);
      g.bezierCurveTo(cx-36,cy+22+strand,cx+23,cy+14+strand,cx+14+strand*1.6+state.draftDir*state.draftIntensity*5,cy+30+strand);
      g.stroke();
    }
    g.fillStyle='#852520';g.fillRect(cx-12,cy+12,5,4);
    g.restore();

    // Scattered jasmine (melati) petals
    g.fillStyle = 'rgba(214, 206, 188, 0.56)';
    for (var mp = 0; mp < petalSeeds.length; mp++) {
      var pt = petalSeeds[mp];
      g.fillRect(pt.x, pt.y, pt.w, pt.h);
    }

    // 3. Central Tarnished Brass Incense Bowl (Pedupaan Kemenyan)
    g.fillStyle = 'rgba(0,0,0,0.6)';
    g.beginPath();
    g.ellipse(cx, cy + 5, 13, 6, 0, 0, Math.PI * 2);
    g.fill();
    var brass=g.createLinearGradient(cx-12,0,cx+12,0);
    brass.addColorStop(0,'#442916');brass.addColorStop(.25,'#b17431');brass.addColorStop(.48,'#f4bf61');
    brass.addColorStop(.65,'#82411a');brass.addColorStop(1,'#291510');
    g.fillStyle=brass;
    g.beginPath();g.ellipse(cx,cy+7,9,3,0,0,6.29);g.fill();
    g.beginPath();g.ellipse(cx,cy+2,11,6,0,0,6.29);g.fill();
    g.strokeStyle='#382415';g.lineWidth=1;
    g.beginPath();g.ellipse(cx,cy,11,4,0,0,6.29);g.stroke();
    g.fillStyle='#76512e';
    g.beginPath();
    g.ellipse(cx, cy + 1, 10, 5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#140d0b';
    g.beginPath();
    g.ellipse(cx, cy - 1, 7, 3, 0, 0, Math.PI * 2);
    g.fill();
    // Glowing kemenyan coal ember
    var coalGlow = 0.55 + 0.35 * Math.sin(t * 5.2);
    g.fillStyle = 'rgba(235, 86, 36, ' + coalGlow.toFixed(2) + ')';
    g.fillRect(cx - 2, cy - 2, 4, 2);

    // Slender incense sticks lean into the draught.
    g.save();
    g.lineWidth=.95;
    for(var stick=-1;stick<=1;stick+=2){
      g.strokeStyle='#39160c';g.beginPath();g.moveTo(cx+stick,cy);
      g.lineTo(cx+stick*12,cy-22);g.stroke();
      g.fillStyle='#ed5f19';g.fillRect(cx+stick*12,cy-22,1.5,2);
    }
    g.restore();
    }
    // Emit gentle curling incense smoke
    if (Math.random() < 0.25) {
      state.incenseParticles.push({
        x: cx + (Math.random() - 0.5) * 3,
        y: cy - 3,
        vx: state.draftIntensity * state.draftDir * 14 + (Math.random() - 0.5) * 3,
        vy: -(8 + Math.random() * 8),
        life: 1.0
      });
    }
    for (var ip = state.incenseParticles.length - 1; ip >= 0; ip--) {
      var ipk = state.incenseParticles[ip];
      ipk.x += (ipk.vx + Math.sin(t * 3 + ip) * 3) * dt;
      ipk.y += ipk.vy * dt;
      ipk.life -= dt * 0.42;
      if (ipk.life <= 0) {
        state.incenseParticles.splice(ip, 1);
        continue;
      }
      g.fillStyle = 'rgba(182, 180, 176, ' + (ipk.life * 0.26).toFixed(2) + ')';
      g.fillRect(ipk.x | 0, ipk.y | 0, 2, 2);
    }

    // 4. Player Seats & Outer Small Red/White Seat Candles (2–6 players)
    var seatsCount = state.players.length > 0 ? state.players.length : state.playerCount;
    for (var sIdx = 0; sIdx < seatsCount; sIdx++) {
      var sp = getSeatPos(sIdx, seatsCount);
      var pl = state.players[sIdx] || null;
      var isAlive = !pl || pl.alive;
      var isCursed = pl && state.resolution && state.resolution.cursedPlayer &&
                     state.resolution.cursedPlayer.id === pl.id && state.cursePulse > 0.01;

      // Seat shadow cushion
      g.fillStyle = isAlive ? 'rgba(20, 15, 13, 0.85)' : 'rgba(10, 8, 9, 0.65)';
      g.beginPath();
      g.ellipse(sp.x, sp.y, 12, 8, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = isCursed
        ? 'rgba(196, 138, 240, 0.88)'
        : (isAlive ? 'rgba(196, 144, 84, 0.42)' : 'rgba(120, 38, 42, 0.4)');
      g.lineWidth = 1;
      g.stroke();

      // Prayer marks encircle only seats cleared by public clues.
      if (pl && isAlive && pl.clearedByPrayer) {
        g.save();
        g.strokeStyle = 'rgba(130,237,206,.85)';
        g.beginPath();
        g.ellipse(sp.x, sp.y, 15, 11, 0, 0, Math.PI * 2);
        g.stroke();
        for (var pIdx = 0; pIdx < 3; pIdx++) {
          var angle = t * 0.65 + pIdx * Math.PI * 2 / 3;
          g.fillStyle = '#bdf8db';
          g.fillRect(sp.x + Math.cos(angle) * 15 - 1, sp.y + Math.sin(angle) * 11 - 1, 2, 2);
        }
        g.restore();
      }

      // Seat label (crisp high-contrast seat number)
      g.font = 'bold 8px "Courier New", monospace';
      g.textAlign = 'center';
      g.fillStyle = isAlive ? '#efe3cc' : '#6e5858';
      var lbl = pl ? ('#' + pl.seat) : ('P' + (sIdx + 1));
      g.fillText(isAlive ? lbl : 'X', sp.x | 0, (sp.y + 3) | 0);
    }

    if(state.pacts?.locked && (state.phase==='vote'||state.phase==='pass'||state.phase==='night')){
      var pair=state.pacts.link.map(p=>getSeatPos(p.seat-1,seatsCount));
      g.save();
      for(var strand=0;strand<(state.pacts.rare?3:2);strand++){
        g.strokeStyle=['#bd6529','#ba9a66','#d81518'][strand];g.lineWidth=1.5;
        g.beginPath();g.moveTo(pair[0].x,pair[0].y);
        g.quadraticCurveTo(cx+Math.sin(t*4+strand)*16,130+strand*58,pair[1].x,pair[1].y);g.stroke();
      }
      g.restore();
    }

    // 5. Loop 2: 2-Frame 6 FPS Uncanny Entity Looming Outside the Candle Rim
    var entityAlpha = 0;
    var entityX = cx;
    var entityY = 66;
    var entityKind = 'kuntilanak';
    var reachAmt = 0;

    if (state.phase === 'night' && state.resolution && state.nightAnimTime > 0.9 && state.nightAnimTime < 5.6) {
      var res = state.resolution;
      entityKind = res.ghostKind || 'kuntilanak';
      if (state.nightAnimTime < 1.9) {
        entityAlpha = (state.nightAnimTime - 0.9) / 1.0;
      } else if (state.nightAnimTime < 4.5) {
        entityAlpha = 0.95;
      } else {
        entityAlpha = clamp(1 - (state.nightAnimTime - 4.5) / 1.1, 0, 1);
      }

      var reachingFor = res.targetCandle >= 0 ? res.targetCandle : res.oilOut ?? state.oil;
      if (reachingFor >= 0) {
        var tc = getCandlePos(reachingFor);
        entityX = tc.x + (reachingFor === 1 ? 26 : reachingFor === 2 ? -26 : 0);
        entityY = 62;
        reachAmt = state.draftActive ? clamp(0.45 + state.draftIntensity * 0.55, 0, 1) : 0.35;
      } else if (res.cursedPlayer) {
        var cpSeat = getSeatPos(res.cursedPlayer.seat - 1, seatsCount);
        entityX = clamp(cpSeat.x, 54, VW - 54);
        entityY = 64;
        reachAmt = 0.55;
      }
    } else if (state.peripheralVis > 0.02) {
      // Psychological peripheral fake-out outside the candlelight rim!
      entityAlpha = state.peripheralVis * 0.72;
      entityX = state.peripheralSide < 0 ? 34 : VW - 34;
      entityY = 78;
      entityKind = state.peripheralKind;
    }

    if (entityAlpha > 0.03 && portraits[entityKind]) {
      var frameIdx = Math.floor(t * 6) % 2; // 6 FPS uncanny stop-motion stutter!
      var sprite = portraits[entityKind][frameIdx];
      var quiet=ritualMotion.matches||window.NightOptions?.still;
      var ward=state.phase==='night'?(state.wardPressure||0):0;
      var jitterX = !quiet && state.draftActive ? Math.sin(t*24)*1.5*(1-ward) : 0;
      var bobY = quiet?0:Math.sin(t * 2.4) * 2.2;
      var threat = state.phase === 'night' ? 1-state.flameStability : 0;
      var recoil = state.phase === 'night' && state.draftShieldSuccess ?
        clamp((state.nightAnimTime-3.6)*3,0,1) : 0;
      // Let the flame push the intruder back, including the arms.
      var sw = 88+threat*39-recoil*18;
      if (state.inquiries?.echo>0) {
        var ghostSeat=getSeatPos((state.inquiries.count+state.night)%seatsCount,seatsCount);
        g.save();
        g.globalAlpha=.26*clamp(state.inquiries.echo,0,1);
        g.translate(ghostSeat.x,ghostSeat.y);
        g.rotate(Math.sin(t*3)*.14);
        g.scale(-1,1);
        g.drawImage(sprite,-24,-48,48,61);
        g.restore();
      }
      var sh = sw*1.29;
      if (state.phase === 'night') {
        var flick = Math.sin(t*4.4)*threat;
        entityX += flick*7;
        entityY += threat*24-recoil*9;
        reachAmt *= 1-recoil*.87;
        reachAmt *= 1-.45*ward;
        entityY -= ward*6;
        entityX += clamp((entityX-VW*.5)/16,-1,1)*ward*4;
      }
      var drawX = (entityX - sw * 0.5 + jitterX) | 0;
      var drawY = (entityY - sh * 0.36 + bobY) | 0;

      if(room){
        room.visitor={x:entityX+jitterX,y:entityY+bobY+19,size:sw,alpha:entityAlpha,
          portrait:sprite,t:t,ward:ward,reach:reachAmt,
          target:reachAmt>.05&&reachingFor>=0?getCandlePos(reachingFor):null};
      }else{
      g.save();
      // Soft feathered ambient darkening behind the looming silhouette (no hard oval edge!)
      var shCx = entityX | 0;
      var shCy = (drawY + sh * 0.62) | 0;
      var shGrad = g.createRadialGradient(shCx, shCy, 6, shCx, shCy, 52);
      shGrad.addColorStop(0, 'rgba(0, 0, 0, ' + (clamp(entityAlpha * 0.52, 0, 0.52)).toFixed(2) + ')');
      shGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = shGrad;
      g.fillRect(shCx - 54, shCy - 46, 108, 92);
      g.globalAlpha = clamp(entityAlpha, 0, 0.96);
      // A crawling torso bears weight on one arm, freeing the other to reach.
      var goalX=reachingFor>=0?getCandlePos(reachingFor).x:entityX;
      var pivot=clamp((goalX-entityX)/74,-1,1)*reachAmt;
      var swell=ritualMotion.matches||window.NightOptions?.still?0:Math.sin(t*2.34);
      var tilt=pivot*.21+swell*.022;
      var neckY=drawY+sh*.7;
      g.save();g.translate(entityX-pivot*sw*.14,neckY);
      g.rotate(tilt);g.scale(sw/100,sw/100);
      var fabric=g.createLinearGradient(0,2,0,78);
      fabric.addColorStop(0,'#0f0908');fabric.addColorStop(.33,'#402821');
      fabric.addColorStop(1,'rgba(20,9,8,0)');
      g.fillStyle=fabric;g.beginPath();g.moveTo(-14,-10);g.lineTo(14,-10);
      g.bezierCurveTo(11,17,56,3,65,68);g.lineTo(-65,68);
      g.bezierCurveTo(-56,3,-11,17,-14,-10);g.fill();
      for(var flank=-1;flank<=1;flank+=2){
        g.strokeStyle='#916448';g.lineWidth=1;
        g.beginPath();g.moveTo(0,27+swell);g.quadraticCurveTo(15*flank,18,35*flank,16);g.stroke();
        for(var rib=0;rib<4;rib++){
          g.strokeStyle='rgba(150,97,64,'+(.35-rib*.07)+')';
          g.beginPath();g.moveTo(3*flank,35+swell+rib*6);
          g.quadraticCurveTo(26*flank,25+rib*7,(33+swell)*flank,37+rib*6);g.stroke();
        }
      }
      g.restore();
      // Incense threads twist back towards the figure instead of rising.
      g.strokeStyle='rgba(15,7,11,.72)';g.lineWidth=1.3;
      for(var lock=0;lock<13;lock++){
        var rootX=entityX+(lock-6)*3;
        var endX=cx+Math.sin(t*2+lock*.7)*17;
        g.beginPath();g.moveTo(rootX,drawY+sh*.56);
        g.bezierCurveTo(rootX+Math.sin(lock*8)*41,drawY+sh,rootX+13*Math.sin(t+lock),cy-29,endX,cy-9);g.stroke();
      }
      g.translate(drawX+sw*.5,drawY+sh*.66);
      g.rotate(-tilt*.55+swell*.04+threat*.18-ward*.17);
      if(ward>.01){
        var ember=g.createRadialGradient(0,0,1,0,0,sw*.49);
        ember.addColorStop(0,'rgba(255,151,68,'+(ward*.49)+')');
        ember.addColorStop(1,'rgba(255,142,49,0)');
        g.fillStyle=ember;g.fillRect(-sw*.5,-sw*.5,sw,sw);
      }
      g.drawImage(sprite,-sw*.5,-sh*.66,sw,sh);
      g.restore();

      if (reachAmt > .05 && reachingFor >= 0) {
        var tgtPos = getCandlePos(reachingFor);
        drawCreepingHand(g, tgtPos.x,tgtPos.y-8,reachAmt,entityX<tgtPos.x,
          entityX+sw*((entityX<tgtPos.x?.36:-.36)-pivot*.14),neckY+sw*.19);
      }
      }
    }

    // 5B. Diegetic cold-draft wind streaks & golden flame-shield aura
    if (state.draftIntensity > 0.06) {
      g.save();
      g.strokeStyle = 'rgba(156, 196, 236, ' + (state.draftIntensity * 0.24).toFixed(2) + ')';
      g.lineWidth = 1;
      for (var wIdx = 0; wIdx < 6; wIdx++) {
        var wy = 148 + wIdx * 18 + Math.sin(t * 4 + wIdx) * 3;
        var wxBase = ((t * 115 * state.draftDir + wIdx * 57) % (VW + 40) + (VW + 40)) % (VW + 40) - 20;
        g.beginPath();
        g.moveTo(wxBase, wy);
        g.lineTo(wxBase + state.draftDir * 24, wy + Math.sin(wIdx + t * 5) * 2);
        g.stroke();
      }
      g.restore();
    }

    if (state.draftActive && state.chalkLeft>0) {
      // A broken line of chalk erodes toward the approaching gust.
      g.save();
      g.strokeStyle='#ffefd2';g.lineWidth=1.6;g.setLineDash([7,2,2,1]);
      var notch=state.draftDir===1?Math.PI:0;
      var arc=Math.PI*Math.min(1,state.chalkLeft/1.15);
      g.beginPath();g.ellipse(cx,cy-2,53,35,0,notch-arc,notch+arc);g.stroke();
      g.restore();
    }
    if(state.draftActive&&leafFill>0){
      const hand=state.draftDir>0?1:-1;
      g.save();g.translate(VW*.5-hand*48,204);g.rotate(Math.PI*.25);
      g.strokeStyle=leafFastened?'#fff8be':'#eac15c';g.lineWidth=1.5;
      g.beginPath();g.moveTo(-5,-5);g.lineTo(-5+10*clamp(leafFill*4,0,1),-5);
      if(leafFill>.25)g.lineTo(5,-5+10*clamp(leafFill*4-1,0,1));
      if(leafFill>.5)g.lineTo(5-10*clamp(leafFill*4-2,0,1),5);
      if(leafFill>.75)g.lineTo(-5,5-10*clamp(leafFill*4-3,0,1));
      g.stroke();if(leafFastened){g.fillStyle='#8b251c';g.fillRect(-3,-3,6,6)}
      g.restore();
    }
    if (state.draftActive && (state.flameShieldHeld||leafFastened)) {
      g.save();
      var shieldAlpha = 0.26 + 0.12 * Math.sin(t * 10);
      g.strokeStyle = 'rgba(246, 206, 126, ' + shieldAlpha.toFixed(2) + ')';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(cx, cy - 2, 46, 33, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }

    // 6. 3 Sacred Ritual Candles (real melting wax + organic radial flame halo)
    var swayWind = state.draftDir * state.draftIntensity * 5.2;

    for (var ci = 0; ci < 3; ci++) {
      var cp = getCandlePos(ci);
      var isLit = state.candles[ci];
      var waxH = Math.round(10 + state.waxHeight[ci] * 10); // melts over time!
      var candleTopY = cp.y + 6 - waxH;
      // The previous ward leaves a scorched outline in the mat until
      // the next attack. Only show after the public reveal.
      if(ci===state.lastWard && (state.phase!=='night'||state.nightStage>=2)){
        g.save();g.translate(cp.x,cp.y+8);
        g.strokeStyle='rgba(81,35,16,.9)';g.lineWidth=2;
        g.beginPath();g.ellipse(0,0,10,5,0,0,Math.PI*2);g.stroke();
        g.strokeStyle='#e2b264';g.lineWidth=.75;
        for(var tip=-2;tip<=2;tip++){
          g.beginPath();g.moveTo(tip*3,3);g.lineTo(tip*5,10-Math.abs(tip)*2);g.stroke();
        }
        g.restore();
      }

      // Protective ward ring pulse
      if (state.wardPulse > 0.01 && state.resolution && state.resolution.targetCandle === ci) {
        g.save();
        g.strokeStyle = 'rgba(116, 224, 178, ' + state.wardPulse.toFixed(2) + ')';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(cp.x, cp.y - 4, 12 + (1 - state.wardPulse) * 22, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }

      if(room){
        // No private input can bend a flame or move the public knot before
        // both turns have locked and the same gesture is visible in 2D.
        if(state.oil===ci&&isLit)drawOilBloom(g,cp,t);
        var tugPublic=state.phase==='night' && state.nightStage>=2 &&
          state.duel?.tied===ci && state.duel.pulls;
        var visiblePull=isLit && state.phase==='night' && reachingFor>=0 ?
          clamp((entityX-cp.x)/42,-1,1)*entityAlpha*(state.flameShieldHeld?1:5.8):0;
        room.wicks.push({height:waxH,burning:!!isLit,oily:state.oil===ci,
          tied:state.duel?.tied===ci,tug:tugPublic?clamp((state.nightAnimTime-3.6)*6,0,1):0,
          pull:visiblePull});
        continue;
      }
      // Hammered brass offering trays sit in the weave. A shielding hand
      // blocks the hot reflection on the windward side.
      g.save();g.translate(cp.x,cp.y+6);
      g.fillStyle='#251310';g.beginPath();g.ellipse(0,2,14,6,0,0,6.29);g.fill();
      g.fillStyle=isLit?'#ac6930':'#503b26';
      g.beginPath();g.ellipse(0,0,14,6,0,0,6.29);g.fill();
      g.fillStyle=isLit?'#5c3317':'#241d19';
      g.beginPath();g.ellipse(0,0,12,5,0,0,6.29);g.fill();
      g.lineWidth=1.3;g.strokeStyle=isLit?'#ffda87':'#806448';
      g.beginPath();g.ellipse(0,0,13,5.5,0,.6,2.4);g.stroke();
      for(var nick=0;nick<13;nick++){
        var px=Math.cos(nick*.48),py=Math.sin(nick*.48);
        var shielded=state.flameShieldHeld && px*state.draftDir<0;
        g.fillStyle=isLit&&!shielded?'#ffbb64':'#382114';
        g.fillRect(px*12.5-.6,py*5,1.3,1.5);
      }
      g.restore();

      if(state.oil===ci && isLit)drawOilBloom(g,cp,t);
      // Melted wax puddle on wooden/tikar dish
      g.fillStyle = 'rgba(0,0,0,0.55)';
      g.beginPath();
      g.ellipse(cp.x, cp.y + 7, 9, 3.5, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = ci === 0 ? '#a83430' : '#cfc0a4'; // North candle is red ritual wax!
      g.beginPath();
      g.ellipse(cp.x, cp.y + 6, 7, 2.5, 0, 0, Math.PI * 2);
      g.fill();

      // Opaque core and translucent ridges of wax.
      var wax=g.createLinearGradient(cp.x-5,0,cp.x+5,0);
      wax.addColorStop(0,ci===0?'#38090c':'#524035');
      wax.addColorStop(.32,ci===0?'#b12d21':'#bf9d74');
      wax.addColorStop(.69,ci===0?'#e57949':'#f4ddae');
      wax.addColorStop(1,ci===0?'#571417':'#544131');
      g.fillStyle=isLit?wax:'#46382c';
      g.fillRect(cp.x-5,candleTopY,10,waxH);
      for(var waxDrop=0;waxDrop<4;waxDrop++){
        var waxX=cp.x-4+waxDrop*2.5;
        var waxLen=(.18+((waxDrop*7+ci*5)%11)*.069)*waxH;
        g.fillStyle='rgba(39,12,6,.35)';g.fillRect(waxX,candleTopY,1.5,waxLen+1);
        g.fillStyle='rgba(255,219,161,.44)';g.fillRect(waxX+.9,candleTopY,1.4,waxLen);
        g.beginPath();g.ellipse(waxX+1.5,candleTopY+waxLen,1.1,1.6,0,0,6.29);g.fill();
      }
      g.fillStyle=isLit?'#f0b15a':'#1b1212';g.beginPath();
      g.ellipse(cp.x,candleTopY,5,2,0,0,6.29);g.fill();
      g.fillStyle='#391707';g.beginPath();g.ellipse(cp.x,candleTopY,2.2,1,.1,0,6.29);g.fill();

      // The tied candle is public, and rotates once each night. Never mark a
      // chosen wick or reveal a pull before both players have locked in.
      if (state.duel && state.duel.tied===ci) {
        var yBand=candleTopY+waxH*.48;
        var tug=state.phase==='night'&&state.nightStage>=2&&state.duel.pulls;
        g.save();
        g.translate(cp.x,yBand);
        g.strokeStyle='#4b0c09';g.lineWidth=3;
        g.beginPath();g.moveTo(-6,-2);g.lineTo(5,2);g.lineTo(-6,3);g.lineTo(6,-2);g.stroke();
        g.lineWidth=1.2;g.strokeStyle='#ff502d';g.stroke();
        for (var knot=-1;knot<=1;knot+=2) {
          var ext=tug ? Math.min(1,(state.nightAnimTime-3.6)*6) : 0;
          g.beginPath();g.moveTo(0,1);g.bezierCurveTo(knot*9,5,knot*13,14-ext*9,knot*(16+ext*9),10-ext*6);
          g.strokeStyle='#8e2217';g.stroke();
          g.beginPath();g.ellipse(knot*3,1,3.5,1.7,knot*.45,0,6.29);g.strokeStyle='#ff8b54';g.stroke();
        }
        g.restore();
      }

      if (state.oil === ci && isLit) {
        g.fillStyle='#120d11';g.beginPath();g.ellipse(cp.x,candleTopY,5,2,0,0,6.29);g.fill();
        for (var drop=0;drop<3;drop++) {
          var height=3+((t*4+drop*5)%waxH);
          g.fillStyle='#100c0c';g.fillRect(cp.x-4+drop*3,candleTopY,2,height);
          g.beginPath();g.ellipse(cp.x-3+drop*3,candleTopY+height,1.65,2.2,0,0,6.29);g.fill();
          g.fillStyle='#947149';g.fillRect(cp.x-4+drop*3,candleTopY+height-2,1,1);
        }
      }
      // Pull only toward an already visible apparition. Never consult a
      // player's seat, role or private vote for this tell.
      var pull=isLit && state.phase==='night' && reachingFor>=0 ?
        clamp((entityX-cp.x)/42,-1,1)*entityAlpha*(state.flameShieldHeld?1:5.8):0;
      g.strokeStyle='#181210';g.lineWidth=1.25;
      g.beginPath();g.moveTo(cp.x,candleTopY);
      g.lineTo(cp.x+pull*.43,candleTopY-4);g.stroke();

      if (isLit) {
        var flick = Math.sin(t * 16 + ci * 2.3) * 1.1 + swayWind*(pull?.18:1)+pull;
        var fScale = (0.86 + 0.14 * Math.sin(t * 23 + ci)) * (state.draftActive ? (0.55 + state.flameStability * 0.5) : 1.0);
        var flameH = Math.max(6, 14 * fScale);

        // Organic radial flame glow halo (zero rectangular emissive box artifact!)
        var haloR = 23 * fScale;
        var halo = g.createRadialGradient(cp.x + flick * 0.4, candleTopY - 4, 1, cp.x, candleTopY - 3, haloR);
        if (state.draftIntensity > 0.35) {
          halo.addColorStop(0, 'rgba(176, 212, 248, 0.65)');
          halo.addColorStop(0.45, 'rgba(130, 152, 198, 0.24)');
        } else {
          halo.addColorStop(0, 'rgba(255, 224, 146, 0.72)');
          halo.addColorStop(0.45, 'rgba(232, 128, 42, 0.24)');
        }
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.save();
        g.fillStyle = halo;
        // A sooty wick absorbs much of its halo at the base.
        if(state.oil===ci)g.globalAlpha*=.52;
        g.beginPath();
        g.arc(cp.x, candleTopY - 3, haloR, 0, Math.PI * 2);
        g.fill();
        g.restore();

        // Cold draft turns outer flame spectral blue
        g.fillStyle = state.draftIntensity > 0.35 ? '#86b4e6' : '#f2922c';
        g.beginPath();
        g.moveTo(cp.x, candleTopY - 2);
        g.quadraticCurveTo(cp.x - 4, candleTopY - 2 - flameH * 0.5, cp.x + flick, candleTopY - 2 - flameH);
        g.quadraticCurveTo(cp.x + 4, candleTopY - 2 - flameH * 0.5, cp.x, candleTopY - 2);
        g.fill();

        // Bright white-gold inner core
        g.fillStyle = '#fff8dc';
        g.fillRect((cp.x + flick * 0.3 - 1) | 0, (candleTopY - 2 - flameH * 0.58) | 0, 2, Math.max(3, (flameH * 0.44) | 0));
      } else {
        // Dying ember glow on snuffed wick
        g.fillStyle = 'rgba(218, 66, 36, 0.7)';
        g.fillRect((cp.x - 1) | 0, (candleTopY - 3) | 0, 2, 2);
      }
    }

    // Your hands move inwards when the screen is held to shield the flame.
    state.guardPose = (state.guardPose||0) + ((state.flameShieldHeld ? 1 : 0) - (state.guardPose||0))*Math.min(1,dt*9);
    if(room)room.guard=state.guardPose;
    else for(var side=-1;side<=1;side+=2) {
      var guard=state.guardPose, pull=state.draftIntensity*6;
      var press=state.draftActive&&state.flameShieldHeld?leafSide:0;
      drawGuardianHand(g,side,cx+press*11+side*(74-guard*25-pull),cy+66-guard*39-pull+side*press*6,guard,t);
    }

    // 7. Rising smoke plumes from snuffed candles
    for (var s = state.smokeParticles.length - 1; s >= 0; s--) {
      var spk = state.smokeParticles[s];
      spk.x += spk.vx * dt + Math.sin(t * 4 + s) * 4 * dt;
      spk.y += spk.vy * dt;
      spk.r += 2.6 * dt;
      spk.life -= dt / spk.maxLife;
      if (spk.life <= 0) {
        state.smokeParticles.splice(s, 1);
        continue;
      }
      g.fillStyle = 'rgba(176, 174, 170, ' + (spk.life * 0.36).toFixed(2) + ')';
      g.beginPath();
      g.arc(spk.x, spk.y, spk.r, 0, Math.PI * 2);
      g.fill();
    }

    // Continuous faint wisp from snuffed candles
    if (Math.random() < 0.18) {
      for (var dIdx = 0; dIdx < 3; dIdx++) {
        if (!state.candles[dIdx]) {
          var dp = getCandlePos(dIdx);
          state.smokeParticles.push({
            x: dp.x,
            y: dp.y - 10,
            vx: (Math.random() - 0.5) * 4 + state.draftDir * state.draftIntensity * 8,
            vy: -(10 + Math.random() * 10),
            r: 1.8,
            life: 0.65,
            maxLife: 1.3
          });
        }
      }
    }

    // 8. Floating volumetric ash dust motes
    if (HA && HA.updateAndDrawDust) {
      HA.updateAndDrawDust(g, dustMotes, dt, t, VW, VH, 'rgba(232, 198, 146, 0.44)');
    }

    // 9. Loop 3: Per-Pixel Candle Night-Pass + Bayer 4x4 Dither + RGB Chromatic Aberration
    var gyroShiftX = 0;
    var gyroShiftY = 0;
    if (gyroSensor && gyroSensor.isEnabled()) {
      gyroShiftX = gyroSensor.getNormX() * 16;
      gyroShiftY = gyroSensor.getNormY() * 12;
    }

    var flickerRad = Math.sin(t * 15.7) * 5 + Math.cos(t * 27.3) * 3;
    var baseRad = litCount > 0
      ? (68 + litCount * 36 + flickerRad) * (state.draftActive ? (0.64 + state.flameStability * 0.38) : 1.0)
      : 38;
    var beamCx = cx + swayWind * 2.2 + gyroShiftX + Math.sin(t * 9.3) * 2;
    var beamCy = cy - 10 + gyroShiftY;

    var mode = state.dawnFactor > 0.25 ? 'flashlight' : 'candle';
    var effAmbient = state.dawnFactor > 0.05
      ? (0.14 + state.dawnFactor * 0.44)
      : (litCount > 0 ? (0.08 + litCount * 0.03) : 0.04);
    var effPower = litCount > 0
      ? (0.87 + litCount * 0.14) * (state.flameShieldHeld ? 1.10 : 1.0)
      : 0.25;

    var panicVal = clamp(state.tension * 0.72 + state.draftIntensity * 0.42, 0, 1);

    if(room){
      room.panic=panicVal;room.gx=gyroShiftX;room.gy=gyroShiftY;room.wind=swayWind;
      if(!window.LingkaranSet.present(ctx.canvas,room))return renderLiveStage(0,true);
    } else if (HA && HA.renderNightPass) {
      HA.renderNightPass(sceneCtx, ctx, outImg, {
        mode: mode,
        beamCx: beamCx,
        beamCy: beamCy,
        beamRadius: baseRad,
        beamPower: effPower,
        ambient: effAmbient,
        flash: state.flashPower,
        darkBlind: state.darkBlind,
        panic: panicVal,
        chromaShift: panicVal > 0.90 ? 2 : (state.draftIntensity > 0.35 || panicVal > 0.52 ? 1 : 0),
        time: t
      });
    } else {
      ctx.drawImage(sceneCanvas, 0, 0);
    }

    // Decay visual pulses
    if (state.flashPower > 0) state.flashPower = Math.max(0, state.flashPower - dt * 2.4);
    if (state.darkBlind > 0) state.darkBlind = Math.max(0, state.darkBlind - dt * 0.7);
    if (state.wardPulse > 0) state.wardPulse = Math.max(0, state.wardPulse - dt * 0.9);
    if (state.cursePulse > 0) state.cursePulse = Math.max(0, state.cursePulse - dt * 0.55);
  }

  // --------------------------------------------------------------------------
  // SETUP SCREEN & SENSORS
  // --------------------------------------------------------------------------
  function updateClockAndMemoryFlavor() {
    var now = new Date();
    var timeStr = pad2(now.getHours()) + ':' + pad2(now.getMinutes()) + ' WIB';
    el.startClockFlavor.textContent = timeStr + ' • ARSIP #13';

    if (saveData.gamesPlayed > 0) {
      el.startMemoryFlavor.hidden = false;
      if (saveData.deaths > saveData.wins) {
        el.startMemoryFlavor.textContent =
          'lingkaran ini sudah padam ' + saveData.deaths + ' kali. apinya masih ingat namamu.';
      } else {
        el.startMemoryFlavor.textContent =
          saveData.wins + 'x selamat • ' + saveData.deaths + 'x padam • ' + saveData.endings.length + '/' + ENDINGS_META.length + ' akhir terbuka.';
      }
    } else {
      el.startMemoryFlavor.hidden = true;
    }
  }

  function renderSetupInputs() {
    var existing = el.playerInputs.querySelectorAll('input');
    for (var k = 0; k < existing.length; k++) {
      var val = existing[k].value.trim();
      if (val) state.savedNames[k] = val.slice(0, 12);
    }

    var n = state.playerCount;
    if (n === 2) {
      el.roleCompHint.textContent = 'Duel Sumbu • Menangi 2 malam. Satu benang per orang.';
    } else {
      el.roleCompHint.textContent = '1 kesurupan • 1 orang pintar • ' +
        (n === 3 ? '1 juru tulis atau perantara' : '1 juru tulis • 1 perantara') +
        (n > 4 ? ' • ' + (n-4) + ' penyintas' : '');
    }

    el.btnSoloBot.classList.toggle('active', state.soloMode);
    el.btnSoloBot.setAttribute('aria-pressed', state.soloMode ? 'true' : 'false');
    el.soloStateTag.textContent = state.soloMode ? ('SOLO+' + (n - 1)) : 'SOLO';

    el.playerInputs.innerHTML = '';
    for (var i = 0; i < n; i++) {
      var wrap = document.createElement('div');
      wrap.className = 'player-input-wrap';

      var inp = document.createElement('input');
      inp.type = 'text';
      inp.maxLength = 12;
      inp.autocomplete = 'off';
      inp.spellcheck = false;
      inp.placeholder = 'Pemain ' + (i + 1);
      inp.value = state.savedNames[i] || DEFAULT_NAMES[i] || ('Pemain ' + (i + 1));
      inp.dataset.idx = String(i);
      inp.addEventListener('input', function (ev) {
        var idx = Number(ev.target.dataset.idx);
        state.savedNames[idx] = ev.target.value;
      });

      var chip = document.createElement('span');
      chip.className = 'player-tag-chip';
      if (state.soloMode) {
        if (i === 0) {
          chip.classList.add('chip-you');
          chip.textContent = 'KAMU';
        } else {
          chip.classList.add('chip-bot');
          chip.textContent = 'BOT';
        }
      } else {
        chip.textContent = '#' + (i + 1);
      }

      wrap.appendChild(inp);
      wrap.appendChild(chip);
      el.playerInputs.appendChild(wrap);
    }

    var btns = document.querySelectorAll('.count-btn');
    for (var b = 0; b < btns.length; b++) {
      btns[b].classList.toggle('active', Number(btns[b].dataset.count) === n);
    }
  }

  function toggleMic() {
    if (!micSensor) return;
    if (micSensor.isEnabled()) {
      micSensor.disable();
      el.btnMicToggle.classList.remove('active');
      el.btnMicToggle.setAttribute('aria-pressed', 'false');
      el.micChipLbl.textContent = 'Mic: Mati';
      el.micDot.hidden = true;
      return;
    }
    micSensor.enable().then(function (res) {
      if (res.ok) {
        el.btnMicToggle.classList.add('active');
        el.btnMicToggle.classList.remove('denied');
        el.btnMicToggle.setAttribute('aria-pressed', 'true');
        el.micChipLbl.textContent = 'Mic: Aktif';
        el.micDot.hidden = false;
      } else {
        el.btnMicToggle.classList.add('denied');
        el.micChipLbl.textContent = 'Mic: Ditolak';
      }
    });
  }

  function toggleGyro() {
    if (!gyroSensor) return;
    if (gyroSensor.isEnabled()) {
      gyroSensor.disable();
      el.btnGyroToggle.classList.remove('active');
      el.btnGyroToggle.setAttribute('aria-pressed', 'false');
      el.gyroChipLbl.textContent = 'Gyro: Mati';
      return;
    }
    gyroSensor.enable().then(function (res) {
      if (res.ok) {
        el.btnGyroToggle.classList.add('active');
        el.btnGyroToggle.classList.remove('denied');
        el.btnGyroToggle.setAttribute('aria-pressed', 'true');
        el.gyroChipLbl.textContent = 'Gyro: Aktif';
      } else {
        el.btnGyroToggle.classList.add('denied');
        el.gyroChipLbl.textContent = 'Gyro: Tidak Ada';
      }
    });
  }

  // --------------------------------------------------------------------------
  // START NEW RITUAL MATCH
  // --------------------------------------------------------------------------
  function startNewGame() {
    window.Malam?.begin();
    state.visitor={sealed:0,admitted:0,last:0};
    state.pacts={scores:{},pairs:[],moves:0,link:[],rare:false};
    state.cellar=null;
    $('cellar').hidden=true;
    $('view-vote').classList.remove('find-sari');
    state.nightmare = !!window.Malam?.nightmare;
    state.duel = state.playerCount===2 ? {
      score:[0,0], spent:[false,false], first:Math.floor(Math.random()*3),
      lastHuman:-1, steady:0, readNext:false, pulls:0
    } : null;
    el.passSecret.classList.toggle('two-wicks',!!state.duel);
    $('claim-box').hidden=!!state.duel;
    $('red-knot').hidden=!state.duel;
    $('burn-knot').hidden=true;
    $('whisper-label').textContent='bisikan lingkaran';
    state.hardRitual = !!window.Malam?.hard || state.nightmare;
    state.plus=!!window.Malam?.plus;
    state.inquiries={count:0, suspects:{}, last:null, swayed:0, echo:0};
    state.oil = -1;
    state.oilCleared = 0;
    state.exposed = 0;
    clearAllTransient();
    state.paused = false;

    if (window.RitualAudio) {
      window.RitualAudio.ensure();
      window.RitualAudio.setPaused(false);
      window.RitualAudio.playMatchStrike();
      scheduleRun(function () {
        if (window.RitualAudio) window.RitualAudio.playGamelan(0, 0.45, 0);
      }, 260);
    }

    var inputs = el.playerInputs.querySelectorAll('input');
    var names = [];
    for (var i = 0; i < state.playerCount; i++) {
      var raw = (inputs[i] ? inputs[i].value : state.savedNames[i] || '').trim();
      var clean = raw ? raw.slice(0, 12) : (DEFAULT_NAMES[i] || ('Pemain ' + (i + 1)));
      state.savedNames[i] = clean;
      names.push(clean);
    }

    var rolePool;
    if (state.playerCount === 2) {
      rolePool = ['kesurupan', 'orang_pintar'];
    } else {
      rolePool = ['kesurupan', 'orang_pintar'];
      if (state.playerCount === 3) rolePool.push(Math.random() < .5 ? 'juru_tulis' : 'perantara');
      if (state.playerCount >= 4) rolePool.push('juru_tulis','perantara');
      while (rolePool.length < state.playerCount) rolePool.push('warga');
    }
    rolePool = shuffle(rolePool);

    state.players = [];
    for (var idx = 0; idx < state.playerCount; idx++) {
      state.players.push({
        id: 'p' + idx,
        seat: idx + 1,
        name: names[idx],
        role: rolePool[idx],
        alive: true,
        isBot: state.soloMode && idx > 0,
        cursedNight: 0,
        botMem: {
          knownEvilId: null,
          knownCleanIds: [],
          inspectedIds: []
        }
      });
    }

    state.candles = [true, true, true];
    state.lastWard = -1;
    state.waxHeight = [1.0, 1.0, 1.0];
    state.night = 1;
    state.repaired = 0;
    state.fractures = 0;
    state.nightActions = {};
    state.resolution = null;
    state.selectedSuspectId = null;
    state.voteResolved = false;
    state.smokeParticles = [];
    state.incenseParticles = [];
    state.tabLeftCount = 0;
    state.dawnFactor = 0;
    state.draftActive = false;
    state.draftIntensity = 0;
    state.flameStability = 1.0;

    saveData.gamesPlayed += 1;
    if (!state.soloMode) window.WarungIndieSDK?.achieve?.('ll-gather');
    persistSave();

    el.screenStart.hidden = true;
    el.screenVictory.hidden = true;
    el.screenGameover.hidden = true;
    el.modalHelp.hidden = true;

    beginPassPhase();
  }

  // --------------------------------------------------------------------------
  // PHASE 1: PASS & PEEK (PRIVACY VEIL + HOLD-TO-UNSEAL + SECRET TURN)
  // --------------------------------------------------------------------------
  // Each witness hears one word from the previous chair and passes a new one forward.
  function dealWhispers() {
    var circle = alivePlayers();
    if (state.plus && state.night%2===1) circle.reverse();
    var words = shuffle(['abu','beras','kelor','dupa','kopi','garam','sirih','kapur']);
    state.seams = circle.map(function (p, i) {
      return { from:p, to:circle[(i+1)%circle.length], word:words[i] };
    });
    state.falseWord = words.pop();
    state.forged = Math.random() < .5 ? 'in' : 'out';
    state.tried = false;
  }

  function testimony(p) {
    var incoming = state.seams.find(function (s) { return s.to === p; });
    var outgoing = state.seams.find(function (s) { return s.from === p; });
    var falseVoice = p.role === 'kesurupan';
    return {
      heard: falseVoice && state.forged === 'in' ? state.falseWord : incoming.word,
      said: falseVoice && state.forged === 'out' ? state.falseWord : outgoing.word
    };
  }

  function showPrivateWords(p) {
    var box = $('private-words');
    box.textContent = '';
    var words = testimony(p);
    var note = document.createElement('div');
    note.textContent = 'Ingat untuk diskusi • dengar ' + words.heard + ' → kirim ' + words.said;
    box.appendChild(note);
    if (p.role !== 'kesurupan') return;
    var frame = document.createElement('div');
    frame.textContent = 'Palsukan sambungan untuk menjebak tetangga';
    box.appendChild(frame);
    state.seams.forEach(function (s) {
      if (s.from !== p && s.to !== p) return;
      var direction = s.from === p ? 'out' : 'in';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '#' + s.from.seat + ' → #' + s.to.seat;
      btn.setAttribute('aria-pressed', direction === state.forged);
      btn.onclick = function () { state.forged = direction; showPrivateWords(p); };
      box.appendChild(btn);
    });
  }

  function traceWhispers() {
    var box = $('whisper-case');
    box.hidden = false;
    box.textContent = '';
    var intro = document.createElement('div');
    intro.textContent = (state.plus && state.night%2===1 ? 'Putar balik • baca dari kursi terakhir. ' : '') + 'Bacakan kata dengar → kirim. Cari satu sambungan yang putus. Kirim A harus sama dengan dengar B. Benar +1 lilin, salah −25 detik.';
    box.appendChild(intro);
    if (state.soloMode) {
      var claims = document.createElement('div');
      claims.className = 'word-claims';
      state.seams.forEach(function (s) {
        var claim = testimony(s.from);
        var pair = document.createElement('span');
        pair.textContent = '#' + s.from.seat + ' ' + (s.from.isBot ? claim.heard + ' → ' + claim.said : 'ingat katamu');
        claims.appendChild(pair);
      });
      box.appendChild(claims);
    }
    state.seams.forEach(function (s) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '#' + s.from.seat + ' → #' + s.to.seat;
      btn.onclick = function () {
        if (state.phase !== 'vote' || state.voteResolved || state.tried || state.paused) return;
        state.tried = true;
        if (testimony(s.from).said !== testimony(s.to).heard) {
          var wick = state.candles.indexOf(false);
          if (wick >= 0) {
            state.candles[wick] = true;
            state.waxHeight[wick] = .76;
          }
          state.repaired++;
          el.voteEyebrow.textContent = 'DISKUSI • MALAM ' + state.night + ' • ' + litCandleIndices().length + '/3 LILIN';
          alivePlayers().forEach(function (p) {
            if (p !== s.from && p !== s.to) p.clearedByWord = true;
          });
          box.textContent = 'Suara asing di antara #' + s.from.seat + ' dan #' + s.to.seat +
            '. Salah satunya kesurupan.' + (wick >= 0 ? ' Satu lilin menyala lagi.' : '');
          updateHUD();
          renderSuspectGrid();
        } else {
          state.fractures++;
          state.voteTimeLeft = Math.max(1, state.voteTimeLeft - 25);
          state.voteTimerAcc = 0;
          el.voteTimer.textContent = pad2(Math.floor(state.voteTimeLeft/60)) + ':' + pad2(state.voteTimeLeft%60);
          box.textContent = 'Kedua kata cocok. Kalian membuang waktu. Ada yang terkekeh di antara kalian.';
        }
      };
      box.appendChild(btn);
    });
  }

  // A two-seat vote reveals the other role by elimination. Here the secret is
  // the next wick and when each person will spend their only length of thread.
  var WIND_NAMES = ['Utara','Timur','Selatan'];
  function prepareDuel() {
    var d = state.duel;
    d.tied = (d.first + state.night - 1) % 3;
    d.lostBeats = state.soloMode && state.night>1 && !window.Malam?.easy && !d.readNext;
    d.wicks = [0,1,2].filter(function(i){ return i !== d.tied; });
    d.pulling = false;
    state.candles = [true,true,true];
    state.resolution = null;
    if (!state.soloMode) return;

    // Commit before the human opens the seal. There is no reaction to hover,
    // choice, timing, clicks, or a still-private move by another player.
    var bot = state.players[1];
    var old = d.wicks.indexOf(d.lastHuman);
    var predicted = old < 0 ? Math.floor(Math.random()*2) :
      (Math.random() < .64 ? old : 1-old);
    var wick = d.wicks[bot.role==='kesurupan' ? 1-predicted : predicted];
    var urgent = d.score[0] > d.score[1];
    var chance = window.Malam?.easy ? .08 :
      state.hardRitual ? (urgent ? .85:.45) : (urgent ? .66:.23);
    var use = !d.spent[1] && (state.night===3 || Math.random()<chance);
    state.nightActions[bot.id] = Object.freeze({
      type:bot.role==='kesurupan'?'padamkan':'jaga', target:wick, pull:use
    });
    var count = window.Malam?.easy ? 1 : 1+Math.floor(Math.random()*(state.hardRitual?4:2));
    d.mark = count%2 ? wick : d.wicks[1-d.wicks.indexOf(wick)];
    d.beats = Array(count).fill('tuk');
    if (state.hardRitual) d.beats.splice(Math.floor(Math.random()*(count+1)),0,'srek');
  }

  function knotLabel() {
    var d=state.duel, exhausted=d.spent[state.passIndex], button=$('red-knot');
    button.disabled=exhausted;
    button.setAttribute('aria-pressed',String(d.pulling));
    $('knot-title').textContent=exhausted?'Benangmu putus':d.pulling?'Tarik malam ini · batal?':'Tarik benang merah · 1×';
    $('knot-rule').textContent=exhausted?'Pilih sumbu dengan hati-hati.':
      'Tarik sendiri, kau menang. Kalau berdua, sumbu yang menentukan.';
  }

  function duelClue(p) {
    var d=state.duel;
    $('burn-knot').hidden=!d.lostBeats||d.spent[0];
    if (d.lostBeats) {
      el.secretWhisperText.textContent='Bekas kuku di '+WIND_NAMES[d.mark]+'. Asap pecah. Tak ada ketukan.';
      var last=d.wicks.includes(d.lastHuman) ?
        'Tadi kau di '+WIND_NAMES[d.lastHuman]+'. Lawan sering mengira kau akan mengulang pilihanmu.' :
        'Sumbu yang kau pilih tadi sudah terikat. Lawan terpaksa menebak gerakmu.';
      $('private-words').textContent=last+(d.spent[0]?' Benangmu habis.':' Bakar benang untuk mendengar ketukan lagi atau simpan untuk merebut malam.');
      return;
    }
    var plan=state.nightActions[state.players[1].id];
    el.secretWhisperText.textContent='Bekas kuku di '+WIND_NAMES[d.mark]+'. '+d.beats.join(' · ')+'.';
    var rule=window.Malam?.easy?'Lawan memilih '+WIND_NAMES[plan.target]+'.':
      'Hitung “tuk”. Ganjil, lawan di bekas kuku. Genap, lawan di sumbu satunya.';
    var thread=d.spent[1]?'Benang lawan sudah putus.':d.readNext?
      (plan.pull?'Asap tadi jelas. Lawan akan menarik benang.':'Asap tadi jelas. Lawan menyimpan benangnya.'):
      'Tahan api sampai angin reda agar ketukan besok tak hilang.';
    $('private-words').textContent=rule+' '+thread;
    d.beats.forEach(function(sound,n){
      scheduleRun(function(){
        if (state.duel!==d || state.passQueue[state.passIndex]!==p || state.phase!=='pass' ||
          state.nightActions[state.players[1].id]!==plan || el.passSecret.hidden || state.paused) return;
        if (sound==='tuk') window.RitualAudio?.playTap(118);
        else window.RitualAudio?.playFalseCue('creak');
      },170+270*n);
    });
  }

  function renderDuelTurn(p) {
    var d=state.duel, i=state.passIndex, evil=p.role==='kesurupan';
    el.secretRoleTitle.textContent='Kau '+d.score[i]+' · Lawan '+d.score[1-i]+' · Kejar 2';
    el.secretRoleDesc.textContent=evil?
      'Tiup sumbu yang BERBEDA dari pilihan lawan untuk menang.':
      'Jaga sumbu yang SAMA dengan pilihan lawan untuk menang.';
    $('whisper-label').textContent='Suara Sari dari kolong rumah';
    $('private-words').textContent='';
    if (state.soloMode) {
      duelClue(p);
    } else {
      el.secretWhisperText.textContent=[
        '“Coba bilang mau ke mana. Nggak harus jujur, kok.”',
        '“Dengar baik-baik. Tadi ada yang pura-pura menarik benang.”',
        '“Dari sini aku lihat tiga tangan. Kalian cuma berdua, kan?”'
      ][state.night-1];
      $('private-words').textContent=(d.spent[1-i]?'Benang lawan sudah putus.':'Lawan masih punya benang.')+
        ' Tutup pilihanmu sebelum mengoper HP.';
    }
    el.actionPrompt.textContent=WIND_NAMES[d.tied]+' terikat. '+(evil?'Tiup':'Jaga')+' sumbu mana?';
    el.actionChoices.replaceChildren();
    el.actionChoices.classList.remove('single-col');
    d.wicks.forEach(function(w){
      var button=document.createElement('button');
      button.type='button';button.className='choice-btn';
      button.dataset.wick=String(w);
      button.setAttribute('aria-pressed','false');
      button.innerHTML='<span class="wick-drawing" aria-hidden="true"></span><span class="choice-title">'+WIND_NAMES[w]+'</span>';
      button.addEventListener('click',function(){
        if (state.paused || state.phase!=='pass' || state.passQueue[state.passIndex]!==p || el.passSecret.hidden) return;
        state.currentActionType=evil?'padamkan':'jaga';
        state.currentTarget=w;
        el.btnPassNext.disabled=false;
        for(var b of el.actionChoices.children)b.setAttribute('aria-pressed',String(b===button));
        window.RitualAudio?.playTap(210);
      });
      el.actionChoices.appendChild(button);
    });
    d.pulling=false;
    knotLabel();
    el.btnPassNext.textContent=state.soloMode||i===1?'KUNCI & LIHAT API':'KUNCI & OPER HP';
  }

  function resolveDuel() {
    var d=state.duel, players=state.players;
    var a=players.map(function(p){return state.nightActions[p.id];});
    var dark=players[0].role==='kesurupan'?0:1;
    var same=a[0].target===a[1].target;
    var natural=same?1-dark:dark;
    var single=a[0].pull!==a[1].pull;
    var winner=single?(a[0].pull?0:1):natural;
    var snuffed=winner===dark;
    var pullText=single?'Benang kursi '+(winner+1)+' merebut malam ini.':
      a[0].pull?'Dua benang putus bersamaan. Pilihan sumbu berlaku.':
      same?'Sumbu yang sama. Tiupan tertahan.':'Sumbu berbeda. Angin lolos.';
    // Resolve after both locks. No pending private choice is drawn to the room.
    d.lastHuman=a[0].target;
    d.score[winner]++;
    d.winner=winner;
    d.spent=d.spent.map(function(used,i){return used||a[i].pull;});
    d.pulls=Number(a[0].pull)+Number(a[1].pull);
    state.lastWard=snuffed?-1:a[dark].target;
    return {outcome:snuffed?'snuffed':'blocked', targetCandle:a[dark].target,
      ghostKind:state.night===2?'kuntilanak':'old_woman',cursedPlayer:null,
      captionText:pullText, clues:[
        {tone:'mystic',text:'Kursi 1 · '+WIND_NAMES[a[0].target]+' / Kursi 2 · '+WIND_NAMES[a[1].target]+'.'},
        {tone:snuffed?'danger':'safe',text:'Malam untuk kursi '+(winner+1)+'. Skor '+d.score.join(' – ')+'.'}
      ]};
  }

  function readDuelSmoke(res) {
    var d=state.duel;
    state.draftShieldSuccess=d.readNext=state.flameStability>=SMOKE_THRESHOLD;
    if(d.readNext)d.steady++;
    var last=d.score[d.winner]===2;
    var hint=state.soloMode&&!last&&!d.spent[1]?
      (d.readNext?'Asap utuh. Besok kau bisa membaca benang lawan.':'Asap pecah. Tahan api sampai angin reda untuk membaca benang.'):
      d.readNext?(d.steady>=2?'Di bawah tikar, Sari menjawab dua kali.':'Kuku Sari menembus tikar dari bawah.'):
        'Asap pecah. Suara Sari makin jauh.';
    if(state.soloMode&&!window.Malam?.easy&&!last&&!d.readNext)
      hint='Asap pecah. Ketukan besok ikut hilang.'+(!d.spent[0]?' Bakar benang untuk mengulangnya.':'');
    res.clues.push({tone:'mystic',text:hint});
  }

  function nextDuelNight() {
    var d=state.duel;
    el.btnToDiscuss.hidden=true;
    if (d.score[d.winner]<2) {
      state.night++;
      window.RitualAudio?.playMatchStrike();
      beginPassPhase();
      return;
    }
    var dark=state.players[d.winner].role==='kesurupan';
    var won=!state.soloMode || d.winner===0;
    var kicker='DUEL SUMBU · '+d.score.join(' – ');
    var title=state.soloMode?(won?'KAU MENANG':'KAU KALAH'):'KURSI '+(d.winner+1)+' MENANG';
    var tail=d.steady>=2?' Sari merangkak keluar dari kolong. Kukunya habis.':
      ' Ada yang mengetuk-ngetuk dari bawah tikar. Kali ini pakai buku jari.';
    var desc=dark?'Benang di jariku putus. Di leher orang yang bangun menggantikanku ada tiga simpul merah.':
      'Kutahan tiupan terakhirnya. Di dalam lilin bening ada kuku kecil, masih merah oleh kuteks Sari.';
    function finish(){endGame(won,dark?'duel_bayang':'duel_nyala',kicker,title,desc+tail);}
    if(!won)triggerArtisanalScare(dark?'old_woman':'kuntilanak',finish);
    else finish();
  }

  function beginPassPhase() {
    if (!state.duel) dealWhispers();
    state.claims = {};
    state.inquiries.used=false;
    $('ledger').open = false;
    state.phase = 'pass';
    state.nightActions = {};
    state.passQueue = alivePlayers().filter(function (p) { return !p.isBot; });
    state.passIndex = 0;
    if (state.duel) prepareDuel();

    setActiveView('pass');
    updateHUD();

    if (state.passQueue.length === 0) {
      runBotsAndEnterNight();
      return;
    }
    showShieldForCurrentPlayer();
  }

  function showShieldForCurrentPlayer() {
    var p = state.passQueue[state.passIndex];
    state.currentActionType = null;
    state.currentTarget = null;
    state.seerLocked = false;

    el.passShield.hidden = false;
    el.passSecret.hidden = true;
    el.passBotsWait.hidden = true;

    if (state.soloMode) {
      el.passProgress.textContent = 'GILIRANMU • MALAM ' + state.night;
    } else {
      el.passProgress.textContent =
        'PEMAIN ' + (state.passIndex + 1) + ' DARI ' + state.passQueue.length + ' • MALAM ' + state.night;
    }
    el.passPlayerName.textContent = p.name.toUpperCase();
    $('pass-to').textContent = state.soloMode?'giliranmu':'serahkan hp ke';
    $('pass-instruction').textContent = state.duel
      ? 'Duel Sumbu · Rebut 2 malam. Sari mengikat sumbu '+WIND_NAMES[state.duel.tied]+'. Pilih satu dari dua yang tersisa.'
      : 'Jangan biarkan api padam. Pastikan layar tak terlihat dari samping.';
    el.holdFill.style.width = '0%';
    el.holdHint.textContent = 'pegang ponsel stabil saat giliranmu terbuka.';
    el.btnRevealRole.classList.remove('holding');
    // Browsers can keep the old Start / Pass button focused until paint.
    // Give the next fresh key press to the closed seal in this same turn.
    if (document.activeElement?.closest('[hidden]')) {
      el.btnRevealRole.focus({preventScroll:true});
    }
  }

  function startHoldReveal(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    if (state.phase !== 'pass' || el.passShield.hidden || state.paused) return;
    if (holdState.active) return;

    try {
      if (ev && ev.pointerId !== undefined && el.btnRevealRole.setPointerCapture) {
        el.btnRevealRole.setPointerCapture(ev.pointerId);
        holdState.pointerId = ev.pointerId;
      }
    } catch (e) {}

    holdState.active = true;
    holdState.startTs = performance.now();
    el.btnRevealRole.classList.add('holding');
    el.holdHint.textContent = 'membuka segel lilin...';
    if (window.RitualAudio) window.RitualAudio.startHoldHum();

    function step(now) {
      if (!holdState.active) return;
      var pct = Math.min(1, (now - holdState.startTs) / HOLD_DURATION_MS);
      el.holdFill.style.width = Math.round(pct * 100) + '%';
      if (pct >= 1) {
        holdState.active = false;
        el.btnRevealRole.classList.remove('holding');
        if (window.RitualAudio) {
          window.RitualAudio.stopHoldHum();
          window.RitualAudio.playGamelan(2, 0.28, 0);
          window.RitualAudio.vibrate(32, false);
        }
        revealCurrentPlayerSecret();
        return;
      }
      holdState.rafId = requestAnimationFrame(step);
    }
    holdState.rafId = requestAnimationFrame(step);
  }

  function cancelHoldReveal(ev) {
    if (!holdState.active) return;
    if (ev && holdState.pointerId !== null && ev.pointerId !== undefined && ev.pointerId !== holdState.pointerId) return;
    holdState.active = false;
    holdState.pointerId = null;
    if (holdState.rafId) cancelAnimationFrame(holdState.rafId);
    el.btnRevealRole.classList.remove('holding');
    el.holdFill.style.width = '0%';
    el.holdHint.textContent = 'terlalu cepat. tahan terus setengah detik tanpa melepas.';
    if (window.RitualAudio) window.RitualAudio.stopHoldHum();
  }

  function revealCurrentPlayerSecret() {
    var p = state.passQueue[state.passIndex];
    el.passShield.hidden = true;
    el.passSecret.hidden = false;
    el.passSecret.parentElement.scrollTop = 0;

    el.secretPlayerTag.textContent = p.name.toUpperCase() + ' • KURSI #' + p.seat;
    el.secretRoleBadge.className = 'role-tag role-' + p.role;
    el.secretRoleBadge.textContent = roleLabel(p.role);

    el.secretRoleBox.className = 'secret-role-box box-' + p.role;
    el.secretRoleIcon.innerHTML = ROLE_SVGS[p.role] || ROLE_SVGS.warga;
    el.secretVisionBox.hidden = true;
    el.secretVisionBox.textContent = '';
    el.targetSection.hidden = true;
    el.targetChoices.innerHTML = '';
    el.btnPassNext.disabled = true;

    if (state.duel) {
      renderDuelTurn(p);
      return;
    }
    // Pick authentic Indonesian whisper/dare prompt for this turn
    var wIdx = (state.night * 3 + p.seat + state.passIndex) % RITUAL_WHISPERS.length;
    el.secretWhisperText.textContent = RITUAL_WHISPERS[wIdx];
    showPrivateWords(p);
    $('public-alibi').value = p.role === 'kesurupan' ? 'mat' : 'auto';
    if (state.oil >= 0) el.secretWhisperText.textContent =
      'Ada minyak hitam di ' + CANDLE_NAMES[state.oil] + '. Jaga atau bersihkan malam ini sebelum padam.';

    if (p.role === 'kesurupan') {
      el.secretRoleTitle.textContent = 'kau yang kesurupan';
      el.secretRoleDesc.textContent =
        'padamkan ketiga lilin ritual atau bertahan sampai lingkaran runtuh. pura-puralah gemetar saat diskusi nanti.';
      el.actionPrompt.textContent = 'pilih aksi gelap malam ini:';
      renderActionButtons([
        {
          id: 'padamkan',
          title: 'PADAMKAN LILIN',
          sub: 'tiup satu lilin yang menyala (gagal jika dijaga)',
          evil: true
        },
        {
          id:'sabotase', title:'SIRAM MINYAK', sub:'sumbu mati malam berikutnya jika tak dijaga atau dibersihkan', evil:true
        },
        {
          id: 'goda',
          title: 'GODA PEMAIN',
          sub: 'titipkan bau melati di kursi satu teman untuk memfitnah',
          evil: true
        }
      ], p);
    } else if (p.role === 'orang_pintar') {
      el.secretRoleTitle.textContent = 'kau orang pintar';
      el.secretRoleDesc.textContent =
        'terawang aura satu pemain lain atau jaga lilin. hati-hati membuka jati dirimu saat diskusi.';
      el.actionPrompt.textContent = 'pilih aksi batin malam ini:';
      renderActionButtons([
        {
          id: 'terawang',
          title: 'TERAWANG AURA',
          sub: 'lihat apakah bayangan api satu pemain terbalik',
          seer: true
        },
        {
          id: 'jaga',
          title: 'JAGA LILIN',
          sub: 'lindungi satu lilin dari hembusan angin dingin'
        }
      ], p);
    } else if (p.role === 'juru_tulis' || p.role === 'perantara') {
      var writer = p.role === 'juru_tulis';
      el.secretRoleTitle.textContent = writer ? 'Kau juru tulis' : 'Kau perantara';
      el.secretRoleDesc.textContent = writer ?
        'Di bawah tikar ada kertas karbon. Periksa jejak tangan satu orang. Kalau alibinya palsu, semua akan tahu. Ia bisa saja sengaja menutupi perannya.' :
        'Kau bisa melihat minyak hitam merayap di sumbu. Bersihkan satu lilin. Jika tepat, kau juga menangkal tiupan di sana.';
      el.actionPrompt.textContent = 'Apa yang akan kau lakukan?';
      renderActionButtons([
        writer ? {id:'catat',title:'PERIKSA ALIBI',sub:'cocokkan klaim dengan bekas jari'} :
          {id:'bersihkan',title:'BERSIHKAN',sub:'hapus minyak lama dan baru pada satu sumbu'},
        {id:'jaga', title:'JAGA LILIN', sub:'lindungi satu nyala'},
        {id:'doa', title:'BACA DOA', sub:'cari arah datangnya bisikan'}
      ],p);
    } else {
      el.secretRoleTitle.textContent = 'kau penyintas';
      el.secretRoleDesc.textContent =
        'lindungi lilin yang menyala atau baca doa untuk membuka arah kursi sosok gelap.';
      el.actionPrompt.textContent = 'pilih aksi malam ini:';
      renderActionButtons([
        {
          id: 'jaga',
          title: 'JAGA LILIN',
          sub: 'tahan angin pada satu lilin agar tidak padam'
        },
        {
          id: 'doa',
          title: 'BACA DOA',
          sub: 'tenangkan lingkaran dan pancing petunjuk arah kursi'
        }
      ], p);
    }

    var oilButton = el.actionChoices.querySelector('[data-action=sabotase]');
    if (oilButton && state.night >= 4) oilButton.hidden = true;
    el.btnPassNext.textContent = state.soloMode
      ? 'KUNCI AKSI & PEJAMKAN MATA'
      : 'TIUP & AKHIRI GILIRAN';
  }

  function renderActionButtons(actions, player) {
    el.actionChoices.innerHTML = '';
    el.actionChoices.classList.toggle('single-col', actions.length === 1);

    actions.forEach(function (act) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.dataset.action = act.id;
      btn.innerHTML =
        '<span class="choice-title">' + act.title + '</span>' +
        '<span class="choice-sub">' + act.sub + '</span>';
      btn.addEventListener('click', function () {
        if (state.seerLocked) return;
        if (window.RitualAudio) window.RitualAudio.playTap(act.evil ? 185 : 275);
        selectActionType(act.id, player);
      });
      el.actionChoices.appendChild(btn);
    });
  }

  function selectActionType(actionId, player) {
    state.currentActionType = actionId;
    state.currentTarget = null;
    el.btnPassNext.disabled = true;

    var btns = el.actionChoices.querySelectorAll('.choice-btn');
    for (var i = 0; i < btns.length; i++) {
      var isSel = btns[i].dataset.action === actionId;
      btns[i].classList.remove('selected', 'selected-evil', 'selected-seer');
      if (isSel) {
        if (player.role === 'kesurupan') btns[i].classList.add('selected-evil');
        else if (actionId === 'terawang') btns[i].classList.add('selected-seer');
        else btns[i].classList.add('selected');
      }
    }

    if (actionId === 'doa') {
      el.actionPrompt.textContent='Doamu juga menahan minyak baru di lilin yang dijaga teman.';
      el.targetSection.hidden = true;
      state.currentTarget = 'circle';
      el.btnPassNext.disabled = false;
      return;
    }

    el.actionPrompt.textContent=actionId==='jaga'?'Kalau teman berdoa, minyak baru juga tertahan.':'Pilih sasaran malam ini.';
    el.targetSection.hidden = false;
    requestAnimationFrame(function () {
      if (!el.passSecret.hidden && !el.targetSection.hidden) el.targetSection.scrollIntoView({block:'nearest'});
    });
    el.targetChoices.innerHTML = '';

    if (['padamkan','jaga','sabotase','bersihkan'].includes(actionId)) {
      el.targetPrompt.textContent = actionId === 'sabotase' ? 'Pilih sumbu untuk dirusak:' :
        actionId === 'bersihkan' ? 'Pilih sumbu untuk dibersihkan:' : actionId === 'padamkan'
        ? 'pilih lilin untuk dipadamkan:'
        : 'pilih lilin untuk dijaga:';
      el.targetChoices.classList.remove('cols-2');

      var shortLabels = ['UTARA #1', 'TIMUR #2', 'SELATAN #3'];
      for (var c = 0; c < 3; c++) {
        (function (candleIdx) {
          var tBtn = document.createElement('button');
          tBtn.type = 'button';
          tBtn.className = 'target-btn';
          var isLit = state.candles[candleIdx];
          tBtn.disabled = !isLit;
          tBtn.textContent = isLit ? shortLabels[candleIdx] : ('PADAM #' + (candleIdx + 1));
          if(isLit && candleIdx===state.oil)tBtn.textContent+=' • MINYAK';
          else if(isLit && candleIdx===state.lastWard)tBtn.textContent+=' • BEKAS JAGA';
          tBtn.addEventListener('click', function () {
            if (!isLit) return;
            if (window.RitualAudio) window.RitualAudio.playTap(actionId === 'padamkan' ? 170 : 310);
            state.currentTarget = candleIdx;
            highlightTargetButton(tBtn, actionId === 'padamkan');
            el.btnPassNext.disabled = false;
          });
          el.targetChoices.appendChild(tBtn);
        })(c);
      }
    } else if (['goda','terawang','catat'].includes(actionId)) {
      el.targetPrompt.textContent = actionId === 'catat' ? 'Periksa jejak siapa?' : actionId === 'goda'
        ? 'pilih teman yang akan digoda:'
        : 'pilih satu teman untuk diterawang:';
      el.targetChoices.classList.add('cols-2');

      var others = alivePlayers().filter(function (other) { return other.id !== player.id; });
      others.forEach(function (other) {
        var tBtn = document.createElement('button');
        tBtn.type = 'button';
        tBtn.className = 'target-btn';
        tBtn.textContent = other.name + ' (#' + other.seat + ')';
        tBtn.addEventListener('click', function () {
          if (state.seerLocked) return;
          state.currentTarget = other.id;
          highlightTargetButton(tBtn, actionId === 'goda');
          el.btnPassNext.disabled = false;

          if (actionId === 'terawang') {
            state.seerLocked = true;
            var allT = el.targetChoices.querySelectorAll('.target-btn');
            for (var k = 0; k < allT.length; k++) {
              if (allT[k] !== tBtn) allT[k].disabled = true;
            }
            var isEvil = other.role === 'kesurupan';
            el.secretVisionBox.className = 'secret-vision-box ' + (isEvil ? 'vision-evil' : 'vision-clean');
            el.secretVisionBox.hidden = false;
            if (isEvil) {
              el.secretVisionBox.textContent =
                'bayangan api di pupil ' + other.name + ' terbalik. dinginnya bukan berasal dari ruangan ini — dia yang kesurupan.';
              if (window.RitualAudio) {
                window.RitualAudio.playGroan(0, 0.72);
                window.RitualAudio.vibrate([45, 40, 75], false);
              }
            } else {
              el.secretVisionBox.textContent =
                'napas ' + other.name + ' hangat dan bayangannya normal. ia bukan inang sosok itu.';
              if (window.RitualAudio) window.RitualAudio.playGamelan(4, 0.32, 0);
            }
          } else {
            if (window.RitualAudio) window.RitualAudio.playTap(185);
          }
        });
        el.targetChoices.appendChild(tBtn);
      });
    }
  }

  function highlightTargetButton(activeBtn, isEvil) {
    var all = el.targetChoices.querySelectorAll('.target-btn');
    for (var i = 0; i < all.length; i++) {
      all[i].classList.remove('selected', 'selected-evil');
    }
    activeBtn.classList.add(isEvil ? 'selected-evil' : 'selected');
  }

  function onPassNext() {
    if (state.phase!=='pass' || state.paused || el.passSecret.hidden) return;
    var p = state.passQueue[state.passIndex];
    if (!p || !state.currentActionType || state.currentTarget === null) return;

    if (!state.duel) state.claims[p.id] = $('public-alibi').value;
    state.nightActions[p.id] = {
      type: state.currentActionType,
      target: state.currentTarget
    };
    if (state.duel) {
      state.nightActions[p.id].pull=state.duel.pulling;
      el.actionChoices.replaceChildren();
      $('red-knot').setAttribute('aria-pressed','false');
      state.duel.pulling=false;
    }

    if (window.RitualAudio) window.RitualAudio.playTap(230);

    el.secretVisionBox.hidden = true;
    el.passSecret.hidden = true;

    state.passIndex += 1;
    if (state.passIndex < state.passQueue.length) {
      showShieldForCurrentPlayer();
    } else if (state.soloMode && !state.duel) {
      runBotsAndEnterNight();
    } else {
      enterNightResolution();
    }
  }

  // --------------------------------------------------------------------------
  // SOLO + BOT AI NIGHT ACTIONS
  // --------------------------------------------------------------------------
  // The intruder remembers a blocked blow, never tonight's private actions.
  function chooseWick(lit) {
    var exposed = lit.filter(function(i){return i !== state.lastWard && i !== state.oil;});
    var candidates = exposed.length ? exposed : lit;
    return candidates[Math.floor(Math.random()*candidates.length)];
  }

  function runBotsAndEnterNight() {
    el.passShield.hidden = true;
    el.passSecret.hidden = true;
    el.passBotsWait.hidden = false;

    var bots = alivePlayers().filter(function (p) { return p.isBot; });
    var lit = litCandleIndices();

    bots.forEach(function (bot) {
      var others = alivePlayers().filter(function (o) { return o.id !== bot.id; });
      if (bot.role === 'kesurupan') {
        state.claims[bot.id] = Math.random()<.5 ? 'mat' : String(lit[Math.floor(Math.random()*lit.length)]);
        var willSnuff = lit.length <= 1 || Math.random() < (state.hardRitual ? .88 : .72);
        if (state.night < 4 && state.oil < 0 && lit.length > 1 && Math.random() < (state.nightmare ? .62 : .3)) {
          state.nightActions[bot.id] = {type:'sabotase', target:chooseWick(lit)};
          return;
        }
        if (willSnuff && lit.length > 0) {
          state.nightActions[bot.id] = {
            type: 'padamkan',
            target: chooseWick(lit)
          };
        } else if (others.length > 0) {
          var near = state.seams.filter(function (s) { return s.from === bot || s.to === bot; });
          var seam = near.find(function (s) {
            var other = s.from === bot ? s.to : s.from;
            return !other.clearedByPrayer && !other.clearedByWord && !other.isBot;
          }) || near[Math.floor(Math.random() * near.length)];
          state.forged = seam.from === bot ? 'out' : 'in';
          var victim = seam.from === bot ? seam.to : seam.from;
          state.nightActions[bot.id] = { type: 'goda', target: victim.id };
        }
      } else if (bot.role === 'orang_pintar') {
        var uninspected = others.filter(function (o) {
          return bot.botMem.inspectedIds.indexOf(o.id) === -1;
        });
        var pool = uninspected.length > 0 ? uninspected : others;
        if (pool.length > 0) {
          var target = pool[Math.floor(Math.random() * pool.length)];
          state.nightActions[bot.id] = { type: 'terawang', target: target.id };
          if (bot.botMem.inspectedIds.indexOf(target.id) === -1) {
            bot.botMem.inspectedIds.push(target.id);
          }
          if (target.role === 'kesurupan') bot.botMem.knownEvilId = target.id;
          else if (bot.botMem.knownCleanIds.indexOf(target.id) === -1) {
            bot.botMem.knownCleanIds.push(target.id);
          }
        }
      } else {
        if (bot.role === 'perantara' && (state.oil >= 0 || Math.random() < .6)) {
          state.nightActions[bot.id] = {type:'bersihkan', target:state.oil >= 0 ? state.oil : lit[Math.floor(Math.random()*lit.length)]};
          return;
        }
        if (bot.role === 'juru_tulis' && others.length) {
          var candidates = others.filter(function (o) {return !o.clearedByPrayer && !o.clearedByWord;});
          var pool = candidates.length ? candidates : others;
          state.nightActions[bot.id] = {type:'catat', target:pool[Math.floor(Math.random()*pool.length)].id};
          return;
        }
        var guardChance = lit.length <= 2 ? 0.75 : 0.6;
        if (lit.length > 0 && Math.random() < guardChance) {
          state.nightActions[bot.id] = {
            type: 'jaga',
            target: lit[Math.floor(Math.random() * lit.length)]
          };
        } else {
          state.nightActions[bot.id] = { type: 'doa', target: 'circle' };
        }
      }
    });

    if (window.RitualAudio) window.RitualAudio.playCirclingSteps(3);
    scheduleRun(function () {
      if (state.phase === 'pass') enterNightResolution();
    }, 1350);
  }

  // --------------------------------------------------------------------------
  // PHASE 2: LIVE NIGHT RESOLUTION + INTERACTIVE COLD DRAFT
  // --------------------------------------------------------------------------
  // The host invents a cover story using what the other players wrote.
  function forgeCover(alive) {
    var host = getPossessedPlayer();
    if (!host?.isBot) return;
    var candidates=alive.filter(function (p) {return p!==host && !p.clearedByWord && !p.clearedByPrayer;});
    if (!candidates.length) candidates=alive.filter(function(p){return p!==host;});
    if (!candidates.length) return;
    var history=state.inquiries;
    var mark=candidates.find(function(p){return p.id===history.last;}) ||
      candidates.find(function(p){return !p.isBot;}) || candidates[0];
    var claim=state.claims[mark.id];
    var hand=state.nightActions[mark.id]?.target;
    var cover=claim && claim!=='auto' ? claim : typeof hand==='number'?String(hand):'mat';
    // Change tactics after being challenged instead of repeating the same claim.
    if (history.last===host.id && host.lastCover===cover) {
      cover=cover==='mat'?String(litCandleIndices()[0]):'mat';
    }
    host.lastCover=cover;
    state.claims[host.id]=cover;
    host.frames=mark.id;
    var nearby=state.seams.find(function(s){return (s.from===host && s.to===mark)||(s.to===host && s.from===mark);});
    if (nearby) state.forged=nearby.from===host?'out':'in';
  }

  function prepareInterview(alive,res) {
    var box=$('interview');
    box.textContent='';
    var prompt=document.createElement('p');
    prompt.textContent='Desak satu saksi. Dua alibi di tempat yang sama perlu diperiksa.';
    box.appendChild(prompt);
    alive.forEach(function (p) {
      var other=alive.find(function(q){return q!==p && q.place===p.place;});
      var btn=document.createElement('button');
      btn.type='button';
      btn.dataset.witness=p.id;
      btn.textContent='#'+p.seat+(other?' ↔ #'+other.seat:'');
      btn.onclick=function(){
        if (state.phase!=='vote' || state.voteResolved || state.inquiries.used || state.paused) return;
        var memory=state.inquiries;
        memory.used=true;
        memory.count++;
        memory.last=p.id;
        var contradiction=p.disputed || p.place!==p.print || (p.place!=='mat' &&
          res.outcome==='snuffed' && String(res.targetCandle)===p.place);
        var reply = p.frames ? '“Aku di sana duluan. Tanya '+getPlayerById(p.frames).name+', kenapa ikut mengaku?”' :
          other ? '“Katanya kami bersebelahan, tapi aku tak merasakan napas siapa pun.”' :
          '“Lihat saja bekas tanganku di tikar.”';
        if (contradiction) {
          p.disputed=true;
          memory.suspects[p.id]=(memory.suspects[p.id]||0)+1;
          reply+=' Jejak dan alibi tidak cocok. Kursi #'+p.seat+' ditandai.';
        } else if (other && other.print!==other.place) {
          other.disputed=true;
          memory.suspects[other.id]=(memory.suspects[other.id]||0)+1;
          reply+=' Jejak kedua tidak sesuai dengan alibi #'+other.seat+'.';
        } else {
          reply+=' Belum ada bukti untuk menuduhnya.';
        }
        box.textContent=p.name+' • '+reply;
        renderSuspectGrid();
      };
      box.appendChild(btn);
    });
  }

  function auditAlibis(res, alive) {
    forgeCover(alive);
    var ledger = [];
    var checked = alive.map(function (p) {return state.nightActions[p.id];})
      .filter(function (act) {return act && act.type === 'catat';})
      .map(function (act) {return act.target;});
    alive.forEach(function (p) {
      var action = state.nightActions[p.id];
      var real = action && typeof action.target === 'number' ? String(action.target) : 'mat';
      var stated = state.claims[p.id];
      // The possessing spirit can imitate a location, but leaves a cold palm print.
      if (!stated || stated === 'auto') stated = real;
      p.place=stated;
      p.print=real;
      var claim = stated === 'mat' ? 'tetap di tikar' : 'menjaga ' + CANDLE_NAMES[Number(stated)];
      var note = '#' + p.seat + ' ' + p.name + ' • ' + claim;
      p.disputed = false;
      if (checked.includes(p.id)) {
        p.disputed = stated !== real || p.role === 'kesurupan' || res.cursedPlayer === p;
        if (p.disputed) state.exposed++;
        var clue = p.disputed ? 'Bukti tak cocok. Ada dua bekas telapak.' : 'Bekas jarinya cocok.';
        note += ' — ' + clue;
        res.clues.push({tone:p.disputed ? 'danger':'safe', text:'Alibi #' + p.seat + ' ' + claim + '. ' + clue});
      }
      ledger.push(note);
    });
    $('ledger-list').textContent = ledger.join('\n');
    prepareInterview(alive,res);
  }

  function resolveOil(res, evilAct, alive, guardsByCandle) {
    var cleansed = alive.map(function (p) {return state.nightActions[p.id];})
      .find(function (act) {return act && act.type === 'bersihkan';});
    var old = state.oil;
    state.oil = -1;
    if (old >= 0 && state.candles[old]) {
      if (guardsByCandle[old].length || cleansed?.target === old) {
        state.oilCleared++;
        res.clues.push({tone:'safe', text:'Minyak di ' + CANDLE_NAMES[old] + ' luruh seperti kulit ular.'});
      } else {
        res.oilOut = old;
        res.clues.push({tone:'danger', text:'Minyak meresap. Api di ' + CANDLE_NAMES[old] + ' mati tanpa angin.'});
      }
    }
    if (evilAct?.type !== 'sabotase') return;
    var next = evilAct.target;
    if (next === res.oilOut || !state.candles[next]) return;
    // A guard alone stops a breath. Another player's prayer seals the
    // guarded wick against fresh oil without exposing either identity.
    var sealed=guardsByCandle[next].length>0 &&
      alive.some(function(p){return state.nightActions[p.id]?.type==='doa';});
    if (cleansed?.target === next || sealed) {
      state.oilCleared++;
      res.captionText = cleansed?.target===next?'Perantara menyeka setetes minyak sebelum menyentuh api.':
        'Ada yang berdoa saat '+CANDLE_NAMES[next]+' dijaga. Minyaknya membeku di luar lingkaran.';
      res.clues.push({tone:'safe',text:res.captionText});
    } else {
      state.oil = next;
      res.captionText = 'Ada minyak hitam di ' + CANDLE_NAMES[next] + '.';
      res.clues.push({tone:'danger', text:res.captionText + ' Jaga atau bersihkan pada malam berikutnya.'});
    }
  }

  function computeNightResolution() {
    var possessed = getPossessedPlayer();
    var evilAct = possessed ? state.nightActions[possessed.id] : null;

    var guardsByCandle = { 0: [], 1: [], 2: [] };
    var praying = [];
    var alive = alivePlayers();

    alive.forEach(function (p) {
      var act = state.nightActions[p.id];
      if (!act) return;
      if (['jaga','bersihkan'].includes(act.type) && typeof act.target === 'number') {
        guardsByCandle[act.target].push(p);
      } else if (act.type === 'doa') {
        praying.push(p);
      }
    });

    var res = {
      outcome: 'calm', // 'snuffed' | 'blocked' | 'cursed' | 'calm'
      targetCandle: -1,
      cursedPlayer: null,
      ghostKind: 'kuntilanak',
      clues: [],
      captionText: ''
    };

    state.players.forEach(function (p) {
      if (p.cursedNight === state.night) p.cursedNight = 0;
    });

    if (evilAct && evilAct.type === 'padamkan' && typeof evilAct.target === 'number' && state.candles[evilAct.target]) {
      res.targetCandle = evilAct.target;
      res.ghostKind = state.night % 2 === 1 ? 'old_woman' : 'kuntilanak';
      var guards = guardsByCandle[evilAct.target] || [];
      if (guards.length > 0) {
        res.outcome = 'blocked';
        res.captionText = 'angin dingin tertahan. ' + CANDLE_NAMES[evilAct.target] + ' masih menyala.';
        res.clues.push({
          tone: 'safe',
          text: 'Seseorang melindungi '+CANDLE_NAMES[evilAct.target]+'. Bekas jarinya hangus.'+
            (possessed.isBot && litCandleIndices().length>1 ? ' Tangan di balik tikar kini merayap ke sumbu lain.' : '')
        });
      } else {
        res.outcome = 'snuffed';
        res.captionText = CANDLE_NAMES[evilAct.target] + ' baru saja padam.';
        res.clues.push({
          tone: 'danger',
          text: 'hembusan dingin memadamkan ' + CANDLE_NAMES[evilAct.target] + '. asap putih mengepul tepat di atas tikar.'
        });
      }
    } else if (evilAct && evilAct.type === 'goda') {
      var cursed = getPlayerById(evilAct.target);
      res.outcome = 'cursed';
      res.cursedPlayer = cursed;
      res.ghostKind = 'kuntilanak';
      if (cursed) {
        cursed.cursedNight = state.night;
        res.captionText = 'bau melati basah menempel di sekitar kursi ' + cursed.name + '.';
        res.clues.push({
          tone: 'danger',
          text: 'tak ada api yang padam. bau melati menyengat di dekat ' + cursed.name + ' (#' + cursed.seat + ').'
        });
        res.clues.push({
          tone: 'mystic',
          text: 'hati-hati — bau melati sering ditinggalkan untuk mengalihkan curiga.'
        });
      }
    } else {
      res.outcome = 'calm';
      res.ghostKind = 'shadow';
      res.captionText = 'di tikar ada jejak lutut basah. seseorang berlutut di belakang kita.';
      res.clues.push({
        tone: 'mystic',
        text: 'tidak ada lilin yang padam malam ini, namun terdengar langkah pelan memutari belakang lingkaran.'
      });
    }

    auditAlibis(res,alive);
    resolveOil(res,evilAct,alive,guardsByCandle);
    state.lastWard = res.outcome==='blocked' ? res.targetCandle : -1;
    if (praying.length > 0 && possessed) {
      var seatParity = (possessed.seat % 2 === 1) ? 'ganjil (#1, #3, #5)' : 'genap (#2, #4, #6)';
      var halfBound = Math.ceil(state.players.length / 2);
      var halfSide = possessed.seat <= halfBound
        ? 'separuh awal lingkaran (kursi #1–#' + halfBound + ')'
        : 'separuh akhir lingkaran (kursi #' + (halfBound + 1) + '–#' + state.players.length + ')';

      var prayerHint = (state.night % 2 === 1)
        ? 'doa penyintas memaksa sosok itu mundur ke arah kursi bernomor ' + seatParity + '.'
        : 'doa penyintas menyibak hawa dingin dari ' + halfSide + '.';

      res.clues.push({ tone: 'mystic', text: prayerHint });
      // Each prayer provides public evidence that survives the next night.
      alive.forEach(function (p) {
        var fits = state.night % 2 === 1
          ? p.seat % 2 === possessed.seat % 2
          : (p.seat <= halfBound) === (possessed.seat <= halfBound);
        if (!fits) p.clearedByPrayer = true;
      });
    }

    return res;
  }

  function enterNightResolution() {
    state.phase = 'night';
    state.resolution = state.duel ? resolveDuel() : computeNightResolution();
    state.nightAnimTime = 0;
    state.nightStage = 0;
    state.wardPulse = 0;
    state.cursePulse = 0;
    state.draftActive = false;
    state.draftIntensity = 0;
    var aimed=state.resolution.targetCandle>=0 ? state.resolution.targetCandle : state.resolution.oilOut ?? state.oil;
    state.draftDir = aimed<0 ? (Math.random()<.5?-1:1) : getCandlePos(aimed).x<VW/2 ? 1 : -1;
    state.flameStability = 0.85;
    leafFastened=false;leafPaint=-1;slipLeaf();
    el.btnHoldFlame.classList.remove('tied');
    el.btnHoldFlame.querySelector('.tac-main').textContent='TAHAN API — LINDUNGI LILIN';
    el.btnHoldFlame.style.setProperty('--palm-fill','0%');
    state.wardPressure = 0;
    state.flameShieldHeld = false;
    state.draftShieldSuccess = false;

    // Melt lit candles slightly each night
    for (var i = 0; i < 3; i++) {
      if (state.candles[i]) {
        state.waxHeight[i] = Math.max(0.28, state.waxHeight[i] - 0.17);
      }
    }

    setActiveView('night');
    updateHUD();

    var clockIdx = Math.min(NIGHT_CLOCKS.length - 1, state.night - 1);
    el.nightClockTag.textContent = NIGHT_CLOCKS[clockIdx];
    el.draftWarningTag.hidden = true;
    el.draftControlWrap.hidden = true;
    el.nightClueList.hidden = true;
    el.nightClueList.innerHTML = '';
    el.btnToDiscuss.hidden = true;
    el.btnToDiscuss.textContent = state.duel ? (state.duel.score[state.duel.winner]===2?
      'BUKA SIMPUL TERAKHIR':'NYALAKAN MALAM '+(state.night+1)) : 'BUKA MATA — MULAI DISKUSI';
    el.nightCaption.textContent = 'api lilin merendah. sesuatu berjalan pelan di luar garis kapur.';

    if (window.RitualAudio) {
      window.RitualAudio.triggerVacuum(1.1);
      scheduleRun(function () {
        if (state.phase === 'night' && window.RitualAudio) {
          window.RitualAudio.playCirclingSteps(4);
        }
      }, 320);
    }
  }

  // The long end of the palm strip is public. No role, target, seat
  // number or player's name is needed to tie it to the windward post.
  var leafStart=0,leafKey='',leafSide=0,leafFill=0,leafFastened=false,leafPaint=-1;
  function slipLeaf(){
    leafSide=0;leafKey='';
    if(!leafFastened)leafFill=0;
  }
  function markLeaf(dt){
    if(!leafFastened){
      const against=state.flameShieldHeld&&leafSide===-state.draftDir;
      leafFill=clamp(leafFill+(against?dt/.54:-dt*3),0,1);
      if(leafFill===1&&state.flameStability>=SMOKE_THRESHOLD){
        leafFastened=true;
        window.RitualAudio?.tieKnot?.(-state.draftDir);
        window.RitualAudio?.vibrate?.([21,32,12],false);
        el.btnHoldFlame.classList.add('tied');
        el.draftWarningTag.textContent='JANUR TERIKAT';
        el.btnHoldFlame.querySelector('.tac-main').textContent='NYALA TERJAGA';
        el.nightCaption.textContent=state.duel?'Ketukannya pindah ke bawah kakimu.':'Angin sudah reda. Rambutnya masih berkibar.';
      }
    }
    const fill=Math.floor(100*leafFill);
    if(leafPaint!==fill){
      leafPaint=fill;
      el.btnHoldFlame.style.setProperty('--palm-fill',fill+'%');
    }
  }

  function showDraftCue(noise,tilt) {
    // Only show a tilt warning while it actually affects the unguarded flame.
    var stable=state.flameStability>=SMOKE_THRESHOLD;
    if(stable && state.wasSteady===false && !state.recoveryCue){
      window.RitualAudio?.vibrate?.([18,40,18],false);
      window.RitualAudio?.playTap?.(310);
      state.recoveryCue=true;
    }
    state.wasSteady=stable;
    var left=Math.max(1,Math.ceil(3.6-state.nightAnimTime));
    var label=leafFastened?'Janur kuat. Tangan boleh lepas.':state.chalkLeft>0?'Kapur menahan angin • '+state.chalkLeft.toFixed(1)+' dtk. Tahan lagi!':
      noise?'Pelan! Suaramu menggoyang api.':
      state.flameShieldHeld?(stable?'Asap mulai terbaca. Tahan ':'Api pulih. Tahan ')+left+' dtk':
      tilt?'Luruskan ponsel dan tahan api!':stable?'Jaga nyala di atas tanda kapur.':'Tahan! Asapnya buyar di bawah 72%.';
    if(state.flameShieldHeld&&stable&&!noise&&!leafFastened&&!(state.chalkLeft>0)){
      const dir=state.draftDir>0?'kiri':'kanan';
      label=leafSide===-state.draftDir?'Kencangkan ikatan…':'Tahan '+left+' dtk • geser '+dir+' untuk ikat';
    }
    if(el.flameSub.textContent!==label)el.flameSub.textContent=label;
    var percent=String(Math.floor(state.flameStability*100));
    if(el.flameMeter.getAttribute('aria-valuenow')!==percent){
      el.flameMeter.setAttribute('aria-valuenow',percent);
      el.flameMeterFill.style.width=percent+'%';
    }
    el.flameMeter.classList.toggle('falter',!stable);
  }
  function beginNightDraft() {
    state.wasSteady=true;
    state.chalkLeft=0;
    state.recoveryCue=false;
    state.draftActive = true;
    el.flameMeter.style.setProperty('--readable',SMOKE_THRESHOLD*100+'%');
    el.flameMeterFill.style.width=Math.floor(state.flameStability*100)+'%';
    el.btnHoldFlame.dataset.source=state.draftDir>0?'kiri':'kanan';
    el.draftWarningTag.textContent=state.draftDir>0?'ANGIN DARI KIRI':'ANGIN DARI KANAN';
    el.draftWarningTag.hidden = false;
    el.draftControlWrap.hidden = false;
    el.draftEdge.classList.add('active');
    var aimed=state.resolution.targetCandle;
    el.nightCaption.textContent = aimed>=0 ? 'Jarinya mengarah ke '+CANDLE_NAMES[aimed]+'. Tahan api!' :
      'angin dingin menyapu belakang lingkaran — tahan api sekarang.';
    el.flameSub.textContent = 'tahan dan jaga ponsel tetap tenang';
    if(state.duel)el.nightCaption.textContent='Tahan api. Ada ketukan dari bawah tikar.';
    updateHUD();

    if (window.RitualAudio) {
      window.RitualAudio.playColdDraft(-state.draftDir);
      window.RitualAudio.playWhisper(state.draftDir * 0.8, 0.05, 0.65, 0.82);
    }
  }

  function triggerNightClimax() {
    var res = state.resolution;
    if (!res) return;

    state.draftActive = false;
    state.flameShieldHeld = false;
    flameOwner = null;
    el.btnHoldFlame.classList.remove('held');
    if (window.RitualAudio) window.RitualAudio.stopHoldHum();
    el.draftWarningTag.hidden = true;
    el.draftControlWrap.hidden = true;
    el.draftEdge.classList.remove('active', 'blood');

    // Reward steady flame holding: if stability stayed high, reveal a bonus seating clue!
    if (state.duel) {
      readDuelSmoke(res);
      updateHUD();
      if (state.duel.pulls===2) window.RitualAudio?.playKnock(-.36,2);
      else if (state.duel.pulls) window.RitualAudio?.playKnock(.48,1);
    } else if (state.flameStability >= SMOKE_THRESHOLD) {
      state.draftShieldSuccess = true;
      window.Malam?.reply?.(3,0);
      var evilP = getPossessedPlayer();
      if (evilP) {
        // Either living neighbour can catch the smoke. Always print the
        // pair in seat order, so the first number cannot identify the role.
        var row=alivePlayers().sort(function(a,b){return a.seat-b.seat;});
        var place=row.indexOf(evilP);
        if(place>=0 && row.length>1){
          var near=row[(place+row.length+(Math.random()<.5?-1:1))%row.length].seat;
          var first=Math.min(near,evilP.seat), last=Math.max(near,evilP.seat);
          res.clues.unshift({
            tone:'safe',
            text:'asap kemenyan terbelah di kursi #'+first+' dan #'+last+'. Cocokkan dua kesaksian itu.'
          });
        }
      }
    } else {
      res.clues.unshift({
        tone: 'danger',
        text: 'Asap buyar di '+Math.floor(state.flameStability*100)+'%. Tahan api sampai angin reda. Perlu 72% untuk membaca kursi.'
      });
    }

    el.nightCaption.textContent = res.captionText;

    if (res.oilOut >= 0 && (res.outcome !== 'snuffed' || res.targetCandle !== res.oilOut)) {
      state.candles[res.oilOut] = false;
      spawnCandleSmoke(res.oilOut,22);
      updateHUD();
    }
    if (res.outcome === 'snuffed' && res.targetCandle >= 0) {
      state.candles[res.targetCandle] = false;
      updateHUD();
      spawnCandleSmoke(res.targetCandle, 22);
      state.darkBlind = 0.78;
      triggerFlash('red');
      if (window.RitualAudio) {
        var pan = res.targetCandle === 0 ? 0 : (res.targetCandle === 1 ? 0.6 : -0.6);
        window.RitualAudio.playCandleSnuff(pan);
        scheduleRun(function () {
          if (state.phase === 'night' && window.RitualAudio) window.RitualAudio.playGroan(pan, 0.84);
        }, 280);
        window.RitualAudio.vibrate([90, 50, 140], true);
      }
    } else if (res.outcome === 'blocked') {
      state.wardPulse = 1.0;
      triggerFlash('gold');
      if (window.RitualAudio) {
        window.RitualAudio.playWardBlock();
        scheduleRun(function () {
          if (state.phase === 'night' && window.RitualAudio) window.RitualAudio.playSob(0.5, 0.62);
        }, 240);
        window.RitualAudio.vibrate([40, 40], false);
      }
    } else if (res.outcome === 'cursed') {
      state.cursePulse = 1.0;
      triggerFlash('red');
      if (window.RitualAudio) {
        window.RitualAudio.playLaugh(-0.65, 0.74);
        window.RitualAudio.vibrate([60, 45, 65], false);
      }
    } else {
      if (state.draftShieldSuccess) triggerFlash('gold');
      if (window.RitualAudio) window.RitualAudio.playKnock(0.85, 3);
    }

    el.nightClueList.innerHTML = '';
    res.clues.forEach(function (c) {
      var li = document.createElement('li');
      li.className = 'clue-' + (c.tone || 'mystic');
      li.textContent = c.text;
      el.nightClueList.appendChild(li);
    });
    el.nightClueList.hidden = false;
  }

  function finishNightAnimation() {
    var litCount = litCandleIndices().length;
    if (litCount <= 0) {
      triggerCandleOutEnding();
      return;
    }
    el.btnToDiscuss.hidden = false;
  }

  // --------------------------------------------------------------------------
  // LOOP 8: 0.35s VACUUM DREAD-BEAT + 3-FRAME LUNGING JUMPSCARE
  // --------------------------------------------------------------------------
  function triggerArtisanalScare(archetype, onDone) {
    resetHoldInputs();
    state.phase = 'scare';
    state.scareTimer = 0;
    state.scareArchetype = archetype || 'kuntilanak';
    state.scareShriekFired = false;
    state.scareCallback = onDone;

    setActiveView('none');
    el.modalHelp.hidden = true;
    el.draftEdge.classList.remove('active', 'blood');
    el.whisperToast.hidden = true;

    if (window.RitualAudio) {
      window.RitualAudio.triggerVacuum(1.3);
    }
  }

  function triggerCandleOutEnding() {
    var humanIsEvil = state.soloMode && state.players[0] && state.players[0].role === 'kesurupan';
    if (humanIsEvil) {
      endGame(true, 'inang_menang',
        '03:33 WIB — KEGELAPAN MENANG',
        'SEMUA LILIN PADAM',
        'mereka menghitung sampai tiga lalu memanggil namamu. mulutmu tertutup. dari kolong meja, suaramu menjawab.'
      );
      return;
    }

    triggerArtisanalScare('kuntilanak', function () {
      endGame(false, 'api_padam',
        '03:33 WIB — LILIN TERAKHIR PADAM',
        'LINGKARAN PADAM',
        'lilin ketiga mati dalam sekali hembusan. di dalam gelap, seseorang di sampingmu berhenti bernapas lalu tertawa pelan.'
      );
    });
  }

  // --------------------------------------------------------------------------
  // PHASE 3: DISKUSI & VOTING
  // --------------------------------------------------------------------------
  // A second signature appears under a real seat number.
  function checkRegister() {
    var v=state.visitor,alive=alivePlayers(),box=$('guest-list');
    var marks=shuffle(['KAPUR','PADI','GARAM','MELATI','ARANG','SIRIH','KACA']);
    var ink=shuffle(['ABU','DARAH','KOPI','LILIN','KUNYIT','NILA','TANAH']);
    var cards=alive.map(function(p,i){return {p:p,seal:marks[i],ink:ink[i]};});
    var chosen=cards.find(function(c){return c.p.id===state.inquiries.last;})||
      shuffle(cards).find(function(c){return c.p.seat!==v.last;})||cards[0];
    var fake={p:chosen.p,seal:state.plus?chosen.seal:marks[alive.length],
      ink:state.plus?ink[alive.length]:chosen.ink};
    v.last=chosen.p.seat;v.name=chosen.p.name;v.active=true;v.age=0;
    v.stamp=chosen.seal;
    v.receipt=chosen.ink;
    $('stranger').hidden=false;
    if(window.Malam?.cut && v.sari===undefined)$('view-vote').classList.add('find-sari');
    window.Malam?.voice?.();
    $('guest-warn').textContent=alive.length+' orang duduk, '+(alive.length+1)+
      ' tanda tangan. Coret yang palsu. Cap asli #'+chosen.p.seat+' • '+chosen.seal+
      (state.plus?' / '+chosen.ink:'')+'. Benar +15 detik. Salah −20 detik.'+
      (v.sari===undefined?' Periksa sebelum memilih agar Sari di bawah lantai bisa ditolong.':'');
    box.replaceChildren();
    shuffle(cards.concat(fake)).forEach(function(c){
      var b=document.createElement('button');b.type='button';
      b.textContent='#'+c.p.seat+' '+c.p.name+' • '+c.seal+(state.plus?' / '+c.ink:'');
      b.onclick=function(){
        if(state.phase!=='vote'||state.voteResolved||!v.active||state.paused)return;
        var ok=c===fake;
        v.active=false;
        if(ok)v.sealed++;else {v.admitted++;v.stolen=v.name;}
        state.voteTimeLeft=Math.max(1,state.voteTimeLeft+(ok?15:-20));
        el.voteTimer.textContent=pad2(Math.floor(state.voteTimeLeft/60))+':'+pad2(state.voteTimeLeft%60);
        if(window.RitualAudio)window.RitualAudio.playTap(ok?220:80);
        triggerFlash(ok?'gold':'red');
        box.replaceChildren();
        $('register').hidden=true;
        $('guest-warn').textContent=ok?'Tanda tangannya larut. Di bawah tikar ada kursi lipat basah. +15 detik.':
          'Terlambat. Ia menjawab saat nama '+v.name+' dipanggil. −20 detik.';
        if(v.sari===undefined)hearSari(ok);
      };
      box.appendChild(b);
    });
    $('register').hidden=false;
    animateRegister(0);
  }

  function hearSari(ok) {
    var h=window.Malam?.habit?.(ok?'coret':'lolos')||1;
    state.cellar={stage:window.Malam?.cut?'search':'choice',seen:[],age:0,
      words:[],round:0,attempts:0,suspect:h>1||!!window.Malam?.haunted,
      line:window.Malam?.haunted?'Jelangkung dari meja sebelah mencakar lantai. ':
        h>1?'“Kak, tulisan itu tahu cara kalian memilih.” ':
        ok?'“Kak, tanda tanganku malah ada di lantai.” ':'“Dia tadi menjawab pakai suaraku.” '};
    $('cellar').hidden=false;
    $('view-vote').classList.add('find-sari');
    showCellar();
    el.viewVote.querySelector('.vote-sheet').scrollTop=0;
  }

  function showCellar() {
    var c=state.cellar,box=$('planks'),buttons;
    box.replaceChildren();
    if(c.stage==='search') {
      buttons=['Kolong dipan','Dapur','Kamar Sari'];
      $('cellar-text').textContent=c.line+' Cari jalan ke bawah lantai. Periksa ketiga tempat.';
    }else if(c.stage==='choice'){
      var wick=litCandleIndices().length>1;
      buttons=[wick?'Ulurkan satu lilin':'Tarik dengan tali • −20 dtk','Intip lubang','Tutup lantai'];
      $('cellar-text').textContent=c.line+' Sari, adik pemilik rumah, terkurung di bawah. “Kalau aku keluar, dia bisa ikut.”';
    }else {
      buttons=['Dipan','Dapur','Kamar','Ulangi'];
      $('cellar-text').textContent=c.line+' Ingat ketukan '+(c.round+1)+'/2. Balas '+(c.reverse?'dari belakang':'sesuai urutan')+
        '. Hanya huruf putih yang asli. Sisa kesempatan '+(3-c.attempts)+'.';
    }
    buttons.forEach(function(word,i){
      var b=document.createElement('button');b.type='button';b.textContent=word;b.dataset.board=i;
      b.disabled=c.stage==='search'&&c.seen.includes(i);
      b.onclick=function(){touchBoard(i);};
      box.appendChild(b);
    });
    $('knocks').textContent='';$('knock-echo').textContent='';
    drawCellar(0);
  }

  function sendKnocks() {
    var c=state.cellar;
    c.stage='listen';c.age=0;c.key=-1;c.index=0;
    c.reverse=!!c.round && state.plus;
    c.words=shuffle([0,1,2]);
    if(c.round)c.words.push((c.words[2]+1)%3);
    showCellar();
  }

  function touchBoard(i) {
    var c=state.cellar;
    if(!c||state.phase!=='vote'||state.paused||state.voteResolved)return;
    if(c.stage==='search'){
      if(c.seen.includes(i))return;
      if(i===0&&!c.seen.includes(1)){
        c.line='Papan dipaku dari dalam. Ambil palu di dapur.';
      }else{
        c.seen.push(i);
        c.line=['Kau mencabut paku dan mematahkan dua bilah. Ada yang mengetuk balik.',
          'Gagang palu lengket oleh lilin.','Buku Sari. “Dulu Ibu ketuk dua kali kalau nasi sudah matang. Sekarang dia malah bisik. Balas ketukanku saja.”'][i];
        if(c.seen.length===3)return sendKnocks();
      }
    }else if(c.stage==='choice'){
      if(i===1)c.line='Lengan berbekas luka bakar menahan pintu kecil. Lengan satunya memanjang ke gelap.';
      else return findSari(i===0);
    }else {
      if(i===3){c.line='';return sendKnocks();}
      if(c.stage!=='reply')return;
      if(i!==c.words[c.reverse?c.words.length-1-c.index:c.index]){
        c.line='Salah. Dari bawah lantai ada yang tertawa. ';
        if(++c.attempts===3)return findSari(false);
        c.suspect=true;
        return sendKnocks();
      }
      if(window.RitualAudio)window.RitualAudio.playTap(180+i*50);
      c.index++;
      $('knocks').textContent='Jawaban '+c.index+' / '+c.words.length;
      if(c.index<c.words.length)return;
      c.line='“Kak, sekali lagi.” ';
      if(!c.round){c.round++;return sendKnocks();}
      c.stage='choice';c.line='Kunci berputar sendiri. ';
    }
    showCellar();
  }

  function findSari(save) {
    var v=state.visitor;
    state.cellar=null;v.sari=save;
    $('cellar').hidden=true;
    $('view-vote').classList.remove('find-sari');
    window.Malam?.fate?.(save);
    if(save) {
      var lit=litCandleIndices();
      if(lit.length>1){
        state.candles[lit[0]]=false;spawnCandleSmoke(lit[0],12);
      } else state.voteTimeLeft=Math.max(1,state.voteTimeLeft-20);
      $('guest-warn').textContent+=' Sari keluar. “Orang itu memutus bisikan di sebelahnya. Coba cocokkan kata kalian.”';
      window.Malam?.reply?.(2,0);
    } else {
      v.echo=5;
      $('guest-warn').textContent+=' Di bawah tikar Sari memanggil satu per satu nama kalian. Lilin tetap utuh.';
    }
    el.voteEyebrow.textContent='DISKUSI • MALAM '+state.night+' • '+litCandleIndices().length+'/3 LILIN';
    el.voteTimer.textContent=pad2(Math.floor(state.voteTimeLeft/60))+':'+pad2(state.voteTimeLeft%60);
    updateHUD();
  }

  function drawCellar(dt) {
    var c=state.cellar,g=$('cellar-view').getContext('2d'),t=c.age+=dt;
    var step=Math.floor(t/.88),on=c.stage==='listen'&&step<c.words.length,light=on?c.words[step]:-1;
    if(c.stage==='listen'&&step!==c.key){
      c.key=step;
      if(!on)c.stage='reply';
      $('knocks').textContent=on?['DIPAN','DAPUR','KAMAR'][light]:'Balas sekarang';
      $('knock-echo').textContent=on && c.suspect?['DAPUR','KAMAR','DIPAN'][light]:'';
      Array.from($('planks').children).forEach(function(b){b.disabled=on;});
      if(on && window.RitualAudio)window.RitualAudio.playTap(180+light*50);
    }
    g.fillStyle='#090807';g.fillRect(0,0,264,96);
    var ghost=portraits.kuntilanak?.[Math.floor(t*5)%2];
    if(ghost)g.drawImage(ghost,81+Math.sin(t*2)*7,-8,101,131);
    for(var j=0;j<3;j++) {
      g.save();g.translate(88*j+44,0);
      if(c.seen.includes(0))g.rotate((j-1)*.12);
      for(var a=0;a<4;a++){
        if(c.seen.includes(0)&&j===1&&(a===1||a===2))continue;
        g.fillStyle=j===light?'#b48850':a%2?'#432817':'#503222';g.fillRect(-43+a*22,0,20,96);
        g.fillStyle='#241916';g.fillRect(-36+a*22,8,3,3);g.fillRect(-37+a*22,81,3,3);
        g.fillRect(-40+a*22,24,1,21+a*5);
      }
      g.restore();
    }
    drawCreepingHand(g,104+Math.sin(t*3)*4,65,.92,true,52,96);
    drawCreepingHand(g,159+Math.cos(t*3)*4,58,.92,false,211,96);
  }

  function animateRegister(dt) {
    var v=state.visitor;
    if(!v?.active || state.voteResolved) return;
    var g=$('register').getContext('2d');
    var t=v.age+=dt, beat=Math.sin(t*2.1);
    var shade=g.createLinearGradient(0,0,264,60);
    shade.addColorStop(0,'#342522');shade.addColorStop(.5,'#dfbf81');shade.addColorStop(1,'#76523a');
    g.fillStyle=shade;g.fillRect(0,0,264,90);
    g.fillStyle='#47261e';
    for(var k=0;k<5;k++)g.fillRect(14,11+k*17,231,1);
    g.save();g.translate(60,32);g.rotate(-.08);
    g.fillStyle='#40251b';g.font='italic 15px Georgia';
    g.fillText('#'+v.last+'  '+v.name,3,-5,118);
    var x=68+(t*.27%1)*126,y=60+Math.sin(t*24)*3;
    g.beginPath();g.rect(-3,0,x-63,54);g.clip();
    g.fillStyle='#821912';g.fillText('#'+v.last+'  '+v.name,0,33,123);g.restore();
    var head=portraits.kuntilanak?.[Math.floor(t*5)%2];
    if(head) {
      g.save();g.translate(31,37+beat*3);g.rotate(.16*beat);
      g.drawImage(head,-36,-45,72,93);g.restore();
    }
    drawCreepingHand(g,x,y,.94,false,280,6+beat*9);
    g.save();g.translate(x,y);g.rotate(.38+Math.sin(t*15)*.13);
    g.fillStyle='#241714';g.fillRect(0,-64,4,64);
    g.fillStyle='#8d1c15';g.fillRect(0,-9,3,12);g.restore();
  }

  // Before a vote, two witnesses can share a strip of cloth. If both
  // survive the ballot, the knot either relights a wick or moves the host.
  function offerPact() {
    var p=state.pacts;
    p.link=[];p.locked=false;
    $('trust-result').classList.remove('third-knot');
    var wrap=$('trust-cloth'),list=$('trust-pair');
    wrap.hidden=state.night===4;wrap.open=false;
    list.replaceChildren();
    if(wrap.hidden)return;
    var seal=$('tie-cloth');
    seal.disabled=true;seal.textContent='Pilih dua saksi';
    $('trust-result').textContent='Jika keduanya bertahan, dua saksi jujur menyalakan satu lilin. Kalau salah satunya kesurupan, roh pindah ke pasangannya. Ketuk nama lagi untuk melepasnya.';
    alivePlayers().forEach(function(person){
      var b=document.createElement('button');b.type='button';b.dataset.pledge=person.id;
      b.textContent='#'+person.seat+' '+person.name+' • '+(p.scores[person.id]||0)+' ikrar';
      b.setAttribute('aria-pressed','false');
      b.onclick=function(){
        if(state.paused||state.phase!=='vote'||state.voteResolved||p.locked)return;
        var i=p.link.indexOf(person);
        if(i>=0)p.link.splice(i,1);
        else if(p.link.length<2)p.link.push(person);
        list.querySelectorAll('button').forEach(function(button){
          var tied=p.link.some(w=>String(w.id)===button.dataset.pledge);
          button.setAttribute('aria-pressed',String(tied));
          button.disabled=p.link.length===2&&!tied;
        });
        seal.disabled=p.link.length!==2;
        seal.textContent=p.link.length===2?'Segel • '+p.link.map(w=>'#'+w.seat).join(' ↔ '):p.link.length?'Pilih pasangan untuk #'+p.link[0].seat:'Pilih dua saksi';
      };
      list.appendChild(b);
    });
    seal.onclick=function(){
      if(p.link.length!==2||p.locked||state.paused||state.voteResolved||state.phase!=='vote')return;
      p.locked=true;this.disabled=true;
      this.textContent='Ikrar tersegel';
      window.Malam?.reply?.(1,0);
      var pair=p.link.map(w=>w.name).join(' ↔ ');
      p.pairs.push(pair);
      for(var w of p.link){
        p.scores[w.id]=(p.scores[w.id]||0)+1;
      }
      list.querySelectorAll('button').forEach(b=>b.disabled=true);
      $('trust-result').textContent=pair+(p.rare?' • Tiga simpul mengencang. Siapa yang ikut memegang kain?':' • Ikatan disegel. Pastikan kesaksian mereka sebelum memilih.');
      state.inquiries.echo=3;
      $('trust-result').classList.toggle('third-knot',!!p.rare);
      renderSuspectGrid();
      window.RitualAudio?.playTap(160);
    };
  }

  function resolvePact(chosen) {
    var p=state.pacts;
    $('trust-cloth').hidden=true;
    if(!p.locked)return '';
    if(p.link.includes(chosen))return 'Ikatan putus karena satu saksi keluar. ';
    var host=p.link.find(person=>person.role==='kesurupan');
    if(host){
      var to=p.link.find(person=>person!==host);
      host.role=to.role;to.role='kesurupan';p.moves++;
      p.scores[host.id]=p.scores[to.id]=0;
      // A previous clearance no longer applies to either end of the knot.
      for(var witness of p.link){
        witness.clearedByWord=false;witness.clearedByPrayer=false;witness.disputed=false;
      }
      state.players.forEach(function(person){
        if(person.botMem){
          person.botMem.knownEvilId=null;
          person.botMem.knownCleanIds=person.botMem.knownCleanIds.filter(id=>id!==host.id&&id!==to.id);
          person.botMem.inspectedIds=person.botMem.inspectedIds.filter(id=>id!==host.id&&id!==to.id);
        }
        person.frames=null;
      });
      triggerFlash('red');
      return 'Di bawah kain ada dua denyut yang bertukar tempat. Bukti lama kedua saksi gugur. Cek peran rahasiamu lagi malam depan. ';
    }
    var wick=state.candles.indexOf(false);
    if(wick<0)return 'Kedua ujung kain masih hangat. Ketiga lilin tetap menyala. ';
    state.candles[wick]=true;state.waxHeight[wick]=.7;
    updateHUD();
    return 'Saksi saling menguatkan. Satu lilin kembali menyala. ';
  }

  function enterVotePhase() {
    state.phase = 'vote';
    state.selectedSuspectId = null;
    state.voteResolved = false;
    state.voteTimeLeft = state.nightmare ? 47 : state.hardRitual ? 65 : window.Malam?.easy ? 120 : 90;
    state.voteTimerAcc = 0;

    setActiveView('vote');
    el.viewVote.querySelector('.vote-sheet').scrollTop=0;
    el.viewVote.querySelector('.suspect-wrap').scrollTop=0;
    updateHUD();

    el.voteEyebrow.textContent = 'DISKUSI • MALAM ' + state.night + ' • ' + litCandleIndices().length + '/3 LILIN';
    el.voteTimer.textContent = pad2(Math.floor(state.voteTimeLeft/60)) + ':' + pad2(state.voteTimeLeft%60);
    el.voteTimer.classList.remove('urgent');

    var clueLines = (state.resolution && state.resolution.clues)
      ? state.resolution.clues.map(function (c) { return c.text; }).join(' ')
      : 'diskusikan siapa yang gerak-geriknya berubah sejak lilin pertama dinyalakan.';
    el.voteClueSummary.textContent = clueLines;
    traceWhispers();
    checkRegister();
    offerPact();

    el.voteResultBox.hidden = true;
    el.voteActionBar.hidden = false;
    el.voteContinueBar.hidden = true;
    el.btnConfirmVote.disabled = true;
    el.btnConfirmVote.textContent = 'KELUARKAN DARI LINGKARAN';

    if (state.soloMode) {
      el.suspectHint.textContent = 'Dengar bisikan mereka. Siapa yang bohong?';
      renderBotDiscussion();
    } else {
      el.suspectHint.textContent = 'Tatap temanmu. Sepakati satu nama atau tunggu.';
      el.botChatBox.hidden = true;
    }

    renderSuspectGrid();
    if (window.RitualAudio) window.RitualAudio.playGamelan(1, 0.34, 0);
  }

  function escapeLabel(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderBotDiscussion() {
    el.botChatBox.hidden = false;
    el.botChatList.innerHTML = '';

    var alive = alivePlayers();
    var bots = alive.filter(function (p) { return p.isBot; });
    var res = state.resolution;

    bots.forEach(function (bot) {
      var line = '';
      var act = state.nightActions[bot.id];
      var others = alive.filter(function (o) { return o.id !== bot.id; });
      var randOther = others.length ? others[Math.floor(Math.random() * others.length)] : null;

      if (bot.role === 'orang_pintar') {
        if (bot.botMem.knownEvilId) {
          var evilP = getPlayerById(bot.botMem.knownEvilId);
          if (evilP && evilP.alive) {
            line = 'tadi aku lihat bayangan api di mata ' + evilP.name + ' terbalik. percaya aku, keluarkan ' + evilP.name + ' sekarang.';
          }
        }
        if (!line && bot.botMem.knownCleanIds.length > 0) {
          var cleanId = bot.botMem.knownCleanIds[bot.botMem.knownCleanIds.length - 1];
          var cleanP = getPlayerById(cleanId);
          if (cleanP && cleanP.alive) {
            line = 'firasatku ' + cleanP.name + ' masih bersih. jangan buang suara ke sana.';
          }
        }
      } else if (bot.role === 'kesurupan') {
        if (bot.frames) {
          var target=getPlayerById(bot.frames);
          var lie=bot.place==='mat'?'Aku tak bergeser dari tikar.':'Tanganku melindungi '+CANDLE_NAMES[Number(bot.place)]+'.';
          line=lie+' '+(target.place===bot.place ? target.name+' mengaku di sana juga. Kenapa tangannya tak menyentuhku?' :
            'Yang melangkah ke tengah tadi '+target.name+'.');
        } else if (res && res.cursedPlayer && res.cursedPlayer.id !== bot.id) {
          line = 'kalian cium bau melati di sebelah ' + res.cursedPlayer.name + ' kan? dari tadi dia tidak berani menatap lilin.';
        } else if (randOther) {
          line = 'aku jaga lilin, serius. tapi tadi ada suara napas berat dari arah kursi ' + randOther.name + '.';
        }
      } else {
        if (act?.type==='catat') {
          var subject=getPlayerById(act.target);
          line=subject.disputed ? 'Ada dua bekas tangan di catatan '+subject.name+'. Aku tak percaya alibinya.' :
            'Tulisan '+subject.name+' cocok dengan kertas karbon. Periksa yang lain.';
        } else if (act?.type==='bersihkan') {
          line='Aku membersihkan '+CANDLE_NAMES[act.target]+'. Masih ada bau minyak di jariku.';
        } else if (act && act.type === 'jaga' && typeof act.target === 'number') {
          if (res && res.outcome === 'blocked' && res.targetCandle === act.target) {
            line = 'aku yang jaga ' + CANDLE_NAMES[act.target] + '. anginnya hampir mematikan api tepat di depan wajahku.';
          } else {
            line = 'aku jaga ' + CANDLE_NAMES[act.target] + ' malam ini. ' +
              (res && res.cursedPlayer && res.cursedPlayer.id !== bot.id
                ? 'bau melati di dekat ' + res.cursedPlayer.name + ' bikin ragu.'
                : 'siapa yang tadi bergeser?');
          }
        } else {
          line = 'aku tadi baca doa. cocokkan petunjuk arah kursi sebelum salah pilih.';
        }
      }

      if (!line) line = 'jangan buru-buru menuduh, nanti kita usir orang yang salah.';
      var li = document.createElement('li');
      li.innerHTML = '<b>' + escapeLabel(bot.name) + ' (#' + bot.seat + '):</b> "' + escapeLabel(line) + '"';
      el.botChatList.appendChild(li);
    });
  }

  function renderSuspectGrid() {
    el.suspectGrid.innerHTML = '';
    var pact=state.pacts;
    if(pact.locked&&!state.voteResolved){
      var atRisk=pact.link.some(w=>w.id===state.selectedSuspectId);
      el.suspectHint.textContent=atRisk?'Kalau nama itu keluar, ikrar putus dan tak ada lilin yang pulih.':'Ikrar '+pact.link.map(w=>w.name).join(' ↔ ')+'. Keduanya harus bertahan.';
    }
    state.players.forEach(function (p) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'suspect-card';
      card.setAttribute('role','radio');
      card.setAttribute('aria-checked',String(state.selectedSuspectId===p.id));
      if (!p.alive) card.classList.add('eliminated');
      if (state.selectedSuspectId === p.id) card.classList.add('selected');
      card.disabled = !p.alive || state.voteResolved;

      var statusText = !p.alive
        ? 'dikeluarkan (' + roleLabel(p.role).toLowerCase() + ')'
        : (p.isBot ? 'di lingkaran' : (state.soloMode ? 'kamu' : 'masih di lingkaran'));

      if (p.alive && p.clearedByWord) {
        statusText = 'bersih • kata cocok';
        card.classList.add('cleared');
      } else if (p.alive && p.clearedByPrayer) {
        statusText = 'bersih • bukti doa';
        card.classList.add('cleared');
      }
      if (p.alive && p.disputed) statusText += ' • alibi janggal';
      if(!state.voteResolved&&pact.locked&&pact.link.includes(p)){
        card.classList.add('knotted');
        statusText+=' • terikat #'+pact.link.find(w=>w!==p).seat;
      }
      var cursedBadge = (p.alive && p.cursedNight === state.night)
        ? '<span class="suspect-tag-cursed">bau melati</span>'
        : '';

      card.innerHTML =
        '<div class="suspect-top">' +
          '<span class="suspect-name">' + escapeLabel(p.name) + '</span>' +
          '<span class="suspect-seat">#' + p.seat + '</span>' +
        '</div>' +
        '<span class="suspect-meta">' + statusText + '</span>' +
        cursedBadge;

      card.addEventListener('click', function (e) {
        if (!p.alive || state.voteResolved) return;
        state.selectedSuspectId = p.id;
        if (window.RitualAudio) window.RitualAudio.playTap(220);
        el.btnConfirmVote.disabled = false;
        el.btnConfirmVote.textContent = 'KELUARKAN ' + p.name.toUpperCase();
        renderSuspectGrid();
        if (!e.detail) el.suspectGrid.querySelector('[aria-checked="true"]')?.focus();
      });
      el.suspectGrid.appendChild(card);
    });
    const available=Array.from(el.suspectGrid.querySelectorAll('button:enabled'));
    const entry=available.find(b=>b.classList.contains('selected'))||available[0];
    for(const b of available)b.tabIndex=b===entry?0:-1;
  }

  function resolveVote(isSkip) {
    if (state.voteResolved || state.cellar) return;
    if(state.visitor.sari===undefined) {
      state.visitor.sari=false;
      window.Malam?.fate?.(false);
    }
    state.voteResolved = true;
    if(state.visitor.active){state.visitor.active=false;state.visitor.admitted++;state.visitor.stolen=state.visitor.name;}
    $('stranger').hidden=true;
    $('whisper-case').hidden = true;

    var chosenPlayer = null;
    var tallyNote = '';

    if (state.soloMode) {
      var counts = {};
      if (!isSkip && state.selectedSuspectId) {
        counts[state.selectedSuspectId] = (counts[state.selectedSuspectId] || 0) + 1.5;
      }
      var alive = alivePlayers();
      var res = state.resolution;
      // A human impostor can steer suspicion toward one neighbor with their forgery.
      var human = state.players[0];
      var forgedPair = human.role === 'kesurupan' && state.seams.find(function (s) {
        return testimony(s.from).said !== testimony(s.to).heard;
      });
      alive.forEach(function (bot) {
        if (!bot.isBot) return;
        var others = alive.filter(function (o) { return o.id !== bot.id; });
        if (bot.role !== 'kesurupan') {
          others = others.filter(function (o) {
            return !o.clearedByWord && !o.clearedByPrayer && bot.botMem.knownCleanIds.indexOf(o.id) === -1;
          });
        }
        if (forgedPair && Math.random() < .65) {
          var accused = others.filter(function (p) { return p === forgedPair.from || p === forgedPair.to; });
          if (accused.length) others = accused;
        }
        if (!others.length) return;
        var pickId = null;
        var disputed = others.find(function (p) {return p.disputed;});

        if (bot.role === 'orang_pintar' && bot.botMem.knownEvilId) {
          var kp = getPlayerById(bot.botMem.knownEvilId);
          if (kp && kp.alive) pickId = kp.id;
        } else if (bot.role === 'kesurupan') {
          if (bot.frames && getPlayerById(bot.frames)?.alive) {
            pickId=bot.frames;
          } else if (res && res.cursedPlayer && res.cursedPlayer.alive && res.cursedPlayer.id !== bot.id) {
            pickId = res.cursedPlayer.id;
          } else {
            pickId = others[Math.floor(Math.random() * others.length)].id;
          }
        } else if (disputed && Math.random() < (state.inquiries.suspects[disputed.id] ? .88 : .64)) {
          pickId = disputed.id;
        } else {
          if (!isSkip && state.selectedSuspectId && others.some(function (o) { return o.id === state.selectedSuspectId; }) && Math.random() < 0.45) {
            pickId = state.selectedSuspectId;
          } else if (res && res.cursedPlayer && res.cursedPlayer.alive && others.indexOf(res.cursedPlayer) !== -1 && Math.random() < 0.55) {
            pickId = res.cursedPlayer.id;
          } else {
            pickId = others[Math.floor(Math.random() * others.length)].id;
          }
        }
        if(pickId && state.pacts.locked && bot.role!=='kesurupan' &&
          state.pacts.link.some(w=>w.id===pickId) && !getPlayerById(pickId).disputed){
          var outsider=others.find(w=>!state.pacts.link.includes(w));
          if(outsider && Math.random()<.55)pickId=outsider.id;
        }
        if (pickId) counts[pickId] = (counts[pickId] || 0) + 1;
      });

      var topId = null;
      var topScore = 0;
      Object.keys(counts).forEach(function (pid) {
        if (counts[pid] > topScore) {
          topScore = counts[pid];
          topId = pid;
        }
      });

      var tied = Object.keys(counts).filter(function (id) { return counts[id] === topScore; }).length > 1;
      if (!tied && (!isSkip || topScore >= 2)) {
        chosenPlayer = topId ? getPlayerById(topId) : null;
      }
      tallyNote = chosenPlayer
        ? ('suara lingkaran jatuh pada ' + chosenPlayer.name + '. ')
        : 'suara lingkaran terpecah — tidak ada yang dikeluarkan. ';
    } else {
      if (!isSkip && state.selectedSuspectId) {
        chosenPlayer = getPlayerById(state.selectedSuspectId);
      }
    }

    tallyNote+=resolvePact(chosenPlayer);
    el.voteActionBar.hidden = true;
    el.viewVote.querySelector('.vote-sheet').scrollTop=0;
    renderSuspectGrid();

    if (!chosenPlayer) {
      el.voteResultBox.className = 'vote-result-box';
      el.voteResultBox.hidden = false;
      el.voteResultBox.textContent =
        tallyNote + 'kalian menahan diri malam ini. tidak ada yang dikeluarkan, namun hawa dingin kian dekat.';
      if (window.RitualAudio) window.RitualAudio.playFalseCue('creak');

      if (state.night >= 4) {
        scheduleRun(function () {
          triggerPossessedOutlastEnding('fajar hampir tiba, tapi yang kesurupan masih duduk tenang di depan matamu.');
        }, 1700);
      } else {
        el.voteContinueBar.hidden = false;
      }
      return;
    }

    chosenPlayer.alive = false;
    var wasEvil = chosenPlayer.role === 'kesurupan';
    renderSuspectGrid();

    el.voteResultBox.hidden = false;
    if (wasEvil) {
      el.voteResultBox.className = 'vote-result-box res-evil';
      el.voteResultBox.textContent =
        tallyNote + chosenPlayer.name + ' adalah yang kesurupan. begitu ia melangkah keluar garis kapur, asap hitam pecah dari pundaknya.';
      triggerFlash('gold');
      state.dawnFactor = 0.65;
      if (window.RitualAudio) {
        window.RitualAudio.playVictoryChord();
        window.RitualAudio.vibrate([45, 40, 85], false);
      }

      var humanWasEvil = state.soloMode && state.players[0].id === chosenPlayer.id;
      var litLeft = litCandleIndices().length;
      scheduleRun(function () {
        if (humanWasEvil) {
          endGame(false, 'lingkaran_runtuh',
            '04:15 WIB — TERBONGKAR',
            'KEDOKMU TERBUKA',
            'lingkaran membaca gelagatmu sebelum lilin terakhir padam. garis kapur menutup di depanmu.'
          );
        } else if (state.visitor.sari===false) {
          endGame(true, 'subuh_redup', '04:30 WIB — SISA BARA', 'SUARA DI BAWAH LANTAI',
            chosenPlayer.name+' terusir. Ketika kalian menggulung tikar, dari sela papan muncul sehelai rambut yang tak ada ujungnya.');
        } else if (litLeft === 3) {
          endGame(true, 'subuh_bersih',
            '04:30 WIB — SUBUH BERSIH',
            'SUBUH TANPA KORBAN',
            chosenPlayer.name + ' terusir dari lingkaran. ketiga lilin tetap menyala sampai azan subuh terdengar dari jauh.'
          );
        } else {
          endGame(true, 'subuh_redup',
            '04:30 WIB — SISA BARA',
            'FAJAR DI SISA BARA',
            chosenPlayer.name + ' berhasil dikeluarkan. hanya tersisa ' + litLeft + ' lilin yang masih hangat, tapi kalian selamat sampai pagi.'
          );
        }
      }, 1850);
      return;
    }

    el.voteResultBox.className = 'vote-result-box res-innocent';
    el.voteResultBox.textContent =
      tallyNote + chosenPlayer.name + ' bukan yang kesurupan. ia hanya ' +
      roleLabel(chosenPlayer.role).toLowerCase() + '. kalian baru saja mengeluarkan teman sendiri ke dalam gelap.';
    triggerFlash('red');
    if (window.RitualAudio) {
      window.RitualAudio.playGroan(0, 0.8);
      window.RitualAudio.vibrate([85, 45, 115], true);
    }

    if (state.soloMode && state.players[0].id === chosenPlayer.id) {
      scheduleRun(function () {
        triggerPossessedOutlastEnding('teman-temanmu salah menuduh dan mengeluarkanmu dari lingkaran. pintu kayu menutup di belakangmu.');
      }, 1750);
      return;
    }

    var remaining = alivePlayers();
    var collapseLimit = state.playerCount === 2 ? 1 : 2;
    if (remaining.length <= collapseLimit) {
      var humanEvilWin = state.soloMode && state.players[0].role === 'kesurupan' && state.players[0].alive;
      scheduleRun(function () {
        if (humanEvilWin) {
          endGame(true, 'inang_menang',
            '03:45 WIB — INANG BERKUASA',
            'LINGKARAN RUNTUH',
            'tidak ada lagi yang sanggup menghentikanmu. kau meniup lilin terakhir perlahan.'
          );
        } else {
          var evilP = getPossessedPlayer();
          triggerPossessedOutlastEnding(
            'lingkaran tak lagi utuh. ' + (evilP ? evilP.name : 'yang kesurupan') +
            ' tersenyum tipis lalu meniup lilin terakhir di depan matamu.'
          );
        }
      }, 1750);
      return;
    }

    if (state.night >= 4) {
      scheduleRun(function () { triggerPossessedOutlastEnding('malam terakhir habis. kalian mengusir orang yang salah.'); }, 1750);
      return;
    }
    el.voteContinueBar.hidden = false;
  }

  function triggerPossessedOutlastEnding(reasonText) {
    if (state.soloMode && state.players[0].role === 'kesurupan' && state.players[0].alive) {
      endGame(true, 'inang_menang', '04:30 WIB • INANG BERKUASA', 'MEREKA PERCAYA PADAMU',
        'azan pertama terdengar. mereka memutus garis kapur dan membiarkanmu pulang. di tiap rumah, kau menyalakan satu lilin lagi.');
      return;
    }
    triggerArtisanalScare('old_woman', function () {
      endGame(false, 'lingkaran_runtuh',
        '03:33 WIB — LINGKARAN RUNTUH',
        'LINGKARAN DIRAMPAS',
        reasonText
      );
    });
  }

  // --------------------------------------------------------------------------
  // END SCREENS (VICTORY / GAME OVER)
  // --------------------------------------------------------------------------
  function buildRolesHTML() {
    return state.players.map(function (p) {
      var isEvil = p.role === 'kesurupan';
      return '<div class="end-role-row ' + (isEvil ? 'is-evil' : '') + '">' +
        '<span>#' + p.seat + ' ' + escapeLabel(p.name) + (p.alive ? '' : ' (keluar)') + '</span>' +
        '<span>' + roleLabel(p.role) + '</span>' +
      '</div>';
    }).join('');
  }

  function buildEndingsHTML() {
    return ENDINGS_META.map(function (m) {
      var got = saveData.endings.indexOf(m.id) !== -1;
      return '<span class="ending-chip ' + (got ? 'got' : '') + '">' + m.label + '</span>';
    }).join('');
  }

  function getGameOverTip(endingId, title) {
    if(state.duel)return 'Ganjil berarti lawan memilih bekas kuku. Genap berarti sebaliknya. Simpan benang untuk membalas tarikan lawan.';
    if (endingId === 'api_padam') {
      return 'catatan: bagi penjagaan lilin yang tersisa dan tahan tombol api saat angin dingin lewat agar asap kemenyan menyingkap arah kursi sosok.';
    }
    if (title === 'KEDOKMU TERBUKA') {
      return 'catatan: sesekali pilih goda pemain untuk menyebar bau melati di kursi lain agar lingkaran tidak mengarah padamu.';
    }
    return 'catatan: padukan terawang orang pintar, petunjuk doa kursi ganjil/genap, dan arah asap kemenyan sebelum mengeluarkan teman.';
  }

  function endGame(isVictory, endingId, kicker, title, desc) {
    window.Malam?.end();
    if(state.pacts.moves)desc+=' Kain ikrar menyimpan '+state.pacts.moves+' bekas telapak tangan yang berpindah tubuh.';
    else if(state.pacts.pairs.length)desc+=' Dua nama masih bersulam di kain ikrar. '+state.pacts.pairs.at(-1)+'.';
    if (state.oilCleared) desc += ' Pagi itu, sumbu yang kalian bersihkan tumbuh sepanjang rambut manusia.';
    if(state.visitor.sari===true)desc+=isVictory
      ? ' Dua ketukan dari dapur. Sari lari memeluk ibunya sebelum nasi sempat dituang.'
      : ' Sari sudah di luar. Dari dapur, suara ibunya membujuknya masuk lagi. Kali ini Sari tak menjawab.';
    if(state.visitor.sari===false)desc+=state.visitor.admitted
      ? ' Orang asing itu makan di kursi Sari. Di bawahnya Sari mengetuk dua kali, pelan sekali.'
      : ' Setiap nasi matang, Ibu mengetuk lantai dua kali. Di sela papan muncul butir nasi yang masih hangat.';
    if(state.visitor.admitted) desc+=' Di foto pagi itu, seorang asing duduk di pangkuan '+state.visitor.stolen+'.';
    else if(state.visitor.sealed) desc+=' Kami bakar daftar tamu. Hanya tanda tangan yang dicoret itu yang tidak hangus.';
    if (state.inquiries.count && state.inquiries.last) desc+=' Kertas di bawah tikar mengulang nama '+getPlayerById(state.inquiries.last).name+' sampai ke pinggir halaman.';
    if (state.exposed) desc += ' Tinta di buku alibi belum kering. Nama yang dicoret semalam muncul lagi.';
    clearAllRunTimers();
    resetHoldInputs();
    state.phase = 'ended';
    el.modalHelp.hidden = true;
    setActiveView('none');
    updateHUD();

    if (isVictory) {
      saveData.wins += 1;
      state.dawnFactor = 1.0;
    } else {
      saveData.deaths += 1;
      state.dawnFactor = 0;
    }
    if(isVictory && endingId==='duel_bayang')saveData.duelDark=true;
    unlockEnding(endingId);
    persistSave();
    // Only the public outcome leaves the table. Never transmit a seat or role.
    if (!state.soloMode) window.WarungIndieSDK?.achieve?.('ll-first-match');
    if (isVictory && (endingId === 'subuh_bersih' || endingId === 'subuh_redup')) window.WarungIndieSDK?.achieve?.('ll-unmask');
    if (isVictory && (endingId === 'inang_menang' || endingId==='duel_bayang')) window.WarungIndieSDK?.achieve?.('ll-dark-win');

    var rolesHtml = buildRolesHTML();
    var endingsHtml = buildEndingsHTML();
    var statsText = 'bisikan terungkap ' + state.repaired + ' • salah jejak ' + state.fractures + ' • lilin tersisa: ' + litCandleIndices().length + '/3 • malam ke-' + state.night +
      ' • menang ' + saveData.wins + 'x • akhir ' + saveData.endings.length + '/' + ENDINGS_META.length;
    if(state.duel) statsText='Api terjaga '+state.duel.steady+'/'+state.night+' malam · '+
      saveData.endings.length+'/'+ENDINGS_META.length+' akhir terbuka';

    if (isVictory) {
      el.victoryKicker.textContent = kicker;
      el.victoryTitle.textContent = title;
      el.victoryDesc.textContent = desc;
      el.victoryRoles.innerHTML = rolesHtml;
      el.victoryEndings.innerHTML = endingsHtml;
      el.victoryStats.textContent = statsText;
      el.screenVictory.hidden = false;
    } else {
      el.gameoverKicker.textContent = kicker;
      el.gameoverTitle.textContent = title;
      el.gameoverDesc.textContent = desc;
      if (el.gameoverTip) el.gameoverTip.textContent = getGameOverTip(endingId, title);
      el.gameoverRoles.innerHTML = rolesHtml;
      el.gameoverEndings.innerHTML = endingsHtml;
      el.gameoverStats.textContent = statsText;
      el.screenGameover.hidden = false;
    }
  }

  function returnToSetup() {
    window.Malam?.end();
    clearAllTransient();
    state.paused = false;
    if (window.RitualAudio && window.RitualAudio.setPaused) {
      window.RitualAudio.setPaused(false);
    }
    state.phase = 'setup';
    state.duel = null;
    state.dawnFactor = 0;
    state.draftActive = false;
    state.draftIntensity = 0;
    state.candles = [true, true, true];
    state.waxHeight = [1.0, 1.0, 1.0];
    state.players = [];
    state.passQueue = [];
    state.nightActions = {};
    state.resolution = null;
    state.selectedSuspectId = null;
    state.voteResolved = false;
    state.smokeParticles = [];
    state.incenseParticles = [];
    el.modalHelp.hidden = true;
    el.screenVictory.hidden = true;
    el.screenGameover.hidden = true;
    el.screenStart.hidden = false;
    setActiveView('none');
    updateClockAndMemoryFlavor();
    renderSetupInputs();
    updateHUD();
  }

  // --------------------------------------------------------------------------
  // MAIN ANIMATION LOOP (dt <= 0.05 clamp, 60 FPS)
  // --------------------------------------------------------------------------
  function mainLoop(now) {
    if (window.Malam?.frame && !window.Malam.frame(now)) { requestAnimationFrame(mainLoop); return; }
    if (!state.lastFrameTs) state.lastFrameTs = now;
    var rawDt = (now - state.lastFrameTs) * 0.001;
    state.lastFrameTs = now;
    if (state.paused) {
      requestAnimationFrame(mainLoop);
      return;
    }
    var dt = Math.min(Math.max(rawDt, 0), 0.05);
    state.totalTime += dt;
    if (state.inquiries) state.inquiries.echo=Math.max(0,state.inquiries.echo-dt);

    // Sample optional mic sensor
    var micSpiked = false;
    if (micSensor && micSensor.isEnabled()) {
      var ms = micSensor.sample(dt);
      micSpiked = ms.spiked;
      el.micDot.classList.toggle('hot', ms.spiked || ms.level > 0.45);
    }

    // Peripheral hallucination scheduler during setup/pass/vote
    if (state.phase === 'pass' || state.phase === 'setup') {
      state.peripheralTimer -= dt;
      if (state.peripheralTimer <= 0) {
        state.peripheralVis = 1.0;
        state.peripheralSide = Math.random() < 0.5 ? -1 : 1;
        state.peripheralKind = Math.random() < 0.5 ? 'shadow' : 'kuntilanak';
        state.peripheralTimer = 7.5 + Math.random() * 6.0;
        if (state.phase === 'pass' && window.RitualAudio && Math.random() < 0.5) {
          window.RitualAudio.playFalseCue('creak');
        }
      }
      if (state.peripheralVis > 0) {
        state.peripheralVis = Math.max(0, state.peripheralVis - dt * 1.4);
      }
    } else {
      state.peripheralVis = 0;
    }

    // Phase 2 Night Resolution timeline + interactive cold draft
    if (state.phase === 'night') {
      state.nightAnimTime += dt;
      if (state.nightStage === 0 && state.nightAnimTime >= 1.1) {
        state.nightStage = 1;
        beginNightDraft();
      }

      if (state.draftActive) {
        state.draftIntensity = clamp(state.draftIntensity + dt * 1.4, 0, 1);

        // Build resistance smoothly, then let the hand spring back on release.
        markLeaf(dt);
        var warded=state.chalkLeft>0||leafFastened;
        if(state.chalkLeft>0)state.chalkLeft=Math.max(0,state.chalkLeft-dt);
        state.wardPressure += ((state.flameShieldHeld||warded?1:0)-state.wardPressure)*
          (1-Math.exp(-dt*(state.flameShieldHeld?9:5)));
        // Drain flame stability during cold draft unless held steady
        var drain = 0.24;
        if (micSpiked) {
          drain += 0.35;
          // Noise also slows recovery while shielding.
        }
        var tiltWarning=false;
        if (gyroSensor && gyroSensor.isEnabled()) {
          if (Math.abs(gyroSensor.getNormX()) > 0.48 || Math.abs(gyroSensor.getNormY()) > 0.48) {
            drain += 0.14;
            tiltWarning=true;
          }
        }

        if (state.flameShieldHeld) {
          state.flameStability = clamp(state.flameStability + (0.34 - (micSpiked ? 0.22 : 0)) * dt, 0, 1);
        } else if (!warded) {
          state.flameStability = clamp(state.flameStability - drain * (state.nightmare ? 1.6 : state.hardRitual ? 1.25 : window.Malam?.easy ? .65 : 1) * dt, 0, 1);
        }

        showDraftCue(micSpiked,tiltWarning);
        if (state.flameStability < 0.32) {
          el.draftEdge.classList.add('blood');
        } else {
          el.draftEdge.classList.remove('blood');
        }
      } else {
        state.draftIntensity = Math.max(0, state.draftIntensity - dt * 1.8);
      }

      if (state.nightStage === 1 && state.nightAnimTime >= 3.6) {
        state.nightStage = 2;
        triggerNightClimax();
      }
      if (state.nightStage === 2 && state.nightAnimTime >= 4.9) {
        state.nightStage = 3;
        finishNightAnimation();
      }
    }

    // Phase 3 Discussion countdown timer
    if(state.phase==='vote' && state.cellar && !state.paused && el.modalHelp.hidden) drawCellar(dt);
    if (state.phase === 'vote' && !state.cellar && !state.voteResolved && el.modalHelp.hidden) {
      if (state.voteTimeLeft > 0) {
        state.voteTimerAcc += dt;
        if (state.voteTimerAcc >= 1) {
          state.voteTimerAcc -= 1;
          state.voteTimeLeft -= 1;
          var mins = Math.floor(state.voteTimeLeft / 60);
          var secs = state.voteTimeLeft % 60;
          el.voteTimer.textContent = pad2(mins) + ':' + pad2(secs);
          if (state.voteTimeLeft <= 15) {
            el.voteTimer.classList.add('urgent');
            if (window.RitualAudio && state.voteTimeLeft > 0 && state.voteTimeLeft % 5 === 0) {
              window.RitualAudio.playTap(320);
            }
          }
          if (state.voteTimeLeft === 0) {
            el.voteTimer.textContent = '00:00';
            showToast('waktu diskusi habis. segera tentukan siapa yang dikeluarkan.', 3800);
            if (window.RitualAudio) window.RitualAudio.playKnock(-0.8, 2);
          }
        }
      }
    }

    // Render full-bleed live pixelated candle circle EVERY frame
    if(state.phase==='vote' && !state.paused) animateRegister(dt);
    renderLiveStage(dt);

    requestAnimationFrame(mainLoop);
  }

  // --------------------------------------------------------------------------
  // META-HORROR: VISIBILITY CHANGE
  // --------------------------------------------------------------------------
  function setupMetaHorror() {
    document.addEventListener('visibilitychange', function () {
      if (state.phase !== 'setup' && state.phase !== 'ended') syncPause();
      if (document.hidden) {
        if (state.phase !== 'setup' && state.phase !== 'ended') {
          state.tabLeftCount += 1;
          document.title = litCandleIndices().length <= 1
            ? 'lilin terakhir hampir padam...'
            : 'jangan tinggalkan lingkaran...';
        } else {
          document.title = 'seseorang menunggu di tikar...';
        }
      } else {
        document.title = BASE_TITLE;
        if (state.phase !== 'setup' && state.phase !== 'ended') {
          showToast(
            state.tabLeftCount > 1
              ? 'kau berpaling lagi. jumlah bayangan di belakang tikar bertambah satu.'
              : 'jangan keluar dari layar. sesuatu sempat mendekati lilin barusan.',
            4000
          );
          if (window.RitualAudio) window.RitualAudio.playWhisper(-0.85, 0, 0.72, 0.7);
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // EVENT WIRING & BOOTSTRAP
  // --------------------------------------------------------------------------
  function bindEvents() {
    var countBtns = document.querySelectorAll('.count-btn');
    for (var i = 0; i < countBtns.length; i++) {
      countBtns[i].addEventListener('click', function (ev) {
        state.playerCount = Number(ev.currentTarget.dataset.count) || 4;
        if (window.RitualAudio) window.RitualAudio.playTap(250);
        renderSetupInputs();
      });
    }

    el.btnSoloBot.addEventListener('click', function () {
      state.soloMode = !state.soloMode;
      if (window.RitualAudio) window.RitualAudio.playTap(state.soloMode ? 300 : 210);
      renderSetupInputs();
    });

    el.btnMicToggle.addEventListener('click', toggleMic);
    el.btnGyroToggle.addEventListener('click', toggleGyro);
    el.btnStart.addEventListener('click', startNewGame);

    // Hold-to-unseal button with setPointerCapture + lostpointercapture
    el.btnRevealRole.addEventListener('pointerdown', startHoldReveal);
    el.btnRevealRole.addEventListener('pointerup', cancelHoldReveal);
    el.btnRevealRole.addEventListener('pointercancel', cancelHoldReveal);
    el.btnRevealRole.addEventListener('lostpointercapture', cancelHoldReveal);
    el.btnRevealRole.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    // Hold-to-shield candle flame button with setPointerCapture + lostpointercapture
    function flameInput(ev) {
      return ev.pointerId !== undefined ? ev.pointerId : ev.code || ev.key;
    }
    function beginFlameHold(ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      if (state.paused || !state.draftActive || state.flameShieldHeld) return;
      flameOwner = flameInput(ev);
      leafStart=ev.clientX??0;leafKey='';leafSide=0;
      try {
        if (ev && ev.pointerId !== undefined && el.btnHoldFlame.setPointerCapture) {
          el.btnHoldFlame.setPointerCapture(ev.pointerId);
        }
      } catch (e) {}
      state.flameShieldHeld = true;
      el.btnHoldFlame.classList.add('held');
      if (window.RitualAudio) window.RitualAudio.startHoldHum();
    }
    function releaseFlameHold(ev) {
      if (!state.flameShieldHeld) return;
      if (flameInput(ev) !== flameOwner) return;
      state.flameShieldHeld = false;
      // Only a public, deliberate release can spend chalk. Never use
      // role/action information, pointer cancellation or a lost capture.
      slipLeaf();
      if (!leafFastened && state.draftActive && state.phase==='night' && state.nightAnimTime<3.5 &&
          (ev.type==='keyup' || ev.type==='pointerup') && window.Malam?.carry==='potongan kapur' && window.Malam.useCarry()) {
        state.chalkLeft=Math.min(1.15,3.6-state.nightAnimTime);
        window.RitualAudio?.playTap?.(420);
        showDraftCue(false,false);
      }
      flameOwner = null;
      el.btnHoldFlame.classList.remove('held');
      if (window.RitualAudio) window.RitualAudio.stopHoldHum();
    }
    el.btnHoldFlame.addEventListener('pointerdown', beginFlameHold);
    window.addEventListener('pointermove',function(ev){
      if(!state.draftActive||!state.flameShieldHeld||ev.pointerId!==flameOwner||state.paused||leafFastened)return;
      const delta=ev.clientX-leafStart;
      leafSide=Math.abs(delta)<18?0:Math.sign(delta);
    });
    // Capture also covers engines where the button cannot capture a finger.
    window.addEventListener('pointerup', releaseFlameHold, true);
    window.addEventListener('pointercancel', releaseFlameHold, true);
    window.addEventListener('blur', function () {
      if (state.flameShieldHeld) resetHoldInputs();
    });
    el.btnHoldFlame.addEventListener('lostpointercapture', releaseFlameHold);
    el.btnHoldFlame.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.btnHoldFlame.addEventListener('blur', function () {
      if(state.flameShieldHeld&&typeof flameOwner==='string')resetHoldInputs();
    });

    // Keyboard parity for hold controls & modal escape
    window.addEventListener('keydown', function (ev) {
      if (ev.repeat) return;
      if (ev.key === 'Escape' && !el.modalHelp.hidden) {
        closeHelp();
        return;
      }
      if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA')) return;
      if(!state.paused&&state.draftActive&&state.flameShieldHeld&&typeof flameOwner==='string'&&
         !ev.altKey&&!ev.ctrlKey&&!ev.metaKey&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(ev.code)){
        ev.preventDefault();
        leafKey=ev.code;leafSide=ev.code==='KeyA'||ev.code==='ArrowLeft'?-1:1;
        return;
      }
      if (ev.code === 'Space' || ev.key === 'Enter') {
        if (state.phase === 'pass' && !el.passShield.hidden && el.modalHelp.hidden) {
          startHoldReveal(ev);
        } else if (state.phase === 'night' && state.draftActive && el.modalHelp.hidden) {
          beginFlameHold(ev);
        }
      }
    });
    window.addEventListener('keyup', function (ev) {
      if(leafKey&&ev.code===leafKey){leafSide=0;leafKey='';}
      if (ev.code === 'Space' || ev.key === 'Enter') {
        if (holdState.active) cancelHoldReveal();
        if (state.flameShieldHeld) releaseFlameHold(ev);
      }
    });

    $('burn-knot').addEventListener('click', function(){
      var d=state.duel;
      if(!d || !d.lostBeats || d.spent[0] || state.phase!=='pass' || state.paused || el.passSecret.hidden)return;
      d.pulling=false;
      d.spent[0]=true;
      d.lostBeats=false;
      window.RitualAudio?.playMatchStrike();
      knotLabel();
      duelClue(state.players[0]);
    });
    $('red-knot').addEventListener('click', function(){
      if (!state.duel || state.phase!=='pass' || state.paused || el.passSecret.hidden ||
        state.duel.spent[state.passIndex])return;
      state.duel.pulling=!state.duel.pulling;
      knotLabel();
      window.RitualAudio?.playTap(210);
    });
    el.btnPassNext.addEventListener('click', onPassNext);

    el.btnToDiscuss.addEventListener('click', function () {
      if(state.phase!=='night' || state.paused || el.btnToDiscuss.hidden)return;
      if (window.RitualAudio) window.RitualAudio.playTap(245);
      if (state.duel) { nextDuelNight(); return; }
      enterVotePhase();
    });

    el.suspectGrid.addEventListener('keydown', function (e) {
      if(state.phase!=='vote'||state.voteResolved||state.paused||!el.modalHelp.hidden||
        e.altKey||e.ctrlKey||e.metaKey)return;
      const direction={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
      if(!direction)return;
      const cards=Array.from(el.suspectGrid.querySelectorAll('button:enabled'));
      const i=cards.indexOf(e.target);
      if(i<0)return;
      e.preventDefault();
      cards[(i+direction+cards.length)%cards.length].click();
    });
    el.btnConfirmVote.addEventListener('click', function () {
      if (!state.selectedSuspectId) return;
      resolveVote(false);
    });
    el.btnSkipVote.addEventListener('click', function () {
      resolveVote(true);
    });
    el.btnNextNight.addEventListener('click', function () {
      state.night += 1;
      if (window.RitualAudio) window.RitualAudio.playGamelan(0, 0.38, 0);
      beginPassPhase();
    });

    el.btnHelp.addEventListener('click', function () {
      if (window.RitualAudio) window.RitualAudio.playTap(265);
      el.modalHelp.hidden = false;
      syncPause();
    });
    el.btnCloseHelp.addEventListener('click', closeHelp);
    el.btnResumeHelp.addEventListener('click', closeHelp);
    el.btnBackSetup.addEventListener('click', returnToSetup);

    el.btnMute.addEventListener('click', function () {
      saveData.muted = !saveData.muted;
      persistSave();
      syncMuteUI();
      if (!saveData.muted && window.RitualAudio) {
        window.RitualAudio.ensure();
        window.RitualAudio.playTap(290);
      }
    });

    el.btnReplayWin.addEventListener('click', startNewGame);
    el.btnReplayOver.addEventListener('click', startNewGame);
    if (el.btnSetupWin) el.btnSetupWin.addEventListener('click', returnToSetup);
    if (el.btnSetupOver) el.btnSetupOver.addEventListener('click', returnToSetup);

    if (window.WarungIndieSDK && window.WarungIndieSDK.onParentCommand) {
      window.WarungIndieSDK.onParentCommand('mute', function (muted) {
        saveData.muted = !!muted;
        persistSave();
        syncMuteUI();
      });
      window.WarungIndieSDK.onParentCommand('pause', function (paused) {
        if (parentPause === paused) return;
        parentPause = paused;
        syncPause();
      });
    }
  }

  function init() {
    // Public outcomes only. Neither the seat nor any secret role selects a voice.
    window.Malam?.dialogueWhen?.(()=>!state.paused && el.modalHelp.hidden &&
      ((state.phase==='night' && state.nightStage>=2 && !state.draftActive &&
        state.candles.some(Boolean)) ||
       (state.phase==='vote' && !state.voteResolved && !state.cellar &&
        !state.visitor.active && state.voteTimeLeft>15)));
    window.Malam?.incident?.(function(event) {
      if (!state.inquiries || state.phase==='setup' || state.phase==='ended') return;
      if(event.rare && state.pacts)state.pacts.rare=true;
      state.inquiries.echo=event.rare ? 5:2.5;
      state.peripheralSide=event.index%2?1:-1;
      state.peripheralVis=.55+(window.Malam.pressure||0)*.38;
      state.peripheralKind=event.index%3?'shadow':'old_woman';
    });
    loadSave();
    syncMuteUI();
    initCanvasAssets();

    if (window.HorrorMic && window.HorrorMic.create) {
      micSensor = window.HorrorMic.create();
    }
    if (window.HorrorGyro && window.HorrorGyro.create) {
      gyroSensor = window.HorrorGyro.create({ maxDeg: 32 });
    }

    if (window.HorrorShare && window.HorrorShare.attachAuto) {
      window.HorrorShare.attachAuto({
        title: 'LINGKARAN LILIN (2–6 PEMAIN)',
        code: 'ARSIP #13',
        ghostKind: 'kuntilanak',
        storageKey: STORAGE_KEY
      });
    }

    // Minimal diagnostic handle for headless QA verification
    window.__G13_QA = {
      getState: function () {
        return {
          phase: state.phase,
          night: state.night,
          litCandles: litCandleIndices().length,
          draftActive: state.draftActive,
          flameStability: state.flameStability,
          playerCount: state.players.length,
          soloMode: state.soloMode,
          paused: state.paused,
          pendingTimers: runTimers.length
        };
      }
    };

    updateClockAndMemoryFlavor();
    renderSetupInputs();
    updateHUD();
    bindEvents();
    setupMetaHorror();

    requestAnimationFrame(mainLoop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
