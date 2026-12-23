/* GANG BUNTU 02:00 — Pure-Code 2.5D DDA Software Raycaster + Indonesian Alley Loop */
(function () {
  'use strict';

  // ==================== CONSTANTS ====================
  var RW = 160;
  var RH = 224;
  var TEX = 64;
  var TARGET_GANG = 8;
  var MAX_NYALI = 4;
  var SAVE_KEY = 'gang_buntu_0200_v1';

  // Texture IDs
  var T_WALL = 1;
  var T_DOOR = 2;
  var T_WINDOW = 3;
  var T_POSTER = 4;
  var T_POSTER_ANOM = 5;
  var T_GATE = 6;
  var T_DOOR_EYES = 7;
  var T_WALL_BLOOD = 8;
  var T_BRICK_DEAD = 9;
  var T_SIGN = 10;
  var T_EXIT_ROAD = 11;
  var T_DOOR_GAMELAN = 12;
  var T_WALL_CHALK = 13;
  var T_DOOR_REVERSE = 14;

  // Sprite IDs
  var S_LAMP = 0;
  var S_LAUNDRY = 1;
  var S_LAUNDRY_ANOM = 2;
  var S_POCONG = 3;
  var S_SHADOW = 4;
  var S_BUCKET = 5;
  var S_PEEKER = 6;
  var S_LAMP_GREEN = 7;
  var S_BAKSO = 8;
  var S_WALLHEAD = 9;

  // 15 Iconic Indonesian Night-Alley Anomalies
  var ANOMALIES = [
    {
      id: 'poster',
      name: 'Poster Terkutuk',
      failMsg: 'Poster di dinding berubah menjadi tulisan darah "JANGAN MENOLEH". Seharusnya kamu putar balik.',
      codexNote: 'Kertas "DIKONTRAKKAN" di tembok kanan berlumur darah bertuliskan "JANGAN NOLEH BELAKANG".'
    },
    {
      id: 'pocong',
      name: 'Sosok Kafan di Ujung Gang',
      failMsg: 'Ada sosok berkain kafan berdiri di ujung gang tadi. Jangan pernah menghampirinya.',
      codexNote: 'Sosok terbungkus kain kafan berdiri diam di bawah lampu ujung gang, lalu lenyap saat senter berkedip.'
    },
    {
      id: 'eyes',
      name: 'Pintu Mengintip',
      failMsg: 'Pintu kayu di sebelah kiri sedikit terbuka... ada sepasang mata mengintipmu dari dalam.',
      codexNote: 'Celah pintu kayu kiri terbuka sedikit dengan jari pucat dan sepasang mata dingin mengawasi.'
    },
    {
      id: 'blood',
      name: 'Tembok Rembes Darah',
      failMsg: 'Tembok lembap gang merembes cairan merah gelap. Itu bukan lumut biasa.',
      codexNote: 'Rembesan cairan merah pekat menetes dari kanopi seng ke sepanjang dinding beton yang lembap.'
    },
    {
      id: 'laundry',
      name: 'Jemuran Melambai Sendiri',
      failMsg: 'Kain jemuran putih bergoyang kencang meski udara sunyi. Ada yang menariknya.',
      codexNote: 'Kain putih di tali jemuran berlumur telapak tangan merah dan bergoyang kencang tanpa angin.'
    },
    {
      id: 'redsky',
      name: 'Langit Merah Darah',
      failMsg: 'Langit dan kabut gang berubah merah darah. Jangan terus berjalan ke arahnya.',
      codexNote: 'Langit malam di atas Gang Melati memerah pekat seperti bara, membuat kabut berubah kemerahan.'
    },
    {
      id: 'footsteps',
      name: 'Langkah Menyeret di Belakang',
      failMsg: 'Terdengar langkah kaki berat menyeret tepat di belakangmu saat jangkrik terdiam.',
      codexNote: 'Setiap langkahmu disusul seretan kaki basah tepat di belakang; bayangan tinggi muncul saat menoleh.'
    },
    {
      id: 'gamelan',
      name: 'Gamelan Pelog dari Balik Pintu',
      failMsg: 'Alunan gamelan sumbang terdengar dari balik pintu kayu kiri. Itu bukan rumah berpenghuni.',
      codexNote: 'Dentingan gamelan pelog sumbang bergema dari rumah kosong kiri dengan cahaya kuning redup di kolong pintu.'
    },
    {
      id: 'deadend',
      name: 'Gang Buntu',
      failMsg: 'Ujung gang tertutup tembok bata bertuliskan "BUNTU". Jangan dekati jalan buntu.',
      codexNote: 'Gerbang keluar menghilang dan berganti dinding bata kasar bertuliskan "GANG BUNTU".'
    },
    {
      id: 'longstrobe',
      name: 'Lorong Tanpa Ujung & Senter Korslet',
      failMsg: 'Gang memanjang tak wajar dan sentermu korslet hebat. Lorong itu sedang menjebakmu.',
      codexNote: 'Lorong mendadak memanjang dua kali lipat sementara LED senter HP berkedip tak terkendali.'
    },
    {
      id: 'bakso',
      name: 'Mangkok Bakso Tengah Malam',
      failMsg: 'Bunyi "ting... ting... ting..." mangkok bakso terdengar di gang kosong tanpa penjual.',
      codexNote: 'Gerobak dan bangku kayu kosong berdiri sendiri di tengah gang, disertai dentingan sendok mangkok bakso.'
    },
    {
      id: 'wallhead',
      name: 'Kepala Mengintip dari Atas Tembok',
      failMsg: 'Ada kepala berambut panjang mengintip dari atas tembok samping, mengawasimu lewat.',
      codexNote: 'Wajah pucat berambut kusut muncul dari balik batas tembok kiri, menatap diam saat kamu melintas.'
    },
    {
      id: 'greenlamp',
      name: 'Lampu Gang Hijau Pekat',
      failMsg: 'Lampu gang berubah hijau pekat dan memantul di genangan air. Aura gang itu tidak wajar.',
      codexNote: 'Seluruh bohlam gang menyala hijau keramat yang memantul dingin di permukaan aspal basah.'
    },
    {
      id: 'chalk',
      name: 'Tulisan Kapur "PULANG"',
      failMsg: 'Coretan kapur putih "PULANG" dan "JANGAN MASUK" memenuhi tembok gang.',
      codexNote: 'Peringatan kapur putih "PULANG" dan "JANGAN MASUK" dicoret panik di sepanjang tembok beton.'
    },
    {
      id: 'reverse_whisper',
      name: 'Gamelan & Bisikan Terbalik',
      failMsg: 'Suara gamelan dan bisikan yang diputar terbalik terdengar dari pintu tengah.',
      codexNote: 'Alunan gamelan dan bisikan terputar mundur memuncak dari balik pintu tengah lalu putus mendadak.'
    }
  ];

  // ==================== DOM ELEMENTS ====================
  var shellEl = document.getElementById('phone-shell');
  var screenStart = document.getElementById('screen-start');
  var screenGame = document.getElementById('screen-game');
  var screenGameover = document.getElementById('screen-gameover');
  var screenVictory = document.getElementById('screen-victory');

  var startRealClock = document.getElementById('start-real-clock');
  var returningMemoryEl = document.getElementById('returning-memory');
  var startStatsEl = document.getElementById('start-stats');

  var viewportWrap = document.getElementById('viewport-wrap');
  var canvas = document.getElementById('ray-canvas');
  var ctx = canvas.getContext('2d', { alpha: false });
  var imgData = ctx.createImageData(RW, RH);
  var buf32 = new Uint32Array(imgData.data.buffer);
  var isLittleEndian = new Uint8Array(new Uint32Array([0x11223344]).buffer)[0] === 0x44;
  var zBuffer = new Float32Array(RW);

  var hudClockEl = document.getElementById('hud-clock');
  var hudGangLabel = document.getElementById('hud-gang-label');
  var hudSanityPips = document.getElementById('hud-sanity-pips');
  var hudTorchBar = document.getElementById('hud-torch-bar');
  var gateHintEl = document.getElementById('gate-hint');
  var whisperBoxEl = document.getElementById('whisper-box');
  var flashOverlay = document.getElementById('flash-overlay');
  var staticOverlay = document.getElementById('static-overlay');
  var turnSweepEl = document.getElementById('turn-sweep');
  var audioCueLeft = document.getElementById('audio-cue-left');
  var audioCueRight = document.getElementById('audio-cue-right');
  var audioCueRear = document.getElementById('audio-cue-rear');
  var compassDirEl = document.getElementById('compass-dir');
  var compassDotEl = document.getElementById('compass-dot');
  var compassDistEl = document.getElementById('compass-dist');
  var gangTransEl = document.getElementById('gang-transition');
  var gangTransTitleEl = document.getElementById('gang-transition-title');
  var gangTransSubEl = document.getElementById('gang-transition-sub');
  var resetBanner = document.getElementById('reset-banner');
  var resetReasonEl = document.getElementById('reset-reason');

  var btnStart = document.getElementById('btn-start');
  var btnRetry = document.getElementById('btn-retry');
  var btnPlayAgain = document.getElementById('btn-play-again');
  var btnMute = document.getElementById('btn-mute');
  var btnLeft = document.getElementById('btn-left');
  var btnRight = document.getElementById('btn-right');
  var btnForward = document.getElementById('btn-forward');
  var btnTurn180 = document.getElementById('btn-turn180');
  var btnTorch = document.getElementById('btn-torch');
  var btnCodexStart = document.getElementById('btn-codex-start');
  var btnCodexWin = document.getElementById('btn-codex-win');
  var btnCodexClose = document.getElementById('btn-codex-close');
  var btnMicToggle = document.getElementById('btn-mic-toggle');
  var btnGyroToggle = document.getElementById('btn-gyro-toggle');
  var hudMicDot = document.getElementById('hud-mic-dot');
  var modalCodex = document.getElementById('modal-codex');
  var codexListEl = document.getElementById('codex-list');
  var codexCountEl = document.getElementById('codex-count');
  var codexBarFillEl = document.getElementById('codex-bar-fill');
  var codexBtnCountStart = document.getElementById('codex-btn-count-start');
  var codexBtnCountWin = document.getElementById('codex-btn-count-win');

  // ==================== SHARED HORROR ENGINES ====================
  var darkAdapt = (window.HorrorFX && window.HorrorFX.createDarkAdaptation)
    ? window.HorrorFX.createDarkAdaptation()
    : null;
  var peripheral = (window.HorrorFX && window.HorrorFX.createPeripheralController)
    ? window.HorrorFX.createPeripheralController()
    : null;
  var mic = (window.HorrorMic && window.HorrorMic.create)
    ? window.HorrorMic.create()
    : null;
  var gyro = (window.HorrorGyro && window.HorrorGyro.create)
    ? window.HorrorGyro.create()
    : null;

  function playVocal(type, x, y, z, intensity) {
    if (window.GangAudio && window.GangAudio.playVocalHorror) {
      window.GangAudio.playVocalHorror(type, x, y, z, intensity);
    }
  }

  function triggerVacuum(dur) {
    if (window.GangAudio && window.GangAudio.triggerVacuumSilence) {
      window.GangAudio.triggerVacuumSilence(dur || 1.2);
    }
  }

  function triggerFalseCue(kind) {
    if (window.GangAudio && window.GangAudio.playFalseCue) {
      window.GangAudio.playFalseCue(kind || 'step_behind');
    }
  }

  // ==================== TINY 3x5 BITMAP FONT ====================
  var FONT_3X5 = {
    '0': [7, 5, 5, 5, 7], '1': [2, 6, 2, 2, 7], '2': [7, 1, 7, 4, 7],
    '3': [7, 1, 7, 1, 7], '4': [5, 5, 7, 1, 1], '5': [7, 4, 7, 1, 7],
    '6': [7, 4, 7, 5, 7], '7': [7, 1, 2, 2, 2], '8': [7, 5, 7, 5, 7],
    '9': [7, 5, 7, 1, 7], 'A': [2, 5, 7, 5, 5], 'B': [6, 5, 6, 5, 6],
    'C': [7, 4, 4, 4, 7], 'D': [6, 5, 5, 5, 6], 'E': [7, 4, 6, 4, 7],
    'G': [7, 4, 5, 5, 7], 'H': [5, 5, 7, 5, 5], 'I': [7, 2, 2, 2, 7],
    'J': [1, 1, 1, 5, 7], 'K': [5, 5, 6, 5, 5], 'L': [4, 4, 4, 4, 7],
    'M': [5, 7, 7, 5, 5], 'N': [5, 7, 7, 7, 5], 'O': [7, 5, 5, 5, 7],
    'P': [7, 5, 7, 4, 4], 'R': [6, 5, 6, 5, 5], 'S': [7, 4, 7, 1, 7],
    'T': [7, 2, 2, 2, 2], 'U': [5, 5, 5, 5, 7], 'W': [5, 5, 7, 7, 5],
    'Y': [5, 5, 2, 2, 2], ' ': [0, 0, 0, 0, 0], '-': [0, 0, 7, 0, 0], '/': [1, 1, 2, 4, 4]
  };

  function hash2d(x, y, seed) {
    var n = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) / 4294967295;
  }

  function clamp255(v) {
    return v < 0 ? 0 : (v > 255 ? 255 : v | 0);
  }

  function setPix(arr, x, y, r, g, b, a) {
    if (x < 0 || x >= TEX || y < 0 || y >= TEX) return;
    var idx = ((y * TEX + x) << 2);
    arr[idx] = clamp255(r);
    arr[idx + 1] = clamp255(g);
    arr[idx + 2] = clamp255(b);
    arr[idx + 3] = clamp255(a === undefined ? 0 : a);
  }

  function fillRect(arr, x0, y0, w, h, r, g, b, a) {
    for (var y = y0; y < y0 + h; y++) {
      for (var x = x0; x < x0 + w; x++) {
        setPix(arr, x, y, r, g, b, a);
      }
    }
  }

  function drawText(arr, text, ox, oy, scale, r, g, b, a) {
    var cx = ox;
    for (var i = 0; i < text.length; i++) {
      var ch = FONT_3X5[text[i]];
      if (ch) {
        for (var row = 0; row < 5; row++) {
          var bits = ch[row];
          for (var col = 0; col < 3; col++) {
            if (bits & (4 >> col)) {
              fillRect(arr, cx + col * scale, oy + row * scale, scale, scale, r, g, b, a);
            }
          }
        }
      }
      cx += 4 * scale;
    }
  }

  // ==================== PROCEDURAL TEXTURE & SPRITE GENERATOR ====================
  var textures = [];
  var spritesTex = [];

  function makeConcreteBase(seed, bloodDrips) {
    var arr = new Uint8Array(TEX * TEX * 4);
    for (var y = 0; y < TEX; y++) {
      for (var x = 0; x < TEX; x++) {
        var n1 = hash2d(x, y, seed);
        var n2 = hash2d(x >> 2, y >> 2, seed + 17);
        var stain = hash2d(x >> 1, 0, seed + 91);

        // Top corrugated zinc awning rim (kanopi seng bergelombang)
        if (y < 5) {
          var rib = ((x & 3) < 2) ? 14 : -14;
          var rust = hash2d(x >> 1, y, seed + 131) > 0.68 ? 1 : 0;
          var zr = 58 + rib + (rust ? 28 : 0) + (n1 - 0.5) * 10;
          var zg = 62 + rib + (rust ? 6 : 0) + (n1 - 0.5) * 10;
          var zb = 66 + rib - (rust ? 14 : 0) + (n1 - 0.5) * 10;
          if (y === 4) { zr -= 24; zg -= 24; zb -= 24; }
          setPix(arr, x, y, zr, zg, zb, 0);
          continue;
        }

        // Damp yellowish-gray Indonesian plaster wall
        var base = 86 + (n1 - 0.5) * 26 + (n2 - 0.5) * 24;
        var r = base + 5;
        var g = base + 3;
        var b = base - 7;

        // Deep overhang shadow + rust drips under zinc awning
        if (y < 10) {
          var ov = (10 - y) / 5;
          r -= ov * 32;
          g -= ov * 30;
          b -= ov * 28;
        }
        if (hash2d(x >> 1, 1, seed + 149) > 0.8 && y < 18) {
          r += 12; g -= 6; b -= 14;
        }

        // Creeping green/black damp moss tendrils near base (lumut basah)
        var mossCreep = 44 + Math.floor(hash2d(x >> 1, 2, seed + 59) * 10);
        if (y > mossCreep) {
          var m = Math.min(1, (y - mossCreep) / 16);
          var mossNoise = hash2d(x >> 1, y >> 1, seed + 55);
          r -= m * (48 + mossNoise * 22);
          g -= m * (16 + mossNoise * 14);
          b -= m * (46 + mossNoise * 20);
          if (y > 57) {
            r -= 14; g -= 12; b -= 10;
          }
        }

        // Vertical rainwater seepage streaks
        if (stain > 0.7 && y < 50 * stain) {
          r -= 17;
          g -= 15;
          b -= 15;
        }

        // Weathered plaster cracks (branching diagonal + horizontal)
        var crackDiag = Math.abs((x - 18) - (y - 22) * 1.4);
        var crackBranch = Math.abs((x - 36) + (y - 34) * 1.1);
        if (
          ((y === 29 || y === 30) && x > 10 && x < 44 && hash2d(x, y, 7) > 0.35) ||
          (crackDiag < 1.1 && y > 18 && y < 40 && hash2d(x, y, seed + 13) > 0.25) ||
          (crackBranch < 0.9 && y > 28 && y < 46 && hash2d(x, y, seed + 19) > 0.3)
        ) {
          r -= 34; g -= 34; b -= 32;
        }

        // Exposed dark concrete patch
        if (n2 > 0.86 && y > 14 && y < 44) {
          r -= 20; g -= 18; b -= 16;
        }

        // Blood drips for Anomaly #4
        if (bloodDrips) {
          var colSeed = hash2d(x >> 1, 3, seed + 203);
          var dripLen = colSeed > 0.32 ? 18 + colSeed * 44 : 8;
          if (y < dripLen) {
            var thick = 0.75 + hash2d(x, y, seed + 300) * 0.25;
            r = 112 * thick;
            g = 9 * thick;
            b = 11 * thick;
          }
          if (y > 53 && hash2d(x >> 1, y, seed + 404) > 0.32) {
            r = 84; g = 8; b = 10;
          }
        }

        setPix(arr, x, y, r, g, b, 0);
      }
    }
    return arr;
  }

  function makeDoorTexture(mode) {
    // mode: 'normal', 'eyes', 'gamelan'
    var arr = makeConcreteBase(31, false);
    // Concrete door frame with recessed dark trim
    fillRect(arr, 10, 7, 44, 57, 44, 42, 40, 0);
    fillRect(arr, 12, 9, 40, 54, 24, 22, 20, 0);
    // Weathered teak wooden door planks with vertical grooves & bottom damp rot
    for (var y = 10; y < 63; y++) {
      for (var x = 14; x < 50; x++) {
        var grain = (hash2d(x, y >> 2, 88) - 0.5) * 20;
        var plank = (x % 9 === 5) ? -28 : ((x % 9 === 6) ? 10 : 0);
        var rot = (y > 53) ? -((y - 53) * 2.2) : 0;
        var knot = (Math.hypot(x - 24, y - 31) < 2.2 || Math.hypot(x - 38, y - 47) < 2.0) ? -22 : 0;
        var r = 70 + grain + plank + rot + knot;
        var g = 44 + grain * 0.7 + plank + rot * 0.8 + knot;
        var b = 27 + grain * 0.5 + plank + rot * 0.7 + knot;
        setPix(arr, x, y, r, g, b, 0);
      }
    }
    // Transom vent above door (angin-angin)
    fillRect(arr, 14, 10, 36, 7, 10, 11, 14, 0);
    for (var vx = 18; vx < 48; vx += 6) {
      fillRect(arr, vx, 10, 2, 7, 52, 34, 22, 0);
    }
    // Horizontal brace crossbars & rusted hinge plates
    fillRect(arr, 14, 17, 36, 3, 48, 30, 18, 0);
    fillRect(arr, 14, 38, 36, 3, 48, 30, 18, 0);
    fillRect(arr, 14, 22, 4, 3, 62, 42, 34, 0);
    fillRect(arr, 14, 48, 4, 3, 62, 42, 34, 0);
    // Brass handle plate & rusted iron padlock (gembok)
    fillRect(arr, 42, 32, 5, 9, 118, 94, 44, 0);
    fillRect(arr, 43, 34, 3, 4, 188, 156, 72, 0);
    if (mode !== 'eyes') {
      // Iron hasp & hanging rusted padlock
      fillRect(arr, 45, 42, 5, 2, 58, 52, 48, 0);
      fillRect(arr, 46, 44, 3, 2, 86, 68, 56, 0);
      fillRect(arr, 45, 46, 5, 5, 102, 56, 34, 0);
      setPix(arr, 47, 48, 22, 18, 16, 0);
    }
    // Concrete step
    fillRect(arr, 10, 61, 44, 3, 72, 70, 66, 0);

    if (mode === 'eyes') {
      // Door cracked ajar on right side -> pitch black gap
      fillRect(arr, 41, 17, 9, 44, 3, 3, 4, 0);
      // Pale bony fingertips gripping door edge
      fillRect(arr, 40, 35, 2, 2, 142, 134, 126, 0);
      fillRect(arr, 40, 38, 2, 2, 138, 130, 122, 0);
      fillRect(arr, 40, 41, 2, 2, 132, 124, 116, 0);
      // Glowing pale peering eyes inside crack! (emissive = 255)
      fillRect(arr, 43, 26, 2, 2, 245, 250, 215, 255);
      fillRect(arr, 47, 26, 2, 2, 245, 250, 215, 255);
      setPix(arr, 44, 27, 95, 100, 88, 210);
      setPix(arr, 47, 27, 95, 100, 88, 210);
    } else if (mode === 'gamelan') {
      // Eerie sickly golden-green glow from transom & under door
      fillRect(arr, 15, 11, 34, 5, 145, 126, 44, 220);
      for (var gx = 18; gx < 48; gx += 6) {
        fillRect(arr, gx, 10, 2, 7, 46, 30, 18, 0);
      }
      fillRect(arr, 14, 60, 36, 2, 178, 148, 50, 238);
    } else if (mode === 'reverse') {
      // Uncanny pale violet-blue cold mist seeping around the middle door seam
      fillRect(arr, 15, 11, 34, 5, 120, 104, 178, 210);
      for (var rx = 18; rx < 48; rx += 6) {
        fillRect(arr, rx, 10, 2, 7, 38, 30, 44, 0);
      }
      fillRect(arr, 14, 60, 36, 2, 138, 118, 198, 225);
      fillRect(arr, 48, 18, 2, 42, 108, 92, 156, 170);
    }
    return arr;
  }

  function makeChalkWallTexture() {
    var arr = makeConcreteBase(79, false);
    // Frantic repeated white chalk warnings "PULANG" & "JANGAN MASUK"
    drawText(arr, 'PULANG', 7, 13, 2, 236, 238, 232, 140);
    drawText(arr, 'PULANG', 16, 27, 1, 226, 230, 224, 115);
    drawText(arr, 'JANGAN', 12, 36, 1, 236, 238, 232, 135);
    drawText(arr, 'MASUK', 20, 44, 1, 236, 238, 232, 135);
    // Chalk dust scratch marks
    for (var cx = 8; cx < 54; cx += 3) {
      if (hash2d(cx, 25, 411) > 0.35) {
        fillRect(arr, cx, 24, 2, 1, 210, 214, 210, 70);
      }
    }
    return arr;
  }

  function makeWindowTexture() {
    var arr = makeConcreteBase(47, false);
    // Small zinc overhang shadow above window
    fillRect(arr, 10, 12, 44, 3, 34, 36, 40, 0);
    // Window wood frame & weathered side shutters
    fillRect(arr, 12, 14, 40, 30, 56, 38, 26, 0);
    // Dark glass interior with dusty reflection
    for (var y = 17; y < 41; y++) {
      for (var x = 15; x < 49; x++) {
        var diag = ((x + y) % 19 === 0) ? 16 : (((x + y) % 19 === 1) ? 8 : 0);
        var dust = (y > 35) ? 9 : 0;
        setPix(arr, x, y, 7 + diag + dust, 10 + diag + dust, 16 + diag + dust, 0);
      }
    }
    // Rusted iron security bars (teralis)
    for (var bx = 20; bx <= 44; bx += 6) {
      fillRect(arr, bx, 17, 2, 24, 42, 40, 42, 0);
      setPix(arr, bx, 24, 78, 46, 32, 0);
      setPix(arr, bx + 1, 34, 78, 46, 32, 0);
    }
    fillRect(arr, 15, 28, 34, 2, 40, 40, 44, 0);
    // Concrete sill with moss stain
    fillRect(arr, 10, 44, 44, 3, 98, 95, 88, 0);
    fillRect(arr, 11, 47, 42, 2, 42, 48, 38, 0);
    return arr;
  }

  function makePosterTexture(isAnomaly) {
    var arr = makeConcreteBase(63, false);
    // Paper sheet taped on concrete wall
    for (var y = 14; y < 48; y++) {
      for (var x = 14; x < 50; x++) {
        var n = (hash2d(x, y, 121) - 0.5) * 14;
        var r = isAnomaly ? 196 + n : 204 + n;
        var g = isAnomaly ? 182 + n : 196 + n;
        var b = isAnomaly ? 168 + n : 168 + n;
        setPix(arr, x, y, r, g, b, 0);
      }
    }
    // Tape corners
    fillRect(arr, 13, 13, 6, 3, 130, 126, 110, 0);
    fillRect(arr, 45, 13, 6, 3, 130, 126, 110, 0);

    if (!isAnomaly) {
      // Normal "DIKONTRAKKAN" poster
      fillRect(arr, 16, 17, 32, 8, 34, 62, 112, 0);
      drawText(arr, 'KONTRAK', 18, 19, 1, 232, 232, 224, 0);
      fillRect(arr, 18, 28, 28, 2, 55, 55, 58, 0);
      fillRect(arr, 18, 33, 22, 2, 68, 68, 70, 0);
      fillRect(arr, 18, 38, 26, 2, 68, 68, 70, 0);
      // Tear-off phone tabs
      for (var tx = 16; tx < 48; tx += 5) {
        fillRect(arr, tx, 43, 1, 5, 95, 90, 82, 0);
      }
    } else {
      // Anomaly #1: Blood-red "JANGAN MENOLEH" + crimson smears (slightly emissive!)
      fillRect(arr, 15, 15, 34, 32, 175, 158, 146, 0);
      drawText(arr, 'JANGAN', 19, 18, 1, 195, 16, 16, 160);
      drawText(arr, 'NOLEH', 21, 26, 1, 210, 12, 12, 190);
      drawText(arr, 'BELAKANG', 16, 34, 1, 175, 10, 10, 140);
      // Blood drips running down off the paper
      for (var dx = 18; dx < 46; dx += 4) {
        var len = 6 + Math.floor(hash2d(dx, 9, 77) * 16);
        fillRect(arr, dx, 42, 2, len, 148, 12, 14, 90);
      }
    }
    return arr;
  }

  function makeGateTexture() {
    var arr = makeConcreteBase(99, false);
    // Dark archway opening in center
    fillRect(arr, 10, 10, 44, 54, 4, 5, 8, 0);
    // Classic green Indonesian alley portal header ("GANG MELATI")
    fillRect(arr, 6, 4, 52, 11, 24, 78, 48, 0);
    fillRect(arr, 7, 5, 50, 9, 30, 92, 56, 0);
    drawText(arr, 'MELATI', 20, 7, 1, 226, 236, 224, 90);
    // Rusted iron archway side bars
    for (var y = 15; y < 64; y++) {
      var rust = hash2d(3, y, 51) > 0.5 ? 25 : 0;
      fillRect(arr, 10, y, 3, 1, 56 + rust, 38 + (rust >> 1), 32, 0);
      fillRect(arr, 51, y, 3, 1, 56 + rust, 38 + (rust >> 1), 32, 0);
    }
    // Faint warm distant mist at bottom of portal
    for (var py = 46; py < 64; py++) {
      var glow = (py - 46) * 1.1;
      fillRect(arr, 13, py, 38, 1, 8 + glow * 0.5, 10 + glow * 0.5, 14 + glow * 0.7, 0);
    }
    return arr;
  }

  function makeBrickDeadEndTexture() {
    var arr = new Uint8Array(TEX * TEX * 4);
    for (var y = 0; y < TEX; y++) {
      var row = y >> 3;
      var mortarY = (y % 8 === 0);
      for (var x = 0; x < TEX; x++) {
        var bx = (x + (row % 2) * 8) % 16;
        var mortarX = (bx === 0);
        var n = (hash2d(x, y, 311) - 0.5) * 24;
        if (mortarY || mortarX) {
          setPix(arr, x, y, 52 + n * 0.4, 48 + n * 0.4, 44 + n * 0.4, 0);
        } else {
          var brickVar = (hash2d((x + (row % 2) * 8) >> 4, row, 312) - 0.5) * 28;
          setPix(arr, x, y, 108 + brickVar + n, 46 + brickVar * 0.5 + n * 0.5, 34 + n * 0.4, 0);
        }
      }
    }
    // Dark bloody scrawl "GANG BUNTU" right across the bricks
    drawText(arr, 'GANG', 16, 17, 2, 185, 18, 18, 150);
    drawText(arr, 'BUNTU', 12, 31, 2, 205, 14, 14, 190);
    return arr;
  }

  function makeExitRoadTexture() {
    var arr = new Uint8Array(TEX * TEX * 4);
    // Warm dawn sky + bright streetlamp highway vista
    for (var y = 0; y < TEX; y++) {
      for (var x = 0; x < TEX; x++) {
        if (y < 38) {
          var t = y / 38;
          var r = 42 + t * 145;
          var g = 46 + t * 115;
          var b = 68 + t * 65;
          setPix(arr, x, y, r, g, b, 210);
        } else {
          // Open asphalt road with white dashed center stripe
          var r2 = 44 + (hash2d(x, y, 901) - 0.5) * 14;
          setPix(arr, x, y, r2, r2, r2 + 6, 140);
        }
      }
    }
    // Glowing golden streetlamp sun/orb
    for (var ly = 14; ly < 28; ly++) {
      for (var lx = 25; lx < 39; lx++) {
        var d = Math.hypot(lx - 32, ly - 21);
        if (d < 6.5) {
          setPix(arr, lx, ly, 255, 240, 195, 255);
        }
      }
    }
    // Road stripes
    fillRect(arr, 30, 44, 4, 6, 235, 225, 195, 200);
    fillRect(arr, 30, 55, 4, 7, 235, 225, 195, 200);
    // Green portal top banner
    fillRect(arr, 0, 0, 64, 11, 26, 92, 54, 120);
    drawText(arr, 'JALAN RAYA', 12, 3, 1, 250, 252, 240, 230);
    // Archway pillars
    fillRect(arr, 0, 11, 8, 53, 54, 52, 48, 0);
    fillRect(arr, 56, 11, 8, 53, 54, 52, 48, 0);
    return arr;
  }

  function makeSignTexture(gangNum) {
    var arr = makeConcreteBase(17, false);
    // Faded blue-white Indonesian RT/RW enamel alley plaque
    fillRect(arr, 9, 13, 46, 35, 224, 228, 226, 0);
    fillRect(arr, 11, 15, 42, 10, 32, 72, 122, 0);
    fillRect(arr, 11, 25, 42, 21, 212, 220, 224, 0);
    // Subtle weathering & faded enamel speckle
    for (var sy = 15; sy < 46; sy++) {
      for (var sx = 11; sx < 53; sx++) {
        if (hash2d(sx, sy, 277) > 0.88) {
          var si = (sy * TEX + sx) << 2;
          arr[si] = clamp255(arr[si] - 26);
          arr[si + 1] = clamp255(arr[si + 1] - 24);
          arr[si + 2] = clamp255(arr[si + 2] - 20);
        }
      }
    }
    // RT/RW top bar text + crisp GANG number below
    drawText(arr, 'RT04/RW02', 14, 17, 1, 236, 242, 248, 70);
    drawText(arr, 'GANG', 16, 27, 1, 24, 58, 102, 40);
    drawText(arr, String(gangNum), 39, 27, 2, 18, 48, 88, 110);
    // Rusted screw bolts + rust drips down wall
    fillRect(arr, 10, 14, 2, 2, 92, 48, 26, 0);
    fillRect(arr, 52, 14, 2, 2, 92, 48, 26, 0);
    fillRect(arr, 10, 45, 2, 5, 86, 46, 26, 0);
    fillRect(arr, 52, 45, 2, 6, 86, 46, 26, 0);
    return arr;
  }

  function makeLampSprite(isGreen) {
    var arr = new Uint8Array(TEX * TEX * 4);
    // Conduit cable from dark alley overhead wire
    fillRect(arr, 31, 0, 2, 15, 26, 28, 32, 255);
    fillRect(arr, 29, 13, 6, 2, 48, 44, 40, 255);
    // Rusted enamel conical shade with inner rim glow
    for (var y = 14; y < 22; y++) {
      var hw = 3 + (y - 14) * 1.65;
      var shadeCol = 54 + (y - 14) * 2;
      fillRect(arr, Math.floor(32 - hw), y, Math.ceil(hw * 2), 1, shadeCol + 14, shadeCol + 4, shadeCol - 4, 255);
    }
    if (isGreen) {
      fillRect(arr, 20, 21, 24, 1, 78, 215, 122, 254);
    } else {
      fillRect(arr, 20, 21, 24, 1, 180, 145, 78, 254);
    }
    // Multi-ring glowing bulb & atmospheric halo (emissive alpha = 254)
    for (var by = 18; by < 44; by++) {
      for (var bx = 14; bx < 50; bx++) {
        var d = Math.hypot(bx - 32, by - 25);
        if (d < 4.2) {
          if (isGreen) setPix(arr, bx, by, 195, 255, 205, 254);
          else setPix(arr, bx, by, 255, 248, 214, 254);
        } else if (d < 8.4 && ((bx + by) & 1) === 0) {
          if (isGreen) setPix(arr, bx, by, 68, 235, 118, 254);
          else setPix(arr, bx, by, 240, 198, 108, 254);
        } else if (d < 14.5 && ((bx & 1) === 0 && (by & 1) === 0)) {
          if (isGreen) setPix(arr, bx, by, 28, 165, 74, 254);
          else setPix(arr, bx, by, 168, 120, 48, 254);
        }
      }
    }
    return arr;
  }

  function makeBaksoCartSprite() {
    var arr = new Uint8Array(TEX * TEX * 4);
    // Unmanned weathered Indonesian wooden bakso cart & stool silhouette
    // Canopy top & support poles
    fillRect(arr, 10, 10, 44, 4, 38, 64, 88, 255);
    fillRect(arr, 13, 14, 2, 16, 62, 42, 26, 255);
    fillRect(arr, 49, 14, 2, 16, 62, 42, 26, 255);
    // Glass display case (dim eerie pale glow inside)
    fillRect(arr, 14, 18, 22, 14, 44, 52, 48, 255);
    fillRect(arr, 16, 20, 18, 10, 122, 132, 106, 254);
    // Porcelain bakso bowl (mangkok putih) + metal spoon gleaming on counter
    fillRect(arr, 38, 26, 10, 4, 235, 238, 234, 254);
    fillRect(arr, 40, 30, 6, 2, 195, 200, 196, 255);
    fillRect(arr, 45, 21, 2, 6, 215, 222, 230, 254);
    // Wooden cart lower body (faded blue-brown wood)
    for (var y = 32; y < 52; y++) {
      for (var x = 12; x < 52; x++) {
        var g = (hash2d(x, y, 811) - 0.5) * 16;
        var stripe = (y < 36) ? 14 : 0;
        setPix(arr, x, y, 66 + g - stripe, 48 + g + stripe, 34 + g + stripe * 1.4, 255);
      }
    }
    // Wheels & wooden support leg
    for (var wy = 49; wy < 62; wy++) {
      for (var wx = 16; wx < 30; wx++) {
        var wd = Math.hypot(wx - 23, wy - 55);
        if (wd < 6.2 && wd > 2.2) setPix(arr, wx, wy, 28, 28, 30, 255);
        else if (wd <= 2.2) setPix(arr, wx, wy, 82, 74, 68, 255);
      }
    }
    fillRect(arr, 44, 52, 3, 10, 56, 38, 24, 255);
    return arr;
  }

  function makeWallHeadSprite() {
    var arr = new Uint8Array(TEX * TEX * 4);
    // Pale dark-haired head peeking over top of side alley wall
    // Tangled pitch-black hair cascading around face
    for (var y = 14; y < 48; y++) {
      var hw = y < 24 ? (8 + (y - 14) * 0.7) : (15 - (y - 24) * 0.12);
      for (var x = Math.floor(32 - hw); x <= Math.ceil(32 + hw); x++) {
        if (y > 36 && ((x * 3 + y) % 5 === 0)) continue;
        var n = hash2d(x, y, 919) * 8;
        setPix(arr, x, y, 6 + n, 6 + n, 9 + n, 255);
      }
    }
    // Ghostly pale face oval
    for (var fy = 20; fy < 40; fy++) {
      for (var fx = 23; fx < 41; fx++) {
        var d = Math.hypot((fx - 32) / 7.2, (fy - 29.5) / 8.8);
        if (d < 1.0) {
          var sh = 1 - d * 0.25;
          setPix(arr, fx, fy, 198 * sh, 202 * sh, 194 * sh, 255);
        }
      }
    }
    // Strands of black hair falling over forehead
    fillRect(arr, 26, 20, 2, 7, 8, 8, 10, 255);
    fillRect(arr, 31, 20, 2, 5, 8, 8, 10, 255);
    fillRect(arr, 36, 20, 2, 8, 8, 8, 10, 255);
    // Deep sunken dark eyes + cold staring white glow (emissive alpha = 254)
    fillRect(arr, 26, 27, 4, 3, 10, 10, 14, 255);
    fillRect(arr, 34, 27, 4, 3, 10, 10, 14, 255);
    setPix(arr, 28, 28, 240, 248, 232, 254);
    setPix(arr, 36, 28, 240, 248, 232, 254);
    // Faint dark mouth line
    fillRect(arr, 29, 34, 6, 2, 22, 16, 18, 255);
    // Pale gripping fingers perched along wall ledge below chin
    fillRect(arr, 17, 40, 6, 3, 175, 178, 170, 255);
    fillRect(arr, 41, 40, 6, 3, 175, 178, 170, 255);
    return arr;
  }

  function makeLaundrySprite(isAnomaly) {
    var arr = new Uint8Array(TEX * TEX * 4);
    // Sagging clothesline wire
    for (var wx = 2; wx < 62; wx++) {
      var sag = Math.round(Math.sin((wx / 64) * Math.PI) * 2.5);
      fillRect(arr, wx, 7 + sag, 1, 2, 32, 34, 38, 255);
    }
    // White draped cloth (kain jemuran) with realistic folds & wet bottom hem
    for (var y = 10; y < 56; y++) {
      var t = (y - 10) / 46;
      var sway = isAnomaly
        ? Math.round(Math.sin(y * 0.24) * (2 + t * 5.5))
        : Math.round(Math.sin(y * 0.13) * (1 + t * 1.4));
      var left = 13 + sway;
      var right = 51 + sway - (y > 46 ? ((y - 46) >> 1) : 0);
      for (var x = left; x < right; x++) {
        // Torn flutter gap at bottom for anomaly
        if (isAnomaly && y > 49 && ((x * 5 + y) % 11) < 3) continue;
        var fold = Math.sin((x - sway) * 0.42 + t * 1.8) * 22;
        var wetHem = (y > 48) ? -22 : 0;
        var r = 206 + fold + wetHem;
        var g = 208 + fold + wetHem;
        var b = 216 + fold + wetHem;
        if (isAnomaly) {
          // Sinister crimson-brown blood palm smear & dripping streaks
          var dist = Math.hypot(x - 32, y - 29);
          var fingers = (y >= 19 && y <= 26 && (x === 28 || x === 30 || x === 32 || x === 34 || x === 36));
          if (dist < 8.5 || fingers || (y > 30 && x > 27 && x < 37 && hash2d(x, y, 71) > 0.34)) {
            r = 126 + fold * 0.3; g = 15; b = 17;
          }
        }
        setPix(arr, x, y, r, g, b, 255);
      }
    }
    // Wooden clothespins
    fillRect(arr, 16, 6, 3, 6, 134, 96, 54, 255);
    fillRect(arr, 45, 6, 3, 6, 134, 96, 54, 255);
    return arr;
  }

  function makePocongSprite() {
    var arr = new Uint8Array(TEX * TEX * 4);
    // Upgraded shrouded Pocong with iconic tied top knot (tali pocong) & grave-soiled linen
    for (var y = 2; y < 62; y++) {
      var halfW = 0;
      if (y < 9) {
        // Flared candy-wrapper tied linen top ears (ikatan pocong atas)
        halfW = 4.6 - (y - 2) * 0.35;
      } else if (y < 12) {
        // Tight top knot cinch (tali pocong)
        halfW = 2.0;
      } else if (y < 24) {
        // Oval shrouded head
        var dy = (y - 18) / 6;
        halfW = Math.sqrt(Math.max(0, 1 - dy * dy)) * 7.8;
      } else if (y < 27) {
        // Tight neck tie
        halfW = 4.8;
      } else if (y < 54) {
        // Shrouded torso tapering toward ankles
        halfW = 9.8 - ((y - 27) / 27) * 3.6;
      } else {
        // Ankle tie & narrow wrapped feet
        halfW = 4.2 - ((y - 54) / 8) * 1.4;
      }

      var x0 = Math.floor(32 - halfW);
      var x1 = Math.ceil(32 + halfW);
      for (var x = x0; x <= x1; x++) {
        // Split top linen ears slightly at crown
        if (y < 6 && Math.abs(x - 32) < 1) continue;
        var edge = Math.abs(x - 32) / Math.max(1, halfW);
        var dirty = (hash2d(x, y, 505) - 0.5) * 26;
        var fold = Math.sin((x - 32) * 0.85) * 14;
        var soil = (y > 40) ? ((y - 40) / 22) * 42 : 0;
        var shade = (1 - edge * 0.42);
        var r = (196 + dirty + fold - soil * 0.65) * shade;
        var g = (192 + dirty + fold - soil * 0.75) * shade;
        var b = (176 + dirty + fold - soil * 0.9) * shade;

        // Distinct weathered cloth bindings (tali kafan)
        if (y === 10 || y === 11 || y === 25 || y === 26 || y === 41 || y === 42 || y === 55) {
          r -= 54; g -= 52; b -= 46;
        }
        setPix(arr, x, y, r, g, b, 255);
      }
    }

    // Deeply sunken darkened face hollow inside shroud
    for (var fy = 14; fy <= 22; fy++) {
      for (var fx = 27; fx <= 37; fx++) {
        var fd = Math.hypot((fx - 32) * 1.05, (fy - 18.2) * 1.15);
        if (fd < 4.8) {
          var rim = fd > 3.6 ? 24 : 8;
          setPix(arr, fx, fy, rim, rim - 1, rim, 255);
        }
      }
    }
    // Hollow black eye sockets + pale eerie pinprick pupils (emissive alpha = 254)
    fillRect(arr, 29, 17, 2, 2, 4, 4, 5, 255);
    fillRect(arr, 33, 17, 2, 2, 4, 4, 5, 255);
    setPix(arr, 30, 17, 232, 236, 212, 254);
    setPix(arr, 34, 17, 232, 236, 212, 254);
    // Faint dark parted mouth hollow
    fillRect(arr, 31, 20, 3, 2, 3, 2, 3, 255);
    return arr;
  }

  function makePeekerSprite() {
    var arr = new Uint8Array(TEX * TEX * 4);
    // Terrifying half-hidden silhouette peeking out from right edge of doorway/corner
    for (var y = 10; y < 58; y++) {
      var xStart = 0;
      var xEnd = 0;
      if (y < 26) {
        // Tilted gaunt head leaning out sideways
        var dy = (y - 18) / 8;
        var w = Math.sqrt(Math.max(0, 1 - dy * dy)) * 13;
        xStart = 2;
        xEnd = Math.floor(14 + w);
      } else if (y < 32) {
        // Thin crooked neck
        xStart = 2;
        xEnd = 16;
      } else {
        // Hunched dark shoulder
        xStart = 2;
        xEnd = Math.floor(22 - (y - 32) * 0.2);
      }
      for (var x = xStart; x <= xEnd; x++) {
        var n = hash2d(x, y, 733) * 7;
        setPix(arr, x, y, 3 + n, 3 + n, 5 + n, 255);
      }
    }
    // Long pale fingers gripping the wall/door frame edge
    fillRect(arr, 18, 35, 7, 2, 136, 130, 124, 255);
    fillRect(arr, 19, 39, 7, 2, 130, 124, 118, 255);
    fillRect(arr, 18, 43, 6, 2, 122, 116, 112, 255);
    // Unblinking cold white eyes tilted unnaturally (emissive alpha = 254)
    fillRect(arr, 15, 16, 3, 2, 244, 248, 230, 254);
    fillRect(arr, 21, 18, 3, 2, 244, 248, 230, 254);
    setPix(arr, 16, 17, 50, 52, 48, 255);
    setPix(arr, 22, 19, 50, 52, 48, 255);
    return arr;
  }

  function makeShadowSprite() {
    var arr = new Uint8Array(TEX * TEX * 4);
    // Tall pitch-black gaunt figure with pale glowing eyes
    for (var y = 3; y < 63; y++) {
      var halfW = 0;
      if (y < 14) {
        var dy = (y - 8.5) / 5.5;
        halfW = Math.sqrt(Math.max(0, 1 - dy * dy)) * 6.5;
      } else if (y < 17) {
        halfW = 3.5;
      } else if (y < 36) {
        halfW = 11 - (y - 17) * 0.15;
      } else {
        // Two long legs with slight gap
        halfW = 7.5;
      }
      var x0 = Math.floor(32 - halfW);
      var x1 = Math.ceil(32 + halfW);
      for (var x = x0; x <= x1; x++) {
        if (y >= 38 && Math.abs(x - 32) < 1.8) continue;
        var n = hash2d(x, y, 666) * 8;
        setPix(arr, x, y, 4 + n, 4 + n, 6 + n, 255);
      }
    }
    // Glowing cold eyes (emissive alpha = 254)
    fillRect(arr, 29, 8, 2, 2, 235, 240, 225, 254);
    fillRect(arr, 33, 8, 2, 2, 235, 240, 225, 254);
    return arr;
  }

  function makeBucketSprite() {
    var arr = new Uint8Array(TEX * TEX * 4);
    for (var y = 34; y < 60; y++) {
      var hw = 12 - (y - 34) * 0.14;
      for (var x = Math.floor(32 - hw); x <= Math.ceil(32 + hw); x++) {
        var edge = Math.abs(x - 32) / hw;
        var s = 1 - edge * 0.45;
        setPix(arr, x, y, 32 * s, 72 * s, 96 * s, 255);
      }
    }
    fillRect(arr, 19, 33, 26, 3, 52, 94, 118, 255);
    return arr;
  }

  function buildAssets() {
    textures[T_WALL] = makeConcreteBase(11, false);
    textures[T_DOOR] = makeDoorTexture('normal');
    textures[T_WINDOW] = makeWindowTexture();
    textures[T_POSTER] = makePosterTexture(false);
    textures[T_POSTER_ANOM] = makePosterTexture(true);
    textures[T_GATE] = makeGateTexture();
    textures[T_DOOR_EYES] = makeDoorTexture('eyes');
    textures[T_WALL_BLOOD] = makeConcreteBase(29, true);
    textures[T_BRICK_DEAD] = makeBrickDeadEndTexture();
    textures[T_SIGN] = makeSignTexture(0);
    textures[T_EXIT_ROAD] = makeExitRoadTexture();
    textures[T_DOOR_GAMELAN] = makeDoorTexture('gamelan');
    textures[T_WALL_CHALK] = makeChalkWallTexture();
    textures[T_DOOR_REVERSE] = makeDoorTexture('reverse');

    spritesTex[S_LAMP] = makeLampSprite(false);
    spritesTex[S_LAUNDRY] = makeLaundrySprite(false);
    spritesTex[S_LAUNDRY_ANOM] = makeLaundrySprite(true);
    spritesTex[S_POCONG] = makePocongSprite();
    spritesTex[S_SHADOW] = makeShadowSprite();
    spritesTex[S_BUCKET] = makeBucketSprite();
    spritesTex[S_PEEKER] = makePeekerSprite();
    spritesTex[S_LAMP_GREEN] = makeLampSprite(true);
    spritesTex[S_BAKSO] = makeBaksoCartSprite();
    spritesTex[S_WALLHEAD] = makeWallHeadSprite();
  }

  // ==================== PERSISTENCE & META-HORROR ====================
  var saveData = {
    visits: 0,
    bestGang: 0,
    escapes: 0,
    totalResets: 0,
    anomaliesSeen: []
  };

  function loadSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          saveData.visits = parsed.visits || 0;
          saveData.bestGang = parsed.bestGang || 0;
          saveData.escapes = parsed.escapes || 0;
          saveData.totalResets = parsed.totalResets || 0;
          saveData.anomaliesSeen = Array.isArray(parsed.anomaliesSeen) ? parsed.anomaliesSeen : [];
        }
      }
    } catch (e) {}
    saveData.visits++;
    persistSave();
  }

  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (e) {}
  }

  function recordAnomalySeen(id) {
    if (!id || id === 'none') return;
    if (saveData.anomaliesSeen.indexOf(id) === -1) {
      saveData.anomaliesSeen.push(id);
      persistSave();
      updateCodexBadges();
    }
  }

  function updateCodexBadges() {
    var seen = saveData.anomaliesSeen.length;
    var total = ANOMALIES.length;
    startStatsEl.textContent = 'Anomali terungkap: ' + seen + '/' + total;
    if (codexBtnCountStart) codexBtnCountStart.textContent = String(seen);
    if (codexBtnCountWin) codexBtnCountWin.textContent = String(seen);
  }

  function renderCodex() {
    var seen = saveData.anomaliesSeen.length;
    var total = ANOMALIES.length;
    codexCountEl.textContent = seen + ' / ' + total + ' Terungkap';
    codexBarFillEl.style.width = Math.round((seen / total) * 100) + '%';

    var html = '';
    for (var i = 0; i < total; i++) {
      var a = ANOMALIES[i];
      var found = saveData.anomaliesSeen.indexOf(a.id) !== -1;
      var num = String(i + 1).padStart(2, '0');
      html += '<div class="codex-item ' + (found ? 'discovered' : 'locked') + '">';
      html += '<div class="codex-item-top">';
      html += '<span class="codex-name">' + (found ? a.name : '???') + '</span>';
      html += '<span class="codex-num">ARSIP #' + num + '</span>';
      html += '</div>';
      html += '<p class="codex-note">' + (found ? a.codexNote : 'Belum ditemui di Gang Melati.') + '</p>';
      html += '</div>';
    }
    codexListEl.innerHTML = html;
  }

  function openCodex() {
    renderCodex();
    modalCodex.classList.remove('hidden');
  }

  function closeCodex() {
    modalCodex.classList.add('hidden');
  }

  function getRealTimeString() {
    var d = new Date();
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    return hh + ':' + mm;
  }

  function updateStartMetaUI() {
    var realTime = getRealTimeString();
    var hr = new Date().getHours();
    startRealClock.textContent = realTime + ' WIB';
    updateCodexBadges();

    var memMsg = '';
    if (saveData.escapes > 0) {
      memMsg = 'Kamu sudah ' + saveData.escapes + 'x keluar ke Jalan Raya... tapi pukul ' + realTime + ' ini kakimu melangkah masuk lagi.';
    } else if (saveData.totalResets > 0) {
      memMsg = 'Sudah ' + saveData.totalResets + ' kali kamu ditarik kembali ke Gang 0. Rekor terjauhmu: GANG ' + saveData.bestGang + '.';
    } else if (hr >= 0 && hr < 5) {
      memMsg = 'Jam HP-mu menunjukkan pukul ' + realTime + '. Jangan menoleh ke belakang saat berjalan di gang ini.';
    } else if (saveData.visits > 1) {
      memMsg = 'Kamu kembali lagi pada pukul ' + realTime + '. Gang Melati tidak pernah berubah.';
    }

    if (memMsg) {
      returningMemoryEl.textContent = memMsg;
      returningMemoryEl.classList.remove('hidden');
    } else {
      returningMemoryEl.classList.add('hidden');
    }
  }

  // ==================== GAME STATE ====================
  var state = {
    mode: 'start', // 'start' | 'playing' | 'resetting' | 'gameover' | 'victory'
    gang: 0,
    nyali: MAX_NYALI,
    mistakesRun: 0,
    runStartTime: 0,
    bestGangRun: 0,

    // Map & anomaly
    mapW: 4,
    mapH: 16,
    map: [],
    sprites: [],
    anomaly: null, // null for NORMAL, or anomaly object
    anomalyDeck: [],
    normalStreak: 0,

    // Anomaly trigger flags
    pocongState: 0, // 0=standing, 1=vanished
    footstepActive: false,
    shadowSpawned: false,
    deadEndSealed: false,
    creakPlayed: false,
    posterWhispered: false,

    // Player 2.5D transform
    px: 2.0,
    py: 2.35,
    angle: Math.PI / 2, // facing +Y down alley
    walkPhase: 0,
    stepSign: 1,
    turn180Active: false,
    turn180StartAngle: 0,
    turn180T: 0,
    dragStepQueued: 0,

    // Flashlight
    torchPower: 1.0,
    torchFlickerTimer: 8.0,
    torchGlitching: false,
    torchStrobe: 0,

    // Timers & atmosphere FX
    elapsed: 0,
    gamelanTimer: 0,
    baksoTimer: 0,
    reverseTimer: 0,
    dripTimer: 0,
    clothTimer: 0,
    heartbeatTimer: 0,
    whisperTimer: 0,
    clockGlitchTimer: 16.0,
    showingRealClock: 0,
    fadeAlpha: 0,
    skyLightning: 0,
    lightningTimer: 9.5,
    lightningSecond: 0,
    thunderDelay: 0,
    dogHowlTimer: 18.0,
    peekerRetracted: false,
    wallheadWhispered: false,
    chalkWhispered: false,
    hauntedEchoTimer: 999,
    falseCueTimer: 999,
    micWhisperCooldown: 0,
    micSpikeVisualTimer: 0,
    lastDragDir: 0,
    lastAnomId: 'none'
  };

  function computeTension() {
    if (state.gang >= TARGET_GANG) return 0.06;
    if (state.gang === 0) return 0.12;
    var t = 0.18 + (state.gang / TARGET_GANG) * 0.42;
    if (state.anomaly) t += 0.18;
    if (state.nyali <= 1) t += 0.18;
    if (state.footstepActive || state.torchGlitching) t += 0.15;
    return Math.min(1, Math.max(0, t));
  }

  var input = {
    forward: false,
    backward: false,
    left: false,
    right: false
  };

  // ==================== ANOMALY DECK & MAP BUILDER ====================
  function refillAnomalyDeck() {
    var list = ANOMALIES.slice();
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    state.anomalyDeck = list;
  }

  function pickAnomalyForGang(gangNum) {
    // Gang 0 is ALWAYS normal to establish the baseline reference!
    if (gangNum === 0 || gangNum >= TARGET_GANG) {
      state.normalStreak = 0;
      return null;
    }
    var wantNormal = state.normalStreak < 2 && Math.random() < 0.34;
    if (wantNormal) {
      state.normalStreak++;
      return null;
    }
    state.normalStreak = 0;
    if (state.anomalyDeck.length === 0) refillAnomalyDeck();
    return state.anomalyDeck.pop();
  }

  function buildAlleySegment(gangNum, isFreshStart) {
    state.gang = gangNum;
    if (gangNum > state.bestGangRun) state.bestGangRun = gangNum;
    if (gangNum > saveData.bestGang) {
      saveData.bestGang = gangNum;
      persistSave();
    }

    var anom = pickAnomalyForGang(gangNum);
    state.anomaly = anom;
    var anomId = anom ? anom.id : 'none';

    // Update Gang plaque texture dynamically
    textures[T_SIGN] = makeSignTexture(gangNum);

    // Map dimensions
    state.mapW = 4;
    state.mapH = (anomId === 'longstrobe') ? 26 : 16;
    var H = state.mapH;
    var map = new Uint8Array(4 * H);

    // Fill walls & walkable center (x=1,2)
    for (var y = 0; y < H; y++) {
      map[y * 4 + 0] = T_WALL;
      map[y * 4 + 1] = 0;
      map[y * 4 + 2] = 0;
      map[y * 4 + 3] = T_WALL;
    }

    // Entrance gate (y=0) & Exit gate (y=H-1)
    map[0 * 4 + 1] = T_GATE;
    map[0 * 4 + 2] = T_GATE;

    var exitTex = T_GATE;
    if (gangNum >= TARGET_GANG) {
      exitTex = T_EXIT_ROAD;
    } else if (anomId === 'deadend') {
      exitTex = T_BRICK_DEAD;
    }
    map[(H - 1) * 4 + 1] = exitTex;
    map[(H - 1) * 4 + 2] = exitTex;

    // Standard residential alley wall features
    map[3 * 4 + 3] = T_SIGN;
    map[5 * 4 + 0] = T_DOOR;
    map[5 * 4 + 3] = T_WINDOW;
    map[7 * 4 + 3] = (anomId === 'poster') ? T_POSTER_ANOM : T_POSTER;
    map[8 * 4 + 0] = (anomId === 'eyes')
      ? T_DOOR_EYES
      : (anomId === 'gamelan' ? T_DOOR_GAMELAN : (anomId === 'reverse_whisper' ? T_DOOR_REVERSE : T_DOOR));
    map[10 * 4 + 3] = T_DOOR;
    map[10 * 4 + 0] = T_WINDOW;
    map[12 * 4 + 3] = T_WINDOW;
    map[(H - 3) * 4 + 0] = T_SIGN;

    // Extra repeating walls for Anomaly #10 (Double-length corridor)
    if (anomId === 'longstrobe') {
      map[14 * 4 + 0] = T_DOOR;
      map[14 * 4 + 3] = T_WINDOW;
      map[17 * 4 + 3] = T_POSTER;
      map[19 * 4 + 0] = T_DOOR;
      map[21 * 4 + 3] = T_WINDOW;
    }

    // Blood-weeping damp walls for Anomaly #4
    if (anomId === 'blood') {
      var bloodCoords = [
        [0, 4], [3, 4], [0, 6], [3, 6], [0, 9], [3, 9], [0, 11], [3, 11], [0, 12]
      ];
      for (var b = 0; b < bloodCoords.length; b++) {
        map[bloodCoords[b][1] * 4 + bloodCoords[b][0]] = T_WALL_BLOOD;
      }
    }

    // Frantic white chalk "PULANG" walls for Anomaly #14
    if (anomId === 'chalk') {
      var chalkCoords = [
        [0, 4], [3, 4], [0, 6], [3, 6], [0, 9], [3, 9], [0, 11]
      ];
      for (var ch = 0; ch < chalkCoords.length; ch++) {
        map[chalkCoords[ch][1] * 4 + chalkCoords[ch][0]] = T_WALL_CHALK;
      }
    }

    state.map = map;

    // Sprites setup
    var sp = [];
    var lampSpriteId = (anomId === 'greenlamp') ? S_LAMP_GREEN : S_LAMP;
    // Overhead streetlamps
    sp.push({ id: lampSpriteId, x: 2.0, y: 5.5, scale: 0.72, vMove: -28, type: 'lamp' });
    sp.push({ id: lampSpriteId, x: 2.0, y: 11.5, scale: 0.72, vMove: -28, type: 'lamp' });
    if (anomId === 'longstrobe') {
      sp.push({ id: lampSpriteId, x: 2.0, y: 17.5, scale: 0.72, vMove: -28, type: 'lamp' });
      sp.push({ id: lampSpriteId, x: 2.0, y: 22.5, scale: 0.72, vMove: -28, type: 'lamp' });
    }

    // Hanging white laundry (normal vs violent anomaly #5)
    sp.push({
      id: (anomId === 'laundry') ? S_LAUNDRY_ANOM : S_LAUNDRY,
      x: 1.55,
      baseX: 1.55,
      y: 9.2,
      scale: 0.78,
      vMove: -16,
      type: 'laundry'
    });

    // Everyday plastic bucket prop
    sp.push({ id: S_BUCKET, x: 2.66, y: 6.2, scale: 0.48, vMove: 36, type: 'prop' });

    // Anomaly #2: White shrouded Pocong standing dead still at far end
    if (anomId === 'pocong') {
      sp.push({
        id: S_POCONG,
        x: 2.0,
        y: 13.0,
        scale: 0.96,
        vMove: 4,
        type: 'pocong',
        visible: true
      });
    }

    // Close-up peeking shadow silhouette in dark doorway/alley corner
    if (anomId === 'eyes') {
      sp.push({
        id: S_PEEKER,
        x: 1.24,
        baseX: 1.24,
        y: 8.35,
        scale: 0.94,
        vMove: 6,
        type: 'peeker',
        visible: true,
        retracting: 0
      });
    } else if (anom && gangNum >= 4 && (anomId === 'blood' || anomId === 'redsky' || anomId === 'gamelan')) {
      sp.push({
        id: S_PEEKER,
        x: 1.22,
        baseX: 1.22,
        y: 12.6,
        scale: 0.92,
        vMove: 6,
        type: 'peeker',
        visible: true,
        retracting: 0
      });
    }

    // Anomaly #11: Unmanned midnight bakso cart & porcelain bowl silhouette
    if (anomId === 'bakso') {
      sp.push({
        id: S_BAKSO,
        x: 2.46,
        y: 10.6,
        scale: 0.88,
        vMove: 12,
        type: 'bakso',
        visible: true
      });
    }

    // Anomaly #12: Pale dark-haired head peeking over top of side alley wall
    if (anomId === 'wallhead') {
      sp.push({
        id: S_WALLHEAD,
        x: 1.24,
        y: 9.2,
        scale: 0.76,
        vMove: -30,
        type: 'wallhead',
        visible: true
      });
    }

    state.sprites = sp;

    // Reset player transform inside entrance
    state.px = 2.0;
    state.py = 2.35;
    state.angle = Math.PI / 2;
    if (gyro && gyro.isEnabled()) gyro.recenter();
    state.walkPhase = 0;
    state.turn180Active = false;
    state.turn180T = 0;
    state.dragStepQueued = 0;
    if (turnSweepEl) turnSweepEl.classList.remove('active');
    viewportWrap.classList.remove('turning-180');

    // Reset anomaly trigger flags
    state.pocongState = 0;
    state.footstepActive = false;
    state.shadowSpawned = false;
    state.deadEndSealed = false;
    state.creakPlayed = false;
    state.posterWhispered = false;
    state.peekerRetracted = false;
    state.wallheadWhispered = false;
    state.chalkWhispered = false;
    state.skyLightning = 0;
    state.lightningSecond = 0;
    state.thunderDelay = 0;
    state.lightningTimer = 7.5 + Math.random() * 9.0;
    state.dogHowlTimer = (anomId === 'wallhead' || anomId === 'greenlamp') ? 3.2 : (13.0 + Math.random() * 14.0);
    state.hauntedEchoTimer = (anom && gangNum >= 1 && gangNum < TARGET_GANG) ? (2.6 + Math.random() * 3.8) : 999;
    state.falseCueTimer = (anom && gangNum >= 2 && gangNum < TARGET_GANG) ? (3.8 + Math.random() * 4.8) : 999;
    if (peripheral && (gangNum < 2 || !anom || gangNum >= TARGET_GANG)) {
      peripheral.reset();
    }

    state.gamelanTimer = 0.8;
    state.baksoTimer = 0.75;
    state.reverseTimer = 1.1;
    state.dripTimer = 0.9;
    state.clothTimer = 0.7;
    state.torchGlitching = (anomId === 'longstrobe');
    state.torchFlickerTimer = (anomId === 'longstrobe') ? 1.4 : (7.5 + Math.random() * 8.0);
    if (anomId !== 'longstrobe') {
      state.torchPower = Math.max(0.78, state.torchPower);
    }

    // Audio atmosphere per segment
    if (gangNum >= TARGET_GANG) {
      window.GangAudio.setDawnAmbience(true);
      showWhisper('Cahaya Jalan Raya di ujung sana... terus maju untuk keluar!', false, 4.5);
    } else {
      window.GangAudio.setDawnAmbience(false);
      // Crickets cut to dead silence immediately on overtly eerie visual anomalies
      var immediateSilence = (
        anomId === 'redsky' || anomId === 'blood' || anomId === 'laundry' ||
        anomId === 'pocong' || anomId === 'longstrobe' ||
        anomId === 'bakso' || anomId === 'greenlamp'
      );
      window.GangAudio.setCricketsSilent(immediateSilence);
      window.GangAudio.setTension(0.15 + (gangNum / TARGET_GANG) * 0.55 + (anom ? 0.16 : 0));

      if (gangNum === 0 && isFreshStart) {
        showWhisper('GANG 0 — Perhatikan sekeliling. Jika normal, terus maju. Jika janggal, BALIK 180°.', false, 4.8);
      } else if (gangNum === 0) {
        showWhisper('Kembali di GANG 0... ingat baik-baik bentuk gang yang normal.', false, 3.6);
      } else if (anomId === 'redsky') {
        showWhisper('Langit di atas gang terasa tidak beres...', true, 3.0);
      }
    }

    updateHUD();
  }

  // ==================== HUD & FEEDBACK HELPERS ====================
  function updateHUD() {
    hudGangLabel.textContent = (state.gang >= TARGET_GANG) ? 'JALAN RAYA' : ('GANG ' + state.gang);

    var pips = hudSanityPips.children;
    for (var i = 0; i < pips.length; i++) {
      pips[i].className = 'pip';
      if (i < state.nyali) {
        pips[i].classList.add(state.nyali <= 1 ? 'low' : 'on');
      }
    }

    var pct = Math.round(Math.max(0, Math.min(1, state.torchPower)) * 100);
    hudTorchBar.style.width = pct + '%';
    if (state.torchPower < 0.45 || state.torchGlitching) {
      hudTorchBar.classList.add('low');
      btnTorch.classList.add('torch-alert');
    } else {
      hudTorchBar.classList.remove('low');
      btnTorch.classList.remove('torch-alert');
    }

    // Dynamic flashlight vignette & soft chromatic glitch when dread is close or Nyali is low
    var vigInner = Math.round(24 + Math.max(0, Math.min(1, state.torchPower)) * 22);
    var vigMid = Math.round(58 + Math.max(0, Math.min(1, state.torchPower)) * 20);
    viewportWrap.style.setProperty('--vig-inner', vigInner + '%');
    viewportWrap.style.setProperty('--vig-mid', vigMid + '%');

    var anomalyNear = !!(state.anomaly && (
      state.footstepActive ||
      state.torchGlitching ||
      state.anomaly.id === 'redsky' ||
      (state.py > 5.2 && state.gang < TARGET_GANG)
    ));
    viewportWrap.classList.toggle('dread-near', anomalyNear);
    viewportWrap.classList.toggle('nyali-low', state.nyali <= 1);
    viewportWrap.classList.toggle('glitch-soft', anomalyNear || state.nyali <= 1);
  }

  function showWhisper(text, isDread, durationSec) {
    whisperBoxEl.textContent = text;
    whisperBoxEl.classList.remove('hidden', 'whisper-dread');
    if (isDread) whisperBoxEl.classList.add('whisper-dread');
    state.whisperTimer = durationSec || 3.2;
  }

  function flashScreen(type, ms) {
    flashOverlay.classList.remove('flash-red', 'flash-white');
    flashOverlay.classList.add(type === 'white' ? 'flash-white' : 'flash-red');
    setTimeout(function () {
      flashOverlay.classList.remove('flash-red', 'flash-white');
    }, ms || 140);
  }

  function formatDuration(ms) {
    var sec = Math.max(0, Math.floor(ms / 1000));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function setActiveScreen(el) {
    screenStart.classList.remove('screen-active');
    screenGame.classList.remove('screen-active');
    screenGameover.classList.remove('screen-active');
    screenVictory.classList.remove('screen-active');
    el.classList.add('screen-active');
  }

  // ==================== FLASHLIGHT & 180 TURN ====================
  function tapFlashlight() {
    if (state.mode !== 'playing') return;
    window.GangAudio.playTorchClick();
    window.GangAudio.vibrate(20, shellEl, false);

    state.torchPower = 1.0;
    state.torchGlitching = false;
    state.torchStrobe = 0;

    // On Anomaly #10 (longstrobe), flashlight starts glitching again quickly!
    var isStrobeAnom = state.anomaly && state.anomaly.id === 'longstrobe';
    state.torchFlickerTimer = isStrobeAnom ? 2.4 : (9.0 + Math.random() * 8.0);
    if (darkAdapt) darkAdapt.triggerFlash(0.62);
    flashScreen('white', 80);
    updateHUD();

    // Anomaly #2: Tapping flashlight blinks & makes Pocong vanish!
    if (state.anomaly && state.anomaly.id === 'pocong' && state.pocongState === 0) {
      vanishPocong();
    }
  }

  function vanishPocong() {
    state.pocongState = 1;
    for (var i = 0; i < state.sprites.length; i++) {
      if (state.sprites[i].type === 'pocong') {
        state.sprites[i].visible = false;
      }
    }
    triggerVacuum(1.2);
    window.GangAudio.playWhisper(0);
    playVocal('kuntilanak_laugh', 0, 0.15, -1.2, 0.72);
    window.GangAudio.vibrate([35, 30, 50], shellEl, false);
    showWhisper('Barusan... ada sesuatu berdiri di ujung gang, lalu hilang!', true, 3.2);
  }

  var cueTimers = { left: 0, right: 0, rear: 0 };
  function triggerAudioCue(side) {
    var el = side === 'left' ? audioCueLeft : (side === 'right' ? audioCueRight : audioCueRear);
    if (!el) return;
    el.classList.remove('pulse');
    void el.offsetWidth;
    el.classList.add('pulse');
    if (cueTimers[side]) clearTimeout(cueTimers[side]);
    cueTimers[side] = setTimeout(function () {
      el.classList.remove('pulse');
    }, side === 'rear' ? 620 : 520);
  }

  function triggerPanCue(pan) {
    if (pan < -0.18) triggerAudioCue('left');
    else if (pan > 0.18) triggerAudioCue('right');
    else {
      triggerAudioCue('left');
      triggerAudioCue('right');
    }
  }

  function updateCompass(dirX, dirY) {
    if (!compassDirEl || !compassDotEl || !compassDistEl) return;
    var pct = Math.max(0, Math.min(1, (state.py - 1.25) / Math.max(1, state.mapH - 2.6)));
    compassDotEl.style.left = Math.round(pct * 100) + '%';

    var facingBack = dirY < -0.45;
    if (dirY > 0.45) {
      compassDirEl.textContent = '\u25B2 DEPAN';
    } else if (facingBack) {
      compassDirEl.textContent = '\u25BC BELAKANG';
    } else if (dirX < 0) {
      compassDirEl.textContent = '\u25C0 KIRI';
    } else {
      compassDirEl.textContent = '\u25B6 KANAN';
    }
    compassDirEl.classList.toggle('facing-back', facingBack);

    var distGate = facingBack ? Math.max(0, state.py - 1.28) : Math.max(0, (state.mapH - 1.38) - state.py);
    compassDistEl.textContent = Math.max(1, Math.round(distGate)) + 'm';
  }

  var gangTransTimerId = 0;
  function showGangTransition(gangNum) {
    if (!gangTransEl) return;
    var title = (gangNum >= TARGET_GANG) ? 'JALAN RAYA' : ('GANG ' + gangNum);
    var subs = [
      'PERHATIKAN YANG NORMAL...',
      'JANGAN TERBURU-BURU...',
      'DENGARKAN SEKITARMU...',
      'TETAP WASPADA...',
      'SEMAKIN SEPI...',
      'JANGAN PERCAYA BAYANGAN...',
      'JANGAN LENGAH...',
      'SATU LANGKAH LAGI...',
      'CAHAYA SUBUH DI DEPAN'
    ];
    gangTransTitleEl.textContent = title;
    gangTransSubEl.textContent = subs[Math.min(gangNum, subs.length - 1)];
    gangTransEl.classList.remove('hidden');
    void gangTransEl.offsetWidth;
    gangTransEl.classList.add('active');
    if (gangTransTimerId) clearTimeout(gangTransTimerId);
    gangTransTimerId = setTimeout(function () {
      gangTransEl.classList.remove('active');
      setTimeout(function () {
        gangTransEl.classList.add('hidden');
      }, 250);
    }, 560);
  }

  function syncMuteButton() {
    if (!btnMute || !window.GangAudio) return;
    btnMute.textContent = window.GangAudio.isMuted() ? '\uD83D\uDD07' : '\uD83D\uDD0A';
  }

  function rotateCamera(deltaRad) {
    if (!deltaRad) return;
    state.angle += deltaRad;
    while (state.angle >= Math.PI * 2) state.angle -= Math.PI * 2;
    while (state.angle < 0) state.angle += Math.PI * 2;
  }

  function triggerTurn180() {
    if (state.mode !== 'playing') return;
    if (state.turn180Active) return;
    state.turn180Active = true;
    state.turn180StartAngle = state.angle;
    state.turn180T = 0;
    if (turnSweepEl) turnSweepEl.classList.add('active');
    viewportWrap.classList.add('turning-180');
    window.GangAudio.playTurnWhoosh();
    window.GangAudio.vibrate(16, null, false);
  }

  // ==================== DECISION / RESET / WIN FLOW ====================
  function handleSegmentTransition(wentForward) {
    if (state.mode !== 'playing') return;

    // Victory at Gang 8!
    if (state.gang >= TARGET_GANG) {
      if (wentForward) {
        triggerVictory();
      } else {
        state.py = 1.55;
        showWhisper('Jalan raya sudah di depan mata. Jangan kembali ke gang gelap itu!', false, 2.6);
      }
      return;
    }

    var hasAnomaly = state.anomaly !== null;
    var correct = (wentForward && !hasAnomaly) || (!wentForward && hasAnomaly);

    if (correct) {
      if (hasAnomaly) {
        recordAnomalySeen(state.anomaly.id);
      }
      var nextGang = state.gang + 1;
      window.GangAudio.playAdvanceCue();
      flashScreen('white', 95);
      showGangTransition(nextGang);
      buildAlleySegment(nextGang, false);
    } else {
      // Wrong choice!
      var reason = hasAnomaly
        ? state.anomaly.failMsg
        : 'Gang tadi aman dan normal. Ketakutanmu sendiri menipumu.';
      if (hasAnomaly) {
        recordAnomalySeen(state.anomaly.id);
      }
      triggerMistakeReset(reason);
    }
  }

  function triggerMistakeReset(reason) {
    state.mode = 'resetting';
    state.mistakesRun++;
    state.nyali = Math.max(0, state.nyali - 1);
    state.lastAnomId = state.anomaly ? state.anomaly.id : 'none';
    saveData.totalResets++;
    persistSave();
    updateHUD();

    // Scare audio + cinematic chiaroscuro scare + static glitch + haptics
    var scareKind = 'peeker_face';
    if (state.lastAnomId === 'pocong') scareKind = 'pocong';
    else if (state.lastAnomId === 'wallhead') scareKind = 'kuntilanak';
    else if (Math.random() < 0.45) scareKind = 'pocong';

    if (window.HorrorFX && window.HorrorFX.triggerCinematicScare) {
      window.HorrorFX.triggerCinematicScare({ kind: scareKind, durationMs: 780 });
    }
    playVocal('shriek_scare', 0, 0, 0.15, 0.98);
    window.GangAudio.playResetStinger();
    window.GangAudio.vibrate([90, 40, 140, 40, 180], shellEl, true);
    flashScreen('red', 260);
    staticOverlay.classList.add('active');
    resetReasonEl.textContent = reason;
    resetBanner.classList.remove('hidden');

    // Clear held inputs
    input.forward = input.backward = input.left = input.right = false;
    clearPressedButtons();

    setTimeout(function () {
      staticOverlay.classList.remove('active');
      resetBanner.classList.add('hidden');

      if (state.nyali <= 0) {
        triggerGameOver(reason);
      } else {
        state.mode = 'playing';
        buildAlleySegment(0, false);
      }
    }, 1850);
  }

  function triggerGameOver(lastReason) {
    state.mode = 'gameover';
    window.GangAudio.setCricketsSilent(true);
    window.GangAudio.setTension(0.85);
    document.title = 'TERJEBAK DI GANG 0 — 02:00';

    if (window.HorrorFX && window.HorrorFX.triggerCinematicScare) {
      window.HorrorFX.triggerCinematicScare({
        kind: state.lastAnomId === 'pocong' ? 'pocong' : 'peeker_face',
        durationMs: 820
      });
    }
    playVocal('shriek_scare', 0, 0, 0.1, 1.0);

    document.getElementById('gameover-desc').textContent = lastReason + ' Senter HP-mu padam sepenuhnya di tengah Gang Melati.';
    document.getElementById('go-best-gang').textContent = 'GANG ' + state.bestGangRun;
    document.getElementById('go-mistakes').textContent = String(state.mistakesRun);
    document.getElementById('go-anomalies').textContent = saveData.anomaliesSeen.length + ' / ' + ANOMALIES.length;
    document.getElementById('go-time').textContent = formatDuration(Date.now() - state.runStartTime);

    setActiveScreen(screenGameover);
  }

  function triggerVictory() {
    state.mode = 'victory';
    saveData.escapes++;
    saveData.bestGang = TARGET_GANG;
    persistSave();
    updateCodexBadges();

    window.GangAudio.playVictoryDawn();
    window.GangAudio.vibrate([40, 60, 40], null, false);
    document.title = 'SELAMAT — JALAN RAYA 04:31';

    document.getElementById('win-mistakes').textContent = String(state.mistakesRun);
    document.getElementById('win-anomalies').textContent = saveData.anomaliesSeen.length + ' / ' + ANOMALIES.length;
    document.getElementById('win-time').textContent = formatDuration(Date.now() - state.runStartTime);

    var ep = document.getElementById('victory-epilogue');
    var totalA = ANOMALIES.length;
    if (saveData.anomaliesSeen.length < totalA) {
      ep.textContent = 'Masih ada ' + (totalA - saveData.anomaliesSeen.length) + ' kejanggalan lain di Gang Melati yang belum kamu temui...';
    } else {
      ep.textContent = 'Kamu telah menyaksikan ke-' + totalA + ' kejanggalan Gang Melati dan pulang dengan selamat.';
    }

    setActiveScreen(screenVictory);
  }

  function startNewRun() {
    window.GangAudio.init();
    window.GangAudio.resume();
    document.title = 'GANG BUNTU 02:00 — Gang Melati';

    state.mode = 'playing';
    state.nyali = MAX_NYALI;
    state.mistakesRun = 0;
    state.bestGangRun = 0;
    state.runStartTime = Date.now();
    state.torchPower = 1.0;
    state.torchGlitching = false;
    state.normalStreak = 0;
    refillAnomalyDeck();

    setActiveScreen(screenGame);
    buildAlleySegment(0, true);
  }

  // ==================== UPDATE LOOP ====================
  function updateGame(dt) {
    if (state.mode !== 'playing') return;
    state.elapsed += dt;

    // 1. Smooth cubic ease-out 180-degree quick turn with cinematic vignette sweep
    if (state.turn180Active) {
      state.turn180T += dt / 0.34;
      if (state.turn180T >= 1) {
        state.angle = state.turn180StartAngle + Math.PI;
        state.turn180Active = false;
        state.turn180T = 0;
        if (turnSweepEl) turnSweepEl.classList.remove('active');
        viewportWrap.classList.remove('turning-180');
        if (gyro && gyro.isEnabled()) gyro.recenter();
      } else {
        var invT = 1 - state.turn180T;
        var easeOut = 1 - invT * invT * invT;
        state.angle = state.turn180StartAngle + Math.PI * easeOut;
      }
    }

    // 2. Manual rotation (+angle = left, -angle = right) & Opt-In Gyroscope Look
    var rotSpeed = 2.15;
    if (input.left) rotateCamera(rotSpeed * dt);
    if (input.right) rotateCamera(-rotSpeed * dt);

    if (gyro && gyro.hasSignal()) {
      var gyroDx = gyro.consumeDeltaX();
      if (!state.turn180Active && Math.abs(gyroDx) > 0.01) {
        var clampedGyroDx = Math.max(-18, Math.min(18, gyroDx));
        rotateCamera(-clampedGyroDx * 0.022);
        if (clampedGyroDx > 0.35) state.lastDragDir = 1;
        else if (clampedGyroDx < -0.35) state.lastDragDir = -1;
      }
    }

    // Normalize angle
    while (state.angle >= Math.PI * 2) state.angle -= Math.PI * 2;
    while (state.angle < 0) state.angle += Math.PI * 2;

    var dirX = Math.cos(state.angle);
    var dirY = Math.sin(state.angle);

    // 3. Walking movement + collision + footsteps
    var moveDir = (input.forward ? 1 : 0) - (input.backward ? 1 : 0);
    if (moveDir !== 0) {
      var speed = moveDir > 0 ? 2.65 : 1.75;
      var nx = state.px + dirX * speed * moveDir * dt;
      var ny = state.py + dirY * speed * moveDir * dt;

      // Corridor collision boundaries (walkable x in [1.26, 2.74])
      if (nx < 1.26) nx = 1.26;
      if (nx > 2.74) nx = 2.74;
      if (ny < 1.15) ny = 1.15;
      if (ny > state.mapH - 1.15) ny = state.mapH - 1.15;

      state.px = nx;
      state.py = ny;

      state.walkPhase += dt * 9.5;
      var s = Math.sin(state.walkPhase);
      if (s < -0.75 && state.stepSign > 0) {
        state.stepSign = -1;
        window.GangAudio.playStep(true);
        if (state.footstepActive) {
          state.dragStepQueued = 0.24;
        }
      } else if (s > 0.75 && state.stepSign < 0) {
        state.stepSign = 1;
        window.GangAudio.playStep(false);
        if (state.footstepActive) {
          state.dragStepQueued = 0.26;
        }
      }
    } else {
      // Gently settle head-bob when standing still
      state.walkPhase *= 0.88;
    }

    // Check exit / entrance transition zones
    if (state.py >= state.mapH - 1.38) {
      handleSegmentTransition(true);
      return;
    }
    if (state.py <= 1.28) {
      handleSegmentTransition(false);
      return;
    }

    // Contextual gate hint
    if (state.py > state.mapH - 2.9 && dirY > 0.25) {
      gateHintEl.classList.remove('hidden', 'hint-back');
      if (state.gang >= TARGET_GANG) {
        gateHintEl.textContent = 'TERUS MAJU — KELUAR KE JALAN RAYA »';
      } else if (state.anomaly && state.anomaly.id === 'deadend') {
        gateHintEl.textContent = 'TERTUTUP TEMBOK BATA — GANG BUNTU!';
        gateHintEl.classList.add('hint-back');
      } else {
        gateHintEl.textContent = 'GERBANG DEPAN (PILIH: NORMAL) »';
      }
    } else if (state.py < 2.25 && dirY < -0.25 && state.gang < TARGET_GANG) {
      gateHintEl.classList.remove('hidden');
      gateHintEl.classList.add('hint-back');
      gateHintEl.textContent = '« GERBANG BELAKANG (PILIH: ADA ANOMALI)';
    } else {
      gateHintEl.classList.add('hidden');
    }

    // 4. Flashlight flicker mechanic
    state.torchFlickerTimer -= dt;
    if (state.torchFlickerTimer <= 0) {
      var isStrobe = state.anomaly && state.anomaly.id === 'longstrobe';
      state.torchGlitching = true;
      state.torchFlickerTimer = isStrobe ? (1.8 + Math.random() * 1.4) : (10.0 + Math.random() * 8.0);
      window.GangAudio.playFlickerBuzz();
      if (state.anomaly && state.anomaly.id === 'pocong' && state.pocongState === 0 && state.py > 5.2) {
        vanishPocong();
      }
    }

    if (state.torchGlitching) {
      state.torchStrobe += dt * 24;
      state.torchPower = Math.max(0.14, state.torchPower - dt * 0.42);
      if (Math.random() < dt * 2.2) {
        window.GangAudio.playFlickerBuzz();
      }
    } else {
      state.torchPower = Math.min(1.0, state.torchPower + dt * 0.25);
    }

    // 4b. Occasional distant sky lightning flash + delayed thunder rumble + midnight dog howl
    if (state.gang < TARGET_GANG) {
      if (state.skyLightning > 0) {
        state.skyLightning = Math.max(0, state.skyLightning - dt * 3.8);
      }
      if (state.lightningSecond > 0) {
        state.lightningSecond -= dt;
        if (state.lightningSecond <= 0) {
          state.skyLightning = 0.72;
          if (darkAdapt) darkAdapt.triggerFlash(0.45);
        }
      }
      if (state.thunderDelay > 0) {
        state.thunderDelay -= dt;
        if (state.thunderDelay <= 0) {
          window.GangAudio.playThunderRumble();
        }
      }
      state.lightningTimer -= dt;
      if (state.lightningTimer <= 0) {
        state.skyLightning = 1.0;
        if (darkAdapt) darkAdapt.triggerFlash(0.88);
        state.lightningSecond = 0.16;
        state.thunderDelay = 0.42;
        state.lightningTimer = 11.5 + Math.random() * 11.5;
      }
      // Eerie distant midnight dog howl on tense alleys
      if (state.gang >= 2) {
        state.dogHowlTimer -= dt;
        if (state.dogHowlTimer <= 0) {
          window.GangAudio.playDogHowl((Math.random() > 0.5 ? 1 : -1) * (0.55 + Math.random() * 0.3));
          state.dogHowlTimer = 17.0 + Math.random() * 18.0;
        }
      }
    } else {
      state.skyLightning = 0;
    }

    // 5. Anomaly-specific live behaviors & audio telegraphing
    updateAnomalyBehaviors(dt, dirX, dirY);

    // 5b. Shared HorrorFX dark adaptation, peripheral edge peeks (Gang 2+ haunted), & Opt-In Mic Terror
    var curTension = computeTension();
    if (darkAdapt) darkAdapt.update(dt);
    if (peripheral && state.gang >= 2 && state.gang < TARGET_GANG && state.anomaly !== null) {
      var lookSide = (input.left || state.lastDragDir < 0) ? -1 : ((input.right || state.lastDragDir > 0) ? 1 : 0);
      peripheral.update(dt, curTension, lookSide);
    }
    state.lastDragDir = 0;

    if (state.micWhisperCooldown > 0) state.micWhisperCooldown -= dt;
    if (state.micSpikeVisualTimer > 0) state.micSpikeVisualTimer -= dt;
    if (mic && mic.isEnabled()) {
      var micSample = mic.sample(dt);
      if (hudMicDot) {
        hudMicDot.classList.remove('hidden');
        hudMicDot.classList.toggle('mic-warm', micSample.level > 0.32 && !micSample.spiked && state.micSpikeVisualTimer <= 0);
        hudMicDot.classList.toggle('mic-spiked', micSample.spiked || state.micSpikeVisualTimer > 0);
      }
      if (micSample.spiked) {
        state.micSpikeVisualTimer = 0.7;
        if (state.anomaly !== null && state.gang < TARGET_GANG && state.micWhisperCooldown <= 0) {
          state.micWhisperCooldown = 3.2;
          state.torchGlitching = true;
          state.torchPower = Math.max(0.18, state.torchPower - 0.34);
          window.GangAudio.playFlickerBuzz();
          playVocal('whisper_close', (Math.random() < 0.5 ? -0.55 : 0.55), 0, 0.9, 0.95);
          triggerAudioCue('rear');
          window.GangAudio.vibrate([30, 25, 50], shellEl, false);
          showWhisper('Suaramu memantul di gang...', true, 3.0);
        }
      }
    } else if (hudMicDot) {
      hudMicDot.classList.add('hidden');
      hudMicDot.classList.remove('mic-warm', 'mic-spiked');
    }

    // 5c. Haunted alley echoes (kuntilanak laugh / distant sob) & rear false cues on Gang 2+
    if (state.anomaly !== null && state.gang >= 1 && state.gang < TARGET_GANG) {
      var curAnomId = state.anomaly.id;
      state.hauntedEchoTimer -= dt;
      if (state.hauntedEchoTimer <= 0 && state.py > 4.0) {
        var echoKind = (curAnomId === 'pocong' || curAnomId === 'redsky' || curAnomId === 'wallhead' || Math.random() < 0.5)
          ? 'kuntilanak_laugh'
          : 'distant_sob';
        var echoX = Math.random() < 0.5 ? -0.85 : 0.85;
        playVocal(echoKind, echoX, 0.15, -1.6, 0.68);
        state.hauntedEchoTimer = 9.0 + Math.random() * 8.0;
      }
      if (state.gang >= 2) {
        state.falseCueTimer -= dt;
        if (state.falseCueTimer <= 0 && state.py > 3.6) {
          triggerFalseCue('step_behind');
          triggerAudioCue('rear');
          state.falseCueTimer = 7.5 + Math.random() * 8.5;
        }
      }
    }

    // 6. Subtle heartbeat at high gang or active anomaly dread
    if (state.gang >= 4 || state.footstepActive || (state.anomaly && state.anomaly.id === 'redsky')) {
      state.heartbeatTimer -= dt;
      if (state.heartbeatTimer <= 0) {
        var intensity = state.footstepActive ? 0.85 : (0.3 + state.gang * 0.06);
        window.GangAudio.playHeartbeat(intensity);
        state.heartbeatTimer = Math.max(0.75, 1.55 - intensity * 0.65);
      }
    }

    // 7. Whisper timer & subtle real-clock meta glitch
    if (state.whisperTimer > 0) {
      state.whisperTimer -= dt;
      if (state.whisperTimer <= 0) {
        whisperBoxEl.classList.add('hidden');
      }
    }

    state.clockGlitchTimer -= dt;
    if (state.clockGlitchTimer <= 0) {
      state.showingRealClock = 2.2;
      state.clockGlitchTimer = 18 + Math.random() * 16;
    }
    if (state.showingRealClock > 0) {
      state.showingRealClock -= dt;
      hudClockEl.textContent = getRealTimeString();
    } else {
      hudClockEl.textContent = (state.gang >= TARGET_GANG) ? '04:30' : '02:00';
    }

    updateCompass(dirX, dirY);
    updateHUD();
  }

  function updateAnomalyBehaviors(dt, dirX, dirY) {
    var anomId = state.anomaly ? state.anomaly.id : 'none';

    // #1 Poster: crickets silence + eerie stereo whisper near poster (y ~ 7)
    if (anomId === 'poster' && !state.posterWhispered && state.py > 5.4) {
      state.posterWhispered = true;
      window.GangAudio.setCricketsSilent(true);
      window.GangAudio.playWhisper(0.82);
      triggerAudioCue('right');
    }

    // #2 Pocong: subtle eerie bobbing, vanishes in a flash if player gets close
    if (anomId === 'pocong' && state.pocongState === 0) {
      for (var pIdx = 0; pIdx < state.sprites.length; pIdx++) {
        if (state.sprites[pIdx].type === 'pocong') {
          state.sprites[pIdx].vMove = 4 + Math.sin(state.elapsed * 2.5) * 3.5;
        }
      }
      if (state.py > 7.8) {
        state.torchGlitching = true;
        state.torchPower = 0.25;
        window.GangAudio.playFlickerBuzz();
        vanishPocong();
      }
    }

    // Gentle night-breeze micro-sway on normal laundry
    if (anomId !== 'laundry') {
      for (var lIdx = 0; lIdx < state.sprites.length; lIdx++) {
        var lsp = state.sprites[lIdx];
        if (lsp.type === 'laundry') {
          lsp.x = lsp.baseX + Math.sin(state.elapsed * 1.15) * 0.035;
        }
      }
    }

    // Peeking shadow silhouette pulls back into dark wall/doorway when player approaches
    for (var pk = 0; pk < state.sprites.length; pk++) {
      var psp = state.sprites[pk];
      if (psp.type === 'peeker' && psp.visible) {
        var distPk = Math.hypot(psp.x - state.px, psp.y - state.py);
        if (psp.retracting === 0 && distPk < 3.4) {
          psp.retracting = 1;
          if (!state.peekerRetracted) {
            state.peekerRetracted = true;
            window.GangAudio.playWhisper(-0.78);
            triggerAudioCue('left');
          }
        }
        if (psp.retracting > 0) {
          psp.x -= dt * 1.45;
          if (psp.x < 0.72) psp.visible = false;
        }
      }
    }

    // #3 Door Eyes: wooden creak & silence as you pass near (0, 8)
    if (anomId === 'eyes' && !state.creakPlayed && state.py > 5.2) {
      state.creakPlayed = true;
      window.GangAudio.setCricketsSilent(true);
      window.GangAudio.playDoorCreak(-0.85);
      triggerAudioCue('left');
    }

    // #4 Blood walls: periodic echoing wet drips
    if (anomId === 'blood') {
      state.dripTimer -= dt;
      if (state.dripTimer <= 0) {
        window.GangAudio.playWaterDrip((Math.random() - 0.5) * 1.4);
        state.dripTimer = 0.8 + Math.random() * 1.3;
      }
    }

    // #5 Laundry swaying abnormally & loud cloth flapping
    if (anomId === 'laundry') {
      for (var i = 0; i < state.sprites.length; i++) {
        var sp = state.sprites[i];
        if (sp.type === 'laundry') {
          sp.x = sp.baseX + Math.sin(state.elapsed * 6.8) * 0.44;
          sp.vMove = -16 + Math.sin(state.elapsed * 13.6) * 5;
        }
      }
      state.clothTimer -= dt;
      if (state.clothTimer <= 0) {
        window.GangAudio.playClothFlap(-0.45);
        triggerAudioCue('left');
        state.clothTimer = 0.65 + Math.random() * 0.45;
      }
    }

    // #7 Dragging footsteps behind player + shadow apparition on 180° turn!
    if (anomId === 'footsteps') {
      if (!state.footstepActive && state.py > 5.3) {
        state.footstepActive = true;
        window.GangAudio.setCricketsSilent(true);
        if (window.GangAudio.setInfrasound) window.GangAudio.setInfrasound(computeTension());
        triggerVacuum(1.2);
        playVocal('whisper_close', 0.5, 0, 0.9, 0.9);
        state.dragStepQueued = 0.35;
        showWhisper('Suara jangkrik berhenti... ada langkah menyeret di belakangmu!', true, 3.4);
      }
      if (state.dragStepQueued > 0) {
        state.dragStepQueued -= dt;
        if (state.dragStepQueued <= 0) {
          window.GangAudio.playDragStep((Math.random() - 0.5) * 0.7);
          triggerAudioCue('rear');
        }
      }
      // When player turns back to face -Y, briefly flash tall dark shadow figure!
      if (state.footstepActive && !state.shadowSpawned && dirY < -0.58) {
        state.shadowSpawned = true;
        var sy = Math.max(2.6, state.py - 2.3);
        var shadowSpr = {
          id: S_SHADOW,
          x: 2.0,
          y: sy,
          scale: 1.05,
          vMove: 2,
          type: 'shadow',
          ttl: 0.95
        };
        state.sprites.push(shadowSpr);
        window.GangAudio.playWhisper(0);
        playVocal('whisper_close', -0.45, 0, 0.85, 0.95);
        window.GangAudio.vibrate([45, 30, 75], shellEl, false);
      }
    }

    // Fade out temporary shadow sprite
    for (var k = state.sprites.length - 1; k >= 0; k--) {
      if (state.sprites[k].type === 'shadow') {
        state.sprites[k].ttl -= dt;
        if (state.sprites[k].ttl <= 0) {
          state.sprites.splice(k, 1);
        }
      }
    }

    // #8 Detuned Pelog Gamelan spatialized from wooden door at (0.5, 8.5)
    if (anomId === 'gamelan') {
      var distDoor = Math.hypot(0.5 - state.px, 8.5 - state.py);
      if (distDoor < 7.5) {
        window.GangAudio.setCricketsSilent(true);
      }
      state.gamelanTimer -= dt;
      if (state.gamelanTimer <= 0) {
        // Compute stereo pan relative to player's right vector (dirY, -dirX)
        var vx = (0.5 - state.px) / Math.max(0.5, distDoor);
        var vy = (8.5 - state.py) / Math.max(0.5, distDoor);
        var rightX = dirY;
        var rightY = -dirX;
        var pan = Math.max(-0.95, Math.min(0.95, vx * rightX + vy * rightY));
        var vol = Math.max(0.05, 0.25 - distDoor * 0.018);
        window.GangAudio.playPelogNote(pan, vol);
        triggerPanCue(pan);
        state.gamelanTimer = 0.75 + Math.random() * 1.1;
      }
    }

    // #9 Dead-end ("GANG BUNTU") masonry scrape when approaching middle
    if (anomId === 'deadend' && !state.deadEndSealed && state.py > 5.0) {
      state.deadEndSealed = true;
      window.GangAudio.setCricketsSilent(true);
      triggerVacuum(1.2);
      window.GangAudio.playMasonryScrape();
      window.GangAudio.vibrate(60, shellEl, false);
      showWhisper('Ujung gang tertutup tembok bata... jalan ini buntu.', true, 3.2);
    }

    // #11 Mangkok Bakso Tengah Malam: eerie "ting... ting... ting..." spatialized toward unmanned cart
    if (anomId === 'bakso') {
      state.baksoTimer -= dt;
      if (state.baksoTimer <= 0) {
        var distBakso = Math.hypot(2.46 - state.px, 10.6 - state.py);
        var bvx = (2.46 - state.px) / Math.max(0.5, distBakso);
        var bvy = (10.6 - state.py) / Math.max(0.5, distBakso);
        var bPan = Math.max(-0.95, Math.min(0.95, bvx * dirY - bvy * dirX));
        var bVol = Math.max(0.06, 0.24 - distBakso * 0.015);
        window.GangAudio.playBaksoChime(bPan, bVol);
        triggerPanCue(bPan);
        state.baksoTimer = 2.6 + Math.random() * 1.4;
      }
    }

    // #12 Kepala Mengintip dari Atas Tembok: eerie bobbing & whisper as you pass beneath
    if (anomId === 'wallhead') {
      for (var wi = 0; wi < state.sprites.length; wi++) {
        if (state.sprites[wi].type === 'wallhead') {
          state.sprites[wi].vMove = -30 + Math.sin(state.elapsed * 2.1) * 2.5;
        }
      }
      if (!state.wallheadWhispered && state.py > 5.4) {
        state.wallheadWhispered = true;
        window.GangAudio.setCricketsSilent(true);
        triggerVacuum(1.2);
        window.GangAudio.playWhisper(-0.88);
        playVocal('whisper_close', -0.5, 0.2, 0.9, 0.92);
        triggerAudioCue('left');
        showWhisper('Jangan lihat ke atas tembok sebelah kiri...', true, 3.0);
      }
    }

    // #14 Tulisan Kapur "PULANG": silence + urgent whisper on approaching chalked walls
    if (anomId === 'chalk' && !state.chalkWhispered && state.py > 4.2) {
      state.chalkWhispered = true;
      window.GangAudio.setCricketsSilent(true);
      window.GangAudio.playWhisper(0.72);
      triggerAudioCue('right');
    }

    // #15 Gamelan & Bisikan Terbalik: reverse-envelope swell from middle wooden doorway (0.5, 8.5)
    if (anomId === 'reverse_whisper') {
      var distRev = Math.hypot(0.5 - state.px, 8.5 - state.py);
      if (distRev < 7.8) {
        window.GangAudio.setCricketsSilent(true);
      }
      state.reverseTimer -= dt;
      if (state.reverseTimer <= 0) {
        var rvx = (0.5 - state.px) / Math.max(0.5, distRev);
        var rvy = (8.5 - state.py) / Math.max(0.5, distRev);
        var rPan = Math.max(-0.95, Math.min(0.95, rvx * dirY - rvy * dirX));
        var rVol = Math.max(0.06, 0.25 - distRev * 0.018);
        window.GangAudio.playReverseSwell(rPan, rVol);
        playVocal('whisper_close', rPan >= 0 ? 0.5 : -0.5, 0, 0.9, 0.85);
        triggerPanCue(rPan);
        state.reverseTimer = 2.35 + Math.random() * 1.1;
      }
    }
  }

  // ==================== 2.5D DDA SOFTWARE RAYCASTER ====================
  function renderFrame() {
    var anomId = state.anomaly ? state.anomaly.id : 'none';
    var isRedSky = (anomId === 'redsky');
    var isGreenLamp = (anomId === 'greenlamp');
    var isDawn = (state.gang >= TARGET_GANG);

    // Effective flashlight intensity (with flicker/strobe)
    var torch = state.torchPower;
    if (state.torchGlitching) {
      var pulse = Math.sin(state.torchStrobe) * 0.5 + 0.5;
      torch = Math.max(0.08, torch * (pulse > 0.35 ? 1.0 : 0.22));
    }

    // Walking head-bob & subtle sway
    var bobY = Math.round(Math.sin(state.walkPhase) * 4.2);
    var swayX = Math.cos(state.walkPhase * 0.5) * 3.5;
    var horizon = (RH >> 1) + bobY;

    // Atmosphere fog color + distant sky lightning illumination
    var bolt = state.skyLightning;
    var fogR = (isRedSky ? 42 : (isGreenLamp ? 6 : (isDawn ? 85 : 7))) + bolt * (isRedSky ? 42 : 28);
    var fogG = (isRedSky ? 6 : (isGreenLamp ? 30 : (isDawn ? 76 : 9))) + bolt * (isRedSky ? 10 : 34);
    var fogB = (isRedSky ? 8 : (isGreenLamp ? 14 : (isDawn ? 68 : 14))) + bolt * (isRedSky ? 14 : 46);
    var fogDensity = isDawn ? 0.018 : (isRedSky ? 0.045 : (isGreenLamp ? 0.048 : 0.058));

    // 2. Camera vectors (Portrait FOV tuned for narrow alley, right = (dirY, -dirX))
    var dirX = Math.cos(state.angle);
    var dirY = Math.sin(state.angle);
    var planeScale = 0.56;
    var planeX = dirY * planeScale;
    var planeY = -dirX * planeScale;

    // Precompute screen projection of hanging lamps for wet glistening floor reflection bands
    var lampRefl = [];
    var invDetL = 1.0 / (planeX * dirY - dirX * planeY);
    for (var li = 0; li < state.sprites.length; li++) {
      var lsp = state.sprites[li];
      if (lsp.type !== 'lamp') continue;
      var ldx = lsp.x - state.px;
      var ldy = lsp.y - state.py;
      var ltx = invDetL * (dirY * ldx - dirX * ldy);
      var lty = invDetL * (-planeY * ldx + planeX * ldy);
      if (lty > 0.35 && lty < 15.0) {
        var lxScreen = (RW * 0.5) * (1 + ltx / lty);
        var lFlicker = 0.84 + Math.sin(state.elapsed * 19 + lsp.y) * 0.16;
        lampRefl.push({ sx: lxScreen, dist: lty, glow: lFlicker });
      }
    }
    var lampReflLen = lampRefl.length;

    // 1. Render Sky (with lightning-lit clouds) & Wet Alley Pavement (with lamp reflections)
    var flashCX = (RW >> 1) + swayX;
    var flashCY = horizon + 12;

    for (var y = 0; y < RH; y++) {
      var rowOffset = y * RW;
      if (y < horizon) {
        // Night sky / crimson sky / Subuh dawn gradient + storm cloud glow during lightning
        var skyT = y / Math.max(1, horizon);
        var sr, sg, sb;
        if (isRedSky) {
          sr = 18 + skyT * 52 + bolt * 85;
          sg = 2 + skyT * 8 + bolt * 24;
          sb = 4 + skyT * 10 + bolt * 26;
        } else if (isDawn) {
          sr = 24 + skyT * 96;
          sg = 32 + skyT * 82;
          sb = 54 + skyT * 58;
        } else {
          sr = 4 + skyT * 9 + bolt * 58;
          sg = 6 + skyT * 12 + bolt * 68;
          sb = 11 + skyT * 18 + bolt * 92;
        }

        if (bolt > 0.08 && !isDawn) {
          // Subtle backlit cloud bands across upper sky during lightning flash
          var cloudBand = Math.sin(y * 0.14 + state.angle * 2.5) * 0.5 + 0.5;
          for (var sx = 0; sx < RW; sx++) {
            var cWave = (Math.sin(sx * 0.09 + y * 0.07 + state.angle * 4.0) * 0.5 + 0.5) * cloudBand;
            var cr = clamp255(sr + cWave * bolt * (isRedSky ? 40 : 32));
            var cg = clamp255(sg + cWave * bolt * (isRedSky ? 12 : 38));
            var cb = clamp255(sb + cWave * bolt * (isRedSky ? 14 : 48));
            buf32[rowOffset + sx] = isLittleEndian
              ? (0xFF000000 | (cb << 16) | (cg << 8) | cr)
              : ((cr << 24) | (cg << 16) | (cb << 8) | 0xFF);
          }
        } else {
          var skyCol = isLittleEndian
            ? (0xFF000000 | (clamp255(sb) << 16) | (clamp255(sg) << 8) | clamp255(sr))
            : ((clamp255(sr) << 24) | (clamp255(sg) << 16) | (clamp255(sb) << 8) | 0xFF);
          for (var sx2 = 0; sx2 < RW; sx2++) {
            buf32[rowOffset + sx2] = skyCol;
          }
        }
      } else {
        // Wet alley ground illuminated by smartphone flashlight cone + hanging lamp reflections
        var dy = y - horizon + 1;
        var rowDist = (RH * 0.48) / dy;
        var baseAtt = 1.0 / (1.0 + rowDist * rowDist * fogDensity);
        var dyBeam = (y - flashCY) * 0.015;

        // Check if this pavement depth band sits near a hanging alley lamp puddle reflection
        var rowLampR = 0;
        var rowLampG = 0;
        var rowLampB = 0;
        var activeLampSX = -999;
        var activeLampSpan = 1;
        for (var lr = 0; lr < lampReflLen; lr++) {
          var lObj = lampRefl[lr];
          var dDepth = Math.abs(rowDist - lObj.dist);
          if (dDepth < 2.2) {
            var depthGlow = (1.0 - dDepth / 2.2) * lObj.glow * baseAtt;
            if (depthGlow > rowLampR) {
              rowLampR = depthGlow;
              activeLampSX = lObj.sx;
              activeLampSpan = Math.max(8, 34 / Math.max(1, lObj.dist * 0.45));
            }
          }
        }

        for (var fx = 0; fx < RW; fx++) {
          var dxBeam = (fx - flashCX) * 0.016;
          var cone = Math.max(0, 1.0 - (dxBeam * dxBeam + dyBeam * dyBeam) * 1.15);
          var light = (isDawn ? 0.58 : (0.08 + bolt * 0.24)) + cone * cone * torch * 1.12;
          var sh = baseAtt * light;

          // Subtle wet concrete grit & glistening puddle sheen
          var puddleHash = ((fx * 13 + y * 29) ^ (y * 7)) & 7;
          var grit = puddleHash * 2.2;
          var addR = 0, addG = 0, addB = 0;

          if (rowLampR > 0.02) {
            var hDist = Math.abs(fx - activeLampSX) / activeLampSpan;
            if (hDist < 1.0) {
              var spec = (1.0 - hDist) * (1.0 - hDist) * rowLampR;
              var shimmer = (puddleHash > 3) ? 1.35 : 0.72;
              if (isGreenLamp) {
                addR = spec * 32 * shimmer;
                addG = spec * 142 * shimmer;
                addB = spec * 58 * shimmer;
              } else {
                addR = spec * 128 * shimmer;
                addG = spec * 96 * shimmer;
                addB = spec * 42 * shimmer;
              }
            }
          }

          var fr = clamp255((36 + grit) * sh + fogR * (1 - baseAtt) + addR);
          var fg = clamp255((37 + grit) * sh + fogG * (1 - baseAtt) + addG);
          var fb = clamp255((42 + grit) * sh + fogB * (1 - baseAtt) + addB);

          buf32[rowOffset + fx] = isLittleEndian
            ? (0xFF000000 | (fb << 16) | (fg << 8) | fr)
            : ((fr << 24) | (fg << 16) | (fb << 8) | 0xFF);
        }
      }
    }

    var map = state.map;
    var mapH = state.mapH;

    // 3. DDA Wall Raycasting per column
    for (var x = 0; x < RW; x++) {
      var cameraX = (2 * x) / RW - 1;
      var rayDirX = dirX + planeX * cameraX;
      var rayDirY = dirY + planeY * cameraX;

      var mapX = state.px | 0;
      var mapY = state.py | 0;

      var deltaDistX = (rayDirX === 0) ? 1e10 : Math.abs(1 / rayDirX);
      var deltaDistY = (rayDirY === 0) ? 1e10 : Math.abs(1 / rayDirY);

      var stepX, stepY, sideDistX, sideDistY;
      if (rayDirX < 0) {
        stepX = -1;
        sideDistX = (state.px - mapX) * deltaDistX;
      } else {
        stepX = 1;
        sideDistX = (mapX + 1.0 - state.px) * deltaDistX;
      }
      if (rayDirY < 0) {
        stepY = -1;
        sideDistY = (state.py - mapY) * deltaDistY;
      } else {
        stepY = 1;
        sideDistY = (mapY + 1.0 - state.py) * deltaDistY;
      }

      var hit = 0;
      var side = 0;
      var steps = 0;
      while (hit === 0 && steps < 34) {
        if (sideDistX < sideDistY) {
          sideDistX += deltaDistX;
          mapX += stepX;
          side = 0;
        } else {
          sideDistY += deltaDistY;
          mapY += stepY;
          side = 1;
        }
        if (mapX < 0 || mapX >= 4 || mapY < 0 || mapY >= mapH) {
          hit = T_WALL;
          break;
        }
        var cell = map[mapY * 4 + mapX];
        if (cell > 0) hit = cell;
        steps++;
      }

      var perpWallDist = (side === 0) ? (sideDistX - deltaDistX) : (sideDistY - deltaDistY);
      if (perpWallDist < 0.08) perpWallDist = 0.08;
      zBuffer[x] = perpWallDist;

      var lineHeight = Math.floor((RH * 0.94) / perpWallDist);
      var drawStart = horizon - (lineHeight >> 1);
      var drawEnd = drawStart + lineHeight;
      var clampedStart = drawStart < 0 ? 0 : drawStart;
      var clampedEnd = drawEnd >= RH ? RH - 1 : drawEnd;

      // Exact texture X coordinate
      var wallX = (side === 0)
        ? (state.py + perpWallDist * rayDirY)
        : (state.px + perpWallDist * rayDirX);
      wallX -= Math.floor(wallX);

      var texX = (wallX * TEX) | 0;
      if ((side === 0 && rayDirX > 0) || (side === 1 && rayDirY < 0)) {
        texX = TEX - texX - 1;
      }

      var tex = textures[hit] || textures[T_WALL];
      var distAtt = 1.0 / (1.0 + perpWallDist * perpWallDist * fogDensity);
      var sideMul = (side === 1) ? 0.84 : 1.0;

      // Flashlight horizontal beam falloff for this column
      var dxC = (x - flashCX) * 0.0155;
      var dx2 = dxC * dxC;

      var stepTex = TEX / Math.max(1, lineHeight);
      var texPos = (clampedStart - drawStart) * stepTex;

      for (var wy = clampedStart; wy <= clampedEnd; wy++) {
        var texY = (texPos | 0) & (TEX - 1);
        texPos += stepTex;

        var ti = ((texY * TEX + texX) << 2);
        var tr = tex[ti];
        var tg = tex[ti + 1];
        var tb = tex[ti + 2];
        var emissive = tex[ti + 3];

        var dyC = (wy - flashCY) * 0.014;
        var coneW = Math.max(0, 1.0 - (dx2 + dyC * dyC) * 1.1);
        var ambient = (isDawn ? 0.62 : (isRedSky ? 0.16 : 0.085)) + bolt * 0.28;
        var shade = (ambient + coneW * coneW * torch * 1.25) * distAtt * sideMul;

        if (emissive > 0) {
          var emFactor = (emissive / 255) * (0.45 + 0.55 * distAtt);
          if (emFactor > shade) shade = emFactor;
        }

        var r = clamp255(tr * shade + fogR * (1 - distAtt));
        var g = clamp255(tg * shade + fogG * (1 - distAtt));
        var b = clamp255(tb * shade + fogB * (1 - distAtt));

        buf32[wy * RW + x] = isLittleEndian
          ? (0xFF000000 | (b << 16) | (g << 8) | r)
          : ((r << 24) | (g << 16) | (b << 8) | 0xFF);
      }
    }

    // 4. Z-Buffered 2D Sprites (lamps, laundry, pocong, shadow, props)
    renderSprites(dirX, dirY, planeX, planeY, horizon, flashCX, flashCY, torch, fogR, fogG, fogB, fogDensity, isDawn);

    // 5. Falling alley rain + glistening wet-lens raindrop streaks (ultra-fast)
    if (!isDawn) {
      var rainCol = isLittleEndian ? 0xFF5D524C : 0x4C525DFF;
      var dropBright = isLittleEndian ? 0xFFA8988C : 0x8C98A8FF;
      var dropTail = isLittleEndian ? 0xFF4C4440 : 0x40444CFF;
      var tick = (state.elapsed * 60) | 0;
      for (var rIdx = 0; rIdx < 16; rIdx++) {
        var rx = ((rIdx * 37 + tick * 3) % (RW - 2)) + 1;
        var ry = ((rIdx * 53 + tick * 7) % (RH - 8)) + 2;
        buf32[ry * RW + rx] = rainCol;
        buf32[(ry + 2) * RW + (rx - 1)] = rainCol;
      }
      // 5 slow wet-lens raindrop streaks trickling vertically down the smartphone camera lens
      var slowTick = (state.elapsed * 11) | 0;
      for (var dIdx = 0; dIdx < 5; dIdx++) {
        var dxL = (dIdx * 31 + 19) % (RW - 8) + 4;
        var dyL = (dIdx * 47 + slowTick * (1 + (dIdx & 1))) % (RH - 14) + 6;
        buf32[dyL * RW + dxL] = dropBright;
        buf32[(dyL - 2) * RW + dxL] = dropTail;
        buf32[(dyL - 4) * RW + dxL] = dropTail;
      }
    }

    ctx.putImageData(imgData, 0, 0);

    // 6. Chiaroscuro peripheral edge peek (Gang 2+ haunted), dark adaptation & PS1/Bodycam post-FX pass
    if (peripheral && state.gang >= 2 && state.gang < TARGET_GANG && state.anomaly !== null) {
      peripheral.draw(ctx, RW, RH, state.elapsed);
    }
    if (darkAdapt) {
      darkAdapt.draw(ctx, RW, RH);
    }
    if (window.HorrorFX && window.HorrorFX.drawPostFX) {
      window.HorrorFX.drawPostFX(ctx, RW, RH, state.elapsed, computeTension(), 'bodycam');
    }
  }

  function renderSprites(dirX, dirY, planeX, planeY, horizon, flashCX, flashCY, torch, fogR, fogG, fogB, fogDensity, isDawn) {
    var list = state.sprites;
    if (!list.length) return;

    // Sort indices far-to-near
    var order = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].visible === false) continue;
      var dx = list[i].x - state.px;
      var dy = list[i].y - state.py;
      order.push({ sp: list[i], dist2: dx * dx + dy * dy });
    }
    order.sort(function (a, b) { return b.dist2 - a.dist2; });

    var invDet = 1.0 / (planeX * dirY - dirX * planeY);

    for (var s = 0; s < order.length; s++) {
      var sp = order[s].sp;
      var sprX = sp.x - state.px;
      var sprY = sp.y - state.py;

      var transformX = invDet * (dirY * sprX - dirX * sprY);
      var transformY = invDet * (-planeY * sprX + planeX * sprY);
      if (transformY <= 0.25) continue;

      var spriteScreenX = Math.floor((RW / 2) * (1 + transformX / transformY));
      var vMoveScreen = Math.floor((sp.vMove || 0) / transformY);

      var spriteH = Math.abs(Math.floor((RH * 0.94 * (sp.scale || 1)) / transformY));
      var spriteW = Math.floor(spriteH * 0.85);
      if (spriteH < 2 || spriteW < 2) continue;

      var drawStartY = horizon - (spriteH >> 1) + vMoveScreen;
      var drawEndY = drawStartY + spriteH;
      var drawStartX = spriteScreenX - (spriteW >> 1);
      var drawEndX = drawStartX + spriteW;

      var sx0 = drawStartX < 0 ? 0 : drawStartX;
      var sx1 = drawEndX >= RW ? RW - 1 : drawEndX;
      var sy0 = drawStartY < 0 ? 0 : drawStartY;
      var sy1 = drawEndY >= RH ? RH - 1 : drawEndY;

      var tex = spritesTex[sp.id];
      if (!tex) continue;

      var distAtt = 1.0 / (1.0 + transformY * transformY * fogDensity);
      var lampFlicker = (sp.type === 'lamp') ? (0.85 + Math.sin(state.elapsed * 19 + sp.y) * 0.15) : 1.0;

      for (var stripe = sx0; stripe <= sx1; stripe++) {
        if (transformY >= zBuffer[stripe]) continue;
        var texX = Math.floor(((stripe - drawStartX) * TEX) / spriteW);
        if (texX < 0 || texX >= TEX) continue;

        var dxC = (stripe - flashCX) * 0.0155;
        var dx2 = dxC * dxC;

        for (var y = sy0; y <= sy1; y++) {
          var texY = Math.floor(((y - drawStartY) * TEX) / spriteH);
          if (texY < 0 || texY >= TEX) continue;

          var ti = ((texY * TEX + texX) << 2);
          var alpha = tex[ti + 3];
          if (alpha < 128) continue;

          var tr = tex[ti];
          var tg = tex[ti + 1];
          var tb = tex[ti + 2];

          var r, g, b;
          if (alpha === 254) {
            // Self-lit emissive pixel (lamp bulb / glowing eyes)
            var em = (0.55 + 0.45 * distAtt) * lampFlicker;
            r = clamp255(tr * em);
            g = clamp255(tg * em);
            b = clamp255(tb * em);
          } else {
            var dyC = (y - flashCY) * 0.014;
            var cone = Math.max(0, 1.0 - (dx2 + dyC * dyC) * 1.05);
            var shade = ((isDawn ? 0.58 : 0.1) + cone * cone * torch * 1.25) * distAtt;
            r = clamp255(tr * shade + fogR * (1 - distAtt));
            g = clamp255(tg * shade + fogG * (1 - distAtt));
            b = clamp255(tb * shade + fogB * (1 - distAtt));
          }

          buf32[y * RW + stripe] = isLittleEndian
            ? (0xFF000000 | (b << 16) | (g << 8) | r)
            : ((r << 24) | (g << 16) | (b << 8) | 0xFF);
        }
      }
    }
  }

  // ==================== CONTROLS (1-THUMB TOUCH + DESKTOP) ====================
  function clearPressedButtons() {
    btnForward.classList.remove('pressed');
    btnLeft.classList.remove('pressed');
    btnRight.classList.remove('pressed');
    btnTurn180.classList.remove('pressed');
    btnTorch.classList.remove('pressed');
  }

  function bindHoldButton(btn, key) {
    function down(e) {
      e.preventDefault();
      window.GangAudio.resume();
      input[key] = true;
      btn.classList.add('pressed');
      window.GangAudio.vibrate(10, null, false);
    }
    function up(e) {
      e.preventDefault();
      input[key] = false;
      btn.classList.remove('pressed');
    }
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('pointerleave', up);
  }

  bindHoldButton(btnForward, 'forward');
  bindHoldButton(btnLeft, 'left');
  bindHoldButton(btnRight, 'right');

  window.addEventListener('pointerup', function () {
    input.forward = input.left = input.right = false;
    clearPressedButtons();
  });

  btnTurn180.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    window.GangAudio.resume();
    btnTurn180.classList.add('pressed');
    triggerTurn180();
  });
  btnTurn180.addEventListener('pointerup', function () { btnTurn180.classList.remove('pressed'); });
  btnTurn180.addEventListener('pointercancel', function () { btnTurn180.classList.remove('pressed'); });

  btnTorch.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    window.GangAudio.resume();
    btnTorch.classList.add('pressed');
    tapFlashlight();
  });
  btnTorch.addEventListener('pointerup', function () { btnTorch.classList.remove('pressed'); });
  btnTorch.addEventListener('pointercancel', function () { btnTorch.classList.remove('pressed'); });

  btnMute.addEventListener('click', function () {
    window.GangAudio.init();
    window.GangAudio.toggleMute();
    syncMuteButton();
  });

  // Canvas drag-to-look + double-tap flashlight
  var dragActive = false;
  var dragPointerId = null;
  var lastDragX = 0;
  var dragStartX = 0;
  var dragStartY = 0;
  var lastTapTime = 0;

  viewportWrap.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button')) return;
    if (state.mode !== 'playing') return;
    e.preventDefault();
    window.GangAudio.resume();
    dragActive = true;
    dragPointerId = e.pointerId;
    lastDragX = e.clientX;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    if (viewportWrap.setPointerCapture) {
      try { viewportWrap.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });

  viewportWrap.addEventListener('pointermove', function (e) {
    if (!dragActive || e.pointerId !== dragPointerId || state.mode !== 'playing') return;
    e.preventDefault();
    var dx = e.clientX - lastDragX;
    lastDragX = e.clientX;
    if (dx > 1.5) state.lastDragDir = 1;
    else if (dx < -1.5) state.lastDragDir = -1;
    rotateCamera(-dx * 0.0085);
  });

  function endDrag(e) {
    if (!dragActive || e.pointerId !== dragPointerId) return;
    dragActive = false;
    dragPointerId = null;

    // Detect crisp tap -> double-tap to stabilize flashlight
    var moved = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
    if (moved < 14) {
      var now = Date.now();
      if (now - lastTapTime < 340) {
        tapFlashlight();
        lastTapTime = 0;
      } else {
        lastTapTime = now;
      }
    }
  }
  viewportWrap.addEventListener('pointerup', endDrag);
  viewportWrap.addEventListener('pointercancel', endDrag);

  // Desktop keyboard support
  window.addEventListener('keydown', function (e) {
    if (state.mode !== 'playing') return;
    var k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') { input.forward = true; btnForward.classList.add('pressed'); }
    else if (k === 's' || e.key === 'ArrowDown') { input.backward = true; }
    else if (k === 'a' || e.key === 'ArrowLeft') { input.left = true; btnLeft.classList.add('pressed'); }
    else if (k === 'd' || e.key === 'ArrowRight') { input.right = true; btnRight.classList.add('pressed'); }
    else if (k === 'q' || k === 'r' || e.key === 'Shift') { triggerTurn180(); }
    else if (k === 'f' || e.code === 'Space') { e.preventDefault(); tapFlashlight(); }
    else if (k === 'm') {
      window.GangAudio.toggleMute();
      syncMuteButton();
    }
  });

  window.addEventListener('keyup', function (e) {
    var k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') { input.forward = false; btnForward.classList.remove('pressed'); }
    else if (k === 's' || e.key === 'ArrowDown') { input.backward = false; }
    else if (k === 'a' || e.key === 'ArrowLeft') { input.left = false; btnLeft.classList.remove('pressed'); }
    else if (k === 'd' || e.key === 'ArrowRight') { input.right = false; btnRight.classList.remove('pressed'); }
  });

  // Start, replay & Codex modal buttons
  btnStart.addEventListener('click', startNewRun);
  btnRetry.addEventListener('click', startNewRun);
  btnPlayAgain.addEventListener('click', startNewRun);
  if (btnCodexStart) btnCodexStart.addEventListener('click', openCodex);
  if (btnCodexWin) btnCodexWin.addEventListener('click', openCodex);
  if (btnCodexClose) btnCodexClose.addEventListener('click', closeCodex);
  if (modalCodex) {
    modalCodex.addEventListener('click', function (e) {
      if (e.target === modalCodex) closeCodex();
    });
  }

  // Opt-In Microphone Terror Toggle (NEVER auto-prompts on load!)
  if (btnMicToggle) {
    btnMicToggle.addEventListener('click', function () {
      if (!mic || !mic.isSupported()) {
        btnMicToggle.textContent = '\uD83C\uDF99\uFE0F MIKROFON TIDAK DIDUKUNG';
        btnMicToggle.setAttribute('aria-pressed', 'false');
        btnMicToggle.classList.remove('mic-active');
        btnMicToggle.classList.add('mic-denied');
        return;
      }
      if (mic.isEnabled()) {
        mic.disable();
        btnMicToggle.textContent = '\uD83C\uDF99\uFE0F MODE MIKROFON: MATI (OPSIONAL)';
        btnMicToggle.setAttribute('aria-pressed', 'false');
        btnMicToggle.classList.remove('mic-active', 'mic-denied');
        if (hudMicDot) hudMicDot.classList.add('hidden');
        return;
      }
      btnMicToggle.textContent = '\uD83C\uDF99\uFE0F MEMINTA IZIN MIKROFON...';
      mic.enable().then(function (res) {
        if (res && res.ok) {
          btnMicToggle.textContent = '\uD83C\uDF99\uFE0F MODE MIKROFON: AKTIF (JANGAN BERTERIAK)';
          btnMicToggle.setAttribute('aria-pressed', 'true');
          btnMicToggle.classList.add('mic-active');
          btnMicToggle.classList.remove('mic-denied');
          if (hudMicDot) hudMicDot.classList.remove('hidden');
        } else {
          btnMicToggle.textContent = (res && res.status === 'unsupported')
            ? '\uD83C\uDF99\uFE0F MIKROFON TIDAK DIDUKUNG'
            : '\uD83C\uDF99\uFE0F MIKROFON DITOLAK (MODE NORMAL)';
          btnMicToggle.setAttribute('aria-pressed', 'false');
          btnMicToggle.classList.remove('mic-active');
          btnMicToggle.classList.add('mic-denied');
          if (hudMicDot) hudMicDot.classList.add('hidden');
        }
      });
    });
  }

  // Opt-In Gyroscope Look Toggle (NEVER auto-prompts on load; iOS requestPermission safe)
  if (btnGyroToggle) {
    btnGyroToggle.addEventListener('click', function () {
      if (!gyro || !gyro.isSupported()) {
        btnGyroToggle.textContent = '\uD83E\uDDED GYROSCOPE TIDAK DIDUKUNG';
        btnGyroToggle.setAttribute('aria-pressed', 'false');
        btnGyroToggle.classList.remove('gyro-active');
        btnGyroToggle.classList.add('mic-denied');
        return;
      }
      if (gyro.isEnabled()) {
        gyro.disable();
        btnGyroToggle.textContent = '\uD83E\uDDED GYROSCOPE: MATI (OPSIONAL)';
        btnGyroToggle.setAttribute('aria-pressed', 'false');
        btnGyroToggle.classList.remove('gyro-active', 'mic-denied');
        return;
      }
      btnGyroToggle.textContent = '\uD83E\uDDED MEMINTA IZIN GYROSCOPE...';
      gyro.enable().then(function (res) {
        if (res && res.ok) {
          btnGyroToggle.textContent = '\uD83E\uDDED GYROSCOPE: AKTIF (MIRINGKAN HP)';
          btnGyroToggle.setAttribute('aria-pressed', 'true');
          btnGyroToggle.classList.add('gyro-active');
          btnGyroToggle.classList.remove('mic-denied');
        } else {
          btnGyroToggle.textContent = (res && res.status === 'unsupported')
            ? '\uD83E\uDDED GYROSCOPE TIDAK DIDUKUNG'
            : '\uD83E\uDDED GYROSCOPE DITOLAK (MODE SENTUH)';
          btnGyroToggle.setAttribute('aria-pressed', 'false');
          btnGyroToggle.classList.remove('gyro-active');
          btnGyroToggle.classList.add('mic-denied');
        }
      });
    });
  }

  // ==================== VISIBILITY CHANGE META-HORROR ====================
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (state.mode === 'playing') {
        document.title = 'DIA MASIH DI BELAKANGMU...';
      } else {
        document.title = 'GANG MELATI — 02:00';
      }
    } else {
      document.title = 'GANG BUNTU 02:00 — Gang Melati';
      if (state.mode === 'playing') {
        window.GangAudio.resume();
        window.GangAudio.playWhisper(Math.random() > 0.5 ? 0.9 : -0.9);
        state.torchGlitching = true;
        state.torchPower = 0.28;
        showWhisper('Kamu barusan pergi ke mana? Di gang ini waktunya tetap 02:00.', true, 4.0);
      }
    }
  });

  // ==================== MAIN ANIMATION LOOP ====================
  var lastTime = performance.now();
  function loop(now) {
    var dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
    lastTime = now;

    var codexOpen = modalCodex && !modalCodex.classList.contains('hidden');
    if (!document.hidden && !codexOpen && (state.mode === 'playing' || state.mode === 'resetting')) {
      updateGame(dt);
      renderFrame();
    }

    requestAnimationFrame(loop);
  }

  // ==================== BOOT ====================
  loadSave();
  buildAssets();
  updateStartMetaUI();
  syncMuteButton();
  if (window.HorrorShare && window.HorrorShare.attachAuto) {
    window.HorrorShare.attachAuto({
      title: 'GANG BUNTU 02:00',
      code: 'ARSIP #05',
      ghostKind: 'pocong',
      storageKey: 'gang_buntu_0200_v1'
    });
  }
  setInterval(function () {
    if (state.mode === 'start') {
      startRealClock.textContent = getRealTimeString() + ' WIB';
    }
  }, 15000);

  requestAnimationFrame(loop);
})();
