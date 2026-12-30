/* ============================================================================
   GEMA: BUNKER BELANDA 1942 — Artisanal PSX Echolocation Horror Engine
   - 240x360 pixelated low-res canvas + HorrorArtisanal Bayer 4x4 Night Pass
   - Pre-baked damp colonial bunker concrete revealed ONLY along sonar wavefronts
   - 2-frame 6 FPS uncanny corpse/shadow echo snapshots + 0.35s dread-beat lunge
   - 4 tattered 1942 expedition notes + 4 endings + gema_bunker_v1 persistence
   ============================================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'gema_bunker_v1';
  var WORLD_W = 960;
  var WORLD_H = 960;
  var CANVAS_W = 220;
  var CANVAS_H = 440;
  var WORLD_SCALE = 2 / 3; // 960 -> 640px baked bunker map
  var BAKE_W = Math.round(WORLD_W * WORLD_SCALE);
  var BAKE_H = Math.round(WORLD_H * WORLD_SCALE);
  var MAX_POINTS = 1100;

  // ================= PERSISTENCE (COMPATIBLE WITH ANTHOLOGY HUB) =================
  function loadStats() {
    var def = { wins: 0, hardWins: 0, deaths: 0, bestKeys: 0, muted: false, endings: [] };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      return {
        wins: Number(parsed.wins) || 0,
        hardWins: Number(parsed.hardWins) || 0,
        deaths: Number(parsed.deaths) || 0,
        bestKeys: Number(parsed.bestKeys) || 0,
        muted: !!parsed.muted,
        endings: Array.isArray(parsed.endings) ? parsed.endings : []
      };
    } catch (e) {
      return def;
    }
  }

  function saveStats(s) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) {}
  }

  var stats = loadStats();

  // ================= DOM REFS =================
  var screenStart = document.getElementById('screen-start');
  var screenGameOver = document.getElementById('screen-gameover');
  var screenVictory = document.getElementById('screen-victory');

  var canvas = document.getElementById('bunker-canvas');
  var mainCtx = canvas.getContext('2d', { alpha: false });
  mainCtx.imageSmoothingEnabled = false;

  // Offscreen scene buffer + ImageData for HorrorArtisanal.renderNightPass
  var sceneCanvas = document.createElement('canvas');
  sceneCanvas.width = CANVAS_W;
  sceneCanvas.height = CANVAS_H;
  var sceneCtx = sceneCanvas.getContext('2d', { willReadFrequently: true });
  sceneCtx.imageSmoothingEnabled = false;
  var outImg = mainCtx.createImageData(CANVAS_W, CANVAS_H);
  window.HorrorArtisanal?.fitCamera?.(sceneCtx,mainCtx,outImg);

  function syncCanvasAspect() {
    var shell = document.getElementById('phone-shell');
    if (!shell) return;
    var r = shell.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    var targetH = Math.max(340, Math.min(480, Math.round(CANVAS_W * (r.height / r.width))));
    if (targetH !== CANVAS_H || canvas.width !== sceneCanvas.width || canvas.height !== sceneCanvas.height) {
      CANVAS_H = targetH;
      canvas.width = CANVAS_W;
      canvas.height = CANVAS_H;
      sceneCanvas.width = CANVAS_W;
      sceneCanvas.height = CANVAS_H;
      mainCtx.imageSmoothingEnabled = false;
      sceneCtx.imageSmoothingEnabled = false;
      outImg = mainCtx.createImageData(CANVAS_W, CANVAS_H);
      window.HorrorArtisanal?.fitCamera?.(sceneCtx,mainCtx,outImg);
      if (window.HorrorArtisanal && window.HorrorArtisanal.createDustMotes) {
        dustMotes = window.HorrorArtisanal.createDustMotes(26, CANVAS_W, CANVAS_H);
      }
    }
  }

  // Offscreen 640x640 pre-baked colonial bunker architecture + fading acoustic light mask
  var worldBakeCanvas = document.createElement('canvas');
  worldBakeCanvas.width = BAKE_W;
  worldBakeCanvas.height = BAKE_H;
  var worldBakeCtx = worldBakeCanvas.getContext('2d');

  var echoMaskCanvas = document.createElement('canvas');
  echoMaskCanvas.width = BAKE_W;
  echoMaskCanvas.height = BAKE_H;
  var echoMaskCtx = echoMaskCanvas.getContext('2d');

  var hudTop = document.getElementById('hud-top');
  var controlsDeck = document.getElementById('controls-deck');
  var whisperBox = document.getElementById('whisper-box');
  var whisperText = document.getElementById('whisper-text');

  var btnStart = document.getElementById('btn-start');
  var btnHardMode = document.getElementById('btn-hard-mode');
  var hardModeLabel = document.getElementById('hard-mode-label');
  var btnMicToggle = document.getElementById('btn-mic-toggle');
  var micModeLabel = document.getElementById('mic-mode-label');
  var btnGyroToggle = document.getElementById('btn-gyro-toggle');
  var gyroModeLabel = document.getElementById('gyro-mode-label');

  var btnClap = document.getElementById('btn-clap');
  var btnSonar = document.getElementById('btn-sonar');
  var btnPebble = document.getElementById('btn-pebble');
  var pebbleTitle=btnPebble.querySelector('.tac-main');
  var btnSneak = document.getElementById('btn-sneak');
  var btnHelp = document.getElementById('btn-help');
  var btnMute = document.getElementById('btn-mute');
  var icoSoundOn = document.getElementById('ico-sound-on');
  var icoSoundOff = document.getElementById('ico-sound-off');
  var btnResume = document.getElementById('btn-resume');
  var btnQuit = document.getElementById('btn-quit');
  var btnRetry = document.getElementById('btn-retry');
  var btnReplay = document.getElementById('btn-replay');

  var modalPause = document.getElementById('modal-pause');
  var arsipCountEl = document.getElementById('arsip-count');
  var arsipListEl = document.getElementById('arsip-list');
  var hudNotesPip = document.getElementById('hud-notes-pip');

  var metaClockMsg = document.getElementById('meta-clock-msg');
  var metaRecordMsg = document.getElementById('meta-record-msg');
  var metaReturnOverlay = document.getElementById('meta-return-overlay');
  var metaReturnText = document.getElementById('meta-return-text');

  var hudKeys = document.getElementById('hud-keys');
  var hudKeysBox = document.getElementById('hud-keys-box');
  var hudSector = document.getElementById('hud-sector');
  var hudBearing = document.getElementById('hud-bearing');
  var hudMicIndicator = document.getElementById('hud-mic-indicator');
  var hudBpm = document.getElementById('hud-bpm');
  var hudBpmBox = document.getElementById('hud-bpm-box');
  var heartDot = document.getElementById('heart-dot');

  var stealthBanner = document.getElementById('stealth-banner');
  var stealthText = document.getElementById('stealth-text');
  var breathFill = document.getElementById('breath-fill');
  var breathBtnBar = document.getElementById('breath-btn-bar');

  var clapSubEl = document.getElementById('clap-sub');
  var clapCdBar = document.getElementById('clap-cd-bar');
  var sonarCdText = document.getElementById('sonar-cd-text');
  var sonarCdBar = document.getElementById('sonar-cd-bar');
  var pebbleCountEl = document.getElementById('pebble-count');
  var pebbleCdBar = document.getElementById('pebble-cd-bar');
  var sneakSubEl = document.getElementById('sneak-sub');

  var radarTop = document.getElementById('radar-top');
  var radarBottom = document.getElementById('radar-bottom');
  var radarLeft = document.getElementById('radar-left');
  var radarRight = document.getElementById('radar-right');

  var goKeysStat = document.getElementById('go-keys-stat');
  var goCause = document.getElementById('go-cause');
  var goTip = document.getElementById('go-tip');
  var goStats = document.getElementById('go-stats');

  var vicTime = document.getElementById('vic-time');
  var vicTitle = document.getElementById('vic-title');
  var vicSubtitle = document.getElementById('vic-subtitle');
  var vicDesc = document.getElementById('vic-desc');
  var vicEndingsBar = document.getElementById('vic-endings-bar');
  var vicStats = document.getElementById('vic-stats');

  // ================= BUNKER ARCHITECTURE (960 x 960 MULTI-LOOP) =================
  var WALLS = [
    // Outer reinforced concrete perimeter
    { x: 0, y: 0, w: 960, h: 28, kind: 'concrete' },
    { x: 0, y: 932, w: 960, h: 28, kind: 'concrete' },
    { x: 0, y: 0, w: 28, h: 960, kind: 'concrete' },
    { x: 932, y: 0, w: 28, h: 960, kind: 'concrete' },

    // Horizontal divider y=300 (doorways: 95..195, 440..550, 755..855)
    { x: 28, y: 300, w: 67, h: 22, kind: 'concrete' },
    { x: 195, y: 300, w: 245, h: 22, kind: 'concrete' },
    { x: 550, y: 300, w: 205, h: 22, kind: 'concrete' },
    { x: 855, y: 300, w: 77, h: 22, kind: 'concrete' },

    // Horizontal divider y=616 (doorways: 140..240, 440..550, 755..855)
    { x: 28, y: 616, w: 112, h: 22, kind: 'concrete' },
    { x: 240, y: 616, w: 200, h: 22, kind: 'concrete' },
    { x: 550, y: 616, w: 205, h: 22, kind: 'concrete' },
    { x: 855, y: 616, w: 77, h: 22, kind: 'concrete' },

    // Vertical divider West x=320 (doorways: 115..220, 420..525, 745..850)
    { x: 320, y: 28, w: 22, h: 87, kind: 'concrete' },
    { x: 320, y: 220, w: 22, h: 200, kind: 'concrete' },
    { x: 320, y: 525, w: 22, h: 220, kind: 'concrete' },
    { x: 320, y: 850, w: 22, h: 82, kind: 'concrete' },

    // Vertical divider East x=640
    { x: 640, y: 28, w: 22, h: 87, kind: 'concrete' },
    { x: 640, y: 220, w: 22, h: 200, kind: 'concrete' },
    { x: 640, y: 525, w: 22, h: 113, kind: 'concrete' },

    // Interior colonial pillars, iron cells, crates & generator
    { x: 205, y: 745, w: 38, h: 38, kind: 'concrete' },
    { x: 105, y: 420, w: 50, h: 34, kind: 'iron' },
    { x: 205, y: 492, w: 40, h: 40, kind: 'concrete' },
    { x: 158, y: 120, w: 24, h: 98, kind: 'iron' },
    { x: 425, y: 410, w: 36, h: 36, kind: 'concrete' },
    { x: 528, y: 502, w: 36, h: 36, kind: 'concrete' },
    { x: 472, y: 142, w: 42, h: 42, kind: 'concrete' },
    { x: 745, y: 432, w: 78, h: 56, kind: 'iron' },
    { x: 492, y: 745, w: 24, h: 105, kind: 'concrete' },
    { x: 695, y: 740, w: 112, h: 24, kind: 'iron' }
  ];

  var SECTORS = [
    { name: 'VENTILASI', x1: 0, y1: 625, x2: 330, y2: 960 },
    { name: 'GUDANG AMUNISI', x1: 0, y1: 310, x2: 330, y2: 625 },
    { name: 'SEL TAHANAN', x1: 0, y1: 0, x2: 330, y2: 310 },
    { name: 'LORONG UTARA', x1: 330, y1: 0, x2: 650, y2: 310 },
    { name: 'INTEROGASI', x1: 330, y1: 310, x2: 650, y2: 625 },
    { name: 'BARAK TENTARA', x1: 330, y1: 625, x2: 960, y2: 960 },
    { name: 'RUANG GENSET', x1: 650, y1: 310, x2: 960, y2: 625 },
    { name: 'GERBANG BAJA', x1: 650, y1: 0, x2: 960, y2: 310 }
  ];

  // Patrol destinations and preferred neighbouring rooms.
  var NAV_NODES = [
    { x: 145, y: 800, adj: [1, 2] },
    { x: 190, y: 626, adj: [0, 3] },
    { x: 331, y: 798, adj: [0, 11] },
    { x: 175, y: 472, adj: [1, 4, 5] },
    { x: 145, y: 311, adj: [3, 6] },
    { x: 331, y: 472, adj: [3, 8] },
    { x: 245, y: 168, adj: [4, 7] },
    { x: 331, y: 168, adj: [6, 9] },
    { x: 495, y: 468, adj: [5, 10, 12, 13] },
    { x: 495, y: 235, adj: [7, 10, 14] },
    { x: 495, y: 311, adj: [8, 9] },
    { x: 430, y: 798, adj: [2, 12, 20] },
    { x: 495, y: 626, adj: [8, 11, 22] },
    { x: 651, y: 472, adj: [8, 16] },
    { x: 651, y: 168, adj: [9, 18] },
    { x: 862, y: 835, adj: [20, 17] },
    { x: 805, y: 552, adj: [13, 17, 21] },
    { x: 805, y: 626, adj: [22, 15, 16] },
    { x: 805, y: 175, adj: [14, 19] },
    { x: 805, y: 311, adj: [18, 21] },
    { x: 495, y: 892, adj: [11, 15] },
    { x: 872, y: 460, adj: [16, 19] },
    { x: 635, y: 682, adj: [12, 17] }
  ];

  var KEY_CANDIDATES = [
    { x: 88, y: 535, sector: 'gudang amunisi' },
    { x: 90, y: 112, sector: 'sel tahanan barat' },
    { x: 495, y: 382, sector: 'ruang interogasi' },
    { x: 565, y: 858, sector: 'barak tentara' },
    { x: 870, y: 462, sector: 'ruang genset' },
    { x: 862, y: 855, sector: 'barak timur' }
  ];

  // 4 Tattered 1942 / Expedition Notes scattered across bunker chambers
  var LORE_NOTES = [
    {
      id: 'n1',
      x: 110, y: 710,
      title: 'catatan 14 maret 1942',
      text: 'pintu sektor empat dikunci dari luar. jangan tiup peluit di lorong bawah. sesuatu di dalam sini buta, tapi ia hafal suara napas orang takut.'
    },
    {
      id: 'n2',
      x: 245, y: 410,
      title: 'sobekan saku kopral',
      text: 'tinggal tiga kunci baja untuk gerbang timur laut. kalau sentermu mati, tepuk pelan saja. teriak cuma mengundang langkah basah itu berlari.'
    },
    {
      id: 'n3',
      x: 410, y: 545,
      title: 'coretan ruang interogasi',
      text: 'dia tidak punya mata. tapi tiap air menetes, kepalanya langsung menoleh. kalau dia lewat di sebelahmu, tahan napas sampai dadamu perih.'
    },
    {
      id: 'n4',
      x: 720, y: 840,
      title: 'catatan ekspedisi 2019',
      text: 'aku cuma mau rekam konten malam di goa belanda. senterku mati di ventilasi. tiap aku berhenti jalan, ada suara sepatu basah ikut mundur di belakang.'
    }
  ];

  var GRAVEL_SPOTS = [
    { x: 85, y: 760 },
    { x: 265, y: 245 },
    { x: 585, y: 555 },
    { x: 878, y: 692 },
    { x: 705, y: 245 }
  ];

  var WATER_DRIPS_INIT = [1.4, 2.8, 4.1, 2.2, 4.9];
  var WATER_DRIPS = [
    { x: 255, y: 390, r: 28, timer: 1.4 },
    { x: 495, y: 260, r: 30, timer: 2.8 },
    { x: 575, y: 705, r: 28, timer: 4.1 },
    { x: 715, y: 555, r: 28, timer: 2.2 },
    { x: 865, y: 235, r: 26, timer: 4.9 }
  ];

  var EXIT_GATE = { x: 798, y: 46, r: 32 };

  var ENDING_DEFS = [
    { id: 'lolos_gelap', label: 'I • PINTU BAJA' },
    { id: 'arsip_1942', label: 'II • SAKSI 1942' },
    { id: 'sunyi_ekstrem', label: 'III • TANPA JEJAK' },
    { id:'sumur', label:'IV • SUMUR TUA' }
  ];

  // ================= PRE-BAKE ARTISANAL BUNKER & UNCANNY PORTRAITS =================
  var corpseSprites = [null, null];
  var shadowSprites = [null, null];
  var dustMotes = [];
  var mistWisps = [];

  function featherPortrait(src) {
    if (!src) return null;
    var c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    var g = c.getContext('2d');
    g.drawImage(src, 0, 0);
    // Softly dissolve bottom shroud & side borders so portrait never shows a hard rectangle edge
    g.globalCompositeOperation = 'destination-in';
    var rg = g.createRadialGradient(
      c.width * 0.5, c.height * 0.44, c.width * 0.14,
      c.width * 0.5, c.height * 0.48, c.width * 0.52
    );
    rg.addColorStop(0, 'rgba(255,255,255,1)');
    rg.addColorStop(0.68, 'rgba(255,255,255,0.92)');
    rg.addColorStop(0.88, 'rgba(255,255,255,0.35)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, c.width, c.height);

    var vg = g.createLinearGradient(0, c.height * 0.62, 0, c.height);
    vg.addColorStop(0, 'rgba(255,255,255,1)');
    vg.addColorStop(0.65, 'rgba(255,255,255,0.45)');
    vg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = vg;
    g.fillRect(0, 0, c.width, c.height);
    return c;
  }

  function initArtisanalAssets() {
    var HA = window.HorrorArtisanal;

    // 1. Pre-bake 2-frame uncanny corpse & shadow portraits (6 FPS stutter in echoes, softly feathered!)
    if (HA && HA.bakePortrait) {
      corpseSprites[0] = featherPortrait(HA.bakePortrait('corpse', 0, { w: 72, h: 92 }));
      corpseSprites[1] = featherPortrait(HA.bakePortrait('corpse', 1, { w: 72, h: 92 }));
      shadowSprites[0] = featherPortrait(HA.bakePortrait('shadow', 0, { w: 72, h: 92 }));
      shadowSprites[1] = featherPortrait(HA.bakePortrait('shadow', 1, { w: 72, h: 92 }));
      dustMotes = HA.createDustMotes(26, CANVAS_W, CANVAS_H);
    }

    // Floating cave mist wisps
    mistWisps = [];
    for (var i = 0; i < 8; i++) {
      mistWisps.push({
        x: Math.random() * CANVAS_W,
        y: Math.random() * CANVAS_H,
        r: 26 + Math.random() * 34,
        vx: (Math.random() - 0.5) * 7,
        vy: 2 + Math.random() * 4
      });
    }

    // 2. Pre-bake damp 1942 colonial bunker world (640x640 crisp PSX texels)
    bakeColonialBunker();
  }

  function bakeColonialBunker() {
    var HA = window.HorrorArtisanal;
    var ctx = worldBakeCtx;

    // Concrete floor slabs tiled from HorrorArtisanal.bakeSurface('bunker_concrete')
    var concreteTile = HA ? HA.bakeSurface(128, 128, 'bunker_concrete', 42) : null;
    var steelTile = HA ? HA.bakeSurface(96, 96, 'morgue_steel', 19) : null;

    ctx.fillStyle = '#3a4242';
    ctx.fillRect(0, 0, BAKE_W, BAKE_H);

    if (concreteTile) {
      for (var ty = 0; ty < BAKE_H; ty += 128) {
        for (var tx = 0; tx < BAKE_W; tx += 128) {
          ctx.drawImage(concreteTile, tx, ty);
        }
      }
    }

    // Darken floor slightly so concrete walls pop with strong chiaroscuro depth
    ctx.fillStyle = 'rgba(10, 14, 16, 0.36)';
    ctx.fillRect(0, 0, BAKE_W, BAKE_H);

    // Colonial poured concrete expansion joint grid
    ctx.strokeStyle = 'rgba(14, 19, 20, 0.55)';
    ctx.lineWidth = 1;
    for (var gx = 0; gx < BAKE_W; gx += 32) {
      ctx.beginPath(); ctx.moveTo(gx + 0.5, 0); ctx.lineTo(gx + 0.5, BAKE_H); ctx.stroke();
    }
    for (var gy = 0; gy < BAKE_H; gy += 32) {
      ctx.beginPath(); ctx.moveTo(0, gy + 0.5); ctx.lineTo(BAKE_W, gy + 0.5); ctx.stroke();
    }

    // Environmental storytelling: dried rust/blood drag marks near Sel Tahanan Barat
    ctx.strokeStyle = 'rgba(68, 20, 22, 0.58)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(118 * WORLD_SCALE, 148 * WORLD_SCALE);
    ctx.quadraticCurveTo(190 * WORLD_SCALE, 185 * WORLD_SCALE, 250 * WORLD_SCALE, 170 * WORLD_SCALE);
    ctx.stroke();

    // Surface chipping, tire ruts and dried silt, all baked under the echo mask.
    var rustSeed = 1942;
    function weather() { rustSeed = (rustSeed * 48271) % 2147483647; return rustSeed / 2147483647; }
    for (var stain = 0; stain < 175; stain++) {
      var x0 = weather()*BAKE_W, y0 = weather()*BAKE_H;
      ctx.strokeStyle = 'rgba(9,14,16,.57)';
      ctx.lineWidth = .8;
      ctx.beginPath(); ctx.moveTo(x0, y0);
      for (var fracture = 0; fracture < 10; fracture++) {
        x0 += (weather() - .6)*9; y0 += weather()*4;
        ctx.lineTo(x0, y0);
        ctx.fillStyle = weather() > .25 ? '#16242a' : '#7b8585';
        ctx.fillRect(x0+weather()*7, y0, weather()*2, 1);
      }
      ctx.stroke();
    }
    ctx.save();
    ctx.scale(WORLD_SCALE, WORLD_SCALE);
    // Bundles of abandoned signal wire sag along the perimeter of the pumping galleries.
    for (var run = 0; run < 3; run++) {
      var cableX = 44 + run*7;
      ctx.lineWidth = run ? 3 : 6;
      ctx.strokeStyle = run === 2 ? '#744631' : '#10171a';
      ctx.beginPath(); ctx.moveTo(cableX,32); ctx.lineTo(cableX,740);
      ctx.bezierCurveTo(cableX,792,115,768,115,802+run*4);
      ctx.bezierCurveTo(115,833,72,806,77,853); ctx.lineTo(77+run,928); ctx.stroke();
      ctx.strokeStyle = 'rgba(188,189,154,.45)'; ctx.lineWidth = 1; ctx.stroke();
    }
    // A lost pair of boots leaves a one-way trail into each drain.
    [[140,810],[492,465],[780,540]].forEach(function(site){
      ctx.save(); ctx.translate(site[0],site[1]);
      for(var step=0;step<8;step++){
        ctx.save();
        ctx.translate(21 + step*14, -13 - step*8 + (step%2 ? 6 : -6));
        ctx.rotate(1.04 + weather()*.32);
        ctx.fillStyle = 'rgba(43,15,9,.72)';
        ctx.beginPath(); ctx.ellipse(0,-3,4.4,6,0,0,Math.PI*2); ctx.fill();
        ctx.fillRect(-3,5,6,4);
        ctx.fillStyle = 'rgba(131,90,58,.63)';
        ctx.fillRect(-4,-4,8,1); ctx.fillRect(-3,0,6,1);
        ctx.restore();
      }
      for(var spill=0;spill<310;spill++){
        var mx=weather()*60-30, my=weather()*62-31;
        if(Math.hypot(mx,my)>29)continue;
        ctx.fillStyle=weather()>.17?'rgba(22,14,10,.64)':'rgba(157,101,51,.68)';
        ctx.fillRect(mx,my,weather()*4+1,weather()*3+1);
      }
      ctx.restore();
    });
    ctx.restore();

    // Rusty drainage grates in Ruang Interogasi & Ventilasi
    var grates = [
      { x: 140, y: 810 }, { x: 492, y: 465 }, { x: 780, y: 540 }
    ];
    for (var gi = 0; gi < grates.length; gi++) {
      var grx = Math.round(grates[gi].x * WORLD_SCALE) - 10;
      var gry = Math.round(grates[gi].y * WORLD_SCALE) - 10;
      // The floor falls toward the pits. Water catches one side of each
      // poured rib only when the sonar actually reaches it.
      ctx.save();ctx.translate(grx+10,gry+10);
      const pool=ctx.createRadialGradient(0,0,10,0,0,44);
      pool.addColorStop(0,'#011117df');pool.addColorStop(.74,'#13323972');pool.addColorStop(1,'#28414b00');
      ctx.fillStyle=pool;ctx.fillRect(-45,-45,90,90);
      for(let k=0;k<4;k++){
        ctx.rotate(Math.PI/2);
        ctx.fillStyle='#181f1f';ctx.fillRect(-18,-18,36,3);
        ctx.fillStyle='#738381';ctx.fillRect(-17,-17,33,.8);
        for(let n=0;n<4;n++){
          ctx.strokeStyle='#171f20';ctx.lineWidth=2;
          ctx.beginPath();ctx.moveTo(-12+n*8,-18);ctx.lineTo(-20+n*13,-33);ctx.stroke();
          ctx.strokeStyle='#8c977d88';ctx.lineWidth=.6;ctx.stroke();
        }
      }
      ctx.restore();
      ctx.fillStyle = '#151616'; ctx.fillRect(grx-4,gry-4,28,28);
      ctx.fillStyle = '#906340'; ctx.fillRect(grx-3,gry-3,26,26);
      ctx.fillStyle = '#353532'; ctx.fillRect(grx-2,gry-2,24,24);
      ctx.fillStyle = '#030809';
      ctx.fillRect(grx, gry, 20, 20);
      // A white hand is wedged beneath the steel bars.
      ctx.fillStyle = '#8a9283';
      for(var finger=0;finger<4;finger++) ctx.fillRect(grx+3+finger*4, gry+5+(finger-1)*(finger-1), 2, 9);
      ctx.fillStyle = '#636958'; ctx.fillRect(grx+4,gry+12,12,5);
      ctx.fillStyle = '#b6a27d';
      for(var bolt=0;bolt<4;bolt++) ctx.fillRect(grx-2+(bolt%2)*22,gry-2+(bolt>>1)*22,1.5,1.5);
      ctx.strokeStyle = '#5d6766';
      ctx.lineWidth = 1;
      ctx.strokeRect(grx, gry, 20, 20);
      for (var bar = 4; bar < 20; bar += 4) {
        ctx.beginPath(); ctx.moveTo(grx + bar, gry); ctx.lineTo(grx + bar, gry + 20); ctx.stroke();
      }
    }

    // Flooded underground water puddles around drip points
    for (var di = 0; di < WATER_DRIPS.length; di++) {
      var dr = WATER_DRIPS[di];
      var px = dr.x * WORLD_SCALE;
      var py = dr.y * WORLD_SCALE;
      var pr = dr.r * WORLD_SCALE;
      var pg = ctx.createRadialGradient(px, py, 2, px, py, pr);
      pg.addColorStop(0, 'rgba(32, 74, 88, 0.85)');
      pg.addColorStop(0.7, 'rgba(18, 42, 52, 0.65)');
      pg.addColorStop(1, 'rgba(12, 22, 26, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(126, 188, 202, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(px, py, pr * 0.55, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rusting field telephone ripped out of the signal box, cable still attached.
    ctx.save();ctx.translate(54,493);ctx.rotate(.17);
    ctx.fillStyle='#151513';ctx.fillRect(-13,-9,28,22);
    ctx.fillStyle='#727162';ctx.fillRect(-14,-12,27,21);
    ctx.fillStyle='#343b35';ctx.fillRect(-12,-11,24,18);
    ctx.strokeStyle='#b8a57d';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.arc(0,0,5.5,0,6.29);ctx.stroke();
    for(var dial=0;dial<9;dial++) {
      ctx.fillStyle='#c7b794';ctx.fillRect(Math.cos(dial*.69)*4,Math.sin(dial*.69)*4,1,1);
    }
    ctx.strokeStyle='#0d1110';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(-8,-7);ctx.lineTo(9,-7);ctx.stroke();
    ctx.fillStyle='#111512';ctx.fillRect(-11,-10,6,6);ctx.fillRect(6,-10,6,6);
    ctx.restore();

    // Faded 1942 Dutch colonial stencils painted on bunker concrete floors!
    ctx.save();
    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.fillStyle = 'rgba(195, 204, 194, 0.42)';
    ctx.fillText('1942 // SEKTOR IV', Math.round(62 * WORLD_SCALE), Math.round(872 * WORLD_SCALE));
    ctx.fillText('VERBODEN', Math.round(62 * WORLD_SCALE), Math.round(256 * WORLD_SCALE));
    ctx.fillText('INTEROGASI IV', Math.round(418 * WORLD_SCALE), Math.round(472 * WORLD_SCALE));
    ctx.fillText('GENSET 1942', Math.round(728 * WORLD_SCALE), Math.round(522 * WORLD_SCALE));
    ctx.fillStyle = 'rgba(156, 212, 184, 0.55)';
    ctx.fillText('NOODUITGANG', Math.round(722 * WORLD_SCALE), Math.round(108 * WORLD_SCALE));
    ctx.restore();

    // Heavy Dutch Steel Exit Blast Gate at NE (EXIT_GATE)
    var ex = Math.round(EXIT_GATE.x * WORLD_SCALE);
    var ey = Math.round(EXIT_GATE.y * WORLD_SCALE);
    ctx.fillStyle = '#2d453d';
    ctx.fillRect(ex - 26, ey - 16, 52, 16);
    ctx.strokeStyle = '#92d6ba';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ex - 26, ey - 16, 52, 16);
    // Rivets
    ctx.fillStyle = '#c4e4d6';
    for (var rv = -20; rv <= 20; rv += 10) {
      ctx.fillRect(ex + rv - 1, ey - 13, 2, 2);
      ctx.fillRect(ex + rv - 1, ey - 4, 2, 2);
    }

    // Walls & Rusted Iron Machinery with cast drop shadows & bright top bevels!
    for (var wIdx = 0; wIdx < WALLS.length; wIdx++) {
      var w = WALLS[wIdx];
      var wx = Math.round(w.x * WORLD_SCALE);
      var wy = Math.round(w.y * WORLD_SCALE);
      var ww = Math.max(4, Math.round(w.w * WORLD_SCALE));
      var wh = Math.max(4, Math.round(w.h * WORLD_SCALE));

      // Ambient contact shadow along wall foot
      ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
      ctx.fillRect(wx + 3, wy + 3, ww + 2, wh + 2);

      // Textured wall body
      ctx.save();
      ctx.beginPath();
      ctx.rect(wx, wy, ww, wh);
      ctx.clip();
      if (w.kind === 'iron' && steelTile) {
        ctx.drawImage(steelTile, wx, wy, Math.max(ww, 96), Math.max(wh, 96));
        ctx.fillStyle = 'rgba(116, 54, 28, 0.34)'; // Colonial iron rust wash
        ctx.fillRect(wx, wy, ww, wh);
      } else if (concreteTile) {
        ctx.fillStyle = ctx.createPattern(concreteTile, 'repeat');
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(148, 166, 168, 0.24)'; // Brighter acoustic wall top
        ctx.fillRect(wx, wy, ww, wh);
      } else {
        ctx.fillStyle = w.kind === 'iron' ? '#6d5c54' : '#7b8a8c';
        ctx.fillRect(wx, wy, ww, wh);
      }
      ctx.restore();

      // Sharp specular concrete/iron contour rim so echoes read effortlessly
      ctx.strokeStyle = w.kind === 'iron' ? 'rgba(210, 152, 114, 0.82)' : 'rgba(196, 232, 238, 0.78)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(wx + 0.5, wy + 0.5, ww - 1, wh - 1);

      // Inner dark recess
      if (ww > 8 && wh > 8) {
        ctx.strokeStyle = 'rgba(14, 20, 22, 0.55)';
        ctx.strokeRect(wx + 2.5, wy + 2.5, ww - 5, wh - 5);
      }
    }
  }

  // ================= STATE =================
  var gameState = 'start'; // start | playing | paused | capture | gameover | victory
  var hardMode = false;
  var elapsedSec = 0;
  var titleTime = 0;
  var titlePingTimer = 0;
  var lastFrameTime = 0;
  var whisperTimer = 0;
  var metaReturnTimer = 0;
  var currentTension = 0;
  var falseCueTimer = 17;
  var ironGroanTimer = 26;
  var micBusy = false;
  var micSpikeFlash = 0;
  var loudEchoCount = 0;
  var notesFoundCount = 0;

  var darkAdapt = (window.HorrorFX && typeof window.HorrorFX.createDarkAdaptation === 'function')
    ? window.HorrorFX.createDarkAdaptation()
    : null;
  var micSensor = (window.HorrorMic && typeof window.HorrorMic.create === 'function')
    ? window.HorrorMic.create()
    : null;
  var gyroSensor = (window.HorrorGyro && typeof window.HorrorGyro.create === 'function')
    ? window.HorrorGyro.create({ maxDeg: 32, smooth: 0.2 })
    : null;
  var gyroBusy = false;

  var player = {
    x: 122, y: 835, r: 12,
    angle: -Math.PI * 0.42,
    vx: 0, vy: 0,
    moving: false,
    sneaking: false,
    breath: 1.0,
    gaspedCooldown: 0,
    keys: 0,
    pebbles: 3,
    maxPebbles: 3,
    pebbleRecharge: 0,
    clapCd: 0,
    sonarCd: 0,
    pebbleCd: 0,
    stepTimer: 0,
    lastNoiseReason: 'suara langkahmu menariknya di gelap.',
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
    stepRippleTimer: 0.45,
    alertCooldown: 0,
    vocalCooldown: 2.5,
    echoAlertFlash: 0,
    patrolNode: 18
  };

  var keysList = [];
  var notesList = [];
  var gravelList = [];
  var pebblesFlying = [];
  var waves = [];
  var echoApparitions = []; // { x, y, angle, life, maxLife, phantom }

  // Ring-buffer crisp sonar contour points (layering over revealed concrete!)
  var points = new Array(MAX_POINTS);
  var pointHead = 0;
  var pointCount = 0;

  // Capture choreography (0.35s dread-beat + 0.85s 3-frame lunging scare)
  var captureElapsed = 0;
  var captureLungeStarted = false;

  // Heartbeat
  var currentBpm = 64;
  var heartTimer = 0.85;
  var heartBeatFlash = 0;

  // Camera (in world coordinates)
  var camX = 122 - (CANVAS_W / WORLD_SCALE) * 0.5;
  var camY = 835 - (CANVAS_H / WORLD_SCALE) * 0.48;

  // Input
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
  var sneakPointerId = null;
  var sneakHeldKey = false;

  // ================= UI HELPERS =================
  function setWhisper(msg, tone, duration) {
    if (!whisperText || !whisperBox) return;
    whisperBox.hidden = false;
    whisperText.textContent = msg;
    whisperText.classList.remove('alert', 'good');
    if (tone) whisperText.classList.add(tone);
    whisperText.style.opacity = '1';
    whisperTimer = duration || 3.8;
  }

  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function updateSoundIcons() {
    if (icoSoundOn) icoSoundOn.hidden = !!stats.muted;
    if (icoSoundOff) icoSoundOff.hidden = !stats.muted;
  }

  function refreshStartMeta() {
    var now = new Date();
    var hh = (now.getHours() < 10 ? '0' : '') + now.getHours();
    var mm = (now.getMinutes() < 10 ? '0' : '') + now.getMinutes();
    metaClockMsg.textContent = 'GOA BELANDA • SEKTOR IV • ' + hh + ':' + mm + ' WIB';

    if (stats.wins > 0 || stats.deaths > 0) {
      metaRecordMsg.hidden = false;
      if (stats.wins > 0) {
        var extra = stats.endings.length > 0 ? ' • ' + stats.endings.length + '/4 akhir terbuka' : '';
        metaRecordMsg.textContent = 'kamu pernah keluar ' + stats.wins + 'x' + extra + '. kenapa turun lagi ke gelap?';
      } else {
        metaRecordMsg.textContent = 'jejak kakimu masih basah di ruang ventilasi (' + stats.deaths + 'x tertangkap, rekor ' + stats.bestKeys + '/3 kunci).';
      }
    } else {
      metaRecordMsg.hidden = true;
    }

    if (window.BunkerAudio) window.BunkerAudio.setMuted(stats.muted);
    updateSoundIcons();
  }

  function updateHardToggleUI() {
    btnHardMode.classList.toggle('danger-active', hardMode);
    btnHardMode.setAttribute('aria-pressed', hardMode ? 'true' : 'false');
    hardModeLabel.textContent = hardMode ? 'Ekstrem: Aktif' : 'Ekstrem';
  }

  function updateMicHudVisibility() {
    if (!hudMicIndicator) return;
    var active = !!(micSensor && micSensor.isEnabled());
    hudMicIndicator.hidden = !active;
    if (!active) {
      hudMicIndicator.classList.remove('spiked');
      hudMicIndicator.style.transform = 'scale(1)';
    }
  }

  function setMicToggleUI(state) {
    if (!btnMicToggle || !micModeLabel) return;
    btnMicToggle.classList.remove('active', 'danger-active', 'denied');
    if (state === 'active') {
      btnMicToggle.classList.add('danger-active');
      btnMicToggle.setAttribute('aria-pressed', 'true');
      micModeLabel.textContent = 'Mic: Aktif';
    } else if (state === 'pending') {
      btnMicToggle.setAttribute('aria-pressed', 'false');
      micModeLabel.textContent = 'Mic: ...';
    } else if (state === 'denied' || state === 'unsupported') {
      btnMicToggle.classList.add('denied');
      btnMicToggle.setAttribute('aria-pressed', 'false');
      micModeLabel.textContent = state === 'denied' ? 'Mic: Ditolak' : 'Mic: N/A';
    } else {
      btnMicToggle.setAttribute('aria-pressed', 'false');
      micModeLabel.textContent = 'Mic: Mati';
    }
    updateMicHudVisibility();
  }

  function setGyroToggleUI(state) {
    if (!btnGyroToggle || !gyroModeLabel) return;
    btnGyroToggle.classList.remove('active', 'denied');
    if (state === 'active') {
      btnGyroToggle.classList.add('active');
      btnGyroToggle.setAttribute('aria-pressed', 'true');
      gyroModeLabel.textContent = 'Gyro: Aktif';
    } else if (state === 'pending') {
      gyroModeLabel.textContent = 'Gyro: ...';
    } else if (state === 'denied' || state === 'unsupported') {
      btnGyroToggle.classList.add('denied');
      gyroModeLabel.textContent = state === 'denied' ? 'Gyro: Ditolak' : 'Gyro: N/A';
    } else {
      btnGyroToggle.setAttribute('aria-pressed', 'false');
      gyroModeLabel.textContent = 'Gyro: Mati';
    }
  }

  function renderArsipList() {
    if (!arsipListEl || !arsipCountEl) return;
    arsipCountEl.textContent = notesFoundCount + '/' + notesList.length;
    arsipListEl.innerHTML = '';
    for (var i = 0; i < notesList.length; i++) {
      var n = notesList[i];
      var li = document.createElement('li');
      if (n.collected) {
        li.className = 'arsip-item';
        li.innerHTML = '<strong>' + n.title + '</strong>' + n.text;
      } else {
        li.className = 'arsip-item locked';
        li.textContent = '[sobekan catatan belum ditemukan di lorong gelap]';
      }
      arsipListEl.appendChild(li);
    }
  }

  function setGameplayHudVisible(vis) {
    hudTop.hidden = !vis;
    controlsDeck.hidden = !vis;
    if (!vis) {
      wirePanel.hidden = true;
      whisperBox.hidden = true;
      stealthBanner.hidden = true;
    }
  }

  // ================= LIDAR CONTOUR POINTS =================
  function addPoint(x, y, kind, lifeScale, size) {
    var baseLife = hardMode ? 2.0 : window.Malam?.easy ? 3.8 : 2.65;
    var maxLife = baseLife * (lifeScale || 1);
    points[pointHead] = {
      x: x,
      y: y,
      kind: kind,
      life: maxLife,
      maxLife: maxLife,
      size: size || 2.0
    };
    pointHead = (pointHead + 1) % MAX_POINTS;
    if (pointCount < MAX_POINTS) pointCount++;
  }

  function clearPoints() {
    pointHead = 0;
    pointCount = 0;
    echoMaskCtx.clearRect(0, 0, BAKE_W, BAKE_H);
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

  // ================= ACOUSTIC WAVEFRONT & CONCRETE REVEAL =================
  function emitWave(ox, oy, maxRadius, speed, numRays, colorType, lifeScale) {
    var rays = [];
    var polyPts = [];
    var step = (Math.PI * 2) / numRays;
    for (var i = 0; i < numRays; i++) {
      var ang = i * step;
      var dx = Math.cos(ang);
      var dy = Math.sin(ang);
      var hit = raycastWall(ox, oy, dx, dy, maxRadius);
      // Extend polygon slightly into the hit wall (+8px) so the wall's concrete texture is lit!
      var polyDist = Math.min(maxRadius, hit.dist + (hit.kind ? 14 : 0));
      polyPts.push({ x: (ox + dx * polyDist) * WORLD_SCALE, y: (oy + dy * polyDist) * WORLD_SCALE });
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
      colorType: colorType, // 'clap' | 'sonar' | 'step' | 'pebble' | 'water' | 'predator' | 'voice'
      lifeScale: lifeScale || 1,
      rays: rays,
      polyPts: polyPts,
      paintedPredator: false,
      paintedKeys: {},
      paintedNotes: {},
      paintedExit: false,
      paintedGravel: {}
    });
  }

  // Stamp expanding sonar annulus clipped to true LOS polygon onto echoMaskCanvas!
  function stampEchoMask(w) {
    var mctx = echoMaskCtx;
    var pts = w.polyPts;
    if (!pts || pts.length < 3) return;

    var ox = w.x * WORLD_SCALE;
    var oy = w.y * WORLD_SCALE;
    var rNow = w.radius * WORLD_SCALE;
    var rPrev = Math.max(0, (w.prevRadius - 10) * WORLD_SCALE);
    var t = 1 - w.radius / w.maxRadius;
    if (t <= 0) return;

    var strength = (w.colorType === 'sonar') ? 0.96 :
                   (w.colorType === 'clap' || w.colorType === 'pebble') ? 0.78 :
                   (w.colorType === 'water') ? 0.45 :
                   (w.colorType === 'predator' || w.colorType === 'voice') ? 0.65 : 0.42;

    mctx.save();
    mctx.beginPath();
    mctx.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length; i++) {
      mctx.lineTo(pts[i].x, pts[i].y);
    }
    mctx.closePath();
    mctx.clip();

    // Paint bright illuminated band along wave front (reveals real concrete walls & 1942 floor!)
    mctx.globalCompositeOperation = 'source-over';
    var alpha = Math.min(1, t * strength + 0.14);
    mctx.strokeStyle = 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')';
    mctx.lineWidth = Math.max(6, (rNow - rPrev) + 8);
    mctx.beginPath();
    mctx.arc(ox, oy, (rNow + rPrev) * 0.5, 0, Math.PI * 2);
    mctx.stroke();

    if (rPrev <= 4) {
      mctx.fillStyle = 'rgba(255, 255, 255, ' + (alpha * 0.9).toFixed(3) + ')';
      mctx.beginPath();
      mctx.arc(ox, oy, rNow + 3, 0, Math.PI * 2);
      mctx.fill();
    }
    mctx.restore();
  }

  function spawnEchoApparition(px, py, angle, life, isPhantom) {
    // Retain only the newest physical echo. Multiple overlapping pulses must
    // not create extra bodies; hallucinations are independent.
    if (!isPhantom) echoApparitions = echoApparitions.filter(function (a) { return a.phantom; });
    echoApparitions.push({
      x: px,
      y: py,
      angle: angle,
      life: life || 1.65,
      maxLife: life || 1.65,
      sniff: !isPhantom && predator.inhale>0 ? predator.inhale : 0,
      stride: !isPhantom && predator.state==='HUNT' ? 11 : 7.5,
      phantom: !!isPhantom
    });
    if (echoApparitions.length > 6) echoApparitions.shift();
  }

  function paintPredatorEcho(px, py, angle, lifeScale) {
    spawnEchoApparition(px, py, angle, (lifeScale || 1) * 1.65, false);
    // Crisp crimson lidar contour points around hunched torso + outstretched claws
    var cos = Math.cos(angle);
    var sin = Math.sin(angle);
    var offsets = [
      [8, 0], [5, -5], [5, 5], [1, -9], [1, 9],
      [-4, -10], [-4, 10], [-10, -4], [-10, 4],
      [14, -7], [19, -9], [14, 7], [19, 9]
    ];
    for (var i = 0; i < offsets.length; i++) {
      var ox = offsets[i][0];
      var oy = offsets[i][1];
      var wx = px + ox * cos - oy * sin + (Math.random() - 0.5) * 2;
      var wy = py + ox * sin + oy * cos + (Math.random() - 0.5) * 2;
      addPoint(wx, wy, 'predator', lifeScale || 0.95, i < 3 ? 2.5 : 2.0);
    }
    predator.echoAlertFlash = Math.max(predator.echoAlertFlash, 1.0);
  }

  function paintKeyCluster(kx, ky) {
    for (var i = 0; i < 8; i++) {
      var a = (i / 8) * Math.PI * 2;
      var rr = i === 0 ? 0 : 5 + Math.random() * 4;
      addPoint(kx + Math.cos(a) * rr, ky + Math.sin(a) * rr, 'key', 1.3, 2.5);
    }
  }

  function paintNoteCluster(nx, ny) {
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * Math.PI * 2;
      addPoint(nx + Math.cos(a) * 5, ny + Math.sin(a) * 4, 'note', 1.25, 2.2);
    }
  }

  function paintExitCluster() {
    var k = player.keys >= 3 ? 'exit' : 'exitLocked';
    for (var i = -4; i <= 4; i++) {
      addPoint(EXIT_GATE.x + i * 7, EXIT_GATE.y - 10, k, 1.4, 2.5);
      addPoint(EXIT_GATE.x + i * 6, EXIT_GATE.y + 4, k, 1.25, 2.1);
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
    var mult = hardMode ? 1.24 : 1.0;
    var effectiveR = hearRadius * mult;
    var dist = Math.hypot(predator.x - nx, predator.y - ny);
    if (dist > effectiveR) return;
    if (predator.graceTimer > 0 && priority < 2) return;
    // For the few seconds that he is tearing the pack apart it masks
    // escape footfalls, including wet boots. Deliberate shouts still carry.
    if (pack?.run>0 && (noiseType==='puddle'||noiseType==='step')) return;

    // Boots heard during the answer update only its last known location.
    const tread=player.tread;
    if (tread?.duet) {
      if(noiseType==='step'||noiseType==='puddle'){
        tread.duet.targetX=nx;tread.duet.targetY=ny;
        return;
      }
      if(noiseType==='pebble')tread.fooled++;
      breakTread(tread,true);
    }
    var isDecoy = (noiseType === 'pebble');
    // A soft sound on the other side of the wall can make him check the
    // next room. It does not give him the same fix as an open doorway.
    // Metal grates, splashing, the phone and a thrown stone carry farther.
    const muffled=priority<2&&!isDecoy&&!hasLineOfSight(predator.x,predator.y,nx,ny);
    if(muffled&&dist>effectiveR*(hardMode?.66:.52))return;
    if (isDecoy || priority >= 2 || predator.state !== 'HUNT') {
      var wasCalm = (predator.state === 'PATROL');
      var pursuit=predator.state==='HUNT';
      predator.targetX = nx;
      predator.targetY = ny;
      predator.path = computePath(predator.x, predator.y, nx, ny);
      predator.searchTimer = 0;
      predator.inhale=0;
      predator.scentLost=0;

      if (!isDecoy && !muffled && (dist < (hardMode ? 215 : 165) || priority >= 3)) {
        predator.state = 'HUNT';
        // One wind-up per pursuit, never extended by spamming the sonar.
        if(!pursuit && dist>32 && !predator.turnRest){
          predator.turnRest=2;
          predator.windup=.21;
          predator.heardAngle=Math.atan2(ny-predator.y,nx-predator.x);
          if(dist<265&&hasLineOfSight(predator.x,predator.y,nx,ny)){
            paintPredatorEcho(predator.x,predator.y,predator.angle,.42);
            echoApparitions[echoApparitions.length-1].turn=predator.heardAngle;
          }
        }
      } else {
        predator.windup=0;
        predator.state = 'INVESTIGATE';
      }

      // The result should explain the noise that started the chase. A later
      // footfall may move his target, but proximity alone isn't a new mistake.
      if (isDecoy) {
        player.lastNoiseReason = 'langkahnya berbelok ke batu. kamu masih di jalurnya.';
        player.lastNoiseType = 'pebble';
      } else if (!pursuit || predator.state !== 'HUNT') {
        player.lastNoiseReason = muffled ? 'ada yang terdengar samar dari balik beton. ia memutar lewat pintu.' : reasonText;
        player.lastNoiseType = noiseType;
      }

      if ((wasCalm || predator.state === 'HUNT') && predator.alertCooldown <= 0) {
        predator.alertCooldown = 2.6;
        var pan = getStereoPan(predator.x, predator.y);
        var inten = Math.max(0.25, 1 - dist / 460)*(muffled?.56:1);
        if (window.BunkerAudio) {
          if (!isDecoy && predator.state === 'HUNT') {
            window.BunkerAudio.triggerVacuumSilence(0.9);
          }
          window.BunkerAudio.playPredatorAlert(pan, inten);
        }
        if (isDecoy) {
          setWhisper('ia tertipu. langkah basahnya berbelok ke arah batu tadi.', 'good', 3.2);
        } else if (muffled) {
          setWhisper('Betonnya meredam suara. Ia masih mencari jalan ke sini.', 'alert', 2.8);
        } else if (predator.state === 'HUNT' && noiseType !== 'mic') {
          setWhisper('Geraman dari lorong sebelah. Dia lari ke arah suaramu. Geser atau tahan DIAM.', 'alert', 3.4);
          if (window.BunkerAudio) window.BunkerAudio.vibrate([45, 35, 55], 'light');
        }
      }
    }
  }

  function getStereoPan(tx, ty) {
    return Math.max(-1, Math.min(1, (tx - player.x) / 220));
  }

  function getSpatialCoords(tx, ty) {
    return {
      x: Math.max(-2.6, Math.min(2.6, (tx - player.x) / 130)),
      z: Math.max(-2.6, Math.min(2.6, (ty - player.y) / 130))
    };
  }

  // ================= BFS PATHFINDING =================
  function nearestNavNode(x, y) {
    var best = 0;
    var bestD = 1e9;
    for (var i = 0; i < NAV_NODES.length; i++) {
      var n = NAV_NODES[i];
      var d = (n.x - x) * (n.x - x) + (n.y - y) * (n.y - y);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  // The hand-authored graph decides where he patrols. A sound can originate
  // on either side of a dividing wall far from a patrol mark. Find the door
  // using the hunter's actual shoulder width, then cut out unnecessary turns.
  // The field and two 16-bit work buffers are reused across all sounds.
  const stride=12,columns=WORLD_W/stride,rows=WORLD_H/stride;
  const corridor=new Uint8Array(columns*rows);
  const trail=new Uint16Array(corridor.length),frontier=new Uint16Array(corridor.length);
  const moves=[1,-1,columns,-columns];
  const shoulder=predator.r+3,halfStride=stride*.5;
  for(const w of WALLS){
    const l=Math.max(0,Math.ceil((w.x-shoulder-halfStride)/stride));
    const r=Math.min(columns,1+Math.floor((w.x+w.w+shoulder-halfStride)/stride));
    const b=Math.min(rows,1+Math.floor((w.y+w.h+shoulder-halfStride)/stride));
    for(let y=Math.max(0,Math.ceil((w.y-shoulder-halfStride)/stride));y<b;y++)
      corridor.fill(1,y*columns+l,y*columns+r);
  }
  function laneX(c){return c%columns*stride+halfStride}
  function laneY(c){return Math.floor(c/columns)*stride+halfStride}
  function entryCell(x,y){
    const raw=Math.floor(y/stride)*columns+Math.floor(x/stride);
    if(!corridor[raw])return raw;
    let best=Infinity,cell=0;
    for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
      const next=raw+j*columns+i;
      if(corridor[next]!==0)continue;
      const d=(laneX(next)-x)**2+(laneY(next)-y)**2;
      if(d<best){best=d;cell=next}
    }
    return cell;
  }
  function clearRun(sx,sy,tx,ty){
    // A centre ray alone can pass a corner the body cannot.
    const invX=tx===sx?1e8:1/(tx-sx),invY=ty===sy?1e8:1/(ty-sy);
    for(const w of WALLS){
      const a=(w.x-shoulder-sx)*invX,b=(w.x+w.w+shoulder-sx)*invX;
      const c=(w.y-shoulder-sy)*invY,d=(w.y+w.h+shoulder-sy)*invY;
      if(Math.max(0,Math.min(a,b),Math.min(c,d))<=Math.min(1,Math.max(a,b),Math.max(c,d)))return false;
    }
    return true;
  }
  function computePath(sx,sy,tx,ty){
    const target={x:tx,y:ty};
    if(clearRun(sx,sy,tx,ty))return [target];
    const start=entryCell(sx,sy),end=entryCell(tx,ty);
    if(!start||!end)return [target];
    trail.fill(0);trail[end]=end;frontier[0]=end;
    let tail=1;
    for(let i=0;i<tail&&!trail[start];i++){
      const at=frontier[i];
      for(let m=0;m<moves.length;m++){
        const next=at+moves[m];
        if(corridor[next]||trail[next])continue;
        trail[next]=at;
        frontier[tail++]=next;
      }
    }
    if(!trail[start])return [target];
    const path=[];
    let cell=start;
    while(cell!==end){
      const next=trail[cell];
      if(!clearRun(sx,sy,laneX(next),laneY(next))){
        sx=laneX(cell);sy=laneY(cell);
        path.push({x:sx,y:sy});
      }
      cell=next;
    }
    if(!clearRun(sx,sy,tx,ty))path.push({x:laneX(end),y:laneY(end)});
    path.push(target);
    return path;
  }

  // ================= PLAYER ACTIONS =================
  // Quiet hand-clap: short reveal, low hunter draw radius!
  // Once he learns the loud pulse, the hunter answers with a metallic imitation.
  // The bad bearing always leads to where he was heard, never to an arbitrary wall.

  // Sektor IV. The surveyor wears his father's boots. On hearing two or three
  // consecutive steps the hunter repeats *that* tread, at its recorded pace.
  // A stopped breath leaves him listening to his own answer. No live target
  // coordinates are supplied to the renderer, and a wall muffles the answer.
  function resetTread(){
    player.tread={trail:[],count:0,right:false,duet:null,rest:0,quiet:0,learned:0,
      broken:0,fooled:0,missed:0,lesson:0,side:0,firstPipe:false,firstStop:false};
  }
  function footfall(surface){
    const b=player.tread;
    if(!b||b.duet||b.rest>0||player.muster.active||pack?.t||pack?.run)return;
    const trail=b.trail,last=trail[trail.length-1];
    if(last&&elapsedSec-last.at>.95)trail.length=0;
    b.right=!b.right;
    trail.push({x:player.x,y:player.y,a:player.angle,side:b.right?1:-1,surface,at:elapsedSec});
    if(trail.length>3)trail.shift();
    const dist=Math.hypot(predator.x-player.x,predator.y-player.y);
    const muted=!hasLineOfSight(predator.x,predator.y,player.x,player.y);
    const dangerous=predator.state==='HUNT'||dist<134;
    if(predator.graceTimer>0||predator.inhale||predator.scentLost||dist<43||
        dist>(muted?138:surface==='KAIN'?139:247)||trail.length<(dangerous?2:3))return;
    const span=window.Malam?.easy&&!hardMode?1.73:hardMode?1.03:1.34;
    const gap=Math.min(.68,Math.max(.24,elapsedSec-last.at));
    // An audible source is a snapshot. The second heel stays at that point
    // even if a stone or a shout interrupts the listening animation.
    b.duet={x:predator.x,y:predator.y,at:0,span,gap,frame:0,hold:0,muted,
      answer:trail.slice(-2),targetX:player.x,targetY:player.y};
    b.learned++;
    b.trail=[];
    predator.windup=0;
    predator.angle=Math.atan2(player.y-predator.y,player.x-predator.x);
    setWhisper(b.learned===1?'Ada yang meniru sepatumu. Lepas arah, tahan DIAM!':'Derap ganda. Berhenti. Tahan DIAM!', 'alert',span+.3);
    window.BunkerAudio?.vibrate([15,64,15],'light');
  }
  function breakTread(b,lost){
    b.duet=null;
    b.rest=lost?6:hardMode?13:9;
    b.trail=[];
  }
  function answerTread(dt){
    const b=player.tread;
    if(!b)return false;
    b.rest=Math.max(0,b.rest-dt);
    b.quiet=Math.max(0,b.quiet-dt);
    const e=b.duet;
    if(!e)return false;
    // A throw lures him away. Other deliberate noises remain dangerous.
    if(player.muster.active||pack?.t||pack?.run){breakTread(b,false);return false;}
    e.at+=dt;
    if(e.frame<2&&e.at>e.frame*e.gap){
      const match=e.answer[e.frame++];
      window.BunkerAudio?.playBorrowedStep?.(match.surface,match.side,getStereoPan(e.x,e.y),e.muted);
      // Only a real reflected sound can draw his outline.
      if(!e.muted&&Math.hypot(player.x-e.x,player.y-e.y)<185){
        emitWave(e.x,e.y,61,156,16,'predator',.46);
        spawnEchoApparition(e.x,e.y,predator.angle,.46,false);
        echoApparitions[echoApparitions.length-1].turn=predator.angle+match.side*.52;
      }
    }
    e.hold=player.sneaking&&!player.moving?e.hold+dt:0;
    if(e.frame===2&&e.hold>=.23){
      b.broken++;
      breakTread(b,false);
      // The silence after the second tread buys a short, real escape.
      b.quiet=hardMode?1.05:window.Malam?.easy?2.1:1.56;
      predator.state='SEARCH';predator.path=[];predator.searchTimer=b.quiet+.25;
      predator.scentLost=b.quiet;predator.sniffRest=b.quiet+.24;
      predator.angle+=Math.PI*.78;
      window.BunkerAudio?.playPredatorScrape(getStereoPan(e.x,e.y),.55,e.muted);
      setWhisper(b.broken===1?'Ia meneruskan langkahmu sendirian. Balik arah, sekarang.':'Kau memutus iramanya. Mundur pelan.', 'good',2.4);
      return true;
    }
    if(e.at<e.span)return true;
    b.missed++;
    breakTread(b,true);
    // Disclose the last audible point only. A stationary, unbraced player
    // who already moved away is not magically tracked through walls.
    notifyPredatorNoise(e.targetX,e.targetY,358,3,
      'Ia hafal irama sepatumu. Kau masih di sana saat cakarnya menyusul.','tread');
    if(predator.state==='HUNT')player.lastNoiseType='tread';
    setWhisper('Derapnya menyusul. Belok atau lempar BATU!', 'alert',2.3);
    return false;
  }

  function falseReturn(force) {
    if(player.keys>=3||lineCount>=2||player.mimic||!nearestKey())return;
    var learned=player.loudHabit>=(player.plus?1:2);
    if(!force&&!learned)return;
    var real=nearestKey(),hx=predator.x-player.x,hy=predator.y-player.y;
    if(Math.hypot(hx,hy)<75)return;
    if(Math.cos(Math.atan2(hy,hx)-Math.atan2(real.y-player.y,real.x-player.x))>.9)return;
    player.mimic={x:predator.x,y:predator.y,delay:.75,pulse:0};
    player.metalPing=4.4;
    player.loudHabit=0;
  }
  function updateImitation(dt){
    var m=player.mimic;
    if(!m)return;
    if(player.metalPing<=0||lineCount>=2||player.keys>=3){player.mimic=null;return;}
    m.delay-=dt;
    if(m.delay<=0&&m.pulse<2){
      window.BunkerAudio?.playPebbleClatter(getStereoPan(m.x,m.y),.4);
      m.delay=.31;m.pulse++;
      if(m.pulse===2)setWhisper('Dua denting. Dia sudah bisa meniru kunci. Tepuk pelan untuk menguji arah.', 'alert',3);
    }
    if(Math.hypot(m.x-player.x,m.y-player.y)<48&&m.pulse>=2){
      player.tricked++;
      player.mimic=null;
      notifyPredatorNoise(player.x,player.y,420,3,'kau mengikuti gema palsu sampai ke tangannya.','mimic');
      spawnEchoApparition(m.x,m.y,predator.angle,.72,false);
    }
  }
  window.Malam?.dialogueWhen?.(()=>gameState==='playing'&&!chapter?.active&&
    !player.muster?.active&&!player.dive?.flood&&!player.tread?.duet&&!player.mimic&&!player.echoReply&&
    !player.sneaking&&player.metalPing<=0&&player.sonarCd<=0&&player.clapCd<=0&&
    !pebblesFlying.length&&predator.state==='PATROL'&&!predator.inhale&&
    (predator.x-player.x)**2+(predator.y-player.y)**2>240*240);
  window.Malam?.incident?.(function(e){
    if(gameState!=='playing')return;
    var angle=e.index*Math.PI/8, r=55+(e.index%5)*13;
    var x=player.x+Math.cos(angle)*r,y=player.y+Math.sin(angle)*r;
    if(hasLineOfSight(player.x,player.y,x,y)){
      emitWave(x,y,55+e.phase*5,110,18,'water',.45);
      if(e.rare)spawnEchoApparition(x,y,angle+Math.PI,1.3,true);
    }
    if(e.rare)falseReturn(true);
  });
  // The muster is a vision on the sonar screen. Bake all twelve ranks once,
  // then reveal with a circular sweep. A second return turns them toward you.
  var musterImages=[];
  function bakeRanks(front){
    var canvas=document.createElement('canvas');
    canvas.width=CANVAS_W;canvas.height=370;
    var g=canvas.getContext('2d');
    var shade=g.createLinearGradient(0,0,0,370);
    shade.addColorStop(0,'#030607');shade.addColorStop(.4,'#23373a');shade.addColorStop(1,'#080d0f');
    g.fillStyle=shade;g.fillRect(0,0,220,370);
    // Receding vault, wet treads and the sagging lamp wire behind the roll call.
    for(let i=0;i<8;i++){
      const gap=28+i*15;
      g.beginPath();g.moveTo(110-gap,244);
      g.lineTo(110-gap,99);g.bezierCurveTo(110-gap,-gap*.18,110+gap,-gap*.18,110+gap,99);
      g.lineTo(110+gap,244);g.strokeStyle='#0c1619';g.lineWidth=7;g.stroke();
      g.strokeStyle='#597476';g.lineWidth=.9;g.stroke();
    }
    const bulb=g.createRadialGradient(119,72,1,119,72,60);
    bulb.addColorStop(0,'#eef7cd');bulb.addColorStop(.1,'#97bdb8');bulb.addColorStop(1,'#32474f00');
    g.fillStyle=bulb;g.fillRect(55,12,128,120);
    g.strokeStyle='#1a2424';g.lineWidth=2;g.beginPath();g.moveTo(0,14);g.quadraticCurveTo(72,55,119,35);g.lineTo(119,70);g.stroke();
    g.fillStyle='#202122';g.fillRect(111,66,16,4);
    g.fillStyle='#0a1214';g.beginPath();g.ellipse(119,68,8,6,0,Math.PI,Math.PI*2);g.fill();
    g.fillStyle='#e4dbb8';g.fillRect(114,70,10,1);
    g.fillStyle='#fffae1';g.fillRect(117,71,4,3);
    const haze=g.createLinearGradient(0,30,0,134);
    haze.addColorStop(0,'#5a869300');haze.addColorStop(.45,'#5a86930b');haze.addColorStop(1,'#5a869319');
    for(var i=0;i<15;i++){
      var k=i/14, y=87+Math.pow(k,1.72)*173;
      g.fillStyle='rgba(129,176,175,.18)';g.fillRect(0,y+12,220,.75);
      for(var j=0;j<18;j++){
        var seed=(i*29+j*13+i*j*7)%31;
        const scale=.36+1.52*k*k, pitch=6.1+16*k*k;
        const x=110+(j-8.5+(i%2)*.42)*pitch;
        if(x<-14||x>234)continue;
        g.save();
        g.translate(x+Math.sin(seed*1.27)*2,y+Math.sin(seed*1.31)*scale*3);
        g.scale(scale*(.92+.07*(seed%4)),scale*(.96+.04*(seed%3)));
        g.rotate((seed%5-2)*.063);
        const rim=x<110?1:-1;
        g.fillStyle='#060d0f';g.fillRect(-3,8,2.5,12);g.fillRect(1,8,2.6,11);
        g.fillStyle=['#273731','#152029','#26302d','#13191b','#392e23'][seed%5];
        g.beginPath();g.moveTo(-1,-4);g.lineTo(-4.5,-2);g.lineTo(-6,7);g.lineTo(-4,6);g.lineTo(-4,12);
        g.lineTo(4,11);g.lineTo(3.5,5);g.lineTo(5,8);g.lineTo(4.6,-1);g.lineTo(1,-4);g.fill();
        g.strokeStyle='#060908';g.lineWidth=1;g.beginPath();g.moveTo(-3,0);g.lineTo(-2.5,9);g.moveTo(3,-2);g.lineTo(-2,8);g.stroke();
        g.fillStyle='#100f0d';g.fillRect(-3,8,7,1);
        g.fillStyle='#090f10';g.beginPath();g.ellipse(0,-5.8,3.25,4,.13,0,6.29);g.fill();
        g.strokeStyle=seed%4?'#7a9592':'#928166';g.lineWidth=.72;
        g.beginPath();g.moveTo(rim*2,-9);g.lineTo(rim*3,-6);g.lineTo(rim*2,-3);g.lineTo(rim*4.4,-1.5);g.lineTo(rim*5,4);g.stroke();
        if(seed%3===0){
          g.fillStyle='#79755a';g.fillRect(-3.4,-8,6.6,1.3);
          g.fillStyle='#44493d';g.fillRect(-4,-8,1.5,5);
        }
        if(front){
          g.fillStyle=seed%2?'#839688':'#87735b';g.beginPath();g.ellipse(0,-5.3,2.45,3.18,.14,0,6.29);g.fill();
          g.fillStyle='#273434';g.fillRect(rim===1?-2.45:.45,-7,2,4);
          g.fillStyle='#100e0b';g.fillRect(-2,-6.7,1.7,1.3);g.fillRect(.6,-6.7,1.6,1.3);g.fillRect(-.85,-4.75,1.65,1.1+seed%2);
          if(seed%5===0){g.fillStyle='#f5ecd3';g.fillRect(-1.4,-6.5,.7,.7)}
        }
        g.restore();
      }
      if(i<12){g.fillStyle=haze;g.fillRect(0,30,220,y-10)}
    }
    return canvas;
  }
  function startMuster(){
    var m=player.muster;
    if(m.seen)return;
    m.seen=m.active=true;
    if(!musterImages[0]){musterImages=[bakeRanks(false),bakeRanks(true)];}
    setWhisper('“Dua ratus tujuh puluh. Kurang satu.” Berhenti dan tahan DIAM sampai barisan lewat.', 'alert',4.3);
    window.BunkerAudio?.playIronGroan(-.45,.55);
  }
  function disturbRanks(){
    var m=player.muster;
    if(!m?.active||m.turned||m.age<.6)return;
    m.turned=true;m.reveal=m.age;
    m.silence=0;
    notifyPredatorNoise(player.x,player.y,475,3,'Kau membuat mereka semua menoleh.','ranks');
    setWhisper('Mereka menoleh serempak. Berhenti. Tahan DIAM.', 'alert',3.6);
  }
  function march(dt){
    var m=player.muster;
    if(!m.voiced&&elapsedSec>1.2){m.voiced=true;window.Malam?.voice?.();}
    if(!m.seen&&elapsedSec>6.2){
      emitWave(player.x,player.y,235,215,68,'sonar',.8);
      startMuster();
    }
    if(!m.active)return;
    m.age+=dt;
    if(m.age>.9&&player.sneaking&&!player.moving)m.silence+=dt;
    else m.silence=Math.max(0,m.silence-2*dt);
    if(m.age>2.9&&player.moving&&!player.sneaking)disturbRanks();
    if(m.silence>=(player.plus?2.2:1.55)){
      m.active=false;m.passed=true;
      player.mimic=null;player.metalPing=3.1;player.breath=1;
      setWhisper(m.turned?'Orang terakhir mencoret namamu dari daftar. “Cepat, ambil kuncinya.”':
        'Orang terakhir menunjuk ke arah kunci. Pensil di tangannya patah.', 'good',3.9);
    }else if(m.age>6.5){
      m.active=false;
      player.metalPing=0;
      setWhisper('Satu pasang kaki terlepas dari barisan. Langkahnya mengikuti langkahmu.', 'alert',3.5);
      notifyPredatorNoise(player.x,player.y,365,2,'Orang terakhir dalam barisan memanggilnya.','ranks');
    }
  }
  var quietMuster=matchMedia('(prefers-reduced-motion: reduce)');
  function signRegister(g,turn,settle,turned){
    // Hold the register with one arm. The pencil goes across the blank
    // line only while the player is succeeding at holding their breath.
    var rise=Math.min(1,settle*1.8);
    var pageX=-11+turn*6,pageY=42-21*turn+4*settle;
    function sleeve(d,x,y,ex,ey){
      g.beginPath();g.moveTo(d*19,3);g.lineTo(ex,ey);g.lineTo(x,y);
      g.strokeStyle='#060d0f';g.lineWidth=13;g.stroke();
      g.strokeStyle='#27362f';g.lineWidth=9;g.stroke();
      g.strokeStyle='#424f42';g.lineWidth=3;g.stroke();
      g.save();g.translate(ex,ey);g.rotate(Math.atan2(y-ey,x-ex));
      var len=Math.hypot(x-ex,y-ey);
      var fabric=g.createLinearGradient(0,-6,0,6);
      fabric.addColorStop(0,'#141917');fabric.addColorStop(.25,'#727868');
      fabric.addColorStop(.55,'#354133');fabric.addColorStop(1,'#0e1715');
      g.fillStyle=fabric;g.beginPath();g.moveTo(0,-5);
      g.quadraticCurveTo(len*.4,-7,len,-3);g.lineTo(len,3);
      g.quadraticCurveTo(-9,9,0,-5);g.fill();
      for(var j=0;j<4;j++){
        g.strokeStyle=j%2?'#16221d':'#697366';g.lineWidth=.7;
        g.beginPath();g.moveTo(j*2,-5);g.lineTo(j*1.6+3,3);g.stroke();
      }
      g.fillStyle='#16231c';g.fillRect(len-8,-5,5,9);
      g.fillStyle='#b6a577';g.fillRect(len-7,-3,1.7,1.7);g.restore();
      g.fillStyle='#887d67';g.beginPath();g.ellipse(x,y,5,6,-d*.7,0,6.29);g.fill();
    }
    g.save();g.lineJoin='round';g.lineCap='round';
    sleeve(-1,pageX-13,pageY+7,-30-turn*6,25+6*settle);
    g.save();g.translate(pageX,pageY);g.rotate(-.11);
    g.fillStyle='#281b13';g.fillRect(-15,-14,30,34);
    g.fillStyle='#9b8c6e';g.fillRect(-13,-13,26,30);
    g.fillStyle='#4d5a52';g.fillRect(-6,-15,12,4);
    g.fillStyle='#625443';
    for(var row=0;row<7;row++){
      g.fillRect(-10,row*3.5-9,20,.6);
      if(row!==4)g.fillRect(-8,row*3.5-8,7+row%3*2,1);
    }
    if(turned){g.fillStyle='#782c22';g.fillRect(-10,5,20*settle,1.6);}
    for(var j=0;j<4;j++){
      g.fillStyle='#34251b';g.fillRect(-16,j*3+2,8-j,3);
      g.fillStyle='#958972';g.fillRect(-16,j*3+2,7-j,1.8);
    }
    g.restore();
    var x=31-turn*8+rise*(pageX-25+settle*20);
    var y=54-turn*72+rise*40;
    var point=0;
    if(!turned&&settle>.2){
      // The map remains north-up. Follow the pencil, not the actor's gaze.
      var target=nearestKey()||EXIT_GATE;
      var bearing=Math.atan2(target.y-player.y,target.x-player.x);
      var extend=Math.min(1,(settle-.2)*1.7);
      x=31+extend*(Math.cos(bearing)*19+4);
      y=54+extend*(Math.sin(bearing)*19-43);
      point=(bearing+.81)*extend;
    }
    sleeve(1,x,y,34+14*Math.sin(turn*Math.PI),28-12*turn+settle*8);
    g.save();g.translate(x,y);g.rotate(point-.32*turn+rise*.24);
    g.beginPath();g.moveTo(-8,7);g.lineTo(12,-14);
    g.strokeStyle='#161411';g.lineWidth=3;g.stroke();
    g.strokeStyle='#dfb15f';g.lineWidth=1.6;g.stroke();
    for(var digit=0;digit<4;digit++){
      g.beginPath();g.moveTo(5,digit*2.3-3);
      g.quadraticCurveTo(-2,digit*2.3-6,-4,digit*2.3-2);
      g.strokeStyle='#33221d';g.lineWidth=3;g.stroke();
      g.strokeStyle='#ad9e83';g.lineWidth=1.7;g.stroke();
    }
    g.restore();g.restore();
  }
  function drawMuster(g){
    var m=player.muster;
    if(!m?.active)return;
    g.save();
    g.translate(0,CANVAS_H*.47-163);
    g.beginPath();g.arc(110,175,Math.min(246,m.age*165),0,6.29);g.clip();
    g.globalAlpha=.86*Math.min(1,(6.6-m.age)*2);
    g.drawImage(musterImages[0],0,0);
    if(m.turned){
      var cut=Math.min(370,(m.age-m.reveal)*315);
      if(cut>1)g.drawImage(musterImages[1],0,0,220,cut,0,0,220,cut);
    }
    // The figure nearest the drain is the only one able to reach through.
    var still=quietMuster.matches||window.NightOptions?.still||window.NightOptions?.gentle;
    var turn=m.turned?(still?1:Math.min(1,(m.age-m.reveal)*1.6)):0;
    var settle=Math.min(1,m.silence/(player.plus?2.2:1.55));
    if(still)settle=settle>.5?1:0;
    // Anchor the lean below the player's acoustic marker.
    g.translate(109,271-turn*6);
    g.scale(1+turn*.36,1+turn*.36);
    g.fillStyle='#080c0c';g.beginPath();g.moveTo(-34,74);g.lineTo(-26,3);
    g.quadraticCurveTo(0,-17,26,3);g.lineTo(34,74);g.fill();
    g.strokeStyle='#425450';g.lineWidth=1;
    g.beginPath();g.moveTo(-26,4);g.quadraticCurveTo(-6,-17,26,3);g.stroke();
    g.strokeStyle='#293632';
    for(var pleat=-3;pleat<=3;pleat++){
      g.beginPath();g.moveTo(pleat*5,3);g.quadraticCurveTo(pleat*8,23,pleat*6+2,70);g.stroke();
    }
    g.save();g.translate(-settle*5,settle*8);g.rotate(turn*.34-settle*.63);
    var face=corpseSprites[turn>.5?1:0];
    // The dark skull blocks the wall and the echoes even under the torn portrait.
    g.fillStyle='#070c0c';g.beginPath();g.ellipse(0,-17,13,18,.18,0,6.29);g.fill();
    if(turn&&face){
      // Pale cheekbones catch the lamp as he leans out of the column.
      g.translate(turn*4,0);
      g.fillStyle='#817963';g.beginPath();g.ellipse(0,-17,11.5,15,.1,0,6.29);g.fill();
      g.drawImage(face,-21,-43,42,50);
      g.strokeStyle='#a4a286';g.beginPath();g.moveTo(9,-29);g.quadraticCurveTo(16,-17,8,-9);g.stroke();
      g.fillStyle='#070a08';g.fillRect(-9,-22,7,4);g.fillRect(2,-22,7,4);
      g.fillStyle='#fff6d6';g.fillRect(-5,-21,1.6,1.5);g.fillRect(4,-21,1.6,1.5);
      g.fillStyle='#312823';g.beginPath();g.moveTo(-8,-14);
      g.quadraticCurveTo(-1,-17,7,-14);g.lineTo(2,-3);g.lineTo(-4,-4);g.fill();
      g.fillStyle='#060606';g.beginPath();g.ellipse(-.6,-10,4.3,5.7,.12,0,6.29);g.fill();
      g.fillStyle='#c2af8f';g.fillRect(-3,-15,1.5,1.5);g.fillRect(-1,-15,1.5,2);g.fillRect(2,-14,1,1);
    }
    else {
      g.fillStyle='#574e3c';g.fillRect(-7,-13,14,11);
      g.fillStyle='#231f19';g.fillRect(-6,-13,10,8);
      for(let side of [-1,1]){
        g.fillStyle='#665e4a';g.fillRect(side*12-1,-19,3,7);
        g.fillStyle='#181f1e';g.fillRect(side*12,-17,2,4);
      }
      g.fillStyle='#152221';g.beginPath();g.ellipse(0,-28,15,8,-.09,0,6.29);g.fill();
      g.strokeStyle='#748277';g.beginPath();g.moveTo(-15,-28);g.quadraticCurveTo(-6,-40,12,-34);g.stroke();
      g.fillStyle='#363e33';g.fillRect(-13,-24,26,4);
      g.fillStyle='#92856b';g.fillRect(-3,-24,6,2);
      g.strokeStyle='#778272';g.beginPath();g.moveTo(-11,-5);g.lineTo(-8,1);g.lineTo(9,1);g.lineTo(11,-5);g.stroke();
    }
    g.restore();
    signRegister(g,turn,settle,m.turned);
    g.restore();
  }
  // A listener bracing against the pipes can separate the early return at
  // the next bend from the straight-line metallic ring. Flood the open floor
  // in metre cells only on a deliberate listening clap, never per frame.
  // The grid lines up with the listener so a hint cannot drift into a wall.
  const pipeWidth=Math.ceil(WORLD_W/14);
  const pipeField=new Int16Array(pipeWidth*pipeWidth);
  const pipeQueue=new Uint16Array(pipeField.length);
  const pipeSteps=[1,pipeWidth,-1,-pipeWidth];
  const pipeArrows=['→','↘','↓','↙','←','↖','↑','↗'];
  function listenToPipe(tight){
    const ox=player.x%14,oy=player.y%14,n=pipeWidth;
    const cell=(x,y)=>Math.round((y-oy)/14)*n+Math.round((x-ox)/14);
    const start=cell(player.x,player.y);
    pipeField.fill(0);
    // Leave three pixels for thumb drift. At a corner that cushion can
    // seal all four nearby cells, so retry at the collision radius there.
    const pad=player.r+(tight?-.0001:3);
    for(const wall of WALLS){
      const l=Math.max(0,Math.ceil((wall.x-pad-ox)/14));
      const r=Math.min(n-1,Math.floor((wall.x+wall.w+pad-ox)/14));
      const b=Math.min(n-1,Math.floor((wall.y+wall.h+pad-oy)/14));
      for(let y=Math.max(0,Math.ceil((wall.y-pad-oy)/14));y<=b;y++)
        pipeField.fill(-1,y*n+l,y*n+r+1);
    }
    pipeField[start]=0;
    let tail=0;
    for(const source of player.keys===3?[EXIT_GATE]:keysList){
      if(source.collected)continue;
      const c=cell(source.x,source.y);
      // The steel gate touches the perimeter. Its threshold is audible too.
      const near=pipeField[c]<0?c+n:c;
      pipeField[near]=1;
      pipeQueue[tail++]=near;
    }
    for(let head=0;head<tail;head++){
      const c=pipeQueue[head];
      if(c===start)break;
      for(const step of pipeSteps){
        const next=c+step;
        if(pipeField[next]!==0)continue;
        pipeField[next]=pipeField[c]+1;
        pipeQueue[tail++]=next;
      }
    }
    // Only the first unbroken run sounds back, up to nine metres. Neither
    // the hunter nor the position of anything beyond the bend is displayed.
    let best=0,reply=null;
    for(let dir=0;dir<8;dir++){
      const a=dir*Math.PI/4,x=Math.round(Math.cos(a)),y=Math.round(Math.sin(a))*n;
      let c=start;
      for(let k=1;k<=(dir%2?6:9);k++){
        const next=c+x+y;
        if(pipeField[next]<=0 || pipeField[next]>=pipeField[c] ||
          (x&&y&&(pipeField[c+x]<0||pipeField[c+y]<0)))break;
        if(k>best){
          best=k;
          reply={x:player.x,y:player.y,dx:x*k*14,dy:y/n*k*14,
            label:'PIPA '+pipeArrows[dir]+' '+Math.round(k*(dir%2?Math.SQRT2:1))+' M',age:0};
        }
        c=next;
      }
    }
    if(!reply&&!tight)return listenToPipe(true);
    player.pipe=reply;
  }
  function updatePipe(dt){
    const p=player.pipe;
    if(!p)return;
    if(p.age<.4){
      if(player.moving||!player.sneaking){player.pipe=null;return;}
      if(p.age+dt>=.4)window.BunkerAudio?.playIronGroan(getStereoPan(p.x+p.dx,p.y+p.dy),.24);
    }
    p.age+=dt;
    if(p.age>=.4&&player.tread&&!player.tread.firstPipe){
      player.tread.firstPipe=true;
      if(!player.tread.duet&&!predator.inhale)setWhisper('Geser layar mengikuti tetes hijau. Lepas DIAM untuk isi napas. Busur merah itu pemburu.', 'good',4.4);
    }
    if(p.age>2.5)player.pipe=null;
  }
  function triggerClapQuiet() {
    if (gameState !== 'playing' || pack?.t>0) return;
    if (player.clapCd > 0) return;

    const listen=player.sneaking&&!player.moving&&!player.muster.active&&
      (!player.dive?.flood||!player.dive.pulse||player.dive.ready);
    disturbRanks();
    soundAir();
    if(listen)listenToPipe();
    player.loudHabit=0;
    if(player.mimic){
      player.checked++;
      window.Malam?.reply?.(2,getStereoPan(player.mimic.x,player.mimic.y));
      player.mimic=null;player.metalPing=3;
      setWhisper('Denting kedua putus. Ikuti garis kuning yang tersisa.', 'good',3);
    }
    if(player.plus){
      var key=nearestKey();
      if(key&&Math.hypot(key.x-player.x,key.y-player.y)<49&&hasLineOfSight(player.x,player.y,key.x,key.y)){
        key.verified=true;
        setWhisper('Bunyi tunggal. Kunci asli, ambil sekarang.', 'good',2.5);
      }
    }
    player.clapCd = hardMode ? 0.95 : 0.72;
    var radius = hardMode ? 128 : window.Malam?.easy ? 181 : 148;
    emitWave(player.x, player.y, radius, 215, 68, 'clap', 0.82);

    if (window.BunkerAudio) {
      window.BunkerAudio.playClapQuiet(listen);
      window.BunkerAudio.vibrate(10);
    }

    const contactRange=chapter.track('claps')>=6?184:132;
    const cupped=hardMode?.88:window.Malam?.easy?.52:.74;
    notifyPredatorNoise(
      player.x, player.y, contactRange*(listen?cupped:1), 1,
      listen?'kau sudah menangkupkan tangan, tapi ia terlalu dekat. tepukanmu masih terdengar.':
      'tepukanmu terdengar sampai ke tempat ia berdiri di lorong itu.',
      'clap'
    );
  }

  // Loud echo / shout: massive sector scan, draws blind predator from far away!
  function triggerEchoLoud() {
    if (gameState !== 'playing' || pack?.t>0) return;
    if (player.sonarCd > 0) return;

    if(player.muster.active)disturbRanks();else startMuster();
    loudEchoCount++;
    if(player.dive?.flood){
      player.dive.air=Math.max(0,player.dive.air-13);
      player.dive.reach=2.1;
      setWhisper('Teriakanmu terperangkap di balik air. Tepuk saat gelembung sampai.', 'alert',2.7);
    }
    player.metalPing = 3.8;
    player.loudHabit++;
    var echoes=chapter.track('sonar');
    falseReturn(echoes>=3||chapter.haunted);
    if(player.mimic&&(echoes>=3||chapter.haunted)){
      player.mimic.delay=.46;
      setWhisper(chapter.haunted?'Bayu memanggil dari bangsal. Tak ada bangsal di sini. Tepuk untuk memeriksa.':'Ia hafal teriakanmu. Tepuk pelan untuk memisahkan suara asli.', 'alert',3);
    }
    player.sonarCd = hardMode ? 2.0 : 1.65;
    var radius = hardMode ? 270 : 300;
    emitWave(player.x, player.y, radius, 265, 108, 'sonar', 1.15);
    window.WarungIndieSDK?.achieve?.('gema-enter');
    // Return a material-specific answer from the nearest opening the pulse reaches.
    var best=radius,reply=-1;
    crossings.forEach(function(c,i){
      var d=Math.hypot(c[0]-player.x,c[1]-player.y);
      if(d<best && hasLineOfSight(player.x,player.y,c[0],c[1])){best=d;reply=i;}
    });
    if(reply>=0)player.echoReply={i:reply,delay:.24+best/370,distance:best};

    // Subtle acoustic wall-rebound flash if firing loud echo right against concrete
    if (darkAdapt && waves.length > 0) {
      var lw = waves[waves.length - 1];
      var minD = 999;
      for (var i = 0; i < lw.rays.length; i++) {
        if (lw.rays[i].dist < minD) minD = lw.rays[i].dist;
      }
      if (minD < 72) darkAdapt.triggerFlash(0.28 + (1 - minD / 72) * 0.24);
    }

    if (window.BunkerAudio) {
      window.BunkerAudio.playEchoLoud();
      window.BunkerAudio.vibrate(22);
    }

    // Rare psychological peripheral fake-out silhouette at edge of loud echo
    if (currentTension > 0.25 && currentTension < 0.72 && Math.random() < 0.28) {
      var pAng = player.angle + (Math.random() > 0.5 ? 1.1 : -1.1);
      var pDist = 140 + Math.random() * 55;
      var px = Math.max(55, Math.min(WORLD_W - 55, player.x + Math.cos(pAng) * pDist));
      var py = Math.max(55, Math.min(WORLD_H - 55, player.y + Math.sin(pAng) * pDist));
      if (hasLineOfSight(player.x, player.y, px, py) && Math.hypot(px - predator.x, py - predator.y) > 95) {
        spawnEchoApparition(px, py, pAng + Math.PI, 0.72, true);
      }
    }

    notifyPredatorNoise(
      player.x, player.y, 415, 2,
      'gema kerasmu memantul di beton basah dan menariknya lurus ke posisimu.',
      'sonar'
    );
  }

  // A held stone belongs to one pointer (or E). The other thumb can
  // keep a breath held. Nothing is spent until the player lets go.
  var rockAim = null;
  var aimKeys = new Set();
  var rockLabel = btnPebble.getAttribute('aria-label');

  function restoreStoneButton() {
    delete btnPebble.dataset.pack;
    btnPebble.setAttribute('aria-label', rockLabel);
  }

  function dropAim() {
    rockAim = null;
    delete btnPebble.dataset.aim;
  }

  function armStone(id, x, y) {
    if (rockAim || gameState !== 'playing' || chapter.active) return;
    if (pack?.t > 0 || !player.pebbles) return triggerPebble();
    if (player.pebbleCd > 0) return;
    rockAim = {id:id, x:x, y:y, angle:null, cancel:false};
    btnPebble.dataset.aim = 'ready';
  }

  function finishStone(id) {
    if (rockAim?.id !== id) return;
    var shot = rockAim;
    dropAim();
    if (!shot.cancel && !chapter.active && !(pack?.t > 0)) triggerPebble(shot.angle);
  }

  function tossAngle(angle) {
    if (Number.isFinite(angle)) return angle;
    return player.angle + (gyroSensor?.isEnabled() ? gyroSensor.getNormX() * .45 : 0);
  }

  function interruptsWalk(e) {
    if (!e.code.startsWith('Arrow')) return false;
    if (rockAim?.id !== 'keys') return aimKeys.has(e.code) && e.repeat;
    if (!e.repeat || !aimKeys.has(e.code)) {
      aimKeys.add(e.code);
      keysDown[e.code] = false;
      var x = Number(aimKeys.has('ArrowRight')) - Number(aimKeys.has('ArrowLeft'));
      var y = Number(aimKeys.has('ArrowDown')) - Number(aimKeys.has('ArrowUp'));
      if (x || y) rockAim.angle = Math.atan2(y, x);
      rockAim.cancel = !x && !y;
      btnPebble.dataset.aim = rockAim.cancel ? 'cancel' : 'ready';
    }
    return true;
  }

  function stoneBlocked(x, y) {
    for (var i = 0; i < WALLS.length; i++) {
      var w = WALLS[i];
      if (x > w.x - 4 && x < w.x + w.w + 4 && y > w.y - 4 && y < w.y + w.h + 4) return true;
    }
    return false;
  }

  function triggerPebble(angle) {
    if (gameState !== 'playing') return;
    if (pack?.t>0) return releasePack();
    if (player.pebbleCd > 0) return;
    if (player.pebbles <= 0) {
      setWhisper('kerikil habis. cari tumpukan batu di sudut lorong atau tunggu isi ulang.', 'alert', 2.4);
      return;
    }

    player.pebbles--;
    player.pebbleCd = 1.1;
    if (player.pebbleRecharge <= 0) {
      player.pebbleRecharge = hardMode ? 22 : 16;
    }

    var aimAngle = tossAngle(angle);
    var dx = Math.cos(aimAngle), dy = Math.sin(aimAngle);
    // Back the hand off the wall when throwing from a blind corner.
    var offset = 14;
    while (offset && stoneBlocked(player.x + dx * offset, player.y + dy * offset)) offset -= 2;

    // A low roll can fool the nearest listener twice without broadcasting
    // into a distant gallery. Keep the throw mode at release, not impact.
    var roll=player.sneaking;
    var speed = roll?178:285;
    var bracelet=window.Malam?.carry==='gelang pasien'&&window.Malam.useCarry();
    if(bracelet)setWhisper('Gelang pasien melilit batu. Tunggu denting kedua untuk menyeberang.', 'good',2.5);
    pebblesFlying.push({
      bracelet:bracelet,
      x: player.x + dx * offset,
      y: player.y + dy * offset,
      vx: dx * speed,
      vy: dy * speed,
      roll:roll,life:roll?.86:.56
    });

    if (window.BunkerAudio) {
      window.BunkerAudio.playPebbleThrow();
      window.BunkerAudio.vibrate(12);
    }
  }

  function updateSneakState() {
    var active = (sneakHeldBtn || sneakHeldKey) && player.gaspedCooldown <= 0;
    if (active && !player.sneaking && window.BunkerAudio) {
      window.BunkerAudio.playBreathHold();
    }
    player.sneaking = active;
    btnSneak.classList.toggle('active-hold', active);
    updateBreathCue();
  }

  // Mirror the hunter's actual sensing states under the player's thumb.
  // The lung meter below remains independent, including during recovery.
  function updateBreathCue() {
    var cue = player.gaspedCooldown > 0 ? '' : pack?.run>0&&pack.run<=1.1 ? (player.sneaking?'hold':'brace') : (predator.inhale > 0 || player.tread?.duet)
      ? (player.sneaking && !player.moving ? 'hold' : 'wait')
      : predator.scentLost > 0 && predator.state === 'SEARCH' ? 'back' : '';
    if ((btnSneak.dataset.sniff || '') !== cue) {
      if (cue) btnSneak.dataset.sniff = cue;
      else delete btnSneak.dataset.sniff;
    }
    hudText(sneakSubEl, player.gaspedCooldown > 0 ? 'terengah' :
      cue==='brace' ? 'tahan!' :
      cue==='wait' ? (player.moving ? 'berhenti' : 'tahan!') :
      cue==='hold' ? 'diam' : cue==='back' ? 'mundur' : player.sneaking ? 'senyap' : 'tahan');
  }

  function resetInputState() {
    dropAim();
    aimKeys.clear();
    sneakHeldBtn = false;
    sneakPointerId = null;
    sneakHeldKey = false;
    keysDown = {};
    stick.active = false;
    stick.pointerId = null;
    stick.dx = 0;
    stick.dy = 0;
    stick.movedMax = 0;
    player.sneaking = false;
    updateSneakState();
  }

  // ================= NEW RUN SETUP =================
  var wirePanel = document.getElementById('wire-panel');
  var wireReading = document.getElementById('wire-reading');
  var wireJoin = document.getElementById('wire-join');
  var relays = [], lineCount = 0, wasTracked = false;

  function resetPhones() {
    relays = [[81,739],[175,472],[430,798],[495,235],[805,552]].map(function (xy, i) {
      return {x:xy[0], y:xy[1], tag:String.fromCharCode(65+i), live:false, grace:0};
    });
    lineCount = 0;
    wasTracked = false;
    wirePanel.hidden = wireJoin.hidden = true;
  }

  function nearestPhone() {
    var near = null, closest = Infinity;
    for (var i=0;i<relays.length;i++) {
      var line=relays[i];
      if (line.live) continue;
      var d = Math.hypot(player.x-line.x,player.y-line.y);
      if (d<closest) {near=line;closest=d;}
    }
    return near;
  }

  function reachablePhone(line) {
    return line && Math.hypot(player.x-line.x,player.y-line.y) < 38 &&
      hasLineOfSight(player.x,player.y,line.x,line.y);
  }

  function joinPhone() {
    if (gameState !== 'playing' || pack?.t>0) return;
    var line=nearestPhone();
    if (!reachablePhone(line)) return;
    line.live=true;
    line.grace=5;
    lineCount++;
    window.Malam?.reply?.(1,getStereoPan(line.x,line.y));
    wasTracked = wasTracked || lineCount>=2;
    wireJoin.hidden=true;
    emitWave(line.x,line.y,154,210,36,'pebble',.78);
    notifyPredatorNoise(line.x,line.y,340,2,'ia mengikuti dering sambungan telepon.','phone');
    setWhisper(lineCount===1 ? 'suara operator di ujung sana hanya mengulang namamu. sambung satu telepon lagi.' :
      'jalur hidup. arah dan jarak pemburu muncul di atas. jangan biarkan dia mendekati kabel.', 'good', 4);
  }

  wireJoin.addEventListener('click', joinPhone);
  window.addEventListener('keydown',function(e) {
    if (!e.repeat && e.code==='KeyR') joinPhone();
  });

  function monitorPhones(dt) {
    // The creature tears through a live connection when it passes close to it.
    for (var i=0;i<relays.length;i++) {
      var line=relays[i];
      if (!line.live) continue;
      line.grace=Math.max(0,line.grace-dt);
      if (!line.grace && Math.hypot(predator.x-line.x,predator.y-line.y)<29 &&
          hasLineOfSight(predator.x,predator.y,line.x,line.y)) {
        line.live=false;
        lineCount--;
        setWhisper('kabel ' + line.tag + ' dicabut dari dalam gelap. ' +
          (lineCount<2 ? 'sambung lagi dari telepon mana saja.' : 'saluran cadangan masih hidup.'), 'alert',3.3);
      }
    }
    var next=nearestPhone(), nearby=reachablePhone(next);
    hudHidden(wirePanel,false);
    surveyFloor();
    answerEcho(dt);
    if (wirePanel.dataset.live!==String(lineCount>=2)) wirePanel.dataset.live=String(lineCount>=2);
    hudHidden(wireJoin,!nearby);
    if (nearby && wireJoin.dataset.line !== next.tag) {
      wireJoin.dataset.line=next.tag;
      wireJoin.textContent='SAMBUNG TELEPON '+next.tag+' [R]';
    }
    var target = lineCount>=2 ? predator : next;
    var dx=target.x-player.x,dy=target.y-player.y;
    var arrows = ['→','↘','↓','↙','←','↖','↑','↗'];
    var direction=arrows[(Math.round(Math.atan2(dy,dx)*4/Math.PI)+8)%8];
    var label=(lineCount>=2 ? 'PEMBURU' : 'TEL '+next.tag)+'  '+direction+' • '+
      Math.max(1,Math.round(Math.hypot(dx,dy)/14))+' M';
    var text='JALUR '+lineCount+(lineCount<2?'/2':'')+'  /  '+label;
    if(player.muster.active)text='DIAM • TAHAN NAPAS '+Math.floor(100*player.muster.silence/(player.plus?2.2:1.55))+'%';
    if (wireReading.textContent!==text) wireReading.textContent=text;
  }

  // Two crossings stay flooded until the sump wheel is turned. The surge is audible
  // even when crouched. Raised iron grilles remain an alternative in both states.
  var sump = {x:410,y:545}, well = {x:62,y:58};
  var crossings = [[190,627],[495,311],[805,627],[145,311],[495,627],[805,311]];
  var floorReading=document.getElementById('floor-reading'), pump=document.getElementById('pump');
  function submerged(i) {
    return !player.drained && (player.nightmare || (i+player.tide)%2===0);
  }
  function footing() {
    for(var i=0;i<crossings.length;i++) {
      var c=crossings[i];
      if(Math.abs(player.x-c[0])<50 && Math.abs(player.y-c[1])<52)
        return submerged(i)?'BANJIR':'BESI';
    }
    return 'BETON';
  }
  function nearPipe(p) {
    return Math.hypot(player.x-p.x,player.y-p.y)<43 && hasLineOfSight(player.x,player.y,p.x,p.y);
  }
  function turnWheel() {
    if(gameState!=='playing'||pack?.t>0)return;
    if(nearPipe(sump)&&!player.drained) {
      player.drained=true;
      player.drainStart=elapsedSec;
      window.Malam?.reply?.(3,getStereoPan(sump.x,sump.y));
      window.BunkerAudio?.playIronGroan(0,.85);
      emitWave(sump.x,sump.y,350,180,38,'water',.85);
      notifyPredatorNoise(sump.x,sump.y,player.nightmare?1100:570,3,'putaran pompa membangunkannya.','pump');
      setWhisper('air surut. ada tangga di sumur barat laut. dua gembok. dari bawah, seseorang ikut memutar roda.', 'alert',5);
    } else if(nearPipe(well)) {
      if(player.drained&&player.keys>=2&&(!player.nightmare||notesFoundCount>=2))triggerVictory('well');
      else setWhisper('kuras lewat pompa tengah. perlu dua kunci'+(player.nightmare?' dan dua arsip.':'.'),'alert',3);
    }
  }
  pump.addEventListener('click',turnWheel);
  window.addEventListener('keydown',function(e){if(!e.repeat&&e.code==='KeyF')turnWheel();});
  function answerEcho(dt){
    var reply=player.echoReply;
    if(!reply)return;
    reply.delay-=dt;
    if(reply.delay>0)return;
    var c=crossings[reply.i],pan=getStereoPan(c[0],c[1]),wet=submerged(reply.i);
    if(wet)window.BunkerAudio?.playWaterDrip(pan,reply.distance/420);
    else window.BunkerAudio?.playIronGroan(pan,.65-reply.distance/650);
    emitWave(c[0],c[1],55,110,14,wet?'water':'step',.5);
    player.echoReply=null;
  }
  // Once the first lock releases, a pressure wave sweeps the lower gallery.
  // A vent answers two quiet pulses. The metal ring is an audible predator lure.
  function soundAir(){
    var d=player.dive;
    if(!d||!d.flood)return;
    if(d.ready){
      d.air=Math.min(100,d.air+46);d.pulse=0;d.ready=false;d.vents++;d.reach=0;
      window.BunkerAudio?.playWaterDrip(-.25,.14);
      setWhisper('Gelembung pecah di bibir. Ada cukup udara untuk menyeberang.', 'good',2.8);
    }else if(d.pulse>0){
      d.bends++;d.reach=2;d.air=Math.max(0,d.air-7);
      notifyPredatorNoise(player.x,player.y,215,2,'Jari basah menirukan tepukanmu.', 'puddle');
      setWhisper('Yang menjawab lebih dulu itu dia. Tunggu sampai tulisan SERAP.', 'alert',3);
    }else{
      d.pulse=3.8;d.lure=d.rare||d.vents>0||chapter.haunted;
      setWhisper('Ada udara di pipa. Tepuk lagi saat muncul SERAP.', 'good',3.1);
    }
  }
  function advanceWater(dt){
    var d=player.dive;
    if(!d)return;
    d.reach=Math.max(0,d.reach-dt);
    if(player.keys&&!player.drained&&!player.muster.active)d.phase+=dt;
    var level=d.phase%(player.nightmare?14:17);
    var deep=!player.drained&&!player.muster.active&&player.keys>0&&
      (footing()==='BANJIR'||(player.y>130&&level>.75&&level<(player.nightmare?12:10)));
    if(deep!==d.flood){
      d.flood=deep;d.pulse=0;d.ready=false;
      if(deep){
        window.BunkerAudio?.playWaterDrip(.4,.3);
        setWhisper('Air menutup lorong. Tepuk sekali untuk cari udara, sekali lagi saat SERAP.', 'alert',4.1);
      }else if(d.air<70)setWhisper('Kepalaku di atas air lagi. Udara mengisi paru-paru.', 'good',2.5);
    }
    if(!deep){d.air=Math.min(100,d.air+dt*14);return;}
    if(d.pulse>0){
      d.pulse=Math.max(0,d.pulse-dt);
      if(!d.pulse)setWhisper('Gelembungnya lolos. Tepuk lagi untuk mencari kantong udara.', 'alert',2.4);
    }
    d.ready=d.pulse>0&&d.pulse<(d.lure?2:2.45);
    d.air=Math.max(0,d.air-dt*(player.nightmare?10:8.2)*(player.sneaking?.58:1));
    if(d.air<=0){
      player.lastNoiseType='flood';player.lastNoiseReason='Jari-jari keluar dari pipa ketika gelembung terakhirmu pecah.';
      triggerCapture();
    }
  }
  function drawDive(g){
    var d=player.dive;if(!d||!d.flood)return;
    var t=elapsedSec;
    g.save();
    g.fillStyle='rgba(8,55,74,.26)';g.fillRect(0,0,CANVAS_W,CANVAS_H);
    for(var j=0;j<16;j++){
      var x=(j*61+Math.sin(t+j)*9)%CANVAS_W;
      var y=CANVAS_H-((t*31+j*37)%CANVAS_H);
      g.beginPath();g.arc(x,y,1+j%3,0,5.3);g.strokeStyle='rgba(156,211,210,.39)';g.stroke();
    }
    g.translate((player.x-camX)*WORLD_SCALE,(player.y-camY)*WORLD_SCALE);
    if(d.pulse>0){
      var rad=13+d.pulse*9;
      // Fixed intake rim. The lure takes longer to reach the real intake.
      var intake=13+(d.lure?2:2.45)*9;
      g.strokeStyle='rgba(167,255,220,.66)';
      g.setLineDash([3,4]);g.beginPath();g.arc(0,0,intake,0,6.29);g.stroke();g.setLineDash([]);
      if(d.ready){
        g.lineWidth=2;g.beginPath();g.arc(0,0,intake,-Math.PI/2,Math.PI*(2*d.pulse/(d.lure?2:2.45)-.5));g.stroke();
        g.lineWidth=1;
      }
      g.strokeStyle=d.ready?'#a3f4c7':'#9da697';
      g.beginPath();g.arc(0,0,rad,0,6.29);g.stroke();
      for(var i=0;i<5;i++){
        var a=t*2+i*1.25;
        g.beginPath();g.arc(Math.cos(a)*rad,Math.sin(a)*rad,2.2,0,6.29);g.stroke();
      }
    }
    if(d.rare||d.reach>0||d.air<32){
      var face=corpseSprites[d.reach>0?1:0];
      g.translate(34+Math.sin(t*2)*8,40-d.reach*10);
      g.globalAlpha=d.reach>0?.82:.45;g.rotate(Math.sin(t*1.4)*.46);
      if(face)g.drawImage(face,-16,-21,32,40);
      g.strokeStyle='#a5aca2';
      for(var k=0;k<15;k++){
        g.beginPath();g.moveTo((k%2?1:-1)*(11+k%4),-11);
        g.quadraticCurveTo(Math.sin(t+k)*21,-22,Math.sin(t+k)*35,-54-k);g.stroke();
      }
    }
    g.restore();
  }
  function surveyFloor() {
    var goal=player.drained?well:sump;
    var angle=Math.atan2(goal.y-player.y,goal.x-player.x);
    var arrow=['→','↘','↓','↙','←','↖','↑','↗'][(8+Math.round(angle*4/Math.PI))%8];
    var floor=footing();
    var label=floor+' • '+(player.drained?'SUMUR':'POMPA')+' '+arrow+' '+Math.round(Math.hypot(player.x-goal.x,player.y-goal.y)/14)+' M';
    var d=player.dive;
    if(d?.flood){
      label='O₂ '+Math.ceil(d.air)+'% · '+(player.clapCd>0?'JEDA':d.ready?'SERAP • TEPUK':d.pulse>0?'TUNGGU':'TEPUK')+' · POMPA '+arrow;
    }else if(d&&d.air<99)label='O₂ '+Math.ceil(d.air)+'% ↑ · '+label;
    floorReading.classList.toggle('air-ready',!!d?.ready&&!player.clapCd);
    floorReading.classList.toggle('air-danger',!!d?.flood&&d.air<35&&!d.ready);
    if(label!==floorReading.textContent)floorReading.textContent=label;
    hudHidden(pump,!(nearPipe(well)||(!player.drained&&nearPipe(sump))));
    var command=nearPipe(well)?'BUKA SUMUR [F]':'KURAS • BERISIK [F]';
    if(!pump.hidden&&pump.textContent!==command)pump.textContent=command;
    if(floor!==player.floor) {
      player.floor=floor;
      if(floor==='BANJIR') {
        window.BunkerAudio?.playWaterDrip(0,.1);
        setWhisper('air setinggi lutut. tahan napas sebelum melangkah.', 'alert',2);
      } else if(floor==='BESI')window.BunkerAudio?.playIronGroan(0,.25);
    }
  }
  function paintPump(g){
    var still=window.NightOptions?.still||window.NightOptions?.gentle;
    var elapsed=player.drained?Math.max(0,elapsedSec-(player.drainStart??-2)):0;
    var turn=player.drained?(still?1:1-Math.pow(1-Math.min(1,elapsed/1.45),3)):0;
    var rim=player.drained?'#88c8ba':'#d79653';
    // Return pipe with a flanged collar. The sight glass drops with pressure.
    g.fillStyle='#242f2e';g.fillRect(-38,-6,74,12);
    g.fillStyle='#82735a';g.fillRect(-38,-4,74,4);
    g.fillStyle='#b4a784';g.fillRect(-38,-4,74,1.2);
    for(var d=-1;d<=1;d+=2){
      g.fillStyle='#473b31';g.fillRect(d*27-3,-10,6,20);
      g.fillStyle='#a8a48b';g.fillRect(d*27-2,-8,1.7,16);
    }
    g.fillStyle='#1f2827';g.fillRect(22,-27,11,25);
    g.strokeStyle='#b6986a';g.lineWidth=1.5;g.strokeRect(22,-27,11,25);
    g.fillStyle='#68acb4';g.fillRect(24,-5,7,-18*(1-turn)-2);
    g.fillStyle='#cce6cb';g.fillRect(24,-7-18*(1-turn),7,1.5);
    for(var mark=0;mark<4;mark++)g.fillRect(22,-10-mark*4,3,1);
    g.fillStyle='#081211';g.beginPath();g.arc(0,0,19,0,6.29);g.fill();
    g.strokeStyle='#654835';g.lineWidth=6;g.stroke();
    g.strokeStyle=rim;g.lineWidth=2;g.beginPath();g.arc(0,-1,19,0,6.29);g.stroke();
    g.save();g.rotate(turn*7.7);
    for(var spoke=0;spoke<6;spoke++){
      g.rotate(Math.PI/3);g.fillStyle='#63584a';g.fillRect(4,-2,15,4);
      g.fillStyle=rim;g.fillRect(3,-1.8,15,1.4);g.fillRect(18,-1.4,3,3);
    }
    g.fillStyle='#9a3522';g.fillRect(-3,-22,6,10);
    g.fillStyle='#ffe7a9';g.fillRect(-2,-22,4,4);
    g.fillStyle='#ac946a';g.beginPath();
    for(var k=0;k<6;k++)g.lineTo(Math.cos(k*Math.PI/3)*6,Math.sin(k*Math.PI/3)*6);
    g.fill();g.fillStyle='#2a2421';g.fillRect(-3,-1,6,2);g.restore();
    // Fingers under the grating let go in sequence after the wheel winds down.
    if(player.drained&&elapsed<2.2&&!still){
      g.lineCap='round';
      for(var j=0;j<4;j++){
        var grip=Math.max(0,Math.sin(Math.PI*Math.min(1,elapsed/(1.42+j*.25))));
        g.strokeStyle='#937b66';g.lineWidth=3.3;g.beginPath();g.moveTo(-12+j*4,18);
        g.quadraticCurveTo(-14+j*4,18-13*grip,-10+j*4,19-10*grip);g.stroke();
      }
    }
  }
  function paintDrainage(sctx) {
    sctx.save();
    crossings.forEach(function(c,i){
      if(Math.hypot(player.x-c[0],player.y-c[1])>185)return;
      var wet=submerged(i);
      sctx.save();sctx.translate(c[0],c[1]);
      if(wet){
        var wash=sctx.createRadialGradient(0,0,6,0,0,60);
        wash.addColorStop(0,'rgba(35,83,97,.55)');wash.addColorStop(1,'rgba(35,83,97,0)');
        sctx.fillStyle=wash;sctx.fillRect(-48,-60,96,120);
      } else {
        sctx.fillStyle='rgba(55,46,36,.36)';sctx.fillRect(-46,-52,92,104);
      }
      for(var j=0;j<23;j++){
        sctx.fillStyle=wet?'rgba(132,202,211,.35)':'rgba(176,156,114,.22)';
        sctx.globalAlpha=wet?Math.sin(Math.PI*j/23):1;
        sctx.fillRect(wet?-33+Math.sin(elapsedSec*2+j*12)*12:-44,j*4.5-51,wet?9+(j*7)%50:88,1);
      }
      sctx.globalAlpha=1;
      // Water-depth staff bolted to the edge of each crossing. Rust preserves the former high-water mark.
      sctx.save();sctx.translate(i%2?33:-33,-16);
      sctx.fillStyle='#0a1516';sctx.fillRect(-7,-19,14,51);
      sctx.fillStyle='#937052';sctx.fillRect(-6,-19,12,48);
      sctx.fillStyle='#bdb395';sctx.fillRect(-4,-18,8,46);
      for(var tick=0;tick<12;tick++){
        sctx.fillStyle=tick<4?'#88392c':'#313130';
        sctx.fillRect(-4,-15+tick*3.5,tick%3===0?8:4,1.8);
      }
      sctx.fillStyle='#201a14';sctx.fillRect(-1,-18,2,2);sctx.fillRect(-1,25,2,2);
      sctx.fillStyle='#793a29';sctx.fillRect(-8,-5,16,2);
      if(wet){
        var tideY=-3+Math.sin(elapsedSec*2+i)*4;
        sctx.fillStyle='rgba(33,74,85,.8)';sctx.fillRect(-7,tideY,14,31-tideY);
        sctx.fillStyle='#88bebf';sctx.fillRect(-10,tideY,20,1.5);
      }
      sctx.restore();

      if(wet&&player.moving&&Math.hypot(player.x-c[0],player.y-c[1])<55){
        sctx.strokeStyle='#80a3aa';sctx.beginPath();sctx.ellipse(player.x-c[0],player.y-c[1],(elapsedSec%1)*35,(elapsedSec%1)*18,0,0,6.29);sctx.stroke();
      }
      sctx.restore();
    });
    [sump,well].forEach(function(v,i){
      if(Math.hypot(player.x-v.x,player.y-v.y)>160 || !hasLineOfSight(player.x,player.y,v.x,v.y))return;
      sctx.save();sctx.translate(v.x,v.y);
      sctx.fillStyle='#040705';sctx.strokeStyle=player.drained?'#81b2ad':'#c28b59';sctx.lineWidth=2;
      sctx.beginPath();sctx.arc(0,0,16,0,6.29);sctx.fill();sctx.stroke();
      if(i){
        sctx.fillStyle=sctx.strokeStyle;
        [-7,6].forEach(function(x){sctx.fillRect(x,-13,2,26);});
        for(var j=-9;j<=10;j+=6)sctx.fillRect(-7,j,13,2);
        // Each recovered key opens a real shackle on the ladder.
        for(var lock=0;lock<2;lock++){
          var x=lock?12:-12,loose=player.keys>lock;
          sctx.strokeStyle='#b8b191';sctx.lineWidth=2;
          sctx.beginPath();sctx.arc(x+(loose?3:0),-3,4,Math.PI,6.29);sctx.stroke();
          sctx.fillStyle=loose?'#668d7f':'#be8544';sctx.fillRect(x-5,-3,10,10);
          sctx.fillStyle='#211b10';sctx.fillRect(x-1,-1,2,5);
        }
      }else{
        paintPump(sctx);
      }
      sctx.restore();
    });
    sctx.restore();
  }
  function setupRun() {
    window.Malam?.begin();
    chapter.reset();
    resetTread();
    pack=window.Malam?.easy&&!hardMode?{ready:true,t:0,loose:0,run:0,side:1}:null;
    restoreStoneButton();
    player.dive={air:100,seal:false,phase:0,flood:false,pulse:0,warning:false,vents:0,
      ready:false,lure:false,reach:0,bends:0,rare:Math.random()<.16};
    Object.assign(player,{drained:false,drainStart:null,echoReply:null,tide:Math.floor(Math.random()*2),floor:'',nightmare:!!window.Malam?.nightmare});
    resetPhones();
    clearPoints();
    waves = [];
    pebblesFlying = [];
    echoApparitions = [];
    elapsedSec = 0;
    captureElapsed = 0;
    captureLungeStarted = false;
    currentTension = 0;
    whisperTimer = 0;
    metaReturnTimer = 0;
    falseCueTimer = 15 + Math.random() * 11;
    ironGroanTimer = 22 + Math.random() * 14;
    micSpikeFlash = 0;
    loudEchoCount = 0;
    notesFoundCount = 0;

    var shell = document.getElementById('phone-shell');
    if (shell) shell.classList.remove('shake-light', 'shake-heavy');

    for (var di = 0; di < WATER_DRIPS.length; di++) {
      WATER_DRIPS[di].timer = WATER_DRIPS_INIT[di] || 2.5;
    }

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
    player.breath = 1.0;
    player.gaspedCooldown = 0;
    player.keys = 0;
    player.silentKeys = 0;
    player.muster={seen:false,active:false,age:0,silence:0,turned:false,passed:false,voiced:false};
    player.metalPing = 0;
    player.pipe=null;
    Object.assign(player,{plus:!!window.Malam?.plus,mimic:null,loudHabit:0,checked:0,tricked:0});
    player.maxPebbles = hardMode ? 2 : 3;
    player.pebbles = player.maxPebbles;
    player.pebbleRecharge = 0;
    player.clapCd = 0;
    player.sonarCd = 0;
    player.pebbleCd = 0;
    player.stepTimer = 0;
    player.walk=0;player.weight=0;
    player.lastNoiseReason = 'suara langkahmu menariknya di gelap.';
    player.lastNoiseType = 'step';

    resetInputState();

    // Pick 3 well-separated keys
    var pool = KEY_CANDIDATES.slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    keysList = [];
    for (var k = 0; k < 3; k++) {
      keysList.push({ x: pool[k].x, y: pool[k].y, sector: pool[k].sector, collected: false });
    }

    notesList = LORE_NOTES.map(function (n) {
      return { id: n.id, x: n.x, y: n.y, title: n.title, text: n.text, collected: false };
    });
    renderArsipList();
    if (hudNotesPip) hudNotesPip.hidden = true;

    gravelList = GRAVEL_SPOTS.map(function (g) {
      return { x: g.x, y: g.y, cooldown: 0 };
    });

    // Spawn predator far in NE sector
    predator.x = 805;
    predator.y = 175;
    predator.angle = Math.PI;
    predator.inhale=0;predator.sniffRest=0;predator.scentLost=0;
    predator.windup=predator.turnRest=0;
    predator.state = 'PATROL';
    predator.patrolNode = 9;
    predator.targetX = NAV_NODES[9].x;
    predator.targetY = NAV_NODES[9].y;
    predator.path = computePath(predator.x, predator.y, predator.targetX, predator.targetY);
    predator.searchTimer = 0;
    predator.graceTimer = hardMode ? 2.2 : 3.6;
    predator.sniffTimer = 2.4;
    predator.scrapeTimer = 1.6;
    predator.stepRippleTimer = 0.45;
    predator.alertCooldown = 0;
    predator.vocalCooldown = 2.5;
    predator.echoAlertFlash = 0;

    camX = player.x - (CANVAS_W / WORLD_SCALE) * 0.5;
    camY = player.y - (CANVAS_H / WORLD_SCALE) * 0.48;

    currentBpm = 64;
    heartTimer = 0.85;
    heartBeatFlash = 0;
    if (heartDot) heartDot.classList.remove('beat');
    if (hudBpmBox) hudBpmBox.classList.remove('high');

    hudKeys.textContent = '0/3';
    window.Malam?.gauge?.(hudKeys, 0);
    hudKeysBox.classList.remove('unlocked');
    updateSneakState();
    updateMicHudVisibility();
    modalPause.hidden = true;
    metaReturnOverlay.hidden = true;
    screenGameOver.hidden = true;
    screenVictory.hidden = true;
    screenStart.hidden = true;
    setGameplayHudVisible(true);

    document.title = 'GEMA [0/3] — Sektor IV';
    setWhisper(player.plus?'Uji tiap kunci. Dekati, tekan TEPUK, lalu ambil.':'Cari 3 kunci. Tahan DIAM, ketuk TEPUK dengan jari lain. Tunggu panah PIPA.',null,6);

    // Gentle starting echo so the player immediately sees the damp 1942 concrete around them
    emitWave(player.x, player.y, 188, 215, 86, 'clap', 0.95);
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
    lastFrameTime = performance.now();
  }

  // ================= UPDATE SIMULATION =================
  function updatePlayer(dt) {
    var ix = 0;
    var iy = 0;
    if (keysDown.ArrowUp || keysDown.KeyW) iy -= 1;
    if (keysDown.ArrowDown || keysDown.KeyS) iy += 1;
    if (keysDown.ArrowLeft || keysDown.KeyA) ix -= 1;
    if (keysDown.ArrowRight || keysDown.KeyD) ix += 1;
    if (!ix && !iy && window.NightStick) { ix = window.NightStick.x; iy = window.NightStick.y; }

    if (stick.active && (Math.abs(stick.dx) > 0.08 || Math.abs(stick.dy) > 0.08)) {
      ix = stick.dx;
      iy = stick.dy;
    }

    var mag = Math.hypot(ix, iy);
    if (mag > 1) { ix /= mag; iy /= mag; mag = 1; }

    // Breath stamina management while holding TAHAN NAPAS
    if (player.gaspedCooldown > 0) {
      player.gaspedCooldown = Math.max(0, player.gaspedCooldown - dt);
      if (player.gaspedCooldown === 0) updateSneakState();
    }

    if (player.sneaking) {
      var drainRate = (hardMode ? (1 / 5.6) : pack ? (1 / 8.3) : (1 / 7.2))*(footing()==='BANJIR'?1.35:1)*(player.nightmare?1.2:1);
      player.breath = Math.max(0, player.breath - drainRate * dt);
      if (player.breath <= 0) {
        // Forced involuntary gasp!
        player.sneaking = false;
        player.gaspedCooldown = 2.0;
        updateSneakState();
        emitWave(player.x, player.y, 195, 220, 48, 'voice', 0.78);
        if (window.BunkerAudio) {
          window.BunkerAudio.playBreathGasp();
          window.BunkerAudio.vibrate([35, 25, 45], 'light');
        }
        setWhisper('paru-parumu habis napas — tarikan napas keras menggema di lorong.', 'alert', 3.0);
        notifyPredatorNoise(
          player.x, player.y, 310, 2,
          'kamu kehabisan napas saat menahannya terlalu lama, dan ia mendengarmu terengah.',
          'breath'
        );
      }
    } else {
      player.breath = Math.min(1.0, player.breath + 0.30 * dt);
    }

    advanceWater(dt);
    if(gameState!=='playing')return;
    var baseSpeed = (player.sneaking ? 34 : 84)*(footing()==='BANJIR'?.68:1);
    player.vx = ix * baseSpeed;
    player.vy = iy * baseSpeed;
    player.moving = mag > 0.12;

    var pxBefore=player.x,pyBefore=player.y;
    if (player.moving) {
      player.angle = Math.atan2(iy, ix);
      player.x += player.vx * dt;
      player.y += player.vy * dt;
      circleRectResolve(player);
    }
    var travelled=Math.hypot(player.x-pxBefore,player.y-pyBefore);
    player.weight+=((travelled>.03?1:0)-player.weight)*Math.min(1,dt*14);
    player.walk=(player.walk+travelled*Math.PI/(player.sneaking?22:34))%(Math.PI*2);

    player.metalPing = Math.max(0, player.metalPing - dt);
    updatePipe(dt);
    updateImitation(dt);
    if (player.clapCd > 0) player.clapCd = Math.max(0, player.clapCd - dt);
    if (player.sonarCd > 0) player.sonarCd = Math.max(0, player.sonarCd - dt);
    if (player.pebbleCd > 0) player.pebbleCd = Math.max(0, player.pebbleCd - dt);

    if (player.pebbles < player.maxPebbles) {
      player.pebbleRecharge -= dt;
      if (player.pebbleRecharge <= 0) {
        player.pebbles++;
        player.pebbleRecharge = player.pebbles < player.maxPebbles ? (hardMode ? 22 : 16) : 0;
      }
    }

    var inPuddle = footing()==='BANJIR';
    for (var d = 0; d < WATER_DRIPS.length; d++) {
      if (Math.hypot(player.x - WATER_DRIPS[d].x, player.y - WATER_DRIPS[d].y) < WATER_DRIPS[d].r) {
        inPuddle = true;
        break;
      }
    }

    if (player.moving && travelled>.03) {
      player.stepTimer -= dt;
      if (player.stepTimer <= 0) {
        footfall(player.sneaking?'KAIN':inPuddle?'AIR':footing());
        if (player.sneaking) {
          player.stepTimer = 0.68;
          emitWave(player.x, player.y, 44, 130, 18, 'step', 0.42);
          if (window.BunkerAudio) window.BunkerAudio.playFootstep(true, false);
        } else {
          player.stepTimer = 0.42;
          var rippleR = inPuddle ? 105 : 68;
          emitWave(player.x, player.y, rippleR, 175, inPuddle ? 30 : 22, inPuddle ? 'water' : 'step', 0.62);
          if (window.BunkerAudio) window.BunkerAudio.playFootstep(false, inPuddle);

          if(!inPuddle && footing()==='BESI') {
            window.BunkerAudio?.playIronGroan(0,.4);
            notifyPredatorNoise(player.x,player.y,330,2,'kisi besi bergetar. ia mendengarmu.','step');
          } else if (inPuddle) {
            notifyPredatorNoise(
              player.x, player.y, 270, 2,
              'kecipak genangan air di bawah kakimu memecah sunyi lorong beton.',
              'puddle'
            );
            setWhisper('kecipak air. tahan napas saat melintasi genangan.', 'alert', 2.4);
          } else {
            notifyPredatorNoise(
              player.x, player.y, 152, 1,
              'derap langkah kakimu terdengar di lorong beton yang sempit.',
              'step'
            );
          }
        }
      }
    } else {
      player.stepTimer = 0.12;
    }

    march(dt);
    // Collect Keys
    for (var k = 0; k < keysList.length; k++) {
      var key = keysList[k];
      if (!key.collected && Math.hypot(player.x - key.x, player.y - key.y) < 26) {
        if(player.plus&&!key.verified){
          if(whisperTimer<.45||!key.advised)setWhisper('Tepuk pelan di sini untuk memastikan kunci asli.', 'alert',2.5);
          key.advised=true;
          continue;
        }
        player.mimic=null;
        player.pipe=null;
        key.collected = true;
        player.keys++;
        if (player.keys === 1) window.WarungIndieSDK?.achieve?.('gema-key');
        if (player.keys > stats.bestKeys) {
          stats.bestKeys = player.keys;
          saveStats(stats);
        }

        hudKeys.textContent = player.keys + '/3';
    window.Malam?.gauge?.(hudKeys, player.keys/3);
        // A steady hand muffles the metal. The last key still opens the gate.
        var muffled = player.sneaking;
        if (muffled) player.silentKeys++;
        if (!muffled) {
          emitWave(key.x, key.y, 118, 210, 40, 'pebble', 0.78);
          notifyPredatorNoise(key.x, key.y, 285, 2, 'denting kunci baja membocorkan posisimu.', 'key');
        }
        if (window.BunkerAudio) {
          if (!muffled) window.BunkerAudio.playKeyPickup();
          window.BunkerAudio.vibrate([25, 35, 35]);
        }

        if (player.keys >= 3) {
          hudKeysBox.classList.add('unlocked');
          document.title = 'GEMA [3/3] — Gerbang Baja Terbuka';
          if (window.BunkerAudio) window.BunkerAudio.playExitUnlock();
          paintExitCluster();
          setWhisper('gerbang timur laut berderit. pancing dia menjauh dengan batu.', 'good', 5.0);
          notifyPredatorNoise(EXIT_GATE.x, EXIT_GATE.y, 340, 2, 'gerbang baja berderit. ia menunggu di pintu keluar.', 'gate');
        } else {
          document.title = 'GEMA [' + player.keys + '/3] — Sektor IV';
          if(!player.tread?.duet)setWhisper('Kunci ' + player.keys + '/3. ' + (muffled ?
            (player.keys===1?'Di gagangnya ada bekas las Bapak. Air mulai naik.':'Tak ada bunyi. Tapi di ujung lorong sepatu Bapak masih jalan.') :
            'Besi berdenting! Tahan DIAM saat memungut kunci berikutnya.'), muffled ? 'good' : 'alert', 4.2);
        }
      }
    }

    // Collect Tattered 1942 Notes (silent lore pickup)
    for (var ni = 0; ni < notesList.length; ni++) {
      var note = notesList[ni];
      if (!note.collected && Math.hypot(player.x - note.x, player.y - note.y) < 26) {
        note.collected = true;
        notesFoundCount++;
        renderArsipList();
        if (hudNotesPip) hudNotesPip.hidden = false;
        if (window.BunkerAudio) window.BunkerAudio.playPaperRustle();
        setWhisper(note.title + ': "' + note.text + '"', 'good', 6.5);
      }
    }

    // Collect Gravel Refills
    for (var g = 0; g < gravelList.length; g++) {
      var gr = gravelList[g];
      if (gr.cooldown > 0) {
        gr.cooldown -= dt;
      } else if (player.pebbles < player.maxPebbles && Math.hypot(player.x - gr.x, player.y - gr.y) < 24) {
        player.pebbles++;
        gr.cooldown = 32;
        if (window.BunkerAudio) window.BunkerAudio.playFootstep(true, false);
        setWhisper('memungut kerikil dingin dari lantai (+1 batu).', 'good', 2.2);
      }
    }

    // Check Exit Blast Gate
    var distExit = Math.hypot(player.x - EXIT_GATE.x, player.y - EXIT_GATE.y);
    if (distExit < EXIT_GATE.r) {
      if (player.keys >= 3) {
        triggerVictory();
      } else if (whisperTimer <= 0.4) {
        setWhisper('gerbang baja terkunci rapat. kurang ' + (3 - player.keys) + ' kunci lagi.', 'alert', 2.8);
      }
    }
  }

  function updatePebbles(dt) {
    for (var i = pebblesFlying.length - 1; i >= 0; i--) {
      var p = pebblesFlying[i];
      p.life -= dt;
      // The metal clasp springs open after the stone has settled. Unlike a
      // rolling stone it rings in place, after the player has time to move.
      if(p.settled){
        if(p.life<=0){
          var pan=getStereoPan(p.x,p.y);
          window.BunkerAudio?.playPebbleClatter(pan,.74);
          emitWave(p.x,p.y,156,195,46,'pebble',.89);
          notifyPredatorNoise(p.x,p.y,p.roll?225:470,3,'','pebble');
          var heard=Math.hypot(predator.x-p.x,predator.y-p.y)<=(p.roll?225:470)*(hardMode?1.24:1);
          if(heard)paintPredatorEcho(predator.x,predator.y,predator.angle,.82);
          setWhisper(heard?'Kaitnya lepas. Langkah itu berbalik ke gelang.':'Kaitnya lepas. Tak ada langkah yang menjawab.', 'good',2.3);
          pebblesFlying.splice(i,1);
        }
        continue;
      }
      // Move at most one stone radius per axis, even at 20 Hz. A
      // diagonal rebound tests Y from the X we actually reached.
      var substeps = Math.max(1, Math.ceil(Math.max(Math.abs(p.vx), Math.abs(p.vy)) * dt / 4));
      var hitX = false, hitY = false;
      for (var j = 0; j < substeps; j++) {
        var nx = p.x + p.vx * dt / substeps;
        if (stoneBlocked(nx, p.y)) { p.vx *= -.48; hitX = true; }
        else p.x = nx;
        var ny = p.y + p.vy * dt / substeps;
        if (stoneBlocked(p.x, ny)) { p.vy *= -.48; hitY = true; }
        else p.y = ny;
      }

      p.vx *= Math.pow(0.28, dt);
      p.vy *= Math.pow(0.28, dt);
      addPoint(p.x, p.y, 'pebble', 0.30, 1.8);

      if(p.roll&&!p.skipped&&(p.life<=.49||hitX||hitY)){
        p.skipped=true;
        emitWave(p.x,p.y,71,165,32,'pebble',.51);
        window.BunkerAudio?.playPebbleClatter(getStereoPan(p.x,p.y),.77);
        notifyPredatorNoise(p.x,p.y,146,3,'','pebble');
      }
      if (p.life <= 0 || Math.hypot(p.vx, p.vy) < 28) {
        emitWave(p.x, p.y, p.roll?104:185, 225, 62, 'pebble', p.roll?.64:.92);
        var distToPlayer = Math.hypot(p.x - player.x, p.y - player.y);
        if (window.BunkerAudio) {
          window.BunkerAudio.playPebbleClatter(getStereoPan(p.x, p.y), p.roll?.55:Math.min(1, distToPlayer / 380));
        }
        notifyPredatorNoise(p.x,p.y,p.roll?225:470,3,'','pebble');
        if(p.bracelet){p.settled=true;p.life=1.65;continue;}
        pebblesFlying.splice(i, 1);
      }
    }
  }

  function updateWaves(dt) {
    for (var i = waves.length - 1; i >= 0; i--) {
      var w = waves[i];
      w.prevRadius = w.radius;
      w.radius += w.speed * dt;

      // Reveal real damp concrete walls & floors inside expanding wave front!
      stampEchoMask(w);

      for (var r = 0; r < w.rays.length; r++) {
        var ray = w.rays[r];
        if (!ray.done && ray.dist <= w.radius) {
          ray.done = true;
          addPoint(ray.x, ray.y, ray.kind, w.lifeScale, w.colorType === 'sonar' ? 2.1 : 1.6);
        }
      }

      if (gameState === 'playing') {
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

        for (var ni = 0; ni < notesList.length; ni++) {
          var nt = notesList[ni];
          if (!nt.collected && !w.paintedNotes[ni]) {
            var nd = Math.hypot(nt.x - w.x, nt.y - w.y);
            if (nd <= w.radius && nd <= w.maxRadius && hasLineOfSight(w.x, w.y, nt.x, nt.y)) {
              w.paintedNotes[ni] = true;
              paintNoteCluster(nt.x, nt.y);
            }
          }
        }

        if (!w.paintedExit) {
          var ed = Math.hypot(EXIT_GATE.x - w.x, EXIT_GATE.y - w.y);
          if (ed <= w.radius && ed <= w.maxRadius && hasLineOfSight(w.x, w.y, EXIT_GATE.x, EXIT_GATE.y)) {
            w.paintedExit = true;
            paintExitCluster();
          }
        }

        if (w.colorType === 'sonar' || w.colorType === 'clap') {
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

        if (!w.paintedPredator && w.colorType !== 'predator') {
          var pd = Math.hypot(predator.x - w.x, predator.y - w.y);
          if (pd <= w.radius && pd <= w.maxRadius && hasLineOfSight(w.x, w.y, predator.x, predator.y)) {
            w.paintedPredator = true;
            paintPredatorEcho(predator.x, predator.y, predator.angle, w.colorType === 'sonar' ? 1.15 : 0.85);
          }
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
    if (predator.echoAlertFlash > 0) predator.echoAlertFlash = Math.max(0, predator.echoAlertFlash - dt * 0.7);

    if(answerTread(dt))return;
    var distToPlayer = Math.hypot(predator.x - player.x, predator.y - player.y);
    var pan = getStereoPan(predator.x, predator.y);
    var sp = getSpatialCoords(predator.x, predator.y);

    // On Easy the last key still leaves a narrow lead on dry ground.
    // Water remains dangerous and losing him requires a turn or a decoy.
    var keyBoost = 1 + player.keys * (hardMode ? .1 : pack ? .03 : .065);
    var hardMult = hardMode ? 1.2 : pack ? .74 : 1.0;

    // First faint breath: stop to sample the air. Loud noise bypasses this
    // hesitation. A player who crouches in time can let the sniff pass.
    predator.sniffRest=Math.max(0,predator.sniffRest-dt);
    predator.scentLost=Math.max(0,predator.scentLost-dt);
    predator.turnRest=Math.max(0,predator.turnRest-dt);
    if(predator.windup>0 && predator.state==='HUNT'){
      var rotateBy=predator.heardAngle-predator.angle;
      predator.angle+=Math.atan2(Math.sin(rotateBy),Math.cos(rotateBy))*Math.min(1,dt/predator.windup);
      predator.windup=Math.max(0,predator.windup-dt);
      if(predator.windup>0&&distToPlayer>32)return;
    }
    if(predator.state==='HUNT'||predator.graceTimer>0)predator.inhale=0;
    var sampled=false;
    if(predator.inhale>0){
      predator.inhale=Math.max(0,predator.inhale-dt);
      if(predator.inhale>0)return;
      sampled=true;
      if(player.sneaking&&!player.moving){
        predator.state='SEARCH';predator.searchTimer=1.2;predator.path=[];
        predator.scentLost=1.2;
        // A dry rasp marks the head turning away. One short-lived echo
        // records this position only. Never keep tracking a moving target.
        var side=predator.angle>0?-1:1;
        spawnEchoApparition(predator.x,predator.y,predator.angle,1.2,false);
        var lostEcho=echoApparitions[echoApparitions.length-1];
        lostEcho.turn=predator.angle+side*1.42;
        lostEcho.exhale=true;
        predator.angle=lostEcho.turn;
        window.BunkerAudio?.vibrate(18);
        setWhisper('Ia kehilangan jejak. Mundur pelan selagi ia menoleh.', 'good',1.6);
      }
    }
    // Close-range breathing sense
    // The player can slip away during the search, but a collision or fresh
    // noise still gives them away. Moving on the sniff beat breaks stealth.
    var breathRange=predator.scentLost>0?28:sampled?74:player.sneaking?28:74;
    if (predator.graceTimer <= 0 && distToPlayer < breathRange && hasLineOfSight(predator.x, predator.y, player.x, player.y)) {
      if (!player.sneaking || player.moving) {
        if(predator.state!=='HUNT'&&!predator.sniffRest&&distToPlayer>32){
          predator.inhale=hardMode?.4:window.Malam?.easy?.95:.68;
          predator.sniffRest=4;
          predator.angle=Math.atan2(player.y-predator.y,player.x-predator.x);
          window.BunkerAudio?.playPredatorSniff(pan,.9,sp.x,sp.z);
          paintPredatorEcho(predator.x,predator.y,predator.angle,.76);
          setWhisper('Dia mengendus! Berhenti dan tahan DIAM.', 'alert',1.45);
          return;
        }
        if(sampled){
          spawnEchoApparition(predator.x,predator.y,predator.angle,.56,false);
          var bite=echoApparitions[echoApparitions.length-1];
          bite.turn=Math.atan2(player.y-predator.y,player.x-predator.x);
          bite.pounce=true;
          setWhisper(player.sneaking?'Sepatumu bergeser! Belok di tikungan!':'Napasmu tercium! Cepat belok!', 'alert',1.5);
        }
        if (predator.state !== 'HUNT') {
          player.lastNoiseReason = player.sneaking
            ? 'telapak sepatumu bergeser waktu ia mengendus.'
            : 'suara napasmu terdengar jelas dari jarak sedekat itu.';
          player.lastNoiseType = player.sneaking ? 'shuffle' : 'breath';
        }
        predator.state = 'HUNT';
        predator.targetX = player.x;
        predator.targetY = player.y;
        predator.path = [{ x: player.x, y: player.y }];
      }
    }

    var speed = 48;
    if (predator.state === 'PATROL') speed = 46 * keyBoost * hardMult;
    else if (predator.state === 'INVESTIGATE') speed = 78 * keyBoost * hardMult;
    else if (predator.state === 'HUNT') speed = 104 * keyBoost * hardMult;
    else if (predator.state === 'SEARCH') speed = 0;

    if (predator.state === 'SEARCH') {
      predator.searchTimer -= dt;
      predator.angle += Math.sin(elapsedSec * 4.5) * 1.9 * dt;
      if (predator.searchTimer <= 0) {
        predator.state = 'PATROL';
        pickNextPatrolTarget();
      }
    } else {
      if (!predator.path || predator.path.length === 0) {
        if (predator.state === 'PATROL') {
          pickNextPatrolTarget();
        } else {
          predator.state = 'SEARCH';
          predator.searchTimer = hardMode ? 2.2 : 2.9;
          if (distToPlayer < 340 && window.BunkerAudio) {
            window.BunkerAudio.playPredatorSniff(pan, Math.max(0.2, 1 - distToPlayer / 350), sp.x, sp.z);
          }
          if (distToPlayer < 175) {
            paintPredatorEcho(predator.x, predator.y, predator.angle, 0.72);
          }
        }
      } else {
        var wp = predator.path[0];
        var dx = wp.x - predator.x;
        var dy = wp.y - predator.y;
        var d = Math.hypot(dx, dy);
        if (d < (predator.path.length > 1 ? 2.8 : 16)) {
          predator.path.shift();
        } else {
          predator.angle = Math.atan2(dy, dx);
          const distance = Math.min(d,speed*dt);
          predator.x += (dx / d) * distance;
          predator.y += (dy / d) * distance;
          circleRectResolve(predator);
        }
      }
    }

    // 3D HRTF binaural sniffing, wet footsteps, claw scrapes & 3-formant vocal groans
    // Sample the barrier only on a sound beat. His heel remains audible,
    // while the scuff and the wet breath return when he clears the doorway.
    const beat=predator.sniffTimer<=dt||predator.vocalCooldown<=0||
      predator.scrapeTimer<=dt||predator.stepRippleTimer<=dt;
    const behindWall=beat&&distToPlayer<380&&!hasLineOfSight(predator.x,predator.y,player.x,player.y);
    predator.sniffTimer -= dt;
    if (predator.sniffTimer <= 0) {
      predator.sniffTimer = (predator.state === 'HUNT' ? 1.15 : (predator.state === 'SEARCH' ? 1.25 : 2.8)) + Math.random() * 0.9;
      if (distToPlayer < 380 && window.BunkerAudio) {
        window.BunkerAudio.playPredatorSniff(pan, Math.max(0.14, 1 - distToPlayer / 400), sp.x, sp.z, behindWall);
      }
    }

    if (predator.vocalCooldown <= 0 && distToPlayer < 245 && (predator.state === 'HUNT' || predator.state === 'SEARCH' || distToPlayer < 165)) {
      predator.vocalCooldown = (predator.state === 'HUNT' ? 3.8 : 5.4) + Math.random() * 2.2;
      if (window.BunkerAudio) {
        var vocalType = (distToPlayer < 125 && predator.state !== 'HUNT') ? 'whisper_close' : 'guttural_groan';
        var vInten = Math.max(0.35, Math.min(1.0, 1 - distToPlayer / 285));
        window.BunkerAudio.playVocalHorror(vocalType, sp.x, 0, sp.z, vInten*(behindWall?.55:1));
      }
    }

    predator.scrapeTimer -= dt;
    if (predator.scrapeTimer <= 0 && predator.state !== 'SEARCH') {
      predator.scrapeTimer = (predator.state === 'HUNT' ? 0.58 : 1.75) + Math.random() * 0.55;
      if (distToPlayer < 370 && window.BunkerAudio) {
        window.BunkerAudio.playPredatorScrape(pan, Math.max(0.1, 1 - distToPlayer / 390),behindWall);
      }
    }

    predator.stepRippleTimer -= dt;
    if (predator.stepRippleTimer <= 0 && predator.state !== 'SEARCH') {
      predator.stepRippleTimer = predator.state === 'HUNT' ? 0.34 : 0.78;
      if (distToPlayer < 300) {
        if (window.BunkerAudio) {
          window.BunkerAudio.playPredatorStep(sp.x, sp.z, Math.max(0.15, 1 - distToPlayer / 320), predator.state === 'HUNT',behindWall);
        }
        if (distToPlayer < 250) {
          emitWave(predator.x, predator.y, predator.state === 'HUNT' ? 84 : 50, 175, 16, 'predator', 0.45);
          if (distToPlayer < 135 && !behindWall && !(sampled && predator.state==='HUNT')) {
            paintPredatorEcho(predator.x, predator.y, predator.angle, 0.52);
          }
        }
      }
    }

    var catchDist = (player.sneaking && !player.moving) ? 18 : 24;
    if (predator.graceTimer <= 0 && distToPlayer < catchDist &&
        hasLineOfSight(predator.x,predator.y,player.x,player.y)) {
      if (player.sneaking && !player.moving && predator.state === 'PATROL') {
        player.lastNoiseReason = 'kamu tak bersuara. tapi bahumu menyentuh cakarnya.';
        player.lastNoiseType = 'contact';
      }
      if(!snagPack())triggerCapture();
    }
  }

  // The field pack buys one deliberate escape in Easy. The first snag
  // interrupts movement, oxygen loss and pursuit together. Pauses remain
  // owned by the host. No other mode gets extra time or an altered hit box.
  var strapLimit=2.8;
  var pack=null;
  function snagPack(){
    if(!pack?.ready || pack.t>0)return false;
    dropAim();
    pack.ready=false;
    pack.t=strapLimit;
    pack.side=predator.x<player.x?-1:1;
    player.moving=false;
    player.weight=0;
    predator.inhale=0;
    predator.scentLost=0;
    window.BunkerAudio?.playBuckle(false,pack.side);
    window.BunkerAudio?.vibrate([24,55,18],'light');
    setWhisper('Cakarnya nyangkut! Tekan LEPAS untuk menjatuhkan tas.','alert',strapLimit+.2);
    hudHidden(wirePanel,true);
    hudHidden(stealthBanner,true);
    btnPebble.dataset.pack='snag';
    btnPebble.setAttribute('aria-label','Lepas tali tas');
    hudText(pebbleTitle,'LEPAS');
    hudText(pebbleCountEl,'tali tas');
    btnPebble.classList.remove('cooldown');
    return true;
  }

  function releasePack(){
    if(!(pack?.t>0))return;
    pack.t=0;
    pack.loose=.36;
    pack.run=3.6;
    pack.heading=-1;
    pack.turnIn=0;
    restoreStoneButton();
    window.BunkerAudio?.playBuckle(true,pack.side);
    window.BunkerAudio?.vibrate(18,'light');
    Object.assign(predator,{state:'SEARCH',searchTimer:3.15,graceTimer:pack.run,
      windup:0,turnRest:0,path:[],sniffRest:0,inhale:0,scentLost:0});
    emitWave(predator.x,predator.y,135,182,30,'predator',.85);
    paintPredatorEcho(predator.x,predator.y,predator.angle,.7);
    player.pebbleCd=Math.max(.65,player.pebbleCd);
    setWhisper('Ia mencabik tas kosong. Lari, cari tikungan!','good',2.5);
    hudHidden(wirePanel,false);
    // Clear the release action immediately, even on a low-rate display.
    updateHudAndTension(0);
  }

  // The split buckle rings from the catch point. Show one nearby opening
  // in that flash, not a route to the next key. Check the full width of a
  // step so the arrow does not point into a corner or through a narrow gap.
  function escapeBearing(){
    if(pack.heading>=0&&pack.turnIn>0)return pipeArrows[pack.heading];
    const probe={r:player.r,x:0,y:0};
    const dx=player.x-predator.x,dy=player.y-predator.y;
    const range=Math.max(1,Math.hypot(dx,dy));
    let best=-Infinity,pick=0;
    for(let i=0;i<8;i++){
      const x=Math.cos(i*Math.PI/4),y=Math.sin(i*Math.PI/4);
      let reach=0;
      for(let d=12;d<=132;d+=12){
        const px=probe.x=player.x+x*d,py=probe.y=player.y+y*d;
        circleRectResolve(probe);
        if(Math.abs(px-probe.x)+Math.abs(py-probe.y)>.1)break;
        reach=d;
      }
      const separation=(dx*x+dy*y)/range;
      // On the perimeter, running straight away may lead to a blind
      // corner. Prefer the exit with the largest eventual separation.
      const away=Math.hypot(dx+x*reach,dy+y*reach);
      const score=away+.38*reach+(i===pack.heading?14:0)-
        (reach<36?160:0)-(separation<-.86?95:0);
      if(score>best){best=score;pick=i}
    }
    pack.turnIn=.28;
    pack.heading=pick;
    return pipeArrows[pick];
  }

  function updateEscape(dt){
    if(!(pack?.run>0))return;
    const before=pack.run;
    pack.run=Math.max(0,pack.run-dt);
    pack.loose=Math.max(0,pack.loose-dt);
    pack.turnIn-=dt;
    if(before>1.1&&pack.run<=1.1){
      setWhisper('Kainnya putus. Tahan DIAM sekarang.','alert',2.15);
      window.BunkerAudio?.playBuckle(false,Math.sign(predator.x-player.x),true);
    }
  }

  function pullPack(dt){
    if(!(pack?.t>0))return false;
    pack.t=Math.max(0,pack.t-dt);
    if(pack.t<=0){
      restoreStoneButton();
      player.lastNoiseType='strap';
      player.lastNoiseReason='cakarnya menarik tali tasmu. gespernya tak sempat lepas.';
      triggerCapture();
    }
    return true;
  }

  // A close insert in the same low-light camera. Two weathered webbing
  // strips, a clamp buckle and the listener's jointed fingers pulling taut.
  function drawSnag(g){
    var pulling=pack.t>0,quiet=window.NightOptions?.still;
    var split=pulling?0:1-pack.loose/.36;
    var tension=pulling?1-pack.t/strapLimit:1;
    var jerk=quiet?0:Math.sin(tension*19)*(.6+1.2*tension);
    var pull=quiet?0:Math.min(1,tension*12);
    g.save();
    if(!pulling)g.globalAlpha=1-split;
    var x=CANVAS_W*.5,y=CANVAS_H*.51;
    g.translate(x,y);
    var shade=g.createRadialGradient(0,0,10,0,0,141);
    shade.addColorStop(0,'rgba(3,3,3,.42)');
    shade.addColorStop(.53,'rgba(8,5,3,.88)');
    shade.addColorStop(1,'rgba(0,0,0,.54)');
    g.fillStyle=shade;g.fillRect(-x,-y,CANVAS_W,CANVAS_H);
    g.scale(pack.side,1);
    g.rotate(-.44+jerk*.016);
    g.translate(6*pull+jerk,0);
    function line(x1,y1,x2,y2,w,color){
      g.strokeStyle=color;g.lineWidth=w;
      g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
    }
    // The thumb comes from behind, below the seam. The palm joins the
    // wrist in shadow, lit only by condensed water on the tendons.
    g.lineCap='round';
    var slip=(1-pull)*18+(quiet?0:158*split*split);
    g.save();g.translate(slip,0);
    var flesh=g.createLinearGradient(35,6,80,-59);
    flesh.addColorStop(0,'#776455');flesh.addColorStop(.37,'#594339');
    flesh.addColorStop(.7,'#20181a');flesh.addColorStop(1,'#04080a');
    g.fillStyle=flesh;g.beginPath();
    g.moveTo(33,-13);g.quadraticCurveTo(31,-34,52,-53);
    g.bezierCurveTo(65,-67,74,-54,129,-131);
    g.lineTo(174,-78);g.quadraticCurveTo(99,-46,95,-25);
    g.quadraticCurveTo(86,-9,81,-5);g.closePath();g.fill();
    g.strokeStyle='#99776a';g.lineWidth=1.4;g.beginPath();
    g.moveTo(29,-9);g.quadraticCurveTo(43,-49,70,-62);g.stroke();
    g.fillStyle='#101015';g.beginPath();
    g.moveTo(19,-9);g.quadraticCurveTo(31,-34,53,-30);g.lineTo(46,-5);
    g.quadraticCurveTo(37,9,25,17);g.lineTo(17,11);g.fill();
    line(23,5,25,15,9,'#635347');line(23,14,16,22,8,'#34252a');
    line(24,15,16,20,3,'#837562');
    g.fillStyle='#baac8b';g.beginPath();g.moveTo(16,17);g.lineTo(14,23);
    g.quadraticCurveTo(7,21,4,16);g.fill();
    for(var k=0;k<4;k++){
      var base=43+k*13;
      line(base-2,-16,base+19,-46,4,'#1b1515');
      line(base-4,-16,base+17,-46,1.3,'#564943');
      line(base+2,-18,base+8,-26,.7,'#854634');
    }
    g.restore();
    for(var dir=-1;dir<=1;dir+=2){
      g.save();g.scale(dir,1);
      if(split&&!quiet){g.translate(130*split*split,dir*split*18);g.rotate(dir*split*.43)}
      var weave=g.createLinearGradient(0,-13,0,14);
      weave.addColorStop(0,'#9b8352');weave.addColorStop(.12,'#4f4630');
      weave.addColorStop(.77,'#332e22');weave.addColorStop(1,'#171510');
      g.fillStyle=weave;g.fillRect(1,-13,155,27);
      for(var j=3;j<150;j+=3){
        line(j,-11,j+2,11,1,j%4?'#18160c80':'#bb895839');
        if(j%2)continue;
        line(j,-10,j+3,-10,1,'#c1aa75');line(j,10,j+3,10,1,'#907949');
      }
      line(13,-8,35,8,1,'#9b815d');line(13,8,35,-8,1,'#8c7549');
      for(var n=0;n<7;n++){
        var tx=16+n*2;
        line(tx,-12,tx-4,-14-(n*7)%5,.7,'#a99363');
      }
      // Brass clasp with stepped bevel and a swinging tongue.
      var metal=g.createLinearGradient(0,-18,2,18);
      metal.addColorStop(0,'#f8edc2');metal.addColorStop(.14,'#936841');
      metal.addColorStop(.55,'#564125');metal.addColorStop(.86,'#d7aa6e');metal.addColorStop(1,'#42321e');
      g.strokeStyle='#120f0b';g.lineWidth=7;g.strokeRect(1,-15,10,30);
      g.lineWidth=4;g.strokeStyle=metal;g.strokeRect(1,-15,10,30);
      g.fillStyle=metal;g.fillRect(3,-9,7,19);
      line(2,6,7,6,2,'#231c12');
      if(dir===-1)line(3,-2,-14,split*24-2,3,'#d1a66d');
      g.restore();
    }
    // Each knuckle follows a different arc. The nail curls underneath
    // the webbing, throwing a narrow shadow on the canvas strap.
    g.translate(slip,0);
    for(var i=3;i>=0;i--){
      var root=41+i*13;
      var bx=root+6-i*2;
      var by=-16+(i===0?3:i===3?5:0)-2*tension;
      var px=bx-6-2*i-3*tension;
      var py=[8,14,11,5][i]+pull*4+jerk*Math.sin(i+1);
      var nx=px-6-tension*4,ny=py+5;
      var thick=i===3?5:6;
      line(bx+5,by+5,px+5,py+4,thick*2+4,'#0c0809b0');
      line(root+11,-37,bx,by,thick*2+4,'#130c10');
      line(bx,by,px,py,thick*2+3,'#1b0e12');
      line(px,py,nx,ny,thick*1.75,'#1c0e0f');
      line(root+11,-37,bx,by,thick*2+1,flesh);
      line(bx,by,px,py,thick*2,'#594236');
      line(bx-2,by-1,px-2,py,thick*1.15,'#8a7058');
      line(bx+3,by+1,px+3,py,1.8,'#382828');
      line(bx-4,by+3,px-5,py-2,1,'#c9b28b');
      g.fillStyle='#64473b';g.beginPath();g.ellipse(bx,by,thick+1.1,6,.3,0,6.29);g.fill();
      line(bx-4,by-2,bx+2,by-4,1.6,'#a68e78');
      line(bx-5,by-1,bx-4,by+2,1.4,'#c3b099');
      for(var crease=0;crease<3;crease++)line(bx-3,by+1+2*crease,bx+2,by+2+crease*2,.8,'#261415');
      line(px,py,nx,ny,thick*1.42,'#685043');
      line(px-3,py-2,nx,ny-2,1.1,'#bea47d');
      line(px-4,py-3,px+1,py+1,.9,'#251a14');
      g.fillStyle='#2b231e';g.beginPath();g.moveTo(nx-2,ny-3);
      g.quadraticCurveTo(nx-9,ny-1,nx-12,ny+13+i);
      g.quadraticCurveTo(nx-5,ny+6,nx+3,ny+3);g.fill();
      g.fillStyle='#9e9879';g.beginPath();g.moveTo(nx-3,ny-2);
      g.quadraticCurveTo(nx-6,ny-2,nx-11,ny+12+i);g.lineTo(nx+1,ny+3);g.fill();
      line(nx-2,ny,nx-8,ny+6,1,'#dbd8be');
      if(i===1||i===3){
        var drop=ny+(quiet?10:7+Math.pow((tension*3+.3*i)%1,2)*27);
        line(nx-10,drop,nx-10,drop+2,1.5,'#824137');
      }
    }
    g.restore();
  }

  function pickNextPatrolTarget() {
    var cur = nearestNavNode(predator.x, predator.y);
    var adj = NAV_NODES[cur].adj;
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
        dr.timer = 4.0 + Math.random() * 4.4;
        var dist = Math.hypot(dr.x - player.x, dr.y - player.y);
        if (dist < 400) {
          emitWave(dr.x, dr.y, 76, 130, 18, 'water', 0.55);
          if (window.BunkerAudio && gameState === 'playing') {
            window.BunkerAudio.playWaterDrip(getStereoPan(dr.x, dr.y), dist / 420);
          }
        }
      }
    }
  }

  function updateFalseCuesAndIron(dt) {
    falseCueTimer -= dt;
    if (falseCueTimer <= 0) {
      falseCueTimer = 19 + Math.random() * 17;
      var dist = Math.hypot(predator.x - player.x, predator.y - player.y);
      if (dist > 140 && window.BunkerAudio) {
        window.BunkerAudio.playFalseCue('step_behind');
      }
    }
    ironGroanTimer -= dt;
    if (ironGroanTimer <= 0) {
      ironGroanTimer = 26 + Math.random() * 22;
      if (window.BunkerAudio) {
        window.BunkerAudio.playIronGroan(Math.random() > 0.5 ? 0.72 : -0.72, 0.14);
      }
    }
  }

  function updateMicInput(dt) {
    if (!micSensor || !micSensor.isEnabled()) return;
    var sample = micSensor.sample(dt);
    if (micSpikeFlash > 0) micSpikeFlash = Math.max(0, micSpikeFlash - dt);
    if (hudMicIndicator) {
      var dotScale = 1 + Math.min(1, sample.level) * 0.8;
      hudMicIndicator.style.transform = 'scale(' + dotScale.toFixed(2) + ')';
      hudMicIndicator.classList.toggle('spiked', micSpikeFlash > 0 || sample.spiked);
    }
    if (sample.spiked) {
      micSpikeFlash = 0.85;
      emitWave(player.x, player.y, 265, 240, 68, 'voice', 0.95);
      notifyPredatorNoise(
        player.x, player.y, 520, 3,
        'suara napas atau ucapanmu menggema di lorong beton dan membuatnya menerjang lurus.',
        'mic'
      );
      setWhisper('suaramu menggema di bunker. ia berlari ke arahmu.', 'alert', 3.4);
      if (window.BunkerAudio) window.BunkerAudio.vibrate([45, 30, 55], 'light');
    }
  }

  function updateDecayAndMist(dt) {
    // Decay persistent acoustic light mask smoothly back into pitch blackness
    var fadeAmt = hardMode ? (dt * 0.52) : (dt * 0.36);
    echoMaskCtx.save();
    echoMaskCtx.globalCompositeOperation = 'destination-out';
    echoMaskCtx.fillStyle = 'rgba(0, 0, 0, ' + Math.min(0.18, fadeAmt).toFixed(4) + ')';
    echoMaskCtx.fillRect(0, 0, BAKE_W, BAKE_H);
    echoMaskCtx.restore();

    for (var i = 0; i < pointCount; i++) {
      if (points[i] && points[i].life > 0) points[i].life -= dt;
    }

    for (var a = echoApparitions.length - 1; a >= 0; a--) {
      echoApparitions[a].life -= dt;
      if (echoApparitions[a].life <= 0) echoApparitions.splice(a, 1);
    }

    for (var m = 0; m < mistWisps.length; m++) {
      var mw = mistWisps[m];
      mw.x = (mw.x + mw.vx * dt + CANVAS_W + 40) % (CANVAS_W + 80) - 40;
      mw.y = (mw.y + mw.vy * dt + CANVAS_H + 40) % (CANVAS_H + 80) - 40;
    }
  }

  function nearestKey() {
    var best = Infinity, found = null;
    for (var i = 0; i < keysList.length; i++) {
      var key = keysList[i];
      if (key.collected) continue;
      var d = Math.hypot(key.x - player.x, key.y - player.y);
      if (d < best) { best = d; found = key; }
    }
    return found;
  }

  function bearingLabel(dx, dy) {
    var ang = Math.atan2(dy, dx) * 180 / Math.PI;
    if (ang >= -22.5 && ang < 22.5) return 'T';
    if (ang >= 22.5 && ang < 67.5) return 'TG';
    if (ang >= 67.5 && ang < 112.5) return 'S';
    if (ang >= 112.5 && ang < 157.5) return 'BD';
    if (ang >= 157.5 || ang < -157.5) return 'B';
    if (ang >= -157.5 && ang < -112.5) return 'BL';
    if (ang >= -112.5 && ang < -67.5) return 'U';
    return 'TL';
  }

  function hudText(node,value) {
    var text=String(value);
    if(node.textContent!==text)node.textContent=text;
  }
  function hudHidden(node,value) {
    if(node.hidden!==value)node.hidden=value;
  }

  function updateHudAndTension(dt) {
    var dist = Math.hypot(predator.x - player.x, predator.y - player.y);
    var proximity = Math.max(0, Math.min(1, 1 - (dist - 35) / 310));
    var huntBonus = predator.state === 'HUNT' ? 0.25 : 0;
    var tension = Math.min(1, proximity + huntBonus);
    currentTension = tension;

    if (window.BunkerAudio) window.BunkerAudio.setDreadLevel(tension);

    var targetBpm = 62 + Math.round(tension * 96);
    if (player.sneaking && !player.moving && tension < 0.7) targetBpm = Math.max(56, targetBpm - 10);
    currentBpm += (targetBpm - currentBpm) * Math.min(1, dt * 3.5);
    var displayBpm = Math.round(currentBpm);
    hudText(hudBpm, String(displayBpm));
    hudBpmBox.classList.toggle('high', displayBpm >= 112);

    var interval = 60 / Math.max(54, currentBpm);
    heartTimer -= dt;
    if (heartTimer <= 0) {
      heartTimer = interval;
      heartBeatFlash = 0.14;
      heartDot.classList.add('beat');
      if (tension > 0.22 && window.BunkerAudio) window.BunkerAudio.playHeartbeat(tension);
    }
    if (heartBeatFlash > 0) {
      heartBeatFlash -= dt;
      if (heartBeatFlash <= 0) heartDot.classList.remove('beat');
    }

    // 4-Edge Acoustic Dread Radar
    var dx = predator.x - player.x;
    var dy = predator.y - player.y;
    var dSafe = Math.max(1, dist);
    var nx = dx / dSafe;
    var ny = dy / dSafe;
    var pulse = window.NightOptions?.still||window.NightOptions?.lowFlash ? .93 : .86+.14*Math.sin(elapsedSec*(4+tension*5));
    var radarStrength = dist < 340 ? Math.pow(Math.max(0, 1 - dist / 340), 1.35) * pulse : 0;

    radarLeft.style.opacity = (nx < -0.18 ? Math.min(1, -nx * radarStrength * 1.35) : 0).toFixed(3);
    radarRight.style.opacity = (nx > 0.18 ? Math.min(1, nx * radarStrength * 1.35) : 0).toFixed(3);
    radarTop.style.opacity = (ny < -0.18 ? Math.min(1, -ny * radarStrength * 1.35) : 0).toFixed(3);
    radarBottom.style.opacity = (ny > 0.18 ? Math.min(1, ny * radarStrength * 1.35) : 0).toFixed(3);

    // Sector + diegetic compass bearing / state
    for (var s = 0; s < SECTORS.length; s++) {
      var sec = SECTORS[s];
      if (player.x >= sec.x1 && player.x <= sec.x2 && player.y >= sec.y1 && player.y <= sec.y2) {
        hudText(hudSector, sec.name);
        break;
      }
    }

    var tone='';
    if(pack?.t>0){
      hudText(hudBearing,'LEPAS • '+(Math.ceil(pack.t*10)/10).toFixed(1)+' dtk');
      tone='danger';
    }else if(pack?.run>0){
      hudText(hudBearing,pack.run<=1.1?'TAHAN NAPAS':'LARI '+escapeBearing()+' '+(Math.ceil(pack.run*10)/10).toFixed(1)+' dtk');
      tone='silent';
    }else if(player.tread?.duet){
      hudText(hudBearing,player.moving?'BERHENTI • TAHAN':player.sneaking?'TETAP DIAM':'DIAM • TAHAN');
      tone='danger';
    }else if(predator.inhale>0){
      hudText(hudBearing, player.moving?'BERHENTI • TAHAN':
        player.sneaking?'TETAP DIAM':'DIAM • TAHAN');
      tone='danger';
    } else if(predator.scentLost>0&&predator.state==='SEARCH'){
      hudText(hudBearing, 'MUNDUR • '+(Math.ceil(predator.scentLost*10)/10).toFixed(1)+' dtk');
      tone='silent';
    } else if (predator.state === 'HUNT' && dist < 240) {
      hudText(hudBearing, 'IA MEMBURU');
      tone='danger';
    } else if ((predator.state === 'SEARCH' || predator.state === 'INVESTIGATE') && dist < 200) {
      hudText(hudBearing, 'IA MENGENDUS');
      tone='danger';
    } else if (player.pipe && player.pipe.age>=.4) {
      hudText(hudBearing,player.pipe.label);
      tone='silent';
    } else if (player.keys >= 3) {
      var exDx = EXIT_GATE.x - player.x;
      var exDy = EXIT_GATE.y - player.y;
      var meters = Math.max(1, Math.round(Math.hypot(exDx, exDy) / 14));
      hudText(hudBearing, 'GERBANG ' + bearingLabel(exDx, exDy) + ' • ' + meters + 'M');
      tone='silent';
    } else if (player.metalPing > 0 && player.metalPing < 3.1) {
      var metal = player.mimic || nearestKey();
      if (metal) hudText(hudBearing, (player.mimic?.pulse===2?'TING ×2 ':'BESI ') + bearingLabel(metal.x - player.x, metal.y - player.y));
    } else if (player.sneaking && !player.moving) {
      hudText(hudBearing, 'DIAM TOTAL');
      tone='silent';
    } else if (player.sneaking) {
      hudText(hudBearing, 'MERAYAP SENYAP');
      tone='silent';
    } else if (player.moving) {
      hudText(hudBearing, 'LANGKAH TERDENGAR');
      tone='loud';
    } else {
      hudText(hudBearing, 'SEKTOR IV • SUNYI');
    }

    hudBearing.classList.toggle('danger',tone==='danger');
    hudBearing.classList.toggle('silent',tone==='silent');
    hudBearing.classList.toggle('loud',tone==='loud');

    if(pack?.t>0){
      pebbleCdBar.style.width=Math.ceil(pack.t/strapLimit*100)+'%';
      return;
    }

    // Breath & Stealth Banner
    if (player.sneaking || player.breath < 0.96) {
      hudHidden(stealthBanner, false);
      breathFill.style.width = (player.breath * 100).toFixed(0) + '%';
      if (player.sneaking && dist < 115) {
        var slipping=predator.scentLost>0&&predator.state==='SEARCH';
        stealthBanner.classList.toggle('tense',!slipping);
        hudText(stealthText, predator.state==='HUNT'?'cari tikungan':
          slipping?'mundur pelan':predator.inhale>0?'tetap diam':'diam, ia dekat');
      } else if (player.breath < 0.28) {
        stealthBanner.classList.toggle('tense',true);
        hudText(stealthText, 'dada mulai sesak...');
      } else {
        stealthBanner.classList.toggle('tense',false);
        hudText(stealthText, player.sneaking ? (player.moving ? 'merayap senyap' : 'tahan napas') : 'mengatur napas');
      }
    } else {
      hudHidden(stealthBanner, true);
    }

    updateBreathCue();
    breathBtnBar.style.width = (player.breath * 100).toFixed(0) + '%';
    btnSneak.classList.toggle('low-air', player.breath < 0.28 || player.gaspedCooldown > 0);

    // Clap, Sonar, Pebble Cooldowns
    var maxClapCd = hardMode ? 0.95 : 0.72;
    var dive=player.dive, signal=dive?.flood&&dive.pulse>0;
    btnClap.classList.toggle('intake-ready',!!signal&&dive.ready&&!player.clapCd);
    btnClap.classList.toggle('intake-wait',!!signal&&!dive.ready);
    if(signal){
      var openAt=dive.lure?2:2.45;
      var delay=dive.ready?player.clapCd||dive.pulse:dive.pulse-openAt;
      btnClap.classList.toggle('cooldown',player.clapCd>0);
      hudText(clapSubEl, (player.clapCd>0&&dive.ready?'Jeda ':dive.ready?'SERAP ':'Tunggu ')+(Math.ceil(delay*10)/10).toFixed(1));
      clapCdBar.style.width=Math.round(100*delay/(dive.ready?openAt:3.8-openAt))+'%';
    }else if (player.clapCd > 0) {
      btnClap.classList.toggle('cooldown',true);
      hudText(clapSubEl, player.clapCd.toFixed(1) + 'd');
      clapCdBar.style.width = ((player.clapCd / maxClapCd) * 100).toFixed(0) + '%';
    } else {
      btnClap.classList.toggle('cooldown',false);
      hudText(clapSubEl, dive?.flood?'cari udara':player.sneaking&&!player.moving?'pipa air':'pelan');
      clapCdBar.style.width = '0%';
    }

    var maxSonarCd = hardMode ? 2.0 : 1.65;
    if (player.sonarCd > 0) {
      btnSonar.classList.toggle('cooldown',true);
      hudText(sonarCdText, player.sonarCd.toFixed(1) + 'd');
      sonarCdBar.style.width = ((player.sonarCd / maxSonarCd) * 100).toFixed(0) + '%';
    } else {
      btnSonar.classList.toggle('cooldown',false);
      hudText(sonarCdText, 'siap');
      sonarCdBar.style.width = '0%';
    }

    var tossLabel=player.sneaking?'GULIR':'BATU';
    if (rockAim) {
      var heading = (Math.round(tossAngle(rockAim.angle)*4/Math.PI)%8+8)%8;
      tossLabel = rockAim.cancel ? 'BATAL' : pipeArrows[heading] + ' ' + tossLabel;
    }
    hudText(pebbleTitle, tossLabel);
    hudText(pebbleCountEl, player.pebbles + '/' + player.maxPebbles);
    btnPebble.classList.toggle('cooldown', player.pebbles <= 0 || player.pebbleCd > 0);
    if (player.pebbles < player.maxPebbles) {
      var totalRe = hardMode ? 22 : 16;
      pebbleCdBar.style.width = (((totalRe - player.pebbleRecharge) / totalRe) * 100).toFixed(0) + '%';
    } else {
      pebbleCdBar.style.width = '100%';
    }

    if (predator.state === 'HUNT' && dist < 170 && document.title!=='GEMA — ia di belakangmu') {
      document.title = 'GEMA — ia di belakangmu';
    }

    if (whisperTimer > 0) {
      whisperTimer -= dt;
      if (whisperTimer <= 0) whisperText.style.opacity = '0.26';
    }
    if (metaReturnTimer > 0) {
      metaReturnTimer -= dt;
      if (metaReturnTimer <= 0) hudHidden(metaReturnOverlay, true);
    }

    // Smooth camera follow in world coordinates (+ subtle gyro aim offset if enabled)
    var gxOff = (gyroSensor && gyroSensor.isEnabled()) ? gyroSensor.getNormX() * 24 : 0;
    var gyOff = (gyroSensor && gyroSensor.isEnabled()) ? gyroSensor.getNormY() * 18 : 0;
    var viewW = CANVAS_W / WORLD_SCALE;
    var viewH = CANVAS_H / WORLD_SCALE;
    var targetCamX = Math.max(0, Math.min(WORLD_W - viewW, player.x - viewW * 0.5 + gxOff));
    var targetCamY = Math.max(-viewH * 0.12, Math.min(WORLD_H - viewH * 0.78, player.y - viewH * 0.46 + gyOff));
    camX += (targetCamX - camX) * Math.min(1, dt * 8.0);
    camY += (targetCamY - camY) * Math.min(1, dt * 8.0);
  }

  // ================= CAPTURE (0.35s DREAD-BEAT + 3-FRAME LUNGING SCARE) =================
  function triggerCapture() {
    gameState = 'capture';
    captureElapsed = 0;
    captureLungeStarted = false;
    stats.deaths++;
    saveStats(stats);

    resetInputState();
    clearRadars();
    setGameplayHudVisible(false);
    modalPause.hidden = true;
    metaReturnOverlay.hidden = true;

    // 0.35s Vacuum Silence Dread-Beat before lunge!
    if (window.BunkerAudio) {
      window.BunkerAudio.triggerVacuumSilence(0.42);
      window.BunkerAudio.playPredatorSniff(0, 0.72, 0, -0.35);
      window.BunkerAudio.vibrate(40, 'light');
    }
    document.title = 'GEMA — suaramu terhenti';
  }

  function finishGameOver() {
    window.Malam?.end();
    gameState = 'gameover';
    if (window.BunkerAudio) window.BunkerAudio.stopAmbience();
    clearRadars();

    goKeysStat.textContent = 'SEKTOR IV • KUNCI ' + player.keys + '/3' + (hardMode ? ' • EKSTREM' : '');
    goCause.textContent = player.lastNoiseReason || 'cakar dingin menyambar lehermu dari balik gelap.';

    var tipMap = {
      tread: 'Ada dua derap menyusul. Lepas arah dan tahan DIAM sampai terdengar gesekan. Mundur saat ia menoleh.',
      strap: 'saat cakarnya menyangkut tas, tombol batu berubah jadi LEPAS. ketuk sekali lalu lari ke tikungan.',
      flood:'Tepuk pelan untuk mencari gelembung. Tunggu SERAP, lalu tepuk lagi. Pompa mengakhiri banjir.',
      sonar: 'gema keras menariknya ke titik tempatmu berdiri. pakai tepuk pelan untuk mengintip lorong, atau segera bergeser setelah berteriak.',
      clap: 'ia sudah terlalu dekat saat kamu bertepuk. tahan napas dulu dan tunggu langkah basahnya menjauh.',
      step: 'tahan tombol napas saat radar tepi layar mulai memerah agar langkahmu tak menggema.',
      puddle: 'genangan air tetesan menciptakan cipratan keras. merayaplah sambil menahan napas di sekitar air.',
      breath: 'kalau ia melintas tepat di sebelahmu, tahan napas dan berhenti total — tapi jangan tahan sampai paru-parumu terengah.',
      shuffle: 'lepaskan arah jalan sambil tetap menahan napas. kalau ia menoleh, mundur pelan.',
      contact: 'diam bisa mengecoh hidungnya. sisakan jarak dari lintasan cakar saat ia lewat.',
      key: 'tahan napas sebelum meraih kunci. telapak tanganmu akan meredam dentingnya.',
      gate: 'kunci ketiga membuka gerbang. lempar batu ke lorong samping sebelum mendekat.',
      phone: 'dering telepon memancingnya ke pesawat itu. begitu tersambung, tinggalkan gagangnya.',
      pebble: 'lempar batu ke samping. kalau ia di depan, jangan biarkan jalurnya melintasi tempatmu berdiri.',
      mimic: 'dua denting bisa palsu. tepuk pelan untuk menguji arah sebelum mengambil kunci.',
      ranks: 'saat absen dimulai, berhenti dan tahan napas. biarkan orang terakhir lewat.',
      pump: 'sesudah memutar pompa, berlindung di balik tikungan sebelum bunyinya reda.',
      mic: 'mode mikrofon aktif — jaga ruanganmu tetap hening saat ia berada di lorong yang sama.'
    };
    goTip.textContent = tipMap[player.lastNoiseType] || tipMap.sonar;
    goStats.textContent = 'catatan 1942: ' + notesFoundCount + '/4 • waktu: ' + formatTime(elapsedSec) + ' • tertangkap: ' + stats.deaths + 'x';
    screenGameOver.hidden = false;
  }

  function unlockEnding(id) {
    if (stats.endings.indexOf(id) === -1) stats.endings.push(id);
  }

  function triggerVictory(route) {
    window.Malam?.end();
    gameState = 'victory';
    stats.wins++;
    if (hardMode) stats.hardWins++;
    stats.bestKeys = Math.max(stats.bestKeys,player.keys);

    // Determine Ending!
    var endingId = 'lolos_gelap';
    if(route==='well'){ endingId='sumur';unlockEnding(endingId); } else if (loudEchoCount <= 2 && player.silentKeys === 3) {
      endingId = 'sunyi_ekstrem';
      unlockEnding('sunyi_ekstrem');
    } else if (notesFoundCount >= 3) {
      endingId = 'arsip_1942';
      unlockEnding('arsip_1942');
    } else {
      unlockEnding('lolos_gelap');
    }
    // Keeping the keys quiet shouldn't erase the papers recovered at the gate.
    const carriedArchive=endingId==='sunyi_ekstrem' && notesFoundCount>=3;
    if(carriedArchive)unlockEnding('arsip_1942');
    saveStats(stats);

    resetInputState();
    clearRadars();
    setGameplayHudVisible(false);
    modalPause.hidden = true;
    metaReturnOverlay.hidden = true;
    if (window.BunkerAudio) {
      window.BunkerAudio.stopAmbience();
      window.BunkerAudio.playEscapeBreeze();
      window.BunkerAudio.vibrate([30, 50, 80]);
    }

    vicTime.textContent = 'SEKTOR IV • ' + formatTime(elapsedSec) + (hardMode ? ' • EKSTREM' : '');
    if(endingId==='sumur'){
      vicTitle.textContent='SUMUR TUA';
      vicSubtitle.textContent='kau naik duluan. tangganya masih bergoyang.';
      vicDesc.textContent='di bibir sumur ada sandal bapak. sebelah kiri ditambal kawat, persis seperti yang kau ingat. dari bawah, suaranya menyuruhmu menutup lubang itu. tangan yang mencengkeram anak tangga sudah ada enam.';
    } else if (endingId === 'arsip_1942') {
      vicTitle.textContent = 'SAKSI SEKTOR IV';
      vicSubtitle.textContent = 'kamu keluar membawa sobekan arsip 1942 yang selama ini dikubur.';
      vicDesc.textContent = 'gerbang baja berderit menutup di belakangmu. di bawah cahaya bulan lereng gunung, kertas basah di sakumu mencatat satu kalimat terakhir: pintu sektor empat tidak pernah dibuat untuk menahan musuh dari luar.';
    } else if (endingId === 'sunyi_ekstrem') {
      vicTitle.textContent = 'LOLOS TANPA JEJAK';
      vicSubtitle.textContent = 'tiga kunci di tanganmu. tak satu pun sempat berdenting.';
      vicDesc.textContent = 'kamu mendorong gerbang baja hingga terkunci kembali. dari balik beton tebal, hanya terdengar suara air menetes dan langkah basah yang kebingungan mencari sumber napas yang sudah hilang.';
    } else {
      vicTitle.textContent = 'PINTU BAJA TERBUKA';
      vicSubtitle.textContent = 'udara malam menerpa wajahmu yang dingin.';
      vicDesc.textContent = 'daun pintu baja menutup keras tepat saat cakaran menyambar dari balik gelap. kamu selamat keluar dari sektor empat — meski di dalam sana, masih ada catatan 1942 yang belum sempat kamu baca.';
    }

    if(carriedArchive){
      vicSubtitle.textContent='Kuncinya tak berdenting. Arsip Sektor IV ikut keluar.';
      vicDesc.textContent+=notesList.some(note=>note.id==='n1'&&note.collected)?
        ' Di lembar 1942 tertulis, “Kunci dari luar.” Bekas tekanannya masih baru di kertas yang paling bawah.':
        ' Di balik catatan ekspedisi 2019 ada foto gerbang. Yang memegang tiga kunci di situ ternyata kamu.';
    }
    if(player.tread?.broken){
      vicDesc.textContent+=player.tread.broken>1?
        ' Sepatu Bapak kau lepas di tangga terakhir. Dari bawah, dua tumitnya masih beradu. Kali ini kau tahu kapan harus diam.':
        ' Di atas, kau menemukan sandal kanan Bapak. Sebelah kirinya masih berjalan di bawah tanah.';
    }else if(player.tread?.missed){
      vicDesc.textContent+=' Kau berhenti di jalan setapak. Bunyi sepatumu terus naik ke rumah.';
    }else if(player.tread?.fooled){
      vicDesc.textContent+=' Di kantongmu ada batu terakhir. Dua kali ia mengetuk sendiri.';
    }
    if(player.dive?.vents)vicDesc.textContent+=' Setiap kali bernapas kau mendengar '+player.dive.vents+' gelembung pecah di dalam dada.';
    vicDesc.textContent+=chapter.result;
    if(player.muster.passed)vicDesc.textContent+=player.muster.turned?
      ' Nomor 271 dicoret di daftar pekerja. Di bawah coretan itu ada cap jempolmu.':
      ' Di lipatan daftar pekerja 1942 ada mata pensil patah. Namamu baru ditulis separuh.';
    else if(player.muster.seen)vicDesc.textContent+=' Waktu kau menginjak tanah di luar, mandor di bawah berseru, “Dua ratus tujuh puluh satu. Lengkap!”';
    if(player.checked)vicDesc.textContent+=' Di saku, gigi-gigi kuningan berdenting bersamaan. Dari balik pintu, ada yang mencoba menirukannya lagi.';
    else if(player.tricked)vicDesc.textContent+=' Sepanjang perjalanan pulang, tiap langkahmu masih terdengar dua kali.';
    if (lineCount >= 2) vicDesc.textContent += ' di luar, operator akhirnya menjawab. titik pemburu kini ikut bergerak di belakangmu.';
    else if (wasTracked) vicDesc.textContent += ' kabel terakhir putus. yang tersisa hanya suaramu memanggil dari bawah tanah.';
    vicEndingsBar.innerHTML = '';
    for (var i = 0; i < ENDING_DEFS.length; i++) {
      var ed = ENDING_DEFS[i];
      var chip = document.createElement('span');
      var got = stats.endings.indexOf(ed.id) !== -1;
      chip.className = 'ending-chip' + (got ? ' got' : '');
      chip.textContent = (got ? '✓ ' : '') + ed.label;
      vicEndingsBar.appendChild(chip);
    }

    vicStats.textContent = 'gema keras: ' + loudEchoCount + 'x • kunci senyap: ' + player.silentKeys + '/3 • catatan: ' + notesFoundCount + '/4 • lolos: ' + stats.wins + 'x';
    document.title = 'GEMA — Lolos dari Sektor IV';
    screenVictory.hidden = false;
  }

  function clearRadars() {
    radarTop.style.opacity = '0';
    radarBottom.style.opacity = '0';
    radarLeft.style.opacity = '0';
    radarRight.style.opacity = '0';
  }

  // ================= TITLE SCREEN LIVE BACKGROUND =================
  function updateTitlePreview(dt) {
    titleTime += dt;
    // Slowly orbit camera around the eerie Ruang Interogasi / Sektor IV intersection
    var still = window.NightOptions?.still || window.NightOptions?.gentle;
    var focusX = still ? 495 : 495 + Math.cos(titleTime * 0.24) * 58;
    var focusY = still ? 468 : 468 + Math.sin(titleTime * 0.19) * 46;
    var viewW = CANVAS_W / WORLD_SCALE;
    var viewH = CANVAS_H / WORLD_SCALE;
    camX = Math.max(0, Math.min(WORLD_W - viewW, focusX - viewW * 0.5));
    camY = Math.max(0, Math.min(WORLD_H - viewH, focusY - viewH * 0.48));

    titlePingTimer -= dt;
    if (titlePingTimer <= 0) {
      titlePingTimer = 2.45;
      // Keep the source in the aisle. An orbiting source could enter the
      // pillars at (425,410) or (528,502), swallowing the entire pulse.
      var px = 495 + (Math.random() - 0.5) * 44;
      var py = 468 + (Math.random() - 0.5) * 44;
      emitWave(px, py, 210, 175, 76, 'clap', 1.0);
      // Occasional eerie ghost silhouette glimpsed in corridor edge on title screen!
      if (Math.random() < 0.45) {
        spawnEchoApparition(focusX + 68, focusY - 56, Math.PI * 0.8, 1.35, true);
      }
    }

    updateWaves(dt);
    updateDecayAndMist(dt);
  }

  // ================= RENDER PIPELINE (PSX SQUARE-PIXEL + TRUE PITCH-BLACK ECHO MASK + BAYER 4x4) =================
  function renderScene() {
    var sctx = sceneCtx;
    var HA = window.HorrorArtisanal;

    // Project every acoustic contact through the original collision plane.
    // Nothing in the stage sees the predator's live coordinates.
    if(window.GemaStage?.present(canvas,{
      mode:gameState,t:gameState==='start'?titleTime:elapsedSec,
      x:camX,y:camY,width:CANVAS_W,height:CANVAS_H,scale:WORLD_SCALE,
      walls:WALLS,floor:worldBakeCanvas,mask:echoMaskCanvas,drips:WATER_DRIPS,
      player:player,relays:relays,waves:waves,
      panic:Math.max(currentTension,predator.echoAlertFlash*.75),darkAdapt:darkAdapt,
      marks:drawBunkerMarks,stick:drawBunkerStick
    }))return;

    // 1. Start transparent so 'source-in' strictly reveals ONLY echo-lit bunker concrete!
    sctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // 2. Composite ECHO-REVEALED 1942 Colonial Bunker Concrete (true LOS acoustic mask!)
    var sx = Math.round(camX * WORLD_SCALE);
    var sy = Math.round(camY * WORLD_SCALE);

    sctx.save();
    sctx.drawImage(echoMaskCanvas, sx, sy, CANVAS_W, CANVAS_H, 0, 0, CANVAS_W, CANVAS_H);
    sctx.globalCompositeOperation = 'source-in';
    sctx.drawImage(worldBakeCanvas, sx, sy, CANVAS_W, CANVAS_H, 0, 0, CANVAS_W, CANVAS_H);
    // Subtle cold colonial dampness tint ONLY on revealed concrete pixels
    sctx.globalCompositeOperation = 'source-atop';
    // Fingers on the other side of the drain curl only while the echo reaches them.
    var grateTime = Math.floor(elapsedSec*6)/6;
    for(var grate=0;grate<3;grate++){
      var gx = Math.round([140,492,780][grate]*WORLD_SCALE)-sx;
      var gy = Math.round([810,465,540][grate]*WORLD_SCALE)-sy;
      if (gx < -16 || gx > CANVAS_W+16 || gy < -16 || gy > CANVAS_H+16) continue;
      for(var digit=0;digit<4;digit++){
        var reach = Math.round(4+Math.sin(grateTime*2+digit*.7)*4);
        sctx.fillStyle='#090f12';sctx.fillRect(gx-8+digit*4,gy-9,2,13);
        sctx.fillStyle='#949889';sctx.fillRect(gx-8+digit*4,gy-reach,2,reach+4);
        sctx.fillStyle='#c7b995';sctx.fillRect(gx-8+digit*4,gy-reach,1.5,2);
      }
    }
    // Grazing sonar strips break over the concrete, keeping stone, rust and water distinct.
    sctx.fillStyle = 'rgba(155, 205, 218, 0.10)';
    sctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    var sweepY = (elapsedSec * 42 % (CANVAS_H + 40)) - 20;
    var sweep = sctx.createLinearGradient(0,sweepY-17,0,sweepY+1);
    sweep.addColorStop(0,'rgba(106,221,224,0)');
    sweep.addColorStop(1,'rgba(106,221,224,.19)');
    sctx.fillStyle = sweep; sctx.fillRect(0,sweepY-17,CANVAS_W,18);
    // Fill velvety pitch-black abyss BEHIND revealed concrete!
    sctx.globalCompositeOperation = 'destination-over';
    sctx.fillStyle = '#020304';
    sctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    sctx.restore();

    drawBunkerMarks(sctx);
    finishBunkerFrame(HA);
    drawBunkerStick(mainCtx);
  }

  function drawBunkerMarks(sctx,board){
    var HA=window.HorrorArtisanal;
    if(gameState==='playing')drawMuster(sctx);
    // 3. World-Space Overlays (Waves, Crisp Contour Points, Keys, Notes, Uncanny Echo Apparitions, Player)
    sctx.save();
    sctx.scale(WORLD_SCALE, WORLD_SCALE);
    sctx.translate(-camX, -camY);

    // 3a. Expanding Acoustic Wave Rings
    for (var i = 0; i < waves.length; i++) {
      var w = waves[i];
      var t = 1 - w.radius / w.maxRadius;
      if (t <= 0) continue;

      sctx.beginPath();
      sctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      if (w.colorType === 'sonar') {
        sctx.strokeStyle = 'rgba(176, 240, 248, ' + (t * 0.65).toFixed(3) + ')';
        sctx.lineWidth = 2.4;
      } else if (w.colorType === 'clap') {
        sctx.strokeStyle = 'rgba(138, 212, 222, ' + (t * 0.48).toFixed(3) + ')';
        sctx.lineWidth = 1.6;
      } else if (w.colorType === 'pebble') {
        sctx.strokeStyle = 'rgba(222, 184, 102, ' + (t * 0.62).toFixed(3) + ')';
        sctx.lineWidth = 1.8;
      } else if (w.colorType === 'water') {
        sctx.strokeStyle = 'rgba(98, 178, 212, ' + (t * 0.42).toFixed(3) + ')';
        sctx.lineWidth = 1.3;
      } else if (w.colorType === 'predator' || w.colorType === 'voice') {
        sctx.strokeStyle = 'rgba(232, 42, 54, ' + (t * 0.68).toFixed(3) + ')';
        sctx.lineWidth = 2.0;
      } else {
        sctx.strokeStyle = 'rgba(128, 184, 194, ' + (t * 0.28).toFixed(3) + ')';
        sctx.lineWidth = 1.2;
      }
      sctx.stroke();
    }

    // 3b. Crisp Acoustic Contour & Prop Glint Points
    var viewW = CANVAS_W / WORLD_SCALE;
    var viewH = CANVAS_H / WORLD_SCALE;
    for (var pIdx = 0; pIdx < pointCount; pIdx++) {
      var p = points[pIdx];
      if (!p || p.life <= 0) continue;
      if (!board && (p.x < camX - 16 || p.x > camX + viewW + 16 || p.y < camY - 16 || p.y > camY + viewH + 16)) continue;

      var a = p.life / p.maxLife;
      var sz = p.size * (0.65 + 0.55 * a);
      var jx = 0, jy = 0;

      if (p.kind === 'concrete') {
        sctx.fillStyle = a > 0.65
          ? 'rgba(218, 246, 250, ' + (a * 0.92).toFixed(3) + ')'
          : 'rgba(110, 198, 212, ' + (a * 0.78).toFixed(3) + ')';
      } else if (p.kind === 'iron') {
        sctx.fillStyle = 'rgba(212, 158, 120, ' + (a * 0.88).toFixed(3) + ')';
      } else if (p.kind === 'key') {
        sctx.fillStyle = 'rgba(245, 198, 92, ' + Math.min(1, a * 1.2).toFixed(3) + ')';
        sz += 0.8;
      } else if (p.kind === 'note') {
        sctx.fillStyle = 'rgba(235, 224, 194, ' + Math.min(1, a * 1.1).toFixed(3) + ')';
        sz += 0.5;
      } else if (p.kind === 'exit') {
        sctx.fillStyle = 'rgba(92, 232, 168, ' + Math.min(1, a * 1.2).toFixed(3) + ')';
        sz += 0.9;
      } else if (p.kind === 'exitLocked') {
        sctx.fillStyle = 'rgba(116, 178, 156, ' + (a * 0.85).toFixed(3) + ')';
      } else if (p.kind === 'predator') {
        jx = (Math.random() - 0.5) * 1.8;
        jy = (Math.random() - 0.5) * 1.8;
        sctx.fillStyle = 'rgba(248, 42, 56, ' + Math.min(1, a * 1.2).toFixed(3) + ')';
        sz += 0.7;
      } else if (p.kind === 'water') {
        sctx.fillStyle = 'rgba(104, 186, 226, ' + (a * 0.82).toFixed(3) + ')';
      } else {
        sctx.fillStyle = 'rgba(218, 188, 128, ' + (a * 0.86).toFixed(3) + ')';
      }

      sctx.fillRect(p.x + jx - sz * 0.5, p.y + jy - sz * 0.5, sz, sz);
    }

    // 3c. Uncanny 2-Frame 6 FPS Echo Apparitions (Corpse / Shadow Portraits frozen in acoustic relief!)
    var stutterFrame = (Math.floor((gameState === 'start' ? titleTime : elapsedSec) * 6) & 1);
    for (var ai = 0; ai < echoApparitions.length; ai++) {
      var ap = echoApparitions[ai];
      var aa = Math.max(0, ap.life / ap.maxLife);
      var sp = ap.phantom ? shadowSprites[stutterFrame] : corpseSprites[stutterFrame];
      if (!sp) continue;

      sctx.save();
      var glow = sctx.createRadialGradient(ap.x, ap.y - 4, 2, ap.x, ap.y - 4, 34);
      if (ap.phantom) {
        glow.addColorStop(0, 'rgba(150, 212, 224, ' + (aa * 0.32).toFixed(3) + ')');
      } else {
        glow.addColorStop(0, 'rgba(215, 24, 38, ' + (aa * 0.52).toFixed(3) + ')');
      }
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sctx.fillStyle = glow;
      sctx.beginPath();
      sctx.arc(ap.x, ap.y - 4, 34, 0, Math.PI * 2);
      sctx.fill();

      var quietMotion=window.NightOptions?.still||window.NightOptions?.gentle;
      var age=ap.maxLife-ap.life, headDirection=ap.angle, brace=0;
      var rake=ap.pounce?(quietMotion?1:Math.sin(Math.PI*Math.min(1,age/.38))):0;
      if (!ap.phantom) {
        // Each echo is an impression at the time of contact, facing the source of the noise.
        var direction=ap.angle;
        if(ap.turn!==undefined){
          var delta=ap.turn-ap.angle;
          delta=Math.atan2(Math.sin(delta),Math.cos(delta));
          var spin=quietMotion?1:Math.min(1,age/.21);
          direction+=delta*spin*spin*(3-2*spin);
          // The skull locates the ping first. The inside elbow braces until
          // the AI's wind-up ends and the outside claws can strike forward.
          headDirection+=delta*Math.min(1,spin*1.85);
          brace=Math.sin(Math.PI*spin)*Math.sign(delta);
        }
        if(!board || !board.imprint(ap,direction,brace,rake,age,aa)){
        sctx.save(); sctx.translate(ap.x,ap.y); sctx.rotate(direction);
        sctx.globalAlpha=Math.min(1,aa*1.8);
        sctx.lineCap='round';
        var sniff=ap.sniff&&!quietMotion?Math.sin(Math.PI*Math.min(1,age/ap.sniff)):0;
        var stride=ap.sniff||ap.exhale||ap.pounce||quietMotion?0:Math.sin(age*ap.stride+ap.x*.03+ap.y*.04)*(1-Math.abs(brace));
        for(var side=-1;side<=1;side+=2) {
          var reach=39+stride*side*8-sniff*8-side*brace*11+rake*13-(ap.exhale?9:0);
          var elbow=side*25+stride*4+brace*6;
          var tuck=side*stride*9;
          // Folded hind legs and long forearms fold out of the reverberation.
          sctx.beginPath();sctx.moveTo(-26,side*6);
          sctx.quadraticCurveTo(-13,side*16,-19-tuck,side*25);
          sctx.quadraticCurveTo(-32-tuck,side*19,-43-tuck,side*19);sctx.lineTo(-49-tuck,side*24);
          sctx.moveTo(-6,side*10);sctx.quadraticCurveTo(-3,elbow,5,elbow);
          sctx.quadraticCurveTo(16,elbow+side*2,reach,side*19);
          sctx.strokeStyle='#0d090c';sctx.lineWidth=9;sctx.stroke();
          sctx.strokeStyle='#87302c';sctx.lineWidth=5;sctx.stroke();
          sctx.strokeStyle='#a68b79';sctx.lineWidth=1.25;sctx.stroke();
          sctx.fillStyle='#3d2420';
          sctx.beginPath();sctx.ellipse(-21,side*15,9,5,-side*.9,0,Math.PI*2);sctx.fill();
          sctx.beginPath();sctx.ellipse(-4,side*15,9,5,side*.9,0,Math.PI*2);sctx.fill();
          sctx.fillStyle='#755243';
          sctx.beginPath();sctx.ellipse(reach,side*19,5,3,0,0,Math.PI*2);sctx.fill();
          sctx.lineWidth=1.2;
          for(var claw=0;claw<4;claw++) {
            sctx.beginPath();sctx.moveTo(reach,side*19);
            sctx.lineTo(reach+6,side*(14+claw*3));
            sctx.lineTo(reach+10+claw%2*4,side*(11+claw*4));sctx.stroke();
          }
        }
        sctx.scale(1,1+sniff*.36-(ap.exhale ? .21:0));
        sctx.fillStyle='#130d10';sctx.beginPath();sctx.ellipse(-16,0,21,13,0,0,6.29);sctx.fill();
        for(var rib=0;rib<7;rib++){
          sctx.strokeStyle=rib%2?'#92514a':'#723431';sctx.lineWidth=1.65;
          sctx.beginPath();sctx.moveTo(-34+rib*4,-10);
          sctx.quadraticCurveTo(-24+rib*4,0,-34+rib*4,10);sctx.stroke();
        }
        sctx.restore();
        }
      }

      // Subtle elliptical grounding shadow anchoring apparition onto bunker concrete
      sctx.save();
      sctx.translate(ap.x, ap.y + 18);
      sctx.scale(1.35, 0.52);
      var grnd = sctx.createRadialGradient(0, 0, 2, 0, 0, 18);
      grnd.addColorStop(0, 'rgba(0, 0, 0, ' + (aa * 0.72).toFixed(3) + ')');
      grnd.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sctx.fillStyle = grnd;
      sctx.beginPath();
      sctx.arc(0, 0, 18, 0, Math.PI * 2);
      sctx.fill();
      sctx.restore();

      // 2-frame uncanny chiaroscuro portrait in stark white/cyan relief
      sctx.globalAlpha = Math.min(0.96, aa * (ap.phantom ? 0.58 : 1.15));
      var rise=ap.phantom||quietMotion?0:Math.sin(Math.PI*aa);
      var pw = (board&&!ap.phantom?32:48)+rise*7;
      var ph = (board&&!ap.phantom?41:62)+rise*13;
      var thrust=rise*8+Math.abs(brace)*5+rake*13+(ap.exhale?7:0);
      sctx.translate(ap.x+Math.cos(headDirection)*thrust,ap.y-rise*3+Math.sin(headDirection)*thrust);
      sctx.rotate(rise*Math.sin(headDirection)*.3+brace*.21);
      sctx.drawImage(sp,-pw*.5,-ph*.56,pw,ph);
      sctx.restore();
    }

    // 3d. Gameplay Player Marker, Aim Line & Exit Bearing Pip
    if (gameState === 'playing' || gameState === 'paused') {
      // Subtle warm brass glint on uncollected keys if very close (< 46px tactile bump)
      for (var ki = 0; ki < keysList.length; ki++) {
        var key = keysList[ki];
        if (!key.collected && Math.hypot(key.x - player.x, key.y - player.y) < 52) {
          sctx.save();sctx.translate(key.x,key.y);sctx.rotate(-.8);
          // Waxed string, numbered inventory tag, tarnish and a polished keyway.
          sctx.strokeStyle='#9e855c';sctx.lineWidth=.9;
          sctx.beginPath();sctx.moveTo(-5,-1);sctx.bezierCurveTo(-13,-9,-16,3,-8,4);sctx.stroke();
          sctx.save();sctx.translate(-9,4);sctx.rotate(.8);
          sctx.fillStyle='#b39559';sctx.fillRect(-3,0,7,8);
          sctx.fillStyle='#35250f';sctx.fillRect(0,1,1,1);
          for(var tally=0;tally<=ki&&tally<3;tally++)sctx.fillRect(-2+tally*2,3,1,4);
          sctx.restore();
          sctx.fillStyle='#825327';sctx.fillRect(-2,-1,11,3);
          sctx.lineWidth=1.7;sctx.strokeStyle='#f8d180';
          sctx.beginPath();sctx.arc(-4,0,3,0,6.29);sctx.moveTo(0,0);sctx.lineTo(8,0);
          sctx.lineTo(8,3);sctx.moveTo(5,0);sctx.lineTo(5,2);sctx.stroke();
          sctx.fillStyle='#fff5bc';sctx.fillRect(1,-1,7,.7);sctx.fillRect(-6,-3,3,1);
          sctx.fillStyle='#89633a';sctx.fillRect(1,-2,1,4);
          sctx.restore();
        }
      }
      // Subtle pale paper glint on close 1942 note
      for (var ni2 = 0; ni2 < notesList.length; ni2++) {
        var nt2 = notesList[ni2];
        if (!nt2.collected && Math.hypot(nt2.x - player.x, nt2.y - player.y) < 52) {
          sctx.fillStyle = 'rgba(232, 224, 196, 0.72)';
          sctx.fillRect(nt2.x - 4, nt2.y - 3, 8, 6);
        }
      }

      // Exit Compass Pip once 3/3 keys found
      if (player.keys >= 3) {
        var exAng = Math.atan2(EXIT_GATE.y - player.y, EXIT_GATE.x - player.x);
        var exDist = Math.hypot(EXIT_GATE.x - player.x, EXIT_GATE.y - player.y);
        if (exDist > 60) {
          var ep = 0.5 + 0.5 * Math.sin(elapsedSec * 5.2);
          sctx.fillStyle = 'rgba(92, 232, 168, ' + (0.48 + ep * 0.45).toFixed(3) + ')';
          sctx.beginPath();
          sctx.arc(player.x + Math.cos(exAng) * 28, player.y + Math.sin(exAng) * 28, 3.6, 0, Math.PI * 2);
          sctx.fill();
        }
      }

      // Returning metallic resonance indicates bearing, never a path through walls.
      if (player.metalPing > 0 && player.metalPing < 3.1) {
        var metal = player.mimic || nearestKey();
        if (metal) {
          if(player.mimic?.pulse===2){
            var ripple=10+(elapsedSec*21)%26;
            sctx.strokeStyle='rgba(220,118,76,.62)';
            sctx.beginPath();sctx.ellipse(metal.x,metal.y,ripple,ripple*.6,0,0,6.29);sctx.stroke();
          }
          var heading = Math.atan2(metal.y - player.y, metal.x - player.x);
          sctx.save();
          sctx.globalAlpha = Math.min(1, player.metalPing);
          sctx.strokeStyle = '#ffd578';
          sctx.lineWidth = 3;
          for (var arc = 0; arc < 3; arc++) {
            sctx.beginPath();
            sctx.arc(player.x, player.y, 28 + arc * 9 + (player.metalPing * 12 % 9), heading - 0.22, heading + 0.22);
            sctx.stroke();
          }
          sctx.restore();
        }
      }

      const pipe=player.pipe;
      if(pipe && pipe.age>=.4){
        // Pressure travels back from the reflected point, leaving a short
        // train of mineral droplets. It stays put when the player moves.
        sctx.save();
        sctx.translate(pipe.x,pipe.y);
        sctx.rotate(Math.atan2(pipe.dy,pipe.dx));
        const reach=Math.hypot(pipe.dx,pipe.dy);
        const fade=Math.min(1,(2.5-pipe.age)*1.8);
        sctx.strokeStyle='#a1e7ca';
        for(let d=reach;d>6;d-=14){
          const t=(pipe.age-.4)*2-(reach-d)/145;
          if(t<0)continue;
          sctx.globalAlpha=fade*(.34+.58*Math.max(0,1-t));
          sctx.beginPath();sctx.ellipse(d,0,2.5,3+Math.min(1,t)*4,0,0,6.29);sctx.stroke();
        }
        sctx.restore();
      }
      paintDrainage(sctx);
      // Local handset indicators are deliberately short-range, unlike the triangulated readout.
      for (var ri=0;ri<relays.length;ri++) {
        var phone=relays[ri];
        if (Math.hypot(phone.x-player.x,phone.y-player.y)>158 || !hasLineOfSight(player.x,player.y,phone.x,phone.y)) continue;
        sctx.save();sctx.translate(phone.x,phone.y);
        if (ri!==0 && !board) {
          sctx.fillStyle='#192220';sctx.fillRect(-13,-11,26,22);
          sctx.strokeStyle='#bcb59c';sctx.lineWidth=1.5;
          sctx.strokeRect(-13,-11,26,22);sctx.beginPath();sctx.arc(0,2,5,0,6.29);sctx.stroke();
          sctx.fillStyle='#a19c82';sctx.fillRect(-9,-8,18,3);
        }
        sctx.fillStyle=phone.live ? '#7ef1bf':'#f6d796';
        sctx.font='bold 14px monospace'; sctx.textAlign='center';
        sctx.fillText(phone.live?'ON '+phone.tag:'TEL '+phone.tag,0,-24);
        sctx.fillRect(9,6,3,3);sctx.restore();
      }

      // Ghost bearings: under stress a second pulse mirrors the player's last step.
      if (currentTension > .54 && player.moving) {
        var lag = (elapsedSec % 1.25) / 1.25;
        var heelX = player.x - Math.cos(player.angle)*42;
        var heelY = player.y - Math.sin(player.angle)*42;
        if (hasLineOfSight(player.x, player.y, heelX, heelY)) {
          sctx.strokeStyle = 'rgba(226,114,94,' + (.52*(1-lag)) + ')';
          sctx.lineWidth = 1.3;
          sctx.beginPath(); sctx.arc(heelX,heelY,4+lag*24,0,Math.PI*2); sctx.stroke();
        }
      }

      // Player facing indicator & minimal tactile pulse
      var pPulse = 0.68 + 0.32 * Math.sin(elapsedSec * (player.sneaking ? 2.2 : 4.2));
      var aimAng = player.angle + ((gyroSensor && gyroSensor.isEnabled()) ? gyroSensor.getNormX() * 0.45 : 0);
      sctx.strokeStyle = player.sneaking ? 'rgba(98, 214, 158, 0.52)' : 'rgba(154, 228, 238, 0.56)';
      sctx.lineWidth = 1.6;
      sctx.beginPath();
      sctx.moveTo(player.x, player.y);
      sctx.lineTo(player.x + Math.cos(aimAng) * 16, player.y + Math.sin(aimAng) * 16);
      sctx.stroke();

      sctx.beginPath();
      sctx.arc(player.x, player.y, player.sneaking ? 8 : 10.5, 0, Math.PI * 2);
      sctx.strokeStyle = player.sneaking
        ? 'rgba(98, 214, 158, ' + (0.32 * pPulse).toFixed(3) + ')'
        : 'rgba(154, 228, 238, ' + (0.36 * pPulse).toFixed(3) + ')';
      sctx.lineWidth = 1.3;
      sctx.stroke();

      if (!board) {
      // Overhead surveyor, canvas shoulder straps and a brass headlamp.
      // Torso turns toward the sound while boots stay on the travel axis.
      sctx.save();sctx.translate(player.x,player.y);sctx.rotate(player.angle);
      var walk=window.NightOptions?.still?0:(player.weight||0)*Math.cos(player.walk||0);
      sctx.lineCap='round';
      for(var leg=-1;leg<=1;leg+=2){
        var boot=-4+leg*walk*(player.sneaking?5:8);
        sctx.beginPath();sctx.moveTo(-2,leg*3);sctx.lineTo(boot,leg*5);
        sctx.strokeStyle='#0b1012';sctx.lineWidth=6;sctx.stroke();
        sctx.strokeStyle='#707468';sctx.lineWidth=3;sctx.stroke();
        sctx.fillStyle='#383a36';sctx.fillRect(boot-1,leg*5-2,5,4);
        sctx.fillStyle='#b8a788';sctx.fillRect(boot+3,leg*5-1,1,2);
      }
      sctx.rotate(walk*.18);
      sctx.fillStyle='#2b423e';sctx.beginPath();sctx.ellipse(-1,0,6,9.5,0,0,6.29);sctx.fill();
      for(var arm=-1;arm<=1;arm+=2){
        sctx.fillStyle='#977953';sctx.fillRect(-6,arm*5,9,1.8);
        var hand=4-arm*walk*5;
        sctx.strokeStyle='#57675c';sctx.lineWidth=3.8;
        sctx.beginPath();sctx.moveTo(0,arm*8);sctx.lineTo(hand,arm*9);sctx.stroke();
        sctx.fillStyle='#c5a47c';sctx.fillRect(hand,arm*9-1.5,2.7,3);
      }
      sctx.fillStyle='#171b1c';sctx.beginPath();sctx.arc(1,0,5.2,0,6.29);sctx.fill();
      sctx.fillStyle=player.sneaking?'#55ac87':'#96bdc8';
      sctx.beginPath();sctx.arc(2,0,4.5,0,6.29);sctx.fill();
      sctx.fillStyle='#3c524c';sctx.fillRect(1,-4,1.5,8);
      sctx.fillStyle=player.sneaking?'#84e4b4':'#e4f8fa';sctx.fillRect(5,-2,3,4);
      sctx.restore();
      }
    }

    sctx.restore();

    if(gameState==='playing')drawDive(sctx);
    if(gameState==='playing' && (pack?.t>0 || pack?.loose>0))drawSnag(sctx);
    // 4. Volumetric Cave Mist & Dust Motes
    for (var mi = 0; mi < mistWisps.length; mi++) {
      var mw = mistWisps[mi];
      var mg = sctx.createRadialGradient(mw.x, mw.y, 1, mw.x, mw.y, mw.r);
      mg.addColorStop(0, 'rgba(96, 128, 134, 0.08)');
      mg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sctx.fillStyle = mg;
      sctx.beginPath();
      sctx.arc(mw.x, mw.y, mw.r, 0, Math.PI * 2);
      sctx.fill();
    }

    if (HA && HA.updateAndDrawDust && dustMotes.length) {
      HA.updateAndDrawDust(sctx, dustMotes, 0.016, gameState === 'start' ? titleTime : elapsedSec, CANVAS_W, CANVAS_H, 'rgba(182, 212, 218, 0.34)');
    }

  }

  function finishBunkerFrame(HA){
    // 5. Final Per-Pixel Bayer 4x4 Dither + RGB Chromatic Aberration + Dark Adaptation Pass
    var pScreenX = (gameState === 'playing' || gameState === 'paused') ? (player.x - camX) * WORLD_SCALE : CANVAS_W * 0.5;
    var pScreenY = (gameState === 'playing' || gameState === 'paused') ? (player.y - camY) * WORLD_SCALE : CANVAS_H * 0.46;
    var daFlash = darkAdapt ? darkAdapt.getFlash() : 0;
    var daBlind = darkAdapt ? darkAdapt.getBlind() : 0;
    var breathLid = (gameState === 'playing' && player.sneaking && player.breath < 0.42)
      ? (1 - player.breath / 0.42) * 0.24
      : 0;
    var chroma = predator.echoAlertFlash > 0.2 || currentTension > 0.72 ? 1 : 0;

    if (HA && HA.renderNightPass) {
      HA.renderNightPass(sceneCtx, mainCtx, outImg, {
        mode: 'crt',
        beamCx: pScreenX,
        beamCy: pScreenY,
        beamRadius: 165,
        beamPower: 0.78,
        ambient: 0.88,
        flash: daFlash * 0.45,
        darkBlind: daBlind * 0.65,
        panic: Math.max(currentTension, predator.echoAlertFlash * 0.75),
        eyelidAmt: breathLid,
        chromaShift: chroma,
        scanlines: true,
        time: gameState === 'start' ? titleTime : elapsedSec
      });
    } else {
      mainCtx.drawImage(sceneCanvas, 0, 0);
    }

  }

  // Show the bearing on the player, never the end of the trajectory.
  // A wall in the dark stays undiscovered until the impact is heard.
  function drawStoneAim(g) {
    g.save();
    g.translate((player.x-camX)*WORLD_SCALE,(player.y-camY)*WORLD_SCALE);
    g.rotate(tossAngle(rockAim.angle));
    g.lineWidth=1.65;
    g.strokeStyle=g.fillStyle=rockAim.cancel?'#ff8974':'#f7d597';
    g.shadowColor='#17100b';
    g.shadowBlur=3;
    var r = player.sneaking ? 32 : 46;
    g.beginPath();
    if (rockAim.cancel) {
      g.moveTo(15,-4);g.lineTo(23,4);g.moveTo(23,-4);g.lineTo(15,4);
      g.stroke();
    } else {
      g.arc(0,0,17,-.44,.44);
      g.moveTo(r-6,-4);g.lineTo(r,0);g.lineTo(r-6,4);
      g.stroke();
      for (var x=22;x<r-6;x+=5) g.fillRect(x,-1,2,2);
    }
    g.restore();
  }

  function drawBunkerStick(mainCtx){
    if (rockAim && gameState === 'playing') drawStoneAim(mainCtx);
    // 6. Subtle Floating Virtual Thumb-Stick Overlay (drawn sharp after night pass)
    if (stick.active && stick.movedMax >= 7 && gameState === 'playing') {
      mainCtx.save();
      mainCtx.beginPath();
      mainCtx.arc(stick.startX, stick.startY, 28, 0, Math.PI * 2);
      mainCtx.strokeStyle = 'rgba(136, 216, 226, 0.34)';
      mainCtx.lineWidth = 1.2;
      mainCtx.stroke();

      mainCtx.beginPath();
      mainCtx.arc(stick.curX, stick.curY, 10, 0, Math.PI * 2);
      mainCtx.fillStyle = 'rgba(136, 216, 226, 0.24)';
      mainCtx.fill();
      mainCtx.strokeStyle = 'rgba(186, 240, 246, 0.72)';
      mainCtx.lineWidth = 1.2;
      mainCtx.stroke();
      mainCtx.restore();
    }
  }

  function renderCaptureSequence() {
    window.GemaStage?.hide();
    var HA = window.HorrorArtisanal;
    if (captureElapsed < 0.35) {
      // 0.35s Dread-Beat: Vacuum Silence freeze-frame with giant predator face emerging in stark relief!
      sceneCtx.fillStyle = '#030203';
      sceneCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      var sp = corpseSprites[captureElapsed>.24 ? 1 : 0];
      if (sp) {
        var zoom = 1.45 + Math.pow(captureElapsed/.35,3)*.72;
        var dw = sp.width * zoom;
        var dh = sp.height * zoom;
        var jx = (Math.random() - 0.5) * 4;
        var jy = (Math.random() - 0.5) * 3;
        // First the outline reflects back in broken strips, then the face breaks the surface.
        var reveal=captureElapsed/.35, bearing=predator.x<player.x?-1:1;
        sceneCtx.save();
        sceneCtx.translate(CANVAS_W*.5+bearing*(1-reveal)*32+jx,CANVAS_H*.45+jy);
        sceneCtx.rotate(bearing*(1-reveal)*.28);
        for(var band=0;band<18;band++){
          var drift=Math.sin(band*6.8+reveal*9)*(1-reveal)*18;
          sceneCtx.globalAlpha=Math.min(1,.15+reveal+band*.022);
          sceneCtx.drawImage(sp,0,sp.height*band/18,sp.width,sp.height/18,
            -dw*.5+drift,-dh*.48+band*dh/18,dw,dh/18+1);
        }
        sceneCtx.restore();
      }
      if (HA && HA.renderNightPass) {
        HA.renderNightPass(sceneCtx, mainCtx, outImg, {
          mode: 'crt',
          beamCx: CANVAS_W * 0.5,
          beamCy: CANVAS_H * 0.44,
          beamRadius: 120,
          beamPower: 1.05,
          ambient: 0.14,
          panic: 0.95,
          chromaShift: 3,
          scanlines: true,
          time: captureElapsed
        });
      } else {
        mainCtx.drawImage(sceneCanvas, 0, 0);
      }
    } else {
      // 0.85s 3-Frame Lunging Jumpscare!
      if (!captureLungeStarted) {
        captureLungeStarted = true;
        if (window.BunkerAudio) {
          window.BunkerAudio.playScareStinger();
          window.BunkerAudio.playVocalHorror('shriek_scare', 0, 0, -0.25, 1.0);
          window.BunkerAudio.vibrate([120, 40, 220], 'heavy');
        }
      }
      var lungeProg = Math.min(1, (captureElapsed - 0.35) / 0.85);
      if (HA && HA.drawLungingScare) {
        HA.drawLungingScare(mainCtx, CANVAS_W, CANVAS_H, 'corpse', lungeProg);
      }
    }
  }

  // ================= MAIN LOOP (STRICT dt <= 0.05) =================
  // Director’s Cut pauses the simulation until the investigation resolves.
  var chapter=window.MalamInvestigation('Cabang timur • pos ukur','#8ac4bc',function sluice(r){
    var a=1,b=2,target=Math.random()<.5?4:5,read=false,lit=false;
    function art(){
      return '<path d="M0 30H98V4H15v138m166 0V5h65v26h74M0 103h320" fill="none" stroke-width="6"/>'+
        [a,b].map((v,i)=>'<g transform="translate('+(87+i*142)+' 0)"><rect x="-34" y="16" width="68" height="106" rx="17"/><rect class="pulse" x="-26" y="'+(108-v*15)+'" width="52" height="'+(v*15)+'" fill="#245657"/><text x="-14" y="42">'+(i?'B':'A')+' '+v+'</text></g>').join('')+
        '<path d="M120 78h78M120 86h78"/><circle cx="159" cy="82" r="14"/><path d="M147 78l24 8m-8-16l-8 24"/>';
    }
    function station(){
      r.room('Cabang timur • pintu air',art(),r.haunted?'Dari pipa, Bayu menyebut nomor ranjang. Mana mungkin bangsal terhubung ke sini?':'“Mas, bisa dengar saya? Ini Idris. Air sudah sampai leher.” Suara juru ukur itu masuk lewat pipa udara.',
        read?'Target A '+target+' • B '+(6-target):'Baca tinggi air pada dinding. Verifikasi lewat pipa sebelum menyalakan pompa.',
        [['wall','Turun ke bak ukur',wall],['pipe','Dengar pipa',pipe],['pump','Rumah pompa',()=>pump()]]);
    }
    function wall(){
      read=true;
      r.room('Bak ukur 1942',art(), 'Ada garis baru setinggi dagu, ditulis dengan oli. “Kalau meter B ditambah A bukan enam, pintu bisa jebol.”',
        'Batas aman A '+target+' • Jumlah kedua meter 6.',[['back','Naik tangga',station]]);
    }
    function pipe(){
      lit=true;
      r.room('Pipa udara',art(),'“Buka dua-duanya!” Lalu tiga ketukan. Pak Idris berbisik, “Jangan. Yang barusan bukan suara saya. B cukup '+(6-target)+'.”',
        'Meter B '+(6-target)+' • Katup pindah memindahkan satu takaran B ke A.',
        [['back','Kembali',station]]);
    }
    function pump(msg){
      if(!read||!lit)return r.room('Rumah pompa',art(),'Tuasnya bergetar. Aku belum tahu dua angka aman itu.','Periksa bak ukur dan pipa udara.',[['back','Kembali',station]]);
      if(a===target&&a+b===6)return r.room('Di balik jeruji',art(),'“Udah turun. Tolong congkel teralinya, Mas.” Di samping Pak Idris ada bayangan serupa yang tak ikut bergerak.',
        'Mencongkel terali membocorkan posisimu. Mengunci bak memberimu waktu untuk mengisi batu.',
        [['save','Congkel terali',()=>r.finish(true,'Pak Idris mengembalikan kompasmu di luar. Jarumnya menunjuk ke bawah tanah.','chain')],
         ['leave','Gembok bak',()=>r.finish(false,'Kau membawa pulang catatan Pak Idris. Halaman terakhirnya basah setiap jam dua.')]]);
      r.room('Panel pemindah',art(),msg||'Katup isi memompa ke B. Katup pindah mengalirkan B ke A. Meter maksimum lima.',
        'A '+a+'/'+target+' • B '+b+'/'+(6-target)+' • Jumlah '+(a+b)+'/6',
        [['fill','Isi B +1',()=>{if(b===5){r.damaged=true;b=0;pump('Pipa bocor. Air B terkuras.');}else{b++;pump();}}],
        ['shift','B → A',()=>{if(b&&a<5){a++;b--;pump();}else pump('Tak ada ruang untuk mengalirkan air.');}],
        ['flush','Kuras kedua bak',()=>{a=b=0;pump();}]]);
    }
    station();
  },function(saved,r){
    if(saved){
      notifyPredatorNoise(player.x,player.y,r.damaged?440:285,2,'Jeruji patah. Dia mendengar kita.', 'key');
      player.breath=1;
      setWhisper('Pak Idris keluar. Pecahan besi berdenting. Menjauh sekarang.', 'alert',3);
    }else{player.pebbles=player.maxPebbles;setWhisper('Kantong batu Pak Idris sekarang milikmu.','good',3);}
  });
  function loop(now) {
    if(chapter.active||chapter.cut&&!chapter.done&&(gameState==='playing'&&player.keys>=1&&!player.muster.active&&!pack?.t)){
      if(!chapter.active){resetInputState();chapter.enter();}
      requestAnimationFrame(loop);return;
    }
    if (window.Malam?.frame && !window.Malam.frame(now)) { requestAnimationFrame(loop); return; }
    requestAnimationFrame(loop);

    if (!lastFrameTime) lastFrameTime = now;
    var dt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    if (gameState === 'start') {
      updateTitlePreview(dt);
      renderScene();
    } else if (gameState === 'playing') {
      elapsedSec += dt;
      if(pullPack(dt)){
        if(gameState==='playing'){
          updateHudAndTension(dt);
          renderScene();
        }
        return;
      }
      updateEscape(dt);
      updatePlayer(dt);
      if (gameState === 'playing') {
        updatePebbles(dt);
        updateWaves(dt);
        updatePredator(dt);
        if (gameState === 'playing' && !pack?.t) monitorPhones(dt);
        if(!pack?.t){
          updateAmbientDrips(dt);
          updateFalseCuesAndIron(dt);
          updateMicInput(dt);
        }
        if (darkAdapt) darkAdapt.update(dt);
        updateDecayAndMist(dt);
        updateHudAndTension(dt);
      }
      renderScene();
    } else if (gameState === 'capture') {
      captureElapsed += dt;
      renderCaptureSequence();
      if (captureElapsed >= 1.20) {
        finishGameOver();
      }
    }
  }

  // ================= INPUT HANDLERS =================
  function canvasToLocal(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    if(window.GemaStage?.live){
      var logical=Math.max(CANVAS_W/rect.width,CANVAS_H/rect.height);
      return {x:CANVAS_W/2+(clientX-rect.left-rect.width/2)*logical,
        y:CANVAS_H/2+(clientY-rect.top-rect.height/2)*logical};
    }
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

    var maxR = 28;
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
    var wasTap = e && e.type === 'pointerup' && stick.movedMax < 7 && dur < 260;
    stick.active = false;
    stick.pointerId = null;
    stick.dx = 0;
    stick.dy = 0;

    // Releasing the movement finger on the sniff beat is a stop, not
    // a second clap. The dedicated TEPUK control still works deliberately.
    if (wasTap && gameState === 'playing' && !predator.inhale && !player.tread?.duet) {
      triggerClapQuiet();
    }
  }

  canvas.addEventListener('pointerup', endStick);
  canvas.addEventListener('pointercancel', endStick);
  canvas.addEventListener('lostpointercapture', endStick);

  // Thumb Deck Buttons (0ms pointerdown + click keyboard/a11y parity + setPointerCapture/lostpointercapture on NAPAS!)
  function bindInstantTapButton(btn, fn) {
    btn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      fn();
    });
    btn.addEventListener('click', function (e) {
      if (e.detail !== 0) return; // Keyboard and assistive activation only.
      e.preventDefault();
      fn();
    });
  }

  bindInstantTapButton(btnClap, triggerClapQuiet);
  bindInstantTapButton(btnSonar, triggerEchoLoud);
  function dragStone(e) {
    if (rockAim?.id !== e.pointerId) return;
    var x = e.clientX - rockAim.x, y = e.clientY - rockAim.y;
    var d = Math.hypot(x, y);
    if (d >= 12) {
      rockAim.angle = Math.atan2(y, x);
      rockAim.cancel = false;
    } else if (d < 8 && rockAim.angle !== null) rockAim.cancel = true;
    var state = rockAim.cancel ? 'cancel' : 'ready';
    if (btnPebble.dataset.aim !== state) btnPebble.dataset.aim = state;
  }

  btnPebble.addEventListener('pointerdown', function(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    armStone(e.pointerId, e.clientX, e.clientY);
    if (rockAim?.id === e.pointerId) {
      try { btnPebble.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });
  btnPebble.addEventListener('pointermove', dragStone);
  btnPebble.addEventListener('pointerup', function(e) {
    dragStone(e);
    finishStone(e.pointerId);
  });
  function abortStone(e) {
    if (rockAim?.id === e.pointerId) dropAim();
  }
  btnPebble.addEventListener('pointercancel', abortStone);
  btnPebble.addEventListener('lostpointercapture', abortStone);
  btnPebble.addEventListener('click', function(e) {
    if (e.detail === 0 && !rockAim && !chapter.active) triggerPebble();
  });

  btnSneak.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    if(sneakHeldBtn||gameState!=='playing'||chapter.active)return;
    sneakHeldBtn = true;
    sneakPointerId = e.pointerId;
    try { btnSneak.setPointerCapture(e.pointerId); } catch (err) {}
    updateSneakState();
  });

  function releaseSneakBtn(e) {
    if (!sneakHeldBtn) return;
    if (e && e.pointerId !== undefined && sneakPointerId !== null && e.pointerId !== sneakPointerId) return;
    sneakHeldBtn = false;
    sneakPointerId = null;
    updateSneakState();
  }

  btnSneak.addEventListener('pointerup', releaseSneakBtn);
  btnSneak.addEventListener('pointercancel', releaseSneakBtn);
  btnSneak.addEventListener('lostpointercapture', releaseSneakBtn);

  window.addEventListener('blur', function () {
    resetInputState();
  });

  window.addEventListener('keydown', function (e) {
    if (interruptsWalk(e)) { e.preventDefault(); return; }
    keysDown[e.code] = true;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyC') {
      sneakHeldKey = true;
      updateSneakState();
    }
    if (gameState === 'playing') {
      if (e.code === 'KeyQ' || (e.code === 'KeyF' && !nearPipe(well) && !nearPipe(sump))) {
        e.preventDefault();
        triggerClapQuiet();
      } else if (e.code === 'Space') {
        e.preventDefault();
        triggerEchoLoud();
      } else if (e.code === 'KeyE') {
        e.preventDefault();
        if (!e.repeat) armStone('keys');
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
    if (e.code === 'KeyE') finishStone('keys');
    aimKeys.delete(e.code);
    keysDown[e.code] = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyC') {
      sneakHeldKey = false;
      updateSneakState();
    }
  });

  // Pause / Arsip / Mute / Start / Sensors
  function openPause() {
    if (gameState !== 'playing') return;
    gameState = 'paused';
    wirePanel.hidden = true;
    resetInputState();
    renderArsipList();
    if (hudNotesPip) hudNotesPip.hidden = true;
    modalPause.hidden = false;
    if (window.BunkerAudio) window.BunkerAudio.setPaused(true);
  }

  function closePause() {
    if (gameState !== 'paused') return;
    modalPause.hidden = true;
    gameState = 'playing';
    lastFrameTime = performance.now();
    if (window.BunkerAudio) window.BunkerAudio.setPaused(false);
  }

  function toggleMute() {
    stats.muted = !stats.muted;
    saveStats(stats);
    updateSoundIcons();
    if (window.BunkerAudio) window.BunkerAudio.setMuted(stats.muted);
  }

  btnHelp.addEventListener('click', openPause);
  btnResume.addEventListener('click', closePause);
  btnMute.addEventListener('click', toggleMute);

  btnQuit.addEventListener('click', function () {
    pack=null;
    restoreStoneButton();
    modalPause.hidden = true;
    metaReturnOverlay.hidden = true;
    gameState = 'start';
    resetInputState();
    clearPoints();
    waves = [];
    echoApparitions = [];
    clearRadars();
    setGameplayHudVisible(false);
    screenStart.hidden = false;
    if (window.BunkerAudio) {
      window.BunkerAudio.setPaused(false);
      window.BunkerAudio.stopAmbience();
    }
    document.title = 'GEMA — Bunker Belanda 1942';
    refreshStartMeta();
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
        setMicToggleUI((res && res.ok) ? 'active' : ((res && res.status) || 'denied'));
      }).catch(function () {
        micBusy = false;
        setMicToggleUI('denied');
      });
    });
  }

  if (btnGyroToggle) {
    btnGyroToggle.addEventListener('click', function () {
      if (!gyroSensor || gyroBusy) return;
      if (gyroSensor.isEnabled()) {
        gyroSensor.disable();
        setGyroToggleUI('off');
        return;
      }
      if (!gyroSensor.isSupported()) {
        setGyroToggleUI('unsupported');
        return;
      }
      gyroBusy = true;
      setGyroToggleUI('pending');
      gyroSensor.enable().then(function (res) {
        gyroBusy = false;
        setGyroToggleUI((res && res.ok) ? 'active' : ((res && res.status) || 'denied'));
      }).catch(function () {
        gyroBusy = false;
        setGyroToggleUI('denied');
      });
    });
  }

  btnStart.addEventListener('click', startGame);
  btnRetry.addEventListener('click', startGame);
  btnReplay.addEventListener('click', startGame);

  // ================= META-HORROR: TAB VISIBILITY =================
  var returnLines = [
    'layar redup tak menyembunyikan suara napasmu.',
    'ia tetap berdiri di lorong yang sama saat kamu pergi.',
    'jangan tutup layar — gema detak jantungmu masih terdengar.'
  ];

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (gameState === 'playing') {
        document.title = 'jangan bersuara...';
        if (window.BunkerAudio) window.BunkerAudio.setPaused(true);
      }
    } else if (gameState === 'playing') {
      lastFrameTime = performance.now();
      document.title = 'GEMA [' + player.keys + '/3] — Sektor IV';
      if (window.BunkerAudio) {
        window.BunkerAudio.setPaused(false);
        window.BunkerAudio.playPredatorSniff(Math.random() > 0.5 ? 0.8 : -0.8, 0.55);
      }
      metaReturnText.textContent = returnLines[Math.floor(Math.random() * returnLines.length)];
      metaReturnOverlay.hidden = false;
      metaReturnTimer = 2.1;
    }
  });

  // Read-only diagnostic & QA inspection hook
  window.__gemaInspect = {
    state: function () { return gameState; },
    player: function () { return { x: player.x, y: player.y, keys: player.keys, breath: player.breath, pebbles: player.pebbles }; },
    predator: function () { return { x: predator.x, y: predator.y, state: predator.state }; },
    stageHunterNear: function () {
      if (gameState !== 'playing') return;
      predator.x = player.x + 56;
      predator.y = player.y - 108;
      predator.angle = Math.atan2(player.y - predator.y, player.x - predator.x);
      predator.state = 'HUNT';
      predator.graceTimer = 2.5;
      player.sonarCd = 0;
      triggerEchoLoud();
    },
    triggerCaptureNow: function () {
      if (gameState === 'playing') triggerCapture();
    },
    triggerVictoryNow: function () {
      if (gameState === 'playing') {
        player.keys = 3;
        notesFoundCount = 3;
        triggerVictory();
      }
    }
  };

  // ================= WARUNGINDIE SDK PARENT COMMAND HOOKS =================
  if (window.WarungIndieSDK && typeof window.WarungIndieSDK.onParentCommand === 'function') {
    window.WarungIndieSDK.onParentCommand('mute', function (m) {
      stats.muted = !!m;
      saveStats(stats);
      updateSoundIcons();
      if (window.BunkerAudio) window.BunkerAudio.setMuted(stats.muted);
    });
    var ownsParentPause = false;
    window.WarungIndieSDK.onParentCommand('pause', function (p) {
      if (p === ownsParentPause || (p && gameState === 'paused')) return;
      ownsParentPause = p;
      if (p && gameState === 'playing') openPause();
      else if (!p && gameState === 'paused') closePause();
      else if (window.BunkerAudio) window.BunkerAudio.setPaused(p);
    });
  }

  // ================= BOOT =================
  syncCanvasAspect();
  window.addEventListener('resize', syncCanvasAspect);
  initArtisanalAssets();
  refreshStartMeta();
  updateHardToggleUI();
  setGameplayHudVisible(false);
  requestAnimationFrame(loop);
})();
