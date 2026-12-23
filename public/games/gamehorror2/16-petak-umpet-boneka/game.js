/* ==========================================================================
   16-petak-umpet-boneka/game.js — PETAK UMPET BONEKA (Hitori Kakurenbo)
   Artisanal PSX/2005 Night-Camera Per-Pixel Horror Engine (240x380)
   - HorrorArtisanal baked Indonesian surfaces, 3-frame cracked porcelain doll,
     per-pixel Bayer 4x4 dithering, volumetric dust motes, RGB chroma panic
   - 5 connected midnight house rooms, slat/curtain hiding POV, anti-camping AI,
     3-ending Hitori Kakurenbo salt-water ritual, 0.35s vacuum dread-beat scare
   Pure Vanilla JS • Zero External Assets • 60 FPS Mobile Portrait
   ========================================================================== */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'petak_umpet_v1';
  var W = 240;
  var H = 380;
  var TOTAL_GAME_MINUTES = 60;       // 03:00 -> 04:00 WIB
  var REAL_SECONDS_FULL_NIGHT = 210; // 3.5 real minutes

  // --------------------------------------------------------------------------
  // 5 CONNECTED DARK INDONESIAN HOUSE ROOMS
  //          loteng (0,-1)
  //           /       \
  // kamar (-1,0) — tamu (0,0) — dapur (1,0)
  //                                |
  //                             mandi (1,1)
  // --------------------------------------------------------------------------
  var ROOMS = {
    tamu: {
      id: 'tamu',
      name: 'RUANG TAMU',
      spot: 'kolong meja',
      surface: 'plaster',
      floor: 'tile',
      isWood: false,
      x: 0,
      y: 0,
      saltPos: { x: 174, y: 268 },
      doors: [
        { to: 'kamar', label: 'KAMAR', dir: 'kiri' },
        { to: 'loteng', label: 'LOTENG', dir: 'atas' },
        { to: 'dapur', label: 'DAPUR', dir: 'kanan' }
      ]
    },
    dapur: {
      id: 'dapur',
      name: 'DAPUR',
      spot: 'balik gorden dapur',
      surface: 'tile',
      floor: 'tile',
      isWood: false,
      x: 1,
      y: 0,
      saltPos: { x: 74, y: 224 },
      doors: [
        { to: 'tamu', label: 'RUANG TAMU', dir: 'kiri' },
        { to: 'mandi', label: 'K. MANDI', dir: 'belakang' }
      ]
    },
    kamar: {
      id: 'kamar',
      name: 'KAMAR TIDUR',
      spot: 'dalam lemari',
      surface: 'plaster',
      floor: 'wood',
      isWood: true,
      x: -1,
      y: 0,
      saltPos: { x: 176, y: 256 },
      doors: [
        { to: 'tamu', label: 'RUANG TAMU', dir: 'kanan' },
        { to: 'loteng', label: 'LOTENG', dir: 'atas' }
      ]
    },
    mandi: {
      id: 'mandi',
      name: 'KAMAR MANDI',
      spot: 'balik pintu bak',
      surface: 'tile',
      floor: 'tile',
      isWood: false,
      x: 1,
      y: 1,
      saltPos: { x: 178, y: 242 },
      doors: [
        { to: 'dapur', label: 'DAPUR', dir: 'keluar' }
      ]
    },
    loteng: {
      id: 'loteng',
      name: 'LOTENG',
      spot: 'balik kardus',
      surface: 'wood',
      floor: 'wood',
      isWood: true,
      x: 0,
      y: -1,
      saltPos: { x: 78, y: 270 },
      doors: [
        { to: 'kamar', label: 'KAMAR', dir: 'turun kiri' },
        { to: 'tamu', label: 'RUANG TAMU', dir: 'turun' }
      ]
    }
  };

  var SALT_LORE = [
    'bungkus 1: jangan pakai boneka bermata porselen. dia terlalu cepat hafal arah napasmu.',
    'bungkus 2: simpan air garam di mulut sampai kamu ucapkan "aku menang" tiga kali.',
    'bungkus 3: kalau tv ruang tamu berisik sendiri, itu bukan sinyal. dia sedang lewat di lorong.'
  ];

  var ENDINGS_META = [
    { id: 'normal', label: 'I • aku menang' },
    { id: 'clean',  label: 'II • benang putus' },
    { id: 'kliwon', label: 'III • malam kliwon' }
  ];

  // --------------------------------------------------------------------------
  // DOM REFERENCES
  // --------------------------------------------------------------------------
  var elShell = document.getElementById('phone-shell');
  var elHudTop = document.getElementById('hud-top');
  var elClock = document.getElementById('hud-clock');
  var elSaltBox = document.getElementById('hud-salt-box');
  var elSalt = document.getElementById('hud-salt');
  var elBreathPct = document.getElementById('hud-breath-pct');
  var elBreathBar = document.getElementById('hud-breath-bar');
  var elRoom = document.getElementById('hud-room');
  var elSpotStatus = document.getElementById('hud-spot-status');
  var elAlert = document.getElementById('hud-alert');
  var elMicDot = document.getElementById('hud-mic-dot');

  var elCanvas = document.getElementById('house-canvas');
  var ctx = elCanvas.getContext('2d');
  var outImg = ctx.createImageData(W, H);

  // Offscreen scene buffer for HorrorArtisanal.renderNightPass
  var sceneCanvas = document.createElement('canvas');
  sceneCanvas.width = W;
  sceneCanvas.height = H;
  var sctx = sceneCanvas.getContext('2d', { willReadFrequently: true });

  var elRadarTop = document.getElementById('radar-top');
  var elRadarBottom = document.getElementById('radar-bottom');
  var elRadarLeft = document.getElementById('radar-left');
  var elRadarRight = document.getElementById('radar-right');

  var elWhisper = document.getElementById('whisper-banner');
  var elActionPill = document.getElementById('action-pill');
  var elActionPillLabel = document.getElementById('action-pill-label');
  var elActionPillFill = document.getElementById('action-pill-fill');
  var elHideBanner = document.getElementById('hide-banner');
  var elHideSpotName = document.getElementById('hide-spot-name');

  var elControls = document.getElementById('controls-panel');
  var elRoomNav = document.getElementById('room-nav');
  var elBtnGrab = document.getElementById('btn-grab');
  var elBtnGrabLabel = document.getElementById('btn-grab-label');
  var elBtnGrabSub = document.getElementById('btn-grab-sub');
  var elBtnSplash = document.getElementById('btn-salt-splash');
  var elBtnSplashLabel = document.getElementById('btn-splash-label');
  var elBtnSplashSub = document.getElementById('btn-splash-sub');
  var elBtnHide = document.getElementById('btn-hide');
  var elBtnHideSub = document.getElementById('btn-hide-sub');
  var elBtnHideLabel = document.getElementById('btn-hide-label');

  var elBtnMute = document.getElementById('btn-mute');
  var elIcoSoundOn = document.getElementById('ico-sound-on');
  var elIcoSoundOff = document.getElementById('ico-sound-off');
  var elBtnHelp = document.getElementById('btn-help');
  var elModalHelp = document.getElementById('modal-help');
  var elBtnCloseHelp = document.getElementById('btn-close-help');
  var elLoreWrap = document.getElementById('lore-scraps-wrap');
  var elLoreList = document.getElementById('lore-scraps-list');

  var elOverlayMeta = document.getElementById('overlay-meta');
  var elMetaReturnMsg = document.getElementById('meta-return-msg');
  var elBtnMetaDismiss = document.getElementById('btn-meta-dismiss');

  var elScreenStart = document.getElementById('screen-start');
  var elBtnStart = document.getElementById('btn-start');
  var elBtnHardMode = document.getElementById('btn-hard-mode');
  var elHardChipLbl = document.getElementById('hard-chip-lbl');
  var elBtnMicToggle = document.getElementById('btn-mic-toggle');
  var elMicChipLbl = document.getElementById('mic-chip-lbl');
  var elBtnGyroToggle = document.getElementById('btn-gyro-toggle');
  var elGyroChipLbl = document.getElementById('gyro-chip-lbl');
  var elBtnGyroRecenter = document.getElementById('btn-gyro-recenter');
  var elMetaClock = document.getElementById('meta-clock-note');
  var elMetaMemory = document.getElementById('meta-memory-note');

  var elScreenOver = document.getElementById('screen-gameover');
  var elGoKicker = document.getElementById('go-kicker');
  var elGoReason = document.getElementById('gameover-reason');
  var elGoTip = document.getElementById('go-tip');
  var elGoStats = document.getElementById('go-stats');
  var elBtnRetry = document.getElementById('btn-retry');

  var elScreenWin = document.getElementById('screen-victory');
  var elWinBadge = document.getElementById('win-badge');
  var elWinTitle = document.getElementById('win-title');
  var elWinDesc = document.getElementById('win-desc');
  var elWinNoteHead = document.getElementById('win-note-head');
  var elWinNoteBody = document.getElementById('win-note-body');
  var elWinEndingsBar = document.getElementById('victory-endings-bar');
  var elWinStats = document.getElementById('win-stats');
  var elBtnPlayAgain = document.getElementById('btn-play-again');

  // --------------------------------------------------------------------------
  // SHARED ENGINES + ARTISANAL BAKED ASSETS
  // --------------------------------------------------------------------------
  var HA = global.HorrorArtisanal || null;
  var mic = global.HorrorMic ? global.HorrorMic.create() : null;
  var gyro = global.HorrorGyro ? global.HorrorGyro.create({ maxDeg: 28, smooth: 0.22 }) : null;

  var textures = {
    plaster: HA ? HA.bakeSurface(W, 256, 'plaster', 19) : null,
    tile: HA ? HA.bakeSurface(W, 256, 'hospital_tile', 37) : null,
    wood: HA ? HA.bakeSurface(W, 256, 'wood', 53) : null,
    floorTile: HA ? HA.bakeSurface(W, 136, 'hospital_tile', 71) : null,
    floorWood: HA ? HA.bakeSurface(W, 136, 'wood', 89) : null
  };

  // Pre-bake 3-frame cracked porcelain doll portraits
  var dollSprites = HA ? [
    HA.bakePortrait('boneka', 0, { w: 96, h: 124 }),
    HA.bakePortrait('boneka', 1, { w: 96, h: 124 }),
    HA.bakePortrait('boneka', 2, { w: 96, h: 124 })
  ] : [];

  var dustMotes = HA ? HA.createDustMotes(26, W, H) : [];

  // --------------------------------------------------------------------------
  // PERSISTENT MEMORY (localStorage — preserves exact petak_umpet_v1 schema!)
  // --------------------------------------------------------------------------
  function loadMemory() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.endings)) parsed.endings = [];
        return parsed;
      }
    } catch (e) {}
    return {
      plays: 0,
      wins: 0,
      hardWins: 0,
      deaths: 0,
      lastDeathRoom: '',
      lastReason: '',
      endings: []
    };
  }

  function saveMemory(mem) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mem));
    } catch (e) {}
  }

  var memory = loadMemory();

  // --------------------------------------------------------------------------
  // GAME STATE
  // --------------------------------------------------------------------------
  var state = {
    phase: 'start', // 'start' | 'playing' | 'paused' | 'exorcise' | 'dread' | 'scare' | 'gameover' | 'victory'
    hardMode: false,
    t: 0,
    elapsedSec: 0,
    playerRoom: 'tamu',
    roomFade: 0,
    saltRooms: {},
    saltCount: 0,
    notesFound: [],
    grabTimer: 0,
    grabDuration: 0.85,

    // Aim / Flashlight look-around
    aimX: 0, // -1..1
    aimY: 0, // -1..1
    dragAiming: false,
    dragPointerId: null,

    // Hiding & Anti-Camping
    isHiding: false,
    hidePointerId: null,
    hideAnim: 0,
    breath: 100,
    exhaustedTimer: 0,
    gaspedOnce: false,
    lastSurvivedSpot: null,
    campRiskRoom: null,
    evadesCount: 0,

    // Doll AI
    doll: {
      room: 'mandi',
      prevRoom: 'mandi',
      moveTimer: 4.8,
      inRoom: false,
      proximity: 0,       // 0.2 -> 1.0 lunge
      searchTimer: 0,
      xOffset: 0,
      yankState: 'none',  // 'none' | 'telegraph' | 'yanked'
      yankTimer: 0,
      yankReason: '',
      stepAudioTimer: 0,
      lullabyTimer: 8.5,
      vacuumDone: false
    },

    // Peripheral fake-out flash
    fakeSilhouette: { active: false, side: 1, timer: 0, duration: 0.42 },

    // Atmosphere & FX
    tension: 0.14,
    heartbeatTimer: 1.2,
    falseCueTimer: 12,
    lightningTimer: 17,
    flashAmt: 0,
    darkBlind: 0,
    tvFlicker: 0.82,
    radar: { top: 0, bottom: 0, left: 0, right: 0 },
    whisperTimer: 0,
    micHotTimer: 0,

    // Dread-beat & Scare choreography
    dreadTimer: 0,
    scareTimer: 0,
    scareDuration: 0.86,
    pendingDeathReason: '',
    pendingDeathTip: '',

    // Exorcism Climax particles
    exorciseTimer: 0,
    particles: [],
    scareTriggered: false
  };

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function formatGameClock() {
    var prog = clamp(state.elapsedSec / REAL_SECONDS_FULL_NIGHT, 0, 1);
    var totalMin = Math.floor(prog * TOTAL_GAME_MINUTES);
    var hr = 3 + Math.floor(totalMin / 60);
    var mn = totalMin % 60;
    return pad2(hr) + ':' + pad2(mn);
  }

  function shakeScreen(hard) {
    var cls = hard ? 'shake-hard' : 'shake-mild';
    elShell.classList.remove('shake-mild', 'shake-hard');
    void elShell.offsetWidth;
    elShell.classList.add(cls);
  }

  function showWhisper(text, style, duration) {
    elWhisper.textContent = text;
    elWhisper.className = 'room-caption' + (style ? ' ' + style : '');
    elWhisper.hidden = false;
    state.whisperTimer = duration || 3.4;
  }

  function hideWhisper() {
    elWhisper.hidden = true;
    state.whisperTimer = 0;
  }

  function getVectorToRoom(targetRoomId) {
    var pr = ROOMS[state.playerRoom];
    var tr = ROOMS[targetRoomId];
    if (!pr || !tr) return { dx: 0, dy: 0, dist: 0, x3: 0, y3: 0, z3: -0.3 };
    var dx = tr.x - pr.x;
    var dy = tr.y - pr.y;
    var dist = Math.abs(dx) + Math.abs(dy);
    var x3 = clamp(dx * 1.15, -2.4, 2.4);
    var y3 = (targetRoomId === 'loteng' && state.playerRoom !== 'loteng') ? 1.25 :
             (state.playerRoom === 'loteng' && targetRoomId !== 'loteng') ? -1.1 : 0;
    var z3 = dy > 0 ? 1.1 : (dy < 0 ? -0.8 : -0.35);
    return { dx: dx, dy: dy, dist: dist, x3: x3, y3: y3, z3: z3 };
  }

  function isAdjacent(roomA, roomB) {
    var doors = ROOMS[roomA].doors;
    for (var i = 0; i < doors.length; i++) {
      if (doors[i].to === roomB) return true;
    }
    return false;
  }

  function pulseRadarToward(targetRoomId, strength) {
    var v = getVectorToRoom(targetRoomId);
    var s = clamp(strength || 0.85, 0.15, 1.0);
    if (targetRoomId === state.playerRoom) {
      state.radar.left = Math.max(state.radar.left, s * 0.8);
      state.radar.right = Math.max(state.radar.right, s * 0.8);
      state.radar.top = Math.max(state.radar.top, s * 0.45);
      state.radar.bottom = Math.max(state.radar.bottom, s * 0.45);
      return;
    }
    if (v.dx < 0) state.radar.left = Math.max(state.radar.left, s);
    if (v.dx > 0) state.radar.right = Math.max(state.radar.right, s);
    if (v.dy < 0) state.radar.top = Math.max(state.radar.top, s);
    if (v.dy > 0) state.radar.bottom = Math.max(state.radar.bottom, s);
  }

  // --------------------------------------------------------------------------
  // META-HORROR: REAL CLOCK, MEMORY, VISIBILITYCHANGE
  // --------------------------------------------------------------------------
  function updateStartMeta() {
    var now = new Date();
    var hh = pad2(now.getHours());
    var mm = pad2(now.getMinutes());
    elMetaClock.textContent = '03:00 WIB • ARSIP #16 (' + hh + ':' + mm + ')';

    if (memory.plays > 0) {
      elMetaMemory.hidden = false;
      if (memory.deaths > 0 && memory.lastDeathRoom) {
        elMetaMemory.textContent =
          'terakhir kali dia menemukanmu di ' + memory.lastDeathRoom.toLowerCase() +
          '. bonekanya masih duduk di lantai ruang tamu.';
      } else if (memory.wins > 0) {
        elMetaMemory.textContent =
          'kamu sudah ' + memory.wins + 'x mengakhiri ritual ini. benang merahnya belum benar-benar habis.';
      } else {
        elMetaMemory.textContent = 'tv ruang tamunya masih menyala sejak kamu keluar tadi.';
      }
    }
  }

  function renderLoreScraps() {
    if (!state.notesFound.length) {
      elLoreWrap.hidden = true;
      return;
    }
    elLoreWrap.hidden = false;
    elLoreList.innerHTML = '';
    for (var i = 0; i < state.notesFound.length; i++) {
      var li = document.createElement('li');
      li.textContent = state.notesFound[i];
      elLoreList.appendChild(li);
    }
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (state.phase === 'playing') {
        document.title = 'jangan sembunyi di tempat yang sama...';
        pauseGame(false);
      } else {
        document.title = 'bonekanya masih menunggu...';
      }
    } else {
      document.title = 'PETAK UMPET BONEKA — Ritual 03:00';
      if (state.phase === 'paused' && elModalHelp.hidden) {
        elMetaReturnMsg.textContent =
          'tadi kamu sempat menutup layar. langkah kecilnya berhenti tepat di luar ' +
          ROOMS[state.playerRoom].name.toLowerCase() + '.';
        elOverlayMeta.hidden = false;
      }
    }
  });

  // --------------------------------------------------------------------------
  // UI & CONTROLS MANAGEMENT
  // --------------------------------------------------------------------------
  function rebuildRoomNav() {
    var room = ROOMS[state.playerRoom];
    elRoomNav.innerHTML = '';
    var locked = state.isHiding || state.grabTimer > 0 || state.phase !== 'playing' ||
      (state.doll.inRoom && state.doll.proximity > 0.56);

    for (var i = 0; i < room.doors.length; i++) {
      var d = room.doors[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'door-pill' + (state.saltRooms[d.to] ? ' has-salt-hint' : '');
      btn.disabled = locked;
      btn.dataset.target = d.to;

      var dirSpan = document.createElement('span');
      dirSpan.className = 'door-dir';
      dirSpan.textContent = d.dir;
      var lblText = document.createTextNode(d.label);
      btn.appendChild(dirSpan);
      btn.appendChild(lblText);

      (function (targetId) {
        btn.addEventListener('click', function () {
          moveToRoom(targetId);
        });
      })(d.to);
      elRoomNav.appendChild(btn);
    }
  }

  function updateControlsUI() {
    var room = ROOMS[state.playerRoom];
    elRoom.textContent = room.name;
    elClock.textContent = formatGameClock();
    elSalt.textContent = state.saltCount + '/3';
    elSaltBox.classList.toggle('ready', state.saltCount >= 3);

    var bPct = Math.round(state.breath);
    elBreathPct.textContent = '' + bPct;
    elBreathBar.style.width = bPct + '%';
    elBreathBar.classList.toggle('low', bPct < 30 || state.exhaustedTimer > 0);

    // Anti-camping hiding spot feedback
    if (state.doll.yankState !== 'none') {
      elSpotStatus.textContent = 'terbongkar';
      elSpotStatus.className = 'hud-spot danger';
      elBtnHideSub.textContent = 'dia sudah tahu kamu di sini...';
      elBtnHide.classList.add('camp-danger');
    } else if (state.campRiskRoom === state.playerRoom) {
      elSpotStatus.textContent = room.spot + ' • diingat';
      elSpotStatus.className = 'hud-spot warn';
      elBtnHideSub.textContent = 'peringatan: dia ingat tempat ini. pindah ruang.';
      elBtnHide.classList.add('camp-danger');
    } else if (state.isHiding) {
      elSpotStatus.textContent = room.spot;
      elSpotStatus.className = 'hud-spot';
      elBtnHideSub.textContent = 'lepaskan untuk keluar • jaga sisa napas';
      elBtnHide.classList.remove('camp-danger');
    } else {
      elSpotStatus.textContent = room.spot;
      elSpotStatus.className = 'hud-spot';
      elBtnHideSub.textContent = 'tahan untuk sembunyi di ' + room.spot;
      elBtnHide.classList.remove('camp-danger');
    }

    // Proximity alert
    if (state.doll.inRoom) {
      elAlert.textContent = 'di dalam ruang';
      elAlert.className = 'hud-alert danger';
    } else if (isAdjacent(state.playerRoom, state.doll.room)) {
      elAlert.textContent = 'dekat pintu';
      elAlert.className = 'hud-alert near';
    } else {
      elAlert.textContent = 'sepi';
      elAlert.className = 'hud-alert';
    }

    // Grab Salt button
    var hasSaltHere = !!state.saltRooms[state.playerRoom];
    var canGrab = hasSaltHere && !state.isHiding && state.grabTimer <= 0 && state.phase === 'playing';
    elBtnGrab.disabled = !canGrab;
    elBtnGrabLabel.textContent = hasSaltHere ? 'AMBIL GARAM' : 'TIDAK ADA GARAM';
    elBtnGrabSub.textContent = hasSaltHere ? 'garam kasar di sudut ruang' : 'cari di ruang lain';

    // Splash Salt Water climax button
    var canSplash = state.saltCount >= 3 && state.doll.inRoom && state.phase === 'playing';
    elBtnSplash.disabled = !canSplash;
    elBtnSplash.classList.toggle('armed-wait', state.saltCount >= 3 && !state.doll.inRoom);
    if (canSplash) {
      elBtnSplashLabel.textContent = 'SIRAM AIR GARAM';
      elBtnSplashSub.textContent = 'ucapkan "aku menang!"';
    } else if (state.saltCount >= 3) {
      elBtnSplashLabel.textContent = 'AIR GARAM SIAP';
      elBtnSplashSub.textContent = 'cari atau tunggu bonekanya';
    } else {
      elBtnSplashLabel.textContent = 'AIR GARAM (' + state.saltCount + '/3)';
      elBtnSplashSub.textContent = 'akhiri ritual';
    }

    // Hide button visual state
    elBtnHide.classList.toggle('hiding', state.isHiding);
    elBtnHide.classList.toggle('exhausted', state.exhaustedTimer > 0);
    if (state.exhaustedTimer > 0) {
      elBtnHideLabel.textContent = 'TERENGAH-ENGAH...';
    } else if (state.isHiding) {
      elBtnHideLabel.textContent = 'SEMBUNYI & INTIP';
    } else {
      elBtnHideLabel.textContent = 'SEMBUNYI & TAHAN NAPAS';
    }

    elHideBanner.hidden = !state.isHiding;
    elHideSpotName.textContent = room.spot;

    var locked = state.isHiding || state.grabTimer > 0 || state.phase !== 'playing' ||
      (state.doll.inRoom && state.doll.proximity > 0.56);
    var pills = elRoomNav.querySelectorAll('.door-pill');
    for (var i = 0; i < pills.length; i++) {
      pills[i].disabled = locked;
    }
  }

  // --------------------------------------------------------------------------
  // PLAYER ACTIONS
  // --------------------------------------------------------------------------
  function moveToRoom(targetId) {
    if (state.phase !== 'playing' || state.isHiding || state.grabTimer > 0) return;
    if (!ROOMS[targetId] || !isAdjacent(state.playerRoom, targetId)) return;
    if (state.doll.inRoom && state.doll.proximity > 0.56) {
      showWhisper('terlalu dekat. sembunyi atau siram air garam sekarang.', 'doll', 1.8);
      return;
    }

    var wasStairs = (state.playerRoom === 'loteng' || targetId === 'loteng');
    state.playerRoom = targetId;
    state.roomFade = 1.0;

    if (global.BonekaAudio) {
      global.BonekaAudio.playMoveRoom();
      if (wasStairs) global.BonekaAudio.playStairCreak(0, 0.2, -0.3, 0.44);
    }

    if (state.campRiskRoom && state.campRiskRoom !== targetId) {
      state.campRiskRoom = null;
      state.lastSurvivedSpot = null;
    }

    if (state.doll.room === targetId) {
      enterDollInRoom(true);
    } else {
      if (state.doll.inRoom) {
        state.doll.inRoom = false;
        state.doll.proximity = 0;
        state.doll.yankState = 'none';
      }
      if (state.saltRooms[targetId]) {
        showWhisper('ada bungkusan garam kasar di sudut ' + ROOMS[targetId].name.toLowerCase() + '.', 'salt', 2.4);
      } else if (targetId === 'mandi') {
        showWhisper('bak kamar mandi sudah kosong. cuma sisa beras basah dan benang merah.', '', 2.6);
      }
    }

    rebuildRoomNav();
    updateControlsUI();
  }

  function startGrabSalt() {
    if (state.phase !== 'playing' || state.isHiding || state.grabTimer > 0) return;
    if (!state.saltRooms[state.playerRoom]) return;
    state.grabTimer = state.grabDuration;
    elActionPillLabel.textContent = 'mengambil garam kasar...';
    elActionPillFill.style.width = '0%';
    elActionPill.hidden = false;
    if (global.BonekaAudio) global.BonekaAudio.playSaltGrab();
    updateControlsUI();
  }

  function finishGrabSalt() {
    elActionPill.hidden = true;
    if (!state.saltRooms[state.playerRoom]) return;
    delete state.saltRooms[state.playerRoom];
    state.saltCount++;

    var loreLine = SALT_LORE[state.saltCount - 1];
    if (loreLine && state.notesFound.indexOf(loreLine) === -1) {
      state.notesFound.push(loreLine);
      renderLoreScraps();
    }

    if (global.BonekaAudio) global.BonekaAudio.vibrate([22, 28, 30]);

    if (state.saltCount >= 3) {
      showWhisper('air garam di mulut sudah cukup (3/3). temukan bonekanya dan siram sebelum 04:00.', 'salt', 4.6);
      state.doll.moveTimer = Math.min(state.doll.moveTimer, 1.8);
      if (global.BonekaAudio) {
        var v = getVectorToRoom(state.doll.room);
        global.BonekaAudio.playLullabyChime(v.x3, v.y3, v.z3, true);
      }
    } else {
      showWhisper('garam kasar terkumpul (' + state.saltCount + '/3). suara plastiknya cukup keras.', 'salt', 3.0);
      if (isAdjacent(state.playerRoom, state.doll.room)) {
        state.doll.moveTimer = Math.min(state.doll.moveTimer, 1.5);
      }
    }
    rebuildRoomNav();
    updateControlsUI();
  }

  function setHiding(wantHide) {
    if (state.phase !== 'playing') {
      state.isHiding = false;
      return;
    }
    if (wantHide) {
      if (state.exhaustedTimer > 0 || state.doll.yankState === 'yanked') return;
      // Cancel in-progress salt grab cleanly if player needs to hide immediately
      if (state.grabTimer > 0) {
        state.grabTimer = 0;
        elActionPill.hidden = true;
      }
      if (!state.isHiding) {
        state.isHiding = true;
        if (global.BonekaAudio) global.BonekaAudio.playHideRustle(true);
        if (state.doll.inRoom && state.campRiskRoom === state.playerRoom && state.doll.yankState === 'none') {
          triggerYankTelegraph('aku tahu kamu masih di sini...', 'camp');
        } else if (state.doll.inRoom) {
          showWhisper('tahan napas... langkah kecilnya berhenti tepat di depan celah.', '', 2.8);
        }
        updateControlsUI();
      }
    } else {
      if (state.isHiding) {
        state.isHiding = false;
        if (global.BonekaAudio) global.BonekaAudio.playHideRustle(false);
        updateControlsUI();
      }
    }
  }

  function triggerSaltSplash() {
    if (state.phase !== 'playing') return;
    if (state.saltCount < 3 || !state.doll.inRoom) return;

    state.phase = 'exorcise';
    state.isHiding = false;
    state.exorciseTimer = 1.9;
    state.flashAmt = 0.85;
    state.darkBlind = 0.35;
    state.particles = [];
    for (var i = 0; i < 48; i++) {
      var ang = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
      var spd = 75 + Math.random() * 170;
      state.particles.push({
        x: W * 0.5 + (Math.random() - 0.5) * 32,
        y: H * 0.82,
        vx: Math.cos(ang) * spd * 0.7,
        vy: Math.sin(ang) * spd - 72,
        r: 1.5 + Math.random() * 3.0,
        life: 0.65 + Math.random() * 0.95,
        maxLife: 1.55,
        salt: Math.random() < 0.62
      });
    }

    if (global.BonekaAudio) {
      global.BonekaAudio.playSaltSplash();
      global.BonekaAudio.vibrate([40, 28, 70, 28, 110]);
    }
    shakeScreen(true);
    showWhisper('"aku menang... aku menang... aku menang."', 'salt', 3.0);
    updateControlsUI();
  }

  // --------------------------------------------------------------------------
  // STALKING CRACKED PORCELAIN DOLL AI
  // --------------------------------------------------------------------------
  function pickNextDollRoom() {
    var dRoom = state.doll.room;
    var doors = ROOMS[dRoom].doors;
    var candidates = [];
    for (var i = 0; i < doors.length; i++) {
      candidates.push(doors[i].to);
    }

    var huntBias = 0.42 + state.saltCount * 0.16 + (state.hardMode ? 0.14 : 0);
    if (state.saltCount >= 3) huntBias = 0.88;

    if (candidates.indexOf(state.playerRoom) !== -1 && Math.random() < huntBias) {
      return state.playerRoom;
    }

    if (Math.random() < huntBias) {
      var best = candidates[0];
      var bestDist = 99;
      for (var j = 0; j < candidates.length; j++) {
        var cid = candidates[j];
        var dist = Math.abs(ROOMS[cid].x - ROOMS[state.playerRoom].x) +
                   Math.abs(ROOMS[cid].y - ROOMS[state.playerRoom].y);
        if (dist < bestDist) {
          bestDist = dist;
          best = cid;
        }
      }
      return best;
    }

    var nonPrev = candidates.filter(function (c) { return c !== state.doll.prevRoom; });
    var pool = nonPrev.length ? nonPrev : candidates;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function enterDollInRoom(walkedIntoHer) {
    state.doll.inRoom = true;
    state.doll.proximity = walkedIntoHer ? 0.34 : 0.22;
    state.doll.searchTimer = state.hardMode ? 5.5 : 4.5;
    state.doll.xOffset = (Math.random() - 0.5) * 26;
    state.doll.yankState = 'none';
    state.doll.yankTimer = 0;
    state.doll.stepAudioTimer = 0.6;

    var v = getVectorToRoom(state.doll.prevRoom);
    pulseRadarToward(state.playerRoom, 0.92);
    if (global.BonekaAudio) {
      global.BonekaAudio.playDollSteps(v.x3 * 0.4, 0, -0.35, 6, 0.92, ROOMS[state.playerRoom].isWood);
      global.BonekaAudio.vibrate([26, 36, 26]);
    }

    if (state.isHiding) {
      if (state.campRiskRoom === state.playerRoom) {
        triggerYankTelegraph('aku tahu kamu masih di sini...', 'camp');
      } else {
        var lines = [
          '"satu... dua... ketemu belum ya."',
          '"ssst... napasmu terdengar dari balik celah itu."',
          '"giliran aku mencari..."'
        ];
        showWhisper(lines[Math.floor(Math.random() * lines.length)], 'doll', 2.6);
        if (global.BonekaAudio) {
          global.BonekaAudio.playDollVocal('whisper_close', (Math.random() - 0.5) * 0.6, 0, -0.4, 0.78);
        }
      }
    } else if (state.saltCount >= 3) {
      showWhisper('dia tepat di depanmu. siram air garam sekarang.', 'salt', 2.8);
    } else {
      showWhisper('dia masuk ke ruangan ini. cepat sembunyi.', 'doll', 2.3);
      if (global.BonekaAudio) {
        global.BonekaAudio.playDollVocal('kuntilanak_laugh', 0, 0, -0.45, 0.74);
      }
    }
    updateControlsUI();
  }

  function triggerYankTelegraph(whisperLine, reasonCode) {
    state.doll.yankState = 'telegraph';
    state.doll.yankTimer = state.hardMode ? 0.95 : 1.25;
    state.doll.yankReason = reasonCode;
    showWhisper('"' + whisperLine + '"', 'doll', 2.2);
    if (global.BonekaAudio) {
      global.BonekaAudio.playDollVocal('whisper_close', 0, 0, 0.35, 1.0);
      global.BonekaAudio.vibrate([40, 32, 60]);
    }
    shakeScreen(false);
    updateControlsUI();
  }

  function dollLeaveRoom() {
    var oldRoom = state.doll.room;
    var doors = ROOMS[oldRoom].doors;
    var next = doors[Math.floor(Math.random() * doors.length)].to;

    state.doll.inRoom = false;
    state.doll.proximity = 0;
    state.doll.yankState = 'none';
    state.doll.prevRoom = oldRoom;
    state.doll.room = next;
    state.doll.moveTimer = (state.hardMode ? 3.8 : 5.2) + Math.random() * 2.3;
    state.doll.vacuumDone = false;

    if (state.isHiding) {
      state.evadesCount++;
      state.lastSurvivedSpot = state.playerRoom;
      state.campRiskRoom = state.playerRoom;
      showWhisper('langkahnya menjauh. tapi dia sempat mengintip ' + ROOMS[state.playerRoom].spot + '—pindah ruangan.', '', 3.8);
    }

    var v = getVectorToRoom(next);
    pulseRadarToward(next, 0.55);
    if (global.BonekaAudio) {
      global.BonekaAudio.playDollSteps(v.x3, v.y3, v.z3, 5, 0.62, ROOMS[next].isWood);
      if (oldRoom === 'loteng' || next === 'loteng') {
        global.BonekaAudio.playStairCreak(v.x3, v.y3, v.z3, 0.52);
      }
    }
    updateControlsUI();
  }

  function updateDoll(dt) {
    var d = state.doll;

    if (!d.inRoom) {
      d.lullabyTimer -= dt;
      if (d.lullabyTimer <= 0) {
        d.lullabyTimer = (state.hardMode ? 8 : 11.5) + Math.random() * 6;
        var vl = getVectorToRoom(d.room);
        pulseRadarToward(d.room, vl.dist <= 1 ? 0.72 : 0.38);
        if (global.BonekaAudio) {
          global.BonekaAudio.playLullabyChime(vl.x3, vl.y3, vl.z3, state.saltCount >= 3);
        }
      }

      d.moveTimer -= dt;

      // Vacuum silence + blade scrape telegraph when approaching from adjacent room
      if (d.moveTimer < 1.3 && !d.vacuumDone && isAdjacent(state.playerRoom, d.room)) {
        d.vacuumDone = true;
        var va = getVectorToRoom(d.room);
        pulseRadarToward(d.room, 0.85);
        if (global.BonekaAudio) {
          if (Math.random() < 0.62) global.BonekaAudio.triggerVacuumSilence(1.3);
          if (Math.random() < 0.55) {
            global.BonekaAudio.playBladeScrape(va.x3, va.y3, va.z3, 0.62);
          } else {
            global.BonekaAudio.playDollSteps(va.x3, va.y3, va.z3, 4, 0.78, ROOMS[d.room].isWood);
          }
        }
      }

      if (d.moveTimer <= 0) {
        var next = pickNextDollRoom();
        var prev = d.room;
        d.prevRoom = prev;
        d.room = next;
        d.vacuumDone = false;

        var baseDelay = state.hardMode ? 3.5 : 5.0;
        if (state.saltCount >= 3) baseDelay *= 0.74;
        d.moveTimer = baseDelay + Math.random() * 2.2;

        if (next === state.playerRoom) {
          enterDollInRoom(false);
        } else {
          var vn = getVectorToRoom(next);
          var adj = isAdjacent(state.playerRoom, next);
          pulseRadarToward(next, adj ? 0.78 : 0.34);
          if (global.BonekaAudio) {
            global.BonekaAudio.playDollSteps(vn.x3, vn.y3, vn.z3, adj ? 6 : 4, adj ? 0.82 : 0.4, ROOMS[next].isWood);
            if (prev === 'loteng' || next === 'loteng') {
              global.BonekaAudio.playStairCreak(vn.x3, vn.y3, vn.z3, adj ? 0.68 : 0.34);
            }
            if (adj && Math.random() < 0.45) {
              global.BonekaAudio.playDollVocal(
                Math.random() < 0.5 ? 'whisper_close' : 'kuntilanak_laugh',
                vn.x3, vn.y3, vn.z3, 0.56
              );
            }
          }
          updateControlsUI();
        }
      }
      return;
    }

    // DOLL IS INSIDE PLAYER'S ROOM
    pulseRadarToward(state.playerRoom, 0.52 + d.proximity * 0.48);

    d.stepAudioTimer -= dt;
    if (d.stepAudioTimer <= 0) {
      d.stepAudioTimer = state.isHiding ? 1.45 : 0.65;
      if (global.BonekaAudio) {
        global.BonekaAudio.playDollSteps(
          d.xOffset * 0.02, -0.2, -0.4 + d.proximity * 0.3,
          3, 0.62 + d.proximity * 0.35, ROOMS[state.playerRoom].isWood
        );
      }
    }

    if (d.yankState === 'telegraph') {
      d.proximity = Math.min(0.94, d.proximity + dt * 0.48);
      d.yankTimer -= dt;
      if (d.yankTimer <= 0) {
        d.yankState = 'yanked';
        state.isHiding = false;
        shakeScreen(true);
        if (global.BonekaAudio) global.BonekaAudio.playHideRustle(false);
        var reason = d.yankReason === 'mic'
          ? 'suaramu tertangkap mikrofon dari dalam ' + ROOMS[state.playerRoom].spot + '. tangannya langsung menarik celah pintu.'
          : 'kamu bersembunyi dua kali di ' + ROOMS[state.playerRoom].spot + '. boneka itu ingat tempatmu dan langsung membukanya.';
        triggerCapture(reason, d.yankReason === 'mic'
          ? 'diam total saat bersembunyi bila sensor mikrofon menyala.'
          : 'begitu langkahnya menjauh dari ruangan, segera pindah ke ruang lain sebelum patroli berikutnya.');
      }
      return;
    }

    if (state.isHiding) {
      d.proximity = Math.min(0.72, d.proximity + dt * 0.16);
      d.xOffset = Math.sin(state.t * 1.32) * 36;
      d.searchTimer -= dt;
      if (d.searchTimer <= 0) {
        dollLeaveRoom();
      }
    } else {
      var approachRate = state.hardMode ? 0.46 : 0.33;
      d.proximity += dt * approachRate;
      d.xOffset *= 0.88;
      if (d.proximity >= 1.0) {
        var r = state.exhaustedTimer > 0
          ? 'napasmu habis saat bersembunyi. suara terengahmu langsung memanggilnya ke sudut ' + ROOMS[state.playerRoom].name.toLowerCase() + '.'
          : 'boneka porselen itu berhenti tepat di hadapanmu di tengah gelap ' + ROOMS[state.playerRoom].name.toLowerCase() + '.';
        var tip = state.saltCount >= 3
          ? 'kamu sudah memegang 3/3 garam. langsung tekan siram air garam begitu dia masuk.'
          : 'dengarkan langkah kecil tap-tap-tap dan tepi layar merah, lalu tahan sembunyi sebelum dia dekat.';
        triggerCapture(r, tip);
      }
    }
  }

  // --------------------------------------------------------------------------
  // 0.35s VACUUM DREAD-BEAT -> 3-FRAME LUNGING JUMPSCARE -> GAME OVER
  // --------------------------------------------------------------------------
  function triggerCapture(reason, tip) {
    if (state.scareTriggered) return;
    state.scareTriggered = true;
    state.phase = 'dread';
    state.dreadTimer = 0.35;
    state.scareTimer = 0;
    state.isHiding = false;
    state.hideAnim = 0;
    state.hidePointerId = null;
    state.dragAiming = false;
    state.dragPointerId = null;
    state.grabTimer = 0;
    state.pendingDeathReason = reason;
    state.pendingDeathTip = tip || 'pindah ruangan setiap selesai lolos dari satu patroli.';

    memory.deaths++;
    memory.lastDeathRoom = ROOMS[state.playerRoom].name;
    memory.lastReason = reason;
    saveMemory(memory);

    elHudTop.hidden = true;
    elControls.hidden = true;
    elHideBanner.hidden = true;
    elActionPill.hidden = true;
    elBtnGyroRecenter.hidden = true;
    elModalHelp.hidden = true;
    elOverlayMeta.hidden = true;
    state.radar = { top: 0, bottom: 0, left: 0, right: 0 };
    elRadarTop.style.opacity = '0';
    elRadarBottom.style.opacity = '0';
    elRadarLeft.style.opacity = '0';
    elRadarRight.style.opacity = '0';
    hideWhisper();

    if (global.BonekaAudio) {
      global.BonekaAudio.playDreadBeat();
    }
  }

  function finishGameOver() {
    state.phase = 'gameover';
    if (global.BonekaAudio && global.BonekaAudio.stopAtmosphereForEnd) {
      global.BonekaAudio.stopAtmosphereForEnd(false);
    }
    elGoKicker.textContent = formatGameClock() + ' WIB • ' + ROOMS[state.playerRoom].name;
    elGoReason.textContent = state.pendingDeathReason;
    elGoTip.textContent = state.pendingDeathTip;
    elGoStats.textContent =
      'garam ' + state.saltCount + '/3 • lolos patroli ' + state.evadesCount +
      'x • percobaan ke-' + memory.plays;
    elScreenOver.hidden = false;
  }

  function finishVictory() {
    state.phase = 'victory';
    memory.wins++;
    if (state.hardMode) memory.hardWins++;

    var endingId = 'normal';
    var kicker = formatGameClock() + ' WIB • KUTUKAN PATAH';
    var title = 'AKU MENANG';
    var desc = 'air garam mengenai wajah porselennya. asap tipis naik dari benang merah di perutnya, layar tv ruang tamu padam seketika, dan jangkrik malam kembali berbunyi.';
    var noteHead = 'CATATAN AKHIR • LANTAI RUANG TAMU';
    var noteBody = 'bonekanya sudah tergeletak lemas di lantai basah. tapi sebelum subuh kamu sadar—satu kancing merah di matanya tidak ada di mana-mana.';

    if (state.hardMode) {
      endingId = 'kliwon';
      kicker = formatGameClock() + ' WIB • ENDING III • MALAM KLIWON';
      title = 'LAMPU KEMBALI MENYALA';
      desc = 'di tengah malam jumat kliwon yang pekat, siraman air garammu memutuskan ikatan benang merah sebelum jam 04:00. lampu lorong berkedip lalu menyala redup.';
      noteHead = 'CATATAN AKHIR • BAK KAMAR MANDI';
      noteBody = 'air di bak mandi kembali bening. hanya tersisa segenggam beras dingin dan bau garam di udara subuh.';
    } else if (!state.gaspedOnce && state.evadesCount >= 2 && state.notesFound.length >= 3) {
      endingId = 'clean';
      kicker = formatGameClock() + ' WIB • ENDING II • RITUAL SEMPURNA';
      title = 'BENANG MERAH PUTUS';
      desc = 'kamu menyelesaikan seluruh langkah tanpa sekali pun kehabisan napas. saat kalimat "aku menang" ketiga terucap, retakan di pipi porselennya terbelah habis.';
      noteHead = 'CATATAN AKHIR • HALAMAN BELAKANG';
      noteBody = 'abu boneka dan sisa garamnya sudah dikubur sebelum azan subuh. rumah ini akhirnya benar-benar kosong.';
    }

    if (memory.endings.indexOf(endingId) === -1) {
      memory.endings.push(endingId);
    }
    saveMemory(memory);

    state.hidePointerId = null;
    state.dragAiming = false;
    state.dragPointerId = null;
    if (global.BonekaAudio && global.BonekaAudio.stopAtmosphereForEnd) {
      global.BonekaAudio.stopAtmosphereForEnd(true);
    }

    elHudTop.hidden = true;
    elControls.hidden = true;
    elHideBanner.hidden = true;
    elActionPill.hidden = true;
    elBtnGyroRecenter.hidden = true;
    elModalHelp.hidden = true;
    elOverlayMeta.hidden = true;
    state.radar = { top: 0, bottom: 0, left: 0, right: 0 };
    elRadarTop.style.opacity = '0';
    elRadarBottom.style.opacity = '0';
    elRadarLeft.style.opacity = '0';
    elRadarRight.style.opacity = '0';
    hideWhisper();

    elWinBadge.textContent = kicker;
    elWinTitle.textContent = title;
    elWinDesc.textContent = desc;
    elWinNoteHead.textContent = noteHead;
    elWinNoteBody.textContent = noteBody;
    elWinStats.textContent =
      'selesai ' + formatGameClock() + ' wib • lolos patroli ' + state.evadesCount +
      'x • mode ' + (state.hardMode ? 'malam kliwon' : 'normal');

    elWinEndingsBar.innerHTML = '';
    for (var i = 0; i < ENDINGS_META.length; i++) {
      var em = ENDINGS_META[i];
      var chip = document.createElement('span');
      var got = memory.endings.indexOf(em.id) !== -1;
      chip.className = 'ending-chip' + (got ? ' got' : '');
      chip.textContent = em.label;
      elWinEndingsBar.appendChild(chip);
    }

    elScreenWin.hidden = false;
  }

  // --------------------------------------------------------------------------
  // MAIN UPDATE LOOP (dt <= 0.05 clamped)
  // --------------------------------------------------------------------------
  function update(dt) {
    state.t += dt;
    state.tvFlicker = 0.66 + 0.34 * Math.sin(state.t * 16.5) * Math.cos(state.t * 6.8);

    if (state.flashAmt > 0) state.flashAmt = Math.max(0, state.flashAmt - dt * 2.8);
    if (state.darkBlind > 0) state.darkBlind = Math.max(0, state.darkBlind - dt * 0.42);

    // Decay 4-edge spatial radar
    state.radar.top = Math.max(0, state.radar.top - dt * 0.92);
    state.radar.bottom = Math.max(0, state.radar.bottom - dt * 0.92);
    state.radar.left = Math.max(0, state.radar.left - dt * 0.92);
    state.radar.right = Math.max(0, state.radar.right - dt * 0.92);
    elRadarTop.style.opacity = state.radar.top.toFixed(2);
    elRadarBottom.style.opacity = state.radar.bottom.toFixed(2);
    elRadarLeft.style.opacity = state.radar.left.toFixed(2);
    elRadarRight.style.opacity = state.radar.right.toFixed(2);

    if (state.whisperTimer > 0) {
      state.whisperTimer -= dt;
      if (state.whisperTimer <= 0) hideWhisper();
    }

    // 0.35s Dread-Beat before Jumpscare
    if (state.phase === 'dread') {
      state.dreadTimer -= dt;
      if (state.dreadTimer <= 0) {
        state.phase = 'scare';
        state.scareTimer = state.scareDuration;
        if (global.BonekaAudio) {
          global.BonekaAudio.playScareStinger();
          global.BonekaAudio.vibrate([85, 35, 150, 45, 200]);
        }
        shakeScreen(true);
      }
      return;
    }

    // 3-frame Lunging Jumpscare
    if (state.phase === 'scare') {
      state.scareTimer -= dt;
      if (state.scareTimer <= 0) {
        finishGameOver();
      }
      return;
    }

    // Exorcism climax
    if (state.phase === 'exorcise') {
      state.exorciseTimer -= dt;
      for (var p = 0; p < state.particles.length; p++) {
        var pt = state.particles[p];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 210 * dt;
        pt.life -= dt;
      }
      if (state.exorciseTimer <= 0) {
        finishVictory();
      }
      return;
    }

    if (state.phase !== 'playing') return;

    state.elapsedSec += dt;
    if (state.roomFade > 0) state.roomFade = Math.max(0, state.roomFade - dt * 3.4);

    // Optional Gyro look input
    if (gyro && gyro.isEnabled() && gyro.hasSignal() && !state.dragAiming) {
      state.aimX = clamp(gyro.getNormX() * 0.9, -1, 1);
      state.aimY = clamp(gyro.getNormY() * 0.65, -0.7, 0.7);
    } else if (!state.dragAiming) {
      // Gentle return toward center when idle
      state.aimX *= Math.pow(0.28, dt);
      state.aimY *= Math.pow(0.28, dt);
    }

    // 04:00 WIB time limit
    if (state.elapsedSec >= REAL_SECONDS_FULL_NIGHT) {
      triggerCapture(
        'jarum jam menyentuh 04:00 wib sebelum ritual selesai. suara tawa kecil terdengar dari semua ruangan sekaligus.',
        'kumpulkan 3 garam kasar lalu temui bonekanya sebelum jam 04:00.'
      );
      return;
    }

    // Salt grab progress
    if (state.grabTimer > 0) {
      state.grabTimer -= dt;
      var gp = clamp(1 - state.grabTimer / state.grabDuration, 0, 1);
      elActionPillFill.style.width = Math.round(gp * 100) + '%';
      if (state.grabTimer <= 0) {
        state.grabTimer = 0;
        finishGrabSalt();
      }
    }

    // Smooth hiding cover transition
    var targetHide = state.isHiding ? 1 : 0;
    state.hideAnim += (targetHide - state.hideAnim) * Math.min(1, dt * 11);

    // Breath drain & recovery
    if (state.exhaustedTimer > 0) {
      state.exhaustedTimer -= dt;
      state.breath = Math.min(100, state.breath + dt * 18);
    } else if (state.isHiding) {
      var drain = state.hardMode ? 15.6 : 12.0;
      state.breath = Math.max(0, state.breath - dt * drain);
      if (state.breath <= 0) {
        state.isHiding = false;
        state.exhaustedTimer = 1.85;
        state.gaspedOnce = true;
        if (global.BonekaAudio) global.BonekaAudio.playGasp();
        shakeScreen(false);
        showWhisper('napasmu habis. tarikan napas kerasmu menggema di ruangan gelap.', 'doll', 2.2);
      }
    } else {
      state.breath = Math.min(100, state.breath + dt * 24);
    }

    // Opt-in Microphone check
    if (mic && mic.isEnabled()) {
      var m = mic.sample(dt);
      if (m.level > 0.35 || m.spiked) state.micHotTimer = 0.28;
      if (state.micHotTimer > 0) {
        state.micHotTimer -= dt;
        elMicDot.classList.add('hot');
      } else {
        elMicDot.classList.remove('hot');
      }

      if (m.spiked && state.isHiding) {
        if (state.doll.inRoom && state.doll.yankState === 'none') {
          triggerYankTelegraph('suara apa itu? ketemu.', 'mic');
        } else if (isAdjacent(state.playerRoom, state.doll.room)) {
          state.doll.moveTimer = Math.min(state.doll.moveTimer, 0.45);
          showWhisper('mikrofon menangkap suaramu. langkah kecil di luar langsung berbalik arah.', 'doll', 2.4);
        }
      }
    }

    // Update Doll AI
    updateDoll(dt);

    // Tension calculation (0..1)
    var targetTen = 0.14 + (state.elapsedSec / REAL_SECONDS_FULL_NIGHT) * 0.22;
    if (state.doll.inRoom) {
      targetTen = Math.max(targetTen, 0.72 + state.doll.proximity * 0.28);
    } else if (isAdjacent(state.playerRoom, state.doll.room)) {
      targetTen = Math.max(targetTen, 0.48);
    }
    if (state.campRiskRoom === state.playerRoom) targetTen = Math.min(1, targetTen + 0.12);
    state.tension += (targetTen - state.tension) * Math.min(1, dt * 3.5);

    if (global.BonekaAudio) {
      global.BonekaAudio.setRoomAtmosphere(state.playerRoom, state.tension, state.isHiding);
    }

    // Heartbeat synced with tension
    if (state.tension > 0.36) {
      state.heartbeatTimer -= dt;
      if (state.heartbeatTimer <= 0) {
        state.heartbeatTimer = clamp(1.15 - state.tension * 0.72, 0.38, 1.1);
        if (global.BonekaAudio) global.BonekaAudio.playHeartbeat(state.tension);
      }
    }

    // Distant lightning flash -> dark adaptation recovery
    state.lightningTimer -= dt;
    if (state.lightningTimer <= 0) {
      state.lightningTimer = 19 + Math.random() * 18;
      if (state.playerRoom === 'tamu' || state.playerRoom === 'kamar' || state.playerRoom === 'loteng') {
        state.flashAmt = 0.62;
        state.darkBlind = 0.55;
        if (global.BonekaAudio) global.BonekaAudio.playThunder();
      }
    }

    // Psychological peripheral fake-outs & false acoustic cues
    state.falseCueTimer -= dt;
    if (state.falseCueTimer <= 0 && !state.doll.inRoom) {
      state.falseCueTimer = (state.hardMode ? 11 : 16) + Math.random() * 11;
      if (global.BonekaAudio) {
        var cues = ['handle', 'step_behind', 'creak'];
        global.BonekaAudio.playFalseCue(cues[Math.floor(Math.random() * cues.length)]);
      }
      if (state.tension > 0.25 && !state.isHiding && Math.random() < 0.65) {
        state.fakeSilhouette.active = true;
        state.fakeSilhouette.side = Math.random() < 0.5 ? -1 : 1;
        state.fakeSilhouette.timer = state.fakeSilhouette.duration;
      }
    }

    if (state.fakeSilhouette.active) {
      state.fakeSilhouette.timer -= dt;
      if (state.fakeSilhouette.timer <= 0) state.fakeSilhouette.active = false;
    }

    updateControlsUI();
  }

  // --------------------------------------------------------------------------
  // ARTISANAL PER-PIXEL SCENE RENDERER (240x380 -> HorrorArtisanal.renderNightPass)
  // --------------------------------------------------------------------------
  function drawRoomArchitecture(room, isTitleScene) {
    var t = state.t;

    // 1. Baked procedural wall texture
    var wallTex = room.surface === 'tile' ? textures.tile :
                  room.surface === 'wood' ? textures.wood : textures.plaster;
    if (wallTex) {
      sctx.drawImage(wallTex, 0, 0, W, 252);
    } else {
      sctx.fillStyle = '#282624';
      sctx.fillRect(0, 0, W, 252);
    }

    // Room tint grade
    var tint = room.id === 'tamu' ? 'rgba(26, 44, 68, 0.34)' :
               room.id === 'mandi' ? 'rgba(18, 46, 54, 0.38)' :
               room.id === 'dapur' ? 'rgba(28, 38, 34, 0.34)' :
               room.id === 'kamar' ? 'rgba(42, 24, 30, 0.36)' :
                                     'rgba(34, 24, 16, 0.42)';
    sctx.fillStyle = tint;
    sctx.fillRect(0, 0, W, 252);

    // 2. Perspective floor with baked tile/wood
    var flTex = room.floor === 'wood' ? textures.floorWood : textures.floorTile;
    if (flTex) {
      sctx.drawImage(flTex, 0, 248, W, 132);
    } else {
      sctx.fillStyle = '#1b1a1c';
      sctx.fillRect(0, 248, W, 132);
    }
    var floorShade = sctx.createLinearGradient(0, 248, 0, H);
    floorShade.addColorStop(0, 'rgba(6, 5, 8, 0.68)');
    floorShade.addColorStop(1, 'rgba(18, 16, 20, 0.25)');
    sctx.fillStyle = floorShade;
    sctx.fillRect(0, 248, W, 132);

    // 3. Perspective side walls & ceiling shadow
    sctx.fillStyle = 'rgba(4, 4, 7, 0.56)';
    sctx.beginPath();
    sctx.moveTo(0, 0); sctx.lineTo(34, 34); sctx.lineTo(34, 252); sctx.lineTo(0, H);
    sctx.closePath();
    sctx.fill();

    sctx.beginPath();
    sctx.moveTo(W, 0); sctx.lineTo(W - 34, 34); sctx.lineTo(W - 34, 252); sctx.lineTo(W, H);
    sctx.closePath();
    sctx.fill();

    var ceilG = sctx.createLinearGradient(0, 0, 0, 56);
    ceilG.addColorStop(0, 'rgba(3, 3, 6, 0.82)');
    ceilG.addColorStop(1, 'rgba(3, 3, 6, 0)');
    sctx.fillStyle = ceilG;
    sctx.fillRect(0, 0, W, 56);

    // Baseboard trim
    sctx.fillStyle = 'rgba(20, 16, 14, 0.85)';
    sctx.fillRect(34, 246, W - 68, 7);

    // 4. Room-specific Indonesian environmental props
    if (room.id === 'tamu') {
      // Framed faded family photo on back wall
      sctx.fillStyle = '#1b1512';
      sctx.fillRect(102, 74, 36, 46);
      sctx.fillStyle = '#48423a';
      sctx.fillRect(106, 78, 28, 38);
      // Faint scratched silhouettes inside frame
      sctx.fillStyle = '#1d1b18';
      sctx.fillRect(112, 88, 7, 22);
      sctx.fillRect(122, 91, 6, 19);

      // Dark teak hallway archway right-center
      sctx.fillStyle = '#07070a';
      sctx.fillRect(148, 108, 46, 142);
      sctx.strokeStyle = 'rgba(92, 82, 70, 0.42)';
      sctx.lineWidth = 2;
      sctx.strokeRect(148, 108, 46, 142);

      // Vintage teak buffet & flickering static CRT TV (left-mid) with floor grounding shadow
      sctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      sctx.fillRect(40, 250, 66, 5);
      sctx.fillStyle = '#251a14';
      sctx.fillRect(42, 206, 62, 46);
      sctx.strokeStyle = 'rgba(110, 86, 66, 0.28)';
      sctx.lineWidth = 1;
      sctx.strokeRect(45, 211, 26, 36);
      sctx.strokeRect(75, 211, 26, 36);
      sctx.fillStyle = '#161820';
      sctx.fillRect(46, 162, 54, 44);
      sctx.strokeStyle = 'rgba(130, 155, 180, 0.3)';
      sctx.lineWidth = 1;
      sctx.strokeRect(46, 162, 54, 44);

      // Glowing CRT static snow screen (dims & dies near end of exorcism)
      var tvAlive = !(state.phase === 'exorcise' && state.exorciseTimer < 0.72);
      var tvA = !tvAlive ? 0.08 : (isTitleScene ? (0.72 + state.tvFlicker * 0.24) : (0.58 + state.tvFlicker * 0.34));
      sctx.fillStyle = tvAlive ? ('rgba(136, 204, 248, ' + tvA.toFixed(2) + ')') : 'rgba(18, 22, 28, 0.9)';
      sctx.fillRect(51, 167, 40, 31);
      if (tvAlive) {
        var tvSeed = (t * 24) | 0;
        for (var sy = 0; sy < 30; sy += 2) {
          for (var sx = 0; sx < 38; sx += 3) {
            var nv = HA ? HA.hash2(sx + tvSeed * 7, sy + tvSeed * 13) : Math.random();
            if (nv > 0.62) {
              sctx.fillStyle = 'rgba(232, 248, 255, 0.85)';
              sctx.fillRect(52 + sx, 168 + sy, 2, 1);
            } else if (nv < 0.24) {
              sctx.fillStyle = 'rgba(18, 34, 52, 0.72)';
              sctx.fillRect(52 + sx, 168 + sy, 3, 1);
            }
          }
        }
      }

      // Cold CRT light pool on floor
      if (tvAlive) {
        var tvPool = sctx.createRadialGradient(74, 210, 12, 92, 240, 145);
        tvPool.addColorStop(0, 'rgba(116, 190, 248, ' + (0.34 * state.tvFlicker).toFixed(2) + ')');
        tvPool.addColorStop(1, 'rgba(0, 0, 0, 0)');
        sctx.fillStyle = tvPool;
        sctx.fillRect(0, 80, W, 290);
      }

      // Dark wooden coffee table foreground right (kolong meja)
      sctx.fillStyle = '#201614';
      sctx.fillRect(126, 272, 86, 11);
      sctx.fillRect(132, 283, 7, 38);
      sctx.fillRect(199, 283, 7, 38);

    } else if (room.id === 'kamar') {
      // Tall moonlit window with curtains center-left
      sctx.fillStyle = '#18263a';
      sctx.fillRect(46, 72, 66, 108);
      sctx.strokeStyle = '#121010';
      sctx.lineWidth = 3;
      sctx.strokeRect(46, 72, 66, 108);
      sctx.beginPath();
      sctx.moveTo(79, 72); sctx.lineTo(79, 180);
      sctx.moveTo(46, 126); sctx.lineTo(112, 126);
      sctx.stroke();

      // Swaying faded curtain
      var sway = Math.sin(t * 1.3) * 3;
      sctx.fillStyle = '#361820';
      sctx.beginPath();
      sctx.moveTo(40, 68); sctx.lineTo(66 + sway, 68); sctx.lineTo(60 - sway, 206); sctx.lineTo(38, 206);
      sctx.closePath();
      sctx.fill();

      // Tall wooden Indonesian lemari (wardrobe with louver slats!) right-back
      sctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      sctx.fillRect(131, 246, 72, 6);
      sctx.fillStyle = '#2b1c14';
      sctx.fillRect(134, 86, 66, 162);
      sctx.strokeStyle = 'rgba(120, 92, 68, 0.35)';
      sctx.lineWidth = 1;
      sctx.strokeRect(134, 86, 66, 162);
      // Dark slightly ajar gap between doors
      sctx.fillStyle = '#050406';
      sctx.fillRect(165, 88, 4, 158);
      // Horizontal louver slats on wardrobe doors
      sctx.fillStyle = 'rgba(8, 6, 5, 0.65)';
      for (var sl = 104; sl < 176; sl += 7) {
        sctx.fillRect(140, sl, 22, 2);
        sctx.fillRect(172, sl, 22, 2);
      }

      // Bedframe edge bottom-left + coiled red thread on floor
      sctx.fillStyle = '#241a20';
      sctx.fillRect(34, 242, 86, 44);
      sctx.strokeStyle = 'rgba(176, 36, 44, 0.72)';
      sctx.lineWidth = 1.2;
      sctx.beginPath();
      sctx.moveTo(148, 266);
      sctx.quadraticCurveTo(164, 282, 146, 298);
      sctx.stroke();

    } else if (room.id === 'dapur') {
      // Tiled kitchen counter with lip edge & grounding shadow
      sctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
      sctx.fillRect(34, 250, 172, 6);
      sctx.fillStyle = '#222828';
      sctx.fillRect(36, 208, 168, 44);
      sctx.fillStyle = '#2f3838';
      sctx.fillRect(35, 205, 170, 5);
      sctx.strokeStyle = 'rgba(150, 178, 172, 0.24)';
      sctx.lineWidth = 1;
      sctx.strokeRect(36, 208, 168, 44);
      // Lower cabinet doors beneath counter
      sctx.strokeStyle = 'rgba(10, 14, 15, 0.65)';
      sctx.strokeRect(42, 214, 44, 34);
      sctx.strokeRect(90, 214, 44, 34);

      // Hanging dark kitchen cabinet slightly ajar (wall drop shadow + paneled doors + handles)
      sctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      sctx.fillRect(44, 160, 74, 7);
      sctx.fillStyle = '#241c18';
      sctx.fillRect(42, 92, 74, 68);
      sctx.strokeStyle = 'rgba(116, 94, 78, 0.26)';
      sctx.strokeRect(45, 95, 30, 62);
      sctx.strokeRect(83, 95, 30, 62);
      sctx.fillStyle = '#060507';
      sctx.fillRect(76, 93, 6, 66);
      sctx.fillStyle = '#7c766e';
      sctx.fillRect(70, 134, 2, 10);
      sctx.fillRect(86, 134, 2, 10);

      // Wooden knife block on counter (2 small handles left, 1 ominous empty slot!)
      sctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      sctx.fillRect(92, 204, 24, 3);
      sctx.fillStyle = '#3a2a1f';
      sctx.beginPath();
      sctx.moveTo(96, 205); sctx.lineTo(114, 205); sctx.lineTo(109, 185); sctx.lineTo(93, 187);
      sctx.closePath();
      sctx.fill();
      sctx.strokeStyle = 'rgba(140, 106, 78, 0.35)';
      sctx.stroke();
      // Empty large knife slot (missing blade!) + 2 smaller dark handles
      sctx.fillStyle = '#070506';
      sctx.fillRect(96, 188, 6, 2);
      sctx.fillStyle = '#19181a';
      sctx.fillRect(103, 179, 3, 7);
      sctx.fillRect(107, 181, 3, 5);

      // Hanging kitchen doorway curtain (rod + dark doorway void + draped fabric folds!)
      sctx.fillStyle = '#050507';
      sctx.fillRect(142, 86, 56, 166);
      // Curtain rod
      sctx.fillStyle = '#4e3f32';
      sctx.fillRect(138, 83, 64, 3);
      // Left & right curtain panels with gentle sway + vertical pleated folds
      var cSway = Math.sin(t * 1.15) * 1.5;
      sctx.fillStyle = '#341a20';
      sctx.beginPath();
      sctx.moveTo(142, 86); sctx.lineTo(167, 86); sctx.lineTo(165 + cSway, 250); sctx.lineTo(142, 250);
      sctx.closePath();
      sctx.fill();
      sctx.beginPath();
      sctx.moveTo(175, 86); sctx.lineTo(198, 86); sctx.lineTo(198, 250); sctx.lineTo(176 - cSway, 250);
      sctx.closePath();
      sctx.fill();
      // Fabric pleat shadows & soft highlights
      sctx.fillStyle = 'rgba(12, 4, 7, 0.5)';
      sctx.fillRect(149, 86, 3, 164);
      sctx.fillRect(158, 86, 3, 164);
      sctx.fillRect(182, 86, 3, 164);
      sctx.fillRect(191, 86, 3, 164);
      sctx.fillStyle = 'rgba(110, 56, 68, 0.25)';
      sctx.fillRect(146, 86, 2, 164);
      sctx.fillRect(154, 86, 2, 164);
      sctx.fillRect(179, 86, 2, 164);
      sctx.fillRect(187, 86, 2, 164);

    } else if (room.id === 'mandi') {
      // Cracked wall mirror above bak
      sctx.fillStyle = '#2a3b42';
      sctx.fillRect(66, 78, 46, 62);
      sctx.strokeStyle = '#12181a';
      sctx.lineWidth = 2;
      sctx.strokeRect(66, 78, 46, 62);
      sctx.strokeStyle = 'rgba(10, 14, 16, 0.85)';
      sctx.lineWidth = 1;
      sctx.beginPath();
      sctx.moveTo(74, 82); sctx.lineTo(92, 114); sctx.lineTo(108, 128);
      sctx.stroke();

      // Deep tiled Indonesian bak mandi (ritual tub) with floor grounding shadow
      sctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
      sctx.fillRect(42, 250, 118, 5);
      sctx.fillStyle = '#263c44';
      sctx.fillRect(44, 174, 114, 78);
      sctx.strokeStyle = 'rgba(155, 205, 215, 0.34)';
      sctx.strokeRect(44, 174, 114, 78);
      // Dark water surface inside tub
      sctx.fillStyle = '#091419';
      sctx.fillRect(50, 180, 102, 22);

      // Dripping faucet + expanding water ripple
      sctx.fillStyle = '#6c7a7e';
      sctx.fillRect(88, 154, 12, 5);
      var dropY = 160 + ((t * 58) % 32);
      sctx.fillStyle = 'rgba(170, 225, 238, 0.78)';
      sctx.fillRect(97, dropY | 0, 2, 3);

      var rip = (t * 22) % 24;
      sctx.strokeStyle = 'rgba(150, 215, 228, ' + (0.48 * (1 - rip / 24)).toFixed(2) + ')';
      sctx.lineWidth = 1;
      sctx.beginPath();
      sctx.ellipse(98, 191, rip, rip * 0.32, 0, 0, Math.PI * 2);
      sctx.stroke();

      // Floating wet white rice grains & red ritual thread draped over tub edge
      sctx.fillStyle = 'rgba(232, 230, 218, 0.72)';
      sctx.fillRect(62, 186, 2, 1);
      sctx.fillRect(74, 193, 2, 1);
      sctx.fillRect(118, 188, 2, 1);
      sctx.fillRect(132, 195, 2, 1);
      sctx.strokeStyle = 'rgba(196, 34, 46, 0.88)';
      sctx.lineWidth = 1.4;
      sctx.beginPath();
      sctx.moveTo(138, 180);
      sctx.quadraticCurveTo(148, 206, 141, 240);
      sctx.stroke();

    } else if (room.id === 'loteng') {
      // Slanted dark wooden rafters
      sctx.strokeStyle = '#20150e';
      sctx.lineWidth = 9;
      sctx.beginPath();
      sctx.moveTo(0, 102); sctx.lineTo(W * 0.5, 16); sctx.lineTo(W, 102);
      sctx.stroke();

      // Pale moonlight crack through clay roof tile
      sctx.fillStyle = 'rgba(156, 186, 220, 0.42)';
      sctx.beginPath();
      sctx.moveTo(106, 48); sctx.lineTo(134, 48); sctx.lineTo(140, 78); sctx.lineTo(100, 78);
      sctx.closePath();
      sctx.fill();

      // Stacked cardboard boxes (balik kardus) with floor grounding shadow & tape seams
      sctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
      sctx.fillRect(140, 248, 58, 5);
      sctx.fillStyle = '#33251a';
      sctx.fillRect(142, 194, 54, 56);
      sctx.fillRect(152, 152, 40, 42);
      sctx.fillStyle = 'rgba(182, 154, 116, 0.22)';
      sctx.fillRect(142, 212, 54, 3);
      sctx.fillRect(152, 168, 40, 3);
      sctx.strokeStyle = 'rgba(170, 138, 102, 0.28)';
      sctx.lineWidth = 1;
      sctx.strokeRect(142, 194, 54, 56);
      sctx.strokeRect(152, 152, 40, 42);
    }
  }

  function drawSaltItem(room) {
    if (!state.saltRooms[room.id]) return;
    var sp = room.saltPos;
    var pulse = 0.7 + 0.3 * Math.sin(state.t * 4.0);

    sctx.save();
    var glow = sctx.createRadialGradient(sp.x, sp.y, 2, sp.x, sp.y, 26);
    glow.addColorStop(0, 'rgba(168, 248, 236, ' + (0.62 * pulse).toFixed(2) + ')');
    glow.addColorStop(1, 'rgba(136, 216, 204, 0)');
    sctx.fillStyle = glow;
    sctx.beginPath();
    sctx.arc(sp.x, sp.y, 26, 0, Math.PI * 2);
    sctx.fill();

    // Small ceramic saucer + white coarse salt mound
    sctx.fillStyle = '#38444a';
    sctx.beginPath();
    sctx.ellipse(sp.x, sp.y + 4, 11, 4.5, 0, 0, Math.PI * 2);
    sctx.fill();
    sctx.fillStyle = '#eefdfb';
    sctx.beginPath();
    sctx.moveTo(sp.x - 8, sp.y + 3);
    sctx.quadraticCurveTo(sp.x, sp.y - 8, sp.x + 8, sp.y + 3);
    sctx.closePath();
    sctx.fill();

    // Expanding grab progress ring feedback
    if (state.grabTimer > 0) {
      var gp = clamp(1 - state.grabTimer / state.grabDuration, 0, 1);
      sctx.strokeStyle = 'rgba(190, 255, 245, ' + (0.85 * (1 - gp * 0.4)).toFixed(2) + ')';
      sctx.lineWidth = 1.5;
      sctx.beginPath();
      sctx.arc(sp.x, sp.y, 10 + gp * 16, 0, Math.PI * 2);
      sctx.stroke();
    }
    sctx.restore();
  }

  // Draw the cracked porcelain doll grounded in perspective (6 FPS uncanny stutter!)
  function drawDollEntity(x, y, scale, frameIdx, alpha, holdingBlade) {
    if (!dollSprites.length) return;
    var sp = dollSprites[clamp(frameIdx, 0, dollSprites.length - 1)];
    sctx.save();
    sctx.globalAlpha = clamp(alpha, 0, 1);

    // Cast dark shadow on floor beneath doll
    sctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    sctx.beginPath();
    sctx.ellipse(x, y + 48 * scale, 22 * scale, 7 * scale, 0, 0, Math.PI * 2);
    sctx.fill();

    // Stitched frayed crimson cloth body underneath porcelain head
    sctx.save();
    sctx.translate(x, y);
    sctx.scale(scale, scale);

    var dressG = sctx.createLinearGradient(-16, 4, 16, 52);
    dressG.addColorStop(0, '#681820');
    dressG.addColorStop(0.65, '#34090e');
    dressG.addColorStop(1, '#100305');
    sctx.fillStyle = dressG;
    sctx.beginPath();
    sctx.moveTo(-10, 8);
    sctx.lineTo(10, 8);
    sctx.lineTo(18, 48);
    sctx.lineTo(6, 42);
    sctx.lineTo(0, 50);
    sctx.lineTo(-7, 42);
    sctx.lineTo(-18, 48);
    sctx.closePath();
    sctx.fill();

    // Dark stitched cloth arms
    sctx.strokeStyle = '#4c1016';
    sctx.lineWidth = 6;
    sctx.lineCap = 'round';
    sctx.beginPath();
    sctx.moveTo(-9, 13); sctx.lineTo(-21, 30);
    sctx.moveTo(9, 13); sctx.lineTo(20, 24);
    sctx.stroke();

    // Red thread stitches down torso
    sctx.strokeStyle = '#9c2430';
    sctx.lineWidth = 1.2;
    for (var st = 14; st <= 34; st += 7) {
      sctx.beginPath();
      sctx.moveTo(-3.5, st); sctx.lineTo(3.5, st + 3.5);
      sctx.moveTo(3.5, st); sctx.lineTo(-3.5, st + 3.5);
      sctx.stroke();
    }

    // Cold kitchen blade / scissor glint in right hand
    if (holdingBlade) {
      sctx.fillStyle = '#d4e2ec';
      sctx.beginPath();
      sctx.moveTo(19, 23);
      sctx.lineTo(31, 38);
      sctx.lineTo(25, 40);
      sctx.lineTo(17, 26);
      sctx.closePath();
      sctx.fill();
    }
    sctx.restore();

    // Baked height-field chiaroscuro cracked porcelain doll head!
    var hw = 54 * scale;
    var hh = 68 * scale;
    sctx.drawImage(sp, x - hw * 0.5, y - hh * 0.62, hw, hh);
    sctx.restore();
  }

  // First-person hiding cover POV (wardrobe slats, curtain slit, table edge, etc.)
  function drawHidingCover(room) {
    if (state.hideAnim <= 0.02) return;
    var p = state.hideAnim;
    sctx.save();
    sctx.globalAlpha = p * 0.98;

    if (room.id === 'kamar') {
      // DALAM LEMARI: dark teak horizontal wooden wardrobe louver slats!
      sctx.fillStyle = '#070504';
      var side = 22 * p;
      sctx.fillRect(0, 0, side, H);
      sctx.fillRect(W - side, 0, side, H);
      sctx.fillRect(0, 0, W, 62 * p);
      sctx.fillRect(0, H - 96 * p, W, 96 * p);
      // Horizontal louver slats across view with narrow peeking slits
      for (var y = 78; y < 274; y += 26) {
        var slatH = 15 * p;
        sctx.fillStyle = '#0c0806';
        sctx.fillRect(0, y, W, slatH);
        sctx.fillStyle = 'rgba(72, 52, 38, 0.25)';
        sctx.fillRect(0, y + slatH - 1, W, 1);
      }
    } else if (room.id === 'dapur') {
      // BALIK GORDEN DAPUR: parted heavy vertical curtain folds
      sctx.fillStyle = '#120609';
      var cw = (W * 0.38) * p;
      sctx.beginPath();
      sctx.moveTo(0, 0); sctx.lineTo(cw + 8, 0);
      sctx.quadraticCurveTo(cw - 10, H * 0.5, cw + 6, H);
      sctx.lineTo(0, H); sctx.closePath();
      sctx.fill();

      sctx.beginPath();
      sctx.moveTo(W, 0); sctx.lineTo(W - cw - 8, 0);
      sctx.quadraticCurveTo(W - cw + 10, H * 0.5, W - cw - 6, H);
      sctx.lineTo(W, H); sctx.closePath();
      sctx.fill();
    } else if (room.id === 'mandi') {
      // BALIK PINTU BAK: ajar bathroom door frame left with faint wooden edge + wet tub rim below
      sctx.fillStyle = '#07080a';
      var dw = W * 0.40 * p;
      sctx.fillRect(0, 0, dw, H);
      sctx.fillStyle = 'rgba(84, 96, 102, 0.32)';
      sctx.fillRect(dw - 2, 0, 2, H);
      sctx.fillStyle = '#0c1418';
      sctx.fillRect(0, H - 114 * p, W, 114 * p);
      sctx.fillRect(0, 0, W, 54 * p);
    } else if (room.id === 'loteng') {
      // BALIK KARDUS: stacked cardboard silhouette framing narrow gap
      sctx.fillStyle = '#0d0906';
      sctx.fillRect(0, 0, W * 0.34 * p, H);
      sctx.fillRect(W - W * 0.34 * p, 0, W * 0.34 * p, H);
      sctx.fillRect(0, H - 110 * p, W, 110 * p);
    } else {
      // KOLONG MEJA (Ruang Tamu): table apron & legs framing floor view
      sctx.fillStyle = '#080607';
      sctx.fillRect(0, 0, W, 134 * p);
      sctx.fillRect(0, H - 72 * p, W, 72 * p);
      sctx.fillRect(0, 0, 28 * p, H);
      sctx.fillRect(W - 28 * p, 0, 28 * p, H);
    }
    sctx.restore();
  }

  function render() {
    // 1. 3-Frame Lunging Jumpscare directly on display canvas!
    if (state.phase === 'scare') {
      var prog = 1 - clamp(state.scareTimer / state.scareDuration, 0, 1);
      if (HA && HA.drawLungingScare) {
        HA.drawLungingScare(ctx, W, H, 'boneka', prog);
      } else {
        ctx.fillStyle = '#120304';
        ctx.fillRect(0, 0, W, H);
      }
      return;
    }

    var isTitle = (state.phase === 'start');
    var room = isTitle ? ROOMS.tamu : ROOMS[state.playerRoom];

    // 2. Render full room scene into offscreen sceneCanvas (sctx)
    sctx.clearRect(0, 0, W, H);
    drawRoomArchitecture(room, isTitle);

    // 3. Start veil live doll sitting motionless on the living room floor beside CRT TV!
    if (isTitle) {
      var titleFrame = (Math.sin(state.t * 1.1) > 0.92) ? 1 : 0;
      drawDollEntity(122, 236, 0.88, titleFrame, 0.96, false);
    } else {
      // Coarse salt item pickup
      drawSaltItem(room);

      // Peripheral fake-out doorway flash
      if (state.fakeSilhouette.active && !state.doll.inRoom && !state.isHiding) {
        var fa = clamp(state.fakeSilhouette.timer / state.fakeSilhouette.duration, 0, 1) * 0.45;
        var fx = state.fakeSilhouette.side < 0 ? 46 : W - 46;
        drawDollEntity(fx, 212, 0.68, 1, fa, false);
      }

      // Active Cursed Doll in room (6 FPS uncanny stutter!)
      if (state.doll.inRoom || state.phase === 'exorcise' || state.phase === 'dread') {
        var step6 = Math.floor(state.t * 6);
        var prox = state.phase === 'exorcise' ? 0.72 :
                   state.phase === 'dread' ? 0.96 : state.doll.proximity;
        var dScale = 0.56 + prox * 1.18;
        var jitX = ((step6 * 19) % 5 - 2) * (0.6 + prox * 1.4);
        var jitY = ((step6 * 11) % 3 - 1) * (0.5 + prox);
        var dx = W * 0.5 + (state.phase === 'dread' ? 0 : state.doll.xOffset) + jitX;
        var dy = (state.isHiding ? 206 : 226) - (1 - prox) * 34 + jitY;
        var dFrame = (state.phase === 'dread' || state.doll.yankState !== 'none' || prox > 0.76)
          ? 2
          : (step6 % 3 === 0 ? 1 : 0);
        var dAlpha = state.phase === 'exorcise'
          ? clamp(state.exorciseTimer / 1.5, 0, 1)
          : clamp(0.55 + prox * 0.48, 0, 1);

        drawDollEntity(dx, dy, dScale, dFrame, dAlpha, state.phase !== 'exorcise');
      }

      // Exorcism salt-water splash & steam particles
      if (state.phase === 'exorcise') {
        for (var i = 0; i < state.particles.length; i++) {
          var pt = state.particles[i];
          if (pt.life <= 0) continue;
          var pa = clamp(pt.life / pt.maxLife, 0, 1);
          sctx.fillStyle = pt.salt
            ? 'rgba(230, 255, 252, ' + pa.toFixed(2) + ')'
            : 'rgba(130, 224, 240, ' + (pa * 0.85).toFixed(2) + ')';
          sctx.fillRect(pt.x | 0, pt.y | 0, Math.ceil(pt.r), Math.ceil(pt.r));
        }
      }

      // First-person hiding cover POV
      drawHidingCover(room);

      // Visceral hypoxia pulse when breath is critically low while hiding
      if (state.isHiding && state.breath < 32) {
        var lowB = clamp((32 - state.breath) / 32, 0, 1);
        var bpulse = 0.24 + 0.16 * Math.sin(state.t * 10);
        var hypG = sctx.createRadialGradient(W * 0.5, H * 0.45, 36, W * 0.5, H * 0.45, 165);
        hypG.addColorStop(0, 'rgba(0, 0, 0, 0)');
        hypG.addColorStop(1, 'rgba(120, 8, 16, ' + (lowB * bpulse).toFixed(2) + ')');
        sctx.fillStyle = hypG;
        sctx.fillRect(0, 0, W, H);
      }

      // Unmistakable crimson eye-glint & reaching hands when doll yanks hiding cover
      if (state.doll.yankState === 'telegraph' && state.hideAnim > 0.35) {
        var yankFlash = 0.62 + 0.35 * Math.sin(state.t * 22);
        sctx.fillStyle = 'rgba(235, 34, 48, ' + yankFlash.toFixed(2) + ')';
        sctx.fillRect(W * 0.5 - 12, 166, 4, 3);
        sctx.fillRect(W * 0.5 + 8, 166, 4, 3);
      }
    }

    // 4. Volumetric drifting dust motes
    if (HA && HA.updateAndDrawDust) {
      HA.updateAndDrawDust(
        sctx, dustMotes, 0.016, state.t, W, H,
        room.id === 'tamu' ? 'rgba(182, 214, 242, 0.42)' : 'rgba(205, 198, 184, 0.34)'
      );
    }

    // 5. Room transition blink fade
    if (!isTitle && state.roomFade > 0.02) {
      sctx.fillStyle = 'rgba(2, 2, 4, ' + (state.roomFade * 0.88).toFixed(2) + ')';
      sctx.fillRect(0, 0, W, H);
    }

    // 6. Per-Pixel Night-Camera Pass (Dual-cone light + Bayer 4x4 + RGB Chroma + Dark Adaptation)
    if (HA && HA.renderNightPass) {
      var isTamu = (room.id === 'tamu');
      var beamX = isTitle
        ? 92 + Math.sin(state.t * 0.7) * 6
        : W * 0.5 + state.aimX * 68 + Math.sin(state.t * 1.1) * 4;
      var beamY = isTitle
        ? 202 + Math.cos(state.t * 0.9) * 4
        : H * 0.48 + state.aimY * 48 + Math.cos(state.t * 0.9) * 3;

      var emissive = null;
      if (isTamu && state.hideAnim < 0.65) {
        emissive = [{ x: 50, y: 166, w: 42, h: 33, boost: 0.72 * state.tvFlicker }];
      }

      var dreadDark = (state.phase === 'dread');
      HA.renderNightPass(sctx, ctx, outImg, {
        mode: isTamu ? 'crt' : 'flashlight',
        beamCx: dreadDark ? W * 0.5 : beamX,
        beamCy: dreadDark ? H * 0.44 : beamY,
        beamRadius: dreadDark ? 76 : (state.isHiding ? 116 : (isTamu ? 156 : 138)),
        beamPower: dreadDark ? 0.85 : (isTitle ? (0.95 + state.tvFlicker * 0.35) : (state.isHiding ? 0.92 : 1.16)),
        ambient: dreadDark ? 0.04 : (isTitle ? 0.24 : (isTamu ? 0.20 : 0.14)),
        flash: state.flashAmt,
        darkBlind: state.darkBlind,
        panic: dreadDark ? 0.95 : (isTitle ? 0.16 : state.tension),
        chromaShift: dreadDark ? 2 : (state.doll.inRoom && state.doll.proximity > 0.55 ? 2 : (state.tension > 0.52 ? 1 : 0)),
        scanlines: isTamu || state.doll.inRoom,
        emissiveBoxes: emissive,
        time: state.t
      });
    } else {
      ctx.drawImage(sceneCanvas, 0, 0);
    }
  }

  // --------------------------------------------------------------------------
  // LIFECYCLE: START, PAUSE, RESUME
  // --------------------------------------------------------------------------
  function spawnSaltPackets() {
    var pool = ['dapur', 'kamar', 'mandi', 'loteng'];
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    var map = {};
    map[pool[0]] = true;
    map[pool[1]] = true;
    map[pool[2]] = true;
    return map;
  }

  function startGame() {
    if (global.BonekaAudio) {
      global.BonekaAudio.unlock();
      if (global.BonekaAudio.resetRun) global.BonekaAudio.resetRun();
    }

    memory.plays++;
    saveMemory(memory);

    elShell.classList.remove('shake-mild', 'shake-hard');

    state.phase = 'playing';
    state.elapsedSec = 0;
    state.playerRoom = 'tamu';
    state.roomFade = 1.0;
    state.saltRooms = spawnSaltPackets();
    state.saltCount = 0;
    state.notesFound = [];
    state.grabTimer = 0;
    renderLoreScraps();

    state.aimX = 0;
    state.aimY = 0;
    state.dragAiming = false;
    state.dragPointerId = null;
    state.isHiding = false;
    state.hidePointerId = null;
    state.hideAnim = 0;
    state.breath = 100;
    state.exhaustedTimer = 0;
    state.gaspedOnce = false;
    state.lastSurvivedSpot = null;
    state.campRiskRoom = null;
    state.evadesCount = 0;

    state.doll = {
      room: 'mandi',
      prevRoom: 'mandi',
      moveTimer: state.hardMode ? 3.8 : 5.2,
      inRoom: false,
      proximity: 0,
      searchTimer: 0,
      xOffset: 0,
      yankState: 'none',
      yankTimer: 0,
      yankReason: '',
      stepAudioTimer: 0,
      lullabyTimer: 7.5,
      vacuumDone: false
    };

    state.fakeSilhouette.active = false;
    state.tension = 0.16;
    state.heartbeatTimer = 1.2;
    state.falseCueTimer = 13;
    state.lightningTimer = 16;
    state.flashAmt = 0;
    state.darkBlind = 0;
    state.radar = { top: 0, bottom: 0, left: 0, right: 0 };
    elRadarTop.style.opacity = '0';
    elRadarBottom.style.opacity = '0';
    elRadarLeft.style.opacity = '0';
    elRadarRight.style.opacity = '0';
    state.micHotTimer = 0;
    elMicDot.classList.remove('hot');
    state.dreadTimer = 0;
    state.scareTimer = 0;
    state.exorciseTimer = 0;
    state.scareTriggered = false;
    state.particles = [];

    elScreenStart.hidden = true;
    elScreenOver.hidden = true;
    elScreenWin.hidden = true;
    elModalHelp.hidden = true;
    elOverlayMeta.hidden = true;
    elActionPill.hidden = true;
    elHideBanner.hidden = true;
    elHudTop.hidden = false;
    elControls.hidden = false;
    elMicDot.hidden = !(mic && mic.isEnabled());
    elBtnGyroRecenter.hidden = !(gyro && gyro.isEnabled());

    rebuildRoomNav();
    updateControlsUI();
    showWhisper('tv ruang tamu nyala sendiri. bak kamar mandi sudah kosong—cari 3 garam kasar.', '', 4.2);

    if (global.BonekaAudio) {
      global.BonekaAudio.setRoomAtmosphere('tamu', 0.2, false);
      global.BonekaAudio.playLullabyChime(1.2, 0, 1.0, false);
    }
  }

  function pauseGame(openModal) {
    if (state.phase !== 'playing') return;
    state.phase = 'paused';
    state.isHiding = false;
    state.hidePointerId = null;
    state.dragAiming = false;
    state.dragPointerId = null;
    if (global.BonekaAudio && global.BonekaAudio.setPaused) {
      global.BonekaAudio.setPaused(true);
    }
    if (openModal !== false) {
      elModalHelp.hidden = false;
    }
  }

  function resumeGame() {
    if (state.phase !== 'paused') return;
    elModalHelp.hidden = true;
    elOverlayMeta.hidden = true;
    state.phase = 'playing';
    if (global.BonekaAudio && global.BonekaAudio.setPaused) {
      global.BonekaAudio.setPaused(false);
    }
    updateControlsUI();
  }

  // --------------------------------------------------------------------------
  // INPUT BINDINGS (TOUCH + POINTER CAPTURE + GYRO + KEYBOARD)
  // --------------------------------------------------------------------------
  elBtnStart.addEventListener('click', startGame);
  elBtnRetry.addEventListener('click', startGame);
  elBtnPlayAgain.addEventListener('click', startGame);
  elBtnGrab.addEventListener('click', startGrabSalt);
  elBtnSplash.addEventListener('click', triggerSaltSplash);

  // Subtle canvas drag to aim dim phone flashlight beam
  elCanvas.addEventListener('pointerdown', function (e) {
    if (state.phase !== 'playing') return;
    state.dragAiming = true;
    state.dragPointerId = e.pointerId;
    try { elCanvas.setPointerCapture(e.pointerId); } catch (err) {}
    updateAimFromPointer(e);
  });
  elCanvas.addEventListener('pointermove', function (e) {
    if (!state.dragAiming || e.pointerId !== state.dragPointerId) return;
    updateAimFromPointer(e);
  });
  function releaseCanvasDrag(e) {
    if (state.dragPointerId === e.pointerId) {
      state.dragAiming = false;
      state.dragPointerId = null;
    }
  }
  elCanvas.addEventListener('pointerup', releaseCanvasDrag);
  elCanvas.addEventListener('pointercancel', releaseCanvasDrag);
  elCanvas.addEventListener('lostpointercapture', function () {
    state.dragAiming = false;
    state.dragPointerId = null;
  });

  function updateAimFromPointer(e) {
    var rect = elCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    var ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    state.aimX = clamp(nx, -1, 1);
    state.aimY = clamp(ny, -0.75, 0.75);
  }

  // Hold-to-Hide with setPointerCapture so screen shake NEVER drops the hold!
  elBtnHide.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    state.hidePointerId = e.pointerId;
    try { elBtnHide.setPointerCapture(e.pointerId); } catch (err) {}
    setHiding(true);
  });
  function releaseHide(e) {
    if (state.hidePointerId !== null && e.pointerId !== undefined && e.pointerId !== state.hidePointerId) return;
    state.hidePointerId = null;
    if (state.isHiding) setHiding(false);
  }
  elBtnHide.addEventListener('pointerup', releaseHide);
  elBtnHide.addEventListener('pointercancel', releaseHide);
  elBtnHide.addEventListener('lostpointercapture', function () {
    state.hidePointerId = null;
    if (state.isHiding) setHiding(false);
  });
  elBtnHide.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // Hard Mode (Malam Kliwon) toggle
  elBtnHardMode.addEventListener('click', function () {
    state.hardMode = !state.hardMode;
    elBtnHardMode.classList.toggle('hard-on', state.hardMode);
    elBtnHardMode.setAttribute('aria-pressed', state.hardMode ? 'true' : 'false');
    elHardChipLbl.textContent = state.hardMode ? 'Kliwon: On' : 'Kliwon';
  });

  // Opt-In HorrorMic toggle
  elBtnMicToggle.addEventListener('click', function () {
    if (!mic) return;
    if (mic.isEnabled()) {
      mic.disable();
      elBtnMicToggle.classList.remove('active', 'denied');
      elBtnMicToggle.setAttribute('aria-pressed', 'false');
      elMicChipLbl.textContent = 'Mic';
      elMicDot.hidden = true;
    } else {
      elMicChipLbl.textContent = 'Mic...';
      mic.enable().then(function (res) {
        if (res && res.ok) {
          elBtnMicToggle.classList.add('active');
          elBtnMicToggle.classList.remove('denied');
          elBtnMicToggle.setAttribute('aria-pressed', 'true');
          elMicChipLbl.textContent = 'Mic: On';
        } else {
          elBtnMicToggle.classList.remove('active');
          elBtnMicToggle.classList.add('denied');
          elBtnMicToggle.setAttribute('aria-pressed', 'false');
          elMicChipLbl.textContent = 'Mic: Off';
        }
      });
    }
  });

  // Opt-In HorrorGyro toggle
  elBtnGyroToggle.addEventListener('click', function () {
    if (!gyro) return;
    if (gyro.isEnabled()) {
      gyro.disable();
      elBtnGyroToggle.classList.remove('active', 'denied');
      elBtnGyroToggle.setAttribute('aria-pressed', 'false');
      elGyroChipLbl.textContent = 'Gyro';
      elBtnGyroRecenter.hidden = true;
    } else {
      gyro.enable().then(function (res) {
        if (res && res.ok) {
          elBtnGyroToggle.classList.add('active');
          elBtnGyroToggle.classList.remove('denied');
          elBtnGyroToggle.setAttribute('aria-pressed', 'true');
          elGyroChipLbl.textContent = 'Gyro: On';
        } else {
          elBtnGyroToggle.classList.remove('active');
          elBtnGyroToggle.classList.add('denied');
          elBtnGyroToggle.setAttribute('aria-pressed', 'false');
          elGyroChipLbl.textContent = 'Gyro: Off';
        }
      });
    }
  });

  elBtnGyroRecenter.addEventListener('click', function () {
    if (gyro && gyro.isEnabled()) gyro.recenter();
  });

  // Mute & Ritual Note Pause
  function toggleMute(forceVal) {
    if (!global.BonekaAudio) return;
    var next = typeof forceVal === 'boolean' ? forceVal : !global.BonekaAudio.isMuted();
    global.BonekaAudio.setMuted(next);
    elIcoSoundOn.hidden = next;
    elIcoSoundOff.hidden = !next;
  }

  elBtnMute.addEventListener('click', function () { toggleMute(); });
  elBtnHelp.addEventListener('click', function () {
    if (state.phase === 'playing') pauseGame(true);
    else if (state.phase === 'paused') resumeGame();
  });
  elBtnCloseHelp.addEventListener('click', resumeGame);
  elBtnMetaDismiss.addEventListener('click', resumeGame);

  // Desktop keyboard shortcuts
  global.addEventListener('keydown', function (e) {
    if (e.repeat) return;
    var k = e.key.toLowerCase();
    if (k === 'm') {
      toggleMute();
      return;
    }
    if (k === 'escape' || k === '?') {
      if (state.phase === 'playing') pauseGame(true);
      else if (state.phase === 'paused') resumeGame();
      return;
    }
    if (state.phase !== 'playing') return;

    if (k === ' ' || k === 'shift') {
      e.preventDefault();
      setHiding(true);
    } else if (k === 'e') {
      startGrabSalt();
    } else if (k === 'f') {
      triggerSaltSplash();
    } else if (k === '1' || k === '2' || k === '3') {
      var idx = parseInt(k, 10) - 1;
      var doors = ROOMS[state.playerRoom].doors;
      if (doors[idx]) moveToRoom(doors[idx].to);
    }
  });

  global.addEventListener('keyup', function (e) {
    var k = e.key.toLowerCase();
    if (k === ' ' || k === 'shift') {
      setHiding(false);
    }
  });

  // --------------------------------------------------------------------------
  // SHARED SDK & SHARE INTEGRATION
  // --------------------------------------------------------------------------
  if (global.HorrorShare && global.HorrorShare.attachAuto) {
    global.HorrorShare.attachAuto({
      title: 'PETAK UMPET BONEKA',
      code: 'ARSIP #16',
      ghostKind: 'peeker_face',
      storageKey: STORAGE_KEY
    });
  }

  if (global.WarungIndieSDK && global.WarungIndieSDK.onParentCommand) {
    global.WarungIndieSDK.onParentCommand('mute', function (m) { toggleMute(m); });
    global.WarungIndieSDK.onParentCommand('pause', function (p) {
      if (p) {
        pauseGame(true);
        if (global.BonekaAudio && global.BonekaAudio.setPaused) global.BonekaAudio.setPaused(true);
      } else {
        resumeGame();
        if (global.BonekaAudio && global.BonekaAudio.setPaused) global.BonekaAudio.setPaused(false);
      }
    });
  }

  // --------------------------------------------------------------------------
  // MAIN RAF LOOP
  // --------------------------------------------------------------------------
  updateStartMeta();
  var lastTime = performance.now();

  function frame(now) {
    var dt = Math.min((now - lastTime) * 0.001, 0.05);
    if (dt < 0) dt = 0.016;
    lastTime = now;

    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

})(window);
