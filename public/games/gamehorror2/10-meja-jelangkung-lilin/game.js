/* =========================================================
   MEJA JELANGKUNG: TARUHAN LILIN — Game Engine & Canvas AI
   Loop-3 Gold Standard | Zero External Dependencies
   ========================================================= */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'meja_jelangkung_v1';
  const ORIGINAL_TITLE = 'Meja Jelangkung: Taruhan Lilin';
  const AUDIO = global.RitualAudio;
  const FX = global.HorrorFX || null;
  const proAudio = (AUDIO && AUDIO.pro)
    ? AUDIO.pro
    : ((global.HorrorAudioPro && typeof global.HorrorAudioPro.create === 'function')
        ? global.HorrorAudioPro.create('kosan')
        : null);
  const darkAdapt = (FX && typeof FX.createDarkAdaptation === 'function')
    ? FX.createDarkAdaptation()
    : null;
  const peripheral = (FX && typeof FX.createPeripheralController === 'function')
    ? FX.createPeripheralController()
    : null;

  /* ---------------- ITEM CATALOG ---------------- */
  const ITEMS = {
    incense: {
      id: 'incense',
      name: 'Kemenyan',
      short: 'Intip Bilah',
      desc: 'Asap membuka rahasia bilah teratas.',
      svg: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="#78c8c0" stroke-width="1.8" stroke-linecap="round"><path d="M9 19h6l1.5-4h-9L9 19z"/><path d="M12 13c0-2.5 2-3 2-5.5S12 4 12 3"/><path d="M8.5 12.5c0-1.8 1.4-2.2 1.4-4"/></svg>'
    },
    salt: {
      id: 'salt',
      name: 'Garam Kasar',
      short: 'Lewati Lawan',
      desc: 'Mengikat dan melewati 1 giliran lawan.',
      svg: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="#d8e4ec" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="13" r="6.5" stroke-dasharray="2.5 3"/><circle cx="10" cy="12" r="1" fill="#d8e4ec"/><circle cx="14" cy="14" r="1" fill="#d8e4ec"/><circle cx="12" cy="9.5" r="0.9" fill="#d8e4ec"/></svg>'
    },
    mirror: {
      id: 'mirror',
      name: 'Cermin Retak',
      short: 'Balik Bilah',
      desc: 'Membalik sifat bilah teratas (Suci ↔ Kutukan).',
      svg: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="#b4a2e6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="10" rx="5.5" ry="6.5"/><path d="M12 16.5V21"/><path d="M9.5 6.5L13 10.5L10.5 13.5"/></svg>'
    },
    mantra: {
      id: 'mantra',
      name: 'Mantra Lilin',
      short: '2× Kerusakan',
      desc: 'Tarikan berikut memadamkan 2 lilin.',
      svg: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="#ff7a3d" stroke-width="1.8" stroke-linecap="round"><path d="M12 3c2.5 4.2 5 6.8 5 10.5a5 5 0 0 1-10 0C7 9.8 9.5 7.2 12 3z"/><path d="M12 10.5c1.2 1.8 2 3 2 4.3a2 2 0 0 1-4 0c0-1.3.8-2.5 2-4.3z" fill="#ff7a3d"/></svg>'
    }
  };
  const ITEM_KEYS = ['incense', 'salt', 'mirror', 'mantra'];

  /* ---------------- INDONESIAN TAUNTS & FLAVOR ---------------- */
  const TAUNTS = {
    deal: [
      '“Bilah sudah dikocok. Jangan gemetar saat memilih.”',
      '“Hitung baik-baik... salah langkah, lilinmu padam.”',
      '“Bambu ini mengingat setiap janji yang kau langgar.”',
      '“Tarik untukmu, atau sodorkan padaku... kita lihat siapa bertahan.”'
    ],
    playerSuciSelf: [
      '“Beruntung sekali... giliranmu masih menyala.”',
      '“Api kecilmu bertahan. Tarik lagi kalau berani.”',
      '“Hmph... bambu putih menunda gelapmu.”'
    ],
    playerKutukanSelf: [
      '“Hahaha... kau meniup lilinmu sendiri!”',
      '“Sumbu yang rapuh. Satu nyala lagi lenyap.”',
      '“Bau asap lilinmu... terasa manis sekali.”'
    ],
    entityHit: [
      '“Grrhh...! Berani-beraninya kau membakar lilinku!”',
      '“Tanganmu dingin... tapi keberuntunganmu tipis.”',
      '“Aghh—! Lilin merahku tidak padam tanpa balasan!”'
    ],
    entitySafeFromPlayer: [
      '“Bilah suci... terima kasih sudah menyerahkan giliranmu.”',
      '“Salah tebak. Sekarang mejaku yang bicara.”',
      '“Haha... kau memberiku kesempatan cuma-cuma.”'
    ],
    entityThink: [
      '“Hmm... aku bisa mencium mana yang berdarah.”',
      '“Sumbu mana yang akan padam malam ini?”',
      '“Tunggu sebentar... aku masih menghitung napasmu.”',
      '“Jangan bergerak. Aku sedang membaca kayu ini.”'
    ],
    entitySelfSuci: [
      '“Suci. Giliranku belum berakhir...”',
      '“Aman. Mari kita lanjutkan taruhannya.”'
    ],
    entitySelfKutukan: [
      '“Sial...! Bilah terkutuk ini menggigit tuannya!”',
      '“Hrrgh... bara api yang salah alamat.”'
    ],
    entityHitsPlayer: [
      '“Padamlah! Satu langkah lebih dekat ke gelap!”',
      '“Bilah kutukan untukmu. Rasakan dinginnya rumah ini.”',
      '“Lilinmu mengecil... kursimu mulai dingin.”'
    ],
    entityMissesPlayer: [
      '“Tch... bilah putih menyelamatkan lehermu.”',
      '“Belum waktunya rupanya. Giliranmu.”'
    ],
    idleTap: [
      '“Kenapa diam? Lilin tidak menunggu orang ragu.”',
      '“Suara ketukan ini... dari jariku, atau dari balik pintu?”',
      '“Pilih saja. Malam ini masih panjang.”'
    ]
  };

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /* ---------------- PERSISTENT SAVE ---------------- */
  function loadSave() {
    const fallback = { wins: 0, hardWins: 0, deaths: 0, bestStreak: 0, muted: false };
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        wins: Number(parsed.wins) || 0,
        hardWins: Number(parsed.hardWins) || 0,
        deaths: Number(parsed.deaths) || 0,
        bestStreak: Number(parsed.bestStreak) || 0,
        muted: Boolean(parsed.muted)
      };
    } catch (e) {
      return fallback;
    }
  }

  function writeSave(data) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) { /* ignore private mode */ }
  }

  /* ---------------- DOM REFERENCES ---------------- */
  const dom = {
    app: document.getElementById('app'),
    vignette: document.getElementById('vignette-overlay'),
    damageFlash: document.getElementById('damage-flash'),
    canvas: document.getElementById('table-canvas'),
    hudRound: document.getElementById('hud-round'),
    hudModeTag: document.getElementById('hud-mode-tag'),
    hudDeckCount: document.getElementById('hud-deck-count'),
    hudSuciLeft: document.getElementById('hud-suci-left'),
    hudKutukanLeft: document.getElementById('hud-kutukan-left'),
    turnIndicator: document.getElementById('turn-indicator'),
    entitySpeech: document.getElementById('entity-speech'),
    dealBanner: document.getElementById('deal-banner'),
    dealBannerTitle: document.getElementById('deal-banner-title'),
    dealBannerCounts: document.getElementById('deal-banner-counts'),
    dealBannerSub: document.getElementById('deal-banner-sub'),
    toastMsg: document.getElementById('toast-msg'),
    activeEffects: document.getElementById('active-effects'),
    revealedHistory: document.getElementById('revealed-history'),
    playerItems: document.getElementById('player-items'),
    entityInvSummary: document.getElementById('entity-inv-summary'),

    btnStart: document.getElementById('btn-start'),
    btnHardMode: document.getElementById('btn-hard-mode'),
    hardModeDesc: document.getElementById('hard-mode-desc'),
    btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    btnResumeHelp: document.getElementById('btn-resume-help'),
    btnMute: document.getElementById('btn-mute'),
    iconSoundOn: document.getElementById('icon-sound-on'),
    iconSoundOff: document.getElementById('icon-sound-off'),
    btnDrawSelf: document.getElementById('btn-draw-self'),
    btnDrawEntity: document.getElementById('btn-draw-entity'),
    btnRetry: document.getElementById('btn-retry'),
    btnReplay: document.getElementById('btn-replay'),
    btnKliwonContinue: document.getElementById('btn-kliwon-continue'),
    btnKliwonClaim: document.getElementById('btn-kliwon-claim'),

    screenStart: document.getElementById('screen-start'),
    modalHelp: document.getElementById('modal-help'),
    modalKliwon: document.getElementById('modal-kliwon'),
    screenGameover: document.getElementById('screen-gameover'),
    screenVictory: document.getElementById('screen-victory'),
    scareReturn: document.getElementById('scare-return'),
    scareReturnSub: document.getElementById('scare-return-sub'),

    startClockFlavor: document.getElementById('start-clock-flavor'),
    startMemoryFlavor: document.getElementById('start-memory-flavor'),
    startStats: document.getElementById('start-stats'),
    gameoverReason: document.getElementById('gameover-reason'),
    gameoverStats: document.getElementById('gameover-stats'),
    victoryBadge: document.getElementById('victory-badge'),
    victoryTitle: document.getElementById('victory-title'),
    victoryDesc: document.getElementById('victory-desc'),
    victoryStats: document.getElementById('victory-stats'),
    kliwonTitle: document.getElementById('kliwon-title'),
    kliwonDesc: document.getElementById('kliwon-desc')
  };

  const ctx = dom.canvas.getContext('2d');
  const CW = 360;
  const CH = 420;
  dom.canvas.width = CW;
  dom.canvas.height = CH;

  // Potato-phone safe rounded rect helper (no ctx.roundRect dependency)
  function pathRoundRect(c, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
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
  }

  /* ---------------- GAME STATE ---------------- */
  let save = loadSave();

  const state = {
    phase: 'start', // start | dealing | player_turn | animating | entity_turn | kliwon_choice | gameover | victory
    paused: false,
    hardMode: false,
    round: 1,
    maxRounds: 3,
    roundsCleared: 0,
    kliwonWinRecorded: false,

    playerMaxCandles: 2,
    playerCandles: 2,
    entityMaxCandles: 2,
    entityCandles: 2,
    damageTakenTotal: 0,
    slipsDrawnTotal: 0,
    itemsUsedTotal: 0,

    // Deck of { type: 'suci'|'kutukan', originalType: 'suci'|'kutukan', inverted: boolean }
    deck: [],
    revealedHistory: [],
    topInvertedUnknown: false,

    playerItems: [],
    entityItems: [],
    playerPeek: null, // null | 'suci' | 'kutukan'
    entityPeek: null, // null | 'suci' | 'kutukan'
    mantraActive: false,
    entitySkipped: false, // bound by player's salt
    playerSkipped: false, // bound by entity's salt

    // Game-clock scheduler & timers
    time: 0,
    tasks: [],
    idleTapTimer: 0,
    heartbeatTimer: 0,
    whisperTimer: 8.5,
    falseCueTimer: 16.0,
    infraSyncTimer: 0,
    lastTension: 0,
    snuffBlackout: 0,
    toastTimer: 0,
    hiddenAt: 0,

    // Visual / Canvas animation states
    entityTilt: 0,
    entityTiltTarget: 0,
    entityLunge: 0,
    entityHurt: 0,
    entityAngryGlow: 0,
    fingerTapAnim: 0,
    dealPreviewTimer: 0,
    dealPreviewSlips: [],
    incenseFx: 0,
    mirrorFx: 0,
    saltFx: 0,
    mantraFx: 0,
    slipAnim: null, // { target: 'player'|'entity', type: 'suci'|'kutukan', t: 0, dur: 1.05, flipped: false }
    particles: [],
    dustMotes: []
  };

  // Seed ambient dust motes
  for (let i = 0; i < 18; i++) {
    state.dustMotes.push({
      x: Math.random() * CW,
      y: Math.random() * CH,
      r: 0.7 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 6,
      vy: -3 - Math.random() * 7,
      a: 0.12 + Math.random() * 0.3
    });
  }

  /* ---------------- SCHEDULER (PAUSE-SAFE) ---------------- */
  function scheduleTask(delaySec, fn) {
    state.tasks.push({ remain: Math.max(0.01, delaySec), fn: fn });
  }

  function clearTasks() {
    state.tasks.length = 0;
  }

  /* ---------------- VISUAL FEEDBACK HELPERS ---------------- */
  function triggerShake(heavy) {
    dom.app.classList.remove('shake-light', 'shake-heavy');
    void dom.app.offsetWidth;
    dom.app.classList.add(heavy ? 'shake-heavy' : 'shake-light');
  }

  function triggerFlash(isDanger) {
    dom.damageFlash.classList.remove('flash-red', 'flash-suci');
    void dom.damageFlash.offsetWidth;
    dom.damageFlash.classList.add(isDanger ? 'flash-red' : 'flash-suci');
  }

  function showToast(msg, durSec) {
    dom.toastMsg.textContent = msg;
    dom.toastMsg.classList.remove('hidden');
    state.toastTimer = durSec || 2.1;
  }

  function setSpeech(text) {
    dom.entitySpeech.textContent = text;
  }

  function spawnParticles(x, y, color, count, speed, gravity, life) {
    for (let i = 0; i < count; i++) {
      if (state.particles.length >= 70) state.particles.shift();
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.85);
      state.particles.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 6,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - speed * 0.35,
        g: gravity,
        r: 1.8 + Math.random() * 2.8,
        color: color,
        life: life * (0.65 + Math.random() * 0.55),
        maxLife: life
      });
    }
  }

  function spawnCandleSmoke(side, candleIndex, maxCandles) {
    const pos = getCandlePos(side, candleIndex, maxCandles);
    for (let i = 0; i < 12; i++) {
      if (state.particles.length >= 70) state.particles.shift();
      state.particles.push({
        x: pos.x + (Math.random() - 0.5) * 6,
        y: pos.y - 26,
        vx: (Math.random() - 0.5) * 12,
        vy: -22 - Math.random() * 24,
        g: -4,
        r: 3 + Math.random() * 4.5,
        color: 'rgba(185,175,168,0.65)',
        life: 1.1 + Math.random() * 0.7,
        maxLife: 1.8
      });
    }
  }

  /* ---------------- CLOCK & META-HORROR ---------------- */
  function updateStartMeta() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const h = now.getHours();

    if (h >= 0 && h < 4) {
      dom.startClockFlavor.textContent = 'Pukul ' + hh + ':' + mm + '... waktu terbaik membuka meja taruhan.';
    } else if (h >= 4 && h < 6) {
      dom.startClockFlavor.textContent = 'Pukul ' + hh + ':' + mm + ' — subuh belum benar-benar tiba di rumah ini.';
    } else if (h >= 18) {
      dom.startClockFlavor.textContent = 'Pukul ' + hh + ':' + mm + ' — lampu teplok baru saja dinyalakan untukmu.';
    } else {
      dom.startClockFlavor.textContent = 'Pukul ' + hh + ':' + mm + ' — di dalam rumah tua ini, hari selalu tengah malam.';
    }

    // Returning player eerie memory
    if (save.deaths > 0 || save.wins > 0 || save.hardWins > 0) {
      let mem = '';
      if (save.hardWins > 0) {
        mem = 'Sosok itu masih mengingatmu dari Malam Kliwon (Rekor ' + save.bestStreak + ' babak).';
      } else if (save.deaths > save.wins) {
        mem = 'Lilinmu sudah padam ' + save.deaths + ' kali di meja ini. Sumbunya masih hangat.';
      } else if (save.wins > 0) {
        mem = 'Kau pernah lolos ' + save.wins + ' kali... kenapa kembali duduk di kursi yang sama?';
      }
      dom.startMemoryFlavor.textContent = mem;
      dom.startMemoryFlavor.classList.remove('hidden');

      dom.startStats.textContent =
        'Menang: ' + save.wins +
        ' • Kliwon: ' + save.hardWins +
        ' • Padam: ' + save.deaths +
        ' • Rekor Babak: ' + save.bestStreak;
      dom.startStats.classList.remove('hidden');
    } else {
      dom.startMemoryFlavor.classList.add('hidden');
      dom.startStats.classList.add('hidden');
    }

    syncMuteUI();
  }

  function syncMuteUI() {
    AUDIO.setMuted(save.muted);
    if (proAudio) proAudio.setMuted(save.muted);
    dom.iconSoundOn.classList.toggle('hidden', save.muted);
    dom.iconSoundOff.classList.toggle('hidden', !save.muted);
  }

  function computeTension() {
    if (state.phase === 'start') return 0.2;
    if (state.phase === 'victory') return 0.05;
    if (state.phase === 'gameover') return 0.85;

    let ten = state.round === 1 ? 0.16 : (state.round === 2 ? 0.34 : 0.48);
    if (state.hardMode) ten += 0.14;
    if (state.playerCandles <= 1) {
      ten = Math.max(ten + 0.32, 0.78);
    } else if (state.playerCandles === 2 && state.playerMaxCandles >= 3) {
      ten += 0.14;
    }
    if (state.entityCandles === 1) ten += 0.1;
    if (state.mantraActive) ten += 0.22;
    if (state.entityAngryGlow > 0.05) ten += state.entityAngryGlow * 0.16;
    if (state.slipAnim) ten += 0.12;
    return Math.max(0, Math.min(1, ten));
  }

  /* ---------------- ROUND & DEAL SETUP ---------------- */
  function startNewGame() {
    AUDIO.unlock();
    if (proAudio) {
      proAudio.ensure(AUDIO.ctx);
      proAudio.setMuted(save.muted);
    }
    AUDIO.startAmbient();
    AUDIO.playGamelanSting('deal');

    clearTasks();
    if (peripheral) peripheral.reset();
    state.paused = false;
    state.round = 1;
    state.roundsCleared = 0;
    state.kliwonWinRecorded = false;
    state.damageTakenTotal = 0;
    state.slipsDrawnTotal = 0;
    state.itemsUsedTotal = 0;
    state.snuffBlackout = 0;
    state.whisperTimer = 9.0;
    state.falseCueTimer = 14.0 + Math.random() * 8.0;
    state.particles.length = 0;
    state.slipAnim = null;

    dom.screenStart.classList.add('hidden');
    dom.screenGameover.classList.add('hidden');
    dom.screenVictory.classList.add('hidden');
    dom.modalHelp.classList.add('hidden');
    dom.modalKliwon.classList.add('hidden');

    document.title = ORIGINAL_TITLE;
    setupRound(1);
  }

  function setupRound(roundNum) {
    clearTasks();
    state.round = roundNum;
    state.phase = 'dealing';
    state.playerItems = [];
    state.entityItems = [];
    state.playerPeek = null;
    state.entityPeek = null;
    state.mantraActive = false;
    state.entitySkipped = false;
    state.playerSkipped = false;
    state.topInvertedUnknown = false;
    state.entityTiltTarget = 0;
    state.entityAngryGlow = 0;

    if (state.hardMode) {
      state.playerMaxCandles = 4;
      state.entityMaxCandles = 4;
    } else {
      // Babak 1: 2 candles, Babak 2: 3 candles, Babak 3: 4 candles
      const c = Math.min(4, roundNum + 1);
      state.playerMaxCandles = c;
      state.entityMaxCandles = c;
    }

    state.playerCandles = state.playerMaxCandles;
    state.entityCandles = state.entityMaxCandles;

    const roundLabel = state.hardMode
      ? 'KLIWON • B' + roundNum
      : 'BABAK ' + roundNum + '/3';
    dom.hudRound.textContent = roundLabel;
    dom.hudModeTag.classList.toggle('hidden', !state.hardMode);

    updateUI();
    dealNewChamber('player', true);
  }

  function dealNewChamber(nextTurnOwner, isRoundStart) {
    state.phase = 'dealing';
    state.playerPeek = null;
    state.entityPeek = null;
    state.mantraActive = false;
    state.topInvertedUnknown = false;
    state.revealedHistory = [];

    // Choose fair, escalating chamber size
    let suciCount = 2;
    let kutukanCount = 1;

    if (state.hardMode) {
      const total = 5 + Math.floor(Math.random() * 4); // 5..8 slips
      kutukanCount = Math.max(2, Math.min(total - 2, Math.round(total * 0.5) + (Math.random() < 0.35 ? 1 : 0)));
      suciCount = total - kutukanCount;
    } else if (state.round === 1) {
      const combos = [[2, 1], [2, 2], [3, 1], [3, 2]];
      const c = pick(combos);
      suciCount = c[0];
      kutukanCount = c[1];
    } else if (state.round === 2) {
      const combos = [[3, 2], [3, 3], [2, 3], [4, 2]];
      const c = pick(combos);
      suciCount = c[0];
      kutukanCount = c[1];
    } else {
      const combos = [[3, 3], [4, 3], [3, 4], [4, 4]];
      const c = pick(combos);
      suciCount = c[0];
      kutukanCount = c[1];
    }

    // Build & Fisher-Yates shuffle deck
    const deck = [];
    for (let i = 0; i < suciCount; i++) {
      deck.push({ type: 'suci', originalType: 'suci', inverted: false });
    }
    for (let i = 0; i < kutukanCount; i++) {
      deck.push({ type: 'kutukan', originalType: 'kutukan', inverted: false });
    }
    // Keep ordered copy for visible preview fan before shuffle
    state.dealPreviewSlips = deck.map(function (s) { return s.type; });

    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = deck[i];
      deck[i] = deck[j];
      deck[j] = tmp;
    }
    state.deck = deck;

    // Grant tactical items (up to 4 max per side)
    const playerGrant = state.hardMode ? 3 : (state.round === 3 ? 3 : 2);
    const entityGrant = state.hardMode ? 3 : (state.round === 1 ? 0 : (state.round === 2 ? 2 : 3));

    grantItems(state.playerItems, playerGrant);
    grantItems(state.entityItems, entityGrant);

    // Show announcement banner + preview fan on canvas
    state.dealPreviewTimer = 2.15;
    dom.dealBannerTitle.textContent = isRoundStart
      ? (state.hardMode ? 'TARUHAN KLIWON — BABAK ' + state.round : 'BABAK ' + state.round + ' DIMULAI')
      : 'BILAH HABIS — PEMBAGIAN BARU';
    dom.dealBannerCounts.innerHTML =
      '<span style="color:#efe6d0">' + suciCount + ' BILAH SUCI</span> &nbsp;•&nbsp; ' +
      '<span style="color:#ff6e66">' + kutukanCount + ' BILAH KUTUKAN</span>';
    dom.dealBannerSub.textContent = entityGrant > 0
      ? '+' + playerGrant + ' Barang Ritual dibagikan ke meja...'
      : 'Hafalkan jumlahnya. Bilah dibalik & dikocok...';
    dom.dealBanner.classList.remove('hidden');

    AUDIO.playSlipSlide();
    scheduleTask(0.28, function () { AUDIO.playWoodTap(-0.25, false); });
    scheduleTask(0.55, function () { AUDIO.playWoodTap(0.25, false); });
    setSpeech(pick(TAUNTS.deal));
    updateUI();

    scheduleTask(2.15, function () {
      dom.dealBanner.classList.add('hidden');
      AUDIO.playSlipSlide();
      beginTurn(nextTurnOwner || 'player');
    });
  }

  function grantItems(targetList, count) {
    for (let i = 0; i < count; i++) {
      if (targetList.length >= 4) break;
      // Slight bias against 3 identical items in hand
      let chosen = pick(ITEM_KEYS);
      const sameCount = targetList.filter(function (x) { return x === chosen; }).length;
      if (sameCount >= 2) {
        chosen = pick(ITEM_KEYS);
      }
      targetList.push(chosen);
    }
  }

  /* ---------------- TURN FLOW ---------------- */
  function beginTurn(owner) {
    if (state.phase === 'gameover' || state.phase === 'victory' || state.phase === 'kliwon_choice') return;

    if (state.deck.length === 0) {
      dealNewChamber(owner, false);
      return;
    }

    state.idleTapTimer = 0;

    if (owner === 'player') {
      if (state.playerSkipped) {
        state.playerSkipped = false;
        showToast('Taburan garam Sosok mengikatmu — giliran dilewati!', 2.0);
        AUDIO.playSalt();
        setSpeech('“Garamku menahan tanganmu. Giliranku lagi...”');
        updateUI();
        scheduleTask(1.1, function () { beginTurn('entity'); });
        return;
      }
      state.phase = 'player_turn';
      state.entityTiltTarget = 0;
      updateUI();
    } else {
      if (state.entitySkipped) {
        state.entitySkipped = false;
        showToast('Garam Kasar mengikat Sosok — giliranmu berlanjut!', 2.0);
        AUDIO.playSalt();
        setSpeech('“Grrhh... garam kasar ini membakar tanganku!”');
        state.entityHurt = 0.45;
        updateUI();
        scheduleTask(1.0, function () { beginTurn('player'); });
        return;
      }
      state.phase = 'entity_turn';
      state.entityTiltTarget = (Math.random() > 0.5 ? 1 : -1) * 0.14;
      setSpeech(pick(TAUNTS.entityThink));
      updateUI();
      scheduleTask(0.95, entityThinkStep);
    }
  }

  /* ---------------- ITEM USAGE ---------------- */
  function usePlayerItem(slotIndex) {
    if (state.phase !== 'player_turn' || state.paused) return;
    const itemId = state.playerItems[slotIndex];
    if (!itemId || state.deck.length === 0) return;

    if (itemId === 'incense' && state.playerPeek !== null) {
      showToast('Asap kemenyan sudah menyingkap bilah teratas.');
      return;
    }
    if (itemId === 'salt' && state.entitySkipped) {
      showToast('Sosok sudah terikat taburan garam!');
      return;
    }
    if (itemId === 'mantra' && state.mantraActive) {
      showToast('Mantra Lilin sudah berkobar (2× kerusakan)!');
      return;
    }

    // Consume item
    state.playerItems.splice(slotIndex, 1);
    state.itemsUsedTotal++;
    applyItemEffect('player', itemId);
    updateUI();
  }

  function applyItemEffect(actor, itemId) {
    const isPlayer = actor === 'player';
    const topSlip = state.deck[0];

    if (itemId === 'incense') {
      AUDIO.playIncense();
      state.incenseFx = 1.6;
      spawnParticles(CW * 0.5, 224, 'rgba(130, 222, 212, 0.85)', 14, 34, -14, 1.0);
      if (isPlayer) {
        state.playerPeek = topSlip.type;
        const label = topSlip.type === 'kutukan' ? 'KUTUKAN (MERAH)' : 'SUCI (PUTIH)';
        showToast('Asap Kemenyan berbisik: Bilah teratas ' + label + '!', 2.6);
        setSpeech('“Asap itu membocorkan rahasia meja... pintar.”');
      } else {
        state.entityPeek = topSlip.type;
        state.entityTiltTarget = -0.18;
        showToast('Sosok membakar Kemenyan dan mengintip bilah teratas...', 1.9);
        setSpeech('“Hmm... asapnya bicara padaku. Aku tahu isinya.”');
      }
    } else if (itemId === 'salt') {
      AUDIO.playSalt();
      state.saltFx = 1.3;
      if (isPlayer) {
        state.entitySkipped = true;
        spawnParticles(CW * 0.5, 166, 'rgba(230, 240, 248, 0.9)', 18, 48, 12, 0.8);
        showToast('Garam Kasar ditabur! Giliran Sosok berikutnya dilewati.', 2.2);
        setSpeech('“Tch... garam pasar! Kau mengikat langkahku.”');
      } else {
        state.playerSkipped = true;
        spawnParticles(CW * 0.5, 318, 'rgba(230, 240, 248, 0.9)', 18, 48, 12, 0.8);
        showToast('Sosok menabur Garam Kasar! Giliranmu berikutnya terikat!', 2.1);
        setSpeech('“Duduk diamlah. Garam ini menahan giliranmu.”');
      }
    } else if (itemId === 'mirror') {
      AUDIO.playMirror();
      state.mirrorFx = 1.25;
      spawnParticles(CW * 0.5, 224, 'rgba(195, 178, 250, 0.92)', 16, 56, 10, 0.75);

      const wasKnownByPlayer = state.playerPeek !== null || isDeckCertain();
      topSlip.type = topSlip.type === 'suci' ? 'kutukan' : 'suci';
      topSlip.inverted = !topSlip.inverted;

      if (state.playerPeek !== null) {
        state.playerPeek = topSlip.type;
      }
      if (state.entityPeek !== null) {
        state.entityPeek = topSlip.type;
      }
      if (!wasKnownByPlayer) {
        state.topInvertedUnknown = true;
      }

      if (isPlayer) {
        if (state.playerPeek !== null) {
          showToast('Cermin Retak membalik bilah menjadi ' + (state.playerPeek === 'kutukan' ? 'KUTUKAN!' : 'SUCI!'), 2.4);
        } else {
          showToast('Cermin Retak membalik sifat bilah teratas!', 2.2);
        }
        setSpeech('“Cermin tua itu memelintir nasib... menarik.”');
      } else {
        showToast('Sosok mengangkat Cermin Retak — bilah teratas dibalik!', 2.1);
        setSpeech('“Apa yang putih jadi merah... atau sebaliknya.”');
      }
    } else if (itemId === 'mantra') {
      AUDIO.playMantra();
      state.mantraActive = true;
      state.mantraFx = 1.4;
      state.entityAngryGlow = 0.75;
      spawnParticles(CW * 0.5, 224, 'rgba(255, 118, 52, 0.95)', 20, 62, -18, 0.85);
      AUDIO.vibrate([35, 30, 50], function () { triggerShake(false); });
      if (isPlayer) {
        showToast('Mantra Lilin berkobar! Tarikan berikutnya = 2× Kerusakan!', 2.3);
        setSpeech('“Api berlipat ganda... awas kalau mengenai dirimu sendiri.”');
      } else {
        if (proAudio) proAudio.playVocalHorror('guttural_groan', 0, 0.1, -0.5, 0.95);
        showToast('Sosok merapal Mantra Lilin! Kerusakan berikutnya 2×!', 2.1);
        setSpeech('“Dua lilin sekaligus. Mari kita lihat seberapa terang nyawamu.”');
      }
    }
  }

  function isDeckCertain() {
    let s = 0;
    let k = 0;
    for (let i = 0; i < state.deck.length; i++) {
      if (state.deck[i].type === 'suci') s++;
      else k++;
    }
    return s === 0 || k === 0;
  }

  /* ---------------- DRAW RESOLUTION ---------------- */
  function executeDraw(actor, target) {
    if (state.deck.length === 0) return;

    state.phase = 'animating';
    const slip = state.deck.shift();
    state.slipsDrawnTotal++;

    // Clear per-slip peek & unknown inversion flag now that it's being revealed
    state.playerPeek = null;
    state.entityPeek = null;
    state.topInvertedUnknown = false;

    const damage = state.mantraActive ? 2 : 1;
    state.mantraActive = false;

    // Dramatic vacuum silence right before doubled-damage Mantra draw or final round draw!
    if (damage > 1 || state.round >= state.maxRounds || state.hardMode) {
      if (proAudio) {
        proAudio.triggerVacuumSilence(1.2, AUDIO.ambientGain);
      }
      AUDIO.cutAmbientSilence(1200);
    } else if (slip.type === 'kutukan' || state.playerCandles === 1 || state.entityCandles === 1) {
      AUDIO.cutAmbientSilence(950);
    }

    AUDIO.playSlipSlide();
    if (actor === 'entity') {
      state.entityLunge = target === 'player' ? 1.0 : 0.45;
    }

    // Start 2D canvas flip animation
    state.slipAnim = {
      actor: actor,
      target: target,
      type: slip.type,
      t: 0,
      dur: 1.05,
      revealed: false
    };

    updateUI();

    // Mid-animation reveal beat
    scheduleTask(0.46, function () {
      if (state.slipAnim) state.slipAnim.revealed = true;
      state.revealedHistory.push(slip.type);
      AUDIO.playSlipReveal(slip.type === 'kutukan');

      const destY = target === 'player' ? 305 : 162;
      if (slip.type === 'kutukan') {
        spawnParticles(CW * 0.5, destY, 'rgba(255, 68, 52, 0.95)', 22, 85, 25, 0.85);
        resolveCandleDamage(actor, target, damage);
      } else {
        spawnParticles(CW * 0.5, destY, 'rgba(250, 224, 155, 0.92)', 16, 54, -10, 0.75);
        triggerFlash(false);
        resolveSafeOutcome(actor, target);
      }
      updateUI();
    });

    // Post-animation turn transition
    scheduleTask(1.38, function () {
      state.slipAnim = null;
      state.entityLunge = 0;

      // Check victory / defeat first
      if (state.playerCandles <= 0) {
        triggerGameOver(actor === 'player');
        return;
      }
      if (state.entityCandles <= 0) {
        handleEntityDefeated();
        return;
      }

      // Determine next turn owner (Buckshot Roulette momentum rule)
      let nextOwner;
      if (slip.type === 'suci' && actor === target) {
        // Drew Suci for self -> BONUS TURN!
        nextOwner = actor;
      } else {
        // Otherwise turn passes to opponent (salt skip checked inside beginTurn)
        nextOwner = actor === 'player' ? 'entity' : 'player';
      }

      beginTurn(nextOwner);
    });
  }

  function resolveCandleDamage(actor, target, damage) {
    AUDIO.playCandleSnuff(damage > 1);

    if (target === 'player') {
      const actualDmg = Math.min(state.playerCandles, damage);
      for (let i = 0; i < actualDmg; i++) {
        const idx = state.playerCandles - 1 - i;
        spawnCandleSmoke('player', idx, state.playerMaxCandles);
      }
      state.playerCandles = Math.max(0, state.playerCandles - damage);
      state.damageTakenTotal += actualDmg;

      // Dramatic sudden pitch-black plunge & slow eye dark adaptation back to remaining candlelight!
      if (darkAdapt) darkAdapt.triggerFlash(1.0);
      state.snuffBlackout = damage > 1 ? 0.34 : 0.22;

      if (state.playerCandles === 1) {
        state.whisperTimer = 9.0 + Math.random() * 5.0;
        scheduleTask(0.85, function () {
          if (state.phase !== 'gameover' && state.phase !== 'victory' && state.playerCandles === 1 && proAudio) {
            const side = Math.random() < 0.5 ? -0.9 : 0.9;
            proAudio.playVocalHorror('whisper_close', side, 0, 0.7, 0.92);
          }
        });
      }

      triggerFlash(true);
      AUDIO.vibrate(damage > 1 ? [90, 45, 130] : [80, 40, 70], function () {
        triggerShake(true);
      });

      if (actor === 'player') {
        setSpeech(pick(TAUNTS.playerKutukanSelf));
        showToast('BILAH KUTUKAN! -' + actualDmg + ' Lilin Nyawamu padam!', 1.8);
      } else {
        setSpeech(pick(TAUNTS.entityHitsPlayer));
        showToast('Sosok membakarmu! -' + actualDmg + ' Lilin Nyawa padam!', 1.8);
      }
    } else {
      const actualDmg = Math.min(state.entityCandles, damage);
      for (let i = 0; i < actualDmg; i++) {
        const idx = state.entityCandles - 1 - i;
        spawnCandleSmoke('entity', idx, state.entityMaxCandles);
      }
      state.entityCandles = Math.max(0, state.entityCandles - damage);
      state.entityHurt = 1.0;
      state.entityAngryGlow = 1.0;

      // Subtle dark dip when entity's crimson candle snuffs out + 3-formant guttural groan
      if (darkAdapt) darkAdapt.triggerFlash(0.55);
      AUDIO.playEntityGroan(true);
      if (proAudio) proAudio.playVocalHorror('guttural_groan', 0, 0.1, -0.5, damage > 1 ? 1.05 : 0.9);
      AUDIO.vibrate([45, 30, 60], function () { triggerShake(false); });

      if (actor === 'player') {
        setSpeech(pick(TAUNTS.entityHit));
        showToast('KUTUKAN MENGENAI SOSOK! -' + actualDmg + ' Lilin Merah padam!', 1.8);
      } else {
        setSpeech(pick(TAUNTS.entitySelfKutukan));
        showToast('Sosok menarik Kutukan sendiri! -' + actualDmg + ' Lilin Merah!', 1.8);
      }
    }
  }

  function resolveSafeOutcome(actor, target) {
    if (actor === 'player' && target === 'player') {
      setSpeech(pick(TAUNTS.playerSuciSelf));
      showToast('BILAH SUCI! Lilin aman + BONUS GILIRAN!', 1.7);
    } else if (actor === 'player' && target === 'entity') {
      setSpeech(pick(TAUNTS.entitySafeFromPlayer));
      showToast('Bilah Suci — Sosok tak terluka. Giliran berpindah.', 1.7);
    } else if (actor === 'entity' && target === 'entity') {
      setSpeech(pick(TAUNTS.entitySelfSuci));
      showToast('Sosok menarik Bilah Suci — Bonus Giliran Sosok!', 1.6);
    } else {
      setSpeech(pick(TAUNTS.entityMissesPlayer));
      showToast('Bilah Suci! Lilinmu selamat!', 1.7);
    }
  }

  /* ---------------- SMART ENTITY AI ---------------- */
  function entityThinkStep() {
    if (state.phase !== 'entity_turn' || state.paused) return;
    if (state.deck.length === 0) {
      dealNewChamber('entity', false);
      return;
    }

    // Count remaining slips fairly (AI only counts deck composition, never hidden order unless peeked)
    let remSuci = 0;
    let remKutukan = 0;
    for (let i = 0; i < state.deck.length; i++) {
      if (state.deck[i].type === 'suci') remSuci++;
      else remKutukan++;
    }
    const total = state.deck.length;
    const pKutukan = remKutukan / total;
    const knownTop = state.entityPeek || (remSuci === 0 ? 'kutukan' : (remKutukan === 0 ? 'suci' : null));

    const canUseItems = state.hardMode || state.round >= 2;

    if (canUseItems && state.entityItems.length > 0) {
      // 1. Use Kemenyan if uncertain
      const idxIncense = state.entityItems.indexOf('incense');
      if (idxIncense !== -1 && knownTop === null && total > 1) {
        state.entityItems.splice(idxIncense, 1);
        applyItemEffect('entity', 'incense');
        updateUI();
        scheduleTask(1.05, entityThinkStep);
        return;
      }

      // 2. If knows top is SUCI and holds Cermin Retak -> flip into guaranteed KUTUKAN and attack!
      const idxMirror = state.entityItems.indexOf('mirror');
      if (idxMirror !== -1 && knownTop === 'suci') {
        const shouldFlip = state.hardMode || state.playerCandles <= 2 || state.entityItems.indexOf('mantra') !== -1 || Math.random() < 0.72;
        if (shouldFlip) {
          state.entityItems.splice(idxMirror, 1);
          applyItemEffect('entity', 'mirror');
          updateUI();
          scheduleTask(1.05, entityThinkStep);
          return;
        }
      }

      // 3. Use Garam Kasar to chain turns when confident or low HP
      const idxSalt = state.entityItems.indexOf('salt');
      if (idxSalt !== -1 && !state.playerSkipped && total >= 2 && (knownTop === 'kutukan' || pKutukan >= 0.5 || state.entityCandles === 1)) {
        state.entityItems.splice(idxSalt, 1);
        applyItemEffect('entity', 'salt');
        updateUI();
        scheduleTask(1.0, entityThinkStep);
        return;
      }

      // 4. Use Mantra Lilin when attacking with known Kutukan or high odds
      const idxMantra = state.entityItems.indexOf('mantra');
      if (idxMantra !== -1 && !state.mantraActive && state.playerCandles >= 2 && (knownTop === 'kutukan' || pKutukan >= 0.68)) {
        state.entityItems.splice(idxMantra, 1);
        applyItemEffect('entity', 'mantra');
        updateUI();
        scheduleTask(1.05, entityThinkStep);
        return;
      }
    }

    // Choose target: 'player' (attack) vs 'entity' (draw self for bonus turn)
    let target = 'player';

    if (knownTop === 'kutukan') {
      target = 'player';
    } else if (knownTop === 'suci') {
      target = 'entity';
    } else {
      // Probabilistic decision (slightly more fallible in Normal Babak 1, sharp in Babak 2-3 & Kliwon)
      const noise = (!state.hardMode && state.round === 1) ? (Math.random() - 0.5) * 0.24 : (Math.random() - 0.5) * 0.08;
      if (pKutukan + noise >= 0.52) {
        target = 'player';
      } else {
        target = 'entity';
      }
    }

    AUDIO.playWoodTap(0.15, true);
    state.fingerTapAnim = 1.0;

    if (target === 'player') {
      setSpeech('“Bilah ini untukmu...”');
    } else {
      setSpeech('“Aku tarik sendiri bilah ini...”');
    }

    scheduleTask(0.52, function () {
      executeDraw('entity', target);
    });
  }

  /* ---------------- ROUND CLEAR, VICTORY & GAME OVER ---------------- */
  function handleEntityDefeated() {
    state.roundsCleared++;
    if (state.roundsCleared > save.bestStreak) {
      save.bestStreak = state.roundsCleared;
      writeSave(save);
    }

    if (state.hardMode) {
      if (state.round >= 3) {
        if (!state.kliwonWinRecorded) {
          state.kliwonWinRecorded = true;
          save.hardWins++;
          writeSave(save);
        }
        state.phase = 'kliwon_choice';
        AUDIO.playGamelanSting('victory');
        dom.kliwonTitle.textContent = 'BABAK ' + state.round + ' KLIWON TAKLUK!';
        dom.kliwonDesc.textContent =
          'Runtutan saat ini: ' + state.roundsCleared + ' Babak (Rekor: ' + save.bestStreak + '). ' +
          'Bawa jiwamu pulang sekarang, atau teruskan taruhan tanpa batas?';
        dom.modalKliwon.classList.remove('hidden');
        updateUI();
        return;
      }

      // Advance to Babak 2 / 3 in Kliwon
      AUDIO.playGamelanSting('deal');
      showToast('Lilin Merah Sosok padam! Memasuki Babak ' + (state.round + 1) + '...', 2.1);
      setSpeech('“Belum selesai... malam Kliwon masih menagihmu.”');
      scheduleTask(2.0, function () { setupRound(state.round + 1); });
      return;
    }

    // Normal mode (3 Babak Ritual)
    if (state.round < state.maxRounds) {
      AUDIO.playGamelanSting('deal');
      showToast('Babak ' + state.round + ' dimenangkan! Lilin dinyalakan ulang...', 2.1);
      setSpeech('“Satu babak kau menang... tapi api di babak berikutnya lebih kejam.”');
      scheduleTask(2.1, function () { setupRound(state.round + 1); });
    } else {
      triggerVictory();
    }
  }

  function triggerGameOver(selfInflicted) {
    state.phase = 'gameover';
    clearTasks();
    save.deaths++;
    writeSave(save);

    AUDIO.playGamelanSting('gameover');
    AUDIO.playEntityGroan(false);
    if (proAudio) {
      proAudio.playVocalHorror('shriek_scare', 0, 0, -0.2, 1.0);
      proAudio.setInfrasound(0.22);
    }
    if (FX && typeof FX.triggerCinematicScare === 'function') {
      FX.triggerCinematicScare({ kind: 'hooded_entity', durationMs: 880 });
    }
    AUDIO.vibrate([120, 40, 180], function () { triggerShake(true); });
    document.title = 'Lilinmu sudah padam...';

    dom.gameoverReason.textContent = selfInflicted
      ? 'Tanganmu sendiri menarik bilah kutukan terakhir. Asap tipis naik dari sumbumu yang mati, sementara sosok di seberang tersenyum dalam gelap.'
      : 'Sosok berkerudung menyodorkan kutukan terakhir tepat ke dadamu. Pintu rumah terkunci dari luar — kursimu kini kosong.';

    dom.gameoverStats.innerHTML =
      'Mode: <strong>' + (state.hardMode ? 'Taruhan Kliwon' : 'Ritual Standar') + '</strong><br>' +
      'Bertahan hingga: <strong>Babak ' + state.round + '</strong> (' + state.roundsCleared + ' babak selesai)<br>' +
      'Bilah ditarik: <strong>' + state.slipsDrawnTotal + '</strong> • Barang dipakai: <strong>' + state.itemsUsedTotal + '</strong>';

    dom.screenGameover.classList.remove('hidden');
    updateUI();
  }

  function triggerVictory() {
    state.phase = 'victory';
    clearTasks();

    if (!state.hardMode) {
      save.wins++;
      writeSave(save);
    }

    AUDIO.playGamelanSting('victory');
    if (proAudio) proAudio.setInfrasound(0);
    document.title = 'Subuh — Lilin Tetap Menyala';

    const flawless = state.damageTakenTotal === 0;

    if (flawless) {
      dom.victoryBadge.textContent = state.hardMode ? 'ENDING SEMPURNA • KLIWON' : 'ENDING SEMPURNA (2/2)';
      dom.victoryTitle.textContent = 'MENANG TANPA TERLUKA';
      dom.victoryDesc.textContent =
        'Tak satu pun Lilin Nyawamu pernah padam! Sang Penjaga Meja menundukkan kerudungnya dalam bungkam, seluruh lilin merahnya retak berkeping, dan namamu terhapus selamanya dari kitab taruhan.';
    } else {
      dom.victoryBadge.textContent = state.hardMode ? 'KEMENANGAN TARUHAN KLIWON' : 'ENDING UTAMA (1/2)';
      dom.victoryTitle.textContent = 'LILIN TETAP MENYALA';
      dom.victoryDesc.textContent =
        'Cahaya subuh menerobos celah papan kayu lapuk. Meski beberapa lilinmu sempat padam oleh kutukan, nyala terakhirmu bertahan hingga sosok berkerudung hitam luruh menjadi abu kemenyan.';
    }

    dom.victoryStats.innerHTML =
      'Mode: <strong>' + (state.hardMode ? 'Taruhan Kliwon (Endless/Hard)' : 'Ritual Standar (3 Babak)') + '</strong><br>' +
      'Babak Ditaklukkan: <strong>' + state.roundsCleared + '</strong> • Lilin Padam: <strong>' + state.damageTakenTotal + '</strong><br>' +
      'Total Menang: <strong>' + save.wins + '</strong> • Rekor Babak: <strong>' + save.bestStreak + '</strong>';

    dom.screenVictory.classList.remove('hidden');
    updateUI();
  }

  /* ---------------- UI SYNCHRONIZATION ---------------- */
  function updateUI() {
    // Remaining deck counts (honest without leaking unknown Mirror flips)
    let origSuci = 0;
    let origKutukan = 0;
    for (let i = 0; i < state.deck.length; i++) {
      const s = state.deck[i];
      const shownType = (state.topInvertedUnknown && i === 0) ? s.originalType : s.type;
      if (shownType === 'suci') origSuci++;
      else origKutukan++;
    }

    dom.hudDeckCount.textContent = 'Sisa ' + state.deck.length;
    dom.hudSuciLeft.textContent = state.topInvertedUnknown ? origSuci + '~' : String(origSuci);
    dom.hudKutukanLeft.textContent = state.topInvertedUnknown ? origKutukan + '~' : String(origKutukan);

    // Turn pill
    const isPlayerActive = state.phase === 'player_turn';
    dom.turnIndicator.textContent = isPlayerActive
      ? 'GILIRANMU'
      : (state.phase === 'entity_turn' ? 'GILIRAN SOSOK' : 'RITUAL');
    dom.turnIndicator.className = 'turn-pill ' + (isPlayerActive ? 'turn-player' : 'turn-entity');

    // Danger vignette at 1 candle
    const lowDanger = state.playerCandles === 1 && state.phase !== 'start' && state.phase !== 'victory';
    dom.vignette.classList.toggle('danger-low', lowDanger);

    // Active status chips
    const chips = [];
    if (state.mantraActive) {
      chips.push('<span class="effect-chip chip-mantra">MANTRA 2×</span>');
    }
    if (state.entitySkipped) {
      chips.push('<span class="effect-chip chip-salt">SOSOK TERIKAT</span>');
    }
    if (state.playerSkipped) {
      chips.push('<span class="effect-chip chip-salt">KAMU TERIKAT</span>');
    }
    if (state.playerPeek === 'suci') {
      chips.push('<span class="effect-chip chip-peek-suci">ASAP: SUCI</span>');
    } else if (state.playerPeek === 'kutukan') {
      chips.push('<span class="effect-chip chip-peek-kutukan">ASAP: KUTUKAN</span>');
    }
    if (chips.length === 0) {
      chips.push('<span class="chip-idle">Meja tenang...</span>');
    }
    dom.activeEffects.innerHTML = chips.join('');

    // Revealed history pips
    if (state.revealedHistory.length === 0) {
      dom.revealedHistory.innerHTML = '<span class="hist-label">Belum terbuka</span>';
    } else {
      let html = '<span class="hist-label">Terbuka:</span>';
      const maxShow = Math.min(8, state.revealedHistory.length);
      for (let i = state.revealedHistory.length - maxShow; i < state.revealedHistory.length; i++) {
        const cls = state.revealedHistory[i] === 'kutukan' ? 'hist-kutukan' : 'hist-suci';
        html += '<span class="hist-pip ' + cls + '"></span>';
      }
      dom.revealedHistory.innerHTML = html;
    }

    // Entity inventory summary
    if (state.entityItems.length === 0) {
      dom.entityInvSummary.textContent = 'Sosok: tidak pegang barang';
    } else {
      const names = state.entityItems.map(function (id) { return ITEMS[id].name.split(' ')[0]; });
      dom.entityInvSummary.textContent = 'Sosok (' + state.entityItems.length + '): ' + names.join(', ');
    }

    // Render 4 Player Inventory Slots
    const canAct = state.phase === 'player_turn' && !state.paused && state.deck.length > 0;
    let slotsHtml = '';
    for (let i = 0; i < 4; i++) {
      const itemId = state.playerItems[i];
      if (!itemId) {
        slotsHtml += '<button class="item-slot empty" type="button" disabled><span class="item-name">Kosong</span></button>';
      } else {
        const item = ITEMS[itemId];
        slotsHtml +=
          '<button class="item-slot type-' + item.id + '" type="button" data-slot="' + i + '"' +
          (canAct ? '' : ' disabled') + ' title="' + item.desc + '">' +
          '<span class="item-icon">' + item.svg + '</span>' +
          '<span class="item-name">' + item.name + '</span>' +
          '<span class="item-hint">' + item.short + '</span>' +
          '</button>';
      }
    }
    dom.playerItems.innerHTML = slotsHtml;

    dom.btnDrawSelf.disabled = !canAct;
    dom.btnDrawEntity.disabled = !canAct;
  }

  /* ---------------- CANVAS 2D SCENE RENDERER ---------------- */
  function getCandlePos(side, index, maxCandles) {
    const spread = maxCandles <= 2 ? 78 : (maxCandles === 3 ? 62 : 52);
    const startX = CW * 0.5 - ((maxCandles - 1) * spread) * 0.5;
    return {
      x: startX + index * spread,
      y: side === 'entity' ? 168 : 374
    };
  }

  function renderCanvas() {
    const t = state.time;
    const tension = computeTension();
    const flicker = 0.91 + Math.sin(t * 11.3) * 0.045 + Math.sin(t * 23.7) * 0.03 + Math.cos(t * 7.1) * 0.025;

    // Room brightness responds to total lit candles (plunges darkly when few remain)
    const totalLit = state.playerCandles + state.entityCandles;
    const totalMax = Math.max(2, state.playerMaxCandles + state.entityMaxCandles);
    const lightRatio = 0.22 + (totalLit / totalMax) * 0.78;

    // 1. Pitch-black aged Javanese house wall backdrop
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 195);
    wallGrad.addColorStop(0, '#040303');
    wallGrad.addColorStop(0.55, '#090605');
    wallGrad.addColorStop(1, '#050303');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, CW, CH);

    // Subtle aged Javanese timber planks & soot seams on the back wall
    ctx.strokeStyle = 'rgba(34, 21, 14, 0.36)';
    ctx.lineWidth = 1;
    for (let x = 22; x < CW; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 185);
      ctx.stroke();
    }
    // Horizontal aged wooden wall beam molding
    ctx.fillStyle = 'rgba(12, 7, 5, 0.72)';
    ctx.fillRect(0, 144, CW, 12);
    ctx.strokeStyle = 'rgba(72, 46, 30, 0.24)';
    ctx.beginPath();
    ctx.moveTo(0, 144);
    ctx.lineTo(CW, 144);
    ctx.stroke();

    // Procedural damp plaster grunge over the Javanese back wall
    if (FX && typeof FX.applyGrunge === 'function') {
      FX.applyGrunge(ctx, 0, 0, CW, 195, 'plaster', 0.44, 41);
    }

    // Flickering warm oil-lamp (lampu teplok) ambient wall halo behind the entity
    const lampGrad = ctx.createRadialGradient(CW * 0.5, 114, 10, CW * 0.5, 124, 198);
    const lampAlpha = (0.21 * lightRatio) * flicker;
    if (state.mantraActive || state.entityAngryGlow > 0.25) {
      lampGrad.addColorStop(0, 'rgba(215, 76, 38, ' + (lampAlpha + 0.07).toFixed(3) + ')');
      lampGrad.addColorStop(0.5, 'rgba(112, 24, 16, ' + (lampAlpha * 0.5).toFixed(3) + ')');
    } else {
      lampGrad.addColorStop(0, 'rgba(232, 138, 56, ' + lampAlpha.toFixed(3) + ')');
      lampGrad.addColorStop(0.5, 'rgba(118, 46, 18, ' + (lampAlpha * 0.44).toFixed(3) + ')');
    }
    lampGrad.addColorStop(1, 'rgba(5, 3, 3, 0)');
    ctx.fillStyle = lampGrad;
    ctx.fillRect(0, 0, CW, 220);

    // 1b. Peripheral silent shadows peeking behind the hooded entity on Babak 2 & 3 (or Kliwon)
    if (peripheral && (state.round >= 2 || state.hardMode)) {
      peripheral.draw(ctx, CW, 210, t);
    }

    // 2. Sang Penjaga Meja (Chiaroscuro 6-7 FPS Hooded Entity across the table)
    drawEntity(t, flicker, lightRatio);

    // 3. Weathered Javanese Teak Ritual Table (wood grunge + burned wax rings + scratch marks)
    drawTable(t, flicker, lightRatio);

    // 3b. Creepy long shadowed fingers gripping & tapping over the weathered wood rim
    drawEntityHand(CW * 0.5 - 94, 154, -1, 0, t, flicker);
    drawEntityHand(CW * 0.5 + 94, 154, 1, state.fingerTapAnim, t, flicker);

    // 4. Salt Binding Rings (if Garam Kasar active)
    if (state.entitySkipped) {
      drawSaltRing(CW * 0.5, 166, 108, 22, t);
    }
    if (state.playerSkipped) {
      drawSaltRing(CW * 0.5, 366, 122, 24, t);
    }

    // 5. Entity Blood-Red Candles (Top row)
    for (let i = 0; i < state.entityMaxCandles; i++) {
      const pos = getCandlePos('entity', i, state.entityMaxCandles);
      drawCandle(pos.x, pos.y, i < state.entityCandles, true, t + i * 1.3, flicker, 0.86);
    }

    // 6. Center Bamboo Ritual Slips (Deal Preview OR Stack)
    if (state.dealPreviewTimer > 0) {
      drawDealPreview(t);
    } else {
      drawSlipStack(t);
    }

    // 7. Kemenyan Incense Smoke / Cermin Retak FX over center stack
    if (state.incenseFx > 0 || state.playerPeek !== null) {
      drawIncenseAura(t);
    }
    if (state.mirrorFx > 0) {
      drawMirrorFlash();
    }

    // 8. Animated Drawn / Flipping Slip
    if (state.slipAnim) {
      drawActiveSlipAnim();
    }

    // 9. Player Warm Beeswax Candles (Bottom row)
    for (let i = 0; i < state.playerMaxCandles; i++) {
      const pos = getCandlePos('player', i, state.playerMaxCandles);
      drawCandle(pos.x, pos.y, i < state.playerCandles, false, t + i * 1.7 + 4, flicker, 1.0);
    }

    // 10. Particles & Floating Dust Motes
    drawParticles();

    // 11. Dark Adaptation Plunge when Lilin Nyawa snuffs out (pitch-black drop -> slow eye recovery)
    if (state.snuffBlackout > 0.005) {
      ctx.save();
      ctx.fillStyle = 'rgba(2, 1, 2, ' + Math.min(0.95, state.snuffBlackout * 3.4).toFixed(3) + ')';
      ctx.fillRect(0, 0, CW, CH);
      ctx.restore();
    }
    if (darkAdapt) {
      const fVal = darkAdapt.getFlash();
      const snuffTint = fVal > 0.01
        ? 'rgba(8, 2, 2, ' + (fVal * 0.92).toFixed(3) + ')'
        : undefined;
      darkAdapt.draw(ctx, CW, CH, snuffTint);
    }

    // 12. Chiaroscuro Analog Post-FX (film grain + optical vignette + crimson stress at 1 candle!)
    if (FX && typeof FX.drawPostFX === 'function') {
      FX.drawPostFX(ctx, CW, CH, t, tension, 'chiaroscuro');
    }
  }

  function drawEntity(t, flicker, lightRatio) {
    // Quantized 6 FPS recoil clock when entity's red candle burns out!
    const recoilT = (FX && typeof FX.uncannyTime === 'function')
      ? FX.uncannyTime(t, 6)
      : Math.floor(t * 6) / 6;
    const isHurt = state.entityHurt > 0.01;
    const breath = Math.sin(t * 1.45) * 2.4;
    const hurtShakeX = isHurt ? Math.sin(recoilT * 97.3) * 11.5 * state.entityHurt : 0;
    const hurtRecoilY = isHurt ? (-15 + Math.cos(recoilT * 61.7) * 5.5) * state.entityHurt : 0;
    const hurtTilt = isHurt ? Math.sin(recoilT * 73.1) * 0.19 * state.entityHurt : 0;
    const lungeY = state.entityLunge * 15;

    const ex = CW * 0.5 + hurtShakeX;
    const ey = 104 + breath + hurtRecoilY + lungeY;
    const angry = Math.max(state.entityAngryGlow, state.mantraActive ? 0.68 : 0);
    const agitated = isHurt || angry > 0.45 || state.entityLunge > 0.35;

    const rimColor = angry > 0.25
      ? 'rgba(235, 68, 46, ' + ((0.32 + angry * 0.42) * flicker).toFixed(2) + ')'
      : 'rgba(232, 146, 66, ' + ((0.24 + lightRatio * 0.2) * flicker).toFixed(2) + ')';
    const eyeColor = angry > 0.28
      ? 'rgba(255, 64, 48, ' + (0.92 * flicker).toFixed(2) + ')'
      : 'rgba(255, 194, 104, ' + (0.86 * flicker).toFixed(2) + ')';

    // Broad hunched lower cloak silhouette grounding the entity behind the far wood edge
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(state.entityTilt + hurtTilt);

    // Oppressive dark aura behind shoulders
    const backAura = ctx.createRadialGradient(0, 6, 18, 0, 8, 122);
    backAura.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
    backAura.addColorStop(0.65, 'rgba(2, 1, 2, 0.58)');
    backAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = backAura;
    ctx.beginPath();
    ctx.arc(0, 8, 122, 0, Math.PI * 2);
    ctx.fill();

    // Extended hunched shoulders fading into the table shadow
    const shGrad = ctx.createLinearGradient(0, -10, 0, 74);
    shGrad.addColorStop(0, '#0d0908');
    shGrad.addColorStop(0.55, '#070505');
    shGrad.addColorStop(1, '#020202');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.moveTo(-112, 74);
    ctx.quadraticCurveTo(-92, 2, -52, -16);
    ctx.lineTo(52, -16);
    ctx.quadraticCurveTo(92, 2, 112, 74);
    ctx.closePath();
    ctx.fill();

    // Eerie candlelit shoulder rim glow (warm flickering edge light from candles below)
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-104, 62);
    ctx.quadraticCurveTo(-86, 4, -50, -16);
    ctx.moveTo(104, 62);
    ctx.quadraticCurveTo(86, 4, 50, -16);
    ctx.stroke();

    // Soft secondary candlelight bounce beneath shoulders
    const rimGlow = ctx.createRadialGradient(0, 56, 12, 0, 44, 108);
    rimGlow.addColorStop(0, angry > 0.25
      ? 'rgba(220, 46, 32, ' + (0.16 * flicker).toFixed(3) + ')'
      : 'rgba(238, 148, 62, ' + (0.14 * lightRatio * flicker).toFixed(3) + ')');
    rimGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rimGlow;
    ctx.fillRect(-115, -20, 230, 96);
    ctx.restore();

    // Flagship 6-7 FPS Chiaroscuro Hooded Entity via HorrorFX
    if (FX && typeof FX.drawChiaroscuroGhost === 'function') {
      FX.drawChiaroscuroGhost(ctx, ex, ey, 1.28, 'hooded_entity', t, 1, {
        agitated: agitated,
        eyeColor: eyeColor,
        rimColor: rimColor,
        fps: isHurt ? 6 : 7,
        tilt: state.entityTilt + hurtTilt,
        jitter: isHurt ? 2.6 : (0.65 + angry * 0.9)
      });
    }

    // Subtle candle-reflection pinpoint halos over the sunken eyes when agitated/mantra
    if (angry > 0.22 || isHurt) {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(state.entityTilt + hurtTilt);
      ctx.fillStyle = angry > 0.28
        ? 'rgba(255, 42, 34, ' + (0.28 * flicker).toFixed(2) + ')'
        : 'rgba(255, 178, 86, ' + (0.18 * flicker).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(-9, -33, 6.5, 0, Math.PI * 2);
      ctx.arc(9, -32.5, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawEntityHand(x, y, dir, tapAnim, t, flicker) {
    ctx.save();
    ctx.translate(x, y);

    // Subtle uncanny 6 FPS idle finger micro-twitch on Babak 2+ or entity turn
    const ut = (FX && typeof FX.uncannyTime === 'function') ? FX.uncannyTime(t, 6) : Math.floor(t * 6) / 6;
    const idleTwitch = (state.round >= 2 || state.hardMode || state.phase === 'entity_turn')
      ? Math.sin(ut * 11.3 + dir * 2.1) * 0.9
      : 0;

    // Dark wrist/sleeve shadow cuff gripping the far edge of the table
    ctx.fillStyle = 'rgba(5, 3, 3, 0.92)';
    ctx.beginPath();
    ctx.ellipse(dir * 7, -2, 16, 6.5, dir * 0.14, 0, Math.PI * 2);
    ctx.fill();

    // 4 gaunt, elongated shadowed fingers resting/tapping over the wood edge
    const lengths = [16, 22, 20, 14];
    for (let i = 0; i < 4; i++) {
      const fx = (i - 1.5) * 6.4 * dir;
      const isTapping = (i === 1 && tapAnim > 0);
      const lift = isTapping ? -Math.sin(tapAnim * Math.PI) * 6.5 : (i === 2 ? idleTwitch : 0);
      const len = lengths[i];
      const angle = (i - 1.5) * 0.075 * dir;

      ctx.save();
      ctx.translate(fx, 0);
      ctx.rotate(angle);

      // Cast dark shadow on the tabletop beneath each finger
      ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
      ctx.beginPath();
      ctx.ellipse(1.5, len * 0.55 + 3, 2.8, len * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();

      // Gaunt bony finger gradient (candlelit pale ridge fading into deep shadow)
      const fGrad = ctx.createLinearGradient(-2.2, 0, 2.2, len);
      fGrad.addColorStop(0, '#2a201c');
      fGrad.addColorStop(0.55, '#665448');
      fGrad.addColorStop(1, '#3b2e28');
      ctx.fillStyle = fGrad;
      ctx.strokeStyle = 'rgba(18, 12, 10, 0.85)';
      ctx.lineWidth = 0.9;

      ctx.beginPath();
      ctx.moveTo(-2.3, -2 + lift);
      ctx.lineTo(2.3, -2 + lift);
      ctx.lineTo(1.7, len - 3 + lift);
      ctx.quadraticCurveTo(0, len + 2 + lift, -1.7, len - 3 + lift);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Knuckle crease & candlelit highlight ridge
      ctx.strokeStyle = 'rgba(218, 168, 118, ' + (0.24 * flicker).toFixed(2) + ')';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-0.5, 2 + lift);
      ctx.lineTo(-0.4, len - 5 + lift);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(14, 9, 7, 0.68)';
      ctx.beginPath();
      ctx.moveTo(-1.8, len * 0.46 + lift);
      ctx.lineTo(1.8, len * 0.46 + lift);
      ctx.stroke();

      // Long dark fingernail tip
      ctx.fillStyle = '#17100e';
      ctx.beginPath();
      ctx.moveTo(-1.3, len - 3 + lift);
      ctx.lineTo(1.3, len - 3 + lift);
      ctx.lineTo(0, len + 3.2 + lift);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
    ctx.restore();
  }

  function drawTable(t, flicker, lightRatio) {
    // Tabletop trapezoid
    const topY = 154;
    const botY = CH;
    const topLeft = 36;
    const topRight = CW - 36;

    const tableGrad = ctx.createLinearGradient(0, topY, 0, botY);
    tableGrad.addColorStop(0, '#180f0a');
    tableGrad.addColorStop(0.45, '#24160f');
    tableGrad.addColorStop(1, '#110a07');

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(topLeft, topY);
    ctx.lineTo(topRight, topY);
    ctx.lineTo(CW + 14, botY);
    ctx.lineTo(-14, botY);
    ctx.closePath();
    ctx.fillStyle = tableGrad;
    ctx.fill();

    // Clip procedural wood grunge, scorch marks & scratch grooves inside the tabletop!
    ctx.clip();

    if (FX && typeof FX.applyGrunge === 'function') {
      FX.applyGrunge(ctx, 0, topY, CW, CH - topY, 'wood', 0.48, 73);
    }

    // Woodgrain plank seams
    ctx.strokeStyle = 'rgba(8, 4, 3, 0.68)';
    ctx.lineWidth = 1.4;
    const seamY = [196, 246, 304, 366];
    for (let i = 0; i < seamY.length; i++) {
      ctx.beginPath();
      ctx.moveTo(0, seamY[i]);
      ctx.lineTo(CW, seamY[i]);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(105, 68, 42, 0.14)';
      ctx.beginPath();
      ctx.moveTo(0, seamY[i] + 1.4);
      ctx.lineTo(CW, seamY[i] + 1.4);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(8, 4, 3, 0.68)';
    }

    // Old frantic fingernail scratch marks & ritual knife gouges etched into the teak
    const scratches = [
      [58, 174, 72, 188], [63, 173, 76, 186], [68, 175, 79, 185],
      [284, 172, 272, 187], [289, 174, 278, 188],
      [42, 278, 76, 294], [46, 283, 72, 296],
      [298, 298, 326, 316], [292, 304, 318, 319],
      [52, 344, 82, 352], [276, 346, 314, 358]
    ];
    for (let s = 0; s < scratches.length; s++) {
      const sc = scratches[s];
      ctx.strokeStyle = 'rgba(6, 3, 2, 0.62)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(sc[0], sc[1]);
      ctx.lineTo(sc[2], sc[3]);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(154, 108, 72, 0.18)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(sc[0] + 0.8, sc[1] + 0.9);
      ctx.lineTo(sc[2] + 0.8, sc[3] + 0.9);
      ctx.stroke();
    }

    // Burned candle wax rings & dark scorch marks baked into the wood beneath candle slots
    for (let i = 0; i < state.entityMaxCandles; i++) {
      const ep = getCandlePos('entity', i, state.entityMaxCandles);
      drawWaxBurnRing(ep.x, ep.y + 3, true);
    }
    for (let i = 0; i < state.playerMaxCandles; i++) {
      const pp = getCandlePos('player', i, state.playerMaxCandles);
      drawWaxBurnRing(pp.x, pp.y + 4, false);
    }

    // Worn ritual cloth / aged batik center mat
    ctx.fillStyle = 'rgba(24, 14, 11, 0.78)';
    ctx.strokeStyle = 'rgba(145, 98, 56, 0.36)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(106, 190);
    ctx.lineTo(CW - 106, 190);
    ctx.lineTo(CW - 82, 286);
    ctx.lineTo(82, 286);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle fabric texture inside ritual mat
    if (FX && typeof FX.applyGrunge === 'function') {
      FX.applyGrunge(ctx, 82, 190, CW - 164, 96, 'fabric', 0.25, 19);
    }

    // Faint carved Javanese ritual sigil circle on cloth
    ctx.strokeStyle = state.mantraActive
      ? 'rgba(255, 110, 48, 0.62)'
      : 'rgba(195, 148, 92, 0.2)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(CW * 0.5, 238, 54, 24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(CW * 0.5, 238, 38, 16, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Dynamic candlelight warm wash across the table center
    const poolAlpha = (0.16 * lightRatio) * flicker;
    const pool = ctx.createRadialGradient(CW * 0.5, 250, 12, CW * 0.5, 260, 178);
    pool.addColorStop(0, state.mantraActive
      ? 'rgba(255, 108, 42, ' + (poolAlpha + 0.12).toFixed(3) + ')'
      : 'rgba(246, 168, 72, ' + poolAlpha.toFixed(3) + ')');
    pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = pool;
    ctx.fillRect(0, topY, CW, CH - topY);

    ctx.restore();

    // Far edge bevel highlight
    ctx.strokeStyle = 'rgba(136, 90, 54, 0.44)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(topLeft, topY);
    ctx.lineTo(topRight, topY);
    ctx.stroke();

    // Side labels subtle on wood
    ctx.fillStyle = 'rgba(205, 168, 134, 0.38)';
    ctx.font = '700 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LILIN SOSOK (' + state.entityCandles + '/' + state.entityMaxCandles + ')', CW * 0.5, 184);
    ctx.fillText('LILIN NYAWAMU (' + state.playerCandles + '/' + state.playerMaxCandles + ')', CW * 0.5, 408);
  }

  function drawWaxBurnRing(x, y, isEntity) {
    ctx.save();
    // Charred soot scorch ring on wood
    const scorch = ctx.createRadialGradient(x, y, 4, x, y, 22);
    scorch.addColorStop(0, 'rgba(4, 2, 2, 0.72)');
    scorch.addColorStop(0.65, 'rgba(14, 7, 5, 0.38)');
    scorch.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = scorch;
    ctx.beginPath();
    ctx.ellipse(x, y, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hardened old candle wax puddle ring
    ctx.strokeStyle = isEntity ? 'rgba(138, 36, 30, 0.34)' : 'rgba(218, 198, 162, 0.28)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(x, y, 14.5, 5.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawCandle(x, y, lit, isEntity, phase, flicker, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Wax base plate shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Candle wax pillar (blood-red for entity, warm ivory for player)
    const w = 13;
    const h = lit ? 28 : 16;
    const waxTop = -h;
    const grad = ctx.createLinearGradient(-w * 0.5, 0, w * 0.5, 0);
    if (isEntity) {
      grad.addColorStop(0, lit ? '#591212' : '#2e0d0d');
      grad.addColorStop(0.5, lit ? '#9f201e' : '#4a1717');
      grad.addColorStop(1, lit ? '#4a0f0f' : '#250a0a');
    } else {
      grad.addColorStop(0, lit ? '#8c7a60' : '#473e33');
      grad.addColorStop(0.5, lit ? '#e7d9bf' : '#6f6251');
      grad.addColorStop(1, lit ? '#7a6850' : '#3a3229');
    }

    ctx.fillStyle = grad;
    pathRoundRect(ctx, -w * 0.5, waxTop, w, h + 2, 2.5);
    ctx.fill();

    // Melted wax drip
    ctx.fillStyle = isEntity ? (lit ? '#b92b27' : '#531b19') : (lit ? '#f2e6cf' : '#7b6c59');
    ctx.beginPath();
    ctx.ellipse(0, waxTop + 1, w * 0.5, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    pathRoundRect(ctx, 2.5, waxTop + 1, 2.6, 8, 1.3);
    ctx.fill();

    // Wick
    ctx.strokeStyle = '#1b1412';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, waxTop);
    ctx.lineTo(0, waxTop - 5);
    ctx.stroke();

    if (lit) {
      const sway = Math.sin(phase * 4.5) * 1.6 + Math.cos(phase * 9.2) * 0.6;
      const boost = state.mantraActive ? 1.38 : 1.0;
      const fh = (14 + Math.sin(phase * 7.8) * 1.6) * boost;
      const fw = 5.4 * (state.mantraActive ? 1.2 : 1.0);

      // Soft warm glow halo
      const glow = ctx.createRadialGradient(sway * 0.4, waxTop - fh * 0.55, 2, 0, waxTop - fh * 0.45, 34 * boost);
      if (state.mantraActive || isEntity) {
        glow.addColorStop(0, 'rgba(255, 118, 48, ' + (0.48 * flicker).toFixed(2) + ')');
        glow.addColorStop(0.5, 'rgba(215, 52, 24, ' + (0.18 * flicker).toFixed(2) + ')');
      } else {
        glow.addColorStop(0, 'rgba(255, 198, 92, ' + (0.46 * flicker).toFixed(2) + ')');
        glow.addColorStop(0.5, 'rgba(235, 128, 36, ' + (0.16 * flicker).toFixed(2) + ')');
      }
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, waxTop - fh * 0.45, 34 * boost, 0, Math.PI * 2);
      ctx.fill();

      // Outer flame teardrop
      ctx.fillStyle = state.mantraActive ? '#ff5924' : (isEntity ? '#ff6933' : '#f59c2e');
      ctx.beginPath();
      ctx.moveTo(0, waxTop - 3);
      ctx.quadraticCurveTo(-fw, waxTop - fh * 0.55, sway, waxTop - 4 - fh);
      ctx.quadraticCurveTo(fw, waxTop - fh * 0.55, 0, waxTop - 3);
      ctx.fill();

      // Inner bright core
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.moveTo(0, waxTop - 4);
      ctx.quadraticCurveTo(-fw * 0.45, waxTop - fh * 0.45, sway * 0.55, waxTop - 4 - fh * 0.62);
      ctx.quadraticCurveTo(fw * 0.45, waxTop - fh * 0.45, 0, waxTop - 4);
      ctx.fill();
    } else {
      // Subtle fading ember glow on snuffed wick
      ctx.fillStyle = 'rgba(210, 75, 32, 0.32)';
      ctx.beginPath();
      ctx.arc(0, waxTop - 5, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawSaltRing(cx, cy, rx, ry, t) {
    ctx.save();
    ctx.strokeStyle = 'rgba(225, 238, 248, ' + (0.55 + Math.sin(t * 4) * 0.12).toFixed(2) + ')';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawDealPreview(t) {
    const slips = state.dealPreviewSlips;
    const count = slips.length;
    if (count === 0) return;

    const spacing = Math.min(34, 240 / count);
    const startX = CW * 0.5 - ((count - 1) * spacing) * 0.5;
    const cy = 236;

    for (let i = 0; i < count; i++) {
      const x = startX + i * spacing;
      const bob = Math.sin(t * 4 + i * 0.6) * 2;
      drawSingleSlip(x, cy + bob, 24, 52, slips[i], true, 0);
    }
  }

  function drawSlipStack(t) {
    const count = state.deck.length;
    if (count === 0) return;

    const cx = CW * 0.5;
    const cy = 236;

    // Stacked depth layers
    const visibleLayers = Math.min(6, count);
    for (let i = visibleLayers - 1; i >= 0; i--) {
      const oy = i * 2.4;
      const ox = (i % 2 === 0 ? -1 : 1) * i * 0.7;
      drawSingleSlip(cx + ox, cy + oy, 36, 66, 'back', false, (i === 0 ? Math.sin(t * 1.8) * 0.015 : 0));
    }

    // If player peeked via Kemenyan, softly render glowing glyph on top slip
    if (state.playerPeek !== null) {
      const isK = state.playerPeek === 'kutukan';
      ctx.save();
      ctx.strokeStyle = isK ? 'rgba(255, 86, 78, 0.85)' : 'rgba(130, 226, 214, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(cx - 18, cy - 33, 36, 66);
      ctx.fillStyle = isK ? '#ff7c74' : '#aef3ea';
      ctx.font = '800 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isK ? 'KUTUKAN' : 'SUCI', cx, cy + 4);
      ctx.restore();
    }
  }

  function drawSingleSlip(cx, cy, w, h, face, showLabel, angle) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle || 0);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    pathRoundRect(ctx, -w * 0.5 + 3, -h * 0.5 + 5, w, h, 4);
    ctx.fill();

    if (face === 'back') {
      // Face-down weathered bamboo slip
      const g = ctx.createLinearGradient(-w * 0.5, 0, w * 0.5, 0);
      g.addColorStop(0, '#513924');
      g.addColorStop(0.5, '#7a5938');
      g.addColorStop(1, '#48311d');
      ctx.fillStyle = g;
      pathRoundRect(ctx, -w * 0.5, -h * 0.5, w, h, 4);
      ctx.fill();

      ctx.strokeStyle = '#291b10';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Bamboo node & mystic carving
      ctx.strokeStyle = 'rgba(32, 19, 10, 0.65)';
      ctx.beginPath();
      ctx.moveTo(-w * 0.45, -h * 0.16);
      ctx.lineTo(w * 0.45, -h * 0.16);
      ctx.moveTo(-w * 0.45, h * 0.22);
      ctx.lineTo(w * 0.45, h * 0.22);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(210, 165, 110, 0.32)';
      ctx.beginPath();
      ctx.arc(0, 2, w * 0.2, 0, Math.PI * 2);
      ctx.stroke();
    } else if (face === 'suci') {
      // Ivory-gold SUCI slip
      const g = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
      g.addColorStop(0, '#f4ecda');
      g.addColorStop(1, '#cfc09f');
      ctx.fillStyle = g;
      pathRoundRect(ctx, -w * 0.5, -h * 0.5, w, h, 4);
      ctx.fill();

      ctx.strokeStyle = '#9c7d48';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Lotus/Sun sacred emblem
      ctx.strokeStyle = '#8b682e';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, showLabel ? -7 : 0, w * 0.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#c49641';
      ctx.beginPath();
      ctx.arc(0, showLabel ? -7 : 0, w * 0.1, 0, Math.PI * 2);
      ctx.fill();

      if (showLabel) {
        ctx.fillStyle = '#473317';
        ctx.font = '800 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SUCI', 0, h * 0.34);
      }
    } else {
      // Charred Crimson KUTUKAN slip
      const g = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
      g.addColorStop(0, '#4f1210');
      g.addColorStop(0.5, '#8c1d18');
      g.addColorStop(1, '#2d0807');
      ctx.fillStyle = g;
      pathRoundRect(ctx, -w * 0.5, -h * 0.5, w, h, 4);
      ctx.fill();

      ctx.strokeStyle = '#ff6b5f';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Jagged crimson curse seal
      ctx.strokeStyle = '#ff9c94';
      ctx.lineWidth = 1.6;
      const cyOff = showLabel ? -7 : 0;
      ctx.beginPath();
      ctx.moveTo(-w * 0.22, cyOff - 8);
      ctx.lineTo(w * 0.22, cyOff + 8);
      ctx.moveTo(w * 0.22, cyOff - 8);
      ctx.lineTo(-w * 0.22, cyOff + 8);
      ctx.stroke();

      if (showLabel) {
        ctx.fillStyle = '#ffd0cb';
        ctx.font = '800 7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('KUTUKAN', 0, h * 0.34);
      }
    }

    ctx.restore();
  }

  function drawActiveSlipAnim() {
    const a = state.slipAnim;
    const p = Math.min(1, a.t / a.dur);

    // Slide from center (236) toward target (player: 298, entity: 178)
    const startY = 236;
    const endY = a.target === 'player' ? 296 : 178;
    const moveP = Math.min(1, p / 0.45);
    const ease = 1 - Math.pow(1 - moveP, 3);
    const y = startY + (endY - startY) * ease;

    // 3D-like horizontal flip around p = 0.30..0.55
    let scaleX = 1;
    let face = 'back';
    if (p > 0.28 && p < 0.56) {
      const fp = (p - 0.28) / 0.28;
      scaleX = Math.max(0.06, Math.abs(Math.cos(fp * Math.PI)));
      face = fp >= 0.5 ? a.type : 'back';
    } else if (p >= 0.56) {
      face = a.type;
    }

    const scale = 1.0 + Math.sin(Math.min(1, p * 1.4) * Math.PI) * 0.24;

    ctx.save();
    ctx.translate(CW * 0.5, y);
    ctx.scale(scale * scaleX, scale);
    drawSingleSlip(0, 0, 44, 78, face, face !== 'back', 0);
    ctx.restore();
  }

  function drawIncenseAura(t) {
    ctx.save();
    const alpha = state.incenseFx > 0 ? Math.min(0.6, state.incenseFx * 0.45) : 0.25;
    for (let i = 0; i < 3; i++) {
      const wave = Math.sin(t * 2.2 + i * 2.1) * 14;
      ctx.strokeStyle = 'rgba(138, 224, 214, ' + (alpha * (0.7 - i * 0.16)).toFixed(2) + ')';
      ctx.lineWidth = 3 - i * 0.6;
      ctx.beginPath();
      ctx.moveTo(CW * 0.5 + (i - 1) * 12, 266);
      ctx.bezierCurveTo(
        CW * 0.5 + wave, 245,
        CW * 0.5 - wave, 218,
        CW * 0.5 + wave * 0.7, 190
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMirrorFlash() {
    const p = Math.min(1, state.mirrorFx / 1.25);
    ctx.save();
    ctx.strokeStyle = 'rgba(205, 190, 255, ' + (p * 0.85).toFixed(2) + ')';
    ctx.fillStyle = 'rgba(180, 162, 235, ' + (p * 0.18).toFixed(2) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(CW * 0.5, 236, 36 * (1.2 - p * 0.2), 46 * (1.2 - p * 0.2), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Crack line
    ctx.beginPath();
    ctx.moveTo(CW * 0.5 - 18, 214);
    ctx.lineTo(CW * 0.5 + 4, 236);
    ctx.lineTo(CW * 0.5 - 8, 258);
    ctx.stroke();
    ctx.restore();
  }

  function drawParticles() {
    // Dust motes
    for (let i = 0; i < state.dustMotes.length; i++) {
      const d = state.dustMotes[i];
      ctx.fillStyle = 'rgba(242, 198, 132, ' + d.a.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Active FX particles
    for (let i = 0; i < state.particles.length; i++) {
      const pt = state.particles[i];
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ---------------- MAIN LOOP (STRICT dt <= 0.05) ---------------- */
  let lastFrameTs = 0;

  function tick(ts) {
    if (!lastFrameTs) lastFrameTs = ts;
    const rawDt = (ts - lastFrameTs) / 1000;
    lastFrameTs = ts;
    const dt = Math.min(0.05, Math.max(0, rawDt));

    if (!state.paused) {
      updateSimulation(dt);
    }
    renderCanvas();
    global.requestAnimationFrame(tick);
  }

  function updateSimulation(dt) {
    state.time += dt;

    // Scheduled game tasks
    for (let i = state.tasks.length - 1; i >= 0; i--) {
      const task = state.tasks[i];
      task.remain -= dt;
      if (task.remain <= 0) {
        state.tasks.splice(i, 1);
        task.fn();
      }
    }

    // Smooth entity animation parameters
    state.entityTilt += (state.entityTiltTarget - state.entityTilt) * Math.min(1, dt * 5);
    if (state.entityHurt > 0) state.entityHurt = Math.max(0, state.entityHurt - dt * 1.8);
    if (state.entityAngryGlow > 0) state.entityAngryGlow = Math.max(0, state.entityAngryGlow - dt * 0.55);
    if (state.fingerTapAnim > 0) state.fingerTapAnim = Math.max(0, state.fingerTapAnim - dt * 4.2);
    if (state.dealPreviewTimer > 0) state.dealPreviewTimer = Math.max(0, state.dealPreviewTimer - dt);
    if (state.incenseFx > 0) state.incenseFx = Math.max(0, state.incenseFx - dt);
    if (state.mirrorFx > 0) state.mirrorFx = Math.max(0, state.mirrorFx - dt);
    if (state.saltFx > 0) state.saltFx = Math.max(0, state.saltFx - dt);
    if (state.mantraFx > 0) state.mantraFx = Math.max(0, state.mantraFx - dt);

    if (state.slipAnim) {
      state.slipAnim.t += dt;
    }

    // Dark adaptation recovery & snuff blackout decay
    if (darkAdapt) darkAdapt.update(dt);
    if (state.snuffBlackout > 0) {
      state.snuffBlackout = Math.max(0, state.snuffBlackout - dt * 0.95);
    }

    // Tension -> Infrasound dread layer + Babak 2 & 3 peripheral shadow apparitions
    const inGame = state.phase === 'player_turn' || state.phase === 'entity_turn' || state.phase === 'animating';
    const tension = computeTension();
    state.infraSyncTimer -= dt;
    if (proAudio && (state.infraSyncTimer <= 0 || Math.abs(tension - state.lastTension) > 0.08)) {
      state.infraSyncTimer = 0.25;
      state.lastTension = tension;
      proAudio.setInfrasound(inGame ? tension : 0);
    }

    if (peripheral && inGame && (state.round >= 2 || state.hardMode)) {
      peripheral.update(dt, tension, 0);
    }

    // Toast fade
    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) {
        dom.toastMsg.classList.add('hidden');
      }
    }

    // Impatient finger tapping on wood when player hesitates > 7.5s
    if (state.phase === 'player_turn') {
      state.idleTapTimer += dt;
      if (state.idleTapTimer >= 7.5) {
        state.idleTapTimer = 0;
        state.fingerTapAnim = 1.0;
        state.entityTiltTarget = (Math.random() > 0.5 ? 1 : -1) * 0.1;
        AUDIO.playWoodTap(0.35, false);
        scheduleTask(0.24, function () {
          if (state.phase === 'player_turn') {
            state.fingerTapAnim = 1.0;
            AUDIO.playWoodTap(0.35, false);
          }
        });
        setSpeech(pick(TAUNTS.idleTap));
      }
    }

    // Lub-dub heartbeat & behind-the-ear 3-formant whispers when down to 1 candle!
    if (inGame && state.playerCandles === 1) {
      state.heartbeatTimer -= dt;
      if (state.heartbeatTimer <= 0) {
        AUDIO.playHeartbeat(state.mantraActive ? 1.0 : 0.72);
        state.heartbeatTimer = state.mantraActive ? 0.72 : 1.05;
      }

      state.whisperTimer -= dt;
      if (state.whisperTimer <= 0) {
        state.whisperTimer = 9.5 + Math.random() * 6.5;
        if (proAudio) {
          const side = Math.random() < 0.5 ? -0.9 : 0.9;
          proAudio.playVocalHorror('whisper_close', side, 0, 0.7, 0.85);
        }
      }
    } else {
      state.heartbeatTimer = 0.25;
    }

    // Occasional HRTF false acoustic cues behind your chair (footstep / wood creak / door handle)
    if (inGame) {
      state.falseCueTimer -= dt * (0.75 + tension * 0.65);
      if (state.falseCueTimer <= 0) {
        state.falseCueTimer = 15.0 + Math.random() * 14.0;
        if (proAudio) {
          proAudio.playFalseCue(pick(['step_behind', 'creak', 'handle']));
        }
      }
    }

    // Update dust motes
    for (let i = 0; i < state.dustMotes.length; i++) {
      const d = state.dustMotes[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y < -4) {
        d.y = CH + 4;
        d.x = Math.random() * CW;
      }
      if (d.x < -4) d.x = CW + 4;
      if (d.x > CW + 4) d.x = -4;
    }

    // Update particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        state.particles.splice(i, 1);
      } else {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += pt.g * dt;
      }
    }
  }

  /* ---------------- EVENT LISTENERS ---------------- */
  dom.btnStart.addEventListener('click', function () {
    startNewGame();
  });

  dom.btnHardMode.addEventListener('click', function () {
    AUDIO.unlock();
    AUDIO.playWoodTap(0, false);
    state.hardMode = !state.hardMode;
    dom.btnHardMode.classList.toggle('active', state.hardMode);
    dom.btnHardMode.setAttribute('aria-pressed', String(state.hardMode));
    dom.hardModeDesc.textContent = state.hardMode
      ? 'AKTIF — Sulit & Tanpa Batas (AI Cerdas, 4 Lilin)'
      : 'Mati — Ritual Standar (3 Babak)';
  });

  dom.btnDrawSelf.addEventListener('click', function () {
    if (state.phase !== 'player_turn' || state.paused) return;
    AUDIO.unlock();
    executeDraw('player', 'player');
  });

  dom.btnDrawEntity.addEventListener('click', function () {
    if (state.phase !== 'player_turn' || state.paused) return;
    AUDIO.unlock();
    executeDraw('player', 'entity');
  });

  dom.playerItems.addEventListener('click', function (ev) {
    const btn = ev.target.closest('button[data-slot]');
    if (!btn) return;
    const idx = Number(btn.getAttribute('data-slot'));
    if (!isNaN(idx)) {
      AUDIO.unlock();
      usePlayerItem(idx);
    }
  });

  // Help / Pause Modal
  function setHelpOpen(open) {
    dom.modalHelp.classList.toggle('hidden', !open);
    state.paused = open;
    if (proAudio && open) proAudio.setInfrasound(0);
    updateUI();
  }

  dom.btnHelp.addEventListener('click', function () {
    AUDIO.unlock();
    AUDIO.playWoodTap(-0.2, false);
    setHelpOpen(dom.modalHelp.classList.contains('hidden'));
  });
  dom.btnCloseHelp.addEventListener('click', function () { setHelpOpen(false); });
  dom.btnResumeHelp.addEventListener('click', function () { setHelpOpen(false); });

  // Persistent Mute Toggle
  dom.btnMute.addEventListener('click', function () {
    AUDIO.unlock();
    save.muted = !save.muted;
    writeSave(save);
    syncMuteUI();
  });

  // Retry & Replay
  dom.btnRetry.addEventListener('click', function () {
    startNewGame();
  });
  dom.btnReplay.addEventListener('click', function () {
    startNewGame();
  });

  // Kliwon Endless Choice
  dom.btnKliwonContinue.addEventListener('click', function () {
    dom.modalKliwon.classList.add('hidden');
    AUDIO.playGamelanSting('deal');
    setupRound(state.round + 1);
  });
  dom.btnKliwonClaim.addEventListener('click', function () {
    dom.modalKliwon.classList.add('hidden');
    triggerVictory();
  });

  // Meta-Horror Visibility Change (tab switch / minimize reaction)
  document.addEventListener('visibilitychange', function () {
    const activePlay = state.phase !== 'start' && state.phase !== 'gameover' && state.phase !== 'victory';
    if (document.hidden) {
      state.hiddenAt = Date.now();
      if (activePlay) {
        document.title = 'Jangan kabur dari meja...';
      } else {
        document.title = 'Lilinnya masih menyala...';
      }
    } else {
      document.title = ORIGINAL_TITLE;
      if (activePlay && state.hiddenAt > 0 && (Date.now() - state.hiddenAt) > 1500) {
        const secs = Math.max(2, Math.round((Date.now() - state.hiddenAt) / 1000));
        dom.scareReturnSub.textContent = 'Dia menunggumu ' + secs + ' detik di seberang meja.';
        dom.scareReturn.classList.remove('hidden');
        AUDIO.playWoodTap(-0.5, true);
        AUDIO.playGamelanSting('scare');
        if (proAudio) {
          const side = Math.random() < 0.5 ? -0.9 : 0.9;
          proAudio.playSpatialKnock(side, 0, 0.85, 2, 0.85);
        }
        AUDIO.vibrate([50, 40, 80], function () { triggerShake(false); });
        setSpeech('“Jangan kabur dari meja taruhan... duduk kembali.”');

        setTimeout(function () {
          dom.scareReturn.classList.add('hidden');
        }, 2550);
      }
      state.hiddenAt = 0;
    }
  });

  /* ---------------- BOOT ---------------- */
  updateStartMeta();
  updateUI();
  global.requestAnimationFrame(tick);
})(window);
