/* ============================================================================
   game.js — LINGKARAN LILIN (2–6 PEMAIN, 1 HP PASS-AND-PLAY) — Game 13
   Pure Vanilla JS • Mobile-First Portrait 9:16 • Works online & offline
   ============================================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'lingkaran_lilin_v1';
  var DEFAULT_NAMES = ['Raka', 'Sari', 'Dimas', 'Nadia', 'Bima', 'Tari'];
  var CANDLE_NAMES = ['Lilin Utara (#1)', 'Lilin Timur (#2)', 'Lilin Selatan (#3)'];
  var NIGHT_CLOCKS = ['02:00 WIB', '02:45 WIB', '03:30 WIB', '04:10 WIB', '04:30 SUBUH'];
  var HOLD_DURATION_MS = 450;
  var BASE_TITLE = 'Lingkaran Lilin (2–6 Pemain) — Antologi Malam 02:00';

  // --------------------------------------------------------------------------
  // PERSISTENCE (localStorage: lingkaran_lilin_v1)
  // --------------------------------------------------------------------------
  var saveData = { wins: 0, deaths: 0, gamesPlayed: 0, muted: false };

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
        }
      }
    } catch (e) {}
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (e) {}
  }

  // --------------------------------------------------------------------------
  // DOM REFERENCES
  // --------------------------------------------------------------------------
  var $ = function (id) { return document.getElementById(id); };

  var el = {
    hudNight: $('hud-night'),
    hudPhase: $('hud-phase'),
    hudCandles: $('hud-candles'),
    hudCandlesText: $('hud-candles-text'),
    btnHelp: $('btn-help'),
    btnMute: $('btn-mute'),
    iconSoundOn: $('icon-sound-on'),
    iconSoundOff: $('icon-sound-off'),
    whisperToast: $('whisper-toast'),
    flashOverlay: $('flash-overlay'),

    // Start / Setup
    screenStart: $('screen-start'),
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
    secretRoleTitle: $('secret-role-title'),
    secretRoleDesc: $('secret-role-desc'),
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

    // Phase 2: Night Canvas
    viewNight: $('view-night'),
    circleCanvas: $('circle-canvas'),
    nightEventBanner: $('night-event-banner'),
    nightClockTag: $('night-clock-tag'),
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

    // Help Modal
    modalHelp: $('modal-help'),
    btnCloseHelp: $('btn-close-help'),
    btnResumeHelp: $('btn-resume-help'),
    btnBackSetup: $('btn-back-setup'),

    // End Screens
    screenVictory: $('screen-victory'),
    victoryTitle: $('victory-title'),
    victoryDesc: $('victory-desc'),
    victoryRoles: $('victory-roles'),
    victoryStats: $('victory-stats'),
    btnReplayWin: $('btn-replay-win'),

    screenGameover: $('screen-gameover'),
    gameoverTitle: $('gameover-title'),
    gameoverDesc: $('gameover-desc'),
    gameoverRoles: $('gameover-roles'),
    gameoverStats: $('gameover-stats'),
    btnReplayOver: $('btn-replay-over')
  };

  // --------------------------------------------------------------------------
  // GAME STATE
  // --------------------------------------------------------------------------
  var state = {
    phase: 'setup', // 'setup' | 'pass' | 'night' | 'vote' | 'ended'
    playerCount: 4,
    soloMode: false,
    savedNames: DEFAULT_NAMES.slice(),
    players: [],    // { id, name, role, alive, isBot, seat, cursedNight, botMem }
    candles: [true, true, true],
    night: 1,

    // Phase 1 turn tracking
    passQueue: [],
    passIndex: 0,
    currentActionType: null,
    currentTarget: null,
    seerLocked: false,
    nightActions: {},

    // Phase 2 resolution & animation
    resolution: null,
    nightAnimTime: 0,
    nightStage: 0, // 0: gather, 1: ghost loom, 2: climax fired, 3: done
    smokeParticles: [],
    wardPulse: 0,
    cursePulse: 0,

    // Phase 3 voting
    selectedSuspectId: null,
    voteResolved: false,
    voteTimeLeft: 90,
    voteTimerAcc: 0,

    // Meta
    tension: 0.2,
    totalTime: 0,
    lastFrameTs: 0,
    toastTimer: null,
    tabLeftCount: 0
  };

  // Shared HorrorFX controllers
  var darkAdapt = null;
  var peripheral = null;
  var cctx = null;

  // Hold-to-reveal tracking
  var holdState = {
    active: false,
    startTs: 0,
    rafId: 0
  };

  // --------------------------------------------------------------------------
  // UTILITY HELPERS
  // --------------------------------------------------------------------------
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
    return 'PENYINTAS / WARGA';
  }

  function showToast(msg, durationMs) {
    if (!el.whisperToast) return;
    el.whisperToast.textContent = msg;
    el.whisperToast.classList.remove('hidden');
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      el.whisperToast.classList.add('hidden');
    }, durationMs || 3400);
  }

  function triggerFlash(kind) {
    if (!el.flashOverlay) return;
    el.flashOverlay.classList.remove('flash-red', 'flash-gold');
    void el.flashOverlay.offsetWidth;
    el.flashOverlay.classList.add(kind === 'gold' ? 'flash-gold' : 'flash-red');
    setTimeout(function () {
      el.flashOverlay.classList.remove('flash-red', 'flash-gold');
    }, 280);
  }

  function updateHUD() {
    el.hudNight.textContent = 'MALAM ' + state.night;
    var pMap = {
      setup: 'PERSIAPAN',
      pass: 'RAHASIA',
      night: 'RITUAL',
      vote: 'DISKUSI',
      ended: 'SELESAI'
    };
    el.hudPhase.textContent = pMap[state.phase] || 'RITUAL';

    var lit = 0;
    var dots = el.hudCandles.querySelectorAll('.candle-dot');
    for (var i = 0; i < 3; i++) {
      if (state.candles[i]) {
        lit++;
        if (dots[i]) dots[i].classList.add('lit');
      } else {
        if (dots[i]) dots[i].classList.remove('lit');
      }
    }
    el.hudCandlesText.textContent = lit + '/3';

    // Escalate tension as candles die or nights deepen
    var baseTen = (3 - lit) * 0.28 + (state.night - 1) * 0.1;
    if (state.phase === 'night') baseTen += 0.16;
    state.tension = Math.min(1, Math.max(0.18, baseTen));
    if (window.RitualAudio) window.RitualAudio.setTension(state.tension);
  }

  function setActiveView(viewName) {
    el.viewPass.classList.toggle('hidden', viewName !== 'pass');
    el.viewNight.classList.toggle('hidden', viewName !== 'night');
    el.viewVote.classList.toggle('hidden', viewName !== 'vote');
  }

  function syncMuteUI() {
    var m = saveData.muted;
    el.iconSoundOn.classList.toggle('hidden', m);
    el.iconSoundOff.classList.toggle('hidden', !m);
    if (window.RitualAudio) window.RitualAudio.setMuted(m);
  }

  // --------------------------------------------------------------------------
  // SETUP SCREEN RENDER & FLAVOR
  // --------------------------------------------------------------------------
  function updateClockAndMemoryFlavor() {
    var now = new Date();
    var hh = now.getHours();
    var mm = now.getMinutes();
    var timeStr = pad2(hh) + ':' + pad2(mm) + ' WIB';

    if (hh >= 0 && hh < 5) {
      el.startClockFlavor.textContent =
        'Sekarang pukul ' + timeStr + '... jam seperti ini biasanya ada yang ikut duduk di lingkaran.';
    } else if (hh >= 20) {
      el.startClockFlavor.textContent =
        'Sudah pukul ' + timeStr + '. Matikan lampu kamar, duduk melingkar, dan jaga 3 lilin tetap menyala.';
    } else {
      el.startClockFlavor.textContent =
        'Di luar baru ' + timeStr + ', tapi begitu lingkaran dinyalakan, ruangan ini selalu pukul 02:00.';
    }

    if (saveData.gamesPlayed > 0) {
      el.startMemoryFlavor.classList.remove('hidden');
      if (saveData.deaths > saveData.wins) {
        el.startMemoryFlavor.textContent =
          'Catatan arsip: Lingkaran ini sudah padam ' + saveData.deaths + 'x. Masih berani menyalakannya lagi?';
      } else {
        el.startMemoryFlavor.textContent =
          'Catatan arsip: ' + saveData.wins + 'x selamat • ' + saveData.deaths + 'x padam (' + saveData.gamesPlayed + ' ritual).';
      }
    } else {
      el.startMemoryFlavor.classList.add('hidden');
    }
  }

  function renderSetupInputs() {
    // Capture any current edits first
    var existing = el.playerInputs.querySelectorAll('input');
    for (var k = 0; k < existing.length; k++) {
      var val = existing[k].value.trim();
      if (val) state.savedNames[k] = val.slice(0, 12);
    }

    var n = state.playerCount;
    var wargaCount = Math.max(1, n - 2);
    el.roleCompHint.textContent = '1 Kesurupan • 1 Orang Pintar • ' + wargaCount + ' Warga';

    var soloLabelEl = el.btnSoloBot.querySelector('.solo-label');
    if (soloLabelEl) {
      soloLabelEl.textContent = '🤖 MODE SOLO (1 PEMAIN + ' + (n - 1) + ' BOT)';
    }
    el.btnSoloBot.classList.toggle('active', state.soloMode);
    el.btnSoloBot.setAttribute('aria-pressed', state.soloMode ? 'true' : 'false');
    el.soloStateTag.textContent = state.soloMode ? 'AKTIF' : 'MATI';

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
        chip.textContent = 'P' + (i + 1);
      }

      wrap.appendChild(inp);
      wrap.appendChild(chip);
      el.playerInputs.appendChild(wrap);
    }

    // Highlight active count button
    var btns = document.querySelectorAll('.count-btn');
    for (var b = 0; b < btns.length; b++) {
      btns[b].classList.toggle('active', Number(btns[b].dataset.count) === n);
    }
  }

  // --------------------------------------------------------------------------
  // START NEW RITUAL MATCH
  // --------------------------------------------------------------------------
  function startNewGame() {
    if (window.RitualAudio) {
      window.RitualAudio.ensure();
      window.RitualAudio.playGamelan(0, 0.55, 0);
      setTimeout(function () {
        if (window.RitualAudio) window.RitualAudio.playWhisper(0.65, 0, 0.7, 0.65);
      }, 380);
    }

    // Read final names from inputs
    var inputs = el.playerInputs.querySelectorAll('input');
    var names = [];
    for (var i = 0; i < state.playerCount; i++) {
      var raw = (inputs[i] ? inputs[i].value : state.savedNames[i] || '').trim();
      var clean = raw ? raw.slice(0, 12) : (DEFAULT_NAMES[i] || ('Pemain ' + (i + 1)));
      state.savedNames[i] = clean;
      names.push(clean);
    }

    // Assign secret roles: 1 Kesurupan, 1 Orang Pintar, rest Warga
    var rolePool = ['kesurupan', 'orang_pintar'];
    while (rolePool.length < state.playerCount) rolePool.push('warga');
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
    state.night = 1;
    state.nightActions = {};
    state.resolution = null;
    state.selectedSuspectId = null;
    state.smokeParticles = [];
    state.tabLeftCount = 0;

    saveData.gamesPlayed += 1;
    persistSave();

    el.screenStart.classList.add('hidden');
    el.screenStart.classList.remove('active');
    el.screenVictory.classList.add('hidden');
    el.screenVictory.classList.remove('active');
    el.screenGameover.classList.add('hidden');
    el.screenGameover.classList.remove('active');
    el.modalHelp.classList.add('hidden');

    beginPassPhase();
  }

  // --------------------------------------------------------------------------
  // PHASE 1: PASS & PEEK (PRIVACY SHIELD + SECRET NIGHT ACTION)
  // --------------------------------------------------------------------------
  function beginPassPhase() {
    state.phase = 'pass';
    state.nightActions = {};
    state.passQueue = alivePlayers().filter(function (p) { return !p.isBot; });
    state.passIndex = 0;

    setActiveView('pass');
    updateHUD();

    if (state.passQueue.length === 0) {
      // Fallback safety: go straight to bot resolution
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

    el.passShield.classList.remove('hidden');
    el.passSecret.classList.add('hidden');
    el.passBotsWait.classList.add('hidden');

    if (state.soloMode) {
      el.passProgress.textContent = 'GILIRANMU • MALAM ' + state.night;
    } else {
      el.passProgress.textContent =
        'PEMAIN ' + (state.passIndex + 1) + ' DARI ' + state.passQueue.length + ' • MALAM ' + state.night;
    }
    el.passPlayerName.textContent = p.name.toUpperCase();
    el.holdFill.style.width = '0%';
    el.holdHint.textContent = 'Sentuh & tahan tombol di atas tanpa melepas.';
    el.btnRevealRole.classList.remove('holding');
  }

  function startHoldReveal(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    if (state.phase !== 'pass' || el.passShield.classList.contains('hidden')) return;
    if (holdState.active) return;

    holdState.active = true;
    holdState.startTs = performance.now();
    el.btnRevealRole.classList.add('holding');
    el.holdHint.textContent = 'Membuka segel rahasia...';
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
          window.RitualAudio.playGamelan(2, 0.32, 0);
          window.RitualAudio.vibrate(35, false);
        }
        revealCurrentPlayerSecret();
        return;
      }
      holdState.rafId = requestAnimationFrame(step);
    }
    holdState.rafId = requestAnimationFrame(step);
  }

  function cancelHoldReveal() {
    if (!holdState.active) return;
    holdState.active = false;
    if (holdState.rafId) cancelAnimationFrame(holdState.rafId);
    el.btnRevealRole.classList.remove('holding');
    el.holdFill.style.width = '0%';
    el.holdHint.textContent = 'Terlalu cepat! Tahan terus 0.5 detik untuk membuka segel.';
    if (window.RitualAudio) window.RitualAudio.stopHoldHum();
  }

  function revealCurrentPlayerSecret() {
    var p = state.passQueue[state.passIndex];
    el.passShield.classList.add('hidden');
    el.passSecret.classList.remove('hidden');

    el.secretPlayerTag.textContent = p.name.toUpperCase() + ' (KURSI #' + p.seat + ')';
    el.secretRoleBadge.className = 'role-badge role-' + p.role;
    el.secretRoleBadge.textContent = roleLabel(p.role);

    el.secretRoleBox.className = 'secret-role-box box-' + p.role;
    el.secretVisionBox.classList.add('hidden');
    el.secretVisionBox.textContent = '';
    el.targetSection.classList.add('hidden');
    el.targetChoices.innerHTML = '';
    el.btnPassNext.disabled = true;

    if (p.role === 'kesurupan') {
      el.secretRoleTitle.textContent = '👁️ KAU YANG KESURUPAN';
      el.secretRoleDesc.textContent =
        'Padamkan seluruh 3 Lilin Ritual atau bertahan hingga tersisa 2 orang. Berpura-puralah takut saat diskusi!';
      el.actionPrompt.textContent = 'PILIH AKSI GELAP MALAM INI:';
      renderActionButtons([
        {
          id: 'padamkan',
          title: '🌬️ Padamkan Lilin',
          sub: 'Tiup 1 lilin menyala (gagal jika dijaga Warga)',
          evil: true
        },
        {
          id: 'goda',
          title: '🕯️ Goda Pemain',
          sub: 'Sebar bau melati untuk memfitnah 1 pemain',
          evil: true
        }
      ], p);
    } else if (p.role === 'orang_pintar') {
      el.secretRoleTitle.textContent = '🔮 KAU ORANG PINTAR';
      el.secretRoleDesc.textContent =
        'Terawang aura 1 pemain lain malam ini. Gunakan petunjukmu dengan cerdas saat diskusi!';
      el.actionPrompt.textContent = 'AKSI BATIN MALAM INI:';
      renderActionButtons([
        {
          id: 'terawang',
          title: '👁️ Terawang Aura Pemain',
          sub: 'Pilih 1 nama di bawah untuk melihat apakah ia dirasuki',
          seer: true
        }
      ], p);
      // Immediately open target picker for Orang Pintar
      selectActionType('terawang', p);
    } else {
      el.secretRoleTitle.textContent = '🕯️ KAU PENYINTAS / WARGA';
      el.secretRoleDesc.textContent =
        'Lindungi lilin yang menyala atau baca doa untuk memancing arah pergerakan sosok gelap.';
      el.actionPrompt.textContent = 'PILIH AKSI PENYINTAS MALAM INI:';
      renderActionButtons([
        {
          id: 'jaga',
          title: '🛡️ Jaga Lilin',
          sub: 'Tahan angin pada 1 lilin agar gagal dipadamkan'
        },
        {
          id: 'doa',
          title: '📿 Baca Doa',
          sub: 'Tenangkan lingkaran & buka petunjuk arah sosok'
        }
      ], p);
    }

    el.btnPassNext.textContent = state.soloMode
      ? 'KUNCI AKSI & PEJAMKAN MATA →'
      : 'KUNCI LAYAR & SERAHKAN HP →';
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
        if (window.RitualAudio) window.RitualAudio.playTap(act.evil ? 190 : 280);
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
        else if (player.role === 'orang_pintar') btns[i].classList.add('selected-seer');
        else btns[i].classList.add('selected');
      }
    }

    if (actionId === 'doa') {
      el.targetSection.classList.add('hidden');
      state.currentTarget = 'circle';
      el.btnPassNext.disabled = false;
      return;
    }

    el.targetSection.classList.remove('hidden');
    el.targetChoices.innerHTML = '';

    if (actionId === 'padamkan' || actionId === 'jaga') {
      el.targetPrompt.textContent = actionId === 'padamkan'
        ? 'PILIH LILIN YANG INGIN DIPADAMKAN:'
        : 'PILIH LILIN YANG INGIN KAU JAGA:';
      el.targetChoices.classList.remove('cols-2');

      for (var c = 0; c < 3; c++) {
        (function (candleIdx) {
          var tBtn = document.createElement('button');
          tBtn.type = 'button';
          tBtn.className = 'target-btn';
          var isLit = state.candles[candleIdx];
          tBtn.disabled = !isLit;
          tBtn.textContent = isLit ? ('🕯️ #' + (candleIdx + 1)) : ('✕ #' + (candleIdx + 1));
          tBtn.addEventListener('click', function () {
            if (!isLit) return;
            if (window.RitualAudio) window.RitualAudio.playTap(actionId === 'padamkan' ? 170 : 320);
            state.currentTarget = candleIdx;
            highlightTargetButton(tBtn, actionId === 'padamkan');
            el.btnPassNext.disabled = false;
          });
          el.targetChoices.appendChild(tBtn);
        })(c);
      }
    } else if (actionId === 'goda' || actionId === 'terawang') {
      el.targetPrompt.textContent = actionId === 'goda'
        ? 'PILIH PEMAIN UNTUK DIGODA / DIFITNAH:'
        : 'PILIH 1 PEMAIN UNTUK DITERAWANG AURANYA:';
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
            // Immediately reveal private aura vision and lock so Orang Pintar only inspects 1 player!
            state.seerLocked = true;
            var allT = el.targetChoices.querySelectorAll('.target-btn');
            for (var k = 0; k < allT.length; k++) {
              if (allT[k] !== tBtn) allT[k].disabled = true;
            }
            var isEvil = other.role === 'kesurupan';
            el.secretVisionBox.className = 'secret-vision-box ' + (isEvil ? 'vision-evil' : 'vision-clean');
            el.secretVisionBox.classList.remove('hidden');
            if (isEvil) {
              el.secretVisionBox.textContent =
                '👁️ AURA HITAM PEKAT! Di balik mata ' + other.name + ', bayangan api terbalik — DIA YANG KESURUPAN!';
              if (window.RitualAudio) {
                window.RitualAudio.playGroan(0, 0.72);
                window.RitualAudio.vibrate([50, 40, 80], false);
              }
            } else {
              el.secretVisionBox.textContent =
                '🕯️ AURA BERSIH — Napas ' + other.name + ' hangat. Ia bukan yang kesurupan.';
              if (window.RitualAudio) window.RitualAudio.playGamelan(4, 0.35, 0);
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
    var p = state.passQueue[state.passIndex];
    if (!p || !state.currentActionType || state.currentTarget === null) return;

    state.nightActions[p.id] = {
      type: state.currentActionType,
      target: state.currentTarget
    };

    if (window.RitualAudio) window.RitualAudio.playTap(230);

    // Wipe secret box immediately before advancing
    el.secretVisionBox.classList.add('hidden');
    el.passSecret.classList.add('hidden');

    state.passIndex += 1;
    if (state.passIndex < state.passQueue.length) {
      showShieldForCurrentPlayer();
    } else if (state.soloMode) {
      runBotsAndEnterNight();
    } else {
      enterNightResolution();
    }
  }

  // --------------------------------------------------------------------------
  // SOLO + BOT AI NIGHT ACTIONS
  // --------------------------------------------------------------------------
  function runBotsAndEnterNight() {
    el.passShield.classList.add('hidden');
    el.passSecret.classList.add('hidden');
    el.passBotsWait.classList.remove('hidden');

    var bots = alivePlayers().filter(function (p) { return p.isBot; });
    var lit = litCandleIndices();

    bots.forEach(function (bot) {
      var others = alivePlayers().filter(function (o) { return o.id !== bot.id; });
      if (bot.role === 'kesurupan') {
        // Smart Kesurupan: if only 1 candle left, ALWAYS try to snuff it; else 72% snuff, 28% frame
        var willSnuff = lit.length <= 1 || Math.random() < 0.72;
        if (willSnuff && lit.length > 0) {
          state.nightActions[bot.id] = {
            type: 'padamkan',
            target: lit[Math.floor(Math.random() * lit.length)]
          };
        } else if (others.length > 0) {
          var victim = others[Math.floor(Math.random() * others.length)];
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
        // Warga bot: guards candles more often when candles are low, otherwise mixes with Baca Doa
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

    if (window.RitualAudio) window.RitualAudio.playFalseCue('step_behind');
    setTimeout(function () {
      if (state.phase === 'pass') enterNightResolution();
    }, 1250);
  }

  // --------------------------------------------------------------------------
  // PHASE 2: RITUAL NIGHT RESOLUTION (#circle-canvas 2D CANVAS)
  // --------------------------------------------------------------------------
  function computeNightResolution() {
    var possessed = getPossessedPlayer();
    var evilAct = possessed ? state.nightActions[possessed.id] : null;

    var guardsByCandle = { 0: [], 1: [], 2: [] };
    var praying = [];
    var alive = alivePlayers();

    alive.forEach(function (p) {
      var act = state.nightActions[p.id];
      if (!act) return;
      if (act.type === 'jaga' && typeof act.target === 'number') {
        guardsByCandle[act.target].push(p);
      } else if (act.type === 'doa') {
        praying.push(p);
      }
    });

    var res = {
      outcome: 'calm', // 'snuffed' | 'blocked' | 'cursed' | 'calm'
      targetCandle: -1,
      cursedPlayer: null,
      ghostKind: 'hooded_entity',
      clues: [],
      bannerText: '',
      bannerDanger: false
    };

    // Reset cursed marker for new night
    state.players.forEach(function (p) {
      if (p.cursedNight === state.night) p.cursedNight = 0;
    });

    if (evilAct && evilAct.type === 'padamkan' && typeof evilAct.target === 'number' && state.candles[evilAct.target]) {
      res.targetCandle = evilAct.target;
      res.ghostKind = 'hooded_entity';
      var guards = guardsByCandle[evilAct.target] || [];
      if (guards.length > 0) {
        res.outcome = 'blocked';
        res.bannerText = 'ANGIN DINGIN TERTAHAN! ' + CANDLE_NAMES[evilAct.target].toUpperCase() + ' SELAMAT!';
        res.bannerDanger = false;
        res.clues.push({
          tone: 'safe',
          text: 'Seseorang mencoba meniup ' + CANDLE_NAMES[evilAct.target] + ', tetapi tangan seorang penjaga berhasil menahan api!'
        });
      } else {
        res.outcome = 'snuffed';
        res.bannerText = CANDLE_NAMES[evilAct.target].toUpperCase() + ' PADAM!';
        res.bannerDanger = true;
        res.clues.push({
          tone: 'danger',
          text: 'Hembusan dingin memadamkan ' + CANDLE_NAMES[evilAct.target] + '! Asap putih mengepul pekat di tengah ruangan.'
        });
      }
    } else if (evilAct && evilAct.type === 'goda') {
      var cursed = getPlayerById(evilAct.target);
      res.outcome = 'cursed';
      res.cursedPlayer = cursed;
      res.ghostKind = 'kuntilanak';
      if (cursed) {
        cursed.cursedNight = state.night;
        res.bannerText = 'BAU MELATI MENYENGAT DI DEKAT ' + cursed.name.toUpperCase() + '!';
        res.bannerDanger = true;
        res.clues.push({
          tone: 'danger',
          text: 'Semua lilin tetap menyala, namun bau melati menyengat di sekitar kursi ' + cursed.name + ' (#' + cursed.seat + ').'
        });
        res.clues.push({
          tone: 'mystic',
          text: 'Hati-hati: bisa jadi ' + cursed.name + ' sedang digoda sosok itu untuk mengalihkan curiga.'
        });
      }
    } else {
      res.outcome = 'calm';
      res.bannerText = 'LINGKARAN TERASA SUNYI... TERLALU SUNYI.';
      res.clues.push({
        tone: 'mystic',
        text: 'Tidak ada lilin yang padam malam ini, namun terdengar ketukan pelan dari balik papan kayu.'
      });
    }

    // Prayer directional clue (rewards Warga who chose Baca Doa!)
    if (praying.length > 0 && possessed) {
      var seatParity = (possessed.seat % 2 === 1) ? 'GANJIL (#1, #3, #5)' : 'GENAP (#2, #4, #6)';
      var halfSide = possessed.seat <= Math.ceil(state.players.length / 2)
        ? 'separuh AWAL lingkaran (Kursi #1–#' + Math.ceil(state.players.length / 2) + ')'
        : 'separuh AKHIR lingkaran (Kursi #' + (Math.ceil(state.players.length / 2) + 1) + '–#' + state.players.length + ')';

      var prayerHint = (state.night % 2 === 1)
        ? 'Doa penyintas memaksa sosok itu mundur ke arah kursi bernomor ' + seatParity + '.'
        : 'Doa penyintas menyibak hawa dingin dari ' + halfSide + '.';

      res.clues.push({ tone: 'mystic', text: '📿 ' + prayerHint });
    }

    return res;
  }

  function enterNightResolution() {
    state.phase = 'night';
    state.resolution = computeNightResolution();
    state.nightAnimTime = 0;
    state.nightStage = 0;
    state.wardPulse = 0;
    state.cursePulse = 0;

    setActiveView('night');
    updateHUD();

    var clockIdx = Math.min(NIGHT_CLOCKS.length - 1, state.night - 1);
    el.nightClockTag.textContent = NIGHT_CLOCKS[clockIdx];
    el.nightEventBanner.classList.add('hidden');
    el.btnToDiscuss.classList.add('hidden');
    el.nightClueList.innerHTML = '<li class="clue-mystic">Lilin berkedip... sesuatu merangkak masuk ke lingkaran.</li>';

    if (window.RitualAudio) {
      window.RitualAudio.triggerVacuum(1.4);
      setTimeout(function () {
        if (state.phase === 'night' && window.RitualAudio) {
          window.RitualAudio.playWhisper(Math.random() < 0.5 ? -0.8 : 0.8, 0.1, 0.65, 0.85);
        }
      }, 450);
    }
  }

  function triggerNightClimax() {
    var res = state.resolution;
    if (!res) return;

    el.nightEventBanner.textContent = res.bannerText;
    el.nightEventBanner.classList.toggle('banner-danger', !!res.bannerDanger);
    el.nightEventBanner.classList.remove('hidden');

    if (res.outcome === 'snuffed' && res.targetCandle >= 0) {
      state.candles[res.targetCandle] = false;
      updateHUD();
      spawnCandleSmoke(res.targetCandle);
      if (darkAdapt) darkAdapt.triggerFlash(0.82);
      triggerFlash('red');
      if (window.RitualAudio) {
        var pan = res.targetCandle === 0 ? 0 : (res.targetCandle === 1 ? 0.6 : -0.6);
        window.RitualAudio.playCandleSnuff(pan);
        setTimeout(function () {
          if (window.RitualAudio) window.RitualAudio.playGroan(pan, 0.82);
        }, 280);
        window.RitualAudio.vibrate([100, 60, 160], true);
      }
    } else if (res.outcome === 'blocked') {
      state.wardPulse = 1.0;
      triggerFlash('gold');
      if (window.RitualAudio) {
        window.RitualAudio.playWardBlock();
        setTimeout(function () {
          if (window.RitualAudio) window.RitualAudio.playSob(0.5, 0.6);
        }, 260);
        window.RitualAudio.vibrate([45, 45], false);
      }
    } else if (res.outcome === 'cursed') {
      state.cursePulse = 1.0;
      triggerFlash('red');
      if (window.RitualAudio) {
        window.RitualAudio.playLaugh(-0.65, 0.72);
        window.RitualAudio.vibrate([70, 50, 70], false);
      }
    } else {
      if (window.RitualAudio) window.RitualAudio.playKnock(0.85, 3);
    }

    // Populate Night Clues
    el.nightClueList.innerHTML = '';
    res.clues.forEach(function (c) {
      var li = document.createElement('li');
      li.className = 'clue-' + (c.tone || 'mystic');
      li.textContent = c.text;
      el.nightClueList.appendChild(li);
    });
  }

  function finishNightAnimation() {
    var litCount = litCandleIndices().length;
    if (litCount <= 0) {
      // All 3 candles snuffed -> Kesurupan wins!
      triggerCandleOutEnding();
      return;
    }
    el.btnToDiscuss.classList.remove('hidden');
  }

  function triggerCandleOutEnding() {
    var humanIsEvil = state.soloMode && state.players[0] && state.players[0].role === 'kesurupan';
    if (humanIsEvil) {
      endGame(true,
        'SEMUA LILIN PADAM — KAU MENANG!',
        'Kegelapan menelan lingkaran tanpa seorang pun sempat mencurigaimu. Ruangan ini kini milikmu.'
      );
      return;
    }

    if (window.RitualAudio) {
      window.RitualAudio.playShriek(0.95);
      window.RitualAudio.vibrate([160, 50, 240], true);
    }
    if (window.HorrorFX && window.HorrorFX.triggerCinematicScare) {
      window.HorrorFX.triggerCinematicScare({
        kind: 'kuntilanak',
        durationMs: 850,
        onDone: function () {
          endGame(false,
            'SEMUA LILIN PADAM!',
            'Lilin terakhir mati dalam gelap. Seseorang di sampingmu perlahan berhenti bernapas... lalu tertawa.'
          );
        }
      });
    } else {
      endGame(false,
        'SEMUA LILIN PADAM!',
        'Lilin terakhir mati dalam gelap. Seseorang di sampingmu perlahan berhenti bernapas... lalu tertawa.'
      );
    }
  }

  // --------------------------------------------------------------------------
  // 2D CANVAS RENDERER (#circle-canvas)
  // --------------------------------------------------------------------------
  function getCandlePos(index, w, h) {
    var cx = w * 0.5;
    var cy = h * 0.52;
    var r = Math.min(w, h) * 0.16;
    var angle = -Math.PI * 0.5 + index * ((Math.PI * 2) / 3);
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r * 0.88
    };
  }

  function getSeatPos(index, total, w, h) {
    var cx = w * 0.5;
    var cy = h * 0.52;
    var rx = w * 0.37;
    var ry = h * 0.35;
    var angle = -Math.PI * 0.5 + (index / Math.max(1, total)) * Math.PI * 2;
    return {
      x: cx + Math.cos(angle) * rx,
      y: cy + Math.sin(angle) * ry
    };
  }

  function spawnCandleSmoke(candleIdx) {
    var pos = getCandlePos(candleIdx, 360, 400);
    for (var i = 0; i < 16; i++) {
      state.smokeParticles.push({
        x: pos.x + (Math.random() - 0.5) * 6,
        y: pos.y - 12,
        vx: (Math.random() - 0.5) * 14,
        vy: -(18 + Math.random() * 26),
        r: 4 + Math.random() * 6,
        life: 1.0,
        maxLife: 1.5 + Math.random() * 1.1
      });
    }
  }

  function renderCircleCanvas(dt) {
    if (!cctx || state.phase !== 'night') return;
    var W = 360;
    var H = 400;
    var t = state.totalTime;

    // 1. Dark Javanese wooden floor base
    cctx.fillStyle = '#120b09';
    cctx.fillRect(0, 0, W, H);

    // Subtle wooden plank lines
    cctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    cctx.lineWidth = 1.2;
    for (var py = 24; py < H; py += 36) {
      cctx.beginPath();
      cctx.moveTo(0, py);
      cctx.lineTo(W, py);
      cctx.stroke();
    }

    // Apply HorrorFX wood grunge texture
    if (window.HorrorFX && window.HorrorFX.applyGrunge) {
      window.HorrorFX.applyGrunge(cctx, 0, 0, W, H, 'wood', 0.44, 404);
    }

    // 2. Ambient warm candlelight pool on floor (scales with lit candles)
    var litCount = litCandleIndices().length;
    var flicker = 0.92 + 0.08 * Math.sin(t * 17.3) + 0.05 * Math.cos(t * 29.1);
    var cx = W * 0.5;
    var cy = H * 0.52;

    if (litCount > 0) {
      var lightRad = (95 + litCount * 48) * flicker;
      var floorGlow = cctx.createRadialGradient(cx, cy, 8, cx, cy, lightRad);
      floorGlow.addColorStop(0, 'rgba(248, 158, 62, ' + (0.14 + litCount * 0.08).toFixed(2) + ')');
      floorGlow.addColorStop(0.55, 'rgba(130, 56, 20, ' + (0.08 + litCount * 0.05).toFixed(2) + ')');
      floorGlow.addColorStop(1, 'rgba(6, 4, 5, 0)');
      cctx.fillStyle = floorGlow;
      cctx.fillRect(0, 0, W, H);
    }

    // 3. Chalk ritual circle & sacred triangle connecting the 3 candles
    cctx.save();
    cctx.strokeStyle = 'rgba(218, 198, 170, ' + (0.14 + litCount * 0.05).toFixed(2) + ')';
    cctx.lineWidth = 1.4;
    cctx.setLineDash([7, 5]);
    cctx.beginPath();
    cctx.ellipse(cx, cy, W * 0.37, H * 0.35, 0, 0, Math.PI * 2);
    cctx.stroke();

    cctx.setLineDash([]);
    cctx.strokeStyle = 'rgba(198, 138, 78, 0.24)';
    cctx.beginPath();
    var c0 = getCandlePos(0, W, H);
    var c1 = getCandlePos(1, W, H);
    var c2 = getCandlePos(2, W, H);
    cctx.moveTo(c0.x, c0.y);
    cctx.lineTo(c1.x, c1.y);
    cctx.lineTo(c2.x, c2.y);
    cctx.closePath();
    cctx.stroke();
    cctx.restore();

    // 4. Looming 6 FPS Chiaroscuro Ghost during Night Resolution
    var res = state.resolution;
    if (res && state.nightAnimTime > 1.2 && state.nightAnimTime < 4.5) {
      var ghostVis = 0;
      if (state.nightAnimTime < 2.2) {
        ghostVis = (state.nightAnimTime - 1.2) / 1.0;
      } else if (state.nightAnimTime < 3.5) {
        ghostVis = 0.94;
      } else {
        ghostVis = Math.max(0, 1 - (state.nightAnimTime - 3.5) / 1.0);
      }

      var gx = cx;
      var gy = cy - 42;
      if (res.targetCandle >= 0) {
        var tp = getCandlePos(res.targetCandle, W, H);
        gx = tp.x;
        gy = tp.y - 46;
      } else if (res.cursedPlayer) {
        var sp = getSeatPos(res.cursedPlayer.seat - 1, state.players.length, W, H);
        gx = sp.x;
        gy = sp.y - 34;
      }

      if (window.HorrorFX && window.HorrorFX.drawChiaroscuroGhost) {
        window.HorrorFX.drawChiaroscuroGhost(
          cctx, gx, gy, 1.35, res.ghostKind || 'hooded_entity', t, ghostVis * 0.92,
          {
            fps: 6,
            scream: state.nightStage >= 2 && res.outcome !== 'blocked',
            agitated: state.nightStage >= 2,
            eyeColor: res.outcome === 'cursed' ? '#c8a6ff' : '#ffcf7a',
            rimColor: res.outcome === 'blocked' ? 'rgba(90, 224, 168, 0.35)' : 'rgba(235, 130, 52, 0.32)'
          }
        );
      }
    }

    // 5. Player Seats around the Circle
    for (var pIdx = 0; pIdx < state.players.length; pIdx++) {
      var pl = state.players[pIdx];
      var pos = getSeatPos(pIdx, state.players.length, W, H);

      cctx.save();
      // Seat cushion / chalk ring
      cctx.beginPath();
      cctx.arc(pos.x, pos.y, 17, 0, Math.PI * 2);
      if (!pl.alive) {
        cctx.fillStyle = 'rgba(22, 18, 18, 0.72)';
        cctx.strokeStyle = 'rgba(130, 42, 48, 0.45)';
      } else if (res && res.cursedPlayer && res.cursedPlayer.id === pl.id && state.cursePulse > 0.01) {
        cctx.fillStyle = 'rgba(82, 24, 106, ' + (0.45 + state.cursePulse * 0.4).toFixed(2) + ')';
        cctx.strokeStyle = '#d998ff';
      } else {
        cctx.fillStyle = 'rgba(28, 20, 16, 0.9)';
        cctx.strokeStyle = 'rgba(228, 164, 92, 0.48)';
      }
      cctx.lineWidth = 1.6;
      cctx.fill();
      cctx.stroke();

      // Seat number inside circle
      cctx.font = 'bold 11px "Courier New", monospace';
      cctx.textAlign = 'center';
      cctx.fillStyle = pl.alive ? '#f5dfc0' : '#6e5e5e';
      cctx.fillText(pl.alive ? ('#' + pl.seat) : '✕', pos.x, pos.y + 4);

      // Player name pill below seat
      cctx.font = 'bold 11px -apple-system, sans-serif';
      cctx.fillStyle = pl.alive ? '#f0e6d8' : '#736565';
      cctx.fillText(pl.name.slice(0, 10), pos.x, pos.y + 30);
      cctx.restore();
    }

    // 6. 3 Ritual Candles inside inner triangle
    for (var ci = 0; ci < 3; ci++) {
      var cp = getCandlePos(ci, W, H);
      var isLit = state.candles[ci];

      // Protective ward ring pulse if blocked
      if (state.wardPulse > 0.01 && res && res.targetCandle === ci) {
        cctx.save();
        cctx.strokeStyle = 'rgba(110, 238, 182, ' + state.wardPulse.toFixed(2) + ')';
        cctx.lineWidth = 3;
        cctx.beginPath();
        cctx.arc(cp.x, cp.y - 6, 18 + (1 - state.wardPulse) * 28, 0, Math.PI * 2);
        cctx.stroke();
        cctx.restore();
      }

      // Wax dish shadow
      cctx.fillStyle = 'rgba(0,0,0,0.55)';
      cctx.beginPath();
      cctx.ellipse(cp.x, cp.y + 10, 12, 4.5, 0, 0, Math.PI * 2);
      cctx.fill();

      // Candle wax body
      cctx.fillStyle = isLit ? '#dfd0b4' : '#6c6258';
      cctx.fillRect(cp.x - 5.5, cp.y - 10, 11, 20);
      cctx.strokeStyle = 'rgba(72, 52, 36, 0.7)';
      cctx.lineWidth = 1;
      cctx.strokeRect(cp.x - 5.5, cp.y - 10, 11, 20);

      // Wick
      cctx.strokeStyle = '#201815';
      cctx.beginPath();
      cctx.moveTo(cp.x, cp.y - 10);
      cctx.lineTo(cp.x, cp.y - 14);
      cctx.stroke();

      if (isLit) {
        var sway = Math.sin(t * 11 + ci * 2.1) * 1.4;
        var fScale = 0.92 + 0.12 * Math.sin(t * 19 + ci);

        // Flame halo
        var fg = cctx.createRadialGradient(cp.x + sway, cp.y - 19, 1, cp.x, cp.y - 17, 30 * fScale);
        fg.addColorStop(0, 'rgba(255, 214, 120, 0.65)');
        fg.addColorStop(0.5, 'rgba(235, 118, 34, 0.22)');
        fg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        cctx.fillStyle = fg;
        cctx.beginPath();
        cctx.arc(cp.x, cp.y - 18, 30 * fScale, 0, Math.PI * 2);
        cctx.fill();

        // Outer flame teardrop
        cctx.fillStyle = '#f59632';
        cctx.beginPath();
        cctx.moveTo(cp.x, cp.y - 13);
        cctx.quadraticCurveTo(cp.x - 6, cp.y - 19, cp.x + sway, cp.y - 28 * fScale + 4);
        cctx.quadraticCurveTo(cp.x + 6, cp.y - 19, cp.x, cp.y - 13);
        cctx.fill();

        // Inner white-gold core
        cctx.fillStyle = '#fff4cf';
        cctx.beginPath();
        cctx.ellipse(cp.x + sway * 0.4, cp.y - 18, 2.2, 4.2, 0, 0, Math.PI * 2);
        cctx.fill();
      } else {
        // Faint red glowing ember tip on freshly snuffed wick
        cctx.fillStyle = 'rgba(210, 62, 34, 0.55)';
        cctx.beginPath();
        cctx.arc(cp.x, cp.y - 14, 1.8, 0, Math.PI * 2);
        cctx.fill();
      }

      // Candle label
      cctx.font = 'bold 9.5px "Courier New", monospace';
      cctx.textAlign = 'center';
      cctx.fillStyle = isLit ? '#f6cf8a' : '#736560';
      cctx.fillText('#' + (ci + 1), cp.x, cp.y + 22);
    }

    // 7. Rising smoke particles from snuffed candles
    for (var s = state.smokeParticles.length - 1; s >= 0; s--) {
      var spk = state.smokeParticles[s];
      spk.x += spk.vx * dt + Math.sin(t * 4 + s) * 6 * dt;
      spk.y += spk.vy * dt;
      spk.r += 5 * dt;
      spk.life -= dt / spk.maxLife;
      if (spk.life <= 0) {
        state.smokeParticles.splice(s, 1);
        continue;
      }
      cctx.fillStyle = 'rgba(182, 178, 174, ' + (spk.life * 0.34).toFixed(2) + ')';
      cctx.beginPath();
      cctx.arc(spk.x, spk.y, spk.r, 0, Math.PI * 2);
      cctx.fill();
    }

    // Continuous faint wisp for already-dead candles
    if (Math.random() < 0.14) {
      for (var dIdx = 0; dIdx < 3; dIdx++) {
        if (!state.candles[dIdx]) {
          var dp = getCandlePos(dIdx, W, H);
          state.smokeParticles.push({
            x: dp.x,
            y: dp.y - 14,
            vx: (Math.random() - 0.5) * 6,
            vy: -(12 + Math.random() * 12),
            r: 2.5,
            life: 0.7,
            maxLife: 1.4
          });
        }
      }
    }

    // Decay pulses
    if (state.wardPulse > 0) state.wardPulse = Math.max(0, state.wardPulse - dt * 0.9);
    if (state.cursePulse > 0) state.cursePulse = Math.max(0, state.cursePulse - dt * 0.6);

    // 8. Peripheral scare + Post-FX + Dark Adaptation
    if (peripheral) {
      peripheral.update(dt, state.tension, 0);
      peripheral.draw(cctx, W, H, t);
    }
    if (window.HorrorFX && window.HorrorFX.drawPostFX) {
      window.HorrorFX.drawPostFX(cctx, W, H, t, state.tension, 'chiaroscuro');
    }
    if (darkAdapt) {
      darkAdapt.update(dt);
      darkAdapt.draw(cctx, W, H);
    }
  }

  // --------------------------------------------------------------------------
  // PHASE 3: DISKUSI & VOTING
  // --------------------------------------------------------------------------
  function enterVotePhase() {
    state.phase = 'vote';
    state.selectedSuspectId = null;
    state.voteResolved = false;
    state.voteTimeLeft = 90;
    state.voteTimerAcc = 0;

    setActiveView('vote');
    updateHUD();

    el.voteEyebrow.textContent = 'DISKUSI KELOMPOK • MALAM ' + state.night + ' • SISA ' + litCandleIndices().length + '/3 LILIN';
    el.voteTimer.textContent = '01:30';
    el.voteTimer.classList.remove('urgent');

    // Night clue summary strip
    var clueLines = (state.resolution && state.resolution.clues)
      ? state.resolution.clues.map(function (c) { return '• ' + c.text; }).join(' ')
      : 'Diskusikan siapa yang gerak-geriknya paling mencurigakan.';
    el.voteClueSummary.textContent = clueLines;

    el.voteResultBox.classList.add('hidden');
    el.voteActionBar.classList.remove('hidden');
    el.voteContinueBar.classList.add('hidden');
    el.btnConfirmVote.disabled = true;
    el.btnConfirmVote.textContent = 'USIR PEMAIN TERPILIH';

    if (state.soloMode) {
      el.suspectHint.textContent = 'Dengarkan bisikan temanmu, lalu pilih 1 nama untuk diusir bersama:';
      renderBotDiscussion();
    } else {
      el.suspectHint.textContent = 'Berdebatlah secara langsung! Setelah sepakat, tap 1 nama untuk diusir:';
      el.botChatBox.classList.add('hidden');
    }

    renderSuspectGrid();
    if (window.RitualAudio) window.RitualAudio.playGamelan(1, 0.35, 0);
  }

  function renderBotDiscussion() {
    el.botChatBox.classList.remove('hidden');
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
            line = 'Aku merinding hebat saat menatap ' + evilP.name + '... Percayalah padaku, usir ' + evilP.name + ' sekarang!';
          }
        }
        if (!line && bot.botMem.knownCleanIds.length > 0) {
          var cleanId = bot.botMem.knownCleanIds[bot.botMem.knownCleanIds.length - 1];
          var cleanP = getPlayerById(cleanId);
          if (cleanP && cleanP.alive) {
            line = 'Firasatku ' + cleanP.name + ' aman. Kita harus curiga ke kursi lain.';
          }
        }
      } else if (bot.role === 'kesurupan') {
        // Plausible lie / deflection
        if (res && res.cursedPlayer && res.cursedPlayer.id !== bot.id) {
          line = 'Kalian cium bau melati di sebelah ' + res.cursedPlayer.name + ' kan? Tangannya gemetar sejak tadi!';
        } else if (randOther) {
          line = 'Aku tadi jaga lilin, sumpah! Tapi aku dengar napas berat dari arah ' + randOther.name + '.';
        }
      } else {
        // Warga bot
        if (act && act.type === 'jaga' && typeof act.target === 'number') {
          if (res && res.outcome === 'blocked' && res.targetCandle === act.target) {
            line = 'Aku yang jaga ' + CANDLE_NAMES[act.target] + '! Tadi hampir padam ditiup angin dingin!';
          } else {
            line = 'Aku jaga ' + CANDLE_NAMES[act.target] + ' malam ini. ' +
              (res && res.cursedPlayer && res.cursedPlayer.id !== bot.id
                ? 'Bau melati di dekat ' + res.cursedPlayer.name + ' bikin ragu...'
                : 'Siapa yang tadi bergerak?');
          }
        } else {
          line = 'Aku tadi baca doa agar lingkaran tenang. Perhatikan petunjuk kursi malam ini!';
        }
      }

      if (!line) line = 'Jangan buru-buru menuduh, nanti kita salah usir...';
      var li = document.createElement('li');
      li.innerHTML = '<b>' + bot.name + ' (#' + bot.seat + '):</b> “' + line + '”';
      el.botChatList.appendChild(li);
    });
  }

  function renderSuspectGrid() {
    el.suspectGrid.innerHTML = '';
    state.players.forEach(function (p) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'suspect-card';
      if (!p.alive) card.classList.add('eliminated');
      if (state.selectedSuspectId === p.id) card.classList.add('selected');
      card.disabled = !p.alive || state.voteResolved;

      var statusText = !p.alive
        ? 'Sudah diusir (' + roleLabel(p.role) + ')'
        : (p.isBot ? 'Bot di lingkaran' : (state.soloMode ? 'Dirimu sendiri' : 'Masih di lingkaran'));

      var cursedBadge = (p.alive && p.cursedNight === state.night)
        ? '<span class="suspect-tag-cursed">🌸 Bau Melati</span>'
        : '';

      card.innerHTML =
        '<div class="suspect-top">' +
          '<span class="suspect-name">' + p.name + '</span>' +
          '<span class="suspect-seat">#' + p.seat + '</span>' +
        '</div>' +
        '<span class="suspect-meta">' + statusText + '</span>' +
        cursedBadge;

      card.addEventListener('click', function () {
        if (!p.alive || state.voteResolved) return;
        state.selectedSuspectId = p.id;
        if (window.RitualAudio) window.RitualAudio.playTap(220);
        el.btnConfirmVote.disabled = false;
        el.btnConfirmVote.textContent = 'USIR ' + p.name.toUpperCase() + ' DARI LINGKARAN';
        renderSuspectGrid();
      });
      el.suspectGrid.appendChild(card);
    });
  }

  function resolveVote(isSkip) {
    if (state.voteResolved) return;
    state.voteResolved = true;

    var chosenPlayer = null;
    var tallyNote = '';

    if (state.soloMode) {
      // Combine human vote + smart bot votes
      var counts = {};
      var human = state.players[0];
      if (!isSkip && state.selectedSuspectId) {
        counts[state.selectedSuspectId] = (counts[state.selectedSuspectId] || 0) + 1.5; // Slight tie-breaker weight for human player
      }

      var alive = alivePlayers();
      var res = state.resolution;
      alive.forEach(function (bot) {
        if (!bot.isBot) return;
        var others = alive.filter(function (o) { return o.id !== bot.id; });
        if (!others.length) return;
        var pickId = null;

        if (bot.role === 'orang_pintar' && bot.botMem.knownEvilId) {
          var kp = getPlayerById(bot.botMem.knownEvilId);
          if (kp && kp.alive) pickId = kp.id;
        } else if (bot.role === 'kesurupan') {
          if (res && res.cursedPlayer && res.cursedPlayer.alive && res.cursedPlayer.id !== bot.id) {
            pickId = res.cursedPlayer.id;
          } else {
            pickId = others[Math.floor(Math.random() * others.length)].id;
          }
        } else {
          // Warga bot: if human voted someone & it's plausible, 45% follow; else prefer cursed or random non-self
          if (!isSkip && state.selectedSuspectId && state.selectedSuspectId !== bot.id && Math.random() < 0.45) {
            pickId = state.selectedSuspectId;
          } else if (res && res.cursedPlayer && res.cursedPlayer.alive && res.cursedPlayer.id !== bot.id && Math.random() < 0.55) {
            pickId = res.cursedPlayer.id;
          } else {
            pickId = others[Math.floor(Math.random() * others.length)].id;
          }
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

      if (!isSkip || topScore >= 2) {
        chosenPlayer = topId ? getPlayerById(topId) : null;
      }
      if (chosenPlayer) {
        tallyNote = 'Hasil suara lingkaran jatuh pada ' + chosenPlayer.name + '. ';
      } else if (human) {
        tallyNote = 'Suara lingkaran terpecah — tidak ada yang diusir. ';
      }
    } else {
      // Pass-and-Play group vote
      if (!isSkip && state.selectedSuspectId) {
        chosenPlayer = getPlayerById(state.selectedSuspectId);
      }
    }

    el.voteActionBar.classList.add('hidden');
    renderSuspectGrid();

    if (!chosenPlayer) {
      el.voteResultBox.className = 'vote-result-box';
      el.voteResultBox.classList.remove('hidden');
      el.voteResultBox.textContent =
        tallyNote + 'Lingkaran memilih menahan diri malam ini. Tidak ada yang diusir... namun hawa dingin kian mendekat.';
      if (window.RitualAudio) window.RitualAudio.playFalseCue('creak');

      // Check night limit (if Malam 4 ended and Kesurupan survived)
      if (state.night >= 4) {
        setTimeout(function () {
          triggerPossessedOutlastEnding('Fajar hampir tiba, tapi Yang Kesurupan masih duduk tenang di antara kalian.');
        }, 1800);
      } else {
        el.voteContinueBar.classList.remove('hidden');
      }
      return;
    }

    // Eliminate chosen player
    chosenPlayer.alive = false;
    var wasEvil = chosenPlayer.role === 'kesurupan';
    renderSuspectGrid();

    el.voteResultBox.classList.remove('hidden');
    if (wasEvil) {
      el.voteResultBox.className = 'vote-result-box res-evil';
      el.voteResultBox.textContent =
        tallyNote + chosenPlayer.name.toUpperCase() + ' ADALAH YANG KESURUPAN! Begitu ia melangkah keluar garis kapur, asap hitam pecah dari tubuhnya!';
      triggerFlash('gold');
      if (window.RitualAudio) {
        window.RitualAudio.playVictoryChord();
        window.RitualAudio.vibrate([50, 40, 90], false);
      }

      var humanWasEvil = state.soloMode && state.players[0].id === chosenPlayer.id;
      setTimeout(function () {
        if (humanWasEvil) {
          endGame(false,
            'IDENTITASMU TERBONGKAR!',
            'Lingkaran berhasil membaca gerak-gerikmu dan mengusirmu sebelum lilin terakhir padam.'
          );
        } else {
          endGame(true,
            'YANG KESURUPAN TERUNGKAP!',
            chosenPlayer.name + ' berhasil diusir dari lingkaran. Ketiga lilin kembali tenang menjelang Subuh.'
          );
        }
      }, 1900);
      return;
    }

    // Innocent was eliminated!
    el.voteResultBox.className = 'vote-result-box res-innocent';
    el.voteResultBox.textContent =
      tallyNote + chosenPlayer.name.toUpperCase() + ' BUKAN YANG KESURUPAN... Ia hanyalah ' +
      roleLabel(chosenPlayer.role) + '. Kalian baru saja mengusir teman sendiri ke dalam gelap.';
    triggerFlash('red');
    if (window.RitualAudio) {
      window.RitualAudio.playGroan(0, 0.78);
      window.RitualAudio.vibrate([90, 50, 120], true);
    }

    // Check Solo human eliminated
    if (state.soloMode && state.players[0].id === chosenPlayer.id) {
      setTimeout(function () {
        triggerPossessedOutlastEnding('Teman-temanmu salah menuduh dan mengusirmu keluar lingkaran. Pintu kayu menutup di belakangmu.');
      }, 1900);
      return;
    }

    // Check Kesurupan outlast condition (<= 2 players left)
    var remaining = alivePlayers();
    if (remaining.length <= 2) {
      var humanEvilWin = state.soloMode && state.players[0].role === 'kesurupan' && state.players[0].alive;
      setTimeout(function () {
        if (humanEvilWin) {
          endGame(true,
            'LINGKARAN RUNTUH — KAU MENANG!',
            'Hanya tersisa 2 orang di dalam ruangan. Tidak ada lagi yang sanggup menghentikanmu.'
          );
        } else {
          var evilP = getPossessedPlayer();
          triggerPossessedOutlastEnding(
            'Hanya tersisa 2 orang di lingkaran. ' + (evilP ? evilP.name : 'Yang Kesurupan') +
            ' tersenyum pelan lalu meniup lilin terakhir di depan matamu.'
          );
        }
      }, 1900);
      return;
    }

    el.voteContinueBar.classList.remove('hidden');
  }

  function triggerPossessedOutlastEnding(reasonText) {
    if (window.RitualAudio) {
      window.RitualAudio.playShriek(0.95);
      window.RitualAudio.vibrate([150, 50, 220], true);
    }
    if (window.HorrorFX && window.HorrorFX.triggerCinematicScare) {
      window.HorrorFX.triggerCinematicScare({
        kind: 'hooded_entity',
        durationMs: 840,
        onDone: function () {
          endGame(false, 'YANG KESURUPAN MENANG', reasonText);
        }
      });
    } else {
      endGame(false, 'YANG KESURUPAN MENANG', reasonText);
    }
  }

  // --------------------------------------------------------------------------
  // END SCREENS (VICTORY / GAME OVER)
  // --------------------------------------------------------------------------
  function buildRolesHTML() {
    return state.players.map(function (p) {
      var isEvil = p.role === 'kesurupan';
      return '<div class="end-role-row ' + (isEvil ? 'is-evil' : '') + '">' +
        '<span><b>#' + p.seat + ' ' + p.name + '</b>' + (p.alive ? '' : ' (Diusir)') + '</span>' +
        '<span>' + roleLabel(p.role) + '</span>' +
      '</div>';
    }).join('');
  }

  function buildStatsHTML() {
    var lit = litCandleIndices().length;
    return '' +
      '<div class="stat-chip"><span>LILIN NYALA</span><b>' + lit + '/3</b></div>' +
      '<div class="stat-chip"><span>MALAM</span><b>KE-' + state.night + '</b></div>' +
      '<div class="stat-chip"><span>REKOR MENANG</span><b>' + saveData.wins + 'x</b></div>';
  }

  function endGame(isVictory, title, desc) {
    state.phase = 'ended';
    updateHUD();

    if (isVictory) saveData.wins += 1;
    else saveData.deaths += 1;
    persistSave();

    var rolesHtml = buildRolesHTML();
    var statsHtml = buildStatsHTML();

    if (isVictory) {
      el.victoryTitle.textContent = title;
      el.victoryDesc.textContent = desc;
      el.victoryRoles.innerHTML = rolesHtml;
      el.victoryStats.innerHTML = statsHtml;
      el.screenVictory.classList.remove('hidden');
      el.screenVictory.classList.add('active');
    } else {
      el.gameoverTitle.textContent = title;
      el.gameoverDesc.textContent = desc;
      el.gameoverRoles.innerHTML = rolesHtml;
      el.gameoverStats.innerHTML = statsHtml;
      el.screenGameover.classList.remove('hidden');
      el.screenGameover.classList.add('active');
    }
  }

  function returnToSetup() {
    state.phase = 'setup';
    el.modalHelp.classList.add('hidden');
    el.screenVictory.classList.add('hidden');
    el.screenVictory.classList.remove('active');
    el.screenGameover.classList.add('hidden');
    el.screenGameover.classList.remove('active');
    el.screenStart.classList.remove('hidden');
    el.screenStart.classList.add('active');
    setActiveView('none');
    updateClockAndMemoryFlavor();
    renderSetupInputs();
    updateHUD();
  }

  // --------------------------------------------------------------------------
  // MAIN ANIMATION LOOP (dt <= 0.05 clamp)
  // --------------------------------------------------------------------------
  function mainLoop(now) {
    if (!state.lastFrameTs) state.lastFrameTs = now;
    var rawDt = (now - state.lastFrameTs) * 0.001;
    state.lastFrameTs = now;
    var dt = Math.min(Math.max(rawDt, 0), 0.05); // Strict dt <= 0.05 clamp
    state.totalTime += dt;

    // Phase 2 Night Resolution timeline + 2D canvas render
    if (state.phase === 'night') {
      state.nightAnimTime += dt;
      if (state.nightStage === 0 && state.nightAnimTime >= 1.2) {
        state.nightStage = 1;
      }
      if (state.nightStage === 1 && state.nightAnimTime >= 2.85) {
        state.nightStage = 2;
        triggerNightClimax();
      }
      if (state.nightStage === 2 && state.nightAnimTime >= 4.35) {
        state.nightStage = 3;
        finishNightAnimation();
      }
      renderCircleCanvas(dt);
    }

    // Phase 3 Discussion countdown timer
    if (state.phase === 'vote' && !state.voteResolved && el.modalHelp.classList.contains('hidden')) {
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
              window.RitualAudio.playTap(340);
            }
          }
          if (state.voteTimeLeft === 0) {
            el.voteTimer.textContent = '00:00';
            showToast('Waktu diskusi habis — segera tentukan siapa yang diusir!', 3800);
            if (window.RitualAudio) window.RitualAudio.playKnock(-0.8, 2);
          }
        }
      }
    }

    requestAnimationFrame(mainLoop);
  }

  // --------------------------------------------------------------------------
  // META-HORROR: VISIBILITY CHANGE & DYNAMIC TITLE
  // --------------------------------------------------------------------------
  function setupMetaHorror() {
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (state.phase !== 'setup' && state.phase !== 'ended') {
          state.tabLeftCount += 1;
          document.title = litCandleIndices().length <= 1
            ? 'Lilin terakhir hampir padam...'
            : 'Jangan tinggalkan lingkaran...';
        } else {
          document.title = 'Seseorang menunggu di lingkaran...';
        }
      } else {
        document.title = BASE_TITLE;
        if (state.phase !== 'setup' && state.phase !== 'ended') {
          showToast(
            state.tabLeftCount > 1
              ? 'Kau menoleh pergi lagi. Jumlah bayangan di ruangan bertambah satu.'
              : 'Jangan alihkan layar... sesuatu ikut masuk saat kau pergi barusan.',
            4200
          );
          if (window.RitualAudio) window.RitualAudio.playWhisper(-0.9, 0, 0.75, 0.7);
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // WIRE EVENTS & BOOTSTRAP
  // --------------------------------------------------------------------------
  function bindEvents() {
    // Player count buttons (3 / 4 / 5 / 6)
    var countBtns = document.querySelectorAll('.count-btn');
    for (var i = 0; i < countBtns.length; i++) {
      countBtns[i].addEventListener('click', function (ev) {
        state.playerCount = Number(ev.currentTarget.dataset.count) || 4;
        if (window.RitualAudio) window.RitualAudio.playTap(260);
        renderSetupInputs();
      });
    }

    // Solo + Bot quick toggle
    el.btnSoloBot.addEventListener('click', function () {
      state.soloMode = !state.soloMode;
      if (window.RitualAudio) window.RitualAudio.playTap(state.soloMode ? 310 : 210);
      renderSetupInputs();
    });

    // Start ritual
    el.btnStart.addEventListener('click', startNewGame);

    // Hold-to-reveal role button (touch + mouse via Pointer Events)
    el.btnRevealRole.addEventListener('pointerdown', startHoldReveal);
    el.btnRevealRole.addEventListener('pointerup', cancelHoldReveal);
    el.btnRevealRole.addEventListener('pointerleave', cancelHoldReveal);
    el.btnRevealRole.addEventListener('pointercancel', cancelHoldReveal);
    el.btnRevealRole.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    // Pass to next player
    el.btnPassNext.addEventListener('click', onPassNext);

    // Phase 2 -> Phase 3
    el.btnToDiscuss.addEventListener('click', function () {
      if (window.RitualAudio) window.RitualAudio.playTap(250);
      enterVotePhase();
    });

    // Phase 3 voting buttons
    el.btnConfirmVote.addEventListener('click', function () {
      if (!state.selectedSuspectId) return;
      resolveVote(false);
    });
    el.btnSkipVote.addEventListener('click', function () {
      resolveVote(true);
    });
    el.btnNextNight.addEventListener('click', function () {
      state.night += 1;
      if (window.RitualAudio) window.RitualAudio.playGamelan(0, 0.4, 0);
      beginPassPhase();
    });

    // Help / Panduan Modal
    el.btnHelp.addEventListener('click', function () {
      if (window.RitualAudio) window.RitualAudio.playTap(270);
      el.modalHelp.classList.remove('hidden');
    });
    el.btnCloseHelp.addEventListener('click', function () {
      el.modalHelp.classList.add('hidden');
    });
    el.btnResumeHelp.addEventListener('click', function () {
      el.modalHelp.classList.add('hidden');
    });
    el.btnBackSetup.addEventListener('click', returnToSetup);

    // Mute button
    el.btnMute.addEventListener('click', function () {
      saveData.muted = !saveData.muted;
      persistSave();
      syncMuteUI();
      if (!saveData.muted && window.RitualAudio) {
        window.RitualAudio.ensure();
        window.RitualAudio.playTap(300);
      }
    });

    // Replay buttons
    el.btnReplayWin.addEventListener('click', returnToSetup);
    el.btnReplayOver.addEventListener('click', returnToSetup);

    // WarungIndie parent mute hook
    if (window.WarungIndieSDK && window.WarungIndieSDK.onParentCommand) {
      window.WarungIndieSDK.onParentCommand('mute', function (muted) {
        saveData.muted = !!muted;
        persistSave();
        syncMuteUI();
      });
    }
  }

  function init() {
    loadSave();
    syncMuteUI();

    if (el.circleCanvas) {
      el.circleCanvas.width = 360;
      el.circleCanvas.height = 400;
      cctx = el.circleCanvas.getContext('2d');
    }

    if (window.HorrorFX) {
      if (window.HorrorFX.createDarkAdaptation) darkAdapt = window.HorrorFX.createDarkAdaptation();
      if (window.HorrorFX.createPeripheralController) peripheral = window.HorrorFX.createPeripheralController();
    }

    if (window.HorrorShare && window.HorrorShare.attachAuto) {
      window.HorrorShare.attachAuto({
        title: 'LINGKARAN LILIN (2–6 PEMAIN)',
        code: 'ARSIP #13',
        ghostKind: 'hooded_entity',
        storageKey: STORAGE_KEY
      });
    }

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
