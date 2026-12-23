(function () {
  'use strict';

  var STORAGE_KEY = 'sightjack_rs13_v1';
  var TILE = 32;
  var COLS = 20;
  var ROWS = 22;
  var WORLD_W = COLS * TILE;
  var WORLD_H = ROWS * TILE;

  // 20 cols x 22 rows — interconnected loops, zero softlocks
  var MAP_ROWS = [
    '####################',
    '#,,,3,,,,,M,,,,G,,,#',
    '#,B,,,H,,,,,,H,,,B,#',
    '#,,,#,,,,,,,,,,#,,,#',
    '##.##..######..##.##',
    '#..................#',
    '#.####..####..####.#',
    '#.#,,#..,,,,..#,,#.#',
    '#.#1,....BB....,2#.#',
    '#.#,,#..D,,H..#,,#.#',
    '#.#H,#..,,,,..#,H#.#',
    '#.#B,#..#..#..#,B#.#',
    '#.#,,#........#,,#.#',
    '#.#A,#..####..#,,#.#',
    '#.##.#........#.##.#',
    '#..................#',
    '#.######....######.#',
    '#.,,,,,,....,,,,,,.#',
    '#.,B,,H,....,,H,,,.#',
    '#.,P,,,,....,,,,E,.#',
    '#.,,,,,,....,,,,,,.#',
    '####################'
  ];

  var LORE_NOTES = {
    1: {
      code: 'REKAM MEDIS #01',
      date: '13 OKT 1998 — BANGSAL A',
      title: 'Laporan Keluhan Pasien Kamar 13',
      body: 'Seluruh pasien di Bangsal A mengeluhkan hal serupa sejak pukul 02.00 WIB: suara roda tiang infus berkarat yang diseret pelan, diikuti lampu neon yang berkedip liar.\n\nSaat perawat piket memeriksa lorong, tidak ada siapa pun. Namun dua pasien mengaku tiba-tiba melihat punggung mereka sendiri seolah sedang diamati dari pintu kamar.'
    },
    2: {
      code: 'REKAM MEDIS #02',
      date: '19 OKT 1998 — POS PERAWAT',
      title: 'Sindrom Pantulan Kornea (Sight-Jack)',
      body: 'Dr. Hendra mencatat anomali saraf optik pada seluruh staf shift malam. Jika seseorang memusatkan indra saat tekanan ruang turun, penglihatannya bisa "terbajak" masuk ke sudut pandang entitas berseragam perawat.\n\nCATATAN TEPI: Gunakan itu untuk mengetahui arah pandangnya. Jangan pernah masuk ke balik tirai saat dia sudah menatapmu.'
    },
    3: {
      code: 'REKAM MEDIS #03',
      date: '27 OKT 1998 — RUANG BEDAH',
      title: 'Perintah Penyegelan Lantai 13',
      body: 'Suster Ratna tidak pernah ditemukan pasca kebakaran ruang generator. Jasad tanpa identitas di Kamar Mayat menghilang di malam yang sama.\n\nTiga sekring utama telah dicabut agar lift darurat tidak bisa naik ke lantai 13. Siapa pun yang masih terjebak di dalam: sambungkan kembali ketiga sekring, dan jangan menoleh ke cermin lift.'
    }
  };

  // Patrol waypoints (tile coords) covering every major wing
  var PATROL_POINTS = [
    { c: 10, r: 2 },
    { c: 3, r: 2 },
    { c: 2, r: 5 },
    { c: 4, r: 8 },
    { c: 9, r: 12 },
    { c: 15, r: 8 },
    { c: 17, r: 5 },
    { c: 16, r: 15 },
    { c: 14, r: 18 },
    { c: 9, r: 15 },
    { c: 4, r: 15 },
    { c: 5, r: 18 },
    { c: 1, r: 10 },
    { c: 18, r: 10 }
  ];

  var FLUORESCENT_LAMPS = [
    { x: 5.5 * TILE, y: 2.5 * TILE, phase: 0.4 },
    { x: 14.5 * TILE, y: 2.5 * TILE, phase: 2.1 },
    { x: 5.5 * TILE, y: 5.5 * TILE, phase: 1.3 },
    { x: 14.5 * TILE, y: 5.5 * TILE, phase: 3.7 },
    { x: 4.0 * TILE, y: 9.5 * TILE, phase: 0.9 },
    { x: 10.0 * TILE, y: 9.5 * TILE, phase: 4.5 },
    { x: 16.0 * TILE, y: 9.5 * TILE, phase: 2.8 },
    { x: 6.5 * TILE, y: 15.5 * TILE, phase: 5.1 },
    { x: 13.5 * TILE, y: 15.5 * TILE, phase: 1.7 },
    { x: 4.5 * TILE, y: 18.5 * TILE, phase: 3.3 },
    { x: 15.5 * TILE, y: 18.5 * TILE, phase: 0.2 }
  ];

  // DOM References
  var dom = {};
  var canvas = null;
  var ctx = null;
  var mapCanvas = null;
  var lightCanvas = null;
  var lightCtx = null;

  var viewW = 360;
  var viewH = 500;

  // Persistent save data
  var saveData = {
    wins: 0,
    hardWins: 0,
    deaths: 0,
    loreFound: [],
    muted: false
  };

  // Game State
  var mode = 'start'; // start | playing | paused | lore | gameover | victory
  var hardMode = false;
  var elapsedTime = 0;
  var lastFrameTime = 0;
  var rafId = null;

  var mapGrid = [];
  var fuses = [];
  var hidingSpots = [];
  var loreItems = [];
  var elevatorPos = { x: 16.5 * TILE, y: 19.5 * TILE };
  var beds = [];

  var player = {
    x: 0,
    y: 0,
    angle: -Math.PI / 2,
    radius: 9,
    hiding: false,
    hideSpot: null,
    stepTimer: 0,
    channelingFuse: null,
    fuseSparkTimer: 0
  };

  var monster = {
    x: 0,
    y: 0,
    angle: Math.PI / 2,
    radius: 10,
    state: 'PATROL', // PATROL | INVESTIGATE | CHASE
    targetX: 0,
    targetY: 0,
    path: [],
    pathTimer: 0,
    waitTimer: 0,
    scanDir: 1,
    lostSightTimer: 0,
    stepTimer: 0,
    walkPhase: 0,
    sawPlayerHide: false,
    lastPatrolIdx: 0,
    alertCooldown: 0
  };

  var camera = { x: 0, y: 0 };

  // Input state
  var keys = {};
  var stick = {
    active: false,
    pointerId: null,
    originX: 0,
    originY: 0,
    currX: 0,
    currY: 0,
    dx: 0,
    dy: 0
  };
  var isSightJackHeld = false;
  var sightJackDuration = 0;
  var sightJackSelfShocked = false;
  var isActionHeld = false;
  var currentPrompt = null;

  // Audio / atmospheric timers
  var heartbeatTimer = 0;
  var chimeTimer = 18;
  var vocalTimer = 8.5;
  var falseCueTimer = 16;
  var currentTension = 0;
  var toastTimer = 0;
  var scareFlashTimer = 0;
  var elevatorUnlocked = false;
  var runLoreCount = 0;
  var runFusesDone = 0;
  var radarPulseBoost = 0;

  // Shared HorrorFX & HorrorMic engines
  var darkAdapt = (window.HorrorFX && typeof window.HorrorFX.createDarkAdaptation === 'function')
    ? window.HorrorFX.createDarkAdaptation()
    : null;
  var darkAdaptTint = 'spark';
  var micSensor = (window.HorrorMic && typeof window.HorrorMic.create === 'function')
    ? window.HorrorMic.create()
    : null;
  var micSpikeFlashTimer = 0;

  function loadSave() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          saveData.wins = Number(parsed.wins) || 0;
          saveData.hardWins = Number(parsed.hardWins) || 0;
          saveData.deaths = Number(parsed.deaths) || 0;
          saveData.muted = !!parsed.muted;
          if (Array.isArray(parsed.loreFound)) {
            saveData.loreFound = parsed.loreFound.filter(function (id) {
              return id === 1 || id === 2 || id === 3;
            });
          }
        }
      }
    } catch (e) {}
  }

  function writeSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (e) {}
  }

  function formatClock() {
    var d = new Date();
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    return hh + ':' + mm;
  }

  function formatDuration(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var rem = s % 60;
    return String(m).padStart(2, '0') + ':' + String(rem).padStart(2, '0');
  }

  function updateClocks() {
    var t = formatClock();
    if (dom.startClock) dom.startClock.textContent = t + ' WIB';
    if (dom.hudClock) dom.hudClock.textContent = t;
  }

  function updateStartScreenMeta() {
    dom.statWins.textContent = 'Lolos: ' + saveData.wins + (saveData.hardWins > 0 ? ' (★' + saveData.hardWins + ')' : '');
    dom.statLore.textContent = 'Rekam Medis: ' + saveData.loreFound.length + '/3';
    dom.statDeaths.textContent = 'Gugur: ' + saveData.deaths;

    var hour = new Date().getHours();
    var msg = '';
    if (saveData.deaths > 0 && saveData.wins === 0) {
      msg = 'Arsip mencatat kau sudah gugur ' + saveData.deaths + ' kali di Bangsal 13. Jangan biarkan dia melihat punggungmu lagi.';
    } else if (saveData.wins > 0) {
      msg = 'Kau pernah selamat dari Bangsal 13... kenapa matamu masih ingin mengintip lewat matanya?';
    } else if (hour >= 22 || hour < 5) {
      msg = 'Jam menunjukkan ' + formatClock() + ' WIB — jam jaga shift malam Bangsal 13 baru saja dimulai.';
    } else {
      msg = 'Pintu tangga darurat terkunci dari luar. Hanya Lift Darurat yang masih bisa turun.';
    }
    dom.startMetaMsg.textContent = msg;
  }

  function syncMuteUI() {
    if (window.HospitalAudio) {
      window.HospitalAudio.setMuted(saveData.muted);
    }
    if (dom.btnMute) {
      dom.btnMute.textContent = saveData.muted ? '🔇' : '🔊';
    }
  }

  function showToast(text, isWarn, duration) {
    dom.toastBanner.textContent = text;
    dom.toastBanner.classList.remove('hidden', 'warn');
    if (isWarn) dom.toastBanner.classList.add('warn');
    toastTimer = duration || 3.4;
  }

  function getRoomName(x, y) {
    var c = Math.floor(x / TILE);
    var r = Math.floor(y / TILE);
    if (r <= 4) return 'RUANG BEDAH UTARA';
    if (r === 5) return 'KORIDOR UTARA';
    if (r >= 6 && r <= 14) {
      if (c <= 1) return 'KORIDOR BARAT';
      if (c >= 18) return 'KORIDOR TIMUR';
      if (c >= 2 && c <= 5) return 'BANGSAL A (RAWAT INAP)';
      if (c >= 14 && c <= 17) return 'BANGSAL B (ISOLASI)';
      return 'POS PERAWAT';
    }
    if (r === 15) return 'KORIDOR SELATAN';
    if (c <= 7) return 'KAMAR MAYAT';
    if (c >= 12) return 'LOBI LIFT DARURAT';
    return 'KORIDOR SELATAN';
  }

  function isWallTile(c, r) {
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return true;
    return mapGrid[r][c] === '#';
  }

  function isSolidTile(c, r) {
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return true;
    var ch = mapGrid[r][c];
    return ch === '#' || ch === 'B';
  }

  function parseMap() {
    mapGrid = [];
    fuses = [];
    hidingSpots = [];
    loreItems = [];
    beds = [];

    for (var r = 0; r < ROWS; r++) {
      var rowArr = MAP_ROWS[r].split('');
      mapGrid.push(rowArr);
      for (var c = 0; c < COLS; c++) {
        var ch = rowArr[c];
        var cx = (c + 0.5) * TILE;
        var cy = (r + 0.5) * TILE;

        if (ch === 'P') {
          player.x = cx;
          player.y = cy;
          rowArr[c] = ',';
        } else if (ch === 'M') {
          monster.x = cx;
          monster.y = cy;
          rowArr[c] = ',';
        } else if (ch === '1' || ch === '2' || ch === '3') {
          fuses.push({
            id: Number(ch),
            c: c,
            r: r,
            x: cx,
            y: cy,
            progress: 0,
            fixed: false
          });
          rowArr[c] = ',';
        } else if (ch === 'H') {
          hidingSpots.push({
            c: c,
            r: r,
            x: cx,
            y: cy
          });
          rowArr[c] = ',';
        } else if (ch === 'A' || ch === 'D' || ch === 'G') {
          var lid = ch === 'A' ? 1 : (ch === 'D' ? 2 : 3);
          loreItems.push({
            id: lid,
            c: c,
            r: r,
            x: cx,
            y: cy,
            collected: false
          });
          rowArr[c] = ',';
        } else if (ch === 'E') {
          elevatorPos = { x: cx, y: cy, c: c, r: r };
          rowArr[c] = ',';
        } else if (ch === 'B') {
          beds.push({ c: c, r: r, x: cx, y: cy });
        }
      }
    }
  }

  // Pre-render static hospital floor & walls onto offscreen canvas for 60 FPS potato-phone speed
  function buildStaticMapCanvas() {
    mapCanvas = document.createElement('canvas');
    mapCanvas.width = WORLD_W;
    mapCanvas.height = WORLD_H;
    var mctx = mapCanvas.getContext('2d');

    mctx.fillStyle = '#070c0b';
    mctx.fillRect(0, 0, WORLD_W, WORLD_H);

    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var ch = mapGrid[r][c];
        var x = c * TILE;
        var y = r * TILE;

        if (ch === '#') {
          // Hospital concrete wall with dark teal trim
          mctx.fillStyle = '#121c1a';
          mctx.fillRect(x, y, TILE, TILE);
          mctx.fillStyle = '#1c2b27';
          mctx.fillRect(x + 1, y + 1, TILE - 2, 7);
          mctx.strokeStyle = '#090e0d';
          mctx.lineWidth = 1;
          mctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
        } else {
          // Floor tiles: corridor vs ward slight tint
          var isWard = ch === ',' || ch === 'B';
          var checker = ((r + c) % 2 === 0);
          if (isWard) {
            mctx.fillStyle = checker ? '#1a2522' : '#16201d';
          } else {
            mctx.fillStyle = checker ? '#202b28' : '#1b2522';
          }
          mctx.fillRect(x, y, TILE, TILE);

          // Subtle tile grout lines
          mctx.strokeStyle = 'rgba(6, 12, 10, 0.45)';
          mctx.lineWidth = 1;
          mctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);

          // Procedural grime / dried stain speckles (deterministic)
          var seed = ((r * 37 + c * 73) % 19);
          if (seed === 0 || seed === 5) {
            mctx.fillStyle = 'rgba(10, 16, 14, 0.35)';
            mctx.fillRect(x + 5, y + 8, 9, 6);
          }
          if (seed === 11 && (r <= 3 || r >= 17)) {
            // Faint dried crimson stain near morgue & operating room
            mctx.fillStyle = 'rgba(95, 22, 26, 0.32)';
            mctx.beginPath();
            mctx.arc(x + 16, y + 16, 7, 0, Math.PI * 2);
            mctx.fill();
          }
        }
      }
    }

    // Subtle stenciled floor room markings
    mctx.font = 'bold 9px monospace';
    mctx.textAlign = 'center';
    mctx.fillStyle = 'rgba(140, 178, 160, 0.22)';
    mctx.fillText('KAMAR MAYAT', 4.5 * TILE, 17.6 * TILE);
    mctx.fillText('LIFT DARURAT', 15.5 * TILE, 17.6 * TILE);
    mctx.fillText('BANGSAL A', 4.0 * TILE, 7.6 * TILE);
    mctx.fillText('POS PERAWAT', 10.0 * TILE, 7.6 * TILE);
    mctx.fillText('BANGSAL B', 16.0 * TILE, 7.6 * TILE);
    mctx.fillText('RUANG BEDAH', 10.0 * TILE, 1.7 * TILE);

    // Draw hospital beds / autopsy tables / nurse counter cleanly on static layer
    beds.forEach(function (b) {
      var bx = b.c * TILE;
      var by = b.r * TILE;
      if (b.r === 8 && (b.c === 9 || b.c === 10)) {
        // Nurse station counter
        mctx.fillStyle = '#2f3d38';
        mctx.fillRect(bx + 2, by + 4, TILE - 4, TILE - 8);
        mctx.strokeStyle = '#536b63';
        mctx.strokeRect(bx + 2.5, by + 4.5, TILE - 5, TILE - 9);
      } else {
        // Metal hospital bed / autopsy table
        mctx.fillStyle = '#283633';
        mctx.fillRect(bx + 4, by + 3, TILE - 8, TILE - 6);
        mctx.fillStyle = '#6f8079';
        mctx.fillRect(bx + 6, by + 5, TILE - 12, TILE - 10);
        // Pillow
        mctx.fillStyle = '#a3b2ac';
        mctx.fillRect(bx + 8, by + 6, TILE - 16, 6);
        // Creepy stain on bed in morgue/operating room
        if (b.r <= 3 || b.r >= 17) {
          mctx.fillStyle = 'rgba(115, 25, 30, 0.45)';
          mctx.fillRect(bx + 10, by + 15, 10, 7);
        }
      }
    });

    // Bake procedural PS1 hospital grunge directly onto static floorplan (0 runtime cost!)
    if (window.HorrorFX && typeof window.HorrorFX.applyGrunge === 'function') {
      window.HorrorFX.applyGrunge(mctx, 0, 0, WORLD_W, WORLD_H, 'tile', 0.34, 13);
      window.HorrorFX.applyGrunge(mctx, 0, 0, WORLD_W, WORLD_H, 'plaster', 0.28, 98);
      window.HorrorFX.applyGrunge(mctx, 0, 0, WORLD_W, 5 * TILE, 'rust', 0.20, 31);
      window.HorrorFX.applyGrunge(mctx, 0, 16 * TILE, WORLD_W, 6 * TILE, 'rust', 0.20, 47);
    }
  }

  function resizeCanvas() {
    var rect = dom.stageWrap.getBoundingClientRect();
    var w = Math.max(240, rect.width || 360);
    var h = Math.max(280, rect.height || 500);
    viewW = 360;
    viewH = Math.max(340, Math.min(580, Math.round(360 * (h / w))));

    if (canvas.width !== viewW || canvas.height !== viewH) {
      canvas.width = viewW;
      canvas.height = viewH;
      lightCanvas = document.createElement('canvas');
      lightCanvas.width = viewW;
      lightCanvas.height = viewH;
      lightCtx = lightCanvas.getContext('2d');
    }
  }

  // Geometry & Ray helpers
  function dist(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  function normalizeAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function lerpAngle(a, b, t) {
    var diff = normalizeAngle(b - a);
    return a + diff * Math.min(1, t);
  }

  function moveWithCollision(ent, dx, dy) {
    var r = ent.radius;
    var nx = ent.x + dx;
    if (
      !isSolidTile(Math.floor((nx - r) / TILE), Math.floor((ent.y - r) / TILE)) &&
      !isSolidTile(Math.floor((nx + r) / TILE), Math.floor((ent.y - r) / TILE)) &&
      !isSolidTile(Math.floor((nx - r) / TILE), Math.floor((ent.y + r) / TILE)) &&
      !isSolidTile(Math.floor((nx + r) / TILE), Math.floor((ent.y + r) / TILE))
    ) {
      ent.x = nx;
    }

    var ny = ent.y + dy;
    if (
      !isSolidTile(Math.floor((ent.x - r) / TILE), Math.floor((ny - r) / TILE)) &&
      !isSolidTile(Math.floor((ent.x + r) / TILE), Math.floor((ny - r) / TILE)) &&
      !isSolidTile(Math.floor((ent.x - r) / TILE), Math.floor((ny + r) / TILE)) &&
      !isSolidTile(Math.floor((ent.x + r) / TILE), Math.floor((ny + r) / TILE))
    ) {
      ent.y = ny;
    }
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    var d = dist(x1, y1, x2, y2);
    var steps = Math.ceil(d / 8);
    if (steps <= 1) return true;
    var stepX = (x2 - x1) / steps;
    var stepY = (y2 - y1) / steps;
    for (var i = 1; i < steps; i++) {
      var px = x1 + stepX * i;
      var py = y1 + stepY * i;
      if (isWallTile(Math.floor(px / TILE), Math.floor(py / TILE))) {
        return false;
      }
    }
    return true;
  }

  // Fast raycast against walls (#) returning hit distance, side, and wall tex coordinate
  function castWallRay(ox, oy, angle, maxDist) {
    var cos = Math.cos(angle);
    var sin = Math.sin(angle);
    var mapX = Math.floor(ox / TILE);
    var mapY = Math.floor(oy / TILE);

    var deltaDistX = Math.abs(cos) < 1e-6 ? 1e9 : Math.abs(TILE / cos);
    var deltaDistY = Math.abs(sin) < 1e-6 ? 1e9 : Math.abs(TILE / sin);

    var stepX = cos < 0 ? -1 : 1;
    var stepY = sin < 0 ? -1 : 1;

    var sideDistX = cos < 0
      ? ((ox / TILE - mapX) * deltaDistX)
      : ((mapX + 1.0 - ox / TILE) * deltaDistX);
    var sideDistY = sin < 0
      ? ((oy / TILE - mapY) * deltaDistY)
      : ((mapY + 1.0 - oy / TILE) * deltaDistY);

    var side = 0;
    var d = 0;

    for (var i = 0; i < 42; i++) {
      if (sideDistX < sideDistY) {
        d = sideDistX;
        sideDistX += deltaDistX;
        mapX += stepX;
        side = 0;
      } else {
        d = sideDistY;
        sideDistY += deltaDistY;
        mapY += stepY;
        side = 1;
      }
      if (d >= maxDist) {
        return { dist: maxDist, side: side, hit: false, u: 0 };
      }
      if (isWallTile(mapX, mapY)) {
        var hitX = ox + cos * d;
        var hitY = oy + sin * d;
        var u = side === 0 ? (hitY % TILE) / TILE : (hitX % TILE) / TILE;
        return { dist: Math.max(1, d), side: side, hit: true, u: u };
      }
    }
    return { dist: maxDist, side: side, hit: false, u: 0 };
  }

  // Lightweight BFS grid pathfinder for Suster Tanpa Wajah
  function computePath(startX, startY, goalX, goalY) {
    var sc = Math.max(0, Math.min(COLS - 1, Math.floor(startX / TILE)));
    var sr = Math.max(0, Math.min(ROWS - 1, Math.floor(startY / TILE)));
    var gc = Math.max(0, Math.min(COLS - 1, Math.floor(goalX / TILE)));
    var gr = Math.max(0, Math.min(ROWS - 1, Math.floor(goalY / TILE)));

    if (sc === gc && sr === gr) return [];

    var visited = new Uint8Array(COLS * ROWS);
    var parent = new Int16Array(COLS * ROWS);
    parent.fill(-1);

    var queue = [sr * COLS + sc];
    visited[sr * COLS + sc] = 1;
    var head = 0;
    var goalIdx = gr * COLS + gc;
    var found = false;
    var dirs = [1, -1, COLS, -COLS];

    while (head < queue.length) {
      var cur = queue[head++];
      if (cur === goalIdx) {
        found = true;
        break;
      }
      var cc = cur % COLS;
      var cr = (cur - cc) / COLS;

      for (var i = 0; i < 4; i++) {
        var next = cur + dirs[i];
        var nc = next % COLS;
        var nr = (next - nc) / COLS;
        if (Math.abs(nc - cc) + Math.abs(nr - cr) !== 1) continue;
        if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
        if (visited[next]) continue;
        if (isSolidTile(nc, nr)) continue;
        visited[next] = 1;
        parent[next] = cur;
        queue.push(next);
      }
    }

    if (!found) return [];

    var path = [];
    var step = goalIdx;
    while (step !== -1 && step !== sr * COLS + sc) {
      var pc = step % COLS;
      var pr = (step - pc) / COLS;
      path.push({ x: (pc + 0.5) * TILE, y: (pr + 0.5) * TILE });
      step = parent[step];
    }
    path.reverse();
    return path;
  }

  function getMonsterRel3D() {
    var dx = monster.x - player.x;
    var dy = monster.y - player.y;
    var fx = Math.cos(player.angle);
    var fy = Math.sin(player.angle);
    var rx = -fy;
    var ry = fx;
    var localRight = dx * rx + dy * ry;
    var localForward = dx * fx + dy * fy;
    var relX = Math.max(-3.5, Math.min(3.5, localRight / 85));
    var relZ = Math.max(-3.5, Math.min(3.5, -localForward / 85));
    return { x: relX, z: relZ };
  }

  function alertMonsterAt(tx, ty, chaseImmediately) {
    monster.targetX = tx;
    monster.targetY = ty;
    monster.path = computePath(monster.x, monster.y, tx, ty);
    monster.waitTimer = 0;
    if (chaseImmediately) {
      if (monster.state !== 'CHASE') {
        // Suck hospital room sound into vacuum silence right as Suster enters CHASE!
        window.HospitalAudio.triggerVacuumSilence(1.2);
        if (monster.alertCooldown <= 0) {
          var rel = getMonsterRel3D();
          window.HospitalAudio.playSpotScare();
          window.HospitalAudio.playVocalHorror('guttural_groan', rel.x, 0, rel.z, 0.9);
          window.HospitalAudio.haptic([70, 40, 120], 'lg');
          scareFlashTimer = 0.24;
          monster.alertCooldown = 3.0;
        }
      }
      monster.state = 'CHASE';
      monster.lostSightTimer = 0;
    } else if (monster.state !== 'CHASE') {
      monster.state = 'INVESTIGATE';
    }
  }

  function pickNextPatrol() {
    var idx = Math.floor(Math.random() * PATROL_POINTS.length);
    if (idx === monster.lastPatrolIdx) {
      idx = (idx + 3) % PATROL_POINTS.length;
    }
    monster.lastPatrolIdx = idx;
    var pt = PATROL_POINTS[idx];
    monster.targetX = (pt.c + 0.5) * TILE;
    monster.targetY = (pt.r + 0.5) * TILE;
    monster.path = computePath(monster.x, monster.y, monster.targetX, monster.targetY);
  }

  function resetGame() {
    parseMap();
    buildStaticMapCanvas();
    resizeCanvas();

    elapsedTime = 0;
    runFusesDone = 0;
    runLoreCount = 0;
    elevatorUnlocked = false;
    isSightJackHeld = false;
    sightJackDuration = 0;
    sightJackSelfShocked = false;
    isActionHeld = false;
    currentPrompt = null;
    heartbeatTimer = 0.6;
    chimeTimer = 14 + Math.random() * 12;
    vocalTimer = 7.5 + Math.random() * 5;
    falseCueTimer = 14 + Math.random() * 12;
    currentTension = 0.12;
    scareFlashTimer = 0;
    radarPulseBoost = 0;
    micSpikeFlashTimer = 0;
    syncMicUI();

    player.angle = -Math.PI / 2;
    player.hiding = false;
    player.hideSpot = null;
    player.channelingFuse = null;
    player.stepTimer = 0;

    monster.angle = Math.PI / 2;
    monster.state = 'PATROL';
    monster.waitTimer = 0.8;
    monster.lostSightTimer = 0;
    monster.stepTimer = 0.4;
    monster.walkPhase = 0;
    monster.sawPlayerHide = false;
    monster.alertCooldown = 0;
    pickNextPatrol();

    camera.x = player.x - viewW / 2;
    camera.y = player.y - viewH / 2;

    dom.hudHardBadge.classList.toggle('hidden', !hardMode);
    dom.hideOverlay.classList.add('hidden');
    dom.sjOverlay.classList.add('hidden');
    dom.fuseProgressWrap.classList.add('hidden');
    dom.btnSightjack.classList.remove('active');
    updateHudCounts();
    updateRadar(0, 0, 0, 0);

    showToast('Bangsal 13 — Pasang 3 Sekring Listrik untuk menyalakan Lift Darurat.', false, 4.5);
  }

  function updateHudCounts() {
    dom.hudFuses.textContent = '⚡ SEKRING ' + runFusesDone + '/3';
    dom.hudFuses.classList.toggle('ready', elevatorUnlocked);
    dom.hudLore.textContent = '📄 ' + saveData.loreFound.length + '/3';
    dom.helpLoreProgress.textContent = 'Rekam Medis ditemukan: ' + saveData.loreFound.length + '/3';
  }

  function startGame() {
    window.HospitalAudio.init();
    syncMuteUI();
    window.HospitalAudio.setPaused(false);
    resetGame();
    mode = 'playing';

    dom.screenStart.classList.add('hidden');
    dom.screenGameover.classList.add('hidden');
    dom.screenVictory.classList.add('hidden');
    dom.modalHelp.classList.add('hidden');
    dom.modalLore.classList.add('hidden');
    dom.hudTop.classList.remove('hidden');
    dom.controlsDeck.classList.remove('hidden');
    resizeCanvas();
  }

  function syncMicUI() {
    var active = !!(micSensor && micSensor.isEnabled());
    if (dom.btnMicToggle) {
      dom.btnMicToggle.classList.toggle('active', active);
    }
    if (dom.micToggleText) {
      dom.micToggleText.textContent = active
        ? '🎙️ MODE MIKROFON: AKTIF (SUARAMU DIDENGAR)'
        : '🎙️ MODE MIKROFON: MATI (OPSIONAL)';
    }
    if (dom.hudMicIndicator) {
      dom.hudMicIndicator.classList.toggle('hidden', !active);
      if (!active) dom.hudMicIndicator.classList.remove('spiked');
    }
  }

  function setPausedState(showModal) {
    if (mode !== 'playing') return;
    mode = 'paused';
    releaseHeldInputs();
    window.HospitalAudio.setSightJack(false, 0);
    window.HospitalAudio.setInfrasound(0);
    window.HospitalAudio.setPaused(true);
    if (showModal) {
      dom.modalHelp.classList.remove('hidden');
    }
  }

  function resumeGame() {
    if (mode !== 'paused') return;
    mode = 'playing';
    dom.modalHelp.classList.add('hidden');
    window.HospitalAudio.setPaused(false);
    lastFrameTime = performance.now();
  }

  function openLoreModal(item) {
    var note = LORE_NOTES[item.id];
    if (!note) return;
    item.collected = true;
    runLoreCount++;
    if (saveData.loreFound.indexOf(item.id) === -1) {
      saveData.loreFound.push(item.id);
      writeSave();
    }
    updateHudCounts();
    window.HospitalAudio.playPaperRustle();

    releaseHeldInputs();
    window.HospitalAudio.setSightJack(false, 0);
    mode = 'lore';
    dom.loreCode.textContent = note.code;
    dom.loreDate.textContent = note.date;
    dom.loreTitle.textContent = note.title;
    dom.loreBody.textContent = note.body;
    dom.modalLore.classList.remove('hidden');
  }

  function closeLoreModal() {
    if (mode !== 'lore') return;
    dom.modalLore.classList.add('hidden');
    mode = 'playing';
    lastFrameTime = performance.now();
  }

  function triggerGameOver(reason) {
    mode = 'gameover';
    releaseHeldInputs();
    window.HospitalAudio.setSightJack(false, 0);
    window.HospitalAudio.setInfrasound(0);
    window.HospitalAudio.playDeathScare();
    window.HospitalAudio.playVocalHorror('shriek_scare', 0, 0, -0.25, 1.0);
    window.HospitalAudio.haptic([120, 40, 180, 40, 240], 'lg');

    saveData.deaths++;
    writeSave();
    updateStartScreenMeta();

    dom.deathReason.textContent = reason;
    dom.deathStats.innerHTML =
      '<div>Mode: <strong>' + (hardMode ? 'Shift Malam Ekstrem' : 'Normal') + '</strong></div>' +
      '<div>Sekring Terpasang: <strong>' + runFusesDone + '/3</strong></div>' +
      '<div>Rekam Medis: <strong>' + saveData.loreFound.length + '/3</strong></div>' +
      '<div>Waktu Bertahan: <strong>' + formatDuration(elapsedTime) + '</strong></div>';

    var revealed = false;
    function revealGameOver() {
      if (revealed) return;
      revealed = true;
      dom.scareFlash.classList.add('hidden');
      dom.screenGameover.classList.remove('hidden');
    }

    if (window.HorrorFX && typeof window.HorrorFX.triggerCinematicScare === 'function') {
      window.HorrorFX.triggerCinematicScare({
        kind: 'kuntilanak',
        durationMs: 800,
        onDone: revealGameOver
      });
      setTimeout(revealGameOver, 950);
    } else {
      dom.scareFlash.classList.remove('hidden');
      setTimeout(revealGameOver, 340);
    }
  }

  function triggerVictory() {
    mode = 'victory';
    releaseHeldInputs();
    window.HospitalAudio.setSightJack(false, 0);
    window.HospitalAudio.setInfrasound(0);
    window.HospitalAudio.playElevatorEscape();
    window.HospitalAudio.haptic([50, 60, 100], 'sm');

    saveData.wins++;
    if (hardMode) saveData.hardWins++;
    writeSave();
    updateStartScreenMeta();

    dom.victoryKicker.textContent = hardMode
      ? 'SHIFT MALAM EKSTREM SELESAI — LANTAI DASAR'
      : 'LIFT DARURAT TERBUKA — LANTAI DASAR';
    dom.victoryStats.innerHTML =
      '<div>Mode: <strong>' + (hardMode ? 'Shift Malam Ekstrem ★' : 'Normal') + '</strong></div>' +
      '<div>Waktu Kabur: <strong>' + formatDuration(elapsedTime) + '</strong></div>' +
      '<div>Rekam Medis: <strong>' + saveData.loreFound.length + '/3</strong></div>' +
      '<div>Total Lolos: <strong>' + saveData.wins + ' kali</strong></div>';

    dom.screenVictory.classList.remove('hidden');
  }

  function releaseHeldInputs() {
    isSightJackHeld = false;
    isActionHeld = false;
    stick.active = false;
    stick.pointerId = null;
    stick.dx = 0;
    stick.dy = 0;
    player.channelingFuse = null;
    dom.btnSightjack.classList.remove('active');
    dom.btnAction.classList.remove('active');
    dom.sjOverlay.classList.add('hidden');
    dom.fuseProgressWrap.classList.add('hidden');
  }

  // Contextual nearby interactive prompt detection
  function evaluateContextualAction() {
    if (player.hiding) {
      currentPrompt = {
        type: 'unhide',
        icon: '🚪',
        label: 'KELUAR TIRAI',
        sub: 'KEMBALI KE LORONG',
        style: 'ready'
      };
      return;
    }

    // 1. Unlocked Elevator
    if (elevatorUnlocked && dist(player.x, player.y, elevatorPos.x, elevatorPos.y) < 38) {
      currentPrompt = {
        type: 'elevator',
        icon: '🛗',
        label: 'BUKA LIFT DARURAT',
        sub: 'KABUR DARI BANGSAL 13',
        style: 'ready'
      };
      return;
    }

    // 2. Unfixed Fuse Box
    for (var i = 0; i < fuses.length; i++) {
      var f = fuses[i];
      if (!f.fixed && dist(player.x, player.y, f.x, f.y) < 38) {
        currentPrompt = {
          type: 'fuse',
          target: f,
          icon: '⚡',
          label: 'PASANG SEKRING',
          sub: 'TAHAN 2 DETIK',
          style: 'ready-amber'
        };
        return;
      }
    }

    // 3. Medical Lore Note
    for (var j = 0; j < loreItems.length; j++) {
      var item = loreItems[j];
      if (!item.collected && dist(player.x, player.y, item.x, item.y) < 34) {
        currentPrompt = {
          type: 'lore',
          target: item,
          icon: '📄',
          label: 'BACA REKAM MEDIS',
          sub: 'ARSIP BANGSAL 13',
          style: 'ready'
        };
        return;
      }
    }

    // 4. Hiding Spot (Curtain / Bed)
    for (var k = 0; k < hidingSpots.length; k++) {
      var h = hidingSpots[k];
      if (dist(player.x, player.y, h.x, h.y) < 34) {
        currentPrompt = {
          type: 'hide',
          target: h,
          icon: '🛏️',
          label: 'SEMBUNYI',
          sub: 'BALIK TIRAI / RANJANG',
          style: 'ready'
        };
        return;
      }
    }

    // 5. Locked Elevator hint
    if (!elevatorUnlocked && dist(player.x, player.y, elevatorPos.x, elevatorPos.y) < 38) {
      currentPrompt = {
        type: 'locked_elevator',
        icon: '🔒',
        label: 'LIFT MATI (' + runFusesDone + '/3)',
        sub: 'BUTUH 3 SEKRING LISTRIK',
        style: ''
      };
      return;
    }

    currentPrompt = null;
  }

  function syncActionButtonUI() {
    dom.btnAction.classList.remove('ready', 'ready-amber');
    if (!currentPrompt) {
      dom.btnAction.disabled = true;
      dom.btnActionIcon.textContent = '✋';
      dom.btnActionLabel.textContent = 'DEKATI OBJEK';
      dom.btnActionSub.textContent = 'SEKRING / TIRAI / LIFT';
      return;
    }

    dom.btnActionIcon.textContent = currentPrompt.icon;
    dom.btnActionLabel.textContent = currentPrompt.label;
    dom.btnActionSub.textContent = currentPrompt.sub;

    if (currentPrompt.type === 'locked_elevator') {
      dom.btnAction.disabled = true;
    } else {
      dom.btnAction.disabled = false;
      if (currentPrompt.style) {
        dom.btnAction.classList.add(currentPrompt.style);
      }
    }
  }

  function triggerActionPress() {
    if (mode !== 'playing' || !currentPrompt) return;
    if (currentPrompt.type === 'hide') {
      player.hiding = true;
      player.hideSpot = currentPrompt.target;
      player.x = currentPrompt.target.x;
      player.y = currentPrompt.target.y;
      window.HospitalAudio.playHideToggle(true);
      dom.hideOverlay.classList.remove('hidden');

      // Did Suster directly witness you enter hiding?
      var dM = dist(player.x, player.y, monster.x, monster.y);
      if (monster.state === 'CHASE' && dM < 155 && hasLineOfSight(monster.x, monster.y, player.x, player.y)) {
        monster.sawPlayerHide = true;
        showToast('Dia melihatmu masuk ke balik tirai!', true, 2.8);
      } else {
        monster.sawPlayerHide = false;
      }
    } else if (currentPrompt.type === 'unhide') {
      player.hiding = false;
      player.hideSpot = null;
      monster.sawPlayerHide = false;
      window.HospitalAudio.playHideToggle(false);
      dom.hideOverlay.classList.add('hidden');
    } else if (currentPrompt.type === 'lore') {
      openLoreModal(currentPrompt.target);
    } else if (currentPrompt.type === 'elevator') {
      triggerVictory();
    } else if (currentPrompt.type === 'fuse') {
      isActionHeld = true;
      player.channelingFuse = currentPrompt.target;
      dom.btnAction.classList.add('active');
    }
  }

  function releaseActionPress() {
    isActionHeld = false;
    player.channelingFuse = null;
    dom.btnAction.classList.remove('active');
    dom.fuseProgressWrap.classList.add('hidden');
  }

  function setSightJackActive(active) {
    if (mode !== 'playing') {
      isSightJackHeld = false;
      return;
    }
    if (active && !isSightJackHeld) {
      isSightJackHeld = true;
      sightJackSelfShocked = false;
      player.channelingFuse = null;
      isActionHeld = false;
      dom.fuseProgressWrap.classList.add('hidden');
      dom.btnSightjack.classList.add('active');
      dom.sjOverlay.classList.remove('hidden');
      window.HospitalAudio.haptic(28, 'sm');
    } else if (!active && isSightJackHeld) {
      isSightJackHeld = false;
      dom.btnSightjack.classList.remove('active');
      dom.sjOverlay.classList.add('hidden');
      window.HospitalAudio.setSightJack(false, 0);
      // Real human eye dark adaptation when snapping back from crimson Sight-Jack to dark corridor
      if (darkAdapt) {
        darkAdaptTint = 'sightjack';
        darkAdapt.triggerFlash(0.56);
      }
    }
  }

  function updateRadar(top, bottom, left, right) {
    dom.radarTop.style.opacity = top.toFixed(2);
    dom.radarBottom.style.opacity = bottom.toFixed(2);
    dom.radarLeft.style.opacity = left.toFixed(2);
    dom.radarRight.style.opacity = right.toFixed(2);
  }

  // Main Update Step (strictly clamped dt <= 0.05)
  function update(dt) {
    elapsedTime += dt;
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) dom.toastBanner.classList.add('hidden');
    }
    if (scareFlashTimer > 0) {
      scareFlashTimer -= dt;
      dom.scareFlash.classList.toggle('hidden', scareFlashTimer <= 0);
    }
    if (radarPulseBoost > 0) {
      radarPulseBoost = Math.max(0, radarPulseBoost - dt * 2.2);
    }
    if (monster.alertCooldown > 0) {
      monster.alertCooldown -= dt;
    }
    if (darkAdapt) {
      darkAdapt.update(dt);
    }
    if (micSpikeFlashTimer > 0) {
      micSpikeFlashTimer -= dt;
      if (micSpikeFlashTimer <= 0 && dom.hudMicIndicator) {
        dom.hudMicIndicator.classList.remove('spiked');
      }
    }

    // Distant eerie hospital paging chime
    chimeTimer -= dt;
    if (chimeTimer <= 0) {
      window.HospitalAudio.playPagingChime();
      chimeTimer = 26 + Math.random() * 20;
    }

    // 1. Player Movement (disabled while Sight-Jacking, Hiding, or Channeling Fuse)
    var moveX = 0;
    var moveY = 0;
    if (!isSightJackHeld && !player.hiding && !player.channelingFuse) {
      if (keys.ArrowUp || keys.KeyW) moveY -= 1;
      if (keys.ArrowDown || keys.KeyS) moveY += 1;
      if (keys.ArrowLeft || keys.KeyA) moveX -= 1;
      if (keys.ArrowRight || keys.KeyD) moveX += 1;

      if (stick.active) {
        moveX += stick.dx;
        moveY += stick.dy;
      }

      var mag = Math.hypot(moveX, moveY);
      if (mag > 0.12) {
        var clampedMag = Math.min(1, mag);
        var nx = moveX / mag;
        var ny = moveY / mag;
        var speed = 108 * clampedMag;
        moveWithCollision(player, nx * speed * dt, ny * speed * dt);

        var targetAng = Math.atan2(ny, nx);
        player.angle = lerpAngle(player.angle, targetAng, dt * 11);

        player.stepTimer -= dt * clampedMag;
        if (player.stepTimer <= 0) {
          window.HospitalAudio.playPlayerStep();
          player.stepTimer = 0.36;
          // Fast footsteps close to monster can draw her investigation
          if (clampedMag > 0.85 && dist(player.x, player.y, monster.x, monster.y) < 115 && monster.state === 'PATROL') {
            alertMonsterAt(player.x, player.y, false);
          }
        }
      }
    }

    // 2. Fuse Repair Channeling (2.0s normal, 2.6s Hard Mode)
    if (player.channelingFuse && isActionHeld && !isSightJackHeld) {
      var f = player.channelingFuse;
      if (f.fixed || dist(player.x, player.y, f.x, f.y) > 42) {
        releaseActionPress();
      } else {
        var reqTime = hardMode ? 2.6 : 2.0;
        f.progress = Math.min(1, f.progress + dt / reqTime);
        dom.fuseProgressWrap.classList.remove('hidden');
        dom.fuseProgressFill.style.width = Math.round(f.progress * 100) + '%';

        player.fuseSparkTimer -= dt;
        if (player.fuseSparkTimer <= 0) {
          window.HospitalAudio.playFuseTick();
          player.fuseSparkTimer = 0.34;
          if (darkAdapt) {
            darkAdaptTint = 'spark';
            darkAdapt.triggerFlash(0.36);
          }
          // Electrical sparks can alert monster if nearby
          if (dist(player.x, player.y, monster.x, monster.y) < (hardMode ? 240 : 185)) {
            alertMonsterAt(f.x, f.y, false);
          }
        }

        if (f.progress >= 1) {
          f.fixed = true;
          runFusesDone++;
          window.HospitalAudio.playFuseComplete();
          window.HospitalAudio.haptic([40, 30, 60], 'sm');
          if (darkAdapt) {
            darkAdaptTint = 'spark';
            darkAdapt.triggerFlash(0.85);
          }
          releaseActionPress();

          if (runFusesDone >= 3) {
            elevatorUnlocked = true;
            window.HospitalAudio.playElevatorReady();
            showToast('⚡ LISTRIK PULIH! Lift Darurat di selatan telah terbuka!', false, 5.2);
            // Power surge draws monster toward center corridor for thrilling finale
            alertMonsterAt(10 * TILE, 15 * TILE, false);
          } else {
            showToast('Sekring ' + runFusesDone + '/3 terpasang. Suara percikan menggema di lorong...', false, 3.6);
            alertMonsterAt(f.x, f.y, false);
          }
          updateHudCounts();
        }
      }
    }

    // 3. Sight-Jack Psychic Resonance Check
    if (isSightJackHeld) {
      sightJackDuration += dt;
      // Holding Sight-Jack continuously right next to her can faintly attract her
      if (sightJackDuration > (hardMode ? 4.5 : 6.5) && dist(player.x, player.y, monster.x, monster.y) < 150 && !player.hiding) {
        alertMonsterAt(player.x, player.y, false);
      }
    } else {
      sightJackDuration = Math.max(0, sightJackDuration - dt * 2.5);
    }

    // 4. Suster Tanpa Wajah AI
    updateMonsterAI(dt);

    // 5. Contextual action & HUD
    evaluateContextualAction();
    syncActionButtonUI();
    dom.hudRoom.textContent = getRoomName(player.x, player.y);

    // 6. Camera smoothly tracks player
    var targetCamX = Math.max(0, Math.min(WORLD_W - viewW, player.x - viewW / 2));
    var targetCamY = Math.max(0, Math.min(WORLD_H - viewH, player.y - viewH / 2));
    camera.x += (targetCamX - camera.x) * Math.min(1, dt * 8);
    camera.y += (targetCamY - camera.y) * Math.min(1, dt * 8);

    // 7. Audio ambience, stereo heartbeat, HRTF hospital vocals, mic terror & directional edge-glow radar
    var dMonster = dist(player.x, player.y, monster.x, monster.y);
    var proximity = Math.max(0, Math.min(1, 1 - (dMonster - 30) / 290));
    var danger = monster.state === 'CHASE' ? Math.max(0.75, proximity) : proximity * 0.8;
    currentTension = Math.max(0.1, Math.min(1, isSightJackHeld ? Math.max(0.45, danger) : danger));

    // Flicker intensity spikes when monster is nearby
    var flickerAmt = Math.max(0.15, proximity * 0.95);
    window.HospitalAudio.setAmbience(flickerAmt, danger);
    window.HospitalAudio.setInfrasound(currentTension);

    if (isSightJackHeld) {
      window.HospitalAudio.setSightJack(true, danger);
    }

    // HRTF 3D Hospital-Reverb Vocal Horror from Suster's position
    vocalTimer -= dt;
    if (vocalTimer <= 0) {
      var relM = getMonsterRel3D();
      if (dMonster < 95 || (player.hiding && dMonster < 145)) {
        window.HospitalAudio.playVocalHorror('whisper_close', relM.x, 0, relM.z, 0.88);
        vocalTimer = 7.0 + Math.random() * 5.5;
      } else if (dMonster < 195 || monster.state !== 'PATROL') {
        window.HospitalAudio.playVocalHorror('guttural_groan', relM.x, 0, relM.z, 0.82);
        vocalTimer = 8.5 + Math.random() * 6.5;
      } else {
        window.HospitalAudio.playVocalHorror('distant_sob', relM.x, 0, relM.z, 0.78);
        vocalTimer = 11.0 + Math.random() * 9.0;
      }
    }

    // Occasional paranoia False Acoustic Cues in empty wards
    falseCueTimer -= dt;
    if (falseCueTimer <= 0) {
      if (dMonster > 155 && monster.state === 'PATROL') {
        var cueKinds = ['handle', 'step_behind', 'creak'];
        var pickCue = cueKinds[Math.floor(Math.random() * cueKinds.length)];
        window.HospitalAudio.playFalseCue(pickCue);
      }
      falseCueTimer = 14 + Math.random() * 14;
    }

    // Opt-In Microphone Terror Sensor
    if (micSensor && micSensor.isEnabled()) {
      var micSample = micSensor.sample(dt);
      if (dom.hudMicDot) {
        var scaleDot = 0.85 + micSample.level * 0.65;
        dom.hudMicDot.style.transform = 'scale(' + scaleDot.toFixed(2) + ')';
      }
      if (micSample.spiked) {
        micSpikeFlashTimer = 0.65;
        if (dom.hudMicIndicator) dom.hudMicIndicator.classList.add('spiked');

        if (player.hiding) {
          alertMonsterAt(player.x, player.y, false);
          radarPulseBoost = Math.max(radarPulseBoost, 0.9);
          window.HospitalAudio.haptic([35, 25, 45], 'sm');
          showToast('Suaramu terdengar dari balik tirai!', true, 3.2);
        } else if (dMonster < (hardMode ? 245 : 195)) {
          alertMonsterAt(player.x, player.y, false);
          radarPulseBoost = Math.max(radarPulseBoost, 0.8);
          window.HospitalAudio.haptic(30, 'sm');
          showToast('Suaramu memecah sunyi... Suster menoleh ke arahmu!', true, 3.0);
        }
      }
    }

    // Heartbeat synced with proximity & Sight-Jack lock
    if (proximity > 0.2 || monster.state === 'CHASE') {
      heartbeatTimer -= dt;
      if (heartbeatTimer <= 0) {
        var hbIntensity = Math.min(1, 0.25 + danger * 0.75);
        window.HospitalAudio.playHeartbeat(hbIntensity);
        if (danger > 0.65) {
          window.HospitalAudio.haptic(24);
        }
        heartbeatTimer = Math.max(0.42, 1.28 - danger * 0.82);
      }
    }

    // Directional Edge-Glow Audio Radar
    if (dMonster < 310) {
      var dxM = monster.x - player.x;
      var dyM = monster.y - player.y;
      var inv = 1 / Math.max(1, dMonster);
      var nxM = dxM * inv;
      var nyM = dyM * inv;
      var baseStrength = Math.min(1, proximity * 0.85 + radarPulseBoost * 0.45);
      updateRadar(
        Math.max(0, -nyM) * baseStrength,
        Math.max(0, nyM) * baseStrength,
        Math.max(0, -nxM) * baseStrength,
        Math.max(0, nxM) * baseStrength
      );
    } else {
      updateRadar(0, 0, 0, 0);
    }
  }

  function updateMonsterAI(dt) {
    var dPlayer = dist(monster.x, monster.y, player.x, player.y);
    var angToPlayer = Math.atan2(player.y - monster.y, player.x - monster.x);
    var angDiff = Math.abs(normalizeAngle(angToPlayer - monster.angle));

    var sightRange = hardMode ? 205 : 170;
    var sightHalfFov = hardMode ? 0.98 : 0.82;
    var canSeePlayer = false;

    if (dPlayer < sightRange && (angDiff < sightHalfFov || dPlayer < 46)) {
      if (hasLineOfSight(monster.x, monster.y, player.x, player.y)) {
        if (!player.hiding || monster.sawPlayerHide) {
          canSeePlayer = true;
        }
      }
    }

    if (canSeePlayer) {
      alertMonsterAt(player.x, player.y, true);
    } else if (monster.state === 'CHASE') {
      monster.lostSightTimer += dt;
      if (monster.lostSightTimer > (hardMode ? 4.2 : 3.2)) {
        monster.state = 'INVESTIGATE';
        monster.waitTimer = 0;
      }
    }

    // Catch check
    var catchRadius = player.hiding ? (monster.sawPlayerHide ? 26 : 0) : 20;
    if (catchRadius > 0 && dPlayer < catchRadius) {
      var deathMsg = monster.sawPlayerHide
        ? 'Dia merobek tirai tepat di hadapanmu. Kau terlambat bersembunyi.'
        : 'Suster Tanpa Wajah menyeretmu kembali ke Kamar Mayat.';
      triggerGameOver(deathMsg);
      return;
    }

    // Path recomputation during chase
    monster.pathTimer -= dt;
    if (monster.state === 'CHASE' && canSeePlayer && monster.pathTimer <= 0) {
      monster.path = computePath(monster.x, monster.y, player.x, player.y);
      monster.pathTimer = 0.32;
    }

    // Movement speed by state & difficulty
    var speed = hardMode ? 72 : 56;
    if (monster.state === 'INVESTIGATE') speed = hardMode ? 84 : 68;
    if (monster.state === 'CHASE') speed = hardMode ? 104 : 94;

    if (monster.waitTimer > 0) {
      monster.waitTimer -= dt;
      // Creepy head scan left & right while pausing (amazing during Sight-Jack!)
      monster.angle += monster.scanDir * dt * 1.15;
      if (Math.random() < dt * 0.7) monster.scanDir *= -1;

      if (monster.waitTimer <= 0) {
        if (monster.state === 'INVESTIGATE') {
          monster.state = 'PATROL';
        }
        pickNextPatrol();
      }
      return;
    }

    // Follow path waypoint
    var nextPt = monster.path.length > 0 ? monster.path[0] : { x: monster.targetX, y: monster.targetY };
    var dStep = dist(monster.x, monster.y, nextPt.x, nextPt.y);

    if (dStep < 10) {
      if (monster.path.length > 0) {
        monster.path.shift();
      } else {
        // Reached destination — pause and scan corridor
        monster.waitTimer = monster.state === 'INVESTIGATE' ? 3.2 : (1.5 + Math.random() * 1.5);
        monster.scanDir = Math.random() < 0.5 ? 1 : -1;
        return;
      }
    }

    if (monster.path.length > 0) {
      nextPt = monster.path[0];
    }

    var moveAng = Math.atan2(nextPt.y - monster.y, nextPt.x - monster.x);
    monster.angle = lerpAngle(monster.angle, moveAng, dt * 6.5);
    moveWithCollision(monster, Math.cos(moveAng) * speed * dt, Math.sin(moveAng) * speed * dt);

    // Dragging IV-pole limp cadence & stereo footstep sound
    monster.walkPhase += dt * (monster.state === 'CHASE' ? 10 : 6.2);
    monster.stepTimer -= dt;
    if (monster.stepTimer <= 0) {
      monster.stepTimer = monster.state === 'CHASE' ? 0.34 : 0.62;
      if (dPlayer < 360) {
        var pan = Math.max(-1, Math.min(1, (monster.x - player.x) / 180));
        var prox = Math.max(0.08, 1 - dPlayer / 360);
        window.HospitalAudio.playMonsterStep(pan, prox);
        radarPulseBoost = Math.max(radarPulseBoost, prox * 0.8);
      }
    }
  }

  // =========================================================================
  // RENDERER 1: NORMAL VIEW (TOP-DOWN ATMOSPHERIC HOSPITAL FLOORPLAN)
  // =========================================================================
  function renderWorld() {
    ctx.fillStyle = '#040706';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

    // 1. Pre-rendered crisp hospital floorplan
    ctx.drawImage(mapCanvas, 0, 0);

    var now = elapsedTime;
    var dMonster = dist(player.x, player.y, monster.x, monster.y);

    // 2. Hiding Spots (Privacy Curtains)
    for (var i = 0; i < hidingSpots.length; i++) {
      var h = hidingSpots[i];
      var isHere = player.hiding && player.hideSpot === h;
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.strokeStyle = isHere ? '#78d9ab' : '#4a7a68';
      ctx.lineWidth = 2;
      ctx.strokeRect(-11, -11, 22, 22);
      // Curtain folds
      ctx.fillStyle = isHere ? 'rgba(65, 130, 105, 0.55)' : 'rgba(56, 94, 82, 0.38)';
      ctx.fillRect(-10, -10, 20, 20);
      ctx.strokeStyle = 'rgba(180, 225, 205, 0.4)';
      ctx.lineWidth = 1;
      for (var f = -6; f <= 6; f += 4) {
        ctx.beginPath();
        ctx.moveTo(f, -10);
        ctx.lineTo(f + Math.sin(now * 2 + f) * 1.2, 10);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Fuse Boxes (Sekring)
    for (var fi = 0; fi < fuses.length; fi++) {
      var fuse = fuses[fi];
      ctx.save();
      ctx.translate(fuse.x, fuse.y);
      ctx.fillStyle = '#242f2c';
      ctx.fillRect(-10, -10, 20, 20);
      ctx.strokeStyle = fuse.fixed ? '#69e0a2' : '#d49b42';
      ctx.lineWidth = 2;
      ctx.strokeRect(-10, -10, 20, 20);

      // LED indicator + spark flicker
      var ledOn = fuse.fixed || (Math.sin(now * 7 + fuse.id) > 0);
      ctx.fillStyle = fuse.fixed ? '#5ff5a6' : (ledOn ? '#ff414d' : '#59161b');
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Medical Lore Notes (Rekam Medis)
    for (var li = 0; li < loreItems.length; li++) {
      var note = loreItems[li];
      if (note.collected) continue;
      ctx.save();
      ctx.translate(note.x, note.y);
      ctx.rotate(-0.18);
      ctx.fillStyle = '#d4d9cf';
      ctx.fillRect(-6, -8, 12, 16);
      ctx.fillStyle = '#a32e38';
      ctx.fillRect(-4, -5, 8, 2);
      ctx.fillStyle = '#4c5752';
      ctx.fillRect(-4, -1, 7, 1.5);
      ctx.fillRect(-4, 2, 6, 1.5);
      // Faint glint
      var glint = 0.25 + 0.25 * Math.sin(now * 4 + note.id);
      ctx.strokeStyle = 'rgba(230, 245, 235, ' + glint + ')';
      ctx.strokeRect(-8, -10, 16, 20);
      ctx.restore();
    }

    // 5. Lift Darurat
    ctx.save();
    ctx.translate(elevatorPos.x, elevatorPos.y);
    ctx.fillStyle = '#25312e';
    ctx.fillRect(-14, -14, 28, 28);
    ctx.strokeStyle = elevatorUnlocked ? '#69f0aa' : '#6e4548';
    ctx.lineWidth = 2;
    ctx.strokeRect(-14, -14, 28, 28);
    // Double doors seam
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(0, 13);
    ctx.stroke();
    // 3 status LEDs
    for (var led = 0; led < 3; led++) {
      ctx.fillStyle = led < runFusesDone ? '#66f7aa' : '#8a232b';
      ctx.beginPath();
      ctx.arc(-7 + led * 7, -10, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 6. Suster Tanpa Wajah (ONLY visible if inside line-of-sight AND close/in flashlight!)
    var angToM = Math.atan2(monster.y - player.y, monster.x - player.x);
    var inFlashCone = Math.abs(normalizeAngle(angToM - player.angle)) < (hardMode ? 0.52 : 0.66) && dMonster < 205;
    var monsterVisible = !player.hiding && (inFlashCone || dMonster < 60) && hasLineOfSight(player.x, player.y, monster.x, monster.y);

    if (monsterVisible) {
      var ut = (window.HorrorFX && typeof window.HorrorFX.uncannyTime === 'function')
        ? window.HorrorFX.uncannyTime(now, 7)
        : (Math.floor(now * 7) / 7);
      var jx = Math.sin(ut * 31.7) * 1.6;
      var jy = Math.cos(ut * 23.1) * 1.4;
      var headJitter = Math.sin(ut * 17.3) * 0.22;

      ctx.save();
      ctx.translate(monster.x + jx, monster.y + jy);

      // Suffocating chiaroscuro dark shadow halo drowning edges into hospital floor
      var mAura = ctx.createRadialGradient(0, 0, 3, 0, 0, 26);
      mAura.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
      mAura.addColorStop(0.55, 'rgba(6, 2, 4, 0.62)');
      mAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = mAura;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();

      // 7 FPS uncanny ghosting afterimage trail
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.rotate(monster.angle - headJitter * 0.5);
      ctx.fillStyle = '#080507';
      ctx.beginPath();
      ctx.ellipse(-jx * 1.6 - 2, -jy * 1.6, 10, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.rotate(monster.angle + headJitter * 0.35);
      var sway = Math.sin(ut * 9.5) * 2.8;

      // Dragging IV-pole metallic line behind/beside her
      ctx.strokeStyle = '#8b9994';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2, 10);
      ctx.lineTo(-14, 15 + sway * 0.5);
      ctx.stroke();
      ctx.fillStyle = '#b8323e';
      ctx.beginPath();
      ctx.arc(-14, 15 + sway * 0.5, 3, 0, Math.PI * 2);
      ctx.fill();

      // Chiaroscuro soiled pale nurse uniform shoulders
      var uGrad = ctx.createRadialGradient(2, 0, 1, -2, 0, 14);
      uGrad.addColorStop(0, '#bfc7c1');
      uGrad.addColorStop(0.6, '#5c6460');
      uGrad.addColorStop(1, '#090a0a');
      ctx.fillStyle = uGrad;
      ctx.beginPath();
      ctx.ellipse(0, sway * 0.3, 9, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(128, 16, 24, 0.62)';
      ctx.fillRect(-5, -4, 7, 8);

      // Faceless crooked pale head drowned in tangled dark hair (7 FPS twitch)
      ctx.save();
      ctx.rotate(headJitter);
      ctx.fillStyle = '#070808';
      ctx.beginPath();
      ctx.arc(-2.5, 0, 8.2, 0, Math.PI * 2);
      ctx.fill();
      var hGrad = ctx.createRadialGradient(4, -1, 0.5, 2, 0, 6.2);
      hGrad.addColorStop(0, '#cfd4ce');
      hGrad.addColorStop(0.65, '#686d69');
      hGrad.addColorStop(1, '#080909');
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.arc(3, sway * 0.25, 5.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();
    }

    // 7. Player Sprite (hidden subtly when inside curtain)
    if (!player.hiding) {
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.rotate(player.angle);
      // Shoulders
      ctx.fillStyle = '#4e7366';
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      // Head
      ctx.fillStyle = '#d0d9d3';
      ctx.beginPath();
      ctx.arc(1, 0, 5.2, 0, Math.PI * 2);
      ctx.fill();
      // Flashlight tip
      ctx.fillStyle = '#f2dca0';
      ctx.fillRect(6, 3, 5, 2.5);
      ctx.restore();
    }

    ctx.restore();

    // 8. Raycasted Darkness + Flashlight Cone + Flickering Fluorescent Lights
    renderLightingOverlay(now, dMonster);

    // 8b. Subtle emerald direction indicator toward Lift Darurat once all 3 fuses restored
    if (elevatorUnlocked && !player.hiding) {
      var ex = elevatorPos.x - camera.x;
      var ey = elevatorPos.y - camera.y;
      var angE = Math.atan2(ey - (player.y - camera.y), ex - (player.x - camera.x));
      var distE = dist(player.x, player.y, elevatorPos.x, elevatorPos.y);
      if (distE > 70) {
        var indX = (player.x - camera.x) + Math.cos(angE) * 34;
        var indY = (player.y - camera.y) + Math.sin(angE) * 34;
        ctx.save();
        ctx.translate(indX, indY);
        ctx.rotate(angE);
        ctx.fillStyle = 'rgba(110, 245, 175, ' + (0.45 + 0.3 * Math.sin(now * 6)) + ')';
        ctx.beginPath();
        ctx.moveTo(7, 0);
        ctx.lineTo(-4, -4);
        ctx.lineTo(-2, 0);
        ctx.lineTo(-4, 4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // 8c. PS1/Bodycam analog post-FX + human dark adaptation after flash/Sight-Jack
    if (window.HorrorFX && typeof window.HorrorFX.drawPostFX === 'function') {
      window.HorrorFX.drawPostFX(ctx, viewW, viewH, now, currentTension, 'bodycam');
    }
    if (darkAdapt) {
      var fl = darkAdapt.getFlash();
      var tintCol = darkAdaptTint === 'sightjack'
        ? 'rgba(245, 110, 122, ' + (fl * 0.62).toFixed(3) + ')'
        : 'rgba(255, 240, 200, ' + (fl * 0.78).toFixed(3) + ')';
      darkAdapt.draw(ctx, viewW, viewH, tintCol);
    }

    // 9. Virtual Floating Thumb-Stick UI
    if (stick.active) {
      ctx.save();
      ctx.strokeStyle = 'rgba(130, 190, 165, 0.38)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(stick.originX, stick.originY, 38, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(155, 215, 190, 0.45)';
      ctx.beginPath();
      ctx.arc(stick.originX + stick.dx * 32, stick.originY + stick.dy * 32, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function renderLightingOverlay(now, dMonster) {
    lightCtx.globalCompositeOperation = 'source-over';
    lightCtx.fillStyle = hardMode ? 'rgba(2, 5, 4, 0.96)' : 'rgba(3, 7, 6, 0.93)';
    lightCtx.fillRect(0, 0, viewW, viewH);

    var px = player.x - camera.x;
    var py = player.y - camera.y;

    lightCtx.globalCompositeOperation = 'destination-out';

    // 1. Personal soft aura (smaller when hiding)
    var auraR = player.hiding ? 36 : 56;
    var auraGrad = lightCtx.createRadialGradient(px, py, 6, px, py, auraR);
    auraGrad.addColorStop(0, 'rgba(0,0,0,0.92)');
    auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
    lightCtx.fillStyle = auraGrad;
    lightCtx.beginPath();
    lightCtx.arc(px, py, auraR, 0, Math.PI * 2);
    lightCtx.fill();

    // 2. Raycasted Wall-Occluded Flashlight Cone (off while hiding)
    if (!player.hiding) {
      var coneHalf = hardMode ? 0.48 : 0.60;
      var coneDist = hardMode ? 170 : 205;
      var rayCount = 38;

      lightCtx.save();
      lightCtx.beginPath();
      lightCtx.moveTo(px, py);
      for (var i = 0; i <= rayCount; i++) {
        var frac = i / rayCount;
        var ang = player.angle - coneHalf + frac * coneHalf * 2;
        var hit = castWallRay(player.x, player.y, ang, coneDist);
        var hx = (player.x + Math.cos(ang) * hit.dist) - camera.x;
        var hy = (player.y + Math.sin(ang) * hit.dist) - camera.y;
        lightCtx.lineTo(hx, hy);
      }
      lightCtx.closePath();

      var beamGrad = lightCtx.createRadialGradient(px, py, 8, px, py, coneDist);
      beamGrad.addColorStop(0, 'rgba(0,0,0,0.98)');
      beamGrad.addColorStop(0.65, 'rgba(0,0,0,0.82)');
      beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
      lightCtx.fillStyle = beamGrad;
      lightCtx.fill();
      lightCtx.restore();
    }

    // 3. Flickering Corridor Fluorescent Bulbs (disturbed violently when Suster is close!)
    for (var l = 0; l < FLUORESCENT_LAMPS.length; l++) {
      var lamp = FLUORESCENT_LAMPS[l];
      var lx = lamp.x - camera.x;
      var ly = lamp.y - camera.y;
      if (lx < -90 || lx > viewW + 90 || ly < -90 || ly > viewH + 90) continue;

      var dLMonster = dist(lamp.x, lamp.y, monster.x, monster.y);
      var monsterStutter = dLMonster < 145
        ? (Math.sin(now * 34 + lamp.phase * 7) > 0.15 ? 0.85 : 0.08)
        : (Math.sin(now * 5.2 + lamp.phase) > -0.78 ? 0.42 : 0.12);

      var rad = 64;
      var lg = lightCtx.createRadialGradient(lx, ly, 4, lx, ly, rad);
      lg.addColorStop(0, 'rgba(0,0,0,' + (monsterStutter * 0.65) + ')');
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      lightCtx.fillStyle = lg;
      lightCtx.beginPath();
      lightCtx.arc(lx, ly, rad, 0, Math.PI * 2);
      lightCtx.fill();
    }

    // Composite lighting shadow canvas over scene
    ctx.drawImage(lightCanvas, 0, 0);

    // Subtle warm flashlight tint overlay
    if (!player.hiding) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      var warm = ctx.createRadialGradient(
        px + Math.cos(player.angle) * 45,
        py + Math.sin(player.angle) * 45,
        4,
        px + Math.cos(player.angle) * 45,
        py + Math.sin(player.angle) * 45,
        95
      );
      warm.addColorStop(0, 'rgba(185, 215, 190, 0.08)');
      warm.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = warm;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }
  }

  // =========================================================================
  // RENDERER 2: SIGNATURE REAL-TIME 2.5D RAYCASTED MONSTER-EYE SIGHT-JACKING!
  // =========================================================================
  function renderSightJack() {
    var now = elapsedTime;
    var numRays = 90;
    var stripW = viewW / numRays;
    var fov = Math.PI * 0.48;
    var halfFov = fov / 2;
    var maxViewDist = 310;

    // Breathing + limping head sway of Suster Tanpa Wajah
    var bobY = Math.sin(monster.walkPhase) * 8 + Math.sin(now * 2.4) * 3;
    var swayAngle = Math.sin(monster.walkPhase * 0.5) * 0.045;
    var camAngle = monster.angle + swayAngle;
    var horizon = viewH * 0.5 + bobY;

    // 1. Crimson-tinted dark hospital ceiling & floor gradients
    var ceilGrad = ctx.createLinearGradient(0, 0, 0, horizon);
    ceilGrad.addColorStop(0, '#120305');
    ceilGrad.addColorStop(1, '#26060a');
    ctx.fillStyle = ceilGrad;
    ctx.fillRect(0, 0, viewW, Math.max(0, horizon));

    var floorGrad = ctx.createLinearGradient(0, horizon, 0, viewH);
    floorGrad.addColorStop(0, '#220508');
    floorGrad.addColorStop(1, '#090203');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, Math.max(0, horizon), viewW, viewH - horizon);

    // Receding eerie ceiling fluorescent tube glow in distance
    var tubeFlicker = Math.sin(now * 28) > -0.4 ? 0.32 : 0.08;
    ctx.fillStyle = 'rgba(255, 140, 145, ' + tubeFlicker + ')';
    ctx.fillRect(viewW * 0.42, horizon - 52, viewW * 0.16, 4);
    ctx.fillRect(viewW * 0.36, horizon - 95, viewW * 0.28, 5);

    // 2. 90-Ray DDA Perspective Wall Casting
    var zBuffer = new Float32Array(numRays);
    var projScale = (viewH * 0.64) * TILE;

    for (var i = 0; i < numRays; i++) {
      var rayOffset = ((i + 0.5) / numRays - 0.5) * fov;
      var rayAngle = camAngle + rayOffset;
      var hit = castWallRay(monster.x, monster.y, rayAngle, maxViewDist);

      // Fisheye correction
      var perpDist = Math.max(8, hit.dist * Math.cos(rayOffset));
      zBuffer[i] = perpDist;

      if (!hit.hit) continue;

      var wallH = Math.min(viewH * 1.6, projScale / perpDist);
      var wallTop = horizon - wallH * 0.5;

      // Crimson-VHS depth shading
      var fog = Math.max(0, 1 - perpDist / maxViewDist);
      var shade = fog * (hit.side === 1 ? 0.72 : 1.0);

      // Subtle vertical tile grout line
      var tileEdge = (hit.u < 0.05 || hit.u > 0.95) ? 0.72 : 1.0;
      var rCol = Math.floor((38 + 148 * shade) * tileEdge);
      var gCol = Math.floor((8 + 32 * shade) * tileEdge);
      var bCol = Math.floor((11 + 36 * shade) * tileEdge);

      var sx = i * stripW;
      ctx.fillStyle = 'rgb(' + rCol + ',' + gCol + ',' + bCol + ')';
      ctx.fillRect(sx, wallTop, stripW + 0.8, wallH);

      // Hospital dark wainscoting lower stripe
      var wainTop = wallTop + wallH * 0.62;
      ctx.fillStyle = 'rgba(24, 3, 6, ' + (0.45 * fog + 0.2) + ')';
      ctx.fillRect(sx, wainTop, stripW + 0.8, wallH * 0.38);

      // Wall base & ceiling trim shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(sx, wallTop, stripW + 0.8, Math.max(2, wallH * 0.05));
    }

    // 3. Collect & Sort 2.5D Depth-Buffered Props + PLAYER SILHOUETTE!
    var sprites = [];

    // Privacy curtains (H)
    for (var hi = 0; hi < hidingSpots.length; hi++) {
      var hs = hidingSpots[hi];
      var dH = dist(monster.x, monster.y, hs.x, hs.y);
      if (dH < maxViewDist && dH > 12) {
        sprites.push({ type: 'curtain', x: hs.x, y: hs.y, dist: dH, isPlayerHere: player.hiding && player.hideSpot === hs });
      }
    }

    // Fuse boxes
    for (var fi = 0; fi < fuses.length; fi++) {
      var fb = fuses[fi];
      var dF = dist(monster.x, monster.y, fb.x, fb.y);
      if (dF < maxViewDist && dF > 12) {
        sprites.push({ type: 'fuse', x: fb.x, y: fb.y, dist: dF, fixed: fb.fixed });
      }
    }

    // THE PLAYER! (Signature Forbidden Siren Sight-Jack Moment!)
    var dP = dist(monster.x, monster.y, player.x, player.y);
    if (dP < maxViewDist && dP > 8) {
      sprites.push({ type: 'player', x: player.x, y: player.y, dist: dP });
    }

    sprites.sort(function (a, b) { return b.dist - a.dist; });

    var playerVisibleInSJ = false;
    var playerCenteredInSJ = false;
    var staringAtHidingCurtain = false;

    for (var si = 0; si < sprites.length; si++) {
      var sp = sprites[si];
      var relAng = normalizeAngle(Math.atan2(sp.y - monster.y, sp.x - monster.x) - camAngle);
      if (Math.abs(relAng) > halfFov + 0.25) continue;

      var screenX = (0.5 + relAng / fov) * viewW;
      var perpD = Math.max(12, sp.dist * Math.cos(relAng));
      var rayIdx = Math.max(0, Math.min(numRays - 1, Math.floor(screenX / stripW)));

      // Wall occlusion check via Z-buffer
      if (perpD > zBuffer[rayIdx] + 8) continue;

      var spH = Math.min(viewH * 1.15, (projScale / perpD) * 0.85);
      var spW = spH * 0.45;
      var fogA = Math.max(0.18, 1 - perpD / maxViewDist);

      if (sp.type === 'curtain') {
        var cTop = horizon - spH * 0.52;
        ctx.fillStyle = 'rgba(130, 32, 42, ' + (fogA * 0.65) + ')';
        ctx.fillRect(screenX - spW * 0.6, cTop, spW * 1.2, spH);
        ctx.strokeStyle = 'rgba(220, 90, 100, ' + (fogA * 0.5) + ')';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(screenX - spW * 0.6, cTop, spW * 1.2, spH);

        if (sp.isPlayerHere && sp.dist < 230 && Math.abs(screenX - viewW * 0.5) < viewW * 0.34) {
          staringAtHidingCurtain = true;
          // Subtle trembling silhouette peeking behind curtain!
          ctx.fillStyle = 'rgba(255, 200, 205, ' + (fogA * 0.28) + ')';
          ctx.beginPath();
          ctx.arc(screenX, cTop + spH * 0.38, spW * 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (sp.type === 'fuse') {
        var fSize = Math.max(4, spH * 0.14);
        ctx.fillStyle = sp.fixed ? 'rgba(120, 255, 180, ' + fogA + ')' : 'rgba(255, 160, 70, ' + fogA + ')';
        ctx.fillRect(screenX - fSize * 0.5, horizon - fSize * 0.5, fSize, fSize);
      } else if (sp.type === 'player' && !player.hiding) {
        if (!hasLineOfSight(monster.x, monster.y, player.x, player.y)) continue;
        playerVisibleInSJ = true;
        if (Math.abs(screenX - viewW * 0.5) < viewW * 0.28) {
          playerCenteredInSJ = true;
        }

        // Draw YOUR OWN SILHOUETTE / BACK inside Suster's crosshair!
        var pBottom = horizon + spH * 0.52;
        var pTop = pBottom - spH * 0.88;
        var headR = spW * 0.26;
        var jitter = (Math.random() - 0.5) * 3;

        ctx.save();
        ctx.translate(screenX + jitter, 0);

        // Faint flashlight halo around your hands
        var flGrad = ctx.createRadialGradient(0, pTop + spH * 0.42, 2, 0, pTop + spH * 0.42, spW * 0.9);
        flGrad.addColorStop(0, 'rgba(255, 225, 210, ' + (fogA * 0.6) + ')');
        flGrad.addColorStop(1, 'rgba(255, 60, 70, 0)');
        ctx.fillStyle = flGrad;
        ctx.beginPath();
        ctx.arc(0, pTop + spH * 0.42, spW * 0.9, 0, Math.PI * 2);
        ctx.fill();

        // Dark torso & shoulders (your own back!)
        ctx.fillStyle = 'rgba(15, 2, 4, ' + Math.min(0.96, fogA + 0.25) + ')';
        ctx.strokeStyle = 'rgba(255, 85, 98, ' + (fogA * 0.9) + ')';
        ctx.lineWidth = 2;

        // Body silhouette
        ctx.beginPath();
        ctx.moveTo(-spW * 0.42, pBottom);
        ctx.lineTo(-spW * 0.36, pTop + headR * 2.1);
        ctx.quadraticCurveTo(0, pTop + headR * 1.5, spW * 0.36, pTop + headR * 2.1);
        ctx.lineTo(spW * 0.42, pBottom);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Head silhouette
        ctx.beginPath();
        ctx.arc(0, pTop + headR, headR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.restore();
      }
    }

    // 4. PS1/VHS Post-FX (Bayer dithering + VHS tracking tear + film grain)
    if (window.HorrorFX && typeof window.HorrorFX.drawPostFX === 'function') {
      window.HorrorFX.drawPostFX(ctx, viewW, viewH, now, Math.max(0.5, currentTension), 'vhs');
    } else {
      var tearY = ((now * 140) % (viewH + 40)) - 20;
      ctx.fillStyle = 'rgba(255, 190, 195, 0.12)';
      ctx.fillRect(0, tearY, viewW, 6);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(0, tearY + 6, viewW, 3);
    }

    // 5. Update Sight-Jack HUD Intel
    var mRoom = getRoomName(monster.x, monster.y);
    dom.sjRoomLabel.textContent = 'MATA ENTITAS: ' + mRoom;

    var sigPct = Math.max(12, Math.min(99, Math.round((1 - dP / 440) * 100)));
    dom.sjSignal.textContent = 'SINYAL: ' + sigPct + '%';

    dom.sjCrosshair.classList.toggle('locked', playerCenteredInSJ || staringAtHidingCurtain);
    dom.sjAlertText.classList.toggle('danger', playerVisibleInSJ || staringAtHidingCurtain);

    if (playerVisibleInSJ) {
      dom.sjAlertText.textContent = playerCenteredInSJ
        ? '⚠ ITU PUNGGUNGMU — DIA TEPAT DI BELAKANGMU!'
        : '⚠ BAYANGANMU TERLIHAT DI SUDUT MATANYA!';
      if (!sightJackSelfShocked) {
        sightJackSelfShocked = true;
        window.HospitalAudio.playSightJackSelfShock();
        // Terrifying 3D HRTF close whisper right behind your neck!
        window.HospitalAudio.playVocalHorror('whisper_close', (Math.random() < 0.5 ? -0.35 : 0.35), 0, 0.72, 1.0);
        window.HospitalAudio.haptic([80, 30, 120], 'lg');
      }
    } else if (staringAtHidingCurtain) {
      dom.sjAlertText.textContent = monster.sawPlayerHide
        ? '⚠ DIA TAHU KAU DI BALIK TIRAI ITU!'
        : 'DIA MENATAP TIRAI TEMPATMU BERSEMBUNYI... DIAM!';
      if (!sightJackSelfShocked) {
        sightJackSelfShocked = true;
        window.HospitalAudio.playSightJackSelfShock();
        window.HospitalAudio.playVocalHorror('whisper_close', 0, 0, -0.35, 0.88);
        window.HospitalAudio.haptic([50, 40, 60], 'sm');
      }
    } else if (monster.state === 'CHASE') {
      dom.sjAlertText.textContent = 'ENTITAS SEDANG MEMBURUMU!';
    } else if (monster.state === 'INVESTIGATE') {
      dom.sjAlertText.textContent = 'DIA MENDENGAR SESUATU... SEDANG MENYISIR LORONG';
    } else {
      dom.sjAlertText.textContent = 'PATROLI — SERETAN TIANG INFUS TERDENGAR';
    }
  }

  function loop(now) {
    if (!lastFrameTime) lastFrameTime = now;
    // STRICT dt <= 0.05 clamp
    var dt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    if (mode === 'playing') {
      update(dt);
      if (isSightJackHeld) {
        renderSightJack();
      } else {
        renderWorld();
      }
    } else if (mode === 'paused' || mode === 'lore') {
      // Keep last world frame rendered cleanly
      renderWorld();
    }

    rafId = requestAnimationFrame(loop);
  }

  function bindEvents() {
    dom.btnStart.addEventListener('click', startGame);
    dom.btnRetry.addEventListener('click', startGame);
    dom.btnReplay.addEventListener('click', startGame);

    dom.btnHardMode.addEventListener('click', function () {
      hardMode = !hardMode;
      dom.btnHardMode.classList.toggle('active', hardMode);
      dom.hardModeText.textContent = hardMode
        ? 'SHIFT MALAM EKSTREM: AKTIF (LEBIH GANAS)'
        : 'SHIFT MALAM EKSTREM: NONAKTIF';
    });

    if (dom.btnMicToggle) {
      dom.btnMicToggle.addEventListener('click', function () {
        if (!micSensor) {
          if (dom.micToggleText) dom.micToggleText.textContent = '🎙️ MODE MIKROFON: TIDAK DIDUKUNG';
          return;
        }
        if (micSensor.isEnabled()) {
          micSensor.disable();
          syncMicUI();
          return;
        }
        if (dom.micToggleText) dom.micToggleText.textContent = '🎙️ MEMINTA IZIN MIKROFON...';
        micSensor.enable().then(function (res) {
          if (res && res.ok) {
            syncMicUI();
          } else {
            dom.btnMicToggle.classList.remove('active');
            if (dom.micToggleText) {
              dom.micToggleText.textContent = (res && res.status === 'denied')
                ? '🎙️ MODE MIKROFON: IZIN DITOLAK (OPSIONAL)'
                : '🎙️ MODE MIKROFON: TIDAK DIDUKUNG';
            }
          }
        });
      });
    }

    dom.btnMute.addEventListener('click', function () {
      saveData.muted = !saveData.muted;
      writeSave();
      syncMuteUI();
    });

    dom.btnHelp.addEventListener('click', function () {
      if (mode === 'playing') {
        setPausedState(true);
      } else if (mode === 'paused') {
        resumeGame();
      }
    });

    dom.btnResume.addEventListener('click', resumeGame);
    dom.btnPauseRestart.addEventListener('click', startGame);
    dom.btnCloseLore.addEventListener('click', closeLoreModal);

    // Contextual Action Button (supports tap for Hide/Lore/Lift AND hold for Fuse Box)
    dom.btnAction.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (dom.btnAction.disabled) return;
      triggerActionPress();
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (evt) {
      dom.btnAction.addEventListener(evt, function () {
        if (isActionHeld) releaseActionPress();
      });
    });

    // Sight-Jack HOLD Button (pointer capture prevents screen-shake/wiggle from firing pointerleave)
    dom.btnSightjack.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      try { dom.btnSightjack.setPointerCapture(e.pointerId); } catch (err) {}
      setSightJackActive(true);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (evt) {
      dom.btnSightjack.addEventListener(evt, function () {
        setSightJackActive(false);
      });
    });

    // Floating Virtual Thumb-Stick on Canvas
    canvas.addEventListener('pointerdown', function (e) {
      if (mode !== 'playing') return;
      e.preventDefault();
      if (stick.active) return;
      var rect = canvas.getBoundingClientRect();
      var sx = (e.clientX - rect.left) * (viewW / rect.width);
      var sy = (e.clientY - rect.top) * (viewH / rect.height);
      stick.active = true;
      stick.pointerId = e.pointerId;
      stick.originX = sx;
      stick.originY = sy;
      stick.currX = sx;
      stick.currY = sy;
      stick.dx = 0;
      stick.dy = 0;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    });

    canvas.addEventListener('pointermove', function (e) {
      if (!stick.active || e.pointerId !== stick.pointerId) return;
      e.preventDefault();
      var rect = canvas.getBoundingClientRect();
      var sx = (e.clientX - rect.left) * (viewW / rect.width);
      var sy = (e.clientY - rect.top) * (viewH / rect.height);
      var vx = sx - stick.originX;
      var vy = sy - stick.originY;
      var maxR = 38;
      var m = Math.hypot(vx, vy);
      if (m > maxR) {
        vx = (vx / m) * maxR;
        vy = (vy / m) * maxR;
      }
      stick.dx = vx / maxR;
      stick.dy = vy / maxR;
    });

    function endStick(e) {
      if (!stick.active || (e.pointerId !== undefined && e.pointerId !== stick.pointerId)) return;
      stick.active = false;
      stick.pointerId = null;
      stick.dx = 0;
      stick.dy = 0;
    }
    canvas.addEventListener('pointerup', endStick);
    canvas.addEventListener('pointercancel', endStick);

    // Desktop Keyboard Support (WASD/Arrows + E/F Action + Space/Shift Sight-Jack + Esc/P Pause + M Mute)
    window.addEventListener('keydown', function (e) {
      keys[e.code] = true;
      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        if (mode === 'playing') {
          e.preventDefault();
          setSightJackActive(true);
        }
      } else if ((e.code === 'KeyE' || e.code === 'KeyF') && !e.repeat) {
        if (mode === 'playing') {
          e.preventDefault();
          triggerActionPress();
        } else if (mode === 'lore') {
          closeLoreModal();
        }
      } else if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
        if (mode === 'playing') setPausedState(true);
        else if (mode === 'paused') resumeGame();
        else if (mode === 'lore') closeLoreModal();
      } else if (e.code === 'KeyM' && !e.repeat) {
        saveData.muted = !saveData.muted;
        writeSave();
        syncMuteUI();
      }
    });

    window.addEventListener('keyup', function (e) {
      keys[e.code] = false;
      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        setSightJackActive(false);
      } else if (e.code === 'KeyE' || e.code === 'KeyF') {
        if (isActionHeld) releaseActionPress();
      }
    });

    // Meta-Horror Tab Visibility Change
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (mode === 'playing') {
          document.title = 'DIA MENUNGGUMU DI BANGSAL 13...';
          releaseHeldInputs();
          window.HospitalAudio.setSightJack(false, 0);
          window.HospitalAudio.setPaused(true);
        }
      } else {
        document.title = 'SIGHT-JACK: BANGSAL 13';
        if (mode === 'playing') {
          window.HospitalAudio.setPaused(false);
          lastFrameTime = performance.now();
          window.HospitalAudio.playTabReturnWhisper();
          showToast('Kau baru saja mengalihkan pandangan... seretan tiang infusnya terasa lebih dekat.', true, 4.2);
        }
      }
    });

    window.addEventListener('resize', resizeCanvas);
  }

  function cacheDom() {
    dom.stageWrap = document.getElementById('stage-wrap');
    dom.hudTop = document.getElementById('hud-top');
    dom.hudRoom = document.getElementById('hud-room');
    dom.hudHardBadge = document.getElementById('hud-hard-badge');
    dom.hudFuses = document.getElementById('hud-fuses');
    dom.hudLore = document.getElementById('hud-lore');
    dom.hudMicIndicator = document.getElementById('hud-mic-indicator');
    dom.hudMicDot = dom.hudMicIndicator ? dom.hudMicIndicator.querySelector('.mic-live-dot') : null;
    dom.hudClock = document.getElementById('hud-clock');
    dom.btnMute = document.getElementById('btn-mute');
    dom.btnHelp = document.getElementById('btn-help');

    dom.radarTop = document.getElementById('radar-top');
    dom.radarBottom = document.getElementById('radar-bottom');
    dom.radarLeft = document.getElementById('radar-left');
    dom.radarRight = document.getElementById('radar-right');

    dom.hideOverlay = document.getElementById('hide-overlay');
    dom.sjOverlay = document.getElementById('sj-overlay');
    dom.sjSignal = document.getElementById('sj-signal');
    dom.sjCrosshair = document.getElementById('sj-crosshair');
    dom.sjRoomLabel = document.getElementById('sj-room-label');
    dom.sjAlertText = document.getElementById('sj-alert-text');
    dom.scareFlash = document.getElementById('scare-flash');
    dom.toastBanner = document.getElementById('toast-banner');
    dom.fuseProgressWrap = document.getElementById('fuse-progress-wrap');
    dom.fuseProgressFill = document.getElementById('fuse-progress-fill');

    dom.controlsDeck = document.getElementById('controls-deck');
    dom.btnAction = document.getElementById('btn-action');
    dom.btnActionIcon = document.getElementById('btn-action-icon');
    dom.btnActionLabel = document.getElementById('btn-action-label');
    dom.btnActionSub = document.getElementById('btn-action-sub');
    dom.btnSightjack = document.getElementById('btn-sightjack');

    dom.screenStart = document.getElementById('screen-start');
    dom.startClock = document.getElementById('start-clock');
    dom.startMetaMsg = document.getElementById('start-meta-msg');
    dom.statWins = document.getElementById('stat-wins');
    dom.statLore = document.getElementById('stat-lore');
    dom.statDeaths = document.getElementById('stat-deaths');
    dom.btnHardMode = document.getElementById('btn-hard-mode');
    dom.hardModeText = document.getElementById('hard-mode-text');
    dom.btnMicToggle = document.getElementById('btn-mic-toggle');
    dom.micToggleText = document.getElementById('mic-toggle-text');
    dom.btnStart = document.getElementById('btn-start');

    dom.modalHelp = document.getElementById('modal-help');
    dom.helpLoreProgress = document.getElementById('help-lore-progress');
    dom.btnResume = document.getElementById('btn-resume');
    dom.btnPauseRestart = document.getElementById('btn-pause-restart');

    dom.modalLore = document.getElementById('modal-lore');
    dom.loreCode = document.getElementById('lore-code');
    dom.loreDate = document.getElementById('lore-date');
    dom.loreTitle = document.getElementById('lore-title');
    dom.loreBody = document.getElementById('lore-body');
    dom.btnCloseLore = document.getElementById('btn-close-lore');

    dom.screenGameover = document.getElementById('screen-gameover');
    dom.deathReason = document.getElementById('death-reason');
    dom.deathStats = document.getElementById('death-stats');
    dom.btnRetry = document.getElementById('btn-retry');

    dom.screenVictory = document.getElementById('screen-victory');
    dom.victoryKicker = document.getElementById('victory-kicker');
    dom.victoryStats = document.getElementById('victory-stats');
    dom.btnReplay = document.getElementById('btn-replay');

    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');
  }

  function init() {
    cacheDom();
    loadSave();
    syncMuteUI();
    updateClocks();
    setInterval(updateClocks, 10000);
    updateStartScreenMeta();
    resizeCanvas();
    bindEvents();
    rafId = requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
