/* ============================================================================
   SHIFT MALAM: CCTV POS RONDA — Artisanal 2005 Analog CCTV Horror Engine
   Powered by HorrorArtisanal (Per-Pixel NVG/CRT + Bayer 4x4 + Multi-Frame
   Chiaroscuro Entities + 3-Frame Lunging Jumpscare) & HorrorAudioPro
   60 FPS Mobile-First Portrait 9:16 • Pure Code • Zero External Assets
   ============================================================================ */
(function (global) {
  'use strict';

  var Audio = global.PosAudio;
  var Art = global.HorrorArtisanal;
  var FX = global.HorrorFX || null;
  var proAudio = (Audio && Audio.pro) || (global.HorrorAudioPro ? global.HorrorAudioPro.create('forest_booth') : null);

  // --- CONSTANTS ---
  var STORAGE_KEY = 'pos_ronda_cctv_v1';
  var TOTAL_SHIFT_SECONDS = 210; // 00:00 -> 05:00 (42s per hour)
  var TOTAL_SHIFT_MINUTES = 300;
  var W = 240;
  var H = 360;

  var CAMERAS = [
    { id: 'CAM-01', short: 'GERBANG', name: 'GERBANG KOMPLEK', outdoor: true },
    { id: 'CAM-02', short: 'BERINGIN', name: 'POHON BERINGIN', outdoor: true },
    { id: 'CAM-03', short: 'SUMUR', name: 'GANG MAKAM / SUMUR', outdoor: true },
    { id: 'CAM-04', short: 'LORONG', name: 'LORONG BLOK C', outdoor: false },
    { id: 'CAM-05', short: 'TERAS', name: 'TERAS RUMAH KOSONG', outdoor: true },
    { id: 'CAM-06', short: 'BLKG POS', name: 'BELAKANG POS 04', outdoor: true }
  ];

  var HOUR_LABELS = [
    'POS 04 • AWAL',
    'POS 04 • DINI HARI',
    'POS 04 • RAWAN',
    'POS 04 • KABUT',
    'POS 04 • SUBUH'
  ];

  // Grounded lowercase Indonesian HT walkie-talkie transmissions
  var HT_STORY_BEATS = [
    { atSec: 8,   tag: 'HT POS-01', text: 'mas agus: "pos 04, tes masuk... gembok gerbang udah saya cek. jaga layar aja sampai subuh."', eerie: false, sfx: '' },
    { atSec: 34,  tag: 'HT PAK RT', text: 'pak rt: "lampu jalan blok c mati lagi. kalau ada putih-putih dekat beringin, tembak sorot."', eerie: false, sfx: '' },
    { atSec: 62,  tag: 'HT POS-01', text: 'mas agus: "eh, tadi di lorong blok c ada bayangan item tinggi. jangan disorot, pukul kentongan aja."', eerie: false, sfx: '' },
    { atSec: 92,  tag: 'HT PAK RT', text: 'pak rt: "dengar anjing melolong barusan? warga blok b bilang kursi teras kosong gerak sendiri."', eerie: false, sfx: 'dog' },
    { atSec: 122, tag: 'HT POS-01', text: 'mas agus: "pos 04... kamu dengar gamelan dari arah makam? ga ada hajatan. matiin monitormu."', eerie: false, sfx: '' },
    { atSec: 150, tag: 'HT PAK RT', text: 'pak rt: "pos 04, agus di pos 01 ga nyahut dari tadi... ht-nya cuma bunyi napas. kamu masih di dalem?"', eerie: true, sfx: '' },
    { atSec: 174, tag: 'HT ???',    text: '"...krrrshh... kaca posmu embun dari dalem... jangan nengok..."', eerie: true, sfx: 'whisper' },
    { atSec: 194, tag: 'HT PAK RT', text: 'pak rt: "tahan sebentar lagi, pos 04. langit timur udah mulai biru, bentar lagi azan."', eerie: false, sfx: '' }
  ];

  var ENDING_META = [
    { id: 'subuh_selamat', label: 'Subuh Pos 04' },
    { id: 'arsip_bersih', label: 'Mata Elang' },
    { id: 'jumat_kliwon', label: 'Jumat Kliwon' },
    { id:'arsip_warga', label:'Pos 01' }
  ];

  // --- OFFSCREEN BUFFERS & BAKED SURFACES ---
  var sceneCanvas = null;
  var sceneCtx = null;
  var outImg = null;
  var backdrops = [];
  var windowBackdrop = null;
  var dustMotes = null;

  // --- DOM REFERENCES ---
  var dom = {};

  function cacheDom() {
    dom.canvas = document.getElementById('cctv-canvas');
    dom.ctx = dom.canvas.getContext('2d');
    dom.phoneShell = document.getElementById('phone-shell');
    dom.flashOverlay = document.getElementById('flash-overlay');

    dom.edgeLeft = document.getElementById('edge-left');
    dom.edgeRight = document.getElementById('edge-right');
    dom.edgeTop = document.getElementById('edge-top');

    dom.topHud = document.getElementById('top-hud');
    dom.controlDeck = document.getElementById('control-deck');
    dom.shiftClock = document.getElementById('shift-clock');
    dom.hourLabel = document.getElementById('hud-hour-label');
    dom.powerBar = document.getElementById('power-bar');
    dom.powerVal = document.getElementById('power-val');
    dom.sanityBar = document.getElementById('sanity-bar');
    dom.sanityVal = document.getElementById('sanity-val');

    dom.osdLayer = document.getElementById('osd-layer');
    dom.osdCamId = document.getElementById('osd-cam-id');
    dom.osdCamName = document.getElementById('osd-cam-name');
    dom.osdTime = document.getElementById('osd-timestamp');
    dom.osdSignal = document.getElementById('osd-signal');
    dom.osdWarning = document.getElementById('osd-warning');
    dom.radarPill = document.getElementById('radar-pill');
    dom.osdStareWrap = document.getElementById('osd-stare-wrap');
    dom.osdStareLbl = document.getElementById('osd-stare-lbl');
    dom.osdStareBar = document.getElementById('osd-stare-bar');

    dom.poweroffLayer = document.getElementById('poweroff-layer');
    dom.poweroffText = document.getElementById('poweroff-text');
    dom.poweroffSub = document.getElementById('poweroff-sub');

    dom.windowHud = document.getElementById('window-hud');
    dom.windowHint = document.getElementById('window-hint');

    dom.tickerBar = document.getElementById('ticker-bar');
    dom.tickerTag = document.getElementById('ticker-tag');
    dom.tickerMsg = document.getElementById('ticker-msg');

    dom.camBtns = Array.prototype.slice.call(document.querySelectorAll('.cam-btn'));
    dom.camLeds = CAMERAS.map(function (_, i) { return document.getElementById('led-' + i); });

    dom.cctvActions = document.getElementById('cctv-actions');
    dom.btnFlood = document.getElementById('btn-flood');
    dom.btnKentongan = document.getElementById('btn-kentongan');
    dom.kentonganHint = dom.btnKentongan.querySelector('.act-sub');
    dom.btnReset = document.getElementById('btn-reset');
    dom.btnWindow = document.getElementById('btn-window');
    dom.btnWindowTitle = document.getElementById('btn-window-title');
    dom.btnWindowSub = document.getElementById('btn-window-sub');
    dom.btnPower = document.getElementById('btn-power');
    dom.btnPowerTitle = document.getElementById('btn-power-title');
    dom.btnPowerSub = document.getElementById('btn-power-sub');

    dom.btnCurtain = document.getElementById('btn-curtain');
    dom.btnCurtainLbl = document.getElementById('btn-curtain-lbl');
    dom.btnCurtainSub = document.getElementById('btn-curtain-sub');
    dom.curtainHoldBar = document.getElementById('curtain-hold-bar');

    dom.btnGuide = document.getElementById('btn-guide');
    dom.btnCloseGuide = document.getElementById('btn-close-guide');
    dom.btnMute = document.getElementById('btn-mute');
    dom.icoSoundOn = document.getElementById('ico-sound-on');
    dom.icoSoundOff = document.getElementById('ico-sound-off');

    dom.btnStart = document.getElementById('btn-start');
    dom.btnRestart = document.getElementById('btn-restart');
    dom.btnModeToggle = document.getElementById('btn-mode-toggle');
    dom.modeToggleLbl = document.getElementById('mode-toggle-lbl');

    dom.startScreen = document.getElementById('start-screen');
    dom.guideModal = document.getElementById('guide-modal');
    dom.endScreen = document.getElementById('end-screen');
    dom.endStamp = document.getElementById('end-stamp');
    dom.endTitle = document.getElementById('end-title');
    dom.endDesc = document.getElementById('end-desc');
    dom.endStats = document.getElementById('end-stats');
    dom.endEndingsBar = document.getElementById('end-endings-bar');
    dom.endPostscript = document.getElementById('end-postscript');

    dom.metaClockNote = document.getElementById('meta-clock-note');
    dom.metaRecordNote = document.getElementById('meta-record-note');
  }

  // --- PERSISTENCE (exact pos_ronda_cctv_v1 key + Hub compatibility) ---
  function loadSave() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        var extWins = Math.max(p.winsExtreme || 0, p.extremeWins || 0);
        return {
          deaths: p.deaths || 0,
          wins: p.wins || 0,
          bestMinutes: p.bestMinutes || 0,
          deathsExtreme: p.deathsExtreme || 0,
          winsExtreme: extWins,
          extremeWins: extWins,
          bestMinutesExtreme: p.bestMinutesExtreme || 0,
          endings: Array.isArray(p.endings) ? p.endings : [],
          lastCause: p.lastCause || '',
          muted: !!p.muted
        };
      }
    } catch (e) {}
    return {
      deaths: 0, wins: 0, bestMinutes: 0,
      deathsExtreme: 0, winsExtreme: 0, extremeWins: 0, bestMinutesExtreme: 0,
      endings: [], lastCause: '', muted: false
    };
  }

  function writeSave(save) {
    save.extremeWins = Math.max(save.winsExtreme || 0, save.extremeWins || 0);
    save.winsExtreme = save.extremeWins;
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (e) {}
  }

  // --- PRE-BAKED INDONESIAN KAMPUNG SURFACES (LOOP 1: ARCHITECTURAL DEPTH) ---
  function createOffscreen(w, h) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function bakeAllBackdrops() {
    sceneCanvas = createOffscreen(W, H);
    sceneCtx = sceneCanvas.getContext('2d');
    outImg = dom.ctx.createImageData(W, H);
    window.HorrorArtisanal?.fitCamera?.(sceneCtx,dom.ctx,outImg);
    dustMotes = Art.createDustMotes(26, W, H);

    var plaster = Art.bakeSurface(W, H, 'plaster', 17);
    var concrete = Art.bakeSurface(W, H, 'bunker_concrete', 31);
    var wood = Art.bakeSurface(W, H, 'wood', 47);

    // Pre-warm portrait cache so zero hitch on first entity reveal!
    ['pocong', 'kuntilanak', 'genderuwo', 'shadow', 'old_woman'].forEach(function (arch) {
      Art.bakePortrait(arch, 0, { w: 96, h: 124 });
      Art.bakePortrait(arch, 1, { w: 96, h: 124 });
    });

    // CAM 01: GERBANG KOMPLEK (Colonial Pillars, Wet Asphalt, Treeline, House Roof)
    backdrops[0] = (function () {
      var c = createOffscreen(W, H);
      var g = c.getContext('2d');
      var sky = g.createLinearGradient(0, 0, 0, 165);
      sky.addColorStop(0, '#161f18');
      sky.addColorStop(1, '#2a3a2d');
      g.fillStyle = sky;
      g.fillRect(0, 0, W, 165);

      // Distant misty kampung roofs & treeline
      g.fillStyle = '#18241b';
      g.beginPath();
      g.arc(22, 118, 42, 0, Math.PI * 2);
      g.arc(218, 112, 46, 0, Math.PI * 2);
      g.fill();

      // Old colonial guardhouse / home silhouette behind gate
      g.fillStyle = '#213025';
      g.fillRect(16, 86, 78, 56);
      g.beginPath();
      g.moveTo(8, 88); g.lineTo(55, 58); g.lineTo(102, 88); g.fill();
      g.fillStyle = '#090f0b';
      g.fillRect(28, 98, 14, 22);
      g.fillRect(66, 98, 14, 22);

      // Wet asphalt road ground plane (concrete surface masked to lower half)
      g.save();
      g.beginPath();
      g.rect(0, 162, W, H - 162);
      g.clip();
      g.drawImage(concrete, 0, 0);
      g.fillStyle = 'rgba(10, 18, 12, 0.56)';
      g.fillRect(0, 162, W, H - 162);
      g.restore();

      // Mossy concrete pillars using baked plaster texture
      var drawPillar = function (px, py, pw, ph) {
        g.save();
        g.beginPath();
        g.rect(px, py, pw, ph);
        g.clip();
        g.drawImage(plaster, -px * 0.3, -py * 0.2);
        g.fillStyle = 'rgba(18, 30, 21, 0.26)';
        g.fillRect(px, py, pw, ph);
        g.restore();
        g.fillStyle = '#4e6653';
        g.fillRect(px - 3, py - 5, pw + 6, 6);
        g.fillStyle = '#627d68';
        g.fillRect(px + pw * 0.5 - 4, py - 12, 8, 7);
        g.strokeStyle = 'rgba(0,0,0,0.6)';
        g.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
      };
      drawPillar(44, 82, 22, 96);
      drawPillar(174, 82, 22, 96);

      // Complex sign plaque on left pillar
      g.fillStyle = '#141d16';
      g.fillRect(47, 102, 16, 12);
      g.fillStyle = '#8eb093';
      g.fillRect(49, 105, 12, 2);
      g.fillRect(49, 109, 9, 2);

      // Overhead kampung utility cables
      g.strokeStyle = 'rgba(12, 18, 14, 0.85)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, 46); g.quadraticCurveTo(120, 62, W, 38);
      g.moveTo(0, 56); g.quadraticCurveTo(130, 74, W, 50);
      g.stroke();

      // Streetlamp pole on right
      g.fillStyle = '#121a14';
      g.fillRect(204, 42, 5, 134);
      g.fillRect(178, 42, 30, 4);

      // Outer static fence bars
      g.strokeStyle = '#0d140f';
      g.lineWidth = 2;
      g.beginPath();
      for (var fx = 8; fx < W; fx += 9) {
        if (fx >= 42 && fx <= 198) continue;
        g.moveTo(fx, 92); g.lineTo(fx, 174);
      }
      g.moveTo(0, 108); g.lineTo(44, 108);
      g.moveTo(0, 162); g.lineTo(44, 162);
      g.moveTo(196, 108); g.lineTo(W, 108);
      g.moveTo(196, 162); g.lineTo(W, 162);
      g.stroke();

      return c;
    })();

    // CAM 02: POHON BERINGIN & KEBUN PISANG (Hanging Roots, Crumbling Wall, Sesajen)
    backdrops[1] = (function () {
      var c = createOffscreen(W, H);
      var g = c.getContext('2d');
      var sky = g.createLinearGradient(0, 0, 0, 175);
      sky.addColorStop(0, '#111a14');
      sky.addColorStop(1, '#243528');
      g.fillStyle = sky;
      g.fillRect(0, 0, W, 175);

      // Crumbling moss concrete wall
      g.save();
      g.beginPath(); g.rect(0, 132, W, 46); g.clip();
      g.drawImage(concrete, 0, 0);
      g.fillStyle = 'rgba(12, 22, 15, 0.35)';
      g.fillRect(0, 132, W, 46);
      g.restore();

      // Muddy ground plane
      g.save();
      g.beginPath(); g.rect(0, 174, W, H - 174); g.clip();
      g.drawImage(concrete, 0, 0);
      g.fillStyle = 'rgba(6, 12, 8, 0.7)';
      g.fillRect(0, 174, W, H - 174);
      g.restore();

      // Massive gnarled Beringin trunk on left-center
      g.save();
      g.beginPath();
      g.moveTo(24, 198); g.quadraticCurveTo(40, 132, 34, 62);
      g.lineTo(82, 58); g.quadraticCurveTo(72, 136, 98, 200);
      g.closePath();
      g.clip();
      g.drawImage(wood, 0, 0);
      g.fillStyle = 'rgba(8, 16, 10, 0.45)';
      g.fillRect(0, 0, W, H);
      g.restore();

      // Spreading dark beringin canopy overhead
      g.fillStyle = '#0e1911';
      g.beginPath();
      g.arc(54, 48, 56, 0, Math.PI * 2);
      g.arc(124, 34, 52, 0, Math.PI * 2);
      g.arc(198, 52, 48, 0, Math.PI * 2);
      g.fill();

      // Small earthen sesajen dish & white flower petals at tree root
      g.fillStyle = '#3a4a3d';
      g.beginPath();
      g.ellipse(76, 198, 10, 4, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#cfd9cf';
      g.fillRect(72, 196, 2, 2);
      g.fillRect(77, 197, 2, 2);
      g.fillRect(80, 195, 2, 2);

      return c;
    })();

    // CAM 03: GANG MAKAM / SUMUR TUA (Brick Well, Pulley Frame, Cemetery Nisan)
    backdrops[2] = (function () {
      var c = createOffscreen(W, H);
      var g = c.getContext('2d');
      var sky = g.createLinearGradient(0, 0, 0, 165);
      sky.addColorStop(0, '#101812');
      sky.addColorStop(1, '#26382b');
      g.fillStyle = sky;
      g.fillRect(0, 0, W, 165);

      // Low cemetery wall & tilted Javanese nisan gravestones in background mist
      g.fillStyle = '#1b2b1f';
      g.fillRect(0, 118, W, 30);
      var nisans = [
        { x: 24, y: 100, tilt: -0.14 }, { x: 48, y: 105, tilt: 0.08 },
        { x: 186, y: 98, tilt: 0.12 }, { x: 210, y: 106, tilt: -0.09 }
      ];
      for (var i = 0; i < nisans.length; i++) {
        var n = nisans[i];
        g.save();
        g.translate(n.x, n.y);
        g.rotate(n.tilt);
        g.fillStyle = '#384c3d';
        g.fillRect(-4, 0, 8, 22);
        g.beginPath(); g.arc(0, 0, 5, 0, Math.PI * 2); g.fill();
        g.restore();
      }

      // Wet paving stones ground
      g.save();
      g.beginPath(); g.rect(0, 146, W, H - 146); g.clip();
      g.drawImage(concrete, 0, 0);
      g.fillStyle = 'rgba(10, 18, 12, 0.56)';
      g.fillRect(0, 146, W, H - 146);
      g.restore();

      // Wooden pulley posts flanking the old well
      g.save();
      g.beginPath();
      g.rect(74, 62, 8, 108);
      g.rect(158, 62, 8, 108);
      g.rect(68, 60, 104, 9);
      g.clip();
      g.drawImage(wood, 0, 0);
      g.restore();

      // Mossy stone well rim (Sumur Tua)
      g.save();
      g.beginPath();
      g.moveTo(78,144);g.lineTo(162,144);g.lineTo(162,193);
      g.quadraticCurveTo(120,211,78,193);g.closePath();
      g.clip();
      g.drawImage(plaster, 0, 0);
      g.fillStyle = 'rgba(18, 30, 22, 0.32)';
      g.fillRect(78, 144, 84, 58);
      g.restore();
      // Well inner pitch-black shaft
      g.fillStyle = '#040705';
      g.beginPath();
      g.ellipse(120, 145, 36, 11, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#5c7862';
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(120, 145, 41, 13, 0, 0, Math.PI * 2);
      g.stroke();

      return c;
    })();

    // CAM 04: LORONG BLOK C (Tight Damp Alley Perspective, Clothesline, Doorway)
    backdrops[3] = (function () {
      var c = createOffscreen(W, H);
      var g = c.getContext('2d');
      g.fillStyle = '#080e0a';
      g.fillRect(0, 0, W, H);

      // Left perspective wall with damp plaster texture
      g.save();
      g.beginPath();
      g.moveTo(0, 20); g.lineTo(86, 86); g.lineTo(86, 198); g.lineTo(0, 260);
      g.closePath();
      g.clip();
      g.drawImage(plaster, 0, 0);
      g.fillStyle = 'rgba(8, 14, 10, 0.34)';
      g.fillRect(0, 0, W, H);
      g.restore();

      // Right perspective wall
      g.save();
      g.beginPath();
      g.moveTo(W, 20); g.lineTo(154, 86); g.lineTo(154, 198); g.lineTo(W, 260);
      g.closePath();
      g.clip();
      g.drawImage(plaster, 40, 20);
      g.fillStyle = 'rgba(6, 12, 8, 0.44)';
      g.fillRect(0, 0, W, H);
      g.restore();

      // Wet concrete corridor floor
      g.save();
      g.beginPath();
      g.moveTo(0, 260); g.lineTo(86, 198); g.lineTo(154, 198); g.lineTo(W, 260); g.lineTo(W, H); g.lineTo(0, H);
      g.closePath();
      g.clip();
      g.drawImage(concrete, 0, 0);
      g.fillStyle = 'rgba(6, 12, 8, 0.56)';
      g.fillRect(0, 198, W, H - 198);
      g.restore();

      // Corrugated metal awning & dark doorway at vanishing point
      g.fillStyle = '#0b140d';
      g.fillRect(86, 86, 68, 112);
      g.fillStyle = '#030604';
      g.fillRect(102, 112, 36, 86);
      g.strokeStyle = '#334a38';
      g.lineWidth = 2;
      g.strokeRect(102, 112, 36, 86);

      // Electric meter box & pipe on left wall
      g.fillStyle = '#253629';
      g.fillRect(20, 114, 16, 26);
      g.fillStyle = '#09100b';
      g.fillRect(23, 119, 10, 8);
      g.strokeStyle = '#18241b';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(56, 64); g.lineTo(56, 218);
      g.stroke();

      return c;
    })();

    // CAM 05: TERAS RUMAH KOSONG (Veranda Wood Lattice, Dark Window, Concrete Floor)
    backdrops[4] = (function () {
      var c = createOffscreen(W, H);
      var g = c.getContext('2d');
      // Veranda back plaster wall
      g.drawImage(plaster, 0, 0);
      g.fillStyle = 'rgba(12, 22, 15, 0.44)';
      g.fillRect(0, 0, W, H);

      // Tiled porch floor
      g.save();
      g.beginPath(); g.rect(0, 178, W, H - 178); g.clip();
      g.drawImage(concrete, 0, 0);
      g.fillStyle = 'rgba(8, 16, 10, 0.52)';
      g.fillRect(0, 178, W, H - 178);
      g.strokeStyle = 'rgba(140, 185, 150, 0.14)';
      g.lineWidth = 1;
      for (var tx = -40; tx < W + 40; tx += 28) {
        g.beginPath(); g.moveTo(120 + (tx - 120) * 0.45, 178); g.lineTo(tx, H); g.stroke();
      }
      g.restore();

      // Dark wooden colonial window & heavy paneled front door
      g.save();
      g.beginPath(); g.rect(24, 62, 54, 116); g.clip();
      g.drawImage(wood, 0, 0);
      g.fillStyle = 'rgba(8, 14, 10, 0.36)';
      g.fillRect(24, 62, 54, 116);
      g.restore();
      g.strokeStyle = '#0c140e';
      g.lineWidth = 2;
      g.strokeRect(24, 62, 54, 116);
      g.strokeRect(32, 72, 38, 42);
      g.strokeRect(32, 122, 38, 46);

      // Dark unlit house window right of door
      g.fillStyle = '#060c08';
      g.fillRect(102, 74, 82, 72);
      g.strokeStyle = '#384c3d';
      g.lineWidth = 3;
      g.strokeRect(102, 74, 82, 72);
      g.beginPath();
      g.moveTo(143, 74); g.lineTo(143, 146);
      g.moveTo(102, 110); g.lineTo(184, 110);
      g.stroke();

      // Porch pillar right edge
      g.fillStyle = '#18241b';
      g.fillRect(212, 34, 18, 162);

      return c;
    })();

    // CAM 06: BELAKANG POS RONDA (Timber Rear Wall, Mounted Bamboo Kentongan, Mud Path)
    backdrops[5] = (function () {
      var c = createOffscreen(W, H);
      var g = c.getContext('2d');
      var sky = g.createLinearGradient(0, 0, 0, 155);
      sky.addColorStop(0, '#0e1610');
      sky.addColorStop(1, '#203024');
      g.fillStyle = sky;
      g.fillRect(0, 0, W, 155);

      // Mud path behind Pos Ronda
      g.save();
      g.beginPath(); g.rect(0, 155, W, H - 155); g.clip();
      g.drawImage(concrete, 0, 0);
      g.fillStyle = 'rgba(7, 13, 9, 0.65)';
      g.fillRect(0, 155, W, H - 155);
      g.restore();

      // Rear Pos Ronda timber wall on left side
      g.save();
      g.beginPath(); g.rect(0, 56, 86, 148); g.clip();
      g.drawImage(wood, 0, 0);
      g.fillStyle = 'rgba(10, 18, 12, 0.34)';
      g.fillRect(0, 56, 86, 148);
      g.restore();
      // Corrugated tin overhang
      g.fillStyle = '#1b291f';
      g.beginPath();
      g.moveTo(0, 44); g.lineTo(102, 62); g.lineTo(102, 68); g.lineTo(0, 56);
      g.closePath();
      g.fill();

      // Mounted bamboo KENTONGAN hanging on Pos Ronda post!
      g.fillStyle = '#5f6f58';
      g.fillRect(72, 92, 11, 34);
      g.fillStyle = '#090f0a';
      g.fillRect(76, 98, 3, 22);
      g.strokeStyle = '#334234';
      g.beginPath(); g.moveTo(77, 82); g.lineTo(77, 92); g.stroke();

      // Parked motorcycle covered by dark wet tarpaulin on far right
      g.fillStyle = '#19261d';
      g.beginPath();
      g.moveTo(164, 188); g.lineTo(174, 142); g.lineTo(212, 138); g.lineTo(234, 160); g.lineTo(234, 192);
      g.closePath();
      g.fill();
      g.strokeStyle = '#354b3a';
      g.lineWidth = 1.5;
      g.stroke();

      // Tall dark bamboo / bush silhouette in rear gap leading to our window
      g.fillStyle = '#0c160f';
      g.beginPath();
      g.arc(136, 128, 38, 0, Math.PI * 2);
      g.fill();

      return c;
    })();

    // JENDELA POS RONDA BACKDROP (Timber Frame, Rainy Exterior Yard, Distant Lamp)
    windowBackdrop = (function () {
      var c = createOffscreen(W, H);
      var g = c.getContext('2d');
      // Rainy dark yard seen through window pane
      var ext = g.createLinearGradient(0, 32, 0, 206);
      ext.addColorStop(0, '#0f161b');
      ext.addColorStop(0.65, '#192228');
      ext.addColorStop(1, '#0b1012');
      g.fillStyle = ext;
      g.fillRect(0, 0, W, H);

      // Distant trees & fence silhouette outside booth
      g.fillStyle = '#090e10';
      g.beginPath();
      g.arc(48, 114, 34, 0, Math.PI * 2);
      g.arc(196, 110, 42, 0, Math.PI * 2);
      g.fill();
      g.fillRect(0, 144, W, 62);

      // Distant glowing kampung streetlamp bokeh outside
      var lamp = g.createRadialGradient(180, 86, 1, 180, 86, 26);
      lamp.addColorStop(0, 'rgba(220, 200, 155, 0.72)');
      lamp.addColorStop(1, 'rgba(220, 200, 155, 0)');
      g.fillStyle = lamp;
      g.fillRect(150, 56, 60, 60);

      // Heavy Pos Ronda interior timber wall & window frame (framed cleanly above compact deck)
      g.save();
      g.beginPath();
      g.rect(0, 0, W, 40);
      g.rect(0, 198, W, H - 198);
      g.rect(0, 40, 18, 158);
      g.rect(W - 18, 40, 18, 158);
      g.clip();
      g.drawImage(wood, 0, 0);
      g.fillStyle = 'rgba(8, 7, 6, 0.45)';
      g.fillRect(0, 0, W, H);
      g.restore();

      // Center vertical window mullion
      g.fillStyle = '#1b1612';
      g.fillRect(W * 0.5 - 3, 40, 6, 158);
      g.strokeStyle = '#332a22';
      g.lineWidth = 2;
      g.strokeRect(18, 40, W - 36, 158);

      return c;
    })();
    backdrops.slice(0,6).forEach(weatherFeed);
  }

  // The same house seen through six fixed lenses. Bake fine detail once, before rain and signal loss.
  function weatherFeed(canvas, cam) {
    var g=canvas.getContext('2d');
    var seed=1847+cam*71;
    function rnd(){seed=seed*16807%2147483647;return seed/2147483647;}
    function line(x,y,z,v,c,w){
      g.strokeStyle=c;g.lineWidth=w||1;g.beginPath();g.moveTo(x,y);g.lineTo(z,v);g.stroke();
    }
    function bloom(x,y,r,power) {
      var glow=g.createRadialGradient(x,y,0,x,y,r);
      glow.addColorStop(0,'rgba(193,216,183,'+power+')');
      glow.addColorStop(.4,'rgba(128,166,135,'+power*.54+')');
      glow.addColorStop(1,'rgba(86,118,96,0)');
      g.fillStyle=glow;g.fillRect(x-r,y-r,2*r,2*r);
    }
    // Branching canopy with broken leaf masses and ragged margins.
    function branch(x,y,d,a,n) {
      var u=x+Math.cos(a)*d,v=y+Math.sin(a)*d;
      line(x,y,u,v,'#090e0a',n*.7+.4);
      if(n>0){
        branch(u,v,d*(.6+rnd()*.32),a-.15-rnd()*.55,n-1);
        branch(u,v,d*(.6+rnd()*.3),a+.1+rnd()*.55,n-1);
      }else{
        for(var i=0;i<16;i++){
          var angle=rnd()*6.28,dist=rnd()*14;
          g.fillStyle=i%3?'#09130def':'#314638bf';
          g.beginPath();g.ellipse(u+Math.cos(angle)*dist,v+Math.sin(angle)*dist,1+rnd()*3,.5+rnd(),angle,0,6.283);g.fill();
        }
      }
    }
    g.save();
    if(cam===0) {
      g.fillStyle='#141d15';g.fillRect(67,91,106,85);
      // Lane beyond the locked gate, an upstairs light, and a second, distant gate.
      bloom(119,123,61,.48);
      g.fillStyle='#17251e';g.beginPath();g.moveTo(67,95);g.lineTo(112,119);g.lineTo(112,146);g.lineTo(67,176);g.fill();
      g.fillStyle='#14231b';g.beginPath();g.moveTo(173,88);g.lineTo(128,119);g.lineTo(128,146);g.lineTo(173,176);g.fill();
      for(var i=0;i<6;i++){
        var dx=i*7;
        line(112-dx,119-dx*.55,112-dx,146+dx*.64,'#0a120e',2);
        line(128+dx,119-dx*.66,128+dx,146+dx*.64,'#0b110d',2);
        line(113+i*3,126,113+i*3,146,'#334036');
      }
      g.fillStyle='#829882';g.fillRect(146,108,11,16);
      line(152,108,152,124,'#101510',2);
      branch(0,144,50,-1.3,5);branch(241,85,42,-2.7,5);
      bloom(177,52,51,.57);
      // A warped hand-painted arch and an abandoned bicycle leaning into the verge.
      g.save();g.translate(118,78);g.rotate(-.028);
      g.fillStyle='#132216';g.fillRect(-63,-7,126,16);
      g.strokeStyle='#637862';g.strokeRect(-61,-5,122,12);
      g.fillStyle='#9aac8e';g.font='bold 8px monospace';g.textAlign='center';g.fillText('GANG MELATI  •  RT 04',0,4);
      g.restore();
      for(var axle=0;axle<2;axle++) {
        var hub=13+axle*33;
        g.beginPath();g.arc(hub,178,13,0,Math.PI*2);g.lineWidth=2.5;g.strokeStyle='#080d09';g.stroke();
        for(var spoke=0;spoke<12;spoke++)line(hub,178,hub+12*Math.cos(spoke*.524),178+12*Math.sin(spoke*.524),'#364537',.5);
      }
      line(13,178,21,162,'#0a0f0b',2);line(21,162,31,178,'#0a0f0b',2);line(31,178,13,178,'#0a0f0b',2);
      line(31,178,39,161,'#0a0f0b',2);line(37,153,46,178,'#0a0f0b',2);line(37,153,45,150,'#0a0f0b',2);
      line(17,159,24,159,'#0a0f0b',3);line(21,162,39,161,'#0a0f0b',2);
      for(var x=45;x<196;x+=131){
        line(x,86,x,176,'#94aa8d',1.6);line(x+17,86,x+17,176,'#0d1811',4);
        for(var drip=0;drip<31;drip++){
          var xx=x+rnd()*19;line(xx,86,xx,92+rnd()*59,'rgba(15,23,15,.30)',rnd()*1.7);
        }
        g.fillStyle='#0d1b13';g.fillRect(x+2,104,14,9);
        g.fillStyle='#a6b9a1';g.font='bold 7px monospace';g.fillText(x===45?'RT':'04',x+5,111);
      }
    } else if(cam===1||cam===2){
      bloom(160,107,84,.36);
      branch(-8,164,76,-1.35,6);branch(249,157,61,-1.83,6);
      for(var l=0;l<44;l++){
        var left=rnd()*230, h=56+rnd()*78;
        if(cam===2&&left>64&&left<163)continue;
        g.strokeStyle='#0a130d';g.lineWidth=.4+rnd()*1.4;
        g.beginPath();g.moveTo(left,20);g.quadraticCurveTo(left-8,70,left+3,h);g.stroke();
      }
      if(cam===2){
        for(var row=0;row<5;row++){
          var yy=158+row*9;
          g.beginPath();g.moveTo(79,yy-7);g.quadraticCurveTo(120,yy+6,161,yy-7);g.strokeStyle='#18231a';g.stroke();
          for(var brick=0;brick<5;brick++){
            var bx=83+brick*16+(row%2)*7;
            var by=yy-Math.pow((bx-120)/41,2)*6;
            line(bx,by,bx,by+8,'#1e2f23');
          }
        }
      }
    } else if(cam===3){
      bloom(120,102,52,.44);
      for(var s=-1;s<=1;s+=2) {
        for(var c=0;c<7;c++) {
          var size=36+c*c*2.4;
          line(120+s*size,131-size,120+s*size,159+size,'#111915',1+c*.5);
        }
        line(120+s*32,112,120+s*120,72,'#78917c');
        line(120+s*32,174,120+s*120,232,'#1a2b20',5);
      }
      g.fillStyle='#a1b59b';g.fillRect(105,195,30,2);
      g.fillStyle='#090f0b';g.fillRect(112,191,6,7);g.fillRect(125,192,5,6);
    }else if(cam===4){
      // Venetian slats. A single gap faces the rocker.
      bloom(138,106,66,.52);
      for(var v=0;v<12;v++){
        if(v===7||v===8)continue;
        line(103,75+v*6,183,77+v*6,'#14251a',4);
      }
      for(var lattice=0;lattice<5;lattice++)line(104+lattice*19,76,104+lattice*19,146,'#0b130d',2);
      for(var tile=0;tile<13;tile++)line(120+(tile-6)*17,178,120+(tile-6)*26,242,'#172419',1);
      branch(240,220,40,-1.74,4);
    }else{
      bloom(146,121,80,.45);
      g.fillStyle='#15251b';g.fillRect(126,104,59,52);
      g.fillStyle='#233827';g.fillRect(135,114,20,35);
      for(var slat=0;slat<5;slat++)line(137+slat*4,115,137+slat*4,148,'#080f09');
      branch(237,203,70,-1.82,6);
      for(var strip=0;strip<7;strip++)line(strip*10,58,strip*10,197,'#101814',.8);
    }
    // Ceramic glare and the grain of the wet ground.
    for(var j=0;j<1400;j++){
      var px=rnd()*W,py=178+rnd()*59;
      var shine=Math.exp(-Math.pow((px-(cam===0?175:124))/23,2));
      g.fillStyle=j%3?'rgba(179,207,177,'+(.07+shine*.42)*rnd()+')':'rgba(3,8,5,.44)';
      g.fillRect(px,py,.6+rnd()*(2+shine*13),.45+rnd());
    }
    for(var clump=0;clump<95;clump++){
      var base=rnd()*W;
      if(base>54&&base<185)continue;
      var ground=174+rnd()*56;
      for(var blade=0;blade<7;blade++){
        line(base,ground,base+rnd()*12-6,ground-3-rnd()*17,blade%3?'#0a150dec':'#41563abb',.4+rnd());
      }
    }
    g.restore();
  }

  // --- GAME STATE ---
  var state = null;
  var rafId = null;
  var lastTs = 0;
  var lastDt = 0.016;
  var flashTimerId = null;
  var baseTitle = 'SHIFT MALAM: CCTV POS RONDA';
  var selectedExtreme = false;
  var externalPaused = false;

  // Hold-to-lock pointer state (supports both hold & tap!)
  var curtainPointerId = null;
  var curtainHoldStart = 0;

  function resetPointerHold() {
    if (curtainPointerId !== null && dom.btnCurtain) {
      try { dom.btnCurtain.releasePointerCapture(curtainPointerId); } catch (err) {}
    }
    curtainPointerId = null;
    curtainHoldStart = 0;
  }

  function clearRunTimers() {
    if (flashTimerId) {
      clearTimeout(flashTimerId);
      flashTimerId = null;
    }
    if (dom.flashOverlay) {
      dom.flashOverlay.classList.remove('flash-white', 'flash-red');
    }
    if (dom.phoneShell) {
      dom.phoneShell.classList.remove('shake-light', 'shake-heavy');
    }
    if (dom.edgeLeft) dom.edgeLeft.classList.remove('active');
    if (dom.edgeRight) dom.edgeRight.classList.remove('active');
    if (dom.edgeTop) dom.edgeTop.classList.remove('active');
    resetPointerHold();
    document.title = baseTitle;
  }

  function createInitialState(isExtreme) {
    var ext = !!isExtreme;
    return {
      running: false,
      paused: false,
      ended: false,
      extreme: ext,
      elapsed: 0,
      animTime: 0,
      power: 100,
      sanity: 100,
      tension: 0,
      blackout: false,
      hadBlackout: false,

      viewMode: 'cctv', // 'cctv' | 'window'
      monitorOn: true,
      currentCam: 0,
      patrolSwitches: 0,
      curtainClosed: false,
      curtainProgress: 0,

      // 0.35s dread-beat + 3-frame lunging jumpscare choreography
      scare: {
        active: false,
        phase: 'idle', // 'dread' | 'lunge'
        timer: 0,
        snapDrawn: false,
        archetype: 'pocong',
        causeKey: '',
        causeLabel: ''
      },

      // Transient optical & tactile timers
      switchStaticTimer: 0,
      floodFlashTimer: 0,
      floodCooldown: 0,
      kentonganFlashTimer: 0,
      kentonganCooldown: 0,
      resettingTimer: 0,
      darkBlind: 0,
      knockShakeTimer: 0,
      heartbeatTimer: 0,
      creakTimer: 0,
      htNextIndex: 0,
      dogHowlCooldown: ext ? 30 : 50,
      falseCueCooldown: ext ? 18 : 26,
      peripheralFakeTimer: 0,
      peripheralFakeSide: 1,
      peripheralCooldown: 16,

      // Weather & window condensation
      lightningCooldown: 10 + Math.random() * 10,
      lightningTimer: 0,
      lightningAlpha: 0,
      thunderDelay: 0,
      windowHandprintAlpha: 0,
      windowHandprintSide: -1,
      windowDrops: (function () {
        var arr = [];
        for (var d = 0; d < 20; d++) {
          arr.push({
            x: 24 + Math.random() * (W - 48),
            y: 42 + Math.random() * 150,
            speed: 12 + Math.random() * 24,
            len: 3 + Math.random() * 7
          });
        }
        return arr;
      })(),

      // Threat 1: Sosok Putih (Pocong / Kuntilanak) -> Vulnerable to LAMPU SOROT
      stalker: {
        active: false,
        kind: 'pocong', // 'pocong' | 'kuntilanak'
        stage: 0,       // 1=CAM02, 2=CAM01/04, 3=CAM06
        cam: -1,
        stepTimer: 0,
        vocalPlayed: false,
        cooldown: ext ? 10 : 15
      },

      // Threat 2: Sosok Gelap (Genderuwo / Shadow) -> Vulnerable to KENTONGAN! (Hates light!)
      prowler: {
        active: false,
        kind: 'genderuwo', // 'genderuwo' | 'shadow'
        cam: -1,
        patience: 0,
        vocalPlayed: false,
        cooldown: ext ? 22 : 30
      },

      // Threat 3: Anomali Sinyal (Gerbang / Sumur / Lorong / Kursi) -> RESET RF, don't stare!
      anomaly: {
        active: false,
        cam: -1,
        kind: 'chair', // 'gate_open' | 'well_bucket' | 'well' | 'face' | 'chair'
        age: 0,
        stareTimer: 0,
        vocalPlayed: false,
        cooldown: ext ? 8 : 11
      },

      // Threat 4: Gamelan Pelog / Kentongan Jauh -> PADAMKAN CRT
      gamelan: {
        phase: 'idle', // 'idle' | 'warning' | 'active'
        kind: 'pelog', // 'pelog' | 'kentongan'
        timer: 0,
        audioRepeat: 0,
        cooldown: ext ? 32 : 44
      },

      // Threat 5: Ketukan Kaca Pos (Binaural Left/Right) -> JENDELA POS + TAHAN GORDEN
      windowThreat: {
        active: false,
        side: -1,
        unprotectedTime: 0,
        waitClosedTime: 0,
        requiredWait: 4.4,
        knockInterval: 0,
        urgent: false,
        cooldown: ext ? 38 : 56
      },

      pursuit:{seen:[0,0,0,0,0,0],fixed:0,tracked:0,glances:0,tail:0,trace:null},
      watch:{wait:15, event:null, resolved:0, failed:0, previous:-1, moved:0, serial:0},
      vhs: { clip:null, clean:0, source:-1, used:0, count:0, playUntil:0, recording:null },
      patrol: { hour: -1, seen: 0, dwell: 0, cam: -1, completed: 0 },
      stats: {
        repelled: 0,
        kentonganRepelled: 0,
        anomaliesCleared: 0,
        gamelanSurvived: 0,
        knocksSurvived: 0
      },

      wasHidden: false
    };
  }

  // --- HELPERS ---
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function formatShiftTime(elapsedSec) {
    var ratio = Math.max(0, Math.min(1, elapsedSec / TOTAL_SHIFT_SECONDS));
    var totalMins = Math.floor(ratio * TOTAL_SHIFT_MINUTES);
    return pad2(Math.floor(totalMins / 60)) + ':' + pad2(totalMins % 60);
  }

  function getCurrentHourIndex(elapsedSec) {
    var ratio = Math.max(0, Math.min(0.999, elapsedSec / TOTAL_SHIFT_SECONDS));
    return Math.floor(ratio * 5);
  }

  function setTicker(msg, level, tagOverride) {
    dom.tickerMsg.textContent = msg;
    if (dom.tickerTag) dom.tickerTag.textContent = tagOverride || 'POS-04';
    dom.tickerBar.classList.remove('alert', 'warn', 'radio', 'radio-eerie');
    if (level) dom.tickerBar.classList.add(level);
  }

  function triggerFlash(type) {
    if (flashTimerId) {
      clearTimeout(flashTimerId);
      flashTimerId = null;
    }
    dom.flashOverlay.classList.remove('flash-white', 'flash-red');
    void dom.flashOverlay.offsetWidth;
    dom.flashOverlay.classList.add(type === 'red' ? 'flash-red' : 'flash-white');
    flashTimerId = setTimeout(function () {
      flashTimerId = null;
      if (dom.flashOverlay) {
        dom.flashOverlay.classList.remove('flash-white', 'flash-red');
      }
    }, 150);
  }

  function refreshMetaStartScreen() {
    var now = new Date();
    var timeStr = pad2(now.getHours()) + ':' + pad2(now.getMinutes());
    dom.metaClockNote.textContent = 'POS 04 • ' + timeStr + ' WIB';

    var save = loadSave();
    var hasAny = save.deaths > 0 || save.wins > 0 || save.deathsExtreme > 0 || save.winsExtreme > 0;
    if (hasAny) {
      dom.metaRecordNote.hidden = false;
      if (selectedExtreme) {
        if (save.winsExtreme > 0) {
          dom.metaRecordNote.textContent = 'jumat kliwon: ' + save.winsExtreme + 'x selamat, ' + save.deathsExtreme + 'x gugur.';
        } else {
          var bHE = Math.floor(save.bestMinutesExtreme / 60);
          var bME = save.bestMinutesExtreme % 60;
          dom.metaRecordNote.textContent = 'jumat kliwon: rekor ' + pad2(bHE) + ':' + pad2(bME) + '. belum ada penjaga yang pulang.';
        }
      } else if (save.wins > 0) {
        dom.metaRecordNote.textContent = 'catatan pos: ' + save.wins + 'x sampai subuh • ' + save.endings.length + '/4 arsip terbuka.';
      } else {
        var bH = Math.floor(save.bestMinutes / 60);
        var bM = save.bestMinutes % 60;
        dom.metaRecordNote.textContent = 'penjaga sebelumnya gugur ' + save.deaths + 'x (bertahan sampai ' + pad2(bH) + ':' + pad2(bM) + ').';
      }
    } else {
      dom.metaRecordNote.hidden = true;
    }

    dom.btnModeToggle.classList.toggle('extreme', selectedExtreme);
    dom.btnModeToggle.setAttribute('aria-pressed', selectedExtreme ? 'true' : 'false');
    dom.modeToggleLbl.textContent = selectedExtreme ? 'JUMAT KLIWON' : 'SHIFT BIASA';
    dom.btnStart.classList.toggle('extreme', selectedExtreme);
    dom.btnStart.textContent = selectedExtreme ? 'MULAI KLIWON' : 'MULAI PIKET';
  }

  // --- PLAYER ACTIONS ---
  function checkEntityVocalSpot() {
    if (!state || !proAudio || state.viewMode !== 'cctv' || !state.monitorOn || state.resettingTimer > 0) return;

    if (state.stalker.active && state.stalker.cam === state.currentCam && !state.stalker.vocalPlayed) {
      state.stalker.vocalPlayed = true;
      var stVocal = state.stalker.kind === 'kuntilanak' ? 'kuntilanak_laugh' : 'distant_sob';
      proAudio.playVocalHorror(stVocal, 0.25, 0, -0.5, 0.78);
    }
    if (state.prowler.active && state.prowler.cam === state.currentCam && !state.prowler.vocalPlayed) {
      state.prowler.vocalPlayed = true;
      proAudio.playVocalHorror('guttural_groan', -0.25, 0, -0.4, 0.8);
    }
    if (state.anomaly.active && state.anomaly.cam === state.currentCam && !state.anomaly.vocalPlayed) {
      state.anomaly.vocalPlayed = true;
      proAudio.playVocalHorror(state.anomaly.cam === 4 ? 'kuntilanak_laugh' : 'distant_sob', 0, 0, -0.5, 0.72);
    }
  }

  // Three pre-switch fields retained by the recorder. They belong to this shift alone.
  // Only eleven 17px tracking bands are ever played. Retain them at native resolution.
  const tapeRows=11, tapeStrip=17, tapeHeight=tapeRows*tapeStrip;
  function retainFeed(cam) {
    if (!state.running || state.switchStaticTimer > 0 || state.resettingTimer > 0) return;
    if (!state.tape) state.tape = { bank: [], head: 0, cam: -1, stamp: -1 };
    var tape = state.tape;
    if (tape.cam !== cam) {
      tape.cam = cam;
      tape.head = 0;
      tape.stamp = -1;
    }
    if (state.elapsed - tape.stamp < .14) return;
    tape.stamp = state.elapsed;
    var slot = tape.head++ % 3;
    var field = tape.bank[slot] || (tape.bank[slot] = createOffscreen(W,tapeHeight));
    var live=global.PosRonda?.surface;
    field.getContext('2d').drawImage(live||dom.ctx.canvas,0,live?0:-42,W,live?tapeHeight:H);
  }

  function replayFault(ctx) {
    var fault = state.tapeFault;
    if (!fault) return;
    var age = state.elapsed - fault.start;
    if (age > .96) { state.tapeFault = null; return; }
    if (age < .26 || state.gamelan.phase !== 'idle' || state.windowThreat.active || state.resettingTimer > 0) return;
    var field = fault.frames[Math.floor((age-.26)*7) % fault.frames.length];
    // Only the outer part of the picture is lost. The live center stays actionable.
    ctx.save();
    ctx.globalAlpha = Math.min(.92,(.96-age)*5);
    ctx.translate(8,115);
    ctx.fillStyle = '#020704';ctx.fillRect(-2,-11,74,68);
    ctx.font='bold 7px monospace';ctx.fillStyle='#dbbc82';
    ctx.fillText('ULANG  '+CAMERAS[fault.cam].id,1,-3);
    for (var line=0;line<tapeRows;line++) {
      var slip = line===Math.floor(age*30)%tapeRows ? 3 : 0;
      ctx.drawImage(field,0,line*tapeStrip,W,tapeStrip,slip,line*5,70,5);
    }
    ctx.restore();
  }

  function canalPost(){
    const c=state.chapter;c.opened=true;
    const route=state.plus?[2,0,1,2]:[0,2,1,0], names=['Warung','Gardu','Jembatan'];
    let page='radio',step=0,cam=0,signal=false,known=false,tagged=false,decoy=false;
    const s={tag:'JALUR CADANGAN  /  POS KALI',tint:'#a6cf9a',cracks:0,
      text:c.haunted?'“Dimas dari kos, Pak. Saya lihat Pak Agus tercebur.” Di kamera jembatan, Pak Agus masih berdiri tegak.':'“Pos empat, masuk. Saya Agus. Ada yang membuntuti saya dari kali. Bisa pandu lewat lampu jalan?”',
      view(){
        let actions;
        if(c.done)actions=[['resume','Kembali ke monitor utama']];
        else if(page==='radio')actions=[['log','Buka buku ronda'],['call','Minta tanda pengenal'],['cam','Sambung kamera kali']];
        else if(page==='cam')actions=[['0','Warung'],['1','Gardu'],['2','Jembatan'],['lure','Alihkan sosok'],['light','Nyalakan lampu'],['back','Ke radio']];
        else actions=[['save','Buka palang • −14% aki'],['leave','Segel pos']];
        return {place:page==='cam'?names[cam]+' • lintasan '+(step+1)+'/4':page==='radio'?'Frekuensi ronda':'Palang pos',
          hint:page==='gate'?'Palang hanya bisa dipakai sekali.':known?'Rute • '+route.map(i=>names[i]).join(' › ')+(tagged?'  /  Agus memakai ban putih.':''):'Periksa buku ronda dan konfirmasi identitas pelapor.',actions};
      },
      act(id){
        if(id==='log'){known=true;s.text='Halaman terakhir bertanggal besok. Di bawah peta ada pesan agar umpan dinyalakan jauh dari petugas.';}
        if(id==='call'){tagged=true;s.text='“Ban putih di lengan kiri saya, Mas. Kalau ada dua orang di layar, alihkan yang satunya dengan lampu lokasi lain.”';}
        if(id==='cam'||id==='back'){page=id==='cam'?'cam':'radio';s.text='Buka tiap lokasi untuk mencari Pak Agus. Ikuti urutan dari buku piket.';}
        if(['0','1','2'].includes(id)){
          cam=Number(id);
          s.text=cam!==route[step]?'Lampunya mati. Ada bekas sepatu mengarah ke sungai.':signal&&!decoy?'Sosok kedua ikut masuk. Pancing dia dari lokasi lain.':'Ada sosok berban putih melambai di sini.';
        }
        if(id==='lure'){
          decoy=cam!==route[step];
          s.text=decoy?'Bayangan itu menyeberang mengejar lampu. Cepat kembali ke Pak Agus.':'“Jangan arahkan ke saya! Alihkan ke tempat kosong.”';
        }
        if(id==='light'){
          if(!known||!tagged){s.text='Belum aman. Cek buku dan panggil Pak Agus lewat radio dulu.';return;}
          if(cam!==route[step]||(signal&&!decoy)){
            s.cracks++;signal=true;decoy=false;
            s.text='Bohlam pecah. “Dia di belakang saya! Alihkan ke tempat lain dulu!”';Audio.playStaticBurst(.33,.18);return;
          }
          step++;decoy=false;signal=step===2||(step===1&&(c.memory>=3||c.haunted));
          if(step===4){page='gate';s.text='Pak Agus sudah di palang. Kalau kubuka, engselnya lepas dan aki ikut terkuras. Ada sesuatu berlari di belakangnya.';}
          else s.text=signal?'“Di belakang saya ada satu lagi. Tolong alihkan dulu.”':'“Sudah lewat. Saya lanjut ke '+names[route[step]]+'.”';
        }
        if(id==='save'||id==='leave'){
          c.finish(id==='save');c.damaged=c.saved;
          if(c.saved){state.power=Math.max(1,state.power-14);s.cracks=4;Audio.playPowerToggle(true);}
          else state.power=Math.min(100,state.power+7);
          s.text=c.saved?'Palang patah. Pak Agus terengah di lantai pos. Radionya mati sejak dua jam lalu.':'Aku memutus sambungan. Di buku ronda namaku ditulis dua kali, menimpa nama Pak Agus.';
        }
      },
      paint({g,rect,line,glow,label,face},t){
        glow(110,65,145,'#40874788');
        for(let i=0;i<4;i++){
          let x=20+i*90;line('#1b3e28',7,x,140,x,26,x+28,26);glow(x+28,26,50,'#a6bc7966');
        }
        for(let z=0;z<16;z++)line('#395941',1,0,126+3*z,319,126+3*z);
        if(cam===0){
          rect(209,54,102,71,'#191c14');
          for(let n=0;n<11;n++)rect(200+n*10,40,10,35,n%2?'#567348':'#384b33');
          label('WARUNG',256,91,'#a6c493',10);
        }else if(cam===1){
          rect(21,45,63,77,'#283325');rect(28,49,49,48,'#121c10');
          for(let n=0;n<7;n++)line('#606847',1,29+n*7,48,29+n*7,94);
          label('PLN',52,113,'#b6cbb1',10);
        }else{
          for(let n=0;n<14;n++)line('#434d3b',3,n*25,74,n*25,127);
          line('#607556',5,0,74,320,74);
        }
        if(cam===route[step]||page==='gate'){
          let y=Math.sin(t*4)*3;
          rect(116,63+y,32,61,'#111815');rect(119,116,10,39,'#101910');rect(136,116,10,39,'#101910');
          rect(121,42+y,20,21,'#3b4d3a');
          line('#141b16',10,145,76+y,161,71,170,46+Math.sin(t*5)*14);
          line('#f3ffe0',7,151,74+y,158,72);
          if(signal&&!decoy)face(184,66,81,.9,'kuntilanak');
        }else if(decoy)face(192,70,110,.9,'shadow');
        if(page==='gate'&&!c.damaged)for(let i=0;i<16;i++)rect(i*20,96,20,14,i%2?'#a19379':'#61362f');
        label('REC  /  '+names[cam],69,16,'#b2e6ad');
        if(page==='radio')for(let i=0;i<76;i++)rect(9+i*4,96,2,Math.sin(i*t)*Math.cos(i*.2)*34,'#adecb7');
      }
    };window.Saksi.start(s);
  }

  function spoolKeys(on){
    const labels=on?[['−5 MNT','LALU'],['+5 MNT','NANTI'],['POTONG','CAM']]:
      [['SOROT','10%'],['KENTONGAN',''],['RESET','']];
    [dom.btnFlood,dom.btnKentongan,dom.btnReset].forEach((b,i)=>{
      b.querySelector('.act-title').textContent=labels[i][0];
      b.querySelector('.act-sub').textContent=labels[i][1];
      b.classList.remove('tape-read','tape-ready');
    });
  }
  function stopSpool(saved){
    const s=state.spool;
    s.active=false;s.done=true;s.saved=saved;
    spoolKeys(false);state.switchStaticTimer=.35;
    if(saved){
      window.Malam?.reply?.(3,-.32);
      state.sanity=Math.min(100,state.sanity+8);
      if(s.mark===s.target){
        s.predicted=true;
        state.power=Math.min(100,state.power+5);
        setTicker('Tanda tepat. Aki +5. “Mas, kok saya di TV udah pakai baju ganti?”','');
      }else setTicker('Pita terpotong. Pak Agus masih bernapas di rekaman yang baru.','');
    }else{
      state.sanity=Math.max(0,state.sanity-21);state.power=Math.max(1,state.power-9);
      triggerFlash('red');setTicker('Rekaman terus berputar. Ada yang sudah sampai di pintu pos.','alert');
      if(!state.sanity)beginScare('anomaly_ignore','Pita Terakhir','shadow');
    }
    syncUI();
  }
  function windSpool(era){
    const s=state?.spool;
    if(!s?.active)return false;
    if(state.paused)return true;
    if(era===0){
      if(s.seen===3)stopSpool(state.currentCam===s.target);
      else setTicker('Putar rekaman −5 dan +5 menit sebelum memotong.','warn');
    }else{
      s.era=era;s.seen|=era<0?1:2;Audio.playStaticBurst(.24,.12);
      dom.btnFlood.classList.toggle('tape-read',!!(s.seen&1));
      dom.btnKentongan.classList.toggle('tape-read',!!(s.seen&2));
      dom.btnReset.classList.toggle('tape-ready',s.seen===3);
      dom.btnFlood.querySelector('.act-sub').textContent=(s.seen&1)?'OK':'LALU';
      dom.btnKentongan.querySelector('.act-sub').textContent=(s.seen&2)?'OK':'NANTI';
      setTicker(s.seen===3?'Pilih CAM di kedua rekaman, lalu POTONG.':'Tandai CAM dulu. Tebakan tepat +5 daya.','warn');
    }
    return true;
  }
  function spoolTick(dt){
    const s=state.spool;
    if(!s||s.done)return false;
    if(!s.active){
      if(state.elapsed<125||state.elapsed>190||!state.monitorOn||state.power<18||state.viewMode!=='cctv'||
         state.gamelan.phase!=='idle'||state.windowThreat.active||state.blackout||state.resettingTimer>0)return false;
      s.active=true;s.target=Math.floor(Math.random()*6);
      const ring=n=>(s.target+n)%6;
      s.past=state.plus?[ring(2),s.target,ring(4)]:[s.target,ring(3)];
      s.future=state.plus?[ring(1),ring(5),s.target]:[ring(1),s.target];
      if(Math.random()<.5)s.past.reverse();if(Math.random()<.5)s.future.reverse();
      spoolKeys(true);setTicker('Putar −5 dan +5 menit. Cari CAM yang sama.','alert');
    }
    s.age+=dt;
    if(s.age>27)stopSpool(false);
    else syncUI();
    return true;
  }
  function drawSpool(t){
    const g=sceneCtx,s=state.spool;
    g.save();g.drawImage(backdrops[state.currentCam],0,0);
    g.fillStyle='#070806a6';g.fillRect(0,0,W,H);
    const clips=s.era<0?s.past:s.future;
    // Twin hubs reverse with the transport. Opposing tape packs show elapsed time.
    g.save();g.translate(120,22);
    g.fillStyle='#141b17';g.fillRect(-56,-14,112,28);
    g.lineWidth=1;g.strokeStyle='#678175';g.strokeRect(-56,-14,112,28);
    for(const side of [-1,1]){
      g.save();g.translate(37*side,0);
      g.fillStyle='#516055';g.beginPath();g.arc(0,0,12,0,Math.PI*2);g.fill();
      const reel=side*s.era;
      g.fillStyle='#141610';g.beginPath();g.arc(0,0,8+reel*(Math.min(s.age,27)/27-.5)*6,0,Math.PI*2);g.fill();
      g.rotate(t*s.era*3);
      g.strokeStyle='#e1dcc0';g.lineWidth=2;g.beginPath();g.arc(0,0,4,0,Math.PI*2);g.stroke();
      g.fillStyle='#e1dcc0';for(let spoke=0;spoke<6;spoke++){g.fillRect(-.6,2,1.2,2);g.rotate(Math.PI/3)}
      g.restore();
    }
    g.fillStyle='#c5c6a1';g.fillRect(-20,-8,40,16);g.fillStyle='#233128';g.textAlign='center';g.font='bold 10px monospace';
    g.fillText(s.era<0?'REW':s.era?'FWD':'STOP',0,3);g.restore();
    const head=Art.bakePortrait(s.rare?'kuntilanak':'old_woman',Math.floor(t*5)%2);
    if(s.era){
      clips.forEach((cam,i)=>{
        let y=48+i*65;
        g.drawImage(backdrops[cam],8,y,224,61);
        if(cam===state.currentCam){
          g.lineWidth=2;g.strokeStyle='#b5f1bc';g.strokeRect(7,y-1,226,63);
        }
        g.fillStyle='#070806ce';g.fillRect(8,y,69,61);g.fillStyle='#fafbdd';g.font='bold 17px monospace';g.fillText('CAM 0'+(cam+1),12,y+35);
        g.save();g.translate(153+Math.sin(t*1.8+i)*30,y+29);g.rotate(.2*Math.sin(t*3+i)+i*.15);
        if(i%2)g.scale(-1,1);
        let h=s.era<0?37:55;
        const portrait=i===1?head:Art.bakePortrait(i?'shadow':'kuntilanak',Math.floor(t*4)%2);
        g.fillStyle='#101512';g.beginPath();g.ellipse(0,20,h*.42,18,0,0,Math.PI*2);g.fill();
        g.drawImage(portrait,-h*.42,-h*.58,h*.84,h);g.restore();
        if(s.era>0){
          for(let j=0;j<4;j++){g.beginPath();g.moveTo(229,y+50);g.lineTo(210,y+19+j*8);g.lineTo(183+Math.sin(t*6+j)*7,y+17+j*9);g.lineWidth=3;g.strokeStyle='#9a9480';g.stroke();}
        }
      });
    }else{
      g.drawImage(head,50,42,140,172);
      g.fillStyle='#131a17';g.fillRect(0,145,W,34);g.fillStyle='#eeeccc';g.font='bold 15px monospace';g.fillText('BESOK  /  POS KOSONG',24,166);
    }
    g.fillStyle=s.age>20?'#ffc48a':'#ecffcc';g.fillRect(12,39,216*(1-s.age/27),3);
    g.fillRect(0,(t*43)%260,W,1);g.restore();
    Art.renderNightPass(sceneCtx,dom.ctx,outImg,{mode:'nvg',beamCx:120,beamCy:140,beamRadius:186,beamPower:1.33,ambient:.36,scanlines:true,time:t});
  }

  function chairOn(){
    var phase=state?.chair?.phase;
    return phase==='live'||phase==='blind';
  }

  function resolveChair(correct){
    var c=state.chair;
    c.phase='done';c.saved=correct;
    if(!state.monitorOn)toggleMonitorPower();
    state.switchStaticTimer=.48;
    state.sanity=Math.max(0,Math.min(100,state.sanity+(correct?8:-26)));
    if(correct){
      state.currentCam=c.cam;
      window.Malam?.reply?.(1,.24);
      setTicker('Kabel CAM-07 lepas. Di kursimu ada dua bekas telapak basah.','');
    }else{
      state.power=Math.max(1,state.power-16);
      triggerFlash('red');
      setTicker('Kursimu bergeser. Sesuatu ikut duduk. Aki terkuras.','alert');
      if(!state.sanity)beginScare('anomaly_ignore','Piket Berdua','shadow');
    }
    syncUI();
  }

  function seventhTick(dt){
    var c=state.chair;
    if(!c)return false;
    if(c.phase==='waiting'&&state.elapsed>43&&state.elapsed<180&&state.viewMode==='cctv'&&
       state.monitorOn&&!state.blackout&&state.power>20&&state.gamelan.phase==='idle'&&
       !state.windowThreat.active&&!state.resettingTimer&&!state.switchStaticTimer){
      c.phase='live';
      c.cam=(state.currentCam+1+Math.floor(Math.random()*5))%6;
      Audio.playStaticBurst(.42,.2);
    }
    if(!chairOn())return false;
    c.time+=dt;
    if(c.time>(state.plus?9:13)){resolveChair(false);return true;}
    var cue=c.phase==='blind'?'Pilih CAM sesuai angka tadi.':state.plus?
      'Ingat angka berkedip. Padamkan CRT, pilih CAM itu.':
      'Ingat nomor kursi. Padamkan CRT, pilih CAM itu.';
    if(dom.tickerMsg.textContent!==cue)setTicker(cue,'alert','07');
    syncUI();return true;
  }

  function selectCamera(idx) {
    if (!state || !state.running || state.paused || state.ended || state.scare.active) return;
    if (idx < 0 || idx >= CAMERAS.length) return;
    if(state.spool?.active){
      const s=state.spool;
      state.currentCam=idx;
      if(s.era&&s.seen!==3){
        const clips=s.era<0?s.past:s.future;
        if(clips.includes(idx)){
          s.mark=idx;
          setTicker('CAM 0'+(idx+1)+' ditandai. Putar '+(s.era<0?'+5':'−5')+' menit untuk cek.','warn');
        }else setTicker('CAM ini kosong. Tandai salah satu yang terekam.','warn');
      }
      syncUI();return;
    }
    if(chairOn()){
      if(state.chair.phase==='blind')resolveChair(idx===state.chair.cam);
      return;
    }

    if (state.viewMode === 'window') {
      state.viewMode = 'cctv';
      if (state.curtainClosed && !state.windowThreat.active) {
        state.curtainClosed = false;
      }
    }

    Audio.haptic(12);
    if (state.currentCam !== idx) {
      if(state.chapter?.remember('cam'+idx)>=3)state.chapter.predicted=idx;
      var tape=state.tape;
      var disturbed = [state.anomaly,state.stalker,state.prowler].some(function (threat) {
        return threat.active && threat.cam === state.currentCam;
      });
      state.tapeFault = null;
      if (state.monitorOn && tape && tape.cam===state.currentCam && tape.head && disturbed) {
        var fault={frames:[],cam:tape.cam,start:state.elapsed};
        for (var i=0;i<Math.min(3,tape.head);i++) {
          var saved=createOffscreen(W,tapeHeight);
          saved.getContext('2d').drawImage(tape.bank[(tape.head+2-i)%3],0,0);
          fault.frames.push(saved);
        }
        state.tapeFault=fault;
      }
      state.currentCam = idx;
      if (state.monitorOn && ++state.patrolSwitches === 3) window.WarungIndieSDK?.achieve?.('cctv-watcher');
      state.switchStaticTimer = 0.18;
      Audio.playCamSwitch();
      checkEntityVocalSpot();
    } else {
      Audio.playCamSwitch();
    }

    if (!state.monitorOn) {
      setTicker('monitor sedang padam. nyalakan untuk melihat ' + CAMERAS[idx].id.toLowerCase() + '.', 'warn');
    }
    syncUI();
  }

  // Keep the white figure in a clean feed for one second to narrow the beam.
  // The cable is compromised after 3.5 seconds and full power is needed again.
  function focusedFlood(){
    return state.stalker.active && state.stalker.cam===state.currentCam &&
      state.monitorOn && state.viewMode==='cctv' && state.switchStaticTimer<=0 &&
      state.resettingTimer<=0 && state.pursuit.fixed>=1 && state.pursuit.fixed<3.5;
  }
  function triggerFloodlight() {
    if(windSpool(-1))return;
    if(chairOn())return;
    if (!state || !state.running || state.paused || state.ended || state.scare.active) return;
    if (state.viewMode !== 'cctv' || !state.monitorOn || state.blackout) {
      setTicker('nyalakan monitor dulu untuk menembak lampu sorot.', 'warn');
      return;
    }
    if (state.floodCooldown > 0) return;
    var cost=focusedFlood()?6:10;
    if (state.power < cost) {
      setTicker('daya aki kurang. padamkan crt sebentar untuk mengisi.', 'warn');
      return;
    }

    state.power = Math.max(0, state.power - cost);
    state.floodCooldown = 2.0;
    state.floodFlashTimer = 0.42;
    state.darkBlind = 0.75;
    Audio.playFloodlight();
    Audio.haptic(38, 'light');
    triggerFlash('white');

    // Repels Sosok Putih (Pocong / Kuntilanak)
    if (state.stalker.active && state.stalker.cam === state.currentCam) {
      var kindName = state.stalker.kind === 'pocong' ? 'sosok berkain kafan' : 'sosok berbaju putih';
      state.stalker.active = false;
      state.stalker.stage = 0;
      state.stalker.cam = -1;
      var hour = getCurrentHourIndex(state.elapsed);
      state.stalker.cooldown = Math.max(10, 21 - hour * 2.2) + Math.random() * 5;
      state.stats.repelled += 1;
      state.sanity = Math.min(100, state.sanity + 3);
      state.switchStaticTimer = 0.32;
      setTicker(kindName + (cost===6?' mundur. sorot sempit menghemat 4% aki.':' mundur tersengat cahaya sorot.'), '');
    } else if (state.prowler.active && state.prowler.cam === state.currentCam) {
      // PUNISHMENT: Sosok Gelap (Genderuwo) hates light — gets closer! Needs KENTONGAN!
      state.prowler.patience = Math.max(1.8, state.prowler.patience - 4.5);
      state.sanity = Math.max(0, state.sanity - 14);
      if (proAudio) proAudio.playVocalHorror('guttural_groan', 0, 0, -0.2, 0.92);
      Audio.haptic([60, 30, 80], 'light');
      triggerFlash('red');
      setTicker(state.gamelan.phase==='idle'?'cahaya malah membuatnya mendekat... pukul kentongan!':
        'dia mendengar kita. matikan monitor. jangan balas dulu!', 'alert');
    } else {
      setTicker('lampu sorot menyala di ' + CAMERAS[state.currentCam].id.toLowerCase() + '. kosong.', '');
    }
    syncUI();
  }

  function triggerKentongan() {
    if(windSpool(1))return;
    if(chairOn())return;
    if (!state || !state.running || state.paused || state.ended || state.scare.active) return;
    if (state.kentonganCooldown > 0) return;

    state.kentonganCooldown = 3.2;
    state.kentonganFlashTimer = 0.35;
    Audio.playPlayerKentongan();
    Audio.haptic([35, 35, 35], 'light');

    // Striking Kentongan during Gamelan Pelog attracts danger!
    if (state.gamelan.phase !== 'idle') {
      state.sanity = Math.max(0, state.sanity - 26);
      Audio.playStaticBurst(0.35, 0.28);
      triggerFlash('red');
      setTicker('bunyi kentonganmu disahut dari kegelapan... jangan berisik saat gamelan!', 'alert');
      if (state.sanity <= 0) {
        beginScare('gamelan', 'Memukul Kentongan Saat Gamelan', 'old_woman');
      }
      syncUI();
      return;
    }

    // Repels Sosok Gelap (Genderuwo / Shadow) anywhere on feed!
    if (state.prowler.active) {
      var pName = state.prowler.kind === 'genderuwo' ? 'sosok tinggi gelap' : 'bayangan hitam';
      var onCam = state.prowler.cam;
      state.prowler.active = false;
      state.prowler.cam = -1;
      var hour = getCurrentHourIndex(state.elapsed);
      state.prowler.cooldown = Math.max(16, 30 - hour * 2.5) + Math.random() * 8;
      state.stats.kentonganRepelled += 1;
      state.sanity = Math.min(100, state.sanity + 4);
      state.switchStaticTimer = 0.22;
      setTicker('gema kentongan mengusir ' + pName + ' dari ' + CAMERAS[onCam].id.toLowerCase() + '.', '');
    } else {
      setTicker('tok... tok... tok... suara bambu menggema di kampung yang sepi.', '');
    }
    syncUI();
  }

  function triggerResetSignal() {
    if(windSpool(0))return;
    if(chairOn())return;
    if (!state || !state.running || state.paused || state.ended || state.scare.active) return;
    if (state.viewMode !== 'cctv' || !state.monitorOn || state.blackout) {
      setTicker('nyalakan monitor untuk reset frekuensi.', 'warn');
      return;
    }
    if (state.resettingTimer > 0) return;
    if (state.power < 6) {
      setTicker('daya aki terlalu rendah untuk reset rf.', 'warn');
      return;
    }

    state.power = Math.max(0, state.power - 6);
    state.resettingTimer = 0.85;
    Audio.playResetSignal();
    Audio.haptic(22);

    if (state.anomaly.active && state.anomaly.cam === state.currentCam) {
      clearAnomaly();
      state.sanity = Math.min(100, state.sanity + 4);
      setTicker('frekuensi ' + CAMERAS[state.currentCam].id.toLowerCase() + ' bersih kembali.', '');
    } else {
      setTicker('menyetel ulang gelombang ' + CAMERAS[state.currentCam].id.toLowerCase() + '...', '');
    }
    syncUI();
  }

  function clearAnomaly(){
    const hour=getCurrentHourIndex(state.elapsed);
    Object.assign(state.anomaly,{active:false,cam:-1,stareTimer:0,age:0,
      cooldown:Math.max(11,22-hour*2.1)+Math.random()*7});
    state.stats.anomaliesCleared++;
  }

  function toggleWindowMode() {
    if(state?.spool?.active)return;
    if(chairOn())return;
    if (!state || !state.running || state.paused || state.ended || state.scare.active) return;
    Audio.haptic(14);
    if (state.viewMode === 'window') {
      state.viewMode = 'cctv';
      if (state.curtainClosed && !state.windowThreat.active) {
        state.curtainClosed = false;
      }
      state.switchStaticTimer = 0.16;
      Audio.playCamSwitch();
    } else {
      state.viewMode = 'window';
      Audio.playCamSwitch();
      if (state.windowThreat.active && !state.curtainClosed) {
        var sideText = state.windowThreat.side < 0 ? 'kiri' : 'kanan';
        setTicker('bayangan menempel di kaca ' + sideText + '. tahan gorden & kunci sekarang!', 'alert');
      }
    }
    syncUI();
  }

  function setCurtainClosed(willClose, fromRelease) {
    if (!state || !state.running || state.paused || state.ended || state.scare.active) return;
    if (state.viewMode !== 'window') return;
    if (state.curtainClosed === willClose) return;

    state.curtainClosed = willClose;
    Audio.playCurtain(willClose);
    Audio.haptic(22);

    if (willClose) {
      if (state.windowThreat.active) {
        setTicker('gorden ditarik dan grendel ditahan. diam sampai langkah menjauh...', 'warn');
      } else {
        setTicker('gorden jendela pos ditutup.', '');
      }
    } else {
      if (state.windowThreat.active) {
        if (proAudio) proAudio.playSpatialKnock(state.windowThreat.side, 0, 0.6, 3, 1.0);
        Audio.playWindowKnock(state.windowThreat.side * 0.9, true);
        Audio.playStaticBurst(0.4, 0.28);
        Audio.haptic([70, 40, 110], 'heavy');
        triggerFlash('red');
        state.sanity = Math.max(0, state.sanity - (fromRelease ? 22 : 30));
        state.windowThreat.waitClosedTime = Math.max(0, state.windowThreat.waitClosedTime - 1.8);
        setTicker('dia masih di balik kaca! jangan dilepas sebelum langkah pergi!', 'alert');
        if (state.sanity <= 0) {
          beginScare('window_early', 'Gorden Dibuka Terlalu Cepat', 'old_woman');
          return;
        }
      } else {
        setTicker('gorden jendela dibuka kembali.', '');
      }
    }
    syncUI();
  }

  function toggleMonitorPower() {
    if(state?.spool?.active)return;
    if (!state || !state.running || state.paused || state.ended || state.scare.active) return;
    if (state.blackout) {
      setTicker('aki pos habis. tunggu pengisian darurat sampai 15%.', 'warn');
      return;
    }

    if(chairOn()){
      if(state.chair.phase==='blind')return;
      state.chair.phase='blind';
    }
    state.monitorOn = !state.monitorOn;
    Audio.playPowerToggle(state.monitorOn);
    Audio.setMonitorPower(state.monitorOn);
    Audio.haptic(28);

    if (!state.monitorOn) {
      if (state.gamelan.phase !== 'idle') {
        setTicker('pos digelapkan. tetap diam sampai suara di luar hilang.', 'warn');
      } else {
        setTicker('crt dipadamkan. aki pos sedang mengisi ulang...', '');
      }
    } else {
      state.switchStaticTimer = 0.3;
      if(state.gamelan.phase==='idle' && state.anomaly.active && !chairOn() &&
          window.Malam?.carry==='sekering' && window.Malam.useCarry()){
        const source=CAMERAS[state.anomaly.cam].id;
        clearAnomaly();
        Audio.playResetSignal();
        setTicker('Sekering kos putus. Gangguan RF di '+source+' ikut mati.','', 'PLN');
      }else if (state.gamelan.phase === 'active') {
        setTicker('suara gamelan masih di dekat pos! padamkan crt lagi!', 'alert');
      } else {
        setTicker('monitor menyala kembali.', '');
      }
    }
    syncUI();
  }

  // --- THREAT UPDATE LOGIC ---
  function startWindowThreat(sideOverride, fromEntity, archetype) {
    var wt = state.windowThreat;
    if (wt.active) {
      // A second arrival joins the knocks, never striking through a shut curtain.
      wt.urgent = true;
      wt.knockInterval = Math.min(.2, wt.knockInterval);
      wt.second=archetype||'shadow';
      wt.requiredWait = Math.max(wt.requiredWait, wt.waitClosedTime + 1.25);
      if(!state.curtainClosed && wt.unprotectedTime<7)
        wt.unprotectedTime = Math.min(7, wt.unprotectedTime+1.2);
      setTicker('Dua pasang tangan di kaca. Tutup gorden sampai keduanya pergi!', 'alert');
      return;
    }
    wt.active = true;
    wt.draftSide=0;
    wt.side = sideOverride || (Math.random() < 0.5 ? -1 : 1);
    wt.unprotectedTime = 0;
    wt.waitClosedTime = 0;
    wt.requiredWait = 4.2 + Math.random() * 1.4;
    wt.knockInterval = 2.0;
    wt.urgent = !!fromEntity;
    wt.second=null;
    wt.archetype = archetype || 'pocong';

    state.knockShakeTimer = 0.35;
    state.windowHandprintAlpha = 0.78;
    state.windowHandprintSide = wt.side;
    if (Audio.triggerVacuumSilence) Audio.triggerVacuumSilence(1.2);
    if (proAudio) proAudio.playSpatialKnock(wt.side, 0, 0.6, 3, wt.urgent ? 0.95 : 0.76);
    Audio.playWindowKnock(wt.side * 0.85, wt.urgent);
    Audio.haptic([45, 45, 45], 'light');

    var sideTxt = wt.side < 0 ? 'kiri' : 'kanan';
    setTicker(fromEntity
      ? 'sesuatu sudah di luar pos! ketukan keras di kaca ' + sideTxt + '. cek jendela pos!'
      : 'tok... tok... ada yang mengetuk kaca jendela ' + sideTxt + '.', 'alert');
  }

  window.Malam?.dialogueWhen?.(()=>!!state && watchQuiet() && !chairOn() && !state.spool?.active &&
    !state.stalker.active && !state.prowler.active && !state.anomaly.active &&
    !state.watch.event && !state.windowThreat.draftSide && state.viewMode==='cctv' &&
    state.switchStaticTimer<=0 && state.resettingTimer<=0 && !window.Saksi?.active);
  window.Malam?.incident?.(function(e){
    if(!state?.running||state.ended||state.gamelan.phase!=='idle'||state.windowThreat.active)return;
    state.pursuit.trace={cam:state.currentCam,until:state.elapsed+(e.rare?3.4:1.6),index:e.index};
    if(e.rare&&!state.watch.event)state.watch.wait=Math.min(3,state.watch.wait);
  });
  function updateThreats(dt) {
    var hour = getCurrentHourIndex(state.elapsed);
    var extMult = state.nightmare ? 1.38 : state.extreme ? 1.26 : window.Malam?.easy ? .74 : 1.0;
    var pace = (1 + hour * 0.16) * extMult;
    var stareLimit = state.extreme ? 2.9 : 3.5;

    // 1. SOSOK PUTIH (Pocong / Kuntilanak: CAM 02 -> CAM 01/04 -> CAM 06 -> Window)
    var st = state.stalker, ai=state.pursuit;
    var watching=state.monitorOn&&state.viewMode==='cctv'&&state.switchStaticTimer<=0&&state.resettingTimer<=0;
    if(watching)ai.seen[state.currentCam]+=dt;
    if (!st.active) {
      ai.fixed=0;
      st.cooldown -= dt * extMult;
      if (st.cooldown <= 0) {
        st.active = true;
        st.kind = Math.random() < 0.54 ? 'pocong' : 'kuntilanak';
        st.stage = 1;
        st.cam = 1; // CAM 02: Beringin
        st.vocalPlayed = false;
        st.stepTimer = Math.max(7.6, (15.5 - hour * 1.3) / extMult);
        if (hour === 0 && state.stats.repelled === 0) {
          setTicker('ada sosok putih berdiri di dekat pohon beringin (cam-02)...', 'warn');
        }
      }
    } else {
      // A clean live feed pins it in place. Repeatedly cutting away costs time.
      if(watching&&st.cam===state.currentCam){
        ai.fixed+=dt;
        ai.tracked+=dt;
        if(ai.fixed>=3.5&&ai.fixed-dt<3.5)setTicker('Pak, jangan tatap terus. Dia memegang kabelnya. Sorot sekarang!', 'alert');
        if(ai.fixed>3.5)state.power=Math.max(0,state.power-2*dt);
      }else{
        if(ai.fixed>.25){
          ai.glances++;
          ai.tail=1.4;
        }
        ai.fixed=0;
        ai.tail=Math.max(0,ai.tail-dt);
        var haste=ai.tail>0?1.45+(window.Malam?.pressure||0)*.5:1;
        st.stepTimer-=dt*haste;
      }
      if (st.stepTimer <= 0) {
        if (st.stage === 1) {
          st.stage = 2;
          // The less checked avenue leads to the rear window.
          st.cam=st.cam===0?3:st.cam===3?0:ai.seen[0]===ai.seen[3]?
            (Math.random()<.5?0:3):(ai.seen[0]<ai.seen[3]?0:3);
          st.vocalPlayed = false;
          st.stepTimer = Math.max(7.0, (14.0 - hour * 1.2) / extMult);
          Audio.playStaticBurst(0.14, 0.12);
        } else if (st.stage === 2) {
          st.stage = 3;
          st.cam = 5; // CAM 06: Belakang Pos
          st.vocalPlayed = false;
          st.stepTimer = Math.max(6.8, (12.0 - hour * 0.9) / extMult);
          Audio.playWhisper();
          setTicker('sosok putih sudah di belakang pos (cam-06). sorot sekarang!', 'alert');
        } else if (st.stage === 3) {
          var stKind = st.kind;
          st.active = false;
          st.stage = 0;
          st.cam = -1;
          st.cooldown = Math.max(10, (21 - hour * 2.0) / extMult);
          startWindowThreat(Math.random() < 0.5 ? -1 : 1, true, stKind);
        }
      }
    }

    // 2. SOSOK GELAP (Genderuwo / Shadow -> Vulnerable to KENTONGAN!)
    var pr = state.prowler;
    if (!pr.active) {
      pr.cooldown -= dt * extMult;
      if (pr.cooldown <= 0 && state.elapsed > 26 && state.gamelan.phase === 'idle') {
        var candidates = [0, 1, 3, 5].filter(function (c) { return c !== st.cam && c !== state.anomaly.cam; });
        pr.active = true;
        pr.listening=false;
        pr.listenPose=0;
        pr.kind = Math.random() < 0.58 ? 'genderuwo' : 'shadow';
        pr.cam = candidates[Math.floor(Math.random() * candidates.length)];
        pr.patience = Math.max(12, (20 - hour * 1.5) / extMult);
        pr.vocalPlayed = false;
        setTicker('bayangan tinggi gelap di ' + CAMERAS[pr.cam].id.toLowerCase() +
          (state.gamelan.phase==='idle'?'. pukul kentongan.':'. jangan balas dulu.'), 'warn');
      }
    } else {
      // The prowler listens for a reply to the distant instrument. A player
      // following the blackout rule must not be forced to strike the gong.
      if(state.gamelan.phase!=='idle'){
        if(!pr.listening)pr.patience=Math.max(pr.patience,4.5);
        pr.listening=true;
      }else{
        if(pr.listening)setTicker('Bayangan masih di '+CAMERAS[pr.cam].id+
          (state.kentonganCooldown>0?'. Tunggu kentongan siap.':'. Sekarang pukul kentongan!'), 'alert');
        pr.listening=false;
        pr.patience -= dt*(state.chapter?.predicted===pr.cam?1.22:1);
      }
      pr.listenPose=(pr.listenPose||0)+(Number(pr.listening)-(pr.listenPose||0))*(1-Math.exp(-dt*10));
      if (pr.patience <= 0) {
        var prKind = pr.kind;
        pr.active = false;
        pr.cam = -1;
        pr.cooldown = Math.max(16, (28 - hour * 2.2) / extMult);
        startWindowThreat(Math.random() < 0.5 ? -1 : 1, true, prKind);
      }
    }

    // 3. ANOMALI SINYAL (CAM 01 / 03 / 04 / 05)
    var an = state.anomaly;
    if (!an.active) {
      an.cooldown -= dt * extMult;
      if (an.cooldown <= 0) {
        var pool = [
          { cam: 4, kind: 'chair', hint: 'kursi goyang di teras (cam-05) bergerak sendiri.' },
          { cam: 0, kind: 'gate_open', hint: 'gerbang komplek (cam-01) terbuka pelan.' },
          { cam: 2, kind: 'well_bucket', hint: 'timba sumur tua (cam-03) naik sendiri.' },
          { cam: 2, kind: 'well', hint: 'ada kepala menyembul dari bibir sumur (cam-03).' },
          { cam: 3, kind: 'face', hint: 'sinyal lorong blok c (cam-04) rusak berat.' }
        ];
        var filtered = pool.filter(function (item) { return item.cam !== st.cam && item.cam !== pr.cam; });
        var pick = filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
        an.active = true;
        an.cam = pick.cam;
        an.kind = pick.kind;
        an.age = 0;
        an.stareTimer = 0;
        an.vocalPlayed = false;
        setTicker(pick.hint + ' reset rf — jangan ditatap lama.', 'warn');
      }
    } else {
      an.age += dt;
      var viewingAnomaly = (state.viewMode === 'cctv' && state.monitorOn && state.currentCam === an.cam && state.resettingTimer <= 0);
      if (viewingAnomaly) {
        an.stareTimer += dt;
        if (an.kind === 'chair' || an.kind === 'gate_open' || an.kind === 'well_bucket') {
          state.creakTimer -= dt;
          if (state.creakTimer <= 0) {
            Audio.playRockingCreak();
            state.creakTimer = 1.6;
          }
        }
        if (an.stareTimer > stareLimit) {
          state.sanity -= (state.extreme ? 22 : 18) * dt;
          if (Math.random() < dt * 3.2) {
            Audio.playStaticBurst(0.16, 0.22);
            Audio.haptic(32, 'light');
          }
          if (state.sanity <= 0) {
            beginScare('anomaly_stare', 'Menatap Anomali Terlalu Lama', 'kuntilanak');
            return;
          }
        }
      } else {
        an.stareTimer = Math.max(0, an.stareTimer - dt * 1.4);
      }

      if (an.age > (state.extreme ? 24 : 30)) {
        state.sanity -= (state.extreme ? 4.0 : 3.0) * dt;
        if (state.sanity <= 0) {
          beginScare('anomaly_ignore', 'Gangguan Sinyal Menguasai Pos', 'shadow');
          return;
        }
      }
    }

    // 4. GAMELAN PELOG / KENTONGAN JAUH
    var gm = state.gamelan;
    if (gm.phase === 'idle') {
      gm.cooldown -= dt * extMult;
      if (gm.cooldown <= 0 && !state.windowThreat.active) {
        gm.phase = 'warning';
        gm.kind = Math.random() < 0.56 ? 'pelog' : 'kentongan';
        gm.timer = state.extreme ? 3.8 : 4.5;
        gm.audioRepeat = 3.2;
        if (Audio.triggerVacuumSilence) Audio.triggerVacuumSilence(1.2);
        if (gm.kind === 'pelog') {
          Audio.playGamelanPelog();
          setTicker('gamelan pelog terdengar dari gang makam... padamkan crt segera.', 'alert');
        } else {
          Audio.playKentongan();
          setTicker('kentongan jauh berbunyi sendiri... gelapkan pos sekarang.', 'alert');
        }
        Audio.haptic([55, 35, 55], 'light');
      }
    } else if (gm.phase === 'warning') {
      gm.timer -= dt;
      if (gm.timer <= 0) {
        gm.phase = 'active';
        gm.timer = 7.8 + Math.random() * 2.4;
        gm.audioRepeat = 0.2;
      }
    } else if (gm.phase === 'active') {
      gm.timer -= dt;
      gm.audioRepeat -= dt;
      if (gm.audioRepeat <= 0) {
        if (gm.kind === 'pelog') Audio.playGamelanPelog();
        else Audio.playKentongan();
        gm.audioRepeat = 3.5;
      }

      if (state.monitorOn) {
        state.sanity -= 21 * dt;
        if (Math.random() < dt * 3.8) {
          Audio.playStaticBurst(0.18, 0.26);
          Audio.haptic(42, 'light');
        }
        if (state.sanity <= 0) {
          beginScare('gamelan', 'Layar Menyala Saat Gamelan Pelog', 'old_woman');
          return;
        }
      }

      if (gm.timer <= 0) {
        gm.phase = 'idle';
        gm.cooldown = Math.max(26, 44 - hour * 4.2) + Math.random() * 12;
        state.stats.gamelanSurvived += 1;
        setTicker('suara mistis menjauh... kampung kembali hening.', '');
      }
    }

    // 5. KETUKAN KACA POS (Binaural Stereo Left / Right)
    var wt = state.windowThreat;
    if (!wt.active) {
      wt.cooldown -= dt * pace;
      if(wt.cooldown<1.5&&hour>=1&&gm.phase==='idle'&&!wt.draftSide)
        wt.draftSide=(state.elapsed*10|0)%2?-1:1;
      if (wt.cooldown <= 0 && hour >= 1 && gm.phase === 'idle') {
        startWindowThreat(wt.draftSide, false, 'pocong');
      }
    } else {
      wt.knockInterval -= dt;
      if (wt.knockInterval <= 0) {
        var knockUrgent = wt.urgent || wt.unprotectedTime > 5.0;
        if (proAudio) proAudio.playSpatialKnock(wt.side, 0, 0.6, 3, knockUrgent ? 0.95 : 0.72);
        Audio.playWindowKnock(wt.side * 0.85, knockUrgent);
        state.knockShakeTimer = 0.26;
        state.windowHandprintAlpha = Math.min(0.88, state.windowHandprintAlpha + 0.32);
        state.windowHandprintSide = wt.side;
        Audio.haptic([35, 40, 35], 'light');
        wt.knockInterval = state.curtainClosed ? 2.1 : (wt.unprotectedTime > 5.0 ? 1.45 : 2.15);
      }

      if (state.curtainClosed) {
        wt.waitClosedTime += dt;
        if (wt.waitClosedTime >= wt.requiredWait) {
          Audio.playFootstepsLeave(wt.side * 0.85);
          wt.active = false;
          wt.unprotectedTime = 0;
          wt.waitClosedTime = 0;
          wt.cooldown = Math.max(24, 46 - hour * 4.8) + Math.random() * 12;
          state.stats.knocksSurvived += 1;
          state.sanity = Math.min(100, state.sanity + 5);
          setTicker('langkah basah menjauh dari jendela... aman membuka gorden.', '');
        }
      } else {
        wt.unprotectedTime += dt;
        if (wt.unprotectedTime > 5.2) {
          wt.urgent = true;
          state.sanity -= 11 * dt;
        }
        if (wt.unprotectedTime >= 10.2 || state.sanity <= 0) {
          beginScare('window_ignore', 'Ketukan Kaca Pos Diabaikan', wt.archetype || 'pocong');
          return;
        }
      }
    }
  }

  // --- SIMULATION TICK ---
  // Log one clean second per feed. This gives quiet stretches a reason to scan.
  var plaques=['RT 04','RW 02','SUMUR','BLOK C','NO 16','POS 04'];
  var altered=['RT 00','RW 20','KUBUR','BLOK 0','NO 91','POS 01'];
  var watchNotes=[
    'Pak RT, tulisan di papan itu nama gang sebelum kebakaran. Yang masih ingat cuma Bapak.',
    'Tapaknya makin kecil, Pak. Yang satu ini pas seukuran kaki anak saya.',
    'Saya kenal orangnya. Kemarin saya yang ikut ngangkat kerandanya.'
  ];
  function watchQuiet(){
    return state.running&&!state.ended&&!state.scare.active&&!state.paused&&!state.blackout&&
      !state.windowThreat.active&&state.gamelan.phase==='idle';
  }
  function watchTick(dt){
    if(!watchQuiet())return;
    var w=state.watch;
    if(!w.event){
      if((w.wait-=dt)>0||state.elapsed>TOTAL_SHIFT_SECONDS-10)return;
      var index=(w.previous+1+Math.floor(Math.random()*5))%6;
      var kind=(w.serial+Math.floor(Math.random()*2))%3;
      w.serial++;
      w.event={cam:index,other:(index+1+Math.floor(Math.random()*5))%6,kind:kind,
        life:state.nightmare?15:state.extreme?19:window.Malam?.easy?34:24, drift:state.nightmare?6:10,lock:0,
        variant:Math.floor(Math.random()*3),moved:false,verified:0};
      w.previous=index;
      setTicker('Pak, coba cek plang ronda. Ada yang beda. Cari di dua kamera yang ditandai.', 'warn');
      return;
    }
    var ev=w.event;
    if(state.plus&&state.currentCam===ev.other&&state.switchStaticTimer<=0&&state.resettingTimer<=0&&
       state.monitorOn&&state.viewMode==='cctv')ev.verified=Math.min(1,ev.verified+dt);
    ev.lock=Math.max(0,ev.lock-dt);
    ev.life-=dt;
    if(ev.life<=0){
      w.failed++;
      w.wait=12;
      w.event=null;
      state.sanity=Math.max(0,state.sanity-(state.nightmare?13:7));
      setTicker('Laporan ditutup. Ada bekas jari baru di sisi dalam kaca pos.', 'warn');
      if(!state.sanity)beginScare('anomaly_ignore','Laporan Warga Terabaikan','shadow');
    }else if(!ev.moved && (ev.drift-=dt)<=0){
      ev.moved=true;
      w.moved++;
      ev.verified=0;
      ev.origin=ev.cam;
      ev.departedAt=state.elapsed;
      ev.cam=ev.other;
      ev.other=(ev.cam+2)%6;
      setTicker('Sebentar, Pak. Sekarang sudah pindah. Cek dua lokasi baru.', 'warn');
    }
  }
  function syncWatch(){
    var e=state.watch.event, panel=dom.watch;
    panel.toggleAttribute('hidden', !e||!watchQuiet()||!state.monitorOn||state.viewMode!=='cctv');
    if(panel.hidden)return;
    var lo=Math.min(e.cam,e.other)+1,hi=Math.max(e.cam,e.other)+1;
    var msg='CAM 0'+lo+' / 0'+hi+' • '+Math.ceil(e.life)+' dtk • '+
      (e.lock?'cek ulang':state.currentCam===e.cam||state.currentCam===e.other?
       'asli: '+plaques[state.currentCam]:'cari plang');
    var locked=state.plus&&e.verified<1;
    if(locked)msg='Arsip • cek CAM 0'+(e.other+1)+' dulu • '+Math.floor(e.verified*100)+'%';
    if(dom.watchCaption.textContent!==msg)dom.watchCaption.textContent=msg;
    var off=locked||e.lock>0||state.switchStaticTimer>0||state.resettingTimer>0||
      (state.currentCam!==e.cam&&state.currentCam!==e.other);
    for(var i=1;i<4;i++)panel.children[i].disabled=!!off;
  }
  function reportWatch(kind){
    var w=state.watch,e=w.event;
    if(!watchQuiet()||!e||(state.plus&&e.verified<1)||dom.watch.hidden||e.lock>0||state.switchStaticTimer>0||
       state.resettingTimer>0||state.viewMode!=='cctv'||!state.monitorOn)return;
    if(e.cam===state.currentCam && kind===e.kind){
      w.resolved++;
      w.event=null;
      w.wait=state.nightmare?15:24;
      state.power=Math.min(100,state.power+4);
      state.sanity=Math.min(100,state.sanity+6);
      setTicker(watchNotes[kind],'');
    }else{
      w.failed++;
      e.lock=3;
      state.sanity=Math.max(0,state.sanity-5);
      setTicker('Pak, itu rekaman yang biasa. Coba periksa lagi di sekitar papan.', 'warn');
      if(!state.sanity)beginScare('anomaly_ignore','Salah Identifikasi','shadow');
    }
    syncWatch();
  }
  function drawPlaque(g,index,t,xOverride,yOverride){
    var e=state.watch.event, hit=e&&e.cam===index;
    var x=[37,169,44,176,45,179][index],y=[112,131,159,102,124,141][index];
    x=xOverride??x;y=yOverride??y;
    g.save();
    g.translate(x,y);
    g.rotate(index%2 ? .045 : -.05);
    g.fillStyle='#202a26';g.fillRect(-2,0,4,55);
    g.fillStyle='#0b100c';g.fillRect(-21,-9,43,21);
    g.strokeStyle='#838e7d';g.lineWidth=1;g.strokeRect(-20,-8,41,18);
    g.fillStyle='#dcdcc6';g.font='bold 9px monospace';g.textAlign='center';
    if(hit && e.kind===0 && e.variant===1)g.scale(-1,1);
    g.fillText(hit&&e.kind===0?(e.variant===2?'PULANG':altered[index]):plaques[index],0,4);
    if(e?.origin===index && state.elapsed-e.departedAt<2.5){
      // Broken phosphor lines linger at the former address.
      g.save();
      g.globalAlpha=(1-(state.elapsed-e.departedAt)/2.5)*.62;
      g.fillStyle='#d9edd1';
      for(var trail=0;trail<9;trail++){
        g.fillRect(-14+Math.sin(t*12+trail)*4,-32+trail*4,22-trail,1);
      }
      g.restore();
    }
    if(hit&&e.kind===1){
      for(var i=0;i<3;i++){
        g.save();g.translate(i*7-6,19+i*10);g.rotate(.55*i-1);
        g.fillStyle=i===0?'#cdd1c2':'#969f92';
        g.beginPath();g.ellipse(0,0,5,7,0,0,Math.PI*2);g.fill();
        for(var f=0;f<5;f++)g.fillRect(f*2.5-6,-6,1.7,-(e.variant===0?2:5+4*Math.sin(f*.75)));
        g.restore();
      }
    }
    if(hit&&e.kind===2){
      var ghost=Art.bakePortrait(['pocong','old_woman','kuntilanak'][e.variant],Math.floor(t*3)%2,{w:96,h:124});
      g.drawImage(ghost,-19+Math.sin(t)*4,-51,35,45);
    }
    g.restore();
  }

  function occupied(cam) {
    if(state.watch.event?.cam===cam)return true;
    return [state.stalker,state.prowler,state.anomaly].some(function(s){return s.active && s.cam===cam;});
  }

  function useDecoy() {
    if(state?.spool?.active)return;
    if(chairOn())return;
    if(!state.running || state.ended || state.paused || state.scare.active || !state.monitorOn ||
       state.viewMode!=='cctv' || state.gamelan.phase!=='idle' || state.windowThreat.active ||
       state.switchStaticTimer>0 || state.resettingTimer>0) return;
    var v=state.vhs, cam=state.currentCam, st=state.stalker;
    if(v.playUntil>state.elapsed) return;
    if(!v.clip){
      if(occupied(cam) || v.source!==cam || v.clean<1 || v.used & (1<<cam)) return;
      var still=createOffscreen(W,H);
      still.getContext('2d').drawImage(global.PosRonda?.surface||dom.ctx.canvas,0,0,W,H);
      v.clip={source:cam,still:still};
      setTicker('rekaman kosong siap. cari sosok putih di kamera lain lalu tekan putar.', '');
    } else if (st.active && st.cam===cam && v.clip.source!==cam && !occupied(v.clip.source)) {
      var src=v.clip.source;
      v.recording=v.clip;
      v.clip=null;
      v.count++;
      v.used |= 1<<src;
      v.playUntil=state.elapsed+1.8;
      st.cam=src;
      st.stage=1;
      st.stepTimer=Math.max(6,14-v.count*1.5);
      state.pursuit.fixed=state.pursuit.tail=0;
      st.vocalPlayed=false;
      state.sanity=Math.min(100,state.sanity+4);
      Audio.playCamSwitch();
      setTicker('ia masuk '+CAMERAS[src].id+' mengikuti rekaman. sorot di sana sebelum ia kembali.', 'warn');
    } else if(!occupied(cam)) {
      v.clip=null;
      setTicker('kaset dilepas. pilih kamera kosong lain untuk merekam.', '');
    }
    syncUI();
  }

  function syncDecoy() {
    var button=dom.vhsDecoy;
    var cam=state.currentCam, v=state.vhs;
    var label='REKAM VHS';
    var blocked=false;
    if(v.playUntil>state.elapsed){label='PLAY VHS';blocked=true;}
    else if(v.clip){
      var tag='0'+(v.clip.source+1);
      if(!occupied(cam)) label='LEPAS '+tag;
      else if(!state.stalker.active || state.stalker.cam!==cam) {label='KHUSUS PUTIH';blocked=true;}
      else if(v.clip.source===cam || occupied(v.clip.source)) {label='CAM '+tag+' ISI';blocked=true;}
      else label='PUTAR → '+tag;
    } else if(v.used & (1<<cam)) {label='VHS HABIS';blocked=true;}
    else if(occupied(cam)) {label='ADA GERAK';blocked=true;}
    else if(v.source!==cam || v.clean<1) {label='VHS '+Math.floor((v.source===cam?v.clean:0)*100)+'%';blocked=true;}
    button.toggleAttribute('hidden', state.gamelan.phase!=='idle'||state.windowThreat.active);
    button.toggleAttribute('disabled', blocked || state.switchStaticTimer>0 || state.resettingTimer>0);
    // Retain the button's text node while its one-second counter changes.
    if(button.textContent!==label){
      if(button.firstChild?.nodeType===Node.TEXT_NODE)button.firstChild.data=label;
      else button.textContent=label;
    }
    button.classList.toggle('ready',!!v.clip);
  }

  function updatePatrol(dt) {
    var v=state.vhs;
    if(v.source!==state.currentCam){
      v.source=state.currentCam;
      v.clean=0;
    }
    if(occupied(v.source) || !state.monitorOn || state.viewMode!=='cctv' ||
       state.switchStaticTimer>0 || state.resettingTimer>0 || state.gamelan.phase!=='idle' ||
       state.windowThreat.active || state.elapsed<v.playUntil) v.clean=0;
    else v.clean=Math.min(1,v.clean+dt);
    var p = state.patrol;
    var hour = getCurrentHourIndex(state.elapsed);
    if (p.hour !== hour) {
      p.hour = hour;
      p.seen = p.dwell = 0;
    }
    if (p.cam !== state.currentCam) {
      p.cam = state.currentCam;
      p.dwell = 0;
    }
    var bit = 1 << p.cam;
    if ((p.seen & bit) || state.viewMode !== 'cctv' || !state.monitorOn ||
        state.switchStaticTimer > 0 || state.resettingTimer > 0 || state.gamelan.phase !== 'idle') {
      p.dwell = 0;
      return;
    }
    p.dwell += dt;
    if (p.dwell >= 1) {
      p.seen |= bit;
      if (p.seen === 63) {
        p.completed++;
        if(p.completed===1)window.Malam?.reply?.(2,-.68);
        state.sanity = Math.min(100, state.sanity + 8);
        if (!state.windowThreat.active && !state.prowler.active && !state.stalker.active && !state.anomaly.active) {
          setTicker('ronda lengkap • tenang +8. ' + (p.completed === 1
            ? 'ada tanda tangan lain di bawah namamu.' : 'tanda tangan kedua makin mirip tulisanmu.'), '');
        }
      }
    }
  }

  function updateSimulation(dt) {
    if (!state) return;
    state.animTime += dt;

    // Live atmospheric preview loop while Start Veil is open
    if (!state.running && !state.ended && !state.scare.active) {
      updateWeather(dt);
      // Gently alternate preview between Gerbang (CAM 01) & Beringin (CAM 02)
      var previewCam = Math.floor(state.animTime / 7.5) % 2;
      if (state.currentCam !== previewCam) {
        state.currentCam = previewCam;
        state.switchStaticTimer = 0.22;
      }
      if (state.switchStaticTimer > 0) state.switchStaticTimer = Math.max(0, state.switchStaticTimer - dt);
      return;
    }

    // Active 0.35s Dread-Beat -> 3-Frame Lunging Jumpscare Choreography!
    if (state.scare.active) {
      state.scare.timer += dt;
      if (state.scare.phase === 'dread' && state.scare.timer >= 0.35) {
        state.scare.phase = 'lunge';
        state.scare.timer = 0;
        if (proAudio) {
          proAudio.playVocalHorror('shriek_scare', 0, 0, -0.2, 1.0);
          Audio.playStaticBurst(0.7, 0.28);
        } else {
          Audio.playJumpscare();
        }
        Audio.haptic([110, 40, 170, 40, 210], 'heavy');
        triggerFlash('red');
      } else if (state.scare.phase === 'lunge' && state.scare.timer >= 0.86) {
        state.scare.active = false;
        finishGameOver(state.scare.causeKey, state.scare.causeLabel);
      }
      return;
    }

    if (!state.running || state.paused || state.ended) return;

    if(window.Saksi.active)return;
    if(window.Malam?.cut&&!state.chapter.opened&&state.chair.phase==='done'&&state.elapsed>89&&state.monitorOn&&
      state.viewMode==='cctv'&&state.gamelan.phase==='idle'&&!state.windowThreat.active&&state.power>24){
      canalPost();return;
    }
    if(seventhTick(dt)||spoolTick(dt))return;
    var twoAM = TOTAL_SHIFT_SECONDS * 120 / TOTAL_SHIFT_MINUTES;
    var beforeTwo = state.elapsed < twoAM;
    state.elapsed += dt;
    updatePatrol(dt);

    // Victory at 05:00 Subuh!
    if (state.elapsed >= TOTAL_SHIFT_SECONDS) {
      state.elapsed = TOTAL_SHIFT_SECONDS;
      triggerVictory();
      return;
    }

    // Transient timers
    if (state.switchStaticTimer > 0) state.switchStaticTimer = Math.max(0, state.switchStaticTimer - dt);
    if (state.floodFlashTimer > 0) state.floodFlashTimer = Math.max(0, state.floodFlashTimer - dt);
    if (state.floodCooldown > 0) state.floodCooldown = Math.max(0, state.floodCooldown - dt);
    if (state.kentonganFlashTimer > 0) state.kentonganFlashTimer = Math.max(0, state.kentonganFlashTimer - dt);
    if (state.kentonganCooldown > 0) state.kentonganCooldown = Math.max(0, state.kentonganCooldown - dt);
    if (state.resettingTimer > 0) state.resettingTimer = Math.max(0, state.resettingTimer - dt);
    if (state.knockShakeTimer > 0) state.knockShakeTimer = Math.max(0, state.knockShakeTimer - dt);
    if (state.darkBlind > 0) state.darkBlind = Math.max(0, state.darkBlind - dt * 0.48);

    updateWeather(dt);

    // Distant night dog howl
    if (state.elapsed > 32 && state.gamelan.phase === 'idle') {
      state.dogHowlCooldown -= dt;
      if (state.dogHowlCooldown <= 0) {
        Audio.playDogHowl();
        state.dogHowlCooldown = (state.extreme ? 34 : 52) + Math.random() * 24;
      }
    }

    // Occasional binaural HRTF false acoustic cue (paranoia builder)
    if (proAudio && state.elapsed > 20 && state.gamelan.phase === 'idle' && !state.windowThreat.active) {
      state.falseCueCooldown -= dt;
      if (state.falseCueCooldown <= 0) {
        var cues = ['handle', 'step_behind', 'creak'];
        proAudio.playFalseCue(cues[Math.floor(Math.random() * cues.length)]);
        state.falseCueCooldown = (state.extreme ? 18 : 26) + Math.random() * 18;
      }
    }

    // Peripheral "did I just see that?" shadow dart at edges of Jendela Pos
    if (state.viewMode === 'window' && !state.curtainClosed && !state.windowThreat.active) {
      if (state.peripheralFakeTimer > 0) {
        state.peripheralFakeTimer = Math.max(0, state.peripheralFakeTimer - dt);
      } else {
        state.peripheralCooldown -= dt;
        if (state.peripheralCooldown <= 0) {
          state.peripheralFakeTimer = 0.22;
          state.peripheralFakeSide = Math.random() < 0.5 ? -1 : 1;
          state.peripheralCooldown = 14 + Math.random() * 16;
        }
      }
    } else {
      state.peripheralFakeTimer = 0;
    }

    // HT Walkie-Talkie narrative transmissions
    if (state.htNextIndex < HT_STORY_BEATS.length) {
      var nextBeat = HT_STORY_BEATS[state.htNextIndex];
      var urgentActive =
        state.gamelan.phase !== 'idle' ||
        state.windowThreat.active ||
        (state.stalker.active && state.stalker.stage === 3);
      if (state.elapsed >= nextBeat.atSec && !urgentActive) {
        state.htNextIndex += 1;
        Audio.playRadioSquelch(nextBeat.eerie);
        if (nextBeat.sfx === 'dog') Audio.playDogHowl();
        else if (nextBeat.sfx === 'whisper') Audio.playWhisper();
        setTicker(nextBeat.text, nextBeat.eerie ? 'radio-eerie' : 'radio', nextBeat.tag);
      }
    }

    // Smooth curtain slide
    var targetCurtain = state.curtainClosed ? 1 : 0;
    state.curtainProgress += (targetCurtain - state.curtainProgress) * Math.min(1, dt * 11);

    // Aki Power management
    if (state.monitorOn) {
      state.power -= (state.extreme ? 0.85 : 0.68) * dt;
      if (state.power <= 0) {
        state.power = 0;
        state.blackout = true;
        state.hadBlackout = true;
        state.monitorOn = false;
        Audio.playPowerToggle(false);
        Audio.setMonitorPower(false);
        Audio.haptic([90, 45, 90], 'heavy');
        setTicker('aki pos habis! monitor blackout — tunggu isi darurat 15%.', 'alert');
      }
    } else {
      state.power = Math.min(100, state.power + 5.2 * dt);
      if (state.blackout && state.power >= 15) {
        state.blackout = false;
        setTicker('daya darurat pulih (15%). monitor bisa dinyalakan kembali.', '');
      }
    }

    // Update all 5 kampung horror threats
    updateThreats(dt);
    watchTick(dt);
    if (state.ended || state.scare.active) return;
    if (beforeTwo && state.elapsed >= twoAM && !state.hadBlackout && state.power > 0 && state.sanity > 0)
      window.WarungIndieSDK?.achieve?.('cctv-midnight-hold');

    checkEntityVocalSpot();

    // Active camera CRT interference whine level
    var onEntity = state.viewMode === 'cctv' && state.monitorOn && (
      (state.stalker.active && state.stalker.cam === state.currentCam) ||
      (state.prowler.active && state.prowler.cam === state.currentCam) ||
      (state.anomaly.active && state.anomaly.cam === state.currentCam)
    );
    var whineAmt = 0;
    if (state.gamelan.phase === 'active' && state.monitorOn) whineAmt = 0.9;
    else if (state.anomaly.active && state.anomaly.cam === state.currentCam && state.monitorOn) {
      whineAmt = 0.35 + Math.min(0.65, state.anomaly.stareTimer / 3.5);
    } else if (onEntity) {
      whineAmt = 0.42;
    }
    if (Audio.setInterference) Audio.setInterference(whineAmt);

    // Gentle sanity recovery when calm
    var highDanger =
      state.windowThreat.active ||
      state.gamelan.phase !== 'idle' ||
      (state.anomaly.active && state.anomaly.stareTimer > 1.8) ||
      (state.stalker.active && state.stalker.stage === 3);

    if (!highDanger && state.sanity < 100) {
      state.sanity = Math.min(100, state.sanity + 1.2 * dt);
    }

    // Crickets & tokek cut to DEAD SILENCE during major threats
    Audio.setCricketsSilent(
      state.gamelan.phase !== 'idle' ||
      state.windowThreat.active ||
      (state.stalker.active && state.stalker.stage === 3)
    );

    // Tension & heartbeat cadence
    var tension = 0;
    if (state.stalker.active) tension = Math.max(tension, state.stalker.stage * 0.26);
    if (state.prowler.active) tension = Math.max(tension, 0.55);
    if (state.anomaly.active && state.anomaly.stareTimer > 1.0) tension = Math.max(tension, state.anomaly.stareTimer / 3.5);
    if (state.gamelan.phase !== 'idle') tension = Math.max(tension, state.monitorOn ? 0.95 : 0.45);
    if (state.windowThreat.active) tension = Math.max(tension, state.curtainClosed ? 0.65 : 0.95);
    tension = Math.max(tension, (100 - state.sanity) / 110);
    state.tension = Math.max(0, Math.min(1, tension));
    Audio.setTension(state.tension);

    if (tension > 0.48) {
      state.heartbeatTimer -= dt;
      if (state.heartbeatTimer <= 0) {
        Audio.playHeartbeat(tension);
        state.heartbeatTimer = Math.max(0.42, 1.1 - tension * 0.62);
      }
    }

    syncUI();
  }

  function updateWeather(dt) {
    if (state.lightningTimer > 0) {
      state.lightningTimer = Math.max(0, state.lightningTimer - dt);
      var lt = state.lightningTimer;
      if (lt > 0.30) state.lightningAlpha = 0.58;
      else if (lt > 0.20) state.lightningAlpha = 0.10;
      else if (lt > 0.08) state.lightningAlpha = 0.82;
      else state.lightningAlpha = (lt / 0.08) * 0.40;
    } else {
      state.lightningAlpha = 0;
      state.lightningCooldown -= dt;
      if (state.lightningCooldown <= 0) {
        state.lightningTimer = 0.42;
        state.thunderDelay = 0.34 + Math.random() * 0.28;
        state.lightningCooldown = (state.extreme ? 12 : 17) + Math.random() * 14;
      }
    }

    if (state.thunderDelay > 0) {
      state.thunderDelay -= dt;
      if (state.thunderDelay <= 0 && state.running) {
        Audio.playThunder(state.extreme ? 0.82 : 0.58);
      }
    }

    if (state.windowHandprintAlpha > 0 && !state.windowThreat.active) {
      state.windowHandprintAlpha = Math.max(0, state.windowHandprintAlpha - dt * 0.045);
    }

    for (var i = 0; i < state.windowDrops.length; i++) {
      var dr = state.windowDrops[i];
      dr.y += dr.speed * dt;
      if (dr.y > 194) {
        dr.y = 42 + Math.random() * 14;
        dr.x = 24 + Math.random() * (W - 48);
      }
    }
  }

  // --- UI SYNC ---
  // Replacing a text node even with its current value invalidates layout.
  // Compare the live value so resets and puzzle overrides still take effect.
  function readout(el,value){
    if(el.textContent!==value)el.textContent=value;
  }

  function setClass(el,value){
    if(el.className!==value)el.className=value;
  }

  function syncUI() {
    if (!state || !state.running) return;

    var clockStr = formatShiftTime(state.elapsed);
    readout(dom.shiftClock, clockStr);
    readout(dom.hourLabel, (state.extreme ? 'KLIWON • ' : '') + HOUR_LABELS[getCurrentHourIndex(state.elapsed)]);

    var p = Math.round(state.power);
    var s = Math.round(state.sanity);
    dom.powerBar.style.width = p + '%';
    readout(dom.powerVal, String(p));
    setClass(dom.powerBar, 'meter-fill power-fill' + (p <= 20 ? ' crit' : (p <= 42 ? ' low' : '')));

    dom.sanityBar.style.width = s + '%';
    readout(dom.sanityVal, String(s));
    setClass(dom.sanityBar, 'meter-fill sanity-fill' + (s <= 28 ? ' crit' : (s <= 55 ? ' low' : '')));

    var inWindow = state.viewMode === 'window';
    var showPowerOff = !inWindow && !state.monitorOn;
    var showOsd = !inWindow && state.monitorOn;
    const chair=chairOn(),recall=chair&&state.chair.phase==='blind';
    const tape=!!state.spool?.active;
    // Leaving the feed still costs report time. Carry the deadline over
    // the radio only while it is running, never during a mandatory defence.
    const radioReport=!showOsd&&!chair&&!tape&&state.watch.event&&watchQuiet()
      ? 'Laporan warga · '+Math.ceil(state.watch.event.life)+' dtk' : '';

    dom.poweroffLayer.toggleAttribute('hidden', !showPowerOff);
    dom.osdLayer.toggleAttribute('hidden', !showOsd);
    dom.windowHud.toggleAttribute('hidden', !inWindow);

    if (showPowerOff && !recall) {
      readout(dom.poweroffText, state.blackout ? 'BLACKOUT • AKI HABIS' : 'CRT PADAM • STANDBY');
      readout(dom.poweroffSub, state.gamelan.phase !== 'idle'
        ? 'tetap gelap • jangan nyalakan CRT'
        : radioReport ? radioReport+' · aki '+p+'%'
        : 'isi aki ' + p + '%');
    }

    // Directional edge threat cues
    var knockWarn = state.windowThreat.active && !state.curtainClosed;
    var gamelanWarn = state.gamelan.phase !== 'idle' && state.monitorOn;
    dom.edgeLeft.classList.toggle('active', knockWarn && state.windowThreat.side < 0);
    dom.edgeRight.classList.toggle('active', knockWarn && state.windowThreat.side > 0);
    dom.edgeTop.classList.toggle('active', gamelanWarn);

    if (showOsd && !chair && !tape) {
      syncDecoy();
      syncWatch();
      var cam = CAMERAS[state.currentCam];
      readout(dom.osdCamId, cam.id);
      readout(dom.osdCamName, cam.name);
      var fakeSec = pad2(Math.floor(state.animTime * 2.5) % 60);
      readout(dom.osdTime, clockStr + ':' + fakeSec);

      var onAnomaly = state.anomaly.active && state.anomaly.cam === state.currentCam;
      var onEntity = (state.stalker.active && state.stalker.cam === state.currentCam) ||
                     (state.prowler.active && state.prowler.cam === state.currentCam);

      if (state.resettingTimer > 0) {
        readout(dom.osdSignal, 'SYNC...');
        setClass(dom.osdSignal, 'osd-signal weak');
      } else if (onAnomaly || gamelanWarn) {
        readout(dom.osdSignal, 'SIG [|...]');
        setClass(dom.osdSignal, 'osd-signal bad');
      } else if (onEntity) {
        readout(dom.osdSignal, 'SIG [|||.]');
        setClass(dom.osdSignal, 'osd-signal weak');
      } else {
        readout(dom.osdSignal, 'SIG [||||]');
        setClass(dom.osdSignal, 'osd-signal');
      }

      if (gamelanWarn) {
        readout(dom.osdWarning, 'PADAMKAN CRT SEKARANG');
        dom.osdWarning.toggleAttribute('hidden', false);
      } else if (state.resettingTimer > 0) {
        readout(dom.osdWarning, 'MENYETEL FREKUENSI RF...');
        dom.osdWarning.toggleAttribute('hidden', false);
      } else if (onAnomaly) {
        readout(dom.osdWarning, 'ANOMALI SINYAL — RESET RF');
        dom.osdWarning.toggleAttribute('hidden', false);
      } else {
        dom.osdWarning.toggleAttribute('hidden', true);
      }

      if (knockWarn) {
        readout(dom.radarPill, state.windowThreat.side < 0 ? 'KETUKAN KACA KIRI' : 'KETUKAN KACA KANAN');
        setClass(dom.radarPill, 'radar-pill danger');
        dom.radarPill.toggleAttribute('hidden', false);
      } else if (gamelanWarn) {
        readout(dom.radarPill, state.gamelan.kind === 'pelog' ? 'SUARA GAMELAN PELOG' : 'BUNYI KENTONGAN JAUH');
        setClass(dom.radarPill, 'radar-pill');
        dom.radarPill.toggleAttribute('hidden', false);
      } else {
        dom.radarPill.toggleAttribute('hidden', true);
      }

      if (onAnomaly && state.resettingTimer <= 0) {
        dom.osdStareWrap.toggleAttribute('hidden', false);
        var sLim = state.extreme ? 2.9 : 3.5;
        var pct = Math.min(100, (state.anomaly.stareTimer / sLim) * 100);
        dom.osdStareBar.style.width = pct + '%';
        dom.osdStareWrap.classList.toggle('danger-crit', pct >= 70);
      } else {
        dom.osdStareWrap.toggleAttribute('hidden', true);
      }
    }

    if (inWindow) {
      if (state.windowThreat.active) {
        if (state.curtainClosed) {
          readout(dom.windowHint, state.windowThreat.second?'ada langkah kedua. tetap tutup gorden!':'tunggu langkah kaki menjauh...');
          setClass(dom.windowHint, 'window-hint');
        } else {
          var sTxt = state.windowThreat.side < 0 ? 'kiri' : 'kanan';
          readout(dom.windowHint, 'ada sosok menempel di kaca ' + sTxt + '. tahan gorden & kunci!');
          setClass(dom.windowHint, 'window-hint danger');
        }
      } else {
        readout(dom.windowHint, radioReport ? radioReport+' · kembali ke CCTV' : state.curtainClosed
          ? 'gorden tertutup. hujan rintik di luar pos.'
          : 'kaca dingin. gerimis turun di halaman pos.');
        setClass(dom.windowHint, 'window-hint');
      }
    }

    // CAM-07 cuts the six normal feeds. During recall every selector must
    // look equally available, even if a frozen feed had an alarm lit.
    // Camera BNC LEDs
    for (var i = 0; i < dom.camBtns.length; i++) {
      var btn = dom.camBtns[i];
      var isUrgentCam = (state.stalker.active && state.stalker.cam === i && state.stalker.stage === 3) ||
                        (state.prowler.active && state.prowler.cam === i && state.prowler.patience < 7);
      var isAnomalyCam = state.anomaly.active && state.anomaly.cam === i;
      var isPresentCam = (state.stalker.active && state.stalker.cam === i) ||
                         (state.prowler.active && state.prowler.cam === i);

      btn.toggleAttribute('disabled',chair&&!recall);
      btn.classList.toggle('active', !chair && !inWindow && state.currentCam === i);
      btn.classList.toggle('pinned-tape',!!state.spool?.active&&state.spool.mark===i);
      btn.classList.toggle('disabled-view', !state.monitorOn&&!chairOn());
      var logged = !!(state.patrol.seen & (1 << i));
      btn.classList.toggle('logged', !chair && logged);
      var dwell = !logged && state.patrol.cam === i ? state.patrol.dwell : 0;
      var previous=btn.style.getPropertyValue('--dwell');
      var progress=dwell ? Math.round(dwell * 100) + '%' : '';
      if(previous!==progress)btn.style.setProperty('--dwell',progress);
      btn.classList.toggle('has-threat', !chair && !tape && (isUrgentCam || gamelanWarn));
      btn.classList.toggle('has-anomaly', !chair && !tape && !isUrgentCam && isAnomalyCam);

      var led = dom.camLeds[i];
      var status=recall?' online':chair||tape?'':isUrgentCam||gamelanWarn?' threat':isAnomalyCam?' anomaly':
        isPresentCam?' distortion':state.monitorOn?' online':'';
      setClass(led,'cam-led'+status);
    }

    // Tactical switches
    dom.cctvActions.toggleAttribute('hidden', inWindow);
    dom.btnCurtain.toggleAttribute('hidden', !inWindow);

    var narrow=focusedFlood();
    dom.btnFlood.toggleAttribute('disabled', inWindow || !state.monitorOn || state.floodCooldown > 0 || state.power < (narrow?6:10));
    if(!state.spool?.active){
      var floodLabel=dom.btnFlood.querySelector('.act-sub');
      var tight=state.stalker.active&&state.currentCam===state.stalker.cam&&state.monitorOn;
      var hint=narrow?'6%':tight&&state.pursuit.fixed<1?'FOKUS':'10%';
      if(floodLabel.textContent!==hint)floodLabel.textContent=hint;
    }
    dom.btnFlood.classList.toggle(
      'ready-flash',
      !chair && !tape && !inWindow && state.monitorOn && state.stalker.active && state.stalker.cam === state.currentCam
    );

    // Striking back remains possible, but never signal a safe reply while he listens.
    var canAnswer=state.gamelan.phase==='idle' && state.kentonganCooldown<=0;
    if(!state.spool?.active){
      readout(dom.kentonganHint,
        state.gamelan.phase!=='idle'?'jangan balas':state.kentonganCooldown>0?
        Math.ceil(state.kentonganCooldown)+'s':'');
    }
    dom.btnKentongan.toggleAttribute('disabled', state.kentonganCooldown > 0);
    dom.btnKentongan.classList.toggle(
      'ready-strike',
      canAnswer && !inWindow && !state.spool?.active && !chairOn() && state.prowler.active &&
      (!state.monitorOn || state.prowler.cam === state.currentCam)
    );

    var highlightReset = !chair && !tape && !inWindow && state.monitorOn && state.anomaly.active && state.anomaly.cam === state.currentCam;
    dom.btnReset.toggleAttribute('disabled', inWindow || !state.monitorOn || state.resettingTimer > 0 || state.power < 6);
    dom.btnReset.classList.toggle('highlight', highlightReset);
    if(!state.spool?.active){
      readout(dom.btnReset.querySelector('.act-sub'),
        state.resettingTimer > 0 ? 'SYNC' : highlightReset ? 'RF!' : '');
    }

    dom.btnWindow.classList.toggle('active-mode', inWindow);
    dom.btnWindow.classList.toggle('knock-alert', knockWarn);
    readout(dom.btnWindowTitle, inWindow ? 'CCTV' : 'JENDELA');
    readout(dom.btnWindowSub, chair||tape?'KUNCI':knockWarn ? 'KETUKAN!' : '');

    dom.btnPower.classList.toggle('power-is-off', !state.monitorOn);
    dom.btnPower.classList.toggle('gamelan-alert', gamelanWarn);
    readout(dom.btnPowerTitle, recall?'PILIH CAM':'CRT');
    readout(dom.btnPowerSub, recall?'ANGKA':chair?'KURSI':state.monitorOn
      ? (gamelanWarn ? 'PADAM!' : 'PADAMKAN')
      : (state.blackout ? p + '%' : 'NYALAKAN'));

    if (inWindow) {
      dom.btnCurtain.classList.toggle('held', state.curtainClosed);
      dom.btnCurtain.classList.toggle('urgent', knockWarn);
      var latched=curtainPointerId===null||curtainHoldStart===-1;
      readout(dom.btnCurtainLbl, state.curtainClosed
        ? (latched?'TIRAI TERKUNCI':'MENAHAN TIRAI')
        : 'TAHAN TIRAI');
      readout(dom.btnCurtainSub, state.curtainClosed
        ? (state.windowThreat.active ? 'DIAM' : 'BUKA')
        : 'TAHAN');
      var holdPct = state.windowThreat.active && state.curtainClosed
        ? Math.min(100, (state.windowThreat.waitClosedTime / state.windowThreat.requiredWait) * 100)
        : (state.curtainClosed ? 100 : 0);
      dom.curtainHoldBar.style.width = holdPct + '%';
    }
    dom.btnPower.toggleAttribute('disabled',tape||recall);
    dom.btnWindow.toggleAttribute('disabled',tape||chair);
    if(tape){
      const s=state.spool;
      setClass(dom.osdSignal,'osd-signal');
      dom.radarPill.hidden=true;
      readout(dom.osdCamId,CAMERAS[state.currentCam].id);
      readout(dom.osdCamName, s.era?(s.era<0?'LALU • ':'NANTI • ')+(s.era<0?s.past:s.future).map(n=>'0'+(n+1)).join(' / '):'PITA RUSAK');
      readout(dom.osdTime, Math.ceil(27-s.age)+' dtk');
      readout(dom.osdSignal, s.mark===undefined?'VHS':'★ 0'+(s.mark+1));
      dom.osdWarning.hidden=dom.osdStareWrap.hidden=dom.vhsDecoy.hidden=dom.watch.hidden=true;
      dom.btnFlood.disabled=dom.btnKentongan.disabled=dom.btnReset.disabled=false;
    }
    if(chair){
      const left=Math.max(0,Math.ceil((state.plus?9:13)-state.chair.time));
      setClass(dom.osdSignal,'osd-signal');
      dom.radarPill.hidden=true;
      readout(dom.osdCamId, 'CAM-07');
      readout(dom.osdCamName, 'KURSI PIKET');
      readout(dom.osdTime, clockStr + ':' + pad2(Math.floor(state.animTime * 2.5) % 60));
      readout(dom.osdSignal, 'LIVE '+left+'s');
      dom.osdWarning.hidden=dom.osdStareWrap.hidden=dom.vhsDecoy.hidden=true;
      dom.watch.toggleAttribute('hidden', true);
      dom.btnFlood.disabled=dom.btnKentongan.disabled=dom.btnReset.disabled=true;
      if(recall){
        readout(dom.poweroffText,'RELAI CAM-07 • '+left+' dtk');
        readout(dom.poweroffSub,'Tekan tombol CAM sesuai nomor kursi tadi.');
      }
    }
  }

  // The operator faces away. Light comes from the six CRTs beyond his cap.
  var chairOperator;
  function bakeOperator(){
    var c=document.createElement('canvas');c.width=158;c.height=192;
    var g=c.getContext('2d');g.translate(-36,-76);
    function band(x,w,a,b,d){
      var m=g.createLinearGradient(x,0,x+w,0);
      m.addColorStop(0,a);m.addColorStop(.56,b);m.addColorStop(1,d);return m;
    }
    function oval(x,y,w,h,rot,color){
      g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,rot,0,6.29);g.fill();
    }
    function patch(color,...points){
      g.fillStyle=color;g.beginPath();g.moveTo(points[0],points[1]);
      for(var i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.closePath();g.fill();
    }
    var skin=band(87,55,'#998575','#241b19','#896e5a');
    g.fillStyle=skin;g.fillRect(98,130,34,35);
    oval(115,120,27,29,-.09,skin);
    for(var s of [-1,1]){
      oval(115+s*26,128,5,9,s*.18,s>0?'#766154':'#927b65');
      oval(115+s*27,128,3,6,s*.18,'#322320');
    }
    oval(115,117,27,25,0,'#0f0e0e');
    for(var i=0;i<46;i++){
      var x=92+i;
      g.fillStyle=Math.sin(i*1.6)>.73?'#281f1c':'#120f0e';
      g.beginPath();g.moveTo(x,122);g.lineTo(x+1,122);g.lineTo(x-3,139+Math.sin(i*6.8)*3);g.fill();
    }
    var cap=band(80,67,'#71796f','#131618','#434f4e');
    patch(cap,82,111,83,96,96,88,120,85,140,91,147,101,145,114,128,116,102,115);
    patch('#12181a',82,110,103,112,144,110,143,118,115,120,86,117);
    patch('#899887',83,96,96,88,120,85,100,90,86,98,83,109);
    patch('#45544c',82,108,110,112,145,108,143,111,110,114,83,111);
    patch('#0a0c0d',105,113,108,106,116,104,122,106,125,113);
    g.fillStyle='#625f51';g.fillRect(108,113,15,4);g.fillStyle='#b4aa88';g.fillRect(119,113,2,4);
    var cloth=band(39,151,'#697970','#131a1c','#4b5655');
    patch(cloth,39,256,38,217,43,187,54,169,93,155,106,153,132,153,176,169,187,188,192,218,191,256);
    for(var side of [-1,1]){
      g.save();g.translate(115,0);g.scale(side,1);
      patch('#78827a',19,154,60,168,70,182,57,172,17,157);
      patch('#303d3d',25,157,60,166,56,174,21,164);
      patch('#5d6961',25,156,61,166,60,168,26,158);
      oval(29,161,2.5,2,0,'#ada178');
      patch('#0c1113',56,174,52,187,66,216,49,190);
      patch('#4d5754',41,173,8,178,5,181);
      patch('#626a5f',61,182,71,190,65,187);
      g.restore();
    }
    patch('#0a0c0c',90,157,94,146,131,146,141,157,130,165,105,166);
    patch(cloth,91,154,94,144,114,148,134,144,139,154,116,161);
    patch('#657169',93,144,115,147,134,143,134,145,114,149,93,146);
    return c;
  }
  function drawChair(t){
    var g=sceneCtx,c=state.chair,p=Math.min(1,c.time/(state.plus?9:13)),sway=Math.sin(t*3.4);
    g.save();
    g.fillStyle='#151a1b';g.fillRect(0,0,W,H);
    for(var i=0;i<6;i++){
      var x=7+(i%3)*76,y=47+Math.floor(i/3)*50;
      g.fillStyle='#050709';g.fillRect(x,y,73,49);
      g.drawImage(backdrops[i],x+4,y+4,64,39);
      g.fillStyle=state.plus&&i===c.cam&&Math.sin(t*9)>-.25?'#ddffffab':'#20333385';
      g.fillRect(x+4,y+4,64,39);
      g.fillStyle='#ffffff';g.font='bold 12px monospace';g.fillText('0'+(i+1),x+5,y+15);
      g.strokeStyle='#080b0d';g.lineWidth=3;g.beginPath();g.moveTo(x+50,y+47);
      g.bezierCurveTo(x+84,y+72,x+5,173,x+20,208);g.stroke();
    }
    g.fillStyle='#393434';g.fillRect(0,149,W,51);
    for(var k=0;k<9;k++){g.fillStyle=k%2?'#242220':'#48443e';g.fillRect(0,151+5*k,W,1);}
    var head=Art.bakePortrait('old_woman',Math.floor(t*4)%2);
    var nape=198-20*p;
    g.fillStyle='#080909';g.beginPath();g.moveTo(nape-15,134-21*p);
    g.bezierCurveTo(nape-26,150,nape-54,155,nape-44,187);
    g.lineTo(222,193);g.quadraticCurveTo(222,168,nape+15,133-21*p);g.fill();
    for(var strand=0;strand<8;strand++){
      var lock=nape+11+strand*1.4;
      g.strokeStyle=strand%3?'#252121':'#38332f';g.lineWidth=.8;
      g.beginPath();g.moveTo(lock-4,128-21*p);
      g.quadraticCurveTo(lock+6,150,lock+sway*3,168+strand*2);g.stroke();
    }
    g.save();g.translate(198-20*p,135-21*p+sway*3);g.rotate(-.18-p*.35);
    g.scale(.75+p*.55,.75+p*.55);g.drawImage(head,-45,-59,90,118);g.restore();
    if(!chairOperator)chairOperator=bakeOperator();
    g.drawImage(chairOperator,36,76+sway);
    g.fillStyle='#0d1011';g.fillRect(48,192,139,140);
    g.strokeStyle='#635f51';g.lineWidth=2;g.strokeRect(53,197,129,119);
    g.fillStyle='#817765';g.fillRect(50,192,135,1);
    g.fillStyle='#322c26';g.fillRect(56,199,123,31);
    for(var row=0;row<13;row++){
      g.fillStyle=row%2?'#393e38':'#29332d';g.fillRect(56,232+row*6,122,2);
    }
    for(var a=0;a<2;a++){
      g.save();g.translate(a?169:65,178+14*p+sway);g.scale(a?-1:1,1);g.rotate(-.25+.16*sway);
      var palm=g.createLinearGradient(-6,-22,6,4);
      palm.addColorStop(0,'#bbae94');palm.addColorStop(.46,'#756354');palm.addColorStop(1,'#40312e');
      g.beginPath();g.moveTo(-41,-14);g.bezierCurveTo(-36,-26,-17,-28,11,-16);
      g.lineTo(21,-6);g.lineTo(17,1);g.lineTo(-1,3);g.lineTo(-14,-12);g.quadraticCurveTo(-38,-16,-38,3);g.closePath();
      g.fillStyle=palm;g.fill();g.strokeStyle='#191511';g.lineWidth=1;g.stroke();
      var cloak=g.createLinearGradient(-45,0,-20,0);
      cloak.addColorStop(0,'#0c1112');cloak.addColorStop(.6,'#292824');cloak.addColorStop(1,'#090a0b');
      g.fillStyle=cloak;g.beginPath();g.moveTo(-24,-22);g.quadraticCurveTo(-47,-36,-48,23);
      g.lineTo(-46,55);g.lineTo(-30,25);g.lineTo(-19,-13);g.fill();
      g.strokeStyle='#43423a';g.beginPath();g.moveTo(-44,20);g.quadraticCurveTo(-39,-15,-28,-23);g.stroke();
      for(var j=3;j>=0;j--){
        var bend=Math.sin(t*3+j)*3,dx=j*6,dy=16+9*p+bend-[4,0,1,6][j];
        g.beginPath();g.moveTo(dx*.6-6,-12);g.lineTo(dx,-4);g.lineTo(dx+4,7+bend*.5);g.lineTo(dx+1,dy);
        g.lineCap='round';g.lineJoin='round';g.strokeStyle='#191514';g.lineWidth=7;g.stroke();
        g.strokeStyle='#796755';g.lineWidth=5;g.stroke();
        g.strokeStyle='#baa886';g.lineWidth=1.6;g.stroke();
        g.fillStyle='#43312a';g.fillRect(dx+1,7+bend*.5,5,1.4);
        g.fillStyle='#251d1b';g.fillRect(dx,dy-2,2.6,4);
      }
      g.restore();
    }
    g.fillStyle='#0c0c0b';g.fillRect(83,202,67,31);
    g.fillStyle='#b8b298';g.fillRect(85,204,61,26);
    g.fillStyle='#483c30';g.fillRect(88,215,3,3);g.fillRect(139,215,3,3);
    g.fillStyle='#121515';g.font='bold 21px monospace';g.textAlign='center';
    g.fillText(state.plus?'07':'0'+(c.cam+1),115,224);
    if(state.plus){
      // The switch labels are above the operator's head, outside its silhouette.
      for(var n=0;n<6;n++){
        var isBlink=n===c.cam&&Math.sin(t*9)>-.25;
        g.fillStyle=isBlink?'#fff':'#101619';g.fillRect(20+n*34,39,29,18);
        g.fillStyle=isBlink?'#151313':'#dfe3de';g.font='bold 13px monospace';g.fillText('0'+(n+1),35+n*34,53);
      }
    }
    g.fillStyle='#dfe3de';g.fillRect(18,34,204*(1-p),2);
    g.restore();
    Art.renderNightPass(sceneCtx,dom.ctx,outImg,{mode:'nvg',beamCx:120,beamCy:128,beamRadius:160,beamPower:1.25,ambient:.3,scanlines:true,time:t});
  }

  // --- RENDERING PIPELINE (60 FPS PER-PIXEL NVG / CRT VIA HORRORARTISANAL) ---
  function renderFrame() {
    if (!state || !sceneCtx || !outImg) return;
    var t = state.animTime;

    // 1. 3-Frame Lunging Jumpscare / 0.35s Camera-Snap Dread-Beat Override
    if (state.scare.active) {
      global.PosRonda?.hide();
      if (state.scare.phase === 'dread') {
        if (!state.scare.snapDrawn) {
          state.scare.snapDrawn = true;
          // Camera-snap to stark darkened close-up silhouette before vacuum silence breaks
          sceneCtx.fillStyle = '#030504';
          sceneCtx.fillRect(0, 0, W, H);
          var snapSp = Art.bakePortrait(state.scare.archetype || 'pocong', 0, { w: 96, h: 124 });
          sceneCtx.save();
          sceneCtx.globalAlpha = 0.76;
          sceneCtx.drawImage(snapSp, W * 0.5 - 78, H * 0.5 - 108, 156, 202);
          sceneCtx.restore();
          Art.renderNightPass(sceneCtx, dom.ctx, outImg, {
            mode: 'nvg',
            beamCx: W * 0.5,
            beamCy: H * 0.45,
            beamRadius: 112,
            beamPower: 0.72,
            ambient: 0.06,
            panic: 0.9,
            chromaShift: 2,
            scanlines: true,
            time: t
          });
        } else {
          // Hold stark freeze-frame with subtle dread darkening
          dom.ctx.fillStyle = 'rgba(2, 3, 2, 0.06)';
          dom.ctx.fillRect(0, 0, W, H);
        }
      } else {
        var prog = Math.min(1, state.scare.timer / 0.86);
        Art.drawLungingScare(dom.ctx, W, H, state.scare.archetype, prog);
      }
      return;
    }

    if(state.running&&(state.spool?.active||state.chair?.phase==='live')){
      if(!state.spool?.active&&global.PosRonda?.present(dom.canvas,{s:state,dawn:0,seat:backdrops}))return;
      if(state.spool?.active)drawSpool(t);else drawChair(t);
      global.PosRonda?.present(dom.canvas,{special:dom.canvas});
      return;
    }
    // 2. Jendela Pos Ronda First-Person View
    if (state.running && state.viewMode === 'window') {
      if(global.PosRonda?.present(dom.canvas,{s:state,dawn:0,stamp:drawWindowCloth}))return;
      renderGuardWindow(t);
      return;
    }

    // 3. Monitor Power-Off (Dark CRT tube reflection)
    if (state.running && !state.monitorOn) {
      if(global.PosRonda?.present(dom.canvas,{s:state,dawn:0,standby:true}))return;
      sceneCtx.fillStyle = '#030504';
      sceneCtx.fillRect(0, 0, W, H);
      Art.renderNightPass(sceneCtx, dom.ctx, outImg, {
        mode: 'crt',
        beamPower: 0.08,
        ambient: 0.04,
        time: t,
        scanlines: true
      });
      return;
    }

    // 4. Active CCTV Camera Scene (drawn to 240x360 offscreen, then NVG pass!)
    var camIdx = state.currentCam;
    var lFlash = CAMERAS[camIdx].outdoor ? state.lightningAlpha : state.lightningAlpha * 0.2;
    var dawn = state.running ? Math.max(0, (state.elapsed - (TOTAL_SHIFT_SECONDS - 22)) / 22) : 0;

    if(global.PosRonda?.available){
      sceneCtx.clearRect(0,0,W,H);
      drawTrackingTrace(sceneCtx,camIdx,t);
      drawAnalogArtifacts(sceneCtx,t,state.running&&state.anomaly.active&&state.anomaly.cam===camIdx,
        state.running&&state.gamelan.phase==='active');
      drawPlayback(sceneCtx);
      if(global.PosRonda.present(dom.canvas,{s:state,dawn:dawn,plate:drawPlaque,overlay:sceneCanvas})){
        retainFeed(camIdx);
        return;
      }
    }

    sceneCtx.drawImage(backdrops[camIdx], 0, 0);

    // Subtle pre-dawn indigo sky lift in final 22s
    if (dawn > 0) {
      sceneCtx.fillStyle = 'rgba(70, 110, 145, ' + (dawn * 0.28).toFixed(3) + ')';
      sceneCtx.fillRect(0, 0, W, 150);
    }

    // Dynamic per-camera environmental props & anomalies
    drawCameraDynamics(sceneCtx, camIdx, t, lFlash);
    drawPlaque(sceneCtx,camIdx,t);
    drawTrackingTrace(sceneCtx,camIdx,t);
    function drawTrackingTrace(sceneCtx,camIdx,t){
    var trace=state.pursuit.trace;
    if(trace&&trace.cam===camIdx&&trace.until>state.elapsed){
      var residual=trace.until-state.elapsed;
      sceneCtx.save();
      sceneCtx.globalAlpha=Math.min(.55,residual*.42);
      var image=Art.bakePortrait('shadow',Math.floor(t*3)%2,{w:96,h:124});
      var edge=trace.index%2?W-48:-26;
      // The silhouette breaks into horizontal bands as the tape loses tracking.
      for(var row=0;row<10;row++){
        var offset=Math.cos(trace.index+row*3+t*8)*residual*1.8;
        sceneCtx.drawImage(image,0,row*12,96,12,edge+offset,50+row*10,77,10);
      }
      sceneCtx.restore();
    }
    }

    // Draw 2-frame 6 FPS uncanny entities (Sosok Putih & Sosok Gelap)
    if (state.running) {
      if (state.stalker.active && state.stalker.cam === camIdx) {
        drawEntityPortrait(sceneCtx, state.stalker.kind, camIdx, state.stalker.stage, t);
      }
      if (state.prowler.active && state.prowler.cam === camIdx) {
        drawEntityPortrait(sceneCtx, state.prowler.kind, camIdx, 2, t);
      }
    }

    // Rain streaks on outdoor cameras + volumetric dust/mist specks in IR beam
    if (CAMERAS[camIdx].outdoor) {
      sceneCtx.strokeStyle = 'rgba(210, 238, 215, ' + (0.24 + lFlash * 0.3) + ')';
      sceneCtx.lineWidth = 1;
      sceneCtx.beginPath();
      for (var r = 0; r < 24; r++) {
        var rx = ((r * 43 + Math.floor(t * 88)) % (W + 18)) - 9;
        var ry = ((r * 37 + Math.floor(t * 205)) % H);
        sceneCtx.moveTo(rx, ry);
        sceneCtx.lineTo(rx - 2, ry + 11);
      }
      sceneCtx.stroke();
    }
    Art.updateAndDrawDust(sceneCtx, dustMotes, lastDt, t, W, H, 'rgba(215, 236, 218, 0.42)');

    // Compute dynamic lighting & chromatic aberration for Night-Vision pass
    var onAnomaly = state.running && state.anomaly.active && state.anomaly.cam === camIdx;
    var gamelanActive = state.running && state.gamelan.phase === 'active';
    var flashAmt = (state.floodFlashTimer > 0 ? Math.min(1, state.floodFlashTimer / 0.42) * 0.95 : 0) + lFlash * 0.52;
    var panicVal = state.running ? state.tension : 0.08;
    if (onAnomaly) panicVal = Math.max(panicVal, 0.45 + (state.anomaly.stareTimer / 3.5) * 0.55);
    if (gamelanActive) panicVal = 0.95;

    var chroma = 0;
    if (gamelanActive || (onAnomaly && state.anomaly.stareTimer > 1.4)) chroma = 2;
    else if (onAnomaly || panicVal > 0.62) chroma = 1;

    // Slight IR pan drift on live CCTV
    var beamX = W * 0.5 + Math.sin(t * 0.45) * 14;
    var beamY = 132 + Math.cos(t * 0.35) * 6;

    Art.renderNightPass(sceneCtx, dom.ctx, outImg, {
      mode: 'nvg',
      beamCx: beamX,
      beamCy: beamY,
      beamRadius: 158,
      beamPower: 1.24,
      ambient: 0.24 + dawn * 0.16,
      flash: flashAmt,
      darkBlind: state.darkBlind,
      panic: panicVal,
      chromaShift: chroma,
      scanlines: true,
      time: t
    });

    // Post-NVG analog tracking tear, anomaly interference bars & camera-switch snow burst
    drawAnalogArtifacts(dom.ctx, t, onAnomaly, gamelanActive);
    retainFeed(camIdx);
    drawPlayback(dom.ctx);
  }

  function drawPlayback(ctx){
    replayFault(ctx);
    var v=state.vhs;
    if(v.recording && state.elapsed<v.playUntil && !state.windowThreat.active && state.gamelan.phase==='idle') {
      ctx.save();
      ctx.globalAlpha=Math.min(1,(v.playUntil-state.elapsed)*3);
      ctx.drawImage(v.recording.still,0,41,W,178,8,116,69,51);
      ctx.fillStyle='#ded99c';ctx.font='bold 7px monospace';
      ctx.fillText('PLAY '+CAMERAS[v.recording.source].id,8,113);
      ctx.restore();
    }
  }

  function drawCameraDynamics(ctx, camIdx, t, lFlash) {
    var an = state.running && state.anomaly.active && state.anomaly.cam === camIdx ? state.anomaly : null;

    if (camIdx === 0) {
      // CAM 01: GERBANG KOMPLEK — Flickering streetlamp + closed or anomalous swinging gate
      var flicker = (Math.sin(t * 22) + Math.sin(t * 7.1)) > -1.45 ? 1 : 0.25;
      ctx.fillStyle = 'rgba(235, 255, 232, ' + (0.85 * flicker) + ')';
      ctx.fillRect(178, 46, 9, 3);

      ctx.save();
      ctx.translate(182,84);
      ctx.scale(1,2.4);
      var cone=ctx.createRadialGradient(0,-14,1,0,0,60);
      cone.addColorStop(0,'rgba(212,240,200,'+(.48*flicker)+')');
      cone.addColorStop(.5,'rgba(167,207,156,'+(.15*flicker)+')');
      cone.addColorStop(1,'rgba(126,179,123,0)');
      ctx.fillStyle=cone;ctx.fillRect(-60,-56,120,116);
      ctx.restore();

      // Abandoned patrol bicycle, one wheel still turning after the gate moves.
      ctx.save();ctx.translate(32,195);
      ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.ellipse(0,13,37,5,0,0,6.29);ctx.fill();
      for(var hub=-17;hub<=17;hub+=34){
        ctx.save();ctx.translate(hub,0);
        ctx.rotate(hub>0&&an&&an.kind==='gate_open'?an.age*3:.5);
        ctx.strokeStyle='#080e09';ctx.lineWidth=3;
        ctx.beginPath();ctx.arc(0,0,12,0,6.29);ctx.stroke();
        ctx.strokeStyle='#687665';ctx.lineWidth=.7;ctx.stroke();
        ctx.beginPath();
        for(var spoke=0;spoke<10;spoke++){
          ctx.moveTo(0,0);ctx.lineTo(11,0);ctx.rotate(Math.PI/5);
        }
        ctx.stroke();ctx.fillStyle='#b3bea0';ctx.fillRect(8,-1,3,2);ctx.restore();
      }
      ctx.strokeStyle='#556655';ctx.lineWidth=2;ctx.beginPath();
      ctx.moveTo(-17,0);ctx.lineTo(-3,1);ctx.lineTo(-9,-19);ctx.lineTo(-17,0);
      ctx.moveTo(-3,1);ctx.lineTo(11,-16);ctx.lineTo(17,0);
      ctx.moveTo(11,-16);ctx.lineTo(9,-22);ctx.lineTo(15,-24);ctx.stroke();
      ctx.fillStyle='#0b110b';ctx.fillRect(-14,-21,12,4);ctx.fillRect(-28,-15,17,2);
      ctx.fillStyle='#758169';ctx.fillRect(-1,4,6,2);ctx.restore();

      // Puddle reflection
      for(var rs=0;rs<20;rs++) {
        var drift=Math.sin(t*3.1+rs*13)*5;
        ctx.fillStyle = 'rgba(172,203,165,'+(.12*flicker+lFlash*.25)+')';
        ctx.fillRect(159+drift,179+rs*1.6,4+(rs%7)*2,.8);
      }

      if (an && an.kind === 'gate_open') {
        // ANOMALY: Center iron gate swung open + shadow silhouette slipping through
        var openAmt = Math.min(1, 0.45 + Math.sin(t * 1.4) * 0.1 + an.age * 0.06);
        var lw = Math.max(14, 38 * (1 - openAmt * 0.5));
        ctx.fillStyle = 'rgba(4, 8, 5, 0.85)';
        ctx.fillRect(66 + lw, 92, (174 - lw) - (66 + lw), 86);

        // Tall uncanny shadow figure framed inside the open gate
        var sp = Art.bakePortrait('shadow', Math.floor(t * 6) % 2, { w: 96, h: 124 });
        ctx.drawImage(sp, 94 + Math.sin(t * 2) * 3, 96, 52, 68);

        ctx.strokeStyle = '#0d140f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(66, 108); ctx.lineTo(66 + lw, 118);
        ctx.moveTo(66, 162); ctx.lineTo(66 + lw, 178);
        ctx.moveTo(174, 108); ctx.lineTo(174 - lw, 118);
        ctx.moveTo(174, 162); ctx.lineTo(174 - lw, 178);
        ctx.stroke();
      } else {
        // Locked iron gate bars
        ctx.strokeStyle = '#0b120d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (var gx = 74; gx < 172; gx += 10) {
          ctx.moveTo(gx, 92); ctx.lineTo(gx, 174);
        }
        ctx.moveTo(66, 108); ctx.lineTo(174, 108);
        ctx.moveTo(66, 162); ctx.lineTo(174, 162);
        ctx.stroke();
      }
    } else if (camIdx === 1) {
      // CAM 02: POHON BERINGIN — Swaying hanging aerial roots & banana fronds + incense wisp
      var wind = Math.sin(t * 1.4) * 5;
      ctx.strokeStyle = '#18261b';
      ctx.lineWidth = 2;
      var roots = [26, 46, 88, 112, 146, 174, 206];
      for (var ri = 0; ri < roots.length; ri++) {
        var rx = roots[ri];
        var len = 54 + (ri % 3) * 26;
        var sway = Math.sin(t * 1.8 + ri * 0.9) * (3 + (ri % 2) * 3);
        ctx.beginPath();
        ctx.moveTo(rx, 46);
        ctx.quadraticCurveTo(rx + sway * 0.5, 46 + len * 0.5, rx + sway, 46 + len);
        ctx.stroke();
      }

      // Banana tree cluster right side swaying
      var bx = 204 + wind * 0.5;
      ctx.strokeStyle = '#263c2b';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(204, 198); ctx.quadraticCurveTo(204 + wind * 0.3, 146, bx, 102); ctx.stroke();
      var angs = [-2.5, -1.8, -0.7, 0.15];
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#334f39';
      for (var a = 0; a < angs.length; a++) {
        var ang = angs[a] + wind * 0.015;
        ctx.beginPath();
        ctx.moveTo(bx, 102);
        ctx.quadraticCurveTo(bx + Math.cos(ang) * 24, 96 + Math.sin(ang) * 18, bx + Math.cos(ang) * 44, 114 + Math.sin(ang) * 32);
        ctx.stroke();
      }

      // Thin incense smoke rising from sesajen at root
      ctx.strokeStyle = 'rgba(215, 240, 220, 0.26)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(76, 194);
      ctx.quadraticCurveTo(76 + Math.sin(t * 2.2) * 6, 176, 76 + Math.cos(t * 1.6) * 8, 154);
      ctx.stroke();

      // Low ground mist
      ctx.fillStyle = 'rgba(180, 225, 188, 0.12)';
      ctx.beginPath();
      ctx.ellipse(120 + Math.sin(t * 0.5) * 22, 184, 110, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (camIdx === 2) {
      // CAM 03: GANG MAKAM / SUMUR TUA — Pulley rope & bucket (anomaly: rises by itself or figure leans out!)
      var bucketY = 128;
      if (an && an.kind === 'well_bucket') {
        bucketY = 132 - ((Math.sin(t * 1.6) * 0.5 + 0.5) * 48);
      }
      ctx.strokeStyle = '#738e78';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(120, 68); ctx.lineTo(120, bucketY);
      ctx.stroke();
      // Wooden bucket
      ctx.fillStyle = '#3e4d3f';
      ctx.fillRect(111, bucketY, 18, 15);
      ctx.strokeStyle = '#0d140f';
      ctx.strokeRect(111, bucketY, 18, 15);

      if (an && an.kind === 'well') {
        // Pale figure emerging from well shaft!
        var rise = Math.min(1, an.age * 0.35);
        var wf = Art.bakePortrait('kuntilanak', Math.floor(t * 6) % 2, { w: 96, h: 124 });
        ctx.save();
        ctx.beginPath(); ctx.rect(76, 62, 88, 86); ctx.clip();
        ctx.drawImage(wf, 92, 138 - rise * 48, 56, 72);
        ctx.restore();
      }
    } else if (camIdx === 3) {
      // CAM 04: LORONG BLOK C — Flickering corridor neon tube + swaying clothesline (jemuran)
      var flk = (Math.sin(t * 19) + Math.cos(t * 6.3)) > -1.3 ? 1 : 0.18;
      ctx.fillStyle = 'rgba(230, 255, 235, ' + (0.85 * flk) + ')';
      ctx.fillRect(104, 62, 32, 3);
      var glow = ctx.createRadialGradient(120, 68, 4, 120, 126, 78);
      glow.addColorStop(0, 'rgba(210, 250, 218, ' + (0.42 * flk) + ')');
      glow.addColorStop(1, 'rgba(120, 180, 135, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(40, 56, 160, 150);

      // Hanging kampung shirt swaying on clothesline across alley
      var sw = Math.sin(t * 1.9) * 4;
      ctx.strokeStyle = '#2d4032';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(46, 94); ctx.quadraticCurveTo(120, 104, 194, 90); ctx.stroke();
      ctx.fillStyle = '#536d58';
      ctx.beginPath();
      ctx.moveTo(64, 98); ctx.lineTo(84, 99); ctx.lineTo(84 + sw, 126); ctx.lineTo(64 + sw, 126);
      ctx.closePath(); ctx.fill();

      if (an && an.kind === 'face') {
        // ANOMALY: Pale face pressed near lens in Lorong Blok C!
        var fp = Art.bakePortrait('kuntilanak', Math.floor(t * 6) % 2, { w: 96, h: 124 });
        var jx = (Math.random() - 0.5) * 4;
        ctx.save();
        ctx.globalAlpha = Math.min(0.95, 0.52 + an.stareTimer * 0.18);
        ctx.drawImage(fp, 56 + jx, 66, 128, 164);
        ctx.restore();
      }
    } else if (camIdx === 4) {
      // CAM 05: TERAS RUMAH KOSONG — Wooden rocking chair (Kursi Goyang)
      var rocking = an && an.kind === 'chair';
      var rockAng = rocking ? Math.sin(t * 5.2) * 0.24 : Math.sin(t * 0.5) * 0.015;

      ctx.save();
      ctx.translate(148, 176);
      ctx.rotate(rockAng);
      // Contact shadow
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.beginPath(); ctx.ellipse(0, 14, 24, 5, 0, 0, Math.PI * 2); ctx.fill();
      // Rocking chair timber silhouette
      ctx.strokeStyle = '#6c7f68';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-22, 10); ctx.quadraticCurveTo(0, 18, 24, 8); // curved rocker
      ctx.moveTo(-14, 12); ctx.lineTo(-14, -42); // tall back post
      ctx.moveTo(14, 10); ctx.lineTo(14, -14);   // front leg
      ctx.moveTo(-14, -10); ctx.lineTo(18, -10); // seat
      ctx.moveTo(-14, -26); ctx.lineTo(14, -26); // armrest
      ctx.stroke();
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-14, -38); ctx.lineTo(-6, -38);
      ctx.moveTo(-14, -32); ctx.lineTo(-6, -32);
      ctx.stroke();

      // If anomaly active, uncanny seated silhouette rocks with the chair!
      if (rocking) {
        var sit = Art.bakePortrait('old_woman', Math.floor(t * 6) % 2, { w: 96, h: 124 });
        ctx.globalAlpha = 0.78;
        ctx.drawImage(sit, -26, -68, 52, 68);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    } else if (camIdx === 5) {
      // CAM 06: BELAKANG POS RONDA — Slight wind sway on kentongan & rear foliage
      if (state.kentonganFlashTimer > 0) {
        var kProg = 1 - (state.kentonganFlashTimer / 0.35);
        var vib = Math.sin(t * 65) * 2.5;
        ctx.fillStyle = '#9ac09f';
        ctx.fillRect(72 + vib, 92, 11, 34);
        ctx.fillStyle = '#090f0a';
        ctx.fillRect(76 + vib, 98, 3, 22);
        // Subtle acoustic shock ring expanding from hollow bamboo slit
        ctx.strokeStyle = 'rgba(186, 224, 190, ' + ((1 - kProg) * 0.45).toFixed(2) + ')';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(77 + vib, 109, 10 + kProg * 28, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Faint warm interior light leaking under rear Pos Ronda door/plank gap
      ctx.fillStyle = 'rgba(215, 235, 195, 0.22)';
      ctx.fillRect(8, 198, 70, 3);
      // An unseen visitor crosses the slit while the attendance sheet bears two names.
      if (state.patrol.seen === 63) {
        var foot = (t * 12) % 92;
        ctx.fillStyle = '#010401';
        ctx.fillRect(foot - 12, 198, 9, 3);
        ctx.fillRect(foot + 3, 198, 8, 3);
      }
    }
  }

  var steadyFeed=global.matchMedia('(prefers-reduced-motion: reduce)');
  function drawEntityPortrait(ctx, archetype, camIdx, stage, t) {
    // 2-frame 6 FPS uncanny stutter animation!
    var frame = Math.floor(t * 6) % 2;
    var sp = Art.bakePortrait(archetype, frame, { w: 96, h: 124 });

    // Per-camera grounded placement (framed cleanly above console deck y < 218!)
    var placements = {
      0: { x: 118, y: 128, scale: 0.54 }, // Gerbang
      1: { x: 132, y: 124, scale: 0.58 }, // Beringin
      2: { x: 120, y: 120, scale: 0.56 }, // Sumur
      3: { x: 120, y: 126, scale: 0.64 }, // Lorong
      4: { x: 124, y: 122, scale: 0.60 }, // Teras
      5: { x: 134, y: 118, scale: 0.80 }  // Belakang Pos (very close!)
    };
    var p = placements[camIdx] || { x: 120, y: 122, scale: 0.60 };
    if (stage === 3) p.scale = Math.min(0.84, p.scale + 0.14);

    var dark=archetype==='genderuwo'||archetype==='shadow';
    var bound=archetype==='pocong';
    var h=p.scale*(dark ? 188:174);
    var foot=[184,181,179,198,185,190][camIdx];
    if(dark && state.prowler.active)h*=1+Math.max(0,1-state.prowler.patience/12)*.19;
    var tremor=Math.sin(Math.floor(t*5)*6.93)*.8;
    var step=Math.sin(t*1.95);
    var near=stage===3?Math.max(0,1-state.stalker.stepTimer/8):0;
    var attention=dark?0:Math.min(1,state.pursuit.fixed*.45);
    // A moving subject crosses the fixed camera, then plants both feet
    // when it hears the operator. Bound visitors move by short lunges.
    var still=steadyFeed.matches||global.NightOptions?.still;
    var gait=still?0:t*(dark?4.6:3.5)+camIdx;
    var listening=dark?(still?Number(state.gamelan.phase!=='idle'):state.prowler.listenPose||0):0;
    var travel=still?0:(1-attention)*(dark?1-listening:.73);
    var loaded=Math.sin(gait)*travel;
    if(still){step=0;tremor=0}
    var neck=step*(2-attention*1.8)+(stage===3?7:1)-near*9;
    tremor*=1-attention;
    var drift=travel*Math.sin(gait*.33)*8;
    ctx.save();ctx.translate(p.x+drift,foot);ctx.scale(h/128,h/128);
    ctx.fillStyle='#020603be';ctx.beginPath();ctx.ellipse(0,0,23,3,0,0,Math.PI*2);ctx.fill();
    var heave=bound?Math.pow(Math.max(0,step),4)*9*travel:Math.abs(loaded)*2.1;
    if(!bound)for(var leg=-1;leg<=1;leg+=2){
      var lift=Math.max(0,leg*loaded),heel=leg*7,ankle=-4-9*lift;
      // Keep each shoe on a fixed patch of pavement until toe-off. The
      // swing interpolates between the previous and next contact points.
      var cycle=(gait/Math.PI+(leg<0?1:0))%2;
      var mid=gait-(cycle+.5)*Math.PI;
      var swing=Math.min(1,cycle);
      swing*=swing*(3-2*swing);
      var plant=Math.sin(mid*.33)*(1-swing)+Math.sin((mid+2*Math.PI)*.33)*swing;
      heel+=(travel*8*plant-drift)*128/h;
      ctx.strokeStyle=dark?'#101710':'#506451';ctx.lineWidth=6;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(leg*5,-52);ctx.lineTo(heel+leg*lift*6,-27-9*lift);
      ctx.lineTo(heel,ankle);ctx.stroke();
      ctx.fillStyle=dark?'#0b160d':'#778b70';
      ctx.beginPath();ctx.ellipse(heel,ankle+2,5,2.3,leg*.3*lift,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#040e06';ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(heel-4,ankle+3);ctx.lineTo(heel+4,ankle+4);ctx.stroke();
    }
    ctx.translate(loaded*1.7,-128-heave);
    // Loose camera lead. A fixed gaze gives it time to snag and drag the
    // cable. The pull starts exactly as signal power starts to drain.
    var focus=dark?0:state.pursuit.fixed;
    var snag=Math.min(1,Math.max(0,(focus-.8)/1.85));
    var tension=Math.min(1,Math.max(0,(focus-2.65)/.85));
    snag*=snag*(3-2*snag);
    tension*=tension*(3-2*tension);
    if(still){snag=focus>1?1:0;tension=focus>=3.5?1:0}
    var live=focus>=3.5;
    var tug=live&&!still?Math.sin((focus-3.5)*7)*2:0;
    var jackX=-32+13*tension+tug,jackY=21+26*tension;
    if(!dark){
      ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(-85,-225);
      ctx.bezierCurveTo(-108,-48,-58,jackY-14,jackX,jackY);
      ctx.quadraticCurveTo(jackX+19,jackY-13,-14,-230);
      ctx.strokeStyle='#070d09';ctx.lineWidth=3.4;ctx.stroke();
      ctx.strokeStyle='#617461';ctx.lineWidth=.7;ctx.stroke();
      ctx.fillStyle='#13211a';ctx.fillRect(jackX-5,jackY-5,9,7);
      ctx.fillStyle='#a3b18b';ctx.fillRect(jackX-5,jackY-5,9,1.3);
      if(bound&&snag>0){
        ctx.strokeStyle='#b1bb9e';ctx.lineWidth=2.3;
        ctx.beginPath();ctx.moveTo(-5,31);
        ctx.quadraticCurveTo(-14,42+9*(1-snag),-8+(jackX+8)*snag,36+(jackY-36)*snag);ctx.stroke();
      }
    }
    // Moving IR catches strips of the robe. All folds disappear when it turns sideways.
    var cloth=ctx.createLinearGradient(-20,0,20,0);
    cloth.addColorStop(0,dark?'#080f09':'#263426');cloth.addColorStop(.35,dark?'#1b271e':'#889984');
    cloth.addColorStop(.68,dark?'#060a07':'#465448');cloth.addColorStop(1,'#0b160c');
    ctx.fillStyle=cloth;ctx.beginPath();ctx.moveTo(neck-6,23);
    ctx.bezierCurveTo(-26,36,-13,48,-11,69);
    ctx.lineTo(bound?-5:-22,bound?121:108);
    for(var fold=0;fold<15;fold++)ctx.lineTo((fold-7)*(bound ? .82:3.1),(bound?125:dark?94:111)+Math.cos(fold*23+step)*3-Math.max(0,(fold-7)*loaded));
    ctx.lineTo(11,64);ctx.bezierCurveTo(18,44,23,34,neck+6,23);ctx.fill();
    ctx.save();ctx.clip();
    for(var crease=-7;crease<=7;crease++){
      ctx.strokeStyle=crease%2?'#09110872':'#7a897653';
      ctx.lineWidth=.4+Math.abs(Math.sin(crease))*1.3;
      ctx.beginPath();ctx.moveTo(neck+crease,23);
      ctx.quadraticCurveTo(crease*1.4,58,crease*2.6+step*2,129);ctx.stroke();
    }
    var fade=ctx.createLinearGradient(0,33,0,126);
    fade.addColorStop(0,'#121c1170');fade.addColorStop(.45,'#1c211924');fade.addColorStop(1,'#061207e6');
    ctx.fillStyle=fade;ctx.fillRect(-23,31,46,98);
    if(bound){
      ctx.strokeStyle='#131910';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(-15,66);ctx.lineTo(13,70);ctx.moveTo(-10,109);ctx.lineTo(9,107);ctx.stroke();
    }
    ctx.restore();
    if(!bound)for(var side=-1;side<=1;side+=2){
      var reach=side===-1?snag:0;
      var idleX=side*(20+step*3)+loaded*3;
      var idleY=82+side*6+side*loaded*7;
      var handX=idleX+(jackX-idleX)*reach-24*reach*(1-reach);
      var handY=idleY+(jackY+3-idleY)*reach;
      var elbowX=side*(17+20*reach+6*Math.sin(reach*Math.PI)-7*tension*reach);
      var elbowY=55+side*3+loaded*3-16*reach+19*tension*reach;
      // He cups an ear for the answering strike. Keep the other arm hanging.
      var cup=side===1?listening:0;
      if(cup){
        handX+=(neck+17-handX)*cup;
        handY+=(26-handY)*cup;
        elbowX+=17*cup;
        elbowY-=9*cup;
      }
      ctx.strokeStyle=dark?'#070c08':'#445246';ctx.lineWidth=6;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(side*12,36);ctx.lineTo(elbowX,elbowY);ctx.lineTo(handX,handY);ctx.stroke();
      ctx.strokeStyle=dark?'#314338':'#9dae99';ctx.lineWidth=1.1;
      ctx.beginPath();ctx.moveTo(elbowX-2,elbowY);ctx.lineTo(handX-2,handY);ctx.stroke();
      ctx.save();ctx.translate(handX,handY);ctx.rotate(reach*Math.PI+cup*2.8);
      ctx.fillStyle=dark?'#08150b':'#718369';ctx.fillRect(-3,-2,6,6);
      for(var digit=0;digit<4;digit++){
        var dx=(digit-1.5)*1.6;
        ctx.strokeStyle=cup>.55?'#718768':dark?'#060905':'#899985';ctx.lineWidth=1.2;
        var length=10+(still?0:Math.sin(t*2+digit)*2);
        ctx.beginPath();ctx.moveTo(dx,2);ctx.lineTo(dx*1.24,7);
        ctx.lineTo(dx*(1.7-reach*.84),length-5*tension*reach);ctx.stroke();
      }
      ctx.restore();
    }
    if(live&&!still){
      ctx.strokeStyle='#d0ebbf';ctx.lineWidth=.9;ctx.beginPath();
      for(var arc=0;arc<4;arc++){
        var spark=(focus*5+arc*.27)%1;
        ctx.moveTo(jackX-4,jackY-5);ctx.lineTo(jackX-4-spark*(arc+1)*3,jackY-6+spark*(arc-2)*6);
      }
      ctx.stroke();
    }
    ctx.translate(neck+tremor,28);
    ctx.rotate((bound ? .07*step:-.25+step*.15)-near*.56+attention*.42+listening*.82);
    ctx.drawImage(sp,-17,-32,34,44);
    if(!bound)for(var lock=0;lock<30;lock++){
      var x=(lock%2?-1:1)*(8+Math.sin(lock)*3);
      ctx.lineWidth=1;ctx.strokeStyle='#040803cc';ctx.beginPath();ctx.moveTo(x,-12);
      ctx.bezierCurveTo(x*1.4,0,x+2,16,x+step*3,12+lock*.73);ctx.stroke();
    }
    ctx.restore();
  }

  // One folded half, mirrored at the window centre. The resist-dyed pattern
  // is baked once so opening the curtain never redraws hundreds of petals.
  var windowCloth;
  function bakeWindowCloth(){
    var c=document.createElement('canvas');c.width=102;c.height=158;
    var g=c.getContext('2d');
    g.fillStyle='#64352a';g.fillRect(0,0,102,158);
    for(var y=0;y<180;y+=14)for(var x=(y%28?9:0);x<106;x+=18){
      g.save();g.translate(x,y);g.rotate(.15*Math.sin(x*.5));
      for(var n=0;n<4;n++){
        g.fillStyle='#241b19';g.beginPath();g.ellipse(3,3,4,2,.75,0,7);g.fill();
        g.strokeStyle='#a3744a';g.lineWidth=.72;g.stroke();
        g.fillStyle='#d4a96d';g.fillRect(2,2,1.5,1.5);g.rotate(Math.PI/2);
      }
      g.restore();
    }
    for(var thread=0;thread<158;thread+=2){
      g.fillStyle='#0b071523';g.fillRect(0,thread,102,1);
    }
    for(var f=0;f<102;f+=17){
      var tint=g.createLinearGradient(f,0,f+17,0);
      tint.addColorStop(0,'#08060be5');tint.addColorStop(.32,'#0c0a0a88');
      tint.addColorStop(.58,'#dca87020');tint.addColorStop(.84,'#27141588');tint.addColorStop(1,'#000000cf');
      g.fillStyle=tint;g.fillRect(f,0,17,158);
    }
    g.fillStyle='#301c17';g.fillRect(96,0,6,158);
    for(var seam=0;seam<158;seam+=4){
      g.fillStyle='#c69b6b';g.fillRect(97,seam,.8,2);g.fillRect(100,seam+1,.7,2);
    }
    return c;
  }
  function drawWindowCloth(g,side,cov){
    if(!windowCloth)windowCloth=bakeWindowCloth();
    g.save();g.translate(side<0?18:W-18,40);g.scale(-side,1);
    g.drawImage(windowCloth,102-cov,0,cov,158,0,0,cov,158);
    var wt=state.windowThreat;
    if(wt.active&&cov>42&&(wt.side===side||wt.second)){
      g.beginPath();g.rect(0,0,cov,158);g.clip();
      var still=steadyFeed.matches||global.NightOptions?.still;
      var knock=still?0:Math.min(1,state.knockShakeTimer*5);
      var slide=Math.min(1,wt.waitClosedTime/wt.requiredWait);
      var secondary=wt.side!==side;
      g.translate(secondary?46:67,77+(secondary?23:0)+slide*34-knock*6);
      g.rotate(secondary?-.29:.21);
      g.scale(1+knock*.15,1+knock*.15);
      var pressure=g.createRadialGradient(0,0,5,0,0,51);
      pressure.addColorStop(0,'#e5ad72c7');pressure.addColorStop(1,'#bf643500');
      g.fillStyle=pressure;g.fillRect(-51,-51,102,102);
      g.lineCap='round';
      var shadow=g.createLinearGradient(0,8,0,49);
      shadow.addColorStop(0,'#190d0bcc');shadow.addColorStop(1,'#190d0b00');
      g.fillStyle=shadow;
      g.beginPath();g.moveTo(-8,7);g.quadraticCurveTo(-6,22,-16,48);
      g.lineTo(10,47);g.lineTo(7,8);g.fill();
      for(var pass=0;pass<2;pass++){
        g.fillStyle=g.strokeStyle=pass?'#180c0bc9':'#36161577';
        g.beginPath();g.ellipse(0,3,pass?11:14,pass?15:19,-.21,0,7);g.fill();
        for(var finger=-2;finger<=2;finger++){
          var thumb=finger===-2;
          g.lineWidth=pass?4:7;
          g.beginPath();g.moveTo(finger*4,thumb?6:-5);
          g.quadraticCurveTo(finger*7,-15+Math.abs(finger),finger*8,thumb?-8:-35+Math.abs(finger)*4+knock*4);g.stroke();
        }
      }
    }
    g.restore();
  }
  function renderGuardWindow(t) {
    var ctx = sceneCtx;
    ctx.drawImage(windowBackdrop, 0, 0);

    var lFlash = state.lightningAlpha;
    if (lFlash > 0.05) {
      ctx.fillStyle = 'rgba(205, 224, 240, ' + (lFlash * 0.32) + ')';
      ctx.fillRect(18, 40, W - 36, 158);
    }

    // Outside entity pressing up to glass when windowThreat is active!
    if (state.windowThreat.active) {
      var wt = state.windowThreat;
      var sx = wt.side < 0 ? 68 : 172;
      var sp = Art.bakePortrait(wt.archetype || 'pocong', Math.floor(t * 6) % 2, { w: 96, h: 124 });
      ctx.save();
      ctx.beginPath(); ctx.rect(18, 40, W - 36, 158); ctx.clip();
      ctx.globalAlpha = state.curtainClosed ? 0.35 : 0.92;
      var jitter = state.knockShakeTimer > 0 ? (Math.random() - 0.5) * 4 : 0;
      var crowd=wt.second;
      if(crowd){
        ctx.save();
        ctx.translate(W-sx,122+4*Math.sin(t*1.7));ctx.rotate(wt.side*.29);
        ctx.globalAlpha*=.72;
        ctx.drawImage(Art.bakePortrait(crowd,Math.floor(t*4)%2,{w:96,h:124}),-34,-44,68,88);
        ctx.restore();
      }
      var lean=Math.min(1,wt.unprotectedTime/8);
      ctx.translate(sx+jitter,125);ctx.rotate(-wt.side*(.05+lean*.18));
      ctx.scale(1+lean*.18,1+lean*.18);
      ctx.drawImage(sp,-44,-57,88,114);
      ctx.restore();
    } else if (state.peripheralFakeTimer > 0) {
      // Psychological peripheral dart at window edge!
      var px = state.peripheralFakeSide < 0 ? 18 : W - 56;
      var ps = Art.bakePortrait('shadow', 0, { w: 96, h: 124 });
      ctx.save();
      ctx.beginPath(); ctx.rect(18, 40, W - 36, 158); ctx.clip();
      ctx.globalAlpha = 0.52;
      ctx.drawImage(ps, px, 88, 42, 54);
      ctx.restore();
    }

    // Condensation & cold palm handprint pressed beside face on outer glass!
    if (state.windowHandprintAlpha > 0.04) {
      var hx = state.windowHandprintSide < 0 ? 96 : 144;
      ctx.save();
      ctx.globalAlpha = state.windowHandprintAlpha * 0.32;
      ctx.fillStyle = '#b4c6d2';
      ctx.beginPath(); ctx.ellipse(hx, 144, 9, 12, 0, 0, Math.PI * 2); ctx.fill();
      for (var f = -2; f <= 2; f++) {
        ctx.fillRect(hx + f * 4.2 - 1.2, 121 + Math.abs(f) * 2.5, 2.5, 14);
      }
      ctx.restore();
    }

    // Raindrops trickling down glass pane
    ctx.strokeStyle = 'rgba(185, 206, 222, 0.38)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var d = 0; d < state.windowDrops.length; d++) {
      var dr = state.windowDrops[d];
      ctx.moveTo(dr.x, dr.y);
      ctx.lineTo(dr.x, dr.y + dr.len);
    }
    ctx.stroke();

    // Sliding batik cloth curtain (Gorden Pos Ronda)
    var draft=state.windowThreat.draftSide;
    if(draft&&!state.windowThreat.active&&state.gamelan.phase==='idle'&&state.curtainProgress<.1){
      var swell=steadyFeed.matches||global.NightOptions?.still?7:9+4*Math.sin(t*7);
      ctx.save();ctx.translate(draft<0?18:W-18,40);ctx.scale(-draft,1);
      for(var fold=0;fold<4;fold++){
        ctx.fillStyle=['#674839','#423225','#3a281e','#17100d'][fold];
        var curl=3+fold*2;
        ctx.beginPath();ctx.moveTo(curl,0);ctx.quadraticCurveTo(curl+2,74,curl+swell,158);
        ctx.lineTo(curl+swell-3,157);ctx.quadraticCurveTo(curl-1,79,curl-3,0);ctx.fill();
      }
      ctx.restore();
    }
    if (state.curtainProgress > 0.01) {
      var cov = (W - 36) * 0.5 * state.curtainProgress;
      drawWindowCloth(ctx,-1,cov);
      drawWindowCloth(ctx,1,cov);
    }

    // Wooden latch bolt indicator at bottom center of window frame (visible above compact deck!)
    var latched = state.curtainProgress > 0.65;
    ctx.fillStyle = '#3a3026';
    ctx.fillRect(102, 201, 36, 10);
    ctx.fillStyle = latched ? '#b89658' : '#584c40';
    ctx.fillRect(latched ? 114 : 104, 203, 16, 6);

    Art.renderNightPass(sceneCtx, dom.ctx, outImg, {
      mode: 'crt',
      beamCx: W * 0.5,
      beamCy: 128,
      beamRadius: 150,
      beamPower: 0.96,
      ambient: 0.32,
      flash: lFlash * 0.65,
      panic: state.tension,
      chromaShift: state.knockShakeTimer > 0 ? 2 : 0,
      scanlines: false,
      time: t
    });
  }

  function drawAnalogArtifacts(ctx, t, onAnomaly, gamelanActive) {
    // Rolling VHS horizontal tracking line
    var trackY = ((t * 42) % (H + 20)) - 10;
    ctx.fillStyle = 'rgba(180, 240, 195, 0.08)';
    ctx.fillRect(0, trackY, W, 6);
    ctx.fillStyle = 'rgba(220, 255, 228, 0.14)';
    ctx.fillRect(0, trackY + 2, W, 1);

    if (onAnomaly) {
      var intensity = Math.min(1, state.anomaly.stareTimer / 3.5);
      var bars = 2 + Math.floor(intensity * 5);
      for (var i = 0; i < bars; i++) {
        ctx.fillStyle = 'rgba(190, 245, 200, ' + (0.14 + intensity * 0.24) + ')';
        ctx.fillRect(0, Math.random() * H, W, 2 + Math.random() * 5);
      }
    }

    if (gamelanActive) {
      ctx.fillStyle = 'rgba(175, 24, 30, 0.20)';
      ctx.fillRect(0, 0, W, H);
    }

    // Crisp camera-switch / RF-reset snow burst
    if (state.switchStaticTimer > 0 || state.resettingTimer > 0) {
      var strength = state.resettingTimer > 0 ? 0.72 : Math.min(1, state.switchStaticTimer / 0.18);
      ctx.fillStyle = 'rgba(8, 14, 10, ' + (0.45 * strength) + ')';
      ctx.fillRect(0, 0, W, H);
      for (var s = 0; s < 110; s++) {
        var bx = Math.random() * W;
        var by = Math.random() * H;
        ctx.fillStyle = Math.random() > 0.35
          ? 'rgba(210, 245, 218, ' + (0.55 * strength) + ')'
          : 'rgba(4, 8, 5, ' + (0.7 * strength) + ')';
        ctx.fillRect(bx, by, 4 + Math.random() * 18, 1 + Math.random() * 2);
      }
      ctx.fillStyle = 'rgba(230, 255, 236, ' + (0.42 * strength) + ')';
      ctx.fillRect(0, Math.random() * H, W, 5);
    }
  }

  // --- 0.35s DREAD-BEAT -> 3-FRAME LUNGING JUMPSCARE -> GAME OVER ---
  function beginScare(causeKey, causeLabel, archetype) {
    if (!state || state.ended || state.scare.active) return;
    state.running = false;
    state.scare.active = true;
    state.scare.phase = 'dread';
    state.scare.timer = 0;
    state.scare.snapDrawn = false;
    state.scare.archetype = archetype || 'pocong';
    state.scare.causeKey = causeKey;
    state.scare.causeLabel = causeLabel;

    resetPointerHold();
    Audio.setCricketsSilent(true);
    Audio.setInterference(0);
    Audio.playDreadBeat();

    // Hide HUD clutter, modal & edge cues so the lunge fills the entire screen cleanly!
    dom.topHud.hidden = true;
    dom.controlDeck.hidden = true;
    dom.osdLayer.hidden = true;
    dom.windowHud.hidden = true;
    dom.poweroffLayer.hidden = true;
    dom.guideModal.hidden = true;
    dom.edgeLeft.classList.remove('active');
    dom.edgeRight.classList.remove('active');
    dom.edgeTop.classList.remove('active');
  }

  // Add a single incident after the outcome text, keeping the retry tip readable.
  function appendShiftRecord(lost) {
    const c=state.chapter, reel=state.spool;
    let line='';
    if(c?.done){
      line=c.saved?(lost?'Pak Agus melapor lewat HT. “Saya di pos. Penjaganya masih di layar, Pak. Gimana cara ngeluarinnya?”':
        'Pak Agus melepas ban putih. Di baliknya ada namamu, disulam benang hitam. “Buat besok. Saya sudah diganti.”'):
        'Di buku ronda, nama Agus dicoret. Tiap pergantian piket, HT masih minta dibukakan palang.';
    }else if(reel?.predicted){
      line='CAM 0'+(reel.mark+1)+' merekam Pak Agus ganti baju. Kemeja lamanya berjalan sendiri ke pos.';
    }else if(reel?.done&&!reel.saved){
      line='Pita yang gagal kau potong merekam lima menit berikutnya. Di kursimu duduk seorang anak berseragam ronda.';
    }else if(state.chair?.phase==='done'){
      line=state.chair.saved?'Kabel ketujuh berakhir di dalam sandaran kursimu.':'Di daftar piket ada tanda tangan kedua.';
    }
    if(line)dom.endPostscript.textContent+=' '+line;
  }

  function finishGameOver(causeKey, causeLabel) {
    if (!state || state.ended) return;
    state.ended = true;
    window.Malam?.end();
    state.running = false;
    clearRunTimers();
    if (Audio.cleanupForEnd) Audio.cleanupForEnd();
    else Audio.setTension(0.15);

    var survivedMins = Math.floor((state.elapsed / TOTAL_SHIFT_SECONDS) * TOTAL_SHIFT_MINUTES);
    var save = loadSave();
    if (state.extreme) {
      save.deathsExtreme += 1;
      if (survivedMins > save.bestMinutesExtreme) save.bestMinutesExtreme = survivedMins;
    } else {
      save.deaths += 1;
      if (survivedMins > save.bestMinutes) save.bestMinutes = survivedMins;
    }
    save.lastCause = causeLabel;
    writeSave(save);

    var descriptions = {
      anomaly_stare: 'kamu menatap gangguan layar terlalu lama. bayangan di monitor itu kini menempel di kelopak matamu.',
      anomaly_ignore: 'sinyal rusak dibiarkan merambat sampai semua kamera hanya menyorot satu wajah yang menatap balik.',
      gamelan: 'suara gamelan pelog menuntun sesuatu tepat ke cahaya crt yang belum padam.',
      window_early: 'gorden dilepas sebelum langkah di luar benar-benar pergi. kaca pos pecah dari luar.',
      window_ignore: 'ketukan di kaca berhenti... karena engsel jendela pos sudah terbuka pelan.'
    };
    var tips = {
      anomaly_stare: 'catatan piket: tekan reset rf begitu layar terganggu, jangan ditatap lebih dari 3 detik.',
      anomaly_ignore: 'catatan piket: cek kamera ber-led kuning dan tekan reset rf sebelum sinyal rusak total.',
      gamelan: 'catatan piket: segera padamkan crt dan diam setiap gamelan pelog atau kentongan jauh berbunyi.',
      window_early: 'catatan piket: tahan gorden & kunci pos sampai terdengar langkah kaki menjauh.',
      window_ignore: 'catatan piket: saat kaca diketuk, pindah ke jendela pos lalu tahan gorden & kunci.'
    };

    dom.endScreen.className = 'end-veil';
    dom.endStamp.textContent = (state.extreme ? 'JUMAT KLIWON • ' : 'LAPORAN POS 04 • ') + formatShiftTime(state.elapsed) + ' WIB';
    dom.endTitle.textContent = 'SHIFT GAGAL';
    dom.endDesc.textContent = descriptions[causeKey] || 'pos ronda 04 ditemukan kosong sebelum subuh.';
    dom.endStats.innerHTML =
      '<div>Laporan warga: <strong>'+state.watch.resolved+'</strong></div>'+
      '<div>Mode: <strong>' + (window.Malam?.easy ? 'Mudah' : state.extreme ? 'Jumat Kliwon' : 'Biasa') + '</strong></div>' +
      '<div>Bertahan: <strong>' + formatShiftTime(state.elapsed) + '</strong></div>' +
      '<div>Sorot / Kentongan: <strong>' + (state.stats.repelled + state.stats.kentonganRepelled) + '</strong></div>' +
      '<div>Anomali / Pos: <strong>' + (state.stats.anomaliesCleared + state.stats.knocksSurvived + state.stats.gamelanSurvived) + '</strong></div>';
    dom.endEndingsBar.hidden = true;
    dom.endPostscript.textContent = 'penyebab: ' + causeLabel.toLowerCase() + ' — ' + (tips[causeKey] || 'pantau led kamera & dengarkan ht.');
    appendShiftRecord(true);
    dom.btnRestart.className = 'btn-enter' + (state.extreme ? ' extreme' : '');
    dom.btnRestart.textContent = state.extreme ? 'ULANGI KLIWON' : 'ULANGI PIKET';
    dom.endScreen.hidden = false;
    refreshMetaStartScreen();
  }

  function triggerVictory() {
    if (!state || state.ended) return;
    state.ended = true;
    window.Malam?.end();
    state.running = false;
    clearRunTimers();
    if (Audio.cleanupForEnd) Audio.cleanupForEnd();
    else {
      Audio.setCricketsSilent(true);
      Audio.setInterference(0);
      Audio.setTension(0);
    }
    Audio.playDawnChime();
    Audio.haptic([50, 80, 100]);

    var totalHandled = state.stats.repelled + state.stats.kentonganRepelled + state.stats.anomaliesCleared + state.stats.knocksSurvived + state.stats.gamelanSurvived;
    var endingId = 'subuh_selamat';
    if (state.extreme) {
      endingId = 'jumat_kliwon';
    } else if (!state.hadBlackout && state.sanity >= 80 && totalHandled >= 5) {
      endingId = 'arsip_bersih';
    }

    var save = loadSave();
    if (state.extreme) {
      save.winsExtreme += 1;
      save.extremeWins = save.winsExtreme;
      save.bestMinutesExtreme = TOTAL_SHIFT_MINUTES;
    } else {
      save.wins += 1;
      save.bestMinutes = TOTAL_SHIFT_MINUTES;
    }
    if(state.watch.resolved>=3)endingId='arsip_warga';
    if (save.endings.indexOf(endingId) === -1) {
      save.endings.push(endingId);
    }
    writeSave(save);

    dom.topHud.hidden = true;
    dom.controlDeck.hidden = true;
    dom.osdLayer.hidden = true;
    dom.windowHud.hidden = true;
    dom.poweroffLayer.hidden = true;
    dom.guideModal.hidden = true;
    dom.edgeLeft.classList.remove('active');
    dom.edgeRight.classList.remove('active');
    dom.edgeTop.classList.remove('active');

    dom.endScreen.className = 'end-veil dawn victory';
    if (endingId === 'jumat_kliwon') {
      dom.endStamp.textContent = '05:00 WIB • MALAM JUMAT KLIWON SELESAI';
      dom.endTitle.textContent = 'PENJAGA KLIWON';
      dom.endDesc.textContent = 'fajar biru tipis menembus kabut pohon beringin. malam jumat kliwon di griya melati lewat tanpa satu pun yang masuk ke pos 04.';
      dom.endPostscript.textContent = 'pak rt di ht: "hebat... penjaga sebelum kamu cuma kuat sampai jam dua."';
    } else if (endingId === 'arsip_bersih') {
      dom.endStamp.textContent = '05:00 WIB • ARSIP SEMPURNA';
      dom.endTitle.textContent = 'MATA ELANG POS 04';
      dom.endDesc.textContent = 'semua kamera bertahan bersih tanpa blackout sampai azan subuh. di buku piket, kamu baru sadar tulisan mas agus bertanggal tiga tahun lalu.';
      dom.endPostscript.textContent = 'pos 01 sudah lama dibongkar warga... lalu siapa yang bicara di ht tadi malam?';
    } else {
      dom.endStamp.textContent = '05:00 WIB • KOMPLEKS GRIYA MELATI';
      dom.endTitle.textContent = 'SUBUH DI POS 04';
      dom.endDesc.textContent = 'hujan reda pelan di atap seng. semua layar cctv kembali hening dan suara azan subuh terdengar samar dari masjid gang sebelah.';
      dom.endPostscript.textContent = '"kerja bagus. malam nanti gilirannya masih sama."';
    }

    if(state.vhs.count>0) dom.endPostscript.textContent='di label kaset tertulis namamu. rekaman terakhir menampilkan pos dari dalam, diambil tepat di belakang kursimu.';
    if(endingId==='arsip_warga'){
      dom.endStamp.textContent='05:00 WIB • BERKAS WARGA';
      dom.endDesc.textContent='Kaset laporan sudah diputar tiga kali. Di setiap rekaman orang yang sama menunggu sampai kamera beralih, baru menyeberang ke pos.';
      dom.endTitle.textContent='LAPORAN TERAKHIR POS 01';
      dom.endPostscript.textContent='Pak RT membuka buku piket. “Mas, semua pelapor ini warga blok lama. Sejak kebakaran, tanahnya masih kosong.”';
    }
    appendShiftRecord(false);
    dom.endStats.innerHTML =
      '<div>Laporan warga: <strong>'+state.watch.resolved+'</strong></div>'+
      '<div>Mode: <strong>' + (window.Malam?.easy ? 'Mudah' : state.extreme ? 'Jumat Kliwon' : 'Biasa') + '</strong></div>' +
      '<div>Umpan VHS: <strong>'+state.vhs.count+'</strong></div>'+
      '<div>Sorot / Kentongan: <strong>' + (state.stats.repelled + state.stats.kentonganRepelled) + '</strong></div>' +
      '<div>Anomali RF: <strong>' + state.stats.anomaliesCleared + '</strong></div>' +
      '<div>Ronda lengkap: <strong>' + state.patrol.completed + 'x</strong></div>' +
      '<div>Tahan Pos: <strong>' + (state.stats.knocksSurvived + state.stats.gamelanSurvived) + 'x</strong></div>';

    dom.endEndingsBar.innerHTML = ENDING_META.map(function (em) {
      var ok = save.endings.indexOf(em.id) !== -1;
      return '<span class="ending-tag' + (ok ? ' unlocked' : '') + '">' + (ok ? '[OK] ' : '') + em.label + '</span>';
    }).join('');
    dom.endEndingsBar.hidden = false;

    dom.btnRestart.className = 'btn-enter dawn-btn';
    dom.btnRestart.textContent = 'SHIFT BERIKUTNYA';
    dom.endScreen.hidden = false;
    refreshMetaStartScreen();
  }

  // --- START / LOOP ---
  function startGame() {
    clearRunTimers();
    externalPaused = false;
    Audio.init();
    if (Audio.resetForRun) Audio.resetForRun();
    else {
      Audio.setPaused(false);
      Audio.setMonitorPower(true);
      Audio.setCricketsSilent(false);
      Audio.setInterference(0);
    }
    Audio.setTension(selectedExtreme ? 0.14 : 0.05);
    Audio.playPowerToggle(true);

    window.Malam?.begin();
    state = createInitialState(selectedExtreme);
    state.nightmare=!!window.Malam?.nightmare;
    state.plus=!!window.Malam?.plus;
    state.chair={phase:'waiting',time:0,cam:0,saved:false};
    state.chapter=window.Saksi.chapter();
    state.spool={active:false,done:false,age:0,seen:0,era:0,rare:Math.random()<.12||state.chapter.haunted};
    spoolKeys(false);
    window.Malam?.voice?.();
    state.running = true;
    state.switchStaticTimer = 0.24;
    lastTs = performance.now();

    dom.phoneShell.classList.toggle('extreme-mode', state.extreme);
    dom.startScreen.hidden = true;
    dom.endScreen.hidden = true;
    dom.guideModal.hidden = true;
    dom.topHud.hidden = false;
    dom.controlDeck.hidden = false;

    if (state.extreme) {
      Audio.playRadioSquelch(true);
      setTicker('pak rt: "malam jumat kliwon, pos 04. jangan lengah sampai subuh."', 'radio-eerie', 'HT PAK RT');
    } else {
      setTicker('Shift 00:00 dimulai. Pantau 6 kamera.', '', 'HT-04');
    }
    syncUI();
    renderFrame();
  }

  function loop(ts) {
    if (window.Malam?.frame && !window.Malam.frame(ts)) { rafId = requestAnimationFrame(loop); return; }
    var dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    lastDt = dt;

    if (state && !state.paused) {
      updateSimulation(dt);
      renderFrame();
    }
    rafId = requestAnimationFrame(loop);
  }

  // --- EVENTS & TACTILE POINTER CAPTURE ---
  function bindEvents() {
    dom.btnStart.addEventListener('click', startGame);
    dom.btnRestart.addEventListener('click', startGame);

    dom.btnModeToggle.addEventListener('click', function () {
      selectedExtreme = !selectedExtreme;
      refreshMetaStartScreen();
    });

    dom.camBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectCamera(parseInt(btn.getAttribute('data-cam'), 10));
      });
    });

    dom.btnFlood.addEventListener('click', triggerFloodlight);
    dom.btnKentongan.addEventListener('click', triggerKentongan);
    dom.btnReset.addEventListener('click', triggerResetSignal);
    dom.btnWindow.addEventListener('click', toggleWindowMode);
    dom.btnPower.addEventListener('click', toggleMonitorPower);

    // Tactile Hold-to-Lock (with setPointerCapture so screen shake never drops hold!)
    // A second finger cannot take over a hold. A cancellation leaves it latched.
    dom.btnCurtain.addEventListener('pointerdown', function (e) {
      if (!state || !state.running || state.viewMode !== 'window'||curtainPointerId!==null||state.paused||state.ended) return;
      e.preventDefault();
      curtainPointerId = e.pointerId;
      curtainHoldStart = performance.now();
      try { dom.btnCurtain.setPointerCapture(e.pointerId); } catch (err) {}
      if (!state.curtainClosed) {
        setCurtainClosed(true, false);
      } else {
        // Already toggled closed: quick tap will open on release
        curtainHoldStart = -1;
      }
    });

    var handleCurtainUp = function (e) {
      if (curtainPointerId === null || e.pointerId !== curtainPointerId) return;
      curtainPointerId = null;
      try { dom.btnCurtain.releasePointerCapture(e.pointerId); } catch (err) {}
      if(e.type!=='pointerup')return;
      if (!state || !state.running || state.viewMode !== 'window') return;

      if (curtainHoldStart === -1) {
        setCurtainClosed(false, false);
      } else {
        var heldMs = performance.now() - curtainHoldStart;
        // If held > 260ms, releasing opens curtain; quick tap (<260ms) keeps it latched!
        if (heldMs > 260) {
          setCurtainClosed(false, true);
        }
      }
    };
    dom.btnCurtain.addEventListener('pointerup', handleCurtainUp);
    dom.btnCurtain.addEventListener('pointercancel', handleCurtainUp);
    dom.btnCurtain.addEventListener('lostpointercapture', handleCurtainUp);

    dom.watch=document.getElementById('watch-report');
    dom.watchCaption=document.getElementById('watch-caption');
    dom.watch.addEventListener('click',function(e){
      if(e.target.dataset.report!==undefined)reportWatch(Number(e.target.dataset.report));
    });
    dom.vhsDecoy=document.getElementById('vhs-decoy');
    dom.vhsDecoy.addEventListener('click',useDecoy);
    dom.btnGuide.addEventListener('click', function () {
      if (state && state.running && !state.ended) {
        resetPointerHold();
        state.paused = true;
        Audio.setPaused(true);
        Audio.haptic(14);
        dom.guideModal.hidden = false;
      }
    });

    dom.btnCloseGuide.addEventListener('click', function () {
      dom.guideModal.hidden = true;
      if (state && state.running && !state.ended && !externalPaused) {
        state.paused = false;
        Audio.setPaused(false);
        lastTs = performance.now();
      }
    });

    dom.btnMute.addEventListener('click', function () {
      Audio.init();
      var muted = Audio.setMuted(!Audio.getMuted());
      dom.btnMute.classList.toggle('muted', muted);
      dom.icoSoundOn.hidden = muted;
      dom.icoSoundOff.hidden = !muted;
      var save = loadSave();
      save.muted = muted;
      writeSave(save);
    });

    // Desktop keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      if (!state || !state.running || state.ended || state.scare.active) return;
      var k = e.key.toLowerCase();
      if (k === 'escape') {
        if (!dom.guideModal.hidden) {
          dom.btnCloseGuide.click();
        } else if (!state.paused) {
          dom.btnGuide.click();
        }
        return;
      }
      if (state.paused) return;
      if (k >= '1' && k <= '6') selectCamera(parseInt(k, 10) - 1);
      else if (k === 'f') triggerFloodlight();
      else if (k === 'k' && state.viewMode === 'cctv') triggerKentongan();
      else if (k === 'r') triggerResetSignal();
      else if (k === 'w') toggleWindowMode();
      else if (k === 'p' || k === 'm') toggleMonitorPower();
      else if ((k === ' ' || k === 'g') && state.viewMode === 'window') {
        e.preventDefault();
        setCurtainClosed(!state.curtainClosed, false);
      }
    });

    // Meta-Horror tab switch reaction
    document.addEventListener('visibilitychange', function () {
      if (!state || !state.running || state.ended) return;
      if (document.hidden) {
        resetPointerHold();
        state.wasHidden = true;
        state.paused = true;
        Audio.setPaused(true);
        document.title = Math.random() < 0.5 ? 'jangan tinggalin pos...' : 'ada yang di kaca pos';
      } else if (state.wasHidden) {
        state.wasHidden = false;
        document.title = baseTitle;
        if (dom.guideModal.hidden && !externalPaused) {
          state.paused = false;
          Audio.setPaused(false);
          lastTs = performance.now();
        }
        Audio.playWhisper();
        Audio.playStaticBurst(0.24, 0.2);
        state.switchStaticTimer = 0.4;
        setTicker('kamu sempat mengalihkan pandangan dari layar... sesuatu ikut mendekat.', 'warn');
      }
    });

    // WarungIndie.com parent iframe mute / pause hooks
    if (global.WarungIndieSDK && typeof global.WarungIndieSDK.onParentCommand === 'function') {
      global.WarungIndieSDK.onParentCommand('mute', function (shouldMute) {
        var muted = Audio.setMuted(!!shouldMute);
        if (dom.btnMute) dom.btnMute.classList.toggle('muted', muted);
        if (dom.icoSoundOn) dom.icoSoundOn.hidden = muted;
        if (dom.icoSoundOff) dom.icoSoundOff.hidden = !muted;
      });
      global.WarungIndieSDK.onParentCommand('pause', function (shouldPause) {
        if (externalPaused === shouldPause) return;
        externalPaused = shouldPause;
        if (!state || !state.running || state.ended) return;
        if (externalPaused) {
          resetPointerHold();
          state.paused = true;
          Audio.setPaused(true);
        } else if (dom.guideModal.hidden && !document.hidden) {
          state.paused = false;
          Audio.setPaused(false);
          lastTs = performance.now();
        }
      });
    }
  }

  // --- BOOT ---
  function boot() {
    cacheDom();
    bakeAllBackdrops();
    bindEvents();

    var save = loadSave();
    if (save.muted) {
      Audio.setMuted(true);
      dom.btnMute.classList.add('muted');
      dom.icoSoundOn.hidden = true;
      dom.icoSoundOff.hidden = false;
    }

    refreshMetaStartScreen();
    state = createInitialState(false);

    // Expose read-only / QA inspection hook for automated visual verification
    global.__POS_DEBUG = {
      getState: function () { return state; },
      spawnEntityOnCurrentCam: function (kind) {
        if (!state || !state.running) return;
        state.stalker.active = true;
        state.stalker.kind = kind || 'pocong';
        state.stalker.stage = 3;
        state.stalker.cam = state.currentCam;
        state.stalker.stepTimer = 25;
        syncUI();
      },
      spawnWindowThreat: function (side, arch) {
        if (!state || !state.running) return;
        startWindowThreat(side || -1, true, arch || 'pocong');
        state.viewMode = 'window';
        syncUI();
      },
      triggerScarePreview: function (arch) {
        if (!state) return;
        beginScare('window_ignore', 'Ketukan Kaca Pos Diabaikan', arch || 'pocong');
      }
    };

    lastTs = performance.now();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
