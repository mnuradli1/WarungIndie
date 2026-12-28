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
        { to: 'loteng', label: 'LOTENG', dir: 'atas' },
        { to: 'jahit', label: 'R. JAHIT', dir: 'belakang' }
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
        { to: 'dapur', label: 'DAPUR', dir: 'keluar' },
        { to: 'jahit', label: 'R. JAHIT', dir: 'kiri' }
      ]
    },
    jahit: {
      id:'jahit', name:'RUANG JAHIT', spot:'bawah mesin jahit',
      surface:'plaster', floor:'wood', isWood:true, x:-1, y:1,
      doors:[
        {to:'kamar', label:'KAMAR', dir:'depan'},
        {to:'mandi', label:'K. MANDI', dir:'kanan'}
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
    'bungkus 1: aku jahit namaku di punggungnya. pagi tadi, namanya muncul di kulitku.',
    'bungkus 2: tunggu gema reda sebelum pindah. kalau ia mendengar langkahmu, tinggalkan ruangan itu.',
    'bungkus 3: siram sebelum benang merah menegang. entah siapa yang menariknya dari atas plafon.'
  ];

  var ENDINGS_META = [
    { id: 'normal', label: 'I • aku menang' },
    { id: 'clean',  label: 'II • benang putus' },
    { id: 'kliwon', label: 'III • malam kliwon' },
    { id: 'nama', label: 'IV • nama asli' },
    { id: 'layar', label: 'V • siaran terakhir' },
    { id: 'balik', label: 'VI • pola terbalik' }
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
  window.HorrorArtisanal?.fitCamera?.(sctx,ctx,outImg);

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
  var loom = document.getElementById('loom');
  var spools = document.querySelectorAll('#spools button');
  window.Malam?.dialogueWhen?.(()=>state.phase==='playing' && !state.paused &&
    !state.isHiding && !state.bent && !state.tvTrap && !state.grabTimer &&
    !state.doll.inRoom && state.doll.moveTimer>2.6 && state.doll.yankState==='none');
  window.Malam?.incident?.(function(beat){
    if(state.phase!=='playing'||state.doll.inRoom||state.tvTrap||state.isHiding)return;
    if(beat.rare&&state.double){
      state.double.mirror=5;
      showWhisper('Jejak semalam berhenti. Wajah di belakang kepalamu membuka mata.','doll',2.4);
    }
    state.trace={side:beat.side,until:state.t+(beat.rare?3.1:1.6),count:beat.index%5+1};
    if(beat.index===39)showWhisper('ibu menulis namamu di kaca. dari dalam.', 'doll', 2.5);
    if(beat.rare && state.playerRoom!=='jahit')state.doll.moveTimer=Math.min(state.doll.moveTimer,3.6);
  });
  function refreshSpools() {
    spools.forEach(function (button, i) {
      var tight = !!(state.threads & (1 << i));
      button.textContent = tight ? 'TEGANG' : 'longgar';
      button.setAttribute('aria-label', 'Benang ' + (i+1) + (tight ? ' tegang' : ' longgar'));
      button.setAttribute('aria-pressed',String(tight));
    });
  }
  function turnSpool(i) {
    if (state.phase !== 'playing' || state.playerRoom !== 'jahit' || !state.threads ||
        state.isHiding || state.doll.inRoom || state.grabTimer > 0) return;
    state.threads ^= 15 ^ (1 << (state.plus ? 3-i : i));
    state.doll.destination = 'jahit';
    state.doll.moveTimer = Math.min(state.doll.moveTimer, state.hardMode ? 2.4 : 3.5);
    state.doll.vacuumDone = false;
    if (global.BonekaAudio) global.BonekaAudio.playHideRustle(true);
    if (state.threads) {
      showWhisper('pedal bergerak sendiri. dia mendengar mesin ibu.', 'doll', 2);
    } else {
      state.snare = true;
      var hint = state.saltCount >= 3 ? 'Tunggu di sini. Begitu dia masuk, siram!' :
        state.saltCount ? 'Sembunyi dulu. Pasang jerat TV di ruang tamu atau cari '+(3-state.saltCount)+' garam lagi.' :
        'Sembunyi dulu. Cari garam setelah dia pergi.';
      showWhisper('“Ningsih.” Benangnya lepas. '+hint, 'salt', 5);
      renderLoreScraps();
    }
    refreshSpools();
    updateControlsUI();
  }
  spools.forEach(function (button,i) { button.onclick = function () { turnSpool(i); }; });
  // While both hands pull at the cover the doll cannot guard the exit.
  function exitBlocked(){
    return state.doll.inRoom && state.doll.proximity>.56 && state.doll.yankState!=='telegraph';
  }

  function rebuildRoomNav() {
    var room = ROOMS[state.playerRoom];
    elRoomNav.innerHTML = '';
    var locked = !!state.bent || state.isHiding || state.grabTimer > 0 || state.phase !== 'playing' ||
      (exitBlocked());

    for (var i = 0; i < room.doors.length; i++) {
      var d = room.doors[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'door-pill' + (state.saltRooms[d.to] ? ' has-salt-hint' : '');
      btn.disabled = locked;
      btn.dataset.target = d.to;
      btn.dataset.direction = d.dir;

      var dirSpan = document.createElement('span');
      dirSpan.className = 'door-dir';
      dirSpan.textContent = d.dir;
      var lblText = document.createTextNode(d.label);
      btn.appendChild(dirSpan);
      btn.appendChild(lblText);

      (function (targetId) {
        btn.addEventListener('click', function () {
          chooseDoor(targetId);
        });
      })(d.to);
      elRoomNav.appendChild(btn);
    }
  }

  var reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  // Update text and accessibility-relevant properties only when their
  // final values differ. Restored UI and moving timers share this path.
  function hudText(node, value, className) {
    if (node.textContent !== value) node.textContent = value;
    if (className && node.className !== className) node.className = className;
  }

  function hudDisabled(node, value) {
    if (node.disabled !== value) node.disabled = value;
  }

  function airPerSecond(){return state.hardMode?15.6:12}
  // When a search is longer than the remaining breath, let a second
  // thumb release cover and flee in one tap, but only before she blocks it.
  function shortOfAir(){
    var d=state.doll;
    return state.phase==='playing' && state.isHiding && d.inRoom && !state.bent &&
      d.yankState==='none' && state.breath<=d.searchTimer*airPerSecond();
  }
  // The TV line tightens on a committed step. On Easy a full patrol
  // can last 8.6 seconds, longer than a whole lung. Use the same cue
  // for the thread, the whisper and the tactile button label.
  function tvCue(){
    var d=state.doll;
    if(!state.tvTrap||state.playerRoom!=='tamu'||state.phase!=='playing'||d.inRoom||state.bent)return '';
    if(!isAdjacent('tamu',d.room))return 'far';
    if(isBraced('tamu',d.room))return 'brace';
    var direct=d.destination?d.destination==='tamu':d.plan?.to==='tamu';
    var lead=state.nightmare?2.35:state.hardMode?3.2:window.Malam?.easy?5.3:4.35;
    if(!direct||d.moveTimer>lead)return 'wait';
    if(state.exhaustedTimer>0 || state.breath<(d.moveTimer+.22)*airPerSecond())return 'air';
    return state.isHiding?'held':'ready';
  }
  function updateControlsUI() {
    var room = ROOMS[state.playerRoom];
    var sewing = room.id === 'jahit' && !!state.threads && !state.isHiding && !state.doll.inRoom;
    if (loom.hidden !== !sewing) loom.hidden = !sewing;
    elWhisper.classList.toggle('sewing', sewing);
    hudText(elRoom, room.name);
    hudText(elClock, formatGameClock());
    hudText(elSalt, state.saltCount + '/3');
    window.Malam?.gauge?.(elSalt, state.saltCount/3);
    elSaltBox.classList.toggle('ready', state.saltCount >= 3);

    var bPct = Math.round(state.breath);
    hudText(elBreathPct, String(bPct));
    elBreathBar.style.width = bPct + '%';
    elBreathBar.classList.toggle('low', bPct < 30 || state.exhaustedTimer > 0);

    var yanked = state.doll.yankState !== 'none';
    var fleeing = state.doll.yankState === 'telegraph';
    var lowAir=shortOfAir();
    var bolt=lowAir && !exitBlocked() && room.doors.some(function(door){
      return !isBraced(room.id,door.to) || hasThread(room.id,door.to);
    });
    var remembered = state.campRiskRoom === state.playerRoom;
    var hideHint;
    if (yanked) {
      hudText(elSpotStatus, 'terbongkar', 'hud-spot danger');
      hideHint = 'ketuk pintu sekarang!';
    } else if(lowAir){
      hudText(elSpotStatus, 'napas tak cukup', 'hud-spot danger');
      hideHint=state.saltCount>=3?'siram sekarang!':bolt?'ketuk pintu sebelum dia dekat!':'dia menutup jalan keluar';
    } else if (remembered) {
      hudText(elSpotStatus, room.spot + ' • diingat', 'hud-spot warn');
      hideHint = 'peringatan: dia ingat tempat ini. pindah ruang.';
    } else {
      hudText(elSpotStatus, room.spot, 'hud-spot');
      hideHint = state.isHiding ? 'lepaskan untuk keluar • jaga sisa napas' : 'tahan untuk sembunyi di ' + room.spot;
    }
    var tv=tvCue();
    if(tv){
      if(tv==='ready')hideHint='sembunyi sampai benangnya putus';
      else if(tv==='held')hideHint='terus tahan sampai layar pecah';
      else if(tv==='air')hideHint=state.isHiding?'lepas dulu, isi napas':'isi napas dulu';
      else if(tv==='brace')hideHint='pintunya terganjal';
      else hideHint='tunggu benang TV menegang';
      if(tv!==state.tvStage){
        if(tv==='ready'&&state.tvStage!=='held'){
          showWhisper('benangnya tegang. tahan sembunyi sekarang!', 'doll', Math.min(3.3,state.doll.moveTimer+.2));
          if(!state.wireSounded){
            state.wireSounded=true;
            global.BonekaAudio?.playTightLine?.();
          }
        }else if(tv==='brace'){
          showWhisper('gagangnya goyang. ada kayu di balik pintu itu.', 'doll', 2.5);
        }else if(tv==='wait'||tv==='far'){
          showWhisper('di layar, kamu masih berdiri. tunggu benangnya menegang.', 'salt', 3.2);
        }else if(tv==='air'){
          showWhisper('jangan tahan dulu. tarik napas pelan-pelan.', 'salt', 2.2);
        }
      }
    }
    if(!tv||tv==='far'||tv==='brace')state.wireSounded=false;
    state.tvStage=tv;
    elBtnHide.classList.toggle('camp-danger', yanked || remembered);
    hudText(elBtnHideSub, state.bent ? 'jangan keluar sebelum benangnya putus' : hideHint);

    // Select the highest-priority warning before updating the live region.
    if (state.bent) {
      hudText(elAlert, (state.isHiding ? 'tahan ' : 'sembunyi ') + Math.ceil(state.bent.left), 'hud-alert danger');
    } else if (state.doll.inRoom) {
      hudText(elAlert, fleeing ? 'Lari ' + (Math.ceil(state.doll.yankTimer*10)/10).toFixed(1) + ' dtk' :
        lowAir ? (state.saltCount>=3?'siram sekarang':bolt?'lari sekarang':'napas menipis') :
        state.isHiding && state.doll.inspect>.85 ? 'menguping' : 'di dalam ruang', 'hud-alert danger');
    } else if (tv) {
      hudText(elAlert, tv==='ready'?'tahan sekarang':tv==='held'?'terus tahan':tv==='air'?'isi napas':
        tv==='brace'?'terganjal':'tunggu benang', 'hud-alert near');
    } else if (isAdjacent(state.playerRoom, state.doll.room)) {
      hudText(elAlert, state.doll.plan?.to===state.playerRoom ? (isBraced(state.doll.room,state.playerRoom)?'kayu berderak':'gagang berputar') :
        'dekat pintu', 'hud-alert near');
    } else {
      hudText(elAlert, 'sepi', 'hud-alert');
    }

    var hasSaltHere = !!state.saltRooms[state.playerRoom];
    var canRig = !state.threads && room.id==='tamu' && state.saltCount>0 && !state.tvTrap;
    var nearBrace = state.brace && state.brace.includes(state.playerRoom);
    var canGrab = !state.bent && !state.isHiding && state.grabTimer <= 0 && state.phase === 'playing' &&
      (hasSaltHere || (!state.doll.inRoom && (canRig || (state.brace ? nearBrace : state.braces))));
    hudDisabled(elBtnGrab, !canGrab);
    hudText(elBtnGrabLabel, hasSaltHere ? 'AMBIL GARAM' : state.choosing ? 'BATAL' :
      canRig ? 'JERAT TV' : state.brace ? (nearBrace ? 'CABUT GANJAL' : 'TERGANJAL') : state.braces ? 'GANJAL PINTU' : 'HABIS');
    hudText(elBtnGrabSub, hasSaltHere ? 'garam kasar di sudut ruang' : state.choosing ? 'pilih pintu di atas' :
      canRig ? 'pancing lalu sembunyi' : state.brace ? (nearBrace ? (state.doll.destination||state.tvTrap||state.snare?'buka jalan lagi':'decit memancingnya') : 'kembali ke pintunya') : 'sisa '+state.braces+' • blokir pintu');

    var canSplash = state.saltCount >= 3 && state.doll.inRoom && state.phase === 'playing';
    hudDisabled(elBtnSplash, !canSplash);
    elBtnSplash.classList.toggle('armed-wait', state.saltCount >= 3 && !state.doll.inRoom);
    if (canSplash) {
      hudText(elBtnSplashLabel, 'SIRAM AIR GARAM');
      hudText(elBtnSplashSub, 'ucapkan "aku menang!"');
    } else if (state.saltCount >= 3) {
      hudText(elBtnSplashLabel, 'AIR GARAM SIAP');
      hudText(elBtnSplashSub, 'cari atau tunggu bonekanya');
    } else {
      hudText(elBtnSplashLabel, 'AIR GARAM (' + state.saltCount + '/3)');
      hudText(elBtnSplashSub, 'akhiri ritual');
    }

    elBtnHide.classList.toggle('hiding', state.isHiding);
    elBtnHide.classList.toggle('exhausted', state.exhaustedTimer > 0);
    hudText(elBtnHideLabel, state.exhaustedTimer > 0 ? 'TERENGAH-ENGAH...' :
      state.isHiding ? 'SEMBUNYI & INTIP' : 'SEMBUNYI & TAHAN NAPAS');
    if (elHideBanner.hidden !== !state.isHiding) elHideBanner.hidden = !state.isHiding;
    hudText(elHideSpotName, room.spot);

    // During a yank both her hands are busy. A second thumb can choose
    // an escape while the first still holds the hiding control.
    var locked = !!state.bent || (state.isHiding && !fleeing && !bolt) || state.grabTimer > 0 ||
      state.phase !== 'playing' || exitBlocked();
    var pills = elRoomNav.children;
    var echo = state.stepEcho > 0 && !locked;
    for (var i = 0; i < pills.length; i++) {
      var pill = pills[i], to = pill.dataset.target;
      var threaded = hasThread(room.id,to);
      var blocked = !!isBraced(room.id,to);
      hudDisabled(pill, locked || ((fleeing||bolt) && !threaded && blocked));
      pill.classList.toggle('slipknot',threaded);
      pill.classList.toggle('echo', echo);
      var dir = threaded?'selip 1×':blocked?'terganjal':(fleeing||bolt)?'LARI':state.choosing?'ganjal':
        state.trip?.from===room.id && state.trip.to===to ? (state.stepEcho>0?'simpul! '+state.stepEcho.toFixed(1):'lepas simpul') :
        state.doll.plan?.to===room.id && to===state.doll.room?'garukan!':
        echo ? 'gema ' + state.stepEcho.toFixed(1) + 's' : pill.dataset.direction;
      hudText(pill.firstChild, dir);
    }
  }

  // --------------------------------------------------------------------------
  // PLAYER ACTIONS
  // --------------------------------------------------------------------------
  // A slipknot unlocks one crossing for the player only. AI routing
  // and collision continue to treat the very same wedge as solid.
  function hasThread(a,b){
    return !!(state.brace && state.threadedBrace===state.brace && isBraced(a,b));
  }
  function isBraced(a,b) {
    return state.brace && state.brace.includes(a) && state.brace.includes(b);
  }
  function useRoom(){
    if(elBtnGrab.disabled || state.phase!=='playing')return;
    if(state.saltRooms[state.playerRoom]) return startGrabSalt();
    if(!state.threads && state.playerRoom==='tamu' && state.saltCount && !state.tvTrap){
      state.tvTrap=true;
      state.choosing=false;
      state.doll.destination='tamu';
      state.doll.moveTimer=clamp(state.doll.moveTimer,state.hardMode?1.4:2,3.8);
      if(global.BonekaAudio)global.BonekaAudio.playHideRustle(true);
    }else if(state.brace){
      // The hinge squeals here, not wherever the player runs next. Never
      // steal a scripted destination from the TV, sewing machine or trap.
      state.brace=null;state.braces++;
      if(!state.doll.destination && !state.tvTrap && !state.snare && !state.doll.inRoom){
        state.doll.hinge=state.doll.destination=state.playerRoom;
        state.doll.moveTimer=Math.min(3,state.doll.moveTimer);
        state.doll.trail=null;
        state.doll.plan=null;
        state.doll.vacuumDone=false;
        global.BonekaAudio?.playStairCreak?.(0,0,-.3,.6);
        showWhisper('Engselnya menjerit. Dia menuju '+ROOMS[state.playerRoom].name+'. Pindah pelan atau sembunyi!', 'doll',2.6);
      }else showWhisper('Ganjal kembali ke sakumu. Dia masih mengikuti suara tadi.', '', 2);
    }else if(state.braces){
      state.choosing=!state.choosing;
      if(state.choosing)showWhisper('pilih pintu yang mau diganjal. kamu juga harus memutar.', '', 2.6);
    }
    updateControlsUI();
  }
  function chooseDoor(to){
    if(state.bent)return;
    if(state.phase==='playing' && state.isHiding &&
       (state.doll.yankState==='telegraph' || (shortOfAir() && !exitBlocked())) &&
       isAdjacent(state.playerRoom,to) && (!isBraced(state.playerRoom,to)||hasThread(state.playerRoom,to))){
      setHiding(false);
    }
    if(state.phase!=='playing'||state.isHiding||state.grabTimer>0)return;
    if(state.choosing && !state.doll.inRoom && state.braces>0){
      // Reseating the wedge silences this hinge. A pursuer already
      // tracking footsteps can still strike the barricade.
      if(state.doll.hinge===state.playerRoom && state.doll.destination===state.playerRoom){
        state.doll.hinge=state.doll.destination=null;
      }
      state.brace=[state.playerRoom,to];
      window.Malam?.reply?.(3,getVectorToRoom(to).x3/2.4);
      state.braces--;state.choosing=false;
      if(global.Malam?.carry==='benang merah' && global.Malam.useCarry()){
        state.threadedBrace=state.brace;
        showWhisper('Tarik simpul merah. Kamu bisa lewat sekali. Dia tetap terhalang.', 'salt', 3);
        global.BonekaAudio?.playHideRustle?.(true);
      }else showWhisper('kayu menyelip di bawah pintu. dia bisa mencari jalan lain.', 'salt', 2);
      if(global.BonekaAudio)global.BonekaAudio.playMoveRoom();
      updateControlsUI();return;
    }
    if(isBraced(state.playerRoom,to) && !hasThread(state.playerRoom,to)){
      showWhisper('cabut ganjal dulu.', '', 1.5);return;
    }
    if(exitBlocked())return;
    if(state.trip?.from===state.playerRoom && state.trip.to===to){
      if(state.stepEcho>0){
        state.doll.destination=to;
        state.doll.moveTimer=Math.min(state.doll.moveTimer,1.2);
        if(global.BonekaAudio)global.BonekaAudio.playStairCreak(0,0,-.3,.7);
      }else{
        state.disarmed++;
        // Removing the bell leaves her listening for a footstep that never comes.
        if(!state.doll.inRoom && !state.doll.destination){
          state.doll.moveTimer=Math.max(state.doll.moveTimer,3.8);
          state.doll.trail=null;
        }
      }
      var rang=state.stepEcho>0;
      state.trip=null;
      moveToRoom(to);
      if(!state.doll.inRoom)showWhisper(rang?'loncengnya berbunyi. dia tahu kamu ke mana!':'loncengnya lepas. dia berhenti, menunggu bunyinya.',rang?'doll':'salt',2);
      return;
    }
    moveToRoom(to);
  }
  // Store room IDs and game time only. Each completed attempt replaces
  // the drawing under the floorboards, even when the player was caught.
  var footprints=document.getElementById('footprint');
  function markStep(room,hidden) {
    if(!state.steps || state.steps.length>=128)return;
    var prev=state.steps.at(-1);
    if(prev && prev.room===room && prev.hidden===hidden)return;
    state.steps.push({room:room,hidden:hidden,at:Math.round(state.elapsedSec*20)/20});
  }
  function startDouble() {
    var route=Array.isArray(memory.route)?memory.route.slice(0,128):[];
    if(route.some((p,i)=>!p || !Object.hasOwn(ROOMS,p.room) || !Number.isFinite(p.at) ||
        p.at<0 || (i && p.at<route[i-1].at)))route=[];
    state.steps=[{room:'tamu',hidden:false,at:0}];
    state.double=route.length>1?{route:route,index:0,t:0,delay:2.8,used:false,
      room:'tamu',hidden:false,notice:0,mirror:0,repeat:0}:null;
    footprints.hidden=!state.double;
    footprints.classList.remove('changing');
    footprints.disabled=true;
    footprints.textContent='Ada yang mengulang langkahmu semalam…';
  }
  function readDouble(dt) {
    var e=state.double;
    if(!e)return;
    e.t+=dt;e.notice=Math.max(0,e.notice-dt);e.mirror=Math.max(0,e.mirror-dt);
    while(e.index+1<e.route.length && e.route[e.index+1].at+e.delay<=e.t){
      var move=e.route[++e.index];
      e.room=move.room;e.hidden=move.hidden;
      e.notice=2.2;
      if(e.room===state.playerRoom && !state.doll.inRoom && !state.bent && !state.tvTrap){
        if(++e.repeat===2)showWhisper('“Kakak meniruku lagi.” Langkah yang sama membangunkan boneka.','doll',3);
        if(e.repeat>1 && !state.isHiding)state.doll.moveTimer=Math.min(3.1,state.doll.moveTimer);
      }
    }
    var there=e.room!==state.playerRoom;
    // Skip crouch/reveal samples. A lure changes target only on a room change.
    if(e.nextIndex==null||e.nextIndex<=e.index){
      e.nextIndex=e.index+1;
      while(e.route[e.nextIndex]?.room===e.room)e.nextIndex++;
    }
    var next=e.route[e.nextIndex],secs=next?Math.ceil(next.at+e.delay-e.t):0;
    var reason=e.used?'umpan habis':state.doll.inRoom?'boneka di sini':state.isHiding?'sedang sembunyi':
      state.bent||state.grabTimer>0||state.choosing||state.tvTrap||state.snare?'tunggu aman':
      !there?'ambil jalan lain':state.breath<25?'butuh 25 napas':'';
    footprints.disabled=!!reason;
    var label='Jejak • '+ROOMS[e.room].name+(e.hidden?' (sembunyi)':'');
    var msg=' • '+(reason||'pancing −20 napas');
    if(!e.used&&next&&secs<=5)msg+='\n→ '+ROOMS[next.room].name+' dalam '+secs+' dtk';
    if(e.used&&e.target)msg+=' • target '+ROOMS[e.target].name;
    var urgent=!e.used&&next&&secs<=2;
    if(!!urgent!==!!e.urgent){e.urgent=!!urgent;footprints.classList.toggle('changing',e.urgent);}
    if(label+msg!==e.label){e.label=label+msg;footprints.textContent=e.label;}
  }
  footprints.onclick=function(){
    var e=state.double;
    if(!e||e.used||state.phase!=='playing'||state.paused||footprints.disabled||state.playerRoom===e.room)return;
    e.used=true;e.notice=3;e.lured=e.room;e.target=e.room;
    state.breath=Math.max(1,state.breath-20);
    if(state.doll.room===e.room){
      state.doll.destination=null;
      state.doll.moveTimer=Math.max(state.doll.moveTimer,5.4);
    }else{
      state.doll.destination=e.room;
      state.doll.moveTimer=Math.min(state.doll.moveTimer,1.6);
    }
    state.prediction=null;
    showWhisper('Kau berbisik dari '+ROOMS[e.room].name+'. Bibirmu sendiri tidak bergerak.','salt',3);
    readDouble(0);
  };

  function drawDouble(g,e) {
    if(!e || e.room!==state.playerRoom || state.doll.inRoom || state.bent || state.tvTrap)return;
    var t=state.t;
    g.save();
    g.globalAlpha=.24+Math.min(1,e.notice)*.32;
    var x=69+Math.sin(t*2.2)*5;
    g.translate(x,226);
    if(e.hidden)g.scale(1,.6);
    g.strokeStyle='#0b0f15';g.lineCap='round';g.lineWidth=8;
    for(var side=-1;side<=1;side+=2){
      var pace=Math.sin(t*7)*side*Math.min(1,e.notice);
      g.beginPath();g.moveTo(side*5,-31);g.lineTo(side*7+pace*6,-13);g.lineTo(side*7-pace*5,8);g.stroke();
      g.beginPath();g.moveTo(side*10,-64);g.lineTo(side*17-pace*4,-43);g.lineTo(side*(e.hidden?6:14),e.hidden?-78:-31+pace*4);g.stroke();
    }
    g.fillStyle='#10141b';g.beginPath();g.ellipse(0,-48,14,27,.12,0,7);g.fill();
    g.translate(0,-81+Math.sin(t*3)*2);g.rotate(.22*Math.sin(t*2));
    g.beginPath();g.ellipse(0,0,11,15,0,0,7);g.fill();
    g.fillStyle='#efdcbe';g.fillRect(-6,-2,4,1);g.fillRect(3,-2,4,1);
    if(e.mirror>0){g.rotate(Math.PI);drawDollEntity(0,19,.53,1,.92,false);}
    g.restore();
  }

  function moveToRoom(targetId) {
    if (state.phase !== 'playing' || state.isHiding || state.grabTimer > 0) return;
    if (!ROOMS[targetId] || !isAdjacent(state.playerRoom, targetId)) return;
    if (exitBlocked()) {
      showWhisper('terlalu dekat. sembunyi atau siram air garam sekarang.', 'doll', 1.8);
      return;
    }

    var origin=state.playerRoom;
    if(hasThread(origin,targetId)){
      state.threadedBrace=null;
      global.BonekaAudio?.playHideRustle?.(false);
      showWhisper('Simpulnya putus. Ganjalnya jatuh lagi di belakangmu.', 'salt', 2);
    }
    var path=origin+'>'+targetId;
    state.routes[path]=(state.routes[path]||0)+1;
    if(window.Malam?.habit?.('jalan-'+path)>=4 && !state.tvTrap && !state.snare && state.saltCount && !state.doll.inRoom){
      state.prediction=targetId;
    }
    if(state.routes[path]>=2)state.favorite=path;
    var wasStairs = (state.playerRoom === 'loteng' || targetId === 'loteng');
    var rushing = state.stepEcho > 0;
    state.stepEcho = wasStairs ? 2.6 : 1.8;
    state.playerRoom = targetId;
    markStep(targetId,false);
    var hook=ROOMS[targetId].doors.find(function(d){
      var way=targetId+'>'+d.to;
      return state.routes[way]>=2 || (state.plus && memory.favorite===way);
    });
    if(hook && !state.tvTrap && !state.doll.inRoom && !state.trip && state.doll.room!==targetId){
      state.trip={from:targetId,to:hook.to};
    }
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
      if(targetId==='kamar')window.Malam?.reply?.(2,-.28);
      if (state.doll.inRoom) {
        state.doll.inRoom = false;
        state.doll.moveTimer=state.doll.yankState==='telegraph'?2.6:1.85;
        state.doll.vacuumDone=false;
        state.doll.inspect=0;
        state.doll.trail=targetId;
        state.doll.proximity = 0;
        state.doll.yankState = 'none';
      }
      if (rushing && isAdjacent(targetId, state.doll.room)) {
        state.doll.moveTimer = Math.min(state.doll.moveTimer, 1.5);
        state.doll.trail = targetId;
        showWhisper('langkahmu bergema. ia menuju ' + ROOMS[targetId].name.toLowerCase() + '!', 'doll', 1.6);
      } else if(state.trip?.from===targetId){
        showWhisper('tunggu angka di pintu bersimpul habis atau loncengnya bunyi.', 'doll', 3.5);
      } else if (state.saltRooms[targetId]) {
        showWhisper('ada bungkusan garam kasar di sudut ' + ROOMS[targetId].name.toLowerCase() + '.', 'salt', 2.4);
      } else if (targetId === 'jahit') {
        showWhisper(state.threads ? 'jahitan di kain ini persis seperti bekas luka di tanganmu. bunyi mesin memancingnya.' :
          'Ningsih. namamu kembali. selesaikan ritual di sini.', 'salt', 3.4);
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
    if(state.saltCount===1 && state.doll.inRoom)state.visitorPending=true;
    if(state.saltCount===1 && !state.doll.inRoom && state.bent===null){
      state.bent={left:4.6,safe:0};
      global.BonekaAudio?.playStairCreak(-1,2,-1,.9);
    }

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
      state.choosing=false;
      if (state.exhaustedTimer > 0 || state.doll.yankState === 'yanked') return;
      // Cancel in-progress salt grab cleanly if player needs to hide immediately
      if (state.grabTimer > 0) {
        state.grabTimer = 0;
        elActionPill.hidden = true;
      }
      if (!state.isHiding) {
        state.isHiding = true;
        markStep(state.playerRoom,true);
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
        markStep(state.playerRoom,false);
        if (global.BonekaAudio) global.BonekaAudio.playHideRustle(false);
        updateControlsUI();
      }
    }
  }

  function triggerSaltSplash(reflection) {
    if (state.phase !== 'playing') return;
    state.reflected = reflection===true && state.tvTrap && state.playerRoom==='tamu' && state.isHiding;
    if (!state.reflected && (state.saltCount < 3 || !state.doll.inRoom)) return;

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
    showWhisper(state.reflected ? 'benang menegang. ada yang mengetuk dari dalam layar.' : '"aku menang... aku menang... aku menang."', 'salt', 3.0);
    updateControlsUI();
  }

  // --------------------------------------------------------------------------
  // STALKING CRACKED PORCELAIN DOLL AI
  // --------------------------------------------------------------------------
  // Route by actual door connections. The sewing room closes a loop in the
  // floor plan, and the attic stairs bypass the living room entirely.
  function nextDoor(start, target, ignoreBrace) {
    var seen = new Set([start]);
    var queue = [{room:start, first:null}];
    while (queue.length) {
      var item = queue.shift();
      if (item.room === target) return item.first;
      ROOMS[item.room].doors.forEach(function (door) {
        if (seen.has(door.to) || (!ignoreBrace && isBraced(item.room,door.to))) return;
        seen.add(door.to);
        queue.push({room:door.to, first:item.first || door.to});
      });
    }
    return null;
  }
  function pickNextDollRoom() {
    var dRoom = state.doll.room;
    var doors = ROOMS[dRoom].doors;
    var candidates = [];
    for (var i = 0; i < doors.length; i++) {
      candidates.push(doors[i].to);
    }

    if (state.doll.destination || state.brace) {
      var goal=state.doll.destination || state.playerRoom;
      // The first plank buys a detour. On later attempts she tests the
      // blocked door first, especially if she's already following a sound.
      if(isBraced(dRoom,goal) && !state.doll.destination) {
        if(state.nightmare || state.doll.trail===goal || state.doll.learnedBrace) return goal;
        state.doll.learnedBrace=true;
        showWhisper('gagangnya diam. dari pintu lain ada bunyi langkah.', 'doll', 2.6);
      }
      return nextDoor(dRoom,goal) || nextDoor(dRoom,goal,true) || candidates[0];
    }
    if(state.prediction && !state.tvTrap && !state.snare){
      var guessed=state.prediction;
      state.prediction=null;
      if(guessed!==dRoom){
        showWhisper('“Aku hafal bunyi lantai di '+ROOMS[guessed].name+'. Kakak selalu lewat sana.”','doll',2.8);
        return nextDoor(dRoom,guessed)||candidates[0];
      }
    }
    if (candidates.indexOf(state.doll.trail) >= 0) return state.doll.trail;
    var huntBias = 0.39 + state.saltCount * 0.16 + (state.hardMode ? 0.14 : window.Malam?.easy ? -.12 : 0) + (state.nightmare ? .18 : 0)+.12*(window.Malam?.pressure||0);
    if (state.saltCount >= 3) huntBias = 0.88;

    if (candidates.indexOf(state.playerRoom) !== -1 && Math.random() < huntBias) {
      return state.playerRoom;
    }

    if (Math.random() < huntBias) {
      return nextDoor(dRoom,state.playerRoom) || candidates[0];
    }

    var nonPrev = candidates.filter(function (c) { return c !== state.doll.prevRoom; });
    var pool = nonPrev.length ? nonPrev : candidates;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function enterDollInRoom(walkedIntoHer) {
    state.choosing=false;
    state.doll.destination = null;
    state.doll.trail = null;
    state.doll.plan=null;
    state.doll.inRoom = true;
    state.doll.proximity = walkedIntoHer ? 0.34 : 0.22;
    // From a full breath even a hard-mode player who hides on the scrape
    // must have enough air to outlast the entire search.
    state.doll.searchTimer = state.hardMode ? 4.7 : window.Malam?.easy ? 3.8 : 4.5;
    state.doll.searchLength=state.doll.searchTimer;
    state.doll.glance=state.campRiskRoom===state.playerRoom?.84:0;
    state.doll.inspect=0;
    state.doll.sweepSide=state.doll.prevRoom==='kamar'?-1:1;
    state.doll.stride=0;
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
    state.doll.yankTimer = state.hardMode ? 0.95 : window.Malam?.easy ? 2 : 1.25;
    state.doll.yankLength=state.doll.yankTimer;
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
    var open = doors.filter(function (door) {return !isBraced(oldRoom,door.to);});
    // A single-exit attic cannot trap the pursuer inside a blocked doorway.
    if(!open.length){state.brace=null;open=doors;state.broken=oldRoom}
    var next = open[Math.floor(Math.random() * open.length)].to;

    state.doll.inRoom = false;
    state.doll.proximity = 0;
    state.doll.yankState = 'none';
    state.doll.prevRoom = oldRoom;
    state.doll.room = next;
    state.doll.moveTimer = (state.hardMode ? 3.8 : window.Malam?.easy ? 7 : 5.2) + Math.random() * 2.3;
    state.doll.vacuumDone = false;

    if (state.isHiding) {
      state.evadesCount++;
      window.Malam?.reply?.(1,getVectorToRoom(next).x3/2.4);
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

  // A scrape belongs to a specific doorway. Quiet movement can evade her
  // committed step, while new sound or a barrier can still divert her.
  function plannedStep(d){
    var plan=d.plan;
    if(!plan || plan.from!==d.room || plan.sound!==d.destination ||
       plan.trail!==d.trail || plan.brace!==state.brace || plan.trap!==state.tvTrap){
      plan=d.plan={from:d.room,to:pickNextDollRoom(),sound:d.destination,
        trail:d.trail,brace:state.brace,trap:state.tvTrap};
      d.vacuumDone=false;
    }
    return plan.to;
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
      if (d.moveTimer < 1.3 && plannedStep(d)===state.playerRoom && !d.vacuumDone) {
        d.vacuumDone = true;
        updateControlsUI();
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
        var next = plannedStep(d);
        d.plan=null;
        d.vacuumDone=false;
        if(isBraced(d.room,next)){
          state.broken=next;
          state.brace=null;
          d.moveTimer=state.nightmare?1.5:3.4;
          showWhisper('kayu patah. lari sekarang.', 'doll', 2);
          if(global.BonekaAudio)global.BonekaAudio.playStairCreak(0,0,-.3,.6);
          return;
        }
        d.trail = null;
        var prev = d.room;
        d.prevRoom = prev;
        d.room = next;
        if (next === d.destination) {
          d.hinge=null;
          if(state.double?.lured===next && next!==state.playerRoom){
            showWhisper('“Ketemu!” Ia memeluk bajumu yang kosong di '+ROOMS[next].name+'.','salt',2.5);
            state.double.lured=null;
          }
          d.destination = null;
        }
        d.vacuumDone = false;

        var baseDelay = state.nightmare ? 2.7 : state.hardMode ? 3.5 : window.Malam?.easy ? 6.4 : 5.0;
        if (state.saltCount >= 3) baseDelay *= 0.74;
        if(state.lining?.safe && state.isHiding && !state.tvTrap)baseDelay*=.7;
        d.moveTimer = baseDelay + Math.random() * 2.2;

        if (next === state.playerRoom) {
          if(next==='tamu' && state.tvTrap && state.isHiding){
            triggerSaltSplash(true);return;
          }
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
    d.glance=Math.max(0,(d.glance||0)-dt);
    pulseRadarToward(state.playerRoom, 0.52 + d.proximity * 0.48);

    if(!state.isHiding)d.inspect=0;
    if((!d.inspect||d.inspect<.85)&&d.yankState==='none'){
      d.stepAudioTimer -= dt;
      d.stride=(d.stride||0)+dt*Math.PI*2/(state.isHiding?1.45:.65);
    }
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
      // Check one corner, listen at the cover, then look away before leaving.
      var progress=clamp(1-d.searchTimer/(d.searchLength||4.5),0,1);
      var listen=clamp(Math.min((progress-.16)*4,(.82-progress)*5),0,1);
      d.inspect=listen;
      var side=d.sweepSide||1;
      var aim=side*(progress<.5?32:-34)*(1-listen);
      d.xOffset+=(aim-d.xOffset)*Math.min(1,dt*6);
      d.searchTimer -= dt;
      if (d.searchTimer <= 0) {
        dollLeaveRoom();
      }
    } else {
      var approachRate = state.nightmare ? 0.54 : state.hardMode ? 0.46 : window.Malam?.easy ? .27 : 0.33;
      d.proximity += dt * approachRate;
      d.xOffset *= 0.88;
      if (d.proximity >= 1.0) {
        if (state.snare) {
          state.snare = false;
          dollLeaveRoom();
          showWhisper('benang tersangkut di kaki boneka. ia jatuh. tak ada benang lagi.', 'salt', 3.4);
          return;
        }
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
    window.Malam?.end();
    if (state.scareTriggered) return;
    state.scareTriggered = true;
    state.scareStyle=state.isHiding||state.doll.yankState!=='none'?'hiding':'drop';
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

    memory.route=state.steps;
    memory.deaths++;
    if (state.doll.yankState === 'yanked') window.WarungIndieSDK?.achieve?.('pu-found');
    memory.lastDeathRoom = ROOMS[state.playerRoom].name;
    memory.lastReason = reason;
    if(state.favorite)memory.favorite=state.favorite;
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
    if(state.lining)elGoReason.textContent+=state.lining.safe
      ? ' Ningsih menghitung sampai sepuluh. Waktu matanya terbuka, bajumu sudah pas di badan boneka.'
      : ' Dari balik kampuh, Ningsih berbisik, “Geser sedikit, Kak. Di sini muat berdua.”';
    elGoTip.textContent = state.pendingDeathTip;
    elGoStats.textContent =
      'garam ' + state.saltCount + '/3 • lolos patroli ' + state.evadesCount +
      'x • percobaan ke-' + memory.plays;
    elScreenOver.hidden = false;
  }

  function finishVictory() {
    if(state.favorite)memory.favorite=state.favorite;
    window.Malam?.end();
    state.phase = 'victory';
    memory.route=state.steps;
    memory.wins++;
    if (!state.reflected && state.saltCount >= 3) window.WarungIndieSDK?.achieve?.('pu-salt-win');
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

    if (!state.threads && state.playerRoom === 'jahit') {
      endingId = 'nama';
      kicker = formatGameClock() + ' WIB • ENDING IV';
      title = 'NAMAKU NINGSIH';
      desc = 'air garam melunturkan tinta di pola baju. di baliknya ada akta kelahiranmu. tanggalnya sama dengan tanggal ibu selesai menjahit boneka itu.';
      noteHead = 'KARCIS JAHIT • SATU PASANG';
      noteBody = 'ibu memanggil dari ambang kamar. untuk pertama kalinya kamu yang menjawab. dari bawah mesin, suaramu yang lain memohon agar ibu tidak mematikan lampu.';
    }
    if(state.reflected){
      endingId='layar';
      kicker=formatGameClock()+' WIB • ENDING V';
      title='SIARAN TERAKHIR';
      desc='boneka memeluk bayanganmu. benang yang kamu lumuri garam menariknya masuk ke layar. hitungannya berhenti di angka sembilan.';
      noteHead='PAGI • REKAMAN POS RONDA';
      noteBody='Pak RT membawa kaset. di ruang tamu kosong, seorang anak mengetuk kaca dari dalam TV. ia memakai baju tidurmu dan memanggil Ibu.';
    }
    var reversed = state.plus && state.disarmed && !state.threads;
    if(reversed && state.reflected){
      // The TV took her. Preserve the actual finale and credit both discoveries.
      if (!memory.endings.includes('balik')) memory.endings.push('balik');
      noteBody+=' Di balik pola jahit Ibu ada peta rumah. Semua jalur benangnya berakhir di layar.';
    } else if(reversed){
      endingId='balik';kicker=formatGameClock()+' WIB • ENDING VI';
      title='POLA TERBALIK';
      desc='di balik pola jahit ibu ada peta rumah. setiap kali kamu kembali ke pintu yang sama, satu tusukan jarum menembus kertas.';
      noteHead='SELEMBAR KERTAS KARBON';
      noteBody='kamu balik kertasnya. di sisi ini, garis merah membawa boneka itu pulang ke pangkuan ibu. kali ini kamu memilih jalan lain.';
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
    elWinNoteBody.textContent = noteBody+(state.double?.used?' Keesokan hari rekaman ibu memperlihatkanmu berjalan ke dua kamar sekaligus.':'');
    if(state.lining)elWinNoteBody.textContent+=state.lining.safe?
      (state.lining.rips?' Ningsih membawamu ke jalan raya. Di punggung bajunya ada '+state.lining.rips+' sobekan. Dari tiap sobekan, satu mata mengintip.':' Ningsih menggandengmu menyeberang. “Kak, aku boleh buka mata sekarang?” Dari rumah, Ibu masih menghitung.'):
      ' Benang di tanganmu putus. Dari lapisan dalam lemari, Ningsih terus memanggil kakaknya.';
    elWinStats.textContent =
      'selesai ' + formatGameClock() + ' wib • lolos patroli ' + state.evadesCount +
      'x • ' + (state.plus?'NG+ • ':'') + (state.nightmare?'mimpi buruk':window.Malam?.easy ? 'mudah' : state.hardMode ? 'malam kliwon' : 'normal');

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
    readDouble(dt);
    if(state.visitorPending && state.bent===null && !state.doll.inRoom && !state.isHiding && !state.grabTimer){
      state.visitorPending=false;
      state.bent={left:4.6,safe:0};
      global.BonekaAudio?.playStairCreak(-1,2,-1,.9);
    }
    state.stepEcho = Math.max(0, state.stepEcho - dt);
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
      var drain = airPerSecond();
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
          state.doll.destination=state.playerRoom;
          state.doll.moveTimer = Math.min(state.doll.moveTimer, 0.45);
          showWhisper('mikrofon menangkap suaramu. langkah kecil di luar langsung berbalik arah.', 'doll', 2.4);
        }
      }
    }

    // The doll waits for the taller visitor to finish looking under the furniture.
    if(state.bent){
      var visitor=state.bent;
      var old=visitor.left;
      visitor.left-=dt;
      if(old>4 && visitor.left<=4){
        showWhisper('“Kak, sembunyi sama aku. Ibu cuma punya kain buat satu anak.”','doll',3.9);
        global.BonekaAudio?.playCeiling?.();
      }
      visitor.safe=state.isHiding?visitor.safe+dt:0;
      if(visitor.left<=0){
        state.bent=false;
        if(window.Malam?.cut){
          enterLining(visitor.safe>=.65);
          return;
        }
        state.lining={safe:visitor.safe>=.65,rips:visitor.safe>=.65?0:1};
        window.Malam?.fate?.(state.lining.safe);
        if(visitor.safe>=.65){
          state.doll.moveTimer+=3;
          state.breath=100;
          showWhisper('“Dia pergi. Sekarang giliran aku yang cari.” Benang di lehermu mengendur.','salt',3);
        }else{
          state.doll.destination=state.playerRoom;
          state.doll.moveTimer=Math.min(state.doll.moveTimer,1.8);
          showWhisper('Benang di langit-langit menunjuk ke arahmu. Pindah atau sembunyi!','doll',2);
          global.BonekaAudio?.playGasp();
        }
      }
    }else updateDoll(dt);

    // Tension calculation (0..1)
    var targetTen = 0.14 + (state.elapsedSec / REAL_SECONDS_FULL_NIGHT) * 0.22;
    if (state.doll.inRoom) {
      targetTen = Math.max(targetTen, 0.72 + state.doll.proximity * 0.28);
    } else if (isAdjacent(state.playerRoom, state.doll.room)) {
      targetTen = Math.max(targetTen, 0.48);
    }
    if (state.campRiskRoom === state.playerRoom) targetTen = Math.min(1, targetTen + 0.12);
    if(state.bent)targetTen=.95;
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
  var watermarks = {};
  function distressedWalls(id) {
    if (watermarks[id]) return watermarks[id];
    var c=document.createElement('canvas'); c.width=W;c.height=250;
    var g=c.getContext('2d'), seed=id.charCodeAt(0)*31+id.charCodeAt(1);
    function random(){ seed=seed*16807%2147483647; return seed/2147483647; }
    // Moisture follows the ceiling seam. Clusters have a dark core and flaked edges.
    for(var blot=0;blot<34;blot++){
      var x=random()*W, y=blot%3 ? 40+random()*30 : 231+random()*18;
      for(var speck=0;speck<90;speck++){
        var radius=random()*28;
        g.fillStyle=radius<17?'rgba(12,13,12,.19)':'rgba(172,157,138,.13)';
        g.fillRect(x+Math.cos(speck)*radius,y+Math.sin(speck)*radius*.66,1+random()*4,1+random()*3);
      }
      g.fillStyle='rgba(19,16,12,.25)';
      g.fillRect(x,y,random()*2+1,random()*54);
    }
    for(var crack=0;crack<8;crack++){
      var u=10+random()*220,v=46+random()*29;
      g.beginPath();g.moveTo(u,v);
      for(var branch=0;branch<13;branch++){
        u+=random()*12-6;v+=random()*6;
        g.lineTo(u,v);
        if(random()<.25){g.lineTo(u+random()*16,v+random()*12);g.moveTo(u,v);}
      }
      g.strokeStyle='rgba(8,6,9,.57)';g.lineWidth=.7;g.stroke();
    }
    return watermarks[id]=c;
  }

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

    sctx.drawImage(distressedWalls(room.id),0,0);
    // Sagging electrical lead nailed across the plaster.
    sctx.strokeStyle='#0e1014';sctx.lineWidth=1.5;
    sctx.beginPath();sctx.moveTo(0,44); sctx.quadraticCurveTo(64,88,130,61);
    sctx.quadraticCurveTo(169,76,240,39);sctx.stroke();
    sctx.fillStyle='#272628';sctx.fillRect(124,55,13,11);
    sctx.fillStyle='#777471';sctx.fillRect(127,58,3,2);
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
      // A face is missing from the picture after the first packet is opened.
      sctx.fillStyle='#afa083';sctx.fillRect(107,79,26,35);
      for(var relative=0;relative<3;relative++){
        var fx=112+relative*8, fy=relative===1?95:88;
        sctx.fillStyle='#20191a';sctx.beginPath();
        sctx.ellipse(fx,fy+13,6,9,0,0,6.29);sctx.fill();
        if(relative===1 && !isTitleScene && state.saltCount)continue;
        sctx.beginPath();sctx.ellipse(fx,fy,3.5,5,0,0,6.29);sctx.fill();
        sctx.fillStyle='#7a6853';sctx.fillRect(fx-2,fy-1,4,3);
      }
      sctx.strokeStyle='#daccaf';sctx.lineWidth=.6;
      sctx.beginPath();sctx.moveTo(110,80);sctx.lineTo(116,94);sctx.lineTo(114,99);
      sctx.lineTo(123,112);sctx.stroke();

      // Dark teak hallway archway right-center
      sctx.fillStyle = '#07070a';
      sctx.fillRect(148, 108, 46, 142);
      sctx.strokeStyle = 'rgba(92, 82, 70, 0.42)';
      sctx.lineWidth = 2;
      sctx.strokeRect(148, 108, 46, 142);

      // A second doorway and a strip of light from the kitchen beyond it.
      var corridor=sctx.createLinearGradient(148,0,194,0);
      corridor.addColorStop(0,'#08090d');corridor.addColorStop(.6,'#293b46');corridor.addColorStop(1,'#11131a');
      sctx.fillStyle=corridor;sctx.fillRect(149,109,44,139);
      sctx.fillStyle='#08080c';sctx.fillRect(163,146,22,83);
      sctx.fillStyle='#696451';sctx.fillRect(181,149,2,80);
      sctx.fillStyle='#8e8d78';sctx.fillRect(163,228,20,1);
      sctx.fillStyle='rgba(125,153,167,.30)';
      sctx.beginPath();sctx.moveTo(163,229);sctx.lineTo(184,229);sctx.lineTo(194,273);
      sctx.lineTo(104,273);sctx.fill();
      if(state.tvTrap && !state.doll.inRoom && isAdjacent('tamu',state.doll.room) && !isBraced('tamu',state.doll.room)){
        // She moves only when the thread ticks. The doorway clips the body,
        // so the player sees the head first, then a hand reaching for the wire.
        var approach=reducedMotion.matches ? .72 : 1-Math.min(1,Math.floor(state.doll.moveTimer*3)/16);
        sctx.save();sctx.beginPath();sctx.rect(149,110,44,138);sctx.clip();
        drawDollEntity(193-approach*21,203-approach*13,.48+approach*.45,approach>.7?2:1,.94,true);
        sctx.restore();
      }else if(!state.doll.inRoom && (state.stepEcho>0 || Math.sin(t*.7)>.66)) {
        var lean=state.stepEcho>0?1:(Math.sin(t*.7)-.66)/.34;
        sctx.fillStyle='#040507'; sctx.beginPath();
        sctx.ellipse(186-lean*9,170,6,9,.47,0,6.29);sctx.fill();
        sctx.beginPath();sctx.moveTo(187-lean*10,176);sctx.lineTo(193,170);
        sctx.lineTo(193,231);sctx.lineTo(182,231);sctx.fill();
      }
      // A stopped pendulum case restarts only when the doll has reached this room.
      sctx.save();sctx.translate(67,93);
      var oak=sctx.createLinearGradient(-15,0,15,0);
      oak.addColorStop(0,'#1d1716');oak.addColorStop(.58,'#44352d');oak.addColorStop(1,'#211b1c');
      sctx.fillStyle=oak;sctx.fillRect(-13,-8,26,44);
      sctx.fillRect(-16,-10,32,4);sctx.fillRect(-15,34,30,4);
      sctx.fillStyle='#100f15';sctx.fillRect(-8,11,16,21);
      sctx.save();
      sctx.rotate(state.doll.inRoom?.18*Math.sin(t*5):-.14);
      sctx.fillStyle='#8d7958';sctx.fillRect(-.7,9,1.4,18);
      sctx.beginPath();sctx.arc(0,26,4,0,6.29);sctx.fill();sctx.restore();
      sctx.fillStyle='#b6aa8e';sctx.beginPath();sctx.arc(0,2,10,0,6.29);sctx.fill();
      sctx.fillStyle='#231d19';
      for(var hour=0;hour<12;hour++)sctx.fillRect(Math.cos(hour*.524)*8-.5,1.5+Math.sin(hour*.524)*8,1,1);
      sctx.fillRect(0,2,5,1);sctx.fillRect(0,-5,1,8);
      sctx.restore();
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

      // Rabbit ears, control dials, and a cable running under the open door.
      sctx.strokeStyle='#15161a';sctx.lineWidth=1.5;
      sctx.beginPath();sctx.moveTo(51,132);sctx.lineTo(71,162);sctx.lineTo(84,121);
      sctx.moveTo(97,197);sctx.bezierCurveTo(132,212,83,274,166,252);sctx.stroke();
      sctx.fillStyle='#828481';sctx.fillRect(93,169,4,4);sctx.fillRect(93,178,4,4);
      sctx.fillStyle='#b32724';sctx.fillRect(94,196,2,1);
      if (tvAlive && (state.doll.inRoom || isAdjacent(room.id,state.doll.room))) {
        sctx.fillStyle='rgba(5,16,25,.76)';
        sctx.beginPath();sctx.ellipse(72,182,6,9,.23,0,6.29);sctx.fill();
        sctx.fillRect(63,190,17,8);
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

      var spill=sctx.createLinearGradient(74,90,130,237);
      spill.addColorStop(0,'rgba(128,175,218,.58)');spill.addColorStop(1,'rgba(62,94,122,0)');
      sctx.fillStyle=spill;sctx.beginPath();sctx.moveTo(66,73);sctx.lineTo(111,73);
      sctx.lineTo(181,242);sctx.lineTo(57,252);sctx.fill();
      sctx.fillStyle='#a08c72';sctx.fillRect(159,181,3,8);sctx.fillRect(171,181,3,8);
      sctx.fillStyle='#b8a390';
      for(var finger=0;finger<4;finger++) sctx.fillRect(166,151+finger*4,5+Math.sin(t*1.8)*2,2);
      // Ningsih measured herself on the strip between the window and
      // the cupboard. Something much taller borrows her name when nearby.
      sctx.save();
      sctx.translate(119,234);
      sctx.fillStyle='#3d3029';sctx.fillRect(-2,-147,13,152);
      sctx.fillStyle='#b19a77';sctx.fillRect(-1,-147,9,150);
      sctx.fillStyle='#504233';
      for(var tick=0;tick<30;tick++)sctx.fillRect(-1,-tick*5,tick%5?3:7,1);
      sctx.font='italic 8px serif';sctx.textAlign='right';
      for(var year=0;year<3;year++){
        var mark=-65-year*16;
        sctx.fillStyle='#dfcead';sctx.fillText('N.  '+(6+year)+' th',-7,mark+2);
        sctx.fillStyle='#6e2625';sctx.fillRect(-6,mark,15,1.5);
      }
      if(!isTitleScene && (state.doll.inRoom || isAdjacent(room.id,state.doll.room))){
        sctx.fillStyle='#eb806a';sctx.fillText('Ningsih',-6,-134);
        sctx.fillRect(-6,-136,16,1);
        for(var stain=0;stain<3;stain++)sctx.fillRect(stain*3,-136,1,6+stain*4);
      }
      sctx.restore();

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
      sctx.strokeStyle='rgba(18,31,37,.55)';sctx.lineWidth=1;sctx.beginPath();
      for(var tile=0;tile<10;tile++){
        sctx.moveTo(34+tile*19,85);sctx.lineTo(34+tile*19,206);
        sctx.moveTo(34,90+tile*13);sctx.lineTo(206,90+tile*13);
      }
      sctx.stroke();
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
      sctx.fillStyle='#171f22';sctx.fillRect(49,72,6,97);sctx.fillRect(49,72,38,5);
      sctx.fillStyle='#474947';sctx.fillRect(76,76,17,4);
      sctx.fillStyle='rgba(156,182,188,.64)';sctx.fillRect(83,80+(t*47)%82,1.5,4);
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

    } else if (room.id === 'jahit') {
      drawSewingRoom(sctx,t);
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

      var shaft=sctx.createLinearGradient(130,57,96,264);
      shaft.addColorStop(0,'rgba(155,186,214,.42)');shaft.addColorStop(1,'rgba(93,117,159,0)');
      sctx.fillStyle=shaft;sctx.beginPath();sctx.moveTo(108,54);sctx.lineTo(134,54);
      sctx.lineTo(114,255);sctx.lineTo(30,255);sctx.fill();
      for(var mote=0;mote<32;mote++)sctx.fillRect(75+(mote*47)%46,83+(mote*19+t*3)%135,1,1);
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

  function drawSewingRoom(g,t) {
    g.save();
    function box(x,y,w,h,col) { g.fillStyle=col; g.fillRect(x,y,w,h); }
    function thread(x,y,u,v,col,width,sag) {
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+u)/2,(y+v)/2+sag,u,v);
      g.strokeStyle=col;g.lineWidth=width;g.stroke();
    }
    // Treadle table, rusted flywheel and the pattern for a child's dress.
    var light=g.createRadialGradient(79,109,4,79,109,105);
    light.addColorStop(0,'#ffe4ac');light.addColorStop(1,'#fe9b4000');
    box(0,0,240,230,light);
    box(78,32,2,62,'#201813');box(68,94,22,8,'#453122');box(75,102,8,8,'#fff3c0');
    box(147,81,46,60,'#b39872');
    g.fillStyle='#5a3b36';g.beginPath();g.moveTo(162,91);g.lineTo(150,100);g.lineTo(155,108);
    g.lineTo(161,104);g.lineTo(155,127);g.lineTo(184,127);g.lineTo(178,104);
    g.lineTo(183,108);g.lineTo(189,100);g.lineTo(178,91);g.closePath();g.fill();
    box(35,189,170,10,'#402717');box(35,189,170,2,'#bf8657');
    box(51,199,9,69,'#15120e');box(181,199,9,69,'#15120e');
    box(94,248,53,8,'#242222');
    thread(120,252,170,165,'#151211',2,0);
    box(79,145,76,14,'#141317');box(130,154,23,32,'#171416');box(70,183,95,6,'#141314');
    box(79,148,65,1,'#bd9560');box(78,148,12,20,'#282223');
    box(82,167,2,16,'#ded1ad');box(72,181,37,3,'#a48667');
    var spin=state.doll.destination ? t*4 : 0;
    g.beginPath();g.arc(165,162,20,0,Math.PI*2);g.lineWidth=5;g.strokeStyle='#271e1b';g.stroke();
    for(var i=0;i<7;i++){
      var ang=spin+i*2*Math.PI/7;
      thread(165,162,165+19*Math.cos(ang),162+19*Math.sin(ang),'#352c26',2,0);
    }
    for(var n=0;n<4;n++){
      var u=92+n*14, tight=state.threads & (1<<n);
      box(u-1,129,10,16,'#3e2b1b');box(u,131,8,11,tight?'#bd2b2e':'#c7ba9a');
      box(u+2,131,2,11,'#ffdfac66');
      thread(u+4,133,83,179,tight?'#9e060f':'#eee0beaa',.85,tight?0:48+5*Math.sin(t+n));
    }
    if (!state.threads) {g.font='bold 8px monospace';g.fillStyle='#f8d1a9';g.fillText('NINGSIH',98,177);}
    g.restore();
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

    // Broken cobalt glaze on the rim. Loose salt tumbles off the lip as
    // the player scoops it; the original progress ring stays unobstructed.
    sctx.lineWidth=1.5;sctx.strokeStyle='#b9d2ca';
    sctx.beginPath();sctx.ellipse(sp.x,sp.y+3,11,4,0,.1,3.1);sctx.stroke();
    sctx.strokeStyle='#4d8ba0';sctx.lineWidth=1;
    sctx.beginPath();sctx.ellipse(sp.x,sp.y+3,10,3,0,.4,2.8);sctx.stroke();
    var scoop=state.grabTimer>0?1-state.grabTimer/state.grabDuration:0;
    for(var grain=0;grain<19;grain++){
      var gx=(grain*7%15)-7;
      var gy=Math.abs(gx)*.48+(grain*11%6)-3;
      if(grain%4===0){
        gx=(grain%8?1:-1)*(9+grain%5+scoop*4);
        gy=6+grain%3+scoop*5;
      }
      sctx.fillStyle=grain%3===0?'#8eb7bd':grain%3===1?'#ffffff':'#c3dde0';
      sctx.fillRect(sp.x+gx,sp.y+gy,1+(grain%2),1.2);
    }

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
  // Share wrist positions with the puppet strings, including the wind-up
  // when the doll stops listening and takes hold of the hiding cover.
  function dollWrist(side,threat,rock,jerk){
    var pull=threat && state.doll.yankState==='telegraph'
      ? clamp(1-state.doll.yankTimer/(state.doll.yankLength||1.25),0,1):0;
    var grip=side===-1?pull*pull*(3-2*pull):0;
    // The listening hand comes up to her mouth. Pin the marionette
    // string to that same moving wrist, including the handoff to a grab.
    var listen=side===-1 && threat && state.doll.inRoom && state.doll.yankState==='none' &&
      !reducedMotion.matches && !global.NightOptions?.still?state.doll.inspect||0:0;
    var hush=listen*listen*(3-2*listen);
    var x=22+threat*8-grip*18,y=34+2*Math.sin(jerk*4)+side*rock*3-threat*(side===1?38:21)-grip*17;
    return {x:x+(6-x)*hush+Math.sin(hush*Math.PI)*4,
      y:y+(2-y)*hush,grip:grip,hush:hush};
  }
  function drawDollEntity(x, y, scale, frameIdx, alpha, holdingBlade, walk) {
    if (!dollSprites.length) return;
    var sp = dollSprites[clamp(frameIdx, 0, dollSprites.length - 1)];
    sctx.save();
    sctx.globalAlpha = clamp(alpha, 0, 1);

    // Cast dark shadow on floor beneath doll
    sctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    sctx.beginPath();
    var weight=Math.sin(walk||0),rock=walk?Math.cos(walk):0;
    var crouch=walk?2*(1-Math.abs(weight)):0;
    sctx.ellipse(x-weight*scale*3, y + (55-crouch) * scale, 21 * scale, 5 * scale, 0, 0, Math.PI * 2);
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

    // A ragged hem, faded printed fabric and two legs of knotted cotton.
    for(var hem=-1;hem<=1;hem+=2) {
      sctx.fillStyle='#442029';
      var stride=rock*hem;
      var lift=Math.max(0,-weight*hem)*6;
      var ankle=hem*8-weight*3,sole=54+stride*3-lift-crouch;
      sctx.save();sctx.translate(ankle,sole);
      sctx.lineCap='round';sctx.strokeStyle='#76514b';sctx.lineWidth=5;
      sctx.beginPath();sctx.moveTo(hem*7-ankle,38-sole);
      sctx.lineTo(hem*lift*.4,-8+stride);sctx.lineTo(0,-3);sctx.stroke();
      sctx.fillStyle='#c0997a';sctx.beginPath();sctx.arc(hem*lift*.4,-8+stride,2,0,6.29);sctx.fill();
      sctx.rotate(hem*lift*.065);sctx.fillStyle='#151016';
      sctx.beginPath();sctx.ellipse(0,-1,5+stride,3+stride,0,0,6.29);sctx.fill();
      sctx.fillStyle='#915a52';sctx.fillRect(-3,-2,6,1);
      sctx.restore();
      sctx.strokeStyle='#a56254';sctx.lineWidth=.65;
      sctx.beginPath();sctx.moveTo(hem*4,14);sctx.lineTo(hem*10,43);sctx.stroke();
      for(var spot=0;spot<12;spot++) {
        sctx.fillStyle=spot%3?'#231018':'#8e5142';
        sctx.fillRect(hem*(5+spot%6),21+(spot*7)%21,1,2);
      }
    }

    // Two hinged shoulders and elbows driven by separate puppet strings.
    var jerk = Math.floor(state.t*6)/6;
    var threat = holdingBlade ? clamp(state.doll.proximity,0,1) : 0;
    for(var side=-1;side<=1;side+=2){
      sctx.save();sctx.scale(side,1);
      var shoulder = 13;
      var elbowX=19+3*Math.sin(jerk*3+side);
      var elbowY=24-6*threat+side*rock*3;
      var joint=dollWrist(side,threat,rock,jerk);
      var wristX=joint.x,wristY=joint.y;
      elbowY-=joint.grip*8+joint.hush*9;
      elbowX+=joint.hush*3;
      sctx.lineCap='round';
      sctx.beginPath();sctx.moveTo(8,shoulder);sctx.lineTo(elbowX,elbowY);sctx.lineTo(wristX,wristY);
      sctx.lineWidth=6.5;sctx.strokeStyle='#26080f';sctx.stroke();
      sctx.lineWidth=4;sctx.strokeStyle='#6b2025';sctx.stroke();
      sctx.lineWidth=1;sctx.strokeStyle='#a04d43';sctx.stroke();
      sctx.fillStyle='#beb097';sctx.beginPath();sctx.arc(elbowX,elbowY,2.4,0,6.29);sctx.fill();
      sctx.fillStyle='#342323';sctx.fillRect(elbowX-1,elbowY-1,1.8,1.8);
      sctx.translate(wristX,wristY);
      sctx.rotate(-threat*1.48+.15*Math.sin(jerk*3)-joint.grip*1.4-joint.hush*1.1);
      if(side===1 && holdingBlade){
        var edge=sctx.createLinearGradient(-1,0,9,0);
        edge.addColorStop(0,'#303f52');edge.addColorStop(.46,'#c8c7b3');edge.addColorStop(1,'#37414c');
        sctx.fillStyle=edge;
        sctx.beginPath();sctx.moveTo(1,2);sctx.lineTo(16,17);
        sctx.quadraticCurveTo(7,16,-3,5);sctx.fill();
        sctx.strokeStyle='#e7ecf4';sctx.lineWidth=.7;
        sctx.beginPath();sctx.moveTo(-3,5);sctx.quadraticCurveTo(7,16,16,17);sctx.stroke();
        sctx.fillStyle='#522726';sctx.fillRect(0,4,3,2);
      }
      sctx.fillStyle='#9a8875';sctx.beginPath();sctx.arc(0,1,3.2,0,6.29);sctx.fill();
      for(var claw=0;claw<4;claw++){
        sctx.fillStyle=claw%2?'#706258':'#c0af97';
        sctx.fillRect(claw*1.55-3,2,1.35,side===1 && holdingBlade?2:4+claw%2);
      }
      sctx.restore();
    }

    // Red thread stitches down torso
    sctx.strokeStyle = '#9c2430';
    sctx.lineWidth = 1.2;
    for (var st = 14; st <= 34; st += 7) {
      sctx.beginPath();
      sctx.moveTo(-3.5, st); sctx.lineTo(3.5, st + 3.5);
      sctx.moveTo(3.5, st); sctx.lineTo(-3.5, st + 3.5);
      sctx.stroke();
    }

    sctx.restore();

    // Baked height-field chiaroscuro cracked porcelain doll head!
    var hw = 54 * scale;
    var hh = 68 * scale;
    sctx.translate(x,y+scale*9);
    var cock = Math.sin(jerk*1.32)*.08-weight*.071;
    if (threat>.46 || frameIdx===2) cock += .35;
    if(holdingBlade && !reducedMotion.matches && !global.NightOptions?.still){
      cock-=(state.doll.inspect||0)*.64;
      if(state.doll.inRoom && state.doll.glance>0){
        var recall=Math.sin(Math.PI*state.doll.glance/.84);
        var bearing=state.playerRoom==='mandi'||state.playerRoom==='loteng'?-1:1;
        cock+=bearing*recall*.38;
        sctx.translate(bearing*recall*scale*5,recall*scale*(state.playerRoom==='tamu'?7:2));
      }
    }
    sctx.rotate(cock);
    // Tangled fibres hang from the hairline even while the neck is still.
    for(var fibre=0;fibre<12;fibre++) {
      var dir=fibre%2?1:-1;
      sctx.beginPath();sctx.moveTo(dir*10*scale,-29*scale);
      sctx.quadraticCurveTo(dir*29*scale,-18*scale,
        (dir*(16+fibre%5)+Math.sin(jerk*2+fibre)*4)*scale,(10+fibre%5*3)*scale);
      sctx.strokeStyle=fibre%4?'#110f14':'#482727';sctx.lineWidth=scale*.82;sctx.stroke();
    }
    sctx.drawImage(sp, -hw*.5, -hh*.62-scale*9, hw,hh);
    // Hair-thin cracks trace the porcelain temple to the neck.
    sctx.lineWidth=.6*scale;sctx.strokeStyle='rgba(37,15,16,.7)';
    sctx.beginPath();sctx.moveTo(-9*scale,-33*scale);sctx.lineTo(-6*scale,-28*scale);
    sctx.lineTo(-9*scale,-21*scale);sctx.lineTo(-5*scale,-14*scale);sctx.stroke();
    // The index passes in front of the porcelain chin.
    if(holdingBlade){
      var hand=dollWrist(-1,threat,rock,jerk);
      if(hand.hush>.02){
        sctx.rotate(-cock);sctx.scale(scale,scale);sctx.translate(-hand.x,hand.y-9);
        // Continue the sleeve across the lower jaw, joining the elbow
        // drawn behind the head to the raised hand.
        var hingeX=19+3*Math.sin(jerk*3-1)+hand.hush*3;
        var hingeY=24-6*threat-rock*3-hand.hush*9;
        sctx.beginPath();sctx.moveTo(hand.x-hingeX,hingeY-hand.y);sctx.lineTo(0,0);
        sctx.lineWidth=6;sctx.strokeStyle='#210c11';sctx.stroke();
        sctx.lineWidth=4;sctx.strokeStyle='#77262b';sctx.stroke();
        sctx.lineWidth=1;sctx.strokeStyle='#ae624c';sctx.stroke();
        sctx.fillStyle='#b28c71';sctx.beginPath();sctx.ellipse(0,0,4.5,4.2,0,0,6.29);sctx.fill();
        sctx.lineCap='round';sctx.beginPath();sctx.moveTo(1,-1);
        sctx.lineTo(2,-6*hand.hush);sctx.lineTo(3,-13*hand.hush);
        sctx.strokeStyle='#301c21';sctx.lineWidth=4.4;sctx.stroke();
        sctx.strokeStyle='#d3b89b';sctx.lineWidth=2.7;sctx.stroke();
        sctx.fillStyle='#532927';sctx.fillRect(2,-13*hand.hush,2,2);
        for(var bent=0;bent<3;bent++)sctx.fillRect(-4+bent*1.7,-2,1,3);
      }
    }
    sctx.restore();
  }

  // First-person hiding cover POV (wardrobe slats, curtain slit, table edge, etc.)
  function enterLining(held){
    state.phase='lining';state.hidePointerId=null;state.isHiding=false;state.hideAnim=0;
    state.dragAiming=false;state.dragPointerId=null;
    global.ronggaLemari(held,function(result){
      state.lining=result;state.phase='playing';
      window.Malam.fate(result.safe);
      state.breath=Math.max(54,100-8*result.rips);
      state.doll.moveTimer=Math.max(2.8,state.doll.moveTimer)+(held?2:0);
      if(result.safe){
        state.braces++;state.doll.trail=state.playerRoom;
        showWhisper('“Ini kayu buat ganjal pintu, Kak.” Benang itu mengencang kalau kamu sembunyi.','salt',3.8);
      }else{
        state.broken=state.playerRoom;state.doll.moveTimer+=2;
        showWhisper('Lemari pecah dari dalam. Ada bekas kuku di sisi yang tadi kamu jahit.','doll',3.6);
        global.BonekaAudio?.playCeiling?.();
      }
      lastTime=performance.now();rebuildRoomNav();updateControlsUI();
    });
  }
  function drawVisitor(g,v){
    var p=clamp((4.6-v.left)/4.6,0,1);
    var fold=reducedMotion.matches?.65:Math.sin(Math.PI*p*.77);
    var x=119+fold*24,y=32+fold*99;
    g.save();
    g.globalAlpha=Math.min(1,p*5,v.left*3);
    g.lineCap='round';
    function joint(ax,ay,bx,by,w){
      g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);
      g.strokeStyle='#09070a';g.lineWidth=w;g.stroke();
      g.strokeStyle='#746458';g.lineWidth=w*.23;g.stroke();
    }
    for(var sign of [-1,1]){
      var elbow=120+sign*(95-18*fold), wrist=120+sign*(68-30*fold);
      joint(120+sign*21,-6,elbow,53+fold*18,17);
      joint(elbow,53+fold*18,wrist,y+69,10);
      for(var f=0;f<5;f++){
        var knuckle=wrist+sign*(f*5-9),end=y+87+9*Math.sin(f*.75);
        joint(wrist,y+69,knuckle,end,3.3);
        joint(knuckle,end,knuckle-sign*fold*9,end+14,2);
      }
      g.strokeStyle='#b04c3a';g.lineWidth=.8;
      g.beginPath();g.moveTo(wrist,y+67);g.quadraticCurveTo(wrist,222,75,240);g.stroke();
    }
    joint(118,-16,x,y,31);
    g.save();g.translate(x,y);g.rotate(Math.PI+.5*fold);
    if(HA?.bakePortrait)g.drawImage(HA.bakePortrait('corpse',p>.6?2:0,{w:96,h:124}),-39,-48,78,98);
    g.restore();
    for(var k=0;k<18;k++){
      g.strokeStyle=k%4?'#080708':'#53463d';g.lineWidth=k%4?2:.7;
      var sx=x+(k%2?1:-1)*(20+k*.8);
      g.beginPath();g.moveTo(sx,y);g.quadraticCurveTo(sx+7,y+42,sx-8*fold,y+60+k*2);g.stroke();
    }
    drawDollEntity(75,238,.7,1,1,false);
    g.restore();
  }

  // Fibres anchored at the hiding edge tremble when the doll listens,
  // then pull taut around her wrist as she tears the cover open.
  function drawCoverSeams(g,room,p){
    var d=state.doll, quiet=reducedMotion.matches||global.NightOptions?.still;
    var yank=d.yankState==='telegraph'?clamp(1-d.yankTimer/(d.yankLength||1.25),0,1):0;
    var listen=d.inRoom?(d.inspect||0):0;
    if(quiet && yank)yank=.75;
    g.save();
    var vertical=['dapur','loteng','mandi'].includes(room.id);
    if(vertical){
      g.translate((room.id==='dapur'?91:room.id==='loteng'?82:96)*p,156);g.rotate(-Math.PI/2);
    }else g.translate(111,room.id==='kamar'?171:134*p);
    var cloth=room.id==='dapur';
    if(p>.85){
      g.globalAlpha*=Math.min(1,(p-.85)*7);
      var lining=g.createLinearGradient(0,-14,0,0);
      lining.addColorStop(0,cloth?'#2f1014':'#18100a');lining.addColorStop(.78,cloth?'#63202b':'#402b1d');
      lining.addColorStop(1,'#100b0a');
      g.fillStyle=lining;g.fillRect(-108,-14,216,14);
      for(var i=0;i<19;i++){
        var start=-107+i*11,depth=3+i%8;
        g.strokeStyle=cloth?'#995345':i%3?'#6c4b324d':'#120a06';
        g.lineWidth=cloth?1.2:.8;g.beginPath();g.moveTo(start,-depth);
        g.quadraticCurveTo(start+8,-depth-3,start+(cloth?4:17),cloth?-2:-depth+1);g.stroke();
      }
      if(!cloth){
        for(var side=-1;side<=1;side+=2){
          g.fillStyle='#110d0a';g.beginPath();g.arc(side*36,-7,4,0,6.29);g.fill();
          g.fillStyle='#686154';g.beginPath();g.arc(side*36,-7,2.8,0,6.29);g.fill();
          g.strokeStyle='#141414';g.beginPath();g.moveTo(side*36-2,-6);g.lineTo(side*36+2,-8);g.stroke();
        }
      }
      var tremor=quiet?0:Math.sin(state.t*13)*listen*3;
      g.strokeStyle='#92352e';g.lineWidth=1;
      for(var j=0;j<3;j++){
        g.beginPath();g.moveTo(-36,-6+j);
        g.quadraticCurveTo(-22,13+tremor+j*3,-3,2+32*yank);
        g.quadraticCurveTo(20,11-tremor+j*3,36,-6+j);g.stroke();
      }
    }
    g.restore();
  }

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
    drawCoverSeams(sctx,room,p);
    sctx.restore();
  }

  function render() {
    if(state.phase==='lining')return;
    // 1. 3-Frame Lunging Jumpscare directly on display canvas!
    if (state.phase === 'scare') {
      var prog = 1 - clamp(state.scareTimer / state.scareDuration, 0, 1);
      if (HA && HA.drawLungingScare) {
        HA.drawLungingScare(ctx, W, H, 'boneka', prog,state.scareStyle);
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
    if(!isTitle)drawDouble(sctx,state.double);
    if(!isTitle && state.broken===room.id){
      sctx.save();sctx.lineCap='round';
      for(var split=0;split<11;split++){
        var cutX=20+split*5,cutY=225+16*Math.sin(split*8);
        sctx.strokeStyle=split%2?'#191110':'#694535';sctx.lineWidth=4;
        sctx.beginPath();sctx.moveTo(cutX,279);sctx.lineTo(cutX+12,cutY);sctx.lineTo(cutX+9,cutY+28);sctx.stroke();
      }
      sctx.restore();
    }
    if(!isTitle && state.haunt && !state.doll.inRoom && !state.bent && room.id==='kamar'){
      sctx.save();sctx.globalAlpha=.55+.2*Math.sin(state.t*1.2);
      drawDollEntity(62,213,.7,1,.7,false);
      sctx.fillStyle='#ceab99';sctx.font='9px monospace';sctx.fillText('N I S A',43,257);
      sctx.restore();
    }
    if(!isTitle && state.trace && state.t<state.trace.until){
      sctx.save();sctx.globalAlpha=Math.min(.6,state.trace.until-state.t);
      sctx.strokeStyle='#b9a892';sctx.lineWidth=1;
      for(var r=0;r<state.trace.count;r++){
        var sx=120+state.trace.side*(77-r*3);
        sctx.beginPath();sctx.moveTo(sx,143+r);sctx.quadraticCurveTo(sx-4,155,sx-6,174+r*2);sctx.stroke();
      }
      sctx.restore();
    }
    if(!isTitle && state.trip?.from===room.id){
      sctx.save();sctx.strokeStyle='#e84934';sctx.lineWidth=1.2;
      sctx.beginPath();sctx.moveTo(0,286);sctx.quadraticCurveTo(110,308,240,243);sctx.stroke();
      sctx.fillStyle='#e8ba72';sctx.beginPath();sctx.arc(111,291,4,0,7);sctx.fill();
      sctx.fillStyle='#42211a';sctx.fillRect(108,292,6,1);sctx.restore();
    }
    if(!isTitle && room.id==='tamu' && state.tvTrap){
      sctx.save();sctx.strokeStyle='#bc5342';sctx.lineWidth=1;
      for(var wire=0;wire<5;wire++){
        sctx.beginPath();sctx.moveTo(50+wire*9,172);
        var taut=state.tvStage==='ready'||state.tvStage==='held';
        if(taut)sctx.strokeStyle='#ff674c';
        sctx.quadraticCurveTo(110,taut?199+(reducedMotion.matches||window.NightOptions?.still?0:Math.sin(state.t*19+wire)*2):244+wire*3,180,232-wire*4);sctx.stroke();
      }
      sctx.restore();
    }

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
        var walk=reducedMotion.matches||global.NightOptions?.still||state.phase!=='playing'?0:state.doll.stride||0;
        var footfall=Math.sin(walk);
        var jitX = footfall*3*dScale;
        var jitY = walk?2*(1-Math.abs(footfall))*dScale:0;
        var dx = W * 0.5 + (state.phase === 'dread' ? 0 : state.doll.xOffset) + jitX;
        var dy = (state.isHiding ? 206 : 226) - (1 - prox) * 34 + jitY;
        var dFrame = (state.phase === 'dread' || state.doll.yankState !== 'none' || prox > 0.76)
          ? 2
          : (step6 % 3 === 0 ? 1 : 0);
        var dAlpha = state.phase === 'exorcise'
          ? clamp(state.exorciseTimer / 1.5, 0, 1)
          : clamp(0.55 + prox * 0.48, 0, 1);

        // Threads tighten toward the rafters, then snap loose in the salt spray.
        sctx.save();
        sctx.strokeStyle = 'rgba(205,55,48,.65)';
        sctx.lineWidth = 1;
        for (var thread = -1; thread <= 1; thread++) {
          var puppetPull = state.phase==='exorcise'?0:clamp(state.doll.proximity,0,1);
          var wrist=dollWrist(thread,puppetPull,walk?Math.cos(walk):0,step6/6);
          var knot = dx + thread * wrist.x * dScale;
          var attachment = thread ? wrist.y : -24;
          var slack = state.phase === 'exorcise' ? 1.9 - state.exorciseTimer : 0;
          sctx.beginPath();
          sctx.moveTo(knot + thread * 44, 0);
          sctx.quadraticCurveTo(knot + thread * (12 + 48 * slack) + 4 * Math.sin(state.t * 5), dy * 0.48,
            knot, Math.max(0, dy + attachment * dScale - 180 * slack));
          sctx.stroke();
        }
        sctx.restore();
        // Its shadow stretches up the wall ahead of the real puppet.
        sctx.save();
        sctx.translate(dx + (dx-W*.5)*.55,dy-46*dScale);
        sctx.scale(dScale,dScale);
        sctx.globalAlpha=dAlpha*.44;
        sctx.fillStyle='#030209';
        sctx.beginPath();sctx.ellipse(0,-23,24,35,-.15,0,6.29);sctx.fill();
        sctx.beginPath();sctx.moveTo(-12,-4);sctx.lineTo(-30,66);sctx.lineTo(24,66);sctx.lineTo(9,-6);sctx.fill();
        sctx.restore();
        drawDollEntity(dx, dy, dScale, dFrame, dAlpha, state.phase !== 'exorcise',walk);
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
      if(state.bent && state.phase==='playing')drawVisitor(sctx,state.bent);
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
        var steady=reducedMotion.matches||global.NightOptions?.still;
        var pull=steady?.7:clamp(1-state.doll.yankTimer/(state.doll.yankLength||1.25),0,1);
        var upright=room.id!=='kamar'&&room.id!=='tamu'&&room.id!=='jahit';
        sctx.save();
        sctx.translate(upright?(room.id==='dapur'?91:room.id==='loteng'?82:96):111,
          upright?156:room.id==='kamar'?171:134);
        if(upright)sctx.rotate(-Math.PI/2);
        sctx.beginPath();sctx.rect(-55,-6,110,76);sctx.clip();
        sctx.scale(1.32,1.32);
        HA?.grip?.(sctx,pull,true);
        sctx.restore();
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
    window.Malam?.begin();
    state.lining=state.broken=state.prediction=null;
    state.visitorPending=false;
    state.haunt=!!window.Malam?.haunted;
    state.plus=!!window.Malam?.plus;
    state.trip=state.favorite=state.trace=null;state.routes={};state.disarmed=0;
    startDouble();
    loom.querySelector('span').textContent=state.plus?'Pola cermin. Hanya gulungan di posisi cermin yang tetap.':'Longgarkan semua. Ketuk satu, tiga lainnya berbalik.';
    state.nightmare=!!window.Malam?.nightmare;
    state.braces=state.hardMode || state.nightmare ? 1 : 2;
    state.brace=null;state.threadedBrace=null;state.choosing=false;
    state.tvTrap=false;state.reflected=false;state.tvStage='';state.wireSounded=false;
    if (global.BonekaAudio) {
      global.BonekaAudio.unlock();
      if (global.BonekaAudio.resetRun) global.BonekaAudio.resetRun();
    }

    memory.plays++;
    saveMemory(memory);

    elShell.classList.remove('shake-mild', 'shake-hard');

    state.phase = 'playing';
    state.elapsedSec = 0;
    state.bent=null;
    state.playerRoom = 'tamu';
    // Each press toggles the other three. These starting masks take two or
    // three different presses. Revisiting the room keeps progress intact.
    var knots = [1,2,4,8,3,5,6,9,10,12];
    state.threads = knots[Math.floor(Math.random()*knots.length)];
    state.snare = false;
    refreshSpools();
    state.stepEcho = 0;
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
      moveTimer: state.hardMode ? 3.8 : window.Malam?.easy ? 7 : 5.2,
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
    showWhisper('Ketuk nama ruang untuk pindah. Cari 3 bungkus garam sebelum jam 04.00.', '', 4.2);
    if(state.haunt)showWhisper('“Nisa belum bangun juga, Kak.” Ada dua boneka di rumah. Cari tiga bungkus garam.','doll',4.5);
    window.Malam?.voice?.();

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
  elBtnGrab.addEventListener('click', useRoom);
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
      useRoom();
    } else if (k === 'f') {
      triggerSaltSplash();
    } else if (k === '1' || k === '2' || k === '3') {
      var idx = parseInt(k, 10) - 1;
      var doors = ROOMS[state.playerRoom].doors;
      if (doors[idx]) chooseDoor(doors[idx].to);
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
    var ownsParentPause = false;
    global.WarungIndieSDK.onParentCommand('pause', function (p) {
      if (p === ownsParentPause || (p && state.phase === 'paused')) return;
      ownsParentPause = p;
      if (p && state.phase === 'playing') pauseGame(true);
      else if (!p && state.phase === 'paused') resumeGame();
      else if (global.BonekaAudio && global.BonekaAudio.setPaused) global.BonekaAudio.setPaused(p);
    });
  }

  // --------------------------------------------------------------------------
  // MAIN RAF LOOP
  // --------------------------------------------------------------------------
  updateStartMeta();
  var lastTime = performance.now();

  function frame(now) {
    if (window.Malam?.frame && !window.Malam.frame(now)) { requestAnimationFrame(frame); return; }
    if(state.phase==='paused'||state.phase==='gameover'||state.phase==='victory'){
      lastTime=now;requestAnimationFrame(frame);return;
    }
    if(state.phase==='start' && now-lastTime<60){requestAnimationFrame(frame);return;}
    var dt = Math.min((now - lastTime) * 0.001, 0.05);
    if (dt < 0) dt = 0.016;
    lastTime = now;

    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

})(window);
