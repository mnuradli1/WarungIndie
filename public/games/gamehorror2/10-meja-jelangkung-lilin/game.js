/* ============================================================================
   MEJA JELANGKUNG: TARUHAN LILIN — 10x Artisanal Psychological Horror Engine
   - Full-bleed 240x360 pixelated Javanese pendopo séance table
   - Per-pixel procedural teak wood & damp plaster + HorrorArtisanal candlelight
     pass (Bayer 4x4 dither, RGB chromatic aberration, cold draft tint, dark adapt)
   - Multi-frame 6 FPS uncanny entity portraits (old_woman / kuntilanak / shadow)
   - Tactile Jelangkung séance mechanics: Bilah Suci/Kutukan betting, 4 ritual
     items, Tanya Jelangkung letter-by-letter spelling, Lindungi Lilin cold draft,
     Tahan Jelangkung surge, Pamit Pulang dismissal, 0.35s dread-beat + 3-frame scare
   - Exact localStorage compatibility: meja_jelangkung_v1
   ============================================================================ */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'meja_jelangkung_v1';
  var ORIGINAL_TITLE = 'Meja Jelangkung: Taruhan Lilin';
  var AUDIO = global.RitualAudio;
  var ART = global.HorrorArtisanal;
  var FX = global.HorrorFX || null;

  var W = 240;
  var H = 360;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  /* ---------------- RITUAL ITEMS (1.5px inline SVG) ---------------- */
  var ITEMS = {
    incense: {
      id: 'incense',
      name: 'Kemenyan',
      short: 'intip',
      desc: 'asap membuka sifat bilah teratas.',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#78bdb5" stroke-width="1.5" stroke-linecap="round"><path d="M8 19h8l1.5-4h-11L8 19z"/><path d="M12 13c0-2.5 2-3 2-5.5S12 4 12 3"/><path d="M8.5 12.5c0-1.8 1.4-2.2 1.4-4"/></svg>'
    },
    salt: {
      id: 'salt',
      name: 'Garam',
      short: 'ikat',
      desc: 'menahan satu giliran sosok di depan.',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#cfdbe2" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="13" r="6.5" stroke-dasharray="2.5 3"/><circle cx="10" cy="12" r="0.9" fill="#cfdbe2"/><circle cx="14" cy="14" r="0.9" fill="#cfdbe2"/><circle cx="12" cy="9.5" r="0.8" fill="#cfdbe2"/></svg>'
    },
    mirror: {
      id: 'mirror',
      name: 'Cermin',
      short: 'balik',
      desc: 'membalik sifat bilah teratas.',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#a898d4" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="10" rx="5.5" ry="6.5"/><path d="M12 16.5V21"/><path d="M9.5 6.5L13 10.5L10.5 13.5"/></svg>'
    },
    mantra: {
      id: 'mantra',
      name: 'Mantra',
      short: '2x padam',
      desc: 'tarikan berikut memadamkan dua lilin.',
      svg: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#e56a35" stroke-width="1.5" stroke-linecap="round"><path d="M12 3c2.4 4 4.8 6.6 4.8 10.2a4.8 4.8 0 0 1-9.6 0C7.2 9.6 9.6 7 12 3z"/><path d="M12 10.5c1.1 1.7 1.8 2.8 1.8 4a1.8 1.8 0 0 1-3.6 0c0-1.2.7-2.3 1.8-4z" fill="#e56a35"/></svg>'
    }
  };
  var ITEM_KEYS = ['incense', 'salt', 'mirror', 'mantra'];

  /* ---------------- NATURAL LOWERCASE INDONESIAN DIALOGUE ---------------- */
  var WHISPERS = {
    deal: [
      'bilahnya sudah dibalik. jangan gemetar.',
      'hitung pelan-pelan... lilinmu tipis malam ini.',
      'kursi di depanmu baru saja ditarik lebih dekat.',
      'tarik untukmu sendiri, atau sodorkan ke sini.'
    ],
    playerSuciSelf: [
      'masih putih... apimu belum mau padam.',
      'kebetulan saja. tarik lagi kalau tanganmu tenang.',
      'sumbu kecil itu masih bertahan.'
    ],
    playerKutukanSelf: [
      'kamu meniup lilinmu sendiri.',
      'asapnya naik pelan... baunya hangat.',
      'satu lagi berkurang. kursi ini makin dingin.'
    ],
    entityHit: [
      'sshh... jangan sentuh lilin merahku.',
      'tanganmu dingin, tapi berani juga.',
      'satu padam. masih ada sisa malam ini.'
    ],
    entitySafeFromPlayer: [
      'putih. terima kasih sudah memberi giliran.',
      'salah tebak. sekarang giliranku memegang meja.',
      'pelan-pelan... giliranmu habis.'
    ],
    entityThink: [
      'sebentar... aku dengar napasmu dari sini.',
      'bambu mana yang terasa lebih berat ya...',
      'jangan menoleh ke belakang dulu.',
      'tunggu. mejanya sedang bergetar.'
    ],
    entitySelfSuci: [
      'putih... aku masih boleh menarik lagi.',
      'aman. duduklah diam di situ.'
    ],
    entitySelfKutukan: [
      'cch... bilah ini membalik sendiri.',
      'panasnya kena ke sini...'
    ],
    entityHitsPlayer: [
      'padam satu. ruangannya tambah gelap ya.',
      'merah untukmu. rasakan anginnya.',
      'lilinmu mengecil... wajahmu hampir tak kelihatan.'
    ],
    entityMissesPlayer: [
      'putih... belum waktunya rupanya.',
      'selamat sekali lagi. giliranmu.'
    ],
    idleTap: [
      'kenapa diam... lilinnya meleleh terus.',
      'ketukan itu dari jari di meja, atau dari pintu belakang?',
      'pilih saja. subuh masih jauh.'
    ]
  };

  var ENDINGS_META = [
    { id: 'subuh_selamat', label: 'lilin menyala' },
    { id: 'pamit_sempurna', label: 'pamit sempurna' },
    { id: 'taruhan_kliwon', label: 'malam kliwon' },
    {id:'kursi',label:'kursi kosong'}
  ];

  /* ---------------- PERSISTENT SAVE (EXACT HUB COMPATIBILITY) ---------------- */
  function loadSave() {
    var fallback = { wins: 0, hardWins: 0, deaths: 0, bestStreak: 0, muted: false, endings: [] };
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return {
        wins: Number(parsed.wins) || 0,
        hardWins: Number(parsed.hardWins) || 0,
        deaths: Number(parsed.deaths) || 0,
        lostSeat: Number(parsed.lostSeat)||0,
        bestStreak: Number(parsed.bestStreak) || 0,
        muted: Boolean(parsed.muted),
        endings: Array.isArray(parsed.endings) ? parsed.endings : []
      };
    } catch (e) {
      return fallback;
    }
  }

  function writeSave(data) {
    try { global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function unlockEnding(id) {
    if (save.endings.indexOf(id) === -1) {
      save.endings.push(id);
    }
  }

  /* ---------------- DOM REFERENCES ---------------- */
  var dom = {
    app: document.getElementById('app'),
    canvas: document.getElementById('table-canvas'),
    edgeDraft: document.getElementById('edge-draft'),
    edgeDanger: document.getElementById('edge-danger'),
    damageFlash: document.getElementById('damage-flash'),

    hudTop: document.getElementById('hud-top'),
    hudRound: document.getElementById('hud-round'),
    hudModeTag: document.getElementById('hud-mode-tag'),
    hudDeckCount: document.getElementById('hud-deck-count'),
    hudSuciLeft: document.getElementById('hud-suci-left'),
    hudKutukanLeft: document.getElementById('hud-kutukan-left'),
    micLiveDot: document.getElementById('mic-live-dot'),
    btnMute: document.getElementById('btn-mute'),
    iconSoundOn: document.getElementById('icon-sound-on'),
    iconSoundOff: document.getElementById('icon-sound-off'),
    btnHelp: document.getElementById('btn-help'),

    whisperStrip: document.getElementById('whisper-strip'),
    turnIndicator: document.getElementById('turn-indicator'),
    entityInvSummary: document.getElementById('entity-inv-summary'),
    entitySpeech: document.getElementById('entity-speech'),
    boardSpell: document.getElementById('board-spell'),

    dealBanner: document.getElementById('deal-banner'),
    dealBannerTitle: document.getElementById('deal-banner-title'),
    dealBannerCounts: document.getElementById('deal-banner-counts'),
    dealBannerSub: document.getElementById('deal-banner-sub'),
    toastMsg: document.getElementById('toast-msg'),

    controlDeck: document.getElementById('control-deck'),
    activeEffects: document.getElementById('active-effects'),
    revealedHistory: document.getElementById('revealed-history'),
    ritualHoldWrap: document.getElementById('ritual-hold-wrap'),
    ritualHoldPrompt: document.getElementById('ritual-hold-prompt'),
    btnRitualHold: document.getElementById('btn-ritual-hold'),
    icoHoldCandle: document.getElementById('ico-hold-candle'),
    icoHoldDoll: document.getElementById('ico-hold-doll'),
    ritualHoldMain: document.getElementById('ritual-hold-main'),
    ritualHoldSub: document.getElementById('ritual-hold-sub'),
    ritualHoldBar: document.getElementById('ritual-hold-bar'),

    tacticalWrap: document.getElementById('tactical-wrap'),
    playerItems: document.getElementById('player-items'),
    btnDrawSelf: document.getElementById('btn-draw-self'),
    btnAskDoll: document.getElementById('btn-ask-doll'),
    askSub: document.getElementById('ask-sub'),
    btnDrawEntity: document.getElementById('btn-draw-entity'),

    screenStart: document.getElementById('screen-start'),
    btnMicToggle: document.getElementById('btn-mic-toggle'),
    micChipLbl: document.getElementById('mic-chip-lbl'),
    btnGyroToggle: document.getElementById('btn-gyro-toggle'),
    gyroChipLbl: document.getElementById('gyro-chip-lbl'),
    startClockFlavor: document.getElementById('start-clock-flavor'),
    startMemoryFlavor: document.getElementById('start-memory-flavor'),
    startStats: document.getElementById('start-stats'),
    btnHardMode: document.getElementById('btn-hard-mode'),
    hardModeDesc: document.getElementById('hard-mode-desc'),
    btnStart: document.getElementById('btn-start'),

    modalHelp: document.getElementById('modal-help'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    btnResumeHelp: document.getElementById('btn-resume-help'),

    modalKliwon: document.getElementById('modal-kliwon'),
    kliwonTitle: document.getElementById('kliwon-title'),
    kliwonDesc: document.getElementById('kliwon-desc'),
    btnKliwonContinue: document.getElementById('btn-kliwon-continue'),
    btnKliwonClaim: document.getElementById('btn-kliwon-claim'),

    screenGameover: document.getElementById('screen-gameover'),
    gameoverReason: document.getElementById('gameover-reason'),
    gameoverTip: document.getElementById('gameover-tip'),
    gameoverStats: document.getElementById('gameover-stats'),
    btnRetry: document.getElementById('btn-retry'),

    screenVictory: document.getElementById('screen-victory'),
    victoryBadge: document.getElementById('victory-badge'),
    victoryTitle: document.getElementById('victory-title'),
    victoryDesc: document.getElementById('victory-desc'),
    victoryEndingsBar: document.getElementById('victory-endings-bar'),
    victoryStats: document.getElementById('victory-stats'),
    btnReplay: document.getElementById('btn-replay'),

    scareReturn: document.getElementById('scare-return'),
    scareReturnSub: document.getElementById('scare-return-sub')
  };

  /* ---------------- CANVAS & PROCEDURAL ARTISANAL BAKING ---------------- */
  var dstCtx = dom.canvas.getContext('2d');
  dom.canvas.width = W;
  dom.canvas.height = H;
  dstCtx.imageSmoothingEnabled = false;

  var srcCanvas = document.createElement('canvas');
  srcCanvas.width = W;
  srcCanvas.height = H;
  var srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  srcCtx.imageSmoothingEnabled = false;

  var outImg = dstCtx.createImageData(W, H);
  window.HorrorArtisanal?.fitCamera?.(srcCtx,dstCtx,outImg);

  // Pre-bake procedural Javanese pendopo wall & aged teak wood surfaces
  var wallTex = ART ? ART.bakeSurface(W, 178, 'plaster', 41) : null;
  var woodTex = ART ? ART.bakeSurface(W, 210, 'wood', 19) : null;

  // Pre-bake multi-frame uncanny ghost portraits (2-frame 6 FPS stutter + frame 2 lunge)
  var portraits = { old_woman: [], kuntilanak: [], shadow: [] };
  if (ART) {
    ['old_woman', 'kuntilanak', 'shadow'].forEach(function (kind) {
      for (var f = 0; f < 3; f++) {
        portraits[kind][f] = ART.bakePortrait(kind, f, { w: 96, h: 124 });
      }
    });
  }

  // Optional Mic & Gyro sensors
  var micSensor = (global.HorrorMic && typeof global.HorrorMic.create === 'function')
    ? global.HorrorMic.create() : null;
  var gyroSensor = (global.HorrorGyro && typeof global.HorrorGyro.create === 'function')
    ? global.HorrorGyro.create({ maxDeg: 28, smooth: 0.16 }) : null;

  /* ---------------- GAME STATE ---------------- */
  var save = loadSave();

  var state = {
    phase: 'start', // start | dealing | player_turn | animating | entity_turn | hold_event | dismiss_ritual | kliwon_choice | dread_beat | jumpscare | gameover | victory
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
    questionsAskedTotal: 0,
    askedThisDeal: false,
    draftsSurvived: 0,

    deck: [],
    revealedHistory: [],
    topInvertedUnknown: false,

    playerItems: [],
    entityItems: [],
    playerPeek: null,
    entityPeek: null,
    mantraActive: false,
    entitySkipped: false,
    playerSkipped: false,

    // Jelangkung doll position & spelling animation
    dollX: 110,
    dollY: 204,
    dollTargetX: 110,
    dollTargetY: 204,
    dollTilt: 0,
    dollSpellText: '',
    dollSpellRevealed: '',
    dollSpellTimer: 0,
    dollSpellCharIdx: 0,
    dollActiveLetter: '',

    // Entity presence & gaze parallax
    entityProximity: 0.25, // 0..1 leans closer across table!
    entityTilt: 0,
    entityTiltTarget: 0,
    entityHurt: 0,
    entityAngryGlow: 0,
    entityLunge: 0,
    fingerTapAnim: 0,
    lookX: 0, // subtle head sway (-1..+1)
    dragStartX: null,

    // Tactile Hold Emergency ('draft' | 'surge' | 'dismiss')
    holdEvent: null, // { kind, duration, progress, elapsed, maxTime, holding, nextOwner }
    holdPointerId: null,
    draftStrength: 0, // 0..1 cold wind bending flames blue!

    // Peripheral shadow apparition fake-out
    peekerSide: 0, // -1 left, +1 right, 0 none
    peekerAlpha: 0,
    peekerTimer: 16,

    // Scare & visual FX timers
    scareTimer: 0,
    scareSelfInflicted: false,
    scareCustomReason: '',
    scareDeathKind: 'entity_kutukan',
    helpOpen: false,
    parentPaused: false,
    darkBlind: 0,
    flashAmt: 0,
    dealPreviewTimer: 0,
    dealPreviewSlips: [],
    incenseFx: 0,
    mirrorFx: 0,
    saltFx: 0,
    mantraFx: 0,
    slipAnim: null,
    particles: [],
    smokeWisps: [],
    dustMotes: ART ? ART.createDustMotes(26, W, H) : [],

    // Scheduler & loops
    time: 0,
    tasks: [],
    idleTapTimer: 0,
    heartbeatTimer: 0,
    whisperTimer: 10,
    falseCueTimer: 16,
    sindenTimer: 22,
    infraSyncTimer: 0,
    lastTension: 0,
    toastTimer: 0,
    hiddenAt: 0,
    turnsSinceDraft: 0
  };

  var scareReturnTimer = null;
  function clearScareReturnTimer() {
    if (scareReturnTimer) {
      clearTimeout(scareReturnTimer);
      scareReturnTimer = null;
    }
  }

  function syncPauseState() {
    var shouldPause = !!(state.helpOpen || state.parentPaused);
    state.paused = shouldPause;
    if (AUDIO && AUDIO.setPaused) AUDIO.setPaused(shouldPause);
    if (shouldPause) {
      if (state.holdEvent) {
        state.holdEvent.holding = false;
        state.holdPointerId = null;
        dom.btnRitualHold.classList.remove('held');
        AUDIO.setShielding(false);
      }
      AUDIO.setInfrasound(0);
    }
  }

  function clearDollSpelling() {
    state.dollSpellText = '';
    state.dollSpellRevealed = '';
    state.dollSpellCharIdx = 0;
    state.dollSpellTimer = 0;
    state.dollActiveLetter = '';
    dom.boardSpell.hidden = true;
    dom.boardSpell.classList.remove('sworn');
    dom.btnAskDoll.removeAttribute('aria-describedby');
  }

  function scheduleTask(delaySec, fn) {
    state.tasks.push({ remain: Math.max(0.01, delaySec), fn: fn });
  }
  function clearTasks() { state.tasks.length = 0; }

  function getEntityKind() {
    // The first guest is shuffled. Keep the face at the table, in the
    // bargain portraits and in a scare consistent with the named visitor.
    if (state.guest) {
      var guest=sellers.find(person=>person.name===state.guest.name);
      if(guest)return guest.art;
    }
    if (state.hardMode) return state.round % 2 === 1 ? 'old_woman' : 'kuntilanak';
    if (state.round === 1) return 'old_woman';
    if (state.round === 2) return 'kuntilanak';
    return 'shadow';
  }

  /* ---------------- VISUAL / AUDIO HELPERS ---------------- */
  function triggerShake(heavy) {
    dom.app.classList.remove('shake-light', 'shake-heavy');
    void dom.app.offsetWidth;
    dom.app.classList.add(heavy ? 'shake-heavy' : 'shake-light');
  }

  function triggerFlash(isDanger) {
    dom.damageFlash.classList.remove('flash-red', 'flash-suci');
    void dom.damageFlash.offsetWidth;
    dom.damageFlash.classList.add(isDanger ? 'flash-red' : 'flash-suci');
    state.flashAmt = isDanger ? 0.35 : 0.25;
  }

  function showToast(msg, durSec) {
    dom.toastMsg.textContent = msg;
    dom.toastMsg.hidden = false;
    state.toastTimer = durSec || 2.1;
  }

  function setSpeech(text) {
    dom.entitySpeech.textContent = text;
  }

  function spawnParticles(x, y, color, count, speed, gravity, life) {
    for (var i = 0; i < count; i++) {
      if (state.particles.length >= 64) state.particles.shift();
      var ang = Math.random() * Math.PI * 2;
      var spd = speed * (0.35 + Math.random() * 0.8);
      state.particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 4,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - speed * 0.3,
        g: gravity,
        r: 1.2 + Math.random() * 1.8,
        color: color,
        life: life * (0.65 + Math.random() * 0.5),
        maxLife: life
      });
    }
  }

  function getCandlePos(side, index, maxCandles) {
    var spread = maxCandles <= 2 ? 56 : (maxCandles === 3 ? 42 : 34);
    var startX = W * 0.5 - ((maxCandles - 1) * spread) * 0.5;
    return {
      x: startX + index * spread,
      y: side === 'entity' ? 162 : 266
    };
  }

  function spawnCandleSmoke(side, idx, maxC) {
    var pos = getCandlePos(side, idx, maxC);
    for (var i = 0; i < 10; i++) {
      if (state.particles.length >= 64) state.particles.shift();
      state.particles.push({
        x: pos.x + (Math.random() - 0.5) * 4,
        y: pos.y - 16,
        vx: (Math.random() - 0.5) * 9,
        vy: -16 - Math.random() * 18,
        g: -3,
        r: 2 + Math.random() * 2.5,
        color: 'rgba(182,174,166,0.58)',
        life: 1.0 + Math.random() * 0.6,
        maxLife: 1.6
      });
    }
  }

  /* ---------------- START META & TENSION ---------------- */
  function updateStartMeta() {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, '0');
    var mm = String(now.getMinutes()).padStart(2, '0');
    dom.startClockFlavor.textContent = hh + ':' + mm + ' WIB';

    if (save.deaths > 0 || save.wins > 0 || save.hardWins > 0) {
      var mem = '';
      if (save.hardWins > 0) {
        mem = 'dia masih mengingatmu dari malam kliwon. rekor ' + save.bestStreak + ' babak.';
      } else if (save.deaths > save.wins) {
        mem = 'lilinmu sudah padam ' + save.deaths + ' kali di meja ini. sumbunya masih hangat.';
      } else if (save.wins > 0) {
        mem = 'kamu pernah lolos ' + save.wins + ' kali... kenapa duduk lagi di kursi yang sama?';
      }
      dom.startMemoryFlavor.textContent = mem;
      dom.startMemoryFlavor.hidden = false;

      dom.startStats.textContent =
        'selamat ' + save.wins + ' • kliwon ' + save.hardWins +
        ' • padam ' + save.deaths + ' • ending ' + save.endings.length + '/4';
      dom.startStats.hidden = false;
    } else {
      dom.startMemoryFlavor.hidden = true;
      dom.startStats.hidden = true;
    }

    syncMuteUI();
  }

  function syncMuteUI() {
    AUDIO.setMuted(save.muted);
    dom.iconSoundOn.hidden = save.muted;
    dom.iconSoundOff.hidden = !save.muted;
  }

  function computeTension() {
    if (state.phase === 'start') return 0.22;
    if (state.phase === 'victory') return 0.05;
    if (state.phase === 'gameover' || state.phase === 'jumpscare' || state.phase === 'dread_beat') return 0.95;

    var ten = state.round === 1 ? 0.18 : (state.round === 2 ? 0.36 : 0.54);
    if (state.hardMode) ten += 0.14;
    if (state.playerCandles <= 1) ten = Math.max(ten + 0.32, 0.80);
    else if (state.playerCandles === 2 && state.playerMaxCandles >= 3) ten += 0.12;
    if (state.entityCandles === 1) ten += 0.10;
    if (state.mantraActive) ten += 0.22;
    if (state.holdEvent) ten = Math.max(ten + 0.20, 0.72);
    return clamp(ten, 0, 1);
  }

  /* ---------------- GAME LIFECYCLE ---------------- */
  function setGameplayHUD(visible) {
    if(!visible&&lostSeat)lostSeat.hidden=true;
    if(!visible&&bargain)bargain.hidden=true;
    dom.hudTop.hidden = !visible;
    dom.whisperStrip.hidden = !visible;
    dom.controlDeck.hidden = !visible;
  }

  var bargain=document.getElementById('bargain'),parley=document.getElementById('parley');
  var parleyInk=parley.querySelector('canvas').getContext('2d');
  var priceTag=document.getElementById('parley-price');
  priceTag.setAttribute('aria-live','polite');
  parleyInk.canvas.style.cursor='pointer';
  parleyInk.canvas.onclick=function(e){
    var bounds=this.getBoundingClientRect();
    var target=Math.floor((e.clientX-bounds.left)*state.dealings.count/bounds.width);
    parley.querySelector('[data-spirit="'+target+'"]')?.click();
  };
  var sellers=[
    {name:'Ratri',art:'old_woman',likes:'incense',offer:'“Kubaca bilah teratas. Asap bikin suaraku jernih.”',bonus:'Satu barang lawan ikut hangus.'},
    {name:'Karto',art:'shadow',likes:'salt',offer:'“Kutahan tangan lawan satu giliran. Garam bikin talinya kuat.”',bonus:'Lawan kehilangan hak mengintip dari kursi.'},
    {name:'Sari',art:'kuntilanak',likes:'mirror',offer:'“Bilah paling atas kupindah ke bawah. Aku kangen lihat wajahku.”',bonus:'Bilah baru diperlihatkan.'},
    {name:'Tanpa nama',art:'shadow',likes:'mantra',offer:'“Satu lilinmu kunyalakan lagi. Nanti namamu kupinjam.”',bonus:'Giliran lawan dilewati.'}
  ];
  function paintSellers(t){
    var d=state.dealings,g=parleyInk,w=310/d.count;
    g.fillStyle='#090504';g.fillRect(0,0,310,103);
    for(var i=0;i<d.count;i++){
      var chosen=i===d.which;
      g.save();g.translate(w*(i+.5),58);g.globalAlpha=chosen?1:.52;
      var light=g.createRadialGradient(0,0,6,0,0,51);
      light.addColorStop(0,chosen?'#db9756':'#896046');light.addColorStop(1,'rgba(81,38,16,0)');
      g.fillStyle=light;g.fillRect(-w*.5,-54,w,105);
      g.rotate(Math.sin(t*1.7+i)*.085+(chosen?-.14:.16));
      var sprite=portraits[sellers[i].art];
      if(sprite?.[0])g.drawImage(sprite[chosen&&Math.sin(t*3)>.56?1:0],-29,-45,58,77);
      if(i===3){
        g.fillStyle='#0b0707';g.fillRect(-19,-23,38,35);
        for(var j=0;j<6;j++){g.fillStyle=j%2?'#b28562':'#443533';g.fillRect(-13+j*5,-25,2,33+Math.cos(t*5+j)*6);}
      }
      g.strokeStyle='#aa7759';g.lineCap='round';g.lineWidth=2.1;
      for(var k=-2;k<=2;k++){
        g.beginPath();g.moveTo(k*3,45);g.lineTo(k*4,30);g.lineTo(k*4+2,24+Math.sin(t*4+k)*3);g.stroke();
      }
      g.restore();
      if(chosen){
        var favorite=state.playerItems[d.pay]===sellers[i].likes;
        g.fillStyle=favorite?'#deb66f':'#b86348';
        g.fillRect(i*w+5,99,w-10,2);
        if(favorite){
          for(var dust=0;dust<7;dust++){
            g.globalAlpha=.5+.4*Math.sin(t*3+dust);
            g.fillRect(i*w+8+(dust*37)%(w-18),94-(dust*11+t*16)%64,2,2);
          }
          g.globalAlpha=1;
        }
      }
    }
  }
  function quoteDeal(){
    var d=state.dealings,s=sellers[d.which],item=state.playerItems[d.pay];
    var liked=item===s.likes,seen=d.signed.includes(s.name);
    var blocked=!item||d.which===1&&state.entitySkipped||d.which===2&&state.deck.length<2||d.which===3&&state.playerCandles>=state.playerMaxCandles;
    document.getElementById('parley-line').textContent=s.offer+' Favoritnya '+ITEMS[s.likes].name.toLowerCase()+'.';
    var extra=s.bonus;
    if(d.which===0&&!state.entityItems.length)extra='Lawan tak punya barang untuk dibakar.';
    if(d.which===1&&(seen||!state.chairs.owed))extra=seen?'Utang lama lunas, tapi kau berutang lagi.':'Tidak ada utang intip.';
    if(d.which===3&&state.entitySkipped)extra='Giliran sudah ditahan. Efeknya tidak bertumpuk.';
    priceTag.textContent=blocked?['Tak ada sesaji.','Lawan sudah terikat. Pilih arwah lain.','Bilah terakhir tak bisa dipindah.','Lilinmu masih lengkap.'][d.which]:
      'Bayar '+ITEMS[item].name+'. '+(liked?extra:'Ia akan mendekat.')+(seen?' Ia akan mengintip di giliran berikut.':'');
    priceTag.dataset.tone=blocked?'locked':seen||!liked?'risk':'reward';
    hudDisabled(document.getElementById('parley-ok'),blocked);
    parley.querySelectorAll('[data-spirit]').forEach(function(b,i){
      b.classList.toggle('chosen',i===d.which);hudPressed(b,i===d.which);
      b.classList.toggle('familiar',d.signed.includes(sellers[i].name));
    });
    parley.querySelectorAll('[data-pay]').forEach(function(b,i){
      b.classList.toggle('chosen',i===d.pay);hudPressed(b,i===d.pay);
      b.classList.toggle('favorite',state.playerItems[i]===s.likes);
    });
    paintSellers(state.time);
  }
  bargain.onclick=function(){
    if(state.phase!=='player_turn'||state.paused||state.dealings.used||!state.playerItems.length||!state.deck.length)return;
    var d=state.dealings;
    d.which=0;d.pay=0;
    var names=document.getElementById('spirit-picks'),items=document.getElementById('pay-picks');
    names.replaceChildren();items.replaceChildren();
    document.getElementById('parley-kicker').textContent='BABAK '+state.round+' · SATU PERJANJIAN';
    sellers.slice(0,d.count).forEach(function(s,i){
      var b=document.createElement('button');b.textContent=s.name;b.type='button';b.dataset.spirit=i;
      b.onclick=function(){d.which=i;quoteDeal();};names.append(b);
    });
    state.playerItems.forEach(function(item,i){
      var b=document.createElement('button');b.textContent=ITEMS[item].name;b.type='button';b.dataset.pay=i;
      b.onclick=function(){d.pay=i;quoteDeal();};items.append(b);
    });
    releaseDrag();quoteDeal();parley.showModal();AUDIO.playChairCreak();
  };
  document.getElementById('parley-back').onclick=function(){parley.close();};
  global.addEventListener('keydown',function(e){if(parley.open)e.stopImmediatePropagation();},true);
  document.getElementById('parley-ok').onclick=function(){
    var d=state.dealings;
    if(!parley.open||d.used||state.paused||state.phase!=='player_turn'||this.disabled)return;
    var s=sellers[d.which],item=state.playerItems.splice(d.pay,1)[0],liked=item===s.likes;
    var seen=d.signed.includes(s.name);
    d.used=true;d.signed.push(s.name);state.itemsUsedTotal++;
    if(!liked)state.entityProximity=clamp(state.entityProximity+.14,0,1);
    if(d.which===0){
      state.playerPeek=state.deck[0].type;state.topInvertedUnknown=false;
      if(liked)state.entityItems.pop();
      setSpeech('Ratri berbisik, “Yang atas '+state.playerPeek+'. Jangan bilang Karto.”');
    }else if(d.which===1){
      state.entitySkipped=true;
      if(liked)state.chairs.owed=false;
      setSpeech('Karto mengikat tangan lawan ke sandaran kursinya.');
    }else if(d.which===2){
      state.deck.push(state.deck.shift());state.topInvertedUnknown=false;
      state.playerPeek=liked?state.deck[0].type:null;state.entityPeek=null;
      state.testimony=null;state.canBurn=false;clearDollSpelling();
      setSpeech('Sari menyelipkan bilah ke dasar tumpukan. “Jangan percaya jawaban lama.”');
    }else{
      state.playerCandles=Math.min(state.playerCandles+1,state.playerMaxCandles);
      if(liked)state.entitySkipped=true;
      setSpeech('Lilin itu menyala. Namamu menghilang dari papan.');
    }
    if(seen)state.chairs.owed=true;
    rememberRisk(liked?-1:1);
    parley.close();AUDIO.playWoodTap(0,true);updateUI();
  };
  var guests=[
    {name:'Ratri',lie:.68,tell:0,attack:.38,warning:'Jangan percaya Ratri kalau bayangannya di kiri.',threat:'Kau pasang lilin buat siapa, Nak?'},
    {name:'Karto',lie:.36,tell:1,attack:.62,warning:'Karto jarang bohong. Awasi jendela kanan.',threat:'Aku cuma ambil yang dijanjikan bapakmu.'},
    {name:'Sari',lie:.54,tell:2,attack:.49,warning:'Sari suka berbohong kalau bayangannya hilang.',threat:'Mbak, boleh aku ikut pulang?'}
  ];
  // The guests judge only what they have seen at the table. Their memory fades
  // after five choices, so a deliberate change of strategy can mislead them.
  function rememberRisk(weight){
    var m=state.reading;
    m.moves.push(weight);
    if(m.moves.length>5)m.moves.shift();
    var sum=m.moves.reduce(function(a,b){return a+b;},0);
    var previous=m.style;
    m.style=sum>=3?'nekat':sum<=-3?'hati-hati':'ragu';
    if(previous!==m.style&&m.style!=='ragu'){
      m.turns++;m.last=m.style;
      state.entityTiltTarget=m.style==='nekat'?.18:-.18;
      showToast(m.style==='nekat'?'“Suka bertaruh, ya?” Dia meraih cermin.':'“Selalu periksa dulu?” Dia melirik garam.',2.7);
    }
  }
  window.Malam?.dialogueWhen?.(()=>state.phase==='player_turn'&&!state.paused&&!chapter?.active&&
    !parley.open&&!state.holdEvent&&!state.slipAnim&&!state.intent&&!state.visitor&&
    state.dollSpellCharIdx>=state.dollSpellText.length&&state.dealPreviewTimer<=0);
  window.Malam?.incident?.(function(e){
    if(state.paused||!['player_turn','entity_turn'].includes(state.phase))return;
    state.visitor={time:e.rare?3.7:2.1,side:e.index%2?1:-1,row:e.index%5,fingers:2+e.phase};
    if(e.rare)AUDIO.playChairCreak();
  });
  var lostSeat=document.getElementById('lost-seat');
  function callWitness(){
    var chairs=state.chairs,depth=state.plus?2:1;
    if(state.phase!=='player_turn'||state.paused||chairs.used||state.deck.length<=depth||
       chairs.fill[chairs.side]<.95)return;
    chairs.used=true;state.sentHome++;
    window.Malam?.reply?.(3,chairs.side ? .62 : -.62);
    chairs.slip=state.deck[depth];
    chairs.owed=true;
    state.entityProximity=clamp(state.entityProximity+.09,0,1);
    rememberRisk(1);
    AUDIO.playChairCreak();
    setSpeech('“Bilah ke-'+(depth+1)+' itu '+chairs.slip.type+'. '+(state.sentHome===1?'Karcis pulangku mana, Mas?':'Yang tadi pulang naik apa? Bus terakhir sudah lewat.')+'”');
    showToast('Saat gilirannya, lawan boleh mengintip.',2.3);
    updateUI();
  }
  lostSeat.addEventListener('click',callWitness);
  function updateChairs(dt){
    var c=state.chairs;
    if(!c||!['dealing','player_turn','entity_turn','animating','hold_event'].includes(state.phase))return;
    c.age+=dt;
    if(!state.chairVoice&&c.age>1.05){state.chairVoice=true;global.Malam?.voice?.();}
    for(var i=0;i<2;i++){
      var invited=i===c.side;
      var occupied=invited?c.age>2.3&&!c.used:state.round>=2&&c.age>4.1;
      var before=c.fill[i];
      c.fill[i]=clamp(before+dt*(occupied?1.12:-1.5),0,1);
      if(invited&&before<.95&&c.fill[i]>=.95){
        AUDIO.playChairCreak();
        if(state.phase==='player_turn'&&!state.firstLesson&&!state.testimony&&!state.playerPeek){
          setSpeech(save.lostSeat?'Yang kalah di babak '+save.lostSeat+' itu… aku sendiri.':'Kursi itu tadi kosong. “Pulangkan aku, nanti kubisikkan bilahnya.”');
        }
        updateUI();
      }
    }
  }
  function startNewGame() {
    window.Malam?.begin();
    chapter.reset();
    state.nightmare=!!window.Malam?.nightmare;
    if(parley.open)parley.close();
    state.dealings={signed:[],used:false,count:3};
    state.sentHome=0;state.chairVoice=false;lostSeat.hidden=true;
    state.plus=!!window.Malam?.plus;
    state.visitor=null;
    state.reading={moves:[],style:'ragu',turns:0,last:''};
    state.firstGuest=Math.floor(Math.random()*3);
    state.exposed=[];
    AUDIO.unlock();
    if (AUDIO.resetForNewRun) AUDIO.resetForNewRun();
    AUDIO.setShielding(false);
    AUDIO.startAmbient();
    AUDIO.playGamelanSting('deal');
    AUDIO.playChairCreak();

    clearTasks();
    clearScareReturnTimer();
    clearDollSpelling();
    state.helpOpen = false;
    state.parentPaused = false;
    state.paused = false;
    state.round = 1;
    state.roundsCleared = 0;
    state.kliwonWinRecorded = false;
    state.damageTakenTotal = 0;
    state.wagersWon = state.wagersLost = 0;
    state.slipsDrawnTotal = 0;
    state.firstLesson=!save.wins&&!save.hardWins&&!save.deaths&&!state.plus&&!state.hardMode;
    state.itemsUsedTotal = 0;
    state.questionsAskedTotal = 0;
    state.draftsSurvived = 0;
    state.turnsSinceDraft = 0;
    state.darkBlind = 0;
    state.flashAmt = 0;
    state.draftStrength = 0;
    state.holdEvent = null;
    state.holdPointerId = null;
    state.slipAnim = null;
    state.particles.length = 0;
    state.dealPreviewTimer = 0;
    state.incenseFx = 0;
    state.mirrorFx = 0;
    state.saltFx = 0;
    state.mantraFx = 0;
    state.toastTimer = 0;
    state.entityHurt = 0;
    state.entityLunge = 0;
    state.entityTilt = 0;
    state.entityTiltTarget = 0;
    state.fingerTapAnim = 0;
    state.intent=null;
    state.reachPose=state.shoulderPose=state.answerPose=0;
    state.lookX = 0;
    state.dragStartX = null;
    state.dollX = 110;
    state.dollY = 204;
    state.dollTargetX = 110;
    state.dollTargetY = 204;
    state.dollTilt = 0;
    state.peekerSide = 0;
    state.peekerAlpha = 0;
    state.peekerTimer = 16;
    state.scareTimer = 0;
    state.scareCustomReason = '';
    state.scareSelfInflicted = false;
    state.scareDeathKind = 'entity_kutukan';
    state.idleTapTimer = 0;
    state.heartbeatTimer = 0.25;
    state.whisperTimer = 10;
    state.falseCueTimer = 16;
    state.sindenTimer = 22;

    dom.btnRitualHold.classList.remove('held');
    dom.edgeDraft.classList.remove('active');
    dom.edgeDanger.classList.remove('active');
    dom.dealBanner.hidden = true;
    dom.toastMsg.hidden = true;
    dom.scareReturn.hidden = true;
    dom.screenStart.hidden = true;
    dom.screenGameover.hidden = true;
    dom.screenVictory.hidden = true;
    dom.modalHelp.hidden = true;
    dom.modalKliwon.hidden = true;
    setGameplayHUD(true);

    document.title = ORIGINAL_TITLE;
    setupRound(1);
  }

  function setupRound(roundNum) {
    clearTasks();
    state.round = roundNum;
    state.snatch=null;
    state.snatchSpent=false;
    state.quick=false;
    state.runOfDraws=0;
    state.dealings.used=false;
    state.dealings.count=Math.random()<(state.plus?.28:.16)?4:3;
    state.chairs={age:0,fill:[0,0],used:false,slip:null,side:(roundNum+save.deaths)%2};
    lostSeat.classList.toggle('right',!!state.chairs.side);
    state.guest=guests[(state.firstGuest+roundNum-1)%3];
    if(state.plus){
      var next=(state.guest.tell+1+roundNum%2)%3;
      state.guest=Object.assign({},state.guest,{tell:next,warning:state.guest.name+' kini sering bohong saat bayangannya '+['di kiri','di kanan','hilang'][next]+'.'});
    }
    state.wager = null;
    state.surgeOwed = false;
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
    state.entityProximity = clamp(0.22 + (roundNum - 1) * 0.16 + (state.hardMode ? 0.10 : 0), 0.22, 0.78);
    state.dollTargetX = 110;
    state.dollTargetY = 204;

    if (state.hardMode) {
      state.playerMaxCandles = 4;
      state.entityMaxCandles = 4;
    } else {
      var c = Math.min(4, roundNum + 1);
      state.playerMaxCandles = c;
      state.entityMaxCandles = c;
    }
    state.playerCandles = state.playerMaxCandles;
    state.entityCandles = state.entityMaxCandles;

    dom.hudRound.textContent = state.hardMode ? ('KLIWON B' + roundNum) : ('BABAK ' + roundNum + '/3');
    dom.hudModeTag.hidden = !state.hardMode;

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
    state.askedThisDeal = false;
    state.testimony=null;
    state.canBurn=false;
    dom.boardSpell.hidden = true;

    var suciCount = 2;
    var kutukanCount = 1;
    if (state.hardMode) {
      var total = 5 + Math.floor(Math.random() * 4);
      kutukanCount = clamp(Math.round(total * 0.5) + (Math.random() < 0.35 ? 1 : 0), 2, total - 2);
      suciCount = total - kutukanCount;
    } else if (state.round === 1) {
      var c1 = pick([[2, 1], [2, 2], [3, 1], [3, 2]]);
      suciCount = c1[0]; kutukanCount = c1[1];
    } else if (state.round === 2) {
      var c2 = pick([[3, 2], [3, 3], [2, 3], [4, 2]]);
      suciCount = c2[0]; kutukanCount = c2[1];
    } else {
      var c3 = pick([[3, 3], [4, 3], [3, 4], [4, 4]]);
      suciCount = c3[0]; kutukanCount = c3[1];
    }

    var deck = [];
    for (var i = 0; i < suciCount; i++) deck.push({ type: 'suci', originalType: 'suci', inverted: false });
    for (var j = 0; j < kutukanCount; j++) deck.push({ type: 'kutukan', originalType: 'kutukan', inverted: false });
    state.dealPreviewSlips = deck.map(function (s) { return s.type; });

    for (var k = deck.length - 1; k > 0; k--) {
      var r = Math.floor(Math.random() * (k + 1));
      var tmp = deck[k]; deck[k] = deck[r]; deck[r] = tmp;
    }
    state.deck = deck;

    var playerGrant = (state.hardMode || window.Malam?.easy) ? 3 : (state.round === 3 ? 3 : 2);
    var entityGrant = state.hardMode ? 3 : (state.round === 1 ? 0 : (state.round === 2 ? 2 : 3));
    grantItems(state.playerItems, playerGrant);
    // A fresh visitor gets one reliable way to check the first answer.
    if(isRoundStart&&!state.hardMode&&!state.plus&&!state.playerItems.includes('incense')){
      state.playerItems[0]='incense';
    }
    grantItems(state.entityItems, (window.Malam?.easy ? Math.max(0,entityGrant-1) : entityGrant)+(state.nightmare?1:0));

    state.dealPreviewTimer = 2.05;
    dom.dealBannerTitle.textContent = isRoundStart
      ? (state.hardMode ? 'taruhan kliwon • babak ' + state.round : 'babak ' + state.round + ' dimulai')
      : 'bilah habis • pembagian baru';
    dom.dealBannerCounts.innerHTML =
      '<span style="color:#ece2cc">' + suciCount + ' suci</span> &nbsp;/&nbsp; ' +
      '<span style="color:#e66b66">' + kutukanCount + ' kutukan</span>';
    dom.dealBannerSub.textContent = state.guest.warning;
    dom.dealBanner.hidden = false;

    AUDIO.playSlipSlide();
    scheduleTask(0.32, function () { AUDIO.playWoodTap(-0.25, false); });
    scheduleTask(0.62, function () { AUDIO.playWoodTap(0.25, false); });
    setSpeech(pick(WHISPERS.deal));
    updateUI();

    scheduleTask(2.05, function () {
      dom.dealBanner.hidden = true;
      AUDIO.playSlipSlide();
      beginTurn(nextTurnOwner || 'player');
    });
  }

  function grantItems(list, count) {
    for (var i = 0; i < count; i++) {
      if (list.length >= 4) break;
      var chosen = pick(ITEM_KEYS);
      var same = list.filter(function (x) { return x === chosen; }).length;
      if (same >= 2) {
        chosen = pick(ITEM_KEYS.filter(function (id) {
          return list.filter(function (item) { return item === id; }).length < 2;
        }));
      }
      list.push(chosen);
    }
  }

  /* ---------------- JELANGKUNG SÉANCE: TANYA / DRAFT / SURGE / DISMISS ---------------- */
  function askJelangkung() {
    if(state.phase!=='player_turn'||state.paused||!state.deck.length)return;
    if(state.canBurn){
      if(burnBlocked())return;
      var at=state.deck.findIndex(function(s,i){return i>0&&s.type==='suci';});
      if(at<0)return;
      state.deck.splice(at,1);
      state.canBurn=false;
      AUDIO.playWoodTap(0,true);
      state.entityAngryGlow=1;
      setSpeech('Satu bilah putih jadi abu. Yang di atas masih sama.');
      updateUI();
      return;
    }
    if(state.testimony){
      rememberRisk(state.playerPeek?-1:2);
      var claim=state.testimony;
      state.testimony=null;
      clearDollSpelling();
      if(claim.lie){
        if(!state.exposed.includes(state.guest.name))state.exposed.push(state.guest.name);
        state.canBurn=state.deck.some(function(s,i){return i>0&&s.type==='suci';}) &&
          !burnBlocked();
        state.playerPeek=state.deck[0].type;
        state.topInvertedUnknown=false;
        state.entityHurt=.6;
        setSpeech('Ketahuan. Bilah sekarang '+state.playerPeek+'. '+(state.canBurn?'Bakar satu suci di bawah?':'Kursinya kosong.'));
        showToast(state.exposed.length+'/2 pembohong terbongkar',2.5);
      }else{
        state.playerCandles=Math.max(0,state.playerCandles-1);
        state.damageTakenTotal++;
        state.entityLunge=.65;
        state.flashAmt=.8;
        setSpeech('Aku tadi jujur. Bayar satu lilin.');
        if(!state.playerCandles)triggerDreadAndScare(true,'Kau menuduh '+state.guest.name+' berbohong. Ia meniup lilin terakhirmu.','bluff');
      }
      updateUI();
      return;
    }
    if(state.askedThisDeal)return;
    state.askedThisDeal=true;
    state.questionsAskedTotal++;
    window.Malam?.reply?.(1,0);
    state.entityProximity=clamp(state.entityProximity+.11,0,1);
    if(state.entityProximity>=.55)state.surgeOwed=true;
    AUDIO.playChairCreak();
    var g=state.guest, tendency=state.reading.style;
    var lie=Math.random()<g.lie+g.lie*(1-g.lie)*(tendency==='hati-hati'?.48:tendency==='nekat'?-.56:0);
    // The shadow is suggestive. Incense and counting are stronger proof.
    var tell=(Math.random()<(state.nightmare?.67:.86))===lie?g.tell:(g.tell+1+Math.floor(Math.random()*2))%3;
    var answer=lie?(state.deck[0].type==='suci'?'kutukan':'suci'):state.deck[0].type;
    state.testimony={lie:lie,tell:tell,answer:answer,flipped:false};
    setSpeech(g.name+' bilang “'+answer+'”. Bayangan '+['di kiri','di kanan','hilang'][tell]+'.');
    startDollSpelling(answer);
    updateUI();
  }

  function startDollSpelling(text) {
    state.dollSpellText = text.toLowerCase();
    state.dollSpellRevealed = '';
    state.dollSpellCharIdx = 0;
    state.dollSpellTimer = 0.12;
    dom.boardSpell.textContent = '...';
    dom.boardSpell.hidden = false;
    dom.boardSpell.classList.remove('sworn');
  }

  // Keep the spoken evidence when the smoke, a witness or an item interrupts.
  // This is the guest's original claim, never a readout of the deck or of lie.
  function writeClaim() {
    var a=state.testimony;
    if(!a||dom.boardSpell.hidden)return;
    dom.boardSpell.classList.add('sworn');
    dom.boardSpell.textContent=state.guest.name+' “'+a.answer+'” · bayangan '+
      ['kiri','kanan','hilang'][a.tell]+(a.flipped?' · dibalik':'');
    dom.btnAskDoll.setAttribute('aria-describedby','board-spell');
  }

  function getBoardPosForChar(ch) {
    if (ch === 'y' || ch === 'a') return { x: 76, y: 185 };
    if (ch === 't' || ch === 'n' || ch === 'k') return { x: 150, y: 185 };
    if (ch === 'p' || ch === 'u' || ch === 'l') return { x: 114, y: 224 };
    var code = ch.charCodeAt(0) - 97;
    var frac = clamp(code / 25, 0, 1);
    return {
      x: 72 + frac * 84,
      y: 200 + Math.sin(frac * Math.PI) * 12
    };
  }

  function startHoldEvent(kind, nextOwner) {
    // kind: 'draft' (protect candle) | 'surge' (hold doll steady) | 'dismiss' (pamit pulang)
    clearDollSpelling();
    state.phase = kind === 'dismiss' ? 'dismiss_ritual' : 'hold_event';
    var dur = kind === 'dismiss' ? 2.6 : (kind === 'draft' ? 2.3 : 2.1);
    var maxT = kind === 'dismiss' ? 9.5 : (kind === 'draft' ? 5.6 : 5.2);

    state.holdEvent = {
      kind: kind,
      duration: dur,
      progress: 0,
      elapsed: 0,
      maxTime: maxT,
      holding: false,
      nextOwner: nextOwner || 'player'
    };

    dom.ritualHoldBar.style.width = '0%';
    dom.btnRitualHold.className = 'tac-hold-btn';
    dom.ritualHoldPrompt.className = 'ritual-hold-prompt';

    if (kind === 'draft') {
      AUDIO.playDraftGust(maxT);
      dom.icoHoldCandle.hidden = false;
      dom.icoHoldDoll.hidden = true;
      dom.ritualHoldPrompt.textContent = 'angin dingin masuk dari pendopo... lindungi lilinmu.';
      dom.ritualHoldMain.textContent = 'LINDUNGI LILIN';
      dom.ritualHoldSub.textContent = 'tahan sampai angin reda';
      setSpeech('anginnya dingin sekali... awas apimu mati.');
    } else if (kind === 'surge') {
      AUDIO.playDollSlide(0);
      AUDIO.playChairCreak();
      dom.btnRitualHold.classList.add('danger-mode');
      dom.icoHoldCandle.hidden = true;
      dom.icoHoldDoll.hidden = false;
      dom.ritualHoldPrompt.textContent = 'jelangkung menggeser sendiri... jangan lepas peganganmu.';
      dom.ritualHoldMain.textContent = 'TAHAN JELANGKUNG';
      dom.ritualHoldSub.textContent = 'tahan sampai tenang';
      startDollSpelling('jangan lepas');
      setSpeech('pegangannya jangan diangkat sebelum selesai.');
    } else {
      // 'dismiss' — Pamit Pulang
      AUDIO.playDraftGust(4.5);
      AUDIO.playSindenHum();
      dom.btnRitualHold.classList.add('dismiss-mode');
      dom.ritualHoldPrompt.classList.add('dismiss');
      dom.icoHoldCandle.hidden = true;
      dom.icoHoldDoll.hidden = false;
      dom.ritualHoldPrompt.textContent = 'lilin merahnya habis. antar boneka ke tulisan pulang.';
      dom.ritualHoldMain.textContent = 'PAMIT PULANG';
      dom.ritualHoldSub.textContent = 'tahan: "pulanglah..."';
      state.dollTargetX = 114;
      state.dollTargetY = 240;
      setSpeech('datang tak dijemput... antarkan aku pulang.');
    }

    updateUI();
  }

  // Remaining hesitation before even a continuous grip comes too late.
  // This reads the hold clock only. It never inspects the bamboo deck.
  function gripMargin(ev){
    return ev.maxTime-ev.elapsed-.35*ev.duration*(1-clamp(ev.progress,0,1));
  }

  function finishHoldEvent(succeeded) {
    var ev = state.holdEvent;
    if (!ev) return;
    state.holdEvent = null;
    state.holdPointerId = null;
    AUDIO.setShielding(false);
    dom.btnRitualHold.classList.remove('held');

    if (ev.kind === 'dismiss') {
      if (succeeded) {
        state.dollTargetX = 114;
        state.dollTargetY = 244;
        AUDIO.playDollSlide(0);
        showToast('jelangkung berhenti tepat di tulisan pulang.', 2.0);
        triggerVictory(true);
      } else {
        // Failed dismissal -> terrifying last lunge!
        triggerDreadAndScare(false, 'waktunya habis sebelum mantra pamit selesai. kursi di depan tidak pernah kosong.', 'dismiss');
      }
      return;
    }

    if (succeeded) {
      state.draftsSurvived++;
      if (ev.kind === 'draft') {
        showToast('apimu tetap menyala melewati angin dingin.', 1.9);
        setSpeech('tanganmu hangat... apinya tidak padam.');
      } else {
        window.Malam?.reply?.(2,-.34);
        showToast('boneka jelangkung kembali diam di atas kertas.', 1.9);
        setSpeech('bagus... kamu tidak melepasnya.');
      }
      updateUI();
      scheduleTask(0.65, function () { beginTurn(ev.nextOwner); });
    } else {
      // Failed draft or doll surge!
      AUDIO.playCandleSnuff(false);
      AUDIO.playWoodTap(0, true);
      AUDIO.vibrate([90, 40, 90], function () { triggerShake(true); });
      triggerFlash(true);
      state.darkBlind = 0.85;
      state.entityProximity = clamp(state.entityProximity + 0.18, 0, 1);

      if (state.playerCandles > 1) {
        spawnCandleSmoke('player', state.playerCandles - 1, state.playerMaxCandles);
        state.playerCandles--;
        state.damageTakenTotal++;
        showToast(ev.kind === 'draft'
          ? 'angin dingin memadamkan satu lilin nyawamu.'
          : 'pegangan terlepas... satu lilinmu mati tertiup.', 2.2);
        setSpeech('satu lilin padam tanpa bilah... sayang sekali.');
        updateUI();
        scheduleTask(1.05, function () { beginTurn('entity'); });
      } else {
        // Down to last candle -> snuff it & trigger dread-beat scare!
        spawnCandleSmoke('player', 0, state.playerMaxCandles);
        state.playerCandles = 0;
        state.damageTakenTotal++;
        triggerDreadAndScare(false, ev.kind === 'draft'
          ? 'angin dingin dari pendopo meniup lilin terakhirmu sampai padam.'
          : 'kamu melepas boneka jelangkung saat ia masih bergerak. sumbumu langsung mati.', ev.kind);
      }
    }
  }

  /* ---------------- TURN FLOW ---------------- */
  function beginTurn(owner) {
    if (state.phase === 'gameover' || state.phase === 'victory' ||
        state.phase === 'kliwon_choice' || state.phase === 'dread_beat' || state.phase === 'jumpscare') return;

    if (state.deck.length === 0) {
      dealNewChamber(owner, false);
      return;
    }

    state.idleTapTimer = 0;
    state.turnsSinceDraft++;

    // Periodic tactile séance events (Draft or Doll Surge) before player's turn
    var canTriggerEvent = owner === 'player' && !state.playerSkipped && state.turnsSinceDraft >= (state.round === 1 ? 4 : 3);
    // A question buys information at the cost of drawing the doll closer.
    var answered = state.surgeOwed;
    if (canTriggerEvent && (answered || Math.random() < (state.round === 1 ? 0.38 : 0.52))) {
      state.turnsSinceDraft = 0;
      state.surgeOwed = false;
      var evKind = (answered || (state.round >= 2 && Math.random() < 0.45)) ? 'surge' : 'draft';
      startHoldEvent(evKind, 'player');
      return;
    }

    if (owner === 'player') {
      if (state.playerSkipped) {
        if(state.playerItems.length){
          state.phase='salt_choice';
          state.saltFx=1.25;
          AUDIO.playSalt();
          setSpeech('“Tinggalkan satu barang di lingkaran garam. Baru kulepas tanganmu.”');
          updateUI();
          return;
        }
        state.playerSkipped = false;
        showToast('Barangmu habis. Garam menahan giliranmu.', 1.9);
        AUDIO.playSalt();
        setSpeech('garamnya menahan tanganmu. giliranku lagi.');
        updateUI();
        scheduleTask(1.05, function () { beginTurn('entity'); });
        return;
      }
      state.phase = 'player_turn';
      if(state.firstLesson&&state.playerItems.includes('incense')){
        setSpeech('Di bawah meja ada pesan. “Bakar kemenyan. Asapnya bisa membaca bilah teratas.”');
      }
      state.entityTiltTarget = 0;
      updateUI();
    } else {
      if (state.entitySkipped) {
        state.entitySkipped = false;
        showToast('garam kasar mengikat sosok di seberang.', 1.9);
        AUDIO.playSalt();
        setSpeech('garam pasar ini perih... lanjutkan giliranmu.');
        state.entityHurt = 0.45;
        updateUI();
        scheduleTask(0.95, function () { beginTurn('player'); });
        return;
      }
      if(state.snatch?.claimed){
        drawSnatchedSlip();
        return;
      }
      state.phase = 'entity_turn';
      if(state.chairs?.owed && state.deck.length){
        state.entityPeek=state.deck[0].type;
        state.chairs.owed=false;
        showToast('Dia menagih janji. Bilah teratas sudah dilihatnya.',2.3);
      }
      state.entityTiltTarget = (Math.random() > 0.5 ? 1 : -1) * 0.14;
      setSpeech(pick(WHISPERS.entityThink));
      updateUI();
      var windowAtTurn=state.snatch;
      scheduleTask(windowAtTurn?windowAtTurn.delay:(state.runOfDraws>=2?.56:.92),function(){
        // A stolen draw may have already finished by the time this fires.
        if(windowAtTurn!==state.snatch)return;
        state.snatch=null;
        if(windowAtTurn)updateUI();
        entityThinkStep();
      });
    }
  }

  /* ---------------- ITEM USAGE ---------------- */
  var saltPrice=document.getElementById('salt-price');
  var saltYield=document.getElementById('salt-yield');
  var drawRow=dom.btnDrawSelf.closest('.action-row');
  var snatchButton=document.getElementById('snatch-slip');
  var snatchMain=snatchButton.querySelector('.tac-main').firstChild;
  var snatchHint=snatchButton.querySelector('.tac-sub');

  // The second slip is a commitment, never a free peek. Only a public white
  // self-draw offers it. Wager outcomes, bindings and an empty pile take priority.
  function offerSnatch(){
    if(state.snatchSpent||state.playerSkipped||state.entitySkipped||
       !state.playerCandles||!state.entityCandles||!state.deck.length)return;
    var delay=window.Malam?.easy||window.NightOptions?.gentle?1.95:state.hardMode?.92:1.27;
    state.snatch={start:state.time,delay:delay,claimed:false,mark:24};
    snatchButton.style.setProperty('--wick','1');
    AUDIO.playWoodTap(-.38,false);
  }
  function snatchSlip(){
    var offer=state.snatch;
    if(!offer||offer.claimed||state.paused||state.snatchSpent||
       state.phase!=='animating'&&state.phase!=='entity_turn')return;
    offer.claimed=true;
    state.snatchSpent=true;
    AUDIO.unlock();
    AUDIO.playWoodTap(.34,true);
    state.fingerTapAnim=1;
    if(state.phase==='entity_turn')drawSnatchedSlip();
    else updateUI();
  }
  function drawSnatchedSlip(){
    state.snatch=null;
    state.entityTiltTarget=0;
    state.entityHurt=.48;
    setSpeech('“Hei. Tadi giliranku.”');
    executeDraw('player','player');
    state.slipAnim.snatch=true;
  }
  snatchButton.addEventListener('click',snatchSlip);
  var quickButton=document.getElementById('quicken');
  var quickLabel=quickButton.querySelector('.tac-main').firstChild;
  var quickHint=quickButton.querySelector('.tac-sub');
  function canQuicken(){
    if(state.snatch||state.holdEvent||!state.playerCandles||!state.entityCandles)return false;
    // Keep the player's choice through an automatic reshuffle or a missed
    // turn when they have no items. A paid or declined release is a choice.
    if(state.quick&&state.runOfDraws>0&&(state.phase==='dealing'||
      state.phase==='animating'&&!state.slipAnim))return true;
    if(state.phase==='entity_turn')return state.playerSkipped||state.runOfDraws>=1;
    return state.phase==='animating'&&state.slipAnim?.actor==='entity'&&(state.playerSkipped||state.runOfDraws>=2);
  }
  function toggleQuick(){
    if(state.paused||!canQuicken())return;
    state.quick=!state.quick;
    AUDIO.playWoodTap(state.quick?.42:-.42,false);
    updateUI();
  }
  quickButton.addEventListener('click',toggleQuick);
  // A binding reaches the hand only when the opponent would pass control.
  // No countdown: choose which resource to lose, or keep it and lose the turn.
  function answerSalt(slot){
    if(state.phase!=='salt_choice'||state.paused)return;
    if(slot!==null&&!state.playerItems[slot])return;
    state.playerSkipped=false;
    state.saltFx=0;
    state.phase='animating';
    if(slot===null){
      setSpeech('“Simpan saja. Aku ambil giliranmu.”');
      showToast('Barangmu tetap utuh. Lawan menarik lagi.',1.6);
      scheduleTask(1.05,function(){beginTurn('entity');});
    }else{
      var item=state.playerItems.splice(slot,1)[0];
      state.itemsUsedTotal++;
      AUDIO.playWoodTap(0,true);
      showToast(ITEMS[item].name+' larut dalam garam. Tanganmu bebas.',2.2);
      setSpeech('“Kok bisa lepas? Siapa yang mengajarimu?”');
      // Resume this turn exactly once, including any outstanding doll event.
      state.turnsSinceDraft--;
      scheduleTask(.48,function(){beginTurn('player');});
    }
    updateUI();
  }
  saltYield.addEventListener('click',function(){answerSalt(null);});
  function usePlayerItem(slotIndex) {
    if(state.phase==='salt_choice'){answerSalt(slotIndex);return;}
    if (state.phase !== 'player_turn' || state.paused) return;
    var itemId = state.playerItems[slotIndex];
    if (!itemId || state.deck.length === 0) return;

    if (itemId === 'incense' && state.playerPeek !== null) {
      showToast('asap kemenyan sudah menyingkap bilah teratas.');
      return;
    }
    if (itemId === 'salt' && state.entitySkipped) {
      showToast('sosok di seberang sudah terikat garam.');
      return;
    }
    if (itemId === 'mantra' && state.mantraActive) {
      showToast('mantra lilin sudah menyala (2x padam).');
      return;
    }

    var repeated=chapter.track(itemId);
    if(itemId==='salt'&&(repeated>=3||chapter.haunted)&&!state.chairs.saltLearned){
      state.chairs.saltLearned=true;
      state.chairs.owed=true;
      showToast(chapter.haunted?'Sari meniup garam ke wajahmu. Lawan mengintip pada giliran berikut.':'Ia hafal bau garam. Ia mengintip saat gilirannya.',3);
    }
    state.playerItems.splice(slotIndex, 1);
    state.itemsUsedTotal++;
    applyItemEffect('player', itemId);
    updateUI();
  }

  function applyItemEffect(actor, itemId) {
    var isPlayer = actor === 'player';
    var topSlip = state.deck[0];

    if (itemId === 'incense') {
      AUDIO.playIncense();
      state.incenseFx = 1.5;
      spawnParticles(52, 224, 'rgba(128, 210, 202, 0.85)', 12, 26, -12, 1.0);
      if (isPlayer) {
        state.playerPeek = topSlip.type;
        state.topInvertedUnknown = false;
        showToast('asap kemenyan menyingkap: ' + (topSlip.type === 'kutukan' ? 'bilah kutukan (merah)' : 'bilah suci (putih)'), 2.5);
        setSpeech(state.firstLesson
          ? topSlip.type==='suci'?'Asap putih. TARIK SENDIRI untuk main lagi.':'Asap merah. SODORKAN agar lilinnya padam.'
          : 'asap kemenyan membocorkan isi meja...');
      } else {
        state.entityPeek = topSlip.type;
        state.entityTiltTarget = -0.18;
        showToast('sosok membakar kemenyan dan mengintip bilah teratas...', 1.8);
        setSpeech('asapnya berbisik... aku tahu mana isinya.');
      }
    } else if (itemId === 'salt') {
      AUDIO.playSalt();
      state.saltFx = 1.25;
      if (isPlayer) {
        state.entitySkipped = true;
        spawnParticles(W * 0.5, 174, 'rgba(220, 232, 240, 0.9)', 14, 38, 10, 0.8);
        showToast('garam ditabur — satu giliran sosok terikat.', 2.1);
        setSpeech('garam kasar... kamu mengikat tanganku.');
      } else {
        state.playerSkipped = true;
        spawnParticles(W * 0.5, 256, 'rgba(220, 232, 240, 0.9)', 14, 38, 10, 0.8);
        showToast('sosok menabur garam — giliranmu berikutnya terikat.', 2.0);
        setSpeech('diam dulu di kursimu.');
      }
    } else if (itemId === 'mirror') {
      AUDIO.playMirror();
      state.mirrorFx = 1.2;
      spawnParticles(164, 218, 'rgba(186, 170, 238, 0.9)', 14, 44, 8, 0.75);
      var wasKnown = state.playerPeek !== null || (!state.topInvertedUnknown && isDeckCertain());
      topSlip.type = topSlip.type === 'suci' ? 'kutukan' : 'suci';
      topSlip.inverted = !topSlip.inverted;
      if(state.testimony){
        state.testimony.flipped=!state.testimony.flipped;
        writeClaim();
      }
      if (wasKnown) state.playerPeek = topSlip.type;
      if (state.entityPeek !== null) state.entityPeek = topSlip.type;
      state.topInvertedUnknown = !wasKnown && topSlip.inverted;

      if (isPlayer) {
        showToast(state.playerPeek !== null
          ? 'cermin membalik bilah menjadi ' + (state.playerPeek === 'kutukan' ? 'kutukan.' : 'suci.')
          : 'cermin retak membalik sifat bilah teratas.', 2.2);
        setSpeech(state.testimony
          ?state.testimony.flipped?'Bilahnya terbalik. Yang kau bantah itu ucapanku tadi.':'Kembali seperti semula. Masih mau membantah?'
          :'cermin tua itu memelintir nasib...');
      } else {
        showToast('sosok membalik bilah teratas dengan cermin retak.', 2.0);
        setSpeech('yang putih jadi merah... atau sebaliknya.');
      }
    } else if (itemId === 'mantra') {
      AUDIO.playMantra();
      state.mantraActive = true;
      state.mantraFx = 1.4;
      state.entityAngryGlow = 0.78;
      spawnParticles(W * 0.5, 214, 'rgba(242, 112, 48, 0.92)', 16, 48, -16, 0.85);
      AUDIO.vibrate([30, 25, 45], function () { triggerShake(false); });
      if (isPlayer) {
        showToast('mantra lilin aktif — tarikan berikut memadamkan 2 lilin.', 2.2);
        setSpeech('api berlipat dua... hati-hati mengenai dirimu.');
      } else {
        AUDIO.playEntityGroan(true);
        showToast('sosok merapal mantra lilin (2x padam).', 2.0);
        setSpeech('dua lilin sekaligus. lihat seberapa terang nyawamu.');
      }
    }
  }

  function isDeckCertain() {
    var s = 0, k = 0;
    for (var i = 0; i < state.deck.length; i++) {
      if (state.deck[i].type === 'suci') s++; else k++;
    }
    return s === 0 || k === 0;
  }

  /* ---------------- DRAW RESOLUTION ---------------- */
  var wagerSame = document.getElementById('wager-same');
  var wagerDifferent = document.getElementById('wager-different');
  var wagerLabel = document.getElementById('wager-label');

  function burnBlocked(){
    var b=state.wager;
    return !!b&&!b.result&&state.deck.length<=(b.first?1:2)+(b.skip||0);
  }
  function wagerAllowed() {
    return state.phase==='player_turn' && !state.paused && !state.wager && state.deck.length>=(state.plus?3:2);
  }
  // Scatter salt on the thread instead of binding the guest. The first
  // slip remains public, and NG+ still ignores the middle slip.
  function canRetie(){
    var b=state.wager;
    return state.phase==='player_turn'&&!state.paused&&b?.first&&!b.result&&!b.retied&&
      state.deck.length>b.skip&&state.playerItems.includes('salt');
  }

  function placeWager(same) {
    if(canRetie()&&same!==state.wager.same){
      state.playerItems.splice(state.playerItems.indexOf('salt'),1);
      state.itemsUsedTotal++;
      state.wager.same=same;
      state.wager.retied=true;
      AUDIO.playWoodTap(0,true);
      setSpeech('Garamnya habis untuk mengikat ulang benang. Sekarang kutagih yang '+(same?'sama.':'beda.'));
      updateUI();
      return;
    }
    if (!wagerAllowed()) return;
    rememberRisk(2);
    state.wager = {same:same, first:null, result:null,skip:state.plus?1:0};
    setSpeech(state.plus?'Bilah pertama dan ketiga. Yang tengah tidak dihitung.':'dua bilah berikutnya. salah tebak, satu nyawamu untukku.');
    showToast('tebakan terkunci. bilah lawan dan perubahan cermin ikut dihitung.',2.4);
    updateUI();
  }

  wagerSame.addEventListener('click',function(){placeWager(true);});
  wagerDifferent.addEventListener('click',function(){placeWager(false);});

  function settleWager(type) {
    var bet=state.wager;
    if (!bet || bet.result) return;
    if (!state.entityCandles || !state.playerCandles) {
      bet.result='gugur';
      return;
    }
    if (!bet.first) { bet.first=type; return; }
    if(bet.skip){bet.skip--;return;}
    var correct = (bet.first===type)===bet.same;
    if (correct) {
      state.wagersWon++;
      bet.result='tepat • lawan terikat';
      state.entitySkipped=true;
      state.entityProximity=Math.max(.12,state.entityProximity-.12);
      setSpeech('benang itu menjeratku lagi. siapa yang mengajarimu?');
      showToast('tepat. satu giliran sosok terikat.',2.1);
    } else {
      state.wagersLost++;
      // Only the wager's knot burns through the spare wick. Damage from
      // the slip itself has already landed and is never reversed.
      if(window.Malam?.carry==='sumbu'&&window.Malam.useCarry()){
        bet.result='meleset • sumbu habis';
        var flame=getCandlePos('player',state.playerCandles-1,state.playerMaxCandles);
        if(!window.NightOptions?.still&&!window.NightOptions?.gentle)
          spawnParticles(flame.x,flame.y-5,'#f6bf67',9,22,-12,.65);
        AUDIO.playIncense();
        setSpeech('“Bau minyak dari mana? Itu bukan sumbu yang kuikat.”');
        showToast('Tebakanmu meleset. Sumbu titipan terbakar menggantikan lilin taruhan.',3.2);
        return;
      }
      bet.result='meleset • −1 lilin';
      resolveCandleDamage('entity','player',1);
      setSpeech('ada satu sumbu lagi yang harus kubawa pulang.');
      showToast('tebakan meleset. satu lilinmu ikut padam.',2.1);
      if (!state.playerCandles) triggerDreadAndScare(false,'dua bilah terbuka. benang taruhan menarik api terakhirmu ke seberang.','wager');
    }
  }

  function executeDraw(actor, target) {
    state.intent=null;
    if (state.deck.length === 0) return;
    state.runOfDraws=actor==='entity'?state.runOfDraws+1:0;

    if(actor==='player'){
      var known=!!state.playerPeek||isDeckCertain();
      rememberRisk(known?-1:target==='player'?2:state.mantraActive?1:0);
    }
    clearDollSpelling();
    state.phase = 'animating';
    state.testimony=null;state.canBurn=false;
    var inverted=state.topInvertedUnknown;
    var slip = state.deck.shift();
    state.slipsDrawnTotal++;
    state.firstLesson=false;

    state.playerPeek = null;
    state.entityPeek = null;
    state.topInvertedUnknown = false;

    var damage = state.mantraActive ? 2 : 1;
    state.mantraActive = false;

    if (damage > 1 || state.round >= state.maxRounds || state.hardMode) {
      AUDIO.triggerVacuumSilence(1.1);
    } else if (state.playerCandles === 1 || state.entityCandles === 1 || state.deck.length<=1) {
      AUDIO.cutAmbientSilence(880);
    }

    AUDIO.playSlipSlide();
    if (actor === 'entity') {
      state.entityLunge = target === 'player' ? 1.0 : 0.42;
    }

    state.slipAnim = {
      actor: actor,
      target: target,
      type: slip.type,
      countedAs:inverted?slip.originalType:slip.type,
      inverted:inverted,
      t: 0,
      dur: 1.02,
      revealed: false
    };

    updateUI();

    scheduleTask(0.45, function () {
      if (state.slipAnim) state.slipAnim.revealed = true;
      state.revealedHistory.push(slip.type);
      AUDIO.playSlipReveal(slip.type === 'kutukan');

      var destY = target === 'player' ? 256 : 168;
      if (slip.type === 'kutukan') {
        spawnParticles(W * 0.5, destY, 'rgba(240, 62, 48, 0.95)', 18, 62, 20, 0.85);
        resolveCandleDamage(actor, target, damage);
      } else {
        spawnParticles(W * 0.5, destY, 'rgba(242, 214, 148, 0.9)', 14, 42, -8, 0.72);
        triggerFlash(false);
        resolveSafeOutcome(actor, target);
      }
      settleWager(slip.type);
      if(actor==='entity'&&target==='entity'&&slip.type==='suci')offerSnatch();
      updateUI();
    });

    scheduleTask(1.34, function () {
      state.slipAnim = null;
      state.entityLunge = 0;

      if (state.playerCandles <= 0) {
        triggerDreadAndScare(actor === 'player');
        return;
      }
      if (state.entityCandles <= 0) {
        handleEntityDefeated();
        return;
      }

      var nextOwner = (slip.type === 'suci' && actor === target)
        ? actor
        : (actor === 'player' ? 'entity' : 'player');
      beginTurn(nextOwner);
    });
  }

  function resolveCandleDamage(actor, target, damage) {
    AUDIO.playCandleSnuff(damage > 1);

    if (target === 'player') {
      var actualDmg = Math.min(state.playerCandles, damage);
      for (var i = 0; i < actualDmg; i++) {
        spawnCandleSmoke('player', state.playerCandles - 1 - i, state.playerMaxCandles);
      }
      state.playerCandles = Math.max(0, state.playerCandles - damage);
      state.damageTakenTotal += actualDmg;
      state.entityProximity = clamp(state.entityProximity + 0.14, 0, 1);
      state.darkBlind = damage > 1 ? 0.95 : 0.78;

      if (state.playerCandles === 1) {
        state.whisperTimer = 8.5 + Math.random() * 4.5;
        scheduleTask(0.8, function () {
          if (state.phase !== 'gameover' && state.phase !== 'victory' && state.playerCandles === 1) {
            AUDIO.playVocalHorror('whisper_close', Math.random() < 0.5 ? -0.9 : 0.9, 0, 0.7, 0.9);
          }
        });
      }

      triggerFlash(true);
      AUDIO.vibrate(damage > 1 ? [90, 40, 120] : [75, 35, 65], function () { triggerShake(true); });

      if (actor === 'player') {
        setSpeech(pick(WHISPERS.playerKutukanSelf));
        showToast('bilah kutukan — ' + actualDmg + ' lilin nyawamu padam.', 1.8);
      } else {
        setSpeech(pick(WHISPERS.entityHitsPlayer));
        showToast('sosok membakarmu — ' + actualDmg + ' lilin nyawa padam.', 1.8);
      }
    } else {
      var eDmg = Math.min(state.entityCandles, damage);
      for (var j = 0; j < eDmg; j++) {
        spawnCandleSmoke('entity', state.entityCandles - 1 - j, state.entityMaxCandles);
      }
      state.entityCandles = Math.max(0, state.entityCandles - damage);
      state.entityHurt = 1.0;
      state.entityAngryGlow = 1.0;
      state.darkBlind = 0.42;

      AUDIO.playEntityGroan(true);
      AUDIO.vibrate([45, 25, 55], function () { triggerShake(false); });

      if (actor === 'player') {
        setSpeech(pick(WHISPERS.entityHit));
        showToast('kutukan mengenai sosok — ' + eDmg + ' lilin merah padam.', 1.8);
      } else {
        setSpeech(pick(WHISPERS.entitySelfKutukan));
        showToast('sosok menarik kutukan sendiri — ' + eDmg + ' lilin merah padam.', 1.8);
      }
    }
  }

  function resolveSafeOutcome(actor, target) {
    if (actor === 'player' && target === 'player') {
      setSpeech(pick(WHISPERS.playerSuciSelf));
      showToast('bilah suci — lilin aman, bonus giliran.', 1.6);
    } else if (actor === 'player' && target === 'entity') {
      setSpeech(pick(WHISPERS.entitySafeFromPlayer));
      showToast('bilah suci — giliran berpindah ke seberang.', 1.6);
    } else if (actor === 'entity' && target === 'entity') {
      setSpeech(pick(WHISPERS.entitySelfSuci));
      showToast('sosok menarik bilah suci — bonus giliran.', 1.6);
    } else {
      setSpeech(pick(WHISPERS.entityMissesPlayer));
      showToast('bilah suci — lilinmu selamat.', 1.6);
    }
  }

  /* ---------------- SMART ENTITY AI ---------------- */
  function entityThinkStep() {
    if (state.phase !== 'entity_turn' || state.paused) return;
    if (state.deck.length === 0) {
      dealNewChamber('entity', false);
      return;
    }

    var remSuci = 0, remKutukan = 0;
    for (var i = 0; i < state.deck.length; i++) {
      var slip = state.deck[i];
      var visibleType = state.topInvertedUnknown && i === 0 ? slip.originalType : slip.type;
      if (visibleType === 'suci') remSuci++; else remKutukan++;
    }
    var total = state.deck.length;
    var pKutukan = (state.topInvertedUnknown ? remSuci : remKutukan) / total;
    var knownTop = state.entityPeek || (pKutukan === 1 ? 'kutukan' : (pKutukan === 0 ? 'suci' : null));
    var approach=state.reading.style;
    var canUseItems = state.nightmare || state.hardMode || state.round >= 2;

    if (canUseItems && state.entityItems.length > 0) {
      var idxInc = state.entityItems.indexOf('incense');
      if (idxInc !== -1 && knownTop === null && total > 1) {
        state.entityItems.splice(idxInc, 1);
        applyItemEffect('entity', 'incense');
        updateUI();
        scheduleTask(1.0, entityThinkStep);
        return;
      }

      var idxMir = state.entityItems.indexOf('mirror');
      // It can sabotage a wager only with knowledge gained by ordinary play.
      var bet=state.wager;
      if (idxMir!==-1 && knownTop && bet && bet.first && !bet.result &&
          (knownTop===bet.first)===bet.same && (state.hardMode || state.playerCandles===1 || approach==='nekat')) {
        state.entityItems.splice(idxMir,1);
        applyItemEffect('entity','mirror');
        setSpeech('kau lupa satu hal. aku juga bisa mengubah bilah.');
        updateUI();
        scheduleTask(1,entityThinkStep);
        return;
      }
      if (idxMir !== -1 && knownTop === 'suci') {
        if (state.hardMode || state.playerCandles <= 2 || state.entityItems.indexOf('mantra') !== -1 || Math.random() < 0.72) {
          state.entityItems.splice(idxMir, 1);
          applyItemEffect('entity', 'mirror');
          updateUI();
          scheduleTask(1.0, entityThinkStep);
          return;
        }
      }

      var idxSalt = state.entityItems.indexOf('salt');
      if (idxSalt !== -1 && !state.playerSkipped && total >= 2 && (knownTop === 'kutukan' || pKutukan >= (approach==='hati-hati'?.3:.5) || state.entityCandles === 1)) {
        state.entityItems.splice(idxSalt, 1);
        applyItemEffect('entity', 'salt');
        updateUI();
        scheduleTask(0.95, entityThinkStep);
        return;
      }

      var idxMan = state.entityItems.indexOf('mantra');
      if (idxMan !== -1 && !state.mantraActive && state.playerCandles >= 2 &&
          (knownTop === 'kutukan' || (!knownTop && pKutukan >= (approach==='nekat'?.57:.68)))) {
        state.entityItems.splice(idxMan, 1);
        applyItemEffect('entity', 'mantra');
        updateUI();
        scheduleTask(1.0, entityThinkStep);
        return;
      }
    }

    var target = 'player';
    if (knownTop === 'kutukan') target = 'player';
    else if (knownTop === 'suci') target = 'entity';
    else {
      var noise = (!state.hardMode && state.round === 1) ? (Math.random() - 0.5) * 0.24 : (Math.random() - 0.5) * 0.08;
      var threshold=(state.nightmare?.5:state.guest.attack)+(approach==='nekat'?-.11:approach==='hati-hati'?.08:0);
      // When the last candle is at stake, avoid drawing on herself. A bound
      // opponent on the other hand gives her time to fish for a safe slip.
      if(state.entityCandles===1)threshold-=.13;
      else if(state.playerSkipped&&total>1)threshold+=.09;
      target = (pKutukan + noise >= threshold) ? 'player' : 'entity';
    }

    AUDIO.playWoodTap(0.15, true);
    state.fingerTapAnim = 1.0;
    state.intent={target:target,certain:!!knownTop};
    setSpeech(target === 'player' ? state.guest.threat :
      knownTop?'Yang ini tak akan melukai aku.':'Coba... biar aku dulu.');
    scheduleTask(knownTop?.54:.8, function () { executeDraw('entity', target); });
  }

  /* ---------------- ROUND CLEAR, DREAD-BEAT JUMPSCARE & ENDINGS ---------------- */
  function handleEntityDefeated() {
    state.roundsCleared++;
    if (state.roundsCleared === 3) window.WarungIndieSDK?.achieve?.('mj-win');
    if (state.roundsCleared > save.bestStreak) {
      save.bestStreak = state.roundsCleared;
      writeSave(save);
    }

    if (state.hardMode) {
      if (state.round >= 3) {
        if (!state.kliwonWinRecorded) {
          state.kliwonWinRecorded = true;
          save.hardWins++;
          unlockEnding('taruhan_kliwon');
          writeSave(save);
        }
        state.phase = 'kliwon_choice';
        AUDIO.playGamelanSting('victory');
        dom.kliwonTitle.textContent = 'babak ' + state.round + ' kliwon selesai';
        dom.kliwonDesc.textContent =
          'runtutan saat ini ' + state.roundsCleared + ' babak (rekor ' + save.bestStreak + '). ' +
          'kamu boleh pamit pulang sekarang, atau teruskan taruhan sampai subuh.';
        dom.modalKliwon.hidden = false;
        updateUI();
        return;
      }
      AUDIO.playGamelanSting('deal');
      showToast('lilin merahnya padam — masuk babak ' + (state.round + 1) + '.', 2.0);
      setSpeech('belum selesai... malam kliwon masih panjang.');
      scheduleTask(1.9, function () { setupRound(state.round + 1); });
      return;
    }

    if (state.round < state.maxRounds) {
      AUDIO.playGamelanSting('deal');
      showToast('babak ' + state.round + ' selesai — lilin dinyalakan ulang.', 2.0);
      setSpeech('satu babak lewat... kursi ini belum kosong.');
      scheduleTask(2.0, function () { setupRound(state.round + 1); });
    } else {
      // Babak 3 cleared -> initiate Pamit Pulang dismissal ritual!
      startHoldEvent('dismiss', 'player');
    }
  }

  // Loop 6 & 8: 0.35s vacuum dread-beat -> 0.85s 3-frame lunging jumpscare -> Game Over!
  function triggerDreadAndScare(selfInflicted, customReason, deathKind) {
    if (state.phase === 'dread_beat' || state.phase === 'jumpscare' || state.phase === 'gameover') return;
    clearTasks();
    clearScareReturnTimer();
    clearDollSpelling();
    state.phase = 'dread_beat';
    state.helpOpen = false;
    state.parentPaused = false;
    state.paused = false;
    state.holdEvent = null;
    state.holdPointerId = null;
    state.scareTimer = 0;
    state.scareSelfInflicted = !!selfInflicted;
    state.scareCustomReason = customReason || '';
    state.scareDeathKind = deathKind || (selfInflicted ? 'self_kutukan' : 'entity_kutukan');
    AUDIO.setShielding(false);
    dom.btnRitualHold.classList.remove('held');
    dom.dealBanner.hidden = true;
    dom.toastMsg.hidden = true;
    dom.modalHelp.hidden = true;
    dom.modalKliwon.hidden = true;
    dom.scareReturn.hidden = true;
    dom.edgeDraft.classList.remove('active');
    dom.edgeDanger.classList.remove('active');
    setGameplayHUD(false);
    AUDIO.playDreadBeat();
  }

  function finalizeGameOver() {
    window.Malam?.end();
    state.phase = 'gameover';
    clearTasks();
    clearScareReturnTimer();
    save.deaths++;
    if (state.playerCandles === 0) window.WarungIndieSDK?.achieve?.('mj-extinguished');
    save.lostSeat=state.round;
    writeSave(save);

    AUDIO.setShielding(false);
    AUDIO.playGamelanSting('gameover');
    AUDIO.setInfrasound(0);
    document.title = 'lilinmu sudah padam...';

    if (state.scareCustomReason) {
      dom.gameoverReason.textContent = state.scareCustomReason;
    } else {
      dom.gameoverReason.textContent = state.scareSelfInflicted
        ? 'tanganmu sendiri menarik bilah kutukan terakhir. asap tipis naik dari sumbu yang mati, dan kursi di depanmu mendadak kosong.'
        : 'sosok di seberang menyodorkan kutukan terakhir. pintu pendopo terkunci dari luar — tinggal kursi kosong dan sisa lilin.';
    }

    if(state.sentHome)dom.gameoverReason.textContent+=' Kondektur menyobek karcis ke-'+(state.sentHome+1)+'. “Yang ini tinggal di sini.”';
    if (dom.gameoverTip) {
      var tipMap = {
        draft: 'catatan meja: saat tepi layar membiru dan angin masuk, tekan lalu tahan LINDUNGI LILIN hingga bilah penuh.',
        surge: 'catatan meja: saat boneka jelangkung bergerak sendiri, tahan TAHAN JELANGKUNG tanpa dilepas sampai tenang.',
        dismiss: 'catatan meja: di akhir babak terakhir, tahan PAMIT PULANG sampai boneka berhenti tepat di tulisan PULANG.',
        self_kutukan: 'catatan meja: hitung bilah yang sudah terbuka, atau pakai kemenyan dan cermin sebelum menarik sendiri.',
        entity_kutukan: 'catatan meja: ikat giliran sosok dengan garam atau balik bilah teratas dengan cermin saat kutukan tersisa banyak.'
      };
      dom.gameoverTip.textContent = tipMap[state.scareDeathKind] || tipMap.entity_kutukan;
    }

    dom.gameoverStats.textContent =
      (window.Malam?.easy ? 'mudah' : state.hardMode ? 'malam kliwon' : 'ritual standar') + ' • babak ' + state.round +
      ' • ' + state.slipsDrawnTotal + ' bilah • ' + state.questionsAskedTotal + ' pertanyaan';

    dom.toastMsg.hidden = true;
    dom.dealBanner.hidden = true;
    dom.screenGameover.hidden = false;
    setGameplayHUD(false);
    updateUI();
  }

  function printReceipt(signed) {
    var slip=document.getElementById('victory-receipt');
    var names=document.getElementById('receipt-signatures');
    var trace=document.getElementById('receipt-trace');
    slip.hidden=!signed?.length;
    names.textContent=trace.textContent='';
    if(slip.hidden)return;
    // Keep the order in which each seller first touched the paper.
    var counts=new Map();
    signed.forEach(name=>counts.set(name,(counts.get(name)||0)+1));
    names.textContent=Array.from(counts,([name,n])=>n>1?name+'\u00a0×'+n:name).join(' · ');
    var twice=signed.find((name,i)=>signed.indexOf(name)<i);
    if(counts.has('Tanpa nama'))trace.textContent='Kolom namamu sudah dikerik sampai berlubang.';
    else if(twice)trace.textContent='Cap '+twice+' yang kedua masih basah.';
    else if(signed.length>1)trace.textContent='Semua cap jempol itu milikmu.';
    else trace.textContent={Ratri:'Kertasnya masih mengepulkan asap.',Karto:'Ada butir garam di sela lipatannya.',Sari:'Tulisan ini cuma terbaca di cermin.'}[signed[0]];
  }

  function triggerVictory(dismissedClean) {
    window.Malam?.end();
    state.phase = 'victory';
    var secret=state.exposed.length>=2;
    if(secret)unlockEnding('kursi');
    clearTasks();
    clearScareReturnTimer();
    clearDollSpelling();
    dom.toastMsg.hidden = true;
    dom.dealBanner.hidden = true;
    dom.edgeDraft.classList.remove('active');
    dom.edgeDanger.classList.remove('active');
    setGameplayHUD(false);

    if (!state.hardMode) {
      save.wins++;
    }

    var flawless = state.damageTakenTotal === 0 && dismissedClean;
    if (state.hardMode) {
      unlockEnding('taruhan_kliwon');
    } else if (flawless) {
      unlockEnding('pamit_sempurna');
      unlockEnding('subuh_selamat');
    } else {
      unlockEnding('subuh_selamat');
    }
    writeSave(save);

    AUDIO.playGamelanSting('victory');
    AUDIO.setInfrasound(0);
    document.title = 'subuh — lilin tetap menyala';

    if(secret){
      dom.victoryBadge.textContent='ending 4/4 • dua kesaksian';
      dom.victoryTitle.textContent='KURSI KOSONG';
      dom.victoryDesc.textContent=state.exposed.slice(0,2).join(' dan ')+' menunduk. Di bawah kursi ada surat utang Bapak. Kau mengenali tanda tangannya. Itu tulisanmu.';
    }else if (state.hardMode) {
      dom.victoryBadge.textContent = 'ending 3/4 • saksi malam kliwon';
      dom.victoryTitle.textContent = 'PAMIT SEBELUM SUBUH';
      dom.victoryDesc.textContent = 'Kau antar jelangkung pulang. Menjelang subuh, lilin merah di seberang retak. Dari dalamnya keluar suara Bapak.';
    } else if (flawless) {
      dom.victoryBadge.textContent = 'ending 2/4 • pamit sempurna';
      dom.victoryTitle.textContent = 'PULANG TANPA LUKA';
      dom.victoryDesc.textContent = 'Semua lilinmu masih menyala. Begitu boneka itu selesai mengeja PULANG, kursi di seberang bergeser mundur.';
    } else {
      dom.victoryBadge.textContent = 'ending 1/4 • lilin tetap menyala';
      dom.victoryTitle.textContent = 'SUBUH MENYINGSING';
      dom.victoryDesc.textContent = 'Lilinmu bertahan sampai mantra pamit selesai. Cahaya pagi masuk lewat celah pendopo. Kemenyannya sudah dingin.';
    }

    if (state.wagersWon>state.wagersLost) dom.victoryDesc.textContent += ' Benang merah di kursi itu masih tegang.';
    else if (state.wagersLost) dom.victoryDesc.textContent += ' Sumbu taruhanmu menyala di ambang pintu rumah.';
    dom.victoryEndingsBar.innerHTML = ENDINGS_META.map(function (em) {
      var ok = save.endings.indexOf(em.id) !== -1;
      return '<span class="ending-pill' + (ok ? ' unlocked' : '') + '">' + (ok ? '✓ ' : '') + em.label + '</span>';
    }).join('');

    printReceipt(state.dealings?.signed);
    var parting;
    if(state.sentHome>=2){
      var tickets=['','','Dua','Tiga','Empat','Lima'][state.sentHome]||state.sentHome;
      parting=tickets+' karcis di sakumu. Dari bus kosong, tangan-tangan kecil melambai.';
    }else if(state.sentHome===1)parting='Di karcis terakhir tertulis alamat rumah Bapak.';
    else parting='Di sandaran kursi sebelah terukir namamu.';
    if(state.reading.last==='nekat')parting+=' Kini namamu tercatat sebagai bandar.';
    if(state.reading.last==='hati-hati')parting+=' Di rumah, semua cermin sudah tertutup kain.';
    dom.victoryDesc.textContent+=(chapter.result||'')+'\n'+parting;
    dom.victoryStats.textContent =
      'babak ' + state.roundsCleared + ' • lilin padam ' + state.damageTakenTotal +
      ' • angin dilewati ' + state.draftsSurvived + ' • total selamat ' + save.wins;

    dom.screenVictory.hidden = false;
    updateUI();
  }

  /* ---------------- UI SYNCHRONIZATION ---------------- */
  var lastSlotLayout='';
  function hudText(node,value) {
    var text=String(value);
    if(node.textContent!==text)node.textContent=text;
  }
  function hudHidden(node,value) {
    if(node.hidden!==value)node.hidden=value;
  }
  function hudDisabled(node,value) {
    if(node.disabled!==value)node.disabled=value;
  }

  function hudPressed(button,pressed) {
    var value=String(pressed);
    if(button.getAttribute('aria-pressed')!==value)button.setAttribute('aria-pressed',value);
  }

  var lastChips,lastHistory;
  var wagerRow=document.getElementById('wager');
  var askLabel=dom.btnAskDoll.querySelector('.tac-main');
  function updateUI() {
    var origSuci = 0, origKutukan = 0;
    for (var i = 0; i < state.deck.length; i++) {
      var s = state.deck[i];
      var shown = (state.topInvertedUnknown && i === 0) ? s.originalType : s.type;
      if (shown === 'suci') origSuci++; else origKutukan++;
    }

    // Hold the *public* count until the face and sound are revealed together.
    // A mirror may have flipped an unknown top slip before it was drawn.
    var hidden=state.slipAnim&&!state.slipAnim.revealed?state.slipAnim:null;
    if(hidden){
      if(hidden.countedAs==='suci')origSuci++;else origKutukan++;
    }
    var uncertain=state.topInvertedUnknown||hidden?.inverted;
    hudText(dom.hudDeckCount, (origSuci+origKutukan) + ' bilah');
    hudText(dom.hudSuciLeft, uncertain ? (origSuci + '~') : String(origSuci));
    window.Malam?.gauge?.(dom.hudDeckCount, origSuci/Math.max(1,origSuci+origKutukan));
    hudText(dom.hudKutukanLeft, uncertain ? (origKutukan + '~') : String(origKutukan));

    var isPlayer = state.phase === 'player_turn';
    var bound=state.phase==='salt_choice';
    hudHidden(saltPrice, !bound);
    hudHidden(saltYield, !bound);
    var grab=state.snatch;
    var canRush=!!canQuicken();
    if(!canRush)state.quick=false;
    hudHidden(drawRow, bound||!!grab||canRush);
    hudHidden(quickButton,!canRush);
    if(canRush){
      hudPressed(quickButton,state.quick);
      var speed=state.quick?'KEMBALI PELAN ':'PERCEPAT LAWAN ';
      if(quickLabel.nodeValue!==speed)quickLabel.nodeValue=speed;
      hudText(quickHint,state.quick?'Tempo pulih saat giliranmu.':state.playerSkipped?'Tangan terikat. Percepat sampai bisa bertindak.':'2× sampai ada pilihan baru.');
    }
    hudHidden(snatchButton,!grab);
    if(grab){
      hudDisabled(snatchButton,grab.claimed);
      var label=grab.claimed?'BILAH DI TANGANMU ':'REBUT BILAH ';
      if(snatchMain.nodeValue!==label)snatchMain.nodeValue=label;
      hudText(snatchHint,grab.claimed?'Benangnya putus. Dia menatapmu.':'Tarik untukmu. Suci dapat giliran, kutukan −1 lilin.');
    }
    hudHidden(wagerRow, bound);
    var turnText = isPlayer
      ? 'giliranmu'
      : (state.phase === 'entity_turn' ? 'giliran seberang'
        : (state.holdEvent ? (state.holdEvent.kind === 'dismiss' ? 'pamit pulang' : 'waspada') : 'ritual'));
    if(bound)turnText='terikat';
    if (state.playerMaxCandles) turnText += ' • ' + state.playerCandles + ' vs ' + state.entityCandles;
    hudText(dom.turnIndicator,turnText);
    dom.turnIndicator.classList.toggle('player',isPlayer);
    dom.turnIndicator.classList.toggle('entity',!isPlayer);

    // Optical edge cues
    var inGame = state.phase !== 'start' && state.phase !== 'victory' && state.phase !== 'gameover';
    dom.edgeDanger.classList.toggle('active', inGame && state.playerCandles === 1);
    dom.edgeDraft.classList.toggle('active', inGame && state.draftStrength > 0.25);

    // Toggle hold panel vs tactical panel
    var inHold = !!state.holdEvent;
    hudHidden(dom.ritualHoldWrap, !inHold);
    hudHidden(dom.tacticalWrap, inHold);

    // Status chips
    var chips = [];
    hudHidden(bargain, !state.dealings||!isPlayer||state.paused||state.dealings.used||!state.deck.length||!state.playerItems.length);
    bargain.classList.toggle('right',!state.chairs?.side);
    var witness=state.chairs;
    hudHidden(lostSeat, !witness||!isPlayer||state.paused||witness.used||witness.fill[witness.side]<.95||state.deck.length<(state.plus?3:2));
    if(!lostSeat.hidden)hudText(lostSeat, 'USIR [X]');
    if(witness?.slip){
      var pos=state.deck.indexOf(witness.slip);
      if(pos>=0)chips.push('<span class="effect-chip chip-salt">bilah '+(pos+1)+' • '+witness.slip.type+'</span>');
      else witness.slip=null;
    }
    if (state.holdEvent) {
      if (state.holdEvent.kind === 'draft') chips.push('<span class="effect-chip chip-salt">angin dingin</span>');
      else if (state.holdEvent.kind === 'surge') chips.push('<span class="effect-chip chip-peek-kutukan">jelangkung bergerak</span>');
      else chips.push('<span class="effect-chip chip-mantra">mantra pamit</span>');
    }
    if (state.surgeOwed) chips.push('<span class="effect-chip chip-peek-kutukan">boneka bangun</span>');
    if (uncertain) chips.push('<span class="effect-chip chip-salt">~ sebelum dibalik</span>');
    if (state.mantraActive) chips.push('<span class="effect-chip chip-mantra">mantra 2x</span>');
    if (state.entitySkipped) chips.push('<span class="effect-chip chip-salt">seberang terikat</span>');
    if (state.playerSkipped) chips.push('<span class="effect-chip chip-salt">kamu terikat</span>');
    if (state.playerPeek === 'suci') chips.push('<span class="effect-chip chip-peek-suci">atas: suci</span>');
    else if (state.playerPeek === 'kutukan') chips.push('<span class="effect-chip chip-peek-kutukan">atas: kutukan</span>');
    if(isPlayer&&state.playerItems.length===1&&state.entityItems.includes('salt'))
      chips.push('<span class="effect-chip chip-salt">sisakan 1 untuk lepas</span>');
    if (chips.length === 0) chips.push('<span class="chip-idle">meja tenang</span>');
    var chipHTML=chips.join('');
    if(chipHTML!==lastChips){
      lastChips=chipHTML;
      dom.activeEffects.innerHTML=chipHTML;
    }

    // Revealed history pips
    var html;
    if (state.revealedHistory.length === 0) {
      html = '<span class="hist-label">belum terbuka</span>';
    } else {
      html = '<span class="hist-label">terbuka</span>';
      var start = Math.max(0, state.revealedHistory.length - 8);
      for (var h = start; h < state.revealedHistory.length; h++) {
        var cursed=state.revealedHistory[h]==='kutukan';
        html+='<span role="img" aria-label="'+(cursed?'Kutukan':'Suci')+'" class="hist-pip '+(cursed?'hist-kutukan':'hist-suci')+'"></span>';
      }
    }
    if(lastHistory!==html){
      lastHistory=html;
      dom.revealedHistory.innerHTML=html;
    }

    // Entity inventory summary
    var inventoryText;
    if (state.entityItems.length === 0) {
      inventoryText = 'seberang: kosong';
    } else {
      var names = state.entityItems.map(function (id) { return ITEMS[id].name.toLowerCase(); });
      inventoryText = 'seberang: ' + names.join(', ');
    }
    if(state.chairs?.owed)inventoryText+=' • hak intip';

    hudText(dom.entityInvSummary,inventoryText);

    // 4 Player Item Slots
    var canAct = state.phase === 'player_turn' && !state.paused && state.deck.length > 0;
    var slotsHtml = '';
    for (var slot = 0; slot < 4; slot++) {
      var itemId = state.playerItems[slot];
      if (!itemId) {
        slotsHtml += '<button class="item-slot empty" type="button" disabled><span class="item-name">—</span></button>';
      } else {
        var it = ITEMS[itemId];
        slotsHtml +=
          '<button class="item-slot type-' + it.id + '" type="button" data-slot="' + slot + '"' +
          ' title="' + (bound?'Korbankan '+it.name+' tanpa memakai efeknya':it.desc) + '">' +
          '<span class="item-icon">' + it.svg + '</span>' +
          '<span class="item-name">' + it.name + '</span>' +
          '<span class="item-hint">' + (bound?'korbankan':it.short) + '</span>' +
          '</button>';
      }
    }
    if(lastSlotLayout!==slotsHtml){
      lastSlotLayout=slotsHtml;
      dom.playerItems.innerHTML=slotsHtml;
    }

    // Keep button identity when only the turn or pause state changes.
    for(var index=0;index<state.playerItems.length;index++)
      hudDisabled(dom.playerItems.children[index],!canAct&&(!bound||state.paused));

    var bet=state.wager;
    var retie=canRetie();
    hudDisabled(wagerSame, !wagerAllowed()&&!(retie&&!bet.same));
    hudDisabled(wagerDifferent, !wagerAllowed()&&!(retie&&bet.same));
    hudPressed(wagerSame,!!bet && bet.same);
    hudPressed(wagerDifferent,!!bet && !bet.same);
    var wagerText = retie?bet.first+' • ganti −1 garam':bet ? bet.result || (bet.first ? (bet.skip?'lewati • ':'awal • ')+bet.first : state.plus?'bilah 1 & 3':'menunggu 2 bilah') :
      state.plus ? (state.deck.length<3?'perlu 3 bilah':'tebak 1 & 3 • risiko 1 lilin') :
      state.deck.length<2 ? 'perlu 2 bilah' : 'tebak 2 bilah • risiko 1 lilin';
    if(window.Malam?.carry==='sumbu'&&(!bet||!bet.result)){
      if(!bet&&wagerAllowed())wagerText=state.plus?'bilah 1 & 3 • sumbu cadangan':'tebak 2 bilah • sumbu cadangan';
      else if(bet&&!bet.first)wagerText='sumbu terikat • '+(state.plus?'bilah 1 & 3':'dua bilah');
    }
    hudText(wagerLabel,wagerText);
    hudDisabled(dom.btnDrawSelf, !canAct);
    hudDisabled(dom.btnDrawEntity, !canAct);
    var challenge=state.testimony;
    if(burnBlocked())state.canBurn=false;
    hudDisabled(dom.btnAskDoll, !canAct || (state.askedThisDeal&&!challenge&&!state.canBurn));
    hudText(askLabel, challenge?'BANTAH':state.canBurn?'BAKAR':'TANYA');
    var risky = state.entityProximity + 0.11 >= 0.55;
    dom.btnAskDoll.classList.toggle('risky', risky && !state.askedThisDeal && canAct);
    hudText(dom.askSub, challenge?'risiko 1 lilin':state.canBurn?'−1 suci':state.askedThisDeal?'selesai':state.guest?.name||'jelangkung');
  }

  /* ============================================================================
     ARTISANAL 240x360 CANDLELIT JAVANESE SÉANCE TABLE RENDERER
     ============================================================================ */
  // The deal, wager and emergency timing stay in this module. Hand the
  // table just the current drawing callbacks, never a second deck or clock.
  function paperInk(g){
    var original=srcCtx;
    try{
      srcCtx=g;
      g.translate(-37,-169);
      drawJelangkungBoard(0,state.time);
    }finally{srcCtx=original;}
  }
  function tableInk(g){
    var original=srcCtx;
    try{
      srcCtx=g;
      var t=state.time,hand=state.holdEvent;
      drawVisitor(t);
      if(state.wager&&!state.wager.result&&state.playerCandles>0)drawWagerThread(0);
      if(hand?.kind==='draft'&&state.playerCandles>0){
        var at=getCandlePos('player',state.playerCandles-1,state.playerMaxCandles);
        pinchFlame(at.x,at.y-28,hand);
        if(hand.holding){
          g.save();g.fillStyle='#190d09ca';
          for(var d of [-1,1]){
            g.save();g.translate(120,0);g.scale(d,1);
            g.beginPath();g.moveTo(123,312);g.lineTo(29,314);
            g.bezierCurveTo(53,301,59,226,81,222);
            g.quadraticCurveTo(90,225,78,249);
            g.lineTo(122,266);g.fill();g.restore();
          }
          g.restore();
        }
      }
      if(state.entitySkipped||state.playerSkipped||state.saltFx>0){
        g.save();g.strokeStyle=state.saltFx>0?'#e1ede7c2':'#e1ede78c';g.setLineDash([2,3]);
        g.beginPath();g.ellipse(120,state.playerSkipped?270:166,74,10,0,0,Math.PI*2);g.stroke();g.restore();
      }
      if(state.mirrorFx>0){
        g.save();g.strokeStyle='#d6caff';g.globalAlpha=clamp(state.mirrorFx,0,.85);g.lineWidth=1.5;
        g.beginPath();g.moveTo(154,198);g.lineTo(176,236);g.moveTo(178,202);g.lineTo(156,232);g.stroke();g.restore();
      }
      if(state.playerPeek||state.mantraActive){
        var mark=state.playerPeek==='kutukan'?'#ff4436':state.playerPeek?'#8dffe8':'#ff9c54';
        g.strokeStyle=mark;g.lineWidth=1.4;
        g.strokeRect(181,224-Math.min(8,state.deck.length)*2.4,26,14);
      }
      for(var wisp=0;wisp<3;wisp++){
        g.strokeStyle=state.incenseFx>0?'#9de8eb94':'#dac7b63e';g.lineWidth=.67;
        g.beginPath();g.moveTo(29+wisp,212);
        for(var j=1;j<=7;j++)g.lineTo(29+Math.sin(t*2+wisp*.7+j*.8)*(1+1.35*j)+state.draftStrength*j*3,212-7*j);
        g.stroke();
      }
      if(state.dealPreviewTimer>0)drawDealPreview(0);
      if(state.slipAnim)drawSlipAnimation(0);
      drawParticles(0);
      if(ART&&state.dustMotes.length)ART.updateAndDrawDust(g,state.dustMotes,.016,t,W,H,'rgba(238,206,158,.38)');
    }finally{srcCtx=original;}
  }
  function renderScene() {
    var t = state.time;

    // Loop 8: Dread-Beat pitch black -> 3-Frame Lunging Jumpscare!
    if (state.phase === 'dread_beat') {
      global.JelangkungSet?.hide();
      dstCtx.fillStyle = '#020202';
      dstCtx.fillRect(0, 0, W, H);
      // The last ember catches the face moving around the table.
      var last=state.scareTimer/.35;
      var visitor=portraits[getEntityKind()]?.[last>.82?2:0];
      if(visitor&&last>.27){
        var side=state.guest?.tell===0?-1:state.guest?.tell===1?1:0;
        dstCtx.save();
        dstCtx.globalAlpha=Math.min(.82,(last-.27)*.86);
        dstCtx.translate(W*.5+side*(1-last)*W*.7,H*(.36+last*.12));
        dstCtx.rotate(side*.4*(1-last));
        var reach=W*(.4+last*last*.63);
        dstCtx.drawImage(visitor,-reach*.5,-reach*.6,reach,reach*1.2);
        dstCtx.restore();
      }
      return;
    }
    if (state.phase === 'jumpscare') {
      global.JelangkungSet?.hide();
      if (ART && ART.drawLungingScare) {
        ART.drawLungingScare(dstCtx, W, H, getEntityKind(), clamp(state.scareTimer / 0.85, 0, 1));
      } else {
        dstCtx.fillStyle = '#180406';
        dstCtx.fillRect(0, 0, W, H);
      }
      return;
    }

    var tension = computeTension();
    var swayX = Math.round(state.lookX * 10);
    var draft = state.draftStrength;
    var shieldMul = (state.holdEvent && state.holdEvent.holding && state.holdEvent.kind === 'draft') ? 0.25 : 1.0;
    var effectiveDraft = draft * shieldMul;
    if(global.JelangkungSet?.present(dom.canvas,{
      s:state,kind:getEntityKind(),draft:effectiveDraft,candlePos:getCandlePos,
      paper:paperInk,effects:tableInk
    }))return;

    var flicker = 0.90 + Math.sin(t * 10.7) * 0.045 + Math.sin(t * 21.3) * 0.03 + Math.cos(t * 6.4) * 0.025;
    if (effectiveDraft > 0.1) flicker *= (0.72 + Math.sin(t * 34) * 0.16);

    var totalLit = Math.max(0, state.playerCandles + state.entityCandles);
    var totalMax = Math.max(2, state.playerMaxCandles + state.entityMaxCandles);
    var lightRatio = 0.24 + (totalLit / totalMax) * 0.76;

    // 1. BACK JAVANESE PENDOPO WALL (per-pixel baked plaster + dark teak timber planks)
    srcCtx.fillStyle = '#080605';
    srcCtx.fillRect(0, 0, W, H);
    if (wallTex) {
      srcCtx.save();
      srcCtx.globalAlpha = 0.72;
      srcCtx.drawImage(wallTex, swayX * 0.35 - 6, 0, W + 12, 174);
      srcCtx.restore();
    }

    // Dark teak pendopo wall pillars & horizontal lintel beam
    srcCtx.fillStyle = '#110b08';
    for (var px = 14; px < W; px += 42) {
      srcCtx.fillRect(px + swayX * 0.35, 0, 3, 168);
    }
    srcCtx.fillStyle = '#0d0806';
    srcCtx.fillRect(0, 140, W, 12);
    // Faint dark doorway alcove behind opposite chair
    srcCtx.fillStyle = '#050404';
    srcCtx.fillRect(66 + swayX * 0.35, 22, 108, 124);
    srcCtx.strokeStyle = '#241812';
    srcCtx.lineWidth = 2;
    srcCtx.strokeRect(66 + swayX * 0.35, 22, 108, 124);

    // Twin carved screens. The lamp behind one screen is occluded by a passing figure.
    srcCtx.save(); srcCtx.translate(swayX*.35,0);
    for (var side=0;side<2;side++) {
      var jamb = side ? 179 : 17;
      srcCtx.save(); srcCtx.translate(jamb,43);
      var dusk = srcCtx.createLinearGradient(0,0,0,99);
      dusk.addColorStop(0,'#15161a'); dusk.addColorStop(.58,'#613c28'); dusk.addColorStop(1,'#100d0b');
      srcCtx.fillStyle = dusk; srcCtx.fillRect(0,0,44,100);
      if (state.testimony ? side===state.testimony.tell : side && state.askedThisDeal) {
        var guest = 17 + Math.sin(t*.81)*18;
        srcCtx.fillStyle = '#100c0a';
        srcCtx.beginPath(); srcCtx.ellipse(guest,42,7,11,.34,0,Math.PI*2); srcCtx.fill();
        srcCtx.beginPath(); srcCtx.moveTo(guest,48);
        srcCtx.quadraticCurveTo(guest-16,47,guest-12,97);
        srcCtx.lineTo(guest+17,97);srcCtx.quadraticCurveTo(guest+18,49,guest,48);srcCtx.fill();
      }
      for (var lattice=0;lattice<6;lattice++) {
        srcCtx.fillStyle='#190f09';srcCtx.fillRect(lattice*8,0,4,100);
        srcCtx.fillStyle='#49301c';srcCtx.fillRect(lattice*8,0,.75,100);
      }
      srcCtx.fillStyle='#160e09';srcCtx.fillRect(-3,22,49,4);srcCtx.fillRect(-3,78,49,4);
      srcCtx.strokeStyle='#241811';srcCtx.lineWidth=3;srcCtx.strokeRect(0,0,44,100);
      for (var post=0;post<2;post++) {
        srcCtx.fillStyle='#1a0f0a';srcCtx.fillRect(post*47-5,-25,8,135);
        for(var notch=0;notch<9;notch++) {
          srcCtx.strokeStyle='#563720';srcCtx.lineWidth=1;
          srcCtx.beginPath(); srcCtx.ellipse(post*47-1,notch*12,2,5,.17,0,Math.PI*2);srcCtx.stroke();
        }
      }
      srcCtx.restore();
    }
    srcCtx.restore();

    // Pledged jewellery hanging from the lintel. Only one lot catches
    // the light after a question, when its owner's chair should still be empty.
    srcCtx.save();
    srcCtx.translate(18+swayX*.35,17);
    srcCtx.fillStyle='#392216';srcCtx.fillRect(-8,-5,221,6);
    for(var lot=0;lot<4;lot++){
      var claimed=state.askedThisDeal && lot===Math.min(3,totalMax-totalLit);
      srcCtx.save();
      srcCtx.translate([12,37,169,194][lot],0);
      srcCtx.rotate(Math.sin(t*2.2+lot)*(.05+effectiveDraft*.37)+(claimed?.22:0));
      var cord=lot%2?23:31;
      srcCtx.strokeStyle='#947250';srcCtx.lineWidth=.9;
      srcCtx.beginPath();srcCtx.moveTo(-3,-3);srcCtx.lineTo(0,cord);srcCtx.lineTo(3,-3);srcCtx.stroke();
      srcCtx.fillStyle=claimed?'#e1b470':'#97754e';
      srcCtx.fillRect(-6,6,12,11);
      srcCtx.fillStyle='#39150c';srcCtx.font='bold 7px monospace';srcCtx.textAlign='center';
      srcCtx.fillText('0'+(lot+1),0,14);
      srcCtx.strokeStyle=claimed?'#fff0b5':'#b38343';srcCtx.lineWidth=1.5;
      srcCtx.beginPath();srcCtx.arc(0,cord+4,4,0,Math.PI*2);srcCtx.stroke();
      if(lot%2){
        srcCtx.fillStyle='#b38343';srcCtx.fillRect(-1,cord+8,2,9);
        srcCtx.fillRect(0,cord+14,4,2);
      } else {
        srcCtx.fillStyle=claimed?'#ff6b41':'#7f251d';srcCtx.fillRect(-2,cord+6,4,4);
      }
      srcCtx.restore();
    }
    srcCtx.restore();

    drawLostChairs(t,swayX);
    // 2. OPPOSITE ANTIQUE TEAK CHAIR BACKREST
    var chairShift = Math.sin(t * 1.4) * (state.entityProximity * 1.2);
    var cx = W * 0.5 + swayX * 0.55 + chairShift;
    srcCtx.fillStyle = '#1c120c';
    srcCtx.fillRect(cx - 34, 88, 5, 68);
    srcCtx.fillRect(cx + 29, 88, 5, 68);
    srcCtx.fillRect(cx - 34, 88, 68, 7);
    srcCtx.fillRect(cx - 30, 106, 60, 4);
    srcCtx.fillRect(cx - 30, 122, 60, 4);

    // A faded funeral kebaya fills the chair. Its shoulders rise before the mouth moves.
    var breath = Math.sin(t*1.36)*1.3 + (state.surgeOwed ? 3 : 0);
    srcCtx.save(); srcCtx.translate(cx,119-breath);
    for (var side=-1;side<=1;side+=2) {
      srcCtx.save();srcCtx.scale(side,1);
      var velvet=srcCtx.createLinearGradient(14,0,58,0);
      velvet.addColorStop(0,'#090606');velvet.addColorStop(.57,'#3a2418');velvet.addColorStop(1,'#120a08');
      srcCtx.fillStyle=velvet;srcCtx.beginPath();srcCtx.moveTo(5,-10);
      srcCtx.bezierCurveTo(42,-8,45,-4,52,11);srcCtx.lineTo(66,40);
      srcCtx.lineTo(4,40);srcCtx.fill();
      srcCtx.strokeStyle='#624228';srcCtx.lineWidth=1.2;
      srcCtx.beginPath();srcCtx.moveTo(14,-6);srcCtx.quadraticCurveTo(35,9,48,35);srcCtx.stroke();
      for(var bloom=0;bloom<7;bloom++) {
        var bx = 29+bloom*3, by = 2+bloom*4;
        srcCtx.strokeStyle='#573921';srcCtx.lineWidth=.9;
        srcCtx.beginPath();srcCtx.ellipse(bx,by,2,3,.51,0,Math.PI*2);srcCtx.stroke();
        srcCtx.beginPath();srcCtx.ellipse(bx+5,by,2,3,-.51,0,Math.PI*2);srcCtx.stroke();
      }
      srcCtx.restore();
    }
    srcCtx.restore();

    // 3. MULTI-FRAME 6 FPS UNCANNY ENTITY PORTRAIT ACROSS THE TABLE!
    drawEntityAcrossTable(t, cx, tension);

    // Peripheral shadow apparition fake-out on far left/right pendopo edge
    if (state.peekerAlpha > 0.02 && state.peekerSide !== 0 && portraits.shadow[0]) {
      srcCtx.save();
      srcCtx.globalAlpha = state.peekerAlpha * 0.72;
      var pFrame = (Math.floor(t * 6) % 2);
      var pxEdge = state.peekerSide < 0 ? -18 : W - 54;
      srcCtx.drawImage(portraits.shadow[pFrame], pxEdge + swayX * 0.3, 44, 72, 94);
      srcCtx.restore();
    }

    // 4. ANTIQUE TEAK TABLE PERSPECTIVE TRAPEZOID (y = 152 .. 360)
    srcCtx.save();
    srcCtx.beginPath();
    srcCtx.moveTo(16 + swayX * 0.4, 152);
    srcCtx.lineTo(W - 16 + swayX * 0.4, 152);
    srcCtx.lineTo(W + 24 + swayX * 0.9, H);
    srcCtx.lineTo(-24 + swayX * 0.9, H);
    srcCtx.closePath();
    srcCtx.clip();

    if (woodTex) {
      srcCtx.drawImage(woodTex, swayX * 0.6 - 10, 152, W + 20, 210);
    } else {
      srcCtx.fillStyle = '#2c1c12';
      srcCtx.fillRect(0, 152, W, 208);
    }

    // Subtle dark bevel shading & table planks perspective lines
    var tblGrad = srcCtx.createLinearGradient(0, 152, 0, H);
    tblGrad.addColorStop(0, 'rgba(6, 4, 3, 0.72)');
    tblGrad.addColorStop(0.24, 'rgba(18, 10, 6, 0.24)');
    tblGrad.addColorStop(0.75, 'rgba(10, 6, 4, 0.42)');
    tblGrad.addColorStop(1, 'rgba(3, 2, 2, 0.88)');
    srcCtx.fillStyle = tblGrad;
    srcCtx.fillRect(0, 152, W, H - 152);

    srcCtx.strokeStyle = 'rgba(12, 7, 4, 0.45)';
    srcCtx.lineWidth = 1;
    for (var pl = -2; pl <= 2; pl++) {
      srcCtx.beginPath();
      srcCtx.moveTo(W * 0.5 + pl * 36 + swayX * 0.45, 152);
      srcCtx.lineTo(W * 0.5 + pl * 58 + swayX * 0.9, H);
      srcCtx.stroke();
    }
    srcCtx.restore();

    // Far table lip edge highlight
    srcCtx.fillStyle = '#3d281a';
    srcCtx.fillRect(16 + swayX * 0.4, 152, W - 32, 2);

    // Gnarled shadowy fingers gripping far table edge (taps when idle/thinking!)
    drawEntityFingers(t, swayX);

    // 5. YELLOWED HAND-DRAWN JELANGKUNG RITUAL PAPER BOARD
    drawJelangkungBoard(swayX, t);

    // 6. BRASS KEMENYAN INCENSE BRAZIER (PEDUPAAN) ON LEFT
    drawIncenseBrazier(t, swayX);

    // 7. RITUAL BAMBOO SLIPS DECK ON RIGHT-CENTER
    // Remnants of the last invitation: jasmine buds, broken incense and a knotted thread.
    srcCtx.save();srcCtx.translate(47+swayX*.64,239);
    srcCtx.strokeStyle='#66241b';srcCtx.lineWidth=1.1;
    srcCtx.beginPath();srcCtx.moveTo(-27,-22);srcCtx.bezierCurveTo(15,-2,-32,17,10,11);
    srcCtx.bezierCurveTo(42,6,7,31,53,12);srcCtx.stroke();
    srcCtx.fillStyle='#49311c';srcCtx.fillRect(-19,-4,17,1.5);
    for(var flower=0;flower<13;flower++){
      srcCtx.save();srcCtx.translate(Math.cos(flower*13)*14,Math.sin(flower*7)*7);
      srcCtx.rotate(flower*.7);srcCtx.fillStyle=flower%2?'#b59b61':'#8b7346';
      srcCtx.beginPath();srcCtx.ellipse(0,0,1.2,2.6,0,0,Math.PI*2);srcCtx.fill();
      srcCtx.fillStyle='#4b4327';srcCtx.fillRect(-1,1,1.7,2);srcCtx.restore();
    }
    srcCtx.restore();
    drawBambooDeck(t, swayX);

    // 8. HANDCRAFTED JELANGKUNG DOLL + DYNAMIC CAST SHADOW
    drawJelangkungDoll(t, swayX, effectiveDraft);

    // 9. ENTITY CRIMSON CANDLES (FAR) & PLAYER WHITE TALLOW CANDLES (NEAR)
    if(state.wager&&!state.wager.result&&state.playerCandles>0)drawWagerThread(swayX);
    for (var ei = 0; ei < state.entityMaxCandles; ei++) {
      var ePos = getCandlePos('entity', ei, state.entityMaxCandles);
      var eLit = ei < state.entityCandles;
      drawCandle(ePos.x + swayX * 0.52, ePos.y, eLit, true, t + ei * 1.1, effectiveDraft);
    }
    for (var pi = 0; pi < state.playerMaxCandles; pi++) {
      var pPos = getCandlePos('player', pi, state.playerMaxCandles);
      var pLit = pi < state.playerCandles;
      drawCandle(pPos.x + swayX * 0.85, pPos.y, pLit, false, t + pi * 1.5, effectiveDraft,
        pi===state.playerCandles-1&&state.wager&&!state.wager.result);
      if(pLit&&pi===state.playerCandles-1&&state.holdEvent?.kind==='draft')
        pinchFlame(pPos.x+swayX*.85,pPos.y-28,state.holdEvent);
    }

    // 10. DEAL PREVIEW FAN OR ACTIVE SLIP FLIP ANIMATION
    if (state.dealPreviewTimer > 0) drawDealPreview(swayX);
    if (state.slipAnim) drawSlipAnimation(swayX);

    // 11. SALT RING / MIRROR SHIMMER / MANTRA GLOW EFFECTS
    if (state.entitySkipped || state.playerSkipped || state.saltFx > 0) {
      srcCtx.save();
      srcCtx.strokeStyle = 'rgba(214, 226, 234, ' + (state.saltFx > 0 ? 0.72 : 0.42) + ')';
      srcCtx.setLineDash([2, 3]);
      srcCtx.beginPath();
      srcCtx.ellipse(W * 0.5 + swayX * 0.55, state.playerSkipped?270:166, 74, 10, 0, 0, Math.PI * 2);
      srcCtx.stroke();
      srcCtx.restore();
    }
    if (state.mirrorFx > 0) {
      srcCtx.save();
      srcCtx.strokeStyle = 'rgba(190, 174, 240, ' + clamp(state.mirrorFx, 0, 0.85) + ')';
      srcCtx.lineWidth = 1.5;
      srcCtx.beginPath();
      srcCtx.moveTo(154 + swayX * 0.7, 198);
      srcCtx.lineTo(176 + swayX * 0.7, 236);
      srcCtx.moveTo(178 + swayX * 0.7, 202);
      srcCtx.lineTo(156 + swayX * 0.7, 232);
      srcCtx.stroke();
      srcCtx.restore();
    }

    // 12. PARTICLES & VOLUMETRIC DUST MOTES
    drawParticles(swayX);
    if (ART && state.dustMotes.length) {
      ART.updateAndDrawDust(srcCtx, state.dustMotes, 0.016, t, W, H,
        effectiveDraft > 0.2 ? 'rgba(155, 198, 220, 0.45)' : 'rgba(235, 198, 142, 0.42)');
    }

    // Cold blue veil tint over srcCtx during icy draft so renderNightPass preserves chilling palette!
    if (effectiveDraft > 0.05) {
      srcCtx.fillStyle = 'rgba(42, 94, 138, ' + (effectiveDraft * 0.34).toFixed(3) + ')';
      srcCtx.fillRect(0, 0, W, H);
    }

    // Shielding hand silhouette edges when player holds LINDUNGI LILIN
    if (state.holdEvent && state.holdEvent.holding && state.holdEvent.kind === 'draft') {
      srcCtx.fillStyle = 'rgba(14, 9, 7, 0.75)';
      srcCtx.beginPath();
      srcCtx.moveTo(0, 290); srcCtx.lineTo(54, 238); srcCtx.lineTo(74, 290); srcCtx.closePath();
      srcCtx.fill();
      srcCtx.beginPath();
      srcCtx.moveTo(W, 290); srcCtx.lineTo(W - 54, 238); srcCtx.lineTo(W - 74, 290); srcCtx.closePath();
      srcCtx.fill();
    }

    // 13. ROUTE THROUGH HORROR ARTISANAL PER-PIXEL CANDLELIGHT + BAYER 4x4 DITHER PASS!
    if (ART && ART.renderNightPass) {
      var beamX = W * 0.5 + swayX * 0.45 + Math.sin(t * 7.3) * 3.5 + effectiveDraft * 22;
      var beamY = 216 + Math.cos(t * 5.9) * 2.5 - state.entityProximity * 14;
      var baseRadius = 112 + lightRatio * 84 - effectiveDraft * 34;
      var power = (0.98 + lightRatio * 0.58) * flicker - effectiveDraft * 0.28;
      var amb = 0.14 + lightRatio * 0.12;
      var chroma = (effectiveDraft > 0.35 || state.mantraActive || tension > 0.72) ? 2 : (tension > 0.48 ? 1 : 0);

      ART.renderNightPass(srcCtx, dstCtx, outImg, {
        mode: effectiveDraft > 0.42 ? 'flashlight' : 'candle',
        beamCx: beamX,
        beamCy: beamY,
        beamRadius: clamp(baseRadius, 78, 210),
        beamPower: clamp(power, 0.62, 1.58),
        ambient: amb,
        flash: state.flashAmt,
        darkBlind: state.darkBlind,
        panic: tension,
        time: t,
        chromaShift: chroma
      });
    } else {
      dstCtx.drawImage(srcCanvas, 0, 0);
    }
  }

  // The edge chairs are present before their occupants. Their knees arrive
  // first. A bent wrist turns its palm outward when the player can intervene.
  function drawLostChairs(t,swayX){
    var c=state.chairs,g=srcCtx;
    for(var i=0;i<2;i++){
      var p=c?c.fill[i]:0,invited=c&&i===c.side;
      g.save();g.translate((i?W-29:29)+swayX*.28+(i?-1:1)*p*5,149);
      if(i)g.scale(-1,1);
      g.rotate(.05-p*.11);
      var back=prop('chair',50,94,q=>{
        q.translate(25,79);
        q.fillStyle='#0b0605';q.fillRect(-21,-70,42,83);
        for(let slat=-2;slat<3;slat++){
          const x=slat*9;
          const teak=q.createLinearGradient(x-3,0,x+3,0);
          teak.addColorStop(0,'#241609');teak.addColorStop(.4,'#6d4626');teak.addColorStop(1,'#170e08');
          q.fillStyle=teak;q.fillRect(x-2,-69,4,64);
          q.beginPath();q.ellipse(x,-46,3.1,12,0,0,7);q.fill();
          for(const y of [-64,-60,-34,-30]){
            q.fillStyle='#17100b';q.fillRect(x-3,y,6,2);
            q.fillStyle='#725331';q.fillRect(x-2.4,y,4.7,.8);
          }
          q.beginPath();q.ellipse(x,-46,1.27,6,.03,0,7);q.fillStyle='#201207';q.fill();
        }
        q.fillStyle='#402214';q.fillRect(-22,-74,44,8);q.fillRect(-22,-28,44,5);
        q.strokeStyle='#855431';q.lineWidth=1;q.strokeRect(-21,-73,42,5);
        q.beginPath();q.moveTo(-21,-73);q.quadraticCurveTo(-1,-84,22,-73);q.fill();
        for(let a=-18;a<=18;a+=6){
          q.beginPath();q.ellipse(a,-70,.9,2,.65,0,7);q.fillStyle='#a0794a';q.fill();
        }
        for(const a of [-18,18]){
          q.beginPath();q.arc(a,-25,1.2,0,Math.PI*2);q.fillStyle='#937756';q.fill();
        }
      });
      g.drawImage(back,-25,-79,50,94);
      if(p>0){
        var tilt=Math.sin(t*.86+i)*.09;
        g.globalAlpha=Math.min(1,p*1.5);
        g.translate(0,(1-p)*38);g.rotate(tilt);
        g.fillStyle='#100b09';g.beginPath();g.moveTo(-21,7);g.lineTo(-16,-30);
        g.quadraticCurveTo(-9,-44,12,-38);g.lineTo(19,7);g.fill();
        g.save();g.translate(3,-45);g.rotate((invited?.26:-.27)+(1-p)*1.1);
        var light=g.createRadialGradient(-4,2,7,0,0,26);
        light.addColorStop(0,'#b17748');light.addColorStop(1,'rgba(139,72,38,0)');
        g.fillStyle=light;g.fillRect(-27,-27,54,54);
        var skull=portraits[(i+save.deaths)%2?'kuntilanak':'old_woman'];
        if(skull?.[0])g.drawImage(skull[invited&&p>.95?1:0],-17,-23,34,44);
        g.restore();
        g.strokeStyle='#725341';g.lineWidth=1;
        for(var seam=-2;seam<=2;seam++){
          g.beginPath();g.moveTo(seam*4,-27);g.lineTo(seam*7,-5);g.stroke();
        }
        var bend=(invited?Math.sin(t*3)*3:0)+p*13;
        g.lineCap='round';g.strokeStyle='#4e3625';g.lineWidth=6;
        g.beginPath();g.moveTo(12,-28);g.lineTo(19,-6);g.lineTo(24,-5-bend);g.stroke();
        g.strokeStyle='#bd9273';g.lineWidth=2.2;g.stroke();
        for(var j=0;j<5;j++){
          var hand=22+j*1.4;
          g.beginPath();g.moveTo(24,-5-bend);g.lineTo(hand,-10-bend);
          g.lineTo(hand+1.8*Math.cos(t*3+j),-12-bend-Math.sin(j*.8)*4);
          g.strokeStyle=invited?'#d2a27e':'#735341';g.lineWidth=1.14;g.stroke();
        }
      }
      g.restore();
    }
  }
  function drawEntityAcrossTable(t, cx, tension) {
    var kind = getEntityKind();
    var frames = portraits[kind];
    if (!frames || !frames[0]) return;

    // 2-frame 6 FPS uncanny stutter; frame 2 on lunge or anger!
    var frameIdx = 0;
    if (state.entityLunge > 0.35 || state.entityAngryGlow > 0.55 || state.entityHurt > 0.3) {
      frameIdx = 2;
    } else if (tension > 0.38 || state.phase === 'entity_turn' || (Math.sin(t * 1.7) > 0.65)) {
      frameIdx = (Math.floor(t * 6) % 2);
    }

    var sp = frames[frameIdx];
    var prox = state.entityProximity + state.entityLunge * 0.25;
    var scale = 0.78 + prox * 0.36;
    var dw = sp.width * scale * 1.12;
    var dh = sp.height * scale * 0.86;
    var still=window.NightOptions?.still||window.NightOptions?.gentle;
    var bobY = still?0:Math.sin(t * 1.6) * 1.6;
    var claim=state.testimony;
    var lean=state.answerPose||0;
    cx+=lean*12;
    if(claim){
      bobY+=lean?3:10;
      dh+=state.dollSpellCharIdx%2?3:0;
    }
    var hurtX = still?0:Math.sin(state.entityHurt*8)*state.entityHurt*9;
    // The waist stays seated while the active shoulder drops into the reach.
    var pivot=state.shoulderPose||0;
    var leading=Math.sign(pivot);
    var inhale=still?0:Math.sin(t*1.6-.65);
    var neckX=cx+pivot*5+hurtX*.38;
    srcCtx.save();srcCtx.translate(neckX,128+prox*6+inhale);
    srcCtx.rotate(pivot*.085+lean*.1);
    for(var shoulder=-1;shoulder<=1;shoulder+=2){
      srcCtx.save();srcCtx.scale(shoulder,1);
      var drop=shoulder===leading?5*Math.abs(pivot):0;
      var cloth=srcCtx.createLinearGradient(8,-9,43,16);
      cloth.addColorStop(0,'#120c09');cloth.addColorStop(.54,kind==='old_woman'?'#654933':'#504336');
      cloth.addColorStop(.82,'#241810');cloth.addColorStop(1,'#100906');
      srcCtx.fillStyle=cloth;srcCtx.beginPath();srcCtx.moveTo(0,-18);
      srcCtx.bezierCurveTo(15,-10,38,-22+drop,48,-7+drop);
      srcCtx.lineTo(66,18+drop);srcCtx.lineTo(0,25);srcCtx.fill();
      // Batik lozenges, visible on the raised lantern-facing ridge.
      for(var stitch=0;stitch<7;stitch++){
        var sx=28+stitch*4,sy=-10+drop+stitch*stitch*.54;
        srcCtx.strokeStyle=stitch%2?'#896945':'#b0824a';srcCtx.lineWidth=.7;
        srcCtx.beginPath();srcCtx.moveTo(sx,sy-2);srcCtx.lineTo(sx+2,sy);
        srcCtx.lineTo(sx,sy+3);srcCtx.lineTo(sx-2,sy);srcCtx.closePath();srcCtx.stroke();
      }
      srcCtx.restore();
    }
    srcCtx.restore();

    srcCtx.save();
    srcCtx.translate(cx + hurtX+pivot*7, 98 + prox * 12 + bobY + Math.abs(pivot)*3);
    srcCtx.rotate(state.entityTilt + lean*.24 + (frameIdx === 1 ? 0.04 : 0));
    srcCtx.globalAlpha = clamp(0.68 + prox * 0.32, 0.65, 1.0);
    srcCtx.drawImage(sp, -dw * 0.5, -dh * 0.5, dw, dh);

    if (state.surgeOwed) {
      // Fine threads hang from its mouth while the doll borrows its voice.
      srcCtx.strokeStyle = 'rgba(128, 30, 22, 0.8)';
      srcCtx.lineWidth = 1;
      for (var thread = -1; thread <= 1; thread++) {
        srcCtx.beginPath();
        srcCtx.moveTo(thread * 3, dh * 0.15);
        srcCtx.quadraticCurveTo(thread * 6 + 3 * Math.sin(t * 3), dh * 0.27, thread * 4, dh * 0.42);
        srcCtx.stroke();
      }
    }

    // Thin hair shifts a beat late as the head turns.
    for(var strand=0;strand<19;strand++){
      var side=strand%2 ? 1 : -1;
      var root=side*(dw*.19 + strand*.46);
      srcCtx.strokeStyle=strand%3 ? '#100908' : '#392417';
      srcCtx.lineWidth=strand%3 ? 1.4 : .7;
      srcCtx.beginPath();srcCtx.moveTo(root,-dh*.26);
      srcCtx.quadraticCurveTo(root*(1.40+.14*Math.cos(strand)),-dh*.07,root*1.17+Math.sin(t+strand)*5,dh*.38+strand*.44);srcCtx.stroke();
    }

    srcCtx.restore();
  }

  function drawVisitor(t) {
    if(state.visitor){
      var v=state.visitor;
      srcCtx.save();srcCtx.translate(v.side>0?W:0,175+v.row*19);srcCtx.scale(-v.side,1);
      srcCtx.globalAlpha=Math.min(.8,v.time);
      for(var j=0;j<v.fingers;j++){
        var reach=14+Math.sin(j*.6)*13+6*Math.sin(t*4+j*.7);
        srcCtx.beginPath();srcCtx.moveTo(0,j*4);srcCtx.lineTo(reach*.68,j*5-4);srcCtx.lineTo(reach,j*5);
        srcCtx.lineWidth=3.7;srcCtx.strokeStyle='#29160e';srcCtx.stroke();
        srcCtx.lineWidth=1.7;srcCtx.strokeStyle='#976444';srcCtx.stroke();
      }
      srcCtx.restore();
    }
  }
  function drawEntityFingers(t, swayX) {
    drawVisitor(t);
    var tapY = Math.sin(state.fingerTapAnim * Math.PI) * 4;
    var baseY = 152;
    var hands = [54 + swayX * 0.45, 174 + swayX * 0.45];
    var lens = [6, 8, 10, 7];

    for (var h = 0; h < 2; h++) {
      // The wrist with the red thread reaches for the player. A hesitant
      // hand shakes before an uncertain draw, revealing intent, not the slip.
      var poised=state.intent && h===(state.intent.target==='player'?0:1);
      var tremor=poised&&!state.intent.certain&&!window.NightOptions?.still?Math.sin(t*29)*2:0;
      var extension=Math.max(0,(h?1:-1)*(state.reachPose||0));
      var hx = hands[h]+(h===1 ? -1:1)*(state.entityLunge*14+extension*8)+tremor;
      var reading=state.reading?.style;
      var lunge=state.entityLunge*9+(reading==='nekat'&&h===0?6:reading==='hati-hati'&&h===1?5:0);
      lunge+=10*extension+tremor;
      srcCtx.save();
      srcCtx.translate(0,lunge);
      var bone = srcCtx.createLinearGradient(hx,0,hx+16,0);
      bone.addColorStop(0,'#2a1b12');bone.addColorStop(.46,'#76553b');bone.addColorStop(1,'#382117');
      srcCtx.fillStyle=bone;srcCtx.beginPath();srcCtx.moveTo(hx+3,baseY-12-lunge);
      srcCtx.lineTo(hx+12,baseY-12-lunge);srcCtx.quadraticCurveTo(hx+18,baseY-4,hx+13,baseY+2);
      srcCtx.lineTo(hx,baseY+2);srcCtx.fill();
      srcCtx.strokeStyle='#59432e';srcCtx.lineWidth=3;srcCtx.lineCap='round';
      srcCtx.beginPath();srcCtx.moveTo(hx+7,baseY-6);srcCtx.lineTo(hx+(h? -3:17),baseY-1);
      srcCtx.lineTo(hx+(h?-4:18),baseY+5);srcCtx.stroke();
      if(h===0){
        srcCtx.strokeStyle=poised?'#f16c40':'#843627';srcCtx.lineWidth=poised?2.5:1.6;
        srcCtx.beginPath();srcCtx.moveTo(hx+1,baseY-10);srcCtx.lineTo(hx+13,baseY-8);srcCtx.stroke();
      }else{
        srcCtx.strokeStyle=poised?'#ebe2c0':'#786757';srcCtx.lineWidth=poised?2.5:1.6;
        srcCtx.beginPath();srcCtx.moveTo(hx+2,baseY-8);srcCtx.lineTo(hx+12,baseY-10);srcCtx.stroke();
        srcCtx.fillStyle=poised?'#fff0b6':'#92774c';srcCtx.beginPath();
        srcCtx.arc(hx+10,baseY-8,2.2,0,Math.PI*2);srcCtx.fill();
      }
      // Soft dark hand shadow curling from beyond the table lip
      srcCtx.fillStyle = 'rgba(5, 3, 3, 0.72)';
      srcCtx.beginPath();
      srcCtx.ellipse(hx + 6, baseY + 3, 10, 4, 0, 0, Math.PI * 2);
      srcCtx.fill();

      // Articulated pale-ash weathered fingers gripping over the teak lip
      for (var i = 0; i < 4; i++) {
        var fx = hx + i * 3.5;
        var lift = ((h === 0 && i === 2) || (h === 1 && i === 1)) ? -tapY : 0;
        if(poised&&!window.NightOptions?.still)lift-=Math.max(0,Math.sin(t*5.5-i*.7))*2;
        var flen = lens[h === 0 ? i : (3 - i)];
        srcCtx.save();
        srcCtx.translate(fx+1,baseY+lift);
        srcCtx.rotate((1.5-i)*.085 + Math.sin(t*2+i)*.04);
        var tip=prop('nail'+flen,8,20,g=>{
          g.translate(4,5);
          const flesh=g.createLinearGradient(-2.4,0,2.4,0);
          ['#0b0705','#533a29','#977657','#473327','#110906'].forEach((c,k)=>flesh.addColorStop(k/4,c));
          g.fillStyle=flesh;g.beginPath();g.moveTo(-1.96,-1);
          g.bezierCurveTo(-2.5,-6,2.8,-4,2.1,.3);
          g.quadraticCurveTo(1.2,flen*.25,1.8,flen*.54);
          g.bezierCurveTo(2,flen+2,-2.4,flen+2,-1.66,flen*.57);
          g.lineTo(-1.96,-1);g.fill();
          for(const y of [-1,.25,flen*.45]){
            g.strokeStyle='#1e0f0bbf';g.lineWidth=.51;g.beginPath();g.moveTo(-1.55,y);
            g.quadraticCurveTo(-.4,y-1,1.8,y+.4);g.stroke();
          }
          g.fillStyle='#180d0b';g.beginPath();g.moveTo(-1.3,flen-2.8);
          g.quadraticCurveTo(0,flen-4.2,1.2,flen-2.3);g.lineTo(.7,flen+2);
          g.lineTo(-.9,flen+.6);g.fill();
          g.fillStyle='#9b8060';g.fillRect(-.85,flen-2,.5,2.6);
          g.fillStyle='#a77e5d';g.fillRect(-1.1,-2.7,1,.6);
        });
        srcCtx.drawImage(tip,-4,-5,8,20);
        srcCtx.restore();
      }
      srcCtx.restore();
    }
  }

  function drawJelangkungBoard(swayX, t) {
    var bx = 46 + swayX * 0.68;
    var by = 174;
    var bw = 128;
    // Another family has used the same sheet for years. Fold lines,
    // embossing and dried wax never change when the lamp flickers.
    const board=prop('paper',146,71,g=>{
      g.translate(9,5);g.beginPath();g.moveTo(6,0);g.lineTo(121,0);g.lineTo(125,17);
      g.lineTo(123,19);g.lineTo(125,19);g.lineTo(132,60);
      g.lineTo(78,60);g.lineTo(74,59);g.lineTo(73,60);g.lineTo(-4,60);g.closePath();
      g.shadowColor='#090500d6';g.shadowBlur=6;g.shadowOffsetY=5;
      const mat=g.createLinearGradient(0,0,124,60);
      ['#26180f','#533c24','#716047','#533e2e','#695334','#493320','#26170e'].forEach((color,j)=>mat.addColorStop(j/6,color));
      g.fillStyle=mat;g.fill();g.shadowColor='#0000';g.lineWidth=1.6;g.strokeStyle='#221107';g.stroke();
      g.clip();
      let seed=113;
      const rnd=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296);
      for(let k=0;k<650;k++){
        g.fillStyle=k%2?'#21100439':'#aa886025';
        g.fillRect(rnd()*138-6,rnd()*60,1+3*rnd(),.58);
      }
      for(let k=0;k<2;k++){
        g.fillStyle=k?'#e7c79735':'#1e0e0971';
        g.fillRect(64+k,0,.77,60);g.fillRect(0,29+k,130,.63);
      }
      g.lineWidth=.7;
      for(let i=0;i<2;i++){
        g.strokeStyle=i?'#271107':'#180b06';g.beginPath();
        g.moveTo(9+i,3+i);g.lineTo(119-i,3+i);g.lineTo(128-i,57-i);g.lineTo(i,57-i);g.closePath();g.stroke();
      }
      for(let corner=0;corner<4;corner++){
        g.save();g.translate(corner%2?corner>1?119:112:corner>1?9:15,corner>1?51:9);
        g.fillStyle='#392012';
        for(let j=0;j<8;j++){
          g.rotate(Math.PI/4);g.beginPath();g.ellipse(0,-2.7,.82,2.28,0,0,Math.PI*2);g.fill();
        }
        g.fillStyle='#8d7042';g.fillRect(-1,-1,2,2);g.restore();
      }
      for(let j=0;j<3;j++){
        g.strokeStyle='#210d058e';g.beginPath();g.ellipse(111+j,43,11,8+j,.19,.2,5.4);g.stroke();
      }
      for(let j=0;j<60;j++){
        const x=18+Math.sin(j*73)*11,y=47+Math.cos(j*7)*9;
        g.fillStyle='#2813078b';g.fillRect(x,y,1+j%3,1);
        g.fillStyle='#937950b0';g.fillRect(x,y+.95,1+j%3,.6);
      }
      g.textAlign='center';g.font='bold 7px Georgia,serif';g.fillStyle='#110a05';
      g.fillText('YA',28,12);g.fillText('TIDAK',98,12);
      g.font='bold 6px monospace';g.fillStyle='#201108';
      g.fillText('A B C D E F G H I J K L M',64,26);
      g.fillText('N O P Q R S T U V W X Y Z',64,36);
      // A small solar disc and half moon share an axis with the return mark.
      g.strokeStyle='#251508';g.lineWidth=.65;
      g.beginPath();g.arc(42,9.5,2,0,Math.PI*2);g.stroke();
      for(let j=0;j<8;j++){
        const a=j*.785,x=Math.cos(a),y=Math.sin(a);
        g.beginPath();g.moveTo(42+x*3,9.5+y*3);g.lineTo(42+x*4,9.5+y*4);g.stroke();
      }
      g.beginPath();g.arc(80,9,3,.85,5.35);g.quadraticCurveTo(76,9,82,11);g.fill();
    });
    srcCtx.save();srcCtx.drawImage(board,bx-9,by-5,146,71);
    srcCtx.textAlign='center';srcCtx.lineWidth=1;

    // PULANG box at bottom (glows subtly during dismissal ritual!)
    var isDismiss = state.phase === 'dismiss_ritual';
    srcCtx.fillStyle = isDismiss ? '#6e1410' : '#1c1009';
    srcCtx.font = 'bold 7px monospace';
    srcCtx.fillText('PULANG', bx + bw * 0.5, by + 53);
    if (isDismiss) {
      srcCtx.strokeStyle = 'rgba(235, 178, 92, ' + (0.45 + Math.sin(t * 7) * 0.35) + ')';
      srcCtx.strokeRect(bx + bw * 0.5 - 24, by + 45, 48, 11);
    }

    // Active spelled letter ink halo
    if (state.dollActiveLetter) {
      srcCtx.fillStyle = 'rgba(156, 22, 20, 0.28)';
      srcCtx.beginPath();
      srcCtx.arc(state.dollX + swayX * 0.68, state.dollY + 8, 9, 0, Math.PI * 2);
      srcCtx.fill();
    }
    srcCtx.restore();
  }

  function drawIncenseBrazier(t, swayX) {
    var ix = 30 + swayX * 0.72;
    var iy = 224;
    // Brass pedupaan bowl
    srcCtx.fillStyle = '#4a3420';
    srcCtx.fillRect(ix - 8, iy + 2, 16, 6);
    srcCtx.fillStyle = '#684c30';
    srcCtx.fillRect(ix - 10, iy - 1, 20, 4);
    srcCtx.fillStyle = '#18100c';
    srcCtx.fillRect(ix - 7, iy - 2, 14, 3);

    // Glowing red kemenyan embers
    var glow = 0.65 + Math.sin(t * 5.2) * 0.25 + (state.incenseFx > 0 ? 0.4 : 0);
    srcCtx.fillStyle = 'rgba(232, 84, 34, ' + clamp(glow, 0.3, 1) + ')';
    srcCtx.fillRect(ix - 4, iy - 2, 3, 2);
    srcCtx.fillRect(ix + 1, iy - 3, 3, 2);

    // Rising incense smoke curls
    srcCtx.strokeStyle = state.incenseFx > 0 ? 'rgba(145, 224, 214, 0.55)' : 'rgba(186, 178, 168, 0.28)';
    srcCtx.lineWidth = 1;
    srcCtx.beginPath();
    srcCtx.moveTo(ix, iy - 4);
    for (var s = 1; s <= 6; s++) {
      var sx = ix + Math.sin(t * 2.4 + s * 0.9) * (2.5 + s * 1.1) + state.draftStrength * s * 3.5;
      srcCtx.lineTo(sx, iy - 4 - s * 7);
    }
    srcCtx.stroke();
  }

  function drawBambooDeck(t, swayX) {
    var dx = 194 + swayX * 0.72;
    var dy = 216;
    var count = state.phase === 'start' ? 4 : state.deck.length;

    // Stacked bamboo slips on right side of table
    for (var i = 0; i < Math.min(count, 8); i++) {
      var sy = dy + 16 - i * 2.5;
      srcCtx.fillStyle = i === Math.min(count, 8) - 1 ? '#5e4630' : '#3d2c1e';
      srcCtx.fillRect(dx - 11, sy, 22, 14);
      srcCtx.strokeStyle = '#20150d';
      srcCtx.strokeRect(dx - 11, sy, 22, 14);
    }

    // Strips of split bamboo bound in two places. Keep the face concealed.
    if (count > 0) {
      var slipY = dy + 16 - (Math.min(count, 8) - 1) * 2.5;
      srcCtx.save();srcCtx.translate(dx,slipY);
      srcCtx.fillStyle='#b88650';srcCtx.fillRect(-10,1,20,12);
      for(var grain=0;grain<4;grain++){
        srcCtx.fillStyle='#75401f';srcCtx.fillRect(-10,3+grain*3,20,1);
        srcCtx.fillStyle='#e4ba75';srcCtx.fillRect(-9+grain,1+grain*3,13-grain*2,1);
      }
      for(var cord=-7;cord<=7;cord+=14){
        srcCtx.fillStyle='#301714';srcCtx.fillRect(cord-1,0,3,14);
        srcCtx.fillStyle='#872d1b';srcCtx.fillRect(cord-1,1,2,12);
        srcCtx.fillStyle='#d48251';srcCtx.fillRect(cord-1,4,1,4);
      }
      srcCtx.translate(0,7);srcCtx.rotate(.785);
      srcCtx.fillStyle='#74211b';srcCtx.fillRect(-3,-3,6,6);
      srcCtx.fillStyle=state.mantraActive?'#ffb344':'#db8f53';
      srcCtx.fillRect(-2,-2,4,1);srcCtx.fillRect(0,-2,1,4);
      srcCtx.restore();
    }

    // Kemenyan peek aura or Mantra ember aura on top slip!
    if (count > 0 && state.phase !== 'start' && (state.playerPeek || state.mantraActive)) {
      srcCtx.strokeStyle = state.playerPeek
        ? (state.playerPeek === 'kutukan'
          ? 'rgba(235, 62, 54, ' + (0.65 + Math.sin(t * 8) * 0.25) + ')'
          : 'rgba(136, 224, 212, ' + (0.65 + Math.sin(t * 8) * 0.25) + ')')
        : 'rgba(242, 118, 52, ' + (0.62 + Math.sin(t * 9) * 0.28) + ')';
      srcCtx.lineWidth = 1.5;
      var topY = dy + 16 - (Math.min(count, 8) - 1) * 2.5;
      srcCtx.strokeRect(dx - 12, topY - 1, 24, 16);
    }
  }

  var quietDoll=matchMedia('(prefers-reduced-motion: reduce)');
  function drawJelangkungDoll(t, swayX, draft) {
    var x = state.dollX + swayX * 0.68;
    var y = state.dollY;
    var still=quietDoll.matches||window.NightOptions?.still||window.NightOptions?.gentle;
    var ev=state.holdEvent, surge=ev?.kind==='surge';
    var strain=surge?clamp(ev.elapsed*1.45,0,1)*(1-clamp(ev.progress,0,1)):0;
    if(still&&surge)strain=ev.progress>.68?0:.76;
    var tremble=still?0:Math.sin(t*24)*strain*1.8;

    // Dynamic elongated cast shadow away from candles across the paper board
    srcCtx.save();
    srcCtx.fillStyle = 'rgba(8, 5, 4, 0.56)';
    srcCtx.beginPath();
    srcCtx.ellipse(x + 9 + draft * 6, y + 6, 15, 5, -0.22, 0, Math.PI * 2);
    srcCtx.fill();

    srcCtx.translate(x + tremble, y);
    srcCtx.rotate(still?0:state.dollTilt + Math.sin(t * 2.1) * 0.03);
    if(strain){
      // The doll's own shadow grips both ends of its bamboo crossbar.
      // With the player holding it down, the fingers uncurl one at a time.
      for(var d=-1;d<=1;d+=2){
        srcCtx.save();srcCtx.scale(d,1);
        srcCtx.globalAlpha=Math.min(1,strain*3.2);
        var wrist=21+strain*(d===1?14:10);
        var arch=d===1?-19:-12;
        srcCtx.beginPath();srcCtx.moveTo(1,10);
        srcCtx.bezierCurveTo(wrist,12,wrist+6,arch+14,wrist-2,arch+3);
        srcCtx.lineTo(wrist+5,arch);srcCtx.bezierCurveTo(wrist+14,arch+12,wrist+10,21,1,11);
        srcCtx.fillStyle='#130d0b';srcCtx.fill();
        srcCtx.strokeStyle='#6b3e24';srcCtx.lineWidth=1;srcCtx.stroke();
        srcCtx.lineCap='round';
        for(var finger=0;finger<4;finger++){
          var hook=clamp(strain*2-finger*.22,0,1);
          var tip=20+finger*1.2-hook*(finger===1?10:7);
          var endY=-8+finger*2.3-hook;
          srcCtx.beginPath();srcCtx.moveTo(wrist+finger,arch+finger*1.8);
          srcCtx.lineTo(wrist-9+finger*1.6,arch-4+finger*3.4);
          srcCtx.lineTo(tip,endY);srcCtx.lineTo(tip+2,endY+3);
          srcCtx.strokeStyle='#160e09';srcCtx.lineWidth=3.3;srcCtx.stroke();
          srcCtx.strokeStyle='#744534';srcCtx.lineWidth=1.15;srcCtx.stroke();
          srcCtx.fillStyle='#bd9976';srcCtx.fillRect(tip,endY+1,1.3,2.2);
        }
        srcCtx.restore();
      }
    }

    // Weathered bamboo vertical shaft & handle (bottom touches paper)
    srcCtx.fillStyle = '#6f5637';
    srcCtx.fillRect(-1.5, -15, 3, 25);
    // Horizontal bamboo arms crossbar
    srcCtx.fillRect(-13, -7, 26, 2.5);
    // Twine cross-lashing at shoulders
    srcCtx.fillStyle = '#9a8462';
    srcCtx.fillRect(-3, -8, 6, 4);

    // Ragged soga-brown & indigo parang batik cloth draped unevenly
    srcCtx.fillStyle = '#332016';
    srcCtx.beginPath();
    srcCtx.moveTo(-10, -6);
    srcCtx.lineTo(10, -6);
    srcCtx.lineTo(8, 7);
    srcCtx.lineTo(3, 5);
    srcCtx.lineTo(0, 8);
    srcCtx.lineTo(-4, 6);
    srcCtx.lineTo(-8, 8);
    srcCtx.closePath();
    srcCtx.fill();
    // Faded ochre batik flecks
    srcCtx.fillStyle = '#755836';
    srcCtx.fillRect(-5, -3, 2, 1);
    srcCtx.fillRect(2, -2, 2, 1);
    srcCtx.fillRect(-3, 1, 2, 1);
    srcCtx.fillRect(3, 3, 2, 1);

    // A cracked coconut shell bound with funeral linen. The folds move independently
    // of the bamboo as the borrowed voice pulls the head towards the player.
    var g = srcCtx;
    g.save(); g.translate(0,-14-strain*6);
    g.rotate(-.18+strain*.53+(still?0:state.surgeOwed ? Math.sin(Math.floor(t*5)*7)*.27 : .04*Math.sin(t*1.7)));
    var shell = g.createLinearGradient(-7,0,6,0);
    shell.addColorStop(0,'#160d09'); shell.addColorStop(.42,'#604229'); shell.addColorStop(1,'#20150e');
    g.fillStyle=shell;g.beginPath();g.ellipse(0,-1,6.8,8.5,-.07,0,Math.PI*2);g.fill();
    g.strokeStyle='#140d08';g.lineWidth=.8;
    g.beginPath();g.moveTo(-1,-9);g.lineTo(1,-6);g.lineTo(-1,-3);g.lineTo(3,6);g.stroke();
    for(var band=0;band<3;band++){
      g.strokeStyle=['#746246','#a08a65','#5a4633'][band];g.lineWidth=1.65;
      g.beginPath();g.moveTo(-6,-5+band*2);g.quadraticCurveTo(0,band*2-3,7,-4+band);g.stroke();
    }
    g.fillStyle='#0a0706';
    g.beginPath();g.ellipse(0,3,2+strain*2,.5+strain*4,.02,0,6.29);g.fill();
    if(strain){
      g.strokeStyle='#bda487';g.lineWidth=.75;
      for(var stitch=-2;stitch<=2;stitch+=2){
        g.beginPath();g.moveTo(stitch,3-strain*4);g.lineTo(stitch+1,4+strain*3.5);g.stroke();
      }
    }
    for(var strand=0;strand<11;strand++) {
      var strandX = (strand%2 ? -1 : 1)*(4+strand%4);
      g.strokeStyle=strand%3 ? '#130b08' : '#392114';g.lineWidth=.7;
      g.beginPath();g.moveTo(strandX*.35,-8);
      g.quadraticCurveTo(strandX*1.5,-10,strandX,4);
      g.lineTo(strandX+(still?0:.9*Math.sin(t+strand)),8+strand);g.stroke();
    }
    g.restore();
    g.strokeStyle='#897451';g.lineWidth=.7;
    for(var tie=0;tie<4;tie++) {
      g.beginPath();g.moveTo(-7+tie,-7);g.lineTo(4+tie,5);g.stroke();
      g.beginPath();g.moveTo(7-tie,-7);g.lineTo(-4-tie,5);g.stroke();
    }
    for(var flower=0;flower<6;flower++){
      g.fillStyle=flower%2?'#8e784f':'#c0ab79';
      g.beginPath();g.arc(7+Math.sin(flower),-7+flower*2,1.2,0,Math.PI*2);g.fill();
    }

    srcCtx.restore();
  }

  function drawWagerThread(swayX){
    var bet=state.wager;
    var stake=getCandlePos('player',state.playerCandles-1,state.playerMaxCandles);
    var x=stake.x+swayX*.85,y=stake.y-5;
    var end=194+swayX*.72;
    var sag=bet.first?(bet.skip?15:5):24;
    var g=srcCtx;
    g.save();g.lineCap='round';
    // The red thread pulls taut after the first slip. A crossed knot
    // promises different faces. A pair of parallel strands promises a match.
    for(var line=-1;line<=1;line+=2){
      var crossing=bet.same?line:-line;
      g.beginPath();g.moveTo(x,y+line*2);
      g.bezierCurveTo(x+23,y+line*4+sag,end+12,249+crossing*6+sag,end+crossing*6,226);
      g.strokeStyle='#30100a';g.lineWidth=3;g.stroke();
      g.strokeStyle=!bet.first?'#b54426':bet.first==='suci'?'#efc385':'#eb4225';
      g.lineWidth=1.3;g.stroke();
    }
    // A second fastening is crusted with the salt spent on changing a bet.
    g.translate(end,239);g.rotate(-.3);
    g.strokeStyle='#42180b';g.lineWidth=2.6;g.strokeRect(-4,-3,8,7);
    g.strokeStyle='#e69053';g.lineWidth=1.2;g.beginPath();
    g.moveTo(-4,-3);g.lineTo(bet.same?-4:4,4);g.moveTo(4,-3);g.lineTo(bet.same?4:-4,4);g.stroke();
    if(bet.retied){
      g.fillStyle='#ffe9c7';
      for(var i=0;i<10;i++)g.fillRect(Math.cos(i*3)*6,Math.sin(i*2)*5,1.4,1.3);
    }
    g.restore();
  }
  function pinchFlame(x,y,ev){
    // The guest's shadow pinches the wick it will take. A steady grip
    // forces the fingers out again, even after a partial release.
    var g=srcCtx, pressure=1-clamp(gripMargin(ev)/(ev.maxTime-.35*ev.duration),0,1);
    var threat=pressure*(1-clamp(ev.progress,0,1));
    if(quietDoll.matches||window.NightOptions?.still||window.NightOptions?.gentle)
      threat=ev.holding ? .08 : pressure>.67 ? .94 : .46;
    var side=state.dollX>x?-1:1;
    g.save();g.translate(x,y);g.scale(side,1);g.lineCap='round';
    g.globalAlpha=.64+threat*.35;
    var tip=14-12*threat,knuckle=-18-6*(1-threat);
    g.beginPath();g.moveTo((state.dollX-x)*side,state.dollY-y+3);
    g.quadraticCurveTo(-29,-32,knuckle,-16);g.lineTo(-9,-16);
    g.strokeStyle='#090407dd';g.lineWidth=10;g.stroke();
    g.strokeStyle='#553535';g.lineWidth=4;g.stroke();
    for(var i=0;i<3;i++){
      g.beginPath();g.moveTo(knuckle+4+i*4,-18);g.lineTo(knuckle+6+i*4,-11+i);
      g.lineTo(knuckle+10+i*4,-14+i);g.strokeStyle='#200d0b';g.lineWidth=3.4;g.stroke();
    }
    // Bent index and opposing thumb. Their nails only meet at timeout.
    g.beginPath();g.moveTo(-12,-19);g.lineTo(3,-23);
    g.lineTo(tip+5,-16);g.lineTo(tip,-5+threat*4);
    g.moveTo(knuckle,-14);g.lineTo(-19,-6);g.lineTo(-tip,-2+threat*3);
    g.strokeStyle='#120809';g.lineWidth=6;g.stroke();
    g.strokeStyle='#99684c';g.lineWidth=3.2;g.stroke();
    g.beginPath();g.moveTo(tip+1,-8+threat*4);g.lineTo(tip-1,-4+threat*4);
    g.moveTo(-tip-3,-3+threat*3);g.lineTo(-tip+1,-2+threat*3);
    g.strokeStyle='#f7d199';g.lineWidth=1.8;g.stroke();
    g.restore();
  }

  function drawCandle(x, y, lit, isEntity, phase, draft, pledged) {
    var cw = isEntity ? 7 : 9;
    var ch = isEntity ? 17 : 22;

    // Candleholders and wax are tiny cached reliefs. The moving flame and
    // the pledged thread remain independent of the body underneath them.
    var candle=prop((isEntity?'red':'pale')+(lit?'On':'Off'),32,38,g=>{
      g.translate(16,31);
      const red=isEntity;
      function oval(u,v,a,b,c){
        g.fillStyle=c;g.beginPath();g.ellipse(u,v,a,b,0,0,Math.PI*2);g.fill();
      }
      function glaze(cols){
        const f=g.createLinearGradient(-cw/2,0,cw/2,0);
        cols.forEach((color,k)=>f.addColorStop(k/(cols.length-1),color));return f;
      }
      oval(2,2,cw*1.3,4,'#060403ca');oval(0,0,cw*1.24,4,'#2c190b');
      oval(0,-1,cw*1.22,3.9,'#856036');oval(0,-1,cw*1.09,3.1,'#2c160c');
      const wax=red?'#69231b':'#897555';
      for(let j=0;j<7;j++)oval(Math.sin(j*2.4)*cw*.68,-.7+Math.cos(j*3)*1.7,.22*cw,1.17,wax);
      const body=glaze(red?['#190906','#701711','#8d2819','#521414','#210802']:
        ['#362312','#887451','#b8a383','#827250','#483223']);
      g.fillStyle=body;g.fillRect(-cw/2,-ch,cw,ch-1);oval(0,-1,cw/2,1.7,body);
      for(let k=0;k<4;k++){
        const dx=(k-1.5)*cw*.235,dy=k%2?4+k:7+k;
        g.fillStyle=red?'#651713':'#56442c';g.fillRect(dx-.6,-ch,1.52,dy);
        g.fillStyle=red?'#b34332':'#af9f71';g.fillRect(dx-.7,-ch,.99,dy-1);
        oval(dx,-ch+dy,.72,1.2,red?'#993629':'#9e8a65');
      }
      oval(0,-ch,cw*.53,1.86,lit?(red?'#c84c31':'#d0b17f'):wax);
      oval(.2,-ch,cw*.34,.94,lit?'#593516':'#160b09');
      if(!lit){
        g.fillStyle='#08070875';g.beginPath();g.ellipse(0,-ch*.5,cw*.68,ch*.58,0,0,Math.PI*2);g.fill();
      }
    });
    srcCtx.drawImage(candle,x-16,y-31,32,38);


    // A cord physically marks the next flame owed to the guest.
    if(pledged){
      srcCtx.fillStyle='#772015';srcCtx.fillRect(x-cw*.5,y-8,cw,5);
      srcCtx.fillStyle='#ff9856';srcCtx.fillRect(x-cw*.5,y-7,cw,1);
      srcCtx.fillRect(x+cw*.4,y-8,3,4);
    }
    // Wick
    srcCtx.fillStyle = '#16110e';
    srcCtx.fillRect(x - 0.5, y - ch - 3, 1, 3);

    if (!lit) return;

    // Flickering flame (tilts sharply & turns cold blue during draft!)
    var sway = Math.sin(phase * 11.4) * 1.4 + draft * 6.5;
    var fH = (isEntity ? 8 : 10) + Math.sin(phase * 17.2) * 1.2 - draft * 2.2;
    var fW = isEntity ? 3.0 : 3.8;

    var fy = y - ch - 3;
    srcCtx.save();
    // Soft organic radial halo (NO rectangular emissive box!)
    var haloR = isEntity ? 16 : 24;
    var halo = srcCtx.createRadialGradient(x + sway * 0.5, fy - fH * 0.4, 1, x + sway * 0.5, fy - fH * 0.4, haloR);
    if (draft > 0.35 && !isEntity) {
      halo.addColorStop(0, 'rgba(130, 210, 248, 0.65)');
      halo.addColorStop(0.5, 'rgba(70, 148, 198, 0.25)');
      halo.addColorStop(1, 'rgba(30, 80, 120, 0)');
    } else if (isEntity) {
      halo.addColorStop(0, 'rgba(235, 68, 48, 0.68)');
      halo.addColorStop(0.5, 'rgba(165, 32, 24, 0.26)');
      halo.addColorStop(1, 'rgba(120, 14, 12, 0)');
    } else {
      halo.addColorStop(0, state.mantraActive ? 'rgba(255, 118, 42, 0.72)' : 'rgba(248, 178, 76, 0.68)');
      halo.addColorStop(0.5, 'rgba(198, 114, 34, 0.26)');
      halo.addColorStop(1, 'rgba(140, 72, 16, 0)');
    }
    srcCtx.fillStyle = halo;
    srcCtx.beginPath();
    srcCtx.arc(x + sway * 0.5, fy - fH * 0.4, haloR, 0, Math.PI * 2);
    srcCtx.fill();

    // Outer flame teardrop
    srcCtx.fillStyle = (draft > 0.35 && !isEntity)
      ? '#74c8f2'
      : (isEntity ? '#e24134' : (state.mantraActive ? '#ff742a' : '#f2a442'));
    srcCtx.beginPath();
    srcCtx.moveTo(x, fy);
    srcCtx.quadraticCurveTo(x - fW, fy - fH * 0.45, x + sway, fy - fH);
    srcCtx.quadraticCurveTo(x + fW, fy - fH * 0.45, x, fy);
    srcCtx.fill();

    // Hot white-gold core
    srcCtx.fillStyle = (draft > 0.35 && !isEntity) ? '#ddf6ff' : '#fff3ce';
    srcCtx.beginPath();
    srcCtx.moveTo(x, fy - 1);
    srcCtx.quadraticCurveTo(x - fW * 0.45, fy - fH * 0.35, x + sway * 0.5, fy - fH * 0.62);
    srcCtx.quadraticCurveTo(x + fW * 0.45, fy - fH * 0.35, x, fy - 1);
    srcCtx.fill();
    srcCtx.restore();
  }

  // Tiny props share a backing store. An unrevealed slip has a single back,
  // even if a charm, wager or the dealer has already selected an outcome.
  var tableArt=Object.create(null);
  function prop(key,w,h,paint){
    if(tableArt[key])return tableArt[key];
    const c=document.createElement('canvas');c.width=w*2;c.height=h*2;
    const g=c.getContext('2d',{willReadFrequently:true});g.scale(2,2);paint(g);
    return tableArt[key]=c;
  }

  function drawBilah(face){
    const slip=prop(face,24,36,g=>{
      const cursed=face==='kutukan',sealed=face==='back';
      const body=g.createLinearGradient(2,0,22,0);
      const colors=sealed?['#271409','#846343','#46301d','#2a150c']:
        cursed?['#2f0908','#bc2c22','#831815','#410706']:['#6c533a','#d0c7a2','#988764','#5e4835'];
      colors.forEach((c,i)=>body.addColorStop(i/3,c));
      g.beginPath();
      if(cursed){
        g.moveTo(2,6);g.lineTo(6,2);g.lineTo(11,2);g.lineTo(12,6);g.lineTo(14,2);g.lineTo(18,2);g.lineTo(22,6);
      }else{
        g.moveTo(2,7);g.quadraticCurveTo(2,2,7,2);g.lineTo(17,2);g.quadraticCurveTo(22,2,22,7);
      }
      g.lineTo(22,31);g.lineTo(20,34);g.lineTo(4,34);g.lineTo(2,31);g.closePath();
      g.fillStyle=body;g.fill();g.strokeStyle='#130a05';g.lineWidth=1.6;g.stroke();
      for(let j=0;j<16;j++){
        const a=3.5+j*1.1;
        g.strokeStyle=j%3?'#10070459':'#ebc58b50';g.lineWidth=j%2?.55:1;
        g.beginPath();g.moveTo(a,6+j%2);g.quadraticCurveTo(a+.74,17,a,30-j%4);g.stroke();
      }
      for(const y of [7,29]){
        g.fillStyle='#220d05';g.fillRect(2,y-1,20,2);
        g.fillStyle=sealed?'#ac7945':'#d7a764';g.fillRect(3,y-1,18,.8);
        g.fillStyle='#291409';g.fillRect(4,y+1.5,1.5,1);g.fillRect(18,y+1.5,1.5,1);
      }
      g.lineCap='round';
      if(sealed){
        g.fillStyle='#62160f';g.beginPath();g.ellipse(12,18,5.5,5.5,0,0,7);g.fill();
        g.strokeStyle='#da9053';g.lineWidth=1.2;g.beginPath();
        g.moveTo(9,16);g.lineTo(15,16);g.moveTo(12,16);g.lineTo(12,21);g.stroke();
      }else{
        g.strokeStyle=cursed?'#210501':'#ecd599';g.lineWidth=4;g.beginPath();
        if(cursed){
          g.moveTo(6,11);g.quadraticCurveTo(9,15,18,25);
          g.moveTo(17,11);g.lineTo(7,25);
        }else g.ellipse(12,18,5.5,7,-.12,0,Math.PI*2);
        g.stroke();g.lineWidth=2.6;g.strokeStyle=cursed?'#ffddab':'#130803';g.stroke();
      }
    });
    srcCtx.drawImage(slip,-12,-18,24,36);
  }

  function drawDealPreview(swayX){
    const slips=state.dealPreviewSlips,n=slips.length;
    if(!n)return;
    const spacing=Math.min(21,146/n),startX=W*.5-(n-1)*spacing*.5+swayX*.65;
    const quiet=quietDoll.matches||window.NightOptions?.still||window.NightOptions?.gentle;
    for(let i=0;i<n;i++){
      // Pre-shuffle inventory, never the order in which the slips will fall.
      const delta=i-(n-1)*.5;
      const p=quiet?1:clamp((2.05-state.dealPreviewTimer-i*.022)*4.7,0,1);
      const ease=1-(1-p)**3;
      srcCtx.save();srcCtx.translate(lerp(194,startX+i*spacing,ease),214+Math.abs(delta)*.82-8*Math.sin(p*Math.PI));
      srcCtx.rotate(delta*.052+(1-ease)*.49);srcCtx.scale(.73,.8);
      srcCtx.fillStyle='#14090491';srcCtx.fillRect(-8,-14,21,33);
      drawBilah(slips[i]);srcCtx.restore();
    }
  }

  // A right hand follows the wood rather than the camera. The index passes
  // behind the slip and the thumb covers its lower corner during the pinch.
  function drawSnatchingHand(x,y,p,front,still){
    var g=srcCtx;
    var release=still?0:clamp((p-.48)/.4,0,1);
    var reach=still?0:clamp(1-p/.15,0,1);
    var curl=1-Math.max(release,reach);
    if(release>=1||reach>=1)return;
    g.save();
    g.translate(x+8+reach*38+release*release*104,y+11+reach*66+release*release*71);
    g.rotate(-.15+.19*release);
    if(!front){
      g.fillStyle='rgba(24,9,5,.68)';
      g.beginPath();g.ellipse(27,21,35,15,.68,0,Math.PI*2);g.fill();
      var palm=g.createLinearGradient(5,-10,33,26);
      palm.addColorStop(0,'#ffce82');palm.addColorStop(.4,'#ae6338');palm.addColorStop(1,'#361710');
      g.fillStyle=palm;
      g.beginPath();g.moveTo(8,-8);g.bezierCurveTo(24,-14,30,2,48,14);
      g.lineTo(33,33);g.quadraticCurveTo(12,17,5,14);g.closePath();g.fill();
      g.lineCap='round';g.lineJoin='round';
      for(var k=3;k>=0;k--){
        var y0=k*5-10;
        g.beginPath();g.moveTo(25-k*2,y0+6);g.lineTo(11-k,y0-3);
        g.lineTo(k?4+k*1.5:-7,y0-3+curl*(k?5:1));
        g.lineWidth=7.3-k*.47;g.strokeStyle='#36150f';g.stroke();
        g.lineWidth-=1.6;g.strokeStyle=k?'#994b29':'#c48044';g.stroke();
        g.lineWidth=1;g.strokeStyle='#efb064';g.stroke();
        g.fillStyle='#5d2516';g.fillRect(10-k,y0-4,1,3);
      }
      g.fillStyle='#30282a';g.beginPath();g.moveTo(20,27);g.lineTo(42,6);
      g.lineTo(140,49);g.lineTo(120,128);g.closePath();g.fill();
      g.strokeStyle='#9b6c40';g.lineWidth=1;g.beginPath();g.moveTo(25,30);g.lineTo(46,9);g.stroke();
      g.strokeStyle='#18171b';g.lineWidth=3;
      for(var seam=0;seam<5;seam++){g.beginPath();g.moveTo(32+seam*4,30-seam*4);g.lineTo(104,96-seam*17);g.stroke()}
      // Red cotton tied by his father, with a double knot and trailing ends.
      g.lineWidth=2.3;g.strokeStyle='#761810';
      g.beginPath();g.moveTo(19,24);g.quadraticCurveTo(21,13,38,5);g.stroke();
      g.lineWidth=.85;g.strokeStyle='#ec5c2b';g.stroke();
      g.beginPath();g.moveTo(19,22);g.quadraticCurveTo(11,34,2,30+7*release);g.moveTo(20,23);
      g.quadraticCurveTo(18,30,14,31);g.stroke();
    }else{
      g.translate(14,11);g.rotate(.62-.77*curl);
      var thumb=g.createLinearGradient(-9,-11,-15,2);
      thumb.addColorStop(0,'#f5bf71');thumb.addColorStop(.45,'#c17742');thumb.addColorStop(1,'#6f301d');
      g.fillStyle=thumb;
      g.beginPath();g.moveTo(6,-3);g.quadraticCurveTo(-3,-11,-15,-12);
      g.bezierCurveTo(-22,-12,-20,-4,-14,-3);g.lineTo(-6,0);g.quadraticCurveTo(4,8,11,7);g.fill();
      g.fillStyle='#f3c999';g.beginPath();g.ellipse(-15,-8,3.2,2.5,.42,0,Math.PI*2);g.fill();
      g.fillStyle='#743e24';g.fillRect(-9,-8,1,4);g.fillRect(-7,-8,1,3);
    }
    g.restore();
  }

  function drawSlipAnimation(swayX) {
    var a = state.slipAnim;
    var p = clamp(a.t / a.dur, 0, 1);
    var destY = a.target === 'player' ? 248 : 172;
    var curX = lerp(194, W * 0.5, clamp(p * 2.2, 0, 1)) + swayX * 0.7;
    var curY = lerp(218, destY, clamp(p * 2.2, 0, 1));

    var still=window.NightOptions?.still||window.NightOptions?.gentle;
    var flipScaleX=still?1:Math.max(.12,Math.sin(Math.min(1,Math.abs(a.t-.45)/.17)*Math.PI*.5));
    srcCtx.save();
    var arc=still?0:Math.sin(Math.PI*Math.min(1,p*2.2));
    srcCtx.fillStyle='rgba(10,4,1,.57)';
    srcCtx.beginPath();srcCtx.ellipse(curX+3,curY+12,7*flipScaleX+arc*4,6,0,0,6.29);srcCtx.fill();
    curY-=arc*16;
    if(a.snatch)drawSnatchingHand(curX,curY,p,false,still);
    srcCtx.translate(curX, curY);
    srcCtx.rotate(-arc*.36);
    srcCtx.scale(flipScaleX, 1);
    drawBilah(a.revealed?a.type:'back');
    srcCtx.restore();
    if(a.snatch)drawSnatchingHand(curX,curY,p,true,still);
  }

  function drawParticles(swayX) {
    for (var i = 0; i < state.particles.length; i++) {
      var pt = state.particles[i];
      var a = clamp(pt.life / pt.maxLife, 0, 1);
      srcCtx.save();
      srcCtx.globalAlpha = a;
      srcCtx.fillStyle = pt.color;
      srcCtx.fillRect(Math.round(pt.x + swayX * 0.7), Math.round(pt.y), Math.ceil(pt.r), Math.ceil(pt.r));
      srcCtx.restore();
    }
  }

  /* ============================================================================
     MAIN SIMULATION LOOP (STRICT dt <= 0.05)
     ============================================================================ */
  var lastTs = 0;
  // Director’s Cut pauses the simulation until the investigation resolves.
  var chapter=window.MalamInvestigation('Pasar Kliwon • kios penjamin','#dfae71',function pawn(r){
    var target=Math.random()<.5?7:9,weights=[1,2,3,5],put=[false,false,false,false],knew=false,heard=false;
    function art(mass){
      var y=Math.max(-20,Math.min(20,(target-mass)*4));
      return '<path d="M118 137L159 16L201 137z"/><circle cx="159" cy="45" r="10"/>'+
        '<path stroke-width="4" d="M51 '+(45+y)+'L269 '+(45-y)+'"/>'+
        [y,-y].map((d,i)=>'<g transform="translate('+(i?269:51)+' '+d+')"><path d="M0 45L-38 101H38L0 45M-38 101Q0 139 38 101"/><text class="pulse" x="-10" y="93">'+(i?mass:target)+'</text></g>').join('');
    }
    function stall(){
      r.room('Los gadai di balik meja',art(0),r.haunted?'Sari berdiri di antara lilin. “Jangan kasih mereka nama adikmu.” Di sebelahnya ada Damar.':'“Kakak saya kalah. Kok yang ditagih malah saya?” Damar mengulurkan secarik karcis dengan cap jempol hangus.',
        'Cari berat utang dan cara mencabut nama Damar.',
        [['stub','Buka buku piutang',()=>{knew=true;read('Halaman terakhir','Tertulis '+target+' gram. Bunga dua gram sudah termasuk. Nama penjamin tertulis dengan tinta yang belum kering.');}],
         ['kid','Tanya Damar',()=>{heard=true;read('Di bawah meja','“Suaranya pasti minta dua gram lagi. Jangan percaya. Samakan saja timbangannya, nanti bukunya bisa dibakar.”');}],
         ['scale','Meja timbang',()=>scale()]]);
    }
    function read(title,msg){r.room(title,art(0),msg,'Cap kios • satu beban tiap ukuran',[['back','Ke los gadai',stall]]);}
    function scale(msg){
      if(!heard||!knew)return read('Timbangan kosong','Damar memegang anak timbangan. Aku harus bicara dengannya dan melihat buku.');
      var mass=weights.reduce((n,v,i)=>n+(put[i]?v:0),0);
      var moves=weights.map((v,i)=>['g'+v,(put[i]?'Angkat ':'Letakkan ')+v+' g',()=>{put[i]=!put[i];scale();}]);
      moves.push(['seal','Tekan cap',()=>{
        if(mass!==target){r.damaged=true;scale('Lilin capnya patah. “Kak, lihat jarum timbangan. Jangan dengar dia.”');return;}
        r.room('Nama penjamin',art(mass),'“Bakar buku itu pakai apimu. Kalau kau pergi, biar aku yang duduk di kursi Kakak.”',
          'Satu lilinmu untuk membakar buku. Damar mengikat lawan satu giliran dan menggandakan dampak bilah berikut jika terkutuk. Serahkan dia untuk mengintip satu bilah.',
          [['save','Bakar buku',()=>r.finish(true,'Damar menuntun kakaknya keluar. Di los kosong itu kini cuma ada abu.','ash')],
           ['leave','Serahkan Damar',()=>r.finish(false,'Damar duduk di kursi samping. Gelasnya selalu terisi meski mulutnya dijahit.')]]);
      }]);
      r.room('Anak timbangan',art(mass),msg||'“Tambahkan dua gram lagi.” Mulut Damar tidak bergerak.',
        'Buku '+target+' g • Timbanganmu '+mass+' g',moves);
    }
    stall();
  },function(saved,r){
    if(saved){
      state.playerCandles=Math.max(1,state.playerCandles-1);
      state.entityProximity=clamp(state.entityProximity+(r.damaged?.15:.05),0,1);
      state.mantraActive=true;state.entitySkipped=true;
      setSpeech('“Api bukunya ikut aku bawa, Kak. Sodorkan kutukan sekarang.”');
      showToast('Damar mengikat lawan. Mantra ganda aktif.',3);
    }else{state.playerPeek=state.deck[0].type;setSpeech('“Satu bilah boleh kau lihat. Sisanya utang Damar.”');}
    updateUI();
  });
  function tick(ts) {
    if(parley.open){
      if(!lastTs||ts-lastTs>66){paintSellers(ts*.001);lastTs=ts;}
      requestAnimationFrame(tick);return;
    }
    if(chapter.active||chapter.cut&&!chapter.done&&((state.phase==='player_turn'||state.phase==='dealing')&&!state.paused&&state.round>=2&&state.deck.length>0)){
      if(!chapter.active){releaseDrag();chapter.enter();}
      requestAnimationFrame(tick);return;
    }
    if (window.Malam?.frame && !window.Malam.frame(ts)) { requestAnimationFrame(tick); return; }
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;

    if(!state.paused&&state.phase!=='victory'&&state.phase!=='gameover'){
      updateSimulation(dt);
      renderScene();
    }
    global.requestAnimationFrame(tick);
  }

  function updateSimulation(dt) {
    // Two ordinary steps preserve the original AI, draw order and reveal.
    // Never advance the second step through a new decision or timed hold.
    advanceTable(dt);
    if(state.quick&&canQuicken()&&!state.paused)advanceTable(dt);
  }
  function advanceTable(dt) {
    state.time += dt;
    var offer=state.snatch;
    if(offer&&!offer.claimed){
      var mark=Math.max(0,24-Math.floor(24*(state.time-offer.start)/(.89+offer.delay)));
      if(offer.mark!==mark){
        offer.mark=mark;
        snatchButton.style.setProperty('--wick',mark/24);
      }
    }
    updateChairs(dt);
    if(state.visitor&&(state.visitor.time-=dt)<=0)state.visitor=null;

    // 1. Dread-beat & 3-Frame Lunging Jumpscare progression
    if (state.phase === 'dread_beat') {
      state.scareTimer += dt;
      if (state.scareTimer >= 0.35) {
        state.phase = 'jumpscare';
        state.scareTimer = 0;
        AUDIO.playJumpscare();
        AUDIO.vibrate([120, 35, 180], function () { triggerShake(true); });
      }
      return;
    }
    if (state.phase === 'jumpscare') {
      state.scareTimer += dt;
      if (state.scareTimer >= 0.85) {
        finalizeGameOver();
      }
      return;
    }

    // 2. Scheduled pause-safe tasks
    for (var i = state.tasks.length - 1; i >= 0; i--) {
      state.tasks[i].remain -= dt;
      if (state.tasks[i].remain <= 0) {
        var fn = state.tasks[i].fn;
        state.tasks.splice(i, 1);
        fn();
        if (state.phase === 'dread_beat') return;
      }
    }

    // 3. Optional Gyroscope subtle head sway & Microphone noise sensitivity
    if (gyroSensor && gyroSensor.isEnabled()) {
      state.lookX = lerp(state.lookX, gyroSensor.getNormX(), dt * 6);
    }
    if (micSensor && micSensor.isEnabled()) {
      var m = micSensor.sample(dt);
      dom.micLiveDot.hidden = false;
      dom.micLiveDot.classList.toggle('hot', m.level > 0.45);
      if (m.spiked && state.phase === 'player_turn') {
        state.entityProximity = clamp(state.entityProximity + 0.08, 0, 1);
        AUDIO.playChairCreak();
        setSpeech('sshh... suara dari kamarmu terdengar sampai sini.');
      }
    }

    // 4. Jelangkung Doll smooth glide & letter-by-letter spelling!
    state.dollX = lerp(state.dollX, state.dollTargetX, clamp(dt * 5.5, 0, 1));
    state.dollY = lerp(state.dollY, state.dollTargetY, clamp(dt * 5.5, 0, 1));
    if (state.dollSpellText && state.dollSpellCharIdx < state.dollSpellText.length) {
      state.dollSpellTimer -= dt;
      if (state.dollSpellTimer <= 0) {
        var ch = state.dollSpellText.charAt(state.dollSpellCharIdx);
        state.dollSpellCharIdx++;
        state.dollSpellRevealed += (ch === ' ' ? '  ' : (ch + ' '));
        if(state.testimony&&state.dollSpellCharIdx===state.dollSpellText.length)writeClaim();
        else if(!dom.boardSpell.classList.contains('sworn'))dom.boardSpell.textContent = state.dollSpellRevealed.trim();
        if (ch !== ' ') {
          var pos = getBoardPosForChar(ch);
          state.dollTargetX = pos.x;
          state.dollTargetY = pos.y;
          state.dollActiveLetter = ch;
          state.dollTilt = (Math.random() - 0.5) * 0.16;
          AUDIO.playDollSlide((pos.x / W - 0.5) * 1.2);
          state.dollSpellTimer = 0.24;
        } else {
          state.dollSpellTimer = 0.14;
        }
      }
    } else if (state.dollActiveLetter) {
      state.dollActiveLetter = '';
      state.dollTilt = lerp(state.dollTilt, 0, dt * 4);
    }

    // 5. Tactile Hold Emergency Simulation (Draft / Surge / Dismiss)
    var targetDraft = 0;
    if (state.holdEvent) {
      var ev = state.holdEvent;
      // Fairness: actively holding slows timeout depletion so late-but-valid holds succeed cleanly
      ev.elapsed += ev.holding ? dt * 0.35 : dt;
      if (ev.kind === 'draft' || ev.kind === 'dismiss') targetDraft = 0.92;
      if (ev.kind === 'surge') {
        // Doll wanders erratically unless held steady!
        if (!ev.holding&&!quietDoll.matches&&!window.NightOptions?.still&&!window.NightOptions?.gentle) {
          state.dollTargetX = 112 + Math.sin(state.time * 9.5) * 32;
          state.dollTargetY = 212 + Math.cos(state.time * 7.2) * 16;
        } else {
          state.dollTargetX = 112;
          state.dollTargetY = 214;
        }
      }

      if (ev.holding) {
        ev.progress += dt / ev.duration;
        if (ev.kind === 'dismiss') {
          state.dollTargetX = 114;
          state.dollTargetY = lerp(214, 244, clamp(ev.progress, 0, 1));
        }
      } else {
        ev.progress = Math.max(0, ev.progress - dt * 0.22);
      }

      var room=gripMargin(ev);
      var percent=Math.min(100,Math.floor(ev.progress*100))+'%';
      if(dom.ritualHoldBar.style.width!==percent)dom.ritualHoldBar.style.width=percent;
      hudText(dom.ritualHoldSub,ev.holding?'jangan lepas':
        room<=1.35?'tahan sekarang!':ev.progress>0?'pegang lagi!':
        ev.kind==='dismiss'?'tahan sampai pulang':'tahan sampai penuh');

      if (ev.progress >= 1.0) {
        finishHoldEvent(true);
      } else if (ev.elapsed >= ev.maxTime) {
        finishHoldEvent(false);
      }
    }
    state.draftStrength = lerp(state.draftStrength, targetDraft, clamp(dt * 4.5, 0, 1));
    dom.edgeDraft.classList.toggle('active', state.draftStrength > 0.22);

    // 6. Smooth decays
    // A guest commits the shoulder before reaching. After the draw the
    // wrist stays a moment longer, then slides back over the table lip.
    var still=window.NightOptions?.still||window.NightOptions?.gentle;
    var aim=state.intent?(state.intent.target==='player'?-1:1):0;
    var tell=state.testimony?.tell;
    var follow=still?1:1-Math.exp(-dt*16);
    state.answerPose=lerp(state.answerPose||0,tell===0?-1:tell===1?1:0,follow);
    state.shoulderPose=lerp(state.shoulderPose||0,aim*(state.intent?.certain?1:.55),follow);
    state.reachPose=lerp(state.reachPose||0,aim,still?1:1-Math.exp(-dt*(aim?10:7)));
    state.entityTilt = lerp(state.entityTilt, state.entityTiltTarget, clamp(dt * 5, 0, 1));
    if (state.entityHurt > 0) state.entityHurt = Math.max(0, state.entityHurt - dt * 1.8);
    if (state.entityAngryGlow > 0) state.entityAngryGlow = Math.max(0, state.entityAngryGlow - dt * 0.55);
    if (state.fingerTapAnim > 0) state.fingerTapAnim = Math.max(0, state.fingerTapAnim - dt * 4.2);
    if (state.dealPreviewTimer > 0) state.dealPreviewTimer = Math.max(0, state.dealPreviewTimer - dt);
    if (state.incenseFx > 0) state.incenseFx = Math.max(0, state.incenseFx - dt);
    if (state.mirrorFx > 0) state.mirrorFx = Math.max(0, state.mirrorFx - dt);
    if (state.saltFx > 0) state.saltFx = Math.max(0, state.saltFx - dt);
    if (state.mantraFx > 0) state.mantraFx = Math.max(0, state.mantraFx - dt);
    if (state.darkBlind > 0) state.darkBlind = Math.max(0, state.darkBlind - dt * 0.95);
    if (state.flashAmt > 0) state.flashAmt = Math.max(0, state.flashAmt - dt * 2.2);
    if (state.slipAnim) state.slipAnim.t += dt;

    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) dom.toastMsg.hidden = true;
    }

    // 7. Ambient horror pacing during active game
    var inGame = state.phase === 'player_turn' || state.phase === 'entity_turn' || state.phase === 'animating' || state.phase === 'hold_event';
    var tension = computeTension();

    state.infraSyncTimer -= dt;
    if (state.infraSyncTimer <= 0 || Math.abs(tension - state.lastTension) > 0.08) {
      state.infraSyncTimer = 0.28;
      state.lastTension = tension;
      AUDIO.setInfrasound(inGame ? tension : 0);
    }

    // Peripheral apparition fake-out (Babak 2+ or 1 candle)
    if (inGame && (state.round >= 2 || state.hardMode || state.playerCandles === 1)) {
      state.peekerTimer -= dt;
      if (state.peekerTimer <= 0) {
        state.peekerSide = Math.random() < 0.5 ? -1 : 1;
        state.peekerAlpha = 1.0;
        state.peekerTimer = 14 + Math.random() * 14;
      }
    }
    if (state.peekerAlpha > 0) {
      state.peekerAlpha = Math.max(0, state.peekerAlpha - dt * 0.55);
      if (state.peekerAlpha <= 0.02) state.peekerSide = 0;
    }

    // Impatient finger tapping when hesitating > 7.5s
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
        setSpeech(pick(WHISPERS.idleTap));
      }
    }

    // Heartbeat & behind-the-ear whispers at 1 candle
    if (inGame && state.playerCandles === 1) {
      state.heartbeatTimer -= dt;
      if (state.heartbeatTimer <= 0) {
        AUDIO.playHeartbeat(state.mantraActive ? 1.0 : 0.72);
        state.heartbeatTimer = state.mantraActive ? 0.72 : 1.05;
      }
      state.whisperTimer -= dt;
      if (state.whisperTimer <= 0) {
        state.whisperTimer = 10 + Math.random() * 6;
        AUDIO.playVocalHorror('whisper_close', Math.random() < 0.5 ? -0.9 : 0.9, 0, 0.7, 0.84);
      }
    } else {
      state.heartbeatTimer = 0.25;
    }

    // Distant sinden hum & false spatial cues behind chair
    if (inGame) {
      state.falseCueTimer -= dt * (0.75 + tension * 0.65);
      if (state.falseCueTimer <= 0) {
        state.falseCueTimer = 15 + Math.random() * 14;
        AUDIO.playFalseCue(pick(['step_behind', 'creak', 'handle']));
      }
      state.sindenTimer -= dt;
      if (state.sindenTimer <= 0) {
        state.sindenTimer = 24 + Math.random() * 18;
        if (Math.random() < 0.6) AUDIO.playSindenHum();
      }
    }

    // Particles
    for (var p = state.particles.length - 1; p >= 0; p--) {
      var pt = state.particles[p];
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(p, 1);
      else { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += pt.g * dt; }
    }
  }

  /* ============================================================================
     TACTILE INPUT & SENSOR BINDINGS (setPointerCapture SAFE!)
     ============================================================================ */
  dom.btnStart.addEventListener('click', startNewGame);

  dom.btnHardMode.addEventListener('click', function () {
    AUDIO.unlock();
    AUDIO.playWoodTap(0, false);
    state.hardMode = !state.hardMode;
    dom.btnHardMode.classList.toggle('active', state.hardMode);
    dom.btnHardMode.setAttribute('aria-pressed', String(state.hardMode));
    dom.hardModeDesc.textContent = state.hardMode
      ? 'aktif • 4 lilin, tanpa batas, ai tajam'
      : 'standar • 3 babak ritual';
  });

  // Optional Mic & Gyro toggles
  dom.btnMicToggle.addEventListener('click', function () {
    if (!micSensor) return;
    if (micSensor.isEnabled()) {
      micSensor.disable();
      dom.btnMicToggle.classList.remove('active');
      dom.btnMicToggle.setAttribute('aria-pressed', 'false');
      dom.micChipLbl.textContent = 'Mic: Mati';
      dom.micLiveDot.hidden = true;
    } else {
      micSensor.enable().then(function (res) {
        dom.btnMicToggle.classList.toggle('active', res.ok);
        dom.btnMicToggle.setAttribute('aria-pressed', String(res.ok));
        dom.micChipLbl.textContent = res.ok ? 'Mic: Aktif' : (res.status === 'unsupported' ? 'Mic: N/A' : 'Mic: Ditolak');
      });
    }
  });

  dom.btnGyroToggle.addEventListener('click', function () {
    if (!gyroSensor) return;
    if (gyroSensor.isEnabled()) {
      gyroSensor.disable();
      dom.btnGyroToggle.classList.remove('active');
      dom.btnGyroToggle.setAttribute('aria-pressed', 'false');
      dom.gyroChipLbl.textContent = 'Gyro: Mati';
    } else {
      gyroSensor.enable().then(function (res) {
        dom.btnGyroToggle.classList.toggle('active', res.ok);
        dom.btnGyroToggle.setAttribute('aria-pressed', String(res.ok));
        dom.gyroChipLbl.textContent = res.ok ? 'Gyro: Aktif' : 'Gyro: N/A';
      });
    }
  });

  // Subtle horizontal drag parallax across the candlelit séance table
  dom.canvas.addEventListener('pointerdown', function (e) {
    state.dragStartX = e.clientX;
  });
  dom.canvas.addEventListener('pointermove', function (e) {
    if (state.dragStartX === null) return;
    var dx = (e.clientX - state.dragStartX) / 140;
    state.lookX = clamp(dx, -1, 1);
  });
  function releaseDrag() { state.dragStartX = null; }
  dom.canvas.addEventListener('pointerup', releaseDrag);
  dom.canvas.addEventListener('pointercancel', releaseDrag);

  // Tactile Emergency Hold Button with setPointerCapture (shake-proof!)
  dom.btnRitualHold.addEventListener('pointerdown', function (e) {
    if (!state.holdEvent || state.paused) return;
    e.preventDefault();
    AUDIO.unlock();
    try { dom.btnRitualHold.setPointerCapture(e.pointerId); } catch (err) {}
    state.holdPointerId = e.pointerId;
    state.holdEvent.holding = true;
    dom.btnRitualHold.classList.add('held');
    if (state.holdEvent.kind === 'draft') AUDIO.setShielding(true);
    AUDIO.playWoodTap(0, false);
  });

  function releaseHold(e) {
    if (!state.holdEvent) return;
    if (state.holdPointerId !== null && e && e.pointerId !== undefined && e.pointerId !== state.holdPointerId) return;
    state.holdEvent.holding = false;
    state.holdPointerId = null;
    dom.btnRitualHold.classList.remove('held');
    AUDIO.setShielding(false);
  }
  dom.btnRitualHold.addEventListener('pointerup', releaseHold);
  dom.btnRitualHold.addEventListener('pointercancel', releaseHold);
  dom.btnRitualHold.addEventListener('lostpointercapture', releaseHold);

  // Core Action Buttons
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

  dom.btnAskDoll.addEventListener('click', function () {
    if (state.phase !== 'player_turn' || state.paused) return;
    AUDIO.unlock();
    askJelangkung();
  });

  dom.playerItems.addEventListener('click', function (ev) {
    var btn = ev.target.closest('button[data-slot]');
    if (!btn) return;
    var idx = Number(btn.getAttribute('data-slot'));
    if (!isNaN(idx)) {
      AUDIO.unlock();
      usePlayerItem(idx);
    }
  });

  // Help / Pause Modal
  function setHelpOpen(open) {
    dom.modalHelp.hidden = !open;
    state.helpOpen = open;
    syncPauseState();
    updateUI();
  }
  dom.btnHelp.addEventListener('click', function () {
    AUDIO.unlock();
    AUDIO.playWoodTap(-0.2, false);
    setHelpOpen(dom.modalHelp.hidden);
  });
  dom.btnCloseHelp.addEventListener('click', function () { setHelpOpen(false); });
  dom.btnResumeHelp.addEventListener('click', function () { setHelpOpen(false); });

  // Mute Toggle
  dom.btnMute.addEventListener('click', function () {
    AUDIO.unlock();
    save.muted = !save.muted;
    writeSave(save);
    syncMuteUI();
  });

  // Keyboard Parity (Desktop & Accessibility)
  function startKeyHold() {
    if (!state.holdEvent || state.paused || state.holdEvent.holding) return;
    AUDIO.unlock();
    state.holdEvent.holding = true;
    dom.btnRitualHold.classList.add('held');
    if (state.holdEvent.kind === 'draft') AUDIO.setShielding(true);
    AUDIO.playWoodTap(0, false);
  }

  function stopKeyHold() {
    if (!state.holdEvent || !state.holdEvent.holding) return;
    state.holdEvent.holding = false;
    state.holdPointerId = null;
    dom.btnRitualHold.classList.remove('held');
    AUDIO.setShielding(false);
  }

  global.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var code = e.code;

    if (code === 'Escape') {
      if (state.phase !== 'start' && state.phase !== 'gameover' && state.phase !== 'victory' &&
          state.phase !== 'dread_beat' && state.phase !== 'jumpscare') {
        e.preventDefault();
        setHelpOpen(dom.modalHelp.hidden);
      }
      return;
    }

    if (code === 'KeyM') {
      e.preventDefault();
      AUDIO.unlock();
      save.muted = !save.muted;
      writeSave(save);
      syncMuteUI();
      return;
    }

    if (code === 'Enter') {
      if (state.phase === 'start' || state.phase === 'gameover' || state.phase === 'victory') {
        e.preventDefault();
        startNewGame();
      }
      return;
    }

    if (state.paused) return;

    if (code === 'Space') {
      if (state.holdEvent) {
        e.preventDefault();
        if (!e.repeat) startKeyHold();
      }
      return;
    }

    if(code==='KeyF'&&state.snatch){
      e.preventDefault();
      if(!e.repeat)snatchSlip();
      return;
    }
    if(code==='KeyG'&&canQuicken()){
      e.preventDefault();
      if(!e.repeat)toggleQuick();
      return;
    }
    // A digit held through the half-second handover cannot use a second item.
    if(e.repeat&&/^Digit[1-4]$/.test(code)){e.preventDefault();return;}
    if(state.phase==='salt_choice'){
      if(e.repeat)return;
      if(code==='KeyR'){e.preventDefault();answerSalt(null);}
      else if(/^Digit[1-4]$/.test(code)){e.preventDefault();answerSalt(Number(code.slice(-1))-1);}
      return;
    }
    if (state.phase !== 'player_turn' || state.deck.length === 0) return;

    if(code==='KeyX'&&!e.repeat){callWitness();return;}
    if (code === 'ArrowDown' || code === 'KeyS' || code === 'KeyA') {
      e.preventDefault();
      AUDIO.unlock();
      executeDraw('player', 'player');
    } else if (code === 'ArrowUp' || code === 'KeyW' || code === 'KeyD') {
      e.preventDefault();
      AUDIO.unlock();
      executeDraw('player', 'entity');
    } else if (code === 'KeyQ' || code === 'KeyT') {
      e.preventDefault();
      AUDIO.unlock();
      askJelangkung();
    } else if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3' || code === 'Digit4') {
      e.preventDefault();
      AUDIO.unlock();
      usePlayerItem(Number(code.charAt(5)) - 1);
    }
  });

  global.addEventListener('keyup', function (e) {
    if (e.code === 'Space') stopKeyHold();
  });

  global.addEventListener('blur', function () {
    releaseDrag();
    stopKeyHold();
  });

  // WarungIndie.com Parent Iframe Mute / Pause Hooks
  if (global.WarungIndieSDK && typeof global.WarungIndieSDK.onParentCommand === 'function') {
    global.WarungIndieSDK.onParentCommand('mute', function (muted) {
      save.muted = !!muted;
      syncMuteUI();
    });
    global.WarungIndieSDK.onParentCommand('pause', function (paused) {
      if (state.parentPaused === paused) return;
      state.parentPaused = paused;
      if (paused) state.dragStartX = null;
      syncPauseState();
      updateUI();
    });
  }

  dom.btnRetry.addEventListener('click', startNewGame);
  dom.btnReplay.addEventListener('click', startNewGame);

  dom.btnKliwonContinue.addEventListener('click', function () {
    dom.modalKliwon.hidden = true;
    AUDIO.playGamelanSting('deal');
    setupRound(state.round + 1);
  });
  dom.btnKliwonClaim.addEventListener('click', function () {
    dom.modalKliwon.hidden = true;
    startHoldEvent('dismiss', 'player');
  });

  // Meta-Horror Visibility Change
  document.addEventListener('visibilitychange', function () {
    var active = state.phase !== 'start' && state.phase !== 'gameover' && state.phase !== 'victory';
    if (document.hidden) {
      state.hiddenAt = Date.now();
      document.title = active ? 'jangan tinggalkan meja...' : 'lilinnya masih menyala...';
    } else {
      document.title = ORIGINAL_TITLE;
      if (active && state.hiddenAt > 0 && (Date.now() - state.hiddenAt) > 1500) {
        var secs = Math.max(2, Math.round((Date.now() - state.hiddenAt) / 1000));
        dom.scareReturnSub.textContent = 'dia menunggumu ' + secs + ' detik di kursi seberang.';
        dom.scareReturn.hidden = false;
        AUDIO.playWoodTap(-0.5, true);
        AUDIO.playGamelanSting('scare');
        AUDIO.playSpatialKnock(Math.random() < 0.5 ? -0.9 : 0.9, 0, 0.85, 2, 0.85);
        AUDIO.vibrate([50, 35, 70], function () { triggerShake(false); });
        setSpeech('jangan tinggalkan meja saat lilin masih menyala.');
        clearScareReturnTimer();
        scareReturnTimer = setTimeout(function () {
          scareReturnTimer = null;
          dom.scareReturn.hidden = true;
        }, 2400);
      }
      state.hiddenAt = 0;
    }
  });

  /* ---------------- OPTIONAL QA HOOK (?qa=1 ONLY) ---------------- */
  if (global.location && global.location.search.indexOf('qa=1') !== -1) {
    global.__G10_QA__ = {
      getState: function () {
        return {
          phase: state.phase,
          round: state.round,
          playerCandles: state.playerCandles,
          entityCandles: state.entityCandles,
          deckLen: state.deck.length,
          askedThisDeal: state.askedThisDeal,
          entityProximity: state.entityProximity,
          draftStrength: state.draftStrength
        };
      },
      triggerDraft: function () {
        state.entityProximity = 0.85;
        state.playerCandles = 1;
        state.draftStrength = 0.92;
        startHoldEvent('draft', 'player');
      },
      triggerScare: function () {
        state.phase = 'jumpscare';
        state.scareTimer = 0.42;
        setGameplayHUD(false);
      },
      triggerEnd: function (win) {
        if (win) triggerVictory(true);
        else finalizeGameOver();
      }
    };
  }

  /* ---------------- BOOT ---------------- */
  if(global.ResizeObserver){
    var slip=document.getElementById('whisper-strip');
    new ResizeObserver(function(){
      if(!slip.hidden)document.body.style.setProperty('--table-speech',Math.ceil(slip.getBoundingClientRect().bottom+4)+'px');
    }).observe(slip);
  }
  updateStartMeta();
  updateUI();
  global.requestAnimationFrame(tick);
})(window);
