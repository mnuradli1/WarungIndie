/* GEMA: BUNKER BELANDA — Pure Vanilla JS Lidar Horror Engine */
(function () {
  'use strict';

  var STORAGE_KEY = 'gema_bunker_v1';
  var WORLD_W = 960;
  var WORLD_H = 960;
  var CANVAS_W = 360;
  var CANVAS_H = 640;
  var MAX_POINTS = 1400;

  // ================= PERSISTENCE =================
  function loadStats() {
    var def = { wins: 0, hardWins: 0, deaths: 0, bestKeys: 0, muted: false };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      return {
        wins: Number(parsed.wins) || 0,
        hardWins: Number(parsed.hardWins) || 0,
        deaths: Number(parsed.deaths) || 0,
        bestKeys: Number(parsed.bestKeys) || 0,
        muted: !!parsed.muted
      };
    } catch (e) {
      return def;
    }
  }

  function saveStats(s) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch (e) {}
  }

  var stats = loadStats();

  // ================= DOM REFS =================
  var screenStart = document.getElementById('screen-start');
  var screenGame = document.getElementById('screen-game');
  var screenGameOver = document.getElementById('screen-gameover');
  var screenVictory = document.getElementById('screen-victory');

  var canvas = document.getElementById('bunker-canvas');
  var ctx = canvas.getContext('2d', { alpha: false });

  var btnStart = document.getElementById('btn-start');
  var btnHardMode = document.getElementById('btn-hard-mode');
  var hardModeLabel = document.getElementById('hard-mode-label');
  var btnMicToggle = document.getElementById('btn-mic-toggle');
  var micModeLabel = document.getElementById('mic-mode-label');
  var hudMicIndicator = document.getElementById('hud-mic-indicator');
  var hudMicDot = document.getElementById('hud-mic-dot');
  var btnSonar = document.getElementById('btn-sonar');
  var btnPebble = document.getElementById('btn-pebble');
  var btnSneak = document.getElementById('btn-sneak');
  var btnHelp = document.getElementById('btn-help');
  var btnMute = document.getElementById('btn-mute');
  var btnResume = document.getElementById('btn-resume');
  var btnQuit = document.getElementById('btn-quit');
  var btnRetry = document.getElementById('btn-retry');
  var btnReplay = document.getElementById('btn-replay');

  var modalPause = document.getElementById('modal-pause');
  var metaClockMsg = document.getElementById('meta-clock-msg');
  var metaRecordMsg = document.getElementById('meta-record-msg');
  var metaReturnOverlay = document.getElementById('meta-return-overlay');
  var metaReturnText = document.getElementById('meta-return-text');

  var hudKeys = document.getElementById('hud-keys');
  var hudKeysBox = document.getElementById('hud-keys-box');
  var hudGoal = document.getElementById('hud-goal');
  var hudSector = document.getElementById('hud-sector');
  var hudNoiseState = document.getElementById('hud-noise-state');
  var hudBpm = document.getElementById('hud-bpm');
  var hudBpmBox = document.getElementById('hud-bpm-box');
  var heartDot = document.getElementById('heart-dot');

  var stealthBanner = document.getElementById('stealth-banner');
  var stealthText = document.getElementById('stealth-text');
  var whisperText = document.getElementById('whisper-text');

  var pebbleCountEl = document.getElementById('pebble-count');
  var pebbleCdBar = document.getElementById('pebble-cd-bar');
  var sonarCdText = document.getElementById('sonar-cd-text');
  var sonarCdBar = document.getElementById('sonar-cd-bar');
  var sneakSubEl = document.getElementById('sneak-sub');

  var radarTop = document.getElementById('radar-top');
  var radarBottom = document.getElementById('radar-bottom');
  var radarLeft = document.getElementById('radar-left');
  var radarRight = document.getElementById('radar-right');

  var goKeysStat = document.getElementById('go-keys-stat');
  var goCause = document.getElementById('go-cause');
  var goTip = document.getElementById('go-tip');
  var vicTime = document.getElementById('vic-time');
  var vicTitle = document.getElementById('vic-title');
  var vicSubtitle = document.getElementById('vic-subtitle');
  var vicStats = document.getElementById('vic-stats');

  // ================= BUNKER MAP (960 x 960 MULTI-LOOP) =================
  // Every doorway is >= 95px wide so neither player (r=12) nor predator (r=15) ever snags.
  var WALLS = [
    // Outer perimeter
    { x: 0, y: 0, w: 960, h: 28, kind: 'concrete' },
    { x: 0, y: 932, w: 960, h: 28, kind: 'concrete' },
    { x: 0, y: 0, w: 28, h: 960, kind: 'concrete' },
    { x: 932, y: 0, w: 28, h: 960, kind: 'concrete' },

    // Horizontal divider y=310 (doors: x=95..195, x=440..550, x=755..855)
    { x: 28, y: 300, w: 67, h: 22, kind: 'concrete' },
    { x: 195, y: 300, w: 245, h: 22, kind: 'concrete' },
    { x: 550, y: 300, w: 205, h: 22, kind: 'concrete' },
    { x: 855, y: 300, w: 77, h: 22, kind: 'concrete' },

    // Horizontal divider y=625 (doors: x=140..240, x=440..550, x=755..855)
    { x: 28, y: 616, w: 112, h: 22, kind: 'concrete' },
    { x: 240, y: 616, w: 200, h: 22, kind: 'concrete' },
    { x: 550, y: 616, w: 205, h: 22, kind: 'concrete' },
    { x: 855, y: 616, w: 77, h: 22, kind: 'concrete' },

    // Vertical divider West x=330 (doors: y=115..220, y=420..525, y=745..850)
    { x: 320, y: 28, w: 22, h: 87, kind: 'concrete' },
    { x: 320, y: 220, w: 22, h: 200, kind: 'concrete' },
    { x: 320, y: 525, w: 22, h: 220, kind: 'concrete' },
    { x: 320, y: 850, w: 22, h: 82, kind: 'concrete' },

    // Vertical divider East x=646 (doors: y=115..220, y=420..525, open south barak loop)
    { x: 640, y: 28, w: 22, h: 87, kind: 'concrete' },
    { x: 640, y: 220, w: 22, h: 200, kind: 'concrete' },
    { x: 640, y: 525, w: 22, h: 113, kind: 'concrete' },

    // Interior Tactical Pillars, Iron Cells & Machinery
    // Ruang Ventilasi (SW) pillar
    { x: 205, y: 745, w: 38, h: 38, kind: 'concrete' },
    // Gudang Amunisi (W) iron crate & pillar
    { x: 105, y: 420, w: 50, h: 34, kind: 'iron' },
    { x: 205, y: 492, w: 40, h: 40, kind: 'concrete' },
    // Sel Tahanan / Koridor Barat (NW) rusted iron cell bar wall
    { x: 158, y: 120, w: 24, h: 98, kind: 'iron' },
    // Ruang Interogasi (Center) twin stealth pillars
    { x: 425, y: 410, w: 36, h: 36, kind: 'concrete' },
    { x: 528, y: 502, w: 36, h: 36, kind: 'concrete' },
    // Lorong Utara (N) blast pillar
    { x: 472, y: 142, w: 42, h: 42, kind: 'concrete' },
    // Ruang Genset (E) heavy iron generator
    { x: 745, y: 432, w: 78, h: 56, kind: 'iron' },
    // Barak Tentara (SE) concrete bunk partitions
    { x: 492, y: 745, w: 24, h: 105, kind: 'concrete' },
    { x: 695, y: 740, w: 112, h: 24, kind: 'iron' }
  ];

  // Named Bunker Sectors
  var SECTORS = [
    { name: 'RUANG VENTILASI', x1: 0, y1: 625, x2: 330, y2: 960 },
    { name: 'GUDANG AMUNISI', x1: 0, y1: 310, x2: 330, y2: 625 },
    { name: 'SEL TAHANAN BARAT', x1: 0, y1: 0, x2: 330, y2: 310 },
    { name: 'LORONG UTARA', x1: 330, y1: 0, x2: 650, y2: 310 },
    { name: 'RUANG INTEROGASI', x1: 330, y1: 310, x2: 650, y2: 625 },
    { name: 'BARAK TENTARA', x1: 330, y1: 625, x2: 960, y2: 960 },
    { name: 'RUANG GENSET', x1: 650, y1: 310, x2: 960, y2: 625 },
    { name: 'GERBANG BAJA KELUAR', x1: 650, y1: 0, x2: 960, y2: 310 }
  ];

  // 22-Node Connected Navigation Graph for Blind Predator (100% unobstructed LOS on every edge!)
  var NAV_NODES = [
    { x: 145, y: 800, adj: [1, 2] },           // 0: SW Ruang Ventilasi
    { x: 190, y: 626, adj: [0, 3] },           // 1: Door SW-W
    { x: 331, y: 798, adj: [0, 11] },          // 2: Door SW-SE
    { x: 175, y: 472, adj: [1, 4, 5] },        // 3: W Gudang Amunisi
    { x: 145, y: 311, adj: [3, 6] },           // 4: Door W-NW
    { x: 331, y: 472, adj: [3, 8] },           // 5: Door W-Center
    { x: 245, y: 168, adj: [4, 7] },           // 6: NW Sel Tahanan
    { x: 331, y: 168, adj: [6, 9] },           // 7: Door NW-N
    { x: 495, y: 468, adj: [5, 10, 12, 13] },  // 8: Center Ruang Interogasi
    { x: 495, y: 235, adj: [7, 10, 14] },      // 9: N Lorong Utara
    { x: 495, y: 311, adj: [8, 9] },           // 10: Door Center-N
    { x: 430, y: 798, adj: [2, 12, 20] },      // 11: SE Barak West
    { x: 495, y: 626, adj: [8, 11, 22] },      // 12: Door Center-SE
    { x: 651, y: 472, adj: [8, 16] },          // 13: Door Center-E
    { x: 651, y: 168, adj: [9, 18] },          // 14: Door N-NE
    { x: 862, y: 835, adj: [20, 17] },         // 15: SE Barak East
    { x: 805, y: 552, adj: [13, 17, 21] },     // 16: E Ruang Genset South
    { x: 805, y: 626, adj: [22, 15, 16] },     // 17: Door SE-E
    { x: 805, y: 175, adj: [14, 19] },         // 18: NE Exit Vestibule
    { x: 805, y: 311, adj: [18, 21] },         // 19: Door E-NE
    { x: 495, y: 892, adj: [11, 15] },         // 20: SE Barak South aisle (clears bunk wall)
    { x: 872, y: 460, adj: [16, 19] },         // 21: E Ruang Genset East aisle (clears generator)
    { x: 635, y: 682, adj: [12, 17] }          // 22: SE Barak North aisle (clears divider wall)
  ];

  // Curated Key Spawn Candidates (6 chambers; 3 picked from distinct zones each run)
  var KEY_CANDIDATES = [
    { x: 88, y: 535, sector: 'Gudang Amunisi' },
    { x: 90, y: 112, sector: 'Sel Tahanan Barat' },
    { x: 495, y: 382, sector: 'Ruang Interogasi' },
    { x: 565, y: 858, sector: 'Barak Tentara' },
    { x: 870, y: 462, sector: 'Ruang Genset' },
    { x: 862, y: 855, sector: 'Barak Timur' }
  ];

  // Gravel Refill Piles (walking over refills +1 pebble)
  var GRAVEL_SPOTS = [
    { x: 85, y: 700 },
    { x: 265, y: 245 },
    { x: 585, y: 555 },
    { x: 878, y: 692 },
    { x: 705, y: 245 }
  ];

  // Dripping Underground Water Spots (ambient visual/audio ripples + noisy puddle if stepped fast!)
  var WATER_DRIPS = [
    { x: 255, y: 390, r: 28, timer: 1.5 },
    { x: 495, y: 260, r: 30, timer: 3.2 },
    { x: 575, y: 705, r: 28, timer: 4.4 },
    { x: 715, y: 555, r: 28, timer: 2.4 },
    { x: 865, y: 235, r: 26, timer: 5.1 }
  ];

  var EXIT_GATE = { x: 798, y: 46, r: 30 };

  // ================= STATE =================
  var gameState = 'start'; // start | playing | paused | capture | gameover | victory
  var hardMode = false;
  var elapsedSec = 0;
  var lastFrameTime = 0;
  var whisperTimer = 0;
  var metaReturnTimer = 0;
  var currentTension = 0;
  var falseCueTimer = 18;
  var micBusy = false;
  var micSpikeFlash = 0;

  // Shared HorrorFX Dark Adaptation & Opt-In Microphone Sensor
  var darkAdapt = (window.HorrorFX && typeof window.HorrorFX.createDarkAdaptation === 'function')
    ? window.HorrorFX.createDarkAdaptation()
    : null;
  var micSensor = (window.HorrorMic && typeof window.HorrorMic.create === 'function')
    ? window.HorrorMic.create()
    : null;

  var player = {
    x: 120, y: 830, r: 12,
    angle: -Math.PI * 0.45,
    vx: 0, vy: 0,
    moving: false,
    sneaking: false,
    keys: 0,
    pebbles: 3,
    maxPebbles: 3,
    pebbleRecharge: 0,
    sonarCd: 0,
    pebbleCd: 0,
    stepTimer: 0,
    lastNoiseReason: 'Suara langkah kakimu menariknya.',
    lastNoiseType: 'step'
  };

  var predator = {
    x: 805, y: 175, r: 15,
    angle: Math.PI,
    state: 'PATROL', // PATROL | INVESTIGATE | SEARCH | HUNT
    targetX: 495, targetY: 235,
    path: [],
    searchTimer: 0,
    graceTimer: 3.5,
    sniffTimer: 2.0,
    scrapeTimer: 1.4,
    stepRippleTimer: 0.4,
    alertCooldown: 0,
    vocalCooldown: 0,
    lastSeenPing: 0,
    patrolNode: 18
  };

  var keysList = [];
  var gravelList = [];
  var pebblesFlying = [];
  var waves = []; // expanding sonar/sound/ripple rings
  var dustMotes = [];
  var captureTimer = 0;

  // Ring-buffer Lidar Point Cloud
  var points = new Array(MAX_POINTS);
  var pointHead = 0;
  var pointCount = 0;

  // Heartbeat
  var currentBpm = 66;
  var heartTimer = 0.8;
  var heartBeatFlash = 0;

  // Camera
  var camX = 0;
  var camY = 0;

  // Input (Virtual Thumb-Stick + Keyboard)
  var keysDown = {};
  var stick = {
    active: false,
    pointerId: null,
    startX: 0, startY: 0,
    curX: 0, curY: 0,
    dx: 0, dy: 0,
    movedMax: 0,
    startTime: 0
  };
  var sneakHeldBtn = false;
  var sneakHeldKey = false;

  // ================= INIT DUST MOTES =================
  function initDust() {
    dustMotes = [];
    for (var i = 0; i < 24; i++) {
      dustMotes.push({
        x: Math.random() * CANVAS_W,
        y: Math.random() * CANVAS_H,
        vx: (Math.random() - 0.5) * 6,
        vy: 3 + Math.random() * 7,
        a: 0.04 + Math.random() * 0.08
      });
    }
  }
  initDust();

  // ================= UI HELPERS =================
  function showScreen(screenEl) {
    screenStart.classList.remove('active');
    screenGame.classList.remove('active');
    screenGameOver.classList.remove('active');
    screenVictory.classList.remove('active');
    screenEl.classList.add('active');
  }

  function setWhisper(msg, tone, duration) {
    whisperText.textContent = msg;
    whisperText.classList.remove('alert', 'good');
    if (tone) whisperText.classList.add(tone);
    whisperText.style.opacity = '1';
    whisperTimer = duration || 3.6;
  }

  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function refreshStartMeta() {
    var now = new Date();
    var hh = (now.getHours() < 10 ? '0' : '') + now.getHours();
    var mm = (now.getMinutes() < 10 ? '0' : '') + now.getMinutes();
    var h = now.getHours();
    var mood = (h >= 22 || h < 5)
      ? 'Pukul ' + hh + ':' + mm + ' — waktu paling sunyi untuk turun ke bawah tanah.'
      : 'Pukul ' + hh + ':' + mm + ' di atas sana. Di dalam bunker ini, matahari tak pernah terbit.';
    metaClockMsg.textContent = mood;

    if (stats.wins > 0 || stats.deaths > 0) {
      metaRecordMsg.classList.remove('hidden');
      if (stats.wins > 0) {
        var extra = stats.hardWins > 0 ? ' (' + stats.hardWins + '× Ekstrem)' : '';
        metaRecordMsg.textContent = 'Kau pernah keluar ' + stats.wins + '×' + extra + '... kenapa kembali turun ke gelap? (' + stats.deaths + '× tertangkap)';
      } else {
        metaRecordMsg.textContent = 'Jejak kakimu masih basah di lorong ini... (' + stats.deaths + '× tertangkap, rekor ' + stats.bestKeys + '/3 kunci)';
      }
    } else {
      metaRecordMsg.classList.add('hidden');
    }

    if (window.BunkerAudio) {
      window.BunkerAudio.setMuted(stats.muted);
    }
    btnMute.textContent = stats.muted ? '🔇' : '🔊';
  }

  function updateHardToggleUI() {
    btnHardMode.classList.toggle('active', hardMode);
    btnHardMode.setAttribute('aria-pressed', hardMode ? 'true' : 'false');
    hardModeLabel.textContent = hardMode
      ? 'MODE BUNKER EKSTREM: AKTIF'
      : 'MODE BUNKER EKSTREM: MATI';
  }

  function updateMicHudVisibility() {
    if (!hudMicIndicator) return;
    var active = !!(micSensor && micSensor.isEnabled());
    hudMicIndicator.classList.toggle('hidden', !active);
    if (!active) {
      hudMicIndicator.classList.remove('spiked');
      if (hudMicDot) hudMicDot.style.transform = 'scale(1)';
    }
  }

  function setMicToggleUI(state) {
    if (!btnMicToggle || !micModeLabel) return;
    btnMicToggle.classList.remove('active', 'denied');
    if (state === 'active') {
      btnMicToggle.classList.add('active');
      btnMicToggle.setAttribute('aria-pressed', 'true');
      micModeLabel.textContent = '🎙️ MODE MIKROFON: AKTIF (JANGAN BERSUARA!)';
    } else if (state === 'pending') {
      btnMicToggle.setAttribute('aria-pressed', 'false');
      micModeLabel.textContent = '🎙️ MEMINTA IZIN MIKROFON...';
    } else if (state === 'denied') {
      btnMicToggle.classList.add('denied');
      btnMicToggle.setAttribute('aria-pressed', 'false');
      micModeLabel.textContent = '🎙️ MODE MIKROFON: IZIN DITOLAK';
    } else if (state === 'unsupported') {
      btnMicToggle.classList.add('denied');
      btnMicToggle.setAttribute('aria-pressed', 'false');
      micModeLabel.textContent = '🎙️ MODE MIKROFON: TIDAK DIDUKUNG';
    } else {
      btnMicToggle.setAttribute('aria-pressed', 'false');
      micModeLabel.textContent = '🎙️ MODE MIKROFON: MATI (OPSIONAL)';
    }
    updateMicHudVisibility();
  }

  // ================= LIDAR POINT CLOUD =================
  function addPoint(x, y, kind, lifeScale, size) {
    var baseLife = hardMode ? 2.05 : 2.65;
    var maxLife = baseLife * (lifeScale || 1);
    points[pointHead] = {
      x: x,
      y: y,
      kind: kind, // 'concrete' | 'iron' | 'key' | 'exit' | 'exitLocked' | 'predator' | 'water' | 'gravel' | 'pebble'
      life: maxLife,
      maxLife: maxLife,
      size: size || 2.1
    };
    pointHead = (pointHead + 1) % MAX_POINTS;
    if (pointCount < MAX_POINTS) pointCount++;
  }

  function clearPoints() {
    pointHead = 0;
    pointCount = 0;
  }

  // ================= COLLISION & RAYCASTING =================
  function circleRectResolve(ent) {
    var r = ent.r;
    for (var i = 0; i < WALLS.length; i++) {
      var w = WALLS[i];
      var cx = Math.max(w.x, Math.min(ent.x, w.x + w.w));
      var cy = Math.max(w.y, Math.min(ent.y, w.y + w.h));
      var dx = ent.x - cx;
      var dy = ent.y - cy;
      var distSq = dx * dx + dy * dy;
      if (distSq < r * r) {
        var dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          var overlap = r - dist;
          ent.x += (dx / dist) * overlap;
          ent.y += (dy / dist) * overlap;
        } else {
          // Fallback push out to nearest edge
          var dl = ent.x - w.x;
          var dr = (w.x + w.w) - ent.x;
          var dt = ent.y - w.y;
          var db = (w.y + w.h) - ent.y;
          var m = Math.min(dl, dr, dt, db);
          if (m === dl) ent.x = w.x - r;
          else if (m === dr) ent.x = w.x + w.w + r;
          else if (m === dt) ent.y = w.y - r;
          else ent.y = w.y + w.h + r;
        }
      }
    }
    ent.x = Math.max(30 + r, Math.min(WORLD_W - 30 - r, ent.x));
    ent.y = Math.max(30 + r, Math.min(WORLD_H - 30 - r, ent.y));
  }

  // Fast AABB slab ray intersection
  function raycastWall(ox, oy, dx, dy, maxDist) {
    var bestT = maxDist;
    var hitKind = null;
    var invX = Math.abs(dx) > 1e-6 ? 1 / dx : 1e9;
    var invY = Math.abs(dy) > 1e-6 ? 1 / dy : 1e9;

    for (var i = 0; i < WALLS.length; i++) {
      var w = WALLS[i];
      var t1 = (w.x - ox) * invX;
      var t2 = (w.x + w.w - ox) * invX;
      var tmin = Math.min(t1, t2);
      var tmax = Math.max(t1, t2);

      var t3 = (w.y - oy) * invY;
      var t4 = (w.y + w.h - oy) * invY;
      tmin = Math.max(tmin, Math.min(t3, t4));
      tmax = Math.min(tmax, Math.max(t3, t4));

      if (tmax >= 0 && tmin <= tmax && tmin >= 0 && tmin < bestT) {
        bestT = tmin;
        hitKind = w.kind;
      }
    }

    return {
      dist: bestT,
      x: ox + dx * bestT,
      y: oy + dy * bestT,
      kind: hitKind
    };
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var dist = Math.hypot(dx, dy);
    if (dist < 1) return true;
    var hit = raycastWall(x1, y1, dx / dist, dy / dist, dist);
    return hit.dist >= dist - 2;
  }

  // ================= SOUND WAVES & LIDAR PINGING =================
  function emitWave(ox, oy, maxRadius, speed, numRays, colorType, lifeScale) {
    var rays = [];
    var step = (Math.PI * 2) / numRays;
    for (var i = 0; i < numRays; i++) {
      var ang = i * step + (Math.random() - 0.5) * step * 0.45;
      var dx = Math.cos(ang);
      var dy = Math.sin(ang);
      var hit = raycastWall(ox, oy, dx, dy, maxRadius);
      if (hit.kind) {
        rays.push({
          x: hit.x,
          y: hit.y,
          dist: hit.dist,
          kind: colorType === 'water' ? 'water' : (colorType === 'predator' ? 'predator' : hit.kind),
          done: false
        });
      }
    }

    waves.push({
      x: ox,
      y: oy,
      radius: 4,
      prevRadius: 0,
      maxRadius: maxRadius,
      speed: speed,
      colorType: colorType, // 'sonar' | 'step' | 'pebble' | 'water' | 'predator'
      lifeScale: lifeScale || 1,
      rays: rays,
      paintedPredator: false,
      paintedKeys: {},
      paintedExit: false,
      paintedGravel: {}
    });
  }

  function paintPredatorSilhouette(px, py, angle, lifeScale) {
    var cos = Math.cos(angle);
    var sin = Math.sin(angle);
    // Head + hunched shoulders + spine + outstretched twin claws!
    var offsets = [
      [8, 0], [5, -4], [5, 4], [2, -8], [2, 8],
      [-2, -11], [-2, 11], [-6, -9], [-6, 9], [-10, -4], [-10, 4], [-13, 0],
      // Twin outstretched claws
      [13, -7], [18, -9], [13, 7], [18, 9]
    ];
    for (var i = 0; i < offsets.length; i++) {
      var ox = offsets[i][0];
      var oy = offsets[i][1];
      var wx = px + ox * cos - oy * sin + (Math.random() - 0.5) * 1.8;
      var wy = py + ox * sin + oy * cos + (Math.random() - 0.5) * 1.8;
      addPoint(wx, wy, 'predator', lifeScale || 0.92, i < 3 ? 2.8 : 2.3);
    }
    predator.lastSeenPing = 1.6;
  }

  function paintKeyCluster(kx, ky) {
    for (var i = 0; i < 8; i++) {
      var a = (i / 8) * Math.PI * 2;
      var rr = i === 0 ? 0 : 5 + Math.random() * 4;
      addPoint(kx + Math.cos(a) * rr, ky + Math.sin(a) * rr, 'key', 1.25, 2.7);
    }
  }

  function paintExitCluster() {
    var unlocked = player.keys >= 3;
    var k = unlocked ? 'exit' : 'exitLocked';
    for (var i = -4; i <= 4; i++) {
      addPoint(EXIT_GATE.x + i * 7, EXIT_GATE.y - 12, k, 1.35, 2.7);
      addPoint(EXIT_GATE.x + i * 6, EXIT_GATE.y + 4, k, 1.2, 2.2);
    }
  }

  function paintGravelCluster(gx, gy) {
    for (var i = 0; i < 5; i++) {
      var a = Math.random() * Math.PI * 2;
      var rr = Math.random() * 8;
      addPoint(gx + Math.cos(a) * rr, gy + Math.sin(a) * rr, 'gravel', 0.95, 1.8);
    }
  }

  // ================= ACOUSTIC ALERT TO BLIND PREDATOR =================
  function notifyPredatorNoise(nx, ny, hearRadius, priority, reasonText, noiseType) {
    var mult = hardMode ? 1.25 : 1.0;
    var effectiveR = hearRadius * mult;
    var dist = Math.hypot(predator.x - nx, predator.y - ny);

    if (dist > effectiveR) return;
    if (predator.graceTimer > 0 && priority < 2) return;

    // Pebble decoys can hijack even active hunting if reasonably close!
    var isDecoy = (noiseType === 'pebble');
    if (isDecoy || priority >= 2 || predator.state !== 'HUNT') {
      var wasCalm = (predator.state === 'PATROL');
      predator.targetX = nx;
      predator.targetY = ny;
      predator.path = computePath(predator.x, predator.y, nx, ny);
      predator.searchTimer = 0;

      if (!isDecoy && (dist < (hardMode ? 210 : 165) || priority >= 3)) {
        predator.state = 'HUNT';
      } else {
        predator.state = 'INVESTIGATE';
      }

      if (!isDecoy) {
        player.lastNoiseReason = reasonText;
        player.lastNoiseType = noiseType;
      }

      if ((wasCalm || predator.state === 'HUNT') && predator.alertCooldown <= 0) {
        predator.alertCooldown = 2.6;
        var pan = getStereoPan(predator.x, predator.y);
        var inten = Math.max(0.25, 1 - dist / 460);
        if (window.BunkerAudio) {
          if (!isDecoy && predator.state === 'HUNT') {
            window.BunkerAudio.triggerVacuumSilence(1.2);
          }
          window.BunkerAudio.playPredatorAlert(pan, inten);
        }
        if (isDecoy) {
          setWhisper('Ia terpecah... berlari menuju arah batu yang kau lempar!', 'good', 3.0);
        } else if (predator.state === 'HUNT' && noiseType !== 'mic') {
          setWhisper('GERAMAN DEKAT! Ia mendengar posisimu — pindah atau tiarap!', 'alert', 3.2);
          if (window.BunkerAudio) window.BunkerAudio.vibrate([45, 35, 55], 'light');
        }
      }
    }
  }

  function getStereoPan(tx, ty) {
    var dx = tx - player.x;
    return Math.max(-1, Math.min(1, dx / 220));
  }

  function getSpatialCoords(tx, ty) {
    return {
      x: Math.max(-2.6, Math.min(2.6, (tx - player.x) / 130)),
      z: Math.max(-2.6, Math.min(2.6, (ty - player.y) / 130))
    };
  }

  // ================= BFS PATHFINDING ON 20-NODE GRAPH =================
  function nearestNavNode(x, y) {
    var best = 0;
    var bestD = 1e9;
    for (var i = 0; i < NAV_NODES.length; i++) {
      var n = NAV_NODES[i];
      var d = (n.x - x) * (n.x - x) + (n.y - y) * (n.y - y);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  }

  function computePath(sx, sy, tx, ty) {
    if (hasLineOfSight(sx, sy, tx, ty)) {
      return [{ x: tx, y: ty }];
    }
    var startIdx = nearestNavNode(sx, sy);
    var goalIdx = nearestNavNode(tx, ty);

    var visited = {};
    var prev = {};
    var queue = [startIdx];
    visited[startIdx] = true;

    while (queue.length > 0) {
      var cur = queue.shift();
      if (cur === goalIdx) break;
      var adj = NAV_NODES[cur].adj;
      for (var i = 0; i < adj.length; i++) {
        var nxt = adj[i];
        if (!visited[nxt]) {
          visited[nxt] = true;
          prev[nxt] = cur;
          queue.push(nxt);
        }
      }
    }

    var path = [];
    if (visited[goalIdx]) {
      var step = goalIdx;
      while (step !== undefined && step !== startIdx) {
        path.unshift({ x: NAV_NODES[step].x, y: NAV_NODES[step].y });
        step = prev[step];
      }
    }
    path.push({ x: tx, y: ty });
    return path;
  }

  // ================= PLAYER ACTIONS =================
  function triggerSonar() {
    if (gameState !== 'playing') return;
    if (player.sonarCd > 0) return;

    player.sonarCd = hardMode ? 1.75 : 1.35;
    var radius = hardMode ? 255 : 285;
    emitWave(player.x, player.y, radius, 255, 112, 'sonar', 1.0);

    // Subtle Dark Adaptation rebound flash when firing loud Sonar close to a concrete wall
    if (darkAdapt && waves.length > 0) {
      var latestWave = waves[waves.length - 1];
      var minWallDist = 999;
      for (var wi = 0; wi < latestWave.rays.length; wi++) {
        if (latestWave.rays[wi].dist < minWallDist) {
          minWallDist = latestWave.rays[wi].dist;
        }
      }
      if (minWallDist < 76) {
        darkAdapt.triggerFlash(0.32 + (1 - minWallDist / 76) * 0.28);
      }
    }

    if (window.BunkerAudio) {
      window.BunkerAudio.playSonarPing();
      window.BunkerAudio.vibrate(18);
    }

    // Catch-22: Loud sonar attracts the blind predator!
    notifyPredatorNoise(
      player.x,
      player.y,
      395,
      2,
      'Ia mendengar pantulan gema sonarmu dan melesat ke titik terakhirmu.',
      'sonar'
    );
  }

  function triggerPebble() {
    if (gameState !== 'playing') return;
    if (player.pebbleCd > 0) return;
    if (player.pebbles <= 0) {
      setWhisper('Kerikil habis! Tunggu isi ulang atau cari tumpukan batu di sudut bunker.', 'alert', 2.4);
      return;
    }

    player.pebbles--;
    player.pebbleCd = 1.15;
    if (player.pebbleRecharge <= 0) {
      player.pebbleRecharge = hardMode ? 22 : 16;
    }

    var speed = 285;
    pebblesFlying.push({
      x: player.x + Math.cos(player.angle) * 14,
      y: player.y + Math.sin(player.angle) * 14,
      vx: Math.cos(player.angle) * speed,
      vy: Math.sin(player.angle) * speed,
      life: 0.56,
      bounced: false
    });

    if (window.BunkerAudio) {
      window.BunkerAudio.playPebbleThrow();
      window.BunkerAudio.vibrate(12);
    }
  }

  function updateSneakState() {
    var active = sneakHeldBtn || sneakHeldKey;
    player.sneaking = active;
    btnSneak.classList.toggle('active-hold', active);
    sneakSubEl.textContent = active ? 'SENYAP AKTIF' : 'TAHAN: DIAM';
  }

  // ================= NEW GAME SETUP =================
  function setupRun() {
    clearPoints();
    waves = [];
    pebblesFlying = [];
    elapsedSec = 0;
    captureTimer = 0;
    currentTension = 0;
    falseCueTimer = 16 + Math.random() * 12;
    micSpikeFlash = 0;
    darkAdapt = (window.HorrorFX && typeof window.HorrorFX.createDarkAdaptation === 'function')
      ? window.HorrorFX.createDarkAdaptation()
      : null;

    player.x = 122;
    player.y = 835;
    player.angle = -Math.PI * 0.42;
    player.vx = 0;
    player.vy = 0;
    player.moving = false;
    player.sneaking = false;
    sneakHeldBtn = false;
    sneakHeldKey = false;
    player.keys = 0;
    player.maxPebbles = hardMode ? 2 : 3;
    player.pebbles = player.maxPebbles;
    player.pebbleRecharge = 0;
    player.sonarCd = 0;
    player.pebbleCd = 0;
    player.stepTimer = 0;

    // Pick 3 well-separated keys from candidates
    var pool = KEY_CANDIDATES.slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    keysList = [];
    for (var k = 0; k < 3; k++) {
      keysList.push({
        x: pool[k].x,
        y: pool[k].y,
        sector: pool[k].sector,
        collected: false
      });
    }

    gravelList = GRAVEL_SPOTS.map(function (g) {
      return { x: g.x, y: g.y, cooldown: 0 };
    });

    // Spawn predator far away in NE/N sector with initial grace patrol
    predator.x = 805;
    predator.y = 175;
    predator.angle = Math.PI;
    predator.state = 'PATROL';
    predator.patrolNode = 9;
    predator.targetX = NAV_NODES[9].x;
    predator.targetY = NAV_NODES[9].y;
    predator.path = computePath(predator.x, predator.y, predator.targetX, predator.targetY);
    predator.searchTimer = 0;
    predator.graceTimer = hardMode ? 2.2 : 3.6;
    predator.sniffTimer = 2.4;
    predator.scrapeTimer = 1.6;
    predator.alertCooldown = 0;
    predator.vocalCooldown = 2.5;
    predator.lastSeenPing = 0;

    camX = player.x - CANVAS_W / 2;
    camY = player.y - CANVAS_H / 2;

    currentBpm = 66;
    heartTimer = 0.8;

    hudKeys.textContent = '0/3';
    hudKeysBox.classList.remove('unlocked');
    hudGoal.textContent = 'CARI KUNCI';
    updateSneakState();
    updateMicHudVisibility();
    modalPause.classList.add('hidden');
    metaReturnOverlay.classList.add('hidden');

    document.title = 'GEMA [0/3] — BUNKER KALIURANG';
    setWhisper('Senter mati total. Tap GEMA atau layar untuk mendengar bentuk ruangan...', null, 4.5);

    // Subtle soft starting ripple right at feet so player isn't confused for 0.1s
    emitWave(player.x, player.y, 105, 165, 42, 'step', 0.85);
  }

  function startGame() {
    if (window.BunkerAudio) {
      window.BunkerAudio.unlock();
      window.BunkerAudio.setMuted(stats.muted);
      window.BunkerAudio.setPaused(false);
      window.BunkerAudio.startAmbience();
    }
    setupRun();
    gameState = 'playing';
    showScreen(screenGame);
    lastFrameTime = performance.now();
  }

  // ================= UPDATE SIMULATION =================
  function updatePlayer(dt) {
    // Combine keyboard & virtual stick
    var ix = 0;
    var iy = 0;
    if (keysDown.ArrowUp || keysDown.KeyW) iy -= 1;
    if (keysDown.ArrowDown || keysDown.KeyS) iy += 1;
    if (keysDown.ArrowLeft || keysDown.KeyA) ix -= 1;
    if (keysDown.ArrowRight || keysDown.KeyD) ix += 1;

    if (stick.active && (Math.abs(stick.dx) > 0.08 || Math.abs(stick.dy) > 0.08)) {
      ix = stick.dx;
      iy = stick.dy;
    }

    var mag = Math.hypot(ix, iy);
    if (mag > 1) {
      ix /= mag;
      iy /= mag;
      mag = 1;
    }

    var baseSpeed = player.sneaking ? 34 : 84;
    player.vx = ix * baseSpeed;
    player.vy = iy * baseSpeed;
    player.moving = mag > 0.12;

    if (player.moving) {
      player.angle = Math.atan2(iy, ix);
      player.x += player.vx * dt;
      player.y += player.vy * dt;
      circleRectResolve(player);
    }

    // Cooldowns & Pebble Recharge
    if (player.sonarCd > 0) player.sonarCd = Math.max(0, player.sonarCd - dt);
    if (player.pebbleCd > 0) player.pebbleCd = Math.max(0, player.pebbleCd - dt);

    if (player.pebbles < player.maxPebbles) {
      player.pebbleRecharge -= dt;
      if (player.pebbleRecharge <= 0) {
        player.pebbles++;
        player.pebbleRecharge = player.pebbles < player.maxPebbles ? (hardMode ? 22 : 16) : 0;
      }
    }

    // Check wet puddle under feet
    var inPuddle = false;
    for (var d = 0; d < WATER_DRIPS.length; d++) {
      var dr = WATER_DRIPS[d];
      if (Math.hypot(player.x - dr.x, player.y - dr.y) < dr.r) {
        inPuddle = true;
        break;
      }
    }

    // Footstep sound & local tactile wall ripple
    if (player.moving) {
      player.stepTimer -= dt;
      if (player.stepTimer <= 0) {
        if (player.sneaking) {
          player.stepTimer = 0.68;
          // Almost completely silent crawl; tiny 36px ripple only
          emitWave(player.x, player.y, 38, 120, 14, 'step', 0.45);
          if (window.BunkerAudio) window.BunkerAudio.playFootstep(true, false);
        } else {
          player.stepTimer = 0.42;
          var rippleR = inPuddle ? 95 : 64;
          emitWave(player.x, player.y, rippleR, 175, inPuddle ? 26 : 18, inPuddle ? 'water' : 'step', 0.6);
          if (window.BunkerAudio) window.BunkerAudio.playFootstep(false, inPuddle);

          if (inPuddle) {
            notifyPredatorNoise(
              player.x, player.y, 265, 2,
              'Kecipak genangan air di bawah kakimu memecah sunyi bunker.',
              'puddle'
            );
            setWhisper('Cipratan air! Tahan TIARAP saat melewati genangan.', 'alert', 2.2);
          } else {
            notifyPredatorNoise(
              player.x, player.y, 155, 1,
              'Derap langkahmu terdengar jelas di lorong beton yang sempit.',
              'step'
            );
          }
        }
      }
    } else {
      player.stepTimer = 0.12;
    }

    // Collect Keys
    for (var k = 0; k < keysList.length; k++) {
      var key = keysList[k];
      if (!key.collected && Math.hypot(player.x - key.x, player.y - key.y) < 25) {
        key.collected = true;
        player.keys++;
        if (player.keys > stats.bestKeys) {
          stats.bestKeys = player.keys;
          saveStats(stats);
        }

        hudKeys.textContent = player.keys + '/3';
        if (window.BunkerAudio) {
          window.BunkerAudio.playKeyPickup();
          window.BunkerAudio.vibrate([25, 35, 35]);
        }

        // Key clink emits a subtle alert + Pelog dread escalation!
        if (player.keys >= 3) {
          hudKeysBox.classList.add('unlocked');
          hudGoal.textContent = 'PINTU TERBUKA!';
          document.title = 'GEMA [3/3] — LARI KE PINTU BAJA!';
          if (window.BunkerAudio) {
            window.BunkerAudio.playExitUnlock();
            window.BunkerAudio.playPelogDread();
          }
          paintExitCluster();
          setWhisper('3/3 KUNCI TERKUMPUL! Pintu Baja di TIMUR LAUT terbuka—segera keluar!', 'good', 5.0);
          // Predator hears the distant steel lock echo
          notifyPredatorNoise(player.x, player.y, 340, 2, 'Gema kunci besi memancing Penunggu ke arahmu.', 'key');
        } else {
          document.title = 'GEMA [' + player.keys + '/3] — BUNKER KALIURANG';
          if (window.BunkerAudio) window.BunkerAudio.playPelogDread();
          setWhisper('Kunci Besi ' + player.keys + '/3 ditemukan! Cari sisa kunci di lorong lain.', 'good', 3.8);
        }
      }
    }

    // Pick up gravel refills
    for (var g = 0; g < gravelList.length; g++) {
      var gr = gravelList[g];
      if (gr.cooldown > 0) {
        gr.cooldown -= dt;
      } else if (player.pebbles < player.maxPebbles && Math.hypot(player.x - gr.x, player.y - gr.y) < 24) {
        player.pebbles++;
        gr.cooldown = 32;
        if (window.BunkerAudio) window.BunkerAudio.playFootstep(true, false);
        setWhisper('Memungut kerikil umpan (+1 Batu).', 'good', 2.0);
      }
    }

    // Check Exit Gate Escape!
    var distExit = Math.hypot(player.x - EXIT_GATE.x, player.y - EXIT_GATE.y);
    if (distExit < EXIT_GATE.r) {
      if (player.keys >= 3) {
        triggerVictory();
      } else if (whisperTimer <= 0.4) {
        setWhisper('Pintu Baja terkunci rapat! Butuh ' + (3 - player.keys) + ' Kunci Besi lagi.', 'alert', 2.6);
      }
    }
  }

  function updatePebbles(dt) {
    for (var i = pebblesFlying.length - 1; i >= 0; i--) {
      var p = pebblesFlying[i];
      p.life -= dt;
      var nx = p.x + p.vx * dt;
      var ny = p.y + p.vy * dt;

      // Simple wall bounce check
      var hitX = false;
      var hitY = false;
      for (var w = 0; w < WALLS.length; w++) {
        var wall = WALLS[w];
        if (nx > wall.x - 4 && nx < wall.x + wall.w + 4 && p.y > wall.y - 4 && p.y < wall.y + wall.h + 4) {
          hitX = true;
        }
        if (p.x > wall.x - 4 && p.x < wall.x + wall.w + 4 && ny > wall.y - 4 && ny < wall.y + wall.h + 4) {
          hitY = true;
        }
      }

      if (hitX) p.vx *= -0.48;
      else p.x = nx;
      if (hitY) p.vy *= -0.48;
      else p.y = ny;

      p.vx *= Math.pow(0.28, dt);
      p.vy *= Math.pow(0.28, dt);

      // Trail dot
      addPoint(p.x, p.y, 'pebble', 0.28, 1.8);

      if (p.life <= 0 || Math.hypot(p.vx, p.vy) < 28) {
        // Impact clatter decoy!
        emitWave(p.x, p.y, 175, 225, 58, 'pebble', 0.9);
        var distToPlayer = Math.hypot(p.x - player.x, p.y - player.y);
        if (window.BunkerAudio) {
          window.BunkerAudio.playPebbleClatter(getStereoPan(p.x, p.y), Math.min(1, distToPlayer / 380));
        }
        notifyPredatorNoise(p.x, p.y, 460, 3, '', 'pebble');
        pebblesFlying.splice(i, 1);
      }
    }
  }

  function updateWaves(dt) {
    for (var i = waves.length - 1; i >= 0; i--) {
      var w = waves[i];
      w.prevRadius = w.radius;
      w.radius += w.speed * dt;

      // Paint wall points crossed by wave front
      for (var r = 0; r < w.rays.length; r++) {
        var ray = w.rays[r];
        if (!ray.done && ray.dist <= w.radius) {
          ray.done = true;
          addPoint(ray.x, ray.y, ray.kind, w.lifeScale, w.colorType === 'sonar' ? 2.2 : 1.7);
        }
      }

      // Paint Keys if wave reaches them with line of sight
      for (var k = 0; k < keysList.length; k++) {
        var key = keysList[k];
        if (!key.collected && !w.paintedKeys[k]) {
          var kd = Math.hypot(key.x - w.x, key.y - w.y);
          if (kd <= w.radius && kd <= w.maxRadius && hasLineOfSight(w.x, w.y, key.x, key.y)) {
            w.paintedKeys[k] = true;
            paintKeyCluster(key.x, key.y);
          }
        }
      }

      // Paint Exit Gate
      if (!w.paintedExit) {
        var ed = Math.hypot(EXIT_GATE.x - w.x, EXIT_GATE.y - w.y);
        if (ed <= w.radius && ed <= w.maxRadius && hasLineOfSight(w.x, w.y, EXIT_GATE.x, EXIT_GATE.y)) {
          w.paintedExit = true;
          paintExitCluster();
        }
      }

      // Paint Gravel Piles
      if (w.colorType === 'sonar') {
        for (var g = 0; g < gravelList.length; g++) {
          var gr = gravelList[g];
          if (gr.cooldown <= 0 && !w.paintedGravel[g]) {
            var gd = Math.hypot(gr.x - w.x, gr.y - w.y);
            if (gd <= w.radius && gd <= w.maxRadius && hasLineOfSight(w.x, w.y, gr.x, gr.y)) {
              w.paintedGravel[g] = true;
              paintGravelCluster(gr.x, gr.y);
            }
          }
        }
      }

      // Paint Blind Predator silhouette when Sonar/Pebble hits it!
      if (!w.paintedPredator && w.colorType !== 'predator') {
        var pd = Math.hypot(predator.x - w.x, predator.y - w.y);
        if (pd <= w.radius && pd <= w.maxRadius && hasLineOfSight(w.x, w.y, predator.x, predator.y)) {
          w.paintedPredator = true;
          paintPredatorSilhouette(predator.x, predator.y, predator.angle, w.colorType === 'sonar' ? 1.05 : 0.72);
        }
      }

      if (w.radius >= w.maxRadius) {
        waves.splice(i, 1);
      }
    }
  }

  function updatePredator(dt) {
    if (predator.graceTimer > 0) predator.graceTimer -= dt;
    if (predator.alertCooldown > 0) predator.alertCooldown -= dt;
    if (predator.vocalCooldown > 0) predator.vocalCooldown -= dt;
    if (predator.lastSeenPing > 0) predator.lastSeenPing -= dt;

    var distToPlayer = Math.hypot(predator.x - player.x, predator.y - player.y);
    var pan = getStereoPan(predator.x, predator.y);

    // Escalation speed bonus as player collects more keys + Hard Mode
    var keyBoost = 1 + player.keys * (hardMode ? 0.1 : 0.065);
    var hardMult = hardMode ? 1.2 : 1.0;

    // Close-range breathing sense: if player is NOT holding Tiarap/Diam and stands too close (< 72px), predator senses breath!
    if (predator.graceTimer <= 0 && distToPlayer < (player.sneaking ? 30 : 74) && hasLineOfSight(predator.x, predator.y, player.x, player.y)) {
      if (!player.sneaking || player.moving) {
        predator.state = 'HUNT';
        predator.targetX = player.x;
        predator.targetY = player.y;
        predator.path = [{ x: player.x, y: player.y }];
        player.lastNoiseReason = player.sneaking
          ? 'Kau bergerak terlalu dekat saat ia mengendus tepat di hadapanmu.'
          : 'Deru napasmu terdengar jelas dari jarak sedekat itu.';
        player.lastNoiseType = 'breath';
      }
    }

    // State speeds
    var speed = 48;
    if (predator.state === 'PATROL') speed = 46 * keyBoost * hardMult;
    else if (predator.state === 'INVESTIGATE') speed = 78 * keyBoost * hardMult;
    else if (predator.state === 'HUNT') speed = 104 * keyBoost * hardMult;
    else if (predator.state === 'SEARCH') speed = 0;

    if (predator.state === 'SEARCH') {
      predator.searchTimer -= dt;
      // Head sweeping side to side sniffing!
      predator.angle += Math.sin(elapsedSec * 4.5) * 1.9 * dt;
      if (predator.searchTimer <= 0) {
        predator.state = 'PATROL';
        pickNextPatrolTarget();
      }
    } else {
      // Follow path waypoints
      if (!predator.path || predator.path.length === 0) {
        if (predator.state === 'PATROL') {
          pickNextPatrolTarget();
        } else {
          // Arrived at sound origin -> enter tense SEARCH/SNIFF state!
          predator.state = 'SEARCH';
          predator.searchTimer = hardMode ? 2.2 : 2.9;
          if (distToPlayer < 320 && window.BunkerAudio) {
            window.BunkerAudio.playPredatorSniff(pan, Math.max(0.2, 1 - distToPlayer / 340));
          }
          if (distToPlayer < 170) {
            paintPredatorSilhouette(predator.x, predator.y, predator.angle, 0.55);
          }
        }
      } else {
        var wp = predator.path[0];
        var dx = wp.x - predator.x;
        var dy = wp.y - predator.y;
        var d = Math.hypot(dx, dy);
        if (d < 16) {
          predator.path.shift();
        } else {
          predator.angle = Math.atan2(dy, dx);
          predator.x += (dx / d) * speed * dt;
          predator.y += (dy / d) * speed * dt;
          circleRectResolve(predator);
        }
      }
    }

    // Predator Audio Telegraphing (Stereo-Panned Sniffing, Claw Scrapes & Spatial 3D HRTF Vocal Horror!)
    predator.sniffTimer -= dt;
    if (predator.sniffTimer <= 0) {
      predator.sniffTimer = (predator.state === 'HUNT' ? 1.15 : (predator.state === 'SEARCH' ? 1.25 : 2.8)) + Math.random() * 0.9;
      if (distToPlayer < 380 && window.BunkerAudio) {
        window.BunkerAudio.playPredatorSniff(pan, Math.max(0.12, 1 - distToPlayer / 400));
      }
    }

    if (predator.vocalCooldown <= 0 && distToPlayer < 245 && (predator.state === 'HUNT' || predator.state === 'SEARCH' || distToPlayer < 160)) {
      predator.vocalCooldown = (predator.state === 'HUNT' ? 3.8 : 5.4) + Math.random() * 2.2;
      if (window.BunkerAudio) {
        var sp = getSpatialCoords(predator.x, predator.y);
        var vocalType = (distToPlayer < 125 && predator.state !== 'HUNT') ? 'whisper_close' : (Math.random() < 0.42 && distToPlayer < 155 ? 'whisper_close' : 'guttural_groan');
        var vInten = Math.max(0.35, Math.min(1.0, 1 - distToPlayer / 285));
        window.BunkerAudio.playVocalHorror(vocalType, sp.x, 0, sp.z, vInten);
      }
    }

    predator.scrapeTimer -= dt;
    if (predator.scrapeTimer <= 0 && predator.state !== 'SEARCH') {
      predator.scrapeTimer = (predator.state === 'HUNT' ? 0.58 : 1.7) + Math.random() * 0.55;
      if (distToPlayer < 370 && window.BunkerAudio) {
        window.BunkerAudio.playPredatorScrape(pan, Math.max(0.1, 1 - distToPlayer / 390));
      }
    }

    // Subtle blood-red sound ripples when predator sprints or walks nearby!
    predator.stepRippleTimer -= dt;
    if (predator.stepRippleTimer <= 0 && predator.state !== 'SEARCH') {
      predator.stepRippleTimer = predator.state === 'HUNT' ? 0.34 : 0.78;
      if (distToPlayer < 260) {
        emitWave(predator.x, predator.y, predator.state === 'HUNT' ? 78 : 48, 170, 14, 'predator', 0.45);
        if (distToPlayer < 130) {
          paintPredatorSilhouette(predator.x, predator.y, predator.angle, 0.42);
        }
      }
    }

    // Check Capture! (Crouching motionless gives slightly tighter capture radius for intense brush-past moments!)
    var catchDist = (player.sneaking && !player.moving) ? 18 : 24;
    if (predator.graceTimer <= 0 && distToPlayer < catchDist) {
      triggerCapture();
    }
  }

  function pickNextPatrolTarget() {
    var cur = nearestNavNode(predator.x, predator.y);
    var adj = NAV_NODES[cur].adj;
    // Prefer wandering across different rooms rather than oscillating in place
    var nextIdx = adj[Math.floor(Math.random() * adj.length)];
    if (adj.length > 1 && nextIdx === predator.patrolNode) {
      nextIdx = adj[(adj.indexOf(nextIdx) + 1) % adj.length];
    }
    predator.patrolNode = cur;
    predator.targetX = NAV_NODES[nextIdx].x;
    predator.targetY = NAV_NODES[nextIdx].y;
    predator.path = computePath(predator.x, predator.y, predator.targetX, predator.targetY);
  }

  function updateAmbientDrips(dt) {
    for (var i = 0; i < WATER_DRIPS.length; i++) {
      var dr = WATER_DRIPS[i];
      dr.timer -= dt;
      if (dr.timer <= 0) {
        dr.timer = 4.2 + Math.random() * 4.5;
        var dist = Math.hypot(dr.x - player.x, dr.y - player.y);
        if (dist < 380) {
          emitWave(dr.x, dr.y, 72, 130, 16, 'water', 0.55);
          if (window.BunkerAudio) {
            window.BunkerAudio.playWaterDrip(getStereoPan(dr.x, dr.y), dist / 400);
          }
        }
      }
    }
  }

  function updateFalseCues(dt) {
    falseCueTimer -= dt;
    if (falseCueTimer <= 0) {
      falseCueTimer = 20 + Math.random() * 18;
      var dist = Math.hypot(predator.x - player.x, predator.y - player.y);
      if (dist > 140 && window.BunkerAudio) {
        window.BunkerAudio.playFalseCue('step_behind');
      }
    }
  }

  function updateMicInput(dt) {
    if (!micSensor || !micSensor.isEnabled()) return;
    var sample = micSensor.sample(dt);
    if (micSpikeFlash > 0) {
      micSpikeFlash = Math.max(0, micSpikeFlash - dt);
    }
    if (hudMicDot) {
      var dotScale = 1 + Math.min(1, sample.level) * 0.85;
      hudMicDot.style.transform = 'scale(' + dotScale.toFixed(2) + ')';
    }
    if (hudMicIndicator) {
      hudMicIndicator.classList.toggle('spiked', micSpikeFlash > 0 || sample.spiked);
    }
    if (sample.spiked) {
      micSpikeFlash = 0.85;
      emitWave(player.x, player.y, 265, 240, 68, 'voice', 0.95);
      notifyPredatorNoise(
        player.x,
        player.y,
        520,
        3,
        'Suara napas atau teriakanmu menggema di lorong beton—ia menerjang lurus ke arahmu!',
        'mic'
      );
      setWhisper('Suaramu menggema di bunker! Ia berlari ke arahmu!', 'alert', 3.4);
      if (window.BunkerAudio) {
        window.BunkerAudio.vibrate([45, 30, 55], 'light');
      }
    }
  }

  function updatePointsAndDust(dt) {
    for (var i = 0; i < pointCount; i++) {
      var p = points[i];
      if (p && p.life > 0) {
        p.life -= dt;
      }
    }
    for (var m = 0; m < dustMotes.length; m++) {
      var d = dustMotes[m];
      d.x = (d.x + d.vx * dt + CANVAS_W) % CANVAS_W;
      d.y = (d.y + d.vy * dt + CANVAS_H) % CANVAS_H;
    }
  }

  function updateHudAndTension(dt) {
    var dist = Math.hypot(predator.x - player.x, predator.y - player.y);
    var proximity = Math.max(0, Math.min(1, 1 - (dist - 35) / 310));
    var huntBonus = predator.state === 'HUNT' ? 0.25 : 0;
    var tension = Math.min(1, proximity + huntBonus);
    currentTension = tension;

    if (window.BunkerAudio) {
      window.BunkerAudio.setDreadLevel(tension);
    }

    // Dynamic BPM
    var targetBpm = 64 + Math.round(tension * 94);
    if (player.sneaking && !player.moving && tension < 0.7) {
      targetBpm = Math.max(58, targetBpm - 10);
    }
    currentBpm += (targetBpm - currentBpm) * Math.min(1, dt * 3.5);
    var displayBpm = Math.round(currentBpm);
    hudBpm.textContent = String(displayBpm);
    hudBpmBox.classList.toggle('high', displayBpm >= 112);

    // Lub-Dub Heartbeat Timing
    var interval = 60 / Math.max(56, currentBpm);
    heartTimer -= dt;
    if (heartTimer <= 0) {
      heartTimer = interval;
      heartBeatFlash = 0.14;
      heartDot.classList.add('beat');
      if (tension > 0.22 && window.BunkerAudio) {
        window.BunkerAudio.playHeartbeat(tension);
      }
    }
    if (heartBeatFlash > 0) {
      heartBeatFlash -= dt;
      if (heartBeatFlash <= 0) heartDot.classList.remove('beat');
    }

    // Directional Crimson Audio-Radar (4 edges!)
    var dx = predator.x - player.x;
    var dy = predator.y - player.y;
    var dSafe = Math.max(1, dist);
    var nx = dx / dSafe;
    var ny = dy / dSafe;
    var pulse = 0.72 + 0.28 * Math.sin(elapsedSec * (5 + tension * 9));
    var radarStrength = dist < 340 ? Math.pow(Math.max(0, 1 - dist / 340), 1.35) * pulse : 0;

    radarLeft.style.opacity = (nx < -0.18 ? Math.min(1, -nx * radarStrength * 1.35) : 0).toFixed(3);
    radarRight.style.opacity = (nx > 0.18 ? Math.min(1, nx * radarStrength * 1.35) : 0).toFixed(3);
    radarTop.style.opacity = (ny < -0.18 ? Math.min(1, -ny * radarStrength * 1.35) : 0).toFixed(3);
    radarBottom.style.opacity = (ny > 0.18 ? Math.min(1, ny * radarStrength * 1.35) : 0).toFixed(3);

    // Sector Name
    for (var s = 0; s < SECTORS.length; s++) {
      var sec = SECTORS[s];
      if (player.x >= sec.x1 && player.x <= sec.x2 && player.y >= sec.y1 && player.y <= sec.y2) {
        hudSector.textContent = sec.name;
        break;
      }
    }

    // Noise / Stealth State Pill
    hudNoiseState.classList.remove('loud', 'danger', 'silent');
    if (predator.state === 'HUNT' && dist < 240) {
      hudNoiseState.textContent = 'IA MEMBURU!';
      hudNoiseState.classList.add('danger');
    } else if (player.sneaking && !player.moving) {
      hudNoiseState.textContent = 'DIAM TOTAL';
      hudNoiseState.classList.add('silent');
    } else if (player.sneaking) {
      hudNoiseState.textContent = 'MERAYAP SENYAP';
      hudNoiseState.classList.add('silent');
    } else if (player.moving) {
      hudNoiseState.textContent = 'LANGKAH TERDENGAR';
      hudNoiseState.classList.add('loud');
    } else {
      hudNoiseState.textContent = 'SUNYI';
    }

    // Hold Breath / Stealth Banner
    if (player.sneaking) {
      stealthBanner.classList.remove('hidden');
      if (dist < 115) {
        stealthBanner.classList.add('tense');
        stealthText.textContent = 'JANGAN BERGERAK — IA DI SEBELAHMU!';
      } else {
        stealthBanner.classList.remove('tense');
        stealthText.textContent = player.moving ? 'TIARAP — MERAYAP SENYAP' : 'TIARAP — TAHAN NAPAS';
      }
    } else {
      stealthBanner.classList.add('hidden');
    }

    // Sonar & Pebble Button UI
    var maxSonarCd = hardMode ? 1.75 : 1.35;
    if (player.sonarCd > 0) {
      btnSonar.classList.add('cooldown');
      sonarCdText.textContent = player.sonarCd.toFixed(1) + 'd';
      sonarCdBar.style.width = ((player.sonarCd / maxSonarCd) * 100).toFixed(1) + '%';
    } else {
      btnSonar.classList.remove('cooldown');
      sonarCdText.textContent = 'SIAP';
      sonarCdBar.style.width = '0%';
    }

    pebbleCountEl.textContent = player.pebbles + ' / ' + player.maxPebbles;
    btnPebble.classList.toggle('cooldown', player.pebbles <= 0 || player.pebbleCd > 0);
    if (player.pebbles < player.maxPebbles) {
      var totalRe = hardMode ? 22 : 16;
      pebbleCdBar.style.width = (((totalRe - player.pebbleRecharge) / totalRe) * 100).toFixed(1) + '%';
    } else {
      pebbleCdBar.style.width = '100%';
    }

    // Dynamic Document Title on High Danger
    if (predator.state === 'HUNT' && dist < 170) {
      document.title = 'GEMA — IA DI BELAKANGMU!';
    }

    if (whisperTimer > 0) {
      whisperTimer -= dt;
      if (whisperTimer <= 0) {
        whisperText.style.opacity = '0.28';
      }
    }
    if (metaReturnTimer > 0) {
      metaReturnTimer -= dt;
      if (metaReturnTimer <= 0) metaReturnOverlay.classList.add('hidden');
    }

    // Smooth camera follow clamped cleanly inside world
    var targetCamX = player.x - CANVAS_W * 0.5;
    var targetCamY = player.y - CANVAS_H * 0.46;
    camX += (targetCamX - camX) * Math.min(1, dt * 8.5);
    camY += (targetCamY - camY) * Math.min(1, dt * 8.5);
  }

  // ================= ENDINGS =================
  function triggerCapture() {
    gameState = 'capture';
    captureTimer = 0.82;
    stats.deaths++;
    saveStats(stats);

    if (window.BunkerAudio) {
      window.BunkerAudio.cutSilence(0.2);
      window.BunkerAudio.playScareStinger();
      window.BunkerAudio.playVocalHorror('shriek_scare', 0, 0, -0.25, 1.0);
      window.BunkerAudio.vibrate([120, 40, 220], 'heavy');
    }
    if (window.HorrorFX && typeof window.HorrorFX.triggerCinematicScare === 'function') {
      window.HorrorFX.triggerCinematicScare({ kind: 'peeker_face', durationMs: 820 });
    }
    document.title = 'GEMA — SUARAMU TERHENTI';
  }

  function finishGameOver() {
    gameState = 'gameover';
    if (window.BunkerAudio) window.BunkerAudio.stopAmbience();
    clearRadars();

    goKeysStat.textContent = 'KUNCI: ' + player.keys + ' / 3' + (hardMode ? ' • EKSTREM' : '');
    goCause.textContent = player.lastNoiseReason || 'Cakar dingin menyambar lehermu dari balik gelap.';

    var tipMap = {
      sonar: 'TIPS: Gema sonar menarik Penunggu ke titik tempatmu berdiri. Setelah memicu GEMA, segera bergeser atau lempar UMPAN BATU ke arah berlawanan.',
      step: 'TIPS: Tahan TIARAP saat radar tepi layar mulai memerah agar langkahmu tak terdengar.',
      puddle: 'TIPS: Genangan air tetesan menciptakan cipratan keras. Merayaplah (tahan TIARAP) saat melintasi titik biru air.',
      breath: 'TIPS: Jika Penunggu sudah sangat dekat, tahan TIARAP dan BERHENTI TOTAL agar ia lewat tanpa menyadarimu.',
      key: 'TIPS: Bunyi kunci besi bergema di beton. Siapkan UMPAN BATU sebelum atau tepat setelah mengambil kunci!',
      mic: 'TIPS: Mode Mikrofon aktif! Tahan napas dan jangan bersuara saat Penunggu berada di lorong yang sama.'
    };
    goTip.textContent = tipMap[player.lastNoiseType] || tipMap.sonar;
    showScreen(screenGameOver);
  }

  function triggerVictory() {
    gameState = 'victory';
    stats.wins++;
    if (hardMode) stats.hardWins++;
    stats.bestKeys = 3;
    saveStats(stats);

    clearRadars();
    if (window.BunkerAudio) {
      window.BunkerAudio.stopAmbience();
      window.BunkerAudio.playEscapeBreeze();
      window.BunkerAudio.vibrate([30, 50, 80]);
    }

    vicTime.textContent = formatTime(elapsedSec) + (hardMode ? ' • EKSTREM' : '');
    vicTitle.textContent = hardMode ? 'SELAMAT DARI EKSTREM' : 'LOLOS DARI BUNKER';
    vicSubtitle.textContent = hardMode ? 'BUNKER KALIURANG DITAKLUKKAN' : 'PINTU BAJA TERBUKA';
    vicStats.textContent = 'Waktu pelarian: ' + formatTime(elapsedSec) + ' • Total lolos: ' + stats.wins + '× • Tertangkap: ' + stats.deaths + '×';
    document.title = 'GEMA — LOLOS DARI BUNKER';
    showScreen(screenVictory);
  }

  function clearRadars() {
    radarTop.style.opacity = '0';
    radarBottom.style.opacity = '0';
    radarLeft.style.opacity = '0';
    radarRight.style.opacity = '0';
  }

  // ================= RENDER (100% DARKNESS + LIDAR POINT-CLOUD) =================
  function render() {
    // True pitch black canvas
    ctx.fillStyle = '#010203';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle floating bunker dust motes
    ctx.fillStyle = 'rgba(130, 185, 200, 0.14)';
    for (var m = 0; m < dustMotes.length; m++) {
      var dm = dustMotes[m];
      ctx.fillRect(dm.x, dm.y, 1.2, 1.2);
    }

    ctx.save();
    ctx.translate(-Math.round(camX), -Math.round(camY));

    // 1. Expanding Sonar / Sound / Drip Waves
    for (var i = 0; i < waves.length; i++) {
      var w = waves[i];
      var t = 1 - w.radius / w.maxRadius;
      if (t <= 0) continue;

      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      if (w.colorType === 'sonar') {
        ctx.strokeStyle = 'rgba(110, 245, 255, ' + (t * 0.58).toFixed(3) + ')';
        ctx.lineWidth = 2.0;
      } else if (w.colorType === 'pebble') {
        ctx.strokeStyle = 'rgba(255, 196, 82, ' + (t * 0.62).toFixed(3) + ')';
        ctx.lineWidth = 1.8;
      } else if (w.colorType === 'water') {
        ctx.strokeStyle = 'rgba(80, 175, 255, ' + (t * 0.4).toFixed(3) + ')';
        ctx.lineWidth = 1.2;
      } else if (w.colorType === 'predator') {
        ctx.strokeStyle = 'rgba(255, 36, 52, ' + (t * 0.55).toFixed(3) + ')';
        ctx.lineWidth = 1.7;
      } else if (w.colorType === 'voice') {
        ctx.strokeStyle = 'rgba(255, 68, 52, ' + (t * 0.72).toFixed(3) + ')';
        ctx.lineWidth = 2.1;
      } else {
        ctx.strokeStyle = 'rgba(130, 210, 225, ' + (t * 0.28).toFixed(3) + ')';
        ctx.lineWidth = 1.1;
      }
      ctx.stroke();
    }

    // 2. Lingering Lidar Point-Cloud Dots
    for (var pIdx = 0; pIdx < pointCount; pIdx++) {
      var p = points[pIdx];
      if (!p || p.life <= 0) continue;
      // View frustum cull for potato-phone 60 FPS!
      if (p.x < camX - 12 || p.x > camX + CANVAS_W + 12 || p.y < camY - 12 || p.y > camY + CANVAS_H + 12) {
        continue;
      }

      var a = p.life / p.maxLife;
      var sz = p.size * (0.55 + 0.55 * a);
      var jx = 0;
      var jy = 0;

      if (p.kind === 'concrete') {
        ctx.fillStyle = a > 0.68
          ? 'rgba(195, 252, 255, ' + (a * 0.95).toFixed(3) + ')'
          : 'rgba(65, 215, 232, ' + (a * 0.85).toFixed(3) + ')';
      } else if (p.kind === 'iron') {
        ctx.fillStyle = 'rgba(182, 198, 212, ' + (a * 0.88).toFixed(3) + ')';
      } else if (p.kind === 'key') {
        ctx.fillStyle = 'rgba(255, 196, 62, ' + Math.min(1, a * 1.15).toFixed(3) + ')';
        sz += 0.6;
      } else if (p.kind === 'exit') {
        ctx.fillStyle = 'rgba(56, 245, 160, ' + Math.min(1, a * 1.2).toFixed(3) + ')';
        sz += 0.7;
      } else if (p.kind === 'exitLocked') {
        ctx.fillStyle = 'rgba(95, 185, 155, ' + (a * 0.88).toFixed(3) + ')';
      } else if (p.kind === 'predator') {
        jx = (Math.random() - 0.5) * 1.4;
        jy = (Math.random() - 0.5) * 1.4;
        ctx.fillStyle = 'rgba(255, 34, 52, ' + Math.min(1, a * 1.15).toFixed(3) + ')';
        sz += 0.5;
      } else if (p.kind === 'water') {
        ctx.fillStyle = 'rgba(78, 172, 255, ' + (a * 0.85).toFixed(3) + ')';
      } else if (p.kind === 'gravel' || p.kind === 'pebble') {
        ctx.fillStyle = 'rgba(235, 195, 118, ' + (a * 0.9).toFixed(3) + ')';
      }

      ctx.fillRect(p.x + jx - sz * 0.5, p.y + jy - sz * 0.5, sz, sz);
    }

    // 2b. Close-Range 6 FPS Blood-Red Chiaroscuro Apparition inside Sonar Ping!
    if (window.HorrorFX && predator.lastSeenPing > 0) {
      var mDist = Math.hypot(predator.x - player.x, predator.y - player.y);
      if (mDist < 130) {
        var proxVis = Math.max(0, 1 - mDist / 138);
        var pingVis = Math.min(1, predator.lastSeenPing / 1.15);
        var vis = Math.min(0.84, pingVis * (0.38 + proxVis * 0.62));
        if (vis > 0.04) {
          ctx.save();
          var redGlow = ctx.createRadialGradient(predator.x, predator.y - 6, 2, predator.x, predator.y - 6, 36);
          redGlow.addColorStop(0, 'rgba(185, 14, 26, ' + (vis * 0.44).toFixed(3) + ')');
          redGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = redGlow;
          ctx.beginPath();
          ctx.arc(predator.x, predator.y - 6, 36, 0, Math.PI * 2);
          ctx.fill();
          window.HorrorFX.drawChiaroscuroGhost(
            ctx,
            predator.x,
            predator.y,
            0.72,
            'shadow_tall',
            elapsedSec,
            vis,
            { eyeColor: '#ff2233', fps: 6 }
          );
          ctx.restore();
        }
      }
    }

    // 3. Faint Directional Compass Pip toward Exit once 3/3 Keys Collected!
    if (player.keys >= 3) {
      var exAng = Math.atan2(EXIT_GATE.y - player.y, EXIT_GATE.x - player.x);
      var exDist = Math.hypot(EXIT_GATE.x - player.x, EXIT_GATE.y - player.y);
      if (exDist > 60) {
        var indX = player.x + Math.cos(exAng) * 30;
        var indY = player.y + Math.sin(exAng) * 30;
        var ePulse = 0.5 + 0.5 * Math.sin(elapsedSec * 5.5);
        ctx.fillStyle = 'rgba(53, 242, 156, ' + (0.45 + ePulse * 0.45).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(indX, indY, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Tiny Player Pulse Dot & Aiming Micro-Cone (Only permanent light on screen!)
    var pPulse = 0.65 + 0.35 * Math.sin(elapsedSec * (player.sneaking ? 2.4 : 4.2));
    // Aim direction arrow dot
    var aimX = player.x + Math.cos(player.angle) * 15;
    var aimY = player.y + Math.sin(player.angle) * 15;
    ctx.strokeStyle = player.sneaking
      ? 'rgba(53, 242, 156, 0.42)'
      : 'rgba(110, 245, 255, 0.48)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(aimX, aimY);
    ctx.stroke();

    // Soft halo ring
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.sneaking ? 8 : 10, 0, Math.PI * 2);
    ctx.strokeStyle = player.sneaking
      ? 'rgba(53, 242, 156, ' + (0.25 * pPulse).toFixed(3) + ')'
      : 'rgba(110, 245, 255, ' + (0.3 * pPulse).toFixed(3) + ')';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Core dot
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.sneaking ? 3.5 : 4.3, 0, Math.PI * 2);
    ctx.fillStyle = player.sneaking ? '#6ff5b8' : '#d6fcff';
    ctx.fill();

    ctx.restore();

    // 4b. Dark Adaptation Glare / Post-Flash Blindness (Close-Wall Sonar Rebound)
    if (darkAdapt) {
      var fl = darkAdapt.getFlash();
      darkAdapt.draw(
        ctx,
        CANVAS_W,
        CANVAS_H,
        fl > 0.01 ? ('rgba(130, 245, 255, ' + (fl * 0.26).toFixed(3) + ')') : null
      );
    }

    // 4c. Light Lidar Phosphor Grain & Deep Chiaroscuro Corner Vignette
    if (window.HorrorFX && gameState !== 'capture') {
      window.HorrorFX.drawPostFX(ctx, CANVAS_W, CANVAS_H, elapsedSec, currentTension, 'lidar');
    }

    // 5. Floating Translucent Virtual Thumb-Stick
    if (stick.active && stick.movedMax >= 9 && gameState === 'playing') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(stick.startX, stick.startY, 44, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(110, 245, 255, 0.28)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(stick.curX, stick.curY, 17, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(110, 245, 255, 0.22)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(110, 245, 255, 0.62)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // 6. Earned Blood-Red Lidar Scare Climax during Capture!
    if (gameState === 'capture') {
      renderCaptureScare();
    }
  }

  function renderCaptureScare() {
    var prog = 1 - Math.max(0, captureTimer / 0.82);
    var scale = 0.65 + prog * 1.45;
    var cx = CANVAS_W * 0.5 + (Math.random() - 0.5) * 14;
    var cy = CANVAS_H * 0.44 + (Math.random() - 0.5) * 14;

    ctx.fillStyle = 'rgba(140, 5, 14, ' + (0.28 + prog * 0.35).toFixed(3) + ')';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Procedural Point-Cloud Blind Predator Face & Claws rushing forward
    ctx.fillStyle = '#ff2a3c';
    for (var i = 0; i < 120; i++) {
      var ang = (i / 120) * Math.PI * 2;
      var rx = (56 + Math.sin(ang * 5) * 8) * scale;
      var ry = (78 + Math.cos(ang * 3) * 10) * scale;
      var px = cx + Math.cos(ang) * rx + (Math.random() - 0.5) * 7;
      var py = cy + Math.sin(ang) * ry + (Math.random() - 0.5) * 7;
      ctx.fillRect(px, py, 3.2, 3.2);
    }

    // Hollow blind eye sockets (dark) & jagged open mouth points
    ctx.fillStyle = '#020001';
    ctx.beginPath();
    ctx.ellipse(cx - 22 * scale, cy - 16 * scale, 13 * scale, 9 * scale, 0.2, 0, Math.PI * 2);
    ctx.ellipse(cx + 22 * scale, cy - 16 * scale, 13 * scale, 9 * scale, -0.2, 0, Math.PI * 2);
    ctx.ellipse(cx, cy + 28 * scale, 22 * scale, 30 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Claw slash streaks
    ctx.strokeStyle = 'rgba(255, 70, 82, 0.9)';
    ctx.lineWidth = 3.2;
    for (var s = -1; s <= 1; s++) {
      ctx.beginPath();
      ctx.moveTo(cx - 110 + s * 28, cy - 140);
      ctx.lineTo(cx + 95 + s * 28, cy + 155);
      ctx.stroke();
    }
  }

  // ================= MAIN LOOP (STRICT dt <= 0.05) =================
  function loop(now) {
    requestAnimationFrame(loop);

    if (!lastFrameTime) lastFrameTime = now;
    var dt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    if (gameState === 'playing') {
      elapsedSec += dt;
      updatePlayer(dt);
      if (gameState === 'playing') {
        updatePebbles(dt);
        updateWaves(dt);
        updatePredator(dt);
        updateAmbientDrips(dt);
        updateFalseCues(dt);
        updateMicInput(dt);
        if (darkAdapt) darkAdapt.update(dt);
        updatePointsAndDust(dt);
        updateHudAndTension(dt);
      }
      render();
    } else if (gameState === 'capture') {
      captureTimer -= dt;
      render();
      if (captureTimer <= 0) {
        finishGameOver();
      }
    }
  }

  // ================= INPUT HANDLERS =================
  function canvasToLocal(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((clientY - rect.top) / rect.height) * CANVAS_H
    };
  }

  canvas.addEventListener('pointerdown', function (e) {
    if (gameState !== 'playing') return;
    e.preventDefault();
    if (stick.active) return;

    var pos = canvasToLocal(e.clientX, e.clientY);
    stick.active = true;
    stick.pointerId = e.pointerId;
    stick.startX = pos.x;
    stick.startY = pos.y;
    stick.curX = pos.x;
    stick.curY = pos.y;
    stick.dx = 0;
    stick.dy = 0;
    stick.movedMax = 0;
    stick.startTime = performance.now();

    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  });

  canvas.addEventListener('pointermove', function (e) {
    if (!stick.active || e.pointerId !== stick.pointerId) return;
    e.preventDefault();
    var pos = canvasToLocal(e.clientX, e.clientY);
    var rawDx = pos.x - stick.startX;
    var rawDy = pos.y - stick.startY;
    var dist = Math.hypot(rawDx, rawDy);
    if (dist > stick.movedMax) stick.movedMax = dist;

    var maxR = 44;
    if (dist > maxR) {
      stick.curX = stick.startX + (rawDx / dist) * maxR;
      stick.curY = stick.startY + (rawDy / dist) * maxR;
      stick.dx = rawDx / dist;
      stick.dy = rawDy / dist;
    } else {
      stick.curX = pos.x;
      stick.curY = pos.y;
      stick.dx = rawDx / maxR;
      stick.dy = rawDy / maxR;
    }
  });

  function endStick(e) {
    if (!stick.active || (e && e.pointerId !== undefined && e.pointerId !== stick.pointerId)) return;
    var dur = performance.now() - stick.startTime;
    var wasTap = stick.movedMax < 10 && dur < 250;
    stick.active = false;
    stick.pointerId = null;
    stick.dx = 0;
    stick.dy = 0;

    if (wasTap && gameState === 'playing') {
      triggerSonar();
    }
  }

  canvas.addEventListener('pointerup', endStick);
  canvas.addEventListener('pointercancel', endStick);

  // Thumb Deck Buttons
  btnSonar.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    triggerSonar();
  });

  btnPebble.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    triggerPebble();
  });

  btnSneak.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    sneakHeldBtn = true;
    updateSneakState();
  });

  function releaseSneakBtn() {
    if (!sneakHeldBtn) return;
    sneakHeldBtn = false;
    updateSneakState();
  }

  btnSneak.addEventListener('pointerup', releaseSneakBtn);
  btnSneak.addEventListener('pointercancel', releaseSneakBtn);
  btnSneak.addEventListener('pointerleave', releaseSneakBtn);
  window.addEventListener('blur', function () {
    releaseSneakBtn();
    sneakHeldKey = false;
    keysDown = {};
    stick.active = false;
    stick.dx = 0;
    stick.dy = 0;
    updateSneakState();
  });

  // Keyboard Controls
  window.addEventListener('keydown', function (e) {
    keysDown[e.code] = true;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyC') {
      sneakHeldKey = true;
      updateSneakState();
    }
    if (gameState === 'playing') {
      if (e.code === 'Space') {
        e.preventDefault();
        triggerSonar();
      } else if (e.code === 'KeyE') {
        e.preventDefault();
        triggerPebble();
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        openPause();
      } else if (e.code === 'KeyM') {
        toggleMute();
      }
    } else if (gameState === 'paused' && (e.code === 'Escape' || e.code === 'KeyP')) {
      e.preventDefault();
      closePause();
    }
  });

  window.addEventListener('keyup', function (e) {
    keysDown[e.code] = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyC') {
      sneakHeldKey = false;
      updateSneakState();
    }
  });

  // Pause / Help / Mute / Start / Hard Mode
  function openPause() {
    if (gameState !== 'playing') return;
    gameState = 'paused';
    modalPause.classList.remove('hidden');
    if (window.BunkerAudio) window.BunkerAudio.setPaused(true);
  }

  function closePause() {
    if (gameState !== 'paused') return;
    modalPause.classList.add('hidden');
    gameState = 'playing';
    lastFrameTime = performance.now();
    if (window.BunkerAudio) window.BunkerAudio.setPaused(false);
  }

  function toggleMute() {
    stats.muted = !stats.muted;
    saveStats(stats);
    btnMute.textContent = stats.muted ? '🔇' : '🔊';
    if (window.BunkerAudio) window.BunkerAudio.setMuted(stats.muted);
  }

  btnHelp.addEventListener('click', openPause);
  btnResume.addEventListener('click', closePause);
  btnMute.addEventListener('click', toggleMute);

  btnQuit.addEventListener('click', function () {
    modalPause.classList.add('hidden');
    gameState = 'start';
    clearRadars();
    if (window.BunkerAudio) {
      window.BunkerAudio.setPaused(false);
      window.BunkerAudio.stopAmbience();
    }
    document.title = 'GEMA: BUNKER BELANDA';
    refreshStartMeta();
    showScreen(screenStart);
  });

  btnHardMode.addEventListener('click', function () {
    hardMode = !hardMode;
    updateHardToggleUI();
  });

  if (btnMicToggle) {
    btnMicToggle.addEventListener('click', function () {
      if (!micSensor || micBusy) return;
      if (micSensor.isEnabled()) {
        micSensor.disable();
        setMicToggleUI('off');
        return;
      }
      if (!micSensor.isSupported()) {
        setMicToggleUI('unsupported');
        return;
      }
      micBusy = true;
      setMicToggleUI('pending');
      micSensor.enable().then(function (res) {
        micBusy = false;
        if (res && res.ok) {
          setMicToggleUI('active');
        } else {
          setMicToggleUI((res && res.status) || 'denied');
        }
      }).catch(function () {
        micBusy = false;
        setMicToggleUI('denied');
      });
    });
  }

  btnStart.addEventListener('click', startGame);
  btnRetry.addEventListener('click', startGame);
  btnReplay.addEventListener('click', startGame);

  // ================= META-HORROR: VISIBILITY CHANGE =================
  var returnLines = [
    'Layar redup tak menyembunyikan detak jantungmu...',
    'Ia tetap menunggu di balik gelap saat kau pergi.',
    'Jangan tutup layar—suara napasmu masih bergema di sini.'
  ];

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (gameState === 'playing') {
        document.title = 'Jangan bersuara...';
        if (window.BunkerAudio) window.BunkerAudio.setPaused(true);
      }
    } else {
      if (gameState === 'playing') {
        lastFrameTime = performance.now();
        document.title = 'GEMA [' + player.keys + '/3] — BUNKER KALIURANG';
        if (window.BunkerAudio) {
          window.BunkerAudio.setPaused(false);
          window.BunkerAudio.playPredatorSniff(Math.random() > 0.5 ? 0.8 : -0.8, 0.55);
        }
        metaReturnText.textContent = returnLines[Math.floor(Math.random() * returnLines.length)];
        metaReturnOverlay.classList.remove('hidden');
        metaReturnTimer = 2.1;
      }
    }
  });

  // ================= BOOT =================
  refreshStartMeta();
  updateHardToggleUI();
  requestAnimationFrame(loop);
})();
