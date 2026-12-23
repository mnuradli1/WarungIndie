/* KOSAN 02:00: METERAN MATI — 2D Top-Down Raycast Horror Engine */
(function () {
  'use strict';

  var Audio = window.KosanAudio;
  var FX = window.HorrorFX || null;
  var proAudio = (window.HorrorAudioPro && window.HorrorAudioPro.create)
    ? window.HorrorAudioPro.create('kosan')
    : null;
  var mic = (window.HorrorMic && window.HorrorMic.create)
    ? window.HorrorMic.create()
    : null;
  var darkAdapt = (FX && FX.createDarkAdaptation)
    ? FX.createDarkAdaptation()
    : null;

  // --- WORLD & CONSTANTS ---
  var WORLD_W = 480;
  var WORLD_H = 640;
  var PLAYER_R = 13;
  var TOTAL_NIGHT_SECONDS = 210; // 3.5 minutes: 02:00 -> 04:30 (150 in-game mins)
  var FLASHLIGHT_HALF_CONE = 38 * Math.PI / 180; // ~76 deg cone
  var FLASHLIGHT_RANGE = 250;
  var STORAGE_KEY = 'kosan02_memory_v1';

  // --- DOM REFERENCES ---
  var shellEl = document.getElementById('phone-shell');
  var canvas = document.getElementById('game-canvas');
  var ctx = canvas.getContext('2d');
  var hudTop = document.getElementById('hud-top');
  var hudClock = document.getElementById('hud-clock');
  var hudMeterBox = document.getElementById('hud-meter-box');
  var hudMeterPct = document.getElementById('hud-meter-pct');
  var hudMeterBar = document.getElementById('hud-meter-bar');
  var hudBreathPct = document.getElementById('hud-breath-pct');
  var hudBreathBar = document.getElementById('hud-breath-bar');
  var hudRoom = document.getElementById('hud-room');
  var hudMicDot = document.getElementById('hud-mic-dot');
  var hudLore = document.getElementById('hud-lore');
  var hudAlert = document.getElementById('hud-alert');

  var vignetteEl = document.getElementById('vignette-overlay');
  var jumpscareEl = document.getElementById('jumpscare-layer');
  var whisperBox = document.getElementById('whisper-box');
  var actionProgEl = document.getElementById('action-progress');
  var actionProgLabel = document.getElementById('action-progress-label');
  var actionProgFill = document.getElementById('action-progress-fill');
  var dragHintEl = document.getElementById('drag-hint');

  var controlsBar = document.getElementById('controls-bar');
  var btnInteract = document.getElementById('btn-interact');
  var btnInteractIcon = document.getElementById('btn-interact-icon');
  var btnInteractProg = document.getElementById('btn-interact-prog');
  var btnInteractLabel = document.getElementById('btn-interact-label');
  var btnHide = document.getElementById('btn-hide');
  var btnHideLabel = document.getElementById('btn-hide-label');
  var btnRulesHud = document.getElementById('btn-rules-hud');
  var btnMuteHud = document.getElementById('btn-mute-hud');

  var edgeEls = {
    top: document.getElementById('edge-top'),
    bottom: document.getElementById('edge-bottom'),
    left: document.getElementById('edge-left'),
    right: document.getElementById('edge-right')
  };
  var edgeTimers = { top: 0, bottom: 0, left: 0, right: 0 };

  var screenStart = document.getElementById('screen-start');
  var screenGameOver = document.getElementById('screen-gameover');
  var screenVictory = document.getElementById('screen-victory');
  var modalRules = document.getElementById('modal-rules');
  var modalLore = document.getElementById('modal-lore');
  var loreEyebrow = document.getElementById('lore-eyebrow');
  var loreTitle = document.getElementById('lore-title');
  var loreBody = document.getElementById('lore-body');
  var loreCount = document.getElementById('lore-count');

  var modeToggleCard = document.getElementById('mode-toggle-card');
  var modeNightmareToggle = document.getElementById('mode-nightmare-toggle');
  var modeNightmareBadge = document.getElementById('mode-nightmare-badge');
  var btnMicToggle = document.getElementById('btn-mic-toggle');

  var metaClockNote = document.getElementById('meta-clock-note');
  var metaMemoryNote = document.getElementById('meta-memory-note');
  var goReasonEl = document.getElementById('gameover-reason');
  var goTimeEl = document.getElementById('go-time');
  var goTokensEl = document.getElementById('go-tokens');
  var goFixesEl = document.getElementById('go-fixes');
  var goLoreEl = document.getElementById('go-lore');
  var goTipEl = document.getElementById('go-tip');
  var winModeBadge = document.getElementById('win-mode-badge');
  var winDescEl = document.getElementById('win-desc');
  var winTokensEl = document.getElementById('win-tokens');
  var winFixesEl = document.getElementById('win-fixes');
  var winLoreEl = document.getElementById('win-lore');

  // --- MAP GEOMETRY (WALLS & FURNITURE) ---
  // Tall solids block movement AND cast 2D flashlight shadows
  var TALL_RECTS = [
    // Outer boundary walls
    { x: 0, y: 0, w: WORLD_W, h: 24 },
    { x: 0, y: WORLD_H - 24, w: WORLD_W, h: 24 },
    { x: 0, y: 0, w: 24, h: WORLD_H },
    { x: WORLD_W - 24, y: 0, w: 24, h: WORLD_H },

    // Kamar Mandi walls (top-left: doorway y 128..210)
    { x: 204, y: 24, w: 12, h: 104 },
    { x: 24, y: 206, w: 192, h: 12 },

    // Sekat / Partisi Lorong (tactical LOS breaker in corridor)
    { x: 314, y: 152, w: 26, h: 82 },

    // Kamar Tidur walls (bottom-left: top doorway x 165..272, side doorway y 518..616)
    { x: 24, y: 342, w: 142, h: 12 },
    { x: 270, y: 342, w: 12, h: 174 },

    // Ruang Dapur divider (top doorway x 356..456)
    { x: 282, y: 378, w: 74, h: 12 },

    // Lemari Pakaian (tall wardrobe in bedroom)
    { x: 228, y: 358, w: 38, h: 86 }
  ];

  // Low furniture blocks movement, lets flashlight beam pass over
  var LOW_RECTS = [
    { x: 30, y: 30, w: 76, h: 68, kind: 'bak' },        // Bak mandi
    { x: 34, y: 534, w: 94, h: 74, kind: 'bed' },       // Kasur
    { x: 34, y: 358, w: 70, h: 38, kind: 'desk' },      // Meja belajar
    { x: 394, y: 496, w: 56, h: 108, kind: 'kitchen' }  // Meja kompor & galon
  ];

  var ALL_COLLIDERS = TALL_RECTS.concat(LOW_RECTS);

  // Build raycast segments from tall walls/furniture
  var shadowSegments = [];
  function buildShadowSegments() {
    shadowSegments = [];
    for (var i = 0; i < TALL_RECTS.length; i++) {
      var r = TALL_RECTS[i];
      var x1 = r.x, y1 = r.y, x2 = r.x + r.w, y2 = r.y + r.h;
      shadowSegments.push({ x1: x1, y1: y1, x2: x2, y2: y1 });
      shadowSegments.push({ x1: x2, y1: y1, x2: x2, y2: y2 });
      shadowSegments.push({ x1: x2, y1: y2, x2: x1, y2: y2 });
      shadowSegments.push({ x1: x1, y1: y2, x2: x1, y2: y1 });
    }
  }
  buildShadowSegments();

  // Interactive world anchors
  var INTERACTABLES = {
    meter: { id: 'meter', x: 446, y: 256, radius: 52, label: 'ISI TOKEN PLN', icon: '\u26A1' },
    faucet: { id: 'faucet', x: 112, y: 74, radius: 52, label: 'TUTUP KERAN AIR', icon: '\uD83D\uDCA7' },
    curtain: { id: 'curtain', x: 36, y: 472, radius: 52, label: 'TARIK GORDEN', icon: '\u25A3' },
    door: { id: 'door', x: 348, y: 36, radius: 54, label: 'KUNCI PINTU', icon: '\uD83D\uDD12' },
    lore1: { id: 'lore1', x: 74, y: 398, radius: 48, label: 'BACA CATATAN MEJA', icon: '\uD83D\uDCC4', loreIndex: 0 },
    lore2: { id: 'lore2', x: 192, y: 72, radius: 48, label: 'BACA CATATAN KERAMIK', icon: '\uD83D\uDCC4', loreIndex: 1 },
    lore3: { id: 'lore3', x: 320, y: 404, radius: 48, label: 'BACA CATATAN DAPUR', icon: '\uD83D\uDCC4', loreIndex: 2 }
  };

  // 3 Discoverable Eerie Sticky-Notes (Catatan Penghuni Lama Kamar 04)
  var LORE_NOTES = [
    {
      id: 'lore1',
      num: '1/3',
      loc: 'MEJA KAMAR TIDUR',
      title: 'Sobekan Buku Harian — Raka (Penghuni Okt)',
      body: '“Malam ketiga di Kamar 04. Setiap jam 02:00 persis, jangkrik di belakang kosan mati total lalu pintu diketuk 3 kali pelan.\n\nKalau gorden jendela tersibak sendiri dan kamu dengar cekikikan perempuan di luar kaca—JANGAN DITENGOK. Jalan merunduk, tarik gordennya, lalu matikan senter HP.”'
    },
    {
      id: 'lore2',
      num: '2/3',
      loc: 'KERAMIK DEKAT BAK MANDI',
      title: 'Tempelan Lakban Basah — Kamar Mandi',
      body: '“Kerannya bukan dol. Jam 02:15 selalu diputar dari dalam padahal pintu kamar mandi kututup rapat.\n\nKemarin aku nemu segumpal rambut basah menyumbat lubang pembuangan. Cepat matikan kerannya sebelum genangan airnya melebar... suara tetesannya bikin kita gagal dengar langkah basah di lorong.”'
    },
    {
      id: 'lore3',
      num: '3/3',
      loc: 'DINDING DAPUR / JEMURAN',
      title: 'Kwitansi Token PLN yang Diremas',
      body: '“Tadi siang aku protes ke Ibu Kos kenapa token Kamar 04 selalu tersedot habis tiap jam dua pagi padahal lampu kamar mati.\n\nIbu Kos cuma menunduk lalu berbisik: ‘Kamar 05 sudah kosong dua tahun sejak mahasiswi itu hilang, Nak... tapi kabelnya masih nyambung ke meteranmu.’”'
    }
  ];

  // Patrol waypoints inside the kosan
  var PATROL_POINTS = [
    { x: 352, y: 66 },  // 0: Front door entry
    { x: 266, y: 112 }, // 1: Upper corridor west
    { x: 395, y: 122 }, // 2: Upper corridor east
    { x: 266, y: 268 }, // 3: Mid corridor central
    { x: 392, y: 268 }, // 4: Near Meteran
    { x: 162, y: 168 }, // 5: Bathroom doorway peek
    { x: 196, y: 312 }, // 6: Bedroom doorway peek
    { x: 398, y: 432 }, // 7: Kitchen doorway
    { x: 185, y: 470 }  // 8: Inside bedroom peek (late night / meter out)
  ];

  // --- OFFSCREEN CACHED MAPS (POTATO-PHONE 60 FPS OPTIMIZATION) ---
  var darkMapCanvas = document.createElement('canvas');
  darkMapCanvas.width = WORLD_W;
  darkMapCanvas.height = WORLD_H;
  var darkMapCtx = darkMapCanvas.getContext('2d');

  var litMapCanvas = document.createElement('canvas');
  litMapCanvas.width = WORLD_W;
  litMapCanvas.height = WORLD_H;
  var litMapCtx = litMapCanvas.getContext('2d');

  function preRenderMaps() {
    // Deterministic hash for subtle weathered ceramic tile variation
    function tileHash(a, b) {
      var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
      return n - Math.floor(n);
    }

    // 1. DARK MEMORY MAP (subtle Darkwood blueprint outline visible outside flashlight)
    var d = darkMapCtx;
    d.fillStyle = '#030407';
    d.fillRect(0, 0, WORLD_W, WORLD_H);

    // Faint room floor distinction
    d.fillStyle = '#06080d';
    d.fillRect(24, 24, WORLD_W - 48, WORLD_H - 48);

    // Faint furniture memory outlines in dark
    d.strokeStyle = 'rgba(65, 82, 110, 0.14)';
    d.lineWidth = 1;
    for (var fi = 0; fi < LOW_RECTS.length; fi++) {
      var lf = LOW_RECTS[fi];
      d.strokeRect(lf.x + 0.5, lf.y + 0.5, lf.w - 1, lf.h - 1);
    }

    // Faint memory outline of walls
    d.fillStyle = '#0c1018';
    d.strokeStyle = 'rgba(72, 92, 122, 0.24)';
    d.lineWidth = 1;
    for (var i = 0; i < TALL_RECTS.length; i++) {
      var r = TALL_RECTS[i];
      d.fillRect(r.x, r.y, r.w, r.h);
      d.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
    }

    // Faint doorway threshold lines
    d.setLineDash([4, 4]);
    d.strokeStyle = 'rgba(92, 115, 148, 0.2)';
    d.beginPath();
    d.moveTo(210, 128); d.lineTo(210, 206); // Bathroom door
    d.moveTo(166, 348); d.lineTo(270, 348); // Bedroom door
    d.moveTo(276, 516); d.lineTo(276, 616); // Side passage
    d.moveTo(356, 384); d.lineTo(456, 384); // Kitchen passage
    d.stroke();
    d.setLineDash([]);

    // Faint room labels in dark memory
    d.fillStyle = 'rgba(110, 130, 160, 0.18)';
    d.font = 'bold 10px monospace';
    d.textAlign = 'center';
    d.fillText('KAMAR MANDI', 114, 155);
    d.fillText('LORONG', 350, 310);
    d.fillText('KAMAR TIDUR', 148, 492);
    d.fillText('DAPUR / JEMUR', 366, 466);

    // 2. LIT DETAILED MAP (drawn inside flashlight raycast polygon)
    var l = litMapCtx;
    l.fillStyle = '#181b21';
    l.fillRect(0, 0, WORLD_W, WORLD_H);

    // Base floor zones
    l.fillStyle = '#252932'; // Corridor worn ceramic
    l.fillRect(24, 24, WORLD_W - 48, WORLD_H - 48);

    l.fillStyle = '#1f313b'; // Bathroom damp bluish ceramic
    l.fillRect(24, 24, 182, 184);

    l.fillStyle = '#2d2825'; // Bedroom warm aged ceramic
    l.fillRect(24, 352, 248, 264);

    l.fillStyle = '#22262a'; // Kitchen / jemuran rough cement
    l.fillRect(280, 388, 176, 228);

    // Weathered individual ceramic tiles & grime variation
    var tileSize = 28;
    for (var ty = 24; ty < WORLD_H - 24; ty += tileSize) {
      for (var tx = 24; tx < WORLD_W - 24; tx += tileSize) {
        var hVal = tileHash(tx, ty);
        if (hVal > 0.62) {
          l.fillStyle = 'rgba(255, 250, 240, ' + ((hVal - 0.62) * 0.08).toFixed(3) + ')';
          l.fillRect(tx + 1, ty + 1, tileSize - 2, tileSize - 2);
        } else if (hVal < 0.34) {
          l.fillStyle = 'rgba(0, 0, 0, ' + ((0.34 - hVal) * 0.24).toFixed(3) + ')';
          l.fillRect(tx + 1, ty + 1, tileSize - 2, tileSize - 2);
        }
        // Occasional hairline crack in old kosan tile
        if (hVal > 0.91) {
          l.strokeStyle = 'rgba(10, 12, 16, 0.42)';
          l.lineWidth = 0.8;
          l.beginPath();
          l.moveTo(tx + 5, ty + 6);
          l.lineTo(tx + 15, ty + 14);
          l.lineTo(tx + 22, ty + 23);
          l.stroke();
        }
      }
    }

    // Grout lines
    l.strokeStyle = 'rgba(0, 0, 0, 0.28)';
    l.lineWidth = 1;
    for (var gx = 24; gx < WORLD_W - 24; gx += tileSize) {
      l.beginPath();
      l.moveTo(gx, 24);
      l.lineTo(gx, WORLD_H - 24);
      l.stroke();
    }
    for (var gy = 24; gy < WORLD_H - 24; gy += tileSize) {
      l.beginPath();
      l.moveTo(24, gy);
      l.lineTo(WORLD_W - 24, gy);
      l.stroke();
    }

    // Gritty Darkwood procedural surface grunge baked into offscreen litMapCanvas (0 runtime cost!)
    if (FX && FX.applyGrunge) {
      FX.applyGrunge(l, 24, 24, WORLD_W - 48, WORLD_H - 48, 'tile', 0.34, 19);
      FX.applyGrunge(l, 24, 24, 182, 184, 'plaster', 0.36, 47);
      FX.applyGrunge(l, 24, 352, 248, 264, 'wood', 0.16, 73);
      FX.applyGrunge(l, 280, 388, 176, 228, 'plaster', 0.38, 91);
    }

    // Damp corner stains (bathroom & near front door)
    var stain1 = l.createRadialGradient(36, 194, 4, 36, 194, 42);
    stain1.addColorStop(0, 'rgba(12, 24, 22, 0.45)');
    stain1.addColorStop(1, 'rgba(12, 24, 22, 0)');
    l.fillStyle = stain1;
    l.fillRect(24, 152, 60, 56);

    // Bathroom floor drain grate (lubang pembuangan air)
    l.fillStyle = '#182026';
    l.fillRect(140, 102, 16, 16);
    l.strokeStyle = '#5c6b75';
    l.lineWidth = 1.2;
    l.strokeRect(140.5, 102.5, 15, 15);
    l.beginPath();
    l.moveTo(144, 104); l.lineTo(144, 116);
    l.moveTo(148, 104); l.lineTo(148, 116);
    l.moveTo(152, 104); l.lineTo(152, 116);
    l.stroke();

    // Front doormat ("KESET" kain perca)
    l.fillStyle = '#4a3228';
    l.fillRect(320, 29, 56, 18);
    l.strokeStyle = '#6c4d3e';
    l.lineWidth = 1;
    l.strokeRect(322.5, 31.5, 51, 13);

    // Worn woven bedroom floor rug with fringed edges
    l.fillStyle = '#3d2a28';
    l.fillRect(138, 520, 74, 46);
    l.fillStyle = '#4e3733';
    l.fillRect(144, 526, 62, 34);
    l.strokeStyle = '#6b4e47';
    l.strokeRect(142.5, 524.5, 65, 37);

    // Laundry drying rack (jemuran lipat) in Dapur/Jemur area (non-blocking visual prop along wall)
    l.strokeStyle = '#6e7782';
    l.lineWidth = 1.5;
    l.strokeRect(292, 568, 72, 34);
    l.beginPath();
    l.moveTo(292, 579); l.lineTo(364, 579);
    l.moveTo(292, 591); l.lineTo(364, 591);
    l.stroke();
    // Hanging damp shirts / towel strips on laundry rack
    l.fillStyle = '#516375';
    l.fillRect(298, 573, 18, 12);
    l.fillStyle = '#735856';
    l.fillRect(322, 574, 15, 22);
    l.fillStyle = '#8d8c86';
    l.fillRect(343, 584, 16, 13);

    // Low furniture details
    for (var j = 0; j < LOW_RECTS.length; j++) {
      var f = LOW_RECTS[j];
      if (f.kind === 'bak') {
        // Keramik bak mandi + air tenang + gayung merah khas Indonesia
        l.fillStyle = '#325466';
        l.fillRect(f.x, f.y, f.w, f.h);
        l.fillStyle = '#173647';
        l.fillRect(f.x + 8, f.y + 8, f.w - 16, f.h - 16);
        // Subtle water surface gleam
        l.strokeStyle = 'rgba(130, 200, 228, 0.25)';
        l.lineWidth = 1;
        l.beginPath();
        l.arc(f.x + 36, f.y + 34, 16, 0.4, 2.2);
        l.stroke();
        // Red plastic gayung (dipper) resting on rim
        l.fillStyle = '#a63838';
        l.beginPath();
        l.arc(f.x + 24, f.y + 44, 8, 0, Math.PI * 2);
        l.fill();
        l.fillRect(f.x + 29, f.y + 42, 13, 4);
        l.strokeStyle = '#628a9c';
        l.lineWidth = 2;
        l.strokeRect(f.x + 1, f.y + 1, f.w - 2, f.h - 2);
        // Pipe & brass faucet nozzle
        l.fillStyle = '#8b99a6';
        l.fillRect(f.x + f.w - 4, f.y + 38, 14, 7);
        l.fillStyle = '#b59a5b';
        l.fillRect(f.x + f.w + 8, f.y + 37, 5, 9);
      } else if (f.kind === 'bed') {
        // Dipan kayu + kasur kosan + selimut kusut + bantal + GULING!
        l.fillStyle = '#3c2a1e'; // Wooden bedframe
        l.fillRect(f.x - 2, f.y - 2, f.w + 4, f.h + 4);
        l.fillStyle = '#575260'; // Sprei
        l.fillRect(f.x, f.y, f.w, f.h);
        // Rumpled batik-ish blanket (selimut kusut)
        l.fillStyle = '#6b4d48';
        l.beginPath();
        l.moveTo(f.x + 3, f.y + 26);
        l.lineTo(f.x + f.w - 3, f.y + 20);
        l.lineTo(f.x + f.w - 3, f.y + f.h - 3);
        l.lineTo(f.x + 3, f.y + f.h - 3);
        l.closePath();
        l.fill();
        // Blanket crease highlights
        l.strokeStyle = 'rgba(25, 15, 16, 0.35)';
        l.lineWidth = 1.4;
        l.beginPath();
        l.moveTo(f.x + 14, f.y + 34); l.lineTo(f.x + 56, f.y + 48);
        l.moveTo(f.x + 32, f.y + 52); l.lineTo(f.x + 82, f.y + 42);
        l.stroke();
        // Bantal (pillow)
        l.fillStyle = '#c2c0c7';
        l.fillRect(f.x + 8, f.y + 6, 36, 15);
        l.strokeStyle = '#8c8994';
        l.lineWidth = 1;
        l.strokeRect(f.x + 8.5, f.y + 6.5, 35, 14);
        // Guling (bolster pillow) angled diagonally
        l.save();
        l.translate(f.x + 68, f.y + 38);
        l.rotate(0.24);
        l.fillStyle = '#b7bcc7';
        l.fillRect(-8, -22, 16, 44);
        l.strokeStyle = '#7c828f';
        l.strokeRect(-7.5, -21.5, 15, 43);
        l.restore();
      } else if (f.kind === 'desk') {
        // Wooden study desk with grain + mug ring + torn Pantangan paper
        l.fillStyle = '#563c27';
        l.fillRect(f.x, f.y, f.w, f.h);
        l.strokeStyle = 'rgba(24, 14, 8, 0.35)';
        l.lineWidth = 1;
        l.beginPath();
        l.moveTo(f.x, f.y + 12); l.lineTo(f.x + f.w, f.y + 12);
        l.moveTo(f.x, f.y + 26); l.lineTo(f.x + f.w, f.y + 26);
        l.stroke();
        l.strokeStyle = '#2d1e12';
        l.strokeRect(f.x + 0.5, f.y + 0.5, f.w - 1, f.h - 1);
        // Coffee mug + ring stain
        l.strokeStyle = 'rgba(40, 22, 10, 0.5)';
        l.beginPath();
        l.arc(f.x + 16, f.y + 18, 6, 0, Math.PI * 2);
        l.stroke();
        l.fillStyle = '#8f8b84';
        l.beginPath();
        l.arc(f.x + 16, f.y + 18, 4.2, 0, Math.PI * 2);
        l.fill();
        // Torn Pantangan paper (skewed slightly with jagged bottom edge)
        l.save();
        l.translate(f.x + 45, f.y + 19);
        l.rotate(-0.11);
        l.fillStyle = '#dfd3ad';
        l.beginPath();
        l.moveTo(-10, -11);
        l.lineTo(10, -11);
        l.lineTo(10, 8);
        l.lineTo(5, 11);
        l.lineTo(0, 7);
        l.lineTo(-5, 11);
        l.lineTo(-10, 8);
        l.closePath();
        l.fill();
        // Scribbled rules & red warning underline
        l.fillStyle = '#473a2c';
        l.fillRect(-7, -7, 13, 1.8);
        l.fillRect(-7, -3, 11, 1.6);
        l.fillRect(-7, 1, 12, 1.6);
        l.fillStyle = '#a82c2c';
        l.fillRect(-7, 5, 10, 1.5);
        l.restore();
      } else if (f.kind === 'kitchen') {
        // Meja kompor + 2 tungku + galon biru
        l.fillStyle = '#3b3e44';
        l.fillRect(f.x, f.y, f.w, f.h);
        l.fillStyle = '#2a2d33';
        l.fillRect(f.x + 6, f.y + 8, f.w - 12, 48);
        l.strokeStyle = '#14161a';
        l.lineWidth = 2;
        l.beginPath();
        l.arc(f.x + 28, f.y + 22, 10, 0, Math.PI * 2);
        l.stroke();
        l.beginPath();
        l.arc(f.x + 28, f.y + 44, 8, 0, Math.PI * 2);
        l.stroke();
        // Galon air biru + dispenser neck
        l.fillStyle = '#296b8f';
        l.beginPath();
        l.arc(f.x + 28, f.y + 82, 16, 0, Math.PI * 2);
        l.fill();
        l.strokeStyle = '#5fa8cf';
        l.lineWidth = 1.2;
        l.beginPath();
        l.arc(f.x + 28, f.y + 82, 11, 0.3, 2.1);
        l.stroke();
        l.fillStyle = '#d3dfe8';
        l.beginPath();
        l.arc(f.x + 28, f.y + 82, 4.5, 0, Math.PI * 2);
        l.fill();
      }
      if (FX && FX.applyGrunge) {
        var fGrunge = (f.kind === 'desk' || f.kind === 'bed') ? 'wood' : (f.kind === 'bak' ? 'tile' : 'plaster');
        FX.applyGrunge(l, f.x, f.y, f.w, f.h, fGrunge, 0.32, 101 + j * 13);
      }
    }

    // Wall tops (solid architectural fill)
    for (var k = 0; k < TALL_RECTS.length; k++) {
      var w = TALL_RECTS[k];
      var isWardrobe = (k === TALL_RECTS.length - 1);
      l.fillStyle = isWardrobe ? '#4c3422' : '#101319';
      l.fillRect(w.x, w.y, w.w, w.h);
      if (FX && FX.applyGrunge) {
        FX.applyGrunge(l, w.x, w.y, w.w, w.h, isWardrobe ? 'wood' : 'plaster', isWardrobe ? 0.44 : 0.42, 31 + k * 7);
      }
      l.strokeStyle = isWardrobe ? '#735036' : '#353e4d';
      l.lineWidth = 1.5;
      l.strokeRect(w.x + 0.5, w.y + 0.5, w.w - 1, w.h - 1);
      if (isWardrobe) {
        // Wardrobe double-door seam
        l.strokeStyle = '#2c1c12';
        l.beginPath();
        l.moveTo(w.x + 2, w.y + w.h * 0.5);
        l.lineTo(w.x + w.w - 2, w.y + w.h * 0.5);
        l.stroke();
      }
    }

    // Front Door wood frame (top wall)
    l.fillStyle = '#5c3b23';
    l.fillRect(312, 16, 72, 12);
    if (FX && FX.applyGrunge) {
      FX.applyGrunge(l, 312, 16, 72, 12, 'wood', 0.4, 55);
    }
    l.fillStyle = '#a89260'; // Brass bolt latch
    l.fillRect(370, 24, 9, 4);

    // Bedroom Window frame (left wall)
    l.fillStyle = '#233647';
    l.fillRect(14, 424, 12, 96);
    l.strokeStyle = '#4c6d87';
    l.lineWidth = 1;
    l.strokeRect(15.5, 425.5, 9, 93);

    // Meteran Listrik PLN box + conduit on right wall
    l.fillStyle = '#3d444d';
    l.fillRect(452, 224, 5, 64); // Conduit pipe
    l.fillStyle = '#9aa3ae';
    l.fillRect(446, 238, 14, 36);
    l.fillStyle = '#18242b'; // LCD readout bezel
    l.fillRect(447, 242, 7, 13);
    l.fillStyle = '#333b44'; // Keypad patch
    l.fillRect(447, 258, 7, 12);

    // Sticky-note #2 (Kamar Mandi ceramic wall near bak mandi)
    l.save();
    l.translate(199, 70);
    l.rotate(0.08);
    l.fillStyle = '#d9cf9c';
    l.fillRect(-5, -8, 9, 15);
    l.fillStyle = '#5c4b36';
    l.fillRect(-3, -5, 5, 1.4);
    l.fillRect(-3, -1, 5, 1.4);
    l.fillRect(-3, 3, 4, 1.4);
    l.restore();

    // Sticky-note #3 (Dinding Dapur crumpled PLN receipt)
    l.save();
    l.translate(320, 394);
    l.rotate(-0.06);
    l.fillStyle = '#dfd8bd';
    l.fillRect(-9, -4, 18, 11);
    l.fillStyle = '#5a5042';
    l.fillRect(-6, -1, 12, 1.4);
    l.fillRect(-6, 2.5, 9, 1.4);
    l.restore();

    // Subtle floor room labels
    l.fillStyle = 'rgba(210, 220, 235, 0.14)';
    l.font = 'bold 10px monospace';
    l.textAlign = 'center';
    l.fillText('KAMAR MANDI', 114, 155);
    l.fillText('KAMAR TIDUR', 148, 492);
    l.fillText('DAPUR / JEMUR', 366, 466);
  }
  preRenderMaps();

  // --- GAME STATE ---
  var state = {
    mode: 'start', // 'start' | 'playing' | 'paused' | 'jumpscare' | 'gameover' | 'victory'
    elapsed: 0,
    token: 74,
    powerOut: false,
    breath: 100,
    breathExhausted: false,
    hiding: false,
    flashlightOn: true,
    flickerTimer: 0,
    flickerDip: 1,
    beamJitterAngle: 0,
    beamJitterRange: 0,

    // Anomalies
    faucetOn: false,
    faucetDripTimer: 0,
    faucetPuddle: 0, // 0..1 expanding wet water puddle
    curtainOpen: false,
    curtainEyes: false,
    curtainStareTime: 0,
    curtainGiggleTimer: 0,
    curtainDread: 0, // 0..1 Kuntilanak window dread
    doorUnlocked: false,

    // Mode & Lore
    nightmareMode: false,
    loreFound: { lore1: false, lore2: false, lore3: false },

    // Timers for scheduling anomalies & ambient scares
    nextFaucetAt: 22,
    nextCurtainAt: 46,
    nextPeripheralAt: 15,
    nextDogHowlAt: 34,
    nextThunderAt: 28,
    nextFalseCueAt: 24,
    lightningFlash: 0,
    meterBeepTimer: 0,
    heartbeatTimer: 0,
    currentTension: 0,

    // Token top-up progress
    tokenFilling: false,
    tokenFillProg: 0,
    tokenBeepStep: 0,

    // Stats
    tokensRefilled: 0,
    anomaliesFixed: 0,
    deathReason: '',
    deathTip: '',
    jumpscareTimer: 0,

    // Whisper UI
    whisperText: '',
    whisperTimer: 0,
    whisperType: '',

    // Camera & 1-time onboarding hint
    camX: 0,
    camY: 0,
    hintTimer: 8,
    hintMovedDist: 0,
    onboardingDone: false
  };

  var player = {
    x: 156,
    y: 468,
    vx: 0,
    vy: 0,
    angle: -Math.PI * 0.45,
    stepDist: 0
  };

  // Stalker entity ("Sosok Lorong")
  var entity = {
    phase: 'dormant', // 'dormant' | 'knocking' | 'patrol' | 'chase' | 'leaving'
    x: 348,
    y: -30,
    angle: Math.PI / 2,
    timer: 26,
    knockCount: 0,
    knockNext: 0,
    patrolLeft: 0,
    waypoints: [],
    wpIndex: 0,
    stepDist: 0,
    glareExposure: 0,
    lightGraze: 0, // Glows pale eyes when grazed by flashlight cone
    losLostTimer: 0,
    lastKnownX: 156,
    lastKnownY: 468,
    vocalTimer: 2.2
  };

  // Trailing dark mist wisps & wet footprints behind stalker (fixed lightweight arrays)
  var entityMist = [];
  var wetPrints = [];
  var mistSpawnTimer = 0;

  // Lightweight drifting dust motes inside the kosan (rendered inside flashlight cone)
  var dustMotes = [];
  for (var dm = 0; dm < 24; dm++) {
    dustMotes.push({
      x: 32 + Math.random() * (WORLD_W - 64),
      y: 32 + Math.random() * (WORLD_H - 64),
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      r: 0.9 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2
    });
  }

  // Fleeting peripheral silhouette
  var peripheral = {
    active: false,
    x: 0,
    y: 0,
    life: 0,
    vanishing: false
  };

  // Audio ripples for visual sound cues
  var ripples = [];

  // Input state (Touch drag joystick + Keyboard + Mouse)
  var joy = {
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    curX: 0,
    curY: 0,
    dx: 0,
    dy: 0,
    mag: 0
  };
  var keys = {};
  var mouseAim = { active: false, worldX: 0, worldY: 0 };
  var hideKeyHeld = false;
  var hideBtnHeld = false;
  var currentInteractable = null;

  // --- UTILITY FUNCTIONS ---
  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function dist(x1, y1, x2, y2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function normalizeAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function lerpAngle(a, b, t) {
    var diff = normalizeAngle(b - a);
    return a + diff * t;
  }

  function stereoPanFromWorld(wx) {
    return clamp((wx - player.x) / 220, -0.92, 0.92);
  }

  function relativeHRTF(wx, wy) {
    var dx = wx - player.x;
    var dy = wy - player.y;
    var ca = Math.cos(player.angle);
    var sa = Math.sin(player.angle);
    var fwd = dx * ca + dy * sa;
    var right = dx * (-sa) + dy * ca;
    return {
      x: clamp(right / 115, -2.4, 2.4),
      z: clamp(-fwd / 115, -2.4, 2.4)
    };
  }

  function ensureProAudio() {
    Audio.init();
    if (proAudio) {
      proAudio.ensure(Audio.getContext && Audio.getContext(), Audio.getMasterGain && Audio.getMasterGain());
      proAudio.setMuted(Audio.isMuted && Audio.isMuted());
    }
  }

  function formatGameTime(sec) {
    var minsTotal = Math.floor((sec / TOTAL_NIGHT_SECONDS) * 150);
    if (minsTotal > 150) minsTotal = 150;
    var h = 2 + Math.floor(minsTotal / 60);
    var m = minsTotal % 60;
    return '0' + h + ':' + (m < 10 ? '0' + m : '' + m);
  }

  function showWhisper(text, duration, type) {
    state.whisperText = text;
    state.whisperTimer = duration || 3.4;
    state.whisperType = type || '';
    whisperBox.textContent = text;
    whisperBox.className = 'whisper-box' + (type ? ' ' + type : '');
    whisperBox.classList.remove('hidden');
  }

  function triggerShake(level) {
    shellEl.classList.remove('shake-mild', 'shake-hard');
    void shellEl.offsetWidth;
    shellEl.classList.add(level === 'hard' ? 'shake-hard' : 'shake-mild');
  }
  if (Audio && Audio.setShakeHandler) {
    Audio.setShakeHandler(triggerShake);
  }

  function triggerEdgeGlow(worldX, worldY, tone) {
    var sx = worldX - state.camX;
    var sy = worldY - state.camY;
    var w = canvas.width;
    var h = canvas.height;
    // Only pulse viewport frame edge when source is off-screen or near edge
    if (sx >= 24 && sx <= w - 24 && sy >= 24 && sy <= h - 24) return;
    var dx = sx - w * 0.5;
    var dy = sy - h * 0.5;
    var side = Math.abs(dx) > Math.abs(dy)
      ? (dx < 0 ? 'left' : 'right')
      : (dy < 0 ? 'top' : 'bottom');
    var el = edgeEls[side];
    if (!el) return;
    el.classList.remove('pulse-red', 'pulse-violet', 'pulse-amber');
    el.classList.add('pulse-' + (tone || 'red'));
    edgeTimers[side] = 0.72;
  }

  function addRipple(x, y, color, maxR, opts) {
    if (ripples.length > 22) ripples.shift();
    var o = opts || {};
    ripples.push({
      x: x,
      y: y,
      r: 4,
      maxR: maxR || 55,
      speed: o.speed || 52,
      alpha: o.alpha || 0.78,
      lineW: o.lineW || 1.7,
      doubleRing: !!o.doubleRing,
      edgeCue: o.edgeCue !== false,
      color: color || 'rgba(180, 210, 230,'
    });
    if (o.edgeTone) {
      triggerEdgeGlow(x, y, o.edgeTone);
    }
  }

  // --- LOCAL STORAGE & META-HORROR ---
  function loadMemory() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      return {
        deaths: parsed.deaths || 0,
        wins: parsed.wins || 0,
        nightmareWins: parsed.nightmareWins || 0,
        loreIds: Array.isArray(parsed.loreIds) ? parsed.loreIds : [],
        lastDeath: parsed.lastDeath || ''
      };
    } catch (e) {
      return { deaths: 0, wins: 0, nightmareWins: 0, loreIds: [], lastDeath: '' };
    }
  }

  function saveMemory(patch) {
    var m = loadMemory();
    if (patch.death) {
      m.deaths += 1;
      m.lastDeath = patch.lastDeath || '';
    }
    if (patch.win) {
      m.wins += 1;
      if (patch.nightmare) {
        m.nightmareWins += 1;
      }
    }
    if (patch.loreId && m.loreIds.indexOf(patch.loreId) === -1) {
      m.loreIds.push(patch.loreId);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(m));
    } catch (e) {}
  }

  function getLoreCount() {
    var c = 0;
    if (state.loreFound.lore1) c++;
    if (state.loreFound.lore2) c++;
    if (state.loreFound.lore3) c++;
    return c;
  }

  function updateMetaStartUI() {
    var now = new Date();
    var hh = now.getHours();
    var mm = now.getMinutes();
    var clockStr = (hh < 10 ? '0' + hh : hh) + ':' + (mm < 10 ? '0' + mm : mm);

    if (hh >= 0 && hh < 5) {
      metaClockNote.textContent = 'Sekarang jam ' + clockStr + ' di tempatmu... Jangan cuma fokus ke layar, cek pintu kamarmu juga.';
    } else if (hh >= 21) {
      metaClockNote.textContent = 'Pukul ' + clockStr + ' malam. Sebentar lagi masuk jam sepi kosan.';
    } else {
      metaClockNote.textContent = 'Di tempatmu memang pukul ' + clockStr + ', tapi di Kamar No. 04 jam selalu berhenti di 02:00.';
    }

    var mem = loadMemory();
    if (modeNightmareBadge) {
      if (mem.wins > 0) {
        modeNightmareBadge.textContent = mem.nightmareWins > 0 ? ('TERBUKA • ' + mem.nightmareWins + 'x TAMAT') : 'TERBUKA';
        modeNightmareBadge.classList.add('unlocked');
      } else {
        modeNightmareBadge.textContent = 'PERINGATAN';
        modeNightmareBadge.classList.remove('unlocked');
      }
    }

    if (mem.deaths > 0 || mem.wins > 0 || mem.loreIds.length > 0) {
      metaMemoryNote.classList.remove('hidden');
      var loreSuffix = mem.loreIds.length > 0 ? (' (Catatan Kamar 04: ' + mem.loreIds.length + '/3)') : '';
      if (mem.wins > 0 && mem.deaths === 0) {
        metaMemoryNote.textContent = 'Kamu sudah ' + mem.wins + 'x lolos sampai Subuh... tapi kenapa balik lagi?' + loreSuffix;
      } else if (mem.deaths === 1) {
        metaMemoryNote.textContent = 'Kamu pernah gagal di sini sekali. Sosok di lorong masih ingat arah langkahmu.' + loreSuffix;
      } else if (mem.deaths > 1) {
        metaMemoryNote.textContent = 'Sudah ' + mem.deaths + ' malam kamu tidak bangun di kamar ini.' + loreSuffix;
      } else {
        metaMemoryNote.textContent = 'Catatan penghuni lama yang sempat kamu baca masih tersisa di kepalamu.' + loreSuffix;
      }
    }
  }
  updateMetaStartUI();

  function isAnyModalOpen() {
    return !modalRules.classList.contains('hidden') || !modalLore.classList.contains('hidden');
  }

  // Tab / App Minimize Meta-Horror Reaction (100% modal-pause safe!)
  var hiddenReturnCount = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (state.mode === 'playing') {
        state.mode = 'paused';
        Audio.setPaused(true);
        document.title = 'Dia masuk pas kamu pergi...';
      } else {
        document.title = 'Jangan matikan HP-nya...';
      }
    } else {
      document.title = 'KOSAN 02:00: METERAN MATI';
      if (state.mode === 'paused' && !isAnyModalOpen()) {
        state.mode = 'playing';
        Audio.setPaused(false);
        hiddenReturnCount += 1;
        lastTime = performance.now();
        Audio.playWhisper(Math.random() > 0.5 ? 0.7 : -0.7);
        var msgs = [
          'Kenapa kamu keluar tadi? Pintunya sempat berderit.',
          'Jangan tinggalin layar... tadi ada yang berdiri dekat meteran.',
          'Kamu balik lagi. Dia juga masih di lorong.'
        ];
        showWhisper(msgs[(hiddenReturnCount - 1) % msgs.length], 4.2, 'eerie');
      }
    }
  });

  // --- CANVAS SIZING (PIXEL RATIO CAPPED <= 1 FOR POTATO PHONES) ---
  function resizeCanvas() {
    var wrap = canvas.parentElement;
    if (!wrap) return;
    var rect = wrap.getBoundingClientRect();
    var w = Math.max(240, Math.min(360, Math.floor(rect.width)));
    var aspect = rect.height / Math.max(1, rect.width);
    var h = Math.max(300, Math.min(580, Math.floor(w * aspect)));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // --- COLLISION & 2D RAYCASTING ---
  function resolveCircleRects(cx, cy, r) {
    var x = cx;
    var y = cy;
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < ALL_COLLIDERS.length; i++) {
        var b = ALL_COLLIDERS[i];
        var closestX = clamp(x, b.x, b.x + b.w);
        var closestY = clamp(y, b.y, b.y + b.h);
        var dx = x - closestX;
        var dy = y - closestY;
        var d2 = dx * dx + dy * dy;
        if (d2 < r * r) {
          var d = Math.sqrt(d2);
          if (d > 0.0001) {
            var push = r - d;
            x += (dx / d) * push;
            y += (dy / d) * push;
          } else {
            x += r;
          }
        }
      }
    }
    return { x: x, y: y };
  }

  // Exact ray vs segment intersection: ray (ox, oy) + t*(dx, dy), t in [0, maxDist]
  function raySegmentT(ox, oy, dx, dy, seg, maxDist) {
    var sx = seg.x2 - seg.x1;
    var sy = seg.y2 - seg.y1;
    var denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-7) return maxDist;

    var qpx = seg.x1 - ox;
    var qpy = seg.y1 - oy;
    var t = (qpx * sy - qpy * sx) / denom;
    if (t < 0 || t >= maxDist) return maxDist;

    var u = (qpx * dy - qpy * dx) / denom;
    if (u < -0.0001 || u > 1.0001) return maxDist;
    return t;
  }

  function castSingleRay(ox, oy, angle, maxDist) {
    var dx = Math.cos(angle);
    var dy = Math.sin(angle);
    var bestT = maxDist;
    for (var i = 0; i < shadowSegments.length; i++) {
      var t = raySegmentT(ox, oy, dx, dy, shadowSegments[i], bestT);
      if (t < bestT) bestT = t;
    }
    return { x: ox + dx * bestT, y: oy + dy * bestT, dist: bestT };
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d < 1) return true;
    var ux = dx / d;
    var uy = dy / d;
    for (var i = 0; i < shadowSegments.length; i++) {
      var t = raySegmentT(x1, y1, ux, uy, shadowSegments[i], d - 1);
      if (t < d - 1) return false;
    }
    return true;
  }

  // Build exact 2D flashlight visibility polygon with wall occlusion
  function computeFlashlightPolygon(ox, oy, aimAngle, halfCone, range) {
    var relAngles = [];
    // Uniform fan rays for smooth radial arc
    var steps = 22;
    for (var s = 0; s <= steps; s++) {
      relAngles.push(-halfCone + (s / steps) * (halfCone * 2));
    }

    // Add shadow-casting corner angles inside cone for razor-sharp wall shadows
    var rangeSq = (range + 16) * (range + 16);
    for (var i = 0; i < TALL_RECTS.length; i++) {
      var r = TALL_RECTS[i];
      var corners = [
        [r.x, r.y],
        [r.x + r.w, r.y],
        [r.x + r.w, r.y + r.h],
        [r.x, r.y + r.h]
      ];
      for (var c = 0; c < 4; c++) {
        var cx = corners[c][0] - ox;
        var cy = corners[c][1] - oy;
        if (cx * cx + cy * cy > rangeSq) continue;
        var ang = normalizeAngle(Math.atan2(cy, cx) - aimAngle);
        if (ang > -halfCone && ang < halfCone) {
          relAngles.push(ang - 0.0007, ang, ang + 0.0007);
        }
      }
    }

    relAngles.sort(function (a, b) { return a - b; });

    var poly = [{ x: ox, y: oy }];
    var prev = -999;
    for (var j = 0; j < relAngles.length; j++) {
      var rel = relAngles[j];
      if (rel - prev < 0.0003) continue;
      prev = rel;
      var hit = castSingleRay(ox, oy, aimAngle + rel, range);
      poly.push({ x: hit.x, y: hit.y });
    }
    return poly;
  }

  function isPointInFlashlight(px, py) {
    if (!state.flashlightOn) return false;
    var range = state.powerOut ? 210 : FLASHLIGHT_RANGE;
    var d = dist(player.x, player.y, px, py);
    if (d > range) return false;
    var ang = Math.abs(normalizeAngle(Math.atan2(py - player.y, px - player.x) - player.angle));
    if (ang > FLASHLIGHT_HALF_CONE * 0.94) return false;
    return hasLineOfSight(player.x, player.y, px, py);
  }

  // --- ROOM NAME HELPER ---
  function getRoomName(x, y) {
    if (x < 210 && y < 214) return 'KAMAR MANDI';
    if (x < 276 && y > 346) return 'KAMAR TIDUR';
    if (x >= 276 && y > 382) return 'DAPUR / JEMURAN';
    if (x > 385 && y > 205 && y < 310) return 'AREA METERAN PLN';
    if (y < 95 && x > 280) return 'PINTU DEPAN';
    return 'LORONG SEMPIT';
  }

  // --- ENTITY & ANOMALY LOGIC ---
  function startEntityKnockSequence() {
    entity.phase = 'knocking';
    entity.knockCount = 0;
    entity.knockNext = 0.55;
    entity.x = 348;
    entity.y = 32;
    Audio.setCricketsSilent(true);
    if (proAudio) {
      proAudio.triggerVacuumSilence(1.3, Audio.getAmbienceGain && Audio.getAmbienceGain());
    }
    Audio.playGamelanWarning(stereoPanFromWorld(348));
    showWhisper('Jangkrik mendadak diam... Ada ketukan dari pintu depan.', 3.6, 'danger');
  }

  function spawnEntityPatrol() {
    entity.phase = 'patrol';
    entity.x = 348;
    entity.y = 56;
    entity.glareExposure = 0;
    entity.losLostTimer = 0;
    var nightFactor = state.elapsed / TOTAL_NIGHT_SECONDS;
    entity.patrolLeft = (state.powerOut ? 15 : 11.5) + nightFactor * 3.5;

    // Choose a dramatic patrol path through the corridor and room doorways
    var routes = [
      [0, 2, 4, 3, 6, 3, 1, 0],
      [0, 1, 5, 3, 4, 7, 4, 2, 0],
      [0, 2, 4, 3, 6, 8, 6, 3, 0]
    ];
    var pick = (nightFactor > 0.5 || state.powerOut)
      ? routes[Math.floor(Math.random() * routes.length)]
      : routes[Math.floor(Math.random() * 2)];
    entity.waypoints = pick;
    entity.wpIndex = 1;

    if (!state.doorUnlocked && Math.random() < 0.45) {
      state.doorUnlocked = true;
      Audio.playInteract('lock');
    }
    showWhisper('Dia masuk ke lorong! Matikan senter & tahan napas.', 3.5, 'danger');
  }

  function triggerChase(reasonWhisper) {
    if (entity.phase === 'chase') return;
    entity.phase = 'chase';
    entity.losLostTimer = 0;
    entity.lastKnownX = player.x;
    entity.lastKnownY = player.y;
    Audio.playStinger(false);
    showWhisper(reasonWhisper || 'DIA MELIHATMU! Lari memutar, matikan senter & sembunyi!', 3.8, 'danger');
  }

  function triggerGameOver(reason, tip, scareKind) {
    state.mode = 'jumpscare';
    state.jumpscareTimer = 0.88;
    state.deathReason = reason;
    state.deathTip = tip;
    state.tokenFilling = false;
    actionProgEl.classList.add('hidden');
    Audio.setMuffled(false);
    Audio.playStinger(true);
    if (proAudio) {
      proAudio.setInfrasound(0);
      proAudio.playVocalHorror('shriek_scare', 0, 0, -0.35, 1.0);
    }
    if (FX && FX.triggerCinematicScare) {
      jumpscareEl.classList.add('hidden');
      FX.triggerCinematicScare({
        kind: scareKind || 'shadow_tall',
        durationMs: 840
      });
    } else {
      jumpscareEl.classList.remove('hidden');
    }
    saveMemory({ death: true, lastDeath: reason });
  }

  function finishGameOver() {
    state.mode = 'gameover';
    jumpscareEl.classList.add('hidden');
    Audio.stopAmbience();
    goReasonEl.textContent = state.deathReason;
    goTimeEl.textContent = formatGameTime(state.elapsed);
    goTokensEl.textContent = state.tokensRefilled + 'x';
    goFixesEl.textContent = state.anomaliesFixed + 'x';
    if (goLoreEl) goLoreEl.textContent = getLoreCount() + '/3';
    goTipEl.textContent = 'Tips: ' + state.deathTip;
    hudTop.classList.add('hidden');
    controlsBar.classList.add('hidden');
    screenGameOver.classList.remove('hidden');
    updateMetaStartUI();
  }

  function triggerVictory() {
    state.mode = 'victory';
    state.tokenFilling = false;
    actionProgEl.classList.add('hidden');
    Audio.setMuffled(false);
    Audio.setCricketsSilent(false);
    Audio.setTension(0);
    if (proAudio) proAudio.setInfrasound(0);
    Audio.stopAmbience();
    Audio.playDawnRelief();
    saveMemory({ win: true, nightmare: state.nightmareMode });

    var loreFoundCount = getLoreCount();
    if (winModeBadge) {
      winModeBadge.textContent = state.nightmareMode
        ? '04:30 WIB • MODE MALAM KEDUA TAKLUK!'
        : '04:30 WIB • FAJAR MENYINGSING';
    }
    if (winDescEl && loreFoundCount === 3) {
      winDescEl.textContent = 'Subuh tiba, dan kini kamu tahu rahasia kabel Kamar 05 yang tersambung ke meteranmu. Sebelum matahari naik penuh, kamu buru-buru mengemas tas dan meninggalkan kunci Kamar 04 di atas meja.';
    } else if (winDescEl) {
      winDescEl.textContent = 'Sayup-sayup suara subuh terdengar dari mushola ujung gang. Lampu lorong kembali menyala stabil, dan ubin basah di depan pintumu perlahan mengering... seolah tak pernah ada siapa-siapa.';
    }

    winTokensEl.textContent = state.tokensRefilled + 'x';
    winFixesEl.textContent = state.anomaliesFixed + 'x';
    if (winLoreEl) winLoreEl.textContent = loreFoundCount + '/3';
    hudTop.classList.add('hidden');
    controlsBar.classList.add('hidden');
    screenVictory.classList.remove('hidden');
    updateMetaStartUI();
  }

  function spawnPeripheralShadow() {
    if (!state.flashlightOn || entity.phase !== 'dormant') return;
    // Place fleeting shadow right near outer edge of flashlight cone
    var side = Math.random() > 0.5 ? 1 : -1;
    var edgeAngle = player.angle + side * (FLASHLIGHT_HALF_CONE * 0.82);
    var testDist = 140 + Math.random() * 65;
    var hit = castSingleRay(player.x, player.y, edgeAngle, testDist);
    if (hit.dist < 110) return;

    peripheral.active = true;
    peripheral.vanishing = false;
    peripheral.x = player.x + Math.cos(edgeAngle) * (hit.dist - 16);
    peripheral.y = player.y + Math.sin(edgeAngle) * (hit.dist - 16);
    peripheral.life = 2.6;
  }

  // --- INTERACTION SYSTEM ---
  function findNearestInteractable() {
    var bestUrgent = null;
    var bestUrgentDist = 9999;
    var bestNormal = null;
    var bestNormalDist = 9999;

    // Priority check: urgent anomalies beat lore notes if standing near both
    var candidates = [
      { obj: INTERACTABLES.meter, active: state.token < 96, urgent: state.token <= 35 },
      { obj: INTERACTABLES.faucet, active: state.faucetOn, urgent: true },
      { obj: INTERACTABLES.curtain, active: state.curtainOpen, urgent: true },
      { obj: INTERACTABLES.door, active: state.doorUnlocked, urgent: true },
      { obj: INTERACTABLES.lore1, active: true, urgent: false },
      { obj: INTERACTABLES.lore2, active: true, urgent: false },
      { obj: INTERACTABLES.lore3, active: true, urgent: false }
    ];

    for (var i = 0; i < candidates.length; i++) {
      var c = candidates[i];
      if (!c.active) continue;
      var d = dist(player.x, player.y, c.obj.x, c.obj.y);
      if (d <= c.obj.radius) {
        if (c.urgent && d < bestUrgentDist) {
          bestUrgentDist = d;
          bestUrgent = c.obj;
        } else if (!c.urgent && d < bestNormalDist) {
          bestNormalDist = d;
          bestNormal = c.obj;
        }
      }
    }
    return bestUrgent || bestNormal;
  }

  function performInteract() {
    if (state.mode !== 'playing' || state.hiding) return;
    var target = findNearestInteractable();
    if (!target) return;

    if (target.id === 'meter') {
      if (!state.tokenFilling && state.token < 96) {
        state.tokenFilling = true;
        state.tokenFillProg = 0;
        state.tokenBeepStep = 0;
        Audio.playMeterKeypad(false);
      }
    } else if (target.id === 'faucet') {
      state.faucetOn = false;
      state.anomaliesFixed += 1;
      Audio.playInteract('faucet');
      showWhisper('Keran kamar mandi sudah dimatikan.', 2.2, '');
    } else if (target.id === 'curtain') {
      state.curtainOpen = false;
      state.curtainEyes = false;
      state.curtainStareTime = 0;
      state.curtainDread = 0;
      state.anomaliesFixed += 1;
      vignetteEl.classList.remove('window-dread');
      Audio.playInteract('curtain');
      showWhisper('Gorden ditarik rapat... cekikikan di balik kaca terhenti.', 2.4, '');
    } else if (target.id === 'door') {
      state.doorUnlocked = false;
      state.anomaliesFixed += 1;
      Audio.playInteract('lock');
      if (entity.phase === 'dormant') {
        entity.timer += 5;
      }
      showWhisper('Grendel pintu depan terkunci lagi.', 2.2, '');
    } else if (target.loreIndex != null) {
      Audio.playInteract('paper');
      openLoreModal(target.loreIndex);
    }
  }

  function clearTransientInputs() {
    hideBtnHeld = false;
    hideKeyHeld = false;
    keys = {};
    endJoystick({});
  }

  function openLoreModal(idx) {
    var note = LORE_NOTES[idx];
    if (!note) return;
    var wasNew = !state.loreFound[note.id];
    state.loreFound[note.id] = true;
    saveMemory({ loreId: note.id });

    if (state.mode === 'playing') {
      state.mode = 'paused';
      Audio.setPaused(true);
    }
    clearTransientInputs();
    loreEyebrow.textContent = note.loc + ' • CATATAN ' + note.num;
    loreTitle.textContent = note.title;
    loreBody.textContent = note.body;
    var cnt = getLoreCount();
    loreCount.textContent = 'Catatan Terkumpul: ' + cnt + '/3' + (wasNew ? ' (Baru ditemukan!)' : '') + ' • Ancaman berhenti sementara saat membaca.';
    if (hudLore) hudLore.textContent = 'CATATAN ' + cnt + '/3';
    modalLore.classList.remove('hidden');
  }

  function closeLoreModal() {
    modalLore.classList.add('hidden');
    clearTransientInputs();
    if (state.mode === 'paused' && !isAnyModalOpen()) {
      state.mode = 'playing';
      Audio.setPaused(false);
      lastTime = performance.now();
      if (getLoreCount() === 3) {
        showWhisper('Semua catatan Kamar 04 terkumpul... kini kamu tahu soal Kamar 05.', 3.8, 'eerie');
      }
    }
  }

  function openRulesModal() {
    if (state.mode === 'playing') {
      state.mode = 'paused';
      Audio.setPaused(true);
    }
    clearTransientInputs();
    modalRules.classList.remove('hidden');
  }

  function closeRulesModal() {
    modalRules.classList.add('hidden');
    clearTransientInputs();
    if (state.mode === 'paused' && !isAnyModalOpen()) {
      state.mode = 'playing';
      Audio.setPaused(false);
      lastTime = performance.now();
    }
  }

  // --- MAIN UPDATE LOOP ---
  function update(dt) {
    if (state.mode === 'jumpscare') {
      state.jumpscareTimer -= dt;
      if (state.jumpscareTimer <= 0) {
        finishGameOver();
      }
      return;
    }
    if (state.mode !== 'playing') return;

    state.elapsed += dt;
    if (state.elapsed >= TOTAL_NIGHT_SECONDS) {
      triggerVictory();
      return;
    }

    var nightProgress = state.elapsed / TOTAL_NIGHT_SECONDS;
    if (darkAdapt) darkAdapt.update(dt);

    // Smooth 1-time 8s onboarding hint fade once player begins moving
    if (state.hintTimer > 0) {
      state.hintTimer -= dt;
      if (state.hintTimer <= 0 || state.hintMovedDist > 22) {
        state.hintTimer = 0;
        state.onboardingDone = true;
        dragHintEl.classList.add('fade-out');
        setTimeout(function () {
          if (state.hintTimer === 0) dragHintEl.classList.add('hidden');
        }, 560);
      }
    }

    // Directional viewport edge glow decay
    var sides = ['top', 'bottom', 'left', 'right'];
    for (var si = 0; si < 4; si++) {
      var sk = sides[si];
      if (edgeTimers[sk] > 0) {
        edgeTimers[sk] -= dt;
        if (edgeTimers[sk] <= 0 && edgeEls[sk]) {
          edgeEls[sk].classList.remove('pulse-red', 'pulse-violet', 'pulse-amber');
        }
      }
    }

    // Whisper toast countdown
    if (state.whisperTimer > 0) {
      state.whisperTimer -= dt;
      if (state.whisperTimer <= 0) {
        whisperBox.classList.add('hidden');
      }
    }

    // --- HIDING & BREATH SYSTEM ---
    var wantHide = (hideBtnHeld || hideKeyHeld) && !state.breathExhausted;
    if (wantHide !== state.hiding) {
      var wasHiding = state.hiding;
      state.hiding = wantHide;
      state.flashlightOn = !wantHide;
      Audio.playFlashlightClick(!wantHide);
      Audio.setMuffled(wantHide);
      btnHide.classList.toggle('active', wantHide);
      vignetteEl.classList.toggle('hide-dim', wantHide);
      if (wantHide) {
        state.tokenFilling = false;
        actionProgEl.classList.add('hidden');
      } else if (wasHiding && darkAdapt) {
        darkAdapt.triggerFlash(0.55);
      }
    }

    if (state.hiding) {
      state.breath -= dt * 11.8; // ~8.5 seconds of breath
      if (state.breath <= 0) {
        state.breath = 0;
        state.breathExhausted = true;
        state.hiding = false;
        state.flashlightOn = true;
        btnHide.classList.remove('active');
        vignetteEl.classList.remove('hide-dim');
        Audio.setMuffled(false);
        Audio.playBreathGasp();
        if (darkAdapt) darkAdapt.triggerFlash(0.6);
        addRipple(player.x, player.y, 'rgba(130, 210, 230,', 95);
        showWhisper('Napasmu habis! Kamu terengah-engah terlalu keras!', 2.6, 'danger');
        if ((entity.phase === 'patrol' || entity.phase === 'leaving') && dist(player.x, player.y, entity.x, entity.y) < 185) {
          triggerChase('Dia mendengar napasmu! Lari & matikan senter!');
        }
      }
    } else {
      state.breath = Math.min(100, state.breath + dt * 26);
      if (state.breathExhausted && state.breath >= 28) {
        state.breathExhausted = false;
      }
    }

    // --- OPT-IN MICROPHONE TERROR SENSOR (HorrorMic) ---
    if (mic && mic.isEnabled()) {
      var micSample = mic.sample(dt);
      if (hudMicDot) {
        hudMicDot.classList.remove('hidden');
        hudMicDot.classList.toggle('hearing', micSample.level > 0.3);
        hudMicDot.classList.toggle('spiked', micSample.spiked);
      }
      if (micSample.spiked && (state.hiding || entity.phase === 'patrol' || entity.phase === 'knocking' || entity.phase === 'leaving' || entity.phase === 'chase')) {
        if (state.hiding) {
          hideBtnHeld = false;
          hideKeyHeld = false;
          state.hiding = false;
          state.flashlightOn = true;
          btnHide.classList.remove('active');
          vignetteEl.classList.remove('hide-dim');
          Audio.setMuffled(false);
          Audio.playBreathGasp();
          if (darkAdapt) darkAdapt.triggerFlash(0.5);
        }
        addRipple(player.x, player.y, 'rgba(245, 68, 68,', 115, { doubleRing: true, speed: 82 });
        if (entity.phase === 'patrol' || entity.phase === 'leaving') {
          entity.lastKnownX = player.x;
          entity.lastKnownY = player.y;
          entity.losLostTimer = 0;
          triggerChase('Suaramu terdengar! Ia berbalik ke arahmu!');
        } else if (entity.phase === 'knocking') {
          spawnEntityPatrol();
          entity.lastKnownX = player.x;
          entity.lastKnownY = player.y;
          entity.losLostTimer = 0;
          triggerChase('Suaramu terdengar! Ia berbalik ke arahmu!');
        } else if (entity.phase === 'chase') {
          entity.lastKnownX = player.x;
          entity.lastKnownY = player.y;
          entity.losLostTimer = 0;
          showWhisper('Suaramu terdengar! Ia berbalik ke arahmu!', 3.2, 'danger');
        } else {
          entity.timer = Math.min(entity.timer, 1.5);
          if (proAudio) proAudio.playVocalHorror('whisper_close', 0.45, 0, 0.65, 0.85);
          showWhisper('Suaramu terdengar! Ia berbalik ke arahmu!', 3.4, 'danger');
        }
      }
    } else if (hudMicDot) {
      hudMicDot.classList.add('hidden');
      hudMicDot.classList.remove('hearing', 'spiked');
    }

    // --- MOVEMENT & AIMING ---
    var moveX = 0;
    var moveY = 0;
    if (joy.active) {
      moveX = joy.dx;
      moveY = joy.dy;
      if (joy.mag > 0.1) {
        var targetAng = Math.atan2(joy.dy, joy.dx);
        player.angle = lerpAngle(player.angle, targetAng, Math.min(1, dt * 11));
      }
    } else {
      if (keys['KeyW'] || keys['ArrowUp']) moveY -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) moveY += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;
      var kLen = Math.hypot(moveX, moveY);
      if (kLen > 0) {
        moveX /= kLen;
        moveY /= kLen;
        if (!mouseAim.active) {
          player.angle = lerpAngle(player.angle, Math.atan2(moveY, moveX), Math.min(1, dt * 10));
        }
      }
      if (mouseAim.active) {
        var mAng = Math.atan2(mouseAim.worldY - player.y, mouseAim.worldX - player.x);
        player.angle = lerpAngle(player.angle, mAng, Math.min(1, dt * 16));
      }
    }

    // Tiny drag deadzone lets mobile players pivot flashlight in place smoothly
    var speedFactor = 1;
    if (joy.active && joy.mag < 0.24) {
      speedFactor = 0.08;
    }
    var baseSpeed = state.hiding ? 28 : 118;
    player.vx = moveX * baseSpeed * speedFactor;
    player.vy = moveY * baseSpeed * speedFactor;

    var nextPos = resolveCircleRects(player.x + player.vx * dt, player.y + player.vy * dt, PLAYER_R);
    var moved = dist(player.x, player.y, nextPos.x, nextPos.y);
    player.x = nextPos.x;
    player.y = nextPos.y;

    if (moved > 0.2) {
      state.hintMovedDist += moved;
      player.stepDist += moved;
      if (player.stepDist >= 34) {
        player.stepDist = 0;
        Audio.playFootstep(0, false, state.hiding ? 0.25 : 0.75);
      }
    }

    // --- TOKEN LISTRIK PRABAYAR ---
    var drainRate = (state.nightmareMode ? 0.72 : 0.56) + nightProgress * (state.nightmareMode ? 0.44 : 0.36);
    if (state.faucetOn) drainRate += 0.14;
    if (state.curtainOpen) drainRate += 0.16;

    if (!state.tokenFilling) {
      state.token = Math.max(0, state.token - drainRate * dt);
    }

    if (state.token <= 0 && !state.powerOut) {
      state.powerOut = true;
      Audio.playPowerOut();
      if (darkAdapt) darkAdapt.triggerFlash(0.88);
      showWhisper('METERAN LISTRIK MATI! Lampu lorong padam — cepat isi token!', 4.2, 'danger');
    } else if (state.token > 5 && state.powerOut) {
      state.powerOut = false;
    }

    // Iconic Indonesian prepaid meter warning beep below 25%
    if (state.token > 0 && state.token <= 25 && !state.tokenFilling) {
      state.meterBeepTimer -= dt;
      if (state.meterBeepTimer <= 0) {
        var critical = state.token <= 10;
        state.meterBeepTimer = critical ? 0.92 : 1.65;
        var mDist = dist(player.x, player.y, INTERACTABLES.meter.x, INTERACTABLES.meter.y);
        Audio.playMeterBeep(stereoPanFromWorld(INTERACTABLES.meter.x), critical || mDist < 170);
        addRipple(INTERACTABLES.meter.x, INTERACTABLES.meter.y, 'rgba(240, 110, 60,', 52, { edgeTone: 'amber' });
      }
    } else {
      state.meterBeepTimer = 0.2;
    }

    // Token refilling progress
    if (state.tokenFilling) {
      var dMeter = dist(player.x, player.y, INTERACTABLES.meter.x, INTERACTABLES.meter.y);
      if (dMeter > INTERACTABLES.meter.radius + 14 || state.hiding) {
        state.tokenFilling = false;
        actionProgEl.classList.add('hidden');
      } else {
        state.tokenFillProg += dt / 2.1; // 2.1s tense keypad input
        var stepIdx = Math.floor(state.tokenFillProg * 5);
        if (stepIdx > state.tokenBeepStep && stepIdx < 5) {
          state.tokenBeepStep = stepIdx;
          Audio.playMeterKeypad(false);
        }
        actionProgEl.classList.remove('hidden');
        actionProgLabel.textContent = 'MEMASUKKAN 20 DIGIT TOKEN PLN...';
        actionProgFill.style.width = Math.min(100, state.tokenFillProg * 100) + '%';

        if (state.tokenFillProg >= 1) {
          state.tokenFilling = false;
          state.token = 100;
          state.powerOut = false;
          state.tokensRefilled += 1;
          actionProgEl.classList.add('hidden');
          Audio.playMeterKeypad(true);
          showWhisper('Token diterima! Listrik kosan kembali menyala.', 2.6, '');
        }
      }
    }

    // --- BATHROOM FAUCET ANOMALY ---
    if (!state.faucetOn && state.elapsed >= state.nextFaucetAt) {
      state.faucetOn = true;
      state.faucetDripTimer = 0.2;
      state.nextFaucetAt = state.elapsed + 36 + Math.random() * 20;
      addRipple(INTERACTABLES.faucet.x, INTERACTABLES.faucet.y, 'rgba(110, 215, 240,', 58, { doubleRing: true, speed: 46 });
      showWhisper('Keran kamar mandi menyala sendiri... (pluk... pluk...)', 3.2, 'eerie');
    }
    if (state.faucetOn) {
      state.faucetPuddle = Math.min(1, state.faucetPuddle + dt * 0.065);
      state.faucetDripTimer -= dt;
      if (state.faucetDripTimer <= 0) {
        state.faucetDripTimer = 1.35 + Math.random() * 0.35;
        var fDist = dist(player.x, player.y, INTERACTABLES.faucet.x, INTERACTABLES.faucet.y);
        Audio.playWaterDrip(stereoPanFromWorld(INTERACTABLES.faucet.x), clamp(1 - fDist / 440, 0.2, 1));
        addRipple(INTERACTABLES.faucet.x, INTERACTABLES.faucet.y, 'rgba(110, 215, 240,', 54, { doubleRing: true, speed: 44 });
      }
    } else if (state.faucetPuddle > 0) {
      // Slowly drains down the bathroom floor drain once closed
      state.faucetPuddle = Math.max(0, state.faucetPuddle - dt * 0.08);
    }

    // --- WINDOW CURTAIN ANOMALY: BISIKAN JENDELA (KUNTILANAK) ---
    if (!state.curtainOpen && state.elapsed >= state.nextCurtainAt) {
      state.curtainOpen = true;
      state.curtainEyes = true;
      state.curtainStareTime = 0;
      state.curtainDread = 0.15;
      state.curtainGiggleTimer = 5.5 + Math.random() * 2.5;
      state.nextCurtainAt = state.elapsed + (state.nightmareMode ? 32 : 44) + Math.random() * 20;
      var wPan = stereoPanFromWorld(INTERACTABLES.curtain.x);
      Audio.playInteract('curtain');
      Audio.playWindowGiggle(wPan, false);
      if (proAudio) proAudio.playVocalHorror('kuntilanak_laugh', -1.1, 0, 0.2, 0.72);
      addRipple(INTERACTABLES.curtain.x + 4, INTERACTABLES.curtain.y, 'rgba(182, 138, 245,', 72, { doubleRing: true, speed: 52, edgeTone: 'violet' });
      showWhisper('Gorden tersibak... terdengar cekikikan lirih di balik kaca jendela. Jangan tatap — segera tutup!', 3.8, 'eerie');
    }
    if (state.curtainOpen) {
      state.curtainGiggleTimer -= dt;
      if (state.curtainGiggleTimer <= 0) {
        state.curtainGiggleTimer = (state.nightmareMode ? 4.4 : 6.0) + Math.random() * 2.5;
        Audio.playWindowGiggle(stereoPanFromWorld(INTERACTABLES.curtain.x), state.curtainDread > 0.5);
        if (proAudio) proAudio.playVocalHorror('kuntilanak_laugh', -1.1, 0, 0.2, state.curtainDread > 0.5 ? 0.92 : 0.7);
        addRipple(INTERACTABLES.curtain.x + 4, INTERACTABLES.curtain.y, 'rgba(182, 138, 245,', 64, { doubleRing: true, speed: 46, edgeTone: 'violet' });
      }

      var dWin = dist(player.x, player.y, INTERACTABLES.curtain.x, INTERACTABLES.curtain.y);
      var angWin = Math.abs(normalizeAngle(Math.atan2(INTERACTABLES.curtain.y - player.y, INTERACTABLES.curtain.x - player.x) - player.angle));
      var staringAtWindow = state.curtainEyes && dWin < 210 && hasLineOfSight(player.x, player.y, INTERACTABLES.curtain.x + 8, INTERACTABLES.curtain.y) && (isPointInFlashlight(INTERACTABLES.curtain.x, INTERACTABLES.curtain.y) || (dWin < 130 && angWin < 0.72));

      if (staringAtWindow) {
        var buildRate = state.nightmareMode ? 0.52 : 0.42;
        state.curtainStareTime += dt;
        state.curtainDread = Math.min(1, state.curtainDread + dt * buildRate);
        if (state.curtainDread > 0.55 && Math.random() < 0.08) {
          triggerShake('mild');
        }
        if (state.curtainDread >= 1) {
          state.curtainDread = 0;
          state.curtainStareTime = 0;
          state.curtainEyes = false;
          Audio.playWindowGiggle(stereoPanFromWorld(INTERACTABLES.curtain.x), true);
          if (proAudio) proAudio.playVocalHorror('kuntilanak_laugh', -1.1, 0, 0.2, 1.0);
          Audio.playStinger(false);
          if (state.powerOut) {
            triggerGameOver(
              'Bisikan di jendela menyambar saat meteran mati—kaca bergetar dan segalanya menjadi dingin.',
              'Saat gorden terbuka dan terdengar cekikikan, jangan menatap kaca terlalu lama. Segera dekati dan tarik gorden.',
              'kuntilanak'
            );
            return;
          }
          state.token = Math.max(0, state.token - (state.nightmareMode ? 22 : 16));
          state.flickerTimer = 0.6;
          if (entity.phase === 'dormant') {
            entity.timer = Math.min(entity.timer, 2.2);
          }
          showWhisper('Tawanya melengking tepat di kaca! Token tersedot dan sesuatu mendekati pintu!', 3.8, 'danger');
        }
      } else {
        state.curtainStareTime = Math.max(0, state.curtainStareTime - dt * 0.4);
        state.curtainDread = Math.max(0.12, state.curtainDread - dt * 0.25);
      }
    } else {
      state.curtainDread = Math.max(0, state.curtainDread - dt * 0.9);
    }

    // --- DISTANT INDONESIAN NIGHT AMBIENT SCARES (DOG HOWL & THUNDER) ---
    if (state.elapsed >= state.nextDogHowlAt) {
      state.nextDogHowlAt = state.elapsed + (state.nightmareMode ? 38 : 52) + Math.random() * 24;
      Audio.playDogHowl(Math.random() > 0.5 ? 0.75 : -0.75);
      if (state.whisperTimer <= 0.2) {
        showWhisper('Di ujung gang, anjing kampung mulai melolong panjang...', 3.2, 'eerie');
      }
    }
    if (state.elapsed >= state.nextThunderAt) {
      state.nextThunderAt = state.elapsed + 36 + Math.random() * 28;
      Audio.playThunder((Math.random() - 0.5) * 0.8);
      state.lightningFlash = 0.24;
      if (state.curtainOpen && darkAdapt) darkAdapt.triggerFlash(0.42);
    }
    if (state.lightningFlash > 0) {
      state.lightningFlash = Math.max(0, state.lightningFlash - dt);
    }

    // --- OCCASIONAL HRTF FALSE ACOUSTIC CUES BEHIND PLAYER ---
    if (state.elapsed >= state.nextFalseCueAt) {
      state.nextFalseCueAt = state.elapsed + (state.nightmareMode ? 20 : 28) + Math.random() * 18;
      if (proAudio && entity.phase === 'dormant') {
        var falseCues = ['step_behind', 'creak', 'handle'];
        proAudio.playFalseCue(falseCues[Math.floor(Math.random() * falseCues.length)]);
      }
    }

    // --- PERIPHERAL SILHOUETTE ---
    if (state.elapsed >= state.nextPeripheralAt) {
      state.nextPeripheralAt = state.elapsed + 17 + Math.random() * 14;
      spawnPeripheralShadow();
    }
    if (peripheral.active) {
      peripheral.life -= dt;
      var angToP = Math.abs(normalizeAngle(Math.atan2(peripheral.y - player.y, peripheral.x - player.x) - player.angle));
      if (angToP < 0.28 && state.flashlightOn) {
        // Vanish right as you turn directly toward it!
        peripheral.active = false;
        state.flickerTimer = 0.25;
        Audio.playWhisper(stereoPanFromWorld(peripheral.x));
      } else if (peripheral.life <= 0 || !state.flashlightOn) {
        peripheral.active = false;
      }
    }

    // --- ENTITY AI STATE MACHINE ---
    updateEntity(dt, nightProgress);

    // --- DRIFTING DUST MOTES, STALKER MIST & WET PRINTS ---
    for (var mi = 0; mi < dustMotes.length; mi++) {
      var m = dustMotes[mi];
      m.x += (m.vx + Math.sin(state.elapsed * 0.7 + m.phase) * 2.2) * dt;
      m.y += (m.vy + Math.cos(state.elapsed * 0.6 + m.phase) * 2.2) * dt;
      if (m.x < 28) m.x = WORLD_W - 28;
      if (m.x > WORLD_W - 28) m.x = 28;
      if (m.y < 28) m.y = WORLD_H - 28;
      if (m.y > WORLD_H - 28) m.y = 28;
    }

    for (var sm = entityMist.length - 1; sm >= 0; sm--) {
      var wisp = entityMist[sm];
      wisp.x += wisp.vx * dt;
      wisp.y += wisp.vy * dt;
      wisp.r += dt * 7;
      wisp.alpha -= dt * 0.58;
      if (wisp.alpha <= 0) entityMist.splice(sm, 1);
    }

    for (var wpIdx = wetPrints.length - 1; wpIdx >= 0; wpIdx--) {
      wetPrints[wpIdx].alpha -= dt * 0.085;
      if (wetPrints[wpIdx].alpha <= 0) wetPrints.splice(wpIdx, 1);
    }

    // --- FLASHLIGHT FLICKER & SUBTLE LOW-POWER JITTER ---
    var entNear = entity.phase !== 'dormant' && dist(player.x, player.y, entity.x, entity.y) < 170;
    if (state.flickerTimer > 0) {
      state.flickerTimer -= dt;
      state.flickerDip = 0.25 + Math.random() * 0.75;
    } else if (state.powerOut || entNear) {
      state.flickerDip = Math.random() < 0.11 ? (0.4 + Math.random() * 0.45) : 1;
    } else if (state.token <= 25) {
      state.flickerDip = Math.random() < 0.04 ? (0.72 + Math.random() * 0.2) : 1;
    } else {
      state.flickerDip = 1;
    }

    var jitterAmt = state.powerOut ? 0.032 : (state.token <= 25 || entNear ? 0.015 : 0.004);
    state.beamJitterAngle = (Math.random() - 0.5) * jitterAmt;
    state.beamJitterRange = (state.powerOut || state.token <= 25) ? (Math.sin(state.elapsed * 29) * 5 + (Math.random() - 0.5) * 6) : 0;

    // --- AUDIO TENSION & HEARTBEAT ---
    var entDist = (entity.phase === 'dormant') ? 999 : dist(player.x, player.y, entity.x, entity.y);
    var proximity = clamp(1 - entDist / 260, 0, 1);
    var tension = clamp(
      (state.powerOut ? 0.42 : 0) +
      (entity.phase === 'chase' ? 0.95 : proximity * 0.78) +
      (state.curtainDread * 0.65) +
      (state.token < 25 ? 0.16 : 0),
      0, 1
    );
    state.currentTension = tension;
    Audio.setTension(tension);
    if (proAudio) proAudio.setInfrasound(tension);

    if (tension > 0.34 || (state.hiding && state.breath < 45)) {
      state.heartbeatTimer -= dt;
      if (state.heartbeatTimer <= 0) {
        var beatInterval = clamp(1.05 - tension * 0.62, 0.38, 1.05);
        state.heartbeatTimer = beatInterval;
        Audio.playHeartbeat(Math.max(tension, state.hiding ? 0.45 : 0));
      }
    }

    // Danger & Kuntilanak Window vignette pulses
    vignetteEl.classList.toggle('danger-pulse', entity.phase === 'chase' || (entDist < 125 && entity.phase === 'patrol'));
    vignetteEl.classList.toggle('window-dread', state.curtainDread > 0.32);

    // --- UPDATE RIPPLES ---
    for (var r = ripples.length - 1; r >= 0; r--) {
      var rp = ripples[r];
      rp.r += dt * rp.speed;
      rp.alpha -= dt * 0.72;
      if (rp.alpha <= 0 || rp.r >= rp.maxR) {
        ripples.splice(r, 1);
      }
    }

    // --- SMOOTH CAMERA ---
    var lookAhead = state.flashlightOn ? 24 : 6;
    var targetCamX = player.x + Math.cos(player.angle) * lookAhead - canvas.width * 0.5;
    var targetCamY = player.y + Math.sin(player.angle) * lookAhead - canvas.height * 0.5;
    targetCamX = clamp(targetCamX, -18, Math.max(-18, WORLD_W - canvas.width + 18));
    targetCamY = clamp(targetCamY, -18, Math.max(-18, WORLD_H - canvas.height + 18));
    state.camX += (targetCamX - state.camX) * Math.min(1, dt * 6.5);
    state.camY += (targetCamY - state.camY) * Math.min(1, dt * 6.5);

    // --- UPDATE HUD ---
    updateHUD(entDist);
  }

  function updateEntity(dt, nightProgress) {
    if (entity.phase === 'dormant') {
      entity.lightGraze = Math.max(0, entity.lightGraze - dt * 2);
      var rate = state.nightmareMode ? 1.32 : 1;
      if (state.powerOut) rate += 0.9;
      if (state.faucetOn) rate += 0.25;
      if (state.doorUnlocked) rate += 0.3;
      entity.timer -= dt * rate;
      if (entity.timer <= 0) {
        startEntityKnockSequence();
      }
      return;
    }

    if (entity.phase === 'knocking') {
      entity.knockNext -= dt;
      if (entity.knockNext <= 0) {
        entity.knockCount += 1;
        if (entity.knockCount <= 3) {
          Audio.playDoorKnock(stereoPanFromWorld(INTERACTABLES.door.x), true);
          if (proAudio) {
            var relDoor = relativeHRTF(INTERACTABLES.door.x, INTERACTABLES.door.y);
            proAudio.playSpatialKnock(relDoor.x, 0, relDoor.z, 1, 0.72);
          }
          addRipple(INTERACTABLES.door.x, INTERACTABLES.door.y + 8, 'rgba(235, 76, 76,', 82, { doubleRing: true, speed: 68, lineW: 2.1, edgeTone: 'red' });
          entity.knockNext = 0.92;
        } else {
          spawnEntityPatrol();
        }
      }
      return;
    }

    var dPlayer = dist(entity.x, entity.y, player.x, player.y);
    var los = hasLineOfSight(entity.x, entity.y, player.x, player.y);

    // 3D HRTF Vocal Horror when stalker patrols or hunts near player
    entity.vocalTimer -= dt;
    if (entity.vocalTimer <= 0 && dPlayer < 220 && (entity.phase === 'patrol' || entity.phase === 'chase')) {
      entity.vocalTimer = (entity.phase === 'chase' ? 2.5 : 4.2) + Math.random() * 2.2;
      if (proAudio) {
        var relEnt = relativeHRTF(entity.x, entity.y);
        var vocalKind = (entity.phase === 'chase' || (!state.hiding && dPlayer < 135))
          ? 'guttural_groan'
          : 'whisper_close';
        proAudio.playVocalHorror(vocalKind, relEnt.x, 0, relEnt.z, clamp(1 - dPlayer / 260, 0.38, 1.0));
      }
    }

    // Track flashlight graze so stalker's pale eyes flare eerily even on brief edge contact
    if (isPointInFlashlight(entity.x, entity.y)) {
      entity.lightGraze = Math.min(1, entity.lightGraze + dt * 5.2);
    } else {
      entity.lightGraze = Math.max(0, entity.lightGraze - dt * 1.15);
    }

    // Spawn trailing dark shroud mist behind moving stalker
    mistSpawnTimer -= dt;
    if (mistSpawnTimer <= 0) {
      mistSpawnTimer = entity.phase === 'chase' ? 0.08 : 0.14;
      if (entityMist.length > 14) entityMist.shift();
      entityMist.push({
        x: entity.x + (Math.random() - 0.5) * 10,
        y: entity.y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        r: 9 + Math.random() * 5,
        alpha: entity.phase === 'chase' ? 0.52 : 0.38
      });
    }

    if (entity.phase === 'patrol' || entity.phase === 'leaving') {
      var speed = (state.powerOut ? 70 : (54 + nightProgress * 14)) + (state.nightmareMode ? 13 : 0);
      if (entity.phase === 'leaving') speed += 14;

      var wp = PATROL_POINTS[entity.waypoints[entity.wpIndex]] || PATROL_POINTS[0];
      var dx = wp.x - entity.x;
      var dy = wp.y - entity.y;
      var dWp = Math.hypot(dx, dy);

      if (dWp < 12) {
        if (entity.phase === 'leaving') {
          entity.phase = 'dormant';
          entity.x = 348;
          entity.y = -40;
          entity.timer = Math.max(12, 27 - nightProgress * 10) + Math.random() * 6;
          Audio.setCricketsSilent(false);
          showWhisper('Langkahnya menjauh... jangkrik mulai terdengar lagi.', 2.8, '');
          return;
        }
        entity.wpIndex += 1;
        if (entity.wpIndex >= entity.waypoints.length) {
          entity.phase = 'leaving';
          entity.waypoints = [0];
          entity.wpIndex = 0;
        }
      } else {
        entity.angle = Math.atan2(dy, dx);
        entity.x += (dx / dWp) * speed * dt;
        entity.y += (dy / dWp) * speed * dt;
        entity.stepDist += speed * dt;
        if (entity.stepDist >= 38) {
          entity.stepDist = 0;
          Audio.playFootstep(stereoPanFromWorld(entity.x), true, clamp(1 - dPlayer / 380, 0.16, 1));
          addRipple(entity.x, entity.y, 'rgba(224, 72, 72,', 58, { doubleRing: dPlayer < 170, speed: 54, edgeTone: 'red' });
          if (wetPrints.length > 12) wetPrints.shift();
          wetPrints.push({ x: entity.x, y: entity.y, angle: entity.angle, alpha: 0.48 });
        }
      }

      if (entity.phase === 'patrol') {
        entity.patrolLeft -= dt;
        if (entity.patrolLeft <= 0) {
          entity.phase = 'leaving';
          entity.waypoints = [0];
          entity.wpIndex = 0;
        }

        // PANTANGAN CHECK 1: Shining flashlight directly at patrolling stalker!
        if (isPointInFlashlight(entity.x, entity.y)) {
          entity.glareExposure += dt;
          if (entity.glareExposure >= 0.42) {
            triggerChase('KAMU MENYOROT SOSOKNYA! Matikan senter & lari!');
            return;
          }
        } else {
          entity.glareExposure = Math.max(0, entity.glareExposure - dt * 0.6);
        }

        // PANTANGAN CHECK 2: Spotted close with flashlight ON
        if (!state.hiding && los && dPlayer < 145) {
          entity.glareExposure += dt * 0.9;
          if (entity.glareExposure >= 0.5) {
            triggerChase('Sentermu membuatnya melihatmu!');
            return;
          }
        }

        // Bumping physically into entity even while hidden
        if (dPlayer < 22) {
          triggerGameOver(
            'Tubuhmu bersenggolan dengannya di gelap lorong.',
            'Berdirilah agak menepi saat mematikan senter agar dia bisa lewat.',
            'shadow_tall'
          );
          return;
        }
      }
      return;
    }

    // CHASE STATE
    if (entity.phase === 'chase') {
      var chaseSpeed = state.powerOut ? 114 : 104;
      if (los && !state.hiding) {
        entity.lastKnownX = player.x;
        entity.lastKnownY = player.y;
        entity.losLostTimer = 0;
      } else {
        entity.losLostTimer += dt * (state.hiding ? 1.45 : 0.7);
      }

      var tx = entity.lastKnownX;
      var ty = entity.lastKnownY;
      var cdx = tx - entity.x;
      var cdy = ty - entity.y;
      var cd = Math.hypot(cdx, cdy);

      if (cd > 6) {
        entity.angle = Math.atan2(cdy, cdx);
        var movedPos = resolveCircleRects(
          entity.x + (cdx / cd) * chaseSpeed * dt,
          entity.y + (cdy / cd) * chaseSpeed * dt,
          12
        );
        entity.x = movedPos.x;
        entity.y = movedPos.y;
        entity.stepDist += chaseSpeed * dt;
        if (entity.stepDist >= 30) {
          entity.stepDist = 0;
          Audio.playFootstep(stereoPanFromWorld(entity.x), true, clamp(1 - dPlayer / 360, 0.25, 1));
          addRipple(entity.x, entity.y, 'rgba(245, 50, 50,', 68, { doubleRing: true, speed: 66, lineW: 2.0, edgeTone: 'red' });
          if (wetPrints.length > 12) wetPrints.shift();
          wetPrints.push({ x: entity.x, y: entity.y, angle: entity.angle, alpha: 0.56 });
        }
      }

      if (dPlayer < 24) {
        triggerGameOver(
          state.powerOut
            ? 'Meteran listrik mati dan sosok itu menangkapmu di kegelapan total.'
            : 'Sosok lorong itu mengejarmu setelah terprovokasi cahaya senter.',
          'Saat mendengar 3 ketukan atau langkah basah, segera MATIKAN SENTER & TAHAN NAPAS sampai dia pergi.',
          'shadow_tall'
        );
        return;
      }

      if (entity.losLostTimer >= 2.8) {
        entity.phase = 'leaving';
        entity.waypoints = [0];
        entity.wpIndex = 0;
        showWhisper('Dia kehilangan jejakmu... Tetap tenang.', 2.6, 'eerie');
      }
    }
  }

  function updateHUD(entDist) {
    hudClock.textContent = formatGameTime(state.elapsed);

    var pct = Math.ceil(state.token);
    hudMeterPct.textContent = pct + '%';
    hudMeterBar.style.width = pct + '%';
    hudMeterBox.classList.toggle('meter-low', pct <= 25);
    hudMeterBar.classList.toggle('critical', pct <= 25);

    var bPct = Math.ceil(state.breath);
    hudBreathPct.textContent = bPct + '%';
    hudBreathBar.style.width = bPct + '%';
    hudBreathBar.classList.toggle('low', bPct <= 25);

    hudRoom.textContent = getRoomName(player.x, player.y);
    if (hudLore) {
      hudLore.textContent = 'CATATAN ' + getLoreCount() + '/3';
    }

    if (entity.phase === 'chase') {
      hudAlert.textContent = 'DIKEJAR!';
      hudAlert.className = 'hud-alert danger';
    } else if (state.hiding) {
      hudAlert.textContent = entDist < 170 ? 'DIAM... DIA DEKAT' : 'SEMBUNYI';
      hudAlert.className = 'hud-alert hidden-state';
    } else if (entity.phase === 'patrol' || entity.phase === 'knocking') {
      hudAlert.textContent = 'ADA SOSOK DI LORONG';
      hudAlert.className = 'hud-alert danger';
    } else if (state.curtainOpen && state.curtainDread > 0.35) {
      hudAlert.textContent = 'BISIKAN JENDELA!';
      hudAlert.className = 'hud-alert danger';
    } else if (state.powerOut) {
      hudAlert.textContent = 'METERAN MATI!';
      hudAlert.className = 'hud-alert danger';
    } else if (state.token <= 25) {
      hudAlert.textContent = 'TOKEN KRITIS';
      hudAlert.className = 'hud-alert warn';
    } else if (state.faucetOn || state.curtainOpen || state.doorUnlocked) {
      hudAlert.textContent = 'ADA ANOMALI';
      hudAlert.className = 'hud-alert warn';
    } else {
      hudAlert.textContent = 'TENANG';
      hudAlert.className = 'hud-alert';
    }

    // Dynamic Interact Button with contextual icon, urgency pulse & live token refill fill
    currentInteractable = state.hiding ? null : findNearestInteractable();
    if (state.tokenFilling) {
      btnInteract.disabled = false;
      btnInteract.classList.add('ready');
      btnInteract.classList.remove('urgent');
      if (btnInteractIcon) btnInteractIcon.textContent = '\u26A1';
      btnInteractLabel.textContent = 'MENGISI ' + Math.min(100, Math.round(state.tokenFillProg * 100)) + '%';
      if (btnInteractProg) btnInteractProg.style.width = Math.min(100, state.tokenFillProg * 100) + '%';
    } else if (currentInteractable) {
      var isUrgent = (currentInteractable.id === 'meter' && state.token <= 25) ||
        currentInteractable.id === 'faucet' ||
        currentInteractable.id === 'curtain' ||
        currentInteractable.id === 'door';
      btnInteract.disabled = false;
      btnInteract.classList.add('ready');
      btnInteract.classList.toggle('urgent', isUrgent);
      if (btnInteractIcon) btnInteractIcon.textContent = currentInteractable.icon || '\u2022';
      btnInteractLabel.textContent = currentInteractable.label;
      if (btnInteractProg) btnInteractProg.style.width = '0%';
    } else {
      btnInteract.disabled = true;
      btnInteract.classList.remove('ready', 'urgent');
      if (btnInteractIcon) btnInteractIcon.textContent = '\u2022';
      btnInteractLabel.textContent = 'INTERAKSI';
      if (btnInteractProg) btnInteractProg.style.width = '0%';
    }

    btnHideLabel.textContent = state.hiding ? 'TAHAN NAPAS...' : 'MATIKAN SENTER & TAHAN NAPAS';
  }

  // --- RENDERING (DARKWOOD-STYLE 2D RAYCAST FLASHLIGHT) ---
  function render() {
    var w = canvas.width;
    var h = canvas.height;

    ctx.fillStyle = '#030407';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(-Math.round(state.camX), -Math.round(state.camY));

    // 1. Base dark memory map
    ctx.drawImage(darkMapCanvas, 0, 0);

    // 2. Flickering localized Meteran PLN glow (amber normal, pulsing bright red <25%)
    if (!state.powerOut) {
      var lowToken = state.token <= 25;
      var meterFlicker = 0.86 + Math.sin(state.elapsed * (lowToken ? 14 : 6.5)) * 0.14;
      // Corridor ambient emergency dim wash
      var emAlpha = (lowToken ? 0.032 : 0.068) * meterFlicker;
      var emGrad = ctx.createRadialGradient(352, 255, 10, 352, 255, 132);
      emGrad.addColorStop(0, lowToken ? 'rgba(235, 68, 52, ' + emAlpha + ')' : 'rgba(235, 165, 75, ' + emAlpha + ')');
      emGrad.addColorStop(1, 'rgba(235, 140, 60, 0)');
      ctx.fillStyle = emGrad;
      ctx.fillRect(220, 123, 260, 264);

      // Tight localized Meteran box wall glow
      var mPulse = lowToken
        ? (0.18 + Math.max(0, Math.sin(state.elapsed * (state.token <= 10 ? 15 : 8.5))) * 0.34)
        : (0.14 + Math.sin(state.elapsed * 4.5) * 0.03);
      var mRad = lowToken ? 74 : 52;
      var mGlow = ctx.createRadialGradient(446, 255, 3, 446, 255, mRad);
      if (lowToken) {
        mGlow.addColorStop(0, 'rgba(255, 58, 48, ' + mPulse.toFixed(3) + ')');
        mGlow.addColorStop(0.45, 'rgba(225, 36, 36, ' + (mPulse * 0.45).toFixed(3) + ')');
        mGlow.addColorStop(1, 'rgba(225, 36, 36, 0)');
      } else {
        mGlow.addColorStop(0, 'rgba(248, 178, 72, ' + mPulse.toFixed(3) + ')');
        mGlow.addColorStop(0.5, 'rgba(220, 138, 42, ' + (mPulse * 0.42).toFixed(3) + ')');
        mGlow.addColorStop(1, 'rgba(220, 138, 42, 0)');
      }
      ctx.fillStyle = mGlow;
      ctx.fillRect(446 - mRad, 255 - mRad, mRad * 2, mRad * 2);
    } else if (Math.random() < 0.045) {
      // Occasional dying electrical spark flicker when power is out
      var spGlow = ctx.createRadialGradient(446, 255, 1, 446, 255, 32);
      spGlow.addColorStop(0, 'rgba(255, 90, 65, 0.28)');
      spGlow.addColorStop(1, 'rgba(255, 90, 65, 0)');
      ctx.fillStyle = spGlow;
      ctx.fillRect(414, 223, 64, 64);
    }

    // 3. Moonlight spill (+ distant lightning flash!) if Window Curtain is open
    if (state.curtainOpen) {
      var lBoost = state.lightningFlash > 0 ? 0.36 : 0;
      var mGrad = ctx.createLinearGradient(24, 472, 146, 472);
      mGrad.addColorStop(0, 'rgba(155, 192, 240, ' + (0.28 + lBoost).toFixed(2) + ')');
      mGrad.addColorStop(1, 'rgba(130, 178, 226, 0)');
      ctx.fillStyle = mGrad;
      ctx.fillRect(24, 424, 122, 96);
    } else if (state.lightningFlash > 0) {
      // Subtle lightning slit through closed bedroom curtain & door crack
      ctx.fillStyle = 'rgba(180, 210, 255, ' + (state.lightningFlash * 0.7).toFixed(2) + ')';
      ctx.fillRect(24, 424, 8, 96);
    }

    // 4. REAL 2D RAYCAST FLASHLIGHT CONE WITH SHADOW OCCLUSION
    var flashRange = Math.max(180, (state.powerOut ? 210 : FLASHLIGHT_RANGE) + state.beamJitterRange);
    var beamAngle = player.angle + state.beamJitterAngle;
    if (state.flashlightOn) {
      var poly = computeFlashlightPolygon(player.x, player.y, beamAngle, FLASHLIGHT_HALF_CONE, flashRange);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(poly[0].x, poly[0].y);
      for (var i = 1; i < poly.length; i++) {
        ctx.lineTo(poly[i].x, poly[i].y);
      }
      ctx.closePath();
      ctx.clip();

      // Draw crisp lit kosan floor & furniture strictly inside visible raycast polygon
      ctx.drawImage(litMapCanvas, 0, 0);

      // Dynamic anomalies, unread lore glints & wet puddles/footprints visible inside light
      drawDynamicRoomDetails(true);
      drawLoreGlints();
      drawWetPrints();

      // Peripheral silhouette inside light cone edge
      if (peripheral.active) {
        drawSilhouette(peripheral.x, peripheral.y, 0.72, false);
      }

      // Stalker trailing dark mist + multi-layered shroud inside light cone
      if (entity.phase === 'patrol' || entity.phase === 'chase' || entity.phase === 'leaving') {
        drawEntityMist(0.95);
        drawEntity(1.0);
      }

      // Drifting airborne dust motes catching the flashlight beam
      drawDustMotes(flashRange);

      // Realistic soft smartphone LED beam falloff with bright inner hotspot
      var beamGrad = ctx.createRadialGradient(player.x, player.y, 8, player.x, player.y, flashRange);
      var bright = state.flickerDip;
      beamGrad.addColorStop(0, 'rgba(232, 246, 255, ' + (0.32 * bright).toFixed(3) + ')');
      beamGrad.addColorStop(0.26, 'rgba(205, 228, 245, ' + (0.14 * bright).toFixed(3) + ')');
      beamGrad.addColorStop(0.58, 'rgba(120, 150, 178, ' + (0.05 * bright).toFixed(3) + ')');
      beamGrad.addColorStop(0.82, 'rgba(6, 9, 14, ' + (0.56 + (1 - bright) * 0.25).toFixed(3) + ')');
      beamGrad.addColorStop(1, 'rgba(3, 4, 7, 0.97)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(player.x - flashRange, player.y - flashRange, flashRange * 2, flashRange * 2);

      ctx.restore();
    }

    // 5. Tiny close-range personal aura so player isn't blind to immediate feet
    var auraR = state.flashlightOn ? 38 : 22;
    ctx.save();
    ctx.beginPath();
    ctx.arc(player.x, player.y, auraR, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalAlpha = state.flashlightOn ? 0.35 : 0.22;
    ctx.drawImage(litMapCanvas, 0, 0);
    ctx.restore();

    // 6. Emissive cues visible even in total darkness (Meter LED, Window eyes, Door crack)
    drawDynamicRoomDetails(false);

    // Faint eerie silhouette of Entity when VERY close in pitch dark (or eyes lingering after light graze!)
    if ((entity.phase === 'patrol' || entity.phase === 'chase') && !state.flashlightOn) {
      var ed = dist(player.x, player.y, entity.x, entity.y);
      if (ed < 138 && hasLineOfSight(player.x, player.y, entity.x, entity.y)) {
        var ghostAlpha = clamp(1 - ed / 138, 0, 1) * 0.68;
        drawEntityMist(ghostAlpha * 0.8);
        drawEntity(ghostAlpha);
      }
    } else if ((entity.phase === 'patrol' || entity.phase === 'chase') && entity.lightGraze > 0.15 && !isPointInFlashlight(entity.x, entity.y)) {
      // Haunting lingering pale eyes in darkness right after your beam sweeps off the stalker
      if (hasLineOfSight(player.x, player.y, entity.x, entity.y)) {
        drawEntityEyesOnly(entity.lightGraze * 0.78);
      }
    }

    // 7. Crisp expanding directional sound-ripple rings (Darkwood sensory cues)
    for (var r = 0; r < ripples.length; r++) {
      var rp = ripples[r];
      ctx.strokeStyle = rp.color + rp.alpha.toFixed(2) + ')';
      ctx.lineWidth = rp.lineW;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();

      if (rp.doubleRing && rp.r > 12) {
        ctx.strokeStyle = rp.color + (rp.alpha * 0.45).toFixed(2) + ')';
        ctx.lineWidth = Math.max(1, rp.lineW * 0.65);
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r * 0.62, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 8. Context indicator ring on nearby interactable (+ live radial progress ring during Token refill)
    if (state.tokenFilling) {
      var mx = INTERACTABLES.meter.x;
      var my = INTERACTABLES.meter.y;
      ctx.strokeStyle = 'rgba(255, 220, 140, 0.25)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(mx, my, 20, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#ffbe55';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(mx, my, 20, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * Math.min(1, state.tokenFillProg));
      ctx.stroke();
    } else if (currentInteractable) {
      var pulse = 1 + Math.sin(state.elapsed * 7) * 0.14;
      ctx.strokeStyle = 'rgba(240, 164, 59, 0.82)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(currentInteractable.x, currentInteractable.y, 16 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 9. Draw Player top-down
    drawPlayer();

    ctx.restore();

    // 10. Off-screen directional sound arc cues (mobile accessibility + dread)
    drawOffscreenSoundArcs(w, h);

    // 11. Sleek Translucent Floating Virtual Thumb-Stick Indicator (Screen Space)
    if (joy.active) {
      ctx.save();
      var jx = joy.startX;
      var jy = joy.startY;
      var outerR = 38;

      // Outer base ring
      ctx.fillStyle = 'rgba(8, 14, 22, 0.34)';
      ctx.strokeStyle = 'rgba(170, 220, 240, 0.36)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(jx, jy, outerR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner deadzone aim-pivot ring & subtle cardinal micro-ticks
      ctx.strokeStyle = 'rgba(170, 220, 240, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(jx, jy, 11, 0, Math.PI * 2);
      ctx.moveTo(jx - outerR + 3, jy); ctx.lineTo(jx - outerR + 8, jy);
      ctx.moveTo(jx + outerR - 3, jy); ctx.lineTo(jx + outerR - 8, jy);
      ctx.moveTo(jx, jy - outerR + 3); ctx.lineTo(jx, jy - outerR + 8);
      ctx.moveTo(jx, jy + outerR - 3); ctx.lineTo(jx, jy + outerR - 8);
      ctx.stroke();

      // Tether line & directional flashlight aim chevron when dragged
      if (joy.mag > 0.08) {
        var jAng = Math.atan2(joy.dy, joy.dx);
        ctx.strokeStyle = 'rgba(155, 224, 245, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(jx, jy);
        ctx.lineTo(joy.curX, joy.curY);
        ctx.stroke();

        // Outer aim chevron
        ctx.save();
        ctx.translate(jx + Math.cos(jAng) * (outerR + 6), jy + Math.sin(jAng) * (outerR + 6));
        ctx.rotate(jAng);
        ctx.fillStyle = 'rgba(205, 242, 255, 0.72)';
        ctx.beginPath();
        ctx.moveTo(6, 0);
        ctx.lineTo(-3, -4.5);
        ctx.lineTo(-1, 0);
        ctx.lineTo(-3, 4.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Glowing thumb nub
      ctx.fillStyle = 'rgba(160, 224, 245, 0.56)';
      ctx.strokeStyle = 'rgba(230, 248, 255, 0.78)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(joy.curX, joy.curY, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(245, 252, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(joy.curX, joy.curY, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 12. Dark Adaptation Flash / Blindness & Analog Chiaroscuro PostFX Pass
    if (darkAdapt) {
      darkAdapt.draw(ctx, w, h);
    }
    if (FX && FX.drawPostFX) {
      FX.drawPostFX(ctx, w, h, state.elapsed, state.currentTension, 'chiaroscuro');
    }
  }

  function drawOffscreenSoundArcs(viewW, viewH) {
    var cx = viewW * 0.5;
    var cy = viewH * 0.5;
    var pad = 16;
    for (var i = 0; i < ripples.length; i++) {
      var rp = ripples[i];
      if (!rp.edgeCue || rp.alpha < 0.15) continue;
      var sx = rp.x - state.camX;
      var sy = rp.y - state.camY;
      if (sx >= 10 && sx <= viewW - 10 && sy >= 10 && sy <= viewH - 10) continue;

      var ang = Math.atan2(sy - cy, sx - cx);
      var ex = clamp(cx + Math.cos(ang) * (viewW * 0.5 - pad), pad, viewW - pad);
      var ey = clamp(cy + Math.sin(ang) * (viewH * 0.5 - pad), pad, viewH - pad);

      ctx.save();
      ctx.strokeStyle = rp.color + Math.min(0.85, rp.alpha * 1.1).toFixed(2) + ')';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(ex, ey, 11, ang - 0.85, ang + 0.85);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawDustMotes(flashRange) {
    var rSq = flashRange * flashRange;
    ctx.fillStyle = 'rgba(215, 236, 250, 0.36)';
    for (var i = 0; i < dustMotes.length; i++) {
      var m = dustMotes[i];
      var dx = m.x - player.x;
      var dy = m.y - player.y;
      var d2 = dx * dx + dy * dy;
      if (d2 > rSq) continue;
      var fade = (1 - Math.sqrt(d2) / flashRange) * state.flickerDip;
      ctx.globalAlpha = fade * (0.28 + Math.sin(state.elapsed * 2.2 + m.phase) * 0.14);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawLoreGlints() {
    var scraps = [
      { id: 'lore1', x: 79, y: 377 },
      { id: 'lore2', x: 199, y: 70 },
      { id: 'lore3', x: 320, y: 394 }
    ];
    var pulse = 0.45 + Math.sin(state.elapsed * 5.2) * 0.25;
    for (var i = 0; i < scraps.length; i++) {
      var s = scraps[i];
      if (state.loreFound[s.id]) continue;
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 222, 150, ' + pulse.toFixed(2) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 9 + Math.sin(state.elapsed * 4) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawWetPrints() {
    for (var i = 0; i < wetPrints.length; i++) {
      var p = wetPrints[i];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = 'rgba(8, 12, 18, ' + p.alpha.toFixed(2) + ')';
      ctx.beginPath();
      ctx.ellipse(-2, -4, 4.5, 2.2, 0, 0, Math.PI * 2);
      ctx.ellipse(2, 4, 4.5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawDynamicRoomDetails(inLight) {
    // Meteran LED indicator (blinks red when <25%, off if 0%, green if healthy)
    var blink = Math.sin(state.elapsed * (state.token <= 10 ? 16 : 8)) > 0;
    if (!inLight) {
      if (state.powerOut) {
        ctx.fillStyle = 'rgba(180, 30, 30, 0.35)';
        ctx.fillRect(446, 252, 4, 4);
      } else if (state.token <= 25) {
        if (blink) {
          ctx.fillStyle = '#ff3838';
          ctx.fillRect(444, 250, 6, 6);
          ctx.fillStyle = 'rgba(255, 59, 59, 0.32)';
          ctx.beginPath();
          ctx.arc(447, 253, 19, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = 'rgba(72, 224, 130, 0.78)';
        ctx.fillRect(446, 252, 4, 4);
      }

      // Open curtain Kuntilanak Chiaroscuro Visage (7 FPS uncanny stutter) outside glass
      if (state.curtainOpen && state.curtainEyes) {
        if (FX && FX.drawChiaroscuroGhost) {
          FX.drawChiaroscuroGhost(
            ctx,
            17,
            474,
            0.32 + state.curtainDread * 0.14,
            'kuntilanak',
            state.elapsed,
            clamp(0.36 + state.curtainDread * 0.56, 0, 0.92),
            {
              fps: 7,
              scream: state.curtainDread > 0.65,
              jitter: 0.9 + state.curtainDread * 1.4,
              eyeColor: state.curtainDread > 0.45 ? '#e4c2ff' : '#dcece8'
            }
          );
        } else {
          var swayW = Math.sin(state.elapsed * 3.5) * 1.6;
          ctx.fillStyle = 'rgba(10, 6, 14, 0.85)';
          ctx.beginPath();
          ctx.ellipse(14, 471 + swayW, 7, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(235, 244, 255, ' + (0.65 + state.curtainDread * 0.35).toFixed(2) + ')';
          ctx.fillRect(15, 466 + swayW, 2.4, 2.4);
          ctx.fillRect(15, 473 + swayW, 2.4, 2.4);
        }
        if (state.curtainDread > 0.35) {
          ctx.fillStyle = 'rgba(195, 140, 255, ' + (state.curtainDread * 0.34).toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(17, 472, 16, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Unlocked door subtle cold crack
      if (state.doorUnlocked) {
        ctx.fillStyle = 'rgba(155, 195, 235, 0.35)';
        ctx.fillRect(320, 22, 56, 3);
      }
    } else {
      // Inside light: Curtain closed fabric vs open + lit Kuntilanak visage
      if (!state.curtainOpen) {
        ctx.fillStyle = '#5e4347';
        ctx.fillRect(24, 424, 6, 96);
      } else {
        ctx.fillStyle = '#5e4347';
        ctx.fillRect(24, 424, 6, 16);
        ctx.fillRect(24, 504, 6, 16);
        if (state.curtainEyes && FX && FX.drawChiaroscuroGhost) {
          FX.drawChiaroscuroGhost(
            ctx,
            19,
            474,
            0.38 + state.curtainDread * 0.14,
            'kuntilanak',
            state.elapsed,
            clamp(0.65 + state.curtainDread * 0.35, 0, 1),
            {
              fps: 7,
              scream: state.curtainDread > 0.62,
              jitter: 1.0 + state.curtainDread * 1.6,
              eyeColor: state.curtainDread > 0.45 ? '#e4c2ff' : '#e6f5f0'
            }
          );
        }
      }

      // Expanding wet bathroom puddle spreading from faucet toward floor drain
      if (state.faucetPuddle > 0.01) {
        var p = state.faucetPuddle;
        var baseR = 11 + p * 34;
        var shimmer = Math.sin(state.elapsed * 8) * 1.6;
        ctx.save();
        ctx.fillStyle = 'rgba(82, 184, 224, ' + (0.22 + p * 0.22).toFixed(3) + ')';
        ctx.beginPath();
        ctx.ellipse(116 + p * 12, 76 + p * 14, baseR + shimmer, baseR * 0.78, 0.45, 0, Math.PI * 2);
        ctx.fill();

        // Secondary puddle lobe pooling over the floor drain grate
        if (p > 0.35) {
          var p2 = (p - 0.35) / 0.65;
          ctx.fillStyle = 'rgba(72, 170, 212, ' + (0.28 * p2).toFixed(3) + ')';
          ctx.beginPath();
          ctx.ellipse(146, 108, 12 + p2 * 22, 10 + p2 * 18, -0.3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Specular water edge highlight & active droplet ring
        ctx.strokeStyle = 'rgba(175, 235, 255, ' + (0.3 + p * 0.25).toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(116 + p * 12, 76 + p * 14, baseR * 0.85, baseR * 0.64, 0.45, -0.5, 1.3);
        ctx.stroke();

        if (state.faucetOn) {
          var dripR = ((state.elapsed * 22) % 14) + 2;
          ctx.strokeStyle = 'rgba(195, 244, 255, ' + (0.55 * (1 - dripR / 16)).toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(114, 72, dripR, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  function drawPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Shoulders
    ctx.fillStyle = state.hiding ? '#1c2430' : '#3d4c61';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0e131a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Hand holding smartphone forward
    ctx.fillStyle = '#b9967e';
    ctx.fillRect(7, 3, 7, 4);
    ctx.fillStyle = state.flashlightOn ? '#d9f2ff' : '#1b2029';
    ctx.fillRect(12, 2, 4, 6);

    // Head
    ctx.fillStyle = '#181519';
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawSilhouette(x, y, alpha, glowingEyes) {
    if (FX && FX.drawChiaroscuroGhost) {
      FX.drawChiaroscuroGhost(ctx, x, y, 0.34, 'shadow_tall', state.elapsed, alpha, {
        fps: 6,
        jitter: 0.8,
        eyeColor: glowingEyes ? '#f2e8e8' : undefined
      });
      return;
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);

    ctx.fillStyle = '#040305';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0c080c';
    ctx.beginPath();
    ctx.arc(0, -2, 8.5, 0, Math.PI * 2);
    ctx.fill();

    if (glowingEyes) {
      ctx.fillStyle = '#f2e8e8';
      ctx.fillRect(-4, -3, 2.2, 2.2);
      ctx.fillRect(2, -3, 2.2, 2.2);
    }
    ctx.restore();
  }

  function drawEntityMist(alphaScale) {
    for (var i = 0; i < entityMist.length; i++) {
      var w = entityMist[i];
      var a = w.alpha * alphaScale;
      if (a <= 0.01) continue;
      var mg = ctx.createRadialGradient(w.x, w.y, 1, w.x, w.y, w.r);
      mg.addColorStop(0, 'rgba(6, 4, 9, ' + a.toFixed(3) + ')');
      mg.addColorStop(1, 'rgba(6, 4, 9, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawEntityEyesOnly(alpha) {
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(entity.x, entity.y);
    ctx.rotate(entity.angle);
    var chasing = entity.phase === 'chase';
    ctx.fillStyle = chasing ? '#ff3030' : '#eaf4ff';
    ctx.fillRect(6, -3.6, 2.5, 2.5);
    ctx.fillRect(6, 1.2, 2.5, 2.5);
    ctx.fillStyle = chasing ? 'rgba(255, 45, 45, 0.35)' : 'rgba(220, 240, 255, 0.32)';
    ctx.beginPath();
    ctx.arc(7.2, -2.3, 5.5, 0, Math.PI * 2);
    ctx.arc(7.2, 2.4, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawEntity(alpha) {
    var chasing = entity.phase === 'chase';
    var ut = (FX && FX.uncannyTime) ? FX.uncannyTime(state.elapsed, 7) : state.elapsed;
    var sway = Math.sin(ut * 4.8) * 2.2;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(entity.x, entity.y);
    ctx.rotate(entity.angle);

    // Layer 1: Expanding cold dark void aura
    var aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
    aura.addColorStop(0, 'rgba(5, 2, 6, 0.96)');
    aura.addColorStop(0.55, 'rgba(10, 4, 12, 0.58)');
    aura.addColorStop(1, 'rgba(5, 2, 6, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();

    // Layer 2: Multi-layered tattered wisp shroud trailing behind
    ctx.fillStyle = 'rgba(9, 6, 11, 0.86)';
    ctx.beginPath();
    ctx.moveTo(8, -10);
    ctx.quadraticCurveTo(-4, -18, -20, -11 + sway);
    ctx.lineTo(-14, -4 - sway * 0.5);
    ctx.lineTo(-24, 1 + sway * 0.7);
    ctx.lineTo(-14, 6 - sway * 0.4);
    ctx.lineTo(-19, 13 + sway);
    ctx.quadraticCurveTo(-4, 18, 8, 10);
    ctx.closePath();
    ctx.fill();

    // Layer 3: Crooked reaching arms (subtle during patrol, lunging during chase)
    ctx.strokeStyle = chasing ? '#241a1f' : '#130e14';
    ctx.lineWidth = chasing ? 3.2 : 2.1;
    var reach = chasing ? 20 : 13;
    ctx.beginPath();
    ctx.moveTo(4, -10);
    ctx.lineTo(reach, -6 + sway * 0.4);
    ctx.moveTo(4, 10);
    ctx.lineTo(reach, 6 - sway * 0.4);
    ctx.stroke();

    ctx.restore();

    // Layer 4: Uncanny 7 FPS Chiaroscuro Shadow Apparition looming inside light & darkness
    if (FX && FX.drawChiaroscuroGhost) {
      var eyeCol = chasing
        ? '#ff2a38'
        : (entity.lightGraze > 0.12 ? '#eaf6ff' : 'rgba(195, 210, 215, 0.42)');
      FX.drawChiaroscuroGhost(
        ctx,
        entity.x,
        entity.y - 4,
        chasing ? 0.43 : 0.37,
        'shadow_tall',
        state.elapsed,
        alpha,
        {
          fps: 7,
          scream: chasing,
          jitter: chasing ? 2.1 : 0.9,
          eyeColor: eyeCol
        }
      );
    } else {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(entity.x, entity.y);
      ctx.rotate(entity.angle);
      ctx.fillStyle = '#060407';
      ctx.beginPath();
      ctx.ellipse(-1, 0, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = chasing ? '#ff3434' : '#f0f7ff';
      ctx.fillRect(6, -3.5, 2.4, 2.4);
      ctx.fillRect(6, 1.2, 2.4, 2.4);
      ctx.restore();
    }
  }

  // --- INPUT HANDLERS (MOBILE 1-THUMB + DESKTOP) ---
  function canvasToLocal(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  canvas.addEventListener('pointerdown', function (e) {
    if (state.mode !== 'playing') return;
    e.preventDefault();
    Audio.init();
    var pt = canvasToLocal(e.clientX, e.clientY);
    joy.active = true;
    joy.pointerId = e.pointerId;
    joy.startX = pt.x;
    joy.startY = pt.y;
    joy.curX = pt.x;
    joy.curY = pt.y;
    joy.dx = 0;
    joy.dy = 0;
    joy.mag = 0;
    mouseAim.active = false;
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });

  canvas.addEventListener('pointermove', function (e) {
    if (state.mode !== 'playing') return;
    var pt = canvasToLocal(e.clientX, e.clientY);
    if (joy.active && e.pointerId === joy.pointerId) {
      e.preventDefault();
      var dx = pt.x - joy.startX;
      var dy = pt.y - joy.startY;
      var d = Math.hypot(dx, dy);
      var maxR = 44;
      if (d > 0.001) {
        var clamped = Math.min(d, maxR);
        joy.curX = joy.startX + (dx / d) * clamped;
        joy.curY = joy.startY + (dy / d) * clamped;
        joy.dx = dx / d;
        joy.dy = dy / d;
        joy.mag = clamped / maxR;
      } else {
        joy.dx = 0;
        joy.dy = 0;
        joy.mag = 0;
      }
    } else if (e.pointerType === 'mouse' && !joy.active) {
      mouseAim.active = true;
      mouseAim.worldX = pt.x + state.camX;
      mouseAim.worldY = pt.y + state.camY;
    }
  });

  function endJoystick(e) {
    if (joy.active && (e.pointerId == null || e.pointerId === joy.pointerId)) {
      joy.active = false;
      joy.pointerId = null;
      joy.dx = 0;
      joy.dy = 0;
      joy.mag = 0;
    }
  }
  canvas.addEventListener('pointerup', endJoystick);
  canvas.addEventListener('pointercancel', endJoystick);

  // Bottom Thumb Buttons
  btnInteract.addEventListener('click', function () {
    Audio.init();
    performInteract();
  });

  function setHideBtn(down, e) {
    if (e) e.preventDefault();
    Audio.init();
    hideBtnHeld = down;
    if (down && e && e.pointerId != null && btnHide.setPointerCapture) {
      try { btnHide.setPointerCapture(e.pointerId); } catch (err) {}
    }
  }
  btnHide.addEventListener('pointerdown', function (e) { setHideBtn(true, e); });
  btnHide.addEventListener('pointerup', function (e) { setHideBtn(false, e); });
  btnHide.addEventListener('pointercancel', function (e) { setHideBtn(false, e); });

  window.addEventListener('blur', function () {
    hideBtnHeld = false;
    hideKeyHeld = false;
    keys = {};
    endJoystick({});
  });

  // Keyboard controls for desktop
  window.addEventListener('keydown', function (e) {
    keys[e.code] = true;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      hideKeyHeld = true;
    }
    if ((e.code === 'KeyE' || e.code === 'Space') && state.mode === 'playing') {
      e.preventDefault();
      performInteract();
    }
    if (e.code === 'Escape') {
      if (!modalRules.classList.contains('hidden')) closeRulesModal();
      if (!modalLore.classList.contains('hidden')) closeLoreModal();
    }
  });

  window.addEventListener('keyup', function (e) {
    keys[e.code] = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      hideKeyHeld = false;
    }
  });

  // UI Navigation & Mute Persistence Buttons
  function syncMuteUI() {
    if (!btnMuteHud || !Audio || !Audio.isMuted) return;
    var isM = Audio.isMuted();
    if (proAudio) proAudio.setMuted(isM);
    btnMuteHud.classList.toggle('muted', isM);
    btnMuteHud.setAttribute('aria-pressed', isM ? 'true' : 'false');
    btnMuteHud.title = isM ? 'Suara Mati (Klik untuk Nyalakan)' : 'Suara Nyala (Klik untuk Bisukan)';
  }
  syncMuteUI();

  if (btnMuteHud) {
    btnMuteHud.addEventListener('click', function () {
      ensureProAudio();
      Audio.toggleMute();
      syncMuteUI();
    });
  }

  // Opt-In Microphone Terror Toggle (NEVER auto-prompts on page load!)
  if (btnMicToggle) {
    btnMicToggle.addEventListener('click', function () {
      if (!mic) return;
      if (mic.isEnabled()) {
        mic.disable();
        btnMicToggle.textContent = '🎙️ MODE MIKROFON: MATI (OPSIONAL)';
        btnMicToggle.classList.remove('active', 'denied');
        btnMicToggle.setAttribute('aria-pressed', 'false');
        if (hudMicDot) hudMicDot.classList.add('hidden');
        return;
      }
      btnMicToggle.textContent = '🎙️ MEMINTA IZIN MIKROFON...';
      mic.enable().then(function (res) {
        if (res && res.ok) {
          btnMicToggle.textContent = '🎙️ MODE MIKROFON: AKTIF (JANGAN BERSUARA)';
          btnMicToggle.classList.add('active');
          btnMicToggle.classList.remove('denied');
          btnMicToggle.setAttribute('aria-pressed', 'true');
        } else if (res && res.status === 'unsupported') {
          btnMicToggle.textContent = '🎙️ MIKROFON TIDAK DIDUKUNG PERANGKAT';
          btnMicToggle.classList.remove('active');
          btnMicToggle.classList.add('denied');
          btnMicToggle.setAttribute('aria-pressed', 'false');
        } else {
          btnMicToggle.textContent = '🎙️ MIKROFON DITOLAK — MODE SENTUH SAJA';
          btnMicToggle.classList.remove('active');
          btnMicToggle.classList.add('denied');
          btnMicToggle.setAttribute('aria-pressed', 'false');
        }
      });
    });
  }

  document.getElementById('btn-start').addEventListener('click', startGame);
  document.getElementById('btn-retry').addEventListener('click', startGame);
  document.getElementById('btn-play-again').addEventListener('click', startGame);
  btnRulesHud.addEventListener('click', openRulesModal);
  document.getElementById('btn-close-rules').addEventListener('click', closeRulesModal);
  document.getElementById('btn-close-lore').addEventListener('click', closeLoreModal);

  if (modeNightmareToggle && modeToggleCard) {
    modeNightmareToggle.addEventListener('change', function () {
      modeToggleCard.classList.toggle('active', modeNightmareToggle.checked);
    });
  }

  // --- START / RESET GAME ---
  function startGame() {
    ensureProAudio();
    Audio.setPaused(false);
    Audio.setMuffled(false);
    Audio.setCricketsSilent(false);
    Audio.startAmbience();
    Audio.playFlashlightClick(true);
    if (proAudio) proAudio.setInfrasound(0);

    resizeCanvas();

    var isNightmare = !!(modeNightmareToggle && modeNightmareToggle.checked);
    state.nightmareMode = isNightmare;
    state.mode = 'playing';
    state.elapsed = 0;
    state.token = isNightmare ? 50 : 74;
    state.powerOut = false;
    state.breath = 100;
    state.breathExhausted = false;
    state.hiding = false;
    state.flashlightOn = true;
    state.flickerTimer = 0;
    state.flickerDip = 1;

    state.faucetOn = false;
    state.faucetDripTimer = 0;
    state.faucetPuddle = 0;
    state.beamJitterAngle = 0;
    state.beamJitterRange = 0;
    state.curtainOpen = false;
    state.curtainEyes = false;
    state.curtainStareTime = 0;
    state.curtainGiggleTimer = 0;
    state.curtainDread = 0;
    state.doorUnlocked = false;
    state.loreFound = { lore1: false, lore2: false, lore3: false };

    state.nextFaucetAt = (isNightmare ? 13 : 18) + Math.random() * 6;
    state.nextCurtainAt = (isNightmare ? 24 : 36) + Math.random() * 10;
    state.nextPeripheralAt = 13 + Math.random() * 6;
    state.nextDogHowlAt = (isNightmare ? 19 : 30) + Math.random() * 12;
    state.nextThunderAt = 22 + Math.random() * 16;
    state.nextFalseCueAt = (isNightmare ? 16 : 24) + Math.random() * 14;
    state.lightningFlash = 0;
    state.meterBeepTimer = 0.2;
    state.heartbeatTimer = 0.5;
    state.currentTension = 0;

    state.tokenFilling = false;
    state.tokenFillProg = 0;
    state.tokensRefilled = 0;
    state.anomaliesFixed = 0;
    state.hintMovedDist = 0;
    state.hintTimer = state.onboardingDone ? 0 : 8.0;
    edgeTimers.top = edgeTimers.bottom = edgeTimers.left = edgeTimers.right = 0;
    var eSides = ['top', 'bottom', 'left', 'right'];
    for (var es = 0; es < 4; es++) {
      if (edgeEls[eSides[es]]) {
        edgeEls[eSides[es]].classList.remove('pulse-red', 'pulse-violet', 'pulse-amber');
      }
    }

    player.x = 156;
    player.y = 468;
    player.angle = -Math.PI * 0.45;
    player.stepDist = 0;

    entity.phase = 'dormant';
    entity.x = 348;
    entity.y = -40;
    entity.timer = (isNightmare ? 16 : 24) + Math.random() * 5;
    entity.glareExposure = 0;
    entity.lightGraze = 0;
    entity.vocalTimer = 1.8;

    peripheral.active = false;
    ripples = [];
    entityMist = [];
    wetPrints = [];
    hideBtnHeld = false;
    hideKeyHeld = false;
    joy.active = false;

    state.camX = clamp(player.x - canvas.width * 0.5, -18, Math.max(-18, WORLD_W - canvas.width + 18));
    state.camY = clamp(player.y - canvas.height * 0.5, -18, Math.max(-18, WORLD_H - canvas.height + 18));

    screenStart.classList.add('hidden');
    screenGameOver.classList.add('hidden');
    screenVictory.classList.add('hidden');
    modalRules.classList.add('hidden');
    modalLore.classList.add('hidden');
    jumpscareEl.classList.add('hidden');
    actionProgEl.classList.add('hidden');

    hudTop.classList.remove('hidden');
    controlsBar.classList.remove('hidden');
    if (state.hintTimer > 0) {
      dragHintEl.classList.remove('hidden', 'fade-out');
    } else {
      dragHintEl.classList.add('hidden');
    }
    btnHide.classList.remove('active');
    if (btnInteractProg) btnInteractProg.style.width = '0%';
    vignetteEl.classList.remove('danger-pulse', 'hide-dim', 'window-dread');
    syncMuteUI();
    if (hudMicDot) {
      hudMicDot.classList.toggle('hidden', !(mic && mic.isEnabled()));
      hudMicDot.classList.remove('hearing', 'spiked');
    }
    if (hudLore) hudLore.textContent = 'CATATAN 0/3';

    showWhisper(
      isNightmare
        ? 'MODE MALAM KEDUA — 02:00 WIB. Token tinggal 50%! Dia bergerak lebih cepat malam ini.'
        : '02:00 WIB. Token listrik tersisa 74%. Cari 3 catatan penghuni lama & bertahan sampai 04:30.',
      4.4,
      isNightmare ? 'danger' : ''
    );
    lastTime = performance.now();
  }

  // --- MAIN ANIMATION LOOP ---
  var lastTime = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    update(dt);
    if (state.mode === 'playing' || state.mode === 'paused' || state.mode === 'jumpscare') {
      render();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
