/* ============================================================================
   GANG BUNTU 02:00 — Artisanal First-Person Indonesian Alleyway Stalker
   240x380 Pixelated Night-Camera Renderer + HorrorArtisanal NightPass & Portraits
   Pure Vanilla JS • Zero External Assets • 60 FPS Portrait Mobile-First
   ============================================================================ */
(function () {
  'use strict';

  var HA = window.HorrorArtisanal;
  var W = 240;
  var H = 380;
  var TOTAL_DIST = 160; // meters (8 blocks x 20m = Gang 0..8)
  var BLOCK_LEN = 20;
  var TARGET_GANG = 8;
  var MAX_NYALI = 3;
  var SAVE_KEY = 'gang_buntu_0200_v1';

  // ==================== 15 ICONIC ALLEY ANOMALIES (CODEX) ====================
  var ANOMALIES = [
    { id: 'footsteps', name: 'Langkah Tertinggal', codexNote: 'Setiap kali berhenti melangkah, masih terdengar satu tapak kaki basah menyusul 0.6 detik di belakang.' },
    { id: 'pocong', name: 'Sosok Kafan Bawah Lampu', codexNote: 'Sosok terbungkus kain kafan kotor berdiri kaku tepat di bawah lampu sodium yang berkedip.' },
    { id: 'wallhead', name: 'Kepala Atas Tembok', codexNote: 'Wajah pucat berambut panjang basah mengintip diam dari balik batas tembok beton kiri.' },
    { id: 'eyes', name: 'Celah Pintu Warung', codexNote: 'Papan penutup warung kayu sedikit renggang dengan sepasang mata dingin mengawasi dari dalam.' },
    { id: 'laundry', name: 'Jemuran Berbekas Tangan', codexNote: 'Kain putih di tali jemuran bergoyang kencang tanpa angin dengan noda telapak tangan merah gelap.' },
    { id: 'poster', name: 'Selebaran Darah', codexNote: 'Kertas kontrakan di tembok kanan berubah menjadi tulisan merah basah: jangan menoleh.' },
    { id: 'blood', name: 'Tetesan Kanopi Seng', codexNote: 'Air hujan yang menetes dari kanopi seng berkarat berubah pekat merah gelap di sepanjang tembok.' },
    { id: 'redsky', name: 'Langit Memerah', codexNote: 'Celah langit sempit di atas Gang Melati memerah seperti bara saat hujan masih turun.' },
    { id: 'gamelan', name: 'Pelog dari Rumah Kosong', codexNote: 'Dentingan gamelan pelog sumbang merembes pelan dari balik pintu kayu yang tergembok rapat.' },
    { id: 'bakso', name: 'Gerobak Kosong 02:00', codexNote: 'Gerobak bakso tanpa penjual berdiri di pinggir gang disertai bunyi sendok beradu mangkok.' },
    { id: 'greenlamp', name: 'Lampu Hijau Keramat', codexNote: 'Bohlam lampu gang berubah hijau pekat dan memantul dingin di permukaan genangan aspal.' },
    { id: 'chalk', name: 'Coretan Kapur Pulang', codexNote: 'Tulisan kapur putih "pulang" dicoret berulang dan terburu-buru di dinding beton lembap.' },
    { id: 'deadend', name: 'Tembok Buntu Mendadak', codexNote: 'Ujung gang tertutup tembok bata mentah sebelum lenyap lagi saat lampu senter dimatikan.' },
    { id: 'longstrobe', name: 'Senter Korslet di Lorong', codexNote: 'Lampu senter HP meredup dan berkedip liar sementara ujung gang terasa menjauh kembali.' },
    { id: 'reverse_whisper', name: 'Bisikan Terbalik', codexNote: 'Tarikan napas dan bisikan terputar mundur mendekat tepat di belakang daun telinga lalu putus.' }
  ];

  // ==================== DOM REFERENCES ====================
  var shellEl = document.getElementById('phone-shell');
  var stageWrap = document.getElementById('stage-wrap');
  var canvas = document.getElementById('alley-canvas');
  var mainCtx = canvas.getContext('2d', { alpha: false });
  var outImg = mainCtx.createImageData(W, H);

  // Offscreen scene canvas rendered cleanly before HorrorArtisanal.renderNightPass
  var sceneCanvas = document.createElement('canvas');
  sceneCanvas.width = W;
  sceneCanvas.height = H;
  var sctx = sceneCanvas.getContext('2d', { alpha: false, willReadFrequently: true });
  window.HorrorArtisanal?.fitCamera?.(sctx,mainCtx,outImg);

  var screenStart = document.getElementById('screen-start');
  var screenGameover = document.getElementById('screen-gameover');
  var screenVictory = document.getElementById('screen-victory');
  var hudTop = document.getElementById('hud-top');
  var controlDeck = document.getElementById('control-deck');

  var edgeLeft = document.getElementById('edge-left');
  var edgeRight = document.getElementById('edge-right');
  var edgeRear = document.getElementById('edge-rear');
  var edgeTop = document.getElementById('edge-top');

  var startRealClock = document.getElementById('start-real-clock');
  var returningMemoryEl = document.getElementById('returning-memory');
  var startBestEl = document.getElementById('start-best');

  var hudClock = document.getElementById('hud-clock');
  var hudMicDot = document.getElementById('hud-mic-dot');
  var hudGang = document.getElementById('hud-gang');
  var hudDist = document.getElementById('hud-dist');
  var hudBpm = document.getElementById('hud-bpm');
  var hudNyali = document.getElementById('hud-nyali');
  var hudBreathBar = document.getElementById('hud-breath-bar');
  var viewBadge = document.getElementById('view-badge');
  var alleyCaption = document.getElementById('alley-caption');
  var gangFlash = document.getElementById('gang-flash');
  var gangFlashTitle = document.getElementById('gang-flash-title');
  var gangFlashSub = document.getElementById('gang-flash-sub');

  var btnStart = document.getElementById('btn-start');
  var btnRetry = document.getElementById('btn-retry');
  var btnPlayAgain = document.getElementById('btn-play-again');
  var btnMute = document.getElementById('btn-mute');
  var icoSoundOn = document.getElementById('ico-sound-on');
  var icoSoundOff = document.getElementById('ico-sound-off');
  var btnCodexStart = document.getElementById('btn-codex-start');
  var btnCodexHud = document.getElementById('btn-codex-hud');
  var btnCodexWin = document.getElementById('btn-codex-win');
  var btnCodexClose = document.getElementById('btn-codex-close');
  var modalCodex = document.getElementById('modal-codex');
  var codexListEl = document.getElementById('codex-list');
  var codexCountEl = document.getElementById('codex-count');
  var codexBarFillEl = document.getElementById('codex-bar-fill');
  var codexBtnCountStart = document.getElementById('codex-btn-count-start');
  var codexBtnCountWin = document.getElementById('codex-btn-count-win');

  var btnMicToggle = document.getElementById('btn-mic-toggle');
  var micChipLbl = document.getElementById('mic-chip-lbl');
  var btnGyroToggle = document.getElementById('btn-gyro-toggle');
  var gyroChipLbl = document.getElementById('gyro-chip-lbl');
  var btnGyroRecenter = document.getElementById('btn-gyro-recenter');

  var btnWalk = document.getElementById('btn-walk');
  var walkSub = document.getElementById('walk-sub');
  var btnLookback = document.getElementById('btn-lookback');
  var btnHold = document.getElementById('btn-hold');
  var holdSub = document.getElementById('hold-sub');
  var btnTorch = document.getElementById('btn-torch');
  var torchSub = document.getElementById('torch-sub');

  // ==================== SHARED HORROR ENGINES ====================
  var mic = (window.HorrorMic && window.HorrorMic.create) ? window.HorrorMic.create() : null;
  var gyro = (window.HorrorGyro && window.HorrorGyro.create) ? window.HorrorGyro.create() : null;

  // ==================== PROCEDURAL ASSETS (BAKED ONCE AT BOOT) ====================
  var assets = {
    wallLeft: null,
    wallRight: null,
    shutter: null,
    brick: null,
    portraits: {},
    dustMotes: null
  };

  function bakeWallSurface(seed) {
    var c = HA.bakeSurface(128, 128, 'bunker_concrete', seed);
    var g = c.getContext('2d');
    var img = g.getImageData(0, 0, 128, 128);
    var d = img.data;
    for (var y = 0; y < 128; y++) {
      for (var x = 0; x < 128; x++) {
        var idx = (y * 128 + x) * 4;
        // Creeping dark green-black kampung moss near bottom
        var mossLine = 84 + Math.sin(x * 0.12 + seed) * 10 + (HA.vnoise(x * 0.08, seed) - 0.5) * 16;
        if (y > mossLine) {
          var m = Math.min(1, (y - mossLine) / 28);
          d[idx] = Math.max(8, d[idx] * (1 - m * 0.58));
          d[idx + 1] = Math.max(12, d[idx + 1] * (1 - m * 0.34));
          d[idx + 2] = Math.max(8, d[idx + 2] * (1 - m * 0.56));
        }
        // Rain seepage vertical dark streaks
        var streak = HA.vnoise(x * 0.25 + seed, 1.3);
        if (streak > 0.68 && y < 110 * streak) {
          d[idx] *= 0.78;
          d[idx + 1] *= 0.79;
          d[idx + 2] *= 0.80;
        }
        // Subtle horizontal plaster joints
        if (y === 42 || y === 84) {
          d[idx] *= 0.65;
          d[idx + 1] *= 0.65;
          d[idx + 2] *= 0.65;
        }
      }
    }
    g.putImageData(img, 0, 0);
    // Broken limewash, soft red brick cores and lime trails. This layer is
    // never regenerated during a walk and never borrows the encounter RNG.
    g.save();
    g.beginPath();
    for(let i=0;i<=128;i++){
      const x=i,y=99+Math.sin(seed+i*.087)*4+Math.sin(i*11)*.8+Math.cos(i*4)*.4;
      if(i)g.lineTo(x,y);else g.moveTo(x,y);
    }
    g.strokeStyle='#b4b59466';g.lineWidth=2;g.stroke();
    g.lineTo(128,128);g.lineTo(0,128);g.clip();
    g.fillStyle='#2c3027';g.fillRect(0,56,128,72);
    for(let y=60;y<128;y+=7)for(let x=-8+(y%2)*8;x<128;x+=16){
      g.fillStyle=['#574336','#403f32','#44372e','#544938'][(x/8+y+seed)%4];
      g.fillRect(x,y,15,6);g.fillStyle='#74675488';g.fillRect(x,y,15,1);
    }
    g.restore();
    for(let i=0;i<12;i++){
      let x=(seed+i*47)%128,y=(i*37+seed)%100;
      g.strokeStyle='#15181166';g.lineWidth=.55;g.beginPath();g.moveTo(x,y);
      for(let j=0;j<9;j++)g.lineTo(x+=Math.sin(i+j*3.8)*3+Math.cos(i),y+=1+j%3);
      g.stroke();
    }
    return c;
  }

  function bakePottedTaro(){
    const c=document.createElement('canvas');c.width=74;c.height=100;
    const g=c.getContext('2d');
    g.fillStyle='#060807a8';g.beginPath();g.ellipse(37,94,32,6,0,0,6.29);g.fill();
    const glaze=g.createLinearGradient(15,0,56,0);
    glaze.addColorStop(0,'#2a1b19');glaze.addColorStop(.28,'#874a32');glaze.addColorStop(.59,'#5e3726');glaze.addColorStop(1,'#291c17');
    g.fillStyle=glaze;g.beginPath();g.moveTo(16,65);g.lineTo(23,92);g.quadraticCurveTo(35,101,49,92);g.lineTo(56,65);g.fill();
    g.lineWidth=2;g.strokeStyle='#b88555';g.fillStyle='#171912';g.beginPath();g.ellipse(36,65,21,5,0,0,6.29);g.fill();g.stroke();
    for(let y=69;y<=88;y+=5){g.strokeStyle=y===69?'#42251a':'#1d160f7d';g.beginPath();g.moveTo(17+(y-69)*.23,y);g.quadraticCurveTo(35,y+7,55-(y-69)*.23,y);g.stroke()}
    for(let i=0;i<8;i++){
      const x=11+(i*39)%53,y=14+i*6;
      g.strokeStyle='#556947';g.lineWidth=1.4;g.beginPath();g.moveTo(33+i,65);g.quadraticCurveTo(34,42,x,y);g.stroke();
      g.save();g.translate(x,y);g.rotate(x<34?.83:-.72);
      g.fillStyle=i%2?'#293e2a':'#3d5233';
      g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-15,-12,-14,3,0,22);g.bezierCurveTo(12,3,14,-14,0,0);g.fill();
      g.fillStyle='#142b21';g.beginPath();g.moveTo(0,0);g.lineTo(0,22);g.bezierCurveTo(12,3,14,-14,0,0);g.fill();
      g.strokeStyle='#859368';g.lineWidth=.8;g.beginPath();g.moveTo(0,-1);g.lineTo(0,21);
      for(let n=1;n<10;n+=4){g.moveTo(-6,n+2);g.lineTo(0,n);g.lineTo(6,n+2)}g.stroke();
      g.fillStyle='#c7d4be';g.fillRect(-5,2,1,2);g.restore();
    }
    return c;
  }

  function bakeShutterSurface() {
    var c = HA.bakeSurface(64, 96, 'wood', 47);
    var g = c.getContext('2d');
    // Vertical wooden warung planks + crossbars
    g.fillStyle = 'rgba(12, 8, 6, 0.52)';
    for (var x = 8; x < 64; x += 8) g.fillRect(x, 0, 1, 96);
    g.fillStyle = 'rgba(28, 18, 12, 0.8)';
    g.fillRect(0, 18, 64, 6);
    g.fillRect(0, 68, 64, 6);
    // Padlock hardware
    g.fillStyle = '#4c3e32';
    g.fillRect(28, 44, 8, 10);
    g.fillStyle = '#14100e';
    g.fillRect(30, 48, 4, 4);
    return c;
  }

  function bakeBrickSurface() {
    var c = document.createElement('canvas');
    c.width = 96; c.height = 96;
    var g = c.getContext('2d');
    g.fillStyle = '#2d2622';
    g.fillRect(0, 0, 96, 96);
    for (var row = 0; row < 12; row++) {
      var off = (row % 2) * 8;
      for (var col = -1; col < 7; col++) {
        var n = HA.hash2(col + 10, row + 10);
        var r = Math.round(78 + n * 34);
        var gr = Math.round(34 + n * 16);
        var b = Math.round(26 + n * 12);
        g.fillStyle = 'rgb(' + r + ',' + gr + ',' + b + ')';
        g.fillRect(col * 16 + off + 1, row * 8 + 1, 14, 6);
      }
    }
    g.fillStyle = 'rgba(162, 22, 24, 0.78)';
    g.font = 'bold 13px monospace';
    g.textAlign = 'center';
    g.fillText('BUNTU', 48, 52);
    return c;
  }

  function bakeRental(warning){
    const c=document.createElement('canvas');c.width=60;c.height=96;
    const g=c.getContext('2d');
    g.fillStyle='#130e0b80';g.fillRect(1,1,59,94);
    g.fillStyle=warning?'#9f2822':'#b7ac92';g.fillRect(0,0,58,82);
    g.fillStyle='#39281e';g.fillRect(4,8,50,21);
    g.fillStyle='#e4d6b8';g.font='bold 16px serif';g.textAlign='center';
    g.fillText(warning?'JANGAN':'KAMAR',29,24,46);
    g.fillStyle=warning?'#360603':'#312820';
    g.font='bold 15px serif';g.fillText(warning?'MENOLEH':'KOS',29,47,52);
    g.fillRect(5,55,47,1);g.fillRect(12,59,30,2);
    for(let i=0;i<7;i++){
      g.fillStyle=warning?'#690a09':'#ae9d7e';g.fillRect(i*8,67,7,i===2||i===5?12:25+i%2*3);
      g.fillStyle='#3f3026';g.fillRect(i*8+3,72,1,i===2||i===5?6:17);
    }
    g.fillStyle='#b1a27c';g.fillRect(17,0,24,5);
    g.fillStyle='#c8bdaa44';g.fillRect(28,4,2,65);
    return c;
  }
  function initAssets() {
    assets.wallLeft = bakeWallSurface(17);
    assets.wallRight = bakeWallSurface(53);
    assets.taro=bakePottedTaro();
    assets.rental=[bakeRental(false),bakeRental(true)];
    assets.shutter = bakeShutterSurface();
    assets.brick = bakeBrickSurface();
    assets.dustMotes = HA.createDustMotes(26, W, H);

    // Pre-bake 2-frame uncanny portraits for 6 FPS stutter
    var kinds = ['shadow', 'old_woman', 'pocong', 'kuntilanak'];
    for (var i = 0; i < kinds.length; i++) {
      var k = kinds[i];
      assets.portraits[k] = [
        HA.bakePortrait(k, 0, { w: 96, h: 124 }),
        HA.bakePortrait(k, 1, { w: 96, h: 124 })
      ];
    }
    // Pre-bake closeup frames so jumpscare has zero stutter
    HA.bakePortrait('old_woman', 0, { w: 160, h: 200 });
    HA.bakePortrait('old_woman', 1, { w: 160, h: 200 });
    HA.bakePortrait('old_woman', 2, { w: 160, h: 200 });
    HA.bakePortrait('pocong', 2, { w: 160, h: 200 });
    HA.bakePortrait('kuntilanak', 2, { w: 160, h: 200 });
  }

  // ==================== PERSISTENCE (HUB-COMPATIBLE!) ====================
  var saveData = {
    visits: 0,
    bestGang: 0,
    escapes: 0,
    resets: 0,
    totalResets: 0,
    anomaliesSeen: [],
    discovered: [],
    endings: []
  };

  function loadSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          saveData.visits = p.visits || 0;
          saveData.bestGang = p.bestGang || 0;
          saveData.escapes = p.escapes || 0;
          saveData.resets = p.resets || p.totalResets || 0;
          saveData.totalResets = saveData.resets;
          var seen = Array.isArray(p.anomaliesSeen) ? p.anomaliesSeen : [];
          var disc = Array.isArray(p.discovered) ? p.discovered : [];
          var merged = seen.slice();
          for (var i = 0; i < disc.length; i++) {
            if (merged.indexOf(disc[i]) === -1) merged.push(disc[i]);
          }
          saveData.anomaliesSeen = merged;
          saveData.discovered = merged.slice();
          saveData.endings = Array.isArray(p.endings) ? p.endings : [];
        }
      }
    } catch (e) {}
    saveData.visits++;
    persistSave();
  }

  function persistSave() {
    saveData.totalResets = saveData.resets;
    saveData.deaths = saveData.resets;
    saveData.discovered = saveData.anomaliesSeen.slice();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData)); } catch (e) {}
  }

  function recordAnomaly(id) {
    if (!id) return;
    if (state.runAnomalies.indexOf(id) === -1) state.runAnomalies.push(id);
    if (saveData.anomaliesSeen.indexOf(id) === -1) {
      saveData.anomaliesSeen.push(id);
      if (new Set(saveData.anomaliesSeen).size === 2) window.WarungIndieSDK?.achieve?.('gang-anomaly-hunter');
      persistSave();
      updateCodexBadges();
    }
  }

  function updateCodexBadges() {
    var n = saveData.anomaliesSeen.length;
    if (codexBtnCountStart) codexBtnCountStart.textContent = String(n);
    if (codexBtnCountWin) codexBtnCountWin.textContent = String(n);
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
      html += '<div class="codex-item-top"><span class="codex-name">' + (found ? a.name : '---') + '</span>';
      html += '<span class="codex-num">ARSIP #' + num + '</span></div>';
      html += '<p class="codex-note">' + (found ? a.codexNote : 'Belum ditemui di Gang Melati.') + '</p></div>';
    }
    codexListEl.innerHTML = html;
  }

  function openCodex() {
    renderCodex();
    modalCodex.hidden = false;
  }

  function closeCodex() {
    modalCodex.hidden = true;
  }

  function getRealTimeStr() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function formatDuration(sec) {
    var s = Math.max(0, Math.floor(sec));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function updateStartMetaUI() {
    var rt = getRealTimeStr();
    startRealClock.textContent = rt + ' WIB';
    updateCodexBadges();
    if (startBestEl) {
      startBestEl.textContent = saveData.escapes > 0
        ? ('Lolos: ' + saveData.escapes + 'x')
        : ('Terjauh: Gang ' + saveData.bestGang + '/8');
    }

    var msg = '';
    if (saveData.escapes > 0) {
      msg = 'kamu sudah ' + saveData.escapes + ' kali sampai ke jalan raya. tapi pukul ' + rt + ' ini kakimu masuk lagi.';
    } else if (saveData.resets > 0) {
      msg = 'sudah ' + saveData.resets + ' kali kamu tertinggal di gang ini. terjauhmu baru gang ' + saveData.bestGang + '.';
    } else if (new Date().getHours() < 5) {
      msg = 'sudah pukul ' + rt + '. hujan di luar gang belum juga reda.';
    }
    if (msg) {
      returningMemoryEl.textContent = msg;
      returningMemoryEl.hidden = false;
    } else {
      returningMemoryEl.hidden = true;
    }
  }

  // ==================== GAME STATE ====================
  var runTimers = [];
  function addRunTimeout(fn, ms) {
    var id = setTimeout(function () {
      var idx = runTimers.indexOf(id);
      if (idx !== -1) runTimers.splice(idx, 1);
      fn();
    }, ms);
    runTimers.push(id);
    return id;
  }
  function clearRunTimers() {
    for (var i = 0; i < runTimers.length; i++) {
      clearTimeout(runTimers[i]);
    }
    runTimers.length = 0;
  }

  var state = {
    mode: 'start', // 'start' | 'playing' | 'dread' | 'scare' | 'gameover' | 'victory'
    paused: false,
    elapsed: 0,
    runStart: 0,
    dist: 0,           // 0 .. 160m
    gang: 0,           // 0 .. 8
    bestGangRun: 0,
    nyali: MAX_NYALI,
    mistakes: 0,
    breath: 100,       // 0 .. 100
    gaspLock: 0,
    bpm: 72,
    runAnomalies: [],

    // View & flashlight
    torchOn: true,
    torchFlicker: 1.0,
    torchGlitchTimer: 0,
    darkBlind: 0,
    panX: 0,           // -1 .. +1 horizontal flashlight aim
    lookBack: false,
    lookBackBlend: 0,  // 0 = forward, 1 = backward
    lookBackHoldTime: 0,
    lookBackStallCd: 0,
    everCaughtStare: false,

    // Walking & trailing footsteps
    walking: false,
    holdingBreath: false,
    walkPhase: 0,
    stepDistAcc: 0,
    stepSide: 1,
    wasWalking: false,
    trailingSteps: [], // [{ t: sec, dist: m, drag: bool }]
    trailCaptionShown: false,

    // Stalker AI ("Penguntit di Belakang")
    stalkerDist: 14.0,     // meters behind player (1.5m = fatal!)
    stalkerPhase: 'tail',  // 'tail' | 'hunt_warn' | 'hunt_pass' | 'retreat'
    stalkerTimer: 0,
    huntCooldown: 14.0,
    huntSafeTime: 0,
    huntStepTimer: 0,
    stalkerVisibleSide: 0,

    // Front alley anomaly & fake-out events
    blockEvents: [],       // generated per Gang 1..7
    activeFront: null,     // { kind, zDist, side, resolved, calmTime, warned }
    activeBlockAnom: null, // visual alley anomaly active in current Gang block
    fakeCat: null,         // { zDist, x, vx }
    coatSpots: [],         // world Z positions of neighbor's hanging raincoat fake-outs

    // Atmosphere timers
    lightning: 0,
    lightningTimer: 11.0,
    thunderDelay: 0,
    tokekTimer: 9.0,
    dogTimer: 19.0,
    dripTimer: 4.5,
    heartbeatTimer: 0,
    anomAudioTimer: 0,
    captionTimer: 0,
    gangFlashTimer: 0,
    hitInvuln: 0,

    // Scare choreography (0.35s dread-beat + 0.75s 3-frame lunge)
    dreadTimer: 0,
    scareTimer: 0,
    scareArchetype: 'old_woman',
    scareReason: '',
    scareTip: '',
    scareFromBehind: true,

    // Mic & Gyro
    micAlertCd: 0,
    micHotTimer: 0
  };

  var input = {
    walk: false,
    lookBack: false,
    holdBreath: false,
    panLeft: false,
    panRight: false
  };

  // ==================== CAPTION & HUD HELPERS ====================
  function showCaption(text, dread, dur) {
    alleyCaption.textContent = text;
    alleyCaption.classList.toggle('dread', !!dread);
    alleyCaption.hidden = false;
    state.captionTimer = dur || 3.4;
  }

  function showGangMarker(gangNum) {
    var rem = Math.max(0, Math.round(TOTAL_DIST - state.dist));
    gangFlashTitle.textContent = gangNum >= TARGET_GANG ? 'GERBANG JALAN RAYA' : ('GANG ' + gangNum);
    gangFlashSub.textContent = gangNum >= TARGET_GANG ? 'lampu jalan sudah dekat' : ('sisa ' + rem + ' meter lagi');
    gangFlash.hidden = false;
    state.gangFlashTimer = 2.2;
  }

  function syncMuteUI() {
    var m = window.GangAudio && window.GangAudio.isMuted();
    icoSoundOn.hidden = m;
    icoSoundOff.hidden = !m;
  }

  function syncNyaliUI() {
    var pips = hudNyali.querySelectorAll('.pip');
    for (var i = 0; i < pips.length; i++) {
      pips[i].classList.remove('on', 'low');
      if (i < state.nyali) {
        pips[i].classList.add(state.nyali === 1 ? 'low' : 'on');
      }
    }
  }

  function syncTorchUI() {
    btnTorch.classList.toggle('active', state.torchOn);
    btnTorch.setAttribute('aria-pressed', state.torchOn ? 'true' : 'false');
    torchSub.textContent = state.torchOn ? 'nyala' : 'mati';
  }

  // ==================== RUN GENERATOR (BLOCKS 1..7 + FAKE-OUTS) ====================
  function buildAlleySchedule() {
    // Visual/audio atmospheric anomalies distributed across Gang 1..7 (all 15 anomalies obtainable!)
    var atmosPool = ['poster', 'eyes', 'blood', 'laundry', 'redsky', 'gamelan', 'bakso', 'greenlamp', 'chalk', 'longstrobe', 'reverse_whisper'];
    for (var i = atmosPool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = atmosPool[i]; atmosPool[i] = atmosPool[j]; atmosPool[j] = tmp;
    }

    // Front hazard encounters placed on specific Gang blocks (always fair & distinct!)
    var early = Math.random() < 0.5 ? 2 : 3;
    var hazardBlocks = [
      { gang: early, kind: 'wallhead', archetype: 'kuntilanak', side: -1 },
      { gang: early + 2, kind: 'pocong', archetype: 'pocong', side: 0 },
      { gang: 6, kind: 'deadend', archetype: 'old_woman', side: 0 },
      { gang: 7, kind: 'pocong', archetype: 'pocong', side: 0 }
    ];

    state.blockEvents = [];
    for (var g = 0; g <= TARGET_GANG; g++) {
      var haz = null;
      for (var h = 0; h < hazardBlocks.length; h++) {
        if (hazardBlocks[h].gang === g) { haz = hazardBlocks[h]; break; }
      }
      state.blockEvents.push({
        gang: g,
        atmos: (g >= 1 && g <= 7) ? atmosPool[(g - 1) % atmosPool.length] : null,
        hazard: haz ? { kind: haz.kind, archetype: haz.archetype, side: haz.side, spawned: false } : null,
        catTriggered: false,
        atmosLogged: false
      });
    }

    // Harmless hanging raincoat fake-outs so shadowy silhouettes keep you guessing
    state.coatSpots = [26, 68, 114];
  }

  function clearEdgeCues() {
    edgeLeft.classList.remove('active');
    edgeRight.classList.remove('active');
    edgeRear.classList.remove('active');
    edgeTop.classList.remove('active');
  }

  function releaseAllInputs() {
    input.walk = false;
    input.lookBack = false;
    input.holdBreath = false;
    input.panLeft = false;
    input.panRight = false;
    dragId = null;
    lastTap = 0;
    clearButtonStates();
  }

  function setPaused(isPaused) {
    state.paused = !!isPaused;
    if (state.paused) {
      releaseAllInputs();
    }
    if (window.GangAudio && window.GangAudio.setPaused) {
      window.GangAudio.setPaused(state.paused);
    }
  }

  function startNewRun() {
    clearRunTimers();
    window.GangAudio.init();
    window.GangAudio.resume();
    if (window.GangAudio.resetRun) {
      window.GangAudio.resetRun();
    } else {
      window.GangAudio.setDawnAmbience(false);
      window.GangAudio.setCricketsSilent(false);
      window.GangAudio.setTension(0.14);
      window.GangAudio.setRoadProximity(0);
    }

    window.Malam?.begin();
    state.mode = 'playing';
    state.danger=window.Malam?.nightmare?2:window.Malam?.hard?1:0;
    state.plus=!!window.Malam?.plus;
    state.parade={active:false,done:false,caught:false,alert:0,walked:0,clock:0};
    state.chapter=window.Saksi.chapter();
    state.passage={active:false,done:false,age:0,wrong:0,walk:0,step:0,seen:false,rare:Math.random()<.12||state.chapter.haunted};
    window.Malam?.voice?.();
    state.neighbors={index:0,visit:null,helped:0,wrong:0,last:null,recognized:'',tricked:'',skipped:[],
      ripple:0,phase:0,falseDoor:1+Math.floor(Math.random()*2)};
    crossings=state.plus?returnCrossings():firstCrossings;
    resident.hidden=true;
    state.route = {index:0, misses:0, open:false, left:[Math.random()<.5,Math.random()<.5,Math.random()<.5]};
    fork.hidden=true;
    state.paused = false;
    state.runStart = state.elapsed;
    state.dist = 0;
    state.gang = 0;
    state.bestGangRun = 0;
    state.nyali = MAX_NYALI-(state.danger===2?1:0);
    state.mistakes = 0;
    state.breath = 100;
    state.gaspLock = 0;
    state.bpm = 72;
    state.runAnomalies = [];

    state.torchOn = true;
    state.torchFlicker = 1.0;
    state.torchGlitchTimer = 0;
    state.darkBlind = 0.25;
    state.panX = 0;
    state.lookBack = false;
    state.lookBackBlend = 0;
    state.lookBackHoldTime = 0;
    state.lookBackStallCd = 0;
    state.everCaughtStare = false;

    state.walking = false;
    state.holdingBreath = false;
    state.walkPhase = 0;
    state.paceWeight=0;
    state.stepDistAcc = 0;
    state.wasWalking = false;
    state.trailingSteps = [];
    state.trailCaptionShown = false;

    state.stalkerDist = 14.5;
    state.tailMemory=0;
    state.beamPause=0;
    state.wetTracks=[];
    state.shieldPose=state.beamRecoil=0;
    state.stalkerPhase = 'tail';
    state.stalkerTimer = 0;
    state.huntCooldown = 16.0;
    state.wallShifted = false;
    state.huntSafeTime = 0;
    state.huntStepTimer = 0;
    state.stalkerVisibleSide = 0;

    state.activeFront = null;
    state.activeBlockAnom = null;
    state.fakeCat = null;
    state.hitInvuln = 0;
    state.lightning = 0;
    state.lightningTimer = 10.0;
    state.thunderDelay = 0;
    state.tokekTimer = 7.5;
    state.dogTimer = 17.0;
    state.dripTimer = 3.2;
    state.heartbeatTimer = 0;
    state.anomAudioTimer = 0;
    state.captionTimer = 0;
    state.gangFlashTimer = 0;
    state.dreadTimer = 0;
    state.scareTimer = 0;
    state.scareReason = '';
    state.scareTip = '';
    state.micAlertCd = 0;
    state.micHotTimer = 0;

    releaseAllInputs();
    clearEdgeCues();
    buildAlleySchedule();

    screenStart.hidden = true;
    screenGameover.hidden = true;
    screenVictory.hidden = true;
    modalCodex.hidden = true;
    hudTop.hidden = false;
    controlDeck.hidden = false;
    viewBadge.hidden = true;
    alleyCaption.hidden = true;
    gangFlash.hidden = true;
    if (btnGyroRecenter) btnGyroRecenter.hidden = !(gyro && gyro.isEnabled());
    if (hudClock) hudClock.textContent = '02:00';
    if (walkSub) walkSub.textContent = 'tahan maju';
    if (holdSub) holdSub.textContent = 'diam';

    syncNyaliUI();
    syncTorchUI();
    syncMuteUI();
    updateHudDisplay();
    showCaption('Jangan percaya semua coretan. Toleh sebentar saja. Begitu sunyi, berhenti dan hadap depan.', false, 5.6);
  }

  function clearButtonStates() {
    btnWalk.classList.remove('held');
    btnLookback.classList.remove('held');
    btnHold.classList.remove('held', 'urgent');
    btnTorch.classList.remove('urgent');
  }

  // ==================== ACTIONS (TORCH, HIT, SCARE, VICTORY) ====================
  var fork=document.getElementById('route-fork');
  var forkLeft=document.getElementById('route-left');
  var forkRight=document.getElementById('route-right');
  var firstCrossings=[
    {at:33,lit:true,clue:'Pesan Pak RT • Rumah di sisi kita selalu bernomor genap. Terakhir tadi 16. Ikuti nomor berikutnya.',safe:'NO. 18',trap:'NO. 17'},
    {at:73,lit:false,clue:'Bekas kapur Laras menyala di gelap. Ikuti tanda dua garis yang ia gurat di plang.',safe:'| |',trap:'| | |'},
    {at:113,lit:true,clue:'Alamat pos ronda di kartu Pak RT tertulis RT 04, RW 02. Jangan sampai terbalik.',safe:'04 / 02',trap:'02 / 04'}
  ];
  var crossings=firstCrossings;
  function returnCrossings(){
    var last=9+Math.floor(Math.random()*8)*2;
    var ward=3+Math.floor(Math.random()*4);
    var odd=Math.random()<.5;
    return [
      {at:33,lit:false,clue:'Tulisan di bawah plang • Kali ini rumah ganjil. Baru lewat nomor '+last+'. Nomor berikutnya?',safe:'NO. '+(last+2),trap:'NO. '+(last+1)},
      {at:73,lit:true,clue:'Laras menggores '+(odd?'tiga':'dua')+' garis di tiang lampu. Cari tanda yang sama.',safe:odd?'| | |':'| |',trap:odd?'| |':'| | |'},
      {at:113,lit:false,clue:'Cap pos di balik kartu • urutan baru RW lalu RT. Ini RT 0'+ward+', RW 01.',safe:'01 / 0'+ward,trap:'0'+ward+' / 01'}
    ];
  }
  window.Malam?.dialogueWhen?.(()=>state.mode==='playing' && !state.paused && !state.activeFront &&
    state.stalkerPhase==='tail' && state.stalkerDist>6 && !state.lookBack && !state.holdingBreath &&
    !state.neighbors?.visit && !state.route?.open && !state.parade?.active && !state.passage?.active &&
    !window.Saksi?.active);
  window.Malam?.incident?.(function(e){
    if(state.mode!=='playing'||!state.neighbors)return;
    state.neighbors.ripple=state.elapsed+(e.rare?5:2.5);
    state.neighbors.phase=e.index;
    if(e.rare&&state.neighbors.last&&!state.neighbors.visit&&!state.route.open&&
       !state.activeFront&&state.stalkerPhase==='tail'){
      showCaption('dari selokan terdengar suara '+state.neighbors.last.name+'. “kok lewat sini lagi?”',true,2.4);
    }
  });
  var resident=document.getElementById('alley-resident');
  var knockDoor=document.getElementById('resident-knock');
  var windowsAtNight=[
    {at:8,no:6,name:'Bu Ningsih',line:'Nak, tolong cek angka di kusen. Saya kok dengar suara sendiri dari seberang.',reply:'Ibu menyodorkan foto Laras waktu wisuda. Di belakangnya tertulis “RT 04”.'},
    {at:44,no:24,name:'Mas Udin',line:'Bang, kalau ini rumah saya, ketuk aja. Saya lagi jaga di pos. Istri saya yang bukain.',reply:'Perempuan di balik tirai menyelipkan surat pindah. Tanggalnya besok.'},
    {at:84,no:42,name:'Laras',line:'Aku di sini. Kamu mau pulang, kan? Jangan keliru pintu lagi.',reply:'Laras menyodorkan sobekan foto. Yang berdiri di sebelahnya ternyata aku.'}
  ];
  function readDoor(){
    var v=state.neighbors.visit;
    var person=windowsAtNight[state.neighbors.index];
    var number=state.torchOn?person.no:v.number;
    var tip=state.torchOn?'Matikan senter. Jika nomor berubah, lewati.':
      'Nomor asli '+String(number).padStart(2,'0')+' • ketuk hanya bila angkanya tetap.';
    var caller=v.copy||person;
    var words=v.copy?(state.torchOn?caller.line:'Sudah kubilang, aku juga tinggal di sini. Jangan tanya soal rumah nomor '+caller.no+'.'):person.line;
    document.getElementById('resident-voice').textContent=caller.name+' • No. '+String(person.no).padStart(2,'0')+' — “'+words+'” '+tip;
    knockDoor.disabled=state.torchOn;
  }
  function meetResident(){
    var n=state.neighbors,person=windowsAtNight[n.index];
    if(!person||state.mode!=='playing'||n.visit||state.dist<person.at||state.stalkerPhase!=='tail'||
        state.activeFront||state.hitInvuln>0||state.lookBack||state.route.open)return;
    if(state.dist>=crossings[n.index].at-2){n.index++;return;}
    var fake=n.index===n.falseDoor;
    n.visit={number:fake?person.no+1:person.no,time:0,copy:fake?n.last:null};
    if(fake&&n.last)window.GangAudio.playVocalHorror('whisper_close',-.6,.1,.5,.68);
    releaseAllInputs();
    state.lookBackBlend=0;
    state.lookBackHoldTime=0;
    state.walking=false;
    state.holdingBreath=false;
    state.torchOn=true;
    syncTorchUI();
    readDoor();
    resident.hidden=false;
    alleyCaption.hidden=gangFlash.hidden=true;
  }
  function answerResident(knock){
    var n=state.neighbors;
    if(state.mode!=='playing'||state.paused||!n.visit||(knock&&state.torchOn))return;
    var person=windowsAtNight[n.index++];
    var real=n.visit.number===person.no;
    var copy=n.visit.copy;
    if(real)n.last=person;
    if(copy){
      if(knock)n.tricked=copy.name;
      else n.recognized=copy.name;
    }
    n.visit=null;
    resident.hidden=true;
    releaseAllInputs();
    if(real===knock){
      n.helped++;
      if(real && person.no===6)window.Malam?.reply?.(1,.74);
      if(real && person.no===42)window.Malam?.reply?.(2,.74);
      state.stalkerDist=Math.min(15,state.stalkerDist+4);
      state.huntCooldown+=4;
      showCaption(real?person.reply:copy?'tadi '+copy.name+' sudah menyapaku di nomor '+copy.no+'. kali ini suaranya persis, tapi bibirnya diam.':'aku terus berjalan. di kaca spion motor, pintu itu ikut melangkah.',false,4);
    }else if(knock){
      n.wrong++;
      triggerCloseCallOrScare('old_woman','nomor rumahnya berganti. yang membalas ketukan ada di belakangku.','padamkan senter. lewati rumah yang nomornya berubah.',true);
    }else{
      n.skipped.push(person);
      state.huntCooldown=Math.min(6,state.huntCooldown);
      showCaption('Nomor '+person.no+' tetap sama. '+person.name+' mengetuk dari dalam. Tiga ketukan lagi, persis di belakangku.',true,4);
    }
  }
  knockDoor.addEventListener('click',function(){answerResident(true);});
  document.getElementById('resident-leave').addEventListener('click',function(){answerResident(false);});

  function readSigns(){
    var route=state.route, sign=crossings[route.index], left=route.left[route.index];
    var visible=state.torchOn===sign.lit;
    document.getElementById('route-number').textContent='SIMPANG 0'+(route.index+1)+' / 03';
    document.getElementById('route-clue').textContent=sign.clue;
    forkLeft.disabled=forkRight.disabled=!visible;
    forkLeft.textContent='← '+(visible?(left?sign.safe:sign.trap):'···');
    forkRight.textContent=(visible?(left?sign.trap:sign.safe):'···')+' →';
    if(route.index===1 && visible){
      var two=(left?sign.safe:sign.trap)==='| |';
      forkLeft.setAttribute('aria-label',two?'Kiri, dua garis':'Kiri, tiga garis');
      forkRight.setAttribute('aria-label',two?'Kanan, tiga garis':'Kanan, dua garis');
    }else{
      forkLeft.removeAttribute('aria-label');
      forkRight.removeAttribute('aria-label');
    }
    const hint=document.getElementById('route-hint'),stub=route.stub===route.index;
    hint.classList.toggle('ticket-stub',stub&&visible);
    hint.textContent=visible&&stub?'KARCIS PULANG • Turun di simpang tadi. Coba sisi lain.':
      visible&&window.Malam?.carry==='karcis'?'Karcis masih utuh. Bisa kembali sekali kalau salah arah.':
      visible?'Pilih arah. Salah belok mengorbankan satu nyali.':
      sign.lit?'Nyalakan senter untuk membaca plang.':'Matikan senter agar kapur terlihat.';
  }
  function chooseTurn(left){
    var r=state.route;
    if(state.mode!=='playing'||state.paused||!r.open||state.torchOn!==crossings[r.index].lit)return;
    if(left!==r.left[r.index] && window.Malam?.carry==='karcis' && window.Malam.useCarry()){
      releaseAllInputs();
      r.stub=r.index;
      window.GangAudio.playTurnRustle();
      window.GangAudio.playReverseSwell(left?-.75:.75);
      readSigns();
      return;
    }
    if(r.stub===r.index)delete r.stub;
    r.open=false;
    fork.hidden=true;
    releaseAllInputs();
    if(left!==r.left[r.index]){
      r.misses++;
      triggerCloseCallOrScare('old_woman','plang itu mengarah ke rumahnya.','ikuti petunjuk simpang. tulisan kapur hanya terlihat dalam gelap.',true);
      state.huntCooldown=Math.max(5,12-r.misses*3);
      state.stalkerDist=Math.max(6,10-r.misses*2);
    } else {
      r.index++;
      r.turn=left?-1:1;
      if(r.index===1)window.Malam?.reply?.(3,r.turn*.82);
      r.turnedAt=state.elapsed;
      state.stalkerDist=Math.min(15,state.stalkerDist+3);
      state.breath=100;
      showCaption('langkahnya berbelok ke arah lain. napasmu pulih. lanjut jalan.',false,3);
    }
  }
  forkLeft.addEventListener('click',function(){chooseTurn(true);});
  forkRight.addEventListener('click',function(){chooseTurn(false);});

  function toggleTorch() {
    if (state.mode !== 'playing') return;
    window.GangAudio.resume();
    state.torchOn = !state.torchOn;
    if(state.route.open) readSigns();
    if(state.neighbors.visit)readDoor();
    state.darkBlind = state.torchOn ? 0.14 : 0.42;
    window.GangAudio.playTorchClick(state.torchOn);
    window.GangAudio.vibrate(10, null, false);
    syncTorchUI();
  }

  function triggerCloseCallOrScare(archetype, reason, tip, fromBehind) {
    if (state.mode !== 'playing' || state.hitInvuln > 0) return;
    state.neighbors.visit=null;
    resident.hidden=true;
    state.mistakes++;
    state.everCaughtStare = true;

    if (state.nyali > 1) {
      // Non-fatal violent close-call: phone glitches, alley pulls you back 12m!
      state.nyali--;
      state.hitInvuln = 3.2;
      syncNyaliUI();
      window.GangAudio.playHitStinger();
      window.GangAudio.playVocalHorror(fromBehind ? 'guttural_groan' : 'whisper_close', 0, 0, fromBehind ? 0.4 : -0.4, 0.92);
      window.GangAudio.vibrate([50, 35, 95], shellEl, true);

      // Spatial Gang Buntu loop-back distortion!
      state.dist = Math.max(0, state.dist - 12);
      state.gang = Math.min(TARGET_GANG, Math.floor(state.dist / BLOCK_LEN));
      state.stalkerDist = 11.5;
      state.stalkerPhase = 'tail';
      state.huntCooldown = 14.0;
      state.activeFront = null;
      state.torchGlitchTimer = 1.6;
      state.darkBlind = 0.65;
      state.lookBack = false;
      input.lookBack = false;
      btnLookback.classList.remove('held');

      showCaption(reason + ' gangnya terasa mundur lagi.', true, 4.2);
      return;
    }

    // FATAL: 0.35s Dread-Beat -> Camera-Snap -> 0.75s 3-Frame Lunging Scare!
    clearRunTimers();
    state.nyali = 0;
    syncNyaliUI();
    state.mode = 'dread';
    state.dreadTimer = 0.35;
    state.scareTimer = 0;
    state.scareArchetype = archetype || 'old_woman';
    state.scareReason = reason;
    state.scareTip = tip;
    state.scareFromBehind = !!fromBehind;
    if (fromBehind) state.lookBackBlend = 1.0;

    hudTop.hidden = true;
    controlDeck.hidden = true;
    viewBadge.hidden = true;
    alleyCaption.hidden = true;
    gangFlash.hidden = true;
    modalCodex.hidden = true;
    if (btnGyroRecenter) btnGyroRecenter.hidden = true;
    clearEdgeCues();
    releaseAllInputs();

    window.GangAudio.playDreadBeat();
    window.GangAudio.vibrate(45, shellEl, false);
  }

  function finishGameOver() {
    window.Malam?.end();
    clearRunTimers();
    state.mode = 'gameover';
    clearEdgeCues();
    releaseAllInputs();
    saveData.resets++;
    if (state.bestGangRun > saveData.bestGang) saveData.bestGang = state.bestGangRun;
    persistSave();

    var rem = Math.max(0, Math.round(TOTAL_DIST - state.dist));
    var dur = state.elapsed - state.runStart;
    document.getElementById('gameover-kicker').textContent = getRealTimeStr() + ' WIB — GANG ' + state.gang;
    document.getElementById('gameover-desc').textContent = state.scareReason || 'sentermu padam sebelum sampai ke jalan raya.';
    document.getElementById('gameover-tip').textContent = state.scareTip || 'kalau suasana mendadak sunyi dan langkah di belakang berhenti, matikan senter dan tahan napas sampai suaranya lewat.';
    document.getElementById('go-dist').textContent = rem + 'm';
    document.getElementById('go-best-gang').textContent = 'GANG ' + state.bestGangRun;
    document.getElementById('go-anomalies').textContent = saveData.anomaliesSeen.length + ' / ' + ANOMALIES.length;
    document.getElementById('go-time').textContent = formatDuration(dur);

    screenGameover.hidden = false;
  }

  function triggerVictory() {
    window.Malam?.end();
    clearRunTimers();
    state.mode = 'victory';
    state.gang = TARGET_GANG;
    state.bestGangRun = TARGET_GANG;
    saveData.escapes++;
    saveData.bestGang = TARGET_GANG;

    // Determine Ending ID (3 replayable endings!)
    var endingId = 'jalan_raya';
    var title = 'SAMPAI DI JALAN RAYA';
    var desc = 'lampu jalan aspal menyambut wajahmu. bau kopi warung dan suara motor pagi terdengar nyata. saat kamu menoleh sekali lagi, plang gang melati sudah tidak ada.';
    var noteHead = 'ENDING 1/4 • JALAN RAYA';
    var epi = 'pukul 04:31. air hujan di sepatu masih dingin, tapi langkah di belakang akhirnya berhenti ikut.';

    if (state.wallShifted) {
      endingId = 'arsip_lengkap';
      title = 'SAKSI GANG MELATI';
      desc = 'di pos ronda kamu memutar ulang rekaman CCTV. saat kamu menoleh, tembok itu pindah. di baliknya tampak pintu kamar 07 dan seorang anak kos yang sedang menahan grendel.';
      noteHead = 'ENDING 3/4 • ARSIP TERHUBUNG';
      epi = 'di sobekan kertas dekat gerbang tertulis samar: "kalau masih dengar gamelan, jangan masuk kamar 07."';
    } else if (state.mistakes === 0 && !state.everCaughtStare) {
      endingId = 'tanpa_menoleh';
      title = 'PANTANGAN TERJAGA';
      desc = 'kamu melangkah keluar ke aspal jalan raya tanpa sekali pun tertangkap oleh yang membuntuti. tanganmu gemetar saat membuka layar HP.';
      noteHead = 'ENDING 2/4 • TANPA TERKEJAR';
      epi = 'di galeri HP tersimpan satu foto baru pukul 02:14 — diambil dari jarak setengah meter tepat di belakang bahumu.';
    }

    if(state.neighbors.helped===3){
      endingId='rumah_asli';
      title='BUKU TAMU GANG MELATI';
      noteHead='ENDING 4/4 • TAMU TERAKHIR';
      desc='Di pos ronda ada buku tamu. Dua nama tetangga yang menyapamu malam ini ditulis rapi dalam tinta biru. Di baris ketiga ada namamu, satu alamat dengan mereka.';
      epi='Pak RT menutup bukunya. “Yang rumahnya berubah tadi jangan ditulis, Mas. Sudah lama kami coret.”';
    }
    if(state.neighbors.tricked)epi+=' Yang membuka gerbang menyebut dirinya '+state.neighbors.tricked+'. Kali ini dia mengenali ketukanku.';
    else if(state.neighbors.recognized)epi+=' Di kolom tanda tangan, nama '+state.neighbors.recognized+' ditulis dua kali dengan tulisan yang sama.';
    if(state.neighbors.skipped.length){
      const names=state.neighbors.skipped.map(person=>person.name).join(' dan ');
      epi+=' Pesan di pos ronda buat '+names+' belum diambil. Dari bawah meja terdengar tiga ketukan.';
    }
    epi += state.route.misses ? ' Di sakumu ada kunci rumah yang salah. Nomornya berubah tiap kali kau melihat.' :
      ' Di balik kartu Pak RT, tiga tikungan itu kini mengarah ke rumahmu.';
    if (saveData.endings.indexOf(endingId) === -1) saveData.endings.push(endingId);
    persistSave();
    updateCodexBadges();

    window.GangAudio.playVictoryDawn();
    hudTop.hidden = true;
    controlDeck.hidden = true;
    viewBadge.hidden = true;
    alleyCaption.hidden = true;
    gangFlash.hidden = true;
    modalCodex.hidden = true;
    if (btnGyroRecenter) btnGyroRecenter.hidden = true;
    clearEdgeCues();
    releaseAllInputs();

    var dur = state.elapsed - state.runStart;
    document.getElementById('victory-kicker').textContent = '04:31 WIB — JALAN RAYA';
    document.getElementById('victory-title').textContent = title;
    document.getElementById('victory-desc').textContent = desc;
    document.getElementById('victory-note-head').textContent = noteHead;
    if(state.passage?.done)epi+=state.passage.failed?' Di lehermu membekas garis lumpur setinggi tanda banjir tadi.':
      state.passage.wrong>1?' Kau pulang dengan sepatu penuh lumpur. Di bahumu ada dua jejak kaki kecil.':
      ' Kau menelepon Bapak. Katanya, “Waktu banjir itu kamu yang gendong Bapak. Lupa?”';
    if(state.parade?.done)epi+=state.parade.caught?' Di bahumu ada tiga cap jempol hitam.':' Di seberang jalan, ketiga tetangga masih berbaris. Tak satu pun punya bayangan.';
    if(state.chapter?.done)epi+=state.chapter.saved?' Di halte, Laras memberikan foto yang sudah kering. Sekarang ada dua orang di dalamnya.':' Laras tinggal di dalam cermin. Sewaktu aku menjauh dari kaca, ia tidak ikut bergerak.';
    document.getElementById('victory-epilogue').textContent = epi;
    document.getElementById('win-mistakes').textContent = String(state.mistakes);
    document.getElementById('win-anomalies').textContent = saveData.anomaliesSeen.length + ' / ' + ANOMALIES.length;
    document.getElementById('win-time').textContent = formatDuration(dur);
    document.getElementById('win-escapes').textContent = saveData.escapes + 'x';

    // Ending chips
    var allEnds = [
      { id: 'jalan_raya', label: 'Jalan Raya' },
      { id: 'tanpa_menoleh', label: 'Pantangan' },
      { id: 'arsip_lengkap', label: 'Saksi Arsip' },
      { id:'rumah_asli', label:'Tamu Terakhir' }
    ];
    var bar = document.getElementById('victory-endings-bar');
    bar.innerHTML = '';
    for (var i = 0; i < allEnds.length; i++) {
      var chip = document.createElement('span');
      var got = saveData.endings.indexOf(allEnds[i].id) !== -1;
      chip.className = 'ending-chip' + (got ? ' got' : '');
      chip.textContent = (got ? '[OK] ' : '') + allEnds[i].label;
      bar.appendChild(chip);
    }

    screenVictory.hidden = false;
  }

  // ==================== UPDATE SIMULATION ====================
  function computeTension() {
    if (state.mode !== 'playing') return 0.12;
    var prog = state.dist / TOTAL_DIST;
    var t = 0.14 + prog * 0.28;
    if (state.stalkerDist < 8) t += (8 - state.stalkerDist) * 0.065;
    if (state.stalkerPhase === 'hunt_warn' || state.stalkerPhase === 'hunt_pass') t += 0.34;
    if (state.activeFront && !state.activeFront.resolved) t += 0.24;
    if (state.nyali === 1) t += 0.16;
    return HA.clamp(t, 0, 1);
  }

  // Replacing a text node even with its current value invalidates layout.
  // Compare the live value so resets and puzzle overrides still take effect.
  function readout(el,value){
    if(el.textContent!==value)el.textContent=value;
  }

  function updateHudDisplay() {
    var rem = Math.max(0, Math.round(TOTAL_DIST - state.dist));
    const gate=state.passage?.active?state.passage:null;
    readout(hudGang, gate?'LIPATAN '+(gate.step+1)+'/'+gate.signs.length:'GANG ' + state.gang + '/' + TARGET_GANG);
    readout(hudDist, gate?Math.max(0, Math.ceil(38-gate.age))+' dtk':rem + 'm');
    window.Malam?.gauge?.(hudDist, gate ? 1-gate.age/38 : rem/TOTAL_DIST);
    if (hudClock) {
      // Diegetic alley time creeps from 02:00 toward 04:30 as player nears Jalan Raya
      var mins = Math.floor(HA.clamp(state.dist / TOTAL_DIST, 0, 1) * 150);
      var hh = 2 + Math.floor(mins / 60);
      var mm = mins % 60;
      readout(hudClock, String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'));
    }
    readout(hudBpm, Math.round(state.bpm) + ' BPM');
    hudBpm.classList.toggle('high', state.bpm >= 112);

    hudBreathBar.style.width = Math.round(state.breath) + '%';
    hudBreathBar.classList.toggle('low', state.breath < 28);

    // Tactile sub-labels for instant feedback
    var blockedByFront = !!(state.activeFront && !state.activeFront.resolved && state.activeFront.zDist < 3.6);
    if (walkSub) {
      walkSub.parentElement.toggleAttribute('data-warning',Boolean(blockedByFront||gate));
      readout(walkSub, gate ? (!gate.seen?'baca dulu':state.torchOn!==gate.signs[gate.step]?'senter salah':'tahan untuk lewat') :
        blockedByFront ? 'terhalang' : (state.walking ? '' : 'tahan maju'));
    }
    if (holdSub) {
      readout(holdSub, state.gaspLock > 0 ? 'terengah...' : (state.holdingBreath ? 'tahan...' : 'diam'));
    }

    // Subtle edge cues
    var huntUrgent = (state.stalkerPhase === 'hunt_warn' || state.stalkerPhase === 'hunt_pass');
    var rearClose = state.stalkerDist < 5.5 || huntUrgent;
    edgeRear.classList.toggle('active', rearClose && !state.lookBack);
    edgeTop.classList.toggle('active', !!(state.activeFront && !state.activeFront.resolved && state.activeFront.zDist < 9));
    edgeLeft.classList.toggle('active', !!(state.activeFront && state.activeFront.side < 0 && !state.activeFront.resolved));
    edgeRight.classList.toggle('active', !!(state.activeFront && state.activeFront.side > 0 && !state.activeFront.resolved));

    var frontWarn = state.activeFront && state.activeFront.warned;
    var leading=frontWarn && canLeadAway(state.activeFront);
    btnHold.classList.toggle('urgent', !!(huntUrgent || frontWarn && !leading) && !state.holdingBreath);
    btnTorch.classList.toggle('urgent', !!(huntUrgent || frontWarn && !leading) && state.torchOn);
    btnLookback.classList.toggle('wall-shift', !!frontWarn && state.activeFront.kind === 'deadend' && !state.torchOn && !huntUrgent);

    if (gate) {
      const danger=gate.wrong>0 && state.walking&&!gate.grace&&(!gate.seen||state.torchOn!==gate.signs[gate.step]);
      viewBadge.toggleAttribute('hidden', false);
      viewBadge.classList.toggle('calm',!danger);
      readout(viewBadge, danger?'MUNDUR DALAM '+Math.ceil(6-gate.wrong)+' DTK':
        gate.seen?'TANDA TERBACA':'BACA DARI BELAKANG');
    } else if (huntUrgent) {
      // Never reassure someone who is holding their breath with the light still on.
      var correction=huntCorrection();
      viewBadge.toggleAttribute('hidden', false);
      viewBadge.classList.toggle('calm',!correction);
      readout(viewBadge, correction||(state.stalkerPhase==='hunt_warn'?'TETAP DIAM':
        (state.stalkerTimer>1.3?'DI BELAKANG':'DI SAMPING')+' • TAHAN'));
    } else if (state.lookBackBlend > 0.55) {
      readout(viewBadge, state.lookBackHoldTime > 1.25 ? 'HADAP DEPAN!' : 'MENOLEH BELAKANG');
      viewBadge.classList.toggle('calm',false);
      viewBadge.toggleAttribute('hidden', false);
    } else if (leading && state.activeFront.divert>0) {
      viewBadge.toggleAttribute('hidden', false);
      viewBadge.classList.toggle('calm',true);
      readout(viewBadge, 'SOROT KANAN • '+Math.floor(100*state.activeFront.divert/1.1)+'%');
    } else if (frontWarn && state.torchOn &&
        (state.holdingBreath || state.activeFront.zDist<=4.4 || state.activeFront.divert>0)) {
      viewBadge.toggleAttribute('hidden',false);
      viewBadge.classList.remove('calm');
      readout(viewBadge, state.activeFront.divert>0 && state.walking && state.activeFront.zDist>4.4 &&
        !state.holdingBreath?'BERHENTI • SOROT KANAN':'MATIKAN SENTER!');
    } else if (state.holdingBreath) {
      readout(viewBadge, frontWarn && !state.torchOn ? 'DIAM • ' + Math.floor(100 * state.activeFront.calmTime / 1.65) + '%' : 'TAHAN NAPAS');
      viewBadge.classList.toggle('calm',true);
      viewBadge.toggleAttribute('hidden', false);
    } else {
      viewBadge.toggleAttribute('hidden', true);
    }
  }

  function floodGate(){
    const c=state.chapter;c.opened=true;releaseAllInputs();
    const names=['Laras','Foto','Cermin'],loc=[0,0,0];
    let boat=0,mode='yard',rules=false,chain=false,trip=0,echo=false;
    const s={tag:'GANG 06  /  PINTU AIR',tint:'#d9c798',cracks:0,
      text:c.haunted?'Pak Yus memanggil dari pengeras suara kereta. Relnya muncul di dasar kali. Laras melambai dari perahu.':'Laras duduk di depan rumah kosong. Air sudah setinggi lutut. “Aku harus pulangkan dua barang ini sebelum bisa ikut kamu.”',
      view(){
        let actions;
        if(c.done)actions=[['resume','Susuri gang lagi']];
        else if(mode==='yard')actions=[['read','Baca ukiran'],['rope','Buka rantai'],['boat','Naik sampan']];
        else if(mode==='boat'){
          actions=names.flatMap((name,i)=>loc[i]===boat?[[String(i),'Bawa '+name]]:[]);
          actions.push(['solo','Dayung sendiri'],['help','Baca aturan']);
        }else actions=[['save','Patahkan dayung untuk Laras'],['leave','Tinggalkan Laras']];
        return {place:mode==='yard'?'Halaman belakang':mode==='choice'?'Arus balik':boat?'Tepi jalan raya':'Tepi gang',
          hint:rules?'Muat satu. Jangan tinggalkan foto dengan Laras atau cermin. Boleh kembali sendiri atau membawa barang pulang.':'Periksa ukiran di sisi sampan. Buka rantai sebelum berangkat.',actions};
      },
      act(id){
        if(id==='read'||id==='help'){rules=true;s.text='Foto itu tak boleh ditinggal bersama apa pun. Laras dan cermin aman berdua. Aku harus menjaga foto bila mereka di tepi yang sama.';}
        if(id==='rope'){chain=true;s.text='Rantainya lepas. Cermin dan foto harus sampai di tepi jalan bersama Laras.';}
        if(id==='boat'){
          if(!chain||!rules){s.text='Buka rantai dan periksa ukiran di samping sampan dulu.';return;}
          mode='boat';s.text='Sampannya sempit. Aku bisa membawa satu saja. Jangan sampai salah pasangan waktu kutinggal.';
        }
        if(['0','1','2','solo'].includes(id)){
          let item=id==='solo'?-1:Number(id);
          if(item>=0)loc[item]=1-boat;
          if(loc[1]===boat&&(loc[0]===boat||loc[2]===boat)){
            if(item>=0)loc[item]=boat;
            s.cracks++;echo=true;
            s.text='Foto itu bergerak. Laras menarikku kembali. “Jangan tinggalin fotonya sama aku atau cermin.”';return;
          }
          boat=1-boat;trip++;
          echo=(c.memory>=3||c.haunted)&&trip===3;
          s.text=echo?'Di air, Laras sudah sampai. Di sampan masih ada yang memegang tanganku.':'Laras menghitung pelan. “'+trip+' kali. Kita masih lengkap, kan?”';
          if(loc.every(x=>x===1)){mode='choice';s.text='Tali di kaki Laras tertarik arus. Aku bisa membebaskannya dengan mematahkan dayung. Tapi tak akan bisa kembali lewat air.';}
        }
        if(id==='save'||id==='leave'){
          c.finish(id==='save');c.damaged=c.saved;
          if(c.saved){s.cracks=3;state.stalkerDist=Math.max(6,state.stalkerDist-2);}
          s.text=c.saved?'Dayung patah. Laras berlari ke jalan raya. Aku harus memutar lewat gang. Suara patahan itu dijawab dari belakang.':'Sampan meluncur sendiri. Di dalam cermin, Laras tertinggal di tepi air dan terus mengecil.';
        }
      },
      paint({rect,label,line,glow,face},t){
        glow(164,54,136,'#596a757f');
        for(let k=0;k<14;k++){
          let x=k*25,y=19+(k*17)%41;
          rect(x,y,24,84-y,'#101716');line('#050909',3,x-3,y+5,x+11,y-8,x+25,y);
          if(k%3===1){rect(x+5,y+7,10,12,'#aa915a');glow(x+8,y+12,19,'#e3ae545c');}
        }
        line('#121514',2,0,6,110,35,214,25,320,8);
        rect(0,80,320,96,'#192628');
        for(let i=0;i<94;i++){let x=(i*31+Math.sin(t*2+i)*5)%317,y=83+i%91;line('#364948',1,x,y,x+15,y);}
        for(let j=0;j<2;j++){
          rect(j*231,51,89,91,'#3f3429');for(let i=0;i<9;i++)rect(j*231,52+i*10,89,1,'#181615');
          label(j?'JALAN':'GANG',j*230+44,40);
        }
        let x=boat?205:116,y=120+Math.sin(t*3)*3;
        rect(x-40,y,80,15,'#77513a');line('#31231e',5,x-45,y-5,x-34,y+16,x+33,y+16,x+42,y-5);
        line('#a38055',4,x-29,y-24,x+(c.damaged?-6:31),y+34);
        names.forEach((n,i)=>label(n,44+loc[i]*231,71+i*24));
        if(echo)face(157,60,76,.83,'kuntilanak');
      }
    };window.Saksi.start(s);
  }

  function foldingLane(dt){
    const p=state.passage;
    if(!p||p.done)return false;
    if(!p.active){
      if(state.dist<52||state.dist>79||state.route.index<1||state.activeFront||state.hitInvuln>0||state.stalkerPhase!=='tail')return false;
      p.active=true;p.signs=Math.random()<.5?[true,false]:[false,true];
      if(state.plus)p.signs.push(Math.random()<.5);
      state.trailingSteps.length=0;
      window.GangAudio.setCricketsSilent(true);
      releaseAllInputs();
    }
    p.age+=dt;
    p.grace=Math.max(0,(p.grace||0)-dt);
    const aligned=state.torchOn===p.signs[p.step];
    if(state.lookBackBlend>.7)p.seen=true;
    state.walking=input.walk&&!state.lookBack&&!state.holdingBreath;
    if(state.walking){
      state.walkPhase+=dt*6;
      if(p.seen&&aligned)p.walk+=dt;
      else if(!p.grace)p.wrong+=dt;
      if(p.walk>1.6){
        // Don't penalise a thumb still holding JALAN as the gate changes.
        p.step++;p.walk=0;p.seen=false;p.grace=.8;
        window.GangAudio.playStep(true,p.step%2?1:-1);
        if(p.step===p.signs.length)p.done=true;
      }
    }
    if(!p.done&&(p.wrong>=6||p.age>38)){
      p.done=true;p.failed=true;
      state.dist=Math.max(42,state.dist-5);
      state.stalkerDist=Math.max(4,state.stalkerDist-3);
    }
    if(p.done){
      p.active=false;
      updateHudDisplay();
      window.GangAudio.setCricketsSilent(false);
      showCaption(p.failed?'Mundur lima meter. Di tiang ada garis bekas banjir setinggi leherku.':
        'Di tiang gapura terakhir masih ada garis banjir. Dulu Bapak menggendongku lewat sini.',true,4.2);
      return true;
    }
    const tell=p.signs[p.step]?'NYALA':'PADAM';
    const message=state.walking&&(!p.seen||!aligned)&&!p.grace?
      (p.seen?'Berhenti. Senternya salah. Kalau diterusin, aku bakal mundur lagi.':'Berhenti dulu. Tahan TOLEH dan baca sisi belakang gapura.'):
      !p.seen?'Gang terlipat. TOLEH untuk membaca aturan di belakang gapura.':
      state.lookBack?'Senter harus '+tell+'. Lepaskan TOLEH, lalu jalan.':
      !aligned?'Atur senter sesuai tulisan tadi. TOLEH untuk melihat lagi.':'Jalan melewati gapura • '+Math.floor(p.walk/1.6*100)+'%';
    if(message!==p.last||state.captionTimer<.2||alleyCaption.textContent!==message){p.last=message;showCaption(message,true,1.5);}
    updateHudDisplay();
    return true;
  }

  function drawFoldingLane(g,t,back){
    const p=state.passage,f=p.walk/1.6;
    g.save();g.translate(120,178);
    for(let i=4;i>=0;i--){
      const k=(.88+f*.86)/(1+i*.57);
      g.save();g.scale(k,k);
      g.rotate(Math.sin(t*.86+i*.37)*(.035+p.wrong*.009));
      for(let j of [-1,1]){
        g.fillStyle='#282b2a';g.fillRect(j*87-10,-97,20,210);
        g.fillStyle='#726755';g.fillRect(j*87-8,-94,4,206);
        for(let brick=0;brick<21;brick++){
          g.fillStyle='#171818';g.fillRect(j*87-10,-95+brick*10,20,2);
          g.fillStyle='#6f6354';g.fillRect(j*87-9+brick%2*5,-93+brick*10,3,7);
        }
      }
      g.fillStyle='#29241f';g.fillRect(-108,-132,216,46);
      g.fillStyle='#726352';g.fillRect(-112,-137,224,6);
      g.fillStyle='#161918';g.fillRect(-91,-122,182,30);
      g.textAlign='center';g.fillStyle='#eadfc5';g.font='bold 17px monospace';
      g.fillText(back?(p.signs[p.step]?'SENTER NYALA':'SENTER PADAM'):'GANG 0'+(i+2+p.step),0,-101);
      if(i===0){
        // Six stained tiles mark the rewind. Cracks grow with each wrong step.
        for(let tile=0;tile<6;tile++){
          const lost=p.wrong>tile;
          g.fillStyle=lost?'#b14e39':'#ae9f78';
          g.fillRect(-60+tile*21,-91,15,3);
          if(lost){
            const x=-55+tile*21;
            g.strokeStyle='#90412f';g.lineWidth=1.3;g.beginPath();g.moveTo(x,-88);
            g.lineTo(x+2,-84);g.lineTo(x-1,-80);g.lineTo(x,-79+Math.min(1,p.wrong-tile)*14);g.stroke();
          }
        }
      }
      g.restore();
    }
    if(back){
      g.globalAlpha=.83;g.translate(0,29+Math.sin(t*2)*4);
      g.rotate(Math.sin(t*.7)*.24);
      let size=75+p.wrong*9;
      const gown=g.createLinearGradient(-38,0,38,0);
      gown.addColorStop(0,'#302c2b');gown.addColorStop(.5,'#8f806e');gown.addColorStop(1,'#151717');
      g.fillStyle=gown;g.beginPath();g.moveTo(-37,40);g.quadraticCurveTo(0,15,36,40);g.lineTo(46,151);g.lineTo(-48,150);g.fill();
      for(let k=-6;k<=6;k++){
        g.strokeStyle=k%2?'#312b2978':'#a9a89741';g.lineWidth=3;
        g.beginPath();g.moveTo(k*4,46);g.lineTo(k*6+Math.sin(t*4+k)*4,153);g.stroke();
      }
      g.drawImage(HA.bakePortrait(p.rare?'kuntilanak':'old_woman',Math.floor(t*3)%2),-size/2,-size*.7,size,size*1.36);
      for(let j of [-1,1]){
        g.save();g.scale(j,1);g.lineCap='round';
        const lift=Math.sin(t*1.52+j)*4,reach=68+Math.sin(t*1.23+j)*3;
        const wrist=-20+lift,elbow=52+lift*.6;
        // Frayed sleeves hang below the elbows while the hands cling to the arch.
        const sleeve=g.createLinearGradient(22,38,50,69);
        sleeve.addColorStop(0,'#948679');sleeve.addColorStop(.45,'#675d52');sleeve.addColorStop(1,'#1a1715');
        g.fillStyle=sleeve;g.beginPath();g.moveTo(17,35);g.quadraticCurveTo(39,30,58,elbow-5);
        g.lineTo(48,elbow+18);g.lineTo(34,elbow+8);g.lineTo(28,elbow+13);g.fill();
        for(const [width,color,offset] of [[11,'#28221f',0],[8,'#73604f',0],[2,'#b9a384',-2]]){
          g.lineWidth=width;g.strokeStyle=color;g.beginPath();g.moveTo(51+offset,elbow);
          g.quadraticCurveTo(59+offset,31,reach+offset,wrist);g.stroke();
        }
        g.fillStyle='#77614e';g.beginPath();g.ellipse(reach,wrist,5,8,.2,0,Math.PI*2);g.fill();
        for(let finger=0;finger<5;finger++){
          const x=reach-6+finger*3, y=wrist-12+Math.abs(2-finger)*2, curl=Math.sin(t*3+finger+j)*3;
          g.lineWidth=2.6;g.strokeStyle='#a58c70';g.beginPath();g.moveTo(x,wrist-2);
          g.lineTo(x+3,y);g.lineTo(x+curl,y-5);g.stroke();
          g.strokeStyle='#312825';g.lineWidth=1;g.lineTo(x-2+curl,y-7);g.stroke();
        }
        g.restore();
      }
    }
    g.restore();
  }

  function updateParade(dt){
    var p=state.parade;
    if(!p||p.done)return;
    if(!p.active){
      if(state.dist<127||state.dist>=152||state.activeFront||state.stalkerPhase!=='tail'||state.route.index<3)return;
      p.active=true;
      state.trailingSteps.length=0;
      window.GangAudio.setCricketsSilent(true);
      showCaption('Bu Ningsih, Mas Udin, Laras. Semua ikut. Matikan senter, jalan terus. Jangan menoleh.',true,6);
    }
    p.clock+=dt;
    var seen=state.lookBack||state.torchOn;
    p.alert=Math.max(0,p.alert+(seen?(state.lookBack?1.35:1):-.23)*dt);
    if(p.alert>(state.plus?1.95:3.2)){
      p.active=false;p.done=true;p.caught=true;
      window.GangAudio.setCricketsSilent(false);
      triggerCloseCallOrScare('old_woman','tiga tangan memegang bahuku sekaligus.','lewati rombongan dalam gelap tanpa menoleh.',true);
    }else if(p.walked>=(state.plus?6.4:5)){
      p.active=false;p.done=true;
      window.GangAudio.setCricketsSilent(false);
      showCaption('bayangan di tanah tinggal satu. kenapa tangannya masih menggandengku?',false,3.2);
    }else if(p.clock>5.9&&Math.floor(p.clock/3)!==Math.floor((p.clock-dt)/3)){
      showCaption('padamkan senter. terus jalan tanpa menoleh.',true,3);
    }
  }

  function updateGame(dt) {
    state.elapsed += dt;

    // Start-screen idle live alley animation
    if (state.mode === 'start') {
      state.walkPhase += dt * 0.9;
      state.panX = Math.sin(state.elapsed * 0.32) * 0.22;
      state.lightningTimer -= dt;
      if (state.lightningTimer <= 0) {
        state.lightning = 0.72;
        state.lightningTimer = 9 + Math.random() * 10;
      }
      state.lightning = Math.max(0, state.lightning - dt * 3.8);
      return;
    }

    // 0.35s Dread-Beat choreography
    if (state.mode === 'dread') {
      state.dreadTimer -= dt;
      if (state.dreadTimer <= 0) {
        state.mode = 'scare';
        state.scareTimer = 0.78;
        window.GangAudio.playScare();
        window.GangAudio.vibrate([70, 30, 140, 30, 120], shellEl, true);
      }
      return;
    }

    // 0.78s 3-Frame Lunging Jumpscare
    if (state.mode === 'scare') {
      state.scareTimer -= dt;
      if (state.scareTimer <= 0) {
        finishGameOver();
      }
      return;
    }

    if (state.mode !== 'playing') return;

    if(window.Saksi.active)return;
    if(window.Malam?.cut&&!state.chapter.opened&&state.parade.done&&!state.activeFront&&state.stalkerPhase==='tail'&&state.dist<157){
      floodGate();return;
    }
    var r=state.route, next=crossings[r.index];
    if(r.open)return;
    if(state.neighbors.visit){
      state.neighbors.visit.time+=dt;
      state.darkBlind=Math.max(0,state.darkBlind-dt);
      return;
    }
    if(next && state.dist>=next.at && state.stalkerPhase==='tail' && !state.activeFront && state.hitInvuln<=0){
      releaseAllInputs();
      state.walking=state.holdingBreath=state.lookBack=false;
      state.lookBackBlend=0;
      alleyCaption.hidden=gangFlash.hidden=viewBadge.hidden=true;
      r.open=true;
      readSigns();
      fork.hidden=false;
      return;
    }
    meetResident();
    if(state.neighbors.visit)return;
    if (state.hitInvuln > 0) state.hitInvuln = Math.max(0, state.hitInvuln - dt);
    if (state.gaspLock > 0) state.gaspLock = Math.max(0, state.gaspLock - dt);
    if (state.lookBackStallCd > 0) state.lookBackStallCd = Math.max(0, state.lookBackStallCd - dt);
    if (state.darkBlind > 0) state.darkBlind = Math.max(0, state.darkBlind - dt * 0.55);
    if (state.micAlertCd > 0) state.micAlertCd = Math.max(0, state.micAlertCd - dt);

    // Caption & gang flash fade timers
    if (state.captionTimer > 0) {
      state.captionTimer -= dt;
      if (state.captionTimer <= 0) alleyCaption.hidden = true;
    }
    if (state.gangFlashTimer > 0) {
      state.gangFlashTimer -= dt;
      if (state.gangFlashTimer <= 0) gangFlash.hidden = true;
    }

    // Gyroscope & keyboard horizontal flashlight pan
    if (gyro && gyro.isEnabled()) {
      var gDelta = gyro.consumeDeltaX();
      state.panX = HA.clamp(state.panX + gDelta * 0.045, -1, 1);
    }
    if (input.panLeft) state.panX = HA.clamp(state.panX - dt * 1.9, -1, 1);
    if (input.panRight) state.panX = HA.clamp(state.panX + dt * 1.9, -1, 1);

    // Look-back smooth 180° shoulder sweep
    var wantLookBack = input.lookBack;
    if (wantLookBack !== state.lookBack) {
      state.lookBack = wantLookBack;
      if(wantLookBack&&state.chapter?.remember('turn')===3)showCaption('aku belum menoleh. kok dia sudah menunduk?',true,2.4);
      window.GangAudio.playTurnRustle();
    }
    var lbTarget = state.lookBack ? 1 : 0;
    state.lookBackBlend += (lbTarget - state.lookBackBlend) * Math.min(1, dt * 12);

    // Holding breath
    var canHold = input.holdBreath && state.gaspLock <= 0 && !state.lookBack;
    if (canHold && !state.holdingBreath) {
      window.GangAudio.playBreathHold();
    }
    state.holdingBreath = canHold;
    if (state.holdingBreath) {
      state.breath = Math.max(0, state.breath - dt * (state.stalkerPhase==='hunt_warn' ? 10 : 18.5));
      if (state.breath <= 0.5) {
        state.holdingBreath = false;
        state.gaspLock = 2.0;
        window.GangAudio.playBreathGasp();
        showCaption('napasku habis... terengah.', true, 2.2);
        if (state.stalkerPhase === 'hunt_pass') {
          triggerCloseCallOrScare('old_woman', 'suara napasmu terdengar tepat di sampingnya.', 'Lepas DIAM sebelum napas habis. Ambil udara sebelum lampunya berkedip.', true);
          return;
        }
      }
    } else {
      state.breath = Math.min(100, state.breath + dt * 26);
    }

    if(foldingLane(dt))return;
    updateParade(dt);
    if(state.mode!=='playing')return;
    // Walking forward (cannot walk while looking back or holding breath)
    var blockedByFront = state.activeFront && !state.activeFront.resolved && state.activeFront.zDist < 3.6;
    state.walking = input.walk && !state.lookBack && !state.holdingBreath && !blockedByFront;
    var strideSpeed=0;

    if (state.walking) {
      var speed = state.torchOn ? 2.45 : 1.78;
      if (state.activeBlockAnom === 'longstrobe') speed *= 0.72;
      if(state.parade?.active){
        if(state.torchOn)speed=0;
        else state.parade.walked+=speed*dt;
      }
      state.dist += speed * dt;
      // One half-cycle per actual footfall. A blocked path cannot cause skating.
      strideSpeed=speed;
      state.walkPhase += dt*speed*Math.PI/1.12;
      state.stepDistAcc += speed * dt;
      if (state.stepDistAcc >= 1.12) {
        state.stepDistAcc -= 1.12;
        state.stepSide = -state.stepSide;
        var inPuddle = (Math.floor(state.dist) % 5 === 0) || (Math.floor(state.dist) % 7 === 0);
        window.GangAudio.playStep(inPuddle, state.stepSide);
        // Schedule stalker mirror step slightly behind you
        if (!state.parade?.active && state.dist > 8 && state.stalkerPhase === 'tail' && Math.random() < 0.72) {
          state.trailingSteps.push({
            t: 0.24 + Math.random() * 0.14,
            dist: state.stalkerDist,
            drag: state.stalkerDist < 7.0
          });
        }
      }
    } else if (state.wasWalking) {
      // SIGNATURE INDONESIAN ALLEY TERROR:
      // 1-2 wet footsteps echo 0.35s & 0.65s AFTER you stop walking!
      if (!state.parade?.active && state.dist > 10 && state.stalkerPhase === 'tail') {
        state.trailingSteps.push({ t: 0.34, dist: state.stalkerDist, drag: true });
        if (state.stalkerDist < 9.5) {
          state.trailingSteps.push({ t: 0.66, dist: Math.max(2.5, state.stalkerDist - 0.7), drag: true });
        }
        recordAnomaly('footsteps');
        if (!state.trailCaptionShown) {
          state.trailCaptionShown = true;
          showCaption('tadi aku sudah berhenti. tapi masih ada satu langkah lagi di belakang.', true, 4.0);
        }
      }
    }
    state.paceWeight+=(Number(strideSpeed>0)-state.paceWeight)*Math.min(1,dt*10);
    state.wasWalking = state.walking;

    // Drain scheduled trailing footsteps
    for (var ts = state.trailingSteps.length - 1; ts >= 0; ts--) {
      state.trailingSteps[ts].t -= dt;
      if (state.trailingSteps[ts].t <= 0) {
        var ev = state.trailingSteps.splice(ts, 1)[0];
        window.GangAudio.playStalkerStep(ev.dist, state.lookBackBlend > 0.5, ev.drag);
      }
    }

    // Check victory (reached Gerbang Jalan Raya at 160m!)
    if (!next && state.dist >= TOTAL_DIST) {
      triggerVictory();
      return;
    }

    // Distant highway hum fades in during final 35m
    window.GangAudio.setRoadProximity(HA.clamp((state.dist - 120) / 40, 0, 1));

    // Block transition (GANG 0..8)
    var newGang = Math.min(TARGET_GANG, Math.floor(state.dist / BLOCK_LEN));
    if (newGang !== state.gang) {
      var advanced = newGang > state.gang;
      state.gang = newGang;
      if (state.gang > state.bestGangRun) state.bestGangRun = state.gang;
      if (advanced) {
        if (state.gang === 3 && !state.mistakes && !state.route.misses && !state.neighbors.wrong && !state.passage.wrong)
          window.WarungIndieSDK?.achieve?.('gang-deep-loop');
        showGangMarker(state.gang);
        onEnterBlock(state.gang);
      }
    }

    // Active block atmospheric anomaly cues
    updateBlockAnomalies(dt);

    // Front hazard encounter logic
    updateFrontEncounter(dt);

    // Stalker AI (Tail / Look-Back / Hunt Pause)
    if(!state.parade?.active)updateStalkerAI(dt);

    // Opt-in Microphone check (loud noise during stealth exposes you!)
    if (mic && mic.isEnabled()) {
      var sample = mic.sample(dt);
      if (sample.spiked) {
        state.micHotTimer = 0.28;
        if (state.micAlertCd <= 0 && (state.stalkerPhase === 'hunt_pass' || state.stalkerPhase === 'hunt_warn')) {
          state.micAlertCd = 3.5;
          triggerCloseCallOrScare('old_woman', 'suaramu terdengar jelas di gang yang sunyi.', 'tahan suara saat mode mikrofon aktif dan suasana mendadak sunyi.', true);
          return;
        }
      }
      if (state.micHotTimer > 0) state.micHotTimer -= dt;
      hudMicDot.toggleAttribute('hidden',false);
      hudMicDot.classList.toggle('hot', state.micHotTimer > 0);
    } else {
      hudMicDot.toggleAttribute('hidden',true);
    }

    // Flashlight flicker & sodium streetlamp hum
    var nearestLampDist = Math.abs(((state.dist + 9) % 18) - 9);
    var lampProx = HA.clamp(1 - nearestLampDist / 8, 0, 1);
    var sputter = (state.stalkerPhase === 'hunt_warn' || state.activeBlockAnom === 'longstrobe') && Math.random() < dt * 2.4;
    window.GangAudio.setLampHum(lampProx, sputter);

    if (state.torchGlitchTimer > 0) {
      state.torchGlitchTimer -= dt;
      state.torchFlicker = Math.random() < 0.45 ? 0.18 : 0.88;
    } else if (state.activeBlockAnom === 'longstrobe' || state.stalkerPhase === 'hunt_warn') {
      state.torchFlicker = Math.sin(state.elapsed * 31) > 0.35 ? 0.92 : 0.34;
    } else {
      state.torchFlicker = 0.96 + Math.sin(state.elapsed * 9.5) * 0.04;
    }

    // Ambient Indonesian night realism (lightning, tokek, distant dog, drips)
    updateAmbienceTimers(dt);

    // Dynamic BPM & heartbeat
    var tens = computeTension();
    window.GangAudio.setTension(tens);
    var targetBpm = 68 + tens * 74 + (state.holdingBreath ? 14 : 0);
    state.bpm += (targetBpm - state.bpm) * Math.min(1, dt * 3.0);
    if (tens > 0.48) {
      state.heartbeatTimer -= dt;
      if (state.heartbeatTimer <= 0) {
        window.GangAudio.playHeartbeat(tens);
        state.heartbeatTimer = Math.max(0.42, 60 / state.bpm);
      }
    }

    updateHudDisplay();
  }

  function onEnterBlock(g) {
    var ev = state.blockEvents[g];
    if (!ev) return;
    state.activeBlockAnom = ev.atmos;
    state.anomAudioTimer = 1.6;

    if (ev.atmos && !ev.atmosLogged) {
      ev.atmosLogged = true;
      recordAnomaly(ev.atmos);
      var captions = {
        poster: 'kertas kontrakan di dinding kanan... tulisannya bukan nomor telepon.',
        eyes: 'papan warung di sebelah kiri sedikit terbuka.',
        blood: 'tetesan dari kanopi seng warnanya gelap sekali.',
        laundry: 'jemuran itu bergoyang sendiri padahal anginnya mati.',
        redsky: 'langit di atas gang kelihatan kemerahan.',
        gamelan: 'ada suara gamelan pelan dari balik pintu yang digembok.',
        bakso: 'gerobak bakso di tengah gang kosong. tidak ada orangnya.',
        greenlamp: 'lampu tiang di depan berubah hijau.',
        chalk: 'ada tulisan kapur di tembok: pulang.',
        longstrobe: 'lampu senterku berkedip liar... ujung gangnya kelihatan makin jauh.',
        reverse_whisper: 'barusan ada suara napas di belakang telinga.'
      };
      if (captions[ev.atmos]) showCaption(captions[ev.atmos], true, 3.6);
    }

    // Spawn block hazard encounter ahead if scheduled
    if (ev.hazard && !ev.hazard.spawned) {
      ev.hazard.spawned = true;
      state.activeFront = {
        kind: ev.hazard.kind,
        archetype: ev.hazard.archetype,
        side: ev.hazard.side,
        zDist: 13.5,
        resolved: false,
        calmTime: 0,
        warned: false
      };
      recordAnomaly(ev.hazard.kind);
    }

    // Harmless stray cat fake-out at Gang 1 or Gang 5!
    if ((g === 1 || g === 5) && !ev.catTriggered) {
      ev.catTriggered = true;
      state.fakeCat = { zDist: 9.5, x: -0.95, vx: 1.55 };
      window.GangAudio.playCatSplash(-0.4);
      addRunTimeout(function () {
        if (state.mode === 'playing'&&!state.passage?.active&&!state.parade?.active) showCaption('cuma kucing liar lewat genangan.', false, 2.5);
      }, 650);
    }
  }

  function updateBlockAnomalies(dt) {
    // Fake cat dash
    if (state.fakeCat) {
      state.fakeCat.x += state.fakeCat.vx * dt;
      if (state.walking) state.fakeCat.zDist -= 2.2 * dt;
      if (state.fakeCat.x > 1.35 || state.fakeCat.zDist < 1.2) state.fakeCat = null;
    }

    // Subtle raincoat fake-out caption when walking past one
    for (var i = 0; i < state.coatSpots.length; i++) {
      var dz = state.coatSpots[i] - state.dist;
      if (dz > 2.2 && dz < 3.0 && state.torchOn && !state.lookBack) {
        state.coatSpots[i] = -999; // trigger once
        showCaption('cuma jas hujan tetangga di jemuran. bukan siapa-siapa.', false, 2.8);
      }
    }

    // Block anomaly spatial audio cues
    if (!state.activeBlockAnom) return;
    state.anomAudioTimer -= dt;
    if (state.anomAudioTimer <= 0) {
      if (state.activeBlockAnom === 'gamelan') {
        window.GangAudio.playPelogNote(-0.85, 0.14);
        state.anomAudioTimer = 2.6 + Math.random() * 1.4;
      } else if (state.activeBlockAnom === 'bakso') {
        window.GangAudio.playBaksoChime(0.4, 0.13);
        state.anomAudioTimer = 3.8 + Math.random() * 1.6;
      } else if (state.activeBlockAnom === 'eyes') {
        window.GangAudio.playDoorCreak(-0.9);
        state.anomAudioTimer = 5.5;
      } else if (state.activeBlockAnom === 'reverse_whisper') {
        window.GangAudio.playReverseSwell(Math.random() < 0.5 ? -0.8 : 0.8);
        state.anomAudioTimer = 5.2;
      } else {
        state.anomAudioTimer = 99;
      }
    }
  }

  function canLeadAway(f){
    return f.kind==='wallhead' && state.torchOn && !state.walking && !state.lookBack &&
      !state.holdingBreath && state.panX>.52 && f.zDist>4.4;
  }

  function updateFrontEncounter(dt) {
    var f = state.activeFront;
    if (!f || f.resolved) return;

    if (state.walking) {
      f.zDist -= (state.torchOn ? 2.45 : 1.78) * (state.activeBlockAnom === 'longstrobe' ? 0.72 : 1) * dt;
    }

    if (f.zDist < 10.5 && !f.warned) {
      f.warned = true;
      window.GangAudio.setCricketsSilent(true);
      if (f.kind === 'pocong') {
        window.GangAudio.playVocalHorror('distant_sob', 0, 0, -0.9, 0.72);
        showCaption('Ada yang berdiri di bawah lampu. Matikan senter, lalu tahan DIAM.', true, 4.0);
      } else if (f.kind === 'wallhead') {
        window.GangAudio.playVocalHorror('whisper_close', -0.9, 0.4, -0.5, 0.75);
        showCaption('Di kiri! Berhenti, arahkan cahaya ke kanan. Atau matikan senter dan tahan DIAM.', true, 4.5);
      } else if (f.kind === 'deadend') {
        window.GangAudio.playLampSputter();
        showCaption('Gang buntu. Matikan senter. Toleh sebentar atau tahan DIAM.', true, 4.0);
      }
    }

    // The head tracks the moving beam, but only before it is close enough to leap.
    if(f.kind==='wallhead' && f.warned){
      var distracting=canLeadAway(f);
      f.divert=HA.clamp((f.divert||0)+(distracting?1:-2.5)*dt,0,1.1);
      if(f.divert>=1.1){
        f.resolved=true;
        state.activeFront=null;
        window.GangAudio.playVocalHorror('whisper_close',.93,.4,-.5,.6);
        window.GangAudio.setCricketsSilent(false);
        showCaption('dia lompat mengejar cahaya di tembok kanan. jalan!',false,2.4);
        return;
      }
    }
    // The false wall disappears when unseen. A short glance is faster but risks the tail.
    if (f.kind === 'deadend' && !state.torchOn && f.warned && state.lookBackBlend > 0.8 &&
        state.stalkerPhase === 'tail' && state.lookBackHoldTime > 0.35) {
      state.activeFront = null;
      state.wallShifted = true;
      state.stalkerDist = Math.min(15, state.stalkerDist + 2);
      window.GangAudio.setCricketsSilent(false);
      showCaption('balik sekarang! dindingnya pindah ke belakangmu.', true, 2.6);
      return;
    }

    // A held breath in darkness remains safe for every front encounter.
    if (!state.torchOn && state.holdingBreath && f.zDist < 11.5) {
      f.calmTime += dt;
      if (f.calmTime >= 1.65) {
        f.resolved = true;
        state.activeFront = null;
        window.GangAudio.setCricketsSilent(false);
        showCaption('sudah tidak ada. jalan lagi.', false, 2.6);
        return;
      }
    } else {
      f.calmTime = Math.max(0, f.calmTime - dt * 0.6);
    }

    // Hazard: walking too close with flashlight ON provokes lunge!
    if (f.zDist < 3.9 && state.torchOn && !state.holdingBreath) {
      var msg = f.kind === 'pocong'
        ? 'kamu menyorot wajah kafan itu terlalu dekat.'
        : (f.kind === 'wallhead'
          ? 'sosok di atas tembok kiri melompat turun tepat di depanmu.'
          : 'dinding buntu itu tidak terbuka karena sentermu terus menyala.');
      var tip = 'Matikan senter, lalu tahan tombol DIAM sampai sosok atau temboknya hilang.';
      triggerCloseCallOrScare(f.archetype, msg, tip, false);
    }
  }

  function huntCorrection(){
    if(state.lookBackBlend>=.35)return 'HADAP DEPAN!';
    if(state.torchOn)return 'MATIKAN SENTER!';
    if(state.walking)return 'BERHENTI!';
    return state.holdingBreath?'':'TAHAN NAPAS!';
  }
  function updateStalkerAI(dt) {
    state.beamPause=Math.max(0,(state.beamPause||0)-dt);
    // The AI takes the full knockback immediately. The visible retreat
    // follows it over a few frames, with a slower release of the forearm.
    state.beamRecoil=(state.beamRecoil||0)*Math.exp(-dt*13);
    state.shieldPose=(state.shieldPose||0)+(Number(state.beamPause>0)-(state.shieldPose||0))*
      (1-Math.exp(-dt*(state.beamPause>0?21:8)));
    // No hunts in Gang 0 safe intro or last 12m sprint to the main road
    var safeZone = state.dist < 14 || state.dist > TOTAL_DIST - 12;

    if (state.stalkerPhase === 'tail') {
      // Stalker slowly creeps closer if you stand around with flashlight ON, or steadily tails you
      if (!safeZone) {
        var creepRate = state.walking ? 0.16 : (state.torchOn ? 0.42 : 0.08);
        if(!state.torchOn && !state.lookBack)state.tailMemory=Math.max(0,state.tailMemory-dt*.16);
        if(state.chapter?.memory>=3&&state.lookBack)creepRate+=.46;
        if (state.holdingBreath && !state.torchOn) creepRate = -0.25;
        if(!state.beamPause)state.stalkerDist = HA.clamp(state.stalkerDist - creepRate * dt, 2.4, 15.0);
      }

      // Looking back logic
      if (state.lookBackBlend > 0.65) {
        state.lookBackHoldTime += dt;
        // Brief glance with flashlight ON stalls stalker slightly
        if (state.torchOn && state.lookBackHoldTime > 0.25 && state.lookBackStallCd <= 0 && state.stalkerDist > 3.8) {
          // Repeated checks teach her to shield her eyes. Darkness resets the trick.
          var beforeBeam=state.stalkerDist;
          state.stalkerDist = Math.min(15, state.stalkerDist + 2.2/(1+state.tailMemory));
          state.beamRecoil=state.stalkerDist-beforeBeam;
          state.tailMemory=Math.min(3,state.tailMemory+1);
          state.beamPause=.62/(1+.55*(state.tailMemory-1));
          state.lookBackStallCd = 5.5;
          showCaption(state.tailMemory>1.5?'dia sudah tahu. matikan senter sampai dia lupa.':'dia berhenti begitu kena senter. jangan tatap lama-lama.', false, 2.6);
        }
        // Staring too long (>2.1s) or glancing when right behind you provokes attack!
        if(!safeZone && state.lookBackHoldTime>=1.2 && state.lookBackHoldTime-dt<1.2){
          window.GangAudio.playStalkerStep(1.2,true,true);
          showCaption('lepas TOLEH! dia maju lagi!',true,1.25);
        }
        if (state.lookBackHoldTime > 2.15 && !safeZone) {
          triggerCloseCallOrScare('old_woman', 'kamu menoleh terlalu lama. dia sudah tepat di depan wajahmu.', 'toleh belakang sekilas saja untuk cek jarak, lalu cepat hadap depan lagi.', true);
          return;
        }
      } else {
        state.lookBackHoldTime = Math.max(0, state.lookBackHoldTime - dt * 2.0);
      }

      // Trigger Hunt Pause ("Langkahnya Berhenti") periodically
      if (!safeZone && (!state.activeFront || state.activeFront.resolved)) {
        state.huntCooldown -= dt*(window.Malam?.easy ? .74 : 1+.18*state.danger);
        if ((state.huntCooldown <= 0 || state.stalkerDist <= 3.6) && state.breath >= 92 && state.gaspLock <= 0) {
          state.stalkerPhase = 'hunt_warn';
          state.stalkerTimer = window.Malam?.easy ? 3.4 : 2.2-.25*state.danger; // fair 2.2s reaction window
          state.huntSafeTime = 0;
          state.huntStepTimer = 0.4;
          window.GangAudio.setCricketsSilent(true);
          window.GangAudio.triggerVacuumSilence(state.stalkerTimer);
          window.GangAudio.playVocalHorror('whisper_close', Math.random() < 0.5 ? -0.9 : 0.9, 0.1, 0.75, 0.92);
          showCaption('Langkahnya berhenti. Hadap depan, matikan senter, lalu tahan DIAM.', true, 3.8);
          recordAnomaly('reverse_whisper');
        }
      }
    } else if (state.stalkerPhase === 'hunt_warn') {
      state.stalkerTimer -= dt;
      if (state.lookBackBlend > 0.7 && state.stalkerTimer < 1.5) {
        triggerCloseCallOrScare('old_woman', 'kamu menoleh saat dia sudah berhenti tepat di belakang tengkukmu.', 'jangan menoleh saat suasana mendadak sunyi. matikan senter dan tahan napas.', true);
        return;
      }
      if (state.stalkerTimer <= 0) {
        state.stalkerPhase = 'hunt_pass';
        state.stalkerTimer = 2.6;
        state.wetTracks.length=0;
        state.huntStepTimer = 0.15;
      }
    } else if (state.stalkerPhase === 'hunt_pass') {
      state.stalkerTimer -= dt;
      state.huntStepTimer -= dt;
      if (state.huntStepTimer <= 0) {
        // Heavy wet dragging footsteps shuffling right past your shoulder!
        var crossing=1.3-state.stalkerTimer;
        var distance=.85+Math.abs(crossing)*(crossing>0?4.5:2.9);
        window.GangAudio.playStalkerStep(distance, crossing>0, true);
        if(crossing>0){
          var tracks=state.wetTracks;
          if(tracks.length>=3)tracks.shift();
          tracks.push({at:state.elapsed,z:state.dist+1.26+crossing*1.55,side:tracks.length%2?-1:1});
        }
        if(Math.abs(crossing)<.3)window.GangAudio.vibrate([18,50,10],null,false);
        state.huntStepTimer += .62;
      }

      var hiddenSafe = !huntCorrection();
      if (hiddenSafe) {
        state.huntSafeTime += dt;
      } else if (state.stalkerTimer < 2.25) {
        var why = state.walking
          ? 'kamu lari saat langkah di belakangmu berhenti.'
          : (state.torchOn
            ? 'senter HP-mu masih menyala saat dia lewat di sampingmu.'
            : (state.lookBackBlend >= 0.35
              ? 'kamu menoleh saat dia berdiri sejengkal di belakangmu.'
              : 'deru napasmu menarik perhatiannya di dalam gelap.'));
        triggerCloseCallOrScare('old_woman', why, 'saat suara hilang dan lampu berkedip, berhenti. matikan SENTER dan tahan NAPAS sampai langkahnya lewat.', true);
        return;
      }

      if (state.stalkerTimer <= 0) {
        state.stalkerPhase = 'tail';
        state.stalkerDist = 12.0;
        state.huntCooldown = 19.0 + Math.random() * 6.0;
        window.GangAudio.setCricketsSilent(false);
        showCaption('langkahnya menjauh... aman buat jalan lagi.', false, 2.8);
      }
    }
  }

  function updateAmbienceTimers(dt) {
    // Distant sheet lightning
    state.lightningTimer -= dt;
    if (state.lightningTimer <= 0) {
      state.lightning = 0.85;
      state.thunderDelay = 0.8 + Math.random() * 0.9;
      state.lightningTimer = 14 + Math.random() * 14;
    }
    state.lightning = Math.max(0, state.lightning - dt * 4.2);
    if (state.thunderDelay > 0) {
      state.thunderDelay -= dt;
      if (state.thunderDelay <= 0) window.GangAudio.playThunderRumble();
    }

    // Authentic Indonesian midnight tokek call
    state.tokekTimer -= dt;
    if (state.tokekTimer <= 0) {
      if (state.stalkerPhase === 'tail') {
        window.GangAudio.playTokek(Math.random() < 0.5 ? -1.2 : 1.2);
      }
      state.tokekTimer = 15 + Math.random() * 14;
    }

    // Distant stray dog howl
    state.dogTimer -= dt;
    if (state.dogTimer <= 0) {
      if (state.stalkerPhase === 'tail' && state.gang >= 2) {
        window.GangAudio.playDogHowl(Math.random() < 0.5 ? -0.8 : 0.8);
      }
      state.dogTimer = 24 + Math.random() * 16;
    }

    // Gutter water drips
    state.dripTimer -= dt;
    if (state.dripTimer <= 0) {
      window.GangAudio.playWaterDrip((Math.random() - 0.5) * 1.4);
      state.dripTimer = 3.2 + Math.random() * 4.5;
    }
  }

  // ==================== FIRST-PERSON ALLEYWAY RENDERER (240x380) ====================
  var steadyAlley=window.matchMedia('(prefers-reduced-motion: reduce)');
  var streetFrame={key:null,time:-1};
  var sodiumRuts=['#64696655','#090d12aa','#ddb15e0a','#ddb15e17','#ddb15e24'];
  var mossRuts=['#64696655','#090d12aa','#71c08918','#71c08924','#71c08933'];
  var asphalt=new Float32Array(148*3);
  for(var stripeIdx=0;stripeIdx<148;stripeIdx++){
    asphalt[stripeIdx*3]=Math.sin(stripeIdx*77.462);
    asphalt[stripeIdx*3+1]=stripeIdx*5.15;
    asphalt[stripeIdx*3+2]=Math.sin(stripeIdx*4);
  }
  function drawAlleyScene() {
    var t = state.elapsed;
    var lookingBack = state.lookBackBlend > 0.5;
    var gaitWeight=steadyAlley.matches||window.NightOptions?.still?0:state.paceWeight||0;
    var bobY = (Math.cos(state.walkPhase*2)*2.55+Math.cos(state.walkPhase*4)*.62)*gaitWeight + Math.sin(t*1.4)*.79*(1-gaitWeight);
    var bobX = Math.sin(state.walkPhase-.23)*gaitWeight*2.7;

    // Smooth shoulder turn horizontal sweep
    var turnSwing = Math.sin(state.lookBackBlend * Math.PI) * 34;
    if(state.route && state.route.turn){
      var turnTime=state.elapsed-state.route.turnedAt;
      if(turnTime<.85) turnSwing+=state.route.turn*48*Math.sin(Math.PI*turnTime/.85);
    }
    var vpX = W * 0.5 - state.panX * 28 + bobX + turnSwing;
    var vpY = H * 0.44 + bobY;
    if(state.passage?.active){
      vpX+=Math.sin(t*1.1)*22;
      vpY+=Math.cos(t*1.4+state.passage.walk*2)*16;
    }

    var dawnAmt = HA.clamp((state.dist - 122) / 38, 0, 1);
    if (lookingBack) dawnAmt *= 0.25;
    var isRedSky = state.activeBlockAnom === 'redsky';
    var isGreenLamp = state.activeBlockAnom === 'greenlamp';
    var isBlood = state.activeBlockAnom === 'blood';

    // Collect emissive streetlight/gate boxes for HorrorArtisanal.renderNightPass
    var emissiveBoxes = [];

    // 3. PERSPECTIVE CONVERGING KAMPUNG WALLS, WARUNG SHUTTERS, TIN CANOPIES & PUDDLES
    // Draw from far (20m) to near (0.8m) in discrete alley bays (each bay = 4m)
    var bayLen = 4.0;
    var scrollDist = lookingBack ? -state.dist : state.dist;
    var baseBay = Math.floor(scrollDist / bayLen);
    var frac = ((scrollDist % bayLen) + bayLen) % bayLen;

    // Perspective helper: maps (alleyX in [-1..+1], alleyY in [-1..+1], zDist in meters) -> screen (sx, sy)
    function proj(ax, ay, z) {
      var zz = Math.max(0.45, z);
      var scale = 192 / zz;
      var visitor=state.neighbors?.visit;
      if(visitor && !state.torchOn && visitor.number%2===1){
        // The doorway holds its size while the rest of the street folds inward.
        scale*=1+Math.min(1,visitor.time)*Math.sin(state.elapsed*2+zz*.25)*(.22+.05*(window.Malam?.pressure||0));
      }
      return {
        x: vpX + ax * scale * 0.72,
        y: vpY + ay * scale * 0.92,
        s: scale
      };
    }

    // Only the distant storefronts can be reused. Keep pursuers, cues,
    // the flashlight, rain and every input-dependent object at full rate.
    var stay=!state.walking&&!state.passage?.active&&!state.neighbors?.visit&&
      (state.lookBackBlend===0||state.lookBackBlend===1)&&gaitWeight<.05;
    var key=stay?[state.mode,state.dist,state.gang,lookingBack,state.activeBlockAnom,
      state.stalkerPhase,state.chapter?.saved,state.torchOn].join('/'):null;
    var age=t-streetFrame.time;
    if(stay&&key===streetFrame.key&&streetFrame.canvas?.width===sceneCanvas.width&&age>=0&&age<.082&&Math.abs(vpX-streetFrame.x)<.16&&Math.abs(vpY-streetFrame.y)<.18){
      sctx.drawImage(streetFrame.canvas,0,0,W,H);
      emissiveBoxes=streetFrame.boxes.slice();
    }else{
      paintStreet();
      if(stay){
        if(streetFrame.canvas?.width!==sceneCanvas.width){
          var copy=document.createElement('canvas');copy.width=sceneCanvas.width;copy.height=sceneCanvas.height;
          streetFrame.canvas=copy;
          streetFrame.paint=copy.getContext('2d',{alpha:false,willReadFrequently:true});
        }
        streetFrame.paint.drawImage(sceneCanvas,0,0);
        streetFrame.time=t;streetFrame.key=key;streetFrame.x=vpX;streetFrame.y=vpY;
        streetFrame.boxes=emissiveBoxes.slice();
      }else streetFrame.key=null;
    }
    function paintStreet(){
      // 1. NARROW RAIN-DARK SKY STRIP ABOVE ALLEYWAY
      var skyGrad = sctx.createLinearGradient(0, 0, 0, vpY + 8);
      if (isRedSky) {
        skyGrad.addColorStop(0, '#1e0608');
        skyGrad.addColorStop(1, '#4c1414');
      } else if (dawnAmt > 0.05) {
        skyGrad.addColorStop(0, 'rgb(' + Math.round(14 + dawnAmt * 38) + ',' + Math.round(18 + dawnAmt * 46) + ',' + Math.round(28 + dawnAmt * 56) + ')');
        skyGrad.addColorStop(1, 'rgb(' + Math.round(24 + dawnAmt * 110) + ',' + Math.round(26 + dawnAmt * 84) + ',' + Math.round(34 + dawnAmt * 54) + ')');
      } else {
        skyGrad.addColorStop(0, '#070a10');
        skyGrad.addColorStop(1, '#141922');
      }
      sctx.fillStyle = skyGrad;
      sctx.fillRect(0, 0, W, vpY + 12);

      // 2. WET RAIN-SLICKED ASPHALT ROAD FLOOR
      var floorGrad = sctx.createLinearGradient(0, vpY, 0, H);
      floorGrad.addColorStop(0, isRedSky ? '#1a0a0c' : '#101318');
      floorGrad.addColorStop(0.45, '#191d22');
      floorGrad.addColorStop(1, '#262b30');
      sctx.fillStyle = floorGrad;
      sctx.fillRect(0, vpY, W, H - vpY);

      // Draw distant vanishing alley fog glow or main road exit archway
      if (!lookingBack && TOTAL_DIST - state.dist < 34) {
        var gateZ = Math.max(2.2, TOTAL_DIST - state.dist);
        var gTL = proj(-0.95, -0.82, gateZ);
        var gBR = proj(0.95, 0.85, gateZ);
        var gw = gBR.x - gTL.x;
        var gh = gBR.y - gTL.y;
        var gGrad = sctx.createRadialGradient(vpX, vpY, 2, vpX, vpY, Math.max(22, gw * 0.85));
        gGrad.addColorStop(0, 'rgba(255, 226, 162, 0.95)');
        gGrad.addColorStop(0.55, 'rgba(205, 152, 86, 0.42)');
        gGrad.addColorStop(1, 'rgba(30, 26, 22, 0)');
        sctx.fillStyle = gGrad;
        sctx.fillRect(gTL.x - 16, gTL.y - 16, gw + 32, gh + 32);
        // Green Indonesian gang portal arch header
        sctx.fillStyle = '#245238';
        sctx.fillRect(gTL.x, gTL.y, gw, Math.max(4, gh * 0.14));
      }

      // Fixed world spacing keeps the surface sliding smoothly underfoot.
      // The old metre modulo made every chip jump backward together.
      var tracks=[new Path2D(),new Path2D(),new Path2D(),new Path2D(),new Path2D()];
      var scroll=((scrollDist%5.92)+5.92)%5.92;
      for(var road=0;road<148;road++){
        var reach=176.64/(.79+(road*.04-scroll+5.92)%5.92);
        var stripe=vpY+reach;
        if(stripe>=H)continue;
        var noise=asphalt[road*3],sz=Math.min(1.8,reach*.012);
        var x=vpX+noise*reach*.54;
        var reflection=(Math.sin(t*.81+asphalt[road*3+1])+asphalt[road*3+2])*6;
        tracks[road%2].rect(x,stripe,1+sz*(2+road%9),.45+sz*.59);
        tracks[noise<-.5?2:noise>.5?4:3].rect(vpX-reach*.18+reflection,stripe,2+sz*(4+road%13),.53+sz*.43);
      }
      var palette=isGreenLamp?mossRuts:sodiumRuts;
      for(var pass=0;pass<tracks.length;pass++){
        sctx.fillStyle=palette[pass];sctx.fill(tracks[pass]);
      }

      // Draw alley bays far -> near
      for (var b = 5; b >= 0; b--) {
        var zFar = (b + 1) * bayLen - frac + 0.5;
        var zNear = b * bayLen - frac + 0.5;
        if (zFar <= 0.6) continue;
        if (zNear < 0.52) zNear = 0.52;

        var worldIdx = baseBay + b;
        var fog = HA.clamp(1.0 - (zNear / 22), 0.14, 1.0);

        // Wall corners (left & right)
        var lFarT = proj(-1, -1.05, zFar), lFarB = proj(-1, 0.92, zFar);
        var lNearT = proj(-1, -1.05, zNear), lNearB = proj(-1, 0.92, zNear);
        var rFarT = proj(1, -1.05, zFar), rFarB = proj(1, 0.92, zFar);
        var rNearT = proj(1, -1.05, zNear), rNearB = proj(1, 0.92, zNear);

        // Left concrete wall quad clipped + textured
        sctx.save();
        sctx.beginPath();
        sctx.moveTo(lNearT.x, lNearT.y);
        sctx.lineTo(lFarT.x, lFarT.y);
        sctx.lineTo(lFarB.x, lFarB.y);
        sctx.lineTo(lNearB.x, lNearB.y);
        sctx.closePath();
        sctx.clip();
        var lMinX = Math.min(lNearT.x, lFarT.x);
        var lMaxX = Math.max(lNearT.x, lFarT.x);
        var lMinY = Math.min(lNearT.y, lFarT.y);
        var lMaxY = Math.max(lNearB.y, lFarB.y);
        sctx.drawImage(assets.wallLeft, lMinX, lMinY, Math.max(1, lMaxX - lMinX), Math.max(1, lMaxY - lMinY));

        // Warung closed wooden shutter on alternating left bays
        if ((Math.abs(worldIdx) % 2) === 0) {
          var sw = (lMaxX - lMinX) * 0.58;
          var sh = (lMaxY - lMinY) * 0.64;
          var sx = lMinX + (lMaxX - lMinX) * 0.22;
          var sy = lMaxY - sh;
          sctx.drawImage(assets.shutter, sx, sy, Math.max(1, sw), Math.max(1, sh));

          // Anomaly #4: Eyes peering from cracked shutter!
          if (!lookingBack && state.activeBlockAnom === 'eyes' && b === 2) {
            sctx.fillStyle = '#030304';
            sctx.fillRect(sx + sw * 0.72, sy + sh * 0.14, Math.max(2, sw * 0.16), sh * 0.72);
            sctx.fillStyle = '#f2f0d4';
            sctx.fillRect(sx + sw * 0.76, sy + sh * 0.34, 2, 1);
            sctx.fillRect(sx + sw * 0.82, sy + sh * 0.34, 2, 1);
          }
          // Anomaly #9: Warm eerie pelog glow leaking under shutter
          if (!lookingBack && state.activeBlockAnom === 'gamelan' && b === 2) {
            sctx.fillStyle = 'rgba(218, 178, 72, 0.85)';
            sctx.fillRect(sx + 1, lMaxY - 3, Math.max(4, sw - 2), 3);
          }
        }

        // Anomaly #12: White chalk "pulang" scrawl on left wall
        if (!lookingBack && state.activeBlockAnom === 'chalk' && b === 1) {
          sctx.fillStyle = 'rgba(232, 234, 228, 0.75)';
          sctx.font = 'bold 9px monospace';
          sctx.fillText('pulang', lMinX + (lMaxX - lMinX) * 0.25, (lMinY + lMaxY) * 0.52);
        }

        // Anomaly #7: Dark crimson drips down wall under zinc roof
        if (isBlood) {
          sctx.fillStyle = 'rgba(135, 14, 18, 0.62)';
          for (var dx = 0; dx < 5; dx++) {
            var rx = lMinX + ((dx + 0.3) / 5) * (lMaxX - lMinX);
            sctx.fillRect(rx, lMinY, 2, (lMaxY - lMinY) * (0.35 + (dx % 3) * 0.18));
          }
        }

        // Depth fog darkening on left wall
        sctx.fillStyle = 'rgba(4, 6, 8, ' + (1 - fog) * 0.82 + ')';
        sctx.fillRect(lMinX, lMinY, lMaxX - lMinX + 1, lMaxY - lMinY + 1);
        sctx.restore();

        // Right concrete wall quad clipped + textured
        sctx.save();
        sctx.beginPath();
        sctx.moveTo(rNearT.x, rNearT.y);
        sctx.lineTo(rFarT.x, rFarT.y);
        sctx.lineTo(rFarB.x, rFarB.y);
        sctx.lineTo(rNearB.x, rNearB.y);
        sctx.closePath();
        sctx.clip();
        var rMinX = Math.min(rNearT.x, rFarT.x);
        var rMaxX = Math.max(rNearT.x, rFarT.x);
        var rMinY = Math.min(rNearT.y, rFarT.y);
        var rMaxY = Math.max(rNearB.y, rFarB.y);
        sctx.drawImage(assets.wallRight, rMinX, rMinY, Math.max(1, rMaxX - rMinX), Math.max(1, rMaxY - rMinY));

        // Blue-white RT/RW enamel Gang plaque on right wall every 3 bays (weathered damp albedo)
        if ((Math.abs(worldIdx) % 3) === 1 && b <= 2) {
          var pw = Math.max(4, (rMaxX - rMinX) * 0.28);
          var ph = Math.max(4, (rMaxY - rMinY) * 0.11);
          var px = rMinX + (rMaxX - rMinX) * 0.34;
          var py = rMinY + (rMaxY - rMinY) * 0.30;
          sctx.fillStyle = '#6c7370';
          sctx.fillRect(px, py, pw, ph);
          sctx.fillStyle = '#1b3a5e';
          sctx.fillRect(px + 1, py + 1, Math.max(1, pw - 2), Math.max(2, ph * 0.44));
        }

        // Paper flyer ("DIKONTRAKKAN" or crimson smeared during 'poster' anomaly)
        if ((Math.abs(worldIdx) % 3) === 2 && b <= 2) {
          var fw = Math.max(4, (rMaxX - rMinX) * 0.22);
          var fh = Math.max(5, (rMaxY - rMinY) * 0.16);
          var fx = rMinX + (rMaxX - rMinX) * 0.38;
          var fy = rMinY + (rMaxY - rMinY) * 0.37;
          sctx.drawImage(assets.rental[state.activeBlockAnom==='poster'?1:0],fx,fy,fw,fh);
          if (state.activeBlockAnom === 'poster') {
            sctx.fillStyle = '#4a080a';
            sctx.fillRect(fx + 1, fy + fh, 2, fh * 0.4);
          }
        }

        if (isBlood) {
          sctx.fillStyle = 'rgba(88, 23, 20, 0.68)';
          for (var dx2 = 0; dx2 < 4; dx2++) {
            var rx2 = rMinX + ((dx2 + 0.4) / 4) * (rMaxX - rMinX);
            sctx.fillRect(rx2, rMinY, 2, (rMaxY - rMinY) * (0.3 + (dx2 % 2) * 0.25));
          }
        }

        sctx.fillStyle = 'rgba(4, 6, 8, ' + (1 - fog) * 0.82 + ')';
        sctx.fillRect(rMinX, rMinY, rMaxX - rMinX + 1, rMaxY - rMinY + 1);
        sctx.restore();

        if(b<3){
          // Recessed storm runnels follow the wall vanishing point.
          for(let side=-1;side<=1;side+=2){
            const base=side<0?lNearB:rNearB,tip=side<0?lFarB:rFarB;
            sctx.beginPath();sctx.moveTo(base.x,base.y);sctx.lineTo(tip.x,tip.y);
            sctx.lineTo(tip.x-side*tip.s*.068,tip.y);sctx.lineTo(base.x-side*base.s*.068,base.y);
            sctx.fillStyle='#080c0ec9';sctx.fill();
            sctx.strokeStyle='#938c7275';sctx.lineWidth=.9;sctx.beginPath();
            sctx.moveTo(tip.x-side*tip.s*.068,tip.y);sctx.lineTo(base.x-side*base.s*.068,base.y);sctx.stroke();
            for(let grate=0;grate<4;grate++){
              const z=zFar-1.15-grate*.1;if(z<.75)continue;
              const rim=proj(side,.92,z);
              sctx.fillStyle='#58554d';sctx.fillRect(rim.x-(side>0?rim.s*.07:0),rim.y,rim.s*.07,Math.max(1,rim.s*.008));
            }
          }
        }

        if(!lookingBack && b<3){
          var block=proj(.985,-.18,Math.max(.6,zFar-1.45));
          var number=(Math.abs(worldIdx)*2+2)%100;
          var echo=state.neighbors;
          if(echo?.last&&echo.ripple>state.elapsed && (worldIdx+echo.phase)%2===0){
            number=echo.last.no;
            sctx.save();
            sctx.translate(block.x,block.y);
            sctx.strokeStyle='#362920';sctx.lineWidth=1.5;
            for(var stain=0;stain<5;stain++){
              var l=block.s*.004;
              sctx.beginPath();sctx.moveTo((stain-2)*4*l,0);
              sctx.lineTo((stain-2)*5*l,(15+Math.sin(echo.phase+stain)*8)*l);sctx.stroke();
            }
            sctx.restore();
          }
          var entrance=state.neighbors?.visit;
          if(entrance&&!state.torchOn&&entrance.number%2)number=entrance.number;
          sctx.save();sctx.translate(block.x,block.y);
          sctx.transform(block.s*.005,-block.s*.0008,0,block.s*.006,0,0);
          sctx.fillStyle='#161712';sctx.fillRect(-22,-13,44,25);
          sctx.fillStyle='#9e9880';sctx.fillRect(-21,-12,42,22);
          sctx.fillStyle='#212729';sctx.font='bold 20px monospace';
          sctx.fillText(String(number).padStart(2,'0'),-13,6);
          sctx.restore();
        }

        // Missing-person flyer curls at the foot of the drainpipe.
        if(Math.abs(worldIdx)%4===0 && b<2) {
          var notice=proj(.986,-.22,Math.max(.52,zFar-2.1));
          sctx.save();sctx.translate(notice.x,notice.y);
          sctx.transform(notice.s*.0028,notice.s*-.00058,0,notice.s*.005,0,0);
          sctx.rotate(-.08);sctx.fillStyle='#181511';sctx.fillRect(-19,-27,44,65);
          sctx.fillStyle='#a4987a';sctx.fillRect(-21,-29,44,64);
          sctx.fillStyle='#5a190f';sctx.font='bold 10px serif';sctx.fillText('HILANG',-20,-18);
          sctx.fillStyle='#3b352b';sctx.fillRect(-14,-15,30,34);
          sctx.drawImage(assets.portraits.old_woman[0],-14,-15,30,34);
          for(var row=0;row<3;row++)sctx.fillRect(-15,22+row*3,27+row*3,1.5);
          sctx.restore();
        }

        // Wall base curbside gutter line (got beton)
        sctx.strokeStyle = 'rgba(10, 12, 14, 0.85)';
        sctx.lineWidth = 2;
        sctx.beginPath();
        sctx.moveTo(lNearB.x, lNearB.y); sctx.lineTo(lFarB.x, lFarB.y);
        sctx.moveTo(rNearB.x, rNearB.y); sctx.lineTo(rFarB.x, rFarB.y);
        sctx.stroke();
        if(b<3&&worldIdx%2!==0&&zFar>2.25){
          const pot=proj(-.90,.92,zFar-1.86);
          sctx.drawImage(assets.taro,pot.x-pot.s*.235,pot.y-pot.s*.62,pot.s*.47,pot.s*.64);
        }

        // Corrugated rusted tin roof eaves (kanopi seng) jutting slightly over alley
        var lRoofIn = proj(-0.68, -1.02, zNear), lRoofInF = proj(-0.68, -1.02, zFar);
        var rRoofIn = proj(0.68, -1.02, zNear), rRoofInF = proj(0.68, -1.02, zFar);
        sctx.fillStyle = '#1f2328';
        sctx.beginPath();
        sctx.moveTo(lNearT.x, lNearT.y); sctx.lineTo(lRoofIn.x, lRoofIn.y);
        sctx.lineTo(lRoofInF.x, lRoofInF.y); sctx.lineTo(lFarT.x, lFarT.y);
        sctx.closePath(); sctx.fill();

        sctx.beginPath();
        sctx.moveTo(rNearT.x, rNearT.y); sctx.lineTo(rRoofIn.x, rRoofIn.y);
        sctx.lineTo(rRoofInF.x, rRoofInF.y); sctx.lineTo(rFarT.x, rFarT.y);
        sctx.closePath(); sctx.fill();

        // Timber shutters recessed into the walls. A long, nearly closed slit of tungsten light.
        var edge = worldIdx%2 ? 1 : -1;
        if (b < 4) {
          var entry=(worldIdx+1)*bayLen-scrollDist+.5;
          if(entry>1.1) {
            var startZ=Math.max(.6,entry-2.45),endZ=Math.max(.88,entry-.18);
            function facade(u,v) { return proj(edge*.985,v,startZ+(endZ-startZ)*u); }
            function panel(u1,y1,u2,y2,col){
              var a=facade(u1,y1),c=facade(u2,y1),d=facade(u2,y2),e=facade(u1,y2);
              sctx.fillStyle=col;sctx.beginPath();sctx.moveTo(a.x,a.y);sctx.lineTo(c.x,c.y);
              sctx.lineTo(d.x,d.y);sctx.lineTo(e.x,e.y);sctx.closePath();sctx.fill();
            }
            var windowLit=Math.abs(worldIdx)%3!==2;
            panel(0,-.64,1,.48,'#0b0d0e');
            panel(.04,-.59,.96,.42,windowLit?'#81553a':'#243034');
            for(var slat=0;slat<8;slat++){
              var sy=-.57+slat*.117;
              if(slat===4&&windowLit)continue;
              panel(.04,sy,.96,sy+.105,slat%2?'#292624':'#1e1d1c');
              panel(.04,sy+.08,.96,sy+.104,'#141617');
            }
            panel(.48,-.59,.54,.45,'#0f1214');
            panel(.0,.46,1,.52,'#544e46');
            if(windowLit) {
              panel(.04,-.1,.96,-.055,'#d79551');
              if(state.dist>20&&Math.sin(t*.9+worldIdx)>.28) {
                var shift=.23+.16*Math.sin(t*.28);
                panel(shift,-.11,shift+.23,-.02,'#070607');
                panel(shift+.07,-.085,shift+.09,-.07,'#d8cfb0');
              }
            }
          }
          // Downpipe, retaining rings and seams on the metal canopy.
          var top=proj(-edge*.965,-1,zFar),bottom=proj(-edge*.965,.92,zFar);
          sctx.fillStyle='#111417';sctx.fillRect(top.x-6/zFar,top.y,12/zFar,bottom.y-top.y);
          sctx.fillStyle='#6c6a5c';sctx.fillRect(top.x-4/zFar,top.y,2/zFar,bottom.y-top.y);
          for(var ring=0;ring<3;ring++) {
            sctx.fillStyle='#3d3e3b';sctx.fillRect(top.x-8/zFar,top.y+(bottom.y-top.y)*(.14+ring*.33),16/zFar,3/zFar);
          }
          for(var seam=0;seam<13;seam++){
            var sz=zFar-seam*(zFar-zNear)/13;
            var sn=proj(-edge,-1.05,sz),sf=proj(-edge*.68,-1.02,sz);
            sctx.strokeStyle=seam%2?'#3a4145':'#0d1014';sctx.lineWidth=.84;
            sctx.beginPath();sctx.moveTo(sn.x,sn.y);sctx.lineTo(sf.x,sf.y);sctx.stroke();
          }
          for(var cable=0;cable<4;cable++){
            var near=proj(edge*(.60+cable*.045),-.84+cable*.06,zNear);
            var far=proj(edge*(.60+cable*.045),-.84+cable*.06,zFar);
            sctx.strokeStyle='#07080b';sctx.lineWidth=Math.max(.5,1.35/zNear);
            sctx.beginPath();sctx.moveTo(near.x,near.y);
            sctx.quadraticCurveTo((near.x+far.x)/2,(near.y+far.y)/2+(25+cable*4)/zNear,far.x,far.y);sctx.stroke();
          }
        }

        // Sagging black PLN electric cables overhead every bay
        var cableSway = Math.sin(t * 1.8 + worldIdx) * 2.2;
        sctx.strokeStyle = 'rgba(8, 9, 12, 0.92)';
        sctx.lineWidth = Math.max(1, 2.2 / Math.max(1, zNear * 0.45));
        sctx.beginPath();
        sctx.moveTo(lFarT.x, lFarT.y + 3);
        sctx.quadraticCurveTo(vpX, (lFarT.y + rFarT.y) * 0.5 + 10 + cableSway, rFarT.x, rFarT.y + 3);
        sctx.stroke();

        // A fleet folded from the missing photograph. After the ferry there is only wet paper.
        var boatZ=zFar-1.9+.13*Math.sin(t*.7+worldIdx);
        if(Math.abs(worldIdx)%3===1&&boatZ>.76&&boatZ<8){
          var boat=proj((worldIdx%2?.46:-.46)+Math.sin(t*.8)*.04,.89,boatZ);
          sctx.save();sctx.translate(boat.x,boat.y);
          sctx.scale(boat.s*.009,boat.s*.009);
          sctx.rotate(.09*Math.sin(t*1.8+worldIdx));
          sctx.fillStyle='#0b1116';sctx.beginPath();sctx.ellipse(0,2,16,3,0,0,6.29);sctx.fill();
          sctx.strokeStyle='#6f777266';sctx.lineWidth=.9;
          sctx.beginPath();sctx.ellipse(0,2,18+Math.sin(t*2)*3,4,0,0,6.29);sctx.stroke();
          if(state.chapter?.saved)sctx.scale(1,.18);
          sctx.fillStyle='#afa48a';sctx.beginPath();sctx.moveTo(-8,-3);sctx.lineTo(1,-15);sctx.lineTo(7,-3);sctx.fill();
          sctx.fillStyle=isBlood?'#712e29':'#605e56';sctx.beginPath();sctx.moveTo(1,-15);sctx.lineTo(1,-4);sctx.lineTo(9,-3);sctx.fill();
          sctx.fillStyle='#c3bb9f';sctx.beginPath();sctx.moveTo(-16,-8);sctx.lineTo(-9,1);sctx.lineTo(9,1);sctx.lineTo(16,-7);sctx.lineTo(0,-4);sctx.fill();
          sctx.fillStyle='#302421';sctx.fillRect(-7,-3,5,1);sctx.fillRect(-7,-1,9,.6);
          sctx.restore();
        }

        // SODIUM STREETLAMPS + SPECULAR WET PUDDLE REFLECTIONS (every 3rd bay)
        var isLampBay = ((Math.abs(worldIdx) % 3) === 0);
        if (isLampBay) {
          var zLamp = (zNear + zFar) * 0.5;
          var lampSide = (Math.abs(worldIdx) % 6 === 0) ? -1 : 1;
          var lp = proj(lampSide * 0.62, -0.82, zLamp);
          var wallMount = proj(lampSide * 0.98, -0.78, zLamp);

          var lampFlicker = 0.88 + Math.sin(t * 21 + worldIdx) * 0.08;
          if (state.stalkerPhase === 'hunt_warn' && b <= 2) {
            lampFlicker = Math.sin(t * 42) > 0.2 ? 0.82 : 0.14;
          }

          // Lamp bracket pole
          sctx.strokeStyle = '#2a2d32';
          sctx.lineWidth = Math.max(1, 2.5 / Math.max(1, zLamp * 0.35));
          sctx.beginPath();
          sctx.moveTo(wallMount.x, wallMount.y);
          sctx.lineTo(lp.x, lp.y);
          sctx.stroke();

          // Conical volumetric sodium (or keramat green) light halo — smooth radial falloff, ZERO square boxes!
          var haloR = HA.clamp(190 / zLamp, 16, 86);
          sctx.save();
          sctx.globalCompositeOperation = 'lighter';
          var hGrad = sctx.createRadialGradient(lp.x, lp.y, 1, lp.x, lp.y, haloR);
          if (isGreenLamp) {
            hGrad.addColorStop(0, 'rgba(220, 255, 228, ' + (0.95 * lampFlicker) + ')');
            hGrad.addColorStop(0.22, 'rgba(84, 224, 132, ' + (0.52 * lampFlicker) + ')');
            hGrad.addColorStop(0.58, 'rgba(26, 96, 52, ' + (0.18 * lampFlicker) + ')');
            hGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          } else {
            hGrad.addColorStop(0, 'rgba(255, 244, 200, ' + (0.96 * lampFlicker) + ')');
            hGrad.addColorStop(0.22, 'rgba(242, 178, 76, ' + (0.54 * lampFlicker) + ')');
            hGrad.addColorStop(0.58, 'rgba(116, 68, 22, ' + (0.18 * lampFlicker) + ')');
            hGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          }
          sctx.fillStyle = hGrad;
          sctx.beginPath();
          sctx.arc(lp.x, lp.y, haloR, 0, Math.PI * 2);
          sctx.fill();

          // Long reflection follows each moving lamp. Irregular ripples fragment its lower edge.
          for(var glint=0;glint<52;glint++) {
            var shimmer=Math.sin(glint*22.38+t*.66);
            var litPoint=proj(lampSide*(.46+.13*shimmer),.90,Math.max(.55,zLamp-glint*.046));
            sctx.fillStyle=isGreenLamp?'rgba(118,207,135,.2)':'rgba(225,179,115,'+((.13+.12*shimmer)*Math.min(1,4/zLamp))+')';
            sctx.fillRect(litPoint.x,litPoint.y,Math.max(1,litPoint.s*(.06+.08*Math.abs(shimmer))),.7);
          }

          // Wet Asphalt Specular Puddle Reflection directly underneath the streetlamp!
          var pud = proj(lampSide * 0.16, 0.90, zLamp);
          var pudW = HA.clamp(98 / zLamp, 12, 66);
          var pudH = HA.clamp(34 / zLamp, 5, 24);
          var pGrad = sctx.createRadialGradient(0, 0, 1, 0, 0, pudW);
          if (isGreenLamp) {
            pGrad.addColorStop(0, 'rgba(130, 248, 162, ' + (0.48 * lampFlicker) + ')');
            pGrad.addColorStop(0.48, 'rgba(42, 134, 72, ' + (0.20 * lampFlicker) + ')');
            pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          } else {
            pGrad.addColorStop(0, 'rgba(252, 204, 114, ' + (0.46 * lampFlicker) + ')');
            pGrad.addColorStop(0.48, 'rgba(148, 96, 36, ' + (0.18 * lampFlicker) + ')');
            pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          }
          sctx.save();
          sctx.translate(pud.x, pud.y);
          sctx.scale(1, pudH / Math.max(1, pudW));
          sctx.fillStyle = pGrad;
          sctx.beginPath();
          sctx.arc(0, 0, pudW, 0, Math.PI * 2);
          sctx.fill();
          // Soft elongated wet-asphalt specular shimmer (feathered ellipse, zero hard rect!)
          var shGrad = sctx.createRadialGradient(0, 0, 1, 0, 0, pudW * 0.42);
          shGrad.addColorStop(0, isGreenLamp
            ? ('rgba(155, 250, 185, ' + (0.34 * lampFlicker) + ')')
            : ('rgba(255, 224, 148, ' + (0.32 * lampFlicker) + ')'));
          shGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          sctx.fillStyle = shGrad;
          sctx.beginPath();
          sctx.ellipse(0, pudW * 0.08, pudW * 0.22, pudW * 0.45, 0, 0, Math.PI * 2);
          sctx.fill();
          // Raindrop ripple ring inside puddle
          var ripplePhase = t * 1.8 + worldIdx * 0.7;
          var rip = ripplePhase - Math.floor(ripplePhase);
          sctx.strokeStyle = 'rgba(255, 232, 180, ' + ((1 - rip) * 0.32) + ')';
          sctx.lineWidth = 1;
          sctx.beginPath();
          sctx.arc(Math.sin(worldIdx) * 8, 0, rip * pudW * 0.45, 0, Math.PI * 2);
          sctx.stroke();
          sctx.restore();
          sctx.restore();
        }

        // Hanging Jemuran Laundry Line (every 4th bay, violent sway + palm print during 'laundry' anomaly)
        if ((Math.abs(worldIdx) % 4) === 2 && b >= 1 && b <= 3) {
          var zLaun = (zNear + zFar) * 0.5;
          var lcL = proj(-0.92, -0.58, zLaun);
          var lcR = proj(0.92, -0.58, zLaun);
          var isAnomLaun = (state.activeBlockAnom === 'laundry' && !lookingBack);
          var sway = Math.sin(t * (isAnomLaun ? 8.5 : 1.9) + worldIdx) * (isAnomLaun ? 8 : 2);
          sctx.strokeStyle = '#20242a';
          sctx.lineWidth = 1;
          sctx.beginPath();
          sctx.moveTo(lcL.x, lcL.y);
          sctx.lineTo(lcR.x, lcR.y);
          sctx.stroke();

          var clothW = (lcR.x - lcL.x) * 0.30;
          var clothH = clothW * 1.25;
          var clothX = (lcL.x + lcR.x) * 0.5 - clothW * 0.5;
          sctx.save();
          sctx.transform(1,0,sway/clothH,1,clothX,lcL.y);
          for(var pleat=0;pleat<22;pleat++) {
            var tone=Math.round((41+fog*26)*(1+.27*Math.sin(pleat*1.41)));
            sctx.fillStyle='rgb('+tone+','+(tone+2)+','+(tone+4)+')';
            sctx.fillRect(pleat*clothW/22,0,clothW/22+.35,clothH*(.97+.025*Math.sin(pleat*.51)));
          }
          sctx.fillStyle='#27231f';sctx.fillRect(1,-1,2,4);sctx.fillRect(clothW-3,-1,2,4);
          sctx.restore();
          if (isAnomLaun) {
            sctx.fillStyle = 'rgba(138, 18, 22, ' + (0.45 + fog * 0.4) + ')';
            sctx.fillRect(clothX + clothW * 0.35 + sway * 0.4, lcL.y + clothH * 0.38, Math.max(3, clothW * 0.28), Math.max(4, clothH * 0.25));
          }
        }

        // The same bowl stays hot after each turn. Anchor the cart to a fixed shopfront.
        var zBak = state.gang * BLOCK_LEN + 12 - state.dist;
        if (!lookingBack && state.activeBlockAnom === 'bakso' && zBak>=zNear && zBak<zFar) {
          var bp = proj(.63,.9,zBak);
          sctx.save();sctx.translate(bp.x,bp.y);sctx.scale(bp.s*.011,bp.s*.011);
          sctx.fillStyle='#08090b';sctx.beginPath();sctx.ellipse(0,0,51,6,0,0,Math.PI*2);sctx.fill();
          sctx.fillStyle='#5f301f';sctx.fillRect(-31,-86,62,70);
          var glass=sctx.createLinearGradient(-24,-76,25,-38);
          glass.addColorStop(0,'#19252d');glass.addColorStop(.6,'#62726d');glass.addColorStop(1,'#202625');
          sctx.fillStyle=glass;sctx.fillRect(-26,-80,52,37);
          sctx.fillStyle='#261812';sctx.fillRect(-37,-88,74,7);sctx.fillRect(-32,-46,81,5);sctx.fillRect(-2,-81,4,40);
          sctx.fillStyle='#c6bd96';sctx.font='bold 11px serif';sctx.fillText('BAKSO',-21,-61);
          sctx.beginPath();sctx.ellipse(13,-48,10,6,0,0,Math.PI);sctx.fill();
          for(var plume=0;plume<8;plume++){
            sctx.strokeStyle='#e8dfc533';sctx.beginPath();sctx.moveTo(11+plume,-50);
            sctx.quadraticCurveTo(4+plume,-62,16+Math.sin(t*2+plume)*6,-74);sctx.stroke();
          }
          sctx.strokeStyle='#121416';sctx.lineWidth=4;sctx.beginPath();sctx.arc(-13,-16,16,0,Math.PI*2);sctx.stroke();
          sctx.lineWidth=1;sctx.strokeStyle='#918575';
          for(var spoke=0;spoke<14;spoke++){
            sctx.beginPath();sctx.moveTo(-13,-16);sctx.lineTo(-13+15*Math.cos(spoke*.45),-16+15*Math.sin(spoke*.45));sctx.stroke();
          }
          sctx.fillStyle='#2d211a';sctx.fillRect(22,-16,5,17);sctx.restore();
        }
      }
    }

    // 4. HARMLESS FAKE-OUTS: HANGING NEIGHBOR RAINCOAT & DARTING STRAY CAT
    if (!lookingBack) {
      for (var c = 0; c < state.coatSpots.length; c++) {
        var zCoat = state.coatSpots[c] - state.dist;
        if (zCoat > 1.8 && zCoat < 16) {
          var cp = proj(0.68, 0.82, zCoat);
          var ch = HA.clamp(135 / zCoat, 16, 86);
          var cw = ch * 0.36;
          // A damp, empty hood on a bamboo peg. Size follows the same depth as the doorway.
          sctx.save();sctx.translate(cp.x,cp.y-ch);sctx.scale(cw/24,cw/24);
          sctx.lineCap='round';
          sctx.strokeStyle='#161411';sctx.lineWidth=2.1;
          sctx.beginPath();sctx.moveTo(-4,-6);sctx.lineTo(20,-3);sctx.stroke();
          sctx.strokeStyle='#776048';sctx.lineWidth=.6;sctx.stroke();
          var oilskin=sctx.createLinearGradient(-11,0,12,1);
          oilskin.addColorStop(0,'#090a09');oilskin.addColorStop(.18,'#343125');
          oilskin.addColorStop(.4,'#161513');oilskin.addColorStop(.53,'#29261c');
          oilskin.addColorStop(.66,'#12110e');oilskin.addColorStop(.87,'#383326');oilskin.addColorStop(1,'#10100d');
          sctx.fillStyle=oilskin;sctx.beginPath();sctx.moveTo(1,-5);
          sctx.bezierCurveTo(7,5,10,0,11,11);sctx.lineTo(13,38);
          sctx.lineTo(9,39);sctx.lineTo(8,22);sctx.lineTo(10,52);
          sctx.quadraticCurveTo(4,55,2,53);sctx.lineTo(-1,40);sctx.lineTo(-2,55);
          sctx.lineTo(-11,53);sctx.lineTo(-7,20);sctx.lineTo(-10,36);sctx.lineTo(-14,35);
          sctx.lineTo(-10,8);sctx.quadraticCurveTo(-10,4,1,-5);sctx.fill();
          sctx.fillStyle='#12110e';sctx.beginPath();sctx.moveTo(1,-6);
          sctx.bezierCurveTo(-6,-5,-8,8,-3,10);sctx.quadraticCurveTo(8,9,1,-6);sctx.fill();
          sctx.strokeStyle='#3a3226';sctx.lineWidth=.68;sctx.stroke();
          sctx.fillStyle='#080909';sctx.beginPath();sctx.moveTo(1,-4);
          sctx.quadraticCurveTo(-4,0,-4,7);sctx.quadraticCurveTo(1,10,3,5);sctx.fill();
          sctx.beginPath();sctx.moveTo(-8,6);sctx.lineTo(-11,27);sctx.moveTo(6,5);sctx.lineTo(10,13);
          sctx.moveTo(-5,12);sctx.lineTo(-7,23);sctx.moveTo(0,13);sctx.lineTo(1,32);sctx.stroke();
          for(var stud=15;stud<42;stud+=7){sctx.fillStyle='#907554';sctx.fillRect(1,stud,.8,.8)}
          sctx.restore();
        }
      }

      if (state.fakeCat) {
        var catP = proj(state.fakeCat.x, 0.88, state.fakeCat.zDist);
        var catS = HA.clamp(38 / state.fakeCat.zDist, 6, 22);
        sctx.save();sctx.translate(catP.x,catP.y);sctx.scale(catS*.06,catS*.06);
        sctx.fillStyle='#060809';sctx.strokeStyle='#07080a';sctx.lineCap='round';
        var stride=Math.sin(t*18);
        sctx.beginPath();sctx.ellipse(0,-6,9,3.6,0,0,Math.PI*2);sctx.fill();
        sctx.beginPath();sctx.moveTo(5,-7);sctx.lineTo(6,-14);sctx.lineTo(8,-11);sctx.lineTo(11,-14);sctx.lineTo(12,-8);sctx.lineTo(9,-6);sctx.fill();
        sctx.lineWidth=1.6;
        for(var paw=0;paw<4;paw++){
          var hip=paw<2?-6:6;sctx.beginPath();sctx.moveTo(hip,-6);sctx.lineTo(hip+stride*(paw%2?4:-4),0);sctx.stroke();
        }
        sctx.beginPath();sctx.moveTo(-7,-6);sctx.quadraticCurveTo(-16,-8,-12,-15+stride);sctx.stroke();
        sctx.fillStyle='#c8db94';sctx.fillRect(10,-10,1.5,1);sctx.restore();
      }
    }

    // 5. MULTI-FRAME FULL-HEIGHT UNCANNY ENTITIES (6 FPS 2-FRAME STUTTER!)
    var animFrame = (Math.floor(t * 6) & 1); // 6 FPS uncanny stop-motion stutter!

    // Helper: Draws a full-height standing Indonesian apparition with grounded body + wet puddle reflection
    function drawStandingEntity(arch, footX, footY, totalH, alpha, pursuitPhase, front) {
      var spList = assets.portraits[arch] || assets.portraits.shadow;
      var sp = spList[animFrame];
      var isPocong = arch === 'pocong';
      var bodyW = totalH * (isPocong ? 0.28 : 0.34);

      sctx.save();
      sctx.globalAlpha = alpha;

      // Ground contact shadow + faint inverted wet-asphalt reflection
      sctx.fillStyle = 'rgba(0, 0, 0, 0.74)';
      sctx.beginPath();
      sctx.ellipse(footX, footY, bodyW * 0.68, Math.max(3, bodyW * 0.18), 0, 0, Math.PI * 2);
      sctx.fill();

      var refGrad = sctx.createLinearGradient(0, footY, 0, footY + totalH * 0.38);
      refGrad.addColorStop(0, isPocong ? 'rgba(155, 148, 128, 0.22)' : 'rgba(6, 7, 10, 0.44)');
      refGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sctx.fillStyle = refGrad;
      sctx.fillRect(footX - bodyW * 0.34, footY + 1, bodyW * 0.68, totalH * 0.36);

      if (isPocong) {
        // His ankles stay tied against the asphalt. The white knot turns toward
        // the beam before he springs. Holding breath only works in the dark.
        var danger=front && state.torchOn ? HA.clamp((7-front.zDist)/3.1,0,1) : 0;
        var loose=front && !state.torchOn ? HA.clamp(front.calmTime/1.65,0,1) : 0;
        var lean=front && state.torchOn ? HA.clamp(state.panX,-1,1)*(.6+.4*danger) : 0;
        var dip=steadyAlley.matches||window.NightOptions?.still?0:danger*6+loose*12;
        // Cotton twists under the ties at jaw, wrists and ankles. Side light falls across the folds.
        sctx.save();
        sctx.translate(footX,footY-totalH);
        sctx.scale(totalH/100,totalH/100);
        sctx.translate(0,100);sctx.transform(1,0,-lean*.08,1-dip*.01,0,0);sctx.translate(0,-100);
        var shroud=sctx.createLinearGradient(-14,0,14,0);
        shroud.addColorStop(0,'#302c27');shroud.addColorStop(.25,'#756457');
        shroud.addColorStop(.44,'#796d52');shroud.addColorStop(.54,'#524936');
        shroud.addColorStop(.72,'#494038');shroud.addColorStop(1,'#101112');
        sctx.fillStyle=shroud;
        sctx.beginPath();sctx.moveTo(-3,20);sctx.lineTo(4,20);
        sctx.bezierCurveTo(5,26,18,25,9,53);sctx.quadraticCurveTo(13,67,4,88);
        sctx.lineTo(6,97);sctx.lineTo(1,100);sctx.lineTo(-6,98);sctx.lineTo(-4,88);
        sctx.quadraticCurveTo(-13,72,-9,53);sctx.bezierCurveTo(-18,28,-8,28,-3,20);
        sctx.fill();sctx.clip();
        for(var fold=0;fold<25;fold++){
          var sy=25+fold*2.93+Math.cos(fold*13.26)*2.28;
          sctx.strokeStyle=fold%3?'#150f0c88':'#e6d8b466';
          sctx.lineWidth=.4+Math.sin(fold*6.45)*.32;
          sctx.beginPath();sctx.moveTo(-12,sy-6*Math.sin(fold*.44));
          sctx.quadraticCurveTo(-5,sy+4,10,sy-5);sctx.stroke();
        }
        sctx.lineWidth=1.7;sctx.strokeStyle='#1d1711';
        sctx.beginPath();sctx.moveTo(-10,51);sctx.quadraticCurveTo(0,56,12,51);
        sctx.moveTo(-7,87);sctx.lineTo(7,89);sctx.stroke();
        var wet=sctx.createLinearGradient(0,67,0,100);
        wet.addColorStop(0,'rgba(12,10,9,0)');wet.addColorStop(1,'rgba(10,9,8,.86)');
        sctx.fillStyle=wet;sctx.fillRect(-14,65,28,36);sctx.restore();
        var headH = 32+danger*7;
        var headW = headH * (sp.width / sp.height);
        sctx.save();
        sctx.translate(footX,footY-totalH);
        sctx.scale(totalH/100,totalH/100);
        sctx.translate(lean*7,24+dip*.76);
        sctx.rotate(lean*.39+loose*.58);
        sctx.drawImage(sp,-headW*.5,8-headH,headW,headH);
        // Strained knot and the two frayed ends of the shroud.
        sctx.strokeStyle='#c6ae83';sctx.lineWidth=1.7;
        sctx.beginPath();sctx.moveTo(-8,3);sctx.quadraticCurveTo(1,6-danger*4,8,3);sctx.stroke();
        for(var strand=-1;strand<=1;strand+=2){
          sctx.fillStyle=strand<0?'#917858':'#73624c';
          sctx.beginPath();sctx.moveTo(0,3);
          sctx.quadraticCurveTo(11*strand,5-danger*7, strand*(6+danger*9),18-danger*12);
          sctx.quadraticCurveTo(5*strand,10,0,6);sctx.fill();
        }
        sctx.restore();
      } else {
        var trailing=pursuitPhase!==undefined;
        var reduced=steadyAlley.matches||window.NightOptions?.still;
        var block=trailing?(reduced?Number(state.beamPause>0):state.shieldPose||0):0;
        var tread=trailing?Math.sin(pursuitPhase)*(1-block):0;
        if(trailing){
          // The toes touch the reflected light first, then the weight transfers.
          sctx.save();sctx.translate(footX,footY);sctx.scale(totalH/100,totalH/100);
          for(var leg=-1;leg<=1;leg+=2){
            var free=Math.max(0,tread*leg), sole=-1-free*7,ankle=leg*6;
            sctx.lineWidth=5;sctx.lineCap='round';sctx.strokeStyle='#51483c';
            sctx.beginPath();sctx.moveTo(leg*5,-27);sctx.lineTo(ankle+leg*free*3,-14-free*5);
            sctx.lineTo(ankle,sole-2);sctx.stroke();
            sctx.fillStyle='#736254';sctx.beginPath();sctx.ellipse(ankle,sole,3.2,1.35,.2*leg,0,Math.PI*2);sctx.fill();
            sctx.strokeStyle='rgba(151,178,186,'+(.37*(1-free))+')';sctx.lineWidth=.8;
            sctx.beginPath();sctx.ellipse(ankle,1,5+6*free,1.8,.05,.1,2.9);sctx.stroke();
          }
          sctx.restore();
          footX+=tread*totalH*.016;
          footY-=Math.abs(tread)*totalH*.023;
        }
        // Tall gaunt rain-soaked dark silhouette / torn long dress down to wet asphalt
        var gownGrad = sctx.createLinearGradient(footX, footY - totalH * 0.68, footX, footY);
        gownGrad.addColorStop(0, '#0a0b0e');
        gownGrad.addColorStop(0.65, '#121318');
        gownGrad.addColorStop(1, '#050608');
        sctx.fillStyle = gownGrad;
        sctx.beginPath();
        sctx.translate(footX,footY-totalH);
        sctx.moveTo(-bodyW*.14,totalH*.23);
        var length=trailing?.903:.98;
        sctx.bezierCurveTo(-bodyW*.61,totalH*.25,-bodyW*.19,totalH*.55,-bodyW*.53,totalH*length);
        for (var hem=0;hem<13;hem++)sctx.lineTo(bodyW*(hem/12-.5),totalH*(length+.019*Math.sin(hem*5)-.007*Math.max(0,(hem-6)*tread)));
        sctx.bezierCurveTo(bodyW*.27,totalH*.58,bodyW*.62,totalH*.24,bodyW*.15,totalH*.23);
        sctx.closePath();sctx.fill();
        sctx.save();sctx.scale(totalH/100,totalH/100);
        var drift=trailing?tread:Math.sin(t*2.6);
        for(var fold=-6;fold<=6;fold++){
          sctx.strokeStyle=fold%3?'#232223':'#090a0e';sctx.lineWidth=.8;
          sctx.beginPath();sctx.moveTo(fold,27);sctx.quadraticCurveTo(fold,66,fold*2.5+drift*2,trailing?85:96);sctx.stroke();
        }
        for(var side=-1;side<=1;side+=2){
          var shield=side===1?block:0;
          var grab=trailing?(state.stalkerPhase==='hunt_warn'?1:HA.clamp((5.8-state.stalkerDist)/1.6,0,1)):0;
          var wrist=side*(17+grab*8)+drift*2, end=(71+side*tread*6)*(1-grab)+grab*(36+Math.sin(t*4+side)*3);
          wrist+=(6-wrist)*shield+9*shield*(1-shield);
          end+=(17-end)*shield;
          var elbow=47-12*shield;
          sctx.lineCap='round';sctx.strokeStyle='#242023';sctx.lineWidth=4;
          sctx.beginPath();sctx.moveTo(side*10,30);sctx.lineTo(side*16,elbow);sctx.lineTo(wrist,end);sctx.stroke();
          sctx.strokeStyle='#65594a';sctx.lineWidth=.85;
          for(var nail=0;nail<4;nail++){
            sctx.beginPath();sctx.moveTo(wrist+nail-2,end);sctx.lineTo(wrist+nail*2-4,end+8-16*Math.max(grab,shield)+Math.sin(nail+drift)*2);sctx.stroke();
          }
        }
        sctx.restore();
        sctx.translate(-footX,totalH-footY);
        // Chiaroscuro multi-frame uncanny face & wet hair seamlessly atop tall shoulders
        var pH = totalH * 0.33;
        var pW = pH * (sp.width / sp.height);
        sctx.translate(footX,footY-totalH+pH*.7);
        sctx.rotate((reduced?0:.11*Math.sin(t*1.2))+(trailing?grab*.27-block*.5:0));
        sctx.drawImage(sp,-pW*.5,-pH*.7,pW,pH);
        if(block>.03){
          // The fingers must cross in front of the face, not behind it.
          sctx.scale(totalH/100,totalH/100);sctx.globalAlpha=alpha*block;
          sctx.strokeStyle='#766752';sctx.lineWidth=1.3;sctx.lineCap='round';
          for(var digit=0;digit<4;digit++){
            sctx.beginPath();sctx.moveTo(7,2-digit);
            sctx.quadraticCurveTo(3,-3-digit*1.1,-3,-2-digit*1.7);sctx.stroke();
          }
        }
      }

      sctx.restore();
    }

    // A. Start-screen tall distant silhouette standing beneath wet alley mist
    if (state.mode === 'start') {
      var stVis = (Math.sin(t * 0.7) > 0.25 || state.lightning > 0.2) ? 0.84 : 0.34;
      var stP = proj(0.05, 0.90, 11.2);
      drawStandingEntity('shadow', stP.x, stP.y, 112, stVis);
    }

    // B. Front Alley Hazard (when looking forward)
    if(!lookingBack && state.neighbors?.visit){
      var guest=state.neighbors.visit;
      var changed=!state.torchOn&&guest.number%2;
      var home=windowsAtNight[state.neighbors.index];
      sctx.save();
      sctx.translate(vpX+21,vpY+29);
      sctx.transform(1,-.19,0,1,0,0);
      sctx.fillStyle='#191511';sctx.fillRect(-4,-47,74,144);
      sctx.fillStyle='#050404';sctx.fillRect(0,-40,65,132);
      var gap=changed?28+Math.sin(t*2)*6:13;
      if(changed||Math.sin(t*1.4)>.2){
        var face=assets.portraits.old_woman[Math.floor(t*3)%2];
        sctx.globalAlpha=changed ? .85 : .25;
        if(changed&&guest.copy){
          // The reflected face pulls away from the mask at a different angle.
          sctx.save();
          sctx.translate(14,-12);
          sctx.rotate(Math.sin(t*3)*.21);
          sctx.drawImage(face,-20,-17,42,55);
          sctx.globalAlpha=.4;
          sctx.translate(5+Math.sin(t*4)*4,5);
          sctx.rotate(-.4);
          sctx.drawImage(assets.portraits.shadow[0],-19,-13,44,55);
          sctx.restore();
        }else sctx.drawImage(face,-4,-28,42,55);
        sctx.globalAlpha=1;
      }
      sctx.fillStyle='#463528';sctx.fillRect(gap,-39,66-gap,131);
      for(var slat=gap+2;slat<65;slat+=5){
        sctx.fillStyle='#34261d';sctx.fillRect(slat,-37,1,127);
      }
      if(changed){
        // Fingers bend round the jamb after the number on the door changes.
        for(var digit=0;digit<4;digit++){
          var knuckle=6+digit*5;
          var extension=Math.min(1,guest.time*.8)*(6+4*Math.sin(digit));
          sctx.strokeStyle='#937e68';sctx.lineWidth=3;sctx.lineCap='round';
          sctx.beginPath();sctx.moveTo(gap-5,knuckle+1);
          sctx.quadraticCurveTo(gap+2,knuckle-3,gap+extension,knuckle);sctx.stroke();
        }
      }
      sctx.fillStyle='#b89850';sctx.fillRect(gap+2,18,7,4);
      sctx.fillStyle='#d4c69e';sctx.fillRect(8,-61,44,19);
      sctx.fillStyle='#201915';sctx.font='bold 14px monospace';
      sctx.fillText(String(state.torchOn?home.no:guest.number).padStart(2,'0'),21,-47);
      sctx.restore();
    }
    if (!lookingBack && state.activeFront && !state.activeFront.resolved && state.mode === 'playing') {
      var f = state.activeFront;
      var fz = Math.max(1.8, f.zDist);
      if (f.kind === 'deadend') {
        var bTL = proj(-1.02, -1.04, fz);
        var bBR = proj(1.02, 0.94, fz);
        sctx.drawImage(assets.brick, bTL.x, bTL.y, bBR.x - bTL.x, bBR.y - bTL.y);
        // A door chalked on the wall opens a crack only when the beam is off.
        var wallW = bBR.x - bTL.x;
        var wallH = bBR.y - bTL.y;
        sctx.save();
        sctx.translate(bTL.x + wallW * 0.5, bBR.y);
        sctx.scale(wallW / 80, wallH / 100);
        sctx.strokeStyle = '#afa28b';
        sctx.lineWidth = 1.25;
        sctx.strokeRect(-17, -73, 34, 73);
        sctx.fillStyle = '#ddd4b7';
        sctx.font = 'bold 12px monospace';
        sctx.fillText('07', -7, -53);
        if (!state.torchOn) {
          sctx.fillStyle = '#090907';
          sctx.fillRect(9, -72, 7, 72);
          sctx.fillStyle = '#e8d9bf';
          sctx.fillRect(11, -48, 3, 1.5);
          for (var knuckle = 0; knuckle < 4; knuckle++) {
            sctx.fillRect(5 + knuckle * 0.4, -40 + knuckle * 2.5, 6, 1.5);
          }
        }
        sctx.restore();
      } else if (f.kind === 'wallhead') {
        var whSp = (assets.portraits.kuntilanak || assets.portraits.old_woman)[animFrame];
        var peek=state.torchOn?Math.min(1,Math.max(0,(10-fz)/6)):0;
        var still=steadyAlley.matches||window.NightOptions?.still;
        var lure=still?0:(f.divert||0)/1.1;
        var pull=HA.clamp(f.calmTime/1.65,0,1);
        var hook=proj(-1,-1.05,fz);
        var unit=HA.clamp(hook.s*.026,.55,1.5);
        var whW=34*(whSp.width/whSp.height);
        var whFade=HA.clamp(1-f.calmTime*.55,.15,1);
        sctx.save();sctx.globalAlpha=whFade;
        sctx.translate(hook.x,hook.y);sctx.scale(unit,unit);
        // Her ribs slide over the tin. One hand bears the weight while the other
        // follows the beam, elbow lower than the wrist at the end of the reach.
        var lean=10+peek*8+lure*lure*16-pull*7;
        var bend=10+peek*8-8*pull+6*Math.sin(lure*Math.PI);
        var hand=lean+5+14*lure-6*pull;
        sctx.lineJoin='round';sctx.lineCap='round';
        var gripShadow=sctx.createRadialGradient(-11,-6,2,-11,-6,15);
        gripShadow.addColorStop(0,'#070507eb');gripShadow.addColorStop(1,'#07050700');
        sctx.fillStyle=gripShadow;sctx.fillRect(-26,-21,30,30);
        var cloth=sctx.createLinearGradient(6,-8,-7,10);
        cloth.addColorStop(0,'#0e0e10');cloth.addColorStop(.29,'#574c3e');
        cloth.addColorStop(.54,'#36302a');cloth.addColorStop(.85,'#151416');cloth.addColorStop(1,'#080708');
        sctx.beginPath();sctx.moveTo(-26,-21);
        sctx.bezierCurveTo(-12,-22,lean*.39,-13,lean+1,bend-9);
        sctx.quadraticCurveTo(lean+6,bend+10,lean-8,bend+7);
        sctx.bezierCurveTo(lean*.36,bend+6,-13,6,-26,-21);
        sctx.fillStyle=cloth;sctx.fill();
        sctx.save();sctx.clip();
        for(var fold=0;fold<9;fold++){
          sctx.strokeStyle=fold%2?'#07070973':'#a38a7132';sctx.lineWidth=fold%2?1.5:.7;
          sctx.beginPath();sctx.moveTo(-16,-21+fold*1.4);
          sctx.bezierCurveTo(-6,-8+fold*2.3,lean*.22,bend+fold*1.4-13,lean-3-fold%3*4,bend+fold*.6-5);sctx.stroke();
        }
        sctx.strokeStyle='#aa846461';sctx.lineWidth=1.38;sctx.beginPath();sctx.moveTo(-26,-21);
        sctx.bezierCurveTo(-12,-22,lean*.39,-13,lean+1,bend-9);sctx.stroke();
        sctx.restore();
        function limb(ax,ay,bx,by,width,end,sleeve){
          var dist=Math.hypot(bx-ax,by-ay);
          sctx.save();sctx.translate(ax,ay);sctx.rotate(Math.atan2(ax-bx,by-ay));
          var bone=sctx.createLinearGradient(-width,0,width,0);
          bone.addColorStop(0,'#181214');bone.addColorStop(.33,sleeve?'#302b26':'#4b3930');
          bone.addColorStop(.7,sleeve?'#635343':'#99816a');bone.addColorStop(1,'#211917');
          sctx.fillStyle=bone;sctx.beginPath();sctx.moveTo(-width,0);
          sctx.quadraticCurveTo(0,-width*1.55,width,0);
          sctx.quadraticCurveTo(width*1.25,dist*.26,end,dist);
          sctx.quadraticCurveTo(0,dist+end*1.45,-end,dist);
          sctx.quadraticCurveTo(-width*1.26,dist*.37,-width,0);sctx.fill();
          sctx.strokeStyle='#160f10b5';sctx.lineWidth=.7;sctx.stroke();
          sctx.strokeStyle='#23131b93';sctx.beginPath();sctx.moveTo(width*.2,0);
          sctx.quadraticCurveTo(-width*.45,dist*.21,0,dist-1);sctx.stroke();
          if(sleeve)for(var seam=0;seam<4;seam++){
            sctx.beginPath();sctx.moveTo(-end,dist-seam*2);
            sctx.quadraticCurveTo(0,dist-seam*2+1,end,dist-seam*3);sctx.stroke();
          }
          sctx.restore();
        }
        for(var side=-1;side<=1;side+=2){
          var anchored=side<0;
          var ax=anchored?lean*.14:lean-6,ay=anchored?-4:bend;
          var ex=anchored?-16:lean-1+7*lure,ey=anchored?-12:bend+17-5*lure;
          var wx=anchored?-10:hand,wy=anchored?-5:bend+33-30*lure-13*pull;
          limb(ex,ey,wx,wy,3.35,1.95,false);
          limb(ax,ay,ex,ey,6.1,4,true);
          sctx.save();sctx.translate(wx,wy);sctx.rotate(anchored?-.26:-.28-1.43*lure);
          var palm=sctx.createLinearGradient(-4,0,4,0);
          palm.addColorStop(0,'#22191a');palm.addColorStop(.59,'#856c55');palm.addColorStop(1,'#362723');
          sctx.fillStyle=palm;sctx.beginPath();sctx.moveTo(-2,-1);
          sctx.quadraticCurveTo(-5,4,-3,6);sctx.quadraticCurveTo(0,8,3.5,6);
          sctx.quadraticCurveTo(4,2,2,-1);sctx.fill();
          for(var fi=-1;fi<4;fi++){
            var dx=fi<0?-2.4:(fi-1.5)*1.89;
            var tip=fi<0?7:13-Math.abs(fi-1.4)*1.55+(anchored?-1:2*lure);
            var joint=fi<0?-5:dx*(1.27+(anchored?0:.25*Math.sin(lure*3)));
            sctx.beginPath();sctx.moveTo(dx,fi<0?2:5);
            sctx.quadraticCurveTo(joint,tip-4,joint,tip-2);
            sctx.lineTo(joint+(fi<0?1:-1.3),tip);
            sctx.strokeStyle='#21191a';sctx.lineWidth=2;sctx.stroke();
            sctx.strokeStyle=anchored?'#a58262':'#725844';sctx.lineWidth=1.16;sctx.stroke();
            sctx.beginPath();sctx.moveTo(joint,tip-2);
            sctx.quadraticCurveTo(joint,tip,joint+(fi<0?1.3:-2),tip+.8);
            sctx.strokeStyle='#29191a';sctx.lineWidth=.77;sctx.stroke();
            sctx.fillStyle='#492827';sctx.fillRect(joint-.58,tip-2,1,.8);
          }
          sctx.restore();
        }
        var tilt=peek*.3+(still?0:.06*Math.sin(t*2.8))+lure*.62;
        sctx.translate(lean,bend);sctx.rotate(tilt);
        sctx.drawImage(whSp,-whW*.5,-30,whW,34);
        for(var lock=0;lock<20;lock++){
          var sx=(lock%2?-1:1)*(6+Math.sin(lock*3)*2);
          sctx.lineWidth=lock%4?1.3:.55;sctx.strokeStyle=lock%4?'#080706':'#463a2c';
          sctx.beginPath();sctx.moveTo(sx,-16);
          sctx.bezierCurveTo(sx*1.6,-4,sx*1.42+lure*9,4,sx+lure*19,7+lock*.83);sctx.stroke();
        }
        sctx.restore();
      } else {
        var fp = proj(0.0, 0.91, fz);
        var fh = HA.clamp(290 / fz, 34, 245);
        var fFade = HA.clamp(1.0 - f.calmTime * 0.55, 0.15, 1.0);
        // A little sodium spill catches the cotton after the phone goes dark.
        if(!state.torchOn && f.kind==='pocong'){
          emissiveBoxes.push({x:fp.x-fh*.36,y:fp.y-fh*1.12,w:fh*.72,h:fh*1.16,
            featherY:true,boost:.86*fFade});
        }
        drawStandingEntity(f.archetype || 'pocong', fp.x, fp.y, fh, fFade, undefined, f);
      }
    }

    // C. THE STALKER BEHIND YOU (visible when holding TOLEH BELAKANG!)
    if(state.passage?.active){
      drawFoldingLane(sctx,t,lookingBack);
    }else if(state.parade?.active){
      drawSilentNeighbors(sctx,t,lookingBack);
    }else if (lookingBack && state.mode !== 'start') {
      var sDist = (state.stalkerPhase === 'hunt_pass' || state.stalkerPhase === 'hunt_warn')
        ? 2.4
        : Math.max(2.2, state.stalkerDist-(steadyAlley.matches||window.NightOptions?.still?0:state.beamRecoil||0));
      var arch = sDist < 6.2 ? 'old_woman' : 'shadow';
      var stalkX = state.beamPause>0?0:Math.sin(t * 0.9) * 0.05;
      if(state.torchOn && state.tailMemory>1.5&&!state.beamPause)stalkX+=.29*Math.min(1,state.lookBackHoldTime*2);
      if(state.lookBackHoldTime>1.2 && state.dist>=14 && state.dist<=TOTAL_DIST-12)
        sDist=sDist+(1.65-sDist)*Math.min(1,(state.lookBackHoldTime-1.2)/.95)**2;
      var spPt = proj(stalkX, 0.92, sDist);
      var sh = HA.clamp(310 / sDist, 38, 265);
      var phase=steadyAlley.matches||window.NightOptions?.still?0:(state.dist-sDist)*Math.PI/.74;
      drawStandingEntity(arch, spPt.x, spPt.y, sh, 0.96,phase);
    }

    // Something just passed. Its bare toes point back at us. Each wet mark
    // occupies the tile where the corresponding footfall struck, even as we walk.
    if(!lookingBack&&!state.passage?.active&&!state.parade?.active&&state.wetTracks?.length){
      for(var mark of state.wetTracks){
        var age=t-mark.at,range=mark.z-state.dist;
        if(age>=5||age<0||range<.7||range>5)continue;
        var point=proj(.12+mark.side*.16,.93,range);
        if(!state.torchOn&&age<3){
          var glow=point.s*.26;
          emissiveBoxes.push({x:point.x-glow,y:point.y-glow*.74,w:2*glow,h:glow*1.48,
            featherY:true,boost:.24*(1-age/3)});
        }
        var quiet=steadyAlley.matches||window.NightOptions?.still;
        var ripple=quiet?1:Math.min(1,age/.85);
        sctx.save();sctx.translate(point.x,point.y);
        sctx.scale(point.s/106,point.s/155);
        sctx.globalAlpha=HA.clamp((5-age)/2,0,1);
        var sheen=sctx.createRadialGradient(0,0,5,0,0,37);
        sheen.addColorStop(0,'#afbeb2b8');sheen.addColorStop(1,'#587b8300');
        sctx.fillStyle=sheen;sctx.fillRect(-37,-37,74,74);
        if(ripple<1){
          sctx.strokeStyle='rgba(211,231,212,'+(1-ripple)+')';sctx.lineWidth=1.3;
          for(var ring=0;ring<2;ring++){
            sctx.beginPath();sctx.ellipse(0,2,17+ripple*29+ring*8,19+ripple*14+ring*4,0,.15+ring*1.8,5.85+ring*1.5);sctx.stroke();
          }
          for(var spray=0;spray<9;spray++){
            sctx.fillStyle='#c5d9e1';sctx.fillRect(Math.cos(22.5*spray)*(12+26*ripple),
              Math.sin(22.5*spray)*10-4*ripple*(1-ripple)*(19+4*(spray%4)),1.15,2);
          }
        }
        sctx.scale(mark.side,1);sctx.rotate(.23);
        sctx.fillStyle='#111117';sctx.beginPath();sctx.moveTo(-5,-14);
        sctx.bezierCurveTo(-4,-23,6,-21,6,-14);sctx.bezierCurveTo(6,-1,11,3,8,11);
        sctx.bezierCurveTo(5,16,-10,16,-8,7);sctx.bezierCurveTo(-2,0,-6,-6,-5,-14);sctx.fill();
        for(var toe=0;toe<5;toe++){
          sctx.beginPath();sctx.ellipse(-6+toe*3.9,18-toe*toe*.3,2.5-.33*toe,3.2-.41*toe,.25,0,7);sctx.fill();
        }
        sctx.strokeStyle='#b2bea5';sctx.lineWidth=.85;sctx.beginPath();
        sctx.moveTo(-6,-15);sctx.quadraticCurveTo(-4,-23,4,-18);sctx.stroke();sctx.restore();
      }
    }
    // 6. VOLUMETRIC FALLING RAIN STREAKS & DRIFTING ALLEY MIST/DUST MOTES
    sctx.strokeStyle = 'rgba(178, 194, 212, 0.24)';
    sctx.lineWidth = 1;
    var rTick = t * 240;
    sctx.beginPath();
    for (var r = 0; r < 24; r++) {
      var rx = ((r * 37 + rTick * 0.25) % W);
      var ry = ((r * 61 + rTick * (1.2 + (r % 3) * 0.3)) % H);
      sctx.moveTo(rx, ry);
      sctx.lineTo(rx - 2, ry + 11);
    }
    sctx.stroke();

    HA.updateAndDrawDust(sctx, assets.dustMotes, 1 / 60, t, W, H, 'rgba(204, 198, 184, 0.34)');

    return {
      vpX: vpX,
      vpY: vpY,
      emissiveBoxes: emissiveBoxes,
      dawnAmt: dawnAmt
    };
  }

  function drawSilentNeighbors(g,t,back){
    var p=state.parade,pace=steadyAlley.matches||window.NightOptions?.still?0:state.walkPhase,close=Math.min(1,p.alert*.35+p.clock*.04);
    var skins=['old_woman','shadow','kuntilanak'];
    for(var i=0;i<3;i++){
      var step=Math.sin(pace+i*2.2),swing=Math.cos(pace+i*2.2),x=[45,192,116][i]+4*swing;
      g.save();
      if(back){
        g.translate(x,271+i*23);
        var scale=1.18+i*.17+close*.52;
        g.scale(scale,scale);
      }else{
        // Long silhouettes cut through the puddles, always one stride behind.
        g.translate(114+(x-120)*1.27,387);
        g.transform(1.1,0,(x-120)*.005,1.41+close*.39,0,0);
        g.globalAlpha=.83;
      }
      g.lineCap='round';
      var dark='#05070b', cloth=back?['#635e57','#36434b','#9d9890'][i]:dark;
      for(var side=-1;side<=1;side+=2){
        var swingFoot=Math.max(0,side*step),heel=side*7-3*swing,toe=-2-10*swingFoot;
        var advance=side*swing;
        var knee=side*(7+4*swingFoot)-swing*2, bend=-22-7*swingFoot;
        g.fillStyle='#020304bd';g.beginPath();g.ellipse(heel,0,7-swingFoot*3,1.7,0,0,6.29);g.fill();
        g.strokeStyle=back?'#463b35':dark;g.lineWidth=6.5+advance;
        g.beginPath();g.moveTo(6*side,-49);g.lineTo(knee,bend);g.lineTo(heel,toe-3);g.stroke();
        if(back){
          g.strokeStyle='#987d63';g.lineWidth=1.45;
          g.beginPath();g.moveTo(knee-1,bend);g.lineTo(heel-1,toe-4);g.stroke();
        }
        g.save();g.translate(heel,toe);g.rotate(side*swingFoot*.36);
        g.fillStyle=back?'#605047':dark;
        g.beginPath();g.ellipse(0,0,4+advance*.75,2.5,0,0,6.29);g.fill();
        if(back){
          g.fillStyle='#c0a183';
          for(var toeNo=0;toeNo<4;toeNo++)g.fillRect(side*(toeNo*1.65-2.4),.65,1.2,.95);
        }
        g.restore();
        g.strokeStyle=cloth;g.lineWidth=8;
        g.beginPath();g.moveTo(11*side,-77+advance);g.lineTo(17*side+swing*3,-57+step*side*4);g.lineTo((18+close*8)*side,-39+step*side*4-40*close);g.stroke();
        g.strokeStyle=back?'#bda994':dark;g.lineWidth=1.5;
        for(var j=0;j<4;j++){
          var palm=(18+close*8)*side,hand=-39+step*side*4-40*close;
          g.beginPath();g.moveTo(palm,hand);g.lineTo(palm-4+j*2,hand+5-12*close);g.lineTo(palm-4+j*2+step,hand+9-20*close+j*.6);g.stroke();
        }
      }
      g.translate(step*1.7,-Math.abs(step)*2.2);g.rotate(.035*step);
      var fabric=cloth;
      if(back){
        fabric=g.createLinearGradient(-16,0,16,0);
        fabric.addColorStop(0,'#100e0d');fabric.addColorStop(.42,cloth);fabric.addColorStop(1,'#211e1b');
      }
      g.fillStyle=fabric;g.beginPath();g.moveTo(-14,-74);g.quadraticCurveTo(0,-91,13,-75);
      g.lineTo(10,-60);g.lineTo(15+step,-29);g.lineTo(-16+step,-31);g.lineTo(-10,-55);g.fill();
      if(back)for(var pleat=-12;pleat<12;pleat+=3){
        g.strokeStyle='#150f0e60';g.lineWidth=.7;g.beginPath();g.moveTo(pleat*.66,-58);
        g.quadraticCurveTo(pleat*.8,-41,pleat+step,-30);g.stroke();
      }
      if(back){
        g.fillStyle='#171514';g.font='bold 8px monospace';g.fillText(String(windowsAtNight[i].no),-5,-60);
        g.strokeStyle='#bcad8e88';g.lineWidth=.7;
        g.beginPath();g.moveTo(-8,-78);g.quadraticCurveTo(0,-64,8,-78);
        g.moveTo(0,-71);g.lineTo(1,-45);g.stroke();
        for(var button=0;button<4;button++){
          g.fillStyle='#170f0e';g.fillRect(1,-71+button*6,1.8,1.9);
          g.fillStyle='#ebd6b7';g.fillRect(1,-71+button*6,.8,.8);
        }
        g.translate(swing,-91);g.rotate(.12*swing+.17*(i-1));
        g.drawImage(HA.bakePortrait(skins[i],Math.floor(t*3+i)%2),-15,-19,30,39);
        g.strokeStyle='#121113';g.lineWidth=.85;
        for(var strand=0;strand<14;strand++){
          var hair=strand>6?-1:1;
          g.beginPath();g.moveTo(hair*(6+strand%4),-9);
          g.quadraticCurveTo(13*hair,1,10*hair+step,15+Math.cos(strand)*9);g.stroke();
        }
      }else{
        g.beginPath();g.ellipse(step,-91,11,14,.3*swing,0,Math.PI*2);g.fill();
      }
      g.restore();
    }
  }

  function renderFrame() {
    if(state.mode==='scare')window.GangMelatiStage?.hide();
    else if(window.GangMelatiStage?.present(canvas,{
      state, numbers:windowsAtNight, folding:drawFoldingLane, parade:drawSilentNeighbors,
      tension:computeTension()
    }))return;
    // 3-Frame Lunging Jumpscare directly on main canvas!
    if (state.mode === 'scare') {
      var prog = 1.0 - HA.clamp(state.scareTimer / 0.78, 0, 1);
      HA.drawLungingScare(mainCtx, W, H, state.scareArchetype, prog);
      return;
    }

    var sceneInfo = drawAlleyScene();
    var t = state.elapsed;
    var tens = computeTension();

    // Handheld phone flashlight center & power
    var beamCx = W * 0.5 + state.panX * 36 + (state.walking ? Math.cos(state.walkPhase) * 6 : Math.sin(t * 1.1) * 3);
    var beamCy = H * 0.47 + (state.walking ? Math.sin(state.walkPhase * 2) * 5 : Math.cos(t * 0.9) * 2);
    var beamPower = state.mode === 'start'
      ? 0.85
      : (state.torchOn ? 1.24 * state.torchFlicker : 0.05);
    var ambient = state.mode === 'start'
      ? 0.22
      : (0.14 + sceneInfo.dawnAmt * 0.56 + (state.torchOn ? 0.04 : 0));

    // Dread-beat snaps flashlight sputter right on the entity!
    if (state.mode === 'dread') {
      beamPower = state.dreadTimer > 0.18 ? 1.65 : 0.10;
      ambient = 0.06;
    }

    var eyelid = state.holdingBreath ? 0.18 : 0;
    var chroma = (state.torchGlitchTimer > 0 || state.stalkerPhase === 'hunt_pass' || tens > 0.72) ? 2 : (tens > 0.45 ? 1 : 0);

    // The folded hand and rain-wet corner of the torch phone dip on each step.
    if(state.mode==='playing'&&!state.passage?.active&&!state.parade?.active&&!state.darkBlind){
      var swing=state.walking?Math.sin(state.walkPhase)*5:Math.sin(t*1.6);
      var gripX=W-39+swing+state.panX*7,gripY=H-81+Math.abs(swing)*1.65+state.lookBackBlend*32;
      sctx.save();sctx.translate(gripX,gripY);sctx.rotate(-.32+swing*.017);
      sctx.fillStyle='#05080b';sctx.beginPath();
      if(sctx.roundRect)sctx.roundRect(-18,0,49,98,6);else sctx.rect(-18,0,49,98);
      sctx.fill();
      sctx.strokeStyle='#76818a';sctx.lineWidth=1.5;sctx.stroke();
      sctx.fillStyle=state.torchOn?'#263945':'#161b1e';sctx.fillRect(-15,5,43,74);
      sctx.fillStyle='#4f5658';sctx.fillRect(0,2,12,1);
      sctx.strokeStyle='#9cb7bc86';sctx.lineWidth=.6;
      sctx.beginPath();sctx.moveTo(-15,6);sctx.lineTo(-6,15);sctx.lineTo(-7,19);sctx.lineTo(1,30);
      sctx.moveTo(-6,15);sctx.lineTo(8,11);sctx.lineTo(12,6);sctx.stroke();
      sctx.fillStyle=state.torchOn?'#b7e1da':'#616971';sctx.fillRect(3,24,8,4);sctx.fillRect(5,29,4,8);
      for(var rain=0;rain<9;rain++){
        sctx.fillStyle='#cfe1ea99';sctx.fillRect(-12+rain*13%37,7+rain*9%28,1,rain%3+1);
      }
      for(var knuckle=0;knuckle<3;knuckle++){
        sctx.fillStyle='#523729';sctx.beginPath();
        sctx.ellipse(-16,34+knuckle*12,7,5,0,0,Math.PI*2);sctx.fill();
        sctx.fillStyle='#ad8371';sctx.fillRect(-16,31+knuckle*12,5,4);
      }
      sctx.restore();
      sceneInfo.emissiveBoxes.push({x:Math.floor(gripX-10),y:Math.floor(gripY+4),w:42,h:37,boost:state.torchOn ? .38 : .09});
    }

    HA.renderNightPass(sctx, mainCtx, outImg, {
      mode: 'flashlight',
      beamCx: beamCx,
      beamCy: beamCy,
      beamRadius: state.torchOn ? 148 : 96,
      beamPower: beamPower,
      ambient: state.parade?.active||state.passage?.active?Math.max(.73,ambient):ambient,
      flash: state.lightning,
      darkBlind: state.darkBlind,
      panic: tens,
      eyelidAmt: eyelid,
      time: t,
      chromaShift: chroma,
      emissiveBoxes: sceneInfo.emissiveBoxes
    });
  }

  // ==================== INPUTS (setPointerCapture ON ALL HOLD BUTTONS!) ====================
  function bindHoldControl(btn, key, onDownExtra) {
    var activeId = null;
    function down(e) {
      if (state.mode !== 'playing') return;
      e.preventDefault();
      window.GangAudio.resume();
      activeId = e.pointerId;
      if (btn.setPointerCapture) {
        try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      }
      input[key] = true;
      btn.classList.add('held');
      window.GangAudio.vibrate(8, null, false);
      if (onDownExtra) onDownExtra();
    }
    function up(e) {
      if (activeId !== null && e.pointerId !== undefined && e.pointerId !== activeId) return;
      activeId = null;
      input[key] = false;
      btn.classList.remove('held');
    }
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('lostpointercapture', up);
  }

  bindHoldControl(btnWalk, 'walk');
  bindHoldControl(btnLookback, 'lookBack');
  bindHoldControl(btnHold, 'holdBreath');

  btnTorch.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    toggleTorch();
  });

  btnTorch.addEventListener('click',function(e){
    if(e.detail===0)toggleTorch(); // keyboard / assistive activation
  });

  // Canvas drag to aim handheld flashlight + double-tap to toggle flashlight
  var dragId = null, dragLastX = 0, dragStartX = 0, dragStartY = 0, lastTap = 0;
  var dragStarted = 0, dragged = false;
  stageWrap.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button') || state.mode !== 'playing' || state.paused || dragId !== null) return;
    e.preventDefault();
    window.GangAudio.resume();
    dragId = e.pointerId;
    dragStarted = performance.now();
    dragged = false;
    dragLastX = e.clientX;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    if (stageWrap.setPointerCapture) {
      try { stageWrap.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });
  stageWrap.addEventListener('pointermove', function (e) {
    if (dragId === null || e.pointerId !== dragId || state.mode !== 'playing') return;
    var dx = e.clientX - dragLastX;
    if (!dragged && Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) >= 14) dragged = true;
    dragLastX = e.clientX;
    state.panX = HA.clamp(state.panX + dx * 0.008, -1, 1);
  });
  function endStageDrag(e) {
    if (dragId === null || e.pointerId !== dragId) return;
    dragId = null;
    var now = performance.now();
    if (e.type !== 'pointerup' || state.paused || state.mode !== 'playing' || dragged ||
        now - dragStarted > 300 || Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) >= 14) {
      lastTap = 0;
      return;
    }
    if (lastTap && now - lastTap < 320) {
      toggleTorch();
      lastTap = 0;
    } else lastTap = now;
  }
  stageWrap.addEventListener('pointerup', endStageDrag);
  stageWrap.addEventListener('pointercancel', endStageDrag);
  stageWrap.addEventListener('lostpointercapture', endStageDrag);

  // Desktop keyboard controls
  window.addEventListener('keydown', function (e) {
    if (state.mode !== 'playing') return;
    var k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') { input.walk = true; btnWalk.classList.add('held'); }
    else if (k === 's' || e.key === 'ArrowDown' || k === 'q') { input.lookBack = true; btnLookback.classList.add('held'); }
    else if (k === 'shift' || e.code === 'Space') { e.preventDefault(); input.holdBreath = true; btnHold.classList.add('held'); }
    else if (k === 'a' || e.key === 'ArrowLeft') { input.panLeft = true; }
    else if (k === 'd' || e.key === 'ArrowRight') { input.panRight = true; }
    else if (k === 'f' && !e.repeat) { toggleTorch(); }
    else if (k === 'm' && !e.repeat) { window.GangAudio.toggleMute(); syncMuteUI(); }
  });
  window.addEventListener('keyup', function (e) {
    var k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') { input.walk = false; btnWalk.classList.remove('held'); }
    else if (k === 's' || e.key === 'ArrowDown' || k === 'q') { input.lookBack = false; btnLookback.classList.remove('held'); }
    else if (k === 'shift' || e.code === 'Space') { input.holdBreath = false; btnHold.classList.remove('held'); }
    else if (k === 'a' || e.key === 'ArrowLeft') { input.panLeft = false; }
    else if (k === 'd' || e.key === 'ArrowRight') { input.panRight = false; }
  });

  // UI Buttons
  btnStart.addEventListener('click', startNewRun);
  btnRetry.addEventListener('click', startNewRun);
  btnPlayAgain.addEventListener('click', startNewRun);
  btnMute.addEventListener('click', function () {
    window.GangAudio.init();
    window.GangAudio.toggleMute();
    syncMuteUI();
  });

  if (btnCodexStart) btnCodexStart.addEventListener('click', openCodex);
  if (btnCodexHud) btnCodexHud.addEventListener('click', openCodex);
  if (btnCodexWin) btnCodexWin.addEventListener('click', openCodex);
  if (btnCodexClose) btnCodexClose.addEventListener('click', closeCodex);
  modalCodex.addEventListener('click', function (e) { if (e.target === modalCodex) closeCodex(); });

  // Opt-in Microphone toggle (no emojis!)
  if (btnMicToggle) {
    btnMicToggle.addEventListener('click', function () {
      if (!mic || !mic.isSupported()) {
        micChipLbl.textContent = 'Mic: N/A';
        btnMicToggle.classList.add('denied');
        return;
      }
      if (mic.isEnabled()) {
        mic.disable();
        micChipLbl.textContent = 'Mic: Mati';
        btnMicToggle.setAttribute('aria-pressed', 'false');
        btnMicToggle.classList.remove('active', 'denied');
        return;
      }
      micChipLbl.textContent = 'Mic: ...';
      mic.enable().then(function (res) {
        if (res && res.ok) {
          micChipLbl.textContent = 'Mic: Aktif';
          btnMicToggle.setAttribute('aria-pressed', 'true');
          btnMicToggle.classList.add('active');
          btnMicToggle.classList.remove('denied');
        } else {
          micChipLbl.textContent = 'Mic: Ditolak';
          btnMicToggle.setAttribute('aria-pressed', 'false');
          btnMicToggle.classList.remove('active');
          btnMicToggle.classList.add('denied');
        }
      });
    });
  }

  // Opt-in Gyroscope toggle (no emojis!)
  if (btnGyroToggle) {
    btnGyroToggle.addEventListener('click', function () {
      if (!gyro || !gyro.isSupported()) {
        gyroChipLbl.textContent = 'Gyro: N/A';
        btnGyroToggle.classList.add('denied');
        return;
      }
      if (gyro.isEnabled()) {
        gyro.disable();
        gyroChipLbl.textContent = 'Gyro: Mati';
        btnGyroToggle.setAttribute('aria-pressed', 'false');
        btnGyroToggle.classList.remove('active', 'denied');
        btnGyroRecenter.hidden = true;
        return;
      }
      gyroChipLbl.textContent = 'Gyro: ...';
      gyro.enable().then(function (res) {
        if (res && res.ok) {
          gyroChipLbl.textContent = 'Gyro: Aktif';
          btnGyroToggle.setAttribute('aria-pressed', 'true');
          btnGyroToggle.classList.add('active');
          btnGyroToggle.classList.remove('denied');
          btnGyroRecenter.hidden = false;
        } else {
          gyroChipLbl.textContent = 'Gyro: Ditolak';
          btnGyroToggle.setAttribute('aria-pressed', 'false');
          btnGyroToggle.classList.remove('active');
          btnGyroToggle.classList.add('denied');
        }
      });
    });
  }

  if (btnGyroRecenter) {
    btnGyroRecenter.addEventListener('click', function () {
      state.panX = 0;
    });
  }

  // Release stuck controls on window blur
  window.addEventListener('blur', function () {
    releaseAllInputs();
  });

  // Tab-switch meta-horror + clean audio suspend/resume
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      releaseAllInputs();
      if (window.GangAudio && window.GangAudio.setPaused) window.GangAudio.setPaused(true);
      document.title = state.mode === 'playing' ? 'langkahnya berhenti...' : 'GANG BUNTU 02:00';
    } else {
      document.title = 'GANG BUNTU 02:00 — Gang Melati';
      if (!state.paused && window.GangAudio && window.GangAudio.setPaused) {
        window.GangAudio.setPaused(false);
      }
      if (state.mode === 'playing' && !state.paused) {
        window.GangAudio.resume();
        window.GangAudio.playVocalHorror('whisper_close', 0.85, 0, 0.7, 0.75);
        state.torchGlitchTimer = 1.2;
        showCaption('kamu sempat berpaling dari layar. di sini waktunya tetap 02:00.', true, 3.5);
      }
    }
  });

  // ==================== MAIN 60 FPS LOOP ====================
  var lastNow = performance.now();
  function loop(now) {
    if (window.Malam?.frame && !window.Malam.frame(now)) { requestAnimationFrame(loop); return; }
    var dt = Math.max(0, Math.min(0.05, (now - lastNow) / 1000));
    lastNow = now;
    if (!document.hidden && !state.paused && modalCodex.hidden) {
      updateGame(dt);
      renderFrame();
    }
    requestAnimationFrame(loop);
  }

  // Verification hook for headless QA (read-only state + deterministic preview helpers)
  window.__G05 = {
    getState: function () {
      return {
        mode: state.mode,
        dist: state.dist,
        gang: state.gang,
        nyali: state.nyali,
        stalkerDist: state.stalkerDist,
        stalkerPhase: state.stalkerPhase,
        torchOn: state.torchOn,
        lookBack: state.lookBack,
        anomaliesCount: saveData.anomaliesSeen.length
      };
    },
    previewLookbackEntity: function () {
      if (state.mode !== 'playing') startNewRun();
      state.dist = 48;
      state.gang = 2;
      state.stalkerDist = 4.2;
      state.torchOn = true;
      input.lookBack = true;
      state.lookBack = true;
      state.lookBackBlend = 1.0;
      btnLookback.classList.add('held');
      showCaption('dia berdiri di bawah lampu belakang. jangan tatap lama-lama.', true, 5.0);
    },
    previewFrontEntity: function () {
      if (state.mode !== 'playing') startNewRun();
      state.dist = 82;
      state.gang = 4;
      state.lookBack = false;
      input.lookBack = false;
      state.lookBackBlend = 0;
      state.activeFront = { kind: 'pocong', archetype: 'pocong', side: 0, zDist: 6.2, resolved: false, calmTime: 0, warned: true };
      showCaption('Ada yang berdiri di bawah lampu. Matikan senter, lalu tahan DIAM.', true, 5.0);
    },
    previewScare: function () {
      if (state.mode !== 'playing') startNewRun();
      state.nyali = 1;
      state.mode = 'scare';
      state.scareTimer = 0.55;
      state.scareArchetype = 'old_woman';
      state.scareReason = 'kamu menoleh terlalu lama saat langkah di belakang berhenti.';
      state.scareTip = 'saat suasana mendadak sunyi, matikan senter dan tahan napas sampai suaranya lewat.';
      hudTop.hidden = true;
      controlDeck.hidden = true;
      viewBadge.hidden = true;
      alleyCaption.hidden = true;
      renderFrame();
    },
    previewVictory: function () {
      if (state.mode !== 'playing') startNewRun();
      state.dist = TOTAL_DIST;
      triggerVictory();
    }
  };

  // ==================== BOOT ====================
  loadSave();
  initAssets();
  updateStartMetaUI();
  syncMuteUI();
  if (window.WarungIndieSDK && window.WarungIndieSDK.onParentCommand) {
    window.WarungIndieSDK.onParentCommand('mute', function (isMuted) {
      if (window.GangAudio && window.GangAudio.setMuted) {
        window.GangAudio.setMuted(isMuted, false);
        syncMuteUI();
      }
    });
    var ownsParentPause = false;
    window.WarungIndieSDK.onParentCommand('pause', function (isPaused) {
      if (isPaused === ownsParentPause || (isPaused && state.paused)) return;
      ownsParentPause = isPaused;
      setPaused(isPaused);
    });
  }
  if (window.HorrorShare && window.HorrorShare.attachAuto) {
    window.HorrorShare.attachAuto({
      title: 'GANG BUNTU 02:00',
      code: 'ARSIP #05',
      ghostKind: 'pocong',
      storageKey: SAVE_KEY
    });
  }
  setInterval(function () {
    if (state.mode === 'start') {
      startRealClock.textContent = getRealTimeStr() + ' WIB';
    }
  }, 15000);

  requestAnimationFrame(loop);
})();
