/* ==========================================================================
   08-sightjack-bangsal-13/game.js
   SIGHT-JACK: BANGSAL 13 — Artisanal PSX/2005 Indonesian Hospital Stealth
   - 240x360 pixel-sharp night-camera rendering via HorrorArtisanal
   - Textured RSUD ceramic tile floorplan + raycast wall-occluded flashlight
   - Low-angle 2.5D textured crawling Suster Ngesot Sight-Jack POV
   - 2-frame 6 FPS uncanny Suster Ngesot + 0.35s dread-beat + 3-frame lunge
   - 1998 lowercase Indonesian medical charts & 3 replayable endings
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'sightjack_rs13_v1';
  var TILE = 32;
  var COLS = 20;
  var ROWS = 22;
  var WORLD_W = COLS * TILE;
  var WORLD_H = ROWS * TILE;
  var VIEW_W = 240;
  var VIEW_H = 360;

  // 20 cols x 22 rows — interconnected RSUD Bangsal 13 loops, zero softlocks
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

  // Crisp 1.5px inline SVG action icons (zero system emojis)
  var ACTION_SVGS = {
    idle: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
    hide: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v16M20 4v16M4 6c4 0 4 12 8 12s4-12 8-12"/><line x1="2" y1="4" x2="22" y2="4"/></svg>',
    unhide: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    fuse: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    lore: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
    elevator: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="1"/><line x1="12" y1="3" x2="12" y2="21"/><polyline points="8 11 10 9 8 7"/><polyline points="16 13 14 15 16 17"/></svg>',
    locked: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
  };

  // Authentic cold lowercase Indonesian 1998 hospital records
  var LORE_NOTES = {
    1: {
      code: 'REKAM MEDIS #01',
      date: '13 OKT 1998 • BANGSAL A',
      title: 'keluhan pasien kamar 13',
      body: 'hampir semua pasien rawat inap mengeluh hal yang sama sejak lewat jam dua pagi: bunyi kain basah diseret di lantai keramik, disusul jeda pendek seperti telapak tangan menumpu ubin.\n\nsaat perawat piket membuka pintu, lorong selalu kosong. tapi dua pasien sempat berteriak karena mengaku tiba-tiba melihat punggung mereka sendiri dari sudut rendah dekat kusen pintu.'
    },
    2: {
      code: 'REKAM MEDIS #02',
      date: '19 OKT 1998 • POS PERAWAT',
      title: 'catatan dr. hendra — pantulan kornea',
      body: 'staf jaga malam mengalami gangguan optik aneh tiap lampu koridor mulai berkedip. kalau kamu memusatkan pandangan dalam gelap, penglihatanmu bisa tersambung ke sudut pandangnya yang merayap di lantai.\n\ncatatan pinggir: pakai itu singkat saja untuk membaca arah seretannya. jangan pernah menahan tautan terlalu lama—dia bisa merasakan siapa yang sedang mengintip.'
    },
    3: {
      code: 'REKAM MEDIS #03',
      date: '27 OKT 1998 • RUANG BEDAH',
      title: 'perintah penyegelan lantai 13',
      body: 'suster ratna tidak pernah ditemukan setelah insiden poros lift servis minggu lalu. di malam yang sama, meja kamar mayat nomor empat ditemukan kosong dengan bekas seretan memanjang ke arah ruang bedah.\n\ntiga sekring panel utama sengaja dicabut agar lift darurat tidak bisa turun lagi. kalau ada petugas yang masih tertinggal di dalam: pasang ulang ketiganya, dan jangan lihat cermin lift.'
    }
  };

  var ENDING_META = [
    { id: 'lolos_buta', label: 'lantai dasar' },
    { id: 'arsip_lengkap', label: 'arsip 1998' },
    { id: 'shift_ekstrem', label: 'shift ekstrem' },
    { id:'saksi', label:'saksi kebakaran' }
  ];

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

  // DOM & Canvases
  var dom = {};
  var canvas = null;
  var ctx = null;
  var sceneCanvas = null;
  var sceneCtx = null;
  var lightCanvas = null;
  var sceneLightCtx = null;
  var outImg = null;
  var mapCanvas = null;

  // Baked Artisanal Textures & Suster Portraits
  var texTile = null;
  var texPlaster = null;
  var texSteel = null;
  var texWood = null;
  var susterFrames = [];
  var dustMotes = [];

  // Persistent Save Data (preserves exact Hub/HorrorShare schema)
  var saveData = {
    wins: 0,
    hardWins: 0,
    deaths: 0,
    loreFound: [],
    endings: [],
    muted: false
  };

  // Core Game State
  var mode = 'start'; // start | playing | paused | lore | scare | gameover | victory
  var hardMode = false;
  var elapsedTime = 0;
  var bgTime = 0;
  var lastFrameTime = 0;
  var rafId = null;

  var mapGrid = [];
  var fuses = [];
  var hidingSpots = [];
  var loreItems = [];
  var elevatorPos = { x: 16.5 * TILE, y: 19.5 * TILE, c: 16, r: 19 };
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
    alertCooldown: 0,
    linkSenseBoost: 0,
    stuckTimer: 0,
    lastCheckX: 0,
    lastCheckY: 0
  };

  var camera = { x: 0, y: 0 };

  // Input State
  var keys = {};
  var stick = {
    active: false,
    pointerId: null,
    originX: 0,
    originY: 0,
    dx: 0,
    dy: 0
  };
  var isSightJackHeld = false;
  var sightJackHeat = 0; // 0..1 psychic link buildup
  var sightJackSelfShocked = false;
  var sightJackOverloaded = false;
  var isActionHeld = false;
  var currentPrompt = null;
  var lastPromptKey = '';

  // Atmospheric, Fakeout & Scare State
  var heartbeatTimer = 0;
  var chimeTimer = 18;
  var gurneyTimer = 13;
  var vocalTimer = 8.5;
  var falseCueTimer = 15;
  var fakeoutTimer = 11;
  var fakeout = null; // { x, y, life, maxLife }
  var currentTension = 0.12;
  var toastTimer = 0;
  var flashBoost = 0;
  var darkBlind = 0;
  var elevatorUnlocked = false;
  var runLoreCount = 0;
  var runFusesDone = 0;
  var radarPulseBoost = 0;
  var graceTimer = 0;

  // 0.35s Dread-Beat + 0.85s 3-Frame Lunging Scare State
  var scareTimer = 0;
  var scareReason = '';
  var scareTip = '';
  var scareLungeTriggered = false;

  // Shared Optional Sensors
  var micSensor = (window.HorrorMic && typeof window.HorrorMic.create === 'function')
    ? window.HorrorMic.create()
    : null;
  var gyroSensor = (window.HorrorGyro && typeof window.HorrorGyro.create === 'function')
    ? window.HorrorGyro.create({ maxDeg: 28, smooth: 0.2 })
    : null;
  var micSpikeFlashTimer = 0;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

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
          if (Array.isArray(parsed.endings)) {
            saveData.endings = parsed.endings.filter(function (e) {
              return typeof e === 'string';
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

  function hudText(node,value) {
    var text=String(value);
    if(node.textContent!==text)node.textContent=text;
  }

  function updateClocks() {
    var t = formatClock();
    if (dom.startClock) hudText(dom.startClock, t + ' WIB • RSUD LAMA');
    if (dom.hudClock) hudText(dom.hudClock, t);
  }

  function updateStartScreenMeta() {
    if (dom.statWins) dom.statWins.textContent = 'lolos ' + saveData.wins;
    if (dom.statLore) dom.statLore.textContent = 'arsip ' + saveData.loreFound.length + '/3';
    if (dom.statDeaths) dom.statDeaths.textContent = 'gugur ' + saveData.deaths;

    var hour = new Date().getHours();
    var msg = '';
    if (saveData.deaths > 0 && saveData.wins === 0) {
      msg = 'kamu sudah tertinggal di lantai ini ' + saveData.deaths + ' kali. bunyi seretannya masih menunggu di ujung koridor.';
    } else if (saveData.wins > 0) {
      msg = 'pintu lift sempat membawamu turun. entah kenapa kamu masih mengingat lantai tiga belas.';
    } else if (hour >= 22 || hour < 5) {
      msg = 'pukul ' + formatClock() + ' wib. jam jaga shift malam bangsal 13 baru saja dimulai.';
    } else {
      msg = 'Tangga darurat terkunci. Lift di selatan masih bisa menyala. Siapa yang menekan tombolnya dari bawah?';
    }
    if (dom.startMetaMsg) dom.startMetaMsg.textContent = msg;
  }

  function syncMuteUI() {
    if (window.HospitalAudio) {
      window.HospitalAudio.setMuted(saveData.muted);
    }
    if (dom.icoSoundOn && dom.icoSoundOff) {
      dom.icoSoundOn.classList.toggle('hidden', saveData.muted);
      dom.icoSoundOff.classList.toggle('hidden', !saveData.muted);
    }
  }

  function showToast(text, isWarn, duration) {
    if (!dom.toastBanner) return;
    dom.toastBanner.textContent = text;
    dom.toastBanner.classList.remove('hidden', 'warn');
    if (isWarn) dom.toastBanner.classList.add('warn');
    toastTimer = duration || 3.6;
  }

  // Fixed brass sills. The room readout transcribes the plate underfoot only.
  // The map, the tag and the stencil never consult the pursuer or a destination.
  var sills = [
    [4,15,1,'A','PINTU A · SELATAN'], [15,15,1,'B','PINTU B · SELATAN'],
    [8,15,4,'LOBI','PINTU LOBI'], [1,15,1,'KM','PINTU KMR. MAYAT'],
    [18,15,1,'LIFT','PINTU LIFT'],
    [4,8,2,'A','PINTU A · POS'], [14,8,2,'B','PINTU B · POS'],
    [6,8,2,'PB','POS BARAT'], [12,8,2,'PT','POS TIMUR'],
    [5,5,2,'OK','PINTU BEDAH'], [12,5,2,'PT','POS TIMUR · UTARA'],
    [17,5,1,'OK','PINTU BEDAH'], [2,5,1,'OK','PINTU BEDAH']
  ];
  function corridorName(x,y){
    var row=Math.floor(y/TILE);
    if(row===5||row===8||row===15){
      var col=Math.floor(x/TILE);
      for(var i=0;i<sills.length;i++){
        var s=sills[i];
        if(row===s[1]&&col>=s[0]&&col<s[0]+s[2])return s[4];
      }
    }
    return getRoomName(x,y);
  }

  function getRoomName(x, y) {
    var c = Math.floor(x / TILE);
    var r = Math.floor(y / TILE);
    if (r <= 4) return 'RUANG BEDAH UTARA';
    if (r === 5) return 'KORIDOR UTARA';
    if (r >= 6 && r <= 14) {
      if (c <= 1) return 'KORIDOR BARAT';
      if (c >= 18) return 'KORIDOR TIMUR';
      if (c >= 2 && c <= 5) return 'BANGSAL A';
      if (c >= 14 && c <= 17) return 'BANGSAL B';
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
          fuses.push({ id: Number(ch), c: c, r: r, x: cx, y: cy, progress: 0, fixed: false });
          rowArr[c] = ',';
        } else if (ch === 'H') {
          hidingSpots.push({ c: c, r: r, x: cx, y: cy });
          rowArr[c] = ',';
        } else if (ch === 'A' || ch === 'D' || ch === 'G') {
          var lid = ch === 'A' ? 1 : (ch === 'D' ? 2 : 3);
          loreItems.push({ id: lid, c: c, r: r, x: cx, y: cy, collected: false });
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

  // Bake procedural Indonesian RSUD surfaces & multi-frame Suster Ngesot portraits once
  function bakeArtisanalAssets() {
    var HA = window.HorrorArtisanal;
    if (!HA) return;
    texTile = HA.bakeSurface(128, 128, 'hospital_tile', 13);
    texPlaster = HA.bakeSurface(128, 128, 'plaster', 98);
    texSteel = HA.bakeSurface(64, 64, 'morgue_steel', 41);
    texWood = HA.bakeSurface(64, 64, 'wood', 73);
    susterFrames = [
      HA.bakePortrait('suster', 0, { w: 96, h: 124 }),
      HA.bakePortrait('suster', 1, { w: 96, h: 124 }),
      HA.bakePortrait('suster', 2, { w: 96, h: 124 })
    ];
    dustMotes = HA.createDustMotes(26, VIEW_W, VIEW_H);
  }

  // Build richly textured procedural RSUD Bangsal 13 floorplan using baked surfaces
  function buildStaticMapCanvas() {
    mapCanvas = document.createElement('canvas');
    mapCanvas.width = WORLD_W;
    mapCanvas.height = WORLD_H;
    var mctx = mapCanvas.getContext('2d');

    mctx.fillStyle = '#080d0c';
    mctx.fillRect(0, 0, WORLD_W, WORLD_H);

    // 1. Tile ceramic hospital surface across entire floor first
    if (texTile) {
      for (var ty = 0; ty < WORLD_H; ty += texTile.height) {
        for (var tx = 0; tx < WORLD_W; tx += texTile.width) {
          mctx.drawImage(texTile, tx, ty);
        }
      }
    }

    // 2. Modulate rooms vs corridors + draw concrete plaster walls
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var ch = mapGrid[r][c];
        var x = c * TILE;
        var y = r * TILE;

        if (ch === '#') {
          mctx.fillStyle = '#141d1b';
          mctx.fillRect(x, y, TILE, TILE);
          if (texPlaster) {
            mctx.save();
            mctx.globalAlpha = 0.28;
            mctx.drawImage(texPlaster, (x * 3) % 96, (y * 3) % 96, 32, 32, x, y, TILE, TILE);
            mctx.restore();
          }
          // Concrete top bevel + dark molding
          mctx.fillStyle = 'rgba(42, 60, 54, 0.55)';
          mctx.fillRect(x + 1, y + 1, TILE - 2, 5);
          mctx.strokeStyle = '#060a09';
          mctx.lineWidth = 1;
          mctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
        } else {
          var isWard = ch === ',' || ch === 'B';
          mctx.fillStyle = isWard ? 'rgba(12, 22, 19, 0.36)' : 'rgba(18, 28, 25, 0.22)';
          mctx.fillRect(x, y, TILE, TILE);

          // Crisp RSUD ceramic tile seams
          mctx.strokeStyle = 'rgba(5, 10, 9, 0.16)';
          mctx.lineWidth = 1;
          mctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);

          // Water grime & rust near corners
          var seed = ((r * 37 + c * 73) % 23);
          // Worn glaze on ceramic tiles. Keep chip patterns fixed in world space.
          mctx.fillStyle=seed%2?'#8190851e':'#c7dfc518';
          mctx.fillRect(x+2,y+2,TILE-4,1);
          mctx.fillRect(x+2,y+3,1,TILE-5);
          if(seed%4===1){
            mctx.save();
            mctx.translate(x+16,y+16);mctx.rotate(seed*Math.PI*.5);
            mctx.strokeStyle='#18251e80';mctx.lineWidth=.8;mctx.beginPath();
            mctx.moveTo(-15,-4);mctx.lineTo(-9,-7);mctx.lineTo(-8,-5);
            mctx.lineTo(-2,-8);mctx.lineTo(seed/2,-15);
            mctx.moveTo(-8,-5);mctx.lineTo(-11,0);mctx.lineTo(-8,4);mctx.stroke();
            mctx.fillStyle='#b5a8885e';mctx.fillRect(-14,-6,3,1);
            mctx.restore();
          }
          if(seed%5===0){
            mctx.strokeStyle='#11271f6e';mctx.lineWidth=1.2;
            for(let skid=0;skid<3;skid++){
              mctx.beginPath();mctx.moveTo(x+3,y+16+skid*2);
              mctx.quadraticCurveTo(x+10,y+12+skid*2,x+21,y+13+skid*2);mctx.stroke();
            }
          }
          if (seed === 2 || seed === 9) {
            mctx.fillStyle = 'rgba(14, 20, 17, 0.42)';
            for (var spot=0;spot<19;spot++) {
              mctx.beginPath();
              mctx.ellipse(x+9+Math.sin(spot*19)*7,y+9+Math.cos(spot*17)*4,1+spot%3,1,.37,0,Math.PI*2);
              mctx.fill();
            }
          }
        }
      }
    }

    // Wet ceramic tiles mirror failed fluorescent strips in broken streaks.
    var stainSeed = 131998;
    function drip() { stainSeed = (stainSeed * 16807) % 2147483647; return stainSeed/2147483647; }
    mctx.save();
    for (var tile=0; tile<900; tile++) {
      var ptx = drip()*WORLD_W, pty = drip()*WORLD_H;
      if (isWallTile(Math.floor(ptx/TILE), Math.floor(pty/TILE))) continue;
      mctx.fillStyle = drip() < .65 ? 'rgba(8,20,19,.35)' : 'rgba(196,229,208,.33)';
      mctx.fillRect(ptx, pty, drip()*6, 1);
    }
    FLUORESCENT_LAMPS.forEach(function(lamp) {
      var sheen = mctx.createRadialGradient(lamp.x,lamp.y,3,lamp.x,lamp.y,63);
      sheen.addColorStop(0,'rgba(156,217,194,.29)'); sheen.addColorStop(1,'rgba(101,143,135,0)');
      mctx.fillStyle = sheen;
      mctx.fillRect(lamp.x-63,lamp.y-63,126,126);
      for(var ripple=0; ripple<57; ripple++) {
        mctx.fillStyle = 'rgba(184,232,217,.30)';
        mctx.fillRect(lamp.x+drip()*18-12,lamp.y+(drip()-.5)*52,drip()*6,.6);
      }
    });
    mctx.restore();

    // 3. Environmental storytelling: dried crimson drag streak from Kamar Mayat up toward Ruang Bedah!
    mctx.save();
    mctx.strokeStyle = 'rgba(98, 18, 24, 0.46)';
    mctx.lineWidth = 4;
    mctx.lineCap = 'round';
    for(var drag=0;drag<7;drag++){
      mctx.strokeStyle = 'rgba(60,9,14,.36)';
      mctx.lineWidth = 1+drip();
      mctx.beginPath(); mctx.moveTo(113+drag,545);
      mctx.bezierCurveTo(117+drag*2,574,179,549+drag*2,220,512+drag*2);
      mctx.stroke();
    }
    for(var drop=0;drop<140;drop++) {
      var rand=drip();
      mctx.fillStyle = drip()>.4 ? '#551e1e' : '#792623';
      mctx.beginPath();
      mctx.ellipse(110+111*rand+drip()*12,566-rand*rand*49+drip()*16-12,drip()*2.6,.6,-rand,0,Math.PI*2);
      mctx.fill();
    }
    mctx.strokeStyle = 'rgba(72,18,22,.52)';
    mctx.lineWidth = 4;
    mctx.beginPath();
    mctx.moveTo(4.5 * TILE, 18.6 * TILE);
    mctx.quadraticCurveTo(8.5 * TILE, 16.0 * TILE, 9.5 * TILE, 14.2 * TILE);
    mctx.stroke();

    mctx.strokeStyle = 'rgba(84, 14, 20, 0.38)';
    mctx.lineWidth = 5;
    mctx.beginPath();
    mctx.moveTo(9.8 * TILE, 5.5 * TILE);
    mctx.quadraticCurveTo(10.5 * TILE, 3.6 * TILE, 10.5 * TILE, 1.8 * TILE);
    mctx.stroke();
    mctx.restore();

    // Torn transfer chart, glass ampoules and a length of cord leading to the operating trolley.
    mctx.save(); mctx.translate(147,588);mctx.rotate(.32);
    mctx.strokeStyle='#51554b';mctx.lineWidth=1;
    mctx.beginPath();mctx.moveTo(-33,-33);mctx.bezierCurveTo(-18,1,11,-37,8,3);mctx.stroke();
    mctx.fillStyle='#323028';mctx.fillRect(-7,-8,14,18);
    mctx.fillStyle='#b8af90';mctx.fillRect(-6,-8,12,16);
    mctx.fillStyle='#732a1d';mctx.fillRect(-5,-6,8,2);
    mctx.fillStyle='#454336';
    for(var line=0;line<4;line++) mctx.fillRect(-4,-2+line*2,6+line%2*3,1);
    for(var vial=0;vial<3;vial++){
      mctx.rotate(.52);mctx.fillStyle='#334139';mctx.fillRect(15,-4,4,8);
      mctx.fillStyle='#a9b59a';mctx.fillRect(15,-4,1,7);mctx.fillRect(15,-3,4,1);
    }
    mctx.restore();

    // 4. Stenciled Indonesian RSUD floor markings
    mctx.font = 'bold 8px "Courier New", monospace';
    mctx.textAlign = 'center';
    mctx.fillStyle = 'rgba(187, 214, 199, 0.58)';
    mctx.save();
    mctx.fillStyle='#162723';mctx.fillRect(85,532,55,14);
    mctx.fillStyle='#798c79';mctx.fillRect(86,533,53,1);
    mctx.fillStyle='#25352e'; mctx.fillRect(86,535,53,10);
    for(let edge of [67,141]){
      mctx.fillStyle='#09110f';mctx.fillRect(edge,534,16,10);
      for(let vane=0;vane<3;vane++){
        mctx.fillStyle='#55665c';mctx.fillRect(edge+1,535+vane*3,14,1);
        mctx.fillStyle='#293931';mctx.fillRect(edge+1,536+vane*3,14,1);
      }
    }
    mctx.fillStyle='#b8cec0'; mctx.font='bold 7px monospace';
    mctx.fillText('KAMAR MAYAT', 112,543);
    mctx.restore();
    mctx.fillText('LIFT DARURAT', 15.5 * TILE, 17.6 * TILE);
    mctx.fillText('BANGSAL A', 4.0 * TILE, 7.6 * TILE);
    mctx.fillText('POS PERAWAT', 10.0 * TILE, 7.6 * TILE);
    mctx.fillText('BANGSAL B', 16.0 * TILE, 7.6 * TILE);
    mctx.fillText('RUANG BEDAH', 10.0 * TILE, 1.7 * TILE);

    // The old theatre supply is surface-mounted. Follow the cracked yellow
    // insulation through the actual gap, rather than walking into the bulkhead.
    mctx.save();
    mctx.beginPath();mctx.moveTo(192,164);mctx.lineTo(192,119);
    mctx.bezierCurveTo(191,105,177,107,177,91);
    mctx.lineTo(177,59);mctx.quadraticCurveTo(177,48,166,48);mctx.lineTo(144,48);
    mctx.strokeStyle='#191b17';mctx.lineWidth=5;mctx.stroke();
    mctx.strokeStyle='#d3a344';mctx.lineWidth=2.5;mctx.stroke();
    mctx.fillStyle='#585345';
    for(var clipY=118;clipY<163;clipY+=18)mctx.fillRect(188,clipY,8,3);
    mctx.fillRect(173,73,8,3);mctx.fillRect(160,44,3,8);
    mctx.fillStyle='#cab981';mctx.fillRect(190,117,4,1);mctx.fillRect(175,73,4,1);
    mctx.fillStyle='#332c22';mctx.fillRect(168,127,48,12);
    mctx.fillStyle='#c3a363';mctx.fillRect(168,127,48,1);
    mctx.fillStyle='#f9dc90';mctx.font='bold 8px monospace';mctx.fillText('SEKRING',192,136);
    mctx.fillRect(170,132,1,2);mctx.fillRect(212,132,1,2);
    mctx.restore();

    mctx.save();
    mctx.font='bold 8px monospace';
    sills.forEach(function(s){
      var x=s[0]*TILE+1, y=s[1]*TILE+10, w=s[2]*TILE-2;
      mctx.fillStyle='#44382b';mctx.fillRect(x,y,w,13);
      mctx.fillStyle='#b5a272';mctx.fillRect(x+1,y,w-2,1);
      mctx.fillStyle='#8f805d';mctx.fillRect(x+1,y+10,w-2,1);
      mctx.fillStyle='#1c211c';mctx.fillRect(x+2,y+5,2,2);mctx.fillRect(x+w-4,y+5,2,2);
      mctx.fillStyle='#ffe2a8';mctx.fillText(s[3],x+w/2,y+9);
      mctx.fillStyle='#28312c88';
      for(var chip=0;chip<w;chip+=5)mctx.fillRect(x+chip,y+(chip*7+s[0])%11,2,1);
    });
    mctx.restore();

    // 5. Detailed Hospital Beds, Morgue Steel Tables, Nurse Counter & Fallen IV Stands
    beds.forEach(function (b) {
      var bx = b.c * TILE;
      var by = b.r * TILE;
      // The casters leave parallel black arcs in the disinfectant. No part
      // of the solid bed outline extends outside its collision footprint.
      mctx.save();mctx.translate(bx,by);
      mctx.fillStyle='#04110db5';mctx.fillRect(3,5,30,29);
      mctx.fillStyle='#06140f70';mctx.fillRect(6,8,28,28);
      if(b.r!==8){
        for(let side of [3,27]){
          mctx.strokeStyle='#241e1885';mctx.lineWidth=.8;
          mctx.beginPath();mctx.moveTo(side,6);mctx.quadraticCurveTo(side-1,-4,side-8,-10);mctx.stroke();
          mctx.beginPath();mctx.moveTo(side,27);mctx.quadraticCurveTo(side+1,36,side+5,40);mctx.stroke();
          for(let wheel of [2,27]){
            mctx.fillStyle='#0e1918';mctx.fillRect(side-1,wheel-1,4,5);
            mctx.fillStyle='#79837a';mctx.fillRect(side,wheel,2,1);
          }
        }
      }
      mctx.restore();
      if (b.r === 8 && (b.c === 9 || b.c === 10)) {
        // Wooden Nurse Station Counter
        if (texWood) {
          mctx.drawImage(texWood, 0, 0, 32, 32, bx + 2, by + 4, TILE - 4, TILE - 8);
        } else {
          mctx.fillStyle = '#3a3026';
          mctx.fillRect(bx + 2, by + 4, TILE - 4, TILE - 8);
        }
        mctx.strokeStyle = '#685948';
        mctx.strokeRect(bx + 2.5, by + 4.5, TILE - 5, TILE - 9);
        // Scattered papers on counter
        mctx.fillStyle = 'rgba(218, 214, 198, 0.55)';
        mctx.fillRect(bx + 7, by + 9, 8, 6);
      } else if (b.r <= 3 || b.r >= 17) {
        // Cold Morgue / Operating Steel Autopsy Table
        if (texSteel) {
          mctx.drawImage(texSteel, 0, 0, 32, 32, bx + 4, by + 3, TILE - 8, TILE - 6);
        } else {
          mctx.fillStyle = '#566468';
          mctx.fillRect(bx + 4, by + 3, TILE - 8, TILE - 6);
        }
        mctx.strokeStyle = '#253134';
        mctx.strokeRect(bx + 4.5, by + 3.5, TILE - 9, TILE - 7);
        // Dried stain on table
        // Rails, straps and a collapsed shroud, with toes protruding under the hem.
        mctx.save(); mctx.translate(bx+16,by+16);
        mctx.fillStyle='#17211e'; mctx.fillRect(-10,-11,20,22);
        mctx.fillStyle='#532a1e'; mctx.fillRect(-9,-10,18,21);
        mctx.fillStyle='#a59676'; mctx.fillRect(-3,8,2,5); mctx.fillRect(1,8,2,4);
        var sheet = mctx.createLinearGradient(-8,0,8,0);
        sheet.addColorStop(0,'#27241c');sheet.addColorStop(.26,'#6a6557');sheet.addColorStop(.42,'#999989');
        sheet.addColorStop(.61,'#56554a');sheet.addColorStop(.75,'#727467'); sheet.addColorStop(1,'#383931');
        mctx.fillStyle=sheet;
        mctx.beginPath(); mctx.ellipse(0,-8,3.8,4.1,0,0,Math.PI*2); mctx.fill();
        mctx.beginPath(); mctx.moveTo(-8,-3); mctx.quadraticCurveTo(0,-9,7,-4);
        mctx.lineTo(4,9); mctx.lineTo(-4,10); mctx.fill();
        mctx.strokeStyle='#696859'; mctx.lineWidth=.7;
        mctx.beginPath(); mctx.moveTo(-6,-3);mctx.lineTo(3,1);mctx.lineTo(-4,4);mctx.stroke();
        mctx.fillStyle='rgba(94,20,13,.77)';
        for (var bleed=0;bleed<22;bleed++) mctx.fillRect(drip()*5,drip()*6-5,1.4,1);
        for(let fold=0;fold<6;fold++){
          const side=fold%2?-1:1;
          mctx.strokeStyle=fold%2?'#151819ad':'#342720d4';mctx.lineWidth=.9;
          mctx.beginPath();mctx.moveTo(side*(6-fold*.48),fold*2-4);
          mctx.quadraticCurveTo(0,fold*2-2,side*1.1,fold*2-.3);mctx.stroke();
        }
        mctx.strokeStyle='#2e251e';mctx.lineWidth=1.4;
        mctx.beginPath();mctx.moveTo(-4,-6);mctx.lineTo(4,-5);mctx.lineTo(7,-7);mctx.stroke();
        mctx.fillStyle='#322b25';mctx.fillRect(-6,8,12,1);
        mctx.fillStyle='#b5a386';mctx.fillRect(2,9,4,4);
        mctx.fillStyle='#651e12';mctx.fillRect(3,10,2,1);
        mctx.restore();
      } else {
        // Rusted Iron Ward Bed with stained mattress & yellowed pillow
        mctx.fillStyle = '#2d2622';
        mctx.fillRect(bx + 3, by + 2, TILE - 6, TILE - 4);
        mctx.save();mctx.translate(bx,by);
        const cotton=mctx.createLinearGradient(5,0,27,0);
        cotton.addColorStop(0,'#4b594f');cotton.addColorStop(.33,'#858471');cotton.addColorStop(1,'#474942');
        mctx.fillStyle=cotton;mctx.fillRect(5,4,22,24);
        mctx.fillStyle='#393527';mctx.fillRect(9,6,15,7);
        mctx.fillStyle='#9b957e';mctx.fillRect(8,5,15,6);
        mctx.fillStyle='#57493a';mctx.fillRect(11,7,8,2);
        mctx.fillStyle=b.c===3?'#394f48':'#454139';
        mctx.beginPath();mctx.moveTo(5,14);mctx.lineTo(24,17);mctx.lineTo(27,13);
        mctx.lineTo(27,28);mctx.lineTo(5,28);mctx.fill();
        mctx.strokeStyle='#91a28d';mctx.lineWidth=1;mctx.beginPath();
        mctx.moveTo(5,14);mctx.lineTo(24,17);mctx.lineTo(26,14);mctx.stroke();
        for(let pleat=0;pleat<5;pleat++){
          mctx.strokeStyle=pleat%2?'#101e1d':'#647062';
          mctx.beginPath();mctx.moveTo(6+pleat*4,18);mctx.lineTo(8+pleat*3,27);mctx.stroke();
        }
        mctx.strokeStyle='#552119';mctx.lineWidth=1;
        mctx.beginPath();mctx.moveTo(27,5);mctx.bezierCurveTo(13,13,31,27,14,21);mctx.stroke();
        mctx.restore();
        // Rusted IV stand base next to bed
        mctx.strokeStyle = '#6e5246';
        mctx.beginPath();
        mctx.arc(bx + TILE - 4, by + 6, 3, 0, Math.PI * 2);
        mctx.stroke();
      }
      if(b.r!==8){
        for(const rail of [2,28]){
          mctx.fillStyle='#192322';mctx.fillRect(bx+rail,by+4,3,24);
          mctx.fillStyle='#81918b';mctx.fillRect(bx+rail,by+4,1,24);
          mctx.fillStyle='#494135';mctx.fillRect(bx+rail,by+12,2,7);
        }
        mctx.fillStyle='#273433';mctx.fillRect(bx+4,by+28,24,2);
        mctx.fillStyle='#9a9886';mctx.fillRect(bx+4,by+28,24,1);
      }
    });
  }

  // Geometry & Raycast helpers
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

  function fitsWard(x,y,r) {
    var left=Math.floor((x-r)/TILE),right=Math.floor((x+r)/TILE);
    var top=Math.floor((y-r)/TILE),bottom=Math.floor((y+r)/TILE);
    return !isSolidTile(left,top)&&!isSolidTile(right,top)&&
      !isSolidTile(left,bottom)&&!isSolidTile(right,bottom);
  }

  // At a narrow turn the centre can clear a doorway before the shoulder.
  // Spend this step moving along the jamb. Never jump ahead, round a blind
  // corner, steer the pursuer or override a deliberate diagonal.
  function clearShoulder(dx,dy,horizontal) {
    var r=player.radius,x=player.x,y=player.y;
    var along=horizontal?dx:dy,across=horizontal?dy:dx;
    if(!along||Math.abs(across)>.24*Math.abs(along))return false;
    var edge=along+Math.sign(along)*r;
    var c=Math.floor((horizontal?x+edge:x)/TILE);
    var row=Math.floor((horizontal?y:y+edge)/TILE);
    if(isSolidTile(c,row))return false;
    var offset=horizontal?(row+.5)*TILE-y:(c+.5)*TILE-x;
    var slide=Math.sign(offset)*Math.min(Math.abs(offset),Math.hypot(dx,dy));
    if(horizontal)y+=slide;else x+=slide;
    if(!slide||!fitsWard(x,y,r))return false;
    player.x=x;player.y=y;
    return true;
  }

  function moveWithCollision(ent, dx, dy) {
    var r=ent.radius;
    // Resolve near-vertical stick movement first so slight touch drift
    // cannot consume the same movement budget twice.
    if(ent===player&&dy&&Math.abs(dx)<=.24*Math.abs(dy)){
      if(fitsWard(ent.x,ent.y+dy,r))ent.y+=dy;
      else if(clearShoulder(dx,dy,false))return;
      if(dx&&fitsWard(ent.x+dx,ent.y,r))ent.x+=dx;
      return;
    }
    if(dx){
      if(fitsWard(ent.x+dx,ent.y,r))ent.x+=dx;
      else if(ent===player&&clearShoulder(dx,dy,true))return;
    }
    if(dy&&fitsWard(ent.x,ent.y+dy,r))ent.y+=dy;
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    var d = dist(x1, y1, x2, y2);
    var steps = Math.ceil(d / 8);
    if (steps <= 1) return true;
    var stepX = (x2 - x1) / steps;
    var stepY = (y2 - y1) / steps;
    for (var i = 1; i < steps; i++) {
      if (isWallTile(Math.floor((x1 + stepX * i) / TILE), Math.floor((y1 + stepY * i) / TILE))) {
        return false;
      }
    }
    return true;
  }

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
        var u = side === 0 ? ((hitY % TILE + TILE) % TILE) / TILE : ((hitX % TILE + TILE) % TILE) / TILE;
        return { dist: Math.max(1, d), side: side, hit: true, u: u, panel:(side===0?mapY:mapX)&3 };
      }
    }
    return { dist: maxDist, side: side, hit: false, u: 0 };
  }

  function computePath(startX, startY, goalX, goalY) {
    var sc = clamp(Math.floor(startX / TILE), 0, COLS - 1);
    var sr = clamp(Math.floor(startY / TILE), 0, ROWS - 1);
    var gc = clamp(Math.floor(goalX / TILE), 0, COLS - 1);
    var gr = clamp(Math.floor(goalY / TILE), 0, ROWS - 1);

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
      if (cur === goalIdx) { found = true; break; }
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
    return {
      x: clamp(localRight / 85, -3.5, 3.5),
      z: clamp(-localForward / 85, -3.5, 3.5)
    };
  }

  function alertMonsterAt(tx, ty, chaseImmediately) {
    if (monster.stunnedFor>0) return;
    monster.sweep=null;
    monster.targetX = tx;
    monster.targetY = ty;
    // A moving target in an uninterrupted chase is repathed by pathTimer.
    if (!chaseImmediately || monster.state !== 'CHASE') {
      monster.path = computePath(monster.x, monster.y, tx, ty);
      monster.pathTimer = .32;
    }
    monster.waitTimer = 0;
    if (chaseImmediately) {
      if (monster.state !== 'CHASE') {
        window.WarungIndieSDK?.achieve?.('sj-spotted');
        window.HospitalAudio.triggerVacuumSilence(0.85);
        if (monster.alertCooldown <= 0) {
          var rel = getMonsterRel3D();
          window.HospitalAudio.playSpotScare();
          window.HospitalAudio.playVocalHorror('guttural_groan', rel.x, 0, rel.z, 0.9);
          window.HospitalAudio.haptic([70, 40, 110], 'lg');
          flashBoost = 0.55;
          monster.alertCooldown = 3.2;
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
    if (idx === monster.lastPatrolIdx) idx = (idx + 3) % PATROL_POINTS.length;
    monster.lastPatrolIdx = idx;
    var pt = PATROL_POINTS[idx];
    monster.targetX = (pt.c + 0.5) * TILE;
    monster.targetY = (pt.r + 0.5) * TILE;
    monster.path = computePath(monster.x, monster.y, monster.targetX, monster.targetY);
  }

  var watchers=[
    {name:'Lastri',sight:1.36,ear:82,patience:10,warning:'Bu Lastri masih keliling. Kalau kau bisa lihat lampunya, dia bisa lihat kau. Belok di tikungan.'},
    {name:'Pasien',sight:.71,ear:224,patience:8,warning:'Pasien bedah itu buta sebelah. Tapi roda brankar saja bisa membangunkannya. Jalan pelan.'},
    {name:'Penjaga',sight:1,ear:124,patience:5,warning:'Seno masih hafal tempat kita ngumpet. Jangan pakai tirai yang sama dua kali.'}
  ];
  var stairs={x:48,y:48};
  function canTakeStairs(){return runFusesDone>=2 && runLoreCount>=(monster.nightmare?3:2);}
  function checkHiding(dt) {
    var spot=player.hideSpot;
    if(!player.hiding||!spot||monster.sawPlayerHide)return;
    spot.timer-=dt;
    if(spot.timer<2.8&&!spot.rustle) {
      spot.rustle=true;
      alertMonsterAt(spot.x,spot.y,false);
      showToast(spot.cast?'Dia ingat tempat ini. Keluar!':!rustleInReach()?'Tak sempat mengalihkannya. Keluar!':
        (spot.cart?'Roda berderit. ':'Kain berdesir. ')+'Tahan SIGHT-JACK sampai muncul LEPAS.',true,2.7);
    }
    if(spot.timer<=0){
      monster.sawPlayerHide=true;
      alertMonsterAt(spot.x,spot.y,true);
      showToast('Dia sudah tahu. Lari!',true,2);
    }
  }
  var wingLabels=['','BARAT','TIMUR','UTARA'];
  function fuseWanted(){return player.plus&&runFusesDone<3?player.order[runFusesDone]:0;}
  function stopFeign(){
    monster.feint=null;
    monster.feintCooldown=6+Math.random()*5;
  }
  // She keeps moving her eyes while turning her back. Crossing a wall during
  // that short interval leaves her with only the last observed tile.
  function tryFeign(dt,canSee,distance,angle){
    monster.feintCooldown=Math.max(0,monster.feintCooldown-dt);
    if(!monster.feint){
      if(!canSee||graceTimer>0||monster.feintCooldown||monster.state==='CHASE'||
          player.hiding||distance<65||distance>182)return false;
      monster.feint={
        aimX:player.x,aimY:player.y,lost:false,
        time:Math.max(.94,(player.plus?1.5:2.15)-.19*player.reverseCount-.24*(window.Malam?.pressure||0)),
        angle:angle+Math.PI*(monster.feints%2?.76:-.76)
      };
      monster.feints++;
      showToast('Dia lewat begitu saja. Tapi jari telunjuknya masih mengarah padamu. Belok sekarang.',true,2);
      window.HospitalAudio.playGurneySqueak(player.x<monster.x?-.65:.65);
    }
    var f=monster.feint;
    // She is looking over her shoulder. Her hand can follow an exposed
    // player even outside the lamp cone, but stops at a corner or curtain.
    f.lost=distance>=203||(player.hiding&&!monster.sawPlayerHide)||
      !hasLineOfSight(monster.x,monster.y,player.x,player.y);
    if(!f.lost){f.aimX=player.x;f.aimY=player.y;}
    monster.angle=lerpAngle(monster.angle,f.angle,Math.min(1,dt*6));
    monster.walkPhase+=dt*1.3;
    f.time-=dt;
    if(distance>=35&&f.time>0)return true;
    var caught=!f.lost;
    stopFeign();
    if(caught){
      monster.sawPlayerHide=player.hiding;
      monster.angle=angle;
      monster.linkSenseBoost=1.45;
      alertMonsterAt(player.x,player.y,true);
      showToast('Dia pura-pura tak melihatmu. Lari!',true,2.4);
    }else {
      monster.evaded++;
      alertMonsterAt(f.aimX,f.aimY,false);
      showToast('Telunjuknya berhenti. Dia meraba tempat terakhirmu.',false,1.8);
    }
    return false;
  }
  window.Malam?.dialogueWhen?.(()=>mode==='playing'&&!chapter?.active&&!dispatch.open&&
    !player.triage?.pending&&!player.hiding&&!isSightJackHeld&&!isActionHeld&&
    !player.drag&&!player.whistle&&!monster.feint&&!monster.visit&&!monster.sweep&&
    monster.state==='PATROL'&&(monster.x-player.x)**2+(monster.y-player.y)**2>185*185&&
    !player.wardBeds?.some(b=>b.warning&&!b.hit&&!b.locked&&(b.x-player.x)**2+(b.y-player.y)**2<122*122));
  window.Malam?.incident?.(function(e){
    if(mode!=='playing'||monster.stunnedFor||monster.feint)return;
    var bed=beds[e.index%beds.length];
    if(!bed)return;
    monster.visit={x:bed.x,y:bed.y,life:e.rare?4:2,side:e.phase%2?1:-1};
    if(e.rare&&monster.state==='PATROL'){
      alertMonsterAt(bed.x,bed.y,false);
      window.HospitalAudio.playPagingChime();
    }
  });
  // The two empty beds have their own legal paths through the same tile grid.
  // A brake locks one permanently. If it reaches the player, the nurse hears it.
  // Emergency distribution board. The nurse can copy a name or a reading,
  // never both the current wrist stamp and the changing trace.
  var dispatch=document.getElementById('dispatch');
  var bandList=document.getElementById('dispatch-list'),bandRule=document.getElementById('dispatch-rule');
  var bandText=document.getElementById('dispatch-line'),bandGo=document.getElementById('dispatch-go');
  var bandScreen=dispatch.querySelector('canvas').getContext('2d');
  dispatch.addEventListener('cancel',function(e){e.preventDefault();});
  window.addEventListener('keydown',function(e){
    if(!dispatch.open)return;
    e.stopImmediatePropagation();
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
    if(/^[123]$/.test(e.key)){
      e.preventDefault();
      bandList.children[+e.key-1].click();
    }
  },true);
  function beginDispatch(){
    var tr=player.triage;
    releaseHeldInputs();
    var n=runFusesDone===1;
    var stamp=String(Math.floor(20+Math.random()*55));
    var names=n?['Dewi','Reno','Iwan']:['Yati','Bram','Elok'];
    var offset=Math.floor(Math.random()*3);
    tr.rows=names.map(function(name,i){
      var role=(i+offset)%3;
      return {name:name,bed:i+(n?4:11),stamp:role===2?String(Number(stamp)+1):stamp,
        fake:role===2,urgent:role===0,value:role===0?(n?2:7):role===1?(n?5:3):(n?1:9),seen:false};
    });
    tr.index=-1;tr.limit=monster.nightmare?16:window.Malam?.easy?39:player.plus?22:28;tr.remaining=tr.limit;
    tr.session++;tr.pending=false;tr.glare=0;tr.sec=0;
    bandRule.textContent='Stempel malam ini '+stamp+'. '+(n?'Baca daya cadangan. Kirim ranjang ke angka terendah.':'Baca tekanan pintu. Utamakan angka tertinggi.')+' Abaikan stempel palsu.';
    bandList.replaceChildren();
    tr.rows.forEach(function(row,i){
      var button=document.createElement('button');button.type='button';
      button.dataset.patient=i;button.textContent='R'+row.bed+' · '+row.name+' · periksa';
      button.setAttribute('aria-pressed','false');
      button.setAttribute('aria-keyshortcuts',String(i+1));
      button.onclick=function(){
        tr.index=i;row.seen=true;
        for(var j=0;j<3;j++){
          bandList.children[j].classList.toggle('chosen',i===j);
          var pressed=String(i===j);
          if(bandList.children[j].getAttribute('aria-pressed')!==pressed)
            bandList.children[j].setAttribute('aria-pressed',pressed);
        }
        hudText(button,'R'+row.bed+' · '+row.name+' · '+row.stamp+' · '+row.value+' unit');
        bandText.textContent=row.fake?(tr.saved.length?'“Ini '+tr.saved[0]+'. Saya masih di atas, Sus. Siapa yang tadi turun?”':
          '“Boleh pakai gelangmu sebentar?” Suaranya persis suaramu.'):
          row.urgent?(n?'“Lampunya kedip, Sus. Titip bilang Ibu, tunggu di kios koran.”':'“Asap masuk lewat engsel. Di luar ada suara las, Sus!”'):
          n?'“Saya masih kuat. Cek yang di ujung dulu.”':'“Dulu waktu kebakaran, kami juga diminta tunggu di sini.”';
        if(row.fake)tr.glare=tr.rare?3:1.25;
        hudText(bandGo,'Kirim ke '+row.name+' · R'+row.bed);
      };
      bandList.append(button);
    });
    bandText.textContent='Ketuk baris atau tekan 1–3 untuk memeriksa gelang. Cocokkan stempelnya sebelum mengirim ranjang.';
    bandGo.textContent='Abaikan panggilan';
    dispatch.showModal();
    monitorDispatch(0);
  }
  function finishDispatch(timeout){
    if(!dispatch.open)return;
    var tr=player.triage, row=timeout?null:tr.rows[tr.index];
    dispatch.close();
    if(row?.urgent){
      tr.saved.push(row.name);player.insulators++;sightJackHeat=0;
      window.Malam?.reply?.(3,0);
      monster.stunnedFor=Math.max(monster.stunnedFor,1.9);
      window.HospitalAudio.playPagingChime();
      showToast(row.name+' dibawa turun. Dapat isolasi. Suster berhenti sebentar.',false,4);
    }else{
      tr.missed++;player.drag=1.2;monster.linkSenseBoost=3;
      alertMonsterAt(player.x,player.y,false);
      window.HospitalAudio.playGurneySqueak(.62);
      var urgent=tr.rows.find(r=>r.urgent);
      tr.lastMissed=tr.lastMissed?tr.lastMissed+' dan '+urgent.name:urgent.name;
      showToast(row?.fake?'Stempel palsu. Ranjang kembali membawa Suster. Ia mengenal suaramu.':
        (timeout?'Waktu habis. ':'')+'R'+urgent.bed+' butuh ranjang lebih dulu. Alarm membocorkan posisimu.',true,4);
    }
  }
  bandGo.addEventListener('click',function(){finishDispatch(false);});
  function monitorDispatch(dt){
    var tr=player.triage;
    tr.remaining-=dt;tr.glare=Math.max(0,tr.glare-dt);
    if(tr.remaining<=0){finishDispatch(true);return;}
    var sec=Math.ceil(tr.remaining);
    if(sec!==tr.sec){
      tr.sec=sec;
      dispatch.classList.toggle('last-call',sec<=5);
      document.getElementById('dispatch-lamp').textContent='TRIASE '+tr.session+'/2  ·  '+sec+' DETIK';
    }
    var c=bandScreen,t=tr.limit-tr.remaining;
    c.fillStyle='#04110d';c.fillRect(0,0,308,100);
    c.fillStyle='#143124';
    for(var x=0;x<308;x+=12)c.fillRect(x,0,1,100);
    for(var y=0;y<100;y+=12)c.fillRect(0,y,308,1);
    for(var i=0;i<3;i++){
      var row=tr.rows[i];
      var selected=tr.index===i;
      c.font='bold 11px monospace';c.fillStyle=selected?'#fff0bd':'#a1cead';
      c.fillText('R'+row.bed,4,22+31*i);
      if(row.seen)c.fillText('#'+row.stamp,281,22+31*i);
      c.beginPath();c.strokeStyle=selected?'#e4d19c':'#5e966d';c.lineWidth=1.4;
      for(var j=30;j<=275;j+=2){
        // The counterfeit wristband sends a reversed trace back to the station.
        var beat=(j+((t*(row.urgent?77:49))%360)*(row.fake?-1:1)+360+i*12)%72;
        var yy=19+31*i+(row.seen?Math.sin(beat*.36)*Math.exp(-Math.pow(beat-20,2)/73)*(row.fake?-13:13):Math.sin(j*.25+t)*1.5);
        c.lineTo(j,yy);
      }
      c.stroke();
    }
    if(tr.glare>0){
      c.save();c.globalAlpha=Math.min(.88,tr.glare*2);
      c.translate(154+Math.sin(t*6)*28,48);c.rotate(.27*Math.cos(t*6));
      c.fillStyle='#0a0d0c';c.beginPath();c.ellipse(0,4,37,55,0,0,6.3);c.fill();
      c.strokeStyle='#adbc99';
      for(var k=0;k<25;k++){
        var ix=k-12;
        c.beginPath();c.moveTo(ix*1.6,-22-Math.abs(ix));c.lineTo(ix*2.5,-7);
        c.lineTo(ix*1.8,18+Math.sin(k*2.4+t)*7);c.lineTo(ix*1.4,30+Math.cos(k)*3);c.stroke();
      }
      c.fillStyle='#080907';c.fillRect(-24,-9,48,10);
      c.fillStyle='#efebd5';c.fillRect(-13,-6,4,2);c.fillRect(11,-5,4,2);
      c.restore();
    }
    c.fillStyle=sec<=5?'#ff967e':'#b7c998';c.fillRect(0,97,308*tr.remaining/tr.limit,3);
  }
  function resetWard(){
    if(dispatch.open)dispatch.close();
    player.triage={saved:[],missed:0,session:0,rare:Math.random()<.16};
    player.wardBeds=[[4,10],[10,5]].map(function(cr,i){
      return {x:(cr[0]+.5)*TILE,y:(cr[1]+.5)*TILE,angle:Math.PI,number:i+1,
        go:i?9:1.7,locked:false,hit:false,turn:0,repath:0,path:[],warning:false};
    });
    player.wardVoiced=false;
    player.findingFeet=!saveData.wins&&!saveData.deaths;
    player.whistle=null;
    player.braked=0;player.collisions=0;player.drag=0;
  }
  function updateWard(dt){
    if(!player.wardVoiced&&elapsedTime>1.2){
      player.wardVoiced=true;
      window.Malam?.voice?.();
    }
    player.drag=Math.max(0,player.drag-dt);
    for(var bed of player.wardBeds){
      if(bed.locked||bed.hit||elapsedTime<bed.go||player.hiding)continue;
      var range=dist(player.x,player.y,bed.x,bed.y);
      var sight=range<165&&hasLineOfSight(bed.x,bed.y,player.x,player.y);
      if(!bed.warning&&range<122){
        bed.warning=true;
        window.HospitalAudio.playGurneySqueak(bed.x>player.x?.7:-.7);
        showToast('Ranjangnya jalan sendiri. Begitu tombol aksi berubah, tekan REM RODA.',true,3.4);
      }
      if(sight&&range<17){
        bed.hit=true;player.collisions++;
        player.drag=1.65;
        flashBoost=.26;
        window.HospitalAudio.playGurneySqueak(0);
        alertMonsterAt(bed.x,bed.y,false);
        showToast('Roda menghantam kakimu. Dia dengar benturannya.',true,2.6);
        continue;
      }
      if((bed.repath-=dt)<=0){
        bed.repath=.52;
        bed.path=computePath(bed.x,bed.y,player.x,player.y);
      }
      while(bed.path.length&&dist(bed.x,bed.y,bed.path[0].x,bed.path[0].y)<2)bed.path.shift();
      var target=sight&&range<48?player:bed.path[0];
      if(!target)continue;
      var aim=Math.atan2(target.y-bed.y,target.x-bed.x);
      var watched=sight&&!isSightJackHeld&&Math.abs(normalizeAngle(aim+Math.PI-player.angle))<.85;
      var speed=watched?17:isSightJackHeld?73:48;
      if(player.plus)speed*=1.12;
      var roll=Math.min(speed*dt,dist(bed.x,bed.y,target.x,target.y));
      bed.x+=Math.cos(aim)*roll;bed.y+=Math.sin(aim)*roll;
      bed.turn+=roll*.36;
      bed.angle=lerpAngle(bed.angle,aim,Math.min(1,dt*8));
    }
  }
  function drawWard(sc){
    for(var bed of player.wardBeds){
      if(Math.abs(camera.x+VIEW_W*.5-bed.x)>VIEW_W*.5+28||Math.abs(camera.y+VIEW_H*.5-bed.y)>VIEW_H*.5+28)continue;
      sc.save();sc.translate(bed.x,bed.y);sc.rotate(bed.angle);
      sc.fillStyle='rgba(0,0,0,.66)';sc.fillRect(-20,-10,42,25);
      for(var side of [-1,1]){
        for(var wheel of [-1,1]){
          sc.fillStyle='#202326';sc.fillRect(wheel*14-3,side*12-1.5,6,3);
          sc.fillStyle='#93958c';sc.fillRect(wheel*14+Math.sin(bed.turn)*2,side*12-1,1,2);
        }
      }
      var sheet=sc.createLinearGradient(0,-10,0,10);
      sheet.addColorStop(0,'#3f4942');sheet.addColorStop(.22,'#b4b5a2');
      sheet.addColorStop(.69,'#898d7c');sheet.addColorStop(1,'#42433d');
      sc.fillStyle=sheet;sc.fillRect(-18,-10,36,20);
      sc.fillStyle='#bdbeaa';sc.fillRect(-17,-8,9,15);
      sc.strokeStyle='#52564f';sc.lineWidth=.7;
      for(var crease=0;crease<4;crease++){
        sc.beginPath();sc.moveTo(-5+crease*5,-9);
        sc.quadraticCurveTo(-8+crease*5,0,-2+crease*5,9);sc.stroke();
      }
      sc.strokeStyle=bed.locked?'#79dbb8':bed.hit?'#9d4234':'#d3c79e';sc.lineWidth=1.15;
      sc.strokeRect(-19,-11,38,22);
      sc.lineWidth=.68;sc.strokeStyle='#666757';sc.strokeRect(-16.5,-7.4,8,14);
      sc.fillStyle='#dad7c2';sc.fillRect(-15,-6,5,.7);
      for(var rail of [-1,1]){
        sc.fillStyle='#515349';sc.fillRect(-9,rail*10,19,1);
        sc.fillStyle='#dcdbc1';sc.fillRect(-9,rail*10-.6,19,.64);
        for(var pin=-8;pin<11;pin+=6)sc.fillRect(pin,rail*10-1,.8,3);
      }
      sc.fillStyle='#63281d';
      for(var spot=0;spot<13;spot++)sc.fillRect(-7+spot*.81,3+Math.sin(spot*4)*1.6,spot%4===1?2:.7,1.2);
      // A portable oxygen cylinder rattles against the rail. The lever flips across the gauge when braked.
      sc.save();sc.translate(-1,-12);
      sc.rotate(bed.hit?.38:bed.locked?0:Math.sin(bed.turn)*.08);
      sc.fillStyle='#121916';sc.fillRect(-11,-3,21,7);
      sc.fillStyle='#376052';sc.fillRect(-10,-2.5,17,5);
      sc.fillStyle='#89b2a0';sc.fillRect(-10,-2,17,1);
      sc.fillStyle='#d8d8c2';sc.fillRect(4,-2.5,3,5);
      sc.fillStyle='#b9a36e';sc.fillRect(7,-1,4,2);
      sc.fillStyle='#292e28';sc.fillRect(-7,-3,1.5,6);sc.fillRect(1,-3,1.5,6);
      sc.strokeStyle='#858779';sc.lineWidth=.75;sc.beginPath();
      sc.moveTo(11,0);sc.bezierCurveTo(20,0,15,6,11,7);sc.stroke();
      sc.translate(10,0);
      sc.fillStyle=bed.locked?'#a8deae':bed.hit?'#d05c44':'#ded5ab';
      sc.beginPath();sc.arc(0,0,2.4,0,6.29);sc.fill();
      sc.rotate(bed.locked?2.7:bed.hit?.8:-1.2);
      sc.fillStyle='#171a13';sc.fillRect(-.4,-.45,2.5,.9);
      sc.restore();

      if(!bed.hit&&!bed.locked){
        // An empty IV line whips behind the rail. Fingers fold down from underneath.
        var sway=Math.sin(bed.turn*.24)*3;
        sc.strokeStyle='#aaad9a';sc.lineWidth=.8;sc.beginPath();
        sc.moveTo(-17,9);sc.bezierCurveTo(-30,10+sway,-12,16,-8,13);sc.stroke();
        for(var digit=0;digit<4;digit++){
          var curl=Math.cos(bed.turn*.15+digit)*1.2;
          sc.strokeStyle='#aa9481';sc.lineWidth=1.4;sc.beginPath();
          sc.moveTo(11-digit*2,11);sc.lineTo(10-digit*2,8);sc.lineTo(9-digit*2+curl,6);sc.stroke();
        }
      }
      sc.restore();
    }
  }
  function resetGame() {
    window.Malam?.begin();
    chapter.reset();
    monster.nightmare=!!window.Malam?.nightmare;
    player.plus=!!window.Malam?.plus;
    player.order=[[1,3,2],[3,1,2],[2,3,1],[2,1,3],[3,2,1]][Math.floor(Math.random()*5)];
    Object.assign(monster,{feint:null,feintCooldown:0,feints:0,evaded:0,visit:null});
    monster.profile=watchers[Math.floor(Math.random()*watchers.length)];
    parseMap();
    resetWard();
    [[2,15],[17,5]].forEach(function(cell){
      hidingSpots.push({c:cell[0],r:cell[1],x:(cell[0]+.5)*TILE,y:(cell[1]+.5)*TILE,cart:true});
    });
    buildStaticMapCanvas();
    releaseHeldInputs();
    keys = {};
    document.title = 'SIGHT-JACK: BANGSAL 13';

    elapsedTime = 0;
    resetChart();
    graceTimer = hardMode ? 3.0 : window.Malam?.easy ? 8 : 5.0;
    runFusesDone = 0;
    runLoreCount = 0;
    player.insulators = 0;
    player.reverseCharge = true;
    player.reverseCount = 0;
    player.reverseHold = 0;
    monster.stunnedFor = 0;
    monster.clutch=null;monster.dodged=0;
    monster.rising=0;
    dom.btnSightjack.classList.remove('reverse-ready');
    monster.trail = [];
    elevatorUnlocked = false;
    isSightJackHeld = false;
    sightJackHeat = 0;
    sightJackSelfShocked = false;
    sightJackOverloaded = false;
    isActionHeld = false;
    currentPrompt = null;
    lastPromptKey = '';
    heartbeatTimer = 0.6;
    chimeTimer = 14 + Math.random() * 12;
    gurneyTimer = 10 + Math.random() * 12;
    vocalTimer = 7.5 + Math.random() * 5;
    falseCueTimer = 14 + Math.random() * 12;
    fakeoutTimer = 12 + Math.random() * 10;
    fakeout = null;
    currentTension = 0.12;
    flashBoost = 0;
    darkBlind = 0;
    radarPulseBoost = 0;
    micSpikeFlashTimer = 0;
    scareTimer = 0;
    scareReason = '';
    scareTip = '';
    scareLungeTriggered = false;
    syncMicUI();
    if (dom.hudMicIndicator) dom.hudMicIndicator.classList.remove('spiked');

    player.angle = -Math.PI / 2;
    player.hiding = false;
    player.hideSpot = null;
    player.channelingFuse = null;
    player.fuseSparkTimer = 0;
    player.stepTimer = 0;
    player.walkPhase=0;player.weight=0;

    monster.angle = Math.PI / 2;
    monster.hipAngle=monster.angle;
    monster.state = 'PATROL';
    monster.waitTimer = hardMode ? 0.6 : 1.2;
    monster.lostSightTimer = 0;
    monster.stepTimer = 0.4;
    monster.walkPhase = 0;
    monster.sweep=null;
    monster.sawPlayerHide = false;
    monster.alertCooldown = 0;
    monster.linkSenseBoost = 0;
    monster.stuckTimer = 0;
    monster.lastCheckX = monster.x;
    monster.lastCheckY = monster.y;
    pickNextPatrol();

    camera.x = clamp(player.x - VIEW_W / 2, 0, WORLD_W - VIEW_W);
    camera.y = clamp(player.y - VIEW_H / 2, -32, WORLD_H - VIEW_H + 48);

    dom.hudHardBadge.classList.toggle('hidden', !hardMode);
    dom.hideOverlay.classList.add('hidden');
    dom.sjOverlay.classList.add('hidden');
    dom.stageWrap.classList.remove('sj-active');
    dom.fuseProgressWrap.classList.add('hidden');
    dom.btnSightjack.classList.remove('active', 'hot');
    if (dom.sjBtnSub) dom.sjBtnSub.textContent = 'tahan: intip matanya';
    if (dom.sjHeatBar) dom.sjHeatBar.style.width = '0%';
    if (dom.sjLinkFill) dom.sjLinkFill.style.width = '0%';
    updateHudCounts();
    updateRadar(0, 0, 0, 0);

    showToast(player.plus?'Listrik harus dipasang berurutan. Mulai dari '+wingLabels[fuseWanted()]+'. Cek urutan di atas.':monster.profile.warning, false, 6);
  }

  function updateHudCounts() {
    if (dom.hudFusesTxt) dom.hudFusesTxt.textContent = fuseWanted()?wingLabels[fuseWanted()]+' '+runFusesDone+'/3':'SEKRING ' + runFusesDone + '/3';
    window.Malam?.gauge?.(dom.hudFusesTxt, runFusesDone/3);
    if (dom.hudFuses) dom.hudFuses.classList.toggle('ready', elevatorUnlocked);
    if (dom.hudLoreTxt) dom.hudLoreTxt.textContent = runLoreCount + '/3';
    if (dom.helpLoreProgress) {
      dom.helpLoreProgress.textContent = 'rekam medis ditemukan: ' + saveData.loreFound.length + '/3';
    }
  }

  function startGame() {
    window.HospitalAudio.init();
    syncMuteUI();
    window.HospitalAudio.setPaused(false);
    if (typeof window.HospitalAudio.resetMix === 'function') {
      window.HospitalAudio.resetMix();
    }
    resetGame();
    mode = 'playing';
    lastFrameTime = performance.now();

    dom.screenStart.classList.add('hidden');
    dom.screenGameover.classList.add('hidden');
    dom.screenVictory.classList.add('hidden');
    dom.modalHelp.classList.add('hidden');
    dom.modalLore.classList.add('hidden');
    dom.hudTop.classList.remove('hidden');
    dom.controlsDeck.classList.remove('hidden');
  }

  function syncMicUI() {
    var active = !!(micSensor && micSensor.isEnabled());
    if (dom.btnMicToggle) {
      dom.btnMicToggle.classList.toggle('active', active);
      dom.btnMicToggle.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    if (dom.micToggleText) dom.micToggleText.textContent = active ? 'Mic: On' : 'Mic';
    if (dom.hudMicIndicator) {
      dom.hudMicIndicator.classList.toggle('hidden', !active);
      if (!active) dom.hudMicIndicator.classList.remove('spiked');
    }
  }

  function syncGyroUI() {
    var active = !!(gyroSensor && gyroSensor.isEnabled && gyroSensor.isEnabled());
    if (dom.btnGyroToggle) {
      dom.btnGyroToggle.classList.toggle('active', active);
      dom.btnGyroToggle.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    if (dom.gyroToggleText) dom.gyroToggleText.textContent = active ? 'Gyro: On' : 'Gyro';
  }

  // One clinical contact print. No camera access, save data or coordinates:
  // the frame and the location are exactly what the player saw on release.
  var lastFilmTime=-1, lastTrace=-1, lastAudibleBeat=-5, tracePhase=0;
  var wideChart=window.matchMedia('(min-width: 940px) and (min-aspect-ratio: 5/4) and (min-height: 560px)');
  var sideChart=window.matchMedia('(min-width:500px) and (min-height:280px) and (max-height:540px) and (min-aspect-ratio:4/3)');
  function resetChart() {
    lastFilmTime=lastTrace=-1;lastAudibleBeat=-5;tracePhase=0;
    dom.chart.hidden=true;dom.print.hidden=true;
    dom.stageWrap.appendChild(dom.print);
    dom.printFrame.getContext('2d').clearRect(0,0,320,198);
    dom.printPlace.textContent=dom.printClock.textContent='';
    dom.btnHelp.classList.remove('has-print');
    dom.btnHelp.setAttribute('aria-label','Denah, catatan dan jeda');
  }
  function mayPrint(){
    return player.reverseHold>=.32 && sightJackHeat<.70 && !sightJackOverloaded;
  }
  function keepFilm(){
    if(!mayPrint())return;
    const src=window.NightStage?.publicSurface(canvas)||canvas;
    const w=src.width,h=src.height;
    if(w<=1||h<=1)return;
    const c=dom.printFrame.getContext('2d');
    c.save();
    try{
      c.fillStyle='#130b09';c.fillRect(0,0,320,198);
      // The plate fits the whole frame, including the edges of the curtain.
      const z=Math.min(320/w,198/h),x=(320-w*z)*.5,y=(198-h*z)*.5;
      if('filter' in c)c.filter='saturate(.56) brightness(1.5)';
      c.drawImage(src,x,y,w*z,h*z);
      c.filter='none';
      c.fillStyle='#1003043a';
      for(let j=0;j<198;j+=4)c.fillRect(0,j,320,1);
      c.strokeStyle='#ddd6ad99';c.lineWidth=1;
      c.strokeRect(x+.8,y+.8,w*z-1.6,h*z-1.6);
    }finally{c.restore()}
    lastFilmTime=elapsedTime;
    dom.printPlace.textContent=dom.sjRoomLabel.textContent.replace(/^MATA ENTITAS:\s*/i,'');
    dom.printClock.textContent=dom.hudClock.textContent;
    dom.btnHelp.classList.add('has-print');
    dom.btnHelp.setAttribute('aria-label','Denah dan jeda. Citra terakhir di '+dom.printPlace.textContent);
  }
  function monitorWard() {
    const attached=mode==='playing' && !isSightJackHeld && !player.hiding;
    const wide=attached&&wideChart.matches;
    const side=mode==='playing'&&sideChart.matches&&!player.hiding;
    const show=side||wide;
    dom.chart.hidden=!show;
    dom.print.hidden=!(wide&&lastFilmTime>=0&&elapsedTime-lastFilmTime<8);
    if(!show)return;
    const ready=side&&(canReverseLink()||canCastRustle());
    const hot=sightJackHeat>=.70,live=elapsedTime-lastAudibleBeat<1.32;
    dom.chart.classList.toggle('release-now',ready);
    hudText(dom.vital,ready?'LEPAS':hot?'PANAS':live?'DETAK':'SIAGA');
    if(elapsedTime-lastTrace<.066)return;
    const dt=lastTrace<0?0:Math.min(.125,elapsedTime-lastTrace);
    lastTrace=elapsedTime;
    const g=dom.strip.getContext('2d');
    const steady=!!(window.NightOptions?.gentle||window.NightOptions?.still||quietJack?.matches);
    const danger=clamp(currentTension,0,1);
    // Advance the strip from the audible heartbeat. A quiet room leaves
    // only baseline wander. No new enemy detection range is introduced.
    if(!steady)tracePhase+=dt;
    const age=steady?0:elapsedTime-lastAudibleBeat;
    const interval=Math.max(.42,1.28-danger*.82);
    g.clearRect(0,0,344,122);
    g.lineWidth=2;g.strokeStyle=hot?'#e08b6e':live?'#c8d890':'#73c4ac';g.beginPath();
    for(let i=0;i<344;i+=2){
      const shift=(344-i)/130;
      let y=62+Math.sin(tracePhase*2.1-shift*3.7)*3+Math.sin(tracePhase*3.4+i*.21);
      if(live){
        const d=((age-shift)%interval+interval)%interval;
        y+=8*Math.exp(-Math.pow((d-.04)/.02,2))-43*Math.exp(-Math.pow((d-.066)/.018,2))+
            21*Math.exp(-Math.pow((d-.104)/.024,2))-9*Math.exp(-Math.pow((d-.24)/.046,2));
      }
      g.lineTo(i,y);
    }
    g.stroke();
    dom.meter.style.transform='scaleX('+sightJackHeat.toFixed(2)+')';
  }

  // Printed electrician's plan in the duty log. Redraw only on opening the log.
  function showWardPlan(){
    var map=document.getElementById('ward-plan');
    if(!map){
      var sheet=document.createElement('figure');
      sheet.className='ward-blueprint';
      sheet.innerHTML='<figcaption>DENAH LISTRIK · LT. 13 <small>XI / 1998</small></figcaption>'+
        '<canvas id="ward-plan" width="530" height="548" role="img" aria-label="Dari kamar mayat, koridor selatan menuju dua bangsal. Pos perawat menghubungkan keduanya ke bedah di utara. Lift di tenggara."></canvas>'+
        '<p><b>×</b> Sekring padam　<strong>✓</strong> Tersambung<br>PB dan PT itu pos barat dan timur. Di pintu OK, kabel kuning masuk ke panel bedah.</p>';
      dom.modalHelp.querySelector('.crumpled-note').before(sheet);
      map=sheet.querySelector('canvas');
    }
    var g=map.getContext('2d');
    g.save();g.scale(2,2);g.clearRect(0,0,300,274);
    g.translate(18,10);
    var unit=11.5;
    for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){
      var tile=MAP_ROWS[r][c],x=c*unit,y=r*unit;
      if(tile==='#'){
        g.fillStyle='#344846';g.fillRect(x,y,unit+.3,unit+.3);
      }else if(tile==='B'){
        g.fillStyle='#776e5e';g.fillRect(x+1,y+1,unit-2,unit-2);
        g.fillStyle='#dfd3b6';g.fillRect(x+2,y+2,unit-4,2);
      }
    }
    g.font='bold 11px monospace';g.textAlign='center';
    sills.forEach(function(s){
      var x=s[0]*unit,y=s[1]*unit,w=s[2]*unit;
      g.fillStyle='#e5bd73';g.fillRect(x,y+1,w,unit-2);
      if(s[3].length*6<=w){
        g.fillStyle='#403728';g.fillText(s[3],x+w/2,y+9);
      }
    });
    g.font='bold 12px monospace';
    function label(text,c,r){
      var x=c*unit,y=r*unit;
      g.fillStyle='#eee2c6';g.fillRect(x-g.measureText(text).width/2-2,y-10,g.measureText(text).width+4,13);
      g.fillStyle='#263f3f';g.fillText(text,x,y);
    }
    label('BEDAH',10,2.65);label('POS',10,11.25);label('MAYAT',4,20.2);label('LIFT',16,20.2);
    label('A',4,10);label('B',16,10);
    fuses.forEach(function(f){
      var x=(f.c+.5)*unit,y=(f.r+.5)*unit;
      g.fillStyle=f.fixed?'#246858':'#932d24';g.beginPath();g.arc(x,y,8,0,Math.PI*2);g.fill();
      g.strokeStyle='#fff6de';g.lineWidth=1.8;g.beginPath();
      if(f.fixed){g.moveTo(x-4,y);g.lineTo(x-1,y+3);g.lineTo(x+4,y-4)}
      else{g.moveTo(x-3,y-3);g.lineTo(x+3,y+3);g.moveTo(x+3,y-3);g.lineTo(x-3,y+3)}
      g.stroke();
    });
    g.translate(-10,102);g.rotate(-Math.PI/2);
    g.fillStyle='#713b2e';g.fillText('UTARA →',0,0);
    g.restore();
  }

  function setPausedState(showModal) {
    if (mode !== 'playing') return;
    mode = 'paused';
    releaseHeldInputs();
    window.HospitalAudio.setSightJack(false, 0, 0);
    window.HospitalAudio.setInfrasound(0);
    window.HospitalAudio.setPaused(true);
    if (showModal) {
      showWardPlan();
      if(lastFilmTime>=0){
        const plan=document.getElementById('ward-plan').parentElement;
        plan.before(dom.print);
        dom.print.hidden=false;
        dom.btnHelp.classList.remove('has-print');
      }
      dom.modalHelp.classList.remove('hidden');
      dom.modalHelp.querySelector('.modal-sheet').scrollTop=0;
    }
  }

  function resumeGame() {
    if (mode !== 'paused') return;
    mode = 'playing';
    dom.modalHelp.classList.add('hidden');
    dom.print.hidden=true;
    dom.stageWrap.appendChild(dom.print);
    window.HospitalAudio.setPaused(false);
    lastFrameTime = performance.now();
  }

  function openLoreModal(item) {
    var note = LORE_NOTES[item.id];
    if (!note || item.collected) return;
    item.collected = true;
    runLoreCount++;
    player.insulators++;
    if (saveData.loreFound.indexOf(item.id) === -1) {
      saveData.loreFound.push(item.id);
      writeSave();
    }
    updateHudCounts();
    window.HospitalAudio.playPaperRustle();

    releaseHeldInputs();
    window.HospitalAudio.setSightJack(false, 0, 0);
    mode = 'lore';
    dom.loreCode.textContent = note.code;
    dom.loreDate.textContent = note.date;
    dom.loreTitle.textContent = note.title;
    dom.loreBody.textContent = note.body + '\n\nDi lipatan berkas ada selotip isolasi. Sekring berikutnya bisa dipasang tanpa memancing suster.';
    dom.modalLore.classList.remove('hidden');
  }

  function closeLoreModal() {
    if (mode !== 'lore') return;
    dom.modalLore.classList.add('hidden');
    mode = 'playing';
    lastFrameTime = performance.now();
  }

  // Loop 8: 0.35s vacuum dread-beat -> 0.85s 3-frame lunging Suster jumpscare -> Game Over veil
  function triggerGameOver(reason, tip) {
    if (mode === 'scare' || mode === 'gameover') return;
    mode = 'scare';
    scareTimer = 0;
    scareReason = reason || 'suster ngesot menarik pergelangan kakimu ke arah kamar mayat.';
    scareTip = tip || (
      monster.sawPlayerHide
        ? 'masuklah ke balik tirai sebelum dia melihatmu, atau putar sudut koridor lebih dulu agar pandangannya terputus.'
        : sightJackOverloaded
          ? 'lepas tombol sight-jack sebelum bar tautan merah penuh—menahan terlalu lama membuat dia mencium arahmu.'
          : 'tahan sight-jack singkat sebelum melintasi persimpangan, dan segera sembunyi di balik tirai jika seretannya mendekat.'
    );
    scareLungeTriggered = false;

    releaseHeldInputs();
    window.HospitalAudio.setSightJack(false, 0, 0);
    window.HospitalAudio.setInfrasound(0);
    window.HospitalAudio.playDreadBeat();

    dom.hudTop.classList.add('hidden');
    dom.controlsDeck.classList.add('hidden');
    dom.hideOverlay.classList.add('hidden');
    dom.sjOverlay.classList.add('hidden');
    dom.toastBanner.classList.add('hidden');
    dom.fuseProgressWrap.classList.add('hidden');
    dom.modalHelp.classList.add('hidden');
    dom.modalLore.classList.add('hidden');
    updateRadar(0, 0, 0, 0);

    saveData.deaths++;
    writeSave();
    updateStartScreenMeta();
  }

  function finishGameOverScare() {
    window.Malam?.end();
    mode = 'gameover';
    dom.deathReason.textContent = scareReason;
    if (dom.deathTip) dom.deathTip.textContent = scareTip;
    dom.deathStats.textContent =
      'mode: ' + (window.Malam?.easy ? 'mudah' : hardMode ? 'shift ekstrem' : 'normal') +
      '  •  sekring: ' + runFusesDone + '/3' +
      '  •  dibawa: ' + runLoreCount + '/3' +
      '  •  waktu: ' + formatDuration(elapsedTime);
    dom.screenGameover.classList.remove('hidden');
  }

  function unlockEnding(id) {
    if (saveData.endings.indexOf(id) === -1) {
      saveData.endings.push(id);
    }
  }

  function triggerVictory(route) {
    window.Malam?.end();
    mode = 'victory';
    releaseHeldInputs();
    window.HospitalAudio.setSightJack(false, 0, 0);
    window.HospitalAudio.setInfrasound(0);
    window.HospitalAudio.playElevatorEscape();
    window.HospitalAudio.haptic([45, 55, 90], 'sm');

    saveData.wins++;
    if (hardMode) saveData.hardWins++;

    // Determine Ending A / B / C
    var endingId = 'lolos_buta';
    var vKicker = 'LIFT DARURAT • LANTAI DASAR';
    var vTitle = 'PINTU BESI MENUTUP';
    var vDesc = 'pintu lift merapat tepat sebelum kuku basahnya menyentuh celah besi. lampu tombol angka 13 berkedip pelan lalu padam.';
    var vNoteHead = 'PANTULAN CERMIN LIFT • ' + formatClock() + ' WIB';
    var vNoteBody = 'di kaca cermin yang buram, sudut matamu masih menyisakan bias merah tipis. lantai dasar sepi, tapi suara keramik basah belum sepenuhnya hilang dari kepalamu.';

    if(route==='stairs'){
      endingId='saksi';
      vKicker='TANGGA DARURAT • SAYAP BARAT';
      vTitle='SAKSI KEBAKARAN';
      vDesc='Kau jepit pintu dengan dua map supaya yang lain bisa turun. Sepanjang tiga belas lantai kau mendengar sandal rumah sakit menyeret di belakangmu.';
      vNoteHead='BERITA ACARA • 17 NOVEMBER 1998';
      vNoteBody='Kata petugas, tangga itu dilas dari luar sebelum api menjalar. Di punggungmu ada bekas telapak tangan. Kata ibu, dulu kau terlalu kecil untuk bisa turun sendiri.';
    } else if (hardMode) {
      endingId = 'shift_ekstrem';
      vKicker = 'ENDING EKSTREM • SHIFT MALAM SELESAI';
      vTitle = 'KELUAR DARI GELAP';
      vDesc = 'lampu lift menyala pucat saat kabel berderit turun melewati lantai dua belas. di atas langit-langit kabin, sesuatu sempat menggaruk pelan lalu berhenti.';
      vNoteHead = 'LOG OPERATOR • LANTAI 1';
      vNoteBody = 'tombol lantai 13 kembali mati permanen. tidak ada laporan pasien masuk malam ini—tapi bau formalin masih menempel di kerah jaketmu.';
    } else if (runLoreCount >= 3) {
      endingId = 'arsip_lengkap';
      vKicker = 'ENDING ARSIP • REKAM MEDIS 1998 LENGKAP';
      vTitle = 'BERKAS BANGSAL 13 TERBONGKAR';
      vDesc = 'tiga map catatan dr. hendra berhasil kamu bawa turun melewati pintu darurat. akhirnya jelas mengapa seluruh lantai 13 disegel rapat sejak november 1998.';
      vNoteHead = 'CATATAN AKHIR DR. HENDRA • 1998';
      vNoteBody = '“jika seseorang berhasil keluar membawa ketiga berkas ini, tutup kembali akses panel utama. dia tidak pernah benar-benar meninggalkan lorong itu—dia hanya menunggu mata baru untuk menautkannya.”';
    }

    unlockEnding(endingId);
    writeSave();
    updateStartScreenMeta();

    dom.hudTop.classList.add('hidden');
    dom.controlsDeck.classList.add('hidden');
    dom.hideOverlay.classList.add('hidden');
    dom.sjOverlay.classList.add('hidden');
    dom.toastBanner.classList.add('hidden');
    dom.fuseProgressWrap.classList.add('hidden');
    dom.modalHelp.classList.add('hidden');
    dom.modalLore.classList.add('hidden');
    updateRadar(0, 0, 0, 0);
    dom.victoryKicker.textContent = vKicker;
    dom.victoryTitle.textContent = vTitle;
    dom.victoryDesc.textContent = vDesc;
    dom.victoryNoteHead.textContent = vNoteHead;
    if (player.reverseCount) {
      vNoteBody += player.reverseCount > 1 ? ' rekaman lift memperlihatkanmu merangkak. suster ratna yang berdiri di depan cermin.' :
        ' hanya sekali kau membalik tautan. kini setiap berkedip, kau masih melihat lantai bangsal dari bawah.';
    }
    if(monster.evaded)vNoteBody+=' Di rekaman terakhir dia masih mengawasi tikungan tempatmu menghilang.';
    else if(monster.feints)vNoteBody+=' Di setiap foto dia membelakangimu. Matanya terlihat di kaca lemari obat.';
    const shift=player.triage;
    if(shift?.saved.length){
      vNoteBody+=shift.saved.length===2?
        ' Di kios koran, '+shift.saved.join(' dan ')+' memeluk keluarga masing-masing. Koran di tangan mereka masih hangat. Edisi 1998.':
        ' '+shift.saved[0]+' menyerahkan gelangnya ke satpam. “Sus yang nganter saya masih di atas. Jemput, Pak.”';
    }
    if(shift?.lastMissed)vNoteBody+=' Pengeras suara lobi mengulang namamu. Keluarga '+shift.lastMissed+' ingin bertemu.';
    vNoteBody+=chapter.result;
    if(player.braked)vNoteBody+=' Gelang itu milik pasien bayinya Ibu. Tanggalnya sama dengan tanggal lahirmu.';
    else if(player.collisions)vNoteBody+=' Saat pintu terbuka, suara roda masih mengikutimu.';
    dom.victoryNoteBody.textContent = vNoteBody;

    // Render replayable ending chips
    if (dom.victoryEndingsBar) {
      dom.victoryEndingsBar.innerHTML = ENDING_META.map(function (em) {
        var got = saveData.endings.indexOf(em.id) !== -1;
        return '<span class="ending-chip' + (got ? ' got' : '') + '">' + (got ? '[OK] ' : '[--] ') + em.label + '</span>';
      }).join('');
    }

    dom.victoryStats.textContent =
      'waktu: ' + formatDuration(elapsedTime) +
      '  •  dibawa: ' + runLoreCount + '/3' +
      '  •  ending: ' + saveData.endings.length + '/4' +
      '  •  lolos: ' + saveData.wins + 'x';

    dom.screenVictory.classList.remove('hidden');
  }

  function releaseHeldInputs() {
    releaseReach();
    if(dom.print)dom.print.hidden=true;
    if(dom.chart)dom.chart.hidden=true;
    isSightJackHeld = false;
    isActionHeld = false;
    keys = {};
    stick.active = false;
    stick.pointerId = null;
    stick.dx = 0;
    stick.dy = 0;
    player.channelingFuse = null;
    if (dom.btnSightjack) dom.btnSightjack.classList.remove('active', 'hot', 'reverse-ready');
    if (dom.btnAction) dom.btnAction.classList.remove('active');
    if (dom.sjOverlay) dom.sjOverlay.classList.add('hidden');
    if (dom.stageWrap) dom.stageWrap.classList.remove('sj-active');
    if (dom.fuseProgressWrap) dom.fuseProgressWrap.classList.add('hidden');
  }

  // A chase only exposes a hiding place when the hunter has a clear
  // view of the threshold. Preview the exact test used on entry.
  function watchedSpot(h){
    return monster.state==='CHASE' && dist(h.x,h.y,monster.x,monster.y)<155 &&
      hasLineOfSight(monster.x,monster.y,h.x,h.y);
  }
  function evaluateContextualAction() {
    if (player.hiding) {
      currentPrompt = {
        key: monster.sawPlayerHide?'found':'unhide',
        type: 'unhide',
        icon: ACTION_SVGS.unhide,
        label: player.hideSpot.cart?'KELUAR TROLI':'KELUAR TIRAI',
        sub: monster.sawPlayerHide?'lari sekarang!':'kembali ke lorong',
        style: 'ready'
      };
      return;
    }

    if(dist(player.x,player.y,stairs.x,stairs.y)<31) {
      currentPrompt={key:'stairs',type:'stairs',icon:ACTION_SVGS.elevator,
        label:canTakeStairs()?'TURUN TANGGA':'PINTU TERKUNCI',
        sub:canTakeStairs()?'bawa berkas keluar':'2 sekring + '+(monster.nightmare?3:2)+' map',style:'ready'};
      return;
    }
    if (elevatorUnlocked && dist(player.x, player.y, elevatorPos.x, elevatorPos.y) < 38) {
      currentPrompt = {
        key: 'elevator',
        type: 'elevator',
        icon: ACTION_SVGS.elevator,
        label: 'BUKA LIFT',
        sub: 'turun ke lantai dasar',
        style: 'ready'
      };
      return;
    }

    for (var i = 0; i < fuses.length; i++) {
      var f = fuses[i];
      if (!f.fixed && dist(player.x, player.y, f.x, f.y) < 38) {
        currentPrompt = {
          key: 'fuse_' + f.id,
          type: 'fuse',
          target: f,
          icon: ACTION_SVGS.fuse,
          label: fuseWanted()&&fuseWanted()!==f.id?'SALAH JALUR':'PASANG SEKRING',
          sub: fuseWanted()&&fuseWanted()!==f.id?'ke '+wingLabels[fuseWanted()]+' dulu':player.insulators ? 'tahan • senyap' : 'tahan ' + (hardMode ? '2.6' : '2') + ' detik',
          style: 'ready-amber'
        };
        return;
      }
    }

    // Let the player stop a moving bed before reading papers or entering
    // cover beside it. Never redirect the existing fuse hold or an exit.
    for(var bed of player.wardBeds){
      if(!bed.locked&&!bed.hit&&elapsedTime>=bed.go&&dist(player.x,player.y,bed.x,bed.y)<62&&hasLineOfSight(player.x,player.y,bed.x,bed.y)){
        currentPrompt={key:'brake'+bed.number,type:'brake',target:bed,icon:ACTION_SVGS.hide,
          label:'REM RODA',sub:'hentikan ranjang',style:'ready-amber'};
        return;
      }
    }
    for (var j = 0; j < loreItems.length; j++) {
      var item = loreItems[j];
      if (!item.collected && dist(player.x, player.y, item.x, item.y) < 34) {
        currentPrompt = {
          key: 'lore_' + item.id,
          type: 'lore',
          target: item,
          icon: ACTION_SVGS.lore,
          label: 'BACA BERKAS',
          sub: 'rekam medis 1998',
          style: 'ready'
        };
        return;
      }
    }

    for (var k = 0; k < hidingSpots.length; k++) {
      var h = hidingSpots[k];
      if (dist(player.x, player.y, h.x, h.y) < 34) {
        var watched=watchedSpot(h);
        currentPrompt = {
          key: 'hide_' + k + (watched?'_seen':''),
          type: 'hide',
          target: h,
          icon: ACTION_SVGS.hide,
          label: 'SEMBUNYI',
          sub: watched?'dia melihatmu!':h.visits?'dia ingat tempat ini':h.cart?'di troli linen':'balik tirai ranjang',
          style: watched?'ready-amber':'ready'
        };
        return;
      }
    }

    if (!elevatorUnlocked && dist(player.x, player.y, elevatorPos.x, elevatorPos.y) < 38) {
      currentPrompt = {
        key: 'locked_' + runFusesDone,
        type: 'locked_elevator',
        icon: ACTION_SVGS.locked,
        label: 'LIFT MATI (' + runFusesDone + '/3)',
        sub: 'butuh 3 sekring listrik',
        style: ''
      };
      return;
    }

    currentPrompt = null;
  }

  function syncActionButtonUI() {
    var nextKey = currentPrompt ? currentPrompt.key : player.findingFeet?'first-step':'none';
    if (nextKey === lastPromptKey) return;
    lastPromptKey = nextKey;

    dom.btnAction.classList.remove('ready', 'ready-amber');
    if (!currentPrompt) {
      dom.btnAction.disabled = true;
      dom.btnActionIcon.innerHTML = ACTION_SVGS.idle;
      dom.btnActionLabel.textContent = 'DEKATI OBJEK';
      dom.btnActionSub.textContent = player.findingFeet?'geser atau WASD':'sekring / tirai / lift';
      return;
    }

    dom.btnActionIcon.innerHTML = currentPrompt.icon;
    dom.btnActionLabel.textContent = currentPrompt.label;
    dom.btnActionSub.textContent = currentPrompt.sub;

    if (currentPrompt.type === 'locked_elevator') {
      dom.btnAction.disabled = true;
    } else {
      dom.btnAction.disabled = false;
      if (currentPrompt.style) dom.btnAction.classList.add(currentPrompt.style);
    }
  }

  function triggerActionPress() {
    if (mode !== 'playing' || isSightJackHeld) return;
    evaluateContextualAction();
    if (!currentPrompt) return;
    if(currentPrompt.type==='brake'){
      currentPrompt.target.locked=true;
      player.braked++;player.reverseCharge=true;
      window.Malam?.reply?.(2,clamp((currentPrompt.target.x-player.x)/62,-1,1));
      window.HospitalAudio.playHideToggle(true);
      var other=player.wardBeds.find(function(bed){return bed!==currentPrompt.target;});
      if(other&&window.Malam?.carry==='peluit'&&window.Malam.useCarry()){
        // A second call comes from the other stretcher. If both have rolled
        // into the same aisle, use its original empty bay instead.
        var near=dist(other.x,other.y,player.x,player.y)<110;
        var call=player.whistle={
          x:near?(other.number===1?4.5:10.5)*TILE:other.x,
          y:near?(other.number===1?10.5:5.5)*TILE:other.y,
          time:2.3,heard:false
        };
        window.HospitalAudio.playWardWhistle();
        showToast('Rem terkunci. Peluitmu dijawab dari '+getRoomName(call.x,call.y)+'. Menjauh sebelum dia menoleh lagi.',false,3.8);
        return;
      }
      showToast('Roda terkunci. Di bawah kasurnya ada gelang namamu. Tautan terisi.',false,3);
      return;
    }
    if(currentPrompt.type==='stairs') {
      if(canTakeStairs())triggerVictory('stairs');
      else showToast('Kunci cadangan dijepit di map. Cari '+(monster.nightmare?3:2)+' map dan nyalakan dua sekring.',false,4);
      return;
    }
    if (currentPrompt.type === 'hide') {
      player.hiding = true;
      player.hideSpot = currentPrompt.target;
      var spot=player.hideSpot;
      spot.visits=(spot.visits||0)+1;
      spot.timer=Math.max(3.2,(monster.profile.patience+(spot.cart?2:0)) / spot.visits * (monster.nightmare?.7:1));
      spot.rustle=false;
      player.x = currentPrompt.target.x;
      player.y = currentPrompt.target.y;
      window.HospitalAudio.playHideToggle(true);
      dom.hideOverlay.querySelector('.hide-tag').textContent=spot.cart?'di troli linen • jangan bergerak':'di balik tirai • tahan napas';
      dom.hideOverlay.classList.remove('hidden');

      if (watchedSpot(spot)) {
        monster.sawPlayerHide = true;
        showToast(spot.cart?'Dia lihat kau naik troli! Keluar!':'Dia lihat tirainya bergerak! Keluar!', true, 3.0);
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
      if(fuseWanted()&&fuseWanted()!==currentPrompt.target.id){
        showToast('Sekring ini menolak arus. Nyalakan sayap '+wingLabels[fuseWanted()]+' dulu.',true,3);
        window.HospitalAudio.playFuseTick();
        alertMonsterAt(player.x,player.y,false);
        return;
      }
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

  // Send the noise to one other bed during the last rustle. A place that
  // has been used this way cannot trick the same hunter twice.
  function rustleInReach(){
    var spot=player.hideSpot;
    if(!player.hiding||!spot?.rustle||spot.cast||monster.sawPlayerHide||monster.stunnedFor)return false;
    var wait=Math.max(0,.64-(isSightJackHeld?player.reverseHold:0));
    return spot.timer>wait&&sightJackHeat+wait*(hardMode ? .25 : .17)<.53;
  }
  function canCastRustle(){
    var spot=player.hideSpot;
    return isSightJackHeld&&player.hiding&&spot?.rustle&&!spot.cast&&
      !monster.sawPlayerHide&&!monster.stunnedFor&&player.reverseHold>=.64&&
      sightJackHeat<.53;
  }
  function castRustle(){
    var spot=player.hideSpot,other=null,best=Infinity;
    for(var h of hidingSpots){
      if(h===spot||dist(h.x,h.y,spot.x,spot.y)<96)continue;
      var d=dist(h.x,h.y,monster.x,monster.y);
      if(d<best){other=h;best=d;}
    }
    if(!other)return;
    spot.cast=true;
    other.rattleUntil=elapsedTime+1.4;
    window.Malam?.reply?.(1,clamp((other.x-player.x)/180,-1,1));
    spot.timer+=monster.nightmare?1.4:2.2;
    sightJackHeat=.81;
    monster.state='INVESTIGATE';
    alertMonsterAt(other.x,other.y,false);
    window.HospitalAudio.playHideToggle(false);
    showToast(other.cart?'Roda troli lain berderit. Keluar sekarang!':'Tirai lain bergerak. Cepat pindah!',false,2.2);
  }
  function canReverseLink() {
    return isSightJackHeld && player.reverseCharge && !player.hiding && !monster.stunnedFor &&
      player.reverseHold >= .72 && sightJackHeat >= .13 && sightJackHeat <= .36 &&
      dist(player.x,player.y,monster.x,monster.y) <= 210;
  }

  function reverseLink() {
    // She loses the trail, but each reversal shortens the next blackout.
    if(monster.feint){monster.evaded++;stopFeign();}
    player.reverseCharge = false;
    monster.clutch=null;
    monster.stunnedFor = Math.max(1.8, (hardMode ? 3.5 : 4.5) - player.reverseCount*.8);
    var familiarity=chapter.track('reverse');
    if(familiarity>=3||chapter.haunted)monster.stunnedFor=Math.max(1.6,monster.stunnedFor-.55);
    player.reverseCount++;
    monster.state = 'INVESTIGATE';
    monster.waitTimer = 0;
    monster.path = [];
    monster.sawPlayerHide = false;
    monster.angle = normalizeAngle(monster.angle+Math.PI);
    monster.linkSenseBoost = 0;
    sightJackHeat = .67;
    window.HospitalAudio.haptic([25,40,25],'sm');
    showToast(chapter.haunted?'Ketukan Pak Idris membangunkannya lebih cepat. Lari!':familiarity>=3?'Dia hafal kapan matamu menutup. Kali ini dia pulih lebih cepat.':'Tautan berbalik. Dia kehilangan jejakmu. Lari sebelum matanya pulih!',false,2.4);
  }

  function setSightJackActive(active, cancelled) {
    if (mode !== 'playing') {
      isSightJackHeld = false;
      return;
    }
    if (active && !isSightJackHeld) {
      isSightJackHeld = true;
      player.reverseHold = 0;
      player.linkSignal = false;
      braceReach();
      hudText(dom.recAction,'TAUTAN // CH-13');
      hudText(dom.sjRoomLabel,'MATA ENTITAS: ...');
      sightJackSelfShocked = false;
      sightJackOverloaded = false;
      releaseActionPress();
      dom.btnSightjack.classList.add('active');
      dom.sjOverlay.classList.remove('hidden','release-now');
      dom.stageWrap.classList.add('sj-active');
      window.HospitalAudio.haptic(24, 'sm');
    } else if (!active && isSightJackHeld) {
      releaseReach();
      if(!cancelled)keepFilm();
      var reversed = !cancelled && canReverseLink();
      if (reversed) reverseLink();
      else if(!cancelled&&canCastRustle())castRustle();
      dom.btnSightjack.classList.remove('reverse-ready');
      isSightJackHeld = false;
      dom.btnSightjack.classList.remove('active');
      dom.sjOverlay.classList.add('hidden');
      dom.stageWrap.classList.remove('sj-active');
      window.HospitalAudio.setSightJack(false, 0, 0);
      // Human eye dark adaptation when snapping out of crimson Sight-Jack
      darkBlind = Math.max(darkBlind, reversed ? .12 : .58);
    }
  }

  function updateRadar(top, bottom, left, right) {
    dom.radarTop.style.opacity = top.toFixed(2);
    dom.radarBottom.style.opacity = bottom.toFixed(2);
    dom.radarLeft.style.opacity = left.toFixed(2);
    dom.radarRight.style.opacity = right.toFixed(2);
  }

  // =========================================================================
  // MAIN GAMEPLAY UPDATE STEP (strict dt <= 0.05)
  // =========================================================================
  function update(dt) {
    elapsedTime += dt;
    updateWard(dt);
    if(monster.visit&&(monster.visit.life-=dt)<=0)monster.visit=null;
    if (graceTimer > 0) graceTimer = Math.max(0, graceTimer - dt);
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) dom.toastBanner.classList.add('hidden');
    }
    if (flashBoost > 0) flashBoost = Math.max(0, flashBoost - dt * 2.4);
    if (darkBlind > 0) darkBlind = Math.max(0, darkBlind - dt * 0.42);
    if (radarPulseBoost > 0) radarPulseBoost = Math.max(0, radarPulseBoost - dt * 2.2);
    if (monster.alertCooldown > 0) monster.alertCooldown -= dt;
    if (monster.linkSenseBoost > 0) monster.linkSenseBoost = Math.max(0, monster.linkSenseBoost - dt * 0.45);
    if (micSpikeFlashTimer > 0) {
      micSpikeFlashTimer -= dt;
      if (micSpikeFlashTimer <= 0 && dom.hudMicIndicator) {
        dom.hudMicIndicator.classList.remove('spiked');
      }
    }

    // Distant RSUD hospital paging chime & squeaking gurney wheel
    chimeTimer -= dt;
    if (chimeTimer <= 0) {
      window.HospitalAudio.playPagingChime();
      chimeTimer = 28 + Math.random() * 20;
    }
    gurneyTimer -= dt;
    if (gurneyTimer <= 0) {
      window.HospitalAudio.playGurneySqueak(Math.random() < 0.5 ? -0.7 : 0.7);
      gurneyTimer = 18 + Math.random() * 18;
    }

    // 1. Player Movement (locked while Sight-Jacking, Hiding, or Repairing Fuse)
    var moveX = 0;
    var moveY = 0;
    var footDistance=0;
    if (!isSightJackHeld && !player.hiding && !player.channelingFuse) {
      if (keys.ArrowUp || keys.KeyW) moveY -= 1;
      if (keys.ArrowDown || keys.KeyS) moveY += 1;
      if (keys.ArrowLeft || keys.KeyA) moveX -= 1;
      if (keys.ArrowRight || keys.KeyD) moveX += 1;
      if (!moveX && !moveY && window.NightStick) { moveX = window.NightStick.x; moveY = window.NightStick.y; }
      if (stick.active) {
        moveX += stick.dx;
        moveY += stick.dy;
      }

      var mag = Math.hypot(moveX, moveY);
      if (mag > 0.12) {
        var clampedMag = Math.min(1, mag);
        var nx = moveX / mag;
        var ny = moveY / mag;
        var speed = 108 * clampedMag * (player.drag>0?.64:1);
        var priorX=player.x,priorY=player.y;
        moveWithCollision(player, nx * speed * dt, ny * speed * dt);
        footDistance=Math.hypot(player.x-priorX,player.y-priorY);
        player.walkPhase=(player.walkPhase+footDistance*Math.PI/38.88)%(2*Math.PI);

        var targetAng = Math.atan2(ny, nx);
        player.angle = lerpAngle(player.angle, targetAng, dt * 11);

        player.stepTimer -= footDistance/108;
        if (footDistance>.01 && player.stepTimer <= 0) {
          window.HospitalAudio.playPlayerStep();
          player.stepTimer = 0.36;
          if (clampedMag > (monster.profile===watchers[1]?.58:.85) && dist(player.x, player.y, monster.x, monster.y) < monster.profile.ear*(monster.nightmare?1.32:1) && monster.state === 'PATROL') {
            alertMonsterAt(player.x, player.y, false);
          }
        }
      } else if (gyroSensor && gyroSensor.isEnabled && gyroSensor.isEnabled()) {
        // Subtle optional gyroscope flashlight aim drift while standing still
        var tilt = gyroSensor.getNormX();
        if (Math.abs(tilt) > 0.08) {
          player.angle = normalizeAngle(player.angle + tilt * dt * 1.4);
        }
      }
    }

    if(footDistance>.01)player.findingFeet=false;
    player.weight+=((footDistance>.01?1:0)-player.weight)*Math.min(1,dt*15);
    // 2. Fuse Box Repair (2.0s normal, 2.6s Ekstrem)
    if (player.channelingFuse && isActionHeld && !isSightJackHeld) {
      var f = player.channelingFuse;
      if (f.fixed || dist(player.x, player.y, f.x, f.y) > 42) {
        releaseActionPress();
      } else {
        var reqTime = hardMode ? 2.6 : 2.0;
        f.progress = Math.min(1, f.progress + dt / reqTime);
        dom.fuseProgressWrap.classList.toggle('hidden',false);
        dom.fuseProgressFill.style.width = Math.round(f.progress * 100) + '%';

        player.fuseSparkTimer -= dt;
        if (player.fuseSparkTimer <= 0) {
          if (!player.insulators) window.HospitalAudio.playFuseTick();
          player.fuseSparkTimer = 0.34;
          flashBoost = player.insulators ? 0.08 : 0.35;
          if (!player.insulators && dist(player.x, player.y, monster.x, monster.y) < (hardMode ? 240 : 185)) {
            alertMonsterAt(f.x, f.y, false);
          }
        }

        if (f.progress >= 1) {
          f.fixed = true;
          runFusesDone++;
          if(runFusesDone<=2)player.triage.pending=true;
          player.reverseCharge = true;
          var insulated = player.insulators > 0;
          if (insulated) player.insulators--;
          window.HospitalAudio.playFuseComplete();
          window.HospitalAudio.haptic([40, 30, 60], 'sm');
          flashBoost = insulated ? 0.26 : 0.80;
          darkBlind = 0.45;
          releaseActionPress();

          if (runFusesDone >= 3) {
            elevatorUnlocked = true;
            window.HospitalAudio.playElevatorReady();
            showToast('panel listrik pulih. lift darurat di selatan sudah menyala.', false, 5.0);
            alertMonsterAt(10 * TILE, 15 * TILE, false);
          } else {
            if(runFusesDone===2)showToast('Jalan pintas lewat tangga pojok barat laut. Kuncinya ada di '+(monster.nightmare?3:2)+' map.',false,5);
            else showToast('sekring ' + runFusesDone + '/3. ' + (insulated ? 'isolasi meredam percikan.' : 'percikannya bergema di lorong.'), false, 3.6);
            if (!insulated) alertMonsterAt(f.x, f.y, false);
          }
          updateHudCounts();
        }
      }
    }

    // 3. Sight-Jack Psychic Link Buildup (holding too long lets Suster Ngesot sense your link!)
    if (isSightJackHeld) {
      player.reverseHold += dt;
      var fillRate = hardMode ? 0.25 : 0.17;
      sightJackHeat = Math.min(1, sightJackHeat + dt * fillRate);
      if (sightJackHeat >= 1 && !sightJackOverloaded) {
        sightJackOverloaded = true;
        monster.linkSenseBoost = 4.5;
        window.HospitalAudio.playLinkOverload();
        window.HospitalAudio.haptic([55, 30, 80], 'sm');
        if (!player.hiding && graceTimer <= 0) {
          alertMonsterAt(player.x, player.y, false);
        }
      }
    } else {
      sightJackHeat = Math.max(0, sightJackHeat - dt * 0.34);
    }
    var heatPct = Math.round(sightJackHeat * 100) + '%';
    if (dom.sjHeatBar) dom.sjHeatBar.style.width = heatPct;
    if (dom.sjLinkFill) dom.sjLinkFill.style.width = heatPct;
    var isHot = sightJackHeat > 0.70;
    if (dom.btnSightjack) dom.btnSightjack.classList.toggle('hot', isHot);
    var canTurn=canReverseLink(), reverseReady=canTurn||canCastRustle();
    if(canTurn&&!player.linkSignal){
      player.linkSignal=true;
      window.HospitalAudio.playLinkReady?.();
      window.HospitalAudio.haptic(18);
    }
    dom.btnSightjack.classList.toggle('reverse-ready',reverseReady);
    var hint = monster.rising>0?'menjauh sekarang!':canCastRustle()?'lepas • alihkan':player.hiding&&monster.sawPlayerHide?'keluar sekarang!':
      player.hiding&&player.hideSpot?.rustle?(rustleInReach()?'tahan • alihkan':'pindah tempat'):
      reverseReady ? 'lepas • lumpuhkan' : monster.stunnedFor>0 ?
      'buta '+monster.stunnedFor.toFixed(1)+' dtk' :
      evadeReach() ? (isSightJackHeld?'lepas • geser!':'geser ke samping!') :
      isHot ? 'lepas! terlalu panas' :
      isSightJackHeld&&monster.clutch?.link?.held ? 'tahan sampai hijau' :
      isSightJackHeld ? 'mengintip matanya…' : player.reverseCharge ?
        (monster.state==='CHASE'?'tahan, lepas saat hijau':'tahan • intip') : 'isi di sekring';
    if(dom.sjBtnSub.textContent!==hint)dom.sjBtnSub.textContent=hint;

    // 4. Psychological Peripheral Shadow Fakeout (only when Suster is far)
    if (fakeout) {
      fakeout.life -= dt;
      var angF = Math.atan2(fakeout.y - player.y, fakeout.x - player.x);
      if (fakeout.life <= 0 || Math.abs(normalizeAngle(angF - player.angle)) < 0.26) {
        fakeout = null;
      }
    } else {
      fakeoutTimer -= dt;
      if (fakeoutTimer <= 0 && !isSightJackHeld && !player.hiding && dist(player.x, player.y, monster.x, monster.y) > 150) {
        var sideAng = player.angle + (Math.random() < 0.5 ? 0.46 : -0.46);
        var rayF = castWallRay(player.x, player.y, sideAng, 130);
        if (rayF.dist > 68) {
          fakeout = {
            x: player.x + Math.cos(sideAng) * (rayF.dist - 22),
            y: player.y + Math.sin(sideAng) * (rayF.dist - 22),
            life: 0.65,
            maxLife: 0.65
          };
        }
        fakeoutTimer = 14 + Math.random() * 14;
      }
    }

    // 5. Update Suster Ngesot AI
    updateMonsterAI(dt);
    if (mode !== 'playing') return;
    // Her eyes still own the view cone. The soaked gown turns last.
    monster.hipAngle=lerpAngle(monster.hipAngle??monster.angle,monster.angle,1-Math.exp(-dt*9));

    // A fading trail of dragged palms records her actual path.
    var trail = monster.trail;
    var lastPrint = trail[trail.length - 1];
    if (!lastPrint || dist(lastPrint.x, lastPrint.y, monster.x, monster.y) > 23) {
      trail.push({ x: monster.x, y: monster.y, angle: monster.angle, time: elapsedTime });
    }
    while (trail.length && elapsedTime - trail[0].time > 12) trail.shift();

    // 6. Contextual Action Prompt & HUD
    evaluateContextualAction();
    syncActionButtonUI();
    hudText(dom.hudRoom,player.hiding ? monster.sawPlayerHide?'LARI!':'SISA '+Math.ceil(player.hideSpot.timer)+' dtk' : corridorName(player.x, player.y));

    // 7. Smooth Camera Track
    var targetCamX = clamp(player.x - VIEW_W / 2, 0, WORLD_W - VIEW_W);
    var targetCamY = clamp(player.y - VIEW_H / 2, -32, WORLD_H - VIEW_H + 48);
    camera.x += (targetCamX - camera.x) * Math.min(1, dt * 8);
    camera.y += (targetCamY - camera.y) * Math.min(1, dt * 8);

    // 8. Audio Ambience, Binaural Vocals, Mic Sensor & Edge-Glow Radar
    var dMonster = dist(player.x, player.y, monster.x, monster.y);
    var proximity = clamp(1 - (dMonster - 30) / 290, 0, 1);
    var danger = monster.state === 'CHASE' ? Math.max(0.75, proximity) : proximity * 0.82;
    currentTension = clamp(isSightJackHeld ? Math.max(0.45, danger, sightJackHeat * 0.85) : danger, 0.1, 1);

    window.HospitalAudio.setAmbience(Math.max(0.14, proximity * 0.96), danger);
    window.HospitalAudio.setInfrasound(currentTension);
    if (isSightJackHeld) {
      window.HospitalAudio.setSightJack(true, danger, sightJackHeat);
    }

    // HRTF 3D Hospital-Reverb Vocal Horror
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

    // Occasional paranoia false acoustic cues in empty wings
    falseCueTimer -= dt;
    if (falseCueTimer <= 0) {
      if (dMonster > 155 && monster.state === 'PATROL') {
        var cueKinds = ['handle', 'step_behind', 'creak'];
        window.HospitalAudio.playFalseCue(cueKinds[Math.floor(Math.random() * cueKinds.length)]);
      }
      falseCueTimer = 15 + Math.random() * 14;
    }

    // Opt-in Microphone Terror Sensor
    if (micSensor && micSensor.isEnabled()) {
      var micSample = micSensor.sample(dt);
      if (dom.hudMicDot) {
        dom.hudMicDot.style.transform = 'scale(' + (0.85 + micSample.level * 0.65).toFixed(2) + ')';
      }
      if (micSample.spiked) {
        micSpikeFlashTimer = 0.65;
        if (dom.hudMicIndicator) dom.hudMicIndicator.classList.add('spiked');
        if (player.hiding) {
          alertMonsterAt(player.x, player.y, false);
          radarPulseBoost = Math.max(radarPulseBoost, 0.9);
          window.HospitalAudio.haptic([35, 25, 45], 'sm');
          showToast('suaramu terdengar dari tempat persembunyian.', true, 3.0);
        } else if (dMonster < (hardMode ? 245 : 195)) {
          alertMonsterAt(player.x, player.y, false);
          radarPulseBoost = Math.max(radarPulseBoost, 0.8);
          window.HospitalAudio.haptic(30, 'sm');
          showToast('suaramu memantul di koridor... seretannya berbelok ke arahmu.', true, 3.0);
        }
      }
    }

    // Heartbeat synced with danger
    if (proximity > 0.2 || monster.state === 'CHASE') {
      heartbeatTimer -= dt;
      if (heartbeatTimer <= 0) {
        lastAudibleBeat=elapsedTime;
        window.HospitalAudio.playHeartbeat(Math.min(1, 0.24 + danger * 0.76));
        if (danger > 0.68) window.HospitalAudio.haptic(22);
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

  // A crawling attacker has to plant one wrist before the other can reach.
  // The palm commits to a strip of floor. Sidestepping or breaking the
  // line of sight buys a short recovery, standing still remains lethal.
  // A charged player can catch the wrist while the nurse is drawing it back.
  // Hard still requires a head start. Once the wrist passes the commitment
  // point the only way out is to move, so don't promise a green signal.
  function linkTimeForReach(a) {
    if(!a||a.miss||a.link||player.hiding||!player.reverseCharge||monster.stunnedFor)return 0;
    const held=isSightJackHeld?player.reverseHold:0;
    const easy=window.Malam?.easy&&!hardMode;
    if(hardMode?(a.age>0||held<=.28):a.age>(easy?.36:.21))return 0;
    const rate=hardMode?.25:.17;
    const untilGreen=Math.max(0,.72-held,(.13-sightJackHeat)/rate);
    if(sightJackHeat+(untilGreen+.1)*rate>=.36)return 0;
    return untilGreen+(hardMode?.13:easy?.32:.22);
  }
  function braceReach() {
    const a=monster.clutch;
    const time=isSightJackHeld&&linkTimeForReach(a);
    if(time)a.link={held:true,remaining:Math.max(0,time-(a.wind-a.age))};
  }
  function releaseReach() {
    // One attempt per swing. Early releases, pause, cancellation and a
    // second tap cannot buy more time or automatically stun the nurse.
    if(monster.clutch?.link)monster.clutch.link.held=false;
  }
  function evadeReach() {
    const a=monster.clutch;
    return a&&!a.miss&&!player.hiding&&!(a.link?.held&&isSightJackHeld&&sightJackHeat<=.36)&&!linkTimeForReach(a);
  }
  function reachForAnkle(angle) {
    const wind=hardMode?.235:window.Malam?.easy?.52:.375;
    const side=Math.sin(monster.walkPhase)<0?-1:1;
    monster.angle=angle;
    monster.clutch={age:0,wind,side,angle,dx:Math.cos(angle),dy:Math.sin(angle),reach:-5,miss:0};
    braceReach();
    window.HospitalAudio.playNails?.(clamp((monster.x-player.x)/47+side*.26,-1,1),false);
    window.HospitalAudio.haptic([17,24,14]);
    if(!isSightJackHeld)showToast(player.hiding?'Keluar, cepat!':'Tangannya! Geser ke samping!',true,.88);
  }
  function finishReach(dt) {
    const a=monster.clutch;
    if(a.miss>0){
      a.miss=Math.max(0,a.miss-dt);
      a.reach=10*a.miss/a.recover;
      if(!a.miss){
        monster.clutch=null;monster.pathTimer=0;
      }
      return;
    }
    monster.angle=a.angle;
    a.age+=dt;
    // Keep her hand planted at the same point in the wind-up. Stretching
    // the entire animation here would move a half-raised hand backwards.
    let tremor=0;
    if(a.link?.held&&a.link.remaining>0&&isSightJackHeld){
      const pause=Math.min(a.link.remaining,Math.max(0,a.age-a.wind*.71));
      a.age-=pause;
      a.link.remaining-=pause;
      if(pause)tremor=.95*Math.sin(player.reverseHold*36);
    }
    const phase=clamp(a.age/a.wind,0,1);
    a.reach=phase<.64?-5-5*Math.sin(phase*2.45):-10+20*Math.pow((phase-.64)/.36,1.6)+tremor;
    if(phase<1)return;
    const x=player.x-monster.x,y=player.y-monster.y;
    const along=x*a.dx+y*a.dy,across=Math.abs(y*a.dx-x*a.dy);
    const trapped=player.hiding&&monster.sawPlayerHide;
    const hit=(trapped&&Math.hypot(x,y)<30)||(!player.hiding&&
      ((along>=-6&&along<=28&&across<=12)||Math.hypot(x,y)<=10));
    if(hit&&hasLineOfSight(monster.x,monster.y,player.x,player.y)){
      const tip=trapped||sightJackOverloaded?null:a.link?.held?
        'Saat jari suster membuka dan tombol berubah hijau, langsung lepas Sight-Jack. Kalau ditahan terus, dia bisa mencengkeram lagi.':
        a.link?'Kamu melepas tautan terlalu cepat. Tunggu tombol hijau, atau geser ke samping saat kukunya menggaruk lantai.':
        'Waktu kukunya menggaruk lantai, geser ke samping. Kalau mau membalik tautan, tahan Sight-Jack sebelum dia meraih kakimu.';
      monster.clutch=null;
      triggerGameOver(trapped
        ? 'tirai ranjang tersingkap perlahan. dia sudah melihatmu masuk sebelum sempat menahan napas.'
        : 'kedua tangannya mencengkeram pergelangan kakimu dan menyeretmu mundur ke kamar mayat.',tip);
    }else{
      a.miss=a.recover=hardMode?.28:window.Malam?.easy?.56:.41;
      monster.dodged++;
      window.HospitalAudio.playNails?.(clamp((monster.x-player.x)/60,-1,1),true);
      if(monster.dodged===1)showToast('Kukunya menggores lantai. Lari!',false,1.15);
    }
  }

  function updateMonsterAI(dt) {
    if (monster.stunnedFor > 0) {
      monster.clutch=null;
      monster.rising=0;
      monster.stunnedFor = Math.max(0,monster.stunnedFor-dt);
      if (!monster.stunnedFor) {
        monster.linkSenseBoost = 1 + player.reverseCount*.6;
        if (!monster.path.length) pickNextPatrol();
        // A patient transfer or reversed link can end with both bodies on
        // the same tile. Give one visible push-off before contact is lethal.
        if(!player.hiding&&dist(player.x,player.y,monster.x,monster.y)<32&&
            hasLineOfSight(monster.x,monster.y,player.x,player.y)){
          monster.rising=.48;
          showToast('Jarinya bergerak. Menjauh!',true,1.1);
        }
      }
      return;
    }
    if(monster.rising>0){
      monster.rising=Math.max(0,monster.rising-dt);
      return;
    }
    var dPlayer = dist(monster.x, monster.y, player.x, player.y);
    var angToPlayer = Math.atan2(player.y - monster.y, player.x - monster.x);
    var angDiff = Math.abs(normalizeAngle(angToPlayer - monster.angle));

    checkHiding(dt);
    if(monster.clutch){finishReach(dt);return;}
    var sightRange = (hardMode ? 205 : 170)*monster.profile.sight*(monster.nightmare?1.15:1);
    var sightHalfFov = hardMode ? 0.98 : 0.82;
    var canSeePlayer = false;

    if (dPlayer < sightRange && (angDiff < sightHalfFov || dPlayer < 46)) {
      if (hasLineOfSight(monster.x, monster.y, player.x, player.y)) {
        if (!player.hiding || monster.sawPlayerHide) {
          canSeePlayer = true;
        }
      }
    }

    var call=player.whistle;
    if(call){
      if(!call.heard){
        call.heard=true;
        if(monster.feint)stopFeign();
        monster.state='INVESTIGATE';
        monster.sawPlayerHide=false;
        alertMonsterAt(call.x,call.y,false);
      }
      call.time-=dt;
      // Close encounters still trigger a chase and the ordinary catch test.
      if(call.time<=0||dPlayer<46)player.whistle=null;
      else canSeePlayer=false;
    }
    if(tryFeign(dt,canSeePlayer,dPlayer,angToPlayer))return;
    if (canSeePlayer && graceTimer <= 0) {
      alertMonsterAt(player.x, player.y, true);
    } else if (monster.state === 'CHASE') {
      monster.lostSightTimer += dt;
      if (monster.lostSightTimer > (hardMode ? 4.2 : 3.2)) {
        monster.state = 'INVESTIGATE';
        monster.waitTimer = 0;
      }
    }

    var catchRadius = player.hiding ? (monster.sawPlayerHide ? 26 : 0) : 20;
    if (graceTimer <= 0 && catchRadius > 0 && dPlayer < catchRadius &&
        hasLineOfSight(monster.x,monster.y,player.x,player.y)) {
      reachForAnkle(angToPlayer);
      return;
    }

    monster.pathTimer -= dt;
    if (monster.state === 'CHASE' && canSeePlayer && (monster.pathTimer <= 0 || !monster.path.length)) {
      monster.path = computePath(monster.x, monster.y, player.x, player.y);
      monster.pathTimer = 0.32;
    }

    var boost = monster.linkSenseBoost > 0 ? 1.24 : 1.0;
    var speed = (hardMode ? 72 : 56) * boost;
    if (monster.state === 'INVESTIGATE') speed = (hardMode ? 84 : 68) * boost;
    if (monster.state === 'CHASE') speed = (hardMode ? 102 : 92) * boost;

    if (monster.waitTimer > 0) {
      monster.waitTimer -= dt;
      if(monster.sweep){
        // At the last sighting, inspect both doorways without tracking the
        // player through walls. Lastri sweeps, the patient stops to listen.
        var sw=monster.sweep;
        sw.t+=dt;
        var arc=monster.profile===watchers[0]?1.45:monster.profile===watchers[1]?.45:1.12;
        monster.angle=sw.angle+sw.sign*arc*Math.sin(sw.t*2.45);
      }else{
        monster.angle += monster.scanDir * dt * 1.15;
        if (Math.random() < dt * 0.7) monster.scanDir *= -1;
      }
      if (monster.waitTimer <= 0) {
        monster.sweep=null;
        if (monster.state === 'INVESTIGATE') monster.state = 'PATROL';
        pickNextPatrol();
      }
      return;
    }

    var nextPt = monster.path.length > 0 ? monster.path[0] : { x: monster.targetX, y: monster.targetY };
    var dStep = dist(monster.x, monster.y, nextPt.x, nextPt.y);

    if (dStep < 10) {
      if (monster.path.length > 0) {
        monster.path.shift();
      } else {
        if(monster.state==='CHASE')monster.state='INVESTIGATE';
        monster.sweep=monster.state==='INVESTIGATE'?{angle:monster.angle,sign:monster.scanDir,t:0}:null;
        monster.waitTimer = monster.sweep ? 2.56 : (1.5 + Math.random() * 1.5);
        monster.scanDir = Math.random() < 0.5 ? 1 : -1;
        return;
      }
    }

    if (monster.path.length > 0) nextPt = monster.path[0];

    var moveAng = Math.atan2(nextPt.y - monster.y, nextPt.x - monster.x);
    monster.angle = lerpAngle(monster.angle, moveAng, dt * 6.5);
    var oldX=monster.x,oldY=monster.y;
    moveWithCollision(monster, Math.cos(moveAng) * speed * dt, Math.sin(moveAng) * speed * dt);
    var advance=Math.hypot(monster.x-oldX,monster.y-oldY);

    // Pathing stuck-recovery guard so Suster never stalls on a bed or doorframe
    monster.stuckTimer += dt;
    if (monster.stuckTimer >= 0.8) {
      if (dist(monster.x, monster.y, monster.lastCheckX, monster.lastCheckY) < 3) {
        var recomputed = computePath(monster.x, monster.y, monster.targetX, monster.targetY);
        if (recomputed.length > 0) {
          monster.path = recomputed;
        } else {
          if (monster.state === 'INVESTIGATE') monster.state = 'PATROL';
          pickNextPatrol();
        }
      }
      monster.lastCheckX = monster.x;
      monster.lastCheckY = monster.y;
      monster.stuckTimer = 0;
    }

    // Suster Ngesot rhythmic wet palm-pull & cloth-drag crawl cadence
    // Wall contact stops the dragging sound and freezes the load-bearing palm.
    var stroke=advance/Math.max(1,speed);
    monster.walkPhase += stroke*Math.PI/(monster.state==='CHASE'?.34:.64);
    monster.stepTimer -= stroke;
    if (advance>.01 && monster.stepTimer <= 0) {
      monster.stepTimer = monster.state === 'CHASE' ? 0.34 : 0.64;
      if (dPlayer < 360) {
        var pan = clamp((monster.x - player.x) / 180, -1, 1);
        var prox = Math.max(0.08, 1 - dPlayer / 360);
        window.HospitalAudio.playMonsterStep(pan, prox);
        radarPulseBoost = Math.max(radarPulseBoost, prox * 0.8);
      }
    }
  }

  // =========================================================================
  // RENDERER 0: LIVE ATMOSPHERIC START SCREEN CORRIDOR (BANGSAL 13)
  // =========================================================================
  function renderStartBackdrop(dt) {
    bgTime += dt;
    if(window.BangsalStage?.present(canvas,wardModel('title',bgTime,dt)))return;
    var sc = sceneCtx;
    var W = VIEW_W, H = VIEW_H;

    // 1. Deep hospital corridor perspective box
    sc.fillStyle = '#0c1210';
    sc.fillRect(0, 0, W, H);

    var vpX = W * 0.5 + Math.sin(bgTime * 0.45) * 4;
    var vpY = H * 0.53 + Math.cos(bgTime * 0.32) * 2;
    var endW = 58, endH = 88;
    var ex0 = vpX - endW * 0.5, ex1 = vpX + endW * 0.5;
    var ey0 = vpY - endH * 0.5, ey1 = vpY + endH * 0.5;

    // Ceiling
    var cGrad = sc.createLinearGradient(0, 0, 0, ey0);
    cGrad.addColorStop(0, '#182220');
    cGrad.addColorStop(1, '#080d0c');
    sc.fillStyle = cGrad;
    sc.beginPath();
    sc.moveTo(0, 0); sc.lineTo(W, 0); sc.lineTo(ex1, ey0); sc.lineTo(ex0, ey0);
    sc.closePath(); sc.fill();

    // Tiled floor receding into darkness
    var fGrad = sc.createLinearGradient(0, ey1, 0, H);
    fGrad.addColorStop(0, '#0a100e');
    fGrad.addColorStop(1, '#26342f');
    sc.fillStyle = fGrad;
    sc.beginPath();
    sc.moveTo(ex0, ey1); sc.lineTo(ex1, ey1); sc.lineTo(W, H); sc.lineTo(0, H);
    sc.closePath(); sc.fill();

    // Perspective ceramic floor grout lines
    sc.strokeStyle = 'rgba(6, 10, 9, 0.65)';
    sc.lineWidth = 1;
    for (var fi = 1; fi <= 6; fi++) {
      var t = fi / 6;
      var yy = ey1 + (H - ey1) * (t * t);
      sc.beginPath(); sc.moveTo(0, yy); sc.lineTo(W, yy); sc.stroke();
    }
    for (var gi = -3; gi <= 3; gi++) {
      sc.beginPath();
      sc.moveTo(vpX + gi * 9, ey1);
      sc.lineTo(vpX + gi * 44, H);
      sc.stroke();
    }

    // Dried blood drag streak receding down center floor
    sc.fillStyle = 'rgba(84, 14, 20, 0.52)';
    sc.beginPath();
    sc.moveTo(vpX - 3, ey1 + 6);
    sc.lineTo(vpX + 4, ey1 + 6);
    sc.lineTo(vpX + 18, H);
    sc.lineTo(vpX - 15, H);
    sc.closePath();
    sc.fill();

    // Left & Right hospital ceramic tile walls + damp plaster upper half
    function drawSideWall(isLeft) {
      sc.save();
      sc.beginPath();
      if (isLeft) {
        sc.moveTo(0, 0); sc.lineTo(ex0, ey0); sc.lineTo(ex0, ey1); sc.lineTo(0, H);
      } else {
        sc.moveTo(W, 0); sc.lineTo(ex1, ey0); sc.lineTo(ex1, ey1); sc.lineTo(W, H);
      }
      sc.closePath();
      sc.clip();
      if (texPlaster) {
        sc.drawImage(texPlaster, isLeft ? 0 : W * 0.5, 0, W * 0.55, H * 0.52);
      }
      if (texTile) {
        sc.drawImage(texTile, isLeft ? 0 : W * 0.5, H * 0.44, W * 0.55, H * 0.58);
      }
      // Depth shade gradient
      var wGrad = sc.createLinearGradient(isLeft ? 0 : W, 0, isLeft ? ex0 : ex1, 0);
      wGrad.addColorStop(0, 'rgba(8, 14, 12, 0.12)');
      wGrad.addColorStop(1, 'rgba(3, 5, 5, 0.88)');
      sc.fillStyle = wGrad;
      sc.fillRect(0, 0, W, H);
      sc.restore();
    }
    drawSideWall(true);
    drawSideWall(false);

    // Far sealed ward doorway + stenciled "13"
    sc.fillStyle = '#070a09';
    sc.fillRect(ex0, ey0, endW, endH);
    sc.strokeStyle = '#2c3d37';
    sc.strokeRect(ex0 + 2, ey0 + 2, endW - 4, endH - 2);
    sc.fillStyle = '#a82832';
    sc.font = 'bold 10px "Courier New", monospace';
    sc.textAlign = 'center';
    sc.fillText('13', vpX, ey0 - 4);

    // Rusted IV drip stand silhouette on left & sagging privacy curtain on right
    sc.strokeStyle = '#364640';
    sc.lineWidth = 2;
    sc.beginPath();
    sc.moveTo(38, H * 0.34); sc.lineTo(42, H * 0.82);
    sc.moveTo(32, H * 0.36); sc.lineTo(44, H * 0.34);
    sc.stroke();
    sc.fillStyle = 'rgba(130, 150, 142, 0.35)';
    sc.fillRect(32, H * 0.36, 5, 11);

    // Flickering ceiling fluorescent bar (clear above the "13" stencil)
    var neonPulse = (Math.sin(bgTime * 19.3) * Math.sin(bgTime * 4.7) > -0.35) ? 1 : 0.14;
    sc.fillStyle = 'rgba(196, 232, 214, ' + (0.78 * neonPulse) + ')';
    sc.fillRect(vpX - 24, ey0 - 30, 48, 3);
    sc.fillRect(vpX - 13, ey0 - 17, 26, 2);

    // Faint uncanny 6 FPS Suster Ngesot crawling silhouette low at the far door during flickers!
    var susterShow = Math.sin(bgTime * 0.65) > 0.25;
    if (susterShow && susterFrames.length > 0) {
      var sf = susterFrames[Math.floor(bgTime * 6) % 2];
      var sw = 38, sh = 48;
      sc.save();
      sc.globalAlpha = 0.72 * neonPulse;
      sc.drawImage(sf, vpX - sw * 0.5, ey1 - sh * 0.72, sw, sh);
      sc.restore();
    }

    // Volumetric dust motes drifting through the broken neon light
    if (window.HorrorArtisanal) {
      window.HorrorArtisanal.updateAndDrawDust(sc, dustMotes, dt, bgTime, W, H, 'rgba(190, 218, 206, 0.45)');
      window.HorrorArtisanal.renderNightPass(sceneCtx, ctx, outImg, {
        mode: 'flashlight',
        beamCx: vpX,
        beamCy: vpY + 20,
        beamRadius: 155,
        beamPower: 0.75 + neonPulse * 0.62,
        ambient: 0.12 + neonPulse * 0.08,
        panic: susterShow ? 0.46 : 0.18,
        time: bgTime
      });
    } else {
      ctx.drawImage(sceneCanvas, 0, 0);
    }
  }

  // =========================================================================
  // RENDERER 1: NORMAL WARD VIEW (TEXTURED FLOORPLAN + WALL-OCCLUDED NIGHT PASS)
  // =========================================================================
  function drawShelter(g,h,here,now){
    var still=window.NightOptions?.still||window.NightOptions?.gentle;
    var strain=here&&h.rustle?clamp(1-h.timer/2.8,0,1):0;
    if(here&&monster.sawPlayerHide)strain=1;
    var echo=h.rattleUntil>now?Math.min(1,(h.rattleUntil-now)*2):0;
    var tug=strain*(8+(still?0:Math.sin(now*17)*1.2))+echo*(still?5:4+3*Math.cos(now*14));
    var edge=here?'#a2e5bc':'#87a895';
    g.fillStyle='#091311';g.fillRect(-13,-11,26,24);
    if(h.cart){
      // The front caster turns as a weight settles on the loose linen.
      for(var side=-1;side<=1;side+=2){
        g.save();g.translate(9*side,13);g.rotate(side*(.14+tug*.13));
        g.fillStyle='#060807';g.fillRect(-3,-3,6,7);
        g.fillStyle='#a69d83';g.fillRect(-2,-2,4,1.4);g.restore();
      }
      g.strokeStyle=here?edge:'#a39884';g.lineWidth=1.8;g.strokeRect(-13,-11,26,23);
      for(var row=0;row<4;row++){
        var y=-8+row*5;
        g.beginPath();g.moveTo(-10,y);g.quadraticCurveTo(row-4,y-tug*.64,10,y+1);
        g.strokeStyle=row===2?'#864c37':'#b4ab95';g.lineWidth=4;g.stroke();
        g.strokeStyle='#d9d4ba';g.lineWidth=.8;g.stroke();
      }
    }else{
      // Double rail and separate pleats. The inside edge slips off its
      // bottom hook before the hunter can reach the occupant.
      g.fillStyle='#2b4e45';g.fillRect(-12,-10,24,22);
      g.fillStyle=edge;g.fillRect(-14,-12,28,1.5);g.fillRect(-13,11,26,1);
      for(var half=-1;half<=1;half+=2){
        g.save();g.scale(half,1);
        for(var k=0;k<3;k++){
          var x=1+k*4,fold=tug*(1-k*.39);
          g.fillStyle='#bacabb';g.fillRect(x,-13,1.3,4);
          g.beginPath();g.moveTo(x,-9);
          g.quadraticCurveTo(x-1+fold,0,x+fold*.45,10);
          g.lineTo(x+3+fold*.3,10);g.quadraticCurveTo(x+2+fold,0,x+3,-9);
          g.fillStyle=k%2?'#65887c':edge;g.fill();
        }
        g.restore();
      }
      if(strain){
        g.fillStyle='#0d1614';g.beginPath();g.moveTo(0,-9);
        g.quadraticCurveTo(-tug*1.4,-1,-tug*.5,10);g.lineTo(tug*.5,10);
        g.quadraticCurveTo(tug*1.4,-1,0,-9);g.fill();
      }
    }
    if(strain>.12){
      g.lineCap='round';
      for(var nail=0;nail<4;nail++){
        var y=nail*3-4,tip=-tug*(.9+.35*Math.sin(nail));
        g.beginPath();g.moveTo(2,y+1);
        g.lineTo(-tug*.6,y-.4);g.lineTo(tip,y+.7);
        g.strokeStyle='#160e0a';g.lineWidth=2.7;g.stroke();
        g.strokeStyle='#debb9c';g.lineWidth=1.6;g.stroke();
        g.fillStyle='#753b2f';g.fillRect(tip-1,y,2,1.4);
      }
    }
    // A torn wrist band stays behind after the one-use diversion.
    if(h.cast){
      g.fillStyle='#dcbba1';g.fillRect(-12,4,12,4);
      g.fillStyle='#78291e';g.fillRect(-11,4,3,4);g.fillRect(-6,5,5,1);
    }
  }
  function wardModel(view,t,dt){
    return {view:view,t:t,dt:dt,rows:MAP_ROWS,tile:TILE,signals:FLUORESCENT_LAMPS,
      frameWidth:VIEW_W,frameHeight:VIEW_H,player:player,monster:monster,
      map:mapCanvas,curtains:hidingSpots,fuses:fuses,elevator:elevatorPos,
      on:elevatorUnlocked,focus:camera,tension:currentTension,flash:flashBoost,blind:darkBlind,
      heat:sightJackHeat,hard:hardMode,portraits:susterFrames,marks:wardDetails};
  }

  function renderWorld(dt) {
    if(window.BangsalStage?.present(canvas,wardModel('map',elapsedTime,dt)))return;
    wardDetails(sceneCtx,elapsedTime,dt);
  }

  function wardDetails(sc,now,dt,hd) {
    var dMonster = dist(player.x, player.y, monster.x, monster.y);

    if(!hd){
      sc.fillStyle = '#050807';
      sc.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    var camX = Math.round(camera.x);
    var camY = Math.round(camera.y);
    sc.save();
    sc.translate(-camX, -camY);

    // 1. Pre-rendered ceramic-tile RSUD Bangsal 13 map (sliced to visible viewport for max FPS)
    if(!hd)sc.drawImage(mapCanvas, camX, camY, VIEW_W, VIEW_H, camX, camY, VIEW_W, VIEW_H);

    sc.save();
    sc.fillStyle = '#972c24';
    monster.trail.forEach(function (mark) {
      sc.save();
      sc.translate(mark.x, mark.y);
      sc.rotate(mark.angle);
      sc.globalAlpha = 0.85 * (1 - (now - mark.time) / 12);
      sc.fillRect(-3, -3, 6, 6);
      for (var finger = 0; finger < 4; finger++) {
        sc.fillRect(3, finger * 2 - 3, finger === 1 ? 6 : 4, 1);
      }
      sc.fillRect(-9, 1, 7, 1);
      sc.restore();
    });
    sc.restore();

    sc.save();sc.translate(stairs.x,stairs.y);
    sc.fillStyle='#08100f';sc.fillRect(-15,-15,30,30);
    sc.fillStyle=canTakeStairs()?'#89dcaf':'#c88046';
    for(var j=0;j<6;j++)sc.fillRect(-13+j*2,-10+j*4,25-j*4,2);
    sc.restore();
    // 2. Hiding Spots (Hospital Privacy Curtains)
    for (var i = 0; i < hidingSpots.length; i++) {
      var h = hidingSpots[i];
      if(!hd&&(h.x<camX-18||h.x>camX+VIEW_W+18||h.y<camY-18||h.y>camY+VIEW_H+18))continue;
      var isHere = player.hiding && player.hideSpot === h;
      sc.save();
      sc.translate(h.x, h.y);
      if(!hd||isHere||h.cast)drawShelter(sc,h,isHere,now);
      sc.restore();
    }

    if(monster.visit){
      var visit=monster.visit;
      sc.save();sc.translate(visit.x,visit.y);sc.scale(visit.side,1);
      sc.globalAlpha=Math.min(1,visit.life);
      sc.strokeStyle='#ae9580';sc.lineWidth=3;sc.lineCap='round';
      sc.beginPath();sc.moveTo(2,-5);sc.lineTo(12,0);sc.lineTo(14,10);sc.stroke();
      sc.lineWidth=1;
      for(var digit=0;digit<4;digit++){
        sc.beginPath();sc.moveTo(14,10+digit);sc.lineTo(20+Math.sin(now*6+digit)*2,11+digit*2);sc.stroke();
      }
      sc.restore();
    }
    if(!hd)drawWard(sc);
    // 3. Fuse Boxes (Sekring) + Emissive tracking
    var emissiveBoxes = [];
    for (var fi = 0; fi < fuses.length; fi++) {
      var fuse = fuses[fi];
      sc.save();
      sc.translate(fuse.x, fuse.y);
      sc.fillStyle = '#25302d';
      sc.fillRect(-10, -10, 20, 20);
      sc.strokeStyle = fuse.fixed ? '#72e6aa' : '#d69c44';
      sc.lineWidth = 1.8;
      sc.strokeRect(-10, -10, 20, 20);

      // Ceramic fuse cartridges. Copper links close one by one while held.
      for(var wire=-1;wire<=1;wire+=2){
        sc.strokeStyle=wire<0?'#954734':'#637799';sc.lineWidth=1.25;
        sc.beginPath();sc.moveTo(wire*6,6);sc.bezierCurveTo(wire*12,20,wire*2,15,wire*3,8);sc.stroke();
        sc.fillStyle='#111717';sc.fillRect(wire*6-2,-8,4,16);
        sc.fillStyle='#bbb69b';sc.fillRect(wire*6-1,-6,2,12);
        sc.fillStyle='#aa683c';sc.fillRect(wire*6-1.5,-6,3,3);sc.fillRect(wire*6-1.5,3,3,3);
      }
      sc.fillStyle='#080e11';sc.fillRect(-4,-8,8,3);
      for(var link=0;link<3;link++){
        sc.fillStyle=fuse.fixed||fuse.progress>(link+1)*.28?'#98f4cc':'#693828';
        sc.fillRect(link*3-4,-7,2,1.5);
      }
      sc.fillStyle='#101414';sc.fillRect(-4,5,8,3);
      sc.fillStyle='#c1c6b5';sc.fillRect(fuse.fixed?0:-4,5,4,2);
      var ledOn = fuse.fixed || (Math.sin(now * 7 + fuse.id) > 0);
      sc.fillStyle = fuse.fixed ? '#64f8ae' : (ledOn ? '#ff4652' : '#5c181d');
      sc.beginPath();
      sc.arc(0, 0, 3.6, 0, Math.PI * 2);
      sc.fill();

      if(player.plus&&!fuse.fixed){
        sc.fillStyle=fuse.id===fuseWanted()?'#ffeea7':'#988880';
        sc.font='bold 8px monospace';sc.fillText(String(player.order.indexOf(fuse.id)+1),-3,-13);
      }
      // Welding sparks while channeling fuse
      if (player.channelingFuse === fuse && Math.random() < 0.65) {
        sc.fillStyle = '#ffeab8';
        sc.fillRect((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, 2, 2);
      }
      sc.restore();

      var fsx = fuse.x - camera.x, fsy = fuse.y - camera.y;
      if (fsx > -16 && fsx < VIEW_W + 16 && fsy > -16 && fsy < VIEW_H + 16) {
        emissiveBoxes.push({ x: fsx - 8, y: fsy - 8, w: 16, h: 16, boost: fuse.fixed ? 0.55 : (ledOn ? 0.48 : 0.16) });
      }
    }

    // 4. 1998 Medical Charts (Rekam Medis)
    for (var li = 0; li < loreItems.length; li++) {
      var note = loreItems[li];
      if (note.collected) continue;
      sc.save();
      sc.translate(note.x, note.y);
      sc.rotate(-0.16);
      sc.fillStyle = '#dbd8cc';
      sc.fillRect(-6, -8, 12, 16);
      sc.fillStyle = '#a42c36';
      sc.fillRect(-4, -5, 8, 2);
      sc.fillStyle = '#4e5854';
      sc.fillRect(-4, -1, 7, 1.5);
      sc.fillRect(-4, 2, 6, 1.5);
      sc.restore();
    }

    // 5. Lift Darurat Steel Doors
    sc.save();
    sc.translate(elevatorPos.x, elevatorPos.y);
    if (texSteel) {
      sc.drawImage(texSteel, 0, 0, 28, 28, -14, -14, 28, 28);
    } else {
      sc.fillStyle = '#2b3835';
      sc.fillRect(-14, -14, 28, 28);
    }
    sc.strokeStyle = elevatorUnlocked ? '#72f4b2' : '#7a4448';
    sc.lineWidth = 2;
    sc.strokeRect(-14, -14, 28, 28);
    sc.beginPath(); sc.moveTo(0, -13); sc.lineTo(0, 13); sc.stroke();
    for (var led = 0; led < 3; led++) {
      sc.fillStyle = led < runFusesDone ? '#6cf8b0' : '#92262e';
      sc.beginPath();
      sc.arc(-7 + led * 7, -10, 2.2, 0, Math.PI * 2);
      sc.fill();
    }
    sc.restore();

    var esx = elevatorPos.x - camera.x, esy = elevatorPos.y - camera.y;
    if (esx > -20 && esx < VIEW_W + 20 && esy > -20 && esy < VIEW_H + 20) {
      emissiveBoxes.push({ x: esx - 14, y: esy - 14, w: 28, h: 28, boost: elevatorUnlocked ? 0.65 : 0.25 });
    }

    // 6. Psychological Peripheral Shadow Fakeout (vanishes when stared at directly)
    if (fakeout && !player.hiding) {
      var fAlpha = clamp(fakeout.life / fakeout.maxLife, 0, 1) * 0.52;
      sc.save();
      sc.translate(fakeout.x, fakeout.y);
      sc.globalAlpha = fAlpha;
      sc.fillStyle = '#040505';
      sc.beginPath();
      sc.ellipse(0, 0, 8, 13, 0, 0, Math.PI * 2);
      sc.fill();
      sc.restore();
    }

    // 7. SUSTER NGESOT (6 FPS Uncanny Crawling Anatomy + Baked Portrait — ZERO cartoon ovals!)
    var angToM = Math.atan2(monster.y - player.y, monster.x - player.x);
    var inFlashCone = Math.abs(normalizeAngle(angToM - player.angle)) < (hardMode ? 0.56 : 0.68) && dMonster < 205;
    var monsterVisible = !player.hiding && (inFlashCone || dMonster < 64) && hasLineOfSight(player.x, player.y, monster.x, monster.y);

    if(hd)hd.monsterVisible=monsterVisible;
    if (monsterVisible) {
      var frameIdx = Math.floor(now * 6) % 2;
      var jx = Math.sin(Math.floor(now * 6) * 19.3) * .65;
      var jy = Math.cos(Math.floor(now * 6) * 13.7) * .7;


      sc.save();
      sc.translate(monster.x + jx, monster.y + jy);

      if(monster.feint){
        var handCue=monster.feint;
        sc.save();sc.rotate(Math.atan2(handCue.aimY-monster.y,handCue.aimX-monster.x));
        sc.strokeStyle=handCue.lost?'#857967':'#d9c5a4';sc.lineWidth=3;sc.lineCap='round';
        sc.beginPath();sc.moveTo(0,0);sc.lineTo(18,9);sc.lineTo(25,4);sc.stroke();
        sc.lineWidth=1.6;sc.beginPath();sc.moveTo(25,4);
        if(handCue.lost)sc.quadraticCurveTo(34,5,28,11);
        else sc.lineTo(36+4*Math.max(0,1-handCue.time/.5),2);
        sc.stroke();sc.restore();
      }
      if(!hd){
      // Pooling dark shadow halo on tiles
      var mAura = sc.createRadialGradient(0, 0, 4, 0, 0, 28);
      mAura.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
      mAura.addColorStop(0.58, 'rgba(12, 3, 5, 0.55)');
      mAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sc.fillStyle = mAura;
      sc.beginPath();
      sc.arc(0, 0, 28, 0, Math.PI * 2);
      sc.fill();

      }
      sc.save();
      sc.rotate(monster.angle);
      // A dragging soaked uniform. Hips lag behind each alternating palm strike.
      var still=window.NightOptions?.still||window.NightOptions?.gentle;
      var lag=still?0:clamp(normalizeAngle((monster.hipAngle??monster.angle)-monster.angle),-.76,.76);
      var brace=monster.stunnedFor?Math.min(1,monster.stunnedFor/.59):0;
      var stride=still?0:monster.stunnedFor?.15*Math.sin(now*24):
        monster.sweep?.t ? Math.sin(monster.sweep.t*2.45)*.18 :
        monster.waitTimer>0?0:Math.sin(monster.walkPhase);
      if(monster.profile===watchers[0]||monster.sweep){
        // Brighten when the sweep pauses. Tile intersections stop each ray.
        var dwell=monster.sweep?Math.abs(Math.sin(monster.sweep.t*2.45)):0;
        var coneLength=72+42*dwell;
        var cone=sc.createLinearGradient(8,0,coneLength,0);
        cone.addColorStop(0,'rgba(204,193,122,'+(.4+dwell*.31)+')');cone.addColorStop(1,'rgba(193,175,111,0)');
        sc.fillStyle=cone;sc.beginPath();sc.moveTo(0,0);
        for(var ray=-5;ray<=5;ray++){
          var a=ray*(monster.sweep?.105:.061);
          var len=Math.min(coneLength,castWallRay(monster.x,monster.y,monster.angle+a,coneLength).dist);
          sc.lineTo(Math.cos(a)*len,Math.sin(a)*len);
        }
        sc.fill();
      }
      if(hd){
        hd.pose={stride:stride,lag:lag,brace:brace,frame:frameIdx,
          tilt:monster.profile===watchers[1]?-.34:monster.profile===watchers[2]?.22:0};
        sc.restore();
      }else{
      sc.rotate(lag);
      sc.lineCap='round';
      sc.strokeStyle='#511613'; sc.lineWidth=4;
      sc.beginPath();sc.moveTo(-12,-2);sc.quadraticCurveTo(-26,stride*4,-36,-3);sc.stroke();
      for (var side=-1;side<=1;side+=2) {
        var elbow=side*(17+brace*5)+stride*3-lag*4;
        var wrist=18+side*stride*7+side*lag*8-brace*10;
        if(monster.rising>0)wrist+=still?7:9*Math.sin(Math.PI*monster.rising/.48);
        if(monster.clutch?.side===side)wrist=18+(still?6:monster.clutch.reach);
        if(monster.sweep)wrist+=side*monster.sweep.sign*Math.sin(monster.sweep.t*2.45)*5;
        if(side===1)var cuffX=wrist;
        var palmLoad=monster.waitTimer>0||brace?1:Math.max(0,-side*Math.cos(monster.walkPhase));
        sc.fillStyle='rgba(23,12,10,'+(.21+.52*palmLoad)+')';
        sc.beginPath();sc.ellipse(wrist+4,side*13+3,9,4+2*palmLoad,0,0,6.29);sc.fill();
        sc.beginPath();sc.moveTo(-8,side*7);
        sc.lineTo(-3-side*stride*5,elbow);sc.lineTo(wrist,side*13);
        sc.strokeStyle='#292421';sc.lineWidth=6;sc.stroke();
        sc.strokeStyle='#ad9884';sc.lineWidth=3.7;sc.stroke();
        sc.strokeStyle='#e1d8be';sc.lineWidth=1;sc.stroke();
        sc.fillStyle='#94897b';sc.beginPath();sc.ellipse(wrist+1,side*13,4,3,0,0,Math.PI*2);sc.fill();
        for(var digit=0;digit<5;digit++){
          sc.beginPath();sc.moveTo(wrist,side*13);
          sc.lineTo(wrist+4,side*(9+digit*2));sc.lineTo(wrist+7+digit%2*2,side*(8+digit*2.3));
          sc.strokeStyle='#ac9e87';sc.lineWidth=1.2;sc.stroke();
        }
        // Bare heels twisted out beneath the hem.
        sc.strokeStyle='#968471';sc.lineWidth=3;
        var heel=-31-side*stride*5;
        sc.beginPath();sc.moveTo(-21,side*3);sc.lineTo(heel+2,side*5+stride*3);sc.lineTo(heel,side*9+stride*3);sc.stroke();
        sc.strokeStyle='#534237';sc.lineWidth=1;
        for(var toe=0;toe<4;toe++)sc.strokeRect(heel-1.5+toe,side*10+stride*3,1,side*(toe*.45+1));
      }
      var cotton=sc.createLinearGradient(0,-11,0,11);
      cotton.addColorStop(0,'#444336'); cotton.addColorStop(.3,'#bab5a2');cotton.addColorStop(.7,'#878275');cotton.addColorStop(1,'#39352f');
      sc.fillStyle=cotton;sc.beginPath();sc.moveTo(-2,-10);sc.lineTo(-14,-6);
      sc.lineTo(-26,-10+stride*2);sc.lineTo(-25,9+stride*2);sc.lineTo(-12,6);sc.lineTo(0,10);sc.fill();
      sc.strokeStyle='#706c60';sc.lineWidth=.8;
      for(var fold=-2;fold<3;fold++){
        sc.beginPath();sc.moveTo(-12,fold*1.7);sc.lineTo(-25,fold*3.5+stride*2);sc.stroke();
      }
      sc.fillStyle='rgba(82,10,13,.68)';
      sc.beginPath();sc.ellipse(-17,-3,6,3,.28,0,6.29);sc.fill();
      // Broken infusion tube still cuffed to the wrist.
      sc.strokeStyle='#76654c';sc.lineWidth=.9;sc.beginPath();sc.moveTo(cuffX-2,14);
      sc.bezierCurveTo(cuffX-5,23,-21,10,-27,22-lag*10);sc.stroke();
      sc.restore();

      // Uncanny 2-frame anatomical Suster portrait (upright for horrifying instant recognition in beam!)
      if (susterFrames.length > 0) {
        var sp = susterFrames[monster.state === 'CHASE' ? (frameIdx === 0 ? 1 : 2) : frameIdx];
        sc.translate(Math.cos(monster.angle)*(5-brace*7),Math.sin(monster.angle)*(5-brace*7));
        sc.rotate(stride*.11-lag*.3+brace*.49+(monster.profile===watchers[1]?-.34:monster.profile===watchers[2]?.22:0));
        sc.drawImage(sp, -15, -19, 30, 37);
      }

      }
      sc.restore();
    }

    // 8. Player Sprite (hidden while behind curtain) with grounded contact shadow
    if (!hd&&!player.hiding) {
      sc.save();
      sc.translate(player.x, player.y);
      sc.fillStyle = 'rgba(0, 0, 0, 0.48)';
      sc.beginPath();
      sc.ellipse(0, 3, 9.5, 6.5, 0, 0, Math.PI * 2);
      sc.fill();
      sc.rotate(player.angle);
      // Stained cotton scrubs. A moving elbow keeps the torch ahead of the body.
      var walk=window.NightOptions?.still?0:(player.weight||0)*Math.cos(player.walkPhase||0);
      var gait=walk*4.8;
      sc.lineCap='round';
      for(var leg=-1;leg<=1;leg+=2){
        var heelX=-4+leg*walk*9,heelY=leg*4;
        sc.beginPath();sc.moveTo(-1,leg*3);sc.lineTo(heelX,heelY);
        sc.strokeStyle='#101e1d';sc.lineWidth=6;sc.stroke();
        sc.strokeStyle='#547265';sc.lineWidth=3;sc.stroke();
        sc.fillStyle='#1d211c';sc.beginPath();sc.ellipse(heelX+2,heelY+1.5,4.6,2.6,0,0,6.29);sc.fill();
        sc.fillStyle='#acb8a0';sc.beginPath();sc.ellipse(heelX+2,heelY,4.1,2.2,0,0,6.29);sc.fill();
        sc.fillStyle='#4c5c4c';sc.fillRect(heelX+1,heelY-2,1,4);
      }
      sc.rotate(.13*walk);
      sc.fillStyle='#1e322d';sc.fillRect(-7,-7,9,14);
      sc.fillStyle='#456c61';
      sc.beginPath();sc.ellipse(-2,0,5.5,9,0,0,Math.PI*2);sc.fill();
      sc.fillStyle='#25443a';sc.fillRect(-3,-7,2,14);
      sc.fillStyle='#7d9986';sc.fillRect(-2,-8,6+gait,3);sc.fillRect(-2,6,9,3);
      sc.fillStyle='#b99778';sc.fillRect(5,5,4,3);sc.fillRect(3+gait,-8,3,3);
      sc.fillStyle='#232827';sc.fillRect(6,4,6,4);
      sc.fillStyle='#ffefc0';sc.fillRect(11,4,2,4);
      sc.fillStyle='#ab8166';sc.beginPath();sc.ellipse(2,0,4,4.7,0,0,Math.PI*2);sc.fill();
      sc.fillStyle='#211e1a';sc.beginPath();sc.ellipse(.5,0,4.5,4.7,0,0,Math.PI*2);sc.fill();
      sc.fillStyle='#53483b';sc.fillRect(-2,-3,4,1);
      sc.fillStyle='#d8e4d3';sc.fillRect(5,-2,1.3,4);
      // Mask straps, hairline and shoulder seams keep the torch hand distinct.
      sc.strokeStyle='#c0cab8';sc.lineWidth=.65;sc.beginPath();
      sc.moveTo(1,-4.5);sc.lineTo(6,-2);sc.moveTo(1,4.5);sc.lineTo(6,2);sc.stroke();
      sc.strokeStyle='#9eb6a5';sc.lineWidth=1;
      sc.beginPath();sc.moveTo(-2,-8);sc.quadraticCurveTo(-11,0,-2,8);sc.stroke();
      sc.fillStyle='#132c29';sc.fillRect(-4,5,3,2);sc.fillRect(-4,-7,3,2);
      sc.fillStyle='#594f3f';sc.fillRect(-3,1,4,.8);sc.fillRect(1,-1,2,.7);
      sc.fillStyle='#73786e';sc.fillRect(9,4,1,4);
      sc.restore();
    }

    sc.restore();

    // 9. Wall-Occluded Raycast Shadow Mask onto sceneCtx (blocks sight through solid concrete!)
    applyWallOccludedLighting(now,hd);

    // 10. Volumetric dust motes drifting in the beam
    if (window.HorrorArtisanal) {
      window.HorrorArtisanal.updateAndDrawDust(sc, dustMotes, dt || 0.016, now, VIEW_W, VIEW_H, 'rgba(196, 218, 208, 0.40)');
    }

    // 11. Per-Pixel Night-Camera / Dual-Cone Flashlight + Bayer 4x4 Dither + RGB Chromatic Aberration!
    var px = player.x - camera.x;
    var py = player.y - camera.y;
    var beamCx = player.hiding ? px : clamp(px + Math.cos(player.angle) * 44, 0, VIEW_W);
    var beamCy = player.hiding ? py : clamp(py + Math.sin(player.angle) * 44, 0, VIEW_H);

    if(hd) {
      finishWard(sc,now,px,py,hd);
      return;
    }
    if (window.HorrorArtisanal) {
      window.HorrorArtisanal.renderNightPass(sceneCtx, ctx, outImg, {
        mode: 'flashlight',
        beamCx: beamCx,
        beamCy: beamCy,
        beamRadius: player.hiding ? 70 : (hardMode ? 128 : window.Malam?.easy ? 184 : 154),
        beamPower: player.hiding ? 0.55 : 1.18,
        ambient: hardMode ? 0.22 : 0.32,
        flash: flashBoost,
        darkBlind: darkBlind,
        panic: currentTension,
        chromaShift: currentTension > 0.85 ? 1 : 0,
        emissiveBoxes: emissiveBoxes,
        time: now
      });
    } else {
      ctx.drawImage(sceneCanvas, 0, 0);
    }

    finishWard(ctx,now,px,py);
  }

  function finishWard(ctx,now,px,py,hd){
    // Pools of failing fluorescent light leave dim visual anchors beyond the torch.
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    FLUORESCENT_LAMPS.forEach(function(lamp) {
      var x = lamp.x - camera.x, y = lamp.y - camera.y;
      if(!hd&&(x < -55 || y < -55 || x > VIEW_W+55 || y > VIEW_H+55)) return;
      var fading = dist(lamp.x,lamp.y,monster.x,monster.y)<110;
      var pool = ctx.createRadialGradient(x,y,1,x,y,55);
      pool.addColorStop(0, fading?'rgba(121,34,24,.29)':'rgba(81,142,133,.19)');
      pool.addColorStop(1,'rgba(0,0,0,0)');
      ctx.globalAlpha = hd?.still ? .7 : .7 + Math.sin(now*(fading?13:3)+lamp.phase)*.28;
      ctx.fillStyle = pool; ctx.fillRect(x-55,y-55,110,110);
    });
    ctx.restore();

    // One mint stitch on the armband for each remaining insulated repair.
    if (!player.hiding && player.insulators) {
      ctx.fillStyle = '#95ffc9';
      for (var tape = 0; tape < player.insulators; tape++) ctx.fillRect(px - 6 + tape * 5, py + 13, 3, 2);
    }

    // 12. Subtle emerald compass chevron toward Lift Darurat once all 3 fuses restored
    if (elevatorUnlocked && !player.hiding) {
      var ex = elevatorPos.x - camera.x;
      var ey = elevatorPos.y - camera.y;
      var angE = Math.atan2(ey - py, ex - px);
      if (dist(player.x, player.y, elevatorPos.x, elevatorPos.y) > 68) {
        var indX = px + Math.cos(angE) * 28;
        var indY = py + Math.sin(angE) * 28;
        ctx.save();
        ctx.translate(indX, indY);
        ctx.rotate(angE);
        ctx.fillStyle = 'rgba(116, 245, 180, ' + (0.48 + 0.3 * Math.sin(now * 6)) + ')';
        ctx.beginPath();
        ctx.moveTo(6, 0); ctx.lineTo(-4, -3.5); ctx.lineTo(-2, 0); ctx.lineTo(-4, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // 13. Subtle Virtual Thumb-Stick Ring when dragging
    if (stick.active) {
      ctx.save();
      ctx.strokeStyle = 'rgba(140, 198, 174, 0.38)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(stick.originX, stick.originY, 28, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(165, 222, 198, 0.45)';
      ctx.beginPath();
      ctx.arc(stick.originX + stick.dx * 24, stick.originY + stick.dy * 24, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function applyWallOccludedLighting(now,hd) {
    var lightCtx = hd ? hd.mask : sceneLightCtx;
    if(hd){
      // A single dim exposure for navigation. Accumulating the translucent
      // fill would erase the map after a few still frames.
      lightCtx.save();
      lightCtx.clearRect(0,0,hd.span,hd.tall);
      lightCtx.translate(hd.xPad,hd.yPad);
    }
    lightCtx.globalCompositeOperation = 'source-over';
    lightCtx.fillStyle = hardMode ? 'rgba(2, 4, 4, 0.82)' : 'rgba(2, 5, 4, 0.66)';
    if(hd){
      lightCtx.fillStyle=hardMode?'rgba(2,4,4,.91)':'rgba(2,5,4,.78)';
      lightCtx.fillRect(-hd.xPad,-hd.yPad,hd.span,hd.tall);
    }
    else lightCtx.fillRect(0, 0, VIEW_W, VIEW_H);

    var px = player.x - camera.x;
    var py = player.y - camera.y;
    lightCtx.globalCompositeOperation = 'destination-out';

    // Personal soft aura
    var auraR = player.hiding ? 38 : 74;
    var auraGrad = lightCtx.createRadialGradient(px, py, 6, px, py, auraR);
    auraGrad.addColorStop(0, 'rgba(0,0,0,0.95)');
    auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
    lightCtx.fillStyle = auraGrad;
    lightCtx.beginPath();
    lightCtx.arc(px, py, auraR, 0, Math.PI * 2);
    lightCtx.fill();

    // Raycasted wall-occluded flashlight cone
    if (!player.hiding) {
      var coneHalf = hardMode ? 0.50 : 0.62;
      var coneDist = hardMode ? 172 : 206;
      var rayCount = 42;
      lightCtx.save();
      lightCtx.beginPath();
      lightCtx.moveTo(px, py);
      var rim = [];
      for (var i = 0; i <= rayCount; i++) {
        var ang = player.angle - coneHalf + (i / rayCount) * coneHalf * 2;
        var hit = castWallRay(player.x, player.y, ang, coneDist);
        if (hit.hit) rim.push({x:px + Math.cos(ang)*hit.dist, y:py + Math.sin(ang)*hit.dist, d:hit.dist});
        lightCtx.lineTo(
          (player.x + Math.cos(ang) * hit.dist) - camera.x,
          (player.y + Math.sin(ang) * hit.dist) - camera.y
        );
      }
      lightCtx.closePath();
      var beamGrad = lightCtx.createRadialGradient(px, py, 8, px, py, coneDist);
      beamGrad.addColorStop(0, 'rgba(0,0,0,1)');
      beamGrad.addColorStop(0.68, 'rgba(0,0,0,0.88)');
      beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
      lightCtx.fillStyle = beamGrad;
      lightCtx.fill();
      // Spill onto the wall itself, stopping before the next tile.
      lightCtx.fillStyle='rgba(0,0,0,.26)';
      for(var edge=0;edge<rim.length;edge++){
        var impact = rim[edge];
        if (impact.d > 148) continue;
        lightCtx.beginPath();lightCtx.arc(impact.x,impact.y,7,0,Math.PI*2);lightCtx.fill();
      }
      lightCtx.restore();
    }

    // Flickering RSUD corridor fluorescent bulbs (violently disturbed when Suster is close)
    for (var l = 0; l < FLUORESCENT_LAMPS.length; l++) {
      var lamp = FLUORESCENT_LAMPS[l];
      var lx = lamp.x - camera.x;
      var ly = lamp.y - camera.y;
      if (!hd&&(lx < -70 || lx > VIEW_W + 70 || ly < -70 || ly > VIEW_H + 70)) continue;

      var dLM = dist(lamp.x, lamp.y, monster.x, monster.y);
      var stutter = hd?.still ? .49 : dLM < 145
        ? (Math.sin(now * 34 + lamp.phase * 7) > 0.12 ? 0.88 : 0.08)
        : (Math.sin(now * 5.2 + lamp.phase) > -0.78 ? 0.48 : 0.14);

      var lg = lightCtx.createRadialGradient(lx, ly, 4, lx, ly, 60);
      lg.addColorStop(0, 'rgba(0,0,0,' + (stutter * 0.72) + ')');
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      lightCtx.fillStyle = lg;
      lightCtx.beginPath();
      lightCtx.arc(lx, ly, 60, 0, Math.PI * 2);
      lightCtx.fill();
    }

    if(hd){
      lightCtx.restore();
      hd.g.drawImage(lightCtx.canvas,-hd.xPad,-hd.yPad,hd.span,hd.tall);
    }else sceneCtx.drawImage(lightCanvas, 0, 0);
  }

  // =========================================================================
  // RENDERER 2: SIGNATURE LOW-ANGLE CRAWLING SUSTER NGESOT SIGHT-JACK POV!
  // Textured 96-Ray 2.5D Hospital Corridor + Crimson CRT Bayer Dither Pass
  // =========================================================================
  var quietJack=matchMedia('(prefers-reduced-motion: reduce)');
  // Seen from the floor, a person's heels and the trolley wheels share a
  // ground plane. Keep the space under the stretcher open to the far wall.
  var jackShapes = new Map();
  function jackShape(sc,tone,outline) {
    var shape=jackShapes.get(outline);
    if(!shape){shape=new Path2D(outline);jackShapes.set(outline,shape);}
    sc.fillStyle=tone;sc.fill(shape);
  }
  function jackOval(sc,tone,x,y,w,h) {
    sc.fillStyle=tone;sc.beginPath();sc.ellipse(x,y,w,h,0,0,Math.PI*2);sc.fill();
  }
  function jackBed(sc,x,ground,height,fog) {
    sc.save();sc.translate(x,ground);sc.scale(height/160,height/160);
    sc.globalAlpha=.58+.42*fog;
    jackOval(sc,'#100509a8',0,-1,64,6);
    for(var k=-1;k<=1;k+=2){
      sc.save();sc.scale(k,1);
      sc.fillStyle='#261319';sc.fillRect(40,-51,6,44);
      sc.fillStyle='#a25950';sc.fillRect(41,-46,1.6,38);
      jackOval(sc,'#0b0609',46,-6,6,6);jackOval(sc,'#9f5952',46,-6,2.7,2.7);
      sc.restore();
    }
    jackShape(sc,'#32161b','M-48 -41L46 -17L46 -14L-48 -37Z M48 -41L-46 -17L-46 -14L48 -37Z');
    sc.fillStyle='#180c10';sc.fillRect(-55,-51,110,7);
    sc.fillStyle='#a65f59';sc.fillRect(-55,-51,110,2);
    jackShape(sc,'#693134','M-54 -53Q-54 -62 -46 -62L31 -62Q48 -65 53 -58L54 -51L-54 -51Z');
    jackShape(sc,'#bd7467','M-53 -56Q-53 -64 -22 -64L17 -61L41 -64L48 -61L-28 -60L-37 -57Z');
    jackShape(sc,'#8c4741','M-47 -61L-14 -61L-12 -34L-25 -38L-28 -33L-44 -35Z');
    jackShape(sc,'#4e2229','M-36 -57L-40 -35L-34 -36Z M-25 -58L-27 -39L-20 -37Z');
    sc.restore();
  }

  // Scrub trousers bunch at the knees. The weight stays on the right heel
  // while the shoulders breathe and the free hand reaches up to the temple.
  function jackBack(sc,x,ground,height,breath,heat) {
    sc.save();sc.translate(x,ground);sc.scale(height/160,height/160);
    var halo=sc.createRadialGradient(9,-83,3,9,-83,110);
    halo.addColorStop(0,'#ffcf9cdc');halo.addColorStop(.46,'#fc775977');halo.addColorStop(1,'#df514000');
    sc.fillStyle=halo;sc.fillRect(-101,-193,220,220);
    jackOval(sc,'#0b0409d9',1,0,35,5);
    jackShape(sc,'#10070aa8','M-19 -5L14 -2L4 53L-20 65L-10 9L-37 61L-48 55Z');
    jackShape(sc,'#1c1a1c','M-16 -87L15 -85L18 -62L16 -47L18 -40L16 -37L21 -11L18 -5L6 -5L4 -32L2 -40L3 -45L-2 -65L-7 -46L-6 -40L-10 -36L-14 -13L-25 -11L-23 -32L-22 -49Z');
    jackShape(sc,'#51403b','M-16 -81L-10 -76L-19 -51L-18 -43L-21 -38L-23 -14L-26 -13L-23 -48Z M9 -72L16 -80L17 -46L11 -36L16 -27L17 -8L10 -9L7 -30L5 -41L11 -43Z');
    jackShape(sc,'#cc7760','M15 -76L18 -64L16 -46L19 -40L15 -38L21 -14L19 -10L13 -38L15 -49Z');
    jackShape(sc,'#10080c','M-26 -15L-14 -15L-14 -6L-32 -6L-32 -10Z M6 -10L20 -10L26 -5L26 0L6 0Z');
    jackShape(sc,'#bd8771','M-30 -10L-23 -14L-15 -13L-16 -9Z M9 -7L16 -10L21 -9L25 -5L14 -6L9 -3Z');
    sc.translate(0,1.2*breath);
    jackShape(sc,'#612c25','M-8 -144L4 -145L8 -126L-12 -127Z');
    jackShape(sc,'#191219','M-18 -131L-9 -136L5 -135L18 -130L24 -119L17 -105L15 -90L19 -78L10 -76L-9 -78L-20 -76L-15 -99L-23 -113Z');
    jackShape(sc,'#45514c','M-18 -131L-9 -136L4 -135L18 -129L20 -117L14 -108L9 -115L-1 -100L9 -107L-12 -86L-2 -92L-8 -83L-18 -80L-15 -101L-20 -117L-9 -114Z');
    jackShape(sc,'#a3856d','M-19 -130L-8 -137L6 -136L20 -128L23 -121L6 -131L-6 -130Z M14 -117L16 -103L10 -95L13 -91L17 -79L8 -80L4 -95Z');
    jackShape(sc,'#7b2826','M-15 -124L-10 -123L-9 -129L-3 -122L-7 -120L-8 -105L-10 -119L-13 -112Z');
    jackShape(sc,'#a36451','M-18 -115L-23 -95L-29 -103L-28 -128L-26 -139L-20 -147L-14 -148L-17 -140L-12 -144L-22 -132L-19 -120Z');
    jackShape(sc,'#363339','M-14 -127Q-24 -136 -28 -110L-17 -104L-12 -118Z');
    jackShape(sc,'#e8b582','M-26 -140L-20 -149L-14 -148L-24 -137L-26 -109L-29 -102Z');
    jackShape(sc,'#9c4a39','M15 -113L24 -114L29 -98L27 -81L30 -71L26 -64L20 -67L19 -78L22 -83L21 -95Z');
    jackShape(sc,'#4f4743','M14 -131Q24 -132 27 -110L17 -107L12 -119Z');
    jackShape(sc,'#f8be8b','M15 -131L22 -129L27 -111L25 -110L21 -124Z M27 -109L30 -99L27 -83L26 -97Z');
    sc.fillStyle='#130c11';sc.fillRect(23,-78,6,18);sc.fillRect(21,-63,10,6);
    jackOval(sc,'#ffe6ae',26,-57,5,1.6);
    var light=sc.createRadialGradient(34,-53,1,36,-31,46);
    light.addColorStop(0,'#ffdfa590');light.addColorStop(1,'#edd79a0a');
    jackShape(sc,light,'M21 -57L31 -57L78 0L13 0Z');
    jackOval(sc,'#ffc78a50',47,-1,35,5);
    jackOval(sc,'#ffdfaa72',42,-1,19,2);
    // The lettering changes with the same decision in the Canvas view.
    sc.fillStyle=player.reverseCount?'#69221d':'#244237';
    sc.fillRect(-14,-121,26,9);
    sc.font='bold 6px monospace';sc.textAlign='center';
    sc.fillStyle='#f5dab4';
    sc.fillText(player.reverseCount?'PASIEN':'RSUD',-1,-114,24);
    sc.translate(-4,-145);sc.rotate(-.19-Math.min(.3,heat*.65));
    jackShape(sc,'#171119','M-9 5Q-16 -17 2 -15Q15 -15 10 2L6 8L5 5L2 10L-4 8L-7 12Z');
    jackShape(sc,'#985844','M-11 0L-10 -10Q-2 -21 8 -13L-1 -13L-6 -8Z M10 -8Q15 2 8 8Z');
    sc.restore();
  }

  // Four matching bays of chipped enamel, glazing, service pipe and bumper
  // rail. Bake only on first link, and index them by tile, never by screen x.
  var jackWalls;
  function bakeJackWalls(){
    var sheet=document.createElement('canvas');
    sheet.width=768;sheet.height=192;
    var c=sheet.getContext('2d'),seed=1313;
    function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    function rect(t,x,y,w,h){c.fillStyle=t;c.fillRect(x,y,w,h);}
    for(var i=0;i<4;i++){
      c.drawImage(texTile,i*192,0,192,192);
      rect('#8a8877ab',192*i,0,192,102);
      rect('#2b4943bc',192*i,102,192,90);
    }
    for(var j=0;j<240;j++){
      var px=rnd()*768,py=rnd()*102;
      rect('#421d1680',px,py,rnd()*4,rnd()*3);
      rect('#3f170f42',px,py,1+rnd()*1.5,rnd()*39);
    }
    for(var bay of [0,384]){
      rect('#382c2a',bay+21,32,146,63);rect('#b7ab99',bay+23,33,141,59);
      rect('#111517',bay+27,37,133,51);
      for(var slat=0;slat<4;slat++){
        var x=bay+29+slat*33;
        rect('#233030',x,38,29,47);rect('#668484',x,38,29,4);
        rect('#d2c7a965',x+5,39,3,44);
        rect('#866254',x-3,39,2,48);
        for(var s=0;s<16;s++)rect('#93938b40',x+rnd()*28,38,1,rnd()*42);
      }
      rect('#1a1212a0',bay+19,93,151,6);rect('#d3bca4',bay+18,91,150,2);
    }
    rect('#291d1b',614,45,103,41);rect('#8e3326',616,46,98,38);
    rect('#ffe7ca',630,52,7,23);rect('#ffe7ca',622,60,23,7);
    rect('#d6be94',656,57,48,4);rect('#ceb28e',656,66,35,3);
    for(var pipe of [12,20,104,117,177]){
      rect('#0a0607aa',0,pipe,768,pipe===117?14:7);
      rect('#60463d',0,pipe,768,pipe===117?8:4);
      rect('#e1baa1',0,pipe,768,2);
      for(var tie=53;tie<768;tie+=116){
        rect('#211614',tie,pipe-1,6,8);rect('#ab8573',tie+1,pipe,2,6);
      }
    }
    rect('#110d0e',0,184,768,8);
    for(var joint of [224,346,553,739]){
      rect('#341a1599',joint,0,14,192);
      rect('#6f584d',joint,0,8,192);
      rect('#d3ad8c',joint+1,0,2,192);
      for(var bolt of [32,75,158]){
        rect('#170c0d',joint-1,bolt,10,6);rect('#b39780',joint-1,bolt,10,2);
      }
    }
    // Dried hand dragged down through condensation on the plaster.
    c.translate(288,74);c.rotate(-.31);
    jackOval(c,'#70241e',0,0,10,11);
    for(var f=-2;f<=2;f++){
      c.save();c.translate(f*4,-6);c.rotate(f*.18);
      rect('#70241e',-1.7,0,3.5,-21+f*f*2);c.restore();
      rect('#6a201699',f*4,4,1.8,9+rnd()*16);
    }
    return sheet;
  }

  function jackCeiling(sc,W,y,width,light){
    var half=width/2;
    sc.save();sc.translate(W*.5,y);
    var glow=sc.createRadialGradient(0,0,1,0,0,width*.87);
    glow.addColorStop(0,'#ed805778');glow.addColorStop(1,'#ad452600');
    sc.scale(1,.48);sc.fillStyle=glow;sc.fillRect(-width,-width,width*2,width*2);
    sc.scale(1,1/.48);
    sc.fillStyle='#180c11';sc.fillRect(-half-3,-4,width+6,9);
    sc.fillStyle='#8a5149';sc.fillRect(-half-3,-5,width+6,1);
    sc.globalAlpha=light;sc.fillStyle='#ffe2bd';sc.fillRect(-half,-2,width,3);
    sc.fillRect(-half,2,width,1);
    sc.restore();
  }

  // Glaze catches the strips overhead in broken streaks between tile joints.
  // Same low camera as the hands, with no simulated head motion in still mode.
  var jackGlaze;
  function bakeJackGlaze(){
    var floor=document.createElement('canvas');
    floor.width=480;floor.height=420;
    var c=floor.getContext('2d');
    c.translate(240,0);
    var pool=c.createRadialGradient(0,153,8,0,153,200);
    pool.addColorStop(0,'#9e5b4f68');pool.addColorStop(1,'#4c302700');
    c.fillStyle=pool;c.fillRect(-240,0,480,420);
    for(var k=1;k<440;k++){
      var y=(k*127)%371;
      var x=Math.sin(27*k)*Math.cos(3*k)*(.44*y+14);
      var w=(.04*y+2)*(.65+Math.sin(k*42)*.5);
      c.fillStyle=k%3?'#c97d6259':'#2a080bc4';
      c.fillRect(x-w,y,w*2,.8+k%2);
    }
    for(var rail=-3;rail<=3;rail++){
      var x0=(rail+.5)*138;
      jackShape(c,'#16050aea','M0 0L'+(x0-2)+' 420H'+(x0+2)+'Z');
      jackShape(c,'#9c4e385b','M0 0L'+(x0+2)+' 420H'+(x0+4)+'Z');
    }
    for(var row of [45,55,70,91,128,204,347]){
      c.fillStyle='#1b0609';c.fillRect(-240,row,480,.009*row);
      c.fillStyle='#97534688';c.fillRect(-240,row*.995-1,480,1);
    }
    return floor;
  }

  // The mobile privacy screen reveals the floor under its pleats. Keep
  // the translucent fabric behind the existing psychic warning silhouette.
  var jackScreen;
  function bakeJackScreen(){
    var cloth=document.createElement('canvas');
    cloth.width=192;cloth.height=344;
    var c=cloth.getContext('2d');c.scale(2,2);
    jackOval(c,'#110508df',48,165,48,5);
    for(var leg of [6,90]){
      c.fillStyle='#220f16';c.fillRect(leg-2,1,5,160);
      c.fillStyle='#b9967c';c.fillRect(leg-1,0,1.5,160);
      jackOval(c,'#160d11',leg,161,5,5);jackOval(c,'#ac7663',leg,161,2,2);
    }
    c.fillStyle='#351d20';c.fillRect(2,2,92,5);
    c.fillStyle='#dca68b';c.fillRect(2,2,92,1.5);
    for(var i=0;i<8;i++){
      c.save();c.translate(10+i*9.5,0);
      c.strokeStyle='#ddaf8c';c.lineWidth=1.2;c.strokeRect(4,1,2,13);
      var h=143+(i*7)%5;
      var fold=c.createLinearGradient(-1,0,10,0);
      fold.addColorStop(0,'#341e27');fold.addColorStop(.27,'#713a3d');
      fold.addColorStop(.75,i%2?'#b26559':'#a4554e');fold.addColorStop(1,'#63373a');
      c.fillStyle=fold;c.beginPath();c.moveTo(1,10);c.lineTo(10,10);
      c.quadraticCurveTo(13,72,11,h-1);c.lineTo(6,h);c.lineTo(-1,h-2);
      c.quadraticCurveTo(2,83,1,10);c.fill();
      c.fillStyle='#ffd8ab55';c.fillRect(1,13,9,2);c.fillRect(0,h-8,10,2);
      c.fillStyle='#2b131963';c.fillRect(1,34,10,8);
      c.restore();
    }
    return cloth;
  }

  function renderSightJack(dt) {
    var sc = sceneCtx;
    var now = elapsedTime;
    var still=quietJack.matches||window.NightOptions?.still||window.NightOptions?.gentle;
    var W = VIEW_W, H = VIEW_H;
    var numRays = 96;
    var stripW = W / numRays;
    var fov = Math.PI * 0.50;
    var halfFov = fov / 2;
    var maxViewDist = 310;

    // Low-angle crawling POV: she drags herself along ceramic tiles looking slightly UP!
    var crawlHeave = still?0:Math.sin(monster.walkPhase) * 8 + Math.sin(now * 2.6) * 2.5;
    var swayAngle = still?0:Math.sin(monster.walkPhase * 0.5) * 0.055;
    var camAngle = monster.angle + swayAngle;
    var horizon = H * 0.44 + crawlHeave;

    var dP=dist(monster.x,monster.y,player.x,player.y);
    var locked=canReverseLink(),divert=canCastRustle();
    if(window.BangsalStage?.available){
      var frame=wardModel('link',now,dt);
      frame.angle=camAngle;
      frame.locked=locked;frame.divert=divert;frame.listening=rustleInReach();
      frame.los=hasLineOfSight(monster.x,monster.y,player.x,player.y);
      if(window.BangsalStage.present(canvas,frame)){
        updateLinkReadout(dP,locked,divert,frame.visible,frame.centered,frame.curtain);
        return;
      }
    }
    // 1. Dark crimson hospital ceiling & wet ceramic tile floor
    var ceilGrad = sc.createLinearGradient(0, 0, 0, horizon);
    ceilGrad.addColorStop(0, '#1a0407');
    ceilGrad.addColorStop(1, '#32080d');
    sc.fillStyle = ceilGrad;
    sc.fillRect(0, 0, W, Math.max(0, horizon));

    var floorGrad = sc.createLinearGradient(0, horizon, 0, H);
    floorGrad.addColorStop(0, '#2e070c');
    floorGrad.addColorStop(1, '#100305');
    sc.fillStyle = floorGrad;
    sc.fillRect(0, Math.max(0, horizon), W, H - horizon);

    if(!jackGlaze)jackGlaze=bakeJackGlaze();
    sc.drawImage(jackGlaze,0,horizon,W,210);

    // Flickering ceiling fluorescent strips receding down corridor
    var tubeFlicker = still ? .72 : (Math.sin(now * 29) > -0.35 ? .86 : .48);
    jackCeiling(sc,W,horizon-55,W*.19,tubeFlicker);
    jackCeiling(sc,W,horizon-113,W*.38,tubeFlicker);
    if(texTile&&!jackWalls)jackWalls=bakeJackWalls();

    // 2. 96-Ray Textured Perspective Wall Casting using baked hospital_tile surface!
    var zBuffer = new Float32Array(numRays);
    var projScale = (H * 0.66) * TILE;

    for (var i = 0; i < numRays; i++) {
      var rayOffset = ((i + 0.5) / numRays - 0.5) * fov;
      var rayAngle = camAngle + rayOffset;
      var hit = castWallRay(monster.x, monster.y, rayAngle, maxViewDist);
      var perpDist = Math.max(8, hit.dist * Math.cos(rayOffset));
      zBuffer[i] = perpDist;

      if (!hit.hit) continue;

      var wallH = Math.min(H * 1.75, projScale / perpDist);
      // Low crawl camera pushes walls slightly upward relative to horizon
      var wallTop = horizon - wallH * 0.64;
      var fog = clamp(1 - perpDist / maxViewDist, 0.06, 1);
      var shade = fog * (hit.side === 1 ? 0.72 : 1.0);
      var sx = i * stripW;

      if (texTile) {
        var tx = hit.panel*192 + Math.floor(hit.u*190);
        sc.drawImage(jackWalls, tx, 0, 2, 192, sx, wallTop, stripW + 0.8, wallH);
        // Crimson sight-jack tint + distance shadow veil
        sc.fillStyle = 'rgba(112, 11, 16, ' + (0.26 + (1 - shade) * 0.4).toFixed(2) + ')';
        sc.fillRect(sx, wallTop, stripW + 0.8, wallH);
        sc.fillStyle = 'rgba(8, 1, 2, ' + ((1 - shade) * 0.88).toFixed(2) + ')';
        sc.fillRect(sx, wallTop, stripW + 0.8, wallH);
      } else {
        var rCol = Math.floor(42 + 160 * shade);
        var gCol = Math.floor(10 + 36 * shade);
        var bCol = Math.floor(14 + 42 * shade);
        sc.fillStyle = 'rgb(' + rCol + ',' + gCol + ',' + bCol + ')';
        sc.fillRect(sx, wallTop, stripW + 0.8, wallH);
      }

      // Ceramic wainscoting dark band along lower hospital wall
      sc.fillStyle = 'rgba(28, 3, 6, ' + (0.12 * fog + 0.10).toFixed(2) + ')';
      sc.fillRect(sx, wallTop + wallH * 0.56, stripW + 0.8, wallH * 0.44);
    }

    // 3. Depth-Buffered 2.5D Props + PLAYER SILHOUETTE!
    var sprites = [];
    for (var hi = 0; hi < hidingSpots.length; hi++) {
      var hs = hidingSpots[hi];
      var dH = dist(monster.x, monster.y, hs.x, hs.y);
      if (dH < maxViewDist && dH > 12) {
        sprites.push({ type: 'curtain', x: hs.x, y: hs.y, dist: dH, isPlayerHere: player.hiding && player.hideSpot === hs });
      }
    }
    for (var fi = 0; fi < fuses.length; fi++) {
      var fb = fuses[fi];
      var dF = dist(monster.x, monster.y, fb.x, fb.y);
      if (dF < maxViewDist && dF > 12) {
        sprites.push({ type: 'fuse', x: fb.x, y: fb.y, dist: dF, fixed: fb.fixed });
      }
    }
    for (var bi = 0; bi < beds.length; bi++) {
      var bd = beds[bi];
      var dB = dist(monster.x, monster.y, bd.x, bd.y);
      if (dB < maxViewDist && dB > 18) {
        sprites.push({ type: 'bed', x: bd.x, y: bd.y, dist: dB });
      }
    }

    for(var rolling of player.wardBeds){
      var rd=dist(monster.x,monster.y,rolling.x,rolling.y);
      if(rd<maxViewDist&&rd>18)sprites.push({type:'bed',x:rolling.x,y:rolling.y,dist:rd});
    }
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

      var screenX = (0.5 + relAng / fov) * W;
      var perpD = Math.max(12, sp.dist * Math.cos(relAng));
      var rayIdx = clamp(Math.floor(screenX / stripW), 0, numRays - 1);
      if (perpD > zBuffer[rayIdx] + 8) continue;

      var spH = Math.min(H * 1.2, (projScale / perpD) * 0.85);
      var spW = spH * 0.46;
      var fogA = clamp(1 - perpD / maxViewDist, 0.20, 1);

      if (sp.type === 'bed') {
        jackBed(sc,screenX,horizon+spH*.42,spH,fogA);
      } else if (sp.type === 'curtain') {
        var cTop = horizon - spH * 0.62;
        var shakeX = (!still && sp.isPlayerHere && sp.dist < 220) ? Math.sin(now * 24) * 1.8 : 0;
        if(!jackScreen)jackScreen=bakeJackScreen();
        sc.save();sc.globalAlpha=.45+.44*fogA;
        sc.drawImage(jackScreen,screenX-spW*.64+shakeX,cTop,spW*1.28,spH*1.08);
        sc.restore();

        if (sp.isPlayerHere && sp.dist < 230 && Math.abs(screenX - W * 0.5) < W * 0.34) {
          staringAtHidingCurtain = true;
          // Faint trembling silhouette behind the hanging curtain!
          sc.fillStyle = 'rgba(255, 212, 216, ' + (fogA * 0.34).toFixed(2) + ')';
          sc.beginPath();
          sc.arc(screenX + shakeX, cTop + spH * 0.40, spW * 0.22, 0, Math.PI * 2);
          sc.fill();
        }
      } else if (sp.type === 'fuse') {
        var fSize = Math.max(4, spH * 0.14);
        sc.fillStyle = sp.fixed ? 'rgba(132, 255, 192, ' + fogA + ')' : 'rgba(255, 178, 86, ' + fogA + ')';
        sc.fillRect(screenX - fSize * 0.5, horizon - fSize * 0.5, fSize, fSize);
      } else if (sp.type === 'player' && !player.hiding) {
        if (!hasLineOfSight(monster.x, monster.y, player.x, player.y)) continue;
        playerVisibleInSJ = true;
        if (Math.abs(screenX - W * 0.5) < W * 0.30) playerCenteredInSJ = true;

        jackBack(sc,screenX,horizon+spH*.42,spH,still?0:Math.sin(now*3.2),sightJackHeat);
      }
    }

    // 4. Suster Ngesot's own gaunt crawling forearms & splayed fingers pulling along wet tiles
    // The nurse tries to tear her own wristband off while the two
    // perspectives overlap. Only a reversible link opens her fingers.
    var seize=locked?1:player.reverseCharge&&!player.hiding&&!monster.stunnedFor&&sightJackHeat<.36&&
      dist(player.x,player.y,monster.x,monster.y)<=210?
      (still?0:Math.min(.62,player.reverseHold*.83)):0;
    function drawCrawlHand(cx, lift, mirror) {
      // The other hand cups the sound of a trolley or a curtain.
      var listening=mirror===-1&&rustleInReach();
      var active=mirror===1?seize:listening?(divert?1:still ? .24 : player.reverseHold):0;
      if(monster.clutch?.side===-mirror&&!locked&&!divert)
        active=still?.54:.44+monster.clutch.reach*.037;
      var baseY = H + 3 - lift-active*44;
      sc.save();
      sc.translate(cx+mirror*(active*28+lift*.23), baseY);
      sc.scale(mirror, 1);
      sc.rotate(.11+active*.39-lift*.013);
      sc.lineCap='round';
      // Under the raised hand the damp print stays on the floor.
      sc.save();sc.translate(-lift*.25,active*34+lift);
      sc.fillStyle='#11070cc4';sc.beginPath();sc.ellipse(0,-11,18,26,0,0,6.29);sc.fill();sc.restore();
      sc.fillStyle='#661f23';sc.beginPath();sc.moveTo(-10,-2);sc.lineTo(10,-3);
      sc.lineTo(26,98);sc.lineTo(-6,98);sc.fill();
      sc.strokeStyle='#9b5a53';sc.lineWidth=1.8;sc.beginPath();sc.moveTo(-10,0);sc.lineTo(-6,98);sc.stroke();

      // Soft forearm drop shadow onto ceramic tiles
      var hGrad = sc.createLinearGradient(0, -44, 0, 12);
      hGrad.addColorStop(0,'#de8172');
      hGrad.addColorStop(.55,'#91443c');
      hGrad.addColorStop(1,'#42151a');
      sc.fillStyle = hGrad;

      // Tapered wrist & palm silhouette
      sc.beginPath();
      sc.moveTo(-12, 12);
      sc.quadraticCurveTo(-14, -14, -9, -28);
      sc.quadraticCurveTo(0, -34, 11, -26);
      sc.quadraticCurveTo(14, -10, 11, 12);
      sc.closePath();
      sc.fill();

      // Four crooked splayed fingers clawing downward
      var fingers = [
        { bx: -7, by: -27, tx: -14, ty: -41 },
        { bx: -2, by: -30, tx: -4, ty: -46 },
        { bx: 4, by: -29, tx: 6, ty: -44 },
        { bx: 9, by: -25, tx: 15, ty: -36 }
      ];
      sc.beginPath();sc.moveTo(8,-12);sc.quadraticCurveTo(17,-13,18+active*6,-23);
      sc.strokeStyle='#af6153';sc.lineWidth=5;sc.stroke();
      for (var fi2 = 0; fi2 < fingers.length; fi2++) {
        var fg = fingers[fi2];
        var spread=(fi2-1.5)*active*3;
        var bend=(lift*.32+5)*(1-active);
        var tx=fg.tx+spread,ty=fg.ty+bend-active*6;
        if(listening&&fi2!==1){tx-=spread*2;ty+=active*20;}
        var knuckleY=fg.by-11-active*5;
        sc.strokeStyle='#4a1417';sc.lineWidth=1;
        sc.beginPath();sc.moveTo(fi2*2-3,2);sc.lineTo(fg.bx,fg.by);sc.stroke();
        sc.beginPath();
        sc.moveTo(fg.bx, fg.by);
        sc.lineTo((fg.bx+tx)*.55,knuckleY);sc.lineTo(tx,ty);
        sc.strokeStyle='#220c10';sc.lineWidth=6;sc.stroke();
        sc.strokeStyle='#cd7766';sc.lineWidth=4;sc.stroke();
        sc.fillStyle='#f0a58c';sc.fillRect(tx-1,ty-1,2,3);
      }
      sc.fillStyle=locked&&active?'#e6e0bc':'#bf8a71';
      sc.fillRect(-10,3,22,8);
      sc.fillStyle='#371619';for(var bar=0;bar<7;bar++)sc.fillRect(-7+bar*2.3,4,1+bar%2*.6,5);
      if(active){
        sc.strokeStyle='#caa390';sc.lineWidth=1.6;sc.beginPath();sc.moveTo(10,9);
        sc.bezierCurveTo(38,20,-14,32,42,78);sc.stroke();
      }
      // Subtle crimson rim highlight along knuckles
      sc.strokeStyle = 'rgba(210, 74, 82, 0.28)';
      sc.lineWidth = 1;
      sc.beginPath();
      sc.moveTo(-8, -26);
      sc.quadraticCurveTo(1, -33, 10, -25);
      sc.stroke();
      sc.restore();
    }
    var handLift = still?0:Math.max(0, Math.sin(monster.walkPhase)) * 22;
    var handLiftR = still?0:Math.max(0, Math.sin(monster.walkPhase + Math.PI)) * 22;
    drawCrawlHand(28, handLift, 1);
    drawCrawlHand(W - 28, handLiftR, -1);

    // 5. Psychic Link Overload Reflection: Suster's face bleeds into the CRT link when heat > 0.6!
    if (sightJackHeat > 0.60 && susterFrames.length > 0) {
      var bleed = (sightJackHeat - 0.60) / 0.40;
      var sf = susterFrames[Math.floor(now * 6) % 2];
      sc.save();
      sc.globalAlpha = bleed * 0.42 * (Math.sin(now * 24) > -0.2 ? 1 : 0.35);
      sc.drawImage(sf, (W - 148) * 0.5, (H - 188) * 0.42, 148, 188);
      sc.restore();
    }

    // 6. Per-pixel CRT Scanlines + Bayer 4x4 Dither + Heavy RGB Chromatic Aberration!
    if (window.HorrorArtisanal) {
      window.HorrorArtisanal.renderNightPass(sceneCtx, ctx, outImg, {
        mode: 'crt',
        beamCx: W * 0.5,
        beamCy: H * 0.45,
        beamRadius: 175,
        beamPower: 1.05,
        ambient: 0.42,
        panic: Math.max(0.58, currentTension, sightJackHeat),
        chromaShift: still ? 0 : sightJackHeat > 0.7 ? 2 : 1,
        scanlines: true,
        time: now
      });
    } else {
      ctx.drawImage(sceneCanvas, 0, 0);
    }

    // 7. Analog VHS tracking tear bar
    var tearY = still ? -15 : ((now * 115) % (H + 30)) - 15;
    ctx.fillStyle = 'rgba(255, 186, 192, 0.14)';
    ctx.fillRect(0, tearY, W, 5);
    ctx.fillStyle = 'rgba(12, 0, 2, 0.30)';
    ctx.fillRect(0, tearY + 5, W, 2);

    updateLinkReadout(dP,locked,divert,playerVisibleInSJ,playerCenteredInSJ,staringAtHidingCurtain);
  }

  function updateLinkReadout(dP,locked,divert,playerVisibleInSJ,playerCenteredInSJ,staringAtHidingCurtain){
    // 8. Update Sight-Jack HUD Intel (authentic lowercase Indonesian)
    hudText(dom.recAction, locked||divert?'TAUTAN // CH-13':mayPrint()?'LEPAS · CETAK':sightJackHeat>=.70?'PITA PANAS':'TAUTAN // CH-13');
    hudText(dom.sjRoomLabel, 'MATA ENTITAS: ' + getRoomName(monster.x, monster.y));
    var sigPct = clamp(Math.round((1 - dP / 440) * 100), 12, 99);
    hudText(dom.sjSignal, divert ? 'LEPAS • ALIHKAN' : locked ? 'LEPAS SEKARANG' :
      player.hiding?'SINYAL '+sigPct+'%':
      (sightJackHeat > .36 && player.reverseCharge && dP <= 210 ? 'TERLAMBAT' : 'SINYAL ' + sigPct + '%'));

    dom.sjCrosshair.classList.toggle('locked', playerCenteredInSJ || staringAtHidingCurtain);
    dom.sjOverlay.classList.toggle('release-now',locked||divert);
    dom.sjAlertText.classList.toggle('danger', playerVisibleInSJ || staringAtHidingCurtain || sightJackOverloaded);

    var alertText;
    if (playerVisibleInSJ) {
      var facing=Math.cos(player.angle-Math.atan2(monster.y-player.y,monster.x-player.x));
      alertText = !playerCenteredInSJ?'Bayanganmu tertangkap di sudut matanya.':
        facing<-.56?'Itu punggungmu. Dia tepat di belakangmu.':
        facing>.56?'Kau menatap dirimu sendiri. Dia di depanmu.':'Itu kamu. Dia mengintai dari samping.'
      if (!sightJackSelfShocked) {
        sightJackSelfShocked = true;
        window.HospitalAudio.playSightJackSelfShock();
        window.HospitalAudio.playVocalHorror('whisper_close', (Math.random() < 0.5 ? -0.35 : 0.35), 0, 0.72, 1.0);
        window.HospitalAudio.haptic([75, 30, 110], 'lg');
      }
    } else if (staringAtHidingCurtain) {
      alertText = monster.sawPlayerHide
        ? 'dia tahu kamu di sana.'
        : 'dia berhenti menatap tiraimu. jangan bergerak.';
      if (!sightJackSelfShocked) {
        sightJackSelfShocked = true;
        window.HospitalAudio.playSightJackSelfShock();
        window.HospitalAudio.playVocalHorror('whisper_close', 0, 0, -0.35, 0.88);
        window.HospitalAudio.haptic([45, 35, 55], 'sm');
      }
    } else if (sightJackOverloaded) {
      alertText = 'tautan terlalu lama — dia merasakan arahmu.';
    } else if (sightJackHeat > 0.72) {
      alertText = 'tautan memanas... lepas sebelum dia merasakanmu.';
    } else if (monster.state === 'CHASE') {
      alertText = 'seretannya mempercepat ke arahmu.';
    } else if (monster.state === 'INVESTIGATE') {
      alertText = 'dia mendengar sesuatu dan menyisir lorong.';
    } else {
      alertText = 'merayap pelan menyusuri ubin koridor.';
    }
    if(divert)alertText='LEPAS untuk memancingnya ke ranjang lain';
    else if(player.hiding&&monster.sawPlayerHide)alertText='Dia melihatmu! Lepas, lalu keluar!';
    else if(player.hiding&&player.hideSpot?.rustle)alertText=rustleInReach()?
      'Tahan sampai telunjuknya naik.':'Tak bisa dialihkan. Keluar!';
    else if(monster.feint&&!canReverseLink())alertText=monster.feint.lost?'Telunjuknya menekuk. Tetap berlindung.':'Dia pura-pura pergi. Belok sekarang!';
    else if (canReverseLink()) alertText = 'LEPAS SEKARANG untuk membutakan suster';
    else if(evadeReach())
      alertText='LEPAS, geser ke samping!';
    else if (player.reverseCharge && !player.hiding && !monster.stunnedFor && sightJackHeat <= .36 && dP <= 210)
      alertText = 'tahan sebentar untuk membalik tautan…';
    else if(player.reverseCount&&playerCenteredInSJ&&dP<=95&&sightJackHeat<.70&&
      !monster.clutch&&monster.state!=='CHASE')
      alertText='Kok di seragammu sekarang tertulis PASIEN?';
    hudText(dom.sjAlertText,alertText);
  }

  // =========================================================================
  // RENDERER 3: 0.35s DREAD-BEAT + 3-FRAME LUNGING SUSTER JUMPSCARE
  // =========================================================================
  function updateAndRenderScare(dt) {
    window.BangsalStage?.hide();
    scareTimer += dt;
    var W = VIEW_W, H = VIEW_H;

    if (scareTimer < 0.35) {
      // 0.35s Vacuum Silence Dread-Beat: cold snapped close-up of Suster staring in the dark!
      var sc = sceneCtx;
      sc.fillStyle = '#040506';
      sc.fillRect(0, 0, W, H);
      if (susterFrames.length > 0) {
        var z = 1.0 + (scareTimer / 0.35) * 0.22;
        var dw = 116 * z, dh = 148 * z;
        var attack=scareTimer/.35;
        var side=monster.profile===watchers[1]?-1:monster.profile===watchers[2]?1:0;
        sc.save();
        sc.translate(W*.5+side*55*(1-attack),H*.46+Math.pow(1-attack,2)*43);
        sc.rotate(side*(1-attack)*.63);
        sc.drawImage(susterFrames[attack>.76?2:0],-dw/2,-dh*.46,dw,dh);
        sc.restore();
      }
      if (window.HorrorArtisanal) {
        window.HorrorArtisanal.renderNightPass(sceneCtx, ctx, outImg, {
          mode: 'flashlight',
          beamCx: W * 0.5,
          beamCy: H * 0.46,
          beamRadius: 110,
          beamPower: 0.95,
          ambient: 0.04,
          panic: 0.95,
          chromaShift: 2,
          time: elapsedTime + scareTimer
        });
      } else {
        ctx.drawImage(sceneCanvas, 0, 0);
      }
      return;
    }

    if (!scareLungeTriggered) {
      scareLungeTriggered = true;
      window.HospitalAudio.playDeathScare();
      window.HospitalAudio.playVocalHorror('shriek_scare', 0, 0, -0.25, 1.0);
      window.HospitalAudio.haptic([110, 35, 160, 35, 220], 'lg');
    }

    var lungeProgress = clamp((scareTimer - 0.35) / 0.85, 0, 1);
    if (window.HorrorArtisanal) {
      window.HorrorArtisanal.drawLungingScare(ctx, W, H, 'suster', lungeProgress);
    } else {
      ctx.fillStyle = '#1a0204';
      ctx.fillRect(0, 0, W, H);
    }

    if (scareTimer >= 1.22) {
      finishGameOverScare();
    }
  }

  // Director’s Cut pauses the simulation until the investigation resolves.
  var chapter=window.MalamInvestigation('Lantai bawah • ranjang tambahan','#b7c597',function nursery(r){
    var id=Math.random()<.5?'17':'71',tag=false,notes=false,load=5;
    var support=id==='17'?2:1;
    var lines=['Lampu','Monitor','Pompa'], watts=[1,2,2], live=[true,true,true];
    function art(){
      return '<path d="M0 135L70 31h180l70 104M70 31V0m180 31V0M0 98h320" fill="none"/>'+
        '<path d="M55 91Q96 33 139 64L247 88V104H55zM63 104v26M234 104v26"/>'+
        '<path class="pulse" d="M71 83Q69 62 89 63Q97 52 101 67L125 75M130 85l21-15M171 90l16-14" fill="none"/>'+
        lines.map((line,i)=>'<g transform="translate('+(93+50*i)+' 6)"><rect width="39" height="34"/><path stroke-width="5" stroke="'+(live[i]?'#97bd91':'#562429')+'" d="M7 8h25"/><text x="10" y="27">'+watts[i]+' A</text></g>').join('');
    }
    function desk(){
      r.room('Ruang pemulihan',art(),r.haunted?'Di radio, Pak Idris memohon agar pompa dimatikan. Bayu mencengkeram selang di dadanya.':'“Mas, ibu saya udah di bawah, ya?” Bayu tak bisa melihat siapa yang berdiri di samping ranjangnya.',
        'Listrik cadangan 3 A. Cari identitas dan instruksi pemindahan.',
        [['tag','Cek gelang pasien',()=>{tag=true;visit('Gelang kanan','Gelang baru tertulis BAYU • '+id+'. Di bawahnya ada gelang lama dengan namaku.');}],
         ['file','Masuk ruang arsip',()=>{notes=true;visit('Arsip tindakan','Instruksi dokter untuk pasien '+id+' masih basah. “Jaga '+lines[support].toLowerCase()+'. Terangi tangga. Lepas '+lines[3-support].toLowerCase()+' saat pindah.” Pasien lain harus tetap dipantau.');}],
         ['panel','Panel listrik',()=>panel()]]);
    }
    function visit(where,msg){r.room(where,art(),msg,'Daya lampu 1 A • monitor 2 A • pompa 2 A.',[['desk','Kembali',desk]]);}
    function panel(msg){
      if(!notes||!tag)return visit('Panel terkunci','Kunci panel dijepit di arsip. Cocokkan dulu dengan nomor gelang pasien.');
      var actions=lines.map((name,i)=>['c'+i,(live[i]?'Putus ':'Sambung ')+name+' '+watts[i]+' A',()=>{live[i]=!live[i];load+=live[i]?watts[i]:-watts[i];panel();}]);
      actions.push(['test','Uji cadangan',()=>{
        if(load>3){r.damaged=true;live.fill(false);load=0;panel('Pemutus meletup. Ketiga jalur mati. “Saya masih di sini, Mas.”');}
        else if(!live[0]||!live[support])panel('“Saya nggak bisa turun begini.” Bayu butuh '+lines[support].toLowerCase()+' dan lampu tangga.');
        else r.room('Tangga servis',art(),'Pintu kebakaran dirantai dari luar. Kalau rantai diputus, Suster juga bisa lewat.',
          'Selamatkan Bayu dan tinggalkan jejak panas, atau gunakan daya untuk mengisi tautanmu.',
          [['save','Potong rantai',()=>r.finish(true,'Bayu turun dengan ibunya. Lewat mata Suster kau melihat mereka berdua masuk ke taksi.','chain')],
           ['leave','Alihkan daya',()=>r.finish(false,'Monitor Bayu masih menyala. Garisnya datar sejak kau menaiki lift.')]]);
      }]);
      r.room('Pemindah beban',art(),msg||'Label baru menyuruhku memutus '+lines[support].toLowerCase()+'. Tulisan tangannya sama dengan tulisan di kuku Suster.',
        'Pasien '+id+' • lampu dan '+lines[support].toLowerCase()+' harus hidup • '+load+' / 3 A',actions);
    }
    desk();
  },function(saved,r){
    if(saved){
      monster.linkSenseBoost=r.damaged?4:2.5;
      sightJackHeat=Math.max(sightJackHeat,.38);
      showToast('Bayu lolos. Rantai putus. Suster bisa menciummu lebih jauh.',true,3.5);
    }else{
      player.reverseCharge=true;sightJackHeat=0;
      showToast('Tautan terisi. Satu monitor berhenti berbunyi.',false,3.5);
    }
  });
  function loop(now) {
    if(dispatch.open){
      var passed=Math.min(.05,Math.max(0,(now-lastFrameTime)/1000));
      lastFrameTime=now;
      if(!document.hidden&&mode==='playing')monitorDispatch(passed);
      rafId=requestAnimationFrame(loop);return;
    }
    if(mode==='playing'&&player.triage&&player.triage.pending){
      beginDispatch();rafId=requestAnimationFrame(loop);return;
    }
    if(chapter.active||chapter.cut&&!chapter.done&&(mode==='playing'&&fuses.some(f=>f.fixed)&&!isSightJackHeld)){
      if(!chapter.active){releaseHeldInputs();chapter.enter();}
      rafId = requestAnimationFrame(loop);return;
    }
    if (window.Malam?.frame && !window.Malam.frame(now)) { rafId = requestAnimationFrame(loop); return; }
    if (!lastFrameTime) lastFrameTime = now;
    var dt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    if (mode === 'start') {
      renderStartBackdrop(dt);
    } else if (mode === 'playing') {
      update(dt);
      if (mode === 'playing') {
        monitorWard();
        if (isSightJackHeld) {
          renderSightJack(dt);
        } else {
          renderWorld(dt);
        }
      }
    } else if (mode === 'scare') {
      updateAndRenderScare(dt);
    } else if (mode === 'paused' || mode === 'lore') {
      renderWorld(0);
    }

    rafId = requestAnimationFrame(loop);
  }

  function bindEvents() {
    dom.btnStart.addEventListener('click', startGame);
    dom.btnRetry.addEventListener('click', startGame);
    dom.btnReplay.addEventListener('click', startGame);

    dom.btnHardMode.addEventListener('click', function () {
      hardMode = !hardMode;
      dom.btnHardMode.classList.toggle('active-blood', hardMode);
      dom.btnHardMode.setAttribute('aria-pressed', hardMode ? 'true' : 'false');
      dom.hardModeText.textContent = hardMode ? 'Ekstrem: On' : 'Ekstrem';
    });

    if (dom.btnMicToggle) {
      dom.btnMicToggle.addEventListener('click', function () {
        if (!micSensor) {
          dom.btnMicToggle.classList.add('denied');
          return;
        }
        if (micSensor.isEnabled()) {
          micSensor.disable();
          syncMicUI();
          return;
        }
        dom.micToggleText.textContent = 'Mic...';
        micSensor.enable().then(function (res) {
          if (res && res.ok) {
            dom.btnMicToggle.classList.remove('denied');
            syncMicUI();
          } else {
            dom.btnMicToggle.classList.remove('active');
            dom.btnMicToggle.classList.add('denied');
            dom.micToggleText.textContent = 'Mic: Off';
          }
        });
      });
    }

    if (dom.btnGyroToggle) {
      dom.btnGyroToggle.addEventListener('click', function () {
        if (!gyroSensor) {
          dom.btnGyroToggle.classList.add('denied');
          return;
        }
        if (gyroSensor.isEnabled && gyroSensor.isEnabled()) {
          gyroSensor.disable();
          syncGyroUI();
          return;
        }
        dom.gyroToggleText.textContent = 'Gyro...';
        gyroSensor.enable().then(function (res) {
          if (res && res.ok) {
            dom.btnGyroToggle.classList.remove('denied');
            syncGyroUI();
          } else {
            dom.btnGyroToggle.classList.remove('active');
            dom.btnGyroToggle.classList.add('denied');
            dom.gyroToggleText.textContent = 'Gyro: Off';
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
      if (mode === 'playing') setPausedState(true);
      else if (mode === 'paused') resumeGame();
    });

    dom.btnResume.addEventListener('click', resumeGame);
    dom.btnPauseRestart.addEventListener('click', startGame);
    dom.btnCloseLore.addEventListener('click', closeLoreModal);

    // Contextual Action Button with pointer capture (screen shake never drops fuse hold!)
    dom.btnAction.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (dom.btnAction.disabled) return;
      try { dom.btnAction.setPointerCapture(e.pointerId); } catch (err) {}
      triggerActionPress();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (evt) {
      dom.btnAction.addEventListener(evt, function () {
        if (isActionHeld) releaseActionPress();
      });
    });

    // Sight-Jack HOLD Button with pointer capture (screen shake NEVER drops hold!)
    dom.btnSightjack.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      try { dom.btnSightjack.setPointerCapture(e.pointerId); } catch (err) {}
      setSightJackActive(true);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (evt) {
      dom.btnSightjack.addEventListener(evt, function () {
        setSightJackActive(false, evt!=='pointerup');
      });
    });

    // Floating Virtual Thumb-Stick on Canvas
    canvas.addEventListener('pointerdown', function (e) {
      if (mode !== 'playing') return;
      e.preventDefault();
      if (stick.active) return;
      var rect = canvas.getBoundingClientRect();
      var units=window.BangsalStage?.live?Math.max(VIEW_W/rect.width,VIEW_H/rect.height):0;
      var sx=VIEW_W*.5+(e.clientX-rect.left-rect.width*.5)*(units||VIEW_W/rect.width);
      var sy=VIEW_H*.5+(e.clientY-rect.top-rect.height*.5)*(units||VIEW_H/rect.height);
      stick.active = true;
      stick.pointerId = e.pointerId;
      stick.originX = sx;
      stick.originY = sy;
      stick.dx = 0;
      stick.dy = 0;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    });

    canvas.addEventListener('pointermove', function (e) {
      if (!stick.active || e.pointerId !== stick.pointerId) return;
      e.preventDefault();
      var rect = canvas.getBoundingClientRect();
      var units=window.BangsalStage?.live?Math.max(VIEW_W/rect.width,VIEW_H/rect.height):0;
      var sx=VIEW_W*.5+(e.clientX-rect.left-rect.width*.5)*(units||VIEW_W/rect.width);
      var sy=VIEW_H*.5+(e.clientY-rect.top-rect.height*.5)*(units||VIEW_H/rect.height);
      var vx = sx - stick.originX;
      var vy = sy - stick.originY;
      var maxR = 28;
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
    canvas.addEventListener('lostpointercapture', endStick);

    // Desktop Keyboard Support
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
          document.title = 'dia menunggu di bangsal 13...';
          releaseHeldInputs();
          window.HospitalAudio.setSightJack(false, 0, 0);
          window.HospitalAudio.setPaused(true);
        }
      } else {
        document.title = 'SIGHT-JACK: BANGSAL 13';
        if (mode === 'playing') {
          window.HospitalAudio.setPaused(false);
          lastFrameTime = performance.now();
          window.HospitalAudio.playTabReturnWhisper();
          showToast('kamu sempat mengalihkan pandangan. suara seretannya terasa lebih dekat.', true, 4.2);
        }
      }
    });
  }

  function cacheDom() {
    dom.stageWrap = document.getElementById('stage-wrap');
    dom.chart = document.getElementById('night-chart');
    dom.strip = document.getElementById('sj-strip');
    dom.vital = document.getElementById('sj-vital');
    dom.meter = document.getElementById('sj-meter');
    dom.print = document.getElementById('sj-record');
    dom.printFrame = document.getElementById('sj-print');
    dom.printPlace = document.getElementById('sj-record-place');
    dom.printClock = document.getElementById('sj-record-clock');
    dom.recAction = document.getElementById('sj-rec-action');
    dom.hudTop = document.getElementById('hud-top');
    dom.hudRoom = document.getElementById('hud-room');
    dom.hudHardBadge = document.getElementById('hud-hard-badge');
    dom.hudFuses = document.getElementById('hud-fuses');
    dom.hudFusesTxt = document.getElementById('hud-fuses-txt');
    dom.hudLore = document.getElementById('hud-lore');
    dom.hudLoreTxt = document.getElementById('hud-lore-txt');
    dom.hudMicIndicator = document.getElementById('hud-mic-indicator');
    dom.hudMicDot = dom.hudMicIndicator ? dom.hudMicIndicator.querySelector('.mic-live-dot') : null;
    dom.hudClock = document.getElementById('hud-clock');
    dom.btnMute = document.getElementById('btn-mute');
    dom.icoSoundOn = document.getElementById('ico-sound-on');
    dom.icoSoundOff = document.getElementById('ico-sound-off');
    dom.btnHelp = document.getElementById('btn-help');
    dom.btnHelp.innerHTML='<span>Denah</span>';
    dom.btnHelp.setAttribute('aria-label','Denah, catatan dan jeda');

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
    dom.sjLinkFill = document.getElementById('sj-link-fill');
    dom.sjHeatBar = document.getElementById('sj-heat-bar');
    dom.sjBtnSub = document.getElementById('sj-btn-sub');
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
    dom.btnGyroToggle = document.getElementById('btn-gyro-toggle');
    dom.gyroToggleText = document.getElementById('gyro-toggle-text');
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
    dom.deathTip = document.getElementById('death-tip');
    dom.deathStats = document.getElementById('death-stats');
    dom.btnRetry = document.getElementById('btn-retry');

    dom.screenVictory = document.getElementById('screen-victory');
    dom.victoryKicker = document.getElementById('victory-kicker');
    dom.victoryTitle = document.getElementById('victory-title');
    dom.victoryDesc = document.getElementById('victory-desc');
    dom.victoryNoteHead = document.getElementById('victory-note-head');
    dom.victoryNoteBody = document.getElementById('victory-note-body');
    dom.victoryEndingsBar = document.getElementById('victory-endings-bar');
    dom.victoryStats = document.getElementById('victory-stats');
    dom.btnReplay = document.getElementById('btn-replay');

    canvas = document.getElementById('game-canvas');
    canvas.width = VIEW_W;
    canvas.height = VIEW_H;
    ctx = canvas.getContext('2d');

    sceneCanvas = document.createElement('canvas');
    sceneCanvas.width = VIEW_W;
    sceneCanvas.height = VIEW_H;
    sceneCtx = sceneCanvas.getContext('2d', { willReadFrequently: true });

    lightCanvas = document.createElement('canvas');
    lightCanvas.width = VIEW_W;
    lightCanvas.height = VIEW_H;
    sceneLightCtx = lightCanvas.getContext('2d');

    outImg = ctx.createImageData(VIEW_W, VIEW_H);
    window.HorrorArtisanal?.fitCamera?.(sceneCtx,ctx,outImg);
  }

  function init() {
    cacheDom();
    bakeArtisanalAssets();
    loadSave();
    syncMuteUI();
    updateClocks();
    setInterval(updateClocks, 10000);
    updateStartScreenMeta();
    bindEvents();

    // WarungIndieSDK parent iframe mute/pause command hooks
    if (window.WarungIndieSDK && typeof window.WarungIndieSDK.onParentCommand === 'function') {
      window.WarungIndieSDK.onParentCommand('mute', function (muted) {
        saveData.muted = !!muted;
        writeSave();
        syncMuteUI();
      });
      var ownsParentPause = false;
      window.WarungIndieSDK.onParentCommand('pause', function (paused) {
        if (paused === ownsParentPause || (paused && mode === 'paused')) return;
        ownsParentPause = paused;
        if (paused && mode === 'playing') setPausedState(true);
        else if (!paused && mode === 'paused') resumeGame();
        else if (window.HospitalAudio) window.HospitalAudio.setPaused(paused);
      });
    }

    // Clean inspection helper for automated QA verification
    window.__G08_QA = {
      getState: function () {
        return {
          mode: mode,
          player: { x: player.x, y: player.y, angle: player.angle, hiding: player.hiding },
          monster: { x: monster.x, y: monster.y, angle: monster.angle, state: monster.state },
          sightJack: isSightJackHeld,
          sightJackHeat: sightJackHeat,
          fuses: runFusesDone,
          elevatorUnlocked: elevatorUnlocked
        };
      },
      stageSusterEncounter: function () {
        if (mode !== 'playing') return;
        // Position player & Suster in open southern corridor facing each other in beam
        player.hiding = false;
        player.x = 5.5 * TILE;
        player.y = 15.5 * TILE;
        player.angle = 0;
        monster.x = 9.6 * TILE;
        monster.y = 15.5 * TILE;
        monster.angle = Math.PI;
        monster.state = 'INVESTIGATE';
        monster.waitTimer = 3.5;
        monster.path = [];
        camera.x = clamp(player.x - VIEW_W / 2, 0, WORLD_W - VIEW_W);
        camera.y = clamp(player.y - VIEW_H / 2, -32, WORLD_H - VIEW_H + 48);
      },
      triggerScarePreview: function () {
        triggerGameOver('kedua tangannya mencengkeram pergelangan kakimu dan menyeretmu mundur ke kamar mayat.');
      },
      triggerVictoryPreview: function () {
        runFusesDone = 3;
        elevatorUnlocked = true;
        updateHudCounts();
        triggerVictory();
      }
    };

    rafId = requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
