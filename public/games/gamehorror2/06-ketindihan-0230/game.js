/* ============================================================================
   KETINDIHAN 02:30 — 10x Loop Artisanal Sleep Paralysis Horror Engine
   - Full-bleed 240x380 pixelated upward-angled bedroom lying flat on mattress
   - Pre-baked damp plaster, teak doorway, louvered window, ceiling fan, bedside
     glowing crimson 02:30 alarm clock, and blanket-covered knees/feet
   - 2-frame 6 FPS uncanny HorrorArtisanal portraits crawling Doorway -> Foot of
     Bed -> Knees -> Chest + 3-frame lunging jumpscare with 0.35s dread-beat
   - Risk-reward Sleep Paralysis loop: GERAK JARI (motor nerve wake-up),
     PEJAMKAN MATA (hold w/ setPointerCapture), ATUR NAPAS (BPM / oxygen / crush)
   - Preserves ketindihan_0230_v1 localStorage schema for Anthology Hub
   ============================================================================ */
(function (W) {
  'use strict';

  var M = Math;
  var HA = W.HorrorArtisanal;
  var clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var pad2 = function (n) { return n < 10 ? '0' + n : '' + n; };
  var realClock = function () { var d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };

  var VW = 240;
  var VH = 380;
  var PAN_W = 300;
  var PAN_H = 380;
  var STORE = 'ketindihan_0230_v1';

  // ==========================================================================
  // PERSISTENT RECORD (100% compatible with Anthology Hub & hub-epilogue.js)
  // ==========================================================================
  function loadRec() {
    try {
      var raw = localStorage.getItem(STORE);
      if (raw) {
        var o = JSON.parse(raw);
        if (!o.endings) o.endings = { calm: false, scarred: false, falseAwake: false };
        if (typeof o.endings.falseAwake !== 'boolean') o.endings.falseAwake = false;
        if (typeof o.hardMode !== 'boolean') o.hardMode = false;
        if (typeof o.hardEscapes !== 'number') o.hardEscapes = 0;
        if (typeof o.muted !== 'boolean') o.muted = false;
        if (typeof o.deaths !== 'number') o.deaths = 0;
        if (typeof o.escapes !== 'number') o.escapes = 0;
        if (typeof o.bestMin !== 'number') o.bestMin = 0;
        return o;
      }
    } catch (e) {}
    return {
      deaths: 0,
      escapes: 0,
      hardEscapes: 0,
      lastCause: '',
      bestMin: 0,
      hardMode: false,
      muted: false,
      endings: { calm: false, scarred: false, falseAwake: false }
    };
  }

  function saveRec(r) {
    try { localStorage.setItem(STORE, JSON.stringify(r)); } catch (e) {}
  }

  var rec = loadRec();

  // ==========================================================================
  // DOM REFERENCES
  // ==========================================================================
  var $ = function (id) { return document.getElementById(id); };
  var E = {
    shell: $('phone-shell'),
    canvas: $('bedroom-canvas'),
    edgeL: $('edge-left'),
    edgeR: $('edge-right'),
    edgeT: $('edge-top'),
    edgeChest: $('edge-chest'),

    hudTop: $('hud-top'),
    hudClock: $('hud-clock'),
    hudZone: $('hud-zone'),
    hudMicDot: $('hud-mic-dot'),
    hudBpm: $('hud-bpm'),
    btnMute: $('btn-mute'),
    icoSoundOn: $('ico-sound-on'),
    icoSoundOff: $('ico-sound-off'),
    btnPause: $('btn-pause'),

    vitalStrip: $('vital-strip'),
    barNerve: $('bar-nerve'),
    valNerve: $('val-nerve'),
    barO2: $('bar-o2'),
    valO2: $('val-o2'),
    chestRow: $('chest-row'),
    barChest: $('bar-chest'),
    valChest: $('val-chest'),

    btnLeft: $('btn-glance-left'),
    btnRight: $('btn-glance-right'),
    btnGyroRecenter: $('btn-gyro-recenter'),
    breathGuide: $('breath-guide'),
    breathRing: $('breath-ring'),
    breathDots: document.querySelectorAll('#breath-dots i'),
    breathGuideTxt: $('breath-guide-txt'),
    eyesCaption: $('eyes-caption'),
    caption: $('room-caption'),

    deck: $('controls-deck'),
    btnFinger: $('btn-finger'),
    fingerSub: $('finger-sub'),
    fingerBar: $('finger-bar'),
    btnEyes: $('btn-eyes'),
    eyesLabel: $('eyes-label'),
    eyesSub: $('eyes-sub'),
    btnBreath: $('btn-breath'),
    breathSub: $('breath-sub'),

    startScreen: $('screen-start'),
    btnHard: $('btn-hard-mode'),
    hardLbl: $('hard-chip-lbl'),
    btnMic: $('btn-mic-toggle'),
    micLbl: $('mic-chip-lbl'),
    btnGyro: $('btn-gyro-toggle'),
    gyroLbl: $('gyro-chip-lbl'),
    startClockLbl: $('start-clock-label'),
    retMemory: $('returning-memory'),
    btnStart: $('btn-start'),

    modalPause: $('modal-pause'),
    btnResume: $('btn-resume'),
    btnQuit: $('btn-quit'),

    overlayMeta: $('overlay-meta'),
    metaMsg: $('meta-message'),
    btnMetaClose: $('btn-meta-dismiss'),

    overScreen: $('screen-gameover'),
    goTime: $('go-time'),
    goCause: $('go-cause'),
    goTip: $('go-tip'),
    goStats: $('go-stats'),
    btnRetry: $('btn-retry'),

    winScreen: $('screen-victory'),
    vicKicker: $('vic-kicker'),
    vicTitle: $('vic-title'),
    vicDesc: $('vic-desc'),
    vicEndingsBar: $('vic-endings-bar'),
    vicStats: $('vic-stats'),
    btnReplay: $('btn-replay')
  };

  var ctx = E.canvas.getContext('2d', { alpha: false });
  var sceneCanvas = document.createElement('canvas');
  sceneCanvas.width = VW;
  sceneCanvas.height = VH;
  var sctx = sceneCanvas.getContext('2d', { alpha: false, willReadFrequently: true });
  var outImg = ctx.createImageData(VW, VH);
  window.HorrorArtisanal?.fitCamera?.(sctx,ctx,outImg);

  var audio = W.KetindihanAudio ? W.KetindihanAudio() : null;
  var mic = W.HorrorMic ? W.HorrorMic.create() : null;
  var gyro = W.HorrorGyro ? W.HorrorGyro.create({ maxDeg: 26, deadzone: 1.8, smooth: 0.2 }) : null;

  // ==========================================================================
  // NARRATIVE FRAGMENTS & DEATH CAUSES (Authentic Lowercase Indonesian)
  // ==========================================================================
  var CAUSES = {
    chest: {
      name: 'beban di dada',
      desc: 'beban dingin itu menekan tulang rusukmu sampai napas terakhir habis. di atas wajahmu, bayangan itu cuma diam menunggu.',
      tip: 'saat dada ditindih dan per kasur berderit, tahan pejamkan mata lalu tap atur napas pelan 3 kali berirama.'
    },
    stare: {
      name: 'tatapan di ujung kasur',
      desc: 'kamu bergerak saat dia sedang menatap lurus ke matamu. dalam sekejap, lututnya sudah di atas dadamu dan suaramu tak pernah keluar.',
      tip: 'saat kipas melambat dan jangkrik mendadak diam, tahan pejamkan mata dan jangan gerakkan jari dulu.'
    },
    window: {
      name: 'celah jendela',
      desc: 'kamu terlalu lama melirik ke arah kisi-kisi jendela. wajah pucat di balik kaca ikut menempel semakin dekat sampai dinginnya menembus kamar.',
      tip: 'kalau kaca jendela diketuk, jangan ditatap. alihkan pandangan ke kanan atau pejamkan mata sebentar.'
    },
    oxygen: {
      name: 'kehabisan napas',
      desc: 'matamu terlalu lama terpejam tanpa sempat menarik udara. ruang kamar menyempit jadi titik gelap, lalu kasur terasa tenggelam.',
      tip: 'buka mata begitu tatapannya menjauh dan tap atur napas untuk mengisi ulang udara.'
    },
    panic: {
      name: 'detak jantung sendiri',
      desc: 'jantungmu memukul dada terlalu cepat. telinga berdenging kencang, pandangan menghitam, dan tubuhmu tak pernah sempat bangun.',
      tip: 'hindari menekan tombol terburu-buru. atur napas pelan untuk menurunkan bpm sebelum melanjutkan gerak jari.'
    }
  };

  var THOUGHTS = [
    { at: 2,  txt: '02:30. pesan nenek terngiang. “gerakkan satu jari. kalau jangkrik diam, pejamkan mata.”' },
    { at: 14, txt: 'kipas angin di atas terus berputar pelan. ujung selimutmu terasa ditarik.' },
    { at: 28, txt: 'dari balik pintu, suara nenek menghitung jarimu. satu, dua, tiga... enam.' },
    { at: 44, txt: 'kamar belakang rumah nenek ini selalu dingin setiap lewat jam dua.' },
    { at: 62, txt: 'per kasur berderit tipis di dekat kakimu. padahal pintunya terkunci dari dalam.' },
    { at: 82, txt: 'bau kamper dan tanah basah tercium semakin dekat dari ujung selimut.' },
    { at: 102, txt: 'dulu nenek pernah bilang... kalau terbangun jam segini, cukup gerakkan ujung jari dulu.' }
  ];

  // ==========================================================================
  // LOOP 1 & 2: PRE-BAKED PROCEDURAL SURFACES & MULTI-FRAME PORTRAITS
  // ==========================================================================
  var panoCanvas = document.createElement('canvas');
  panoCanvas.width = PAN_W;
  panoCanvas.height = PAN_H;
  var pctx = panoCanvas.getContext('2d', { alpha: false });

  var texBlanket = null;
  var sprites = {};
  var dustMotes = HA ? HA.createDustMotes(26, VW, VH) : [];
  var rainDrops = [];
  for (var ri = 0; ri < 18; ri++) {
    rainDrops.push({
      x: (ri * 13 + 5) % 62,
      y: (ri * 29) % 138,
      len: 7 + (ri % 3) * 4,
      spd: 65 + (ri % 4) * 20
    });
  }

  function bakeBedroomPanorama() {
    // 1. Damp Indonesian bedroom plaster walls & upward-angled ceiling
    var wallTex = HA ? HA.bakeSurface(PAN_W, PAN_H, 'plaster', 17) : null;
    if (wallTex) {
      pctx.drawImage(wallTex, 0, 0);
    } else {
      pctx.fillStyle = '#3a3834';
      pctx.fillRect(0, 0, PAN_W, PAN_H);
    }

    // Ceiling plane (top y: 0..104) with soft moonlit ceiling bounce & perspective rafters
    pctx.fillStyle = 'rgba(26, 30, 38, 0.34)';
    pctx.fillRect(0, 0, PAN_W, 104);

    // Perspective wooden ceiling joists converging toward far wall
    pctx.strokeStyle = '#24201c';
    pctx.lineWidth = 4;
    var rafters = [
      [18, 0, 56, 104],
      [96, 0, 114, 104],
      [204, 0, 186, 104],
      [282, 0, 244, 104]
    ];
    for (var i = 0; i < rafters.length; i++) {
      pctx.beginPath();
      pctx.moveTo(rafters[i][0], rafters[i][1]);
      pctx.lineTo(rafters[i][2], rafters[i][3]);
      pctx.stroke();
    }

    // Ceiling cornice molding & damp corner water stain
    pctx.fillStyle = '#36302a';
    pctx.fillRect(0, 100, PAN_W, 5);
    pctx.fillStyle = 'rgba(14, 16, 18, 0.42)';
    pctx.beginPath();
    pctx.ellipse(215, 78, 38, 14, -0.1, 0, M.PI * 2);
    pctx.fill();

    // Subtle wall corner lines (left wall / far wall / right wall)
    pctx.strokeStyle = 'rgba(10, 10, 14, 0.58)';
    pctx.lineWidth = 2;
    pctx.beginPath();
    pctx.moveTo(86, 104); pctx.lineTo(78, 304);
    pctx.moveTo(214, 104); pctx.lineTo(222, 304);
    pctx.stroke();

    // Floor / baseboard strip (far bedroom floor visible past foot of mattress)
    pctx.fillStyle = '#1a1918';
    pctx.fillRect(0, 294, PAN_W, 86);
    pctx.fillStyle = '#2a2622';
    pctx.fillRect(0, 292, PAN_W, 4);

    // ---- LEFT ZONE: MOONLIT LOUVERED WINDOW (JENDELA KREPYAK / NAKO) ----
    var woodTex = HA ? HA.bakeSurface(80, 150, 'wood', 31) : null;
    pctx.fillStyle = '#261d16';
    pctx.fillRect(10, 118, 68, 144);
    // Night sky glass recessed behind wooden slats
    pctx.fillStyle = '#24354c';
    pctx.fillRect(16, 124, 56, 132);
    pctx.strokeStyle = '#140f0b';
    pctx.lineWidth = 2;
    pctx.strokeRect(10, 118, 68, 144);

    // Small antique wall clock beside window (x: 96, y: 146)
    pctx.fillStyle = '#281d14';
    pctx.fillRect(88, 128, 18, 42);
    pctx.strokeStyle = '#120c08';
    pctx.lineWidth = 1;
    pctx.strokeRect(88, 128, 18, 42);
    pctx.fillStyle = '#8b8374';
    pctx.beginPath();
    pctx.arc(97, 140, 6.5, 0, M.PI * 2);
    pctx.fill();
    pctx.fillStyle = '#0c0b0a';
    pctx.fillRect(91, 150, 12, 16);

    // ---- CENTER ZONE: DARK BEDROOM DOORWAY (STRAIGHT PAST FOOT OF BED) ----
    pctx.fillStyle = '#241a13';
    pctx.fillRect(116, 120, 68, 174);
    pctx.strokeStyle = '#110c08';
    pctx.lineWidth = 2;
    pctx.strokeRect(116, 120, 68, 174);

    // Dark corridor interior opening inside doorway
    pctx.fillStyle = '#06070a';
    pctx.fillRect(122, 126, 56, 168);

    // Half-ajar teak bedroom door leaf on left inside frame
    if (woodTex) {
      pctx.save();
      pctx.beginPath();
      pctx.moveTo(122, 126);
      pctx.lineTo(138, 132);
      pctx.lineTo(138, 288);
      pctx.lineTo(122, 294);
      pctx.closePath();
      pctx.clip();
      pctx.drawImage(woodTex, 118, 126);
      pctx.restore();
    }
    pctx.strokeStyle = '#120d09';
    pctx.lineWidth = 1;
    pctx.strokeRect(122, 126, 16, 162);

    // Light switch plate to the right of doorway
    pctx.fillStyle = '#7e786c';
    pctx.fillRect(191, 188, 8, 13);
    pctx.fillStyle = '#4e4a42';
    pctx.fillRect(193, 191, 4, 6);

    // ---- RIGHT ZONE: ANTIQUE TEAK WARDROBE + BEDSIDE NIGHTSTAND ----
    pctx.fillStyle = '#291d15';
    pctx.fillRect(222, 114, 70, 180);
    if (woodTex) {
      pctx.save();
      pctx.globalAlpha = 0.72;
      pctx.drawImage(woodTex, 224, 116, 66, 176);
      pctx.restore();
    }
    pctx.strokeStyle = '#120c08';
    pctx.lineWidth = 2;
    pctx.strokeRect(222, 114, 70, 180);
    // Wardrobe double-door seam & carved panels
    pctx.fillStyle = '#050507';
    pctx.fillRect(255, 118, 4, 172);
    pctx.strokeStyle = '#18110c';
    pctx.lineWidth = 1;
    pctx.strokeRect(228, 124, 24, 112);
    pctx.strokeRect(262, 124, 24, 112);

    // Bedside wooden nightstand in right foreground (holds glowing crimson 02:30 clock!)
    pctx.fillStyle = '#261b13';
    pctx.fillRect(208, 246, 78, 58);
    pctx.fillStyle = '#36271c';
    pctx.fillRect(204, 242, 84, 7);
    pctx.strokeStyle = '#120c08';
    pctx.lineWidth = 1.5;
    pctx.strokeRect(208, 249, 78, 55);
    // Nightstand drawer & brass pull
    pctx.strokeRect(214, 256, 66, 18);
    pctx.fillStyle = '#8b7346';
    pctx.fillRect(242, 263, 10, 3);

    // Small black digital alarm clock casing sitting cleanly on nightstand (digits rendered dynamically!)
    pctx.fillStyle = '#0e0e11';
    pctx.fillRect(216, 224, 42, 18);
    pctx.strokeStyle = '#323238';
    pctx.lineWidth = 1;
    pctx.strokeRect(216, 224, 42, 18);

    // Wet lintel, peeling paint, split timber and a second room beyond the door.
    pctx.save();
    var seed = 61;
    function grain() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var shadow = pctx.createLinearGradient(0, 104, 0, 140);
    shadow.addColorStop(0, 'rgba(8,9,15,.85)');
    shadow.addColorStop(1, 'rgba(8,9,15,0)');
    pctx.fillStyle = shadow;
    pctx.fillRect(0, 104, PAN_W, 36);
    for (var flake = 0; flake < 1200; flake++) {
      var fx = grain() * PAN_W, fy = 104 + Math.pow(grain(), 3) * 33;
      if (fy > 117 && ((fx > 115 && fx < 185) || fx < 78 || fx > 220)) continue;
      pctx.fillStyle = grain() < 0.82 ? 'rgba(19,17,13,.32)' : 'rgba(222,204,179,.28)';
      pctx.fillRect(fx, fy, 1 + grain() * 2, 0.5 + grain() * 3);
    }
    for (var split = 0; split < 6; split++) {
      var sx = [84,110,153,188,210,218][split], sy = 104;
      pctx.beginPath();
      pctx.moveTo(sx, sy);
      for (var j = 0; j < (split === 2 ? 4 : 12); j++) {
        sx += (grain() - 0.5) * 7; sy += 1 + grain() * 4;
        pctx.lineTo(sx, sy);
      }
      pctx.lineWidth = 0.65;
      pctx.strokeStyle = 'rgba(20,15,14,.66)';
      pctx.stroke();
    }
    // A photograph in mourning ribbon. The face has been scraped off the paper.
    pctx.save();
    pctx.translate(199, 150);
    pctx.rotate(-0.085);
    pctx.fillStyle = '#17100b'; pctx.fillRect(-11,-15,22,30);
    pctx.fillStyle = '#947858'; pctx.fillRect(-10,-14,20,28);
    pctx.fillStyle = '#342b26'; pctx.fillRect(-9,-13,18,26);
    pctx.fillStyle = '#aba08a'; pctx.fillRect(-7,-11,14,22);
    pctx.fillStyle = '#231f1e';
    pctx.beginPath(); pctx.ellipse(0,-3,4,6,0,0,6.29); pctx.fill();
    pctx.beginPath(); pctx.ellipse(0,8,7,5,0,0,6.29); pctx.fill();
    for (var scratch = 0; scratch < 16; scratch++) {
      pctx.fillStyle = scratch % 3 ? '#d3bda2' : '#654537';
      pctx.fillRect(-3 + grain()*4, -6 + grain()*7, 2 + grain()*3, 0.7);
    }
    pctx.strokeStyle = '#17141a'; pctx.lineWidth = 2.8;
    pctx.beginPath(); pctx.moveTo(2,-14); pctx.lineTo(10,-5); pctx.stroke();
    pctx.restore();
    var hall = pctx.createLinearGradient(139, 0, 178, 0);
    hall.addColorStop(0, '#080909'); hall.addColorStop(.85, '#493627'); hall.addColorStop(1,'#16130f');
    pctx.fillStyle = hall; pctx.fillRect(139,126,39,168);
    pctx.fillStyle = '#08090c'; pctx.fillRect(145,163,19,111);
    pctx.fillRect(139,126,39,10); pctx.fillRect(141,136,3,131);
    pctx.fillStyle = '#a36b39'; pctx.fillRect(165,162,1,112);
    pctx.fillStyle = '#8e6038'; pctx.fillRect(139,273,39,1);
    pctx.fillStyle = '#170e0b'; pctx.fillRect(139,274,39,20);
    pctx.strokeStyle = '#64523a'; pctx.lineWidth = 0.8;
    pctx.beginPath(); pctx.moveTo(166,273); pctx.lineTo(176,294); pctx.stroke();
    pctx.fillStyle = '#130e0d'; pctx.fillRect(137,132,2,156);
    for (var panel = 0; panel < 2; panel++) {
      pctx.strokeStyle = '#22170e'; pctx.lineWidth = 1.3;
      pctx.strokeRect(124,139+panel*74,10,62);
      pctx.strokeStyle = '#946b47'; pctx.lineWidth = .6;
      pctx.strokeRect(125,140+panel*74,9,61);
    }
    pctx.fillStyle = '#0e0e0c'; pctx.fillRect(132,198,4,13);
    pctx.fillStyle = '#997349'; pctx.fillRect(128,201,8,2);
    pctx.fillStyle = '#e1b781'; pctx.fillRect(128,201,6,.6);
    pctx.restore();

    // Brass key ring and the frayed red thread left beside the clock.
    pctx.strokeStyle='#9a7746';pctx.lineWidth=1.2;
    pctx.beginPath();pctx.arc(211,239,3,0,6.3);pctx.moveTo(211,242);pctx.lineTo(213,254);pctx.lineTo(209,254);pctx.stroke();
    pctx.strokeStyle='#6c2523';pctx.beginPath();pctx.moveTo(210,238);pctx.quadraticCurveTo(200,257,214,270);pctx.stroke();

    // Pre-bake blanket texture (Indonesian sarong / woven plaid blanket)
    texBlanket = document.createElement('canvas');
    texBlanket.width = 240;
    texBlanket.height = 110;
    var bctx = texBlanket.getContext('2d');
    var bSurf = HA ? HA.bakeSurface(240, 110, 'plaster', 63) : null;
    if (bSurf) {
      bctx.drawImage(bSurf, 0, 0);
      bctx.fillStyle = 'rgba(26, 36, 50, 0.72)';
      bctx.fillRect(0, 0, 240, 110);
    } else {
      bctx.fillStyle = '#252d3a';
      bctx.fillRect(0, 0, 240, 110);
    }
    // Subtle woven Indonesian sarong plaid stripes
    bctx.fillStyle = 'rgba(130, 148, 172, 0.12)';
    for (var sx = 0; sx < 240; sx += 16) bctx.fillRect(sx, 0, 2, 110);
    for (var sy = 0; sy < 110; sy += 14) bctx.fillRect(0, sy, 240, 2);
    // Indigo sarong. Faded paired warp threads, weft and a repaired selvedge.
    for(var col=0;col<240;col+=32){
      bctx.fillStyle='#080f1a85';bctx.fillRect(col,0,8,110);
      bctx.fillStyle='#a78a6859';bctx.fillRect(col+2,0,1,110);bctx.fillRect(col+5,0,1,110);
    }
    for(var row=2;row<110;row+=28){
      bctx.fillStyle='#13121a7a';bctx.fillRect(0,row,240,8);
      bctx.fillStyle='#96a4b681';bctx.fillRect(0,row+1,240,1);bctx.fillRect(0,row+6,240,1);
      for(var col=0;col<240;col+=4)bctx.fillRect(col,row+3,2,1);
    }
  }

  function bakeAllPortraits() {
    if (!HA) return;
    sprites.shadow0 = HA.bakePortrait('shadow', 0, { w: 96, h: 124 });
    sprites.shadow1 = HA.bakePortrait('shadow', 1, { w: 96, h: 124 });
    sprites.hag0 = HA.bakePortrait('old_woman', 0, { w: 108, h: 138 });
    sprites.hag1 = HA.bakePortrait('old_woman', 1, { w: 108, h: 138 });
    sprites.kunti0 = HA.bakePortrait('kuntilanak', 0, { w: 96, h: 124 });
    sprites.kunti1 = HA.bakePortrait('kuntilanak', 1, { w: 96, h: 124 });
  }

  // ==========================================================================
  // GAMEPLAY STATE
  // ==========================================================================
  var S = {
    mode: 'start',       // 'start' | 'playing' | 'dread' | 'scare' | 'gameover' | 'victory'
    paused: false,
    manualPause: false,
    metaPaused: false,
    hard: false,
    elapsed: 0,
    demoTime: 0,

    // Paralyzed eye shift (-1 = window left, 0 = center foot of bed, +1 = clock/wardrobe right)
    lookX: 0,
    targetLookX: 0,
    gyroManual: false,
    lastGyroX: 0,

    // Eyelids & breathing
    holdEyes: false,
    lid: 0,
    autoBlink: 0,
    nextBlink: 4.5,
    o2: 100,
    panic: 14,
    maxPanic: 14,
    bpm: 68,
    heartTimer: 0.85,

    // Motor Nerve Wake-Up progress (0 -> 100 breaks paralysis!)
    nerve: 0,
    fingerTwitch: 0,
    lastFingerTap: -10,
    fingerSpam: 0,
    lastBreathTap: -10,
    breathPhase: 0,

    // Ceiling fan & bedside clock anomaly
    fanAngle: 0,
    fanSpeed: 1.55,
    fanWhooshIdx: 0,
    clockTickT: 0.9,
    clockTok: false,
    clockFrozen: false,
    clockDisplay: '02:30',
    clockGlitchT: 0,

    // Primary Sleep Paralysis Entity ("Penindih")
    // entityDist: 0.0 (doorway) -> 0.35 (foot of bed) -> 0.68 (knees) -> 0.92+ (chest!)
    entityDist: 0.08,
    entityState: 'creeping', // 'creeping' | 'warn_stare' | 'staring' | 'chest_crush' | 'recoil'
    entityTimer: 11.5,
    chest: 0,               // 0..1 crushing weight on ribs
    crushSteps: 0,          // 0..3 rhythmic calm breaths while eyes shut to push weight off!
    bedSag: 0,

    // Secondary peripheral threats
    winThreat: 0,           // Left louvered window stalker
    winActive: false,
    winCd: 18,
    winSfxT: 0,

    wardThreat: 0,          // Right teak wardrobe ajar fingers
    wardActive: false,
    wardCd: 24,
    wardSfxT: 0,

    periphT: 0,             // Rare silent 0.35s corner silhouette flash
    periphSide: -1,
    periphCd: 16,
    falseCueT: 19,
    micSpikeT: 0,

    thoughtIdx: 0,
    captionEnd: 0,
    captionPrio: 0,

    // Dread-beat & Lunging Jumpscare choreography
    dreadTimer: 0,
    scareTimer: 0,
    scareArchetype: 'old_woman',
    scareCause: 'stare'
  };

  // ==========================================================================
  // HELPERS: HAPTICS, SHAKE, CAPTION, UI SYNC
  // ==========================================================================
  function vib(pat) {
    try {
      if (navigator && navigator.vibrate && navigator.userActivation && navigator.userActivation.isActive) {
        window.NightPulse?.(pat);
      }
    } catch (e) {}
  }

  var btnFlashTimers = {};
  function clearBtnFlashes() {
    for (var k in btnFlashTimers) {
      if (btnFlashTimers[k]) clearTimeout(btnFlashTimers[k]);
      btnFlashTimers[k] = null;
    }
    E.btnFinger.classList.remove('tap-ok', 'tap-warn');
    E.btnBreath.classList.remove('tap-ok', 'tap-warn');
  }

  function flashBtn(el, cls) {
    if (!el) return;
    var key = el.id || 'btn';
    if (btnFlashTimers[key]) clearTimeout(btnFlashTimers[key]);
    el.classList.remove('tap-ok', 'tap-warn');
    void el.offsetWidth;
    el.classList.add(cls);
    btnFlashTimers[key] = setTimeout(function () {
      el.classList.remove('tap-ok', 'tap-warn');
      btnFlashTimers[key] = null;
    }, 180);
  }

  function shake(heavy) {
    E.shell.classList.remove('shake-light', 'shake-heavy');
    void E.shell.offsetWidth;
    E.shell.classList.add(heavy ? 'shake-heavy' : 'shake-light');
  }

  function showCaption(text, cls, dur, prio) {
    var pr = prio || (cls === 'urgent' ? 3 : 1);
    if (S.elapsed < S.captionEnd && pr < S.captionPrio) return;
    S.captionPrio = pr;
    S.captionEnd = S.elapsed + (dur || 4.0);
    E.caption.textContent = text;
    E.caption.className = 'room-caption' + (cls ? ' ' + cls : '');
    E.caption.hidden = false;
    E.caption.style.opacity = '1';
  }

  function syncMuteUI() {
    if (audio) audio.setMuted(!!rec.muted);
    E.icoSoundOn.hidden = !!rec.muted;
    E.icoSoundOff.hidden = !rec.muted;
  }

  function syncHardUI() {
    var on = !!rec.hardMode;
    E.btnHard.classList.toggle('hard-on', on);
    E.btnHard.setAttribute('aria-pressed', on ? 'true' : 'false');
    E.hardLbl.textContent = on ? 'Jumat: Aktif' : 'Jumat: Mati';
  }

  function syncMicUI(statusOverride) {
    var on = !!(mic && mic.isEnabled());
    var st = statusOverride || (mic ? mic.getStatus() : 'unsupported');
    E.btnMic.classList.toggle('on', on);
    E.btnMic.classList.toggle('denied', !on && (st === 'denied' || st === 'unsupported'));
    E.btnMic.setAttribute('aria-pressed', on ? 'true' : 'false');
    E.micLbl.textContent = on ? 'Mic: Aktif' : (st === 'denied' ? 'Mic: Tolak' : 'Mic');
    E.hudMicDot.hidden = !on;
  }

  function syncGyroUI(statusOverride) {
    var on = !!(gyro && gyro.isEnabled());
    var st = statusOverride || (gyro ? gyro.getStatus() : 'unsupported');
    E.btnGyro.classList.toggle('on', on);
    E.btnGyro.classList.toggle('denied', !on && (st === 'denied' || st === 'unsupported'));
    E.btnGyro.setAttribute('aria-pressed', on ? 'true' : 'false');
    E.gyroLbl.textContent = on ? 'Gyro: Aktif' : (st === 'denied' ? 'Gyro: Tolak' : 'Gyro');
    E.btnGyroRecenter.hidden = !(on && S.mode === 'playing');
  }

  var threadBox = $('thread-memory');

  function setGameplayHUDVisible(show) {
    if(!show&&motorBox)motorBox.hidden=true;
    E.hudTop.hidden = !show;
    E.vitalStrip.hidden = !show;
    E.deck.hidden = !show;
    E.btnLeft.hidden = !show;
    E.btnRight.hidden = !show;
    E.btnGyroRecenter.hidden = !(show && gyro && gyro.isEnabled());
    if (!show) {
      threadBox.hidden = true;
      E.caption.hidden = true;
      E.eyesCaption.hidden = true;
      E.breathGuide.hidden = true;
      E.edgeL.classList.remove('active');
      E.edgeR.classList.remove('active');
      E.edgeT.classList.remove('active');
      E.edgeChest.classList.remove('active');
    }
  }

  function updateStartScreen() {
    syncMuteUI();
    syncHardUI();
    syncMicUI();
    syncGyroUI();
    var hr = new Date().getHours();
    var clk = realClock();
    E.startClockLbl.textContent = '02:30 WIB • SEKARANG ' + clk;
    if (rec.deaths > 0 || rec.escapes > 0) {
      var ends = (rec.endings.calm ? 1 : 0) + (rec.endings.scarred ? 1 : 0) + (rec.endings.falseAwake ? 1 : 0) + (rec.endings.benang ? 1 : 0);
      E.retMemory.hidden = false;
      if (rec.escapes > 0 && rec.deaths === 0) {
        E.retMemory.textContent = 'kamu sudah pernah bangun (' + rec.escapes + 'x • ending ' + ends + '/4). tapi malam ini per kasurnya berderit lagi.';
      } else {
        var last = (CAUSES[rec.lastCause] && CAUSES[rec.lastCause].name) || 'gelap kamar';
        E.retMemory.textContent = 'sudah ' + rec.deaths + ' kali gagal bangun' + (rec.escapes > 0 ? ' (lolos ' + rec.escapes + 'x)' : '') +
          '. terakhir kali kamu kalah oleh ' + last + '.';
      }
    } else if (hr < 5 || hr >= 22) {
      E.retMemory.hidden = false;
      E.retMemory.textContent = 'jam aslimu ' + clk + '. jangan biarkan kakimu keluar dari selimut.';
    } else {
      E.retMemory.hidden = true;
    }
  }

  // ==========================================================================
  // LIFECYCLE: START, PAUSE, DREAD -> SCARE -> GAMEOVER, VICTORY (3 ENDINGS!)
  // ==========================================================================
  var wakePanel = $('wake-test');
  var wakeCount = $('wake-count');
  var wakeRule = $('wake-rule');
  var wakeEvidence = $('wake-evidence');

  // Nenek learns the time between voluntary breaths. A pause breaks the imitation.
  var rhythm;
  function resetBreathing() {
    rhythm={last:-20,period:0,hits:0,listen:0,echo:0,caught:0,broken:0,side:1,visit:0,pattern:0};
    S.plus=!!W.Malam?.plus;
  }
  function hearBreath(){
    var b=rhythm,gap=S.elapsed-b.last;
    b.last=S.elapsed;
    if(b.listen>0){
      var matched=M.abs(gap-b.period)<(S.plus?.28:.18);
      b.listen=0;b.hits=0;
      if(matched){
        b.caught++;b.echo=.88;
        S.panic=clamp(S.panic+14,0,96);
        S.entityDist=M.min(.85,S.entityDist+.12);
        S.o2=M.max(10,S.o2-12);
        audio?.playRaspyFaceBreath(b.side*.7,.67);
        showCaption('Aku menarik napas. Yang mengembuskannya malah dia. Beri jeda lebih lama.', 'urgent',3,3);
        return true;
      }
      breakImitation();
    }
    if(gap>=.54&&gap<3.4){
      b.hits=M.abs(gap-b.period)<.18?b.hits+1:1;
      b.period=gap;
      if(b.hits>=2 && !b.memory)b.memory=chapter.track('evenBreath');
      if(b.hits>=((S.plus||b.memory>=2||chapter.haunted)?2:3)){
        b.side=S.lookX>0?-1:1;
        b.listen=gap+(b.memory>=3?.5:.28);
        if(b.memory>=3)b.period+=.11;
        audio?.playRaspyFaceBreath(b.side*.6,.35);
        showCaption(chapter.haunted?'Boneka Ningsih mengembang di tiap tarikan napas. Tunggu.':b.memory>=2?'Dia ingat hitunganmu semalam. Beri jeda lebih lama.':'Napas kedua mengikuti iramaku. Tunggu sebentar sebelum menarik lagi.', 'urgent',2.8,3);
      }
    }else b.hits=0;
    return false;
  }
  function breakImitation(){
    rhythm.hits=0;rhythm.listen=0;rhythm.broken++;
    S.entityDist=M.max(.07,S.entityDist-.075);
    S.panic=M.max(6,S.panic-5);
    showCaption('Dia masih bernapas saat aku berhenti. Suaranya menjauh.', 'dawn',2.6,2);
  }
  window.Malam?.dialogueWhen?.(()=>S.mode==='playing'&&!S.paused&&!chapter?.active&&
    !S.wake&&!S.under?.active&&!S.winActive&&!S.wardActive&&!S.holdEyes&&
    !(rhythm?.listen>0||rhythm?.echo>0||rhythm?.visit>0)&&S.o2>35&&S.panic<78&&
    (S.entityState==='recoil'||S.entityState==='creeping'&&S.entityTimer>3&&S.thread?.phase==='idle'));
  W.Malam?.incident?.(function(event){
    if(S.mode!=='playing'||S.paused||S.wake)return;
    rhythm.pattern=event.index;
    rhythm.visit=event.rare?3.5:1.9;
    rhythm.side=event.index%2?-1:1;
    if(event.rare)audio?.playMattressCreak(rhythm.side*.7,true);
  });
  function beginAwakening() {
    var depth = S.layers + 1;
    var falseRoom = M.random() < .56;
    var fanRule=S.plus && (depth===1 || M.random()<.55);
    var direction=M.random()<.5?1:-1;
    var wrongClock = falseRoom && !fanRule && (depth===1 || M.random()<.5);
    var clock = depth===1 ? '02:31' : depth===2 ? '04:30' : '05:00';
    var portraits = depth===3 ? 2 : 1;
    S.wake = {
      depth:depth, left:S.nightmare ? 11 : S.hard ? 15 : W.Malam?.easy ? 30 : 20,
      falseRoom:falseRoom, clock:wrongClock ? '02:30' : clock,
      portraits:falseRoom && !wrongClock && !fanRule ? 3-portraits : portraits,
      fan:fanRule?(falseRoom?-direction:direction):0,fanRule:fanRule,seenFan:false,centerTime:0,
      seenClock:false, seenPhoto:false
    };
    S.holdEyes=false; S.wardActive=false; S.winActive=false; eyesPointerId=null; S.lid=0; S.autoBlink=0;
    S.lookX=S.targetLookX=0;
    E.btnEyes.classList.remove('held');
    E.deck.hidden=E.caption.hidden=E.eyesCaption.hidden=threadBox.hidden=true;
    wakeRule.textContent = [
      '“Kalau jam sudah lewat setengah tiga, bangunkan Nenek.” Kok aku bisa duduk lagi?',
      'Ibu bilang subuh jam 04:30. Di dinding cuma ada satu foto Nenek.',
      'Waktu Ibu pindah, dia memasang foto kedua. Jamnya harus 05:00.'
    ][depth-1];
    if(fanRule)wakeRule.textContent='“Kipas di kamar Nenek berputar ke '+(direction>0?'kanan':'kiri')+'. Coba lihat dari tengah.” Jam seharusnya '+clock+'.';
    wakePanel.hidden=false;
    if (audio) audio.playMattressCreak(0,false);
    updateAwakening(0);
  }

  function updateAwakening(dt) {
    var w=S.wake;
    w.left-=dt;
    S.lookX=lerp(S.lookX,S.targetLookX,clamp(dt*9,0,1));
    S.fanAngle+=dt*(w.fanRule?w.fan*1.25:w.falseRoom?-.83:1.12);
    if(M.abs(S.lookX)<.3)w.centerTime+=dt;
    if(w.centerTime>.38)w.seenFan=true;
    if (S.lookX > .39) w.seenClock=true;
    if (S.lookX < -.39) w.seenPhoto=true;
    E.hudClock.textContent='--:--';
    E.hudZone.textContent='TERBANGUN?';
    wakeCount.textContent='LAPIS '+w.depth+'  /  '+M.ceil(w.left)+' DETIK';
    var clue=(w.depth>1 ? (w.seenPhoto ? w.portraits+' foto' : '← periksa foto')+'   •   ' : '')+
      (w.seenClock ? 'jam '+w.clock : 'periksa jam →');
    if(w.fanRule)clue=(w.seenFan?'kipas ke '+(w.fan>0?'kanan':'kiri'):'lihat tengah')+' • '+(w.seenClock?'jam '+w.clock:'periksa jam →');
    if (clue!==wakeEvidence.textContent) wakeEvidence.textContent=clue;
    if (w.left<=0) answerWake(null);
  }

  function answerWake(dream) {
    var w=S.wake;
    if (!w || S.mode!=='playing' || S.paused) return;
    var observed = w.seenClock && (w.fanRule?w.seenFan:(w.depth===1 || w.seenPhoto));
    S.wake=null; S.layers++; S.targetLookX=0;
    wakePanel.hidden=true; E.deck.hidden=false;
    S.captionEnd=0;
    if (dream===w.falseRoom) {
      S.clearDreams++;
      if (observed) {
        S.examined++;
        if(w.falseRoom)window.Malam?.reply?.(3,.54);
      }
      S.panic=M.max(6,S.panic-12);
      S.entityDist=M.max(.09,S.entityDist-.15);
      showCaption(w.falseRoom ? 'aku belum bangun. kaki di balik selimut itu bukan kakiku.' : 'jamnya benar. ibu memang di luar. tapi aku belum bisa menjawab.', 'dawn',4,3);
    } else {
      S.dreamDebt++;
      S.panic=clamp(S.panic+18,6,94);
      S.entityDist=M.min(.84,S.entityDist+.27);
      S.entityState='creeping';S.entityTimer=2.6;
      S.nerve=M.max(0,S.nerve-9);
      if (audio) audio.playWindowTap();
      showCaption('“salah, nduk.” yang tadi duduk di kasur sekarang berlutut di atas dadaku.', 'urgent',3,3);
    }
    updateHUD();
    if(S.nerve>=100)finishEscape();
  }

  $('wake-real').addEventListener('click',function(){answerWake(false);});
  $('wake-dream').addEventListener('click',function(){answerWake(true);});
  W.addEventListener('keydown',function(e){
    if (!e.repeat && (e.code==='Digit1' || e.code==='Digit2')) answerWake(e.code==='Digit2');
  });

  function startRun() {
    W.Malam?.begin();
    chapter.reset();
    S.nightmare=!!W.Malam?.nightmare;
    S.motor={stage:0,step:0,next:0,t:0,order:[],miss:0,reach:0,last:-1,rare:Math.random()<.14};
    motorBox.hidden=true;
    S.under={active:false,done:false,grips:0,misses:0,step:-1,last:-3,age:0,progress:0,withdraw:0,voiced:false};
    E.btnFinger.classList.remove('urgent');
    resetBreathing();
    S.wake=null; S.layers=S.clearDreams=S.examined=S.dreamDebt=0;
    wakePanel.hidden=true;
    if (audio) {
      audio.ensure();
      audio.setPaused(false);
      audio.resetForRun();
    }
    syncMuteUI();
    if (gyro && gyro.isEnabled()) gyro.recenter();

    S.mode = 'playing';
    S.paused = false;
    S.manualPause = false;
    S.metaPaused = false;
    S.hard = !!rec.hardMode;
    if (S.hard) window.WarungIndieSDK?.achieve?.('tindih-hardcore');
    S.elapsed = 0;
    S.dreadTimer = 0;
    S.scareTimer = 0;
    drag = false;
    eyesPointerId = null;
    lastT = performance.now();
    clearBtnFlashes();

    S.lookX = 0;
    S.targetLookX = 0;
    S.gyroManual = false;
    S.lastGyroX = 0;

    S.holdEyes = false;
    S.lid = 0.94;
    S.autoBlink = 0;
    S.nextBlink = 5.0;
    S.o2 = 100;
    S.panic = S.hard ? 22 : 14;
    S.maxPanic = S.panic;
    S.bpm = 68;
    S.heartTimer = 0.9;

    S.nerve = 0;
    S.escapes = 0;
    S.thread = { gate:0, pattern:[], phase:'idle', step:0, time:0, ward:false, saved:false, misses:0 };
    threadBox.hidden = true;
    E.btnLeft.classList.remove('recall');
    E.btnRight.classList.remove('recall');
    S.fingerTwitch = 0;
    S.lastFingerTap = -10;
    S.fingerSpam = 0;
    S.lastBreathTap = -10;
    S.exhaleAt=-10;
    S.exhaleKnown=false;
    S.breathPhase = 0;

    S.fanSpeed = 1.55;
    S.clockTickT = 0.95;
    S.clockTok = false;
    S.clockFrozen = false;
    S.clockDisplay = '02:30';
    S.clockGlitchT = 0;

    S.entityDist = S.hard ? 0.14 : 0.06;
    S.entityState = 'creeping';
    S.entityTimer = S.hard ? 8.5 : 11.5;
    S.stillGaze=0; S.gazeFoiled=false;
    S.chest = 0;
    S.crushSteps = 0;
    S.bedSag = 0;

    S.winThreat = 0;
    S.winActive = false;
    S.winCd = S.hard ? 15 : 22;
    S.winSfxT = 0;

    S.wardThreat = 0;
    S.wardActive = false;
    S.wardCd = S.hard ? 20 : 28;
    S.wardSfxT = 0;

    S.periphT = 0;
    S.periphCd = 15;
    S.falseCueT = 18;
    S.micSpikeT = 0;

    S.thoughtIdx = 0;
    S.captionEnd = 0;
    S.captionPrio = 0;

    E.startScreen.hidden = true;
    E.overScreen.hidden = true;
    E.winScreen.hidden = true;
    E.modalPause.hidden = true;
    E.overlayMeta.hidden = true;
    E.shell.classList.remove('shake-light', 'shake-heavy');
    E.btnEyes.classList.remove('held', 'urgent');
    E.btnFinger.classList.remove('danger', 'locked');
    E.btnBreath.classList.remove('urgent');
    E.btnLeft.classList.remove('dim', 'alert');
    E.btnRight.classList.remove('dim', 'alert');
    E.chestRow.hidden = true;
    E.hudTop.style.opacity = '1';
    E.hudMicDot.classList.remove('hot');
    E.hudMicDot.style.transform = '';
    setGameplayHUDVisible(true);
    document.title = S.hard ? '02:30 — MALAM JUMAT' : '02:30 — KETINDIHAN';
    showCaption('02:30. Cuma jariku yang bisa bergerak. Ketuk JARI, tunggu jeda, lalu ulangi.', '', 5.0, 2);
  }

  function setManualPause(on) {
    if (S.mode !== 'playing') return;
    S.manualPause = !!on;
    S.paused = S.manualPause || S.metaPaused || document.hidden;
    E.modalPause.hidden = !S.manualPause;
    if (S.manualPause) {
      S.holdEyes = false;
      drag = false;
      eyesPointerId = null;
      E.btnEyes.classList.remove('held');
      if (audio) audio.setPaused(true);
    } else {
      lastT = performance.now();
      if (!S.paused && audio) audio.setPaused(false);
    }
    vib(10);
  }

  // Loop 8: 0.35s vacuum dread-beat -> 3-frame lunging jumpscare -> Game Over!
  function triggerFatal(causeKey, archetype) {
    if (S.mode !== 'playing') return;
    if (S.thread.ward) {
      S.thread.ward = false;
      S.thread.saved = true;
      threadBox.hidden = true;
      S.entityState = 'recoil';
      S.entityTimer = 4;
      S.chest = S.winThreat = S.wardThreat = 0;
      S.winActive = S.wardActive = false;
      S.winCd = 12;
      S.wardCd = 16;
      S.entityDist = .21;
      S.o2 = 75;
      S.panic = 48;
      S.escapes++;
      if (audio) audio.stopLullaby();
      showCaption('benang merah di pergelanganmu putus. suara nenek berbisik, “sekali ini saja.”', 'dawn', 4, 3);
      return;
    }
    S.mode = 'dread';
    S.dreadTimer = 0.35;
    S.scareTimer = 0.85;
    S.scareCause = causeKey || 'stare';
    S.scareArchetype = archetype || (causeKey === 'window' ? 'kuntilanak' : 'old_woman');
    S.holdEyes = false;
    S.manualPause = false;
    S.metaPaused = false;
    S.paused = false;
    drag = false;
    eyesPointerId = null;
    S.lid = 0;
    clearBtnFlashes();
    E.btnEyes.classList.remove('held', 'urgent');
    E.modalPause.hidden = true;
    E.overlayMeta.hidden = true;
    setGameplayHUDVisible(false);
    // Pre-warm jumpscare frames during 0.35s dread-beat for silky 60 FPS lunge
    if (HA && HA.bakePortrait) {
      HA.bakePortrait(S.scareArchetype, 0, { w: 160, h: 200 });
      HA.bakePortrait(S.scareArchetype, 1, { w: 160, h: 200 });
      HA.bakePortrait(S.scareArchetype, 2, { w: 160, h: 200 });
    }
    if (audio) audio.playDreadBeat();
    vib(40);
  }

  function finishGameOver() {
    S.mode = 'gameover';
    W.Malam?.end();
    if (audio && audio.stopRunAudio) audio.stopRunAudio();
    var info = CAUSES[S.scareCause] || CAUSES.stare;
    rec.deaths++;
    rec.lastCause = S.scareCause;
    rec.bestMin = M.max(rec.bestMin, M.round(S.nerve));
    saveRec(rec);

    E.goTime.textContent = S.clockDisplay + ' WIB — KAMAR BELAKANG';
    E.goCause.textContent = info.desc;
    E.goTip.textContent = info.tip;
    E.goStats.textContent = 'SARAF BANGUN: ' + M.round(S.nerve) + '% • PANIK PUNCAK: ' + M.round(S.maxPanic) + '% • KEGAGALAN: ' + rec.deaths + 'x';
    E.overScreen.hidden = false;
    document.title = '02:30 — TERTARIK KE GELAP';
  }

  function finishEscape(){
    if(S.layers<(S.nightmare?3:2))beginAwakening();
    else triggerVictory();
  }
  function triggerVictory() {
    if (S.mode !== 'playing') return;
    S.mode = 'victory';
    W.Malam?.end();
    S.holdEyes = false;
    S.manualPause = false;
    S.metaPaused = false;
    S.paused = false;
    drag = false;
    eyesPointerId = null;
    clearBtnFlashes();
    E.modalPause.hidden = true;
    E.overlayMeta.hidden = true;
    setGameplayHUDVisible(false);

    // 3 Replayable Endings!
    // Ending 3 (False Awakening Twist): broke free while entity was perched right on chest (>= 0.78) OR Malam Jumat with panic >= 78
    var lucid = S.examined >= (S.nightmare ? 3 : 2) && S.thread.ward;
    var isFalseAwake = !lucid && (S.dreamDebt >= 2 || S.entityDist >= 0.78 || (S.hard && S.maxPanic >= 78));
    // Ending 1 (Lucid Calm Mastery): low panic (< 66) & not false awakening
    var isCalm = !isFalseAwake && S.maxPanic < 66;

    if (audio) audio.playWakeUp(isFalseAwake);
    vib(isFalseAwake ? [60, 80, 120] : [35, 70, 35]);

    rec.escapes++;
    rec.bestMin = 120;
    if (S.hard) rec.hardEscapes = (rec.hardEscapes || 0) + 1;
    if (lucid) rec.endings.benang = true;
    else if (isFalseAwake) rec.endings.falseAwake = true;
    else if (isCalm) rec.endings.calm = true;
    else rec.endings.scarred = true;
    saveRec(rec);

    E.winScreen.classList.remove('dawn', 'false-awake');
    if (lucid) {
      E.winScreen.classList.add('dawn');
      E.vicKicker.textContent='05:01 WIB — ENDING IV';
      E.vicTitle.textContent='YANG MEMBUKA PINTU';
      E.vicDesc.textContent='Aku ikat ujung benang ke gagang pintu. Di luar, Ibu sedang menarik ujung satunya. Kami sama-sama terbangun. Sudah tujuh tahun kami tak berani membicarakan malam Nenek meninggal.';
      document.title='05:01 — YANG MEMBUKA PINTU';
    } else if (isFalseAwake) {
      E.winScreen.classList.add('false-awake');
      E.vicKicker.textContent = '02:31 → 02:30 WIB — ENDING III';
      E.vicTitle.textContent = 'BANGUN PALSU';
      E.vicDesc.textContent = 'kamu berhasil menarik napas panjang dan duduk di tepi kasur. kamar terasa sepi. tapi saat menoleh ke meja samping, angka merah jam digital kembali berkedip 02:30... dan lehermu masih tidak bisa bergerak. sesuatu tersenyum pelan dari plafon.';
      document.title = '02:30 — BANGUN PALSU';
    } else if (isCalm) {
      E.winScreen.classList.add('dawn');
      E.vicKicker.textContent = '02:31 WIB — ENDING I';
      E.vicTitle.textContent = 'KENDALI PENUH';
      E.vicDesc.textContent = 'ujung jarimu akhirnya menekuk kuat, lalu seluruh tubuhmu terbebas dalam satu tarikan napas tenang. jam digital berubah menjadi 02:31. kipas angin berputar normal, dan pintu kamar di depanmu ternyata tertutup rapat sejak awal.';
      document.title = '02:31 — KENDALI PENUH';
    } else {
      E.winScreen.classList.add('dawn');
      E.vicKicker.textContent = '04:30 SUBUH — ENDING II';
      E.vicTitle.textContent = 'TERBEBAS DI DETIK AKHIR';
      E.vicDesc.textContent = 'kamu tersentak bangun terengah-engah saat semburat biru subuh menembus kisi jendela. dadamu masih terasa berat dan perih. di lantai kayu dekat ujung kasur, ada bekas telapak basah mengarah balik ke celah lemari jati nenek.';
      document.title = '04:30 SUBUH — TERBEBAS';
    }

    var tags = [
      { ok: rec.endings.calm, label: 'I. KENDALI PENUH' },
      { ok: rec.endings.scarred, label: 'II. SUBUH NYARIS' },
      { ok: rec.endings.falseAwake, label: 'III. BANGUN PALSU' },
      { ok: rec.endings.benang, label:'IV. BENANG' }
    ];
    E.vicEndingsBar.innerHTML = '';
    for (var i = 0; i < tags.length; i++) {
      var sp = document.createElement('span');
      sp.className = 'ending-tag' + (tags[i].ok ? ' unlocked' : '');
      sp.textContent = tags[i].ok ? tags[i].label : '???';
      E.vicEndingsBar.appendChild(sp);
    }

    var endCount = (rec.endings.calm ? 1 : 0) + (rec.endings.scarred ? 1 : 0) + (rec.endings.falseAwake ? 1 : 0) + (rec.endings.benang ? 1 : 0);
    if(S.motor?.stage===2)E.vicDesc.textContent+=S.motor.miss?' Memar berbentuk jari di kedua kaki tidak memudar.':' Saat kubuka telapak tangan, ada sehelai rambut putih di sana.';
    E.vicDesc.textContent+=chapter.result;
    if(S.under.done&&S.under.grips>=S.under.need){
      E.vicDesc.textContent+=S.under.misses?' Jahitan merah itu basah. Aku minta maaf pelan-pelan. Isaknya reda.':
        isFalseAwake?' Dari saku kecil itu terdengar gemerisik bungkus permen. “Satu lagi, baru boleh bangun.”':
        ' Di saku selimut ada dua permen asam. Satu untukku, satu untuk Nisa. Seperti dulu.';
    }
    if(rhythm.caught)E.vicDesc.textContent+=' Di rekaman ponsel, ada yang meneruskan napasku saat aku sudah duduk.';
    else if(rhythm.broken)E.vicDesc.textContent+=' Untuk pertama kalinya aku bisa mendengar kapan napas Nenek berhenti.';
    if (S.thread.saved) E.vicDesc.textContent += ' seutas benang putus tertinggal di bantal.';
    else if (S.thread.ward && !lucid) E.vicDesc.textContent += ' di foto, benang yang tadi melilit tangan nenek kini melingkar di jarimu.';
    E.vicStats.textContent = 'PANIK PUNCAK: ' + M.round(S.maxPanic) + '% • ENDING: ' + endCount + '/4 • ' + (W.Malam?.easy ? 'MUDAH' : S.hard ? 'MALAM JUMAT' : 'NORMAL');
    E.winScreen.hidden = false;
  }

  // ==========================================================================
  // PLAYER TACTILE ACTIONS: GERAK JARI, PEJAMKAN MATA, ATUR NAPAS
  // ==========================================================================
  // The body wakes in stages. Each escaped stare or crush releases one joint.
  var motorBox=document.getElementById('motor-test');
  var motorCall=document.getElementById('motor-call');
  var motorKeys=motorBox.querySelectorAll('[data-move]');
  var motorBar=motorBox.querySelector('.motor-meter span');
  function updateMotor(dt){
    var m=S.motor;
    if(!m)return;
    m.reach=M.max(0,m.reach-dt);
    var safe=S.mode==='playing'&&!S.paused&&!S.wake&&S.under.done&&!S.under.active&&
      !S.holdEyes&&!S.wardActive&&!S.winActive&&(S.entityState==='creeping'||S.entityState==='recoil');
    hudHidden(motorBox,!(safe&&S.escapes>m.stage&&m.stage<2));
    if(motorBox.hidden)return;
    if(!m.order.length){
      var foot=M.random()<.5?0:2;
      m.order=m.stage===0?[foot,1]:S.plus?[2-foot,1,foot,1]:[2-foot,1,foot];
      m.t=0;
      showCaption('Ada yang hangat di balik selimut. Saat jarum masuk pita emas, ketuk bagian yang menyala.', '',3,2);
      motorBox.style.setProperty('--nerve-start',(.38/(S.nightmare?1.45:1.96)*100)+'%');
      motorBox.style.setProperty('--nerve-end',((S.nightmare?1.22/1.45:1.6/1.96)*100)+'%');
    }
    m.t+=dt;
    var beat=m.t%(S.nightmare?1.45:1.96);
    m.ready=beat>.38&&beat<(S.nightmare?1.22:1.6);
    m.next=m.order[m.step];
    var interval=S.nightmare?1.45:1.96;
    motorBar.style.transform='translateX('+(beat/interval*100)+'%)';
    motorBox.classList.toggle('pulse-open',m.ready);
    var text=(m.step+1)+'/'+m.order.length+' · '+(m.ready?'KETUK ':'Tunggu · ')+motorKeys[m.next].textContent;
    if(motorCall.textContent!==text)motorCall.textContent=text;
    motorKeys.forEach(function(b,i){b.classList.toggle('ready',m.ready&&i===m.next);});
  }
  function moveLimb(i){
    var m=S.motor;
    if(!m||motorBox.hidden||S.paused||S.wake||S.mode!=='playing')return;
    if(!m.ready||m.next!==i){
      m.miss++;m.reach=1.25;m.last=i;
      // A nonlethal penalty must never heal a player already past its cap.
      S.panic=M.max(S.panic,M.min(96,S.panic+5));
      S.entityDist=M.max(S.entityDist,M.min(.94,S.entityDist+.05));
      audio?.playMattressCreak(i-1,false);
      showCaption(m.ready?'Bukan yang itu. Ada tangan lain di bawah kain. Ikuti yang menyala.':'Nadinya belum pas. Tunggu tulisan KETUK.', 'urgent',2,3);
      return;
    }
    m.last=i;m.step++;m.t=0;m.ready=false;m.reach=.64;
    audio?.playFingerTwitch(S.nerve/100,false);vib(12);
    S.panic=M.max(6,S.panic-3);
    if(m.step===m.order.length){
      m.order=[];m.stage++;m.step=0;motorBox.hidden=true;
      S.entityDist=M.max(.08,S.entityDist-.07);
      S.o2=M.min(100,S.o2+10);
      showCaption(m.stage===1?'Lututku bisa ditekuk. Masih ada yang menahan pergelangan.':'Tangan lepas. Sekarang gerakkan jari sampai saraf penuh.', 'dawn',3,3);
    }else updateMotor(0);
  }
  motorKeys.forEach(function(b,i){b.addEventListener('click',function(){moveLimb(i);});});
  W.addEventListener('keydown',function(e){
    if(!e.repeat&&!motorBox.hidden&&/^(Digit|Numpad)[123]$/.test(e.code))moveLimb(Number(e.code.slice(-1))-1);
  });
  function nerveLimit() {
    if(S.escapes>=2&&S.motor&&S.motor.stage<2)return 94;
    return S.escapes >= 2 ? 100 : (S.escapes === 1 ? 70 : 35);
  }

  // Each locked joint offers a different memory. Threats always take precedence.
  function updateThread(dt) {
    var m = S.thread;
    var safe = S.entityState === 'creeping' && !S.wardActive && !S.winActive && !S.holdEyes;
    // A threat interrupts recall. Replay the clue after it passes instead of
    // expecting the player to remember directions through a blackout.
    if (!safe && m.phase !== 'idle') {
      m.phase = 'show';
      m.step = 0;
      m.time = S.hard ? 2.7 : 3.4;
    }
    if (safe && !m.ward && !m.saved && S.nerve >= nerveLimit() && m.gate !== nerveLimit()) {
      m.gate = nerveLimit();
      m.phase = 'show';
      m.step = 0;
      m.time = S.hard ? 2.7 : 3.4;
      m.pattern = [];
      for (var i = 0; i < (S.hard ? 4 : 3); i++) m.pattern.push(M.random() < .5 ? -1 : 1);
      if (m.pattern.every(function(d){return d===m.pattern[0];})) m.pattern[1] *= -1;
      showCaption('nenek mengetuk dari dua sisi. hafalkan, lalu ulangi dengan panah untuk mengikat benang.', '', 3.2, 2);
    }
    if (safe && m.phase !== 'idle') {
      m.time -= dt;
      if (m.time <= 0) {
        if (m.phase === 'show') {
          m.phase = 'repeat';
          m.time = 6;
        } else m.phase = 'idle';
      }
    }
    var repeat = safe && m.phase === 'repeat';
    E.btnLeft.classList.toggle('recall', repeat);
    E.btnRight.classList.toggle('recall', repeat);
    hudHidden(threadBox,!safe || (!m.ward && m.phase === 'idle'));
    if (threadBox.hidden) return;
    var label = m.ward ? 'SIMPUL NENEK • terlindung 1×' :
      repeat ? 'ULANGI DENGAN PANAH  ' + m.step + '/' + m.pattern.length + ' • ' + M.ceil(m.time) + 's' :
      'HAFALKAN  ' + m.pattern.map(function (d) { return d < 0 ? '←' : '→'; }).join('  ');
    if (threadBox.textContent !== label) threadBox.textContent = label;
    var nextState = m.ward ? 'ward' : m.phase;
    if (threadBox.dataset.state!==nextState) threadBox.dataset.state=nextState;
  }

  function rememberDirection(direction) {
    var m = S.thread;
    if (S.wake || m.phase !== 'repeat' || S.entityState !== 'creeping' || S.wardActive || S.winActive || S.holdEyes) return;
    if (m.pattern[m.step] !== direction) {
      m.phase = 'idle';
      m.misses++;
      S.panic = clamp(S.panic + 9, 6, 100);
      S.entityTimer = M.min(S.entityTimer, 2.5);
      showCaption('salah arah. yang menjawab dari balik pintu bukan nenek.', 'urgent', 2.4, 2);
    } else if (++m.step === m.pattern.length) {
      m.ward = true;
      m.phase = 'idle';
      S.targetLookX = 0;
      showCaption('benang di foto mengikat jarimu. satu serangan maut akan tertahan.', 'dawn', 3.5, 2);
    }
    updateThread(0);
  }

  // A second weight under the cloth moves toward the pillow. Only the brief
  // instant when its knuckles bear weight is safe for pulling the blanket taut.
  function syncClothCue(b){
    E.btnFinger.classList.toggle('urgent',b.contact);
    hudText(E.fingerSub,b.contact?'TARIK '+(b.grips+1)+'/'+b.need:b.withdraw>0?'lepas':'tunggu');
  }
  function pullCloth(){
    var b=S.under;
    if(!b.active||b.withdraw>0||b.age-b.last<.32)return;
    b.last=b.age;S.fingerTwitch=1;
    if(b.contact){
      b.contact=false;b.grips++;b.planted=true;
      flashBtn(E.btnFinger,'tap-ok');vib(18);
      audio?.playFingerTwitch(S.nerve/100,false);
      if(b.grips>=b.need){
        b.withdraw=.92;
        showCaption('Lepas. Jari-jarinya mundur ke ujung kasur.', 'dawn',1,3);
      }
      else if(W.Malam?.carry==='kancing baju'&&W.Malam.useCarry()){
        b.pinnedStep=b.step+1;
        audio?.playMattressCreak(-b.side*.55,false);
        showCaption('Kancingnya tersangkut di jahitan. Tarikan berikutnya bisa kau tahan lebih lama.', 'dawn',2,3);
      }
      else showCaption('Selimutnya menegang. Tunggu sampai buku jarinya menonjol lagi.', '',1.8,3);
    }else if(b.age>1.25&&!b.planted){
      b.misses++;b.age+=.24;
      S.panic=M.max(S.panic,M.min(92,S.panic+4));
      flashBtn(E.btnFinger,'tap-warn');
      showCaption('Dia merayap lebih cepat. Tunggu tanda TARIK.', 'urgent',1.7,3);
    }
    syncClothCue(b);
  }
  function underCloth(dt){
    var b=S.under;
    if(!b.active){
      if(b.done||S.elapsed<4.2||S.nerve<12||S.entityState!=='creeping'||S.holdEyes)return false;
      b.active=true;b.side=S.lookX<0?1:-1;b.need=S.plus?3:2;
      S.captionEnd=0;
      showCaption('Ada yang merayap dari kaki. Ketuk JARI saat tulisan TARIK muncul.', 'urgent',3.2,3);
      audio?.playMattressCreak(b.side*.54,false);
    }
    S.fanAngle+=dt*.43;S.lid=lerp(S.lid,S.holdEyes?1:0,dt*8);
    S.fingerTwitch=M.max(0,S.fingerTwitch-dt*3);
    if(b.withdraw>0){
      b.withdraw-=dt;
      b.progress=M.max(0,b.progress-dt*.96);
    }else{
      b.age+=dt;
      var interval=S.nightmare?1.69:2.14;
      var beat=(b.age-1.2)/interval, step=M.floor(beat);
      b.progress=clamp(b.age/(1.2+interval*(b.need+1)),0,1);
      if(step!==b.step){
        b.step=step;b.planted=false;
        if(step>=0 && b.progress<1){
          b.side*=-1;
          if(b.pinnedStep===step)showCaption('TARIK • kainnya masih tersangkut. Gerakkan jarimu.','urgent',interval*.92,3);
          else showCaption('TARIK • ketuk JARI sekarang','urgent',interval*.53,3);
          audio?.playMattressCreak(b.side*.83,step>=b.need);
          vib(14);
        }
      }
      const open=b.progress<1&&step>=0&&!b.planted&&beat-step<(step===b.pinnedStep ? .92 : .53);
      if(b.contact&&!open&&b.progress<1)
        showCaption('Kainnya kempis. Tunggu sampai menonjol lagi.','',1.1,3);
      b.contact=open;
    }
    updateHUD();
    syncClothCue(b);

    if((b.grips>=b.need&&b.withdraw<=0)||b.progress>=1){
      b.done=true;b.active=false;b.contact=false;
      E.btnFinger.classList.remove('urgent');
      S.captionEnd=0;
      if(b.grips>=b.need){
        S.entityDist=M.max(.04,S.entityDist-.1);
        S.nerve=M.min(nerveLimit(),S.nerve+6);
        showCaption(b.misses?'Kainnya lepas. Ada yang terisak di balik tambalan merah.':
          'Di balik tambalan merah ada saku kecil. Dulu Nenek suka sembunyikan permen di situ.', 'dawn',4.2,3);
      }else enterChestCrush();
    }
    return true;
  }
  // A single movement can ride the outgoing breath. Identical repeated
  // breaths still feed the mimic, so varying the pause matters.
  function onExhale(){
    var age=S.elapsed-S.exhaleAt;
    return S.entityState==='creeping'&&!S.holdEyes&&!rhythm.listen&&
      age>=.24&&age<=(S.hard?.81:1.04)&&S.elapsed-S.lastFingerTap>=.34;
  }
  function tapFinger() {
    if (S.wake) return;
    if (S.mode !== 'playing' || S.paused) return;

    if(S.under.active){pullCloth();return;}
    // Cannot wiggle fingers cleanly while completely crushed by Tindihan!
    if (S.entityState === 'chest_crush') {
      if (audio) audio.playFingerTwitch(S.nerve / 100, true);
      S.panic = clamp(S.panic + 5, 6, 100);
      flashBtn(E.btnFinger, 'tap-warn');
      vib(30);
      showCaption('dadamu sedang ditindih. pejamkan mata dan atur napas dulu.', 'urgent', 2.4, 3);
      return;
    }

    if (S.entityState === 'warn_stare') return;
    if (S.entityState !== 'staring' && S.nerve >= nerveLimit()) {
      if(!motorBox.hidden){showCaption('Gerakkan kaki dan tangan yang menyala lebih dulu.', '',2,2);return;}
      showCaption('jarimu terkunci. tunggu jangkrik diam, lalu pejamkan mata.', '', 2.4, 2);
      return;
    }
    var dt = S.elapsed - S.lastFingerTap;
    var quiet=onExhale();
    S.exhaleAt=-10;
    S.lastFingerTap = S.elapsed;
    S.fingerTwitch = 1.0;

    // Moving fingers while the entity is STARING directly at you triggers a heavy punish!
    if (S.entityState === 'staring') {
      if (audio) {
        audio.playFingerTwitch(S.nerve / 100, true);
        audio.playMattressCreak(0, true);
        audio.playRaspyFaceBreath(0, 0.9);
      }
      S.entityDist = clamp(S.entityDist + 0.16, 0, 1);
      S.chest = clamp(S.chest + 0.28, 0, 1);
      S.panic = clamp(S.panic + 16, 6, 100);
      flashBtn(E.btnFinger, 'tap-warn');
      shake(true);
      vib([70, 35, 90]);
      showCaption('dia melihat jarimu bergerak... beban di kasur langsung maju.', 'urgent', 3.2, 3);
      if (S.entityDist >= 0.99 || S.chest >= 0.99) {
        triggerFatal('stare', 'old_woman');
      }
      return;
    }

    // Rhythmic tapping builds motor nerve cleanly; frantic spamming spikes panic!
    var rhythmic = dt >= 0.34;
    if (rhythmic) {
      S.fingerSpam = M.max(0, S.fingerSpam - 1);
      var gain = (S.holdEyes ? 2.4 : 4.2) * (S.hard ? 0.88 : 1.0);
      if(quiet){
        gain+=S.hard?1.1:1.5;
        S.panic=M.max(6,S.panic-1.5);
        if(!S.exhaleKnown)showCaption('Pas napas keluar, jariku bisa bergerak lebih jauh. Jangan pakai irama yang sama.', 'dawn',3,2);
        S.exhaleKnown=true;
      }
      var thumbNumb=S.nerve<25;
      S.nerve = clamp(S.nerve + gain, 0, nerveLimit());
      if(thumbNumb&&S.nerve>=25)window.Malam?.reply?.(1,-.26);
      flashBtn(E.btnFinger, 'tap-ok');
      if (audio) audio.playFingerTwitch(S.nerve / 100, false);
      vib(10);
      if (S.nerve >= 25 && S.nerve < 29.5) {
        showCaption('ujung ibu jarimu mulai terasa hangat. teruskan pelan-pelan.', '', 3.0, 2);
      } else if (S.nerve >= 65 && S.nerve < 69.5) {
        showCaption('telapak tanganmu sedikit berkedut... sebentar lagi bisa lepas.', 'dawn', 3.2, 2);
      }
      if (S.nerve >= 100) {
        finishEscape();
      }
    } else {
      S.fingerSpam++;
      S.nerve = clamp(S.nerve + 0.9, 0, nerveLimit());
      S.panic = clamp(S.panic + 4.2, 6, 100);
      flashBtn(E.btnFinger, 'tap-warn');
      if (audio) audio.playFingerTwitch(S.nerve / 100, false);
      if (S.nerve >= 100) {
        finishEscape();
        return;
      }
      if (S.fingerSpam >= 3) {
        S.entityDist = clamp(S.entityDist + 0.05, 0, 0.96);
        showCaption('jangan terburu-buru... kasurnya berderit setiap kamu panik.', 'urgent', 2.4, 2);
      }
    }
  }

  var breathGap=.55;
  function tapBreath() {
    if (S.wake||S.under?.active) return;
    if (S.mode !== 'playing' || S.paused) return;
    var dt = S.elapsed - S.lastBreathTap;
    S.exhaleAt=-10;
    var calm = dt >= breathGap || dt < 0;
    // A nervous double tap can still raise panic. It must not move the
    // next rescue beat and put the player permanently out of phase.
    if(calm||S.entityState!=='chest_crush')S.lastBreathTap=S.elapsed;

    if (S.entityState === 'chest_crush') {
      var shut = S.holdEyes || (S.lid > 0.65 && !S.autoBlink);
      if (calm) {
        if (audio) audio.playBreathAction(true);
        flashBtn(E.btnBreath, 'tap-ok');
        vib(18);
        S.o2 = clamp(S.o2 + 16, 0, 100);
        S.panic = clamp(S.panic - (shut ? 10 : 6), 6, 100);
        // Only deliberate, closed-eye breaths unlock the chest. Match the three dots.
        S.chest = clamp(S.chest - (shut ? 0.24 : 0.08), 0.12, 1);
        if (shut) S.crushSteps++;

        if (S.crushSteps >= 3) {
          S.chest = 0;
          S.crushSteps = 0;
          S.escapes++;
          S.entityState = 'recoil';
          S.entityTimer = 4.5;
          S.entityDist = M.max(0.24, S.entityDist - 0.32);
          if (audio) {
            audio.stopLullaby();
            audio.playMattressCreak(0, false);
          }
          showCaption('beban di dadamu mundur pelan... per kasur kembali naik.', 'dawn', 3.4, 3);
        } else {
          showCaption(
            shut ? 'napas ' + S.crushSteps + '/3… jangan buka mata dulu. embuskan pelan.' : 'matamu masih terbuka. tahan PEJAMKAN sambil mengetuk NAPAS.',
            '', 2.4, 3
          );
        }
      } else {
        S.panic = clamp(S.panic + 4.5, 6, 100);
        flashBtn(E.btnBreath, 'tap-warn');
        if (audio) audio.playBreathAction(false);
        showCaption('jangan terengah-engah... tarik napas pelan saja.', 'urgent', 2.2, 3);
      }
      return;
    }

    if(S.entityState==='creeping'&&hearBreath())return;
    if (calm) {
      if(S.entityState==='creeping'&&!rhythm.listen)S.exhaleAt=S.elapsed;
      if (audio) audio.playBreathAction(true);
      flashBtn(E.btnBreath, 'tap-ok');
      S.o2 = clamp(S.o2 + 18, 0, 100);
      S.panic = clamp(S.panic - 7.5, 6, 100);
      vib(12);
    } else {
      if (audio) audio.playBreathAction(false);
      flashBtn(E.btnBreath, 'tap-warn');
      S.panic = clamp(S.panic + 2.5, 6, 100);
    }
  }

  // ==========================================================================
  // SIMULATION UPDATE LOOP
  // ==========================================================================
  function updatePlaying(dt) {
    S.elapsed += dt;
    if(!S.under.voiced&&S.elapsed>=1.1){S.under.voiced=true;W.Malam?.voice?.();}
    updateMotor(dt);
    if (S.wake) { updateAwakening(dt); return; }
    if(underCloth(dt))return;
    rhythm.echo=M.max(0,rhythm.echo-dt);
    rhythm.visit=M.max(0,rhythm.visit-dt);
    if(S.entityState!=='creeping'){rhythm.hits=0;rhythm.listen=0;rhythm.last=-20;}
    else if(rhythm.listen>0 && (rhythm.listen-=dt)<=0)breakImitation();
    var threshold = [35,75,90][S.layers];
    if (S.layers<(S.nightmare ? 3 : 2) && S.nerve>=threshold && S.escapes>0 &&
        !S.holdEyes && (S.entityState==='creeping' || S.entityState==='recoil')) {
      beginAwakening();
      return;
    }
    var hm = (S.hard ? 1.24 : W.Malam?.easy ? .76 : 1.0) * (S.nightmare ? 1.19 : 1) * (1+S.dreamDebt*.06);

    // Optional Gyroscope subtle eye-shift look
    if (gyro && gyro.hasSignal() && !drag) {
      var gx = gyro.getNormX();
      if (S.gyroManual && M.abs(gx - S.lastGyroX) > 0.05) S.gyroManual = false;
      if (!S.gyroManual) {
        S.targetLookX = lerp(S.targetLookX, clamp(gx * 1.15, -1, 1), clamp(dt * 7.5, 0, 1));
        S.lastGyroX = gx;
      }
    }

    S.lookX = lerp(S.lookX, S.targetLookX, clamp(dt * (S.entityState === 'chest_crush' ? 3.2 : 6.0), 0, 1));

    // Eyelids & drowsy natural blink
    var targetLid = S.holdEyes ? 1 : 0;
    if (!S.holdEyes) {
      if ((S.nextBlink -= dt) <= 0) {
        S.autoBlink = 1;
        S.nextBlink = 4.2 + M.random() * 4.8;
      }
      if (S.autoBlink > 0) {
        S.autoBlink = M.max(0, S.autoBlink - dt * 4.8);
        targetLid = M.max(targetLid, M.sin(S.autoBlink * M.PI) * 0.9);
      }
    }
    S.lid = lerp(S.lid, targetLid, clamp(dt * (S.holdEyes ? 8.2 : 5.6), 0, 1));
    // A deliberate press protects at contact, even before the lid tween ends.
    var shut = S.holdEyes || (S.lid > 0.65 && !S.autoBlink);

    if (S.fingerTwitch > 0) S.fingerTwitch = M.max(0, S.fingerTwitch - dt * 4.2);

    // Ceiling fan slow rotation + synced blade whoosh
    var targetFanSpd = (S.entityState === 'warn_stare' || S.entityState === 'staring' || S.entityState === 'chest_crush') ? 0.35 : 1.55;
    S.fanSpeed = lerp(S.fanSpeed, targetFanSpd, dt * 2.2);
    S.fanAngle += S.fanSpeed * dt;
    var wIdx = M.floor(S.fanAngle / (M.PI * 0.666));
    if (wIdx !== S.fanWhooshIdx) {
      S.fanWhooshIdx = wIdx;
      if (audio && S.fanSpeed > 0.65) audio.playFanWhoosh(S.panic / 100);
    }

    // Antique clock ticking & eerie digital clock flicker anomaly
    S.clockFrozen = (S.entityState === 'warn_stare' || S.entityState === 'staring' || S.entityState === 'chest_crush');
    if (audio) audio.setCricketsSilent(S.clockFrozen);
    if (!S.clockFrozen) {
      if ((S.clockTickT -= dt) <= 0) {
        S.clockTickT = 1.0;
        S.clockTok = !S.clockTok;
        if (audio) audio.playClockTick(S.clockTok, S.entityDist * 0.6);
      }
    }
    if (S.clockGlitchT > 0) {
      S.clockGlitchT -= dt;
      if (S.clockGlitchT <= 0) S.clockDisplay = '02:30';
    } else if (S.panic > 45 && M.random() < dt * 0.14) {
      S.clockGlitchT = 0.7;
      S.clockDisplay = M.random() < 0.5 ? '03:33' : '--:--';
    }

    // Timed Indonesian inner thoughts
    if (S.thoughtIdx < THOUGHTS.length && S.elapsed >= THOUGHTS[S.thoughtIdx].at) {
      showCaption(THOUGHTS[S.thoughtIdx++].txt, '', 4.6, 1);
    }

    // ---- PRIMARY ENTITY AI STATE MACHINE ("PENINDIH") ----
    S.entityTimer -= dt * hm;
    if (S.entityState === 'creeping') {
      // Creeps closer slowly; keeping eyes shut lets it advance faster, looking right at it slows it slightly
      var creepRate = (shut ? 0.044 : (M.abs(S.lookX) < 0.35 ? 0.015 : 0.026)) * hm;
      var prevDist = S.entityDist;
      S.entityDist = clamp(S.entityDist + creepRate * dt, 0, 1);

      // Mattress spring creaks as it crosses onto foot of bed (0.30) and knees (0.60)!
      if (prevDist < 0.30 && S.entityDist >= 0.30) {
        if (audio) audio.playMattressCreak(0, false);
        showCaption('per kasur berderit di ujung kakimu. ada yang ikut naik.', '', 3.8, 2);
      } else if (prevDist < 0.60 && S.entityDist >= 0.60) {
        if (audio) {
          audio.playMattressCreak(0, true);
          audio.playRaspyFaceBreath(0, 0.55);
        }
        showCaption('selimut di lututmu ketarik ke bawah. napasnya terasa dingin.', 'urgent', 3.8, 2);
      }

      if (S.entityDist >= 0.86) {
        // Reaches chest -> initiates Tindihan Chest Crush!
        enterChestCrush();
      } else if (S.entityTimer <= 0) {
        // Enters Stare Warning!
        S.entityState = 'warn_stare';
        S.stillGaze=0; S.gazeFoiled=false;
        S.entityTimer = S.hard ? 1.15 : 1.45;
        if (audio) {
          audio.triggerVacuumSilence(2.2);
          audio.playRaspyFaceBreath(0, 0.62);
          audio.playPelogNote(false);
        }
        vib([25, 45, 25]);
        showCaption('jangkrik mendadak diam... kepalanya menoleh ke arahmu. pejamkan mata!', 'urgent', 3.6, 3);
      }
    } else if (S.entityState === 'warn_stare') {
      if (S.entityTimer <= 0) {
        S.entityState = 'staring';
        S.entityTimer = (S.hard ? 4.4 : 3.6) + M.random() * 1.1;
        if (audio) audio.playVocal('guttural_groan', 0, 0.1, 0.45);
      }
    } else if (S.entityState === 'staring') {
      // She listens for a broken breath. A sustained blind interval makes her
      // check the empty side of the bed. A blink never earns the reprieve.
      S.stillGaze=S.holdEyes ? S.stillGaze+dt : 0;
      if(!S.gazeFoiled && S.stillGaze>1.45){
        S.gazeFoiled=true;
        S.entityTimer=M.max(0,S.entityTimer-.66);
        audio?.playMattressCreak(S.lookX>0?-.78:.78,false);
        showCaption('Dia meraba bantal sebelah. Tetap pejam sampai pernya lepas.', 'urgent', 2, 3);
      }
      if (!shut) {
        // Direct eye contact! Rapidly drains calm & surges weight
        S.entityDist = clamp(S.entityDist + 0.095 * hm * dt, 0, 1);
        S.chest = clamp(S.chest + 0.14 * hm * dt, 0, 1);
        S.panic = clamp(S.panic + 22 * hm * dt, 6, 100);
        if (S.entityDist >= 0.99 || S.chest >= 0.99) {
          triggerFatal('stare', 'old_woman');
          return;
        }
      } else {
        // Safely holding eyes shut under its gaze!
        S.chest = clamp(S.chest - 0.08 * dt, 0, 1);
      }

      if (S.entityTimer <= 0) {
        if (shut) {
          // Survived direct gaze -> entity shifts back slightly!
          S.escapes++;
          S.entityState = 'recoil';
          S.entityTimer = 3.6;
          S.entityDist = M.max(0.14, S.entityDist - 0.14);
          window.Malam?.reply?.(2,.28);
          if (audio) audio.playMattressCreak(0, false);
          showCaption('dia mundur. buka mata dan gerakkan jari lagi.', '', 3.2, 2);
        } else {
          enterChestCrush();
        }
      }
    } else if (S.entityState === 'chest_crush') {
      S.breathPhase += dt * 2.5;
      S.chest = clamp(S.chest + (S.hard ? 0.068 : 0.052) * dt, 0, 1);
      S.panic = clamp(S.panic + (5.5 + S.chest * 11) * dt, 6, 100);
      if (S.chest >= 1.0) {
        triggerFatal('chest', 'old_woman');
        return;
      }
    } else if (S.entityState === 'recoil') {
      S.chest = clamp(S.chest - 0.35 * dt, 0, 1);
      if (S.entityTimer <= 0) {
        S.entityState = 'creeping';
        S.entityTimer = (S.hard ? 7.5 : 10.5) + M.random() * 4.5;
      }
    }

    // ---- SECONDARY PERIPHERAL THREATS (WINDOW LEFT & WARDROBE RIGHT) ----
    if (!S.winActive) {
      if ((S.winCd -= dt * hm) <= 0 && S.entityState === 'creeping') {
        S.winActive = true;
        S.winClawWarned = false;
        S.winThreat = 0.16;
        S.winSfxT = 0.1;
        if (audio) {
          audio.playWindowTap();
          audio.playVocal('distant_sob', -1.0, 0.0, -0.7);
        }
        showCaption('ada ketukan pelan di kaca jendela kiri. jangan ditatap.', '', 3.4, 2);
      }
    } else {
      var staringWin = !shut && S.lookX < -0.45;
      if (staringWin) {
        var beforeGrip=S.winThreat;
        S.winThreat += 0.24 * hm * dt;
        S.panic += 15 * dt;
        if(beforeGrip<.42&&S.winThreat>=.42&&!S.winClawWarned){
          S.winClawWarned=true;
          if(S.entityState==='creeping'||S.entityState==='recoil')
            showCaption('Kukunya masuk lewat kisi. Pejamkan mata atau lirik kanan!', 'urgent',2.6,3);
        }
      } else if (shut) {
        S.winThreat -= 0.18 * dt;
      } else {
        S.winThreat -= 0.075 * dt;
      }
      if ((S.winSfxT -= dt) <= 0) {
        if (audio) audio.playWindowTap();
        S.winSfxT = 2.6;
      }
      if (S.winThreat <= 0) {
        S.winActive = false;
        S.winThreat = 0;
        S.winCd = (S.hard ? 16 : 24) + M.random() * 12;
      } else if (S.winThreat >= 1) {
        triggerFatal('window', 'kuntilanak');
        return;
      }
    }

    if (!S.wardActive) {
      if ((S.wardCd -= dt * hm) <= 0 && S.entityState === 'creeping') {
        S.wardActive = true;
        S.wardThreat = 0.15;
        S.wardSfxT = 0.1;
        if (audio) audio.playWardrobeCreak();
        showCaption('pintu lemari kayu di kanan berderit pelan. lirik sebentar ke sana.', '', 3.4, 2);
      }
    } else {
      var lookingWard = !shut && S.lookX > 0.45;
      var forcedShut = (S.entityState === 'staring' || S.entityState === 'warn_stare' || S.entityState === 'chest_crush');
      if (lookingWard) {
        S.wardThreat -= 0.28 * dt;
      } else if (forcedShut) {
        // Never punish player for keeping eyes shut during Stare / Chest Crush!
        S.wardThreat = M.max(0.08, S.wardThreat - 0.04 * dt);
      } else {
        S.wardThreat += 0.068 * hm * dt;
      }
      if ((S.wardSfxT -= dt) <= 0) {
        if (audio) audio.playWardrobeCreak();
        S.wardSfxT = 3.2;
      }
      if (S.wardThreat <= 0) {
        S.wardActive = false;
        S.wardThreat = 0;
        S.wardCd = (S.hard ? 18 : 26) + M.random() * 12;
        showCaption('celah lemari kayu di kanan berhenti bergerak.', '', 2.5, 1);
      } else if (S.wardThreat >= 1) {
        // Wardrobe distraction surges main entity forward!
        S.wardActive = false;
        S.wardThreat = 0;
        S.wardCd = 20;
        S.entityDist = clamp(S.entityDist + 0.2, 0, 0.96);
        S.panic = clamp(S.panic + 16, 6, 100);
        if (audio) audio.playMattressCreak(0.6, true);
        shake(false);
        showCaption('sesuatu keluar dari celah lemari... kasurmu langsung terasa berat.', 'urgent', 3.4, 3);
      }
    }

    // Rare 0.35s silent peripheral corner hallucination & HRTF paranoia cue
    if (S.periphT > 0) {
      S.periphT = M.max(0, S.periphT - dt);
    } else if (!shut && S.panic > 38 && (S.periphCd -= dt) <= 0) {
      S.periphT = 0.35;
      S.periphSide = S.lookX >= 0 ? -1 : 1;
      S.periphCd = 16 + M.random() * 14;
    }
    if ((S.falseCueT -= dt) <= 0 && S.entityState === 'creeping') {
      S.falseCueT = 18 + M.random() * 14;
      if (audio) audio.playFalseCue(M.random() < 0.5 ? 'step_behind' : 'creak');
    }

    // Optional Microphone Sensor: real-world noise while Staring or Chest Crush spikes terror!
    if (mic && mic.isEnabled()) {
      var mRes = mic.sample(dt);
      if (S.micSpikeT > 0) S.micSpikeT = M.max(0, S.micSpikeT - dt);
      E.hudMicDot.hidden = false;
      E.hudMicDot.style.transform = 'scale(' + (0.85 + mRes.level * 0.75).toFixed(2) + ')';
      if (mRes.spiked) S.micSpikeT = 0.75;
      E.hudMicDot.classList.toggle('hot', S.micSpikeT > 0);
      if (mRes.spiked && (S.entityState === 'staring' || S.entityState === 'chest_crush')) {
        S.panic = clamp(S.panic + 14, 6, 100);
        S.chest = clamp(S.chest + 0.14, 0, 1);
        if (audio) audio.playVocal('whisper_close', 0, 0.1, 0.5);
        showCaption('ssshh... dia mendengar suara napasmu.', 'urgent', 3.0, 3);
        vib([40, 30, 50]);
      }
    }

    updateThread(dt);

    // ---- OXYGEN, PANIC & HEARTBEAT ----
    if (S.entityState === 'chest_crush') {
      S.o2 -= (7.2 + S.chest * 4.5) * dt;
    } else if (shut) {
      S.o2 -= 4.8 * dt;
      if (S.entityState !== 'staring') S.panic -= 6.5 * dt;
    } else {
      S.o2 += 8.5 * dt;
      if (S.entityDist < 0.45 && !S.winActive) S.panic -= 2.2 * dt;
    }
    S.o2 = clamp(S.o2, 0, 100);
    if (S.o2 <= 0) {
      triggerFatal('oxygen', 'old_woman');
      return;
    }

    S.panic = clamp(S.panic, 6, 100);
    if (S.panic > S.maxPanic) S.maxPanic = S.panic;
    if (S.panic >= 100) {
      triggerFatal('panic', 'shadow');
      return;
    }

    // Smooth bed sag visual interpolation
    var targetSag = clamp((S.entityDist - 0.25) * 0.7 + S.chest * 0.8, 0, 1);
    S.bedSag = lerp(S.bedSag, targetSag, dt * 4.0);

    // Heartbeat audio & BPM
    var tension = clamp(M.max(S.panic / 100, S.chest, S.entityDist * 0.85), 0, 1);
    var belowThreshold = S.bpm < 105;
    S.bpm = M.round(lerp(64, 166, clamp(S.panic / 100 + S.chest * 0.28, 0, 1)));
    if (belowThreshold && S.bpm >= 105) window.WarungIndieSDK?.achieve?.('tindih-adrenaline');
    if ((S.heartTimer -= dt) <= 0) {
      S.heartTimer = 60 / S.bpm;
      if (tension > 0.24 || shut) {
        if (audio) audio.playHeartbeat(tension);
      }
      if (tension > 0.72) vib([20, 60, 14]);
    }
    if (audio) {
      audio.updateMix({ tension: tension, chest: S.chest, lid: S.lid, lookX: S.lookX });
    }

    updateHUD();
  }

  function enterChestCrush() {
    S.entityState = 'chest_crush';
    S.lastBreathTap=-10;
    S.entityDist = M.max(S.entityDist, 0.82);
    S.chest = S.hard ? 0.56 : 0.48;
    S.crushSteps = 0;
    if (audio) {
      audio.playMattressCreak(0, true);
      audio.playRaspyFaceBreath(0, 0.95);
      audio.startLullaby();
    }
    shake(true);
    vib([85, 55, 110]);
    showCaption('dadamu tertindih. tahan PEJAMKAN. tiap lingkaran penuh, ketuk NAPAS.', 'urgent', 5.0, 3);
  }

  function hudText(node,value) {
    var text=String(value);
    if(node.textContent!==text)node.textContent=text;
  }
  function hudHidden(node,value) {
    if(node.hidden!==value)node.hidden=value;
  }

  function updateHUD() {
    hudText(E.hudClock, S.clockDisplay);
    E.hudClock.classList.toggle('frozen', S.clockFrozen);

    var zoneLabel = S.lookX < -0.42 ? 'JENDELA' : (S.lookX > 0.42 ? 'LEMARI • JAM' : 'UJUNG KASUR');
    hudText(E.hudZone, zoneLabel);

    hudText(E.hudBpm, S.bpm);
    window.Malam?.gauge?.(E.hudBpm, (S.bpm-55)/110);
    E.hudBpm.classList.toggle('high', S.bpm >= 120);

    var track=E.barNerve.parentNode,escapes=String(M.min(S.escapes,2));
    if(track.dataset.escapes!==escapes)track.dataset.escapes=escapes;
    E.barNerve.style.width = M.round(S.nerve) + '%';
    hudText(E.valNerve, E.barNerve.style.width);
    E.fingerBar.style.width = M.round(S.nerve) + '%';

    E.barO2.style.width = M.round(S.o2) + '%';
    E.barO2.classList.toggle('low', S.o2 < 32);
    hudText(E.valO2, M.round(S.o2));

    var showChest = S.entityState === 'chest_crush' || S.chest > 0.08;
    hudHidden(E.chestRow, !showChest);
    if (showChest) {
      E.barChest.style.width = M.round(S.chest * 100) + '%';
      hudText(E.valChest, M.round(S.chest * 100) + '%');
    }

    // Edge danger optical cues
    E.edgeL.classList.toggle('active', S.winActive && S.winThreat > 0.12);
    E.edgeR.classList.toggle('active', S.wardActive && S.wardThreat > 0.18);
    E.edgeT.classList.toggle('active', S.entityState === 'warn_stare' || S.entityState === 'staring');
    E.edgeChest.classList.toggle('active', S.entityState === 'chest_crush' || S.chest > 0.3);

    E.btnLeft.classList.toggle('dim', S.lookX < -0.82 && !S.winActive);
    E.btnRight.classList.toggle('dim', S.lookX > 0.82 && !S.wardActive);
    // A lit arrow invites a glance. Never point at the window stalker.
    var inGlass=S.winActive&&S.lookX<-.45;
    var canLook=S.entityState==='creeping'||S.entityState==='recoil';
    E.btnRight.classList.toggle('alert', canLook&&(inGlass||S.wardActive&&S.lookX<.3));

    // Tactile button state guidance (zero spoilers, clear diegetic feedback)
    var stareDanger = (S.entityState === 'warn_stare' || S.entityState === 'staring');
    var crushNow = (S.entityState === 'chest_crush');

    E.btnEyes.classList.toggle('urgent', (stareDanger || crushNow || inGlass) && !S.holdEyes);
    hudText(E.eyesLabel, S.holdEyes ? 'TERPEJAM' : 'PEJAMKAN');
    hudText(E.eyesSub, stareDanger||crushNow ? 'tahan sekarang' :
      inGlass ? 'tahan • kaca' : S.holdEyes ? 'lepas untuk buka' : 'tahan');

    E.btnFinger.classList.toggle('danger', stareDanger);
    var stiff = S.nerve >= nerveLimit();
    E.btnFinger.classList.toggle('locked', crushNow || stiff);
    if(!S.under?.active)hudText(E.fingerSub, !motorBox.hidden?'ikuti cahaya':stareDanger ? 'jangan gerak' : (crushNow ? 'kaku' : stiff ? 'tunggu tatapan' : S.elapsed - S.lastFingerTap < 0.34 ? 'jeda' : onExhale()?'GERAK +':'ketuk pelan'));

    E.btnBreath.classList.toggle('urgent', crushNow || S.o2 < 30);
    var breathReady=S.elapsed-S.lastBreathTap>=breathGap;
    hudText(E.breathSub, crushNow ? (!breathReady?'jeda':'napas '+S.crushSteps+'/3') : rhythm?.listen>0?'jeda • ditiru':(S.o2 < 35 ? 'tarik udara' : !stiff&&onExhale()?'embus':S.entityState==='creeping'&&!S.exhaleKnown&&!stiff?'lalu gerak':'tenang'));

    // Breathing rhythm ring during Chest Crush
    hudHidden(E.breathGuide, !crushNow);
    if (crushNow) {
      var phase=clamp((S.elapsed-S.lastBreathTap)/breathGap,0,1);
      var scale=W.NightOptions?.still||W.NightOptions?.gentle?1:.65+.35*phase*(2-phase);
      E.breathRing.style.opacity=breathReady?'1':'.48';
      E.breathRing.style.transform = 'scale(' + scale.toFixed(3) + ')';
      for (var d = 0; d < E.breathDots.length; d++) {
        E.breathDots[d].classList.toggle('done', d < S.crushSteps);
      }
      hudText(E.breathGuideTxt, S.holdEyes
        ? (breathReady?'NAPAS SEKARANG':'tunggu lingkaran penuh')+' ('+S.crushSteps+'/3)'
        : 'tahan PEJAMKAN · ketuk NAPAS 3×');
    }

    // Closed-eyelid subtle whisper
    hudHidden(E.eyesCaption, !(S.lid > 0.86 && !crushNow));
    if (S.lid > 0.86 && !crushNow) {
      hudText(E.eyesCaption, stareDanger
        ? 'dia masih menatap... tahan sebentar lagi'
        : (S.o2 < 35 ? 'napasmu mulai menipis...' : inGlass ? 'kuku di kaca… lirik kanan dulu' : 'gelap di balik kelopak mata...'));
    }

    // Fade inner caption smoothly after duration
    if (S.elapsed > S.captionEnd && E.caption.style.opacity !== '0') {
      E.caption.style.opacity = '0';
    }
    E.hudTop.style.opacity = (1 - S.lid * 0.42).toFixed(2);
  }

  // ==========================================================================
  // LOOP 1–3: FULL-BLEED 240x380 PIXELATED BEDROOM & NIGHT-PASS RENDERER
  // ==========================================================================
  function renderScene(dt) {
    var t = S.mode === 'dread' ? S.elapsed+.35-S.dreadTimer : S.mode === 'playing' ? S.elapsed : S.demoTime;
    var playing = (S.mode === 'playing' || S.mode === 'dread');
    var pn = playing ? (S.panic / 100) : 0.12;

    // 3-Frame Lunging Jumpscare override!
    if (S.mode === 'scare' && HA) {
      W.KetindihanStage?.hide();
      var prog = 1 - clamp(S.scareTimer / 0.85, 0, 1);
      HA.drawLungingScare(ctx, VW, VH, S.scareArchetype, prog);
      // The involuntary blink becomes the last thing the player can still control.
      var squeeze=clamp((prog-.66)/.32,0,1);
      if(squeeze>0){
        ctx.save();
        ctx.fillStyle='#020204';
        var edge=VH*.54*squeeze*squeeze;
        for(var i=0;i<2;i++){
          ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,edge+14);
          ctx.quadraticCurveTo(VW/2,edge-19,VW,edge+14);ctx.lineTo(VW,0);ctx.fill();
          ctx.translate(0,VH);ctx.scale(1,-1);
        }
        drawEyelashFringe(ctx,squeeze*squeeze);
        ctx.restore();
      }
      return;
    }

    if (W.KetindihanStage?.present(E.canvas, {
      state:S,t,playing,pn,rhythm,drawMotor,drawUnderCloth,drawEyelashFringe
    })) return;

    // Subtle breathing bob & dread micro-tremor
    var bobY = M.sin(t * lerp(1.5, 4.2, pn)) * lerp(1.2, 2.8, pn);
    var jitterX = (playing && pn > 0.48) ? (M.random() - 0.5) * (pn - 0.48) * 3.5 : 0;
    var jitterY = (playing && pn > 0.48) ? (M.random() - 0.5) * (pn - 0.48) * 2.5 : 0;

    // Camera viewport offset inside 300x380 pre-baked bedroom panorama
    var camLook = playing ? S.lookX : M.sin(t * 0.22) * 0.28;
    var scrollX = M.round(((camLook + 1) * 0.5) * (PAN_W - VW));

    // Sudden camera snap zoom during 0.35s Dread-Beat!
    sctx.save();
    if (S.mode === 'dread') {
      var dz = 1 + (1 - S.dreadTimer / 0.35) * 0.36;
      sctx.translate(VW * 0.5, VH * 0.48);
      sctx.scale(dz, dz);
      sctx.translate(-VW * 0.5, -VH * 0.48);
    }

    // 1. Draw pre-baked bedroom panorama
    sctx.drawImage(panoCanvas, scrollX, 0, VW, VH, M.round(jitterX), M.round(bobY + jitterY), VW, VH);

    var wxOff = -scrollX + jitterX;
    var wyOff = bobY + jitterY;

    // 2. Left Moonlit Louvered Window (rain streaks + window stalker + slats + wall leaf shadow)
    drawWindowDynamic(sctx, wxOff, wyOff, t);

    // A sewing bobbin hanging by its own thread. Every successful grip unwinds another loop.
    sctx.save();
    sctx.translate(wxOff+82,wyOff+77);
    var loops=M.min(5,S.under?.grips||0);
    sctx.rotate(.07*M.sin(t*1.7)+pn*.12*M.cos(t*4));
    var drop=93+loops*9;
    sctx.strokeStyle='#9c473d';sctx.lineWidth=.8;
    sctx.beginPath();sctx.moveTo(0,0);sctx.lineTo(0,drop);sctx.stroke();
    sctx.translate(0,drop);
    sctx.fillStyle='#241918';sctx.fillRect(-4,0,8,14);
    sctx.fillStyle='#9e8360';sctx.fillRect(-6,0,12,2);sctx.fillRect(-6,12,12,2);
    for(var wound=0;wound<10-loops;wound++){
      sctx.fillStyle=wound%2?'#6d1d20':'#af453b';sctx.fillRect(-4,11-wound,8,1);
    }
    sctx.strokeStyle='#a68b79';sctx.beginPath();sctx.moveTo(-4,3);sctx.lineTo(7,15);sctx.stroke();
    sctx.strokeStyle='#9b392e';sctx.beginPath();sctx.moveTo(4,9);
    sctx.bezierCurveTo(14,27,-8,23,2,31+loops*3);sctx.stroke();sctx.restore();

    // 3. Antique Pendulum Wall Clock hands
    drawWallClockDynamic(sctx, wxOff + 97, wyOff + 140, t);

    // 4. Right Teak Wardrobe crack & fingers
    drawWardrobeDynamic(sctx, wxOff, wyOff, t);

    // 5. Glowing Crimson Digital Alarm Clock (02:30) on Nightstand!
    var clkX = wxOff + 219;
    var clkY = wyOff + 228;
    drawCrimsonAlarmDigits(sctx, clkX, clkY, S.wake ? S.wake.clock : (playing ? S.clockDisplay : '02:30'), t);
    if (S.wake && S.wake.portraits===2) {
      sctx.drawImage(panoCanvas,185,131,28,38,wxOff+88,wyOff+186,28,38);
    }

    // 6. Slow-Turning 3-Blade Overhead Ceiling Fan (top center)
    var fanAngle = playing ? S.fanAngle : (t * 1.15);
    drawCeilingFan(sctx, wxOff + 150, wyOff + 56, fanAngle);

    // 7. Primary Entity Stage 0 (Doorway Shadow) — behind bed!
    var entDist = playing ? S.entityDist : 0.08;
    var frameIdx = (M.floor(t * 6) % 2); // 6 FPS uncanny stutter!
    if (!S.wake && entDist < 0.32) {
      drawDoorwayEntity(sctx, wxOff + 150, wyOff + 214, entDist, frameIdx, t);
    }

    // A second silhouette stays in the doorway after the first has climbed onto the bed.
    if (playing && !S.wake && S.escapes && S.clockFrozen && entDist >= 0.32 && sprites.shadow1) {
      sctx.save();
      sctx.globalAlpha = 0.72;
      sctx.drawImage(sprites.shadow1, wxOff + 126, wyOff + 142, 48, 81);
      sctx.restore();
    }

    if(playing&&!S.wake&&rhythm&&(rhythm.visit>0||rhythm.echo>0||rhythm.listen>0)){
      // Breath clouds the glass on the wrong side of the room, revealing scratches.
      var b=rhythm, strength=M.min(1,M.max(b.visit,b.echo*2,b.listen)*2);
      sctx.save();sctx.translate(wxOff+(b.side<0?55:235),wyOff+141+b.pattern%6*8);
      sctx.globalAlpha=strength*(.68+.2*M.cos(t*5));
      var mist=sctx.createRadialGradient(0,0,1,0,0,32+6*M.sin(t*4));
      mist.addColorStop(0,'rgba(198,218,210,.55)');mist.addColorStop(1,'rgba(121,162,167,0)');
      sctx.fillStyle=mist;sctx.fillRect(-40,-40,80,80);
      sctx.strokeStyle='#242529';sctx.lineWidth=1.4;
      for(var scratch=0;scratch<3+b.pattern%3;scratch++){
        var tip=(scratch-2)*6;
        sctx.beginPath();sctx.moveTo(tip,-12-scratch);
        sctx.quadraticCurveTo(tip+5,2,tip-4,7+(b.pattern+scratch)%11+4*M.sin(t));sctx.stroke();
      }
      sctx.restore();
    }
    // 8. Foreground Blanket-Covered Knees & Feet (sags visibly as entity climbs!)
    drawBedBlanketAndFingers(sctx, wyOff, t, playing ? S.bedSag : 0, playing ? S.fingerTwitch : 0);

    // 9. Primary Entity Stages 1 -> 3 (Foot of Bed -> Crawling Knees -> Chest Crush!)
    if(playing&&!S.wake)drawMotor(sctx,t);
    if(playing&&S.under?.active)drawUnderCloth(sctx,S.under,t);
    else if (!S.wake && entDist >= 0.28) {
      drawBedClimbingEntity(sctx, wxOff + 150, wyOff, entDist, frameIdx, t);
    }

    // 10. Rare 0.35s silent peripheral corner silhouette flash
    if (playing && S.periphT > 0 && sprites.shadow1) {
      sctx.save();
      sctx.globalAlpha = 0.45 * (S.periphT / 0.35);
      var px = S.periphSide < 0 ? -24 : VW - 58;
      sctx.drawImage(sprites.shadow1, px, 118, 82, 112);
      sctx.restore();
    }

    // Light leaks through each louvre. Moving air tilts the scatter in unison.
    sctx.save();
    sctx.translate(wxOff, wyOff);
    sctx.globalCompositeOperation = 'screen';
    var shaft = sctx.createLinearGradient(62, 0, 201, 0);
    shaft.addColorStop(0, 'rgba(133,182,231,.145)');
    shaft.addColorStop(1, 'rgba(109,156,211,0)');
    sctx.fillStyle = shaft;
    for (var slat = 0; slat < 7; slat++) {
      var rayY = 136 + slat * 15;
      sctx.beginPath();
      sctx.moveTo(66, rayY); sctx.lineTo(210, rayY + 76 + M.sin(t*.42)*2);
      sctx.lineTo(210, rayY+88); sctx.lineTo(66, rayY+5); sctx.fill();
    }
    // A scratch runs down the portrait glass only when the room goes quiet.
    if (playing && S.clockFrozen) {
      sctx.fillStyle = 'rgba(240,232,186,.72)';
      sctx.fillRect(197,146,1,1);
      sctx.fillRect(201,146,1,1);
    }
    // A hallway lamp briefly outlines the visitor before a stare.
    var halo = sctx.createRadialGradient(165,164,1,165,164,35);
    halo.addColorStop(0, 'rgba(214,138,64,.36)'); halo.addColorStop(1,'rgba(93,44,12,0)');
    sctx.globalAlpha = S.clockFrozen ? .08 : .70 + .13 * M.sin(t*3);
    sctx.fillStyle = halo; sctx.fillRect(130,129,70,70);
    sctx.restore();

    // 11. Volumetric Floating Dust Motes in Moonlight
    if (HA) {
      HA.updateAndDrawDust(sctx, dustMotes, dt, t, VW, VH, 'rgba(182, 206, 228, 0.46)');
    }

    sctx.restore();

    // ---- LOOP 3: PER-PIXEL NIGHT PASS (MOONLIGHT + FAN SHADOW + BAYER 4x4 + RGB ABERRATION + EYELIDS) ----
    if (HA && HA.renderNightPass) {
      // Fan blade softly modulates moonlight brightness as blades cross overhead!
      var fanPulse = 0.88 + 0.12 * M.sin(fanAngle * 3.0);
      var beamCx = clamp(wxOff + 92 + M.sin(t * 0.4) * 6, -40, VW + 40);
      var beamCy = 186;
      var chestCrush = playing ? S.chest : 0;
      var chroma = (S.mode === 'dread') ? 2 : (chestCrush > 0.42 || pn > 0.66 ? 2 : (chestCrush > 0.15 || pn > 0.38 ? 1 : 0));

      var emissives = [
        { x: clkX - 2, y: clkY - 3, w: 40, h: 16, boost: 0.92 }
      ];
      if(playing&&S.wardActive){
        // Catchlights in the slit and the brass hardware below it.
        emissives.push({x:wxOff+247,y:wyOff+154,w:20,h:26,boost:.29*S.wardThreat},
          {x:wxOff+234,y:wyOff+185,w:45,h:47,boost:.13+.16*S.wardThreat});
      }

      HA.renderNightPass(sctx, ctx, outImg, {
        mode: 'flashlight',
        beamCx: beamCx,
        beamCy: beamCy,
        beamRadius: (172 - chestCrush * 58) * fanPulse,
        beamPower: (0.94 - chestCrush * 0.32) * fanPulse,
        ambient: 0.24 - chestCrush * 0.11,
        panic: clamp(pn + chestCrush * 0.42, 0, 1),
        eyelidAmt: playing ? S.lid : 0,
        chromaShift: chroma,
        time: t,
        emissiveBoxes: emissives
      });

      // Subtle organic eyelash fringe when eyelids are closing/opening
      if (playing && S.lid > 0.08 && S.lid < 0.94) {
        drawEyelashFringe(ctx, S.lid);
      }
    } else {
      ctx.drawImage(sceneCanvas, 0, 0);
    }
  }

  function drawWindowDynamic(g, wxOff, wyOff, t) {
    var x = wxOff + 16, y = wyOff + 124, w = 56, h = 132;
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();

    // Moon glow outside
    var mg = g.createRadialGradient(x + 40, y + 26, 3, x + 40, y + 26, 48);
    mg.addColorStop(0, 'rgba(182, 212, 245, 0.72)');
    mg.addColorStop(0.5, 'rgba(84, 118, 158, 0.25)');
    mg.addColorStop(1, 'rgba(20, 32, 48, 0)');
    g.fillStyle = mg;
    g.fillRect(x, y, w, h);

    // Swaying dark banana/tropical leaves outside glass
    var sway = M.sin(t * 1.1) * 4.5;
    g.fillStyle = '#0c131d';
    g.beginPath();
    g.moveTo(x - 4, y + h);
    g.quadraticCurveTo(x + 14 + sway, y + 72, x + 36 + sway * 1.2, y + 36);
    g.quadraticCurveTo(x + 22 + sway, y + 84, x + 12, y + h);
    g.fill();

    // Window stalker (kuntilanak) peering outside glass when winActive!
    if (S.winActive && S.winThreat > 0.05 && sprites.kunti0) {
      var sp = (M.floor(t * 6) % 2 === 0) ? sprites.kunti0 : sprites.kunti1;
      var rise = clamp(S.winThreat * 1.2, 0.15, 1);
      g.save();
      g.globalAlpha = clamp(0.35 + rise * 0.65, 0, 0.96);
      g.drawImage(sp, x - 4, y + h - 18 - rise * 92, 66, 86);
      g.restore();
    }

    // Animated rain streaks sliding down glass
    g.strokeStyle = 'rgba(176, 206, 238, 0.35)';
    g.lineWidth = 1;
    for (var i = 0; i < rainDrops.length; i++) {
      var r = rainDrops[i];
      var ry = y + ((r.y + t * r.spd) % (h + 16)) - 8;
      var rx = x + ((r.x + t * 8) % w);
      g.beginPath();
      g.moveTo(rx, ry);
      g.lineTo(rx - 1.5, ry + r.len);
      g.stroke();
    }

    // Wooden louvered slats (kisi-kisi nako) casting horizontal shadow bars
    g.fillStyle = 'rgba(18, 14, 11, 0.78)';
    for (var sy = y + 8; sy < y + h; sy += 13) {
      g.fillRect(x, sy, w, 4);
    }
    // The fingertips come through the opening, then hook over a slat.
    // Looking away reverses the grip with the actual danger, not a timer.
    if(S.winActive && S.winThreat>.16){
      var grip=clamp((S.winThreat-.16)/.72,0,1);
      if(W.NightOptions?.still||W.NightOptions?.gentle)grip=grip>.36?1:.29;
      g.translate(x+34,y+86);
      g.lineCap='round';
      for(var finger=0;finger<4;finger++){
        var root=finger*4,reach=grip*(18-M.abs(finger-1)*3);
        g.beginPath();g.moveTo(root,0);g.lineTo(root-2,-reach*.34);
        g.lineTo(root-4,reach*.46);g.lineTo(root-7,reach);
        g.strokeStyle='#130e17';g.lineWidth=4.6;g.stroke();
        g.strokeStyle='#abb6bb';g.lineWidth=3;g.stroke();
        g.strokeStyle='#77524a';g.lineWidth=1.6;g.beginPath();
        g.moveTo(root-7,reach);g.lineTo(root-9,reach+grip*5);g.stroke();
      }
    }
    g.restore();

    // Slanted moonlight shaft cast onto damp bedroom plaster wall beside window!
    var shaft = g.createLinearGradient(x + w, y + 20, x + w + 58, y + h + 30);
    shaft.addColorStop(0, 'rgba(140, 174, 212, 0.14)');
    shaft.addColorStop(1, 'rgba(140, 174, 212, 0)');
    g.fillStyle = shaft;
    g.beginPath();
    g.moveTo(x + w, y + 10);
    g.lineTo(x + w + 60, y + 48);
    g.lineTo(x + w + 46, y + h + 34);
    g.lineTo(x + w, y + h);
    g.closePath();
    g.fill();
  }

  function drawWallClockDynamic(g, cx, cy, t) {
    // Minute & hour hands stuck near 02:30
    g.strokeStyle = '#181410';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(cx, cy); g.lineTo(cx + 3.5, cy + 1.2);
    g.moveTo(cx, cy); g.lineTo(cx, cy + 5);
    g.stroke();

    // Swinging brass pendulum (freezes completely when entity stares!)
    var ang = S.clockFrozen ? 0.12 : M.sin(t * M.PI) * 0.24;
    g.save();
    g.translate(cx, cy + 11);
    g.rotate(ang);
    g.strokeStyle = '#9e8450';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(0, 11);
    g.stroke();
    g.fillStyle = '#bca062';
    g.beginPath();
    g.arc(0, 12, 2, 0, M.PI * 2);
    g.fill();
    g.restore();
  }

  function drawWardrobeDynamic(g, wxOff, wyOff, t) {
    var load=S.wardActive?S.wardThreat:0, edge=2+load*10;
    var still=W.NightOptions?.still||W.NightOptions?.gentle;
    var watched=S.lookX>.45&&!S.holdEyes&&S.lid<.65;
    // The nightstand occludes the bottom of both doors. A family thread
    // joins the pull rings and goes taut before the wood separates.
    g.save();g.translate(M.round(wxOff)+257,M.round(wyOff)+118);
    g.beginPath();g.rect(-34,0,68,121);g.clip();
    g.fillStyle='#030305';g.fillRect(-edge,0,edge*2,121);
    if(load>.14){
      g.save();g.beginPath();g.rect(-edge,0,edge*2,112);g.clip();
      g.translate(4-load*5,64-load*14);
      g.rotate(watched?-.18:.13);
      var sp=load>.79?sprites.hag1:sprites.hag0;
      if(sp){g.globalAlpha=.5+load*.42;g.drawImage(sp,-23,-32,46,60);}
      g.globalAlpha=1;
      // A single eye follows the gaze before pulling into the cabinet.
      var lid=watched?clamp((load-.48)*3,.36,1.35):1.95;
      g.fillStyle='#090708';g.beginPath();g.ellipse(-3,-5,6,3.6,-.14,0,6.29);g.fill();
      g.fillStyle='#d7cbaf';g.beginPath();g.ellipse(-3,-5,4,lid,-.12,0,6.29);g.fill();
      if(lid>.8){
        g.fillStyle='#211716';g.beginPath();g.arc(-4,-5,lid*.87,0,6.29);g.fill();
        g.fillStyle='#f9e5d0';g.fillRect(-5,-6,1,1);
      }
      g.restore();
    }
    for(var side=-1;side<=1;side+=2){
      g.save();g.scale(side,1);g.translate(edge,0);
      g.fillStyle='#291911';g.fillRect(0,0,5,121);
      g.fillStyle=load>.5?'#a7734b':'#68472f';g.fillRect(0,1,1.4,120);
      g.fillStyle='#100b09';g.fillRect(4,1,1,120);
      g.fillStyle='#684b32';g.beginPath();g.ellipse(8,74,4,9,0,0,6.29);g.fill();
      g.fillStyle='#d5ac68';g.fillRect(7,68,2,2);
      g.strokeStyle='#c59554';g.lineWidth=1.5;
      g.beginPath();g.ellipse(8,79,3.5,5,0,0,6.29);g.stroke();
      g.restore();
    }
    var sag=M.max(0,1-load*1.75)*16;
    g.strokeStyle='#c34231';g.lineWidth=1.3;
    g.beginPath();g.moveTo(-edge-8,82);g.quadraticCurveTo(0,82+sag,edge+8,82);g.stroke();
    if(load>.18){
      g.lineCap='round';
      for(var f=0;f<4;f++){
        var grip=clamp((load-.18-f*.063)*2.2,0,1);
        if(!grip)continue;
        var y=87+f*5.5, tip=-edge-grip*(9+M.sin(f)*5)+(still?0:M.sin(t*4-f));
        g.beginPath();g.moveTo(-edge+3,y+4);g.quadraticCurveTo(-edge-2,y-3,tip,y);
        g.strokeStyle='#130e0d';g.lineWidth=6;g.stroke();
        g.strokeStyle='#958676';g.lineWidth=4;g.stroke();
        g.strokeStyle='#d5bda4';g.lineWidth=1;g.beginPath();
        g.moveTo(tip,y-1);g.lineTo(tip+4*grip,y-1.5);g.stroke();
        g.strokeStyle='#51362c';g.lineWidth=2.6;g.beginPath();
        g.moveTo(tip+1,y);g.lineTo(tip-2*grip,y+1);g.stroke();
      }
    }
    g.restore();
  }

  // Seven-segment masks, including the horizontal bars of the blackout state.
  var alarmMasks=[63,6,91,79,102,109,125,7,127,111];
  var alarmSegments=[[1,0,4,1],[5,1,1,3],[5,5,1,3],[1,8,4,1],[0,5,1,3],[0,1,1,3],[1,4,4,1]];
  function drawCrimsonAlarmDigits(g, x, y, text, t) {
    var flicker = (S.clockFrozen && M.sin(t * 28) > 0.7) ? 0.45 : 0.96;
    // Soft red LED halo seated cleanly inside alarm clock bezel
    g.fillStyle = 'rgba(210, 26, 36, ' + (0.20 * flicker).toFixed(2) + ')';
    g.fillRect(x - 2, y - 3, 39, 15);

    g.save();g.translate(M.round(x),M.round(y));
    g.fillStyle='#291216';g.fillRect(-1,-2,37,13);
    g.fillStyle='#6d6055';g.fillRect(2,-5,9,2);g.fillRect(14,-5,4,2);
    g.fillStyle='#af9680';g.fillRect(2,-5,9,1);
    g.fillStyle='#9d3434';g.fillRect(-1,-2,37,1);
    g.globalAlpha*=flicker;
    for(var digit=0;digit<text.length;digit++){
      if(text[digit]===':'){
        g.fillStyle=S.clockFrozen||M.sin(t*6.28)>0?'#ff8056':'#882326';
        g.fillRect(16,2,2,2);g.fillRect(16,6,2,2);continue;
      }
      var mask=alarmMasks[text[digit]]||64;
      for(var seg=0;seg<7;seg++){
        var box=alarmSegments[seg];
        g.fillStyle=(mask&(1<<seg))?'#ff654e':'#50191a';
        g.fillRect((digit<2?2:0)+digit*7+box[0],box[1],box[2],box[3]);
      }
    }
    g.fillStyle='#ffc7a61f';g.beginPath();g.moveTo(0,-1);g.lineTo(23,-1);g.lineTo(10,10);g.lineTo(0,10);g.fill();
    g.restore();
  }

  function drawCeilingFan(g, cx, cy, angle) {
    // Organic soft moonlight ceiling bounce behind fan (zero rectangular edges!)
    var fanGlow = g.createRadialGradient(cx, cy + 4, 8, cx, cy + 4, 78);
    fanGlow.addColorStop(0, 'rgba(126, 152, 184, 0.22)');
    fanGlow.addColorStop(0.55, 'rgba(84, 108, 138, 0.10)');
    fanGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = fanGlow;
    g.fillRect(cx - 82, cy - 60, 164, 128);

    g.save();
    g.translate(cx, cy);
    // Perspective squash (upward-angled ceiling view!)
    g.scale(1.0, 0.44);

    // Soft cast shadow of fan blades on ceiling plaster
    g.save();
    g.translate(5, 16);
    g.fillStyle = 'rgba(4, 5, 8, 0.48)';
    for (var sb = 0; sb < 3; sb++) {
      g.save();
      g.rotate(angle + sb * (M.PI * 2 / 3));
      g.fillRect(-5, 6, 10, 62);
      g.restore();
    }
    g.restore();

    // 3 dark metal blades with subtle silver-blue moonlight leading-edge rim
    for (var b = 0; b < 3; b++) {
      g.save();
      g.rotate(angle + b * (M.PI * 2 / 3));
      g.fillStyle = '#242830';
      g.fillRect(-5, 8, 10, 62);
      g.fillStyle = '#526072';
      g.fillRect(-4, 10, 2.5, 58);
      g.restore();
    }

    // Center motor housing & metallic rim
    g.fillStyle = '#383e48';
    g.beginPath();
    g.arc(0, 0, 12, 0, M.PI * 2);
    g.fill();
    g.strokeStyle = '#627082';
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = '#14161a';
    g.beginPath();
    g.arc(0, 0, 5, 0, M.PI * 2);
    g.fill();
    g.restore();

    // Ceiling downrod stem & canopy
    g.fillStyle = '#282c34';
    g.fillRect(cx - 2, cy - 56, 4, 56);
    g.fillStyle = '#404854';
    g.fillRect(cx - 1, cy - 56, 1, 56);
  }

  function drawDoorwayEntity(g, cx, cy, dist, frameIdx, t) {
    var sp = frameIdx === 0 ? sprites.shadow0 : sprites.shadow1;
    if (!sp) return;
    var prog = clamp(dist / 0.32, 0, 1);
    var scale = lerp(0.55, 0.85, prog);
    var dw = sp.width * scale;
    var dh = sp.height * scale;
    var warning=S.entityState==='warn_stare'?clamp(1-S.entityTimer/1.45,0,1):S.entityState==='staring'?1:0;
    var sway=M.sin(t*1.4)*1.5+warning*(S.gazeFoiled?-5:4+S.lookX*4);
    // The body stays planted. The neck rolls forward before eye contact.
    if(warning>0){
      g.save();g.translate(cx+24,cy+3);
      g.strokeStyle='#70604d';g.lineCap='round';
      for(var finger=0;finger<4;finger++){
        var reach=(10+M.sin(finger)*3)*warning;
        g.lineWidth=2.4;g.beginPath();g.moveTo(3,finger*3);
        g.quadraticCurveTo(-3,finger*3-2,-reach,finger*3+warning*3);g.stroke();
      }
      g.restore();
    }

    g.save();
    g.globalAlpha = clamp(0.55 + prog * 0.42, 0, 0.96);
    // Tall dark torso extending down inside doorway
    g.fillStyle = '#050507';
    g.beginPath();
    g.moveTo(cx+sway,cy-3);
    g.bezierCurveTo(cx-dw*.39,cy+4,cx-dw*.26,cy+31,cx-dw*.4,cy+85);
    g.lineTo(cx+dw*.32,cy+85);
    g.bezierCurveTo(cx+dw*.23,cy+40,cx+dw*.4,cy+7,cx+sway,cy-3);
    g.fill();
    for (var strand = 0; strand < 12; strand++) {
      var edge = cx + (strand%2 ? 1 : -1) * (dw*.24+strand*.38);
      g.strokeStyle = 'rgba(6,5,6,.55)';
      g.lineWidth = .8;
      g.beginPath(); g.moveTo(cx+sway,cy-4);
      g.quadraticCurveTo(edge,cy+6,edge + 2*M.sin(t+strand),cy+24+strand*3);
      g.stroke();
    }
    g.save();g.translate(cx+sway,cy);g.rotate(warning*.23);
    g.drawImage(sp,-dw*.5,-dh*.55,dw,dh);g.restore();
    if (S.mode === 'playing' && (S.entityState === 'warn_stare' || S.entityState === 'staring')) {
      var eg = g.createRadialGradient(cx + sway, cy - dh * 0.14, 2, cx + sway, cy - dh * 0.14, dw * 0.48);
      eg.addColorStop(0, 'rgba(218, 224, 232, 0.28)');
      eg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = eg;
      g.beginPath();
      g.arc(cx + sway, cy - dh * 0.14, dw * 0.48, 0, M.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(242, 246, 240, 0.85)';
      g.fillRect(cx + sway - 4, cy - dh * 0.16, 2, 2);
      g.fillRect(cx + sway + 3, cy - dh * 0.16, 2, 2);
    }
    g.restore();
  }

  function drawBedBlanketAndFingers(g, wyOff, t, sag, twitch) {
    var baseY = 294 + wyOff * 0.45;
    var sagPx = sag * 22;

    g.save();
    // Curved silhouette of your blanket-covered knees & feet at bottom of view!
    g.beginPath();
    g.moveTo(-10, VH + 10);
    g.lineTo(-10, baseY + 18);
    // Left knee mound
    g.quadraticCurveTo(56, baseY - 14 + sagPx * 0.7, 112, baseY + 12 + sagPx);
    // Dip between feet / where entity perches!
    g.quadraticCurveTo(132, baseY + 20 + sagPx * 1.25, 152, baseY + 10 + sagPx);
    // Right knee / foot mound
    g.quadraticCurveTo(196, baseY - 10 + sagPx * 0.65, VW + 10, baseY + 22);
    g.lineTo(VW + 10, VH + 10);
    g.closePath();
    g.clip();

    if (texBlanket) {
      g.drawImage(texBlanket, 0, baseY - 20, VW, 125);
    } else {
      g.fillStyle = '#242b38';
      g.fillRect(0, baseY - 20, VW, 125);
    }

    // Deep mattress fold shadows
    var foldG = g.createLinearGradient(0, baseY - 14, 0, VH);
    foldG.addColorStop(0, 'rgba(130, 152, 180, 0.16)');
    foldG.addColorStop(0.28, 'rgba(12, 15, 22, 0.35)');
    foldG.addColorStop(1, 'rgba(4, 5, 8, 0.85)');
    g.fillStyle = foldG;
    g.fillRect(0, baseY - 20, VW, 125);
    g.restore();

    // Subtle moonlit blanket top contour rim
    g.strokeStyle = 'rgba(164, 190, 222, 0.32)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(0, baseY + 16);
    g.quadraticCurveTo(56, baseY - 14 + sagPx * 0.7, 112, baseY + 12 + sagPx);
    g.quadraticCurveTo(132, baseY + 20 + sagPx * 1.25, 152, baseY + 10 + sagPx);
    g.quadraticCurveTo(196, baseY - 10 + sagPx * 0.65, VW, baseY + 20);
    g.stroke();

    // Your paralyzed left hand / thumb resting on blanket above bottom deck (twitches on GERAK JARI!)
    var fx = 30;
    var fy = baseY + 14 + sagPx * 0.45;
    var awake=clamp(S.nerve/100,0,1);
    var tw=twitch>0&&!W.NightOptions?.still?M.sin(twitch*M.PI*3)*(1-awake)*3.5:0;
    var control=awake*(.45+.55*M.sin(twitch*M.PI));
    g.save();
    g.translate(fx, fy);
    g.fillStyle = '#6c645c';
    // Palm & wrist resting on blanket fold
    g.lineCap='round';
    g.beginPath();g.moveTo(-7,44);g.lineTo(1,13);g.lineWidth=15;
    g.strokeStyle='#4d4845';g.stroke();
    g.beginPath();g.ellipse(3,10,10,12,.25,0,6.29);g.fill();
    for(var d=0;d<5;d++){
      var bend=control*[3,10,9,7,5][d];
      var tx=d*4-5,ty=[-3,-7,-10,-8,0][d]-tw*(d>.5?.8:.3);
      var endX=tx+2+tw*.38+bend*.25;
      g.beginPath();g.moveTo(tx,8);g.lineTo(tx+d*.7,ty+4-bend*.24);g.lineTo(endX,ty+bend);
      g.strokeStyle='#26282b';g.lineWidth=4.6;g.stroke();
      g.strokeStyle='#87796d';g.lineWidth=3.1;g.stroke();
      g.fillStyle='#b6a590';g.fillRect(endX-1,ty+bend,1.6,2.2);
    }
    if (twitch > 0.08) {
      g.strokeStyle = 'rgba(224, 196, 138, ' + (twitch * 0.75).toFixed(2) + ')';
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(8, -2, 7 + (1 - twitch) * 9, 0, M.PI * 2);
      g.stroke();
    }
    g.restore();
  }

  function drawMotor(g,t){
    var m=S.motor;if(!m||(!m.reach&&motorBox.hidden))return;
    var index=m.reach>0&&m.last>=0?m.last:m.next;
    var x=[57,194,152][index],y=294-M.sin(M.min(.64,m.reach)*4.9)*19;
    g.save();g.translate(x,y);g.lineCap='round';
    g.strokeStyle='#7c8998';g.lineWidth=1.1;
    for(var i=-2;i<=2;i++){
      g.beginPath();g.moveTo(i*4,-2);g.quadraticCurveTo(i*15,12,i*8,41);g.stroke();
    }
    if(m.rare||m.miss){
      var pull=9*M.sin(t*3);
      g.translate(0,pull-7);g.rotate(.24*M.sin(t*2));
      g.strokeStyle='#14171b';g.lineWidth=14;g.beginPath();g.moveTo(-5,31);g.lineTo(-4,-4);g.stroke();
      for(var k=0;k<5;k++){
        var dx=k*4-9;
        g.beginPath();g.moveTo(dx*.57,1);g.lineTo(dx,-17+M.abs(dx*.6));g.lineTo(dx+5,-19+4*M.sin(t*5+k));
        g.strokeStyle='#161418';g.lineWidth=5;g.stroke();
        g.strokeStyle='#887666';g.lineWidth=2.4;g.stroke();
      }
      if(m.rare&&sprites.hag1){g.globalAlpha=.68;g.drawImage(sprites.hag1,-15,-49,29,37);}
    }
    g.restore();
  }
  function drawUnderCloth(g,b,t){
    var p=b.progress,scale=.58+p*1.32;
    var still=W.NightOptions?.still||W.NightOptions?.gentle;
    // Shift weight onto the next hand during the gap between pulls, including
    // the shorter nightmare beat. Only a fully loaded hand exposes its nails.
    var phase=(b.age-1.2)/(S.nightmare?1.69:2.14)-b.step;
    var pinned=b.pinnedStep===b.step&&!b.planted;
    var shift=pinned?clamp((phase-.92)/.08,0,1):clamp((phase-.53)/.47,0,1);
    shift=shift*shift*(3-2*shift);
    var load=b.side*(1-2*shift);
    var release=b.withdraw>0?.92-b.withdraw:b.age-b.last;
    var snap=still||!b.planted?0:M.sin(clamp(release/.35,0,1)*M.PI);
    var x=120+(still?0:load*(8-5*snap)), y=304-p*134+(still?0:M.sin(t*6)*2+snap*13);
    g.save();
    // A taut ridge rises from the ankles. Stitch lines converge at the head.
    g.beginPath();g.moveTo(-8,VH);g.lineTo(-8,319);
    g.bezierCurveTo(x-62,296,x-44*scale,y-18*scale,x,y-23*scale);
    g.bezierCurveTo(x+49*scale,y-21*scale,x+58,312,VW+10,318);
    g.lineTo(VW+10,VH);g.closePath();g.clip();
    var drape=g.createLinearGradient(x-63*scale,0,x+62*scale,0);
    drape.addColorStop(0,'#121721');drape.addColorStop(.34,'#647184');
    drape.addColorStop(.54,'#455267');drape.addColorStop(.8,'#1a2431');drape.addColorStop(1,'#10151c');
    g.fillStyle=drape;g.fillRect(0,82,VW,VH);
    if(texBlanket){g.globalAlpha=.38;g.drawImage(texBlanket,0,y-55,VW,VH-y+55);g.globalAlpha=1;}
    for(var k=-7;k<=7;k++){
      var crease=x+k*2.4*scale,base=123+k*17,arc=x+k*(9+p*4);
      var start=y-23*scale+M.abs(k)*3;
      g.beginPath();g.moveTo(crease,start);
      g.quadraticCurveTo(arc,y+35*scale,base,VH);
      g.lineTo(base+7,VH);g.quadraticCurveTo(arc+8,y+43*scale,crease,start);
      g.fillStyle=k%2?'#080d1869':'#a4b2c524';g.fill();
      g.strokeStyle=k%2?'#0a0e1a66':'#c4cfd52e';g.lineWidth=.7;g.stroke();
    }
    // A stripe deforms over the face and sags where the hands load the fabric.
    for(var hem=0;hem<3;hem++){
      var hY=y+(21+hem*3)*scale;
      g.strokeStyle=hem===1?'#14192393':'#a397807a';g.lineWidth=hem===1?2.3:.9;
      g.beginPath();g.moveTo(-4,hY+49);g.quadraticCurveTo(x-42,hY+6,x,hY);
      g.quadraticCurveTo(x+37,hY+9,VW+4,hY+51);g.stroke();
    }
    if(pinned||b.pinnedStep===b.step+1){
      g.save();g.translate(x+29,y+27);
      g.strokeStyle='#e0cba1';g.lineWidth=1;
      g.beginPath();g.moveTo(-27,-36);g.lineTo(0,0);g.lineTo(33,58);g.stroke();
      g.fillStyle='#b4895c';g.beginPath();g.arc(0,0,7,0,6.29);g.fill();g.stroke();
      g.fillStyle='#271b14';
      for(var hole=0;hole<4;hole++)g.fillRect((hole%2)*4-3,(hole>>1)*4-3,2,2);
      g.restore();
    }
    g.restore();
    g.save();g.translate(x,y);g.scale(scale,scale);
    var skin=g.createRadialGradient(-6,-11,2,0,2,23);
    skin.addColorStop(0,'rgba(162,174,185,.48)');skin.addColorStop(1,'rgba(13,21,29,0)');
    g.fillStyle=skin;g.fillRect(-24,-24,48,48);
    // The pressure of a jaw pulls the weave tight before the hands reach.
    g.save();
    if(!still)g.rotate(.14*load-b.side*snap*.24);
    g.globalAlpha=.29+.43*p;
    g.drawImage(b.contact?sprites.hag1:sprites.hag0,-19,-22,38,48);
    g.globalAlpha=.37;g.strokeStyle='#969caa';g.lineWidth=.4;
    for(var seam=-4;seam<=5;seam++){
      g.beginPath();g.moveTo(-15,seam*3);g.quadraticCurveTo(-1,seam*2.5-3,15,seam*3+2);g.stroke();
    }
    g.restore();
    for(var side of [-1,1]){
      var press=side===b.side&&b.contact;
      var lead=still?(press?1:.1):.1+.9*(side===b.side?
        (b.planted?1-clamp(release*6,0,1):1-shift):shift);
      g.save();g.scale(side,1);g.translate(28+snap*4,12-27*lead);g.rotate(-.53*lead-.07);
      // The forearm is still under tension. Cloth catches on the wrist and
      // stretches between knuckles before the nails break through at contact.
      var fold=g.createLinearGradient(-9,0,10,0);
      fold.addColorStop(0,'#242f41');fold.addColorStop(.28,'#53647e');
      fold.addColorStop(.47,press?'#a09688':'#808da0');fold.addColorStop(.86,'#343f52');fold.addColorStop(1,'#151f31');
      g.lineJoin='round';g.lineCap='round';
      var sleeve=g.createLinearGradient(-1,9,-6,48);
      sleeve.addColorStop(0,press?'#8a8176':'#6e7d94');sleeve.addColorStop(.64,'#394862ac');sleeve.addColorStop(1,'#1e2a4000');
      g.fillStyle=sleeve;g.beginPath();g.moveTo(-6,8);g.quadraticCurveTo(-5,17,-21,47);
      g.lineTo(-2,51);g.quadraticCurveTo(2,26,6,21);g.lineTo(6,8);g.fill();
      g.beginPath();g.moveTo(-9,23);g.quadraticCurveTo(-5,18,-7,5);
      g.lineTo(-9,-3);g.quadraticCurveTo(-4,-9,7,-5);g.lineTo(8,2);
      g.bezierCurveTo(4,8,10,15,5,24);g.quadraticCurveTo(-1,28,-9,23);
      g.fillStyle=fold;g.fill();
      g.strokeStyle='#182332a0';g.lineWidth=1;g.stroke();
      g.beginPath();g.moveTo(-5,9);g.lineTo(1,11);g.lineTo(7,8);
      g.moveTo(-9,21);g.quadraticCurveTo(-4,24,5,22);g.moveTo(-8,19);g.lineTo(-1,21);
      g.moveTo(-9,26);g.lineTo(-2,30);g.lineTo(4,26);g.strokeStyle='#99a4b680';g.lineWidth=.8;g.stroke();
      for(var j=0;j<5;j++){
        var length=[8,15,18,16,12][j],spread=(j-2)*(3.4+lead*.9);
        var tipX=spread-3.4*lead,tipY=-length+(still?0:2*(1-lead)*M.sin(t*4+j))+snap*(j+1);
        g.beginPath();g.moveTo((j-2)*2,2);g.lineTo(spread,-length*.67);g.lineTo(tipX,tipY);
        g.strokeStyle='#121b27';g.lineWidth=4.3;g.stroke();
        g.strokeStyle=press?'#938779':'#657186';g.lineWidth=3.1;g.stroke();
        g.strokeStyle=press?'#c7bba2':'#96a4ba';g.lineWidth=1.2;g.stroke();
        g.fillStyle='#242732b0';g.fillRect(spread-1.3,-length*.67,2.6,1);
        if(press){g.fillStyle='#e3d6b8';g.fillRect(tipX-.8,tipY-1,1.6,3);}
      }
      g.restore();
    }

    g.restore();
  }

  var quietBed=matchMedia('(prefers-reduced-motion: reduce)');
  function hushHand(g,x,y,size,headX,headY,rise){
    // One hand leaves the sheet. The other carries the whole weight.
    var u=rise*rise*(3-2*rise);
    var px=lerp(x,headX-5*size,u),py=lerp(y,headY+25*size,u)-14*M.sin(M.PI*u);
    var elbowX=x-9*size+8*u,elbowY=y-24*size+42*size*u;
    g.save();g.lineCap='round';g.lineJoin='round';
    g.beginPath();g.moveTo(headX-42*size,headY-8);
    g.quadraticCurveTo(elbowX-11,elbowY-13,elbowX,elbowY);
    g.strokeStyle='#08080b';g.lineWidth=24*size;g.stroke();
    g.strokeStyle='#201e24';g.lineWidth=16*size;g.stroke();
    g.strokeStyle='#393639';g.lineWidth=3*size;g.stroke();
    var len=M.hypot(px-elbowX,py+5-elbowY);
    g.save();g.translate(elbowX,elbowY);
    g.rotate(M.atan2(py+5-elbowY,px-elbowX));
    var skin=g.createLinearGradient(0,-9*size,0,8*size);
    skin.addColorStop(0,'#332620');skin.addColorStop(.2,'#ac9880');
    skin.addColorStop(.45,'#756452');skin.addColorStop(1,'#20191c');
    g.fillStyle=skin;g.beginPath();g.moveTo(0,-8*size);
    g.quadraticCurveTo(len*.6,-7*size,len,-5*size);g.lineTo(len,5*size);
    g.bezierCurveTo(len*.4,4*size,-6,15*size,0,-8*size);g.fill();
    for(var fold=0;fold<6;fold++){
      g.beginPath();g.moveTo(fold*1.7,-9*size);
      g.lineTo(5+fold*1.5,8*size);
      g.strokeStyle=fold%2?'#534948':'#151418';g.lineWidth=1.9;g.stroke();
    }
    g.strokeStyle='#392e2a88';g.lineWidth=.9;g.beginPath();g.moveTo(10,1);
    g.quadraticCurveTo(len*.6,-4,len,-1);g.stroke();g.restore();
    g.translate(px,py);g.scale(size,size);g.rotate((1-u)*-2.8-.1);
    g.fillStyle='#544940';g.beginPath();g.ellipse(0,1,11,13,-.2,0,6.29);g.fill();
    g.strokeStyle='#993a2e';g.lineWidth=2;g.beginPath();
    g.moveTo(-8,9);g.lineTo(6,12);g.lineTo(10,19);g.stroke();
    for(var j=0;j<5;j++){
      var base=8-j*4.3;
      var curl=clamp((rise-.1*j)*2.1,0,1);
      var bx=base+(2-j)*1.3,by=-13+(j===0?9:j*.5);
      var tx=j===1?5:bx-curl*3,ty=j===1?-25-8*u:by-7+curl*13;
      g.beginPath();g.moveTo(base,1);g.lineTo(bx,by);
      g.quadraticCurveTo(bx+1,by-5,tx,ty);
      g.strokeStyle='#17151a';g.lineWidth=6.3;g.stroke();
      g.strokeStyle=j===1?'#a69780':'#73614f';g.lineWidth=4.4;g.stroke();
      g.fillStyle='#413630';g.fillRect(bx-1.5,by+1,3,.9);
      g.strokeStyle='#3d2725';g.lineWidth=2.8;g.beginPath();g.moveTo(tx,ty);g.lineTo(tx+.6,ty+2);g.stroke();
      if(j===1){g.fillStyle='#dbcaab';g.fillRect(bx-2,by,1.3,4);}
    }
    g.restore();
  }
  function drawBedClimbingEntity(g, cx, wyOff, dist, frameIdx, t) {
    var sp = frameIdx === 0 ? sprites.hag0 : sprites.hag1;
    if (!sp) return;

    // prog: 0 (foot of bed) -> 0.5 (knees) -> 1.0 (crouched directly over your chest!)
    var prog = clamp((dist - 0.28) / 0.72, 0, 1);
    var scale = lerp(0.88, 2.05, prog);
    var dw = sp.width * scale;
    var dh = sp.height * scale;

    var still=quietBed.matches||W.NightOptions?.still||W.NightOptions?.gentle;
    var hush=S.entityState==='warn_stare'?clamp(1-S.entityTimer/(S.hard?1.15:1.45),0,1):
      S.entityState==='staring'&&!S.gazeFoiled?1:0;
    var listening=S.entityState==='staring'&&S.gazeFoiled;
    if(listening&&S.holdEyes)hush=clamp(1-(S.stillGaze-1.45)*2.4,0,1);
    if(still)hush=hush>0?1:0;
    if(hush||still)sp=S.entityState==='staring'?sprites.hag1:sprites.hag0;
    var ex = cx+(still?0:M.sin(t*2.1)*1.5*(1-hush));
    var lean=listening?(S.lookX>0?-1:1):S.entityState==='warn_stare'?S.lookX*.7:0;
    ex+=lean*11;
    var ey = lerp(258, 178, prog) + wyOff * 0.65 + M.abs(lean)*5;
    // Advance the crawl by distance. A stalled apparition keeps a planted hand.
    var crawl=still?0:prog*4.5;
    var weight=M.sin(crawl*M.PI*2);
    ex+=weight*(3+prog*4);
    ey+=M.abs(weight)*4;

    g.save();

    // Soft grounded mattress contact shadow where entity weighs down the blanket
    var contactY = lerp(304, 278, prog) + wyOff * 0.45;
    var cg = g.createRadialGradient(ex, contactY, 6, ex, contactY, dw * 0.58);
    cg.addColorStop(0, 'rgba(2, 2, 4, 0.72)');
    cg.addColorStop(1, 'rgba(2, 2, 4, 0)');
    g.fillStyle = cg;
    g.beginPath();
    g.ellipse(ex, contactY, dw * 0.58, 16 + prog * 10, 0, 0, M.PI * 2);
    g.fill();

    // Heavy dark hunched torso & shoulders looming over blanket
    g.fillStyle = 'rgba(6, 6, 9, 0.92)';
    g.beginPath();
    g.ellipse(ex, ey + dh * 0.36, dw * 0.46, dh * 0.42, 0, 0, M.PI * 2);
    g.fill();

    // The head counter-rotates as the shoulder carries the load.
    g.save();g.translate(ex,ey);g.rotate(-.095*weight+lean*.105);
    g.drawImage(sp,-dw*.5,-dh*.52,dw,dh);
    g.restore();

    // Shoulders push up under the cotton. Each crooked hand lands on a different beat.
    if (prog > .04) {
      for (var side=-1; side<=1; side+=2) {
        var cycle=(crawl+(side>0?.5:0))%1;
        var swing=clamp((cycle-.57)/.43,0,1);
        var lift=M.sin(swing*M.PI);
        var reach=swing*swing*(3-2*swing)-cycle;
        var creep = (still?0:M.sin(t*2.7+side*1.6))*.32+lean*side;
        var palmX=cx+side*(46+prog*51+reach*11+lift*4)+lean*5;
        var palmY=contactY-6+creep*4+reach*16-lift*14;
        var handScale=.65+prog*.7;
        var signal=side<0&&hush>0;
        g.save();
        g.translate(palmX,palmY+lift*15+handScale*17);
        g.globalAlpha=clamp(prog*4,0,1)*(1-lift*.8)*(signal?1-hush:1);
        g.fillStyle='#08070a';
        g.beginPath();g.ellipse(0,0,25*handScale,10*handScale,-side*.27,0,6.29);g.fill();
        for(var crease=-2;crease<=2;crease++){
          g.strokeStyle=crease%2?'#1c1922':'#61554e';
          g.lineWidth=.8;g.beginPath();g.moveTo(crease*5,2);
          g.quadraticCurveTo(crease*9,13,crease*16,18-crease*2);g.stroke();
        }
        g.restore();
        if(signal){
          hushHand(g,palmX,palmY,handScale,ex,ey+dh*.05,hush);
          continue;
        }
        g.save();
        g.translate(palmX,palmY);
        g.scale(side*handScale,handScale);g.rotate(lift*.25);
        g.globalAlpha = clamp(prog*4,0,1);
        // A rumpled sleeve connects the foreshortened wrist to the shoulder.
        g.fillStyle='#19191c';
        g.beginPath();g.moveTo(-36,-53);g.quadraticCurveTo(-8,-70,1,-42);
        g.lineTo(4,-28);g.quadraticCurveTo(-11,-24,-20,-28);g.fill();
        g.strokeStyle='#3e3733';g.lineWidth=1.4;
        g.beginPath();g.moveTo(-27,-52);g.quadraticCurveTo(-4,-55,-3,-38);g.stroke();
        // Thin, mottled wrist narrows before the metacarpals.
        var skin=g.createLinearGradient(-14,0,14,0);
        skin.addColorStop(0,'#17171b');skin.addColorStop(.34,'#9a9280');
        skin.addColorStop(.69,'#585044');skin.addColorStop(1,'#28252a');
        g.fillStyle=skin;
        g.beginPath();g.moveTo(-12,-28);g.lineTo(2,-30);
        g.quadraticCurveTo(10,-20,9,-8);g.lineTo(13,3);
        g.lineTo(-11,5);g.lineTo(-7,-13);g.fill();
        g.lineCap='round';
        for(var digit=0;digit<5;digit++) {
          var x=-11+digit*5.5, y=digit===0? -4 : 1;
          var curl=(still?0:2*M.sin(digit*.8+t*3.4+side))-lift*(5+digit*.7)-5*S.chest+lean*side*4;
          var bend=x+(digit-2)*2;
          var tip=13+([0,7,10,8,4][digit])+curl;
          g.strokeStyle='#393336';g.lineWidth=1;
          g.beginPath();g.moveTo(-1,-18);g.lineTo(x,y);g.stroke();
          g.strokeStyle='#1a1719';g.lineWidth=5.5;
          g.beginPath();g.moveTo(x,y);g.lineTo(bend,tip*.44);g.lineTo(bend-2,tip);g.stroke();
          g.strokeStyle=digit<3?'#918977':'#71685e';g.lineWidth=3.6;g.stroke();
          g.strokeStyle='#c3b7a1';g.lineWidth=1;
          g.beginPath();g.moveTo(x-1,y);g.lineTo(bend-1,tip*.44);g.stroke();
          g.strokeStyle='#221616';g.lineWidth=2.6;
          g.beginPath();g.moveTo(bend-2,tip-3);g.lineTo(bend-3.5,tip+2);g.stroke();
        }
        // A knotted red cord, matching the ribbon on the photograph.
        g.strokeStyle='#642620';g.lineWidth=1.7;g.beginPath();
        g.moveTo(-8,-16);g.lineTo(8,-18);g.lineTo(13+creep,-8);g.stroke();
        g.restore();
      }
    }

    // Subtle organic moonlight eye glint when staring directly (zero rectangular emissive box!)
    if (S.mode === 'playing' && (S.entityState === 'warn_stare' || S.entityState === 'staring')) {
      var eyeY = ey - dh * 0.12;
      var eyeSep = dw * 0.11;
      var fg = g.createRadialGradient(ex, eyeY, 2, ex, eyeY, dw * 0.34);
      fg.addColorStop(0, 'rgba(214, 224, 232, 0.24)');
      fg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = fg;
      g.beginPath();
      g.arc(ex, eyeY, dw * 0.34, 0, M.PI * 2);
      g.fill();
      g.fillStyle = S.entityState === 'staring' ? 'rgba(246, 222, 224, 0.9)' : 'rgba(220, 228, 224, 0.72)';
      g.fillRect(ex - eyeSep, eyeY, 2, 2);
      g.fillRect(ex + eyeSep - 1, eyeY, 2, 2);
    }

    // Extra wet tangled hair tendrils dripping downward when crouching right over chest
    if (prog > 0.55) {
      g.strokeStyle = 'rgba(5, 5, 7, 0.92)';
      g.lineWidth = 2;
      for (var s = -4; s <= 4; s++) {
        var hx2 = ex + s * 10;
        var wv = still?0:M.sin(t * 2.8 + s) * 4;
        g.beginPath();
        g.moveTo(hx2, ey + dh * 0.05);
        g.quadraticCurveTo(hx2 + wv, ey + dh * 0.32, hx2 - wv * 0.7, ey + dh * 0.56);
        g.stroke();
      }
    }

    g.restore();
  }

  function drawEyelashFringe(g, lid) {
    var topY = lid * (VH * 0.52);
    var botY = VH - topY;
    var a = clamp(M.sin(lid * M.PI) * 0.7, 0, 0.7);
    g.strokeStyle = 'rgba(2, 2, 4, ' + a.toFixed(2) + ')';
    g.lineWidth = 1.5;
    for (var i = 1; i < 14; i++) {
      var lx = (i / 14) * VW;
      var tilt = (i / 14 - 0.5) * 10;
      g.beginPath();
      g.moveTo(lx, topY - 2);
      g.lineTo(lx + tilt, topY + 11);
      g.moveTo(lx, botY + 2);
      g.lineTo(lx + tilt * 0.7, botY - 8);
      g.stroke();
    }
  }

  // ==========================================================================
  // MAIN RAF LOOP (Live animated bedroom behind Start Veil + Gameplay!)
  // ==========================================================================
  var lastT = performance.now();
  // Director’s Cut pauses the simulation until the investigation resolves.
  var chapter=window.MalamInvestigation('02.31 • benang pusaka','#c4adc8',function attic(r){
    var left=Math.random()<.5,needle=false,seen=false,thread=0;
    var code=left?['kiri','kanan','kanan']:['kanan','kiri','kiri'];
    var wardrobe='<path d="M67 134V9h184v125zM158 10v124M80 23h65v87H80zM173 23h64v87h-64z"/>'+
      '<path class="pulse" stroke-width="3" d="M151 61v18M165 61v18"/>'+
      '<path opacity=".44" d="M0 124h67m184 0h69M76 101l40-77m-2 86l25-44M180 99l35-72"/>';
    function hall(){
      r.room('Lemari di kamar Ibu',wardrobe,
        r.haunted?'Boneka Ningsih menirukan suara adikku dari dalam lemari. Tapi ada suara lain di loteng.':
        S.under.misses?'“Kak, tadi itu jariku. Sakit, tahu.” Nisa ada di balik papan yang tak pernah kulihat.':'“Kak, aku nggak bisa buka dari sini.” Suara Nisa datang dari atas lemari.',
        seen?'Jahitan di balik kaca terbaca terbalik. Tukar tiap sisi sebelum memotong.':'Cari pola jahitan dan alat untuk membuka kelim.',
        [['glass','Cermin lemari',glass],['box',needle?'Gunting sudah diambil':'Kotak jahit',box],['roof','Naik ke loteng',()=>loft()]]);
    }
    function glass(){
      seen=true;
      r.room('Tulisan di kaca',wardrobe+'<text x="83" y="68">'+(left?'› ‹ ‹':'‹ › ›')+'</text>',
        'Aku coba angkat tangan. Bayanganku ikut mengangkat tangan yang sama. Di bawah pola ada tulisan Ibu, “Baca dari awal. Tukar kanan dan kiri.”',
        'Pantulan benang • '+(left?'kanan · kiri · kiri':'kiri · kanan · kanan'),
        [['hall','Ingat polanya',hall]]);
    }
    function box(){
      needle=true;
      r.room('Kaleng biskuit','<ellipse cx="160" cy="80" rx="110" ry="49"/><path d="M94 46l92 44L108 30l45 68z"/><circle cx="165" cy="114" r="12"/><circle cx="199" cy="97" r="12"/>',
        'Gunting kecil Ibu masih hangat. Di bawahnya ada dua akta lahir. Nisa lahir tiga menit lebih dulu dariku.',
        'Gunting dibawa ke loteng.',[['hall','Kembali ke lemari',hall]]);
    }
    function loft(msg){
      var cloth='<path d="M0 104L159 2l161 102M0 119L159 15l161 104M50 137L162 34l116 103z"/>'+
        '<path class="pulse" d="M96 138Q86 69 142 90Q114 17 173 60L172 85Q219 72 228 138" />'+
        '<path d="M157 36l-3 22m7-21l3 30m7-26l9 33m-35-34l-12 23M95 108l-20-9l-7-19m7 18L64 88m11 10L61 96m14 3l-11 6M221 105l14-19l-1-22m1 22l7-18m-7 18l11-12" stroke-width="1.6" opacity=".85" fill="none"/>'+
        [0,1,2].slice(thread).map(n=>'<path stroke-width="3" d="M106 '+(96+n*13)+'l112 -3"/>').join('');
      if(!needle||!seen)return r.room('Loteng',cloth,'Kainnya bernapas. Aku perlu gunting dan pola jahitan Ibu.', 'Lemari ada di bawah kakimu.',[['hall','Turun',hall]]);
      if(thread===3)return r.room('Lubang di plafon',cloth,'“Kak, pegang aku. Jangan lihat yang di bawah.” Papan terakhir tak akan kuat menahan kami berdua.',
        'Tarik Nisa dengan mengorbankan '+(r.damaged?22:16)+' poin napas, atau tutup lubang untuk menenangkan diri.',
        [['save','Patahkan papan',()=>r.finish(true,'Nisa menggenggam tanganku sampai pagi. Masih ada yang menggaruk plafon.','wood')],
         ['leave','Tutup lubang',()=>r.finish(false,'Pagi ini Ibu bilang aku anak tunggal. Dari loteng masih terdengar suara gunting.')]]);
      r.room('Tiga simpul',cloth,msg||'“Pelan-pelan. Ibu menjahit rambutku ke sini.”',
        'Simpul lepas '+thread+'/3 • Pantulan '+(left?'kanan · kiri · kiri':'kiri · kanan · kanan')+' • Tukar setiap sisi.',
        ['kiri','kanan'].map(side=>[side,'Potong '+side,()=>{
          if(side===code[thread]){thread++;loft('Satu helai rambut jatuh. Nisa berhenti menangis.');}
          else{thread=0;r.damaged=true;loft('Kainnya robek. Simpul tumbuh lagi dari awal. “Kak, jangan gunting kulitku.”');}
        }]));
    }
    hall();
  },function(saved,r){
    if(saved){S.o2=M.max(18,S.o2-(r.damaged?22:16));rhythm.listen=0;}
    else S.panic=6;
    showCaption(saved?'Papan patah. Napasmu terkuras. Nisa sudah di luar.':'Suara Nisa berhenti. Jantungmu melambat.',saved?'urgent':'dawn',3,3);
  });
  function tick(now) {
    if(chapter.active||chapter.cut&&!chapter.done&&(S.mode==='playing'&&!S.paused&&S.under.done&&!S.wake)){
      if(!chapter.active){S.holdEyes=false;chapter.enter();}
      requestAnimationFrame(tick);return;
    }
    if (window.Malam?.frame && !window.Malam.frame(now)) { requestAnimationFrame(tick); return; }
    var dt = M.min((now - lastT) / 1000, 0.05);
    lastT = now;

    if (S.mode === 'start') {
      S.demoTime += dt;
      renderScene(dt);
    } else if (S.mode === 'playing') {
      if (!S.paused) {
        updatePlaying(dt);
      }
      renderScene(dt);
    } else if (S.mode === 'dread') {
      S.dreadTimer -= dt;
      renderScene(dt);
      if (S.dreadTimer <= 0) {
        S.mode = 'scare';
        if (audio) audio.playJumpscare();
        shake(true);
        vib([110, 45, 220]);
      }
    } else if (S.mode === 'scare') {
      S.scareTimer -= dt;
      renderScene(dt);
      if (S.scareTimer <= 0) {
        finishGameOver();
      }
    }

    W.requestAnimationFrame(tick);
  }

  // ==========================================================================
  // INPUT & POINTER CAPTURE (Shake-Proof Hold on PEJAMKAN MATA!)
  // ==========================================================================
  function markManualLook() {
    S.gyroManual = true;
    S.lastGyroX = (gyro && gyro.hasSignal()) ? gyro.getNormX() : 0;
  }

  var drag = false;
  var lastDragX = 0;
  E.canvas.addEventListener('pointerdown', function (e) {
    if (S.mode !== 'playing' || S.paused) return;
    drag = true;
    lastDragX = e.clientX;
    try { E.canvas.setPointerCapture(e.pointerId); } catch (er) {}
  });
  E.canvas.addEventListener('pointermove', function (e) {
    if (!drag || S.mode !== 'playing' || S.paused) return;
    var dx = e.clientX - lastDragX;
    lastDragX = e.clientX;
    if (M.abs(dx) > 0.5) markManualLook();
    // Paralyzed eye shift: dragging left shifts gaze right/left naturally
    S.targetLookX = clamp(S.targetLookX - dx * 0.0065, -1, 1);
  });
  function stopDrag() { drag = false; }
  E.canvas.addEventListener('pointerup', stopDrag);
  E.canvas.addEventListener('pointercancel', stopDrag);
  E.canvas.addEventListener('lostpointercapture', stopDrag);

  // A mouse glance must not consume the next Space when the visitor
  // turns to stare. Keyboard and assistive clicks keep their native focus.
  function leavePointerControl(e) {
    if (e.detail > 0 && document.activeElement === e.currentTarget) e.currentTarget.blur();
  }
  [E.btnLeft, E.btnRight, E.btnGyroRecenter, E.btnMute].forEach(function (button) {
    button.addEventListener('click', leavePointerControl);
  });
  motorKeys.forEach(function (button) {
    button.addEventListener('click', leavePointerControl);
  });

  E.btnLeft.addEventListener('click', function () {
    if (S.mode !== 'playing' || S.paused) return;
    markManualLook();
    S.targetLookX = clamp(S.targetLookX - 0.85, -1, 1);
    rememberDirection(-1);
    vib(8);
  });
  E.btnRight.addEventListener('click', function () {
    if (S.mode !== 'playing' || S.paused) return;
    markManualLook();
    S.targetLookX = clamp(S.targetLookX + 0.85, -1, 1);
    rememberDirection(1);
    vib(8);
  });

  // PEJAMKAN MATA with setPointerCapture + lostpointercapture so screen shake NEVER drops hold!
  var eyesPointerId = null;
  function setEyesHeld(down) {
    if (S.wake || S.mode !== 'playing' || (down && S.paused)) return;
    S.holdEyes = !!down;
    E.btnEyes.classList.toggle('held', S.holdEyes);
    if (down) vib(12);
  }
  E.btnEyes.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    eyesPointerId = e.pointerId;
    try { E.btnEyes.setPointerCapture(e.pointerId); } catch (er) {}
    setEyesHeld(true);
  });
  function releaseEyesPointer(e) {
    if (!e || eyesPointerId === null || e.pointerId === eyesPointerId) {
      eyesPointerId = null;
      setEyesHeld(false);
    }
  }
  E.btnEyes.addEventListener('pointerup', releaseEyesPointer);
  E.btnEyes.addEventListener('pointercancel', releaseEyesPointer);
  E.btnEyes.addEventListener('lostpointercapture', releaseEyesPointer);
  W.addEventListener('blur', function () {
    drag = false;
    eyesPointerId = null;
    if (S.holdEyes) setEyesHeld(false);
  });

  E.btnFinger.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    tapFinger();
  });
  E.btnBreath.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    tapBreath();
  });

  E.btnPause.addEventListener('click', function () { setManualPause(!S.manualPause); });
  E.btnResume.addEventListener('click', function () { setManualPause(false); });
  E.btnQuit.addEventListener('click', function () {
    S.manualPause = false;
    S.metaPaused = false;
    S.paused = false;
    S.holdEyes = false;
    drag = false;
    eyesPointerId = null;
    clearBtnFlashes();
    S.mode = 'start';
    if (audio) {
      if (audio.stopRunAudio) audio.stopRunAudio();
      else audio.stopLullaby();
      audio.setPaused(true);
    }
    setGameplayHUDVisible(false);
    E.modalPause.hidden = true;
    E.overlayMeta.hidden = true;
    E.startScreen.hidden = false;
    document.title = 'KETINDIHAN 02:30';
    updateStartScreen();
  });

  E.btnMute.addEventListener('click', function () {
    rec.muted = !rec.muted;
    saveRec(rec);
    syncMuteUI();
    vib(8);
  });

  E.btnHard.addEventListener('click', function () {
    rec.hardMode = !rec.hardMode;
    saveRec(rec);
    syncHardUI();
    vib(10);
  });

  E.btnMic.addEventListener('click', function () {
    vib(10);
    if (!mic) { syncMicUI('unsupported'); return; }
    if (mic.isEnabled()) {
      mic.disable();
      syncMicUI('off');
    } else {
      E.micLbl.textContent = 'Mic...';
      mic.enable().then(function (res) {
        syncMicUI(res && res.status ? res.status : (res && res.ok ? 'active' : 'denied'));
      });
    }
  });

  E.btnGyro.addEventListener('click', function () {
    vib(10);
    if (!gyro) { syncGyroUI('unsupported'); return; }
    if (gyro.isEnabled()) {
      gyro.disable();
      syncGyroUI('off');
    } else {
      E.gyroLbl.textContent = 'Gyro...';
      gyro.enable().then(function (res) {
        syncGyroUI(res && res.status ? res.status : (res && res.ok ? 'active' : 'denied'));
      });
    }
  });

  E.btnGyroRecenter.addEventListener('click', function () {
    if (gyro && gyro.isEnabled()) {
      gyro.recenter();
      S.gyroManual = false;
      S.targetLookX = 0;
    }
  });

  E.btnStart.addEventListener('click', function () { vib(15); startRun(); });
  E.btnRetry.addEventListener('click', function () { vib(15); startRun(); });
  E.btnReplay.addEventListener('click', function () { vib(15); startRun(); });
  E.btnMetaClose.addEventListener('click', function () {
    E.overlayMeta.hidden = true;
    S.metaPaused = false;
    S.paused = S.manualPause || document.hidden;
    lastT = performance.now();
    if (!S.paused && audio) audio.setPaused(false);
  });

  // Keyboard support for desktop testing & play
  W.addEventListener('keydown', function (e) {
    if (S.mode !== 'playing') return;
    if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); setManualPause(!S.manualPause); return; }
    if (S.paused) return;
    if (e.repeat && (e.code === 'Space' || e.code === 'KeyF' || e.code === 'KeyE')) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { markManualLook(); S.targetLookX = clamp(S.targetLookX - 0.6, -1, 1); if (!e.repeat) rememberDirection(-1); }
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') { markManualLook(); S.targetLookX = clamp(S.targetLookX + 0.6, -1, 1); if (!e.repeat) rememberDirection(1); }
    else if (e.code === 'Space') { e.preventDefault(); setEyesHeld(true); }
    else if (e.code === 'KeyF') tapFinger();
    else if (e.code === 'KeyE' || e.code === 'Enter') tapBreath();
  });
  W.addEventListener('keyup', function (e) {
    if (e.code === 'Space') setEyesHeld(false);
  });

  // Tab-switch meta horror callback
  document.addEventListener('visibilitychange', function () {
    if (S.mode !== 'playing') return;
    if (document.hidden) {
      S.paused = true;
      S.holdEyes = false;
      drag = false;
      eyesPointerId = null;
      E.btnEyes.classList.remove('held');
      if (audio) audio.setPaused(true);
      document.title = 'jangan lari... tubuhmu masih di kasur';
    } else {
      lastT = performance.now();
      if (!S.manualPause) {
        S.metaPaused = true;
        S.paused = true;
        E.metaMsg.textContent = 'kamu sempat menutup layar di jam ' + realClock() + '... tapi tubuhmu masih kaku di sini.';
        E.overlayMeta.hidden = false;
        if (audio) {
          audio.setPaused(false);
          audio.playVocal('whisper_close', M.random() > 0.5 ? 0.8 : -0.8, 0, 0.55);
        }
      } else {
        S.paused = true;
      }
      document.title = '02:30 — KETINDIHAN';
    }
  });

  // WarungIndieSDK Parent Mute & Pause Hooks
  if (W.WarungIndieSDK && W.WarungIndieSDK.onParentCommand) {
    W.WarungIndieSDK.onParentCommand('mute', function (muted) {
      rec.muted = !!muted;
      saveRec(rec);
      syncMuteUI();
    });
    var ownsParentPause = false;
    W.WarungIndieSDK.onParentCommand('pause', function (paused) {
      if (paused === ownsParentPause || (paused && S.paused)) return;
      ownsParentPause = paused;
      if (S.mode === 'playing') setManualPause(paused);
      else if (audio) audio.setPaused(paused);
    });
  }

  // HorrorShare Integration
  if (W.HorrorShare && W.HorrorShare.attachAuto) {
    W.HorrorShare.attachAuto({
      title: 'KETINDIHAN 02:30',
      code: 'ARSIP #06',
      ghostKind: 'upside_down',
      storageKey: STORE
    });
  }

  // Expose lightweight test/inspection hook for automated QA
  W.__G06 = {
    state: S,
    triggerCrush: enterChestCrush,
    triggerFatal: triggerFatal,
    triggerVictory: triggerVictory
  };

  // Boot!
  bakeBedroomPanorama();
  bakeAllPortraits();
  updateStartScreen();
  W.requestAnimationFrame(tick);
})(window);
